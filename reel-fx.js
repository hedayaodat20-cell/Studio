/* استوديو هدايه v10 — إضافات صانع الريلز:
   كلمات متزامنة مع الصوت (kinetic captions) · جوال بإيد · ضغطات الإصبع · كتابة آلية · بوكس الثيم
   كله على الجهاز: بدون APIs وبدون مفاتيح وبدون CDN. */
(function(){
const R=window.Reel, h=R._h;
const {W,H,SAFE_TOP,SAFE_BOTTOM,S,clamp,ease,easeOut,rr,tokenize,rgba,shade,lum}=h;
const BOTTOM=H-SAFE_BOTTOM;
const AR=/[\u0600-\u06FF]/;
const easeBack=t=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);};
const easeIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function bounceOut(x){const n=7.5625,d=2.75; if(x<1/d) return n*x*x; if(x<2/d) return n*(x-=1.5/d)*x+.75; if(x<2.5/d) return n*(x-=2.25/d)*x+.9375; return n*(x-=2.625/d)*x+.984375;}
function hashStr(s){let x=2166136261>>>0; s=String(s); for(let i=0;i<s.length;i++){x^=s.charCodeAt(i); x=Math.imul(x,16777619)>>>0;} return x>>>0;}
function rnd(i,k){const x=Math.sin((i+1)*127.1+(k||0)*311.7)*43758.5453; return x-Math.floor(x);}
function rng(seed){let a=seed>>>0||1; return ()=>{a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296;};}
const segr=(typeof Intl!=='undefined'&&Intl.Segmenter)?new Intl.Segmenter('ar',{granularity:'grapheme'}):null;
const gCache=new Map();
function graphemes(s){ s=String(s||''); let g=gCache.get(s); if(g) return g; g=segr?Array.from(segr.segment(s),x=>x.segment):Array.from(s); if(gCache.size>500) gCache.clear(); gCache.set(s,g); return g; }
function hasVoice(c){ return !!(c&&c.voice&&c.voice.dur>0); }

/* =====================================================================
   1) كلمات متزامنة — parse · speech detection · auto timing · render
   ===================================================================== */
function parseCaption(text){
  const phrases=[];
  String(text||'').split('\n').map(s=>s.trim()).filter(Boolean).forEach(line=>{
    const words=[];
    tokenize(line).forEach(t=>{ const l=words[words.length-1];
      if(l&&t.glue){ l.w+=t.w; l.acc=l.acc||t.acc; } else words.push({w:t.w,acc:!!t.acc}); });
    let cur=[];
    words.forEach((w,i)=>{ cur.push(w); const rem=words.length-i-1; const punct=/[،,.!?؟:؛…]$/.test(w.w);
      if((cur.length>=6&&rem>=2)||(punct&&cur.length>=3&&rem>=2)){ phrases.push({words:cur}); cur=[]; } });
    if(cur.length) phrases.push({words:cur});
  });
  return phrases;
}
function captionSig(text){ return 'k'+hashStr(parseCaption(text).map(p=>p.words.map(w=>w.w).join(' ')).join('|')).toString(36); }
const wlen=w=>String(w).replace(/[^\p{L}\p{N}]/gu,'').length||1;

// Speech segments from audio energy (10ms RMS, adaptive threshold, silence gaps) — cached per buffer.
const segCache=new WeakMap();
function speechSegments(buf){
  if(segCache.has(buf)) return segCache.get(buf);
  const sr=buf.sampleRate, hop=Math.max(1,Math.round(sr*0.01)), N=Math.floor(buf.length/hop);
  const chs=[]; for(let c=0;c<buf.numberOfChannels;c++) chs.push(buf.getChannelData(c));
  const db=new Float32Array(N);
  for(let i=0;i<N;i++){ let s2=0; const a=i*hop, b=a+hop; for(let j=a;j<b;j+=2){ let v=0; for(let c=0;c<chs.length;c++) v+=chs[c][j]; v/=chs.length; s2+=v*v; } db[i]=10*Math.log10(s2/(hop/2)+1e-10); }
  const sm=new Float32Array(N); for(let i=0;i<N;i++){ let a=0,n=0; for(let k=-2;k<=2;k++){ const j=i+k; if(j>=0&&j<N){a+=db[j];n++;} } sm[i]=a/n; }
  const sorted=Array.from(sm).sort((x,y)=>x-y); const floor=sorted[Math.floor(N*0.1)]||-100, peak=sorted[Math.floor(N*0.98)]||0;
  const thr=Math.max(floor+6, floor+(peak-floor)*0.32);
  let segs=[]; let on=-1;
  for(let i=0;i<=N;i++){ const v=i<N&&sm[i]>thr; if(v&&on<0) on=i; if(!v&&on>=0){ segs.push([on*0.01,i*0.01]); on=-1; } }
  const merge=(gap)=>{ const out=[]; segs.forEach(s=>{ const l=out[out.length-1]; if(l&&s[0]-l[1]<gap) l[1]=s[1]; else out.push(s.slice()); }); return out; };
  segs=merge(0.16).filter(s=>s[1]-s[0]>=0.06);
  let g=0.16; while(segs.length>300&&g<1){ g+=0.08; segs=merge(g); }
  segs=segs.map(s=>[Math.max(0,s[0]-0.03),Math.min(buf.duration,s[1]+0.05)]);
  if(!segs.length) segs=[[0,buf.duration]];
  segCache.set(buf,segs); return segs;
}
// Distribute words over speech: phrase boundaries snapped to silence gaps (DP), words ∝ length inside.
function autoTimes(phrases,segs){
  const P=phrases.length, Sn=segs.length; const out=[];
  const wts=phrases.map(p=>p.words.map(w=>wlen(w.w)+1.6)); const pw=wts.map(a=>a.reduce((x,y)=>x+y,0)); const totW=pw.reduce((a,b)=>a+b,0)||1;
  const sp=[0]; segs.forEach((s,i)=>sp.push(sp[i]+(s[1]-s[0]))); const tot=sp[Sn]||1;
  const place=(words,w,a,b)=>{ // words over segs[a..b-1]
    const span=sp[b]-sp[a]; const sum=w.reduce((x,y)=>x+y,0)||1;
    const at=pos=>{ let k=a; while(k<b-1&&sp[k+1]-sp[a]<pos) k++; return segs[k][0]+(pos-(sp[k]-sp[a])); };
    let acc=0; words.forEach((wd,i)=>{ const p0=span*acc/sum; acc+=w[i]; const p1=span*acc/sum; out.push({t0:at(p0+1e-4),t1:at(p1-1e-4)}); });
  };
  if(P>1&&Sn>=P){
    const INF=1e9; const dp=Array.from({length:P+1},()=>new Float64Array(Sn+1).fill(INF)); const bk=Array.from({length:P+1},()=>new Int32Array(Sn+1));
    dp[0][0]=0; let cw=0;
    for(let p=1;p<=P;p++){ const target=pw[p-1]/totW;
      for(let b=p;b<=Sn-(P-p);b++){ for(let a=p-1;a<b;a++){ if(dp[p-1][a]>=INF) continue;
        const frac=(sp[b]-sp[a])/tot; const gap=b<Sn?Math.min(1.2,segs[b][0]-segs[b-1][1]):0;
        const c=dp[p-1][a]+(frac-target)*(frac-target)*120-(p<P?gap*0.6:0);
        if(c<dp[p][b]){dp[p][b]=c;bk[p][b]=a;} } } }
    const cuts=[Sn]; let b=Sn; for(let p=P;p>0;p--){ b=bk[p][b]; cuts.unshift(b); }
    phrases.forEach((ph,i)=>place(ph.words,wts[i],cuts[i],cuts[i+1]));
  } else {
    const all=[],aw=[]; phrases.forEach((ph,i)=>ph.words.forEach((w,j)=>{all.push(w);aw.push(wts[i][j]+(j===0&&i>0?2:0));}));
    place(all,aw,0,Sn);
  }
  return out;
}
function estTimes(phrases){ const out=[]; let t=0.15; phrases.forEach(ph=>{ ph.words.forEach(w=>{ const d=0.2+0.055*wlen(w.w)+(w.acc?0.1:0); out.push({t0:t,t1:t+d}); t+=d; }); t+=0.3; }); return out; }

