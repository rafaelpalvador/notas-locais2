#!/usr/bin/env python3
"""
Testes automatizados E2E (Playwright) do Marginália Notes.
Cobre Desktop (1280×800) e Mobile (390×844), validando:
  - Carregamento sem erros de console/página e remoção de código morto (#tqb)
  - Barramento interno (AppBus / AppReg)
  - Tabelas: redimensionamento de colunas/linhas, fonte (A−/A+), auto-fit, 100%,
    congelar 1.ª coluna, ordenação numérica/alfabética, fórmulas (=SUM/=AVG/etc. + #CIRC!),
    células multilinha (Shift+Enter -> <br>), recálculo ao vivo, colagem Excel/Sheets (TSV/HTML) e CSV
  - Busca indexada (SearchIndex) com cache por revisão e invalidação automática
  - Backlinks com contexto, destaque e clique com salto direto para a linha citada
"""
from __future__ import annotations

import functools
import http.server
import os
import shutil
import socketserver
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "src"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=str(SRC_DIR))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, f"http://127.0.0.1:{port}/index.html"


def launch_browser(p):
    # Usa Chrome do sistema quando disponível; caso contrário usa Chromium do Playwright (CI)
    for candidate in ("/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"):
        if shutil.which(candidate) or Path(candidate).exists():
            return p.chromium.launch(headless=True, executable_path=candidate)
    return p.chromium.launch(headless=True)


def assert_eq(actual, expected, msg=""):
    if actual != expected:
        raise AssertionError(f"{msg}: esperado {expected!r}, obtido {actual!r}")


def assert_true(cond, msg=""):
    if not cond:
        raise AssertionError(f"Falha na asserção: {msg}")


