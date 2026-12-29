
{
const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const pad=n=>String(n).padStart(2,"0"),ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const today=()=>ymd(new Date()),nowT=()=>{const d=new Date();return pad(d.getHours())+":"+pad(d.getMinutes())};
const parse=s=>{const [y,m,d]=String(s).split("-").map(Number);return new Date(y,m-1,d||1)};
const addD=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return ymd(d)};
const diff=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const fd=s=>s?parse(s).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}):"";
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:0},r2=n=>Math.round(n*100)/100,inr=n=>"₹"+r2(n).toLocaleString("en-IN");
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const WARDS0=["NICU","PICU","General ward","Private room"];let WARDS=WARDS0,PRE=["N","P","G","R"];
const HEADS=["Bed","Doctor visit","Nursing","Equipment","Procedure","Consultation","Service","Vaccine","Lab","X-ray","EEG","OAE","Oxygen","Package","Other"];
const DEF={beds:{},bedn:{"NICU":"N1, N2, N3","PICU":"P1, P2, P3","General ward":"G1, G2, G3, G4, G5, G6, G7, G8, G9, G10, G11","Private room":"101, 102, 103-A, 103-B, 104-A, 104-B"},rates:{},fees:{newfile:170,newopd:150,visiting:200,night:0},regnos:"Dr. Prashanth Teggi | KMC 110179 | MBBS, MD (Paediatrics)",templates:[],doctors:["Dr. Prashanth Teggi","Dr. Nirmala P. Teggi"],tests:[["CBC",0],["CRP",0],["Serum bilirubin",0],["Blood glucose",0],["Urine routine",0],["Blood culture",0],["X-ray chest",0],["EEG",0],["OAE screening",500]].map(([n,p])=>({n,p})),
 vaccines:[["Birth",0,"BCG"],["Birth",0,"OPV-0"],["Birth",0,"Hep B-1"],
  ["6 weeks",42,"DTP-1"],["6 weeks",42,"IPV-1"],["6 weeks",42,"Hib-1"],["6 weeks",42,"Hep B-2"],["6 weeks",42,"Rotavirus-1"],["6 weeks",42,"PCV-1"],
  ["10 weeks",70,"DTP-2"],["10 weeks",70,"IPV-2"],["10 weeks",70,"Hib-2"],["10 weeks",70,"Hep B-3"],["10 weeks",70,"Rotavirus-2"],["10 weeks",70,"PCV-2"],
  ["14 weeks",98,"DTP-3"],["14 weeks",98,"IPV-3"],["14 weeks",98,"Hib-3"],["14 weeks",98,"Hep B-4"],["14 weeks",98,"Rotavirus-3"],["14 weeks",98,"PCV-3"],
  ["6 months",183,"Influenza-1"],["7 months",213,"Influenza-2"],["9 months",274,"MMR-1"],["9 months",274,"Typhoid conjugate"],["12 months",365,"Hep A-1"],
  ["15 months",456,"MMR-2"],["15 months",456,"Varicella-1"],["15 months",456,"PCV booster"],["16–18 months",487,"DTP booster-1"],["16–18 months",487,"IPV booster"],["16–18 months",487,"Hib booster"],
  ["18 months",548,"Hep A-2"],["18 months",548,"Varicella-2"],["4–6 years",1461,"DTP booster-2"],["4–6 years",1461,"MMR-3"],["10 years",3652,"Tdap"],["9–14 years",3287,"HPV-1"]].map(([a,d,n])=>({a,d,n,p:0})),
 services:[["Nebulisation",0],["Injection charge",0],["Dressing",0],["Phototherapy (per day)",0],["Oxygen (per day)",0],["Monitor (per day)",0],["Procedure",0]].map(([n,p])=>({n,p})),set:false};
const VT={newfile:"New file",newopd:"New OPD",visiting:"Visiting doctor OPD",review:"Review (free)",night:"Night"};
const COLS=["patients","visits","admissions","labs","bills","stock","fu","calls","refs","referrals","replies","vax","svcs","indents","dists","purchases","disp","bedst","claims","closings","expenses","equip","payroll","quality"];
let D=Object.fromEntries([...COLS,"settings"].map(c=>[c,{}])),S={...DEF},db=null,dl=null,ready=false,view=(innerWidth<720?"owner":"home"),pid=null,tab="visits",qs="",rng=1,op="",ftab="Today",rtab="Register",rmon="",canEdit=false;

const all=c=>Object.values(D[c]),P=id=>D.patients[id]||{name:"Unknown patient"};
let tt;function toast(m){const t=$("#toast");t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3800)}

/* ---- data ---- */
async function put(c,o){
  if(!db)throw {code:"offline"};
  const {id=nid(),...d}=o;{const t0=today(),st=x=>{if(x&&!x.by&&x.date===t0){x.by=op||"";x.t=nowT()}};if(c==="bills"){(d.pays||[]).forEach(st);if(d.void&&!d.voidBy)d.voidBy=op||""}if(c==="admissions")(d.advs||[]).forEach(st)}const doc=JSON.parse(JSON.stringify({...d,upd:today(),by:op||d.by||""}));
  await db.doc(c+"/"+id).set(doc);D[c][id]={...doc,id};return id}
async function mut(c,id,fn){
  if(!db)throw {code:"offline"};
  const s=await db.doc(c+"/"+id).get();if(!s.exists)throw {code:"missing"};const d=JSON.parse(JSON.stringify(s.data()));const r=fn(d);if(r===false)return false;await put(c,{...d,id});return true}
const errText=e=>e.code==="offline"?"Not connected, so nothing was saved. Check the internet and try again.":/row-level security/i.test(e.msg||"")?"Your role does not have permission for this.":e.msg||"Could not save. Check your connection and try again.";
let rt;const redraw=()=>{clearTimeout(rt);rt=setTimeout(()=>{if(document.activeElement&&document.activeElement.id==="q")list();else render()},ready?60:250)};
async function boot(){
  render();
  db=window.DB;dl=window.DL;canEdit=isAdmin();op=ME.name||ME.email||"";$("#note").hidden=false;$("#note").textContent="Loading records…";
  if(!db){$("#note").textContent="Database is not connected.";return}
  const tm=setTimeout(()=>{$("#note").textContent="Still trying to reach your records. What you see may be out of date."},10000);
  const from=addD(today(),-120),got=new Set(),err=e=>{clearTimeout(tm);$("#note").hidden=false;$("#note").textContent="Records could not be loaded ("+(e.msg||e.code)+"). Reload the page."};
  const sub=(key,q,c,full)=>q.onSnapshot(s=>{
    const ch=s.docChanges();for(const x of ch){if(x.type==="removed"){if(full||x.del)delete D[c][x.doc.id]}else D[c][x.doc.id]={...x.doc.data(),id:x.doc.id}}
    if(!s.metadata.fromCache){got.add(key);if(got.size>=NEED){clearTimeout(tm);ready=true;$("#note").hidden=true}}redraw()},err);
  const FULL=["patients","stock","fu","refs","referrals","replies","vax","dists","bedst","claims","closings","equip","payroll"],RECENT=["visits","labs","bills","calls","svcs","indents","purchases","disp","expenses","admissions","quality"],NEED=FULL.length+RECENT.length+3+QLONG.length;
  for(const c of FULL)sub(c,db.collection(c),c,true);
  for(const c of RECENT)sub(c,db.collection(c).where("upd",">=",from),c,false);
  for(const k of QLONG)sub("q_"+k,db.collection("quality").where("kind","==",k),"quality",false);
  setTimeout(()=>{try{if(isAdmin())oldLoad(["admissions","quality"],true)}catch(e){}},8000);
  sub("due",db.collection("bills").where("due",">",0),"bills",false);
  sub("pdue",db.collection("purchases").where("due",">",0),"purchases",false);
  db.doc("settings/main").onSnapshot(s=>{if(s.exists)S={...DEF,...JSON.parse(JSON.stringify(s.data()))};if(!s.metadata.fromCache){got.add("set");if(got.size>=NEED){clearTimeout(tm);ready=true;$("#note").hidden=true}}redraw()},err);
}
/* long-lived kinds in the log table: settings, counts, open tickets and referrals, phone subscriptions */
const QLONG=["hkcfg","o2cfg","o2st","lkit","pushsub","surg","hkfix"];
/* screens that look back further than 120 days load the older records once per session */
const OLDV={owner:["admissions","quality"],reports:["admissions","quality"],ipdl:["admissions"],refer:["admissions"],quality:["quality"],hk:["quality"],o2:["quality"]},OLDG=new Set();
async function oldLoad(cs,quiet){if(!db)return;const need=cs.filter(c=>!OLDG.has(c));if(!need.length)return;need.forEach(c=>OLDG.add(c));if(!quiet)toast("Loading older records…");
 try{for(const c of need){const r=await db.collection(c).get();r.docs.forEach(d=>{if(!D[c][d.id])D[c][d.id]={...d.data(),id:d.id}})}redraw()}catch(e){need.forEach(c=>OLDG.delete(c));if(!quiet)toast("Older records could not be loaded.")}}
async function loadPt(id){if(!db)return;try{for(const c of ["visits","labs","bills","svcs","admissions"]){const s=await db.collection(c).where("pid","==",id).get();s.docs.forEach(d=>D[c][d.id]={...d.data(),id:d.id})}if(pid===id)redraw()}catch(e){toast("Older history could not be loaded.")}}

/* ---- helpers ---- */
const days=p=>p.dob?diff(p.dob,today()):null;
function ymdAge(n,dob){if(n<0)return "";if(n<=60)return n+" d";const a=parse(dob),b=parse(today());let m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();if(b.getDate()<a.getDate())m--;return m<24?m+" m":Math.floor(m/12)+" y"+(m<144&&m%12?" "+m%12+" m":"")}
const age=p=>p.dob?ymdAge(days(p),p.dob):"age not entered";
const corr=p=>{const g=num(p.ga),n=days(p);if(!g||g>=37||n==null||n>730)return "";const c=n-Math.round((40-g)*7);return c<0?Math.floor((g*7+n)/7)+"+"+Math.floor((g*7+n)%7)+" wk PMA":"corrected "+(c<=60?c+" d":Math.floor(c/30.44)+" m")};
const meta=p=>[p.uhid,age(p),p.sex,corr(p),p.place].filter(Boolean).map(esc).join(" · ");
const inAdm=()=>all("admissions").filter(a=>!a.out),admOf=id=>inAdm().find(a=>a.pid===id);
const beds=w=>{const x=(S.bedn||{})[w]??DEF.bedn[w];if(x==null)return [...new Set(all("admissions").filter(a=>!a.out&&a.ward===w).map(a=>a.bed))];return String(x).split(",").map(y=>y.trim()).filter(Boolean)};
const WALL=()=>[...new Set([...WARDS,...all("admissions").filter(a=>!a.out).map(a=>a.ward)])];
const occ=(w,b)=>inAdm().find(a=>a.ward===w&&a.bed===b);
const lastWt=id=>{const a=[];all("visits").forEach(v=>{if(v.pid===id&&num(v.wt)&&v.st!=="cancelled")a.push([v.date,num(v.wt)])});all("admissions").forEach(x=>{if(x.pid===id)(x.chart||[]).forEach(c=>{if(num(c.wt))a.push([c.at,num(c.wt)])})});a.sort((x,y)=>x[0]<y[0]?-1:1);return a};
const wtNow=id=>{const w=lastWt(id);return w.length?w[w.length-1][1]:0};
const lines=b=>r2((b.items||[]).reduce((s,i)=>s+(num(i.qty)-num(i.rq))*num(i.rate),0)),net=b=>r2(Math.max(0,lines(b)-num(b.disc))),paid=b=>r2((b.pays||[]).reduce((s,p)=>s+num(p.amt),0));
const dues=()=>all("bills").filter(b=>!b.void&&num(b.due)>0);
const exp=s=>{if(!s.exp)return null;const [y,m]=s.exp.split("-").map(Number);return diff(today(),ymd(new Date(y,m,0)))};
const phNextNo=()=>{const t=today(),y=+t.slice(2,4),m=+t.slice(5,7),fy=m>=4?y+"-"+(y+1):(y-1)+"-"+y,k="PH"+fy+"/";return k+String(Math.max(0,...all("bills").filter(b=>String(b.no).startsWith(k)).map(b=>+String(b.no).slice(k.length)||0))+1).padStart(4,"0")};
const nextNo=()=>{const k=today().slice(2,7).replace("-","")+"-";return k+pad(Math.max(0,...all("bills").filter(b=>String(b.no).startsWith(k)).map(b=>+b.no.slice(5)||0))+1).padStart(4,"0")};
const nextU=()=>"T"+(Math.max(0,...all("patients").map(p=>/^T\d+$/.test(p.uhid)?+p.uhid.slice(1):0))+1);
const nextIp=()=>"T"+String(Math.max(0,...all("admissions").map(a=>+String(a.ip).replace(/\D/g,"")||0))+1).padStart(3,"0");
const GUARD={token:"opd",tok1:"opd",vit:"opd",vcan:"opd",con:"consult",calc:"consult",newadm:"ipd",adm1:"ipd",bedadm:"ipd",move:"ipd",adv:"ipd",adPlan:"ipd",chart:"nursing|clinical",ched:"nursing|clinical",inote:"clinical",iproc:"clinical",iind:"nursing|clinical",idisp:"nursing|clinical",isvc:"nursing|clinical|ipd",ilab:"nursing|clinical|lab",indOk:"pharmacy",indNo:"pharmacy",icons:"ipd",iass:"clinical",ifp:"clinical",imon:"nursing|clinical",innote:"nursing|clinical",ieq:"nursing|clinical",ieqs:"nursing|clinical",advr:"ipd",imed:"clinical",istop:"clinical",igive:"nursing|clinical",refl:"clinical",dis:"clinical",adSum:"clinical",ord:"lab",ordnew:"lab",col:"lab",res:"lab",lcan:"lab",lver:"lab_verify",lprt:"lab",lwa:"lab",llbl:"lab",lattach:"lab",tmEdit:"admin",dmNew:"admin",dSave:"admin",waRun:"admin",expxAdd:"admin",expxVoid:"admin",expxCats:"admin",expxCsv:"admin",expxMon:"admin",expxOpen:"admin",disFix:"clinical",hoTick:"nursing|ipd|clinical",hoDone:"nursing|ipd|clinical",hoRcv:"nursing|ipd|clinical",hoPrint:"nursing|ipd|clinical",surgRef:"consult|opd",surgRefP:"consult|opd",sgBook:"consult|opd",sgCx:"consult|opd",sgAdm:"consult|opd|ipd",sgDone:"consult|opd|ipd",sgTick:"consult|opd|ipd|nursing",sgEdit:"consult|opd",sgAdv:"consult|opd",surgRefA:"consult|opd|nursing|clinical",menuEd:"admin",iret:"nursing|clinical",indRet:"pharmacy",indRetNo:"pharmacy",o2Fix:"admin",o2Cfg:"admin",lwaMark:"lab",lkEdit:"lab",lkRecv:"lab",lkOpen:"lab",lkDisc:"lab",lkPdf:"lab",hkCfg:"admin",qIncClose:"admin",revSend:"frontdesk",revSkip:"frontdesk",eqNew:"admin",eqEd:"admin",prTab:"admin",prSal:"admin",prAdv:"admin",prPay:"admin",prSlip:"admin",prCfg:"admin",prDrr:"admin",prDpay:"admin",prDst:"admin",schAutoH:"pharmacy",schSet:"pharmacy",gstPack:"pharmacy",distInv:"pharmacy",distStmt:"pharmacy",dstPrint:"pharmacy",dstWa:"pharmacy",retExp:"pharmacy",purPdf:"pharmacy",clSubmit:"billing",clCheck:"admin",expAdd:"billing",expVoid:"billing",waSbTpl:"admin",sbSend:"frontdesk|vaccines|clinical",sbOn:"admin",phGo:"pharmacy",phLevels:"pharmacy",flNew:"clinical",critAck:"clinical",critEd:"admin",biliAdd:"ipd|nursing|clinical|lab",biliSet:"ipd|clinical",bkNow:"admin",bkDl:"admin",ptMerge:"admin",refMerge:"admin",drEd:"admin",wardEd:"admin",bedSet:"ipd|nursing",tpaNew:"billing",tpaUp:"billing",tpa1:"billing",pkgNew:"admin",pkgEd:"admin",ipkg:"ipd",pkgSell:"billing",waAuto:"admin",waTest:"admin",dPrev:"admin",dNext:"admin",dSwap:"admin",dExtra:"admin",audShow:"admin",uNew:"admin",uPhone:"admin",dmEd:"admin",sale:"pharmacy",sale1:"pharmacy",stk:"pharmacy",rxFill:"pharmacy",rxOut:"pharmacy",indIss:"pharmacy",phEnd:"pharmacy",phSaleA:"pharmacy",phRet:"pharmacy",phAdj:"pharmacy",purNew:"pharmacy",purNewD:"pharmacy",purV:"pharmacy",distNew:"pharmacy",distEd:"pharmacy",payD:"pharmacy",retD:"pharmacy",phCsv:"pharmacy",phStkCsv:"pharmacy",phCsvNow:"pharmacy",phCsvItc:"pharmacy",chNew:"pharmacy",chInv:"pharmacy",recv:"pharmacy",expNew:"pharmacy",phOpen:"admin",poPrint:"pharmacy",poWa:"pharmacy",itemEd:"pharmacy",h1Print:"pharmacy",bill1:"billing",billnew:"billing",bill2:"billing",lsBill:"billing",pay:"billing|pharmacy",svc1:"billing",svcDel:"billing",void:"bill_cancel",bEdit:"billing",csv:"reports",vaxGive:"vaccines",fuVax:"vaccines",vaxRem:"vaccines",fuNew:"frontdesk",fuNew1:"frontdesk",fuEd:"frontdesk",fuSt:"frontdesk",fuNr:"frontdesk",fuRem:"frontdesk",callNew:"frontdesk",callEd:"frontdesk",callDone:"frontdesk",refOk:"consult",refSent:"referrals",refCsv:"referrals",refDoc:"referrals",set:"admin",backup:"admin",seed:"admin",unseed:"admin",replyNew:"admin",replyEd:"admin",actRe:"admin",actTab:"admin",uRole:"admin",uAct:"admin",perm:"admin"};
const ok=a=>!GUARD[a]||String(GUARD[a]).split("|").some(can);
const btn=(a,t,id="",c="")=>ok(a)?`<button class="b ${c}" data-a="${a}" data-id="${esc(id)}">${t}</button>`:"";
const ptBtn=id=>{const p=P(id);return `<button class="nm" data-a="pt" data-id="${esc(id)}">${esc(p.name)}</button>${p.vip?` <span class="tag y">VIP</span>`:""}${p.care?` <span class="tag r">Handle with care</span>`:""}`};
const allergy=p=>p.allergy?`<div class="warn">Allergy: ${esc(p.allergy)}</div>`:"";

/* ---- forms ---- */
function fld(f,v){
  const id="f_"+f.k,val=v[f.k]??f.d??"",w=f.w?" w":"",a=`id="${id}" name="${f.k}" ${f.req?"required":""} ${f.ph?`placeholder="${esc(f.ph)}"`:""}`;
  if(f.t==="html")return `<div class="w" id="${id}">${f.h}</div>`;
  if(f.t==="rows")return `<div class="w" data-rows="${f.k}"><h3>${f.l}</h3>${f.hint?`<small>${f.hint}</small>`:""}<div class="rb">${(v[f.k]||f.d||[]).map(r=>rowH(f,r)).join("")}</div><button type="button" class="b" data-add="${f.k}" style="margin-top:8px">${f.add}</button></div>`;
  if(f.t==="checks"&&f.groups)return `<div class="w cg"><span class="f">${f.l}</span>${f.hint?`<small>${f.hint}</small>`:""}${f.groups.map((g,gi)=>{const it=g[1].map(o=>Array.isArray(o)?o:[o,o]),on=it.filter(o=>(val||[]).includes(o[0])).length;return `<details ${on||(f.open||[]).includes(gi)?"open":""}><summary>${esc(g[0])}<span class="cgn">${on?" · "+on+" ticked":""}</span></summary><div class="ck">${it.map(o=>`<label><input type="checkbox" name="${f.k}" value="${esc(o[0])}" ${(val||[]).includes(o[0])?"checked":""}>${esc(o[1])}</label>`).join("")}</div></details>`}).join("")}</div>`;
  if(f.t==="chk")return `<label class="f ckf${w}" for="${id}" style="flex-direction:row;align-items:center;gap:10px"><input type="checkbox" id="${id}" name="${f.k}" ${val===true||val==="true"||val===1?"checked":""} style="width:22px;height:22px;min-height:0;flex:none">${f.l}${f.hint!=null?`<small id="h_${f.k}">${f.hint}</small>`:""}</label>`;
  if(f.t==="checks")return `<div class="w ${f.cls||""}"><span class="f">${f.l}</span><div class="ck">${f.o.map((o,i)=>{const [v,l]=Array.isArray(o)?o:[o,o];return `<label><input type="checkbox" name="${f.k}" value="${esc(v)}" ${(val||[]).includes(v)?"checked":""}>${esc(l)}</label>`}).join("")}</div></div>`;
  let c;if(f.t==="select")c=`<select ${a}>${f.o.map(o=>{const [x,l]=Array.isArray(o)?o:[o,o];return `<option value="${esc(x)}" ${String(val)===String(x)?"selected":""}>${esc(l)}</option>`}).join("")}</select>`;
  else if(f.t==="area")c=`<textarea ${a}>${esc(val)}</textarea>${qhOk(f)?qhChips(f):""}`;
  else c=`<input ${a} value="${esc(val)}" ${f.t==="num"?'inputmode="decimal"':`type="${f.t||"text"}"`} ${f.list?`list="dl_${f.k}"`:(qhOk(f)&&qhList(f.k,1).length?`list="qh_${f.k}"`:"")} autocomplete="off">${!f.list&&qhOk(f)?qhDl(f):""}${f.list?`<datalist id="dl_${f.k}">${[...new Set(f.list)].slice(0,300).map(o=>`<option value="${esc(o)}">`).join("")}</datalist>`:""}`;
  return `<label class="f${w}" for="${id}">${f.l}${f.req?" *":""}${c}${f.hint!=null?`<small id="h_${f.k}">${f.hint}</small>`:""}</label>`}
function rowH(f,r={}){return `<div class="rw" style="grid-template-columns:${innerWidth<600?"repeat(6,minmax(0,1fr))":f.c.map(c=>(c.w||1)+"fr").join(" ")+" auto"}">${f.c.map(c=>{const st=innerWidth<600?`style="grid-column:span ${c.m||2}"`:"";return `<label ${st}>${c.l}${c.o?`<select data-k="${c.k}">${[...c.o,...(r[c.k]&&!c.o.some(o=>(Array.isArray(o)?o[0]:o)===r[c.k])?[r[c.k]]:[])].map(o=>{const [x,l]=Array.isArray(o)?o:[o,o];return `<option value="${esc(x)}" ${String(r[c.k]??"")===String(x)?"selected":""}>${esc(l)}</option>`}).join("")}</select>`:`<input data-k="${c.k}" value="${esc(r[c.k]??c.d??"")}" ${c.n?'inputmode="decimal"':""} ${c.dl?`list="${c.dl}" autocomplete="off"`:c.k==="drug"?'list="dl_gen" autocomplete="off"':c.k==="brand"?'list="dl_brand" autocomplete="off"':c.k==="strength"?'list="dl_str" autocomplete="off"':c.k==="freq"?'list="dl_freq" autocomplete="off"':c.k==="dur"?'list="dl_dur" autocomplete="off"':""}>`}</label>`}).join("")}<button type="button" class="b x" data-del aria-label="Remove line">✕</button></div>`}
function form(o){
  const d=document.createElement("dialog"),v=o.v||{};if(o.cls)d.className=o.cls;
  d.innerHTML=`<form novalidate><header><h2>${esc(o.t)}</h2><span class="sp"></span><button type="button" class="b" data-x>Close</button></header><div class="fs">${o.f.map(f=>fld(f,v)).join("")}</div><footer><span class="sp" data-msg role="alert" style="color:var(--bad);font-weight:600"></span>${o.x||""}${o.save?`<button class="b p">${o.ok||"Save"}</button>`:""}</footer></form>`;
  $("#dlgs").append(d);const fm=d.querySelector("form"),msg=d.querySelector("[data-msg]");{const ik=o.f.filter(f=>f.icd).map(f=>f.k);if(ik.length)icdOn(d,ik)}
  if(o.tabs){const kids=[...d.querySelector(".fs").children];o.f.forEach((f,i)=>{if(kids[i])kids[i].dataset.sec=f.sec||o.tabs[0][0]});const bar=document.createElement("nav");bar.className="ctabs";bar.innerHTML=o.tabs.map(([k,l])=>`<button type="button" class="b" data-tab="${k}">${esc(l)}</button>`).join("")+`<span class="sp"></span>${o.top||""}`;d.querySelector("header").after(bar);
   const show=k=>{kids.forEach(e=>e.hidden=!(e.dataset.sec===k||e.dataset.sec==="all"));bar.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.tab===k));d.querySelector(".fs").scrollTop=0};
   bar.addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(b)show(b.dataset.tab)});d._show=show;show(o.tab0||o.tabs[0][0])}
  const read=()=>{const r={};for(const f of o.f){if(f.t==="html")continue;
    if(f.t==="rows"){r[f.k]=[...d.querySelectorAll(`[data-rows="${f.k}"] .rw`)].map(w=>Object.fromEntries([...w.querySelectorAll("[data-k]")].map(i=>[i.dataset.k,i.value.trim()]))).filter(x=>f.need?f.need.some(k=>x[k]):x[f.c[0].k])}
    else if(f.t==="checks")r[f.k]=[...fm.querySelectorAll(`[name="${f.k}"]:checked`)].map(i=>i.value);
    else if(f.t==="chk")r[f.k]=!!fm.elements[f.k]?.checked;
    else r[f.k]=fm.elements[f.k].value.trim()}return r};
  let dirty=false,sure=false;const shut=()=>{d.close();d.remove()};
  const tryShut=()=>{if(dirty&&!sure&&o.save){sure=true;msg.textContent="Unsaved changes. Close again to discard.";return}shut()};
  const ch=()=>{o.ch&&o.ch(read(),d)};
  d.addEventListener("cancel",e=>{e.preventDefault();tryShut()});
  fm.addEventListener("input",()=>{dirty=true;sure=false;msg.textContent="";ch()});fm.addEventListener("change",e=>{if(e.target.type==="checkbox"){const dt=e.target.closest("details");if(dt){const n=dt.querySelectorAll("input:checked").length;dt.querySelector(".cgn").textContent=n?" · "+n+" ticked":""}}});
  fm.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
    if("x" in b.dataset)tryShut();else if(b.dataset.add){const f=o.f.find(x=>x.k===b.dataset.add);b.previousElementSibling.insertAdjacentHTML("beforeend",rowH(f));b.previousElementSibling.lastElementChild.querySelector("[data-k]").focus()}
    else if("del" in b.dataset){b.closest(".rw").remove();dirty=true;ch()}else if(b.dataset.f)o.act(b.dataset.f,read(),d,shut)});
  let busy=false;fm.addEventListener("submit",async e=>{e.preventDefault();if(busy||!o.save)return;const r=read();
    for(const f of o.f){const n=fm.elements[f.k];if(f.req&&!r[f.k]){msg.textContent=f.l+" is needed.";if(d._show&&f.sec)d._show(f.sec);n.focus();return}if(f.t==="num"&&r[f.k]&&!/^\d*\.?\d+$/.test(r[f.k])){msg.textContent=f.l+" must be a number.";if(d._show&&f.sec)d._show(f.sec);n.focus();return}}
    for(const f of o.f)if(f.t==="rows")for(const x of r[f.k])for(const c of f.c)if(c.n&&x[c.k]&&!/^\d*\.?\d+$/.test(x[c.k])){msg.textContent=c.l+" must be a number.";return}
    busy=true;msg.textContent="Saving…";
    try{const m=await o.save(r);if(typeof m==="string"){msg.textContent=m;busy=false;return}qhRecord(o,r);shut();render()}catch(x){msg.textContent=errText(x);busy=false}});
  d.showModal();ch();return d}
let armed="";const arm=(k,m)=>{if(armed===k){armed="";return true}armed=k;toast(m);setTimeout(()=>{if(armed===k)armed=""},4500);return false};

const RX={k:"rx",t:"rows",l:"Medicines",add:"Add medicine",need:["drug","brand"],c:[{k:"type",l:"Type",w:1,m:2,o:["","TAB","CAP","SYP","SUSP","DRY SYP","DROPS","SACHET","GRANULES","INJ","NEB","INHALER","ROTACAP","SPRAY","NASAL DROPS","EYE DROPS","EAR DROPS","OINT","CREAM","GEL","LOTION","POWDER","SUPP","SOAP","OTHER"]},{k:"brand",l:"Brand name",w:1.5,m:4},{k:"drug",l:"Generic name",w:1.8,m:4},{k:"strength",l:"Strength",w:1.2,m:2},{k:"dose",l:"Dose",w:1,m:2},{k:"freq",l:"How often",w:1.7,m:4,o:["","Once a day (OD)","Twice a day (BD)","Three times a day (TDS)","Four times a day (QID)","Every 4 hours","Every 6 hours","Every 8 hours","Every 12 hours","Every 6 hours if fever","Every 4–6 hours if needed (SOS)","When needed (SOS)","At bedtime (HS)","Morning only","Evening only","Morning and night","Before food","After food","Alternate days","Once a week","Once only (stat)","Continuous"]},{k:"route",l:"Route",w:1,m:2,o:["","Oral","IV","IM","SC","Neb","Inhaled","Topical","Eye","Ear","Nasal","PR"]},{k:"dur",l:"For",w:1,m:2}]};
const payM=["Cash","UPI","Cashless","Scheme"];
/* ---- patient registration (full form) ---- */
const STATES=["Karnataka","Maharashtra","Andhra Pradesh","Telangana","Goa","Tamil Nadu","Kerala","Other"];
const TPAS=["Ayushman Bharat – Arogya Karnataka","Star Health","Medi Assist","Paramount TPA","Vidal Health","Raksha TPA","MD India","Health India TPA","Family Health Plan","Other"];
const REG=()=>[
 {id:"pd",t:"Patient details",f:[
  {k:"title",l:"Title",t:"sel",o:["","Baby","B/o","Master","Miss","Mr","Mrs","Ms"]},
  {k:"first",l:"First name",req:1},
  {k:"last",l:"Surname"},
  {k:"fname",l:"Father / husband name"},
  {k:"_dob",t:"dob"},
  {k:"sex",l:"Gender",t:"radio",o:["Male","Female","Other"],req:1,w:1},
  {k:"blood",l:"Blood group",t:"sel",o:["","A+","A-","B+","B-","AB+","AB-","O+","O-"]},
  {k:"lang",l:"Language",t:"sel",o:["","Kannada","English","Hindi","Marathi","Urdu","Telugu","Other"]},
  {k:"gtitle",l:"Guardian relation",t:"sel",o:["","Father","Mother","Husband","Grandparent","Guardian"]},
  {k:"guard",l:"Guardian name"},
  {k:"allergy",l:"Allergies",w:1,ph:"Leave empty if none known",h:"Shown in red on every screen for this patient"}]},
 {id:"nb",t:"Newborn details",f:[
  {k:"ga",l:"Gestation at birth",u:"weeks",t:"num"},{k:"tob",l:"Time of birth",t:"time"},{k:"bw",l:"Birth weight",u:"kg",t:"num"},
  {k:"mother",l:"Mother's record",w:1,ph:"Type her UHID or name",list:all("patients").filter(p=>p.sex==="Female"&&(days(p)??9999)>4000).map(p=>p.uhid+" "+p.name)}]},
 {id:"cd",t:"Contact and address",f:[
  {k:"phone",l:"Mobile number",t:"tel",req:1},{k:"phone2",l:"Alternate mobile",t:"tel"},
  {k:"house",l:"House / street",w:1},{k:"area",l:"Area / landmark",w:1},
  {k:"place",l:"Village / town",list:all("patients").map(p=>p.place).filter(Boolean)},{k:"taluk",l:"Taluk",d:"Bilagi"},
  {k:"district",l:"District",d:"Bagalkot"},{k:"pin",l:"Pincode",t:"num"},
  {k:"cWA",l:"WhatsApp reminders",t:"sel",o:["","Yes","No"],h:"Parent agrees to reminders"},
  {k:"cRef",l:"Share with referring doctor",t:"sel",o:["","Yes","No"],h:"Parent agrees to updates"}]},
 {id:"py",t:"Payment",f:[
  {k:"payer",l:"Payment by",t:"sel",o:["Self","Arogya Karnataka (Ayushman Bharat)","Insurance","Other scheme"]},
  {k:"tpa",l:"Insurer / scheme name",list:TPAS},
  {k:"cardno",l:"Card / policy number"},{k:"vto",l:"Valid till",t:"date"}]},
 {id:"rb",t:"Referral details",f:[
  {k:"provider",l:"How they came",t:"sel",o:["","Self / walk-in","Doctor","Hospital","ASHA / Anganwadi","Old patient","Social media","Other"]},
  {k:"refby",l:"Referring doctor",list:all("refs").map(x=>x.name),ph:"Pick a saved doctor or type a new name"},
  {k:"refclinic",l:"Clinic / hospital"},{k:"refplace",l:"Place"},
  {k:"refphone",l:"Doctor's mobile",t:"tel"}]},
 {id:"idf",t:"ID and flags",f:[
  {k:"idtype",l:"ID type",t:"sel",o:["","ABHA number","Aadhaar (last 4 digits only)","Other"]},
  {k:"idno",l:"ID number",w:1},
  {k:"vip",l:"VIP",t:"chk"},{k:"care",l:"Handle with care",t:"chk"}]}];
const REG2=()=>({});
const initials=(f,l)=>{const a=String(f||"").replace(/[^A-Za-z]/g,"").toUpperCase(),b=String(l||"").replace(/[^A-Za-z]/g,"").toUpperCase();return b?(a[0]||"X")+b[0]:(a.slice(0,2)||"XX").padEnd(2,"X")};
const uhidFor=(f,l)=>{const pre=initials(f,l),re=new RegExp("^"+pre+"(\\d+)$","i");return pre+String(Math.max(0,...all("patients").map(p=>{const m=String(p.uhid||"").match(re);return m?+m[1]:0}))+1).padStart(2,"0")};
const regName=r=>[r.title==="B/o"?"B/o":"",r.first,r.last].filter(Boolean).join(" ").replace(/\s+/g," ").trim();
const ageFromParts=(y,m,d)=>{const n=num(y)*365.25+num(m)*30.44+num(d);return n?addD(today(),-Math.round(n)):""};
function printLabel(id){const p=P(id),f=document.createElement("iframe");f.style.cssText="position:fixed;width:0;height:0;border:0;right:0;bottom:0";document.body.append(f);
 const w=f.contentWindow;w.document.write(`<!DOCTYPE html><html><head><title>Label</title><style>@page{size:50mm 25mm;margin:0}body{margin:0;font:9pt Arial,sans-serif}.l{width:50mm;height:25mm;box-sizing:border-box;padding:1.5mm 2.5mm;overflow:hidden}.h{font-size:7pt;color:#333}.n{font-size:11pt;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.u{font-size:10pt;font-weight:700}</style></head><body><div class="l"><div class="h">TEGGI HOSPITAL, BILAGI</div><div class="n">${esc(p.name)}</div><div class="u">UHID ${esc(p.uhid)}${admOf(id)?" · "+esc(admOf(id).ip):""}</div><div>${esc([age(p),p.sex].filter(Boolean).join(" / "))}</div><div>${esc(p.phone||"")} · ${esc(fd(p.regdate||today()))}</div></div></body></html>`);w.document.close();
 setTimeout(()=>{try{w.focus();w.print()}catch(e){toast("Printing is not available here.")}setTimeout(()=>f.remove(),60000)},300)}

function regFld(f,v,pid){const id="r_"+f.k,val=v[f.k]??f.d??"",w=f.w?" w":"",ph=f.ph?` placeholder="${esc(f.ph)}"`:"";
 if(f.t==="dob"){const mode=v.dob&&!v.dobEst?"DOB":v.dob?"Age":"DOB",n=v.dob?diff(v.dob,today()):null,yy=n!=null?Math.floor(n/365.25):"",mm=n!=null?Math.floor((n-yy*365.25)/30.44):"",dd=n!=null?Math.max(0,Math.round(n-yy*365.25-mm*30.44)):"";
  return `<div class="rf w dobbox"><span class="rl">Date of birth *</span><div class="seg" role="group"><button type="button" data-dm="DOB" aria-pressed="${mode==="DOB"}">DOB</button><button type="button" data-dm="Age" aria-pressed="${mode==="Age"}">Age</button></div>
  <div data-dob ${mode==="DOB"?"":"hidden"}><input id="r_dob" type="date" max="${today()}" value="${esc(v.dob||"")}" aria-label="Date of birth"></div>
  <div data-age class="agebox" ${mode==="Age"?"":"hidden"}><label>Years<input id="r_ay" inputmode="numeric" value="${mode==="Age"?yy:""}"></label><label>Months<input id="r_am" inputmode="numeric" value="${mode==="Age"?mm:""}"></label><label>Days<input id="r_ad" inputmode="numeric" value="${mode==="Age"?dd:""}"></label></div><small data-agetxt></small></div>`}
 if(f.t==="radio")return `<div class="rf${w}"><span class="rl">${f.l}${f.req?" *":""}</span><div class="radios">${f.o.map(o=>`<label><input type="radio" name="r_${f.k}" value="${esc(o)}" ${val===o?"checked":""}>${esc(o)}</label>`).join("")}</div></div>`;
 if(f.t==="chk")return `<label class="rf chkr${w}"><input type="checkbox" id="${id}" ${val?"checked":""}><span><b>${f.l}</b>${f.h?`<small>${esc(f.h)}</small>`:""}</span></label>`;
 let c;if(f.t==="sel")c=`<select id="${id}">${f.o.map(o=>`<option ${String(val)===o?"selected":""}>${esc(o)}</option>`).join("")}</select>`;
 else c=`<input id="${id}" value="${esc(val)}"${ph} ${f.t==="num"?'inputmode="decimal"':f.t==="tel"?'type="tel" inputmode="tel"':f.t?`type="${f.t}"`:""} ${f.list?`list="dl_${f.k}"`:""} autocomplete="off">${f.list?`<datalist id="dl_${f.k}">${[...new Set(f.list)].slice(0,300).map(o=>`<option value="${esc(o)}">`).join("")}</datalist>`:""}`;
 return `<label class="rf${w}" for="${id}"><span class="rl">${f.l}${f.req?" *":""}</span>${f.u?`<span class="unit">${c}<i>${esc(f.u)}</i></span>`:c}${f.h?`<small>${esc(f.h)}</small>`:""}</label>`}
const regSec=(s,v)=>`<section class="rsec"><h3>${s.t}</h3><div class="rgrid">${s.f.map(f=>regFld(f,v)).join("")}</div></section>`;

function ptForm(v0={},then){
 const v={...v0};if(!v.first&&v.name&&!v.id)v.first=v.name;if(v.id&&!v.first){v.first=v.name}if(v.abha&&!v.idtype){v.idtype="ABHA number";v.idno=v.abha}
 const ed=!!v.id,pid=v.id||nid(),mo=v.motherId?P(v.motherId):null;v.mother=mo?mo.uhid+" "+mo.name:"";
 const T2=REG2();
 const d=document.createElement("dialog");d.className="regd";
 d.innerHTML=`<form novalidate><header><h2>${ed?"Edit patient":"Patient registration"}</h2>${ed?"":`<span class="tag g">New patient</span>`}<label class="hd">Registration date<input id="r_regdate" type="date" value="${esc(v.regdate||today())}"></label><label class="hd">UHID *<input id="r_uhid" value="${esc(v.uhid||uhidFor(v.first,v.last))}" autocomplete="off"></label><span class="sp"></span><button type="button" class="b" data-x>Close</button></header>
 <div class="rbody"><div class="rmain"><div class="rcols">${REG().map(s=>regSec(s,v)).join("")}</div></div>
 <aside class="avail"><h3>Matching patients</h3><div data-av><p class="s">Type a name or mobile number to check for an existing file.</p></div></aside></div>
 <footer><small>Fields marked * are needed.</small><span class="sp"></span><p class="msg" role="alert"></p><label class="ck1"><input type="checkbox" id="r_label" ${ed?"":"checked"}> Label print</label><label class="ck1"><input type="checkbox" id="r_verify" ${v.verify?"checked":""}> Need to verify details</label><button type="button" class="b" data-x>Cancel</button><button class="b p">${ed?"Save changes":"Add patient"}</button></footer></form>`;
 $("#dlgs").append(d);const fm=d.querySelector("form"),msg=d.querySelector(".msg"),q=s=>d.querySelector(s);
 let dirty=false,sure=false;const shut=()=>{d.close();d.remove()},tryShut=()=>{if(dirty&&!sure){sure=true;msg.textContent="Unsaved details. Close again to discard.";return}shut()};
 d.addEventListener("cancel",e=>{e.preventDefault();tryShut()});
 const ageTxt=()=>{let dob=q("[data-dob]").hidden?ageFromParts(q("#r_ay").value,q("#r_am").value,q("#r_ad").value):q("#r_dob").value;q("[data-agetxt]").textContent=dob&&dob<=today()?"Age: "+ymdAge(diff(dob,today()),dob)+(q("[data-dob]").hidden?" (estimated)":""):""};ageTxt();
 const avail=()=>{const ph=(q("#r_phone").value||"").replace(/\D/g,"").slice(-10),nm=(q("#r_first").value+" "+q("#r_last").value).trim().toLowerCase();
  const m=(ph.length>=6||nm.length>=3)?all("patients").filter(p=>p.id!==v.id&&((ph.length>=6&&String(p.phone||"").replace(/\D/g,"").includes(ph))||(nm.length>=3&&String(p.name||"").toLowerCase().includes(nm)))).slice(0,10):[];
  q("[data-av]").innerHTML=m.length?m.map(p=>`<div class="avp"><b>${esc(p.name)}</b><div class="s">${esc(p.uhid)} · ${esc(age(p))} · ${esc(p.sex||"")}</div><div class="s">${esc(p.phone||"")} ${esc(p.place||"")}</div><button type="button" class="b sm" data-open="${esc(p.id)}">${then?"Use this patient":"Open file"}</button></div>`).join(""):`<p class="s">${ph.length>=6||nm.length>=3?"No existing patient matches.":"Type a name or mobile number to check for an existing file."}</p>`};
 avail();
 let uTouched=ed;fm.addEventListener("input",e=>{dirty=true;sure=false;msg.textContent="";if(e.target.id==="r_uhid")uTouched=true;if(e.target.id==="r_refby"){const r=refOf(e.target.value);if(r.id)[["refclinic","clinic"],["refplace","place"],["refphone","phone"]].forEach(([a,b])=>{const el=q("#r_"+a);if(el&&!el.value&&r[b]){if(el.tagName==="SELECT"&&![...el.options].some(o=>o.value===r[b]))el.add(new Option(r[b]));el.value=r[b]}})}
  if(!uTouched&&["r_first","r_last"].includes(e.target.id))q("#r_uhid").value=uhidFor(q("#r_first").value,q("#r_last").value);if(["r_dob","r_ay","r_am","r_ad"].includes(e.target.id))ageTxt();if(["r_phone","r_first","r_last"].includes(e.target.id))avail()});
 fm.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;
  if("x" in b.dataset)tryShut();
  else if(b.dataset.dm){d.querySelectorAll("[data-dm]").forEach(x=>x.setAttribute("aria-pressed",x===b));q("[data-dob]").hidden=b.dataset.dm!=="DOB";q("[data-age]").hidden=b.dataset.dm!=="Age";ageTxt()}
  else if(b.dataset.open){const x=b.dataset.open;shut();if(then)setTimeout(()=>then(x),30);else open(x)}});
 let busy=false;fm.addEventListener("submit",async e=>{e.preventDefault();if(busy)return;
  const r={};for(const s of [...REG(),...Object.values(T2).flat()])for(const f of s.f){if(f.t==="dob")continue;if(f.t==="radio"){r[f.k]=fm.querySelector(`[name="r_${f.k}"]:checked`)?.value||"";continue}const el=q("#r_"+f.k);if(!el)continue;r[f.k]=f.t==="chk"?el.checked:el.value.trim()}
  const bad=(t,el)=>{msg.textContent=t;if(el){const p2=el.closest("[data-p2]");if(p2&&p2.hidden)d.querySelector(`[data-t2="${p2.dataset.p2}"]`).click();el.focus()}};
  const uhid=q("#r_uhid").value.trim();if(!uhid)return bad("UHID is needed.",q("#r_uhid"));
  if(!r.first)return bad("First name is needed.",q("#r_first"));if(!r.sex)return bad("Choose a gender.",fm.querySelector('[name="r_sex"]'));
  let dob,est=false;if(q("[data-dob]").hidden){dob=ageFromParts(q("#r_ay").value,q("#r_am").value,q("#r_ad").value);est=true;if(!dob&&!(q("#r_ad").value==="0"))return bad("Enter the age in years, months or days.",q("#r_ay"))}else{dob=q("#r_dob").value;est=v.dobEst&&dob===v.dob}
  if(!dob)return bad("Date of birth is needed.",q("#r_dob"));if(dob>today())return bad("Date of birth is in the future.",q("#r_dob"));
  if(!r.phone)return bad("Mobile number is needed.",q("#r_phone"));if(r.phone.replace(/\D/g,"").length<10)return bad("Mobile number looks too short.",q("#r_phone"));
  for(const k of ["ga","bw","pin"])if(r[k]&&!/^\d*\.?\d+$/.test(r[k]))return bad("Use numbers only in "+k.replace("ga","gestation").replace("bw","birth weight").replace("pin","pincode")+".",q("#r_"+k));
  if(num(r.bw)>7)return bad("Birth weight is in kg, for example 2.85.",q("#r_bw"));if(r.ga&&(num(r.ga)<20||num(r.ga)>45))return bad("Gestation should be 20 to 45 weeks.",q("#r_ga"));
  if(r.refphone&&r.refphone.replace(/\D/g,"").length<10)return bad("Doctor's mobile looks too short.",q("#r_refphone"));
  if(/aadhaar/i.test(r.idtype)&&r.idno.replace(/\D/g,"").length>4)return bad("For Aadhaar, enter only the last 4 digits.",q("#r_idno"));
  if(all("patients").some(p=>p.id!==v.id&&String(p.uhid).toLowerCase()===uhid.toLowerCase()))return bad("UHID "+uhid+" already belongs to another patient.",q("#r_uhid"));
  let motherId="";if(r.mother){const m=all("patients").find(p=>String(p.uhid).toLowerCase()===r.mother.split(" ")[0].toLowerCase());if(!m||m.id===v.id)return bad("Mother's UHID was not found.",q("#r_mother"));motherId=m.id}
  busy=true;msg.textContent="Saving…";
  try{for(const f of ["first","last","fname","guard"])if(r[f])r[f]=capName(r[f]);const {mother,...k}=r;if(k.refby)k.refby=capName(k.refby);const name=regName(r);const doc={...v0,...k,name,uhid,dob,dobEst:!!est,motherId,regdate:q("#r_regdate").value||today(),verify:q("#r_verify").checked,id:pid};
   if(doc.idtype==="ABHA number")doc.abha=doc.idno;
   await put("patients",doc);if(k.refby)try{await addRef(pid,k.refby,"OPD","",{clinic:k.refclinic,place:k.refplace,phone:k.refphone})}catch(x){}
   if(q("#r_label").checked)printLabel(pid);toast(name+" saved, UHID "+uhid);shut();if(then)setTimeout(()=>then(pid),30);else{pid&&(window.__pid=pid);open(pid)}}catch(x){msg.textContent=errText(x);busy=false}});
 d.showModal();setTimeout(()=>q("#r_first").focus(),50)}

function ptInfo(p){const L=(l,v)=>v?`<div><span class="s">${l}</span> ${esc(v)}</div>`:"";const addr=[p.house,p.society,p.area,p.place,p.taluk,p.district,p.pin].filter(Boolean).join(", ");
 return `<details class="pinfo"><summary>Registration details</summary><div class="pgrid">${L("Father / husband",p.fname)}${L(p.gtitle||"Guardian",p.guard)}${L("Address",addr)}${L("Alternate mobile",p.phone2)}${L("Language",p.lang)}${L("Payment",[p.payer,p.tpa].filter(Boolean).join(" · "))}${L("Card / policy",[p.cardno||p.policy,p.vto?"valid till "+fd(p.vto):""].filter(Boolean).join(" · "))}${L("Referred by",[p.provider,p.refby?"Dr. "+p.refby.replace(/^dr\.?\s*/i,""):"",p.refclinic,p.refplace,p.refphone].filter(Boolean).join(" · "))}${L("ID",[p.idtype,p.idno].filter(Boolean).join(" "))}${L("Registered",p.regdate?fd(p.regdate):"")}</div></details>`}

function pick(t,then){const opts=()=>all("patients").map(p=>p.uhid+" "+p.name+(p.phone?" "+p.phone:""));
  form({t,ok:"Continue",x:`<button type="button" class="b o" data-f="new">New patient</button>`,act:(a,r,d,shut)=>{shut();ptForm({},then)},f:[{k:"p",l:"Find patient",w:1,req:1,ph:"UHID, name or phone",list:opts(),hint:""}],
  save:async r=>{const q=r.p.toLowerCase(),m=all("patients").filter(p=>(p.uhid+" "+p.name+(p.phone?" "+p.phone:"")).toLowerCase()===q||p.uhid.toLowerCase()===q),n=m.length?m:all("patients").filter(p=>(p.name+" "+p.phone).toLowerCase().includes(q));
    if(!n.length)return "No match. Tap New patient to register.";if(n.length>1)return n.length+" patients match. Use the UHID: "+n.slice(0,4).map(p=>p.uhid+" "+p.name).join(", ");setTimeout(()=>then(n[0].id),30)}})}
function visitForm(id){
  const pv=all("visits").filter(v=>v.pid===id&&v.st!=="cancelled").sort((a,b)=>a.date<b.date?1:-1)[0],ty=!pv?"newfile":pv.type!=="review"&&diff(pv.date,today())<=14?"review":"newopd";
  form({t:"OPD token for "+P(id).name,ok:"Give token",f:[{k:"type",l:"Visit type",t:"select",o:Object.entries(VT),d:ty,hint:pv?"Last visit "+fd(pv.date):"First visit"},{k:"doctor",l:"Doctor",t:"select",o:S.doctors},{k:"fee",l:"Fee ₹",t:"num",d:pkgConsult(id)?0:feeOf(ty),...(pkgConsult(id)?{hint:"Covered by the patient's package"}:{})},{k:"mode",l:"Paid by",t:"select",o:payM},{k:"complaint",l:"Complaint",w:1},{k:"refby",l:"Referring doctor (if any)",d:pv?"":(P(id).refby||""),list:all("refs").map(x=>x.name),ph:"Pick a saved doctor or type a new name"},{k:"refclinic",l:"Clinic / hospital",d:pv?"":(P(id).refclinic||refOf(P(id).refby).clinic||"")},{k:"refplace",l:"Place",d:pv?"":(P(id).refplace||refOf(P(id).refby).place||"")},{k:"refphone",l:"Doctor's mobile",t:"tel",d:pv?"":(P(id).refphone||refOf(P(id).refby).phone||"")},{k:"prt",t:"checks",l:"After saving",o:["Print fee receipt"],d:["Print fee receipt"]}],
   ch:(r,d)=>{const t=d.querySelector("#f_type");if(t._l&&t._l!==r.type)d.querySelector("#f_fee").value=pkgConsult(id)?0:feeOf(r.type);t._l=r.type;const rb=d.querySelector("#f_refby");if(rb._l!==undefined&&rb._l!==r.refby){const x=refOf(r.refby);[["refclinic","clinic"],["refplace","place"],["refphone","phone"]].forEach(([a,b])=>{const el=d.querySelector("#f_"+a);if(el&&!el.value&&x[b])el.value=x[b]})}rb._l=r.refby},
   save:async r=>{const tok=Math.max(0,...all("visits").filter(v=>v.date===today()).map(v=>+v.tok||0))+1;if(r.refphone&&r.refphone.replace(/\D/g,"").length<10)return "Doctor's mobile looks too short.";const {refby,refclinic,refplace,refphone,prt,...k}=r;const vid=await put("visits",{...k,refby,fee:num(r.fee),feeBy:ME.name||op,pid:id,date:today(),time:nowT(),tok,st:"waiting"});if(!num(r.fee)&&pkgConsult(id))await pkgUse(id,[{name:"OPD consultation",rate:0,qty:1}]);if(num(r.fee)>0&&(prt||[]).length)setTimeout(()=>receiptPrint(D.visits[vid]),400);if(refby){await addRef(id,refby,"OPD","",{clinic:refclinic,place:refplace,phone:refphone});const p0=P(id);if(!p0.refby||capName(p0.refby)===capName(refby))try{await mut("patients",id,d=>{d.refby=capName(refby);d.refclinic=d.refclinic||refclinic;d.refplace=d.refplace||refplace;d.refphone=d.refphone||refphone;if(!d.provider)d.provider="Doctor"})}catch(x){}}await closeFu(id);view="today";toast("Token "+tok+" given")}})}
const VIT=[{k:"wt",l:"Weight (kg)",t:"num"},{k:"ht",l:"Length / height (cm)",t:"num"},{k:"hc",l:"Head circumference (cm)",t:"num"},{k:"temp",l:"Temperature (°C)",t:"num"},{k:"hr",l:"Heart rate /min",t:"num"},{k:"rr",l:"Resp. rate /min",t:"num"},{k:"spo2",l:"SpO₂ %",t:"num"},{k:"bp",l:"BP"}];
const vitBad=r=>num(r.wt)>200?"Weight is in kg. Check the entry.":num(r.temp)&&(num(r.temp)<25||num(r.temp)>45)?"Temperature is in °C. Check the entry.":num(r.spo2)>100?"SpO₂ cannot be above 100.":"";
const clash=(p,rx0)=>{const rx=(rx0||[]).map(r=>({...r,drug:[r.drug,r.brand].filter(Boolean).join(" ")}));const w=String(p.allergy||"").toLowerCase().split(/[^a-z]+/).filter(x=>x.length>3&&!/^(allergy|allergic|none|known|rash|drug|with)$/.test(x));const all=w.join(" ");if(/cillin|clav/.test(all))w.push("cillin","clav");if(/\bce(f|ph)/.test(all))w.push("cef","ceph");if(/sul(f|ph)a/.test(all))w.push("sulf","sulph","trimox");return (rx||[]).map(x=>x.drug).filter(d=>w.some(a=>d.toLowerCase().includes(a)))};
function vitals(v){form({t:"Vitals, "+P(v.pid).name,v,f:VIT,save:async r=>vitBad(r)||void await mut("visits",v.id,d=>{Object.assign(d,r)})})}
/* ---- OPD 2: bilingual instructions, ICD-10 diagnosis, milestones, vaccine status ---- */
const ADVG={fever:["Fever","ಜ್ವರ"],ad:["Loose motions / vomiting","ಭೇದಿ / ವಾಂತಿ"],cold:["Cough / cold","ಕೆಮ್ಮು / ನೆಗಡಿ"],nb:["Newborn care","ನವಜಾತ ಶಿಶುವಿನ ಆರೈಕೆ"],food:["Feeding and nutrition","ಆಹಾರ ಮತ್ತು ಪೋಷಣೆ"],med:["Medicines","ಔಷಧಿಗಳು"],vax:["After vaccination","ಲಸಿಕೆಯ ನಂತರ"],dev:["Play and development","ಆಟ ಮತ್ತು ಬೆಳವಣಿಗೆ"],danger:["Come to the hospital at once if","ಈ ಲಕ್ಷಣಗಳು ಕಂಡರೆ ತಕ್ಷಣ ಆಸ್ಪತ್ರೆಗೆ ಬನ್ನಿ"]};
const ADV0=[
["fever","Give paracetamol only in the dose written, not sooner than every 6 hours.","ಪ್ಯಾರಸಿಟಮಾಲ್ ಅನ್ನು ಬರೆದ ಪ್ರಮಾಣದಲ್ಲಿ ಮಾತ್ರ ಕೊಡಿ; 6 ಗಂಟೆಗಳಿಗಿಂತ ಮುಂಚೆ ಮತ್ತೆ ಕೊಡಬೇಡಿ."],
["fever","If the fever is high, wipe the body with lukewarm water (not cold water).","ಜ್ವರ ಹೆಚ್ಚಾಗಿದ್ದರೆ ಉಗುರುಬೆಚ್ಚಗಿನ ನೀರಿನಿಂದ ಮೈ ಒರೆಸಿ (ತಣ್ಣೀರು ಬೇಡ)."],
["fever","Dress the child in light clothes; do not wrap in blankets.","ಮಗುವಿಗೆ ತೆಳುವಾದ ಬಟ್ಟೆ ಹಾಕಿ; ಕಂಬಳಿಯಲ್ಲಿ ಸುತ್ತಬೇಡಿ."],
["fever","Give plenty of fluids and do not stop feeding.","ಸಾಕಷ್ಟು ದ್ರವ ಆಹಾರ ಕೊಡಿ; ಆಹಾರ ನಿಲ್ಲಿಸಬೇಡಿ."],
["ad","Give ORS by spoon, in small sips, after every loose stool.","ಪ್ರತಿ ಬಾರಿ ಭೇದಿಯಾದ ನಂತರ ORS ದ್ರಾವಣವನ್ನು ಚಮಚದಿಂದ ಸ್ವಲ್ಪ ಸ್ವಲ್ಪವಾಗಿ ಕುಡಿಸಿ."],
["ad","Mix one ORS packet in 1 litre of boiled and cooled water; use it within 24 hours.","ಒಂದು ORS ಪ್ಯಾಕೆಟ್ ಅನ್ನು 1 ಲೀಟರ್ ಕುದಿಸಿ ಆರಿಸಿದ ನೀರಿನಲ್ಲಿ ಬೆರೆಸಿ; 24 ಗಂಟೆಯೊಳಗೆ ಬಳಸಿ."],
["ad","Give zinc once a day for 14 days, as written.","ಬರೆದಂತೆ ಜಿಂಕ್ ಅನ್ನು ದಿನಕ್ಕೆ ಒಮ್ಮೆ 14 ದಿನ ಕೊಡಿ."],
["ad","Continue breastfeeding and normal home food.","ಎದೆಹಾಲು ಮತ್ತು ಮನೆಯ ಸಾಮಾನ್ಯ ಆಹಾರವನ್ನು ಮುಂದುವರಿಸಿ."],
["ad","Wash hands with soap before feeding the child and after using the toilet.","ಮಗುವಿಗೆ ಊಟ ಮಾಡಿಸುವ ಮೊದಲು ಮತ್ತು ಶೌಚದ ನಂತರ ಸಾಬೂನಿನಿಂದ ಕೈ ತೊಳೆಯಿರಿ."],
["cold","Clean the nose with saline drops before feeds and sleep.","ಹಾಲುಣಿಸುವ ಮತ್ತು ಮಲಗಿಸುವ ಮೊದಲು ಸಲೈನ್ ಹನಿಗಳಿಂದ ಮೂಗು ಸ್ವಚ್ಛಗೊಳಿಸಿ."],
["cold","Give warm fluids; avoid cold drinks and ice cream.","ಬೆಚ್ಚಗಿನ ದ್ರವ ಕೊಡಿ; ತಣ್ಣನೆಯ ಪಾನೀಯ ಮತ್ತು ಐಸ್‌ಕ್ರೀಮ್ ಬೇಡ."],
["cold","Keep the child away from smoke, dust and mosquito coils.","ಮಗುವನ್ನು ಹೊಗೆ, ಧೂಳು ಮತ್ತು ಸೊಳ್ಳೆ ಬತ್ತಿಯ ಹೊಗೆಯಿಂದ ದೂರವಿಡಿ."],
["nb","Only breast milk for 6 months: no water, honey, gripe water or other milk.","6 ತಿಂಗಳವರೆಗೆ ಎದೆಹಾಲು ಮಾತ್ರ: ನೀರು, ಜೇನುತುಪ್ಪ, ಗ್ರೈಪ್ ವಾಟರ್ ಅಥವಾ ಬೇರೆ ಹಾಲು ಕೊಡಬೇಡಿ."],
["nb","Breastfeed 8 to 12 times in 24 hours, including at night.","24 ಗಂಟೆಯಲ್ಲಿ 8 ರಿಂದ 12 ಬಾರಿ, ರಾತ್ರಿಯೂ ಸೇರಿ, ಎದೆಹಾಲು ಕುಡಿಸಿ."],
["nb","Keep the baby warm; hold the baby skin to skin on the mother's chest (kangaroo care).","ಮಗುವನ್ನು ಬೆಚ್ಚಗಿಡಿ; ತಾಯಿಯ ಎದೆಗೆ ಚರ್ಮಕ್ಕೆ ಚರ್ಮ ತಾಗುವಂತೆ ಅಪ್ಪಿಕೊಳ್ಳಿ (ಕಾಂಗರೂ ಆರೈಕೆ)."],
["nb","Keep the cord clean and dry; do not apply anything on it.","ಹೊಕ್ಕುಳ ಬಳ್ಳಿಯನ್ನು ಸ್ವಚ್ಛವಾಗಿ, ಒಣಗಿರುವಂತೆ ಇಡಿ; ಅದರ ಮೇಲೆ ಏನನ್ನೂ ಹಚ್ಚಬೇಡಿ."],
["nb","Do not put oil or kajal in the eyes, ears or nose.","ಕಣ್ಣು, ಕಿವಿ, ಮೂಗಿಗೆ ಎಣ್ಣೆ ಅಥವಾ ಕಾಡಿಗೆ ಹಾಕಬೇಡಿ."],
["nb","Come back if the yellow colour spreads to the palms or soles.","ಹಳದಿ ಬಣ್ಣ ಅಂಗೈ ಅಥವಾ ಅಂಗಾಲಿನವರೆಗೆ ಹರಡಿದರೆ ಮತ್ತೆ ಬನ್ನಿ."],
["food","Start home-made complementary food at 6 months; continue breastfeeding up to 2 years.","6 ತಿಂಗಳಿಂದ ಮನೆಯಲ್ಲಿ ಮಾಡಿದ ಪೂರಕ ಆಹಾರ ಪ್ರಾರಂಭಿಸಿ; 2 ವರ್ಷದವರೆಗೆ ಎದೆಹಾಲು ಮುಂದುವರಿಸಿ."],
["food","Give thick, mashed food; add a little ghee or oil.","ಗಟ್ಟಿಯಾದ, ಕಿವುಚಿದ ಆಹಾರ ಕೊಡಿ; ಸ್ವಲ್ಪ ತುಪ್ಪ ಅಥವಾ ಎಣ್ಣೆ ಸೇರಿಸಿ."],
["food","Give fruit, vegetables, dal, egg and milk every day.","ಪ್ರತಿದಿನ ಹಣ್ಣು, ತರಕಾರಿ, ಬೇಳೆ, ಮೊಟ್ಟೆ ಮತ್ತು ಹಾಲು ಕೊಡಿ."],
["food","Avoid biscuits, chips, packet juice and bottle feeding.","ಬಿಸ್ಕತ್, ಚಿಪ್ಸ್, ಪ್ಯಾಕೆಟ್ ಜ್ಯೂಸ್ ಮತ್ತು ಬಾಟಲಿ ಹಾಲು ಬೇಡ."],
["med","Give the medicines exactly as written and complete the full course.","ಬರೆದಂತೆಯೇ ಔಷಧಿ ಕೊಡಿ ಮತ್ತು ಪೂರ್ತಿ ಅವಧಿ ಮುಗಿಸಿ."],
["med","Measure syrups with the measuring cup or syringe, not a kitchen spoon.","ಸಿರಪ್ ಅನ್ನು ಅಳತೆ ಕಪ್ ಅಥವಾ ಸಿರಿಂಜ್‌ನಿಂದ ಅಳೆಯಿರಿ; ಅಡುಗೆ ಚಮಚ ಬೇಡ."],
["med","Do not give any other medicine without the doctor's advice.","ವೈದ್ಯರ ಸಲಹೆ ಇಲ್ಲದೆ ಬೇರೆ ಯಾವ ಔಷಧಿಯನ್ನೂ ಕೊಡಬೇಡಿ."],
["med","Keep medicines out of children's reach.","ಔಷಧಿಗಳನ್ನು ಮಕ್ಕಳ ಕೈಗೆ ಸಿಗದಂತೆ ಇಡಿ."],
["vax","Mild fever and pain where the injection was given are common for 1–2 days.","ಲಸಿಕೆಯ ನಂತರ 1–2 ದಿನ ಸ್ವಲ್ಪ ಜ್ವರ ಮತ್ತು ಚುಚ್ಚಿದ ಜಾಗದಲ್ಲಿ ನೋವು ಸಾಮಾನ್ಯ."],
["vax","Do not rub or apply anything on the injection site.","ಚುಚ್ಚಿದ ಜಾಗವನ್ನು ಉಜ್ಜಬೇಡಿ, ಅದರ ಮೇಲೆ ಏನನ್ನೂ ಹಚ್ಚಬೇಡಿ."],
["vax","Keep the vaccination card safe and bring it on every visit.","ಲಸಿಕೆ ಕಾರ್ಡ್ ಜೋಪಾನವಾಗಿಟ್ಟು ಪ್ರತಿ ಭೇಟಿಗೂ ತನ್ನಿ."],
["dev","Talk, sing and read to your child every day.","ಪ್ರತಿದಿನ ಮಗುವಿನೊಂದಿಗೆ ಮಾತನಾಡಿ, ಹಾಡಿ, ಕಥೆ ಹೇಳಿ."],
["dev","Let the child play on the floor every day.","ಪ್ರತಿದಿನ ಮಗುವನ್ನು ನೆಲದ ಮೇಲೆ ಆಟವಾಡಲು ಬಿಡಿ."],
["dev","No mobile or TV below 2 years; keep it short for older children.","2 ವರ್ಷದೊಳಗಿನ ಮಕ್ಕಳಿಗೆ ಮೊಬೈಲ್, ಟಿವಿ ಬೇಡ; ದೊಡ್ಡ ಮಕ್ಕಳಿಗೂ ಕಡಿಮೆ ಸಮಯ ಮಾತ್ರ."],
["danger","Not able to drink or breastfeed, or vomits everything.","ಹಾಲು ಅಥವಾ ನೀರು ಕುಡಿಯದಿದ್ದರೆ, ಅಥವಾ ಕುಡಿದದ್ದೆಲ್ಲಾ ವಾಂತಿಯಾದರೆ."],
["danger","Fits (convulsions), or very drowsy and hard to wake.","ಫಿಟ್ಸ್ (ಸೆಳೆತ) ಬಂದರೆ, ಅಥವಾ ತುಂಬಾ ಮಂಕಾಗಿ ಎಬ್ಬಿಸಲು ಕಷ್ಟವಾದರೆ."],
["danger","Fast or difficult breathing, or the chest pulls in.","ಉಸಿರಾಟ ವೇಗವಾದರೆ ಅಥವಾ ಕಷ್ಟವಾದರೆ, ಅಥವಾ ಎದೆ ಒಳಗೆ ಎಳೆದುಕೊಂಡರೆ."],
["danger","Fever for more than 3 days.","ಜ್ವರ 3 ದಿನಕ್ಕಿಂತ ಹೆಚ್ಚು ಇದ್ದರೆ."],
["danger","Very little urine, sunken eyes, or blood in the stool.","ಮೂತ್ರ ತುಂಬಾ ಕಡಿಮೆಯಾದರೆ, ಕಣ್ಣು ಒಳಗೆ ಹೋದರೆ, ಅಥವಾ ಮಲದಲ್ಲಿ ರಕ್ತ ಕಂಡರೆ."]
].map(([g,en,kn])=>({g,en,kn}));
const advList=()=>Array.isArray(S.advlist)&&S.advlist.length?S.advlist:ADV0;
const advGroups=()=>{const L=advList(),o=[];for(const a of L){let x=o.find(y=>y[0]===a.g);if(!x)o.push(x=[a.g,[]]);x[1].push(a.en)}return o.map(([g,os])=>[(ADVG[g]?ADVG[g][0]:g),os,g])};
const advPick=sel=>{const L=advList(),S2=new Set(sel||[]),out=[];for(const a of L)if(S2.has(a.en)){let x=out.find(y=>y.g===a.g);if(!x)out.push(x={g:a.g,en:ADVG[a.g]?.[0]||a.g,kn:ADVG[a.g]?.[1]||a.g,it:[]});x.it.push(a)}return out};
/* prescription advice blocks */
function advHtml(v){const G=advPick(v.advsel),li=(x,k)=>x.it.map(a=>`<li>${esc(a[k])}</li>`).join("");
 const en=G.length||v.advice?`<div class="sec"><b class="t">Advice</b>${G.map(x=>`<div class="ag"><b>${esc(x.en)}${x.g==="danger"?":":""}</b><ul>${li(x,"en")}</ul></div>`).join("")}${v.advice?`<div class="pre">${esc(v.advice)}</div>`:""}</div>`:"";
 const kn=G.length||v.adviceKn?`<div class="sec kn"><b class="t">ಸಲಹೆ</b>${G.map(x=>`<div class="ag"><b>${esc(x.kn)}${x.g==="danger"?":":""}</b><ul>${li(x,"kn")}</ul></div>`).join("")}${v.adviceKn?`<div class="pre">${esc(v.adviceKn)}</div>`:""}</div>`:"";
 return en+kn}

/* ---- Development milestones up to 5 years ---- */
const MS=[[2,"2 months",["Calms when picked up or spoken to","Smiles when you talk to them","Coos, makes sounds other than crying","Holds head up when on tummy","Watches you as you move"]],
[4,"4 months",["Smiles on own to get attention","Chuckles or laughs","Holds head steady without support","Brings hands to mouth","Holds a toy put in the hand","Turns head towards your voice"]],
[6,"6 months",["Laughs aloud","Takes turns making sounds with you","Rolls from tummy to back","Reaches for and grabs a toy","Pushes up on straight arms when on tummy","Knows familiar people"]],
[9,"9 months",["Sits without support","Moves things from one hand to the other","Babbles (mama, baba)","Turns when name is called","Shy or clingy with strangers","Looks for a toy that is dropped"]],
[12,"12 months",["Pulls up to stand","Walks holding furniture","Picks up small things with thumb and finger","Waves bye-bye","Says mama or dada with meaning","Plays peek-a-boo"]],
[15,"15 months",["Takes a few steps alone","Says 1–2 words besides mama or dada","Points to ask for something","Follows a simple instruction with a gesture","Feeds self with fingers"]],
[18,"18 months",["Walks alone well","Scribbles","Tries to use a spoon","Says 3 or more words","Points to show you something","Follows a 1-step instruction without gestures"]],
[24,"2 years",["Runs","Kicks a ball","Walks up steps with help","Says 2-word phrases","Points to body parts when asked","Eats with a spoon"]],
[30,"2½ years",["Jumps with both feet","Turns book pages one at a time","Says about 50 words","Uses action words (eat, run)","Plays simple pretend games"]],
[36,"3 years",["Rides a tricycle","Climbs steps with alternate feet","Copies a circle","Speaks 3-word sentences","Says own name","Plays with other children","Dry by day (toilet trained)"]],
[48,"4 years",["Hops on one foot","Copies a cross (+)","Tells a short story","Speech understood by strangers","Plays cooperatively","Dresses with little help"]],
[60,"5 years",["Skips","Copies a triangle","Counts to 10","Names colours","Dresses without help","Follows rules in games"]]];
const msKey=(b,t)=>b[1]+": "+t;
const ageMo=p=>{const d=days(p);return d==null?null:d/30.44};
function msFor(p,v){const m=ageMo(p),last=MS.findIndex(b=>m!=null&&b[0]>m);const upto=m==null?MS.length:(last<0?MS.length:last+1);
 const bands=MS.slice(0,upto);const prev=new Set(all("visits").filter(x=>x.pid===v.pid&&x.id!==v.id).flatMap(x=>x.devms||[]));
 return {bands,due:bands.filter(b=>m!=null&&b[0]<=m+.5),prev,m}}
function msMiss(p,sel,v){const {due}=msFor(p,v),S2=new Set(sel||[]);return due.slice(-1).flatMap(b=>b[2].filter(t=>!S2.has(msKey(b,t))).map(t=>msKey(b,t)))}

function msSumH(p,sel,v){const {due,m}=msFor(p,v);if(m==null)return "<b>Development:</b> date of birth not recorded; tick the milestones the child does.";
 const miss=msMiss(p,sel,v),cur=due[due.length-1],tot=cur?cur[2].length:0;
 return `<b>Development for ${esc(age(p))}:</b> ${tot?`${tot-miss.length} of ${tot} milestones for ${cur[1]} ticked.`:"No milestones due yet."}${miss.length?` <span class="msm">Not yet ticked: ${esc(miss.map(x=>x.split(": ")[1]).join("; "))}</span>`:tot?" All seen.":""}`}
/* ---- Vaccine status ---- */
function vaxStatus(pid){const p=P(pid);if(!p.dob)return {st:"",txt:"Date of birth not recorded, so the vaccine status can't be worked out.",due:[]};
 const t=today(),left=vaxDue(pid).sort((a,b)=>a.due<b.due?-1:1),due=left.filter(x=>x.due<=t),next=left.find(x=>x.due>t);
 if(!(S.vaccines||[]).length)return {st:"",txt:"No vaccine schedule in Settings.",due:[]};
 return due.length?{st:"Due",txt:"Due or overdue: "+due.map(x=>x.n).join(", "),due:due.map(x=>x.n),next}:{st:"Up to date",txt:"Up to date as per the hospital's schedule"+(next?". Next: "+next.n+" on "+fd(next.due):""),due:[],next}}
const VXO=["","Up to date","Due – advised","Given today","Card not seen"];
const VXKN={"Up to date":"ಲಸಿಕೆಗಳು ಸರಿಯಾದ ಸಮಯಕ್ಕೆ ಆಗಿವೆ","Due – advised":"ಬಾಕಿ ಇರುವ ಲಸಿಕೆಗಳನ್ನು ಬೇಗ ಹಾಕಿಸಿ","Given today":"ಇಂದು ಲಸಿಕೆ ಹಾಕಲಾಗಿದೆ","Card not seen":"ಮುಂದಿನ ಭೇಟಿಗೆ ಲಸಿಕೆ ಕಾರ್ಡ್ ತನ್ನಿ"};

/* ---- ICD-10 diagnosis search ---- */
let ICD=null,icdP=null;
function icdLoad(){if(ICD)return Promise.resolve(ICD);if(icdP)return icdP;
 icdP=Promise.all(["icd10a.txt","icd10b.txt"].map(f=>fetch(f+"?v=1").then(r=>{if(!r.ok)throw 0;return r.text()}))).then(T=>{ICD=T.join("\n").split("\n").filter(Boolean).map(l=>{const i=l.indexOf("|");const c=l.slice(0,i),d=l.slice(i+1);return [c,d,(c+" "+d).toLowerCase()]});return ICD}).catch(()=>{icdP=null;return null});return icdP}
function icdFind(q,n=40){q=q.toLowerCase().trim();if(!ICD||q.length<2)return [];const w=q.split(/\s+/).filter(Boolean),code=/^[a-z]\d/.test(q),out=[];
 for(const r of ICD){if(code?r[0].toLowerCase().startsWith(q.replace(/\s/g,"")):w.every(x=>r[2].includes(x)))out.push(r);if(out.length>2000)break}
 const sc=r=>(code?0:(r[1].toLowerCase().startsWith(w[0])?0:1))+r[1].length/400+(r[0].length>5?0.3:0);return out.sort((a,b)=>sc(a)-sc(b)).slice(0,n)}
const icdTxt=r=>r[1]+" ("+r[0]+")";
function icdOn(d,keys){for(const k of keys){const i=d.querySelector(`[name="${k}"]`);if(!i)continue;const dl=document.createElement("datalist");dl.id="icd_"+k+"_"+nid();i.setAttribute("list",dl.id);i.after(dl);
  const old=[...new Set(all("visits").flatMap(x=>[x.dx,x.dx2]).concat(all("admissions").flatMap(a=>[a.dx,a.fdx])).filter(Boolean))];
  let tm;const run=()=>{const q=i.value.trim();if(q.length<2){dl.innerHTML="";return}const ql=q.toLowerCase(),mine=old.filter(x=>x.toLowerCase().includes(ql)).slice(0,8);
   icdLoad().then(()=>{const L=[...mine,...icdFind(q).map(icdTxt)].filter((x,j,a)=>a.indexOf(x)===j&&x!==q);dl.innerHTML=L.slice(0,45).map(x=>`<option value="${esc(x)}">`).join("")})};
  i.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(run,180)});i.addEventListener("focus",()=>icdLoad(),{once:true})}}
const lastDlg=()=>{const a=$("#dlgs").querySelectorAll("dialog");return a[a.length-1]};



/* Common medicines by generic name: type|generic|strength. Strengths are the usual Indian formulations; blank where they vary. */
const GEN=`SYP|Paracetamol|120 mg/5 mL
SYP|Paracetamol|125 mg/5 mL
SYP|Paracetamol|250 mg/5 mL
DROPS|Paracetamol|100 mg/mL
TAB|Paracetamol|500 mg
TAB|Paracetamol|650 mg
SUPP|Paracetamol|80 mg
SUPP|Paracetamol|170 mg
SYP|Ibuprofen|100 mg/5 mL
TAB|Ibuprofen|200 mg
TAB|Ibuprofen|400 mg
SUSP|Ibuprofen + Paracetamol|100 mg + 162.5 mg/5 mL
SUSP|Mefenamic acid|50 mg/5 mL
TAB|Mefenamic acid|250 mg
TAB|Mefenamic acid|500 mg
TAB|Diclofenac|50 mg
DRY SYP|Amoxicillin|125 mg/5 mL
DRY SYP|Amoxicillin|250 mg/5 mL
DROPS|Amoxicillin|100 mg/mL
CAP|Amoxicillin|250 mg
CAP|Amoxicillin|500 mg
DRY SYP|Amoxicillin + Clavulanic acid|228.5 mg/5 mL
DRY SYP|Amoxicillin + Clavulanic acid|457 mg/5 mL
DROPS|Amoxicillin + Clavulanic acid|80 mg + 11.4 mg/mL
TAB|Amoxicillin + Clavulanic acid|375 mg
TAB|Amoxicillin + Clavulanic acid|625 mg
SYP|Azithromycin|100 mg/5 mL
SYP|Azithromycin|200 mg/5 mL
TAB|Azithromycin|250 mg
TAB|Azithromycin|500 mg
DRY SYP|Cefixime|50 mg/5 mL
DRY SYP|Cefixime|100 mg/5 mL
DROPS|Cefixime|25 mg/mL
TAB|Cefixime|200 mg
DRY SYP|Cefpodoxime|50 mg/5 mL
DRY SYP|Cefpodoxime|100 mg/5 mL
TAB|Cefpodoxime|100 mg
TAB|Cefpodoxime|200 mg
DRY SYP|Cefuroxime axetil|125 mg/5 mL
TAB|Cefuroxime axetil|250 mg
TAB|Cefuroxime axetil|500 mg
DRY SYP|Cephalexin|125 mg/5 mL
DRY SYP|Cephalexin|250 mg/5 mL
CAP|Cephalexin|250 mg
CAP|Cephalexin|500 mg
DRY SYP|Cefadroxil|125 mg/5 mL
DRY SYP|Cefadroxil|250 mg/5 mL
TAB|Cefadroxil|500 mg
DRY SYP|Erythromycin|125 mg/5 mL
SUSP|Clarithromycin|125 mg/5 mL
SUSP|Clarithromycin|250 mg/5 mL
SUSP|Cotrimoxazole (Sulfamethoxazole + Trimethoprim)|200 mg + 40 mg/5 mL
TAB|Cotrimoxazole (Sulfamethoxazole + Trimethoprim)|400 mg + 80 mg
TAB|Cotrimoxazole (Sulfamethoxazole + Trimethoprim)|800 mg + 160 mg
SUSP|Metronidazole benzoate|200 mg/5 mL
TAB|Metronidazole|200 mg
TAB|Metronidazole|400 mg
SUSP|Ofloxacin|50 mg/5 mL
SUSP|Ofloxacin + Ornidazole|50 mg + 125 mg/5 mL
SUSP|Nitazoxanide|100 mg/5 mL
TAB|Nitazoxanide|500 mg
TAB|Ciprofloxacin|250 mg
TAB|Ciprofloxacin|500 mg
TAB|Levofloxacin|500 mg
CAP|Doxycycline|100 mg
SUSP|Linezolid|100 mg/5 mL
TAB|Linezolid|600 mg
SUSP|Fluconazole|50 mg/5 mL
TAB|Fluconazole|150 mg
SUSP|Nystatin|100000 IU/mL
OTHER|Clotrimazole mouth paint|1%
SUSP|Acyclovir|400 mg/5 mL
TAB|Acyclovir|200 mg
TAB|Acyclovir|400 mg
SYP|Oseltamivir|12 mg/mL
CAP|Oseltamivir|30 mg
CAP|Oseltamivir|45 mg
CAP|Oseltamivir|75 mg
TAB|Chloroquine|250 mg
TAB|Primaquine|7.5 mg
SYP|Salbutamol|2 mg/5 mL
NEB|Salbutamol|2.5 mg/2.5 mL
NEB|Levosalbutamol|0.31 mg/2.5 mL
NEB|Levosalbutamol|0.63 mg/2.5 mL
NEB|Ipratropium bromide|500 mcg/2 mL
NEB|Levosalbutamol + Ipratropium|1.25 mg + 500 mcg/2.5 mL
NEB|Budesonide|0.5 mg/2 mL
NEB|Budesonide|1 mg/2 mL
NEB|Hypertonic saline|3%
INHALER|Salbutamol|100 mcg/puff
INHALER|Levosalbutamol|50 mcg/puff
INHALER|Budesonide|100 mcg/puff
INHALER|Budesonide|200 mcg/puff
INHALER|Fluticasone|50 mcg/puff
INHALER|Fluticasone|125 mcg/puff
INHALER|Formoterol + Budesonide|6 mcg + 200 mcg/puff
SYP|Ambroxol|15 mg/5 mL
SYP|Ambroxol|30 mg/5 mL
DROPS|Ambroxol|7.5 mg/mL
SYP|Cetirizine|5 mg/5 mL
TAB|Cetirizine|10 mg
SYP|Levocetirizine|2.5 mg/5 mL
TAB|Levocetirizine|5 mg
SYP|Desloratadine|2.5 mg/5 mL
TAB|Desloratadine|5 mg
SYP|Fexofenadine|30 mg/5 mL
TAB|Fexofenadine|120 mg
TAB|Fexofenadine|180 mg
SYP|Chlorpheniramine maleate|2 mg/5 mL
SYP|Hydroxyzine|10 mg/5 mL
TAB|Hydroxyzine|10 mg
TAB|Hydroxyzine|25 mg
SYP|Cyproheptadine|2 mg/5 mL
GRANULES|Montelukast|4 mg
TAB|Montelukast (chewable)|4 mg
TAB|Montelukast (chewable)|5 mg
TAB|Montelukast|10 mg
SYP|Montelukast + Levocetirizine|4 mg + 2.5 mg/5 mL
TAB|Montelukast + Levocetirizine|5 mg + 2.5 mg
TAB|Montelukast + Levocetirizine|10 mg + 5 mg
SYP|Prednisolone|5 mg/5 mL
SYP|Prednisolone|15 mg/5 mL
TAB|Prednisolone|5 mg
TAB|Prednisolone|10 mg
TAB|Prednisolone|20 mg
TAB|Dexamethasone|0.5 mg
TAB|Dexamethasone|4 mg
NASAL DROPS|Sodium chloride (saline)|0.65%
SPRAY|Sodium chloride (saline) nasal|0.65%
NASAL DROPS|Xylometazoline (paediatric)|0.05%
NASAL DROPS|Oxymetazoline (paediatric)|0.025%
SPRAY|Fluticasone nasal|50 mcg/spray
SPRAY|Mometasone nasal|50 mcg/spray
SYP|Ondansetron|2 mg/5 mL
TAB|Ondansetron (mouth dissolving)|2 mg
TAB|Ondansetron (mouth dissolving)|4 mg
SUSP|Domperidone|5 mg/5 mL
DROPS|Domperidone|10 mg/mL
TAB|Domperidone|10 mg
SACHET|ORS (WHO low osmolarity)|for 1 litre
TAB|Zinc sulphate (dispersible)|10 mg
TAB|Zinc sulphate (dispersible)|20 mg
SYP|Zinc|20 mg/5 mL
SACHET|Racecadotril|10 mg
SACHET|Racecadotril|30 mg
SACHET|Saccharomyces boulardii|250 mg
CAP|Saccharomyces boulardii|250 mg
SACHET|Lactobacillus (probiotic)|
SYP|Lactulose|3.35 g/5 mL
POWDER|Polyethylene glycol 3350|
DROPS|Simethicone|40 mg/mL
SUSP|Sucralfate|1 g/10 mL
TAB|Pantoprazole|20 mg
TAB|Pantoprazole|40 mg
CAP|Omeprazole|20 mg
SUSP|Famotidine|40 mg/5 mL
TAB|Famotidine|20 mg
SUSP|Antacid (Aluminium + Magnesium hydroxide)|
SUSP|Albendazole|400 mg/10 mL
TAB|Albendazole|400 mg
SUSP|Mebendazole|100 mg/5 mL
TAB|Ivermectin|6 mg
DROPS|Vitamin D3 (Cholecalciferol)|400 IU/mL
SACHET|Vitamin D3 (Cholecalciferol)|60000 IU
DROPS|Multivitamin|
SYP|Multivitamin|
DROPS|Iron (elemental)|
SYP|Iron (Ferrous ascorbate)|
TAB|Ferrous ascorbate + Folic acid|100 mg + 1.5 mg
TAB|Iron + Folic acid (IFA)|
SYP|Calcium + Vitamin D3|
TAB|Calcium carbonate + Vitamin D3|500 mg + 250 IU
TAB|Folic acid|5 mg
SYP|Vitamin B complex|
SYP|Sodium valproate|200 mg/5 mL
TAB|Sodium valproate|200 mg
SYP|Levetiracetam|100 mg/mL
TAB|Levetiracetam|250 mg
TAB|Levetiracetam|500 mg
SYP|Phenobarbitone|20 mg/5 mL
TAB|Phenobarbitone|30 mg
SYP|Phenytoin|30 mg/5 mL
SYP|Carbamazepine|100 mg/5 mL
TAB|Clobazam|5 mg
TAB|Clobazam|10 mg
SPRAY|Midazolam nasal|
OINT|Mupirocin|2%
CREAM|Fusidic acid|2%
CREAM|Clotrimazole|1%
CREAM|Permethrin|5%
LOTION|Permethrin|1%
LOTION|Calamine|
CREAM|Hydrocortisone|1%
CREAM|Mometasone|0.1%
OINT|Silver sulfadiazine|1%
CREAM|Zinc oxide (nappy rash)|
CREAM|Emollient (moisturiser)|
GEL|Choline salicylate + Lignocaine (oral)|
GEL|Lignocaine|2%
EYE DROPS|Moxifloxacin|0.5%
EYE DROPS|Tobramycin|0.3%
EYE DROPS|Ciprofloxacin|0.3%
EYE DROPS|Chloramphenicol|0.5%
EYE DROPS|Carboxymethylcellulose (lubricant)|0.5%
EAR DROPS|Ciprofloxacin|0.3%
EAR DROPS|Wax softener|
TAB|Metformin|500 mg
TAB|Labetalol|100 mg
TAB|Nifedipine (retard)|10 mg
TAB|Nifedipine (retard)|20 mg
TAB|Methyldopa|250 mg
TAB|Aspirin|75 mg
TAB|Misoprostol|200 mcg
TAB|Tranexamic acid|500 mg
CAP|Progesterone (micronised)|200 mg
TAB|Doxylamine + Pyridoxine|10 mg + 10 mg
TAB|Calcium carbonate|500 mg`.split("\n").map(l=>{const [type,drug,strength]=l.split("|");return {type,brand:"",drug,strength:strength||""}});

/* ---- Medicine rows: type, brand, generic, strength ---- */
const MTYPES=["","TAB","CAP","SYP","SUSP","DRY SYP","DROPS","SACHET","GRANULES","INJ","NEB","INHALER","ROTACAP","SPRAY","NASAL DROPS","EYE DROPS","EAR DROPS","OINT","CREAM","GEL","LOTION","POWDER","SUPP","SOAP","OTHER"];
const typeOf=s=>{const t=String(s||"").toUpperCase().trim();for(const x of [...MTYPES].filter(Boolean).sort((a,b)=>b.length-a.length))if(t.startsWith(x+" "))return x;
 const w=t.toLowerCase();return /syrup|syp\b/.test(w)?"SYP":/suspension/.test(w)?"SUSP":/drops?\b/.test(w)?"DROPS":/tablet|tab\b/.test(w)?"TAB":/capsule|cap\b/.test(w)?"CAP":/respule|nebul/.test(w)?"NEB":/inhaler/.test(w)?"INHALER":/injection|inj\b|vial|amp/.test(w)?"INJ":/ointment|oint\b/.test(w)?"OINT":/cream/.test(w)?"CREAM":/gel\b/.test(w)?"GEL":/lotion/.test(w)?"LOTION":/sachet/.test(w)?"SACHET":/spray/.test(w)?"SPRAY":""};
const stripT=(n,t)=>t&&String(n).toUpperCase().startsWith(t+" ")?String(n).slice(t.length).trim():String(n);
const routeT=t=>({NEB:"Neb",INHALER:"Inhaled",ROTACAP:"Inhaled",INJ:"",OINT:"Topical",CREAM:"Topical",GEL:"Topical",LOTION:"Topical",POWDER:"Topical",SOAP:"Topical",SPRAY:"Nasal","NASAL DROPS":"Nasal","EYE DROPS":"Eye","EAR DROPS":"Ear",SUPP:"PR","IV FLUID":"IV",INJ:"",OTHER:""}[t]??(t?"Oral":""));
const rxName=r=>[r.type,r.brand||r.drug,r.strength].filter(Boolean).join(" ");
const rxLine=r=>[rxName(r),r.dose,r.freq,r.route,r.dur].filter(Boolean).join(" · ");
/* one entry per distinct medicine: from Settings list, earlier prescriptions, stock and the built-in list */
function medMaster(){const m=new Map(),add=r=>{if(!r||!(r.drug||r.brand))return;const o={type:r.type||"",brand:r.brand||"",drug:r.drug||"",strength:r.strength||""};const k=medLabel(o);if(!m.has(k))m.set(k,o)};
 stockMeds().forEach(add);(S.meds||[]).forEach(add);[...all("visits")].sort((a,b)=>a.date<b.date?1:-1).forEach(x=>(x.rx||[]).forEach(add));tpls().forEach(t=>(t.rx||[]).forEach(add));
 GEN.forEach(add);return m}
const medLabel=o=>o.brand?[o.type,o.brand].filter(Boolean).join(" ")+" — "+[o.drug,o.strength].filter(Boolean).join(" "):[o.type,o.drug,o.strength].filter(Boolean).join(" ");
let MEDM=new Map();
function medPick(pid,val){const o=MEDM.get(val)||(()=>{const t=typeOf(val);return {type:t,drug:stripT(val,t),brand:"",strength:""}})();
 const old=rxOf(pid,o);return {...o,route:routeT(o.type),...(old?{dose:old.dose,freq:old.freq,dur:old.dur,route:old.route||routeT(o.type)}:{})}}

/* ---- Consultation workspace: tabs, quick-pick chips, groups ---- */
const CMP0=["Fever","Cough","Cold / running nose","Nose block","Breathing difficulty","Fast breathing","Wheeze","Vomiting","Loose stools","Abdominal pain","Not feeding well","Poor weight gain","Poor appetite","Rash","Itching","Ear pain","Ear discharge","Sore throat","Headache","Fits / convulsions","Lethargy","Excessive crying","Yellow skin (jaundice)","Constipation","Blood in stool","Burning while passing urine","Red eyes / eye discharge","Swelling","Joint pain","Bed wetting","Worms","Mouth ulcers","Teething","Delayed speech","Delayed walking","Behaviour concern","Pallor","Dog bite","Injury / fall","Routine check-up","Vaccination visit","Newborn check-up","Follow-up visit"];
const HX0=["Born at term, normal delivery","Born by LSCS","Born preterm","NICU stay after birth","Immunised as per age","Development normal so far","Similar episodes before","Sick contact at home","No known drug allergy","Exclusively breastfed","On top feeds / formula","Family history of asthma or allergy","Recently treated elsewhere"];
const EX0=["Active and playful","Afebrile","Febrile","No pallor, icterus, cyanosis or oedema","Pallor present","Icterus present","Throat congested","Tonsils enlarged","Ear: TM congested","Chest clear","Bilateral wheeze","Crepitations","Subcostal retractions","No dehydration","Some dehydration","Severe dehydration","Abdomen soft, non-tender","Liver palpable","Spleen palpable","CVS: S1 S2 normal, no murmur","CNS: no focal deficit","Anterior fontanelle normal","Rash present","Well nourished","Undernourished"];
const MED0=["SYP Paracetamol","DROPS Paracetamol","SYP Ibuprofen","SYP Ibuprofen + Paracetamol","SUPP Paracetamol","SYP Amoxicillin","DROPS Amoxicillin","SYP Amoxicillin + Clavulanic acid","DROPS Amoxicillin + Clavulanic acid","SYP Azithromycin","SYP Cefixime","DROPS Cefixime","SYP Cefpodoxime","SYP Cefuroxime","SYP Cephalexin","SYP Cotrimoxazole","SYP Metronidazole","SYP Ofloxacin","SYP Albendazole","TAB Albendazole","SYP Cetirizine","SYP Levocetirizine","DROPS Cetirizine","SYP Montelukast + Levocetirizine","GRANULES Montelukast","SYP Ambroxol","SYP Salbutamol","NEB Salbutamol respules","NEB Budesonide respules","NEB Levosalbutamol respules","NEB Ipratropium respules","INHALER Salbutamol","INHALER Budesonide","SYP Prednisolone","TAB Prednisolone","TAB Dexamethasone","SYP Ondansetron","TAB Ondansetron (mouth dissolving)","SYP Domperidone","SACHET ORS","TAB Zinc dispersible","SYP Zinc","SACHET Probiotic","SYP Lactulose","DROPS Simethicone","SYP Ranitidine","SYP Iron","DROPS Iron","DROPS Vitamin D3","DROPS Multivitamin","SYP Calcium","NASAL DROPS Saline","SPRAY Saline nasal","NASAL DROPS Xylometazoline (paediatric)","EYE DROPS Moxifloxacin","EYE DROPS Tobramycin","EAR DROPS Ciprofloxacin","OINT Mupirocin","OINT Fusidic acid","CREAM Clotrimazole","CREAM Permethrin 5%","LOTION Calamine","CREAM Emollient","GEL Choline salicylate (oral)","SYP Valproate","SYP Levetiracetam","SPRAY Midazolam (nasal)","SYP Phenobarbitone","SYP Carbamazepine"];
const FREQ0=["Once a day","Twice a day","Three times a day","Four times a day","Every 6 hours if fever","Every 8 hours","At bedtime","Morning","Once a week","When needed (SOS)","Before food","After food"];
const DUR0=["1 day","2 days","3 days","5 days","7 days","10 days","14 days","1 month","3 months","Continue"];
const routeOf=n=>{const t=String(n).toUpperCase();return /^NEB/.test(t)?"Neb":/^INHALER/.test(t)?"Inhaled":/^(OINT|CREAM|LOTION|GEL)/.test(t)?"Topical":/^EYE/.test(t)?"Eye":/^EAR/.test(t)?"Ear":/^(SPRAY|NASAL)|NASAL$/.test(t)?"Nasal":/^SUPP/.test(t)?"PR":/^INJ/.test(t)?"":"Oral"};
const pgs=k=>(S.pgroups&&S.pgroups[k])||{};
async function pgSave(k,name,items){if(!isAdmin())return "Only the administrator can save groups.";const g={...(S.pgroups||{})};g[k]={...(g[k]||{}),[name]:items};const n={...S,pgroups:g};await db.doc("settings/main").set(n);S=n;toast("Group "+name+" saved")}
const often=(k,lim)=>{const c={};for(const x of all("visits"))for(const l of String(x[k]||"").split("\n").map(s=>s.trim()).filter(Boolean)){const b=l.split(" – ")[0];c[b]=(c[b]||0)+1}return Object.entries(c).sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,lim)};
function pkH(k,label,items,hint){items=[...new Set(items.filter(Boolean))];return `<div class="pk" data-pk="${k}"><div class="pkbar"><b>${label}</b><input class="pkq" placeholder="Search${hint?"":" or type and press Enter"}" autocomplete="off"><button type="button" class="b" data-pg="show">Display group</button><button type="button" class="b" data-pg="save">Save as group</button><button type="button" class="b pkx" data-pg="clear">Clear</button></div><div class="pkg" hidden></div><div class="chips">${items.map(x=>`<button type="button" class="chip" data-c="${esc(x)}">${esc(x)}</button>`).join("")}</div>${hint?`<small>${hint}</small>`:""}</div>`}
const rxBar=`<div class="pk rxbar" data-pk="rx"><div class="pkbar"><b>Medicine</b><input class="rxq" list="dl_drugs" placeholder="Search brand or generic name and press Enter" autocomplete="off"><button type="button" class="b" data-rx="prev">Previous Rx</button><button type="button" class="b" data-pg="show">Display group</button><button type="button" class="b" data-pg="save">Save as group</button><button type="button" class="b pkx" data-rx="clear">Remove all medicines</button></div><div class="pkg" hidden></div><small>Picking a medicine fills type, brand, generic name and strength. If this child had it before, the last dose is kept; otherwise a weight-based dose is suggested (enter weight under Vitals). Check every dose. Add your brands in Settings → Medicine list.</small></div>`;
function sumH(p,v){const vs=all("visits").filter(x=>x.pid===v.pid&&x.id!==v.id&&x.st==="done").sort((a,b)=>a.date<b.date?1:-1),ad=all("admissions").filter(a=>a.pid===v.pid);
 const card=x=>`<div class="pv"><div class="pvh"><b>${esc(fd(x.date))}</b><span>${[x.wt&&x.wt+" kg",x.doctor].filter(Boolean).map(esc).join(" · ")}</span>${x.rx?.length?`<button type="button" class="b" data-f="cp:${x.id}">Copy this Rx</button>`:""}</div>${x.complaint?`<div><small>Complaints</small> ${esc(String(x.complaint).replace(/\n/g,", "))}</div>`:""}${x.dx?`<div><small>Diagnosis</small> ${esc([x.dx,x.dx2].filter(Boolean).join("; "))}</div>`:""}${x.rx?.length?`<div><small>Rx</small> ${x.rx.map(r=>esc(rxLine(r))).join("<br>")}</div>`:""}</div>`;
 return `<div class="sumh"><div>${meta(p)}</div>${p.refby?`<small>Referred by ${esc(p.refby)}</small>`:""}${ad.length?`<div><small>Admitted ${ad.length} time${ad.length>1?"s":""}, last ${esc(fd(ad.sort((a,b)=>a.date<b.date?1:-1)[0].date))}</small></div>`:""}
 ${vs.length?vs.slice(0,3).map(card).join("")+(vs.length>3?`<details class="pvm"><summary>Load previous appointments (${vs.length-3} more)</summary>${vs.slice(3).map(card).join("")}</details>`:""):`<p class="empty">No earlier consultations. This is the first visit.</p>`}</div>`}
function rxAdd(d,row){const f=RX,box=d.querySelector('[data-rows="rx"] .rb');box.insertAdjacentHTML("beforeend",rowH(f,row));const n=box.lastElementChild;n.querySelector('[data-k="dose"]').select();d.querySelector("form").dispatchEvent(new Event("input",{bubbles:true}))}
const rxNow=d=>[...d.querySelectorAll('[data-rows="rx"] .rw')].map(w=>Object.fromEntries([...w.querySelectorAll("[data-k]")].map(i=>[i.dataset.k,i.value.trim()]))).filter(x=>x.drug||x.brand);
function rxOf(pid,o){const L=all("visits").filter(x=>x.pid===pid&&x.rx?.length).sort((a,b)=>a.date<b.date?1:-1),lc=x=>String(x||"").toLowerCase(),same=y=>o.brand?lc(y.brand)===lc(o.brand):lc(y.drug)===lc(o.drug)&&lc(y.type)===lc(o.type);for(const x of L){const r=x.rx.find(same);if(r)return r}return null}
function wirePk(d,v){const fm=d.querySelector("form");
 const tgt=k=>fm.elements[k],isChk=k=>k==="advsel",
  items=k=>isChk(k)?[...fm.querySelectorAll(`[name="${k}"]:checked`)].map(i=>i.value):String(tgt(k).value).split("\n").map(s=>s.trim()).filter(Boolean),
  has=(k,c)=>isChk(k)?!!fm.querySelector(`[name="${k}"][value="${CSS.escape(c)}"]:checked`):items(k).some(l=>l===c||l.startsWith(c+" ")),
  setL=(k,L)=>{tgt(k).value=L.join("\n");tgt(k).dispatchEvent(new Event("input",{bubbles:true}))},
  tog=(k,c,on)=>{if(isChk(k)){const i=fm.querySelector(`[name="${k}"][value="${CSS.escape(c)}"]`);if(i){i.checked=on??!i.checked;i.dispatchEvent(new Event("input",{bubbles:true}))}return}const L=items(k),j=L.findIndex(l=>l===c||l.startsWith(c+" "));if(j>=0&&on!==true)L.splice(j,1);else if(j<0)L.push(c);setL(k,L)},
  mark=k=>{const P2=d.querySelector(`.pk[data-pk="${k}"]`);if(!P2||k==="rx")return;P2.querySelectorAll(".chip[data-c]").forEach(b=>b.classList.toggle("on",has(k,b.dataset.c)));const n=items(k).length;const s=d.querySelector(`#sel_${k}`);if(s)s.textContent=n?n+" selected":""},
  markAll=()=>d.querySelectorAll(".pk[data-pk]").forEach(x=>mark(x.dataset.pk));
 d.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;const P2=b.closest(".pk");if(!P2)return;const k=P2.dataset.pk;
  if(b.dataset.c!=null){tog(k,b.dataset.c);mark(k);return}
  if(b.dataset.g!=null){const G=pgs(k)[b.dataset.g]||[];if(k==="rx")G.forEach(r=>rxAdd(d,r));else{G.forEach(c=>tog(k,c,true));mark(k)}toast("Group "+b.dataset.g+" added");return}
  if(b.dataset.rx==="clear"){d.querySelector('[data-rows="rx"] .rb').innerHTML="";fm.dispatchEvent(new Event("input",{bubbles:true}));return}
  if(b.dataset.rx==="prev"){const x=all("visits").filter(y=>y.pid===v.pid&&y.id!==v.id&&y.rx?.length).sort((a,c)=>a.date<c.date?1:-1)[0];if(!x){toast("No earlier prescription for this child.");return}x.rx.forEach(r=>rxAdd(d,r));toast("Copied Rx of "+fd(x.date));return}
  const pg=b.dataset.pg;if(!pg)return;const box=P2.querySelector(".pkg");
  if(pg==="show"){const G=Object.keys(pgs(k));box.innerHTML=G.length?G.map(n=>`<button type="button" class="chip grp" data-g="${esc(n)}">${esc(n)} <small>(${pgs(k)[n].length})</small></button>`).join(""):`<small>No groups yet. Pick items, then tap Save as group.</small>`;box.hidden=!box.hidden;return}
  if(pg==="clear"){if(isChk(k))fm.querySelectorAll(`[name="${k}"]:checked`).forEach(i=>i.checked=false);else setL(k,[]);mark(k);return}
  if(pg==="save"){const L=k==="rx"?rxNow(d):items(k);if(!L.length){toast("Pick something first.");return}form({t:"Save as group",ok:"Save",f:[{k:"n",l:"Group name",req:1,w:1,ph:"e.g. Viral fever, Bronchiolitis"},{t:"html",k:"i",h:`<small>${L.length} item${L.length>1?"s":""} will be saved${k==="rx"?" with their doses as typed":""}.</small>`}],save:async x=>pgSave(k,x.n.trim(),L)})}});
 d.addEventListener("keydown",e=>{const q=e.target;if(e.key==="Enter"&&q.tagName==="INPUT"&&!q.matches(".pkq,.rxq")){e.preventDefault();const I=[...d.querySelectorAll("input:not([type=hidden]):not([type=checkbox]),select,textarea")].filter(x=>x.offsetParent),j=I.indexOf(q);if(I[j+1])I[j+1].focus();return}
  if(e.key!=="Enter"||!q.matches(".pkq,.rxq"))return;e.preventDefault();const val=q.value.trim();if(!val)return;const P2=q.closest(".pk"),k=P2.dataset.pk;
  if(k==="rx"){medStkToast(val);rxAdd(d,medPick(v.pid,val));q.value="";return}
  const ch=[...P2.querySelectorAll(".chip[data-c]")].find(b=>!b.hidden);if(isChk(k)){if(ch){tog(k,ch.dataset.c,true);mark(k)}}else{tog(k,ch&&ch.dataset.c.toLowerCase().includes(val.toLowerCase())&&ch.dataset.c.toLowerCase().startsWith(val.toLowerCase())?ch.dataset.c:val,true);mark(k)}
  q.value="";P2.querySelectorAll(".chip[data-c]").forEach(b=>b.hidden=false)});
 d.addEventListener("input",e=>{const q=e.target;if(q.matches(".pkq")){const t=q.value.toLowerCase().trim();q.closest(".pk").querySelectorAll(".chip[data-c]").forEach(b=>b.hidden=t&&!b.dataset.c.toLowerCase().includes(t))}
  else if(q.matches(".rxq")&&MEDM.has(q.value)){medStkToast(q.value);rxAdd(d,medPick(v.pid,q.value));q.value=""}
  else if(q.name&&d.querySelector(`.pk[data-pk="${q.name}"]`))mark(q.name)});
 d.addEventListener("change",e=>{if(e.target.name==="advsel")mark("advsel");const t=e.target;if(t.dataset.k==="type"){const r=t.closest(".rw").querySelector('[data-k="route"]');if(r&&!r.value)r.value=routeT(t.value)}if(t.dataset.k==="brand"&&t.value){const o=[...MEDM.values()].find(x=>x.brand.toLowerCase()===t.value.toLowerCase()),w=t.closest(".rw");if(o)for(const k of ["type","drug","strength"]){const i=w.querySelector(`[data-k="${k}"]`);if(i&&!i.value)i.value=o[k]}}});
 markAll()}
function consult(v){drugList();const p=P(v.pid),prevN=all("visits").filter(x=>x.pid===v.pid&&x.id!==v.id&&x.st==="done").length,w=wtNow(v.pid);let ok="",pr=false;
 const M=msFor(p,v),vs=vaxStatus(v.pid),dxOften=often("dx",24),T=[["sum","Summary"],["sym","Symptoms / History"],["vit","Vitals / Observation"],["inv","Investigation"],["dx","Diagnosis"],["rx","Rx"],["dev","Development / Vaccines"],["adv","Advice"]];
 const go=(d,k)=>d._show&&d._show(k);
 form({t:"Consultation · "+p.name,cls:"cons",tabs:T,tab0:v._tab||(prevN?"sum":"sym"),v,ok:"Save",
  top:`<button type="button" class="b" data-f="tuse">Template</button><button type="button" class="b" data-f="save">Save</button><button type="button" class="b p" data-f="sp">Save &amp; Print</button>`,
  ch:(r,d)=>{const e=d.querySelector("#msum");if(e)e.innerHTML=msSumH(p,r.devms,v);doseHints(d,num(r.wt)||w,p)},
  x:`${isAdmin()?`<button type="button" class="b" data-f="tsave">Save as template</button>`:""}<button type="button" class="b" data-f="calc">Dose calculator</button>`,
  act:(a,r,d,shut)=>{if(a==="save"||a==="sp"){pr=a==="sp";d.querySelector("form").requestSubmit();return}
   if(a.startsWith("cp:")){const x=D.visits[a.slice(3)];(x?.rx||[]).forEach(y=>rxAdd(d,y));go(d,"rx");toast("Rx of "+fd(x.date)+" copied. Check doses for today's weight.");return}
   if(a==="calc")return calc(num(r.wt)||w);if(a==="tuse"){const TP=tpls();if(!TP.length){toast("No templates yet. Fill a consultation and tap Save as template.");return}form({t:"Use a template",ok:"Use",f:[{k:"n",l:"Template",t:"select",o:TP.map(x=>x.n),w:1},{t:"html",k:"i",h:"<small>Fills diagnosis (if empty), medicines, tests, instructions and advice. Check doses for this child's weight before saving.</small>"}],save:async x=>{const t=TP.find(y=>y.n===x.n);shut();setTimeout(()=>consult({...v,...r,_tab:"rx",_had:v._had||v.tests||[],dx:r.dx||t.dx,dx2:r.dx2||t.dx2||"",advsel:[...new Set([...(r.advsel||[]),...(t.advsel||[])])],rx:[...(r.rx||[]),...t.rx],advice:r.advice||t.advice,adviceKn:r.adviceKn||t.adviceKn,tests:[...new Set([...(r.tests||[]),...(t.tests||[])])]}),30)}});return}
   if(a==="tsave")form({t:"Save as template",ok:"Save",f:[{k:"n",l:"Template name",req:1,w:1,ph:"e.g. Viral fever, AGE with some dehydration",d:r.dx||""},{t:"html",k:"i",h:"<small>Saves the diagnosis, medicines, tests, ticked instructions and advice now on the form. Doses are saved as typed.</small>"}],save:async x=>saveTemplate(x.n.trim(),r)})},
  f:[{t:"html",k:"al",sec:"all",h:allergy(p)},
   {t:"html",k:"sm",sec:"sum",h:sumH(p,v)},
   {t:"html",k:"pkc",sec:"sym",h:pkH("complaint","Complaints / symptoms",[...often("complaint",30),...CMP0])},{k:"complaint",sec:"sym",l:"Complaints (one per line; add duration, e.g. Fever – 3 days)",t:"area",w:1},
   {t:"html",k:"pkh",sec:"sym",h:pkH("hist","History",[...often("hist",15),...HX0])},{k:"hist",sec:"sym",l:"History",t:"area",w:1},
   ...VIT.map(f=>({...f,sec:"vit"})),{t:"html",k:"gr",sec:"vit",h:(()=>{const W=lastWt(v.pid);return `<details class="gbox"><summary>Growth: ${W.length?"last weight "+W[W.length-1][1]+" kg on "+esc(fd(String(W[W.length-1][0]).slice(0,10))):"no earlier weight"}</summary>${growth(W,p)}</details>`})()},
   {t:"html",k:"pke",sec:"vit",h:pkH("exam","Examination findings",[...often("exam",20),...EX0])},{k:"exam",sec:"vit",l:"Examination",t:"area",w:1},
   {k:"tests",sec:"inv",t:"checks",cls:"chipck",l:"Investigations (tap to order)",o:S.tests.map(t=>t.n),d:[]},
   {t:"html",k:"pkd",sec:"dx",h:pkH("dx","Frequently used diagnoses",dxOften,"Or type below: the box searches all ICD-10 codes.")},{k:"dx",sec:"dx",l:"Diagnosis (ICD-10)",w:1,icd:1,ph:"Type a disease name or ICD-10 code, e.g. bronchiolitis or J21"},{k:"dx2",sec:"dx",l:"Other diagnoses (ICD-10)",w:1,icd:1},
   {t:"html",k:"rxb",sec:"rx",h:rxBar},{...RX,sec:"rx",add:"Add blank line"},
   {t:"html",k:"msum",sec:"dev",h:`<div class="devh" id="msum">${msSumH(p,v.devms||[...M.prev],v)}</div>`},
   {k:"devms",sec:"dev",t:"checks",l:"Milestones achieved (tick what the child does)",hint:"Ticks from earlier visits are kept. Milestones up to 5 years, based on common milestone charts; use your own assessment.",groups:M.bands.map(b=>[b[1]+(M.m!=null&&b[0]>M.m+.5?" (coming next)":""),b[2].map(t=>[msKey(b,t),t])]),open:[Math.max(0,M.due.length-1)],d:[...M.prev]},
   {k:"devst",sec:"dev",l:"Development",t:"select",o:["","Age appropriate","Concern – see notes","Not assessed"]},{k:"devnote",sec:"dev",l:"Development notes"},
   {t:"html",k:"vxi",sec:"dev",h:`<div class="devh ${vs.st==="Due"?"vxdue":vs.st?"vxok":""}"><b>Vaccines:</b> ${esc(vs.txt)}</div>`},
   {k:"vaxst",sec:"dev",l:"Vaccine status (printed)",t:"select",o:VXO,d:vs.st==="Due"?"Due – advised":vs.st},
   {t:"html",k:"pka",sec:"adv",h:pkH("advsel","General advice (prints in English and Kannada)",advList().map(a=>a.en),"Tap to select. <span id=\"sel_advsel\"></span> Edit the list in Settings.")},
   {k:"advsel",sec:"adv",t:"checks",cls:"hidec",l:"",o:advList().map(a=>a.en),d:[]},
   {k:"advice",sec:"adv",l:"Extra advice (English)",t:"area",w:1},{k:"adviceKn",sec:"adv",l:"ಹೆಚ್ಚಿನ ಸಲಹೆ – extra advice in Kannada",t:"area",w:1},{k:"review",sec:"adv",l:"Review on",t:"date"},{k:"outc",sec:"adv",l:"Outcome",t:"select",o:["Sent home","Admit","Referred","Refused admission"]}],
  save:async r=>{const b=vitBad(r);if(b)return b;r.devmiss=r.devms.length?msMiss(p,r.devms,v):[];if(!r.devst&&r.devms.length)r.devst=r.devmiss.length?"Concern – see notes":"Age appropriate";const c=clash(p,r.rx);if(c.length&&ok!==c.join()){ok=c.join();return "Allergy recorded: "+p.allergy+". You have entered "+c.join(", ")+". Tap again only if you are sure."}{const dg=doseGuard(r.rx,num(r.wt)||num(wtNow(v.pid)),days(p),p.ga);if(dg.stop)return dg.stop;if(dg.why)r.doseWhy=dg.why}
   const had=v._had||v.tests||[];await mut("visits",v.id,d=>{Object.assign(d,r,{st:"done",doneAt:nowT()})});for(const n of r.tests)if(!had.includes(n))await order(v.pid,n,v.id);
   if(r.review)await addFu(v.pid,"Review",r.review,"Booked at OPD");if(pr)setTimeout(()=>rxPrint(D.visits[v.id]),450);if(r.outc==="Admit"&&!admOf(v.pid))setTimeout(()=>admit(v.pid,{dx:r.dx,wt:r.wt}),pr?1500:40);else toast("Consultation saved")}});
 wirePk(lastDlg(),v)}

const order=(id,n,vid="")=>put("labs",{pid:id,test:n,st:"ordered",date:today(),time:nowT(),price:S.tests.find(t=>t.n===n)?.p||0,vid});
function admit(id,x={}){const p=P(id);if(admOf(id)){toast(p.name+" is already admitted");return}
  const w=x.ward||((days(p)??99)<=28?"NICU":"General ward"),free=WARDS.flatMap(W=>beds(W).filter(b=>!occ(W,b)).map(b=>{const st=bedSt(W,b);return [W+"|"+b,W+", bed "+b+(st&&st.st==="clean"?" (being cleaned)":st&&st.st==="resv"?" (reserved)":st&&st.st==="block"?" (not in use)":""),st?1:0]})).sort((a,b)=>a[2]-b[2]).map(x=>[x[0],x[1]]);
  if(!free.length){toast("No free beds. Add beds in Settings.");return}
  form({t:"Admit "+p.name,ok:"Admit",v:x,f:[{k:"ip",l:"IP number",d:nextIp(),req:1},{k:"wb",l:"Bed",t:"select",o:free,d:x.bed?w+"|"+x.bed:(free.find(f=>f[0].startsWith(w)&&!/\(/.test(f[1]))||free.find(f=>f[0].startsWith(w))||free[0])[0]},{k:"date",l:"Admission date",t:"date",d:today(),req:1},{k:"time",l:"Time",t:"time",d:nowT()},{k:"dx",l:"Diagnosis at admission (ICD-10)",w:1,req:1,icd:1},{k:"doctor",l:"Doctor",t:"select",o:S.doctors},{k:"wt",l:"Weight (kg)",t:"num",d:wtNow(id)||""},{k:"from",l:"Came from",t:"select",o:["OPD","Emergency","Referred in","Born here"]},{k:"refby",l:"Referring doctor (if referred)",d:all("referrals").some(r=>r.pid===id&&!r.aid&&r.date>=addD(today(),-30))?(P(id).refby||""):"",list:all("refs").map(x=>x.name),ph:"New names are added"},{k:"scheme",l:"Payment",t:"select",o:["Self-pay","Ayushman Bharat – Arogya Karnataka","Private insurance","Other scheme"]},{k:"adv",l:"Advance ₹",t:"num"},{k:"advM",l:"Advance paid by",t:"select",o:payM}],
   save:async r=>{const [W,b]=r.wb.split("|");if(occ(W,b))return "Bed "+b+" was just taken. Choose another.";{const st=bedSt(W,b);if(st&&st.st==="clean"&&hkAdmOk!==r.wb){hkAdmOk=r.wb;return "Bed "+b+" is still marked as being cleaned. Press Admit again to admit anyway, or choose another bed."}}if(r.date>today())return "Admission date is in the future.";if(all("admissions").some(a=>a.ip===r.ip))return r.ip+" is already used.";if(num(r.wt)>200)return "Weight is in kg.";
    const {wb,wt,adv,advM,refby,...k}=r;const aid=await put("admissions",{...k,pid:id,ward:W,bed:b,advs:num(adv)?[{amt:num(adv),mode:advM,date:today()}]:[],chart:num(wt)?[{id:nid(),at:r.date+" "+(r.time||"00:00"),wt,note:"Admission weight"}]:[],out:""});if(refby)await addRef(id,refby,"Admission",aid);view="pt";pid=id;tab="ward";toast(p.name+" admitted, bed "+b)}})}
const CH=[{k:"temp",l:"Temp °C"},{k:"hr",l:"HR"},{k:"rr",l:"RR"},{k:"spo2",l:"SpO₂"},{k:"sup",l:"Support"},{k:"o2",l:"O₂ L/min"},{k:"fio2",l:"FiO₂ %"},{k:"retr",l:"Retractions"},{k:"col",l:"Colour"},{k:"crt",l:"CRT s"},{k:"avpu",l:"AVPU"},{k:"pews",l:"PEWS"},{k:"wt",l:"Wt kg"},{k:"feed",l:"Feed mL"},{k:"iv",l:"IV mL"},{k:"urine",l:"Urine mL"},{k:"stool",l:"Stool"},{k:"glu",l:"Glucose"},{k:"bil",l:"Bilirubin"},{k:"note",l:"Note"}];
const flags=(c,nb)=>[num(c.temp)&&(nb?(num(c.temp)<36.5||num(c.temp)>37.5):num(c.temp)>=38)?"temp":"",num(c.spo2)&&num(c.spo2)<(nb?90:92)?"spo2":"",num(c.glu)&&num(c.glu)<(nb?45:60)?"glu":""].filter(Boolean);
function chart(a,c={}){const p=P(a.pid);form({t:"Chart entry, "+p.name,v:{...c,d:c.at?.slice(0,10),h:c.at?.slice(11)},f:[{k:"d",l:"Date",t:"date",d:today(),req:1},{k:"h",l:"Time",t:"time",d:nowT(),req:1},{k:"temp",l:"Temperature (°C)",t:"num"},{k:"hr",l:"Heart rate /min",t:"num"},{k:"rr",l:"Resp. rate /min",t:"num"},{k:"spo2",l:"SpO₂ %",t:"num"},{k:"sup",l:"Breathing support",t:"select",o:["","Room air","Nasal prongs O₂","HFNC","CPAP","Ventilator"]},{k:"o2",l:"O₂ flow (L/min)",t:"num"},{k:"fio2",l:"FiO₂ % (HFNC / CPAP / ventilator)",t:"num"},{k:"retr",l:"Chest retractions",t:"select",o:PRETR},{k:"col",l:"Skin colour",t:"select",o:PCOL},{k:"crt",l:"CRT (seconds)",t:"num"},{k:"avpu",l:"Alertness (AVPU)",t:"select",o:PAVPU},{k:"neb",l:"Continuous nebulisation",t:"select",o:["","Yes"]},{k:"pov",l:"Persistent vomiting after surgery",t:"select",o:["","Yes"]},{t:"html",k:"pewsl",w:1,h:""},{k:"wt",l:"Weight (kg)",t:"num",ph:"e.g. 1.845"},{k:"feed",l:"Feed given (mL)",t:"num"},{k:"iv",l:"IV fluid given (mL)",t:"num",hint:"Volume since the last entry"},{k:"urine",l:"Urine (mL)",t:"num"},{k:"stool",l:"Stool (times)",t:"num"},{k:"glu",l:"Blood glucose (mg/dL)",t:"num"},{k:"bil",l:"Bilirubin (mg/dL)",t:"num"},{k:"note",l:"Note",t:"area",w:1}],
  ch:(r,d)=>pewsLive(r,d,a),save:async r=>{const b=vitBad(r);if(b)return b;const pw=wtNow(a.pid);if(num(r.wt)&&pw&&!chart.ok&&Math.abs(num(r.wt)-pw)/pw>.15){chart.ok=1;return "Weight was "+pw+" kg before. Check it, then save again."}chart.ok=0;const {d,h,...k}=r,at=d+" "+h;if(at>today()+" "+nowT())return "Time is in the future.";if(!Object.values(k).some(Boolean))return "Enter at least one reading.";if(pewsOn(a)&&(k.hr||k.rr||k.avpu||k.retr||k.col))k.pews=pewsCalc(k,p).tot;
   await mut("admissions",a.id,x=>{x.chart=(x.chart||[]).filter(y=>y.id!==c.id);x.chart.push({...k,id:c.id||nid(),at,by:op});x.chart.sort((m,n)=>m.at<n.at?-1:1)});toast("Chart saved");pewsAfter(a.id)}})}
function balance(a){const p=P(a.pid),now=Date.now(),T=s=>{const [d,h]=s.split(" ");const x=parse(d);const [H,M]=(h||"0:0").split(":");x.setHours(+H,+M);return +x},c=(a.chart||[]).filter(x=>now-T(x.at)<=864e5),io=c.filter(x=>num(x.feed)||num(x.iv)||num(x.urine));
  if(!io.length)return null;const s=k=>r2(c.reduce((t,x)=>t+num(x[k]),0)),first=Math.max(now-864e5,T(a.date+" "+(a.time||"00:00"))),h=(now-first)/36e5;let w=wtNow(a.pid),bw=num(p.bw),nb=(days(p)??99)<=28,ub=nb&&bw&&w<bw;if(ub)w=bw;
  return {inn:s("feed")+s("iv"),urine:s("urine"),h,w,ub}}
/* ---- IPD: ward medicines list (injections, IV fluids) ---- */
const GEN_IPD=`INJ|Paracetamol|150 mg/mL
IV FLUID|Paracetamol infusion|10 mg/mL
INJ|Diclofenac|25 mg/mL
INJ|Amoxicillin + Clavulanic acid|300 mg
INJ|Amoxicillin + Clavulanic acid|600 mg
INJ|Amoxicillin + Clavulanic acid|1.2 g
IV FLUID|Metronidazole infusion|500 mg/100 mL
INJ|Artesunate|60 mg
INJ|Ceftriaxone|250 mg
INJ|Ceftriaxone|500 mg
INJ|Ceftriaxone|1 g
INJ|Cefotaxime|250 mg
INJ|Cefotaxime|500 mg
INJ|Cefotaxime|1 g
INJ|Ceftazidime|250 mg
INJ|Ceftazidime|1 g
INJ|Cefoperazone + Sulbactam|1 g
INJ|Cefoperazone + Sulbactam|1.5 g
INJ|Ampicillin|250 mg
INJ|Ampicillin|500 mg
INJ|Cloxacillin|250 mg
INJ|Cloxacillin|500 mg
INJ|Gentamicin|10 mg/mL
INJ|Gentamicin|40 mg/mL
INJ|Amikacin|100 mg/2 mL
INJ|Amikacin|500 mg/2 mL
INJ|Piperacillin + Tazobactam|1.125 g
INJ|Piperacillin + Tazobactam|2.25 g
INJ|Piperacillin + Tazobactam|4.5 g
INJ|Meropenem|250 mg
INJ|Meropenem|500 mg
INJ|Meropenem|1 g
INJ|Vancomycin|500 mg
INJ|Vancomycin|1 g
INJ|Colistin|1 million IU
INJ|Acyclovir|250 mg
INJ|Fluconazole infusion|2 mg/mL
INJ|Pantoprazole|40 mg
INJ|Ranitidine|25 mg/mL
INJ|Ondansetron|2 mg/mL
INJ|Dexamethasone|4 mg/mL
INJ|Hydrocortisone|100 mg
INJ|Methylprednisolone|40 mg
INJ|Methylprednisolone|125 mg
INJ|Methylprednisolone|500 mg
INJ|Adrenaline|1 mg/mL
INJ|Atropine|0.6 mg/mL
INJ|Phenobarbitone|200 mg/mL
INJ|Phenytoin|50 mg/mL
INJ|Levetiracetam|500 mg/5 mL
INJ|Sodium valproate|100 mg/mL
INJ|Midazolam|1 mg/mL
INJ|Midazolam|5 mg/mL
INJ|Diazepam|5 mg/mL
INJ|Calcium gluconate|10%
INJ|Vitamin K1 (Phytomenadione)|1 mg/0.5 mL
INJ|Vitamin K1 (Phytomenadione)|10 mg/mL
INJ|Furosemide|10 mg/mL
INJ|Aminophylline|25 mg/mL
INJ|Magnesium sulphate|50%
INJ|Potassium chloride|15%
INJ|Sodium bicarbonate|7.5%
INJ|Dextrose|25%
INJ|Dopamine|40 mg/mL
INJ|Dobutamine|12.5 mg/mL
INJ|Noradrenaline|2 mg/mL
INJ|Caffeine citrate|20 mg/mL
INJ|Insulin regular|100 IU/mL
INJ|Tranexamic acid|500 mg/5 mL
INJ|Oxytocin|5 IU/mL
INJ|Albumin|20%
INJ|Iron sucrose|20 mg/mL
IV FLUID|Sodium chloride (Normal saline)|0.9%
IV FLUID|Ringer lactate|
IV FLUID|Dextrose|5%
IV FLUID|Dextrose|10%
IV FLUID|Dextrose + Sodium chloride (DNS)|5% + 0.9%
IV FLUID|Dextrose + Sodium chloride (N/2)|5% + 0.45%
IV FLUID|Dextrose + Sodium chloride (N/5)|5% + 0.18%
IV FLUID|Multiple electrolytes + Dextrose (paediatric maintenance)|
OTHER|Packed red cells|
OTHER|Fresh frozen plasma|
OTHER|Platelets|
OTHER|Oxygen|`.split("\n").map(l=>{const [type,drug,strength]=l.split("|");return {type,brand:"",drug,strength:strength||""}});
const FQT={"Once a day (OD)":["08:00"],"Twice a day (BD)":["08:00","20:00"],"Three times a day (TDS)":["06:00","14:00","22:00"],"Four times a day (QID)":["00:00","06:00","12:00","18:00"],"Every 4 hours":["02:00","06:00","10:00","14:00","18:00","22:00"],"Every 6 hours":["00:00","06:00","12:00","18:00"],"Every 8 hours":["06:00","14:00","22:00"],"Every 12 hours":["08:00","20:00"],"At bedtime (HS)":["21:00"],"Morning only":["08:00"],"Evening only":["18:00"],"Morning and night":["08:00","20:00"],"Alternate days":["08:00"],"Once a week":["08:00"]};
const IPFQ=()=>RX.c.find(c=>c.k==="freq").o;
const hm=t=>{const [h,m]=String(t).trim().split(/[:.]/);if(h===""||isNaN(+h)||+h>23||(m&&isNaN(+m)))return null;return String(+h).padStart(2,"0")+":"+String(+(m||0)).padStart(2,"0")};
const timesOf=m=>m.times?String(m.times).split(/[\s,;]+/).filter(Boolean).map(hm).filter(Boolean).sort():(FQT[m.freq]||[]);
const nowS=()=>today()+" "+nowT();
const tsd=s=>new Date(String(s).replace(" ","T"));
function slots(m,day){const st=(m.start||"").slice(0,16);if(m.freq==="Once only (stat)")return st.slice(0,10)===day?[st]:[];
 const T=timesOf(m);if(!T.length)return [];const d0=st.slice(0,10);if(day<d0)return [];
 if(m.freq==="Alternate days"&&diff(d0,day)%2)return [];if(m.freq==="Once a week"&&diff(d0,day)%7)return [];
 return T.map(t=>day+" "+t).filter(s=>s>=st&&(!m.stop||s<m.stop))}
const isPRN=m=>!timesOf(m).length&&m.freq!=="Once only (stat)";
const gOf=(a,m,s)=>(a.given||[]).find(g=>g.oid===m.id&&g.slot===s);
function slotSt(a,m,s){const g=gOf(a,m,s);if(g)return g.st==="Given"?"ok":"no";const late=(Date.now()-tsd(s))/6e4;return late>60?"late":late>-60?"due":"up"}
const medTxt=m=>[rxName(m),m.dose,m.route,m.freq,m.rate&&m.rate+" mL/h"].filter(Boolean).join(" · ");
const activeOn=(m,day)=>(m.start||"").slice(0,10)<=day&&(!m.stop||m.stop.slice(0,10)>=day);
const overdue=a=>{const t=today(),y=addD(t,-1);return (a.meds||[]).flatMap(m=>[...slots(m,y),...slots(m,t)].filter(s=>slotSt(a,m,s)==="late"))};
let IPDM=new Map();
function ipdMeds(a){const m=new Map(),add=r=>{if(!r||!(r.drug||r.brand))return;const o={type:r.type||"",brand:r.brand||"",drug:r.drug||"",strength:r.strength||""};const k=medLabel(o);if(!m.has(k))m.set(k,o)};
 stockMeds().forEach(add);all("admissions").flatMap(x=>x.meds||[]).forEach(add);(S.meds||[]).forEach(add);GEN_IPD.forEach(add);GEN.forEach(add);IPDM=m;
 let dl=document.getElementById("dl_ipd");if(!dl){dl=document.createElement("datalist");dl.id="dl_ipd";document.body.append(dl)}medStkBuild();dl.innerHTML=[...m.keys()].slice(0,2500).map(medOpt).join("")}

/* ---- IPD workspace ---- */
let IPDW=null;
const shortN=n=>String(n||"").replace(/^dr\.?\s*/i,"Dr ").split(" ").slice(0,2).join(" ");
const dnorm=n=>String(n||"").toLowerCase().replace(/^dr\.?\s*/,"").replace(/[^a-z]/g,"");
const IPT=[["sum","Summary"],["adm","Admission"],["notes","Doctor notes"],["mar","Medicine chart"],["vit","Vitals & I/O"],["nurse","Nursing"],["cons","Consents"],["dis","Discharge"]];
function ipdOpen(aid,tab){const a=D.admissions[aid];if(!a)return;if(IPDW&&IPDW.el.isConnected)IPDW.el.remove();
 const d=document.createElement("dialog");d.className="cons ipdw";d.innerHTML=`<form method="dialog" onsubmit="return false"><header><h2 class="sp" id="ipdh"></h2><button type="button" class="b" data-a="ipdx">Close</button></header><nav class="ctabs">${IPT.map(([k,l])=>`<button type="button" class="b" data-a="itab" data-id="${k}">${l}</button>`).join("")}</nav><div class="fs ipdb" id="ipdb"></div></form>`;
 $("#dlgs").append(d);d.addEventListener("cancel",e=>{e.preventDefault();A.ipdx()});IPDW={aid,tab:tab||"sum",day:today(),el:d};d.showModal();ipdDraw()}
function ipdDraw(){if(!IPDW||!IPDW.el.isConnected){IPDW=null;return}const a=D.admissions[IPDW.aid];if(!a){IPDW.el.remove();IPDW=null;return}const p=P(a.pid),b=IPDW.el;
 b.querySelector("#ipdh").innerHTML=`${esc(p.name)} <small>${esc(a.ip||"")} · ${esc(a.ward)}, bed ${esc(a.bed)} · ${a.out?"Discharged "+esc(fd(a.out)):"Day "+(diff(a.date,today())+1)}</small>`;
 b.querySelectorAll("[data-a=itab]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.id===IPDW.tab));
 const body=b.querySelector("#ipdb"),sc=body.scrollTop;body.innerHTML=(p.allergy?`<div class="al1">Allergy: ${esc(p.allergy)}</div>`:"")+({sum:ipSum,adm:ipAdm,notes:ipNotes,mar:ipMar,vit:ipVit,nurse:ipNurse,cons:ipCons,dis:ipDis}[IPDW.tab])(a,p);body.scrollTop=sc}

function ipSum(a,p){return critCard(p)+pewsCard(a,p)+flCard(a,p)+biliCard(p,a)+ipSum0(a,p)}
function ipSum0(a,p){const od=overdue(a),act=(a.meds||[]).filter(m=>!m.stop),c=a.chart||[],lv=c.length?c.reduce((x,y)=>x.at>y.at?x:y):null,ln=(a.notes||[]).reduce((x,y)=>!x||y.at>x.at?y:x,null),bl=a.out?null:balance(a),adv=(a.advs||[]).reduce((s,x)=>s+x.amt,0);
 return `<div class="ipg"><div class="pv"><div class="pvh"><b>${esc(a.fdx||a.dx)}</b></div><div>${meta(p)}</div><div><small>Admitted</small> ${esc(fd(a.date))} ${esc(a.time||"")} · ${esc(a.doctor||"")}${a.refby?` · referred by ${esc(a.refby)}`:""}</div><div><small>Payment</small> ${esc(a.scheme||"")}${adv?` · advance ${inr(adv)}`:""}</div>${(a.advs||[]).length?`<div class="s">${a.advs.map((x,i)=>`${esc(fd(x.date))} ${inr(x.amt)} ${esc(x.mode)} <button type="button" class="b sm" data-a="advr" data-id="${esc(a.id+"|"+i)}">Receipt</button>`).join(" · ")}</div>`:""}
  ${a.out?`<div class="row">${btn("p_dis","Print discharge summary",a.id,"p")}${btn("iwa","Discharge summary on WhatsApp",a.id+"|dis")}${btn("bill2","Make final bill",a.id)}${btn("tpa1",claimOf(a.id)?"Claim: "+esc(claimOf(a.id).st):"TPA / cashless",a.id)}${btn("icase","Print case sheet",a.id)}${btn("iwa","Case sheet on WhatsApp",a.id+"|case")}${btn("refl","Letter to referring doctor",a.id)}</div>`:`<div class="row">${btn("move","Shift ward / bed",a.id)}${btn("adv","Take advance",a.id)}${btn("svc1","Add service",a.pid)}${btn("ipkg",a.pkg?"Package: "+esc(a.pkg.name):"Package",a.id)}${btn("tpa1",openClaim(a.id)?"Claim: "+esc(openClaim(a.id).st):"TPA / cashless",a.id)}${btn("bill2","Interim bill",a.id)}${btn("lsBill","Lab & services bill",a.id)}${btn("icase","Print case sheet",a.id)}${btn("itab","Discharge",  "dis","o")}</div>`}</div>${eqCard(a)}
  ${(()=>{const vd=vitDue(a);return vd?`<div class="${vd.cls==="r"?"warn":"devh"}">${esc(vd.txt)} (every ${num(a.mon)} h) ${btn("chart","Add vitals",a.id)}</div>`:a.out?"":`<div class="devh">No vitals schedule set. ${btn("imon","Set vitals schedule",a.id)}</div>`})()}${!a.out&&!(a.consents||[]).some(c=>c.type==="adm")?`<div class="warn">Admission consent not signed. ${btn("itab","Consents","cons","p")}</div>`:""}${!a.out&&!a.assess?`<div class="devh">Admission assessment not written. ${btn("itab","Admission","adm")}</div>`:""}${od.length?`<div class="warn">${od.length} dose${od.length>1?"s":""} overdue by more than an hour. ${btn("itab","Open medicine chart","mar","p")}</div>`:""}
  <div class="pv"><div class="pvh"><b>Latest vitals</b>${btn("chart","Add chart entry",a.id)}</div>${lv?`<div>${esc(fd(lv.at.slice(0,10)))} ${esc(lv.at.slice(11))}: ${CH.filter(k=>lv[k.k]&&k.k!=="note").map(k=>k.l+" "+esc(lv[k.k])).join(" · ")}</div>`:"<div class='s'>None charted yet.</div>"}
  ${bl?`<div><small>Last ${bl.h>=24?24:Math.round(bl.h)} h</small> in ${r2(bl.inn)} mL${bl.w?" ("+r2(bl.inn/bl.w)+" mL/kg)":""} · urine ${r2(bl.urine)} mL${bl.w&&bl.h>=6?" ("+r2(bl.urine/bl.w/Math.min(24,bl.h))+" mL/kg/h)":""}</div>`:""}</div>
  ${fplanNow(a)?fplanCard(a,fplanNow(a),true):a.out?"":`<div class="pv"><div class="pvh"><b>Feeding and fluid plan</b>${btn("ifp","Set plan",a.id)}</div><div class="s">No plan yet.</div></div>`}${chargesCard(a)}<div class="pv"><div class="pvh"><b>Current medicines</b>${btn("itab","Medicine chart","mar")}</div>${act.length?act.map(m=>`<div>${esc(medTxt(m))}</div>`).join(""):"<div class='s'>No medicines ordered.</div>"}</div>
  <div class="pv"><div class="pvh"><b>Last doctor note</b>${btn("itab","All notes","notes")}</div>${ln?`<div><small>${esc(fd(ln.at.slice(0,10)))} ${esc(ln.at.slice(11))} · ${esc(ln.by||"")}</small></div>${ln.ass?`<div><b>${esc(ln.ass)}</b></div>`:""}${ln.plan?`<div class="pre">${esc(ln.plan)}</div>`:""}`:"<div class='s'>No notes yet.</div>"}</div>
  ${a.out?"":caseChk(a)}</div>`}

function ipNotes(a){const N=[...(a.notes||[])].sort((x,y)=>x.at<y.at?1:-1),PR=[...(a.procs||[])].sort((x,y)=>x.at<y.at?1:-1);
 return `<div class="row">${a.out?"":btn("inote","Add round note",a.id,"p")+btn("iproc","Add procedure",a.id)}</div>
 ${PR.length?`<div class="pv"><div class="pvh"><b>Procedures</b></div>${PR.map(x=>`<div><b>${esc(x.name)}</b> · ${esc(fd(x.at.slice(0,10)))} ${esc(x.at.slice(11))}${x.by?" · "+esc(x.by):""}${x.note?` <span class="s">– ${esc(x.note)}</span>`:""} ${a.out?"":btn("iproc","Edit",a.id+"|"+x.id)}</div>`).join("")}</div>`:""}
 ${(a.moves||[]).length?`<div class="pv"><div class="pvh"><b>Ward history</b></div>${wardHist(a).map(w=>`<div>${esc(w)}</div>`).join("")}</div>`:""}${N.length?N.map(n=>`<div class="pv"><div class="pvh"><b>${esc(fd(n.at.slice(0,10)))} ${esc(n.at.slice(11))}</b><span>${esc(n.by||"")}</span>${a.out?"":btn("inote","Edit",a.id+"|"+n.id)}</div>${n.find?`<div><small>Findings</small><div class="pre">${esc(n.find)}</div></div>`:""}${n.ass?`<div><small>Assessment</small><div class="pre">${esc(n.ass)}</div></div>`:""}${n.plan?`<div><small>Plan and orders</small><div class="pre">${esc(n.plan)}</div></div>`:""}</div>`).join(""):"<p class='empty'>No round notes yet.</p>"}`}

function ipMar(a){const day=IPDW.day,t=today(),M=(a.meds||[]).filter(m=>activeOn(m,day)),off=(a.meds||[]).filter(m=>!activeOn(m,day));
 const chip=(m,s)=>{const g=gOf(a,m,s),st=slotSt(a,m,s);return `<button type="button" class="slot ${st}" data-a="igive" data-id="${esc(a.id+"|"+m.id+"|"+s)}" title="${esc(g?(g.st+" at "+g.at.slice(11)+(g.by?" by "+g.by:"")+(g.note?" – "+g.note:"")):"Tap to record")}">${s.slice(11)}${g?`<small>${g.st==="Given"?"✓ "+esc(g.at.slice(11)):esc(g.st.replace("Not given – ",""))}${g.by?" · "+esc(shortN(g.by)):""}</small>`:st==="late"?"<small>overdue</small>":st==="due"?"<small>due now</small>":""}</button>`};
 const row=m=>{const S2=slots(m,day),prn=(a.given||[]).filter(g=>g.oid===m.id&&!S2.includes(g.slot)&&g.at.slice(0,10)===day);
  return `<div class="mar"><div class="mm"><b>${esc(rxName(m))}</b>${can("clinical")&&m.brand&&m.drug?` <span class="s">${esc(m.drug)}</span>`:""}<div>${esc([m.dose,m.route,m.freq,m.rate&&m.rate+" mL/h"].filter(Boolean).join(" · "))}</div>${m.note?`<div class="s">${esc(m.note)}</div>`:""}<div class="s">From ${esc(fd(m.start.slice(0,10)))} ${esc(m.start.slice(11,16))}${m.stop?" to "+esc(fd(m.stop.slice(0,10)))+" "+esc(m.stop.slice(11,16)):""} · ${esc(m.by||"")}</div>
   ${a.out||m.stop?"":`<div class="row">${btn("imed","Edit",a.id+"|"+m.id)}${btn("istop","Stop",a.id+"|"+m.id,"x")}</div>`}</div>
   <div class="ms">${S2.map(s=>chip(m,s)).join("")}${prn.map(g=>`<button type="button" class="slot ${g.st==="Given"?"ok":"no"}" data-a="igive" data-id="${esc(a.id+"|"+m.id+"|"+g.slot)}">${esc(g.at.slice(11))}<small>${g.st==="Given"?"✓ given":esc(g.st.replace("Not given – ",""))}${g.by?" · "+esc(shortN(g.by)):""}</small></button>`).join("")}
   ${(isPRN(m)||m.freq==="Continuous")&&!a.out&&day===t&&!m.stop?`<button type="button" class="b" data-a="igive" data-id="${esc(a.id+"|"+m.id+"|now")}">${m.freq==="Continuous"?"Record bottle / rate":"Record a dose"}</button>`:""}${!S2.length&&!prn.length&&!isPRN(m)&&m.freq!=="Continuous"?"<span class='s'>No doses this day.</span>":""}</div></div>`};
 return `<div class="row mard"><button type="button" class="b" data-a="iday" data-id="-1">‹ Previous day</button><b class="sp" style="text-align:center">${esc(fd(day))}${day===t?" (today)":""}</b>${day!==t?`<button type="button" class="b" data-a="iday" data-id="0">Today</button>`:""}<button type="button" class="b" data-a="iday" data-id="1" ${day>=t?"disabled":""}>Next day ›</button></div>
  ${indentsCard(a)}<div class="row">${a.out?"":btn("imed","Add medicine",a.id,"p")+btn("iind","Send to pharmacy",a.id)+btn("idisp","Order disposables",a.id)+(retAvail(a).length?btn("iret","Return unused",a.id):"")}<small class="sp">Tap a time to record it as given or not given. Green: given. Amber: due within the hour. Red: overdue.</small></div>
  ${M.length?M.map(row).join(""):"<p class='empty'>No medicines on this day.</p>"}
  ${off.length?`<details class="pvm"><summary>Stopped or not yet started (${off.length})</summary>${off.map(m=>`<div class="pv"><b>${esc(rxName(m))}</b> <span class="s">${esc(medTxt(m))}${m.stop?" · stopped "+esc(fd(m.stop.slice(0,10)))+" "+esc(m.stop.slice(11,16)):""}</span></div>`).join("")}</details>`:""}`}

function trend(c,k,lab,lo,hi){const P2=c.filter(x=>x[k]!==""&&x[k]!=null&&!isNaN(num(x[k]))).slice(-40);if(P2.length<2)return "";const v=P2.map(x=>num(x[k])),mn=Math.min(...v,lo??Infinity),mx=Math.max(...v,hi??-Infinity),W=320,H=70,sx=i=>6+i*(W-12)/(P2.length-1),sy=y=>H-6-(y-mn)/((mx-mn)||1)*(H-14);
 return `<div class="tr"><div class="s"><b>${lab}</b> ${esc(String(v[v.length-1]))} <small>(${r2(Math.min(...v))}–${r2(Math.max(...v))})</small></div><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><polyline fill="none" stroke="currentColor" stroke-width="2" points="${v.map((y,i)=>sx(i)+","+sy(y)).join(" ")}"/>${v.map((y,i)=>`<circle cx="${sx(i)}" cy="${sy(y)}" r="2.5"/>`).join("")}</svg></div>`}
function ipVit(a,p){const nb=(days(p)??99)<=28,c=[...(a.chart||[])].sort((x,y)=>x.at<y.at?-1:1),cols=CH.filter(k=>c.some(x=>x[k.k])),io={};
 for(const x of c){const d=x.at.slice(0,10),o=io[d]||(io[d]={feed:0,iv:0,urine:0,stool:0});for(const k of ["feed","iv","urine","stool"])o[k]+=num(x[k])}
 const days2=Object.keys(io).sort().reverse().slice(0,7);
 return `<div class="row">${a.out?"":btn("chart","Add chart entry",a.id,"p")}</div>
 <div class="trs">${trend(c,"temp","Temp °C")}${trend(c,"hr","Heart rate")}${trend(c,"rr","Resp. rate")}${trend(c,"spo2","SpO₂ %")}${trend(c,"wt","Weight kg")}${trend(c,"glu","Glucose")}</div>
 ${days2.length?`<h3>Intake and output by day</h3><div class="scroll"><table><tr><th>Date</th><th>Feed mL</th><th>IV mL</th><th>Total in</th><th>Urine mL</th><th>Stool</th><th>In – urine</th></tr>${days2.map(d=>{const o=io[d],t=o.feed+o.iv;return `<tr><td>${esc(fd(d))}</td><td>${r2(o.feed)}</td><td>${r2(o.iv)}</td><td><b>${r2(t)}</b></td><td>${r2(o.urine)}</td><td>${r2(o.stool)}</td><td>${r2(t-o.urine)}</td></tr>`}).join("")}</table></div><small>Days run midnight to midnight. Totals count only volumes charted here.</small>`:""}
 ${c.length?`<h3>Chart entries</h3><div class="scroll"><table><tr><th>Time</th>${cols.map(k=>`<th>${k.l}</th>`).join("")}<th></th></tr>${[...c].reverse().slice(0,120).map(x=>{const f=flags(x,nb);return `<tr><td>${esc(fd(x.at.slice(0,10)).replace(/ \d{4}$/,""))} ${esc(x.at.slice(11))}</td>${cols.map(k=>`<td>${k.k==="pews"&&x.pews!=null?pewsTag(x.pews):PLAB[k.k]&&x[k.k]?esc((PLAB[k.k].find(o=>o[0]===x[k.k])||["",x[k.k]])[1]):f.includes(k.k)?`<span class="tag r">${esc(x[k.k])}</span>`:esc(x[k.k])}</td>`).join("")}<td>${a.out?"":`<button class="b" data-a="ched" data-id="${esc(a.id)}|${esc(x.id)}">Edit</button>`}</td></tr>`}).join("")}</table></div>`:"<p class='empty'>No chart entries yet.</p>"}`}

function ipDis(a,p){if(a.out)return `<div class="pv"><b>Discharged ${esc(fd(a.out))}${a.otime?" "+esc(a.otime):""}, ${esc(a.outc||"")}</b><div>${esc(a.fdx||"")}</div><div class="row">${btn("p_dis","Print discharge summary",a.id,"p")}${btn("iwa","Discharge summary on WhatsApp",a.id+"|dis")}${btn("bill2","Make final bill",a.id)}${btn("tpa1",claimOf(a.id)?"Claim: "+esc(claimOf(a.id).st):"TPA / cashless",a.id)}${btn("icase","Print case sheet",a.id)}${btn("iwa","Case sheet on WhatsApp",a.id+"|case")}${btn("refl","Letter to referring doctor",a.id)}${can("clinical")?btn("dis","Edit summary",a.id):""}</div></div>`;
 return `<div class="pv"><b>Discharge</b><div>Fill the summary, take-home medicines and advice, then discharge. The bed is freed when you save.</div><div class="row">${btn("dis","Start discharge",a.id,"p")}</div></div>${caseChk(a)}`}

/* ---- IPD forms ---- */
function noteForm(a,n={}){const now=nowS();form({t:(n.id?"Edit":"Add")+" round note · "+P(a.pid).name,v:{...n,d:(n.at||now).slice(0,10),h:(n.at||now).slice(11)},ok:"Save note",f:[{k:"d",l:"Date",t:"date",req:1},{k:"h",l:"Time",t:"time",req:1},{k:"find",l:"Findings and examination",t:"area",w:1},{k:"ass",l:"Assessment",t:"area",w:1},{k:"plan",l:"Plan and orders",t:"area",w:1,hint:"Add medicines in the Medicine chart tab so nurses can record each dose."}],
 save:async r=>{if(!r.find&&!r.ass&&!r.plan)return "Write at least one of findings, assessment or plan.";const at=r.d+" "+r.h;if(at>nowS())return "Time is in the future.";if(r.d<a.date)return "Date is before admission.";
  await mut("admissions",a.id,d=>{const L=d.notes||(d.notes=[]),o={id:n.id||nid(),at,find:r.find,ass:r.ass,plan:r.plan,by:n.by||ME.name||op};const i=L.findIndex(x=>x.id===o.id);if(i>=0)L[i]={...L[i],...o,edited:nowS()};else L.push(o)});toast("Note saved")}})}
function medForm(a,m={}){ipdMeds(a);const now=nowS();const FO=IPFQ();
 form({t:(m.id?"Edit":"Add")+" medicine · "+P(a.pid).name,ok:m.id?"Save changes":"Add to chart",v:{...m,sd:(m.start||now).slice(0,10),st:(m.start||now).slice(11,16)},
  f:[{t:"html",k:"q",h:`<div class="pk rxbar"><div class="pkbar"><b>Search</b><input class="ipq" list="dl_ipd" placeholder="Search injection, IV fluid or any medicine" autocomplete="off"></div></div>`},
   {k:"type",l:"Type",t:"select",o:["",...new Set([...MTYPES.filter(Boolean),"IV FLUID","INJ"])]},{k:"brand",l:"Brand name",list:[...IPDM.values()].map(o=>o.brand).filter(Boolean)},{k:"drug",l:"Generic name",req:1},{k:"strength",l:"Strength"},
   {k:"dose",l:"Dose",req:1,ph:"e.g. 75 mg (1.5 mL) IV over 30 min"},{t:"html",k:"dcalc",h:"",w:1},{k:"route",l:"Route",t:"select",o:["","IV","IM","SC","Oral","NG / OG","Neb","Inhaled","Topical","Eye","Ear","Nasal","PR"]},
   {k:"freq",l:"How often",t:"select",o:FO,req:1},{k:"times",l:"Dose times (optional)",ph:"e.g. 8, 16, 24",hint:"Leave blank for the usual times of this frequency."},{k:"rate",l:"IV rate (mL/hour)",t:"num"},
   {k:"sd",l:"Start date",t:"date",req:1},{k:"st",l:"Start time",t:"time",req:1},{k:"note",l:"Instructions for nurses",w:1,ph:"e.g. dilute in 10 mL NS, give over 30 min"}],
  ch:(r,d)=>ipDoseHint(d,r,a),
  save:async r=>{const c=clash(P(a.pid),[r]);if(c.length&&medForm.ok!==c.join()){medForm.ok=c.join();return "Allergy recorded: "+P(a.pid).allergy+". Tap again only if you are sure."}medForm.ok="";{const pp=P(a.pid),dg=doseGuard([r],num(wtNow(a.pid)||a.wt),days(pp),pp.ga);if(dg.stop)return dg.stop;if(dg.why)r.doseWhy=dg.why}
   if(r.times&&!timesOf(r).length)return "Dose times should look like 8, 14, 22 or 08:00, 20:00.";const start=r.sd+" "+r.st;if(r.sd<a.date)return "Start is before admission.";
   const {sd,st,q,...k}=r,NEWID=nid();await mut("admissions",a.id,d=>{const L=d.meds||(d.meds=[]);if(m.id){const i=L.findIndex(x=>x.id===m.id);L[i]={...L[i],...k,start,edited:nowS()}}else L.push({id:NEWID,...k,start,by:ME.name||op,at:nowS()})});const am=await consAuto(a.id,m.id||NEWID);toast(am||(m.id?"Medicine updated":"Added to the medicine chart"))}});
 const d=lastDlg(),fm=d.querySelector("form"),q=d.querySelector(".ipq");
 const fill=()=>{const o=IPDM.get(q.value);if(!o)return;medStkToast(q.value);for(const k of ["type","brand","drug","strength"])fm.elements[k].value=o[k]||"";if(!fm.elements.route.value)fm.elements.route.value=o.type==="IV FLUID"?"IV":o.type==="INJ"?"IV":routeT(o.type);if(o.type==="IV FLUID"&&!fm.elements.freq.value)fm.elements.freq.value="Continuous";q.value="";fm.elements.dose.focus()};
 q.addEventListener("input",fill);q.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();fill()}})}
function stopForm(a,m){const now=nowS();form({t:"Stop "+rxName(m),ok:"Stop medicine",v:{d:now.slice(0,10),h:now.slice(11)},f:[{t:"html",k:"i",h:`<div>${esc(medTxt(m))}</div>`},{k:"d",l:"Stop date",t:"date",req:1},{k:"h",l:"Stop time",t:"time",req:1},{k:"why",l:"Reason (optional)",w:1}],
 save:async r=>{const at=r.d+" "+r.h;if(at<m.start)return "Stop time is before the start.";await mut("admissions",a.id,d=>{const x=(d.meds||[]).find(y=>y.id===m.id);if(x){x.stop=at;x.why=r.why;x.stopBy=ME.name||op}});toast("Stopped")}})}
function giveForm(a,m,slot){const now=nowS(),g=slot==="now"?null:gOf(a,m,slot),O=["Given","Not given – held","Not given – refused","Not given – not available","Not given – no IV access"];
 form({t:rxName(m),ok:"Save",v:g?{...g,d:g.at.slice(0,10),h:g.at.slice(11)}:{st:"Given",d:now.slice(0,10),h:now.slice(11)},
  f:[{t:"html",k:"i",h:`<div>${esc([m.dose,m.route,m.freq,m.rate&&m.rate+" mL/h"].filter(Boolean).join(" · "))}</div>${slot!=="now"?`<div><small>Due at</small> ${esc(fd(slot.slice(0,10)))} ${esc(slot.slice(11))}</div>`:""}${m.note?`<div class="s">${esc(m.note)}</div>`:""}`},
   {k:"st",l:"",t:"radio",o:g?[...O,"Clear this entry"]:O,w:1},{k:"d",l:"Date",t:"date",req:1},{k:"h",l:"Time",t:"time",req:1},{k:"note",l:m.freq==="Continuous"?"Bottle / rate details":"Note",w:1}],
  save:async r=>{const at=r.d+" "+r.h;if(at>nowS())return "Time is in the future.";const s=slot==="now"?at:slot;
   await mut("admissions",a.id,d=>{const L=d.given||(d.given=[]),i=L.findIndex(x=>x.oid===m.id&&x.slot===s);if(r.st==="Clear this entry"){if(i>=0)L.splice(i,1);return}const o={id:i>=0?L[i].id:nid(),oid:m.id,slot:s,at,st:r.st,note:r.note,by:ME.name||op};if(i>=0)L[i]=o;else L.push(o)});if(r.st==="Given"&&m.type==="NEB"&&!(g&&g.st==="Given")&&!all("svcs").some(x=>x.gid===m.id+"|"+s))await put("svcs",{pid:a.pid,aid:a.id,name:"Nebulisation",qty:1,price:svcRate("Nebulisation"),date:at.slice(0,10),by:ME.name||op,src:"ward",gid:m.id+"|"+s,billed:""});toast(r.st==="Clear this entry"?"Entry cleared":r.st)}})}

const PROC0=["IV cannulation","Blood sampling","Oxygen therapy","Nebulisation","Phototherapy","Double-surface phototherapy","Exchange transfusion","CPAP","HFNC","Intubation and ventilation","Surfactant (LISA / INSURE)","Umbilical venous catheter","Umbilical arterial catheter","PICC line","Central venous line","Lumbar puncture","Blood transfusion","Platelet transfusion","FFP transfusion","Nasogastric / orogastric tube","Gastric lavage","Urinary catheterisation","Chest drain","Abscess drainage","Bone marrow aspiration","Cardiopulmonary resuscitation","Partial exchange transfusion","Kangaroo mother care"];
function wardHist(a){const M=a.moves||[];if(!M.length)return [a.ward+", "+a.bed];const L=[];let from=a.date+" "+(a.time||"");for(const m of M){L.push(m.ward+", "+m.bed+": "+fd(from.slice(0,10))+" to "+fd(String(m.till).slice(0,10))+(m.why?" ("+m.why+")":""));from=String(m.till)}L.push(a.ward+", "+a.bed+": from "+fd(from.slice(0,10)));return L}
function procForm(a,x={}){const now=nowS();form({t:(x.id?"Edit":"Add")+" procedure · "+P(a.pid).name,ok:"Save",v:{...x,d:(x.at||now).slice(0,10),h:(x.at||now).slice(11)},f:[{k:"name",l:"Procedure",req:1,w:1,list:[...new Set([...all("admissions").flatMap(y=>(y.procs||[]).map(z=>z.name)),...PROC0])]},{k:"d",l:"Date",t:"date",req:1},{k:"h",l:"Time",t:"time",req:1},{k:"by",l:"Done by",d:x.by||ME.name||op},{k:"note",l:"Details / indication",t:"area",w:1},...(x.id?[{k:"del",l:"Remove this procedure",t:"chk"}]:[])],
 save:async r=>{const at=r.d+" "+r.h;if(at>nowS())return "Time is in the future.";await mut("admissions",a.id,d=>{const L=d.procs||(d.procs=[]),i=L.findIndex(y=>y.id===x.id);if(r.del){if(i>=0)L.splice(i,1);return}const o={id:x.id||nid(),name:r.name,at,by:r.by,note:r.note};if(i>=0)L[i]=o;else L.push(o)});toast("Procedure saved")}})}
const KFQ={"Once a day (OD)":"ದಿನಕ್ಕೆ ಒಮ್ಮೆ","Twice a day (BD)":"ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ","Three times a day (TDS)":"ದಿನಕ್ಕೆ ಮೂರು ಬಾರಿ","Four times a day (QID)":"ದಿನಕ್ಕೆ ನಾಲ್ಕು ಬಾರಿ","Every 4 hours":"ಪ್ರತಿ 4 ಗಂಟೆಗೊಮ್ಮೆ","Every 6 hours":"ಪ್ರತಿ 6 ಗಂಟೆಗೊಮ್ಮೆ","Every 8 hours":"ಪ್ರತಿ 8 ಗಂಟೆಗೊಮ್ಮೆ","Every 12 hours":"ಪ್ರತಿ 12 ಗಂಟೆಗೊಮ್ಮೆ","Every 6 hours if fever":"ಜ್ವರ ಇದ್ದಾಗ ಮಾತ್ರ, 6 ಗಂಟೆಗೊಮ್ಮೆ","Every 4–6 hours if needed (SOS)":"ಅಗತ್ಯವಿದ್ದಾಗ ಮಾತ್ರ, 4–6 ಗಂಟೆಗೊಮ್ಮೆ","When needed (SOS)":"ಅಗತ್ಯವಿದ್ದಾಗ ಮಾತ್ರ","At bedtime (HS)":"ರಾತ್ರಿ ಮಲಗುವಾಗ","Morning only":"ಬೆಳಿಗ್ಗೆ ಮಾತ್ರ","Evening only":"ಸಂಜೆ ಮಾತ್ರ","Morning and night":"ಬೆಳಿಗ್ಗೆ ಮತ್ತು ರಾತ್ರಿ","Before food":"ಊಟದ ಮೊದಲು","After food":"ಊಟದ ನಂತರ","Alternate days":"ದಿನ ಬಿಟ್ಟು ದಿನ","Once a week":"ವಾರಕ್ಕೆ ಒಮ್ಮೆ","Once only (stat)":"ಒಂದು ಬಾರಿ ಮಾತ್ರ","Continuous":"ನಿರಂತರವಾಗಿ"};
const KRT={Oral:"ಬಾಯಿಯ ಮೂಲಕ",Nasal:"ಮೂಗಿಗೆ",Eye:"ಕಣ್ಣಿಗೆ",Ear:"ಕಿವಿಗೆ",Topical:"ಚರ್ಮದ ಮೇಲೆ ಹಚ್ಚಿ",Neb:"ನೆಬ್ಯುಲೈಸರ್ ಮೂಲಕ",Inhaled:"ಇನ್‌ಹೇಲರ್ ಮೂಲಕ",PR:"ಗುದದ್ವಾರದ ಮೂಲಕ"};
const kDur=d=>String(d||"").replace(/\b(\d+)\s*days?\b/i,"$1 ದಿನ").replace(/\b(\d+)\s*weeks?\b/i,"$1 ವಾರ").replace(/\b(\d+)\s*months?\b/i,"$1 ತಿಂಗಳು").replace(/^continue$/i,"ಮುಂದುವರಿಸಿ");
const rxKn=r=>[r.dose,KFQ[r.freq]||r.freq,KRT[r.route]||"",r.dur&&kDur(r.dur)].filter(Boolean).join(" · ");
const DANGER_NB=[["Not sucking or feeding well","ಹಾಲು ಸರಿಯಾಗಿ ಚೀಪದಿದ್ದರೆ ಅಥವಾ ಕುಡಿಯದಿದ್ದರೆ"],["Fast or difficult breathing","ಉಸಿರಾಟ ವೇಗವಾದರೆ ಅಥವಾ ಕಷ್ಟವಾದರೆ"],["Body very cold or very hot","ಮೈ ತುಂಬಾ ತಣ್ಣಗಾದರೆ ಅಥವಾ ತುಂಬಾ ಬಿಸಿಯಾದರೆ"],["Yellow colour reaching the palms or soles","ಅಂಗೈ ಅಥವಾ ಅಂಗಾಲು ಹಳದಿಯಾದರೆ"],["Fits, or baby very sleepy or floppy","ಫಿಟ್ಸ್ ಬಂದರೆ, ಅಥವಾ ಮಗು ತುಂಬಾ ಮಂಕಾಗಿ ಸಡಿಲವಾಗಿದ್ದರೆ"],["Pus or redness around the cord","ಹೊಕ್ಕುಳ ಸುತ್ತ ಕೀವು ಅಥವಾ ಕೆಂಪಾಗಿದ್ದರೆ"]];
const dangerList=p=>(days(p)??999)<=60?DANGER_NB:ADV0.filter(x=>x.g==="danger").map(x=>[x.en.replace(/\.$/,""),x.kn.replace(/\.$/,"")]);
const dangerBox=p=>`<div class="dg"><div><b>Come to the hospital at once if you notice:</b><ul>${dangerList(p).map(x=>`<li>${esc(x[0])}</li>`).join("")}</ul></div><div class="kn"><b>ಈ ಅಪಾಯದ ಲಕ್ಷಣಗಳು ಕಂಡರೆ ತಕ್ಷಣ ಆಸ್ಪತ್ರೆಗೆ ಬನ್ನಿ:</b><ul>${dangerList(p).map(x=>`<li>${esc(x[1])}</li>`).join("")}</ul></div><div class="em">In an emergency, call Teggi Hospital: <b>7259990914</b><br><span class="kn">ತುರ್ತು ಸಂದರ್ಭದಲ್ಲಿ ತೆಗ್ಗಿ ಆಸ್ಪತ್ರೆಗೆ ಕರೆ ಮಾಡಿ: <b>7259990914</b></span></div></div>`;
/* drafts built from the IPD record */
function txDraft(a){return (a.meds||[]).slice().sort((x,y)=>x.start<y.start?-1:1).map(m=>{const s=m.start.slice(0,10),e=(m.stop||(a.out||today())+" ").slice(0,10),n=diff(s,e)+1,g=(a.given||[]).filter(x=>x.oid===m.id&&x.st==="Given").length;return rxName(m)+" "+[m.dose,m.route,m.freq].filter(Boolean).join(", ")+" — "+fd(s)+(e!==s?" to "+fd(e):"")+" ("+n+" day"+(n>1?"s":"")+(g?", "+g+" dose"+(g>1?"s":"")+" given":"")+")"}).join("\n")}
function courseDraft(a){const ev=[...(a.notes||[]).map(n=>({at:n.at,t:[n.ass,n.plan].filter(Boolean).join(". ")})),...(a.procs||[]).map(x=>({at:x.at,t:x.name+" done"+(x.note?" ("+x.note+")":"")})),...(a.moves||[]).map((m,i)=>({at:String(m.till),t:"Shifted from "+m.ward+" to "+((a.moves[i+1]||a).ward)+(m.why?" ("+m.why+")":"")}))].filter(x=>x.t).sort((x,y)=>x.at<y.at?-1:1);
 return ev.map(x=>"Day "+(diff(a.date,x.at.slice(0,10))+1)+" ("+fd(x.at.slice(0,10))+"): "+x.t.replace(/\n+/g,"; ")).join("\n")}
function condDraft(a){const c=[...(a.chart||[])].sort((x,y)=>x.at<y.at?1:-1),get=k=>(c.find(x=>x[k]!==undefined&&x[k]!=="")||{})[k],t=get("temp");const v=[t&&(num(t)<37.5?"Afebrile (T "+t+" °C)":"T "+t+" °C"),get("hr")&&"HR "+get("hr")+"/min",get("rr")&&"RR "+get("rr")+"/min",get("spo2")&&"SpO₂ "+get("spo2")+"%"+(get("sup")?" on "+get("sup").toLowerCase():"")].filter(Boolean);return v.length?"Stable. "+v.join(", ")+".":""}
function presDraft(a){const v=all("visits").filter(x=>x.pid===a.pid&&x.date<=a.date&&x.date>=addD(a.date,-2)&&x.complaint).sort((x,y)=>x.date<y.date?1:-1)[0];return v?String(v.complaint).split("\n").join(", "):""}
const homeRx=a=>(a.meds||[]).filter(m=>!m.stop&&!["INJ","IV FLUID","OTHER"].includes(m.type)&&!/^(IV|IM|SC)$/.test(m.route||"")).map(m=>({type:m.type,brand:m.brand,drug:m.drug,strength:m.strength,dose:m.dose,freq:m.freq,route:m.route,dur:""}));
/* ---- Discharge ---- */
function discharge(a){const p=P(a.pid),bl=all("bills").filter(b=>b.aid===a.id&&!b.void&&b.kind!=="pharmacy"),w=wtNow(a.pid);let ok="",sg=0;drugList();
 const dr={pres:a.pres||presDraft(a),course:a.course||courseDraft(a),inv:a.inv||labsDuring(a),tx:a.tx||txDraft(a),proc:a.proc||(a.procs||[]).sort((x,y)=>x.at<y.at?-1:1).map(x=>x.name+" – "+fd(x.at.slice(0,10))).join("\n"),cond:a.cond||condDraft(a),rx:a.rx?.length?a.rx:homeRx(a)};
 form({t:"Discharge · "+p.name,cls:"cons",ch:(r,d)=>doseHints(d,num(r.dwt)||w,p),tabs:[["stay","Summary of stay"],["tx","Treatment and procedures"],["rx","Medicines at discharge"],["adv","Advice and follow-up"],["ref","Referring doctor"]],v:{...a,...dr,otime:a.otime||nowT()},ok:a.out?"Save summary":"Discharge and free bed",
  f:[{t:"html",k:"i",sec:"stay",h:phLine(a)+(bl.length?(bl.some(b=>b.due>0)?`<div class="warn">${inr(bl.reduce((s,b)=>s+num(b.due),0))} still due on this stay.</div>`:`<span class="tag">Bill settled</span>`):`<div class="warn">No final bill made yet for this stay.</div>`)},
   {k:"od",sec:"stay",l:"Discharge date",t:"date",d:today(),req:1},{k:"otime",sec:"stay",l:"Time",t:"time"},{k:"outc",sec:"stay",l:"Outcome",t:"select",o:["Discharged","DAMA / LAMA","Referred out","Death"]},
   {k:"fdx",sec:"stay",l:"Final diagnosis (ICD-10)",d:a.dx,w:1,req:1,icd:1},{k:"fdx2",sec:"stay",l:"Other diagnoses (ICD-10)",w:1,icd:1},
   {k:"pres",sec:"stay",l:"Presenting complaints",t:"area",w:1},{t:"html",k:"dn",sec:"stay",h:`<div class="devh">Drafted from the IPD record: round notes, procedures, ward shifts, lab reports, the medicine chart and the last vitals. Read and correct before saving.</div>`},{k:"course",sec:"stay",l:"Course in hospital",t:"area",w:1},{k:"inv",sec:"stay",l:"Investigations",t:"area",w:1},
   {k:"tx",sec:"tx",l:"Treatment given",t:"area",w:1},{k:"proc",sec:"tx",l:"Procedures done",t:"area",w:1},
   {k:"cond",sec:"stay",l:"Condition at discharge",t:"area",w:1},{k:"dwt",sec:"stay",l:"Discharge weight (kg)",t:"num",d:w||""},
   {t:"html",k:"rxb",sec:"rx",h:rxBar},{...RX,sec:"rx",l:"Medicines at discharge (instructions print in English and Kannada)",add:"Add blank line"},
   {t:"html",k:"pka",sec:"adv",h:pkH("advsel","Advice (prints in English and Kannada)",advList().map(a=>a.en),"Tap to select. <span id=\"sel_advsel\"></span>")},{k:"advsel",sec:"adv",t:"checks",cls:"hidec",l:"",o:advList().map(a=>a.en),d:[]},
   {k:"advice",sec:"adv",l:"Extra advice (English)",t:"area",w:1},{k:"adviceKn",sec:"adv",l:"ಹೆಚ್ಚಿನ ಸಲಹೆ – extra advice in Kannada",t:"area",w:1},{k:"review",sec:"adv",l:"Follow-up on",t:"date"},{k:"fuwith",sec:"adv",l:"Follow-up with / for",ph:"e.g. Dr. Prashanth Teggi, OPD, weight check"},{t:"html",k:"dgn",sec:"adv",h:"<small>Danger signs and the hospital emergency number print automatically in English and Kannada.</small>"},
   {k:"refby",sec:"ref",l:"Referring doctor",d:a.refby||p.refby||"",list:all("refs").map(x=>x.name)},{k:"refnote",sec:"ref",l:"Note to the referring doctor (optional)",t:"area",w:1,hint:"After discharge, print the letter or send it on WhatsApp from the Discharge tab."}],
  save:async r=>{if(r.od<a.date||r.od>today())return "Discharge date must be between admission and today.";const c=clash(p,r.rx);if(c.length&&ok!==c.join()){ok=c.join();return "Allergy recorded: "+p.allergy+". You have entered "+c.join(", ")+". Tap again only if you are sure."}{const dg=doseGuard(r.rx,num(wtNow(a.pid)||a.wt),days(p),p.ga);if(dg.stop)return dg.stop;if(dg.why)r.doseWhy=dg.why}
   if(!a.out&&(a.sum|0)<3&&!sg){sg=1;return "The summary is not marked Signed on the ward screen. Tap again only if the treating doctor has signed it."}
   const first=!a.out;await mut("admissions",a.id,d=>{Object.assign(d,r);d.out=r.od;d.sum=3;for(const m of d.meds||[])if(!m.stop)m.stop=r.od+" "+(r.otime||nowT())});if(first&&r.review)await addFu(a.pid,"Post-discharge",r.review,"Booked at discharge");
   toast(first?"Discharged. Bed "+a.bed+" is free.":"Summary saved");if(IPDW){IPDW.tab="dis";setTimeout(ipdDraw,100)}}});
 wirePk(lastDlg(),{pid:a.pid,id:a.id})}
function labsDuring(a){return all("labs").filter(l=>l.pid===a.pid&&l.st==="reported"&&l.date>=a.date&&(!a.out||l.date<=a.out)).sort((x,y)=>x.date<y.date?-1:1).map(l=>fd(l.date)+" "+l.test+": "+(l.res||[]).filter(x=>x.val).map(x=>x.name+" "+x.val+(x.unit?" "+x.unit:"")+(x.flag?" ("+x.flag+")":"")).join(", ")).join("\n")}
const rxTable=rx=>rx?.length?`<table><tr><th>#</th><th>Medicine</th><th>Dose</th><th>How often</th><th>Route</th><th>For</th></tr>${rx.map((r,i)=>`<tr><td>${i+1}</td><td><b>${esc([r.type,r.brand||r.drug,r.strength].filter(Boolean).join(" "))}</b></td><td>${esc(r.dose)}</td><td>${esc(r.freq)}</td><td>${esc(r.route)}</td><td>${esc(r.dur)}</td></tr>${rxKn(r)?`<tr class="knr"><td></td><td colspan="5" class="kn">${esc(rxKn(r))}</td></tr>`:""}`).join("")}</table>`:"";
function disPrint(a){const p=P(a.pid),dr=regOf(a.doctor),S2=(t,x,cls)=>x?`<div class="sec"><b class="t">${t}</b><div class="pre ${cls||""}">${esc(x)}</div></div>`:"",death=a.outc==="Death",wh=(a.moves||[]).length?wardHist(a).join("\n"):"";
 const adv={...a,advsel:(a.advsel||[]).filter(x=>!advList().some(y=>y.en===x&&y.g==="danger"))};
 printHtml("Discharge summary "+p.name,`<div class="pg">${HDR}<h2>${death?"Death summary":"Discharge summary"}</h2>
 <div class="grid"><div><div class="lbl">Patient</div><b>${esc(p.name)}</b></div><div><div class="lbl">UHID / IP No.</div>${esc([p.uhid,a.ip].filter(Boolean).join(" / "))}</div><div><div class="lbl">Age / sex</div>${esc([age(p),p.sex].filter(Boolean).join(" / "))}</div>
 <div><div class="lbl">Parent / guardian</div>${esc(p.guard||p.fname||"")}</div><div><div class="lbl">Mobile</div>${esc(p.phone||"")}</div><div><div class="lbl">Address</div>${esc([p.house,p.area,p.place,p.taluk].filter(Boolean).join(", "))}</div>
 <div><div class="lbl">Admitted</div>${esc(fd(a.date))} ${esc(a.time||"")}</div><div><div class="lbl">${death?"Date of death":"Discharged"}</div>${esc(fd(a.out))} ${esc(a.otime||"")}</div><div><div class="lbl">Ward / bed</div>${esc(a.ward)}, ${esc(a.bed)}</div>
 <div><div class="lbl">Consultant</div>${esc(a.doctor||"")}</div><div><div class="lbl">Referred by</div>${esc(a.refby||"")}</div><div><div class="lbl">Outcome</div>${esc(a.outc||"")}</div></div>
 ${p.allergy?`<div class="al">Allergy: ${esc(p.allergy)}</div>`:""}
 ${S2("Final diagnosis",[a.fdx,a.fdx2].filter(Boolean).join("\n"))}${a.dx&&a.dx!==a.fdx?S2("Diagnosis at admission",a.dx):""}${S2("Presenting complaints",a.pres)}${S2("Course in hospital",a.course)}${S2("Ward stay",wh)}
 ${S2("Investigations",a.inv)}${S2("Treatment given",a.tx)}${S2("Procedures done",a.proc)}
 ${S2("Condition at discharge",[a.cond,a.dwt&&"Weight at discharge "+a.dwt+" kg."].filter(Boolean).join(" "))}
 ${!death&&a.rx?.length?`<div class="sec"><b class="t"><span class="rxs">℞</span>Medicines at discharge <span class="kn">(ಮನೆಯಲ್ಲಿ ಕೊಡಬೇಕಾದ ಔಷಧಿಗಳು)</span></b>${rxTable(a.rx)}</div>`:""}
 ${death?"":advHtml(adv).replace("<b class=\"t\">Advice</b>","<b class=\"t\">Advice at home</b>").replace("<b class=\"t\">ಸಲಹೆ</b>","<b class=\"t\">ಮನೆಯಲ್ಲಿ ಪಾಲಿಸಬೇಕಾದ ಸಲಹೆಗಳು</b>")}
 ${a.review&&!death?`<div class="sec"><b class="t">Follow-up <span class="kn">(ಮರುಭೇಟಿ)</span></b>${esc(fd(a.review))}${a.fuwith?" · "+esc(a.fuwith):""} <span class="kn">— ಈ ದಿನಾಂಕದಂದು ಮಗುವನ್ನು ತಪಾಸಣೆಗೆ ಕರೆತನ್ನಿ.</span></div>`:""}
 ${death?"":dangerBox(p)}
 <div class="sign"><div class="ln">${sigImg(a.doctor,"dis")}<b>${esc(a.doctor||"")}</b>${dr.qual?`<br>${esc(dr.qual)}`:""}${dr.reg?`<br>Reg. No. ${esc(dr.reg)}`:""}</div></div>
 <div class="ft">Teggi Hospital, Gandhi Circle, Gandhi Nagar, Bilagi · 7259990914</div></div>`,"A4")}
function refText(a){const p=P(a.pid);return `Dear ${a.refby||"Doctor"},\nThank you for referring ${p.name} (${[age(p),p.sex].filter(Boolean).join(", ")}) to Teggi Hospital.\nAdmitted: ${fd(a.date)}. ${a.outc==="Death"?"Died":"Discharged"}: ${fd(a.out)} (${a.outc||""}).\nDiagnosis: ${[a.fdx,a.fdx2].filter(Boolean).join("; ")}.${a.course?"\nCourse: "+a.course:""}${a.rx?.length?"\nMedicines at discharge: "+a.rx.map(r=>[rxName(r),r.dose,r.freq,r.dur].filter(Boolean).join(" ")).join("; ")+".":""}${a.review?"\nReview on "+fd(a.review)+".":""}${a.refnote?"\n"+a.refnote:""}\nRegards,\n${a.doctor||""}, Teggi Hospital, Bilagi. Ph 7259990914`}
function refLetter(a){const p=P(a.pid),dr=regOf(a.doctor),rf=all("refs").find(x=>x.name&&a.refby&&dnorm(x.name)===dnorm(a.refby));
 form({t:"Letter to referring doctor",ok:"Print letter",v:{txt:refText(a)},f:[{k:"txt",l:"Letter",t:"area",w:1},{t:"html",k:"w",h:rf?.phone?`<a class="b" target="_blank" rel="noopener" href="https://wa.me/91${esc(String(rf.phone).replace(/\D/g,"").slice(-10))}?text=${encodeURIComponent(refText(a))}">Send on WhatsApp to ${esc(rf.name)}</a> <small>Opens WhatsApp with the letter filled in; you press send.</small>`:`<small>No mobile number saved for this doctor. Add it in Referrals to send on WhatsApp.</small>`}],
  save:async r=>{printHtml("Letter "+p.name,`<div class="pg">${HDR}<h2>Referral update</h2><div style="text-align:right">${esc(fd(today()))}</div><div class="pre" style="margin-top:6mm">${esc(r.txt)}</div><div class="sign"><div class="ln">${sigImg(a.doctor,"dis")}<b>${esc(a.doctor||"")}</b>${dr.reg?`<br>Reg. No. ${esc(dr.reg)}`:""}</div></div></div>`,"A4")}})}

function bill(id,a,part){const p=P(id),items=[],ip=!!a&&part!=="ls",ls=!ip;
  if(ip)items.push(...billDraft(a));
  const vx=ls?all("vax").filter(x=>x.pid===id&&!x.billed&&num(x.price)>0):[],sv=ls?all("svcs").filter(x=>x.pid===id&&!x.billed):[];vx.forEach(x=>items.push({name:"Vaccine: "+x.n,head:"Vaccine",dt:x.date?drng(x.date,x.date):"",qty:1,rate:x.price}));{const g={};for(const x of sv){const k=x.name+"|"+num(x.price);const o=g[k]||(g[k]={name:x.name,head:"Service",d:[],qty:0,rate:x.price||""});o.qty+=num(x.qty)||1;if(x.date)o.d.push(x.date)}for(const o of Object.values(g)){const d=[...new Set(o.d)].sort();items.push({name:o.name,head:"Service",dt:d.length?drng(d[0],d[d.length-1]):"",qty:o.qty,rate:o.rate})}}
  const lb=ls?all("labs").filter(l=>l.pid===id&&!l.billed&&l.st!=="cancelled"):[];lb.forEach(l=>items.push({name:l.test,dt:l.date?drng(l.date,l.date):"",head:/x-?ray/i.test(l.test)?"X-ray":/eeg/i.test(l.test)?"EEG":/oae/i.test(l.test)?"OAE":"Lab",qty:1,rate:l.price||""}));
  const used=ip?all("bills").filter(b=>b.aid===a.id&&!b.void&&b.kind!=="pharmacy").reduce((s,b)=>s+b.pays.filter(x=>x.mode==="Advance").reduce((t,x)=>t+x.amt,0),0):0,adv=ip?r2((a.advs||[]).reduce((s,x)=>s+x.amt,0)-used):0;
  const pk0=ls?pkgLs(id,a,items):0;const si=ip?stayInfo(a):null;
  form({t:(ip?(a.out?"IPD final bill, ":"IPD interim bill, "):a?"Lab & services bill, ":"Bill, ")+p.name,ok:ip&&!a.out?"Print interim bill":"Save bill",x:ip&&!a.out?"":SVPRB,f:[{t:"html",k:"dl",w:1,h:billDL()+dzBox(items)+(pk0?`<div class="devh">${pk0} line${pk0>1?"s are":" is"} at ₹0, covered by the patient's package.</div>`:"")+(si&&si.h<24?`<div class="devh"><b>Short stay: ${si.h} hours</b> (counted as ${si.days} day${si.days>1?"s":""}). Set the bed, doctor, nursing and equipment lines to: <button type="button" class="b" data-ss="1">1 day</button> <button type="button" class="b" data-ss="0.5">Half day</button> or change any quantity yourself.</div>`:"")},{k:"items",t:"rows",l:"Charges",hint:ip?"IPD charges only: ward days (split at each shift), doctor visits, nursing, equipment days and procedures. Both the admission and discharge day count. Lab tests, services and medicines are billed separately and must be cleared before the final IPD bill.":a?"Lab tests, services and vaccines during this stay. Collect payment now: the IPD final bill can be made only when these have no dues.":"Change any line.",add:"Add charge",d:items.length?items:[{}],c:BCOLS},...(can("bill_cancel")?[{k:"disc",l:"Discount ₹",t:"num"}]:[]),...(ip&&!a.out?[{t:"html",k:"im",h:"<div class=\"devh\">Interim bill: printed for the family, not saved. Take payments as advances. Make the final bill after discharge.</div>"}]:[{k:"pay",l:"Paid now ₹",t:"num"},{k:"mode",l:"Paid by",t:"select",o:payM}]),{t:"html",k:"tot",h:""}],
   ch:(r,d)=>{billAuto(d);const t=net(r),b=r2(t-adv-num(r.pay));d.querySelector("#f_tot").innerHTML=`<h2>${inr(t)} to bill</h2>${adv?`<div>Advance ${inr(adv)}</div>`:""}<div>${b<0?inr(-b)+" to refund in cash":b?inr(b)+" will stay due":"Fully paid"}</div>`},
   save:async r=>{r.items=dzClean(r.items);if(!r.items.length)return "Add at least one charge.";if(r.items.some(i=>i.rate===""))return "Enter a rate for every line.";if(num(r.disc)>lines(r))return "Discount is more than the charges.";if(ip&&!a.out){const b={no:"Interim",kind:"hospital",pid:id,aid:a.id,interim:true,date:today(),time:nowT(),items:r.items.map(i=>({...i,qty:num(i.qty),rate:num(i.rate)})),disc:num(r.disc),pays:adv?[{amt:adv,mode:"Advance",date:today()}]:[]};b.due=r2(net(b)-paid(b));setTimeout(()=>billPrint(b),300);return}
    const t=net(r),pays=[];if(adv)pays.push({amt:adv,mode:"Advance",date:today()});if(num(r.pay))pays.push({amt:num(r.pay),mode:r.mode,date:today()});const over=r2(adv+num(r.pay)-t);if(over>0){if(num(r.pay))return "Paid now is more than the balance.";pays.push({amt:-over,mode:"Cash",date:today(),note:"Advance refunded"})}
    const b={no:nextNo(),kind:"hospital",final:false,pid:id,aid:a?a.id:"",...(a&&!ip?{part:"ls"}:{}),...(ip&&a.out?{nodue:"Lab, services and pharmacy: no dues ("+fd(today())+")"}:{}),date:today(),time:nowT(),items:r.items.map(i=>({...i,qty:num(i.qty),rate:num(i.rate)})),disc:num(r.disc),pays};b.due=r2(t-paid(b));const bid=await put("bills",b);if(ls)await pkgUse(id,b.items);
    for(const l of lb)if(r.items.some(i=>i.name===l.test))await mut("labs",l.id,d=>{d.billed=bid});for(const x of vx)if(r.items.some(i=>i.name==="Vaccine: "+x.n))await mut("vax",x.id,d=>{d.billed=bid});for(const x of sv)if(r.items.some(i=>i.name===x.name))await mut("svcs",x.id,d=>{d.billed=bid});view="pt";pid=id;tab="bills";if(SVPR){await svprDo(bid);toast("Bill "+b.no+" saved and final")}else toast("Bill "+b.no+" saved as draft. Check it, then Finalise & print.")}})}
function pay(b){form({t:"Receive payment, bill "+b.no,ok:"Receive",v:{prt:true},f:[{k:"amt",l:"Amount ₹",t:"num",d:b.due,req:1},{k:"mode",l:"Paid by",t:"select",o:payM},{k:"prt",l:"Print receipt",t:"chk"}],save:async r=>{if(!num(r.amt))return "Enter an amount.";let bad="";await mut("bills",b.id,d=>{const due=r2(net(d)-paid(d));if(num(r.amt)>due){bad="Only "+inr(due)+" is due.";return false}d.pays.push({amt:num(r.amt),mode:r.mode,date:today(),time:nowT(),by:ME.name||op});d.due=r2(due-num(r.amt))});if(bad)return bad;toast("Payment saved");if(r.prt)setTimeout(()=>{const x=D.bills[b.id];payRcpt(x,(x.pays||[]).length-1)},400)}})}
function voidB(b){form({t:"Cancel bill "+b.no,ok:"Cancel this bill",f:[{t:"html",k:"i",h:"The bill stays on record as cancelled and leaves the collection totals."+(b.kind==="pharmacy"?" Its medicines go back to stock.":" Return any money paid separately.")},{k:"why",l:"Reason",w:1,req:1}],save:async r=>{let done=false;await mut("bills",b.id,d=>{if(d.void)return false;d.void=r.why;d.voidOn=today();d.due=0;done=true});if(done){if(b.kind==="pharmacy"){for(const i of b.items)if(D.stock[i.sid])await mut("stock",i.sid,s=>{s.qty=r4(num(s.qty)+pkq(i,num(i.qty)-num(i.rq)))});for(const x of b.ind||[])if(D.indents[x])await mut("indents",x,d=>{d.billed="cancelled"})}for(const c of ["labs","vax","svcs"])for(const l of all(c))if(l.billed===b.id)await mut(c,l.id,d=>{d.billed=""})}toast("Bill cancelled")}})}
function result(l){form({t:l.test+", "+P(l.pid).name,v:l,ok:"Save report",f:[{k:"res",t:"rows",l:"Results",add:"Add line",d:[{name:l.test}],c:[{k:"name",l:"Test",w:2,m:6},{k:"val",l:"Result",m:2},{k:"unit",l:"Unit",m:2},{k:"ref",l:"Normal range",m:2,w:1.3},{k:"flag",l:"Mark",m:3,o:["","Low","High","Critical"]}]},{k:"rem",l:"Remarks",t:"area",w:1}],save:async r=>{if(!r.res.some(x=>x.val)&&!r.rem)return "Enter a result or a remark.";await mut("labs",l.id,d=>{Object.assign(d,r,{st:"reported",repAt:today()+" "+nowT()})});toast("Report saved")}})}
function calc(w){form({t:"Dose calculator",f:[{t:"html",k:"i",h:"<small>This only does the arithmetic. You enter the dose from your own protocol.</small>"},{k:"w",l:"Weight (kg)",t:"num",d:w||""},{k:"mg",l:"Dose (mg per kg)",t:"num"},{k:"per",l:"That dose is",t:"select",o:["per dose","per day"]},{k:"n",l:"Doses per day",t:"num",d:3},{k:"max",l:"Maximum single dose (mg)",t:"num"},{k:"c",l:"Strength: mg",t:"num"},{k:"v",l:"in mL",t:"num",d:5},{t:"html",k:"out",h:""}],
  ch:(r,d)=>{let m=num(r.w)*num(r.mg)/(r.per==="per day"?num(r.n)||1:1),cap=num(r.max)&&m>num(r.max);if(cap)m=num(r.max);const f=x=>+x.toPrecision(3);d.querySelector("#f_out").innerHTML=m?`<h2>${f(m)} mg each dose${num(r.c)&&num(r.v)?" = "+f(m/num(r.c)*num(r.v))+" mL":""}</h2><div>${f(m*num(r.n))} mg in 24 hours${cap?". Limited to the maximum you entered.":""}</div>`:"<small>Enter weight and dose.</small>"}})}
function settings(tab){setForm({tab,t:"Settings",v:{...Object.fromEntries(WARDS.flatMap((w,i)=>[["b"+i,beds(w).join(", ")],["r"+i,S.rates[w]],["d"+i,S.drates?.[w]??""],["n"+i,S.nrates?.[w]??""],["m"+i,S.rmrates?.[w]??""]])),...S.fees,docs:S.doctors.join("\n"),regnos:S.regnos??DEF.regnos,visiting:feeOf("visiting"),tests:S.tests,labVerify:S.labVerify!==false,phName:S.phName||"Teggi Hospital Pharmacy",phGstin:S.phGstin||"",phDl:S.phDl||"",phAddr:S.phAddr||"",phPhone:S.phPhone||"",phPharm:S.phPharm||"",phGst:String(S.phGst??5),vaccines:S.vaccines,advlist:advList(),meds:S.meds||[],services:S.services,vbrands:S.vbrands||[],eqrates:S.eqrates||EQ0.map(n=>({n,p:0})),prrates:S.prrates||PROC0.map(n=>({n,p:0})),op,revLink:S.revLink||""},f:[{k:"op",l:"Your name, stamped on entries from this phone",w:1},{k:"revLink",l:"Google review link",w:1,ph:"https://g.page/r/…/review",hint:"Google Business Profile → Ask for reviews → copy the link. Used for the review request after discharge."},...WARDS.flatMap((w,i)=>[{k:"b"+i,l:w+": bed names, separated by commas",w:1},{k:"r"+i,l:w+" bed per day ₹",t:"num"},{k:"d"+i,l:w+" doctor visit per day ₹",t:"num",hint:"0 or blank: not charged"},{k:"n"+i,l:w+" nursing per day ₹",t:"num"},{k:"m"+i,l:w+" room charge per day ₹",t:"num",hint:"Extra daily charge on top of bed. 0 or blank: none"}]),{k:"newfile",l:"New file fee ₹",t:"num"},{k:"newopd",l:"New OPD fee ₹",t:"num"},{k:"visiting",l:"Visiting doctor OPD fee ₹",t:"num"},{k:"night",l:"Night fee ₹",t:"num"},{k:"regnos",l:"Doctors' registration numbers",t:"area",w:1,hint:"One per line: Name | Reg. no. | Qualification. Printed on prescriptions."},{k:"docs",l:"Doctors, one per line",t:"area",w:1},{k:"tests",t:"rows",l:"Tests and prices",add:"Add test",c:[{k:"n",l:"Test",w:3,m:3},{k:"p",l:"Price ₹",n:1,m:2}]},{k:"labVerify",l:"Lab reports must be verified by a doctor before printing",t:"chk"},{k:"phName",l:"Pharmacy name on bills",w:1},{k:"phGstin",l:"Pharmacy GSTIN"},{k:"phDl",l:"Pharmacy drug licence no.(s)",w:1},{k:"phAddr",l:"Pharmacy address on bills",w:1},{k:"phPhone",l:"Pharmacy phone"},{k:"phPharm",l:"Registered pharmacist (name, Reg. No.)"},{k:"phGst",l:"Usual GST % on medicines",t:"select",o:["0","5","12","18"]},{k:"eqrates",t:"rows",l:"Equipment charges per day",hint:"Names must match what staff pick on the IPD page.",add:"Add equipment",c:[{k:"n",l:"Equipment",w:3,m:3},{k:"p",l:"Per day ₹",n:1,m:2}]},{k:"prrates",t:"rows",l:"Procedure charges",add:"Add procedure",c:[{k:"n",l:"Procedure",w:3,m:3},{k:"p",l:"Charge ₹",n:1,m:2}]},{k:"vbrands",t:"rows",l:"Vaccine brands and MRP (billed per dose given)",add:"Add vaccine brand",c:[{k:"n",l:"Brand",w:3,m:3},{k:"p",l:"MRP ₹",n:1,m:2}]},{k:"services",t:"rows",l:"Other services and prices",hint:"Price 0 means you type it when billing.",add:"Add service",c:[{k:"n",l:"Service",w:3,m:3},{k:"p",l:"Price ₹",n:1,m:2}]},{k:"meds",t:"rows",l:"Medicine list (brands you prescribe)",hint:"These appear first when you search in the Rx tab. Medicines you prescribe are also remembered automatically.",add:"Add medicine",need:["drug","brand"],c:[{k:"type",l:"Type",w:1,m:2,o:RX.c[0].o},{k:"brand",l:"Brand name",w:1.5,m:4},{k:"drug",l:"Generic name",w:2,m:4},{k:"strength",l:"Strength",w:1.3,m:2}]},{k:"advlist",t:"rows",l:"General instructions for prescriptions",hint:"Section code: fever, ad, cold, nb, food, med, vax, dev, danger (or type a new section name). English and Kannada are printed together.",add:"Add instruction",c:[{k:"en",l:"English",w:3,m:6},{k:"kn",l:"Kannada",w:3,m:6},{k:"g",l:"Section",w:1,m:2}]},{k:"vaccines",t:"rows",l:"Vaccine schedule",hint:"Based on the IAP schedule. Check it against the current IAP chart and edit to match your practice. Due day = age in days.",add:"Add vaccine",c:[{k:"n",l:"Vaccine dose",w:2,m:6},{k:"a",l:"Age label",w:1.4,m:2},{k:"d",l:"Due day",n:1,m:2},{k:"p",l:"Price ₹",n:1,m:2}]}],
  save:async r=>{const bn=i=>String(r["b"+i]||"").split(",").map(y=>y.trim()).filter(Boolean);for(const a of inAdm()){const i=WARDS.indexOf(a.ward);if(i>=0&&a.bed&&!bn(i).includes(a.bed))return "Bed "+a.bed+" in "+a.ward+" has a patient, so it can't be removed (Hospital tab).";}if(WARDS.some((w,i)=>bn(i).length>60))return "A ward can have up to 60 beds.";op=r.op;try{localStorage.setItem("hmsOp",op)}catch(e){}if(!db)throw {code:"offline"};const n={...S,set:true,beds:{},rates:{},regnos:r.regnos,fees:{newfile:num(r.newfile),newopd:num(r.newopd),visiting:num(r.visiting),night:num(r.night)},doctors:r.docs.split("\n").map(x=>x.trim()).filter(Boolean),tests:r.tests.map(t=>({...((S.tests||[]).find(x=>x.n===t.n)||{}),n:t.n,p:num(t.p)})),labVerify:!!r.labVerify,phName:r.phName||"",revLink:String(r.revLink||"").trim(),phGstin:r.phGstin||"",phDl:r.phDl||"",phAddr:r.phAddr||"",phPhone:r.phPhone||"",phPharm:r.phPharm||"",phGst:num(r.phGst),services:r.services.map(t=>({n:t.n,p:num(t.p)})),vbrands:(r.vbrands||[]).filter(t=>t.n).map(t=>({n:t.n,p:num(t.p)})),eqrates:r.eqrates.map(t=>({n:t.n,p:num(t.p)})),prrates:r.prrates.map(t=>({n:t.n,p:num(t.p)})),vaccines:r.vaccines.map(t=>({n:t.n,a:t.a||"",d:num(t.d),p:num(t.p)})),advlist:r.advlist.map(a=>({en:a.en,kn:a.kn||"",g:a.g||"other"})),meds:r.meds.map(m=>({type:m.type||"",brand:m.brand||"",drug:m.drug||"",strength:m.strength||""}))};if(!n.doctors.length)return "Add at least one doctor.";WARDS.forEach((w,i)=>{(n.bedn||(n.bedn={}))[w]=String(r["b"+i]||"").split(",").map(y=>y.trim()).filter(Boolean).join(", ");n.rates[w]=num(r["r"+i]);(n.drates||(n.drates={}))[w]=num(r["d"+i]);(n.nrates||(n.nrates={}))[w]=num(r["n"+i]);(n.rmrates||(n.rmrates={}))[w]=num(r["m"+i])});await db.doc("settings/main").set(n);S=n;toast("Settings saved")}})}

/* ---- PDF ---- */
async function pdf(name,title,build){
  if(!window.jspdf){toast("PDF maker did not load. Check the internet and reload.");return}
  const d=new jspdf.jsPDF({unit:"mm",format:"a4"});let y=14,odd=false;const cl=s=>{s=String(s??"").replace(/₹/g,"Rs ").replace(/₂/g,"2").replace(/[–—]/g,"-").replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/…/g,"...");if(/[^\x00-\xFF]/.test(s))odd=true;return s};
  const need=h=>{if(y+h>282){d.addPage();y=16}};
  d.setFont("helvetica","bold").setFontSize(19).setTextColor(29,100,104).text("Teggi Hospital",14,y+3);d.setFont("helvetica","normal").setFontSize(10).setTextColor(70).text("Mother & Child Care",14,y+8).text(["Gandhi Circle, Gandhi Nagar, Bilagi","Phone 7259990914"],196,y+2,{align:"right"});d.setDrawColor(231,132,60).setLineWidth(.8).line(14,y+12,196,y+12);y+=21;d.setTextColor(20).setFont("helvetica","bold").setFontSize(14).text(cl(title),14,y);y+=7;
  const x={t(s,b,sz=10.5){d.setFont("helvetica",b?"bold":"normal").setFontSize(sz);for(const l of d.splitTextToSize(cl(s),182)){need(6);d.text(l,14,y);y+=5.2}},sec(h,s){if(!s)return;need(14);y+=2;x.t(h,1,11);x.t(s)},
    tab(h,w,rows){const ln=(r,b)=>{d.setFont("helvetica",b?"bold":"normal").setFontSize(10);const c=r.map((v,i)=>d.splitTextToSize(cl(v),w[i]-2)),n=Math.max(...c.map(k=>k.length));need(n*4.8+3);let X=14;c.forEach((k,i)=>{d.text(k,X,y);X+=w[i]});y+=n*4.8;d.setDrawColor(210).setLineWidth(.2).line(14,y-2,196,y-2);y+=2.6};y+=2;ln(h,1);rows.forEach(r=>ln(r))},
    pt(p){x.t(p.name||"",1,12);x.t([p.uhid&&"UHID "+p.uhid,p.dob&&age(p),p.sex,p.guard&&"Guardian: "+p.guard,p.place,p.phone].filter(Boolean).join("   "));if(p.allergy){d.setTextColor(170,20,10);x.t("ALLERGY: "+p.allergy,1);d.setTextColor(20)}},
    sign(s){need(26);y+=18;d.line(130,y,196,y);y+=5;d.setFont("helvetica","normal").setFontSize(10).text(cl(s),130,y);y+=5;d.text("Reg. No.",130,y)}};
  build(x);if(odd){toast("PDFs support English letters only. Please retype the Kannada text in English.");return}
  try{await dl.save({filename:name.replace(/[^\w .-]/g," ")+".pdf",data:d.output("blob")})}catch(e){if(e.code!=="declined")toast("Could not save the PDF.")}}
const rxT=(x,rx)=>{if(rx?.length)x.tab(["Medicine","Dose","Route","How often","For"],[68,30,22,36,26],rx.map(r=>[rxName(r),r.dose,r.route,r.freq,r.dur]))};
const PDF={rx:v=>pdf("Prescription "+P(v.pid).name+" "+v.date,"Prescription",x=>{x.pt(P(v.pid));x.t("Date "+fd(v.date)+"   "+[v.wt&&"Weight "+v.wt+" kg",v.ht&&"Height "+v.ht+" cm",v.hc&&"HC "+v.hc+" cm",v.temp&&"Temp "+v.temp+" C",v.hr&&"HR "+v.hr,v.rr&&"RR "+v.rr,v.spo2&&"SpO2 "+v.spo2+"%",v.bp&&"BP "+v.bp].filter(Boolean).join("   "));x.sec("Complaint",v.complaint);x.sec("Examination",v.exam);x.sec("Diagnosis",v.dx);rxT(x,v.rx);x.sec("Tests",(v.tests||[]).join(", "));x.sec("Advice",v.advice);x.sec("Review on",fd(v.review));x.sign(v.doctor)}),
 bill:b=>pdf("Bill "+b.no,(b.void?"CANCELLED ":"")+(b.kind==="pharmacy"?"Pharmacy bill ":"Bill ")+b.no,x=>{x.pt(b.pid?P(b.pid):{name:b.who||"Walk-in customer"});const a=D.admissions[b.aid];x.t("Date "+fd(b.date)+(a?"   "+a.ip+"   Admitted "+fd(a.date)+(a.out?"   Discharged "+fd(a.out):""):""));x.tab(["Item","Qty","Rate","Amount"],[104,20,28,30],b.items.map(i=>[i.name+(i.batch?" (batch "+i.batch+", exp "+i.exp+")":""),i.qty,i.rate,r2(i.qty*i.rate)]));if(b.disc)x.t("Discount  Rs "+b.disc);x.t("Total  Rs "+net(b),1,13);b.pays.forEach(p=>x.t((p.note||"Paid, "+p.mode)+"  Rs "+p.amt+"  "+fd(p.date)));if(!b.void)x.t(b.due>0?"Balance due  Rs "+b.due:"Fully paid",1)}),
 lab:l=>pdf("Lab "+l.test+" "+P(l.pid).name,"Laboratory report",x=>{x.pt(P(l.pid));x.t(l.test+"   Ordered "+fd(l.date)+"   Reported "+(l.repAt||""));x.tab(["Test","Result","Unit","Normal range","Mark"],[62,34,26,38,22],l.res.map(r=>[r.name,r.val,r.unit,r.ref,r.flag]));x.sec("Remarks",l.rem);x.sign("Authorised signature")}),
 dis:a=>pdf("Discharge "+P(a.pid).name+" "+a.out,a.outc==="Death"?"Death summary":"Discharge summary",x=>{const p=P(a.pid);x.pt(p);x.t([a.ip,a.ward+" "+a.bed,"Admitted "+fd(a.date),"Discharged "+fd(a.out),a.outc].join("   "));x.t([p.ga&&"Gestation "+p.ga+" weeks",p.bw&&"Birth weight "+p.bw+" kg",a.dwt&&"Discharge weight "+a.dwt+" kg"].filter(Boolean).join("   "));x.sec("Diagnosis at admission",a.dx);x.sec("Final diagnosis",a.fdx);x.sec("Course in hospital",a.course);const L=all("labs").filter(l=>l.pid===a.pid&&l.st==="reported"&&l.date>=a.date&&l.date<=a.out);x.sec("Investigations",L.map(l=>l.date+" "+l.test+": "+(l.res||[]).filter(r=>r.val).map(r=>(r.name===l.test?"":r.name+" ")+r.val+" "+(r.unit||"")).join(", ")).join("\n"));x.sec("Condition",a.cond);rxT(x,a.rx);x.sec("Advice",a.advice);x.sec("Review on",fd(a.review));x.sign(a.doctor)})};

/* ---- front desk: follow-ups, calls, referrals, vaccines, services, case sheets ---- */
const PH="7259990914",HOSP="Teggi Hospital, Bilagi";
const FT=["Review","Post-discharge","Vaccine","Newborn jaundice check","Weight check","Lab report","Other"];
const FTK={"Review":"ಮರುಪರಿಶೀಲನೆ","Post-discharge":"ಡಿಸ್ಚಾರ್ಜ್ ನಂತರದ","Vaccine":"ಲಸಿಕೆ","Newborn jaundice check":"ಕಾಮಾಲೆ ತಪಾಸಣೆ","Weight check":"ತೂಕ ತಪಾಸಣೆ","Lab report":"ಲ್ಯಾಬ್ ವರದಿ","Other":"ಆಸ್ಪತ್ರೆ"};
const SUM=["Not started","Drafted","Reviewed","Signed"];
const waNum=x=>{let d=String(x||"").replace(/\D/g,"");if(d.length===10)d="91"+d;return d};
const wa=(ph,t)=>"https://wa.me/"+waNum(ph)+"?text="+encodeURIComponent(t);
const tel=x=>x?`<a href="tel:${esc(waNum(x))}">${esc(x)}</a>`:"";
const yes=v=>v==="Yes";
const sd=s=>s?fd(s).replace(/ \d{4}$/,""):"—";
const isNb=id=>{const n=days(P(id));return n!=null&&n>=0&&n<=28};
const recDis=id=>all("admissions").some(a=>a.pid===id&&a.out&&diff(a.out,today())<=14);
const fopen=f=>f.st!=="Came"&&f.st!=="Cancelled";
const flagT=(id,f)=>(isNb(id)?`<span class="tag r">Newborn</span> `:"")+((f&&f.type==="Post-discharge")||recDis(id)?`<span class="tag y">Recently discharged</span>`:"");
const remind=(id,en,kn,due)=>{const n=P(id).name;return `Dear parent, this is a reminder from ${HOSP}. ${n}'s ${en} is due on ${fd(due)}. Please reply YES to confirm, or call ${PH} to change the date. In an emergency, come to the hospital directly.\n\nಆತ್ಮೀಯ ಪೋಷಕರೇ, ತೆಗ್ಗಿ ಆಸ್ಪತ್ರೆ, ಬೀಳಗಿ ಇಂದ ನೆನಪಿನ ಸಂದೇಶ. ${n} ಅವರ ${kn} ${fd(due)} ರಂದು ಇದೆ. ದೃಢೀಕರಿಸಲು YES ಎಂದು ಉತ್ತರಿಸಿ, ಅಥವಾ ದಿನಾಂಕ ಬದಲಿಸಲು ${PH} ಗೆ ಕರೆ ಮಾಡಿ. ತುರ್ತು ಸಂದರ್ಭದಲ್ಲಿ ನೇರವಾಗಿ ಆಸ್ಪತ್ರೆಗೆ ಬನ್ನಿ.`};
const fuMsg=f=>remind(f.pid,String(f.type).toLowerCase()+" visit",(FTK[f.type]||"")+" ಭೇಟಿ",f.due);
const waBtn=(id,msg,act,aid,label)=>!ok(act)?"":yes(P(id).cWA)&&P(id).phone?`<a class="b wa" href="${esc(wa(P(id).phone,msg))}" target="_blank" rel="noopener" data-a="${act}" data-id="${esc(aid)}">${label||"WhatsApp reminder"}</a>`:`<span class="tag">No WhatsApp consent – call</span>`;

async function addFu(id,type,due,note){if(all("fu").some(f=>f.pid===id&&f.due===due&&fopen(f)))return;await put("fu",{pid:id,type,due,st:"Due",note:note||"",tries:0})}
async function closeFu(id){const t=today();for(const f of all("fu"))if(f.pid===id&&fopen(f)&&f.due<=addD(t,3)&&f.type!=="Vaccine")await mut("fu",f.id,d=>{d.st="Came";d.cameOn=t})}
const capName=v=>String(v||"").replace(/^dr\.?\s*/i,"").trim().replace(/\s+/g," ").toLowerCase().replace(/(^|[\s.\-'])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/ Of /g," of ");
const refOf=name=>{const n=capName(name).toLowerCase();return (n&&all("refs").find(x=>!x.merged&&capName(x.name).toLowerCase()===n))||{}};
async function saveRef(name,det={}){const nm=capName(name);if(!nm)return "";const ex=refOf(nm),add=Object.fromEntries(Object.entries(det).filter(([a,b])=>b));if(!ex.id)return await put("refs",{name:nm,...add});const fill=Object.fromEntries(Object.entries(add).filter(([a])=>!ex[a]));if(Object.keys(fill).length)await put("refs",{...ex,...fill});return ex.id}
async function addRef(id,name,kind,aid,det){const nm=capName(name);if(!nm)return;const rid=await saveRef(nm,det||{});const t0=today(),open=all("referrals").filter(r=>r.pid===id&&r.ref===rid&&!r.aid&&r.date>=addD(t0,-30)).sort((a,b)=>a.date<b.date?1:-1)[0];if(open){if(aid)await mut("referrals",open.id,d=>{d.aid=aid;d.kind="Admission"});return}await put("referrals",{pid:id,ref:rid,date:t0,kind,aid:aid||"",adm:"pending",dis:"pending"})}

const fuScore=f=>(isNb(f.pid)?100:0)+(f.type==="Post-discharge"||recDis(f.pid)?50:0)+Math.min(30,Math.max(0,diff(f.due,today())));
function callList(){const t=today(),o=[];all("calls").filter(c=>c.cb==="Yes"&&!c.done).forEach(c=>o.push({k:"call",x:c,s:40+(c.pid&&isNb(c.pid)?100:0)}));all("fu").filter(f=>fopen(f)&&f.due<t).forEach(f=>o.push({k:"fu",x:f,s:fuScore(f)}));return o.sort((a,b)=>b.s-a.s)}
const toRemind=()=>{const t=today();return all("fu").filter(f=>f.st==="Due"&&f.due>=t&&diff(t,f.due)<=2).sort((a,b)=>a.due<b.due?-1:1)};

const vaxOf=id=>all("vax").filter(x=>x.pid===id);
function vaxDue(id){const p=P(id);if(!p.dob)return[];const g=new Set(vaxOf(id).map(x=>x.n));return (S.vaccines||[]).filter(v=>!g.has(v.n)).map(v=>({...v,due:addD(p.dob,num(v.d))}))}
function vaxWeek(){const t=today(),o=[];all("patients").forEach(p=>{const n=days(p);if(n==null||n>5840)return;vaxDue(p.id).forEach(v=>{const d=diff(t,v.due);if(d>=-60&&d<=7)o.push({pid:p.id,...v,od:-d})})});return o}

const rname=id=>(D.refs[id]||{}).name||"?";
const radm=r=>r.aid?D.admissions[r.aid]:all("admissions").filter(a=>a.pid===r.pid&&a.date>=r.date&&a.date<=addD(r.date,30)).sort((a,b)=>a.date<b.date?-1:1)[0]||null;
function refPending(){const o=[];all("referrals").forEach(r=>{if(r.adm!=="sent")o.push({r,w:"adm"});const a=radm(r);if(a&&a.out&&r.dis!=="sent")o.push({r,w:"dis"})});return o}
function refTxt(r,w){const n=P(r.pid).name,d=rname(r.ref),a=radm(r);
 if(w==="dis")return `Dear Dr. ${d}, ${n}, whom you referred, was discharged from ${HOSP} on ${fd(a?.out)}.${a?.review?" Follow-up is planned on "+fd(a.review)+".":""} The discharge summary is with the parents. Thank you for your trust. – Teggi Hospital, ${PH}`;
 if(r.kind==="OPD")return `Dear Dr. ${d}, thank you for referring ${n}. The child was seen at Teggi Hospital OPD on ${fd(r.date)}. – Teggi Hospital, ${PH}`;
 return `Dear Dr. ${d}, thank you for referring ${n} to ${HOSP}. The child was admitted on ${fd(a?.date||r.date)} under ${a?.doctor||"our team"}. We will update you at discharge. – Teggi Hospital, ${PH}`}

const gaps=a=>{const t=today(),c=(a.chart||[]).filter(x=>String(x.at).slice(0,10)===t),g=[];if(!c.some(x=>x.note)&&!(a.notes||[]).some(n=>n.at.slice(0,10)===t))g.push("Progress note");if(!c.some(x=>num(x.wt)))g.push("Weight");if(!a.orders)g.push("Orders unsigned");if(!a.consent&&!(a.consents||[]).some(c=>c.type==="adm"))g.push("Consent form");return g};
function disMiss(a){const lp=all("labs").some(l=>l.pid===a.pid&&l.date>=a.date&&l.st!=="reported"&&l.st!=="cancelled"),bl=all("bills").filter(b=>b.aid===a.id&&!b.void&&b.kind!=="pharmacy");return [(a.sum|0)<3&&"Summary "+SUM[a.sum|0].toLowerCase(),lp&&"Lab report pending",!a.pharm&&"Pharmacy returns",!bl.length?"Final bill not made":bl.some(b=>b.due>0)&&"Bill not settled"].filter(Boolean)}
function caseChk(a){const g=gaps(a),pl=!!a.plan,m=pl?disMiss(a):[],id=esc(a.id),cl=can("clinical");
 return `<div class="card"><h3>Case sheet today</h3><div class="chk"><span class="tag ${g.includes("Progress note")?"r":"g"}">Progress note ${g.includes("Progress note")?"missing":"done"}</span><span class="tag ${g.includes("Weight")?"r":"g"}">Weight ${g.includes("Weight")?"missing":"done"}</span><button data-a="adTog" data-id="${id}|orders" aria-pressed="${!!a.orders}" ${cl?"":"disabled"}>Orders signed</button><button data-a="adTog" data-id="${id}|consent" aria-pressed="${!!a.consent}" ${cl?"":"disabled"}>Consent form</button></div><small>Progress note and weight are taken from today's chart entries.</small>
 ${pl?`<h3 style="margin-top:12px">Discharge readiness</h3><div class="s">Discharge summary</div><div class="steps">${SUM.map((s,i)=>`<button data-a="adSum" data-id="${id}|${i}" aria-pressed="${(a.sum|0)===i}" ${cl?"":"disabled"}>${s}</button>`).join("")}</div><div class="chk"><button data-a="adTog" data-id="${id}|pharm" aria-pressed="${!!a.pharm}" ${can("ipd")?"":"disabled"}>Pharmacy returns done</button></div><div>${m.length?m.map(x=>`<span class="tag r">${esc(x)}</span>`).join(" "):`<span class="tag g">Ready to go home</span>`}</div><div class="row" style="margin-top:8px">${btn("adPlan","Not today",a.id+"|")}</div>`:`<div class="row" style="margin-top:8px">${btn("adPlan","Mark discharge planned",a.id+"|1","o")}</div>`}</div>`}

function fuRow(f){const p=P(f.pid),o=fopen(f),t=today(),od=o&&f.due<t?diff(f.due,t):0;
 return `<div class="li"><span class="tok">${esc(sd(f.due))}</span><div>${ptBtn(f.pid)} <small>${esc(age(p))}</small><div>${esc(f.type)} ${od?`<span class="tag r">${od} d overdue</span>`:o&&f.due===t?`<span class="tag y">Today</span>`:""} ${f.st!=="Due"?`<span class="tag ${o?"":"g"}">${esc(f.st)}</span>`:""} ${flagT(f.pid,f)}</div><div class="s">${esc(p.guard||"")} ${tel(p.phone)}${f.tries?" · "+f.tries+" call attempt"+(f.tries>1?"s":""):""}${f.note?" · "+esc(f.note):""}</div></div>
 ${o?`<div class="row">${waBtn(f.pid,fuMsg(f),"fuRem",f.id)}${btn("fuSt","Came",f.id+"|Came","p")}${btn("fuSt","Confirmed",f.id+"|Confirmed")}${btn("fuNr","Not reachable",f.id)}${btn("fuEd","Change date",f.id)}${btn("fuSt","Cancel",f.id+"|Cancelled","x")}</div>`:""}</div>`}
function callRow(c){return `<div class="li"><span class="tok">${new Date(c.at||0).toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit"})}</span><div><b>${esc(c.caller)}</b> ${c.pid?"for "+ptBtn(c.pid)+" "+flagT(c.pid):""}<div>${esc(c.reason||"")}${c.note?" · "+esc(c.note):""}</div><div class="s">${tel(c.phone)} · ${esc(sd(c.day))}</div></div><div class="row">${c.cb==="Yes"&&!c.done?btn("callDone","Called back",c.id,"p"):c.cb==="Yes"?`<span class="tag g">Called back</span>`:""}${btn("callEd","Edit",c.id)}</div></div>`}
const itemRow=it=>it.k==="call"?callRow(it.x):fuRow(it.x);
function refRows(){const q2=qs.toLowerCase();return all("referrals").filter(r=>!rmon||String(r.date).slice(0,7)===rmon).map(r=>{const p=P(r.pid),d=D.refs[r.ref]||{},a=radm(r);return {r,p,d,a,txt:[p.name,p.uhid,p.place,d.name,d.clinic,d.place,a?.ip].join(" ").toLowerCase()}}).filter(x=>!q2||x.txt.includes(q2)).sort((x,y)=>x.r.date<y.r.date?1:-1)}
function refRegister(){const rows=refRows(),months=[...new Set(all("referrals").map(r=>String(r.date).slice(0,7)))].sort().reverse(),mname=m=>parse(m+"-01").toLocaleDateString("en-IN",{month:"long",year:"numeric"});
 return `<div class="row" style="margin:8px 0"><input id="q" class="q" placeholder="Search patient, doctor, place, IP no" aria-label="Search referrals" value="${esc(qs)}"><select class="q" style="max-width:220px" aria-label="Month" data-rmon><option value="">All months</option>${months.map(m=>`<option value="${m}" ${m===rmon?"selected":""}>${esc(mname(m))}</option>`).join("")}</select>${btn("refCsv","Download list")}</div><p class="s">${rows.length} referral${rows.length===1?"":"s"}. Added automatically from registration, OPD tokens and admissions.</p>
 <div class="scroll"><table><tr><th>Date</th><th>Patient</th><th>UHID</th><th>Patient's place</th><th>Referring doctor</th><th>Clinic, place</th><th>Doctor's mobile</th><th>Came for</th><th>IP no</th><th>Admitted</th><th>Discharged</th><th>Update sent</th></tr>${rows.slice(0,300).map(({r,p,d,a})=>`<tr><td>${esc(sd(r.date))}</td><td>${ptBtn(r.pid)}</td><td>${esc(p.uhid||"")}</td><td>${esc(p.place||"")}</td><td>Dr. ${esc(d.name||"?")}</td><td>${esc([d.clinic,d.place].filter(Boolean).join(", "))}</td><td>${esc(d.phone||"")}</td><td>${a?"Admission":"OPD"}</td><td>${esc(a?.ip||"")}</td><td>${a?esc(fd(a.date)):""}</td><td>${a?.out?esc(fd(a.out)):a?`<span class="tag y">In ward</span>`:""}</td><td>${[r.adm==="sent"?"Visit/admission":"",r.dis==="sent"?"Discharge":""].filter(Boolean).join(", ")||"—"}</td></tr>`).join("")||`<tr><td colspan="12">No referrals${rmon||qs?" match":" yet"}.</td></tr>`}</table></div>${rows.length>300?`<small>Showing the latest 300. Use search or month to narrow.</small>`:""}`}
function refRow({r,w}){const p=P(r.pid),d=D.refs[r.ref]||{},st=r[w]||"pending",lbl=w==="dis"?"Discharge update":r.kind==="OPD"?"OPD visit update":"Admission update",m=refTxt(r,w);
 return `<div class="li"><span class="tok">${esc(sd(r.date))}</span><div>${ptBtn(r.pid)} <small>referred by</small> <b>Dr. ${esc(d.name||"?")}</b> <small>${esc([d.clinic,d.place].filter(Boolean).join(", "))}</small><div>${lbl} <span class="tag ${st==="approved"?"g":"y"}">${st==="approved"?"Doctor approved":"Waiting for treating doctor"}</span></div>
 ${yes(p.cRef)?`<div class="msgp">${esc(m)}</div>`:`<div class="warn">No parent consent to share. Do not send. Record consent in the patient's details first.</div>`}</div>
 ${yes(p.cRef)?`<div class="row">${st!=="approved"?(btn("refOk","Doctor approved",r.id+"|"+w,"p")||`<span class="tag y">Treating doctor approves</span>`):!ok("refSent")?"":d.phone?`<a class="b wa" href="${esc(wa(d.phone,m))}" target="_blank" rel="noopener" data-a="refSent" data-id="${esc(r.id)}|${w}">Send on WhatsApp</a>`:btn("refDoc","Add doctor's phone",r.ref)}</div>`:`<div class="row">${btn("edit","Patient details",r.pid)}</div>`}</div>`}
function vaxTab(id){const p=P(id);if(!p.dob)return "<small>Enter the date of birth to see the vaccine schedule.</small>";const g={};vaxOf(id).forEach(x=>g[x.n]=x);const t=today(),V2=S.vaccines||[],groups=[...new Set(V2.map(v=>v.a))];
 return `<div class="row" style="margin:8px 0">${btn("vaxGive","Record vaccines given",id,"p")}</div><small>Schedule from Settings, based on IAP. Green is given, red is due or overdue.</small>`+groups.map(a=>{const vs=V2.filter(v=>v.a===a),due=addD(p.dob,num(vs[0].d));return `<div class="li"><span class="tok">${esc(a)}</span><div><div class="s">Due ${fd(due)}</div>${vs.map(v=>{const x=g[v.n],dd=addD(p.dob,num(v.d));return `<span class="tag ${x?"g":dd<=t?"r":""}">${esc(v.n)}${x?" · "+esc(sd(x.date))+(x.where==="Given elsewhere"?" elsewhere":""):""}</span>`}).join(" ")}</div></div>`}).join("")+(vaxOf(id).filter(x=>!V2.some(v=>v.n===x.n)).map(x=>`<span class="tag g">${esc(x.n)} · ${esc(sd(x.date))}</span>`).join(" "))}
function svcPending(id){const s=all("svcs").filter(x=>x.pid===id&&!x.billed),v=all("vax").filter(x=>x.pid===id&&!x.billed&&num(x.price)>0);if(!s.length&&!v.length)return "";return `<div class="card"><h3>Not billed yet</h3>${s.map(x=>`<div>${esc(x.name)} × ${x.qty} ${x.price?inr(x.price):""} <small>${esc(sd(x.date))}</small> ${btn("svcDel","Remove",x.id,"x")}</div>`).join("")}${v.map(x=>`<div>Vaccine: ${esc(x.n)} ${inr(x.price)} <small>${esc(sd(x.date))}</small></div>`).join("")}<small>These are added to the next bill automatically.</small></div>`}

/* forms */
function fuForm(id,f={}){form({t:(f.id?"Change follow-up, ":"Follow-up for ")+P(id||f.pid).name,v:f,f:[{k:"type",l:"Type",t:"select",o:FT},{k:"due",l:"Due date",t:"date",d:addD(today(),7),req:1},{k:"note",l:"Note (non-clinical)",w:1}],
 save:async r=>{if(r.due<today()&&!f.id)return "Due date is in the past.";await put("fu",{...f,...r,pid:f.pid||id,st:f.id&&f.due!==r.due?"Due":f.st||"Due",tries:f.id&&f.due!==r.due?0:f.tries||0});toast("Follow-up saved")}})}
function callForm(c={}){const pts=all("patients").map(p=>p.uhid+" "+p.name+(p.phone?" "+p.phone:""));
 form({t:c.id?"Edit call":"Log a phone call",v:{cb:"Yes",...c,pt:c.pid?P(c.pid).uhid+" "+P(c.pid).name:""},f:[{k:"caller",l:"Caller name",req:1},{k:"phone",l:"Phone",t:"tel",req:1},{k:"pt",l:"Patient (if registered)",w:1,list:pts,ph:"UHID or name"},{k:"reason",l:"Reason",t:"select",o:["Appointment","Timings / fees","Report enquiry","Vaccination","Symptoms – sent to doctor","Billing","Referral","Other"]},{k:"cb",l:"Call-back needed",t:"select",o:["Yes","No"]},{k:"note",l:"Note",w:1}],
 save:async r=>{if(r.phone.replace(/\D/g,"").length<10)return "Phone number looks too short.";let pi="";if(r.pt){const m=all("patients").find(p=>p.uhid.toLowerCase()===r.pt.split(" ")[0].toLowerCase());if(!m)return "Patient not found. Pick from the list or leave it empty.";pi=m.id}
  const {pt,...k}=r;await put("calls",{...c,...k,pid:pi,at:c.at||Date.now(),day:c.day||today(),done:c.done||false});toast("Call saved")}})}
function refDocForm(d={}){form({t:d.id?"Edit referring doctor":"Add referring doctor",v:d,f:[{k:"name",l:"Doctor's name (without Dr.)",req:1},{k:"clinic",l:"Clinic / hospital"},{k:"place",l:"Village / town"},{k:"phone",l:"Phone",t:"tel"},{k:"spec",l:"Speciality",w:1}],
 save:async r=>{r.name=r.name.replace(/^dr\.?\s*/i,"");if(all("refs").some(x=>x.id!==d.id&&x.name.toLowerCase()===r.name.toLowerCase()))return "This doctor is already in the list.";await put("refs",{...d,...r});toast("Saved")}})}
function replyForm(x={}){form({t:x.id?"Edit reply":"Add approved reply",v:x,x:x.id?`<button type="button" class="b x" data-f="del">Delete</button>`:"",act:async(a,r,d,shut)=>{if(arm("rd"+x.id,"Tap Delete again to remove this reply.")){await db.doc("replies/"+x.id).delete();delete D.replies[x.id];shut();render()}},f:[{k:"title",l:"Parent's question",req:1,w:1},{k:"cat",l:"Group",t:"select",o:["Timings","Vaccination","Fees","Directions","Reports","Other"]},{k:"en",l:"Reply in English",t:"area",w:1},{k:"kn",l:"Reply in Kannada",t:"area",w:1}],save:async r=>{await put("replies",{...x,...r});toast("Reply saved")}})}
function vaxForm(id){const p=P(id);if(!p.dob){toast("Enter the date of birth first.");ptForm(p);return}const t=today(),due=vaxDue(id).filter(v=>v.due<=addD(t,30));
 form({t:"Vaccines given, "+p.name,ok:"Save",f:[{t:"html",k:"i",h:allergy(p)},{k:"vs",t:"checks",l:"Doses given",o:(due.length?due:vaxDue(id)).map(v=>v.n),d:[]},{k:"other",l:"Other vaccine not in the list",w:1},...((S.vbrands||[]).length?[{k:"br",t:"checks",l:"Brand(s) used: billed at MRP, one per brand",o:S.vbrands.map(x=>x.n),d:[]}]:[]),{k:"date",l:"Date given",t:"date",d:t,req:1},{k:"batch",l:"Batch no."},{k:"where",l:"Where",t:"select",o:["Given here","Given elsewhere"]}],
 save:async r=>{const list=[...r.vs,...(r.other?[r.other]:[])];if(!list.length)return "Tick at least one dose.";if(r.date>t)return "Date is in the future.";
  const brs=r.br||[];for(const n of list){const v=(S.vaccines||[]).find(x=>x.n===n);await put("vax",{pid:id,n,date:r.date,batch:r.batch,where:r.where,price:r.where==="Given here"&&!brs.length?num(v?.p):0,billed:""})}
  for(const n of brs){const v=(S.vbrands||[]).find(x=>x.n===n);await put("vax",{pid:id,n,brand:true,date:r.date,batch:r.batch,where:r.where,price:r.where==="Given here"?num(v?.p):0,billed:""})}
  for(const f of all("fu"))if(f.pid===id&&f.type==="Vaccine"&&fopen(f))await mut("fu",f.id,d=>{d.st="Came";d.cameOn=t});toast(list.length+" dose"+(list.length>1?"s":"")+" recorded")}})}
function svcForm(id){const L=(S.services||[]).map(x=>x.n);
 form({t:"Add service, "+P(id).name,f:[{k:"name",l:"Service",t:"select",o:[...L,"Other"],req:1},{k:"other",l:"If other, name it"},{k:"qty",l:"Quantity / days",t:"num",d:1,req:1},{k:"price",l:"Rate ₹",t:"num",d:num((S.services||[])[0]?.p)||""},{k:"date",l:"Date",t:"date",d:today()}],
  ch:(r,d)=>{const s=d.querySelector("#f_name");if(s._l!==undefined&&s._l!==r.name){const v=(S.services||[]).find(x=>x.n===r.name);d.querySelector("#f_price").value=v&&num(v.p)?v.p:""}s._l=r.name},
  save:async r=>{const n=r.name==="Other"?r.other:r.name;if(!n)return "Name the service.";if(!num(r.qty))return "Enter a quantity.";await put("svcs",{pid:id,aid:admOf(id)?.id||"",name:n,qty:num(r.qty),price:num(r.price),date:r.date,billed:""});toast(n+" added. It goes on the next bill.")}})}

const ROLEL={receptionist:"Receptionist",nurse:"Nurse",labtech:"Lab technician",pharmacist:"Pharmacist"};
/* ---- administration: staff, permissions, activity ---- */
const ADM={users:null,perms:null,audit:null};
const TBL={patients:"Patient",visits:"OPD visit",admissions:"Admission",labs:"Lab test",bills:"Bill",stock:"Stock",fu:"Follow-up",calls:"Call",refs:"Referring doctor",referrals:"Referral",replies:"Reply",vax:"Vaccine",svcs:"Service",settings:"Settings",auth:""};
const AUTHL={login:"Signed in",logout:"Signed out",timeout:"Signed out after no activity (15 min staff, 30 min administrator)"};
const when=t=>new Date(t).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"});
const ADM_LOAD={
 backups:()=>bkLoad(),
 duty:()=>dutyLoad(),
 whatsapp:()=>waLoad(),
 users:async()=>{const [r,l]=await Promise.all([SB.from("profiles").select("*").order("created_at"),SB.from("audit").select("user_id,at").eq("action","login").order("at",{ascending:false}).limit(1000)]);if(r.error){toast(r.error.message);return}ADM.users=r.data;ADM.last={};(l.data||[]).forEach(x=>{if(!ADM.last[x.user_id])ADM.last[x.user_id]=x.at});if(view==="users")render()},
 perms:async()=>{const {data,error}=await SB.from("role_perms").select("*").in("role",Object.keys(ROLEL));if(error){toast(error.message);return}ADM.perms={};for(const r of data)(ADM.perms[r.role]||(ADM.perms[r.role]={}))[r.feature]=r.allowed;if(view==="perms")render()},
 activity:async()=>{const [a,u]=await Promise.all([SB.from("audit").select("*").order("at",{ascending:false}).limit(500),SB.from("profiles").select("id,name,email")]);if(a.error){toast(a.error.message);return}ADM.audit=a.data;ADM.names=Object.fromEntries((u.data||[]).map(x=>[x.id,x.name||x.email]));if(view==="activity")render()}
};

/* ---- OPD: printing, receipts, development guide, templates ---- */
const feeOf=t=>t==="review"?0:num(S.fees?.[t]??DEF.fees[t]??0);
const regOf=name=>{const line=String(S.regnos??DEF.regnos).split("\n").map(x=>x.split("|").map(y=>y.trim())).find(x=>x[0]&&x[0].toLowerCase()===String(name||"").toLowerCase());return {reg:line?.[1]||"",qual:line?.[2]||""}};
const HDR=`<div class="hd"><div><div class="hn">TEGGI HOSPITAL <span class="kn">ತೆಗ್ಗಿ ಆಸ್ಪತ್ರೆ</span></div><div class="hs">Mother &amp; Child Care · Creating Healthy Tomorrows</div></div><div class="ha">Gandhi Circle, Gandhi Nagar, Bilagi<br>Phone 7259990914</div></div>`;
const PCSS=`*{box-sizing:border-box}body{margin:0;font:10.5pt/1.45 "Noto Sans","Noto Sans Kannada","Nirmala UI",Tunga,Arial,sans-serif;color:#111}.kn{font-family:"Noto Sans Kannada","Nirmala UI",Tunga,"Noto Sans",sans-serif}
body.a5 .hn{font-size:13pt}body.a5 .hn .kn{font-size:11pt;display:block;margin:0}body.a5 .hs,body.a5 .ha{font-size:8pt}body.a5 .pg{padding:8mm 10mm}body.a5{font-size:9.5pt}
.pg{padding:12mm 14mm}.hd{display:flex;justify-content:space-between;gap:10mm;border-bottom:2.5px solid #e7843c;padding-bottom:3mm;margin-bottom:4mm}.hn{font-size:17pt;font-weight:700;color:#1d6468}.hn .kn{font-size:13pt;margin-left:6px}.hs{font-size:9pt;color:#444}.ha{text-align:right;font-size:9pt;color:#333}
h2{font-size:13pt;margin:0 0 3mm}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1mm 6mm;margin-bottom:3mm}.lbl{color:#555;font-size:8.5pt}.sec{margin:3mm 0}.sec b.t{display:block;font-size:9.5pt;color:#1d6468;border-bottom:1px solid #ddd;margin-bottom:1mm}
table{width:100%;border-collapse:collapse;font-size:10pt}th,td{text-align:left;padding:1.5mm 2mm;border-bottom:1px solid #ddd;vertical-align:top}th{font-size:8.5pt;color:#555}
.rxs{font-size:18pt;font-weight:700;color:#1d6468;margin-right:2mm}.al{color:#b3261e;font-weight:700}.sign{margin-top:16mm;text-align:right}.sign .ln{display:inline-block;border-top:1px solid #333;padding-top:1mm;min-width:60mm;text-align:center}.ft{margin-top:6mm;font-size:8pt;color:#666;border-top:1px solid #ddd;padding-top:2mm}.pre{white-space:pre-wrap}.phhd{text-align:center;border-bottom:2px solid #14524c;padding-bottom:2mm;margin-bottom:2mm;font-size:8.5pt;line-height:1.35}.phn{font-size:15pt;font-weight:800;color:#14524c;letter-spacing:.3px}.ph{font-size:8.5pt}.ph .hn{font-size:13pt}.phh{font-size:8.5pt;margin:1mm 0 2mm}.ph h2{font-size:11pt;margin:2mm 0}.phm{width:100%;font-size:8.5pt;margin-bottom:2mm}.pht th,.pht td{padding:1mm 1.2mm}.phg{width:60%;margin-top:2mm}.phf{display:flex;justify-content:space-between;align-items:end;margin-top:4mm}.sgn{text-align:center;min-width:35mm;border-top:1px solid #999;padding-top:1mm}.lab{width:50mm;height:25mm;padding:1.2mm 2mm;box-sizing:border-box;overflow:hidden;break-after:page;font-family:Arial,sans-serif;line-height:1.2}.lh{font-size:6.5pt}.ln2{font-size:10pt;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lm{font-size:7pt}.lt{font-size:9pt;font-weight:700;white-space:nowrap;overflow:hidden}.sign.two{display:flex;justify-content:space-between;gap:20mm}.sign.two .ln{flex:1}.rt tr.fl td{font-weight:700}.fg{color:#c0392b;font-weight:700;font-size:9pt}.lt2{margin-top:2mm}.cons1{break-inside:avoid;border:1px solid #ccc;border-radius:2mm;padding:3mm 4mm;margin:3mm 0}.cons1 h3{margin:0 0 2mm;font-size:11pt}.cons1 p{margin:1.5mm 0;text-align:justify}.sigs{display:flex;gap:6mm;margin-top:3mm}.sigs>div{flex:1;text-align:center;font-size:9pt}.sigs img{height:16mm;max-width:100%;display:block;margin:0 auto;border-bottom:1px solid #555}.bt td.r,.bt th.r{text-align:right}.bt tr.gt td{border-top:1.5px solid #333}.pb{break-before:page}.nt{margin:2mm 0;padding-bottom:1.5mm;border-bottom:1px dotted #bbb}.knr td{border-top:0;padding-top:0;color:#333;font-size:9.5pt}.dg{border:1.5px solid #c0392b;border-radius:3mm;padding:3mm 4mm;margin:4mm 0;display:grid;grid-template-columns:1fr 1fr;gap:3mm;break-inside:avoid}.dg ul{margin:1mm 0 0 5mm;padding-left:3mm}.dg .em{grid-column:1/-1;border-top:1px solid #e5b5ae;padding-top:2mm;font-size:11pt}.gn{font-size:8.5pt;color:#444}.ag{margin:1mm 0}.ag b{font-size:9.5pt}.ag ul{margin:.5mm 0 1mm 5mm;padding-left:3mm}.ag li{margin:0}`;
function printHtml(title,body,page){const pm=window.PDFMODE_GET?PDFMODE_GET():null,f=document.createElement("iframe");f.style.cssText=pm?"position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0":"position:fixed;width:0;height:0;border:0;right:0;bottom:0";document.body.append(f);
 const w=f.contentWindow;w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;700&family=Noto+Sans+Kannada:wght@400;700&display=block"><style>@page{size:${page||"A4"};margin:0}${PCSS}</style></head><body class="${page==="A5"?"a5":page==="A5 landscape"?"a5l":""}">${body}</body></html>`);w.document.close();
 const go=()=>{if(pm)return mkPdf(w,f,pm);try{w.focus();w.print()}catch(e){toast("Printing is not available here.")}setTimeout(()=>f.remove(),60000)};
 const fl=async()=>{const F=w.document.fonts;if(!F)return;await new Promise(r=>setTimeout(r,300));await Promise.all(["400 12px 'Noto Sans Kannada'","700 12px 'Noto Sans Kannada'","400 12px 'Noto Sans'","700 12px 'Noto Sans'"].map(x=>F.load(x,"ತೆಗ್ಗಿ ಆಸ್ಪತ್ರೆ Teggi").catch(()=>{})));await F.ready};
 Promise.race([fl(),new Promise(r=>setTimeout(r,4000))]).then(()=>setTimeout(go,200))}
function rxPrint(v){const p=P(v.pid),dr=regOf(v.doctor),vit=[v.wt&&"Weight "+v.wt+" kg",v.ht&&"Length/height "+v.ht+" cm",v.hc&&"HC "+v.hc+" cm",v.temp&&"Temp "+v.temp+" °C",v.hr&&"HR "+v.hr+"/min",v.rr&&"RR "+v.rr+"/min",v.spo2&&"SpO₂ "+v.spo2+"%",v.bp&&"BP "+v.bp].filter(Boolean).join(" · ");
 const S2=(t,x,cls)=>x?`<div class="sec"><b class="t">${t}</b><div class="pre ${cls||""}">${esc(x)}</div></div>`:"";
 printHtml("Prescription "+p.name,`<div class="pg">${HDR}<h2>Prescription <span style="font-weight:400;font-size:10pt;color:#555">· ${esc(fd(v.date))}${v.tok?" · Token "+esc(v.tok):""}</span></h2>
 <div class="grid"><div><div class="lbl">Patient</div><b>${esc(p.name)}</b></div><div><div class="lbl">UHID</div>${esc(p.uhid||"")}</div><div><div class="lbl">Age / sex</div>${esc([age(p),p.sex].filter(Boolean).join(" / "))}</div>
 <div><div class="lbl">Parent / guardian</div>${esc(p.guard||p.fname||"")}</div><div><div class="lbl">Mobile</div>${esc(p.phone||"")}</div><div><div class="lbl">Place</div>${esc(p.place||"")}</div></div>
 ${p.allergy?`<div class="al">Allergy: ${esc(p.allergy)}</div>`:""}${vit?`<div class="sec"><b class="t">Vitals</b>${esc(vit)}</div>`:""}
 ${S2("Complaints",v.complaint)}${S2("History",v.hist)}${S2("Examination",v.exam)}${S2("Diagnosis",[v.dx,v.dx2].filter(Boolean).join("\n"))}${v.devst||v.devmiss?.length?`<div class="sec"><b class="t">Development</b>${esc([v.devst,v.devnote].filter(Boolean).join(" – "))}${v.devmiss?.length?`<div><small>Not yet seen (${esc(v.devmiss[0].split(": ")[0])}): ${esc(v.devmiss.map(x=>x.split(": ").slice(1).join(": ")).join("; "))}</small></div>`:""}</div>`:""}${v.vaxst?`<div class="sec"><b class="t">Immunisation</b>${esc(v.vaxst)}${v.vaxst==="Due – advised"&&vaxStatus(v.pid).due.length?": "+esc(vaxStatus(v.pid).due.join(", ")):""}${VXKN[v.vaxst]?` <span class="kn">(${VXKN[v.vaxst]})</span>`:""}</div>`:""}
 ${v.rx?.length?`<div class="sec"><b class="t"><span class="rxs">℞</span>Medicines</b>${rxTable(v.rx)}</div>`:""}
 ${v.tests?.length?S2("Investigations advised",v.tests.join(", ")):""}${advHtml(v)}
 ${v.review?`<div class="sec"><b class="t">Review</b>${esc(fd(v.review))} <span class="kn">(ಮರುಭೇಟಿ ದಿನಾಂಕ)</span></div>`:""}
 <div class="sign"><div class="ln">${sigImg(v.doctor,"rx")}<b>${esc(v.doctor||"")}</b>${dr.qual?`<br>${esc(dr.qual)}`:""}${dr.reg?`<br>Reg. No. ${esc(dr.reg)}`:""}</div></div>
 <div class="ft">In an emergency, come to the hospital at once or call 7259990914. <span class="kn">ತುರ್ತು ಸಂದರ್ಭದಲ್ಲಿ ತಕ್ಷಣ ಆಸ್ಪತ್ರೆಗೆ ಬನ್ನಿ.</span></div></div>`,"A4")}
const words=n=>{n=Math.round(num(n));if(!n)return "Zero";const a=["","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve","Thirteen","Fourteen","Fifteen","Sixteen","Seventeen","Eighteen","Nineteen"],b=["","","Twenty","Thirty","Forty","Fifty","Sixty","Seventy","Eighty","Ninety"],two=x=>x<20?a[x]:b[Math.floor(x/10)]+(x%10?" "+a[x%10]:""),three=x=>(x>=100?a[Math.floor(x/100)]+" Hundred"+(x%100?" ":""):"")+(x%100?two(x%100):"");
 let s="";const cr=Math.floor(n/1e7),l=Math.floor(n/1e5)%100,th=Math.floor(n/1e3)%100,h=n%1000;if(cr)s+=three(cr)+" Crore ";if(l)s+=two(l)+" Lakh ";if(th)s+=two(th)+" Thousand ";if(h)s+=three(h);return s.trim()};
function receiptPrintOld(v){const p=P(v.pid),no="OPD-"+String(v.date).slice(2).replace(/-/g,"")+"-"+v.tok;
 printHtml("Receipt "+no,`<div class="pg" style="padding:10mm 12mm">${HDR}<h2>OPD fee receipt</h2>
 <div class="grid"><div><div class="lbl">Receipt no.</div><b>${esc(no)}</b></div><div><div class="lbl">Date</div>${esc(fd(v.date))} ${esc(v.time||"")}</div><div><div class="lbl">Token</div>${esc(v.tok)}</div>
 <div><div class="lbl">Patient</div><b>${esc(p.name)}</b></div><div><div class="lbl">UHID</div>${esc(p.uhid||"")}</div><div><div class="lbl">Age / sex</div>${esc([age(p),p.sex].filter(Boolean).join(" / "))}</div></div>
 <table><tr><th>Description</th><th>Doctor</th><th style="text-align:right">Amount</th></tr><tr><td>${esc(VT[v.type]||"OPD consultation")}</td><td>${esc(v.doctor||"")}</td><td style="text-align:right">₹ ${esc(num(v.fee).toLocaleString("en-IN"))}</td></tr>
 <tr><th colspan="2">Total paid (${esc(v.mode||"")})</th><th style="text-align:right;font-size:12pt">₹ ${esc(num(v.fee).toLocaleString("en-IN"))}</th></tr></table>
 <p>Rupees ${esc(words(v.fee))} only.</p><div class="sign" style="margin-top:12mm"><div class="ln">Received by ${esc(v.by||"")}</div></div><div class="ft">Computer-generated receipt. Thank you.</div></div>`,"A5")}
function devHint(n){if(n==null)return "";const L=[[42,"Fixes and follows faces, startles to sound, social smile by 6 weeks"],[120,"Social smile, cooing, head control by 3–4 months"],[210,"Rolls over, reaches for objects, laughs; sits with support by 6 months"],[300,"Sits without support, transfers objects, babbles (ma/da), stranger anxiety by 9 months"],[450,"Pulls to stand, first steps, pincer grasp, 1–2 meaningful words, waves bye-bye by 12 months"],[600,"Walks alone by 15–18 months, scribbles, several words, points to show"],[900,"Runs, kicks a ball, 2-word phrases and follows simple commands by 2 years"],[1460,"Climbs stairs alternating feet, rides a tricycle, short sentences, plays with others by 3 years"],[2190,"Hops, copies a circle and cross, tells a story, dresses self by 4–5 years"]];const x=L.find(y=>n<y[0]);return x?x[1]:"School age: ask about school performance, behaviour, vision and hearing"}
const tpls=()=>Array.isArray(S.templates)?S.templates:[];
async function saveTemplate(name,r){if(!isAdmin())return "Only the administrator can save templates.";const t={n:name,dx:r.dx||"",dx2:r.dx2||"",advsel:r.advsel||[],rx:r.rx||[],advice:r.advice||"",adviceKn:r.adviceKn||"",tests:r.tests||[]},list=tpls().filter(x=>x.n.toLowerCase()!==name.toLowerCase());const n2={...S,templates:[...list,t].sort((a,b)=>a.n.localeCompare(b.n))};await db.doc("settings/main").set(n2);S=n2;toast("Template "+name+" saved")}
function drugList(){MEDM=medMaster();const mk=(id,L)=>{let x=document.getElementById(id);if(!x){x=document.createElement("datalist");x.id=id;document.body.append(x)}x.innerHTML=[...new Set(L.filter(Boolean))].slice(0,2000).map(n=>id==="dl_drugs"?medOpt(n):`<option value="${esc(n)}">`).join("")};medStkBuild();const V=[...MEDM.values()];
 mk("dl_drugs",[...MEDM.keys()]);mk("dl_gen",V.map(o=>o.drug).sort());mk("dl_brand",V.map(o=>o.brand).sort());mk("dl_str",V.map(o=>o.strength).sort());mk("dl_dur",DUR0)}

/* ---- views ---- */
const NAVG=[["Today",[["owner","My day (phone)"],["home","Dashboard"],["today","OPD & beds"],["wards","Bed board"],["patients","Patients"],["closing","Close my shift"]]],["Inpatients",[["ipdl","IPD list"],["round","Medicine round"],["ho","Shift handover"],["vacc","Vaccines"],["surg","Cross-referrals"],["refer","Referrals"]]],["Billing & services",[["money","Billing"],["pharmacy","Pharmacy"],["lab","Lab"],["tpa","TPA & schemes"],["pkgs","Packages"],["reports","Reports"],["exp","Expenses"]]],["Families & records",[["fups","Follow-ups"],["calls","Calls"],["whatsapp","WhatsApp reminders"],["replies","Approved replies"],["more","Records & tools"],["backups","Backups"]]],["Hospital upkeep",[["equip","Equipment"],["hk","Housekeeping"],["o2","Oxygen cylinders"],["quality","Quality registers"],["crit","Critical values"],["settings","Settings"]]],["Staff & admin",[["users","Staff & roles"],["duty","Duty & attendance"],["payroll","Salaries & payouts"],["drs","Doctor details"],["perms","Permissions"],["activity","Activity log"],["use","Screen use"]]]];
const VNEED={settings:"admin",payroll:"admin",exp:"admin",dstmt:"pharmacy",closing:"billing",owner:"admin",fups:"frontdesk",calls:"frontdesk",vacc:"vaccines",lab:"lab",pharmacy:"pharmacy",money:"billing",refer:"referrals",users:"admin",perms:"admin",activity:"admin",use:"admin",duty:"admin",whatsapp:"admin",tpa:"billing",pkgs:"admin",drs:"admin",backups:"admin",crit:"admin",reports:"reports"};
const NAVSHORT=()=>NAVG.flatMap(g=>g[1]).filter(([k])=>viewOk(k)).length<=5;
const viewOk=v=>(!VNEED[v]||can(VNEED[v]))&&menuOk(v);
const TITLE=Object.fromEntries(NAVG.flatMap(g=>g[1]));TITLE.pt="Patient";
const V={
 today(){const t=today(),vs=all("visits").filter(v=>v.date===t&&v.st!=="cancelled").sort((a,b)=>a.tok-b.tok),w=vs.filter(v=>v.st==="waiting"),ad=inAdm(),tb=WARDS.reduce((s,x)=>s+beds(x).length,0),c=money(t,t),rv=[...all("visits"),...all("admissions")].filter(v=>v.review===t&&!vs.some(z=>z.pid===v.pid)),B=`<section class="sec"><div class="row"><h2 class="sp">Beds</h2>${S.set?"":`<small>Bed counts are assumed.</small>${btn("set","Set yours")}`}</div>${WALL().filter(x=>beds(x).length).map(W=>{const B=beds(W);return `<div class="ward"><h3>${W} <small>${B.filter(b=>occ(W,b)).length} of ${B.length}</small></h3><div class="beds">${B.map(b=>{const a=occ(W,b);return a?`<button class="bed on ${W==="NICU"?"n":""}" data-a="ipd" data-id="${esc(a.id)}"><b>${b}</b><em>${esc(P(a.pid).name)}</em><em>${esc(a.ip)} · Day ${diff(a.date,t)+1}</em>${(()=>{const v=vitDue(a);return v&&v.cls?`<em class="vd ${v.cls}">${v.cls==="r"?"Vitals overdue":"Vitals due"}</em>`:""})()}</button>`:(ok("bedadm")?`<button class="bed" data-a="bedadm" data-id="${W}|${b}"><b>${b}</b>Free</button>`:`<span class="bed"><b>${b}</b>Free</span>`)}).join("")}</div></div>`}).join("")}</section>`,Q=opdQueue(vs,w);
  return `<div class="row top"><div class="sp"><h1>Today</h1><small>${parse(t).toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})}</small></div>${btn("token","OPD token","","p")}${btn("newadm","Admit","","o")}</div>
  <div class="kp"><div><b>${w.length}</b><span>waiting in OPD</span></div><div><b>${ad.length} of ${tb}</b><span>beds in use</span></div><div><b>${inr(c.h.tot)}</b><span>hospital collection</span></div><div><b>${inr(c.p.tot)}</b><span>pharmacy collection</span></div></div>
  ${ready&&!all("patients").length?`<div class="empty"><h2>Start with your first patient</h2><p>Register a patient with OPD token or Admit. To try everything first, load made-up sample patients. You can remove them in one tap.</p><div class="row">${btn("seed","Load sample patients","","o")}${btn("set","Set beds and fees")}</div></div>`:""}
  ${w.length?Q+B:B+Q}
  ${rv.length?`<section class="sec"><h2>Reviews due today</h2>${rv.map(v=>`<div class="li"><span class="tok">${esc(P(v.pid).uhid)}</span><div>${ptBtn(v.pid)}<div class="s">${esc(v.fdx||v.dx||"")} ${P(v.pid).phone?`<a href="tel:${esc(P(v.pid).phone)}">${esc(P(v.pid).phone)}</a>`:""}</div></div></div>`).join("")}</section>`:""}`},
 patients(){return `<div class="row top"><h1 class="sp">Patients</h1>${btn("newpt","Register patient","","p")}</div><input id="q" class="q" placeholder="Search name, UHID, phone, village" aria-label="Search patients" value="${esc(qs)}"><div id="list"></div>`},
 pt(){const p=P(pid),a=admOf(pid),last=all("admissions").filter(x=>x.pid===pid).sort((x,y)=>x.date<y.date?1:-1),W=lastWt(pid),kids=all("patients").filter(x=>x.motherId===pid),bl=all("bills").filter(b=>b.pid===pid).sort((x,y)=>x.no<y.no?1:-1),vs=all("visits").filter(v=>v.pid===pid).sort((x,y)=>(x.date+x.time)<(y.date+y.time)?1:-1),lb=all("labs").filter(l=>l.pid===pid).sort((x,y)=>x.date<y.date?1:-1),due=bl.reduce((s,b)=>s+(b.void?0:num(b.due)),0);
  return `<div class="row">${btn("back","Back")}<span class="sp"></span>${btn("ptMerge","Merge duplicate",pid)}${btn("edit","Edit details",pid)}</div>${p.merged?`<div class="card warn">This record was merged into ${ptBtn(p.merged)}. Open that record instead.</div>`:""}<div class="top pthead" style="margin-top:12px"><div class="ptmain"><h1>${p.title&&p.title!=="B/o"?`<small class="s">${esc(p.title)}</small> `:""}${esc(p.name)}</h1><div>${meta(p)}</div><div class="row" style="margin-top:6px">${a?`<span class="tag y">IP no ${esc(a.ip)} · ${a.ward}, bed ${esc(a.bed)}</span>`:""}${W.length?`<span class="tag">${W[W.length-1][1]} kg</span>`:""}${p.blood?`<span class="tag">${p.blood}</span>`:""}${due?`<span class="tag r">${inr(due)} due</span>`:""}${p.phone?`<a href="tel:${esc(p.phone)}">${esc(p.phone)}</a>`:""}${p.motherId?`<span>Mother: ${ptBtn(p.motherId)}</span>`:""}${yes(p.cWA)?`<span class="tag g">WhatsApp OK</span>`:`<span class="tag">No WhatsApp consent</span>`}${yes(p.cRef)?`<span class="tag g">Can share with referrer</span>`:""}${kids.map(k=>`<span>Baby: ${ptBtn(k.id)}</span>`).join("")}</div>${p.vip||p.care?`<div>${p.vip?`<span class="tag y">VIP</span> `:""}${p.care?`<span class="tag r">Handle with care</span>`:""}</div>`:""}${pkgCard(p)}${allergy(p)}${critCard(p)}${biliCard(p)}${sbCard(p)}${p.verify?`<div class="warn">Details need to be verified.</div>`:""}${ptInfo(p)}</div></div>
  <div class="row">${btn("tok1","OPD token",pid,"p")}${a?"":btn("adm1","Admit",pid,"o")}${btn("ord","Order tests",pid)}${btn("bill1",a?"Final bill":"Make bill",pid)}${btn("sale1","Pharmacy sale",pid)}${btn("vaxGive","Vaccines given",pid)}${btn("svc1","Add service",pid)}${btn("pkgSell","Sell package",pid)}${btn("fuNew1","Follow-up",pid)}${btn("calc","Dose calculator",pid)}${btn("label","Print label",pid)}${p.sex==="Female"&&(days(p)??0)>4000?btn("baby","Add baby",pid):""}</div>
  <div class="tabs">${[["visits","OPD visits"],["ward","Ward stay"],["labs","Lab"],["vax","Vaccines"],["fu","Follow-ups"],["bills","Bills"],["growth","Growth"]].map(([k,l])=>`<button class="b" aria-pressed="${tab===k}" data-a="tab" data-id="${k}">${l}</button>`).join("")}</div>
  ${tab==="visits"?vs.map(vcard).join("")||"<small>No OPD visits yet.</small>":tab==="ward"?last.map(stay).join("")||"<small>Never admitted.</small>":tab==="labs"?lb.map(lcard).join("")||"<small>No tests yet.</small>":tab==="bills"?svcPending(pid)+(bl.map(bcard).join("")||"<small>No bills yet.</small>"):tab==="vax"?vaxTab(pid):tab==="fu"?(all("fu").filter(f=>f.pid===pid).sort((a,b)=>a.due<b.due?1:-1).map(fuRow).join("")||"<small>No follow-ups.</small>"):growth(W,p)}`},
 lab(){return labView()},
 pharmacy(){return phView()},
 wards(){return bbView()},dstmt(){return distStmtView()},closing(){return clView()},owner(){return ownView()},
 crit(){return isAdmin()?critView():"<p>Only the administrator can open this.</p>"},
 backups(){return isAdmin()?bkView():"<p>Only the administrator can open this.</p>"},
 drs(){return isAdmin()?drsView():"<p>Only the administrator can open this.</p>"},
 reports(){return repView()},
 ipdl(){return iplView()},
 tpa(){return tpaView()},
 pkgs(){return isAdmin()?pkgView():"<p>Only the administrator can open this.</p>"},
 whatsapp(){return isAdmin()?waView():"<p>Only the administrator can open this.</p>"},
 duty(){return isAdmin()?dutyView():"<p>Only the administrator can open the duty roster.</p>"},
 doses(){return isAdmin()?doseMaster():"<p>Only the administrator can open Dose master.</p>"},
 money(){const t=today(),f=addD(t,1-rng),m=money(f,t),du=dues().sort((a,b)=>b.due-a.due),bl=all("bills").filter(b=>b.date>=f).sort((a,b)=>a.no<b.no?1:-1),mx=Math.max(1,...Object.values(m.heads));
  return `<div class="row top"><h1 class="sp">Billing</h1>${btn("billnew","New bill","","p")}${btn("csv","Download collection CSV")}</div><div class="tabs">${[[1,"Today"],[7,"7 days"],[30,"30 days"],[90,"90 days"]].map(([n,l])=>`<button class="b" aria-pressed="${rng===n}" data-a="rng" data-id="${n}">${l}</button>`).join("")}</div>
  ${can("reports")?`<div class="scroll"><table><tr><th>Collected</th>${payM.map(x=>`<th class="r">${x}</th>`).join("")}<th class="r">Total</th></tr>${[["Hospital",m.h],["Pharmacy",m.p]].map(([l,o])=>`<tr><td>${l}</td>${payM.map(x=>`<td class="r">${inr(o[x]||0)}</td>`).join("")}<td class="r"><b>${inr(o.tot)}</b></td></tr>`).join("")}</table></div><small>Hospital includes OPD fees, advances and bill payments, minus refunds.</small>`:""}
  <div class="cols">${can("reports")?`<section class="sec"><h2>Billed by head</h2>${Object.entries(m.heads).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="bar"><span>${esc(k)}</span><i style="width:${v/mx*100}%"></i><b>${inr(v)}</b></div>`).join("")||"<small>Nothing billed in this period.</small>"}</section>`:""}<section class="sec"><h2>Dues, ${inr(du.reduce((s,b)=>s+b.due,0))}</h2>${du.map(bcard).join("")||"<small>No dues.</small>"}</section></div>${wardBilling()}<section class="sec"><h2>Bills</h2>${bl.slice(0,60).map(bcard).join("")||"<small>No bills in this period.</small>"}${bl.length>60?`<small>Showing the latest 60 of ${bl.length}.</small>`:""}</section>`},
 home(){const t=today(),ad=inAdm(),tb=WARDS.reduce((s,x)=>s+beds(x).length,0),c=money(t,t),du=dues().reduce((s,b)=>s+num(b.due),0),cl=callList(),rm=toRemind(),fo=all("fu").filter(fopen),vw=vaxWeek(),rp=refPending(),gp=ad.filter(a=>gaps(a).length),pl=ad.filter(a=>a.plan),wait=all("visits").filter(v=>v.date===t&&v.st==="waiting").length,lp=all("labs").filter(l=>l.st==="ordered"||l.st==="collected").length;
  const K=[[wait,"waiting in OPD","today"],[ad.length+" of "+tb,"beds in use","today"],...(can("reports")?[[inr(c.h.tot+c.p.tot),"collected today","money"],[inr(du),"dues outstanding","money"]]:[]),
   [cl.filter(x=>x.k==="call").length,"call-backs pending","calls",1],[fo.filter(f=>f.due===t).length,"follow-ups due today","fups"],[fo.filter(f=>f.due<t).length,"missed follow-ups","fups",1],[new Set(vw.filter(v=>v.od<=0).map(v=>v.pid)).size,"children due vaccines this week","vacc"],
   [rp.length,"referral updates pending","refer",1],[gp.length,"case sheets with gaps","today",1],[pl.length,"discharges planned","today"],[lp,"lab tests pending","lab"]];
  const s7=addD(t,-7),past=all("fu").filter(f=>f.due>=s7&&f.due<t&&f.st!=="Cancelled"),came=past.filter(f=>f.st==="Came").length;
  const wk=[[past.length?Math.round(came/past.length*100)+"%":"—","follow-up rate ("+came+" of "+past.length+" came)"],[all("visits").filter(v=>v.date>=s7&&v.st!=="cancelled").length,"OPD visits"],[all("admissions").filter(a=>a.date>=s7).length,"admissions"],[all("admissions").filter(a=>a.out&&a.out>=s7).length,"discharges"],[all("referrals").filter(r=>r.date>=s7).length,"referrals in"],[all("vax").filter(x=>x.date>=s7&&x.where!=="Given elsewhere").length,"vaccine doses given"]];
  return dutyBanner()+critBanner()+bkBanner()+pewsBanner()+biliBanner()+phBanner()+eqBanner()+revBanner()+qBanner()+hkBanner()+labKitBanner()+o2Banner()+surgBanner()+hoBanner()+`<div class="row top"><div class="sp"><h1>Teggi Hospital today</h1><small>${parse(t).toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})}</small></div>${btn("token","OPD token","","p")}${btn("newadm","Admit","","o")}${btn("callNew","Log call")}</div>
  <div class="kd">${K.filter(k=>viewOk(k[2])).map(([n,l,g,al])=>`<button data-a="nav" data-id="${g}" class="${al&&num(n)?"al":""}"><b>${esc(n)}</b><span>${l}</span></button>`).join("")}</div>
  <div class="cols"><section class="sec"><h2>Call list, most urgent first</h2><small>Call-backs and missed follow-ups. Newborns and recently discharged children come first.</small>${cl.length?cl.slice(0,8).map(itemRow).join("")+(cl.length>8?btn("nav","See all "+cl.length,"calls"):""):`<p class="empty">Nobody to call back right now.</p>`}</section>
  <section class="sec"><h2>Reminders to send</h2><small>Follow-ups in the next 2 days not yet reminded.</small>${rm.length?rm.slice(0,8).map(fuRow).join(""):`<p class="empty">All upcoming follow-ups are reminded.</p>`}</section></div>
  <div class="cols"><section class="sec"><h2>Discharges planned</h2>${pl.length?pl.map(a=>{const m=disMiss(a);return `<div class="li"><span class="tok">${esc(a.bed)}</span><div>${ptBtn(a.pid)}<div>${m.length?m.map(x=>`<span class="tag r">${esc(x)}</span>`).join(" "):`<span class="tag g">Ready to go home</span>`}</div></div></div>`}).join(""):`<p class="empty">No discharges planned.</p>`}</section>
  <section class="sec"><h2>Case-sheet gaps</h2>${gp.length?gp.map(a=>`<div class="li"><span class="tok">${esc(a.bed)}</span><div>${ptBtn(a.pid)}<div>${gaps(a).map(g=>`<span class="tag r">${g}</span>`).join(" ")}</div></div></div>`).join(""):`<p class="empty">${ad.length?"Every admitted child's file is complete today.":"No children admitted."}</p>`}</section></div>
  <div class="cols"><section class="sec"><h2>Referral updates pending</h2>${rp.length?rp.slice(0,6).map(({r,w})=>`<div class="li"><span class="tok">${esc(sd(r.date))}</span><div>${ptBtn(r.pid)} <small>Dr. ${esc(rname(r.ref))}</small><div><span class="tag y">${w==="dis"?"Discharge":r.kind==="OPD"?"OPD visit":"Admission"} update</span> ${r[w]==="approved"?`<span class="tag g">Approved, not sent</span>`:""}</div></div></div>`).join("")+btn("nav","Open referrals","refer"):`<p class="empty">Every referring doctor is up to date.</p>`}</section>
  <section class="sec"><h2>Vaccines due this week</h2>${vw.filter(v=>v.od<=0).length?[...new Set(vw.filter(v=>v.od<=0).map(v=>v.pid))].slice(0,6).map(id=>`<div class="li"><span class="tok">${esc(sd(vw.filter(v=>v.pid===id).reduce((m,v)=>v.due<m?v.due:m,"9999")))}</span><div>${ptBtn(id)}<div>${vw.filter(v=>v.pid===id&&v.od<=0).map(v=>`<span class="tag">${esc(v.n)}</span>`).join(" ")}</div></div></div>`).join("")+btn("nav","Open vaccines","vacc"):`<p class="empty">No vaccines due this week.</p>`}</section></div>
  <section class="sec"><h2>Last 7 days</h2><div class="kd">${wk.map(([n,l])=>`<button data-a="nav" data-id="home"><b>${esc(n)}</b><span>${esc(l)}</span></button>`).join("")}</div></section>`},
 fups(){const t=today(),A2=all("fu"),sets={"Today":A2.filter(f=>fopen(f)&&f.due===t),"Missed":A2.filter(f=>fopen(f)&&f.due<t),"This week":A2.filter(f=>fopen(f)&&f.due>t&&diff(t,f.due)<=7),"Later":A2.filter(f=>fopen(f)&&diff(t,f.due)>7),"Done":A2.filter(f=>!fopen(f))};
  let l=sets[ftab]||[];l.sort((a,b)=>ftab==="Missed"?fuScore(b)-fuScore(a):ftab==="Done"?(a.due<b.due?1:-1):(a.due<b.due?-1:1));if(ftab==="Done")l=l.slice(0,60);
  return `<div class="row top"><h1 class="sp">Follow-ups</h1>${btn("fuNew","Add follow-up","","p")}</div><small>Review dates from OPD and discharge are added here automatically. A follow-up closes by itself when the child gets an OPD token.</small><div class="tabs">${Object.keys(sets).map(k=>`<button class="b" aria-pressed="${ftab===k}" data-a="ftab" data-id="${k}">${k} (${sets[k].length})</button>`).join("")}</div>${l.map(fuRow).join("")||"<p class='empty'>Nothing here.</p>"}`},
 calls(){const cl=callList(),rc=all("calls").sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,40);
  return `<div class="row top"><h1 class="sp">Calls</h1>${btn("callNew","Log call","","p")}</div><section><h2>To call back, ${cl.length}</h2><small>Pending call-backs and missed follow-ups, newborns first.</small>${cl.map(itemRow).join("")||"<p class='empty'>Nobody to call back.</p>"}</section>${revSec()}<section class="sec"><h2>Recent calls</h2>${rc.map(callRow).join("")||"<p class='empty'>Log every incoming call: caller, phone, reason and whether a call-back is needed.</p>"}</section>`},
 vacc(){const vw=vaxWeek(),by={};vw.forEach(v=>(by[v.pid]=by[v.pid]||[]).push(v));const rows=Object.entries(by).sort((a,b)=>Math.max(...b[1].map(v=>v.od))-Math.max(...a[1].map(v=>v.od))),t=today(),gv=all("vax").filter(x=>x.date===t);
  return `<div class="row top"><h1 class="sp">Vaccines</h1></div><small>Children up to 16 years with doses due in the next 7 days or missed in the last 60 days, from date of birth and the schedule in Settings.</small>
  ${rows.map(([id,vs])=>{const p=P(id),od=Math.max(...vs.map(v=>v.od)),first=vs.reduce((m,v)=>v.due<m?v.due:m,vs[0].due),names=vs.map(v=>v.n).join(", ");return `<div class="li"><span class="tok">${esc(sd(first))}</span><div>${ptBtn(id)} <small>${esc(age(p))}</small> ${od>0?`<span class="tag r">${od} d overdue</span>`:""}<div>${vs.map(v=>`<span class="tag">${esc(v.n)}</span>`).join(" ")}</div><div class="s">${esc(p.guard||"")} ${tel(p.phone)}</div></div><div class="row">${waBtn(id,remind(id,"vaccination ("+names+")","ಲಸಿಕೆ ("+names+")",first<t?t:first),"vaxRem",id)}${btn("vaxGive","Record given",id,"p")}${btn("fuVax","Book date",id)}</div></div>`}).join("")||"<p class='empty'>No vaccines due or missed. Children need a date of birth to appear here.</p>"}
  <section class="sec"><h2>Given today, ${gv.length}</h2>${gv.map(x=>`<div class="li"><span class="tok">${esc(x.batch||"—")}</span><div>${ptBtn(x.pid)} <span class="tag g">${esc(x.n)}</span> <small>${esc(x.where)}</small></div></div>`).join("")||"<small>None yet.</small>"}</section>`},
 refer(){const rp=refPending();let body="";
  if(rtab==="Updates")body=rp.map(refRow).join("")||"<p class='empty'>No updates waiting. When a referred child is admitted, seen in OPD or discharged, the update appears here for the treating doctor to approve.</p>";
  else if(rtab==="Register")body=refRegister();
  else{const m=today().slice(0,7),cnt={},tot={};all("referrals").forEach(r=>{tot[r.ref]=(tot[r.ref]||0)+1;if(r.date.slice(0,7)===m)cnt[r.ref]=(cnt[r.ref]||0)+1});const ds=all("refs").filter(x=>!x.merged).sort((a,b)=>(cnt[b.id]||0)-(cnt[a.id]||0)||(tot[b.id]||0)-(tot[a.id]||0)),mx=Math.max(1,...Object.values(cnt));
   body=`<div class="row">${btn("refDoc","Add referring doctor","","p")}</div><h2 class="sec">This month by doctor</h2>${ds.filter(d=>cnt[d.id]).map(d=>`<div class="bar"><span>Dr. ${esc(d.name)}</span><i style="width:${cnt[d.id]/mx*100}%"></i><b>${cnt[d.id]}</b></div>`).join("")||"<small>No referrals this month.</small>"}<h2 class="sec">All referring doctors</h2>${ds.map(d=>`<div class="li"><span class="tok">${tot[d.id]||0}</span><div><b>Dr. ${esc(d.name)}</b> <small>${esc(d.spec||"")}</small><div class="s">${esc([d.clinic,d.place].filter(Boolean).join(", "))} ${tel(d.phone)}</div></div><div class="row">${btn("refDoc","Edit",d.id)}${btn("refMerge","Merge",d.id)}</div></div>`).join("")||"<p class='empty'>No doctors yet.</p>"}`}
  return `<div class="row top"><h1 class="sp">Referrals</h1></div><div class="tabs">${["Register","Updates","Doctors"].map(k=>`<button class="b" aria-pressed="${rtab===k}" data-a="rtab" data-id="${k}">${k}${k==="Updates"&&rp.length?" ("+rp.length+")":""}</button>`).join("")}</div>${body}<p class="s sec">Referring doctors get short clinical updates only, after the treating doctor approves and the parent has agreed. No payments are tracked against referrals.</p>`},
 replies(){const q=qs.toLowerCase(),rs=all("replies").filter(r=>!q||[r.title,r.en,r.kn,r.cat].join(" ").toLowerCase().includes(q)).sort((a,b)=>(a.created||0)-(b.created||0));
  const EN=`Please bring your child to Teggi Hospital emergency immediately. Our duty doctor has been informed. Hospital phone: ${PH}.`,KN=`ದಯವಿಟ್ಟು ನಿಮ್ಮ ಮಗುವನ್ನು ತಕ್ಷಣ ತೆಗ್ಗಿ ಆಸ್ಪತ್ರೆಯ ತುರ್ತು ವಿಭಾಗಕ್ಕೆ ಕರೆತನ್ನಿ. ಕರ್ತವ್ಯ ವೈದ್ಯರಿಗೆ ತಿಳಿಸಲಾಗಿದೆ. ಆಸ್ಪತ್ರೆ ದೂರವಾಣಿ: ${PH}.`;
  return `<div class="row top"><h1 class="sp">Approved replies</h1>${canEdit?btn("replyNew","Add reply","","p"):""}</div>
  <div class="emg"><h2>Do not answer. Send to the duty doctor now.</h2><p>If a parent mentions any of these, give no advice on phone or WhatsApp. Tell them to come to emergency and inform the duty doctor at once.</p><ul><li>Newborn not feeding, very sleepy or cold</li><li>Fast or difficult breathing, chest pulling in, blue lips</li><li>Fits or jerking</li><li>Fever in a baby under 3 months, or very high fever</li><li>Vomiting everything, blood in vomit or stool</li><li>Not waking up or not responding</li><li>Very few wet nappies, sunken eyes</li><li>Injury, burn, poisoning or something swallowed</li></ul><div class="row">${btn("copy","Copy English message",EN)}<button class="b kn" data-a="copy" data-id="${esc(KN)}">Copy Kannada message</button></div></div>
  <input id="q" class="q" style="margin-top:16px" placeholder="Search replies" aria-label="Search replies" value="${esc(qs)}">
  ${["Timings","Vaccination","Fees","Directions","Reports","Other"].map(cat=>{const g=rs.filter(r=>(r.cat||"Other")===cat);return g.length?`<h2 class="sec">${cat}</h2>${g.map(r=>`<div class="rp"><div class="row"><h3 class="sp">${esc(r.title)}</h3>${canEdit?btn("replyEd","Edit",r.id):""}</div>${r.en?`<p>${esc(r.en)}</p>`:""}${r.kn?`<p class="kn">${esc(r.kn)}</p>`:""}<div class="row">${r.en?btn("copy","Copy English",r.en):""}${r.kn?`<button class="b kn" data-a="copy" data-id="${esc(r.kn)}">Copy Kannada</button>`:""}</div></div>`).join("")}`:""}).join("")||"<p class='empty'>"+(q?"No reply matches.":"No approved replies yet.")+"</p>"}
  <p class="s sec">Only Dr. Teggi can add or change replies. Staff copy them as they are.</p>`},
 settings(){return setView()},
 equip(){return eqView()},
 quality(){return qView()}, exp(){return expxView()},
 use(){return useView()},
 ho(){return hoView()},
 surg(){return surgView()},
 round(){return roundView()},
 hk(){return hkView()},
 o2(){return o2View()},
 payroll(){return prView()},
 more(){const demo=COLS.some(c=>all(c).some(x=>x.demo));return `<h1 class="top">Records and tools</h1>${toolTiles()}
  <section class="sec"><h2>IPD register</h2><p class="s">Every admission, newest first. Search by name, UHID, IP number, diagnosis, place or referring doctor, or pick a month. Each record opens the full IPD page and reprints the discharge summary.</p>
  <div class="row"><input id="iregq" placeholder="Search IPD records" style="flex:1 1 240px;min-height:44px"><select id="iregm" style="min-height:44px"><option value="">All months</option>${[...new Set(all("admissions").map(a=>String(a.date).slice(0,7)))].sort().reverse().map(m=>`<option value="${m}">${esc(fd(m+"-01").replace(/^\d+ /,""))}</option>`).join("")}</select><span class="s" id="iregn"></span></div>
  <div id="ireg">${all("admissions").sort((a,b)=>a.date<b.date?1:-1).map(a=>{const p=P(a.pid);return `<div class="li" data-m="${esc(String(a.date).slice(0,7))}" data-t="${esc([p.name,p.uhid,a.ip,a.fdx||a.dx,p.place,a.refby,a.ward].join(" ").toLowerCase())}"><span class="tok">${esc(a.ip||"")}</span><div>${ptBtn(a.pid)}<div class="s">${esc(a.fdx||a.dx||"")} · ${esc(a.ward)} · ${fd(a.date)} to ${a.out?fd(a.out)+", "+esc(a.outc||""):"<b>still admitted</b>"}</div></div><div class="row">${btn("ipd","Open IPD page",a.id)}${a.out?btn("p_dis","Discharge summary",a.id):""}${btn("icase","Case sheet",a.id)}${btn("iwa","WhatsApp",a.id+"|case")}</div></div>`}).join("")||"<small>No admissions yet.</small>"}</div></section>
  ${isAdmin()?`<section class="sec"><h2>Sample patients</h2><p class="s" style="margin:4px 0 10px">Made-up records for training. Remove them before real use.</p>${demo?btn("unseed","Remove all sample records","","x"):btn("seed","Load sample patients")}</section>`:""}`},
 users(){const L2=ADM.users;if(!L2)return `<h1 class="top">Staff and roles</h1><p class="s">Loading…</p>`;const pend=L2.filter(u=>u.role==="pending"&&u.active),rest=L2.filter(u=>!(u.role==="pending"&&u.active));
  const row=u=>{const me=u.id===ME.id;return `<div class="li"><span class="tok">${esc((u.name||u.email||"?").slice(0,1).toUpperCase())}</span><div><b>${esc(u.name||"")}</b> ${me?`<span class="tag">You</span>`:""} ${u.owner?`<span class="tag g">Owner</span>`:""} ${u.active?"":`<span class="tag r">Blocked</span>`}<div class="s">${u.username?"Username <b>"+esc(u.username)+"</b> · phone "+esc(u.phone||""):esc(u.email||"")} · joined ${esc(String(u.created_at||"").slice(0,10))} · ${ADM.last?.[u.id]?"last signed in "+esc(when(ADM.last[u.id])):"not signed in yet"}</div><div>${u.role==="admin"?`<span class="tag y">Administrator</span>`:ROLEL[u.role]?`<span class="tag">${ROLEL[u.role]}</span>`:`<span class="tag r">Waiting for approval</span>`}</div></div>${me?"":u.owner?`<div class="s">Only the owner can change this account.</div>`:(u.role==="admin"&&!isOwner())?`<div class="s">Only the owner can change an administrator.</div>`:`<div class="row">${Object.entries(ROLEL).filter(([k])=>k!==u.role).map(([k,l],i)=>btn("uRole","Make "+l.toLowerCase(),u.id+"|"+k,u.role==="pending"&&!i?"p":"")).join("")}${u.role!=="admin"&&isOwner()?btn("uRole","Make administrator",u.id+"|admin"):""}${u.role!=="pending"?btn("uRole","Remove access",u.id+"|pending","x"):""}${u.username?btn("uPhone","Phone / reset password",u.id):""}${btn("uAct",u.active?"Block":"Unblock",u.id+"|"+(u.active?"0":"1"),u.active?"x":"")}</div>`}</div>`};
  return `<div class="row top"><h1 class="sp">Staff and roles</h1>${btn("uNew","Add staff","","p")}</div>
  <div class="card"><h3>How staff get a login</h3><p class="s">Tap <b>Add staff</b>, enter their full name, phone number and role. Their username is their <b>firstname.lastname</b> and their password is their <b>phone number</b>. Tell them both; they sign in on this website. At their first sign-in the app makes them choose their own password (at least 8 characters, not their phone number); after a reset it asks again. They can also change it later from the <b>Password</b> button at the top. Staff are signed out after 15 minutes without activity, the administrator after 30. If someone forgets it, or their phone number changes, tap <b>Phone / reset password</b>: the password goes back to their phone number. Never share one login between people: the activity log records who did what.</p><p class="s"><b>Administrators</b> see and do everything. Only the <b>owner</b> can make or remove an administrator, or reset an administrator's password.</p></div>
  ${pend.length?`<h2 class="sec">Waiting for approval, ${pend.length}</h2>${pend.map(row).join("")}`:""}<h2 class="sec">All staff</h2>${rest.map(row).join("")}`},
 perms(){const P2=ADM.perms;if(!P2)return `<h1 class="top">Permissions</h1><p class="s">Loading…</p>`;
  return `<div class="row top"><h1 class="sp">Permissions</h1>${btn("menuEd","Menu for each role","","p")}</div><p class="s" style="max-width:70ch">Choose what each role can use. Administrators always have everything, plus staff, settings and the activity log. Changes apply when they next open or reloads the app. The database enforces these rules too, not only the screens.</p>
  <div class="scroll"><table class="perm"><tr><th>Feature</th>${Object.values(ROLEL).map(l=>`<th>${l}</th>`).join("")}<th>Administrator</th></tr>${FEATURES.map(([k,l,h])=>`<tr><td><b>${esc(l)}</b><div class="s">${esc(h)}</div></td>${Object.keys(ROLEL).map(R=>`<td><button class="sw" data-a="perm" data-id="${R}|${k}" aria-pressed="${!!(P2[R]||{})[k]}" aria-label="${esc(l)} for ${R}">${(P2[R]||{})[k]?"Allowed":"Not allowed"}</button></td>`).join("")}<td><span class="tag g">Always</span></td></tr>`).join("")}</table></div>`},
 activity(){const A3=ADM.audit;if(!A3)return `<h1 class="top">Activity log</h1><p class="s">Loading…</p>`;const t=ADM.tab||"Sign-ins",rows=A3.filter(a=>t==="All"?true:t==="Sign-ins"?a.tbl==="auth":a.tbl!=="auth").slice(0,300);
  return `<div class="row top"><h1 class="sp">Activity log</h1>${btn("actRe","Refresh")}</div><div class="tabs">${["Sign-ins","Record changes","All"].map(k=>`<button class="b" aria-pressed="${t===k}" data-a="actTab" data-id="${k}">${k}</button>`).join("")}</div><p class="s">${t==="Sign-ins"?"Who signed in and out, and when. Only the administrator can see this.":"The latest changes to records, with who made them."}</p><div class="scroll"><table><tr><th>When</th><th>Who</th><th>What</th>${t==="Sign-ins"?"":"<th>Record</th>"}</tr>${rows.map(a=>`<tr><td>${esc(when(a.at))}</td><td>${esc(ADM.names[a.user_id]||"System")}</td><td>${a.tbl==="auth"?`<span class="tag ${a.action==="login"?"g":a.action==="timeout"?"y":""}">${esc(AUTHL[a.action]||a.action)}</span>`:esc((TBL[a.tbl]||a.tbl)+" "+(a.action==="insert"?"added":a.action==="update"?"changed":"deleted"))}</td>${t==="Sign-ins"?"":`<td>${esc(a.summary||"")} ${a.tbl!=="auth"?btn("audShow","View",a.id):""}</td>`}</tr>`).join("")||`<tr><td colspan="4">Nothing yet.</td></tr>`}</table></div>`},
};
function vcard(v){const p=P(v.pid),w=v.st==="waiting";return `<div class="li ${w?"":"done"}"><span class="tok">${view==="pt"?esc(fd(v.date).replace(/ \d{4}$/,"")):v.tok}</span><div>${view==="pt"?`<b>${esc(v.dx||VT[v.type])}</b>`:ptBtn(v.pid)}${view==="pt"?"":`<div style="margin-top:2px">${opdBadges(v)}</div>`}<div class="s">${view==="pt"?"":meta(p)+" · "}${VT[v.type]||"OPD"}${view!=="pt"&&v.doctor?" · "+esc(String(v.doctor).replace(/^Dr\.?\s*/,"Dr ")):""}${v.fee?", "+inr(v.fee)+" "+esc(v.mode):""}${v.st==="cancelled"?" · Cancelled":""}</div>${v.complaint?`<div>${esc(v.complaint)}</div>`:""}${[v.wt&&v.wt+" kg",v.temp&&v.temp+" °C",v.hr&&"HR "+v.hr,v.spo2&&"SpO₂ "+v.spo2+"%"].filter(Boolean).map(x=>`<span class="tag">${esc(x)}</span>`).join(" ")}${p.allergy&&view!=="pt"?` <span class="tag r">Allergy: ${esc(p.allergy)}</span>`:""}${v.rx?.length?`<div class="s">${v.rx.map(x=>esc(rxLine(x))).join("; ")}</div>`:""}</div><div class="row">${v.st==="cancelled"?"":(w?btn("vit","Vitals",v.id)+btn("con","Consult",v.id,"p"):btn("con","Edit",v.id)+btn("p_rx","Print prescription",v.id)+btn("surgRef","Refer to specialist",v.id)+(num(v.fee)>0?btn("rcpt","Fee receipt",v.id):""))+(v.date===today()&&w?btn("vcan","Cancel",v.id,"x"):"")}</div></div>`}
/* ---- Lab: test master with age-wise ranges, sample labels, outside lab, verification, report ---- */
/* Ranges are common paediatric reference values; check them against your own analyser and kits. Ages: d = days, m = months, y = years. */
const P_=(name,unit,rows)=>({name,unit,rows:rows||[]});
const R_=(from,to,lo,hi,clo,chi,sex)=>({from,to,lo,hi,clo:clo??"",chi:chi??"",...(sex?{sex}:{})});
const TM0=[
 {n:"CBC",cat:"Haematology",sample:"Blood (EDTA, purple)",params:[P_("Haemoglobin","g/dL",[R_("0d","8d",14.5,22.5,10),R_("8d","1m",12.5,20.5,9),R_("1m","2m",9,14,7),R_("2m","6m",9.5,13.5,7),R_("6m","2y",10.5,13.5,7),R_("2y","6y",11.5,13.5,7),R_("6y","12y",11.5,15.5,7),R_("12y","19y",12,16,7)]),
  P_("Total leucocyte count","/cumm",[R_("0d","8d",9000,30000),R_("8d","1m",5000,19500),R_("1m","1y",6000,17500),R_("1y","4y",6000,17000),R_("4y","8y",5500,15500),R_("8y","19y",4500,13500)]),
  P_("Neutrophils","%"),P_("Lymphocytes","%"),P_("Monocytes","%"),P_("Eosinophils","%"),P_("Band forms","%"),
  P_("Platelet count","lakh/cumm",[R_("0d","19y",1.5,4.5,0.5)]),P_("PCV / Haematocrit","%"),P_("MCV","fL"),P_("Peripheral smear","")]},
 {n:"CRP",cat:"Biochemistry",sample:"Blood (plain, red)",params:[P_("C-reactive protein","mg/L",[R_("0d","19y","",6)])]},
 {n:"Serum bilirubin",cat:"Biochemistry",sample:"Blood (plain, red)",params:[P_("Total bilirubin","mg/dL",[R_("1m","19y",0.2,1.2)]),P_("Direct bilirubin","mg/dL",[R_("0d","19y","",0.4)]),P_("Indirect bilirubin","mg/dL")],note:"Plot newborn total bilirubin on the hour-specific nomogram."},
 {n:"Blood glucose",cat:"Biochemistry",sample:"Blood (fluoride, grey) / capillary",params:[P_("Random blood glucose","mg/dL",[R_("0d","1m",45,125,40),R_("1m","19y",70,140,54)])]},
 {n:"Serum electrolytes",cat:"Biochemistry",sample:"Blood (plain, red)",params:[P_("Sodium","mmol/L",[R_("0d","19y",135,145,125,155)]),P_("Potassium","mmol/L",[R_("0d","1m",3.7,5.9,2.5,7),R_("1m","19y",3.5,5.5,2.5,6.5)]),P_("Chloride","mmol/L",[R_("0d","19y",98,107)])]},
 {n:"Renal function test",cat:"Biochemistry",sample:"Blood (plain, red)",params:[P_("Blood urea","mg/dL",[R_("0d","19y",10,40)]),P_("Serum creatinine","mg/dL",[R_("0d","1m",0.3,1.0),R_("1m","1y",0.2,0.4),R_("1y","12y",0.3,0.7),R_("12y","19y",0.5,1.0)])]},
 {n:"Serum calcium",cat:"Biochemistry",sample:"Blood (plain, red)",params:[P_("Total calcium","mg/dL",[R_("0d","1m",7.6,10.4,7),R_("1m","19y",8.8,10.8,7)])]},
 {n:"Liver function test",cat:"Biochemistry",sample:"Blood (plain, red)",params:[P_("Total bilirubin","mg/dL",[R_("1m","19y",0.2,1.2)]),P_("Direct bilirubin","mg/dL",[R_("0d","19y","",0.4)]),P_("SGOT (AST)","U/L",[R_("1y","19y","",50)]),P_("SGPT (ALT)","U/L",[R_("1y","19y","",40)]),P_("Alkaline phosphatase","U/L"),P_("Total protein","g/dL",[R_("1y","19y",6,8)]),P_("Albumin","g/dL",[R_("0d","1m",2.8,4.4),R_("1y","19y",3.5,5)])]},
 {n:"Urine routine",cat:"Clinical pathology",sample:"Urine (sterile container)",params:[P_("Colour",""),P_("Appearance",""),P_("Albumin","",[]),P_("Sugar",""),P_("Ketones",""),P_("Pus cells","/hpf"),P_("RBC","/hpf"),P_("Epithelial cells","/hpf"),P_("Casts",""),P_("Crystals","")],normals:{Albumin:"Nil",Sugar:"Nil",Ketones:"Nil","Pus cells":"0–5",RBC:"Nil"}},
 {n:"Blood culture",cat:"Microbiology",sample:"Blood culture bottle",params:[P_("Result",""),P_("Organism",""),P_("Sensitive to",""),P_("Resistant to","")]},
 {n:"CSF analysis",cat:"Clinical pathology",sample:"CSF (sterile tubes)",params:[P_("Appearance",""),P_("Cells","/cumm"),P_("Polymorphs","%"),P_("Lymphocytes","%"),P_("Protein","mg/dL",[R_("1m","19y",15,45)]),P_("Sugar","mg/dL",[R_("1m","19y",40,80)]),P_("Gram stain","")]},
 {n:"Blood group",cat:"Haematology",sample:"Blood (EDTA, purple)",params:[P_("ABO group",""),P_("Rh type","")]},
 {n:"Dengue NS1 / IgM",cat:"Serology",sample:"Blood (plain, red)",params:[P_("NS1 antigen",""),P_("IgM antibody",""),P_("IgG antibody","")],normals:{"NS1 antigen":"Negative","IgM antibody":"Negative","IgG antibody":"Negative"}},
 {n:"Malaria antigen",cat:"Serology",sample:"Blood (EDTA, purple)",params:[P_("P. falciparum",""),P_("P. vivax","")],normals:{"P. falciparum":"Negative","P. vivax":"Negative"}},
 {n:"Widal",cat:"Serology",sample:"Blood (plain, red)",params:[P_("S. Typhi O",""),P_("S. Typhi H",""),P_("S. Paratyphi AH",""),P_("S. Paratyphi BH","")]},
 {n:"X-ray chest",cat:"Radiology",sample:"",params:[P_("Findings",""),P_("Impression","")]},
 {n:"EEG",cat:"Neurophysiology",sample:"",params:[P_("Findings",""),P_("Impression","")]},
 {n:"OAE screening",cat:"Audiology",sample:"",params:[P_("Right ear",""),P_("Left ear","")],normals:{"Right ear":"Pass","Left ear":"Pass"}}];
const ageD=s=>{const m=String(s||"").trim().match(/^(\d+(?:\.\d+)?)\s*([dmy])?$/i);if(!m)return null;const n=+m[1],u=(m[2]||"d").toLowerCase();return u==="y"?n*365.25:u==="m"?n*30.44:n};
function tmOf(n){const s=(S.tests||[]).find(t=>t.n===n)||{},d=TM0.find(t=>t.n.toLowerCase()===String(n).toLowerCase())||{};return {...d,...s,n,params:s.params?.length?s.params:(d.params||[P_(n,"")]),normals:s.normals||d.normals||{}}}
function rangeFor(par,days,sex){if(days==null)return null;const sx=String(sex||"").slice(0,1).toUpperCase();return (par.rows||[]).find(r=>{const f=ageD(r.from)??0,t=ageD(r.to)??Infinity;return days>=f&&days<t&&(!r.sex||r.sex===sx)})||null}
const rngTxt=r=>!r?"":r.lo!==""&&r.hi!==""&&r.lo!=null&&r.hi!=null?r.lo+" – "+r.hi:r.hi!==""&&r.hi!=null?"< "+r.hi:r.lo!==""&&r.lo!=null?"> "+r.lo:"";
function autoFlag(r,v){const x=parseFloat(String(v).replace(/,/g,""));if(!r||isNaN(x))return "";if(r.clo!==""&&r.clo!=null&&x<num(r.clo))return "Critical";if(r.chi!==""&&r.chi!=null&&x>num(r.chi))return "Critical";if(r.lo!==""&&r.lo!=null&&x<num(r.lo))return "Low";if(r.hi!==""&&r.hi!=null&&x>num(r.hi))return "High";return ""}
const needVerify=()=>S.labVerify!==false;
let labTab="Collect";
const labNo=()=>{const ym=today().slice(2,7).replace("-",""),n=all("labs").filter(l=>String(l.labno||"").startsWith("L"+ym)).map(l=>+String(l.labno).split("-")[1]||0);return "L"+ym+"-"+String((n.length?Math.max(...n):0)+1).padStart(4,"0")};
const LST={ordered:["To collect","y"],collected:["In process",""],sent:["At outside lab","y"],entered:["To verify","y"],reported:["Reported",""],cancelled:["Cancelled","r"]};
function lcard(l){const p=P(l.pid),st=LST[l.st]||[l.st,""],a=l.aid&&D.admissions[l.aid];
 return `<div class="li"><span class="tok">${esc(l.labno||fd(l.date).replace(/ \d{4}$/,""))}</span><div><b>${esc(l.test)}</b> <span class="tag ${st[1]}">${st[0]}</span>${l.urgent?` <span class="tag r">Urgent</span>`:""}${l.out?` <span class="tag">Outside: ${esc(l.out)}</span>`:""}
 ${view==="pt"?"":`<div>${ptBtn(l.pid)} <small>${meta(p)}${a?" · "+esc(a.ward)+" "+esc(a.bed):""}</small></div>`}
 <div class="s">Ordered ${esc(fd(l.date))} ${esc(l.time||"")}${l.by?" by "+esc(l.by):""}${l.coll?` · sample ${esc(l.coll.at.slice(11))} ${esc(l.coll.sample||"")}`:""}${l.note?` · <b>${esc(l.note)}</b>`:""}</div>
 ${(l.res||[]).filter(r=>r.val).map(r=>`<div>${esc(r.name)}: <b>${esc(r.val)}</b> ${esc(r.unit||"")} ${r.ref?`<small>(${esc(r.ref)})</small>`:""} ${r.flag?`<span class="tag r">${esc(r.flag)}</span>`:""}</div>`).join("")}${l.rem?`<div>${esc(l.rem)}</div>`:""}
 ${l.verBy?`<div class="s">Verified by ${esc(l.verBy)} ${esc(l.verAt||"")}</div>`:l.st==="entered"?`<div class="s">Entered by ${esc(l.entBy||"")} ${esc(l.entAt||"")}. Waiting for doctor's verification.</div>`:""}${(l.files||[]).length?`<div>${l.files.map((f,i)=>`<button class="b sm" data-a="lfile" data-id="${esc(l.id+"|"+i)}">${esc(f.name)}</button>`).join(" ")}</div>`:""}</div>
 <div class="row">${l.st==="ordered"?btn("col","Collect sample",l.id,"p"):""}${["collected","sent"].includes(l.st)?btn("res","Enter result",l.id,"p"):""}${l.st==="sent"?btn("lattach","Attach report",l.id):""}${l.st==="entered"?btn("lver","Verify",l.id,"p")+btn("res","Edit",l.id):""}${l.st==="reported"?btn("lprt","Print report",l.id,"p")+btn("lwa",l.waAt?"WhatsApp again":"WhatsApp",l.id)+labWaTag(l)+(can("lab_verify")?btn("res","Correct",l.id):""):""}${l.coll?btn("llbl","Label",l.id):""}${["ordered","collected","sent"].includes(l.st)&&!l.billed?btn("lcan","Cancel",l.id,"x"):""}</div></div>`}
function collectForm(l){const t=tmOf(l.test),p=P(l.pid),now=nowS(),same=all("labs").filter(x=>x.pid===l.pid&&x.st==="ordered"&&x.id!==l.id);
 form({t:"Collect sample · "+p.name,ok:"Sample collected",v:{sample:t.sample||"",d:now.slice(0,10),h:now.slice(11),lbl:true,out:t.out||"",oth:same.map(x=>x.id)},f:[
  {t:"html",k:"i",h:`<div><b>${esc(l.test)}</b>${t.sample?" · "+esc(t.sample):""}</div>`},...(same.length?[{k:"oth",t:"checks",cls:"chipck",l:"Collect these too (same patient)",o:same.map(x=>[x.id,x.test]),d:[]}]:[]),
  {k:"sample",l:"Sample",w:1},{k:"d",l:"Date",t:"date",req:1},{k:"h",l:"Time",t:"time",req:1},{k:"out",l:"Send to outside lab (leave blank if done here)",list:[...new Set((S.tests||[]).map(x=>x.out).filter(Boolean))]},{k:"lbl",l:"Print sample label",t:"chk"}],
  save:async r=>{const at=r.d+" "+r.h,ids=[l.id,...(r.oth||[])],nos=[];for(const id of ids){const no=D.labs[id].labno||labNo();nos.push(no);await mut("labs",id,d=>{d.labno=no;d.st=r.out&&id===l.id?"sent":(tmOf(d.test).out&&id!==l.id?"sent":"collected");if(id===l.id&&r.out)d.out=r.out;else if(id!==l.id&&tmOf(d.test).out)d.out=tmOf(d.test).out;d.coll={at,by:ME.name||op,sample:id===l.id?r.sample:tmOf(d.test).sample||""};if(d.out)d.sentAt=at;if(d.out&&!d.cost)d.cost=num(tmOf(d.test).cost)})}
   toast(ids.length+" sample"+(ids.length>1?"s":"")+" collected");if(r.lbl)setTimeout(()=>sampleLabels(ids.map(i=>D.labs[i])),300)}})}
function sampleLabels(L){const p=P(L[0].pid);printHtml("Sample label "+p.name,L.map(l=>`<div class="lab"><div class="lh">TEGGI HOSPITAL LAB · ${esc(l.labno||"")}</div><div class="ln2">${esc(p.name)}</div><div class="lm">${esc([p.uhid,age(p),p.sex&&p.sex[0]].filter(Boolean).join(" · "))}${l.aid&&D.admissions[l.aid]?" · "+esc(D.admissions[l.aid].ip||""):""}</div><div class="lt">${esc(l.test)}</div><div class="lm">${esc(l.coll?.sample||"")} · ${esc(fd((l.coll?.at||nowS()).slice(0,10)).replace(/ \d{4}$/,""))} ${esc((l.coll?.at||"").slice(11))}</div></div>`).join(""),"50mm 25mm")}
function resultForm(l){const p=P(l.pid),t=tmOf(l.test),dd=days(p),sx=p.sex,old=l.res||[];
 const rows=t.params.map(par=>{const rg=rangeFor(par,dd,sx),o=old.find(x=>x.name===par.name)||{};return {name:par.name,val:o.val||"",unit:o.unit||par.unit||"",ref:o.ref||rngTxt(rg)||t.normals[par.name]||"",flag:o.flag||""}});
 old.filter(x=>!rows.some(y=>y.name===x.name)).forEach(x=>rows.push(x));
 form({t:l.test+" · "+p.name,ok:needVerify()&&!can("lab_verify")?"Save for verification":"Save report",cls:"consd",v:{res:rows,rem:l.rem||"",method:l.method||""},f:[
  {t:"html",k:"i",h:`<div>${meta(p)} · ${esc(l.labno||"")}${l.coll?" · collected "+esc(fd(l.coll.at.slice(0,10)))+" "+esc(l.coll.at.slice(11)):""}</div><small>Normal ranges are picked for this child's age (${esc(age(p)||"age not known")}). High, Low and Critical are marked as you type.</small>${t.note?`<div class="devh">${esc(t.note)}</div>`:""}`},
  {k:"res",t:"rows",l:"Results",add:"Add line",c:[{k:"name",l:"Parameter",w:2,m:6},{k:"val",l:"Result",m:2,w:1.2},{k:"unit",l:"Unit",m:2},{k:"ref",l:"Normal range",m:2,w:1.3},{k:"flag",l:"Mark",m:3,o:["","Low","High","Critical","Abnormal"]}]},
  {k:"method",l:"Method / machine (optional)"},{k:"rem",l:"Remarks / impression",t:"area",w:1}],
  ch:(r,d)=>{d.querySelectorAll('[data-rows="res"] .rw').forEach(w=>{const n=w.querySelector('[data-k="name"]').value,v=w.querySelector('[data-k="val"]').value,par=t.params.find(x=>x.name===n);if(!par)return;const f=autoFlag(rangeFor(par,dd,sx),v),norm=t.normals[n],fs=w.querySelector('[data-k="flag"]');if(f)fs.value=f;else if(norm&&v&&v.toLowerCase()!==norm.toLowerCase()&&!/^\d/.test(v))fs.value="Abnormal";else if(v&&["Low","High","Critical","Abnormal"].includes(fs.value)&&!w._man)fs.value="";w.classList.toggle("crit",fs.value==="Critical")})},
  save:async r=>{if(!r.res.some(x=>x.val)&&!r.rem)return "Enter a result or a remark.";const ver=!needVerify()||can("lab_verify"),crit=critMark(r.res,p,l.test);
   await mut("labs",l.id,d=>{Object.assign(d,{res:r.res.filter(x=>x.val||x.name),rem:r.rem,method:r.method,entBy:d.entBy||ME.name||op,entAt:d.entAt||nowS()});if(l.st==="reported")d.corrected=nowS()+" by "+(ME.name||op);if(ver){d.st="reported";d.verBy=ME.name||op;d.verAt=nowS();d.repAt=nowS()}else d.st="entered"});
   if(crit.length)await mut("labs",l.id,d=>{d.crit={items:crit.map(x=>({name:x.name,val:x.val,unit:x.unit||""})),at:nowS(),by:ME.name||op};delete d.critAck});toast(ver?"Report released":"Saved. Waiting for doctor's verification.");if(/bilirubin/i.test(l.test))biliAfterLab(l.pid);if(crit.length)setTimeout(()=>form({t:"Critical result",ok:"Done",f:[{t:"html",k:"i",h:`<div class="warn"><b>${esc(p.name)}</b>: ${crit.map(x=>esc(x.name+" "+x.val+" "+(x.unit||""))).join(", ")}</div><div>Inform the treating doctor now by phone and note who was told.</div>`},{k:"told",l:"Informed to (name, time)",req:1,w:1}],save:async x=>{await mut("labs",l.id,d=>{d.critTold=x.told+" · by "+(ME.name||op)})}}),300)}})}
function verifyForm(l){const p=P(l.pid);form({t:"Verify "+l.test+" · "+p.name,ok:"Verify and release",x:`<button type="button" class="b x" data-f="back">Send back for correction</button>`,f:[
  {t:"html",k:"i",h:`<div>${meta(p)} · ${esc(l.labno||"")}</div><table class="vt"><tr><th>Parameter</th><th>Result</th><th>Unit</th><th>Normal</th><th></th></tr>${(l.res||[]).filter(x=>x.val).map(x=>`<tr class="${x.flag?"fl":""}"><td>${esc(x.name)}</td><td><b>${esc(x.val)}</b></td><td>${esc(x.unit||"")}</td><td>${esc(x.ref||"")}</td><td>${esc(x.flag||"")}</td></tr>`).join("")}</table>${l.rem?`<div><small>Remarks</small> ${esc(l.rem)}</div>`:""}<div class="s">Entered by ${esc(l.entBy||"")} ${esc(l.entAt||"")}</div>`},{k:"vrem",l:"Doctor's comment (optional, prints on report)",w:1}],
  act:async(a,r,d,shut)=>{if(a==="back"){await mut("labs",l.id,x=>{x.st=x.out?"sent":"collected";x.backNote=r.vrem||"Please recheck"});shut();toast("Sent back to the lab")}},
  save:async r=>{await mut("labs",l.id,d=>{d.st="reported";d.verBy=ME.name||op;d.verAt=nowS();d.repAt=nowS();if(r.vrem)d.vrem=r.vrem});toast("Verified and released")}})}
async function attachForm(l){if(!window.SB?.storage){toast("File upload is not available here.");return}form({t:"Attach outside lab report · "+l.test,ok:"Upload",f:[{t:"html",k:"i",h:`<input type="file" id="lfin" accept="application/pdf,image/*" style="min-height:44px"><small>PDF or photo of the outside lab's report, up to 10 MB. It is stored privately with this test.</small>`}],
 save:async()=>{const f=document.getElementById("lfin").files[0];if(!f)return "Choose a file.";if(f.size>10e6)return "File is larger than 10 MB.";const path="lab/"+l.id+"/"+Date.now()+"-"+f.name.replace(/[^\w.\-]/g,"_");const {error}=await SB.storage.from("patient-files").upload(path,f);if(error)return "Upload failed: "+error.message;await mut("labs",l.id,d=>{(d.files||(d.files=[])).push({path,name:f.name,at:nowS(),by:ME.name||op});d.recAt=d.recAt||nowS()});toast("Report attached")}})}
async function openFile(l,i){const f=(l.files||[])[i];if(!f)return;const {data,error}=await SB.storage.from("patient-files").createSignedUrl(f.path,600);if(error){toast(error.message);return}window.open(data.signedUrl,"_blank","noopener")}
/* one report per patient per collection day, grouped by department */
function labPrint(l){const p=P(l.pid),day=(l.coll?.at||l.date).slice(0,10),L=all("labs").filter(x=>x.pid===l.pid&&x.st==="reported"&&(x.coll?.at||x.date).slice(0,10)===day).sort((a,b)=>(tmOf(a.test).cat||"").localeCompare(tmOf(b.test).cat||"")),a=l.aid&&D.admissions[l.aid],cats=[...new Set(L.map(x=>tmOf(x.test).cat||"Other"))],vb=[...new Set(L.map(x=>x.verBy).filter(Boolean))],eb=[...new Set(L.map(x=>x.entBy).filter(Boolean))],dr=regOf(vb[0]);
 printHtml("Lab report "+p.name,`<div class="pg">${HDR}<h2>Laboratory report</h2>
 <div class="grid"><div><div class="lbl">Patient</div><b>${esc(p.name)}</b></div><div><div class="lbl">UHID${a?" / IP No.":""}</div>${esc([p.uhid,a&&a.ip].filter(Boolean).join(" / "))}</div><div><div class="lbl">Age / sex</div>${esc([age(p),p.sex].filter(Boolean).join(" / "))}</div>
 <div><div class="lbl">Referred by</div>${esc((a&&a.doctor)||L.map(x=>x.vid&&D.visits[x.vid]?.doctor).find(Boolean)||"Teggi Hospital")}</div><div><div class="lbl">Sample collected</div>${esc(fd(day))} ${esc((L[0]?.coll?.at||"").slice(11))}</div><div><div class="lbl">Reported</div>${esc(fd((L.map(x=>x.repAt).sort().pop()||"").slice(0,10)))} ${esc((L.map(x=>x.repAt).sort().pop()||"").slice(11))}</div>
 <div><div class="lbl">Lab No.</div>${esc([...new Set(L.map(x=>x.labno).filter(Boolean))].join(", "))}</div>${a?`<div><div class="lbl">Ward / bed</div>${esc(a.ward)}, ${esc(a.bed)}</div>`:""}</div>
 ${cats.map(c=>`<div class="sec"><b class="t">${esc(c)}</b>${L.filter(x=>(tmOf(x.test).cat||"Other")===c).map(x=>`<div class="lt2"><b>${esc(x.test)}</b>${x.coll?.sample?` <span class="s">· ${esc(x.coll.sample)}</span>`:""}${x.out?` <span class="s">· done at ${esc(x.out)}</span>`:""}</div><table class="bt rt"><tr><th>Parameter</th><th>Result</th><th>Unit</th><th>Normal range</th></tr>${(x.res||[]).filter(r=>r.val).map(r=>`<tr class="${r.flag?"fl":""}"><td>${esc(r.name)}</td><td><b>${esc(r.val)}</b>${r.flag?` <span class="fg">${esc(r.flag==="Critical"?"CRITICAL":r.flag==="High"?"H":r.flag==="Low"?"L":"*")}</span>`:""}</td><td>${esc(r.unit||"")}</td><td>${esc(r.ref||"")}</td></tr>`).join("")}</table>${x.method?`<div class="s">Method: ${esc(x.method)}</div>`:""}${x.rem?`<div class="pre">${esc(x.rem)}</div>`:""}${x.vrem?`<div class="pre"><i>${esc(x.vrem)}</i></div>`:""}${x.corrected?`<div class="s">Corrected ${esc(x.corrected)}</div>`:""}`).join("")}</div>`).join("")}
 <div class="s">H = above normal, L = below normal. Normal ranges are for the child's age. Results should be read with the clinical findings.</div>
 <div class="sign two"><div class="ln">${esc(eb.join(", "))}<br><span class="s">Lab technician</span></div><div class="ln"><b>${esc(vb.join(", "))}</b>${dr.reg?`<br>Reg. No. ${esc(dr.reg)}`:""}<br><span class="s">Verified by</span></div></div>
 <div class="ft">Teggi Hospital Laboratory, Gandhi Circle, Gandhi Nagar, Bilagi · 7259990914 · End of report</div></div>`,"A4")}
/* test master editor (administrator) */
function tmForm(n){const t=n?tmOf(n):{n:"",params:[]},rows=t.params.flatMap(par=>(par.rows||[]).length?par.rows.map(r=>({name:par.name,unit:par.unit,from:r.from,to:r.to,sex:r.sex||"",lo:r.lo,hi:r.hi,clo:r.clo,chi:r.chi,norm:t.normals?.[par.name]||""})):[{name:par.name,unit:par.unit,norm:t.normals?.[par.name]||""}]);
 form({t:n?"Edit test · "+n:"New test",cls:"cons",ok:"Save test",v:{n:t.n,p:t.p??"",cat:t.cat||"",sample:t.sample||"",out:t.out||"",cost:t.cost??"",note:t.note||"",rows},f:[
  {k:"n",l:"Test name",req:1},{k:"p",l:"Charge to patient ₹",t:"num"},{k:"cat",l:"Department",list:[...new Set([...TM0.map(x=>x.cat),...(S.tests||[]).map(x=>x.cat).filter(Boolean)])]},{k:"sample",l:"Sample / container"},
  {k:"out",l:"Done at outside lab (name, blank if in-house)"},{k:"cost",l:"Outside lab cost ₹",t:"num"},{k:"note",l:"Note shown when entering results",w:1},
  {k:"rows",t:"rows",l:"Parameters and normal ranges",hint:"One line per parameter and age band. Age: 0d, 8d, 1m, 6m, 2y… 'From' is included, 'To' is not. Leave Low/High blank for text results and type the normal text (e.g. Negative) instead. Critical: values beyond these raise a critical alert.",add:"Add line",
   c:[{k:"name",l:"Parameter",w:2,m:4},{k:"unit",l:"Unit",m:2},{k:"from",l:"Age from",m:2},{k:"to",l:"Age to",m:2},{k:"sex",l:"Sex",m:1,o:["","M","F"]},{k:"lo",l:"Low",m:1},{k:"hi",l:"High",m:1},{k:"clo",l:"Critical below",m:2},{k:"chi",l:"Critical above",m:2},{k:"norm",l:"Normal text",m:2}]}],
  save:async r=>{if(!isAdmin())return "Only the administrator can change the test master.";for(const x of r.rows){if(x.from&&ageD(x.from)==null||x.to&&ageD(x.to)==null)return "Age should look like 0d, 8d, 1m, 2y (line: "+x.name+").";}
   const params=[],normals={};for(const x of r.rows.filter(x=>x.name)){let par=params.find(p=>p.name===x.name);if(!par)params.push(par={name:x.name,unit:x.unit,rows:[]});if(x.from||x.to||x.lo!==""||x.hi!=="")par.rows.push({from:x.from||"0d",to:x.to||"",...(x.sex?{sex:x.sex}:{}),lo:x.lo===""?"":num(x.lo),hi:x.hi===""?"":num(x.hi),clo:x.clo===""?"":num(x.clo),chi:x.chi===""?"":num(x.chi)});if(x.norm)normals[x.name]=x.norm}
   const T=[...(S.tests||[])],o={n:r.n.trim(),p:num(r.p),cat:r.cat,sample:r.sample,out:r.out,cost:num(r.cost),note:r.note,params,normals},i=T.findIndex(x=>x.n===(n||r.n.trim()));if(i>=0)T[i]=o;else T.push(o);const nS={...S,tests:T};await db.doc("settings/main").set(nS);S=nS;toast("Test saved")}})}
function labView(){const L=all("labs"),q=(qs||"").toLowerCase(),f=x=>!q||[P(x.pid).name,P(x.pid).uhid,x.test,x.labno].join(" ").toLowerCase().includes(q),srt=(a,b)=>(b.urgent?1:0)-(a.urgent?1:0)||((a.date+a.time)<(b.date+b.time)?-1:1);
 const T={Collect:L.filter(x=>x.st==="ordered"),"In process":L.filter(x=>x.st==="collected"),"Outside lab":L.filter(x=>x.st==="sent"),Verify:L.filter(x=>x.st==="entered"),Reported:L.filter(x=>x.st==="reported"&&(!LABX.unsent||labUnsent().includes(x))&&String(x.repAt||x.date).slice(0,10)>=addD(today(),-6)).sort((a,b)=>a.repAt<b.repAt?1:-1),"Kits & reagents":[],"Test master":[]};
 const tab=T[labTab]?labTab:"Collect",ym=today().slice(0,7),outM=L.filter(x=>x.out&&String(x.sentAt||x.date).slice(0,7)===ym&&x.st!=="cancelled");
 return `<div class="row top"><h1 class="sp">Lab</h1>${btn("ordnew","Order test","","p")}</div><div class="tabs">${Object.keys(T).filter(k=>k!=="Test master"||isAdmin()).map(k=>`<button class="b" aria-pressed="${tab===k}" data-a="ltab" data-id="${k}">${k}${k!=="Test master"&&k!=="Reported"&&T[k].length?" · "+T[k].length:""}${k==="Reported"&&labUnsent().length?" · "+labUnsent().length+" to send":""}${k==="Kits & reagents"&&labKitAlerts().length?" · "+labKitAlerts().length+" alert"+(labKitAlerts().length>1?"s":""):""}</button>`).join("")}</div>
 ${tab==="Kits & reagents"?labKitView():tab==="Test master"?`<div class="row">${btn("tmEdit","Add test","","p")}<small class="sp">Built-in tests carry common paediatric ranges. Check them against your analyser and kits before use.</small></div>${[...(S.tests||[]),...TM0.filter(x=>!(S.tests||[]).some(t=>t.n.toLowerCase()===x.n.toLowerCase())).map(x=>({n:x.n,bi:1}))].map(t=>{const m=tmOf(t.n);return `<div class="li"><span class="tok">${esc((m.cat||"–").slice(0,4))}</span><div><b>${esc(t.n)}</b> · ${t.bi?`<span class="tag y">Built-in, no price yet: Edit to add a price so it can be ordered</span>`:inr(num(t.p))}${m.out?` · <span class="tag">Outside: ${esc(m.out)} (cost ${inr(num(m.cost))})</span>`:""}<div class="s">${esc(m.sample||"")} · ${m.params.map(x=>esc(x.name)).join(", ")}</div></div><div class="row">${btn("tmEdit","Edit",t.n)}</div></div>`}).join("")}`:
 `${tab==="Reported"?labWaBar():""}<input id="q" class="q" placeholder="Search patient, UHID, test or lab number" aria-label="Search lab" value="${esc(qs)}"><div id="list">${T[tab].filter(f).sort(tab==="Reported"?()=>0:srt).map(lcard).join("")||"<small>Nothing here.</small>"}</div>
 ${tab==="Outside lab"&&outM.length?`<section class="sec"><h2>Outside lab this month</h2>${Object.entries(outM.reduce((m,x)=>{const o=m[x.out]||(m[x.out]={n:0,c:0,p:0});o.n++;o.c+=num(x.cost);o.p+=num(x.price);return m},{})).map(([k,v])=>`<div class="li"><div><b>${esc(k)}</b><div class="s">${v.n} test${v.n>1?"s":""} · their cost ${inr(v.c)} · charged ${inr(v.p)}</div></div></div>`).join("")}</section>`:""}`}`}

function bcard(b){return `<div class="li"><span class="tok">${esc(b.no)}</span><div>${b.pid?(view==="pt"?"":ptBtn(b.pid)):`<b>${esc(b.who||"Walk-in customer")}</b>`} <b>${inr(net(b))}</b> ${b.void?`<span class="tag r">Cancelled</span>`:b.due>0?`<span class="tag r">${inr(b.due)} due</span>`:`<span class="tag">Paid</span>`}<div class="s">${fd(b.date)}, ${b.kind}: ${b.items.map(i=>esc(i.name)).join(", ")}${b.void?". Reason: "+esc(b.void):""}</div></div><div class="row">${!b.void&&b.due>0?btn("pay","Receive payment",b.id,"p"):""}${isDraft(b)?`<span class="tag">Draft</span>`+btn("bEdit","Edit bill",b.id):!b.void&&b.kind!=="pharmacy"&&isAdmin()?btn("bEdit","Edit (admin)",b.id):""}${btn("p_bill",isDraft(b)?"Finalise & print":"Print bill",b.id,isDraft(b)?"p":"")}${btn("bwa","WhatsApp",b.id)}${b.kind==="pharmacy"&&!b.void&&b.items.some(i=>num(i.qty)>num(i.rq))?btn("phRet","Return",b.id):""}${b.void?"":btn("void","Cancel bill",b.id,"x")}</div></div>`}
function stay(a){const p=P(a.pid),nb=(days(p)??99)<=28,c=[...(a.chart||[])].reverse(),b=a.out?null:balance(a),cols=CH.filter(k=>c.some(x=>x[k.k])),bw=num(p.bw),w=wtNow(a.pid),adv=(a.advs||[]).reduce((s,x)=>s+x.amt,0);
  return `<section style="margin-top:10px"><h2>${esc(a.ward)}, bed ${esc(a.bed)} <small>${esc(a.ip)}</small></h2><div>${esc(a.fdx||a.dx)}. ${a.out?fd(a.date)+" to "+fd(a.out)+", "+esc(a.outc):"Day "+(diff(a.date,today())+1)+" under "+esc(a.doctor)}${adv?". Advance "+inr(adv):""}. ${esc(a.scheme)}</div>
  ${a.out?`<div class="row" style="margin-top:8px">${btn("ipd","Open IPD page",a.id,"p")}${btn("p_dis","Discharge summary",a.id)}${btn("bill2","Make bill",a.id)}</div>`:`<div class="row" style="margin-top:8px">${btn("ipd","Open IPD page",a.id,"p")}${btn("chart","Add chart entry",a.id)}${btn("move","Shift ward / bed",a.id)}${btn("adv","Take advance",a.id)}${btn("svc1","Add service",a.pid)}${btn("dis","Discharge",a.id,"o")}</div>${caseChk(a)}`}
  ${b?`<div class="kp" style="margin-top:14px"><div><b>${b.w?r2(b.inn/b.w):"–"}</b><span>mL/kg in, last ${b.h>=24?24:Math.round(b.h)} h</span></div><div><b>${b.w&&b.h>=6?r2(b.urine/b.w/Math.min(24,b.h)):"–"}</b><span>mL/kg/h urine${b.h<6?", after 6 h":""}</span></div><div><b>${r2(b.inn)} mL</b><span>total in</span></div><div><b>${r2(b.urine)} mL</b><span>urine out</span></div></div><small>Uses ${b.w} kg${b.ub?" (birth weight, not yet regained)":""}. Counts only volumes charted here.</small>`:""}
  ${nb&&bw&&w?`<div style="margin-top:6px">Weight ${w<bw?"down":"up"} <b>${Math.abs(r2((w-bw)/bw*100))}%</b> from birth weight ${bw} kg</div>`:""}
  ${c.length?`<div class="scroll" style="margin-top:10px"><table><tr><th>Time</th>${cols.map(k=>`<th>${k.l}</th>`).join("")}<th></th></tr>${c.slice(0,80).map(x=>{const f=flags(x,nb);return `<tr><td>${esc(fd(x.at.slice(0,10)).replace(/ \d{4}$/,""))} ${esc(x.at.slice(11))}</td>${cols.map(k=>`<td>${k.k==="pews"&&x.pews!=null?pewsTag(x.pews):PLAB[k.k]&&x[k.k]?esc((PLAB[k.k].find(o=>o[0]===x[k.k])||["",x[k.k]])[1]):f.includes(k.k)?`<span class="tag r">${esc(x[k.k])}</span>`:esc(x[k.k])}</td>`).join("")}<td>${a.out?"":`<button class="b" data-a="ched" data-id="${esc(a.id)}|${esc(x.id)}">Edit</button>`}</td></tr>`}).join("")}</table></div><small>Red: ${nb?"temperature outside 36.5–37.5 °C, SpO₂ below 90%, glucose below 45 mg/dL":"temperature 38 °C or more, SpO₂ below 92%, glucose below 60 mg/dL"}.${c.length>80?" Latest 80 of "+c.length+" shown.":""}</small>`:"<p class='s' style='margin-top:10px'>No chart entries yet.</p>"}</section>`}
function growth(W,p){return gcView(p)}
function growth0(W,p){const pt=[...(num(p.bw)&&p.dob?[[p.dob,num(p.bw)]]:[]),...W];if(pt.length<2)return "<small>The weight line appears after two readings.</small>";const t=pt.map(x=>+parse(x[0].slice(0,10))+(x[0].length>10?num(x[0].slice(11,13))*36e5:0)),a=Math.min(...t),b=Math.max(...t),lo=Math.min(...pt.map(x=>x[1])),hi=Math.max(...pt.map(x=>x[1])),X=i=>30+(b>a?(t[i]-a)/(b-a):.5)*260,Y=v=>130-(hi>lo?(v-lo)/(hi-lo):.5)*100;
  return `<svg viewBox="0 0 320 170" style="width:100%;max-width:620px" role="img" aria-label="Weight from ${pt[0][1]} to ${pt[pt.length-1][1]} kg"><polyline fill="none" stroke="var(--orange)" stroke-width="3" points="${pt.map((x,i)=>X(i)+","+Y(x[1])).join(" ")}"/>${pt.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(x[1])}" r="3.5" fill="var(--teal)"/>`).join("")}<g fill="currentColor" font-size="12"><text x="30" y="${Y(pt[0][1])-10}" text-anchor="middle">${pt[0][1]}</text><text x="290" y="${Y(pt[pt.length-1][1])-10}" text-anchor="middle">${pt[pt.length-1][1]} kg</text><text x="12" y="160">${esc(fd(pt[0][0].slice(0,10)))}</text><text x="308" y="160" text-anchor="end">${esc(fd(pt[pt.length-1][0].slice(0,10)))}</text></g></svg>`}
function rowsPaid(f,t){const o=[],A=(d,k,pid,ref,amt,mode)=>{if(d>=f&&d<=t&&amt)o.push({d,k,pid,ref,amt:num(amt),mode})};all("visits").forEach(v=>{if(v.st!=="cancelled")A(v.date,"OPD fee",v.pid,"Token "+v.tok,v.fee,v.mode)});all("admissions").forEach(a=>(a.advs||[]).forEach(x=>A(x.date,"Advance",a.pid,a.ip,x.amt,x.mode)));all("bills").forEach(b=>{if(!b.void)b.pays.forEach(x=>{if(x.mode!=="Advance")A(x.date,b.kind==="pharmacy"?"Pharmacy":x.note||"Bill payment",b.pid,b.no,x.amt,x.mode)})});return o.sort((a,b)=>a.d<b.d?-1:1)}
function money(f,t){const h={tot:0},p={tot:0},heads={};rowsPaid(f,t).forEach(r=>{const o=r.k==="Pharmacy"?p:h;o.tot=r2(o.tot+r.amt);o[r.mode]=r2((o[r.mode]||0)+r.amt)});all("bills").forEach(b=>{if(!b.void&&b.date>=f&&b.date<=t)b.items.forEach(i=>heads[i.head]=r2((heads[i.head]||0)+(i.qty-(i.rq||0))*i.rate))});all("visits").forEach(v=>{if(v.st!=="cancelled"&&v.date>=f&&v.date<=t&&v.fee)heads["OPD fee"]=r2((heads["OPD fee"]||0)+v.fee)});return {h,p,heads}}
function list(){const el=$("#list");if(!el)return;const q=qs.toLowerCase();
  if(view==="patients"){const r=all("patients").filter(p=>!p.merged&&[p.name,p.uhid,p.phone,p.place].join(" ").toLowerCase().includes(q)).sort((a,b)=>a.upd<b.upd?1:a.upd>b.upd?-1:a.name.localeCompare(b.name));el.innerHTML=r.slice(0,80).map(p=>`<div class="li"><span class="tok">${esc(p.uhid)}</span><div>${ptBtn(p.id)}<div class="s">${meta(p)}${p.phone?" · "+esc(p.phone):""}</div>${admOf(p.id)?`<span class="tag y">${esc(admOf(p.id).ip)} · In ${esc(admOf(p.id).ward)}</span>`:""} ${p.allergy?`<span class="tag r">Allergy</span>`:""}</div></div>`).join("")+(r.length>80?`<small>Showing 80 of ${r.length}. Search to narrow.</small>`:"")||`<p class="s" style="margin-top:12px">${q?"No patient matches.":"No patients registered yet."}</p>`}
  else if(view==="pharmacy"&&phTab==="Stock"&&phSub.Stock==="Stock status")phStockList(el,q)}
function render(){useTick(view);if(OLDV[view])oldLoad(OLDV[view]);WARDS=Array.isArray(S.wards)&&S.wards.length?S.wards:WARDS0;const t=today(),bd={fups:all("fu").filter(f=>fopen(f)&&f.due<=t).length,calls:all("calls").filter(c=>c.cb==="Yes"&&!c.done).length,refer:refPending().length,lab:all("labs").filter(l=>l.st==="ordered"||l.st==="collected").length,pharmacy:phBadge(),money:all("admissions").filter(a=>a.out&&a.out>=addD(t,-60)&&!all("bills").some(b=>b.aid===a.id&&!b.void&&b.kind!=="pharmacy")).length,tpa:tpaStale().length};try{document.body.classList.toggle("owner",view==="home"&&isAdmin())}catch(e){}if(!viewOk(view))view=startView();
  $("#side").innerHTML=`<div class="brand"><b>Teggi Hospital</b><span>Mother &amp; Child Care</span></div>`+navHtml(bd);
  $("#topbar").innerHTML=`<button class="b menu" data-a="menu" aria-label="Menu">☰</button><h2 class="ttl">${esc(TITLE[view]||"")}</h2><input id="gq" class="gq" type="search" placeholder="Find patient: name, UHID, phone" aria-label="Find patient"><span class="who"><b>${esc(ME.name||ME.email)}</b><span class="tag ${isAdmin()?"y":""}">${isAdmin()?"Administrator":(ROLEL[ME.role]||"Staff")}</span></span>${langBtn()}<button class="b" data-a="chpw">Password</button><button class="b" data-a="signout">Sign out</button>`;
  document.body.classList.remove("navopen");$("#main").innerHTML=V[view]();list()}
const go=(v)=>{if(!viewOk(v)){toast("Your role does not have access to this.");return}view=v;qs="";render();scrollTo(0,0);if(V[v]&&ADM_LOAD[v])ADM_LOAD[v]()},open=(id,t)=>{pid=id;tab=t||"visits";go("pt");loadPt(id)};
function orderF(id){form({t:"Order tests, "+P(id).name,ok:"Order",f:[{k:"tests",t:"checks",l:"Tests",o:S.tests.map(t=>t.n),d:[]},{k:"other",l:"Other test",w:1}],save:async r=>{const a=[...r.tests,...(r.other?[r.other]:[])];if(!a.length)return "Choose a test.";for(const n of a)await order(id,n);toast(a.length+" ordered")}})}
async function save(filename,data){try{await dl.save({filename,data})}catch(e){if(e.code!=="declined")toast("Could not save the file.")}}

/* ---- actions ---- */
const A={nav:id=>go(id),pt:id=>open(id,admOf(id)?"ward":"visits"),wardpt:id=>open(id,"ward"),back:()=>go("patients"),tab:id=>{tab=id;render()},rng:id=>{rng=+id;render()},
 token:()=>pick("OPD token",visitForm),newadm:()=>pick("Admit patient",admit),bedadm:id=>{const [ward,bed]=id.split("|");pick("Admit to bed "+bed,x=>admit(x,{ward,bed}))},newpt:()=>ptForm(),edit:id=>ptForm(P(id)),tok1:visitForm,adm1:id=>admit(id),ord:orderF,ordnew:()=>pick("Order test",orderF),
 bill1:id=>bill(id,admOf(id)),billnew:()=>pick("New bill",id=>bill(id,admOf(id))),bill2:id=>ipFinal(D.admissions[id]),lsBill:id=>{document.querySelectorAll("dialog").forEach(d=>{if(/No-due check/.test(d.textContent))d.remove()});bill(D.admissions[id].pid,D.admissions[id],"ls")},bedSet:i=>BB.bedSet(i),bbW:i=>BB.bbW(i),bbF:i=>BB.bbF(i),bbTv:i=>BB.bbTv(i),bbHide:i=>BB.bbHide(i),tpaNew:i=>TPAACT.tpaNew(i),tpaUp:i=>TPAACT.tpaUp(i),tpa1:i=>TPAACT.tpa1(i),ctab:i=>TPAACT.ctab(i),pkgNew:i=>PKGACT.pkgNew(i),pkgEd:i=>PKGACT.pkgEd(i),ipkg:i=>PKGACT.ipkg(i),pkgSell:i=>PKGACT.pkgSell(i),opdDoc:i=>{opdDoc=i;render()},expxAdd:()=>expxAdd(),expxVoid:id=>expxVoid(id),expxCats:()=>expxCatsForm(),expxCsv:()=>expxCsv(),expxMon:d=>{const [y,mo]=(EX.m||today().slice(0,7)).split("-").map(Number),t=new Date(y,mo-1+(+d),1);EX.m=t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0");EX.open=null;render()},expxOpen:c=>{EX.open=EX.open===c?null:c;render()},navg:i=>{const o=document.body.classList.contains("navopen"),sc=($("#side")||{}).scrollTop;NAVOPEN=NAVOPEN===+i?-1:+i;render();if(o)document.body.classList.add("navopen");if($("#side"))$("#side").scrollTop=sc},disFix:id=>disFix(id),hoTick:id=>hoTickForm(id),hoDone:()=>hoDone(),hoRcv:()=>hoRcv(),hoPrint:id=>hoPrint(id),sgTab:i=>{SG.tab=i;render()},surgRef:id=>{const v=D.visits[id];if(v)surgRefForm(v.pid,v.id)},surgRefP:id=>surgRefForm(id,""),sgBook:id=>surgBookForm(D.quality[id]),sgCx:id=>surgCancelForm(D.quality[id]),sgAdm:id=>surgSet(id,"admitted"),sgDone:id=>surgSet(id,"done"),sgTick:id=>{const [a,b]=id.split("|");surgTick(a,b)},sgEdit:()=>surgEdit(),sgSp:i=>{SG.sp=i==="all"?"":i;render()},sgAdv:id=>surgAdviceForm(D.quality[id]),surgRefA:id=>{const a=D.admissions[id];if(a)surgRefForm(a.pid,"",a.id)},lang:()=>langToggle(),menuEd:()=>menuForm(),daOn:()=>daEnable(),daOff:()=>daDisable(),daKeys:()=>daKeys(),daTest:()=>daTest(),rndF:i=>{RND.f=i;render()},rndW:i=>{RND.w=i;render()},iret:id=>retForm(D.admissions[id]),indRet:id=>retTake(D.indents[id]),indRetNo:id=>retNo(D.indents[id]),o2Start:()=>o2StartForm(),o2Empty:i=>o2EmptyForm(i),o2Recv:()=>o2RecvForm(),o2Fix:()=>o2FixForm(),o2Cfg:()=>o2CfgForm(),lwaMark:async i=>{await labWaMark([i],"manual");toast("Marked sent")},lwaF:()=>{LABX.unsent=!LABX.unsent;render()},lkGo:()=>{labTab="Kits & reagents";go("lab")},lkEdit:i=>lkEditForm(i),lkRecv:i=>lkRecvForm(i),lkOpen:i=>lkOpenForm(i),lkDisc:i=>lkDiscForm(i),lkPdf:()=>lkPdf(),hkDeepDo:i=>hkDeepForm(i),hkFixNew:()=>hkFixForm(),hkFixDone:i=>hkFixDoneForm(i),hkAd:i=>{HK.ad=i;render()},hkAttMark:i=>hkAttForm(i),hkTab:i=>{HK.tab=i;render()},hkRd:i=>{HK.rd={d:hkShift().d,sh:i};render()},hkArea:i=>hkAreaForm(i),hkBed:i=>hkBedReady(i),hkPrint:()=>hkPrint(),hkCfg:()=>hkCfgForm(),qTab:i=>{Q.tab=i;render()},qInc:()=>qIncForm(),qIncClose:i=>qIncClose(i),qHai:()=>qHaiForm(),qBmw:i=>qBmwForm(i),qBmwPrint:()=>qBmwPrint(),qHh:()=>qHhForm(),qNumPrint:()=>qNumPrint(),revSend:i=>revSend(i),revSkip:i=>revSkip(i),eqNew:()=>eqForm(null),eqEd:i=>eqForm(D.equip[i]),eqLog:i=>eqLog(i),eqHist:i=>eqHist(i),prTab:i=>{PR.tab=i;render()},prSal:i=>prSalForm(i),prAdv:i=>prAdvForm(i),prPay:i=>prPayForm(i),prSlip:i=>prSlip(i),prCfg:()=>prCfgForm(),prDrr:i=>prDrrForm(i),prDpay:i=>prDpayForm(i),prDst:i=>prDst(i),schAutoH:()=>schAutoH(),schSet:i=>schSet(i),gstPack:()=>gstPackForm(),distInv:i=>distInvList(i),distStmt:i=>{DST={id:i,from:"",to:""};view="dstmt";render()},phTabGo:i=>{view="pharmacy";phTab=i;render()},dstPrint:i=>distStmtPrint(i),dstWa:i=>distStmtWa(i),retExp:i=>distRetExp(i),purPdf:()=>purPdf(),clSubmit:()=>clSubmit(),expAdd:()=>expAdd(),expVoid:i=>expVoid(i),clCheck:i=>clCheck(i),clPrint:i=>clPrint(i),waSbTpl:()=>waSbTpl(),sbSend:i=>sbSend(i),sbCopy:()=>{navigator.clipboard.writeText(SBTXT).then(()=>toast("Message copied"))},sbOn:async()=>{await mut("settings","main",d=>{d.sbOn=true});toast("Shishu Balya link switched on")},phGo:i=>{view="pharmacy";phTab="Stock";phSub.Stock=i;qs="";render()},phLevels:()=>phLevels(),flNew:i=>flNew(i),gcInd:i=>{gcInd=i;document.querySelectorAll("dialog .gcw").forEach(el=>{el.outerHTML=gcView(P(el.dataset.pid))});render()},critAck:i=>critAckForm(i),critEd:()=>critEdit(),biliAdd:i=>biliAdd(i),biliSet:i=>biliSet(i),bkNow:i=>BKACT.bkNow(i),bkDl:i=>BKACT.bkDl(i),ptMerge:i=>ptMerge(i),refMerge:i=>refMerge(i),drEd:i=>drEdit(i),repTab:i=>REPACT.repTab(i),repQuick:i=>REPACT.repQuick(i),repCsv:i=>REPACT.repCsv(i),repRefCsv:i=>REPACT.repRefCsv(i),repLeakCsv:i=>REPACT.repLeakCsv(i),repLk:i=>REPACT.repLk(i),repCashPrint:i=>REPACT.repCashPrint(i),repMisPrint:i=>REPACT.repMisPrint(i),wardEd:()=>wardEdit(),iplTab:i=>IPLACT.iplTab(i),iplClr:i=>IPLACT.iplClr(i),iplCsv:i=>IPLACT.iplCsv(i),waRun:i=>WAACT.waRun(i),waAuto:i=>WAACT.waAuto(i),waTest:i=>WAACT.waTest(i),dSave:i=>DUTYACT.dSave(i),dPrev:i=>DUTYACT.dPrev(i),dNext:i=>DUTYACT.dNext(i),dSwap:i=>DUTYACT.dSwap(i),dExtra:i=>DUTYACT.dExtra(i),audShow:id=>audShow(id),dmNew:()=>doseEdit(""),dmEd:id=>doseEdit(id),sale:()=>phSale(),sale1:id=>phSale({pid:id}),phTab:id=>{phTab=id;qs="";render()},rxFill:id=>rxFill(D.visits[id]),rxOut:id=>{const v=D.visits[id];return put("disp",{vid:id,pid:v.pid,st:"outside",date:today()}).then(()=>toast("Marked as buying outside"))},indIss:id=>issueForm(D.indents[id]),phEnd:id=>phEndBill(D.admissions[id]),phSaleA:id=>{const a=D.admissions[id];phSale({pid:a.pid,aid:a.id})},phRet:id=>phRet(D.bills[id]),phAdj:id=>phAdj(D.stock[id]),purNew:()=>purForm(),purNewD:id=>purForm(id),purV:id=>purView(D.purchases[id]),distNew:()=>distForm(),distEd:id=>distForm(D.dists[id]),payD:id=>payDist(D.dists[id]),retD:id=>retDist(D.dists[id]),phCsv:()=>phCsv(),phStkCsv:()=>phStkCsv(),phSub:id=>{const [t,k]=id.split("|");phSub[t]=k;qs="";render()},phStk:id=>{phStk=id;render()},phCsvNow:()=>CSVNOW&&CSVNOW(),phCsvItc:()=>itcCsv(),chNew:()=>challanForm(),chInv:id=>challanToInv(D.purchases[id]),recv:id=>recvForm(id),expNew:()=>expForm(),phOpen:()=>openBal(),poPrint:id=>poPrint(id),poWa:id=>poWa(id),itemEd:id=>itemForm(id),h1Print:()=>h1Print(),calc:id=>calc(id?wtNow(id):0),set:settings,stk:id=>stockF(id?D.stock[id]:{}),
 baby:id=>{const m=P(id);ptForm({title:"B/o",first:m.first||m.name,last:m.last||"",motherId:id,phone:m.phone,cc:m.cc,house:m.house,society:m.society,area:m.area,place:m.place,taluk:m.taluk,district:m.district,pin:m.pin,state:m.state,gtitle:"Mother",guard:m.name,dob:today(),cWA:m.cWA,cRef:m.cRef,payer:m.payer,tpa:m.tpa})},label:id=>printLabel(id),
 vit:id=>vitals(D.visits[id]),con:id=>consult(D.visits[id]),vcan:async id=>{if(arm("v"+id,"Tap Cancel again to cancel this token. Its fee leaves the collection.")){await mut("visits",id,d=>{d.st="cancelled"});render()}},
 col:id=>collectForm(D.labs[id]),res:id=>resultForm(D.labs[id]),lver:id=>verifyForm(D.labs[id]),lprt:id=>labPrint(D.labs[id]),lwa:id=>shareDoc("lab",{pid:D.labs[id].pid,ip:""},D.labs[id]),llbl:id=>sampleLabels([D.labs[id]]),lattach:id=>attachForm(D.labs[id]),lfile:id=>{const [l,i]=id.split("|");return openFile(D.labs[l],+i)},ltab:id=>{labTab=id;qs="";render()},tmEdit:id=>tmForm(id),lcan:async id=>{if(arm("l"+id,"Tap Cancel again to cancel this test.")){await mut("labs",id,d=>{d.st="cancelled"});render()}},
 chart:id=>chart(D.admissions[id]),ched:id=>{const [a,c]=id.split("|");chart(D.admissions[a],D.admissions[a].chart.find(x=>x.id===c))},dis:id=>discharge(D.admissions[id]),
 adv:id=>form({t:"Take advance",ok:"Receive",v:{prt:true},f:[{k:"amt",l:"Amount ₹",t:"num",req:1},{k:"mode",l:"Paid by",t:"select",o:payM},{k:"prt",l:"Print advance receipt",t:"chk"}],save:async r=>{if(!num(r.amt))return "Enter an amount.";await mut("admissions",id,d=>{(d.advs=d.advs||[]).push({amt:num(r.amt),mode:r.mode,date:today(),time:nowT(),by:ME.name||op})});toast("Advance saved");if(r.prt)setTimeout(()=>{const a=D.admissions[id];advReceipt(a,(a.advs||[]).length-1)},400)}}),
 move:id=>{const x=D.admissions[id],f=WALL().flatMap(W=>beds(W).filter(b=>!occ(W,b)).map(b=>[W+"|"+b,W+", bed "+b]));form({t:"Shift ward / bed · "+P(x.pid).name,ok:"Shift",v:{d:today(),h:nowT()},f:[{t:"html",k:"c",h:`<div>Now in <b>${esc(x.ward)}, bed ${esc(x.bed)}</b></div>`},{k:"wb",l:"Shift to",t:"select",o:f,w:1,req:1},{k:"d",l:"Date",t:"date",req:1},{k:"h",l:"Time",t:"time",req:1},{k:"why",l:"Reason",list:["Improved, shifted to ward","Needs intensive care","Parents' request (private room)","Bed change"],w:1},{t:"html",k:"i",h:"<small>The patient shows in the new ward at once. The old bed is freed. Ward history prints on the discharge summary. Check bed charges on the final bill if rates differ.</small>"}],save:async r=>{const [W,b]=r.wb.split("|");if(occ(W,b))return "That bed was just taken.";const at=r.d+" "+r.h;if(r.d<x.date||at>today()+" "+nowT())return "Date must be between admission and now.";await mut("admissions",id,d=>{(d.moves=d.moves||[]).push({ward:d.ward,bed:d.bed,till:at,why:r.why,by:ME.name||op});d.ward=W;d.bed=b});toast("Shifted to "+W+", bed "+b)}})},
 pay:id=>pay(D.bills[id]),void:id=>voidB(D.bills[id]),bEdit:id=>billEdit(D.bills[id]),p_rx:id=>rxPrint(D.visits[id]),rcpt:id=>receiptPrint(D.visits[id]),p_bill:async id=>{const b=D.bills[id];if(!(await billFinal(b)))return;b.kind==="pharmacy"?phPrint(D.bills[id]):billPrint(D.bills[id])},p_lab:id=>labPrint(D.labs[id]),p_dis:id=>disGo(D.admissions[id],()=>disPrint(D.admissions[id])),refl:id=>refLetter(D.admissions[id]),
 csv:()=>{const q=s=>{s=String(s??"");if(/^[=+@-]/.test(s)&&isNaN(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};return save("Teggi collection "+today()+".csv","﻿Date,Type,Patient,Reference,Amount,Paid by\n"+rowsPaid(addD(today(),1-rng),today()).map(r=>[r.d,r.k,r.pid?P(r.pid).name:"Walk-in",r.ref,r.amt,r.mode].map(q).join(",")).join("\n"))},
 backup:async()=>{if(!db)throw {code:"offline"};toast("Preparing backup…");const o={made:new Date().toString(),settings:S};for(const c of COLS){const s=await db.collection(c).get();o[c]=s.docs.map(d=>({id:d.id,...d.data()}))}await save("Teggi HMS backup "+today()+".json",JSON.stringify(o,null,1))},
 ftab:id=>{ftab=id;render()},rtab:id=>{rtab=id;render()},
 callNew:()=>callForm(),callEd:id=>callForm(D.calls[id]),callDone:async id=>{await mut("calls",id,d=>{d.done=true;d.doneAt=Date.now()});render()},
 fuNew:()=>pick("Follow-up for",id=>fuForm(id)),fuNew1:id=>fuForm(id),fuEd:id=>fuForm(null,D.fu[id]),fuVax:id=>fuForm(id,{type:"Vaccine"}),
 fuSt:async id=>{const [f,st]=id.split("|");await mut("fu",f,d=>{d.st=st;if(st==="Came")d.cameOn=today()});render()},
 fuNr:async id=>{await mut("fu",id,d=>{d.st="Not reachable";d.tries=(d.tries|0)+1});render()},
 fuRem:async id=>{await mut("fu",id,d=>{d.st="Reminded";d.remindedOn=today()});render()},
 vaxRem:()=>toast("Reminder opened in WhatsApp"),vaxGive:id=>vaxForm(id),svc1:id=>svcForm(id),
 svcDel:async id=>{if(arm("s"+id,"Tap Remove again to delete this unbilled service.")){await db.doc("svcs/"+id).delete();delete D.svcs[id];render()}},
 refOk:async id=>{const [r,w]=id.split("|");await mut("referrals",r,d=>{d[w]="approved";d[w+"By"]=op});render()},
 refSent:async id=>{const [r,w]=id.split("|");await mut("referrals",r,d=>{d[w]="sent";d[w+"On"]=today()});render()},
 refDoc:id=>refDocForm(id?D.refs[id]:{}),
 replyNew:()=>replyForm(),replyEd:id=>replyForm(D.replies[id]),
 copy:async t=>{try{await navigator.clipboard.writeText(t);toast("Copied. Paste it in WhatsApp.")}catch(e){toast("Copy was blocked. Press and hold the text to copy it.")}},
 adTog:async id=>{const [a,k]=id.split("|");if(!can(k==="pharm"?"ipd":"clinical")){toast("Your role does not have access to this.");return}await mut("admissions",a,d=>{d[k]=!d[k]});render()},
 adSum:async id=>{const [a,v]=id.split("|");await mut("admissions",a,d=>{d.sum=+v});render()},
 adPlan:async id=>{const [a,v]=id.split("|");await mut("admissions",a,d=>{d.plan=!!v});render()},
 menu:()=>document.body.classList.toggle("navopen"),
 signout:async()=>{await window.signOutNow()},
 chpw:()=>form({t:"Change your password",ok:"Change password",f:[{t:"html",k:"i",w:1,h:"<p class=\"s\">Your first password is your phone number. Choose a new one that others can't guess: at least 8 letters or numbers. If you forget it, the administrator can reset it to your phone number.</p>"},{k:"p1",l:"New password",t:"password",req:1},{k:"p2",l:"Type it again",t:"password",req:1}],
  save:async r=>{if(r.p1.length<8)return "Use at least 8 characters.";if(r.p1!==r.p2)return "The two passwords don't match.";if(ME.phone&&r.p1===ME.phone)return "Choose something other than your phone number.";const {error}=await SB.auth.updateUser({password:r.p1});if(error)return /different|same/i.test(error.message)?"That is your current password. Choose a new one.":error.message;toast("Password changed. Use the new one next time you sign in.")}}),
 uRole:async id=>{const [u,r]=id.split("|");const {error}=await SB.from("profiles").update({role:r}).eq("id",u);if(error)throw {msg:error.message};toast(r==="pending"?"Access removed":"Role saved");await ADM_LOAD.users()},
 uNew:()=>{const mk=n=>n.toLowerCase().replace(/[^a-z\s]/g,"").trim().split(/\s+/).filter(Boolean).join(".");let own=false;
  form({t:"Add staff",ok:"Create login",f:[{k:"name",l:"Full name (first and last)",req:1,w:1},{k:"un",l:"Username",req:1},{k:"ph",l:"Phone number (this is the password)",req:1},{k:"role",l:"Role",t:"select",o:[...Object.values(ROLEL),...(isOwner()?["Administrator"]:[])],req:1},{t:"html",k:"dmi",w:1,h:"<small>Staff choose Day or Night when they sign in, and are blocked outside that shift.</small>"}],
   ch:(r,d)=>{const u=d.querySelector("[name=un]");if(document.activeElement===u)own=true;if(!own)u.value=mk(r.name||"")},
   save:async r=>{const ph=r.ph.replace(/\D/g,"");if(ph.length!==10)return "Phone number must be 10 digits.";if(!/^[a-z][a-z0-9]*(\.[a-z0-9]+)*$/.test(r.un.toLowerCase()))return "Username can only have letters, numbers and dots, like ravi.patil";
    const role=r.role==="Administrator"?"admin":Object.keys(ROLEL).find(k=>ROLEL[k]===r.role);const {data:nid,error}=await SB.rpc("admin_create_staff",{p_name:r.name,p_username:r.un.toLowerCase(),p_phone:ph,p_role:role});if(error)return error.message;if(nid)await SB.from("profiles").update({duty_mode:"pick"}).eq("id",nid);
    toast("Login created: "+r.un.toLowerCase()+" / "+ph);await ADM_LOAD.users()}})},
 uPhone:id=>{const u=(ADM.users||[]).find(x=>x.id===id)||{};form({t:"Change phone · "+(u.name||""),ok:"Save",v:{ph:u.phone||""},f:[{k:"ph",l:"Phone number (the password is reset to this number)",req:1}],
   save:async r=>{const ph=r.ph.replace(/\D/g,"");if(ph.length!==10)return "Phone number must be 10 digits.";const {error}=await SB.rpc("admin_set_staff_phone",{p_id:id,p_phone:ph});if(error)return error.message;toast("Phone and password updated");await ADM_LOAD.users()}})},
 uAct:async id=>{const [u,v]=id.split("|");const {error}=await SB.from("profiles").update({active:v==="1"}).eq("id",u);if(error)throw {msg:error.message};toast(v==="1"?"Unblocked":"Blocked");await ADM_LOAD.users()},
 perm:async id=>{const [R,f]=id.split("|");const P3=ADM.perms[R]||(ADM.perms[R]={}),v=!P3[f];const {error}=await SB.from("role_perms").upsert({role:R,feature:f,allowed:v});if(error)throw {msg:error.message};P3[f]=v;render();toast("Saved")},
 actRe:()=>ADM_LOAD.activity(),actTab:id=>{ADM.tab=id;render()},
 refCsv:()=>{const q=v=>{v=String(v??"");if(/^[=+@-]/.test(v)&&isNaN(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};const rows=refRows();return save("Teggi referrals "+(rmon||"all")+" "+today()+".csv","\ufeffDate,Patient,UHID,Patient's place,Referring doctor,Clinic,Doctor's place,Doctor's mobile,Came for,IP no,Admitted,Discharged\n"+rows.map(({r,p,d,a})=>[r.date,p.name,p.uhid,p.place,"Dr. "+(d.name||""),d.clinic,d.place,d.phone,a?"Admission":"OPD",a?.ip,a?.date,a?.out].map(q).join(",")).join("\n"))},
 seed:seed,unseed:async()=>{if(!arm("un","Tap again to delete the sample patients and everything recorded for them."))return;const ids=new Set(all("patients").filter(p=>p.demo).map(p=>p.id));for(const c of ["visits","labs","bills","admissions","stock","fu","calls","referrals","vax","svcs","patients"])for(const x of all(c))if(x.demo||ids.has(x.pid)){await db.doc(c+"/"+x.id).delete();delete D[c][x.id]}toast("Sample records removed");render()}};
async function seed(){if(!db)throw {code:"offline"};if(all("patients").some(p=>p.demo))return;toast("Loading sample patients…");const t=today(),d=n=>addD(t,-n),put2=(c,o)=>put(c,{...o,demo:true});
  const m=await put2("patients",{uhid:"S1",name:"Sample Lakshmi",sex:"Female",dob:d(9900),phone:"5550100001",place:"Bilagi",blood:"O+"}),b=await put2("patients",{uhid:"S2",name:"B/o Sample Lakshmi",sex:"Male",dob:d(5),ga:"33",bw:"1.92",motherId:m,phone:"5550100001",place:"Bilagi"}),k=await put2("patients",{uhid:"S3",name:"Sample Akash",sex:"Male",dob:d(1300),phone:"5550100002",place:"Galagali",allergy:"Amoxicillin"}),g=await put2("patients",{uhid:"S4",name:"Sample Sneha",sex:"Female",dob:d(300),phone:"5550100003",place:"Bagalkot"}),r=await put2("patients",{uhid:"S5",name:"Sample Ravi",sex:"Male",dob:d(2200),phone:"5550100004",place:"Bilagi"});
  const adm=(p,ip,ward,bed,n,dx,adv,chart)=>put2("admissions",{pid:p,ip,ward,bed,date:d(n),time:"00:10",dx,doctor:S.doctors[0],from:"OPD",scheme:"Self-pay",advs:adv?[{amt:adv,mode:"UPI",date:t}]:[],chart,out:""});
  const ch=[];[[5,"1.920"],[4,"1.860"],[3,"1.815"],[2,"1.800"],[1,"1.810"],[0,"1.825"]].forEach(([n,wt])=>ch.push({id:nid(),at:d(n)+" 00:10",wt,temp:n===3?"36.2":"36.8",hr:"146",rr:"52",spo2:"95",sup:n>2?"CPAP":"Nasal prongs O₂"}));const now=new Date();for(let i=1;i<=7;i++){const x=new Date(now-i*3*36e5);ch.push({id:nid(),at:ymd(x)+" "+pad(x.getHours())+":"+pad(x.getMinutes()),feed:"18",iv:"15",urine:"16",temp:"36.9",spo2:i===4?"88":"95",hr:"142"})}ch.sort((x,y)=>x.at<y.at?-1:1);
  if(!occ("NICU","N1"))await adm(b,"IP901","NICU","N1",5,"Preterm 33 weeks, respiratory distress",5000,ch);if(!occ("General ward","G2"))await adm(g,"IP902","General ward","G2",1,"Bronchiolitis",2000,[{id:nid(),at:d(1)+" 10:00",wt:"8.4",temp:"38.4",hr:"150",rr:"58",spo2:"91",sup:"Nasal prongs O₂"}]);
  await put2("visits",{pid:k,date:t,time:nowT(),tok:1,type:"newfile",fee:170,mode:"Cash",doctor:S.doctors[0],st:"waiting",complaint:"Fever 2 days, ear pain",wt:"13.6",temp:"38.6"});await put2("visits",{pid:r,date:t,time:nowT(),tok:2,type:"newopd",fee:150,mode:"UPI",doctor:S.doctors[0],st:"waiting",complaint:"Cough 4 days"});
  await put2("labs",{pid:b,test:"Serum bilirubin",st:"ordered",date:t,time:nowT(),price:0});await put2("labs",{pid:g,test:"CBC",st:"collected",date:t,time:nowT(),price:0});
  const ey=n=>{const x=new Date();x.setMonth(x.getMonth()+n);return ymd(x).slice(0,7)};for(const [name,batch,e,qty,mrp,min] of [["Sample syrup A 60 mL","SA1",14,24,45,10],["Sample drops B 15 mL","SB7",2,9,60,5],["Sample amoxicillin syrup","SC3",10,4,80,10]])await put2("stock",{name,batch,exp:ey(e),qty,mrp,cost:0,min,sup:""});
  toast("Sample patients loaded");render()}
document.addEventListener("click",async e=>{const b=e.target.closest("[data-a]");if(!b||b.disabled)return;if(!ok(b.dataset.a)){e.preventDefault();toast("Your role does not have access to this.");return}b.disabled=true;try{await A[b.dataset.a](b.dataset.id)}catch(x){console.error(x);toast(errText(x))}finally{b.disabled=false}});
document.addEventListener("keydown",e=>{if(e.target.id==="gq"&&e.key==="Enter"){const v=e.target.value;view="patients";qs=v;render();const q=$("#q");if(q){q.focus();q.setSelectionRange(v.length,v.length)}}});
document.addEventListener("change",e=>{if(e.target.matches("[data-rmon]")){rmon=e.target.value;render()}});
document.addEventListener("input",e=>{if(e.target.id==="q"){qs=e.target.value;if(view==="replies"||view==="refer"||view==="lab"||view==="doses"){const c=e.target.selectionStart;render();const n=$("#q");n.focus();try{n.setSelectionRange(c,c)}catch(x){}}else list()}});
/* ---- IPD billing: ward days, doctor visits, nursing, equipment, procedures ---- */
const EQ0=["Oxygen","HFNC","CPAP","Ventilator","Phototherapy","Double-surface phototherapy","Radiant warmer","Incubator","Multipara monitor","Pulse oximeter","Infusion pump","Syringe pump","Nebuliser"];
const SUPEQ={"Nasal prongs O₂":"Oxygen","HFNC":"HFNC","CPAP":"CPAP","Ventilator":"Ventilator"};
const rateOf=(L,n)=>{const x=(L||[]).find(y=>String(y.n).toLowerCase()===String(n).toLowerCase());return x?num(x.p):""};
function segs(a){const L=[];let from=a.date+" "+(a.time||"00:00");for(const m of a.moves||[]){L.push({ward:m.ward,bed:m.bed,from,to:String(m.till)});from=String(m.till)}L.push({ward:a.ward,bed:a.bed,from,to:"9999"});return L}
const wardAt=(a,at)=>(segs(a).find(s=>s.from<=at&&at<s.to)||segs(a).slice(-1)[0]).ward;
function stayDays(a){const end=a.out||today(),D2=[];for(let d=a.date;d<=end;d=addD(d,1))D2.push({d,ward:wardAt(a,d===end&&a.out?a.out+" "+(a.otime||"12:00"):d+" 23:59")});return D2}
const drng=(x,y)=>x===y?fd(x).replace(/ \d{4}$/,""):fd(x).replace(/ \d{4}$/,"")+" – "+fd(y).replace(/ \d{4}$/,"");
const runs=D2=>{const R=[];for(const x of D2){const l=R[R.length-1];if(l&&l.ward===x.ward&&addD(l.to,1)===x.d)l.to=x.d,l.n++;else R.push({ward:x.ward,from:x.d,to:x.d,n:1})}return R};
function eqDays(a){const m={},end=a.out||today(),add=(n,d)=>{(m[n]||(m[n]=new Set())).add(d)};
 for(const e of a.equip||[]){const s=e.start.slice(0,10),t=(e.stop||end+" ").slice(0,10);for(let d=s;d<=t&&d<=end;d=addD(d,1))add(e.name,d)}
 for(const c of a.chart||[])if(SUPEQ[c.sup])add(SUPEQ[c.sup],c.at.slice(0,10));
 return Object.entries(m).map(([n,S2])=>({n,days:[...S2].sort()}))}
const BCOLS=[{k:"name",l:"Charge (type to search the rate list)",w:2.4,m:6,dl:"dl_bill"},{k:"head",l:"Head",m:2,w:1.2,o:HEADS},{k:"dt",l:"Date(s)",m:2,w:1.3},{k:"qty",l:"Qty",n:1,d:1,m:1},{k:"rate",l:"Rate ₹",n:1,m:2}];
function billMaster(){const L=[],add=(n,head,p)=>{if(n&&!L.some(x=>x.n.toLowerCase()===String(n).toLowerCase()))L.push({n:String(n),head,p:num(p)})};
 (S.services||[]).forEach(x=>add(x.n,/x-?ray/i.test(x.n)?"X-ray":/eeg/i.test(x.n)?"EEG":/o\.?a\.?e/i.test(x.n)?"OAE":"Service",x.p));(S.tests||[]).forEach(x=>add(x.n,/x-?ray/i.test(x.n)?"X-ray":"Lab",x.p));
 (S.vbrands||[]).forEach(x=>add("Vaccine: "+x.n,"Vaccine",x.p));(S.eqrates||[]).forEach(x=>add(x.n,"Equipment",x.p));(S.prrates||[]).forEach(x=>add(x.n,"Procedure",x.p));
 WARDS.forEach(w=>{if(num(S.rates?.[w]))add(w+" bed charges","Bed",S.rates[w]);if(num(S.drates?.[w]))add("Doctor visits ("+w+")","Doctor visit",S.drates[w]);if(num(S.nrates?.[w]))add("Nursing care ("+w+")","Nursing",S.nrates[w]);if(num(S.rmrates?.[w]))add("Room charges ("+w+")","Bed",S.rmrates[w])});return L}
const billDL=()=>`<datalist id="dl_bill">${billMaster().map(x=>`<option value="${esc(x.n)}">${esc(x.head)} · ₹${x.p}</option>`).join("")}</datalist>`;
function billAuto(d){const M=billMaster();d.querySelectorAll(".rw").forEach(rw=>{const n=rw.querySelector('[data-k=name]'),r=rw.querySelector('[data-k=rate]'),h=rw.querySelector('[data-k=head]');if(!n||n.value===n._last)return;const first=n._last===undefined;n._last=n.value;if(first&&r.value!=="")return;const m=M.find(x=>x.n.toLowerCase()===n.value.trim().toLowerCase());if(!m)return;r.value=m.p;if(h)h.value=m.head})}
function stayInfo(a){const t0=new Date((a.date||today())+"T"+(a.time||"00:00")),t1=a.out?new Date(a.out+"T"+(a.otime||"12:00")):new Date();const h=Math.max(0,Math.round((t1-t0)/36e5*10)/10);return {h,days:stayDays(a).length}}
document.addEventListener("click",e=>{const b=e.target.closest("[data-ss]");if(!b)return;const d=b.closest("dialog");if(!d)return;d.querySelectorAll(".rw").forEach(rw=>{const h=rw.querySelector('[data-k=head]')?.value,q=rw.querySelector('[data-k=qty]');if(q&&/^(Bed|Doctor visit|Nursing|Equipment|Oxygen)$/.test(h)){q.value=b.dataset.ss;q.dispatchEvent(new Event("input",{bubbles:true}))}});toast(b.dataset.ss==="0.5"?"Day charges set to half a day":"Day charges set to 1 day")});
const isDraft=b=>b&&b.kind!=="pharmacy"&&b.final===false&&!b.void;
async function billFinal(b){if(!isDraft(b))return true;if(!arm("fin"+b.id,"Printing or sending makes bill "+b.no+" final. It can't be edited after that. Tap again to continue."))return false;await mut("bills",b.id,d=>{d.final=true;d.finalAt=today()+" "+nowT();d.finalBy=op});return true}
function billEdit(b){if(!isDraft(b)&&!isAdmin()){toast("Bill "+b.no+" is final and can't be edited. Ask the administrator.");return}if(b.void||b.kind==="pharmacy"||b.interim)return;const a=b.aid?D.admissions[b.aid]:null,p0=paid(b);
 form({t:"Edit bill "+b.no+", "+P(b.pid).name,ok:"Save changes",x:isDraft(b)?SVPRB:"",v:{items:b.items,disc:b.disc||""},f:[{t:"html",k:"dl",h:billDL()+dzBox(b.items),w:1},{k:"items",t:"rows",l:"Charges",hint:"Change rates, quantities or dates, remove a line, or add a new charge. Type a name to pick it from the rate list.",add:"Add charge",d:b.items,c:BCOLS},...(can("bill_cancel")?[{k:"disc",l:"Discount ₹",t:"num"}]:[]),{k:"why",l:"Reason for the change",w:1,req:1,hint:"Kept in the activity log with the old and new bill."},{t:"html",k:"tot",h:""},{k:"rmode",l:"If money must be returned, paid back by",t:"select",o:["Cash","UPI"]}],
  ch:(r,d)=>{billAuto(d);const t=r2(lines(r)-num(can("bill_cancel")?r.disc:b.disc)),bal=r2(t-p0);d.querySelector("#f_tot").innerHTML=`<h2>${inr(t)} new total</h2><div>Was ${inr(net(b))}. Already received ${inr(p0)}.</div><div><b>${bal<0?inr(-bal)+" to return to the family":bal?inr(bal)+" will be due":"Fully paid"}</b></div>`},
  save:async r=>{r.items=dzClean(r.items);if(!r.items.length)return "Add at least one charge.";if(r.items.some(i=>i.rate===""))return "Enter a rate for every line.";const disc=can("bill_cancel")?num(r.disc):num(b.disc);if(disc>lines(r))return "Discount is more than the charges.";
   let bad="";await mut("bills",b.id,d=>{if(d.void){bad="This bill was cancelled.";return false}d.items=r.items.map(i=>({...i,qty:num(i.qty),rate:num(i.rate)}));d.disc=disc;const over=r2(paid(d)-net(d));if(over>0)d.pays.push({amt:-over,mode:r.rmode||"Cash",date:today(),note:"Returned after bill change"});d.due=r2(net(d)-paid(d));(d.edits=d.edits||[]).push({at:today()+" "+nowT(),by:op,why:r.why})});if(bad)return bad;if(SVPR){await svprDo(b.id);toast("Bill "+b.no+" updated and final")}else toast("Bill "+b.no+" updated")}})}
function billKind(b){const h=new Set((b.items||[]).map(i=>i.head||"Other"));const lab=[...h].every(x=>/Lab|X-ray|EEG|OAE/.test(x)),sv=[...h].every(x=>/Service/.test(x)),vx=[...h].every(x=>/Vaccine/.test(x));return lab?"Lab bill":sv?"Services bill":vx?"Vaccine bill":"Bill"}
function noDue(a){const pid=a.pid,from=a.date||"",L=[];
 const lb=all("labs").filter(l=>l.pid===pid&&!l.billed&&l.st!=="cancelled"&&(l.date||"")>=from),sv=all("svcs").filter(x=>x.pid===pid&&!x.billed&&(x.date||"")>=from),vx=all("vax").filter(x=>x.pid===pid&&!x.billed&&num(x.price)>0&&(x.date||"")>=from);
 if(lb.length||sv.length||vx.length)L.push({t:"Lab & services not billed",d:[lb.length&&lb.length+" lab test"+(lb.length>1?"s":""),sv.length&&sv.length+" service"+(sv.length>1?"s":""),vx.length&&vx.length+" vaccine"+(vx.length>1?"s":"")].filter(Boolean).join(", "),fix:"ls"});
 const hb=all("bills").filter(b=>b.pid===pid&&!b.void&&b.kind!=="pharmacy"&&num(b.due)>0&&(b.date||"")>=from&&!(b.aid===a.id&&!b.part));
 if(hb.length)L.push({t:"Lab & services bill not paid",d:hb.map(b=>b.no+" · "+inr(b.due)+" due").join("; "),fix:"pay",id:hb[0].id});
 const c=phAcc(a),pb=all("bills").filter(b=>b.pid===pid&&b.kind==="pharmacy"&&!b.void&&num(b.due)>0&&(b.date||"")>=from&&b.aid!==a.id);
 if(c.ub.length)L.push({t:"Pharmacy: medicines issued, not billed",d:inr(c.uT)+" on the patient's pharmacy account. The pharmacist must make the bill."});
 if(c.due||pb.length)L.push({t:"Pharmacy bill not paid",d:inr(r2(c.due+pb.reduce((s,b)=>s+num(b.due),0)))+" due at the pharmacy counter."});
 return L}
function ipFinal(a){if(!a.out)return bill(a.pid,a);const L=noDue(a);if(!L.length)return bill(a.pid,a);
 form({t:"No-due check · "+P(a.pid).name,ok:"",f:[{t:"html",k:"h",w:1,h:`<p>The IPD final bill can be made only after lab, services and pharmacy have no dues.</p>${L.map(x=>`<div class="li" style="align-items:center"><div class="sp"><b style="color:var(--bad)">✗ ${esc(x.t)}</b><div class="s">${esc(x.d)}</div></div>${x.fix==="ls"?btn("lsBill","Make lab & services bill",a.id,"p"):x.fix==="pay"?btn("pay","Receive payment",x.id,"p"):""}</div>`).join("")}<p class="s">When everything is cleared, tap Make final bill again.</p>`}]})}
function billDraft(a){const it=billDraft0(a);return a&&a.pkg?pkgApply(a,it):it}
function billDraft0(a){const D2=stayDays(a),R=runs(D2),items=[];
 for(const r of R)items.push({name:r.ward+" bed charges",head:"Bed",dt:drng(r.from,r.to),qty:r.n,rate:S.rates?.[r.ward]??""});
 for(const r of R)if(num(S.drates?.[r.ward])>0)items.push({name:"Doctor visits ("+r.ward+")",head:"Doctor visit",dt:drng(r.from,r.to),qty:r.n,rate:num(S.drates[r.ward])});
 for(const r of R)if(num(S.rmrates?.[r.ward])>0)items.push({name:"Room charges ("+r.ward+")",head:"Bed",dt:drng(r.from,r.to),qty:r.n,rate:num(S.rmrates[r.ward])});
 for(const r of R)if(num(S.nrates?.[r.ward])>0)items.push({name:"Nursing care ("+r.ward+")",head:"Nursing",dt:drng(r.from,r.to),qty:r.n,rate:num(S.nrates[r.ward])});
 for(const e of eqDays(a))items.push({name:e.n,head:"Equipment",dt:runs(e.days.map(d=>({d,ward:e.n}))).map(r=>drng(r.from,r.to)).join(", "),qty:e.days.length,rate:rateOf(S.eqrates,e.n)});
 for(const x of (a.procs||[]).slice().sort((p,q)=>p.at<q.at?-1:1))items.push({name:x.name,head:"Procedure",dt:drng(x.at.slice(0,10),x.at.slice(0,10)),qty:1,rate:rateOf(S.prrates,x.name)});
 return items}

/* equipment in use, started and stopped from the IPD page */
function eqForm(a,e={}){const now=nowS();form({t:(e.id?"Edit":"Start")+" equipment · "+P(a.pid).name,ok:"Save",v:{...e,sd:(e.start||now).slice(0,10),st:(e.start||now).slice(11,16),ed:e.stop?e.stop.slice(0,10):"",et:e.stop?e.stop.slice(11,16):""},
 f:[{k:"name",l:"Equipment",req:1,w:1,list:[...new Set([...(S.eqrates||[]).map(x=>x.n),...EQ0])]},{k:"sd",l:"Started on",t:"date",req:1},{k:"st",l:"Time",t:"time",req:1},...(e.id?[{k:"ed",l:"Stopped on",t:"date"},{k:"et",l:"Time",t:"time"},{k:"del",l:"Remove this entry",t:"chk"}]:[])],
 save:async r=>{const start=r.sd+" "+r.st,stop=r.ed?r.ed+" "+(r.et||"12:00"):"";if(r.sd<a.date)return "Start is before admission.";if(stop&&stop<start)return "Stop is before start.";
  await mut("admissions",a.id,d=>{const L=d.equip||(d.equip=[]),i=L.findIndex(x=>x.id===e.id);if(r.del){if(i>=0)L.splice(i,1);return}const o={id:e.id||nid(),name:r.name,start,stop,by:ME.name||op};if(i>=0)L[i]=o;else L.push(o)});toast("Saved")}})}
const eqStop=async(a,id)=>{await mut("admissions",a.id,d=>{const x=(d.equip||[]).find(y=>y.id===id);if(x&&!x.stop)x.stop=nowS()});toast("Stopped")};
function eqCard(a){const L=a.equip||[],on=L.filter(e=>!e.stop),off=L.filter(e=>e.stop);
 return `<div class="pv"><div class="pvh"><b>Equipment</b>${a.out?"":btn("ieq","Start equipment",a.id)}</div>${on.length?on.map(e=>`<div><b>${esc(e.name)}</b> since ${esc(fd(e.start.slice(0,10)))} ${esc(e.start.slice(11))} ${a.out?"":btn("ieqs","Stop",a.id+"|"+e.id,"x")+btn("ieq","Edit",a.id+"|"+e.id)}</div>`).join(""):"<div class='s'>Nothing running. Oxygen, HFNC, CPAP and ventilator charted under Breathing support are counted too.</div>"}
 ${off.length?`<div class="s">${off.map(e=>esc(e.name)+" "+esc(drng(e.start.slice(0,10),e.stop.slice(0,10)))).join(" · ")}</div>`:""}</div>`}

/* ---- prints ---- */
const billHead=(b,a,p)=>`<div class="grid"><div><div class="lbl">Patient</div><b>${esc(p.name||"")}</b></div><div><div class="lbl">UHID${a?" / IP No.":""}</div>${esc([p.uhid,a&&a.ip].filter(Boolean).join(" / "))}</div><div><div class="lbl">Age / sex</div>${esc([p.dob?age(p):"",p.sex].filter(Boolean).join(" / "))}</div>
 <div><div class="lbl">Parent / guardian</div>${esc(p.guard||p.fname||"")}</div><div><div class="lbl">Mobile</div>${esc(p.phone||"")}</div><div><div class="lbl">Bill date</div>${esc(fd(b.date))} ${esc(b.time||"")}</div>
 ${a?`<div><div class="lbl">Admitted</div>${esc(fd(a.date))} ${esc(a.time||"")}</div><div><div class="lbl">Discharged</div>${a.out?esc(fd(a.out))+" "+esc(a.otime||""):"Still admitted"}</div><div><div class="lbl">Consultant</div>${esc(a.doctor||"")}</div>`:""}</div>`;
function billPrintOld(b){if(b.kind==="pharmacy")return phPrint(b);const p=b.pid?P(b.pid):{name:b.who||"Walk-in customer"},a=D.admissions[b.aid],H={};for(const i of b.items){const h=i.head||"Other";H[h]=r2((H[h]||0)+num(i.qty)*num(i.rate))}
 const tot=net(b),pd=paid(b);
 printHtml("Bill "+b.no,`<div class="pg">${HDR}<h2>${b.void?"CANCELLED · ":""}${a&&b.part!=="ls"?(b.interim?"IPD interim bill":"IPD final bill"):b.part==="ls"?"Lab & services bill":billKind(b)} <span style="font-weight:400;font-size:10pt;color:#555">· No. ${esc(b.no)}</span></h2>${billHead(b,a,p)}
 ${a&&(a.moves||[]).length?`<div class="sec"><b class="t">Ward stay</b><div class="pre">${esc(wardHist(a).join("\n"))}</div></div>`:""}
 <div class="sec"><b class="t">Summary</b><table class="bt"><tr><th>Head</th><th class="r">Amount ₹</th></tr>${Object.entries(H).map(([h,v])=>`<tr><td>${esc(h)}</td><td class="r">${v.toFixed(2)}</td></tr>`).join("")}
 <tr><td>Total charges</td><td class="r"><b>${lines(b).toFixed(2)}</b></td></tr>${num(b.disc)?`<tr><td>Discount</td><td class="r">– ${num(b.disc).toFixed(2)}</td></tr>`:""}<tr class="gt"><td><b>Net amount</b></td><td class="r"><b>${tot.toFixed(2)}</b></td></tr></table><div class="s">Rupees ${esc(words(tot))} only</div></div>
 <div class="sec"><b class="t">Itemised charges</b><table class="bt"><tr><th>#</th><th>Item</th><th>Date(s)</th><th class="r">Qty</th><th class="r">Rate ₹</th><th class="r">Amount ₹</th></tr>${b.items.map((i,k)=>`<tr><td>${k+1}</td><td>${esc(i.name)}${i.head?` <span class="s">(${esc(i.head)})</span>`:""}</td><td>${esc(i.dt||"")}</td><td class="r">${esc(i.qty)}</td><td class="r">${num(i.rate).toFixed(2)}</td><td class="r">${r2(num(i.qty)*num(i.rate)).toFixed(2)}</td></tr>`).join("")}</table></div>
 <div class="sec"><b class="t">Advance and payments</b><table class="bt"><tr><th>Date</th><th>Details</th><th>Mode</th><th class="r">Amount ₹</th></tr>${(b.pays||[]).map(x=>`<tr><td>${esc(fd(x.date))}</td><td>${esc(x.note||(x.mode==="Advance"?"Advance paid during the stay":"Payment"))}</td><td>${esc(x.mode==="Advance"?"Adjusted":x.mode)}</td><td class="r">${num(x.amt).toFixed(2)}</td></tr>`).join("")||`<tr><td colspan="4">No payments yet</td></tr>`}
 ${a&&(a.advs||[]).length?`<tr><td colspan="4" class="s">Advances received: ${(a.advs||[]).map(x=>esc(fd(x.date))+" "+esc(x.mode)+" ₹"+num(x.amt).toFixed(2)).join(" · ")}</td></tr>`:""}
 <tr class="gt"><td colspan="3"><b>Total received</b></td><td class="r"><b>${pd.toFixed(2)}</b></td></tr><tr class="gt"><td colspan="3"><b>${b.void?"Bill cancelled":b.due>0?"Balance due":b.due<0?"Refunded":"Fully paid"}</b></td><td class="r"><b>${Math.abs(num(b.due)).toFixed(2)}</b></td></tr></table></div>
 <div class="sign"><div class="ln">Authorised signatory<br><span class="s">Teggi Hospital</span></div></div>
 ${b.nodue&&!b.interim?`<div class="s" style="margin-top:3mm">✓ ${esc(b.nodue)}</div>`:""}<div class="ft">${a&&b.part!=="ls"?"Lab tests, services and medicines are billed separately.":"Medicines are billed separately by the hospital pharmacy."} · Teggi Hospital, Gandhi Circle, Gandhi Nagar, Bilagi · 7259990914</div></div>`,"A4")}
function advReceiptOld(a,i){const p=P(a.pid),x=(a.advs||[])[i];if(!x)return;
 printHtml("Advance receipt "+p.name,`<div class="pg">${HDR}<h2>Advance receipt <span style="font-weight:400;font-size:10pt;color:#555">· ${esc((a.ip||"")+"-A"+(i+1))}</span></h2>
 <div class="grid"><div><div class="lbl">Patient</div><b>${esc(p.name)}</b></div><div><div class="lbl">UHID / IP No.</div>${esc([p.uhid,a.ip].filter(Boolean).join(" / "))}</div><div><div class="lbl">Date</div>${esc(fd(x.date))}</div></div>
 <div class="sec"><b class="t">Received</b><div style="font-size:14pt"><b>₹ ${num(x.amt).toFixed(2)}</b> by ${esc(x.mode)}</div><div>Rupees ${esc(words(x.amt))} only, as advance towards the hospital stay in ${esc(a.ward)}.</div></div>
 <div class="sign"><div class="ln">Received by${x.by?"<br>"+esc(x.by):""}</div></div></div>`,"A5")}
function casePrint(a){const p=P(a.pid),dr=regOf(a.doctor),S2=(t,x)=>x?`<div class="sec"><b class="t">${t}</b><div class="pre">${esc(x)}</div></div>`:"",nb=(days(p)??99)<=28;
 const N=[...(a.notes||[])].sort((x,y)=>x.at<y.at?-1:1),M=[...(a.meds||[])].sort((x,y)=>x.start<y.start?-1:1),G=[...(a.given||[])].sort((x,y)=>x.at<y.at?-1:1),C=[...(a.chart||[])].sort((x,y)=>x.at<y.at?-1:1),cols=CH.filter(k=>C.some(x=>x[k.k])),mn=Object.fromEntries(M.map(m=>[m.id,m]));
 const tbl=(h,rows)=>rows.length?`<table class="bt"><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c??"")}</td>`).join("")}</tr>`).join("")}</table>`:"<div class='s'>None recorded.</div>";
 printHtml("Case sheet "+p.name+" "+(a.ip||""),`<div class="pg">${HDR}<h2>IPD case sheet</h2>
 <div class="grid"><div><div class="lbl">Patient</div><b>${esc(p.name)}</b></div><div><div class="lbl">UHID / IP No.</div>${esc([p.uhid,a.ip].filter(Boolean).join(" / "))}</div><div><div class="lbl">Age / sex</div>${esc([age(p),p.sex].filter(Boolean).join(" / "))}</div>
 <div><div class="lbl">Parent / guardian</div>${esc(p.guard||p.fname||"")}</div><div><div class="lbl">Mobile</div>${esc(p.phone||"")}</div><div><div class="lbl">Address</div>${esc([p.house,p.area,p.place,p.taluk,p.district].filter(Boolean).join(", "))}</div>
 <div><div class="lbl">Admitted</div>${esc(fd(a.date))} ${esc(a.time||"")}</div><div><div class="lbl">Discharged</div>${a.out?esc(fd(a.out))+" "+esc(a.otime||"")+", "+esc(a.outc||""):"Still admitted"}</div><div><div class="lbl">Consultant</div>${esc(a.doctor||"")}</div>
 <div><div class="lbl">Referred by</div>${esc(a.refby||"")}</div><div><div class="lbl">Came from</div>${esc(a.from||"")}</div><div><div class="lbl">Weight at admission</div>${esc(a.wt?a.wt+" kg":"")}</div></div>
 ${p.allergy?`<div class="al">Allergy: ${esc(p.allergy)}</div>`:""}
 ${S2("Diagnosis at admission",a.dx)}${S2("Final diagnosis",[a.fdx,a.fdx2].filter(Boolean).join("\n"))}${S2("Ward stay",wardHist(a).join("\n"))}
 ${a.assess?`<div class="sec"><b class="t">Admission assessment · ${esc(fd(a.assess.at.slice(0,10)))} ${esc(a.assess.at.slice(11))} · ${esc(a.assess.by||"")}</b>${assHtml(a.assess)}</div>`:""}
 <div class="sec"><b class="t">Doctor's round notes</b>${N.length?N.map(n=>`<div class="nt"><b>${esc(fd(n.at.slice(0,10)))} ${esc(n.at.slice(11))}</b> · ${esc(n.by||"")}${n.find?`<div><i>Findings:</i> <span class="pre">${esc(n.find)}</span></div>`:""}${n.ass?`<div><i>Assessment:</i> <span class="pre">${esc(n.ass)}</span></div>`:""}${n.plan?`<div><i>Plan and orders:</i> <span class="pre">${esc(n.plan)}</span></div>`:""}</div>`).join(""):"<div class='s'>None recorded.</div>"}</div>
 <div class="sec"><b class="t">Procedures</b>${tbl(["Date and time","Procedure","Done by","Details"],(a.procs||[]).slice().sort((x,y)=>x.at<y.at?-1:1).map(x=>[fd(x.at.slice(0,10))+" "+x.at.slice(11),x.name,x.by,x.note]))}</div>
 <div class="sec"><b class="t">Medicine orders</b>${tbl(["Medicine","Dose","Route","How often","Started","Stopped","Ordered by"],M.map(m=>[rxName(m),m.dose+(m.rate?", "+m.rate+" mL/h":""),m.route,m.freq,fd(m.start.slice(0,10))+" "+m.start.slice(11,16),m.stop?fd(m.stop.slice(0,10))+" "+m.stop.slice(11,16):"",m.by]))}</div>
 <div class="sec"><b class="t">Medicine administration record</b>${tbl(["Given at","Due at","Medicine","Status","By","Note"],G.map(g=>[fd(g.at.slice(0,10))+" "+g.at.slice(11),g.slot&&g.slot!==g.at?g.slot.slice(11):"",mn[g.oid]?rxName(mn[g.oid])+" "+(mn[g.oid].dose||""):"",g.st,g.by,g.note]))}</div>
 <div class="sec"><b class="t">Vitals and intake / output chart</b>${tbl(["Time",...cols.map(k=>k.l)],C.map(x=>[fd(x.at.slice(0,10)).replace(/ \d{4}$/,"")+" "+x.at.slice(11),...cols.map(k=>x[k.k])]))}</div>
 ${(a.fplan||[]).length?`<div class="sec"><b class="t">Feeding and fluid plans</b>${a.fplan.slice().sort((x,y)=>x.at<y.at?-1:1).map(x=>fplanCard(a,x,false)).join("")}</div>`:""}
 <div class="sec"><b class="t">Nursing notes and handovers</b>${(a.nnotes||[]).length?a.nnotes.slice().sort((x,y)=>x.at<y.at?-1:1).map(n=>`<div class="nt"><b>${n.kind==="Handover"?"Handover":"Note"} · ${esc(fd(n.at.slice(0,10)))} ${esc(n.at.slice(11))}</b> · ${esc(n.shift||"")} · ${esc(n.by||"")}${nnHtml(n)}</div>`).join(""):"<div class='s'>None recorded.</div>"}</div>
 <div class="sec"><b class="t">Equipment used</b>${tbl(["Equipment","Days","Dates"],eqDays(a).map(e=>[e.n,e.days.length,runs(e.days.map(d=>({d,ward:e.n}))).map(r=>drng(r.from,r.to)).join(", ")]))}</div>
 ${S2("Investigations",a.inv||labsDuring(a))}
 ${a.out?`<div class="sec pb"><b class="t">Discharge</b></div>${S2("Presenting complaints",a.pres)}${S2("Course in hospital",a.course)}${S2("Treatment given",a.tx)}${S2("Procedures done",a.proc)}${S2("Condition at discharge",[a.cond,a.dwt&&"Weight "+a.dwt+" kg"].filter(Boolean).join(" "))}${a.rx?.length?`<div class="sec"><b class="t">Medicines at discharge</b>${rxTable(a.rx)}</div>`:""}${S2("Follow-up",a.review?fd(a.review)+(a.fuwith?" · "+a.fuwith:""):"")}`:""}
 ${(a.consents||[]).length?`<div class="sec pb"><b class="t">Consents</b>${a.consents.map(c=>consHtml(c,a)).join("")}</div>`:""}
 <div class="sign"><div class="ln">${sigImg(a.doctor,"dis")}<b>${esc(a.doctor||"")}</b>${dr.qual?`<br>${esc(dr.qual)}`:""}${dr.reg?`<br>Reg. No. ${esc(dr.reg)}`:""}</div></div>
 <div class="ft">Certified true copy of the hospital record. Printed ${esc(fd(today()))} ${esc(nowT())}. Teggi Hospital, Gandhi Circle, Gandhi Nagar, Bilagi · 7259990914</div></div>`,"A4")}

/* ---- Paperless IPD: consents, admission assessment, vitals schedule, nursing notes, feeding plan, PDF sharing ---- */
const RELKN={Mother:"ತಾಯಿ",Father:"ತಂದೆ",Guardian:"ಪೋಷಕರು",Grandmother:"ಅಜ್ಜಿ",Grandfather:"ಅಜ್ಜ",Relative:"ಸಂಬಂಧಿ"};
const LANGKN={Kannada:"ಕನ್ನಡ",English:"ಇಂಗ್ಲಿಷ್",Hindi:"ಹಿಂದಿ",Marathi:"ಮರಾಠಿ",Urdu:"ಉರ್ದು"};
const CONS={
 adm:{t:"Consent for admission and treatment",tk:"ದಾಖಲಾತಿ ಮತ್ತು ಚಿಕಿತ್ಸೆಗೆ ಒಪ್ಪಿಗೆ",x:[],
  en:"I, {g} ({rel}) of {name}, give my consent for the admission of my child to Teggi Hospital ({ward}) and for the examination, investigations, medicines, injections, IV fluids, oxygen, monitoring and nursing care that the treating doctors consider necessary. The nature of the illness, the treatment plan and the expected charges have been explained to me in {lang}. I understand that the response to treatment varies and that no outcome can be guaranteed. I agree to follow the hospital rules and to inform the staff before taking my child out of the ward.",
  kn:"{name} ಇವರ {relk} ಆಗಿರುವ ನಾನು {g}, ನನ್ನ ಮಗುವನ್ನು ತೆಗ್ಗಿ ಆಸ್ಪತ್ರೆಗೆ ({ward}) ದಾಖಲಿಸಲು ಹಾಗೂ ಚಿಕಿತ್ಸೆ ನೀಡುವ ವೈದ್ಯರು ಅಗತ್ಯವೆಂದು ಪರಿಗಣಿಸುವ ತಪಾಸಣೆ, ಪರೀಕ್ಷೆಗಳು, ಔಷಧಿಗಳು, ಇಂಜೆಕ್ಷನ್‌ಗಳು, ಐವಿ ದ್ರಾವಣ, ಆಮ್ಲಜನಕ, ನಿಗಾವಣೆ ಮತ್ತು ಶುಶ್ರೂಷೆಗೆ ಒಪ್ಪಿಗೆ ನೀಡುತ್ತೇನೆ. ಕಾಯಿಲೆಯ ಸ್ವರೂಪ, ಚಿಕಿತ್ಸೆಯ ಯೋಜನೆ ಮತ್ತು ಅಂದಾಜು ವೆಚ್ಚವನ್ನು ನನಗೆ {langk} ಭಾಷೆಯಲ್ಲಿ ವಿವರಿಸಲಾಗಿದೆ. ಚಿಕಿತ್ಸೆಗೆ ಸ್ಪಂದನೆ ಎಲ್ಲರಲ್ಲೂ ಒಂದೇ ರೀತಿ ಇರುವುದಿಲ್ಲ ಮತ್ತು ಯಾವುದೇ ಫಲಿತಾಂಶವನ್ನು ಖಚಿತಪಡಿಸಲಾಗುವುದಿಲ್ಲ ಎಂದು ನನಗೆ ಅರ್ಥವಾಗಿದೆ. ಆಸ್ಪತ್ರೆಯ ನಿಯಮಗಳನ್ನು ಪಾಲಿಸಲು ಮತ್ತು ಮಗುವನ್ನು ವಾರ್ಡ್‌ನಿಂದ ಹೊರಗೆ ಕರೆದೊಯ್ಯುವ ಮೊದಲು ಸಿಬ್ಬಂದಿಗೆ ತಿಳಿಸಲು ಒಪ್ಪುತ್ತೇನೆ."},
 proc:{t:"Consent for procedure / transfusion",tk:"ಚಿಕಿತ್ಸಾ ವಿಧಾನ / ರಕ್ತ ನೀಡಿಕೆಗೆ ಒಪ್ಪಿಗೆ",x:["proc","risks"],
  en:"I, {g} ({rel}) of {name}, give my consent for: {proc}. The doctor has explained to me in {lang} why it is needed, how it is done, its benefits, the possible risks and complications ({risks}) and the alternatives. I understand that complications can occur despite due care. I also consent to sedation or anaesthesia, and to blood or blood products, if these are needed during the procedure.",
  kn:"{name} ಇವರ {relk} ಆಗಿರುವ ನಾನು {g}, ಈ ಚಿಕಿತ್ಸಾ ವಿಧಾನಕ್ಕೆ ಒಪ್ಪಿಗೆ ನೀಡುತ್ತೇನೆ: {proc}. ಇದು ಏಕೆ ಅಗತ್ಯ, ಹೇಗೆ ಮಾಡಲಾಗುತ್ತದೆ, ಅದರ ಪ್ರಯೋಜನಗಳು, ಸಂಭವನೀಯ ಅಪಾಯಗಳು ಮತ್ತು ತೊಂದರೆಗಳು ({risks}) ಹಾಗೂ ಬೇರೆ ಆಯ್ಕೆಗಳನ್ನು ವೈದ್ಯರು ನನಗೆ {langk} ಭಾಷೆಯಲ್ಲಿ ವಿವರಿಸಿದ್ದಾರೆ. ಎಲ್ಲಾ ಎಚ್ಚರಿಕೆ ವಹಿಸಿದರೂ ತೊಂದರೆಗಳು ಸಂಭವಿಸಬಹುದು ಎಂದು ನನಗೆ ಅರ್ಥವಾಗಿದೆ. ಅಗತ್ಯವಿದ್ದರೆ ನಿದ್ರಾಜನಕ ಅಥವಾ ಅರಿವಳಿಕೆ ಔಷಧಿ ಹಾಗೂ ರಕ್ತ ಅಥವಾ ರಕ್ತದ ಉತ್ಪನ್ನಗಳನ್ನು ನೀಡಲು ಸಹ ಒಪ್ಪಿಗೆ ನೀಡುತ್ತೇನೆ."},
 risk:{t:"High-risk / critical condition consent",tk:"ಗಂಭೀರ ಸ್ಥಿತಿಯ ಬಗ್ಗೆ ತಿಳುವಳಿಕೆ ಮತ್ತು ಒಪ್ಪಿಗೆ",x:["cond"],
  en:"I, {g} ({rel}) of {name}, have been informed in {lang} that my child is critically ill with {cond}. The doctor has explained the seriousness of the condition, the treatment being given (including the possible need for ventilation or other life support), and that despite the best care the condition may worsen, may leave lasting disability or may be life-threatening. I have had the chance to ask questions. I consent to continue treatment at Teggi Hospital.",
  kn:"{name} ಇವರ {relk} ಆಗಿರುವ ನಾನು {g}, ನನ್ನ ಮಗು {cond} ಕಾಯಿಲೆಯಿಂದ ಗಂಭೀರ ಸ್ಥಿತಿಯಲ್ಲಿದೆ ಎಂದು ನನಗೆ {langk} ಭಾಷೆಯಲ್ಲಿ ತಿಳಿಸಲಾಗಿದೆ. ಕಾಯಿಲೆಯ ಗಂಭೀರತೆ, ನೀಡುತ್ತಿರುವ ಚಿಕಿತ್ಸೆ (ಅಗತ್ಯವಿದ್ದರೆ ವೆಂಟಿಲೇಟರ್ ಅಥವಾ ಇತರ ಜೀವರಕ್ಷಕ ಚಿಕಿತ್ಸೆ ಸೇರಿ) ಹಾಗೂ ಉತ್ತಮ ಚಿಕಿತ್ಸೆ ನೀಡಿದರೂ ಸ್ಥಿತಿ ಹದಗೆಡಬಹುದು, ಶಾಶ್ವತ ತೊಂದರೆ ಉಂಟಾಗಬಹುದು ಅಥವಾ ಪ್ರಾಣಾಪಾಯವಾಗಬಹುದು ಎಂದು ವೈದ್ಯರು ವಿವರಿಸಿದ್ದಾರೆ. ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಲು ನನಗೆ ಅವಕಾಶ ನೀಡಲಾಗಿದೆ. ತೆಗ್ಗಿ ಆಸ್ಪತ್ರೆಯಲ್ಲಿ ಚಿಕಿತ್ಸೆ ಮುಂದುವರಿಸಲು ಒಪ್ಪಿಗೆ ನೀಡುತ್ತೇನೆ."},
 dama:{t:"Discharge against medical advice (DAMA / LAMA)",tk:"ವೈದ್ಯಕೀಯ ಸಲಹೆಗೆ ವಿರುದ್ಧವಾಗಿ ಬಿಡುಗಡೆ",x:["cond"],
  en:"I, {g} ({rel}) of {name}, am taking my child out of Teggi Hospital against medical advice, by my own decision. The doctor has explained to me in {lang} the present condition ({cond}), the treatment still needed and the risks of stopping it, including worsening of the illness, lasting disability or death. I take full responsibility for this decision and will not hold the hospital or its staff responsible for its consequences. I have been advised to bring the child back, or to go to the nearest hospital, at once if the condition worsens.",
  kn:"{name} ಇವರ {relk} ಆಗಿರುವ ನಾನು {g}, ವೈದ್ಯರ ಸಲಹೆಗೆ ವಿರುದ್ಧವಾಗಿ ನನ್ನ ಸ್ವಂತ ನಿರ್ಧಾರದಿಂದ ನನ್ನ ಮಗುವನ್ನು ತೆಗ್ಗಿ ಆಸ್ಪತ್ರೆಯಿಂದ ಕರೆದೊಯ್ಯುತ್ತಿದ್ದೇನೆ. ಮಗುವಿನ ಈಗಿನ ಸ್ಥಿತಿ ({cond}), ಇನ್ನೂ ಅಗತ್ಯವಿರುವ ಚಿಕಿತ್ಸೆ ಹಾಗೂ ಅದನ್ನು ನಿಲ್ಲಿಸುವುದರಿಂದ ಆಗುವ ಅಪಾಯಗಳನ್ನು — ಕಾಯಿಲೆ ಹೆಚ್ಚಾಗುವುದು, ಶಾಶ್ವತ ತೊಂದರೆ ಅಥವಾ ಸಾವು ಸೇರಿ — ವೈದ್ಯರು ನನಗೆ {langk} ಭಾಷೆಯಲ್ಲಿ ವಿವರಿಸಿದ್ದಾರೆ. ಈ ನಿರ್ಧಾರದ ಸಂಪೂರ್ಣ ಜವಾಬ್ದಾರಿ ನನ್ನದು; ಇದರ ಪರಿಣಾಮಗಳಿಗೆ ಆಸ್ಪತ್ರೆ ಅಥವಾ ಸಿಬ್ಬಂದಿಯನ್ನು ಹೊಣೆ ಮಾಡುವುದಿಲ್ಲ. ಸ್ಥಿತಿ ಹದಗೆಟ್ಟರೆ ತಕ್ಷಣ ಮಗುವನ್ನು ಮತ್ತೆ ಕರೆತರಲು ಅಥವಾ ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗೆ ಹೋಗಲು ನನಗೆ ಸಲಹೆ ನೀಡಲಾಗಿದೆ."},
 refuse:{t:"Refusal of treatment / referral",tk:"ಚಿಕಿತ್ಸೆ / ರೆಫರಲ್ ನಿರಾಕರಣೆ",x:["proc","risks"],
  en:"I, {g} ({rel}) of {name}, refuse the following treatment or referral advised by the doctor: {proc}. The doctor has explained to me in {lang} why it is needed and the risks of refusing it ({risks}). I take responsibility for this decision.",
  kn:"{name} ಇವರ {relk} ಆಗಿರುವ ನಾನು {g}, ವೈದ್ಯರು ಸಲಹೆ ನೀಡಿದ ಈ ಚಿಕಿತ್ಸೆ ಅಥವಾ ರೆಫರಲ್ ಅನ್ನು ನಿರಾಕರಿಸುತ್ತೇನೆ: {proc}. ಇದು ಏಕೆ ಅಗತ್ಯ ಮತ್ತು ನಿರಾಕರಿಸುವುದರಿಂದ ಆಗುವ ಅಪಾಯಗಳನ್ನು ({risks}) ವೈದ್ಯರು ನನಗೆ {langk} ಭಾಷೆಯಲ್ಲಿ ವಿವರಿಸಿದ್ದಾರೆ. ಈ ನಿರ್ಧಾರದ ಜವಾಬ್ದಾರಿ ನನ್ನದು."}};
const PRISK={"Lumbar puncture":"pain, headache, bleeding, infection","Blood transfusion":"fever, allergic reaction, rarely infection or fluid overload","Platelet transfusion":"fever, allergic reaction, rarely infection","FFP transfusion":"allergic reaction, fluid overload, rarely infection","Exchange transfusion":"changes in salts and sugar, infection, blood clots, bowel injury, rarely death","Umbilical venous catheter":"infection, blood clots, bleeding, wrong position","Central venous line":"infection, bleeding, blood clots, collapsed lung","PICC line":"infection, blood clots, line block","Intubation and ventilation":"airway injury, air leak, infection, dependence on the ventilator","Surfactant (LISA / INSURE)":"drop in oxygen or heart rate during the procedure, bleeding in the lungs","Chest drain":"pain, bleeding, infection, injury to nearby organs","Bone marrow aspiration":"pain, bleeding, infection"};
const fillT=(s,v)=>String(s).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null&&v[k]!==""?v[k]:"______");
const consVals=(a,c)=>{const p=P(a.pid);return {g:c.g,rel:c.rel,relk:RELKN[c.rel]||c.rel,name:p.name,ward:c.ward||(c.at?wardAt(a,c.at):a.ward),lang:c.lang,langk:LANGKN[c.lang]||c.lang,proc:c.proc,risks:c.risks,cond:c.cond}};

/* signature pad */
function sigPad(el){const c=el.querySelector("canvas"),x=c.getContext("2d");let on=false,any=false,last=null;const fit=()=>{const r=c.getBoundingClientRect();c.width=Math.max(300,Math.round(r.width*2));c.height=Math.round(c.width*0.3);x.lineWidth=4;x.lineCap="round";x.lineJoin="round";x.strokeStyle="#0b2a4a"};fit();
 const pt=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
 c.addEventListener("pointerdown",e=>{e.preventDefault();c.setPointerCapture(e.pointerId);on=true;last=pt(e)});
 c.addEventListener("pointermove",e=>{if(!on)return;const p2=pt(e);x.beginPath();x.moveTo(...last);x.lineTo(...p2);x.stroke();last=p2;any=true});
 const up=()=>{on=false};c.addEventListener("pointerup",up);c.addEventListener("pointercancel",up);
 el.querySelector("[data-clear]").addEventListener("click",()=>{x.clearRect(0,0,c.width,c.height);any=false});
 return {empty:()=>!any,png:()=>{const o=document.createElement("canvas");o.width=420;o.height=126;o.getContext("2d").drawImage(c,0,0,o.width,o.height);return o.toDataURL("image/png")}}}
const sigH=(k,l)=>`<div class="sig" data-sig="${k}"><div class="row"><b class="sp">${l}</b><button type="button" class="b sm" data-clear>Clear</button></div><canvas></canvas></div>`;

function consentForm(a,type){const p=P(a.pid),T=CONS[type],x=T.x;let pads={};
 form({t:T.t+" · "+p.name,ok:"Save signed consent",cls:"consd",v:{type,g:p.guard||p.fname||"",rel:"Mother",lang:"Kannada",doc:a.doctor},
  f:[{k:"g",l:"Name of parent / guardian signing",req:1},{k:"rel",l:"Relationship",t:"select",o:Object.keys(RELKN)},{k:"lang",l:"Explained in",t:"select",o:Object.keys(LANGKN)},
   ...(x.includes("proc")?[{k:"proc",l:type==="refuse"?"Treatment / referral refused":"Procedure(s)",req:1,w:1,list:[...PROC0]}]:[]),
   ...(x.includes("risks")?[{k:"risks",l:"Risks explained",w:1,t:"area"}]:[]),
   ...(x.includes("cond")?[{k:"cond",l:"Condition / diagnosis",req:1,w:1,d:a.fdx||a.dx}]:[]),
   {t:"html",k:"txt",h:`<div class="ctext" id="ctext"></div>`},
   {t:"html",k:"s1",h:sigH("parent","Signature of parent / guardian")},{k:"wit",l:"Witness name (staff or relative)",req:1},{t:"html",k:"s2",h:sigH("witness","Signature of witness")},
   {k:"doc",l:"Doctor explaining",t:"select",o:S.doctors},{t:"html",k:"s3",h:sigH("doctor","Signature of doctor")}],
  ch:(r,d)=>{if(r.proc&&PRISK[r.proc]&&d.querySelector("[name=risks]")&&!d.querySelector("[name=risks]").value)d.querySelector("[name=risks]").value=PRISK[r.proc];const v=consVals(a,{...r,risks:r.risks||PRISK[r.proc]||""});d.querySelector("#ctext").innerHTML=`<p>${esc(fillT(T.en,v))}</p><p class="kn">${esc(fillT(T.kn,v))}</p>`},
  save:async r=>{for(const [k,l] of [["parent","parent / guardian"],["witness","witness"],["doctor","doctor"]])if(pads[k].empty())return "The "+l+" has not signed yet.";
   const c={id:nid(),type,title:T.t,at:nowS(),ward:a.ward,by:ME.name||op,g:r.g,rel:r.rel,lang:r.lang,proc:r.proc||"",risks:r.risks||"",cond:r.cond||"",wit:r.wit,doc:r.doc,sig:{parent:pads.parent.png(),witness:pads.witness.png(),doctor:pads.doctor.png()}};
   c.en=fillT(T.en,consVals(a,c));c.kn=fillT(T.kn,consVals(a,c));
   await mut("admissions",a.id,d=>{(d.consents||(d.consents=[])).push(c)});toast("Consent saved")}});
 const d=lastDlg();d.querySelectorAll("[data-sig]").forEach(el=>pads[el.dataset.sig]=sigPad(el));d.querySelector("form").dispatchEvent(new Event("input",{bubbles:true}))}
const consHtml=(c,a)=>`<div class="cons1"><h3>${esc(c.title)} <span class="kn">· ${esc((CONS[c.type]||{}).tk||"")}</span></h3><p>${esc(c.en||(a&&CONS[c.type]?fillT(CONS[c.type].en,consVals(a,c)):""))}</p><p class="kn">${esc(c.kn||(a&&CONS[c.type]?fillT(CONS[c.type].kn,consVals(a,c)):""))}</p>
 <div class="sigs"><div><img src="${c.sig?.parent||""}" alt=""><div>${esc(c.g)} (${esc(c.rel)})<br><small>Parent / guardian</small></div></div><div><img src="${c.sig?.witness||""}" alt=""><div>${esc(c.wit)}<br><small>Witness</small></div></div><div><img src="${c.sig?.doctor||""}" alt=""><div>${esc(c.doc)}<br><small>Doctor</small></div></div></div>
 <div class="s">Signed on screen ${esc(fd(c.at.slice(0,10)))} at ${esc(c.at.slice(11))} · recorded by ${esc(c.by||"")}</div></div>`;
function consPrint(a,c){const p=P(a.pid);printHtml(c.title+" "+p.name,`<div class="pg">${HDR}<div class="grid"><div><div class="lbl">Patient</div><b>${esc(p.name)}</b></div><div><div class="lbl">UHID / IP No.</div>${esc([p.uhid,a.ip].filter(Boolean).join(" / "))}</div><div><div class="lbl">Age / sex</div>${esc([age(p),p.sex].filter(Boolean).join(" / "))}</div></div>${consHtml(c,a)}</div>`,"A4")}
function ipCons(a){const L=a.consents||[];return `<div class="row">${a.out?"":Object.entries(CONS).map(([k,v])=>btn("icons",v.t.replace(/ consent$/,""),a.id+"|"+k,k==="adm"&&!L.some(c=>c.type==="adm")?"p":"")).join("")}</div>
 ${!L.some(c=>c.type==="adm")?`<div class="warn">Admission consent not signed yet.</div>`:""}
 ${L.length?L.slice().reverse().map(c=>`<div class="pv"><div class="pvh"><b>${esc(c.title)}</b><span>${esc(fd(c.at.slice(0,10)))} ${esc(c.at.slice(11))} · ${esc(c.g)} (${esc(c.rel)})${c.proc?" · "+esc(c.proc):""}</span>${btn("iconp","Print",a.id+"|"+c.id)}</div><div class="sigs sm">${["parent","witness","doctor"].map(k=>`<img src="${c.sig?.[k]||""}" alt="${k} signature">`).join("")}</div></div>`).join(""):"<p class='empty'>No consents signed yet.</p>"}`}

/* admission assessment */
const ASF=[["cc","Chief complaints"],["hpi","History of present illness"],["birth","Birth and neonatal history"],["past","Past illness and hospital stays"],["fam","Family history"],["imm","Immunisation"],["diet","Feeding and diet"],["devh","Development"],["gen","General examination (appearance, pallor, icterus, dehydration, CRT)"],["rs","Respiratory system"],["cvs","Cardiovascular system"],["pa","Abdomen"],["cns","Central nervous system"],["oth","Other findings"],["pdx","Provisional diagnosis"],["plan","Initial plan"]];
function assessForm(a){const x=a.assess||{},now=nowS(),p=P(a.pid),young=(days(p)??999)<=365;
 form({t:"Admission assessment · "+p.name,cls:"cons",ok:"Save assessment",v:{...x,d:(x.at||a.date+" "+(a.time||now.slice(11))).slice(0,10),h:(x.at||a.date+" "+(a.time||now.slice(11))).slice(11),pdx:x.pdx||a.dx,wt:x.wt||a.wt||""},
  f:[{k:"d",l:"Date",t:"date",req:1},{k:"h",l:"Time",t:"time",req:1},...ASF.filter(f=>young||f[0]!=="birth").slice(0,8).map(([k,l])=>({k,l,t:"area",w:1})),
   {k:"wt",l:"Weight (kg)",t:"num"},{k:"ht",l:"Length / height (cm)",t:"num"},{k:"hc",l:"Head circumference (cm)",t:"num"},{k:"temp",l:"Temp (°C)",t:"num"},{k:"hr",l:"Heart rate /min",t:"num"},{k:"rr",l:"Resp. rate /min",t:"num"},{k:"spo2",l:"SpO₂ %",t:"num"},{k:"bp",l:"BP"},{k:"crt",l:"CRT (s)"},
   ...ASF.slice(8).map(([k,l])=>({k,l,t:"area",w:1}))],
  save:async r=>{const b=vitBad(r);if(b)return b;const {d,h,...k}=r;await mut("admissions",a.id,z=>{z.assess={...k,at:d+" "+h,by:ME.name||op}});toast("Assessment saved")}})}
function ipAdm(a){const x=a.assess;return `<div class="row">${a.out?"":btn("iass",x?"Edit admission assessment":"Write admission assessment",a.id,x?"":"p")}</div>${x?`<div class="pv"><div class="pvh"><b>Admission assessment</b><span>${esc(fd(x.at.slice(0,10)))} ${esc(x.at.slice(11))} · ${esc(x.by||"")}</span></div>${assHtml(x)}</div>`:"<p class='empty'>Not written yet.</p>"}`}
const assHtml=x=>{const v=[x.wt&&"Wt "+x.wt+" kg",x.ht&&"Ht "+x.ht+" cm",x.hc&&"HC "+x.hc+" cm",x.temp&&"T "+x.temp+" °C",x.hr&&"HR "+x.hr,x.rr&&"RR "+x.rr,x.spo2&&"SpO₂ "+x.spo2+"%",x.bp&&"BP "+x.bp,x.crt&&"CRT "+x.crt+" s"].filter(Boolean).join(" · ");
 return ASF.slice(0,8).filter(([k])=>x[k]).map(([k,l])=>`<div><small>${l}</small><div class="pre">${esc(x[k])}</div></div>`).join("")+(v?`<div><small>Vitals and measurements</small><div>${esc(v)}</div></div>`:"")+ASF.slice(8).filter(([k])=>x[k]).map(([k,l])=>`<div><small>${l}</small><div class="pre">${esc(x[k])}</div></div>`).join("")};

/* vitals schedule */
const lastCh=a=>(a.chart||[]).reduce((m,c)=>!m||c.at>m?c.at:m,"");
function vitDue(a){if(!num(a.mon)||a.out)return null;const base=lastCh(a)||(a.date+" "+(a.time||"00:00")),due=new Date(tsd(base).getTime()+num(a.mon)*36e5),late=Math.round((Date.now()-due)/6e4);
 return {due,late,txt:late>15?"Vitals overdue by "+(late>=90?Math.round(late/60)+" h":late+" min"):late>-30?"Vitals due now":"Next vitals at "+String(due.getHours()).padStart(2,"0")+":"+String(due.getMinutes()).padStart(2,"0"),cls:late>15?"r":late>-30?"y":""}}
const monForm=a=>form({t:"Vitals monitoring · "+P(a.pid).name,ok:"Save",v:{mon:String(a.mon||"")},f:[{k:"mon",l:"Check vitals every",t:"select",o:[["","Not scheduled"],["1","1 hour"],["2","2 hours"],["3","3 hours"],["4","4 hours"],["6","6 hours"],["8","8 hours"],["12","12 hours"]]},{t:"html",k:"i",h:"<small>The bed board and IPD page show when the next vitals are due, and turn red when they are more than 15 minutes late.</small>"}],save:async r=>{await mut("admissions",a.id,d=>{d.mon=num(r.mon)});toast("Saved")}});

/* nursing notes and handover */
function nnoteForm(a,kind,n={}){if(!n.text&&!n.cond)return nnoteFormX(a,kind,n);const now=nowS(),h=+now.slice(11,13),sh=h>=9&&h<20?"Day (9 AM–8 PM)":"Night (8 PM–9 AM)";
 form({t:(kind==="Handover"?"Shift handover":"Nursing note")+" · "+P(a.pid).name,ok:"Save",v:{...n,d:(n.at||now).slice(0,10),h:(n.at||now).slice(11),shift:n.shift||sh},
  f:[{k:"d",l:"Date",t:"date",req:1},{k:"h",l:"Time",t:"time",req:1},{k:"shift",l:"Shift",t:"select",o:["Day (9 AM–8 PM)","Night (8 PM–9 AM)"]},
   ...(kind==="Handover"?[{k:"cond",l:"Condition during the shift",t:"area",w:1,req:1},{k:"done",l:"Done this shift (medicines, feeds, samples, procedures)",t:"area",w:1},{k:"pend",l:"Pending for next shift",t:"area",w:1},{k:"conc",l:"Concerns / watch for",t:"area",w:1},{k:"to",l:"Handed over to",w:1}]:[{k:"text",l:"Note",t:"area",w:1,req:1}])],
  save:async r=>{const at=r.d+" "+r.h;if(at>nowS())return "Time is in the future.";const {d,h,...k}=r;await mut("admissions",a.id,z=>{const L=z.nnotes||(z.nnotes=[]),i=L.findIndex(y=>y.id===n.id),o={id:n.id||nid(),kind,at,by:n.by||ME.name||op,...k};if(i>=0)L[i]=o;else L.push(o)});toast("Saved")}})}
const nnHtml=n=>n.ticks?nnTickHtml(n):n.kind==="Handover"?`<div><small>Condition</small><div class="pre">${esc(n.cond||"")}</div></div>${n.done?`<div><small>Done</small><div class="pre">${esc(n.done)}</div></div>`:""}${n.pend?`<div><small>Pending</small><div class="pre">${esc(n.pend)}</div></div>`:""}${n.conc?`<div><small>Concerns</small><div class="pre">${esc(n.conc)}</div></div>`:""}${n.to?`<div><small>Handed over to</small> ${esc(n.to)}</div>`:""}`:`<div class="pre">${esc(n.text||"")}</div>`;
function ipNurse(a){const L=[...(a.nnotes||[])].sort((x,y)=>x.at<y.at?1:-1),vd=vitDue(a),fp=fplanNow(a);
 return `<div class="row">${a.out?"":btn("innote","Nursing note",a.id+"|Note","p")+btn("innote","Shift handover",a.id+"|Handover")+btn("chart","Add vitals / chart entry",a.id)+btn("imon","Vitals schedule",a.id)+btn("idisp","Order disposables",a.id)}</div>
 ${vd?`<div class="${vd.cls==="r"?"warn":"devh"}">${esc(vd.txt)} (every ${num(a.mon)} h)</div>`:""}${fp?fplanCard(a,fp,false):""}${chargesCard(a)}
 ${L.length?L.map(n=>`<div class="pv"><div class="pvh"><b>${n.kind==="Handover"?"Handover":"Note"} · ${esc(fd(n.at.slice(0,10)))} ${esc(n.at.slice(11))}</b><span>${esc(n.shift||"")} · ${esc(n.by||"")}</span>${a.out?"":btn("innote","Edit",a.id+"|"+n.kind+"|"+n.id)}</div>${nnHtml(n)}</div>`).join(""):"<p class='empty'>No nursing notes yet.</p>"}`}

/* feeding and fluid plan */
const fplanNow=a=>(a.fplan||[]).reduce((m,x)=>!m||x.at>m.at?x:m,null);
function fplanCalc(x){const w=num(x.wt),tf=num(x.tfr)*w,per=24/(num(x.every)||3),feed=num(x.vol)*per,iv=num(x.ivrate)*24;return {w,tf,feed,iv,tot:feed+iv,per}}
function fplanCard(a,x,edit){const c=fplanCalc(x);return `<div class="pv"><div class="pvh"><b>Feeding and fluid plan</b><span> · ${esc(fd(x.at.slice(0,10)))} ${esc(x.at.slice(11))} · ${esc(x.by||"")}</span>${edit&&!a.out?btn("ifp","New plan",a.id):""}</div>
 <div>${x.npo?"<b>Nil by mouth</b>":`<b>${esc(x.feed||"Feeds")}</b> ${esc(x.vol||"")} mL every ${esc(x.every||"")} h by ${esc(x.froute||"")} (${r2(c.feed)} mL/day)`}</div>
 ${x.ivf?`<div><b>IV:</b> ${esc(x.ivf)} at ${esc(x.ivrate||"")} mL/h (${r2(c.iv)} mL/day)</div>`:""}
 ${c.w?`<div class="s">Weight ${c.w} kg · target ${esc(x.tfr||"–")} mL/kg/day = ${r2(c.tf)} mL · planned ${r2(c.tot)} mL/day${c.tf?" ("+r2(c.tot/c.w)+" mL/kg/day)":""}</div>`:""}${x.note?`<div class="s">${esc(x.note)}</div>`:""}</div>`}
function fplanForm(a){const p=P(a.pid),x=fplanNow(a)||{},now=nowS();form({t:"Feeding and fluid plan · "+p.name,ok:"Save plan",v:{...x,wt:wtNow(a.pid)||x.wt||"",d:now.slice(0,10),h:now.slice(11)},
 f:[{k:"d",l:"Date",t:"date",req:1},{k:"h",l:"Time",t:"time",req:1},{k:"wt",l:"Working weight (kg)",t:"num",req:1},{k:"tfr",l:"Total fluid target (mL/kg/day)",t:"num"},
  {k:"npo",l:"Nil by mouth",t:"chk"},{k:"feed",l:"Feed",t:"select",o:["","Expressed breast milk","Direct breastfeeding","Donor milk","Preterm formula","Term formula","Breast milk + fortifier","Age-appropriate diet"]},{k:"vol",l:"Volume per feed (mL)",t:"num"},{k:"every",l:"Every (hours)",t:"select",o:["1","2","3","4","6"]},{k:"froute",l:"Route",t:"select",o:["Oral / breast","Paladai / spoon","OG tube","NG tube"]},
  {k:"ivf",l:"IV fluid",list:GEN_IPD.filter(g=>g.type==="IV FLUID").map(g=>[g.drug,g.strength].filter(Boolean).join(" "))},{k:"ivrate",l:"IV rate (mL/hour)",t:"num"},{k:"note",l:"Notes (advance feeds, check sugars…)",t:"area",w:1},{t:"html",k:"calc",h:"<div class='devh' id='fpc'></div>"}],
 ch:(r,d)=>{const c=fplanCalc(r);d.querySelector("#fpc").textContent=c.w?`Target ${r2(c.tf)} mL/day. Planned: feeds ${r2(c.feed)} + IV ${r2(c.iv)} = ${r2(c.tot)} mL/day (${r2(c.tot/c.w)} mL/kg/day).`:"Enter the weight to see totals."},
 save:async r=>{const {d,h,...k}=r;await mut("admissions",a.id,z=>{(z.fplan||(z.fplan=[])).push({id:nid(),...k,at:d+" "+h,by:ME.name||op})});toast("Plan saved")}})}

/* ---- PDF and WhatsApp ---- */
let PDFMODE=null;window.PDFMODE_GET=()=>{const m=PDFMODE;PDFMODE=null;return m};
function shareDoc(kind,a,extra){const p=P(a.pid),nm=String(p.name||"patient").replace(/[^A-Za-z0-9 ]/g,"").trim().replace(/\s+/g,"_");
 const M={case:["IPD case sheet",()=>casePrint(a)],dis:["Discharge summary",()=>disPrint(a)],bill:["Bill",()=>billPrint(extra)],lab:["Lab report",()=>labPrint(extra)]}[kind];
 PDFMODE={file:M[0].replace(/ /g,"_")+"_"+nm+"_"+(a.ip||"")+".pdf",title:M[0],phone:p.phone,text:`Teggi Hospital: ${M[0]} of ${p.name}${a.ip?" (IP "+a.ip+")":""}. For any help call 7259990914.`};if(kind==="lab"){const day=(extra.coll?.at||extra.date).slice(0,10);PDFMODE.lab=all("labs").filter(x=>x.pid===extra.pid&&x.st==="reported"&&(x.coll?.at||x.date).slice(0,10)===day).map(x=>x.id)}toast("Preparing PDF…");M[1]()}
const H2P="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
function mkPdf(w,f,m){const s=w.document.createElement("script");s.src=H2P;s.onerror=()=>{toast("Could not load the PDF maker. Check the internet.");f.remove()};
 s.onload=async()=>{try{const el=w.document.querySelector(".pg");const o=w.JSON.parse(JSON.stringify({margin:[6,0,8,0],filename:m.file,image:{type:"jpeg",quality:0.85},html2canvas:{scale:2,windowWidth:794,useCORS:true},jsPDF:{unit:"mm",format:"a4",orientation:"portrait"},pagebreak:{mode:["css","legacy"],avoid:["tr",".sign",".nt",".dg",".cons1",".pv"]}}));const blob=await w.html2pdf().set(o).from(el).outputPdf("blob");f.remove();pdfReady(blob,m)}catch(e){console.error(e);toast("The PDF could not be made.");f.remove()}};w.document.head.append(s)}
function pdfReady(blob,m){const file=new File([blob],m.file,{type:"application/pdf"}),canShare=!!(navigator.canShare&&navigator.canShare({files:[file]})),ph=String(m.phone||"").replace(/\D/g,"").slice(-10);
 form({t:m.title+" ready",ok:"Close",f:[{t:"html",k:"i",h:`<div><b>${esc(m.file)}</b> <small>(${Math.round(blob.size/1024)} KB)</small></div>
  <div class="row" style="margin-top:10px">${canShare?`<button type="button" class="b p" id="pshare">Share on WhatsApp</button>`:""}<button type="button" class="b" id="pdown">Download PDF</button>${ph.length===10?`<a class="b" id="pwa" target="_blank" rel="noopener" href="https://wa.me/91${ph}?text=${encodeURIComponent(m.text)}">Open WhatsApp chat with ${esc(ph)}</a>`:""}</div>
  <small>${canShare?"Share opens your phone's share menu: pick WhatsApp and the parent's chat.":"On a computer: download the PDF, open the WhatsApp chat, then attach the downloaded file."} Check the number before sending: it is a medical record.</small>`}],save:async()=>{}});
 const d=lastDlg();d.querySelector("#pdown").addEventListener("click",()=>{const u=URL.createObjectURL(blob),x=document.createElement("a");x.href=u;x.download=m.file;document.body.append(x);x.click();x.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)});
 d.querySelector("#pwa")?.addEventListener("click",()=>{if(m.lab)labWaMark(m.lab,"chat")});d.querySelector("#pshare")?.addEventListener("click",async()=>{try{await navigator.share({files:[file],title:m.title,text:m.text});if(m.lab)labWaMark(m.lab,"share")}catch(e){if(e.name!=="AbortError")toast("Sharing failed. Use Download PDF.")}})}

/* ---- Ward orders: pharmacy indents, services and lab tests, so nothing is missed in billing ---- */
const SVC0=["Nebulisation","Suction","Injection charge","IV cannulation charge","Dressing","Catheterisation","Ryle's tube insertion","ECG","Blood transfusion charge","Procedure"];
const svcRate=n=>{const x=(S.services||[]).find(y=>String(y.n).toLowerCase()===String(n).toLowerCase());return x?num(x.p):0};
const svcNames=()=>[...new Set([...(S.services||[]).map(x=>x.n),...SVC0])];
const needSend=(a,m)=>!m.stop&&!all("indents").some(i=>i.aid===a.id&&i.st!=="cancelled"&&(i.items||[]).some(t=>t.oid===m.id)&&i.at>=(m.edited||m.at||m.start||""));
function indentForm(a){const p=P(a.pid),L=(a.meds||[]).filter(m=>needSend(a,m));
 form({t:"Send to pharmacy · "+p.name,ok:"Send to pharmacy",f:[
  {t:"html",k:"i",h:`<div><b>${esc(a.ward)}, bed ${esc(a.bed)}</b> · ${esc(a.ip||"")}</div><small>${L.length?"New or changed medicines from the medicine chart are listed. Enter the quantity needed and add consumables if required.":"All medicines on the chart have already been sent. Add any other items below."}</small>`},
  {k:"items",t:"rows",l:"Items",add:"Add item",d:consRows(a,L),c:CONS_C},{t:"html",k:"kits",w:1,h:consKitBar(a)},
  {k:"note",l:"Note to pharmacy",w:1,ph:"e.g. urgent, needed before the 8 PM dose"}],
  save:async r=>{const it=r.items.filter(x=>x.name);if(!it.length)return "Add at least one item.";if(it.some(x=>!x.qty))return "Enter the quantity for every item.";
   const items=it.map(x=>({...x,oid:(L.find(m=>rxName(m)===x.name)||{}).id||""}));
   await put("indents",{pid:a.pid,aid:a.id,ip:a.ip||"",ward:a.ward,bed:a.bed,at:nowS(),date:today(),by:ME.name||op,sentBy:ME.name||op,items,note:r.note||"",st:"pending"});toast("Sent to pharmacy")}})}
function indCard(i,mine){const st=(i.kind==="ret"?{pending:["Return waiting","y"],returned:["Taken back",""],refused:["Return refused","r"]}:{pending:["Waiting at pharmacy","y"],issued:["Issued",""],nosupply:["Not supplied","r"]})[i.st]||[i.st,""];
 return `<div class="li ${i.st!=="pending"?"done":""}"><span class="tok">${esc(i.bed||"")}</span><div>${mine?"":ptBtn(i.pid)+` <small>${esc(i.ip||"")} · ${esc(i.ward||"")}</small>`} <span class="tag ${st[1]}">${st[0]}</span><div class="s">Sent ${esc(fd(i.at.slice(0,10)))} ${esc(i.at.slice(11))} by ${esc(i.sentBy||i.by||"")}${i.note?` · <b>${esc(i.note)}</b>`:""}</div>
 ${(i.items||[]).map(x=>`<div>${esc(x.name)} <span class="s">${esc(x.dose||"")}</span> ${x.qty?` — <b>${esc(x.qty)}</b>`:` <span class="s">· quantity by pharmacy</span>`}</div>`).join("")}${(i.got||[]).length?`<div class="s">Taken back: ${i.got.map(x=>esc(x.name)+" × "+x.qty).join(", ")}</div>`:""}${(i.onBill||[]).length?`<div class="s">Returned on the bill: ${i.onBill.map(x=>esc(x.name)+" × "+x.qty).join(", ")}</div>`:""}${(i.iss||[]).length?`<div class="s">Given: ${i.iss.map(x=>esc(x.name)+" ("+esc(x.batch)+") × "+x.qty).join(", ")}${i.mode?" · "+(i.mode==="each"?"billed now":"on discharge bill"):""}</div>`:""}${i.st!=="pending"?`<div class="s">${esc(st[0])} ${esc(i.doneAt||"")} · ${esc(i.doneBy||"")}${i.why?" · "+esc(i.why):""}</div>`:""}</div>
 <div class="row">${i.st==="pending"&&!mine?(i.kind==="ret"?btn("indRet","Take back",i.id,"p")+btn("indRetNo","Refuse",i.id,"x"):btn("indIss","Issue",i.id,"p")+btn("indNo","Cannot supply",i.id,"x")):""}</div></div>`}
function wardSvcForm(a){const p=P(a.pid);form({t:"Add services · "+p.name,ok:"Add to bill",v:{date:today()},f:[
  {k:"items",t:"rows",l:"Services given",add:"Add another service",d:[{name:"",qty:1}],c:[{k:"name",l:"Service",w:3,m:4,o:["",...svcNames()]},{k:"qty",l:"Times / days",n:1,d:1,w:1,m:2}]},{k:"date",l:"Date",t:"date",req:1},
  {t:"html",k:"i",h:"<small>These go to reception for this patient's bill. Rates come from Settings → Other services. Nebulisation given from the medicine chart is added automatically.</small>"}],
  save:async r=>{const it=r.items.filter(x=>x.name);if(!it.length)return "Choose a service.";if(r.date<a.date||r.date>today())return "Date must be during this stay.";
   for(const x of it)await put("svcs",{pid:a.pid,aid:a.id,name:x.name,qty:num(x.qty)||1,price:svcRate(x.name),date:r.date,by:ME.name||op,src:"ward",billed:""});toast(it.length+" service"+(it.length>1?"s":"")+" sent to billing")}})}
function wardLabForm(a){const p=P(a.pid);form({t:"Order lab tests · "+p.name,ok:"Send to lab",f:[
  {k:"tests",t:"checks",cls:"chipck",l:"Tap the tests to order",o:S.tests.map(t=>t.n),d:[]},{k:"urg",l:"Urgent",t:"chk"},{k:"note",l:"Note to lab",w:1}],
  save:async r=>{if(!r.tests.length)return "Choose at least one test.";for(const n of r.tests)await put("labs",{pid:a.pid,aid:a.id,test:n,st:"ordered",date:today(),time:nowT(),price:S.tests.find(t=>t.n===n)?.p||0,urgent:!!r.urg,note:r.note||"",by:ME.name||op});toast(r.tests.length+" test"+(r.tests.length>1?"s":"")+" sent to the lab")}})}
/* everything charged to this stay that is not yet on a saved bill */
function unbilled(a){const end=a.out||today(),sv=all("svcs").filter(x=>x.pid===a.pid&&!x.billed&&(x.aid===a.id||(!x.aid&&x.date>=a.date&&x.date<=end))),lb=all("labs").filter(l=>l.pid===a.pid&&!l.billed&&l.st!=="cancelled"&&(l.aid===a.id||(l.date>=a.date&&l.date<=end)));
 return {sv,lb,tot:r2(sv.reduce((s,x)=>s+num(x.qty)*num(x.price),0)+lb.reduce((s,l)=>s+num(l.price),0))}}
function chargesCard(a){const u=unbilled(a),hasBill=all("bills").some(b=>b.aid===a.id&&!b.void&&b.kind!=="pharmacy");
 return `<div class="pv"><div class="pvh"><b>Services and lab charges</b><span>${u.sv.length+u.lb.length} not yet billed${u.tot?" · "+inr(u.tot):""}</span>${a.out?"":btn("isvc","Add services",a.id)+btn("ilab","Order lab tests",a.id)}</div>
 ${u.sv.map(x=>`<div>${esc(fd(x.date).replace(/ \d{4}$/,""))} · ${esc(x.name)}${num(x.qty)>1?" × "+x.qty:""} <span class="s">${num(x.price)?inr(num(x.qty)*num(x.price)):"rate not set"}${x.by?" · "+esc(shortN(x.by)):""}</span></div>`).join("")}
 ${u.lb.map(l=>`<div>${esc(fd(l.date).replace(/ \d{4}$/,""))} · ${esc(l.test)} <span class="tag ${l.st==="reported"?"":"y"}">${esc(l.st)}</span> <span class="s">${num(l.price)?inr(num(l.price)):"rate not set"}</span></div>`).join("")}
 ${!u.sv.length&&!u.lb.length?"<div class='s'>Nothing waiting. Services and tests added here go straight to the bill.</div>":""}${a.out&&!hasBill?`<div class="warn">Discharged but the final bill is not made yet. ${btn("bill2","Make final bill",a.id,"p")}</div>`:""}</div>`}
function indentsCard(a){const L=all("indents").filter(i=>i.aid===a.id).sort((x,y)=>x.at<y.at?1:-1),ns=(a.meds||[]).filter(m=>needSend(a,m));
 return `${!a.out&&ns.length?`<div class="warn">${ns.length} medicine${ns.length>1?"s":""} not sent to pharmacy yet: ${ns.map(m=>esc(rxName(m))).join(", ")}. ${btn("iind","Send to pharmacy",a.id,"p")}</div>`:""}
 ${L.length||!a.out?`<details class="pvm" ${L.some(i=>i.st==="pending")?"open":""}><summary>Pharmacy indents (${L.length}${L.some(i=>i.st==="pending")?", "+L.filter(i=>i.st==="pending").length+" waiting":""})</summary>${a.out?"":`<div class="row">${btn("iind","New indent",a.id)}${btn("idisp","Order disposables",a.id)}</div>`}${L.map(i=>indCard(i,true)).join("")||"<small>None sent yet.</small>"}</details>`:""}`}
/* reception: ward charges and discharged patients without a final bill */
function wardBilling(){const ad=all("admissions"),pend=ad.filter(a=>!a.out).map(a=>({a,u:unbilled(a)})).filter(x=>x.u.sv.length+x.u.lb.length),nob=ad.filter(a=>a.out&&a.out>=addD(today(),-60)&&!all("bills").some(b=>b.aid===a.id&&!b.void&&b.kind!=="pharmacy"));
 return `<section class="sec"><h2>Ward charges</h2>${nob.length?`<h3 class="warnh">Discharged, final bill not made: ${nob.length}</h3>${nob.map(a=>`<div class="li"><span class="tok">${esc(a.ip||"")}</span><div>${ptBtn(a.pid)}<div class="s">Discharged ${esc(fd(a.out))} from ${esc(a.ward)}</div></div><div class="row">${btn("bill2","Make final bill",a.id,"p")}</div></div>`).join("")}`:""}
 ${pend.length?`<h3>Admitted patients, charges added since admission</h3>${pend.map(({a,u})=>`<div class="li"><span class="tok">${esc(a.bed)}</span><div>${ptBtn(a.pid)} <small>${esc(a.ip||"")} · ${esc(a.ward)}</small><div class="s">${u.sv.length} service${u.sv.length===1?"":"s"}, ${u.lb.length} lab test${u.lb.length===1?"":"s"} · ${inr(u.tot)} so far</div></div><div class="row">${btn("ipd","Open IPD page",a.id)}${btn("bill2","Interim bill",a.id)}</div></div>`).join("")}<small>These are picked up automatically by the final bill.</small>`:nob.length?"":"<small>No ward charges waiting.</small>"}</section>`}

/* ---- Pharmacy module: counter sales from prescriptions, ward issue, purchases, distributors, GST, returns, reports ---- */
let phTab="Counter",phF="",phT="";
const PH_TABS=["Counter","Ward (IPD)","Stock","Purchases","Distributors","Accounts","Reports"];
const PHM=["Cash","UPI","Card","Due"];
const gstP=s=>{const g=s?.gst;return g===undefined||g===null||g===""?num(S.phGst??5):num(g)};
const okStk=s=>num(s.qty)>0&&(exp(s)??1)>=0;
const stLab=s=>`${s.name} · ${s.batch||"no batch"} · exp ${s.exp||"?"} · ${fmtQ(s)} left · ₹${num(s.mrp)}${num(s.upp)>1?" ("+num(s.upp)+"/strip)":""}${(exp(s)??1)<0?" · EXPIRED":""}`;
function mkDL(id,opts){let e=document.getElementById(id);if(!e){e=document.createElement("datalist");e.id=id;document.body.append(e)}e.innerHTML=opts.map(o=>`<option value="${esc(o)}"></option>`).join("")}
let STK=new Map();
function stkDL(withAll){const st=all("stock").filter(s=>withAll?num(s.qty)>0:okStk(s)).sort((a,b)=>a.name.localeCompare(b.name)||((a.exp||"")<(b.exp||"")?-1:1));STK=new Map(st.map(s=>[stLab(s),s.id]));mkDL("dl_stk",[...STK.keys()]);return st}
const normN=x=>String(x||"").toLowerCase().replace(/[^a-z0-9.]+/g," ").trim();
const NOISE=/^(tab|tabs|tablet|cap|caps|capsule|syp|syrup|susp|suspension|drops?|inj|injection|mg|ml|neb|respules?|oint|cream|gel|lotion|the|and|for)$/;
function findStock(name,type){const n=normN(name);if(!n)return null;const w=n.split(" ").filter(x=>x.length>1&&!NOISE.test(x));if(!w.length)return null;let best=null,bs=0;
 for(const s of all("stock").filter(okStk)){const sn=normN(s.name);let sc;if(sn===n||sn.includes(n))sc=10;else{const hit=w.filter(x=>sn.split(" ").some(y=>y.startsWith(x)||(x.length>3&&y.includes(x)))).length;if(!hit||!sn.includes(w[0].slice(0,4)))continue;sc=hit/w.length*8}
  if(type&&typeOf(s.name)===type)sc+=1;if(sc>bs||(sc===bs&&best&&(s.exp||"")<(best.exp||""))){best=s;bs=sc}}return bs>=4?best:null}
const PERDAY={"Once a day":1,"Twice a day":2,"Three times a day":3,"Four times a day":4,"Every 6 hours if fever":4,"Every 6 hours":4,"Every 8 hours":3,"Every 12 hours":2,"At bedtime":1,"Morning":1,"Once a week":1/7};
function rxQty(r,s){const t=r.type||typeOf(s?.name||"");if(!["TAB","CAP","SACHET","ROTACAP","SUPP","NEB"].includes(t))return 1;const pd=PERDAY[r.freq],d=String(r.dur||"").toLowerCase(),
 days=/month/.test(d)?(parseFloat(d)||1)*30:/week/.test(d)?(parseFloat(d)||1)*7:/continue/.test(d)?30:parseFloat(d)||0,dn=parseFloat(String(r.dose||"").replace(/½|1\/2/,"0.5").replace(/¼|1\/4/,"0.25"))||1;
 return pd&&days?Math.max(1,Math.ceil(dn*pd*days)):1}
const rxStock=r=>(r.brand&&findStock([r.brand,r.strength].filter(Boolean).join(" "),r.type))||findStock([r.drug,r.strength].filter(Boolean).join(" "),r.type);
const expOk=x=>{x=String(x||"").trim();let m;if((m=x.match(/^(\d{4})-(\d{1,2})$/)))return m[1]+"-"+m[2].padStart(2,"0");if((m=x.match(/^(\d{1,2})[\/\-.](\d{2}|\d{4})$/))&&+m[1]>=1&&+m[1]<=12)return (m[2].length===2?"20"+m[2]:m[2])+"-"+m[1].padStart(2,"0");return ""};
/* GST inside MRP: split each line into taxable value and tax, after the bill discount */
function gstSplit(b){const L=lines(b),fac=L?net(b)/L:0,G={};for(const i of b.items||[]){const q=num(i.qty)-num(i.rq),g=num(i.gst),amt=q*num(i.rate)*fac,tx=amt*100/(100+g);const o=G[g]||(G[g]={t:0,g:0,a:0});o.t+=tx;o.g+=amt-tx;o.a+=amt}for(const k in G){G[k].t=r2(G[k].t);G[k].g=r2(G[k].g);G[k].a=r2(G[k].a)}return G}

/* ---- counter sale (walk-in, OPD prescription, ward patient) ---- */
function phSale(o={}){const st=stkDL();if(!st.length){toast("No stock to sell. Add stock first.");return}
 const p=o.pid?P(o.pid):null,aid=o.aid||(o.pid&&admOf(o.pid)?.id)||"";let al="";
 const get=r=>(r.items||[]).filter(i=>String(i.s||"").trim()).map(i=>({sid:STK.get(i.s),qty:num(i.qty),s:i.s,u:i.u==="tab"?"tab":""}));
 const f2=r=>{const it=get(r).filter(i=>i.sid);return {items:it.map(i=>({qty:i.qty,rate:lrate(i)})),disc:r.disc}};
 form({t:o.title||("Pharmacy sale"+(p?", "+p.name:"")),ok:"Save sale",cls:"phs",v:{doc:o.doc||"",mode:aid?"Due":"Cash",prt:true},f:[
  ...(p?[{t:"html",k:"i",h:allergy(p)+`<div class="s">${esc(p.uhid||"")} · ${esc(meta(p))}${aid?` · <b>Admitted ${esc(D.admissions[aid]?.ip||"")}</b>`:""}</div>`}]:[{k:"who",l:"Customer name",w:1},{k:"phone",l:"Phone",t:"tel"},{k:"addr",l:"Address (needed for Schedule H1 medicines)",w:1}]),
  {k:"doc",l:"Prescribed by",list:[...S.doctors,"Outside prescription","Over the counter"]},
  ...(o.miss?.length?[{t:"html",k:"m",h:`<div class="warn">Not found in stock, give a substitute or tell the parent: ${o.miss.map(esc).join(", ")}</div>`}]:[]),
  {k:"items",t:"rows",l:"Medicines",hint:"Type a few letters and pick from the list. Earliest expiry comes first; expired batches are hidden.",add:"Add medicine",d:o.items?.length?o.items:[{}],c:[{k:"s",l:"Medicine · batch · expiry · stock · MRP",w:6,m:6,dl:"dl_stk"},{k:"qty",l:"Qty",n:1,d:1,m:2},L_UNIT]},
  ...(can("bill_cancel")?[{k:"disc",l:"Discount ₹",t:"num"}]:[]),
  {k:"mode",l:"Paid by",t:"select",o:aid?PHM.map(x=>x==="Due"?["Due","Pay at discharge / later"]:x):PHM},
  {k:"prt",l:"Print the bill now",t:"chk"},{t:"html",k:"tot",h:""}],
  ch:(r,d)=>{const it=get(r),bad=it.filter(i=>!i.sid).length;d.querySelector("#f_tot").innerHTML=`<h2>${inr(net(f2(r)))}</h2>${bad?`<small style="color:var(--bad)">${bad} line${bad>1?"s are":" is"} not picked from the list yet</small>`:""}`},
  save:async r=>{const it=get(r);if(!it.length)return "Add a medicine.";{const w=looseBad(it);if(w)return w}const nb=it.find(i=>!i.sid);if(nb)return "Pick “"+nb.s+"” from the list, so the batch is known.";{const w=phShortSale(it);if(w)return w}
   const need={};for(const i of it){if(!(i.qty>0))return "Enter a quantity for every line.";need[i.sid]=r4((need[i.sid]||0)+pk(i))}
   for(const s in need){const x=await db.doc("stock/"+s).get();if(!x.exists||num(x.data().qty)<need[s]-1e-6)return "Only "+(x.exists?fmtQ(D.stock[s],num(x.data().qty)):0)+" of "+D.stock[s].name+" left in that batch."}
   const h1=it.map(i=>D.stock[i.sid]).filter(x=>/^(H1|X)/.test(x.sch||""));if(h1.length){if(!r.doc||/Over the counter/i.test(r.doc))return h1[0].name+" is Schedule "+h1[0].sch.split(" ")[0]+": enter the prescribing doctor.";if(!p&&(!String(r.who||"").trim()||!String(r.addr||"").trim()))return "Schedule H1 sale: enter the customer's name and address."}
   const nrx=it.map(i=>D.stock[i.sid]).find(x=>/^NRx/.test(x.sch||""));if(nrx&&(!r.doc||/Over the counter/i.test(r.doc)))return nrx.name+" cannot be sold over the counter: enter the prescribing doctor.";
   if(p){const c=clash(p,it.map(i=>({drug:D.stock[i.sid].name})));if(c.length&&al!==c.join()){al=c.join();return "Allergy recorded: "+p.allergy+". Check "+c.join(", ")+" with the doctor, then tap again."}}
   const b={id:nid(),no:phNextNo(),kind:"pharmacy",pid:o.pid||"",who:r.who||"",phone:r.phone||"",addr:r.addr||"",doc:r.doc||"",aid,vid:o.vid||"",date:today(),time:nowT(),
    items:it.map(i=>{const s=D.stock[i.sid];return lx(i,{sid:i.sid,name:s.name,batch:s.batch||"",exp:s.exp||"",hsn:s.hsn||"3004",gst:gstP(s),cost:num(s.cost),sch:s.sch||"",head:"Pharmacy",qty:i.qty,rate:num(s.mrp)})}),disc:num(r.disc),by:ME.name||op};
   if(num(r.disc)>lines(b))return "Discount is more than the total.";{const w=belowCost(b);if(w)return w}const t=net(b);b.pays=r.mode==="Due"?[]:[{amt:t,mode:r.mode,date:today()}];b.due=r.mode==="Due"?t:0;
   await put("bills",b);for(const s in need)await mut("stock",s,x=>{x.qty=r4(num(x.qty)-need[s])});
   if(o.vid)await put("disp",{vid:o.vid,pid:o.pid,st:"sold",bill:b.id,date:today()});
   toast("Sale "+b.no+" saved, "+inr(t));if(r.prt)setTimeout(()=>phPrint(D.bills[b.id]||b),400)}})}

/* ---- OPD prescriptions waiting at the counter ---- */
function rxQueue(){const y=addD(today(),-1),dn=new Set(all("disp").map(d=>d.vid)),sold=new Set(all("bills").filter(b=>b.vid&&!b.void).map(b=>b.vid));
 return all("visits").filter(v=>v.date>=y&&v.st==="done"&&(v.rx||[]).length&&!dn.has(v.id)&&!sold.has(v.id)).sort((a,b)=>(a.date+(a.doneAt||""))<(b.date+(b.doneAt||""))?-1:1)}
function rxCard(v){return `<div class="li"><span class="tok">${esc(v.tok||"")}</span><div>${ptBtn(v.pid)} <small>${esc(meta(P(v.pid)))}${v.date!==today()?" · yesterday":""}${v.doneAt?" · seen "+esc(v.doneAt):""}</small>${allergy(P(v.pid))}
 ${(v.rx||[]).map(r=>{const s=rxStock(r);return `<div>${esc(rxLine(r))} ${s?`<span class="tag">In stock · ${esc(s.name)}</span>`:`<span class="tag r">Not in stock</span>`}</div>`}).join("")}</div>
 <div class="row">${btn("rxFill","Fill sale",v.id,"p")}${btn("rxOut","Buying outside",v.id)}</div></div>`}
function rxFill(v){stkDL();const items=[],miss=[];for(const r of v.rx||[]){const s=rxStock(r);if(s)items.push({s:stLab(s),qty:rxQty(r,s)});else miss.push(rxName(r))}
 phSale({pid:v.pid,vid:v.id,items,miss,doc:v.doctor||S.doctors[0]||"",title:"Prescription, token "+(v.tok||"")+" · "+P(v.pid).name})}

/* ---- ward indents: issue with or without a bill ---- */
function issueForm(i){const a=D.admissions[i.aid]||{},p=P(i.pid);stkDL();const last=all("indents").filter(x=>x.aid===i.aid&&x.mode).sort((x,y)=>x.at<y.at?1:-1)[0];
 const rows=(i.items||[]).map(x=>{const s=findStock(x.name,typeOf(x.name));return {s:s?stLab(s):"",qty:parseFloat(x.qty)||1}});
 form({t:"Issue to "+p.name,ok:"Issue medicines",cls:"phs",v:{mode:last?.mode==="each"?"Bill now":"One bill at discharge"},f:[{t:"html",k:"i",h:allergy(p)+`<div class="s">${esc(a.ward||i.ward||"")}, bed ${esc(a.bed||i.bed||"")} · ${esc(a.ip||i.ip||"")} · sent by ${esc(i.sentBy||i.by||"")}</div><div style="margin-top:6px"><b>Asked for:</b> ${(i.items||[]).map(x=>esc(x.name)+(x.qty?" × <b>"+esc(x.qty)+"</b>":"")).join(", ")}${i.note?` · <i>${esc(i.note)}</i>`:""}</div>`},
  {k:"items",t:"rows",l:"Medicines issued",hint:"Check each batch and quantity. Lines not found in stock are left blank: pick a substitute or remove them.",add:"Add medicine",d:rows.length?rows:[{}],c:[{k:"s",l:"Medicine · batch · expiry · stock · MRP",w:6,m:6,dl:"dl_stk"},{k:"qty",l:"Qty",n:1,d:1,m:2},L_UNIT]},
  {k:"mode",l:"Billing for this patient",t:"select",o:["One bill at discharge","Bill now"]},
  {t:"html",k:"h",h:"<small><b>Bill now</b>: a pharmacy bill is made for this indent and stays due until the family pays. <b>One bill at discharge</b>: medicines are listed against the stay and billed together at discharge.</small>"}],
  save:async r=>{const it=(r.items||[]).filter(x=>String(x.s||"").trim()).map(x=>({sid:STK.get(x.s),qty:num(x.qty),s:x.s,u:x.u==="tab"?"tab":""}));if(!it.length)return "Pick at least one medicine, or use Cannot supply.";{const w=looseBad(it);if(w)return w}
   const nb=it.find(x=>!x.sid);if(nb)return "Pick “"+nb.s+"” from the list.";const need={};for(const x of it){if(!(x.qty>0))return "Enter a quantity for every line.";need[x.sid]=r4((need[x.sid]||0)+pk(x))}
   for(const s in need){const x=await db.doc("stock/"+s).get();if(!x.exists||num(x.data().qty)<need[s]-1e-6)return "Only "+(x.exists?fmtQ(D.stock[s],num(x.data().qty)):0)+" of "+D.stock[s].name+" left in that batch."}
   const iss=it.map(x=>{const s=D.stock[x.sid];return lx(x,{sid:x.sid,name:s.name,batch:s.batch||"",exp:s.exp||"",hsn:s.hsn||"3004",gst:gstP(s),cost:num(s.cost),head:"Pharmacy",qty:x.qty,rate:num(s.mrp),dt:today()})});
   const each=r.mode==="Bill now";let bid="";
   if(each){const b={id:nid(),no:phNextNo(),kind:"pharmacy",pid:i.pid,aid:i.aid,ind:[i.id],doc:a.doctor||"",date:today(),time:nowT(),items:iss,disc:0,pays:[],by:ME.name||op};b.due=net(b);await put("bills",b);bid=b.id}
   let gone=false;await mut("indents",i.id,d=>{if(d.st!=="pending"){gone=true;return false}d.st="issued";d.iss=iss;d.mode=each?"each":"end";d.billed=bid;d.doneAt=nowS();d.doneBy=ME.name||op});
   if(gone){if(bid)await mut("bills",bid,d=>{d.void="Indent already handled";d.due=0});return "Someone already handled this indent."}
   for(const s in need)await mut("stock",s,x=>{x.qty=r4(num(x.qty)-need[s])});
   toast(each?"Issued and billed to the patient's pharmacy account":"Issued; it will go on the discharge pharmacy bill")}})}
function phAcc(a){const ind=all("indents").filter(x=>x.aid===a.id&&x.st==="issued"&&(x.iss||[]).length),ub=ind.filter(x=>!x.billed),bl=all("bills").filter(b=>b.aid===a.id&&b.kind==="pharmacy"&&!b.void);
 return {ind,ub,uT:r2(ub.reduce((s,x)=>s+x.iss.reduce((t,y)=>t+num(y.qty)*num(y.rate),0),0)),bl,due:r2(bl.reduce((s,b)=>s+num(b.due),0)),tot:r2(bl.reduce((s,b)=>s+net(b),0))}}
function phEndBill(a){if(retPending(a)){toast("A return of unused medicines from the ward is waiting. Take it back first.");return}const c=phAcc(a);if(!c.ub.length){toast("Nothing waiting to be billed.");return}const g={};
 for(const x of c.ub)for(const y of x.iss){const k=y.sid+"|"+y.rate;const o=g[k]||(g[k]={...y,qty:0,d:[]});o.qty=r2(o.qty+num(y.qty));o.d.push(y.dt||x.at?.slice(0,10)||"")}
 const items=Object.values(g).map(o=>{const d=[...new Set(o.d.filter(Boolean))].sort();const {d:_,...z}=o;return {...z,dt:d.length?drng(d[0],d[d.length-1]):""}});
 const b0={items,disc:0};
 form({t:"Discharge pharmacy bill · "+P(a.pid).name,ok:"Make bill",f:[{t:"html",k:"i",h:`<div class="s">${c.ub.length} indent${c.ub.length>1?"s":""} issued on the ward and not yet billed.</div><table class="vt"><tr><th>Medicine</th><th>Batch</th><th>Qty</th><th>Amount</th></tr>${items.map(i=>`<tr><td>${esc(i.name)}</td><td>${esc(i.batch)}</td><td>${i.qty}</td><td>${inr(r2(i.qty*i.rate))}</td></tr>`).join("")}</table><h2>${inr(lines(b0))}</h2>`},
  ...(can("bill_cancel")?[{k:"disc",l:"Discount ₹",t:"num"}]:[]),{k:"mode",l:"Paid by",t:"select",o:PHM.map(x=>x==="Due"?["Due","Not paid yet"]:x)},{k:"prt",l:"Print the bill now",t:"chk",d:true}],
  save:async r=>{const b={id:nid(),no:phNextNo(),kind:"pharmacy",pid:a.pid,aid:a.id,ind:c.ub.map(x=>x.id),doc:a.doctor||"",date:today(),time:nowT(),items,disc:num(r.disc),by:ME.name||op,end:true};
   if(b.disc>lines(b))return "Discount is more than the total.";const t=net(b);b.pays=r.mode==="Due"?[]:[{amt:t,mode:r.mode,date:today()}];b.due=r.mode==="Due"?t:0;
   await put("bills",b);for(const x of c.ub)await mut("indents",x.id,d=>{d.billed=b.id});toast("Pharmacy bill "+b.no+" made, "+inr(t));if(r.prt)setTimeout(()=>phPrint(D.bills[b.id]||b),400)}})}
function phLine(a){const c=phAcc(a);if(!c.ub.length&&!c.bl.length)return "";return `<div class="s">Pharmacy: ${c.uT?`<b>${inr(c.uT)} issued, not billed</b>`:""}${c.uT&&c.bl.length?" · ":""}${c.bl.length?`${c.bl.length} bill${c.bl.length>1?"s":""} ${inr(c.tot)}${c.due?`, <b style="color:var(--bad)">${inr(c.due)} due</b>`:", paid"}`:""}</div>`}

/* ---- sale return ---- */
function phRet(b){const it=(b.items||[]).map((i,k)=>({...i,k,left:r2(num(i.qty)-num(i.rq))})).filter(i=>i.left>0);if(!it.length){toast("Everything on this bill is already returned.");return}
 const fac=()=>{const L=lines(b);return L?net(b)/L:0};
 form({t:"Return medicines · bill "+b.no,ok:"Take back",f:[{t:"html",k:"i",h:"<small>Enter how many come back. They go back into stock in the same batch. Only take back sealed, undamaged packs.</small>"},
  ...it.map(i=>({k:"q"+i.k,l:`${i.name} · ${i.batch} (sold ${i.qty}${i.u==="tab"?" tab":""}${num(i.rq)?", "+i.rq+" returned":""})`,t:"num",w:1})),
  {k:"why",l:"Reason",list:["Not needed","Doctor changed the medicine","Patient discharged","Wrong medicine given"],w:1},
  {k:"mode",l:"Refund by",t:"select",o:b.due>0?["Reduce what is due","Cash","UPI"]:["Cash","UPI"]},{t:"html",k:"tot",h:""}],
  ch:(r,d)=>{const v=r2(it.reduce((s,i)=>s+Math.min(i.left,num(r["q"+i.k]))*num(i.rate),0)*fac());d.querySelector("#f_tot").innerHTML=v?`<h2>Refund value ${inr(v)}</h2>`:""},
  save:async r=>{const back=it.map(i=>({k:i.k,sid:i.sid,name:i.name,q:num(r["q"+i.k])})).filter(x=>x.q>0);if(!back.length)return "Enter a quantity to return.";
   for(const x of back){const i=it.find(y=>y.k===x.k);if(x.q>i.left)return "Only "+i.left+" of "+i.name+" can come back."}
   let amt=0,bad="";await mut("bills",b.id,d=>{if(d.void){bad="This bill is cancelled.";return false}const L0=lines(d),f=L0?net(d)/L0:0;let g=0;for(const x of back){const i=d.items[x.k];if(num(i.qty)-num(i.rq)<x.q){bad="Already returned by someone else.";return false}i.rq=r2(num(i.rq)+x.q);g+=x.q*num(i.rate)}
    amt=r2(g*f);const L1=lines(d);d.disc=L0?r2(num(d.disc)*L1/L0):0;const adj=Math.min(num(d.due),amt);d.due=r2(num(d.due)-adj);const ref=r2(amt-adj);
    if(ref>0)d.pays.push({amt:-ref,mode:r.mode==="Reduce what is due"?"Cash":r.mode,date:today(),note:"Refund"});(d.rets=d.rets||[]).push({date:today(),items:back.map(x=>({name:x.name,qty:x.q})),amt,why:r.why||"",by:ME.name||op})});
   if(bad)return bad;for(const x of back)if(D.stock[x.sid])await mut("stock",x.sid,s=>{s.qty=r4(num(s.qty)+pkq(b.items[x.k],x.q))});toast("Returned, "+inr(amt)+" credited")}})}

/* ---- pharmacy GST bill ---- */
function phHDR(){return `<div class="phhd"><div class="phn">${esc(S.phName||"Pharmacy")}</div>${S.phAddr?`<div>${esc(S.phAddr)}</div>`:""}<div>${[S.phPhone&&"Phone "+S.phPhone,S.phGstin&&"GSTIN "+S.phGstin].filter(Boolean).map(esc).join(" · ")}</div>${S.phDl?`<div>D.L. ${esc(S.phDl)}</div>`:""}${S.phPharm?`<div>Registered pharmacist: <b>${esc(S.phPharm)}</b></div>`:""}</div>`}
function phPrint(b){const p=b.pid?P(b.pid):{name:b.who||"Walk-in customer"},a=D.admissions[b.aid],G=gstSplit(b),tot=net(b),pd=paid(b);
 const nm=S.phName||"Teggi Hospital Pharmacy";
 printHtml("Pharmacy bill "+b.no,`<div class="pg ph">${phHDR()}
 <h2>${b.void?"CANCELLED · ":""}Tax invoice <span style="font-weight:400;font-size:9pt;color:#555">· No. ${esc(b.no)} · ${esc(fd(b.date))} ${esc(b.time||"")}</span></h2>
 <table class="phm"><tr><td>Patient: <b>${esc(p.name)}</b>${p.uhid?" · "+esc(p.uhid):""}${a?" · IP "+esc(a.ip)+" · "+esc(a.ward||""):""}${b.phone?" · "+esc(b.phone):""}</td><td>Doctor: ${esc(b.doc||a?.doctor||"")}</td></tr></table>
 <table class="bt pht"><tr><th>#</th><th>Medicine</th><th>Batch</th><th>Exp</th><th class="r">Qty</th><th class="r">MRP</th><th class="r">GST%</th><th class="r">Amount</th></tr>${b.items.map((i,k)=>{const q=r2(num(i.qty)-num(i.rq));return `<tr><td>${k+1}</td><td>${esc(i.name)}${i.dt?` <span class="s">${esc(i.dt)}</span>`:""}${num(i.rq)?` <span class="s">(${i.qty} sold, ${i.rq} returned)</span>`:""}</td><td>${esc(i.batch||"")}</td><td>${esc(String(i.exp||"").slice(5,7)+"/"+String(i.exp||"").slice(2,4))}</td><td class="r">${q}${i.u==="tab"?" tab":""}</td><td class="r">${num(i.rate).toFixed(2)}</td><td class="r">${num(i.gst)}</td><td class="r">${r2(q*num(i.rate)).toFixed(2)}</td></tr>`}).join("")}
 <tr><td colspan="7" class="r">Total</td><td class="r">${lines(b).toFixed(2)}</td></tr>${num(b.disc)?`<tr><td colspan="7" class="r">Discount</td><td class="r">– ${num(b.disc).toFixed(2)}</td></tr>`:""}<tr class="gt"><td colspan="7" class="r"><b>Net amount</b></td><td class="r"><b>${tot.toFixed(2)}</b></td></tr></table>
 <div class="s">Rupees ${esc(words(tot))} only. Prices include GST.</div>
 <table class="bt phg"><tr><th>GST %</th><th class="r">Taxable ₹</th><th class="r">CGST ₹</th><th class="r">SGST ₹</th></tr>${Object.entries(G).sort((x,y)=>+x[0]-+y[0]).map(([g,o])=>`<tr><td>${g}</td><td class="r">${o.t.toFixed(2)}</td><td class="r">${(o.g/2).toFixed(2)}</td><td class="r">${(o.g/2).toFixed(2)}</td></tr>`).join("")}</table>
 <div class="phf"><div>${b.void?"Cancelled: "+esc(b.void):b.due>0?`Paid ${inr(pd)} · <b>Due ${inr(b.due)}</b>`:`Paid ${inr(pd)}${b.pays.length?" by "+esc([...new Set(b.pays.filter(x=>x.amt>0).map(x=>x.mode))].join(", ")):""}`}</div><div class="sgn">${S.phPharm?"<b>"+esc(S.phPharm)+"</b><br>":""}Registered pharmacist${b.by&&b.by!==S.phPharm?"<br><small>Billed by "+esc(b.by)+"</small>":""}</div></div>
 <div class="s" style="margin-top:2mm">Check your medicines before leaving the counter. Keep medicines away from children.</div></div>`,"A5")}

/* ---- stock ---- */
function stockF(s={}){form({t:s.id?"Edit stock":"Add opening stock",v:{gst:S.phGst??5,hsn:"3004",...s},f:[{k:"name",l:"Medicine, strength and form",w:1,req:1,list:[...new Set(all("stock").map(x=>x.name))],ph:"e.g. Calpol 250 mg/5 mL syrup 60 mL"},{k:"gen",l:"Generic name",list:GEN.map(g=>g.drug)},{k:"batch",l:"Batch",req:1},{k:"exp",l:"Expiry (MM/YY)",req:1},{k:"qty",l:"Quantity in stock",t:"num",req:1,hint:"Count the way you sell: bottles, strips or tablets"},{k:"mrp",l:"MRP per unit ₹",t:"num",req:1},{k:"cost",l:"Cost per unit ₹ (with GST)",t:"num"},{k:"gst",l:"GST %",t:"select",o:["0","5","12","18"]},{k:"hsn",l:"HSN code"},{k:"min",l:"Reorder when total stock falls below",t:"num"},{k:"rack",l:"Rack / shelf"},{k:"dist",l:"Distributor",t:"select",o:[["","—"],...all("dists").map(d=>[d.id,d.name])]}],
 save:async r=>{const e=expOk(r.exp);if(!e)return "Write expiry as month/year, for example 08/27.";if(!(num(r.mrp)>0))return "Enter the MRP.";if(num(r.cost)>num(r.mrp))return "Cost is more than MRP. Check the numbers.";
  await put("stock",{...s,...r,exp:e,qty:num(r.qty),mrp:num(r.mrp),cost:num(r.cost),gst:num(r.gst),min:num(r.min),sup:D.dists[r.dist]?.name||s.sup||""});toast("Stock saved")}})}
function phAdj(s){form({t:"Adjust stock · "+s.name+" · "+(s.batch||""),ok:"Save",v:{qty:s.qty},f:[{t:"html",k:"i",h:`<small>Now ${num(s.qty)} in stock. Use this for breakage, expired stock thrown away, or a count correction. Returns to the distributor go through Distributors.</small>`},{k:"qty",l:"Correct quantity now",t:"num",req:1},{k:"why",l:"Reason",req:1,w:1,list:["Expired, destroyed","Damaged / broken","Physical count correction","Used inside the hospital"]}],
 save:async r=>{if(num(r.qty)<0)return "Quantity cannot be below 0.";await mut("stock",s.id,d=>{(d.adj=d.adj||[]).push({date:today(),from:num(d.qty),to:num(r.qty),why:r.why,by:ME.name||op});d.qty=num(r.qty)});toast("Stock adjusted")}})}
function phStockList(el,q){const r=all("stock").filter(s=>(s.name+" "+(s.batch||"")+" "+(s.gen||"")).toLowerCase().includes(q)&&(q||num(s.qty)>0)).sort((a,b)=>a.name.localeCompare(b.name)||((a.exp||"")<(b.exp||"")?-1:1));
 el.innerHTML=r.slice(0,200).map(s=>{const e=exp(s);return `<div class="li ${num(s.qty)?"":"done"}"><span class="tok">${num(s.qty)}</span><div><b>${esc(s.name)}</b>${e!==null&&e<0?` <span class="tag r">Expired</span>`:e!==null&&e<=90?` <span class="tag y">Expires in ${e} d</span>`:""}<div class="s">Batch ${esc(s.batch||"not entered")} · exp ${esc(s.exp||"?")} · MRP ${inr(s.mrp)}${num(s.cost)?" · cost "+inr(s.cost):""} · GST ${gstP(s)}%${s.rack?" · "+esc(s.rack):""}${s.sup?" · "+esc(s.sup):""}</div></div><div class="row">${btn("stk","Edit",s.id)}${btn("phAdj","Adjust",s.id)}</div></div>`}).join("")+(r.length>200?`<small>Showing 200 of ${r.length}. Search to narrow.</small>`:"")||`<p class="s" style="margin-top:12px">${q?"Nothing matches.":"No stock yet. Enter a purchase invoice, or Add opening stock."}</p>`}

/* ---- distributors and purchases ---- */
function distForm(d={}){form({t:d.id?"Edit distributor":"New distributor",v:d,f:[{k:"name",l:"Name",req:1,w:1},{k:"gstin",l:"GSTIN"},{k:"dl",l:"Drug licence no."},{k:"phone",l:"Phone",t:"tel"},{k:"rep",l:"Salesman / contact"},{k:"addr",l:"Address",w:1},{k:"days",l:"Credit days",t:"num"}],save:async r=>{if(!d.id&&all("dists").some(x=>x.name.trim().toLowerCase()===r.name.trim().toLowerCase()))return "This distributor is already added.";await put("dists",{...d,...r,name:r.name.trim(),days:num(r.days)});toast("Distributor saved")}})}
const purOf=id=>all("purchases").filter(x=>x.dist===id&&!x.void);
const distDue=id=>r2(purOf(id).filter(x=>x.kind!=="ret").reduce((s,x)=>s+num(x.due),0)-purOf(id).filter(x=>x.kind==="ret").reduce((s,x)=>s+num(x.left),0));
function purCalc(r){let tx=0,g=0;const G={};for(const i of r.items||[]){const tv=num(i.qty)*num(i.rate)*(1-num(i.disc)/100),gp=num(i.gst),gv=tv*gp/100;tx+=tv;g+=gv;const o=G[gp]||(G[gp]={t:0,g:0});o.t+=tv;o.g+=gv}
 for(const k in G){G[k].t=r2(G[k].t);G[k].g=r2(G[k].g)}const tot=r2(tx+g),nt=Math.round(tot);return {tx:r2(tx),g:r2(g),tot,ro:r2(nt-tot),net:nt,G}}
function purForm(dist,pre){const ds=all("dists").sort((a,b)=>a.name.localeCompare(b.name));if(!ds.length){toast("Add the distributor first.");return distForm()}
 mkDL("dl_stn",[...new Set([...all("stock").map(s=>s.name),...(S.meds||[]).map(m=>[m.type,m.brand,m.strength].filter(Boolean).join(" "))])].sort());
 form({t:"Purchase invoice",ok:"Save and add to stock",cls:"phs wide",v:{dist:dist||"",idate:today(),...(pre||{})},f:[...(pre&&pre.note?[{t:"html",k:"pnote",w:1,h:pre.note}]:[]),{k:"dist",l:"Distributor",t:"select",o:[["","— choose distributor —"],...ds.map(d=>[d.id,d.name])],req:1},{k:"inv",l:"Invoice number",req:1},{k:"idate",l:"Invoice date",t:"date"},
  {k:"items",t:"rows",l:"Medicines on the invoice",hint:"One line per batch. Qty, Free and Rate are per unit you sell (bottle, strip or tablet). Rate is before GST. Free goods are added to stock at no cost.",add:"Add line",d:[{gst:String(S.phGst??5)}],c:[{k:"name",l:"Medicine",w:3,m:6,dl:"dl_stn"},{k:"batch",l:"Batch",w:1.2,m:3},{k:"exp",l:"Exp MM/YY",w:1,m:3},{k:"qty",l:"Qty",n:1,w:.8,m:2},{k:"free",l:"Free",n:1,w:.8,m:2},{k:"rate",l:"Rate ₹",n:1,w:1,m:2},{k:"disc",l:"Disc %",n:1,w:.8,m:2},{k:"gst",l:"GST %",w:.8,m:2,o:["0","5","12","18"]},{k:"mrp",l:"MRP ₹",n:1,w:1,m:2}]},
  {k:"pmode",l:"Payment",t:"select",o:["Credit (pay later)","Cash","UPI","Bank transfer","Cheque"]},{k:"pref",l:"Payment reference / cheque no."},{t:"html",k:"tot",h:""}],
  ch:(r,d)=>{const c=purCalc(r);d.querySelector("#f_tot").innerHTML=`<div class="kp"><div><b>${inr(c.tx)}</b><span>Taxable</span></div><div><b>${inr(c.g)}</b><span>GST</span></div><div><b>${inr(c.net)}</b><span>Invoice total${c.ro?" (round off "+c.ro+")":""}</span></div></div>${priceBox(r.items)}`},
  save:async r=>{const it=(r.items||[]).filter(i=>String(i.name||"").trim());if(!it.length)return "Add the medicines on the invoice.";
   const inv=String(r.inv).trim();if(all("purchases").some(x=>x.kind!=="ret"&&!x.void&&x.dist===r.dist&&String(x.inv).trim().toLowerCase()===inv.toLowerCase()))return "Invoice "+inv+" from this distributor is already entered.";
   for(const i of it){const n=i.name.trim();if(!String(i.batch||"").trim())return "Enter the batch for "+n+".";if(!expOk(i.exp))return "Write the expiry of "+n+" as MM/YY, for example 08/27.";if(!(num(i.qty)+num(i.free)>0))return "Enter the quantity for "+n+".";if(!(num(i.mrp)>0))return "Enter the MRP for "+n+".";
    if(num(i.rate)*(1+num(i.gst)/100)>num(i.mrp))return "The rate with GST for "+n+" is more than its MRP. Check the numbers.";if(expOk(i.exp)<today().slice(0,7))return n+" batch "+i.batch+" is already expired."}
   {const w=priceConfirm(it);if(w)return w}
   {const w=phShortBuy(it);if(w)return w}
   const c=purCalc({items:it}),dn=D.dists[r.dist]?.name||"",items=[];
   for(const i of it){const q=num(i.qty),fr=num(i.free),g=num(i.gst),cost=r2(num(i.rate)*(1-num(i.disc)/100)*(1+g/100)*q/(q+fr)),name=i.name.trim(),batch=String(i.batch).trim(),e=expOk(i.exp);
    const old=all("stock").find(s=>s.name.toLowerCase()===name.toLowerCase()&&String(s.batch||"").toLowerCase()===batch.toLowerCase());let sid;
    if(old){sid=old.id;await mut("stock",sid,s=>{s.qty=r2(num(s.qty)+q+fr);s.mrp=num(i.mrp);s.cost=cost;s.gst=g;s.exp=e;s.dist=r.dist;s.sup=dn})}
    else{sid=nid();const same=all("stock").find(s=>s.name.toLowerCase()===name.toLowerCase());const sg=same?null:schGuess(name,"");await put("stock",{id:sid,name,batch,exp:e,qty:q+fr,mrp:num(i.mrp),cost,gst:g,hsn:same?.hsn||"3004",gen:same?.gen||"",min:num(same?.min),max:num(same?.max)||"",pack:same?.pack||"",upp:num(same?.upp)||uppGuess(name,same?.pack)||"",mfr:same?.mfr||"",sch:same?.sch||INVSCH[name.toLowerCase()]||(sg?sg.sch:""),schOk:!!same?.schOk,rack:same?.rack||"",dist:r.dist,sup:dn})}
    items.push({sid,name,batch,exp:e,qty:q,free:fr,rate:num(i.rate),disc:num(i.disc),gst:g,mrp:num(i.mrp),cost})}
   const cr=r.pmode.startsWith("Credit");await put("purchases",{kind:"pur",dist:r.dist,dname:dn,inv,idate:r.idate||today(),date:today(),items,tx:c.tx,g:c.g,ro:c.ro,net:c.net,pays:cr?[]:[{amt:c.net,mode:r.pmode,ref:r.pref||"",date:today()}],due:cr?c.net:0,by:ME.name||op});
   for(const [n,v] of Object.entries(INVSCH))for(const x of all("stock").filter(x=>x.name.toLowerCase()===n&&!x.sch))await mut("stock",x.id,d=>{if(!d.sch)d.sch=v});INVSCH={};
   toast("Invoice saved, "+items.length+" line"+(items.length>1?"s":"")+" added to stock")}})}
async function allocDist(dist,amt,mode,ref,note){let left=amt;for(const x of purOf(dist).filter(x=>x.kind!=="ret"&&num(x.due)>0).sort((a,b)=>(a.idate||a.date)<(b.idate||b.date)?-1:1)){if(left<=0)break;const take=Math.min(left,num(x.due));await mut("purchases",x.id,d=>{d.pays.push({amt:take,mode,ref,date:today(),note:note||""});d.due=r2(num(d.due)-take)});left=r2(left-take)}return left}
function payDist(d){const due=distDue(d.id);if(due<=0){toast("Nothing due to "+d.name+".");return}
 form({t:"Pay "+d.name,ok:"Save payment",v:{amt:due},f:[{t:"html",k:"i",h:`<small>${inr(due)} due. Payments are set against the oldest invoices first.</small>`},{k:"amt",l:"Amount ₹",t:"num",req:1},{k:"mode",l:"Paid by",t:"select",o:["Bank transfer","UPI","Cheque","Cash"]},{k:"ref",l:"Reference / cheque no."}],
 save:async r=>{const a=num(r.amt);if(!(a>0))return "Enter an amount.";if(a>due+0.5)return "Only "+inr(due)+" is due.";await allocDist(d.id,Math.min(a,due),r.mode,r.ref||"");toast("Payment to "+d.name+" saved")}})}
function retDist(d,pre){const st=all("stock").filter(s=>num(s.qty)>0&&(s.dist===d.id||s.sup===d.name)),oth=all("stock").filter(s=>num(s.qty)>0&&!st.includes(s));
 STK=new Map([...st,...oth].map(s=>[stLab(s),s.id]));mkDL("dl_rst",[...STK.keys()]);
 const val=r=>r2((r.items||[]).reduce((s,i)=>{const x=D.stock[STK.get(i.s)];return s+(x?num(x.cost)*num(i.qty):0)},0));
 form({t:"Return goods to "+d.name,ok:"Save return",cls:"phs",v:pre||{},f:[{t:"html",k:"i",h:"<small>Batches bought from this distributor are listed first. Stock goes down now; the credit is set against what you owe.</small>"},{k:"items",t:"rows",l:"Goods going back",add:"Add line",d:[{}],c:[{k:"s",l:"Medicine · batch",w:6,m:6,dl:"dl_rst"},{k:"qty",l:"Qty",n:1,m:2}]},{k:"why",l:"Reason",t:"select",o:["Expired","Near expiry","Damaged","Wrong supply","Excess stock"]},{k:"cn",l:"Credit note no. (if given)"},{k:"amt",l:"Credit amount ₹",t:"num",hint:"Filled from cost price. Change it to the amount on the credit note."},{t:"html",k:"tot",h:""}],
 ch:(r,dl)=>{const i=dl.querySelector("#f_amt");if(!i)return;if(i.value===""||i.value===String(dl._auto??""))i.value=dl._auto=val(r)||""},
 save:async r=>{const it=(r.items||[]).filter(i=>String(i.s||"").trim()).map(i=>({sid:STK.get(i.s),qty:num(i.qty),s:i.s}));if(!it.length)return "Add the goods going back.";const nb=it.find(x=>!x.sid);if(nb)return "Pick “"+nb.s+"” from the list.";
  for(const x of it){if(!(x.qty>0))return "Enter a quantity for every line.";if(x.qty>num(D.stock[x.sid].qty))return "Only "+num(D.stock[x.sid].qty)+" of "+D.stock[x.sid].name+" in stock."}
  const amt=num(r.amt)||val(r);for(const x of it)await mut("stock",x.sid,s=>{s.qty=r2(num(s.qty)-x.qty);(s.adj=s.adj||[]).push({date:today(),to:num(s.qty),why:"Returned to "+d.name,by:ME.name||op})});
  const left=await allocDist(d.id,amt,"Credit note",r.cn||"","Return");
  await put("purchases",{kind:"ret",dist:d.id,dname:d.name,date:today(),idate:today(),cn:r.cn||"",why:r.why,items:it.map(x=>{const s=D.stock[x.sid];return {sid:x.sid,name:s.name,batch:s.batch,exp:s.exp,qty:x.qty,cost:num(s.cost)}}),amt,left,by:ME.name||op});
  toast("Return saved, credit "+inr(amt))}})}
function purView(x){form({t:(x.kind==="ret"?"Return to ":"Invoice "+x.inv+" · ")+(x.dname||D.dists[x.dist]?.name||""),f:[{t:"html",k:"i",h:`<div class="s">${esc(fd(x.idate||x.date))}${x.by?" · entered by "+esc(x.by):""}${x.why?" · "+esc(x.why):""}${x.cn?" · credit note "+esc(x.cn):""}</div>
 <table class="vt"><tr><th>Medicine</th><th>Batch</th><th>Exp</th><th>Qty</th>${x.kind==="ret"?"<th>Cost</th>":"<th>Free</th><th>Rate</th><th>GST</th><th>MRP</th>"}</tr>${x.items.map(i=>`<tr><td>${esc(i.name)}</td><td>${esc(i.batch)}</td><td>${esc(i.exp)}</td><td>${i.qty}</td>${x.kind==="ret"?`<td>${inr(i.cost)}</td>`:`<td>${i.free||""}</td><td>${inr(i.rate)}${i.disc?" −"+i.disc+"%":""}</td><td>${i.gst}%</td><td>${inr(i.mrp)}</td>`}</tr>`).join("")}</table>
 ${x.kind==="ret"?`<h2>Credit ${inr(x.amt)}</h2>`:`<div>Taxable ${inr(x.tx)} · GST ${inr(x.g)} · <b>Total ${inr(x.net)}</b> · ${x.due>0?`<b style="color:var(--bad)">${inr(x.due)} due</b>`:"Paid"}</div>${(x.pays||[]).map(p=>`<div class="s">${esc(fd(p.date))} · ${inr(p.amt)} ${esc(p.mode)}${p.ref?" "+esc(p.ref):""}</div>`).join("")}`}`}]})}
const purRow=x=>`<div class="li"><span class="tok">${x.kind==="ret"?"RET":esc(String(x.inv).length>12?"…"+String(x.inv).slice(-11):x.inv)}</span><div><b>${esc(x.dname||D.dists[x.dist]?.name||"")}</b> ${x.kind==="ret"?`<span class="tag y">Return · credit ${inr(x.amt)}</span>`:`<b>${inr(x.net)}</b> ${x.due>0?`<span class="tag r">${inr(x.due)} due</span>`:`<span class="tag">Paid</span>`}`}<div class="s">${esc(fd(x.idate||x.date))} · ${x.items.length} line${x.items.length>1?"s":""}: ${esc(x.items.slice(0,3).map(i=>i.name).join(", "))}${x.items.length>3?"…":""}</div></div><div class="row">${btn("purV","View",x.id)}</div></div>`;

/* ---- reports ---- */
function phNums(f,t){const B=all("bills").filter(b=>b.kind==="pharmacy"&&!b.void&&b.date>=f&&b.date<=t),G={},day={};let gross=0,ret=0,disc=0,sales=0,cogs=0,noCost=0;
 for(const b of B){const L=lines(b),fac=L?net(b)/L:0;gross+=b.items.reduce((s,i)=>s+num(i.qty)*num(i.rate),0);ret+=(b.rets||[]).reduce((s,x)=>s+num(x.amt),0);disc+=num(b.disc);sales+=net(b);
  for(const i of b.items){const q=num(i.qty)-num(i.rq);if(q<=0)continue;if(num(i.cost))cogs+=q*num(i.cost);else if(i.cost===undefined||!num(i.cost))noCost+=q*num(i.rate)*fac}
  const sg=gstSplit(b);for(const g in sg){const o=G[g]||(G[g]={t:0,g:0});o.t+=sg[g].t;o.g+=sg[g].g}const d=day[b.date]||(day[b.date]={n:0,s:0});d.n++;d.s+=net(b)}
 const M={};all("bills").filter(b=>b.kind==="pharmacy"&&!b.void).forEach(b=>(b.pays||[]).forEach(p=>{if(p.date>=f&&p.date<=t){M[p.mode]=r2((M[p.mode]||0)+num(p.amt));const d=day[p.date]||(day[p.date]={n:0,s:0});d[p.mode]=r2((d[p.mode]||0)+num(p.amt))}}));
 const PI={};all("purchases").filter(x=>x.kind!=="ret"&&!x.void&&(x.idate||x.date)>=f&&(x.idate||x.date)<=t).forEach(x=>{const c=purCalc(x);for(const g in c.G){const o=PI[g]||(PI[g]={t:0,g:0});o.t+=c.G[g].t;o.g+=c.G[g].g}});
 const pur=r2(all("purchases").filter(x=>x.kind!=="ret"&&!x.void&&(x.idate||x.date)>=f&&(x.idate||x.date)<=t).reduce((s,x)=>s+num(x.net),0));
 return {B,G,PI,day,M,pur,gross:r2(gross),ret:r2(ret),disc:r2(disc),sales:r2(sales),cogs:r2(cogs),noCost:r2(noCost),profit:r2(sales-noCost-cogs)}}
function phReports(){const t=today(),f=phF||t.slice(0,8)+"01",to=phT||t,N=phNums(f,to),st=all("stock").filter(s=>num(s.qty)>0),ex=st.filter(s=>exp(s)!==null&&exp(s)<0),so=st.filter(s=>exp(s)!==null&&exp(s)>=0&&exp(s)<=90).sort((a,b)=>a.exp<b.exp?-1:1);
 const sold=new Set();all("bills").filter(b=>b.kind==="pharmacy"&&!b.void&&b.date>=addD(t,-90)).forEach(b=>b.items.forEach(i=>sold.add(i.name.toLowerCase())));all("indents").filter(i=>(i.iss||[]).length&&String(i.doneAt||"")>=addD(t,-90)).forEach(i=>i.iss.forEach(x=>sold.add(x.name.toLowerCase())));
 const dead=st.filter(s=>!sold.has(s.name.toLowerCase())&&!(exp(s)<0)&&(s.upd||"")<addD(t,-90)),val=a=>inr(r2(a.reduce((s,x)=>s+num(x.qty)*(num(x.cost)||num(x.mrp)),0)));
 const gt=(G,lbl)=>`<table class="vt"><tr><th>${lbl}</th><th>Taxable</th><th>CGST</th><th>SGST</th><th>Total GST</th></tr>${Object.entries(G).sort((a,b)=>+a[0]-+b[0]).map(([g,o])=>`<tr><td>${g}%</td><td>${inr(r2(o.t))}</td><td>${inr(r2(o.g/2))}</td><td>${inr(r2(o.g/2))}</td><td>${inr(r2(o.g))}</td></tr>`).join("")||"<tr><td colspan=5>None</td></tr>"}</table>`;
 const go=Object.values(N.G).reduce((s,o)=>s+o.g,0),gi=Object.values(N.PI).reduce((s,o)=>s+o.g,0),D2=all("dists").map(d=>({d,due:distDue(d.id)})).filter(x=>x.due>0);
 return `<div class="row" style="align-items:end;gap:10px;margin:8px 0"><label>From <input type="date" id="phf" value="${f}"></label><label>To <input type="date" id="pht" value="${to}"></label>${btn("phCsv","Download GST sales register")}${btn("phStkCsv","Download stock list")}</div>
 <div class="kp"><div><b>${inr(N.sales)}</b><span>Net sales, ${N.B.length} bills</span></div><div><b>${inr(N.profit)}</b><span>Gross profit${N.sales?" · "+Math.round(N.profit/N.sales*100)+"%":""}</span></div><div><b>${inr(N.pur)}</b><span>Purchases</span></div><div><b>${inr(r2(go-gi))}</b><span>GST payable (output − input)</span></div></div>
 ${N.noCost?`<small>${inr(N.noCost)} of sales have no cost price recorded, so they are left out of profit.</small>`:""}
 <section class="sec"><h2>Sales</h2><div>Gross ${inr(N.gross)} · returns ${inr(N.ret)} · discount ${inr(N.disc)} · <b>net ${inr(N.sales)}</b> · cost of goods ${inr(N.cogs)}</div><div class="s">Collected: ${Object.entries(N.M).map(([m,a])=>esc(m)+" "+inr(a)).join(" · ")||"nothing"}</div>
 <table class="vt"><tr><th>Date</th><th>Bills</th><th>Sales</th><th>Cash</th><th>UPI</th><th>Card</th></tr>${Object.entries(N.day).sort((a,b)=>a[0]<b[0]?1:-1).map(([d,o])=>`<tr><td>${esc(fd(d))}</td><td>${o.n}</td><td>${inr(r2(o.s))}</td><td>${o.Cash?inr(o.Cash):""}</td><td>${o.UPI?inr(o.UPI):""}</td><td>${o.Card?inr(o.Card):""}</td></tr>`).join("")}</table></section>
 <section class="sec"><h2>GST summary</h2><h3>On sales (output)</h3>${gt(N.G,"Rate")}<h3>On purchases (input)</h3>${gt(N.PI,"Rate")}<small>For your accountant to check before filing. Returns to distributors are not taken off input GST here.</small></section>
 <div class="cols"><section class="sec"><h2>Expired, ${ex.length} · ${val(ex)}</h2>${ex.map(s=>`<div>${esc(s.name)} · ${esc(s.batch||"")} · ${num(s.qty)} · exp ${esc(s.exp)}</div>`).join("")||"<small>None on the shelf.</small>"}<h2 style="margin-top:12px">Expiring in 90 days, ${so.length} · ${val(so)}</h2>${so.map(s=>`<div>${esc(s.name)} · ${esc(s.batch||"")} · ${num(s.qty)} · <b>${exp(s)} d</b></div>`).join("")||"<small>None.</small>"}</section>
 <section class="sec"><h2>Dead stock, ${dead.length} · ${val(dead)}</h2><small>In stock, not sold or issued in 90 days.</small>${dead.map(s=>`<div>${esc(s.name)} · ${esc(s.batch||"")} · ${num(s.qty)}</div>`).join("")||"<div><small>None.</small></div>"}
 <h2 style="margin-top:12px">Distributor dues, ${inr(r2(D2.reduce((s,x)=>s+x.due,0)))}</h2>${D2.map(x=>`<div>${esc(x.d.name)} · <b>${inr(x.due)}</b></div>`).join("")||"<small>Nothing due.</small>"}</section></div>`}
function phCsv(){const t=today(),f=phF||t.slice(0,8)+"01",to=phT||t,q=s=>{s=String(s??"");if(/^[=+@-]/.test(s)&&isNaN(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'},rows=[];
 for(const b of all("bills").filter(b=>b.kind==="pharmacy"&&!b.void&&b.date>=f&&b.date<=to).sort((a,b)=>a.no<b.no?-1:1)){const L=lines(b),fac=L?net(b)/L:0;for(const i of b.items){const qn=num(i.qty)-num(i.rq);if(qn<=0)continue;const amt=qn*num(i.rate)*fac,g=num(i.gst),tx=amt*100/(100+g);rows.push([b.date,b.no,b.pid?P(b.pid).name:b.who||"Walk-in",i.name,i.batch,i.hsn||"3004",qn,num(i.rate),g,r2(tx),r2((amt-tx)/2),r2((amt-tx)/2),r2(amt)])}}
 return save("Teggi pharmacy GST sales "+f+" to "+to+".csv","\ufeffDate,Bill no,Patient,Medicine,Batch,HSN,Qty,MRP,GST %,Taxable,CGST,SGST,Total\n"+rows.map(r=>r.map(q).join(",")).join("\n"))}
function phStkCsv(){const q=s=>'"'+String(s??"").replace(/"/g,'""')+'"';return save("Teggi pharmacy stock "+today()+".csv","\ufeffMedicine,Generic,Batch,Expiry,Qty,MRP,Cost,GST %,Value at cost,Distributor\n"+all("stock").filter(s=>num(s.qty)>0).sort((a,b)=>a.name.localeCompare(b.name)).map(s=>[s.name,s.gen,s.batch,s.exp,num(s.qty),num(s.mrp),num(s.cost),gstP(s),r2(num(s.qty)*num(s.cost)),s.sup].map(q).join(",")).join("\n"))}
document.addEventListener("change",e=>{if(e.target.id==="phf"){phF=e.target.value;render()}else if(e.target.id==="pht"){phT=e.target.value;render()}});

/* ---- the Pharmacy screen ---- */
function phAccRows(){const t=today();return all("admissions").filter(a=>!a.out||a.out>=addD(t,-60)).map(a=>({a,c:phAcc(a)})).filter(x=>x.c.ub.length||x.c.bl.length).sort((x,y)=>(!!x.a.out===!!y.a.out)?(x.a.date<y.a.date?1:-1):x.a.out?-1:1)}
const phBadge=()=>all("indents").filter(i=>i.st==="pending").length+rxQueue().length+all("admissions").filter(a=>a.out&&a.out>=addD(today(),-60)&&phAcc(a).ub.length).length;
function phView(){const rq=rxQueue(),ip=all("indents").filter(i=>i.st==="pending").sort((x,y)=>x.at<y.at?-1:1),acc=phAccRows(),dis=acc.filter(x=>x.a.out&&x.c.ub.length).length,t=today();
 const st=all("stock"),by={};st.forEach(x=>{const k=x.name.toLowerCase(),b=by[k]=by[k]||{n:x.name,q:0,min:0};if((exp(x)??1)>=0)b.q+=num(x.qty);b.min=Math.max(b.min,num(x.min))});const low=Object.values(by).filter(b=>b.min&&b.q<b.min),ex=st.filter(x=>num(x.qty)>0&&exp(x)!==null&&exp(x)<0);
 const D2=all("dists").map(d=>({d,due:distDue(d.id)})).sort((a,b)=>b.due-a.due||a.d.name.localeCompare(b.d.name));
 const cnt={"Counter":rq.length,"Ward (IPD)":ip.length+dis,"Stock":low.length+ex.length,"Distributors":D2.filter(x=>x.due>0).length};
 let body="";
 if(phTab==="Counter"){const tb=all("bills").filter(b=>b.kind==="pharmacy"&&b.date===t&&!(b.ind||[]).length&&!b.end).sort((a,b)=>a.no<b.no?1:-1);
  body=`<section class="sec"><h2>Prescriptions from OPD, ${rq.length}</h2><small>Consultations finished today and yesterday with medicines prescribed.</small>${rq.map(rxCard).join("")||"<div><small>No prescriptions waiting.</small></div>"}</section>
  <section class="sec"><h2>Counter sales today, ${tb.length} · ${inr(r2(tb.filter(b=>!b.void).reduce((s,b)=>s+net(b),0)))}</h2>${tb.map(bcard).join("")||"<small>No sales yet today.</small>"}</section>`}
 else if(phTab==="Ward (IPD)"){const id2=all("indents").filter(i=>i.st!=="pending"&&i.date>=addD(t,-2)).sort((x,y)=>x.at<y.at?1:-1);
  body=`<section class="sec"><h2>Ward indents waiting, ${ip.length}</h2>${ip.map(i=>indCard(i)).join("")||"<small>No indents waiting.</small>"}${id2.length?`<details class="pvm"><summary>Done in the last 2 days (${id2.length})</summary>${id2.map(i=>indCard(i)).join("")}</details>`:""}</section>
  <section class="sec"><h2>Patients' pharmacy accounts</h2><small>Admitted now and discharged in the last 60 days.</small>${acc.map(({a,c})=>`<div class="li"><span class="tok">${esc(a.bed||"")}</span><div>${ptBtn(a.pid)} <small>${esc(a.ip)} · ${a.out?"Discharged "+esc(fd(a.out)):esc(a.ward)}</small> ${a.out&&c.ub.length?`<span class="tag r">Bill before they leave</span>`:""}${phLine(a)}
   ${c.bl.length?`<details class="pvm"><summary>Bills (${c.bl.length})</summary>${c.bl.map(bcard).join("")}</details>`:""}</div><div class="row">${c.ub.length?btn("phEnd","Make discharge bill",a.id,a.out?"p":""):""}${a.out?"":btn("phSaleA","Sell to this patient",a.id)}</div></div>`).join("")||"<small>No ward pharmacy activity.</small>"}</section>`}
 else if(phTab==="Stock"&&phSub.Stock!=="Stock status")body=subBar("Stock")+({"Item master":()=>`<div class="row"><p class="s sp">One line per medicine. Schedule, HSN, GST, rack and reorder levels apply to all its batches.</p>${btn("phLevels","Fill missing reorder levels from sales")}</div>${tbl(["Medicine","Generic","Schedule","GST","Rack","Reorder / max","Stock",""],itemRows().map(o=>{const f=o.b[0];return `<tr><td><b>${esc(o.n)}</b></td><td>${esc(f.gen||"")}</td><td>${esc((f.sch||"").split(" ")[0])}</td><td>${gstP(f)}%</td><td>${esc(f.rack||"")}</td><td>${num(f.min)||"–"} / ${num(f.max)||"–"}</td><td>${o.q}</td><td>${btn("itemEd","Edit",o.n)}</td></tr>`}))}`,"Re-order & purchase plan":reorderView,"Expiry":expiryView,"Stock life":stockLife,"Schedule H1 & X":schView}[phSub.Stock]||(()=>""))();
 else if(phTab==="Stock")body=subBar("Stock")+stockStatus()+`${ex.length?`<div class="warn">Expired, take off the shelf: ${ex.map(x=>esc(x.name+" ("+(x.batch||"")+")")).join(", ")}</div>`:""}
  <div class="cols"><div><h2>Reorder, ${low.length}</h2>${low.map(b=>`<div class="li"><span class="tok">${b.q}</span><div>${esc(b.n)}<div class="s">Reorder below ${b.min}</div></div></div>`).join("")||"<small>Nothing is below its reorder level.</small>"}</div>
  <div><h2>Expiring in 90 days</h2>${st.filter(x=>num(x.qty)>0&&exp(x)!==null&&exp(x)>=0&&exp(x)<=90).sort((a,b)=>a.exp<b.exp?-1:1).map(x=>`<div class="li"><span class="tok">${exp(x)} d</span><div>${esc(x.name)}<div class="s">Batch ${esc(x.batch||"")}, ${num(x.qty)} left</div></div></div>`).join("")||"<small>None.</small>"}</div></div>
  <section class="sec"><div class="row"><h2 class="sp">Stock</h2>${btn("stk","Add opening stock")}${btn("phStkCsv","Download")}</div><input id="q" class="q" style="margin-top:8px" placeholder="Search medicine, generic or batch (search shows finished batches too)" aria-label="Search stock" value="${esc(qs)}"><div id="list"></div></section>`;
 else if(phTab==="Accounts")body=subBar("Accounts")+({"Receipts":()=>{const C=custDues();return `<p class="s">Customers and ward patients with pharmacy dues. Receive part or all; it is set against the oldest bill first.</p>${C.map(c=>`<div class="li"><span class="tok">${ageB(c.old)?"!":""}</span><div><b>${esc(c.name)}</b> · ${c.bills.length} bill${c.bills.length>1?"s":""} · oldest ${esc(fd(c.old))}</div><div class="row"><b>${inr(c.due)}</b>${btn("recv","Receive",c.k,"p")}</div></div>`).join("")||"<p>Nothing to receive.</p>"}`},"Payments & expenses":payExpView,"Cash & bank book":cashBook,"Ledger":ledgerView,"Outstanding":outstanding}[phSub.Accounts]||(()=>""))();
 else if(phTab==="Purchases"){const P2=all("purchases").filter(x=>!x.void&&(x.date>=addD(t,-60)||num(x.due)>0)).sort((a,b)=>(a.date+(a.upd||""))<(b.date+(b.upd||""))?1:-1);
  const CH=all("purchases").filter(x=>x.kind==="challan"&&!x.void);body=`<div class="row" style="margin:8px 0">${btn("purNew","New purchase invoice","","p")}${btn("chNew","Purchase challan")}${btn("expNew","Add expense")}</div>${CH.length?`<section class="sec"><h2>Challans waiting for the bill, ${CH.length}</h2>${CH.map(x=>`<div class="li"><span class="tok">CH</span><div><b>${esc(x.dname)}</b> · challan ${esc(x.inv)} · ${esc(fd(x.idate))} · about ${inr(x.net)}</div><div class="row">${btn("purV","View",x.id)}${btn("chInv","Convert to invoice",x.id,"p")}</div></div>`).join("")}</section>`:""}${P2.filter(x=>x.kind!=="challan"&&x.kind!=="exp").map(purRow).join("")||"<small>No purchases entered yet.</small>"}`}
 else if(phTab==="Distributors")body=`<div class="row" style="margin:8px 0">${btn("distNew","Add distributor","","p")}</div>${distTop()}${D2.map(({d,due})=>`<div class="li"><span class="tok">${purOf(d.id).filter(x=>x.kind!=="ret").length}</span><div><b>${esc(d.name)}</b> ${distRowExtra(d)}${due>0?`<span class="tag r">${inr(due)} due</span>`:due<0?`<span class="tag">${inr(-due)} credit</span>`:`<span class="tag">Nothing due</span>`}<div class="s">${[d.phone,d.rep,d.gstin&&"GSTIN "+d.gstin,d.days&&d.days+" days credit"].filter(Boolean).map(esc).join(" · ")}</div></div><div class="row">${btn("distStmt","Statement",d.id)}${btn("distInv","Invoices",d.id)}${due>0?btn("payD","Pay",d.id,"p"):""}${btn("retD","Return goods",d.id)}${btn("distEd","Edit",d.id)}</div></div>`).join("")||"<small>No distributors yet. Add the companies you buy from.</small>"}`;
 else body=subBar("Reports")+(phSub.Reports==="Expiry & dead stock"?phReports():({"Daily MIS":dailyMis,"Gross profit":grossProfit,"Sales book":salesBook,"Purchase book":purchaseBook,"Stock & sales":stockSales,"ABC analysis":abcView,"GST returns":gstReturns,"Schedule H1 register":h1Register,"Sales by doctor":byDoctor,"Ward issue summary":wardIssue}[phSub.Reports]||dailyMis)());
 return `<div class="row top"><h1 class="sp">Pharmacy</h1>${btn("sale","New sale","","p")}${btn("purNew","Purchase invoice","","o")}${btn("purPdf","Upload invoice PDF","","o")}</div>
 <div class="tabs">${PH_TABS.map(k=>`<button class="b" aria-pressed="${phTab===k}" data-a="phTab" data-id="${k}">${k}${cnt[k]?" · "+cnt[k]:""}</button>`).join("")}</div>${body}`}

/* ---- Pharmacy, part 2: item master, challans, expiry, accounts, ledgers, outstanding, purchase planning and reports ---- */
let phSub={Stock:"Stock status",Accounts:"Receipts",Reports:"Daily MIS"};
const SUBS={Stock:["Stock status","Schedule H1 & X","Item master","Re-order & purchase plan","Expiry","Stock life"],
 Accounts:["Receipts","Payments & expenses","Cash & bank book","Ledger","Outstanding"],
 Reports:["Daily MIS","Gross profit","Sales book","Purchase book","Stock & sales","ABC analysis","GST returns","Schedule H1 register","Sales by doctor","Ward issue summary","Expiry & dead stock"]};
const SCH=["","H","H1","X","NRx (OTC not allowed)"];
const subBar=t=>`<div class="tabs sub">${SUBS[t].map(k=>`<button class="b" aria-pressed="${phSub[t]===k}" data-a="phSub" data-id="${esc(t+"|"+k)}">${esc(k)}</button>`).join("")}</div>`;
const rangeBar=(extra="")=>{const t=today(),f=phF||t.slice(0,8)+"01",to=phT||t;return `<div class="row" style="align-items:end;gap:10px;margin:8px 0;flex-wrap:wrap"><label>From <input type="date" id="phf" value="${f}"></label><label>To <input type="date" id="pht" value="${to}"></label>${extra}</div>`};
const pRange=()=>{const t=today();return [phF||t.slice(0,8)+"01",phT||t]};
const tbl=(head,rows,foot)=>`<div class="tw"><table class="vt"><tr>${head.map(h=>`<th>${h}</th>`).join("")}</tr>${rows.join("")||`<tr><td colspan="${head.length}"><small>Nothing in this period.</small></td></tr>`}${foot||""}</table></div>`;
const phBills=(f,t)=>all("bills").filter(b=>b.kind==="pharmacy"&&!b.void&&b.date>=f&&b.date<=t);
const curQty=name=>all("stock").filter(s=>s.name.toLowerCase()===name.toLowerCase()&&(exp(s)??1)>=0).reduce((a,s)=>a+num(s.qty),0);
function soldMap(f,t){const m={};const add=(n,q,v,c)=>{const k=n.toLowerCase(),o=m[k]||(m[k]={n,q:0,v:0,c:0});o.q+=q;o.v+=v;o.c+=c};
 for(const b of phBills(f,t)){const L=lines(b),fac=L?net(b)/L:0;for(const i of b.items){const q=num(i.qty)-num(i.rq);if(q>0)add(i.name,q,q*num(i.rate)*fac,q*num(i.cost))}}
 for(const x of all("indents").filter(i=>(i.iss||[]).length&&!i.billed&&String(i.doneAt||"").slice(0,10)>=f&&String(i.doneAt||"").slice(0,10)<=t))for(const y of x.iss)add(y.name,num(y.qty),num(y.qty)*num(y.rate),num(y.qty)*num(y.cost));return m}
const csvQ=s=>{s=String(s??"");if(/^[=+@-]/.test(s)&&isNaN(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
const csvDL=(name,head,rows)=>save(name,"\ufeff"+head.join(",")+"\n"+rows.map(r=>r.map(csvQ).join(",")).join("\n"));
let CSVNOW=null;

/* ---- item master (by medicine name, applies to every batch) ---- */
function itemRows(){const by={};for(const s of all("stock")){const k=s.name.toLowerCase(),o=by[k]||(by[k]={n:s.name,b:[],q:0});o.b.push(s);if((exp(s)??1)>=0)o.q+=num(s.qty)}return Object.values(by).sort((a,b)=>a.n.localeCompare(b.n))}
function itemForm(name){const b=all("stock").filter(s=>s.name===name),f=b[0]||{};
 form({t:"Item · "+name,ok:"Save for all batches",v:{name,gen:f.gen||"",hsn:f.hsn||"3004",gst:String(gstP(f)),sch:f.sch||"",rack:f.rack||"",min:f.min||"",max:f.max||"",pack:f.pack||"",mfr:f.mfr||"",upp:f.upp||uppGuess(name,f.pack)},f:[
  {k:"name",l:"Medicine name",req:1,w:1},{k:"gen",l:"Generic name",list:GEN.map(g=>g.drug)},{k:"mfr",l:"Company / manufacturer"},{k:"pack",l:"Pack (e.g. 60 mL, strip of 10)"},{k:"upp",l:"Tablets per strip (for loose sale)",t:"num",hint:"Fill for tablets / capsules sold loose, e.g. 10. Leave empty for syrups, injections, etc."},
  {k:"sch",l:"Schedule",t:"select",o:SCH,hint:"H1 and X sales go into the Schedule H1 register and need a doctor's name."},{k:"hsn",l:"HSN code"},{k:"gst",l:"GST %",t:"select",o:["0","5","12","18"]},{k:"rack",l:"Rack / shelf"},
  {k:"min",l:"Reorder level (minimum stock)",t:"num"},{k:"max",l:"Order up to (maximum stock)",t:"num"},{t:"html",k:"i",h:`<small>${b.length} batch${b.length>1?"es":""}: ${b.map(x=>esc((x.batch||"–")+" ("+num(x.qty)+")")).join(", ")}</small>`}],
  save:async r=>{const nm=r.name.trim();if(nm!==name&&all("stock").some(s=>s.name.toLowerCase()===nm.toLowerCase()&&s.name!==name))return "Another item already has this name. Use the same spelling to merge on purpose only.";
   for(const x of b)await mut("stock",x.id,d=>{Object.assign(d,{name:nm,gen:r.gen||"",mfr:r.mfr||"",pack:r.pack||"",sch:r.sch||"",schOk:true,upp:num(r.upp)>1?num(r.upp):"",hsn:r.hsn||"3004",gst:num(r.gst),rack:r.rack||"",min:num(r.min),max:num(r.max)})});toast("Item saved")}})}
const schTag=s=>s?.sch?` <span class="tag ${/H1|X/.test(s.sch)?"r":"y"}">Sch ${esc(s.sch.split(" ")[0])}</span>`:"";

/* ---- purchase challan (goods received before the bill) ---- */
function challanForm(){const ds=all("dists").sort((a,b)=>a.name.localeCompare(b.name));if(!ds.length){toast("Add the distributor first.");return distForm()}
 mkDL("dl_stn",[...new Set(all("stock").map(s=>s.name))].sort());
 form({t:"Purchase challan (goods received, bill to follow)",ok:"Add to stock",cls:"phs wide",v:{idate:today()},f:[{k:"dist",l:"Distributor",t:"select",o:[["","— choose distributor —"],...ds.map(d=>[d.id,d.name])],req:1},{k:"inv",l:"Challan number",req:1},{k:"idate",l:"Challan date",t:"date"},
  {k:"items",t:"rows",l:"Medicines received",hint:"Stock goes up now. When the bill comes, open the challan and convert it to an invoice; the dues start then.",add:"Add line",d:[{gst:String(S.phGst??5)}],c:[{k:"name",l:"Medicine",w:3,m:6,dl:"dl_stn"},{k:"batch",l:"Batch",w:1.2,m:3},{k:"exp",l:"Exp MM/YY",w:1,m:3},{k:"qty",l:"Qty",n:1,w:.8,m:2},{k:"free",l:"Free",n:1,w:.8,m:2},{k:"rate",l:"Rate ₹",n:1,w:1,m:2},{k:"disc",l:"Disc %",n:1,w:.8,m:2},{k:"gst",l:"GST %",w:.8,m:2,o:["0","5","12","18"]},{k:"mrp",l:"MRP ₹",n:1,w:1,m:2}]}],
  save:async r=>{const it=(r.items||[]).filter(i=>String(i.name||"").trim());if(!it.length)return "Add the medicines received.";for(const i of it){if(!expOk(i.exp))return "Write the expiry of "+i.name+" as MM/YY.";if(!(num(i.mrp)>0))return "Enter the MRP for "+i.name+".";if(!String(i.batch||"").trim())return "Enter the batch for "+i.name+"."}
   const c=purCalc({items:it}),dn=D.dists[r.dist]?.name||"",items=[];
   for(const i of it){const q=num(i.qty),fr=num(i.free),g=num(i.gst),cost=r2(num(i.rate)*(1-num(i.disc)/100)*(1+g/100)*q/((q+fr)||1)),name=i.name.trim(),batch=String(i.batch).trim(),e=expOk(i.exp);
    const old=all("stock").find(s=>s.name.toLowerCase()===name.toLowerCase()&&String(s.batch||"").toLowerCase()===batch.toLowerCase());let sid;
    if(old){sid=old.id;await mut("stock",sid,s=>{s.qty=r2(num(s.qty)+q+fr);s.mrp=num(i.mrp);s.cost=cost;s.gst=g;s.exp=e;s.dist=r.dist;s.sup=dn})}
    else{sid=nid();const same=all("stock").find(s=>s.name.toLowerCase()===name.toLowerCase());await put("stock",{id:sid,name,batch,exp:e,qty:q+fr,mrp:num(i.mrp),cost,gst:g,hsn:same?.hsn||"3004",gen:same?.gen||"",sch:same?.sch||"",min:num(same?.min),max:num(same?.max),rack:same?.rack||"",dist:r.dist,sup:dn})}
    items.push({sid,name,batch,exp:e,qty:q,free:fr,rate:num(i.rate),disc:num(i.disc),gst:g,mrp:num(i.mrp),cost})}
   await put("purchases",{kind:"challan",dist:r.dist,dname:dn,inv:String(r.inv).trim(),idate:r.idate||today(),date:today(),items,tx:c.tx,g:c.g,ro:c.ro,net:c.net,pays:[],due:0,by:ME.name||op});toast("Challan saved, stock added")}})}
function challanToInv(x){form({t:"Convert challan "+x.inv+" to invoice",ok:"Convert",v:{inv:"",idate:today(),net:x.net},f:[{k:"inv",l:"Invoice number",req:1},{k:"idate",l:"Invoice date",t:"date"},{k:"net",l:"Invoice total ₹",t:"num",hint:"Change it if the bill differs from the challan value."}],
 save:async r=>{if(all("purchases").some(y=>y.kind==="pur"&&!y.void&&y.dist===x.dist&&String(y.inv).toLowerCase()===String(r.inv).trim().toLowerCase()))return "This invoice number is already entered for this distributor.";
  await mut("purchases",x.id,d=>{d.kind="pur";d.challan=d.inv;d.inv=String(r.inv).trim();d.idate=r.idate||today();d.net=num(r.net)||d.net;d.due=d.net;d.pays=[]});toast("Converted; due "+inr(num(r.net)||x.net))}})}

/* ---- expiry ---- */
function expiryView(){const st=all("stock").filter(s=>num(s.qty)>0&&exp(s)!==null&&exp(s)<=90).sort((a,b)=>(a.exp||"")<(b.exp||"")?-1:1),by={};
 for(const s of st){const k=s.dist||"_";(by[k]=by[k]||[]).push(s)}
 return `<p class="s">Expired and expiring within 90 days, grouped by the distributor they came from. Return to the distributor for credit, or write off.</p>${Object.entries(by).map(([k,l])=>{const d=D.dists[k];return `<section class="sec"><div class="row"><h2 class="sp">${esc(d?.name||"Distributor not recorded")}</h2>${d?btn("retD","Return to distributor",d.id,"p"):""}</div>${l.map(s=>`<div class="li"><span class="tok">${exp(s)<0?"EXP":exp(s)+" d"}</span><div><b>${esc(s.name)}</b> · ${esc(s.batch||"")} · exp ${esc(s.exp)} · ${num(s.qty)} left · ${inr(r2(num(s.qty)*num(s.cost)))} at cost</div><div class="row">${btn("phAdj","Write off",s.id)}</div></div>`).join("")}</section>`}).join("")||"<p>No expired or near-expiry stock.</p>"}`}

/* ---- stock status and stock life ---- */
function stockStatus(){const R=itemRows(),f=phStk||"in";const rows=R.filter(o=>f==="all"||(f==="in"?o.q>0:f==="zero"?o.q<=0:o.q>0&&o.b.some(s=>num(s.min)&&o.q<num(s.min))));
 const cv=R.reduce((a,o)=>a+o.b.reduce((x,s)=>x+((exp(s)??1)>=0?num(s.qty)*num(s.cost):0),0),0),mv=R.reduce((a,o)=>a+o.b.reduce((x,s)=>x+((exp(s)??1)>=0?num(s.qty)*num(s.mrp):0),0),0);
 CSVNOW=()=>csvDL("Teggi pharmacy stock status "+today()+".csv",["Medicine","Generic","Schedule","Batch","Expiry","Qty","Cost","MRP","Value at cost","Value at MRP","Rack","Distributor"],all("stock").filter(s=>num(s.qty)>0).sort((a,b)=>a.name.localeCompare(b.name)).map(s=>[s.name,s.gen,s.sch,s.batch,s.exp,num(s.qty),num(s.cost),num(s.mrp),r2(num(s.qty)*num(s.cost)),r2(num(s.qty)*num(s.mrp)),s.rack,s.sup]));
 return `<div class="kp"><div><b>${R.filter(o=>o.q>0).length}</b><span>Items in stock</span></div><div><b>${inr(r2(cv))}</b><span>Stock value at cost</span></div><div><b>${inr(r2(mv))}</b><span>At MRP</span></div><div><b>${R.filter(o=>o.q<=0).length}</b><span>Out of stock</span></div></div>
 <div class="row" style="margin:8px 0">${[["in","In stock"],["low","Below reorder"],["zero","Out of stock"],["all","All"]].map(([k,l])=>`<button class="b" aria-pressed="${f===k}" data-a="phStk" data-id="${k}">${l}</button>`).join("")}<span class="sp"></span>${btn("stk","Add opening stock")}${btn("phCsvNow","Download")}</div>
 ${tbl(["Medicine","Stock","Batches","Value (cost)","Rack"],rows.map(o=>`<tr><td><b>${esc(o.n)}</b>${schTag(o.b[0])}</td><td>${o.q}</td><td>${o.b.filter(s=>num(s.qty)>0).map(s=>esc((s.batch||"–")+" ("+num(s.qty)+", "+(s.exp||"?")+")")).join("<br>")||"–"}</td><td>${inr(r2(o.b.reduce((a,s)=>a+num(s.qty)*num(s.cost),0)))}</td><td>${esc(o.b[0].rack||"")}</td></tr>`))}
 <section class="sec"><h2>Batch search</h2><input id="q" class="q" placeholder="Search medicine, generic or batch" aria-label="Search stock" value="${esc(qs)}"><div id="list"></div></section>`}
let phStk="in";
function stockLife(){const t=today(),firstIn={},lastOut={};for(const x of all("purchases").filter(p=>p.kind!=="ret"&&!p.void))for(const i of x.items||[])if(i.sid&&(!firstIn[i.sid]||x.idate<firstIn[i.sid]))firstIn[i.sid]=x.idate||x.date;
 for(const b of all("bills").filter(b=>b.kind==="pharmacy"&&!b.void))for(const i of b.items)if(i.sid&&(!lastOut[i.sid]||b.date>lastOut[i.sid]))lastOut[i.sid]=b.date;
 for(const x of all("indents"))for(const y of x.iss||[]){const d=String(x.doneAt||"").slice(0,10);if(y.sid&&(!lastOut[y.sid]||d>lastOut[y.sid]))lastOut[y.sid]=d}
 const dd=(a,b)=>a&&b?Math.round((new Date(b)-new Date(a))/864e5):null,rows=all("stock").filter(s=>num(s.qty)>0).map(s=>({s,age:dd(firstIn[s.id]||s.created||null,t),idle:dd(lastOut[s.id]||firstIn[s.id]||null,t),ex:exp(s)})).sort((a,b)=>(b.idle??-1)-(a.idle??-1));
 return `<p class="s">How long each batch has been on the shelf, when it last moved, and days left to expiry. Batches idle for long and close to expiry are the ones to push or return.</p>${tbl(["Medicine · batch","Qty","Days in stock","Days since last sale/issue","Days to expiry","Value (cost)"],rows.map(o=>`<tr class="${(o.idle??0)>90?"fl":""}"><td>${esc(o.s.name)} · ${esc(o.s.batch||"")}</td><td>${num(o.s.qty)}</td><td>${o.age??"–"}</td><td>${o.idle??"–"}</td><td>${o.ex??"–"}</td><td>${inr(r2(num(o.s.qty)*num(o.s.cost)))}</td></tr>`))}`}

/* ---- re-order and purchase planning ---- */
function reorderRows(){const t=today(),m=soldMap(addD(t,-30),t);return itemRows().map(o=>{const s=m[o.n.toLowerCase()],per=s?s.q/30:0,mn=Math.max(...o.b.map(x=>num(x.min)),0),mx=Math.max(...o.b.map(x=>num(x.max)),0),target=Math.max(mx||0,Math.ceil(per*30),mn);const need=Math.max(0,Math.ceil(target-o.q));
 const last=[...o.b].sort((a,b)=>(a.upd||"")<(b.upd||"")?1:-1)[0];return {o,per,mn,mx,need,dist:last?.dist||"",low:(mn&&o.q<mn)||(per&&o.q<per*7)}}).filter(x=>x.need>0&&(x.low||x.o.q<=0))}
function reorderView(){const R=reorderRows(),by={};for(const x of R)(by[x.dist||"_"]=by[x.dist||"_"]||[]).push(x);
 return `<p class="s">Items below their reorder level, or with less than a week's stock at the last 30 days' rate. Suggested quantity fills up to the larger of 'order up to' or 30 days of use. Set levels in Item master.</p>
 ${Object.entries(by).map(([k,l])=>{const d=D.dists[k];return `<section class="sec"><div class="row"><h2 class="sp">${esc(d?.name||"Distributor not recorded")}</h2>${btn("poPrint","Print order",k)}${d?.phone?btn("poWa","WhatsApp order",k,"p"):""}</div>${tbl(["Medicine","In stock","Used / day (30 d)","Reorder level","Suggested order"],l.map(x=>`<tr><td>${esc(x.o.n)}</td><td>${x.o.q}</td><td>${fmtN(x.per)}</td><td>${x.mn||"–"}</td><td><b>${x.need}</b></td></tr>`))}</section>`}).join("")||"<p>Nothing needs reordering now.</p>"}`}
function poText(k){const d=D.dists[k],l=reorderRows().filter(x=>(x.dist||"_")===k);return {d,l,txt:`Order from ${S.phName||"Teggi Hospital Pharmacy"}${S.phGstin?" (GSTIN "+S.phGstin+")":""}, ${fd(today())}:\n`+l.map((x,i)=>`${i+1}. ${x.o.n} — ${x.need}`).join("\n")+`\nPlease confirm availability. Phone ${S.phPhone||""}`}}
function poPrint(k){const {d,l}=poText(k);printHtml("Purchase order",`<div class="pg ph">${phHDR()}<h2>Purchase order · ${esc(d?.name||"")}</h2><div class="s">${esc(S.phName||"")} ${S.phGstin?"· GSTIN "+esc(S.phGstin):""} · ${esc(fd(today()))}</div><table class="bt"><tr><th>#</th><th>Medicine</th><th class="r">Quantity</th></tr>${l.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.o.n)}</td><td class="r">${x.need}</td></tr>`).join("")}</table></div>`)}
function poWa(k){const {d,txt}=poText(k);const ph=String(d?.phone||"").replace(/\D/g,"").slice(-10);window.open("https://wa.me/91"+ph+"?text="+encodeURIComponent(txt),"_blank","noopener")}

/* ---- receipts (money from customers) ---- */
function custDues(){const m={};for(const b of all("bills").filter(b=>b.kind==="pharmacy"&&!b.void&&num(b.due)>0)){const k=b.pid||("w:"+b.id);const o=m[k]||(m[k]={k,pid:b.pid,name:b.pid?P(b.pid).name:(b.who||"Walk-in")+" (bill "+b.no+")",bills:[],due:0,old:b.date});o.bills.push(b);o.due=r2(o.due+num(b.due));if(b.date<o.old)o.old=b.date}return Object.values(m).sort((a,b)=>b.due-a.due)}
function recvForm(k){const c=custDues().find(x=>x.k===k);if(!c)return;form({t:"Receive from "+c.name,ok:"Save receipt",v:{amt:c.due},f:[{t:"html",k:"i",h:`<small>${c.bills.length} bill${c.bills.length>1?"s":""} due, ${inr(c.due)} in all. Set against the oldest bill first.</small>`},{k:"amt",l:"Amount ₹",t:"num",req:1},{k:"mode",l:"Paid by",t:"select",o:["Cash","UPI","Card","Bank transfer"]},{k:"prt",l:"Print receipt",t:"chk",d:true}],
 save:async r=>{let left=num(r.amt);if(!(left>0))return "Enter an amount.";if(left>c.due+0.5)return "Only "+inr(c.due)+" is due.";const done=[];
  for(const b of c.bills.sort((x,y)=>x.date<y.date?-1:1)){if(left<=0)break;const take=Math.min(left,num(b.due));await mut("bills",b.id,d=>{d.pays.push({amt:take,mode:r.mode,date:today(),note:"Receipt"});d.due=r2(num(d.due)-take)});done.push([b.no,take]);left=r2(left-take)}
  toast("Receipt saved, "+inr(num(r.amt)));if(r.prt)printHtml("Receipt",`<div class="pg ph">${phHDR()}<h2>Receipt · ${esc(fd(today()))}</h2><p>Received from <b>${esc(c.name)}</b> the sum of <b>${inr(num(r.amt))}</b> (Rupees ${esc(words(num(r.amt)))} only) by ${esc(r.mode)}, against:</p><table class="bt"><tr><th>Bill</th><th class="r">Amount</th></tr>${done.map(([n,a])=>`<tr><td>${esc(n)}</td><td class="r">${inr(a)}</td></tr>`).join("")}</table><div class="phf"><div></div><div class="sgn">${esc(ME.name||op||"")}</div></div></div>`,"A5")}})}

/* ---- payments and expenses ---- */
const EXPH=["Rent","Salary","Electricity","Phone / internet","Transport","Stationery","Repairs","Licence / fees","Bank charges","Other"];
function expForm(){form({t:"Pharmacy expense",ok:"Save",v:{date:today()},f:[{k:"head",l:"Head",t:"select",o:EXPH,req:1},{k:"amt",l:"Amount ₹",t:"num",req:1},{k:"mode",l:"Paid by",t:"select",o:["Cash","UPI","Bank transfer","Cheque","Card"]},{k:"date",l:"Date",t:"date"},{k:"note",l:"Note / paid to",w:1}],
 save:async r=>{if(!(num(r.amt)>0))return "Enter an amount.";await put("purchases",{kind:"exp",head:r.head,amt:num(r.amt),mode:r.mode,date:r.date||today(),idate:r.date||today(),note:r.note||"",items:[],by:ME.name||op});toast("Expense saved")}})}
function payExpView(){const [f,t]=pRange(),P2=[];for(const x of all("purchases").filter(x=>!x.void)){if(x.kind==="exp"&&x.date>=f&&x.date<=t)P2.push({d:x.date,to:x.head+(x.note?" · "+x.note:""),amt:num(x.amt),mode:x.mode,id:x.id,exp:1});else for(const p of x.pays||[])if(p.date>=f&&p.date<=t&&p.mode!=="Credit note")P2.push({d:p.date,to:(x.dname||"")+" · inv "+(x.inv||""),amt:num(p.amt),mode:p.mode})}
 P2.sort((a,b)=>a.d<b.d?1:-1);const tot=r2(P2.reduce((a,x)=>a+x.amt,0));
 return `${rangeBar(btn("expNew","Add expense","","p"))}<p class="s">Distributor payments are made from Distributors → Pay. All money paid out in the period:</p>${tbl(["Date","Paid to","Mode","Amount"],P2.map(x=>`<tr><td>${esc(fd(x.d))}</td><td>${esc(x.to)}${x.exp?` <span class="tag">Expense</span>`:""}</td><td>${esc(x.mode||"")}</td><td>${inr(x.amt)}</td></tr>`),`<tr><td colspan=3><b>Total</b></td><td><b>${inr(tot)}</b></td></tr>`)}`}

/* ---- cash and bank book ---- */
function cashBook(){const [f,t]=pRange(),E=[];const isCash=m=>/cash/i.test(m||"");
 for(const b of all("bills").filter(b=>b.kind==="pharmacy"&&!b.void))for(const p of b.pays||[])E.push({d:p.date,txt:(num(p.amt)<0?"Refund, bill ":"Sale / receipt, bill ")+b.no,inc:num(p.amt),mode:p.mode});
 for(const x of all("purchases").filter(x=>!x.void)){if(x.kind==="exp")E.push({d:x.date,txt:"Expense: "+x.head+(x.note?" · "+x.note:""),inc:-num(x.amt),mode:x.mode});else for(const p of x.pays||[])if(p.mode!=="Credit note")E.push({d:p.date,txt:"Paid "+(x.dname||"")+" · inv "+(x.inv||""),inc:-num(p.amt),mode:p.mode})}
 E.sort((a,b)=>a.d<b.d?-1:1);let c0=num(S.phCash0),b0=num(S.phBank0);for(const e of E.filter(e=>e.d<f)){if(isCash(e.mode))c0+=e.inc;else b0+=e.inc}
 const P=E.filter(e=>e.d>=f&&e.d<=t);let c=c0,bk=b0;const rows=P.map(e=>{if(isCash(e.mode))c+=e.inc;else bk+=e.inc;return `<tr><td>${esc(fd(e.d))}</td><td>${esc(e.txt)}</td><td>${esc(e.mode||"")}</td><td>${e.inc>0?inr(r2(e.inc)):""}</td><td>${e.inc<0?inr(r2(-e.inc)):""}</td><td>${inr(r2(c))}</td><td>${inr(r2(bk))}</td></tr>`});
 return `${rangeBar(isAdmin()?btn("phOpen","Opening balances"):"")}<div class="kp"><div><b>${inr(r2(c0))}</b><span>Cash at start</span></div><div><b>${inr(r2(c))}</b><span>Cash at end</span></div><div><b>${inr(r2(b0))}</b><span>Bank at start</span></div><div><b>${inr(r2(bk))}</b><span>Bank at end (UPI, card, transfer, cheque)</span></div></div>
 ${tbl(["Date","Particulars","Mode","In","Out","Cash balance","Bank balance"],rows)}<small>Built from pharmacy bills, receipts, distributor payments and expenses in the app (the last 4 months are loaded). Set opening balances once, as on the day you start.</small>`}
function openBal(){form({t:"Opening balances",ok:"Save",v:{c:S.phCash0||"",b:S.phBank0||""},f:[{k:"c",l:"Cash in hand ₹ (when you start using the app)",t:"num"},{k:"b",l:"Bank balance ₹",t:"num"}],save:async r=>{if(!isAdmin())return "Only the administrator can set this.";const nS={...S,phCash0:num(r.c),phBank0:num(r.b)};await db.doc("settings/main").set(nS);S=nS;toast("Saved")}})}

/* ---- ledger ---- */
let phLed="";
function ledgerView(){const opts=[...all("dists").map(d=>["d:"+d.id,"Distributor · "+d.name]),...[...new Set(all("bills").filter(b=>b.kind==="pharmacy"&&b.pid).map(b=>b.pid))].map(p=>["p:"+p,"Customer · "+P(p).name+" "+(P(p).uhid||"")]).sort((a,b)=>a[1].localeCompare(b[1]))];
 const sel=`<select id="phled" aria-label="Party" style="min-height:44px;max-width:100%"><option value="">Choose a party</option>${opts.map(([v,l])=>`<option value="${esc(v)}" ${v===phLed?"selected":""}>${esc(l)}</option>`).join("")}</select>`;
 if(!phLed)return `<div class="row" style="margin:8px 0">${sel}</div><p class="s">Every bill, payment and return with one party, with a running balance.</p>`;
 const E=[];let label="";if(phLed.startsWith("d:")){const id=phLed.slice(2);label="Payable to us by... balance we owe";for(const x of purOf(id)){if(x.kind==="pur")E.push({d:x.idate||x.date,txt:"Invoice "+x.inv,cr:num(x.net),dr:0});if(x.kind==="ret")E.push({d:x.date,txt:"Goods returned"+(x.cn?" · CN "+x.cn:""),dr:num(x.amt),cr:0});if(x.kind==="challan")E.push({d:x.idate||x.date,txt:"Challan "+x.inv+" (no bill yet, "+inr(x.net)+")",dr:0,cr:0});for(const p of x.pays||[])if(p.mode!=="Credit note")E.push({d:p.date,txt:"Paid by "+p.mode+(p.ref?" · "+p.ref:""),dr:num(p.amt),cr:0})}}
 else{const pid=phLed.slice(2);for(const b of all("bills").filter(b=>b.kind==="pharmacy"&&b.pid===pid&&!b.void)){E.push({d:b.date,txt:"Bill "+b.no,dr:net(b)+(b.rets||[]).reduce((a,r)=>a+num(r.amt),0),cr:0});for(const r of b.rets||[])E.push({d:r.date,txt:"Return on bill "+b.no,dr:0,cr:num(r.amt)});for(const p of b.pays||[])E.push(num(p.amt)<0?{d:p.date,txt:"Refund, bill "+b.no,dr:-num(p.amt),cr:0}:{d:p.date,txt:"Received by "+p.mode,dr:0,cr:num(p.amt)})}}
 E.sort((a,b)=>a.d<b.d?-1:1);let bal=0;const isD=phLed.startsWith("d:"),rows=E.map(e=>{bal+=isD?e.cr-e.dr:e.dr-e.cr;return `<tr><td>${esc(fd(e.d))}</td><td>${esc(e.txt)}</td><td>${e.dr?inr(r2(e.dr)):""}</td><td>${e.cr?inr(r2(e.cr)):""}</td><td>${inr(r2(bal))}</td></tr>`});
 return `<div class="row" style="margin:8px 0">${sel}</div>${tbl(["Date","Particulars","Debit","Credit",isD?"We owe":"They owe"],rows)}`}
document.addEventListener("change",e=>{if(e.target.id==="phled"){phLed=e.target.value;render()}});

/* ---- outstanding with ageing ---- */
function ageB(d){const n=Math.round((new Date(today())-new Date(d))/864e5);return n<=30?0:n<=60?1:n<=90?2:3}
function outstanding(){const rec=custDues().map(c=>{const a=[0,0,0,0];c.bills.forEach(b=>a[ageB(b.date)]+=num(b.due));return {...c,a}}),pay=all("dists").map(d=>{const a=[0,0,0,0];purOf(d.id).filter(x=>x.kind==="pur"&&num(x.due)>0).forEach(x=>a[ageB(x.idate||x.date)]+=num(x.due));return {d,a,due:distDue(d.id)}}).filter(x=>x.due>0);
 const H=["Party","0–30 days","31–60","61–90","Over 90","Total"],cell=a=>a.map(v=>`<td>${v?inr(r2(v)):""}</td>`).join("");
 return `<section class="sec"><h2>To receive (customers), ${inr(r2(rec.reduce((s,c)=>s+c.due,0)))}</h2>${tbl(H,rec.map(c=>`<tr><td>${esc(c.name)}</td>${cell(c.a)}<td><b>${inr(c.due)}</b></td></tr>`))}</section>
 <section class="sec"><h2>To pay (distributors), ${inr(r2(pay.reduce((s,x)=>s+x.due,0)))}</h2>${tbl(H,pay.map(x=>`<tr><td>${esc(x.d.name)}${x.d.days?` <small>(${x.d.days} days credit)</small>`:""}</td>${cell(x.a)}<td><b>${inr(x.due)}</b></td></tr>`))}</section>`}

/* ---- reports ---- */
function dailyMis(){const d=phT||today(),B=phBills(d,d),N=phNums(d,d),m=soldMap(d,d),top=Object.values(m).sort((a,b)=>b.v-a.v).slice(0,10);
 const pur=all("purchases").filter(x=>x.kind==="pur"&&!x.void&&(x.idate||x.date)===d),paidOut=all("purchases").filter(x=>!x.void).reduce((a,x)=>a+(x.kind==="exp"?(x.date===d?num(x.amt):0):(x.pays||[]).filter(p=>p.date===d&&p.mode!=="Credit note").reduce((s,p)=>s+num(p.amt),0)),0);
 const iss=all("indents").filter(i=>String(i.doneAt||"").slice(0,10)===d&&(i.iss||[]).length);
 return `<div class="row" style="align-items:end;gap:10px;margin:8px 0"><label>Day <input type="date" id="pht" value="${d}"></label></div>
 <div class="kp"><div><b>${inr(N.sales)}</b><span>Sales, ${B.length} bills</span></div><div><b>${inr(N.profit)}</b><span>Gross profit</span></div><div><b>${inr(r2(Object.values(N.M).reduce((a,v)=>a+v,0)))}</b><span>Collected: ${Object.entries(N.M).map(([k,v])=>esc(k)+" "+inr(v)).join(", ")||"–"}</span></div><div><b>${inr(r2(paidOut))}</b><span>Paid out</span></div></div>
 <div class="kp"><div><b>${inr(r2(pur.reduce((a,x)=>a+num(x.net),0)))}</b><span>Purchases, ${pur.length} invoices</span></div><div><b>${iss.length}</b><span>Ward indents issued</span></div><div><b>${inr(N.ret)}</b><span>Returns</span></div><div><b>${inr(r2(custDues().reduce((a,c)=>a+c.due,0)))}</b><span>Total to receive</span></div></div>
 <section class="sec"><h2>Top items today</h2>${tbl(["Medicine","Qty","Sales","Profit"],top.map(x=>`<tr><td>${esc(x.n)}</td><td>${fmtN(x.q)}</td><td>${inr(r2(x.v))}</td><td>${inr(r2(x.v-x.c))}</td></tr>`))}</section>`}
function grossProfit(){const [f,t]=pRange(),B=phBills(f,t).sort((a,b)=>a.no<b.no?-1:1);let S1=0,C1=0;const rows=B.map(b=>{const L=lines(b),fac=L?net(b)/L:0;let c=0,miss=0;for(const i of b.items){const q=num(i.qty)-num(i.rq);if(num(i.cost))c+=q*num(i.cost);else miss++}const s=net(b);S1+=s;C1+=c;return `<tr><td>${esc(fd(b.date))}</td><td>${esc(b.no)}</td><td>${esc(b.pid?P(b.pid).name:b.who||"Walk-in")}</td><td>${inr(s)}</td><td>${inr(r2(c))}${miss?" *":""}</td><td>${inr(r2(s-c))}</td><td>${s?Math.round((s-c)/s*100)+"%":""}</td></tr>`});
 return `${rangeBar()}${tbl(["Date","Bill","Patient","Sale","Cost","Profit","Margin"],rows,`<tr><td colspan=3><b>Total</b></td><td><b>${inr(r2(S1))}</b></td><td><b>${inr(r2(C1))}</b></td><td><b>${inr(r2(S1-C1))}</b></td><td><b>${S1?Math.round((S1-C1)/S1*100)+"%":""}</b></td></tr>`)}<small>* some lines have no cost price recorded.</small>`}
function salesBook(){const [f,t]=pRange(),B=phBills(f,t).sort((a,b)=>a.no<b.no?-1:1);CSVNOW=()=>csvDL("Pharmacy sales book "+f+" to "+t+".csv",["Date","Bill","Patient","Doctor","Gross","Discount","Returns","Net","Paid","Due"],B.map(b=>[b.date,b.no,b.pid?P(b.pid).name:b.who||"Walk-in",b.doc||"",b.items.reduce((a,i)=>a+num(i.qty)*num(i.rate),0),num(b.disc),(b.rets||[]).reduce((a,r)=>a+num(r.amt),0),net(b),paid(b),num(b.due)]));
 const T=B.reduce((a,b)=>[a[0]+net(b),a[1]+paid(b),a[2]+num(b.due)],[0,0,0]);
 return `${rangeBar(btn("phCsvNow","Download"))}${tbl(["Date","Bill","Patient","Doctor","Net","Paid","Due"],B.map(b=>`<tr><td>${esc(fd(b.date))}</td><td>${esc(b.no)}</td><td>${esc(b.pid?P(b.pid).name:b.who||"Walk-in")}</td><td>${esc(b.doc||"")}</td><td>${inr(net(b))}</td><td>${inr(paid(b))}</td><td>${b.due>0?inr(b.due):""}</td></tr>`),`<tr><td colspan=4><b>Total, ${B.length} bills</b></td><td><b>${inr(r2(T[0]))}</b></td><td><b>${inr(r2(T[1]))}</b></td><td><b>${inr(r2(T[2]))}</b></td></tr>`)}`}
function purchaseBook(){const [f,t]=pRange(),X=all("purchases").filter(x=>["pur","challan","ret"].includes(x.kind)&&!x.void&&(x.idate||x.date)>=f&&(x.idate||x.date)<=t).sort((a,b)=>(a.idate||a.date)<(b.idate||b.date)?-1:1);
 CSVNOW=()=>csvDL("Pharmacy purchase book "+f+" to "+t+".csv",["Date","Type","Distributor","GSTIN","Invoice / challan","Taxable","GST","Total","Due"],X.map(x=>[x.idate||x.date,x.kind==="ret"?"Return":x.kind==="challan"?"Challan":"Invoice",x.dname,D.dists[x.dist]?.gstin||"",x.inv||x.cn||"",x.tx||"",x.g||"",x.kind==="ret"?-num(x.amt):num(x.net),num(x.due)]));
 return `${rangeBar(btn("phCsvNow","Download"))}${tbl(["Date","Type","Distributor","Invoice","Taxable","GST","Total","Due",""],X.map(x=>`<tr><td>${esc(fd(x.idate||x.date))}</td><td>${x.kind==="ret"?"Return":x.kind==="challan"?"Challan":"Invoice"}</td><td>${esc(x.dname||"")}</td><td>${esc(x.inv||x.cn||"")}</td><td>${x.tx!=null?inr(x.tx):""}</td><td>${x.g!=null?inr(x.g):""}</td><td>${x.kind==="ret"?"− "+inr(x.amt):inr(x.net)}</td><td>${num(x.due)?inr(x.due):""}</td><td>${btn("purV","View",x.id)}${x.kind==="challan"?btn("chInv","To invoice",x.id,"p"):""}</td></tr>`))}`}
function stockSales(){const [f,t]=pRange(),m=soldMap(f,t),pin={},rin={};for(const x of all("purchases").filter(x=>!x.void&&(x.idate||x.date)>=f&&(x.idate||x.date)<=t))for(const i of x.items||[]){const k=i.name.toLowerCase();if(x.kind==="ret")rin[k]=(rin[k]||0)+num(i.qty);else if(x.kind!=="exp")pin[k]=(pin[k]||0)+num(i.qty)+num(i.free)}
 const names=[...new Set([...itemRows().map(o=>o.n.toLowerCase()),...Object.keys(m)])],rows=names.map(k=>{const o=itemRows().find(x=>x.n.toLowerCase()===k);return {n:o?.n||m[k].n,p:pin[k]||0,s:m[k]?.q||0,v:m[k]?.v||0,r:rin[k]||0,c:o?.q||0}}).filter(x=>x.p||x.s||x.c).sort((a,b)=>b.v-a.v);
 CSVNOW=()=>csvDL("Pharmacy stock and sales "+f+" to "+t+".csv",["Medicine","Received","Sold / issued","Sales value","Returned to distributor","Stock now"],rows.map(x=>[x.n,x.p,x.s,r2(x.v),x.r,x.c]));
 return `${rangeBar(btn("phCsvNow","Download"))}${tbl(["Medicine","Received","Sold / issued","Sales value","Returned","Stock now"],rows.map(x=>`<tr><td>${esc(x.n)}</td><td>${x.p||""}</td><td>${fmtN(x.s)||""}</td><td>${x.v?inr(r2(x.v)):""}</td><td>${x.r||""}</td><td>${x.c}</td></tr>`))}`}
function abcView(){const [f,t]=pRange(),rows=Object.values(soldMap(f,t)).sort((a,b)=>b.v-a.v),tot=rows.reduce((a,x)=>a+x.v,0);let cum=0;const out=rows.map(x=>{cum+=x.v;const p=tot?cum/tot*100:0;return {...x,cls:p<=70?"A":p<=90?"B":"C",p}});const cnt=k=>out.filter(x=>x.cls===k).length;
 return `${rangeBar()}<div class="kp"><div><b>${cnt("A")}</b><span>A items: 70% of sales value, watch stock closely</span></div><div><b>${cnt("B")}</b><span>B items: next 20%</span></div><div><b>${cnt("C")}</b><span>C items: last 10%, keep small stock</span></div></div>${tbl(["Class","Medicine","Qty","Sales value","Cumulative %"],out.map(x=>`<tr><td><b>${x.cls}</b></td><td>${esc(x.n)}</td><td>${fmtN(x.q)}</td><td>${inr(r2(x.v))}</td><td>${Math.round(x.p)}%</td></tr>`))}`}
function gstReturns(){const [f,t]=pRange(),B=phBills(f,t),G={},H={};for(const b of B){const L=lines(b),fac=L?net(b)/L:0;for(const i of b.items){const q=num(i.qty)-num(i.rq);if(q<=0)continue;const amt=q*num(i.rate)*fac,g=num(i.gst),tx=amt*100/(100+g);const o=G[g]||(G[g]={t:0,g:0});o.t+=tx;o.g+=amt-tx;const hk=(i.hsn||"3004")+"|"+g,h=H[hk]||(H[hk]={hsn:i.hsn||"3004",g,q:0,t:0,x:0});h.q+=q;h.t+=tx;h.x+=amt-tx}}
 const PI=all("purchases").filter(x=>x.kind==="pur"&&!x.void&&(x.idate||x.date)>=f&&(x.idate||x.date)<=t);
 CSVNOW=()=>csvDL("GSTR-1 HSN summary "+f+" to "+t+".csv",["HSN","GST %","Total quantity","Taxable value","CGST","SGST","Total tax"],Object.values(H).map(h=>[h.hsn,h.g,fmtN(h.q),r2(h.t),r2(h.x/2),r2(h.x/2),r2(h.x)]));
 const gt=Object.values(G).reduce((a,o)=>a+o.g,0),it=PI.reduce((a,x)=>a+num(x.g),0);
 return `${rangeBar(btn("gstPack","GST file for CA (Excel)","","p")+btn("phCsvNow","Download HSN summary")+btn("phCsvItc","Download purchase register (ITC)"))}
 <div class="kp"><div><b>${inr(r2(gt))}</b><span>Output GST on sales</span></div><div><b>${inr(r2(it))}</b><span>Input GST on purchases</span></div><div><b>${inr(r2(Math.abs(gt-it)))}</b><span>${gt-it>=0?"Net GST payable":"Input credit carried forward"}</span></div></div>
 <section class="sec"><h2>GSTR-1: B2C sales by rate (Karnataka, intra-state)</h2>${tbl(["GST %","Taxable","CGST","SGST","Total tax"],Object.entries(G).sort((a,b)=>+a[0]-+b[0]).map(([g,o])=>`<tr><td>${g}%</td><td>${inr(r2(o.t))}</td><td>${inr(r2(o.g/2))}</td><td>${inr(r2(o.g/2))}</td><td>${inr(r2(o.g))}</td></tr>`))}</section>
 <section class="sec"><h2>GSTR-1: HSN summary</h2>${tbl(["HSN","GST %","Qty","Taxable","Tax"],Object.values(H).map(h=>`<tr><td>${esc(h.hsn)}</td><td>${h.g}%</td><td>${fmtN(h.q)}</td><td>${inr(r2(h.t))}</td><td>${inr(r2(h.x))}</td></tr>`))}</section>
 <section class="sec"><h2>Purchases for input tax credit (check against GSTR-2B)</h2>${tbl(["Date","Supplier","GSTIN","Invoice","Taxable","GST"],PI.map(x=>`<tr><td>${esc(fd(x.idate||x.date))}</td><td>${esc(x.dname||"")}</td><td>${esc(D.dists[x.dist]?.gstin||"–")}</td><td>${esc(x.inv)}</td><td>${inr(x.tx)}</td><td>${inr(x.g)}</td></tr>`))}</section><small>For your accountant to check before filing. Sales here are all B2C; returns to distributors are not taken off input GST.</small>`}
function itcCsv(){const [f,t]=pRange();return csvDL("Purchase register ITC "+f+" to "+t+".csv",["Invoice date","Supplier","GSTIN","Invoice no","Taxable","IGST","CGST","SGST","Total tax","Invoice total"],all("purchases").filter(x=>x.kind==="pur"&&!x.void&&(x.idate||x.date)>=f&&(x.idate||x.date)<=t).map(x=>{const gs=D.dists[x.dist]?.gstin||"",io=gs&&gs.slice(0,2)!==String(S.phGstin||"29").slice(0,2);return [x.idate||x.date,x.dname,gs,x.inv,x.tx,io?x.g:0,io?0:r2(num(x.g)/2),io?0:r2(num(x.g)/2),x.g,x.net]}))}
function h1Register(){const [f,t]=pRange(),R=[];for(const b of phBills(f,t))for(const i of b.items){const sc=i.sch||D.stock[i.sid]?.sch||"";if(!/^(H1|X)/.test(sc))continue;const p=b.pid?P(b.pid):null;R.push({b,i,sc,p})}
 CSVNOW=()=>csvDL("Schedule H1 register "+f+" to "+t+".csv",["Date","Bill","Patient","Address","Doctor","Medicine","Schedule","Batch","Qty"],R.map(x=>[x.b.date,x.b.no,x.p?x.p.name:x.b.who,x.p?[x.p.house,x.p.place].filter(Boolean).join(", "):x.b.addr||"",x.b.doc,x.i.name,x.sc,x.i.batch,num(x.i.qty)-num(x.i.rq)]));
 return `${rangeBar(btn("phCsvNow","Download")+btn("h1Print","Print register"))}<p class="s">Every sale of Schedule H1 and X medicines (set the schedule in Item master). Keep for 3 years.</p>${tbl(["Date","Bill","Patient · address","Doctor","Medicine","Batch","Qty"],R.map(x=>`<tr><td>${esc(fd(x.b.date))}</td><td>${esc(x.b.no)}</td><td>${esc(x.p?x.p.name:x.b.who||"")}<br><small>${esc(x.p?[x.p.house,x.p.place].filter(Boolean).join(", "):x.b.addr||"")}</small></td><td>${esc(x.b.doc||"")}</td><td>${esc(x.i.name)} <small>(${esc(x.sc.split(" ")[0])})</small></td><td>${esc(x.i.batch||"")}</td><td>${num(x.i.qty)-num(x.i.rq)}</td></tr>`))}`}
function h1Print(){const el=document.querySelector("#main .tw");printHtml("Schedule H1 register",`<div class="pg ph">${phHDR()}<h2>Schedule H1 register · ${esc(fd(pRange()[0]))} to ${esc(fd(pRange()[1]))}</h2>${el?el.innerHTML:""}<div class="phf"><div></div><div class="sgn">${esc(S.phPharm||"Registered pharmacist")}</div></div></div>`)}
function byDoctor(){const [f,t]=pRange(),m={};for(const b of phBills(f,t)){const k=b.doc||"Not recorded",o=m[k]||(m[k]={n:0,v:0});o.n++;o.v+=net(b)}
 return `${rangeBar()}${tbl(["Prescribed by","Bills","Sales"],Object.entries(m).sort((a,b)=>b[1].v-a[1].v).map(([k,o])=>`<tr><td>${esc(k)}</td><td>${o.n}</td><td>${inr(r2(o.v))}</td></tr>`))}`}
function wardIssue(){const [f,t]=pRange(),I=all("indents").filter(i=>(i.iss||[]).length&&String(i.doneAt||"").slice(0,10)>=f&&String(i.doneAt||"").slice(0,10)<=t),m={};
 for(const i of I){const a=D.admissions[i.aid]||{},k=i.aid,o=m[k]||(m[k]={p:i.pid,ip:a.ip||i.ip,ward:a.ward||i.ward,n:0,v:0,ub:0});o.n++;const v=i.iss.reduce((s,y)=>s+num(y.qty)*num(y.rate),0);o.v+=v;if(!i.billed)o.ub+=v}
 return `${rangeBar()}<p class="s">Medicines issued to ward patients, by stay.</p>${tbl(["Patient","IP","Ward","Indents","Value","Not yet billed"],Object.values(m).map(o=>`<tr><td>${esc(P(o.p).name)}</td><td>${esc(o.ip||"")}</td><td>${esc(o.ward||"")}</td><td>${o.n}</td><td>${inr(r2(o.v))}</td><td>${o.ub?`<b>${inr(r2(o.ub))}</b>`:""}</td></tr>`))}`}

/* Age- and sex-wise reference ranges (Harriet Lane Handbook 22nd ed., chapters 14 and 28). Blood urea = BUN × 2.14. Each lab can edit these in Lab → Test master. */
const RS_=(from,to,sex,lo,hi,clo,chi)=>R_(from,to,lo,hi,clo,chi,sex);
const TMX=[
 {n:"CBC",cat:"Haematology",sample:"Blood (EDTA, purple)",note:"Ranges by age. Platelets 1.5–3.5 lakh above 6 months as per Harriet Lane; many labs use up to 4.5.",params:[
  P_("Haemoglobin","g/dL",[R_("0d","4d",14.5,22.5,10),R_("4d","1m",13.4,20,9),R_("1m","2m",10.7,17,7),R_("2m","6m",9.4,14,7),R_("6m","2y",10.5,13.5,7),R_("2y","6y",11.5,14.5,7),R_("6y","12y",11.5,15.5,7),RS_("12y","18y","M",13,16,7),RS_("12y","18y","F",12,16,7),RS_("18y","120y","M",13.5,17.5,7),RS_("18y","120y","F",12,16,7)]),
  P_("PCV / Haematocrit","%",[R_("0d","4d",45,67),R_("4d","1m",41,65),R_("1m","2m",33,55),R_("2m","6m",28,42),R_("6m","2y",33,39),R_("2y","6y",34,40),R_("6y","12y",35,45),RS_("12y","18y","M",36,49),RS_("12y","18y","F",37,46),RS_("18y","120y","M",41,53),RS_("18y","120y","F",36,46)]),
  P_("MCV","fL",[R_("0d","4d",95,121),R_("4d","1m",88,123),R_("1m","2m",91,112),R_("2m","6m",84,106),R_("6m","2y",70,86),R_("2y","6y",75,87),R_("6y","12y",77,95),R_("12y","18y",78,98),R_("18y","120y",80,100)]),
  P_("MCHC","g/dL",[R_("0d","1m",29,37),R_("1m","6m",28.1,36),R_("6m","120y",31,37)]),
  P_("Reticulocyte count","%",[R_("0d","4d",1.8,4.6),R_("1m","2m",0.1,1.7),R_("6m","2y",0.7,2.3),R_("2y","18y",0.5,1),R_("18y","120y",0.8,2.5)]),
  P_("Total leucocyte count","/cumm",[R_("0d","12h",9000,30000),R_("0d","2d",9400,34000),R_("2d","8d",5000,21000),R_("8d","1m",5000,20000),R_("1m","6m",5000,19500),R_("6m","2y",6000,17500),R_("2y","4y",6000,17000),R_("4y","6y",5500,15500),R_("6y","8y",5000,14500),R_("8y","16y",4500,13500),R_("16y","21y",4500,13000),R_("21y","120y",4500,11000)]),
  P_("Absolute neutrophil count","/cumm",[R_("0d","2d",5000,21000,1000),R_("2d","8d",1500,10000,1000),R_("8d","1m",1000,9500,500),R_("1m","1y",1000,8500,500),R_("1y","6y",1500,8500,500),R_("6y","16y",1500,8000,500),R_("16y","120y",1800,7700,500)]),
  P_("Absolute lymphocyte count","/cumm",[R_("0d","2d",2000,11500),R_("2d","1m",2000,17000),R_("1m","6m",2500,16500),R_("6m","2y",4000,13500),R_("2y","4y",3000,9500),R_("4y","6y",2000,8000),R_("6y","8y",1500,7000),R_("8y","16y",1500,6800),R_("16y","120y",1000,5200)]),
  P_("Neutrophils","%"),P_("Lymphocytes","%"),P_("Monocytes","%"),P_("Eosinophils","%"),P_("Band forms","%"),
  P_("Platelet count","lakh/cumm",[R_("0d","6m",1.5,4.5,0.5),R_("6m","120y",1.5,3.5,0.5)]),P_("Peripheral smear","")]},
 {n:"Liver function test",cat:"Biochemistry",sample:"Blood (plain, red)",params:[
  P_("Total bilirubin","mg/dL",[R_("0d","15d",0.19,16.6),R_("15d","1y",0.05,0.68),R_("1y","9y",0.05,0.4),R_("9y","12y",0.05,0.55),R_("12y","15y",0.1,0.7),R_("15y","120y",0.1,0.84)]),
  P_("Direct bilirubin","mg/dL",[R_("0d","15d",0.33,0.71),R_("15d","1y",0.05,0.3),R_("1y","9y",0.05,0.2),R_("9y","13y",0.05,0.29),RS_("13y","120y","F",0.1,0.39),RS_("13y","120y","M",0.11,0.42)]),
  P_("SGOT (AST)","U/L",[R_("0d","15d",32,162),R_("15d","1y",20,67),R_("1y","7y",21,44),R_("7y","12y",18,36),RS_("12y","120y","M",14,35),RS_("12y","120y","F",13,26)]),
  P_("SGPT (ALT)","U/L",[R_("0d","1y",5,33),R_("1y","13y",9,25),RS_("13y","120y","M",9,24),RS_("13y","120y","F",8,22)]),
  P_("Alkaline phosphatase","U/L",[R_("0d","15d",90,273),R_("15d","1y",134,518),R_("1y","10y",156,369),R_("10y","13y",141,460),RS_("13y","15y","M",127,517),RS_("13y","15y","F",62,280),RS_("15y","17y","M",89,365),RS_("15y","17y","F",54,128),RS_("17y","120y","M",59,164),RS_("17y","120y","F",48,95)]),
  P_("GGT","U/L",[R_("0d","15d",23,219),R_("15d","1y",8,127),R_("1y","11y",6,16),R_("11y","120y",7,21)]),
  P_("Total protein","g/dL",[R_("0d","15d",5.3,8.3),R_("15d","1y",4.4,7.1),R_("1y","6y",6.1,7.5),R_("6y","9y",6.4,7.7),R_("9y","120y",6.5,8.1)]),
  P_("Albumin","g/dL",[R_("0d","15d",3.3,4.5),R_("15d","1y",2.8,4.7),R_("1y","8y",3.8,4.7),R_("8y","15y",4.1,4.8),RS_("15y","120y","M",4.1,5.1),RS_("15y","120y","F",4,4.9)])]},
 {n:"Serum bilirubin",cat:"Biochemistry",sample:"Blood (plain, red)",note:"Plot newborn total bilirubin on the hour-specific nomogram; the age range here is not a treatment threshold.",params:[
  P_("Total bilirubin","mg/dL",[R_("0d","15d",0.19,16.6),R_("15d","1y",0.05,0.68),R_("1y","9y",0.05,0.4),R_("9y","12y",0.05,0.55),R_("12y","15y",0.1,0.7),R_("15y","120y",0.1,0.84)]),
  P_("Direct bilirubin","mg/dL",[R_("0d","15d",0.33,0.71),R_("15d","1y",0.05,0.3),R_("1y","9y",0.05,0.2),R_("9y","13y",0.05,0.29),R_("13y","120y",0.1,0.42)]),P_("Indirect bilirubin","mg/dL")]},
 {n:"Renal function test",cat:"Biochemistry",sample:"Blood (plain, red)",note:"Blood urea is BUN × 2.14.",params:[
  P_("Blood urea","mg/dL",[R_("0d","15d",6,49),R_("15d","1y",7,36),R_("1y","10y",19,47),RS_("10y","120y","M",16,45),RS_("10y","120y","F",16,41)]),
  P_("BUN","mg/dL",[R_("0d","15d",2.8,23),R_("15d","1y",3.4,16.8),R_("1y","10y",9,22.1),RS_("10y","120y","M",7.3,21),RS_("10y","120y","F",7.3,19)]),
  P_("Serum creatinine","mg/dL",[R_("0d","15d",0.32,0.92),R_("15d","2y",0.1,0.36),R_("2y","5y",0.2,0.43),R_("5y","12y",0.31,0.61),R_("12y","15y",0.45,0.81),RS_("15y","120y","M",0.62,1.08),RS_("15y","120y","F",0.49,0.84)]),
  P_("Uric acid","mg/dL",[R_("0d","15d",2.8,12.7),R_("15d","1y",1.6,6.3),R_("1y","12y",1.8,4.9),RS_("12y","120y","M",2.6,7.6),RS_("12y","120y","F",2.6,5.9)])]},
 {n:"Serum electrolytes",cat:"Biochemistry",sample:"Blood (plain, red)",params:[
  P_("Sodium","mmol/L",[R_("0d","3y",135,145,125,155),R_("3y","6y",135,142,125,155),R_("6y","16y",136,143,125,155),RS_("16y","120y","M",137,143,125,155),RS_("16y","120y","F",137,142,125,155)]),
  P_("Potassium","mmol/L",[R_("0d","1m",3.7,5.9,2.5,7),R_("1m","1y",4.1,5.3,2.5,6.5),R_("1y","18y",3.4,4.7,2.5,6.5),R_("18y","120y",3.5,5.1,2.5,6.5)]),
  P_("Chloride","mmol/L",[R_("0d","3y",98,107),R_("3y","6y",100,107),R_("6y","12y",101,107),RS_("12y","120y","M",101,106),RS_("12y","120y","F",100,107)]),
  P_("Bicarbonate","mmol/L",[R_("0d","15d",5,20),R_("15d","1y",10,24),R_("1y","5y",14,24),R_("5y","15y",17,26),RS_("15y","120y","M",18,28),RS_("15y","120y","F",17,26)])]},
 {n:"Serum calcium",cat:"Biochemistry",sample:"Blood (plain, red)",params:[P_("Total calcium","mg/dL",[R_("0d","1y",8.5,11,7,13),R_("1y","120y",9.2,10.5,7,13)])]},
 {n:"Ionised calcium",cat:"Biochemistry",sample:"Blood gas syringe",params:[P_("Ionised calcium","mmol/L",[R_("0d","1m",1,1.5,0.8),R_("1m","6m",0.95,1.5,0.8),R_("1y","120y",1.22,1.37,0.8)])]},
 {n:"Serum magnesium",cat:"Biochemistry",sample:"Blood (plain, red)",params:[P_("Magnesium","mg/dL",[R_("0d","15d",1.99,3.94),R_("15d","1y",1.97,3.09),R_("1y","120y",2.09,2.84)])]},
 {n:"Serum phosphorus",cat:"Biochemistry",sample:"Blood (plain, red)",params:[P_("Phosphorus","mg/dL",[R_("0d","15d",5.6,10.5),R_("15d","1y",4.8,8.4),R_("1y","5y",4.3,6.8),R_("5y","13y",4.1,5.9),RS_("13y","16y","M",3.5,6.2),RS_("13y","16y","F",3.2,5.5),R_("16y","120y",2.9,5)])]},
 {n:"LDH",cat:"Biochemistry",sample:"Blood (plain, red)",params:[P_("LDH","U/L",[R_("0d","15d",309,1222),R_("15d","1y",163,452),R_("1y","10y",192,321),RS_("10y","15y","M",170,283),RS_("10y","15y","F",157,272),R_("15y","120y",130,250)])]},
 {n:"CPK (creatine kinase)",cat:"Biochemistry",sample:"Blood (plain, red)",params:[P_("CPK total","U/L",[RS_("6m","3y","M",50,292),RS_("6m","3y","F",38,260),RS_("3y","6y","M",59,296),RS_("3y","6y","F",42,227),RS_("6y","9y","M",54,275),RS_("6y","9y","F",50,231),RS_("9y","12y","M",55,324),RS_("9y","12y","F",52,256),RS_("12y","15y","M",63,407),RS_("12y","15y","F",45,257),RS_("15y","120y","M",68,914),RS_("15y","120y","F",45,458)])]},
 {n:"Serum amylase",cat:"Biochemistry",sample:"Blood (plain, red)",params:[P_("Amylase","U/L",[R_("0d","15d",3,10),R_("15d","91d",2,22),R_("91d","1y",3,50),R_("1y","120y",25,101)])]},
 {n:"Serum lipase",cat:"Biochemistry",sample:"Blood (plain, red)",params:[P_("Lipase","U/L",[R_("0d","120y",4,39)])]},
 {n:"Serum ammonia",cat:"Biochemistry",sample:"Blood (EDTA, on ice, test within 30 min)",params:[P_("Ammonia","µg/dL",[R_("0d","15d",35.8,161.8),R_("15d","6y",27.2,115.8),R_("6y","120y",30.7,122.6)])]},
 {n:"Serum lactate",cat:"Biochemistry",sample:"Blood (fluoride, grey / blood gas)",params:[P_("Lactate","mmol/L",[R_("0d","91d",1,3.5,"",4),R_("91d","2y",1,3.3,"",4),R_("2y","120y",1,2.4,"",4)])]},
 {n:"Iron studies",cat:"Biochemistry",sample:"Blood (plain, red)",params:[
  P_("Serum iron","µg/dL",[R_("0d","14y",16,128),RS_("14y","120y","M",31,168),RS_("14y","120y","F",20,162)]),
  P_("TIBC","µg/dL",[R_("0d","3m",59,175),R_("3m","18y",250,400),R_("18y","120y",240,450)]),
  P_("Serum ferritin","ng/mL",[R_("4d","15d",100,717),R_("15d","6m",14,647),R_("6m","1y",8,182),R_("1y","5y",5,100),R_("5y","14y",14,79),RS_("14y","120y","F",6,67),RS_("14y","16y","M",13,83),RS_("16y","120y","M",11,172)]),
  P_("Transferrin saturation","%")]},
 {n:"Serum ferritin",cat:"Biochemistry",sample:"Blood (plain, red)",params:[P_("Serum ferritin","ng/mL",[R_("4d","15d",100,717),R_("15d","6m",14,647),R_("6m","1y",8,182),R_("1y","5y",5,100),R_("5y","14y",14,79),RS_("14y","120y","F",6,67),RS_("14y","16y","M",13,83),RS_("16y","120y","M",11,172)])]},
 {n:"Vitamin B12",cat:"Biochemistry",sample:"Blood (plain, red)",params:[P_("Vitamin B12","pg/mL",[R_("5d","1y",259,1576),R_("1y","9y",283,1613),R_("9y","14y",252,1125),R_("14y","17y",244,888),R_("17y","120y",203,811)])]},
 {n:"Vitamin D (25-OH)",cat:"Biochemistry",sample:"Blood (plain, red)",note:"Below 12 deficient, 12–20 insufficient, 20 or more sufficient, above 50–60 excess (ng/mL).",params:[P_("25-OH vitamin D","ng/mL",[R_("0d","120y",20,60,12)])]},
 {n:"Lipid profile",cat:"Biochemistry",sample:"Blood (plain, red), fasting",note:"Desirable values for children. Borderline: cholesterol 170–199, LDL 110–129, non-HDL 120–144, HDL 40–45.",params:[
  P_("Total cholesterol","mg/dL",[R_("0d","120y","",170)]),P_("LDL cholesterol","mg/dL",[R_("0d","120y","",110)]),P_("HDL cholesterol","mg/dL",[R_("0d","120y",45,"")]),P_("Non-HDL cholesterol","mg/dL",[R_("0d","120y","",120)]),
  P_("Triglycerides","mg/dL",[R_("0d","10y","",75),R_("10y","120y","",90)])]},
 {n:"ASO titre",cat:"Serology",sample:"Blood (plain, red)",params:[P_("ASO","IU/mL",[R_("0d","6m","",0),R_("6m","1y","",30),R_("1y","6y","",104),R_("6y","120y","",331)])]},
 {n:"RA factor",cat:"Serology",sample:"Blood (plain, red)",params:[P_("Rheumatoid factor","IU/mL",[R_("0d","15d",9,17.1),R_("15d","120y","",9)])]},
 {n:"ESR",cat:"Haematology",sample:"Blood (citrate, black)",params:[P_("ESR (1st hour)","mm/hr",[R_("0d","18y","",10),RS_("18y","120y","M","",15),RS_("18y","120y","F","",20)])]},
 {n:"Blood gas (ABG)",cat:"Biochemistry",sample:"Heparinised syringe, on ice",note:"Venous gas: pCO2 about 6–8 mmHg higher and pH slightly lower; not for oxygenation.",params:[
  P_("pH","",[R_("0d","1d",7.26,7.49,7.1,7.6),R_("1d","2d",7.29,7.45,7.1,7.6),R_("2d","120y",7.35,7.45,7.2,7.6)]),
  P_("pCO2","mmHg",[R_("0d","2d",27,40,"",60),R_("2d","120y",32,48,"",60)]),
  P_("pO2","mmHg",[R_("0d","1d",55,80,40),R_("1d","2d",54,95,40),R_("2d","120y",83,108,60)]),
  P_("HCO3","mmol/L",[R_("0d","2d",13,22,10),R_("2d","120y",20,28,10)]),P_("Base excess","mmol/L"),P_("Lactate","mmol/L"),P_("Sodium","mmol/L"),P_("Potassium","mmol/L"),P_("Ionised calcium","mmol/L")]},
 {n:"Serum osmolality",cat:"Biochemistry",sample:"Blood (plain, red)",params:[P_("Osmolality","mOsm/kg",[R_("0d","17y",271,296),R_("17y","120y",280,303)])]},
 {n:"HbF (foetal haemoglobin)",cat:"Haematology",sample:"Blood (EDTA, purple)",params:[P_("HbF","% of total Hb",[R_("0d","1m",45.8,91.7),R_("1m","3m",32.7,85.2),R_("3m","4m",14.5,73.7),R_("4m","5m",4.2,56.9),R_("5m","6m",1,38.1),R_("6m","9m",0.9,19.4),R_("9m","13m",0.6,11.6),R_("13m","2y",0,8.5),R_("2y","120y",0,2.1)])]},
 {n:"CRP (high sensitivity)",cat:"Biochemistry",sample:"Blood (plain, red)",params:[P_("hs-CRP","mg/L",[R_("0d","15d",0.3,6.1),R_("15d","15y",0.1,1),R_("15y","120y",0.1,1.7)])]},
];
for(const t of TMX){const i=TM0.findIndex(x=>x.n.toLowerCase()===t.n.toLowerCase());if(i>=0)TM0[i]={...TM0[i],...t};else TM0.push(t)}

/* ---- Weight-based dose suggestions. Child doses checked against Meharban Singh & Deorari, Drug Dosages in Children, and Nelson 22nd ed.; newborn lines from Neofax 2021; every entry can be checked and changed in Dose master. The doctor confirms every dose. ----
 Line: generic | use | route | mode | dose | unit | how often | max per dose | max per day | ages | note
 mode: neo = newborn per kg, by postmenstrual age in weeks/postnatal days (PMA a-b/day c-d:mg per kg@hours; 'GA ' first = by gestation at birth) · d = per kg per dose · kd = per kg per day, divided · fix = fixed · age = by age band (0d-2y:2.5;2y-6y:5) · wb = by weight band in kg (0-15:30;15-23:45) · inf = infusion per kg · txt = text only
 how often: OD BD TDS QID Q4 Q6 Q8 Q12 FEV SOS HS STAT CONT WK · ages like 3m-120y (from included, to not) */
const DOSE0=`Paracetamol|Fever / pain|Oral|d|15|mg|FEV|1000|4000|3m-120y|Max 60 mg/kg/day (Meharban Singh); every 4–6 h.
Paracetamol|Fever / pain|PR|d|15|mg|FEV|1000|4000|3m-120y|Max 60 mg/kg/day.
Paracetamol|Fever / pain (IV)|IV|d|15|mg|Q6|1000|4000|1m-120y|Up to 60 mg/kg/day IV. Below 10 kg: 10 mg/kg. Infuse over 15 min.
Paracetamol infusion|Fever / pain (IV)|IV|d|15|mg|Q6|1000|4000|1m-120y|Below 10 kg: 10 mg/kg. Infuse over 15 min.
Ibuprofen|Fever / pain|Oral|d|10|mg|Q8|400|1200|3m-120y|Avoid in dehydration, dengue, kidney disease, bleeding.
Ibuprofen + Paracetamol|Fever / pain|Oral|d|10|mg|Q8|400|1200|6m-120y|Dose by the ibuprofen part.
Mefenamic acid|Pain / fever|Oral|d|7|mg|TDS|500||6m-120y|Fever 5–8 mg/kg/dose; arthritis 25 mg/kg/day. Max 7 days; avoid with seizures.
Diclofenac|Pain|Oral|d|1|mg|TDS|50|150|1y-120y|
Diclofenac|Pain (injection)|IM|d|1|mg|STAT|75||2y-120y|
Amoxicillin|Usual dose|Oral|kd|50|mg|TDS|500|1500|1m-120y|25–50 mg/kg/day.
Amoxicillin|Pneumonia / otitis media (high dose)|Oral|kd|90|mg|BD|1500|4000|3m-120y|
Amoxicillin|Enteric fever|Oral|kd|100|mg|QID|1000|4000|3m-120y|
Amoxicillin + Clavulanic acid|Usual dose|Oral|kd|45|mg|BD|875|1750|3m-120y|Dose by the amoxicillin part.
Amoxicillin + Clavulanic acid|High dose (otitis, sinusitis)|Oral|kd|90|mg|BD|2000|4000|3m-120y|Needs the 14:1 (ES) formulation.
Amoxicillin + Clavulanic acid|Injection|IV|d|30|mg|Q8|1200||3m-120y|Dose of the combined product. Newborn and below 3 months: every 12 h.
Azithromycin|Respiratory infection|Oral|d|10|mg|OD|500||6m-120y|3 days, or 10 mg/kg day 1 then 5 mg/kg days 2–5.
Azithromycin|Enteric fever|Oral|d|20|mg|OD|1000||6m-120y|7 days.
Azithromycin|Pertussis (infant)|Oral|d|10|mg|OD|||0d-6m|5 days. Watch for pyloric stenosis in newborns.
Cefixime|Usual dose|Oral|kd|8|mg|BD|200|400|6m-120y|
Cefixime|Enteric fever|Oral|kd|20|mg|BD|400|800|6m-120y|14 days.
Cefpodoxime|Usual dose|Oral|kd|10|mg|BD|200|400|2m-120y|
Cefuroxime axetil|Usual dose|Oral|kd|30|mg|BD|500|1000|3m-120y|
Cephalexin|Usual dose|Oral|kd|50|mg|TDS|1000|4000|1m-120y|
Cefadroxil|Usual dose|Oral|kd|30|mg|BD|1000|2000|1m-120y|
Erythromycin|Usual dose|Oral|kd|40|mg|QID|500|2000|1m-120y|
Clarithromycin|Usual dose|Oral|kd|15|mg|BD|500|1000|6m-120y|
Cotrimoxazole (Sulfamethoxazole + Trimethoprim)|Treatment|Oral|kd|8|mg|BD|160|320|2m-120y|Dose by the trimethoprim part.
Cotrimoxazole (Sulfamethoxazole + Trimethoprim)|UTI prophylaxis|Oral|d|2|mg|HS|80||2m-120y|Trimethoprim part, once at night.
Metronidazole benzoate|Amoebiasis|Oral|kd|35|mg|TDS|750|2250|1m-120y|7–10 days.
Metronidazole benzoate|Giardiasis|Oral|kd|15|mg|TDS|250|750|1m-120y|5–7 days.
Metronidazole|Amoebiasis|Oral|kd|35|mg|TDS|750|2250|1m-120y|7–10 days.
Metronidazole|Giardiasis|Oral|kd|15|mg|TDS|250|750|1m-120y|5–7 days.
Metronidazole infusion|Anaerobic infection|IV|d|7.5|mg|Q8|500|1500|1m-120y|
Ofloxacin|Usual dose|Oral|kd|15|mg|BD|400|800|6m-120y|Quinolone: use only when needed in children.
Ofloxacin + Ornidazole|Usual dose|Oral|kd|15|mg|BD|400|800|6m-120y|Dose by the ofloxacin part.
Nitazoxanide|Diarrhoea (Giardia / Cryptosporidium)|Oral|age|1y-4y:100;4y-12y:200;12y-120y:500|mg|BD|||1y-120y|3 days.
Ciprofloxacin|Shigella dysentery|Oral|d|15|mg|BD|500|1000|0d-120y|3 days.
Ciprofloxacin|Usual dose|Oral|d|15|mg|BD|750|1500|0d-120y|
Levofloxacin|Usual dose (below 5 years)|Oral|d|10|mg|BD|375|750|6m-5y|
Levofloxacin|Usual dose (5 years and above)|Oral|d|10|mg|OD|750||5y-120y|
Doxycycline|Usual dose / scrub typhus|Oral|d|2.2|mg|BD|100|200|0d-120y|Short courses (up to 21 days) are acceptable at any age; Meharban Singh advises avoiding below 8 years otherwise.
Linezolid|Below 12 years|Oral|d|10|mg|TDS|600||0d-12y|
Linezolid|12 years and above|Oral|fix|600|mg|BD|||12y-120y|
Fluconazole|Oral / oesophageal candidiasis|Oral|d|6|mg|OD|400||0d-120y|6 mg/kg on day 1, then 3 mg/kg once a day.
Nystatin|Oral thrush|Oral|age|0d-1y:1;1y-120y:5|mL|QID|||0d-120y|100,000 units/mL. Keep in the mouth, continue 48 h after cure.
Acyclovir|Chickenpox|Oral|d|20|mg|QID|800|3200|2y-120y|80 mg/kg/day for 5 days; start within 24 h of rash.
Acyclovir|Herpes stomatitis|Oral|d|15|mg|QID|200||1m-120y|5–7 days (5 times a day if possible).
Acyclovir|HSV encephalitis|IV|d|20|mg|Q8|||3m-12y|Infuse over 1 h, keep well hydrated.
Acyclovir|Other serious infection|IV|d|10|mg|Q8|||3m-120y|
Oseltamivir|Influenza|Oral|wb|0-15:30;15-23:45;23-40:60;40-500:75|mg|BD|||1y-120y|5 days.
Oseltamivir|Influenza (infant)|Oral|d|3|mg|BD|||0d-9m|5 days.
Oseltamivir|Influenza (9–11 months)|Oral|d|3.5|mg|BD|||9m-1y|5 days (AAP, Nelson).
Chloroquine|Vivax malaria|Oral|d|10|mg|OD|600||0d-120y|Base. 10 mg/kg day 1 and 2, 5 mg/kg day 3.
Primaquine|Vivax radical cure|Oral|d|0.25|mg|OD|15||1y-120y|14 days. Check G6PD first.
Artesunate|Severe malaria (below 20 kg)|IV|d|3|mg|OD|||0d-120y|At 0, 12 and 24 h, then once a day.
Artesunate|Severe malaria (20 kg and above)|IV|d|2.4|mg|OD|||0d-120y|At 0, 12 and 24 h, then once a day.
Salbutamol|Wheeze (oral)|Oral|d|0.1|mg|TDS|2||2y-120y|Prefer inhaled.
Salbutamol|Wheeze (nebulised)|Neb|d|0.15|mg|Q4|5||0d-120y|Minimum 2.5 mg. Back-to-back 3 doses in acute asthma.
Levosalbutamol|Wheeze (oral)|Oral|d|0.05|mg|TDS|1||2y-120y|Half the salbutamol dose. Prefer inhaled.
Levosalbutamol|Wheeze (nebulised)|Neb|age|0d-4y:0.31;4y-12y:0.63;12y-120y:1.25|mg|Q6|||0d-120y|
Ipratropium bromide|Acute asthma (nebulised)|Neb|age|0d-12y:250;12y-120y:500|mcg|Q6|||0d-120y|With salbutamol in the first hour.
Levosalbutamol + Ipratropium|Wheeze (nebulised)|Neb|txt|One respule|-|Q6|||0d-120y|
Budesonide|Nebulised|Neb|age|0d-12y:0.5;12y-120y:1|mg|BD|||6m-120y|
Budesonide|Croup|Neb|fix|2|mg|Q12|||3m-120y|In 2.5 mL saline, for 48 h.
Hypertonic saline|Bronchiolitis (3%)|Neb|fix|4|mL|Q8|||0d-2y|With a bronchodilator if wheezy.
Ambroxol|Cough with sputum|Oral|kd|1.5|mg|TDS|30|90|2y-120y|
Cetirizine|Acute allergic reaction|Oral|d|0.25|mg|STAT|10||6m-120y|
Cetirizine|Allergy|Oral|age|6m-2y:2.5;2y-6y:5;6y-120y:10|mg|OD|||6m-120y|Meharban Singh avoids below 2 years.
Levocetirizine|Allergy|Oral|age|6m-6y:1.25;6y-12y:2.5;12y-120y:5|mg|OD|||6m-120y|2–6 years about 0.125 mg/kg/day; Meharban Singh avoids below 2 years.
Desloratadine|Allergy|Oral|age|6m-1y:1;1y-6y:1.25;6y-12y:2.5;12y-120y:5|mg|OD|||6m-120y|
Fexofenadine|Allergy|Oral|age|6m-2y:15;2y-12y:30;12y-120y:120|mg|BD|||6m-120y|12 years and above: 120–180 mg once a day.
Chlorpheniramine maleate|Allergy|Oral|age|1y-2y:1;2y-6y:1;6y-12y:2;12y-120y:4|mg|Q6|||1y-120y|Avoid below 2 years if possible.
Hydroxyzine|Itching|Oral|kd|2|mg|Q6|25|100|6m-120y|
Cyproheptadine|Allergy / itching|Oral|kd|0.25|mg|BD|4|12|2y-120y|
Montelukast|Asthma / allergic rhinitis|Oral|age|6m-6y:4;6y-15y:5;15y-120y:10|mg|HS|||6m-120y|Warn about mood and sleep changes.
Montelukast (chewable)|Asthma / allergic rhinitis|Oral|age|2y-6y:4;6y-15y:5;15y-120y:10|mg|HS|||2y-120y|
Montelukast + Levocetirizine|Allergic rhinitis|Oral|txt|As per strength for age|-|HS|||2y-120y|
Prednisolone|Acute asthma|Oral|kd|1|mg|OD|40||1y-120y|3–5 days. Some use 2 mg/kg/day.
Prednisolone|Nephrotic syndrome|Oral|kd|2|mg|OD|60||1y-120y|60 mg/m²/day; taper as per protocol.
Dexamethasone|Croup (mild)|Oral|d|0.15|mg|STAT|16||3m-120y|
Dexamethasone|Croup (moderate to severe)|IV|d|0.6|mg|STAT|16||3m-120y|
Dexamethasone|Bacterial meningitis|IV|d|0.15|mg|Q6|10||6w-120y|2–4 days, first dose before or with antibiotic.
Ondansetron|Vomiting|Oral|d|0.15|mg|TDS|4||6m-120y|Above 40 kg up to 8 mg.
Ondansetron|Vomiting (by age)|Oral|age|6m-4y:2;4y-12y:4;12y-120y:8|mg|TDS|||6m-120y|
Ondansetron (mouth dissolving)|Vomiting|Oral|d|0.15|mg|TDS|4||6m-120y|Above 40 kg up to 8 mg.
Ondansetron|Vomiting (injection)|IV|d|0.15|mg|Q8|8||1m-120y|Max 8 mg a dose (Nelson); gastroenteritis usually up to 4 mg.
Domperidone|Vomiting|Oral|d|0.25|mg|TDS|10|30|1y-120y|Short courses only.
ORS (WHO low osmolarity)|Dehydration|Oral|age|0d-2y:50-100 mL after each loose stool;2y-10y:100-200 mL after each loose stool;10y-120y:As much as wanted|-|SOS|||0d-120y|Some dehydration: 75 mL/kg over 4 h.
Zinc sulphate (dispersible)|Diarrhoea|Oral|age|0d-6m:10;6m-120y:20|mg|OD|||0d-120y|14 days.
Zinc|Diarrhoea|Oral|age|0d-6m:10;6m-120y:20|mg|OD|||0d-120y|14 days.
Racecadotril|Acute diarrhoea|Oral|d|1.5|mg|TDS|100||3m-120y|
Saccharomyces boulardii|Diarrhoea|Oral|fix|250|mg|BD|||1m-120y|
Lactulose|Constipation|Oral|kd|1|mL|BD|30||1m-120y|Adjust to a soft stool.
Polyethylene glycol 3350|Constipation|Oral|kd|0.7|g|OD|17||6m-120y|0.4–0.8 g/kg/day; disimpaction 1–1.5 g/kg/day.
Simethicone|Colic / gas|Oral|age|0d-2y:20;2y-12y:40;12y-120y:80|mg|QID|||0d-120y|
Sucralfate|Mucosal protection|Oral|kd|40|mg|QID|1000|4000|1m-120y|
Pantoprazole|Acid reflux / gastritis|Oral|wb|15-40:20;40-500:40|mg|OD|||5y-120y|
Pantoprazole|Acid reflux (1–5 years)|Oral|d|1|mg|OD|20||1y-5y|0.3–1.2 mg/kg/day; limited data.
Pantoprazole|Injection|IV|d|1|mg|OD|40||1m-120y|
Omeprazole|Acid reflux / gastritis|Oral|wb|5-10:5;10-20:10;20-500:20|mg|OD|||1y-120y|1–2 mg/kg/day in 1–2 doses, max 40 mg a dose (Nelson).
Famotidine|Acid reflux|Oral|d|0.5|mg|BD|20|40|1y-120y|
Ranitidine|Injection|IV|d|1|mg|Q8|50||1m-120y|
Albendazole|Worms|Oral|age|1y-2y:200;2y-120y:400|mg|STAT|||1y-120y|Repeat in 2 weeks if needed.
Mebendazole|Worms|Oral|fix|100|mg|BD|||1y-120y|3 days, or 500 mg once.
Mebendazole|Pinworm|Oral|fix|100|mg|STAT|||1y-120y|Repeat in 3 weeks.
Ivermectin|Scabies / strongyloides|Oral|d|0.2|mg|STAT|||2y-120y|Only above 15 kg. Repeat after 1–2 weeks for scabies.
Vitamin D3 (Cholecalciferol)|Prevention|Oral|age|0d-1y:400;1y-120y:600|IU|OD|||0d-120y|
Vitamin D3 (Cholecalciferol)|Deficiency treatment|Oral|age|0d-1y:2000;1y-120y:2000|IU|OD|||0d-120y|12 weeks, or 60,000 IU weekly for 6 weeks above 1 year.
Iron (elemental)|Iron deficiency treatment|Oral|kd|3|mg|OD|60||1m-120y|Elemental iron. 3–6 mg/kg/day for 3 months after Hb is normal.
Iron (elemental)|Prevention|Oral|kd|2|mg|OD|15||1m-120y|Elemental iron.
Iron (Ferrous ascorbate)|Iron deficiency treatment|Oral|kd|3|mg|OD|60||1m-120y|By elemental iron in the strength.
Ferrous ascorbate + Folic acid|Iron deficiency treatment|Oral|kd|3|mg|OD|60||1m-120y|By elemental iron in the strength.
Iron + Folic acid (IFA)|Iron deficiency treatment|Oral|kd|3|mg|OD|60||1m-120y|By elemental iron in the strength.
Folic acid|Deficiency|Oral|fix|1|mg|OD|||1m-120y|0.5–1 mg/day for 4 weeks; haemolytic anaemia 1 mg/day.
Sodium valproate|Starting dose|Oral|kd|15|mg|BD|||2y-120y|Increase weekly to 20–30 mg/kg/day. Avoid below 2 years if possible; check LFT.
Sodium valproate|Maintenance|Oral|kd|30|mg|BD|1000|2500|2y-120y|
Sodium valproate|Status epilepticus|IV|d|20|mg|STAT|3000||2y-120y|20–40 mg/kg over 5–10 min.
Levetiracetam|Starting dose|Oral|kd|20|mg|BD|500|1000|1m-120y|Increase every 2 weeks up to 60 mg/kg/day.
Levetiracetam|Maintenance|Oral|kd|40|mg|BD|1500|3000|1m-120y|
Levetiracetam|Status epilepticus (load)|IV|d|40|mg|STAT|3000||1m-120y|Up to 60 mg/kg (max 4.5 g) over 10–15 min.
Levetiracetam|Maintenance (IV)|IV|kd|20|mg|BD|1500|3000|1m-120y|
Phenobarbitone|Maintenance|Oral|kd|5|mg|BD|60|180|0d-120y|Newborns 3–5 mg/kg/day.
Phenobarbitone|Seizure (load)|IV|d|20|mg|STAT|1000||0d-120y|15–20 mg/kg at 1 mg/kg/min; extra 5–10 mg/kg if needed. Watch breathing.
Phenobarbitone|Maintenance (IV)|IV|kd|5|mg|OD|||0d-120y|Start 12–24 h after the load.
Phenytoin|Maintenance|Oral|kd|5|mg|BD|150|300|0d-120y|
Phenytoin|Seizure (load)|IV|d|20|mg|STAT|1500||0d-120y|In normal saline only, no faster than 1 mg/kg/min (max 50 mg/min), ECG monitoring.
Phenytoin|Maintenance (IV)|IV|kd|5|mg|BD|150|300|0d-120y|
Carbamazepine|Starting dose|Oral|kd|10|mg|BD|200|400|1y-120y|Increase weekly.
Carbamazepine|Maintenance|Oral|kd|20|mg|BD|400|1000|1y-120y|
Clobazam|Seizures|Oral|kd|0.3|mg|BD|10|30|2y-120y|Start 0.1 mg/kg/day; usual 0.3–1 mg/kg/day.
Clobazam|Febrile seizure prophylaxis|Oral|kd|1|mg|BD|10|20|6m-120y|For 2–3 days of the fever.
Midazolam nasal|Seizure|Nasal|d|0.2|mg|STAT|10||1m-120y|0.2–0.3 mg/kg; half in each nostril.
Midazolam|Seizure (IV)|IV|d|0.15|mg|STAT|10||1m-120y|0.15–0.2 mg/kg; then 1–4 mcg/kg/min if needed.
Midazolam|Seizure (IM / buccal)|IM|d|0.2|mg|STAT|10||1m-120y|
Midazolam|Sedation / infusion|IV|inf|1-4|mcg/kg/min|CONT|||0d-120y|
Diazepam|Seizure (IV)|IV|d|0.3|mg|STAT|5||1m-5y|0.2–0.5 mg/kg, slow; total max 5 mg under 5 years.
Diazepam|Seizure (IV, 5 years and above)|IV|d|0.3|mg|STAT|10||5y-120y|0.2–0.5 mg/kg, slow; total max 10 mg.
Diazepam|Seizure (rectal)|PR|d|0.5|mg|STAT|20||1m-120y|0.3–0.5 mg/kg.
Ceftriaxone|Usual dose|IV|d|75|mg|OD|2000||1m-120y|50–75 mg/kg/day in 1–2 doses.
Ceftriaxone|Meningitis / enteric fever|IV|d|50|mg|Q12|2000|4000|1m-120y|
Cefotaxime|Usual dose|IV|d|50|mg|Q8|2000|8000|1m-120y|100–150 mg/kg/day.
Cefotaxime|Meningitis|IV|d|50|mg|Q6|2000|12000|1m-120y|200 mg/kg/day.
Ceftazidime|Usual dose|IV|d|50|mg|Q8|2000|6000|1m-120y|
Cefoperazone + Sulbactam|Usual dose|IV|kd|60|mg|Q12|2000||1m-120y|Combined product; 40–80 mg/kg/day.
Ampicillin|Usual dose|IV|d|50|mg|Q6|2000|12000|1m-120y|100–200 mg/kg/day.
Ampicillin|Meningitis|IV|d|100|mg|Q6|3000|12000|1m-120y|300–400 mg/kg/day (Nelson).
Cloxacillin|Usual dose|IV|d|25|mg|Q6|2000||1m-120y|
Cloxacillin|Serious staph infection|IV|d|50|mg|Q6|2000|12000|1m-120y|About 200 mg/kg/day (Nelson).
Gentamicin|Once a day|IV|d|5|mg|OD|||1m-120y|Newborn: 4–5 mg/kg every 24–48 h by gestation. Check kidney function.
Amikacin|Once a day|IV|d|15|mg|OD|1500||0d-120y|Newborn: interval by gestation. Check kidney function.
Piperacillin + Tazobactam|Usual dose|IV|d|100|mg|Q8|4500||2m-120y|300–400 mg/kg/day; severe: every 6 h.
Meropenem|Usual dose|IV|d|20|mg|Q8|1000|3000|3m-120y|
Meropenem|Meningitis|IV|d|40|mg|Q8|2000|6000|3m-120y|
Vancomycin|Usual dose|IV|d|10|mg|Q6|1000||1m-120y|Infuse over at least 1 h. Check trough level.
Vancomycin|CNS / severe infection|IV|d|15|mg|Q6|1000||1m-120y|Infuse over at least 1 h. Check trough level.
Colistin|Usual dose|IV|kd|75000|IU|Q8|3000000||0d-120y|75,000–150,000 IU/kg/day. Check kidney function.
Fluconazole infusion|Candidiasis|IV|d|6|mg|OD|400||0d-120y|
Fluconazole infusion|Invasive candidiasis|IV|d|12|mg|OD|800||0d-120y|
Hydrocortisone|Severe asthma|IV|d|4|mg|Q6|100||0d-120y|Meharban Singh: 10 mg/kg first, then 5 mg/kg every 6 h.
Hydrocortisone|Shock / adrenal crisis|IV|d|2|mg|Q6|50||0d-120y|Stress dose; adrenal crisis load 50–100 mg/m².
Methylprednisolone|Severe asthma|IV|d|1|mg|Q6|60||0d-120y|
Methylprednisolone|Pulse|IV|d|30|mg|OD|1000||0d-120y|3 days, over 1–2 h.
Adrenaline|Anaphylaxis (IM, 1 mg/mL)|IM|d|0.01|mg|STAT|0.5||0d-120y|Thigh. Repeat every 5–15 min if needed.
Adrenaline|Cardiac arrest (IV, 1:10,000)|IV|d|0.01|mg|STAT|1||0d-120y|0.1 mL/kg of 1:10,000 every 3–5 min.
Adrenaline|Croup (nebulised, 1 mg/mL)|Neb|d|0.5|mL|STAT|5||0d-120y|0.5 mL/kg of 1:1000 (max 5 mL); Meharban Singh lists 0.1 mL/kg of 1:10,000 for laryngeal oedema.
Adrenaline|Infusion|IV|inf|0.05-1|mcg/kg/min|CONT|||0d-120y|
Atropine|Bradycardia|IV|d|0.02|mg|STAT|0.5||1m-120y|0.01–0.03 mg/kg; minimum 0.1 mg.
Calcium gluconate|Hypocalcaemia (10%)|IV|d|100|mg|STAT|2000||0d-120y|1 mL/kg of 10% over 10–20 min with heart monitoring. Never with ceftriaxone in the same line.
Vitamin K1 (Phytomenadione)|Newborn prophylaxis|IM|wb|0-1.5:0.5;1.5-500:1|mg|STAT|||0d-1m|Within 6 hours of birth.
Vitamin K1 (Phytomenadione)|Bleeding (child)|IV|d|0.3|mg|STAT|10||1m-120y|Slow IV.
Furosemide|Fluid overload|IV|d|1|mg|Q12|40||1m-120y|1–2 mg/kg every 6–12 h.
Furosemide|Oral|Oral|kd|2|mg|BD|40||1m-120y|2–6 mg/kg/day.
Aminophylline|Asthma (load)|IV|d|5|mg|STAT|500||1y-120y|5–7 mg/kg over 20–30 min; skip if already on theophylline.
Aminophylline|Asthma (infusion)|IV|inf|0.5-0.9|mg/kg/h|CONT|||1y-120y|
Magnesium sulphate|Severe asthma|IV|d|50|mg|STAT|2000||2y-120y|Over 20 min; watch BP.
Potassium chloride|Maintenance in IV fluid|IV|kd|2|mEq|CONT|||0d-120y|1–2 mEq/kg/day in IV fluid. Never as a push.
Sodium bicarbonate|Severe acidosis|IV|d|1|mEq|STAT|50||0d-120y|8.4% = 1 mEq/mL; dilute 1:1 in newborns.
Dextrose|Hypoglycaemia (10%)|IV|d|2|mL|STAT|||0d-120y|2 mL/kg of 10% dextrose, then infusion.
Dopamine|Infusion|IV|inf|5-20|mcg/kg/min|CONT|||0d-120y|Up to 30 if needed.
Dobutamine|Infusion|IV|inf|5-20|mcg/kg/min|CONT|||0d-120y|
Noradrenaline|Infusion|IV|inf|0.05-2|mcg/kg/min|CONT|||0d-120y|Start 0.05–0.1.
Insulin regular|DKA infusion|IV|inf|0.05-0.1|U/kg/h|CONT|||0d-120y|Start 1–2 h after fluids.
Tranexamic acid|Bleeding|Oral|d|15|mg|TDS|1000||1y-120y|
Tranexamic acid|Bleeding (injection)|IV|d|15|mg|Q8|1000||1y-120y|
Albumin|Hypoalbuminaemia / nephrotic oedema (20%)|IV|d|1|g|STAT|25||0d-120y|5 mL/kg of 20% over 4 h; furosemide halfway.
Iron sucrose|Iron deficiency|IV|d|3|mg|STAT|100||1y-120y|Slow infusion; observe for reactions.
Sodium chloride (Normal saline)|Bolus|IV|d|20|mL|STAT|||0d-120y|Over 15–30 min; 10 mL/kg in newborns and heart disease.
Ringer lactate|Bolus|IV|d|20|mL|STAT|||0d-120y|Over 15–30 min.
Multiple electrolytes + Dextrose (paediatric maintenance)|Maintenance|IV|txt|Holliday–Segar|-|CONT|||1m-120y|
Packed red cells|Transfusion|IV|d|10|mL|STAT|||0d-120y|10–15 mL/kg over 3–4 h.
Fresh frozen plasma|Transfusion|IV|d|10|mL|STAT|||0d-120y|10–15 mL/kg.
Platelets|Transfusion|IV|d|10|mL|STAT|||0d-120y|10–15 mL/kg.`;
/* Newborn lines (Neofax 2021). Shown first for babies under 3 months; they use gestation at birth from registration. */
const DOSENEO=`Paracetamol|Newborn (oral)|Oral|neo|0-31.99/0-999:15@12;32-36.99/0-999:15@8;37-99/0-999:15@6|mg|Q6|||0d-3m|First dose 20–25 mg/kg. Then 12–15 mg/kg.
Paracetamol|Newborn (IV, GA 32 weeks or more)|IV|neo|GA 32-99/0-999:12.5@6|mg|Q6|||0d-3m|Max 50 mg/kg/day from all routes. Not established below 32 weeks.
Paracetamol infusion|Newborn (IV, GA 32 weeks or more)|IV|neo|GA 32-99/0-999:12.5@6|mg|Q6|||0d-3m|Max 50 mg/kg/day from all routes.
Paracetamol|PDA closure (preterm)|Oral|d|15|mg|Q6|||0d-3m|3 days.
Ampicillin|Newborn|IV|neo|0-29.99/0-28:50@12;0-29.99/29-999:50@8;30-36.99/0-14:50@12;30-36.99/15-999:50@8;37-44.99/0-7:50@12;37-44.99/8-999:50@8;45-99/0-999:50@6|mg|Q8|||0d-3m|25–50 mg/kg/dose. GBS bacteraemia, GA 34 wk or less and over 7 days: 75 mg/kg every 12 h.
Gentamicin|Newborn|IV|neo|0-29.99/0-7:5@48;0-29.99/8-28:4@36;0-29.99/29-999:4@24;30-34.99/0-7:4.5@36;30-34.99/8-999:4@24;35-99/0-999:4@24|mg|OD|||0d-3m|Use the 29-weeks-or-less line after asphyxia, PDA or indomethacin. Check levels.
Amikacin|Newborn|IV|neo|0-29.99/0-7:14@48;0-29.99/8-28:12@36;0-29.99/29-999:12@24;30-34.99/0-7:12@36;30-34.99/8-999:12@24;35-99/0-999:12@24|mg|OD|||0d-3m|Add 10 h to the interval with ibuprofen or asphyxia. Check levels.
Cefotaxime|Newborn sepsis|IV|neo|GA 0-99/0-6:50@12;0-31.99/7-999:50@8;32-99/7-999:50@6|mg|Q8|||0d-3m|Meningitis: 0–7 days 100–150 mg/kg/day, 8 days or older 150–200 mg/kg/day.
Ceftazidime|Newborn|IV|neo|0-29.99/0-28:30@12;0-29.99/29-999:30@8;30-36.99/0-14:30@12;30-36.99/15-999:30@8;37-44.99/0-7:30@12;37-99/8-999:30@8|mg|Q8|||0d-3m|Meningitis: 0–7 days 100–150 mg/kg/day; 8–28 days 50 mg/kg every 8 h.
Ceftriaxone|Newborn sepsis|IV|d|50|mg|OD|||0d-1m|Not with jaundice needing treatment or with IV calcium.
Ceftriaxone|Newborn meningitis|IV|d|80|mg|OD|||0d-1m|First dose 100 mg/kg.
Vancomycin|Newborn|IV|neo|0-29.99/0-14:15@18;0-29.99/15-999:15@12;30-36.99/0-14:15@12;30-36.99/15-999:15@8;37-44.99/0-7:15@12;37-44.99/8-999:15@8;45-99/0-999:15@6|mg|Q8|||0d-3m|10–15 mg/kg/dose. Check trough before the 4th dose.
Meropenem|Newborn (non-CNS)|IV|neo|GA 0-31.99/0-13:20@12;0-31.99/14-999:20@8;32-99/0-13:20@8;32-99/14-999:30@8|mg|Q8|||0d-3m|
Meropenem|Newborn meningitis|IV|neo|GA 0-31.99/0-13:40@12;0-31.99/14-999:40@8;32-99/0-999:40@8|mg|Q8|||0d-3m|
Piperacillin + Tazobactam|Newborn|IV|neo|0-29.99/0-28:112.5@12;0-29.99/29-999:112.5@8;30-36.99/0-14:112.5@12;30-36.99/15-999:112.5@8;37-44.99/0-7:112.5@12;37-99/8-999:112.5@8|mg|Q8|||0d-3m|Combined product; equals 100 mg/kg piperacillin.
Metronidazole infusion|Newborn|IV|neo|24-25.99/0-999:7.5@24;26-27.99/0-999:10@24;28-33.99/0-999:7.5@12;34-40.99/0-999:7.5@8;41-99/0-999:7.5@6|mg|Q8|||0d-3m|Loading dose 15 mg/kg.
Fluconazole infusion|Newborn invasive candidiasis|IV|neo|GA 0-29.99/0-14:12@48;0-29.99/15-999:12@24;30-99/0-7:12@48;30-99/8-999:12@24|mg|OD|||0d-3m|Loading dose 25 mg/kg. Prophylaxis below 1 kg: 3–6 mg/kg twice a week.
Fluconazole|Newborn thrush|Oral|d|3|mg|OD|||0d-3m|6 mg/kg on day 1.
Acyclovir|Newborn HSV|IV|neo|0-29.99/0-999:20@12;30-99/0-999:20@8|mg|Q8|||0d-3m|14 days skin/eye/mouth, 21 days CNS or disseminated.
Linezolid|Newborn|IV|neo|GA 0-33.99/0-6:10@12;0-33.99/7-999:10@8;34-99/0-999:10@8|mg|Q8|||0d-3m|
Erythromycin|Newborn (chlamydia / pertussis)|Oral|d|12.5|mg|Q6|||0d-3m|14 days. Azithromycin preferred under 1 month.
Azithromycin|Newborn chlamydia conjunctivitis|Oral|d|20|mg|OD|||0d-3m|3 days.
Phenobarbitone|Newborn maintenance|IV|kd|4|mg|OD|||0d-3m|3–5 mg/kg/day in 1–2 doses, from 12 h after the load. Below 1500 g: under 3 mg/kg/day.
Phenytoin|Newborn maintenance|IV|d|5|mg|OD|||0d-3m|4–8 mg/kg every 24 h; after 1 week up to every 8–12 h.
Levetiracetam|Newborn maintenance|IV|kd|50|mg|BD|||0d-3m|About 40–60 mg/kg/day, every 12 h.
Aminophylline|Newborn apnoea (load)|IV|d|8|mg|STAT|||0d-3m|Over 30–60 min.
Aminophylline|Newborn apnoea (maintenance)|IV|d|2|mg|Q12|||0d-3m|1.5–3 mg/kg every 8–12 h, from 8–12 h after the load.
Caffeine citrate|Apnoea of prematurity (load)|IV|d|20|mg|STAT|||0d-3m|20–25 mg/kg over 30 min. Citrate salt (2× caffeine base).
Caffeine citrate|Apnoea of prematurity (maintenance)|IV|d|5|mg|OD|||0d-3m|5–10 mg/kg once a day, from 24 h after the load; same dose orally.
Furosemide|Newborn (preterm)|IV|d|1|mg|OD|||0d-1m|Up to 2 mg/kg IV.
Furosemide|Newborn (term)|IV|d|1|mg|Q12|||0d-1m|Up to 2 mg/kg IV.
Calcium gluconate|Newborn symptomatic hypocalcaemia|IV|d|100|mg|STAT|||0d-3m|100–200 mg/kg (1–2 mL/kg of 10%) slowly with heart monitoring; then 200–800 mg/kg/day as infusion.
Hydrocortisone|Newborn refractory hypotension|IV|d|1|mg|Q8|||0d-3m|
Midazolam|Newborn seizure (load)|IV|d|0.15|mg|STAT|||0d-3m|Then 1–7 mcg/kg/min.
Midazolam|Newborn sedation|IV|d|0.1|mg|STAT|||0d-3m|0.05–0.15 mg/kg every 2–4 h; infusion 10–60 mcg/kg/h.
Adrenaline|Newborn resuscitation (IV, 0.1 mg/mL)|IV|d|0.02|mg|STAT|||0d-1m|0.01–0.03 mg/kg (0.1–0.3 mL/kg of 1:10,000). By ET tube 0.05–0.1 mg/kg.
Adrenaline|Newborn infusion|IV|inf|0.1-1|mcg/kg/min|CONT|||0d-3m|
Dopamine|Newborn infusion|IV|inf|2-20|mcg/kg/min|CONT|||0d-3m|Large vein.
Dobutamine|Newborn infusion|IV|inf|2-25|mcg/kg/min|CONT|||0d-3m|
Noradrenaline|Newborn septic shock|IV|inf|0.2-2|mcg/kg/min|CONT|||0d-3m|Start 0.2–0.5.
Dextrose|Newborn infusion (glucose rate)|IV|inf|6-8|mg/kg/min|CONT|||0d-3m|Start 5–8 mg/kg/min (preterm 4–8), up to 10–12.
Insulin regular|Newborn hyperglycaemia|IV|inf|0.01-0.1|U/kg/h|CONT|||0d-3m|
Magnesium sulphate|Newborn hypomagnesaemia|IV|d|25|mg|STAT|||0d-3m|25–50 mg/kg over 30–60 min.
Sodium bicarbonate|Newborn acidosis|IV|d|1|mEq|STAT|||0d-3m|Dilute to 4.2%. Deficit: base deficit × 0.3 × kg, give half.
Potassium chloride|Newborn symptomatic hypokalaemia|IV|d|0.5|mEq|STAT|||0d-3m|0.5–1 mEq/kg over 1 h; daily need 2–4 mEq/kg.
Ranitidine|Newborn (term)|IV|d|1.5|mg|Q8|||0d-3m|Preterm 0.5 mg/kg every 12 h.
Omeprazole|Newborn reflux|Oral|d|1|mg|OD|||0d-3m|0.5–1.5 mg/kg once a day.
Iron (elemental)|Preterm supplement|Oral|kd|2|mg|OD|15||2w-3m|From 2 weeks; below 1000 g birth weight 4 mg/kg/day.
Vitamin D3 (Cholecalciferol)|Newborn|Oral|wb|0-2:400;2-500:400|IU|OD|||0d-3m|Below 2 kg: 200–400 IU. Deficiency: 1000 IU a day.
Folic acid|Preterm|Oral|d|0.05|mg|OD|0.065||0d-3m|25–50 mcg/kg/day, max 65 mcg; term 65 mcg/day.
Vitamin K1 (Phytomenadione)|Newborn treatment of bleeding|IV|fix|1|mg|STAT|||0d-3m|Slow IV or SC.
Nystatin|Newborn thrush|Oral|fix|1|mL|QID|||0d-3m|Term babies 2 mL; continue 48 h after cure.
Albumin|Newborn hypotension (5%)|IV|d|0.5|g|STAT|||0d-3m|10 mL/kg of 5% over 20–30 min.
Ibuprofen|PDA closure (preterm)|IV|d|10|mg|STAT|||0d-1m|Then 5 mg/kg at 24 and 48 h.
Atropine|Newborn bradycardia|IV|d|0.02|mg|STAT|||0d-1m|0.01–0.03 mg/kg.`;
const FQN={OD:["Once a day (OD)",1],BD:["Twice a day (BD)",2],TDS:["Three times a day (TDS)",3],QID:["Four times a day (QID)",4],Q4:["Every 4 hours",6],Q6:["Every 6 hours",4],Q8:["Every 8 hours",3],Q12:["Every 12 hours",2],FEV:["Every 6 hours if fever",4],SOS:["When needed (SOS)",1],HS:["At bedtime (HS)",1],STAT:["Once only (stat)",1],CONT:["Continuous",1],WK:["Once a week",1/7]};
const DMODES=[["neo","newborn: per kg by gestation and age"],["d","per kg per dose"],["kd","per kg per day, divided"],["fix","fixed dose"],["age","by age band"],["wb","by weight band"],["inf","infusion per kg"],["txt","text only"]];
const normG=g=>String(g||"").toLowerCase().replace(/\s+/g," ").trim();
function parseDoses(txt){const M=new Map();for(const l of (DOSENEO+"\n"+txt).split("\n")){const p=l.split("|");if(p.length<6)continue;const [g,ind,route,mode,v,u,f,max,maxd,ages,note]=p.map(x=>(x||"").trim());const k=normG(g);if(!M.has(k))M.set(k,{g,regs:[]});M.get(k).regs.push({ind,route,mode,v,u,f,max,maxd,ages,note:note||""})}return M}
let DT=null;
function doseTable(){if(DT)return DT;DT=parseDoses(DOSE0);for(const [g,regs] of Object.entries(S.doses||{})){const k=normG(g);if(regs?.length)DT.set(k,{g:DT.get(k)?.g||g,regs,own:true});else DT.delete(k)}return DT}
function dosesFor(g){const T=doseTable(),k=normG(g);if(!k)return null;if(T.has(k))return T.get(k);const b=k.replace(/\s*\(.*?\)\s*/g," ").replace(/\s+(infusion|injection|syrup|drops)$/,"").trim();if(T.has(b))return T.get(b);for(const [kk,v] of T)if(kk.replace(/\s*\(.*?\)\s*/g," ").trim()===b)return v;return null}
const inAge=(ages,dd)=>{if(!ages||dd==null)return true;const [a,b]=ages.split("-");return dd>=(ageD(a)??0)&&dd<(ageD(b)??Infinity)};
const UCONV={mg:1,mcg:0.001,g:1000,IU:1,U:1,units:1,mEq:1,mL:1};
/* strength → amount of the dosing part per mL (liquids) or per unit (tablet, vial) */
function strOf(str,type,g){const s=String(str||"").replace(/,/g,"").trim();if(!s)return null;const G=normG(g),T=String(type||"").toUpperCase();let m;
 if((m=s.match(/^([\d.]+)\s*%/)))return {per:"mL",amt:+m[1]*10,u:"mg"};
 const parts=[...s.matchAll(/([\d.]+)\s*(million IU|lakh IU|mcg|µg|mg|g|IU|units|U|mEq)\b/gi)].map(x=>{let n=+x[1],u=x[2];if(/million/i.test(u)){n*=1e6;u="IU"}else if(/lakh/i.test(u)){n*=1e5;u="IU"}else if(u==="µg")u="mcg";else if(/units/i.test(u))u="U";return {n,u}});
 if(!parts.length)return null;let i=0;if(/cotrimoxazole|trimethoprim/.test(G)&&parts.length>1)i=1;let {n,u}=parts[i];
 if(/amoxicillin \+ clav/.test(G)&&T!=="INJ"){const amox={228.5:200,457:400,375:250,625:500,1000:875,156.25:125,312.5:250};if(parts.length===1&&amox[n])n=amox[n]}
 const pm=s.match(/\/\s*([\d.]*)\s*mL/i);if(pm)return {per:"mL",amt:n/(+pm[1]||1),u};
 const unit=/TAB/.test(T)?"tab":/CAP/.test(T)?"cap":/SUPP/.test(T)?"supp":/SACHET/.test(T)?"sachet":/INJ|VIAL/.test(T)?"vial":"unit";return {per:unit,amt:n,u}}
const fmtN=x=>+(+x).toFixed(x<1?2:x<10?1:0);
const frac=t=>{const w=Math.floor(t),r=+(t-w).toFixed(2),f={0.25:"¼",0.5:"½",0.75:"¾"}[r]||"";return (w?w:"")+(f||(w?"":"0"))};
/* the suggestion for one regimen */
function doseCalc(reg,wt,dd,strength,type,g,ga){let fq=FQN[reg.f]||[reg.f,1],n=fq[1]||1;const u=reg.u==="-"?"":reg.u;const out={freq:fq[0],reg,n};
 if(reg.mode==="neo"){if(!(wt>0)){out.warn="Enter the weight to calculate.";return out}let v=reg.v,useGA=false;if(/^GA\s/.test(v)){useGA=true;v=v.slice(3)}const gaw=num(ga)||40,pna=dd??0,pma=gaw+pna/7,key=useGA?gaw:pma;
  const row=v.split(";").map(x=>{const m=x.match(/^([\d.]+)-([\d.]+)(?:\/(\d+)-(\d+))?:([\d.]+)@(\d+)$/);return m?{a:+m[1],b:+m[2],pa:m[3]==null?0:+m[3],pb:m[4]==null?99999:+m[4],d:+m[5],h:+m[6]}:null}).filter(Boolean).find(r=>key>=r.a&&key<=r.b&&pna>=r.pa&&pna<=r.pb);
  if(!row){out.warn="No line for this gestation and age.";return out}const lab={6:"Every 6 hours",8:"Every 8 hours",12:"Every 12 hours",24:"Once a day (OD)",48:"Alternate days"}[row.h];fq=[lab||("Every "+row.h+" hours"),24/row.h];n=fq[1];out.freq=fq[0];out.n=n;if(!lab)out.warn="Every "+row.h+" hours: set the dose times by hand.";
  reg={...reg,mode:"d",v:String(row.d)};out.pre=(num(ga)?"":"Gestation not recorded, taken as term. ")+(useGA?`GA ${gaw} wk`:`PMA ${fmtN(pma)} wk`)+`, day ${pna} · ${row.d} ${u}/kg every ${row.h} h: `}
 if(reg.mode==="txt"){out.text=reg.v;out.how=reg.v;return out}
 if(reg.mode==="inf"){out.text=`${reg.v} ${u}`;out.how=`Infusion ${reg.v} ${u}`+(wt?infMix(reg,wt):"");return out}
 let amt,how;
 if(reg.mode==="age"||reg.mode==="wb"){const bands=reg.v.split(";").map(b=>{const i=b.indexOf(":");return [b.slice(0,i),b.slice(i+1)]});const hit=bands.find(([r])=>{if(reg.mode==="age")return inAge(r,dd);const [a,b]=r.split("-").map(Number);return wt>=a&&wt<b});if(!hit){out.warn=reg.mode==="age"?"No band for this age.":"Enter the weight.";return out}if(isNaN(+hit[1])){out.text=hit[1];out.how=hit[1];return out}amt=+hit[1];how=(reg.mode==="age"?"For age":"For "+wt+" kg")+": "+amt+" "+u}
 else if(reg.mode==="fix"){amt=+reg.v;how="Fixed "+amt+" "+u}
 else{if(!(wt>0)){out.warn="Enter the weight to calculate.";return out}const v=+reg.v;amt=reg.mode==="kd"?v*wt/n:v*wt;how=(out.pre||"")+(reg.mode==="kd"?`${v} ${u}/kg/day × ${wt} kg ÷ ${n} doses`:`${v} ${u}/kg × ${wt} kg`)}
 let cap="";if(reg.max&&amt>+reg.max){amt=+reg.max;cap="max "+reg.max+" "+u+" a dose"}if(reg.maxd&&amt*n>+reg.maxd){amt=+reg.maxd/n;cap="max "+reg.maxd+" "+u+" a day"}
 out.amt=amt;out.u=u;out.cap=cap;out.how=how+" = "+fmtN(amt)+" "+u+(cap?" (limited: "+cap+")":"");
 const st=strOf(strength,type,g);let text=fmtN(amt)+" "+u;
 if(st&&UCONV[st.u]&&UCONV[u]&&u!=="mL"){const need=amt*UCONV[u]/UCONV[st.u];
  if(st.per==="mL"){let ml=need/st.amt;const T=String(type).toUpperCase(),step=/DROPS/.test(T)?0.1:/INJ|IV|VIAL/.test(T)||reg.route==="IV"||reg.route==="IM"?(ml<1?0.01:0.1):ml>=2.5?0.5:0.1;let r=Math.round(ml/step)*step;if(reg.max&&r*st.amt*UCONV[st.u]/UCONV[u]>+reg.max*1.001)r=Math.floor(ml/step)*step;r=+r.toFixed(2);
   text=/INJ|IV|IM|SC/.test(reg.route+T)?`${fmtN(amt)} ${u} (${r} mL)`:`${r} mL`;out.vol=r+" mL";out.how+=` → ${r} mL of ${strength}`}
  else if(["tab","cap","supp","sachet"].includes(st.per)){const t=need/st.amt,step=st.per==="tab"?0.25:1,r=Math.round(t/step)*step;if(r<step){out.warn=`Less than ${st.per==="tab"?"¼":"1"} ${st.per} of ${strength}. Use a syrup or drops.`;text=fmtN(amt)+" "+u}else{text=`${frac(r)} ${st.per}`;out.how+=` → ${frac(r)} ${st.per} of ${strength}`;if(Math.abs(r-t)/t>0.2)out.warn=`Rounded to the nearest ${st.per==="tab"?"¼ tablet":st.per}: ${fmtN(r*st.amt)} ${st.u} instead of ${fmtN(need)}.`}}
  else if(st.per==="vial")out.how+=` (vial ${strength}: reconstitute and draw up ${fmtN(amt)} ${u})`}
 out.text=text;return out}
function infMix(reg,wt){if(/mg\/kg\/min/.test(reg.u))return `. With 10% dextrose: ${fmtN(wt*0.6)} mL/h gives 1 mg/kg/min, so 6 mg/kg/min = ${fmtN(wt*3.6)} mL/h.`;if(/mcg\/kg\/min/.test(reg.u)){const big=/^0\./.test(reg.v);const mg=+(wt*(big?0.3:3)).toFixed(2);return `. Mix ${mg} mg in 50 mL: 1 mL/h = ${big?"0.1":"1"} mcg/kg/min.`}if(/U\/kg\/h/.test(reg.u))return `. Mix 50 units in 50 mL NS (1 unit/mL): 0.1 U/kg/h = ${fmtN(wt*0.1)} mL/h.`;return ""}
const hsMaint=w=>w<=0?0:w<=10?100*w:w<=20?1000+50*(w-10):1500+20*(w-20);
/* HTML for the suggestion strip */
function doseStrip(g,strength,type,route,wt,dd,regI,ga){const D=dosesFor(g);if(!D)return "";const ok=D.regs.map((r,i)=>({r,i})).filter(x=>inAge(x.r.ages,dd));const list=ok.length?ok:D.regs.map((r,i)=>({r,i}));
 const rt=String(route||"").toUpperCase(),pref=list.find(x=>rt&&(x.r.route.toUpperCase()===rt||(rt==="ORAL"&&x.r.route==="Oral")))||list[0];const cur=list.find(x=>x.i===+regI)||pref;
 const c=doseCalc(cur.r,wt,dd,strength,type,g,ga);let extra="";if(/Holliday/.test(cur.r.v)&&wt)extra=` ${fmtN(hsMaint(wt))} mL/day = ${fmtN(hsMaint(wt)/24)} mL/h.`;
 return `<div class="dh">${list.length>1?`<select data-dhreg aria-label="Use">${list.map(x=>`<option value="${x.i}" ${x.i===cur.i?"selected":""}>${esc(x.r.ind)} · ${esc(x.r.route)}</option>`).join("")}</select>`:`<b>${esc(cur.r.ind)}</b>`}
 <span>${c.warn&&!c.text?esc(c.warn):`${esc(c.how||"")}${extra}${c.warn?` <b class="dw">${esc(c.warn)}</b>`:""}`}${cur.r.note?` · <i>${esc(cur.r.note)}</i>`:""}</span>${c.text&&cur.r.mode!=="txt"?`<button type="button" class="b" data-dhuse data-dose="${esc(c.text)}" data-freq="${esc(c.freq)}">Use ${esc(c.text)}, ${esc(c.freq.replace(/ \(.*\)/,""))}</button>`:""}</div>`}
/* prescription rows (OPD consultation, discharge medicines) */
function doseHints(d,wt,p){if(!d)return;const dd=p?days(p):null;d.querySelectorAll('[data-rows="rx"] .rw').forEach(w=>{const g=w.querySelector('[data-k="drug"]')?.value,old=w.querySelector(".dh"),key=[g,w.querySelector('[data-k="strength"]')?.value,w.querySelector('[data-k="type"]')?.value,w.querySelector('[data-k="route"]')?.value,wt,w.dataset.reg||""].join("|");
  if(w.dataset.dk===key)return;w.dataset.dk=key;const h=g?doseStrip(g,w.querySelector('[data-k="strength"]')?.value,w.querySelector('[data-k="type"]')?.value,w.querySelector('[data-k="route"]')?.value,wt,dd,w.dataset.reg,p?.ga):"";
  if(old)old.remove();if(!h)return;w.insertAdjacentHTML("beforeend",h);
  const di=w.querySelector('[data-k="dose"]'),b=w.querySelector("[data-dhuse]");if(di&&!di.value&&b&&!w.dataset.auto){w.dataset.auto="1";di.value=b.dataset.dose;const fi=w.querySelector('[data-k="freq"]');if(fi&&!fi.value)fi.value=b.dataset.freq}})}
/* IPD medicine order form */
function ipDoseHint(d,r,a){const el=d.querySelector("#f_dcalc");if(!el)return;const p=P(a.pid),wt=num(wtNow(a.pid)||a.wt),key=[r.drug,r.strength,r.type,r.route,wt,el.dataset.reg||""].join("|");if(el.dataset.dk===key)return;el.dataset.dk=key;
 const h=r.drug?doseStrip(r.drug,r.strength,r.type,r.route,wt,days(p),el.dataset.reg,p.ga):"";el.innerHTML=h?`<small>Weight ${wt?wt+" kg":"not recorded"}</small>${h}`:(r.drug?`<small>No dose suggestion for ${esc(r.drug)}. Add it in Dose master.</small>`:"")}
document.addEventListener("click",e=>{const b=e.target.closest("[data-dhuse]");if(!b)return;const w=b.closest(".rw"),f=b.closest("form");const set=(el,v)=>{if(el){el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}))}};
 if(w){set(w.querySelector('[data-k="dose"]'),b.dataset.dose);const fr=w.querySelector('[data-k="freq"]');if(fr&&[...fr.options].some(o=>o.value===b.dataset.freq))set(fr,b.dataset.freq)}
 else if(f){set(f.querySelector('[name="dose"]'),b.dataset.dose);const fr=f.querySelector('[name="freq"]');if(fr&&[...fr.options].some(o=>o.value===b.dataset.freq))set(fr,b.dataset.freq)}});
document.addEventListener("change",e=>{const s=e.target.closest("[data-dhreg]");if(!s)return;const w=s.closest(".rw")||s.closest("#f_dcalc");if(!w)return;w.dataset.reg=s.value;w.dataset.dk="";(s.closest("form")||document).dispatchEvent(new Event("input",{bubbles:true}))});
/* ---- Dose master (administrator) ---- */
function doseMaster(){const T=doseTable(),q=(qs||"").toLowerCase(),rows=[...T.values()].filter(x=>!q||x.g.toLowerCase().includes(q)).sort((a,b)=>a.g.localeCompare(b.g));
 return `<div class="row top"><h1 class="sp">Dose master</h1>${btn("dmNew","Add medicine","","p")}${btn("nav","Back","more")}</div>
 <p class="s">Weight-based dose suggestions used in OPD, IPD and discharge. Starting values are standard paediatric doses: check each one against your own formulary and change what you use differently. Suggestions never replace the doctor's check.</p>
 <input id="q" class="q" placeholder="Search medicine" aria-label="Search medicines" value="${esc(qs)}">
 <div id="list">${rows.map(x=>`<div class="li"><div><b>${esc(x.g)}</b>${x.own?` <span class="tag y">Edited</span>`:""}${x.regs.map(r=>`<div class="s">${esc(r.ind)} · ${esc(r.route)} · ${esc(dRegTxt(r))}</div>`).join("")}</div><div class="row">${btn("dmEd","Edit",x.g)}</div></div>`).join("")}</div>`}
const dRegTxt=r=>r.mode==="neo"?"Newborn: "+r.v.replace(/;/g," · ")+" (mg/kg@hours)":r.mode==="d"?`${r.v} ${r.u}/kg/dose, ${(FQN[r.f]||[r.f])[0]}`:r.mode==="kd"?`${r.v} ${r.u}/kg/day in ${(FQN[r.f]||[r.f,1])[1]} doses`:r.mode==="inf"?`${r.v} ${r.u}`:r.mode==="txt"?r.v:`${r.v.replace(/;/g," · ")} ${r.u==="-"?"":r.u}, ${(FQN[r.f]||[r.f])[0]}`+"";
function doseEdit(g){const D=g?dosesFor(g):null;form({t:g?"Doses · "+g:"Add medicine to Dose master",cls:"cons",ok:"Save",v:{g:D?.g||g||"",rows:D?D.regs.map(r=>({...r,max:r.max,maxd:r.maxd})):[{mode:"d",u:"mg",f:"TDS"}]},f:[
 {k:"g",l:"Generic name (as in the medicine list)",req:1,w:1},
 {k:"rows",t:"rows",l:"Dose lines",hint:"Mode d: dose per kg each time. kd: per kg per day, split into the doses of 'How often'. age: bands like 6m-2y:2.5;2y-6y:5. wb: weight bands like 0-15:30;15-23:45. Ages: 0d, 1m, 2y. Max per dose and per day in the same unit. Delete all lines to remove the medicine.",add:"Add line",
  c:[{k:"ind",l:"Use",w:2,m:4},{k:"route",l:"Route",m:2,o:["Oral","IV","IM","SC","Neb","Nasal","PR","Topical"]},{k:"mode",l:"Mode",m:2,o:DMODES.map(x=>x[0])},{k:"v",l:"Dose",m:2},{k:"u",l:"Unit",m:1,o:["mg","mcg","g","IU","U","mEq","mL","mcg/kg/min","mg/kg/min","mg/kg/h","U/kg/h","-"]},{k:"f",l:"How often",m:2,o:Object.keys(FQN)},{k:"max",l:"Max/dose",m:1},{k:"maxd",l:"Max/day",m:1},{k:"ages",l:"Ages",m:2},{k:"note",l:"Note",w:2,m:4}]}],
 save:async r=>{if(!isAdmin())return "Only the administrator can change doses.";const name=r.g.trim(),regs=(r.rows||[]).filter(x=>x.ind||x.v).map(x=>({ind:x.ind||"Usual dose",route:x.route||"Oral",mode:x.mode||"d",v:String(x.v||"").trim(),u:x.u||"mg",f:x.f||"OD",max:String(x.max||"").trim(),maxd:String(x.maxd||"").trim(),ages:String(x.ages||"").trim(),note:x.note||""}));
  for(const x of regs){if(x.mode==="neo"&&!/^(GA\s)?([\d.]+-[\d.]+(\/\d+-\d+)?:[\d.]+@\d+;?)+$/.test(x.v))return "Newborn line for “"+x.ind+"” should look like 0-29.99/0-7:5@48;30-99/0-999:4@24.";if(["d","kd","fix"].includes(x.mode)&&!(+x.v>0))return "Dose for “"+x.ind+"” must be a number.";if(x.ages&&!/^\S+-\S+$/.test(x.ages))return "Ages look like 1m-5y.";if((x.max&&isNaN(+x.max))||(x.maxd&&isNaN(+x.maxd)))return "Max values must be numbers."}
  const all0=parseDoses(DOSE0).get(normG(name)),nd={...(S.doses||{})};if(g&&normG(g)!==normG(name))nd[D.g]=[];nd[name]=regs;if(all0&&JSON.stringify(all0.regs)===JSON.stringify(regs))delete nd[name];
  const nS={...S,doses:nd};await db.doc("settings/main").set(nS);S=nS;DT=null;toast(regs.length?"Doses saved":"Removed from Dose master")}})}

/* ---- Duty roster: Day 9 am-8 pm, Night 8 pm-9 am. Off duty = no access (enforced by the database). ---- */
const DUTYL={pick:"Chooses shift at sign-in",free:"No limit",day:"Always day",roster:"Roster"},SHL={day:"Day",night:"Night",off:"Off"},SHC={day:"D",night:"N",off:"O"};
const DUTY={start:null,users:null,rows:null};
let DUTYEND=null;
async function dutyEndLoad(){if(!isAdmin())return;try{const {data}=await SB.from("duty").select("d").order("d",{ascending:false}).limit(1);DUTYEND=data&&data[0]?data[0].d:null;if(view==="home")render()}catch(e){}}
async function dutyLoad(){const s=DUTY.start||(DUTY.start=today()),e=addD(s,14);
 const [u,r,pk]=await Promise.all([SB.from("profiles").select("*").order("created_at"),SB.from("duty").select("*").gte("d",addD(s,-1)),SB.from("shift_picks").select("*").gte("d",addD(today(),-6)).order("at",{ascending:false})]);DUTY.picks=pk&&!pk.error?pk.data||[]:null;
 if(u.error){toast(u.error.message);return}
 DUTY.users=(u.data||[]).filter(x=>x.role!=="admin"&&x.role!=="pending"&&x.active);
 DUTY.rows={};for(const x of (r.data||[]).filter(x=>x.d<=e))DUTY.rows[x.user_id+"|"+x.d]=x.shift;
 DUTY.prev={};for(const x of (r.data||[]).filter(x=>x.d<s).sort((a,b)=>a.d<b.d?-1:1))DUTY.prev[x.user_id]=x.shift;
 if(view==="duty")render()}
const dutyDays=()=>Array.from({length:15},(_,i)=>addD(DUTY.start,i));
function dutyNow(u){if(u.duty_mode==="free")return "";if(u.duty_until&&new Date(u.duty_until)>new Date())return `<span class="tag g">Extra duty till ${esc(new Date(u.duty_until).toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit"}))}</span>`;return ""}
function pickSec(){const P=DUTY.picks;if(P==null)return "";const nm=id=>{const u=(DUTY.users||[]).find(x=>x.id===id);return u?(u.name||u.username||""):"Staff"},t=today(),tm=x=>new Date(x).toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit"});
 const by={};for(const x of P)(by[x.d]=by[x.d]||[]).push(x);const days=Object.keys(by).sort().reverse();
 return `<p class="s" style="max-width:75ch">Staff choose <b>Day</b> (9 am – 8 pm) or <b>Night</b> (8 pm – 9 am) when they sign in. Access: Day 9:00 am – 8:15 pm, Night 8:00 pm – 9:15 am (15 minutes for handover), then it closes. Back-to-back shifts need your <b>Extra duty</b>.</p>
 <h2 class="sec">Shifts chosen (attendance)</h2>${days.length?days.map(d=>`<div class="card" style="margin:6px 0"><b>${esc(d===t?"Today":fd(d))}</b>${["day","night"].map(sh=>{const L=by[d].filter(x=>x.shift===sh);return L.length?`<div style="margin-top:4px"><span class="tag ${sh==="day"?"y":"g"}">${sh==="day"?"Day":"Night"}</span> ${L.map(x=>esc(nm(x.user_id))+` <span class="s">signed in ${esc(tm(x.at))}</span>`).join(" · ")}</div>`:""}).join("")}</div>`).join(""):`<p class="s">No shifts chosen in the last 7 days.</p>`}`}
function dutyView(){if(!DUTY.users)return `<h1 class="top">Duty and attendance</h1><p class="s">Loading…</p>`;
 const row=u=>`<div class="li"><div class="sp"><b>${esc(u.name||u.username||"")}</b> <span class="s">${esc(ROLEL[u.role]||u.role)}</span> ${dutyNow(u)}<div>${dojTag(u)}</div></div>${btn("dExtra","Extra duty",u.id)}</div>`;
 return `<h1 class="top">Duty and attendance</h1>${pickSec()}<h2 class="sec">Extra duty</h2><p class="s">For an emergency or a swapped shift: lets a staff member in now for a few hours, even outside their shift or straight after another shift.</p>${DUTY.users.map(row).join("")}`}
function dutyViewOld(){if(!DUTY.users)return `<h1 class="top">Duty roster</h1><p class="s">Loading…</p>`;
 const D=dutyDays(),t=today(),R=DUTY.users.filter(u=>u.duty_mode==="roster"),O=DUTY.users.filter(u=>u.duty_mode!=="roster");
 const cell=(u,d)=>{const v=DUTY.rows[u.id+"|"+d]||"";return `<td class="${d===t?"dt":""}"><select class="dsel ${v}" data-du="${u.id}" data-dd="${d}" data-o="${v}" aria-label="${esc(u.name)} ${d}"><option value=""${v?"":" selected"}>·</option>${["day","night","off"].map(k=>`<option value="${k}"${v===k?" selected":""}>${SHC[k]}</option>`).join("")}</select></td>`};
 const head=`<tr><th class="dn">Staff</th>${D.map(d=>{const x=parse(d);return `<th class="${d===t?"dt":""}">${x.toLocaleDateString("en-IN",{weekday:"short"}).slice(0,2)}<br>${x.getDate()}</th>`}).join("")}</tr>`;
 const row=u=>`<tr><td class="dn"><b>${esc(u.name||u.username||"")}</b><div class="s">${esc(ROLEL[u.role]||u.role)} ${dutyNow(u)}</div><select class="dfill" data-df="${u.id}" aria-label="Set all 15 days for ${esc(u.name)}"><option value="">Set all…</option><option value="day">All Day</option><option value="night">All Night</option><option value="off">All Off</option></select></td>${D.map(d=>cell(u,d)).join("")}</tr>`;
 const mode=u=>`<div class="row" style="align-items:center;border-bottom:1px solid #e6e6e6;padding:8px 0;flex-wrap:nowrap"><div class="sp"><b>${esc(u.name||u.username||"")}</b> <span class="s">${esc(ROLEL[u.role]||u.role)}</span> ${dutyNow(u)}</div><select class="dmode" style="width:auto;flex:0 0 auto" data-dm="${u.id}" aria-label="Duty type for ${esc(u.name)}">${Object.entries(DUTYL).map(([k,l])=>`<option value="${k}"${u.duty_mode===k?" selected":""}>${l}</option>`).join("")}</select>${btn("dExtra","Extra duty",u.id)}</div>`;
 return `<div class="row top"><h1 class="sp">Duty and attendance</h1>${R.length?btn("dSave","Save roster","","p"):""}</div>${pickSec()}
${R.length?` <p class="s" style="max-width:75ch"><b>D</b> Day 9 am – 8 pm · <b>N</b> Night 8 pm – 9 am · <b>O</b> Off. Staff can use the system only during their duty, with 30 minutes before and after for handover. Outside it they are fully blocked. A blank day (·) carries on the shift before it. You are never limited.</p>
 <div class="row">${btn("dPrev","◀ Previous 15 days")}<b class="sp" style="text-align:center">${esc(fd(D[0]))} – ${esc(fd(D[14]))}</b>${btn("dNext","Next 15 days ▶")}</div>`:""}
 ${R.length?`<div class="tw dgrid"><table>${head}${R.map(row).join("")}</table></div><div class="row" style="margin-top:8px">${btn("dSwap","Make next 15 days (swap Day ↔ Night)")}<span class="s">Copies this roster to the next 15 days with Day and Night swapped. Then change only the people who differ, and save.</span></div>`:``}
 <h2 class="sec">Duty type</h2><p class="s"><b>Chooses shift at sign-in</b>: picks Day or Night when signing in and is blocked outside that shift. Roster: follows a roster table. Always day: 9 am – 8 pm every day. No limit: can sign in anytime. Extra duty lets someone in now for a few hours, for an emergency or a swapped shift.</p>
 ${DUTY.users.map(mode).join("")||`<p class="s">No staff yet.</p>`}`}
document.addEventListener("change",async e=>{const x=e.target,m=document.querySelector("#main");if(!m||!m.contains(x))return;
  if(x.classList.contains("dsel")){x.className="dsel "+x.value;return}
  if(x.dataset.df){m.querySelectorAll(`[data-du="${x.dataset.df}"]`).forEach(s=>{s.value=x.value;s.className="dsel "+x.value});x.value="";return}
  if(x.dataset.dm){const {error}=await SB.from("profiles").update({duty_mode:x.value}).eq("id",x.dataset.dm);if(error){toast(error.message);return}toast("Duty type saved");dutyLoad()}});
function dutyChanges(){return [...document.querySelectorAll("#main .dsel")].filter(s=>s.value!==s.dataset.o).map(s=>({user_id:s.dataset.du,d:s.dataset.dd,shift:s.value}))}
async function dutySave(){const ch=dutyChanges();if(!ch.length){toast("No changes");return}
 const up=ch.filter(c=>c.shift),del=ch.filter(c=>!c.shift);
 if(up.length){const {error}=await SB.from("duty").upsert(up,{onConflict:"user_id,d"});if(error)throw {msg:error.message}}
 for(const c of del){const {error}=await SB.from("duty").delete().eq("user_id",c.user_id).eq("d",c.d);if(error)throw {msg:error.message}}
 toast("Roster saved");await dutyLoad();dutyEndLoad()}
const DUTYACT={
 dSave:()=>dutySave(),
 dPrev:()=>{if(dutyChanges().length&&!arm("dp","Unsaved roster changes. Tap again to leave without saving."))return;DUTY.start=addD(DUTY.start,-15);DUTY.users=null;render();dutyLoad()},
 dNext:()=>{if(dutyChanges().length&&!arm("dn","Unsaved roster changes. Tap again to leave without saving."))return;DUTY.start=addD(DUTY.start,15);DUTY.users=null;render();dutyLoad()},
 dSwap:async()=>{if(dutyChanges().length){toast("Save this roster first.");return}
  const D=dutyDays(),R=DUTY.users.filter(u=>u.duty_mode==="roster"),sw={day:"night",night:"day",off:"off"},rows=[];
  const {data:ex}=await SB.from("duty").select("d").gte("d",addD(DUTY.start,15)).limit(1);
  if(ex&&ex.some(x=>x.d<=addD(DUTY.start,29))&&!arm("dsw","The next 15 days already have a roster. Tap again to replace it."))return;
  for(const u of R){let last=DUTY.prev[u.id]||"";D.forEach((d,i)=>{const v=DUTY.rows[u.id+"|"+d]||last;last=v;if(v)rows.push({user_id:u.id,d:addD(DUTY.start,15+i),shift:sw[v]})})}
  if(!rows.length){toast("Fill this roster first.");return}
  const {error}=await SB.from("duty").upsert(rows,{onConflict:"user_id,d"});if(error)throw {msg:error.message};
  DUTY.start=addD(DUTY.start,15);DUTY.users=null;render();await dutyLoad();dutyEndLoad();toast("Next 15 days made. Change anyone who differs, then save.")},
 dExtra:id=>{const u=DUTY.users.find(x=>x.id===id)||{};form({t:"Extra duty · "+(u.name||""),ok:"Allow",v:{h:"4"},f:[{k:"h",l:"Allow for",t:"select",o:["1","2","4","6","8","12","Stop extra duty"]},{t:"html",k:"n",h:`<p class="s">They can use the system from now until this time ends, even off duty.</p>`,w:1}],
  save:async r=>{const until=r.h==="Stop extra duty"?null:new Date(Date.now()+num(r.h)*3600e3).toISOString();const {error}=await SB.from("profiles").update({duty_until:until}).eq("id",id);if(error)return error.message;if(until)try{await put("payroll",{kind:"xtra",uid:id,name:u.name||"",d:today(),h:num(r.h)})}catch(e){}toast(until?"Extra duty allowed for "+r.h+" hours":"Extra duty stopped");dutyLoad()}})}
};
function dutyBanner(){if(!isAdmin()||!DUTYEND)return "";const left=diff(today(),DUTYEND);if(left>2)return "";
 return `<div class="card warn" style="margin-bottom:12px"><b>${left<0?"Duty roster ended on "+esc(fd(DUTYEND)):"Duty roster ends "+(left===0?"today":left===1?"tomorrow":"on "+esc(fd(DUTYEND)))}.</b> <span class="s">The last shifts carry on until you set the next 15 days.</span> ${btn("nav","Set next roster","duty","p")}</div>`}

/* ---- Activity log: before and after, and restore ---- */
const AUDTBL=["patients","visits","admissions","labs","bills","stock","fu","calls","refs","referrals","replies","vax","svcs","settings","indents","dists","purchases","disp","bedst","claims","closings","expenses","equip","payroll","quality"];
function audVal(v){if(v==null||v==="")return "—";const s=typeof v==="object"?JSON.stringify(v):String(v);return s.length>160?s.slice(0,160)+"…":s}
function audShow(id){const a=(ADM.audit||[]).find(x=>String(x.id)===String(id));if(!a)return;const o=a.old_doc||{},n=a.new_doc||{};
 const keys=[...new Set([...Object.keys(o),...Object.keys(n)])].filter(k=>k!=="upd"&&JSON.stringify(o[k])!==JSON.stringify(n[k]));
 const canR=isAdmin()&&a.old_doc&&AUDTBL.includes(a.tbl)&&a.action!=="insert";
 form({t:(TBL[a.tbl]||a.tbl)+" "+(a.action==="insert"?"added":a.action==="update"?"changed":"deleted")+" · "+(a.summary||""),ok:canR?"Restore the before version":"",
  f:[{t:"html",k:"h",w:1,h:`<p class="s">By <b>${esc(ADM.names[a.user_id]||"System")}</b> on ${esc(when(a.at))}</p>${a.old_doc||a.new_doc?`<div class="tw"><table><tr><th>Field</th><th>Before</th><th>After</th></tr>${keys.map(k=>`<tr><td>${esc(k)}</td><td>${esc(audVal(o[k]))}</td><td><b>${esc(audVal(n[k]))}</b></td></tr>`).join("")||`<tr><td colspan="3">No field changed.</td></tr>`}</table></div>`:`<p class="s">This change was made before history was switched on, so the old values were not kept.</p>`}${canR?`<p class="s">Restore puts the record back exactly as it was before this change. The restore itself is also logged.</p>`:""}`}],
  save:canR?async()=>{if(a.action==="delete"){const {error}=await SB.from(a.tbl).insert({id:a.row_id,doc:a.old_doc});if(error)return error.message}else{const {error}=await SB.from(a.tbl).update({doc:a.old_doc}).eq("id",a.row_id);if(error)return error.message}toast("Restored");ADM_LOAD.activity()}:null})}

/* ---- WhatsApp automatic reminders (Meta Cloud API). Sending happens in the database on a schedule. ---- */
const WA={st:null,log:null};
const WAK={followup:"Follow-up",vaccine:"Vaccine",ref_adm:"Doctor: admitted",ref_dis:"Doctor: discharged",test:"Test"};
const WAC={sent:"g","sending":"y",queued:"y",held:"y","not connected":"",failed:"r",skipped:""};
async function waLoad(){const [s,l]=await Promise.all([SB.rpc("wa_status"),SB.from("wa_log").select("*").order("id",{ascending:false}).limit(300)]);
 WA.st=s.error?{err:s.error.message}:s.data||{};WA.log=l.error?[]:(l.data||[]);if(view==="whatsapp")render()}
function waView(){const s=WA.st;if(!s)return `<h1 class="top">WhatsApp reminders</h1><p class="s">Loading…</p>`;
 if(s.err)return `<h1 class="top">WhatsApp reminders</h1><div class="card warn">The WhatsApp part of the database isn't set up yet. (${esc(s.err)})</div>`;
 const ok=s.token&&s.phone,t=today(),L=WA.log||[],tdy=L.filter(x=>String(x.created_at).slice(0,10)===t);
 const cnt=k=>tdy.filter(x=>x.status===k).length;
 const tick=(b,y,n)=>`<span class="tag ${b?"g":"r"}">${b?"✓ "+y:"✗ "+n}</span>`;
 return `<div class="row top"><h1 class="sp">WhatsApp reminders</h1>${btn("waRun","Send today's reminders now","",ok&&s.auto?"p":"")}${btn("waTest","Send a test message")}</div>
 <div class="card"><h3>Connection</h3><div class="row" style="flex-wrap:wrap;gap:6px">${tick(s.token,"Access token saved","Access token missing")}${tick(s.phone,"Phone number ID saved","Phone number ID missing")}${tick(s.jobs>=3,"Daily schedule on","Schedule missing")}${tick(s.auto,"Automatic sending ON","Automatic sending OFF")}</div>
  <div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">${btn("waAuto",s.auto?"Turn automatic sending off":"Turn automatic sending on","",s.auto?"":"p")}<label class="s">Language for parents <select id="walang" aria-label="Language for parents"><option value="en"${s.lang==="en"?" selected":""}>English</option><option value="kn"${s.lang==="kn"?" selected":""}>Kannada</option></select></label></div>
  ${ok?"":`<p class="s" style="margin-top:8px">The token and phone number ID are kept in your Supabase Vault, never in the app. Follow the setup guide, then come back here.</p>`}</div>
 <div class="card"><h3>What goes out</h3><ul class="s" style="margin:4px 0 0 18px;line-height:1.7"><li><b>10:00 AM daily:</b> follow-up visits due tomorrow, and vaccines due in 3 days (one message per child).</li><li><b>At once:</b> the referring doctor, the moment their patient's admission is saved, and again at discharge. Two messages per patient, no more. Between 10 PM and 8 AM they wait and go at 8 AM.</li><li>Only to families who said <b>Yes</b> to WhatsApp reminders, and doctors only when the family said <b>Yes</b> to sharing. Change it in the patient's registration.</li><li>No diagnosis or medicines are ever written in these messages. Nobody gets the same reminder twice, and old reminders are never sent late.</li></ul></div>
 ${waSbCard()}
 <h2 class="sec">Today: ${tdy.length} message${tdy.length===1?"":"s"} · ${cnt("sent")} sent · ${cnt("failed")} failed${cnt("not connected")?" · "+cnt("not connected")+" waiting for connection":""}</h2>
 ${L.length?`<div class="tw"><table><tr><th>When</th><th>Type</th><th>To</th><th>Patient</th><th>Status</th></tr>${L.map(x=>`<tr><td>${esc(when(x.created_at))}</td><td>${esc(WAK[x.kind]||x.kind)}</td><td>${esc(x.to_phone)}</td><td>${x.pid?esc(P(x.pid).name||""):""}${x.params&&x.kind!=="test"?`<div class="s">${esc((x.params||[]).slice(1).join(" · "))}</div>`:""}</td><td><span class="tag ${WAC[x.status]||""}">${esc(x.status)}</span>${x.error?`<div class="s" style="color:var(--bad)">${esc(x.error)}</div>`:""}</td></tr>`).join("")}</table></div>`:`<p class="s">No messages yet.</p>`}`}
document.addEventListener("change",async e=>{if(e.target.id!=="walang")return;await mut("settings","main",d=>{d.waLang=e.target.value});toast("Parents will get "+(e.target.value==="kn"?"Kannada":"English")+" messages");waLoad()});
const WAACT={
 waRun:async()=>{const {data,error}=await SB.rpc("wa_run_now");if(error)throw {msg:error.message};toast((data.queued||0)+" new reminder(s) found, "+(data.sending||0)+" sending");setTimeout(waLoad,4000)},
 waAuto:async()=>{const on=!(WA.st&&WA.st.auto);if(on&&!(WA.st.token&&WA.st.phone)){toast("Save the access token and phone number ID in Supabase Vault first.");return}
  if(on&&!arm("waon","Automatic WhatsApp messages will start going to families and doctors. Tap again to turn on."))return;
  await mut("settings","main",d=>{d.waAuto=on?"true":"false"});toast(on?"Automatic sending is ON":"Automatic sending is OFF");waLoad()},
 waTest:()=>form({t:"Send a test WhatsApp",ok:"Send test",f:[{t:"html",k:"i",w:1,h:"<p class=\"s\">Sends Meta's ready-made <b>hello_world</b> message to one number, to check the connection. Use your own mobile.</p>"},{k:"ph",l:"Mobile number",t:"tel",req:1,d:ME.phone||""}],
  save:async r=>{const {error}=await SB.rpc("wa_test",{p_phone:r.ph});if(error)return error.message;toast("Test sent. Check the phone in a minute; the result shows below.");setTimeout(waLoad,5000)}})
};

/* ---- Bed board: every bed at a glance, live. Bed status (cleaning, reserved, not in use) is kept in table bedst. ---- */
const BST={clean:["Cleaning","y"],resv:["Reserved","b"],block:["Not in use","x"]};
const bedKey=(w,b)=>(w+"__"+b).replace(/[^A-Za-z0-9_-]/g,"_");
let bbW="All",bbTv=false,bbHide=false,bbF="All",bbQ="";try{bbHide=localStorage.getItem("bbHide")==="1"}catch(e){}
const admStart=a=>(a.date||"")+" "+(a.time||"00:00");
const admEnd=a=>a.out?a.out+" "+(a.otime||"12:00"):"";
/* status of a free bed: a manual status counts until the next admission to that bed;
   a bed left by a patient in the last 12 hours shows Cleaning until someone marks it ready */
function bedSt(w,b){const x=(D.bedst||{})[bedKey(w,b)],A=all("admissions").filter(a=>a.ward===w&&a.bed===b),lastIn=A.map(admStart).sort().pop()||"",
  lastOut=A.filter(a=>a.out).map(admEnd).sort().pop()||"",nowS0=nowS();
 if(x&&x.st&&x.st!=="ready"&&(x.at||"")>lastIn)return {st:x.st,note:x.note||"",at:x.at,by:x.by};
 if(lastOut&&(!x||(x.at||"")<lastOut)){const h=(new Date(nowS0.replace(" ","T"))-new Date(lastOut.replace(" ","T")))/36e5;if(h>=0&&(h<12||lastOut>=HK_START))return {st:"clean",note:"Patient left "+lastOut.slice(11,16),auto:1}}
 return null}
const ini=n=>String(n||"").split(/\s+/).filter(Boolean).map(x=>x[0].toUpperCase()).join(".")+".";
function bbTile(W,b,t){const a=occ(W,b);
 if(a){const p=P(a.pid),eq=(a.equip||[]).filter(e=>!e.stop).map(e=>e.name),v=typeof vitDue==="function"?vitDue(a):null,c=openClaim(a.id),nm=bbTv&&bbHide?ini(p.name):p.name;
  const m=bbTv?null:admMoney(a),rf=admRef(a);
  const pw=pewsOn(a)?pewsLast(a):null,cr=critOpen().some(l=>l.pid===a.pid);
  const tags=[cr?`<i class="bt r">Critical lab</i>`:"",pw&&pw.tot>=2?`<i class="bt ${pw.tot>=4?"r":"y"}">PEWS ${pw.tot}</i>`:"",m&&m.due>0?`<i class="bt r">Due ${inr(m.due)}</i>`:"",a.plan?`<i class="bt g">Discharge today</i>`:"",...eq.map(e=>`<i class="bt r">${esc(e)}</i>`),c?`<i class="bt b">${esc(c.type==="Government scheme"?"Scheme":"Cashless")}</i>`:"",a.pkg?`<i class="bt p">Package</i>`:"",v&&v.cls?`<i class="bt ${v.cls==="r"?"r":"y"}">${v.cls==="r"?"Vitals overdue":"Vitals due"}</i>`:""].join("");
  return `<button class="bb on ${W==="NICU"?"n":W==="PICU"?"pc":""}" data-a="ipd" data-id="${esc(a.id)}"><span class="bn">${esc(b)}</span><b>${esc(nm)}</b><em>${bbTv&&bbHide?"":esc(age(p))+" · "}${esc(a.ip||"")} · Day ${diff(a.date,t)+1}</em>${a.doctor&&!bbTv?`<em>${esc(String(a.doctor).replace(/^Dr\.?\s*/,"Dr "))}</em>`:""}${!bbTv?`<em class="s2">Ref: ${esc(rf||"Self")}${p.phone?" · "+esc(p.phone):""}</em>`:""}<span class="bts">${tags}</span></button>`}
 const s=bedSt(W,b),lab=s?BST[s.st]:null;
 return `<button class="bb ${s?"st-"+s.st:"free"}" data-a="bedSet" data-id="${esc(W+"|"+b)}"${bbTv?" disabled":""}><span class="bn">${esc(b)}</span><b>${lab?lab[0]:"Free"}</b>${s&&s.note?`<em>${esc(s.note)}</em>`:lab?"":`<em>Ready</em>`}</button>`}
function bbKind(W,b){const a=occ(W,b);if(a)return "on";const s=bedSt(W,b);return s?s.st:"free"}
function bbMatch(W,b){const k=bbKind(W,b),a=occ(W,b);if(bbF==="Occupied"&&k!=="on")return false;if(bbF==="Vacant"&&k!=="free")return false;if(bbF==="Cleaning"&&k!=="clean")return false;if(bbF==="Reserved"&&k!=="resv")return false;if(bbF==="Not in use"&&k!=="block")return false;if(bbF==="Discharge today"&&!(a&&a.plan))return false;if(bbF==="Due"&&!(a&&admMoney(a).due>0))return false;
 const q=bbQ.trim().toLowerCase();if(q){const p=a?P(a.pid):{};if(![b,p.name,p.uhid,a&&a.ip].some(x=>String(x||"").toLowerCase().includes(q)))return false}return true}
function bbCounts(){const t=today();let tot=0,on=0,free=0,cl=0,oth=0;for(const W of WALL())for(const b of beds(W)){tot++;if(occ(W,b)){on++;continue}const s=bedSt(W,b);if(!s)free++;else if(s.st==="clean")cl++;else oth++}
 const ad=inAdm();return {tot,on,free,cl,oth,plan:ad.filter(a=>a.plan).length,adm:all("admissions").filter(a=>a.date===t).length,dis:all("admissions").filter(a=>a.out===t).length}}
function bbView(){const t=today(),c=bbCounts(),WS=WALL().filter(x=>beds(x).length),show=bbW==="All"?WS:WS.filter(x=>x===bbW);
 const head=bbTv?`<div class="row top"><h1 class="sp">Teggi Hospital · Beds</h1><b class="bbclk">${new Date().toLocaleString("en-IN",{weekday:"short",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}</b><button class="b" data-a="bbHide">${bbHide?"Show names":"Hide names"}</button><button class="b p" data-a="bbTv">Exit TV mode</button></div>`
  :`<div class="row top"><div class="sp"><h1>Bed board</h1><small>Updates by itself. Tap a patient to open the IPD page; tap a free bed to admit or change its status.</small></div><button class="b" data-a="bbTv">TV mode</button>${btn("wardEd","Edit wards & beds")}${btn("newadm","Admit","","o")}</div>`;
 return `${head}<div class="kp bbk"><div><b>${c.on} of ${c.tot}</b><span>beds in use</span></div><div><b>${c.free}</b><span>free and ready</span></div><div><b>${c.cl}</b><span>cleaning</span></div><div><b>${c.plan}</b><span>discharges planned</span></div></div>
 ${bbTv?"":bbFilters()}<div class="row" style="margin-top:8px;gap:12px"><small>Today: ${c.adm} admitted · ${c.dis} discharged${c.oth?" · "+c.oth+" reserved or not in use":""}</small><span class="sp"></span>${bbTv?"":`<div class="tabs sub" style="margin:0">${["All",...WS].map(w=>`<button class="b" aria-pressed="${bbW===w}" data-a="bbW" data-id="${esc(w)}">${esc(w)}</button>`).join("")}</div>`}</div>
 ${show.map(W=>{const B=beds(W),n=B.filter(b=>occ(W,b)).length,V=bbTv?B:B.filter(b=>bbMatch(W,b));return V.length?`<section class="bbw"><h2>${esc(W)} <small>${n} of ${B.length} in use</small></h2><div class="bbg">${V.map(b=>bbTile(W,b,t)).join("")}</div></section>`:""}).join("")||`<p class="empty">No beds match.</p>`}
 <div class="row bbleg" style="margin-top:16px"><small><i class="bt g">Discharge today</i> <i class="bt r">Equipment in use</i> <i class="bt b">Cashless / scheme</i> <i class="bt p">Package</i> <i class="bt y">Vitals due</i> <i class="bt r">Due: running charges more than the advance</i></small></div>`}
function bedSetForm(id){const [W,b]=id.split("|"),s=bedSt(W,b),cur=s?s.st:"ready";
 form({t:W+", bed "+b,ok:"Save",v:{st:cur==="clean"&&s.auto?"clean":cur,note:s&&!s.auto?s.note:""},f:[{t:"html",k:"i",w:1,h:`<p>${s?`Now: <b>${BST[s.st][0]}</b>${s.note?" · "+esc(s.note):""}${s.by?` <span class="s">(${esc(s.by)})</span>`:""}`:"Now: <b>Free and ready</b>"}</p>${ok("bedadm")?`<p style="margin-top:8px"><button type="button" class="b o" data-f="adm">Admit a patient to this bed</button></p>`:""}${s&&s.st==="clean"?`<p style="margin-top:8px"><button type="button" class="b p" data-f="hkr">Cleaned, bed ready</button></p>`:""}`},
  {k:"st",l:"Bed status",t:"select",o:[["ready","Free and ready"],["clean","Cleaning"],["resv","Reserved"],["block","Not in use (repair, no staff…)"]]},{k:"note",l:"Note",ph:"e.g. Reserved for Dr. Patil's patient, 4 PM",w:1}],
  act:(k,r,d,shut)=>{if(k==="adm"){shut();A.bedadm(id)}if(k==="hkr"){shut();hkBedReady(id)}},
  save:async r=>{if(occ(W,b))return "This bed now has a patient.";if(s&&s.st==="clean"&&r.st==="ready"){const now=nowS(),from=hkLeft(W,b,s);await put("quality",{kind:"bedcl",d:now.slice(0,10),ward:W,bed:b,from:from||"",at:now,mins:from?Math.max(0,Math.round((new Date(now.replace(" ","T"))-new Date(from.replace(" ","T")))/6e4)):null,who:"",by:ME.name||op})}await put("bedst",{id:bedKey(W,b),ward:W,bed:b,st:r.st,note:r.st==="ready"?"":r.note,at:nowS(),by:ME.name||op});toast(W+", bed "+b+": "+(r.st==="ready"?"free and ready":BST[r.st][0].toLowerCase()))}})}
function bbFilters(){const L=[];for(const W of WALL())for(const b of beds(W))L.push([W,b]);const c=f=>{const o=bbF;bbF=f;const n=L.filter(([W,b])=>{const q=bbQ;bbQ="";const r=bbMatch(W,b);bbQ=q;return r}).length;bbF=o;return n};
 return `<div class="row" style="margin-top:10px;gap:6px">${["All","Occupied","Vacant","Cleaning","Reserved","Not in use","Discharge today","Due"].map(f=>{const n=c(f);return f!=="All"&&!n&&bbF!==f?"":`<button class="b bbf" aria-pressed="${bbF===f}" data-a="bbF" data-id="${f}">${f} <b>${n}</b></button>`}).join("")}<span class="sp"></span><input id="bbq" type="search" placeholder="Search bed, name, UHID, IP no" aria-label="Search beds" value="${esc(bbQ)}" style="max-width:260px;min-height:40px;border:1px solid var(--line);border-radius:10px;padding:4px 10px"></div>`}
let bbT;document.addEventListener("input",e=>{if(e.target.id!=="bbq")return;bbQ=e.target.value;clearTimeout(bbT);bbT=setTimeout(()=>{const pos=e.target.selectionStart;render();const n=document.getElementById("bbq");if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}},300)});
setInterval(()=>{if(view==="wards"&&!document.querySelector("dialog[open]")&&document.activeElement?.id!=="bbq")render()},60000);
const BB={
 bedSet:id=>bedSetForm(id),
 bbW:id=>{bbW=id;render()},
 bbF:id=>{bbF=id;render()},
 bbTv:()=>{bbTv=!bbTv;document.body.classList.toggle("tv",bbTv);if(bbTv&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});else if(!bbTv&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});render()},
 bbHide:()=>{bbHide=!bbHide;try{localStorage.setItem("bbHide",bbHide?"1":"0")}catch(e){}render()}
};
document.addEventListener("fullscreenchange",()=>{if(!document.fullscreenElement&&bbTv){bbTv=false;document.body.classList.remove("tv");render()}});

/* ---- TPA, insurance and government scheme claims (table: claims) ---- */
const CST=["Pre-auth sent","Query raised","Pre-auth approved","Enhancement sent","Final approval","Claim filed","Settled","Rejected","Withdrawn"];
const CSTC={"Pre-auth sent":"y","Query raised":"r","Pre-auth approved":"g","Enhancement sent":"y","Final approval":"g","Claim filed":"y","Settled":"g","Rejected":"r","Withdrawn":""};
const CTYPE=["Insurance (TPA)","Insurance (direct)","Government scheme","Corporate"];
const CDOCS=["Pre-auth form","Insurance / scheme card","Patient ID proof","Doctor's notes","Investigation reports","Discharge summary","Final bill","Pharmacy bills","Signed claim form"];
const INS0=["Ayushman Bharat – Arogya Karnataka (AB-ArK)","Star Health","Niva Bupa","Care Health","HDFC ERGO","ICICI Lombard","New India Assurance","United India","National Insurance","Oriental Insurance","Bajaj Allianz","Tata AIG"];
const TPA0=["Medi Assist","MD India","Paramount","Raksha","Health India","Vidal Health","FHPL","Heritage","Ericson","Park Mediclaim"];
const cOpen=c=>!["Settled","Rejected","Withdrawn"].includes(c.st);
const openClaim=aid=>aid&&all("claims").find(c=>c.aid===aid&&cOpen(c));
const claimOf=aid=>all("claims").filter(c=>c.aid===aid).sort((x,y)=>(x.upd||"")<(y.upd||"")?1:-1)[0];
const cExp=c=>num(c.fin)||num(c.appr);
const cPend=c=>c.st==="Settled"||c.st==="Rejected"||c.st==="Withdrawn"?0:Math.max(0,r2(cExp(c)-num(c.settled)-num(c.tds)));
const cLast=c=>((c.log||[]).slice(-1)[0]||{}).at||c.upd||"";
const cAge=c=>diff(String(cLast(c)).slice(0,10)||today(),today());
const cStale=c=>cOpen(c)&&cAge(c)>(c.st==="Claim filed"?30:c.st==="Query raised"?2:7);
const tpaStale=()=>all("claims").filter(cStale);
const admBill=aid=>all("bills").filter(b=>b.aid===aid&&!b.void&&b.kind!=="pharmacy"&&!b.interim);
let ctab="Open";
function tpaView(){const C=all("claims"),t=today();
 const sets={"Open":C.filter(cOpen),"Waiting for payment":C.filter(c=>c.st==="Claim filed"||c.st==="Final approval"),"Needs follow-up":C.filter(cStale),"Settled":C.filter(c=>c.st==="Settled"),"All":C};
 const L=(sets[ctab]||[]).slice().sort((x,y)=>cLast(x)<cLast(y)?1:-1),pend=C.reduce((s,c)=>s+cPend(c),0),mon=C.filter(c=>c.st==="Settled"&&String(c.paidOn||"").slice(0,7)===t.slice(0,7)).reduce((s,c)=>s+num(c.settled),0);
 return `<div class="row top"><div class="sp"><h1>TPA &amp; schemes</h1><small>Cashless insurance and government scheme claims, from pre-authorisation to payment.</small></div>${btn("tpaNew","New claim","","p")}</div>
 <div class="kp"><div><b>${sets.Open.length}</b><span>open claims</span></div><div><b>${inr(pend)}</b><span>approved, not yet received</span></div><div><b>${sets["Needs follow-up"].length}</b><span>need follow-up</span></div><div><b>${inr(mon)}</b><span>received this month</span></div></div>
 <div class="tabs sub" style="margin-top:14px">${Object.keys(sets).map(k=>`<button class="b" aria-pressed="${ctab===k}" data-a="ctab" data-id="${esc(k)}">${esc(k)} (${sets[k].length})</button>`).join("")}</div>
 ${L.length?`<div class="tw"><table class="vt"><tr><th>Patient</th><th>Insurer / scheme</th><th>Status</th><th style="text-align:right">Approved</th><th style="text-align:right">Received</th><th style="text-align:right">Pending</th><th>Last update</th><th></th></tr>${L.map(c=>{const a=D.admissions[c.aid]||{},g=cAge(c);return `<tr><td><b>${esc(P(c.pid).name||"")}</b><div class="s">${esc(a.ip||"")}${a.date?" · "+esc(fd(a.date)):""}${a.out?" to "+esc(fd(a.out)):a.date?" · in ward":""}</div></td><td>${esc(c.ins||"")}${c.tpa?`<div class="s">TPA: ${esc(c.tpa)}</div>`:""}${c.preauth?`<div class="s">Pre-auth ${esc(c.preauth)}</div>`:""}</td><td><span class="tag ${CSTC[c.st]||""}">${esc(c.st)}</span></td><td style="text-align:right">${cExp(c)?inr(cExp(c)):"–"}</td><td style="text-align:right">${num(c.settled)?inr(num(c.settled)):"–"}</td><td style="text-align:right">${cPend(c)?`<b>${inr(cPend(c))}</b>`:"–"}</td><td>${esc(fd(String(cLast(c)).slice(0,10)))}<div class="s" ${cStale(c)?'style="color:var(--bad);font-weight:600"':""}>${g?g+" day"+(g>1?"s":"")+" ago":"today"}${cStale(c)?" · follow up":""}</div></td><td>${btn("tpaUp","Update",c.id)}</td></tr>`}).join("")}</table></div>`:`<p class="empty">No claims here.</p>`}
 <p class="s" style="margin-top:12px">Follow-up is flagged when a pre-auth has no reply for 7 days, a query is unanswered for 2 days, or a filed claim is unpaid after 30 days.</p>`}
function tpaPick(){const L=all("admissions").filter(a=>!a.out||a.out>=addD(today(),-90)).filter(a=>!openClaim(a.id)).sort((x,y)=>x.date<y.date?1:-1);
 if(!L.length){toast("No admissions in the last 90 days without a claim.");return}
 form({t:"New claim: choose the admission",ok:"Next",f:[{k:"aid",l:"Admission",t:"select",w:1,o:L.map(a=>[a.id,P(a.pid).name+" · "+(a.ip||"")+" · "+fd(a.date)+(a.out?" to "+fd(a.out):" (in ward)")])}],save:async r=>{setTimeout(()=>claimForm(null,r.aid),50)}})}
function claimForm(c,aid){const a=D.admissions[c?c.aid:aid];if(!a){toast("Admission not found.");return}const p=P(a.pid),bl=admBill(a.id),bt=bl.reduce((s,b)=>s+net(b),0),old=c||{};
 const used=[...new Set(all("claims").map(x=>x.ins).filter(Boolean))],usedT=[...new Set(all("claims").map(x=>x.tpa).filter(Boolean))];
 form({t:(c?"Claim":"New claim")+" · "+p.name+" · "+(a.ip||""),ok:"Save",v:{type:"Insurance (TPA)",st:"Pre-auth sent",claimed:bt?bt:"",...old,docs:old.docs||[]},tabs:[["c","Claim"],["m","Amounts"],["d","Documents"],["h","History"]],
  f:[{k:"type",sec:"c",l:"Type",t:"select",o:CTYPE},{k:"st",sec:"c",l:"Status",t:"select",o:CST},{k:"ins",sec:"c",l:"Insurer / scheme",req:1,list:[...used,...INS0]},{k:"tpa",sec:"c",l:"TPA (if any)",list:[...usedT,...TPA0]},
   {k:"policy",sec:"c",l:"Policy / card number"},{k:"member",sec:"c",l:"Policy holder"},{k:"preauth",sec:"c",l:"Pre-auth / claim number"},{k:"cph",sec:"c",l:"TPA desk phone / email"},
   {k:"note",sec:"c",l:"Note for this update",t:"area",w:1,ph:"e.g. Query: ICP of day 2 asked. Sent on mail.",d:""},
   {k:"est",sec:"m",l:"Estimate sent ₹",t:"num"},{k:"appr",sec:"m",l:"Pre-auth approved ₹",t:"num"},{k:"fin",sec:"m",l:"Final approval ₹",t:"num",hint:"Total the insurer agreed to pay after discharge (pre-auth plus enhancements)."},
   {k:"claimed",sec:"m",l:"Final bill claimed ₹",t:"num",hint:bt?"IPD bill"+(bl.length>1?"s":"")+" for this stay: "+inr(bt):"No IPD final bill yet."},
   {k:"settled",sec:"m",l:"Amount received ₹",t:"num"},{k:"tds",sec:"m",l:"TDS deducted ₹",t:"num"},{k:"utr",sec:"m",l:"UTR / cheque number"},{k:"paidOn",sec:"m",l:"Received on",t:"date"},
   {t:"html",k:"pm",sec:"m",w:1,h:`<div class="devh">When you save the amount received, it is added to the IPD bill as a ${esc(old.type==="Government scheme"?"Scheme":"Cashless")} payment, so the bill's due goes down. Don't also enter it as "Paid now" on the bill.</div>`},
   {k:"docs",sec:"d",l:"Documents sent",t:"checks",o:CDOCS},
   {t:"html",k:"lg",sec:"h",w:1,h:(old.log||[]).length?`<div class="tw"><table><tr><th>When</th><th>Status</th><th>Note</th><th>By</th></tr>${old.log.slice().reverse().map(x=>`<tr><td>${esc(fd(String(x.at).slice(0,10)))} ${esc(String(x.at).slice(11,16))}</td><td>${esc(x.st||"")}${x.amt?`<div class="s">${esc(x.amt)}</div>`:""}</td><td>${esc(x.note||"")}</td><td>${esc(x.by||"")}</td></tr>`).join("")}</table></div>`:"<p class='s'>No updates yet.</p>"}],
  save:async r=>{for(const k of ["appr","fin","settled","tds"])if(r[k]&&isNaN(+r[k]))return "Amounts must be numbers.";
   if(num(r.settled)&&!r.paidOn)return "Enter the date the money was received.";
   if(r.st==="Settled"&&!num(r.settled))return "Enter the amount received before marking it Settled.";
   const amtCh=["est","appr","fin","claimed","settled","tds"].filter(k=>num(r[k])!==num(old[k])).map(k=>({est:"Estimate",appr:"Approved",fin:"Final approval",claimed:"Claimed",settled:"Received",tds:"TDS"})[k]+" "+inr(num(r[k]))).join(", ");
   const log=[...(old.log||[])];if(!c||r.st!==old.st||r.note||amtCh)log.push({at:nowS(),st:r.st,note:r.note,amt:amtCh,by:ME.name||op});
   const {note,...k}=r;const doc={...old,...k,est:num(r.est)||"",appr:num(r.appr)||"",fin:num(r.fin)||"",claimed:num(r.claimed)||"",settled:num(r.settled)||"",tds:num(r.tds)||"",aid:a.id,pid:a.pid,log};
   if(num(r.settled)&&r.st!=="Settled"&&r.st!=="Rejected")doc.st="Settled";
   const id=await put("claims",doc);
   const got=r2(num(r.settled)+num(r.tds)),posted=r2(num(old.posted)),add=r2(got-posted);
   if(add!==0){const b=admBill(a.id).find(b=>!b.part)||admBill(a.id)[0];
    if(b){const mode=r.type==="Government scheme"?"Scheme":"Cashless";await mut("bills",b.id,d=>{d.pays=[...(d.pays||[]),{amt:add,mode,date:r.paidOn||today(),note:(r.ins||"Insurer")+" payment"+(r.utr?" · UTR "+r.utr:"")+(num(r.tds)&&!num(old.tds)?" (incl. TDS "+inr(num(r.tds))+")":"")}];d.due=r2(net(d)-paid(d))});await mut("claims",id,d=>{d.posted=got;d.bill=b.id});
     const bb=D.bills[b.id];toast("Saved. "+inr(add)+" added to bill "+b.no+(bb&&num(bb.due)>0?". Still due from family: "+inr(bb.due):bb&&num(bb.due)<0?". The bill is now overpaid by "+inr(-bb.due):". Bill fully paid."));return}
    toast("Saved. No IPD final bill yet: the payment will be added to it when you save this claim after the bill is made.");return}
   toast(c?"Claim updated":"Claim started")}})}
const TPAACT={
 tpaNew:()=>tpaPick(),
 tpaUp:id=>claimForm(D.claims[id]),
 tpa1:aid=>{const c=openClaim(aid)||claimOf(aid);claimForm(c||null,aid)},
 ctab:id=>{ctab=id;render()}
};

/* ---- Packages: fixed-price IPD packages (e.g. normal delivery) and OPD packages (e.g. first-year vaccines) ---- */
const PKINC=[["Bed","Bed charges"],["Room","Room charges"],["Doctor visit","Doctor visits"],["Nursing","Nursing care"],["Equipment","Equipment (oxygen, warmer…)"],["Procedure","Procedures"],["Lab","Lab tests and X-ray"],["Service","Services"],["Vaccine","Vaccines"]];
const pkAll=()=>(S.pkgs||[]);
const pkOn=k=>k&&!k.off;
const pkNorm=x=>String(x||"").toLowerCase().replace(/^vaccine:\s*/,"").replace(/[^a-z0-9]/g,"");
const pkActive=p=>(p&&p.pkgs||[]).filter(x=>!x.void&&(!x.till||x.till>=today()));
function pkFind(pid,name){const n=pkNorm(name);if(!n)return null;for(const k of pkActive(P(pid)))for(let i=0;i<(k.items||[]).length;i++){const it=k.items[i],m=pkNorm(it.n);if(m&&(n===m||n.startsWith(m))&&num(it.used)<num(it.q))return {k,i,it}}return null}
const pkgConsult=pid=>!!pkFind(pid,"OPD consultation");
/* IPD draft bill: one package line; the days it includes are taken off each daily charge */
function pkgApply(a,items){const k=a.pkg,inc=new Set(k.inc||[]),n=num(k.days),used={},out=[{name:"Package: "+k.name+(n?" ("+n+" day"+(n>1?"s":"")+")":""),head:"Package",dt:drng(a.date,a.date),qty:1,rate:num(k.price)}];
 const cat=i=>i.head==="Bed"?(/^Room/.test(i.name)?"Room":"Bed"):i.head;
 for(const i of items){const c=cat(i);if(!inc.has(c)){out.push(i);continue}if(c==="Procedure"||n<=0)continue;
  const key=c==="Equipment"?"eq:"+i.name:c,left=Math.max(0,n-(used[key]||0)),cov=Math.min(num(i.qty),left);used[key]=(used[key]||0)+cov;const rest=r2(num(i.qty)-cov);if(rest>0)out.push({...i,name:i.name+" (beyond package)",dt:"after the "+n+" package day"+(n>1?"s":""),qty:rest})}
 return out}
/* lab & services bill: what the IPD package covers, or what an OPD package still has left, is billed at ₹0 */
function pkgLs(pid,a,items){const inc=a&&a.pkg?new Set(a.pkg.inc||[]):new Set(),cnt={};let n=0;
 for(const i of items){const c=/^(Lab|X-ray|EEG|OAE)$/.test(i.head)?"Lab":i.head;
  if(inc.has(c)){i.rate=0;n++;continue}
  const f=pkFind(pid,i.name);if(f){const key=f.k.id+"|"+f.i;cnt[key]=(cnt[key]||0)+(num(i.qty)||1);if(cnt[key]<=num(f.it.q)-num(f.it.used)){i.rate=0;n++}}}
 return n}
async function pkgUse(pid,items){const z=(items||[]).filter(i=>num(i.rate)===0&&!/^Package:/.test(i.name||""));if(!z.length)return;const p=P(pid);if(!pkActive(p).length)return;
 await mut("patients",pid,d=>{let ch=false;for(const i of z){const n=pkNorm(i.name);for(const k of (d.pkgs||[]).filter(x=>!x.void&&(!x.till||x.till>=today()))){const it=(k.items||[]).find(t=>{const m=pkNorm(t.n);return m&&(n===m||n.startsWith(m))&&num(t.used)<num(t.q)});if(it){it.used=num(it.used)+(num(i.qty)||1);ch=true;break}}}return ch?undefined:false})}
function pkgCard(p){const L=pkActive(p);if(!L.length)return "";return L.map(k=>`<div class="pkc"><b>Package: ${esc(k.name)}</b>${k.till?` <span class="s">valid till ${esc(fd(k.till))}</span>`:""}<div class="s">${(k.items||[]).map(i=>`${esc(i.n)} ${num(i.used)}/${num(i.q)}`).join(" · ")}</div></div>`).join("")}
function pkgView(){const L=pkAll();
 return `<div class="row top"><div class="sp"><h1>Packages</h1><small>Fixed-price packages. IPD packages are applied on the IPD page; OPD packages are sold from the patient's page.</small></div>${btn("pkgNew","New package","","p")}</div>
 ${L.length?`<div class="tw"><table class="vt"><tr><th>Package</th><th>Type</th><th style="text-align:right">Price</th><th>What it includes</th><th>In use</th><th></th></tr>${L.map(k=>{const n=k.kind==="IPD"?inAdm().filter(a=>a.pkg&&a.pkg.id===k.id).length:all("patients").filter(p=>pkActive(p).some(x=>x.pk===k.id)).length;
  return `<tr${k.off?' style="opacity:.55"':""}><td><b>${esc(k.name)}</b>${k.off?' <span class="tag">Off</span>':""}${k.note?`<div class="s">${esc(k.note)}</div>`:""}</td><td>${k.kind}</td><td style="text-align:right">${inr(num(k.price))}</td><td class="s">${k.kind==="IPD"?(num(k.days)?k.days+" days of ":"Whole stay: ")+(k.inc||[]).map(x=>(PKINC.find(y=>y[0]===x)||[x,x])[1].toLowerCase()).join(", "):(k.items||[]).map(i=>esc(i.n)+" ×"+num(i.q)).join(", ")+(num(k.months)?" · valid "+k.months+" months":"")}</td><td>${n}</td><td>${btn("pkgEd","Edit",k.id)}</td></tr>`}).join("")}</table></div>`:`<p class="empty">No packages yet. Add your first one, for example a normal delivery package or a first-year vaccine package.</p>`}
 <div class="card"><h3>How packages are billed</h3><ul class="s" style="margin:4px 0 0 18px;line-height:1.7"><li><b>IPD:</b> the bill gets one package line. The included daily charges are taken off for the package days; any extra days are billed as "beyond package". Included lab tests, services and vaccines are billed at ₹0. Medicines stay on the pharmacy bill.</li><li><b>OPD:</b> the family pays once. Each vaccine, service, test or OPD consultation in the package is then billed at ₹0 until it is used up, and the patient's page shows what's left.</li></ul></div>`}
function pkgForm(k){const o=k||{kind:"IPD",inc:["Bed","Room","Doctor visit","Nursing"],items:[]},names=[...new Set(["OPD consultation",...all("vax").map(x=>x.n),...(S.vaccines||[]).map(x=>x.n),...(S.services||[]).map(x=>Array.isArray(x)?x[0]:x.n||x.name),...(S.tests||[]).map(x=>Array.isArray(x)?x[0]:x.n)].filter(Boolean))];
 const rd=d=>{const ipd=d.querySelector("#f_kind").value==="IPD";["days","ward","inc"].forEach(x=>{const e=d.querySelector(`[name=${x}]`);const w=e&&(e.closest("label.f")||e.closest(".w"));if(w)w.hidden=!ipd});["months"].forEach(x=>{const w=d.querySelector("#f_"+x)?.closest("label.f");if(w)w.hidden=ipd});const r=d.querySelector('[data-rows="items"]');if(r)r.hidden=ipd};
 form({t:k?"Edit package":"New package",ok:"Save",v:{...o,items:o.items&&o.items.length?o.items:[{}],off:o.off?"Off":"On"},f:[{k:"name",l:"Package name",req:1,w:1,ph:"e.g. Normal delivery, Newborn vaccines 0–1 year"},{k:"kind",l:"Type",t:"select",o:[["IPD","IPD (admission)"],["OPD","OPD (vaccines, check-ups)"]]},{k:"price",l:"Price ₹",t:"num",req:1},
  {k:"days",l:"Days included",t:"num",hint:"Leave empty to cover the whole stay."},{k:"ward",l:"Only for ward",t:"select",o:[["","Any ward"],...WARDS.map(w=>[w,w])]},
  {k:"inc",l:"Included in the price",t:"checks",o:PKINC,w:1},
  {k:"items",t:"rows",l:"Included items",hint:"Use the exact vaccine, service or test name, or \"OPD consultation\". Quantity is how many times.",add:"Add item",d:o.items&&o.items.length?o.items:[{}],c:[{k:"n",l:"Item",w:3,m:4,dl:"dl_pk"},{k:"q",l:"Times",n:1,d:1,m:2}]},
  {k:"months",l:"Valid for (months)",t:"num",hint:"Leave empty for no limit."},
  {k:"note",l:"Note shown to staff",w:1},{k:"off",l:"Status",t:"select",o:["On","Off"],hint:"Turn off to stop offering it; patients already on it keep it."},
  {t:"html",k:"dl",w:1,h:`<datalist id="dl_pk">${names.map(n=>`<option value="${esc(n)}">`).join("")}</datalist>`}],
  ch:(r,d)=>rd(d),
  save:async r=>{if(r.kind==="IPD"&&!(r.inc||[]).length)return "Tick at least one charge the package includes.";if(r.kind==="OPD"&&!r.items.length)return "Add at least one item.";
   const pk={id:o.id||nid(),name:r.name,kind:r.kind,price:num(r.price),note:r.note,off:r.off==="Off",...(r.kind==="IPD"?{days:num(r.days)||"",ward:r.ward,inc:r.inc}:{items:r.items.map(i=>({n:i.n,q:num(i.q)||1})),months:num(r.months)||""})};
   await mut("settings","main",d=>{const L=d.pkgs||(d.pkgs=[]),i=L.findIndex(x=>x.id===pk.id);if(i>=0)L[i]=pk;else L.push(pk)});toast("Package saved")}})}
function pkgIpd(aid){const a=D.admissions[aid],L=pkAll().filter(k=>k.kind==="IPD"&&pkOn(k)&&(!k.ward||k.ward===a.ward));
 if(!L.length&&!a.pkg){toast(pkAll().length?"No IPD package for "+a.ward+".":"No packages yet. The administrator adds them under Packages.");return}
 form({t:"Package · "+P(a.pid).name,ok:"Save",v:{k:a.pkg?a.pkg.id:""},f:[{k:"k",l:"Package",t:"select",w:1,o:[["","No package (normal bill)"],...L.map(k=>[k.id,k.name+" · "+inr(num(k.price))+(num(k.days)?" · "+k.days+" days":"")])]},{t:"html",k:"i",w:1,h:a.pkg?`<p class="s">Now: <b>${esc(a.pkg.name)}</b> at ${inr(num(a.pkg.price))}, set by ${esc(a.pkg.by||"")} on ${esc(fd(String(a.pkg.at).slice(0,10)))}. The price stays as it was when it was set, even if the package is changed later.</p>`:`<p class="s">The bill will get one package line in place of the included daily charges.</p>`}],
  save:async r=>{if(admBill(a.id).some(b=>!b.part&&!isDraft(b)))return "The final bill is already made. Ask the administrator to edit the bill.";const k=L.find(x=>x.id===r.k);
   await mut("admissions",a.id,d=>{d.pkg=k?{id:k.id,name:k.name,price:num(k.price),days:k.days,inc:k.inc,at:nowS(),by:ME.name||op}:null});toast(k?"Package set: "+k.name:"Package removed")}})}
function pkgSell(id){const L=pkAll().filter(k=>k.kind==="OPD"&&pkOn(k));if(!L.length){toast("No OPD packages yet. The administrator adds them under Packages.");return}
 form({t:"Sell a package · "+P(id).name,ok:"Save bill",x:SVPRB,f:[{k:"k",l:"Package",t:"select",w:1,o:L.map(k=>[k.id,k.name+" · "+inr(num(k.price))])},{t:"html",k:"i",w:1,h:""},{k:"pay",l:"Paid now ₹",t:"num"},{k:"mode",l:"Paid by",t:"select",o:payM}],
  ch:(r,d)=>{const k=L.find(x=>x.id===r.k);d.querySelector("#f_i").innerHTML=k?`<div class="devh"><b>${inr(num(k.price))}</b> · ${(k.items||[]).map(i=>esc(i.n)+" ×"+num(i.q)).join(", ")}${num(k.months)?" · valid "+k.months+" months":""}${k.note?`<div>${esc(k.note)}</div>`:""}</div>`:""},
  save:async r=>{const k=L.find(x=>x.id===r.k),pr=num(k.price);if(num(r.pay)>pr)return "Paid now is more than the price.";
   const b={no:nextNo(),kind:"hospital",final:false,pid:id,aid:"",date:today(),time:nowT(),items:[{name:"Package: "+k.name,head:"Package",dt:drng(today(),today()),qty:1,rate:pr}],disc:0,pays:num(r.pay)?[{amt:num(r.pay),mode:r.mode,date:today()}]:[]};b.due=r2(pr-num(r.pay));const bid=await put("bills",b);
   await mut("patients",id,d=>{(d.pkgs||(d.pkgs=[])).push({id:nid(),pk:k.id,name:k.name,price:pr,items:(k.items||[]).map(i=>({n:i.n,q:num(i.q),used:0})),from:today(),till:num(k.months)?addD(today(),Math.round(num(k.months)*30.4)):"",bill:bid,by:ME.name||op})});
   view="pt";pid=id;tab="bills";if(SVPR){await svprDo(bid);toast("Package sold. Bill "+b.no+" saved and final")}else toast("Package sold. Bill "+b.no+" saved as draft: check it, then Finalise & print.")}})}
const PKGACT={pkgNew:()=>pkgForm(null),pkgEd:id=>pkgForm(pkAll().find(k=>k.id===id)),ipkg:aid=>pkgIpd(aid),pkgSell:pid=>pkgSell(pid)};

/* ---- OPD queue: New / Review label, waiting time, doctor filter, search ---- */
let opdDoc="All",opdQ="";
const VTAG={newfile:["New","nw"],newopd:["New visit","nw"],visiting:["Visiting doctor","nw"],review:["Review","rv"],night:["Night","nt"]};
function waitMin(v){if(v.st!=="waiting"||v.date!==today()||!v.time)return null;const [h,m]=v.time.split(":").map(Number),n=new Date();return Math.max(0,n.getHours()*60+n.getMinutes()-(h*60+m))}
const waitTxt=m=>m<60?m+" min":Math.floor(m/60)+" h "+(m%60)+" min";
function opdBadges(v){const t=VTAG[v.type],m=waitMin(v);return (t?`<span class="vtg ${t[1]}">${t[0]}</span>`:"")+(m!=null?`<span class="vtg ${m>=45?"wr":m>=20?"wy":"wg"}">Waiting ${waitTxt(m)}</span>`:"")+(v.st!=="waiting"&&v.time?`<span class="s"> · token ${esc(v.time)}</span>`:"")}
function opdList(vs){const q=opdQ.trim().toLowerCase(),L=vs.filter(v=>(opdDoc==="All"||v.doctor===opdDoc)&&(!q||[P(v.pid).name,P(v.pid).uhid,P(v.pid).phone,String(v.tok)].some(x=>String(x||"").toLowerCase().includes(q)))),w=L.filter(v=>v.st==="waiting");
 return L.length?[...w,...L.filter(v=>v.st!=="waiting")].map(vcard).join(""):`<small>${vs.length?"No token matches.":"No tokens given today."}</small>`}
function opdQueue(vs,w){const docs=[...new Set(vs.map(v=>v.doctor).filter(Boolean))],avg=(()=>{const M=w.map(waitMin).filter(x=>x!=null);return M.length?Math.round(M.reduce((s,x)=>s+x,0)/M.length):null})();
 if(opdDoc!=="All"&&!docs.includes(opdDoc))opdDoc="All";
 return `<section class="sec"><div class="row"><h2 class="sp">OPD queue</h2><small>${w.length} waiting${avg!=null?" · average wait "+waitTxt(avg):""} · ${vs.length-w.length} seen</small></div>
 ${vs.length?`<div class="row" style="margin-top:6px">${docs.length>1?`<div class="tabs sub" style="margin:0">${["All",...docs].map(d=>`<button class="b" aria-pressed="${opdDoc===d}" data-a="opdDoc" data-id="${esc(d)}">${esc(d==="All"?"All doctors":d.replace(/^Dr\.?\s*/,"Dr "))}${d==="All"?"":" ("+vs.filter(v=>v.doctor===d&&v.st==="waiting").length+")"}</button>`).join("")}</div>`:""}<span class="sp"></span><input id="opdq" type="search" placeholder="Search token, name, UHID, phone" aria-label="Search the OPD queue" value="${esc(opdQ)}" style="max-width:280px;min-height:40px;border:1px solid var(--line);border-radius:10px;padding:4px 10px"></div>`:""}
 <div id="opdlist">${opdList(vs)}</div></section>`}
document.addEventListener("input",e=>{if(e.target.id!=="opdq")return;opdQ=e.target.value;const el=document.getElementById("opdlist");if(el){const t=today();el.innerHTML=opdList(all("visits").filter(v=>v.date===t&&v.st!=="cancelled").sort((a,b)=>a.tok-b.tok))}});
setInterval(()=>{if(view==="today"&&!document.querySelector("dialog[open]")&&document.activeElement?.id!=="opdq")render()},60000);

/* ---- IPD list: every admission with filters, and an Excel (CSV) download ---- */
const IPL={tab:"Admitted",from:"",to:"",doc:"",ref:"",ward:"",pay:"",due:"",q:""};
const admPayer=a=>{const c=claimOf(a.id);return c&&c.st!=="Rejected"&&c.st!=="Withdrawn"?(c.type==="Government scheme"?"Scheme":"Cashless"):"Cash"};
const admRef=a=>a.refby||P(a.pid).refby||"";
const admDays=a=>diff(a.date,a.out||today())+1;
/* money for one admission: in the ward = running charges minus advances; discharged = what the bills still show due */
function admMoney(a){const B=all("bills").filter(b=>b.aid===a.id&&!b.void&&b.kind!=="pharmacy"&&!b.interim),adv=r2((a.advs||[]).reduce((s,x)=>s+num(x.amt),0));
 if(!a.out){let est=0;try{est=net({items:billDraft(a).map(i=>({...i,qty:num(i.qty),rate:num(i.rate)})),disc:0})}catch(e){}const ls=noDueAmt(a);return {st:"ward",est:r2(est+ls),adv,due:r2(est+ls-adv-B.reduce((s,b)=>s+paid(b),0))}}
 const ip=B.filter(b=>!b.part);if(!ip.length)return {st:"unbilled",adv,due:0};
 return {st:"billed",due:r2(B.reduce((s,b)=>s+num(b.due),0)),tot:r2(B.reduce((s,b)=>s+net(b),0))}}
function noDueAmt(a){const f=a.date||"";return r2([...all("labs").filter(l=>l.pid===a.pid&&!l.billed&&l.st!=="cancelled"&&(l.date||"")>=f).map(l=>num(l.price)),...all("svcs").filter(x=>x.pid===a.pid&&!x.billed&&(x.date||"")>=f).map(x=>num(x.price)*(num(x.qty)||1)),...all("vax").filter(x=>x.pid===a.pid&&!x.billed&&(x.date||"")>=f).map(x=>num(x.price))].reduce((s,x)=>s+x,0))}
function iplRows(){const t=today(),q=IPL.q.trim().toLowerCase(),from=IPL.from||addD(t,-30),to=IPL.to||t;
 return all("admissions").filter(a=>{if(IPL.tab==="Admitted"){if(a.out)return false}else{const inR=(a.date||"")<=to&&(a.out||t)>=from;if(!inR)return false;if(IPL.tab==="Discharged"&&!a.out)return false}
  if(IPL.doc&&a.doctor!==IPL.doc)return false;if(IPL.ward&&a.ward!==IPL.ward)return false;
  if(IPL.ref){const r=admRef(a);if(IPL.ref==="__self"?r:capName(r)!==IPL.ref)return false}
  if(IPL.pay&&admPayer(a)!==IPL.pay)return false;
  if(IPL.due){const m=admMoney(a);if(IPL.due==="Due"?!(m.due>0):m.due>0)return false}
  if(q){const p=P(a.pid);if(![p.name,p.uhid,p.phone,a.ip,a.bed].some(x=>String(x||"").toLowerCase().includes(q)))return false}
  return true}).sort((x,y)=>(y.date+(y.time||""))<(x.date+(x.time||""))?-1:1)}
function iplView(){const t=today(),A=all("admissions"),R=iplRows(),docs=[...new Set([...S.doctors,...A.map(a=>a.doctor).filter(Boolean)])],refs=[...new Set(A.map(admRef).filter(Boolean).map(capName))].sort(),
  cnt={Admitted:inAdm().length,Discharged:A.filter(a=>a.out&&a.out>=(IPL.from||addD(t,-30))&&a.date<=(IPL.to||t)).length},sel=(k,l,o)=>`<label class="f ipf">${l}<select id="ipl_${k}">${o.map(([v,x])=>`<option value="${esc(v)}"${IPL[k]===v?" selected":""}>${esc(x)}</option>`).join("")}</select></label>`;
 const dueT=R.reduce((s,a)=>{const m=admMoney(a);return s+(m.due>0?m.due:0)},0);
 return `<div class="row top"><div class="sp"><h1>IPD list</h1><small>${R.length} admission${R.length===1?"":"s"} shown${dueT?" · "+inr(dueT)+" due":""}</small></div>${btn("iplCsv","Download for Excel")}${btn("newadm","Admit","","o")}</div>
 <div class="tabs sub">${["Admitted","Discharged","All"].map(k=>`<button class="b" aria-pressed="${IPL.tab===k}" data-a="iplTab" data-id="${k}">${k}${cnt[k]!=null?" ("+cnt[k]+")":""}</button>`).join("")}</div>
 <div class="ipfs">${IPL.tab==="Admitted"?"":`<label class="f ipf">From<input type="date" id="ipl_from" value="${esc(IPL.from||addD(t,-30))}"></label><label class="f ipf">To<input type="date" id="ipl_to" value="${esc(IPL.to||t)}"></label>`}
 ${sel("doc","Doctor",[["","All doctors"],...docs.map(d=>[d,d])])}${sel("ref","Referred by",[["","All"],["__self","Self / none"],...refs.map(r=>[r,r])])}${sel("ward","Ward",[["","All wards"],...WALL().map(w=>[w,w])])}${sel("pay","Payer",[["","All"],["Cash","Cash"],["Cashless","Cashless"],["Scheme","Scheme"]])}${sel("due","Payment",[["","All"],["Due","Due"],["Paid","Paid"]])}
 <label class="f ipf" style="flex:2">Search<input type="search" id="ipl_q" value="${esc(IPL.q)}" placeholder="Name, UHID, IP no, phone"></label>${Object.entries(IPL).some(([k,v])=>k!=="tab"&&v)?`<button class="b" data-a="iplClr" style="align-self:end">Clear</button>`:""}</div>
 ${R.length?`<div class="tw"><table class="vt ipt"><tr><th>IP no</th><th>Ward / bed</th><th>Patient</th><th>Mobile</th><th>Age / sex</th><th>Doctor</th><th>Referred by</th><th>Admitted</th><th>Days</th><th>Payer</th><th style="text-align:right">Money</th></tr>${R.map(a=>{const p=P(a.pid),m=admMoney(a),py=admPayer(a);
  return `<tr class="ipr" data-a="ipd" data-id="${esc(a.id)}" tabindex="0"><td><b>${esc(a.ip||"")}</b></td><td>${esc(a.ward)}<div class="s">${esc(a.bed)}</div></td><td><b>${esc(p.name||"")}</b><div class="s">${esc(p.uhid||"")}</div></td><td>${esc(p.phone||"")}</td><td>${esc(age(p))}${p.sex?" / "+esc(p.sex[0]):""}</td><td>${esc(String(a.doctor||"").replace(/^Dr\.?\s*/,"Dr "))}</td><td>${esc(admRef(a)||"Self")}</td><td>${esc(fd(a.date))}${a.out?`<div class="s">Out ${esc(fd(a.out))}</div>${btn("p_dis","🖨 Summary",a.id)}`:""}</td><td>${admDays(a)}</td><td>${py==="Cash"?"Cash":`<span class="tag ${py==="Scheme"?"y":"g"}">${py}</span>`}</td><td style="text-align:right">${m.st==="ward"?(m.due>0?`<span class="tag r">${inr(m.due)} due</span><div class="s">running ${inr(m.est)}</div>`:`<span class="tag g">Advance covers</span>`):m.st==="unbilled"?`<span class="tag y">Not billed</span>`:m.due>0?`<span class="tag r">${inr(m.due)} due</span>`:`<span class="tag g">Paid</span>`}</td></tr>`}).join("")}</table></div><p class="s" style="margin-top:8px">For patients in the ward, "due" is the running bed, doctor, nursing, equipment and unbilled lab/service charges minus advances. Medicines are on the pharmacy account.</p>`:`<p class="empty">No admissions match.</p>`}`}
function iplCsv(){const q=s=>{s=String(s??"");if(/^[=+@-]/.test(s)&&isNaN(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'},R=iplRows(),t=today();
 const rows=R.map(a=>{const p=P(a.pid),m=admMoney(a);return [a.ip,a.ward,a.bed,p.uhid,p.name,p.phone,age(p),p.sex,a.doctor,admRef(a)||"Self",a.date,a.time,a.out||"",admDays(a),admPayer(a),m.st==="ward"?"In ward":m.st==="unbilled"?"Not billed":"Billed",m.est??m.tot??"",Math.max(0,m.due||0)]});
 return save("Teggi IPD list "+(IPL.tab==="Admitted"?t:(IPL.from||addD(t,-30))+" to "+(IPL.to||t))+".csv","\ufeffIP no,Ward,Bed,UHID,Patient,Mobile,Age,Sex,Doctor,Referred by,Admitted on,Time,Discharged on,Days,Payer,Bill status,Charges,Due\n"+rows.map(r=>r.map(q).join(",")).join("\n"))}
document.addEventListener("change",e=>{const id=e.target.id||"";if(!id.startsWith("ipl_")||id==="ipl_q")return;IPL[id.slice(4)]=e.target.value;render()});
let iplT;document.addEventListener("input",e=>{if(e.target.id!=="ipl_q")return;IPL.q=e.target.value;clearTimeout(iplT);iplT=setTimeout(()=>{const pos=e.target.selectionStart;render();const n=document.getElementById("ipl_q");if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}},350)});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.classList&&e.target.classList.contains("ipr"))e.target.click()});
const IPLACT={iplTab:id=>{IPL.tab=id;render()},iplClr:()=>{Object.assign(IPL,{from:"",to:"",doc:"",ref:"",ward:"",pay:"",due:"",q:""});render()},iplCsv:()=>iplCsv()};

/* ---- Wards: the administrator can add, rename and remove wards and their beds ---- */
function wardEdit(){const cur=WARDS.map(w=>({n:w,beds:beds(w).join(", "),rate:S.rates?.[w]??""}));
 form({t:"Wards and beds",ok:"Save wards",f:[{t:"html",k:"i",w:1,h:`<p class="s">One line per ward. Bed names are separated by commas, e.g. <b>101, 102, 103</b>. Doctor, nursing and room charges per ward are in Settings. A ward or bed with a patient in it can't be removed or renamed until the patient is shifted or discharged.</p>`},
  {k:"w",t:"rows",l:"Wards",add:"Add ward",d:cur,c:[{k:"n",l:"Ward name",w:1.4,m:6},{k:"beds",l:"Bed names (comma separated)",w:3,m:4},{k:"rate",l:"Bed ₹/day",n:1,w:.8,m:2}]}],
  save:async r=>{const L=r.w.map(x=>({n:x.n.replace(/\s+/g," ").trim(),beds:[...new Set(String(x.beds||"").split(",").map(y=>y.trim()).filter(Boolean))],rate:x.rate}));
   if(!L.length)return "Keep at least one ward.";
   const names=L.map(x=>x.n.toLowerCase());if(new Set(names).size!==names.length)return "Two wards have the same name.";
   if(L.some(x=>x.n.length>30))return "Keep ward names under 30 letters.";
   if(L.some(x=>x.beds.length>60))return "A ward can have up to 60 beds.";
   for(const a of inAdm()){const w=L.find(x=>x.n===a.ward);if(!w)return a.ward+" has a patient ("+P(a.pid).name+"), so it can't be removed or renamed.";if(!w.beds.includes(a.bed))return "Bed "+a.bed+" in "+a.ward+" has a patient, so it can't be removed."}
   await mut("settings","main",d=>{d.set=true;d.wards=L.map(x=>x.n);d.bedn=d.bedn||{};d.rates=d.rates||{};for(const x of L){d.bedn[x.n]=x.beds.join(", ");if(x.rate!=="")d.rates[x.n]=num(x.rate)}});
   S.wards=L.map(x=>x.n);WARDS=S.wards;toast("Wards saved: "+L.length+" wards, "+L.reduce((s,x)=>s+x.beds.length,0)+" beds")}})}

/* ---- Reports: bill register, cash closing, referrals, discounts & changes, monthly MIS ---- */
const REP={tab:"Bills",from:"",to:"",type:"",mode:"",by:"",st:"",doc:"",day:"",shift:"All day",mon:""};
let repLoaded="";
async function repEnsure(f){const lim=addD(today(),-118);if(!f||f>=lim||(repLoaded&&repLoaded<=f))return;repLoaded=f;toast("Loading older records…");
 try{for(const c of ["bills","visits"]){const s=await db.collection(c).where("date",">=",f).get();s.docs.forEach(d=>D[c][d.id]={...d.data(),id:d.id})}}catch(e){toast("Older records could not be loaded.")}render()}
const repQ=s=>{s=String(s??"");if(/^[=+@-]/.test(s)&&isNaN(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
const repCsv=(name,head,rows)=>save(name+".csv","\ufeff"+head.join(",")+"\n"+rows.map(r=>r.map(repQ).join(",")).join("\n"));
const repRange=()=>{const t=today();return [REP.from||t,REP.to||t]};
const repDates=()=>{const [f,t]=repRange();return `<label class="f ipf">From<input type="date" id="rep_from" value="${esc(f)}"></label><label class="f ipf">To<input type="date" id="rep_to" value="${esc(t)}"></label><div class="row" style="align-self:end;gap:4px">${[["Today",0],["7 days",6],["This month","m"],["Last month","lm"]].map(([l,k])=>`<button class="b rq" data-a="repQuick" data-id="${k}">${l}</button>`).join("")}</div>`};
const repSel=(k,l,o)=>`<label class="f ipf">${l}<select id="rep_${k}">${o.map(x=>{const [v,t]=Array.isArray(x)?x:[x,x];return `<option value="${esc(v)}"${REP[k]===v?" selected":""}>${esc(t)}</option>`}).join("")}</select></label>`;
const kpis=L=>`<div class="rkp">${L.map(([v,l,c])=>`<div class="${c||""}"><span>${l}</span><b>${v}</b></div>`).join("")}</div>`;
/* 1. bill register */
function repBills(f,t){const R=[];
 for(const v of all("visits"))if(v.date>=f&&v.date<=t&&v.st!=="cancelled"&&num(v.fee)>0)R.push({d:v.date,tm:v.time||"",no:"OPD token "+v.tok,pid:v.pid,type:"OPD fee",doc:v.doctor||"",gross:num(v.fee),disc:0,net:num(v.fee),paid:num(v.fee),ref:0,due:0,mode:v.mode||"",by:v.by||"",st:"Paid"});
 for(const b of all("bills")){if(b.interim||!(b.date>=f&&b.date<=t))continue;const a=b.aid?D.admissions[b.aid]:null,type=b.kind==="pharmacy"?"Pharmacy":b.aid&&!b.part?"IPD":(b.items||[]).some(i=>i.head==="Package")?"Package":"Lab & services",P_=b.pays||[];
  const pd=r2(P_.filter(x=>num(x.amt)>0).reduce((s,x)=>s+num(x.amt),0)),rf=r2(-P_.filter(x=>num(x.amt)<0).reduce((s,x)=>s+num(x.amt),0));
  R.push({d:b.date,tm:b.time||"",no:b.no,pid:b.pid,who:b.who,type,doc:a?a.doctor||"":"",gross:r2(lines(b)),disc:num(b.disc),net:b.void?0:r2(net(b)),paid:b.void?0:pd,ref:b.void?0:rf,due:b.void?0:num(b.due),mode:[...new Set(P_.filter(x=>num(x.amt)>0).map(x=>x.mode))].join(", "),by:b.by||"",st:b.void?"Cancelled":isDraft(b)?"Draft":num(b.due)>0?"Due":"Paid"})}
 return R.sort((x,y)=>(y.d+y.tm)<(x.d+x.tm)?-1:1)}
function repBillsF(){const [f,t]=repRange();return repBills(f,t).filter(r=>(!REP.type||r.type===REP.type)&&(!REP.mode||r.mode.split(", ").includes(REP.mode))&&(!REP.by||r.by===REP.by)&&(!REP.doc||r.doc===REP.doc)&&(REP.st==="Cancelled"?r.st==="Cancelled":r.st!=="Cancelled"&&(!REP.st||(REP.st==="Discount"?r.disc>0:r.st===REP.st))))}
function repBillsView(){const [f,t]=repRange(),all0=repBills(f,t),R=repBillsF(),S0=k=>r2(R.reduce((s,r)=>s+num(r[k]),0)),staff=[...new Set(all0.map(r=>r.by).filter(Boolean))].sort();
 return `<div class="ipfs">${repDates()}${repSel("type","Type",[["","All"],"OPD fee","IPD","Lab & services","Package","Pharmacy"])}${repSel("mode","Paid by",[["","All"],...payM])}${repSel("doc","Doctor",[["","All"],...S.doctors])}${repSel("by","Staff",[["","All"],...staff])}${repSel("st","Status",[["","All (not cancelled)"],"Paid","Due","Draft",["Discount","With discount"],"Cancelled"])}</div>
 ${kpis([[R.length,"Bills"],[inr(S0("gross")),"Total billed"],[inr(S0("disc")),"Discount","r"],[inr(S0("net")),"Payable"],[inr(S0("paid")),"Paid","g"],[inr(S0("ref")),"Refund"],[inr(S0("due")),"Due","r"]])}
 <div class="row" style="margin:8px 0"><small class="sp">${all0.filter(r=>r.st==="Cancelled").length?all0.filter(r=>r.st==="Cancelled").length+" cancelled bill(s) not counted. ":""}Pharmacy and hospital bills are separate.</small>${btn("repCsv","Download for Excel")}</div>
 ${R.length?`<div class="tw"><table class="vt"><tr><th>Date</th><th>Bill no</th><th>Patient</th><th>Type</th><th style="text-align:right">Billed</th><th style="text-align:right">Discount</th><th style="text-align:right">Payable</th><th style="text-align:right">Paid</th><th style="text-align:right">Due</th><th>Paid by</th><th>Staff</th></tr>${R.slice(0,500).map(r=>`<tr${r.st==="Cancelled"?' style="opacity:.5;text-decoration:line-through"':""}><td>${esc(fd(r.d))}<div class="s">${esc(r.tm)}</div></td><td>${esc(r.no)}${r.st==="Draft"?' <span class="tag y">Draft</span>':""}</td><td>${r.pid?ptBtn(r.pid):esc(r.who||"Walk-in")}</td><td>${esc(r.type)}</td><td style="text-align:right">${inr(r.gross)}</td><td style="text-align:right">${r.disc?inr(r.disc):"–"}</td><td style="text-align:right">${inr(r.net)}</td><td style="text-align:right">${inr(r.paid)}${r.ref?`<div class="s">refund ${inr(r.ref)}</div>`:""}</td><td style="text-align:right">${r.due>0?`<b style="color:var(--bad)">${inr(r.due)}</b>`:"–"}</td><td>${esc(r.mode)}</td><td>${esc(r.by)}</td></tr>`).join("")}</table></div>${R.length>500?`<small>Showing 500 of ${R.length}. Download for Excel to see all.</small>`:""}`:`<p class="empty">No bills in this period.</p>`}`}
function repBillsCsv(){const [f,t]=repRange();repCsv("Teggi bills "+f+" to "+t,["Date","Time","Bill no","UHID","Patient","Type","Doctor","Billed","Discount","Payable","Paid","Refund","Due","Paid by","Staff","Status"],repBillsF().map(r=>[r.d,r.tm,r.no,r.pid?P(r.pid).uhid:"",r.pid?P(r.pid).name:r.who||"Walk-in",r.type,r.doc,r.gross,r.disc,r.net,r.paid,r.ref,r.due,r.mode,r.by,r.st]))}
/* 2. cash closing: every payment of the day or shift, by mode and by staff */
function repPays(){const o=[],add=(d,t,kind,pid,ref,amt,mode,by)=>{if(num(amt))o.push({d,t:t||"",kind,pid,ref,amt:num(amt),mode:mode||"Cash",by:by||""})};
 all("visits").forEach(v=>{if(v.st!=="cancelled")add(v.date,v.time,"OPD fee",v.pid,"Token "+v.tok,v.fee,v.mode,v.by)});
 all("admissions").forEach(a=>(a.advs||[]).forEach(x=>add(x.date,x.t,"Advance",a.pid,a.ip,x.amt,x.mode,x.by||(x.date===a.date?a.by:""))));
 all("bills").forEach(b=>{if(b.void||b.interim)return;(b.pays||[]).forEach(x=>{if(x.mode!=="Advance")add(x.date,x.t||(x.date===b.date?b.time:""),b.kind==="pharmacy"?"Pharmacy":num(x.amt)<0?"Refund":"Bill payment",b.pid,b.no,x.amt,x.mode,x.by||(x.date===b.date?b.by:""))})});
 return o}
function repCashView(){const t=today(),day=REP.day||t,sh=REP.shift,nx=addD(day,1);
 const inS=p=>sh==="All day"?p.d===day:sh==="Day (9 AM–8 PM)"?p.d===day&&p.t&&p.t>="09:00"&&p.t<"20:00":((p.d===day&&p.t&&p.t>="20:00")||(p.d===nx&&p.t&&p.t<"09:00"));
 const A0=repPays(),L=A0.filter(inS).sort((a,b)=>(a.d+a.t)<(b.d+b.t)?-1:1),notime=sh==="All day"?0:A0.filter(p=>(p.d===day||p.d===nx)&&!p.t).length;
 const sum=f=>r2(L.filter(f).reduce((s,p)=>s+p.amt,0)),modes=payM,staff=[...new Set(L.map(p=>p.by||"Not recorded"))],kinds=[...new Set(L.map(p=>p.kind))];
 const cashIn=sum(p=>p.mode==="Cash"&&p.amt>0),cashOut=Math.abs(sum(p=>p.mode==="Cash"&&p.amt<0)),cashExp=clExpSum(inS);
 return `<div class="ipfs"><label class="f ipf">Date<input type="date" id="rep_day" value="${esc(day)}"></label>${repSel("shift","Shift",["All day","Day (9 AM–8 PM)","Night (8 PM–9 AM)"])}<div class="row" style="align-self:end">${btn("repCashPrint","Print closing slip")}</div></div>
 ${kpis([[inr(r2(cashIn-cashOut-cashExp)),"Cash to hand over","g"],[inr(cashExp),"Cash expenses","r"],...modes.filter(m=>m!=="Cash").map(m=>[inr(sum(p=>p.mode===m)),m]),[inr(cashOut),"Cash refunds","r"],[L.length,"Payments"]])}
 ${notime?`<p class="s" style="margin-top:6px">${notime} payment(s) that day have no time recorded (made before this report existed) and are left out of shift totals. They appear under All day.</p>`:""}
 <div class="rgrid"><div class="card"><h3>By staff member</h3><table><tr><th>Staff</th>${modes.map(m=>`<th style="text-align:right">${m}</th>`).join("")}<th style="text-align:right">Total</th></tr>${staff.map(s=>`<tr><td>${esc(s)}</td>${modes.map(m=>`<td style="text-align:right">${inr(sum(p=>(p.by||"Not recorded")===s&&p.mode===m))}</td>`).join("")}<td style="text-align:right"><b>${inr(sum(p=>(p.by||"Not recorded")===s))}</b></td></tr>`).join("")||`<tr><td colspan="6" class="s">No payments.</td></tr>`}</table></div>
 <div class="card"><h3>By type</h3><table><tr><th>Type</th><th style="text-align:right">Count</th><th style="text-align:right">Amount</th></tr>${kinds.map(k=>`<tr><td>${esc(k)}</td><td style="text-align:right">${L.filter(p=>p.kind===k).length}</td><td style="text-align:right">${inr(sum(p=>p.kind===k))}</td></tr>`).join("")||`<tr><td colspan="3" class="s">No payments.</td></tr>`}</table></div></div>
 <h2 class="sec">All payments</h2>${L.length?`<div class="tw"><table class="vt"><tr><th>Time</th><th>Type</th><th>Patient</th><th>Ref</th><th>Paid by</th><th style="text-align:right">Amount</th><th>Staff</th></tr>${L.map(p=>`<tr><td>${esc(p.d!==day?fd(p.d)+" ":"")}${esc(p.t||"–")}</td><td>${esc(p.kind)}</td><td>${p.pid?ptBtn(p.pid):"Walk-in"}</td><td>${esc(p.ref||"")}</td><td>${esc(p.mode)}</td><td style="text-align:right${p.amt<0?";color:var(--bad)":""}">${inr(p.amt)}</td><td>${esc(p.by||"–")}</td></tr>`).join("")}</table></div>`:`<p class="empty">No payments in this shift.</p>`}
 <p class="s" style="margin-top:8px">From today, every payment records the time and the staff member, so shift totals are exact. Pharmacy counter payments are included.</p>`}
function repCashPrint(){const t=today(),day=REP.day||t,html=repCashView(),m=document.createElement("div");m.innerHTML=html;m.querySelectorAll(".ipfs,button,.s").forEach(x=>x.remove());
 printHtml("Cash closing",`<div class="hd"><b>Teggi Hospital · Cash closing</b><div>${esc(fd(day))} · ${esc(REP.shift)} · printed ${esc(nowS())} by ${esc(ME.name||op)}</div></div>${m.innerHTML}<div class="sign two" style="margin-top:14mm"><div class="ln">Handed over by</div><div class="ln">Received by</div></div>`,"A4")}
/* 3. referrals by doctor */
function repRefView(){const [f,t]=repRange(),R=all("referrals").filter(r=>r.date>=f&&r.date<=t),g={};
 for(const r of R){const d=D.refs[r.ref];if(!d||d.merged)continue;const o=g[r.ref]||(g[r.ref]={d,opd:0,ipd:0,pts:new Set(),last:""});if(r.aid||r.kind==="Admission")o.ipd++;else o.opd++;o.pts.add(r.pid);if(r.date>o.last)o.last=r.date}
 const L=Object.values(g).sort((a,b)=>(b.ipd+b.opd)-(a.ipd+a.opd)),mx=Math.max(1,...L.map(x=>x.opd+x.ipd)),selfA=all("admissions").filter(a=>a.date>=f&&a.date<=t&&!admRef(a)).length;
 return `<div class="ipfs">${repDates()}<div class="row" style="align-self:end">${btn("repRefCsv","Download for Excel")}</div></div>
 ${kpis([[L.length,"Referring doctors"],[R.length,"Referrals"],[L.reduce((s,x)=>s+x.ipd,0),"Admitted"],[selfA,"Admissions without referral"]])}
 ${L.length?`<div class="tw"><table class="vt"><tr><th>Doctor</th><th>Clinic / place</th><th>Phone</th><th style="text-align:right">OPD</th><th style="text-align:right">Admitted</th><th style="text-align:right">Patients</th><th>Last referral</th><th style="width:22%"></th></tr>${L.map(x=>`<tr><td><b>Dr. ${esc(x.d.name)}</b></td><td>${esc([x.d.clinic,x.d.place].filter(Boolean).join(", "))}</td><td>${esc(x.d.phone||"")}</td><td style="text-align:right">${x.opd}</td><td style="text-align:right">${x.ipd}</td><td style="text-align:right">${x.pts.size}</td><td>${esc(fd(x.last))}</td><td><div class="rbar"><i style="width:${(x.opd+x.ipd)/mx*100}%"></i></div></td></tr>`).join("")}</table></div>`:`<p class="empty">No referrals in this period.</p>`}
 <p class="s" style="margin-top:8px">Counts only. As set up earlier, no money is tracked against referring doctors.</p>`}
function repRefCsv(){const [f,t]=repRange(),R=all("referrals").filter(r=>r.date>=f&&r.date<=t);repCsv("Teggi referrals "+f+" to "+t,["Date","Doctor","Clinic","Place","Doctor phone","UHID","Patient","Type"],R.sort((a,b)=>a.date<b.date?-1:1).map(r=>{const d=D.refs[r.ref]||{};return [r.date,d.name?"Dr. "+d.name:"",d.clinic,d.place,d.phone,P(r.pid).uhid,P(r.pid).name,r.aid||r.kind==="Admission"?"Admitted":"OPD"]}))}
/* 4. discounts, cancelled bills, changes after finalising, refunds, free OPD visits */
function repLeakRows(){const [f,t]=repRange(),L=[];
 for(const b of all("bills")){if(b.interim)continue;const who=b.pid?P(b.pid).name:b.who||"Walk-in";
  if(num(b.disc)>0&&b.date>=f&&b.date<=t)L.push({d:b.date,k:"Discount",no:b.no,pid:b.pid,who,amt:num(b.disc),by:b.by||"",why:b.discWhy||""});
  if(b.void&&(b.voidOn||b.date)>=f&&(b.voidOn||b.date)<=t)L.push({d:b.voidOn||b.date,k:"Cancelled bill",no:b.no,pid:b.pid,who,amt:r2(net({...b,void:""})),by:b.voidBy||b.by||"",why:b.void});
  for(const e of b.edits||[]){const d=String(e.at).slice(0,10);if(d>=f&&d<=t)L.push({d,k:b.final===true||!isDraft(b)?"Changed after finalising":"Edited",no:b.no,pid:b.pid,who,amt:"",by:e.by||"",why:e.why||""})}
  for(const x of b.pays||[])if(num(x.amt)<0&&x.date>=f&&x.date<=t)L.push({d:x.date,k:"Refund",no:b.no,pid:b.pid,who,amt:-num(x.amt),by:x.by||b.by||"",why:x.note||""})}
 for(const v of all("visits"))if(v.date>=f&&v.date<=t&&v.st!=="cancelled"&&!num(v.fee)&&v.type!=="review")L.push({d:v.date,k:"Free OPD visit",no:"Token "+v.tok,pid:v.pid,who:P(v.pid).name,amt:feeOf(v.type)||"",by:v.by||"",why:pkActive(P(v.pid)).length?"Package":(VT[v.type]||"")});
 return L.sort((a,b)=>a.d<b.d?1:-1)}
function repLeakView(){const L=repLeakRows(),k=[...new Set(L.map(x=>x.k))],S0=f=>r2(L.filter(f).reduce((s,x)=>s+num(x.amt),0));
 return `<div class="ipfs">${repDates()}<div class="row" style="align-self:end">${btn("repLeakCsv","Download for Excel")}</div></div>
 ${kpis([[inr(S0(x=>x.k==="Discount")),"Discounts","r"],[L.filter(x=>x.k==="Cancelled bill").length,"Cancelled bills"],[L.filter(x=>x.k==="Changed after finalising").length,"Changed after finalising"],[inr(S0(x=>x.k==="Refund")),"Refunds"],[L.filter(x=>x.k==="Free OPD visit").length,"Free OPD visits"]])}
 <div class="tabs sub" style="margin-top:12px">${["",...k].map(x=>`<button class="b" aria-pressed="${REP.type===x}" data-a="repLk" data-id="${esc(x)}">${x||"All"} (${x?L.filter(y=>y.k===x).length:L.length})</button>`).join("")}</div>
 ${L.length?`<div class="tw"><table class="vt"><tr><th>Date</th><th>What</th><th>Bill / token</th><th>Patient</th><th style="text-align:right">Amount</th><th>By</th><th>Reason</th></tr>${L.filter(x=>!REP.type||x.k===REP.type).map(x=>`<tr><td>${esc(fd(x.d))}</td><td><span class="tag ${x.k==="Discount"||x.k==="Cancelled bill"?"r":x.k==="Free OPD visit"?"":"y"}">${esc(x.k)}</span></td><td>${esc(x.no)}</td><td>${x.pid?ptBtn(x.pid):esc(x.who)}</td><td style="text-align:right">${x.amt!==""?inr(x.amt):""}</td><td>${esc(x.by)}</td><td>${esc(x.why)}</td></tr>`).join("")}</table></div>`:`<p class="empty">Nothing to report in this period.</p>`}
 <p class="s" style="margin-top:8px">Free OPD visits are tokens with ₹0 fee that were not marked Review, for example covered by a package or waived.</p>`}
function repLeakCsv(){const [f,t]=repRange();repCsv("Teggi discounts and changes "+f+" to "+t,["Date","What","Bill / token","Patient","Amount","By","Reason"],repLeakRows().map(x=>[x.d,x.k,x.no,x.who,x.amt,x.by,x.why]))}
/* 5. monthly MIS */
function mis(mon){const f=mon+"-01",t=addD(addD(f,32).slice(0,8)+"01",-1),nd=diff(f,t)+1,V=all("visits").filter(v=>v.date>=f&&v.date<=t&&v.st!=="cancelled"),A=all("admissions");
 const adm=A.filter(a=>a.date>=f&&a.date<=t),dis=A.filter(a=>a.out&&a.out>=f&&a.out<=t),tb=WALL().reduce((s,w)=>s+beds(w).length,0);
 let bd=0;for(const a of A){const s=a.date>f?a.date:f,e=a.out?(a.out<t?a.out:t):(today()<t?today():t);if(e>=s)bd+=diff(s,e)+1}
 const m=money(f,t),los=dis.length?r2(dis.reduce((s,a)=>s+diff(a.date,a.out)+1,0)/dis.length):0,np=all("patients").filter(p=>String(p.created||p.since||"").slice(0,10)>=f&&String(p.created||p.since||"").slice(0,10)<=t).length;
 return {f,t,opd:V.length,newv:V.filter(v=>v.type==="newfile"||v.type==="newopd").length,rev:V.filter(v=>v.type==="review").length,newfile:V.filter(v=>v.type==="newfile").length,adm:adm.length,nicu:adm.filter(a=>a.ward==="NICU").length,picu:adm.filter(a=>a.ward==="PICU").length,dis:dis.length,death:dis.filter(a=>a.outc==="Death").length,lama:dis.filter(a=>/lama|against/i.test(a.outc||"")).length,ref:all("referrals").filter(r=>r.date>=f&&r.date<=t).length,
  occ:tb?Math.round(bd/(tb*nd)*100):0,bd,los,hosp:m.h.tot,ph:m.p.tot,opdFee:m.heads["OPD fee"]||0,heads:m.heads,claims:r2(all("claims").filter(c=>String(c.paidOn||"")>=f&&String(c.paidOn||"")<=t).reduce((s,c)=>s+num(c.settled),0))}}
function repMisView(){const t=today(),mon=REP.mon||t.slice(0,7),pm=addD(mon+"-01",-1).slice(0,7),a=mis(mon),b=mis(pm),nm=x=>new Date(x+"-01T00:00").toLocaleDateString("en-IN",{month:"long",year:"numeric"});
 const ch=(x,y)=>!y?(x?"new":"–"):`<span style="color:${x>=y?"var(--ok)":"var(--bad)"}">${x>=y?"▲":"▼"} ${Math.abs(Math.round((x-y)/y*100))}%</span>`;
 const row=(l,k,fm)=>{const f=fm||(v=>v);return `<tr><td>${l}</td><td style="text-align:right"><b>${f(a[k])}</b></td><td style="text-align:right">${f(b[k])}</td><td style="text-align:right">${ch(a[k],b[k])}</td></tr>`};
 const heads=[...new Set([...Object.keys(a.heads),...Object.keys(b.heads)])].filter(h=>(a.heads[h]||b.heads[h]));
 return `<div class="ipfs"><label class="f ipf">Month<input type="month" id="rep_mon" value="${esc(mon)}"></label><div class="row" style="align-self:end">${btn("repMisPrint","Print MIS")}</div></div>
 <div class="tw" id="misbox"><table class="vt"><tr><th></th><th style="text-align:right">${esc(nm(mon))}</th><th style="text-align:right">${esc(nm(pm))}</th><th style="text-align:right">Change</th></tr>
 <tr><td colspan="4" class="rh">OPD</td></tr>${row("OPD visits","opd")}${row("New patients (new file)","newfile")}${row("New visits","newv")}${row("Review visits","rev")}${row("Referrals received","ref")}
 <tr><td colspan="4" class="rh">IPD</td></tr>${row("Admissions","adm")}${row("NICU admissions","nicu")}${row("PICU admissions","picu")}${row("Discharges","dis")}${row("Deaths","death")}${row("LAMA / discharged against advice","lama")}${row("Bed occupancy","occ",v=>v+"%")}${row("Bed-days used","bd")}${row("Average stay (days)","los")}
 <tr><td colspan="4" class="rh">Money</td></tr>${row("Hospital collection","hosp",inr)}${row("Pharmacy collection","ph",inr)}${row("Insurance / scheme received","claims",inr)}
 <tr><td colspan="4" class="rh">Billed by head</td></tr>${heads.map(h=>`<tr><td>${esc(h)}</td><td style="text-align:right"><b>${inr(a.heads[h]||0)}</b></td><td style="text-align:right">${inr(b.heads[h]||0)}</td><td style="text-align:right">${ch(a.heads[h]||0,b.heads[h]||0)}</td></tr>`).join("")}</table></div>
 <p class="s" style="margin-top:8px">Bed occupancy = bed-days used ÷ (beds × days in the month), using today's bed count. ${mon===t.slice(0,7)?"This month is still running, so it's compared with a full last month.":""}</p>`}
function repMisPrint(){const mon=REP.mon||today().slice(0,7),m=document.createElement("div");m.innerHTML=repMisView();const box=m.querySelector("#misbox");
 printHtml("MIS "+mon,`<div class="hd"><b>Teggi Hospital · Monthly MIS</b><div>${esc(new Date(mon+"-01T00:00").toLocaleDateString("en-IN",{month:"long",year:"numeric"}))} · printed ${esc(nowS())}</div></div>${box?box.innerHTML:""}`,"A4")}
function repView(){const T=[["Bills","Bill register"],["Cash","Cash closing"],["Ref","Referrals"],["Leak","Discounts & changes"],["MIS","Monthly MIS"],["Occ","Occupancy & stay"]];
 const [f]=repRange();if(REP.tab!=="Cash"&&REP.tab!=="MIS"&&REP.tab!=="Occ")repEnsure(f);if(REP.tab==="MIS"||REP.tab==="Occ")repEnsure(addD((REP.mon||today().slice(0,7))+"-01",-31));
 return `<div class="row top"><div class="sp"><h1>Reports</h1></div></div><div class="tabs">${T.map(([k,l])=>`<button class="b" aria-pressed="${REP.tab===k}" data-a="repTab" data-id="${k}">${l}</button>`).join("")}</div>
 ${REP.tab==="Bills"?repBillsView():REP.tab==="Cash"?repCashView()+clAdminList():REP.tab==="Ref"?repRefView():REP.tab==="Leak"?repLeakView():REP.tab==="Occ"?repOccView():repMisView()}`}
document.addEventListener("change",e=>{const id=e.target.id||"";if(!id.startsWith("rep_"))return;REP[id.slice(4)]=e.target.value;if(id==="rep_day")repEnsure(addD(e.target.value,-1));render()});
const REPACT={
 repTab:id=>{REP.tab=id;REP.type="";render()},
 repQuick:k=>{const t=today();if(k==="m"){REP.from=t.slice(0,8)+"01";REP.to=t}else if(k==="lm"){const e=addD(t.slice(0,8)+"01",-1);REP.from=e.slice(0,8)+"01";REP.to=e}else{REP.from=addD(t,-num(k));REP.to=t}render()},
 repCsv:()=>repBillsCsv(),repRefCsv:()=>repRefCsv(),repLeakCsv:()=>repLeakCsv(),repLk:id=>{REP.type=id;render()},
 repCashPrint:()=>repCashPrint(),repMisPrint:()=>repMisPrint(),repOccPrint:()=>repOccPrint()
};

/* ---- Doctor details: qualification, registration number and signature on prints ---- */
const sigImg=(name,kind)=>{const u=(S.sigs||{})[name];return u&&(S.sigOn||[]).includes(kind)?`<img src="${u}" alt="" style="display:block;max-height:16mm;max-width:55mm;margin:0 auto 1mm">`:""};
function drsView(){return `<div class="row top"><div class="sp"><h1>Doctor details</h1><small>Shown on prescriptions, discharge summaries, case sheets and letters. Add doctors in Settings.</small></div></div>
 ${S.doctors.map(n=>{const r=regOf(n),u=(S.sigs||{})[n];return `<div class="card row" style="align-items:center;gap:16px"><div class="sp"><h3>${esc(n)}</h3><div class="s">${esc(r.qual||"Qualification not set")} · ${r.reg?"Reg. No. "+esc(r.reg):"Registration number not set"}</div></div>${u?`<img src="${u}" alt="Signature of ${esc(n)}" style="max-height:48px;max-width:180px;border:1px dashed var(--line);border-radius:6px;padding:2px;background:#fff">`:`<span class="tag">No signature</span>`}${btn("drEd","Edit",n)}</div>`}).join("")}
 <div class="card"><h3>Print the signature on</h3><div class="row" style="gap:16px;margin-top:6px">${[["rx","Prescriptions"],["dis","Discharge summaries, case sheets and referral letters"]].map(([k,l])=>`<label><input type="checkbox" data-sigon="${k}" ${(S.sigOn||[]).includes(k)?"checked":""}> ${l}</label>`).join("")}</div><p class="s" style="margin-top:6px">Each document shows the signature of the doctor named on it. Only the administrator can change this.</p></div>`}
function drEdit(n){const r=regOf(n);let sig=(S.sigs||{})[n]||"";
 const d=form({t:"Doctor details · "+n,ok:"Save",v:{qual:r.qual,reg:r.reg},f:[{k:"qual",l:"Qualification",ph:"MBBS, MD (Paediatrics)",w:1},{k:"reg",l:"Registration number",ph:"KMC 110179"},
  {t:"html",k:"sg",w:1,h:`<div class="f">Signature<div class="row" style="gap:10px;margin-top:4px"><div id="sigpv" style="min-width:200px;min-height:60px;border:1px dashed var(--line);border-radius:8px;display:flex;align-items:center;justify-content:center;background:#fff">${sig?`<img src="${sig}" style="max-height:70px;max-width:240px">`:'<span class="s">No signature</span>'}</div><label class="b">Choose photo<input type="file" id="sigfile" accept="image/*" hidden></label><button type="button" class="b x" data-f="clr">Remove</button></div><small>Sign in dark ink on plain white paper, take a close, straight photo, and choose it here. The white background is made see-through.</small></div>`}],
  act:k=>{if(k==="clr"){sig="";d.querySelector("#sigpv").innerHTML='<span class="s">No signature</span>'}},
  save:async x=>{if(sig.length>160000)return "The signature picture is too large. Crop it closer and try again.";
   await mut("settings","main",s=>{const L=String(s.regnos??DEF.regnos).split("\n").map(y=>y.trim()).filter(Boolean).filter(y=>y.split("|")[0].trim().toLowerCase()!==n.toLowerCase());L.push([n,x.reg,x.qual].map(y=>String(y||"").replace(/\|/g,"/").trim()).join(" | "));s.regnos=L.join("\n");s.sigs=s.sigs||{};if(sig)s.sigs[n]=sig;else delete s.sigs[n]});toast("Saved")}});
 d.querySelector("#sigfile").addEventListener("change",e=>{const f=e.target.files[0];if(!f)return;const im=new Image(),rd=new FileReader();rd.onload=()=>{im.onload=()=>{
   const W=Math.min(1200,im.width),H=Math.round(im.height*W/im.width),c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");g.drawImage(im,0,0,W,H);const px=g.getImageData(0,0,W,H),a=px.data;let x0=W,y0=H,x1=0,y1=0;
   for(let i=0;i<a.length;i+=4){const l=(a[i]*.3+a[i+1]*.59+a[i+2]*.11),p=i/4,x=p%W,y=(p/W)|0;if(l>165){a[i+3]=0}else{const k=Math.min(1,(165-l)/90);a[i]=a[i+1]=20;a[i+2]=60;a[i+3]=Math.round(255*Math.max(.35,k));if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
   if(x1<=x0||y1<=y0){toast("No signature found in the photo. Use dark ink on white paper.");return}g.putImageData(px,0,0);const pad=8,cw=x1-x0+pad*2,chh=y1-y0+pad*2,sc=Math.min(1,600/cw,200/chh),o=document.createElement("canvas");o.width=Math.round(cw*sc);o.height=Math.round(chh*sc);o.getContext("2d").drawImage(c,x0-pad,y0-pad,cw,chh,0,0,o.width,o.height);
   sig=o.toDataURL("image/png");d.querySelector("#sigpv").innerHTML=`<img src="${sig}" style="max-height:70px;max-width:240px">`};im.src=rd.result};rd.readAsDataURL(f)})}
document.addEventListener("change",async e=>{const k=e.target.dataset&&e.target.dataset.sigon;if(!k||!isAdmin())return;const on=e.target.checked;await mut("settings","main",s=>{const L=new Set(s.sigOn||[]);if(on)L.add(k);else L.delete(k);s.sigOn=[...L]});toast(on?"Signature will print":"Signature won't print")});

/* ---- Merge duplicate patients, and duplicate referring doctors (administrator only) ---- */
const MERGE_COLS=["visits","admissions","labs","bills","fu","calls","referrals","vax","svcs","indents","disp","claims"];
async function pidDocs(c,pid){const m={};try{const s=await db.collection(c).where("pid","==",pid).get();s.docs.forEach(d=>m[d.id]={...d.data(),id:d.id})}catch(e){}for(const x of all(c))if(x.pid===pid)m[x.id]=x;return Object.values(m)}
function ptMerge(keep){const k=P(keep),nm=String(k.name||"").toLowerCase().split(/\s+/).filter(x=>x.length>2),ph=String(k.phone||"").replace(/\D/g,"").slice(-10);
 const sc=p=>{let s=0;if(ph&&String(p.phone||"").replace(/\D/g,"").slice(-10)===ph)s+=3;const n=String(p.name||"").toLowerCase();s+=nm.filter(w=>n.includes(w)).length;if(k.dob&&p.dob===k.dob)s+=2;return s};
 const C=all("patients").filter(p=>p.id!==keep&&!p.merged).map(p=>[p,sc(p)]).sort((a,b)=>b[1]-a[1]).slice(0,40);
 const lab=p=>p.name+" · "+(p.uhid||"")+(p.dob?" · born "+fd(p.dob):"")+(p.phone?" · "+p.phone:"");
 let armd="";
 form({t:"Merge a duplicate into "+k.name,ok:"Merge",f:[{t:"html",k:"i",w:1,h:`<p>Keep: <b>${esc(lab(k))}</b></p><p class="s">Choose the duplicate record. All its visits, admissions, lab tests, bills, vaccines, follow-ups and referrals move to the record you keep. The duplicate is hidden from lists, not deleted. This can't be undone from the app.</p>`},
  {k:"dup",l:"Duplicate record to merge",t:"select",w:1,o:[["","Choose…"],...C.map(([p,s])=>[p.id,(s>=3?"★ ":"")+lab(p)])],hint:"★ = same phone, name or date of birth"},{t:"html",k:"cnt",w:1,h:""}],
  ch:(r,d)=>{const el=d.querySelector("#f_cnt");if(!r.dup){el.innerHTML="";return}const n=MERGE_COLS.map(c=>[c,all(c).filter(x=>x.pid===r.dup).length]).filter(x=>x[1]);el.innerHTML=`<div class="devh">${n.length?"Loaded now: "+n.map(([c,x])=>x+" "+c).join(", ")+". Older records are found and moved too.":"No recent records on the duplicate; older ones are found and moved too."}</div>`},
  save:async r=>{if(!r.dup)return "Choose the duplicate record.";const dp=P(r.dup);if(admOf(r.dup)&&admOf(keep))return "Both records have a patient in the ward. Discharge one first.";
   if(armd!==r.dup){armd=r.dup;return "Merge "+dp.name+" ("+(dp.uhid||"")+") into "+k.name+" ("+(k.uhid||"")+")? Tap Merge again to confirm."}
   let moved=0;for(const c of MERGE_COLS){for(const x of await pidDocs(c,r.dup)){await mut(c,x.id,d=>{d.pid=keep});moved++}}
   for(const b of all("patients").filter(p=>p.motherId===r.dup))await mut("patients",b.id,d=>{d.motherId=keep});
   await mut("patients",keep,d=>{for(const f of ["phone","dob","sex","blood","place","allergy","refby","refclinic","refplace","refphone","mother","father","addr","aadhaar4"])if(!d[f]&&dp[f])d[f]=dp[f];if(dp.allergy&&d.allergy&&!d.allergy.includes(dp.allergy))d.allergy+="; "+dp.allergy;if((dp.pkgs||[]).length)d.pkgs=[...(d.pkgs||[]),...dp.pkgs];(d.merges||(d.merges=[])).push({from:r.dup,uhid:dp.uhid||"",at:nowS(),by:ME.name||op})});
   await mut("patients",r.dup,d=>{d.merged=keep;d.mergedAt=nowS();d.mergedBy=ME.name||op});
   toast("Merged: "+moved+" record"+(moved===1?"":"s")+" moved to "+k.name)}})}
function refMerge(id){const d0=D.refs[id];if(!d0)return;const L=all("refs").filter(x=>x.id!==id&&!x.merged).sort((a,b)=>a.name.localeCompare(b.name));let armd="";
 form({t:"Merge Dr. "+d0.name,ok:"Merge",f:[{t:"html",k:"i",w:1,h:`<p class="s">Use this when the same doctor was saved twice with different spellings. All referrals and patients of <b>Dr. ${esc(d0.name)}</b> move to the doctor you choose, and this entry is hidden.</p>`},{k:"to",l:"Keep this doctor",t:"select",w:1,o:[["","Choose…"],...L.map(x=>[x.id,"Dr. "+x.name+(x.place?" · "+x.place:"")+(x.phone?" · "+x.phone:"")])]}],
  save:async r=>{if(!r.to)return "Choose the doctor to keep.";const t=D.refs[r.to];if(armd!==r.to){armd=r.to;return "Move everything from Dr. "+d0.name+" to Dr. "+t.name+"? Tap Merge again to confirm."}
   const same=n=>capName(n).toLowerCase()===capName(d0.name).toLowerCase();let n=0;
   for(const x of all("referrals").filter(x=>x.ref===id)){await mut("referrals",x.id,d=>{d.ref=r.to});n++}
   for(const p of all("patients").filter(p=>same(p.refby)))await mut("patients",p.id,d=>{d.refby=t.name;d.refphone=d.refphone||t.phone||""});
   for(const a of all("admissions").filter(a=>same(a.refby)))await mut("admissions",a.id,d=>{d.refby=t.name});
   for(const v of all("visits").filter(v=>same(v.refby)))await mut("visits",v.id,d=>{d.refby=t.name});
   await mut("refs",r.to,d=>{for(const f of ["phone","clinic","place","spec"])if(!d[f]&&d0[f])d[f]=d0[f]});await mut("refs",id,d=>{d.merged=r.to});
   toast(n+" referral"+(n===1?"":"s")+" moved to Dr. "+t.name)}})}

/* ---- Pharmacy stock feeds the OPD and IPD medicine lists: medicines in stock are offered first ---- */
const STYPE=[[/\bdry\s*syrup\b/i,"DRY SYP"],[/\bsyrup\b|\bsyp\b/i,"SYP"],[/\bsusp(ension)?\b/i,"SUSP"],[/\beye\s*drops?\b/i,"EYE DROPS"],[/\bear\s*drops?\b/i,"EAR DROPS"],[/\bnasal\s*(drops?|spray)\b/i,"NASAL DROPS"],[/\bdrops?\b/i,"DROPS"],[/\btab(let)?s?\b/i,"TAB"],[/\bcap(sule)?s?\b/i,"CAP"],[/\binj(ection)?\b|\bvial\b|\bamp(oule)?\b/i,"INJ"],[/\brespules?\b|\bneb\b|\bnebuli[sz]er\b/i,"NEB"],[/\brotacaps?\b/i,"ROTACAP"],[/\binhaler\b|\bmdi\b/i,"INHALER"],[/\bsachets?\b/i,"SACHET"],[/\bgranules\b/i,"GRANULES"],[/\bspray\b/i,"SPRAY"],[/\boint(ment)?\b/i,"OINT"],[/\bcream\b/i,"CREAM"],[/\bgel\b/i,"GEL"],[/\blotion\b/i,"LOTION"],[/\bpowder\b/i,"POWDER"],[/\bsupp(ository|ositories)?\b/i,"SUPP"],[/\bsoap\b/i,"SOAP"]];
function stockMed(s){const nm=String(s.name||"").trim();if(!nm)return null;let type=typeOf(nm);if(!type){const f=STYPE.find(([r])=>r.test(nm));type=f?f[1]:""}
 const body=type&&nm.toUpperCase().startsWith(type+" ")?nm.slice(type.length+1):nm;
 const all0=[...body.matchAll(/\d+(\.\d+)?\s*(mg|mcg|µg|g|gm|ml|iu|%|units?)(\s*\/\s*\d*(\.\d+)?\s*(ml|g|mg|tab|dose|puff|drops?))?/gi)],m=all0.find(x=>x[3]||!/^(ml|g|gm)$/i.test(x[2]))||null,pk=all0.find(x=>!x[3]&&/^(ml|g|gm)$/i.test(x[2])),strength=m?m[0].replace(/\s+/g," ").replace(/\bml\b/i,"mL"):"";
 const cut=m?m.index:pk?pk.index:body.length,brand=body.slice(0,cut).replace(/\b(dry\s*syrup|syrup|suspension|susp|tablets?|tab|capsules?|cap|eye\s*drops?|ear\s*drops?|nasal\s*drops?|drops?|injection|inj|respules?|nebuliser|sachets?|cream|ointment|gel|lotion|powder|inhaler|rotacaps?)\b/gi,"").replace(/\s+/g," ").replace(/[\s\-–,]+$/,"").trim()||body;
 const drug=String(s.gen||"").trim();return drug||strength?{type,brand,drug,strength}:{type,brand:"",drug:brand,strength:""}}
function stockMeds(){const by=new Map();for(const s of all("stock")){const o=stockMed(s);if(!o)continue;const k=medLabel(o),live=num(s.qty)>0&&!(s.exp&&s.exp<today().slice(0,7));const c=by.get(k);if(!c)by.set(k,{o,live});else if(live)c.live=true}
 return [...by.values()].sort((a,b)=>(b.live-a.live)||medLabel(a.o).localeCompare(medLabel(b.o))).map(x=>x.o)}

/* ---- Backups: automatic nightly copy in the database; the administrator downloads one copy a week to keep outside ---- */
const BK={L:null,err:""};
async function bkLoad(){const {data,error}=await SB.rpc("backup_list");BK.L=error?[]:(data||[]);BK.err=error?error.message:"";if(view==="backups")render()}
const bkAge=()=>S.bkDl?diff(String(S.bkDl).slice(0,10),today()):999;
function bkBanner(){if(!isAdmin()||bkAge()<7)return "";return `<div class="card warn row" style="align-items:center"><div class="sp"><b>Download this week's backup.</b> <span class="s">${S.bkDl?"Last downloaded "+bkAge()+" days ago.":"No backup has been downloaded yet."} Keep one copy outside the HMS, on your computer or Google Drive.</span></div>${btn("nav","Open backups","backups","p")}</div>`}
function bkView(){const L=BK.L;if(!L)return `<h1 class="top">Backups</h1><p class="s">Loading…</p>`;
 if(BK.err)return `<h1 class="top">Backups</h1><div class="card warn">The backup part of the database isn't set up yet. (${esc(BK.err)})</div>`;
 const last=L[0];
 return `<div class="row top"><div class="sp"><h1>Backups</h1><small>Every night at 2:30 AM the HMS saves a full copy of all records. The last 30 days are kept, plus the 1st of each month for a year.</small></div>${btn("bkNow","Back up now")}</div>
 <div class="kp"><div><b>${last?esc(fd(last.day)):"None"}</b><span>latest backup</span></div><div><b>${L.length}</b><span>copies kept</span></div><div><b>${last?num(last.nrows).toLocaleString("en-IN"):0}</b><span>records in the latest</span></div><div><b>${S.bkDl?bkAge()+" days ago":"Never"}</b><span>last downloaded</span></div></div>
 <div class="card"><h3>Keep a copy outside the HMS every week</h3><p class="s" style="margin-top:4px">The nightly copies protect against mistakes, such as a wrong delete or edit. They live in the same database, so once a week tap <b>Download</b> on the latest copy and save the file to your computer or Google Drive. That protects against losing the whole account. The file contains patient records: keep it private and don't share it.</p></div>
 ${L.length?`<div class="tw"><table class="vt"><tr><th>Date</th><th>Made at</th><th>Type</th><th style="text-align:right">Records</th><th style="text-align:right">Size</th><th></th></tr>${L.map(b=>`<tr><td><b>${esc(fd(b.day))}</b></td><td>${esc(when(b.created_at))}</td><td>${b.kind==="manual"?"By hand":"Automatic"}</td><td style="text-align:right">${num(b.nrows).toLocaleString("en-IN")}</td><td style="text-align:right">${(num(b.size_bytes)/1048576).toFixed(2)} MB</td><td>${btn("bkDl","Download",b.day)}</td></tr>`).join("")}</table></div>`:`<p class="empty">No backups yet. The first one is made tonight, or tap Back up now.</p>`}
 <p class="s" style="margin-top:8px">If records ever need to be restored from a backup, ask for help: restoring replaces live data, so it isn't done from this page.</p>`}
const BKACT={
 bkNow:async()=>{toast("Backing up…");const {data,error}=await SB.rpc("backup_now");if(error)throw {msg:error.message};toast("Backup saved: "+num(data.rows).toLocaleString("en-IN")+" records");bkLoad()},
 bkDl:async day=>{toast("Preparing the file…");const {data,error}=await SB.rpc("backup_get",{p_day:day});if(error)throw {msg:error.message};if(!data){toast("That backup was not found.");return}
  save("Teggi HMS backup "+day+".json",JSON.stringify(data));try{await mut("settings","main",d=>{d.bkDl=nowS()})}catch(e){}toast("Downloaded. Save it to your computer or Google Drive.")}
};

/* ---- Newborn jaundice: AAP 2022 hour-specific thresholds (≥35 weeks), plotted automatically from bilirubin results ---- */
/* Values: AAP 2022 Clinical Practice Guideline (Kemper et al., Pediatrics 2022;150:e2022058859), Supplemental Tables 1–4,
   as reproduced hour by hour by NICU Hearts. Stored at the hours below and joined by straight lines in between.
   The hour-1 exchange values are extrapolated from hours 6 and 12, because the tables start at hour 1 only for phototherapy. */
const BH=[1,6,12,18,24,30,36,42,48,54,60,66,72,78,84,90,96,108,120,144,168,192,216,240,264,288,312,336];
const fill=(a,v)=>a.concat(Array(BH.length-a.length).fill(v));
const BILI={
 pn:{40:fill([8.9,10.0,11.1,12.2,13.3,14.3,15.3,16.2,17.0,17.8,18.5,19.2,19.8,20.4,20.9,21.4,21.8],21.8),
     39:fill([8.4,9.5,10.6,11.8,12.8,13.8,14.8,15.7,16.6,17.4,18.1,18.8,19.5,20.0,20.6,21.0,21.5,21.5,21.6,21.7],21.8),
     38:[7.9,8.9,10.1,11.2,12.3,13.3,14.2,15.1,16.0,16.8,17.5,18.1,18.8,19.4,19.9,20.3,20.7,20.8,20.9,21.0,21.1,21.2,21.3,21.4,21.5,21.6,21.7,21.8],
     37:[7.4,8.4,9.6,10.7,11.7,12.7,13.6,14.5,15.4,16.1,16.9,17.5,18.1,18.7,19.2,19.7,20.0,20.1,20.2,20.3,20.4,20.5,20.6,20.7,20.8,20.9,21.0,21.1],
     36:[6.9,7.9,9.0,10.1,11.2,12.1,13.1,13.9,14.8,15.5,16.2,16.9,17.5,18.0,18.5,19.0,19.3,19.4,19.4,19.5,19.6,19.7,19.8,19.9,20.1,20.2,20.3,20.4],
     35:[6.4,7.4,8.5,9.6,10.6,11.6,12.5,13.4,14.2,14.9,15.6,16.2,16.8,17.4,17.8,18.3,18.6,18.7,18.7,18.8,18.9,19.0,19.1,19.2,19.3,19.4,19.5,19.6]},
 pr:{38:fill([6.4,7.3,8.5,9.5,10.5,11.5,12.4,13.2,14.0,14.7,15.4,16.0,16.6,17.1,17.5,17.9,18.2],18.2),
     37:fill([5.9,6.9,8.0,9.0,10.0,11.0,11.9,12.7,13.5,14.2,14.9,15.5,16.1,16.6,17.1,17.6,17.9,17.9,18.0,18.1],18.2),
     36:[5.4,6.3,7.4,8.5,9.4,10.4,11.2,12.1,12.8,13.5,14.2,14.9,15.4,15.8,16.3,16.7,17.0,17.1,17.1,17.3,17.4,17.5,17.6,17.7,17.9,18.0,18.1,18.2],
     35:[4.9,5.8,6.9,7.9,8.9,9.8,10.6,11.4,12.2,12.8,13.5,14.1,14.6,15.1,15.5,15.8,16.1,16.2,16.3,16.4,16.5,16.6,16.8,16.9,17.0,17.1,17.3,17.4]},
 en:{38:fill([18.1,18.8,19.7,20.6,21.4,22.1,22.8,23.4,24.0,24.6,25.1,25.5,25.9,26.3,26.6,26.8,27.0],27.0),
     37:fill([17.1,17.8,18.7,19.5,20.3,21.1,21.8,22.5,23.1,23.7,24.3,24.8,25.2,25.7,26.0,26.3,26.6,26.7,26.7,26.9],27.0),
     36:[16.0,16.7,17.5,18.3,19.1,19.9,20.6,21.3,21.9,22.5,23.1,23.6,24.1,24.5,24.9,25.3,25.5,25.6,25.7,25.9,26.1,26.2,26.4,26.5,26.7,26.8,26.9,27.0],
     35:[14.9,15.6,16.4,17.2,17.9,18.7,19.4,20.0,20.7,21.3,21.8,22.4,22.9,23.4,23.8,24.2,24.5,24.6,24.7,24.9,25.1,25.3,25.5,25.7,25.9,26.0,26.2,26.3]},
 er:{38:fill([14.8,15.5,16.3,17.0,17.7,18.3,19.0,19.6,20.1,20.7,21.2,21.7,22.1,22.5,22.9,23.3,23.5],23.5),
     37:fill([14.4,15.0,15.7,16.5,17.2,17.9,18.5,19.1,19.7,20.2,20.7,21.2,21.7,22.1,22.5,22.8,23.1,23.2,23.2,23.4,23.5],23.5),
     36:[13.7,14.4,15.2,15.9,16.6,17.3,17.9,18.5,19.1,19.6,20.1,20.5,20.9,21.2,21.6,21.9,22.1,22.2,22.3,22.5,22.6,22.8,22.9,23.1,23.2,23.3,23.4,23.5],
     35:[13.1,13.8,14.6,15.4,16.1,16.8,17.4,17.9,18.5,18.9,19.4,19.8,20.1,20.4,20.7,20.9,21.1,21.2,21.3,21.5,21.7,21.9,22.1,22.3,22.5,22.6,22.8,22.9]}};
function biliAt(tbl,h){if(h<=BH[0])return tbl[0];for(let i=1;i<BH.length;i++)if(h<=BH[i]){const f=(h-BH[i-1])/(BH[i]-BH[i-1]);return Math.round((tbl[i-1]+f*(tbl[i]-tbl[i-1]))*10)/10}return tbl[BH.length-1]}
function biliThr(ga,risk,h){const g=Math.floor(num(ga));if(!g||g<35)return null;const kp=risk?Math.min(38,g):Math.min(40,g),ke=Math.min(38,g);
 const photo=biliAt((risk?BILI.pr:BILI.pn)[kp],h),exch=biliAt((risk?BILI.er:BILI.en)[ke],h);return {photo,exch,esc:Math.round((exch-2)*10)/10}}
const BRISK=[["iso","Isoimmune haemolytic disease (DAT positive / Rh or ABO with haemolysis)"],["g6pd","G6PD deficiency"],["hemo","Other haemolytic condition"],["alb","Albumin below 3.0 g/dL"],["sepsis","Sepsis"],["unstable","Significant clinical instability in the last 24 hours"]];
/* birth time: when not recorded, the end of the birth day is used, which gives a younger age and lower (safer) thresholds */
function birthAt(p){if(!p.dob)return null;const t=/^\d{1,2}:\d{2}/.test(p.tob||"")?p.tob.slice(0,5):"23:59";return new Date(p.dob+"T"+t.padStart(5,"0")+":00")}
const hrsAt=(p,at)=>{const b=birthAt(p);if(!b||!at)return null;const d=new Date(String(at).replace(" ","T").slice(0,16)+":00");return (d-b)/36e5};
function biliReadings(p){const R=[];
 for(const l of all("labs").filter(l=>l.pid===p.id&&l.res&&(l.st==="reported"||l.st==="entered"))){const x=(l.res||[]).find(r=>/^(total|serum)?\s*bilirubin|^tsb$/i.test(r.name||"")&&!/direct|indirect|conjugated/i.test(r.name||""));if(!x||isNaN(parseFloat(x.val)))continue;
  const at=(l.coll&&l.coll.at)||(l.date+" "+(l.time||"12:00"));R.push({at,v:parseFloat(x.val),kind:"TSB",src:"Lab",id:l.id,final:l.st==="reported"})}
 for(const x of p.bili||[])R.push({...x,src:x.kind==="TcB"?"TcB meter":"Entered"});
 for(const a of all("admissions").filter(a=>a.pid===p.id))for(const x of a.chart||[])if(num(x.bil)>0)R.push({at:x.at,v:num(x.bil),kind:"Chart",src:"Ward chart"});
 return R.map(r=>({...r,h:hrsAt(p,r.at)})).filter(r=>r.h!=null&&r.h>=0).sort((a,b)=>a.h-b.h)}
function biliRisk(p){const s=new Set((p.biliRisk||[]));for(const l of all("labs").filter(l=>l.pid===p.id&&l.res)){const al=(l.res||[]).find(r=>/^albumin/i.test(r.name||""));if(al&&parseFloat(al.val)<3&&days(p)<=14)s.add("alb")}return [...s]}
const photoOn=p=>{const a=admOf(p.id);if(!a)return null;const e=(a.equip||[]).find(e=>/photo/i.test(e.name||"")&&!e.stop);return e?{at:e.start||e.at||a.date}:null};
/* the verdict on the latest reading */
const f1=v=>Number(v).toFixed(1);
function biliState(p){const days0=days(p);if(days0==null||days0>14)return null;const ga=num(p.ga);
 if(ga&&ga<35)return {na:"Born before 35 weeks: the AAP chart does not apply. Use the NICU's preterm thresholds."};
 if(!ga)return {need:"Gestation at birth is not recorded. Add it so the jaundice chart can work."};
 const R=biliReadings(p),risk=biliRisk(p).length>0,last=R[R.length-1],po=photoOn(p);if(!last)return {ga,risk,R,po};
 const t=biliThr(ga,risk,last.h),d=Math.round((last.v-t.photo)*10)/10;
 let z,msg;if(last.v>=t.exch){z="ex";msg="At or above the EXCHANGE TRANSFUSION threshold ("+f1(t.exch)+"). Urgent: intensive phototherapy and prepare for exchange."}
 else if(last.v>=t.esc){z="esc";msg="Escalation of care: within 2 mg/dL of the exchange threshold ("+f1(t.exch)+"). Intensive phototherapy, urgent labs (TSB, albumin, CBC, DAT), consider IVIG if isoimmune."}
 else if(last.v>=t.photo){z="ph";msg=(po?"Above the phototherapy threshold ("+f1(t.photo)+") — on phototherapy.":"Above the phototherapy threshold ("+f1(t.photo)+"). Start phototherapy.")}
 else {z="ok";msg=f1(-d)+" mg/dL below the phototherapy threshold ("+f1(t.photo)+")."+(-d<2?" Close: repeat TSB/TcB as advised.":"")}
 let stop="";if(po){const h0=hrsAt(p,po.at);if(h0!=null){const t0=biliThr(ga,risk,Math.max(1,h0));stop="Phototherapy started at "+Math.round(h0)+" h. Consider stopping when TSB is below "+f1(t0.photo-2)+" mg/dL (2 below the threshold when it started)."}}
 const rising=R.length>1&&po&&last.v>R[R.length-2].v;
 return {ga,risk,R,po,last,t,z,msg,stop,rising,tob:!!p.tob}}
function biliSvg(p,st){const R=st.R||[],ga=st.ga,risk=st.risk,age=Math.max(0,hrsAt(p,nowS())||0),maxH=age<=100&&R.every(r=>r.h<=100)?120:age<=180&&R.every(r=>r.h<=180)?192:336;
 const W=640,H=240,L=34,B=24,T=8,Rr=10,ymax=Math.max(28,...R.map(r=>r.v+2)),x=h=>L+(W-L-Rr)*h/maxH,y=v=>T+(H-T-B)*(1-v/ymax);
 const line=k=>{let s="";for(let h=1;h<=maxH;h+=2){const t=biliThr(ga,risk,h);s+=(s?"L":"M")+x(h).toFixed(1)+","+y(t[k]).toFixed(1)}return s};
 const gx=[];for(let h=0;h<=maxH;h+=maxH>200?24:12)gx.push(`<line x1="${x(h)}" x2="${x(h)}" y1="${T}" y2="${H-B}" stroke="#e3ecec"/><text x="${x(h)}" y="${H-8}" font-size="10" text-anchor="middle" fill="#567">${h}</text>`);
 const gy=[];for(let v=0;v<=ymax;v+=5)gy.push(`<line x1="${L}" x2="${W-Rr}" y1="${y(v)}" y2="${y(v)}" stroke="#e3ecec"/><text x="${L-4}" y="${y(v)+3}" font-size="10" text-anchor="end" fill="#567">${v}</text>`);
 const pts=R.map(r=>{const t=biliThr(ga,risk,r.h),c=r.v>=t.exch?"#b3261e":r.v>=t.esc?"#d9480f":r.v>=t.photo?"#e8a400":"#1d7f5a";return `<circle cx="${x(Math.min(r.h,maxH)).toFixed(1)}" cy="${y(r.v).toFixed(1)}" r="${r.kind==="TcB"?4:5}" fill="${r.kind==="TcB"?"#fff":c}" stroke="${c}" stroke-width="2"><title>${esc(r.kind+" "+r.v+" mg/dL at "+Math.round(r.h)+" h ("+r.at+")")}</title></circle>`}).join("");
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bilirubin chart" style="width:100%;max-width:720px;background:#fff;border:1px solid var(--line);border-radius:10px">${gx.join("")}${gy.join("")}
 <path d="${line("exch")}" fill="none" stroke="#b3261e" stroke-width="2"/><path d="${line("esc")}" fill="none" stroke="#d9480f" stroke-width="1.5" stroke-dasharray="5 4"/><path d="${line("photo")}" fill="none" stroke="#1565c0" stroke-width="2.2"/>
 ${age<=maxH?`<line x1="${x(age)}" x2="${x(age)}" y1="${T}" y2="${H-B}" stroke="#888" stroke-dasharray="2 3"/><text x="${x(age)+3}" y="${T+10}" font-size="10" fill="#666">now</text>`:""}${R.length>1?`<path d="${R.map((r,i)=>(i?"L":"M")+x(Math.min(r.h,maxH)).toFixed(1)+","+y(r.v).toFixed(1)).join("")}" fill="none" stroke="#333" stroke-width="1" opacity=".5"/>`:""}${pts}
 <text x="${L+4}" y="${H-B-4}" font-size="10" fill="#567">Age in hours</text></svg>
 <div class="row s" style="gap:12px;margin-top:2px"><span><i class="lg" style="background:#1565c0"></i>Phototherapy</span><span><i class="lg" style="background:#d9480f"></i>Escalation (exchange − 2)</span><span><i class="lg" style="background:#b3261e"></i>Exchange transfusion</span><span>● TSB ○ TcB</span></div>`}
function biliCard(p,a){const st=biliState(p);if(!st)return "";
 if(st.na||st.need)return `<div class="card bili"><h3>Jaundice chart</h3><p class="s">${esc(st.na||st.need)}</p>${st.need&&ok("biliAdd")?btn("biliSet","Add gestation & birth time",p.id):""}</div>`;
 const z=st.z,cls={ex:"r",esc:"r",ph:"y",ok:"g"}[z]||"",rk=biliRisk(p);
 return `<div class="card bili ${z==="ex"||z==="esc"?"bad":""}"><div class="row" style="align-items:center"><h3 class="sp">Jaundice chart <small>AAP 2022 · ${st.ga} weeks · ${rk.length?"with neurotoxicity risk factors":"no extra risk factors"}</small></h3>${ok("biliAdd")?btn("biliAdd","Add TcB / TSB",p.id)+btn("biliSet","Risk factors & birth time",p.id):""}</div>
 ${st.last?`<div class="bmsg ${cls}"><b>${esc(st.last.kind)} ${st.last.v} mg/dL at ${Math.round(st.last.h)} h:</b> ${esc(st.msg)}${st.rising&&z!=="ok"?" <b>Rising despite phototherapy</b>: use the exchange thresholds for babies with risk factors.":""}${st.last.kind==="TcB"&&z!=="ok"?" This is a TcB: confirm with a serum TSB.":""}</div>`:`<p class="s">No bilirubin yet. Results of the Serum bilirubin test plot here by themselves.</p>`}
 ${st.stop?`<p class="s" style="margin-top:4px">${esc(st.stop)}</p>`:""}${!st.tob?`<p class="s" style="margin-top:4px;color:var(--bad)">Time of birth not recorded: the chart uses the end of the birth day, which makes the baby younger and the thresholds lower. Add the time of birth for exact hours.</p>`:""}
 ${biliSvg(p,st)}${rk.length?`<p class="s">Risk factors: ${rk.map(k=>esc((BRISK.find(x=>x[0]===k)||[k,k])[1])).join("; ")}.</p>`:""}
 <p class="s" style="margin-top:4px">A guide based on the AAP 2022 guideline for babies born at 35 weeks or later. The treating doctor decides treatment.</p></div>`}
function biliBanner(){if(!(ok("ipd")||ok("clinical")))return "";const L=inAdm().map(a=>[a,P(a.pid)]).map(([a,p])=>[a,p,biliState(p)]).filter(([a,p,s])=>s&&s.last&&(s.z==="ex"||s.z==="esc"||(s.z==="ph"&&!s.po)));
 return L.length?`<div class="card warn"><b>Jaundice needs attention</b>${L.map(([a,p,s])=>`<div class="row" style="align-items:center;margin-top:4px"><span class="sp"><b>${esc(p.name)}</b> (${esc(a.ward)} ${esc(a.bed)}) · ${esc(s.last.kind)} ${s.last.v} at ${Math.round(s.last.h)} h · ${s.z==="ex"?"above EXCHANGE threshold":s.z==="esc"?"escalation of care":"above phototherapy threshold, not on phototherapy"}</span>${btn("ipd","Open",a.id)}</div>`).join("")}</div>`:""}
function biliAdd(pid){const p=P(pid);form({t:"Bilirubin reading · "+p.name,ok:"Save",v:{kind:"TcB",date:today(),time:nowT()},f:[{k:"kind",l:"Type",t:"select",o:[["TcB","TcB (skin meter)"],["TSB","TSB (blood, outside lab or bedside)"]]},{k:"v",l:"Bilirubin mg/dL",t:"num",req:1},{k:"date",l:"Date",t:"date",req:1},{k:"time",l:"Time",t:"time",req:1},{t:"html",k:"i",w:1,h:`<p class="s">Serum bilirubin tests done in the hospital lab plot by themselves; enter only meter readings and outside results here.</p>`}],
 save:async r=>{const v=parseFloat(r.v);if(!(v>0&&v<40))return "Enter the bilirubin in mg/dL (for µmol/L divide by 17.1).";if(r.date+" "+r.time>nowS())return "That time is in the future.";await mut("patients",pid,d=>{(d.bili||(d.bili=[])).push({at:r.date+" "+r.time,v,kind:r.kind,by:ME.name||op})});
  const s=biliState(P(pid));toast(s&&s.msg?s.msg:"Saved")}})}
function biliSet(pid){const p=P(pid);form({t:"Jaundice details · "+p.name,ok:"Save",v:{ga:p.ga||"",tob:p.tob||"",risk:p.biliRisk||[]},f:[{k:"ga",l:"Gestation at birth (completed weeks)",t:"num",req:1},{k:"tob",l:"Time of birth",t:"time"},{k:"risk",l:"Neurotoxicity risk factors (other than gestation)",t:"checks",o:BRISK,w:1},{t:"html",k:"i",w:1,h:`<p class="s">Albumin below 3.0 from the lab is picked up by itself.</p>`}],
 save:async r=>{const g=num(r.ga);if(!(g>=22&&g<=44))return "Enter gestation in weeks, 22–44.";await mut("patients",pid,d=>{d.ga=g;d.tob=r.tob;d.biliRisk=r.risk});toast("Saved")}})}
function biliAfterLab(pid){setTimeout(()=>{const p=P(pid),s=biliState(p);if(!s||!s.last||s.last.src!=="Lab")return;if(s.z==="ok"){toast("Bilirubin plotted: "+s.msg);return}if([...document.querySelectorAll("dialog[open]")].some(x=>!(typeof IPDW!=="undefined"&&IPDW&&(x===IPDW.el||IPDW.el.contains(x)||x.contains(IPDW.el)))))return;
 form({t:"Jaundice · "+p.name,ok:"Done",f:[{t:"html",k:"i",w:1,h:`<div class="bmsg ${s.z==="ph"?"y":"r"}"><b>TSB ${s.last.v} mg/dL at ${Math.round(s.last.h)} hours:</b> ${esc(s.msg)}</div><p style="margin-top:8px">Inform the treating doctor now. The value is plotted on the jaundice chart on the patient's page and IPD summary.</p>`}],save:async()=>{}})},900)}

/* ---- PEWS: modified Brighton Paediatric Early Warning Score (Akre et al. 2010; as used by Solevåg et al. 2013), worked out from each chart entry ---- */
/* resting normal ranges by age (the paper's Table 2) */
const PEWSN=[[30,100,180,40,60],[365,100,180,35,40],[4*365,70,110,25,30],[7*365,70,110,21,23],[13*365,70,110,19,21],[99999,55,90,16,18]];
const pewsNorm=p=>{const d=days(p)??3650;const r=PEWSN.find(x=>d<x[0])||PEWSN[5];return {hrLo:r[1],hrHi:r[2],rrLo:r[3],rrHi:r[4]}};
const PRETR=[["","Not checked"],["none","None"],["ret","Retractions"],["jug","Jugular (neck) retractions"],["grunt","Retractions with grunting"]];
const PCOL=[["","Not checked"],["pink","Normal / pink"],["pale","Pale"],["grey","Grey or cyanosed"],["mott","Grey / cyanosed and mottled"]];
const PAVPU=[["","Not checked"],["A","Alert"],["V","Responds to voice"],["P","Responds only to pain"],["U","Unresponsive"]];
const pewsOn=a=>a&&!a.out&&a.ward!=="NICU";
function pewsCalc(x,p){const n=pewsNorm(p),rr=num(x.rr),hr=num(x.hr),o2=num(x.o2),fi=num(x.fio2),crt=num(x.crt),miss=[];
 const resp=(()=>{if(!rr&&!x.retr&&!o2&&!fi&&!x.sup){miss.push("breathing");return 0}
  if((rr&&rr>=n.rrHi+30)||(rr&&rr<=n.rrLo-5&&/ret|jug|grunt/.test(x.retr||""))||x.retr==="grunt"||o2>=8||fi>50)return 3;
  if((rr&&rr>=n.rrHi+20)||x.retr==="jug"||o2>=5||fi>40)return 2;
  if((rr&&rr>=n.rrHi+10)||x.retr==="ret"||o2>=2||fi>30)return 1;
  if(/prongs/i.test(x.sup||"")&&!o2)miss.push("oxygen flow");return 0})();
 const circ=(()=>{if(!hr&&!x.col&&!crt){miss.push("circulation");return 0}
  if(x.col==="mott"||(hr&&hr>n.hrHi+30)||(hr&&hr<n.hrLo)||crt>=5)return 3;
  if(x.col==="grey"||(hr&&hr>=n.hrHi+20)||crt>=4)return 2;
  if(x.col==="pale"||crt>=3)return 1;return 0})();
 const dis={A:0,V:1,P:2,U:3}[x.avpu];if(dis==null)miss.push("AVPU");
 const extra=(/CPAP/i.test(x.sup||"")||x.neb==="Yes"?2:0)+(x.pov==="Yes"?2:0);
 const tot=resp+circ+(dis||0)+extra;return {tot,resp,circ,dis:dis??null,extra,miss,max3:resp===3||circ===3||dis===3}}
function pewsAct(s){if(!s)return ["",""];if(s.tot>=5||s.max3)return ["r",s.max3&&s.tot<5?"One area scores 3: doctor to review urgently.":"PEWS 5 or more: doctor in charge to review now; consider PICU / senior help."];
 if(s.tot===4)return ["r","PEWS 4: doctor to see the child within 30 minutes."];if(s.tot>=2)return ["y","PEWS "+s.tot+": inform the doctor; recheck after simple measures (fever, nebuliser)."];return ["g","PEWS "+s.tot+": routine observations."]}
const pewsTag=v=>`<span class="tag ${v>=4?"r":v>=2?"y":"g"}">${v}</span>`;
function pewsLast(a){const p=P(a.pid),c=(a.chart||[]).filter(x=>x.hr||x.rr||x.avpu||x.retr||x.col).sort((x,y)=>x.at<y.at?-1:1),x=c[c.length-1];if(!x)return null;const s=pewsCalc(x,p);return {...s,at:x.at,prev:c.length>1?pewsCalc(c[c.length-2],p).tot:null}}
function pewsLive(r,d,a){const el=d.querySelector("#f_pewsl");if(!el||!pewsOn(a))return;const s=pewsCalc(r,P(a.pid)),[c,t]=pewsAct(s);el.innerHTML=`<div class="bmsg ${c}"><b>PEWS ${s.tot}${s.miss.length?" (so far)":""}</b> · breathing ${s.resp}, circulation ${s.circ}, AVPU ${s.dis??"–"}${s.extra?", extra "+s.extra:""}. ${esc(t)}${s.miss.length?`<div class="s">Not yet entered: ${esc(s.miss.join(", "))}.</div>`:""}</div>`}
function pewsCard(a,p){if(!pewsOn(a))return "";const s=pewsLast(a);const c=(a.chart||[]).filter(x=>x.hr||x.rr||x.avpu).slice(-12);
 if(!s)return `<div class="card"><h3>PEWS</h3><p class="s">No vitals charted yet. PEWS is worked out from each chart entry (breathing, circulation, AVPU).</p></div>`;
 const [cl,t]=pewsAct(s),h=Math.round((Date.now()-new Date(s.at.replace(" ","T")))/36e5);
 return `<div class="card ${cl==="r"?"bili bad":""}"><div class="row" style="align-items:center"><h3 class="sp">PEWS <small>${esc(fd(s.at.slice(0,10)))} ${esc(s.at.slice(11))}${h>=4?" · "+h+" h ago":""}</small></h3>${c.map(x=>pewsTag(pewsCalc(x,p).tot)).join(" ")}</div>
 <div class="bmsg ${cl}"><b>PEWS ${s.tot}</b>${s.prev!=null&&s.tot>s.prev?` <b>(up from ${s.prev})</b>`:""} · breathing ${s.resp}, circulation ${s.circ}, AVPU ${s.dis??"not checked"}${s.extra?", extra "+s.extra:""}. ${esc(t)}${s.miss.length?`<div class="s">Missing at the last check: ${esc(s.miss.join(", "))}. The score may be higher.</div>`:""}</div>
 <p class="s">Modified Brighton PEWS. Actions follow the published proposal (inform at 2–3, review within 30 min at 4, urgent at 5+); the treating doctor decides.</p></div>`}
function pewsBanner(){if(!(ok("ipd")||ok("clinical")))return "";const L=inAdm().filter(pewsOn).map(a=>[a,pewsLast(a)]).filter(([a,s])=>s&&(s.tot>=4||s.max3||(s.prev!=null&&s.tot>=3&&s.tot>s.prev)));
 return L.length?`<div class="card warn"><b>PEWS needs attention</b>${L.map(([a,s])=>`<div class="row" style="align-items:center;margin-top:4px"><span class="sp"><b>${esc(P(a.pid).name)}</b> (${esc(a.ward)} ${esc(a.bed)}) · PEWS ${s.tot}${s.prev!=null&&s.tot>s.prev?" (up from "+s.prev+")":""} at ${esc(s.at.slice(11))}</span>${btn("ipd","Open",a.id)}</div>`).join("")}</div>`:""}
function pewsAfter(aid){setTimeout(()=>{const a=D.admissions[aid];if(!pewsOn(a))return;const s=pewsLast(a);if(!s||!(s.tot>=4||s.max3)||[...document.querySelectorAll("dialog[open]")].some(x=>!(typeof IPDW!=="undefined"&&IPDW&&(x===IPDW.el||IPDW.el.contains(x)||x.contains(IPDW.el)))))return;const [c,t]=pewsAct(s);
 form({t:"PEWS "+s.tot+" · "+P(a.pid).name,ok:"Done",f:[{t:"html",k:"i",w:1,h:`<div class="bmsg ${c}"><b>${esc(t)}</b></div><p style="margin-top:8px">Call the duty doctor now and note who was informed in the chart note.</p>`}],save:async()=>{}})},700)}
const PLAB={retr:PRETR,col:PCOL,avpu:PAVPU};

/* ---- Critical lab values: flagged on saving, the doctor is alerted until someone acknowledges ---- */
/* Extra limits on top of those built into the test list (sodium, potassium, calcium, lactate, pH, pCO2).
   These are starting defaults for the hospital to check and change under Administration → Critical values. Ages in days. */
const CRIT0=[{n:"Random blood glucose",u:"mg/dL",a:0,b:30,lo:45,hi:400},{n:"Random blood glucose",u:"mg/dL",a:30,b:99999,lo:54,hi:400},
 {n:"Haemoglobin",u:"g/dL",a:0,b:30,lo:10,hi:""},{n:"Haemoglobin",u:"g/dL",a:30,b:99999,lo:7,hi:""},
 {n:"Platelet count",u:"lakh/cumm",a:0,b:99999,lo:0.2,hi:10},{n:"Total leucocyte count",u:"/cumm",a:0,b:99999,lo:2000,hi:30000},
 {n:"Absolute neutrophil count",u:"/cumm",a:0,b:99999,lo:500,hi:""},{n:"Ionised calcium",u:"mmol/L",a:0,b:99999,lo:0.8,hi:""},
 {n:"Magnesium",u:"mg/dL",a:0,b:99999,lo:1,hi:""},{n:"Ammonia",u:"µg/dL",a:0,b:99999,lo:"",hi:100},
 {n:"Sodium",u:"mmol/L",a:0,b:99999,lo:125,hi:155},{n:"Potassium",u:"mmol/L",a:0,b:30,lo:2.5,hi:7},{n:"Potassium",u:"mmol/L",a:30,b:99999,lo:2.5,hi:6.5},
 {n:"Lactate",u:"mmol/L",a:0,b:99999,lo:"",hi:4},{n:"Serum creatinine",u:"mg/dL",a:365,b:99999,lo:"",hi:2}];
/* results in words that are always critical */
const CRITQ=[[/^(result|organism)$/i,/blood culture|csf culture/i,v=>v&&!/no growth|sterile|negative|nil|contaminant|awaited|pending/i.test(v)],
 [/^gram stain$/i,/csf/i,v=>v&&!/no organism|not seen|nil|negative/i.test(v)],[/^p\. ?falciparum$/i,/./,v=>/positive|seen|present|\+/i.test(v||"")]];
const critList=()=>Array.isArray(S.crit)&&S.crit.length?S.crit:CRIT0;
function critMark(res,p,test){const d=days(p)??3650,out=[];
 for(const x of res){if(!x||x.val==null||x.val==="")continue;let hit=x.flag==="Critical";const v=parseFloat(x.val);
  if(!hit&&!isNaN(v))hit=critList().some(c=>c.n.toLowerCase()===String(x.name||"").toLowerCase()&&d>=num(c.a)&&d<num(c.b||99999)&&((c.lo!==""&&v<num(c.lo))||(c.hi!==""&&v>num(c.hi))));
  if(!hit)hit=CRITQ.some(([pn,tn,f])=>pn.test(x.name||"")&&tn.test(test||"")&&f(String(x.val)));
  if(hit){x.flag="Critical";out.push(x)}}
 return out}
const critOpen=()=>all("labs").filter(l=>l.crit&&!l.critAck&&String(l.crit.at).slice(0,10)>=addD(today(),-7));
const critTxt=l=>(l.crit.items||[]).map(x=>x.name+" "+x.val+(x.unit?" "+x.unit:"")).join(", ");
function critBanner(){if(!(ok("critAck")||ok("ipd")||can("lab")))return "";const L=critOpen();if(!L.length)return "";
 return `<div class="card warn" style="border-color:var(--bad)"><b style="color:var(--bad)">Critical lab results not yet acknowledged by a doctor</b>${L.map(l=>{const a=admOf(l.pid);return `<div class="row" style="align-items:center;margin-top:4px"><span class="sp"><b>${esc(P(l.pid).name)}</b>${a?" ("+esc(a.ward)+" "+esc(a.bed)+")":""} · ${esc(l.test)}: <b>${esc(critTxt(l))}</b> · ${esc(String(l.crit.at).slice(11,16))}${l.critTold?` · told: ${esc(l.critTold)}`:""}</span>${ok("critAck")?btn("critAck","Acknowledge",l.id,"p"):""}</div>`}).join("")}</div>`}
function critCard(p){const L=critOpen().filter(l=>l.pid===p.id);if(!L.length)return "";return `<div class="card bili bad"><h3 style="color:var(--bad)">Critical result</h3>${L.map(l=>`<div class="row" style="align-items:center;margin-top:4px"><span class="sp">${esc(l.test)}: <b>${esc(critTxt(l))}</b> · ${esc(String(l.crit.at).slice(0,16))}</span>${ok("critAck")?btn("critAck","Acknowledge",l.id,"p"):""}</div>`).join("")}</div>`}
function critAckForm(id){const l=D.labs[id];if(!l)return;form({t:"Acknowledge critical result · "+P(l.pid).name,ok:"Acknowledge",f:[{t:"html",k:"i",w:1,h:`<div class="bmsg r"><b>${esc(l.test)}:</b> ${esc(critTxt(l))}</div>`},{k:"note",l:"Action taken",req:1,w:1,list:["Seen, treatment started","Repeat sample sent","Seen, no change needed (expected)","Spoken to the family"]}],
 save:async r=>{await mut("labs",id,d=>{d.critAck={by:ME.name||op,at:nowS(),note:r.note}});toast("Acknowledged")}})}
function critView(){const L=critList();return `<div class="row top"><div class="sp"><h1>Critical values</h1><small>A result outside these limits is marked Critical when the lab saves it. The doctor then sees it on the dashboard, patient page, IPD summary and bed board until a doctor acknowledges it.</small></div>${btn("critEd","Edit limits")}</div>
 <div class="tw"><table class="vt"><tr><th>Test result</th><th>Unit</th><th>Age</th><th style="text-align:right">Critical if below</th><th style="text-align:right">Critical if above</th></tr>${L.map(c=>`<tr><td>${esc(c.n)}</td><td>${esc(c.u||"")}</td><td>${num(c.a)===0&&num(c.b||99999)>=99999?"All ages":num(c.b||99999)>=99999?"From "+c.a+" days":c.a+"–"+c.b+" days"}</td><td style="text-align:right">${c.lo===""?"–":esc(c.lo)}</td><td style="text-align:right">${c.hi===""?"–":esc(c.hi)}</td></tr>`).join("")}</table></div>
 <div class="card"><h3>Always critical</h3><p class="s">Any growth in a blood or CSF culture, organisms on a CSF Gram stain, and P. falciparum positive. Sodium, potassium, calcium, lactate, pH and pCO₂ limits built into the test list also apply.</p></div>
 <p class="s">${Array.isArray(S.crit)&&S.crit.length?"These are your hospital's limits.":"These are starting defaults. Please check them and change any that differ from your hospital's policy."}</p>`}
function critEdit(){const names=[...new Set([...TM0,...(S.tests||[])].flatMap(t=>(t.params||[]).map(x=>x.name)))];
 form({t:"Critical value limits",ok:"Save",f:[{k:"c",t:"rows",l:"Limits",add:"Add limit",d:critList().map(c=>({...c})),c:[{k:"n",l:"Test result",w:2.2,m:6,dl:"dl_cr"},{k:"u",l:"Unit",w:1,m:2},{k:"a",l:"From age (days)",n:1,w:.9,m:2},{k:"b",l:"To age (days)",n:1,w:.9,m:2},{k:"lo",l:"Below",n:1,w:.8,m:1},{k:"hi",l:"Above",n:1,w:.8,m:1}]},
  {t:"html",k:"dl",w:1,h:`<datalist id="dl_cr">${names.map(n=>`<option value="${esc(n)}">`).join("")}</datalist><p class="s">Leave "To age" empty for no upper age. Leave Below or Above empty if there is no limit on that side.</p>`}],
  save:async r=>{const L=r.c.filter(x=>x.n).map(x=>({n:x.n.trim(),u:x.u||"",a:num(x.a)||0,b:x.b===""||x.b==null?99999:num(x.b),lo:x.lo===""||x.lo==null?"":num(x.lo),hi:x.hi===""||x.hi==null?"":num(x.hi)}));
   if(L.some(x=>x.lo===""&&x.hi===""))return "Each limit needs a Below or an Above value.";await mut("settings","main",d=>{d.crit=L});toast("Critical limits saved")}})}

/* WHO Child Growth Standards 2006 (0–5 y), WHO Growth Reference 2007 (5–19 y) and UK90 preterm reference (23–42 weeks), as L, M, S by month or week. */
const GCD={"wfa_m":{"a0":0.0,"step":1,"u":"month","d":[[0.3487,3.3464,0.14602],[0.2297,4.4709,0.13395],[0.197,5.5675,0.12385],[0.1738,6.3762,0.11727],[0.1553,7.0023,0.11316],[0.1395,7.5105,0.1108],[0.1257,7.934,0.10958],[0.1134,8.297,0.10902],[0.1021,8.6151,0.10882],[0.0917,8.9014,0.10881],[0.082,9.1649,0.10891],[0.073,9.4122,0.10906],[0.0644,9.6479,0.10925],[0.0563,9.8749,0.10949],[0.0487,10.0953,0.10976],[0.0413,10.3108,0.11007],[0.0343,10.5228,0.11041],[0.0275,10.7319,0.11079],[0.0211,10.9385,0.11119],[0.0148,11.143,0.11164],[0.0087,11.3462,0.11211],[0.0029,11.5486,0.11261],[-0.0028,11.7504,0.11314],[-0.0083,11.9514,0.11369],[-0.0137,12.1515,0.11426],[-0.0189,12.3502,0.11485],[-0.024,12.5466,0.11544],[-0.0289,12.7401,0.11604],[-0.0337,12.9303,0.11664],[-0.0385,13.1169,0.11723],[-0.0431,13.3,0.11781],[-0.0476,13.4798,0.11839],[-0.052,13.6567,0.11896],[-0.0564,13.8309,0.11953],[-0.0606,14.0031,0.12008],[-0.0648,14.1736,0.12062],[-0.0689,14.3429,0.12116],[-0.0729,14.5113,0.12168],[-0.0769,14.6791,0.1222],[-0.0808,14.8466,0.12271],[-0.0846,15.014,0.12322],[-0.0883,15.1813,0.12373],[-0.092,15.3486,0.12425],[-0.0957,15.5158,0.12478],[-0.0993,15.6828,0.12531],[-0.1028,15.8497,0.12586],[-0.1063,16.0163,0.12643],[-0.1097,16.1827,0.127],[-0.1131,16.3489,0.12759],[-0.1165,16.515,0.12819],[-0.1198,16.6811,0.1288],[-0.123,16.8471,0.12943],[-0.1262,17.0132,0.13005],[-0.1294,17.1792,0.13069],[-0.1325,17.3452,0.13133],[-0.1356,17.5111,0.13197],[-0.1387,17.6768,0.13261],[-0.1417,17.8422,0.13325],[-0.1447,18.0073,0.13389],[-0.1477,18.1722,0.13453],[-0.1506,18.3366,0.13517]]},"wfa_f":{"a0":0.0,"step":1,"u":"month","d":[[0.3809,3.2322,0.14171],[0.1714,4.1873,0.13724],[0.0962,5.1282,0.13],[0.0402,5.8458,0.12619],[-0.005,6.4237,0.12402],[-0.043,6.8985,0.12274],[-0.0756,7.297,0.12204],[-0.1039,7.6422,0.12178],[-0.1288,7.9487,0.12181],[-0.1507,8.2254,0.12199],[-0.17,8.48,0.12223],[-0.1872,8.7192,0.12247],[-0.2024,8.9481,0.12268],[-0.2158,9.1699,0.12283],[-0.2278,9.387,0.12294],[-0.2384,9.6008,0.12299],[-0.2478,9.8124,0.12303],[-0.2562,10.0226,0.12306],[-0.2637,10.2315,0.12309],[-0.2703,10.4393,0.12315],[-0.2762,10.6464,0.12323],[-0.2815,10.8534,0.12335],[-0.2862,11.0608,0.1235],[-0.2903,11.2688,0.12369],[-0.2941,11.4775,0.1239],[-0.2975,11.6864,0.12414],[-0.3005,11.8947,0.12441],[-0.3032,12.1015,0.12472],[-0.3057,12.3059,0.12506],[-0.308,12.5073,0.12545],[-0.3101,12.7055,0.12587],[-0.312,12.9006,0.12633],[-0.3138,13.093,0.12683],[-0.3155,13.2837,0.12737],[-0.3171,13.4731,0.12794],[-0.3186,13.6618,0.12855],[-0.3201,13.8503,0.12919],[-0.3216,14.0385,0.12988],[-0.323,14.2265,0.13059],[-0.3243,14.414,0.13135],[-0.3257,14.601,0.13213],[-0.327,14.7873,0.13293],[-0.3283,14.9727,0.13376],[-0.3296,15.1573,0.1346],[-0.3309,15.341,0.13545],[-0.3322,15.524,0.1363],[-0.3335,15.7064,0.13716],[-0.3348,15.8882,0.138],[-0.3361,16.0697,0.13884],[-0.3374,16.2511,0.13968],[-0.3387,16.4322,0.14051],[-0.34,16.6133,0.14132],[-0.3414,16.7942,0.14213],[-0.3427,16.9748,0.14293],[-0.344,17.1551,0.14371],[-0.3453,17.3347,0.14448],[-0.3466,17.5136,0.14525],[-0.3479,17.6916,0.146],[-0.3492,17.8686,0.14675],[-0.3505,18.0445,0.14748],[-0.3518,18.2193,0.14821]]},"lfa_m":{"a0":0.0,"step":1,"u":"month","d":[[1.0,49.8842,0.03795],[1.0,54.7244,0.03557],[1.0,58.4249,0.03424],[1.0,61.4292,0.03328],[1.0,63.886,0.03257],[1.0,65.9026,0.03204],[1.0,67.6236,0.03165],[1.0,69.1645,0.03139],[1.0,70.5994,0.03124],[1.0,71.9687,0.03117],[1.0,73.2812,0.03118],[1.0,74.5388,0.03125],[1.0,75.7488,0.03137],[1.0,76.9186,0.03154],[1.0,78.0497,0.03174],[1.0,79.1458,0.03197],[1.0,80.2113,0.03222],[1.0,81.2487,0.0325],[1.0,82.2587,0.03279],[1.0,83.2418,0.0331],[1.0,84.1996,0.03342],[1.0,85.1348,0.03376],[1.0,86.0477,0.0341],[1.0,86.941,0.03445],[1.0,87.8161,0.03479],[1.0,87.1161,0.03507],[1.0,87.972,0.03542],[1.0,88.8065,0.03576],[1.0,89.6197,0.0361],[1.0,90.412,0.03642],[1.0,91.1828,0.03674],[1.0,91.9327,0.03704],[1.0,92.6631,0.03733],[1.0,93.3753,0.03761],[1.0,94.0711,0.03787],[1.0,94.7532,0.03812],[1.0,95.4236,0.03836],[1.0,96.0835,0.03858],[1.0,96.7337,0.03879],[1.0,97.3749,0.039],[1.0,98.0073,0.03919],[1.0,98.631,0.03937],[1.0,99.2459,0.03954],[1.0,99.8515,0.03971],[1.0,100.4485,0.03986],[1.0,101.0374,0.04002],[1.0,101.6186,0.04016],[1.0,102.1933,0.04031],[1.0,102.7625,0.04045],[1.0,103.3273,0.04059],[1.0,103.8886,0.04073],[1.0,104.4473,0.04086],[1.0,105.0041,0.041],[1.0,105.5596,0.04113],[1.0,106.1138,0.04126],[1.0,106.6668,0.04139],[1.0,107.2188,0.04152],[1.0,107.7697,0.04165],[1.0,108.3198,0.04177],[1.0,108.8689,0.0419],[1.0,109.417,0.04202],[1.0,109.9638,0.04214]]},"lfa_f":{"a0":0.0,"step":1,"u":"month","d":[[1.0,49.1477,0.0379],[1.0,53.6872,0.0364],[1.0,57.0673,0.03568],[1.0,59.8029,0.0352],[1.0,62.0899,0.03486],[1.0,64.0301,0.03463],[1.0,65.7311,0.03448],[1.0,67.2873,0.03441],[1.0,68.7498,0.0344],[1.0,70.1435,0.03444],[1.0,71.4818,0.03452],[1.0,72.771,0.03464],[1.0,74.015,0.03479],[1.0,75.2176,0.03496],[1.0,76.3817,0.03514],[1.0,77.5099,0.03534],[1.0,78.6055,0.03555],[1.0,79.671,0.03576],[1.0,80.7079,0.03598],[1.0,81.7182,0.0362],[1.0,82.7036,0.03643],[1.0,83.6654,0.03666],[1.0,84.604,0.03688],[1.0,85.5202,0.03711],[1.0,86.4153,0.03734],[1.0,85.7153,0.03764],[1.0,86.5904,0.03786],[1.0,87.4462,0.03808],[1.0,88.283,0.0383],[1.0,89.1004,0.03851],[1.0,89.8991,0.03872],[1.0,90.6797,0.03893],[1.0,91.443,0.03913],[1.0,92.1906,0.03933],[1.0,92.9239,0.03952],[1.0,93.6444,0.03971],[1.0,94.3533,0.03989],[1.0,95.0515,0.04006],[1.0,95.7399,0.04024],[1.0,96.4187,0.04041],[1.0,97.0885,0.04057],[1.0,97.7493,0.04073],[1.0,98.4015,0.04089],[1.0,99.0448,0.04105],[1.0,99.6795,0.0412],[1.0,100.3058,0.04135],[1.0,100.9238,0.0415],[1.0,101.5337,0.04164],[1.0,102.136,0.04179],[1.0,102.7312,0.04193],[1.0,103.3197,0.04206],[1.0,103.9021,0.0422],[1.0,104.4786,0.04233],[1.0,105.0494,0.04246],[1.0,105.6148,0.04259],[1.0,106.1748,0.04272],[1.0,106.7295,0.04285],[1.0,107.2788,0.04298],[1.0,107.8227,0.0431],[1.0,108.3613,0.04322],[1.0,108.8948,0.04334],[1.0,109.4233,0.04347]]},"hcfa_m":{"a0":0.0,"step":1,"u":"month","d":[[1.0,34.4618,0.03686],[1.0,37.2759,0.03133],[1.0,39.1285,0.02997],[1.0,40.5135,0.02918],[1.0,41.6317,0.02868],[1.0,42.5576,0.02837],[1.0,43.3306,0.02817],[1.0,43.9803,0.02804],[1.0,44.53,0.02796],[1.0,44.9998,0.02792],[1.0,45.4051,0.0279],[1.0,45.7573,0.02789],[1.0,46.0661,0.02789],[1.0,46.3395,0.02789],[1.0,46.5844,0.02791],[1.0,46.806,0.02792],[1.0,47.0088,0.02795],[1.0,47.1962,0.02797],[1.0,47.3711,0.028],[1.0,47.5357,0.02803],[1.0,47.6919,0.02806],[1.0,47.8408,0.0281],[1.0,47.9833,0.02813],[1.0,48.1201,0.02817],[1.0,48.2515,0.02821],[1.0,48.3777,0.02825],[1.0,48.4989,0.0283],[1.0,48.6151,0.02834],[1.0,48.7264,0.02838],[1.0,48.8331,0.02842],[1.0,48.9351,0.02847],[1.0,49.0327,0.02851],[1.0,49.126,0.02855],[1.0,49.2153,0.02859],[1.0,49.3007,0.02863],[1.0,49.3826,0.02867],[1.0,49.4612,0.02871],[1.0,49.5367,0.02875],[1.0,49.6093,0.02878],[1.0,49.6791,0.02882],[1.0,49.7465,0.02886],[1.0,49.8116,0.02889],[1.0,49.8745,0.02893],[1.0,49.9354,0.02896],[1.0,49.9942,0.02899],[1.0,50.0512,0.02903],[1.0,50.1064,0.02906],[1.0,50.1598,0.02909],[1.0,50.2115,0.02912],[1.0,50.2617,0.02915],[1.0,50.3105,0.02918],[1.0,50.3578,0.02921],[1.0,50.4039,0.02924],[1.0,50.4488,0.02927],[1.0,50.4926,0.02929],[1.0,50.5354,0.02932],[1.0,50.5772,0.02935],[1.0,50.6183,0.02938],[1.0,50.6587,0.0294],[1.0,50.6984,0.02943],[1.0,50.7375,0.02946]]},"hcfa_f":{"a0":0.0,"step":1,"u":"month","d":[[1.0,33.8787,0.03496],[1.0,36.5463,0.0321],[1.0,38.2521,0.03168],[1.0,39.5328,0.0314],[1.0,40.5817,0.03119],[1.0,41.459,0.03102],[1.0,42.1995,0.03087],[1.0,42.829,0.03075],[1.0,43.3671,0.03063],[1.0,43.83,0.03053],[1.0,44.2319,0.03044],[1.0,44.5844,0.03035],[1.0,44.8965,0.03027],[1.0,45.1752,0.03019],[1.0,45.4265,0.03012],[1.0,45.6551,0.03006],[1.0,45.865,0.02999],[1.0,46.0598,0.02993],[1.0,46.2424,0.02987],[1.0,46.4152,0.02982],[1.0,46.5801,0.02977],[1.0,46.7384,0.02972],[1.0,46.8913,0.02967],[1.0,47.0391,0.02962],[1.0,47.1822,0.02957],[1.0,47.3204,0.02953],[1.0,47.4536,0.02949],[1.0,47.5817,0.02945],[1.0,47.7045,0.02941],[1.0,47.8219,0.02937],[1.0,47.934,0.02933],[1.0,48.041,0.02929],[1.0,48.1432,0.02926],[1.0,48.2408,0.02922],[1.0,48.3343,0.02919],[1.0,48.4239,0.02915],[1.0,48.5099,0.02912],[1.0,48.5926,0.02909],[1.0,48.6722,0.02906],[1.0,48.7489,0.02903],[1.0,48.8228,0.029],[1.0,48.8941,0.02897],[1.0,48.9629,0.02894],[1.0,49.0294,0.02891],[1.0,49.0937,0.02888],[1.0,49.156,0.02886],[1.0,49.2164,0.02883],[1.0,49.2751,0.0288],[1.0,49.3321,0.02878],[1.0,49.3877,0.02875],[1.0,49.4419,0.02873],[1.0,49.4947,0.0287],[1.0,49.5464,0.02868],[1.0,49.5969,0.02865],[1.0,49.6464,0.02863],[1.0,49.6947,0.02861],[1.0,49.7421,0.02859],[1.0,49.7885,0.02856],[1.0,49.8341,0.02854],[1.0,49.8789,0.02852],[1.0,49.9229,0.0285]]},"bmi_m":{"a0":0.0,"step":1,"u":"month","d":[[-0.3053,13.4069,0.0956],[0.2708,14.9441,0.09027],[0.1118,16.3195,0.08677],[0.0068,16.8987,0.08495],[-0.0727,17.1579,0.08378],[-0.137,17.2919,0.08296],[-0.1913,17.3422,0.08234],[-0.2385,17.3288,0.08183],[-0.2802,17.2647,0.0814],[-0.3176,17.1662,0.08102],[-0.3516,17.0488,0.08068],[-0.3828,16.9239,0.08037],[-0.4115,16.7981,0.08009],[-0.4382,16.6743,0.07982],[-0.463,16.5548,0.07958],[-0.4863,16.4409,0.07935],[-0.5082,16.3335,0.07913],[-0.5289,16.2329,0.07892],[-0.5484,16.1392,0.07873],[-0.5669,16.0528,0.07854],[-0.5846,15.9743,0.07836],[-0.6014,15.9039,0.07818],[-0.6174,15.8412,0.07802],[-0.6328,15.7852,0.07786],[-0.6187,16.0189,0.07785],[-0.584,15.98,0.07792],[-0.5497,15.9414,0.078],[-0.5166,15.9036,0.07808],[-0.485,15.8667,0.07818],[-0.4552,15.8306,0.07829],[-0.4274,15.7953,0.07841],[-0.4016,15.7606,0.07854],[-0.3782,15.7267,0.07867],[-0.3572,15.6934,0.07882],[-0.3388,15.661,0.07897],[-0.3231,15.6294,0.07914],[-0.3101,15.5988,0.07931],[-0.3,15.5693,0.0795],[-0.2927,15.541,0.07969],[-0.2884,15.514,0.0799],[-0.2869,15.4885,0.08012],[-0.2881,15.4645,0.08036],[-0.2919,15.442,0.08061],[-0.2981,15.421,0.08087],[-0.3067,15.4013,0.08115],[-0.3174,15.3827,0.08144],[-0.3303,15.3652,0.08174],[-0.3452,15.3485,0.08205],[-0.3622,15.3326,0.08238],[-0.3811,15.3174,0.08272],[-0.4019,15.3029,0.08307],[-0.4245,15.2891,0.08343],[-0.4488,15.2759,0.0838],[-0.4747,15.2633,0.08418],[-0.5019,15.2514,0.08457],[-0.5303,15.24,0.08496],[-0.5599,15.2291,0.08536],[-0.5905,15.2188,0.08577],[-0.6223,15.2091,0.08617],[-0.6552,15.2,0.08659],[-0.6892,15.1916,0.087]]},"bmi_f":{"a0":0.0,"step":1,"u":"month","d":[[-0.0631,13.3363,0.09272],[0.3448,14.5679,0.09556],[0.1749,15.7679,0.09371],[0.0643,16.3574,0.09254],[-0.0191,16.6703,0.09166],[-0.0864,16.8386,0.09096],[-0.1429,16.9083,0.09036],[-0.1916,16.902,0.08984],[-0.2344,16.8404,0.08939],[-0.2725,16.7406,0.08898],[-0.3068,16.6184,0.08861],[-0.3381,16.4875,0.08828],[-0.3667,16.3568,0.08797],[-0.3932,16.2311,0.08768],[-0.4177,16.1128,0.08741],[-0.4407,16.0028,0.08716],[-0.4623,15.9017,0.08693],[-0.4825,15.8096,0.08671],[-0.5017,15.7263,0.0865],[-0.5199,15.6517,0.0863],[-0.5372,15.5855,0.08612],[-0.5537,15.5278,0.08594],[-0.5695,15.4787,0.08577],[-0.5846,15.438,0.0856],[-0.5684,15.6881,0.08454],[-0.5684,15.659,0.08452],[-0.5684,15.6308,0.08449],[-0.5684,15.6037,0.08446],[-0.5684,15.5777,0.08444],[-0.5684,15.5523,0.08443],[-0.5684,15.5276,0.08444],[-0.5684,15.5034,0.08448],[-0.5684,15.4798,0.08455],[-0.5684,15.4572,0.08467],[-0.5684,15.4356,0.08484],[-0.5684,15.4155,0.08506],[-0.5684,15.3968,0.08535],[-0.5684,15.3796,0.08569],[-0.5684,15.3638,0.08609],[-0.5684,15.3493,0.08654],[-0.5684,15.3358,0.08704],[-0.5684,15.3233,0.08757],[-0.5684,15.3116,0.08813],[-0.5684,15.3007,0.08872],[-0.5684,15.2905,0.08931],[-0.5684,15.2814,0.08991],[-0.5684,15.2732,0.09051],[-0.5684,15.2661,0.0911],[-0.5684,15.2602,0.09168],[-0.5684,15.2556,0.09227],[-0.5684,15.2523,0.09286],[-0.5684,15.2503,0.09345],[-0.5684,15.2496,0.09403],[-0.5684,15.2502,0.0946],[-0.5684,15.2519,0.09515],[-0.5684,15.2544,0.09568],[-0.5684,15.2575,0.09618],[-0.5684,15.2612,0.09665],[-0.5684,15.2653,0.09709],[-0.5684,15.2698,0.0975],[-0.5684,15.2747,0.09789]]},"wfa7_m":{"a0":60,"step":1,"u":"month","d":[[-0.1922,18.3328,0.12947],[-0.2026,18.5057,0.12988],[-0.213,18.6802,0.13028],[-0.2234,18.8563,0.13067],[-0.2338,19.034,0.13105],[-0.2443,19.2132,0.13142],[-0.2548,19.394,0.13178],[-0.2653,19.5765,0.13213],[-0.2758,19.7607,0.13246],[-0.2864,19.9468,0.13279],[-0.2969,20.1344,0.13311],[-0.3075,20.3235,0.13342],[-0.318,20.5137,0.13372],[-0.3285,20.7052,0.13402],[-0.339,20.8979,0.13432],[-0.3494,21.0918,0.13462],[-0.3598,21.287,0.13493],[-0.3701,21.4833,0.13523],[-0.3804,21.681,0.13554],[-0.3906,21.8799,0.13586],[-0.4007,22.08,0.13618],[-0.4107,22.2813,0.13652],[-0.4207,22.4837,0.13686],[-0.4305,22.6872,0.13722],[-0.4402,22.8915,0.13759],[-0.4499,23.0968,0.13797],[-0.4594,23.3029,0.13838],[-0.4688,23.5101,0.1388],[-0.4781,23.7182,0.13923],[-0.4873,23.9272,0.13969],[-0.4964,24.1371,0.14016],[-0.5053,24.3479,0.14065],[-0.5142,24.5595,0.14117],[-0.5229,24.7722,0.1417],[-0.5315,24.9858,0.14226],[-0.5399,25.2005,0.14284],[-0.5482,25.4163,0.14344],[-0.5564,25.6332,0.14407],[-0.5644,25.8513,0.14472],[-0.5722,26.0706,0.14539],[-0.5799,26.2911,0.14608],[-0.5873,26.5128,0.14679],[-0.5946,26.7358,0.14752],[-0.6017,26.9602,0.14828],[-0.6085,27.1861,0.14905],[-0.6152,27.4137,0.14984],[-0.6216,27.6432,0.15066],[-0.6278,27.875,0.15149],[-0.6337,28.1092,0.15233],[-0.6393,28.3459,0.15319],[-0.6446,28.5854,0.15406],[-0.6496,28.8277,0.15493],[-0.6543,29.0731,0.15581],[-0.6585,29.3217,0.1567],[-0.6624,29.5736,0.1576],[-0.6659,29.8289,0.1585],[-0.6689,30.0877,0.1594],[-0.6714,30.3501,0.16031],[-0.6735,30.616,0.16122],[-0.6752,30.8854,0.16213],[-0.6764,31.1586,0.16305]]},"wfa7_f":{"a0":60,"step":1,"u":"month","d":[[-0.465,18.0823,0.1424],[-0.4681,18.2579,0.14295],[-0.4711,18.4329,0.1435],[-0.4742,18.6073,0.14404],[-0.4773,18.7811,0.14459],[-0.4803,18.9545,0.14514],[-0.4834,19.1276,0.14569],[-0.4864,19.3004,0.14624],[-0.4894,19.473,0.14679],[-0.4924,19.6455,0.14735],[-0.4954,19.818,0.1479],[-0.4984,19.9908,0.14845],[-0.5013,20.1639,0.149],[-0.5043,20.3377,0.14955],[-0.5072,20.5124,0.1501],[-0.51,20.6885,0.15065],[-0.5129,20.8661,0.1512],[-0.5157,21.0457,0.15175],[-0.5185,21.2274,0.1523],[-0.5213,21.4113,0.15284],[-0.524,21.5979,0.15339],[-0.5268,21.7872,0.15393],[-0.5294,21.9795,0.15448],[-0.5321,22.1751,0.15502],[-0.5347,22.374,0.15556],[-0.5372,22.5762,0.1561],[-0.5398,22.7816,0.15663],[-0.5423,22.9904,0.15717],[-0.5447,23.2025,0.1577],[-0.5471,23.418,0.15823],[-0.5495,23.6369,0.15876],[-0.5518,23.8593,0.15928],[-0.5541,24.0853,0.1598],[-0.5563,24.3149,0.16032],[-0.5585,24.5482,0.16084],[-0.5606,24.7853,0.16135],[-0.5627,25.0262,0.16186],[-0.5647,25.271,0.16237],[-0.5667,25.5197,0.16287],[-0.5686,25.7721,0.16337],[-0.5704,26.0284,0.16386],[-0.5722,26.2883,0.16435],[-0.574,26.5519,0.16483],[-0.5757,26.819,0.16532],[-0.5773,27.0896,0.16579],[-0.5789,27.3635,0.16626],[-0.5804,27.6406,0.16673],[-0.5819,27.9208,0.16719],[-0.5833,28.204,0.16764],[-0.5847,28.4901,0.16809],[-0.5859,28.7791,0.16854],[-0.5872,29.0711,0.16897],[-0.5883,29.3663,0.16941],[-0.5895,29.6646,0.16983],[-0.5905,29.9663,0.17025],[-0.5915,30.2715,0.17066],[-0.5925,30.5805,0.17107],[-0.5934,30.8934,0.17146],[-0.5942,31.2105,0.17186],[-0.595,31.5319,0.17224],[-0.5958,31.8578,0.17262]]},"lfa7_m":{"a0":60,"step":1,"u":"month","d":[[1.0,109.7265,0.04156],[1.0,110.2647,0.04164],[1.0,110.8006,0.04172],[1.0,111.3338,0.0418],[1.0,111.8636,0.04187],[1.0,112.3895,0.04195],[1.0,112.911,0.04203],[1.0,113.428,0.04211],[1.0,113.941,0.04218],[1.0,114.45,0.04226],[1.0,114.9547,0.04234],[1.0,115.4549,0.04241],[1.0,115.9509,0.04249],[1.0,116.4432,0.04257],[1.0,116.9325,0.04264],[1.0,117.4196,0.04272],[1.0,117.9046,0.0428],[1.0,118.388,0.04287],[1.0,118.87,0.04295],[1.0,119.3508,0.04303],[1.0,119.8303,0.04311],[1.0,120.3085,0.04318],[1.0,120.7853,0.04326],[1.0,121.2604,0.04334],[1.0,121.7338,0.04342],[1.0,122.2053,0.0435],[1.0,122.675,0.04358],[1.0,123.1429,0.04366],[1.0,123.6092,0.04374],[1.0,124.0736,0.04382],[1.0,124.5361,0.0439],[1.0,124.9964,0.04398],[1.0,125.4545,0.04406],[1.0,125.9104,0.04414],[1.0,126.364,0.04422],[1.0,126.8156,0.0443],[1.0,127.2651,0.04438],[1.0,127.7129,0.04446],[1.0,128.159,0.04454],[1.0,128.6034,0.04462],[1.0,129.0466,0.0447],[1.0,129.4887,0.04478],[1.0,129.93,0.04487],[1.0,130.3705,0.04495],[1.0,130.8103,0.04503],[1.0,131.2495,0.04511],[1.0,131.6884,0.04519],[1.0,132.1269,0.04527],[1.0,132.5652,0.04535],[1.0,133.0031,0.04543],[1.0,133.4404,0.04551],[1.0,133.877,0.04559],[1.0,134.313,0.04566],[1.0,134.7483,0.04574],[1.0,135.1829,0.04582],[1.0,135.6168,0.04589],[1.0,136.0501,0.04597],[1.0,136.4829,0.04604],[1.0,136.9153,0.04612],[1.0,137.3474,0.04619],[1.0,137.7795,0.04626],[1.0,138.2119,0.04633],[1.0,138.6452,0.0464],[1.0,139.0797,0.04647],[1.0,139.5158,0.04654],[1.0,139.954,0.04661],[1.0,140.3948,0.04667],[1.0,140.8387,0.04674],[1.0,141.2859,0.0468],[1.0,141.7368,0.04686],[1.0,142.1916,0.04692],[1.0,142.6501,0.04698],[1.0,143.1126,0.04703],[1.0,143.5795,0.04709],[1.0,144.0511,0.04714],[1.0,144.5276,0.04719],[1.0,145.0093,0.04723],[1.0,145.4964,0.04728],[1.0,145.9891,0.04732],[1.0,146.4878,0.04736],[1.0,146.9927,0.0474],[1.0,147.5041,0.04744],[1.0,148.0224,0.04747],[1.0,148.5478,0.0475],[1.0,149.0807,0.04753],[1.0,149.6212,0.04755],[1.0,150.1694,0.04758],[1.0,150.7256,0.04759],[1.0,151.2899,0.04761],[1.0,151.8623,0.04762],[1.0,152.4425,0.04763],[1.0,153.0298,0.04763],[1.0,153.6234,0.04764],[1.0,154.2223,0.04763],[1.0,154.8258,0.04763],[1.0,155.4329,0.04762],[1.0,156.0426,0.0476],[1.0,156.6539,0.04758],[1.0,157.266,0.04756],[1.0,157.8775,0.04754],[1.0,158.4871,0.04751],[1.0,159.0937,0.04747],[1.0,159.6962,0.04744],[1.0,160.2939,0.0474],[1.0,160.8861,0.04735],[1.0,161.472,0.0473],[1.0,162.0505,0.04725],[1.0,162.6207,0.0472],[1.0,163.1816,0.04714],[1.0,163.7321,0.04707],[1.0,164.2717,0.04701],[1.0,164.7994,0.04694],[1.0,165.3145,0.04687],[1.0,165.8165,0.04679],[1.0,166.305,0.04671],[1.0,166.7799,0.04663],[1.0,167.2415,0.04655],[1.0,167.6899,0.04646],[1.0,168.1255,0.04637],[1.0,168.5482,0.04628],[1.0,168.958,0.04619],[1.0,169.3549,0.04609],[1.0,169.7389,0.04599],[1.0,170.1099,0.04589],[1.0,170.468,0.04579],[1.0,170.8136,0.04569],[1.0,171.1468,0.04559],[1.0,171.468,0.04548],[1.0,171.7773,0.04538],[1.0,172.0748,0.04527],[1.0,172.3606,0.04516],[1.0,172.6345,0.04506],[1.0,172.8967,0.04495],[1.0,173.147,0.04484],[1.0,173.3856,0.04473],[1.0,173.6126,0.04462],[1.0,173.828,0.04451],[1.0,174.0321,0.0444],[1.0,174.2251,0.04429],[1.0,174.4071,0.04418],[1.0,174.5784,0.04407],[1.0,174.7392,0.04396],[1.0,174.8896,0.04385],[1.0,175.0301,0.04375],[1.0,175.1609,0.04364],[1.0,175.2824,0.04353],[1.0,175.3951,0.04343],[1.0,175.4995,0.04332],[1.0,175.5959,0.04322],[1.0,175.685,0.04311],[1.0,175.7672,0.04301],[1.0,175.8432,0.04291],[1.0,175.9133,0.04281],[1.0,175.9781,0.04271],[1.0,176.038,0.04261],[1.0,176.0935,0.04251],[1.0,176.1449,0.04241],[1.0,176.1925,0.04232],[1.0,176.2368,0.04222],[1.0,176.2779,0.04213],[1.0,176.3162,0.04204],[1.0,176.3518,0.04195],[1.0,176.3851,0.04185],[1.0,176.4162,0.04177],[1.0,176.4453,0.04168],[1.0,176.4724,0.04159],[1.0,176.4976,0.0415],[1.0,176.5211,0.04142],[1.0,176.5432,0.04134]]},"lfa7_f":{"a0":60,"step":1,"u":"month","d":[[1.0,109.0725,0.04346],[1.0,109.6016,0.04355],[1.0,110.1258,0.04364],[1.0,110.6451,0.04373],[1.0,111.1596,0.04382],[1.0,111.6696,0.0439],[1.0,112.1753,0.04399],[1.0,112.6767,0.04407],[1.0,113.174,0.04415],[1.0,113.6672,0.04423],[1.0,114.1565,0.04431],[1.0,114.6421,0.04439],[1.0,115.1244,0.04447],[1.0,115.6039,0.04454],[1.0,116.0812,0.04461],[1.0,116.5568,0.04469],[1.0,117.0311,0.04475],[1.0,117.5044,0.04482],[1.0,117.9769,0.04489],[1.0,118.4489,0.04495],[1.0,118.9208,0.04502],[1.0,119.3926,0.04508],[1.0,119.8648,0.04514],[1.0,120.3374,0.0452],[1.0,120.8105,0.04525],[1.0,121.2843,0.04531],[1.0,121.7587,0.04536],[1.0,122.2338,0.04542],[1.0,122.7098,0.04547],[1.0,123.1868,0.04551],[1.0,123.6646,0.04556],[1.0,124.1435,0.04561],[1.0,124.6234,0.04565],[1.0,125.1045,0.04569],[1.0,125.5869,0.04573],[1.0,126.0706,0.04577],[1.0,126.5558,0.04581],[1.0,127.0424,0.04585],[1.0,127.5304,0.04588],[1.0,128.0199,0.04591],[1.0,128.5109,0.04594],[1.0,129.0035,0.04597],[1.0,129.4975,0.046],[1.0,129.9932,0.04602],[1.0,130.4904,0.04604],[1.0,130.9891,0.04607],[1.0,131.4895,0.04608],[1.0,131.9912,0.0461],[1.0,132.4944,0.04612],[1.0,132.9989,0.04613],[1.0,133.5046,0.04614],[1.0,134.0118,0.04615],[1.0,134.5202,0.04616],[1.0,135.0299,0.04616],[1.0,135.541,0.04617],[1.0,136.0533,0.04617],[1.0,136.567,0.04616],[1.0,137.0821,0.04616],[1.0,137.5987,0.04616],[1.0,138.1167,0.04615],[1.0,138.6363,0.04614],[1.0,139.1575,0.04612],[1.0,139.6803,0.04611],[1.0,140.2049,0.04609],[1.0,140.7313,0.04607],[1.0,141.2594,0.04605],[1.0,141.7892,0.04603],[1.0,142.3206,0.046],[1.0,142.8534,0.04597],[1.0,143.3874,0.04594],[1.0,143.9222,0.04591],[1.0,144.4575,0.04588],[1.0,144.9929,0.04584],[1.0,145.528,0.0458],[1.0,146.0622,0.04576],[1.0,146.5951,0.04571],[1.0,147.1262,0.04567],[1.0,147.6548,0.04562],[1.0,148.1804,0.04557],[1.0,148.7023,0.04552],[1.0,149.2197,0.04546],[1.0,149.7322,0.04541],[1.0,150.239,0.04535],[1.0,150.7394,0.04529],[1.0,151.2327,0.04523],[1.0,151.7182,0.04516],[1.0,152.1951,0.0451],[1.0,152.6628,0.04503],[1.0,153.1206,0.04497],[1.0,153.5678,0.0449],[1.0,154.0041,0.04483],[1.0,154.429,0.04476],[1.0,154.8423,0.04468],[1.0,155.2437,0.04461],[1.0,155.633,0.04454],[1.0,156.0101,0.04446],[1.0,156.3748,0.04439],[1.0,156.7269,0.04431],[1.0,157.0666,0.04423],[1.0,157.3936,0.04415],[1.0,157.7082,0.04408],[1.0,158.0102,0.044],[1.0,158.2997,0.04392],[1.0,158.5771,0.04384],[1.0,158.8425,0.04376],[1.0,159.0961,0.04369],[1.0,159.3382,0.04361],[1.0,159.5691,0.04353],[1.0,159.789,0.04345],[1.0,159.9983,0.04337],[1.0,160.1971,0.0433],[1.0,160.3857,0.04322],[1.0,160.5643,0.04314],[1.0,160.7332,0.04307],[1.0,160.8927,0.04299],[1.0,161.043,0.04292],[1.0,161.1845,0.04284],[1.0,161.3176,0.04277],[1.0,161.4425,0.0427],[1.0,161.5596,0.04263],[1.0,161.6692,0.04255],[1.0,161.7717,0.04248],[1.0,161.8673,0.04241],[1.0,161.9564,0.04235],[1.0,162.0393,0.04228],[1.0,162.1164,0.04221],[1.0,162.188,0.04214],[1.0,162.2542,0.04208],[1.0,162.3154,0.04201],[1.0,162.3719,0.04195],[1.0,162.4239,0.04189],[1.0,162.4717,0.04182],[1.0,162.5156,0.04176],[1.0,162.556,0.0417],[1.0,162.5933,0.04164],[1.0,162.6276,0.04158],[1.0,162.6594,0.04152],[1.0,162.689,0.04147],[1.0,162.7165,0.04141],[1.0,162.7425,0.04136],[1.0,162.767,0.0413],[1.0,162.7904,0.04125],[1.0,162.8126,0.04119],[1.0,162.834,0.04114],[1.0,162.8545,0.04109],[1.0,162.8743,0.04104],[1.0,162.8935,0.04099],[1.0,162.912,0.04094],[1.0,162.93,0.04089],[1.0,162.9476,0.04084],[1.0,162.9649,0.0408],[1.0,162.9817,0.04075],[1.0,162.9983,0.04071],[1.0,163.0144,0.04066],[1.0,163.03,0.04062],[1.0,163.0451,0.04058],[1.0,163.0595,0.04053],[1.0,163.0733,0.04049],[1.0,163.0862,0.04045],[1.0,163.0982,0.04041],[1.0,163.1092,0.04037],[1.0,163.1192,0.04034],[1.0,163.1279,0.0403],[1.0,163.1355,0.04026],[1.0,163.1418,0.04023],[1.0,163.1469,0.04019],[1.0,163.1508,0.04016],[1.0,163.1534,0.04012],[1.0,163.1548,0.04009]]},"bmi7_m":{"a0":60,"step":1,"u":"month","d":[[-0.7151,15.2679,0.08366],[-0.7387,15.2641,0.0839],[-0.7621,15.2616,0.08414],[-0.7856,15.2604,0.08439],[-0.8089,15.2605,0.08464],[-0.8322,15.2619,0.0849],[-0.8554,15.2645,0.08516],[-0.8785,15.2684,0.08543],[-0.9015,15.2737,0.0857],[-0.9243,15.2801,0.08597],[-0.9471,15.2877,0.08625],[-0.9697,15.2965,0.08653],[-0.9921,15.3062,0.08682],[-1.0144,15.3169,0.08711],[-1.0365,15.3285,0.08741],[-1.0584,15.3408,0.08771],[-1.0801,15.354,0.08802],[-1.1017,15.3679,0.08833],[-1.123,15.3825,0.08865],[-1.1441,15.3978,0.08898],[-1.1649,15.4137,0.08931],[-1.1856,15.4302,0.08964],[-1.206,15.4473,0.08998],[-1.2261,15.465,0.09033],[-1.246,15.4832,0.09068],[-1.2656,15.5019,0.09103],[-1.2849,15.521,0.09139],[-1.304,15.5407,0.09176],[-1.3228,15.5608,0.09213],[-1.3414,15.5814,0.09251],[-1.3596,15.6023,0.09289],[-1.3776,15.6237,0.09327],[-1.3953,15.6455,0.09366],[-1.4126,15.6677,0.09406],[-1.4297,15.6903,0.09445],[-1.4464,15.7133,0.09486],[-1.4629,15.7368,0.09526],[-1.479,15.7606,0.09567],[-1.4947,15.7848,0.09609],[-1.5101,15.8094,0.09651],[-1.5252,15.8344,0.09693],[-1.5399,15.8597,0.09735],[-1.5542,15.8855,0.09778],[-1.5681,15.9116,0.09821],[-1.5817,15.9381,0.09864],[-1.5948,15.9651,0.09907],[-1.6076,15.9925,0.09951],[-1.6199,16.0205,0.09994],[-1.6318,16.049,0.10038],[-1.6433,16.0781,0.10082],[-1.6544,16.1078,0.10126],[-1.6651,16.1381,0.1017],[-1.6753,16.1692,0.10214],[-1.6851,16.2009,0.10259],[-1.6944,16.2333,0.10303],[-1.7032,16.2665,0.10347],[-1.7116,16.3004,0.10391],[-1.7196,16.3351,0.10435],[-1.7271,16.3704,0.10478],[-1.7341,16.4065,0.10522],[-1.7407,16.4433,0.10566],[-1.7468,16.4807,0.10609],[-1.7525,16.5189,0.10652],[-1.7578,16.5578,0.10695],[-1.7626,16.5974,0.10738],[-1.767,16.6376,0.1078],[-1.771,16.6786,0.10823],[-1.7745,16.7203,0.10865],[-1.7777,16.7628,0.10906],[-1.7804,16.8059,0.10948],[-1.7828,16.8497,0.10989],[-1.7847,16.8941,0.1103],[-1.7862,16.9392,0.1107],[-1.7873,16.985,0.1111],[-1.7881,17.0314,0.1115],[-1.7884,17.0784,0.11189],[-1.7884,17.1262,0.11228],[-1.788,17.1746,0.11266],[-1.7873,17.2236,0.11304],[-1.7861,17.2734,0.11342],[-1.7846,17.324,0.11379],[-1.7828,17.3752,0.11415],[-1.7806,17.4272,0.11451],[-1.778,17.4799,0.11487],[-1.7751,17.5334,0.11522],[-1.7719,17.5877,0.11556],[-1.7684,17.6427,0.1159],[-1.7645,17.6985,0.11623],[-1.7604,17.7551,0.11656],[-1.7559,17.8124,0.11688],[-1.7511,17.8704,0.1172],[-1.7461,17.9292,0.11751],[-1.7408,17.9887,0.11781],[-1.7352,18.0488,0.11811],[-1.7293,18.1096,0.11841],[-1.7232,18.171,0.11869],[-1.7168,18.233,0.11898],[-1.7102,18.2955,0.11925],[-1.7033,18.3586,0.11952],[-1.6962,18.4221,0.11979],[-1.6888,18.486,0.12005],[-1.6811,18.5502,0.1203],[-1.6732,18.6148,0.12055],[-1.6651,18.6795,0.12079],[-1.6568,18.7445,0.12102],[-1.6482,18.8095,0.12125],[-1.6394,18.8746,0.12148],[-1.6304,18.9398,0.1217],[-1.6211,19.005,0.12191],[-1.6116,19.0701,0.12212],[-1.602,19.1351,0.12233],[-1.5921,19.2,0.12253],[-1.5821,19.2648,0.12272],[-1.5719,19.3294,0.12291],[-1.5615,19.3937,0.1231],[-1.551,19.4578,0.12328],[-1.5403,19.5217,0.12346],[-1.5294,19.5853,0.12363],[-1.5185,19.6486,0.1238],[-1.5074,19.7117,0.12396],[-1.4961,19.7744,0.12412],[-1.4848,19.8367,0.12428],[-1.4733,19.8987,0.12443],[-1.4617,19.9603,0.12458],[-1.45,20.0215,0.12473],[-1.4382,20.0823,0.12487],[-1.4263,20.1427,0.12501],[-1.4143,20.2026,0.12514],[-1.4022,20.2621,0.12528],[-1.39,20.3211,0.12541],[-1.3777,20.3796,0.12554],[-1.3653,20.4376,0.12567],[-1.3529,20.4951,0.12579],[-1.3403,20.5521,0.12591],[-1.3277,20.6085,0.12603],[-1.3149,20.6644,0.12615],[-1.3021,20.7197,0.12627],[-1.2892,20.7745,0.12638],[-1.2762,20.8287,0.1265],[-1.2631,20.8824,0.12661],[-1.2499,20.9355,0.12672],[-1.2366,20.9881,0.12683],[-1.2233,21.04,0.12694],[-1.2098,21.0914,0.12704],[-1.1962,21.1423,0.12715],[-1.1826,21.1925,0.12726],[-1.1688,21.2423,0.12736],[-1.155,21.2914,0.12746],[-1.141,21.34,0.12756],[-1.127,21.388,0.12767],[-1.1129,21.4354,0.12777],[-1.0986,21.4822,0.12787],[-1.0843,21.5285,0.12797],[-1.0699,21.5742,0.12807],[-1.0553,21.6193,0.12816],[-1.0407,21.6638,0.12826],[-1.026,21.7077,0.12836],[-1.0112,21.751,0.12845],[-0.9962,21.7937,0.12855],[-0.9812,21.8358,0.12864],[-0.9661,21.8773,0.12874],[-0.9509,21.9182,0.12883],[-0.9356,21.9585,0.12893],[-0.9202,21.9982,0.12902],[-0.9048,22.0374,0.12911],[-0.8892,22.076,0.1292],[-0.8735,22.114,0.1293],[-0.8578,22.1514,0.12939],[-0.8419,22.1883,0.12948]]},"bmi7_f":{"a0":60,"step":1,"u":"month","d":[[-0.8702,15.2453,0.09646],[-0.8886,15.2441,0.09692],[-0.9068,15.2434,0.09738],[-0.9248,15.2433,0.09783],[-0.9427,15.2438,0.09829],[-0.9605,15.2448,0.09875],[-0.978,15.2464,0.0992],[-0.9954,15.2487,0.09966],[-1.0126,15.2516,0.10012],[-1.0296,15.2551,0.10058],[-1.0464,15.2592,0.10104],[-1.063,15.2641,0.10149],[-1.0794,15.2697,0.10195],[-1.0956,15.276,0.10241],[-1.1115,15.2831,0.10287],[-1.1272,15.2911,0.10333],[-1.1427,15.2998,0.10379],[-1.1579,15.3095,0.10425],[-1.1728,15.32,0.10471],[-1.1875,15.3314,0.10517],[-1.2019,15.3439,0.10562],[-1.216,15.3572,0.10608],[-1.2298,15.3717,0.10654],[-1.2433,15.3871,0.107],[-1.2565,15.4036,0.10746],[-1.2693,15.4211,0.10792],[-1.2819,15.4397,0.10837],[-1.2941,15.4593,0.10883],[-1.306,15.4798,0.10929],[-1.3175,15.5014,0.10974],[-1.3287,15.524,0.1102],[-1.3395,15.5476,0.11065],[-1.3499,15.5723,0.1111],[-1.36,15.5979,0.11156],[-1.3697,15.6246,0.11201],[-1.379,15.6523,0.11246],[-1.388,15.681,0.11291],[-1.3966,15.7107,0.11335],[-1.4047,15.7415,0.1138],[-1.4125,15.7732,0.11424],[-1.4199,15.8058,0.11469],[-1.427,15.8394,0.11513],[-1.4336,15.8738,0.11557],[-1.4398,15.909,0.11601],[-1.4456,15.9451,0.11644],[-1.4511,15.9818,0.11688],[-1.4561,16.0194,0.11731],[-1.4607,16.0575,0.11774],[-1.465,16.0964,0.11816],[-1.4688,16.1358,0.11859],[-1.4723,16.1759,0.11901],[-1.4753,16.2166,0.11943],[-1.478,16.258,0.11985],[-1.4803,16.2999,0.12026],[-1.4823,16.3425,0.12067],[-1.4838,16.3858,0.12108],[-1.485,16.4298,0.12148],[-1.4859,16.4746,0.12188],[-1.4864,16.52,0.12228],[-1.4866,16.5663,0.12268],[-1.4864,16.6133,0.12307],[-1.4859,16.6612,0.12346],[-1.4851,16.71,0.12384],[-1.4839,16.7595,0.12422],[-1.4825,16.81,0.1246],[-1.4807,16.8614,0.12497],[-1.4787,16.9136,0.12534],[-1.4763,16.9667,0.12571],[-1.4737,17.0208,0.12607],[-1.4708,17.0757,0.12643],[-1.4677,17.1316,0.12678],[-1.4642,17.1883,0.12713],[-1.4606,17.2459,0.12748],[-1.4567,17.3044,0.12782],[-1.4526,17.3637,0.12816],[-1.4482,17.4238,0.12849],[-1.4436,17.4847,0.12882],[-1.4389,17.5464,0.12914],[-1.4339,17.6088,0.12946],[-1.4288,17.6719,0.12978],[-1.4235,17.7357,0.13009],[-1.418,17.8001,0.1304],[-1.4123,17.8651,0.1307],[-1.4065,17.9306,0.13099],[-1.4006,17.9966,0.13129],[-1.3945,18.063,0.13158],[-1.3883,18.1297,0.13186],[-1.3819,18.1967,0.13214],[-1.3755,18.2639,0.13241],[-1.3689,18.3312,0.13268],[-1.3621,18.3986,0.13295],[-1.3553,18.466,0.13321],[-1.3483,18.5333,0.13347],[-1.3413,18.6006,0.13372],[-1.3341,18.6677,0.13397],[-1.3269,18.7346,0.13421],[-1.3195,18.8012,0.13445],[-1.3121,18.8675,0.13469],[-1.3046,18.9335,0.13492],[-1.297,18.9991,0.13514],[-1.2894,19.0642,0.13537],[-1.2816,19.1289,0.13559],[-1.2739,19.1931,0.1358],[-1.2661,19.2567,0.13601],[-1.2583,19.3197,0.13622],[-1.2504,19.382,0.13642],[-1.2425,19.4437,0.13662],[-1.2345,19.5045,0.13681],[-1.2266,19.5647,0.137],[-1.2186,19.624,0.13719],[-1.2107,19.6824,0.13738],[-1.2027,19.74,0.13756],[-1.1947,19.7966,0.13774],[-1.1867,19.8523,0.13791],[-1.1788,19.907,0.13808],[-1.1708,19.9607,0.13825],[-1.1629,20.0133,0.13841],[-1.1549,20.0648,0.13858],[-1.147,20.1152,0.13873],[-1.139,20.1644,0.13889],[-1.1311,20.2125,0.13904],[-1.1232,20.2595,0.1392],[-1.1153,20.3053,0.13934],[-1.1074,20.3499,0.13949],[-1.0996,20.3934,0.13963],[-1.0917,20.4357,0.13977],[-1.0838,20.4769,0.13991],[-1.076,20.517,0.14005],[-1.0681,20.556,0.14018],[-1.0603,20.5938,0.14031],[-1.0525,20.6306,0.14044],[-1.0447,20.6663,0.14057],[-1.0368,20.7008,0.1407],[-1.029,20.7344,0.14082],[-1.0212,20.7668,0.14094],[-1.0134,20.7982,0.14106],[-1.0055,20.8286,0.14118],[-0.9977,20.858,0.1413],[-0.9898,20.8863,0.14142],[-0.9819,20.9137,0.14153],[-0.974,20.9401,0.14164],[-0.9661,20.9656,0.14176],[-0.9582,20.9901,0.14187],[-0.9503,21.0138,0.14198],[-0.9423,21.0367,0.14208],[-0.9344,21.0587,0.14219],[-0.9264,21.0801,0.1423],[-0.9184,21.1007,0.1424],[-0.9104,21.1206,0.1425],[-0.9024,21.1399,0.14261],[-0.8944,21.1586,0.14271],[-0.8863,21.1768,0.14281],[-0.8783,21.1944,0.14291],[-0.8703,21.2116,0.14301],[-0.8623,21.2282,0.14311],[-0.8542,21.2444,0.1432],[-0.8462,21.2603,0.1433],[-0.8382,21.2757,0.1434],[-0.8301,21.2908,0.14349],[-0.8221,21.3055,0.14359],[-0.814,21.32,0.14368],[-0.806,21.3341,0.14377],[-0.798,21.348,0.14386],[-0.7899,21.3617,0.14396],[-0.7819,21.3752,0.14405],[-0.7738,21.3884,0.14414],[-0.7658,21.4014,0.14423],[-0.7577,21.4143,0.14432],[-0.7496,21.4269,0.14441]]},"pwt_m":{"a0":23,"step":1,"u":"week","d":[[1.147,0.6145,0.15875],[1.126,0.7142,0.16249],[1.104,0.8167,0.16628],[1.083,0.9244,0.17007],[1.061,1.0364,0.17355],[1.04,1.1577,0.17663],[1.018,1.2898,0.17905],[0.997,1.436,0.18056],[0.975,1.605,0.18092],[0.954,1.7993,0.1798],[0.932,2.0156,0.17703],[0.911,2.2472,0.17262],[0.889,2.486,0.16668],[0.868,2.7257,0.15938],[0.846,2.9594,0.15117],[0.825,3.1778,0.14258],[0.803,3.3769,0.13469],[0.782,3.5551,0.12851],[0.76,3.7172,0.12412],[0.739,3.8702,0.12085]]},"pwt_f":{"a0":23,"step":1,"u":"week","d":[[1.326,0.5589,0.17378],[1.278,0.6584,0.17716],[1.229,0.7611,0.18066],[1.181,0.8672,0.18429],[1.132,0.9775,0.18779],[1.084,1.0929,0.19058],[1.035,1.2166,0.19209],[0.987,1.3593,0.19212],[0.938,1.525,0.19052],[0.89,1.7118,0.1873],[0.841,1.9163,0.18261],[0.793,2.1342,0.17659],[0.744,2.3607,0.1694],[0.695,2.5903,0.16107],[0.647,2.8164,0.15165],[0.598,3.0334,0.14174],[0.55,3.2362,0.13249],[0.501,3.413,0.12481],[0.453,3.5539,0.11855],[0.404,3.6743,0.11308]]},"plen_m":{"a0":25,"step":1,"u":"week","d":[[1,35.4241,0.08132],[1,36.4249,0.07862],[1,37.4277,0.07591],[1,38.4279,0.07314],[1,39.4367,0.07026],[1,40.4801,0.06722],[1,41.5784,0.06404],[1,42.7166,0.0608],[1,43.8708,0.05759],[1,45.018,0.05449],[1,46.1415,0.05159],[1,47.2335,0.04895],[1,48.2868,0.04664],[1,49.2766,0.0447],[1,50.166,0.04315],[1,50.9445,0.04198],[1,51.6458,0.041],[1,52.3051,0.03994]]},"plen_f":{"a0":25,"step":1,"u":"week","d":[[1,34.5954,0.08086],[1,35.5977,0.07736],[1,36.6091,0.07387],[1,37.6583,0.07042],[1,38.7699,0.06702],[1,39.9412,0.06363],[1,41.1415,0.06025],[1,42.3473,0.05694],[1,43.538,0.05372],[1,44.6931,0.05065],[1,45.7908,0.04774],[1,46.8107,0.04501],[1,47.7397,0.04249],[1,48.5777,0.04026],[1,49.3396,0.0384],[1,50.0172,0.03697],[1,50.6252,0.03609],[1,51.2065,0.03571]]},"phc_m":{"a0":23,"step":1,"u":"week","d":[[1,21.6327,0.04466],[1,22.6647,0.04661],[1,23.6988,0.04852],[1,24.7339,0.05033],[1,25.7583,0.05183],[1,26.736,0.05278],[1,27.6375,0.05302],[1,28.4801,0.05259],[1,29.2839,0.05156],[1,30.0509,0.05001],[1,30.7814,0.04811],[1,31.4737,0.04599],[1,32.1292,0.04377],[1,32.7512,0.04152],[1,33.3421,0.03931],[1,33.8991,0.03718],[1,34.4182,0.03517],[1,34.9107,0.03328],[1,35.3867,0.03146],[1,35.8521,0.02967]]},"phc_f":{"a0":23,"step":1,"u":"week","d":[[1,21.1016,0.0663],[1,22.1681,0.06482],[1,23.2333,0.06331],[1,24.2901,0.06174],[1,25.3256,0.06008],[1,26.316,0.05835],[1,27.2569,0.0565],[1,28.1529,0.05443],[1,29.0092,0.05212],[1,29.8171,0.04957],[1,30.5681,0.04688],[1,31.259,0.04416],[1,31.8853,0.0415],[1,32.4453,0.03898],[1,32.9421,0.03662],[1,33.3812,0.03444],[1,33.7746,0.03243],[1,34.1304,0.03056],[1,34.4652,0.02877],[1,34.7906,0.02701]]}};

/* IAP 2015 growth references for 5–18 years (Khadilkar et al., Indian Pediatrics 2015;52:47–55), Tables II–VII.
   Height and weight: 3rd, 10th, 25th, 50th, 75th, 90th, 97th centiles. BMI: 3rd, 5th, 10th, 25th, 50th, then the adult-equivalent 23 (overweight) and 27 (obesity) lines. */
const IAPD={"ht_m":[[5.0,99.0,102.3,105.6,108.9,112.4,115.9,119.4],[5.5,101.6,105.0,108.4,111.9,115.4,119.0,122.7],[6.0,104.2,107.7,111.2,114.8,118.5,122.2,126.0],[6.5,106.8,110.4,114.0,117.8,121.6,125.4,129.3],[7.0,109.3,113.0,116.8,120.7,124.6,128.6,132.6],[7.5,111.8,115.7,119.6,123.5,127.6,131.7,135.9],[8.0,114.3,118.2,122.3,126.4,130.5,134.8,139.1],[8.5,116.7,120.8,124.9,129.1,133.4,137.8,142.2],[9.0,119.0,123.2,127.5,131.8,136.3,140.7,145.3],[9.5,121.3,125.6,130.0,134.5,139.1,143.7,148.3],[10.0,123.6,128.1,132.6,137.2,141.9,146.6,151.4],[10.5,125.9,130.5,135.2,139.9,144.7,149.5,154.4],[11.0,128.2,133.0,137.8,142.7,147.6,152.5,157.5],[11.5,130.7,135.6,140.6,145.5,150.5,155.6,160.6],[12.0,133.2,138.3,143.3,148.4,153.5,158.6,163.7],[12.5,135.7,141.0,146.2,151.4,156.5,161.7,166.8],[13.0,138.3,143.7,149.0,154.3,159.5,164.7,169.9],[13.5,140.9,146.4,151.8,157.2,162.4,167.6,172.7],[14.0,143.4,149.0,154.5,159.9,165.1,170.3,175.4],[14.5,145.8,151.5,157.0,162.3,167.6,172.7,177.7],[15.0,148.0,153.7,159.2,164.5,169.7,174.8,179.7],[15.5,150.0,155.7,161.2,166.5,171.6,176.5,181.4],[16.0,151.8,157.4,162.9,168.1,173.1,178.0,182.7],[16.5,153.4,159.1,164.5,169.6,174.5,179.3,183.8],[17.0,155.0,160.6,165.9,171.0,175.8,180.4,184.8],[17.5,156.6,162.1,167.3,172.3,177.0,181.5,185.8],[18.0,158.1,163.6,168.7,173.6,178.2,182.5,186.7]],"ht_f":[[5.0,97.2,100.5,103.9,107.5,111.3,115.2,119.3],[5.5,99.8,103.2,106.8,110.5,114.4,118.3,122.5],[6.0,102.3,106.0,109.7,113.5,117.4,121.5,125.6],[6.5,104.9,108.7,112.5,116.5,120.5,124.6,128.7],[7.0,107.4,111.4,115.4,119.4,123.5,127.7,131.9],[7.5,110.0,114.1,118.2,122.4,126.6,130.8,135.0],[8.0,112.6,116.8,121.1,125.4,129.6,133.9,138.1],[8.5,115.2,119.6,124.0,128.4,132.7,137.0,141.3],[9.0,117.8,122.4,126.9,131.4,135.8,140.2,144.5],[9.5,120.5,125.2,129.9,134.4,138.9,143.3,147.6],[10.0,123.3,128.1,132.8,137.4,142.0,146.4,150.8],[10.5,126.1,130.9,135.7,140.4,145.0,149.5,153.9],[11.0,128.8,133.7,138.6,143.3,147.9,152.4,156.8],[11.5,131.5,136.4,141.2,145.9,150.6,155.1,159.6],[12.0,134.0,138.9,143.7,148.4,153.0,157.5,162.0],[12.5,136.3,141.1,145.8,150.5,155.1,159.6,164.1],[13.0,138.2,142.9,147.6,152.2,156.8,161.3,165.9],[13.5,139.9,144.5,149.1,153.6,158.2,162.7,167.2],[14.0,141.3,145.8,150.2,154.7,159.2,163.7,168.2],[14.5,142.4,146.8,151.1,155.5,160.0,164.5,169.0],[15.0,143.3,147.5,151.8,156.1,160.5,165.0,169.5],[15.5,144.1,148.1,152.3,156.6,160.9,165.3,169.8],[16.0,144.7,148.6,152.7,156.9,161.2,165.6,170.1],[16.5,145.2,149.1,153.1,157.2,161.4,165.7,170.2],[17.0,145.7,149.5,153.4,157.4,161.6,165.9,170.4],[17.5,146.2,149.8,153.6,157.6,161.7,166.0,170.5],[18.0,146.6,150.2,153.9,157.8,161.9,166.1,170.6]],"wt_m":[[5.0,13.2,14.3,15.6,17.1,19.0,21.3,24.2],[5.5,13.8,15.0,16.5,18.2,20.3,22.9,26.1],[6.0,14.5,15.8,17.4,19.3,21.7,24.6,28.3],[6.5,15.3,16.8,18.6,20.7,23.3,26.6,30.8],[7.0,16.0,17.6,19.6,21.9,24.9,28.6,33.4],[7.5,16.7,18.5,20.7,23.3,26.6,30.8,36.2],[8.0,17.5,19.5,21.9,24.8,28.5,33.2,39.4],[8.5,18.3,20.5,23.2,26.4,30.5,35.7,42.6],[9.0,19.1,21.5,24.3,27.9,32.3,38.0,45.5],[9.5,19.9,22.4,25.6,29.4,34.3,40.5,48.6],[10.0,20.7,23.5,26.9,31.1,36.3,43.0,51.8],[10.5,21.6,24.6,28.3,32.8,38.5,45.8,55.2],[11.0,22.6,25.9,29.8,34.7,40.9,48.7,58.7],[11.5,23.8,27.3,31.6,36.9,43.5,51.8,62.5],[12.0,24.9,28.7,33.3,39.0,46.0,54.8,66.1],[12.5,26.1,30.2,35.1,41.2,48.6,57.8,69.5],[13.0,27.5,31.8,37.0,43.3,51.1,60.7,72.6],[13.5,29.0,33.6,39.1,45.7,53.8,63.6,75.6],[14.0,30.7,35.5,41.3,48.2,56.4,66.3,78.3],[14.5,32.6,37.7,43.7,50.8,59.1,69.1,80.9],[15.0,34.5,39.8,45.9,53.1,61.6,71.5,83.1],[15.5,36.1,41.6,47.9,55.2,63.6,73.4,84.7],[16.0,37.5,43.1,49.5,56.8,65.2,74.8,85.8],[16.5,38.7,44.4,50.9,58.2,66.6,76.1,86.8],[17.0,39.8,45.6,52.1,59.5,67.8,77.1,87.5],[17.5,40.8,46.7,53.2,60.6,68.7,77.8,88.0],[18.0,41.8,47.7,54.3,61.6,69.7,78.6,88.4]],"wt_f":[[5.0,12.3,13.4,14.8,16.4,18.5,21.3,25.0],[5.5,13.0,14.3,15.7,17.6,19.9,22.9,27.0],[6.0,13.7,15.1,16.7,18.7,21.3,24.6,29.1],[6.5,14.4,15.9,17.7,19.9,22.7,26.3,31.2],[7.0,15.1,16.8,18.7,21.2,24.2,28.2,33.4],[7.5,15.9,17.7,19.9,22.5,25.9,30.1,35.7],[8.0,16.7,18.7,21.1,24.0,27.6,32.2,38.1],[8.5,17.5,19.7,22.3,25.5,29.5,34.4,40.7],[9.0,18.5,20.9,23.7,27.2,31.5,36.7,43.4],[9.5,19.5,22.1,25.3,29.0,33.6,39.3,46.3],[10.0,20.7,23.5,26.9,31.0,36.0,42.0,49.4],[10.5,22.0,25.1,28.8,33.2,38.4,44.8,52.6],[11.0,23.3,26.7,30.7,35.4,41.0,47.7,55.9],[11.5,24.8,28.4,32.6,37.6,43.6,50.6,59.1],[12.0,26.2,30.0,34.5,39.8,46.0,53.4,62.1],[12.5,27.6,31.6,36.3,41.8,48.2,55.8,64.8],[13.0,28.9,33.1,37.9,43.6,50.2,57.9,67.1],[13.5,30.2,34.4,39.4,45.1,51.8,59.7,69.0],[14.0,31.3,35.6,40.6,46.4,53.2,61.1,70.4],[14.5,32.3,36.6,41.7,47.5,54.3,62.2,71.4],[15.0,33.1,37.5,42.5,48.4,55.1,62.9,72.1],[15.5,34.0,38.3,43.3,49.1,55.8,63.5,72.5],[16.0,34.7,39.1,44.0,49.7,56.3,64.0,72.8],[16.5,35.5,39.8,44.7,50.3,56.9,64.4,73.1],[17.0,36.2,40.5,45.3,50.9,57.3,64.7,73.3],[17.5,36.9,41.1,46.0,51.5,57.8,65.0,73.4],[18.0,37.6,41.8,46.6,52.0,58.2,65.3,73.5]],"bmi_m":[[5.0,12.1,12.4,12.8,13.6,14.7,15.7,17.5],[5.5,12.2,12.4,12.9,13.7,14.8,15.8,17.6],[6.0,12.2,12.5,12.9,13.7,14.9,16.0,17.8],[6.5,12.3,12.5,13.0,13.8,15.0,16.1,18.0],[7.0,12.3,12.6,13.1,13.9,15.1,16.3,18.2],[7.5,12.4,12.7,13.2,14.1,15.3,16.5,18.5],[8.0,12.5,12.8,13.3,14.2,15.5,16.7,18.8],[8.5,12.6,12.9,13.4,14.4,15.7,17.0,19.2],[9.0,12.7,13.0,13.5,14.5,15.9,17.3,19.6],[9.5,12.8,13.1,13.7,14.7,16.2,17.6,20.1],[10.0,12.9,13.2,13.8,14.9,16.4,18.0,20.5],[10.5,13.0,13.3,14.0,15.1,16.7,18.3,21.0],[11.0,13.1,13.5,14.1,15.4,17.0,18.7,21.5],[11.5,13.2,13.6,14.3,15.6,17.3,19.1,22.1],[12.0,13.3,13.8,14.5,15.8,17.7,19.5,22.6],[12.5,13.5,13.9,14.6,16.0,17.9,19.8,23.0],[13.0,13.6,14.0,14.8,16.3,18.2,20.2,23.4],[13.5,13.7,14.2,14.9,16.5,18.5,20.5,23.8],[14.0,13.8,14.3,15.1,16.7,18.7,20.8,24.2],[14.5,14.0,14.5,15.3,16.9,19.0,21.1,24.5],[15.0,14.2,14.7,15.5,17.2,19.3,21.4,24.9],[15.5,14.4,14.9,15.8,17.4,19.6,21.7,25.2],[16.0,14.6,15.1,16.0,17.7,19.9,22.0,25.5],[16.5,14.9,15.4,16.3,18.0,20.2,22.4,25.8],[17.0,15.1,15.6,16.6,18.3,20.5,22.6,26.0],[17.5,15.4,15.9,16.8,18.6,20.8,22.9,26.3],[18.0,15.6,16.2,17.1,18.9,21.1,23.2,26.6]],"bmi_f":[[5.0,11.9,12.1,12.5,13.3,14.3,15.5,18.0],[5.5,11.9,12.2,12.6,13.4,14.4,15.7,18.3],[6.0,12.0,12.2,12.7,13.5,14.5,15.9,18.6],[6.5,12.1,12.3,12.8,13.6,14.7,16.1,18.9],[7.0,12.1,12.4,12.8,13.7,14.9,16.4,19.3],[7.5,12.2,12.5,12.9,13.9,15.1,16.6,19.7],[8.0,12.3,12.6,13.1,14.0,15.3,16.9,20.1],[8.5,12.3,12.7,13.2,14.2,15.6,17.2,20.5],[9.0,12.4,12.8,13.3,14.4,15.8,17.6,21.0],[9.5,12.5,12.9,13.5,14.6,16.1,18.0,21.4],[10.0,12.7,13.1,13.7,14.9,16.5,18.4,21.9],[10.5,12.8,13.2,13.9,15.2,16.8,18.8,22.5],[11.0,13.0,13.4,14.1,15.5,17.2,19.3,23.0],[11.5,13.2,13.7,14.4,15.8,17.6,19.8,23.6],[12.0,13.4,13.9,14.7,16.1,18.0,20.2,24.1],[12.5,13.7,14.2,15.0,16.5,18.4,20.7,24.7],[13.0,13.9,14.4,15.2,16.8,18.8,21.1,25.2],[13.5,14.1,14.6,15.5,17.1,19.1,21.5,25.6],[14.0,14.3,14.9,15.7,17.3,19.4,21.8,25.9],[14.5,14.5,15.1,16.0,17.6,19.7,22.0,26.2],[15.0,14.7,15.2,16.1,17.8,19.9,22.3,26.3],[15.5,14.9,15.4,16.3,18.0,20.1,22.4,26.4],[16.0,15.0,15.6,16.5,18.2,20.3,22.6,26.5],[16.5,15.2,15.8,16.7,18.4,20.4,22.8,26.6],[17.0,15.4,16.0,16.9,18.6,20.6,22.9,26.7],[17.5,15.5,16.1,17.1,18.7,20.8,23.1,26.7],[18.0,15.7,16.3,17.3,18.9,21.0,23.2,26.8]]};

/* ---- IAP 2015 charts for 5–18 years: centile lines straight from the published tables ---- */
const IAPZ=[-1.881,-1.2816,-0.6745,0,0.6745,1.2816,1.881],IAPZB=[-1.881,-1.645,-1.2816,-0.6745,0],IAPN=["3rd","10th","25th","50th","75th","90th","97th"],IAPNB=["3rd","5th","10th","25th","50th"];
function iapRow(ind,s,yr){const T=IAPD[ind+"_"+s];if(!T||yr<5||yr>18)return null;const i=Math.min(25,Math.floor((yr-5)*2)),a=T[i],b=T[i+1],f=Math.max(0,Math.min(1,(yr-a[0])/(b[0]-a[0])));return a.slice(1).map((v,k)=>v+f*(b[k+1]-v))}
function iapZ(ind,row,v){const Z=ind==="bmi"?IAPZB:IAPZ,P=row.slice(0,Z.length),n=P.length;
 if(v<=P[0])return Z[0]-(P[0]-v)*(Z[1]-Z[0])/(P[1]-P[0]);
 for(let i=1;i<n;i++)if(v<=P[i])return Z[i-1]+(v-P[i-1])*(Z[i]-Z[i-1])/(P[i]-P[i-1]);
 return ind==="bmi"?null:Z[n-1]+(v-P[n-1])*(Z[n-1]-Z[n-2])/(P[n-1]-P[n-2])}
function iapClass(ind,row,v){if(ind==="bmi"){if(v>=row[6])return ["obese","27 adult-equivalent line"];if(v>=row[5])return ["overweight","23 adult-equivalent line"];if(v<row[0])return ["thin","below 3rd centile"];return ["",""]}
 if(v<row[0])return [ind==="ht"?"short stature":"underweight","below 3rd centile"];if(v>row[6])return [ind==="ht"?"tall":"high weight for age","above 97th centile"];return ["",""]}
function iapCent(ind,row,v){if(ind==="bmi"&&v>row[4])return v>=row[6]?"above the obesity line":v>=row[5]?"above the overweight line":"above 50th";const z=iapZ(ind,row,v);if(z==null)return "";if(z<IAPZ[0])return "below 3rd";if(z>IAPZ[6])return "above 97th";return ordC(Math.round(Number(zCent(z))))}
function iapSvg(p,ind,pts){const s=sexK(p),T=IAPD[ind+"_"+s],bmi=ind==="bmi",W=660,H=330,L=38,B=26,T0=10,R=96,lo=5,hi=18;
 const val=x=>bmi?(x.wt&&x.ht?x.wt/Math.pow(x.ht/100,2):0):x[ind],P0=pts.map(x=>({x,yr:diff(p.dob,x.d)/365.25,v:val(x)})).filter(o=>o.v&&o.yr>=5&&o.yr<=18);
 const all0=T.flatMap(r=>r.slice(1)).concat(P0.map(o=>o.v)),ymin=Math.floor(Math.min(...all0)*0.95),ymax=Math.ceil(Math.max(...all0)*1.03);
 const X=a=>L+(W-L-R)*(a-lo)/(hi-lo),Y=v=>T0+(H-T0-B)*(1-(v-ymin)/(ymax-ymin));
 const cols=bmi?["#b3261e","#d9a400","#d9a400","#d9a400","#1d7f5a","#e8710a","#b3261e"]:["#b3261e","#d9a400","#d9a400","#1d7f5a","#d9a400","#d9a400","#b3261e"],names=bmi?[...IAPNB,"23 (overweight)","27 (obesity)"]:IAPN;
 const lines=names.map((n,k)=>`<path d="${T.map((r,i)=>(i?"L":"M")+X(r[0]).toFixed(1)+","+Y(r[k+1]).toFixed(1)).join("")}" fill="none" stroke="${cols[k]}" stroke-width="${n.startsWith("50")||n.startsWith("2")?2:1.4}"${bmi&&k>4?' stroke-dasharray="6 3"':""}/><text x="${W-R+3}" y="${Y(T[26][k+1])+3}" font-size="10" fill="#567">${n}</text>`).join("");
 const ys=Math.max(1,Math.round((ymax-ymin)/9)),gy=[];for(let v=Math.ceil(ymin/ys)*ys;v<=ymax;v+=ys)gy.push(`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#eef3f3"/><text x="${L-4}" y="${Y(v)+3}" font-size="10" text-anchor="end" fill="#567">${v}</text>`);
 const gx=[];for(let a=5;a<=18;a++)gx.push(`<line x1="${X(a)}" x2="${X(a)}" y1="${T0}" y2="${H-B}" stroke="#eef3f3"/><text x="${X(a)}" y="${H-9}" font-size="10" text-anchor="middle" fill="#567">${a}</text>`);
 const dots=P0.map(o=>`<circle cx="${X(o.yr).toFixed(1)}" cy="${Y(o.v).toFixed(1)}" r="4.5" fill="#1565c0" stroke="#fff" stroke-width="1.5"><title>${esc(fd(o.x.d))}: ${Math.round(o.v*10)/10}</title></circle>`).join(""),path=P0.length>1?`<path d="${P0.map((o,i)=>(i?"L":"M")+X(o.yr).toFixed(1)+","+Y(o.v).toFixed(1)).join("")}" fill="none" stroke="#1565c0" stroke-width="1.5"/>`:"";
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="IAP chart" style="width:100%;max-width:760px;background:#fff;border:1px solid var(--line);border-radius:10px">${gy.join("")}${gx.join("")}${lines}${path}${dots}<text x="${L+4}" y="${H-B-5}" font-size="10" fill="#567">Age (years)</text></svg>
 <div class="s">IAP 2015 growth charts, 5–18 years (Khadilkar et al., Indian Pediatrics 2015)${bmi?" · dashed lines: adult-equivalent BMI 23 (overweight) and 27 (obesity)":" · lines: 3rd, 10th, 25th, 50th, 75th, 90th, 97th centiles"}</div>`}

/* ---- Growth charts: WHO 0–5 y (standard), WHO 5–19 y (reference), UK90 preterm 23–42 weeks; corrected age for preterm babies up to 2 years ---- */
const GZ=[-1.881,-1.036,0,1.036,1.881],GCN=["3rd","15th","50th","85th","97th"];
function lmsAt(t,x){const d=t.d,i=(x-t.a0)/t.step;if(i<0||i>d.length-1)return null;const a=Math.floor(i),b=Math.min(d.length-1,a+1),f=i-a;return d[a].map((v,k)=>v+f*(d[b][k]-v))}
const lmsX=(l,z)=>Math.abs(l[0])<1e-6?l[1]*Math.exp(l[2]*z):l[1]*Math.pow(1+l[0]*l[2]*z,1/l[0]);
const lmsZ=(l,x)=>Math.abs(l[0])<1e-6?Math.log(x/l[1])/l[2]:(Math.pow(x/l[1],l[0])-1)/(l[0]*l[2]);
function zCent(z){const t=1/(1+0.2316419*Math.abs(z)),d=0.3989423*Math.exp(-z*z/2),p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));const c=(z>0?1-p:p)*100;return c<0.1?"<0.1":c>99.9?">99.9":c<1||c>99?c.toFixed(1):Math.round(c)}
const ordC=c=>{if(typeof c!=="number")return c;const n=c%100,t=n>10&&n<14?"th":({1:"st",2:"nd",3:"rd"}[c%10]||"th");return c+t};
const sexK=p=>/^f/i.test(p.sex||"")?"f":"m";
/* every measurement on file: OPD visits, admission assessments, ward chart, birth */
function gcPts(p){const R=[],add=(d,o)=>{if(!d)return;const x={d:String(d).slice(0,10),wt:num(o.wt)||"",ht:num(o.ht)||"",hc:num(o.hc)||""};if(x.wt||x.ht||x.hc)R.push(x)};
 if(p.dob)add(p.dob,{wt:p.bw,ht:p.bl,hc:p.bhc});
 all("visits").filter(v=>v.pid===p.id&&v.st!=="cancelled").forEach(v=>add(v.date,v));
 all("admissions").filter(a=>a.pid===p.id).forEach(a=>{if(a.assess)add(a.assess.at,a.assess);(a.chart||[]).forEach(c=>add(c.at,c))});
 const by={};for(const x of R){const o=by[x.d]||(by[x.d]={d:x.d});for(const k of ["wt","ht","hc"])if(x[k])o[k]=x[k]}
 return Object.values(by).sort((a,b)=>a.d<b.d?-1:1)}
const gaW=p=>{const g=num(p.ga);return g>=22&&g<37?g:0};
const corrDays=(p,d)=>{const age=diff(p.dob,d),g=gaW(p);return g&&age<730+(40-g)*7?age-(40-g)*7:age};
/* which reference applies to this measurement */
function gcRef(p,d,ind){const s=sexK(p),g=gaW(p),age=diff(p.dob,d);
 if(g){const pma=g+age/7;if(pma<=42){const k={wt:"pwt",ht:"plen",hc:"phc"}[ind];return k?{t:GCD[k+"_"+s],x:pma,u:"wk",src:"UK90 preterm",xl:"weeks after conception"}:null}}
 const ca=corrDays(p,d),mo=ca/30.4375;
 if(mo<0)return null;
 if(mo<=60){const k={wt:"wfa",ht:"lfa",hc:"hcfa",bmi:"bmi"}[ind];return {t:GCD[k+"_"+s],x:mo,u:"mo",src:"WHO 2006"+(g&&ca!==age?" · corrected age":""),xl:"months"}}
 if(mo>60&&mo<=216&&["wt","ht","bmi"].includes(ind)&&(S.gc518||"IAP")==="IAP")return {iap:1,ind,x:mo/12,u:"yr",src:"IAP 2015",xl:"years"};
 const k={wt:"wfa7",ht:"lfa7",bmi:"bmi7"}[ind];if(!k)return null;const t=GCD[k+"_"+s];if(mo>t.a0+t.d.length-1)return null;return {t,x:mo,u:"mo",src:"WHO 2007",xl:"months"}}
function gcZ(p,x,ind){const v=ind==="bmi"?(x.wt&&x.ht?x.wt/Math.pow(x.ht/100,2):0):x[ind];if(!v)return null;const r=gcRef(p,x.d,ind);if(!r)return null;
 if(r.iap){const row=iapRow(ind,sexK(p),r.x);if(!row)return null;const z=iapZ(ind,row,v),cl=iapClass(ind,row,v);return {v:Math.round(v*100)/100,z:z==null?null:Math.round(z*100)/100,c:iapCent(ind,row,v),iap:1,word:cl[0],r}}const l=lmsAt(r.t,r.x);if(!l)return null;const z=lmsZ(l,v);return {v:Math.round(v*100)/100,z:Math.round(z*100)/100,c:zCent(z),r}}
const GIND=[["wt","Weight","kg"],["ht","Length / height","cm"],["hc","Head circumference","cm"],["bmi","BMI","kg/m²"]];
function gcWord(ind,z){if(z==null)return "";if(ind==="wt")return z<-3?"severely underweight":z<-2?"underweight":z>2?"high weight for age":"";if(ind==="ht")return z<-3?"severely stunted":z<-2?"stunted":"";if(ind==="hc")return z<-2?"small head (microcephaly range)":z>2?"large head (macrocephaly range)":"";if(ind==="bmi")return z<-3?"severe thinness":z<-2?"thin (wasted)":z>3?"obese":z>2?"overweight":z>1?"risk of overweight":"";return ""}
let gcInd="wt";
function gcSvg(p,ind,pts){const now=today(),last=pts.filter(x=>gcZ(p,x,ind)).pop(),ref=gcRef(p,last?last.d:now,ind);if(!ref)return `<p class="s">No reference chart for this age.</p>`;if(ref.iap)return iapSvg(p,ind,pts);
 const t=ref.t,pre=ref.u==="wk",x1=t.a0+t.d.length-1,curX=ref.x;
 let lo,hi;if(pre){lo=t.a0;hi=x1}else if(ref.src.startsWith("WHO 2007")){lo=t.a0;hi=x1}else{lo=0;hi=curX<=24?24:60}
 const P0=pts.map(x=>({x,g:gcZ(p,x,ind)})).filter(o=>o.g&&o.g.r.t===t&&o.g.r.x>=lo&&o.g.r.x<=hi);
 const yv=[];for(let a=lo;a<=hi;a+=(hi-lo)/40){const l=lmsAt(t,a);if(l)yv.push(lmsX(l,-2.5),lmsX(l,2.5))}P0.forEach(o=>yv.push(o.g.v));
 const ymin=Math.floor(Math.min(...yv)),ymax=Math.ceil(Math.max(...yv)),W=640,H=300,L=38,B=26,T=10,R=34,X=a=>L+(W-L-R)*(a-lo)/(hi-lo),Y=v=>T+(H-T-B)*(1-(v-ymin)/(ymax-ymin||1));
 const lines=GZ.map((z,i)=>{let s="";const st=(hi-lo)/80;for(let a=lo;a<=hi+1e-9;a+=st){const l=lmsAt(t,Math.min(a,x1));if(!l)continue;s+=(s?"L":"M")+X(a).toFixed(1)+","+Y(lmsX(l,z)).toFixed(1)}const le=lmsAt(t,hi);return `<path d="${s}" fill="none" stroke="${i===2?"#1d7f5a":i===0||i===4?"#b3261e":"#d9a400"}" stroke-width="${i===2?2:1.4}"/>${le?`<text x="${W-R+3}" y="${Y(lmsX(le,z))+3}" font-size="10" fill="#567">${GCN[i]}</text>`:""}`}).join("");
 const ys=Math.max(1,Math.round((ymax-ymin)/8)),gy=[];for(let v=Math.ceil(ymin/ys)*ys;v<=ymax;v+=ys)gy.push(`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#eef3f3"/><text x="${L-4}" y="${Y(v)+3}" font-size="10" text-anchor="end" fill="#567">${v}</text>`);
 const xs=pre?1:hi<=24?2:hi<=60?6:12,gx=[];for(let a=Math.ceil(lo/xs)*xs;a<=hi;a+=xs)gx.push(`<line x1="${X(a)}" x2="${X(a)}" y1="${T}" y2="${H-B}" stroke="#eef3f3"/><text x="${X(a)}" y="${H-9}" font-size="10" text-anchor="middle" fill="#567">${pre?a:hi>60?Math.round(a/12)+"y":a}</text>`);
 const dots=P0.map(o=>`<circle cx="${X(o.g.r.x).toFixed(1)}" cy="${Y(o.g.v).toFixed(1)}" r="4.5" fill="#1565c0" stroke="#fff" stroke-width="1.5"><title>${esc(fd(o.x.d))}: ${o.g.v} · ${ordC(o.g.c)} centile (z ${o.g.z})</title></circle>`).join(""),
  path=P0.length>1?`<path d="${P0.map((o,i)=>(i?"L":"M")+X(o.g.r.x).toFixed(1)+","+Y(o.g.v).toFixed(1)).join("")}" fill="none" stroke="#1565c0" stroke-width="1.5"/>`:"";
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(GIND.find(g=>g[0]===ind)[1])} chart" style="width:100%;max-width:760px;background:#fff;border:1px solid var(--line);border-radius:10px">${gy.join("")}${gx.join("")}${lines}${path}${dots}<text x="${L+4}" y="${H-B-5}" font-size="10" fill="#567">${pre?"Weeks after conception":hi>60?"Age (years)":"Age (months)"}${ref.src.includes("corrected")?" · corrected for prematurity":""}</text></svg>
 <div class="s">${esc(ref.src)} · lines: 3rd, 15th, 50th, 85th, 97th centiles</div>`}
function gcView(p){if(!p.dob)return `<p class="s">Add the date of birth to see growth charts.</p>`;const pts=gcPts(p);const age=diff(p.dob,today());if(age>19*365)return `<p class="s">Growth charts cover birth to 19 years.</p>`;
 const avail=GIND.filter(([k])=>k!=="hc"||age<=5*365+(gaW(p)?100:0)).filter(([k])=>k!=="bmi"||age>=60);if(!avail.find(g=>g[0]===gcInd))gcInd="wt";
 const sum=avail.map(([k,l,u])=>{const x=[...pts].reverse().find(y=>gcZ(p,y,k));if(!x)return "";const g=gcZ(p,x,k),w=g.iap?g.word:gcWord(k,g.z);return `<div class="gcs ${w?"bad":""}"><span>${l}</span><b>${g.v} ${u}</b><em>${g.iap?(/^\d/.test(g.c)?g.c+" centile":g.c)+" (IAP)":ordC(g.c)+" centile · z "+(g.z>0?"+":"")+g.z}</em>${w?`<em style="color:var(--bad);font-weight:700">${esc(w)}</em>`:""}<small>${esc(fd(x.d))}</small></div>`}).join("");
 return `<div class="gcw" data-pid="${esc(p.id)}">${sum?`<div class="gcsum">${sum}</div>`:`<p class="s">No weight, height or head size recorded yet. Measurements from OPD visits, the admission assessment and the ward chart appear here by themselves.</p>`}
 <div class="tabs sub" style="margin:10px 0 6px">${avail.map(([k,l])=>`<button class="b" aria-pressed="${gcInd===k}" data-a="gcInd" data-id="${k}">${l}</button>`).join("")}</div>${gcSvg(p,gcInd,pts)}
 ${gaW(p)?`<p class="s" style="margin-top:6px">Born at ${num(p.ga)} weeks: plotted on the UK90 preterm chart until 42 weeks after conception, then on WHO charts using corrected age until 2 years.</p>`:""}
 ${pts.length?`<details style="margin-top:8px"><summary>All measurements (${pts.length})</summary><div class="tw"><table><tr><th>Date</th><th>Age</th><th>Weight</th><th>Length / height</th><th>Head</th></tr>${[...pts].reverse().map(x=>`<tr><td>${esc(fd(x.d))}</td><td>${esc(ymdAge(diff(p.dob,x.d),p.dob))}</td>${["wt","ht","hc"].map(k=>{const g=gcZ(p,x,k);return `<td>${x[k]?x[k]+(g?` <span class="s">(${ordC(g.c)})</span>`:""):"–"}</td>`}).join("")}</tr>`).join("")}</table></div></details>`:""}</div>`}

/* ---- Neonatal fluid calculator (NICU / babies up to 28 days) ----
   Cloherty and Stark's Manual of Neonatal Care, 9th ed. (2023), Ch. 23:
   Table 23.2 initial fluid therapy (humidified incubator): <1 kg 100–150 / 120–150 / 140–190 mL/kg/day (<24 h / 24–48 h / >48 h),
   1–1.5 kg 80–100 / 100–120 / 120–160, >1.5 kg 60–80 / 80–120 / 120–160. Radiant warmers need more.
   Table 23.1 insensible water loss by birth weight; phototherapy raises it up to 40%, radiant warmer up to 50%.
   Na not needed in the first 24 h; maintenance Na and K about 2–4 mEq/kg/day (Ch. 21). GIR 4–6 at start; peripheral dextrose up to 12.5%;
   avoid fluids under 200 mOsm/L. The suggested starting value is the low end of the range, then stepped up; the doctor can change every number. */
const FLG=[[1,[[100,150],[120,150],[140,190]],[100,120,140,150,160],82],[1.5,[[80,100],[100,120],[120,160]],[80,100,120,140,150],51],[99,[[60,80],[80,120],[120,160]],[60,80,120,140,150],26]];
const flGrp=bw=>FLG.find(g=>bw<g[0]||(g[0]===1.5&&bw<=1.5))||FLG[2];
const flRange=(bw,dol)=>flGrp(bw)[1][Math.min(dol,3)-1];
const flIwl=bw=>bw<=1?82:bw<=1.25?56:bw<=1.5?46:26;
const FLENV=[["inc","Humidified incubator"],["rw","Radiant warmer (+50% of insensible loss)"],["ph","Phototherapy (+40%)"],["rwph","Radiant warmer and phototherapy (+90%)"]];
const flEnvAdd=(env,bw)=>Math.round(flIwl(bw)*({rw:.5,ph:.4,rwph:.9}[env]||0));
const flOn=(a,p)=>a&&!a.out&&p&&(a.ward==="NICU"||(days(p)??99)<=28);
function flDol(p){const b=birthAt(p);if(!b)return null;return Math.max(1,Math.floor((Date.now()-b)/864e5)+1)}
function flDef(a,p){const dol=flDol(p)||1,bw=num(p.bw),w=wtNow(a.pid)||bw,useBw=bw&&(dol<=7||w<bw),wt=useBw?bw:w,lo=bw?bw<1.5:wt<1.5;
 return {dol,bw,w,wt:r2(wt),wtWhy:useBw?"birth weight":"today's weight",tfi:flGrp(bw||wt)[2][Math.min(dol,5)-1],rg:flRange(bw||wt,dol),lo,na:dol>=2?3:0,k:dol>=3?2:0}}
const flR=v=>Math.round(v*2)/2;
function flCalc(r){const wt=num(r.wt),tfi=num(r.tfi)+num(r.adj),fv=num(r.fv),fq=num(r.fq)||3,dex=num(r.dex),prep=num(r.prep)||24;
 if(!wt||!tfi)return null;const tot=tfi*wt,ent=fv*24/fq,iv=Math.max(0,tot-ent),rate=iv/24,V=iv*prep/24;
 const naMl=num(r.na)*wt/(r.nas==="3%"?0.513:0.154)*prep/24,kMl=num(r.k)*wt/2*prep/24,caMl=num(r.ca)*wt*prep/24,Vd=V-naMl-kMl-caMl;
 const g=dex*V/100,c=Vd>0?g/Vd*100:999,mix=[];let bad="";
 if(V>0){if(Vd<=0)bad="The additives are more than the fluid volume. Lower sodium, potassium or calcium.";
  else if(c>50)bad="That dextrose strength cannot be made with D50 at this volume.";
  else if(c>=10){const x=Vd*(c-10)/40;mix.push(["D10",Vd-x],["D50",x])}
  else if(c>=5){const x=Vd*(c-5)/5;mix.push(["D5",Vd-x],["D10",x])}
  else {const x=Vd*c/5;mix.push(["D5",x],["Sterile water",Vd-x])}}
 if(naMl)mix.push([r.nas==="3%"?"3% NaCl":"Normal saline (0.9%)",naMl]);if(kMl)mix.push(["KCl 15% (2 mEq/mL)",kMl]);if(caMl)mix.push(["Calcium gluconate 10%",caMl]);
 const gir=wt?dex*rate/(6*wt):0;
 return {wt,tfi,tot,ent,iv,rate,V,prep,dex,gir,mix:mix.filter(m=>m[1]>0.04).map(([n,v])=>[n,/^D\d|water/.test(n)?flR(v):Math.round(v*10)/10]),bad,fv,fq,perKgIv:iv/wt}}
function flWarn(o,r,a,p){const W=[],dol=flDol(p),bw=num(p.bw),w=wtNow(a.pid);
 if(o.ent>o.tot)W.push("Feeds alone are more than the total fluid. IV fluid set to 0; check the feed volume.");
 if(o.iv>0&&o.gir<4)W.push("GIR below 4 mg/kg/min: risk of low sugar. Check glucose or raise dextrose.");
 if(o.gir>12)W.push("GIR above 12 mg/kg/min: check glucose often; consider why so much glucose is needed.");
 if(o.iv>0&&o.dex>12.5)W.push("Dextrose above 12.5%: give through a central line (UVC / PICC), not a peripheral cannula.");
 if(num(r.k)&&dol&&dol<3)W.push("Potassium in the first 48 hours: give only after urine output is established and serum K is known"+((bw||o.wt)<1.5?" (VLBW babies often have high potassium in the first days).":"."));
 const b=balance(a);if(num(r.k)&&b&&b.h>=6&&b.w&&b.urine/b.w/Math.min(24,b.h)<1)W.push("Charted urine output is below 1 mL/kg/h: hold potassium until it improves.");
 if(bw&&w&&dol<=10){const ch=(w-bw)/bw*100;if(ch<=-(bw<1.5?15:10))W.push("Weight is "+Math.abs(r2(ch))+"% below birth weight: more than expected"+(bw>=2.5?" (term babies lose about 3–5% over the first 5–6 days)":"")+". Consider more fluid; with poor perfusion Cloherty suggests NS 10 mL/kg.");
  else if(ch>3&&dol<=5)W.push("Weight is above birth weight in the first days: watch for fluid overload. Consider less fluid.");}
 const rg=flRange(bw||o.wt,dol||1);if(o.tfi<rg[0]||o.tfi>rg[1]+(r.env&&r.env!=="inc"?flEnvAdd(r.env,bw||o.wt):0))W.push("Outside Cloherty's range for this baby ("+rg[0]+"–"+rg[1]+" mL/kg/day in an incubator). Check this is intended.");
 if(num(r.na)&&dol===1)W.push("Sodium in the first 24 hours is usually not needed (Cloherty), unless weight loss is more than 5% in a day.");
 if(o.iv>0&&o.V>0){const L=o.V/1000,osm=(o.dex*55.5)+(num(r.na)*o.wt*o.prep/24+num(r.k)*o.wt*o.prep/24)*2/L;if(osm<200)W.push("This IV fluid is about "+Math.round(osm)+" mOsm/L. Avoid fluids under 200 mOsm/L (they cause haemolysis): use at least D5.")}
 if(o.tfi>200)W.push("More than 200 mL/kg/day: confirm this is intended.");
 return W}
function flOut(r,a,p){const o=flCalc(r);if(!o)return "<small>Enter the weight and mL/kg/day.</small>";const W=flWarn(o,r,a,p),f=x=>+x.toFixed(1);
 return `<div class="kp"><div><b>${f(o.rate)} mL/h</b><span>IV rate</span></div><div><b>${o.fv?f(o.fv)+" mL":"Nil"}</b><span>${o.fv?"feed every "+o.fq+" h":"by mouth / tube"}</span></div><div><b>${f(o.gir)}</b><span>GIR mg/kg/min</span></div><div><b>${Math.round(o.tot)} mL</b><span>total in 24 h (${o.tfi} mL/kg)</span></div></div>
 <div class="s" style="margin-top:4px">Feeds ${Math.round(o.ent)} mL/day + IV ${Math.round(o.iv)} mL/day (${f(o.perKgIv)} mL/kg/day).${o.iv>0&&o.gir?` For GIR 6 the bag would need ${f(6*6*o.wt/o.rate)}% dextrose.`:""}</div>
 ${o.iv>0?(o.bad?`<div class="bmsg r">${esc(o.bad)}</div>`:`<div class="pv" style="margin-top:6px"><b>Make ${Math.round(o.V)} mL for ${o.prep} h (${f(o.dex)}% dextrose):</b><div>${o.mix.map(m=>esc(m[0])+" <b>"+m[1]+" mL</b>").join(" + ")}</div><div class="s">Run at ${f(o.rate)} mL/h.</div></div>`):""}
 ${W.length?`<div class="bmsg y" style="margin-top:6px">${W.map(esc).join("<br>")}</div>`:""}`}
function flNew(aid){const a=D.admissions[aid],p=P(a.pid),d=flDef(a,p),last=(a.fluids||[]).slice(-1)[0];
 const v=last?{...last,wt:d.wt,tfi:last.dol===d.dol?last.tfi:d.tfi,na:last.dol===d.dol||d.dol>3?last.na:d.na,k:last.dol===d.dol||d.dol>3?last.k:d.k,note:""}:{wt:d.wt,tfi:d.tfi,env:"inc",adj:0,fv:0,fq:3,ftype:"EBM",dex:10,na:d.na,k:d.k,nas:"NS",ca:0,prep:24};
 form({t:"Fluid plan · "+p.name+" · day "+d.dol,ok:"Save fluid plan",v,ch:(r,dl)=>{const en=dl.querySelector("#f_env");if(en&&en._l!==undefined&&en._l!==r.env){const ad=dl.querySelector("#f_adj");ad.value=flEnvAdd(r.env,d.bw||d.wt);r.adj=ad.value}if(en)en._l=r.env;const e=dl.querySelector("#f_fout");if(e)e.innerHTML=flOut(r,a,p)},
  f:[{t:"html",k:"fi",w:1,h:`<p class="s">Day ${d.dol} of life${p.tob?"":" (time of birth not recorded: counted from the end of the birth day)"}. Birth weight ${d.bw||"not recorded"} kg${d.w&&d.w!==d.bw?", today's weight "+d.w+" kg":""}. Using ${esc(d.wtWhy)}. Suggested ${d.tfi} mL/kg/day (Cloherty range ${d.rg[0]}–${d.rg[1]} for ${d.dol===1?"under 24 h":d.dol===2?"24–48 h":"over 48 h"}, in a humidified incubator).</p>`},
   {k:"wt",l:"Weight used (kg)",t:"num",req:1},{k:"tfi",l:"Total fluid (mL/kg/day)",t:"num",req:1},
   {k:"env",l:"Baby is in",t:"select",o:FLENV},{k:"adj",l:"Add or remove (mL/kg/day)",t:"num"},{t:"html",k:"ah",w:1,h:`<p class="s">Choosing the warmer or phototherapy fills in the extra from Cloherty's insensible-loss table (${flIwl(d.bw||d.wt)} mL/kg/day at this birth weight). Use a minus number to restrict, for example in HIE, meningitis or SIADH.</p>`},
   {k:"fv",l:"Feed volume each feed (mL)",t:"num"},{k:"fq",l:"Feed every",t:"select",o:[["2","2 hours"],["3","3 hours"],["1","1 hour"],["4","4 hours"]]},
   {k:"ftype",l:"Feed",t:"select",o:["EBM","Donor milk","Formula","EBM + formula","Breastfeeding (volume estimated)"]},{k:"dex",l:"Dextrose in the IV fluid (%)",t:"num"},
   {k:"na",l:"Sodium (mEq/kg/day)",t:"num"},{k:"nas",l:"Sodium from",t:"select",o:[["NS","Normal saline 0.9%"],["3%","3% NaCl"]]},
   {k:"k",l:"Potassium (mEq/kg/day)",t:"num"},{k:"ca",l:"Calcium gluconate 10% (mL/kg/day)",t:"num"},
   {k:"prep",l:"Prepare for",t:"select",o:[["24","24 hours"],["12","12 hours"],["8","8 hours"],["6","6 hours"]]},{k:"note",l:"Note for nurses",w:1},
   {t:"html",k:"fout",w:1,h:flOut(v,a,p)}],
  save:async r=>{const o=flCalc(r);if(!o)return "Enter the weight and mL/kg/day.";if(!(o.wt>0.3&&o.wt<8))return "Weight should be in kg, for example 1.85.";if(o.bad&&o.iv>0)return o.bad;
   const rec={...r,id:"F"+Date.now().toString(36),at:nowS(),by:ME.name||op,dol:d.dol,calc:{tot:Math.round(o.tot),ent:Math.round(o.ent),iv:Math.round(o.iv),rate:+o.rate.toFixed(1),gir:+o.gir.toFixed(1),V:Math.round(o.V),mix:o.mix}};
   await mut("admissions",aid,x=>{(x.fluids||(x.fluids=[])).push(rec)});toast("Fluid plan saved: IV "+rec.calc.rate+" mL/h")}})}
function flCard(a,p){if(!flOn(a,p))return "";const f=(a.fluids||[]).slice(-1)[0],dol=flDol(p),cand=ok("flNew");
 if(!f)return `<div class="card"><div class="row" style="align-items:center"><h3 class="sp">Fluids <small>day ${dol||"?"} of life</small></h3>${cand?btn("flNew","Work out fluids",a.id,"p"):""}</div><p class="s">No fluid plan yet.${p.bw?"":" Birth weight is not recorded."}</p></div>`;
 const c=f.calc,old=f.dol!==dol,h=Math.round((Date.now()-new Date(f.at.replace(" ","T")))/36e5),b=balance(a);
 return `<div class="card ${old?"bili":""}"><div class="row" style="align-items:center"><h3 class="sp">Fluids <small>plan for day ${f.dol} · ${esc(f.by||"")} · ${esc(fd(f.at.slice(0,10)))} ${esc(f.at.slice(11))}</small></h3>${cand?btn("flNew",old?"Plan for today":"Change",a.id,old?"p":""):""}</div>
 ${old?`<div class="bmsg y">Baby is now on day ${dol} of life. Review the fluids.</div>`:""}
 <div class="kp"><div><b>${c.rate} mL/h</b><span>IV ${esc(String(f.dex))}% dextrose</span></div><div><b>${num(f.fv)?f.fv+" mL":"Nil"}</b><span>${num(f.fv)?esc(f.ftype||"Feed")+" every "+f.fq+" h":"feeds"}</span></div><div><b>${num(f.tfi)+num(f.adj)}</b><span>mL/kg/day on ${f.wt} kg${f.env&&f.env!=="inc"?" · "+esc((FLENV.find(x=>x[0]===f.env)||["",""])[1].replace(/ \(.*/,"")):""}</span></div><div><b>${c.gir}</b><span>GIR mg/kg/min</span></div></div>
 ${c.iv>0&&c.mix&&c.mix.length?`<div class="pv" style="margin-top:6px"><b>Make ${c.V} mL for ${f.prep} h:</b> ${c.mix.map(m=>esc(m[0])+" <b>"+m[1]+" mL</b>").join(" + ")}</div>`:""}
 ${f.note?`<p style="margin-top:4px"><b>Note:</b> ${esc(f.note)}</p>`:""}
 ${b&&b.w?`<p class="s" style="margin-top:4px">Charted in the last ${b.h>=24?24:Math.round(b.h)} h: ${r2(b.inn/b.w)} mL/kg in${b.h>=6?", urine "+r2(b.urine/b.w/Math.min(24,b.h))+" mL/kg/h":""}. Ordered ${num(f.tfi)+num(f.adj)} mL/kg/day.</p>`:""}
 <p class="s">A guide based on Cloherty's Manual of Neonatal Care, 9th ed., Ch. 23. The treating doctor decides.</p></div>`}

/* ---- Pharmacy alerts: dashboard banner, short-expiry warnings, reorder levels from sales ---- */
const PH_SOON=90; // warn about expiry 3 months ahead
function phAlerts(){const st=all("stock").filter(s=>num(s.qty)>0&&exp(s)!==null),ex=st.filter(s=>exp(s)<0),soon=st.filter(s=>exp(s)>=0&&exp(s)<=PH_SOON),R=reorderRows();
 return {ex,exV:r2(ex.reduce((t,s)=>t+num(s.qty)*num(s.cost),0)),soon,out:R.filter(x=>x.o.q<=0),low:R.filter(x=>x.o.q>0)}}
function phBanner(){const ph=isAdmin()||can("pharmacy"),dr=can("clinical");if(!ph&&!dr)return "";const a=phAlerts();
 const soon=[...a.soon].sort((x,y)=>exp(x)-exp(y)),n=a.ex.length+soon.length+a.out.length+a.low.length;if(!n&&!phDistLine(ph))return "";
 const col=(h,c,L,f)=>L.length?`<div><h3 style="margin:0 0 4px"><span class="tag ${c}">${L.length}</span> ${h}</h3>${L.slice(0,15).map(f).join("")}${L.length>15?`<div class="s">and ${L.length-15} more</div>`:""}</div>`:"";
 const li=(t,s)=>`<div class="li" style="padding:3px 0"><div>${t}${s?`<div class="s">${s}</div>`:""}</div></div>`;
 return `<div class="card phst"><div class="row" style="align-items:center"><h2 class="sp" style="margin:0">Pharmacy stock today</h2>${ph?btn("phGo","Expiry list","Expiry")+btn("phGo","Reorder list","Re-order & purchase plan"):""}</div>
 <div class="cols3">${col("Out of stock: prescribe another brand","r",a.out,x=>li(`<b>${esc(x.o.n)}</b>`,x.per?r2(x.per)+" sold a day":""))}
 ${col("Low stock","y",a.low,x=>li(`<b>${esc(x.o.n)}</b> · ${x.o.q} left`,x.mn&&x.o.q<x.mn?"reorder level "+x.mn:x.per?"about "+Math.max(1,Math.floor(x.o.q/x.per))+" days' stock":""))}
 ${col("Expiring within 3 months: use or return these first","g",soon,s=>li(`<b>${esc(s.name)}</b> · ${typeof fmtQ==="function"?fmtQ(s):num(s.qty)} left`,"expires "+esc(String(s.exp||"").slice(5,7)+"/"+String(s.exp||"").slice(2,4))+" (in "+exp(s)+" days) · batch "+esc(s.batch||"–")+(exp(s)<=30?" · <b style=\"color:var(--bad)\">under 1 month</b>":"")))}
 ${ph?col("Expired: take off the shelf","r",a.ex,s=>li(`<b>${esc(s.name)}</b> · ${num(s.qty)}`,"batch "+esc(s.batch||"–")+" · "+inr(r2(num(s.qty)*num(s.cost)))+" at cost")):""}</div>${phDistLine(ph)}</div>`}
function phDistLine(ph){if(!ph||typeof distOverSum!=="function")return "";const o=distOverSum();if(!o.over&&!o.soon)return "";
 return `<div class="row" style="margin-top:8px;align-items:center"><div class="sp">${o.over?`<b style="color:var(--bad)">${inr(o.over)} overdue</b> to ${o.overN} distributor${o.overN>1?"s":""}`:""}${o.over&&o.soon?" · ":""}${o.soon?`${inr(o.soon)} due to distributors this week`:""}</div>${btn("phTabGo","Payments due","Distributors")}</div>`}
/* stock status for the prescription medicine lists */
let MSTK=new Map();
function medStkBuild(){const m=new Map(),R=new Map(reorderRows().map(x=>[x.o.n.toLowerCase(),x]));
 for(const s of all("stock")){const o=stockMed(s);if(!o)continue;const k=medLabel(o),c=m.get(k)||{q:0,soon:null,names:new Set()};const e=exp(s);c.names.add(s.name.toLowerCase());
  if(num(s.qty)>0&&(e??1)>=0){c.q+=num(s.qty);if(e!==null&&e<=PH_SOON)c.soon=c.soon==null?e:Math.min(c.soon,e)}m.set(k,c)}
 for(const c of m.values())c.low=[...c.names].some(n=>{const r=R.get(n);return r&&r.o.q>0});MSTK=m}
function medStk(label){const c=MSTK.get(label);if(!c)return null;
 if(c.q<=0)return {c:"r",t:"Out of stock"};if(c.soon!=null)return {c:"g",t:"Expires in "+c.soon+" d · "+c.q+" left · use first"};if(c.low)return {c:"y",t:"Low: "+c.q+" left"};return {c:"",t:c.q+" in stock"}}
const medOpt=n=>{const s=medStk(n);return `<option value="${esc(n)}"${s?` label="${esc(n+"  ·  "+s.t)}"`:""}>`};
function medStkToast(label){const s=medStk(label);if(s&&(s.c==="r"||s.c==="y"))toast((label.split(" — ")[0])+": "+s.t+" in the pharmacy")}
const phMonths=e=>{const [y,m]=e.split("-").map(Number),[ty,tm]=today().split("-").map(Number);return (y-ty)*12+(m-tm)};
let PHW="";
function phShortSale(it){const s=it.map(i=>D.stock[i.sid]).filter(x=>x&&exp(x)!==null&&exp(x)<=30);if(!s.length){PHW="";return ""}
 const k=s.map(x=>x.id).join();if(PHW===k){PHW="";return ""}PHW=k;
 return s.map(x=>x.name+" (batch "+(x.batch||"–")+") expires in "+exp(x)+" days").join("; ")+". Check the course will be finished before then, or pick a later batch. Press Save again to go ahead."}
function phShortBuy(it){const m=S.phShortM??6,s=it.filter(i=>expOk(i.exp)&&phMonths(expOk(i.exp))<m);if(!s.length){PHW="";return ""}
 const k="b"+s.map(i=>i.name+i.batch).join();if(PHW===k){PHW="";return ""}PHW=k;
 return s.map(i=>i.name.trim()+" batch "+i.batch+" expires "+i.exp).join("; ")+": less than "+m+" months' shelf life. Check with the distributor (short-expiry goods are usually returnable or discounted). Press Save again to accept."}
function phLevels(){const t=today(),m=soldMap(addD(t,-60),t),L=itemRows().filter(o=>!o.b.some(x=>num(x.min))).map(o=>{const s=m[o.n.toLowerCase()],per=s?s.q/60:0;return {o,per,min:Math.ceil(per*7),max:Math.ceil(per*30)}}).filter(x=>x.per>0&&x.min>0);
 if(!L.length){toast("Every item that sold in the last 60 days already has a reorder level.");return}
 form({t:"Reorder levels from sales",ok:"Set "+L.length+" level"+(L.length>1?"s":""),f:[{t:"html",k:"i",w:1,h:`<p class="s">For items with no reorder level, from the last 60 days of sales: reorder level = 1 week of use, order up to = 30 days of use. You can change any of them later in Item master.</p>${tbl(["Medicine","Sold / day","Reorder level","Order up to","Now"],L.map(x=>`<tr><td>${esc(x.o.n)}</td><td>${r2(x.per)}</td><td>${x.min}</td><td>${x.max}</td><td>${x.o.q}</td></tr>`))}`}],
  save:async()=>{for(const x of L)for(const b of x.o.b)await mut("stock",b.id,d=>{d.min=x.min;d.max=x.max});toast("Reorder levels set for "+L.length+" items")}})}

/* ---- Owner's phone view: one screen with the day's numbers, alerts and in-patients (admin only) ---- */
function ownView(){const t=today(),ad=inAdm(),tb=WARDS.reduce((s,x)=>s+beds(x).length,0),c=money(t,t),du=dues().reduce((s,b)=>s+num(b.due),0),V=all("visits").filter(v=>v.date===t&&v.st!=="cancelled");
 const wait=V.filter(v=>v.st==="waiting").length,admT=all("admissions").filter(a=>a.date===t).length,disT=all("admissions").filter(a=>a.out===t).length,pa=phAlerts();
 const tile=(v,l,a,id,cl)=>`<button class="ot ${cl||""}" ${a?`data-a="${a}" data-id="${esc(id||"")}"`:""}><b>${v}</b><span>${l}</span></button>`;
 const D7=[...Array(7)].map((_,i)=>addD(t,i-6)).map(d=>{const m=money(d,d);return {d,amt:m.h.tot+m.p.tot,opd:all("visits").filter(v=>v.date===d&&v.st!=="cancelled").length}}),mx=Math.max(1,...D7.map(x=>x.amt));
 const al=critBanner()+pewsBanner()+biliBanner()+eqBanner()+qBanner()+revBanner()+hkBanner()+labKitBanner()+o2Banner()+surgBanner()+hoBanner();
 const ipl=ad.map(a=>({a,p:P(a.pid)})).filter(x=>x.p).sort((x,y)=>(x.a.ward+x.a.bed).localeCompare(y.a.ward+y.a.bed)).map(({a,p})=>{const pw=typeof pewsOn==="function"&&pewsOn(a)?pewsLast(a):null,bl=biliState(p),fl=(a.fluids||[]).slice(-1)[0],b=a.out?null:balance(a);
  const tags=[pw&&pw.tot>=2?`<i class="tag ${pw.tot>=4?"r":"y"}">PEWS ${pw.tot}</i>`:"",bl&&bl.last&&bl.z!=="ok"?`<i class="tag r">Jaundice</i>`:"",fl&&flOn(a,p)?`<i class="tag">IV ${fl.calc.rate} mL/h</i>`:"",a.plan?`<i class="tag g">Discharge planned</i>`:""].join("");
  return `<button class="ol" data-a="ipd" data-id="${esc(a.id)}"><div class="row"><b class="sp">${esc(p.name)}</b><small>${esc(a.ward)} ${esc(a.bed)} · day ${diff(a.date,t)+1}</small></div><div class="s">${p.dob?esc(age(p)):""}${a.dx?" · "+esc(a.dx):""}</div>${tags?`<div>${tags}</div>`:""}</button>`}).join("");
 return `<div class="own"><div class="row" style="align-items:center"><div class="sp"><h1 style="margin:0">Good ${new Date().getHours()<12?"morning":new Date().getHours()<17?"afternoon":"evening"}</h1><small>${esc(parse(t).toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"}))} · updated ${nowT()}</small></div>${btn("nav","Full dashboard","home")}</div>
 <div class="og">${tile(inr(c.h.tot+c.p.tot),"collected today","nav","money","g")}${tile(inr(du),"dues outstanding","nav","money",du?"y":"")}${tile(V.length,"OPD today"+(wait?" · "+wait+" waiting":""),"nav","today")}${tile(ad.length+" / "+tb,"beds in use","nav","wards")}${tile(admT,"admitted today","nav","ipdl")}${tile(disT,"discharged today","nav","ipdl")}</div>
 ${ownMorning()}
 <details class="sec"><summary><b>Collections by mode</b> · hospital ${inr(c.h.tot)} · pharmacy ${inr(c.p.tot)}${(()=>{const x=r2(clExpAll().filter(e=>e.d===t).reduce((a,e)=>a+e.amt,0));return x?` · <span style="color:var(--bad)">cash expenses ${inr(x)}</span>`:""})()}</summary><table><tr><th></th>${["Cash","UPI","Cashless","Scheme"].map(x=>`<th class="r">${x}</th>`).join("")}</tr>${[["Hospital",c.h],["Pharmacy",c.p]].map(([l,o])=>`<tr><td>${l}</td>${["Cash","UPI","Cashless","Scheme"].map(x=>`<td class="r">${inr(o[x]||0)}</td>`).join("")}</tr>`).join("")}</table></details>
 ${al?`<h2>Needs attention</h2>${al}`:""}
 ${pa.ex.length+pa.soon.length+pa.out.length+pa.low.length+distOverSum().over?`<button class="ol" data-a="nav" data-id="home"><b>Pharmacy</b><div class="s">${[pa.out.length&&pa.out.length+" out of stock",pa.low.length&&pa.low.length+" low",pa.soon.length&&pa.soon.length+" expiring in 3 months",pa.ex.length&&pa.ex.length+" expired on shelf",(()=>{const o=distOverSum();return o.over?inr(o.over)+" overdue to distributors":""})()].filter(Boolean).join(" · ")}</div></button>`:""}
 ${clOwnerLine()}<h2>In-patients, ${ad.length}</h2>${ipl||"<p class='s'>No one admitted.</p>"}
 <h2>Last 7 days</h2><div class="o7">${D7.map(x=>`<div><i style="height:${Math.round(x.amt/mx*70)+2}px"></i><b>${x.amt>=1000?Math.round(x.amt/100)/10+"k":Math.round(x.amt)}</b><span>${esc(parse(x.d).toLocaleDateString("en-IN",{weekday:"short"}))}</span><small>${x.opd} OPD</small></div>`).join("")}</div>
 <p class="s">Collections in ₹ (hospital + pharmacy) and OPD visits per day.</p></div>`}

/* ---- Shishu Balya link: send the parent a one-time WhatsApp link; the parent agrees in the app, then vaccines, growth and birth details go across once ---- */
const SB_URL="https://www.shishubalya.in/link?t=";
let SBST={},SBTXT="";
async function sbLoad(pid){try{const {data}=await SB.from("sb_share").select("created_at,expires_at,used_at").eq("pid",pid).order("created_at",{ascending:false}).limit(5);SBST[pid]=data||[];redraw()}catch(e){}}
function sbCard(p){if(!p||(days(p)??99999)>18*365)return "";if(!S.sbOn)return isAdmin()?`<div class="card"><div class="row" style="align-items:center"><div class="sp"><b>Shishu Balya app link</b><div class="s">Off. Switch on once the app's link page is ready, so links sent to parents work.</div></div>${btn("sbOn","Switch on","")}</div></div>`:"";
 if(SBST[p.id]===undefined){SBST[p.id]=null;sbLoad(p.id)}const L=SBST[p.id]||[],used=L.find(x=>x.used_at),live=L.find(x=>!x.used_at&&new Date(x.expires_at)>new Date());
 return `<div class="card"><div class="row" style="align-items:center"><div class="sp"><b>Shishu Balya app</b><div class="s">${used?"Linked by the parent on "+esc(fd(used.used_at.slice(0,10)))+". Send a new link to update the app with later vaccines and weights.":live?"Link sent "+esc(fd(live.created_at.slice(0,10)))+", not opened yet (valid till "+esc(fd(live.expires_at.slice(0,10)))+").":"Send the parent a link to add this child's vaccines, growth and birth details to the app."}</div></div>${ok("sbSend")?btn("sbSend",used||live?"Send new link":"Send link on WhatsApp",p.id,used||live?"":"p"):""}</div></div>`}
async function sbSend(pid){const p=P(pid),ph=waNum(p.phone);if(!ph||ph.length<12){toast("Add the parent's mobile number first.");return}
 const {data,error}=await SB.rpc("sb_make",{p_pid:pid});if(error||!data){toast("Could not make the link: "+((error&&error.message)||"try again"));return}
 const link=SB_URL+data;SBTXT="";const nm=p.first&&!/^baby/i.test(p.first)&&!/^baby/i.test(p.name||"")?p.first+"'s":"your baby's";
 const txt=`Teggi Hospital: add ${nm} vaccine and growth records to the Shishu Balya app. Tap the link and agree in the app. The link works once and for 7 days.\n${link}\n\nತೆಗ್ಗಿ ಆಸ್ಪತ್ರೆ: ನಿಮ್ಮ ಮಗುವಿನ ಲಸಿಕೆ ಮತ್ತು ಬೆಳವಣಿಗೆಯ ದಾಖಲೆಗಳನ್ನು ಶಿಶು ಬಾಲ್ಯ ಆ್ಯಪ್‌ಗೆ ಸೇರಿಸಲು ಮೇಲಿನ ಲಿಂಕ್ ಒತ್ತಿ, ಆ್ಯಪ್‌ನಲ್ಲಿ ಒಪ್ಪಿಗೆ ನೀಡಿ. ಲಿಂಕ್ 7 ದಿನ, ಒಂದು ಬಾರಿ ಮಾತ್ರ ಕೆಲಸ ಮಾಡುತ್ತದೆ.`;
 SBTXT=txt;SBST[pid]=undefined;
 form({t:"Shishu Balya link · "+p.name,ok:"Done",f:[{t:"html",k:"i",w:1,h:`<p class="s">Nothing is shared until the parent taps the link and agrees in the app. Then only these go across: birth details (date and time of birth, gestation, birth weight), vaccines given, and weight / length / head size. No phone number, diagnosis or bills.</p><div class="pv" style="white-space:pre-wrap;margin:8px 0">${esc(txt)}</div><div class="row"><a class="b p" target="_blank" rel="noopener" href="https://wa.me/${ph}?text=${encodeURIComponent(txt)}">Open WhatsApp to ${esc(p.phone)}</a>${btn("sbCopy","Copy message","")}</div>`}],save:async()=>{redraw()}})}

/* ---- Self-update: after a publish, an open HMS tab notices and refreshes itself ----
   Each build stamps APPV into this file and into version.json. The tab checks version.json every
   5 minutes and when it comes back into view. When a newer version is out it shows a bar with a
   Refresh button, and refreshes by itself when it is safe: no form or dialog open, nothing being typed, and either the tab
   has just come back into view or no one has touched it for 2 minutes. */
const APPV="20261229105729";
let UPD_NEW=false,UPD_ACT=Date.now();
["pointerdown","keydown","wheel","touchstart"].forEach(e=>addEventListener(e,()=>{UPD_ACT=Date.now()},{passive:true,capture:true}));
async function updCheck(){if(UPD_NEW||APPV.startsWith("__"))return;try{const r=await fetch("version.json?t="+Date.now(),{cache:"no-store"});if(!r.ok)return;const j=await r.json();if(j&&j.v&&j.v!==APPV){UPD_NEW=true;updBar();updTry(false)}}catch(e){}}
function updBar(){if(document.getElementById("updbar"))return;const b=document.createElement("div");b.id="updbar";b.setAttribute("role","status");
 b.innerHTML='<span>The HMS has been updated.</span><button type="button" class="b p">Refresh now</button>';b.querySelector("button").onclick=()=>location.reload();document.body.appendChild(b)}
function updSafe(){const open=[...document.querySelectorAll("dialog")].some(d=>d.open);const ae=document.activeElement;const typing=ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName);return !open&&!typing}
/* refresh by itself only when the tab comes back into view, or after 2 minutes with no tapping or typing */
function updTry(back){if(UPD_NEW&&updSafe()&&(back||Date.now()-UPD_ACT>120000))location.reload()}
setInterval(()=>updTry(false),30000);
setInterval(updCheck,5*60*1000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){updCheck();setTimeout(()=>updTry(true),1500)}});
setTimeout(updCheck,20000);

/* ---- WhatsApp page: Shishu Balya button on vaccine reminders ----
   Off until the admin enters the name of the approved Meta template (button "Open in Shishu Balya").
   Each reminder then carries its own one-time link; the parent still agrees in the app. */
function waSbCard(){const on=!!(S.waTplVaxLink||"").trim();
 return `<div class="card"><div class="row" style="align-items:center"><div class="sp"><h3 style="margin:0">Shishu Balya button on vaccine reminders</h3>
 <div class="s">${on?`On: vaccine reminders use the template <b>${esc(S.waTplVaxLink)}</b>, with a one-time app link button (7 days, works once).`:"Off: vaccine reminders go without the app link. Switch on after Meta approves the new template."}</div></div>
 ${btn("waSbTpl",on?"Change":"Set up","",on?"":"p")}</div></div>`}
function waSbTpl(){form({t:"Shishu Balya button on vaccine reminders",ok:"Save",v:{n:S.waTplVaxLink||""},
 f:[{t:"html",k:"i",w:1,h:`<p class="s">1. In Meta WhatsApp Manager, create a new template exactly as below (category <b>Utility</b>), in English and Kannada with the same name.<br>2. When Meta approves it, type its name here and save. Leave the box empty to switch the button off.</p>
 <div class="pv" style="white-space:pre-wrap;margin:6px 0"><b>Name:</b> vaccine_reminder_app

<b>Body (English):</b>
Teggi Hospital: {{1}}'s vaccine is due on {{2}}: {{3}}. Please come on that day. To keep {{1}}'s vaccines and growth in the Shishu Balya app, tap the button below (the link works once, for 7 days).

<b>Body (Kannada):</b>
ತೆಗ್ಗಿ ಆಸ್ಪತ್ರೆ: {{1}} ಅವರ ಲಸಿಕೆ {{2}} ರಂದು ಇದೆ: {{3}}. ದಯವಿಟ್ಟು ಆ ದಿನ ಬನ್ನಿ. {{1}} ಅವರ ಲಸಿಕೆ ಮತ್ತು ಬೆಳವಣಿಗೆಯ ದಾಖಲೆಗಳನ್ನು ಶಿಶು ಬಾಲ್ಯ ಆ್ಯಪ್‌ನಲ್ಲಿ ಇಡಲು ಕೆಳಗಿನ ಬಟನ್ ಒತ್ತಿ (ಲಿಂಕ್ 7 ದಿನ, ಒಂದು ಬಾರಿ ಮಾತ್ರ).

<b>Button:</b> Visit website · Dynamic URL
Text: Open in Shishu Balya  (Kannada: ಶಿಶು ಬಾಲ್ಯದಲ್ಲಿ ತೆರೆಯಿರಿ)
URL: https://www.shishubalya.in/link?t={{1}}</div>`},
  {k:"n",l:"Approved template name",w:1,ph:"vaccine_reminder_app"}],
 save:async r=>{const n=(r.n||"").trim();if(n&&!/^[a-z0-9_]+$/.test(n))return "Template names use small letters, numbers and _ only.";
  await mut("settings","main",d=>{d.waTplVaxLink=n});toast(n?"Vaccine reminders will carry the Shishu Balya button":"Shishu Balya button switched off")}})}

/* ---- Shift cash closing by the receptionist ----
   The receptionist counts the cash at the end of her shift, the HMS works out what it should be,
   she notes any difference and hands over. Once submitted it can't be changed by her; the admin checks it.
   Shifts: Day 9 AM–8 PM, Night 8 PM–9 AM (a night shift belongs to the date it started). */
const CL_DEN=[500,200,100,50,20,10];
let CLST={day:"",shift:""};
function clNowShift(){const d=new Date(),h=d.getHours(),t=today();return h>=9&&h<20?{day:t,shift:"Day"}:{day:h<9?addD(t,-1):t,shift:"Night"}}
function clPays(day,shift){return repPays().filter(clInS(day,shift)).sort((a,b)=>(a.d+a.t)<(b.d+b.t)?-1:1)}
function clSys(L,E=[]){const s=f=>r2(L.filter(f).reduce((a,p)=>a+p.amt,0)),o={};payM.forEach(m=>o[m]=s(p=>p.mode===m&&p.amt>0));
 o.refunds=Math.abs(s(p=>p.amt<0));o.cashRefunds=Math.abs(s(p=>p.mode==="Cash"&&p.amt<0));o.expenses=r2(E.reduce((a,e)=>a+e.amt,0));o.expected=r2(o.Cash-o.cashRefunds-o.expenses);o.count=L.length;
 o.staff=[...new Set(L.map(p=>p.by||"Not recorded"))].map(n=>[n,s(p=>(p.by||"Not recorded")===n&&p.mode==="Cash")]);return o}
const clKey=(day,shift)=>"CL-"+day+"-"+shift;
/* expenses paid out of the cash drawer */
const EXP_CAT=["Tea / snacks","Cleaning & housekeeping","Stationery & printing","Transport / courier","Repairs & maintenance","Local purchase (medicines / consumables)","Staff advance","Salary","Doctor payout","Other"];
function clInS(day,shift){const nx=addD(day,1);return p=>shift==="Day"?p.d===day&&p.t&&p.t>="09:00"&&p.t<"20:00":((p.d===day&&p.t&&p.t>="20:00")||(p.d===nx&&p.t&&p.t<"09:00"))}
const clExpAll=()=>all("expenses").filter(e=>!e.void).map(e=>({...e,d:e.date,amt:num(e.amt)}));
function clExp(day,shift){return clExpAll().filter(clInS(day,shift)).sort((a,b)=>(a.d+a.t)<(b.d+b.t)?-1:1)}
function clExpSum(inS){return r2(clExpAll().filter(inS).reduce((a,e)=>a+e.amt,0))}
function clDone(day,shift){return all("closings").filter(c=>c.day===day&&c.shift===shift).sort((a,b)=>a.at<b.at?1:-1)}
function clLabel(c){return fd(c.day)+" · "+(c.shift==="Day"?"Day shift (9 AM–8 PM)":"Night shift (8 PM–9 AM)")}

function clView(){if(!CLST.day)CLST=clNowShift();const {day,shift}=CLST,L=clPays(day,shift),E=clExp(day,shift),sy=clSys(L,E),done=clDone(day,shift),mine=all("closings").filter(c=>c.byName===(ME.name||op)).sort((a,b)=>a.at<b.at?1:-1).slice(0,10);
 const sel=`<div class="ipfs"><label class="f ipf">Shift date<input type="date" id="cl_day" value="${esc(day)}" max="${today()}"></label><label class="f ipf">Shift<select id="cl_shift">${["Day","Night"].map(s=>`<option ${s===shift?"selected":""}>${s}</option>`).join("")}</select></label></div>`;
 const head=`<div class="row top"><h1 class="sp">Close my shift</h1></div>${sel}`;
 const sysT=`<div class="kp">${[[inr(sy.expected),"cash that should be in the drawer","g"],...payM.filter(m=>m!=="Cash").map(m=>[inr(sy[m]),m]),[inr(sy.cashRefunds),"cash refunds given","r"],[inr(sy.expenses),"expenses paid from cash","r"],[sy.count,"payments"]].map(([v,l,c])=>`<div class="${c||""}"><b>${v}</b><span>${esc(l)}</span></div>`).join("")}</div>
 ${sy.staff.length>1?`<p class="s" style="margin-top:4px">Cash taken by: ${sy.staff.map(([n,a])=>esc(n)+" "+inr(a)).join(" · ")}</p>`:""}`;
 const list=L.length?`<details class="sec"><summary><b>All ${L.length} payments this shift</b></summary><div class="tw"><table><tr><th>Time</th><th>Type</th><th>Patient</th><th>Paid by</th><th class="r">Amount</th><th>Staff</th></tr>${L.map(p=>`<tr><td>${esc(p.t)}</td><td>${esc(p.kind)}</td><td>${esc((P(p.pid)||{}).name||"")}</td><td>${esc(p.mode)}</td><td class="r">${inr(p.amt)}</td><td>${esc(p.by||"–")}</td></tr>`).join("")}</table></div></details>`:`<p class="s">No payments in this shift yet.</p>`;
 const cur=clNowShift(),isCur=cur.day===day&&cur.shift===shift;
 const expH=`<div class="card"><div class="row" style="align-items:center"><h3 class="sp" style="margin:0">Expenses paid from cash · ${inr(sy.expenses)}</h3>${isCur&&!done.length&&ok("expAdd")?btn("expAdd","+ Add expense","","p"):""}</div>
 ${E.length?E.map(e=>`<div class="li"><div class="sp"><b>${inr(e.amt)}</b> · ${esc(e.cat)}${e.item?" · "+esc(e.item):""}<div class="s">${esc(e.t)}${e.to?" · paid to "+esc(e.to):""} · ${esc(e.by||"")}</div></div>${!done.length&&ok("expVoid")?btn("expVoid","Remove",e.id):""}</div>`).join(""):`<p class="s">No expenses this shift.${isCur?" Add each payment from the cash drawer (tea, courier, cleaning, small purchases) so the cash count matches.":""}</p>`}</div>`;
 const doneH=done.length?done.map(c=>clCard(c)).join(""):"";
 const canClose=ok("clSubmit")&&!done.length;
 return `${head}${doneH}<div class="card"><h3>${esc(clLabel({day,shift}))}</h3>${sysT}${list}
 ${canClose?`<div class="row" style="margin-top:10px">${btn("clSubmit","Count cash and close this shift","","p")}</div>`:done.length?`<p class="s" style="margin-top:8px">This shift is already closed.</p>`:""}</div>${expH}
 ${mine.length?`<h2 class="sec">My last closings</h2>${mine.map(c=>`<div class="li"><div class="sp"><b>${esc(clLabel(c))}</b><div class="s">counted ${inr(c.counted)} · ${c.diff?`<span style="color:var(--bad)">${c.diff>0?"extra":"short"} ${inr(Math.abs(c.diff))}</span>`:"matched"}</div></div><span class="tag ${c.st==="checked"?"g":"y"}" style="flex:none;align-self:center">${c.st==="checked"?"Checked":"Waiting for check"}</span></div>`).join("")}`:""}`}

function clCard(c){const d=num(c.diff);return `<div class="card ${d?"warn":""}"><div class="row" style="align-items:center"><h3 class="sp" style="margin:0">Closed by ${esc(c.byName)} <small>${esc(c.at)}</small></h3><span class="tag ${c.st==="checked"?"g":"y"}">${c.st==="checked"?"Checked by "+esc(c.chkBy||""):"Waiting for check"}</span></div>
 <div class="kp" style="margin-top:6px"><div><b>${inr(c.sys.expected)}</b><span>should be</span></div><div><b>${inr(c.counted)}</b><span>counted</span></div><div class="${d?"r":"g"}"><b>${d?(d>0?"+":"−")+inr(Math.abs(d)):"✓"}</b><span>${d?(d>0?"extra cash":"cash short"):"matched"}</span></div><div><b>${inr(c.sys.expenses||0)}</b><span>expenses from cash</span></div><div><b>${inr(c.sys.UPI||0)}</b><span>UPI</span></div></div>
 ${c.note?`<p style="margin-top:4px"><b>Note:</b> ${esc(c.note)}</p>`:""}${c.to?`<p class="s">Handed over to ${esc(c.to)}</p>`:""}${c.chkNote?`<p class="s">Admin: ${esc(c.chkNote)}</p>`:""}
 <div class="row" style="margin-top:6px">${btn("clPrint","Print slip",c.id)}${isAdmin()&&c.st!=="checked"?btn("clCheck","Mark checked",c.id,"p"):""}</div></div>`}

function clSubmit(){const {day,shift}=CLST,L=clPays(day,shift),E=clExp(day,shift),sy=clSys(L,E);
 if(clDone(day,shift).length){toast("This shift is already closed.");return}
 if(new Date(day+"T"+(shift==="Day"?"09:00":"20:00"))>new Date()){toast("This shift hasn't started yet. Choose the right date and shift.");return}
 const den=CL_DEN.map(v=>({k:"n"+v,l:"₹"+v+" notes",t:"num"}));
 const calc=r=>r2(CL_DEN.reduce((s,v)=>s+num(r["n"+v])*v,0)+num(r.coins));
 const out=r=>{const c=calc(r),d=r2(c-sy.expected);return `<div class="kp"><div><b>${inr(sy.expected)}</b><span>should be</span></div><div><b>${inr(c)}</b><span>counted</span></div><div class="${d?"r":"g"}"><b>${d?(d>0?"+":"−")+inr(Math.abs(d)):"✓"}</b><span>${d?(d>0?"extra cash":"cash short"):"matched"}</span></div></div>${d?`<p class="s" style="color:var(--bad)">Please count again. If it is still different, write the reason below.</p>`:""}`};
 form({t:"Close shift · "+clLabel({day,shift}),ok:"Submit closing",v:{},
  ch:(r,dl)=>{const e=dl.querySelector("#f_clout");if(e)e.innerHTML=out(r)},
  f:[{t:"html",k:"i",w:1,h:`<p class="s">Count the cash in the drawer and enter how many of each note. UPI, cashless and scheme payments don't need counting.${sy.expenses?` Expenses of ${inr(sy.expenses)} paid from cash are already taken off.`:""}</p>`},...den,{k:"coins",l:"Coins and ₹1–5 notes (total ₹)",t:"num"},
   {t:"html",k:"clout",w:1,h:out({})},{k:"note",l:"Reason for any difference",w:1},{k:"to",l:"Cash handed over to",ph:"e.g. Dr. Prashanth Teggi / night receptionist"}],
  save:async r=>{const c=calc(r),d=r2(c-sy.expected);if(!c&&sy.expected)return "Enter the cash you counted.";if(d&&!(r.note||"").trim())return "Write the reason for the difference.";
   if(clDone(day,shift).length)return "This shift was just closed by someone else.";
   const id=clKey(day,shift);const doc={day,shift,byName:ME.name||op,at:nowS(),sys:{...sy,staff:undefined},staff:sy.staff,exps:E.map(e=>({amt:e.amt,cat:e.cat,item:e.item||"",to:e.to||"",t:e.t,by:e.by||""})),den:Object.fromEntries(CL_DEN.map(v=>[v,num(r["n"+v])])),coins:num(r.coins),counted:c,diff:d,note:(r.note||"").trim(),to:(r.to||"").trim(),st:"submitted",upd:today()};
   await put("closings",{id,...doc});toast(d?"Shift closed with a difference of "+inr(Math.abs(d)):"Shift closed. Cash matched.")}})}

function clCheck(id){const c=D.closings[id];if(!c)return;form({t:"Check closing · "+clLabel(c),ok:"Mark checked",v:{},f:[{t:"html",k:"i",w:1,h:`<p>${esc(c.byName)} counted <b>${inr(c.counted)}</b>; it should be <b>${inr(c.sys.expected)}</b>${c.diff?` (<b style="color:var(--bad)">${c.diff>0?"extra":"short"} ${inr(Math.abs(c.diff))}</b>)`:" (matched)"}.</p>${c.note?`<p class="s">Reason given: ${esc(c.note)}</p>`:""}`},{k:"n",l:"Your note (optional)",w:1}],
 save:async r=>{await mut("closings",id,d=>{d.st="checked";d.chkBy=ME.name||op;d.chkAt=nowS();d.chkNote=(r.n||"").trim();d.upd=today()});toast("Closing marked as checked")}})}

function clPrint(id){const c=D.closings[id];if(!c)return;
 printHtml("Shift closing",`<div class="hd"><b>Teggi Hospital · Shift cash closing</b><div>${esc(clLabel(c))} · closed ${esc(c.at)} by ${esc(c.byName)}</div></div>
 <table><tr><td>Cash that should be in the drawer</td><td style="text-align:right">${inr(c.sys.expected)}</td></tr><tr><td>Cash counted</td><td style="text-align:right">${inr(c.counted)}</td></tr><tr><td><b>Difference</b></td><td style="text-align:right"><b>${c.diff?(c.diff>0?"+":"−")+inr(Math.abs(c.diff)):"Nil"}</b></td></tr>
 ${payM.filter(m=>m!=="Cash").map(m=>`<tr><td>${m}</td><td style="text-align:right">${inr(c.sys[m]||0)}</td></tr>`).join("")}<tr><td>Cash refunds given</td><td style="text-align:right">${inr(c.sys.cashRefunds||0)}</td></tr><tr><td>Expenses paid from cash</td><td style="text-align:right">${inr(c.sys.expenses||0)}</td></tr><tr><td>Payments</td><td style="text-align:right">${c.sys.count}</td></tr></table>
 ${(c.exps||[]).length?`<p><b>Expenses:</b> ${c.exps.map(e=>esc(e.cat+(e.item?" ("+e.item+")":""))+" "+inr(e.amt)).join(" · ")}</p>`:""}<p>Notes: ${CL_DEN.filter(v=>num(c.den&&c.den[v])).map(v=>"₹"+v+" × "+c.den[v]).join(", ")||"–"}${num(c.coins)?" · coins ₹"+c.coins:""}</p>${c.note?`<p>Reason: ${esc(c.note)}</p>`:""}${c.to?`<p>Handed over to: ${esc(c.to)}</p>`:""}
 <div class="sign two"><div>Handed over by<br><br>${esc(c.byName)}</div><div>Received by<br><br>${esc(c.to||"")}</div></div>`)}

/* for the admin: recent closings on Reports → Cash closing, and a line on My day */
function clAdminList(){const L=all("closings").sort((a,b)=>(b.day+b.shift)<(a.day+a.shift)?-1:1).slice(0,20);if(!L.length)return "";
 return `<h2 class="sec">Shift closings by reception</h2>${L.map(c=>`<div class="li"><div class="sp"><b>${esc(clLabel(c))}</b> · ${esc(c.byName)}<div class="s">should be ${inr(c.sys.expected)} · counted ${inr(c.counted)} · ${c.diff?`<span style="color:var(--bad)">${c.diff>0?"extra":"short"} ${inr(Math.abs(c.diff))}</span>`:"matched"}${c.note?" · "+esc(c.note):""}</div></div>${c.st==="checked"?`<span class="tag g" style="flex:none;align-self:center">Checked</span>`:btn("clCheck","Mark checked",c.id)}${btn("clPrint","Slip",c.id)}</div>`).join("")}`}
function clOwnerLine(){const t=today(),y=addD(t,-1),L=[[y,"Night"],[t,"Day"],[t,"Night"]].map(([d,s])=>({d,s,c:clDone(d,s)[0]})).filter(x=>x.c||(x.d===y)||(x.s==="Day"&&new Date().getHours()>=20));
 if(!L.length)return "";const bad=L.some(x=>x.c&&x.c.diff),miss=L.filter(x=>!x.c);
 return `<button class="ol" data-a="nav" data-id="reports"><b>Shift closings</b><div class="s">${L.map(x=>`${x.s==="Day"?"Day":"Night"} ${fd(x.d).slice(0,6)}: ${x.c?(x.c.diff?`<span style="color:var(--bad)">${x.c.diff>0?"extra":"short"} ${inr(Math.abs(x.c.diff))}</span>`:"matched ✓"):"<span style='color:var(--bad)'>not closed</span>"}`).join(" · ")}</div></button>${bad||miss.length?"":""}`}
document.addEventListener("change",e=>{if(e.target.id==="cl_day"){CLST.day=e.target.value||today();render()}else if(e.target.id==="cl_shift"){CLST.shift=e.target.value;render()}});

function expAdd(){const cur=clNowShift();if(clDone(cur.day,cur.shift).length){toast("This shift is already closed.");return}
 form({t:"Expense paid from cash",ok:"Save expense",v:{cat:EXP_CAT[0]},f:[{k:"amt",l:"Amount (₹)",t:"num",req:1},{k:"cat",l:"For",t:"select",o:EXP_CAT},{k:"what",l:"Details",ph:"e.g. 6 teas, courier to Bagalkot lab",w:1},{k:"to",l:"Paid to",ph:"shop / person"}],
 save:async r=>{const a=num(r.amt);if(!(a>0))return "Enter the amount.";if(a>20000)return "That's a large amount for petty cash. Please check, or ask the doctor.";if(r.cat==="Other"&&!(r.what||"").trim())return "Write what it was for.";
  await put("expenses",{date:today(),t:nowT(),amt:a,cat:r.cat,item:(r.what||"").trim(),to:(r.to||"").trim(),by:ME.name||op});toast("Expense of "+inr(a)+" saved")}})}
async function expVoid(id){const e=D.expenses[id];if(!e)return;const cur=clNowShift();if(clDone(cur.day,cur.shift).length&&!isAdmin()){toast("This shift is already closed.");return}
 form({t:"Remove expense",ok:"Remove",v:{},f:[{t:"html",k:"i",w:1,h:`<p>${inr(e.amt)} · ${esc(e.cat)}${e.item?" · "+esc(e.item):""} (${esc(e.t)}, ${esc(e.by||"")})</p>`},{k:"why",l:"Why remove it?",req:1,w:1,ph:"e.g. entered twice"}],
  save:async r=>{if(!(r.why||"").trim())return "Write why.";await mut("expenses",id,d=>{d.void=true;d.voidBy=ME.name||op;d.voidWhy=r.why.trim();d.upd=today()});toast("Expense removed")}})}

/* ---- Purchase invoice PDF reader (plain text, no AI) ----
   Text with positions is read from the PDF (pdf.js), lines are rebuilt, the table header row is found
   by its column names (Product, Batch, Exp, Qty, Free, MRP, Rate/PTR, Disc, GST, Amount), and each line
   under it is split into those columns by position. The result fills the usual purchase form; the
   pharmacist checks it and saves. Pure functions here (tested in node); the upload glue is in invupload.js. */
const INV_COLS=[
 ["name",/^(product|item|description|particular|medicine|drug|name of)/i],
 ["batch",/^(batch|b\.?\s?no|btch|lot)/i],
 ["exp",/^(exp|expiry|ex\.?\s?dt)/i],
 ["qty",/^(qty|quantity|qnty|bill\.?\s?qty|billed|sale\s?qty|pcs)/i],
 ["sch",/^(schd|schedule|drug\s?sch|sch\.?\s?type)/i],
 ["free",/^(free|fr\.?$|f\.?\s?qty|sch|scheme|bonus|offer)/i],
 ["mrp",/^m\.?\s?r\.?\s?p/i],
 ["ptr",/^(p\.?t\.?r|rate|p\.?\s?rate|pur\.?\s?rate|purchase\s?rate|unit\s?rate|net\s?rate|trade|s\.?\s?rate)/i],
 ["pts",/^p\.?t\.?s/i],
 ["disc",/^(disc|dis\.?|d%|cd%?|discount|scm%)/i],
 ["cgst",/^c\.?\s?gst/i],["sgst",/^s\.?\s?gst/i],["igst",/^i\.?\s?gst/i],
 ["gst",/^(gst|tax\s?%|tax$|vat)/i],
 ["amount",/^(amount|amt|value|net\s?amt|net\s?value|total)/i],
 ["hsn",/^hsn/i],["gst",/^%$/],["pack",/^(pack|pkg|packing|unit$|uom)/i],["mfr",/^(mfg|mfr|company|co\.$|make)/i]];
const INV_STOP=/^(sub\s?total|grand\s?total|total|gross|net\s?amount|net\s?payable|taxable|amount\s?in\s?words|rupees|less\s|add\s|round|e\.\s?&\s?o\.?\s?e|declaration|terms)/i;
const invNum=s=>{const m=String(s??"").replace(/,/g,"").match(/-?\d+(\.\d+)?/);return m?parseFloat(m[0]):NaN};
const MON={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
function invExp(s){s=String(s||"").trim();let m;const out=(mm,yy)=>{mm=+mm;yy=+yy;if(yy>=2000)yy-=2000;if(!(mm>=1&&mm<=12&&yy>=0&&yy<100))return "";return String(mm).padStart(2,"0")+"/"+String(yy).padStart(2,"0")};
 if((m=s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/)))return out(m[2],m[3]);
 if((m=s.match(/^(\d{1,2})[\/\-. ]?(\d{2}|\d{4})$/)))return out(m[1],m[2]);
 if((m=s.match(/^(\d{4})[\/\-.](\d{1,2})$/)))return out(m[2],m[1]);
 if((m=s.match(/^([a-z]{3})[a-z]*[\/\-. ']*(\d{2}|\d{4})$/i))&&MON[m[1].toLowerCase()])return out(MON[m[1].toLowerCase()],m[2]);
 return ""}

/* items: [{str,x,y,w}] in PDF units (y grows upwards). Returns lines top to bottom: [{y,toks:[{s,x0,x1}]}] */
function invLines(items){const its=items.filter(i=>String(i.str).trim()!=="").map(i=>({s:String(i.str),x0:i.x,x1:i.x+(i.w||String(i.str).length*4),y:i.y})).sort((a,b)=>b.y-a.y||a.x0-b.x0);
 const L=[];for(const t of its){const l=L.find(l=>Math.abs(l.y-t.y)<=2.5);if(l)l.its.push(t);else L.push({y:t.y,its:[t]})}
 L.sort((a,b)=>b.y-a.y);
 return L.map(l=>{const its=l.its.sort((a,b)=>a.x0-b.x0),toks=[];for(const t of its){const p=toks[toks.length-1];const cw=(t.x1-t.x0)/Math.max(1,t.s.length);
   if(p&&t.x0-p.x1<Math.max(1.2,cw*0.9)){p.s+=(t.x0-p.x1>cw*0.25&&!/\s$/.test(p.s)?" ":"")+t.s;p.x1=t.x1}else toks.push({...t})}
  toks.forEach(t=>t.s=t.s.replace(/\s+/g," ").trim());return {y:l.y,toks:toks.filter(t=>t.s)}})}

function invHeaderOf(line){const cols=[];for(const t of line.toks){const parts=t.s.split(/\s{2,}|\s(?=(?:batch|exp|qty|free|mrp|rate|ptr|pts|disc|gst|cgst|sgst|igst|amount|hsn)\b)/i);
  let x=t.x0;const cw=(t.x1-t.x0)/Math.max(1,t.s.length);for(const p of parts){const c=INV_COLS.find(([,re])=>re.test(p.trim()));const x1=x+p.length*cw;if(c&&!cols.some(k=>k.k===c[0]))cols.push({k:c[0],x0:x,x1});x=x1+cw}}
 return cols}
function invFindHeader(lines){let best=null;lines.forEach((l,i)=>{const cols=invHeaderOf(l);const key=["batch","exp","qty","mrp"].filter(k=>cols.some(c=>c.k===k)).length;
  if(cols.length>=4&&key>=2&&(!best||cols.length>best.cols.length))best={i,cols}});
 if(!best)return null;
 // headings split over 2–3 rows (e.g. QUANTITY above BILLED | DISC., or Mfr./Exp. printed a little lower): merge nearby word-only rows
 const y0=lines[best.i].y;let last=best.i;for(let j=Math.max(0,best.i-2);j<=Math.min(lines.length-1,best.i+3);j++){if(j===best.i)continue;const l=lines[j];if(Math.abs(l.y-y0)>16)continue;
  const nums=l.toks.filter(t=>/\d/.test(t.s)&&!/%/.test(t.s)).length;if(nums>1)continue;const hc=invHeaderOf(l);if(!hc.length)continue;
  // under a QUANTITY heading, "DISC." next to BILLED means free quantity (Marg-style bills)
  const q=hc.find(c=>c.k==="qty"),dc=hc.find(c=>c.k==="disc");if(q&&dc&&dc.x0>q.x0&&dc.x0-q.x1<40&&!hc.some(c=>c.k==="free"))dc.k="free";
  for(const c of hc){if(c.k==="amount"&&best.cols.some(b=>b.k==="amount"))c.k="taxamt";if(!best.cols.some(b=>b.k===c.k))best.cols.push(c)}if(j>last)last=j}
 best.i=last;const gp=best.cols.find(c=>c.k==="gst");if(gp)best.cols=best.cols.filter(c=>!(/^[cis]gst$/.test(c.k)&&Math.abs(c.x0-gp.x0)<40));
 best.cols.sort((a,b)=>a.x0-b.x0);if(!best.cols.some(c=>c.k==="name")){const first=best.cols[0];best.cols.unshift({k:"name",x0:-1e4,x1:first.x0-2})}
 return best}

/* which column a piece of text belongs to: columns run from one heading's left edge to the next one's.
   Numbers are usually right-aligned, so they are placed by their right edge; other text by its left edge. */
function invColFor(t,cols){const isNum=/^[\d.,+\-%]+$/.test(t.s);const pos=isNum?t.x1-2:t.x0+3;let k=cols[0].k;for(const c of cols){if(c.x0<=pos)k=c.k;else break}
 if(!isNum){let best=-1;cols.forEach((c,i)=>{const e=i+1<cols.length?cols[i+1].x0:1e9,ov=Math.min(t.x1,e)-Math.max(t.x0,c.x0);if(ov>best+1){best=ov;k=c.k}})} // text: the column it overlaps most (headings are often centred)
 return k}

/* GSTINs in the text; scanned bills can mix up O/0, I/1, S/5, B/8, Z/2, so positions are corrected and the check digit tested */
const INV_A="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function invGstOk(g){if(!/^\d{2}[A-Z]{5}\d{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/.test(g))return false;let s=0;for(let i=0;i<14;i++){const p=INV_A.indexOf(g[i])*(i%2?2:1);s+=Math.floor(p/36)+p%36}return INV_A[(36-s%36)%36]===g[14]}
function invGstins(txt){const D={O:"0",Q:"0",D:"0",I:"1",L:"1",S:"5",B:"8",Z:"2",G:"6"},Lt={0:"O",1:"I",5:"S",8:"B",2:"Z",6:"G"},out=[];
 for(const m of String(txt).toUpperCase().matchAll(/(?<![A-Z0-9])[0-9OQDILSBZG]{2}[A-Z0-9]{5}[0-9OQDILSBZG]{4}[A-Z0-9][A-Z0-9][Z2][A-Z0-9](?![A-Z0-9])/g)){
  const c=[...m[0]].map((ch,i)=>(i<2||(i>=7&&i<=10))?(D[ch]||ch):(i>=2&&i<=6||i===11)?(Lt[ch]||ch):i===13?"Z":ch).join("");
  if(/^\d{2}[A-Z]{5}\d{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/.test(c)&&!out.some(o=>o.g===c))out.push({g:c,ok:invGstOk(c)})}
 return out}
function invParse(lines,opt={}){const H0=invFindHeader(lines),H=H0||(opt.H?{i:-1,cols:opt.H.cols}:null);const res={rows:[],warn:[],inv:"",date:"",gstins:[],text:lines.map(l=>l.toks.map(t=>t.s).join("  ")).join("\n")};
 const txt=res.text;let m;
 res.gstins=invGstins(txt).map(o=>o.g);
 for(const mm of txt.matchAll(/\b(?:invoice|inv|bill)\s*(?:(?:no|number|#)\.?\s*[:\-]?|[:\-])\s*([A-Z0-9][A-Z0-9\/\-]{2,20})/gi))if(/\d/.test(mm[1])){res.inv=mm[1];break}
 if(!res.inv&&(m=txt.match(/\b(?:invoice|inv|bill)\s+([A-Z]{0,6}[\/\-]?\d[A-Z0-9\/\-]{1,19})/i)))res.inv=m[1];
 if((m=txt.match(/(?:invoice|inv|bill)?\s*date\s*[:\-]?\s*(\d{1,2})[\/\-.](\d{1,2}|[a-z]{3})[\/\-.](\d{2,4})/i))||(m=txt.match(/\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](20\d{2})\b/))){
  let dd=+m[1],mm=isNaN(+m[2])?MON[m[2].toLowerCase()]:+m[2],yy=+m[3];if(yy<100)yy+=2000;if(mm>=1&&mm<=12&&dd>=1&&dd<=31)res.date=`${yy}-${String(mm).padStart(2,"0")}-${String(dd).padStart(2,"0")}`}
 if(!H){res.warn.push("Couldn't find the medicine table (column names such as Batch, Exp, Qty, MRP).");return res}
 const cols=H.cols,rows=[];let lastY=null;
 for(let i=H.i+1;i<lines.length;i++){const l=lines[i];const lineTxt=l.toks.map(t=>t.s).join(" ");if(INV_STOP.test(lineTxt.trim().replace(/^\d+\W*\s*/,""))||/\b(sub\s?total|grand\s?total)\b|\d\s*%\s*=/i.test(lineTxt))break;
  const cell={};for(const t of l.toks){const k=invColFor(t,cols);if(!k)continue;cell[k]=cell[k]?cell[k]+" "+t.s:t.s}
  const q=String(cell.qty||"");const hasQty=/\d/.test(q);
  if(!hasQty){if(rows.length&&cell.name&&lastY!==null&&lastY-l.y<=13&&String(cell.name).length<=40&&Object.keys(cell).every(k=>k==="name"||k==="mfr"||k==="pack"))rows[rows.length-1].name+=" "+cell.name;continue}
  rows.push(cell);lastY=l.y}
 for(const c of rows){const r={};r.name=String(c.name||"").replace(/^\d+[.)]?\s+/,"").replace(/\s+/g," ").trim();r.batch=(String(c.batch||"").split(/\s+/)[0]||"").replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g,"");if(!/[A-Za-z0-9]{2}/.test(r.batch))r.batch="";
  r.exp=invExp(c.exp);let qs=String(c.qty||"");let fm=qs.match(/^\s*([\d.]+)\s*\+\s*([\d.]+)/);r.qty=fm?+fm[1]:invNum(qs);r.free=fm?+fm[2]:(isNaN(invNum(c.free))?0:invNum(c.free));
  {const sv=v=>{const t=String(v||"").trim().toUpperCase().replace(/[^A-Z0-9]/g,"");return /^(H1|H|X|G|NRX)$/.test(t)?t:""};r.sch=sv(c.sch);if(!r.sch&&sv(c.free)){r.sch=sv(c.free);r.free=0}} // drug schedule printed on the invoice ("Sch" can also mean free goods: decided by the value)
  r.mrp=invNum(c.mrp);r.rate=invNum(c.ptr);if(isNaN(r.rate))r.rate=invNum(c.pts);r.disc=invNum(c.disc);if(isNaN(r.disc)||r.disc>100)r.disc=0;
  let g=NaN;if(c.cgst||c.sgst){const a=invNum(c.cgst),b=invNum(c.sgst);if(!isNaN(a)&&a<=14)g=a+(isNaN(b)?a:b)}if(isNaN(g)&&c.igst){const a=invNum(c.igst);if(a<=28)g=a}
  if(isNaN(g)&&c.gst){const s=String(c.gst),p=s.match(/(\d+(\.\d+)?)\s*\+\s*(\d+(\.\d+)?)/);g=p?+p[1]+ +p[3]:invNum(s);if(g>28)g=NaN}
  const amt=invNum(c.amount);if(isNaN(r.rate)&&!isNaN(amt)&&r.qty>0)r.rate=Math.round(amt/r.qty/(1-(r.disc||0)/100)*100)/100;
  r.gst=isNaN(g)?(opt.gst??5):[0,5,12,18,28].reduce((a,b)=>Math.abs(b-g)<Math.abs(a-g)?b:a,0);
  if(!r.name||!(r.qty>0))continue;
  if(!(r.mrp>0)&&!(r.rate>0)&&!r.batch){res.warn.push(`Left out "${r.name}": no price or batch (looks like a free item or a charge).`);continue}
  const miss=[!r.batch&&"batch",!r.exp&&"expiry",!(r.mrp>0)&&"MRP",isNaN(r.rate)&&"rate"].filter(Boolean);if(miss.length)res.warn.push(`${r.name}: check ${miss.join(", ")}`);
  if(isNaN(r.mrp))r.mrp="";if(isNaN(r.rate))r.rate="";
  res.rows.push(r)}
 if(!res.rows.length&&H0)res.warn.push("The table was found but no medicine lines could be read.");
 res.H=H;return res}

/* match a name on the invoice to a medicine already in stock (so stock adds up instead of a new item) */
const invNorm=s=>String(s||"").toLowerCase().replace(/\b(tab|tabs|tablet|tablets|cap|caps|capsule|syp|syrup|susp|suspension|inj|injection|drops?|oint|ointment|cream|gel)\b/g," ").replace(/[^a-z0-9]/g,"");
function invMatch(name,names){const n=invNorm(name);if(!n)return null;const ex=names.find(x=>x.toLowerCase()===String(name).toLowerCase());if(ex)return ex;
 const hit=names.filter(x=>invNorm(x)===n);return hit.length===1?hit[0]:null}

/* Seller (distributor) details from the top of the invoice: name, GSTIN, drug licence, phone, address, email */
const INV_GSTRE=/\b\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b/g;
const INV_BUY=/^(?:bill(?:ed)?\s*to|buyer|party(?:\s*name)?|customer|consignee|ship(?:ped)?\s*to|sold\s*to|deliver(?:y|ed)?\s*to|to\b|purchaser|recipient|details\s*of\s*(?:receiver|buyer|recipient))/i;
const INV_TITLE=/^(?:\(?\s*(?:tax|gst|retail|sales|credit|cash|debit)?\s*(?:invoice|memo|bill)\b|original|duplicate|triplicate|for\s*(?:recipient|buyer|transporter)|copy\b|bill\s*of\s*supply|e-?way|irn\b|ack|page\s*\d)/i;
const INV_LABEL=/\b(?:gst(?:in|\s*no)?|d\.?\s*l\.?(?:\s*no)?|drug\s*lic|lic(?:en[cs]e)?\s*no|ph(?:one)?|mob(?:ile)?|tel|cell|contact|e-?mail|invoice|inv\s*no|bill\s*no|date|pan|fssai|state\s*code|cin|irn|due|page|place\s*of\s*supply|salesman|route|order)\b\s*[.:\-#]?/i;
function invSeller(lines,opt={}){const own=(opt.own||[]).filter(Boolean).map(g=>String(g).toUpperCase().replace(/\s/g,""));
 const hi=(invFindHeader(lines)||{i:Math.min(lines.length,30)}).i;const R=lines.slice(0,Math.max(0,hi));if(!R.length)return {};
 const ownTok=t=>/teggi/i.test(t.s)||own.some(g=>t.s.toUpperCase().replace(/\s/g,"").includes(g));
 let anc=null,ai=-1;R.forEach((l,i)=>{if(anc)return;const t=l.toks.find(t=>INV_BUY.test(t.s.trim())||/teggi/i.test(t.s));if(t){anc=t;ai=i}});
 const maxX=Math.max(...R.flatMap(l=>l.toks.map(t=>t.x1)));let S;
 if(anc&&anc.x0>maxX*0.35)S=R.map(l=>l.toks.filter(t=>t.x1<anc.x0-4));      // buyer box on the right: seller is the left side
 else if(anc)S=R.slice(0,ai).map(l=>l.toks);                                    // buyer box below: seller is everything above it
 else S=R.map(l=>l.toks);
 const SL=S.map(ts=>ts.filter(t=>!ownTok(t)).map(t=>t.s.trim()).join("  ").trim()).filter(Boolean);
 const all=R.map(l=>l.toks.map(t=>t.s).join("  ")),out={};
 const g1=invGstins(SL.join("\n")).find(o=>!own.includes(o.g))||invGstins(all.filter(x=>!/teggi/i.test(x)).join("\n")).find(o=>!own.includes(o.g));
 out.gstin=g1?g1.g:"";out.gstOk=g1?g1.ok:true;
 const cut=v=>v.split(/\s{2,}(?=[A-Za-z])|\b(?:gst(?:in)?|ph(?:one)?|mob(?:ile)?|tel|e-?mail|fssai|pan|state|cin)\b\s*[.:\-]/i)[0].replace(/^[\s:;.,\-#]+|[\s,;:.\-]+$/g,"");
 const dls=[];SL.forEach((x,i)=>{const m=x.match(/(?:\bd\.?\s*l\.?|\bdrug\s*lic(?:en[cs]e)?|\blic(?:en[cs]e)?)\s*(?:no\.?s?|number|#)?\s*[:.\-]?\s*(.*)/i);
  if(m&&/\d/.test(m[1])){dls.push(cut(m[1]));const nx=SL[i+1]||"";if(/^\s*(?:2[01]\s*-?\s*[bcd]\b|form\s*2)/i.test(nx))dls.push(cut(nx))}});
 if(!dls.length)SL.forEach(x=>{(x.match(/\b(?:20|21)\s*-?\s*[BCD]\s*[:\-]?\s*[A-Z0-9][A-Z0-9\/\-]{3,}/gi)||[]).forEach(v=>dls.push(v.trim()))});
 out.dl=[...new Set(dls.filter(Boolean))].join(", ").slice(0,120);
 const ph=SL.join("\n").match(/\b(?:ph(?:one)?|mob(?:ile)?|tel|cell|contact|whatsapp)\b\.?\s*(?:no\.?)?\s*[:.\-]?\s*(\+?\d[\d\s\-,\/]{8,})/i);
 const digs=v=>{const d=(v||"").replace(/[^\d,\/]/g,"").split(/[,\/]/).filter(x=>x.length>=10);const c=d.map(x=>x.replace(/^(?:91|0)(?=\d{10}$)/,""));return d.find(x=>/^[6-9]\d{9}$/.test(x))||c.find(x=>/^[6-9]\d{9}$/.test(x))||c[0]||""};
 out.phone=digs(ph&&ph[1])||((SL.join(" ").match(/(?<!\d)[6-9]\d{9}(?!\d)/)||[])[0])||"";
 out.email=((SL.join(" ").match(/[\w.+-]+@[\w-]+\.[\w.]+/)||[])[0])||"";
 let ni=-1;for(let i=0;i<SL.length;i++){const x=SL[i].split(/\s{2,}/)[0].replace(/^m\s*\/\s*s\.?\s*/i,"").trim();
  if(x.replace(/[^a-z]/gi,"").length>=3&&!INV_TITLE.test(x)&&!INV_LABEL.test(x)&&!/^\d/.test(x)){out.name=x.replace(/\s+/g," ");ni=i;break}}
 // big fancy titles often OCR badly: fall back to the signature line "For XYZ PVT. LTD." near the bottom
 const bad=n=>!n||/[=_~"|\\{}<>^*]/.test(n)||n.replace(/[^A-Za-z]/g,"").length<4||n.replace(/[A-Za-z .&,'()\-]/g,"").length>n.length*0.15;
 if(opt.all){const nz=v=>String(v||"").toLowerCase().replace(/[^a-z0-9]/g,"");for(const l of opt.all){const x=l.toks.map(t=>t.s).join(" ").trim(),m=x.match(/(?:^|\s)for\s+(?:m\s*\/\s*s\.?\s*)?([A-Z][A-Za-z0-9&.,'() \-]{3,60}?)\s*[.:]?$/i);
  if(m&&!/teggi/i.test(m[1])&&!bad(m[1])&&/[A-Z]{3}/.test(m[1])){const sig=m[1].replace(/\s+/g," ").trim();if(bad(out.name)||(nz(sig).length>nz(out.name).length&&nz(out.name).length>=4&&nz(sig).includes(nz(out.name))))out.name=sig;break}}}
 const ad=[];if(ni>=0)for(let i=ni+1;i<SL.length&&ad.length<3;i++){let x=SL[i];const lm=x.search(INV_LABEL);if(lm===0){if(ad.length)break;continue}
  if(lm>0)x=x.slice(0,lm);x=x.replace(/\s{2,}/g," ").replace(/[\s,;:\-]+$/,"").trim();if(x&&!INV_TITLE.test(x)&&/[a-z]{3}/i.test(x)&&!/certified|\biso\b|web\s*site|www\.|compan[a-z]*\)/i.test(x)&&x.replace(/[A-Za-z0-9 ,.\-\/#()&:']/g,"").length===0&&!/^\(/.test(x))ad.push(x);if(lm>0)break}
 out.addr=ad.join(", ");return out}
if(typeof module!=="undefined")module.exports={invLines,invParse,invExp,invMatch,invFindHeader,invSeller,invGstins,invGstOk};

/* ---- Upload a distributor's PDF invoice → purchase form filled in (pharmacist checks and saves) ---- */
let PDFJS=null;
async function invPdfLib(){if(PDFJS)return PDFJS;await new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";s.onload=ok;s.onerror=()=>no(new Error("pdf reader"));document.head.appendChild(s)});
 PDFJS=window.pdfjsLib;PDFJS.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";return PDFJS}
/* Scanned / picture PDFs (e.g. Marg bills printed through "Microsoft Print to PDF"): read the page image with OCR (tesseract.js, runs on this computer, no AI service) */
let TESS=null;
async function invOcrLib(){if(TESS)return TESS;await new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";s.onload=ok;s.onerror=()=>no(new Error("ocr"));document.head.appendChild(s)});TESS=window.Tesseract;return TESS}
async function invOcrPages(doc){const T=await invOcrLib(),w=await T.createWorker("eng",1);await w.setParameters({tessedit_pageseg_mode:"4",preserve_interword_spaces:"1"});const out=[];
 try{for(let p=1;p<=Math.min(doc.numPages,6);p++){toast(`Reading scanned page ${p} of ${Math.min(doc.numPages,6)}… (about 10 seconds a page)`);
  const pg=await doc.getPage(p),sc=300/72,vp=pg.getViewport({scale:sc}),cv=document.createElement("canvas");cv.width=Math.ceil(vp.width);cv.height=Math.ceil(vp.height);
  const cx=cv.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,cv.width,cv.height);await pg.render({canvasContext:cx,viewport:vp}).promise;invClean(cx,cv.width,cv.height);
  const {data}=await w.recognize(cv);const H=cv.height;
  out.push(invLines((data.words||[]).filter(x=>!/^[|\[\]{}_]+$/.test(x.text)).map(x=>({str:x.text.replace(/^[|\[\]]+|[|\[\]]+$/g,""),x:x.bbox.x0/sc,y:(H-(x.bbox.y0+x.bbox.y1)/2)/sc,w:(x.bbox.x1-x.bbox.x0)/sc})).filter(x=>x.str)))}}
 finally{await w.terminate()}return out}
/* black & white, and wipe table grid lines (long straight runs) and coloured header backgrounds: OCR reads boxed bills much better */
function invClean(cx,W,H){const im=cx.getImageData(0,0,W,H),p=im.data,n=W*H,d=new Uint8Array(n),rm=new Uint8Array(n);
 for(let i=0;i<n;i++){const j=i*4;d[i]=(p[j]*299+p[j+1]*587+p[j+2]*114)/1000<160?1:0}
 for(let x=0;x<W;x++){let y=0;while(y<H){if(d[y*W+x]){const s=y;while(y<H&&d[y*W+x])y++;if(y-s>=50)for(let k=s;k<y;k++)rm[k*W+x]=1}else y++}}
 for(let y=0;y<H;y++){const o=y*W;let x=0;while(x<W){if(d[o+x]){const s=x;while(x<W&&d[o+x])x++;if(x-s>=120)for(let k=s;k<x;k++)rm[o+k]=1}else x++}}
 for(let i=0;i<n;i++){const v=d[i]&&!rm[i]?0:255,j=i*4;p[j]=p[j+1]=p[j+2]=v;p[j+3]=255}cx.putImageData(im,0,0)}
/* known distributor on this bill: by GSTIN, else by its name near the top */
function invDistOf(head,pages){const ds=all("dists");for(const g of head.gstins||[]){const d=ds.find(d=>d.gstin&&String(d.gstin).toUpperCase().replace(/\s/g,"")===g);if(d)return d.id}
 const top=(pages[0]||[]).slice(0,12).map(l=>l.toks.map(t=>t.s).join(" ")).join(" ").toLowerCase();return (ds.find(d=>d.name&&top.includes(d.name.toLowerCase()))||{}).id||""}
function purPdf(){const i=document.createElement("input");i.type="file";i.accept="application/pdf,.pdf";i.onchange=()=>{if(i.files[0])invRead(i.files[0])};i.click()}
async function invRead(file){if(file.size>15e6){toast("That file is too big for an invoice (over 15 MB).");return}
 toast("Reading "+file.name+"…");let res,pages=[],doc,ocr=false;
 try{const lib=await invPdfLib();doc=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;
  for(let p=1;p<=Math.min(doc.numPages,20);p++){const pg=await doc.getPage(p);const tc=await pg.getTextContent();pages.push(invLines(tc.items.map(x=>({str:x.str,x:x.transform[4],y:x.transform[5],w:x.width}))))}}
 catch(e){toast("Couldn't open this PDF. Enter the invoice by hand.");return}
 const parseAll=P=>{let H=null,rows=[],warn=[],head=null;for(const L of P){const r=invParse(L,{gst:S.phGst??5,H});if(!head)head=r;if(r.H)H=r.H;rows.push(...r.rows);warn.push(...r.warn.filter(w=>!/couldn't find the medicine table|no medicine lines could be read/i.test(w)))}return {rows,warn,head}};
 let {rows,warn,head}=parseAll(pages);const chars=pages.flat().reduce((n,l)=>n+l.toks.reduce((m,t)=>m+t.s.length,0),0);
 if(!rows.length&&chars<120){ocr=true;try{const op=await invOcrPages(doc),r2=parseAll(op);pages=op;({rows,warn,head}=r2)}catch(e){toast("Couldn't read this scanned PDF (no internet, or the reader didn't load).")}}
 if(!rows.length){toast(ocr?"This is a scanned bill and the medicine table couldn't be read. Enter it by hand, and send the PDF to Claude.":"Couldn't find the medicines in this PDF. Enter it by hand, and send the PDF to Claude to add this layout.");
  const pre0={inv:head.inv||"",idate:head.date||today(),items:[],note:`<div class="card" style="margin:0 0 8px"><div class="bmsg y">The medicines on <b>${esc(file.name)}</b> couldn't be read${ocr?" (it's a scanned picture)":""}. The distributor, invoice number and date were filled from the bill where found; type the medicine lines by hand and check the rest.</div></div>`};
  const d0=invDistOf(head,pages);if(d0)return purForm(d0,pre0);
  const sel=invSeller(pages[0]||[],{own:[S.phGstin,S.gstin],all:pages.flat()});if(sel.name||sel.gstin)return invDistForm(sel,pre0);purForm("",pre0);return}
 let dist=invDistOf(head,pages);
 const names=[...new Set([...all("stock").map(s=>s.name),...(S.meds||[]).map(m=>[m.type,m.brand,m.strength].filter(Boolean).join(" "))])],fresh=[];
 INVSCH={};for(const r of rows){const v={H:"H",H1:"H1",X:"X",NRX:"NRx (OTC not allowed)"}[r.sch||""];if(v)INVSCH[(invMatch(r.name,names)||r.name).trim().toLowerCase()]=v}
 const items=rows.map(r=>{const m=invMatch(r.name,names);if(!m)fresh.push(r.name);return {name:m||r.name,batch:r.batch,exp:r.exp,qty:r.qty,free:r.free||"",rate:r.rate,disc:r.disc||"",gst:String(r.gst),mrp:r.mrp}});
 const note=`<div class="card" style="margin:0 0 8px"><b>Read from ${esc(file.name)}: ${items.length} line${items.length>1?"s":""}.</b> Check every line against the invoice before saving: batch, expiry, quantity, free, rate and MRP.
  ${ocr?`<div class="bmsg y" style="margin-top:6px">This PDF is a picture (scanned/printed as image), so it was read letter by letter. Look extra carefully at <b>batch numbers</b> (0/O, 1/I, 5/S, 8/B mix-ups).</div>`:""}
  ${dist?"":`<div class="bmsg y" style="margin-top:6px">Distributor not recognised${(head.gstins||[]).length?" (GSTIN on the invoice: "+esc(head.gstins.join(", "))+")":""}. Choose it below, or add it first in the Distributors tab and save its GSTIN, so next time it's picked by itself.</div>`}
  ${fresh.length?`<div class="s" style="margin-top:6px">New medicines (not yet in stock): ${fresh.map(esc).join(", ")}. If one is a medicine you already have under another name, change it to that name so the stock adds up.</div>`:""}
  ${warn.length?`<div class="bmsg y" style="margin-top:6px">${warn.slice(0,8).map(esc).join("<br>")}</div>`:""}</div>`;
 const pre={inv:head.inv||"",idate:head.date||today(),items,note};
 if(!dist){const sel=invSeller(pages[0],{own:[S.phGstin,S.gstin],all:pages.flat()});if(sel.name||sel.gstin)return invDistForm(sel,pre)}
 purForm(dist,pre)}
/* New distributor filled from the invoice; after saving, the purchase form opens with that distributor */
function invDistForm(sel,pre){const ds=all("dists").sort((a,b)=>a.name.localeCompare(b.name));
 pre={...pre,note:(pre.note||"").replace(/<div class="bmsg y" style="margin-top:6px">Distributor not recognised[\s\S]*?<\/div>/,"")};
 const dn=x=>String(x||"").toLowerCase().replace(/m\s*\/\s*s\.?|[^a-z0-9]/g,""),near=sel.name?ds.find(d=>dn(d.name)===dn(sel.name)):null;
 form({t:"New distributor (read from the invoice)",ok:"Save and continue",v:{name:sel.name||"",gstin:sel.gstin||"",dl:sel.dl||"",phone:sel.phone||"",addr:sel.addr||"",days:30},
  f:[{t:"html",k:"dnote",w:1,h:`<div class="s">This distributor isn't in your list yet. These details were read from the invoice: check them, correct anything wrong, then save. Next time their invoices will be recognised by the GSTIN.</div>${sel.gstin&&sel.gstOk===false?`<div class="bmsg y" style="margin-top:6px">The GSTIN may be misread (its check digit doesn't match). Compare it with the bill.</div>`:""}${near?`<div class="bmsg y" style="margin-top:6px">You already have <b>${esc(near.name)}</b>. If it's the same one, use the button below instead.</div>`:""}${ds.length?`<div style="margin-top:6px"><button type="button" class="btn" data-f="old">Already in my list: choose it</button></div>`:""}`},
   {k:"name",l:"Name",req:1,w:1},{k:"gstin",l:"GSTIN"},{k:"dl",l:"Drug licence no."},{k:"phone",l:"Phone",t:"tel"},{k:"rep",l:"Salesman / contact"},{k:"addr",l:"Address",w:1},{k:"days",l:"Credit days",t:"num",hint:"Days allowed to pay this distributor's bills"}],
  act:(f,r,d,shut)=>{if(f==="old"){shut();purForm("",pre)}},
  save:async r=>{const g=String(r.gstin||"").toUpperCase().replace(/\s/g,"");if(g&&!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g))return "The GSTIN doesn't look right (15 characters, like 29ABCDE1234F1Z5). Correct it or leave it empty.";
   const same=all("dists").find(x=>x.name.trim().toLowerCase()===r.name.trim().toLowerCase()||(g&&String(x.gstin||"").toUpperCase().replace(/\s/g,"")===g));
   let id;if(same){id=same.id;if(g&&!same.gstin)await mut("dists",id,d=>{d.gstin=g})}else{id=await put("dists",{...r,name:r.name.trim(),gstin:g,days:num(r.days)});toast("Distributor saved")}
   setTimeout(()=>purForm(id,pre),0)}})}

/* ---- Distributors: statement (filled from invoices, payments and returns), payment due dates and
   overdue alerts, and near-expiry stock grouped by the distributor it came from, ready to return. ---- */
const DIST_RET_DAYS=90;
const distDays=d=>num(d&&d.days)||num(S.phCreditDays)||30;
function distDueOn(x){const d=D.dists[x.dist];return addD(x.idate||x.date,distDays(d))}
/* unpaid invoices with their due dates; returns not yet set against an invoice reduce the total */
function distPayables(){const t=today(),out=[];for(const x of all("purchases"))if(!x.void&&x.kind==="pur"&&num(x.due)>0.5){const due=distDueOn(x);out.push({x,dist:x.dist,due,amt:num(x.due),late:diff(due,t),over:due<t,soon:due>=t&&due<=addD(t,7)})}
 return out.sort((a,b)=>a.due<b.due?-1:1)}
function distOverSum(){const P0=distPayables();const o=P0.filter(p=>p.over),s=P0.filter(p=>p.soon);
 return {over:r2(o.reduce((a,p)=>a+p.amt,0)),overN:new Set(o.map(p=>p.dist)).size,soon:r2(s.reduce((a,p)=>a+p.amt,0)),soonN:new Set(s.map(p=>p.dist)).size,list:P0}}

/* statement rows for one distributor (same rules as the ledger: a return is a credit; credit notes set against invoices are not counted twice) */
function distEntries(id){const E=[];for(const x of purOf(id)){if(x.kind==="pur")E.push({d:x.idate||x.date,kind:"inv",txt:"Invoice "+x.inv,cr:num(x.net),dr:0,ref:x});
  if(x.kind==="ret")E.push({d:x.date,kind:"ret",txt:"Goods returned"+(x.why?" ("+x.why+")":"")+(x.cn?" · CN "+x.cn:""),dr:num(x.amt),cr:0,ref:x});
  for(const p of x.pays||[])if(p.mode!=="Credit note")E.push({d:p.date,kind:"pay",txt:"Paid by "+p.mode+(p.ref?" · "+p.ref:"")+(x.kind==="pur"?" (inv "+x.inv+")":""),dr:num(p.amt),cr:0})}
 return E.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.kind==="inv"?-1:1))}
let DST={id:"",from:"",to:""};
function distStmtRange(){const t=today(),fy=(+t.slice(5,7)>=4?t.slice(0,4):String(+t.slice(0,4)-1))+"-04-01";return [DST.from||fy,DST.to||t]}
function distStmtData(id){const [f,to]=distStmtRange(),E=distEntries(id);let open=0;const rows=[];let bal=0,inv=0,pay=0,ret=0;
 for(const e of E){if(e.d<f){open+=e.cr-e.dr;continue}if(e.d>to)continue;rows.push(e)}
 bal=open;const R=rows.map(e=>{bal+=e.cr-e.dr;if(e.kind==="inv")inv+=e.cr;else if(e.kind==="pay")pay+=e.dr;else ret+=e.dr;return {...e,bal:r2(bal)}});
 return {f,to,open:r2(open),rows:R,inv:r2(inv),pay:r2(pay),ret:r2(ret),close:r2(bal)}}
function distStmtView(){const d=D.dists[DST.id];if(!d)return `<p>Distributor not found.</p>${btn("phTab","Back","Distributors")}`;const s=distStmtData(d.id),unpaid=distPayables().filter(p=>p.dist===d.id);
 return `<div class="row top"><h1 class="sp">Statement · ${esc(d.name)}</h1>${btn("phTabGo","← Distributors","Distributors")}${btn("dstPrint","Print / PDF",d.id)}${btn("dstWa","Send on WhatsApp",d.id,"p")}</div>
 <div class="ipfs"><label class="f ipf">From<input type="date" id="dst_from" value="${esc(s.f)}"></label><label class="f ipf">To<input type="date" id="dst_to" value="${esc(s.to)}"></label></div>
 <div class="kp"><div><b>${inr(s.open)}</b><span>opening balance</span></div><div><b>${inr(s.inv)}</b><span>invoices</span></div><div><b>${inr(s.pay)}</b><span>paid</span></div><div><b>${inr(s.ret)}</b><span>returns</span></div><div class="${s.close>0?"r":"g"}"><b>${inr(s.close)}</b><span>${s.close>=0?"we owe":"their credit"}</span></div></div>
 ${unpaid.length?`<h2 class="sec">Unpaid invoices</h2>${tbl(["Invoice","Date","Due by","Amount due",""],unpaid.map(p=>`<tr><td>${esc(p.x.inv)}</td><td>${esc(fd(p.x.idate||p.x.date))}</td><td>${esc(fd(p.due))}</td><td>${inr(p.amt)}</td><td>${p.over?`<span class="tag r">${p.late} days late</span>`:p.soon?`<span class="tag y">due soon</span>`:""}</td></tr>`))}`:""}
 <h2 class="sec">Every entry</h2>${tbl(["Date","Particulars","Paid / returned","Invoice","Balance"],[`<tr><td>${esc(fd(s.f))}</td><td><b>Opening balance</b></td><td></td><td></td><td>${inr(s.open)}</td></tr>`,...s.rows.map(e=>`<tr><td>${esc(fd(e.d))}</td><td>${esc(e.txt)}</td><td>${e.dr?inr(r2(e.dr)):""}</td><td>${e.cr?inr(r2(e.cr)):""}</td><td>${inr(e.bal)}</td></tr>`),`<tr><td>${esc(fd(s.to))}</td><td><b>Closing balance</b></td><td></td><td></td><td><b>${inr(s.close)}</b></td></tr>`])}
 <p class="s">Filled from the purchase invoices, payments and returns entered in the HMS. Balance = what we owe ${esc(d.name)}.</p>`}
function distStmtPrint(id){const d=D.dists[id],s=distStmtData(id);
 printHtml("Statement "+d.name,`<div class="hd"><b>${esc(S.phName||"Teggi Hospital Pharmacy")} · Statement of account</b><div>${esc(d.name)}${d.gstin?" · GSTIN "+esc(d.gstin):""} · ${esc(fd(s.f))} to ${esc(fd(s.to))}</div></div>
 <table><tr><th>Date</th><th>Particulars</th><th style="text-align:right">Paid / returned</th><th style="text-align:right">Invoice</th><th style="text-align:right">Balance</th></tr>
 <tr><td>${esc(fd(s.f))}</td><td>Opening balance</td><td></td><td></td><td style="text-align:right">${inr(s.open)}</td></tr>
 ${s.rows.map(e=>`<tr><td>${esc(fd(e.d))}</td><td>${esc(e.txt)}</td><td style="text-align:right">${e.dr?inr(r2(e.dr)):""}</td><td style="text-align:right">${e.cr?inr(r2(e.cr)):""}</td><td style="text-align:right">${inr(e.bal)}</td></tr>`).join("")}
 <tr><td>${esc(fd(s.to))}</td><td><b>Closing balance (we owe)</b></td><td></td><td></td><td style="text-align:right"><b>${inr(s.close)}</b></td></tr></table>
 <p>Invoices ${inr(s.inv)} · Paid ${inr(s.pay)} · Returns ${inr(s.ret)}</p><p class="s">Printed ${esc(nowS())} by ${esc(ME.name||op)}. Please tell us of any difference.</p>`)}
function distStmtWa(id){const d=D.dists[id],s=distStmtData(id),un=distPayables().filter(p=>p.dist===id);const ph=waNum(d.phone);
 if(!ph||ph.length<12){toast("Add the distributor's phone number first (Edit).");return}
 const txt=`${S.phName||"Teggi Hospital Pharmacy"}: statement with ${d.name}, ${fd(s.f)} to ${fd(s.to)}\nOpening balance ${inr(s.open)}\nInvoices ${inr(s.inv)}\nPaid ${inr(s.pay)}\nReturns ${inr(s.ret)}\nBalance we owe ${inr(s.close)}`+(un.length?`\n\nUnpaid invoices:\n`+un.slice(0,25).map(p=>`${p.x.inv} (${fd(p.x.idate||p.x.date)}) ${inr(p.amt)}`).join("\n"):"")+`\n\nPlease check with your records and tell us of any difference.`;
 window.open("https://wa.me/"+ph+"?text="+encodeURIComponent(txt),"_blank","noopener")}

/* near-expiry and expired stock, grouped by the distributor it came from */
function distExpGroups(){const G=new Map();for(const s of all("stock")){if(!(num(s.qty)>0))continue;const e=exp(s);if(e===null||e>DIST_RET_DAYS)continue;
  let id=s.dist&&D.dists[s.dist]?s.dist:(all("dists").find(d=>d.name===s.sup)||{}).id||"";const g=G.get(id)||{id,items:[],val:0};g.items.push(s);g.val=r2(g.val+num(s.qty)*num(s.cost));G.set(id,g)}
 return [...G.values()].map(g=>({...g,items:g.items.sort((a,b)=>exp(a)-exp(b))})).sort((a,b)=>b.val-a.val)}
function distRetExp(id){const d=D.dists[id];if(!d)return;const g=distExpGroups().find(x=>x.id===id);if(!g){toast("Nothing near expiry from "+d.name+".");return}
 retDist(d,{items:g.items.map(s=>({s:stLab(s),qty:num(s.qty)})),why:g.items.some(s=>exp(s)<0)?"Expired":"Near expiry"})}

/* the extra parts of the Distributors tab */
function distTop(){const o=distOverSum(),G=distExpGroups(),nm=id=>(D.dists[id]||{}).name||"Supplier not recorded";
 const due=o.list.filter(p=>p.over||p.soon);
 return `${due.length?`<div class="card ${o.over?"warn":""}"><h3>Payments due · ${o.over?`<span style="color:var(--bad)">${inr(o.over)} overdue</span>`:""}${o.over&&o.soon?" · ":""}${o.soon?`${inr(o.soon)} due this week`:""}</h3>
  ${due.slice(0,12).map(p=>`<div class="li"><div class="sp"><b>${esc(nm(p.dist))}</b> · invoice ${esc(p.x.inv)} · ${inr(p.amt)}<div class="s">${p.over?`<span style="color:var(--bad)">due ${esc(fd(p.due))}, ${p.late} days late</span>`:"due "+esc(fd(p.due))}</div></div>${btn("payD","Pay",p.dist,"p")}</div>`).join("")}${due.length>12?`<p class="s">and ${due.length-12} more</p>`:""}</div>`:""}
 ${G.length?`<div class="card"><h3>Near-expiry stock to return (within ${DIST_RET_DAYS} days or expired)</h3>
  ${G.map(g=>`<div class="li"><div class="sp"><b>${esc(nm(g.id))}</b> · ${g.items.length} batch${g.items.length>1?"es":""} · ${inr(g.val)} at cost<div class="s">${g.items.slice(0,5).map(s=>esc(s.name)+" ("+(exp(s)<0?"expired":exp(s)+" d")+", "+num(s.qty)+")").join(", ")}${g.items.length>5?"…":""}</div></div>${g.id?btn("retExp","Make return list",g.id):""}</div>`).join("")}</div>`:""}`}
function distRowExtra(d){const o=distPayables().filter(p=>p.dist===d.id&&p.over);const amt=r2(o.reduce((a,p)=>a+p.amt,0));return amt?`<span class="tag r">${inr(amt)} overdue</span> `:""}
document.addEventListener("change",e=>{if(e.target.id==="dst_from"){DST.from=e.target.value;render()}else if(e.target.id==="dst_to"){DST.to=e.target.value;render()}});

/* Distributor → "Invoices": the invoices already saved for this distributor (from PDF or typed), newest first; open any to see its lines */
function distInvList(id){const d=D.dists[id];if(!d)return;const L=purOf(id).filter(x=>x.kind!=="ret").sort((a,b)=>String(b.idate||b.date).localeCompare(String(a.idate||a.date)));
 const tot=L.reduce((s,x)=>s+num(x.net),0),due=L.reduce((s,x)=>s+num(x.due),0);
 form({t:"Invoices · "+d.name,cls:"wide",f:[{t:"html",k:"il",w:1,h:`<div class="row" style="margin:0 0 8px">${btn("purPdf","Upload invoice PDF","","o")}${btn("purNewD","Type a new invoice",id)}</div>
  ${L.length?`<div class="s" style="margin-bottom:6px">${L.length} invoice${L.length>1?"s":""} · total ${inr(tot)} · ${due>0?`<b style="color:var(--bad)">${inr(due)} due</b>`:"all paid"}</div>
  <table class="vt"><tr><th>Invoice no.</th><th>Date</th><th>Medicines</th><th>Total</th><th>Due</th><th></th></tr>${L.map(x=>`<tr><td><b>${esc(x.inv||"—")}</b>${x.kind==="challan"?' <span class="tag y">challan</span>':""}</td><td>${esc(fd(x.idate||x.date))}</td><td>${(x.items||[]).length} line${(x.items||[]).length===1?"":"s"}</td><td>${inr(x.net)}</td><td>${num(x.due)>0?`<span class="tag r">${inr(x.due)}</span>`:'<span class="tag">Paid</span>'}</td><td>${btn("purV","View",x.id)}</td></tr>`).join("")}</table>`
  :`<div class="s">No invoices saved for this distributor yet. Upload the invoice PDF or type it in.</div>`}`}]})}

/* ---- Quarterly / monthly GST file for the CA (one Excel workbook) ----
   Sheets: GSTR-3B summary, B2C by rate, HSN summary, Documents issued, Purchase register (ITC, IGST vs CGST+SGST by the
   distributor's state), Returns to distributors, Sales bills. Figures are worked out the same way as the GST returns screen.
   For the accountant to check before filing. Excel is written in the browser with SheetJS. */
let XLSXL=null;
async function gstXlsxLib(){if(XLSXL)return XLSXL;await new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";s.onload=ok;s.onerror=()=>no(new Error("xlsx"));document.head.appendChild(s)});XLSXL=window.XLSX;return XLSXL}
const GSTQ=[["04","06","Apr–Jun"],["07","09","Jul–Sep"],["10","12","Oct–Dec"],["01","03","Jan–Mar"]];
function gstPeriods(){const out=[],t=today(),y0=+t.slice(0,4),last=(y,m)=>String(new Date(y,+m,0).getDate()).padStart(2,"0");
 for(let y=y0;y>=y0-2;y--)for(const [a,b,n] of [...GSTQ].reverse()){const f=`${y}-${a}-01`,to=`${y}-${b}-${last(y,b)}`;if(f>t)continue;const fy=+a>=4?`${y}-${String(y+1).slice(2)}`:`${y-1}-${String(y).slice(2)}`;out.push([f+"|"+to,`Quarter ${n} ${y} (FY ${fy})${to>=t?" · running":""}`])}
 out.sort((a,b)=>b[0].localeCompare(a[0]));const q=out.slice(0,8);const mo=[];for(let i=0;i<12;i++){const d=new Date(y0,+t.slice(5,7)-1-i,1),y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,"0");mo.push([`${y}-${m}-01|${y}-${m}-${last(y,m)}`,"Month "+d.toLocaleString("en-IN",{month:"long"})+" "+y])}
 return [...q,...mo]}
function gstPackForm(){const P0=gstPeriods(),def=(P0.find(p=>!/running/.test(p[1]))||P0[0])[0];
 form({t:"GST file for your CA",ok:"Download Excel",v:{per:def},f:[{k:"per",l:"Period",t:"select",o:P0,w:1},{t:"html",k:"gn",w:1,h:`<div class="s">One Excel file with: GSTR-3B summary, B2C sales by rate, HSN summary, documents issued (bill numbers), purchase register for input credit (IGST for out-of-state distributors, CGST+SGST for Karnataka), returns to distributors, and the sales bill list. No patient names are included. Your CA should check it before filing.</div>`}],
  save:async r=>{const [f,t]=String(r.per).split("|");try{await gstPackDownload(f,t)}catch(e){return "Couldn't make the Excel file (no internet, or the Excel maker didn't load). Try again."}}})}
function gstPackData(f,t){const own=String(S.phGstin||"29").slice(0,2),r=x=>Math.round(x*100)/100;
 const B=all("bills").filter(b=>b.kind==="pharmacy"&&b.date>=f&&b.date<=t),live=B.filter(b=>!b.void);
 const G={},H={},bills=[];
 for(const b of live){const L=lines(b),fac=L?net(b)/L:0;let bt=0,bx=0;for(const i of b.items||[]){const q=num(i.qty)-num(i.rq);if(q<=0)continue;const amt=q*num(i.rate)*fac,g=num(i.gst),tx=amt*100/(100+g);
   const o=G[g]||(G[g]={t:0,x:0});o.t+=tx;o.x+=amt-tx;const hk=(i.hsn||"3004")+"|"+g,h=H[hk]||(H[hk]={hsn:i.hsn||"3004",g,q:0,t:0,x:0});h.q+=q;h.t+=tx;h.x+=amt-tx;bt+=tx;bx+=amt-tx}
  bills.push([b.date,b.no,r(bt),r(bx/2),r(bx/2),r(bt+bx)])}
 bills.sort((a,b)=>String(a[1]).localeCompare(String(b[1])));
 const nos=B.map(b=>String(b.no)).sort(),cancelled=B.filter(b=>b.void).length,SG={};
 for(const b of B){const no=String(b.no),ph=/^PH/.test(no),k=ph?no.replace(/\d+$/,""):"old",g=SG[k]||(SG[k]={ph,nos:[],c:0});g.nos.push(no);if(b.void)g.c++}
 const series=Object.values(SG).map(g=>{g.nos.sort();return {ph:g.ph,from:g.nos[0],to:g.nos[g.nos.length-1],n:g.nos.length,c:g.c}}).sort((a,b)=>a.ph-b.ph);
 const inter=gst=>gst&&String(gst).slice(0,2)!==own;
 const P=all("purchases").filter(x=>x.kind==="pur"&&!x.void&&(x.idate||x.date)>=f&&(x.idate||x.date)<=t).sort((a,b)=>String(a.idate||a.date).localeCompare(String(b.idate||b.date)));
 const pur=P.map(x=>{const gs=D.dists[x.dist]?.gstin||"",g=num(x.g),io=inter(gs);return [x.idate||x.date,x.dname||D.dists[x.dist]?.name||"",gs,gs?(io?"Other state ("+gs.slice(0,2)+")":"Karnataka"):"No GSTIN",x.inv,num(x.tx),io?g:0,io?0:r(g/2),io?0:r(g/2),g,num(x.net),gs?"":"Distributor GSTIN missing: check ITC eligibility"]});
 const R=all("purchases").filter(x=>x.kind==="ret"&&!x.void&&(x.idate||x.date)>=f&&(x.idate||x.date)<=t);
 const ret=R.map(x=>{let v=0,g=0;for(const i of x.items||[]){const a=num(i.qty)*num(i.cost),gr=num(D.stock[i.sid]?.gst??S.phGst??5);v+=a;g+=a*gr/(100+gr)}const gs=D.dists[x.dist]?.gstin||"",io=inter(gs);return [x.idate||x.date,x.dname||D.dists[x.dist]?.name||"",gs,x.cn||"",r(v-g),io?r(g):0,io?0:r(g/2),io?0:r(g/2),r(g),r(v),x.why||""]});
 const sum=(a,k)=>r(a.reduce((s,x)=>s+num(x[k]),0));
 const taxable=Object.entries(G).filter(([g])=>+g>0),nil=Object.entries(G).filter(([g])=>+g===0);
 const outT=r(taxable.reduce((s,[,o])=>s+o.t,0)),outX=r(taxable.reduce((s,[,o])=>s+o.x,0)),nilT=r(nil.reduce((s,[,o])=>s+o.t,0));
 const itc={i:sum(pur,6),c:sum(pur,7),s:sum(pur,8)},rv={i:sum(ret,5),c:sum(ret,6),s:sum(ret,7)};
 return {own,G,H,bills,nos,series,cancelled,count:B.length,pur,ret,outT,outX,nilT,itc,rv}}
async function gstPackDownload(f,t){const X=await gstXlsxLib(),d=gstPackData(f,t),r=x=>Math.round(x*100)/100,wb=X.utils.book_new();
 const head=[[(S.phName||"Teggi Hospital Pharmacy")+(S.phGstin?" · GSTIN "+S.phGstin:"")],["Period: "+fd(f)+" to "+fd(t)+" · made "+nowS()+" by "+(ME.name||op)],["For the accountant to check before filing. Pharmacy only (hospital bills not included)."],[]];
 const add=(name,rows,w)=>{const ws=X.utils.aoa_to_sheet([...head,...rows]);ws["!cols"]=(w||[]).map(c=>({wch:c}));X.utils.book_append_sheet(wb,ws,name)};
 const netI=r(d.itc.i-d.rv.i),netC=r(d.itc.c-d.rv.c),netS=r(d.itc.s-d.rv.s);
 add("GSTR-3B summary",[["Table","Description","Taxable value","IGST","CGST","SGST","Cess"],
  ["3.1(a)","Outward taxable supplies (other than zero, nil, exempt)",d.outT,0,r(d.outX/2),r(d.outX/2),0],
  ["3.1(c)","Nil-rated / exempt supplies (0% GST medicines)",d.nilT,"","","",""],
  ["4(A)(5)","ITC: all other inward supplies (purchase invoices)","",d.itc.i,d.itc.c,d.itc.s,0],
  ["4(B)","Less: GST on goods returned to distributors (if their credit notes are received)","",d.rv.i,d.rv.c,d.rv.s,0],
  ["4(C)","Net ITC available","",netI,netC,netS,0],[],
  ["","Output tax (CGST+SGST)","",0,r(d.outX/2),r(d.outX/2),""],
  ["","Output − net ITC (plus = to pay, minus = credit to carry forward). CA applies IGST set-off rules.","",r(0-netI),r(d.outX/2-netC),r(d.outX/2-netS),""],
  ["","Overall: "+(d.outX-netI-netC-netS>=0?"tax to pay about ₹"+r(d.outX-netI-netC-netS):"credit to carry forward about ₹"+r(netI+netC+netS-d.outX)),"","","","",""]],[10,62,14,12,12,12,8]);
 add("B2C by rate",[["Place of supply","GST %","Taxable value","IGST","CGST","SGST","Total tax"],...Object.entries(d.G).sort((a,b)=>+a[0]-+b[0]).map(([g,o])=>[d.own+"-Karnataka",+g,r(o.t),0,r(o.x/2),r(o.x/2),r(o.x)])],[16,8,14,10,12,12,12]);
 add("HSN summary",[["HSN","Description","UQC","GST %","Total quantity","Taxable value","IGST","CGST","SGST","Total tax"],...Object.values(d.H).sort((a,b)=>a.hsn.localeCompare(b.hsn)||a.g-b.g).map(h=>[h.hsn,h.hsn.startsWith("3004")?"Medicaments":"","NOS-NUMBERS",h.g,r(h.q),r(h.t),0,r(h.x/2),r(h.x/2),r(h.x)])],[10,14,14,8,14,14,8,12,12,12]);
 add("Documents issued",[["Nature of document","Sr. no. from","Sr. no. to","Total number","Cancelled","Net issued"],...d.series.map(x=>["Invoices for outward supply",x.from,x.to,x.n,x.c,x.n-x.c]),...(d.series.some(x=>!x.ph)?[[],["Note: bills before the separate pharmacy series (PH…) shared numbers with hospital bills, so that older series has gaps."]]:[])],[30,16,16,14,10,12]);
 add("Purchase register ITC",[["Invoice date","Distributor","GSTIN","State","Invoice no.","Taxable","IGST","CGST","SGST","Total tax","Invoice total","Remark"],...d.pur,[],["","Total","","","",r(d.pur.reduce((s,x)=>s+x[5],0)),d.itc.i,d.itc.c,d.itc.s,r(d.itc.i+d.itc.c+d.itc.s),r(d.pur.reduce((s,x)=>s+x[10],0)),""]],[12,34,18,18,16,12,10,10,10,11,12,40]);
 add("Returns to distributors",[["Date","Distributor","GSTIN","Credit note no.","Taxable","IGST","CGST","SGST","Total tax","Value","Reason"],...d.ret],[12,34,18,16,12,10,10,10,10,12,30]);
 add("Sales bills",[["Date","Bill no.","Taxable","CGST","SGST","Bill total"],...d.bills],[12,12,12,10,10,12]);
 const name=`GST pharmacy ${f} to ${t}.xlsx`;
 X.writeFile(wb,name);toast("Downloaded "+name)}

/* Settings split from Records & tools: one Settings page (Administration) with sections; each opens the settings form on its own tab */
const SETTABS=[["hosp","Hospital"],["doc","Doctors & prescriptions"],["ph","Pharmacy"],["lab","Lab"],["vax","Vaccines"]];
const SETSEC=k=>/^ph[A-Z]/.test(k)?"ph":/^(tests|labVerify)$/.test(k)?"lab":/^(vaccines|vbrands)$/.test(k)?"vax":/^(regnos|docs|meds|advlist)$/.test(k)?"doc":"hosp";
function setForm(o){const tab=o.tab;delete o.tab;o.tabs=SETTABS;o.tab0=SETTABS.some(x=>x[0]===tab)?tab:"hosp";o.f.forEach(f=>{f.sec=SETSEC(f.k)});o.cls=((o.cls||"")+" wide").trim();return form(o)}
function setView(){const n=x=>(x||[]).length;
 const T=[["hosp","Hospital","Your name on entries from this device, wards and bed names, bed / doctor / nursing / room charges, OPD fees, equipment, procedures and other services.",`${WARDS.length} wards · new OPD ₹${num(S.fees?.newopd)} · ${n(S.services)} services`,""],
  ["doc","Doctors & prescriptions","Doctors, registration numbers printed on prescriptions, your medicine list and the printed instructions (English + Kannada).",`${n(S.doctors)} doctor${n(S.doctors)===1?"":"s"} · ${n(S.meds)} medicines · ${n(advList())} instructions`,""],
  ["ph","Pharmacy","Name, GSTIN, drug licence, address, phone and pharmacist printed on pharmacy bills; usual GST % on medicines.",S.phGstin?"GSTIN "+S.phGstin:"GSTIN not set",S.phGstin?"":"r"],
  ["lab","Lab","Tests and prices; whether a doctor must verify reports before printing.",`${n(S.tests)} tests · verification ${S.labVerify!==false?"on":"off"}`,""],
  ["vax","Vaccines","Vaccine schedule (due days, prices) and vaccine brands with MRP.",`${n(S.vaccines)} doses · ${n(S.vbrands)} brands`,""]];
 return `<h1 class="top">Settings</h1><div class="stiles">${T.map(([k,t,d,sum,c])=>`<div class="stile"><h2>${t}</h2><p class="s">${d}</p><div class="stsum${c?" bad":""}">${esc(sum)}</div><div>${btn("set","Open",k,"p")}</div></div>`).join("")}</div>
 <h2 class="sec">More settings</h2><div class="row">${[["drs","Doctor details"],["crit","Critical values"],["pkgs","Packages"],["whatsapp","WhatsApp reminders"],["perms","Permissions"],["users","Staff & roles"]].map(([v,l])=>btn("nav",l,v)).join("")}</div>`}
function toolTiles(){const T=[["calc","","Dose calculator","Mg/kg dose for a child's weight, with the mL from the strength."],...(isAdmin()?[["nav","doses","Dose master","Your saved doses that the calculator and prescriptions use."]]:[]),["backup","","Download full backup","Every record in one file. Keep it private: it holds patient data."]];
 return `<div class="stiles">${T.map(([a,id,t,d])=>`<div class="stile"><h2>${t}</h2><p class="s">${d}</p><div>${btn(a,"Open",id)}</div></div>`).join("")}</div>${isAdmin()?`<p class="s" style="margin:6px 0 0">Hospital, pharmacy, lab and vaccine settings are now under <b>Administration → Settings</b>. ${btn("nav","Go to Settings","settings")}</p>`:""}`}

/* Daycare "doses only": when a bill has the "Daycare" charge (₹800 a day, from the services list), a box asks
   "Total doses given". Empty = per-day Daycare as usual. A number = the Daycare line becomes ₹0 (left out on save) and
   "Daycare (per dose)" doses × ₹200 is charged. The per-dose price is the service "Daycare (per dose)" if it is in
   Settings → Hospital → Other services, else ₹200. Nothing else (nursing, doctor) is added for Daycare. */
const DZ_DAY=/^day\s*-?\s*care$/i,DZ_DOSE=/^day\s*-?\s*care\s*\(per dose\)$/i;
const dzRate=()=>{const s=(S.services||[]).find(x=>DZ_DOSE.test(String(x.n).trim()));return s&&num(s.p)>0?num(s.p):200};
const dzHas=items=>(items||[]).some(i=>DZ_DAY.test(String(i.name||"").trim())||DZ_DOSE.test(String(i.name||"").trim()));
function dzBox(items){return `<div class="devh dzbox"${dzHas(items)?"":' style="display:none"'}><b>Daycare: came only for doses?</b> Total doses given <input type="number" min="0" step="1" id="dzn" style="width:90px;min-height:40px" placeholder="0">
  <span class="s">Leave empty for the usual Daycare charge per day. If filled, the per-day Daycare line is removed and ₹${dzRate()} per dose is billed instead.</span></div>`}
function dzApply(d){const inp=d.querySelector("#dzn");if(!inp)return;const n=Math.max(0,Math.floor(num(inp.value))),R=[...d.querySelectorAll('[data-rows=items] .rw')];
 let dose=R.find(rw=>DZ_DOSE.test((rw.querySelector('[data-k=name]')?.value||"").trim()));
 for(const rw of R){const nm=(rw.querySelector('[data-k=name]')?.value||"").trim(),q=rw.querySelector('[data-k=qty]');if(!q||!DZ_DAY.test(nm))continue;if(rw.dataset.dz0==null)rw.dataset.dz0=q.value;q.value=n>0?0:rw.dataset.dz0;q.dispatchEvent(new Event("input",{bubbles:true}))}
 if(!dose&&n>0){const add=d.querySelector('button[data-add=items]');if(add){add.click();const L=[...d.querySelectorAll('[data-rows=items] .rw')];dose=L[L.length-1];const set=(k,v)=>{const el=dose.querySelector(`[data-k=${k}]`);if(el){el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}))}};
   const day=R.find(rw=>DZ_DAY.test((rw.querySelector('[data-k=name]')?.value||"").trim()));set("name","Daycare (per dose)");set("head","Service");set("dt",day?.querySelector('[data-k=dt]')?.value||"");set("rate",dzRate())}}
 if(dose){const q=dose.querySelector('[data-k=qty]');q.value=n;q.dispatchEvent(new Event("input",{bubbles:true}))}}
document.addEventListener("input",e=>{const d=e.target.closest&&e.target.closest("dialog");if(!d)return;
 if(e.target.id==="dzn"){dzApply(d);return}
 if(e.target.dataset&&e.target.dataset.k==="name"){const box=d.querySelector(".dzbox");if(box&&DZ_DAY.test(e.target.value.trim()))box.style.display=""}});
const dzClean=items=>(items||[]).filter(i=>!(num(i.qty)===0&&(DZ_DAY.test(String(i.name||"").trim())||DZ_DOSE.test(String(i.name||"").trim()))));

/* ---- Schedule H1 / X: official H1 list (Drugs Rules 1945, Schedule H1: 46 drugs of G.S.R. 588(E) 2013, then oxytocin 2018,
   tapentadol 2021, oseltamivir + zanamivir 2024, pregabalin 2026). Items whose name or generic matches are marked H1
   automatically; the pharmacist confirms the rest (brand names can't be recognised) in Stock → Schedule H1 & X. ---- */
const H1LIST=["alprazolam","balofloxacin","buprenorphine","capreomycin","cefdinir","cefditoren","cefepime","cefetamet","cefixime","cefoperazone","cefotaxime","cefpirome","cefpodoxime","ceftazidime","ceftibuten","ceftizoxime","ceftriaxone","chlordiazepoxide","clofazimine","codeine","cycloserine","diazepam","diphenoxylate","doripenem","ertapenem","ethambutol","ethionamide","feropenem","faropenem","gemifloxacin","imipenem","isoniazid","levofloxacin","meropenem","midazolam","moxifloxacin","nitrazepam","pentazocine","prulifloxacin","pyrazinamide","rifabutin","rifampicin","rifampin","para-aminosalicylate","sparfloxacin","thiacetazone","tramadol","zolpidem","oxytocin","tapentadol","oseltamivir","zanamivir","pregabalin"];
/* Schedule H (Drugs Rules 1945, list as published 2020, ~550 entries incl. the classes "antibiotics" and "corticosteroids", whose common generics are added) */
const HLIST=["abacavir", "abciximab", "acamprosate", "acebutolol", "aceclofenac", "aclarubicin", "actilyse", "acyclovir", "adenosine", "adrenocorticotrophic", "albendazole", "alclometasone", "alendronate", "allopurinol", "alphachymotrypsin", "alprazolam", "alprostadil", "amantadine", "amifostine", "amikacin", "amiloride", "amineptine", "aminoglutethimide", "aminosalicylic", "amiodarone", "amitriptyline", "amlodipine", "amoscanate", "amoxapine", "amoxicillin", "ampicillin", "amrinone", "analgin", "apraclonidine", "aprotinin", "arteether", "artemether", "artesunate", "articaine", "atenolol", "atorvastatin", "atracurium", "auranofin", "azathioprine", "azithromycin", "aztreonam", "bacampicillin", "baclofen", "balsalazide", "bambuterol", "basiliximab", "beclomethasone", "benazepril", "benidipine", "benserazide", "benzathine", "betahistine", "betamethasone", "bethanidine", "bezafibrate", "bicalutamide", "biclotymol", "bifonazole", "bimatoprost", "biperiden", "bitoscanate", "bleomycin", "brimonidine", "bromhexine", "bromocriptine", "budesonide", "bulaquine", "bupivacaine", "bupropion", "buspirone", "butenafine", "butorphanol", "cabergoline", "calcitonin", "candesartan", "capecitabine", "captopril", "carbamazepine", "carbidopa", "carbocisteine", "carboplatin", "carboquone", "carisoprodol", "carnitine", "carteolol", "carvedilol", "cefaclor", "cefadroxil", "cefazolin", "cefdinir", "cefepime", "cefetamet", "cefixime", "cefoperazone", "cefotaxime", "cefpirome", "cefpodoxime", "ceftazidime", "ceftizoxime", "ceftriaxone", "cefuroxime", "celecoxib", "centbutindole", "centchroman", "centpropazine", "cephalexin", "cetirizine", "chloramphenicol", "chlordiazepoxide", "chlormezanone", "chlorpromazine", "chlorzoxazone", "ciclopirox", "cimetidine", "cinnarizine", "ciprofloxacin", "cisplatin", "citalopram", "clarithromycin", "clavulanic", "clidinium", "clindamycin", "clobazam", "clobetasol", "clobetasone", "clofazimine", "clofibrate", "clonazepam", "clonidine", "clopamide", "clopidogrel", "clostebol", "clotrimazole", "cloxacillin", "clozapine", "codeine", "colchicine", "colistin", "cotrimoxazole", "cromoglycate", "cyclandelate", "cyclosporine", "daclizumab", "danazol", "dapsone", "deflazacort", "desloratadine", "desmopressin", "desogestrel", "desonide", "desoximetasone", "dexamethasone", "dexrazoxane", "dextranomer", "dextropropoxyphene", "diazepam", "diazoxide", "diclofenac", "dicyclomine", "didanosine", "diflorasone", "digoxin", "dilazep", "diltiazem", "dinoprostone", "diphenoxylate", "dipivefrin", "disopyramide", "dobesilate", "docetaxel", "domperidone", "donepezil", "dopamine", "dothiepin", "doxapram", "doxazosin", "doxepin", "doxorubicin", "doxycycline", "drotrecogin-alpha", "ebastine", "econazole", "efavirenz", "enalapril", "enfenamic", "epinephrine", "epirubicin", "eptifibatide", "ergot", "erythromycin", "esomeprazole", "estradiol", "estramustine", "etanercept", "ethacridine", "ethambutol", "ethamsylate", "ethinyloestradiol", "ethionamide", "etidronate", "etizolam", "etodolac", "etomidate", "etoposide", "exemestane", "famciclovir", "famotidine", "fenbendazole", "fenofibrate", "fexofenadine", "finasteride", "flavoxate", "flucloxacillin", "fludarabine", "flufenamic", "flunarizine", "fluocinolone", "fluocinonide", "fluorouracil", "fluoxetine", "flupenthixol", "fluphenazine", "flurazepam", "flurbiprofen", "flutamide", "fluticasone", "fluvoxamine", "formestane", "fosfestril", "fosfomycin", "fosinopril", "fosphenytoin", "fotemustine", "framycetin", "fusidic", "gabapentin", "galanthamine", "gallamine", "ganciclovir", "ganirelix", "gatifloxacin", "gemcitabine", "gemfibrozil", "gemtuzumab", "genodeoxycholic", "gentamicin", "gliclazide", "glimepiride", "glucagon", "glycopyrrolate", "glydiazinamide", "goserelin", "granisetron", "guanethidine", "gugulipid", "halobetasol", "halometasone", "haloperidol", "heparin", "hyaluronate", "hyaluronidase", "hydrocortisone", "hydrotalcite", "hydroxyzine", "ibuprofen", "idebenone", "imipramine", "indapamide", "indinavir", "indomethacin", "insulin", "interferon", "iobitridol", "iohexol", "iomeprol", "iopamidol", "iopromide", "ipratropium", "irbesartan", "irinotecan", "isepamicin", "isocarboxside", "isoflurane", "isosorbide", "isotretinoin", "isoxsuprine", "itopride", "ketamine", "ketoconazole", "ketoprofen", "ketorolac", "labetalol", "lacidipine", "lamivudine", "lamotrigine", "latanoprost", "leflunomide", "lercanidipine", "letrozole", "leuprolide", "levamisole", "levarterenol", "levetiracetam", "levobunolol", "levocetirizine", "levodopa", "levofloxacin", "levosalbutamol", "levovist", "lidoflazine", "linezolid", "lithium", "lofepramine", "loperamide", "lorazepam", "losartan", "loteprednol", "lovastatin", "loxapine", "mebendazole", "mebeverine", "medroxyprogesterone", "mefenamic", "mefloquine", "megestrol", "melagenina", "melitracen", "meloxicam", "mephenesin", "mephentermine", "meropenem", "mesterolone", "metaxalone", "methicillin", "methocarbamol", "methotrexate", "methylprednisolone", "metoclopramide", "metoprolol", "metrizamide", "metronidazole", "mexiletine", "mianserin", "miconazole", "midazolam", "mifepristone", "milrinone", "miltefosine", "minocycline", "minoxidil", "mirtazapine", "misoprostol", "mitoxantrone", "mizolastine", "moclobemide", "mometasone", "montelukast", "morphazinamide", "mosapride", "moxifloxacin", "mupirocin", "mycophenolate", "nabumetone", "nadifloxacin", "nadolol", "nafarelin", "nalidixic", "naproxen", "natamycin", "nateglinide", "nebivolol", "nelfinavir", "neomycin", "netilmicin", "nevirapine", "nicergoline", "nicorandil", "nifedipine", "nimesulide", "nimustine", "nitrazepam", "nitrofurantoin", "nitroglycerin", "norethisterone", "norfloxacin", "octylonium", "ofloxacin", "olanzapine", "omeprazole", "ondansetron", "ornidazole", "orphenadrine", "oxazepam", "oxazolidine", "oxcarbazepine", "oxethazaine", "oxiconazole", "oxolinic", "oxprenolol", "oxybutynin", "oxyfedrine", "oxymetazoline", "oxyphenbutazone", "oxytocin", "ozothine", "paclitaxel", "pamidronate", "pancuronium", "pantoprazole", "parecoxib", "paroxetine", "penicillamine", "penicillin", "pentazocine", "pentoxifylline", "pepleomycin", "phenelzine", "phenobarbital", "phenylbutazone", "phenytoin", "picosulphate", "pimozide", "pindolol", "pioglitazone", "piperacillin", "piracetam", "piroxicam", "polidocanol", "polyestradiol", "polymyxin", "poractant", "praziquantel", "prednicarbate", "prednimustine", "prednisolone", "prenoxdiazin", "progesterone", "promazine", "promegestone", "propafenone", "propofol", "propranolol", "protristyline", "pyrazinamide", "pyrvinium", "quetiapine", "quinapril", "quinidine", "rabeprazole", "racecadotril", "raloxifene", "ramipril", "ranitidine", "rauwolfia", "reboxetine", "repaglinide", "reproterol", "rifaximin", "rilmenidine", "riluzone", "risperidone", "ritodrine", "ritonavir", "rituximab", "rivastigmine", "rocuronium", "ropinirole", "rosiglitazone", "rosoxacin", "roxithromycin", "salbutamol", "saquinavir", "satranidazole", "secnidazole", "serratiopeptidase", "sertraline", "sibutramine", "sildenafil", "simvastatin", "sirolimus", "sisomicin", "somatostatin", "somatotropin", "sotalol", "sparfloxacin", "spectinomycin", "spironolactone", "stanozolol", "stavudine", "streptomycin", "sucralfate", "sulfamethoxazole", "sulfasalazine", "sulphadoxine", "sulphamethoxine", "sulphamethoxypyridazine", "sulphaphenazole", "sulpiride", "sulprostone", "sumatriptan", "tacrine", "tamsulosin", "tazobactam", "tegaserod", "teicoplanin", "telmisartan", "temozolomide", "terazosin", "terbutaline", "terfenadine", "terizidone", "terlipressin", "tertatolol", "testosterone", "tetracycline", "thalidomide", "thiacetazone", "thiocolchicoside", "thiopropazate", "thymogene", "thymosin-alpha", "tiaprofenic", "tibolone", "timolol", "tinidazole", "tizanidine", "tobramycin", "tolfenamic", "topiramate", "topotecan", "tramadol", "tranexamic", "tranylcypromine", "trapidil", "trazodone", "tretinoin", "triamcinolone", "trifluperazine", "trifluperidol", "triflusal", "trimetazidine", "trimethoprim", "trimipramine", "tripotassium", "tromantadine", "urokinase", "valproate", "valsartan", "vancomycin", "vasopressin", "vecuronium", "venlafaxine", "verapamil", "verteporfin", "vinblastine", "vincristine", "vindesine", "vinorelbine", "xipamide", "zidovudine", "ziprasidone", "zoledronic", "zolpidem", "zopiclone", "zuclopenthixol"];
function schGuess(name,gen){const h1=schGuessH1(name,gen);if(h1)return h1;const t=(" "+String(name||"")+" "+String(gen||"")+" ").toLowerCase();let hit=HLIST.find(w=>t.includes(w));
 if(!hit){const toks=t.split(/[^a-z]+/).filter(w=>w.length>=7);for(const w of toks){hit=HLIST.find(g=>g.startsWith(w));if(hit)break}}
 return hit?{sch:"H",why:hit}:null}
function schGuessH1(name,gen){const t=(" "+String(name||"")+" "+String(gen||"")+" ").toLowerCase();let hit=H1LIST.find(w=>t.includes(w));
 if(!hit){const toks=t.split(/[^a-z]+/).filter(w=>w.length>=6);for(const w of toks){hit=H1LIST.find(g=>g.startsWith(w));if(hit)break}} // short brand forms: "Levoflox", "Ceftriax", "Tramadol-SR"
 return hit?{sch:"H1",why:hit}:null}
const schItems=()=>itemRows().map(o=>{const f=o.b[0]||{};return {n:o.n,q:o.q,b:o.b,sch:(o.b.find(s=>s.sch)||{}).sch||"",gen:(o.b.find(s=>s.gen)||{}).gen||"",ok:o.b.some(s=>s.schOk),g:schGuess(o.n,(o.b.find(s=>s.gen)||{}).gen)}});
function schView(){const I=schItems(),M=I.filter(x=>/^(H1|X)/.test(x.sch)),G=I.filter(x=>!x.sch&&x.g&&x.g.sch==="H1"&&!x.ok),HA=I.filter(x=>!x.sch&&x.g&&x.g.sch==="H"&&!x.ok),U=I.filter(x=>!x.sch&&!x.g&&!x.ok&&x.q>0);
 const row=x=>`<tr><td><b>${esc(x.n)}</b>${x.gen?`<div class="s">${esc(x.gen)}</div>`:""}</td><td>${x.q}</td><td>${esc(x.b.map(s=>(s.batch||"–")+" ("+num(s.qty)+")").join(", "))}</td><td>${btn("itemEd","Item",x.n)}</td></tr>`;
 return `<p class="s">Schedule H1 and X medicines need a doctor's prescription, and every sale goes into the <b>Schedule H1 register</b> (Reports). Keep the register 3 years.</p>
 ${G.length?`<section class="sec"><h2 style="color:var(--bad)">Probably Schedule H1: please confirm (${G.length})</h2><p class="s">The medicine or generic name matches the official H1 list.</p>${tbl(["Medicine","Matches","In stock",""],G.map(x=>`<tr><td><b>${esc(x.n)}</b>${x.gen?`<div class="s">${esc(x.gen)}</div>`:""}</td><td>${esc(x.g.why)}</td><td>${x.q}</td><td><div class="row">${btn("schSet","Mark H1",x.n+"|H1","p")}${btn("schSet","Not H1",x.n+"|")}</div></td></tr>`))}</section>`:""}
 ${HA.length?`<div class="card" style="margin:8px 0"><b>${HA.length} medicine${HA.length>1?"s":""} match the Schedule H list</b> <span class="s">(${HA.slice(0,6).map(x=>esc(x.n)).join(", ")}${HA.length>6?"…":""})</span><div style="margin-top:6px">${btn("schAutoH","Mark them Schedule H","","p")}</div></div>`:""}
 <section class="sec"><h2>Schedule H1 &amp; X in stock (${M.length})</h2>${M.length?tbl(["Medicine","Schedule","In stock","Batches",""],M.map(x=>`<tr><td><b>${esc(x.n)}</b>${x.gen?`<div class="s">${esc(x.gen)}</div>`:""}</td><td><span class="tag r">${esc(x.sch.split(" ")[0])}</span></td><td>${x.q}</td><td>${esc(x.b.map(s=>(s.batch||"–")+" ("+num(s.qty)+")").join(", "))}</td><td>${btn("itemEd","Item",x.n)}</td></tr>`)):`<small>None marked yet.</small>`}</section>
 ${U.length?`<section class="sec"><h2>Schedule not checked yet (${U.length})</h2><p class="s">Brand names (for example from distributor invoices) can't be recognised by the app. Mark each one, or open <b>Item</b> and add its generic name.</p>${tbl(["Medicine","In stock",""],U.map(x=>`<tr><td><b>${esc(x.n)}</b></td><td>${x.q}</td><td><div class="row">${btn("schSet","H1",x.n+"|H1")}${btn("schSet","X",x.n+"|X")}${btn("schSet","H",x.n+"|H")}${btn("schSet","Not H1 / X",x.n+"|")}${btn("itemEd","Item",x.n)}</div></td></tr>`))}</section>`:""}
 <p class="s">Official list: Drugs Rules 1945, Schedule H1 (46 drugs from 2013, plus oxytocin, tapentadol, oseltamivir, zanamivir and pregabalin). Oral liquids with more than 12% alcohol in packs over 30 mL join in January 2027. Check any new notification with your drug inspector.</p>`}
async function schSet(id){const k=id.lastIndexOf("|"),name=id.slice(0,k),sch=id.slice(k+1);const B=all("stock").filter(s=>s.name===name);for(const s of B)await mut("stock",s.id,d=>{d.sch=sch;d.schOk=true});toast(sch?name+" marked Schedule "+sch:name+": not Schedule H1 / X")}
async function schAutoH(){const HA=schItems().filter(x=>!x.sch&&x.g&&x.g.sch==="H"&&!x.ok);for(const x of HA)for(const s of x.b)await mut("stock",s.id,d=>{if(!d.sch)d.sch="H"});toast(HA.length+" marked Schedule H")}
let INVSCH={};
const schBadge=()=>{try{const I=schItems();return I.filter(x=>!x.sch&&x.g&&!x.ok).length}catch(e){return 0}};

/* ---- Loose tablets: an item can have "units per strip/pack" (Item master). Stock stays counted in strips/packs;
   a sale or ward issue line can be in "Tablet (loose)": qty = tablets, rate = MRP ÷ units, stock goes down by
   tablets ÷ units. Stock shows e.g. "2 + 6 tab" (2 strips and 6 loose tablets). ---- */
const r4=x=>Math.round(x*1e4)/1e4;
const uppOf=sid=>Math.max(1,num(D.stock[sid]?.upp));
const pk=i=>i.u==="tab"?r4(num(i.qty)/uppOf(i.sid)):num(i.qty);
const pkq=(i,n)=>i&&i.u==="tab"?r4(n/Math.max(1,num(i.upp)||uppOf(i.sid))):n;
function lx(i,o){if(i.u!=="tab")return o;const u=uppOf(i.sid);return {...o,u:"tab",upp:u,rate:r2(num(o.rate)/u),cost:r4(num(o.cost)/u)}}
const lrate=i=>i.u==="tab"?r2(num(D.stock[i.sid]?.mrp)/uppOf(i.sid)):num(D.stock[i.sid]?.mrp);
function fmtQ(s,q){const u=num(s?.upp);q=q??num(s?.qty);if(u>1&&Math.abs(q-Math.round(q))>1e-6){const w=Math.floor(q+1e-9),t=Math.round((q-w)*u);return (w?w+" + ":"")+t+" tab"}return String(r2(q))}
function looseBad(it){const b=it.find(i=>i.u==="tab"&&i.sid&&uppOf(i.sid)<=1);return b?D.stock[b.sid].name+" isn't set up for loose sale. Open Stock → Item master → Edit and fill \"Tablets per strip\", or sell it as a whole strip/pack.":""}
function uppGuess(name,pack){const t=(String(pack||"")+" "+String(name||"")).toLowerCase();let m=t.match(/strip of\s*(\d+)|(\d+)\s*(?:tab|tablet|cap|capsule)s?\b|(\d+)\s*'?s\b|\b1\s*x\s*(\d+)/);if(!m)return "";const n=+(m[1]||m[2]||m[3]||m[4]);return n>1&&n<=100?n:""}
const L_UNIT={k:"u",l:"Unit",w:1.4,m:2,o:[["","Strip / pack"],["tab","Tablet (loose)"]]};

/* ---- Price checks: purchase rate higher than last time / MRP changed (purchase invoice), and sale below cost (counter) ---- */
function lastBuy(name){const n=String(name).trim().toLowerCase();let best=null;for(const x of all("purchases"))if(x.kind==="pur"&&!x.void)for(const i of x.items||[])if(String(i.name||"").trim().toLowerCase()===n){const d=x.idate||x.date||"";if(!best||d>best.d)best={d,rate:num(i.rate)*(1-num(i.disc)/100),mrp:num(i.mrp),dist:x.dname||""}}return best}
function priceNotes(items){const out=[];for(const i of items||[]){const n=String(i.name||"").trim();if(!n||!(num(i.rate)>0))continue;const lb=lastBuy(n),r=num(i.rate)*(1-num(i.disc)/100);
  if(lb&&lb.rate>0&&r>lb.rate*1.02)out.push({up:1,t:`<b>${esc(n)}</b>: rate ₹${r2(r)}, last time ₹${r2(lb.rate)} from ${esc(lb.dist)} on ${esc(fd(lb.d))} (<b>+${Math.round((r/lb.rate-1)*100)}%</b>)`});
  else if(lb&&lb.rate>0&&r<lb.rate*0.98)out.push({t:`${esc(n)}: rate ₹${r2(r)}, cheaper than last time (₹${r2(lb.rate)})`});
  const st=all("stock").filter(s=>s.name.toLowerCase()===n.toLowerCase()&&num(s.mrp)>0).sort((a,b)=>(a.exp||"")<(b.exp||"")?1:-1)[0],m=num(i.mrp),old=lb?.mrp||num(st?.mrp);
  if(m>0&&old>0&&Math.abs(m-old)>0.005)out.push({up:1,t:`<b>${esc(n)}</b>: MRP ₹${m}, was ₹${old}${m>old?" (higher)":" (lower)"}`})}return out}
const priceBox=items=>{const P=priceNotes(items);return P.length?`<div class="${P.some(x=>x.up)?"warn":"devh"}" style="margin-top:8px"><b>Price check</b><br>${P.map(x=>x.t).join("<br>")}</div>`:""};
let PCHK="";
function priceConfirm(items){const P=priceNotes(items).filter(x=>x.up);if(!P.length)return "";const sig=P.map(x=>x.t).join("|");if(PCHK===sig)return "";PCHK=sig;return "Price check: "+P.length+" line"+(P.length>1?"s have":" has")+" a higher rate or a changed MRP (see Price check below). Compare with the invoice, then press Save again to go ahead."}
let BCHK="";
function belowCost(b){const cost=r2((b.items||[]).reduce((s,i)=>s+(num(i.qty)-num(i.rq))*num(i.cost),0)),t=net(b);if(!(cost>0)||t>=cost-0.5)return "";const sig=b.items.map(i=>i.sid+":"+i.qty).join()+"|"+t;if(BCHK===sig)return "";BCHK=sig;return "This bill ("+inr(t)+") is below cost ("+inr(cost)+"): a loss of "+inr(r2(cost-t))+". Check the discount, then press Save again to go ahead."}

/* ---- Save & print: one tap saves, finalises and prints a hospital bill ---- */
let SVPR=false;
const SVPRB=`<button class="b" data-svpr title="Saves the bill, makes it final (no more edits) and opens the print">Save &amp; print</button>`;
document.addEventListener("click",e=>{const b=e.target.closest("dialog footer button");if(!b)return;SVPR="svpr" in b.dataset},true);
async function svprDo(bid){SVPR=false;const b=D.bills[bid];if(!b)return;if(isDraft(b))await mut("bills",bid,d=>{d.final=true;d.finalAt=today()+" "+nowT();d.finalBy=op});setTimeout(()=>billPrint(D.bills[bid]),300)}
/* ---- Equipment log: service dates, AMC / warranty, breakdowns (all staff log; admin adds and edits) ---- */
const EQT=["Ventilator","CPAP / HFNC","Radiant warmer","Incubator","Phototherapy","Multipara monitor","Pulse oximeter","Syringe pump","Infusion pump","Suction machine","Oxygen concentrator","Oxygen cylinder / manifold","Defibrillator","Nebuliser","Glucometer","Autoclave","Generator / UPS","Other"];
const EQEV=["Breakdown / not working","Repaired, working again","Service done","Calibration done","Moved to another ward","Note"];
let eqQ="",eqW="All";
const addM=(d,m)=>{if(!d||!num(m))return "";const x=parse(d);x.setMonth(x.getMonth()+num(m));return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")};
const eqAll=()=>all("equip").filter(e=>!e.del).sort((a,b)=>String(a.name).localeCompare(String(b.name)));
const eqNext=e=>addM(e.last||e.buy,e.every);
function eqFlags(e){const t=today(),F=[],nx=eqNext(e);
 if(e.st==="Under repair")F.push(["Under repair","r",0]);if(e.st==="Out of service")F.push(["Out of service","r",0]);
 if(nx&&e.st!=="Out of service"){const n=diff(t,nx);if(n<0)F.push(["Service overdue by "+(-n)+" day"+(n===-1?"":"s"),"r",1]);else if(n<=15)F.push(["Service due "+(n===0?"today":"in "+n+" day"+(n===1?"":"s")),"w",2])}
 for(const [k,l] of [["amc","AMC"],["warr","Warranty"]])if(e[k]){const n=diff(t,e[k]);if(n<0&&n>=-60)F.push([l+" ended "+fd(e[k]),"w",3]);else if(n>=0&&n<=30)F.push([l+" ends "+fd(e[k]),"w",3])}
 return F}
const eqAttn=()=>eqAll().filter(e=>eqFlags(e).length);
function eqBanner(){if(!D.equip)return "";const L=eqAttn();if(!L.length)return "";const bad=L.filter(e=>eqFlags(e).some(f=>f[1]==="r")).length;
 return `<div class="card warn" style="margin-bottom:12px"><b>Equipment: ${L.length} need${L.length===1?"s":""} attention</b> <span class="s">${L.slice(0,4).map(e=>esc(e.name)+" ("+esc(eqFlags(e)[0][0].toLowerCase())+")").join(" · ")}${L.length>4?" …":""}</span> ${btn("nav","Open equipment","equip")}</div>`}
function eqView(){const L=eqAll(),W=["All",...new Set(L.map(e=>e.ward).filter(Boolean))],q=eqQ.toLowerCase();
 const V=L.filter(e=>(eqW==="All"||e.ward===eqW)&&(!q||[e.name,e.type,e.serial,e.vendor,e.make].join(" ").toLowerCase().includes(q)));
 const A=V.filter(e=>eqFlags(e).length).sort((a,b)=>Math.min(...eqFlags(a).map(f=>f[2]))-Math.min(...eqFlags(b).map(f=>f[2]))),R=V.filter(e=>!eqFlags(e).length);
 const card=e=>{const F=eqFlags(e),nx=eqNext(e),lg=(e.log||[]).slice(-1)[0];
  return `<div class="card" style="margin:6px 0"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:baseline"><b>${esc(e.name)}</b><span class="s">${esc(e.type||"")}${e.ward?" · "+esc(e.ward):""}${e.make?" · "+esc(e.make):""}${e.serial?" · S/N "+esc(e.serial):""}</span>${e.st&&e.st!=="Working"?"":`<span class="tag g">Working</span>`}${F.map(f=>`<span class="tag ${f[1]==="r"?"r":""}">${esc(f[0])}</span>`).join("")}</div>
  <div class="s" style="margin-top:4px">${e.last?"Last service "+esc(fd(e.last)):"No service recorded"}${nx?" · next "+esc(fd(nx)):e.every?"":" · no service interval set"}${e.amc?" · AMC till "+esc(fd(e.amc)):""}${e.warr?" · warranty till "+esc(fd(e.warr)):""}${e.vendor?" · service: "+esc(e.vendor)+(e.vph?" "+esc(e.vph):""):""}</div>
  ${lg?`<div class="s">Last entry: ${esc(fd(lg.d))} · ${esc(lg.k)}${lg.note?": "+esc(lg.note):""}${num(lg.cost)?" · "+inr(num(lg.cost)):""} · ${esc(lg.by||"")}</div>`:""}
  <div class="row" style="margin-top:6px">${btn("eqLog","Log / report",e.id,F.some(f=>f[1]==="r")?"p":"")}${btn("eqHist","History",e.id)}${isAdmin()?btn("eqEd","Edit",e.id):""}</div></div>`};
 return `<h1 class="top">Equipment</h1><p class="s" style="max-width:75ch">Ventilators, warmers, phototherapy, CPAP, monitors, oxygen and more. Anyone on duty can report a breakdown or record a service; the app warns 15 days before a service is due and 30 days before an AMC or warranty ends.</p>
 <div class="row">${isAdmin()?btn("eqNew","Add equipment","","p"):""}<input id="eq_q" placeholder="Search name, type, serial" value="${esc(eqQ)}" style="max-width:240px"><select id="eq_w">${W.map(w=>`<option${w===eqW?" selected":""}>${esc(w)}</option>`).join("")}</select></div>
 ${L.length?"":`<div class="card" style="margin-top:10px">No equipment added yet.${isAdmin()?" Use <b>Add equipment</b> for each machine (one line per machine, e.g. Warmer 1, Warmer 2).":" The administrator adds the machines."}</div>`}
 ${A.length?`<h2 class="sec">Needs attention (${A.length})</h2>${A.map(card).join("")}`:""}
 ${R.length?`<h2 class="sec">All good (${R.length})</h2>${R.map(card).join("")}`:""}`}
document.addEventListener("input",e=>{if(e.target.id==="eq_q"){eqQ=e.target.value;clearTimeout(window._eqt);window._eqt=setTimeout(()=>{render();const q=document.getElementById("eq_q");if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}},350)}});
document.addEventListener("change",e=>{if(e.target.id==="eq_w"){eqW=e.target.value;render()}});
function eqForm(e){const n=!e;e=e||{st:"Working",every:"6"};
 form({t:n?"Add equipment":"Edit · "+e.name,ok:n?"Add":"Save",v:{...e,every:String(e.every||"")},f:[
  {k:"name",l:"Name",req:1,ph:"e.g. Warmer 2, NICU Ventilator"},{k:"type",l:"Type",t:"select",o:EQT},
  {k:"ward",l:"Ward / place",ph:"e.g. NICU",hint:"Where it is kept."},{k:"st",l:"Status",t:"select",o:["Working","Under repair","Out of service"]},
  {k:"make",l:"Make / model"},{k:"serial",l:"Serial number"},
  {k:"vendor",l:"Service company / engineer"},{k:"vph",l:"Their phone"},
  {k:"buy",l:"Bought on",t:"date"},{k:"warr",l:"Warranty till",t:"date"},{k:"amc",l:"AMC / CMC till",t:"date"},
  {k:"every",l:"Service every",t:"select",o:[["","No fixed service"],["1","1 month"],["3","3 months"],["6","6 months"],["12","12 months"]]},
  {k:"last",l:"Last service on",t:"date",hint:"Next service date is worked out from this."},
  {k:"note",l:"Notes",t:"area",w:1},
  ...(n?[]:[{k:"del",l:"Remove this equipment (sold / scrapped)",t:"chk",w:1}])],
  save:async r=>{if(!String(r.name||"").trim())return "Enter a name.";const doc={...(n?{log:[]}:e),...r,name:r.name.trim(),every:r.every||""};if(r.del){doc.del=true;doc.delOn=today()}else delete doc.del;delete doc.id;
   if(n)await put("equip",doc);else await mut("equip",e.id,d=>{Object.assign(d,doc)});toast(r.del?e.name+" removed":n?r.name+" added":"Saved")}})}
function eqLog(id){const e=D.equip[id];if(!e)return;
 form({t:"Log · "+e.name,ok:"Save",v:{k:e.st==="Under repair"?EQEV[1]:EQEV[0],d:today(),ward:e.ward||""},f:[
  {k:"k",l:"What happened",t:"select",o:EQEV},{k:"d",l:"Date",t:"date",req:1},
  {k:"note",l:"Details",w:1,ph:"e.g. heater not warming, engineer replaced sensor"},
  {k:"ward",l:"Moved to (ward)",hint:"Only for “Moved to another ward”."},
  {k:"cost",l:"Cost ₹ (if any)",t:"num"},{k:"cash",l:"Paid from today's cash drawer (adds it to expenses)",t:"chk",w:1}],
  save:async r=>{if(r.k==="Note"&&!String(r.note||"").trim())return "Write the note.";if(r.d>today())return "The date can't be in the future.";if(r.cash&&!(num(r.cost)>0))return "Enter the cost paid from cash.";
   await mut("equip",id,d=>{(d.log=d.log||[]).push({d:r.d,k:r.k,note:(r.note||"").trim(),cost:num(r.cost)||"",by:ME.name||op,at:nowT()});
    if(r.k===EQEV[0])d.st="Under repair";else if(r.k===EQEV[1])d.st="Working";else if(r.k===EQEV[2]){if(!d.last||r.d>d.last)d.last=r.d}else if(r.k===EQEV[3]){d.cal=r.d}else if(r.k===EQEV[4]&&r.ward)d.ward=r.ward.trim()});
   if(r.cash)await put("expenses",{date:today(),t:nowT(),amt:num(r.cost),cat:"Repairs & maintenance",item:e.name+": "+r.k+(r.note?" ("+r.note.trim()+")":""),to:e.vendor||"",by:ME.name||op});
   toast(r.k===EQEV[0]?e.name+" marked under repair":"Saved")}})}
function eqHist(id){const e=D.equip[id];if(!e)return;const L=[...(e.log||[])].reverse(),tot=L.reduce((s,x)=>s+num(x.cost),0);
 form({t:"History · "+e.name,f:[{t:"html",k:"h",w:1,h:L.length?`<div class="s">${L.length} entr${L.length===1?"y":"ies"}${tot?" · spent "+inr(tot):""}</div>`+L.map(x=>`<div style="padding:6px 0;border-bottom:1px solid var(--line)"><b>${esc(fd(x.d))}</b> · ${esc(x.k)}${num(x.cost)?" · "+inr(num(x.cost)):""}<div class="s">${esc(x.note||"")}${x.note?" · ":""}${esc(x.by||"")}</div></div>`).join(""):"<p>Nothing logged yet.</p>"}]})}

/* ---- Salaries & payouts (administrator only): staff salary from shift attendance, advances, extra duty; visiting-doctor payouts ---- */
const PR={users:null,picks:{},busy:false,tab:"staff",m:today().slice(0,7)};
const prAll=k=>all("payroll").filter(x=>x.kind===k);
const prCfg=()=>D.payroll?.cfg||{leaves:2};
const prMonths=()=>{const o=[],d=parse(today());for(let i=0;i<7;i++){const x=new Date(d.getFullYear(),d.getMonth()-i,1);o.push(x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0"))}return o};
const prMName=m=>parse(m+"-01").toLocaleDateString("en-IN",{month:"long",year:"numeric"});
const prDim=m=>{const [y,mo]=m.split("-").map(Number);return new Date(y,mo,0).getDate()};
const prSlug=s=>String(s||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
async function prLoad(m){if(PR.busy)return;PR.busy=true;try{
 if(!PR.users){const u=await SB.from("profiles").select("*").order("created_at");PR.users=(u.data||[]).filter(x=>x.role!=="admin"&&x.role!=="pending")}
 if(!PR.picks[m]){const p=await SB.from("shift_picks").select("*").gte("d",m+"-01").lte("d",m+"-"+prDim(m));PR.picks[m]=p.error?[]:(p.data||[])}
}catch(e){toast("Attendance could not be loaded.")}PR.busy=false;if(view==="payroll")render()}
/* the month's figures for one staff member */
function prCalc(u,m){const s=D.payroll?.["sal_"+u.id]||{},dim=prDim(m),t=today(),cur=m===t.slice(0,7),j=u.hk?hkAttFirst():String(u.created_at||"").slice(0,10);
 let from=1,to=cur?num(t.slice(8)):dim;if(j.slice(0,7)===m)from=num(j.slice(8));if(j.slice(0,7)>m)to=0;
 const days=Math.max(0,to-from+1),P=u.hk?[]:(PR.picks[m]||[]).filter(x=>x.user_id===u.id),dset=u.hk?hkAttDays(u.name,m):new Set(P.map(x=>x.d)),worked=dset.size;
 const both=[...dset].filter(d=>P.some(x=>x.d===d&&x.shift==="day")&&P.some(x=>x.d===d&&x.shift==="night")).length;
 const X=prAll("xtra").filter(x=>x.uid===u.id&&String(x.d).startsWith(m)&&num(x.h)>=4),xtra=X.length+both;
 const leaves=num(prCfg().leaves),absent=Math.max(0,days-worked),lop=Math.max(0,absent-leaves),sal=num(s.salary);
 const lopAmt=Math.round(sal/dim*lop),xAmt=xtra*num(s.xrate);
 const advGiven=prAll("adv").filter(x=>x.uid===u.id).reduce((a,x)=>a+num(x.amt),0),advCut=prAll("pay").filter(x=>x.uid===u.id).reduce((a,x)=>a+num(x.advCut),0),advDue=Math.max(0,advGiven-advCut);
 const pay=D.payroll?.["pay_"+u.id+"_"+m];
 return {s,sal,dim,days,worked,absent,leaves,lop,lopAmt,xtra,X,both,xAmt,advDue,pay,net:Math.max(0,sal-lopAmt+xAmt)}}
function prView(){if(!D.payroll)return "<p>Loading…</p>";const m=PR.m;if(!PR.users||!PR.picks[m]){setTimeout(()=>prLoad(m),0);return `<h1 class="top">Salaries & payouts</h1><p>Loading attendance…</p>`}
 const mon=`<select id="pr_m">${prMonths().map(x=>`<option value="${x}"${x===m?" selected":""}>${esc(prMName(x))}</option>`).join("")}</select>`;
 const tabs=`<div class="row" style="margin:8px 0">${[["staff","Staff salaries"],["docs","Visiting doctors"]].map(([k,l])=>btn("prTab",l,k,PR.tab===k?"p":"")).join("")}${mon}</div>`;
 return `<h1 class="top">Salaries & payouts</h1><p class="s">Only you (administrator) can see this page.</p>${tabs}${PR.tab==="docs"?prDocs(m):prStaff(m)}`}
function prStaff(m){const U=prAllU().filter(u=>u.active||D.payroll?.["sal_"+u.id]),cur=m===today().slice(0,7),lv=num(prCfg().leaves);
 const rows=U.map(u=>{const c=prCalc(u,m);return `<div class="card" style="margin:6px 0"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:baseline"><b>${esc(u.name||u.username||"")}</b><span class="s">${esc(ROLEL?.[u.role]||u.role||"")}</span>${dojTag(u)}${c.sal?`<span class="s">Salary ${inr(c.sal)}</span>`:`<span class="tag r">Salary not set</span>`}${c.pay?`<span class="tag g">Paid ${inr(num(c.pay.net))} on ${esc(fd(c.pay.on))}</span>`:""}${!u.active?`<span class="tag">Blocked</span>`:""}</div>
  <div class="s" style="margin-top:4px">Worked <b>${c.worked}</b> of ${c.days} day${c.days===1?"":"s"}${cur?" so far":""} · absent ${c.absent}${c.lop?` · <b style="color:var(--bad)">${c.lop} day${c.lop===1?"":"s"} beyond ${lv} leaves: −${inr(c.lopAmt)}</b>`:` (within ${lv} leaves)`}${c.xtra?` · extra shifts ${c.xtra}${c.xAmt?": +"+inr(c.xAmt):""}`:""}${c.advDue?` · advance due ${inr(c.advDue)}`:""}${c.sal&&!c.pay?` · <b>estimated ${inr(c.net)}</b>${c.advDue?" before advance cut":""}`:""}</div>
  <div class="row" style="margin-top:6px">${c.pay?btn("prSlip","Salary slip",u.id):btn("prPay","Pay salary",u.id,c.sal?"p":"")}${btn("prSal","Set salary",u.id)}${btn("prAdv","Give advance",u.id)}</div></div>`}).join("");
 return `<p class="s" style="max-width:80ch">Days worked come from the shift each person chose at sign-in; for cleaning staff, from Housekeeping → Attendance. ${lv} leave${lv===1?"":"s"} a month are allowed; each day beyond that is cut at salary ÷ days in the month. Extra duty of 4 hours or more, or both shifts on one day, counts as an extra shift. You can change any figure when paying. ${btn("prCfg","Change leave rule")}</p>${rows||"<p>No staff yet.</p>"}`}
function prSalForm(uid){const u=prAllU().find(x=>x.id===uid)||{},s=D.payroll?.["sal_"+uid]||{};
 form({t:"Salary · "+(u.name||""),ok:"Save",v:{salary:s.salary||"",xrate:s.xrate||"",acc:s.acc||"",doj:s.doj||""},f:[{k:"doj",l:"Date of joining",t:"date"},{k:"salary",l:"Monthly salary ₹",t:"num",req:1},{k:"xrate",l:"Pay per extra shift ₹",t:"num"},{k:"acc",l:"Paid to (UPI ID / bank, optional)",w:1}],
  save:async r=>{if(!(num(r.salary)>0))return "Enter the monthly salary.";if(r.doj&&r.doj>addD(today(),60))return "Date of joining looks too far ahead.";await put("payroll",{...s,id:"sal_"+uid,kind:"sal",uid,name:u.name||"",salary:num(r.salary),xrate:num(r.xrate)||"",acc:(r.acc||"").trim(),doj:r.doj||""});toast("Saved")}})}
function prAdvForm(uid){const u=prAllU().find(x=>x.id===uid)||{},c=prCalc(u,PR.m);
 form({t:"Advance · "+(u.name||""),ok:"Save advance",v:{d:today(),mode:"Cash",cash:true},f:[{t:"html",k:"i",w:1,h:c.advDue?`<p class="s">Already due: ${inr(c.advDue)}</p>`:""},{k:"amt",l:"Amount ₹",t:"num",req:1},{k:"d",l:"Date",t:"date",req:1},{k:"mode",l:"Given by",t:"select",o:["Cash","UPI","Bank"]},{k:"note",l:"Note",w:1},{k:"cash",l:"Paid from today's cash drawer (adds it to expenses)",t:"chk",w:1}],
  save:async r=>{const a=num(r.amt);if(!(a>0))return "Enter the amount.";await put("payroll",{kind:"adv",uid,name:u.name||"",amt:a,d:r.d,mode:r.mode,note:(r.note||"").trim()});
   if(r.cash&&r.mode==="Cash")await put("expenses",{date:today(),t:nowT(),amt:a,cat:"Staff advance",item:"Advance to "+(u.name||""),to:u.name||"",by:ME.name||op});toast("Advance of "+inr(a)+" saved")}})}
function prPayForm(uid){const u=prAllU().find(x=>x.id===uid)||{},m=PR.m,c=prCalc(u,m);if(!c.sal){prSalForm(uid);return}
 const calc=r=>{const lopAmt=Math.round(c.sal/c.dim*num(r.lop)),x=num(r.xtra)*num(c.s.xrate);return {lopAmt,x,net:Math.round(c.sal-lopAmt+x+num(r.bonus)-num(r.adv)-num(r.oth))}};
 form({t:"Pay salary · "+(u.name||"")+" · "+prMName(m),ok:"Mark paid",v:{lop:String(c.lop),xtra:String(c.xtra),adv:c.advDue?String(Math.min(c.advDue,c.net)):"",mode:"Cash",on:today()},f:[
  {t:"html",k:"i",w:1,h:(m===today().slice(0,7)?`<div class="devh">${prMName(m)} isn't over yet: days are counted only up to today.</div>`:"")+`<p class="s">Salary ${inr(c.sal)} · worked ${c.worked} of ${c.days} days · absent ${c.absent} (${c.leaves} allowed)${c.X.length?" · extra duty: "+c.X.map(x=>fd(x.d).slice(0,6)+" "+x.h+"h").join(", "):""}${c.both?" · both shifts on "+c.both+" day"+(c.both>1?"s":""):""}${c.advDue?" · advance due "+inr(c.advDue):""}</p>`},
  {k:"lop",l:"Days to cut",t:"num",hint:"Days absent beyond allowed leaves."},{k:"xtra",l:"Extra shifts",t:"num",hint:c.s.xrate?inr(num(c.s.xrate))+" each":"No rate set (Set salary)."},
  {k:"bonus",l:"Bonus / other addition ₹",t:"num"},{k:"adv",l:"Advance recovered ₹",t:"num"},{k:"oth",l:"Other deduction ₹",t:"num"},
  {k:"note",l:"Note",w:1},{k:"mode",l:"Paid by",t:"select",o:["Cash","UPI","Bank"]},{k:"on",l:"Paid on",t:"date",req:1},
  {k:"cash",l:"Paid from today's cash drawer (adds it to expenses)",t:"chk",w:1},{t:"html",k:"tot",w:1,h:""}],
  ch:(r,d)=>{const k=calc(r);d.querySelector("#f_tot").innerHTML=`<h2>${inr(k.net)} to pay</h2><div class="s">${inr(c.sal)}${k.lopAmt?" − "+inr(k.lopAmt)+" (days cut)":""}${k.x?" + "+inr(k.x)+" (extra shifts)":""}${num(r.bonus)?" + "+inr(num(r.bonus)):""}${num(r.adv)?" − "+inr(num(r.adv))+" (advance)":""}${num(r.oth)?" − "+inr(num(r.oth)):""}</div>`},
  save:async r=>{const k=calc(r);if(num(r.adv)>c.advDue)return "Advance recovered is more than the "+inr(c.advDue)+" due.";if(k.net<0)return "Deductions are more than the salary.";if(num(r.lop)>c.dim)return "Days to cut is more than the days in the month.";
   await put("payroll",{id:"pay_"+uid+"_"+m,kind:"pay",uid,name:u.name||"",m,sal:c.sal,dim:c.dim,days:c.days,worked:c.worked,lop:num(r.lop),lopAmt:k.lopAmt,xtra:num(r.xtra),xrate:num(c.s.xrate),xAmt:k.x,bonus:num(r.bonus),advCut:num(r.adv),oth:num(r.oth),net:k.net,note:(r.note||"").trim(),mode:r.mode,on:r.on});
   if(r.cash&&r.mode==="Cash"&&k.net>0)await put("expenses",{date:today(),t:nowT(),amt:k.net,cat:"Salary",item:"Salary "+prMName(m)+": "+(u.name||""),to:u.name||"",by:ME.name||op});toast("Salary of "+inr(k.net)+" marked paid");setTimeout(()=>prSlip(uid,m),300)}})}
function prSlip(uid,m){m=m||PR.m;const p=D.payroll?.["pay_"+uid+"_"+m];if(!p)return;const L=[["Monthly salary",p.sal],[`Days cut (${p.lop})`,-p.lopAmt],[`Extra shifts (${p.xtra})`,p.xAmt],["Bonus / addition",p.bonus],["Advance recovered",-p.advCut],["Other deduction",-p.oth]].filter(x=>num(x[1]));
 printHtml("Salary slip "+p.name+" "+m,`<div class="pg">${HDR}<h2 style="text-align:center;margin:10px 0">Salary slip · ${esc(prMName(m))}</h2>
 <p><b>${esc(p.name)}</b><br>Days worked: ${p.worked} of ${p.days}${p.note?"<br>Note: "+esc(p.note):""}</p>
 <table style="width:100%;border-collapse:collapse">${L.map(x=>`<tr><td style="padding:6px;border-bottom:1px solid #ccc">${esc(x[0])}</td><td style="padding:6px;border-bottom:1px solid #ccc;text-align:right">${x[1]<0?"− ":""}${inr(Math.abs(num(x[1])))}</td></tr>`).join("")}
 <tr><td style="padding:8px"><b>Net paid</b></td><td style="padding:8px;text-align:right"><b>${inr(p.net)}</b></td></tr></table>
 <p>Paid by ${esc(p.mode)} on ${esc(fd(p.on))}</p><div style="display:flex;justify-content:space-between;margin-top:60px"><div>Received by</div><div>For the hospital</div></div></div>`)}
function prCfgForm(){form({t:"Leave rule",ok:"Save",v:{leaves:String(prCfg().leaves??2)},f:[{k:"leaves",l:"Leaves allowed per month (no pay cut)",t:"num",req:1}],save:async r=>{await put("payroll",{id:"cfg",kind:"cfg",leaves:num(r.leaves)});toast("Saved")}})}
/* visiting doctors */
function prDocCalc(rule,m){const V=all("visits").filter(v=>v.doctor===rule.doc&&String(v.date||"").startsWith(m)&&v.st!=="cancelled"),A=all("admissions").filter(a=>a.doctor===rule.doc&&String(a.date||"").startsWith(m));
 const amt=V.length*num(rule.opd)+A.length*num(rule.ipd),pay=D.payroll?.["dpay_"+prSlug(rule.doc)+"_"+m];return {V,A,amt,pay}}
function prDocs(m){const R=prAll("drr").sort((a,b)=>String(a.doc).localeCompare(String(b.doc)));
 return `<p class="s" style="max-width:80ch">Counts every OPD patient seen by the doctor (cancelled visits left out) and every admission under them in the month. ${btn("prDrr","Add visiting doctor","","p")}</p>${R.map(r=>{const c=prDocCalc(r,m);
  return `<div class="card" style="margin:6px 0"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:baseline"><b>${esc(r.doc)}</b><span class="s">${inr(num(r.opd))} per OPD patient${num(r.ipd)?" · "+inr(num(r.ipd))+" per admission":""}</span>${c.pay?`<span class="tag g">Paid ${inr(num(c.pay.amt))} on ${esc(fd(c.pay.on))}</span>`:""}</div>
  <div class="s" style="margin-top:4px">${c.V.length} OPD patient${c.V.length===1?"":"s"}${num(r.ipd)||c.A.length?" · "+c.A.length+" admission"+(c.A.length===1?"":"s"):""} · <b>${inr(c.amt)}</b></div>
  <div class="row" style="margin-top:6px">${c.pay?"":btn("prDpay","Mark paid",r.id,c.amt?"p":"")}${btn("prDst","Statement",r.id)}${btn("prDrr","Edit rate",r.id)}</div></div>`}).join("")||"<p>No visiting doctors added yet.</p>"}`}
function prDrrForm(id){const r=id?D.payroll[id]:{opd:150,ipd:""};const docs=[...new Set([...(S.doctors||[]),...(r.doc?[r.doc]:[])])];
 form({t:id?"Visiting doctor · "+r.doc:"Add visiting doctor",ok:"Save",v:{doc:r.doc||docs[0]||"",opd:String(r.opd??""),ipd:String(r.ipd||"")},f:[{k:"doc",l:"Doctor",t:id?"html":"select",o:docs,h:id?`<p><b>${esc(r.doc)}</b></p>`:"",hint:"Doctors come from Settings → Doctors & prescriptions."},{k:"opd",l:"₹ per OPD patient",t:"num"},{k:"ipd",l:"₹ per admission (optional)",t:"num"}],
  save:async v=>{const doc=id?r.doc:v.doc;if(!doc)return "Add the doctor in Settings first.";if(!id&&D.payroll["drr_"+prSlug(doc)])return "This doctor is already added. Use Edit rate.";await put("payroll",{id:id||"drr_"+prSlug(doc),kind:"drr",doc,opd:num(v.opd),ipd:num(v.ipd)||""});toast("Saved")}})}
function prDpayForm(id){const r=D.payroll[id],m=PR.m,c=prDocCalc(r,m);
 form({t:"Pay "+r.doc+" · "+prMName(m),ok:"Mark paid",v:{amt:String(c.amt),mode:"Cash",on:today()},f:[{t:"html",k:"i",w:1,h:`<p class="s">${c.V.length} OPD × ${inr(num(r.opd))}${c.A.length&&num(r.ipd)?" + "+c.A.length+" admissions × "+inr(num(r.ipd)):""} = ${inr(c.amt)}</p>`},{k:"amt",l:"Amount paid ₹",t:"num",req:1},{k:"mode",l:"Paid by",t:"select",o:["Cash","UPI","Bank"]},{k:"on",l:"Paid on",t:"date",req:1},{k:"note",l:"Note",w:1},{k:"cash",l:"Paid from today's cash drawer (adds it to expenses)",t:"chk",w:1}],
  save:async v=>{const a=num(v.amt);if(!(a>0))return "Enter the amount.";await put("payroll",{id:"dpay_"+prSlug(r.doc)+"_"+m,kind:"dpay",doc:r.doc,m,opdN:c.V.length,ipdN:c.A.length,calc:c.amt,amt:a,mode:v.mode,on:v.on,note:(v.note||"").trim()});
   if(v.cash&&v.mode==="Cash")await put("expenses",{date:today(),t:nowT(),amt:a,cat:"Doctor payout",item:r.doc+" "+prMName(m),to:r.doc,by:ME.name||op});toast("Payout of "+inr(a)+" marked paid")}})}
function prDst(id){const r=D.payroll[id],m=PR.m,c=prDocCalc(r,m),p=c.pay;const V=[...c.V].sort((a,b)=>a.date<b.date?-1:1);
 printHtml("Statement "+r.doc+" "+m,`<div class="pg">${HDR}<h2 style="text-align:center;margin:10px 0">Visiting doctor statement · ${esc(prMName(m))}</h2><p><b>${esc(r.doc)}</b></p>
 <table style="width:100%;border-collapse:collapse;font-size:12px"><tr><th style="text-align:left;border-bottom:1px solid #000">Date</th><th style="text-align:left;border-bottom:1px solid #000">Patient</th><th style="text-align:left;border-bottom:1px solid #000">Type</th></tr>
 ${V.map(v=>`<tr><td>${esc(fd(v.date))}</td><td>${esc(P(v.pid).name)}</td><td>OPD</td></tr>`).join("")}${c.A.map(a=>`<tr><td>${esc(fd(a.date))}</td><td>${esc(P(a.pid).name)}</td><td>Admission</td></tr>`).join("")}</table>
 <p style="margin-top:12px">${c.V.length} OPD × ${inr(num(r.opd))}${c.A.length&&num(r.ipd)?" + "+c.A.length+" admissions × "+inr(num(r.ipd)):""} = <b>${inr(c.amt)}</b></p>${p?`<p>Paid ${inr(num(p.amt))} by ${esc(p.mode)} on ${esc(fd(p.on))}</p>`:""}<div style="display:flex;justify-content:space-between;margin-top:50px"><div>Received by</div><div>For the hospital</div></div></div>`)}
document.addEventListener("change",e=>{if(e.target.id==="pr_m"){PR.m=e.target.value;render()}});

/* ---- Google review request after discharge: staff send a WhatsApp message; nothing goes out by itself ---- */
const REV_DAYS=10;
const revOk=()=>/^https:\/\/\S+$/.test(String(S.revLink||"").trim());
const revList=()=>{const t=today();return all("admissions").filter(a=>a.out&&a.out>=addD(t,-REV_DAYS)&&a.out<=t&&!a.rev&&(!a.outc||a.outc==="Discharged")&&String(P(a.pid).phone||"").replace(/\D/g,"").length>=10).sort((a,b)=>a.out<b.out?1:-1).filter((a,i,L)=>L.findIndex(x=>x.pid===a.pid)===i)};
function revText(a){const p=P(a.pid),l=String(S.revLink||"").trim(),bb=/^baby\b/i.test(String(p.name||"").trim()),n=bb?"your baby":String(p.name||"").trim().split(" ")[0],kn=bb?"ನಿಮ್ಮ ಮಗುವಿನ":n+" ಅವರ";
 return `Namaskara, thank you for choosing Teggi Hospital for ${n}${bb?"'s":"'s"} care. We hope ${n} is doing well.\nWe would be grateful if you could take a minute to share your experience on Google. It helps other families find us:\n${l}\n\nನಮಸ್ಕಾರ, ${kn} ಚಿಕಿತ್ಸೆಗೆ ತೆಗ್ಗಿ ಆಸ್ಪತ್ರೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಅನುಭವವನ್ನು Google ನಲ್ಲಿ ಹಂಚಿಕೊಳ್ಳಿ, ಇದು ಇತರ ಕುಟುಂಬಗಳಿಗೆ ಸಹಾಯವಾಗುತ್ತದೆ:\n${l}\n\nTeggi Hospital, Bilagi`}
function revSec(){const L=revList(),t=today(),sent=all("admissions").filter(a=>a.rev==="sent"&&String(a.revAt||"").slice(0,7)===t.slice(0,7)).length;
 if(!revOk())return isAdmin()?`<section class="sec"><h2>Google review requests</h2><p class="empty">Add your Google review link in Settings → Hospital to start asking discharged families for a review.</p></section>`:"";
 return `<section class="sec"><h2>Ask for a Google review, ${L.length}</h2><small>Families discharged in the last ${REV_DAYS} days. Ask everyone, not only happy families (Google's rule). ${sent} sent this month.</small>
 ${L.map(a=>{const p=P(a.pid);return `<div class="li"><span class="tok">${esc(sd(a.out))}</span><div>${ptBtn(a.pid)} <small>${esc(a.ward||"")}</small><div class="s">${esc(p.guard||"")} ${tel(p.phone)}</div></div><div class="row">${btn("revSend","WhatsApp",a.id,"p")}${btn("revSkip","Skip",a.id)}</div></div>`}).join("")||"<p class='empty'>Nobody to ask right now.</p>"}</section>`}
function revBanner(){if(!revOk()||!(isAdmin()||can("frontdesk")))return "";const n=revList().length;if(!n)return "";
 return `<div class="card" style="margin-bottom:12px"><b>${n} discharged famil${n===1?"y":"ies"} to ask for a Google review</b> ${btn("nav","Open",'calls')}</div>`}
async function revSend(id){const a=D.admissions[id];if(!a)return;const p=P(a.pid),ph="91"+String(p.phone).replace(/\D/g,"").slice(-10);
 window.open("https://wa.me/"+ph+"?text="+encodeURIComponent(revText(a)),"_blank","noopener");
 for(const x of all("admissions").filter(x=>x.pid===a.pid&&x.out&&!x.rev&&x.id!==id))await mut("admissions",x.id,d=>{d.rev="sent";d.revAt=today()+" "+nowT()});
 await mut("admissions",id,d=>{d.rev="sent";d.revAt=today()+" "+nowT();d.revBy=ME.name||op});toast("WhatsApp opened. Press send there.")}
async function revSkip(id){const a=D.admissions[id];if(a)for(const x of all("admissions").filter(x=>x.pid===a.pid&&x.out&&!x.rev&&x.id!==id))await mut("admissions",x.id,d=>{d.rev="skip"});await mut("admissions",id,d=>{d.rev="skip";d.revAt=today()+" "+nowT();d.revBy=ME.name||op});toast("Skipped")}

/* ---- Quality registers: incidents, hospital infections, biomedical waste, hand hygiene, monthly quality numbers ---- */
const QINC=["Medication error (wrong drug / dose / route / time)","Patient fall","Needle-stick / sharps injury (staff)","IV / cannula problem (extravasation, phlebitis)","Identification error or near-miss","Equipment failure","Transfusion reaction","Burn / injury (warmer, phototherapy, hot water)","Pressure sore","Violence / misbehaviour","Other"];
const QSEV=["Near-miss (caught before reaching patient)","No harm","Minor harm","Serious harm / death"];
const QHAI=["Neonatal sepsis after 48 h of stay","Line infection (umbilical / central / PICC)","Ventilator-associated pneumonia","Catheter urinary infection","Surgical site infection","Phlebitis / cannula site infection","Other hospital infection"];
const QBAG=[["yel","Yellow"],["red","Red"],["wht","White (sharps)"],["blu","Blue (glass)"]];
const QWARD=()=>[...new Set([...WARDS,"OPD","Lab","Pharmacy","Labour room / OT"])];
const Q={tab:"inc",m:today().slice(0,7)};
const qAll=k=>all("quality").filter(x=>x.kind===k);
const qMon=(L,m)=>L.filter(x=>String(x.d||"").startsWith(m));
const qMonths=()=>{const o=[],d=parse(today());for(let i=0;i<7;i++){const x=new Date(d.getFullYear(),d.getMonth()-i,1);o.push(x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0"))}return o};
const qMName=m=>parse(m+"-01").toLocaleDateString("en-IN",{month:"long",year:"numeric"});
const qPct=(a,b)=>b?(Math.round(a/b*1000)/10)+"%":"–";
function qBanner(){if(!D.quality||!isAdmin())return "";const o=qAll("inc").filter(x=>x.st!=="closed"),s=o.filter(x=>/^Serious/.test(x.sev));if(!o.length)return "";
 return `<div class="card warn" style="margin-bottom:12px"><b>${o.length} incident report${o.length>1?"s":""} to review${s.length?`, ${s.length} serious`:""}</b> ${btn("nav","Open quality registers","quality")}</div>`}
function qView(){if(!D.quality)return "<p>Loading…</p>";const T=[["inc","Incidents"],["hai","Infections"],["bmw","Biomedical waste"],["hh","Hand hygiene"],["num","Monthly numbers"]];
 const mon=`<select id="q_m">${qMonths().map(x=>`<option value="${x}"${x===Q.m?" selected":""}>${esc(qMName(x))}</option>`).join("")}</select>`;
 const body={inc:qIncTab,hai:qHaiTab,bmw:qBmwTab,hh:qHhTab,num:qNumTab}[Q.tab]||qIncTab;
 return `<h1 class="top">Quality registers</h1><p class="s" style="max-width:80ch">Safety logbooks for the hospital (NABH-style). Reporting a mistake or near-miss is to fix the system, not to blame the person.</p>
 <div class="row" style="margin:8px 0">${T.map(([k,l])=>btn("qTab",l,k,Q.tab===k?"p":"")).join("")}${mon}</div>${body(Q.m)}`}
document.addEventListener("change",e=>{if(e.target.id==="q_m"){Q.m=e.target.value;render()}});
/* incidents */
function qIncTab(m){const L=qMon(qAll("inc"),m).sort((a,b)=>(b.d+b.t)>(a.d+a.t)?1:-1),O=qAll("inc").filter(x=>x.st!=="closed"&&!String(x.d).startsWith(m));
 const row=x=>`<div class="card" style="margin:6px 0"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:baseline"><b>${esc(fd(x.d))} ${esc(x.t||"")}</b><span>${esc(x.type)}</span><span class="tag${/^Serious/.test(x.sev)?" r":""}">${esc(String(x.sev).split(" (")[0])}</span>${x.st==="closed"?`<span class="tag g">Closed</span>`:`<span class="tag">Open</span>`}</div>
  <div class="s">${esc(x.place||"")}${x.pt?" · patient: "+esc(x.pt):""} · reported by ${esc(x.by||"")}</div><div>${esc(x.what||"")}</div>${x.act?`<div class="s">Immediate action: ${esc(x.act)}</div>`:""}
  ${x.st==="closed"?`<div class="s">Cause: ${esc(x.cause||"")} · Fix: ${esc(x.fix||"")} · closed ${esc(fd(x.cAt||""))} by ${esc(x.cBy||"")}</div>`:isAdmin()?`<div class="row" style="margin-top:6px">${btn("qIncClose","Review and close",x.id)}</div>`:""}</div>`;
 return `<div class="row">${btn("qInc","Report an incident","","p")}</div>${O.length?`<h2 class="sec">Still open from earlier months (${O.length})</h2>${O.map(row).join("")}`:""}<h2 class="sec">${esc(qMName(m))}: ${L.length} report${L.length===1?"":"s"}</h2>${L.map(row).join("")||"<p class='empty'>No incidents reported this month.</p>"}`}
function qIncForm(){form({t:"Report an incident",ok:"Report",v:{d:today(),t:nowT(),sev:QSEV[1],place:WARDS[0]||""},f:[
 {k:"type",l:"What kind",t:"select",o:QINC,w:1},{k:"sev",l:"Harm",t:"select",o:QSEV,w:1},{k:"d",l:"Date",t:"date",req:1},{k:"t",l:"Time",t:"time"},
 {k:"place",l:"Where",t:"select",o:QWARD()},{k:"pt",l:"Patient (name or IP no., if any)"},
 {k:"what",l:"What happened",t:"area",w:1,req:1},{k:"act",l:"What was done straight away",t:"area",w:1}],
 save:async r=>{if(!String(r.what||"").trim())return "Describe what happened.";if(r.d>today())return "The date can't be in the future.";
  await put("quality",{kind:"inc",...r,what:r.what.trim(),act:(r.act||"").trim(),pt:(r.pt||"").trim(),st:"open",by:ME.name||op});toast("Incident reported. Thank you.")}})}
function qIncClose(id){const x=D.quality[id];form({t:"Review incident",ok:"Close incident",v:{},f:[{t:"html",k:"i",w:1,h:`<p><b>${esc(x.type)}</b>, ${esc(fd(x.d))}<br>${esc(x.what||"")}</p>`},{k:"cause",l:"Root cause",t:"area",w:1,req:1,hint:"Why it happened: process, workload, labelling, training, equipment…"},{k:"fix",l:"Corrective action",t:"area",w:1,req:1,hint:"What changes so it doesn't happen again."}],
 save:async r=>{if(!String(r.cause||"").trim()||!String(r.fix||"").trim())return "Fill in both the cause and the corrective action.";await mut("quality",id,d=>{d.cause=r.cause.trim();d.fix=r.fix.trim();d.st="closed";d.cAt=today();d.cBy=ME.name||op});toast("Incident closed")}})}
/* hospital-acquired infections */
const qAdmM=m=>all("admissions").filter(a=>String(a.date||"").startsWith(m));
function qHaiTab(m){const L=qMon(qAll("hai"),m).sort((a,b)=>b.d>a.d?1:-1),n=qAdmM(m).length;
 return `<div class="row">${btn("qHai","Record an infection","","p")}</div><p class="s">Only infections that started 48 hours or more after admission (hospital-acquired). ${esc(qMName(m))}: <b>${L.length}</b> in ${n} admission${n===1?"":"s"} = <b>${n?(Math.round(L.length/n*1000)/10):"–"} per 100 admissions</b>.</p>
 ${L.map(x=>{const a=D.admissions[x.aid];return `<div class="li"><span class="tok">${esc(sd(x.d))}</span><div>${a?ptBtn(a.pid)+` <small>${esc(a.ward||"")}${a.ip?" · "+esc(a.ip):""}</small>`:"<small>Admission not found</small>"}<div>${esc(x.type)}${x.org?" · "+esc(x.org):""}</div><div class="s">${esc(x.note||"")} · ${esc(x.by||"")}</div></div></div>`}).join("")||"<p class='empty'>No hospital infections recorded this month.</p>"}`}
function qHaiForm(){const t=today(),A=all("admissions").filter(a=>!a.out||a.out>=addD(t,-30)).sort((a,b)=>b.date>a.date?1:-1);if(!A.length){toast("No current or recent admissions.");return}
 form({t:"Record a hospital infection",ok:"Save",v:{d:t,aid:A[0].id},f:[{k:"aid",l:"Patient (admission)",t:"select",o:A.map(a=>[a.id,P(a.pid).name+" · "+(a.ward||"")+" · admitted "+fd(a.date)]),w:1},
  {k:"type",l:"Infection",t:"select",o:QHAI,w:1},{k:"d",l:"Date found",t:"date",req:1},{k:"org",l:"Organism (if culture positive)",ph:"e.g. Klebsiella, MRSA"},{k:"note",l:"Notes",w:1}],
  save:async r=>{const a=D.admissions[r.aid];if(!a)return "Pick the admission.";if(diff(a.date,r.d)<2)return "Started within 48 hours of admission: that is not counted as hospital-acquired.";if(r.d>today())return "The date can't be in the future.";
   await put("quality",{kind:"hai",...r,org:(r.org||"").trim(),note:(r.note||"").trim(),by:ME.name||op});toast("Infection recorded")}})}
/* biomedical waste */
function qBmwTab(m){const L=qMon(qAll("bmw"),m).sort((a,b)=>b.d>a.d?1:-1),tot=k=>L.reduce((s,x)=>s+num(x[k]),0),t=today(),td=D.quality["bmw_"+t];
 const kg=v=>(Math.round(num(v)*100)/100)+" kg";
 return `<div class="row">${btn("qBmw",td?"Edit today's entry":"Log today's waste","",td?"":"p")}${btn("qBmwPrint","Print month register")}</div>${td||m!==t.slice(0,7)?"":`<div class="warn">Today's waste is not logged yet.</div>`}
 <p class="s">${esc(qMName(m))} total: ${QBAG.map(([k,l])=>l+" "+kg(tot(k))).join(" · ")} · <b>${kg(QBAG.reduce((s,[k])=>s+tot(k),0))}</b> on ${L.length} day${L.length===1?"":"s"}</p>
 ${L.map(x=>`<div class="li"><span class="tok">${esc(sd(x.d))}</span><div>${QBAG.map(([k,l])=>`<span class="tag">${l} ${kg(x[k])}</span>`).join(" ")}<div class="s">Handed to ${esc(x.to||"–")} · ${esc(x.by||"")}</div></div>${btn("qBmw","Edit",x.d)}</div>`).join("")||"<p class='empty'>Nothing logged this month.</p>"}`}
function qBmwForm(d){d=d||today();const x=D.quality["bmw_"+d]||{},last=qAll("bmw").sort((a,b)=>b.d>a.d?1:-1)[0];
 form({t:"Biomedical waste · "+fd(d),ok:"Save",v:{yel:x.yel??"",red:x.red??"",wht:x.wht??"",blu:x.blu??"",to:x.to||last?.to||""},f:[...QBAG.map(([k,l])=>({k,l:l+" bag (kg)",t:"num"})),{k:"to",l:"Handed to (agency / vehicle)",w:1}],
  save:async r=>{if(!QBAG.some(([k])=>r[k]!==""&&r[k]!=null))return "Enter at least one weight (0 if none).";await put("quality",{id:"bmw_"+d,kind:"bmw",d,...Object.fromEntries(QBAG.map(([k])=>[k,num(r[k])])),to:(r.to||"").trim(),by:ME.name||op});toast("Waste logged")}})}
function qBmwPrint(){const m=Q.m,L=qMon(qAll("bmw"),m).sort((a,b)=>a.d>b.d?1:-1),tot=k=>L.reduce((s,x)=>s+num(x[k]),0);
 printHtml("Biomedical waste "+m,`<div class="pg">${HDR}<h2 style="text-align:center;margin:10px 0">Biomedical waste register · ${esc(qMName(m))}</h2><table style="width:100%;border-collapse:collapse;font-size:12px"><tr>${["Date",...QBAG.map(b=>b[1]+" (kg)"),"Handed to","Entered by"].map(h=>`<th style="border:1px solid #000;padding:4px">${h}</th>`).join("")}</tr>
 ${L.map(x=>`<tr><td style="border:1px solid #000;padding:4px">${esc(fd(x.d))}</td>${QBAG.map(([k])=>`<td style="border:1px solid #000;padding:4px;text-align:right">${num(x[k])}</td>`).join("")}<td style="border:1px solid #000;padding:4px">${esc(x.to||"")}</td><td style="border:1px solid #000;padding:4px">${esc(x.by||"")}</td></tr>`).join("")}
 <tr><td style="border:1px solid #000;padding:4px"><b>Total</b></td>${QBAG.map(([k])=>`<td style="border:1px solid #000;padding:4px;text-align:right"><b>${Math.round(tot(k)*100)/100}</b></td>`).join("")}<td colspan="2" style="border:1px solid #000"></td></tr></table><div style="margin-top:50px;text-align:right">Signature</div></div>`)}
/* hand hygiene */
function qHhTab(m){const L=qMon(qAll("hh"),m).sort((a,b)=>b.d>a.d?1:-1),o=L.reduce((s,x)=>s+num(x.obs),0),k=L.reduce((s,x)=>s+num(x.ok),0),W={};L.forEach(x=>{const w=W[x.ward]=W[x.ward]||[0,0];w[0]+=num(x.obs);w[1]+=num(x.ok)});
 return `<div class="row">${btn("qHh","Record an audit","","p")}</div><p class="s">Watch staff at the WHO 5 moments (before touching a patient, before a clean procedure, after body fluid, after touching a patient, after touching surroundings) and count how many cleaned their hands. ${esc(qMName(m))}: <b>${qPct(k,o)}</b> (${k} of ${o})${Object.keys(W).length>1?" · "+Object.entries(W).map(([w,v])=>esc(w)+" "+qPct(v[1],v[0])).join(" · "):""}</p>
 ${L.map(x=>`<div class="li"><span class="tok">${esc(sd(x.d))}</span><div>${esc(x.ward)} · <b>${qPct(num(x.ok),num(x.obs))}</b> <small>(${num(x.ok)} of ${num(x.obs)})</small><div class="s">${esc(x.note||"")}${x.note?" · ":""}${esc(x.by||"")}</div></div></div>`).join("")||"<p class='empty'>No audits this month. Aim for at least one a week.</p>"}`}
function qHhForm(){form({t:"Hand-hygiene audit",ok:"Save",v:{d:today(),ward:WARDS[0]||""},f:[{k:"d",l:"Date",t:"date",req:1},{k:"ward",l:"Ward",t:"select",o:QWARD()},{k:"obs",l:"Moments watched",t:"num",req:1},{k:"ok",l:"Hands cleaned correctly",t:"num",req:1},{k:"note",l:"Notes",w:1,ph:"e.g. missed mostly before touching the baby"}],
 save:async r=>{const o=num(r.obs),k=num(r.ok);if(!(o>0))return "Enter how many moments you watched.";if(k<0||k>o)return "Cleaned correctly must be between 0 and "+o+".";await put("quality",{kind:"hh",d:r.d,ward:r.ward,obs:o,ok:k,note:(r.note||"").trim(),by:ME.name||op});toast("Audit saved: "+qPct(k,o))}})}
/* monthly numbers from the IPD record */
function qNums(m){const A=qAdmM(m),O=all("admissions").filter(a=>String(a.out||"").startsWith(m)),oc=c=>O.filter(a=>a.outc===c).length,nicu=a=>/nicu|sncu/i.test(a.ward||"");
 const AA=all("admissions").filter(a=>a.out);const re=A.filter(a=>AA.some(b=>b.id!==a.id&&b.pid===a.pid&&b.out<=a.date&&diff(b.out,a.date)<=7)).length;
 const NO=O.filter(nicu),hai=qMon(qAll("hai"),m).length,hh=qMon(qAll("hh"),m),inc=qMon(qAll("inc"),m),bmw=qMon(qAll("bmw"),m);
 return [["Admissions",A.length],["Discharges (all outcomes)",O.length],["Deaths",oc("Death")+" ("+qPct(oc("Death"),O.length)+")"],["NICU deaths",NO.filter(a=>a.outc==="Death").length+" of "+NO.length+" NICU discharges ("+qPct(NO.filter(a=>a.outc==="Death").length,NO.length)+")"],
  ["LAMA / DAMA",oc("DAMA / LAMA")+" ("+qPct(oc("DAMA / LAMA"),O.length)+")"],["Referred out",oc("Referred out")+" ("+qPct(oc("Referred out"),O.length)+")"],["Readmitted within 7 days of discharge",re+" ("+qPct(re,A.length)+")"],
  ["Hospital infections",hai+" ("+(A.length?Math.round(hai/A.length*1000)/10:"–")+" per 100 admissions)"],["Incidents reported",inc.length+(inc.length?" ("+inc.filter(x=>/^Serious/.test(x.sev)).length+" serious, "+inc.filter(x=>/^Near/.test(x.sev)).length+" near-miss)":"")],
  ["Hand-hygiene compliance",qPct(hh.reduce((s,x)=>s+num(x.ok),0),hh.reduce((s,x)=>s+num(x.obs),0))+" ("+hh.length+" audit"+(hh.length===1?"":"s")+")"],["Biomedical waste",Math.round(bmw.reduce((s,x)=>s+QBAG.reduce((t,[k])=>t+num(x[k]),0),0)*100)/100+" kg on "+bmw.length+" days"]]}
function qNumTab(m){const N=qNums(m);return `<div class="row">${btn("qNumPrint","Print monthly report")}</div><p class="s">Worked out from admissions and the registers above. Discharges are counted by discharge date.</p><table style="border-collapse:collapse;width:100%;max-width:640px">${N.map(([l,v])=>`<tr style="border-bottom:1px solid var(--line)"><td style="padding:7px 6px">${esc(l)}</td><td style="padding:7px 6px"><b>${esc(String(v))}</b></td></tr>`).join("")}</table>`}
function qNumPrint(){const m=Q.m,N=qNums(m);printHtml("Quality report "+m,`<div class="pg">${HDR}<h2 style="text-align:center;margin:10px 0">Monthly quality report · ${esc(qMName(m))}</h2><table style="width:100%;border-collapse:collapse">${N.map(([l,v])=>`<tr><td style="border:1px solid #000;padding:6px">${esc(l)}</td><td style="border:1px solid #000;padding:6px"><b>${esc(String(v))}</b></td></tr>`).join("")}</table><div style="margin-top:50px;text-align:right">Medical Superintendent</div></div>`)}

/* ---- Morning summary on "My day": yesterday at a glance, lab reports still pending, biggest dues ---- */
const OVT={newfile:"new",newopd:"new",review:"review",visiting:"visiting doctor",night:"night"};
function ownMorning(){const t=today(),y=addD(t,-1),c=money(y,y),ex=r2(clExpAll().filter(e=>e.d===y).reduce((s,e)=>s+e.amt,0));
 const V=all("visits").filter(v=>v.date===y&&v.st!=="cancelled"),vt={};V.forEach(v=>{const k=OVT[v.type]||"other";vt[k]=(vt[k]||0)+1});
 const A=all("admissions").filter(a=>a.date===y),O=all("admissions").filter(a=>a.out===y),oc={};O.forEach(a=>{const k=a.outc||"Discharged";oc[k]=(oc[k]||0)+1});
 const L=all("labs").filter(l=>!l.void&&l.st!=="reported"&&l.date&&l.date<=t).sort((a,b)=>a.date<b.date?-1:1);
 const DU=dues().filter(b=>b.kind!=="pharmacy").sort((a,b)=>num(b.due)-num(a.due)).slice(0,5);
 const li=(h,s,a,id)=>`<button class="ol" ${a?`data-a="${a}" data-id="${esc(id)}"`:""}><div class="row"><b class="sp">${h}</b></div>${s?`<div class="s">${s}</div>`:""}</button>`;
 return `<details class="sec" open><summary><b>Yesterday</b> · ${esc(parse(y).toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"}))}</summary>
 <div class="og">${[[inr(c.h.tot+c.p.tot),"collected (hospital "+inr(c.h.tot)+" · pharmacy "+inr(c.p.tot)+")","g"],[inr(ex),"cash expenses",ex?"y":""],[V.length,"OPD"+(V.length?": "+Object.entries(vt).map(([k,n])=>n+" "+k).join(", "):"")],[A.length,"admitted"],[O.length,"discharged"+(O.length?": "+Object.entries(oc).map(([k,n])=>n+" "+k.toLowerCase()).join(", "):"")]].map(([v,l,cl])=>`<div class="ot ${cl||""}"><b>${v}</b><span>${esc(l)}</span></div>`).join("")}</div>
 ${A.length?`<div class="s" style="margin:6px 0 2px">Admitted yesterday</div>`+A.map(a=>li(esc(P(a.pid).name),esc(a.ward+" "+a.bed)+(a.dx?" · "+esc(a.dx):""),"ipd",a.id)).join(""):""}
 ${O.filter(a=>a.outc&&a.outc!=="Discharged").length?`<div class="s" style="margin:6px 0 2px">Not routine discharges</div>`+O.filter(a=>a.outc&&a.outc!=="Discharged").map(a=>li(esc(P(a.pid).name),esc(a.outc)+" · "+esc(a.ward),"ipd",a.id)).join(""):""}</details>
 <details class="sec"${L.length?" open":""}><summary><b>Lab reports pending, ${L.length}</b></summary>${L.slice(0,8).map(l=>li(esc(P(l.pid).name)+" · "+esc(l.test||""),"since "+esc(fd(l.date))+(diff(l.date,t)>=1?` · <b style="color:var(--bad)">${diff(l.date,t)} day${diff(l.date,t)>1?"s":""}</b>`:"")+" · "+esc(l.st||""),"nav","lab")).join("")||"<p class='s'>None pending.</p>"}${L.length>8?`<p class="s">and ${L.length-8} more</p>`:""}</details>
 <details class="sec"><summary><b>Biggest dues</b> · ${inr(dues().filter(b=>b.kind!=="pharmacy").reduce((s,b)=>s+num(b.due),0))} in all</summary>${DU.map(b=>li(esc(P(b.pid).name)+" · "+inr(num(b.due)),"bill "+esc(b.no||"")+" · "+esc(fd(b.date))+(diff(b.date,t)>7?` · ${diff(b.date,t)} days old`:""),"pt",b.pid)).join("")||"<p class='s'>No dues.</p>"}</details>`}

/* ---- Reports → Occupancy & stay: bed occupancy by ward (midnight census), length of stay, OPD busy days and hours ---- */
const OCC_WD=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
function occData(mon){const t=today(),dim=new Date(+mon.slice(0,4),+mon.slice(5,7),0).getDate(),m0=mon+"-01",last=mon===t.slice(0,7)?t:mon+"-"+String(dim).padStart(2,"0");
 const days=[];for(let d=m0;d<=last;d=addD(d,1))days.push(d);const n=days.length;
 const A=all("admissions"),W=[...new Set([...WARDS,...A.filter(a=>a.date<=last&&(!a.out||a.out>=m0)).map(a=>a.ward).filter(Boolean)])];
 const in_=(a,d)=>a.date<=d&&(!a.out||a.out>d);
 const ward=W.map(w=>{const bd=beds(w).length,occ=days.reduce((s,d)=>s+A.filter(a=>a.ward===w&&in_(a,d)).length,0),adm=A.filter(a=>a.ward===w&&String(a.date).startsWith(mon)).length,O=A.filter(a=>a.ward===w&&String(a.out||"").startsWith(mon)),los=O.map(a=>Math.max(1,diff(a.date,a.out)));
  return {w,bd,occ,pct:bd&&n?Math.round(occ/(bd*n)*1000)/10:null,adm,dis:O.length,alos:los.length?Math.round(los.reduce((s,x)=>s+x,0)/los.length*10)/10:null,peak:Math.max(0,...days.map(d=>A.filter(a=>a.ward===w&&in_(a,d)).length))}}).filter(x=>x.bd||x.occ||x.adm);
 const O=A.filter(a=>String(a.out||"").startsWith(mon)),los=O.map(a=>Math.max(1,diff(a.date,a.out))).sort((a,b)=>a-b);
 const totB=ward.reduce((s,x)=>s+x.bd,0),totO=ward.reduce((s,x)=>s+x.occ,0);
 const V=all("visits").filter(v=>String(v.date).startsWith(mon)&&v.st!=="cancelled"),wd=Array(7).fill(0),wdn=Array(7).fill(0),hr={};
 days.forEach(d=>wdn[parse(d).getDay()]++);V.forEach(v=>{wd[parse(v.date).getDay()]++;const h=String(v.time||"").slice(0,2);if(/^\d\d$/.test(h))hr[h]=(hr[h]||0)+1});
 return {mon,n,cur:mon===t.slice(0,7),ward,totB,totO,pct:totB&&n?Math.round(totO/(totB*n)*1000)/10:null,dis:O.length,alos:los.length?Math.round(los.reduce((s,x)=>s+x,0)/los.length*10)/10:null,med:los.length?los[Math.floor((los.length-1)/2)]:null,long:O.filter(a=>diff(a.date,a.out)>=10).length,
  opd:V.length,perDay:n?Math.round(V.length/n*10)/10:0,wd:wd.map((c,i)=>({d:OCC_WD[i],avg:wdn[i]?Math.round(c/wdn[i]*10)/10:0})),hr:Object.entries(hr).sort((a,b)=>a[0]<b[0]?-1:1)}}
const occH=h=>{const x=+h;return (x%12||12)+(x<12?" AM":" PM")};
function occBars(L,lab,val){const mx=Math.max(1,...L.map(val));return L.map(x=>`<div style="display:flex;align-items:center;gap:8px;margin:3px 0"><span style="width:58px;font-size:13px">${esc(lab(x))}</span><i style="display:block;height:14px;border-radius:4px;background:var(--acc,#0f766e);width:${Math.round(val(x)/mx*100)}%;min-width:2px;max-width:70%"></i><b style="font-size:13px">${val(x)}</b></div>`).join("")}
function repOccView(){const mon=REP.mon||today().slice(0,7),o=occData(mon),pc=v=>v==null?"–":v+"%",c=v=>v==null?"":v>=85?"r":v>=60?"g":"";
 const busyD=[...o.wd].sort((a,b)=>b.avg-a.avg)[0],busyH=[...o.hr].sort((a,b)=>b[1]-a[1])[0];
 return `<div class="ipfs"><label class="f ipf">Month<input type="month" id="rep_mon" value="${esc(mon)}"></label><div class="row" style="align-self:end">${btn("repOccPrint","Print report")}</div></div>
 ${o.cur?`<p class="s">Month in progress: counted up to today (${o.n} days).</p>`:""}
 ${kpis([[pc(o.pct),"bed occupancy, all wards",c(o.pct)],[o.alos==null?"–":o.alos+" d","average stay"+(o.med!=null?" · median "+o.med+" d":"")],[o.dis,"discharges"+(o.long?" · "+o.long+" stayed 10+ days":"")],[o.perDay,"OPD per day ("+o.opd+" in all)"]])}
 <h2 class="sec">By ward</h2><div class="scroll"><table><tr><th>Ward</th><th class="r">Beds</th><th class="r">Occupancy</th><th class="r">Bed-days used</th><th class="r">Most at once</th><th class="r">Admitted</th><th class="r">Discharged</th><th class="r">Avg stay</th></tr>
 ${o.ward.map(x=>`<tr><td>${esc(x.w)}</td><td class="r">${x.bd}</td><td class="r"><b style="color:${x.pct>=85?"var(--bad)":"inherit"}">${pc(x.pct)}</b></td><td class="r">${x.occ}</td><td class="r">${x.peak}${x.bd&&x.peak>x.bd?" ⚠":""}</td><td class="r">${x.adm}</td><td class="r">${x.dis}</td><td class="r">${x.alos==null?"–":x.alos+" d"}</td></tr>`).join("")}</table></div>
 <small>Occupancy = patients in a bed at midnight each night ÷ (beds × days). Above 85% means the ward is often full. Patients are counted in their current ward.</small>
 <div class="cols"><section class="sec"><h2>OPD by day of week</h2><p class="s">Average patients per day${busyD&&busyD.avg?" · busiest: "+busyD.d:""}</p>${occBars(o.wd.slice(1).concat(o.wd[0]),x=>x.d,x=>x.avg)}</section>
 <section class="sec"><h2>OPD by hour of arrival</h2><p class="s">${busyH?"Busiest hour: "+occH(busyH[0])+"–"+occH((+busyH[0]+1)%24):"No arrival times recorded."}</p>${occBars(o.hr,x=>occH(x[0]),x=>x[1])}</section></div>`}
function repOccPrint(){const mon=REP.mon||today().slice(0,7),o=occData(mon),nm=new Date(mon+"-01T00:00").toLocaleDateString("en-IN",{month:"long",year:"numeric"}),td='style="border:1px solid #000;padding:5px"';
 printHtml("Occupancy "+mon,`<div class="pg">${HDR}<h2 style="text-align:center;margin:10px 0">Bed occupancy & length of stay · ${esc(nm)}</h2>
 <p>Overall occupancy <b>${o.pct??"–"}%</b> · average stay <b>${o.alos??"–"} days</b> (median ${o.med??"–"}) · ${o.dis} discharges · OPD ${o.opd} (${o.perDay} per day)${o.cur?" · counted up to "+fd(today()):""}</p>
 <table style="width:100%;border-collapse:collapse;font-size:12px"><tr>${["Ward","Beds","Occupancy","Bed-days","Most at once","Admitted","Discharged","Avg stay (days)"].map(h=>`<th ${td}>${h}</th>`).join("")}</tr>
 ${o.ward.map(x=>`<tr><td ${td}>${esc(x.w)}</td><td ${td}>${x.bd}</td><td ${td}>${x.pct??"–"}%</td><td ${td}>${x.occ}</td><td ${td}>${x.peak}</td><td ${td}>${x.adm}</td><td ${td}>${x.dis}</td><td ${td}>${x.alos??"–"}</td></tr>`).join("")}</table>
 <p style="margin-top:10px">OPD average per day: ${o.wd.slice(1).concat(o.wd[0]).map(x=>x.d+" "+x.avg).join(" · ")}</p></div>`)}

/* ---- Housekeeping: beds cleaned after discharge, and a daily area checklist ticked by the nurse or supervisor in each morning and evening round.
   Records live in table quality: kind "hkcfg" (areas, tasks, cleaning staff), "hk" (one area done in one round), "bedcl" (a bed cleaned). ---- */
const HK_START="2026-12-25 00:00";
const HK_TASKS=["Floor mopped","Dusting and surfaces wiped","Bins emptied","Disinfected (beds, rails, handles)"];
let hkAdmOk="";
const HK={tab:"today",m:today().slice(0,7)};
const hkCfg=()=>{const c=(D.quality||{}).hkcfg||{};const def=[...new Set([...WARDS,"Labour room / OT","OPD and waiting area","Reception","Lab","Pharmacy","Toilets","Corridors and stairs"])];
 return {areas:(c.areas&&c.areas.length?c.areas:def),tasks:(c.tasks&&c.tasks.length?c.tasks:HK_TASKS),staff:c.staff||[]}};
const hkKey=s=>String(s).replace(/[^A-Za-z0-9]/g,"_");
/* two cleaning rounds a day: Morning (6 AM to 2 PM) and Evening (2 PM to midnight; after midnight still counts as the evening before) */
function hkShift(at){const s=at||nowS(),d=s.slice(0,10),h=s.slice(11,16);if(h<"06:00")return {d:addD(d,-1),sh:"Evening"};return {d,sh:h<"14:00"?"Morning":"Evening"}}
const hkRound=()=>{const c=hkShift();return HK.rd&&HK.rd.d===c.d?HK.rd:c};
const hkDone=(d,sh,a)=>(D.quality||{})["hk_"+d+"_"+sh+"_"+hkKey(a)];
/* flag areas still pending after 11 AM (morning round) or 6 PM (evening round) */
function hkLate(){const {sh}=hkShift(),h=nowS().slice(11,16);return sh==="Morning"?h>="11:00":(h>="18:00"||h<"06:00")}
function hkBedsWaiting(){const L=[];for(const W of WALL())for(const b of beds(W)){if(occ(W,b))continue;const s=bedSt(W,b);if(s&&s.st==="clean")L.push({W,b,s})}return L}
function hkBanner(){if(!D.quality)return "";const B=hkBedsWaiting(),{d,sh}=hkShift(),P=hkCfg().areas.filter(a=>!hkDone(d,sh,a));const late=hkLate()&&P.length;
 const DL=hkDeepJobs().filter(j=>hkDeepSt(j).late>0),FX=isAdmin()?hkFixOpen().filter(x=>diff(x.at.slice(0,10),today())>2):[];
 if(!B.length&&!late&&!DL.length&&!FX.length)return "";
 const parts=[B.length?`${B.length} bed${B.length>1?"s":""} waiting to be cleaned`:"",late?`${P.length} area${P.length>1?"s":""} not cleaned yet in the ${sh.toLowerCase()} round`:"",DL.length?`${DL.length} deep-cleaning job${DL.length>1?"s":""} overdue`:"",FX.length?`${FX.length} repair${FX.length>1?"s":""} open more than 2 days`:""].filter(Boolean);
 return `<div class="card warn" style="margin-bottom:12px"><b>Housekeeping:</b> ${parts.join(" · ")} ${btn("nav","Open housekeeping","hk")}</div>`}
function hkView(){if(!D.quality)return "<p>Loading…</p>";const T=[["today","Today"],["beds","Beds"],["deep","Deep cleaning"],["fix","Repairs"+(hkFixOpen().length?" ("+hkFixOpen().length+")":"")],["att","Attendance"],["month","Monthly register"],["setup","Areas and staff"]];
 const body={today:hkToday,beds:hkBeds,deep:hkDeep,fix:hkFix,att:hkAttTab,month:hkMonth,setup:hkSetup}[HK.tab]||hkToday;
 return `<h1 class="top">Housekeeping</h1><p class="s" style="max-width:80ch">The senior nurse or supervisor checks each area after it is cleaned and ticks it here. Cleaning staff do not need to use the app.</p>
 <div class="row" style="margin:8px 0">${T.filter(t=>t[0]!=="setup"||isAdmin()).map(([k,l])=>btn("hkTab",l,k,HK.tab===k?"p":"")).join("")}</div>${body()}`}
function hkToday(){const {d,sh}=hkRound(),C=hkCfg(),done=C.areas.filter(a=>hkDone(d,sh,a)).length,B=hkBedsWaiting(),cnt=r=>C.areas.filter(a=>hkDone(d,r,a)).length;
 return `${B.length?`<div class="card warn" style="margin:6px 0"><b>${B.length} bed${B.length>1?"s":""} waiting to be cleaned:</b> ${B.map(x=>btn("hkBed",x.W+" "+x.b,x.W+"|"+x.b)).join(" ")}</div>`:""}
 <div class="row" style="margin:10px 0 4px">${["Morning","Evening"].map(r=>btn("hkRd",r+" round · "+cnt(r)+"/"+C.areas.length,r,r===sh?"p":"")).join("")}</div>
 <h2 class="sec">${esc(fd(d))}, ${sh.toLowerCase()} round: ${done} of ${C.areas.length} areas done</h2>
 <div class="hkg" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px">${C.areas.map(a=>{const x=hkDone(d,sh,a);
  return `<button class="b" data-a="hkArea" data-id="${esc(a)}" style="min-height:78px;text-align:left;padding:10px 14px;color:var(--ink,#12302e);${x?"background:#e3f1e7;border:1px solid #7bb38a":"background:#fff;border:1px solid #dcd8cc;border-left:6px solid #d9822b"}"><b style="font-size:17px">${x?"✓ ":""}${esc(a)}</b><br><small>${x?`Done ${esc(String(x.at||"").slice(11,16))}${x.who?" · "+esc(x.who):""}${(x.miss||[]).length?` · <span style="color:#b3261e">${x.miss.length} task${x.miss.length>1?"s":""} not done</span>`:""}`:"Not done yet · tap when checked"}</small></button>`}).join("")}</div>`}
function hkAreaForm(a){const {d,sh}=hkRound(),C=hkCfg(),x=hkDone(d,sh,a);
 form({t:a+" · "+sh+" round",ok:x?"Save changes":"Mark cleaned",v:{tk:x?C.tasks.filter(t=>!(x.miss||[]).includes(t)):C.tasks,who:x?x.who:"",note:x?x.note:""},f:[
  {k:"tk",t:"checks",l:"Checked and done",o:C.tasks,w:1},
  {k:"who",l:"Cleaned by",t:C.staff.length?"select":"text",o:["",...C.staff],ph:"Name of cleaning staff"},
  {k:"note",l:"Note",ph:"e.g. Toilet tap leaking, told maintenance",w:1}],
  save:async r=>{const tk=r.tk||[];if(!tk.length)return "Tick at least one task, or close this if the area is not cleaned yet.";
   await put("quality",{id:"hk_"+d+"_"+sh+"_"+hkKey(a),kind:"hk",d,sh,area:a,miss:C.tasks.filter(t=>!tk.includes(t)),who:r.who||"",note:(r.note||"").trim(),at:nowS(),by:ME.name||op});toast(a+": cleaned")}})}
/* beds: the bed board sends a Cleaning bed here; marking it ready records how long it waited */
function hkBedReady(id){const [W,b]=id.split("|"),s=bedSt(W,b);if(occ(W,b)){toast("This bed now has a patient.");return}
 const C=hkCfg();form({t:W+", bed "+b+" · cleaned?",ok:"Cleaned, bed ready",v:{who:""},f:[{t:"html",k:"i",w:1,h:`<p>${s&&s.note?esc(s.note):"Bed marked for cleaning"}. Check the bed, mattress, rails and locker are cleaned and the linen is changed.</p>`},
  {k:"who",l:"Cleaned by",t:C.staff.length?"select":"text",o:["",...C.staff],ph:"Name of cleaning staff"}],
  save:async r=>{if(occ(W,b))return "This bed now has a patient.";const now=nowS(),from=hkLeft(W,b,s),mins=from?Math.max(0,Math.round((new Date(now.replace(" ","T"))-new Date(from.replace(" ","T")))/6e4)):null;
   await put("bedst",{id:bedKey(W,b),ward:W,bed:b,st:"ready",note:"",at:now,by:ME.name||op});
   await put("quality",{kind:"bedcl",d:now.slice(0,10),ward:W,bed:b,from:from||"",at:now,mins,who:r.who||"",by:ME.name||op});toast(W+", bed "+b+" is ready")}})}
function hkLeft(W,b,s){if(s&&!s.auto&&s.at)return s.at;const A=all("admissions").filter(a=>a.ward===W&&a.bed===b&&a.out).map(admEnd).sort();return A.pop()||""}
const hkMins=m=>m==null?"–":m<60?m+" min":Math.floor(m/60)+" h "+(m%60)+" min";
function hkBeds(){const B=hkBedsWaiting(),L=all("quality").filter(x=>x.kind==="bedcl").sort((a,b)=>b.at>a.at?1:-1),t=today(),td=L.filter(x=>x.d===t),M=L.filter(x=>x.d.startsWith(t.slice(0,7))&&x.mins!=null);
 const avg=M.length?Math.round(M.reduce((s,x)=>s+x.mins,0)/M.length):null;
 return `<h2 class="sec">Waiting to be cleaned (${B.length})</h2>${B.map(x=>{const f=hkLeft(x.W,x.b,x.s);return `<div class="li"><span class="tok">${esc(x.b)}</span><div><b>${esc(x.W)}, bed ${esc(x.b)}</b><div class="s">${esc(x.s.note||"")}${f?" · waiting "+hkMins(Math.round((Date.now()-new Date(f.replace(" ","T")))/6e4)):""}</div></div>${btn("hkBed","Cleaned, ready",x.W+"|"+x.b,"p")}</div>`}).join("")||"<p class='empty'>No beds waiting. All free beds are ready.</p>"}
 <h2 class="sec">Cleaned today (${td.length})</h2>${td.map(x=>`<div class="li"><span class="tok">${esc(x.bed)}</span><div>${esc(x.ward)}, bed ${esc(x.bed)} · ready ${esc(x.at.slice(11,16))} · took ${hkMins(x.mins)}<div class="s">${x.who?"Cleaned by "+esc(x.who)+" · ":""}checked by ${esc(x.by||"")}</div></div></div>`).join("")||"<p class='empty'>None yet today.</p>"}
 <p class="s">This month: ${M.length} bed${M.length===1?"":"s"} cleaned, average time from patient leaving to bed ready: <b>${hkMins(avg)}</b>.</p>`}
function hkMonth(){const m=HK.m,C=hkCfg(),L=all("quality").filter(x=>x.kind==="hk"&&String(x.d).startsWith(m)),n=new Date(+m.slice(0,4),+m.slice(5,7),0).getDate(),t=today();
 const last=m===t.slice(0,7)?+t.slice(8,10):n,slots=last*2*C.areas.length,missT=L.filter(x=>(x.miss||[]).length).length;
 const mon=`<select id="hk_m">${qMonths().map(x=>`<option value="${x}"${x===m?" selected":""}>${esc(qMName(x))}</option>`).join("")}</select>`;
 const per=C.areas.map(a=>{const k=L.filter(x=>x.area===a).length;return [a,k]});
 return `<div class="row">${mon}${btn("hkPrint","Print register")}</div><p class="s">${esc(qMName(m))}: <b>${L.length}</b> of ${slots} area-rounds ticked (${qPct(L.length,slots)})${missT?` · ${missT} with a task not done`:""}.</p>
 <table class="tbl" style="width:100%;max-width:640px"><tr><th>Area</th><th style="text-align:right">Rounds done</th><th style="text-align:right">Out of</th></tr>${per.map(([a,k])=>`<tr><td>${esc(a)}</td><td style="text-align:right">${k}</td><td style="text-align:right">${last*2}</td></tr>`).join("")}</table>`}
document.addEventListener("change",e=>{if(e.target.id==="hk_m"){HK.m=e.target.value;render()}});
function hkPrint(){const m=HK.m,C=hkCfg(),n=new Date(+m.slice(0,4),+m.slice(5,7),0).getDate(),L=all("quality").filter(x=>x.kind==="hk"&&String(x.d).startsWith(m));
 const cell=(d,a)=>["Morning","Evening"].map(sh=>{const x=L.find(y=>y.d===d&&y.sh===sh&&y.area===a);return x?((x.miss||[]).length?"½":"✓"):""}).join(" / ");
 const days=[...Array(n)].map((_,i)=>m+"-"+String(i+1).padStart(2,"0"));const td='style="border:1px solid #000;padding:3px;text-align:center"';
 printHtml("Housekeeping "+m,`<div class="pg">${HDR}<h2 style="text-align:center;margin:10px 0">Housekeeping register · ${esc(qMName(m))}</h2><p style="font-size:11px">Each cell: Morning / Evening round. ✓ all tasks done, ½ some tasks not done, blank not ticked.</p>
 <table style="width:100%;border-collapse:collapse;font-size:10px"><tr><th ${td}>Date</th>${C.areas.map(a=>`<th ${td}>${esc(a)}</th>`).join("")}</tr>${days.map(d=>`<tr><td ${td}>${+d.slice(8)}</td>${C.areas.map(a=>`<td ${td}>${cell(d,a)}</td>`).join("")}</tr>`).join("")}</table><div style="margin-top:40px;text-align:right">Supervisor signature</div></div>`)}
function hkSetup(){const C=hkCfg();return `<p class="s">Change the list of areas, the tasks checked in each area, and the names of cleaning staff (so the nurse can pick who cleaned).</p>
 <div class="card" style="margin:6px 0"><b>Areas (${C.areas.length})</b><div class="s">${C.areas.map(esc).join(" · ")}</div></div>
 <div class="card" style="margin:6px 0"><b>Tasks</b><div class="s">${C.tasks.map(esc).join(" · ")}</div></div>
 <div class="card" style="margin:6px 0"><b>Deep-cleaning jobs</b><div class="s">${hkDeepJobs().map(j=>esc(j.n)+" (every "+num(j.e)+" days)").join(" · ")}</div></div>
 <div class="card" style="margin:6px 0"><b>Cleaning staff</b><div class="s">${C.staff.map(esc).join(" · ")||"None added yet"}</div></div>
 <div class="row">${btn("hkCfg","Edit areas, tasks and staff","","p")}</div>`}
function hkCfgForm(){const C=hkCfg();form({t:"Housekeeping setup",ok:"Save",v:{areas:C.areas.join("\n"),tasks:C.tasks.join("\n"),staff:C.staff.join("\n"),deep:hkDeepJobs().map(j=>j.n+" | "+num(j.e)).join("\n")},f:[
 {k:"areas",l:"Areas, one per line",t:"area",w:1},{k:"tasks",l:"Tasks checked in every area, one per line",t:"area",w:1},{k:"staff",l:"Cleaning staff names, one per line",t:"area",w:1,hint:"They also appear in Salaries & payouts, paid by the days marked present in Attendance."},{k:"deep",l:"Deep-cleaning jobs, one per line as: name | every how many days",t:"area",w:1}],
 save:async r=>{const sp=v=>[...new Set(String(v||"").split("\n").map(x=>x.trim()).filter(Boolean))];const areas=sp(r.areas),tasks=sp(r.tasks);if(!areas.length)return "Add at least one area.";if(!tasks.length)return "Add at least one task.";
  const deep=sp(r.deep).map(l=>{const [n,e]=l.split("|").map(x=>x.trim());return {n,e:num(e)||7}}).filter(j=>j.n);
  await put("quality",{id:"hkcfg",kind:"hkcfg",areas,tasks,staff:sp(r.staff),deep,by:ME.name||op});toast("Housekeeping setup saved")}})}
/* ---- deep cleaning schedule, repairs list, cleaning-staff attendance ---- */
const HK_DEEP=[["NICU deep cleaning and fumigation",7],["Labour room / OT fumigation",7],["PICU deep cleaning",7],["Pest control",30],["AC filters cleaned",30],["Water tank cleaned",90]];
const HK_FIXK=["Plumbing (tap, toilet, drain)","Electrical (light, fan, socket)","AC / cooling","Pests (rats, cockroaches, mosquitoes)","Furniture / bed / door","Wall, floor, ceiling","Other"];
const hkDeepJobs=()=>{const c=(D.quality||{}).hkcfg||{};return c.deep&&c.deep.length?c.deep:HK_DEEP.map(([n,e])=>({n,e}))};
function hkDeepSt(j){const L=all("quality").filter(x=>x.kind==="hkdeep"&&x.job===j.n).sort((a,b)=>b.d>a.d?1:-1),last=L[0],t=today();
 if(!last)return {L,last:null,due:t,late:0,cls:"r",txt:"Never recorded"};const due=addD(last.d,num(j.e)),late=diff(due,t);
 return {L,last,due,late,cls:late>0?"r":diff(t,due)<=2?"y":"g",txt:late>0?`Overdue by ${late} day${late>1?"s":""}`:late===0?"Due today":`Next due ${fd(due)}`}}
function hkDeep(){const J=hkDeepJobs();return `<p class="s">Weekly and monthly jobs. Tap a job when it has been done today.</p>${J.map(j=>{const s=hkDeepSt(j);
 return `<div class="li"><div style="flex:1"><b>${esc(j.n)}</b> <small>every ${num(j.e)} day${num(j.e)>1?"s":""}</small><div class="s">${s.last?`Last done ${esc(fd(s.last.d))}${s.last.who?" by "+esc(s.last.who):""}`:"Not done yet"} · <span class="tag ${s.cls}">${esc(s.txt)}</span></div></div>${btn("hkDeepDo","Mark done",j.n,s.cls==="r"?"p":"")}</div>`}).join("")}`}
function hkDeepForm(n){const C=hkCfg();form({t:n,ok:"Save",v:{d:today()},f:[{k:"d",l:"Done on",t:"date",req:1},{k:"who",l:"Done by",t:C.staff.length?"select":"text",o:["",...C.staff,"Outside agency"],ph:"Name or agency"},{k:"note",l:"Note",ph:"e.g. Fumigated with formalin, room closed 6 hours",w:1}],
 save:async r=>{if(r.d>today())return "The date can't be in the future.";await put("quality",{kind:"hkdeep",job:n,d:r.d,who:r.who||"",note:(r.note||"").trim(),by:ME.name||op});toast(n+": saved")}})}
const hkFixOpen=()=>all("quality").filter(x=>x.kind==="hkfix"&&x.st!=="fixed");
function hkFix(){const O=hkFixOpen().sort((a,b)=>a.at>b.at?1:-1),t=today(),F=all("quality").filter(x=>x.kind==="hkfix"&&x.st==="fixed").sort((a,b)=>b.fAt>a.fAt?1:-1).slice(0,15);
 const age=x=>diff(x.at.slice(0,10),t);
 return `<div class="row">${btn("hkFixNew","Report a problem","","p")}</div><h2 class="sec">Still to fix (${O.length})</h2>${O.map(x=>`<div class="li"><div style="flex:1"><b>${esc(x.area)}</b> · ${esc(x.cat)}${age(x)>2?` <span class="tag r">Open ${age(x)} days</span>`:age(x)?` <span class="tag">${age(x)} day${age(x)>1?"s":""}</span>`:""}<div>${esc(x.what)}</div><div class="s">Reported ${esc(fd(x.at.slice(0,10)))} ${esc(x.at.slice(11,16))} by ${esc(x.by||"")}</div></div>${btn("hkFixDone","Mark fixed",x.id)}</div>`).join("")||"<p class='empty'>Nothing waiting to be fixed.</p>"}
 <h2 class="sec">Fixed recently</h2>${F.map(x=>`<div class="li"><div><b>${esc(x.area)}</b> · ${esc(x.what)}<div class="s">Fixed ${esc(fd(x.fAt.slice(0,10)))}${x.fNote?" · "+esc(x.fNote):""} · ${esc(x.fBy||"")}</div></div></div>`).join("")||"<p class='empty'>None yet.</p>"}`}
function hkFixForm(){const C=hkCfg();form({t:"Report a problem",ok:"Report",v:{area:C.areas[0],cat:HK_FIXK[0]},f:[{k:"area",l:"Where",t:"select",o:C.areas},{k:"cat",l:"What kind",t:"select",o:HK_FIXK},{k:"what",l:"What is wrong",w:1,req:1,ph:"e.g. Toilet flush not working in General ward"}],
 save:async r=>{if(!String(r.what||"").trim())return "Write what is wrong.";await put("quality",{kind:"hkfix",area:r.area,cat:r.cat,what:r.what.trim(),st:"open",at:nowS(),by:ME.name||op});toast("Problem reported")}})}
function hkFixDoneForm(id){const x=D.quality[id];form({t:"Fixed: "+x.area,ok:"Mark fixed",v:{},f:[{t:"html",k:"i",w:1,h:`<p>${esc(x.what)}</p>`},{k:"note",l:"What was done (and cost, if any)",w:1}],
 save:async r=>{await mut("quality",id,d=>{d.st="fixed";d.fAt=nowS();d.fBy=ME.name||op;d.fNote=(r.note||"").trim()});toast("Marked fixed")}})}
/* attendance: the supervisor ticks which cleaning staff came; Salaries & payouts counts these days */
const hkAtt=d=>(D.quality||{})["hkatt_"+d];
function hkAttDays(name,m){return new Set(all("quality").filter(x=>x.kind==="hkatt"&&String(x.d).startsWith(m)&&(x.present||[]).includes(name)).map(x=>x.d))}
function hkAttTab(){const C=hkCfg(),d=HK.ad||today(),x=hkAtt(d),m=d.slice(0,7);if(!C.staff.length)return `<p class="empty">Add the cleaning staff names first${isAdmin()?" in Areas and staff":" (ask the administrator)"}.</p>`;
 const days=[...Array(7)].map((_,i)=>addD(today(),-i));
 return `<div class="row" style="margin:6px 0">${days.map(k=>btn("hkAd",(k===today()?"Today":sd(k))+(hkAtt(k)?" ✓":""),k,k===d?"p":"")).join("")}</div>
 <h2 class="sec">${esc(fd(d))}: ${x?`${(x.present||[]).length} of ${C.staff.length} present`:"not marked yet"}</h2>
 ${x?`<p class="s">Present: ${(x.present||[]).map(esc).join(", ")||"nobody"}${x.half&&x.half.length?" · half day: "+x.half.map(esc).join(", "):""} · marked by ${esc(x.by||"")}</p>`:""}
 <div class="row">${btn("hkAttMark",x?"Change attendance":"Mark attendance",d,"p")}</div>
 <h2 class="sec">${esc(qMName(m))}: days present</h2><table class="tbl" style="max-width:420px">${C.staff.map(n=>`<tr><td>${esc(n)}</td><td style="text-align:right"><b>${hkAttDays(n,m).size}</b></td></tr>`).join("")}</table>`}
function hkAttForm(d){const C=hkCfg(),x=hkAtt(d);form({t:"Attendance · "+fd(d),ok:"Save",v:{p:x?x.present:[]},f:[{k:"p",t:"checks",l:"Who came to work",o:C.staff,w:1}],
 save:async r=>{if(d>today())return "Can't mark a future day.";await put("quality",{id:"hkatt_"+d,kind:"hkatt",d,present:r.p||[],by:ME.name||op,at:nowS()});toast("Attendance saved: "+(r.p||[]).length+" present")}})}
/* cleaning staff appear in Salaries & payouts alongside staff with logins */
const hkPrUsers=()=>hkCfg().staff.map(n=>({id:"hk-"+prSlug(n),name:n,role:"Housekeeping",hk:1,active:true,created_at:""}));
const prAllU=()=>[...(PR.users||[]),...hkPrUsers()];
/* cleaning staff are counted only from the first day attendance was marked, so earlier days aren't cut */
const hkAttFirst=()=>all("quality").filter(x=>x.kind==="hkatt").map(x=>x.d).sort()[0]||today();

/* ---- Lab: WhatsApp report tracking, and kit / reagent stock ---- */
const LABX={unsent:false};
/* reports of OPD patients reported in the last 7 days that nobody has sent yet */
const labUnsent=()=>all("labs").filter(x=>x.st==="reported"&&!x.aid&&!x.waAt&&String(x.repAt||x.date).slice(0,10)>=addD(today(),-6)&&String(P(x.pid).phone||"").replace(/\D/g,"").length>=10);
async function labWaMark(ids,how){for(const id of ids){const l=D.labs[id];if(l&&!l.waAt)await mut("labs",id,d=>{d.waAt=nowS();d.waBy=ME.name||op;if(how)d.waHow=how})}}
function labWaTag(l){if(l.waAt)return `<span class="tag g">Sent ${esc(fd(l.waAt.slice(0,10)).slice(0,6))} ${esc(l.waAt.slice(11,16))}${l.waBy?" · "+esc(l.waBy):""}</span>`;
 if(l.aid)return "";return String(P(l.pid).phone||"").replace(/\D/g,"").length>=10?`<span class="tag y">Not sent yet</span>${btn("lwaMark","Mark sent",l.id)}`:`<span class="tag">No phone number</span>`}
function labWaBar(){const n=labUnsent().length;return `<div class="row" style="margin:4px 0 8px">${btn("lwaF",LABX.unsent?"Show all reported":"Not sent yet"+(n?" · "+n:""),"",LABX.unsent?"p":n?"o":"")}<small class="sp">OPD reports are marked sent when you tap Share or Open WhatsApp chat.</small></div>`}
/* ---- kits and reagents: stock by lot with expiry, reorder level, and tests done from each opened unit ---- */
const LK_UNITS=["Kit","Box","Bottle","Vial","Pack of strips","Cartridge"];
const lkAll=()=>all("quality").filter(x=>x.kind==="lkit").sort((a,b)=>a.n.localeCompare(b.n));
const lkQty=k=>(k.lots||[]).reduce((s,x)=>s+num(x.qty),0);
const lkLots=k=>(k.lots||[]).filter(x=>num(x.qty)>0).sort((a,b)=>String(a.exp||"9999").localeCompare(String(b.exp||"9999")));
/* tests done between one opening and the next */
function lkUsed(k,i){const O=k.opened||[],o=O[i];if(!o)return 0;const to=O[i+1]?O[i+1].at:"9999";const T=new Set((k.tests||[]).map(x=>x.toLowerCase()));
 return all("labs").filter(l=>T.has(String(l.test).toLowerCase())&&(l.st==="reported"||l.st==="entered")&&(()=>{const t=String(l.entAt||l.coll?.at||l.date);return t>=o.at&&t<to})()).length}
function lkStatus(k){const t=today(),q=lkQty(k),L=lkLots(k),out=[];
 if(num(k.min)&&q<=num(k.min))out.push(["r",q?`Low stock: ${q} left (reorder at ${num(k.min)})`:"Out of stock"]);
 for(const x of L){if(!x.exp)continue;const d=diff(t,x.exp);if(d<0)out.push(["r",`Lot ${x.lot||"–"} expired ${fd(x.exp)}`]);else if(d<=60)out.push(["y",`Lot ${x.lot||"–"} expires in ${d} day${d===1?"":"s"}`])}
 const O=k.opened||[],cur=O.length-1;if(cur>=0&&num(k.per)){const u=lkUsed(k,cur);if(u>=num(k.per)*0.9)out.push(["y",`Open ${k.unit||"kit"} nearly used: ${u} of ${num(k.per)} tests`])}
 return out}
const labKitAlerts=()=>lkAll().filter(k=>lkStatus(k).length);
function labKitBanner(){if(!D.quality||!(isAdmin()||can("lab")))return "";const A=labKitAlerts();if(!A.length)return "";
 return `<div class="card warn" style="margin-bottom:12px"><b>Lab kits and reagents:</b> ${A.slice(0,4).map(k=>esc(k.n)+" ("+esc(lkStatus(k)[0][1])+")").join(" · ")}${A.length>4?` and ${A.length-4} more`:""} ${btn("lkGo","Open lab stock")}</div>`}
function labKitView(){const K=lkAll();
 return `<div class="row">${btn("lkEdit","Add kit or reagent","","p")}${btn("lkPdf","Upload supplier invoice (PDF)")}<small class="sp">Receive stock by lot with its expiry. Tap “Open new” when you start a new ${"kit"}: the app then counts the tests done from it.</small></div>
 ${K.map(k=>{const S=lkStatus(k),L=lkLots(k),O=k.opened||[],cur=O.length-1,u=cur>=0?lkUsed(k,cur):0;
  const hist=O.slice(0,-1).map((o,i)=>({at:o.at,n:lkUsed(k,i)})).slice(-3).reverse();
  return `<div class="card" style="margin:8px 0"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:baseline"><b style="font-size:17px">${esc(k.n)}</b><span class="s">${lkQty(k)} ${esc((k.unit||"Kit").toLowerCase())}${lkQty(k)===1?"":"s"} in stock${num(k.per)?` · about ${num(k.per)} tests each`:""}</span></div>
   ${S.map(([c,t])=>`<span class="tag ${c}">${esc(t)}</span>`).join(" ")}
   <div class="s" style="margin-top:4px">${L.length?"Lots: "+L.map(x=>`${esc(x.lot||"–")} × ${num(x.qty)}${x.exp?" (exp "+esc(fd(x.exp))+")":""}`).join(", "):"No stock"}${(k.tests||[]).length?` · used for ${k.tests.map(esc).join(", ")}`:""}</div>
   ${cur>=0?`<div class="s">Open now: since ${esc(fd(O[cur].at.slice(0,10)))} (lot ${esc(O[cur].lot||"–")}) · <b>${u}</b> test${u===1?"":"s"} done${num(k.per)?" of about "+num(k.per):""}</div>`:""}
   ${hist.length?`<div class="s">Earlier ${esc((k.unit||"kit").toLowerCase())}s gave: ${hist.map(h=>`${h.n} tests (opened ${esc(fd(h.at.slice(0,10)).slice(0,6))})${num(k.per)&&h.n<num(k.per)*0.8?" <b style='color:var(--bad)'>low</b>":""}`).join(" · ")}</div>`:""}
   <div class="row" style="margin-top:6px">${btn("lkRecv","Receive stock",k.id,"p")}${btn("lkOpen","Open new",k.id)}${btn("lkDisc","Discard",k.id)}${btn("lkEdit","Edit",k.id)}</div></div>`}).join("")||"<p class='empty'>No kits added yet. Add your reagents, kits and strips with how many tests each gives.</p>"}`}
function lkEditForm(id){const k=id?D.quality[id]:{},tests=[...new Set([...(S.tests||[]).map(t=>t.n),...TM0.map(t=>t.n)])].sort();
 form({t:id?"Edit "+k.n:"Add kit or reagent",ok:"Save",v:{n:k.n||"",unit:k.unit||"Kit",per:k.per||"",min:k.min||"",tests:k.tests||[]},f:[
  {k:"n",l:"Name",req:1,ph:"e.g. CRP latex kit, Glucose reagent, Urine strips"},{k:"unit",l:"Comes as",t:"select",o:LK_UNITS},
  {k:"per",l:"Tests per unit (about)",t:"num",hint:"Lets the app warn when a kit gives fewer tests than it should."},{k:"min",l:"Reorder when stock falls to",t:"num"},
  {k:"tests",l:"Used for these tests",t:"checks",o:tests,w:1}],
  save:async r=>{const n=String(r.n||"").trim();if(!n)return "Enter the name.";const nid=id||"lkit_"+prSlug(n);if(!id&&D.quality[nid])return "A kit with this name is already added.";
   if(id)await mut("quality",id,d=>{d.n=n;d.unit=r.unit;d.per=num(r.per)||"";d.min=num(r.min)||"";d.tests=r.tests||[]});
   else await put("quality",{id:nid,kind:"lkit",n,unit:r.unit,per:num(r.per)||"",min:num(r.min)||"",tests:r.tests||[],lots:[],opened:[],log:[]});toast(n+" saved")}})}
function lkRecvForm(id){const k=D.quality[id];form({t:"Receive · "+k.n,ok:"Add to stock",v:{qty:"1",d:today()},f:[
  {k:"qty",l:"How many "+(k.unit||"kit").toLowerCase()+"s",t:"num",req:1},{k:"lot",l:"Lot / batch number"},{k:"exp",l:"Expiry date",t:"date"},
  {k:"cost",l:"Cost per unit ₹",t:"num"},{k:"sup",l:"Supplier"},{k:"d",l:"Received on",t:"date",req:1}],
  save:async r=>{const q=num(r.qty);if(!(q>0))return "Enter how many.";if(r.exp&&r.exp<today())return "This lot has already expired.";
   await mut("quality",id,d=>{d.lots=d.lots||[];const lot=String(r.lot||"").trim(),x=d.lots.find(y=>y.lot===lot&&y.exp===(r.exp||""));if(x)x.qty=num(x.qty)+q;else d.lots.push({lot,exp:r.exp||"",qty:q});
    (d.log=d.log||[]).push({t:"in",at:nowS(),d:r.d,qty:q,lot,exp:r.exp||"",cost:num(r.cost)||"",sup:(r.sup||"").trim(),by:ME.name||op})});toast(q+" added to "+k.n)}})}
function lkOpenForm(id){const k=D.quality[id],L=lkLots(k);if(!L.length){toast("No stock of "+k.n+". Receive stock first.");return}
 form({t:"Open new · "+k.n,ok:"Open",v:{lot:L[0].lot+"|"+L[0].exp},f:[{t:"html",k:"i",w:1,h:`<p class="s">Takes one ${esc((k.unit||"kit").toLowerCase())} out of stock. Lots expiring first are listed first.</p>`},
  {k:"lot",l:"Which lot",t:"select",o:L.map(x=>[x.lot+"|"+x.exp,`${x.lot||"(no lot no.)"}${x.exp?" · exp "+fd(x.exp):""} · ${num(x.qty)} left`])}],
  save:async r=>{const [lot,exp]=String(r.lot).split("|");const x=L.find(y=>y.lot===lot&&y.exp===exp);if(!x)return "Pick a lot.";if(exp&&exp<today())return "This lot has expired. Discard it instead.";
   await mut("quality",id,d=>{const y=d.lots.find(z=>z.lot===lot&&z.exp===exp);y.qty=num(y.qty)-1;(d.opened=d.opened||[]).push({at:nowS(),lot,by:ME.name||op});(d.log=d.log||[]).push({t:"open",at:nowS(),lot,qty:1,by:ME.name||op})});toast("New "+(k.unit||"kit").toLowerCase()+" opened")}})}
function lkDiscForm(id){const k=D.quality[id],L=lkLots(k);if(!L.length){toast("Nothing in stock to discard.");return}
 form({t:"Discard · "+k.n,ok:"Discard",v:{lot:L[0].lot+"|"+L[0].exp,qty:"1",why:"Expired"},f:[
  {k:"lot",l:"Which lot",t:"select",o:L.map(x=>[x.lot+"|"+x.exp,`${x.lot||"(no lot no.)"}${x.exp?" · exp "+fd(x.exp):""} · ${num(x.qty)} left`])},{k:"qty",l:"How many",t:"num",req:1},
  {k:"why",l:"Why",t:"select",o:["Expired","Damaged / leaked","Contaminated","Other"]}],
  save:async r=>{const [lot,exp]=String(r.lot).split("|"),q=num(r.qty),x=L.find(y=>y.lot===lot&&y.exp===exp);if(!x)return "Pick a lot.";if(!(q>0)||q>num(x.qty))return "You can discard 1 to "+num(x.qty)+".";
   await mut("quality",id,d=>{const y=d.lots.find(z=>z.lot===lot&&z.exp===exp);y.qty=num(y.qty)-q;(d.log=d.log||[]).push({t:"out",at:nowS(),lot,qty:q,why:r.why,by:ME.name||op})});toast(q+" discarded")}})}
/* ---- fill "Receive stock" from the supplier's invoice PDF, using the same reader as pharmacy purchases ---- */
function lkPdf(){const i=document.createElement("input");i.type="file";i.accept="application/pdf,.pdf";i.onchange=()=>{if(i.files[0])lkInvRead(i.files[0])};i.click()}
async function lkInvRead(file){if(file.size>15e6){toast("That file is too big for an invoice (over 15 MB).");return}
 toast("Reading "+file.name+"…");let pages=[],doc,ocr=false;
 try{const lib=await invPdfLib();doc=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;
  for(let p=1;p<=Math.min(doc.numPages,20);p++){const pg=await doc.getPage(p);const tc=await pg.getTextContent();pages.push(invLines(tc.items.map(x=>({str:x.str,x:x.transform[4],y:x.transform[5],w:x.width}))))}}
 catch(e){toast("Couldn't open this PDF. Use Receive stock on each kit instead.");return}
 const parseAll=P=>{let H=null,rows=[],warn=[],head=null;for(const L of P){const r=invParse(L,{gst:12,H});if(!head)head=r;if(r.H)H=r.H;rows.push(...r.rows);warn.push(...r.warn.filter(w=>!/couldn't find the medicine table|no medicine lines could be read/i.test(w)))}return {rows,warn,head}};
 let {rows,warn,head}=parseAll(pages);const chars=pages.flat().reduce((n,l)=>n+l.toks.reduce((m,t)=>m+t.s.length,0),0);
 if(!rows.length&&chars<120){ocr=true;try{const op=await invOcrPages(doc),r2=parseAll(op);pages=op;({rows,warn,head}=r2)}catch(e){toast("Couldn't read this scanned PDF (no internet, or the reader didn't load).");return}}
 if(!rows.length){toast("Couldn't find the item lines in this PDF. Use Receive stock on each kit, and send the PDF to Claude to add this layout.");return}
 const sel=invSeller(pages[0]||[],{own:[S.phGstin,S.gstin],all:pages.flat()});
 lkInvForm({rows,warn,ocr,file:file.name,inv:head.inv||"",idate:head.date||today(),sup:sel.name||""})}
/* match an invoice line to a kit: exact or same letters, else one name inside the other */
function lkMatch(name,K){const ns=K.map(k=>k.n),m=invMatch(name,ns);if(m)return K.find(k=>k.n===m);const n=invNorm(name);if(n.length<4)return null;
 const H=K.filter(k=>{const kn=invNorm(k.n);return kn.length>=4&&(n.includes(kn)||kn.includes(n))});return H.length===1?H[0]:null}
function lkInvForm(o){const K=lkAll(),R=o.rows.map(r=>({r,k:lkMatch(r.name,K)}));
 const kitSel=(i,k,nm)=>`<select name="lki_k_${i}" style="max-width:240px"><option value="__new">New: ${esc(nm)}</option><option value="__skip">Skip this line</option>${K.map(x=>`<option value="${esc(x.id)}"${k&&k.id===x.id?" selected":""}>${esc(x.n)}</option>`).join("")}</select>`;
 const inp=(n,v,t,w)=>`<input name="${n}" value="${esc(v??"")}" ${t?`type="${t}"`:""} style="width:${w}px">`;
 const tbl=`<div style="overflow-x:auto"><table class="tbl" style="font-size:14px"><tr><th>On the invoice → add to</th><th>Qty</th><th>Lot</th><th>Expiry</th><th>Cost ₹</th></tr>${R.map(({r,k},i)=>`<tr><td><small>${esc(r.name)}</small><br>${kitSel(i,k,r.name)}</td><td>${inp("lki_q_"+i,num(r.qty)+num(r.free||0),"number",56)}</td><td>${inp("lki_l_"+i,r.batch,"",86)}</td><td>${inp("lki_e_"+i,lkExpDate(r.exp),"date",140)}</td><td>${inp("lki_c_"+i,r.rate,"number",72)}</td></tr>`).join("")}</table></div>`;
 const newN=R.filter(x=>!x.k).length;
 form({t:"Lab stock from invoice",ok:"Add to stock",v:{sup:o.sup,inv:o.inv,d:o.idate},f:[
  {t:"html",k:"n",w:1,h:`<div class="card" style="margin:0 0 8px"><b>Read from ${esc(o.file)}: ${R.length} line${R.length>1?"s":""}.</b> Check each line against the invoice: which kit it is, quantity (free included), lot, expiry and cost.${newN?`<div class="s" style="margin-top:4px">${newN} line${newN>1?"s are":" is"} not matched to a kit you have. They will be added as new kits, unless you pick an existing kit or Skip.</div>`:""}${o.ocr?`<div class="bmsg y" style="margin-top:6px">This PDF is a scanned picture: check lot numbers carefully (0/O, 1/I, 5/S, 8/B).</div>`:""}${o.warn.length?`<div class="bmsg y" style="margin-top:6px">${o.warn.slice(0,6).map(esc).join("<br>")}</div>`:""}</div>`},
  {k:"sup",l:"Supplier"},{k:"inv",l:"Invoice number"},{k:"d",l:"Received on",t:"date",req:1},{t:"html",k:"t",w:1,h:tbl}],
  save:async r=>{const dl=lastDlg(),g=n=>(dl.querySelector(`[name="${n}"]`)||{}).value||"",t=today(),plan=[];
   for(let i=0;i<R.length;i++){const kid=g("lki_k_"+i);if(kid==="__skip")continue;const q=num(g("lki_q_"+i)),exp=g("lki_e_"+i);
    if(!(q>0))return `Line ${i+1} (${R[i].r.name}): enter the quantity, or choose Skip.`;if(exp&&exp<t)return `Line ${i+1} (${R[i].r.name}) has already expired. Choose Skip if you are returning it.`;
    plan.push({i,kid,q,lot:g("lki_l_"+i).trim(),exp,cost:num(g("lki_c_"+i))||""})}
   if(!plan.length)return "Every line is skipped. Nothing to add.";
   for(const x of plan){let id=x.kid;if(id==="__new"){const n=R[x.i].r.name.trim();id="lkit_"+prSlug(n);if(!D.quality[id])await put("quality",{id,kind:"lkit",n,unit:"Kit",per:"",min:"",tests:[],lots:[],opened:[],log:[]})}
    await mut("quality",id,d=>{d.lots=d.lots||[];const y=d.lots.find(z=>z.lot===x.lot&&z.exp===x.exp);if(y)y.qty=num(y.qty)+x.q;else d.lots.push({lot:x.lot,exp:x.exp,qty:x.q});
     (d.log=d.log||[]).push({t:"in",at:nowS(),d:r.d,qty:x.q,lot:x.lot,exp:x.exp,cost:x.cost,sup:(r.sup||"").trim(),inv:(r.inv||"").trim(),by:ME.name||op})})}
   const nn=plan.filter(x=>x.kid==="__new").length;toast(plan.length+" line"+(plan.length>1?"s":"")+" added to lab stock"+(nn?` · ${nn} new kit${nn>1?"s":""}: open Edit to set tests per kit and which tests use it`:""))}})}
/* invoice expiry "MM/YY" becomes the last day of that month, for the date box */
function lkExpDate(e){const m=String(e||"").match(/^(\d{2})\/(\d{2})$/);if(!m)return "";const y=2000+ +m[2],mo=+m[1],d=new Date(y,mo,0).getDate();return y+"-"+m[1]+"-"+String(d).padStart(2,"0")}

/* ---- Oxygen cylinders: full / in use / empty by type, low-stock warning, how long each cylinder lasted. Records in table quality:
   "o2cfg" (types with warning level, supplier), "o2st_<type>" (full and empty counts), "o2use" (one cylinder put on use), "o2log" (received, returned, corrected) ---- */
const O2={m:today().slice(0,7)};
const O2DEF=[{n:"Jumbo (D type)",min:3},{n:"Small (B type)",min:2}];
const o2Cfg=()=>{const c=(D.quality||{}).o2cfg||{};return {types:c.types&&c.types.length?c.types:O2DEF,sup:c.sup||""}};
const o2Id=n=>"o2st_"+prSlug(n);
const o2St=n=>(D.quality||{})[o2Id(n)]||{full:0,empty:0};
const o2Use=()=>all("quality").filter(x=>x.kind==="o2use"&&!x.end).sort((a,b)=>a.start>b.start?1:-1);
const o2Hrs=(a,b)=>Math.max(0,Math.round((new Date(String(b).replace(" ","T"))-new Date(String(a).replace(" ","T")))/36e5*10)/10);
const o2Dur=h=>h<24?h+" h":Math.floor(h/24)+" d "+Math.round(h%24)+" h";
/* warn only for types whose count has been set up (a record exists), so a fresh install doesn't shout "0 left" */
function o2Low(){return o2Cfg().types.filter(t=>(D.quality||{})[o2Id(t.n)]&&num(o2St(t.n).full)<=num(t.min))}
function o2Banner(){if(!D.quality)return "";const L=o2Low();if(!L.length)return "";
 return `<div class="card warn" style="margin-bottom:12px"><b>Oxygen:</b> ${L.map(t=>`only ${num(o2St(t.n).full)} full ${esc(t.n)} cylinder${num(o2St(t.n).full)===1?"":"s"} left`).join(" · ")}. Order more. ${btn("nav","Open oxygen","o2")}</div>`}
function o2View(){if(!D.quality)return "<p>Loading…</p>";const C=o2Cfg(),U=o2Use();
 return `<h1 class="top">Oxygen cylinders</h1><p class="s" style="max-width:80ch">Tap <b>Start a cylinder</b> when one is connected, and <b>Empty now</b> when it runs out. The counts and the warning keep themselves up to date.</p>
 <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px;margin:10px 0">${C.types.map(t=>{const s=o2St(t.n),u=U.filter(x=>x.type===t.n).length,low=num(s.full)<=num(t.min);
  return `<div class="card" style="${low?"border-left:6px solid var(--bad)":""}"><b style="font-size:17px">${esc(t.n)}</b>${low?` <span class="tag r">Low: order more</span>`:""}
   <div style="display:flex;gap:18px;margin-top:8px;text-align:center">${[["Full",num(s.full)],["In use",u],["Empty",num(s.empty)]].map(([l,v])=>`<div><div style="font-size:28px;font-weight:700">${v}</div><small>${l}</small></div>`).join("")}</div>
   <div class="s" style="margin-top:6px">Warning when full is ${num(t.min)} or less</div></div>`}).join("")}</div>
 <div class="row">${btn("o2Start","Start a cylinder","","p")}${btn("o2Recv","Received from supplier")}${isAdmin()?btn("o2Fix","Correct counts")+btn("o2Cfg","Types and warning levels"):""}</div>
 <h2 class="sec">In use now (${U.length})</h2>${U.map(x=>`<div class="li"><span class="tok">O₂</span><div style="flex:1"><b>${esc(x.where)}</b> · ${esc(x.type)}<div class="s">Started ${esc(fd(x.start.slice(0,10)).slice(0,6))} ${esc(x.start.slice(11,16))} by ${esc(x.by||"")} · running ${o2Dur(o2Hrs(x.start,nowS()))}</div></div>${btn("o2Empty","Empty now",x.id)}</div>`).join("")||"<p class='empty'>No cylinder marked in use.</p>"}
 ${o2Month()}`}
function o2Month(){const m=O2.m,C=o2Cfg(),Q=all("quality"),R=Q.filter(x=>x.kind==="o2log"&&x.t==="recv"&&String(x.d).startsWith(m)),E=Q.filter(x=>x.kind==="o2use"&&x.end&&x.end.startsWith(m));
 const mon=`<select id="o2_m">${qMonths().map(x=>`<option value="${x}"${x===m?" selected":""}>${esc(qMName(x))}</option>`).join("")}</select>`;
 const rows=C.types.map(t=>{const r=R.filter(x=>x.type===t.n),e=E.filter(x=>x.type===t.n),h=e.map(x=>o2Hrs(x.start,x.end)),avg=h.length?Math.round(h.reduce((a,b)=>a+b,0)/h.length*10)/10:null;
  return `<tr><td>${esc(t.n)}</td><td style="text-align:right">${r.reduce((a,x)=>a+num(x.qty),0)}</td><td style="text-align:right">${inr(r.reduce((a,x)=>a+num(x.qty)*num(x.cost),0))}</td><td style="text-align:right">${e.length}</td><td style="text-align:right">${avg==null?"–":o2Dur(avg)}</td></tr>`}).join("");
 const W={};for(const x of E)W[x.where]=(W[x.where]||0)+1;
 return `<h2 class="sec">Month summary</h2><div class="row">${mon}</div><table class="tbl" style="max-width:720px;width:100%"><tr><th>Type</th><th style="text-align:right">Received</th><th style="text-align:right">Cost</th><th style="text-align:right">Used up</th><th style="text-align:right">Average lasted</th></tr>${rows}</table>
 ${Object.keys(W).length?`<p class="s">Used up by area: ${Object.entries(W).sort((a,b)=>b[1]-a[1]).map(([k,v])=>esc(k)+" "+v).join(" · ")}</p>`:""}`}
document.addEventListener("change",e=>{if(e.target.id==="o2_m"){O2.m=e.target.value;render()}});
const o2Where=()=>[...new Set([...WARDS,"Labour room / OT","Emergency","Ambulance","Manifold (central line)"])];
function o2StartForm(){const C=o2Cfg();form({t:"Start a cylinder",ok:"Start",v:{type:C.types[0].n,where:WARDS[0]||""},f:[{k:"type",l:"Cylinder type",t:"select",o:C.types.map(t=>[t.n,t.n+" · "+num(o2St(t.n).full)+" full"])},{k:"where",l:"Where",t:"select",o:o2Where()},{k:"note",l:"Note",ph:"e.g. Bed N2, baby on CPAP",w:1}],
 save:async r=>{const s=o2St(r.type);if(num(s.full)<1)return "No full "+r.type+" cylinder in the count. If one is there, ask the administrator to correct the counts.";
  await o2Set(r.type,d=>{d.full=num(d.full)-1});await put("quality",{kind:"o2use",type:r.type,where:r.where,note:(r.note||"").trim(),start:nowS(),by:ME.name||op});toast(r.type+" started in "+r.where)}})}
async function o2Set(type,fn){const id=o2Id(type);if(D.quality[id])await mut("quality",id,fn);else{const d={id,kind:"o2st",type,full:0,empty:0};fn(d);await put("quality",d)}}
function o2EmptyForm(id){const x=D.quality[id];form({t:"Empty: "+x.where,ok:"Mark empty",v:{},f:[{t:"html",k:"i",w:1,h:`<p>${esc(x.type)} started ${esc(fd(x.start.slice(0,10)))} ${esc(x.start.slice(11,16))}. It ran for <b>${o2Dur(o2Hrs(x.start,nowS()))}</b>.</p><p class="s">Connect a full cylinder now if the patient still needs oxygen, then tap Start a cylinder.</p>`}],
 save:async()=>{await mut("quality",id,d=>{d.end=nowS();d.endBy=ME.name||op});await o2Set(x.type,d=>{d.empty=num(d.empty)+1});toast("Marked empty")}})}
function o2RecvForm(){const C=o2Cfg();form({t:"Cylinders received",ok:"Save",v:{type:C.types[0].n,d:today(),sup:C.sup},f:[{k:"type",l:"Cylinder type",t:"select",o:C.types.map(t=>t.n)},{k:"qty",l:"Full cylinders received",t:"num",req:1},{k:"ret",l:"Empty cylinders given back",t:"num"},
 {k:"cost",l:"Refill cost per cylinder ₹",t:"num"},{k:"sup",l:"Supplier"},{k:"ch",l:"Challan / bill number"},{k:"d",l:"Date",t:"date",req:1}],
 save:async r=>{const q=num(r.qty),rt=num(r.ret),s=o2St(r.type);if(!(q>0)&&!(rt>0))return "Enter how many full cylinders came, or empties given back.";if(rt>num(s.empty))return "Only "+num(s.empty)+" empty "+r.type+" in the count.";
  await o2Set(r.type,d=>{d.full=num(d.full)+q;d.empty=num(d.empty)-rt});await put("quality",{kind:"o2log",t:"recv",type:r.type,qty:q,ret:rt,cost:num(r.cost)||"",sup:(r.sup||"").trim(),ch:(r.ch||"").trim(),d:r.d,by:ME.name||op});toast(q+" full received"+(rt?", "+rt+" empty returned":""))}})}
function o2FixForm(){const C=o2Cfg(),v={};C.types.forEach((t,i)=>{v["f"+i]=String(num(o2St(t.n).full));v["e"+i]=String(num(o2St(t.n).empty))});
 form({t:"Correct cylinder counts",ok:"Save",v,f:[{t:"html",k:"i",w:1,h:`<p class="s">Count the cylinders physically and enter what is there. Cylinders in use are counted separately.</p>`},...C.types.flatMap((t,i)=>[{k:"f"+i,l:t.n+": full",t:"num"},{k:"e"+i,l:t.n+": empty",t:"num"}]),{k:"why",l:"Reason",ph:"e.g. Opening count",w:1}],
 save:async r=>{for(let i=0;i<C.types.length;i++){const t=C.types[i],s=o2St(t.n),f=num(r["f"+i]),e=num(r["e"+i]);if(f<0||e<0)return "Counts can't be negative.";if(f!==num(s.full)||e!==num(s.empty)){await o2Set(t.n,d=>{d.full=f;d.empty=e});await put("quality",{kind:"o2log",t:"fix",type:t.n,full:f,empty:e,was:[num(s.full),num(s.empty)],why:(r.why||"").trim(),d:today(),by:ME.name||op})}}toast("Counts saved")}})}
function o2CfgForm(){const C=o2Cfg();form({t:"Oxygen cylinder types",ok:"Save",v:{types:C.types.map(t=>t.n+" | "+num(t.min)).join("\n"),sup:C.sup},f:[{k:"types",l:"Types, one per line as: name | warn when full is this many or less",t:"area",w:1},{k:"sup",l:"Usual supplier"}],
 save:async r=>{const types=String(r.types||"").split("\n").map(l=>l.trim()).filter(Boolean).map(l=>{const [n,m]=l.split("|").map(x=>x.trim());return {n,min:num(m)}}).filter(t=>t.n);if(!types.length)return "Add at least one cylinder type.";
  await put("quality",{id:"o2cfg",kind:"o2cfg",types,sup:(r.sup||"").trim(),by:ME.name||op});toast("Saved")}})}

/* ---- Nursing notes by ticking: each option shows English · Kannada, the note is saved in English for doctors.
   Options marked "!" are warning signs: shown in red, and the form asks the nurse to inform the doctor. ---- */
const NN_GROUPS=[
 ["General condition · ಸಾಮಾನ್ಯ ಸ್ಥಿತಿ",[["Active, alert","ಚುರುಕಾಗಿದೆ"],["Sleeping comfortably","ಆರಾಮವಾಗಿ ನಿದ್ರಿಸುತ್ತಿದೆ"],["Lethargic","ಆಲಸ್ಯ, ಚಟುವಟಿಕೆ ಕಡಿಮೆ","!"],["Irritable, crying","ಕಿರಿಕಿರಿ, ಅಳುತ್ತಿದೆ"],["In pain","ನೋವು ಇದೆ"]]],
 ["Breathing · ಉಸಿರಾಟ",[["Breathing normal","ಉಸಿರಾಟ ಸಾಮಾನ್ಯ"],["Fast breathing","ವೇಗದ ಉಸಿರಾಟ","!"],["Chest retractions","ಎದೆ ಒಳಗೆಳೆತ","!"],["Grunting","ಗೊರಗೊರ ಶಬ್ದ","!"],["On oxygen","ಆಮ್ಲಜನಕದಲ್ಲಿದೆ"],["On CPAP","ಸಿಪ್ಯಾಪ್‌ನಲ್ಲಿದೆ"],["Apnoea episode","ಉಸಿರು ನಿಂತಿತು","!"],["SpO₂ dropped","ಆಮ್ಲಜನಕ ಮಟ್ಟ ಇಳಿಯಿತು","!"],["Nebulisation given","ನೆಬ್ಯುಲೈಸೇಶನ್ ನೀಡಲಾಗಿದೆ"],["Suction done","ಸಕ್ಷನ್ ಮಾಡಲಾಗಿದೆ"]]],
 ["Feeding · ಆಹಾರ",[["Breastfed well","ಚೆನ್ನಾಗಿ ಎದೆಹಾಲು ಕುಡಿದಿದೆ"],["Breast milk by paladai/spoon","ಪಾಲಡೈ/ಚಮಚದಿಂದ ಎದೆಹಾಲು"],["Tube feeds given","ಟ್ಯೂಬ್ ಮೂಲಕ ಆಹಾರ ನೀಡಲಾಗಿದೆ"],["Feeds tolerated","ಆಹಾರ ಹೊಂದಿಕೊಂಡಿದೆ"],["Eating well by mouth","ಬಾಯಿಂದ ಚೆನ್ನಾಗಿ ತಿನ್ನುತ್ತಿದೆ"],["Poor feeding","ಸರಿಯಾಗಿ ತಿನ್ನುತ್ತಿಲ್ಲ","!"],["Vomiting","ವಾಂತಿ","!"],["Aspirate in stomach","ಹೊಟ್ಟೆಯಲ್ಲಿ ಹಾಲು ಉಳಿದಿದೆ","!"],["Abdomen distended","ಹೊಟ್ಟೆ ಉಬ್ಬಿದೆ","!"],["Nil by mouth","ಬಾಯಿಂದ ಏನೂ ಕೊಡಬಾರದು"]]],
 ["Urine and stool · ಮೂತ್ರ ಮತ್ತು ಮಲ",[["Passed urine","ಮೂತ್ರ ಆಗಿದೆ"],["No urine","ಮೂತ್ರ ಆಗಿಲ್ಲ","!"],["Passed stool","ಮಲ ಆಗಿದೆ"],["Loose stools","ಭೇದಿ"],["Blood in stool","ಮಲದಲ್ಲಿ ರಕ್ತ","!"]]],
 ["Skin and temperature · ಚರ್ಮ ಮತ್ತು ತಾಪಮಾನ",[["Pink and warm","ಗುಲಾಬಿ ಬಣ್ಣ, ಬೆಚ್ಚಗಿದೆ"],["Pale","ಬಿಳುಚಿಕೊಂಡಿದೆ","!"],["Bluish (cyanosis)","ನೀಲಿ ಬಣ್ಣ","!"],["Jaundice","ಕಾಮಾಲೆ"],["Cold hands and feet","ಕೈಕಾಲು ತಣ್ಣಗಿದೆ","!"],["Fever","ಜ್ವರ"],["Rash","ದದ್ದು"],["Under warmer","ವಾರ್ಮರ್‌ನಲ್ಲಿದೆ"],["Under phototherapy, eyes covered","ಫೋಟೋಥೆರಪಿ, ಕಣ್ಣು ಮುಚ್ಚಲಾಗಿದೆ"],["Kangaroo care given","ಕಾಂಗರೂ ಆರೈಕೆ ನೀಡಲಾಗಿದೆ"]]],
 ["Care given · ನೀಡಿದ ಆರೈಕೆ",[["Medicines given as charted","ಚಾರ್ಟ್‌ನಂತೆ ಔಷಧಿ ನೀಡಲಾಗಿದೆ"],["IV fluids running as ordered","ಆದೇಶದಂತೆ ಐವಿ ದ್ರವ ಹೋಗುತ್ತಿದೆ"],["Cannula site clean","ಕ್ಯಾನುಲಾ ಜಾಗ ಸ್ವಚ್ಛವಾಗಿದೆ"],["Cannula site swollen or red","ಕ್ಯಾನುಲಾ ಜಾಗ ಊದಿದೆ/ಕೆಂಪಾಗಿದೆ","!"],["Cannula changed","ಕ್ಯಾನುಲಾ ಬದಲಾಯಿಸಲಾಗಿದೆ"],["Sample sent to lab","ಲ್ಯಾಬ್‌ಗೆ ಮಾದರಿ ಕಳುಹಿಸಲಾಗಿದೆ"],["Cord and eye care done","ಹೊಕ್ಕುಳು ಮತ್ತು ಕಣ್ಣಿನ ಆರೈಕೆ"],["Position changed","ಮಲಗುವ ಸ್ಥಾನ ಬದಲಾಯಿಸಲಾಗಿದೆ"],["Sponging done","ಸ್ಪಾಂಜ್ ಸ್ನಾನ ಮಾಡಿಸಲಾಗಿದೆ"]]],
 ["Events · ಘಟನೆಗಳು",[["Seizure","ಫಿಟ್ಸ್ (ಸೆಳೆತ)","!"],["Doctor informed","ವೈದ್ಯರಿಗೆ ತಿಳಿಸಲಾಗಿದೆ"],["Doctor saw the patient","ವೈದ್ಯರು ಪರೀಕ್ಷಿಸಿದರು"],["Parents counselled","ಪೋಷಕರಿಗೆ ಸಲಹೆ ನೀಡಲಾಗಿದೆ"],["Mother visited and fed","ತಾಯಿ ಬಂದು ಹಾಲುಣಿಸಿದರು"]]]
];
const NN_PEND=[["Feed due","ಆಹಾರ ಕೊಡಬೇಕಿದೆ"],["Medicine due","ಔಷಧಿ ಕೊಡಬೇಕಿದೆ"],["Sample to collect","ಮಾದರಿ ತೆಗೆಯಬೇಕಿದೆ"],["Report awaited","ವರದಿ ಬರಬೇಕಿದೆ"],["IV fluid bottle to change","ಐವಿ ಬಾಟಲ್ ಬದಲಿಸಬೇಕಿದೆ"],["Doctor review due","ವೈದ್ಯರು ನೋಡಬೇಕಿದೆ"],["Discharge planned","ಡಿಸ್ಚಾರ್ಜ್ ಯೋಜನೆ"]];
const NN_OVER=[["Stable","ಸ್ಥಿರವಾಗಿದೆ"],["Improving","ಸುಧಾರಿಸುತ್ತಿದೆ"],["No change","ಬದಲಾವಣೆ ಇಲ್ಲ"],["Worse","ಹದಗೆಟ್ಟಿದೆ"]];
const NN_WARN=new Set(NN_GROUPS.flatMap(g=>g[1].filter(o=>o[2]==="!").map(o=>o[0])));
const nnOpt=o=>[o[0],o[0]+" · "+o[1]];
function nnoteFormX(a,kind,n={}){const now=nowS(),h=+now.slice(11,13),sh=h>=9&&h<20?"Day (9 AM–8 PM)":"Night (8 PM–9 AM)",ho=kind==="Handover";let warned=false;
 form({t:(ho?"Shift handover":"Nursing note")+" · "+P(a.pid).name,ok:"Save",v:{ticks:n.ticks||[],pend:n.pendT||[],over:n.over||"",more:n.more||"",to:n.to||"",d:(n.at||now).slice(0,10),h:(n.at||now).slice(11),shift:n.shift||sh},
  f:[{t:"html",k:"i",w:1,h:`<p class="s" style="margin:0">Tap to open each heading and tick what you saw. No typing needed. · ಪ್ರತಿ ಶೀರ್ಷಿಕೆ ತೆರೆದು ಕಂಡದ್ದನ್ನು ಟಿಕ್ ಮಾಡಿ.</p>`},
   {k:"over",l:"Overall · ಒಟ್ಟಾರೆ",t:"select",o:[["","Choose · ಆಯ್ಕೆಮಾಡಿ"],...NN_OVER.map(nnOpt)],req:1},
   {k:"ticks",l:"What you saw and did · ನೀವು ಕಂಡದ್ದು ಮತ್ತು ಮಾಡಿದ್ದು",t:"checks",w:1,groups:NN_GROUPS.map(g=>[g[0],g[1].map(o=>[o[0],(o[2]==="!"?"⚠ ":"")+o[0]+" · "+o[1]])])},
   ...(ho?[{k:"pend",l:"Pending for next shift · ಮುಂದಿನ ಶಿಫ್ಟ್‌ಗೆ ಬಾಕಿ",t:"checks",w:1,o:NN_PEND.map(nnOpt)},{k:"to",l:"Handed over to · ಯಾರಿಗೆ ಹಸ್ತಾಂತರ",req:1}]:[]),
   {k:"more",l:"Anything else (optional, any language) · ಬೇರೆ ಏನಾದರೂ",t:"area",w:1},
   {k:"d",l:"Date",t:"date",req:1},{k:"h",l:"Time",t:"time",req:1},{k:"shift",l:"Shift",t:"select",o:["Day (9 AM–8 PM)","Night (8 PM–9 AM)"]}],
  save:async r=>{const at=r.d+" "+r.h;if(at>nowS())return "Time is in the future.";const T=r.ticks||[];
   if(!r.over)return "Choose Overall. · ಒಟ್ಟಾರೆ ಆಯ್ಕೆಮಾಡಿ.";if(!T.length&&!String(r.more||"").trim())return "Tick at least one item. · ಕನಿಷ್ಠ ಒಂದನ್ನು ಟಿಕ್ ಮಾಡಿ.";
   const W=T.filter(x=>NN_WARN.has(x));if((W.length||r.over==="Worse")&&!T.includes("Doctor informed")&&!warned){warned=true;return `Warning sign ticked${W.length?": "+W.join(", "):""}. Inform the duty doctor and tick “Doctor informed”, or press Save again. · ವೈದ್ಯರಿಗೆ ತಿಳಿಸಿ.`}
   await mut("admissions",a.id,z=>{const L=z.nnotes||(z.nnotes=[]),i=L.findIndex(y=>y.id===n.id),o={id:n.id||nid(),kind,at,by:n.by||ME.name||op,shift:r.shift,over:r.over,ticks:T,more:String(r.more||"").trim(),...(ho?{pendT:r.pend||[],to:(r.to||"").trim()}:{})};if(i>=0)L[i]=o;else L.push(o)});toast("Saved · ಉಳಿಸಲಾಗಿದೆ")}})}
/* the saved note, grouped by heading, warning signs in red */
function nnTickHtml(n){const T=new Set(n.ticks||[]),col=n.over==="Worse"?"var(--bad)":n.over==="Improving"?"#1B7A4B":"inherit";
 const rows=NN_GROUPS.map(g=>{const on=g[1].filter(o=>T.has(o[0]));return on.length?`<div><small>${esc(g[0].split(" · ")[0])}</small> ${on.map(o=>o[2]==="!"?`<b style="color:var(--bad)">${esc(o[0])}</b>`:esc(o[0])).join(", ")}</div>`:""}).join("");
 const known=new Set(NN_GROUPS.flatMap(g=>g[1].map(o=>o[0]))),other=[...T].filter(x=>!known.has(x));
 return `<div><small>Overall</small> <b style="color:${col}">${esc(n.over||"")}</b></div>${rows}${other.length?`<div><small>Other</small> ${other.map(esc).join(", ")}</div>`:""}${(n.pendT||[]).length?`<div><small>Pending</small> ${n.pendT.map(esc).join(", ")}</div>`:""}${n.more?`<div class="pre">${esc(n.more)}</div>`:""}${n.to?`<div><small>Handed over to</small> ${esc(n.to)}</div>`:""}`}

/* ---- Less typing everywhere: every free-text box remembers what was typed in it on this device and offers it back.
   One-line boxes get a drop-down of earlier entries; bigger boxes get tap-to-insert chips of the most used phrases.
   Names, phones, ID and invoice/batch numbers are never remembered. ---- */
const QH_KEY="hmsQH1",QH_SKIP=/^(name|nm|uhid|phone|ph|mob|ip|aad|pw|pass|user|email|gst|inv|batch|lot|labno|acc|upi|caller|to|ch|d|h|q)$/i;
const QH_SEED={rem:["No abnormality detected","Kindly correlate clinically","Repeat sample advised","Sample haemolysed, fresh sample requested"],
 note:["Called back, informed","Will come tomorrow","Number not reachable","Report ready, informed parent"],
 more:["Mother counselled about feeding","Kept warm, monitoring continued","Informed duty doctor, orders followed"],
 why:["Patient request","Doctor's advice","Wrong entry"]};
let QH=null;
function qhLoad(){if(QH)return QH;try{QH=JSON.parse(localStorage.getItem(QH_KEY)||"{}")}catch(e){QH={}}return QH}
function qhList(k,n){const h=qhLoad()[k]||{},seen=Object.entries(h).sort((a,b)=>b[1].c-a[1].c||b[1].t-a[1].t).map(x=>x[0]);
 for(const s of QH_SEED[k]||[])if(!seen.includes(s))seen.push(s);return seen.slice(0,n||40)}
const qhOk=(f)=>(!f.t||f.t==="text"||f.t==="area")&&!f.list&&!QH_SKIP.test(f.k)&&!f.noqh;
function qhRecord(o,r){try{const H=qhLoad(),now=Date.now();
 for(const f of o.f){if(!qhOk(f))continue;const v=String(r[f.k]||"").trim();if(!v||v.length>120||/^[\d\s+\-./]+$/.test(v))continue;
  const parts=f.t==="area"?v.split(/\s*;\s*/).filter(p=>p&&p.length<=80):[v];const m=H[f.k]||(H[f.k]={});
  for(const p of parts){const x=m[p]||(m[p]={c:0,t:0});x.c++;x.t=now}
  const keys=Object.keys(m);if(keys.length>60)keys.sort((a,b)=>m[a].c-m[b].c||m[a].t-m[b].t).slice(0,keys.length-60).forEach(z=>delete m[z])}
 localStorage.setItem(QH_KEY,JSON.stringify(H))}catch(e){}}
/* markup for one field: a datalist for one-line boxes, chips under bigger boxes */
function qhDl(f){const L=qhList(f.k);return L.length?`<datalist id="qh_${f.k}">${L.map(o=>`<option value="${esc(o)}">`).join("")}</datalist>`:""}
function qhChips(f){const L=qhList(f.k,8);return L.length?`<div class="qp" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${L.map(o=>`<button type="button" data-qp="${esc(f.k)}" data-v="${esc(o)}" style="min-height:34px;padding:4px 12px;border:1px solid var(--line,#DCD8CC);border-radius:99px;background:var(--card,#FFFDF8);font:inherit;font-size:13px;cursor:pointer;text-align:left">${esc(o.length>40?o.slice(0,38)+"…":o)}</button>`).join("")}</div>`:""}
document.addEventListener("click",e=>{const b=e.target.closest("[data-qp]");if(!b)return;e.preventDefault();const fm=b.closest("form"),el=fm&&fm.elements[b.dataset.qp];if(!el)return;
 const v=b.dataset.v,cur=el.value.trim();if(cur.split(/\s*;\s*/).includes(v))return;el.value=cur?cur+"; "+v:v;el.dispatchEvent(new Event("input",{bubbles:true}));el.focus()});

/* ---- Consumables: an admission kit goes once with the first pharmacy order of the stay; nurses order more disposables any time; one-tap kits. Admin edits kits and the list. ---- */
const CONS_DEF=[
 {n:"Admission kit",when:"admit",items:[["IV cannula 24G",1],["Paediatric drip set (microdrip)",1],["Dosiflow",1],["Bed sheet",1],["Disposable syringe 2 mL",5]]},
 {n:"IV line again",when:"",items:[["IV cannula 24G",1],["Micropore tape",1]]},
 {n:"Nebulisation",when:"",items:[["Nebuliser mask (paediatric)",1]]},
 {n:"Feeding tube",when:"",items:[["Feeding tube 5 Fr",1],["Disposable syringe 10 mL",2]]},
 {n:"Suction",when:"",items:[["Suction catheter 6 Fr",2]]},
 {n:"Blood sample",when:"",items:[["Disposable syringe 2 mL",1],["Sample vial",1]]}
];
const DISP_DEF=["Disposable syringe 2 mL","Disposable syringe 5 mL","Disposable syringe 10 mL","IV cannula 24G","IV cannula 26G","Paediatric drip set (microdrip)","Dosiflow","Bed sheet","Micropore tape","Gloves (pair)","Cotton roll","Feeding tube 5 Fr","Suction catheter 6 Fr","Diapers"];
const dispList=()=>S.dispList&&S.dispList.length?S.dispList:DISP_DEF;
const consKits=()=>S.consKits&&S.consKits.length?S.consKits:CONS_DEF;
const CONS_C=[{k:"name",l:"Medicine / consumable",w:3,m:6},{k:"dose",l:"Dose, route, how often",w:2.2,m:4},{k:"qty",l:"Quantity",w:1,m:2}];
/* doses a day from the chart's frequency text (syringes for one day) */
function consPerDay(f){f=String(f||"").toUpperCase();const h=f.match(/Q\s*(\d+)\s*H|EVERY\s*(\d+)\s*H|(\d+)\s*HOURLY/);if(h){const n=+(h[1]||h[2]||h[3]);if(n>0)return Math.max(1,Math.round(24/n))}
 if(/QID|FOUR/.test(f))return 4;if(/TDS|TID|THRICE|THREE/.test(f))return 3;if(/BD|BID|TWICE|TWO/.test(f))return 2;return 1}
const consIV=m=>String(m.route||"").toUpperCase()==="IV"||/IV FLUID/i.test(m.type||"");
const consFluid=m=>/IV FLUID/i.test(m.type||"");
const consInj=m=>/^(IV|IM|SC)$/i.test(m.route||"")&&!consFluid(m);
/* rows for the indent: the chart's new orders, then the admission kit once per stay */
const consKitSent=a=>all("indents").some(i=>i.aid===a.id&&i.st!=="cancelled"&&(i.admKit||(i.items||[]).some(x=>/^Admission kit/.test(x.dose||""))));
function consRows(a,L){const rows=L.map(m=>({name:rxName(m),dose:[m.dose,m.route,m.freq].filter(Boolean).join(", "),qty:""}));
 if(!consKitSent(a))consKits().filter(k=>k.when==="admit").forEach(k=>k.items.forEach(([n,q])=>rows.push({name:n,dose:"Admission kit",qty:String(q||1)})));
 return rows.length?rows:[{}]}
function consKitBar(a){const M=a?(a.meds||[]).filter(m=>!m.stop):[];consKitBar.meds=M;
 return `${M.length?`<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:6px"><small style="font-weight:600">Next doses, from the chart:</small>${M.map((m,i)=>`<button type="button" class="b" data-creo="${i}" style="min-height:40px">+ ${esc(rxName(m))}</button>`).join("")}</div>`:""}<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><small style="font-weight:600">Add a kit:</small>${consKits().map((k,i)=>`<button type="button" class="b" data-ckit="${i}" style="min-height:40px">+ ${esc(k.n)}</button>`).join("")}${isAdmin()?`<button type="button" class="b" data-ckedit="1" style="min-height:40px">Edit kits</button>`:""}</div><small>The admission kit is added once, with the first order of the stay. For more disposables later, use “Order disposables”.</small>`}
document.addEventListener("click",e=>{const b=e.target.closest("[data-ckit],[data-ckedit],[data-creo]");if(!b)return;e.preventDefault();
 if(b.dataset.ckedit){consKitForm();return}
 if(b.dataset.creo){const m=(consKitBar.meds||[])[+b.dataset.creo],rb=b.closest("form")?.querySelector('[data-rows="items"] .rb');if(!m||!rb)return;
  [...rb.querySelectorAll(".rw")].forEach(w=>{const nm=w.querySelector('[data-k="name"]');if(nm&&!nm.value.trim())w.remove()});
  rb.insertAdjacentHTML("beforeend",rowH({c:CONS_C},{name:rxName(m),dose:[m.dose,m.route,m.freq].filter(Boolean).join(", "),qty:""}));const q=[...rb.querySelectorAll('[data-k="qty"]')].pop();q&&q.focus();return}
 const k=consKits()[+b.dataset.ckit],rb=b.closest("form")?.querySelector('[data-rows="items"] .rb');if(!k||!rb)return;
 [...rb.querySelectorAll(".rw")].forEach(w=>{const nm=w.querySelector('[data-k="name"]');if(nm&&!nm.value.trim())w.remove()});
 for(const [n,q] of k.items)rb.insertAdjacentHTML("beforeend",rowH({c:CONS_C},{name:n,dose:"Consumable · "+k.n,qty:String(q||1)}));
 rb.closest("form").dispatchEvent(new Event("input",{bubbles:true}));toast(k.n+" added")});
function consKitForm(){const K=consKits();
 form({t:"Consumable kits",ok:"Save kits",v:{txt:K.map(k=>`${k.n} | ${k.when||"tap"} | ${k.items.map(([n,q])=>n+" x "+(q||1)).join(", ")}`).join("\n")},f:[
  {t:"html",k:"i",w:1,h:`<p class="s">One kit per line: <b>name | when | item x quantity, item x quantity</b>.<br>When: <b>admit</b> (added once, with the first order after admission) or <b>tap</b> (only when a nurse taps the kit).<br>Use the same item names as in pharmacy stock, so they are found at issue.</p>`},
  {k:"txt",l:"Kits",t:"area",w:1,noqh:1}],
  save:async r=>{const out=[];for(const line of String(r.txt||"").split("\n").map(x=>x.trim()).filter(Boolean)){const [n,w,its]=line.split("|").map(x=>(x||"").trim());
    if(!n||!its)return "Each line needs a name, when, and items: "+line;const when=(w||"").toLowerCase();if(when&&!["admit","tap"].includes(when))return "“When” must be admit or tap: "+line;
    const items=its.split(",").map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(/^(.*?)\s*[x×]\s*(\d+)$/i);return m?[m[1].trim(),+m[2]||1]:[x,1]});out.push({n,when:when==="tap"?"":when,items})}
   if(!out.length)return "Add at least one kit.";const n={...S,consKits:out};await db.doc("settings/main").set(n);S=n;toast("Kits saved")}})}

/* nurses: order disposables any time during the stay */
function dispForm(a){const p=P(a.pid),D0=dispList();
 form({t:"Order disposables · "+p.name,ok:"Send to pharmacy",f:[
  {t:"html",k:"i",w:1,h:`<div><b>${esc(a.ward)}, bed ${esc(a.bed)}</b> · ${esc(a.ip||"")}</div><small>Enter the number needed. Leave the rest empty.</small>${isAdmin()?` <button type="button" class="b" data-dlist="1">Edit list</button>`:""}`},
  ...D0.map((n,i)=>({k:"d"+i,l:n,t:"num"})),
  {k:"other",t:"rows",l:"Anything else",add:"Add item",d:[{}],c:[{k:"name",l:"Item",w:3,m:7},{k:"qty",l:"Quantity",w:1,m:3}]},
  {k:"note",l:"Note to pharmacy",w:1,ph:"e.g. urgent"}],
  save:async r=>{const items=D0.map((n,i)=>({name:n,dose:"Disposable",qty:String(r["d"+i]||"").trim()})).filter(x=>num(x.qty)>0);
   const o=(r.other||[]).filter(x=>x.name);if(o.some(x=>!num(x.qty)))return "Enter the quantity for every extra item.";
   o.forEach(x=>items.push({name:x.name,dose:"Disposable",qty:String(x.qty)}));if(!items.length)return "Enter the number for at least one item.";
   await put("indents",{pid:a.pid,aid:a.id,ip:a.ip||"",ward:a.ward,bed:a.bed,at:nowS(),date:today(),by:ME.name||op,sentBy:ME.name||op,items,note:r.note||"",st:"pending",kind:"disp"});toast("Disposables sent to pharmacy")}})}
function dispListForm(){form({t:"Disposables list",ok:"Save list",v:{txt:dispList().join("\n")},f:[
  {t:"html",k:"i",w:1,h:`<p class="s">One item per line, in the order nurses should see them. Use the same names as in pharmacy stock.</p>`},{k:"txt",l:"Items",t:"area",w:1,noqh:1}],
  save:async r=>{const L=[...new Set(String(r.txt||"").split("\n").map(x=>x.trim()).filter(Boolean))];if(!L.length)return "Add at least one item.";
   const n={...S,dispList:L};await db.doc("settings/main").set(n);S=n;toast("List saved")}})}
document.addEventListener("click",e=>{const b=e.target.closest("[data-dlist]");if(!b)return;e.preventDefault();dispListForm()});

/* the doctor's first treatment order after admission goes straight to the pharmacy (with the admission kit); until the pharmacy issues it,
   more medicines the doctor writes join the same order. After that, nurses order next doses and disposables as needed. */
async function consAuto(aid,mid){try{const a=D.admissions[aid];if(!a||a.out)return "";const m=(a.meds||[]).find(x=>x.id===mid);if(!m||m.stop)return "";
 const L=all("indents").filter(i=>i.aid===aid&&i.st!=="cancelled"),first=L.find(i=>i.auto);
 const row={name:rxName(m),dose:[m.dose,m.route,m.freq].filter(Boolean).join(", "),qty:"",oid:m.id};
 if(!first){if(L.length)return "";const items=[row];
  consKits().filter(k=>k.when==="admit").forEach(k=>k.items.forEach(([n,q])=>items.push({name:n,dose:"Admission kit",qty:String(q||1)})));
  await put("indents",{pid:a.pid,aid,ip:a.ip||"",ward:a.ward,bed:a.bed,at:nowS(),date:today(),by:ME.name||op,sentBy:ME.name||op,items,note:"First treatment order · give to parents",st:"pending",auto:1});
  return "Added to the chart and sent to pharmacy with the admission kit"}
 if(first.st!=="pending")return "";
 await mut("indents",first.id,d=>{const it=d.items||(d.items=[]);const j=it.findIndex(x=>x.oid===m.id);if(j>=0)it[j]={...it[j],...row,qty:it[j].qty||""};else{const k=it.findIndex(x=>x.dose==="Admission kit");k>=0?it.splice(k,0,row):it.push(row)}d.at=nowS()});
 return "Added to the chart and to the first pharmacy order"}catch(e){return "Saved to the chart, but not sent to pharmacy. Use Send to pharmacy."}}

/* ---- Medicine round: one screen with every admitted patient's doses that are overdue or due now (or later today), bed by bed.
   Tapping a time opens the usual "given / not given" form. ---- */
let RND={w:"",f:"now"};
function rndChip(a,m,s){const g=gOf(a,m,s),st=slotSt(a,m,s),yd=s.slice(0,10)!==today();
 return `<button type="button" class="slot ${st}" data-a="igive" data-id="${esc(a.id+"|"+m.id+"|"+s)}">${yd?"Yest. ":""}${s.slice(11)}<small>${g?(g.st==="Given"?"✓ "+esc(g.at.slice(11)):esc(g.st.replace("Not given – ",""))):st==="late"?"overdue":st==="due"?"due now":"later"}</small></button>`}
function rndData(){const t=today(),y=addD(t,-1),now=Date.now();let late=0,due=0;
 const A=inAdm().filter(a=>!RND.w||a.ward===RND.w).sort((x,z)=>(x.ward+"|"+x.bed).localeCompare(z.ward+"|"+z.bed,undefined,{numeric:true}));
 const out=[],idle=[];
 for(const a of A){const meds=[];
  for(const m of a.meds||[]){const S2=[];
   for(const s of [...slots(m,y),...slots(m,t)]){const st=slotSt(a,m,s),mins=(tsd(s)-now)/6e4,yd=s.slice(0,10)===y;
    if(yd&&st!=="late")continue;
    const show=RND.f==="all"?true:RND.f==="next"?(st==="late"||st==="due"||(st==="up"&&mins<=240)):(st==="late"||st==="due");
    if(!show)continue;if(st==="late")late++;if(st==="due")due++;S2.push(s)}
   if(S2.length)meds.push({m,S2})}
  meds.length?out.push({a,meds}):idle.push(a)}
 return {out,idle,late,due}}
function roundView(){const {out,idle,late,due}=rndData(),W=[...new Set(inAdm().map(a=>a.ward))].sort();
 const chip=(k,v,l,cur)=>`<button type="button" class="b ${cur===v?"p":""}" data-a="${k}" data-id="${esc(v)}" style="min-height:40px">${esc(l)}</button>`;
 return `<section class="sec" id="rndv">${daBar()}<div class="row" style="gap:6px;flex-wrap:wrap">${chip("rndF","now","Overdue & due now",RND.f)}${chip("rndF","next","Next 4 hours",RND.f)}${chip("rndF","all","All of today",RND.f)}</div>
  ${W.length>1?`<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${chip("rndW","","All wards",RND.w)}${W.map(w=>chip("rndW",w,w,RND.w)).join("")}</div>`:""}
  <p style="margin:10px 0">${late?`<span class="tag r">${late} overdue</span> `:""}${due?`<span class="tag y">${due} due now</span> `:""}${!late&&!due?`<span class="tag">Nothing overdue or due now</span>`:""} <small>Tap a time to record it as given or not given.</small></p>
  ${out.map(({a,meds})=>{const p=P(a.pid);return `<div class="card" style="margin-bottom:10px"><div class="row" style="align-items:center"><span class="tok">${esc(a.bed||"")}</span><div class="sp"><b>${esc(p.name)}</b> <small>${esc(a.ward||"")} · ${esc(a.ip||"")}${p.allergy?` · <b style="color:var(--bad)">Allergy: ${esc(p.allergy)}</b>`:""}</small></div>${btn("ipd","Open",a.id)}</div>
   ${meds.map(({m,S2})=>`<div class="mar"><div class="mm"><b>${esc(rxName(m))}</b><div>${esc([m.dose,m.route,m.freq].filter(Boolean).join(" · "))}</div>${m.note?`<div class="s">${esc(m.note)}</div>`:""}</div><div class="ms">${S2.map(s=>rndChip(a,m,s)).join("")}</div></div>`).join("")}</div>`}).join("")||"<p class='empty'>No doses to show for this filter.</p>"}
  ${idle.length?`<p class="s">Nothing to give now: ${idle.map(a=>esc((a.bed||"")+" "+P(a.pid).name)).join(", ")}</p>`:""}</section>`}
setInterval(()=>{try{if(document.getElementById("rndv")&&!document.querySelector("dialog[open]"))render()}catch(e){}},60000);

/* ---- Unused medicines back to pharmacy: nurse sends sealed packs back (before discharge or when a drug is stopped);
   the pharmacist takes them back. Unbilled items come off the discharge pharmacy bill and go back into stock;
   anything already billed is returned on that bill (refund or less due). ---- */
function retAvail(a){const g={},I=all("indents").filter(x=>x.aid===a.id);
 for(const i of I.filter(x=>x.st==="issued"&&x.kind!=="ret"))for(const y of i.iss||[]){if(y.u==="tab"||!y.sid)continue;const o=g[y.sid]||(g[y.sid]={sid:y.sid,name:y.name,batch:y.batch||"",iss:0,back:0});o.iss=r2(o.iss+num(y.qty))}
 for(const i of I.filter(x=>x.kind==="ret"&&x.st==="pending"))for(const y of i.items||[]){const o=g[y.sid];if(o)o.back=r2(o.back+num(y.qty))}
 for(const b of all("bills").filter(b=>b.aid===a.id&&b.kind==="pharmacy"&&!b.void))for(const y of b.items||[]){const o=g[y.sid];if(o&&num(y.rq))o.back=r2(o.back+num(y.rq))}
 /* unbilled quantity already taken off the issued lines is no longer in iss, so it is not counted twice */
 return Object.values(g).map(o=>({...o,left:r2(o.iss-o.back)})).filter(o=>o.left>0)}
const retPending=a=>all("indents").some(x=>x.aid===a.id&&x.kind==="ret"&&x.st==="pending");
function retForm(a){const L=retAvail(a),p=P(a.pid);if(!L.length){toast("Nothing issued to this patient can be returned.");return}
 form({t:"Return unused · "+p.name,ok:"Send back to pharmacy",f:[
  {t:"html",k:"i",w:1,h:`<div><b>${esc(a.ward||"")}, bed ${esc(a.bed||"")}</b> · ${esc(a.ip||"")}</div><small>Enter the number of <b>sealed, unused</b> packs going back. Leave the rest empty. Opened vials and used items cannot go back.</small>`},
  ...L.map((x,k)=>({k:"r"+k,l:`${x.name} · ${x.batch} (can return up to ${x.left})`,t:"num",w:1})),
  {k:"note",l:"Note to pharmacy",w:1,list:["Patient discharged","Doctor stopped the medicine","Doctor changed the medicine","Extra supplied"]}],
  save:async r=>{const items=[];for(let k=0;k<L.length;k++){const q=num(r["r"+k]);if(!q)continue;if(q<0||q>L[k].left)return "Only "+L[k].left+" of "+L[k].name+" can go back.";items.push({sid:L[k].sid,name:L[k].name,batch:L[k].batch,qty:String(q),dose:"Return"})}
   if(!items.length)return "Enter the number for at least one item.";
   await put("indents",{pid:a.pid,aid:a.id,ip:a.ip||"",ward:a.ward,bed:a.bed,at:nowS(),date:today(),by:ME.name||op,sentBy:ME.name||op,items,note:r.note||"",st:"pending",kind:"ret"});toast("Return sent to pharmacy")}})}
function retCard(a){if(a.out)return "";const n=retAvail(a).length,w=retPending(a);if(!n&&!w)return "";
 return `<div class="warn">${w?"A return of unused medicines is waiting at the pharmacy. ":""}${n?`Before discharge, send sealed unused medicines back to the pharmacy so they come off the bill. ${btn("iret","Return unused",a.id,"p")}`:""}</div>`}
function retTake(i){const p=P(i.pid);
 form({t:"Take back · "+p.name,ok:"Take back",v:Object.fromEntries(i.items.map((x,k)=>["q"+k,String(x.qty)])),f:[
  {t:"html",k:"i",w:1,h:`<div class="s">${esc(i.ward||"")}, bed ${esc(i.bed||"")} · sent by ${esc(i.sentBy||i.by||"")}${i.note?" · <b>"+esc(i.note)+"</b>":""}</div><small>Check each pack is sealed and undamaged. Change the number if fewer came back.</small>`},
  ...i.items.map((x,k)=>({k:"q"+k,l:`${x.name} · ${x.batch} (nurse sent ${x.qty})`,t:"num",w:1}))],
  save:async r=>{const back=[];for(let k=0;k<i.items.length;k++){const q=num(r["q"+k]);if(q<0||q>num(i.items[k].qty))return "Not more than the nurse sent for "+i.items[k].name+".";if(q)back.push({...i.items[k],qty:q})}
   if(!back.length)return "Enter what came back, or use Refuse.";
   {const x=await db.doc("indents/"+i.id).get();if(!x.exists||x.data().st!=="pending")return "Someone already handled this return."}
   const got=[],billed=[];
   for(const x of back){let need=x.qty;
    for(const u of all("indents").filter(z=>z.aid===i.aid&&z.st==="issued"&&z.kind!=="ret"&&!z.billed).sort((z,w)=>z.at<w.at?1:-1)){if(need<=0)break;
     const have=r2((u.iss||[]).filter(y=>y.sid===x.sid&&y.u!=="tab").reduce((s,y)=>s+num(y.qty),0));if(!have)continue;const take=Math.min(have,need);
     await mut("indents",u.id,d=>{let n=take;for(const y of d.iss||[]){if(n<=0)break;if(y.sid!==x.sid||y.u==="tab")continue;const t=Math.min(num(y.qty),n);y.qty=r2(num(y.qty)-t);n=r2(n-t)}d.iss=(d.iss||[]).filter(y=>num(y.qty)>0)});need=r2(need-take)}
    const off=r2(x.qty-need);if(off>0){got.push({sid:x.sid,name:x.name,batch:x.batch,qty:off});await mut("stock",x.sid,s=>{s.qty=r4(num(s.qty)+off)})}
    if(need>0)billed.push({sid:x.sid,name:x.name,batch:x.batch,qty:need})}
   await mut("indents",i.id,d=>{d.st="returned";d.got=got;d.onBill=billed;d.doneAt=nowS();d.doneBy=ME.name||op});
   if(billed.length){const b=all("bills").find(b=>b.aid===i.aid&&b.kind==="pharmacy"&&!b.void&&(b.items||[]).some(y=>billed.some(z=>z.sid===y.sid)));
    toast((got.length?"Taken back and removed from the discharge bill. ":"")+"Already billed: "+billed.map(z=>z.name+" × "+z.qty).join(", ")+". Enter these on the bill's return.");
    if(b)setTimeout(()=>phRet(D.bills[b.id]),400)}
   else toast("Taken back into stock and removed from the discharge bill")}})}
function retNo(i){form({t:"Refuse return",ok:"Save",f:[{k:"why",l:"Reason",req:1,w:1,list:["Pack opened or damaged","Wrong batch","Not from this pharmacy"]}],
 save:async r=>{await mut("indents",i.id,d=>{d.st="refused";d.why=r.why;d.doneAt=nowS();d.doneBy=ME.name||op});toast("Return refused")}})}
{const _d=ipDis;ipDis=function(a,p){return retCard(a)+_d(a,p)}}

/* ---- Dose alerts by Web Push: they reach the nurse's phone even when the app is closed. Every 5 minutes a sender on the
   hospital's Supabase account (Edge Function "dose-alerts") looks for doses due in the next 15 minutes, or still not recorded
   15 minutes after their time, and alerts the nurses on the current shift who turned alerts on.
   Lock-screen text has bed, first name and number of doses only; drug names stay inside the app.
   Each device turns it on once (Medicine round → Turn on dose alerts). The administrator first creates the alert keys. ---- */
const DA_KEY="hmsDoseAlert";
const daOn=()=>{try{return localStorage.getItem(DA_KEY)==="on"}catch(e){return false}};
const daWho=()=>{try{return !!ME&&(can("nursing")||can("clinical")||isAdmin())}catch(e){return false}};
const daPerm=()=>typeof Notification!=="undefined"?Notification.permission:"unsupported";
const daPushOk=()=>"serviceWorker" in navigator&&"PushManager" in window&&daPerm()!=="unsupported";
const daB64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const daU8=s=>{s=String(s).replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
const daId=ep=>{let h=0;for(let i=0;i<ep.length;i++)h=(h*31+ep.charCodeAt(i))>>>0;return "ps_"+h.toString(36)+ep.length.toString(36)};
let DA_REG=null;
async function daSW(){if(DA_REG||!("serviceWorker" in navigator))return DA_REG;try{DA_REG=await navigator.serviceWorker.register("sw.js");await navigator.serviceWorker.ready}catch(e){DA_REG=null}return DA_REG}
function daGo(){const b=document.querySelector('#side [data-id="round"]');if(b)b.click()}
if("serviceWorker" in navigator)navigator.serviceWorker.addEventListener("message",e=>{if(e.data&&e.data.go==="round")daGo()});
setTimeout(()=>{try{if(/[?&]go=round/.test(location.search)){daGo();history.replaceState(null,"",location.pathname)}if(daOn())daSW()}catch(e){}},5000);
async function daEnable(){if(!daPushOk()){toast("This browser cannot get dose alerts. Use Chrome on Android, or add the app to the Home Screen on iPhone.");return}
 if(!S.vapidPub){toast("The administrator has to set up dose alerts first.");return}
 const p=await Notification.requestPermission();if(p!=="granted"){toast("Notifications are blocked. Allow them in the browser's site settings.");render();return}
 const r=await daSW();if(!r){toast("Could not start alerts on this device.");return}
 try{let sub=await r.pushManager.getSubscription();
  if(sub&&daB64(sub.options.applicationServerKey||new ArrayBuffer(0))!==S.vapidPub){await sub.unsubscribe();sub=null}
  if(!sub)sub=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:daU8(S.vapidPub)});
  const j=sub.toJSON(),id=daId(j.endpoint);
  await put("quality",{id,kind:"pushsub",endpoint:j.endpoint,keys:j.keys,uid:ME.id||"",name:ME.name||op,nurse:(can("nursing")&&!isAdmin())?1:0,dev:navigator.userAgent.slice(0,90),at:nowS(),off:0});
  try{localStorage.setItem(DA_KEY,"on");localStorage.setItem("hmsDAid",id)}catch(e){}
  toast("Dose alerts are on for this device");render()}catch(e){toast("Could not turn on alerts: "+(e&&e.message||e))}}
async function daDisable(){try{const r=await daSW(),sub=r&&await r.pushManager.getSubscription();if(sub){const id=daId(sub.endpoint);await sub.unsubscribe();if(D.quality&&D.quality[id])await mut("quality",id,d=>{d.off=1})}}catch(e){}
 try{localStorage.setItem(DA_KEY,"off")}catch(e){}toast("Dose alerts turned off on this device");render()}
async function daTest(){const id=(()=>{try{return localStorage.getItem("hmsDAid")}catch(e){return ""}})();
 try{const {data}=await SB.auth.getSession(),tok=data&&data.session&&data.session.access_token;
  const r=await fetch(TEGGI_CONFIG.url+"/functions/v1/dose-alerts?test=1",{method:"POST",headers:{"Content-Type":"application/json",apikey:TEGGI_CONFIG.key,Authorization:"Bearer "+tok},body:JSON.stringify({id})});
  const j=await r.json().catch(()=>({}));toast(j.ok?"Test alert sent. It should appear in a few seconds.":"Test failed: "+(j.error||r.status))}catch(e){toast("Test failed: "+(e&&e.message||e))}}
/* administrator: create the alert keys once. The public key goes into Settings; the private key is shown once,
   for the administrator to paste into Supabase (Edge Functions → Secrets). It is never stored in the app. */
async function daKeys(){if(!isAdmin())return;
 const kp=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign"]);
 const pub=daB64(await crypto.subtle.exportKey("raw",kp.publicKey)),priv=(await crypto.subtle.exportKey("jwk",kp.privateKey)).d;
 const box=(v,l)=>`<div style="margin:6px 0"><b>${l}</b><div class="row" style="gap:6px"><input readonly value="${esc(v)}" style="flex:1;font-family:monospace;font-size:13px"><button type="button" class="b" data-copy="${esc(v)}">Copy</button></div></div>`;
 form({t:"Set up dose alerts",ok:"I have saved both keys in Supabase",f:[{t:"html",k:"i",w:1,h:`${S.vapidPub?`<div class="warn">New keys replace the old ones: every phone must tap “Turn on dose alerts” again.</div>`:""}
  <ol style="padding-left:18px;margin:0">
   <li>Open <b>supabase.com</b> → your project <b>teggi-hms</b> → <b>Edge Functions</b> → <b>Secrets</b>.</li>
   <li>Add a secret named <b>VAPID_PUBLIC_KEY</b> and paste the public key.</li>
   <li>Add a secret named <b>VAPID_PRIVATE_KEY</b> and paste the private key.</li>
   <li>Tap <b>Save</b> in Supabase, then the button below.</li></ol>
  ${box(pub,"Public key")}${box(priv,"Private key (keep secret: do not send it on WhatsApp or take a photo)")}
  <small>The private key is shown only now and is not saved in the app. If you lose it, create new keys.</small>`}],
  save:async()=>{const n={...S,vapidPub:pub};await db.doc("settings/main").set(n);S=n;toast("Dose alerts are ready. Each nurse can now turn them on.")}})}
document.addEventListener("click",e=>{const b=e.target.closest("[data-copy]");if(!b)return;e.preventDefault();const v=b.dataset.copy;
 (navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>toast("Copied"),()=>{const i=b.parentNode.querySelector("input");i.select();toast("Selected: press Copy on your keyboard")})});
function daBar(){if(!daWho())return "";
 const adm=isAdmin()?` <button type="button" class="b" data-a="daKeys">${S.vapidPub?"New alert keys":"Set up dose alerts"}</button>`:"";
 if(!S.vapidPub)return isAdmin()?`<div class="warn">🔔 Dose alerts reach the nurses' phones even when the app is closed. Set them up once.${adm}</div>`:"";
 if(!daPushOk())return `<div class="warn">This browser cannot get dose alerts. Use Chrome on Android. On iPhone, first add the app to the Home Screen (Share → Add to Home Screen) and open it from there.${adm}</div>`;
 const p=daPerm();
 if(daOn()&&p==="granted")return `<div class="row" style="align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px"><span class="tag">🔔 Dose alerts on for this device</span><small class="sp">15 minutes before each dose, and again if not recorded. Works with the app closed, while you are on shift.</small><button type="button" class="b" data-a="daTest">Send test</button><button type="button" class="b" data-a="daOff">Turn off</button>${adm}</div>`;
 return `<div class="warn">🔔 Get an alert on this phone 15 minutes before each dose time, even when the app is closed. ${p==="denied"?"Notifications are blocked for this site: allow them in the browser's site settings, then tap the button. ":""}<button type="button" class="b p" data-a="daOn">Turn on dose alerts</button>${adm}</div>`}

/* ---- Menu by role: each staff role sees only its own menu items and opens on its own work page.
   Agreed defaults (26 Dec 2026); the administrator can change them in Permissions → "Menu for each role".
   Administrators always see everything. A role not listed here keeps the full menu its permissions allow. ---- */
const MENU_DEF={
 receptionist:["today","wards","ipdl","patients","fups","surg","calls","vacc","lab","money","tpa","refer","replies","closing"],
 nurse:["round","ho","ipdl","lab","hk","o2","equip","quality"],
 labtech:["lab","patients","equip"],
 pharmacist:["pharmacy","patients"]};
const MENU_START={receptionist:"today",nurse:"round",labtech:"lab",pharmacist:"pharmacy"};
const MENU_ROLES=[["receptionist","Receptionist"],["nurse","Nurse"],["labtech","Lab technician"],["pharmacist","Pharmacist"]];
const NAVKEYS=new Set(NAVG.flatMap(g=>g[1].map(x=>x[0])));
const MENU_NEW={nurse:["ho"]},MENU_GONE={nurse:["today","wards","patients"]};const menuList=r=>{let L=((S.menuRoles||{})[r]);if(!L)return MENU_DEF[r];if((S.menuV|0)<2&&MENU_GONE[r])L=L.filter(x=>!MENU_GONE[r].includes(x));const k=new Set(S.menuKnown||[]);return [...L,...(MENU_NEW[r]||[]).filter(x=>!k.has(x)&&!L.includes(x))]};
function menuOk(v){try{if(!ME||isAdmin()||!NAVKEYS.has(v))return true;const L=menuList(ME.role);return !L||L.includes(v)}catch(e){return true}}
function startView(){try{if(isAdmin())return innerWidth<720?"owner":"home";const s=(S.menuStart||{})[ME.role]||MENU_START[ME.role];if(s&&viewOk(s))return s;
 const f=NAVG.flatMap(g=>g[1].map(x=>x[0])).find(viewOk);return f||"patients"}catch(e){return "patients"}}
const ADMK=new Set(["exp","settings","users","duty","payroll","whatsapp","pkgs","drs","backups","crit","perms","activity","use"]);
function menuForm(){const items=NAVG.flatMap(g=>g[1]).filter(([k])=>!ADMK.has(k)).filter(([k])=>!["owner","home","reports","more"].includes(k));
 const lab=Object.fromEntries(items);
 form({t:"Menu for each role",ok:"Save menus",f:[
  {t:"html",k:"i",w:1,h:`<p class="s">Tick what each role sees in its menu. Staff also need the matching permission below to use a page. Dashboard, Reports and Records &amp; tools stay for the administrator only.</p>`},
  ...MENU_ROLES.flatMap(([r,l])=>[{k:"m_"+r,t:"checks",w:1,l:l+" menu",o:items.map(x=>x[1]),d:menuList(r).filter(k=>lab[k]).map(k=>lab[k])},
   {k:"s_"+r,t:"select",l:l+" opens on",o:items.map(x=>x[1]),d:lab[(S.menuStart||{})[r]||MENU_START[r]]}])],
  save:async x=>{const back=Object.fromEntries(items.map(([k,l])=>[l,k])),mr={},ms={};
   for(const [r,l] of MENU_ROLES){const L=(x["m_"+r]||[]).map(n=>back[n]).filter(Boolean);if(!L.length)return l+": tick at least one item.";
    const st=back[x["s_"+r]];if(!L.includes(st))return l+" opens on a page that is not ticked in its menu.";mr[r]=L;ms[r]=st}
   const n={...S,menuRoles:mr,menuStart:ms,menuKnown:items.map(x=>x[0]),menuV:2};await db.doc("settings/main").set(n);S=n;toast("Menus saved. Staff see them after they refresh.")}})}

/* ---- Kannada for staff screens (nurse, pharmacy, lab, reception). Each person picks English or ಕನ್ನಡ with the button
   at the top; the choice is kept on that phone or computer. Only fixed screen words are translated: patient names,
   medicine and test names, doses, numbers and anything typed stay as they are. Printouts are made in a separate
   frame and stay in English. Drop-down values stay English inside, so saved records do not change. ---- */
const KN={
"Shift handover":"ಶಿಫ್ಟ್ ಹಸ್ತಾಂತರ","Fever":"ಜ್ವರ","Add ticks":"ಟಿಕ್ ಮಾಡಿ","Edit ticks":"ಟಿಕ್ ಬದಲಿಸಿ","Handed over":"ಹಸ್ತಾಂತರಿಸಿದೆ","Received":"ಸ್ವೀಕರಿಸಿದೆ","Open handover":"ಹಸ್ತಾಂತರ ತೆರೆಯಿರಿ",
"Concerns":"ಕಾಳಜಿಗಳು","Child's activity":"ಮಗುವಿನ ಚಟುವಟಿಕೆ","Any new complaint":"ಯಾವುದೇ ಹೊಸ ತೊಂದರೆ","Poor feeding":"ಸರಿಯಾಗಿ ಹಾಲು/ಆಹಾರ ಸೇವಿಸುತ್ತಿಲ್ಲ","Vomiting":"ವಾಂತಿ","Loose stools":"ಭೇದಿ",
"Irritable / excessive cry":"ಕಿರಿಕಿರಿ / ಅತಿಯಾಗಿ ಅಳುವುದು","Nose block / mouth breathing":"ಮೂಗು ಕಟ್ಟಿದೆ / ಬಾಯಿಯಿಂದ ಉಸಿರಾಟ","Breathing difficulty":"ಉಸಿರಾಟದ ತೊಂದರೆ","Seizure":"ಫಿಟ್ಸ್ (ಸೆಳವು)",
"Low urine":"ಕಡಿಮೆ ಮೂತ್ರ","Cannula problem":"ಕ್ಯಾನುಲಾ ಸಮಸ್ಯೆ","Parents worried":"ಪೋಷಕರು ಆತಂಕದಲ್ಲಿದ್ದಾರೆ","Active, playful":"ಚುರುಕಾಗಿದೆ, ಆಟವಾಡುತ್ತಿದೆ","Less active":"ಕಡಿಮೆ ಚುರುಕು","Lethargic / drowsy":"ಮಂಕಾಗಿದೆ / ಮಂಪರು",
"Due next 12 h":"ಮುಂದಿನ 12 ಗಂಟೆಯಲ್ಲಿ ಕೊಡಬೇಕು","Missed / late":"ತಪ್ಪಿದ / ತಡವಾದ","Pending lab":"ಬಾಕಿ ಲ್ಯಾಬ್","IV fluid":"ಐವಿ ದ್ರವ","Vitals":"ವೈಟಲ್ಸ್","Earlier handovers":"ಹಿಂದಿನ ಹಸ್ತಾಂತರಗಳು",
"⚠ Watch closely (puts this patient at the top)":"⚠ ಹೆಚ್ಚು ಗಮನಿಸಿ (ಈ ರೋಗಿ ಮೇಲೆ ಕಾಣಿಸುತ್ತಾರೆ)","Short note (only if needed)":"ಚಿಕ್ಕ ಟಿಪ್ಪಣಿ (ಅಗತ್ಯವಿದ್ದರೆ ಮಾತ್ರ)","Shift handover is due.":"ಶಿಫ್ಟ್ ಹಸ್ತಾಂತರ ಸಮಯ ಆಗಿದೆ.",
"Cross-referrals":"ಕ್ರಾಸ್ ರೆಫರಲ್","Refer to specialist":"ತಜ್ಞರಿಗೆ ರೆಫರ್","Specialists":"ತಜ್ಞ ವೈದ್ಯರು","Specialist referrals":"ತಜ್ಞರ ರೆಫರಲ್‌ಗಳು","Record advice":"ಸಲಹೆ ದಾಖಲಿಸಿ","Edit advice":"ಸಲಹೆ ಬದಲಿಸಿ","All specialities":"ಎಲ್ಲಾ ವಿಭಾಗಗಳು","Waiting for specialist's date":"ತಜ್ಞರ ದಿನಾಂಕಕ್ಕೆ ಕಾಯುತ್ತಿದೆ","Open cross-referrals":"ಕ್ರಾಸ್ ರೆಫರಲ್ ತೆರೆಯಿರಿ","WhatsApp the specialist":"ತಜ್ಞರಿಗೆ ವಾಟ್ಸಾಪ್",
"Surgeries":"ಶಸ್ತ್ರಚಿಕಿತ್ಸೆಗಳು","Refer to surgeon":"ಶಸ್ತ್ರಚಿಕಿತ್ಸಕರಿಗೆ ರೆಫರ್","Waiting for date":"ದಿನಾಂಕಕ್ಕೆ ಕಾಯುತ್ತಿದೆ","Booked":"ನಿಗದಿಯಾಗಿದೆ","Cancelled":"ರದ್ದಾಗಿದೆ","Surgeons":"ಶಸ್ತ್ರಚಿಕಿತ್ಸಕರು","WhatsApp the surgeon":"ಶಸ್ತ್ರಚಿಕಿತ್ಸಕರಿಗೆ ವಾಟ್ಸಾಪ್","Book date":"ದಿನಾಂಕ ನಿಗದಿಪಡಿಸಿ","WhatsApp the family":"ಕುಟುಂಬಕ್ಕೆ ವಾಟ್ಸಾಪ್","Remind family (tomorrow)":"ಕುಟುಂಬಕ್ಕೆ ನೆನಪಿಸಿ (ನಾಳೆ)","Mark admitted":"ದಾಖಲಾಗಿದ್ದಾರೆ ಎಂದು ಗುರುತಿಸಿ","Change date":"ದಿನಾಂಕ ಬದಲಿಸಿ","Surgery done":"ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ ಮುಗಿದಿದೆ","Waiting for surgeon's date":"ಶಸ್ತ್ರಚಿಕಿತ್ಸಕರ ದಿನಾಂಕಕ್ಕೆ ಕಾಯುತ್ತಿದೆ","Before surgery:":"ಶಸ್ತ್ರಚಿಕಿತ್ಸೆಗೆ ಮೊದಲು:","Consent signed":"ಒಪ್ಪಿಗೆ ಸಹಿ","Pre-op tests done and seen":"ಮುನ್ನ ಪರೀಕ್ಷೆಗಳು ಆಗಿವೆ","Fasting confirmed":"ಉಪವಾಸ ಖಚಿತ","Blood arranged (if needed)":"ರಕ್ತ ವ್ಯವಸ್ಥೆ (ಬೇಕಿದ್ದರೆ)","Open surgeries":"ಶಸ್ತ್ರಚಿಕಿತ್ಸೆಗಳು ತೆರೆಯಿರಿ","Tomorrow":"ನಾಳೆ",
"Sent to pharmacy":"ಫಾರ್ಮಸಿಗೆ ಕಳುಹಿಸಲಾಗಿದೆ","Return sent to pharmacy":"ಹಿಂತಿರುಗಿಸುವಿಕೆ ಫಾರ್ಮಸಿಗೆ ಕಳುಹಿಸಲಾಗಿದೆ","Disposables sent to pharmacy":"ಡಿಸ್ಪೋಸಬಲ್ಸ್ ಫಾರ್ಮಸಿಗೆ ಕಳುಹಿಸಲಾಗಿದೆ",
"Taken back into stock and removed from the discharge bill":"ಸ್ಟಾಕ್‌ಗೆ ಹಿಂಪಡೆದು ಡಿಸ್ಚಾರ್ಜ್ ಬಿಲ್‌ನಿಂದ ತೆಗೆಯಲಾಗಿದೆ","Saved":"ಉಳಿಸಲಾಗಿದೆ","Medicine issued":"ಔಷಧಿ ನೀಡಲಾಗಿದೆ",
"Dose alerts are on for this device":"ಈ ಫೋನ್‌ನಲ್ಲಿ ಡೋಸ್ ಎಚ್ಚರಿಕೆ ಆನ್ ಆಗಿದೆ","Return refused":"ಹಿಂತಿರುಗಿಸುವಿಕೆ ನಿರಾಕರಿಸಲಾಗಿದೆ",
"dose overdue by more than an hour.":"ಡೋಸ್ ಒಂದು ಗಂಟೆಗಿಂತ ಹೆಚ್ಚು ತಡವಾಗಿದೆ.","doses overdue by more than an hour.":"ಡೋಸ್‌ಗಳು ಒಂದು ಗಂಟೆಗಿಂತ ಹೆಚ್ಚು ತಡವಾಗಿವೆ.",
"Done in the last 2 days":"ಕಳೆದ 2 ದಿನದಲ್ಲಿ ಮುಗಿದವು","Vitals overdue by":"ವೈಟಲ್ಸ್ ತಡವಾಗಿದೆ:","Entry cleared":"ನಮೂದು ತೆಗೆಯಲಾಗಿದೆ",
"Clear this entry":"ಈ ನಮೂದು ತೆಗೆಯಿರಿ","Not given – held":"ಕೊಟ್ಟಿಲ್ಲ – ತಡೆಹಿಡಿಯಲಾಗಿದೆ","Not given – refused":"ಕೊಟ್ಟಿಲ್ಲ – ನಿರಾಕರಿಸಿದರು",
"Not given – not available":"ಕೊಟ್ಟಿಲ್ಲ – ಲಭ್ಯವಿಲ್ಲ","Not given – no IV access":"ಕೊಟ್ಟಿಲ್ಲ – IV ಹಾಕಲು ಆಗಿಲ್ಲ","Bottle / rate details":"ಬಾಟಲ್ / ದರದ ವಿವರ",
"Due at":"ಸಮಯ","Equipment in use":"ಬಳಕೆಯಲ್ಲಿರುವ ಉಪಕರಣ","Package":"ಪ್ಯಾಕೇಜ್","Payment":"ಪಾವತಿ","Start equipment":"ಉಪಕರಣ ಶುರು","Services and lab charges":"ಸೇವೆ ಮತ್ತು ಲ್ಯಾಬ್ ಶುಲ್ಕ",
"Add services":"ಸೇವೆ ಸೇರಿಸಿ","Progress note missing":"ಪ್ರಗತಿ ಟಿಪ್ಪಣಿ ಇಲ್ಲ","Weight missing":"ತೂಕ ಇಲ್ಲ","Orders signed":"ಆದೇಶಗಳಿಗೆ ಸಹಿ","Pharmacy:":"ಫಾರ್ಮಸಿ:",
"Billing for this patient":"ಈ ರೋಗಿಯ ಬಿಲ್ಲಿಂಗ್","Plan and orders":"ಯೋಜನೆ ಮತ್ತು ಆದೇಶಗಳು","Provisional diagnosis":"ತಾತ್ಕಾಲಿಕ ರೋಗನಿರ್ಣಯ","Referred by":"ರೆಫರ್ ಮಾಡಿದವರು",
"Payer":"ಪಾವತಿದಾರ","Self":"ಸ್ವಂತ","Self / none":"ಸ್ವಂತ / ಯಾರೂ ಇಲ್ಲ","Prescribed by":"ಬರೆದವರು","Bills":"ಬಿಲ್‌ಗಳು","Bill":"ಬಿಲ್","Receipts":"ರಸೀದಿಗಳು",
"Stock now":"ಈಗಿನ ಸ್ಟಾಕ್","Expires in":"ಅವಧಿ ಮುಗಿಯುವುದು","Admitted now and discharged in the last 60 days.":"ಈಗ ದಾಖಲಾದವರು ಮತ್ತು ಕಳೆದ 60 ದಿನದಲ್ಲಿ ಡಿಸ್ಚಾರ್ಜ್ ಆದವರು.",
/* menu, page names, top bar */
"Dashboard":"ಡ್ಯಾಶ್‌ಬೋರ್ಡ್","OPD & beds":"OPD ಮತ್ತು ಹಾಸಿಗೆಗಳು","Medicine round":"ಔಷಧಿ ರೌಂಡ್","Bed board":"ಬೆಡ್ ಬೋರ್ಡ್","IPD list":"IPD ಪಟ್ಟಿ",
"Patients":"ರೋಗಿಗಳು","Follow-ups":"ಫಾಲೋ-ಅಪ್","Calls":"ಕರೆಗಳು","Vaccines":"ಲಸಿಕೆಗಳು","Close my shift":"ನನ್ನ ಶಿಫ್ಟ್ ಮುಗಿಸಿ","Lab":"ಲ್ಯಾಬ್",
"Pharmacy":"ಫಾರ್ಮಸಿ","Billing":"ಬಿಲ್ಲಿಂಗ್","TPA & schemes":"TPA ಮತ್ತು ಯೋಜನೆಗಳು","Referrals":"ರೆಫರಲ್‌ಗಳು","Approved replies":"ಅನುಮೋದಿತ ಉತ್ತರಗಳು",
"Equipment":"ಉಪಕರಣಗಳು","Quality registers":"ಗುಣಮಟ್ಟ ರಿಜಿಸ್ಟರ್‌ಗಳು","Housekeeping":"ಸ್ವಚ್ಛತೆ","Oxygen cylinders":"ಆಮ್ಲಜನಕ ಸಿಲಿಂಡರ್‌ಗಳು",
"Front desk":"ಮುಂಭಾಗದ ಡೆಸ್ಕ್","Clinical":"ಕ್ಲಿನಿಕಲ್","Services":"ಸೇವೆಗಳು","Money":"ಹಣ","Password":"ಪಾಸ್‌ವರ್ಡ್","Sign out":"ಸೈನ್ ಔಟ್",
"Nurse":"ನರ್ಸ್","Pharmacist":"ಫಾರ್ಮಸಿಸ್ಟ್","Receptionist":"ರಿಸೆಪ್ಷನಿಸ್ಟ್","Lab technician":"ಲ್ಯಾಬ್ ತಂತ್ರಜ್ಞ","Staff":"ಸಿಬ್ಬಂದಿ",
"Find patient: name, UHID, phone":"ರೋಗಿಯನ್ನು ಹುಡುಕಿ: ಹೆಸರು, UHID, ಫೋನ್",
/* common buttons and words */
"Save":"ಉಳಿಸಿ","Cancel":"ರದ್ದುಮಾಡಿ","Close":"ಮುಚ್ಚಿ","Edit":"ಬದಲಿಸಿ","Open":"ತೆರೆಯಿರಿ","Print":"ಪ್ರಿಂಟ್","Search":"ಹುಡುಕಿ","Done":"ಆಯಿತು",
"Add item":"ಐಟಂ ಸೇರಿಸಿ","Today":"ಇಂದು","Date":"ದಿನಾಂಕ","Time":"ಸಮಯ","Shift":"ಶಿಫ್ಟ್","Day":"ಡೇ","Note":"ಟಿಪ್ಪಣಿ","Total":"ಒಟ್ಟು","Amount":"ಮೊತ್ತ",
"Quantity":"ಪ್ರಮಾಣ","Qty":"ಪ್ರಮಾಣ","Item":"ಐಟಂ","Items":"ಐಟಂಗಳು","Patient":"ರೋಗಿ","Doctor":"ವೈದ್ಯರು","Ward":"ವಾರ್ಡ್","Ward / bed":"ವಾರ್ಡ್ / ಹಾಸಿಗೆ",
"Beds":"ಹಾಸಿಗೆಗಳು","Free":"ಖಾಲಿ","Occupied":"ಭರ್ತಿ","Vacant":"ಖಾಲಿ","Ready":"ಸಿದ್ಧ","All":"ಎಲ್ಲಾ","None":"ಯಾವುದೂ ಇಲ್ಲ","Due":"ಬಾಕಿ","Paid":"ಪಾವತಿಸಲಾಗಿದೆ",
"Pending":"ಬಾಕಿ ಇದೆ","Received":"ಸ್ವೀಕರಿಸಲಾಗಿದೆ","Return":"ಹಿಂತಿರುಗಿಸುವಿಕೆ","Returned":"ಹಿಂತಿರುಗಿಸಲಾಗಿದೆ","Urgent":"ತುರ್ತು","Stop":"ನಿಲ್ಲಿಸಿ",
"Cash":"ನಗದು","UPI":"UPI","Cashless":"ಕ್ಯಾಶ್‌ಲೆಸ್","Scheme":"ಯೋಜನೆ","Self-pay":"ಸ್ವಂತ ಪಾವತಿ","Mode":"ವಿಧಾನ","Type":"ವಿಧ","Unit":"ಘಟಕ",
"Next day ›":"ಮುಂದಿನ ದಿನ ›","‹ Previous day":"‹ ಹಿಂದಿನ ದಿನ","Nothing due":"ಬಾಕಿ ಏನೂ ಇಲ್ಲ","Nothing due.":"ಬಾಕಿ ಏನೂ ಇಲ್ಲ.","None yet.":"ಇನ್ನೂ ಯಾವುದೂ ಇಲ್ಲ.",
"None yet today.":"ಇಂದು ಇನ್ನೂ ಯಾವುದೂ ಇಲ್ಲ.","Never recorded":"ಎಂದೂ ದಾಖಲಾಗಿಲ್ಲ","Not recorded":"ದಾಖಲಾಗಿಲ್ಲ","Day (9 AM–8 PM)":"ಡೇ (9 AM–8 PM)",
"Night (8 PM–9 AM)":"ನೈಟ್ (8 PM–9 AM)","Choose a party":"ಒಬ್ಬರನ್ನು ಆಯ್ಕೆಮಾಡಿ","Download":"ಡೌನ್‌ಲೋಡ್","WhatsApp":"ವಾಟ್ಸಾಪ್",
/* bed board, OPD, IPD */
"beds in use":"ಬಳಕೆಯಲ್ಲಿರುವ ಹಾಸಿಗೆಗಳು","free and ready":"ಖಾಲಿ ಮತ್ತು ಸಿದ್ಧ","cleaning":"ಸ್ವಚ್ಛಗೊಳಿಸಲಾಗುತ್ತಿದೆ","discharges planned":"ಯೋಜಿತ ಡಿಸ್ಚಾರ್ಜ್‌ಗಳು",
"waiting in OPD":"OPD ಯಲ್ಲಿ ಕಾಯುತ್ತಿದ್ದಾರೆ","TV mode":"TV ಮೋಡ್","Admit":"ದಾಖಲಿಸಿ","Admitted":"ದಾಖಲಾಗಿದ್ದಾರೆ","Admission":"ದಾಖಲಾತಿ","Admissions":"ದಾಖಲಾತಿಗಳು",
"Discharge":"ಡಿಸ್ಚಾರ್ಜ್","Discharge today":"ಇಂದು ಡಿಸ್ಚಾರ್ಜ್","Mark discharge planned":"ಡಿಸ್ಚಾರ್ಜ್ ಯೋಜಿತ ಎಂದು ಗುರುತಿಸಿ","OPD queue":"OPD ಸರತಿ",
"General ward":"ಜನರಲ್ ವಾರ್ಡ್","Private room":"ಖಾಸಗಿ ಕೊಠಡಿ","All wards":"ಎಲ್ಲಾ ವಾರ್ಡ್‌ಗಳು","Summary":"ಸಾರಾಂಶ","Doctor notes":"ವೈದ್ಯರ ಟಿಪ್ಪಣಿ",
"Medicine chart":"ಔಷಧಿ ಚಾರ್ಟ್","Vitals & I/O":"ವೈಟಲ್ಸ್ ಮತ್ತು I/O","Nursing":"ನರ್ಸಿಂಗ್","Consents":"ಒಪ್ಪಿಗೆಗಳು","Shift ward / bed":"ವಾರ್ಡ್ / ಹಾಸಿಗೆ ಬದಲಿಸಿ",
"Take advance":"ಮುಂಗಡ ಪಡೆಯಿರಿ","Latest vitals":"ಇತ್ತೀಚಿನ ವೈಟಲ್ಸ್","Last doctor note":"ಕೊನೆಯ ವೈದ್ಯರ ಟಿಪ್ಪಣಿ","Current medicines":"ಈಗಿನ ಔಷಧಿಗಳು",
"Vitals due":"ವೈಟಲ್ಸ್ ಬಾಕಿ","Vitals overdue":"ವೈಟಲ್ಸ್ ತಡವಾಗಿದೆ","Vitals schedule":"ವೈಟಲ್ಸ್ ವೇಳಾಪಟ್ಟಿ","Check vitals every":"ಪ್ರತಿ ಇಷ್ಟು ಸಮಯಕ್ಕೆ ವೈಟಲ್ಸ್ ನೋಡಿ",
"Add vitals":"ವೈಟಲ್ಸ್ ಸೇರಿಸಿ","Add vitals / chart entry":"ವೈಟಲ್ಸ್ / ಚಾರ್ಟ್ ನಮೂದು ಸೇರಿಸಿ","Add chart entry":"ಚಾರ್ಟ್ ನಮೂದು ಸೇರಿಸಿ","Chart entries":"ಚಾರ್ಟ್ ನಮೂದುಗಳು",
"Heart rate":"ಹೃದಯ ಬಡಿತ","Resp. rate":"ಉಸಿರಾಟದ ದರ","Weight kg":"ತೂಕ kg","Wt kg":"ತೂಕ kg","Temp °C":"ತಾಪಮಾನ °C","Support":"ಸಪೋರ್ಟ್","Room air":"ಸಾಮಾನ್ಯ ಗಾಳಿ",
"Urine mL":"ಮೂತ್ರ mL","Feed mL":"ಆಹಾರ mL","Stool":"ಮಲ","Intake and output by day":"ದಿನವಾರು ಒಳಸೇವನೆ ಮತ್ತು ಹೊರಹೋಗುವಿಕೆ","Vitals and measurements":"ವೈಟಲ್ಸ್ ಮತ್ತು ಅಳತೆಗಳು",
"Nursing note":"ನರ್ಸಿಂಗ್ ಟಿಪ್ಪಣಿ","All notes":"ಎಲ್ಲಾ ಟಿಪ್ಪಣಿಗಳು","Shift handover":"ಶಿಫ್ಟ್ ಹಸ್ತಾಂತರ","Fever":"ಜ್ವರ","Handed over to":"ಯಾರಿಗೆ ಹಸ್ತಾಂತರಿಸಲಾಗಿದೆ",
"Case sheet today":"ಇಂದಿನ ಕೇಸ್ ಶೀಟ್","Print case sheet":"ಕೇಸ್ ಶೀಟ್ ಪ್ರಿಂಟ್","Open medicine chart":"ಔಷಧಿ ಚಾರ್ಟ್ ತೆರೆಯಿರಿ","Order lab tests":"ಲ್ಯಾಬ್ ಪರೀಕ್ಷೆ ಆದೇಶಿಸಿ",
"Order test":"ಪರೀಕ್ಷೆ ಆದೇಶಿಸಿ","Feeding and fluid plan":"ಆಹಾರ ಮತ್ತು ದ್ರವ ಯೋಜನೆ","Consent form":"ಒಪ್ಪಿಗೆ ಪತ್ರ",
"Updates by itself. Tap a patient to open the IPD page; tap a free bed to admit or change its status.":"ತಾನಾಗಿ ನವೀಕರಿಸುತ್ತದೆ. IPD ಪುಟಕ್ಕೆ ರೋಗಿಯನ್ನು ಒತ್ತಿ; ದಾಖಲಿಸಲು ಖಾಲಿ ಹಾಸಿಗೆ ಒತ್ತಿ.",
"No beds waiting. All free beds are ready.":"ಯಾವ ಹಾಸಿಗೆಯೂ ಕಾಯುತ್ತಿಲ್ಲ. ಎಲ್ಲಾ ಖಾಲಿ ಹಾಸಿಗೆಗಳು ಸಿದ್ಧ.",
"The bed board and IPD page show when the next vitals are due, and turn red when they are more than 15 minutes late.":"ಮುಂದಿನ ವೈಟಲ್ಸ್ ಯಾವಾಗ ಎಂದು ಬೆಡ್ ಬೋರ್ಡ್ ಮತ್ತು IPD ಪುಟ ತೋರಿಸುತ್ತವೆ; 15 ನಿಮಿಷಕ್ಕಿಂತ ತಡವಾದರೆ ಕೆಂಪಾಗುತ್ತವೆ.",
/* medicine round and chart */
"Overdue & due now":"ತಡವಾದವು ಮತ್ತು ಈಗಿನವು","Next 4 hours":"ಮುಂದಿನ 4 ಗಂಟೆ","All of today":"ಇಂದಿನ ಎಲ್ಲಾ","overdue":"ತಡವಾಗಿದೆ","due now":"ಈಗ ಕೊಡಿ",
"later":"ನಂತರ","Nothing overdue or due now":"ತಡವಾದ ಅಥವಾ ಈಗ ಕೊಡಬೇಕಾದದ್ದು ಏನೂ ಇಲ್ಲ","Tap a time to record it as given or not given.":"ಕೊಡಲಾಗಿದೆ ಅಥವಾ ಇಲ್ಲ ಎಂದು ದಾಖಲಿಸಲು ಸಮಯ ಒತ್ತಿ.",
"Tap a time to record it as given or not given. Green: given. Amber: due within the hour. Red: overdue.":"ದಾಖಲಿಸಲು ಸಮಯ ಒತ್ತಿ. ಹಸಿರು: ಕೊಡಲಾಗಿದೆ. ಹಳದಿ: ಒಂದು ಗಂಟೆಯೊಳಗೆ. ಕೆಂಪು: ತಡವಾಗಿದೆ.",
"No doses to show for this filter.":"ಈ ಆಯ್ಕೆಗೆ ಯಾವ ಡೋಸ್ ಇಲ್ಲ.","Add medicine":"ಔಷಧಿ ಸೇರಿಸಿ","Send to pharmacy":"ಫಾರ್ಮಸಿಗೆ ಕಳುಹಿಸಿ","Order disposables":"ಡಿಸ್ಪೋಸಬಲ್ಸ್ ಆರ್ಡರ್ ಮಾಡಿ",
"Return unused":"ಬಳಸದ್ದನ್ನು ಹಿಂತಿರುಗಿಸಿ","Turn on dose alerts":"ಡೋಸ್ ಎಚ್ಚರಿಕೆ ಆನ್ ಮಾಡಿ","Turn off":"ಆಫ್ ಮಾಡಿ","Send test":"ಪರೀಕ್ಷೆ ಕಳುಹಿಸಿ",
"🔔 Dose alerts on for this device":"🔔 ಈ ಫೋನ್‌ನಲ್ಲಿ ಡೋಸ್ ಎಚ್ಚರಿಕೆ ಆನ್ ಆಗಿದೆ",
"🔔 Get an alert on this phone 15 minutes before each dose time, even when the app is closed.":"🔔 ಆ್ಯಪ್ ಮುಚ್ಚಿದ್ದರೂ ಪ್ರತಿ ಡೋಸ್‌ಗೆ 15 ನಿಮಿಷ ಮೊದಲು ಈ ಫೋನ್‌ಗೆ ಎಚ್ಚರಿಕೆ ಪಡೆಯಿರಿ.",
"15 minutes before each dose, and again if not recorded. Works with the app closed, while you are on shift.":"ಪ್ರತಿ ಡೋಸ್‌ಗೆ 15 ನಿಮಿಷ ಮೊದಲು, ದಾಖಲಿಸದಿದ್ದರೆ ಮತ್ತೆ. ಶಿಫ್ಟ್‌ನಲ್ಲಿರುವಾಗ ಆ್ಯಪ್ ಮುಚ್ಚಿದ್ದರೂ ಬರುತ್ತದೆ.",
"Given":"ಕೊಡಲಾಗಿದೆ","Not given":"ಕೊಟ್ಟಿಲ್ಲ","Dose, route, how often":"ಡೋಸ್, ಮಾರ್ಗ, ಎಷ್ಟು ಬಾರಿ","Medicine / consumable":"ಔಷಧಿ / ಸಾಮಗ್ರಿ",
"Next doses, from the chart:":"ಮುಂದಿನ ಡೋಸ್‌ಗಳು, ಚಾರ್ಟ್‌ನಿಂದ:","Add a kit:":"ಕಿಟ್ ಸೇರಿಸಿ:","Note to pharmacy":"ಫಾರ್ಮಸಿಗೆ ಟಿಪ್ಪಣಿ","Anything else":"ಬೇರೆ ಏನಾದರೂ",
"New or changed medicines from the medicine chart are listed. Enter the quantity needed and add consumables if required.":"ಚಾರ್ಟ್‌ನ ಹೊಸ ಅಥವಾ ಬದಲಾದ ಔಷಧಿಗಳು ಇಲ್ಲಿವೆ. ಬೇಕಾದ ಪ್ರಮಾಣ ಬರೆಯಿರಿ, ಬೇಕಿದ್ದರೆ ಸಾಮಗ್ರಿ ಸೇರಿಸಿ.",
"The admission kit is added once, with the first order of the stay. For more disposables later, use “Order disposables”.":"ಅಡ್ಮಿಷನ್ ಕಿಟ್ ಮೊದಲ ಆದೇಶದೊಂದಿಗೆ ಒಮ್ಮೆ ಮಾತ್ರ ಸೇರುತ್ತದೆ. ನಂತರ ಹೆಚ್ಚು ಬೇಕಿದ್ದರೆ “ಡಿಸ್ಪೋಸಬಲ್ಸ್ ಆರ್ಡರ್ ಮಾಡಿ” ಬಳಸಿ.",
"Enter the number needed. Leave the rest empty.":"ಬೇಕಾದ ಸಂಖ್ಯೆ ಬರೆಯಿರಿ. ಉಳಿದದ್ದು ಖಾಲಿ ಬಿಡಿ.","Send back to pharmacy":"ಫಾರ್ಮಸಿಗೆ ಹಿಂದೆ ಕಳುಹಿಸಿ",
"Enter the number of":"ಸಂಖ್ಯೆ ಬರೆಯಿರಿ:","sealed, unused":"ಸೀಲ್ ಇರುವ, ಬಳಸದ","packs going back. Leave the rest empty. Opened vials and used items cannot go back.":"ಪ್ಯಾಕ್‌ಗಳು. ಉಳಿದದ್ದು ಖಾಲಿ ಬಿಡಿ. ತೆರೆದ ವಯಲ್ ಮತ್ತು ಬಳಸಿದ ವಸ್ತುಗಳು ಹಿಂತಿರುಗುವುದಿಲ್ಲ.",
"Patient discharged":"ರೋಗಿ ಡಿಸ್ಚಾರ್ಜ್ ಆದರು","Pharmacy indents":"ಫಾರ್ಮಸಿ ಇಂಡೆಂಟ್‌ಗಳು","New indent":"ಹೊಸ ಇಂಡೆಂಟ್","Waiting at pharmacy":"ಫಾರ್ಮಸಿಯಲ್ಲಿ ಕಾಯುತ್ತಿದೆ",
"Issued":"ನೀಡಲಾಗಿದೆ","Not supplied":"ಸರಬರಾಜು ಆಗಿಲ್ಲ","Return waiting":"ಹಿಂತಿರುಗಿಸುವಿಕೆ ಕಾಯುತ್ತಿದೆ","Taken back":"ಹಿಂಪಡೆಯಲಾಗಿದೆ","Return refused":"ಹಿಂತಿರುಗಿಸುವಿಕೆ ನಿರಾಕರಿಸಲಾಗಿದೆ",
"Asked for:":"ಕೇಳಿದ್ದು:","quantity by pharmacy":"ಪ್ರಮಾಣ ಫಾರ್ಮಸಿ ನಿರ್ಧರಿಸುತ್ತದೆ","Admission kit":"ಅಡ್ಮಿಷನ್ ಕಿಟ್","Disposable":"ಡಿಸ್ಪೋಸಬಲ್",
/* nursing note form */
"What you saw and did · ನೀವು ಕಂಡದ್ದು ಮತ್ತು ಮಾಡಿದ್ದು":"ನೀವು ಕಂಡದ್ದು ಮತ್ತು ಮಾಡಿದ್ದು",
/* housekeeping, oxygen, equipment, quality */
"Deep cleaning":"ಆಳವಾದ ಸ್ವಚ್ಛತೆ","Repairs":"ದುರಸ್ತಿ","Attendance":"ಹಾಜರಾತಿ","Monthly register":"ತಿಂಗಳ ರಿಜಿಸ್ಟರ್","Report a problem":"ಸಮಸ್ಯೆ ತಿಳಿಸಿ",
"Mark done":"ಮುಗಿದಿದೆ ಎಂದು ಗುರುತಿಸಿ","Fixed recently":"ಇತ್ತೀಚೆಗೆ ಸರಿಪಡಿಸಲಾಗಿದೆ","Nothing waiting to be fixed.":"ಸರಿಪಡಿಸಲು ಏನೂ ಬಾಕಿ ಇಲ್ಲ.","Toilets":"ಶೌಚಾಲಯಗಳು",
"Corridors and stairs":"ಕಾರಿಡಾರ್ ಮತ್ತು ಮೆಟ್ಟಿಲು","OPD and waiting area":"OPD ಮತ್ತು ಕಾಯುವ ಜಾಗ","Not done yet · tap when checked":"ಇನ್ನೂ ಆಗಿಲ್ಲ · ಪರಿಶೀಲಿಸಿದಾಗ ಒತ್ತಿ",
"The senior nurse or supervisor checks each area after it is cleaned and ticks it here. Cleaning staff do not need to use the app.":"ಸ್ವಚ್ಛಗೊಳಿಸಿದ ನಂತರ ಹಿರಿಯ ನರ್ಸ್ ಅಥವಾ ಮೇಲ್ವಿಚಾರಕರು ಪರಿಶೀಲಿಸಿ ಇಲ್ಲಿ ಟಿಕ್ ಮಾಡುತ್ತಾರೆ.",
"Weekly and monthly jobs. Tap a job when it has been done today.":"ವಾರದ ಮತ್ತು ತಿಂಗಳ ಕೆಲಸಗಳು. ಇಂದು ಮುಗಿದ ಕೆಲಸ ಒತ್ತಿ.",
"Start a cylinder":"ಸಿಲಿಂಡರ್ ಶುರು ಮಾಡಿ","Empty now":"ಈಗ ಖಾಲಿ","Received from supplier":"ಸರಬರಾಜುದಾರರಿಂದ ಬಂದಿದೆ","Full":"ತುಂಬಿದೆ","Empty":"ಖಾಲಿ","In use":"ಬಳಕೆಯಲ್ಲಿದೆ",
"No cylinder marked in use.":"ಯಾವ ಸಿಲಿಂಡರ್ ಬಳಕೆಯಲ್ಲಿದೆ ಎಂದು ಗುರುತಿಸಿಲ್ಲ.","Month summary":"ತಿಂಗಳ ಸಾರಾಂಶ","Average lasted":"ಸರಾಸರಿ ಬಾಳಿಕೆ",
"Add equipment":"ಉಪಕರಣ ಸೇರಿಸಿ","Log / report":"ದಾಖಲಿಸಿ / ತಿಳಿಸಿ","History":"ಇತಿಹಾಸ","Working":"ಕೆಲಸ ಮಾಡುತ್ತಿದೆ","Under repair":"ದುರಸ್ತಿಯಲ್ಲಿದೆ",
"Report an incident":"ಘಟನೆ ವರದಿ ಮಾಡಿ","Record an infection":"ಸೋಂಕು ದಾಖಲಿಸಿ","Record an audit":"ಆಡಿಟ್ ದಾಖಲಿಸಿ","Log today's waste":"ಇಂದಿನ ತ್ಯಾಜ್ಯ ದಾಖಲಿಸಿ",
"Incidents":"ಘಟನೆಗಳು","Infections":"ಸೋಂಕುಗಳು","Hand hygiene":"ಕೈ ಸ್ವಚ್ಛತೆ","Biomedical waste":"ಜೈವಿಕ ವೈದ್ಯಕೀಯ ತ್ಯಾಜ್ಯ","Monthly numbers":"ತಿಂಗಳ ಅಂಕಿಗಳು",
"Today's waste is not logged yet.":"ಇಂದಿನ ತ್ಯಾಜ್ಯ ಇನ್ನೂ ದಾಖಲಾಗಿಲ್ಲ.","No incidents reported this month.":"ಈ ತಿಂಗಳು ಯಾವ ಘಟನೆಯೂ ವರದಿಯಾಗಿಲ್ಲ.",
/* pharmacy */
"Counter":"ಕೌಂಟರ್","Ward (IPD)":"ವಾರ್ಡ್ (IPD)","Stock":"ಸ್ಟಾಕ್","Purchases":"ಖರೀದಿಗಳು","Distributors":"ವಿತರಕರು","Accounts":"ಲೆಕ್ಕಪತ್ರ","Reports":"ವರದಿಗಳು",
"New sale":"ಹೊಸ ಮಾರಾಟ","Purchase invoice":"ಖರೀದಿ ಇನ್‌ವಾಯ್ಸ್","New purchase invoice":"ಹೊಸ ಖರೀದಿ ಇನ್‌ವಾಯ್ಸ್","Upload invoice PDF":"ಇನ್‌ವಾಯ್ಸ್ PDF ಅಪ್‌ಲೋಡ್",
"Fill sale":"ಮಾರಾಟ ತುಂಬಿ","Buying outside":"ಹೊರಗೆ ಖರೀದಿ","Receive payment":"ಪಾವತಿ ಸ್ವೀಕರಿಸಿ","Print bill":"ಬಿಲ್ ಪ್ರಿಂಟ್","Sale":"ಮಾರಾಟ","Sales":"ಮಾರಾಟ",
"Issue":"ನೀಡಿ","Issue medicines":"ಔಷಧಿ ನೀಡಿ","Cannot supply":"ಸರಬರಾಜು ಸಾಧ್ಯವಿಲ್ಲ","Take back":"ಹಿಂಪಡೆಯಿರಿ","Refuse":"ನಿರಾಕರಿಸಿ","Bill now":"ಈಗ ಬಿಲ್ ಮಾಡಿ",
"One bill at discharge":"ಡಿಸ್ಚಾರ್ಜ್‌ನಲ್ಲಿ ಒಂದೇ ಬಿಲ್","Make discharge bill":"ಡಿಸ್ಚಾರ್ಜ್ ಬಿಲ್ ಮಾಡಿ","Sell to this patient":"ಈ ರೋಗಿಗೆ ಮಾರಾಟ","Not yet billed":"ಇನ್ನೂ ಬಿಲ್ ಆಗಿಲ್ಲ",
"Patients' pharmacy accounts":"ರೋಗಿಗಳ ಫಾರ್ಮಸಿ ಖಾತೆಗಳು","Medicines issued":"ನೀಡಿದ ಔಷಧಿಗಳು","Ward indents issued":"ನೀಡಿದ ವಾರ್ಡ್ ಇಂಡೆಂಟ್‌ಗಳು",
"Check each batch and quantity. Lines not found in stock are left blank: pick a substitute or remove them.":"ಪ್ರತಿ ಬ್ಯಾಚ್ ಮತ್ತು ಪ್ರಮಾಣ ಪರಿಶೀಲಿಸಿ. ಸ್ಟಾಕ್‌ನಲ್ಲಿ ಸಿಗದವು ಖಾಲಿ: ಬದಲಿ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ತೆಗೆಯಿರಿ.",
"Check each pack is sealed and undamaged. Change the number if fewer came back.":"ಪ್ರತಿ ಪ್ಯಾಕ್ ಸೀಲ್ ಇದೆಯೇ, ಹಾಳಾಗಿಲ್ಲವೇ ನೋಡಿ. ಕಡಿಮೆ ಬಂದರೆ ಸಂಖ್ಯೆ ಬದಲಿಸಿ.",
"Consultations finished today and yesterday with medicines prescribed.":"ಇಂದು ಮತ್ತು ನಿನ್ನೆ ಔಷಧಿ ಬರೆದ ಸಮಾಲೋಚನೆಗಳು.","Medicine":"ಔಷಧಿ","Batch":"ಬ್ಯಾಚ್",
"Expiry":"ಅವಧಿ","Expired":"ಅವಧಿ ಮುಗಿದಿದೆ","Expiring in 90 days":"90 ದಿನದಲ್ಲಿ ಅವಧಿ ಮುಗಿಯುವವು","In stock":"ಸ್ಟಾಕ್‌ನಲ್ಲಿದೆ","Out of stock":"ಸ್ಟಾಕ್ ಇಲ್ಲ",
"Not in stock":"ಸ್ಟಾಕ್‌ನಲ್ಲಿ ಇಲ್ಲ","Low: order more":"ಕಡಿಮೆ: ಹೆಚ್ಚು ಆರ್ಡರ್ ಮಾಡಿ","Below reorder":"ರೀಆರ್ಡರ್ ಮಟ್ಟಕ್ಕಿಂತ ಕಡಿಮೆ","Reorder level":"ರೀಆರ್ಡರ್ ಮಟ್ಟ",
"Stock status":"ಸ್ಟಾಕ್ ಸ್ಥಿತಿ","Item master":"ಐಟಂ ಮಾಸ್ಟರ್","Expiry & dead stock":"ಅವಧಿ ಮತ್ತು ಮಾರಾಟವಾಗದ ಸ್ಟಾಕ್","Re-order & purchase plan":"ರೀಆರ್ಡರ್ ಮತ್ತು ಖರೀದಿ ಯೋಜನೆ",
"Add distributor":"ವಿತರಕ ಸೇರಿಸಿ","Add opening stock":"ಆರಂಭಿಕ ಸ್ಟಾಕ್ ಸೇರಿಸಿ","Return to distributor":"ವಿತರಕರಿಗೆ ಹಿಂತಿರುಗಿಸಿ","Make return list":"ಹಿಂತಿರುಗಿಸುವ ಪಟ್ಟಿ ಮಾಡಿ",
"Write off":"ನಷ್ಟ ಎಂದು ಬರೆಯಿರಿ","Supplier":"ಸರಬರಾಜುದಾರ","Distributor":"ವಿತರಕ","Invoice":"ಇನ್‌ವಾಯ್ಸ್","Rate":"ದರ","Cost":"ಖರೀದಿ ಬೆಲೆ","Value":"ಮೌಲ್ಯ",
"Counter sales today":"ಇಂದಿನ ಕೌಂಟರ್ ಮಾರಾಟ","Schedule H1 & X":"ಶೆಡ್ಯೂಲ್ H1 ಮತ್ತು X","Mark them Schedule H":"ಅವುಗಳನ್ನು ಶೆಡ್ಯೂಲ್ H ಎಂದು ಗುರುತಿಸಿ",
"Tablet (loose)":"ಬಿಡಿ ಮಾತ್ರೆ","Strip / pack":"ಸ್ಟ್ರಿಪ್ / ಪ್ಯಾಕ್","Payments & expenses":"ಪಾವತಿ ಮತ್ತು ಖರ್ಚು","Add expense":"ಖರ್ಚು ಸೇರಿಸಿ",
/* lab and reception basics */
"Collect":"ಸಂಗ್ರಹಿಸಿ","In process":"ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿ","Outside lab":"ಹೊರಗಿನ ಲ್ಯಾಬ್","Verify":"ಪರಿಶೀಲಿಸಿ","Reported":"ವರದಿಯಾಗಿದೆ","Kits & reagents":"ಕಿಟ್ ಮತ್ತು ರಿಯೇಜೆಂಟ್",
"Collect sample":"ಮಾದರಿ ಸಂಗ್ರಹಿಸಿ","Print report":"ವರದಿ ಪ್ರಿಂಟ್","Mark sent":"ಕಳುಹಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ","Not sent yet":"ಇನ್ನೂ ಕಳುಹಿಸಿಲ್ಲ","Save for verification":"ಪರಿಶೀಲನೆಗೆ ಉಳಿಸಿ",
"Results":"ಫಲಿತಾಂಶಗಳು","Result":"ಫಲಿತಾಂಶ","Normal range":"ಸಾಮಾನ್ಯ ಮಟ್ಟ","Register patient":"ರೋಗಿ ನೋಂದಣಿ","Give token":"ಟೋಕನ್ ಕೊಡಿ","Save & print":"ಉಳಿಸಿ ಮತ್ತು ಪ್ರಿಂಟ್",
"Save bill":"ಬಿಲ್ ಉಳಿಸಿ","Add charge":"ಶುಲ್ಕ ಸೇರಿಸಿ","Discount ₹":"ರಿಯಾಯಿತಿ ₹","Paid by":"ಪಾವತಿ ವಿಧಾನ","Log call":"ಕರೆ ದಾಖಲಿಸಿ","Recent calls":"ಇತ್ತೀಚಿನ ಕರೆಗಳು",
"Count cash and close this shift":"ನಗದು ಎಣಿಸಿ ಈ ಶಿಫ್ಟ್ ಮುಗಿಸಿ","Visit type":"ಭೇಟಿಯ ವಿಧ","Complaint":"ದೂರು","Fee ₹":"ಶುಲ್ಕ ₹",
/* expenses (administrator) */
"Expenses":"ಖರ್ಚುಗಳು","+ Add expense":"+ ಖರ್ಚು ಸೇರಿಸಿ","Add expense":"ಖರ್ಚು ಸೇರಿಸಿ","Save expense":"ಖರ್ಚು ಉಳಿಸಿ","Download for Excel":"Excel ಗೆ ಡೌನ್‌ಲೋಡ್","Edit categories":"ವರ್ಗಗಳನ್ನು ಬದಲಿಸಿ",
"Expense categories":"ಖರ್ಚಿನ ವರ್ಗಗಳು","One category per line":"ಪ್ರತಿ ಸಾಲಿಗೆ ಒಂದು ವರ್ಗ","Cancel expense":"ಖರ್ಚು ರದ್ದುಮಾಡಿ","Why cancel it?":"ಏಕೆ ರದ್ದುಮಾಡುತ್ತಿದ್ದೀರಿ?","Cancelled":"ರದ್ದಾಗಿದೆ",
"Bills paid by UPI, bank, cheque or office cash. Cash from the reception drawer is entered in Close my shift.":"UPI, ಬ್ಯಾಂಕ್, ಚೆಕ್ ಅಥವಾ ಕಚೇರಿ ನಗದಿನಿಂದ ಪಾವತಿಸಿದ ಬಿಲ್‌ಗಳು. ರಿಸೆಪ್ಷನ್ ಡ್ರಾಯರ್‌ನ ನಗದನ್ನು Close my shift ನಲ್ಲಿ ದಾಖಲಿಸಿ.",
"expenses this month":"ಈ ತಿಂಗಳ ಖರ್ಚು","cash from reception drawer":"ರಿಸೆಪ್ಷನ್ ಡ್ರಾಯರ್‌ನ ನಗದು","total spent":"ಒಟ್ಟು ಖರ್ಚು","By category":"ವರ್ಗವಾರು","Category":"ವರ್ಗ","Entries":"ನಮೂದುಗಳು",
"Cash from reception drawer (shift closings)":"ರಿಸೆಪ್ಷನ್ ಡ್ರಾಯರ್‌ನ ನಗದು (ಶಿಫ್ಟ್ ಮುಕ್ತಾಯ)","Amount ₹":"ಮೊತ್ತ ₹","Paid to":"ಯಾರಿಗೆ ಪಾವತಿ","Bill number":"ಬಿಲ್ ಸಂಖ್ಯೆ",
"UPI":"UPI","Bank transfer":"ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ","Cheque":"ಚೆಕ್","Cash (office)":"ನಗದು (ಕಚೇರಿ)",
"Stationery & printing":"ಸ್ಟೇಷನರಿ ಮತ್ತು ಮುದ್ರಣ","Housekeeping supplies":"ಸ್ವಚ್ಛತಾ ಸಾಮಗ್ರಿಗಳು","Electricity":"ವಿದ್ಯುತ್","Water":"ನೀರು","Rent":"ಬಾಡಿಗೆ","Internet & phone":"ಇಂಟರ್ನೆಟ್ ಮತ್ತು ಫೋನ್",
"Repairs & maintenance":"ದುರಸ್ತಿ ಮತ್ತು ನಿರ್ವಹಣೆ","Equipment purchase":"ಉಪಕರಣ ಖರೀದಿ","Medical gases (oxygen)":"ವೈದ್ಯಕೀಯ ಅನಿಲ (ಆಮ್ಲಜನಕ)","Laundry":"ಲಾಂಡ್ರಿ","Biomedical waste":"ಜೈವಿಕ ವೈದ್ಯಕೀಯ ತ್ಯಾಜ್ಯ",
"Advertising":"ಜಾಹೀರಾತು","Professional fees (CA, lawyer)":"ವೃತ್ತಿಪರ ಶುಲ್ಕ (CA, ವಕೀಲ)","Taxes & licences":"ತೆರಿಗೆ ಮತ್ತು ಪರವಾನಗಿ","Other":"ಇತರೆ",
/* menu groups */
"Billing & services":"ಬಿಲ್ಲಿಂಗ್ ಮತ್ತು ಸೇವೆಗಳು","Families & records":"ಕುಟುಂಬಗಳು ಮತ್ತು ದಾಖಲೆಗಳು","Hospital upkeep":"ಆಸ್ಪತ್ರೆ ನಿರ್ವಹಣೆ","Staff & admin":"ಸಿಬ್ಬಂದಿ ಮತ್ತು ಆಡಳಿತ","Inpatients":"ಒಳರೋಗಿಗಳು","Expense cancelled":"ಖರ್ಚು ರದ್ದಾಗಿದೆ","Categories saved":"ವರ್ಗಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ","Packages":"ಪ್ಯಾಕೇಜುಗಳು"
};
const KN_PAT=[[/^(\d+) overdue$/,"$1 ತಡವಾಗಿದೆ"],[/^(\d+) due now$/,"$1 ಈಗ ಕೊಡಿ"],[/^(\d+) of (\d+)$/,"$2 ರಲ್ಲಿ $1"],[/^(\d+) of (\d+) in use$/,"$2 ರಲ್ಲಿ $1 ಬಳಕೆಯಲ್ಲಿ"],
 [/^(\d+) medicines? not sent to pharmacy yet: (.*)$/,"$1 ಔಷಧಿ ಇನ್ನೂ ಫಾರ್ಮಸಿಗೆ ಕಳುಹಿಸಿಲ್ಲ: $2"],[/^Nothing to give now: (.*)$/,"ಈಗ ಕೊಡಲು ಏನೂ ಇಲ್ಲ: $1"],
 [/^Due (₹[\d,]+)$/,"ಬಾಕಿ $1"],[/^No expenses entered for (.*)\.$/,"$1 ಕ್ಕೆ ಯಾವುದೇ ಖರ್ಚು ದಾಖಲಾಗಿಲ್ಲ."],[/^· added by (.*)$/,"· ಸೇರಿಸಿದವರು $1"],[/^Date \*$/,"ದಿನಾಂಕ *"],[/^Expense of (₹[\d,]+) saved$/,"$1 ಖರ್ಚು ಉಳಿಸಲಾಗಿದೆ"],[/^Amount ₹ \*$/,"ಮೊತ್ತ ₹ *"],[/^Sent (.*) by (.*)$/,"ಕಳುಹಿಸಿದ್ದು $1 · $2"],[/^Given: (.*)$/,"ನೀಡಿದ್ದು: $1"],[/^Ward indents waiting, (\d+)$/,"ಕಾಯುತ್ತಿರುವ ವಾರ್ಡ್ ಇಂಡೆಂಟ್‌ಗಳು, $1"],[/^Counter sales today, (.*)$/,"ಇಂದಿನ ಕೌಂಟರ್ ಮಾರಾಟ, $1"],[/^Taken back: (.*)$/,"ಹಿಂಪಡೆದದ್ದು: $1"]];
const knHas=t=>/[\u0C80-\u0CFF]/.test(t);
function knText(t){const s=t.trim();if(!s||knHas(s))return null;if(KN[s])return t.replace(s,KN[s]);
 const m=s.match(/^(.*?)(\s·\s\d+|\s\(\d+\)|\s·\s[\d/]+)$/);if(m&&KN[m[1]])return t.replace(s,KN[m[1]]+m[2]);
 for(const [re,r] of KN_PAT)if(re.test(s))return t.replace(s,s.replace(re,r));return null}
const LANG_ROLES=["receptionist","nurse","labtech","pharmacist"];
const langOk=()=>{try{return !!ME&&(isAdmin()||LANG_ROLES.includes(ME.role))}catch(e){return false}};
const langKn=()=>{try{return langOk()&&localStorage.getItem("hmsLang")==="kn"}catch(e){return false}};
function knNode(root){if(!langKn()||!root)return;
 const skip=e=>e&&e.closest&&e.closest("script,style,textarea,iframe,[data-noi18n],.nm,.pn");
 if(root.nodeType===3){const r=knText(root.data);if(r&&!skip(root.parentElement))root.data=r;return}
 if(root.nodeType!==1||skip(root))return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;const L=[];while(n=w.nextNode())L.push(n);
 for(const t of L){const p=t.parentElement;if(skip(p))continue;
  if(p.tagName==="OPTION"&&!p.hasAttribute("value"))p.setAttribute("value",p.textContent);
  const r=knText(t.data);if(r)t.data=r}
 [root,...(root.querySelectorAll?root.querySelectorAll("[placeholder],[aria-label],[title]"):[])].forEach(e=>{for(const a of ["placeholder","aria-label","title"]){const v=e.getAttribute(a);if(v){const r=knText(v);if(r)e.setAttribute(a,r)}}})}
const KN_OBS=new MutationObserver(ms=>{if(!langKn())return;for(const m of ms)for(const n of m.addedNodes)knNode(n)});
KN_OBS.observe(document.documentElement,{childList:true,subtree:true});
function langBtn(){return langOk()?`<button class="b" data-a="lang" data-noi18n title="English / ಕನ್ನಡ">${langKn()?"English":"ಕನ್ನಡ"}</button>`:""}
function langToggle(){try{localStorage.setItem("hmsLang",langKn()?"en":"kn")}catch(e){}location.reload()}

/* ---- Cross-referrals to visiting specialists (Surgery, General medicine adult, ENT, more can be added), from OPD or a ward.
   Surgery keeps the pre-op checklist and Admit; other specialities book a consultation at Teggi Hospital.
   The specialist's advice is recorded after the visit. Original note — Surgeries with visiting surgeons: refer from OPD → WhatsApp the surgeon → book the date the surgeon gives → WhatsApp the
   family (English + Kannada) → reminder the day before → pre-op checklist → admit → done. Stored in the quality table
   (kind "surg"); surgeons are kept in Settings (name, phone, speciality). Charges are decided case by case on the bill.
   Messages open WhatsApp with the text filled in; a person presses send. ---- */
const SPEC_DEF=["Surgery","General medicine (adult)","ENT"];
const specList=()=>[...new Set([...SPEC_DEF,...surgeons().map(x=>x.spec).filter(Boolean)])];
const isSurg=x=>!x.sp||x.sp==="Surgery";
const SURG_ST={wait:["Waiting for specialist's date","y"],booked:["Booked",""],admitted:["Admitted",""],done:["Done",""],cancelled:["Cancelled","r"]};
const SURG_CHECK=[["consent","Consent signed"],["tests","Pre-op tests done and seen"],["npo","Fasting confirmed"],["blood","Blood arranged (if needed)"]];
let SG={tab:"wait",sp:""};
const surgAll=()=>Object.values(D.quality||{}).filter(x=>x&&x.kind==="surg");
const surgeons=()=>S.surgeons||[];
const surgPh=n=>(surgeons().find(x=>x.name===n)||{}).phone||"";
const surgWhen=x=>x.date?fd(x.date)+(x.time?" "+x.time:""):"";
function surgRefForm(pid,vid,aid){const p=P(pid),ad=aid?D.admissions[aid]:null;
 const L=surgeons().map(x=>x.name+(x.spec?" · "+x.spec:""));
 form({t:"Refer to specialist · "+p.name,ok:"Add to cross-referrals",f:[
  ...(ad?[{t:"html",k:"w",w:1,h:`<div class="s">Admitted: ${esc(ad.ward||"")}, bed ${esc(ad.bed||"")} · ${esc(ad.ip||"")}</div>`}]:[]),
  {k:"sp",l:"Speciality",t:"select",o:specList(),req:1},
  {k:"surgeon",l:"Specialist",t:L.length?"select":"text",o:L,req:1},
  {k:"dx",l:"Problem / question",req:1,w:1,ph:"e.g. Right inguinal hernia · Adult fever with cough · Ear discharge 2 weeks"},
  {k:"urg",l:"How urgent",t:"select",o:["Routine","Within a week","Urgent"]},
  {k:"note",l:"Note for the specialist",t:"area",w:1}],
  save:async r=>{const sg=String(r.surgeon||"").split(" · ")[0].trim();if(!sg)return "Choose the specialist.";
   await put("quality",{id:"sg_"+nid(),kind:"surg",sp:r.sp||"Surgery",pid,vid:vid||"",aid:aid||"",surgeon:sg,dx:r.dx,urg:r.urg||"Routine",note:r.note||"",st:"wait",at:nowS(),upd:today(),refBy:ME.name||op});
   toast("Added to cross-referrals. Now WhatsApp the specialist.");render()}})}
function surgMsgSurgeon(x){const p=P(x.pid);const ad=x.aid?D.admissions[x.aid]:null;return `Teggi Hospital, Bilagi: ${x.sp||"Surgery"} ${isSurg(x)?"opinion / surgery":"consultation"} requested${ad?" for an admitted patient ("+(ad.ward||"")+", bed "+(ad.bed||"")+")":""}.
Patient: ${p.name} (${age(p)}${p.sex?", "+p.sex:""}), UHID ${p.uhid||""}
Problem: ${x.dx}
Urgency: ${x.urg}${x.note?"\nNote: "+x.note:""}
Please reply with a date and time${isSurg(x)?" for surgery":" to see the patient"}. ${ME.name||""}`}
function surgMsgFamily(x,remind){const p=P(x.pid),when=surgWhen(x),S1=isSurg(x);
 const en=`Teggi Hospital, Bilagi\n${remind?(S1?"Reminder: tomorrow is the surgery":"Reminder: tomorrow is the consultation"):(S1?"Surgery booked":"Specialist consultation booked")} for ${p.name}.\nDate and time: ${when}\n${S1?"Surgeon":"Doctor"}: ${x.surgeon}${S1?"":" ("+x.sp+")"}, at Teggi Hospital${x.proc&&S1?"\nSurgery: "+x.proc:""}${x.adm?"\n"+(S1?"Come for admission":"Come at")+": "+x.adm:""}${x.instr?"\nInstructions: "+x.instr:""}${x.tests?"\nTests: "+x.tests:""}\nQuestions: call 7259990914.`;
 const kn=`ತೆಗ್ಗಿ ಆಸ್ಪತ್ರೆ, ಬೀಳಗಿ\n${remind?(S1?"ನೆನಪಿಸುವಿಕೆ: ನಾಳೆ ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ":"ನೆನಪಿಸುವಿಕೆ: ನಾಳೆ ತಜ್ಞ ವೈದ್ಯರ ಭೇಟಿ"):(S1?"ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ ನಿಗದಿಯಾಗಿದೆ":"ತಜ್ಞ ವೈದ್ಯರ ಭೇಟಿ ನಿಗದಿಯಾಗಿದೆ")} – ${p.name}.\nದಿನಾಂಕ ಮತ್ತು ಸಮಯ: ${when}\n${S1?"ಶಸ್ತ್ರಚಿಕಿತ್ಸಕರು":"ವೈದ್ಯರು"}: ${x.surgeon}, ತೆಗ್ಗಿ ಆಸ್ಪತ್ರೆಯಲ್ಲಿ${x.adm?"\n"+(S1?"ದಾಖಲಾಗಲು ಬನ್ನಿ":"ಬರಬೇಕಾದ ಸಮಯ")+": "+x.adm:""}${x.instr?"\nಸೂಚನೆಗಳು: "+x.instr:""}\nಪ್ರಶ್ನೆಗಳಿಗೆ ಕರೆ ಮಾಡಿ: 7259990914.`;
 return en+"\n\n"+kn}
function surgBookForm(x){const p=P(x.pid),re=x.st==="booked";
 const S1=isSurg(x),IP=!!x.aid;form({t:(re?"Change date · ":(S1?"Book surgery · ":IP?"Book review · ":"Book consultation · "))+p.name,ok:"Save booking",v:{date:x.date||"",time:x.time||"",proc:x.proc||x.dx||"",adm:x.adm||"",instr:x.instr||"",tests:x.tests||"",why:""},f:[
  {t:"html",k:"i",w:1,h:`<div class="s">${esc(x.surgeon)} · ${esc(x.dx)}</div>`},
  {k:"date",l:S1?"Surgery date":"Date",t:"date",req:1},{k:"time",l:"Time",t:"time",req:1},
  ...(S1?[{k:"proc",l:"Surgery",w:1}]:[]),...(IP?[]:[{k:"adm",l:S1?"Come for admission":"Come at",w:1,ph:S1?"e.g. Same day 7 AM / day before at 5 PM":"e.g. 15 minutes early, at reception"}]),
  {k:"instr",l:IP?"Note for the ward":"Instructions for the family",t:"area",w:1,ph:S1?"e.g. fasting time as advised by the surgeon, bring old reports":"e.g. bring old reports and medicines"},
  {k:"tests",l:S1?"Tests before surgery":"Tests to do before",w:1},
  ...(re?[{k:"why",l:"Reason for the change",req:1,w:1}]:[])],
  save:async r=>{if(r.date<today())return "The date is in the past.";
   await mut("quality",x.id,d=>{if(d.st==="booked"&&d.date&&(d.date!==r.date||d.time!==r.time))(d.moves||(d.moves=[])).push({from:surgWhen(d),why:r.why||"",by:ME.name||op,at:nowS()});
    Object.assign(d,{date:r.date,time:r.time,proc:r.proc,adm:r.adm,instr:r.instr,tests:r.tests,st:"booked",bookedBy:ME.name||op,bookedAt:nowS(),upd:today(),famAt:"",remAt:""})});
   toast(IP?"Booked. The ward sees it on the patient's page.":"Booked. Now WhatsApp the family.");render()}})}
function surgCancelForm(x){form({t:"Cancel surgery",ok:"Cancel surgery",f:[{k:"why",l:"Reason",req:1,w:1,list:["Family not willing","Surgery not needed","Went to another hospital","Not fit for surgery"]}],
 save:async r=>{await mut("quality",x.id,d=>{d.st="cancelled";d.why=r.why;d.cxAt=nowS();d.cxBy=ME.name||op;d.upd=today()});toast("Surgery cancelled")}})}
function surgAdviceForm(x){const p=P(x.pid);form({t:"Specialist's advice · "+p.name,ok:"Save advice",v:{adv:x.advice||"",fu:x.fu||""},f:[
  {t:"html",k:"i",w:1,h:`<div class="s">${esc(x.surgeon)} · ${esc(x.sp||"Surgery")} · ${esc(x.dx)}</div>`},
  {k:"adv",l:"Advice / findings, as the specialist said",t:"area",req:1,w:1},{k:"fu",l:"Review / follow-up",w:1,ph:"e.g. review after 1 week"},
  {k:"done",l:"Mark this referral done",t:"chk",d:x.st!=="done"}],
  save:async r=>{await mut("quality",x.id,d=>{d.advice=r.adv;d.fu=r.fu||"";d.advBy=ME.name||op;d.advAt=nowS();if(r.done){d.st="done";d.doneAt=d.doneAt||nowS()}d.upd=today()});toast("Advice saved")}})}
async function surgSet(id,st){await mut("quality",id,d=>{d.st=st;d[st+"At"]=nowS();d.upd=today()});toast(st==="done"?"Marked done":"Marked admitted")}
async function surgTick(id,k){await mut("quality",id,d=>{const c=d.check||(d.check={});c[k]=c[k]?"":(nowS()+" · "+(ME.name||op))})}
document.addEventListener("click",e=>{const a=e.target.closest("a[data-swa]");if(!a)return;const [id,k]=a.dataset.swa.split("|");
 mut("quality",id,d=>{d[k]=nowS();d[k+"By"]=ME.name||op}).catch(()=>{})});
function surgCard(x){const p=P(x.pid),st=SURG_ST[x.st]||[x.st,""],t=today(),tm=addD(t,1),fph=p.phone||p.phone2||"",sph=surgPh(x.surgeon);
 const wa1=sph?`<a class="b ${x.sgAt?"":"p"}" target="_blank" rel="noopener" data-swa="${esc(x.id)}|sgAt" href="${esc(wa(sph,surgMsgSurgeon(x)))}">WhatsApp the specialist</a>`:`<span class="s">Add ${esc(x.surgeon)}'s phone in Surgeons to send WhatsApp.</span>`;
 const S1=isSurg(x),IP=!!x.aid;const famBtn=(rem)=>IP?"":fph?`<a class="b ${rem?"o":(x.famAt?"":"p")}" target="_blank" rel="noopener" data-swa="${esc(x.id)}|${rem?"remAt":"famAt"}" href="${esc(wa(fph,surgMsgFamily(x,rem)))}">${rem?"Remind family (tomorrow)":"WhatsApp the family"}</a>`:`<span class="s">No phone number for the family.</span>`;
 const chk=S1&&(x.st==="booked"||x.st==="admitted")?`<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><small style="font-weight:700">Before surgery:</small>${SURG_CHECK.map(([k,l])=>`<button type="button" class="b ${(x.check||{})[k]?"p":""}" data-a="sgTick" data-id="${esc(x.id+"|"+k)}" title="${esc((x.check||{})[k]||"Tap when done")}">${(x.check||{})[k]?"✓ ":""}${esc(l)}</button>`).join("")}</div>`:"";
 return `<div class="card" style="margin:8px 0"><div class="row" style="align-items:baseline;gap:8px;flex-wrap:wrap"><b>${esc(p.name)}</b><small>${esc(p.uhid||"")} · ${esc(age(p))}</small><span class="tag" style="background:var(--sky)">${esc(x.sp||"Surgery")}</span>${IP?`<span class="tag">IPD ${esc((D.admissions[x.aid]||{}).bed||"")}</span>`:""}<span class="tag ${st[1]}">${esc(st[0])}</span>${x.urg&&x.urg!=="Routine"?`<span class="tag r">${esc(x.urg)}</span>`:""}${x.date?`<span class="tag ${x.date===t?"r":x.date===tm?"y":""}">${x.date===t?"Today":x.date===tm?"Tomorrow":""} ${esc(surgWhen(x))}</span>`:""}</div>
  <div>${esc(x.surgeon)} · ${esc(x.proc||x.dx)}</div>${x.note?`<div class="s">${esc(x.note)}</div>`:""}
  ${x.adm||x.instr||x.tests?`<div class="s">${x.adm?"Admission: "+esc(x.adm)+". ":""}${x.instr?"Instructions: "+esc(x.instr)+". ":""}${x.tests?"Tests: "+esc(x.tests):""}</div>`:""}
  <div class="s">Referred ${esc(sd(x.at.slice(0,10)))} by ${esc(x.refBy||"")}${x.sgAt?" · surgeon messaged "+esc(sd(x.sgAt.slice(0,10))):""}${x.famAt?" · family informed "+esc(sd(x.famAt.slice(0,10))):""}${x.remAt?" · reminded "+esc(sd(x.remAt.slice(0,10))):""}${(x.moves||[]).length?" · date changed "+x.moves.length+"×":""}${x.why?" · "+esc(x.why):""}</div>
  ${x.advice?`<div style="margin-top:4px;padding:6px 10px;background:var(--pale);border-radius:12px"><b>Advice:</b> ${esc(x.advice)}${x.fu?` · <b>Review:</b> ${esc(x.fu)}`:""} <small>(${esc(x.advBy||"")}, ${esc(sd((x.advAt||"").slice(0,10)))})</small></div>`:""}
  ${chk}
  <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${x.st==="wait"?wa1+btn("sgBook","Book date",x.id,x.sgAt?"p":""):""}
   ${x.st==="booked"?famBtn(false)+(x.date===tm&&!x.remAt?famBtn(true):"")+(S1&&!IP?btn("adm1","Admit",x.pid,x.date<=t?"p":"")+btn("sgAdm","Mark admitted",x.id):"")+(S1?"":btn("sgAdv","Record advice",x.id,x.date<=t?"p":""))+btn("sgBook","Change date",x.id):""}
   ${x.st==="admitted"?btn("sgDone","Surgery done",x.id,"p"):""}${(x.st==="done"&&!x.advice)||(S1&&x.st!=="wait"&&x.st!=="cancelled")?btn("sgAdv",x.advice?"Edit advice":"Record advice",x.id):""}${x.st==="done"&&x.advice&&!S1?btn("sgAdv","Edit advice",x.id):""}
   ${x.st==="wait"||x.st==="booked"?btn("sgCx","Cancel",x.id,"x"):""}</div></div>`}
function surgView(){const L=surgAll().filter(x=>!SG.sp||(x.sp||"Surgery")===SG.sp),t=today(),tm=addD(t,1);
 const G={wait:L.filter(x=>x.st==="wait"),booked:L.filter(x=>x.st==="booked"||x.st==="admitted"),done:L.filter(x=>x.st==="done"),cancelled:L.filter(x=>x.st==="cancelled")};
 G.wait.sort((a,b)=>({Urgent:0,"Within a week":1}[a.urg]??2)-({Urgent:0,"Within a week":1}[b.urg]??2)||a.at.localeCompare(b.at));
 G.booked.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));G.done.sort((a,b)=>String(b.doneAt).localeCompare(String(a.doneAt)));
 const tabs=[["wait","Waiting for date"],["booked","Booked"],["done","Done"],["cancelled","Cancelled"],["surgeons","Specialists"]];
 const todo=G.booked.filter(x=>x.st==="booked"&&((!x.famAt)||(x.date===tm&&!x.remAt))).length;
 return `<div class="row top"><h1 class="sp">Cross-referrals</h1></div>
  <p class="s">Refer from an OPD visit or a ward patient (Refer to specialist), WhatsApp the specialist, book the date they give, then WhatsApp the family. After the visit, record the specialist's advice.</p>
  <div class="row" style="gap:6px;flex-wrap:wrap">${["",...specList()].map(k=>btn("sgSp",k||"All specialities",k||"all",(SG.sp||"")===k?"p":"")).join("")}</div>
  ${todo?`<div class="warn">${todo} booking${todo>1?"s need":" needs"} the family informed or reminded.</div>`:""}
  <div class="row" style="gap:6px;flex-wrap:wrap;margin:8px 0">${tabs.map(([k,l])=>btn("sgTab",l+(G[k]?" · "+G[k].length:""),k,SG.tab===k?"p":"")).join("")}</div>
  ${SG.tab==="surgeons"?surgSurgeons():(G[SG.tab]||[]).map(surgCard).join("")||`<p class="empty">Nothing here.</p>`}`}
function surgSurgeons(){return `<div class="card">${surgeons().map(x=>`<div style="padding:4px 0"><b>${esc(x.name)}</b> ${x.spec?`<small>${esc(x.spec)}</small>`:""} ${tel(x.phone)}</div>`).join("")||`<p class="s">No specialists added yet.</p>`}
 <div style="margin-top:8px">${btn("sgEdit","Edit surgeons","","p")}</div></div>`}
function surgEdit(){form({t:"Visiting specialists",ok:"Save",v:{txt:surgeons().map(x=>[x.name,x.phone,x.spec].filter(Boolean).join(" | ")).join("\n")},f:[
  {t:"html",k:"i",w:1,h:`<p class="s">One specialist per line: <b>Name | WhatsApp number | speciality</b>. Use the speciality names <b>Surgery</b>, <b>General medicine (adult)</b> or <b>ENT</b>, or write a new one. Example: Dr. Ravi Kulkarni | 9845000000 | Surgery</p>`},{k:"txt",l:"Specialists",t:"area",w:1,noqh:1}],
  save:async r=>{const L=String(r.txt||"").split("\n").map(x=>x.trim()).filter(Boolean).map(l=>{const [name,phone,spec]=l.split("|").map(y=>(y||"").trim());return {name,phone:phone.replace(/[^\d+]/g,""),spec}});
   if(L.some(x=>!x.name))return "Each line needs a name.";const n={...S,surgeons:L};await db.doc("settings/main").set(n);S=n;toast("Specialists saved")}})}
function surgBanner(){try{if(!(can("opd")||can("consult")||isAdmin()))return "";const L=surgAll(),t=today(),tm=addD(t,1);
 const w=L.filter(x=>x.st==="wait").length,td=L.filter(x=>(x.st==="booked"||x.st==="admitted")&&x.date===t).length,rm=L.filter(x=>x.st==="booked"&&x.date===tm&&!x.remAt).length,fi=L.filter(x=>x.st==="booked"&&!x.famAt).length;
 const parts=[td&&td+" today",rm&&rm+" to remind for tomorrow",fi&&fi+" family not informed",w&&w+" waiting for specialist's date"].filter(Boolean);
 return parts.length?`<div class="warn">Cross-referrals: ${parts.join(" · ")} ${btn("nav","Open cross-referrals","surg")}</div>`:""}catch(e){return ""}}

function surgIpdCard(a){const L=surgAll().filter(x=>x.aid===a.id&&x.st!=="cancelled");
 return `<div class="card"><div class="row" style="align-items:center"><b class="sp">Specialist referrals</b>${a.out?"":btn("surgRefA","Refer to specialist",a.id)}</div>${L.map(x=>`<div style="padding:4px 0"><span class="tag" style="background:var(--sky)">${esc(x.sp||"Surgery")}</span> ${esc(x.surgeon)} · ${esc(x.dx)} — <b>${esc((SURG_ST[x.st]||[x.st])[0])}</b>${x.date?" "+esc(surgWhen(x)):""}${x.instr?`<div class="s">${esc(x.instr)}</div>`:""}${x.advice?`<div><b>Advice:</b> ${esc(x.advice)}${x.fu?" · Review: "+esc(x.fu):""}</div>`:""}</div>`).join("")||`<div class="s">None.</div>`}</div>`}
{const _s=ipSum;ipSum=function(a,p){return _s(a,p)+surgIpdCard(a)}}

/* ---- Dose check on save (agreed 27 Dec 2026). The dose the doctor finally writes is compared with the dose table
   (Dose master) for the child's weight and age:
   - above the maximum per dose or per day, or more than 25% above the per-kg dose  → red: saves only with a typed reason
   - below half the usual dose                                                    → yellow note, saves normally
   - weight-based drug and no weight recorded                                    → blocked until a weight is entered
   A drug with several regimens (e.g. ceftriaxone usual / meningitis) is flagged only if the dose fits none of them.
   Drugs with no rule, infusions and text-only rules are not checked. ---- */
function dcDoses(f){const t=String(f||"").trim();if(!t)return null;for(const k in FQN)if(FQN[k][0]===t||k===t.toUpperCase())return FQN[k][1];
 let m=t.match(/every\s*(\d+(?:\.\d+)?)\s*h/i);if(m)return 24/+m[1];m=t.match(/(\d+)\s*times/i);if(m)return +m[1];
 const T=t.toUpperCase();if(/\bQID\b/.test(T))return 4;if(/\bTDS\b|\bTID\b/.test(T))return 3;if(/\bBD\b|\bBID\b|TWICE/.test(T))return 2;if(/\bOD\b|ONCE A DAY|\bHS\b|BEDTIME/.test(T))return 1;if(/STAT|ONCE ONLY/.test(T))return 1;return null}
/* the typed dose as an amount in the rule's unit (mg, mcg, mL…), or null if it can't be read */
function dcAmt(txt,u,strength,type,g){const s=String(txt||"").replace(/,/g,"").replace(/½/g,".5").replace(/¼/g,".25").replace(/¾/g,".75");if(!s)return null;
 const U=x=>{x=x.toLowerCase();return x==="µg"?"mcg":x==="iu"?"IU":/^units?$/.test(x)||x==="u"?"U":x==="meq"?"mEq":x==="ml"?"mL":x};
 const m=s.match(/(\d*\.?\d+)\s*(mg|mcg|µg|g|iu|units?|u|meq|ml)\b/i);
 if(m){const n=+m[1],uu=U(m[2]);if(uu===u)return n;if(uu!=="mL"&&UCONV[uu]&&UCONV[u]&&u!=="mL")return n*UCONV[uu]/UCONV[u];
  if(uu==="mL"){const st=strOf(strength,type,g);if(st&&st.per==="mL"&&UCONV[st.u]&&UCONV[u])return n*st.amt*UCONV[st.u]/UCONV[u]}return null}
 const t=s.match(/(\d*\.?\d+)\s*(tab|cap|supp|sachet)/i);if(t){const st=strOf(strength,type,g);if(st&&st.per!=="mL"&&UCONV[st.u]&&UCONV[u])return +t[1]*st.amt*UCONV[st.u]/UCONV[u]}return null}
/* check one medicine line; returns {lvl:"block"|"red"|"low"|"", msg} */
function dcLine(x,wt,dd,ga){const g=x.drug||"";const T=g&&dosesFor(g);if(!T||!x.dose)return {lvl:""};
 const rt=String(x.route||"").toUpperCase();let regs=T.regs.filter(r=>inAge(r.ages,dd)&&!["txt","inf"].includes(r.mode));
 const sameRt=regs.filter(r=>rt&&(r.route.toUpperCase()===rt||(rt==="ORAL"&&r.route==="Oral")||(rt.startsWith("NG")&&r.route==="Oral")));if(sameRt.length)regs=sameRt;if(!regs.length)return {lvl:""};
 const perKg=r=>["d","kd","neo"].includes(r.mode);
 if(!(wt>0)&&regs.every(perKg))return {lvl:"block",msg:`Enter the weight first: ${g} is dosed per kg.`};
 const res=[];for(const r of regs){if(perKg(r)&&!(wt>0))continue;const c=doseCalc(r,wt,dd,x.strength,x.type,g,ga);if(!(c.amt>0))continue;
  const u=r.u==="-"?"":r.u,a=dcAmt(x.dose,u,x.strength,x.type,g);if(a==null)continue;const nd=dcDoses(x.freq)||c.n||1;c.amt=r.mode==="kd"&&!c.cap?c.amt*(c.n||1)/nd:c.amt;
  const over=(r.max&&a>+r.max*1.001)?`max ${r.max} ${u} a dose`:(r.maxd&&a*nd>+r.maxd*1.001)?`max ${r.maxd} ${u} a day`:a>c.amt*1.25+1e-9?`usual ${fmtN(c.amt)} ${u} (${r.ind})`:"";
  res.push({r,a,u,exp:c.amt,over,low:a<c.amt*0.5-1e-9})}
 if(!res.length)return {lvl:""};
 if(res.every(z=>z.over)){const z=res[0];return {lvl:"red",msg:`${g} ${fmtN(z.a)} ${z.u} is above the ${z.over}`}}
 if(res.every(z=>z.low)){const z=res.reduce((p,q)=>q.exp<p.exp?q:p);return {lvl:"low",msg:`${g} ${fmtN(z.a)} ${z.u} looks low (usual ${fmtN(z.exp)} ${z.u})`}}
 return {lvl:""}}
/* run on save. items: medicine lines. Returns {stop} (message to show, don't save) or {why, low} */
function doseGuard(items,wt,dd,ga){const L=(items||[]).map(x=>({x,c:dcLine(x,wt,dd,ga)}));
 const b=L.find(z=>z.c.lvl==="block");if(b)return {stop:b.c.msg};
 const red=L.filter(z=>z.c.lvl==="red"),low=L.filter(z=>z.c.lvl==="low").map(z=>z.c.msg);
 const dlg=[...document.querySelectorAll("#dlgs dialog")].pop();let box=dlg&&dlg.querySelector("#dcWhy");
 if(!red.length){if(box)box.remove();if(low.length)setTimeout(()=>toast("Check: "+low.join("; ")+"."),1600);return {low:low.join("; ")}}
 const msgs=red.map(z=>z.c.msg).join("; ");
 if(!box){const ft=dlg&&dlg.querySelector("footer");if(ft){ft.insertAdjacentHTML("beforebegin",`<div id="dcWhy" class="dcwhy"><b>⚠ Dose above the usual range</b><p>${esc(msgs)}.</p><label>Reason for this dose (goes into the record)<input id="dcWhyIn" autocomplete="off" placeholder="e.g. meningitis dose, discussed with consultant"></label></div>`);const i=dlg.querySelector("#dcWhyIn");if(i)i.focus()}
  return {stop:"Dose above the usual range. Check it, or type the reason and save again."}}
 box.querySelector("p").textContent=msgs+".";const why=(dlg.querySelector("#dcWhyIn")?.value||"").trim();
 if(why.length<3)return {stop:"Type the reason for this dose, then save again."};
 return {why:msgs+" · Reason: "+why+" · "+(ME?.name||"")+" "+nowS(),low:low.join("; ")}}

/* ---- Shift handover (agreed 27 Dec 2026): one card per admitted patient, filled in by the app (vitals/PEWS, doses due
   and missed, IV fluid, oxygen, pending labs, discharge / referral). The outgoing nurse adds ticks only: watch closely,
   concern chips, child's activity, one short note. She taps "Handed over"; the incoming nurse taps "Received" from her own
   login. Nurses only sign off. It is a reminder, not compulsory: a banner from 7:30 / 19:30, and on the administrator's
   dashboard if not received by 8:30 / 20:30. Saved as quality kind "ho", id ho-<date>-<AM|PM>. ---- */
const HO_CH=["Any new complaint","Fever","Poor feeding","Vomiting","Loose stools","Irritable / excessive cry","Nose block / mouth breathing","Breathing difficulty","Seizure","Low urine","Cannula problem","Parents worried"];
const HO_ACT=["","Active, playful","Less active","Lethargic / drowsy"];
function hoSlot(){const h=new Date().getHours();return {date:today(),slot:h<14?"AM":"PM"}}
const hoId=(d,s)=>"ho-"+d+"-"+s;
const hoLab=s=>s==="AM"?"8 AM handover (night → day)":"8 PM handover (day → night)";
function hoDoc(){const {date,slot}=hoSlot();return D.quality?.[hoId(date,slot)]||null}
function hoFacts(a){const p=P(a.pid),now=Date.now(),t=today(),tm=addD(t,1),y=addD(t,-1),F=[];
 const live=(a.meds||[]).filter(m=>!m.stop||tsd(m.stop)>now);
 const up=[],late=[];for(const m of live){for(const s of [...slots(m,y),...slots(m,t),...slots(m,tm)]){const st=slotSt(a,m,s),ms=tsd(s)-now;
   const lb=rxName(m)+" "+(s.slice(0,10)===t?"":s.slice(0,10)===tm?"tomorrow ":"yesterday ")+s.slice(11);if(st==="late"&&ms>-864e5)late.push(lb);else if(ms>=-36e5&&ms<=432e5&&!gOf(a,m,s))up.push(lb)}}
 const iv=live.filter(m=>num(m.rate)>0||/IV FLUID/i.test(m.type||"")).map(m=>rxName(m)+(num(m.rate)?" @ "+m.rate+" mL/h":""));
 const ch=(a.chart||[]).slice().sort((x,z)=>x.at<z.at?-1:1),lv=[...ch].reverse().find(x=>x.hr||x.rr||x.temp||x.spo2||x.o2);
 const fi=[...ch].reverse().find(x=>num(x.fio2));const ox=fi&&num(fi.fio2)>21?"Oxygen, FiO₂ "+fi.fio2+"%":"";
 const labs=all("labs").filter(l=>l.pid===a.pid&&l.date>=a.date&&l.st!=="reported"&&l.st!=="cancelled").map(l=>l.test);
 const ref=all("quality").filter(q=>q.kind==="surg"&&q.pid===a.pid&&!["done","cancelled"].includes(q.st)).map(q=>q.sp);
 const ps=typeof pewsOn==="function"&&pewsOn(a)?pewsLast(a):null;
 return {p,up,late,iv,ox,labs,ref,lv,pews:ps?ps.tot:null,day:diff(a.date,t)+1}}
function hoCard(a,e,doc){const f=hoFacts(a),p=f.p,w=wtNow(a.pid)||a.wt;
 const v=f.lv?[f.lv.temp&&"T "+f.lv.temp,f.lv.hr&&"HR "+f.lv.hr,f.lv.rr&&"RR "+f.lv.rr,(f.lv.spo2||f.lv.o2)&&"SpO₂ "+(f.lv.spo2||f.lv.o2)].filter(Boolean).join(" · ")+" ("+esc(String(f.lv.at||"").slice(11,16))+")":"No vitals yet";
 const row=(l,x,c)=>x?`<div class="hor${c?" "+c:""}"><b>${l}</b> ${x}</div>`:"";
 return `<div class="card hoc${e.watch?" hw":""}"><div class="row"><h3 class="sp">${e.watch?"⚠ ":""}${esc(a.bed||"")} · ${esc(p.name)}</h3>${f.pews!=null?pewsTag(f.pews):""}${doc&&doc.rBy?"":btn("hoTick",e.watch||e.chips?.length||e.act||e.note?"Edit ticks":"Add ticks",a.id)}</div>
 <p class="s">${esc(age(p))}${w?" · "+esc(w)+" kg":""} · ${esc(a.dx||"")} · day ${f.day}${a.ward?" · "+esc(a.ward):""}</p>
 ${p.allergy?`<div class="al1">Allergy: ${esc(p.allergy)}</div>`:""}
 ${row("Vitals",v)}${row("Due next 12 h",esc(f.up.slice(0,8).join(", "))+(f.up.length>8?" …":""))}${row("Missed / late",esc(f.late.join(", ")),"bad")}
 ${row("IV fluid",esc(f.iv.join(", ")))}${row("",esc(f.ox))}${row("Pending lab",esc(f.labs.join(", ")))}
 ${row("",[a.plan?"Discharge planned":"",f.ref.length?"Specialist referral: "+esc(f.ref.join(", ")):""].filter(Boolean).join(" · "))}
 ${e.act||e.chips?.length||e.note?`<div class="hoN">${e.act?`<b>Activity:</b> ${esc(e.act)}. `:""}${(e.chips||[]).map(c=>`<span class="tag y">${esc(c)}</span>`).join(" ")}${e.note?` <i>${esc(e.note)}</i>`:""}</div>`:""}</div>`}
function hoList(doc){const pts=doc?.pts||{};return inAdm().map(a=>({a,e:pts[a.id]||{},f:null})).sort((x,z)=>{
 const w=(z.e.watch?1:0)-(x.e.watch?1:0);if(w)return w;const pz=pewsOn?.(z.a)?(pewsLast(z.a)?.tot??0):0,px=pewsOn?.(x.a)?(pewsLast(x.a)?.tot??0):0;if(pz!==px)return pz-px;
 return (x.a.ward+"|"+x.a.bed).localeCompare(z.a.ward+"|"+z.a.bed,undefined,{numeric:true})})}
function hoView(){const {date,slot}=hoSlot(),doc=D.quality?.[hoId(date,slot)]||null,L=hoList(doc);
 const st=doc?.rBy?`<span class="tag g">Received by ${esc(doc.rBy)} at ${esc(doc.rAt.slice(11,16))}</span>`:doc?.hBy?`<span class="tag y">Handed over by ${esc(doc.hBy)} at ${esc(doc.hAt.slice(11,16))}. Waiting for the incoming nurse.</span>`:`<span class="tag">Not handed over yet</span>`;
 const acts=doc?.rBy?btn("hoPrint","Print","", ""):doc?.hBy?(doc.hBy!==(ME.name||op)||isAdmin()?btn("hoRcv","Received","","p"):"")+btn("hoPrint","Print",""):btn("hoDone","Handed over","","p")+btn("hoPrint","Print","");
 const old=all("quality").filter(q=>q.kind==="ho"&&q.id!==hoId(date,slot)).sort((x,z)=>x.id<z.id?1:-1).slice(0,6);
 return `<div class="row top"><h1 class="sp">Shift handover</h1>${acts}</div><p class="s">${esc(hoLab(slot))} · ${esc(fd(date))} · ${L.length} patient${L.length===1?"":"s"}</p><p>${st}</p>
 <p class="s">The app fills in each card. Tap <b>Add ticks</b> for patients you are worried about. Sick patients come first.</p>
 ${L.length?L.map(x=>hoCard(x.a,x.e,doc)).join(""):`<div class="card"><p>No admitted patients.</p></div>`}
 ${old.length?`<h2>Earlier handovers</h2><div class="card">${old.map(q=>`<div class="li"><div><b>${esc(hoLab(q.slot))} · ${esc(fd(q.date))}</b><div class="s">${q.hBy?"By "+esc(q.hBy):"Not handed over"}${q.rBy?" · received by "+esc(q.rBy)+" "+esc(q.rAt.slice(11,16)):""} · ${Object.values(q.pts||{}).filter(e=>e.watch).length} to watch</div></div>${btn("hoPrint","Print",q.id)}</div>`).join("")}</div>`:""}`}
async function hoEnsure(){const {date,slot}=hoSlot(),id=hoId(date,slot);if(!D.quality?.[id])await put("quality",{id,kind:"ho",date,slot,pts:{}});return id}
function hoTickForm(aid){const a=D.admissions[aid];if(!a)return;const doc=hoDoc(),e=(doc?.pts||{})[aid]||{};
 form({t:"Handover · "+(a.bed||"")+" "+P(a.pid).name,ok:"Save",v:{watch:!!e.watch,chips:e.chips||[],act:e.act||"",note:e.note||""},f:[
  {k:"watch",l:"⚠ Watch closely (puts this patient at the top)",t:"chk",w:1},
  {k:"chips",l:"Concerns",t:"checks",w:1,o:HO_CH,d:e.chips||[]},
  {k:"act",l:"Child's activity",t:"select",o:HO_ACT},
  {k:"note",l:"Short note (only if needed)",w:1,ph:"e.g. new cough since evening, doctor informed"}],
  save:async r=>{if(r.chips.includes("Any new complaint")&&!r.note)return "Write the new complaint in the short note.";
   const id=await hoEnsure();await mut("quality",id,d=>{const P2=d.pts||(d.pts={});P2[aid]={watch:r.watch,chips:r.chips,act:r.act,note:r.note,by:ME.name||op,at:nowS()}});toast("Saved")}})}
async function hoDone(){const doc=hoDoc();const w=Object.values(doc?.pts||{}).filter(e=>e.watch).length;
 if(!arm("hoDone","Tap Handed over again to confirm"+(w?" ("+w+" to watch).":". No patient is marked to watch.")))return;
 const id=await hoEnsure();await mut("quality",id,d=>{d.hBy=ME.name||op;d.hAt=nowS()});toast("Handed over. The incoming nurse taps Received.")}
async function hoRcv(){const doc=hoDoc();if(!doc?.hBy){toast("Not handed over yet.");return}if(!arm("hoRcv","Tap Received again to confirm you have taken over."))return;
 await mut("quality",doc.id,d=>{d.rBy=ME.name||op;d.rAt=nowS()});toast("Handover received")}
function hoPrint(id){const doc=id?D.quality?.[id]:hoDoc(),date=doc?.date||today(),slot=doc?.slot||hoSlot().slot;
 const L=id&&doc?Object.entries(doc.pts||{}).map(([aid,e])=>({a:D.admissions[aid],e})).filter(x=>x.a):hoList(doc);
 const tr=L.map(({a,e})=>{const f=hoFacts(a);return `<tr><td>${e.watch?"⚠ ":""}${esc(a.bed||"")}</td><td><b>${esc(f.p.name)}</b><br>${esc(age(f.p))} · ${esc(a.dx||"")}${f.p.allergy?"<br><b>Allergy: "+esc(f.p.allergy)+"</b>":""}</td><td>${f.pews??""}</td><td>${esc(f.up.slice(0,6).join(", "))}${f.late.length?"<br><b>Missed: "+esc(f.late.join(", "))+"</b>":""}</td><td>${esc([...f.iv,f.ox].filter(Boolean).join(", "))}</td><td>${esc(f.labs.join(", "))}</td><td>${esc([e.act,...(e.chips||[])].filter(Boolean).join(", "))}${e.note?"<br>"+esc(e.note):""}</td></tr>`}).join("");
 printHtml("Shift handover",`<h2>Teggi Hospital · Shift handover</h2><p>${esc(hoLab(slot))} · ${esc(fd(date))}</p><table style="width:100%;border-collapse:collapse;font-size:11px" border="1" cellpadding="4"><tr><th>Bed</th><th>Patient</th><th>PEWS</th><th>Doses due / missed</th><th>IV / O₂</th><th>Pending lab</th><th>Concerns</th></tr>${tr}</table><p style="margin-top:14px">Handed over by: ${esc(doc?.hBy||"________________")} ${doc?.hAt?esc(doc.hAt.slice(11,16)):""} &nbsp;&nbsp; Received by: ${esc(doc?.rBy||"________________")} ${doc?.rAt?esc(doc.rAt.slice(11,16)):""}</p>`,"landscape")}
function hoBanner(){try{if(!ME||!(ME.role==="nurse"||isAdmin())||view==="ho")return "";const n=new Date(),hm=n.getHours()*60+n.getMinutes(),doc=hoDoc();if(doc?.rBy||!inAdm().length)return "";
 const win=(hm>=450&&hm<=525)||(hm>=1170&&hm<=1245),late=(hm>510&&hm<=600)||(hm>1230&&hm<=1320);
 if(ME.role==="nurse"&&win)return `<div class="card warn" style="margin-bottom:12px"><b>Shift handover is due.</b> ${btn("nav","Open handover","ho")}</div>`;
 if(isAdmin()&&late)return `<div class="card warn" style="margin-bottom:12px"><b>${doc?.hBy?"Handover given but not yet received":"Shift handover not done yet"}</b> (${esc(hoLab(hoSlot().slot))}). ${btn("nav","Open handover","ho")}</div>`;return ""}catch(e){return ""}}

/* ---- Screen use (agreed 28 Dec 2026): for about 3 weeks the app counts how often each person opens each screen.
   Counts only, no patient details. Saved in batches (every 3 minutes, and when the app is hidden) as quality kind "use",
   one record per person per day: id use-<date>-<user id>. The administrator sees the report under Administration → Screen use.
   The menus are not changed automatically; we decide together afterwards. ---- */
let USE_LAST=null,USE_PEND={},USE_T=null;
function useTick(v){try{if(!ME||!ME.id||!v||v===USE_LAST)return;USE_LAST=v;if(v==="pt")return;try{if(!isAdmin()&&typeof menuOk==="function"&&!menuOk(v))return}catch(e){}USE_PEND[v]=(USE_PEND[v]||0)+1;if(!USE_T)USE_T=setTimeout(useFlush,180000)}catch(e){}}
async function useFlush(){clearTimeout(USE_T);USE_T=null;const P2=USE_PEND;if(!Object.keys(P2).length||!ME||!ME.id||!db)return;USE_PEND={};
 const day=today(),id="use-"+day+"-"+ME.id;
 try{if(D.quality?.[id])await mut("quality",id,d=>{const c=d.c||(d.c={});for(const k in P2)c[k]=(c[k]||0)+P2[k];d.name=ME.name||op;d.role=ME.role});
  else await put("quality",{id,kind:"use",date:day,uid:ME.id,name:ME.name||op,role:ME.role,c:P2})}
 catch(e){for(const k in P2)USE_PEND[k]=(USE_PEND[k]||0)+P2[k]}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")useFlush()});
const USEV={days:21};
function useView(){const from=addD(today(),-(USEV.days-1)),R=all("quality").filter(q=>q.kind==="use"&&q.date>=from);
 const nm=k=>TITLE[k]||k,people={};for(const q of R){const p=people[q.uid]||(people[q.uid]={name:q.name,role:q.role,days:new Set(),c:{}});p.name=q.name||p.name;p.role=q.role||p.role;p.days.add(q.date);for(const k in q.c||{})p.c[k]=(p.c[k]||0)+q.c[k]}
 const first=R.reduce((m,q)=>!m||q.date<m?q.date:m,"");
 const roles=[...MENU_ROLES,["admin","Administrator"]];
 const sect=([r,label])=>{const P3=Object.values(people).filter(p=>p.role===r);if(!P3.length)return "";
  const menu=r==="admin"?[...NAVKEYS]:menuList(r),tot={},who={};for(const p of P3)for(const k in p.c){tot[k]=(tot[k]||0)+p.c[k];(who[k]||(who[k]=new Set())).add(p.name)}
  const keys=[...new Set([...menu,...Object.keys(tot)])].sort((x,z)=>(tot[z]||0)-(tot[x]||0));
  const never=menu.filter(k=>!tot[k]),rare=menu.filter(k=>tot[k]&&tot[k]<=P3.length*2);
  return `<h2>${esc(label)} <small>(${P3.length} ${P3.length===1?"person":"people"})</small></h2><div class="card">
  ${never.length?`<p><span class="tag r">Never opened</span> ${never.map(k=>esc(nm(k))).join(", ")}</p>`:""}${rare.length?`<p><span class="tag y">Rarely opened</span> ${rare.map(k=>esc(nm(k))).join(", ")}</p>`:""}
  <table class="tbl" style="width:100%"><tr><th>Screen</th><th style="text-align:right">Times opened</th><th>Opened by</th><th>In their menu</th></tr>${keys.map(k=>`<tr><td>${esc(nm(k))}</td><td style="text-align:right">${tot[k]||0}</td><td class="s">${esc([...(who[k]||[])].join(", "))}</td><td>${menu.includes(k)?"Yes":"No"}</td></tr>`).join("")}</table>
  <h3 style="margin-top:12px">Each person</h3>${P3.sort((a,b)=>a.name.localeCompare(b.name)).map(p=>{const top=Object.entries(p.c).sort((a,b)=>b[1]-a[1]);const n=top.reduce((s,x)=>s+x[1],0);
   return `<div class="li"><div><b>${esc(p.name)}</b><div class="s">${p.days.size} day${p.days.size===1?"":"s"} active · ${n} screens opened</div><div class="s">${top.slice(0,8).map(([k,v])=>esc(nm(k))+" "+v).join(" · ")}</div></div></div>`}).join("")}</div>`};
 return `<div class="row top"><h1 class="sp">Screen use</h1><label class="f" style="max-width:180px">Period<select id="use_days">${[[7,"Last 7 days"],[21,"Last 3 weeks"],[60,"Last 2 months"]].map(([v,l])=>`<option value="${v}"${USEV.days===v?" selected":""}>${l}</option>`).join("")}</select></label></div>
 <p class="s">How often each person opened each screen. Counts only, no patient details. ${first?"Counting since "+esc(fd(first))+".":"No counts yet: they start as staff use the app."} Nothing changes in the menus by itself; we decide together.</p>
 ${R.length?roles.map(sect).join(""):`<div class="card"><p>No counts yet.</p></div>`}`}
document.addEventListener("change",e=>{if(e.target.id==="use_days"){USEV.days=+e.target.value;render()}});

/* ---- Discharge summary: check before printing or sending (agreed 28 Dec 2026) ---- */
function disMissing(a){const death=a.outc==="Death",m=[];if(!(a.fdx||"").trim())m.push("Final diagnosis");
 if(!death){if(!(a.rx||[]).length)m.push("Medicines at discharge");if(!a.review)m.push("Follow-up date");if(!(a.cond||"").trim())m.push("Condition at discharge");if(!String(a.dwt||"").trim())m.push("Weight at discharge")}return m}
function disGo(a,then){if(!a)return;const m=disMissing(a);if(!m.length)return then();
 form({t:"Discharge summary is not complete",ok:"Print / send anyway",v:{},f:[{t:"html",k:"i",w:1,h:`<p>These are empty:</p><ul>${m.map(x=>`<li><b>${esc(x)}</b></li>`).join("")}</ul><p>${can("clinical")?btn("disFix","Fix now",a.id,"p"):"Ask the doctor to complete the summary."}</p>`}],save:async()=>{setTimeout(then,50)}})}
function disFix(id){document.querySelectorAll("#dlgs dialog").forEach(d=>{try{d.close();d.remove()}catch(e){}});A.dis(id)}

/* ---- date of joining: entered in Salaries & payouts → Set salary; shown only (salary sums unchanged) ---- */
const dojOf=u=>(D.payroll?.["sal_"+u.id]||{}).doj||"";
function dojSvc(d){const a=parse(d),b=parse(today());let m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();if(b.getDate()<a.getDate())m--;
 if(m<0)return "joins soon";const y=Math.floor(m/12),r=m%12;return y?`${y} y ${r} m`:`${r} m`}
function dojTag(u){const d=dojOf(u);return d?`<span class="s">Joined ${esc(fd(d))} · ${esc(dojSvc(d))}</span>`:`<span class="s" style="opacity:.7">Joining date not set</span>`}

const isOwner=()=>isAdmin()&&(ME.owner===true||ME.owner===undefined);
/* ---- money printouts: OPD receipt, advance receipt, payment receipt, IPD / lab bills ---- */
const MCSS=`.mb{font-size:10pt}.mb .mh{display:flex;justify-content:space-between;align-items:flex-start;gap:6mm;padding-bottom:2.5mm;border-bottom:1.6pt solid #222}
.mb .mh .hn{font-size:17pt;font-weight:700;color:#111;letter-spacing:.2px;line-height:1.15}.mb .mh .hn .kn{font-size:12pt;font-weight:700;margin-left:2mm}
.mb .mh .ad{font-size:8.6pt;line-height:1.35;margin-top:1mm}.mb .mh .dr{text-align:right;font-size:9.5pt;line-height:1.35}.mb .mh .dr b{font-size:10.5pt}
.mb .band{margin:3mm 0 0;border:1pt solid #333;border-bottom:0;text-align:center;font-weight:700;letter-spacing:1.5px;font-size:11pt;padding:1.2mm;background:rgba(0,0,0,.06)}
.mb table{width:100%;border-collapse:collapse}.mb .ib td{border:1pt solid #333;vertical-align:top;padding:1.6mm 2.4mm;width:50%}
.mb .kv{display:grid;grid-template-columns:30mm 1fr;column-gap:2mm;row-gap:.2mm;font-size:9.3pt}.mb .kv>span:nth-child(odd){font-weight:700;color:#333;text-transform:uppercase;font-size:8.2pt;padding-top:.3mm}
.mb .it{margin-top:3mm}.mb .it th,.mb .it td{border:1pt solid #333;padding:.9mm 2mm;font-size:9.3pt}.mb .it th{text-align:left;text-transform:uppercase;font-size:8.2pt;background:rgba(0,0,0,.06)}.mb .r{text-align:right;white-space:nowrap}.mb .c{text-align:center}
.mb .tt{margin:2mm 0 0 auto;width:92mm}.mb .tt td{padding:.5mm 2mm;font-size:9.6pt}.mb .tt td:first-child{text-transform:uppercase;font-size:8.6pt;font-weight:700;color:#333}.mb .tt .big td{border-top:1.2pt solid #222;font-size:11pt;font-weight:700;color:#000}
.mb .wd{margin-top:2mm;font-size:9.4pt}.mb .wd b{text-transform:uppercase}.mb .hx{margin-top:3mm;font-weight:700;font-size:8.6pt;text-transform:uppercase}
.mb .ft2{display:flex;justify-content:space-between;align-items:flex-end;margin-top:5mm;break-inside:avoid;page-break-inside:avoid;gap:6mm;font-size:8.6pt}.mb .stp{text-align:center;min-width:52mm}.mb .stp .bx{height:16mm;border-bottom:1pt solid #333;margin-bottom:1mm}
.mb .void{color:#b00;font-weight:700;text-align:center;font-size:12pt;border:1.5pt solid #b00;margin-top:2mm;padding:1mm}
.mb .mnt{font-size:8.2pt;color:#444;margin-top:2mm}
body.a5l .mb{font-size:8.8pt}body.a5l .pg{padding:6mm 9mm 4mm}body.a5l .mb .mh{padding-bottom:1.5mm}body.a5l .mb .mh .hn{font-size:14pt}body.a5l .mb .mh .ad,body.a5l .mb .mh .dr{font-size:8pt}body.a5l .mb .band{margin-top:2mm;padding:.7mm;font-size:10pt}body.a5l .mb .ib td{padding:1mm 2mm}body.a5l .mb .kv{row-gap:0;font-size:8.6pt}body.a5l .mb .kv>span:nth-child(odd){font-size:7.6pt}body.a5l .mb .it{margin-top:2mm}body.a5l .mb .it th,body.a5l .mb .it td{padding:.6mm 1.6mm;font-size:8.6pt}body.a5l .mb .tt{margin-top:1.2mm}body.a5l .mb .tt td{padding:.3mm 2mm;font-size:8.8pt}body.a5l .mb .tt .big td{font-size:10pt}body.a5l .mb .wd{margin-top:1mm;font-size:8.6pt}body.a5l .mb .mnt{margin-top:1mm}body.a5l .mb .ft2{margin-top:1.5mm}body.a5l .mb .stp .bx{height:9mm}`;
const mRs=n=>num(n).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
const mDr=()=>{const nm=(S.doctors||DEF.doctors||[]).find(d=>/prashanth/i.test(d))||"Dr. Prashanth Teggi",r=regOf(nm);return {nm:nm.replace(/Teggi$/,"S. Teggi"),qual:r.qual||"MBBS, MD (Paediatrics)",reg:r.reg}};
const mNow=()=>{const d=new Date(),p=x=>String(x).padStart(2,"0");return fd(today())+" "+p(d.getHours())+":"+p(d.getMinutes())};
const mHead=t=>{const d=mDr();return `<div class="mh"><div><div class="hn">Teggi Hospital<span class="kn">ತೆಗ್ಗಿ ಆಸ್ಪತ್ರೆ</span></div><div class="ad">Mother &amp; Child Care · Gandhi Circle, Gandhi Nagar, Bilagi, Bagalkote, Karnataka – 587116<br>Phone: 7259990914</div></div>
 <div class="dr"><b>${esc(d.nm)}</b><br>${esc(d.qual)}${d.reg?`<br>Reg. No. ${esc(d.reg)}`:""}</div></div><div class="band">${esc(t)}</div>`};
const mKV=rows=>`<div class="kv">${rows.filter(r=>r&&r[1]!==undefined&&r[1]!==null&&String(r[1]).trim()!=="").map(([k,v,b])=>`<span>${esc(k)}</span><span>${b?"<b>"+esc(v)+"</b>":esc(v)}</span>`).join("")}</div>`;
const mInfo=(L,R)=>`<table class="ib"><tr><td>${mKV(L)}</td><td>${mKV(R)}</td></tr></table>`;
const mAge=p=>[p.dob?age(p):"",p.sex].filter(Boolean).join(" / ");
const mFoot=by=>`<div class="ft2"><div><b>OPERATOR / RECEIVED BY:</b> ${esc(by||ME?.name||op||"")} <span style="color:#555">[ printed ${esc(mNow())} ]</span><div style="color:#555;margin-top:.8mm">Computer-generated document · Help: 7259990914</div></div><div class="stp"><div class="bx"></div>For Teggi Hospital<br><b>AUTHORISED SIGNATORY</b></div></div>`;
const mPrint=(title,body,big)=>{const pdf=!!PDFMODE,page=pdf||big?"A4":"A5 landscape";printHtml(title,`<style>${MCSS}</style><div class="pg mb">${body}</div>`,page)};
const mStay=a=>{if(!a)return "";const n=Math.max(1,Math.round((parse(a.out||today())-parse(a.date))/864e5));return n+(n===1?" day":" days")+(a.out?"":" so far")};
const mPt=(p,big)=>[["Patient name",p.name||"",1],["Age / gender",mAge(p)],["UHID",p.uhid||""],big?["Parent / guardian",p.guard||p.fname||""]:null,["Mobile",p.phone||""],["Address",p.place||p.addr||""]];

function receiptPrint(v){const p=P(v.pid),no="OPD-"+String(v.date).slice(2).replace(/-/g,"")+"-"+v.tok,fee=num(v.fee);
 mPrint("Receipt "+no,`${mHead("OPD RECEIPT")}${mInfo(mPt(p),[["Receipt no.",no,1],["Receipt date",fd(v.date)+" "+(v.time||"")],["Token",v.tok],["Department","OPD"],["Doctor",v.doctor||""]])}
 <table class="it"><tr><th style="width:9mm">No</th><th>Description</th><th class="r" style="width:32mm">Amount (₹)</th></tr><tr><td class="c">1</td><td>${esc(VT[v.type]||"OPD consultation")}</td><td class="r">${mRs(fee)}</td></tr></table>
 <table class="tt"><tr class="big"><td>Amount received</td><td class="r">₹ ${mRs(fee)}</td></tr><tr><td>Payment mode</td><td class="r">${esc(v.mode||"")}</td></tr></table>
 <div class="wd">(₹) <b>${esc(words(fee))} rupees only</b></div>${mFoot(v.feeBy||ME.name||op)}`)}

function advReceipt(a,i){const p=P(a.pid),x=(a.advs||[])[i];if(!x)return;const no=(a.ip||"IP")+"-A"+(i+1);
 mPrint("Advance receipt "+p.name,`${mHead("IPD ADVANCE / DEPOSIT RECEIPT")}${mInfo(mPt(p),[["Receipt no.",no,1],["Receipt date",fd(x.date)+" "+(x.time||"")],["IP no.",a.ip||""],["Ward / bed",[a.ward,a.bed].filter(Boolean).join(" · ")],["Admitted under",a.doctor||""]])}
 <table class="it"><tr><th style="width:9mm">No</th><th>Description</th><th class="r" style="width:32mm">Amount (₹)</th></tr><tr><td class="c">1</td><td>Advance deposit towards the hospital stay</td><td class="r">${mRs(x.amt)}</td></tr></table>
 <table class="tt"><tr class="big"><td>Amount deposited</td><td class="r">₹ ${mRs(x.amt)}</td></tr><tr><td>Payment mode</td><td class="r">${esc(x.mode||"")}</td></tr></table>
 <div class="wd">(₹) <b>${esc(words(x.amt))} rupees only</b></div>${mFoot(x.by)}`)}

function payRcpt(b,i){const x=(b.pays||[])[i];if(!x)return;const p=b.pid?P(b.pid):{name:b.who||"Walk-in customer"},a=D.admissions[b.aid],no=b.no+"-R"+(i+1);
 mPrint("Receipt "+no,`${mHead(a?"IPD RECEIPT":"RECEIPT")}${mInfo(mPt(p),[["Receipt no.",no,1],["Receipt date",fd(x.date)+" "+(x.time||"")],["Bill no.",b.no],a?["IP no.",a.ip||""]:null,a?["Ward",a.ward||""]:null])}
 <table class="it"><tr><th style="width:9mm">No</th><th>Description</th><th class="r" style="width:32mm">Amount (₹)</th></tr><tr><td class="c">1</td><td>Payment received against bill ${esc(b.no)}</td><td class="r">${mRs(x.amt)}</td></tr></table>
 <table class="tt"><tr class="big"><td>Amount received</td><td class="r">₹ ${mRs(x.amt)}</td></tr><tr><td>Payment mode</td><td class="r">${esc(x.mode||"")}</td></tr><tr><td>Balance due</td><td class="r">₹ ${mRs(Math.max(0,b.due))}</td></tr></table>
 <div class="wd">(₹) <b>${esc(words(x.amt))} rupees only</b></div>${mFoot(x.by)}`)}

function billPrint(b){if(b.kind==="pharmacy")return phPrint(b);const p=b.pid?P(b.pid):{name:b.who||"Walk-in customer"},a=D.admissions[b.aid];
 const ipd=a&&b.part!=="ls",title=b.part==="ls"?"LAB & SERVICES BILL":ipd?(b.interim?"INTERIM BILL (DUE BILL)":"FINAL BILL"):String(billKind(b)||"Bill").toUpperCase();
 const tot=net(b),gross=lines(b),advs=(b.pays||[]).filter(x=>x.mode==="Advance"),adv=r2(advs.reduce((s,x)=>s+num(x.amt),0)),pd=paid(b),other=r2(pd-adv),due=num(b.due);
 const hasDt=b.items.some(i=>i.dt),pays=b.pays||[],AV=(a&&a.advs)||[];let ai=0;
 const byOf=x=>x.by||(x.mode==="Advance"?((AV[ai++]||{}).by||[...new Set(AV.map(y=>y.by).filter(Boolean))].join(", ")):"");
 const PB=pays.map(byOf),opBy=[...pays].map((x,k)=>[x,PB[k]]).reverse().find(([x,b2])=>x.mode!=="Advance"&&b2)?.[1]||PB.find(Boolean)||ME.name||op;
 const big=!!(b.items.length>5||pays.length>1||hasDt||(a&&(a.moves||[]).length>1)||PDFMODE);
 const R=[["Bill no.",b.no,1],["Bill date",fd(b.date)+" "+(b.time||"")]];
 if(a){if(big)R.push(["IP no.",a.ip||""],["Ward / bed",[a.ward,a.bed].filter(Boolean).join(" · ")],["Admitted",fd(a.date)+" "+(a.time||"")],["Discharged",a.out?fd(a.out)+" "+(a.otime||""):"Still admitted"],["Stay",mStay(a)],["Admitted under",a.doctor||""]);
  else R.push(["IP no. / ward",[a.ip,a.ward,a.bed].filter(Boolean).join(" · ")],["Stay",fd(a.date)+" – "+(a.out?fd(a.out):"now")+" ("+mStay(a)+")"],["Admitted under",a.doctor||""])}
 if(b.payer&&b.payer!=="Cash")R.push(["Payer",b.payer]);
 const ph=pays.map((x,k)=>`<tr><td class="c">${k+1}</td><td>${esc(fd(x.date))}</td><td>${esc(x.mode==="Advance"?"Advance / deposit":"Payment")}</td><td>${esc(x.mode==="Advance"?(x.note||"Adjusted"):x.mode)}</td><td>${esc(PB[k]||"")}</td><td class="r">${mRs(x.amt)}</td></tr>`).join("");
 mPrint("Bill "+b.no,`${mHead(title)}${b.void?`<div class="void">CANCELLED BILL</div>`:""}${mInfo(mPt(p,big),R)}
 <table class="it"><tr><th style="width:9mm">No</th><th>Particulars</th>${hasDt?"<th>Date(s)</th>":""}<th class="r" style="width:16mm">Unit</th><th class="r" style="width:24mm">Rate (₹)</th><th class="r" style="width:28mm">Amount (₹)</th></tr>
 ${b.items.map((i,k)=>`<tr><td class="c">${k+1}</td><td>${esc(i.name)}</td>${hasDt?`<td>${esc(i.dt||"")}</td>`:""}<td class="r">${esc(i.qty)}</td><td class="r">${mRs(i.rate)}</td><td class="r">${mRs(r2(num(i.qty)*num(i.rate)))}</td></tr>`).join("")}
 <tr><td colspan="${hasDt?5:4}"><b>TOTAL (₹)</b></td><td class="r"><b>${mRs(gross)}</b></td></tr></table>
 <table class="tt"><tr><td>Billed amount</td><td class="r">${mRs(gross)}</td></tr>${num(b.disc)?`<tr><td>Discount / concession</td><td class="r">– ${mRs(b.disc)}</td></tr><tr><td>Total payable</td><td class="r">${mRs(tot)}</td></tr>`:""}
 ${adv?`<tr><td>Advance / deposit</td><td class="r">– ${mRs(adv)}</td></tr>`:""}${other?`<tr><td>Paid</td><td class="r">– ${mRs(other)}</td></tr>`:""}
 <tr class="big"><td>${b.void?"Bill cancelled":due>0?"Net payable":due<0?"Refunded":"Fully paid"}</td><td class="r">₹ ${mRs(Math.abs(due))}</td></tr></table>
 <div class="wd">(₹) <b>${esc(words(due>0?due:tot))} rupees only</b> ${due>0?"due":"(total bill)"}</div>
 ${pays.length&&big?`<div class="hx">Payment history</div><table class="it" style="margin-top:1mm"><tr><th style="width:9mm">No</th><th>Date</th><th>Type</th><th>Mode</th><th>Received by</th><th class="r">Amount (₹)</th></tr>${ph}<tr><td colspan="5"><b>TOTAL RECEIVED</b></td><td class="r"><b>${mRs(pd)}</b></td></tr></table>`:""}
 ${b.nodue&&!b.interim?`<div class="mnt">✓ ${esc(b.nodue)}</div>`:""}${big?`<div class="mnt">`:"<!--"}${ipd?"Lab tests, services and medicines are billed separately.":"Medicines are billed separately by the hospital pharmacy."}${big?"</div>":"-->"}
 ${mFoot(opBy)}`,big)}


/* ---- accordion side menu: group headings open to show their screens ---- */
let NAVOPEN=null,NAVV=null;
const navGOf=v=>NAVG.findIndex(([g,it])=>it.some(([k])=>k===v||(v==="pt"&&k==="patients")));
function navHtml(bd){const short=NAVSHORT();
 if(view!==NAVV){NAVV=view;const gi=navGOf(view);if(gi>=0)NAVOPEN=gi}
 if(!document.getElementById("navAcc")){const st=document.createElement("style");st.id="navAcc";st.textContent=`#side .grpb{display:flex;align-items:center;gap:8px;width:100%;text-align:left;background:none;border:0;border-radius:12px;padding:11px 12px;margin-top:4px;font:inherit;font-weight:800;color:inherit;cursor:pointer;justify-content:flex-start}
#side .grpb:hover{background:#ffffff14}#side .grpb .ar{margin-left:auto;transition:transform .15s;opacity:.6}#side .grpb.on .ar{transform:rotate(90deg)}#side .grpb .n{font-weight:600;font-size:.8em;opacity:.55}
#side .grpb i{font-style:normal;background:var(--orange,#e8734a);color:#241002;border-radius:10px;padding:0 7px;font-size:.78em;font-weight:700}#side .sub{display:flex;flex-direction:column;gap:2px;padding-left:8px;border-left:2px solid #ffffff22;margin:0 0 6px 14px}`;document.head.appendChild(st)}
 const item=([k,l])=>`<button data-a="nav" data-id="${k}" ${view===k||(view==="pt"&&k==="patients")?'aria-current="page"':""}>${l}${bd[k]?`<i>${bd[k]}</i>`:""}</button>`;
 return NAVG.map(([g,items],gi)=>{const it=items.filter(([k])=>viewOk(k));if(!it.length)return "";if(short)return it.map(item).join("");
  const open=NAVOPEN===gi,alerts=it.reduce((n,[k])=>n+(+bd[k]||0),0);
  return `<button class="grpb${open?" on":""}" data-a="navg" data-id="${gi}" aria-expanded="${open}">${esc(g)}${!open&&alerts?`<i>${alerts}</i>`:""}<span class="ar">›</span></button>`+(open?`<div class="sub">${it.map(item).join("")}</div>`:"")}).join("")}
/* ---- Expenses (administrator): UPI / bank / cheque / office-cash payments; stored in payroll (admin-only) ---- */
const EXPX_DEF=["Stationery & printing","Housekeeping supplies","Electricity","Water","Rent","Internet & phone","Repairs & maintenance","Equipment purchase","Medical gases (oxygen)","Laundry","Biomedical waste","Advertising","Professional fees (CA, lawyer)","Taxes & licences","Other"];
const EXPX_MODE=["UPI","Bank transfer","Cheque","Cash (office)"];
const expxCats=()=>(S.expCats&&S.expCats.length?S.expCats:EXPX_DEF);
const EX={m:null,open:null};
const expxAll=()=>all("payroll").filter(x=>x.kind==="exp");
function expxView(){const m=EX.m||today().slice(0,7);EX.m=m;
 const L=expxAll().filter(x=>String(x.date).slice(0,7)===m).sort((a,b)=>(b.date+(b.t||"")).localeCompare(a.date+(a.t||"")));
 const live=L.filter(x=>!x.void),tot=r2(live.reduce((s,x)=>s+num(x.amt),0));
 const drawer=all("expenses").filter(e=>!e.void&&String(e.date).slice(0,7)===m),dt=r2(drawer.reduce((s,e)=>s+num(e.amt),0));
 const by={};live.forEach(x=>{(by[x.cat]=by[x.cat]||[]).push(x)});
 const cats=Object.keys(by).sort((a,b)=>by[b].reduce((s,x)=>s+num(x.amt),0)-by[a].reduce((s,x)=>s+num(x.amt),0));
 const row=x=>`<div class="li"${x.void?' style="opacity:.55"':""}><div class="sp"><b>${inr(x.amt)}</b> · ${esc(fd(x.date))} · <span>${esc(x.mode||"")}</span>${x.to?" · "+esc(x.to):""}${x.bill?" · Bill "+esc(x.bill):""}<div class="s">${esc(x.note||"")}${x.eBy?` · added by ${esc(x.eBy)}`:""}${x.void?` · <b>Cancelled</b> by ${esc(x.voidBy||"")}: ${esc(x.voidWhy||"")}`:""}</div></div>${x.void?"":`<div>${btn("expxVoid","Cancel",x.id)}</div>`}</div>`;
 const mon=new Date(m+"-01T00:00").toLocaleDateString(langKn()?"kn-IN":"en-IN",{month:"long",year:"numeric"});
 return `<div class="card"><div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><div><h1>Expenses</h1><small>Bills paid by UPI, bank, cheque or office cash. Cash from the reception drawer is entered in Close my shift.</small></div>
 <div class="row" style="gap:8px;flex-wrap:wrap">${btn("expxAdd","+ Add expense","","p")}${btn("expxCsv","Download for Excel")}${btn("expxCats","Edit categories")}</div></div>
 <div class="row" style="gap:8px;align-items:center;margin-top:10px">${btn("expxMon","‹","-1")}<b style="min-width:150px;text-align:center">${esc(mon)}</b>${btn("expxMon","›","1")}</div>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-top:12px"><div style="background:#dbe6ff;border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:2px;color:#241a10"><b style="font-size:1.5em">${inr(tot)}</b><span>expenses this month</span></div><div style="background:#cdeedd;border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:2px;color:#241a10"><b style="font-size:1.5em">${inr(dt)}</b><span>cash from reception drawer</span></div><div style="background:#ffe7a6;border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:2px;color:#241a10"><b style="font-size:1.5em">${inr(r2(tot+dt))}</b><span>total spent</span></div></div>
 <h2 class="sec">By category</h2>${cats.length||dt?`<table class="tbl"><tr><th>Category</th><th class="r">Entries</th><th class="r">Amount</th></tr>${cats.map(c=>{const s=r2(by[c].reduce((a,x)=>a+num(x.amt),0));return `<tr data-a="expxOpen" data-id="${esc(c)}" style="cursor:pointer"><td><span>${EX.open===c?"▾":"▸"}</span> <span>${esc(c)}</span></td><td class="r">${by[c].length}</td><td class="r">${inr(s)}</td></tr>${EX.open===c?`<tr><td colspan="3">${by[c].map(row).join("")}</td></tr>`:""}`}).join("")}
 ${dt?`<tr><td>Cash from reception drawer (shift closings)</td><td class="r">${drawer.length}</td><td class="r">${inr(dt)}</td></tr>`:""}<tr><td><b>Total</b></td><td></td><td class="r"><b>${inr(r2(tot+dt))}</b></td></tr></table>`:`<p class="empty">No expenses entered for ${esc(mon)}.</p>`}
 ${L.filter(x=>x.void).length?`<h2 class="sec">Cancelled</h2>${L.filter(x=>x.void).map(row).join("")}`:""}</div>`}
function expxAdd(){const c=expxCats();
 form({t:"Add expense",ok:"Save expense",v:{date:today(),cat:c[0],mode:"UPI"},f:[{k:"date",l:"Date",t:"date",req:1},{k:"cat",l:"Category",t:"select",o:c},{k:"amt",l:"Amount ₹",t:"num",req:1},{k:"mode",l:"Paid by",t:"select",o:EXPX_MODE},{k:"to",l:"Paid to",ph:"shop / person / company"},{k:"bill",l:"Bill number",ph:"optional"},{k:"note",l:"Note",w:1,ph:"optional"}],
 save:async r=>{const a=num(r.amt);if(!(a>0))return "Enter the amount.";if(r.date>today())return "The date can't be in the future.";if(r.cat==="Other"&&!(r.note||"").trim())return "Write what it was for in the note.";
  await put("payroll",{id:"exp-"+Date.now(),kind:"exp",date:r.date,t:nowT(),cat:r.cat,amt:a,mode:r.mode,to:(r.to||"").trim(),bill:(r.bill||"").trim(),note:(r.note||"").trim(),eBy:ME.name||op});EX.m=r.date.slice(0,7);toast("Expense of "+inr(a)+" saved")}})}
function expxVoid(id){const x=D.payroll[id];if(!x)return;
 form({t:"Cancel expense",ok:"Cancel expense",v:{},f:[{t:"html",k:"i",w:1,h:`<p>${inr(x.amt)} · ${esc(x.cat)} · ${esc(fd(x.date))}${x.to?" · "+esc(x.to):""}</p>`},{k:"why",l:"Why cancel it?",req:1,w:1,ph:"e.g. entered twice"}],
 save:async r=>{if(!(r.why||"").trim())return "Write why.";await mut("payroll",id,d=>{d.void=true;d.voidBy=ME.name||op;d.voidWhy=r.why.trim()});toast("Expense cancelled")}})}
function expxCatsForm(){form({t:"Expense categories",ok:"Save",v:{c:expxCats().join("\n")},f:[{k:"c",l:"One category per line",t:"area",w:1}],
 save:async r=>{const L=[...new Set((r.c||"").split("\n").map(s=>s.trim()).filter(Boolean))];if(L.length<2)return "Keep at least two categories.";if(!L.includes("Other"))L.push("Other");
  const n={...S,expCats:L};await db.doc("settings/main").set(n);S=n;toast("Categories saved");render()}})}
function expxCsv(){const m=EX.m||today().slice(0,7);const L=expxAll().filter(x=>String(x.date).slice(0,7)===m).sort((a,b)=>a.date.localeCompare(b.date));
 const D2=all("expenses").filter(e=>String(e.date).slice(0,7)===m);
 csvDL("Expenses "+m+".csv",["Date","Category","Amount","Paid by","Paid to","Bill no.","Note","Added by","Status"],
  [...L.map(x=>[x.date,x.cat,x.amt,x.mode,x.to,x.bill,x.note,x.eBy,x.void?"Cancelled: "+(x.voidWhy||""):"OK"]),...D2.map(e=>[e.date,"Reception drawer: "+e.cat,e.amt,"Cash (drawer)",e.to,"",e.item,e.by,e.void?"Removed: "+(e.voidWhy||""):"OK"])])}

window.startApp=()=>{boot();setTimeout(dutyEndLoad,1200)};
window.iregF=()=>{const q=($("#iregq")?.value||"").toLowerCase().trim(),m=$("#iregm")?.value||"";let n=0;document.querySelectorAll("#ireg [data-t]").forEach(e=>{const on=(!q||q.split(/\s+/).every(w=>e.dataset.t.includes(w)))&&(!m||e.dataset.m===m);e.hidden=!on;n+=on});const c=$("#iregn");if(c)c.textContent=n+" record"+(n===1?"":"s")};document.addEventListener("input",e=>{if(e.target.id==="iregq")iregF()});document.addEventListener("change",e=>{if(e.target.id==="iregm")iregF()});
Object.assign(A,{ipd:id=>ipdOpen(id),ipdx:()=>{if(IPDW){IPDW.el.remove();IPDW=null}},itab:id=>{if(IPDW){IPDW.tab=id;ipdDraw()}},iday:id=>{if(!IPDW)return;IPDW.day=id==="0"?today():addD(IPDW.day,+id);if(IPDW.day>today())IPDW.day=today();ipdDraw()},
 ieq:id=>{const [a,e]=id.split("|");const x=D.admissions[a];eqForm(x,(x.equip||[]).find(y=>y.id===e)||{})},ieqs:id=>{const [a,e]=id.split("|");return eqStop(D.admissions[a],e)},icase:id=>casePrint(D.admissions[id]),advr:id=>{const [a,i]=id.split("|");advReceipt(D.admissions[a],+i)},
 icons:id=>{const [a,t]=id.split("|");consentForm(D.admissions[a],t)},iconp:id=>{const [a,c]=id.split("|");const x=D.admissions[a];consPrint(x,x.consents.find(y=>y.id===c))},
 iass:id=>assessForm(D.admissions[id]),imon:id=>monForm(D.admissions[id]),ifp:id=>fplanForm(D.admissions[id]),innote:id=>{const [a,k,n]=id.split("|");const x=D.admissions[a];nnoteForm(x,k,(x.nnotes||[]).find(y=>y.id===n)||{})},
 iwa:id=>{const [a,k]=id.split("|");if(k==="dis")disGo(D.admissions[a],()=>shareDoc(k,D.admissions[a]));else shareDoc(k,D.admissions[a])},bwa:async id=>{if(!(await billFinal(D.bills[id])))return;const b=D.bills[id];shareDoc("bill",D.admissions[b.aid]||{pid:b.pid},b)},
 iind:id=>indentForm(D.admissions[id]),idisp:id=>dispForm(D.admissions[id]),isvc:id=>wardSvcForm(D.admissions[id]),ilab:id=>wardLabForm(D.admissions[id]),
 indOk:id=>mut("indents",id,d=>{d.st="issued";d.doneAt=nowS();d.doneBy=ME.name||op}).then(()=>toast("Marked issued")),
 indNo:id=>form({t:"Cannot supply",ok:"Save",f:[{k:"why",l:"Reason",req:1,w:1,list:["Out of stock","Brand not available, call the ward","Already supplied"]}],save:async r=>{await mut("indents",id,d=>{d.st="nosupply";d.why=r.why;d.doneAt=nowS();d.doneBy=ME.name||op});toast("The ward will see this")}}),
 iproc:id=>{const [a,n]=id.split("|");const x=D.admissions[a];procForm(x,(x.procs||[]).find(y=>y.id===n)||{})},
 inote:id=>{const [a,n]=id.split("|");const x=D.admissions[a];noteForm(x,(x.notes||[]).find(y=>y.id===n)||{})},
 imed:id=>{const [a,m]=id.split("|");const x=D.admissions[a];medForm(x,(x.meds||[]).find(y=>y.id===m)||{})},
 istop:id=>{const [a,m]=id.split("|");const x=D.admissions[a];stopForm(x,x.meds.find(y=>y.id===m))},
 igive:id=>{const [a,m,...sl]=id.split("|");const x=D.admissions[a];giveForm(x,x.meds.find(y=>y.id===m),sl.join("|"))}});
{const _r=render;render=function(){_r.apply(this,arguments);if(IPDW)ipdDraw()}}
}
