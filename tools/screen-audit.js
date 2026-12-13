// 화면 점검: 휴대폰 크기에서 각 화면을 열고 '화면 안 스크롤'(내부 스크롤 상자)과 화면 밖으로 넘치는 요소를 찾는다.
// 실행: node tools/screen-audit.js [index.html 경로]  → tools/audit/*.png 와 결과 표
const {chromium}=require(process.env.PW||'playwright');const path=require('path');const fs=require('fs');
const FILE='file://'+path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));const OUT=path.join(__dirname,'audit');fs.mkdirSync(OUT,{recursive:true});
const SIZES=[[393,852],[360,740]];
(async()=>{const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});const rep=[];
for(const [W,H] of SIZES){const c=await b.newContext({viewport:{width:W,height:H},isMobile:true,hasTouch:true,deviceScaleFactor:1});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(FILE);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('gio-nick','점검');localStorage.setItem('gio-guest','1');localStorage.setItem('gio-intro','1');localStorage.setItem('gio-scantip','9');localStorage.setItem('gio-tut','1');localStorage.setItem('gio-prog',JSON.stringify({v:2,xp:2400,dex:{},dark:[],aff:{cus_01:20},gate:{cus_01:2},st:{plays:12},ttl:{t000:1},eq:'t000',rm:{rm01:1,rm02:1,rm03:1},alb:{cus_01_0:1,cus_01_1:1},news:{},cpn:['b1000','xp2']}))});await p.reload();await p.waitForTimeout(2200);
const check=async name=>{await p.waitForTimeout(500);const r=await p.evaluate(([W,H])=>{const out=[];const vis=e=>{const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&e.offsetParent!==null||s.position==='fixed'};
 const sel=e=>e.id?'#'+e.id:e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'');
 for(const e of document.querySelectorAll('body *')){if(!vis(e))continue;const s=getComputedStyle(e);if(/(auto|scroll)/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+4&&e.clientHeight>60&&!e.closest('.mcards,.street,.ctabs,.likes,.pevs,.bdots')&&!e.matches('#cases,#board>.res,.frbody,.avsh .ubox,.bpage'))out.push('안쪽 스크롤 '+sel(e)+` (${e.clientHeight}→${e.scrollHeight})`)}
 const dh=document.documentElement.scrollHeight;if(dh>H+2)out.push(`페이지 길이 ${dh}px (화면 ${H})`);return out},[W,H]);
 await p.screenshot({path:path.join(OUT,`${W}_${name}.png`)});rep.push([`${W}x${H}`,name,r.length?r.join(' / '):'OK'])};
const T=(f,a)=>p.evaluate(f,a);
await check('준비화면');
await T(()=>document.getElementById('start').click());await check('손님고르기');
await T(()=>{const m=document.querySelector('.mcard[data-m="0"]');m&&m.click()});await p.waitForTimeout(800);await T(()=>document.querySelectorAll('.reqpop').forEach(x=>x.remove()));await check('매장');
await T(()=>document.querySelector('.sector[data-s="pick"]').click());await p.waitForTimeout(1200);await check('진열대');
await T(()=>{document.getElementById('shelf').classList.remove('on');__t.st.items=['ramen_cup_09','hot_03'];__t.st.budget=9000;__t.view('counter')});await check('계산대');
await T(()=>{__t.st.paid=true;__t.view('kitchen');__t.add(0);__t.add(1,{into:1})});await p.waitForTimeout(600);await T(()=>document.querySelectorAll('.unlp,.sidepick').forEach(x=>x.remove()));await check('조리대');
for(const tb of ['score','dex','pdx','alb','ttl']){await T(t=>{__t.setTab(t);__t.showBoard('hud')},tb);await check('수첩_'+tb)}
await T(()=>document.getElementById('board').classList.remove('on'));
await T(()=>document.querySelector('[data-book="rm"]')?0:0);
console.log(errs.length?'오류: '+errs.join(' | '):'');await c.close()}
await b.close();console.table(rep)})();
