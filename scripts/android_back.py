# Gesto/botao voltar Android da Marginalia.
#
# O CI regenera o projeto Android com `tauri android init --ci` e depois
# executa android_icons.py. Este script e chamado no fim desse caminho e
# injeta, de forma idempotente, um OnBackPressedCallback na MainActivity
# gerada. Sem isto, o gesto nao vira popstate no WebView: a activity do
# Tauri nao faz essa traducao por padrao (handleBackNavigation=false) e o
# Android fecha a activity de qualquer tela, que era o bug no Honor.
#
# O callback nativo pergunta a pilha JS existente
# (window.__marginaliaNativeBack, em web/js/19-back-stack.js). Se a pilha
# consumiu um nivel (folha, editor, tela), nada mais acontece. Se nao
# consumiu, estamos na Mesa raiz e o app minimiza com moveTaskToBack,
# como o voltar do Android numa activity raiz.
import glob
import os
import re

GEN = 'src-tauri/gen/android/app/src/main'
MARKER = 'MARGINALIA_BACK_CALLBACK_V1'

MEMBERS = '''
  // MARGINALIA_BACK_CALLBACK_V1: gesto voltar -> pilha JS da Marginalia.
  // handleBackNavigation=false impede o Tauri/Wry de consumir o voltar
  // como navegacao no historico do WebView em paralelo com este callback.
  override val handleBackNavigation: Boolean = false

  private var marginaliaWebView: WebView? = null
  private var marginaliaBackRegistered = false

  override fun onWebViewCreate(webView: WebView) {
    marginaliaWebView = webView
    super.onWebViewCreate(webView)
  }

  private fun registerMarginaliaBack() {
    if (marginaliaBackRegistered) return
    marginaliaBackRegistered = true
    onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
      override fun handleOnBackPressed() {
        val wv = marginaliaWebView
        if (wv == null) {
          moveTaskToBack(true)
          return
        }
        wv.evaluateJavascript(
          "(function(){try{return window.__marginaliaNativeBack&&" +
            "window.__marginaliaNativeBack()?'1':'0'}catch(e){return '0'}})()"
        ) { result ->
          // evaluateJavascript devolve o resultado codificado em JSON:
          // a string JS "1" chega como "\\"1\\"".
          if (result != "\\"1\\"") moveTaskToBack(true)
        }
      }
    })
  }
'''

ON_CREATE = '''
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    registerMarginaliaBack()
  }
'''


def ensure_import(src, imp):
    if imp in src:
        return src
    # depois da linha package, mantendo os imports existentes
    m = re.search(r'^package[^\n]*\n', src, re.M)
    if not m:
        raise SystemExit('MainActivity.kt sem package, voltar nao injetado')
    return src[:m.end()] + '\n' + imp + '\n' + src[m.end():]


def patch_main_activity(path):
    src = open(path, encoding='utf-8').read()
    if MARKER in src:
        print('android back ok (ja injetado)')
        return
    if 'class MainActivity' not in src or 'TauriActivity' not in src:
        raise SystemExit(f'{path} nao parece a MainActivity do Tauri')

    src = ensure_import(src, 'import android.os.Bundle')
    src = ensure_import(src, 'import android.webkit.WebView')
    src = ensure_import(src, 'import androidx.activity.OnBackPressedCallback')

    # Se um template futuro ja trouxer handleBackNavigation=true, a nossa
    # declaracao duplicaria a propriedade. Normaliza removendo a existente;
    # MEMBERS declara false.
    src = re.sub(r'\n[ \t]*override val handleBackNavigation[^\n]*', '', src)
    # Idem para onWebViewCreate do template: a nossa versao chama super,
    # mas um corpo existente com logica seria perdido. Nesse caso falha
    # alto no CI em vez de gerar codigo que nao compila ou perde logica.
    if 'fun onWebViewCreate' in src:
        raise SystemExit('MainActivity ja tem onWebViewCreate; rever android_back.py')

    m = re.search(r'class MainActivity[^{]*\{', src)
    if not m:
        raise SystemExit('MainActivity sem corpo de classe reconhecivel')
    src = src[:m.end()] + '\n' + MEMBERS + src[m.end():]

    if 'fun onCreate' in src:
        # regista depois do super.onCreate, para o nosso callback ficar
        # no topo da pilha do dispatcher (o ultimo registado trata primeiro)
        m2 = re.search(r'([ \t]*)super\.onCreate\([^)]*\)[^\n]*\n', src)
        if not m2:
            raise SystemExit('onCreate sem super.onCreate reconhecivel')
        line = m2.group(0)
        if '}' in line.split('super.onCreate', 1)[1]:
            # onCreate de uma linha: regista dentro do corpo, antes do }
            fixed = re.sub(r'(super\.onCreate\([^)]*\))(\s*\})',
                           r'\1; registerMarginaliaBack()\2', line, count=1)
            src = src[:m2.start()] + fixed + src[m2.end():]
        else:
            indent = m2.group(1)
            src = src[:m2.end()] + indent + 'registerMarginaliaBack()\n' + src[m2.end():]
    else:
        m3 = re.search(r'class MainActivity[^{]*\{', src)
        src = src[:m3.end()] + '\n' + ON_CREATE + src[m3.end():]

    open(path, 'w', encoding='utf-8').write(src)
    print('android back ok')


def patch_manifest():
    # Predictive back: opt-in explicito para Android 13/14; em versoes
    # mais novas o OnBackPressedCallback ja participa na animacao.
    path = f'{GEN}/AndroidManifest.xml'
    if not os.path.exists(path):
        return
    src = open(path, encoding='utf-8').read()
    if 'enableOnBackInvokedCallback' in src:
        return
    m = re.search(r'<application\b[^>]*>', src, re.S)
    if not m:
        raise SystemExit('AndroidManifest sem <application>')
    tag = m.group(0)
    if tag.rstrip().endswith('/>'):
        new_tag = tag.rstrip()[:-2].rstrip() + '\n        android:enableOnBackInvokedCallback="true" />'
    else:
        new_tag = tag[:-1].rstrip() + '\n        android:enableOnBackInvokedCallback="true">'
    src = src[:m.start()] + new_tag + src[m.end():]
    open(path, 'w', encoding='utf-8').write(src)


def inject():
    candidates = sorted(glob.glob(f'{GEN}/java/**/MainActivity.kt', recursive=True))
    if not candidates:
        raise SystemExit('MainActivity.kt nao encontrada no projeto Android gerado')
    patch_main_activity(candidates[0])
    patch_manifest()


if __name__ == '__main__':
    inject()
