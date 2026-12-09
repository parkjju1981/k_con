const S=require('/root/work/game/scoring.js');const db=require('/root/work/db/gio_db_v0.3.json');
const IDEAL={pour:[250,450],micro:[30,120],wait:[150,240],boil:[200,270]};
const P=Object.fromEntries(db.products.map(p=>[p.id,p]));
const fixSteps=(r,acc=1)=>{const st=[];for(const a of r.actions){const pid=r.ingredients.find(id=>P[id].allowedActions.includes(a))||r.ingredients[0];st.push({productId:pid,action:a,value:IDEAL[a]?(IDEAL[a][0]+IDEAL[a][1])/2*acc:null,ideal:IDEAL[a]||null});}return st;};
const rs=[];for(const r of db.recipes){const x=S.score(db,{items:r.ingredients,steps:fixSteps(r),budget:10000,knownRecipes:db.recipes,elapsedSec:120});rs.push(x.total);console.log(r.name.padEnd(16),x.base,x.total,x.grade,JSON.stringify(x.parts));}
// random combos
let seed=1;const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280};const arr=[];
for(let k=0;k<400;k++){const n=2+Math.floor(rnd()*3);const it=[];for(let i=0;i<n;i++)it.push(db.products[Math.floor(rnd()*db.products.length)].id);
 const st=it.flatMap(id=>{const a=P[id].allowedActions;const x=a[Math.floor(rnd()*a.length)];return [{productId:id,action:x,value:IDEAL[x]?(IDEAL[x][0]+IDEAL[x][1])/2*(0.6+rnd()*0.8):null,ideal:IDEAL[x]||null}]});st.push({productId:it[0],action:'mix'});
 arr.push(S.score(db,{items:it,steps:st,budget:10000,knownRecipes:db.recipes,elapsedSec:150}).total);}
arr.sort((a,b)=>a-b);const q=f=>arr[Math.floor(f*(arr.length-1))];
console.log('random combos: p10',q(.1),'p50',q(.5),'p90',q(.9),'max',arr[arr.length-1]);
console.log('recipes avg',(rs.reduce((a,b)=>a+b)/rs.length).toFixed(1),'min',Math.min(...rs),'max',Math.max(...rs));