let planCache={key:null,buf:null,plan:null};
function captionPlan(c){
  const kc=c.kc||{}; const text=kc.text||''; const buf=hasVoice(c)?c.voice.buffer:null; const times=kc.times||null;
  const key=text+'§'+(buf?buf.length+':'+buf.sampleRate:'-')+'§'+(times?times.join(','):'');
  if(planCache.key===key&&planCache.buf===buf) return planCache.plan;
  const phrases=parseCaption(text); const flat=[]; phrases.forEach((ph,pi)=>{ ph.first=flat.length; ph.words.forEach((w,wi)=>flat.push({w:w.w,acc:w.acc,p:pi,wi})); });
  const auto=buf?autoTimes(phrases,speechSegments(buf)):estTimes(phrases);
  const n=flat.length; const starts=new Array(n), ends=new Array(n);
  for(let i=0;i<n;i++){ const m=times&&times[i]!=null&&isFinite(times[i]); starts[i]=m?+times[i]:auto[i].t0; flat[i].manual=!!m; }
  for(let i=1;i<n;i++) starts[i]=Math.max(starts[i],starts[i-1]+0.05);
  for(let i=0;i<n;i++){ const nx=i<n-1?starts[i+1]:Infinity; const ad=Math.max(0.12,auto[i].t1-auto[i].t0); ends[i]=Math.min(nx,starts[i]+Math.max(ad,0.12)); if(i<n-1&&flat[i+1].p===flat[i].p) ends[i]=nx; }
  phrases.forEach((ph,pi)=>{ const a=ph.first, b=a+ph.words.length-1; ph.t0=starts[a]; ph.lastEnd=ends[b];
    const nx=pi<phrases.length-1?starts[b+1]:Infinity; ph.t1=(nx-ph.lastEnd>1.4)?ph.lastEnd+0.7:nx; ph.hasNext=pi<phrases.length-1; });
  const total=buf?buf.duration:(n?ends[n-1]+0.5:1);
  // colour variety: one "alt" word per phrase without emphasis (longest word)
  phrases.forEach((ph,pi)=>{ if(ph.words.some(w=>w.acc)||ph.words.length<3) return; let bi=-1,bl=0; ph.words.forEach((w,i)=>{const l=wlen(w.w); if(l>bl){bl=l;bi=i;}}); if(bi>=0&&pi%2===1) flat[ph.first+bi].alt=true; });
  const plan={phrases,flat,starts,ends,auto:auto.map(a=>a.t0),total,sig:captionSig(text),hasAudio:!!buf};
  planCache={key,buf,plan}; return plan;
}

const CAP_STYLES=['pop','slide','karaoke','stack','bounce','glow','blur','type'];
const CAP_META=[{id:'auto',n:'تنويع تلقائي ✨'},{id:'pop',n:'نطّة 💥'},{id:'slide',n:'طلوع ⬆️'},{id:'bounce',n:'قفزة 🏀'},{id:'blur',n:'ضباب 🌫'},{id:'glow',n:'لمعة ✨'},{id:'type',n:'كتابة ⌨️'},{id:'karaoke',n:'كاريوكي 🎤'},{id:'stack',n:'تكديس 🧱'}];
function phraseStyle(kcStyle,pi,mode){ let s=kcStyle&&kcStyle!=='auto'?kcStyle:CAP_STYLES[(pi*5+3+(hashStr('p'+pi)%3))%CAP_STYLES.length];
  if(kcStyle==='auto'||!kcStyle){ const prev=CAP_STYLES[((pi-1)*5+3+(hashStr('p'+(pi-1))%3))%CAP_STYLES.length]; if(pi>0&&prev===s) s=CAP_STYLES[(CAP_STYLES.indexOf(s)+1)%CAP_STYLES.length]; }
  if(s==='stack'&&mode!=='full') s='pop'; return s; }

function rowLayout(ctx,ph,box,pi,vary){
  const maxW=W-2*box.pad, maxH=box.bottom-box.top, fam=S.title; const n=ph.words.length;
  const vf=i=>vary?1+0.12*(rnd(pi*13+i,3)-0.5):1;
  let base=box.maxSize, sizes, widths, rows, rowH, totalH, gap;
  for(let it=0;it<60;it++){
    sizes=ph.words.map((w,i)=>Math.round(base*(w.acc?1.3:1)*vf(i)));
    widths=ph.words.map((w,i)=>{ctx.font=`900 ${sizes[i]}px ${fam}`;return ctx.measureText(w.w).width;});
    gap=base*0.3; rows=[]; let cur=[],cw=0;
    for(let i=0;i<n;i++){ const add=(cur.length?gap:0)+widths[i]; if(cur.length&&cw+add>maxW){rows.push(cur);cur=[i];cw=widths[i];} else {cur.push(i);cw+=add;} }
    if(cur.length) rows.push(cur);
    if(rows.length>1){ // balance: move words down so the last row isn't lonely
      const L=rows[rows.length-1], P2=rows[rows.length-2]; const rw=r=>r.reduce((a,i)=>a+widths[i],0)+gap*(r.length-1);
      while(P2.length>1&&rw(L)+gap+widths[P2[P2.length-1]]<rw(P2)-widths[P2[P2.length-1]]){ L.unshift(P2.pop()); } }
    rowH=rows.map(r=>Math.max(...r.map(i=>sizes[i]))*1.24); totalH=rowH.reduce((a,b)=>a+b,0);
    if((rows.length<=box.maxRows&&totalH<=maxH&&widths.every(w=>w<=maxW))||base<=box.minSize) break;
    base=Math.max(box.minSize,base-4);
  }
  const items=new Array(n); let y=box.top+(maxH-totalH)/2;
  rows.forEach((r,ri)=>{ const cy=y+rowH[ri]/2; const runs=[];
    r.forEach(i=>{ const ltr=!AR.test(ph.words[i].w); const l=runs[runs.length-1]; if(ltr&&l&&l.ltr) l.ids.push(i); else runs.push({ltr,ids:[i]}); });
    const rowW=r.reduce((a,i)=>a+widths[i],0)+gap*(r.length-1); let x=W/2+rowW/2;
    runs.forEach((run,k)=>{ if(k) x-=gap; const rw=run.ids.reduce((a,i)=>a+widths[i],0)+gap*(run.ids.length-1);
      if(run.ltr){ let lx=x-rw; run.ids.forEach(i=>{items[i]={x:lx+widths[i]/2,y:cy,size:sizes[i],w:widths[i],rot:0,row:ri}; lx+=widths[i]+gap;}); }
      else { let rx=x; run.ids.forEach(i=>{items[i]={x:rx-widths[i]/2,y:cy,size:sizes[i],w:widths[i],rot:0,row:ri}; rx-=widths[i]+gap;}); }
      x-=rw; });
    y+=rowH[ri]; });
  return {items,rows,base,top:box.top+(maxH-totalH)/2,totalH};
}
function stackLayout(ctx,ph,box,pi){
  const maxW=W-2*box.pad, maxH=box.bottom-box.top, fam=S.title; const lines=[];
  ph.words.forEach((w,i)=>{ const l=lines[lines.length-1]; if(l&&l.ids.length<2&&(wlen(ph.words[l.ids[0]].w)<=3||wlen(w.w)<=2)&&!w.acc) l.ids.push(i); else lines.push({ids:[i]}); });
  const F=[1.05,0.78,1.3,0.88,1.14], RT=[-8,6,-4,9,-6,3], XO=[0,-0.07,0.06,-0.04,0.05];
  lines.forEach((l,li)=>{ l.f=l.ids.some(i=>ph.words[i].acc)?1.5:F[(li+pi)%5]; l.rot=RT[(li+pi*2)%6]*Math.PI/180; l.xo=XO[(li+pi)%5]*W; });
  let base=box.maxSize*1.1, it=0, ws;
  for(;it<60;it++){ ws=lines.map(l=>{ctx.font=`900 ${Math.round(base*l.f)}px ${fam}`; return l.ids.map(i=>ctx.measureText(ph.words[i].w).width);});
    const tooWide=lines.some((l,li)=>ws[li].reduce((a,b)=>a+b,0)+base*0.3*(l.ids.length-1)+Math.abs(l.xo)*2>maxW); const th=lines.reduce((a,l)=>a+base*l.f*1.0,0);
    if((!tooWide&&th<=maxH)||base<=box.minSize) break; base-=4; }
  const items=new Array(ph.words.length); const tot=lines.reduce((a,l)=>a+base*l.f*1.0,0); let y=box.top+(maxH-tot)/2;
  lines.forEach((l,li)=>{ const sz=Math.round(base*l.f), lh=sz*1.0, cy=y+lh/2; const gap=sz*0.3; const lw=ws[li].reduce((a,b)=>a+b,0)+gap*(l.ids.length-1);
    const ltr=l.ids.every(i=>!AR.test(ph.words[i].w)); let x=ltr?W/2+l.xo-lw/2:W/2+l.xo+lw/2;
    const lcx=W/2+l.xo; l.ids.forEach((i,k)=>{ const w=ws[li][k]; const cx=ltr?x+w/2:x-w/2; items[i]={x:lcx,y:cy,ox:cx-lcx,size:sz,w,rot:l.rot,row:li}; x+=ltr?(w+gap):-(w+gap); });
    y+=lh; });
  return {items,base};
}
function wordColor(th,w){ if(w.acc) return th.accent; if(w.alt) return th.gold||(th.dark?shade(th.accent,0.35):shade(th.accent,-0.15)); return th.text; }
function fillWord(ctx,s,x,y,ltr){ ctx.direction=ltr?'ltr':'rtl'; ctx.textAlign='center'; ctx.fillText(s,x,y); }

