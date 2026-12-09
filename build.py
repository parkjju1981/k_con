import json
s=open('src/proto.tpl.html').read()
db=json.load(open('db/gio_db_v0.3.json'))
slim={"categories":[{"id":c["id"],"name":c["name"]} for c in db["categories"]],"actions":[{"id":a["id"],"name":a["name"]} for a in db["actions"]],
"products":[{k:p[k] for k in ["id","name","category","price","tags","allowedActions"]} for p in db["products"]],
"recipes":[{k:r[k] for k in ["id","name","desc","ingredients"]} for r in db["recipes"]],"customers":db["customers"]}
t=s.replace('__DB__',json.dumps(slim,ensure_ascii=False)).replace('__CHARS__',open('src/chars.json').read()).replace('__SCORING__',open('src/scoring.js').read()).replace('__FOOD__',open('src/food.js').read()).replace('__PROG__',open('src/progress.json').read())
open('index.html','w').write(t)
