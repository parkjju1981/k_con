import json
s=open('src/proto.tpl.html').read()
db=json.load(open('db/gio_db_v0.4.json'))
slim={"categories":[{"id":c["id"],"name":c["name"]} for c in db["categories"]],"actions":[{"id":a["id"],"name":a["name"]} for a in db["actions"]],
"products":[{k:p[k] for k in ["id","name","category","price","tags","allowedActions"]} for p in db["products"]],
"recipes":[{k:r[k] for k in ["id","name","desc","ingredients"]} for r in db["recipes"]],"customers":db["customers"]}
t=s.replace('__DB__',json.dumps(slim,ensure_ascii=False)).replace('__CHARS__',open('src/chars.json').read()).replace('__SCORING__',open('src/scoring.js').read()).replace('__FOOD__',open('src/food.js').read()).replace('__PROG__',open('src/progress.json').read()).replace('__UNL__',open('src/unlock.json').read()).replace('__NAMES__',open('src/names.json').read())
open('index.html','w').write(t)

# 개발자용 일러스트 갤러리 (gallery.html): img/ 폴더의 그림을 이름과 함께 크게 보기
import os
prog=json.load(open('src/progress.json'))
groups=[('메인·계산대·맛 표정',[]),('손님 일러스트',[]),('손님 SD (매장용)',[]),('앨범: 손님 특별 주문',[]),('앨범: 리트·메트',[])]
names={}
for cid,c in prog['cus'].items():
    names[cid]=c['name']+' · '+c['who']
    names['sd_'+cid+'_f']=c['name']+' SD 앞모습'; names['sd_'+cid+'_b']=c['name']+' SD 뒷모습'
    names['al_%s_0'%cid]='%s 첫 만남 — %s'%(c['name'],c.get('first',{}).get('scene',''))
    for i,g in enumerate(c['g']): names['al_%s_%d'%(cid,i+1)]='%s Lv%d 특별 주문 「%s」 — %s'%(c['name'],(i+1)*3,g['illu'],g['scene'])
for r in prog['rm']: names[r['id']]='리트·메트 「%s」 — 조건: %s'%(r['name'],r['need'])
allimg=sorted(f for f in os.listdir('img') if f.lower().endswith(('.jpg','.png','.webp')))
for f in allimg:
    k=f.rsplit('.',1)[0]
    g=1 if k.startswith('cus_') else 2 if k.startswith('sd_') else 3 if k.startswith('al_') else 4 if k.startswith('rm') else 0
    groups[g][1].append((f,names.get(k,k)))
want=[('al_%s_%d'%(cid,i),names['al_%s_%d'%(cid,i)]) for cid in prog['cus'] for i in (0,1,2,3)]+[(r['id'],names[r['id']]) for r in prog['rm']]+[('sd_%s_%s'%(cid,s),names['sd_%s_%s'%(cid,s)]) for cid in prog['cus'] for s in 'fb']
have={f.rsplit('.',1)[0] for f in allimg}
missing=[n for k,n in want if k not in have]
import html as H
sec=''.join('<h2>%s <small>%d장</small></h2><div class="g">%s</div>'%(t,len(L),''.join('<figure data-src="img/%s"><img loading="lazy" src="img/%s" alt=""><figcaption>%s<br><code>%s</code></figcaption></figure>'%(f,f,H.escape(n),f) for f,n in L)) for t,L in groups if L)
miss='<h2>아직 없는 그림 <small>%d장</small></h2><ul>%s</ul>'%(len(missing),''.join('<li>%s</li>'%H.escape(m) for m in missing)) if missing else '<h2>빠진 그림 없음 ✅</h2>'
page='''<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GU 삼분식당 · 일러스트 갤러리</title><meta name="robots" content="noindex">
<style>body{margin:0;font-family:system-ui,sans-serif;background:#fff8ef;color:#3a2a1a;padding:16px}h1{font-size:22px;margin:0 0 4px}h2{font-size:18px;margin:22px 0 8px;border-bottom:2px solid #f0b46a;padding-bottom:4px}small{color:#a08060;font-weight:400}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}figure{margin:0;background:#fff;border-radius:12px;padding:6px;box-shadow:0 2px 6px rgba(0,0,0,.08);cursor:zoom-in}figure img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:8px;background:repeating-conic-gradient(#eee 0 25%,#fff 0 50%) 0 0/16px 16px}
figcaption{font-size:12px;line-height:1.35;margin-top:4px}code{color:#a08060;font-size:11px}#lb{position:fixed;inset:0;background:rgba(20,12,4,.92);display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:12px;z-index:9}#lb.on{display:flex}#lb img{max-width:100%;max-height:84vh;border-radius:10px;background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/20px 20px}#lb p{color:#fff;margin:0;text-align:center;font-size:14px;max-width:640px}
#lb .nav{display:flex;gap:12px}#lb button{font-size:18px;padding:8px 18px;border-radius:99px;border:0;background:#f08a24;color:#fff}ul{font-size:13px;line-height:1.6}</style></head><body>
<h1>GU 삼분식당 · 일러스트 갤러리 (개발자용)</h1><p style="margin:0;color:#806040;font-size:13px">그림을 누르면 크게 보여요. ←/→ 키나 아래 버튼으로 넘겨요. 게임에는 링크되어 있지 않아요.</p>'''+sec+miss+'''
<div id="lb"><img id="lbi" alt=""><p id="lbp"></p><div class="nav"><button id="pv">‹ 이전</button><button id="cl">닫기</button><button id="nx">다음 ›</button></div></div>
<script>const F=[...document.querySelectorAll('figure')];let k=0;const show=i=>{k=(i+F.length)%F.length;const f=F[k];lbi.src=f.dataset.src;lbp.innerHTML=f.querySelector('figcaption').innerHTML;lb.classList.add('on')};
F.forEach((f,i)=>f.onclick=()=>show(i));pv.onclick=e=>{e.stopPropagation();show(k-1)};nx.onclick=e=>{e.stopPropagation();show(k+1)};cl.onclick=()=>lb.classList.remove('on');lb.onclick=e=>{if(e.target===lb)lb.classList.remove('on')};
addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return;if(e.key==='ArrowLeft')show(k-1);if(e.key==='ArrowRight')show(k+1);if(e.key==='Escape')lb.classList.remove('on')});</script></body></html>'''
open('gallery.html','w').write(page)
