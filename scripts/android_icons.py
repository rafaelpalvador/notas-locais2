import os,glob,sys,subprocess
from PIL import Image,ImageDraw
# Os PNG base não vão no push (só texto): regenera do SVG fonte antes de
# compor launcher/notificação, para nunca usar binário antigo do repo.
# O `prepare` do npm install já fez isto no CI; repetir aqui é barato e
# cobre correr este script sozinho.
subprocess.run(['node','scripts/generate-icons.mjs'],check=True)
R='src-tauri/gen/android/app/src/main/res'
fg=Image.open('src-tauri/icons/android-fg.png').convert('RGBA');full=Image.open('src-tauri/icons/android-full.png').convert('RGBA')
D={'mdpi':(48,108),'hdpi':(72,162),'xhdpi':(96,216),'xxhdpi':(144,324),'xxxhdpi':(192,432)}
for d,(l,f) in D.items():
    p=f'{R}/mipmap-{d}';os.makedirs(p,exist_ok=True)
    fg.resize((f,f),Image.LANCZOS).save(f'{p}/ic_launcher_foreground.png')
    sq=full.resize((l,l),Image.LANCZOS);m=Image.new('L',(l,l),0);ImageDraw.Draw(m).rounded_rectangle((0,0,l-1,l-1),radius=int(l*.22),fill=255);o=Image.new('RGBA',(l,l));o.paste(sq,(0,0),m);o.save(f'{p}/ic_launcher.png')
    m2=Image.new('L',(l,l),0);ImageDraw.Draw(m2).ellipse((0,0,l-1,l-1),fill=255);o2=Image.new('RGBA',(l,l));o2.paste(sq,(0,0),m2);o2.save(f'{p}/ic_launcher_round.png')
for x in glob.glob(f'{R}/values*/ic_launcher_background.xml'):
    s=open(x).read();import re;open(x,'w').write(re.sub(r'#[0-9A-Fa-f]{6,8}','#050505',s))
os.makedirs(f'{R}/values',exist_ok=True)
x=f'{R}/values/ic_launcher_background.xml'
if not os.path.exists(x):open(x,'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n  <color name="ic_launcher_background">#050505</color>\n</resources>\n')
# ícone de notificação: silhueta branca (small, 24dp) + grande colorido.
# Sem isto o plugin usa android.R.drawable.ic_dialog_info (bola com i).
for d,sz in {'mdpi':24,'hdpi':36,'xhdpi':48,'xxhdpi':72,'xxxhdpi':96}.items():
    p=f'{R}/drawable-{d}';os.makedirs(p,exist_ok=True)
    alpha=fg.getchannel('A');bb=alpha.getbbox()
    side=max(bb[2]-bb[0],bb[3]-bb[1]);pad=int(side*.12)
    cx,cy=(bb[0]+bb[2])//2,(bb[1]+bb[3])//2;h=side//2+pad
    a=alpha.crop((cx-h,cy-h,cx+h,cy+h)).resize((sz,sz),Image.LANCZOS)
    white=Image.new('RGBA',(sz,sz),(255,255,255,0));white.putalpha(a)
    white.save(f'{p}/ic_stat_marginalia.png')
    lg=int(sz*2);full.resize((lg,lg),Image.LANCZOS).convert('RGBA').save(f'{p}/ic_notification_large.png')
# CRÍTICO: os ícones de notificação só são referenciados por nome em
# runtime (plugin procura "ic_stat_marginalia" no drawable). Sem keep,
# o shrinkResources do build release apaga os dois, o plugin resolve
# ícone 0 e o build da notificação derruba o app ao abrir (v0.1.108).
os.makedirs(f'{R}/raw',exist_ok=True)
# junta com keeps que já existam (sobrescrever apagava keeps de outros
# recursos referenciados só em runtime, que o shrinkResources comeria)
keep={'@drawable/ic_stat_marginalia','@drawable/ic_notification_large'}
kp=f'{R}/raw/keep.xml'
if os.path.exists(kp):
    import re as _re
    for m in _re.findall(r'tools:keep="([^"]*)"',open(kp,encoding='utf-8').read()):
        keep.update(x.strip() for x in m.split(',') if x.strip())
open(kp,'w',encoding='utf-8').write(
 '<?xml version="1.0" encoding="utf-8"?>\n'
 '<resources xmlns:tools="http://schemas.android.com/tools"\n'
 '    tools:keep="'+','.join(sorted(keep))+'" />\n')
print('android icons ok')
# widgets de tarefas e notas: injetados aqui porque o workflow já chama
# este script depois do tauri android init, sem mudar o workflow
exec(compile(open('scripts/android_widgets.py',encoding='utf-8').read(),'android_widgets.py','exec'),{'__name__':'__main__'})
# gesto voltar: callback nativo na MainActivity gerada, idempotente
exec(compile(open('scripts/android_back.py',encoding='utf-8').read(),'android_back.py','exec'),{'__name__':'__main__'})
