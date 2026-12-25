# Widgets Android da Marginália (tarefas e notas), injetados no projeto
# gerado pelo CI depois do tauri android init. Chamado por android_icons.py,
# que o workflow já executa, sem precisar mudar o workflow.
# Widgets clássicos AppWidgetProvider + RemoteViews, sem dependência nova
# e sem nenhum código no arranque do app.
import os

GEN='src-tauri/gen/android/app/src/main'
JAVA=f'{GEN}/java/app/notaslocais'
RES=f'{GEN}/res'

KOTLIN=r'''
package app.notaslocais

import android.app.Activity
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.view.Gravity
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.RemoteViews
import android.widget.TextView
import android.widget.Toast
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

object WidgetVault {
    // Tauri Android: app_data_dir/app_config_dir = activity.dataDir
    // (/data/user/0/<pkg>), NAO filesDir (.../files). O cofre do app é
    // dataDir/NotasLocais e o vault.txt vive em dataDir/vault.txt.
    fun root(ctx: Context): File {
        try {
            val c = File(ctx.dataDir, "vault.txt")
            if (c.isFile) {
                val p = c.readText().trim()
                if (p.isNotEmpty() && File(p).isDirectory) return File(p)
            }
        } catch (e: Throwable) {}
        return File(ctx.dataDir, "NotasLocais")
    }
    // v0.1.114 gravava em filesDir/NotasLocais (pasta errada, o app nunca
    // via). Recupera as tarefas datadas de lá para a nota Tasks certa,
    // sem duplicar linhas, e aposenta a pasta antiga.
    fun migrateOld(ctx: Context) {
        try {
            val old = File(ctx.filesDir, "NotasLocais")
            val root = root(ctx)
            if (!old.isDirectory || old.canonicalPath == root.canonicalPath) return
            val rx = Regex("""^\s*- \[ \] .+📅\s*\d{4}-\d{2}-\d{2}.*$""")
            val lines = old.walkTopDown()
                .filter { it.isFile && it.extension.equals("md", true) }
                .flatMap { f -> try { f.readLines() } catch (e: Throwable) { emptyList() } }
                .filter { rx.matches(it) }.distinct().toList()
            if (lines.isNotEmpty()) {
                var target = notes(ctx).firstOrNull {
                    it.nameWithoutExtension.equals("Tasks", true) ||
                    it.nameWithoutExtension.equals("Tarefas", true)
                }
                if (target == null) {
                    val dir = File(root, "Caixa de entrada"); dir.mkdirs()
                    target = File(dir, "Tasks.md")
                    target.writeText(WidgetTasks.frontMatter())
                }
                val cur = if (target.isFile) target.readText() else ""
                // tarefas do widget nascem com sino: marcador 🔔 no fim
                // da linha, que o app adota e agenda ao reler o cofre
                val missing = lines.map {
                    if (it.trimEnd().endsWith("🔔")) it else it.trimEnd() + " 🔔"
                }.filter { !cur.lines().contains(it) }
                if (missing.isNotEmpty()) {
                    val sep = if (cur.isEmpty() || cur.endsWith("\n")) "" else "\n"
                    writeAtomic(target, cur + sep + missing.joinToString("\n") + "\n")
                }
            }
            val retired = File(ctx.filesDir, "NotasLocais.widget-migrado")
            if (retired.exists()) retired.deleteRecursively()
            old.renameTo(retired)
        } catch (e: Throwable) {}
    }
    // escrita atômica: temp na mesma pasta + rename. writeText direto
    // truncava a nota se o processo morresse (ou o app gravasse) a meio.
    fun writeAtomic(f: File, text: String) {
        val dir = f.parentFile ?: return
        dir.mkdirs()
        val tmp = File(dir, "." + f.name + ".tmp-widget-" + System.nanoTime())
        tmp.writeText(text)
        if (!tmp.renameTo(f)) { f.writeText(text); tmp.delete() }
    }
    fun notes(ctx: Context): List<File> {
        val r = root(ctx)
        if (!r.isDirectory) return emptyList()
        return r.walkTopDown()
            .filter { it.isFile && it.extension.equals("md", true) && !it.path.contains("/assets/") }
            .toList()
    }
    fun titleOf(f: File): String {
        try {
            val head = f.readLines().take(12)
            if (head.firstOrNull()?.trim() == "---") {
                for (l in head.drop(1)) {
                    if (l.trim() == "---") break
                    if (l.startsWith("title:")) return l.removePrefix("title:").trim().trim('"')
                }
            }
        } catch (e: Throwable) {}
        return f.nameWithoutExtension
    }
    // fixada vive no frontmatter (props.fixada), igual ao pin da Mesa
    fun pinnedOf(f: File): Boolean {
        try {
            val head = f.readLines().take(20)
            if (head.firstOrNull()?.trim() == "---") {
                for (l in head.drop(1)) {
                    if (l.trim() == "---") break
                    if (l.startsWith("fixada:")) {
                        val v = l.removePrefix("fixada:").trim().trim('"')
                        return v.isNotEmpty() && v != "0" && !v.equals("false", true)
                    }
                }
            }
        } catch (e: Throwable) {}
        return false
    }
    // data real, não só formato: 2026-02-31 não é tarefa datada
    fun validDate(d: String): Boolean {
        return try {
            val fmt = SimpleDateFormat("yyyy-MM-dd", Locale.US)
            fmt.isLenient = false
            fmt.format(fmt.parse(d)!!) == d
        } catch (e: Throwable) { false }
    }
    fun validTime(h: String): Boolean {
        val p = h.split(":")
        if (p.size != 2) return false
        val hh = p[0].toIntOrNull() ?: return false
        val mm = p[1].toIntOrNull() ?: return false
        return p[0].length in 1..2 && p[1].length == 2 && hh in 0..23 && mm in 0..59
    }
}

data class WidgetTask(val file: File, val noteTitle: String, val line: String,
                      val text: String, val date: String, val time: String,
                      val bell: Boolean)

object WidgetTasks {
    // quadrada datada, igual à Mesa: bullet redondo nunca é tarefa;
    // aceita * [ ] e hora 9:00, como os parsers JS
    private val rx = Regex("""^\s*[-*]\s+\[ \]\s*(.+?)\s*📅\s*(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}:\d{2}))?.*$""")
    fun all(ctx: Context): List<WidgetTask> {
        WidgetVault.migrateOld(ctx)
        val out = mutableListOf<WidgetTask>()
        for (f in WidgetVault.notes(ctx)) {
            val title = WidgetVault.titleOf(f)
            try {
                var fence = false
                for (line in f.readLines()) {
                    if (line.trimStart().startsWith("```")) { fence = !fence; continue }
                    if (fence) continue
                    val m = rx.matchEntire(line) ?: continue
                    if (!WidgetVault.validDate(m.groupValues[2])) continue
                    val text = m.groupValues[1].replace(Regex("""\s+#\S+"""), "")
                        .replace(Regex("""🔔\s*$"""), "").trim()
                    val rawTime = m.groupValues[3]
                    val time = if (WidgetVault.validTime(rawTime))
                        rawTime.padStart(5, '0') else ""
                    out.add(WidgetTask(f, title, line, text, m.groupValues[2],
                        time, line.trimEnd().endsWith("🔔")))
                }
            } catch (e: Throwable) {}
        }
        return out.sortedWith(compareBy({ it.date }, { it.time.ifEmpty { "99:99" } }, { it.noteTitle }))
    }
    fun toggle(ctx: Context, file: File, exactLine: String): Boolean {
        try {
            // receiver exportado: outra app pode forjar o broadcast com
            // path arbitrário; só escreve .md dentro do cofre
            val rootPath = WidgetVault.root(ctx).canonicalPath
            val target = file.canonicalFile
            if (!target.path.startsWith(rootPath + File.separator) ||
                !target.extension.equals("md", true)) return false
            val lines = target.readLines().toMutableList()
            // exata primeiro; se o app reescreveu a nota (espaços/marcador),
            // casa pela linha aparada para não falhar em silêncio
            var i = lines.indexOfFirst { it == exactLine }
            if (i < 0) i = lines.indexOfFirst {
                it.trim() == exactLine.trim() && it.contains("- [ ]") }
            if (i < 0) return false
            lines[i] = lines[i].replaceFirst("[ ]", "[x]")
            WidgetVault.writeAtomic(target, lines.joinToString("\n") + "\n")
            return true
        } catch (e: Throwable) { return false }
    }
    fun frontMatter(): String {
        val ts = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.US).format(Date())
        return "---\nid: \"" + java.util.UUID.randomUUID() + "\"\ntitle: \"Tasks\"\n" +
            "created: " + ts + "\nupdated: " + ts + "\ntags: []\n---\n\n"
    }
    fun create(ctx: Context, title: String, date: String, time: String) {
        WidgetVault.migrateOld(ctx)
        val root = WidgetVault.root(ctx)
        var target = WidgetVault.notes(ctx).firstOrNull {
            it.nameWithoutExtension.equals("Tasks", true) || it.nameWithoutExtension.equals("Tarefas", true)
        }
        if (target == null) {
            val dir = File(root, "Caixa de entrada"); dir.mkdirs()
            target = File(dir, "Tasks.md")
            // com frontmatter/id: sem id o sync do app ignora a nota nova
            target.writeText(frontMatter())
        }
        // 🔔 no fim: sino ligado. O estado do sino no app vive em
        // localStorage, que o widget não alcança; o marcador na linha é
        // o canal, e o app adota e agenda ao reler o cofre.
        val cleanTitle = title.replace(Regex("\\s+"), " ").trim()
            .removeSuffix("🔔").trim()
        val line = "- [ ] " + cleanTitle + " 📅 " + date +
            (if (time.isNotEmpty()) " " + time else "") + " 🔔"
        val old = if (target.isFile) target.readText() else ""
        val sep = if (old.isEmpty() || old.endsWith("\n")) "" else "\n"
        WidgetVault.writeAtomic(target, old + sep + line + "\n")
    }
}

fun widgetPending(ctx: Context, intent: Intent, code: Int): PendingIntent =
    PendingIntent.getBroadcast(ctx, code, intent,
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)

fun widgetOpenApp(ctx: Context): PendingIntent {
    val i = ctx.packageManager.getLaunchIntentForPackage(ctx.packageName) ?: Intent()
    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    return PendingIntent.getActivity(ctx, 9101, i,
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
}

fun refreshWidgets(ctx: Context) {
    // redesenho direto e síncrono, sem volta por broadcast: o broadcast
    // ACTION_APPWIDGET_UPDATE enviado pelo próprio processo podia não
    // chegar antes de o Android matar o processo do receiver, e o
    // widget ficava com a tarefa concluída na lista (v0.1.115)
    val mgr = AppWidgetManager.getInstance(ctx)
    val tasks = TasksWidgetProvider()
    for (id in mgr.getAppWidgetIds(ComponentName(ctx, TasksWidgetProvider::class.java)))
        tasks.update(ctx, mgr, id)
    val notes = NotesWidgetProvider()
    for (id in mgr.getAppWidgetIds(ComponentName(ctx, NotesWidgetProvider::class.java)))
        notes.update(ctx, mgr, id)
}

class TasksWidgetProvider : AppWidgetProvider() {
    override fun onUpdate(ctx: Context, mgr: AppWidgetManager, ids: IntArray) {
        for (id in ids) update(ctx, mgr, id)
    }
    override fun onReceive(ctx: Context, intent: Intent) {
        super.onReceive(ctx, intent)
        if (intent.action == "app.notaslocais.WIDGET_TOGGLE") {
            val path = intent.getStringExtra("path") ?: return
            val line = intent.getStringExtra("line") ?: return
            WidgetTasks.toggle(ctx, File(path), line)
            refreshWidgets(ctx)
        }
    }
    fun update(ctx: Context, mgr: AppWidgetManager, id: Int) {
        val rv = RemoteViews(ctx.packageName, R.layout.widget_tasks)
        val create = Intent(ctx, CreateTaskActivity::class.java)
        rv.setOnClickPendingIntent(R.id.widget_add, PendingIntent.getActivity(
            ctx, 9102, create, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE))
        rv.setOnClickPendingIntent(R.id.widget_title, widgetOpenApp(ctx))
        rv.removeAllViews(R.id.widget_rows)
        val tasks = WidgetTasks.all(ctx).take(7)
        if (tasks.isEmpty()) {
            val empty = RemoteViews(ctx.packageName, R.layout.widget_group_row)
            empty.setTextViewText(R.id.group_title, "Nenhuma tarefa com data. Toque em + para criar.")
            rv.addView(R.id.widget_rows, empty)
        }
        var lastNote = ""
        for (t in tasks) {
            if (t.noteTitle != lastNote) {
                lastNote = t.noteTitle
                val g = RemoteViews(ctx.packageName, R.layout.widget_group_row)
                g.setTextViewText(R.id.group_title, t.noteTitle)
                rv.addView(R.id.widget_rows, g)
            }
            val row = RemoteViews(ctx.packageName, R.layout.widget_task_row)
            row.setTextViewText(R.id.task_text, t.text)
            val fmt = SimpleDateFormat("d MMM", Locale("pt", "BR"))
            val parsed = try { SimpleDateFormat("yyyy-MM-dd", Locale.US).parse(t.date) } catch (e: Throwable) { null }
            row.setTextViewText(R.id.task_date,
                (if (parsed != null) fmt.format(parsed) else t.date) +
                if (t.time.isNotEmpty()) " " + t.time else "")
            // data única por tarefa: extras não contam para a identidade
            // do PendingIntent, sem isto linhas podiam partilhar o clique
            val toggle = Intent(ctx, TasksWidgetProvider::class.java)
                .setAction("app.notaslocais.WIDGET_TOGGLE")
                .setData(Uri.parse("marginalia://toggle/" +
                    (t.file.absolutePath + t.line).hashCode()))
                .putExtra("path", t.file.absolutePath)
                .putExtra("line", t.line)
            row.setOnClickPendingIntent(R.id.task_check,
                widgetPending(ctx, toggle, (t.file.absolutePath + t.line).hashCode()))
            row.setTextViewText(R.id.task_bell, if (t.bell) "🔔" else "🔕")
            row.setOnClickPendingIntent(R.id.task_bell, widgetOpenApp(ctx))
            row.setOnClickPendingIntent(R.id.task_text, widgetOpenApp(ctx))
            rv.addView(R.id.widget_rows, row)
        }
        mgr.updateAppWidget(id, rv)
    }
}

class NotesWidgetProvider : AppWidgetProvider() {
    override fun onUpdate(ctx: Context, mgr: AppWidgetManager, ids: IntArray) {
        for (id in ids) update(ctx, mgr, id)
    }
    fun update(ctx: Context, mgr: AppWidgetManager, id: Int) {
        val rv = RemoteViews(ctx.packageName, R.layout.widget_notes)
        val newNote = Intent(Intent.ACTION_VIEW, Uri.parse("marginalia://new?title=Nova%20nota"))
            .setPackage(ctx.packageName).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        rv.setOnClickPendingIntent(R.id.cap_note, PendingIntent.getActivity(
            ctx, 9103, newNote, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE))
        rv.setOnClickPendingIntent(R.id.cap_audio, widgetOpenApp(ctx))
        rv.setOnClickPendingIntent(R.id.cap_draw, widgetOpenApp(ctx))
        rv.setOnClickPendingIntent(R.id.cap_search, widgetOpenApp(ctx))
        WidgetVault.migrateOld(ctx)
        rv.removeAllViews(R.id.notes_rows)
        val recent = WidgetVault.notes(ctx).sortedByDescending { it.lastModified() }.take(4)
        if (recent.isEmpty()) {
            val empty = RemoteViews(ctx.packageName, R.layout.widget_group_row)
            empty.setTextViewText(R.id.group_title, "Nenhuma nota ainda.")
            rv.addView(R.id.notes_rows, empty)
        }
        for ((idx, f) in recent.withIndex()) {
            val row = RemoteViews(ctx.packageName, R.layout.widget_note_row)
            row.setTextViewText(R.id.note_title,
                (if (WidgetVault.pinnedOf(f)) "📌 " else "") + WidgetVault.titleOf(f))
            row.setOnClickPendingIntent(R.id.note_title, widgetOpenApp(ctx))
            rv.addView(R.id.notes_rows, row)
        }
        mgr.updateAppWidget(id, rv)
    }
}

class CreateTaskActivity : Activity() {
    override fun onCreate(saved: Bundle?) {
        super.onCreate(saved)
        val pad = (20 * resources.displayMetrics.density).toInt()
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(pad, pad, pad, pad)
            setBackgroundColor(Color.parseColor("#221A33"))
        }
        val title = TextView(this).apply {
            text = "Nova tarefa"; textSize = 20f; setTextColor(Color.parseColor("#F2EEFB"))
        }
        val input = EditText(this).apply {
            hint = "O que você tem para fazer?"
            setTextColor(Color.parseColor("#F2EEFB")); setHintTextColor(Color.parseColor("#857AA3"))
        }
        val date = EditText(this).apply {
            setText(SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date()))
            setTextColor(Color.parseColor("#F2EEFB"))
        }
        val time = EditText(this).apply {
            hint = "Hora HH:MM (opcional)"
            setTextColor(Color.parseColor("#F2EEFB")); setHintTextColor(Color.parseColor("#857AA3"))
        }
        val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.END }
        val cancel = Button(this).apply { text = "Cancelar"; setOnClickListener { finish() } }
        val save = Button(this).apply {
            text = "Guardar"
            setOnClickListener {
                val t = input.text.toString().trim()
                val d = date.text.toString().trim()
                val h = time.text.toString().trim()
                if (t.isEmpty() || !WidgetVault.validDate(d)) {
                    Toast.makeText(this@CreateTaskActivity, "Título e data válida AAAA-MM-DD", Toast.LENGTH_SHORT).show()
                    return@setOnClickListener
                }
                if (h.isNotEmpty() && !WidgetVault.validTime(h)) {
                    Toast.makeText(this@CreateTaskActivity, "Hora inválida, use HH:MM", Toast.LENGTH_SHORT).show()
                    return@setOnClickListener
                }
                WidgetTasks.create(this@CreateTaskActivity, t, d,
                    if (h.isEmpty()) "" else h.padStart(5, '0'))
                refreshWidgets(this@CreateTaskActivity)
                Toast.makeText(this@CreateTaskActivity, "Tarefa criada", Toast.LENGTH_SHORT).show()
                finish()
            }
        }
        row.addView(cancel); row.addView(save)
        root.addView(title); root.addView(input); root.addView(date); root.addView(time); root.addView(row)
        setContentView(root)
        input.requestFocus()
    }
}
'''