const layCache=new Map();
// lt = time inside the voice (0 = audio start). box: {top,bottom,pad,maxSize,minSize,maxRows,mode:'full'|'band'|'overlay'}
function drawCaptions(ctx,c,th,lt,box,alphaMul){
  const plan=captionPlan(c); const P=plan.phrases; if(!P.length) return;
  let pi=-1; for(let i=0;i<P.length;i++){ if(P[i].t0<=lt+0.06) pi=i; else break; }
  if(pi<0) return; const ph=P[pi]; if(lt>ph.t1) return;
  const kcStyle=(c.kc&&c.kc.style)||'auto'; const sty=phraseStyle(kcStyle,pi,box.mode);
  const outQ=ph.hasNext||isFinite(ph.t1)?clamp((lt-(ph.t1-0.16))/0.16,0,1):0;
  ctx.save(); ctx.globalAlpha*=(alphaMul==null?1:alphaMul); ctx.textBaseline='middle';
  const lk=[plan.sig,pi,sty,box.mode,box.maxSize,box.minSize,box.top,box.bottom,box.pad,box.maxRows,S.title,kcStyle].join('|');
  let L=layCache.get(lk); if(!L){ L=sty==='stack'?stackLayout(ctx,ph,box,pi):rowLayout(ctx,ph,box,pi,kcStyle==='auto'||box.mode==='full'); if(layCache.size>300) layCache.clear(); layCache.set(lk,L); }
  const fam=S.title, a0=ph.first, n=ph.words.length;
  let curI=-1; for(let k=0;k<n;k++){ if(plan.starts[a0+k]<=lt+0.02) curI=k; }
  // overlay / band backdrop
  if(box.mode==='overlay'){ const its=L.items.filter((it,k)=>it&&(sty==='karaoke'||lt-plan.starts[a0+k]>-0.04)); if(!its.length){ ctx.restore(); return; } let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; its.forEach(it=>{x0=Math.min(x0,it.x-it.w/2);x1=Math.max(x1,it.x+it.w/2);y0=Math.min(y0,it.y-it.size*0.62);y1=Math.max(y1,it.y+it.size*0.62);});
    const ba=easeOut(clamp((lt-ph.t0+0.06)/0.2,0,1))*(1-outQ); if(ba>0){ ctx.save(); ctx.globalAlpha*=ba*0.92; rr(ctx,x0-34,y0-18,x1-x0+68,y1-y0+36,30); ctx.fillStyle=th.dark?'rgba(8,10,30,.62)':'rgba(255,255,255,.86)'; ctx.fill(); ctx.restore(); } }
  for(let k=0;k<n;k++){
    const w=plan.flat[a0+k], it=L.items[k]; if(!it) continue; const t0=plan.starts[a0+k], t1=plan.ends[a0+k];
    const wt=lt-t0+0.04; const ltr=!AR.test(w.w); const col=wordColor(th,w); const isCur=k===curI;
    if(sty==='karaoke'){
      ctx.save(); ctx.globalAlpha*=(1-outQ)*easeOut(clamp((lt-ph.t0+0.08)/0.2,0,1)); ctx.translate(it.x,it.y-outQ*30);
      const spoken=wt>=0; const p=clamp(wt/0.18,0,1); const sc=isCur?1+0.08*Math.sin(Math.PI*p)+0.03:1; ctx.scale(sc,sc);
      ctx.font=`900 ${it.size}px ${fam}`;
      if(isCur){ const bw=it.w+it.size*0.42, bh=it.size*1.22; rr(ctx,-bw/2,-bh/2,bw,bh,bh*0.32); ctx.fillStyle=th.pillBg||th.accent; ctx.fill(); ctx.fillStyle=th.pillText||'#fff'; }
      else ctx.fillStyle=spoken?col:rgba(th.text,th.dark?.38:.3);
      fillWord(ctx,w.w,0,it.size*0.04,ltr); ctx.restore(); continue;
    }
    if(wt<0) continue;
    const p=clamp(wt/0.3,0,1);
    ctx.save(); let a=1-outQ, sx=1, dx=0, dy=-outQ*36;
    if(sty==='stack'){ const e=easeBack(clamp(wt/0.34,0,1)); a*=clamp(wt/0.12,0,1); sx=(0.3+0.7*e)*(1-0.4*outQ); dy=-(1-e)*90+outQ*0; ctx.globalAlpha*=a; ctx.translate(it.x+dx,it.y+dy); ctx.rotate(it.rot*(1+(1-e)*1.5)); ctx.scale(sx,sx); ctx.translate(it.ox||0,0); }
    else if(sty==='pop'){ const e=easeBack(p); a*=clamp(p*3,0,1); sx=0.35+0.65*e; ctx.globalAlpha*=a; ctx.translate(it.x,it.y+dy); ctx.scale(sx,sx); }
    else if(sty==='slide'){ const e=easeOut(p); a*=e; ctx.globalAlpha*=a; ctx.translate(it.x,it.y+(1-e)*80+dy); }
    else if(sty==='bounce'){ const e=bounceOut(clamp(wt/0.5,0,1)); a*=clamp(wt/0.1,0,1); ctx.globalAlpha*=a; ctx.translate(it.x,it.y-(1-e)*150+dy); }
    else if(sty==='blur'){ const e=easeOut(clamp(wt/0.4,0,1)); ctx.globalAlpha*=a; ctx.translate(it.x,it.y+dy); const s2=1.18-0.18*e; ctx.scale(s2,s2);
      if(e<1){ ctx.font=`900 ${it.size}px ${fam}`; ctx.fillStyle=col; const off=(1-e)*22; for(let q=0;q<4;q++){ ctx.save(); ctx.globalAlpha*=0.22*e+0.08; const an=q*Math.PI/2+0.6; fillWord(ctx,w.w,Math.cos(an)*off,Math.sin(an)*off+it.size*0.04,ltr); ctx.restore(); } }
      ctx.globalAlpha*=e*e; }
    else if(sty==='glow'){ const e=easeOut(p); ctx.globalAlpha*=a*e; ctx.translate(it.x,it.y+dy+(1-e)*20); const lastSpoken=isCur; if(lastSpoken){ ctx.shadowColor=th.accent; ctx.shadowBlur=26+34*(1-clamp(wt/0.6,0,1)); } }
    else if(sty==='type'){ ctx.globalAlpha*=a; ctx.translate(it.x,it.y+dy); }
    else { ctx.globalAlpha*=a*easeOut(p); ctx.translate(it.x,it.y+dy); }
    if(w.acc&&sty!=='stack'&&sty!=='type'){ const wob=1+0.035*Math.sin(wt*6); ctx.scale(wob,wob); }
    ctx.font=`900 ${it.size}px ${fam}`; ctx.fillStyle=col;
    if(box.mode==='full'&&!th.dark&&w.acc){ ctx.save(); const hp=easeOut(clamp((wt-0.15)/0.3,0,1)); if(hp>0){ const bw=(it.w+it.size*0.3)*hp; rr(ctx,it.w/2+it.size*0.15-bw,it.size*0.12,bw,it.size*0.32,it.size*0.12); ctx.fillStyle=rgba(th.accent,.22); ctx.fill(); } ctx.restore(); }
    if(sty==='type'){
      const G=graphemes(w.w); const dur=Math.max(0.12,Math.min(0.7,(t1-t0)*0.85)); const nG=Math.max(1,Math.min(G.length,Math.ceil(G.length*clamp(wt/dur,0,1))));
      const sub=G.slice(0,nG).join(''); ctx.direction=ltr?'ltr':'rtl'; ctx.textAlign=ltr?'left':'right'; const ax=ltr?-it.w/2:it.w/2; ctx.fillText(sub,ax,it.size*0.04);
      if(isCur){ const sw=ctx.measureText(sub).width; const cxp=ltr?ax+sw+6:ax-sw-6; if(Math.floor(lt*2.6)%2===0||nG<G.length){ ctx.fillStyle=th.accent; ctx.fillRect(cxp-3,-it.size*0.48,6,it.size*0.92); } }
    } else fillWord(ctx,w.w,0,it.size*0.04,ltr);
    ctx.restore();
  }
  ctx.restore();
}
function envAt(env,tt){ const STEP=0.02; if(!env||!env.length||tt<0) return 0; const f=tt/STEP, i=Math.floor(f); if(i>=env.length-1) return i>=env.length?0:env[env.length-1]; const k=f-i; return env[i]*(1-k)+env[i+1]*k; }
function level(c,t){ return hasVoice(c)&&c.voice.env?envAt(c.voice.env,t-(c._vOff||0)):0; }
// Overlay on any style (classic & co.) — only while the voice runs, after the hook.
function afterBody(ctx,c,tl,t,th){
  if(!c||!c.kc||!c.kc.overlay||!hasVoice(c)) return; if(tl.style&&(tl.style.voiceLed||tl.style.ownCaptions)) return;
  const hook=tl.segs.find(s=>s.type==='hook'), end=tl.segs.find(s=>s.type==='end'); if(!hook||!end||t<hook.t1||t>=end.t0) return;
  const fade=clamp((t-hook.t1)/0.25,0,1)*(1-clamp((t-(end.t0-0.3))/0.3,0,1));
  drawCaptions(ctx,c,th,t-(c._vOff||0),{top:1250,bottom:BOTTOM-10,pad:90,maxSize:84,minSize:44,maxRows:2,mode:'overlay'},fade);
}

