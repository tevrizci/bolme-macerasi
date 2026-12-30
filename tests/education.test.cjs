const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const root=fs.existsSync(path.join(__dirname,'../dist/app.js'))?path.join(__dirname,'../dist'):path.join(__dirname,'..');
const read=name=>JSON.parse(fs.readFileSync(path.join(root,'data',name),'utf8'));
const bank=read('questions.json'), countries=read('countries.json'), world=read('world.json');
for(const [subject,topics,count] of [['science',7,49],['social',7,49],['turkish',8,40],['math',7,35]]){
 assert.equal(bank[subject].length,topics);
 const questions=bank[subject].flatMap(t=>{assert.ok(t.code&&t.questions.length>=5);return t.questions});
 assert.equal(questions.length,count);assert.equal(new Set(questions.map(q=>q.q)).size,count);
 for(const q of questions){assert.ok(q.q&&q.explain);assert.equal(q.choices.length,4);assert.equal(new Set(q.choices).size,4)}
}
assert.equal(countries.length,250);
assert.equal(new Set(countries.map(c=>c.code)).size,250);
for(const c of countries){assert.ok(c.name&&c.region&&/^[A-Z]{2}$/.test(c.code));assert.ok(Number.isFinite(c.lat)&&Math.abs(c.lat)<=90);assert.ok(Number.isFinite(c.lon)&&Math.abs(c.lon)<=180)}
assert.equal(countries.find(c=>c.code==='TR').capital,'Ankara');
assert.equal(countries.find(c=>c.code==='JP').capital,'Tokyo');
assert.equal(world.objects.countries.geometries.length,177);
console.log('PASS: 173 questions across 29 topics, 250 country/region cards and 177 map geometries.');
