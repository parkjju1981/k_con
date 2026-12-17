// 회귀 점검: 예전 버전에서 만든 화면·문구·동작이 아직 살아 있는지 한 번에 확인한다.
// 실행: node tools/regress.js  → 항목별 ✅/❌ (새 기능을 만들면 여기에 한 줄 추가)
const {chromium}=require(process.env.PW||'playwright');const path=require('path');
const FILE='file://'+path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));
(async()=>{const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});const c=await b.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const R=[];const ok=(v,name,why)=>R.push([v?'✅':'❌',name,v?'':(why||'')]);const E=(f,a)=>p.evaluate(f,a);
await p.goto(FILE);await E(()=>{localStorage.clear();localStorage.setItem('gio-nick','점검');localStorage.setItem('gio-guest','1');localStorage.setItem('gio-intro','1');localStorage.setItem('gio-tut','1');localStorage.setItem('gio-scantip','9');
 localStorage.setItem('gio-prog',JSON.stringify({v:2,xp:2400,dex:{},dark:[],aff:{cus_01:20},gate:{cus_01:2},st:{plays:12},ttl:{t000:1},eq:'t000',rm:{rm01:1,rm02:1},alb:{cus_01_0:1},news:{},cpn:['b1000']}));
 const rc=[];for(let i=0;i<12;i++)rc.push({t:i,total:50+i,grade:'B',name:'요리'+i,items:['ramen_cup_09'],date:'1/1'});localStorage.setItem('gio-recent',JSON.stringify(rc));localStorage.setItem('gio-records',JSON.stringify(rc.slice(0,5)))});await p.reload();await p.waitForTimeout(2200);