/* ---------- mic recording (ScriptProcessor → AudioBuffer: no codec issues on iOS) ---------- */
async function startMic(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia) throw new Error('no-mic');
  const ac=R.primeAudio(); if(!ac) throw new Error('no-audio');
  const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
  if(ac.state!=='running'){ try{ await ac.resume(); }catch(e){} }
  const src=ac.createMediaStreamSource(stream); const proc=ac.createScriptProcessor(4096,1,1); const mute=ac.createGain(); mute.gain.value=0;
  const chunks=[]; let lv=0, len=0; const t0=performance.now(); const MAXS=ac.sampleRate*180;
  proc.onaudioprocess=e=>{ const d=e.inputBuffer.getChannelData(0); if(len<MAXS){ chunks.push(new Float32Array(d)); len+=d.length; } let m=0; for(let i=0;i<d.length;i+=16) m=Math.max(m,Math.abs(d[i])); lv=lv*0.6+m*0.4; };
  src.connect(proc); proc.connect(mute); mute.connect(ac.destination);
  return {
    secs(){ return (performance.now()-t0)/1000; }, level(){ return lv; },
    async stop(){ try{src.disconnect();proc.disconnect();mute.disconnect();}catch(e){} stream.getTracks().forEach(t=>t.stop());
      // trim leading/trailing silence a little
      const all=new Float32Array(len); let o=0; chunks.forEach(c=>{all.set(c,o);o+=c.length;});
      let a=0,b=all.length; const th=0.012; const pad=Math.round(ac.sampleRate*0.15);
      while(a<b&&Math.abs(all[a])<th) a++; while(b>a&&Math.abs(all[b-1])<th) b--; a=Math.max(0,a-pad); b=Math.min(all.length,b+pad);
      if(b-a<ac.sampleRate*0.3) throw new Error('short');
      const buf=ac.createBuffer(1,b-a,ac.sampleRate); buf.getChannelData(0).set(all.subarray(a,b)); return buf; }
  };
}
// Plays the voice (from `from` sec); now() = position inside the voice.
function playVoice(buf,from,dur){
  const ac=R.primeAudio(); if(!ac||!buf) return null; const src=ac.createBufferSource(); src.buffer=buf; src.connect(ac.destination);
  const when=ac.currentTime+0.05; from=Math.max(0,from||0); src.start(when,from,dur||undefined);
  let ended=false; src.onended=()=>{ended=true;};
  return {now(){ return Math.max(0,ac.currentTime-when)+from; }, ended(){return ended;}, stop(){ try{src.stop();}catch(e){} try{src.disconnect();}catch(e){} }};
}

/* =====================================================================
   2) جوال بإيد — procedural hand + phone (no photo assets)
   ===================================================================== */
const SKINS=[{id:'l',n:'فاتح',c:'#F3D2BC'},{id:'ml',n:'حنطي فاتح',c:'#E2AE8A'},{id:'m',n:'حنطي',c:'#C48A63'},{id:'t',n:'أسمر',c:'#9C6643'},{id:'d',n:'غامق',c:'#64402C'}];
const skinOf=id=>(SKINS.find(s=>s.id===id)||SKINS[1]).c;
function capsule(ctx,x0,y0,x1,y1,r){ const a=Math.atan2(y1-y0,x1-x0); ctx.beginPath(); ctx.arc(x0,y0,r,a+Math.PI/2,a+Math.PI*1.5); ctx.arc(x1,y1,r,a-Math.PI/2,a+Math.PI/2); ctx.closePath(); }
function skinFill(ctx,x0,y0,x1,y1,r,skin){ const a=Math.atan2(y1-y0,x1-x0), nx=-Math.sin(a)*r, ny=Math.cos(a)*r; const mx=(x0+x1)/2,my=(y0+y1)/2;
  const g=ctx.createLinearGradient(mx-nx,my-ny,mx+nx,my+ny); g.addColorStop(0,shade(skin,0.16)); g.addColorStop(0.45,skin); g.addColorStop(1,shade(skin,-0.24)); return g; }
function finger(ctx,x0,y0,x1,y1,r,skin,nail){
  ctx.save(); ctx.shadowColor='rgba(0,0,0,.22)'; ctx.shadowBlur=r*0.8; ctx.shadowOffsetY=r*0.25; capsule(ctx,x0,y0,x1,y1,r); ctx.fillStyle=skinFill(ctx,x0,y0,x1,y1,r,skin); ctx.fill(); ctx.restore();
  ctx.save(); capsule(ctx,x0,y0,x1,y1,r); ctx.clip(); const a=Math.atan2(y1-y0,x1-x0);
  ctx.strokeStyle=rgba(shade(skin,-0.4),0.35); ctx.lineWidth=Math.max(1.5,r*0.07); const L=Math.hypot(x1-x0,y1-y0);
  [0.42,0.72].forEach(k=>{ const cx=x0+(x1-x0)*k, cy=y0+(y1-y0)*k; ctx.beginPath(); ctx.arc(cx-Math.cos(a)*r*1.4,cy-Math.sin(a)*r*1.4,r*1.1,a-0.5,a+0.5); ctx.stroke(); });
  if(nail){ ctx.translate(x1,y1); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(-r*0.35,0,r*0.62,r*0.58,0,0,Math.PI*2); ctx.fillStyle='rgba(255,236,230,.55)'; ctx.fill(); ctx.strokeStyle=rgba(shade(skin,-0.35),0.4); ctx.lineWidth=1.5; ctx.stroke(); }
  ctx.restore(); void L;
}
// o: {cx,cy,w,h,rot,scale,skin,sleeve,drawScreen(sx,sy,sw,sh)} — returns local screen rect
function drawHandPhone(ctx,th,o){
  const w=o.w, hh=o.h, r=Math.min(w*0.15,82), bez=Math.round(w*0.034); const skin=o.skin||skinOf('ml'); const sleeve=o.sleeve||(th.dark?shade(th.accent,-0.2):th.accent);
  ctx.save(); ctx.translate(o.cx,o.cy); ctx.rotate(o.rot||0); const sc=o.scale||1; ctx.scale(sc,sc);
  // forearm (behind)
  ctx.save(); ctx.beginPath(); ctx.moveTo(-w*0.30,hh*0.30); ctx.bezierCurveTo(-w*0.22,hh*0.6,-w*0.12,hh*0.85,-w*0.08,hh*1.6); ctx.lineTo(w*0.62,hh*1.6); ctx.bezierCurveTo(w*0.58,hh*0.9,w*0.6,hh*0.55,w*0.55,hh*0.22); ctx.closePath();
  let g=ctx.createLinearGradient(-w*0.3,0,w*0.62,0); g.addColorStop(0,shade(skin,-0.25)); g.addColorStop(0.35,skin); g.addColorStop(0.7,shade(skin,0.1)); g.addColorStop(1,shade(skin,-0.3)); ctx.fillStyle=g; ctx.fill();
  ctx.clip(); ctx.fillStyle=sleeve; ctx.fillRect(-w,hh*0.74,w*2.5,hh); const sg=ctx.createLinearGradient(-w*0.3,0,w*0.62,0); sg.addColorStop(0,'rgba(0,0,0,.28)'); sg.addColorStop(0.45,'rgba(255,255,255,.10)'); sg.addColorStop(1,'rgba(0,0,0,.32)'); ctx.fillStyle=sg; ctx.fillRect(-w,hh*0.74,w*2.5,hh);
  ctx.fillStyle=shade(sleeve,0.18); ctx.fillRect(-w,hh*0.74,w*2.5,hh*0.035); ctx.restore();
  // palm (behind phone)
  ctx.save(); ctx.beginPath(); ctx.ellipse(w*0.07,hh*0.24,w*0.63,hh*0.25,-0.06,0,Math.PI*2); g=ctx.createRadialGradient(w*0.05,hh*0.22,w*0.1,w*0.07,hh*0.24,w*0.66); g.addColorStop(0,shade(skin,0.08)); g.addColorStop(1,shade(skin,-0.22)); ctx.fillStyle=g; ctx.fill(); ctx.restore();
  // phone
  ctx.save(); ctx.shadowColor='rgba(0,0,0,.38)'; ctx.shadowBlur=56; ctx.shadowOffsetY=26; rr(ctx,-w/2,-hh/2,w,hh,r); ctx.fillStyle=th.bezel||'#111'; ctx.fill(); ctx.restore();
  ctx.fillStyle=shade(th.bezel||'#222',0.12); rr(ctx,-w/2-5,-hh*0.30,7,hh*0.07,3); ctx.fill(); rr(ctx,-w/2-5,-hh*0.20,7,hh*0.07,3); ctx.fill(); rr(ctx,w/2-2,-hh*0.24,7,hh*0.1,3); ctx.fill();
  const sx=-w/2+bez, sy=-hh/2+bez, sw=w-2*bez, sh=hh-2*bez, sr=Math.max(r-bez*0.7,18);
  ctx.save(); rr(ctx,sx,sy,sw,sh,sr); ctx.clip(); if(o.drawScreen) o.drawScreen(sx,sy,sw,sh); ctx.restore();
  ctx.fillStyle='#000'; rr(ctx,-w*0.13,sy+16,w*0.26,Math.round(w*0.062),Math.round(w*0.031)); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.16)'; ctx.lineWidth=3; rr(ctx,-w/2+1.5,-hh/2+1.5,w-3,hh-3,r); ctx.stroke();
  // fingers wrapping the right edge (front), thumb on the left edge
  const F=[{y:0.02,in:0.06,r:0.062},{y:0.115,in:0.075,r:0.066},{y:0.21,in:0.07,r:0.064},{y:0.3,in:0.05,r:0.056}];
  F.slice().reverse().forEach(f=>{ const y=hh*f.y; finger(ctx,w*0.64,y+hh*0.03,w*0.5-w*f.in,y,w*f.r,skin,false); });
  finger(ctx,-w*0.56,hh*0.43,-w*0.42,hh*0.17,w*0.078,skin,true);
  ctx.restore();
  return {sx,sy,sw,sh};
}
function toCanvas(xf,lx,ly){ const c=Math.cos(xf.rot||0), s=Math.sin(xf.rot||0), k=xf.scale||1; return {x:xf.cx+(lx*c-ly*s)*k, y:xf.cy+(lx*s+ly*c)*k}; }
function fromCanvas(xf,X,Y){ const c=Math.cos(xf.rot||0), s=Math.sin(xf.rot||0), k=xf.scale||1; const dx=(X-xf.cx)/k, dy=(Y-xf.cy)/k; return {x:dx*c+dy*s, y:-dx*s+dy*c}; }
function camApply(ctx,cam){ if(!cam) return; const tx=cam.C.x+(cam.Z.x-cam.C.x)*(1-cam.q), ty=cam.C.y+(cam.Z.y-cam.C.y)*(1-cam.q); ctx.translate(tx,ty); ctx.scale(cam.k,cam.k); ctx.translate(-cam.Z.x,-cam.Z.y); }
function camInv(cam,X,Y){ if(!cam) return {x:X,y:Y}; const tx=cam.C.x+(cam.Z.x-cam.C.x)*(1-cam.q), ty=cam.C.y+(cam.Z.y-cam.C.y)*(1-cam.q); return {x:cam.Z.x+(X-tx)/cam.k, y:cam.Z.y+(Y-ty)/cam.k}; }

