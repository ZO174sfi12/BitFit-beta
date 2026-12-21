/* BitFit · gedeelde blokken en rekenregels.
   Gebruikt door desktop.html (volledig dashboard) en door elke pagina met
   <div data-bfb="kracht"></div> of <div data-bfb="ritme"></div>.
   Eén plek voor de berekeningen: e1RM (Epley, echte reps), 3-daags gewichtsgemiddelde,
   planlijn, weekritme, lichaamssamenstelling.
   Data: bitstats.html (DATA + PHASES), stats.json, program_config.json,
   optioneel gewicht.json en review.json.
   De widgets krijgen dezelfde cijfers uit stats.json → widget (GYM/scripts/widget_stats.py).
   Pas je hier een rekenregel aan, pas ze daar ook aan; kruiscontrole() waarschuwt bij verschil. */
(function(){
'use strict';
const SNAPSHOT=window.BF_SNAPSHOT||null;

/* ---------- stijl (alles onder .bfb) ---------- */
const CSS=`
.bfb{--panel2:#11111f;--grid:#1a1a2c;--bright:#ecebff;--bf-accent:#7b5cff;--bf-cyan:#00e5ff;--bf-green:#00ffb3;--bf-red:#ff3d6b;--bf-yellow:#ffd600;--bf-text:#c0c0d8;--bf-muted:#8888aa;--bf-border:#1c1c30;--bf-panel:#0d0d18;
  font-family:'Oxanium',system-ui,sans-serif;font-size:14px;line-height:1.45;color:var(--bf-text)}
.bfb *{box-sizing:border-box}
.bfb .q{font-size:13px;color:var(--bf-text);margin:0 0 10px}
.bfb .head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.bfb .chip{display:inline-flex;align-items:center;gap:5px;font-size:11px;letter-spacing:.1em;font-weight:600;padding:2px 8px;border-radius:3px;border:1px solid;white-space:nowrap;text-transform:uppercase;font-family:inherit}
.bfb .chip.good{color:var(--bf-green);border-color:#00ffb366}
.bfb .chip.warn{color:var(--bf-yellow);border-color:#ffd60066}
.bfb .chip.bad{color:var(--bf-red);border-color:#ff3d6b66}
.bfb .chip.info{color:var(--bf-cyan);border-color:#00e5ff66}
.bfb .legend{display:flex;gap:16px;font-size:12px;color:var(--bf-text);margin:2px 0 4px;flex-wrap:wrap}
.bfb .legend i{display:inline-block;width:18px;height:0;border-top:2px solid var(--bf-cyan);vertical-align:middle;margin-right:6px}
.bfb .legend i.dash{border-top:2px dashed var(--bf-muted)}
.bfb .legend i.gap{border-top:2px dotted var(--bf-cyan)}
.bfb .legend i.good{border-top-color:var(--bf-green)}
.bfb .legend i.bad{border-top-color:var(--bf-red)}
.bfb .legend i.alt{border-top-color:#b388ff}
.bfb .legend i.dot{width:7px;height:7px;border:0;border-radius:50%;background:var(--bf-muted)}
.bfb svg{display:block;width:100%;overflow:visible}
.bfb svg text{font-family:'Oxanium',system-ui,sans-serif;fill:var(--bf-muted);font-size:11px}
.bfb svg text.lab{fill:var(--bf-text)}
.bfb .lifts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:12px}
.bfb .lift{background:var(--panel2);border:1px solid var(--bf-border);border-radius:5px;padding:12px 14px;min-width:0}
.bfb .lift .top{display:flex;justify-content:space-between;align-items:center;gap:8px}
.bfb .lift .name{font-size:14px;letter-spacing:.1em;color:var(--bright);font-weight:600;text-transform:uppercase}
.bfb .lift .nums{display:flex;align-items:baseline;gap:8px;margin:6px 0 4px;flex-wrap:wrap}
.bfb .lift .nums b{font-size:26px;color:var(--bright);font-weight:700}
.bfb .lift .nums span{font-size:13px;color:var(--bf-text)}
.bfb .bar{height:6px;background:var(--grid);border-radius:3px;position:relative;margin:6px 0 8px}
.bfb .bar i{position:absolute;left:0;top:0;bottom:0;background:var(--bf-cyan);border-radius:3px}
.bfb .lift .det{font-size:12px;color:var(--bf-text);display:grid;grid-template-columns:1fr 1fr;gap:2px 10px}
.bfb .lift .det span{color:var(--bf-muted)}
.bfb .next{margin-top:12px;font-size:13px;border-top:1px solid var(--bf-border);padding-top:10px}
.bfb .next b{color:var(--bright);font-weight:600}
.bfb .wk{display:grid;grid-template-columns:auto repeat(7,minmax(0,1fr)) auto;gap:6px 5px;align-items:center;font-size:12px}
.bfb .wk .hd{font-size:11px;letter-spacing:.12em;color:var(--bf-muted);font-weight:600;text-align:center}
.bfb .wk .w{color:var(--bf-muted);white-space:nowrap;padding-right:6px}
.bfb .wk .w b{color:var(--bf-text)}
.bfb .wk .w.cur b{color:var(--bright)}
.bfb .wk .cnt{color:var(--bf-muted);text-align:right;padding-left:4px;white-space:nowrap}
.bfb .cell{display:flex;align-items:center;justify-content:center;height:30px;border-radius:4px;font-size:12px;font-weight:600;border:1px solid var(--bf-border);color:var(--bf-muted);white-space:nowrap;min-width:0}
.bfb .cell.done{background:#7b5cff;border-color:#7b5cff;color:#fff}
.bfb .cell.plan{border-color:#7b5cff99;color:var(--bf-text)}
.bfb .cell.nolog{border:1px dashed var(--bf-yellow);color:var(--bf-yellow)}
.bfb .cell.rest{border-color:transparent;color:var(--bf-muted)}
.bfb .cell.extra{border-color:var(--bf-cyan);color:var(--bf-cyan)}
.bfb .cell.today{outline:2px solid var(--bright);outline-offset:1px}
.bfb .key{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--bf-text);margin-top:10px}
.bfb .key .cell{display:inline-flex;width:30px;height:20px;font-size:11px;margin-right:5px;vertical-align:middle}
.bfb .bf-note{font-size:12px;color:var(--bf-muted);margin-top:8px}
.bfb .bf-note b{color:var(--bf-text)}
.bfb .up{color:var(--bf-green)} .bfb .down{color:var(--bf-red)}
@media(max-width:520px){.bfb .wk .w span{display:none}.bfb .cell{font-size:11px;height:28px}.bfb .wk{gap:5px 3px}}
#bf-tip{position:fixed;pointer-events:none;background:#16162a;border:1px solid #2c2c4a;border-radius:4px;padding:6px 9px;font:12px/1.45 'Oxanium',system-ui,sans-serif;color:#c0c0d8;z-index:99;display:none;max-width:280px;box-shadow:0 4px 14px #0008}
#bf-tip b{color:#ecebff}
`;
function injectCss(){if(document.getElementById('bf-css'))return;const s=document.createElement('style');s.id='bf-css';s.textContent=CSS;document.head.appendChild(s);
  const t=document.createElement('div');t.id='bf-tip';document.body.appendChild(t)}

/* ---------- helpers ---------- */
const DAY=864e5;
const D=s=>new Date(s+'T12:00:00');
const iso=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const nf=(v,n=1)=>v==null||isNaN(v)?'–':v.toLocaleString('nl-BE',{minimumFractionDigits:n,maximumFractionDigits:n});
const kg=v=>nf(v,Math.abs(v%1)<1e-9?0:1);
const sg=(v,n=1)=>(v>0?'+':v<0?'−':'')+nf(Math.abs(v),n);
const MND=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
const DG=['zo','ma','di','wo','do','vr','za'];
const dm=d=>{d=new Date(d);return d.getDate()+' '+MND[d.getMonth()]};
const ddm=d=>{d=new Date(d);return DG[d.getDay()]+' '+d.getDate()+' '+MND[d.getMonth()]};
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const chip=(cls,icon,txt)=>`<span class="chip ${cls}">${icon} ${txt}</span>`;
const $=id=>document.getElementById(id);

/* ---------- laden ---------- */
async function load(){
  if(location.protocol!=='file:'){
    try{
      const get=async(u,json)=>{const r=await fetch(u+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error(u+' '+r.status);return json?r.json():r.text()};
      const [html,stats,config]=await Promise.all([get('bitstats.html'),get('stats.json',1),get('program_config.json',1)]);
      const a=html.indexOf('/*DATA_START*/'),b=html.indexOf('/*DATA_END*/');
      const DATA=JSON.parse(html.slice(html.indexOf('{',a),html.lastIndexOf('}',b)+1));
      let PHASES=[];const m=html.match(/const PHASES\s*=\s*(\[[\s\S]*?\n\]);/);
      if(m){try{PHASES=(new Function('return '+m[1]))()}catch(e){}}
      const opt=async u=>{try{return await get(u,1)}catch(e){return null}};
      const [gewicht,review]=await Promise.all([opt('gewicht.json'),opt('review.json')]);
      return {DATA,PHASES,stats,config,gewicht,review:review||null,mode:'LIVE'};
    }catch(e){console.warn('BitFit: live laden mislukt'+(SNAPSHOT?', snapshot gebruikt':''),e)}
  }
  if(!SNAPSHOT)throw new Error('Geen data: bitstats.html niet bereikbaar en geen snapshot aanwezig.');
  return Object.assign({},SNAPSHOT,{mode:'SNAPSHOT'});
}

/* ---------- model ---------- */
const MAIN=[['Squat','squat','A'],['Deadlift','deadlift','B'],['Bench','bench','A'],['OHP','ohp','B']];
const ORDER=['Squat','Deadlift','Bench','DB Bench x2','OHP','Lat PD','DIP-BW'];
const epley=(w,r)=>r<=1?w:w*(1+r/30);
function e1(p){
  const s=(p.sets_detail||[]).filter(x=>x.r>=1&&x.r<=10&&x.w>0);
  if(!s.length)return {v:p.weight,set:null};
  let best=s[0];for(const x of s)if(epley(x.w,x.r)>epley(best.w,best.r))best=x;
  return {v:epley(best.w,best.r),set:best};
}
function model(S){
  const DATA=S.DATA,stats=S.stats,config=S.config, wd=(stats&&stats.widget)||{};
  const today=iso(new Date()), T=D(today).getTime();
  const M={today,T,mode:S.mode,updated:stats&&stats.updated};
  const cb=config&&config.blok_fullbody&&config.blok_fullbody.blok, sb=wd.block||{};
  M.block={name:(cb&&cb.naam)||sb.name||'BLOK',start:(cb&&cb.start)||sb.start,end:(cb&&cb.eind)||sb.end,weeks:(cb&&cb.weken)||sb.weeks||8,
    test:(cb&&cb.test)||sb.test||{},doel:(cb&&cb.doel)||sb.doel||'',win:(cb&&cb.winconditie)||''};
  const bs=D(M.block.start).getTime();
  M.block.week=Math.min(M.block.weeks,Math.max(1,Math.floor((T-bs)/(7*DAY))+1));
  M.block.inBlock=T>=bs&&T<=D(M.block.end).getTime()+DAY;
  const dbc=(config&&config.doel_bodycomp)||{}, sgoal=wd.goal||{};
  M.goal={end:dbc.gewicht_kg_doel||sgoal.end_kg||83,mid:dbc.tussendoel_kg||sgoal.test_kg||85,midDate:dbc.tussendoel_datum||sgoal.test_date||M.block.test.A,
    tempo:dbc.tempo_kg_per_week||-0.25,fatMax:dbc.vet_kg_max,leanMin:dbc.lean_kg_min,fatPct:dbc.vet_pct_bij_doel||sgoal.end_fat_pct};
  M.testA=M.block.test.A||M.goal.midDate; M.testB=M.block.test.B||M.testA;
  M.daysToTest=Math.round((D(M.testA).getTime()-T)/DAY);
  /* gewicht */
  let W=(DATA.weight||[]).map(x=>({d:x.date,t:D(x.date).getTime(),v:+x.weight}));
  const g=S.gewicht; if(g&&g.date&&g.kg&&!W.some(x=>x.d===g.date))W.push({d:g.date,t:D(g.date).getTime(),v:+g.kg});
  /* negeerlijst: program_config.json → negeer_metingen (zelfde lijst als widget_stats.py) */
  const ign={};[].concat((config&&config.negeer_metingen)||[],(S.dconfig&&S.dconfig.negeer_metingen)||[]).forEach(x=>{ign[x.datum]=x.reden||''});
  M.ignored=W.filter(x=>x.d in ign).map(x=>({d:x.d,v:x.v,reden:ign[x.d]}));
  W=W.filter(x=>x.v>0&&!(x.d in ign)).sort((a,b)=>a.t-b.t);
  W.forEach((x,i)=>{x.a3=mean(W.slice(Math.max(0,i-2),i+1).filter(y=>x.t-y.t<=7*DAY).map(y=>y.v))});
  M.W=W; const last=W[W.length-1]; M.wLast=last;
  const inB=W.filter(x=>x.t>=bs), anchorPts=inB.slice(0,3);
  M.anchor=anchorPts.length?mean(anchorPts.map(x=>x.v)):(last?last.v:M.goal.mid);
  const mid=D(M.goal.midDate).getTime(), endT=mid+((M.goal.mid-M.goal.end)/Math.abs(M.goal.tempo))*7*DAY;
  M.planEnd=endT;
  M.plan=t=>t<=bs?M.anchor:t<=mid?M.anchor+(M.goal.mid-M.anchor)*(t-bs)/(mid-bs):Math.max(M.goal.end,M.goal.mid+M.goal.tempo*(t-mid)/(7*DAY));
  M.planNow=M.plan(T); M.vsPlan=last?last.a3-M.planNow:0;
  M.toGo=last?last.a3-M.goal.end:0; M.toMid=last?last.a3-M.goal.mid:0;
  M.sinceStart=last&&anchorPts.length?last.a3-M.anchor:null;
  const r14=W.filter(x=>x.t>=last.t-14*DAY);
  if(r14.length>=3&&r14[r14.length-1].t-r14[0].t>=5*DAY){const mx=mean(r14.map(x=>x.t)),my=mean(r14.map(x=>x.v));
    const sxx=r14.reduce((s,x)=>s+(x.t-mx)**2,0),sxy=r14.reduce((s,x)=>s+(x.t-mx)*(x.v-my),0);M.tempo14=sxy/sxx*7*DAY;M.tempoN=r14.length}
  M.wStale=Math.round((T-last.t)/DAY);
  M.wStatus=Math.abs(M.vsPlan)<=0.5?['good','✓','Op koers']:M.vsPlan<0?['warn','▲','Vóór op plan']:['bad','✕','Achter op plan'];
  /* liften */
  const ref=(config&&config.ref_1rm)||{}, lad=(config&&config.blok_fullbody&&config.blok_fullbody.ladder)||{};
  const tgt={};(M.block.win.match(/(squat|bench|deadlift|ohp)\s+(\d+(?:[.,]\d+)?)/gi)||[]).forEach(s=>{const m=s.match(/(\w+)\s+([\d.,]+)/);tgt[m[1].toLowerCase()]=parseFloat(m[2].replace(',','.'))});
  M.series={};
  for(const k of ORDER){const L=DATA.lifts&&DATA.lifts[k];if(!L)continue;
    M.series[k]=L.points.map(p=>{const e=e1(p);return {d:p.date,t:D(p.date).getTime(),v:e.v,set:e.set,w:p.weight,pr:p.pr}})}
  M.lifts=MAIN.map(([k,key,ses])=>{
    const pts=M.series[k]||[], inBl=pts.filter(p=>p.t>=bs), cur=inBl[inBl.length-1]||pts[pts.length-1];
    const r=ref[k], testD=ses==='A'?M.testA:M.testB, wks=Math.max(0.5,(D(testD).getTime()-T)/(7*DAY));
    const need=cur&&r?(r-cur.v)/wks:null, l=lad[key]||{}, step=l.big||l.step||2.5;
    const t3=tgt[key]||(r?Math.round(r/1.1/2.5)*2.5:null);
    let st=['info','•','Geen data'];
    if(cur&&r){st=need<=0?['good','✓','Behouden']:need<=0.6*step*7/6?['good','✓','Haalbaar']:['warn','▲','Krap']}
    return {k,key,ses,pts,cur,inBlock:inBl.length>0,ref:r,pct:cur&&r?cur.v/r:null,need,step,t3,testD,st,ago:cur?Math.round((T-cur.t)/DAY):null};
  });
  M.liftsOk=M.lifts.filter(l=>l.st[0]==='good').length;
  /* ritme: elke trainingsdag telt even zwaar */
  const sched=wd.schedule||{MA:'Kracht A',DI:'Zone 2',WO:'Intervallen',DO:'Kickboksen',VR:'Rust',ZA:'Kracht B',ZO:'Kickboksen'};
  const KEYS=['ZO','MA','DI','WO','DO','VR','ZA'];
  const typ=s=>/^kracht/i.test(s)?'kracht':/^kickboks/i.test(s)?'kick':/^rust/i.test(s)?'rust':'cardio';
  const short=s=>/kracht a/i.test(s)?'A':/kracht b/i.test(s)?'B':/kickboks/i.test(s)?'KB':/rust/i.test(s)?'–':/zone ?2/i.test(s)?'Z2':/interval|4\s*[×x]\s*4/i.test(s)?'4×4':s.slice(0,3).toUpperCase();
  const act={};const add=(d,t,n)=>{(act[d]=act[d]||{});act[d][t]=n||true};
  (DATA.training_days||[]).forEach(d=>add(d,'kracht','Krachtsessie'));
  for(const k in M.series)M.series[k].forEach(p=>add(p.d,'kracht','Krachtsessie'));
  (DATA.activities||[]).forEach(a=>{const c=a.category;const t=c==='muay_thai'?'kick':c==='gym'?'kracht':c==='herstel'?'herstel':'cardio';add(a.date,t,a.type+(a.duration_min?' · '+Math.round(a.duration_min)+' min':''))});
  for(const d in (DATA.dag_categorie||{})){const c=DATA.dag_categorie[d];if(c.cat==='kracht')add(d,'kracht',(act[d]&&act[d].kracht)||'Krachtsessie');if(c.muay)add(d,'kick',(act[d]&&act[d].kick)||'Kickboksen');if(c.cardio_min>0)add(d,'cardio',(act[d]&&act[d].cardio)||'Cardio · '+c.cardio_min+' min')}
  M.weeks=[];
  for(let w=0;w<M.block.weeks;w++){
    const days=[];let planned=0,done=0;
    for(let i=0;i<7;i++){const t=bs+(w*7+i)*DAY,d=iso(t),p=sched[KEYS[new Date(t).getDay()]]||'Rust',ty=typ(p),a=act[d]||{};
      const isPast=t<T,isToday=d===today,ok=ty!=='rust'&&!!a[ty],other=Object.keys(a).filter(x=>x!==ty&&x!=='herstel');
      const state=ty==='rust'?(other.length?'extra':'rest'):ok?'done':isPast?(other.length?'extra':'nolog'):'plan';
      if(ty!=='rust'){planned++;if(ok)done++}
      days.push({d,t,p,ty,label:state==='extra'?'+':short(p),state,isToday,what:Object.values(a).filter(x=>x!==true)});
    }
    M.weeks.push({n:w+1,start:bs+w*7*DAY,days,planned,done,isCur:w+1===M.block.week&&M.block.inBlock,complete:bs+(w+1)*7*DAY<=T});
  }
  const comp=M.weeks.filter(w=>w.complete);M.lastWeek=comp[comp.length-1]||null;M.curWeek=M.weeks.find(w=>w.isCur)||null;
  /* lichaamssamenstelling */
  const wmap={};W.forEach(x=>wmap[x.d]=x.v);
  const BC=(DATA.body_comp||[]).filter(x=>wmap[x.date]&&x.bf_pct>0).map(x=>({d:x.date,t:D(x.date).getTime(),bf:x.bf_pct,fat:wmap[x.date]*x.bf_pct/100,lean:wmap[x.date]*(1-x.bf_pct/100)})).sort((a,b)=>a.t-b.t);
  BC.forEach((x,i)=>{const s=BC.slice(Math.max(0,i-6),i+1);x.fat7=mean(s.map(y=>y.fat));x.lean7=mean(s.map(y=>y.lean));x.bf7=mean(s.map(y=>y.bf))});
  M.BC=BC;M.bcLast=BC[BC.length-1]||null;
  /* vergelijking in %: basis = eerste meting in de laatste 90 dagen */
  const bw=BC.filter(p=>p.t>=T-90*DAY);M.bcWin=bw;
  if(bw.length>1){const b0=bw[0],b1=bw[bw.length-1];bw.forEach(p=>{p.fatPct=(p.fat7/b0.fat7-1)*100;p.leanPct=(p.lean7/b0.lean7-1)*100});
    const dF=b1.fat7-b0.fat7,dL=b1.lean7-b0.lean7,tot=dF+dL;
    M.bcCmp={base:b0,now:b1,dF,dL,pF:b1.fatPct,pL:b1.leanPct,share:tot<0&&dF<0?Math.min(100,dF/tot*100):null}}
  M.phases=S.PHASES||[];M.review=S.review;M.next=wd.next_strength;
  kruiscontrole(M,wd);
  return M;
}

/* Zelfde dag, zelfde cijfers: vergelijk met de kant-en-klare velden uit stats.json (widget_stats.py). */
function kruiscontrole(M,wd){
  if(!wd||wd.date!==M.today||wd.vs_plan==null)return;
  const d=[];
  if(Math.abs(wd.vs_plan-M.vsPlan)>0.02)d.push('vs_plan '+wd.vs_plan+' ≠ '+M.vsPlan.toFixed(2));
  if(wd.liften_haalbaar!=null&&wd.liften_haalbaar!==M.liftsOk)d.push('liften_haalbaar '+wd.liften_haalbaar+' ≠ '+M.liftsOk);
  if(M.curWeek&&wd.week_gedaan!=null&&(wd.week_gedaan!==M.curWeek.done||wd.week_gepland!==M.curWeek.planned))d.push('week '+wd.week_gedaan+'/'+wd.week_gepland+' ≠ '+M.curWeek.done+'/'+M.curWeek.planned);
  M.drift=d;if(d.length)console.warn('BitFit: dashboard en stats.json verschillen —',d.join(' · '));
}

/* ---------- grafiek ---------- */
function showTip(e,html){const t=$('bf-tip');t.innerHTML=html;t.style.display='block';const w=t.offsetWidth,h=t.offsetHeight;let x=e.clientX+14,y=e.clientY-h-10;if(x+w>innerWidth-8)x=e.clientX-w-14;if(y<8)y=e.clientY+16;t.style.left=x+'px';t.style.top=y+'px'}
function hideTip(){$('bf-tip').style.display='none'}
function bindTips(root){root.querySelectorAll('[data-tip]').forEach(n=>{n.addEventListener('mousemove',e=>showTip(e,n.dataset.tip));n.addEventListener('mouseleave',hideTip)})}
function chart(host,o){
  if(!host)return;
  const Wd=Math.max(220,host.clientWidth),H=o.h||220,m=Object.assign({l:40,r:16,t:10,b:22},o.m||{});
  const x0=o.x[0],x1=o.x[1],y0=o.y[0],y1=o.y[1],pw=Wd-m.l-m.r,ph=H-m.t-m.b,yf=o.yFmt||kg;
  const X=t=>m.l+(t-x0)/(x1-x0)*pw,Y=v=>m.t+(1-(v-y0)/(y1-y0))*ph;
  let s=`<svg viewBox="0 0 ${Wd} ${H}" height="${H}" role="img" aria-label="${esc(o.label||'grafiek')}">`;
  (o.bands||[]).forEach(b=>{const a=Math.max(x0,b.t0),c=Math.min(x1,b.t1);if(c>a)s+=`<rect x="${X(a)}" y="${m.t}" width="${X(c)-X(a)}" height="${ph}" fill="${b.fill}"/>`});
  const span=(x1-x0)/DAY;
  if(o.xAxis!==false||o.xGrid){
    const ticks=[];
    if(span>75){const d=new Date(x0);d.setDate(1);d.setHours(12,0,0,0);if(d.getTime()<x0)d.setMonth(d.getMonth()+1);while(d.getTime()<=x1){ticks.push([d.getTime(),MND[d.getMonth()]+(d.getMonth()===0?" '"+String(d.getFullYear()).slice(2):'')]);d.setMonth(d.getMonth()+1)}}
    else{const d=new Date(x0);d.setHours(12,0,0,0);while(d.getDay()!==1)d.setDate(d.getDate()+1);const stp=span>45?14:7;while(d.getTime()<=x1){ticks.push([d.getTime(),dm(d)]);d.setDate(d.getDate()+stp)}}
    ticks.forEach(tk=>{s+=`<line x1="${X(tk[0])}" x2="${X(tk[0])}" y1="${m.t}" y2="${m.t+ph}" stroke="var(--grid)"/>`;if(o.xAxis!==false)s+=`<text x="${X(tk[0])}" y="${H-6}" text-anchor="middle">${tk[1]}</text>`});
  }
  (o.yTicks||[]).forEach(v=>{s+=`<line x1="${m.l}" x2="${m.l+pw}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--grid)"/><text x="${m.l-7}" y="${Y(v)+4}" text-anchor="end">${yf(v)}</text>`});
  (o.vlines||[]).forEach(v=>{if(v.t<x0||v.t>x1)return;s+=`<line x1="${X(v.t)}" x2="${X(v.t)}" y1="${m.t}" y2="${m.t+ph}" stroke="${v.color||'var(--bf-muted)'}" stroke-dasharray="${v.dash||'3 4'}"/>`;if(v.label)s+=`<text class="lab" x="${X(v.t)+(v.anchor==='end'?-5:5)}" y="${m.t+11}" text-anchor="${v.anchor||'start'}">${v.label}</text>`});
  (o.hlines||[]).forEach(h=>{if(h.v<y0||h.v>y1)return;s+=`<line x1="${m.l}" x2="${m.l+pw}" y1="${Y(h.v)}" y2="${Y(h.v)}" stroke="${h.color||'var(--bf-muted)'}" stroke-dasharray="5 4"/>`;if(h.label)s+=`<text class="lab" x="${h.left?m.l+5:m.l+pw-4}" y="${Y(h.v)+(h.below?13:-5)}" text-anchor="${h.left?'start':'end'}">${h.label}</text>`});
  (o.series||[]).forEach(sr=>{const p=sr.pts.filter(q=>q[0]>=x0-DAY&&q[0]<=x1+DAY);if(!p.length)return;
    if(sr.type==='dots')p.forEach(q=>{s+=`<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="${sr.r||2.5}" fill="${sr.color}"/>`});
    else{s+=`<path d="${p.map((q,i)=>(i?'L':'M')+X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)).join('')}" fill="none" stroke="${sr.color}" stroke-width="${sr.width||2}" stroke-linejoin="round" stroke-linecap="round" ${sr.opacity?'stroke-opacity="'+sr.opacity+'"':''} ${sr.type==='dash'?'stroke-dasharray="'+(sr.dash||'6 5')+'"':''}/>`;
      if(sr.marks)p.forEach(q=>{s+=`<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="3" fill="${sr.color}" stroke="var(--bf-panel)" stroke-width="1.5"/>`});
      if(sr.end){const q=p[p.length-1];s+=`<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="4.5" fill="${sr.color}" stroke="var(--bf-panel)" stroke-width="2"/><text class="lab" x="${X(q[0])+9}" y="${Y(q[1])+4+(sr.endDy||0)}" style="font-size:12px;font-weight:600;fill:var(--bright)">${sr.end}</text>`}}
  });
  s+=`<line class="cx" x1="0" x2="0" y1="${m.t}" y2="${m.t+ph}" stroke="var(--bf-text)" stroke-width="1" style="display:none"/><circle class="cd" r="4.5" fill="var(--bright)" stroke="var(--bf-panel)" stroke-width="2" style="display:none"/>`;
  s+=`<rect class="hit" x="${m.l}" y="${m.t}" width="${pw}" height="${ph}" fill="transparent"/></svg>`;
  host.innerHTML=s;
  if(o.hover){const svg=host.firstChild,cx=svg.querySelector('.cx'),cd=svg.querySelector('.cd'),hit=svg.querySelector('.hit'),pts=o.hover.pts.filter(q=>q.t>=x0&&q.t<=x1);
    hit.addEventListener('mousemove',e=>{if(!pts.length)return;const r=svg.getBoundingClientRect(),t=x0+((e.clientX-r.left)/r.width*Wd-m.l)/pw*(x1-x0);
      let b=pts[0];for(const q of pts)if(Math.abs(q.t-t)<Math.abs(b.t-t))b=q;const yv=o.hover.y(b);
      cx.setAttribute('x1',X(b.t));cx.setAttribute('x2',X(b.t));cx.style.display='';cd.setAttribute('cx',X(b.t));cd.setAttribute('cy',Y(yv));cd.style.display='';showTip(e,o.hover.tip(b))});
    hit.addEventListener('mouseleave',()=>{cx.style.display='none';cd.style.display='none';hideTip()})}
}
const gaps=segs=>{const o=[];for(let i=1;i<segs.length;i++){const a=segs[i-1],b=segs[i];if(a.length&&b.length)o.push({pts:[a[a.length-1],b[0]],type:'dash',dash:'2 5',color:'var(--bf-cyan)',width:1.5})}return o};
const niceRange=(vals,pad,step)=>{const lo=Math.min(...vals)-pad,hi=Math.max(...vals)+pad;const a=Math.floor(lo/step)*step,b=Math.ceil(hi/step)*step;const t=[];for(let v=a;v<=b+1e-9;v+=step)t.push(+v.toFixed(2));return {y:[a,b],ticks:t}};

/* ---------- blokken ---------- */
let M,range='blok';const redraw=[];
function htmlKracht(){
  let h=`<div class="q">Haal ik op de test opnieuw de 3RM van november? e1RM (Epley, echte reps) tegenover de referentie. Stippellijn: de groei die nodig is tot de test.</div><div class="lifts">`;
  M.lifts.forEach((l,i)=>{const c=l.cur;
    h+=`<div class="lift"><div class="top"><span class="name">${l.k}</span>${chip(...l.st)}</div>
      <div class="nums"><b>${c?nf(c.v,0):'–'}</b><span>/ ${l.ref?kg(l.ref):'–'} kg e1RM · ${l.pct?nf(l.pct*100,0):'–'} %</span></div>
      <div class="bar"><i style="width:${Math.min(100,(l.pct||0)*100)}%"></i></div>
      <div id="bfL${i}"></div>
      <div class="det"><div><span>Laatste</span> ${c&&c.set?kg(c.set.w)+' × '+c.set.r:'–'} · ${c?dm(c.d):''}${l.ago>9?' ('+l.ago+' d)':''}</div><div><span>Doel test</span> ${l.t3?kg(l.t3)+' × 3':'–'} · ${dm(l.testD)}</div>
      <div><span>Nodig</span> ${l.need==null?'–':l.need<=0?'niets, vasthouden':sg(l.need)+' kg e1RM/week'}</div><div><span>Ladder</span> tot +${kg(l.step)} kg per sessie</div></div></div>`});
  h+=`</div>`;
  if(M.next&&M.next.date>=M.today&&M.next.lifts)h+=`<div class="next"><b>Volgende krachtsessie · ${ddm(M.next.date)} · ${esc(M.next.session||'')}</b> — ${M.next.lifts.map(x=>esc(x.name)+' '+x.sets+' × '+esc(x.reps)+' op '+kg(x.kg)+' kg').join(' · ')}</div>`;
  return h;
}
function htmlRitme(){
  const b=M.block;
  let h=`<div class="q">Doe ik wat gepland stond? Elke trainingsdag telt even zwaar.</div><div class="wk"><div></div>${['MA','DI','WO','DO','VR','ZA','ZO'].map(d=>`<div class="hd">${d}</div>`).join('')}<div></div>`;
  M.weeks.forEach(wk=>{h+=`<div class="w${wk.isCur?' cur':''}"><b>W${wk.n}</b> <span>${dm(wk.start)}</span></div>`+wk.days.map(d=>`<div class="cell ${d.state}${d.isToday?' today':''}" data-tip="${esc(`<b>${ddm(d.d)}</b><br>Gepland: ${esc(d.p)}<br>${d.state==='done'?'Gedaan':d.state==='nolog'?'Niet gelogd':d.state==='extra'?'Iets anders gelogd':d.state==='plan'?'Nog te doen':'Rustdag'}${d.what.length?'<br>'+d.what.map(esc).join('<br>'):''}`)}">${d.state==='done'?'✓ ':''}${d.state==='nolog'?'? ':''}${d.label}</div>`).join('')+`<div class="cnt">${wk.complete||wk.isCur?wk.done+'/'+wk.planned:''}</div>`});
  h+=`</div><div class="key"><span><span class="cell done">✓</span>gedaan</span><span><span class="cell nolog">?</span>niet gelogd</span><span><span class="cell plan"></span>gepland</span><span><span class="cell extra">+</span>iets anders</span><span><span class="cell today"></span>vandaag</span></div>`;
  if(b.win)h+=`<div class="bf-note"><b>Winconditie.</b> ${esc(b.win)}</div>`;
  return h;
}
function drawLifts(){
  const x0=D(M.block.start).getTime()-62*DAY,x1=D(M.testB).getTime()+3*DAY;
  M.lifts.forEach((l,i)=>{const pts=l.pts.filter(p=>p.t>=x0);const vals=[...pts.map(p=>p.v),l.ref||0].filter(Boolean);if(!vals.length)return;
    const lo=Math.min(...vals),hi=Math.max(...vals),pad=(hi-lo)*0.18+2;
    chart($('bfL'+i),{h:92,x:[x0,x1],y:[lo-pad,hi+pad],xAxis:false,m:{l:4,r:6,t:6,b:6},label:'e1RM '+l.k,
      bands:[{t0:D(M.block.start).getTime(),t1:x1,fill:'#7b5cff0f'}],
      hlines:l.ref?[{v:l.ref,label:'ref. '+kg(l.ref),left:true,below:true}]:[],vlines:[{t:D(l.testD).getTime(),label:'test',anchor:'end'}],
      series:[...(l.cur&&l.ref&&l.need>0?[{pts:[[l.cur.t,l.cur.v],[D(l.testD).getTime(),l.ref]],type:'dash',dash:'2 5',color:'var(--bf-cyan)',width:1.5}]:[]),{pts:pts.map(p=>[p.t,p.v]),color:'var(--bf-cyan)',width:2,marks:true}],
      hover:{pts,y:p=>p.v,tip:p=>`<b>${ddm(p.d)}</b><br>${p.set?kg(p.set.w)+' × '+p.set.r:kg(p.w)+' kg'} → e1RM ${nf(p.v,0)} kg${l.ref?'<br>'+nf(p.v/l.ref*100,0)+' % van de referentie':''}`}})});
}

/* ---------- volledig dashboard ---------- */
function renderDesktop(app){
  const b=M.block,g=M.goal,w=M.wLast;
  if($('sub'))$('sub').innerHTML=`${esc(b.name)} · week ${b.week} van ${b.weeks} · ${esc(b.doel)}`;
  if($('meta'))$('meta').innerHTML=`<span class="src">${M.mode}</span>${M.drift&&M.drift.length?'<span class="src" style="color:var(--yellow);border-color:var(--yellow)" title="'+esc(M.drift.join(' · '))+'">▲ wijkt af van stats.json</span>':''}data t/m ${M.updated?ddm(M.updated.slice(0,10)):'–'} · vandaag ${ddm(M.today)}`;
  const lw=M.lastWeek,cw=M.curWeek,minPct=Math.min(...M.lifts.filter(l=>l.pct).map(l=>l.pct));
  const ritme=lw||cw, rStat=!ritme?['info','•','Geen week']:ritme.done>=ritme.planned-1?['good','✓','Op ritme']:ritme.done>=ritme.planned-2?['warn','▲','Gaten']:['bad','✕','Te weinig gelogd'];
  const kStat=M.liftsOk===M.lifts.length?['good','✓','Op schema']:M.liftsOk>=2?['warn','▲','Deels krap']:['bad','✕','Krap'];
  let h=`<div class="grid kpis">
  <div class="panel kpi"><div class="head"><h2>Gewicht · 3-daags gem.</h2>${chip(...M.wStatus)}</div>
    <div class="big">${nf(w.a3)}<small>kg</small></div>
    <div class="line">nog ${nf(M.toGo)} kg tot ${kg(g.end)} · ${sg(M.vsPlan)} kg t.o.v. plan</div></div>
  <div class="panel kpi"><div class="head"><h2>Kracht · e1RM vs november</h2>${chip(...kStat)}</div>
    <div class="big">${M.liftsOk}<small>van ${M.lifts.length} liften haalbaar</small></div>
    <div class="line">laagste: ${nf(minPct*100,0)} % van de referentie</div></div>
  <div class="panel kpi"><div class="head"><h2>Ritme · ${lw?'vorige week':'deze week'}</h2>${chip(...rStat)}</div>
    <div class="big">${ritme?ritme.done:'–'}<small>van ${ritme?ritme.planned:'–'} sessies gelogd</small></div>
    <div class="line">${cw?`deze week: ${cw.done} van ${cw.planned}`:'buiten het blok'}</div></div>
  <div class="panel kpi"><div class="head"><h2>Blok · ${esc(b.name)}</h2>${chip('info','◆','Week '+b.week+'/'+b.weeks)}</div>
    <div class="big">${M.daysToTest}<small>dagen tot de 3RM-test</small></div>
    <div class="line">A ${ddm(M.testA)} · B ${ddm(M.testB)}</div></div>
  </div>`;
  const tempoTxt=M.tempo14!=null?sg(M.tempo14,2)+' kg/week':'te weinig metingen';
  h+=`<div class="grid r2"><div class="panel">
    <div class="head"><div><h2>Gewichtskoers</h2><div class="q">Lig ik op de lijn naar ${kg(g.mid)} kg bij de test en ${kg(g.end)} kg daarna?</div></div>
      <div class="seg" id="rng"><button data-r="blok">BLOK</button><button data-r="90">90 D</button><button data-r="jaar">2026</button></div></div>
    <div class="legend"><span><i></i>3-daags gemiddelde</span><span><i class="dot"></i>meting</span><span><i class="gap"></i>geen meting</span><span><i class="dash"></i>plan (${sg(g.tempo,2)} kg/week na de test)</span></div>
    <div id="cW"></div>
    ${M.ignored.length?`<div class="bf-note" style="margin-top:4px">Genegeerd: ${M.ignored.map(x=>ddm(x.d)+' · '+nf(x.v)+' kg'+(x.reden?' · '+esc(x.reden):'')).join(' — ')}</div>`:''}
    <div class="facts">
      <div class="fact"><b>${nf(w.v)} kg</b><span>laatste meting · ${ddm(w.d)}${M.wStale>2?' · '+M.wStale+' d oud':''}</span></div>
      <div class="fact"><b>${M.sinceStart==null?'–':sg(M.sinceStart)+' kg'}</b><span>sinds blokstart (3-daags gem.)</span></div>
      <div class="fact"><b>${tempoTxt}</b><span>tempo laatste 14 d${M.tempoN?' · '+M.tempoN+' metingen':''}</span></div>
      <div class="fact"><b>${dm(M.planEnd)} ${new Date(M.planEnd).getFullYear()}</b><span>${kg(g.end)} kg volgens plan</span></div>
    </div></div>`;
  const rv=M.review;
  h+=`<div class="panel review"><h2>Bijsturing</h2><div class="q">Wat pak ik deze week aan?</div>`;
  if(rv&&rv.punten&&rv.punten.length){
    const ic={actie:['bad','●'],'let op':['warn','▲'],controleren:['info','?'],goed:['good','✓']};
    h+='<ol>'+rv.punten.slice(0,3).map(p=>{const c=ic[p.status]||['info','•'];return `<li>${chip(c[0],c[1],esc(p.status||'punt'))}<h3>${esc(p.titel)}</h3><p>${esc(p.tekst)}</p></li>`}).join('')+'</ol>';
    const old=rv.data_tot&&M.updated&&rv.data_tot<M.updated.slice(0,10);
    h+=`<div class="foot">Review van ${ddm(rv.datum)} · data t/m ${dm(rv.data_tot||rv.datum)}${old?' · '+chip('warn','▲','ouder dan de data'):''}</div>`;
  }else h+=`<p class="bf-note">Nog geen review.json in de repo. Claude schrijft die bij elke CSV-run: maximaal drie kritische punten.</p>`;
  h+=`</div></div>`;
  h+=`<div class="grid r3"><div class="panel"><h2>Krachtbehoud</h2>${htmlKracht()}</div><div class="panel"><h2>Blok en weekritme</h2>${htmlRitme()}</div></div>`;
  /* lichaamssamenstelling */
  const bc=M.bcLast,c=M.bcCmp;
  const dl=(v,goodDown)=>`<span class="${(v<0)===goodDown?'up':'down'}">${v<0?'▼':'▲'} ${nf(Math.abs(v))} kg</span>`;
  const dp=(v,goodDown)=>`<span class="${(v<0)===goodDown?'up':'down'}">${sg(v)} %</span>`;
  h+=`<div class="panel" style="margin-bottom:14px"><h2>Lichaamssamenstelling</h2><div class="q">Gaat er vet af en blijft de vetvrije massa staan? Gemiddelde over 7 metingen, uit gewicht × vet%.</div>
    <div class="legend"><span><i class="good"></i>goede richting</span><span><i class="bad"></i>verkeerde richting</span><span><i class="dot"></i>meting</span><span><i class="gap"></i>geen meting</span></div>
    <div class="three"><div class="mini"><h3>Vetmassa</h3><div class="v">${bc?nf(bc.fat7)+' kg · '+nf(bc.bf7)+' %':'–'}${c?' · '+dl(c.dF,true):''}${g.fatMax&&bc?' · nog '+nf(Math.max(0,bc.fat7-g.fatMax))+' kg tot '+nf(g.fatMax):''}</div><div id="cF"></div></div>
    <div class="mini"><h3>Vetvrije massa</h3><div class="v">${bc?nf(bc.lean7)+' kg':'–'}${c?' · '+dl(c.dL,false):''}${g.leanMin&&bc?' · '+(bc.lean7>=g.leanMin?chip('good','✓','Boven '+nf(g.leanMin)):chip('warn','▲',nf(g.leanMin-bc.lean7)+' kg onder de grens')):''}</div><div id="cM"></div></div>
    <div class="mini"><h3>Verschil in %</h3><div class="v">${c?`sinds ${dm(c.base.d)}: vet ${dp(c.pF,true)} · vetvrij ${dp(c.pL,false)}${c.share!=null?' · '+chip(c.share>=75?'good':c.share>=50?'warn':'bad',c.share>=75?'✓':c.share>=50?'▲':'✕',nf(c.share,0)+' % van het verlies is vet'):''}`:'te weinig metingen'}</div>
      <div class="legend" style="margin:0"><span><i></i>vetmassa</span><span><i class="alt"></i>vetvrije massa</span></div><div id="cX"></div></div></div>
    <div class="bf-note">Impedantiemeting: vocht en glycogeen tellen mee als vetvrije massa. Lees de trend over weken, niet de dagwaarde. Het vetpercentage geldt als indicatie; de werkgewichten zijn het echte bewijs van spierbehoud.</div></div>`;
  /* historiek */
  h+=`<div class="sect">Historiek · fases en PR's</div>
  <div class="panel hist" style="margin-bottom:14px"><h2>e1RM per lift over de fases</h2><div class="q">Beste set per sessie, omgerekend met Epley. Stippellijn: referentie van november.</div>
    <div class="legend"><span><i></i>trend (gemiddelde over ±4 weken)</span><span><i class="dot"></i>sessie</span></div>
    <div class="row"><div class="nm">Fases</div><div id="cP"></div></div>
    ${M.lifts.map((l,i)=>`<div class="row"><div class="nm">${l.k}<small>${l.ref?'ref. '+kg(l.ref)+' kg':''}</small></div><div id="cH${i}"></div></div>`).join('')}
  </div>
  <div class="panel"><h2>PR's en laatste sessie</h2><div class="q">Vaste volgorde. DB Bench telt ×2, DIP-BW is lichaamsgewicht min assist.</div>
  <table><tr><th>Lift</th><th class="n">PR werkgewicht</th><th>Datum</th><th class="n">Beste e1RM</th><th>Datum</th><th class="n">Laatste sessie</th><th>Datum</th><th class="n">% van beste e1RM</th></tr>`;
  ORDER.forEach(k=>{const p=M.series[k];if(!p||!p.length)return;const pw=p.reduce((a,x)=>x.w>a.w?x:a),pe=p.reduce((a,x)=>x.v>a.v?x:a),la=p[p.length-1];
    h+=`<tr><td><b>${k.replace(' x2',' ×2')}</b></td><td class="n">${kg(pw.w)} kg</td><td>${dm(pw.d)}</td><td class="n">${nf(pe.v,0)} kg${pe.set?' ('+kg(pe.set.w)+' × '+pe.set.r+')':''}</td><td>${dm(pe.d)}</td><td class="n">${la.set?kg(la.set.w)+' × '+la.set.r:kg(la.w)} · ${nf(la.v,0)} kg</td><td>${dm(la.d)}${M.T-la.t>30*DAY?' · '+Math.round((M.T-la.t)/DAY)+' d geleden':''}</td><td class="n">${nf(la.v/pe.v*100,0)} %</td></tr>`});
  h+=`</table></div>`;
  app.innerHTML=h;
  document.querySelectorAll('#rng button').forEach(bn=>{bn.classList.toggle('on',bn.dataset.r===range);bn.onclick=()=>{range=bn.dataset.r;document.querySelectorAll('#rng button').forEach(x=>x.classList.toggle('on',x===bn));drawWeight()}});
  redraw.push(drawWeight,drawBC,drawHist);
}
function drawWeight(){
  const b=M.block,g=M.goal,bs=D(b.start).getTime(),mid=D(g.midDate).getTime();
  let x0,x1;
  if(range==='blok'){x0=bs-12*DAY;x1=mid+10*DAY}else if(range==='90'){x0=M.T-90*DAY;x1=M.T+21*DAY}else{x0=D('2026-01-01').getTime();x1=Math.max(M.T+14*DAY,M.planEnd+7*DAY)}
  const pts=M.W.filter(p=>p.t>=x0&&p.t<=x1),planPts=[];for(let t=Math.max(x0,bs);t<=x1;t+=DAY)planPts.push([t,M.plan(t)]);
  const R=niceRange([...pts.map(p=>p.v),...pts.map(p=>p.a3),...planPts.map(p=>p[1]),g.mid],0.4,range==='jaar'?2:1);
  const segs=[];let cur=[];pts.forEach((p,i)=>{if(i&&p.t-pts[i-1].t>10*DAY){segs.push(cur);cur=[]}cur.push([p.t,p.a3])});segs.push(cur);
  const last=M.wLast;
  chart($('cW'),{h:390,x:[x0,x1],y:R.y,yTicks:R.ticks,m:{l:40,r:64,t:14,b:24},label:'Gewicht tegenover plan',
    bands:[{t0:bs,t1:D(b.end).getTime()+DAY,fill:'#7b5cff0f'}],
    vlines:[{t:M.T,label:'vandaag',color:'var(--bf-text)'},{t:mid,label:'3RM-test · '+kg(g.mid)+' kg',anchor:'end'}],
    hlines:g.end>=R.y[0]?[{v:g.end,label:'doel '+kg(g.end)+' kg',left:true}]:[],
    series:[{pts:planPts,type:'dash',color:'var(--bf-muted)',width:1.5},{pts:pts.map(p=>[p.t,p.v]),type:'dots',color:'var(--bf-muted)'},...gaps(segs),
      ...segs.map((s,i)=>({pts:s,color:'var(--bf-cyan)',width:2,end:i===segs.length-1&&last.t>=x0?nf(last.a3)+' kg':null}))],
    hover:{pts,y:p=>p.a3,tip:p=>`<b>${ddm(p.d)}</b><br>meting ${nf(p.v)} kg<br>3-daags gem. ${nf(p.a3)} kg${p.t>=bs?'<br>plan '+nf(M.plan(p.t))+' kg':''}`}});
}
function drawBC(){
  const x0=M.T-90*DAY,x1=M.T+3*DAY,pts=M.bcWin,g=M.goal;if(!pts||!pts.length)return;
  const segOf=key=>{const out=[];let c=[];pts.forEach((p,i)=>{if(i&&p.t-pts[i-1].t>10*DAY){out.push(c);c=[]}c.push(p)});out.push(c);return out.map(s=>s.map(p=>[p.t,p[key]]))};
  /* richting: vergeleken met drie metingen eerder; groen = goede kant op, rood = verkeerde */
  const colored=(key,goodDown)=>{const out=[];for(let i=1;i<pts.length;i++){if(pts[i].t-pts[i-1].t>10*DAY)continue;const ref=pts[Math.max(0,i-3)],d=pts[i][key]-ref[key];
    out.push({pts:[[pts[i-1].t,pts[i-1][key]],[pts[i].t,pts[i][key]]],color:Math.abs(d)<0.02?'var(--bf-text)':(d<0)===goodDown?'var(--bf-green)':'var(--bf-red)',width:2.25})}return out};
  const one=(id,key,raw,target,tl,label,goodDown)=>{const R=niceRange([...pts.map(p=>p[key]),...pts.map(p=>p[raw]),target||pts[0][key]],0.3,1),lp=pts[pts.length-1];
    chart($(id),{h:190,x:[x0,x1],y:R.y,yTicks:R.ticks,m:{l:32,r:56,t:10,b:22},label,
      hlines:target?[{v:target,label:tl,left:true,below:true}]:[],
      series:[{pts:pts.map(p=>[p.t,p[raw]]),type:'dots',color:'var(--bf-muted)',r:2},...gaps(segOf(key)),...colored(key,goodDown),{pts:[[lp.t,lp[key]]],color:'var(--bright)',end:nf(lp[key])+' kg'}],
      hover:{pts,y:p=>p[key],tip:p=>`<b>${ddm(p.d)}</b><br>meting ${nf(p[raw])} kg · ${nf(p.bf)} % vet<br>gem. 7 metingen ${nf(p[key])} kg`}})};
  one('cF','fat7','fat',g.fatMax,'doel ≤ '+nf(g.fatMax)+' kg','Vetmassa',true);one('cM','lean7','lean',g.leanMin,'ondergrens '+nf(g.leanMin)+' kg','Vetvrije massa',false);
  if(M.bcCmp){const all=[...pts.map(p=>p.fatPct),...pts.map(p=>p.leanPct),0],R=niceRange(all,0.5,2),lp=pts[pts.length-1],close=Math.abs(lp.fatPct-lp.leanPct)<(R.y[1]-R.y[0])*0.09;
    const sF=segOf('fatPct'),sL=segOf('leanPct');
    chart($('cX'),{h:172,x:[x0,x1],y:R.y,yTicks:R.ticks,yFmt:v=>sg(v,0)+' %',m:{l:40,r:60,t:10,b:22},label:'Vetmassa en vetvrije massa in % tegenover de basis',
      hlines:[{v:0,color:'var(--bf-text)'}],
      series:[...gaps(sF),...gaps(sL).map(s=>Object.assign(s,{color:'#b388ff'})),...sL.map((s,i,a)=>({pts:s,color:'#b388ff',width:2,end:i===a.length-1?sg(lp.leanPct)+' %':null,endDy:close?(lp.leanPct>lp.fatPct?-7:7):0})),...sF.map((s,i,a)=>({pts:s,color:'var(--bf-cyan)',width:2,end:i===a.length-1?sg(lp.fatPct)+' %':null,endDy:close?(lp.fatPct>lp.leanPct?-7:7):0}))],
      hover:{pts,y:p=>p.fatPct,tip:p=>`<b>${ddm(p.d)}</b><br>vetmassa ${sg(p.fatPct)} % (${nf(p.fat7)} kg)<br>vetvrije massa ${sg(p.leanPct)} % (${nf(p.lean7)} kg)<br>verschil ${nf(Math.abs(p.fatPct-p.leanPct))} procentpunt`}})}
}
function drawHist(){
  const x0=D('2026-01-01').getTime(),x1=M.T+10*DAY,host=$('cP');if(!host)return;
  const Wd=Math.max(260,host.clientWidth),ml=40,mr=16,pw=Wd-ml-mr,X=t=>ml+(Math.min(x1,Math.max(x0,t))-x0)/(x1-x0)*pw;
  const tr0=M.phases.filter(p=>p.track===0),tr1=M.phases.filter(p=>p.track===1);
  let s=`<svg viewBox="0 0 ${Wd} 46" height="46" role="img" aria-label="Fases">`;
  tr0.forEach((p,i)=>{const a=X(D(p.start).getTime()),c=X(D(p.end).getTime()+DAY),w=Math.max(2,c-a-2);
    s+=`<g data-i="${M.phases.indexOf(p)}"><rect x="${a}" y="2" width="${w}" height="22" rx="3" fill="${i%2?'#7b5cff55':'#7b5cff2e'}" stroke="#7b5cff88"/>${w>30?`<text class="lab" x="${a+w/2}" y="17" text-anchor="middle" style="font-size:11px">${esc(w>78?p.label:p.short||p.label)}</text>`:''}</g>`});
  tr1.forEach(p=>{const a=X(D(p.start).getTime()),c=X(D(p.end).getTime()+DAY),w=Math.max(4,c-a);
    s+=`<g data-i="${M.phases.indexOf(p)}"><rect x="${a}" y="30" width="${w}" height="12" rx="2" fill="#ffd60033" stroke="#ffd60099"/>${w>34?`<text class="lab" x="${a+w/2}" y="40" text-anchor="middle" style="font-size:10px">${esc(p.short||p.label)}</text>`:''}</g>`});
  s+='</svg>';host.innerHTML=s;
  host.querySelectorAll('g[data-i]').forEach(n=>{const p=M.phases[+n.dataset.i];n.addEventListener('mousemove',e=>showTip(e,`<b>${esc(p.label)}</b><br>${dm(D(p.start))} – ${p.end>'2090'?'nu':dm(D(p.end))}`));n.addEventListener('mouseleave',hideTip)});
  const bands=tr0.map((p,i)=>({t0:D(p.start).getTime(),t1:D(p.end).getTime()+DAY,fill:i%2?'#7b5cff14':'#7b5cff08'}));
  M.lifts.forEach((l,i)=>{const pts=l.pts.filter(p=>p.t>=x0);if(!pts.length)return;
    pts.forEach(p=>{const n=pts.filter(q=>Math.abs(q.t-p.t)<=28*DAY);p.tr=mean(n.map(q=>q.v))});
    const R=niceRange([...pts.map(p=>p.v),l.ref||pts[0].v],3,20),lastRow=i===M.lifts.length-1;
    chart($('cH'+i),{h:lastRow?128:108,x:[x0,x1],y:R.y,yTicks:R.ticks,xAxis:lastRow,xGrid:true,m:{l:ml,r:mr,t:8,b:lastRow?24:4},label:'e1RM '+l.k+' 2026',
      bands,hlines:l.ref?[{v:l.ref}]:[],series:[{pts:pts.map(p=>[p.t,p.v]),color:'var(--bf-cyan)',width:1,opacity:.35},{pts:pts.map(p=>[p.t,p.v]),type:'dots',color:'var(--bf-muted)',r:1.8},{pts:pts.map(p=>[p.t,p.tr]),color:'var(--bf-cyan)',width:2.25}],
      hover:{pts,y:p=>p.v,tip:p=>{const ph=tr0.find(q=>p.d>=q.start&&p.d<=q.end);return `<b>${l.k} · ${ddm(p.d)}</b><br>${p.set?kg(p.set.w)+' × '+p.set.r:kg(p.w)+' kg'} → e1RM ${nf(p.v,0)} kg<br>trend ${nf(p.tr,0)} kg${ph?'<br>fase '+esc(ph.label):''}${p.pr?'<br>PR werkgewicht':''}`}}})});
}

/* ---------- opstarten ---------- */
function mount(){
  injectCss();
  const app=document.querySelector('[data-bfb="desktop"]'),blocks=[...document.querySelectorAll('[data-bfb="kracht"],[data-bfb="ritme"]')];
  if(!app&&!blocks.length)return;
  load().then(S=>{
    M=model(S);window.__M=M;redraw.length=0;
    if(app){app.classList.add('bfb');renderDesktop(app)}
    blocks.forEach(n=>{n.classList.add('bfb');n.innerHTML=n.dataset.bfb==='kracht'?htmlKracht():htmlRitme()});
    redraw.push(drawLifts);bindTips(document);redraw.forEach(f=>f());
  }).catch(e=>{console.error(e);if(app)app.innerHTML='<div id="err">'+esc(e.message)+'</div>';blocks.forEach(n=>{n.innerHTML='<div class="bf-note">Data niet bereikbaar.</div>';n.classList.add('bfb')})});
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>redraw.forEach(f=>f()),120)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
