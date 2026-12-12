// 지오지오컴퍼니 점수 엔진 v0.35 (v0.3 + 샐러드 종류, 건강 궁합, 가성비 완화, 메인 기준 예산)
const ACTN={place:'담기',pour:'물 붓기',micro:'전자레인지',tear:'찢어 넣기',top:'토핑',mix:'섞기',wait:'기다리기',cut:'자르기',squeeze:'짜 넣기',spread:'바르기',boil:'끓이기',fry:'굽기',ice:'얼음 넣기'};
function jo(w,a,b){const c=(w||'').trim().slice(-1).charCodeAt(0);if(c>=0xAC00&&c<=0xD7A3)return w+((c-0xAC00)%28?a:b);return w+b}
// 총점 100 = 맛 30 + 궁합 25 + 규칙 15 + 가성비 15 + 제작난이도 15 (+ 보너스, 손님 만족 배수)
// v0.3: 요리 종류(라면·밥·뜨거운 요리·빵·디저트·음료·간식)를 먼저 판정해 종류마다 필요한 조리와 기준이 다름
//       (디저트·음료는 물·전자레인지 없이도 만점 가능), 재료 이름표(태그) 단위 궁합표 + 맛 계열 궁합표 2단,
//       모르는 조합은 '무난'(벌점 X), 안 어울리는 조합만 감점, 실험 조합 보너스.
(function(root){
const FAM={ // 태그 → 맛 계열(여러 개 가능)
 '매운':'spicy','아주매운':'spicy','마라':'spicy','고추장':'spicy','비빔':'spicy','김치':['spicy','sour'],
 '달콤':'sweet','초코':'sweet','딸기':['sweet','fruity'],'바나나':['sweet','fruity'],'꿀':'sweet','카라멜':'sweet','젤리':'sweet','마시멜로':'sweet','잼':'sweet','디저트':'sweet','팥':'sweet','케이크':'sweet','바닐라':'sweet','헤이즐넛':'sweet','복숭아':['sweet','fruity'],
 '짭짤':'salty','햄':['salty','protein'],'소시지':['salty','protein'],'김':'salty','짜장':'salty','케첩':'salty','볶음':'salty','소스':'salty',
 '치즈':'rich','마요':'rich','크림':'rich','버터':'rich','늘어남':'rich','우유':'rich','두유':'rich','카레':['rich','spicy'],'피자':['rich','carb'],
 '새콤':'sour','요거트':['sour','rich'],'레몬':'sour','토마토':['sour','fresh'],'상큼':'sour','오렌지':['sour','fruity'],
 '국물':'soup','우동':['soup','carb'],'어묵':['soup','protein'],
 '밥':'carb','면':'carb','빵':'carb','떡':'carb','쌀':'carb','과자':['carb','crunchy'],'감자':'carb','고구마':['carb','sweet'],'옥수수':['carb','sweet'],
 '참치':'protein','닭':'protein','치킨':'protein','달걀':'protein','반숙':'protein','소고기':'protein','불고기':'protein','제육':'protein','돈까스':['protein','crunchy'],'고기':'protein','단백질':'protein','해물':'protein','새우':'protein','게맛살':'protein','명란':['protein','salty'],'함박':'protein','만두':['protein','carb'],
 '차가운':'cold','얼음':'cold','아이스':'cold','따뜻':'warm',
 '바삭':'crunchy','튀김':'crunchy',
 '탄산':'fizzy','에너지':'fizzy','커피':'bitter','쓴맛':'bitter','차':'bitter','민트':'fresh',
 '야채':'fresh','과일':['fresh','fruity'],'건강':'fresh','양파':'fresh','순한':'mild','물':'neutral','이온':'neutral','음료':'neutral'};
const SYN={};
function s(a,b,v){SYN[a+'|'+b]=v;SYN[b+'|'+a]=v;}
s('spicy','rich',2);s('spicy','carb',1);s('spicy','sweet',0.8);s('spicy','protein',1);s('spicy','soup',1.2);s('spicy','cold',-0.6);s('spicy','fresh',0.3);s('spicy','mild',1);s('spicy','sour',0.4);s('spicy','fruity',-0.6);s('spicy','bitter',-0.8);
s('sweet','rich',1.4);s('sweet','salty',1.6);s('sweet','cold',1.6);s('sweet','bitter',1);s('sweet','crunchy',1.2);s('sweet','soup',-2);s('sweet','protein',-0.8);s('sweet','fruity',1.4);s('sweet','sour',1);s('sweet','carb',0.6);s('sweet','fizzy',0.6);
s('salty','carb',1.2);s('salty','rich',1.2);s('salty','fizzy',1);s('salty','protein',0.6);s('salty','crunchy',1);s('salty','fruity',-0.6);s('salty','soup',0.6);
s('rich','carb',1.8);s('rich','protein',1.2);s('rich','fizzy',-1.6);s('rich','sour',-0.3);s('rich','bitter',1);s('rich','fruity',1.2);s('rich','cold',0.8);s('rich','soup',0.6);
s('soup','carb',2);s('soup','protein',1.2);s('soup','cold',-2);s('soup','crunchy',-0.5);s('soup','fizzy',-2);s('soup','fruity',-1.6);s('soup','sour',-0.4);
s('carb','protein',1.8);s('carb','fresh',0.4);s('carb','cold',-0.6);s('carb','crunchy',0.6);
s('sour','fresh',1.6);s('sour','fruity',1.4);s('sour','cold',1);s('sour','crunchy',0.6);
s('cold','fizzy',1.2);s('cold','warm',-2);s('cold','bitter',1);s('cold','fruity',1.4);s('cold','crunchy',1);
s('bitter','fizzy',-1);s('bitter','soup',-2);s('bitter','fruity',-0.3);s('fresh','protein',1);s('fresh','fruity',1);s('crunchy','rich',1.2);s('crunchy','protein',0.8);
s('fizzy','protein',0.8);s('fizzy','crunchy',1);s('fizzy','fruity',1);s('mild','rich',1);s('mild','carb',1);
// 재료 이름표(태그) 단위 궁합: 실제로 유명한 조합·상극 (계열보다 우선)
const TP={};
function t(a,b,v,m){TP[a+'|'+b]=[v,m,a,b];TP[b+'|'+a]=[v,m,a,b];}
[['바나나','우유',2.2,'바나나+우유는 찰떡'],['딸기','우유',2.2,'딸기 우유 조합'],['초코','바나나',2.2,'초코바나나!'],['초코','우유',1.6],['요거트','과일',2.2,'요거트+과일은 정석'],['요거트','바나나',2.2,'요거트+바나나 부드러움'],['요거트','딸기',2.2,'딸기 요거트'],['요거트','꿀',2.3,'꿀 요거트'],['요거트','과자',1.8,'요거트에 바삭한 과자'],['요거트','우유',1.4],['요거트','초코',1.4],
['바닐라','커피',2.3,'아포가토 느낌'],['바닐라','과일',1.6],['바닐라','초코',1.6],['바닐라','과자',1.8,'아이스크림+과자 꿀조합'],['바닐라','탄산',1.8,'플로트 음료'],['차가운','과자',1.2],['팥','떡',2.2,'팥+떡 빙수 맛'],['팥','우유',1.8,'팥빙수 우유'],['팥','바닐라',1.6],
['커피','우유',2.2,'라떼 조합'],['커피','초코',1.6,'모카 조합'],['커피','바닐라',2.3],['커피','빵',1.4],['차','우유',1.8,'밀크티'],['마시멜로','초코',2.2,'초코+마시멜로'],['꿀','버터',2.2,'허니버터'],['버터','빵',1.6],['잼','빵',2],['크림','빵',1.6],['딸기','크림',2,'딸기 크림'],['과일','크림',1.6],
['치즈','매운',2.2,'매운맛엔 치즈'],['치즈','아주매운',2.4,'불맛엔 치즈'],['치즈','면',1.6],['치즈','떡',2,'치즈 떡볶이 느낌'],['김치','참치',2.2,'김치참치'],['김치','치즈',1.8],['김치','햄',2.2,'부대찌개 느낌'],['김치','소시지',2],['김치','달걀',1.6],['김치','밥',1.8],
['소시지','떡',1.8,'소떡소떡'],['마요','참치',2.2,'참치마요'],['달걀','밥',2,'달걀밥'],['김','밥',2],['짜장','치즈',1.6],['짜장','달걀',1.8,'짜장에 달걀'],['짜장','매운',1.4],['매운','우유',1.3,'매운맛을 우유로 달래기'],['매운','달걀',1.6],['매운','마요',1.6],['카레','밥',2.2],['카레','치즈',1.8],['카레','돈까스',2.2,'카츠카레'],['돈까스','밥',1.8],
['고구마','우유',1.8,'고구마 라떼'],['고구마','치즈',1.8],['옥수수','치즈',2.2,'콘치즈'],['옥수수','마요',1.8],['탄산','치킨',2,'치킨엔 탄산'],['탄산','피자',2],['탄산','튀김',1.6],['레몬','탄산',1.6],['민트','초코',1.4,'민초 (호불호!)'],
['어묵','국물',1.8],['우동','튀김',1.8,'튀김 우동'],['토마토','치즈',2,'토마토+치즈'],['햄','치즈',1.8],['햄','달걀',1.8],['참치','밥',1.6],['불고기','치즈',1.6],['만두','국물',1.8],['만두','매운',1.4],['명란','마요',2,'명란마요'],['명란','밥',1.8],['게맛살','마요',2],
['야채','닭',2.1,'닭가슴살 샐러드는 정석'],['야채','달걀',1.9,'샐러드엔 달걀'],['닭','달걀',1.5,'단백질 듬뿍'],['건강','단백질',1.8,'건강 한 끼'],['건강','달걀',1.6],['야채','단백질',1.8],['야채','과일',1.4,'과일 샐러드 느낌'],['야채','바나나',1.4],['건강','바나나',1.3,'가벼운 건강 간식'],['야채','마요',1.7,'샐러드에 마요'],['야채','새콤',1.6],['야채','참치',1.8,'참치 샐러드'],['야채','햄',1.4],['야채','치즈',1.5],['야채','고구마',1.6],['닭','고구마',1.6,'다이어트 정석'],['단백질','우유',1.3],['바나나','달걀',1.2],['바나나','단백질',1.4,'운동 후 간식'],
['커피','국물',-2.6,'커피와 국물은 상극'],['탄산','우유',-2,'탄산과 우유는 배탈 조합'],['요거트','국물',-2.6,'요거트에 국물…'],['요거트','김치',-1.8],['요거트','짜장',-2.2],['민트','매운',-1.6],['민트','국물',-2.2],['초코','김치',-2.2,'초코와 김치…'],['초코','국물',-2.2],['초코','참치',-2.2],['초코','짜장',-2],
['딸기','김치',-2.2],['딸기','매운',-1.2],['딸기','참치',-2.2],['바나나','김치',-2.2],['바나나','국물',-2],['커피','김치',-2.2],['커피','매운',-1.4],['과일','짜장',-1.8],['마요','초코',-1.6],['마요','딸기',-1.8],['탄산','국물',-2],['우유','김치',-1.4],['우유','짜장',-1.2],['아이스','국물',-2]
].forEach(x=>t(...x));
// 요리 종류: heat=need(데워야 함)/ok(데워도 됨)/none(데우지 않음), acts=어울리는 손질, tgt=목표 손질 가짓수
const TYPES={
 noodle:{n:'라면 요리',heat:'need',acts:['pour','wait','boil','top','mix','tear'],tgt:3,sweetOK:false},
 rice:{n:'밥 요리',heat:'ok',acts:['micro','tear','top','mix','spread','cut'],tgt:2,sweetOK:false},
 hot:{n:'뜨거운 요리',heat:'need',acts:['micro','top','mix','cut','fry','tear'],tgt:2,sweetOK:false},
 bake:{n:'빵 요리',heat:'ok',acts:['spread','top','cut','micro','squeeze','tear'],tgt:2,sweetOK:true},
 dessert:{n:'디저트',heat:'none',acts:['top','mix','cut','squeeze','spread','ice','tear'],tgt:2,sweetOK:true},
 drink:{n:'음료',heat:'none',acts:['ice','mix','squeeze','pour'],tgt:2,sweetOK:true},
 salad:{n:'샐러드 한 끼',heat:'none',acts:['tear','top','mix','squeeze','cut','spread'],tgt:2,sweetOK:false},
 snack:{n:'간식',heat:'ok',acts:['tear','top','mix','squeeze','spread','cut','micro'],tgt:2,sweetOK:true}};
const ORDER={tear:1,cut:1,pour:2,boil:2,wait:3,micro:4,fry:4,top:5,spread:5,squeeze:5,mix:6,ice:6};
const BAD=[ // [조건, 감점, 메시지]
 [(p,a)=>a==='micro'&&p.tags.includes('탄산'),15,'탄산음료를 전자레인지에! 펑!'],
 [(p,a)=>a==='micro'&&p.category==='icecream',10,'아이스크림이 다 녹았어요'],
 [(p,a)=>a==='micro'&&p.name.includes('계란'),10,'계란이 터졌어요'],
 [(p,a)=>a==='pour'&&['snack','sweet','bread','icecream','fruit'].includes(p.category),8,'뜨거운 물에 눅눅해졌어요'],
];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function families(p){return [...new Set(p.tags.flatMap(t=>[].concat(FAM[t]||[])))];}
const SWEETC=['sweet','icecream','fruit','milk','coffee','drink','water'];
function dishType(ps){const c=ps.map(p=>p.category),has=k=>c.includes(k),tg=ps.flatMap(p=>p.tags);
 if(has('ramen_cup')||has('ramen_bag'))return 'noodle';
 if(c.every(x=>['drink','milk','coffee','water'].includes(x)))return 'drink';
 const sw=ps.filter(p=>SWEETC.includes(p.category)||(p.category==='snack'&&p.tags.includes('달콤'))).length;
 if(has('icecream')||tg.includes('요거트')||sw>=Math.ceil(ps.length*0.6))return 'dessert';
 if(tg.includes('야채')&&ps.some(p=>p.tags.some(x=>['닭','달걀','단백질','참치','햄','고기','소시지','치즈'].includes(x)))&&!['bread','sandwich','frozen','hot','lunchbox','kimbap_tri','kimbap_roll'].some(has)&&!tg.includes('밥')&&!tg.includes('국물'))return 'salad';
 if(tg.includes('밥')||['lunchbox','kimbap_tri','kimbap_roll'].some(has))return 'rice';
 if(has('bread')||has('sandwich'))return 'bake';
 if(['frozen','hot','ready'].some(has)||tg.includes('국물'))return 'hot';
 return 'snack';}
// 두 재료의 궁합: 태그 궁합표 → 맛 계열 표 → 모르면 '무난'
function pairOf(a,b){let tv=[],msg=null,top=null;
 for(const x of a.tags)for(const y of b.tags){const e=TP[x+'|'+y];if(e){tv.push(e[0]);if(!top||e[0]>top[0])top=e;if(e[1]&&(!msg||Math.abs(e[0])>Math.abs(msg[0])))msg=[e[0],e[1]];}}
 const A=families(a),B=families(b);let fv=[];
 for(const x of A)for(const y of B)fv.push(x===y?0.7:(SYN[x+'|'+y]??0.1));
 let v;
 if(tv.length){const mx=Math.max(...tv),mn=Math.min(...tv);v=mn<-1?mn*0.8+mx*0.2:mx;if(fv.length){const fw=Math.min(...fv);if(fw<=-1.6&&v>0)v=v*0.5+fw*0.5;}}
 else if(fv.length){const best=Math.max(...fv),worst=Math.min(...fv);v=best*0.6+worst*0.4;}
 else v=0.1;
 return {v,msg,top};}
// steps: [{productId, action, value?, ideal?}]

// v0.36 양(portion): 재료 무게 단위 → 손님마다 좋아하는 양이 다름
const PW={ramen_cup:1,ramen_bag:1.2,lunchbox:1.3,kimbap_roll:1,kimbap_tri:.7,ready:1,frozen:1,hot:.8,bread:.8,sandwich:.9,protein:.6,cheese:.3,sauce:.1,snack:.5,sweet:.5,icecream:.6,fruit:.5,milk:.3,drink:.2,coffee:.2,water:0};
const PORT={cus_01:[1,2.4,4,0,'한별','체구가 작아서 다 못 먹겠어요'],cus_05:[.8,2,5,0,'수아','다이어트 중인데 너무 많아요'],cus_07:[1.2,2.8,3,0,'지우&엄마','지우가 반도 못 먹었어요'],cus_09:[1.5,3,3,0,'덕배 할아버지','허허, 양이 너무 많구먼'],cus_03:[1.3,3,3,0,'서진','야근 중이라 조금 무거워요'],cus_11:[1.2,3,3,0,'은호','배가 불러서 남겼어요'],cus_02:[1.8,3.5,3,0,'도윤','점심엔 조금 과해요'],cus_06:[1.5,3.5,2,0,'에밀리','이렇게 많이요? 놀라워요'],cus_04:[2.2,4.5,2,1,'태오','단백질은 많을수록 좋아요'],cus_08:[2.2,5,1,1,'민혁','야식은 푸짐해야죠'],cus_10:[2.6,5,1,1,'하준&유나','둘이 나눠 먹기 딱 좋아요'],cus_12:[2.2,5,1,1,'레오','풍성한 한 상, 좋네요']};
function portion(ps){return +ps.reduce((a,p)=>a+(PW[p.category]??.6),0).toFixed(1)}
function portionBonus(ps,customer){const u=portion(ps);if(ps.length<1)return null;const c=customer&&PORT[customer.id]||[1.3,4,2,0,'','양이 너무 많아요'];const [lo,hi,pen,big,nm,msg]=c;const who=nm?nm+': ':'';
 if(u>hi){const v=-Math.min(10,Math.round((u-hi)*pen*1.5+1));return [`${who}양 많음, ${msg}`,v,u]}
 if(u<lo)return [`${who}양이 조금 적어요`,big?-4:-2,u];
 if(big){const v=Math.min(5,2+Math.round((u-lo)*1.2));return [`${who}양이 푸짐해서 좋아요`,v,u]}
 return [`${who}양이 딱 알맞아요`,u<=(lo+hi)/2+.3?3:2,u]}
function score(db,{items,steps,budget,customer,knownRecipes,elapsedSec,extraBonus,spentMain,spentAll}){
 const P=Object.fromEntries(db.products.map(p=>[p.id,p]));
 const ps=items.map(id=>P[id]).filter(Boolean);
 const notes=[],goods=[];steps=steps||[];
 const type=dishType(ps.length?ps:[{category:'snack',tags:[]}]),T=TYPES[type];
 // 궁합: 재료 쌍마다 계산
 let pair=0,pn=0,clash=0,best=null;const gp=[];
 for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){
   if(ps[i].id===ps[j].id){pair+=0.5;pn++;continue;}
   const r=pairOf(ps[i],ps[j]);pair+=r.v;pn++;if(r.v<=-1)clash++;
   if(r.msg&&(!best||r.msg[0]>best[0]))best=r.msg;
   if(r.top&&r.top[0]>=1.6&&r.v>=1.2)gp.push([r.top[2],r.top[3],r.top[1]||`${r.top[2]}+${r.top[3]}`,ps[i].id,ps[j].id]);
   if(r.v<=-1.2&&r.msg)notes.push(r.msg[1]);}
 if(best&&best[0]>=1.6)goods.push(best[1]);
 const avgPair=pn?pair/pn:0;
 const pairQ=clamp((avgPair+0.45)/2.5,0,1);
 const cx=ps.length<=1?0.6:ps.length===2?0.82:ps.length===3?0.95:1; // 재료 2개짜리는 간단한 조합
 // 역할 균형: 종류마다 필요한 역할
 const famAll=ps.map(families);const hasF=f=>famAll.some(a=>a.some(x=>f.includes(x)));
 const roles=type==='salad'?[hasF(['fresh']),hasF(['protein']),hasF(['rich','sour','salty','sweet','fruity']),hasF(['crunchy','carb','fruity','rich'])]:T.sweetOK&&type!=='bake'?[hasF(['sweet','rich','cold']),hasF(['fruity','sour','fresh','bitter']),hasF(['crunchy','carb','rich']),hasF(['cold','fizzy','sweet'])]
   :[hasF(['carb','soup']),hasF(['protein']),hasF(['spicy','rich','salty','sour','sweet']),hasF(['crunchy','fresh','mild','rich'])];
 const rc=roles.filter(Boolean).length;
 let harmony=ps.length<=1?0.3:clamp(rc/3,0,1);
 if(ps.length>6){harmony*=Math.max(0.6,1-(ps.length-6)*0.08);notes.push('재료가 너무 많아 맛이 섞여 버렸어요');}
 // 조리 정확도(물·시간처럼 잴 수 있는 것)
 const accs=[];
 for(const st of steps){if(st.value==null||!st.ideal)continue;const [lo,hi]=st.ideal;const d=st.value<lo?(lo-st.value)/lo:st.value>hi?(st.value-hi)/hi:0;accs.push(clamp(1-d*2,0,1));}
 const accuracy=accs.length?accs.reduce((a,b)=>a+b,0)/accs.length:(T.heat==='need'?0.55:T.heat==='ok'?0.92:1);
 // 1) 맛 30
 let taste=30*(0.3*harmony+0.3*accuracy+0.4*pairQ)*(0.6+0.4*cx);
 const cookB=[];let cq=[];
 for(const st of steps){if(st.value==null||!st.ideal||!['pour','micro'].includes(st.action))continue;const [lo,hi]=st.ideal,v=st.value;
   const d=v<lo?(lo-v)/lo:v>hi?(v-hi)/hi:0;cq.push(clamp(1-d*2.5,0,1));
   if(st.action==='pour'){if(v>hi+10){cookB.push(['물이 넘쳤어요',-6]);notes.push('물을 너무 많이 부어 넘쳤어요');}else if(v<lo*0.7){cookB.push(['물이 너무 적어요',-5]);notes.push('물이 적어 면이 덜 익었어요');}else if(v>=lo&&v<=hi)cookB.push(['물 양 딱 맞음',3]);}
   else{if(v>hi*1.6){cookB.push(['타 버렸어요',-10]);notes.push('너무 오래 데워서 탔어요');}else if(v>hi*1.2){cookB.push(['너무 오래 데웠어요',-4]);}else if(v<lo*0.6){cookB.push(['덜 데워졌어요',-4]);notes.push('덜 데워져 미지근해요');}else if(v>=lo&&v<=hi)cookB.push(['데우기 시간 딱 맞음',3]);}}
 if(cq.length){const q=cq.reduce((a,b)=>a+b,0)/cq.length;taste*=0.5+0.5*q;}
 if(clash){taste*=Math.max(0.45,1-clash*0.18);notes.push(`안 어울리는 재료 조합이 ${clash}쌍 있어요`);}
 // 2) 궁합 25
 let synergy=ps.length<2?4:25*Math.pow(pairQ,1.25)*cx;
 // 3) 규칙 15
 let rule=15;let lastOrder=0,outOfOrder=0;
 const acts=new Set(steps.map(s=>s.action));
 for(const st of steps){const o=ORDER[st.action]||3;if(o+1<lastOrder)outOfOrder++;lastOrder=Math.max(lastOrder,o);
   const p=P[st.productId];if(p&&p.allowedActions&&!p.allowedActions.includes(st.action)&&!['mix','wait','place'].includes(st.action)&&!BAD.some(b=>b[0](p,st.action))){rule-=2;notes.push(`${p.name}에는 ‘${ACTN[st.action]||st.action}’ 동작이 어울리지 않아요`);}
   for(const [f,pen,msg] of BAD)if(p&&f(p,st.action)){rule-=pen;notes.push(msg);}}
 rule-=outOfOrder*2;
 const needs=ps.filter(p=>['ramen_cup','ramen_bag'].includes(p.category)||(p.tags.includes('국물')&&p.allowedActions.includes('pour')));
 if(needs.length&&!acts.has('pour')&&!acts.has('boil')){rule-=6;notes.push('면·국물에 물을 안 부었어요');}
 const nood=ps.filter(p=>['ramen_cup','ramen_bag'].includes(p.category));
 if(nood.length&&acts.has('pour')&&!acts.has('wait')){rule-=4;notes.push('면이 익을 때까지 기다리지 않았어요');}
 const frozen=ps.filter(p=>p.category==='frozen');
 if(frozen.length&&!acts.has('micro')&&!acts.has('fry')){rule-=6;notes.push('냉동식품을 데우지 않았어요');}
 if(T.heat==='none'&&acts.has('micro')&&!ps.some(p=>p.allowedActions.includes('micro'))){rule-=3;notes.push(`${jo(T.n,'은','는')} 데우지 않아도 돼요`);}
 if(ps.length>=2&&!['mix','micro','pour','top','spread','squeeze','ice'].some(a=>acts.has(a)))rule-=2;
 rule=clamp(rule,0,15);
 // 4) 가성비 15
 const total=spentMain!=null?spentMain:ps.reduce((a,p)=>a+p.price,0);
 const ratio=budget?total/budget:0.6;
 let value=ratio>1?0:ratio<0.4?15*(0.6+ratio):ratio<=0.75?15:15*(1-(ratio-0.75)*1.8);
 value*=0.7+0.3*clamp((taste+synergy)/50,0,1); // v0.35: 맛·궁합이 조금 낮아도 가성비가 무너지지 않게
 // 5) 제작난이도 15: 그 요리 종류에 맞는 손질을 했는지 (디저트에 전자레인지는 필요 없음)
 const fit=[...acts].filter(a=>T.acts.includes(a)).length;
 const diff=clamp(0.2+0.55*Math.min(1,fit/T.tgt)+0.25*Math.min(1,steps.length/(ps.length+2)),0,1);
 const craft=15*diff*Math.pow(accuracy,1.2);
 const base=clamp(Math.round((taste+synergy+rule+value+craft)*(rule<=3?0.75:1)),0,100);
 // ---- 보너스 ----
 const bonuses=[];
 // 데우지 않는 요리의 손질 보너스 (물·전자레인지 '딱 맞음' 보너스와 같은 크기)
 if(T.heat!=='need'&&ps.length>=2){if(acts.has('mix'))bonuses.push([type==='drink'?'잘 저어 섞었어요':'골고루 잘 섞었어요',3]);
   if(acts.has('cut')&&ps.some(p=>p.category==='fruit'))bonuses.push(['과일 손질 깔끔',2]);
   else if(acts.has('ice')&&T.heat==='none')bonuses.push(['얼음으로 시원하게',2]);
   else if(acts.has('top')||acts.has('squeeze')||acts.has('spread'))bonuses.push(['토핑 정성',2]);}
 let known=false;
 for(const r of (knownRecipes||[])){const inter=r.ingredients.filter(x=>items.includes(x)).length;
   if(inter/r.ingredients.length>=0.8&&inter>=2){bonuses.push(['꿀조합 발견: '+r.name,8]);known=true;break;}}
 // 실험 보너스: 알려진 꿀조합이 아니어도, 안 어울리는 쌍 없이 잘 어울리면 점수
 if(!known&&ps.length>=3&&!clash){if(avgPair>=1.3)bonuses.push(['숨은 꿀조합 발견?!',6]);else if(avgPair>=0.7)bonuses.push(['새로운 조합 도전',3]);}
 let fitc=1;
 if(customer){const want=customer.likes;const hits=want.filter(t=>ps.some(p=>p.tags.includes(t))).length;
   if(hits){bonuses.push([`미션 ${customer.name} 취향 ${hits}개 맞춤`,Math.min(12,hits*4)]);if(ratio<=1&&ratio>=0.4&&!(spentAll>budget))bonuses.push(['미션 예산 알뜰하게',3]);}
   else{fitc=0.85;notes.push(`${customer.name} 손님 취향과 맞지 않아요`);}}
 {const pb=portionBonus(ps,customer);if(pb)bonuses.push([pb[0],pb[1]]);}
 // v0.35 예산은 메인 요리 기준: 메인이 예산을 넘으면 감점, 곁들임까지 합쳐 넘으면 안내만
 if(budget&&budget<99999){if(total>budget)bonuses.push([`메인 재료가 예산 초과 ${(total-budget).toLocaleString()}원`,-Math.max(3,Math.min(20,Math.round((total-budget)/budget*80)))]);
   else if(spentAll>budget)notes.push(`곁들임까지 합치면 예산을 ${(spentAll-budget).toLocaleString()}원 넘었어요 (점수는 메인 기준)`);}
 if(elapsedSec!=null){if(elapsedSec<=90)bonuses.push(['스피드 조리',3]);else if(elapsedSec<=150)bonuses.push(['빠른 조리',1]);else if(elapsedSec>240)bonuses.push(['너무 오래 걸렸어요',-3]);}
 for(const b of (extraBonus||[]))bonuses.push(b);
 for(const b of cookB)bonuses.push(b);
 const bonus=bonuses.reduce((a,b)=>a+b[1],0);
 const sum=Math.max(0,Math.round(base*fitc+bonus));
 const grade=sum>=115?'SSS':sum>=105?'SS':sum>=92?'S':sum>=80?'A':sum>=65?'B':sum>=50?'C':'D';
 return {portion:portion(ps),total:sum,base,grade,bonuses,goodPairs:gp,type,typeName:T.n,goods,avgPair:+avgPair.toFixed(2),parts:{taste:+taste.toFixed(1),synergy:+synergy.toFixed(1),rule:+rule.toFixed(1),value:+value.toFixed(1),craft:+craft.toFixed(1),bonus,fit:fitc},price:total,notes};
}
function isBad(p,a){return BAD.some(b=>b[0](p,a));}
root.GioScore={score,FAM,SYN,TP,dishType,pairOf,isBad,portion,PORT};
if(typeof module!=='undefined')module.exports=root.GioScore;
})(typeof window!=='undefined'?window:globalThis);