// Classic-mode frame 'hand' (called from Reel drawMedia)
function drawHandFrame(ctx,th,media,g,p,alpha,yOff,opt){
  if(alpha<=0) return null; const c=FX._cfg||{}; const t=opt&&opt.t!==undefined?opt.t:0;
  ctx.save(); ctx.globalAlpha*=alpha;
  const xf={cx:g.x+g.w/2+Math.sin(t*0.7)*7, cy:g.y+g.h/2+(yOff||0)+Math.sin(t*1.1)*6, rot:0.028*Math.sin(t*0.9+0.4), scale:1};
  let rect=null;
  drawHandPhone(ctx,th,{cx:xf.cx,cy:xf.cy,w:g.w,h:g.h,rot:xf.rot,skin:skinOf(c.skin),drawScreen:(sx,sy,sw,sh)=>{ h.drawMediaIntoRect(ctx,th,media,sx,sy,sw,sh,p,'scroll',false); rect={sx,sy,sw,sh}; }});
  ctx.restore();
  if(!rect) return null; const a=toCanvas(xf,rect.sx,rect.sy); return {sx:a.x,sy:a.y,sw:rect.sw,sh:rect.sh};
}

/* =====================================================================
   3) ضغطات الإصبع  ·  4) كتابة آلية
   ===================================================================== */
function drawFingerTip(ctx,x,y,press,skin,size){
  ctx.save(); ctx.translate(x,y); const k=(size||1)*(1-0.1*press); ctx.scale(k,k); ctx.rotate(-0.5); // finger comes from bottom-right
  const r=38, L=900, rb=r*1.45;
  const path=()=>{ ctx.beginPath(); ctx.arc(0,12,r,Math.PI,0); ctx.lineTo(rb,L); ctx.lineTo(-rb,L); ctx.closePath(); };
  ctx.save(); ctx.translate(16,26+12*(1-press)); ctx.globalAlpha*=0.22; ctx.fillStyle='#000'; path(); ctx.fill(); ctx.restore();
  path(); const g=ctx.createLinearGradient(-rb,0,rb,0); g.addColorStop(0,shade(skin,-0.22)); g.addColorStop(0.4,shade(skin,0.12)); g.addColorStop(0.7,skin); g.addColorStop(1,shade(skin,-0.28)); ctx.fillStyle=g; ctx.fill();
  ctx.save(); path(); ctx.clip(); ctx.strokeStyle=rgba(shade(skin,-0.4),0.35); ctx.lineWidth=3;
  [150,175,330,350].forEach(yy=>{ const wd=r+(rb-r)*yy/L; ctx.beginPath(); ctx.moveTo(-wd*0.55,yy); ctx.quadraticCurveTo(0,yy-10,wd*0.55,yy); ctx.stroke(); }); ctx.restore();
  ctx.beginPath(); ctx.ellipse(0,26,r*0.6,r*0.78,0,0,Math.PI*2); ctx.fillStyle='rgba(255,236,230,.6)'; ctx.fill(); ctx.strokeStyle=rgba(shade(skin,-0.35),0.45); ctx.lineWidth=2; ctx.stroke();
  ctx.restore();
}
function tapState(taps,lt){
  if(!taps.length) return null; const first=taps[0], last=taps[taps.length-1];
  if(lt<first.t-0.7||lt>last.t+0.9) return null;
  const off={x:1.15,y:1.2};
  let pos, press=0;
  if(lt<first.t){ const k=easeIO(clamp((lt-(first.t-0.7))/0.6,0,1)); pos={x:off.x+(first.x-off.x)*k,y:off.y+(first.y-off.y)*k}; }
  else if(lt>=last.t){ const k=easeIO(clamp((lt-(last.t+0.35))/0.5,0,1)); pos={x:last.x+(off.x-last.x)*k,y:last.y+(off.y-last.y)*k}; }
  else { let i=0; while(i<taps.length-1&&taps[i+1].t<=lt) i++; const a=taps[i], b=taps[i+1]; const mv0=a.t+0.22, mv1=Math.max(mv0+0.05,b.t-0.08); const k=easeIO(clamp((lt-mv0)/(mv1-mv0),0,1)); pos={x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k}; }
  taps.forEach(tp=>{ const d=lt-tp.t; if(d>-0.08&&d<0.22) press=Math.max(press,Math.sin(Math.PI*clamp((d+0.08)/0.3,0,1))); });
  return {pos,press};
}
function drawTaps(ctx,c,th,xf,rect,lt){
  const taps=(c.taps||[]).filter(t=>t&&isFinite(t.t)).slice().sort((a,b)=>a.t-b.t); if(!taps.length) return;
  const P=(u,v)=>toCanvas(xf,rect.sx+u*rect.sw,rect.sy+v*rect.sh);
  taps.forEach(tp=>{ const d=lt-tp.t; if(d<0||d>0.65) return; const q=d/0.65; const p=P(tp.x,tp.y); const R0=rect.sw*0.03, R1=rect.sw*0.16;
    ctx.save(); ctx.globalAlpha*=(1-q); ctx.beginPath(); ctx.arc(p.x,p.y,R0+(R1-R0)*easeOut(q),0,Math.PI*2); ctx.fillStyle=rgba(th.accent,0.18); ctx.fill(); ctx.lineWidth=7*(1-q)+2; ctx.strokeStyle=th.accent; ctx.stroke();
    ctx.beginPath(); ctx.arc(p.x,p.y,(R0+(R1-R0)*easeOut(q))*0.55,0,Math.PI*2); ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=3; ctx.stroke(); ctx.restore(); });
  const s=tapState(taps,lt); if(!s) return; const p=P(s.pos.x,s.pos.y);
  if(c.tapStyle==='dot'){ ctx.save(); const rr0=rect.sw*0.055*(1-0.2*s.press); ctx.beginPath(); ctx.arc(p.x,p.y,rr0,0,Math.PI*2); ctx.fillStyle='rgba(255,255,255,.55)'; ctx.shadowColor='rgba(0,0,0,.35)'; ctx.shadowBlur=18; ctx.fill(); ctx.lineWidth=4; ctx.strokeStyle='rgba(0,0,0,.25)'; ctx.stroke(); ctx.restore(); }
  else drawFingerTip(ctx,p.x,p.y,s.press,skinOf(c.skin),rect.sw/520);
}

function wrapChars(ctx,text,maxW){ const words=String(text).split(/\s+/).filter(Boolean); const out=[]; let cur='';
  words.forEach(w=>{ const t=cur?cur+' '+w:w; if(cur&&ctx.measureText(t).width>maxW){out.push(cur);cur=w;} else cur=t; }); if(cur) out.push(cur); return out.length?out:['']; }