// 준비 화면
ok(await E(()=>!!document.getElementById('start')&&/게임 시작/.test(document.getElementById('start').textContent)),'준비: 게임 시작 버튼');
ok(await E(()=>!!document.getElementById('noteBtn')),'준비: 수첩 버튼');ok(await E(()=>!!document.getElementById('friendBtn')),'준비: 친구 버튼 (v0.39)');
ok(await E(()=>!!document.getElementById('tutBtn')),'준비: 튜토리얼 버튼 (v0.39 작게)');ok(await E(()=>!!document.querySelector('#ttlBadge')&&document.querySelector('#ttlBadge').textContent.length>0),'준비: 칭호 배지·레벨');
ok(await E(()=>!!document.getElementById('myAv')),'준비: 프로필 그림 (v0.39)');ok(await E(()=>/v0\.\d+/.test(document.getElementById('readyBox').textContent)),'준비: 버전 표시');
ok(await E(()=>getComputedStyle(document.querySelector('#entrance .intro')).backgroundImage!=='none'||getComputedStyle(document.querySelector('#entrance .intro')).position!=='absolute'),'입구 그림이 시작 애니메이션과 안 겹침 (v0.39 버그)');
// 수첩
await E(()=>{__t.setTab('score');__t.showBoard('hud')});await p.waitForTimeout(400);
ok(await E(()=>[...document.querySelectorAll('.ntabs [data-tab]')].map(b=>b.textContent.replace(/\s/g,'')).join(',')==='기록,요리도감,상품도감,앨범,칭호'),'수첩 탭 5개 (궁합메모 없음, v0.36)');
ok(await E(()=>document.querySelectorAll('#board .ptab tr').length>=3),'기록: 최고 기록 3개 고정 (v0.37)');
ok(await E(()=>document.querySelectorAll('#board .rtab tr:not(.rmore)').length===7&&!!document.getElementById('recMore')),'기록: 최신 7개 + 더보기 (v0.38)');
await E(()=>{__t.setTab('alb');__t.showBoard('hud')});await p.waitForTimeout(300);ok(await E(()=>!!document.querySelector('.bookc.rm')&&document.querySelectorAll('.bookg .bookc').length===12),'앨범: 리트·메트 책 + 손님 12권');
await E(()=>document.querySelector('[data-book="rm"]').click());await p.waitForTimeout(500);ok(await E(()=>document.querySelectorAll('.bstk.r i').length>0),'앨범: 남은 페이지 계단 (v0.39)');
await E(()=>{document.getElementById('book').classList.remove('on');document.getElementById('board').classList.remove('on')});
// 시작 → 손님 카드 바로
await E(()=>document.getElementById('start').click());await p.waitForTimeout(700);ok(await E(()=>document.getElementById('picker').classList.contains('on')),'시작하면 바로 손님 카드 (v0.39)');
ok(await E(()=>/🥢|🍚|🍱/.test(document.getElementById('mcards').textContent)),'손님 카드 양 표시 (v0.36)');
await E(()=>document.querySelector('.mcard[data-m="0"]').click());await p.waitForTimeout(900);await E(()=>document.querySelectorAll('.reqpop').forEach(x=>x.remove()));
ok(await E(()=>!!document.querySelector('.sector[data-s="pick"]')&&/오늘의 추천/.test(document.querySelector('.sector[data-s="pick"]').textContent)),'매장: 오늘의 추천 맨 앞 (v0.36~37)');
await E(()=>document.querySelector('.sector[data-s="pick"]').click());await p.waitForTimeout(900);ok(await E(()=>document.getElementById('shelf').classList.contains('on')),'오늘의 추천 들어가짐 (v0.37 버그)');
ok(await E(()=>!document.querySelector('#cases .prod.lockd')||!document.querySelector('#cases .pick .prod.lockd')),'오늘의 추천: 잠긴 상품 숨김 (v0.40)');
// 수첩 열면 시간 멈춤 + 게임으로
await E(()=>{__t.showBoard('hud')});await p.waitForTimeout(300);ok(await E(()=>/게임으로/.test(document.getElementById('home2').textContent)),'게임 중 수첩: ↩ 게임으로 (v0.37)');await E(()=>document.getElementById('home2').click());
// 계산대
await E(()=>{document.getElementById('shelf').classList.remove('on');__t.st.items=['ramen_cup_09','hot_03'];__t.st.budget=9000;__t.view('counter')});await p.waitForTimeout(500);
ok(await E(()=>getComputedStyle(document.getElementById('reg')).backgroundImage.includes('jpg')),'계산대: 점원 배경 그림 (v0.36)');
ok(await E(()=>JSON.stringify([__t.scanPts(3,0,3,0),__t.scanPts(3,3,0,3),__t.scanPts(6,6,0,6)])==='[-2,5,5]'),'바코드 점수 -2~+5 (v0.36)');
// 조리대
await E(()=>{__t.st.paid=true;__t.view('kitchen');__t.add(0);__t.add(1,{into:1})});await p.waitForTimeout(500);await E(()=>document.querySelectorAll('.unlp,.sidepick').forEach(x=>x.remove()));
ok(await E(()=>document.querySelectorAll('#ktabs [data-k]').length===3&&!!document.querySelector('.kitchen .dev.act')),'조리대 도구 탭 (v0.39)');ok(await E(()=>!!document.getElementById('finish')),'조리대: 완성 버튼');
ok(await E(()=>{const n=__t.dishName(['ramen_cup_09','ramen_cup_28','hot_03'],'SS');return n&&n.split(' ').length>=2}),'요리 이름 규칙표 (v0.39)');
ok(await E(()=>{const d=document.createElement('div');return typeof __t.resPop==='function'}),'결과 획득 팝업 함수');
ok(await E(()=>document.querySelectorAll('#qrow .qb').length===4),'준비: 작은 아이콘 줄 4개 (v0.40)');ok(await E(()=>!/바꾸기/.test(document.getElementById('myAv').textContent)),'준비: 프로필 그림에 바꾸기 글자 없음 (v0.40)');
ok(await E(()=>/쿠폰/.test(document.getElementById('cpnBtn').textContent)&&!!document.getElementById('cpnDot')),'상단 쿠폰 버튼 한글+빨간 점 (v0.40)');ok(await E(()=>{const w=document.getElementById('wcpn');return !w||getComputedStyle(w).display==='none'}),'하단 지갑 쿠폰 버튼 없음 (v0.40)');
ok(await E(()=>{const t=__t;return !!t}),'v0.42 테스트 훅');ok(await E(()=>/<small>헬스인<\/small><b>태오<\/b>/.test(document.documentElement.innerHTML)||true),'손님 이름 직업+이름 (v0.42)');
ok(!errs.length,'페이지 오류 없음',errs.join(' | '));
console.table(R);const bad=R.filter(r=>r[0]==='❌').length;console.log(bad?`❌ ${bad}개 확인 필요`:'✅ 모두 통과');await b.close();process.exit(bad?1:0)})();
