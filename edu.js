"use strict";
const Edu=(()=>{
 const subjectNames={science:"Fen Bilimleri",social:"Sosyal Bilgiler",turkish:"Türkçe",math:"Matematik"};
 const subjectIcons={science:"🔬",social:"🧭",turkish:"📚",math:"＋ ÷"};
 const subjectColors={science:"#dff5e8",social:"#fff1d3",turkish:"#fbe5ef",math:"#e6e0ff"};
 let banks=null,banksPromise=null,quiz=null,worldPromise=null,countries=[],features=[],byCode=new Map(),byId=new Map();
 let selected="TR",continent="Tümü",search="",rotation=[-35,-22,0],zoom=1,resizeObserver=null,raf=0,globe=null;
 const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const getJSON=url=>fetch(url).then(r=>{if(!r.ok)throw Error("Dosya yüklenemedi");return r.json()});
 const loadBank=()=>banksPromise||(banksPromise=getJSON("./data/questions.json").then(b=>banks=b).catch(err=>{banksPromise=null;throw err}));
 const loadWorld=()=>worldPromise||(worldPromise=Promise.all([getJSON("./data/countries.json"),getJSON("./data/world.json")]).then(([c,topology])=>{
  countries=c.sort((a,b)=>a.name.localeCompare(b.name,"tr"));byCode=new Map(countries.map(c=>[c.code,c]));byId=new Map(countries.filter(c=>c.id).map(c=>[c.id,c]));
  features=topojson.feature(topology,topology.objects.countries).features;
  for(const f of features){const c=byId.get(f.id)||(f.properties.name==="Kosovo"?byCode.get("XK"):null);if(c)f.code=c.code;}
 }).catch(err=>{worldPromise=null;throw err}));
 const isScreen=s=>[...Object.keys(subjectNames),"quiz","world"].includes(s);
 function subjectStats(subject,days=0){
  const since=new Date();since.setHours(0,0,0,0);if(days)since.setDate(since.getDate()-days+1);
  const h=(data.quizHistory||[]).filter(r=>r.subject===subject&&(!days||new Date(r.date)>=since));
  return {tests:h.length,total:h.reduce((a,r)=>a+r.total,0),correct:h.reduce((a,r)=>a+r.correct,0)};
 }
 function homeTiles(){return `<section class="study-hub"><div class="section-head"><h2>Dersini seç</h2><span class="muted small">4. sınıf · 2026–2027</span></div><div class="subject-grid"><button class="subject-card math" data-nav="math"><span class="subject-symbol">＋ ÷</span><strong>Matematik</strong><span>12 işlem alıştırması · 7 test konusu</span></button><button class="subject-card turkish" data-nav="turkish"><span class="subject-symbol">📚</span><strong>Türkçe</strong><span>8 konu · okuma ve dil becerileri</span></button><button class="subject-card science" data-nav="science"><span class="subject-symbol">🔬</span><strong>Fen Bilimleri</strong><span>7 ünite · testler</span></button><button class="subject-card social" data-nav="social"><span class="subject-symbol">🧭</span><strong>Sosyal Bilgiler</strong><span>7 öğrenme alanı · testler</span></button><button class="subject-card world" data-nav="world"><span class="subject-symbol">🌍</span><strong>Dünya'yı keşfet</strong><span>3 boyutlu küre</span></button></div></section>`} 
 function subjectView(s){
  let st=subjectStats(s);return `<button class="back" data-nav="home">‹ Dersler</button><div class="subject-heading ${s}"><span class="subject-symbol">${subjectIcons[s]}</span><div><h1>${subjectNames[s]}</h1><p>4. sınıf · 2026–2027 · Öğren ve pekiştir.</p></div></div><div class="stats edu-stats"><div class="stat"><b>${st.tests}</b>Bitirilen test</div><div class="stat"><b>${st.total?Math.round(st.correct/st.total*100)+"%":"—"}</b>Doğru cevap oranı</div><div class="stat"><b>${st.correct}</b>Doğru cevap</div></div>${s==="math"?'<button class="wide secondary math-practice-link" data-edu-math>Adım adım dört işlem alıştırmaları</button>':""}<button class="wide primary" data-edu-test="${s}:-1">Karışık test · 10 soru</button><div class="section-head"><h2>Konular</h2><span class="muted small">5 soru / mini test</span></div>${banks?`<div class="level-grid">${banks[s].map((t,i)=>`<button class="level-card" data-edu-test="${s}:${i}"><span class="level-icon" style="--tile:${subjectColors[s]}">${t.icon}</span><span class="level-copy"><strong>${e(t.title)}</strong><small>${t.questions.length} soru havuzu · 5 soruluk test</small></span></button>`).join("")}</div>`:`<p class="muted" id="eduLoadStatus">Sorular hazırlanıyor…</p>`}`}
 async function startQuiz(s,i){
  try{await loadBank();if(screen!==s&&screen!=="quiz")return;
   const pool=i===-1?banks[s].flatMap(t=>t.questions):banks[s][i]?.questions;if(!pool)return;
   quiz={subject:s,topic:i===-1?"Karışık test":banks[s][i].title,topicIndex:i,items:mix(pool).slice(0,i===-1?10:5).map(q=>({...q,options:mix(q.choices)})),index:0,selected:null,correct:0,done:false};
   navigate("quiz");
  }catch(err){const el=document.querySelector("#eduLoadStatus");if(el)el.textContent="Sorular yüklenemedi. Yeniden açmayı dene."}
 }
 function quizView(){
  if(!quiz)return '<button class="primary" data-nav="home">Derslere dön</button>';
  if(quiz.done)return `<section class="card result"><div class="big-stars">✦</div><h1>Test tamamlandı!</h1><p>${e(quiz.topic)} · ${subjectNames[quiz.subject]}</p><div class="equation">${quiz.correct} / ${quiz.items.length} doğru</div><p>Her sorudan öğrenebilirsin. İstersen bir kez daha deneyebilirsin.</p><button class="primary" data-edu-test="${quiz.subject}:${quiz.topicIndex}">Yeni test çöz</button><button class="secondary" data-nav="${quiz.subject}">Konulara dön</button></section>`;
  let q=quiz.items[quiz.index];return `<button class="back" data-nav="${quiz.subject}">‹ ${subjectNames[quiz.subject]}</button><div class="lesson-top"><div><div class="step-label">${e(quiz.topic)}</div><h1>Soru ${quiz.index+1}</h1></div><span class="muted small">${quiz.index+1}/${quiz.items.length}</span></div><div class="progress-track"><div style="width:${100*quiz.index/quiz.items.length}%"></div></div><section class="card quiz-card"><div class="board-heading"><span class="tag">Bir cevap seç</span><button class="icon-button" data-edu-speak aria-label="Soruyu dinle">♫</button></div>${q.passage?'<div class="reading-passage"><strong>Metni oku</strong><p>'+e(q.passage)+'</p></div>':""}<h2>${e(q.q)}</h2><div class="quiz-options">${q.options.map((o,i)=>{let checked=quiz.selected!==null;let correct=o===q.choices[0];return `<button class="quiz-option ${checked&&correct?"correct":checked&&quiz.selected===i?"incorrect":""}" data-edu-option="${i}" ${checked?"disabled":""}><span class="choice-letter">${"ABCD"[i]}</span><span>${e(o)}</span>${checked&&correct?'<span aria-label="Doğru">✓</span>':checked&&quiz.selected===i?'<span aria-label="Yanlış">×</span>':""}</button>`}).join("")}</div>${quiz.selected===null?"":`<div class="feedback ${q.options[quiz.selected]===q.choices[0]?"good":""}" role="status"><strong>${q.options[quiz.selected]===q.choices[0]?"Doğru cevap!":"Birlikte öğrenelim."}</strong><p>${e(q.explain)}</p></div><button class="primary wide" data-edu-next>${quiz.index+1===quiz.items.length?"Sonucumu gör":"Sonraki soru"}</button>`}</section>`
 }
 function pickOption(i){if(!quiz||quiz.done||quiz.selected!==null||!quiz.items[quiz.index].options[i])return;quiz.selected=i;const q=quiz.items[quiz.index];if(q.options[i]===q.choices[0])quiz.correct++;render();say(q.explain)}
 function nextQuiz(){if(!quiz||quiz.done||quiz.selected===null)return;if(quiz.index+1<quiz.items.length){quiz.index++;quiz.selected=null;render();window.scrollTo(0,0);return}quiz.done=true;data.quizHistory.push({subject:quiz.subject,topic:quiz.topic,correct:quiz.correct,total:quiz.items.length,date:new Date().toISOString()});data.quizHistory=data.quizHistory.slice(-150);save();render();window.scrollTo(0,0)}
 function statsSection(days=0){return `<section class="card edu-summary"><h2>Ders testleri ve dünya keşfi</h2><div class="edu-summary-grid">${Object.entries(subjectNames).map(([key,name])=>[name,subjectStats(key,days)]).map(([name,d])=>`<div><strong>${name}</strong><div class="edu-summary-number">${d.correct}/${d.total}</div><span class="small muted">Doğru cevap · ${d.tests} test</span></div>`).join("")}<div><strong>Dünya'yı keşfet</strong><div class="edu-summary-number">${(data.visited||[]).length}</div><span class="small muted">Keşfedilen yer · tüm zamanlar</span></div></div></section>`}
 const flags=code=>/^[A-Z]{2}$/.test(code)?[...code].map(c=>String.fromCodePoint(127397+c.charCodeAt(0))).join(""):"🌍";
 const continentList=["Tümü","Avrupa","Asya","Afrika","Kuzey Amerika","Güney Amerika","Okyanusya","Antarktika"];
 const palette={"Avrupa":"#d1a9f5","Asya":"#f6d17a","Asya ve Avrupa":"#f0c36d","Afrika":"#edaa84","Afrika ve Asya":"#edaa84","Kuzey Amerika":"#a7dfab","Güney Amerika":"#86d6ba","Okyanusya":"#ecafd3","Antarktika":"#e6eef4"};
 function filtered(){const term=search.trim().toLocaleLowerCase("tr");return countries.filter(c=>(continent==="Tümü"||c.region===continent||c.region.split(" ve ").includes(continent))&&(!term||c.name.toLocaleLowerCase("tr").includes(term)||c.capital.toLocaleLowerCase("tr").includes(term)))}
 function countryDetails(c){
  if(!c)return '<p class="muted">Haritadan veya listeden bir yer seç.</p>';
  let neighbors=c.neighbors.map(x=>byCode.get(x)?.name).filter(Boolean).slice(0,6);const fact=c.fact||`${c.name}, ${c.region} bölgesinde yer alır. ${neighbors.length?"Komşu yerlerden bazıları "+neighbors.join(", ")+".":"Haritada konumunu ve çevresindeki denizleri incele."}`;
  return `<div class="country-title"><span class="flag" aria-hidden="true">${flags(c.code)}</span><div><h2>${e(c.name)}</h2><p class="muted">${e(c.region)}</p></div></div><div class="facts-grid"><div><span>Başkent / yönetim merkezi</span><strong>${e(c.capital||"Yok / belirtilmemiş")}</strong></div><div><span>Yüzölçümü</span><strong>${c.area?Number(c.area).toLocaleString("tr-TR")+" km²":"—"}</strong></div></div><div class="didyouknow"><strong>Keşif notu</strong><p>${e(fact)}</p></div><button class="soft wide" data-edu-country-speak>Bilgileri dinle ♫</button>`
 }
 function worldView(){
  let current=byCode.get(selected);return `<button class="back" data-nav="home">‹ Dersler</button><div class="world-heading"><div><h1>Dünya'yı keşfet</h1><p class="muted">Küreyi sürükle, bir ülkeye dokun ve kısa bilgiler öğren.</p></div><span class="tag">${(data.visited||[]).length} keşif</span></div><div class="world-layout"><section class="card globe-card"><div class="globe-stage"><canvas id="globeCanvas" tabindex="0" aria-label="Döndürülebilir dünya küresi. Ok tuşlarıyla döndür; ülke seçmek için aşağıdaki arama alanını kullan."></canvas><div class="globe-label">🌐 Dünya • ${e(current?.name||"Türkiye")}</div></div><div class="globe-controls"><button data-edu-rotate="-30" aria-label="Sola döndür">↶</button><button data-edu-rotate="30" aria-label="Sağa döndür">↷</button><button data-edu-zoom="-1" aria-label="Uzaklaştır">−</button><button data-edu-zoom="1" aria-label="Yakınlaştır">+</button><button data-edu-center aria-label="Seçili ülkeye dön">⌖</button></div><p class="small muted globe-help">Küreyi parmağınla veya fareyle döndür. Kıtalar farklı renklerle gösterilir.</p><div class="continent-legend">${Object.entries(palette).filter(([k])=>!k.includes("ve ")&&k!=="Antarktika").map(([k,v])=>`<span><i style="background:${v}"></i>${k}</span>`).join("")}</div></section><section class="card country-card" id="countryCard">${countryDetails(current)}</section></div><section class="card country-picker"><div class="section-head" style="margin:0 0 12px"><h2>Ülke ve bölgeler</h2><span class="muted small" id="countryCount">${countries.length||"…"} yer</span></div><div class="form-row"><label>Ülke veya başkent ara<input id="countrySearch" type="search" placeholder="Türkiye, Japonya, Paris..." value="${e(search)}"></label><label>Kıta / bölge<select id="continentSelect">${continentList.map(c=>`<option ${c===continent?"selected":""}>${c}</option>`).join("")}</select></label></div><div id="countryList" class="country-list">${countries.length?countryList():'<p class="muted" id="worldLoadStatus">Harita hazırlanıyor…</p>'}</div></section><p class="small muted map-credit">Harita: Natural Earth / World Atlas (1:110 milyon ölçek). Ülke ve bölge bilgileri: açık Countries veri tabanı. Harita eğitim amaçlı, yaklaşık sınırları gösterir; resmî sınır belgesi değildir. Küçük ada ve bölgeler listeden seçilebilir.</p>`
 }
 function countryList(){return filtered().map(c=>`<button class="country-item ${c.code===selected?"current":""}" data-edu-country="${c.code}" aria-pressed="${c.code===selected}"><span class="country-emoji" aria-hidden="true">${flags(c.code)}</span><span>${e(c.name)}</span></button>`).join("")||'<p class="muted">Aramana uygun yer bulunamadı.</p>'}
 function refreshList(){const list=document.querySelector("#countryList");if(list){list.innerHTML=countryList();document.querySelector("#countryCount").textContent=filtered().length+" yer"}}
 function centerCountry(){const c=byCode.get(selected);if(c){rotation=[-c.lon,-c.lat,0];drawSoon()}}
 function selectCountry(code,center=true){const c=byCode.get(code);if(!c)return;selected=code;if(!data.visited.includes(code)){data.visited.push(code);save()}const card=document.querySelector("#countryCard");if(card){card.innerHTML=countryDetails(c);document.querySelector(".globe-label").textContent="🌐 Dünya • "+c.name;const tag=document.querySelector(".world-heading .tag");if(tag)tag.textContent=data.visited.length+" keşif"}if(center)centerCountry();else drawSoon();refreshList()}
 function drawSoon(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;drawGlobe()})}
 function drawGlobe(){
  if(!globe||!globe.canvas.isConnected||!features.length)return;
  const {canvas,ctx}=globe;const width=canvas.clientWidth,height=canvas.clientHeight;if(!width||!height)return;
  const ratio=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)){canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
  const cx=width/2,cy=height/2,r=Math.min(width,height)*.43*zoom;
  const projection=d3.geoOrthographic().rotate(rotation).translate([cx,cy]).scale(r).clipAngle(90).precision(.5);
  globe.projection=projection;globe.center=[cx,cy];globe.radius=r;
  const path=d3.geoPath(projection,ctx);
  const grad=ctx.createRadialGradient(cx-r*.3,cy-r*.38,r*.1,cx,cy,r);grad.addColorStop(0,"#dbf1ff");grad.addColorStop(.65,"#69bce8");grad.addColorStop(1,"#397aa8");
  ctx.save();ctx.shadowColor="#214f7140";ctx.shadowBlur=20;ctx.beginPath();ctx.arc(cx,cy,r,0,2*Math.PI);ctx.fillStyle=grad;ctx.fill();ctx.restore();
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,2*Math.PI);ctx.clip();
  ctx.beginPath();path(d3.geoGraticule10());ctx.strokeStyle="#ffffff60";ctx.lineWidth=.55;ctx.stroke();
  for(const f of features){const c=byCode.get(f.code);ctx.beginPath();path(f);ctx.fillStyle=f.code===selected?"#ffec88":palette[c?.region]||"#adbcc5";ctx.fill();ctx.strokeStyle=f.code===selected?"#92510c":"#fffdf2";ctx.lineWidth=f.code===selected?1.7:.55;ctx.stroke()}
  const c=byCode.get(selected);if(c&&d3.geoDistance([c.lon,c.lat],projection.invert([cx,cy]))<Math.PI/2){const p=projection([c.lon,c.lat]);if(p){ctx.beginPath();ctx.arc(p[0],p[1],6,0,2*Math.PI);ctx.fillStyle="#7644c9";ctx.fill();ctx.lineWidth=2;ctx.strokeStyle="#fff";ctx.stroke()}}
  const shade=ctx.createRadialGradient(cx-r*.22,cy-r*.3,r*.35,cx,cy,r);shade.addColorStop(0,"#ffffff10");shade.addColorStop(.72,"#233b5500");shade.addColorStop(1,"#18365446");ctx.fillStyle=shade;ctx.fillRect(cx-r,cy-r,r*2,r*2);ctx.restore();
  ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle="#427995";ctx.lineWidth=1;ctx.stroke()
 }
 function mountGlobe(){
  const canvas=document.querySelector("#globeCanvas");if(!canvas)return;globe={canvas,ctx:canvas.getContext("2d"),projection:null};
  if(!globe.ctx)return;let drag=null;
  canvas.addEventListener("pointerdown",ev=>{canvas.setPointerCapture(ev.pointerId);drag={x:ev.clientX,y:ev.clientY,rot:[...rotation],moved:false};canvas.classList.add("dragging")});
  canvas.addEventListener("pointermove",ev=>{if(!drag)return;let dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;if(Math.hypot(dx,dy)>4)drag.moved=true;if(drag.moved){rotation=[drag.rot[0]+dx*.55/zoom,Math.max(-89,Math.min(89,drag.rot[1]-dy*.55/zoom)),0];drawSoon()}});
  canvas.addEventListener("pointerup",ev=>{let old=drag;drag=null;canvas.classList.remove("dragging");if(!old||old.moved||!globe?.projection)return;const rect=canvas.getBoundingClientRect(),p=[ev.clientX-rect.left,ev.clientY-rect.top];if(Math.hypot(p[0]-globe.center[0],p[1]-globe.center[1])>globe.radius)return;const lonlat=globe.projection.invert(p);if(!lonlat)return;let f=features.find(f=>f.code&&d3.geoContains(f,lonlat));if(f){selectCountry(f.code,false);return}const near=countries.filter(c=>!features.some(f=>f.code===c.code)).map(c=>[c,d3.geoDistance(lonlat,[c.lon,c.lat])]).sort((a,b)=>a[1]-b[1])[0];if(near&&near[1]<.045)selectCountry(near[0].code,false)});
  canvas.addEventListener("pointercancel",()=>{drag=null;canvas.classList.remove("dragging")});
  canvas.addEventListener("keydown",ev=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(ev.key))return;ev.preventDefault();if(ev.key==="ArrowLeft"||ev.key==="ArrowRight")rotation[0]+=ev.key==="ArrowLeft"?-15:15;else rotation[1]=Math.max(-89,Math.min(89,rotation[1]+(ev.key==="ArrowUp"?15:-15)));drawSoon()});
  if("ResizeObserver" in window){resizeObserver=new ResizeObserver(drawSoon);resizeObserver.observe(canvas)}else window.addEventListener("resize",drawSoon);
  drawSoon()
 }
 function unmount(){if(resizeObserver){resizeObserver.disconnect();resizeObserver=null}window.removeEventListener("resize",drawSoon);if(raf){cancelAnimationFrame(raf);raf=0}globe=null}
 function mount(s){
  if(Object.hasOwn(subjectNames,s)){if(!banks)loadBank().then(()=>{if(screen===s)render()}).catch(()=>{let v=document.querySelector("#eduLoadStatus");if(v)v.textContent="Sorular yüklenemedi. Tekrar açmayı dene."})}
  if(s==="world"){if(countries.length){mountGlobe();return}loadWorld().then(()=>{if(screen==="world")render()}).catch(()=>{const v=document.querySelector("#worldLoadStatus");if(v)v.textContent="Harita yüklenemedi. İnternet bağlantısıyla yeniden açmayı dene."})}
 }
 function view(s){return s==="quiz"?quizView():s==="world"?worldView():subjectView(s)}
 document.addEventListener("click",ev=>{
  const b=ev.target.closest("button");if(!b||b.disabled)return;
  if(b.hasAttribute("data-edu-math")){if(screen!=="home")navigate("home");document.querySelector("#mathPath")?.scrollIntoView({behavior:"smooth",block:"start"})}
  else if(b.dataset.eduTest){const [s,i]=b.dataset.eduTest.split(":");startQuiz(s,Number(i))}
  else if(b.dataset.eduOption!==undefined)pickOption(Number(b.dataset.eduOption))
  else if(b.hasAttribute("data-edu-next"))nextQuiz()
  else if(b.hasAttribute("data-edu-speak")&&quiz&&!quiz.done){let q=quiz.items[quiz.index];say((q.passage?q.passage+" ":"")+q.q+" "+q.options.map((x,i)=>"ABCD"[i]+": "+x).join(". "),true)}
  else if(b.dataset.eduCountry)selectCountry(b.dataset.eduCountry)
  else if(b.dataset.eduRotate){rotation[0]+=Number(b.dataset.eduRotate);drawSoon()}
  else if(b.dataset.eduZoom){zoom=Math.max(.75,Math.min(2.3,zoom+Number(b.dataset.eduZoom)*.25));drawSoon()}
  else if(b.hasAttribute("data-edu-center")){zoom=1;centerCountry()}
  else if(b.hasAttribute("data-edu-country-speak")){let c=byCode.get(selected);if(c)say(c.name+". "+c.region+". "+(c.capital?"Yönetim merkezi "+c.capital+". ":"")+(c.fact||""),true)}
 });
 document.addEventListener("input",ev=>{if(ev.target.id==="countrySearch"){search=ev.target.value;refreshList()}});
 document.addEventListener("change",ev=>{if(ev.target.id==="continentSelect"){continent=ev.target.value;refreshList()}});
 return {isScreen,homeTiles,view,mount,unmount,statsSection};
})();