// Typewriter block. box: {x,y,w} centre-x/centre-y/width in current coords. lt = time since block start.
function drawTypewriter(ctx,th,tw,box,lt,onDark){
  const text=String(tw.text||'').trim(); if(!text||lt<-0.35) return; const kind=tw.kind||'search';
  const fs=Math.round(clamp(box.w*0.074,30,64)); const cps=clamp(+tw.cps||14,3,40);
  const appear=easeBack(clamp((lt+0.35)/0.35,0,1)); const typeStart=kind==='chat'?0.55:0.1; const G=graphemes(text);
  const nShow=Math.floor(clamp((lt-typeStart)*cps,0,G.length)); const done=nShow>=G.length;
  ctx.save(); ctx.font=`700 ${fs}px ${S.body}`; ctx.textBaseline='middle'; ctx.direction='rtl';
  ctx.translate(box.x,box.y); ctx.scale(0.85+0.15*appear,0.85+0.15*appear); ctx.globalAlpha*=clamp(appear,0,1);
  const blink=!done||Math.floor(lt*2.4)%2===0;
  const caret=(x,y)=>{ if(blink){ ctx.fillStyle=th.accent; ctx.fillRect(x-2,y-fs*0.58,4,fs*1.16); } };
  // reveal across pre-wrapped lines so nothing reflows while typing
  const reveal=(lines,maxLines)=>{ let left=nShow; return lines.slice(0,maxLines).map(l=>{ const g=graphemes(l); const k=Math.min(g.length,Math.max(0,left)); left-=g.length+1; return g.slice(0,k).join(''); }); };
  if(kind==='search'){
    const bw=box.w, bh=fs*2.1; ctx.save(); ctx.shadowColor='rgba(0,0,0,.18)'; ctx.shadowBlur=24; ctx.shadowOffsetY=8; rr(ctx,-bw/2,-bh/2,bw,bh,bh/2); ctx.fillStyle=onDark?'rgba(255,255,255,.14)':'#FFFFFF'; ctx.fill(); ctx.restore();
    ctx.lineWidth=3; ctx.strokeStyle=rgba(th.accent,.55); rr(ctx,-bw/2,-bh/2,bw,bh,bh/2); ctx.stroke();
    const ix=bw/2-bh*0.55; ctx.strokeStyle=onDark?'#fff':shade(th.text,0.2); ctx.lineWidth=fs*0.11; ctx.beginPath(); ctx.arc(ix,-fs*0.08,fs*0.34,0,Math.PI*2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(ix-fs*0.24,fs*0.17); ctx.lineTo(ix-fs*0.48,fs*0.42); ctx.stroke();
    const maxW=bw-bh*1.4; let s=G.slice(0,nShow).join(''); ctx.fillStyle=onDark?'#fff':th.text; ctx.textAlign='right';
    let tw2=ctx.measureText(s).width; if(tw2>maxW){ const gg=graphemes(s); let k=0; while(k<gg.length&&ctx.measureText(gg.slice(k).join('')).width>maxW) k++; s=gg.slice(k).join(''); tw2=ctx.measureText(s).width; }
    if(!nShow){ ctx.fillStyle=onDark?'rgba(255,255,255,.5)':rgba(th.text,.4); ctx.fillText('ابحثي…',bw/2-bh*1.05,fs*0.05); }
    else ctx.fillText(s,bw/2-bh*1.05,fs*0.05);
    caret(bw/2-bh*1.05-tw2-6,0);
  } else if(kind==='chat'){
    const maxW=box.w*0.8; const lines=wrapChars(ctx,text,maxW-fs*1.4).slice(0,5); const lw=Math.max(fs*3,...lines.map(l=>ctx.measureText(l).width))+fs*1.4; const lh=fs*1.45; const bh=lines.length*lh+fs*0.9;
    const x1=box.w/2, x0=x1-lw, y0=-bh/2; const bub=th.pillBg||th.accent, txc=th.pillText||'#fff';
    ctx.save(); ctx.shadowColor='rgba(0,0,0,.18)'; ctx.shadowBlur=20; ctx.shadowOffsetY=6; rr(ctx,x0,y0,lw,bh,fs*0.9); ctx.fillStyle=bub; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x1-fs*0.4,y0+bh-fs*0.5); ctx.quadraticCurveTo(x1+fs*0.2,y0+bh+fs*0.15,x1+fs*0.45,y0+bh+fs*0.05); ctx.quadraticCurveTo(x1-fs*0.1,y0+bh-fs*0.2,x1-fs*1.1,y0+bh-fs*0.2); ctx.fill(); ctx.restore();
    if(lt<typeStart){ for(let i=0;i<3;i++){ const b=Math.sin(lt*9-i*0.9)*fs*0.12; ctx.beginPath(); ctx.arc(x1-lw/2+(i-1)*fs*0.55,b,fs*0.17,0,Math.PI*2); ctx.fillStyle=rgba(txc,.85); ctx.fill(); } }
    else { const R2=reveal(lines,5); ctx.fillStyle=txc; ctx.textAlign='right'; let lastY=0,lastW=0; R2.forEach((s,i)=>{ const y=y0+fs*0.45+lh*i+lh/2; ctx.fillText(s,x1-fs*0.7,y); if(s||i===0){lastY=y;lastW=ctx.measureText(s).width;} }); if(!done) caret(x1-fs*0.7-lastW-6,lastY); }
  } else { // note
    const lines=wrapChars(ctx,text,box.w-fs*1.6).slice(0,6); const lh=fs*1.5; const bh=Math.max(4,lines.length+1)*lh+fs*0.6; const bw=box.w;
    ctx.rotate(-0.025); ctx.save(); ctx.shadowColor='rgba(0,0,0,.2)'; ctx.shadowBlur=22; ctx.shadowOffsetY=10; ctx.fillStyle='#FFF6D5'; rr(ctx,-bw/2,-bh/2,bw,bh,fs*0.4); ctx.fill(); ctx.restore();
    ctx.fillStyle=rgba(th.accent,.55); rr(ctx,-bw*0.12,-bh/2-fs*0.35,bw*0.24,fs*0.7,4); ctx.fill();
    ctx.strokeStyle='rgba(120,150,200,.28)'; ctx.lineWidth=2; for(let i=1;i<=Math.max(4,lines.length+1);i++){ const y=-bh/2+fs*0.3+lh*i; if(y>bh/2-6) break; ctx.beginPath(); ctx.moveTo(-bw/2+fs*0.5,y); ctx.lineTo(bw/2-fs*0.5,y); ctx.stroke(); }
    const R2=reveal(lines,6); ctx.fillStyle='#3B3340'; ctx.textAlign='right'; let lastY=0,lastW=0; R2.forEach((s,i)=>{ const y=-bh/2+fs*0.3+lh*(i+1)-lh*0.38; ctx.fillText(s,bw/2-fs*0.8,y); if(s||i===0){lastY=y;lastW=ctx.measureText(s).width;} }); caret(bw/2-fs*0.8-lastW-6,lastY);
  }
  ctx.restore();
}

/* =====================================================================
   5) بوكس الثيم — وصف → ثيم كامل (قاموس كلمات + hash ثابت)
   ===================================================================== */