LAYOUTS = {
'widget_tasks.xml': '''<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent" android:layout_height="match_parent"
    android:orientation="vertical" android:padding="16dp"
    android:background="@drawable/widget_bg">
    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content"
        android:orientation="horizontal" android:gravity="center_vertical">
        <TextView android:id="@+id/widget_title" android:layout_width="0dp"
            android:layout_height="wrap_content" android:layout_weight="1"
            android:text="§ Tarefas" android:textColor="#F2EEFB"
            android:textSize="17sp" android:textStyle="bold"/>
        <TextView android:id="@+id/widget_add" android:layout_width="36dp"
            android:layout_height="36dp" android:gravity="center"
            android:background="@drawable/widget_btn_bg" android:text="+"
            android:textColor="#FFFFFF" android:textSize="22sp"/>
    </LinearLayout>
    <LinearLayout android:id="@+id/widget_rows" android:layout_width="match_parent"
        android:layout_height="wrap_content" android:orientation="vertical"
        android:layout_marginTop="6dp"/>
</LinearLayout>
''',
'widget_notes.xml': '''<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent" android:layout_height="match_parent"
    android:orientation="vertical" android:padding="16dp"
    android:background="@drawable/widget_bg">
    <TextView android:layout_width="match_parent" android:layout_height="wrap_content"
        android:text="§ Marginália" android:textColor="#F2EEFB"
        android:textSize="17sp" android:textStyle="bold"/>
    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content"
        android:orientation="horizontal" android:layout_marginTop="10dp">
        <TextView android:id="@+id/cap_note" android:layout_width="0dp" android:layout_weight="1"
            android:layout_height="wrap_content" android:gravity="center" android:padding="8dp"
            android:background="@drawable/widget_btn_bg" android:text="Nota" android:textColor="#FFFFFF"/>
        <TextView android:id="@+id/cap_audio" android:layout_width="0dp" android:layout_weight="1"
            android:layout_height="wrap_content" android:gravity="center" android:padding="8dp"
            android:layout_marginStart="8dp" android:background="@drawable/widget_btn_bg"
            android:text="Áudio" android:textColor="#FFFFFF"/>
        <TextView android:id="@+id/cap_draw" android:layout_width="0dp" android:layout_weight="1"
            android:layout_height="wrap_content" android:gravity="center" android:padding="8dp"
            android:layout_marginStart="8dp" android:background="@drawable/widget_btn_bg"
            android:text="Desenho" android:textColor="#FFFFFF"/>
        <TextView android:id="@+id/cap_search" android:layout_width="0dp" android:layout_weight="1"
            android:layout_height="wrap_content" android:gravity="center" android:padding="8dp"
            android:layout_marginStart="8dp" android:background="@drawable/widget_btn_bg"
            android:text="Buscar" android:textColor="#FFFFFF"/>
    </LinearLayout>
    <LinearLayout android:id="@+id/notes_rows" android:layout_width="match_parent"
        android:layout_height="wrap_content" android:orientation="vertical"
        android:layout_marginTop="8dp"/>
</LinearLayout>
''',
'widget_group_row.xml': '''<?xml version="1.0" encoding="utf-8"?>
<TextView xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/group_title" android:layout_width="match_parent"
    android:layout_height="wrap_content" android:layout_marginTop="8dp"
    android:textColor="#857AA3" android:textSize="12sp" android:textStyle="bold"/>
''',
'widget_task_row.xml': '''<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent" android:layout_height="wrap_content"
    android:orientation="horizontal" android:gravity="center_vertical"
    android:paddingTop="5dp" android:paddingBottom="5dp">
    <TextView android:id="@+id/task_check" android:layout_width="34dp"
        android:layout_height="34dp" android:gravity="center"
        android:text="☐" android:textColor="#9A7BFF" android:textSize="22sp"/>
    <TextView android:id="@+id/task_text" android:layout_width="0dp" android:layout_weight="1"
        android:layout_height="wrap_content" android:textColor="#F2EEFB" android:textSize="15sp"
        android:maxLines="2" android:ellipsize="end"/>
    <TextView android:id="@+id/task_date" android:layout_width="wrap_content"
        android:layout_height="wrap_content" android:layout_marginStart="8dp"
        android:textColor="#9A7BFF" android:textSize="12sp" android:textStyle="bold"/>
    <TextView android:id="@+id/task_bell" android:layout_width="32dp"
        android:layout_height="32dp" android:gravity="center"
        android:text="🔕" android:textSize="15sp"/>
</LinearLayout>
''',
'widget_note_row.xml': '''<?xml version="1.0" encoding="utf-8"?>
<TextView xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/note_title" android:layout_width="match_parent"
    android:layout_height="wrap_content" android:paddingTop="6dp" android:paddingBottom="6dp"
    android:textColor="#F2EEFB" android:textSize="15sp"
    android:maxLines="1" android:ellipsize="end"/>
''',
}

