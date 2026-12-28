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