const COLORS=[
 [/وردي|زهري|بمبي|بينك|pink|rose|blush/i,{h:338,s:.6}], [/فوشي|فوشيا|fuchsia|magenta/i,{h:318,s:.85}],
 [/أحمر|احمر|red|كرزي|عنابي|burgundy|maroon|خمري/i,{h:352,s:.68}], [/برتقالي|orange|مشمشي|peach|خوخي|coral|مرجاني/i,{h:20,s:.8}],
 [/أصفر|اصفر|yellow|ليموني|lemon|خردلي|mustard/i,{h:46,s:.82}], [/أخضر|اخضر|خضرا|خضراء|green|زيتي|olive|عشبي|نعناع|mint|زمردي|emerald/i,{h:145,s:.48}],
 [/تركواز|فيروزي|turquoise|teal|aqua/i,{h:176,s:.6}], [/أزرق|ازرق|زرقا|blue|سماوي|sky|لبني/i,{h:210,s:.65}],
 [/كحلي|navy|نيلي|indigo/i,{h:229,s:.55,dark:true}], [/بنفسجي|موف|purple|violet|ليلكي|lilac|لافندر|lavender/i,{h:272,s:.48}],
 [/بني|brown|كراميل|caramel|شوكولا|chocolate|موكا|mocha/i,{h:26,s:.42}], [/بيج|beige|nude|نود|كريمي|cream|عاجي|ivory/i,{h:34,s:.36,light:true}],
 [/رمادي|رصاصي|grey|gray|silver|فضي/i,{h:220,s:.08}], [/أسود|اسود|سودا|black/i,{dark:true,black:true}],
 [/أبيض|ابيض|بيضا|white/i,{light:true,white:true}], [/ذهبي|دهبي|gold|golden/i,{gold:true}], [/نيون|neon|فسفوري|سايبر|cyber/i,{neon:true,dark:true}]
];
const MOODS=[
 [/فخم|فخامة|luxury|luxe|راقي|elegant|ملكي|royal|classy/i,{lux:true,fonts:['Amiri','Reem Kufi'],patterns:['sparkles','stars']}],
 [/ناعم|نعومة|soft|pastel|باستيل|رقيق|cute|كيوت/i,{soft:true,light:true,fonts:['Tajawal','Almarai'],patterns:['sparkles','dots','hearts']}],
 [/رسمي|professional|business|corporate|شركة|مكتب|عملي/i,{formal:true,fonts:['Cairo','Almarai'],patterns:['grid','dots','none']}],
 [/مرح|fun|playful|ملون|colorful|حيوي|vibrant|شبابي|جريء|bold/i,{vivid:true,fonts:['Lalezar','Cairo'],patterns:['dots','hearts','sparkles']}],
 [/هادي|هادئ|calm|minimal|مينيمال|بسيط|simple|zen/i,{calm:true,fonts:['Almarai','Tajawal'],patterns:['none','dots','waves']}],
 [/ليل|ليلي|night|سهرة|dark|دارك|غامق/i,{dark:true,patterns:['stars']}], [/فاتح|light|منور|مضيء/i,{light:true}]
];
const OCC=[
 [/رمضان|ramadan|رمضاني|سحور|إفطار|افطار/i,{h:252,s:.45,dark:true,gold:true,patterns:['crescent'],fonts:['Reem Kufi','Amiri'],emoji:'🌙'}],
 [/عيد|eid/i,{gold:true,patterns:['sparkles','crescent'],fonts:['Reem Kufi','Lalezar'],emoji:'✨'}],
 [/بحر|sea|ocean|beach|شاطئ|شط|موج|بحري/i,{h:196,s:.6,patterns:['waves'],emoji:'🌊'}],
 [/طبيعة|nature|ورق|شجر|garden|حديقة|ربيع|spring|نبات/i,{h:132,s:.42,patterns:['leaves'],emoji:'🌿'}],
 [/شتوي|شتاء|شتا|winter|ثلج|snow|برد|كريسمس|christmas/i,{h:205,s:.42,patterns:['snow'],emoji:'❄️'}],
 [/صيف|صيفي|summer|شمس|sun/i,{h:38,s:.85,light:true,patterns:['sparkles','dots'],emoji:'☀️'}],
 [/خريف|autumn|fall/i,{h:24,s:.6,patterns:['leaves'],emoji:'🍂'}],
 [/حب|love|فالنتاين|valentine|قلوب|قلب|hearts|رومانسي/i,{h:348,s:.7,patterns:['hearts'],emoji:'💗'}],
 [/عرس|زفاف|wedding|عروس|خطوبة|خطبة/i,{h:38,s:.3,light:true,gold:true,patterns:['sparkles'],fonts:['Amiri'],emoji:'💍'}],
 [/تخرج|graduation/i,{h:228,s:.55,dark:true,gold:true,patterns:['stars'],emoji:'🎓'}],
 [/نجوم|نجمة|stars|فضاء|space|galaxy|مجرة/i,{h:250,s:.5,dark:true,patterns:['stars'],emoji:'🌌'}],
 [/قهوة|coffee|كافيه|cafe|كوفي/i,{h:26,s:.4,patterns:['dots'],emoji:'☕'}],
 [/مدرسة|دراسة|school|study|طلاب|جامعة/i,{h:215,s:.55,patterns:['grid','dots'],emoji:'📚'}]
];
const PATTERNS=['dots','stars','crescent','waves','sparkles','snow','leaves','hearts','grid'];
function hsl(hh,s,l){ hh=((hh%360)+360)%360; s=clamp(s,0,1); l=clamp(l,0,1); const k=n=>(n+hh/30)%12, a=s*Math.min(l,1-l); const f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));
  return '#'+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join(''); }
function genTheme(desc,seed,baseId){
  const d=String(desc||'').trim(); seed=seed|0; const r=rng(hashStr(d.toLowerCase())+seed*7919);
  const cols=[]; COLORS.forEach(([re,v])=>{ const m=d.match(re); if(m) cols.push(Object.assign({i:m.index},v)); }); cols.sort((a,b)=>a.i-b.i);
  const fl={}; let pats=[], fonts=[], emoji='', occH=null;
  const mix=v=>{ Object.keys(v).forEach(k=>{ if(k==='patterns') pats=pats.concat(v.patterns); else if(k==='fonts') fonts=fonts.concat(v.fonts); else if(k==='emoji') emoji=emoji||v.emoji; else if(k!=='h'&&k!=='s'&&k!=='i') fl[k]=fl[k]||v[k]; }); };
  OCC.forEach(([re,v])=>{ if(re.test(d)){ mix(v); if(occH==null&&v.h!=null) occH={h:v.h,s:v.s}; } });
  MOODS.forEach(([re,v])=>{ if(re.test(d)) mix(v); }); cols.forEach(v=>mix(v));
  const hued=cols.filter(c=>c.h!=null);
  let H0=hued.length?hued[0].h:(occH?occH.h:Math.floor(r()*360)); let s=hued.length?hued[0].s:(occH?occH.s:0.35+r()*0.4);
  H0+=(r()-0.5)*(seed?26:8);
  let HA=hued.length>1?hued[1].h:(seed?[H0,H0+28,H0-28,H0+160][Math.floor(r()*4)]:H0);
  let dark=!!(fl.black||fl.neon||fl.dark); if((fl.light||fl.white||fl.soft)&&!fl.black&&!fl.neon) dark=false;
  if(fl.lux&&!fl.light&&!fl.soft&&!fl.white&&!fl.dark&&!fl.black) dark=r()<0.65;
  if(!fl.black&&!fl.neon&&!fl.dark&&!fl.light&&!fl.white&&!fl.soft&&!fl.lux) dark=r()<0.3;
  if(fl.formal) s*=0.75; if(fl.calm) s*=0.6; if(fl.vivid) s=Math.max(s,0.78); if(fl.soft) s=Math.min(s,0.6);
  const gold=!!(fl.gold||(fl.lux&&r()<0.75)); let bg0,bg1,text,accent,pillBg,patternColor;
  if(dark){
    if(fl.black||fl.neon){ bg0=hsl(H0,0.25,0.1); bg1=hsl(H0,0.2,0.035); } else { bg0=hsl(H0,s*0.75,0.25); bg1=hsl(H0,s*0.8,0.1); }
    text=hsl(H0,0.25,0.97);
    if(fl.neon){ const nh=hued.length?(hued.length>1?hued[1].h:hued[0].h):[305,180,130,50,200][Math.floor(r()*5)]; accent=hsl(nh,1,0.6); patternColor=hsl(nh+(seed%2?40:-40),1,0.6); }
    else accent=gold?'#D4AF37':hsl(HA,clamp(s+0.25,0.55,0.92),0.66);
    pillBg=accent;
  } else {
    if(fl.white){ bg0='#FFFFFF'; bg1=hsl(H0,s*0.35,0.95); } else { bg0=hsl(H0,s*0.55,0.965); bg1=hsl(H0,s*0.65,0.88); }
    text=hsl(H0,Math.min(0.55,s*0.9+0.1),0.2);
    accent=gold?'#B98C25':hsl(HA,clamp(s+0.12,0.45,0.85),fl.soft?0.5:0.44);
    pillBg=gold?hsl(H0,clamp(s,0.35,0.7),0.34):accent;
  }
  const pick=(arr,fb)=>{ const a=[...new Set(arr)]; return a.length?a[seed%a.length]:fb[Math.floor(r()*fb.length)]; };
  let pattern=pick(pats,['dots','sparkles','waves','stars','none','dots']); if(fl.neon&&!pats.length) pattern=['grid','dots','stars'][seed%3];
  let title=pick(fonts,['Cairo','Tajawal','Almarai','Reem Kufi']); if(!R.FONTS[title]) title='Cairo';
  let body=R.FONTS[title].title||title==='Amiri'||title==='Reem Kufi'?(fl.lux?'Almarai':'Tajawal'):title; if(!R.FONTS[body]||R.FONTS[body].title) body='Tajawal';
  const bid=(baseId&&R.THEMES[baseId]&&!R.THEMES[baseId].custom)?baseId:'glow'; const base=R.THEMES[bid];
  const id='c_'+hashStr(d+'|'+seed+'|'+bid).toString(36);
  return Object.assign({},base,{
    id, custom:true, base:bid, desc:d, seed,
    label:(emoji||'🎨')+' '+(d.length>22?d.slice(0,21)+'…':d), short:d.length>16?d.slice(0,15)+'…':d, emoji:emoji||'🎨',
    bg:[bg0,bg1], text, accent, pillBg, pillText:lum(pillBg)>0.45?'#1A1625':'#FFFFFF', soft:rgba(accent,dark?.18:.15),
    bezel:dark?hsl(H0,0.3,0.05):hsl(H0,0.25,0.12), dark, glass:!!(dark&&gold&&fl.lux), gold:gold?'#D4AF37':undefined,
    confirmBg:rgba(accent,dark?.24:.22), confirmText:dark?'#FFFFFF':text, pattern, patternColor:patternColor||accent, font:{title,body}
  });
}
// custom theme persistence (in the same localStorage the app uses)
const TKEY='hs_custom_themes_v1';
function loadThemes(){ let L=[]; try{ L=JSON.parse(localStorage.getItem(TKEY)||'[]')||[]; }catch(e){} L.forEach(t=>{ if(t&&t.id&&t.bg) R.THEMES[t.id]=Object.assign({},R.THEMES[t.base]||R.THEMES.glow,t,{custom:true}); }); return L; }
function customThemes(){ return Object.keys(R.THEMES).filter(k=>R.THEMES[k].custom).map(k=>R.THEMES[k]); }
const KEEP=['id','custom','base','desc','seed','label','short','emoji','bg','text','accent','pillBg','pillText','soft','bezel','dark','glass','gold','confirmBg','confirmText','pattern','patternColor','font'];
function persistThemes(){ const own=customThemes().map(t=>{ const o={}; KEEP.forEach(k=>{ if(t[k]!==undefined) o[k]=t[k]; }); return o; });
  try{ localStorage.setItem(TKEY,JSON.stringify(own)); return true; }catch(e){ return false; } }