DRAWABLES = {
'widget_bg.xml': '''<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <corners android:radius="24dp"/>
    <solid android:color="#221A33"/>
    <stroke android:width="1dp" android:color="#352B4F"/>
</shape>
''',
'widget_btn_bg.xml': '''<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <corners android:radius="999dp"/>
    <solid android:color="#9A7BFF"/>
</shape>
''',
}

def widget_info(layout, desc):
    return f'''<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="250dp" android:minHeight="110dp"
    android:targetCellWidth="4" android:targetCellHeight="2"
    android:maxResizeWidth="400dp" android:maxResizeHeight="400dp"
    android:updatePeriodMillis="1800000"
    android:initialLayout="@layout/{layout}"
    android:previewLayout="@layout/{layout}"
    android:resizeMode="horizontal|vertical"
    android:widgetCategory="home_screen"
    android:description="@string/{desc}"/>
'''

# android:description no appwidget-provider exige referência @string,
# texto literal faz o aapt2 falhar o link (run 111). As strings vivem aqui.
WIDGET_STRINGS = '''<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="widget_tasks_desc">Tarefas com data da Marginália</string>
    <string name="widget_notes_desc">Notas e captura rápida da Marginália</string>
</resources>
'''

def write(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + '.tmp-marginalia'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write(content)
    os.replace(tmp, path)

def inject():
    write(f'{JAVA}/Widgets.kt', KOTLIN)
    for name, content in LAYOUTS.items():
        write(f'{RES}/layout/{name}', content)
    for name, content in DRAWABLES.items():
        write(f'{RES}/drawable/{name}', content)
    write(f'{RES}/values/widget_strings.xml', WIDGET_STRINGS)
    write(f'{RES}/xml/widget_tasks_info.xml', widget_info('widget_tasks', 'widget_tasks_desc'))
    write(f'{RES}/xml/widget_notes_info.xml', widget_info('widget_notes', 'widget_notes_desc'))
    manifest = f'{GEN}/AndroidManifest.xml'
    s = open(manifest, encoding='utf-8').read()
    additions = ''
    if 'TasksWidgetProvider' not in s:
        additions += '''
        <receiver android:name="app.notaslocais.TasksWidgetProvider" android:exported="true">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
                <action android:name="app.notaslocais.WIDGET_TOGGLE" />
            </intent-filter>
            <meta-data android:name="android.appwidget.provider"
                android:resource="@xml/widget_tasks_info" />
        </receiver>
        <receiver android:name="app.notaslocais.NotesWidgetProvider" android:exported="true">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data android:name="android.appwidget.provider"
                android:resource="@xml/widget_notes_info" />
        </receiver>
        <activity android:name="app.notaslocais.CreateTaskActivity"
            android:exported="false"
            android:theme="@android:style/Theme.Material.Dialog.NoActionBar"
            android:excludeFromRecents="true" />
'''
    if additions:
        if '</application>' not in s:
            raise SystemExit('AndroidManifest sem </application>, widgets não injetados')
        s = s.replace('</application>', additions + '    </application>', 1)
        write(manifest, s)
    print('android widgets ok')

if __name__ == '__main__':
    inject()
