const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=fs.existsSync(path.join(__dirname,'../dist/app.js'))?path.join(__dirname,'../dist'):path.join(__dirname,'..');
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const source=app.slice(app.indexOf('const isIOS='),app.indexOf('document.addEventListener("change",async'));
function device(userAgent,platform,standalone=false,touches=0){
 const elements={},events={},store={};const env={navigator:{userAgent,platform,maxTouchPoints:touches,standalone},window:{matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(n,f){events[n]=f}},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},$:id=>elements[id]??(elements[id]={hidden:true,showModal(){this.open=true}}),installPrompt:null};
 vm.createContext(env);vm.runInContext(source+';this.test={installUI,openInstall,dismissInstallOffer,isIOS};',env);
 return {env,elements,events,store,test:env.test};
}
(async()=>{
 const i=device('iPhone','iPhone');i.test.installUI();assert.equal(i.elements['#installOffer'].hidden,false);await i.test.openInstall();assert.equal(i.elements['#iosGuide'].hidden,false);assert.equal(i.elements['#installDialog'].open,true);i.test.dismissInstallOffer();assert.equal(i.store['learning-install-dismissed'],'1');
 const pad=device('Safari Macintosh','MacIntel',false,5);assert.equal(pad.test.isIOS(),true);
 const installed=device('iPhone','iPhone',true);installed.test.installUI();assert.equal(installed.elements['#installBtn'].hidden,true);assert.equal(installed.elements['#installOffer'].hidden,true);
 const android=device('Android','Linux');let prompted=false;android.events.beforeinstallprompt({preventDefault(){},async prompt(){prompted=true},userChoice:Promise.resolve({outcome:'accepted'})});await android.test.openInstall();assert.equal(prompted,true);assert.equal(android.elements['#installBtn'].hidden,true);
 const desktop=device('Chrome','Linux');desktop.test.installUI();await desktop.test.openInstall();assert.equal(desktop.elements['#otherGuide'].hidden,false);
 const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');const assets=JSON.parse(sw.match(/const ASSETS=(\[[^\n]+\])/)[1]);for(const asset of assets){const file=asset.split('?')[0].replace(/^\.\//,'');assert.ok(fs.existsSync(path.join(root,file)),asset)}
 assert.ok(assets.includes('./data/questions.json'));assert.ok(assets.includes('./app.js?v=31'));
 console.log('PASS: simulated iOS/iPad, installed state, Android prompt and desktop fallback; offline asset paths exist.');
})().catch(err=>{console.error(err);process.exit(1)});