def run_desktop_tests(browser, url: str):
    print("▶ [Desktop 1280×800] Iniciando suite…")
    ctx = browser.new_context(viewport={"width": 1280, "height": 800})
    page = ctx.new_page()
    errors: list[str] = []
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.on("console", lambda m: errors.append(f"console.error: {m.text}") if m.type == "error" else None)

    page.goto(url, wait_until="domcontentloaded")
    # Desktop abre na Mesa (redesign Windows); abrir uma nota vai para a Folha
    page.wait_for_selector("#dmesa .dcard", timeout=15000)
    assert_eq(page.evaluate("document.body.dataset.dview"), "mesa", "Desktop deve abrir na Mesa")
    page.click("#dmesa .dcard")
    page.wait_for_selector("#cmw .cm-content", timeout=15000)
    assert_eq(page.evaluate("document.body.dataset.dview"), "folha", "Clicar numa nota abre a Folha")
    page.wait_for_timeout(400)

    # 1. Remoção de código morto (#tqb) + AppBus/AppReg/SearchIndex disponíveis
    boot = page.evaluate("""() => ({
      hasTqb: !!document.getElementById('tqb'),
      hasBus: typeof window.AppBus?.on === 'function',
      hasReg: typeof window.AppReg?.addSettingsPage === 'function',
      hasSearchIndex: typeof window.SearchIndex?.stats === 'function',
      mode: document.body.dataset.m
    })""")
    assert_eq(boot["hasTqb"], False, "Elemento morto #tqb não deve existir")
    assert_true(boot["hasBus"], "AppBus disponível")
    assert_true(boot["hasReg"], "AppReg disponível")
    assert_true(boot["hasSearchIndex"], "SearchIndex disponível")
    assert_eq(boot["mode"], "view", "Modo inicial deve ser Texto rico (view)")
    print("  ✓ Boot limpo, #tqb removido, AppBus/AppReg/SearchIndex ativos")

    # 2. Barramento AppBus + AppReg + sanitização YAML toMd()
    bus_res = page.evaluate("""() => {
      let opened = 0, saved = 0;
      const u1 = AppBus.on('note:open', () => opened++);
      const u2 = AppBus.on('note:save', () => saved++);
      AppReg.addSettingsPage('__test_tab', 'Teste', '', () => '<div id="reg-ok">Custom OK</div>');
      const customHtml = stPage('__test_tab');
      const n = mk('Nota\\nQuebrada', 'Pasta\\nSub', 'Corpo');
      S.notes.unshift(n);
      openId(n.id);
      saveNow();
      u1(); u2();
      const yaml = toMd(n).split('---')[1];
      return { opened, saved, customHtml, yamlHasRawNewlineInTitle: /title: "[^"]*\\n/.test(yaml) };
    }""")
    assert_true(bus_res["opened"] >= 1, "AppBus note:open disparou")
    assert_true(bus_res["saved"] >= 1, "AppBus note:save disparou")
    assert_true("Custom OK" in bus_res["customHtml"], "AppReg settings page funcionou")
    assert_eq(bus_res["yamlHasRawNewlineInTitle"], False, "toMd deve sanitizar quebras de linha no YAML")
    print("  ✓ AppBus, AppReg e sanitização YAML validados")

    # 3. Tabela com fórmulas, moeda BR, ciclo (#CIRC!) e célula multilinha
    page.evaluate("""() => {
      const md = [
        '# Orçamento',
        '',
        '| Item | Valor | Dobro | Notas |',
        '| --- | --- | --- | --- |',
        '| Servidor | R$ 1.200,50 | =B2*2 | Linha 1<br>Linha 2 |',
        '| Domínio | 99,50 | =B3*2 | Anual |',
        '| Total | =SOMA(B2:B3) | =AVG(C2:C3) | =COUNT(B2:B3) |',
        '| Ciclo | =B5 | =C5 | =MAX(B2:B3) |'
      ].join('\\n');
      const n = mk('Tabela Completa', '', md);
      S.notes.unshift(n);
      openId(n.id);
    }""")
    page.wait_for_selector("#cmw .cm-blk-tb table", timeout=10000)
    page.wait_for_timeout(200)

    fx_vals = page.evaluate("""() => {
      const tbl = document.querySelector('#cmw .cm-blk-tb table');
      const rows = [...tbl.querySelectorAll('tr')].map(tr =>
        [...tr.children].map(td => ({ text: td.textContent.trim(), html: td.innerHTML, fx: !!td.querySelector('.tbfx'), err: !!td.querySelector('.tbfx-err') }))
      );
      return { dataFx: tbl.dataset.fx, rows };
    }""")
    assert_eq(fx_vals["dataFx"], "1", "Tabela com fórmulas deve marcar data-fx=1")
    # Row 1: Dobro = 1200.5 * 2 = 2401; Notas contém <br>
    assert_true(fx_vals["rows"][1][2]["fx"], "Célula =B2*2 deve renderizar .tbfx")
    assert_true("2.401" in fx_vals["rows"][1][2]["text"] or "2401" in fx_vals["rows"][1][2]["text"], f"Dobro incorreto: {fx_vals['rows'][1][2]}")
    assert_true("<br>" in fx_vals["rows"][1][3]["html"].lower(), "Célula multilinha deve renderizar <br>")
    # Row 3: Total = 1200.5 + 99.5 = 1300; AVG = (2401 + 199)/2 = 1300; COUNT = 2
    assert_true("1.300" in fx_vals["rows"][3][1]["text"] or "1300" in fx_vals["rows"][3][1]["text"], f"SOMA incorreta: {fx_vals['rows'][3][1]}")
    assert_true("1.300" in fx_vals["rows"][3][2]["text"] or "1300" in fx_vals["rows"][3][2]["text"], f"AVG incorreta: {fx_vals['rows'][3][2]}")
    assert_eq(fx_vals["rows"][3][3]["text"], "2", "COUNT deve retornar 2")
    # Row 4: Ciclo =B5 -> #CIRC!
    assert_true(fx_vals["rows"][4][1]["err"] and "#CIRC!" in fx_vals["rows"][4][1]["text"], f"Referência circular deve exibir #CIRC!: {fx_vals['rows'][4][1]}")
    print("  ✓ Fórmulas (=SOMA, =AVG, =COUNT, aritmética, moeda BR, #CIRC!) e <br> validados")

    # 4. Clique na célula -> abre #tgg, .tcrz, .trrz e #tgbar; recálculo ao vivo ao editar célula
    cell = page.locator("#cmw .cm-blk-tb tbody tr").nth(1).locator("td").nth(1)
    cell.click()
    page.wait_for_selector("#tgbar:not([hidden])", timeout=5000)
    bar_box = page.locator("#tgbar").bounding_box()
    assert_true(bar_box is not None and bar_box["y"] >= 45, f"#tgbar fora da área útil: {bar_box}")

    # Editar valor 99,50 -> 299,50 e pressionar Enter -> cursor desce para a célula =SOMA (mostrando a fórmula para edição)
    page.keyboard.press("Control+a")
    page.keyboard.type("299,50")
    page.keyboard.press("Enter")
    page.wait_for_timeout(300)
    raw_in_edit = page.locator("#cmw .cm-blk-tb tbody tr").nth(2).locator("td").nth(1).inner_text().strip()
    assert_eq(raw_in_edit, "=SOMA(B2:B3)", "Ao mover para célula com fórmula, deve exibir a fórmula crua para edição")
    # Sair da célula de fórmula (Escape) -> SOMA recalculada automaticamente para 1.500!
    page.keyboard.press("Escape")
    page.wait_for_timeout(150)
    recalc_sum = page.locator("#cmw .cm-blk-tb tbody tr").nth(2).locator("td").nth(1).inner_text().strip()
    assert_true("1.500" in recalc_sum or "1500" in recalc_sum, f"Recálculo ao vivo falhou, obtido: {recalc_sum!r}")
    print("  ✓ Recálculo automático de fórmulas após edição inline validado")

    # 5. Multilinha inline com Shift+Enter -> salva <br> no Markdown
    note_cell = page.locator("#cmw .cm-blk-tb tbody tr").nth(1).locator("td").nth(3)
    note_cell.click()
    page.wait_for_timeout(120)
    page.keyboard.press("Control+a")
    page.keyboard.type("Topo")
    page.keyboard.press("Shift+Enter")
    page.keyboard.type("Fundo")
    page.keyboard.press("Enter")
    page.wait_for_timeout(250)
    ml_check = page.evaluate("""() => {
      const n = cur();
      const td = document.querySelectorAll('#cmw .cm-blk-tb tbody tr')[1].children[3];
      return { hasBrInMd: n.body.includes('Topo<br>Fundo'), hasBrInDom: td.innerHTML.toLowerCase().includes('<br>') };
    }""")
    assert_true(ml_check["hasBrInMd"], "Shift+Enter deve gravar <br> no Markdown")
    assert_true(ml_check["hasBrInDom"], "Célula editada deve renderizar <br>")
    print("  ✓ Células multilinha (Shift+Enter -> <br>) validadas")

    # 6. Hover sem clicar ativa alças; redimensionar coluna (.tcrz) + meio da borda da linha (.trrz) + A−/A+ + Fixar 1.ª coluna
    page.locator("#cmw .cm-blk-tb").first.evaluate("() => tqHide()")
    page.wait_for_timeout(100)
    assert_eq(page.locator("#tgg .tcrz").count(), 0, "Handles devem sumir após tqHide()")
    # Passar o mouse sobre a tabela SEM clicar já deve exibir .tcrz e .trrz!
    tbl_box = page.locator("#cmw .cm-blk-tb table").bounding_box()
    page.mouse.move(tbl_box["x"] + tbl_box["width"] / 2, tbl_box["y"] + tbl_box["height"] / 2)
    page.wait_for_selector("#tgg .tcrz", timeout=5000)
    tcrz_box = page.locator("#tgg .tcrz").first.bounding_box()
    assert_true(tcrz_box is not None, "Handle .tcrz visível só ao passar o mouse")
    cx, cy = tcrz_box["x"] + tcrz_box["width"] / 2, tcrz_box["y"] + tcrz_box["height"] / 2
    page.mouse.move(cx, cy)
    page.mouse.down()
    page.mouse.move(cx + 80, cy, steps=8)
    page.mouse.up()
    page.wait_for_timeout(350)
    assert_true(page.locator("#tgbar").is_visible(), "#tgbar deve continuar visível após arrastar .tcrz")
    assert_true('"cw":[' in page.evaluate("cur().body"), 'Largura em pixels "cw" deve persistir')

    # Arrastar pelo MEIO horizontal da borda da linha (.trrz agora cobre a largura inteira!)
    trrz_box = page.locator("#tgg .trrz").nth(1).bounding_box()
    assert_true(trrz_box is not None and trrz_box["width"] > 150, f"Handle .trrz deve cobrir a largura da linha: {trrz_box}")
    rx, ry = trrz_box["x"] + trrz_box["width"] * 0.5, trrz_box["y"] + trrz_box["height"] / 2
    page.mouse.move(rx, ry)
    page.mouse.down()
    page.mouse.move(rx, ry + 50, steps=8)
    page.mouse.up()
    page.wait_for_timeout(350)
    row_h_after = page.locator("#cmw .cm-blk-tb tbody tr").nth(0).bounding_box()["height"]
    assert_true('"rh":{' in page.evaluate("cur().body") and row_h_after >= 70, f'Altura da linha "rh" deve persistir e refletir visualmente (h={row_h_after})')

    # Fonte A− e Fixar 1.ª coluna
    page.locator('#tgbar [data-tb="fs-"]').click()
    page.wait_for_timeout(250)
    assert_true('"fs":' in page.evaluate("cur().body"), 'Tamanho da fonte "fs" deve persistir')

    page.locator('#tgbar [data-tb="fc"]').click()
    page.wait_for_timeout(250)
    fc_ok = page.evaluate("""() => ({
      hasClass: document.querySelector('#cmw .cm-blk-tb table').classList.contains('tbl-fc'),
      inMd: cur().body.includes('"fc":1')
    })""")
    assert_true(fc_ok["hasClass"] and fc_ok["inMd"], f"Congelar 1.ª coluna falhou: {fc_ok}")
    print("  ✓ Hover-to-resize, arraste .tcrz/.trrz (largura total), fonte A− e 1.ª coluna fixa validados")

    # 7. Ordenação de coluna (↑ A–Z / ↓ Z–A) no menu do pegador
    page.evaluate("""() => {
      const md = [
        '| Produto | Preço |',
        '| --- | --- |',
        '| Banana | R$ 10,00 |',
        '| Abacate | R$ 120,00 |',
        '| Caju | R$ 25,00 |'
      ].join('\\n');
      const n = mk('Ordenação', '', md);
      S.notes.unshift(n);
      openId(n.id);
    }""")
    page.wait_for_selector("#cmw .cm-blk-tb table", timeout=10000)
    page.locator("#cmw .cm-blk-tb tbody tr").first.locator("td").first.click()
    page.wait_for_selector('#tgg .gp.c[data-i="1"]', timeout=5000)
    page.locator('#tgg .gp.c[data-i="1"]').click()
    page.wait_for_selector('#tgm [data-g="sd"]', timeout=5000)
    page.locator('#tgm [data-g="sd"]').click()
    page.wait_for_timeout(300)
    desc_items = page.evaluate("""() => [...document.querySelectorAll('#cmw .cm-blk-tb tbody tr')].map(r => r.children[0].textContent.trim())""")
    assert_eq(desc_items, ["Abacate", "Caju", "Banana"], "Ordenação numérica decrescente (120, 25, 10)")

    page.locator('#tgg .gp.c[data-i="0"]').click()
    page.wait_for_selector('#tgm [data-g="sa"]', timeout=5000)
    page.locator('#tgm [data-g="sa"]').click()
    page.wait_for_timeout(300)
    asc_items = page.evaluate("""() => [...document.querySelectorAll('#cmw .cm-blk-tb tbody tr')].map(r => r.children[0].textContent.trim())""")
    assert_eq(asc_items, ["Abacate", "Banana", "Caju"], "Ordenação alfabética crescente")
    print("  ✓ Ordenação de colunas (numérica/moeda e alfabética) validada")

    # 8. Colagem inteligente Excel/Sheets (TSV dentro da célula + HTML <table> no editor CM6) + CSV
    paste_res = page.evaluate("""async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      // 8a) Colar TSV 2x3 na célula (1,1) -> deve expandir colunas automaticamente
      const td = document.querySelectorAll('#cmw .cm-blk-tb tbody tr')[0].children[1];
      x17cellEdit(td);
      const dt1 = new DataTransfer();
      dt1.setData('text/plain', '100\\t200\\t300\\n400\\t500\\t600');
      td.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt1, bubbles: true, cancelable: true }));
      await wait(120);
      const bodyAfterCellPaste = cur().body;

      // 8b) Colar HTML <table> no editor CM6 -> deve gerar tabela Markdown
      const n2 = mk('Cola Planilha', '', 'Texto inicial\\n');
      S.notes.unshift(n2);
      openId(n2.id);
      await wait(100);
      const cmc = document.querySelector('#cmw .cm-content');
      const v = cmView();
      v.dispatch({ selection: { anchor: v.state.doc.length } });
      const dt2 = new DataTransfer();
      dt2.setData('text/html', '<table><tr><th>Nome</th><th>Qtd</th></tr><tr><td>Café</td><td>3</td></tr></table>');
      dt2.setData('text/plain', 'Nome\\tQtd\\nCafé\\t3');
      cmc.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt2, bubbles: true, cancelable: true }));
      await wait(120);
      const bodyAfterCmPaste = cur().body;

      // 8c) Round-trip CSV (BOM + ponto-e-vírgula + aspas)
      const parsed = tbParseCsv('Nome;Obs\\n"A,1";"Linha 1\\nLinha 2"');
      const csv = tbToCsv({ rows: [['A', 'B'], ['10', '=A2*3']] });
      return { bodyAfterCellPaste, bodyAfterCmPaste, parsed, csv };
    }""")
    assert_true("| 100 | 200 | 300 |" in paste_res["bodyAfterCellPaste"], f"TSV na célula não expandiu tabela: {paste_res['bodyAfterCellPaste']}")
    assert_true("| Nome | Qtd |" in paste_res["bodyAfterCmPaste"] and "| Café | 3 |" in paste_res["bodyAfterCmPaste"], f"HTML <table> no CM6 falhou: {paste_res['bodyAfterCmPaste']}")
    assert_eq(paste_res["parsed"], [["Nome", "Obs"], ["A,1", "Linha 1<br>Linha 2"]], "tbParseCsv deve suportar ; e quebras dentro de aspas")
    assert_true(paste_res["csv"].startswith("\ufeff") and "30" in paste_res["csv"], f"tbToCsv deve incluir BOM e valor avaliado: {paste_res['csv']!r}")
    print("  ✓ Colagem inteligente Excel/Sheets (célula + CM6) e CSV validados")

    # 9. Busca indexada (SearchIndex): cache hit, bônus de título, substring e invalidação lazy
    idx_res = page.evaluate("""() => {
      const nA = mk('Arquitetura Modular', 'Engenharia', 'Detalhes sobre microserviços e barramento interno #arquitetura');
      const nB = mk('Lista de Compras', '', 'Comprar café e pão');
      S.notes.unshift(nA, nB);
      const r1 = search('arquitetura').map(n => n.id);
      const st1 = SearchIndex.stats();
      const r2 = search('arquitetura').map(n => n.id);
      const st2 = SearchIndex.stats();
      // Substring no meio da palavra ("servicos")
      const rSub = search('servicos').map(n => n.id);
      // Alteração em nota que NÃO é curId -> SearchIndex deve invalidar automaticamente por revisão
      nB.body += '\\nPalavraSecretaUnica99';
      const rInv = search('palavrasecretaunica99').map(n => n.id);
      return { r1, r2, st1, st2, rSub, rInv, aId: nA.id, bId: nB.id };
    }""")
    assert_eq(idx_res["r1"][0], idx_res["aId"], "Nota com título correspondente deve vir em 1.º")
    assert_eq(idx_res["st2"]["rebuilds"], idx_res["st1"]["rebuilds"], "Segunda busca deve usar cache sem rebuild")
    assert_true(idx_res["st2"]["hits"] > idx_res["st1"]["hits"], "Cache hits devem aumentar na segunda busca")
    assert_true(idx_res["aId"] in idx_res["rSub"], "Busca por substring no meio da palavra deve encontrar nota")
    assert_true(idx_res["bId"] in idx_res["rInv"], "Alteração em nota não-ativa deve invalidar cache automaticamente")
    print("  ✓ Busca indexada (cache hit, ranking, substring e invalidação lazy) validada")

    # 10. Backlinks com contexto + clique com salto direto para a linha citada
    page.evaluate("""() => {
      const target = mk('Projeto Alpha', '', '# Projeto Alpha\\n\\nNota principal do projeto.');
      const citing = mk('Reunião Semanal', '', [
        '# Ata',
        'Linha 2',
        'Linha 3',
        'Linha 4',
        'Linha 5',
        'Linha 6',
        'Decidimos avançar com o [[Projeto Alpha]] na sprint 4.'
      ].join('\\n'));
      S.notes.unshift(citing, target);
      openId(target.id);
      window.__blTest = { targetId: target.id, citingId: citing.id };
    }""")
    page.wait_for_timeout(200)
    blb = page.locator("#blb")
    assert_true(not blb.is_visible(), "Backlinks duplicados #blb escondidos no desktop (notas ligadas vivem no índice)")
    assert_eq(blb.inner_text().strip(), "↩ 1", "Contador de backlinks deve mostrar ↩ 1")
    page.evaluate("document.querySelector('#blb').click()")
    page.wait_for_selector("#blp:not([hidden]) .bl-ctx", timeout=5000)

    bl_info = page.evaluate("""() => {
      const ctx = document.querySelector('#blp .bl-ctx');
      return {
        text: ctx ? ctx.textContent : '',
        line: ctx ? ctx.dataset.blline : null,
        hasMark: !!(ctx && ctx.querySelector('mark.bl-hit'))
      };
    }""")
    assert_eq(bl_info["line"], "6", "Backlink deve registrar linha 0-based 6 (L7)")
    assert_true(bl_info["hasMark"] and "sprint 4" in bl_info["text"], f"Trecho contextual com destaque incorreto: {bl_info}")

    # Clicar no trecho -> deve abrir "Reunião Semanal" e posicionar cursor na linha 7!
    page.locator("#blp .bl-ctx").first.click()
    page.wait_for_timeout(300)
    jump_res = page.evaluate("""() => {
      const v = cmView();
      const ln = v.state.doc.lineAt(v.state.selection.main.from);
      return { curId, expectedId: window.__blTest.citingId, lineNumber: ln.number, lineText: ln.text };
    }""")
    assert_eq(jump_res["curId"], jump_res["expectedId"], "Clique no backlink deve abrir a nota citadora")
    assert_eq(jump_res["lineNumber"], 7, "Cursor deve saltar exatamente para a linha 7")
    print("  ✓ Backlinks com contexto, destaque e salto direto para a linha validados")

    # 11. Linux Desktop Nativo (Opção 3) + família Roxo escuro (sem temas legados)
    lin_theme = page.evaluate("""() => {
      const os = document.documentElement.dataset.os || '';
      const sbR = getComputedStyle(document.getElementById('sb')).borderRadius;
      const mnR = getComputedStyle(document.getElementById('mn')).borderRadius;
      const appPad = getComputedStyle(document.getElementById('app')).padding;
      const hasBtn = !document.getElementById('ap');
      UI.mtheme = 'roxo'; UI.mmode = 'dark';
      applyUI();
      const csBody = getComputedStyle(document.body);
      const csRoot = getComputedStyle(document.documentElement);
      return {
        os,
        sbR,
        mnR,
        appPad,
        hasBtn,
        theme: document.documentElement.dataset.mtheme+'/'+document.documentElement.dataset.mmode,
        bg: csBody.backgroundColor,
        ac: csRoot.getPropertyValue('--ac').trim().toLowerCase(),
      };
    }""")
    assert_eq(lin_theme["os"], "linux", "Linux desktop deve ativar data-os=linux")
    assert_eq(lin_theme["sbR"], "0px", "No Linux Desktop Nativo, #sb deve ter border-radius 0px")
    assert_eq(lin_theme["mnR"], "0px", "No Linux Desktop Nativo, #mn deve ter border-radius 0px")
    assert_eq(lin_theme["appPad"], "0px", "No Linux Desktop Nativo, #app deve ter padding 0px")
    assert_true(lin_theme["hasBtn"], "Popover legado de aparência não deve existir")
    assert_eq(lin_theme["theme"], "roxo/dark", "Família Roxo escuro deve aplicar")
    assert_eq(lin_theme["bg"], "rgb(12, 10, 18)", "Roxo escuro deve usar o fundo da família")
    assert_true(lin_theme["ac"] not in ("", "#8b5cf6"), "Destaque vem da família Roxo, não do tema legado")
    print("  ✓ Linux Desktop Nativo (Opção 3) e família Roxo escuro validados")

    assert_eq(errors, [], f"Erros no console/página (Desktop): {errors}")
    ctx.close()


