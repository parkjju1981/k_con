const S=require('./scoring.js');const db=require('/root/work/db/gio_db_v0.2.json');
const IDEAL={pour:[250,450],micro:[30,120],wait:[150,240],boil:[200,270]};
function stepsFor(r){return r.actions.map((a,i)=>({productId:r.ingredients[Math.min(i,r.ingredients.length-1)],action:a,value:IDEAL[a]?(IDEAL[a][0]+IDEAL[a][1])/2:null,ideal:IDEAL[a]||null}));}
const fixSteps=(r)=>{const st=[];for(const a of r.actions){const pid=r.ingredients.find(id=>db.products.find(p=>p.id===id).allowedActions.includes(a))||r.ingredients[0];st.push({productId:pid,action:a,value:IDEAL[a]?(IDEAL[a][0]+IDEAL[a][1])/2:null,ideal:IDEAL[a]||null});}return st;};
const out=[];
for(const r of db.recipes){const res=S.score(db,{items:r.ingredients,steps:fixSteps(r),budget:10000,knownRecipes:[]});out.push([r.name,res.total,res.grade,JSON.stringify(res.parts),res.notes.join('/')]);}
const bad=[["콜라+라면+아이스크림 전자레인지",["drink_01","ramen_cup_01","icecream_01"],[{productId:"drink_01",action:"micro",value:60,ideal:[30,120]},{productId:"ramen_cup_01",action:"pour",value:500,ideal:[250,450]}]],
["물 너무 적게 부은 라면",["ramen_cup_01"],[{productId:"ramen_cup_01",action:"pour",value:100,ideal:[250,450]},{productId:"ramen_cup_01",action:"wait",value:60,ideal:[150,240]}]],
["태그 많은 것만 잔뜩",["ramen_cup_06","sweet_02","coffee_01","drink_01","milk_01","fruit_02","snack_01","hot_04"],db.products.filter(p=>["ramen_cup_06"].includes(p.id)).map(p=>({productId:p.id,action:"pour",value:350,ideal:[250,450]}))]];
for(const [n,it,st] of bad){const res=S.score(db,{items:it,steps:st,budget:10000});out.push([n,res.total,res.grade,JSON.stringify(res.parts),res.notes.join('/')]);}
for(const o of out)console.log(o.join(' | '));