function saveTheme(th){ R.THEMES[th.id]=th; return persistThemes(); }
function deleteTheme(id){ if(R.THEMES[id]&&R.THEMES[id].custom) delete R.THEMES[id]; return persistThemes(); }
/* ---------- decorative background patterns ---------- */
function star(ctx,x,y,r,n){ ctx.beginPath(); for(let i=0;i<n*2;i++){ const a=i*Math.PI/n-Math.PI/2, rr2=i%2?r*0.45:r; ctx.lineTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2); } ctx.closePath(); }
function sparkle(ctx,x,y,r){ ctx.beginPath(); ctx.moveTo(x,y-r); ctx.quadraticCurveTo(x,y,x+r,y); ctx.quadraticCurveTo(x,y,x,y+r); ctx.quadraticCurveTo(x,y,x-r,y); ctx.quadraticCurveTo(x,y,x,y-r); ctx.closePath(); }
function heart(ctx,x,y,r){ ctx.beginPath(); ctx.moveTo(x,y+r*0.9); ctx.bezierCurveTo(x-r*1.6,y-r*0.2,x-r*0.6,y-r*1.3,x,y-r*0.45); ctx.bezierCurveTo(x+r*0.6,y-r*1.3,x+r*1.6,y-r*0.2,x,y+r*0.9); ctx.closePath(); }
function crescent(ctx,x,y,r){ ctx.save(); ctx.beginPath(); ctx.rect(x-r*2,y-r*2,r*4,r*4); ctx.arc(x+r*0.42,y-r*0.18,r*0.86,0,Math.PI*2,true); ctx.clip('evenodd'); ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); ctx.restore(); }
function drawPattern(ctx,th,t,mul){
  const p=th&&th.pattern; if(!p||p==='none') return; t=t||0; const col=th.patternColor||th.accent;
  ctx.save(); ctx.globalAlpha*=(th.dark?0.26:0.2)*(mul==null?1:mul); ctx.fillStyle=col; ctx.strokeStyle=col;
  if(p==='dots'){ const sp=96, off=(t*8)%sp; for(let y=-sp;y<H+sp;y+=sp){ const row=Math.round((y+sp)/sp); for(let x=(row%2)*sp/2;x<W+sp;x+=sp){ ctx.beginPath(); ctx.arc(x,y+off,6,0,Math.PI*2); ctx.fill(); } } }
  else if(p==='stars'){ for(let i=0;i<42;i++){ const x=rnd(i,1)*W, y=rnd(i,2)*H, r=7+rnd(i,3)*16; ctx.globalAlpha=(th.dark?0.3:0.22)*(mul==null?1:mul)*(0.45+0.55*Math.abs(Math.sin(t*1.6+i))); star(ctx,x,y,r,5); ctx.fill(); } }
  else if(p==='sparkles'){ for(let i=0;i<26;i++){ const x=rnd(i,4)*W, y=rnd(i,5)*H, r=(12+rnd(i,6)*26)*(0.6+0.4*Math.abs(Math.sin(t*1.3+i*1.7))); sparkle(ctx,x,y,r); ctx.fill(); } }
  else if(p==='crescent'){ ctx.globalAlpha*=1.6; crescent(ctx,W*0.78,H*0.17,130); for(let i=0;i<5;i++){ const x=W*(0.12+0.18*i), L=120+rnd(i,7)*260; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,L); ctx.stroke(); const sw=Math.sin(t*1.2+i)*6; rr(ctx,x-18+sw,L,36,52,10); ctx.fill(); } ctx.globalAlpha/=1.6;
    for(let i=0;i<30;i++){ const x=rnd(i,8)*W, y=H*0.3+rnd(i,9)*H*0.7; ctx.globalAlpha=(th.dark?0.28:0.2)*(0.4+0.6*Math.abs(Math.sin(t*1.5+i))); star(ctx,x,y,6+rnd(i,10)*10,5); ctx.fill(); } }
  else if(p==='waves'){ ctx.lineWidth=5; for(let k=0;k<7;k++){ const y0=H*0.5+k*140; ctx.beginPath(); for(let x=0;x<=W;x+=20){ const y=y0+Math.sin(x/140+t*1.1+k)*22; x?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.stroke(); } }
  else if(p==='snow'){ for(let i=0;i<70;i++){ const sp2=30+rnd(i,11)*60, x=(rnd(i,12)*W+Math.sin(t*0.8+i)*30), y=((rnd(i,13)*H+t*sp2)%(H+40))-20, r=4+rnd(i,14)*9; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); } }
  else if(p==='leaves'){ for(let i=0;i<16;i++){ const x=rnd(i,15)*W+Math.sin(t*0.6+i)*20, y=((rnd(i,16)*H+t*(14+rnd(i,17)*16))%(H+200))-100, s=36+rnd(i,18)*40; ctx.save(); ctx.translate(x,y); ctx.rotate(rnd(i,19)*6+Math.sin(t*0.7+i)*0.3); ctx.beginPath(); ctx.moveTo(0,-s); ctx.quadraticCurveTo(s*0.75,0,0,s); ctx.quadraticCurveTo(-s*0.75,0,0,-s); ctx.fill(); ctx.globalAlpha*=0.6; ctx.lineWidth=2; ctx.strokeStyle=th.dark?'#000':'#fff'; ctx.beginPath(); ctx.moveTo(0,-s*0.9); ctx.lineTo(0,s*0.9); ctx.stroke(); ctx.restore(); } }
  else if(p==='hearts'){ for(let i=0;i<18;i++){ const x=rnd(i,20)*W+Math.sin(t+i)*16, y=H+100-((rnd(i,21)*H+t*(30+rnd(i,22)*30))%(H+200)), r=16+rnd(i,23)*22; heart(ctx,x,y,r); ctx.fill(); } }
  else if(p==='grid'){ ctx.lineWidth=2; const sp=120, off=(t*14)%sp; for(let x=0;x<=W;x+=sp){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); } for(let y=-sp+off;y<=H;y+=sp){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); } }
  ctx.restore();
}
function drawThemePreview(canvas,th){
  const ctx=canvas.getContext('2d'); const k=canvas.width/W; ctx.save(); ctx.setTransform(k,0,0,k,0,0); h.drawBg(ctx,th,0);
  const f=th.font||{title:'Cairo',body:'Cairo'}; ctx.direction='rtl'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillStyle=th.text; ctx.font=`900 130px "${f.title}", Cairo, sans-serif`; ctx.fillText('روتينك',W/2,700); ctx.font=`700 70px "${f.body}", Cairo, sans-serif`; ctx.fillText('كل يوم خطوة',W/2,860);
  ctx.font=`900 78px "${f.title}", Cairo, sans-serif`; const s='بهدوء', w=ctx.measureText(s).width+90; rr(ctx,W/2-w/2,1000,w,130,50); ctx.fillStyle=th.pillBg||th.accent; ctx.fill(); ctx.fillStyle=th.pillText; ctx.fillText(s,W/2,1068);
  ctx.save(); ctx.shadowColor='rgba(0,0,0,.25)'; ctx.shadowBlur=40; rr(ctx,W/2-210,1250,420,560,60); ctx.fillStyle=th.bezel; ctx.fill(); ctx.restore(); rr(ctx,W/2-192,1268,384,524,46); ctx.fillStyle=th.dark?'rgba(255,255,255,.1)':'#fff'; ctx.fill();
  ctx.restore();
}

const FX={parseCaption,captionSig,captionPlan,speechSegments,drawCaptions,afterBody,CAP_META,level,startMic,playVoice,
  SKINS,skinOf,drawHandPhone,drawHandFrame,toCanvas,fromCanvas,camApply,camInv,drawTaps,drawTypewriter,graphemes,
  genTheme,loadThemes,saveTheme,deleteTheme,customThemes,drawPattern,drawThemePreview,_cfg:null,onSeeked:null};
window.ReelFX=FX;
loadThemes();
})();
