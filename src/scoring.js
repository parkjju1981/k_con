// 지오지오컴퍼니 점수 엔진 v0.2 (깐깐한 기본 100점 + 보너스로 100점 초과 가능)
// 총점 100 = 맛 30 + 궁합 25 + 규칙 15 + 가성비 15 + 제작난이도 15 (+ 발견 보너스, 손님 만족 배수)
(function(root){
const FAM={ // 태그 → 맛 계열
 '매운':'spicy','아주매운':'spicy','마라':'spicy','고추장':'spicy',
 '달콤':'sweet','초코':'sweet','딸기':'sweet','바나나':'sweet','꿀':'sweet','카라멜':'sweet','젤리':'sweet','마시멜로':'sweet','잼':'sweet','디저트':'sweet','팥':'sweet','케이크':'sweet',
 '짭짤':'salty','햄':'salty','소시지':'salty','김':'salty','짜장':'salty','케첩':'salty',
 '치즈':'rich','마요':'rich','크림':'rich','버터':'rich','늘어남':'rich','우유':'rich','두유':'rich',
 '새콤':'sour','요거트':'sour','레몬':'sour','토마토':'sour',
 '국물':'soup','우동':'soup','어묵':'soup',
 '밥':'carb','면':'carb','빵':'carb','떡':'carb','쌀':'carb','과자':'carb','감자':'carb','고구마':'carb','옥수수':'carb',
 '참치':'protein','닭':'protein','치킨':'protein','달걀':'protein','소고기':'protein','불고기':'protein','제육':'protein','돈까스':'protein','고기':'protein','단백질':'protein','해물':'protein','게맛살':'protein','명란':'protein','함박':'protein',
 '차가운':'cold','얼음':'cold','아이스':'cold','따뜻':'warm',
 '바삭':'crunchy','튀김':'crunchy',
 '탄산':'fizzy','커피':'bitter','쓴맛':'bitter','차':'bitter',
 '야채':'fresh','과일':'fresh','건강':'fresh','물':'neutral','이온':'neutral'};
// 계열 궁합표: +2 아주 좋음 ~ -2 상극 (대칭)
const SYN={};
function s(a,b,v){SYN[a+'|'+b]=v;SYN[b+'|'+a]=v;}
s('spicy','rich',2);s('spicy','carb',1);s('spicy','sweet',1);s('spicy','protein',1);s('spicy','soup',1);s('spicy','cold',-1);s('spicy','fresh',0);
s('sweet','rich',1);s('sweet','salty',2);s('sweet','cold',2);s('sweet','bitter',1);s('sweet','crunchy',1);s('sweet','soup',-2);s('sweet','protein',-1);
s('salty','carb',1);s('salty','rich',1);s('salty','fizzy',1);s('salty','protein',0);
s('rich','carb',2);s('rich','protein',1);s('rich','fizzy',-2);s('rich','sour',-1);s('rich','bitter',1);
s('soup','carb',2);s('soup','protein',1);s('soup','cold',-2);s('soup','crunchy',-1);s('soup','fizzy',-2);
s('carb','protein',2);s('carb','fresh',0);s('carb','cold',-1);
s('sour','sweet',1);s('sour','fresh',2);s('sour','soup',-1);
s('cold','fizzy',1);s('cold','warm',-2);s('cold','bitter',1);
s('bitter','fizzy',-1);s('bitter','soup',-2);s('fresh','protein',1);s('crunchy','rich',1);s('crunchy','carb',0);
// 규칙: 상식적 순서와 금기
const ORDER={tear:1,cut:1,pour:2,boil:2,wait:3,micro:4,fry:4,top:5,spread:5,squeeze:5,mix:6,ice:6};
const BAD=[ // [조건, 감점, 연출 메시지]
 [(p,a)=>a==='micro'&&p.tags.some(t=>['탄산'].includes(t)),15,'탄산음료를 전자레인지에! 펑!'],
 [(p,a)=>a==='micro'&&p.category==='icecream',10,'아이스크림이 다 녹았어요'],
 [(p,a)=>a==='micro'&&p.category==='protein'&&p.name.includes('계란'),10,'계란이 터졌어요'],
 [(p,a)=>a==='pour'&&['snack','sweet','bread'].includes(p.category),8,'과자가 눅눅해졌어요'],
];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function families(p){return [...new Set(p.tags.map(t=>FAM[t]).filter(Boolean))];}
// steps: [{productId, action, value?}], value는 물 양 또는 초 (액션별 이상 범위와 비교)
function score(db,{items,steps,budget,customer,knownRecipes,elapsedSec,extraBonus}){
 const P=Object.fromEntries(db.products.map(p=>[p.id,p]));
 const ps=items.map(id=>P[id]).filter(Boolean);
 const notes=[];
 // 궁합: 서로 다른 재료 쌍의 평균 (-2~2)
 let pair=0,pn=0,clash=0;
 for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){
   const A=families(ps[i]),B=families(ps[j]);let best=-2,worst=2;
   for(const a of A)for(const b of B){const v=a===b?0.7:(SYN[a+'|'+b]??0);best=Math.max(best,v);worst=Math.min(worst,v);}
   if(!A.length||!B.length){best=0;worst=0;}
   const v=best*0.55+worst*0.45;pair+=v;pn++;if(v<=-0.8)clash++;}
 const avgPair=pn?pair/pn:-0.2;
 const pairQ=clamp(avgPair/1.9,0,1);
 // 조리 정확도
 const accs=[];
 for(const st of steps){ if(st.value==null||!st.ideal)continue;
   const [lo,hi]=st.ideal; const d=st.value<lo?(lo-st.value)/lo:st.value>hi?(st.value-hi)/hi:0; accs.push(clamp(1-d*2,0,1)); }
 const accuracy=accs.length?accs.reduce((a,b)=>a+b,0)/accs.length:0.55;
 // 1) 맛 30: 맛 계열 균형(3~4가지 최적) + 조리 정확도 + 어울림
 const fams=[...new Set(ps.flatMap(families))];
 const variety=fams.length<=1?0.25:fams.length===2?0.6:fams.length<=4?1:Math.max(0.35,1-(fams.length-4)*0.18);
 let taste=30*(0.3*variety+0.3*accuracy+0.4*pairQ);
 // 물 양·데우기 시간 (v0.19: 크게 반영)
 const cookB=[];let cq=[];
 for(const st of steps){if(st.value==null||!st.ideal||!['pour','micro'].includes(st.action))continue;const [lo,hi]=st.ideal,v=st.value;
   const d=v<lo?(lo-v)/lo:v>hi?(v-hi)/hi:0;cq.push(clamp(1-d*2.5,0,1));
   if(st.action==='pour'){if(v>hi+10){cookB.push(['물이 넘쳤어요',-6]);notes.push('물을 너무 많이 부어 넘쳤어요');}else if(v<lo*0.7){cookB.push(['물이 너무 적어요',-5]);notes.push('물이 적어 면이 덜 익었어요');}else if(v>=lo&&v<=hi)cookB.push(['물 양 딱 맞음',3]);}
   else{if(v>hi*1.6){cookB.push(['타 버렸어요',-10]);notes.push('너무 오래 데워서 탔어요');}else if(v>hi*1.2){cookB.push(['너무 오래 데웠어요',-4]);}else if(v<lo*0.6){cookB.push(['덜 데워졌어요',-4]);notes.push('덜 데워져 미지근해요');}else if(v>=lo&&v<=hi)cookB.push(['데우기 시간 딱 맞음',3]);}}
 if(cq.length){const q=cq.reduce((a,b)=>a+b,0)/cq.length;taste*=0.5+0.5*q;}
 if(clash){taste*=Math.max(0.45,1-clash*0.18);notes.push(`안 어울리는 재료 조합이 ${clash}쌍 있어요`);}
 // 2) 궁합 25: 평균 궁합을 깐깐하게 (평균 1.8 이상이어야 만점)
 let synergy=ps.length<2?4:25*Math.pow(clamp(avgPair/1.9,0,1),1.5);
 // 3) 규칙 15: 순서·금기·빠진 조리
 let rule=15; let lastOrder=0,outOfOrder=0;
 const acts=new Set(steps.map(s=>s.action));
 for(const st of steps){const o=ORDER[st.action]||3; if(o+1<lastOrder)outOfOrder++; lastOrder=Math.max(lastOrder,o);
   const p=P[st.productId]; if(p&&!p.allowedActions.includes(st.action)){rule-=2;notes.push(`${p.name}에는 '${st.action}'을 할 수 없어요`);}
   for(const [f,pen,msg] of BAD) if(p&&f(p,st.action)){rule-=pen;notes.push(msg);} }
 rule-=outOfOrder*2;
 const needs=ps.filter(p=>['ramen_cup','ramen_bag'].includes(p.category)||p.tags.includes('국물'));
 if(needs.length&&!acts.has('pour')&&!acts.has('boil')){rule-=6;notes.push('면·국물에 물을 안 부었어요');}
 const nood=ps.filter(p=>['ramen_cup','ramen_bag'].includes(p.category));
 if(nood.length&&acts.has('pour')&&!acts.has('wait')){rule-=4;notes.push('면이 익을 때까지 기다리지 않았어요');}
 const frozen=ps.filter(p=>p.category==='frozen');
 if(frozen.length&&!acts.has('micro')&&!acts.has('fry')){rule-=6;notes.push('냉동식품을 데우지 않았어요');}
 if(ps.length>=2&&!acts.has('mix')&&!acts.has('micro')&&!acts.has('pour'))rule-=2;
 rule=clamp(rule,0,15);
 // 4) 가성비 15: 예산 40~75% 사용 최적 + 완성도에 비례
 const total=ps.reduce((a,p)=>a+p.price,0);
 const ratio=budget?total/budget:0.6;
 let value= ratio>1?0: ratio<0.4? 15*(0.6+ratio) : ratio<=0.75?15 : 15*(1-(ratio-0.75)*1.8);
 value*= Math.pow(clamp((taste+synergy)/55,0.15,1),1.5);
 // 5) 제작난이도 15: 다양한 조리를 정확하게
 const uniqA=acts.size;
 const diff=clamp((steps.length/9)*0.5+(uniqA/6)*0.5,0,1);
 const craft=15*diff*Math.pow(accuracy,1.2);
 const base=clamp(Math.round((taste+synergy+rule+value+craft)*(rule<=3?0.75:1)),0,100);
 // ---- 보너스 (100점을 넘을 수 있음) ----
 const bonuses=[];
 for(const r of (knownRecipes||[])){const inter=r.ingredients.filter(x=>items.includes(x)).length;
   if(inter/r.ingredients.length>=0.8&&inter>=2){bonuses.push(['꿀조합 발견: '+r.name,8]);break;}}
 let fit=1;
 if(customer){const want=customer.likes;const hits=want.filter(t=>ps.some(p=>p.tags.includes(t))).length;
   if(hits){bonuses.push([`미션 ${customer.name} 취향 ${hits}개 맞춤`,Math.min(12,hits*4)]);if(ratio<=1&&ratio>=0.4)bonuses.push(['미션 예산 알뜰하게',3]);}
   else{fit=0.85;notes.push(`${customer.name} 손님 취향과 맞지 않아요`);}}
 if(elapsedSec!=null){if(elapsedSec<=90)bonuses.push(['스피드 조리',3]);else if(elapsedSec<=150)bonuses.push(['빠른 조리',1]);else if(elapsedSec>240)bonuses.push(['너무 오래 걸렸어요',-3]);}
 for(const b of (extraBonus||[]))bonuses.push(b);
 for(const b of cookB)bonuses.push(b);
 const bonus=bonuses.reduce((a,b)=>a+b[1],0);
 const sum=Math.max(0,Math.round(base*fit+bonus));
 const grade=sum>=115?'SSS':sum>=105?'SS':sum>=92?'S':sum>=80?'A':sum>=65?'B':sum>=50?'C':'D';
 return {total:sum,base,grade,bonuses,parts:{taste:+taste.toFixed(1),synergy:+synergy.toFixed(1),rule:+rule.toFixed(1),value:+value.toFixed(1),craft:+craft.toFixed(1),bonus,fit},price:total,notes};
}
root.GioScore={score,FAM,SYN};
if(typeof module!=='undefined')module.exports=root.GioScore;
})(typeof window!=='undefined'?window:globalThis);
