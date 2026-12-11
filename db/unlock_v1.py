# 상품 해금 표 생성 (v0.31, v0.33: 레벨 해금 Lv3~35로 천천히): 기본 = v0.3까지 있던 140개, 새 263개는 레벨·칭호·호감도로 열림
import json,random
random.seed(31)
old={p['id'] for p in json.load(open('db/gio_db_v0.3.json'))['products']}
db=json.load(open('db/gio_db_v0.4.json'));P={p['id']:p for p in db['products']}
pr=json.load(open('src/progress.json'))
new=[p for p in db['products'] if p['id'] not in old]
left={p['id'] for p in new}
def take(f,n):
    c=[i for i in sorted(left) if f(P[i])];random.shuffle(c);c=c[:n]
    for i in c:left.discard(i)
    return c
aff={}
LIKE={c['id']:c['likes'] for c in db['customers']}
for cid in pr['cus']:
    lk=LIKE.get(cid,[]);aff[cid]={}
    for lv,n in ((2,2),(4,2),(7,3)):
        got=take(lambda p:any(t in p['tags'] for t in lk),n) or take(lambda p:True,n)
        aff[cid][str(lv)]=got
KF={'c_ramen':lambda p:'ramen' in p['category'],'c_rice':lambda p:'밥' in p['tags'],'c_spicy':lambda p:any('매운' in t for t in p['tags']),'c_sweet':lambda p:'달콤' in p['tags'],
    'c_cheese':lambda p:'치즈' in p['tags'] or p['category']=='cheese','c_soup':lambda p:'국물' in p['tags'],'c_coffee':lambda p:p['category']=='coffee','c_ice':lambda p:p['category']=='icecream'}
ttl={}
# 칭호: 재료 칭호는 그 재료 상품, 나머지는 쉬운 칭호 위주로 1~3개
cand=[t for t in pr['titles'] if t['cat'] in ('재료','조리','등급','플레이','시간·계절','도감')]
cand.sort(key=lambda t:(t['n'] if isinstance(t['n'],(int,float)) else 99))
for t in cand[:28]:
    f=KF.get(t['k'],lambda p:True);n=1+len(ttl)%3
    got=take(f,n) or take(lambda p:True,n)
    if got:ttl[t['id']]=got
lv={}
rest=sorted(left,key=lambda i:(P[i]['price'],i));random.shuffle(rest)
L=3
while rest:
    n=3 if L<=10 else 4
    lv[str(L)]=rest[:n];rest=rest[n:];L+=1
json.dump({'base':sorted(old),'lv':lv,'ttl':ttl,'aff':aff},open('src/unlock.json','w'),ensure_ascii=False,separators=(',',':'))
print('base',len(old),'aff',sum(len(v) for a in aff.values() for v in a.values()),'ttl',len(ttl),sum(map(len,ttl.values())),'lv',len(lv),'max L',L-1)
print([(t['id'],t['name'],t['need']) for t in cand[:28]][:28])