def run_mobile_tests(browser, url: str):
    print("▶ [Mobile 390×844] Iniciando suite…")
    ctx = browser.new_context(
        viewport={"width": 390, "height": 844},
        has_touch=True,
        is_mobile=True,
    )
    page = ctx.new_page()
    errors: list[str] = []
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.on("console", lambda m: errors.append(f"console.error: {m.text}") if m.type == "error" else None)

    page.goto(url, wait_until="domcontentloaded")
    page.wait_for_selector("#cmw .cm-content", timeout=15000)
    page.wait_for_timeout(350)

    page.evaluate("""() => {
      const md = [
        '| Coluna 1 | Coluna 2 | Coluna 3 | Coluna 4 | Total |',
        '| --- | --- | --- | --- | --- |',
        '| Item Alfa | 10 | 20 | 30 | =SUM(B2:D2) |',
        '| Item Beta | 15 | 25 | 35 | =SUM(B3:D3) |'
      ].join('\\n');
      const n = mk('Tabela Mobile', '', md);
      S.notes.unshift(n);
      openId(n.id);
    }""")
    page.wait_for_selector("#cmw .cm-blk-tb table", timeout=10000)
    page.locator("#cmw .cm-blk-tb tbody tr").first.locator("td").first.tap()
    page.wait_for_selector("#tgbar:not([hidden])", timeout=5000)

    mob = page.evaluate("""() => {
      const bar = document.getElementById('tgbar').getBoundingClientRect();
      const docOverflow = document.documentElement.scrollWidth - window.innerWidth;
      const sumCell = document.querySelectorAll('#cmw .cm-blk-tb tbody tr')[0].children[4].textContent.trim();
      return {
        barLeft: bar.left,
        barRight: bar.right,
        docOverflow,
        sumCell,
        hasTcrz: document.querySelectorAll('#tgg .tcrz').length > 0,
        hasTrrz: document.querySelectorAll('#tgg .trrz').length > 0,
      };
    }""")
    assert_true(mob["barLeft"] >= 0 and mob["barRight"] <= 391, f"#tgbar extrapolou viewport mobile: {mob}")
    assert_true(mob["docOverflow"] <= 2, f"Overflow horizontal no shell mobile: {mob['docOverflow']}px")
    assert_eq(mob["sumCell"], "60", "Fórmula =SUM(B2:D2) deve renderizar 60 no mobile")
    assert_true(mob["hasTcrz"] and mob["hasTrrz"], "Handles de toque .tcrz/.trrz devem renderizar no mobile")

    page.locator('#tgbar [data-tb="fc"]').tap()
    page.wait_for_timeout(250)
    assert_true(
        page.evaluate("document.querySelector('#cmw .cm-blk-tb table').classList.contains('tbl-fc')"),
        "Congelar 1.ª coluna no mobile deve ativar .tbl-fc",
    )

    # 2. Gravador de voz mobile: iniciar -> pausar (inclusive fallback sem native pause!) -> retomar -> parar e salvar + IA de Voz
    rec_res = page.evaluate("""async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      // Mock MediaRecorder simulando Android WebView onde pause() lança erro (testa fallback de segmentos!)
      const fakeStream = { getTracks: () => [{ stop(){}, enabled: true, readyState: 'live' }], getAudioTracks: () => [{ stop(){}, enabled: true, readyState: 'live' }] };
      Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: async () => fakeStream } });
      window.MediaRecorder = class FakeMR {
        static isTypeSupported() { return true; }
        constructor(st, opts) { this.state = 'inactive'; this.mimeType = (opts && opts.mimeType) || 'audio/webm'; }
        start() { this.state = 'recording'; }
        pause() { throw new Error('NotSupportedError'); }
        stop() {
          this.state = 'inactive';
          if (this.ondataavailable) this.ondataavailable({ data: new Blob(['AUDIO_DATA'], { type: this.mimeType }) });
          if (this.onstop) this.onstop();
        }
      };

      // Criar nota limpa e iniciar gravação pelo botão mobile
      const n = mk('Nota de Voz', '', '# Reunião\\n\\n');
      S.notes.unshift(n);
      openId(n.id);
      await wait(120);

      document.querySelector('#mbb [data-mb=rec]').click();
      await wait(150);
      const started = !!REC && REC.state === 'recording' && !document.getElementById('mrec').hidden;

      // Pausar pelo botão #mrec-p (forçando o fallback de segmentos Android)
      document.getElementById('mrec-p').click();
      await wait(150);
      const paused = !!REC && REC.state === 'paused' && REC.pausedBySeg === true && document.getElementById('mrec').classList.contains('paused') && document.getElementById('mrec-p').textContent.includes('Retomar');

      // Retomar pelo botão #mrec-p
      document.getElementById('mrec-p').click();
      await wait(150);
      const resumed = !!REC && REC.state === 'recording' && !document.getElementById('mrec').classList.contains('paused');

      // Simular fala captada ao vivo e parar pelo botão #mrec-s
      REC.liveText = 'Hoje revisamos o orçamento do projeto. Preciso enviar a planilha para o João amanhã. Também vamos estudar o novo contrato.';
      VoiceAI.setConfig({ provider: 'device', auto: true, mode: 'organize' });
      document.getElementById('mrec-s').click();
      await wait(600);

      const stopped = !REC && document.getElementById('mrec').hidden;
      const body = cur().body;
      const hasAudioBlk = /```audio rec-/.test(body);
      const hasOrganized = body.includes('### 📝 Resumo (Local)') && body.includes('- [ ] Preciso enviar a planilha');
      const hasAiBtn = !!document.querySelector('.au .au-ai-btn');
      const hasSettingsTab = typeof stPage === 'function' && stPage('voiceai').includes('Gemini Free');
      return { started, paused, resumed, stopped, hasAudioBlk, hasOrganized, hasAiBtn, hasSettingsTab };
    }""")
    assert_true(rec_res["started"], f"Gravador mobile não iniciou: {rec_res}")
    assert_true(rec_res["paused"], f"Gravador mobile não pausou (incluindo fallback Android): {rec_res}")
    assert_true(rec_res["resumed"], f"Gravador mobile não retomou após pausa: {rec_res}")
    assert_true(rec_res["stopped"], f"Gravador mobile não parou pelo botão #mrec-s: {rec_res}")
    assert_true(rec_res["hasAudioBlk"], f"Bloco ```audio não foi inserido na nota: {rec_res}")
    assert_true(rec_res["hasOrganized"], f"IA de Voz (organizador local) não inseriu resumo/tarefas: {rec_res}")
    assert_true(rec_res["hasAiBtn"], f"Botão ✨ IA não apareceu no bloco de áudio: {rec_res}")
    assert_true(rec_res["hasSettingsTab"], f"Aba Configurações → IA de Voz não registrada: {rec_res}")

    # 3. Gemini Free: recuperação automática de HTTP 404 (modelo descontinuado -> descobre e usa gemini-3.5-flash-lite)
    gem_res = page.evaluate("""async () => {
      const origFetch = window.fetch;
      window.fetch = async (url) => {
        if (String(url).includes('/v1beta/models?')) {
          return new Response(JSON.stringify({
            models: [
              { name: 'models/gemini-3.5-flash-lite', supportedGenerationMethods: ['generateContent'] },
              { name: 'models/gemini-3.8-flash', supportedGenerationMethods: ['generateContent'] },
              { name: 'models/embedding-001', supportedGenerationMethods: ['embedContent'] }
            ]
          }), { status: 200, headers: { 'Content-Type': 'application/json' } });
        }
        if (String(url).includes('gemini-2.5-flash-lite:generateContent')) {
          return new Response(JSON.stringify({ error: { message: 'This model models/gemini-2.5-flash-lite is no longer available' } }), { status: 404 });
        }
        if (String(url).includes('gemini-3.5-flash-lite:generateContent')) {
          return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'OK' }] } }] }), { status: 200 });
        }
        return new Response('{}', { status: 404 });
      };
      try {
        VoiceAI.setConfig({ provider: 'gemini', geminiKey: 'AIzaSyTESTKEY123456', geminiModel: 'gemini-2.5-flash-lite', geminiResolved: '' });
        const stEl = document.createElement('div');
        await VoiceAI.testConnection(stEl);
        return { text: stEl.textContent, ok: stEl.classList.contains('ok'), cfg: VoiceAI.getConfig() };
      } finally {
        window.fetch = origFetch;
      }
    }""")
    assert_true(gem_res["ok"] and "gemini-3.5-flash-lite" in gem_res["text"], f"Fallback automático 404 do Gemini falhou: {gem_res}")
    assert_eq(gem_res["cfg"]["geminiModel"], "gemini-3.5-flash-lite", "Modelo salvo deve migrar automaticamente para gemini-3.5-flash-lite")

    assert_eq(errors, [], f"Erros no console/página (Mobile): {errors}")
    print("  ✓ Mobile: layout, gravador (pausar/retomar/parar + fallback Android), IA de Voz e auto-fallback Gemini 404 validados")
    ctx.close()


def main() -> int:
    httpd, url = start_server()
    try:
        with sync_playwright() as p:
            browser = launch_browser(p)
            try:
                run_desktop_tests(browser, url)
                run_mobile_tests(browser, url)
            finally:
                browser.close()
        print("✅ Todos os testes E2E (Desktop + Mobile) passaram sem erros!")
        return 0
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    sys.exit(main())
