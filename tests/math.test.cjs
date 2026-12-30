const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const appPath=fs.existsSync(__dirname+"/../dist/app.js")?__dirname+"/../dist/app.js":__dirname+"/../app.js";
const source=fs.readFileSync(appPath,"utf8");
const levels=source.slice(source.indexOf("const levels="),source.indexOf("const stages="));
const start=source.indexOf("const rnd=");
const end=source.indexOf("function createLesson");
const sandbox={Math};
vm.createContext(sandbox);
vm.runInContext(levels+source.slice(start,end)+";this.generate=generate;this.buildLong=buildLong;",sandbox);
function verify(n,d){
 const result=sandbox.buildLong(n,d);
 const quotient=Number(result.rows.map(r=>r.q).join(""));
 assert.equal(quotient, Math.floor(n/d));
 assert.equal(result.rows.at(-1).rem,n%d);
 for(const row of result.rows){
  assert.equal(row.product,row.q*d);
  assert.equal(row.rem,row.partial-row.product);
  assert.ok(row.rem>=0&&row.rem<d);
 }
 assert.equal(result.steps.filter(s=>s.kind==="divide").length,result.rows.length);
 assert.equal(result.steps.filter(s=>s.kind==="bring").length,result.rows.length-1);
}
for(let id=1;id<=8;id++){
 for(let i=0;i<1000;i++){
  const {n,d}=sandbox.generate(id,i===0); verify(n,d);
  if(id===1)assert.equal(n%d,0);
  if(id===2)assert.ok(n/d<=9);
  if(id===3)assert.ok(n>=10&&n<=99);
  if(id===4)assert.ok(n%d>0);
  if(id===5)assert.ok(n>=100&&n<=999);
  if(id===6)assert.ok(String(Math.floor(n/d)).includes("0"));
  if(id===7)assert.ok(d>=10&&d<=99);
 }
}
for(let n=1;n<=9999;n+=13)for(let d=1;d<=99;d+=7)verify(n,d);
console.log("PASS: 8.000 generated questions + 11.550 custom-range cases; quotient/remainder and every row verified.");
const arithmetic=source.slice(source.indexOf("function arithmeticProblem"),source.indexOf("function createLesson"));
vm.runInContext(arithmetic+";this.arithmeticProblem=arithmeticProblem;",sandbox);
for(let id=9;id<=12;id++){
 for(let i=0;i<1000;i++){
  const p=sandbox.arithmeticProblem(id,i===0);
  assert.ok(p.steps.length>=1);
  let match=p.solution.match(/^(\d+) ([+−×÷]) (\d+) = (\d+)$/);
  assert.ok(match,p.solution);
  const a=Number(match[1]),b=Number(match[3]),c=Number(match[4]);
  assert.equal(match[2]==="+"?a+b:match[2]==="−"?a-b:match[2]==="×"?a*b:a/b,c);
  if(id===9||id===10){assert.equal(p.steps.reduce((sum,s,i)=>sum+s.expected*10**i,0),p.expected);assert.ok(p.steps.every(s=>s.expected<=9));}else assert.equal(p.steps.at(-1).expected,p.expected);
  assert.ok(p.steps.every(s=>Number.isInteger(s.expected)&&s.expected>=0));
  if(id!==12)assert.equal(p.expected,c);
  else {
   const [left,right]=p.equation.split(" = ");
   const filled=p.equation.replace("?",String(p.expected));
   assert.equal(filled,p.solution);
  }
 }
}
const stages=source.slice(source.indexOf("const stages="),source.indexOf("const storageKey="));
const migration=source.slice(source.indexOf("const VERSION="),source.indexOf("function load()"));
vm.runInContext(stages+migration+";this.normalized=normalized;",sandbox);
const old={version:1,sound:true,levels:{3:{stars:2,solved:4}},errors:{divide:1},solved:4,history:[{id:3,n:84,d:4,wrong:1,hints:0,date:"2026-12-28T10:00:00.000Z"}]};
const migrated=sandbox.normalized(old);
assert.equal(migrated.version,2);assert.equal(migrated.solved,4);assert.equal(migrated.levels[3].stars,2);assert.equal(migrated.errors.divide,1);assert.equal(migrated.history[0].seconds,null);
assert.throws(()=>sandbox.normalized({version:2}));
const invalid=sandbox.normalized({...old,history:[{...old.history[0],equation:"<script>alert(1)</script>"}]});
assert.equal(invalid.history[0].equation,"");
console.log("PASS: 4.000 arithmetic questions + v1 migration and unsafe backup validation.");

const eduRecord=subject=>({subject,topic:"Konu",correct:3,total:5,date:"2026-12-30T10:00:00.000Z"});
const newRecord=sandbox.normalized({...old,quizHistory:["science","social","turkish","math","invalid"].map(eduRecord),visited:["TR","JP","TR"]});
assert.equal(newRecord.quizHistory.length,4);assert.equal(newRecord.visited.length,2);assert.equal(newRecord.solved,4);
console.log("PASS: old and new subject history migration.");
