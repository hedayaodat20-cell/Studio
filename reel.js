/* صانع الريلز v5 — canvas renderer (1080x1920) + MediaRecorder */
(function(){
const W=1080,H=1920, SAFE_TOP=240, SAFE_BOTTOM=400;

const POSES=[
  {id:'auto',label:'تغيير تلقائي ✨'},
  {id:'point',label:'تأشير'}
];

const INTRO_SCENES=[
  {id:'none',label:'خلفية البراند',emoji:'🎨',url:null},
  {id:'coffee',label:'قهوة',emoji:'☕',url:'assets/scenes/scene-coffee.jpg'},
  {id:'skincare',label:'سكين كير',emoji:'🧴',url:'assets/scenes/scene-skincare.jpg'},
  {id:'journal',label:'تدوين',emoji:'✍️',url:'assets/scenes/scene-journal.jpg'},
  {id:'custom',label:'مشهدك',emoji:'➕',url:null}
];

const TOPDOWN_ASSET={
  url:'assets/scenes/scene-topdown-phone.jpg',
  // Exact measured rounded-rect phone screen inside 900x1600 overhead flat-lay (3px clean inner bezel inset)
  screen:{x:0.31889,y:0.31500,w:0.36000,h:0.41125,r:0.04222}
};

const MASCOTS={
  none:{id:'none',label:'بدون شخصية'},
  glowup:{
    id:'glowup',label:'Glow Up (وردي)',short:'وردي 🩷',
    full:'assets/characters/glowup.png',
    bust:'assets/characters/glowup-bust.png',
    endBust:'assets/characters/glowup-bust.png',
    bustCx:0.38, endBustCx:0.38,
    poses:{
      point:'assets/characters/glowup.png',
      front:'assets/characters/glowup-front.png',
      threequarter:'assets/characters/glowup-threequarter.png',
      side:'assets/characters/glowup-side.png'
    }
  },
  compass:{
    id:'compass',label:'البوصلة (كحلي)',short:'كحلي 🧭',
    full:'assets/characters/compass.png',
    bust:'assets/characters/compass-bust.png',
    endBust:'assets/characters/compass-bust.png',
    glanceBust:'assets/characters/compass-glance-bust.png',
    bustCx:0.37, endBustCx:0.37, glanceBustCx:0.62,
    poses:{
      point:'assets/characters/compass.png',
      front:'assets/characters/compass-front.png',
      threequarter:'assets/characters/compass-threequarter.png',
      side:'assets/characters/compass-side.png',
      threequarterR:'assets/characters/compass-threequarter-r.png'
    }
  },
  tools:{
    id:'tools',label:'المجتمع المحاسبي (برتقالي)',short:'برتقالي 🧡',
    full:'assets/characters/tools.png',
    bust:'assets/characters/tools-bust.png',
    endBust:'assets/characters/tools-bust.png',
    bustCx:0.36, endBustCx:0.36,
    poses:{
      point:'assets/characters/tools.png'
    }
  }
};

const THEMES={
 glow:{
   name:'Glow Up 365',label:'Glow Up 365 🩷',short:'Glow Up 365',emoji:'🩷',
   bg:['#FDF2F5','#F8D7E1'],text:'#5A2034',accent:'#9E385A',pillBg:'#7A2845',soft:'rgba(196,98,124,.18)',pillText:'#FFFFFF',bezel:'#2B1520',
   confirmBg:'rgba(158,56,90,.28)',confirmText:'#FFFFFF',
   tag:'كل يوم.. لحالك',scriptName:true,coverWhitePhone:true,
   coverName:'Glow Up',coverSub:'جلو أب 365',coverL1:'رفيقتك اليومية',coverL2:'لنسخة أحلى منكِ',
   mascot:'glowup',frameMode:'phone',textStyle:'pill',
   endInteractive:true,endPill:'Glow Up 365',endKeyword:'Glow',
   cta:'اكتبيلي كلمة [Glow] بالتعليقات',cta2:'وببعتلك الرابط عالسريع 🤍',
   endConfirm:'تم! الرابط بيوصلك عالخاص 🩷',endBio:'أو من الرابط بالبايو ✨',
   handle:'',credit:false,
   defaultHook:'مين بيذكّرك [تشربي مي] وتصلي بوقتك؟',
   defaultLines:'كل يوم بيمشي بسرعة\nGlow Up 365 بيبعتلك تنبيه لحاله\nلكل صلاة ولكل [كاسة مي]\nوإنتي بس تكملي يومك بهدوء'
 },
 compass:{
   name:'البوصلة',sub:'The Compass',label:'البوصلة 🧭',short:'البوصلة',emoji:'🧭',
   bg:['#1C2366','#0E123B'],text:'#FFFFFF',accent:'#D4AF37',pillBg:'#D4AF37',soft:'rgba(212,175,55,.18)',pillText:'#14194A',bezel:'#0A0D2E',dark:true,
   confirmBg:'rgba(212,175,55,.24)',confirmText:'#FFF8DC',
   tag:'أرقامك.. بوضوح',coverName:'البوصلة',coverSub:'The Compass',coverL1:'لأصحاب المشاريع الصغيرة',coverL2:'بيعاتك ومصاريفك وربحك.. بمكان واحد',
   mascot:'compass',frameMode:'phone',textStyle:'pill',
   endInteractive:true,endPill:'البوصلة · The Compass',endKeyword:'بوصلة',
   cta:'ابعتلنا كلمة [بوصلة] بالتعليقات',cta2:'وبنبعتلك الرابط فورًا ✨',
   endConfirm:'تم! الرابط بيوصلك عالخاص 🧭',endBio:'أو من الرابط بالبايو ✨',
   handle:'',credit:false,
   defaultHook:'بتبيعي كل يوم.. بس [وين] بتروح المصاري؟',
   defaultLines:'المبيعات شي والربح الصافي شي ثاني\nالبوصلة بتجمعلك [البيعات والمصاريف]\nوبتحسبلك صافي ربحك لحالها\nعشان تعرفي وين واقفة بالزبط'
 },
 tools:{
   name:'المجتمع المحاسبي المحترف',label:'المجتمع المحاسبي 🧡',short:'المجتمع المحاسبي',emoji:'🧡',
   bg:['#FCF9F5','#F4ECE1'],text:'#1D2757',accent:'#EA580C',pillBg:'#EA580C',gold:'#D4AF37',soft:'rgba(234,88,12,.13)',pillText:'#FFFFFF',bezel:'#151936',
   confirmBg:'rgba(29,39,87,.12)',confirmText:'#1D2757',
   tag:'لطلاب المحاسبة',coverName:'المجتمع المحاسبي',coverSub:'@pro.accounting.tools',coverL1:'لطلاب المحاسبة',coverL2:'افهموا المادة خطوة بخطوة',
   mascot:'tools',frameMode:'laptop',textStyle:'pill',
   endInteractive:false,endPill:'المجتمع المحاسبي المحترف',endKeyword:'',
   cta:'كل أدوات الفهم [بمكان واحد]',cta2:'الدورة المحاسبية · المعايير · النسب · المعلم الذكي',
   endConfirm:'',endBio:'الرابط بالبايو ✨',
   handle:'@pro.accounting.tools',credit:false,
   defaultHook:'بدل ما تتوهوا بين [الملفات] والقيود',
   defaultLines:'جمعنالكم كل أدوات المحاسبة بمكان واحد\nالدورة المحاسبية و[المعايير] خطوة بخطوة\nالنسب المالية والمعلم الذكي\nكل الأدوات جاهزة بالرابط بالبايو'
 },
 methaq:{
   name:'ميثاق الحفظ',label:'ميثاق الحفظ',short:'ميثاق الحفظ',emoji:'✨',
   bg:['#FBF5EA','#F1E2C4'],text:'#6B4A2B',accent:'#C9A24A',pillBg:'#8C6239',soft:'rgba(201,162,74,.18)',pillText:'#FFFFFF',bezel:'#3A2816',
   confirmBg:'rgba(140,98,57,.22)',confirmText:'#FFFFFF',
   tag:'وِردك.. كل يوم',coverName:'ميثاق الحفظ',coverSub:'',coverL1:'رفيقتك بحفظ القرآن',coverL2:'وِرد كل يوم ومراجعة بوقتها',
   mascot:'none',frameMode:'phone',textStyle:'pill',
   endInteractive:false,endPill:'ميثاق الحفظ',endKeyword:'ميثاق',
   cta:'اكتبيلي كلمة [ميثاق] بالتعليقات',cta2:'الرابط بالبايو ✨',
   endConfirm:'',endBio:'أو من الرابط بالبايو ✨',
   handle:'',credit:false,
   defaultHook:'كم يوم صار ما فتحتي [مصحفك]؟',
   defaultLines:'مش لأنك ما بدك..\nبس اليوم بيمشي بسرعة\nميثاق الحفظ بيرتّبلك [وِردك اليومي]\nومراجعة بوقتها كل يوم'
 },
 portal:{
   name:'بوابة التدقيق الإلكترونية',sub:'Electronic Audit Portal',label:'بوابة التدقيق',short:'بوابة التدقيق',emoji:'🏛️',
   bg:['#141B4D','#070A22'],text:'#FFFFFF',accent:'#D4AF37',pillBg:'#D4AF37',soft:'rgba(255,255,255,.08)',pillText:'#0B1030',bezel:'#05071A',glass:true,dark:true,
   confirmBg:'rgba(212,175,55,.22)',confirmText:'#FFF8DC',
   tag:'لمكاتب التدقيق',coverName:'بوابة التدقيق',coverSub:'Electronic Audit Portal',coverL1:'لمكاتب التدقيق',coverL2:'ملفات العملاء ومراحل العمل بمكان واحد',
   mascot:'none',frameMode:'laptop',textStyle:'pill',
   endInteractive:false,endPill:'بوابة التدقيق الإلكترونية',endKeyword:'',
   cta:'تواصلوا معنا لطلب [عرض تجريبي]',cta2:'ملفات العملاء ومراحل العمل بمكان واحد',
   endConfirm:'',endBio:'',
   handle:'',credit:false,
   defaultHook:'ملفات العملاء ومراحل [التدقيق] بمكان واحد',
   defaultLines:'تنظيم كامل لملفات كل عميل\nمتابعة واضحة لكل [مرحلة عمل]\nتقارير ومستندات مرتّبة وجاهزة\nتواصلوا معنا لطلب عرض تجريبي'
 }
};

const FONT='Cairo';
const FONTS={Cairo:{label:'Cairo',w:[200,1000]},Tajawal:{label:'Tajawal',w:[400,900]},Almarai:{label:'Almarai',w:[400,800]},
  Amiri:{label:'Amiri (أنيق)',w:[400,700]},'Reem Kufi':{label:'Reem Kufi (كوفي)',w:[400,700]},Lalezar:{label:'Lalezar (للعناوين)',w:[400,400],title:true}};
const fstack=f=>`"${FONTS[f]?f:'Cairo'}", Cairo, sans-serif`;
const S={title:fstack('Cairo'),body:fstack('Cairo'),hook:1,line:1,end:1,tf:'Cairo',bf:'Cairo'};
function applyText(cfg){const t=(cfg&&cfg.text)||{}; S.tf=FONTS[t.title]?t.title:'Cairo'; S.bf=FONTS[t.body]&&!FONTS[t.body].title?t.body:'Cairo';
  S.title=fstack(S.tf); S.body=fstack(S.bf); S.hook=+t.hook||1; S.line=+t.line||1; S.end=+t.end||1;}

const fontLoads={};
async function ensureFonts(cfg){
  await loadFont(); applyText(cfg); const fams=[...new Set([S.tf,S.bf])]; const jobs=[];
  fams.forEach(f=>{ if(f==='Cairo') return; [400,700,900].forEach(w=>{const k=f+w; if(!fontLoads[k]) fontLoads[k]=document.fonts.load(`${w} 80px "${f}"`,'عربي Ab1').catch(()=>[]); jobs.push(fontLoads[k]);}); });
  if(cfg&&(cfg.theme==='glow'||(THEMES[cfg.theme]||{}).scriptName)){ if(!fontLoads.pf) fontLoads.pf=document.fonts.load('italic 700 80px "Playfair Display"','Glow Up').catch(()=>[]); jobs.push(fontLoads.pf); }
  if(cfg&&cfg.mascot&&cfg.mascot!=='none'){ jobs.push(ensureMascot(cfg.mascot)); }
  if(cfg&&cfg.introScene&&cfg.introScene!=='none'&&cfg.introScene!=='custom'){
    const scObj=INTRO_SCENES.find(s=>s.id===cfg.introScene);
    if(scObj&&scObj.url) jobs.push(ensureSceneImg(scObj.url));
  }
  if(cfg&&cfg.frameMode==='topdown'){ jobs.push(ensureSceneImg(TOPDOWN_ASSET.url)); }
  await Promise.all(jobs);
}

/* ---------- mascot image cache (preloads all poses + portrait busts!) ---------- */
const mascotCache={};
function loadImgUrl(url){
  if(!url) return Promise.resolve({el:null,w:0,h:0,ok:false});
  return new Promise(res=>{
    const im=new Image();
    im.onload=()=>res({el:im,w:im.naturalWidth,h:im.naturalHeight,ok:true});
    im.onerror=()=>res({el:null,w:0,h:0,ok:false});
    im.src=url;
  });
}
const sceneCache={};
function ensureSceneImg(url){
  if(!url) return Promise.resolve(null);
  if(sceneCache[url]) return sceneCache[url].promise;
  const entry={img:null,promise:null};
  entry.promise=loadImgUrl(url).then(res=>{ entry.img=res.ok?res:null; return entry.img; });
  sceneCache[url]=entry;
  return entry.promise;
}
function getSceneImg(url){
  const e=sceneCache[url];
  return (e&&e.img&&e.img.ok)?e.img:null;
}
function getIntroSceneImg(cfg){
  if(!cfg) return null;
  if(cfg.aiClip&&cfg.aiClip.el) return null;
  const id=cfg.introScene||'none';
  if(id==='none') return null;
  if(id==='custom') return (cfg.introCustomImg&&cfg.introCustomImg.el)?cfg.introCustomImg:null;
  const scObj=INTRO_SCENES.find(s=>s.id===id);
  return scObj&&scObj.url ? getSceneImg(scObj.url) : null;
}
function hasMultiPoses(id){
  const m=MASCOTS[id];
  return !!(m && m.poses && Object.keys(m.poses).length>1);
}
function ensureMascot(id){
  const m=MASCOTS[id]; if(!m||!m.full) return Promise.resolve(null);
  if(mascotCache[id]) return mascotCache[id].promise;
  const entry={full:null,bust:null,endBust:null,glanceBust:null,poses:{},promise:null};
  const urls=new Set([m.full,m.bust,m.endBust,m.glanceBust,...Object.values(m.poses||{})].filter(Boolean));
  const urlList=[...urls];
  entry.promise=Promise.all(urlList.map(u=>loadImgUrl(u))).then(results=>{
    const byUrl={};
    urlList.forEach((u,i)=>{ if(results[i]&&results[i].ok) byUrl[u]=results[i]; });
    const tag=(img,cx)=>img?Object.assign({},img,{cx}):null;
    entry.full=byUrl[m.full]||null;
    entry.bust=tag(byUrl[m.bust]||null, m.bustCx||0.42);
    entry.endBust=tag(byUrl[m.endBust]||byUrl[m.bust]||null, m.endBustCx||m.bustCx||0.48);
    entry.glanceBust=tag(byUrl[m.glanceBust]||null, m.glanceBustCx||0.58);
    Object.entries(m.poses||{}).forEach(([k,u])=>{
      if(byUrl[u]) entry.poses[k]=byUrl[u];
    });
    return entry;
  });
  mascotCache[id]=entry;
  return entry.promise;
}
function getMascot(id,variant){
  const e=mascotCache[id]; if(!e) return null;
  if(variant==='endBust') return e.endBust||e.bust||e.full;
  if(variant==='glanceBust') return e.glanceBust||e.endBust||e.bust||e.full;
  if(variant==='bust') return e.bust||e.endBust||e.full;
  return e.full||e.bust;
}
function getMascotPose(id,poseKey){
  const e=mascotCache[id]; if(!e) return null;
  if(poseKey && e.poses && e.poses[poseKey]) return e.poses[poseKey];
  return (e.poses&&e.poses.point)||e.full||e.bust;
}
function resolvePoseKey(mascotId, charPose, phase, segIdx){
  const m=MASCOTS[mascotId];
  if(!m||!m.poses) return 'point';
  const avail=m.poses;
  if(!hasMultiPoses(mascotId)) return 'point';
  if(charPose && charPose!=='auto'){
    return avail[charPose] ? charPose : 'point';
  }
  if(phase==='hook') return avail.front ? 'front' : 'point';
  // Showcase body: smoothly alternate poses per script line/segment
  const cycle=avail.threequarterR
    ? ['point','threequarter','side','threequarterR']
    : ['point','threequarter','side'];
  const idx=Math.max(0, segIdx|0);
  const pick=cycle[idx % cycle.length];
  return avail[pick] ? pick : 'point';
}

/* ---------- colour utils ---------- */
function hexRGB(hex){let m=String(hex||'').replace('#','');if(m.length===3)m=m.split('').map(c=>c+c).join('');const n=parseInt(m,16);return isNaN(n)?[0,0,0]:[n>>16&255,n>>8&255,n&255];}
function rgba(hex,a){const [r,g,b]=hexRGB(hex);return `rgba(${r},${g},${b},${a})`;}
function lum(hex){const c=hexRGB(hex).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);});return .2126*c[0]+.7152*c[1]+.0722*c[2];}
function shade(hex,k){const c=hexRGB(hex).map(v=>Math.round(k>0?v+(255-v)*k:v*(1+k)));return '#'+c.map(v=>Math.max(0,Math.min(255,v)).toString(16).padStart(2,'0')).join('');}
function themeOf(cfg){
  const base=THEMES[cfg.theme]||THEMES.glow, o=cfg.colors||{}; if(!o.text&&!o.accent&&!o.bg0&&!o.bg1) return base;
  const th=Object.assign({},base); if(o.text) th.text=o.text;
  if(o.accent){th.accent=o.accent; th.pillBg=o.accent; th.soft=rgba(o.accent,base.dark?.18:.14); th.pillText=lum(o.accent)>0.45?'#1A1625':'#FFFFFF';}
  if(o.bg0||o.bg1){th.bg=[o.bg0||base.bg[0],o.bg1||base.bg[1]]; th.dark=(lum(th.bg[0])+lum(th.bg[1]))/2<0.3; if(!th.dark) th.glass=false;}
  return th;
}

let fontReady=null;
function loadFont(){
  if(fontReady) return fontReady;
  fontReady=(async()=>{
    try{ const ff=new FontFace(FONT,'url(fonts/Cairo.ttf)',{weight:'200 1000'}); await ff.load(); document.fonts.add(ff);}catch(e){console.warn('font',e)}
    try{ await document.fonts.load('800 80px '+FONT,'عربي'); await document.fonts.load('600 50px '+FONT,'عربي');}catch(e){}
  })();
  return fontReady;
}

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const easeOut=t=>1-Math.pow(1-t,3);
const easeOutBack=t=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);};
function rr(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
const AR_RE=/[\u0600-\u06FF]/;

/* ---------- tokenizer supporting BOTH [word] AND *word* ---------- */
function tokenize(s){
  const out=[];
  let acc=false, inBr=false, prev='';
  const parts=String(s||'').split(/(\*|\[|\])/);
  parts.forEach(p=>{
    if(p==='*'){acc=!acc;return;}
    if(p==='['){inBr=true;return;}
    if(p===']'){inBr=false;return;}
    if(!p) return;
    const isAcc=acc||inBr;
    const glueFirst=out.length>0 && !/\s$/.test(prev) && !/^\s/.test(p) && !inBr;
    prev=p;
    p.split(/\s+/).filter(Boolean).forEach((w,k)=>out.push({w,acc:isAcc,pill:inBr||acc,glue:k===0&&glueFirst}));
  });
  return out;
}
const joinT=toks=>toks.map((t,i)=>(i&&!t.glue?' ':'')+t.w).join('');

function wrap(ctx,text,maxW,pillExtra){
  const lines=[];
  const extra=pillExtra||0;
  String(text).split('\n').forEach(par=>{
    const toks=tokenize(par); let cur=[];
    toks.forEach(t=>{
      const cand=cur.concat([t]);
      const testW=measureTokensWidth(ctx,cand,extra);
      if(cur.length && !t.glue && testW>maxW){lines.push(cur);cur=[t];} else cur.push(t);
    });
    if(cur.length) lines.push(cur);
  });
  return lines;
}

function buildRuns(toks){
  const runs=[];
  toks.forEach(t=>{
    const l=runs[runs.length-1];
    if(l&&l.acc===t.acc) l.s+=(t.glue?'':' ')+t.w;
    else runs.push({s:t.w,acc:t.acc,glue:t.glue});
  });
  return runs;
}

function measureTokensWidth(ctx,toks,pillExtra){
  if(!toks.length) return 0;
  const runs=buildRuns(toks);
  const sp=ctx.measureText(' ').width;
  let total=0;
  runs.forEach((r,i)=>{
    if(i&&!r.glue) total+=sp;
    total+=ctx.measureText(r.s).width;
    if(r.acc&&pillExtra) total+=pillExtra;
  });
  return total;
}
function lineWidth(ctx,toks,pillExtra){return measureTokensWidth(ctx,toks,pillExtra||0);}

/* draw one visual line, right-to-left runs, centred at cx; optional solid pill behind accented runs */
function drawLine(ctx,toks,cx,y,col,acc,pillOpts){
  const runs=buildRuns(toks);
  const sp=ctx.measureText(' ').width;
  const asPill=!!(pillOpts&&pillOpts.pill);
  const fz=(pillOpts&&pillOpts.fontSize)||64;
  const padX=asPill?Math.round(fz*0.32):0;
  const padY=asPill?Math.round(fz*0.16):0;
  const extraPerPill=asPill?(padX*2 + Math.round(fz*0.12)):0;

  const ws=runs.map(r=>ctx.measureText(r.s).width + (r.acc&&asPill?extraPerPill:0));
  const gaps=runs.map((r,i)=>i&&!r.glue?sp:0);
  const total=ws.reduce((a,b)=>a+b,0)+gaps.reduce((a,b)=>a+b,0);
  let x=cx+total/2;
  ctx.textBaseline='middle';
  runs.forEach((r,i)=>{
    x-=gaps[i];
    const rw=ws[i];
    const rawW=ctx.measureText(r.s).width;
    const midX=x - rw/2;
    const isAr=AR_RE.test(r.s);
    if(r.acc && asPill){
      const boxW=rawW + padX*2;
      const boxH=Math.round(fz*1.28) + padY;
      const boxR=Math.round(Math.min(boxH*0.34, 30));
      ctx.save();
      ctx.shadowColor=rgba(pillOpts.pillBg||acc, 0.25);
      ctx.shadowBlur=16; ctx.shadowOffsetY=6;
      rr(ctx, midX - boxW/2, y - boxH/2, boxW, boxH, boxR);
      ctx.fillStyle=pillOpts.pillBg||acc;
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.direction=isAr?'rtl':'ltr';
      ctx.textAlign='center';
      ctx.fillStyle=pillOpts.pillText||'#FFFFFF';
      ctx.fillText(r.s, midX, y+2);
      ctx.restore();
    } else {
      ctx.save();
      ctx.direction=isAr?'rtl':'ltr';
      ctx.textAlign='center';
      ctx.fillStyle=r.acc?acc:col;
      ctx.fillText(r.s, midX, y);
      if(r.acc && pillOpts && pillOpts.underline){
        ctx.fillStyle=rgba(acc,0.35);
        rr(ctx, midX-rawW/2, y+fz*0.44, rawW, Math.max(6,Math.round(fz*0.1)), 4);
        ctx.fill();
      }
      ctx.restore();
    }
    x-=rw;
  });
}

function balance(ctx,text,maxW,ls,pillExtra){
  if(ls.length<2||String(text).includes('\n')) return ls;
  let lo=maxW*0.48,hi=maxW,best=ls;
  for(let k=0;k<12;k++){const mid=(lo+hi)/2; const t=wrap(ctx,text,mid,pillExtra);
    if(t.length===ls.length&&t.every(l=>lineWidth(ctx,l,pillExtra)<=maxW)){best=t;hi=mid;} else lo=mid;}
  return best;
}

function fitFont(ctx,text,maxW,maxLines,start,min,weight,maxH,fam,asPill){
  fam=fam||S.body; let size=Math.round(start);
  while(size>min){
    ctx.font=`${weight} ${size}px ${fam}`;
    const px=asPill?Math.round(size*0.78):0;
    const ls=wrap(ctx,text,maxW,px);
    if(ls.length<=maxLines && (!maxH||ls.length*size*1.44<=maxH) && ls.every(l=>lineWidth(ctx,l,px)<=maxW)){
      return {size,lines:balance(ctx,text,maxW,ls,px)};
    }
    size-=4;
  }
  ctx.font=`${weight} ${min}px ${fam}`;
  const px=asPill?Math.round(min*0.78):0;
  return {size:min,lines:wrap(ctx,text,maxW,px)};
}

/* ---------- media (preserves Nov 7 Safari/iPhone video-load patch!) ---------- */
function loadMedia(file){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(file);
    const isVid=(file.type||'').startsWith('video')||/\.(mov|mp4|m4v|3gp|webm|hevc)$/i.test(file.name||'');
    if(isVid){
      const v=document.createElement('video'); v.muted=true; v.defaultMuted=true; v.setAttribute('muted',''); v.playsInline=true; v.setAttribute('playsinline',''); v.setAttribute('webkit-playsinline',''); v.preload='auto'; v.loop=true;
      let box=document.getElementById('reel-media-box'); if(!box){box=document.createElement('div');box.id='reel-media-box';box.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px;overflow:hidden;opacity:.01;pointer-events:none;z-index:-1';document.body.appendChild(box);} v.style.width='2px'; box.appendChild(v);
      let done=false; const ok=()=>{ if(done||!v.videoWidth) return; done=true; try{v.pause();}catch(e){} res({kind:'video',el:v,w:v.videoWidth,h:v.videoHeight,dur:isFinite(v.duration)&&v.duration>0?v.duration:5,url,name:file.name}); };
      v.onloadeddata=ok; v.onloadedmetadata=()=>{ ok(); try{ if(v.currentTime===0) v.currentTime=0.01; }catch(e){} }; v.oncanplay=ok; v.onseeked=ok;
      v.onerror=()=>{ if(!done){done=true; rej(new Error('video'));} };
      v.src=url; try{v.load();}catch(e){}
      const pp=v.play&&v.play(); if(pp&&pp.catch) pp.catch(()=>{});
      setTimeout(()=>{ if(!done){ if(v.videoWidth) ok(); else {done=true; rej(new Error('video'));} } },15000);
    } else { const im=new Image(); im.onload=()=>res({kind:'image',el:im,w:im.naturalWidth,h:im.naturalHeight,url,name:file.name}); im.onerror=()=>rej(new Error('image')); im.src=url; }
  });
}

/* ---------- blurred ambient backdrop cache for Laptop Fit mode ---------- */
const blurCache=new WeakMap();
function getAmbientBlur(media){
  if(!media||media.kind!=='image'||!media.el) return null;
  if(blurCache.has(media.el)) return blurCache.get(media.el);
  try{
    const c=document.createElement('canvas'); c.width=180; c.height=112;
    const x=c.getContext('2d');
    if('filter' in x) x.filter='blur(14px)';
    const sc=Math.max(c.width/media.w,c.height/media.h)*1.15;
    const dw=media.w*sc, dh=media.h*sc;
    x.drawImage(media.el,(c.width-dw)/2,(c.height-dh)/2,dw,dh);
    blurCache.set(media.el,c);
    return c;
  }catch(e){return null;}
}

/* ---------- voiceover (v9): timing plan, level envelope, mascot motion helpers ---------- */
const VOICE_MIN_ITEM=0.4, ENV_STEP=0.02;
function plainLen(x){ return String(x||'').replace(/[\[\]\*#@_]/g,'').replace(/\s+/g,' ').trim().length; }
function styleBodyText(cfg){
  const id=cfg.style;
  if(id==='notifs') return (cfg.notifs||[]).slice(0,6).map(n=>(n.t||'')+' '+(n.b||'')).join(' ');
  if(id==='zoom'){ const sp=(cfg.spots||[]).filter(p=>p&&p.cap).map(p=>p.cap); return (sp.length?sp:cfg.lines.slice(0,3)).join(' '); }
  if(id==='ba') return (cfg.baBefore||[]).concat(cfg.baAfter||[]).join(' ');
  if(id==='check') return (cfg.ckTitle||'')+' '+(cfg.ckItems||[]).join(' ');
  if(id==='counter') return (cfg.counters||[]).map(c=>(c.label||'')).join(' ');
  return (cfg.lines||[]).join(' ');
}
function hasVoice(cfg){ return !!(cfg && cfg.voice && cfg.voice.dur>0); }
// Items = [hook, ...lines] (classic) or [hook, body] (styled). Each gets a slice of the voice
// proportional to its character length, then the per-item start nudges are applied (clamped, ordered).
function voicePlan(cfg,offset){
  const styled=!!(window.ReelStyles&&cfg.style&&cfg.style!=='classic'&&window.ReelStyles[cfg.style]);
  const texts=styled?[cfg.hook,styleBodyText(cfg)]:[cfg.hook].concat(cfg.lines||[]);
  const kinds=styled?['hook','body']:['hook'].concat((cfg.lines||[]).map(()=>'line'));
  const D=cfg.voice.dur, n=texts.length;
  const w=texts.map(x=>Math.max(4,plainLen(x)));
  const sum=w.reduce((a,b)=>a+b,0);
  const starts=[]; let acc=0;
  for(let i=0;i<n;i++){ starts.push(D*acc/sum); acc+=w[i]; }
  const nud=cfg.voice.nudges||[];
  for(let i=1;i<n;i++) starts[i]+= (+nud[i]||0);
  starts[0]=0;
  const minI=Math.min(VOICE_MIN_ITEM, D/(n+1));
  for(let i=1;i<n;i++) starts[i]=Math.max(starts[i], starts[i-1]+minI);
  for(let i=n-1;i>=1;i--) starts[i]=Math.min(starts[i], D-minI*(n-i), (i<n-1?starts[i+1]-minI:Infinity));
  const ends=starts.map((v,i)=>i<n-1?starts[i+1]:D);
  return {offset:offset||0,dur:D,texts,kinds,starts:starts.map(v=>v+(offset||0)),ends:ends.map(v=>v+(offset||0)),base:texts.map((_, i)=>D*w.slice(0,i).reduce((a,b)=>a+b,0)/sum)};
}
// Find the lineSec that makes a styled mode's own body length match the voice slice (styles keep their internal pacing).
function fitStyleLineSec(ST,cfg,target){
  const c=Object.assign({},cfg); let lo=0.2, hi=30;
  for(let k=0;k<40;k++){ const mid=(lo+hi)/2; c.lineSec=mid; if(ST.dur(c)<target) lo=mid; else hi=mid; }
  return (lo+hi)/2;
}
// Envelope of the voice (smoothed RMS, 0..1), precomputed once from the AudioBuffer → deterministic by t.
function computeEnvelope(buf){
  const sr=buf.sampleRate, win=Math.max(1,Math.round(sr*ENV_STEP)), N=Math.ceil(buf.length/win);
  const chs=[]; for(let c=0;c<buf.numberOfChannels;c++) chs.push(buf.getChannelData(c));
  const raw=new Float32Array(N);
  for(let i=0;i<N;i++){ let s2=0; const a=i*win, b=Math.min(buf.length,a+win);
    for(let j=a;j<b;j++){ let v=0; for(let c=0;c<chs.length;c++) v+=chs[c][j]; v/=chs.length; s2+=v*v; }
    raw[i]=Math.sqrt(s2/Math.max(1,b-a)); }
  const sorted=Array.from(raw).sort((x,y)=>x-y); const ref=sorted[Math.floor(sorted.length*0.95)]||sorted[sorted.length-1]||1;
  const env=new Float32Array(N); let v=0;
  for(let i=0;i<N;i++){ const x=Math.min(1,raw[i]/(ref||1)); v+= (x>v?0.45:0.12)*(x-v); env[i]=v; }
  return env;
}
function envAt(env,tt){ if(!env||!env.length||tt<0) return 0; const f=tt/ENV_STEP, i=Math.floor(f); if(i>=env.length-1) return i>=env.length?0:env[env.length-1]; const k=f-i; return env[i]*(1-k)+env[i+1]*k; }
function voiceLevel(cfg,t){ return hasVoice(cfg)&&cfg.voice.env ? envAt(cfg.voice.env, t-(cfg._vOff||0)) : 0; }
const backSoft=x=>{x=clamp(x,0,1);const c1=1.15,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2);};
// Idle breathing (1→1.02 over ~3s) + tiny talk bob driven by the voice envelope. Pure function of t.
function mascotFx(cfg,t){
  const breath=1+0.01*(1-Math.cos(2*Math.PI*(t||0)/3));
  const lv=voiceLevel(cfg,t);
  return {scale:breath*(1+lv*0.012), dy:-lv*7};
}

/* ---------- timeline ---------- */
function buildTimeline(cfg){
  const hasAI=!!(cfg.aiClip && cfg.aiClip.el);
  const aiDur=hasAI?clamp(+(cfg.aiClipSec||cfg.aiClip.dur||4.5),1.5,10):0;
  const endDur=cfg.endInteractive && cfg.theme!=='tools' ? Math.max(cfg.endSec||4.2, 4.2) : (cfg.endSec||3.4);
  const ST=window.ReelStyles&&cfg.style&&cfg.style!=='classic'?window.ReelStyles[cfg.style]:null;
  const VP=hasVoice(cfg)?voicePlan(cfg,hasAI?aiDur:0):null;
  cfg._vOff=VP?VP.offset:0;
  if(ST){
    const segs=[]; let t=0;
    if(hasAI){ segs.push({type:'aiIntro',t0:0,t1:aiDur,media:cfg.aiClip}); t=aiDur; }
    if(ST.voiceLed){ // v10: the voice (or the caption estimate) IS the body; the hook is spoken inside it
      cfg._vOff=t; const bd2=ST.dur(cfg);
      segs.push({type:'hook',t0:t,t1:t}); segs.push({type:'body',t0:t,t1:t+bd2}); t+=bd2;
      segs.push({type:'end',t0:t,t1:t+endDur}); t+=endDur;
      return {style:ST,hasAI,segs,total:t,voice:hasVoice(cfg)?{offset:cfg._vOff,dur:cfg.voice.dur,texts:[],kinds:[],starts:[],ends:[],base:[],led:true}:null};
    }
    let hd=cfg.hookSec, bd;
    if(VP){ hd=VP.ends[0]-VP.starts[0]; bd=VP.ends[1]-VP.starts[1]; cfg.lineSec=fitStyleLineSec(ST,cfg,bd); }
    else bd=ST.dur(cfg);
    segs.push({type:'hook',t0:t,t1:t+hd}); t+=hd;
    segs.push({type:'body',t0:t,t1:t+bd}); t+=bd;
    segs.push({type:'end',t0:t,t1:t+endDur}); t+=endDur;
    return {style:ST,hasAI,segs,total:t,voice:VP};
  }
  const segs=[]; let t=0;
  if(hasAI){ segs.push({type:'aiIntro',t0:0,t1:aiDur,media:cfg.aiClip}); t=aiDur; }
  const hookDur=VP?(VP.ends[0]-VP.starts[0]):cfg.hookSec;
  segs.push({type:'hook',t0:t,t1:t+hookDur}); t+=hookDur;
  cfg.lines.forEach((ln,i)=>{const ld=VP?(VP.ends[i+1]-VP.starts[i+1]):cfg.lineSec; segs.push({type:'line',i,text:ln,t0:t,t1:t+ld,media:cfg.mediaFor(i)}); t+=ld;});
  segs.push({type:'end',t0:t,t1:t+endDur}); t+=endDur;
  let run=null; segs.forEach(s=>{ if(s.type!=='line'){run=null;return;}
    if(run&&run.media===s.media){run.t1=s.t1; s.run=run;} else {run={media:s.media,t0:s.t0,t1:s.t1}; s.run=run;} });
  return {hasAI,segs,total:t,voice:VP};
}

/* ---------- scene transitions ---------- */
function applyTransition(ctx,mode,inP,outP){
  const a=clamp(inP,0,1)*(1-clamp(outP,0,1));
  ctx.globalAlpha*=a;
  if(mode==='zoom'){
    const sc=(0.94 + 0.06*easeOut(clamp(inP,0,1)))*(1 + 0.04*ease(clamp(outP,0,1)));
    ctx.translate(W/2,H/2); ctx.scale(sc,sc); ctx.translate(-W/2,-H/2);
  } else if(mode==='slide'){
    const dx=(1-easeOut(clamp(inP,0,1)))*110 - ease(clamp(outP,0,1))*110;
    ctx.translate(dx,0);
  }
}

/* ---------- background & tag ---------- */
function drawBg(ctx,th,t){
  const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,th.bg[0]); g.addColorStop(1,th.bg[1]); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  const blobs=[[200,420,520],[900,1350,600],[540,1800,520]];
  blobs.forEach((b,i)=>{const dx=Math.sin(t*.25+i*2)*40, dy=Math.cos(t*.2+i)*30;
    const rg=ctx.createRadialGradient(b[0]+dx,b[1]+dy,0,b[0]+dx,b[1]+dy,b[2]); rg.addColorStop(0,th.soft); rg.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=rg; ctx.fillRect(0,0,W,H);});
  if(th.glass){ ctx.strokeStyle='rgba(212,175,55,.10)'; ctx.lineWidth=2; for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(W/2,H*0.42,260+i*120,0,Math.PI*2);ctx.stroke();} }
  if(th.pattern && window.ReelFX) window.ReelFX.drawPattern(ctx,th,t);
}

function drawTag(ctx,th,text,y,alpha){
  if(!text||alpha<=0) return;
  ctx.save(); ctx.globalAlpha=alpha; ctx.font=`700 38px ${S.body}`; ctx.direction='rtl';
  const w=Math.min(ctx.measureText(text).width+76, W-160);
  rr(ctx,W/2-w/2,y-34,w,68,34);
  ctx.save();
  ctx.shadowColor=th.dark?'rgba(0,0,0,.22)':'rgba(60,30,45,.08)';
  ctx.shadowBlur=18; ctx.shadowOffsetY=6;
  ctx.fillStyle=th.dark?'rgba(255,255,255,.11)':'rgba(255,255,255,.82)'; ctx.fill();
  ctx.restore();
  ctx.strokeStyle=rgba(th.accent,th.dark?.45:.25); ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle=th.accent; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(text,W/2,y+2); ctx.restore();
}

/* ---------- 4 Text Styles Block Renderer ---------- */
function drawTextBlock(ctx,th,text,opt){
  const tStyle=opt.textStyle||'classic';
  const asPill=(tStyle==='pill');
  ctx.save(); ctx.direction='rtl'; ctx.textBaseline='middle';
  const pad=opt.pad||84;
  const maxW=W-2*pad-(tStyle==='card'?64:0);
  const fam=opt.title?S.title:S.body; const sc=opt.scale||1;
  const f=fitFont(ctx,text,maxW,opt.maxLines,opt.size*sc,Math.round(opt.min*Math.min(sc,1)),opt.weight,opt.bottom-opt.top-(tStyle==='card'?48:0),fam,asPill);
  ctx.font=`${opt.weight} ${f.size}px ${fam}`;
  const lh=f.size*(asPill?1.52:1.40);
  const blockH=lh*f.lines.length;
  let y0=opt.anchor==='center'? (opt.top+opt.bottom)/2-blockH/2+lh/2 : opt.top+lh/2;
  if(y0+blockH-lh/2>opt.bottom) y0=opt.bottom-blockH+lh/2;
  if(y0-lh/2<opt.top) y0=opt.top+lh/2;

  const outFade=1-(opt.out||0);
  if(outFade<=0){ctx.restore(); return {y0,blockH,size:f.size};}

  // Floating Card style backdrop
  if(tStyle==='card'){
    const cardA=easeOut(clamp(opt.local/0.35,0,1))*outFade;
    if(cardA>0){
      const pxExtra=0;
      const longest=Math.max(...f.lines.map(ln=>lineWidth(ctx,ln,pxExtra)), 260);
      const cw=Math.min(W-110, longest+96);
      const ch=blockH+54;
      const cy=y0-lh/2-27;
      const dy=(1-cardA)*24;
      ctx.save();
      ctx.globalAlpha=cardA;
      ctx.shadowColor=th.dark?'rgba(0,0,0,.38)':'rgba(42,34,51,.13)';
      ctx.shadowBlur=38; ctx.shadowOffsetY=14;
      rr(ctx,W/2-cw/2,cy+dy,cw,ch,34);
      ctx.fillStyle=th.dark?'rgba(20,26,68,.84)':'rgba(255,255,255,.92)';
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.globalAlpha=cardA;
      ctx.strokeStyle=rgba(th.accent,th.dark?.45:.25);
      ctx.lineWidth=2.5;
      rr(ctx,W/2-cw/2,cy+dy,cw,ch,34);
      ctx.stroke();
      ctx.restore();
    }
  }

  if(tStyle==='word'){
    // Word-by-word progressive spring reveal
    let wIdx=0;
    const sp=ctx.measureText(' ').width;
    f.lines.forEach((ln,li)=>{
      const y=y0+li*lh;
      const ws=ln.map(tk=>ctx.measureText(tk.w).width);
      const gaps=ln.map((tk,k)=>k&&!tk.glue?sp:0);
      const total=ws.reduce((a,b)=>a+b,0)+gaps.reduce((a,b)=>a+b,0);
      let x=W/2+total/2;
      ln.forEach((tk,k)=>{
        x-=gaps[k];
        const ww=ws[k];
        const midX=x-ww/2;
        const p=clamp((opt.local - wIdx*0.12)/0.28,0,1);
        wIdx++;
        if(p>0){
          const scPop=0.78+0.22*easeOutBack(p);
          const a=easeOut(p)*outFade;
          const dy=(1-easeOut(p))*20;
          ctx.save();
          ctx.globalAlpha=a;
          ctx.translate(midX, y+dy);
          ctx.scale(scPop,scPop);
          const isAr=AR_RE.test(tk.w);
          ctx.direction=isAr?'rtl':'ltr';
          ctx.textAlign='center';
          if(tk.acc){
            const bw=ww+Math.round(f.size*0.44), bh=Math.round(f.size*1.26);
            rr(ctx,-bw/2,-bh/2,bw,bh,Math.round(bh*0.32));
            ctx.fillStyle=th.pillBg||th.accent; ctx.fill();
            ctx.fillStyle=th.pillText||'#FFFFFF';
          } else {
            ctx.fillStyle=th.text;
          }
          ctx.fillText(tk.w,0,2);
          ctx.restore();
        }
        x-=ww;
      });
    });
  } else {
    const pillOpts=asPill?{pill:true,fontSize:f.size,pillBg:th.pillBg||th.accent,pillText:th.pillText||'#FFFFFF'}:{pill:false,fontSize:f.size};
    f.lines.forEach((ln,i)=>{
      const a=easeOut(clamp((opt.local-i*0.13)/0.36,0,1))*outFade;
      if(a<=0) return;
      ctx.save();
      ctx.globalAlpha=a;
      const dy=(1-a)*24;
      if(opt.shadow){ctx.shadowColor=opt.shadow;ctx.shadowBlur=18;}
      drawLine(ctx,ln,W/2,y0+i*lh+dy,th.text,th.accent,pillOpts);
      ctx.restore();
    });
  }

  ctx.restore();
  return {y0,blockH,size:f.size};
}

/* ---------- interactive pointer cursor & click sparkle ---------- */
function drawPointerCursor(ctx,x,y,scale,accent,clickP){
  ctx.save();
  // Click ripple + sparkle bursts
  if(clickP>0 && clickP<1){
    const r=14+clickP*58;
    ctx.save();
    ctx.globalAlpha=(1-clickP)*0.7;
    ctx.strokeStyle=accent;
    ctx.lineWidth=5*(1-clickP*0.6);
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.stroke();
    // 5 tiny 4-point sparkles
    for(let k=0;k<5;k++){
      const ang=(k/5)*Math.PI*2 - 0.4;
      const dist=20+clickP*62;
      const sx=x+Math.cos(ang)*dist, sy=y+Math.sin(ang)*dist;
      const sr=(1-clickP)*11;
      ctx.fillStyle=k%2===0?accent:'#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(sx,sy-sr); ctx.lineTo(sx+sr*0.35,sy-sr*0.35);
      ctx.lineTo(sx+sr,sy); ctx.lineTo(sx+sr*0.35,sy+sr*0.35);
      ctx.lineTo(sx,sy+sr); ctx.lineTo(sx-sr*0.35,sy+sr*0.35);
      ctx.lineTo(sx-sr,sy); ctx.lineTo(sx-sr*0.35,sy-sr*0.35);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  ctx.translate(x,y);
  ctx.scale(scale,scale);
  ctx.shadowColor='rgba(0,0,0,.32)'; ctx.shadowBlur=16; ctx.shadowOffsetY=6;
  ctx.beginPath();
  ctx.moveTo(0,0);
  ctx.lineTo(0,52);
  ctx.lineTo(14,39);
  ctx.lineTo(24,57);
  ctx.lineTo(33,52);
  ctx.lineTo(23,34);
  ctx.lineTo(40,34);
  ctx.closePath();
  ctx.fillStyle='#1C1926';
  ctx.fill();
  ctx.lineWidth=4.5;
  ctx.lineJoin='round';
  ctx.strokeStyle='#FFFFFF';
  ctx.stroke();
  ctx.restore();
}

function drawShowcaseCursor(ctx,th,screenRect,local,dur){
  if(!screenRect) return;
  const {sx,sy,sw,sh}=screenRect;
  const pts=[
    {x:sx+sw*0.72,y:sy+sh*0.32},
    {x:sx+sw*0.42,y:sy+sh*0.58},
    {x:sx+sw*0.58,y:sy+sh*0.74}
  ];
  const p=clamp(local/Math.max(dur,1.5),0,1);
  let cx,cy,clickP=0,sc=1;
  if(p<0.38){
    const k=ease(p/0.38);
    cx=sx+sw*0.88 + (pts[0].x-(sx+sw*0.88))*k;
    cy=sy+sh*0.86 + (pts[0].y-(sy+sh*0.86))*k;
  } else if(p<0.54){
    cx=pts[0].x; cy=pts[0].y;
    clickP=(p-0.38)/0.16;
    sc=clickP<0.35?1-0.16*(clickP/0.35):0.84+0.16*((clickP-0.35)/0.65);
  } else if(p<0.82){
    const k=ease((p-0.54)/0.28);
    cx=pts[0].x+(pts[1].x-pts[0].x)*k;
    cy=pts[0].y+(pts[1].y-pts[0].y)*k;
  } else {
    cx=pts[1].x; cy=pts[1].y;
    clickP=(p-0.82)/0.18;
    sc=clickP<0.35?1-0.16*(clickP/0.35):0.84+0.16*((clickP-0.35)/0.65);
  }
  const fade=clamp(local/0.35,0,1)*clamp((dur-local)/0.25,0,1);
  if(fade<=0) return;
  ctx.save(); ctx.globalAlpha*=fade;
  drawPointerCursor(ctx,cx,cy,sc*0.95,th.accent,clickP);
  ctx.restore();
}

/* ---------- 3 Device / Showcase Frame Geometries & Drawing ---------- */
function frameGeom(mode,textPos){
  const m=mode||'phone';
  if(m==='topdown'){
    // Overhead phone screen approximate safe coordinates (for top text band layout)
    const sc=TOPDOWN_ASSET.screen;
    return {mode:'topdown',x:Math.round(sc.x*W),y:660,w:Math.round(sc.w*W*1.16),h:Math.round(sc.h*H*1.16),r:Math.round(sc.r*W*1.16),bez:0};
  }
  if(m==='laptop'){
    const w=940, h=598;
    const y=textPos==='bottom'?340:(textPos==='center'?620:760);
    return {mode:'laptop',x:(W-w)/2,y,w,h,r:28,bez:18};
  }
  if(m==='card'){
    const w=860, h=760;
    const y=textPos==='bottom'?310:(textPos==='center'?560:720);
    return {mode:'card',x:(W-w)/2,y,w,h,r:42,bez:14};
  }
  if(m==='hand'){ // v10: phone held by a drawn hand
    if(textPos==='bottom') return {mode:'hand',x:(W-380)/2,y:340,w:380,h:790,r:60,bez:14};
    const hh=textPos==='center'?900:980, ww=Math.round(hh*0.475);
    return {mode:'hand',x:(W-ww)/2,y:textPos==='center'?470:700,w:ww,h:hh,r:70,bez:16};
  }
  // phone
  const h=textPos==='bottom'?780:940;
  const w=Math.round(h*0.495);
  const y=textPos==='bottom'?300:(textPos==='center'?480:690);
  return {mode:'phone',x:(W-w)/2,y,w,h,r:72,bez:15};
}
function phoneGeom(frame){
  if(frame==='topdown') return frameGeom('topdown','top');
  if(frame===true||frame==='phone') return frameGeom('phone','top');
  if(frame==='laptop') return frameGeom('laptop','top');
  if(frame==='card'||frame===false) return frameGeom('card','top');
  return frameGeom('phone','top');
}

function drawMediaIntoRect(ctx,th,media,sx,sy,sw,sh,p,laptopFit,isLaptop){
  ctx.fillStyle=th.dark?'#0F1333':'#FFFFFF';
  ctx.fillRect(sx,sy,sw,sh);
  if(!media||!media.el){
    ctx.fillStyle=th.soft; ctx.fillRect(sx,sy,sw,sh);
    const phSz=Math.round(Math.min(34, sw*0.068));
    ctx.fillStyle=rgba(th.text,.45); ctx.font=`700 ${phSz}px ${S.body}`;
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.direction='rtl';
    ctx.fillText('ارفعي لقطة',sx+sw/2,sy+sh/2 - phSz*0.75);
    ctx.fillText('أو سكرين شوت هنا',sx+sw/2,sy+sh/2 + phSz*0.75);
    return;
  }
  const ar=media.w/Math.max(1,media.h);
  const isPortrait=ar<1.12;

  if(isLaptop && isPortrait){
    // SMART AUTOMATIC PHONE-SCREENSHOT ADAPTATION — ZERO STRETCHING!
    if(laptopFit==='fit'){
      // Ambient blurred fill + centered crisp phone screenshot
      const amb=getAmbientBlur(media);
      if(amb){
        ctx.drawImage(amb,sx,sy,sw,sh);
        ctx.fillStyle=th.dark?'rgba(10,14,42,.38)':'rgba(255,255,255,.35)';
        ctx.fillRect(sx,sy,sw,sh);
      } else {
        const bgG=ctx.createLinearGradient(sx,sy,sx+sw,sy+sh);
        bgG.addColorStop(0,th.bg[0]); bgG.addColorStop(1,th.bg[1]);
        ctx.fillStyle=bgG; ctx.fillRect(sx,sy,sw,sh);
      }
      const pad=22;
      const fh=sh-pad*2;
      const fw=Math.min(sw-pad*2, Math.round(fh*ar));
      const drawH=Math.round(fw/ar);
      const fx=sx+(sw-fw)/2, fy=sy+(sh-drawH)/2;
      ctx.save();
      ctx.shadowColor='rgba(0,0,0,.28)'; ctx.shadowBlur=32; ctx.shadowOffsetY=10;
      rr(ctx,fx,fy,fw,drawH,20); ctx.fillStyle='#fff'; ctx.fill();
      ctx.restore();
      ctx.save();
      rr(ctx,fx,fy,fw,drawH,20); ctx.clip();
      try{ctx.drawImage(media.el,fx,fy,fw,drawH);}catch(e){}
      ctx.restore();
      return;
    }
    // DEFAULT 'scroll': fit screenshot width cleanly inside laptop viewport & smoothly pan top->bottom!
    const sc=sw/media.w;
    const dh=media.h*sc;
    if(dh>sh+6){
      const off=(dh-sh)*p;
      try{ctx.drawImage(media.el,sx,sy-off,sw,dh);}catch(e){}
      // subtle scrollbar thumb on left side (RTL natural)
      const thumbH=Math.max(44, sh*(sh/dh));
      const thumbY=sy+12+(sh-24-thumbH)*p;
      ctx.fillStyle='rgba(0,0,0,.20)';
      rr(ctx,sx+10,thumbY,6,thumbH,3); ctx.fill();
    } else {
      try{ctx.drawImage(media.el,sx,sy+(sh-dh)/2,sw,dh);}catch(e){}
    }
    return;
  }

  // Landscape on laptop, OR Phone / Floating Card mode
  if(media.kind==='video'){
    const sc=Math.max(sw/media.w,sh/media.h);
    const vw=media.w*sc, vh=media.h*sc;
    try{ctx.drawImage(media.el,sx+(sw-vw)/2,sy+(sh-vh)/2,vw,vh);}catch(e){}
  } else {
    const scaleW=sw/media.w;
    const dh=media.h*scaleW;
    if(dh>sh+8){
      const off=(dh-sh)*p;
      try{ctx.drawImage(media.el,sx,sy-off,sw,dh);}catch(e){}
    } else {
      const sc=Math.max(sw/media.w,sh/media.h);
      const z=1+0.035*p;
      const vw=media.w*sc*z, vh=media.h*sc*z;
      try{ctx.drawImage(media.el,sx+(sw-vw)/2,sy+(sh-vh)/2,vw,vh);}catch(e){}
    }
  }
}

function drawTopdownShowcase(ctx,th,media,p,alpha,opt){
  if(alpha<=0) return null;
  opt=opt||{};
  const bg=getSceneImg(TOPDOWN_ASSET.url);
  const sc=TOPDOWN_ASSET.screen;
  // Subtle cinematic breathing zoom (1.14 -> 1.185) keeping both background & screen 100% pixel-locked!
  const breath=opt.bodyP!==undefined ? opt.bodyP : p;
  const zoom=1.14 + 0.045 * ease(clamp(breath,0,1));
  const pivX=W*0.5, pivY=H*0.36;
  const shiftY=54; // gently lowers held phone so top Arabic script band sits over clean sunlit desk

  ctx.save();
  ctx.globalAlpha*=alpha;

  // Apply unified world transform so flat-lay & screen rectangle never drift by even 0.1px
  ctx.save();
  ctx.translate(pivX, pivY + shiftY);
  ctx.scale(zoom, zoom);
  ctx.translate(-pivX, -pivY);

  if(bg&&bg.el){
    const cov=Math.max(W/bg.w, H/bg.h);
    const dw=bg.w*cov, dh=bg.h*cov;
    ctx.drawImage(bg.el, (W-dw)/2, (H-dh)/2, dw, dh);
  } else {
    drawBg(ctx,th,opt.t||0);
  }

  // Exact rounded-rect screen inside held phone bezel
  const sx=sc.x*W, sy=sc.y*H, sw=sc.w*W, sh=sc.h*H, sr=sc.r*W;
  ctx.save();
  rr(ctx,sx,sy,sw,sh,sr);
  ctx.clip();

  if(!media||!media.el){
    // Brand-tinted clean placeholder inside the held smartphone
    const pg=ctx.createLinearGradient(sx,sy,sx,sy+sh);
    pg.addColorStop(0,th.bg[0]); pg.addColorStop(1,th.bg[1]);
    ctx.fillStyle=pg; ctx.fillRect(sx,sy,sw,sh);
    const phSz=Math.round(sw*0.078);
    ctx.fillStyle=th.dark?'rgba(255,255,255,.85)':rgba(th.text,.72);
    ctx.font=`800 ${phSz}px ${S.body}`;
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.direction='rtl';
    ctx.fillText('ارفعي لقطة', sx+sw/2, sy+sh/2 - phSz*1.15);
    ctx.fillText('Glow Up أو البوصلة', sx+sw/2, sy+sh/2 + 4);
    ctx.fillStyle=th.accent;
    ctx.fillText('لتطلع هنا ✨', sx+sw/2, sy+sh/2 + phSz*1.25);
  } else {
    drawMediaIntoRect(ctx,th,media,sx,sy,sw,sh,p,'scroll',false);
  }

  // Subtle realistic glass reflection sheen + micro inner screen bezel edge
  const gl=ctx.createLinearGradient(sx,sy,sx+sw,sy+sh*0.75);
  gl.addColorStop(0,'rgba(255,255,255,.11)');
  gl.addColorStop(0.32,'rgba(255,255,255,.02)');
  gl.addColorStop(0.55,'rgba(255,255,255,0)');
  gl.addColorStop(1,'rgba(255,255,255,.05)');
  ctx.fillStyle=gl; ctx.fillRect(sx,sy,sw,sh);
  ctx.restore();

  // Crisp 1.5px dark inner glass edge to blend seamlessly into phone bezel
  ctx.strokeStyle='rgba(8,8,12,.55)'; ctx.lineWidth=2;
  rr(ctx,sx+0.5,sy+0.5,sw-1,sh-1,sr); ctx.stroke();

  ctx.restore(); // end unified zoom transform

  // Soft top readability scrim over the sunlit cream desk (adapts automatically to light vs dark brand theme!)
  const sg=ctx.createLinearGradient(0,0,0,700);
  if(th.dark){
    sg.addColorStop(0,'rgba(12,16,48,.78)');
    sg.addColorStop(0.58,'rgba(12,16,48,.48)');
    sg.addColorStop(1,'rgba(12,16,48,0)');
  } else {
    sg.addColorStop(0,'rgba(255,252,248,.62)');
    sg.addColorStop(0.55,'rgba(255,252,248,.28)');
    sg.addColorStop(1,'rgba(255,252,248,0)');
  }
  ctx.fillStyle=sg; ctx.fillRect(0,0,W,700);

  ctx.restore();

  // Return exact transformed screen bounds in 1080x1920 canvas coordinates for interactive cursor!
  const tx=(sx-pivX)*zoom + pivX;
  const ty=(sy-pivY)*zoom + pivY + shiftY;
  return {sx:tx, sy:ty, sw:sw*zoom, sh:sh*zoom};
}

function drawMedia(ctx,th,media,g,p,alpha,yOff,opt){
  if(alpha<=0) return null;
  opt=opt||{};
  if((g.mode||'phone')==='topdown'){
    return drawTopdownShowcase(ctx,th,media,p,alpha,opt);
  }
  if(g.mode==='hand' && window.ReelFX){ return window.ReelFX.drawHandFrame(ctx,th,media,g,p,alpha,yOff,opt); }
  ctx.save(); ctx.globalAlpha*=alpha;
  const mode=g.mode||'phone';
  const floatDy=(mode==='card'&&opt.t!==undefined)?Math.sin(opt.t*1.8)*7:0;
  const x=g.x, y=g.y+(yOff||0)+floatDy, w=g.w, h=g.h;

  if(mode==='laptop'){
    // Sleek dark-bezel MacBook-style silver laptop matching her reference poster!
    const baseW=w+84, baseH=26, baseX=(W-baseW)/2, baseY=y+h-2;
    // Grounded contact shadow under laptop base
    ctx.save();
    const sg=ctx.createRadialGradient(W/2,baseY+baseH+14,40,W/2,baseY+baseH+14,baseW*0.54);
    sg.addColorStop(0,'rgba(15,18,40,.28)'); sg.addColorStop(1,'rgba(15,18,40,0)');
    ctx.fillStyle=sg; ctx.fillRect(baseX-60,baseY,baseW+120,76);
    ctx.restore();

    // Lid outer body (rounded top corners, clean dark bezel)
    ctx.save();
    ctx.shadowColor='rgba(15,20,45,.22)'; ctx.shadowBlur=44; ctx.shadowOffsetY=18;
    ctx.beginPath();
    ctx.moveTo(x+g.r,y); ctx.arcTo(x+w,y,x+w,y+h,g.r);
    ctx.lineTo(x+w,y+h); ctx.lineTo(x,y+h); ctx.lineTo(x,y+g.r);
    ctx.arcTo(x,y,x+w,y,g.r); ctx.closePath();
    ctx.fillStyle='#10131A'; ctx.fill();
    ctx.restore();
    // Subtle metallic outer rim on lid
    ctx.strokeStyle='#C9CFD8'; ctx.lineWidth=3.5;
    ctx.beginPath();
    ctx.moveTo(x+g.r,y+1.5); ctx.arcTo(x+w-1.5,y+1.5,x+w-1.5,y+h,g.r);
    ctx.lineTo(x+w-1.5,y+h); ctx.lineTo(x+1.5,y+h); ctx.lineTo(x+1.5,y+g.r);
    ctx.arcTo(x+1.5,y+1.5,x+w-1.5,y+1.5,g.r); ctx.closePath();
    ctx.stroke();

    // Inner 16:10 viewport
    const sx=x+g.bez, sy=y+g.bez+6, sw=w-2*g.bez, sh=h-2*g.bez-12;
    ctx.save(); rr(ctx,sx,sy,sw,sh,12); ctx.clip();
    drawMediaIntoRect(ctx,th,media,sx,sy,sw,sh,p,opt.laptopFit||'scroll',true);
    ctx.restore();
    // Tiny webcam dot
    ctx.fillStyle='#2B303C'; ctx.beginPath(); ctx.arc(x+w/2,y+12,4,0,Math.PI*2); ctx.fill();

    // Metallic silver-gray laptop base
    const bg=ctx.createLinearGradient(baseX,baseY,baseX,baseY+baseH);
    bg.addColorStop(0,'#E5E8EE'); bg.addColorStop(0.45,'#C2C8D1'); bg.addColorStop(1,'#8C93A0');
    ctx.beginPath();
    ctx.moveTo(baseX,baseY); ctx.lineTo(baseX+baseW,baseY);
    ctx.lineTo(baseX+baseW-16,baseY+baseH);
    ctx.quadraticCurveTo(W/2,baseY+baseH+5,baseX+16,baseY+baseH);
    ctx.closePath();
    ctx.fillStyle=bg; ctx.fill();
    // Center thumb notch
    ctx.fillStyle='#9BA2AE';
    rr(ctx,W/2-62,baseY,124,10,5); ctx.fill();
    ctx.restore();
    return {sx,sy,sw,sh};
  }

  if(mode==='card'){
    // Bezel-free crisp rounded floating white/frosted card (@bysimsima style)
    ctx.save();
    ctx.shadowColor=th.dark?'rgba(0,0,0,.42)':'rgba(42,30,45,.18)';
    ctx.shadowBlur=64; ctx.shadowOffsetY=26;
    rr(ctx,x,y,w,h,g.r);
    ctx.fillStyle=th.dark?'rgba(255,255,255,.12)':'#FFFFFF';
    ctx.fill();
    ctx.restore();
    const sx=x+g.bez, sy=y+g.bez, sw=w-2*g.bez, sh=h-2*g.bez, sr=Math.max(g.r-g.bez*0.7,18);
    ctx.save(); rr(ctx,sx,sy,sw,sh,sr); ctx.clip();
    drawMediaIntoRect(ctx,th,media,sx,sy,sw,sh,p,'scroll',false);
    ctx.restore();
    ctx.strokeStyle=th.dark?'rgba(255,255,255,.22)':rgba(th.accent,.18);
    ctx.lineWidth=3; rr(ctx,x+1.5,y+1.5,w-3,h-3,g.r); ctx.stroke();
    ctx.restore();
    return {sx,sy,sw,sh};
  }

  // Phone mode
  ctx.save(); ctx.shadowColor='rgba(0,0,0,.28)'; ctx.shadowBlur=60; ctx.shadowOffsetY=30;
  rr(ctx,x,y,w,h,g.r); ctx.fillStyle=g.bez?th.bezel:'#fff'; ctx.fill(); ctx.restore();
  const sx=x+g.bez, sy=y+g.bez, sw=w-2*g.bez, sh=h-2*g.bez, sr=g.r-g.bez*0.7;
  ctx.save(); rr(ctx,sx,sy,sw,sh,Math.max(sr,20)); ctx.clip();
  drawMediaIntoRect(ctx,th,media,sx,sy,sw,sh,p,'scroll',false);
  ctx.restore();
  if(g.bez){
    ctx.fillStyle='#000'; rr(ctx,x+w/2-62,y+g.bez+16,124,34,17); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.14)'; ctx.lineWidth=3; rr(ctx,x+1.5,y+1.5,w-3,h-3,g.r); ctx.stroke();
  }
  ctx.restore();
  return {sx,sy,sw,sh};
}

function scrollP(t,run){ const d=run.t1-run.t0; const l=clamp((t-run.t0-0.35)/Math.max(d-0.8,0.5),0,1); return ease(l); }

/* ---------- Circular Portrait Medallion Helper ---------- */
function drawMedallion(ctx,th,bustImg,cx,cy,radius,t,alpha,fx){
  if(alpha<=0) return;
  const bob=Math.sin((t||0)*2.3)*6;
  if(fx){ radius=radius*(fx.scale||1)*(fx.pop==null?1:(0.9+0.1*fx.pop)); }
  const y=cy+bob+((fx&&fx.dy)||0);
  ctx.save(); ctx.globalAlpha*=alpha;
  // Soft brand glow behind medallion
  const rg=ctx.createRadialGradient(cx,y,radius*0.6,cx,y,radius*1.55);
  rg.addColorStop(0,rgba(th.accent,th.dark?.32:.22));
  rg.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(cx,y,radius*1.55,0,Math.PI*2); ctx.fill();

  // White circle backing + drop shadow
  ctx.save();
  ctx.shadowColor=th.dark?'rgba(0,0,0,.42)':rgba(th.accent,.24);
  ctx.shadowBlur=34; ctx.shadowOffsetY=12;
  ctx.fillStyle='#FFFFFF';
  ctx.beginPath(); ctx.arc(cx,y,radius,0,Math.PI*2); ctx.fill();
  ctx.restore();

  // Clipped mascot bust inside circle
  ctx.save();
  ctx.beginPath(); ctx.arc(cx,y,radius-6,0,Math.PI*2); ctx.clip();
  // Subtle light interior gradient
  const ig=ctx.createRadialGradient(cx,y-radius*0.2,10,cx,y,radius);
  ig.addColorStop(0,'#FFFFFF'); ig.addColorStop(1,th.dark?'#F1F3FA':th.bg[0]);
  ctx.fillStyle=ig; ctx.fillRect(cx-radius,y-radius,radius*2,radius*2);
  if(bustImg && bustImg.el){
    const cxFrac=(typeof bustImg.cx==='number')?bustImg.cx:0.44;
    const isPortrait=(cxFrac>=0.45);
    const sc=isPortrait
      ? Math.min((radius*2.02)/bustImg.w, (radius*2.85)/bustImg.h)
      : (radius*2.05)/Math.min(bustImg.w,bustImg.h);
    const dw=bustImg.w*sc, dh=bustImg.h*sc;
    const prevB=fx&&fx.prevBust, xf=fx&&typeof fx.xf==='number'?fx.xf:1;
    if(prevB && prevB.el && prevB!==bustImg && xf<1){
      // 250ms crossfade between portrait poses (no hard switch)
      const pcx=(typeof prevB.cx==='number')?prevB.cx:0.44, pPort=(pcx>=0.45);
      const psc=pPort?Math.min((radius*2.02)/prevB.w,(radius*2.85)/prevB.h):(radius*2.05)/Math.min(prevB.w,prevB.h);
      ctx.save(); ctx.globalAlpha*=(1-xf); ctx.drawImage(prevB.el, cx-prevB.w*psc*pcx, y-radius+12, prevB.w*psc, prevB.h*psc); ctx.restore();
      ctx.save(); ctx.globalAlpha*=xf; ctx.drawImage(bustImg.el, cx-dw*cxFrac, y-radius+12, dw, dh); ctx.restore();
    } else ctx.drawImage(bustImg.el, cx-dw*cxFrac, y-radius+12, dw, dh);
  } else {
    ctx.fillStyle=th.accent; ctx.beginPath(); ctx.arc(cx,y,radius*0.5,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=th.pillText; ctx.font=`900 ${Math.round(radius*0.55)}px ${FONT}`;
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('✓',cx,y+4);
  }
  ctx.restore();

  // Crisp outer rim
  ctx.strokeStyle=th.dark?rgba(th.accent,.65):rgba(th.accent,.28);
  ctx.lineWidth=6;
  ctx.beginPath(); ctx.arc(cx,y,radius,0,Math.PI*2); ctx.stroke();
  ctx.restore();
}

/* ---------- Soft Bottom-Feathered Upper-Body Cache (no harsh crop edges!) ---------- */
const softBustCache=new WeakMap();
const softUpperCache=new WeakMap();
function getSoftBust(bustImg){
  if(!bustImg||!bustImg.el) return null;
  if(softBustCache.has(bustImg.el)) return softBustCache.get(bustImg.el);
  try{
    const c=document.createElement('canvas'); c.width=bustImg.w; c.height=bustImg.h;
    const x=c.getContext('2d');
    x.drawImage(bustImg.el,0,0);
    x.globalCompositeOperation='destination-in';
    const g=x.createLinearGradient(0,bustImg.h*0.76,0,bustImg.h);
    g.addColorStop(0,'rgba(0,0,0,1)');
    g.addColorStop(0.75,'rgba(0,0,0,0.85)');
    g.addColorStop(1,'rgba(0,0,0,0)');
    x.fillStyle=g; x.fillRect(0,0,bustImg.w,bustImg.h);
    const wrapped={el:c,w:bustImg.w,h:bustImg.h};
    softBustCache.set(bustImg.el,wrapped);
    return wrapped;
  }catch(e){return bustImg;}
}
function getSoftUpperPose(mascotId, poseKey){
  if(poseKey==='point'){
    const b=getMascot(mascotId,'bust');
    if(b) return getSoftBust(b);
  }
  const full=getMascotPose(mascotId,poseKey);
  if(!full||!full.el) return getSoftBust(getMascot(mascotId,'bust'));
  if(softUpperCache.has(full.el)) return softUpperCache.get(full.el);
  try{
    // Upper 54% of full-body pose = crisp waist-up peek matching pointing bust proportions!
    const sh=Math.round(full.h*0.54);
    const c=document.createElement('canvas'); c.width=full.w; c.height=sh;
    const x=c.getContext('2d');
    x.drawImage(full.el,0,0,full.w,sh,0,0,full.w,sh);
    x.globalCompositeOperation='destination-in';
    const g=x.createLinearGradient(0,sh*0.74,0,sh);
    g.addColorStop(0,'rgba(0,0,0,1)');
    g.addColorStop(0.72,'rgba(0,0,0,0.84)');
    g.addColorStop(1,'rgba(0,0,0,0)');
    x.fillStyle=g; x.fillRect(0,0,full.w,sh);
    const wrapped={el:c,w:full.w,h:sh};
    softUpperCache.set(full.el,wrapped);
    return wrapped;
  }catch(e){return full;}
}
function drawCornerPose(ctx, mascotId, poseKey, anchorX, anchorY, dh, alpha, fx){
  if(alpha<=0.01) return;
  const img=getSoftUpperPose(mascotId, poseKey);
  if(!img||!img.el) return;
  const dw=Math.round(img.w*(dh/img.h));
  // Pointing & 3/4-right naturally face right -> flip horizontally so she faces/points INWARD from bottom-right!
  const flipX=(poseKey==='point' || poseKey==='threequarterR') ? -1 : 1;
  // Slightly wider pointing arm sits a touch further right so torso aligns with non-pointing poses
  const xNudge=(poseKey==='point') ? 10 : 34;
  ctx.save();
  ctx.globalAlpha*=alpha;
  ctx.translate(anchorX + xNudge, anchorY + ((fx&&fx.dy)||0));
  if(fx && fx.scale && fx.scale!==1){ ctx.translate(0, dh/2); ctx.scale(fx.scale, fx.scale); ctx.translate(0, -dh/2); }
  if(flipX<0) ctx.scale(-1, 1);
  ctx.shadowColor='rgba(0,0,0,.18)'; ctx.shadowBlur=24; ctx.shadowOffsetY=8;
  ctx.drawImage(img.el, -dw/2, -dh/2, dw, dh);
  ctx.restore();
}

/* ---------- Mascot Appearance Modes (Peek / Presenter / Medallion) + Multi-Pose Switching ---------- */
function drawMascotOverlay(ctx,th,cfg,phase,local,dur,t,segInfo){
  if(!cfg.mascot || cfg.mascot==='none') return;
  const mode=cfg.charMode||'peek';
  const charPose=cfg.charPose||'auto';
  const segIdx=(segInfo && typeof segInfo.segIdx==='number') ? segInfo.segIdx : 0;
  const segLocal=(segInfo && typeof segInfo.segLocal==='number') ? segInfo.segLocal : local;
  const poseKey=resolvePoseKey(cfg.mascot, charPose, phase, segIdx);
  const prevPoseKey=(phase==='body' && charPose==='auto' && segIdx>0)
    ? resolvePoseKey(cfg.mascot, charPose, phase, segIdx-1) : null;

  const poseFull=getMascotPose(cfg.mascot, poseKey);
  const endBust=getMascot(cfg.mascot,'endBust');
  const bustImg=getMascot(cfg.mascot,'bust');
  if(!poseFull && !bustImg && !endBust) return;

  const bob=Math.sin(t*2.5)*8;
  const fx=mascotFx(cfg,t);
  const XF=0.25; // pose crossfade (s)

  if(mode==='presenter'){
    if(phase==='hook'){
      const img=poseFull||bustImg;
      const inP=easeOut(clamp(local/0.45,0,1));
      const outP=clamp((local-(dur-0.35))/0.35,0,1);
      const a=inP*(1-outP);
      if(a<=0) return;
      const dh=720, dw=Math.round(img.w*(dh/img.h));
      const cx=W/2 + (poseKey==='point'?22:0);
      const mP=backSoft(clamp(local/0.55,0,1));
      const cy=H-SAFE_BOTTOM-dh*0.29 + (1-mP)*120 + outP*140 + bob;
      ctx.save(); ctx.globalAlpha*=a;
      const rg=ctx.createRadialGradient(W/2,cy,40,W/2,cy,370);
      rg.addColorStop(0,rgba(th.accent,th.dark?.28:.20)); rg.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(W/2,cy,370,0,Math.PI*2); ctx.fill();
      ctx.shadowColor='rgba(0,0,0,.18)'; ctx.shadowBlur=30; ctx.shadowOffsetY=14;
      ctx.translate(cx, cy+dh/2+fx.dy); ctx.scale(fx.scale, fx.scale);
      ctx.drawImage(img.el, -dw/2, -dh, dw, dh);
      ctx.restore();
    } else if(phase==='body' && (hasMultiPoses(cfg.mascot) || charPose!=='auto')){
      // Smoothly glides into bottom-right corner alternating poses across showcase lines!
      const inP=easeOut(clamp(local/0.45,0,1));
      const outP=clamp((local-(dur-0.3))/0.3,0,1);
      const baseA=inP*(1-outP);
      const mP=backSoft(clamp(local/0.55,0,1));
      const anchorX=W - 190 + (1-mP)*200;
      const anchorY=H - SAFE_BOTTOM - 155 + bob;
      const dh=440;
      if(prevPoseKey && prevPoseKey!==poseKey && segLocal<XF){
        const xf=clamp(segLocal/XF,0,1);
        drawCornerPose(ctx,cfg.mascot,prevPoseKey,anchorX+xf*12,anchorY,dh,baseA*(1-xf),fx);
        drawCornerPose(ctx,cfg.mascot,poseKey,anchorX+(1-xf)*12,anchorY,dh,baseA*xf,fx);
      } else {
        drawCornerPose(ctx,cfg.mascot,poseKey,anchorX,anchorY,dh,baseA,fx);
      }
    }
    return;
  }

  if(mode==='medallion'){
    const hookBust=endBust||bustImg;
    if(phase==='hook'){
      const inP=easeOut(clamp(local/0.45,0,1));
      const outP=clamp((local-(dur-0.3))/0.3,0,1);
      drawMedallion(ctx,th,hookBust,W/2,1260,150,t,inP*(1-outP),{scale:fx.scale,dy:fx.dy,pop:backSoft(clamp(local/0.55,0,1))});
    } else if(phase==='body'){
      const inP=easeOut(clamp(local/0.4,0,1));
      // Alternate warm smile & glance portrait on Compass if auto!
      const pickBust=i=>(charPose==='auto' && cfg.mascot==='compass' && (i%2===1))
        ? (getMascot(cfg.mascot,'glanceBust')||hookBust)
        : (resolvePoseKey(cfg.mascot, charPose, phase, i)==='point'?bustImg:hookBust);
      const bodyBust=pickBust(segIdx);
      const prevB=(segIdx>0 && segLocal<XF)?pickBust(segIdx-1):null;
      drawMedallion(ctx,th,bodyBust,160,SAFE_TOP+120,86,t,inP,{scale:fx.scale,dy:fx.dy,pop:backSoft(clamp(local/0.5,0,1)),prevBust:prevB,xf:clamp(segLocal/XF,0,1)});
    }
    return;
  }

  // 'peek' (إطلالة من الزاوية): glides smoothly from bottom-right with multi-pose auto-switching!
  if(phase==='body' || phase==='hook'){
    const inP=easeOut(clamp(local/0.48,0,1));
    const outP=(phase==='hook') ? clamp((local-(dur-0.25))/0.25,0,1) : clamp((local-(dur-0.3))/0.3,0,1);
    const baseA=inP*(1-outP);
    const dh=470;
    const mP=backSoft(clamp(local/0.58,0,1));
    const anchorX=W - 190 + (1-mP)*220;
    const anchorY=H - SAFE_BOTTOM - 160 + bob;
    if(phase==='body' && prevPoseKey && prevPoseKey!==poseKey && segLocal<XF){
      const xf=clamp(segLocal/XF,0,1);
      drawCornerPose(ctx,cfg.mascot,prevPoseKey,anchorX+xf*12,anchorY,dh,baseA*(1-xf),fx);
      drawCornerPose(ctx,cfg.mascot,poseKey,anchorX+(1-xf)*12,anchorY,dh,baseA*xf,fx);
    } else {
      drawCornerPose(ctx,cfg.mascot,poseKey,anchorX,anchorY,dh,baseA,fx);
    }
  }
}

/* ---------- Interactive End Card (matching reference screenshot!) ---------- */
function drawEnd(ctx,th,cfg,local,t){
  ctx.save(); ctx.direction='rtl'; ctx.textBaseline='middle'; ctx.textAlign='center';
  const a=k=>easeOut(clamp((local-k)/0.42,0,1));
  const E=S.end, T=S.title, B=S.body;
  const isTools=(cfg.theme==='tools');
  const showCommentBar=!!(cfg.endInteractive && !isTools && String(cfg.endKeyword||'').trim());
  const bustImg=(cfg.mascot && cfg.mascot!=='none') ? getMascot(cfg.mascot,'endBust') : null;

  // 1) Top frosted brand pill (y = 355)
  const pillLabel=String(cfg.endPill||cfg.endName||th.name||'').trim();
  const yPill=355;
  if(pillLabel){
    const pa=a(0);
    ctx.save(); ctx.globalAlpha=pa;
    const dy=(1-pa)*22;
    const fullLbl=(th.emoji?th.emoji+' ':'')+pillLabel;
    ctx.font=`800 38px ${B}`;
    const pw=Math.min(ctx.measureText(fullLbl).width+88, W-160);
    const ph=76;
    ctx.save();
    ctx.shadowColor=th.dark?'rgba(0,0,0,.28)':rgba(th.accent,.18);
    ctx.shadowBlur=26; ctx.shadowOffsetY=8;
    rr(ctx,W/2-pw/2,yPill-ph/2+dy,pw,ph,ph/2);
    ctx.fillStyle=th.dark?'rgba(255,255,255,.12)':'rgba(255,255,255,.92)';
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle=rgba(th.accent,th.dark?.42:.22); ctx.lineWidth=2;
    rr(ctx,W/2-pw/2,yPill-ph/2+dy,pw,ph,ph/2); ctx.stroke();
    ctx.fillStyle=th.dark?'#FFFFFF':th.text;
    ctx.fillText(fullLbl,W/2,yPill+2+dy);
    ctx.restore();
  }

  // 2) Circular white portrait medallion (y = 585, r = 148)
  const yMed=585, rMed=148;
  drawMedallion(ctx,th,bustImg,W/2,yMed,rMed,t||local,a(0.06));

  // 3) Bold Arabic CTA Headline with brand-colored pill keyword!
  let y=818;
  const ctaTxt=String(cfg.cta||th.cta||'').trim();
  if(ctaTxt){
    const ca=a(0.16);
    ctx.save(); ctx.globalAlpha=ca;
    const cf=fitFont(ctx,ctaTxt,W-120,2,Math.round(68*E),44,900,0,T,true);
    ctx.font=`900 ${cf.size}px ${T}`;
    const lh=cf.size*1.48;
    const pillOpts={pill:true,fontSize:cf.size,pillBg:th.pillBg||th.accent,pillText:th.pillText||'#FFFFFF'};
    cf.lines.forEach((ln,i)=>{
      drawLine(ctx,ln,W/2,y+i*lh+(1-ca)*20,th.text,th.accent,pillOpts);
    });
    y += cf.lines.length*lh + 10;
    ctx.restore();
  }

  // 4) Subline
  const subTxt=String(cfg.cta2||'').trim();
  if(subTxt){
    const sa=a(0.28);
    ctx.save(); ctx.globalAlpha=sa;
    const sf=fitFont(ctx,subTxt,W-140,2,Math.round(42*E),30,700,0,B,false);
    ctx.font=`700 ${sf.size}px ${B}`;
    const slh=sf.size*1.38;
    sf.lines.forEach((ln,i)=>{
      drawLine(ctx,ln,W/2,y+i*slh+(1-sa)*16,th.dark?rgba('#FFFFFF',.88):th.text,th.accent,{pill:false});
    });
    y += sf.lines.length*slh + 24;
    ctx.restore();
  } else {
    y += 20;
  }

  // 5A) Interactive Instagram-Style Comment Bar (Glow Up & Compass)
  if(showCommentBar){
    const kw=String(cfg.endKeyword||'').trim();
    const barW=810, barH=118, barX=(W-barW)/2, barY=Math.max(y+22, 1020);
    const ba=a(0.38);

    // Animation stages:
    // typing: 0.45..1.25s | cursor glide: 1.25..1.80s | click: 1.80..2.15s | confirmed: >=1.85s
    const typeP=clamp((local-0.45)/0.80,0,1);
    const nChars=Math.ceil(kw.length*typeP);
    const typed=kw.slice(0,nChars);
    const clicked=local>=1.85;
    const clickP=clamp((local-1.80)/0.38,0,1);

    ctx.save(); ctx.globalAlpha=ba;
    const dy=(1-ba)*26;
    // White pill container
    ctx.save();
    ctx.shadowColor=th.dark?'rgba(0,0,0,.38)':rgba(th.accent,.20);
    ctx.shadowBlur=32; ctx.shadowOffsetY=12;
    rr(ctx,barX,barY+dy,barW,barH,barH/2);
    ctx.fillStyle='#FFFFFF'; ctx.fill();
    ctx.restore();
    ctx.strokeStyle=rgba(th.accent,th.dark?.55:.28); ctx.lineWidth=3;
    rr(ctx,barX,barY+dy,barW,barH,barH/2); ctx.stroke();

    // Right side (RTL start): circular avatar icon + typed keyword
    const avX=barX+barW-62, avY=barY+barH/2+dy;
    const avG=ctx.createLinearGradient(avX-30,avY-30,avX+30,avY+30);
    avG.addColorStop(0,shade(th.accent,0.35)); avG.addColorStop(1,th.accent);
    ctx.fillStyle=avG; ctx.beginPath(); ctx.arc(avX,avY,32,0,Math.PI*2); ctx.fill();
    ctx.font=`700 30px ${B}`; ctx.fillStyle='#FFFFFF'; ctx.textAlign='center';
    ctx.fillText(th.emoji==='🧭'?'🧭':'🩷',avX,avY+2);

    // Typed keyword text
    const isArKw=AR_RE.test(kw);
    ctx.font=`800 44px ${B}`;
    ctx.fillStyle='#241B2B';
    ctx.direction=isArKw?'rtl':'ltr';
    ctx.textAlign='right';
    const kwX=avX-52;
    ctx.fillText(typed, kwX, avY+2);
    // Blinking caret while typing
    if(local>=0.45 && local<1.75 && Math.floor(local*5)%2===0){
      const tw=ctx.measureText(typed).width;
      ctx.fillStyle=th.accent;
      ctx.fillRect(kwX-tw-8, avY-22, 4, 44);
    }

    // Left side (RTL end): Send / Done pill button
    const btnW=184, btnH=82, btnX=barX+18, btnY=barY+(barH-btnH)/2+dy;
    const btnScale=(clicked&&local<2.1)?(0.92+0.08*easeOut((local-1.85)/0.25)):1;
    ctx.save();
    ctx.translate(btnX+btnW/2, btnY+btnH/2);
    ctx.scale(btnScale,btnScale);
    rr(ctx,-btnW/2,-btnH/2,btnW,btnH,btnH/2);
    ctx.fillStyle=clicked?shade(th.pillBg||th.accent,-0.16):(th.pillBg||th.accent);
    ctx.fill();
    ctx.direction='rtl'; ctx.textAlign='center';
    ctx.font=`800 36px ${B}`;
    ctx.fillStyle=th.pillText||'#FFFFFF';
    ctx.fillText(clicked?'تم ✓':'إرسال',0,2);
    ctx.restore();
    ctx.restore();

    // Pointer cursor gliding onto button & clicking!
    if(local>=1.15){
      const glideP=ease(clamp((local-1.20)/0.58,0,1));
      const startX=barX+barW*0.62, startY=barY+barH+110;
      const targetX=btnX+btnW*0.52, targetY=btnY+btnH*0.54;
      const cx=startX+(targetX-startX)*glideP;
      const cy=startY+(targetY-startY)*glideP;
      const cFade=clamp((local-1.15)/0.2,0,1);
      const cScale=clickP>0&&clickP<0.4?1-0.18*(clickP/0.4):1;
      ctx.save(); ctx.globalAlpha=cFade;
      drawPointerCursor(ctx,cx,cy,cScale*1.05,th.accent,clickP);
      ctx.restore();
    }

    // Confirmation pill sliding in below after click!
    const confTxt=String(cfg.endConfirm||th.endConfirm||'').trim();
    const confY=barY+barH+72;
    if(confTxt && local>=1.92){
      const cfA=easeOut(clamp((local-1.92)/0.38,0,1));
      ctx.save(); ctx.globalAlpha=cfA;
      ctx.font=`800 38px ${B}`;
      const cw=Math.min(ctx.measureText(confTxt).width+88, W-140);
      const ch=76;
      const cdy=(1-cfA)*26;
      rr(ctx,W/2-cw/2,confY-ch/2+cdy,cw,ch,ch/2);
      ctx.fillStyle=th.dark?'rgba(212,175,55,.26)':rgba(th.accent,.58);
      ctx.fill();
      ctx.fillStyle='#FFFFFF';
      ctx.fillText(confTxt,W/2,confY+2+cdy);
      ctx.restore();
    }

    // Bio line below
    const bioTxt=String(cfg.endBio||'').trim();
    if(bioTxt){
      const bioA=a(0.65);
      ctx.save(); ctx.globalAlpha=bioA*0.88;
      ctx.font=`700 36px ${B}`;
      ctx.fillStyle=th.dark?rgba('#FFFFFF',.82):th.text;
      ctx.fillText(bioTxt,W/2,confY+96);
      ctx.restore();
    }
  } else {
    // 5B) Clean Handle End Card (STRICT for Accounting Community @pro.accounting.tools — NO comment bar, NO personal name!)
    const hTxt=String(cfg.handle||th.handle||'').trim();
    let curY=Math.max(y+40, 1050);
    if(hTxt){
      const ha=a(0.40);
      ctx.save(); ctx.globalAlpha=ha;
      ctx.font=`800 46px ${B}`;
      const hw=Math.min(ctx.measureText(hTxt).width+110, W-140);
      const hh=92;
      const pulse=0.98+0.02*Math.sin(Math.max(local-0.8,0)*3.5);
      ctx.translate(W/2, curY+(1-ha)*24);
      ctx.scale(pulse,pulse);
      ctx.save();
      ctx.shadowColor=rgba(th.accent,.28); ctx.shadowBlur=28; ctx.shadowOffsetY=10;
      rr(ctx,-hw/2,-hh/2,hw,hh,hh/2);
      ctx.fillStyle=th.pillBg||th.accent; ctx.fill();
      ctx.restore();
      ctx.direction='ltr'; ctx.textAlign='center';
      ctx.fillStyle=th.pillText||'#FFFFFF';
      ctx.fillText(hTxt,0,3);
      ctx.restore();
      curY+=112;
    }
    const bioTxt=String(cfg.endBio||th.endBio||'').trim();
    if(bioTxt){
      const ba=a(0.55);
      ctx.save(); ctx.globalAlpha=ba;
      ctx.font=`800 42px ${B}`;
      ctx.fillStyle=th.text;
      ctx.fillText(bioTxt,W/2,curY);
      ctx.restore();
      curY+=72;
    }
    // Credit ONLY allowed if explicitly toggled ON AND NEVER on Accounting Community (tools)!
    if(cfg.credit && !isTools){
      ctx.save(); ctx.globalAlpha=a(0.75)*0.68;
      ctx.font=`500 30px ${FONT}`; ctx.fillStyle=th.text; ctx.direction='ltr'; ctx.textAlign='center';
      ctx.fillText('Designed & built by Hedaya Odat',W/2,H-SAFE_BOTTOM-40);
      ctx.restore();
    }
  }
  ctx.restore();
}

/* ---------- Lifestyle 3D Intro Scene (Coffee / Skincare / Journal / Custom) ---------- */
function drawLifestyleIntroBg(ctx,th,img,hLoc,hDur,alpha){
  if(!img||!img.el||alpha<=0) return;
  const k=ease(clamp(hLoc/Math.max(hDur,0.5),0,1));
  const z=1.02 + 0.055*k; // smooth gentle Ken Burns zoom 1.02 -> 1.075 anchored near top for extra headroom!
  const cov=Math.max(W/img.w, H/img.h)*z;
  const dw=img.w*cov, dh=img.h*cov;
  const dx=(W-dw)/2;
  // Anchor slightly toward top so her head stays cleanly below the Arabic hook safe zone
  const dy=Math.min(0, (H-dh)*0.12);

  ctx.save();
  ctx.globalAlpha*=alpha;
  try{ctx.drawImage(img.el, dx, dy, dw, dh);}catch(e){}

  // Soft readability scrim across top ~38% wall space (adapts cleanly to light vs dark themes!)
  const sg=ctx.createLinearGradient(0,0,0,760);
  if(th.dark){
    sg.addColorStop(0,'rgba(12,16,52,.78)');
    sg.addColorStop(0.55,'rgba(12,16,52,.46)');
    sg.addColorStop(1,'rgba(12,16,52,0)');
  } else {
    sg.addColorStop(0,'rgba(255,250,252,.58)');
    sg.addColorStop(0.50,'rgba(255,250,252,.22)');
    sg.addColorStop(1,'rgba(255,250,252,0)');
  }
  ctx.fillStyle=sg; ctx.fillRect(0,0,W,760);
  ctx.restore();
}

/* ---------- AI Intro Clip Scene ---------- */
function drawAIIntro(ctx,th,cfg,seg,t){
  const local=t-seg.t0, dur=seg.t1-seg.t0;
  const inP=clamp(local/0.35,0,1);
  const outP=clamp((local-(dur-0.35))/0.35,0,1);
  ctx.save();
  applyTransition(ctx,cfg.transition||'zoom',inP,outP);
  const m=seg.media;
  if(m&&m.el){
    if(cfg.playing && m.kind==='video' && m.el.paused){ m.el.play().catch(()=>{}); }
    // Cover-fit AI video cleanly into full 9:16 with soft vignette
    const sc=Math.max(W/m.w,H/m.h);
    const dw=m.w*sc, dh=m.h*sc;
    try{ctx.drawImage(m.el,(W-dw)/2,(H-dh)/2,dw,dh);}catch(e){}
    // Subtle dark gradient at bottom safe band for hook readability
    const vg=ctx.createLinearGradient(0,H-SAFE_BOTTOM-360,0,H);
    vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.52)');
    ctx.fillStyle=vg; ctx.fillRect(0,H-SAFE_BOTTOM-360,W,SAFE_BOTTOM+360);
  }
  drawTag(ctx,th,cfg.tag,SAFE_TOP+46,inP*(1-outP));
  if(cfg.hook && cfg.hook.trim()){
    const lightTh=Object.assign({},th,{text:'#FFFFFF'});
    drawTextBlock(ctx,lightTh,cfg.hook,{
      top:H-SAFE_BOTTOM-300,bottom:H-SAFE_BOTTOM-20,size:74,min:46,weight:900,maxLines:3,pad:84,
      local:local+0.2,out:outP,anchor:'center',title:true,scale:S.hook,
      textStyle:cfg.textStyle||'pill',shadow:'rgba(0,0,0,.35)'
    });
  }
  ctx.restore();
}

/* ---------- Styled Modes (v4 styles preserved + mascot & v5 End Card!) ---------- */
function drawStyled(ctx,cfg,tl,t){
  applyText(cfg); const th=themeOf(cfg), ST=tl.style; if(window.ReelFX) window.ReelFX._cfg=cfg;
  const aiSeg=tl.segs.find(s=>s.type==='aiIntro');
  const hook=tl.segs.find(s=>s.type==='hook');
  const body=tl.segs.find(s=>s.type==='body');
  const end=tl.segs.find(s=>s.type==='end');

  if(ST.bg) ST.bg(ctx,th,t,cfg); else drawBg(ctx,th,t);
  if(aiSeg && t<aiSeg.t1+0.15){
    drawAIIntro(ctx,th,cfg,aiSeg,t);
    if(t<aiSeg.t1-0.2) return;
  }
  if(t>=hook.t1-0.3 && t<end.t0+0.35){
    const local=t-body.t0, dur=body.t1-body.t0;
    const a=clamp((local+0.3)/0.35,0,1)*(1-clamp((t-end.t0+0.05)/0.35,0,1));
    if(a>0){ ctx.save(); ctx.globalAlpha=a; ST.draw(ctx,cfg,th,Math.min(local,dur),dur,t); ctx.restore(); }
    if(t>=body.t0 && t<end.t0){
      const sliceDur=Math.max(dur/3,1.2), sIdx=Math.floor(Math.max(0,local)/sliceDur), sLoc=Math.max(0,local)-sIdx*sliceDur;
      drawMascotOverlay(ctx,th,cfg,'body',Math.max(0,local),dur,t,{segIdx:sIdx,segLocal:sLoc,segDur:sliceDur});
    }
  }
  if(!ST.ownsHook && t>=hook.t0-0.05 && t<hook.t1+0.15){
    const hLoc=t-hook.t0, hDur=hook.t1-hook.t0;
    const out=clamp((hLoc-(hDur-0.25))/0.3,0,1);
    const introImg=getIntroSceneImg(cfg);
    if(introImg){
      drawLifestyleIntroBg(ctx,th,introImg,hLoc,hDur,1-out);
      drawTag(ctx,th,cfg.tag,190,clamp(hLoc/0.3,0,1)*(1-out));
      drawTextBlock(ctx,th,cfg.hook,{top:228,bottom:430,size:74,min:46,weight:900,maxLines:3,pad:78,local:hLoc+0.3,out,anchor:'center',title:true,scale:S.hook,textStyle:cfg.textStyle||'pill'});
    } else {
      drawTag(ctx,th,cfg.tag,SAFE_TOP+52,clamp(hLoc/0.3,0,1)*(1-out));
      const hasPresenter=(cfg.mascot&&cfg.mascot!=='none'&&(cfg.charMode==='presenter'||cfg.charMode==='medallion'));
      drawTextBlock(ctx,th,cfg.hook,{top:SAFE_TOP+140,bottom:hasPresenter?940:H-SAFE_BOTTOM,size:112,min:64,weight:900,maxLines:4,pad:84,local:hLoc+0.3,out,anchor:'center',title:true,scale:S.hook,textStyle:cfg.textStyle||'pill'});
      drawMascotOverlay(ctx,th,cfg,'hook',hLoc,hDur,t);
    }
  }
  if(t>=hook.t1 && t<end.t0 && !ST.noTag) drawTag(ctx,th,cfg.tag,SAFE_TOP+42,clamp((t-hook.t1)/0.4,0,1)*0.95*(1-clamp((t-end.t0+0.4)/0.4,0,1)));
  if(window.ReelFX) window.ReelFX.afterBody(ctx,cfg,tl,t,th);
  if(t>=end.t0) drawEnd(ctx,th,cfg,t-end.t0,t);
}

/* ---------- Classic Main Frame Renderer (v5 full featured!) ---------- */
function drawFrame(ctx,cfg,tl,t){
  if(tl.style) return drawStyled(ctx,cfg,tl,t);
  applyText(cfg); const th=themeOf(cfg); drawBg(ctx,th,t); if(window.ReelFX) window.ReelFX._cfg=cfg;
  const segs=tl.segs;
  const aiSeg=segs.find(s=>s.type==='aiIntro');
  const hook=segs.find(s=>s.type==='hook');
  const end=segs[segs.length-1];
  const firstLine=segs.find(s=>s.type==='line')||null;

  if(aiSeg && t<aiSeg.t1+0.15){
    drawAIIntro(ctx,th,cfg,aiSeg,t);
    if(t<aiSeg.t1-0.2) return;
  }

  const fMode=cfg.frameMode||(cfg.frame===false?'card':'phone');
  const tPos=cfg.textPos||'top';
  const trans=cfg.transition||'zoom';
  const tStyle=cfg.textStyle||'pill';
  const g=frameGeom(fMode,tPos);

  // Safe-zone text bands guaranteed inside y = 250..1510!
  let TEXT_TOP=SAFE_TOP+96, TEXT_BOTTOM=g.y-28;
  if(tPos==='bottom'){ TEXT_TOP=g.y+g.h+(fMode==='laptop'?52:28); TEXT_BOTTOM=H-SAFE_BOTTOM-20; }
  else if(tPos==='center'){ TEXT_TOP=760; TEXT_BOTTOM=1120; }

  const hLoc=t-hook.t0, hDur=hook.t1-hook.t0;
  const slideK=ease(clamp((t-(hook.t1-0.35))/0.7,0,1));
  const peek=(H-SAFE_BOTTOM+80)-g.y;
  const slideOff=peek*(1-slideK);

  const introImg=getIntroSceneImg(cfg);
  const bodySpan=Math.max(end.t0-hook.t1, 0.5);
  const bodyP=clamp((t-hook.t1)/bodySpan, 0, 1);

  // Hook scene
  if(t>=hook.t0-0.05 && t<hook.t1+0.18 && t<end.t0){
    const inP=clamp(hLoc/0.3,0,1);
    const out=clamp((hLoc-(hDur-0.25))/0.3,0,1);
    if(introImg){
      // Full-bleed 3D lifestyle intro scene with gentle Ken Burns zoom + clean top safe-zone hook (no duplicate mascot!)
      drawLifestyleIntroBg(ctx,th,introImg,hLoc,hDur,1-out);
      ctx.save();
      applyTransition(ctx,trans,inP,out);
      drawTag(ctx,th,cfg.tag,190,1);
      drawTextBlock(ctx,th,cfg.hook,{
        top:228,bottom:430,
        size:74,min:46,weight:900,maxLines:3,pad:78,
        local:hLoc+0.3,out:0,anchor:'center',title:true,scale:S.hook,textStyle:tStyle
      });
      ctx.restore();
    } else {
      const hasPresenter=(cfg.mascot&&cfg.mascot!=='none'&&(cfg.charMode==='presenter'||cfg.charMode==='medallion'));
      if(firstLine && !hasPresenter && fMode!=='topdown'){
        drawMedia(ctx,th,firstLine.media,g,0,1,slideOff,{laptopFit:cfg.laptopFit,t});
      }
      ctx.save();
      applyTransition(ctx,trans,inP,out);
      drawTag(ctx,th,cfg.tag,SAFE_TOP+48,1);
      drawTextBlock(ctx,th,cfg.hook,{
        top:SAFE_TOP+135,bottom:hasPresenter?905:(firstLine&&fMode!=='topdown'?1340:H-SAFE_BOTTOM),
        size:106,min:60,weight:900,maxLines:4,pad:84,
        local:hLoc+0.3,out:0,anchor:'center',title:true,scale:S.hook,textStyle:tStyle
      });
      ctx.restore();
      drawMascotOverlay(ctx,th,cfg,'hook',hLoc,hDur,t);
    }
  }

  // Body lines + showcase frames
  let activeScreenRect=null, activeLocal=0, activeDur=2.6;
  let activeLineIdx=0, activeLineLocal=0, activeLineDur=2.6, lineCounter=0;
  segs.forEach(s=>{
    if(s.type!=='line') return;
    const lIdx=lineCounter++;
    if(t>=s.t0 && t<=s.t1+0.02){ activeLineIdx=lIdx; activeLineLocal=t-s.t0; activeLineDur=s.t1-s.t0; }
    if(t<s.t0-0.01||t>s.t1+0.42) return;
    const local=t-s.t0; const dur=s.t1-s.t0;
    const idx=segs.indexOf(s);
    const prev=segs[idx-1], next=segs[idx+1];
    const sameAsPrev=prev&&prev.type==='line'&&prev.media===s.media;
    const sameAsNext=next&&next.type==='line'&&next.media===s.media;
    let ma=1; if(!sameAsPrev && prev&&prev.type==='line' && fMode!=='topdown') ma=clamp(local/0.42,0,1);
    if(!sameAsPrev && prev&&prev.type==='hook') ma=clamp(local/0.35,0,1);
    let mOut=0; if(next&&next.type==='end') mOut=clamp((t-s.t1)/0.42,0,1);

    if(t<=s.t1 || (next&&next.type==='end')){
      if(!(sameAsNext && t>s.t1)){
        ctx.save();
        if(!sameAsPrev && prev&&prev.type==='line' && fMode!=='topdown'){ applyTransition(ctx,trans,ma,0); }
        const useSlide=(s===firstLine && !introImg && fMode!=='topdown' && !(cfg.mascot&&cfg.mascot!=='none'&&cfg.charMode==='presenter'))?slideOff:0;
        const rect=drawMedia(ctx,th,s.media,g,scrollP(t,s.run),ma*(1-mOut),mOut*50+useSlide,{laptopFit:cfg.laptopFit,t,bodyP});
        if(rect && t>=s.t0 && t<=s.t1){ activeScreenRect=rect; activeLocal=t-s.run.t0; activeDur=s.run.t1-s.run.t0; }
        ctx.restore();
      }
    }
    if(s.media&&s.media.kind==='video'&&cfg.playing&&t>=s.t0&&t<s.t1&&s.media.el.paused){s.media.el.play().catch(()=>{});}

    // Center position: ensure clean contrast card if style isn't card
    const backdrop=(tPos==='center'||(tPos==='bottom'&&fMode==='hand'));
    const effStyle=(backdrop&&tStyle==='classic')?'card':tStyle;
    const out=clamp((local-(dur-0.28))/0.28,0,1);
    const effTop=fMode==='topdown'?280:TEXT_TOP;
    const effBottom=fMode==='topdown'?615:TEXT_BOTTOM;
    if(t<=s.t1){
      ctx.save();
      if(backdrop && fMode!=='topdown'){
        // Soft backdrop behind centered text so it's readable over showcase
        const ca=easeOut(clamp(local/0.3,0,1))*(1-out);
        if(effStyle!=='card' && ca>0){
          ctx.globalAlpha=ca;
          rr(ctx,70,effTop-12,W-140,effBottom-effTop+24,36);
          ctx.fillStyle=th.dark?'rgba(12,16,46,.78)':'rgba(255,255,255,.86)'; ctx.fill();
        }
      }
      drawTextBlock(ctx,th,s.text,{
        top:effTop,bottom:effBottom,size:fMode==='topdown'?64:68,min:40,weight:800,maxLines:3,pad:76,
        local:local-0.1,out,anchor:'center',scale:S.line,textStyle:effStyle
      });
      ctx.restore();
    }
  });

  // Optional Interactive Mouse Cursor over the showcase frame
  if(cfg.cursor && activeScreenRect && t>=hook.t1 && t<end.t0){
    drawShowcaseCursor(ctx,th,activeScreenRect,activeLocal,activeDur);
  }

  // Tag & Mascot during body (skip corner cutout mascot on topdown POV hands shot!)
  if(t>=hook.t1 && t<end.t0){
    const bodyFade=clamp((t-hook.t1)/0.35,0,1)*(1-clamp((t-(end.t0-0.3))/0.3,0,1));
    drawTag(ctx,th,cfg.tag,fMode==='topdown'?220:SAFE_TOP+42,bodyFade*0.95);
    if(fMode!=='topdown'){
      drawMascotOverlay(ctx,th,cfg,'body',t-hook.t1,end.t0-hook.t1,t,{segIdx:activeLineIdx,segLocal:activeLineLocal,segDur:activeLineDur});
    }
  }

  if(window.ReelFX) window.ReelFX.afterBody(ctx,cfg,tl,t,th);
  // End Card
  if(t>=end.t0){
    drawEnd(ctx,th,cfg,t-end.t0,t);
  }
}

/* ---------- 1-Click Reel Cover PNG (4:5 IG Grid Safe: y = 285..1635!) ---------- */
function drawCover(ctx,cfg,cv){
  applyText(cfg); const th=themeOf(cfg), dark=!!th.dark, T=S.title, B=S.body;
  const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,dark?shade(th.bg[0],-.45):th.bg[0]); g.addColorStop(1,dark?shade(th.bg[1],-.2):th.bg[1]); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  const rg=ctx.createRadialGradient(W/2,560,0,W/2,560,760); rg.addColorStop(0,dark?rgba(th.bg[0],.75):'rgba(255,255,255,.78)'); rg.addColorStop(1,dark?rgba(th.bg[1],0):'rgba(255,255,255,0)'); ctx.fillStyle=rg; ctx.fillRect(0,0,W,H);
  if(!dark){const rg2=ctx.createRadialGradient(W*0.85,1500,0,W*0.85,1500,600); rg2.addColorStop(0,th.soft); rg2.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=rg2; ctx.fillRect(0,0,W,H);}
  if(dark){ctx.save();ctx.strokeStyle=rgba(th.accent,.12);ctx.lineWidth=2;for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(W/2,H+260,560+i*130,Math.PI,2*Math.PI);ctx.stroke();}ctx.restore();}
  if(th.pattern && window.ReelFX) window.ReelFX.drawPattern(ctx,th,0,0.8);

  ctx.save(); ctx.direction='rtl'; ctx.textBaseline='middle'; ctx.textAlign='center';
  const PAD=84, maxW=W-2*PAD;
  // Centered cleanly inside Instagram 4:5 profile grid (285..1635)!
  const bustImg=(cfg.mascot&&cfg.mascot!=='none')?getMascot(cfg.mascot,(cfg.charPose==='point')?'bust':'endBust'):null;
  let y=310;

  // Optional Mascot Medallion at top of Cover
  if(bustImg){
    drawMedallion(ctx,th,bustImg,W/2,y+92,94,0,1);
    y+=216;
  }

  // 1) Hook pill (supports [word] and *word*!)
  const pill=String(cv.pill||'').trim();
  if(pill){
    const pf=fitFont(ctx,pill,maxW-90,2,Math.round(46*S.hook),32,800,0,B,true);
    ctx.font=`800 ${pf.size}px ${B}`;
    const lh=pf.size*1.45, ph=Math.round(lh*pf.lines.length+pf.size*0.75);
    const pw=Math.min(maxW,Math.max(...pf.lines.map(l=>lineWidth(ctx,l,Math.round(pf.size*0.78))))+pf.size*1.9);
    rr(ctx,W/2-pw/2,y,pw,ph,Math.min(ph/2,44));
    ctx.save();
    if(!dark){ctx.shadowColor=rgba(th.accent,.18);ctx.shadowBlur=24;ctx.shadowOffsetY=6;}
    ctx.fillStyle=dark?'rgba(255,255,255,.09)':'rgba(255,255,255,.90)'; ctx.fill();
    ctx.restore();
    ctx.lineWidth=dark?3:2; ctx.strokeStyle=rgba(th.accent,dark?.65:.32); ctx.stroke();
    const pillOpts={pill:true,fontSize:pf.size,pillBg:th.pillBg||th.accent,pillText:th.pillText||'#FFFFFF'};
    pf.lines.forEach((ln,i)=>drawLine(ctx,ln,W/2,y+ph/2+(i-(pf.lines.length-1)/2)*lh+2,th.text,th.accent,pillOpts));
    y+=ph+28;
  }

  // 2) Big brand name
  const name=String(cv.name||'').trim()||th.name; const script=th.scriptName&&!AR_RE.test(name);
  let nSize, nLines;
  if(script){ let s=Math.round(134*S.end); ctx.font=`italic 700 ${s}px "Playfair Display", Georgia, serif`; while(s>78&&ctx.measureText(name).width>maxW){s-=4;ctx.font=`italic 700 ${s}px "Playfair Display", Georgia, serif`;} nSize=s; nLines=[name]; }
  else { let f=fitFont(ctx,name,maxW,1,Math.round(130*S.end),82,900,0,T,false); if(f.lines.length>1) f=fitFont(ctx,name,maxW,2,Math.round(114*S.end),68,900,0,T,false); nSize=f.size; nLines=f.lines; ctx.font=`900 ${nSize}px ${T}`; }
  const nlh=nSize*(script?1.02:1.15), nTop=y, nH=nlh*nLines.length;
  const ng=ctx.createLinearGradient(0,nTop,0,nTop+nH);
  if(dark){ng.addColorStop(0,shade(th.accent,.45));ng.addColorStop(.55,th.accent);ng.addColorStop(1,shade(th.accent,-.18));}
  else {ng.addColorStop(0,shade(th.accent,.08));ng.addColorStop(1,shade(th.accent,-.22));}
  ctx.save(); if(dark){ctx.shadowColor=rgba(th.accent,.35);ctx.shadowBlur=28;} else {ctx.shadowColor='rgba(255,255,255,.8)';ctx.shadowBlur=16;}
  nLines.forEach((ln,i)=>{const yy=nTop+nlh*(i+.5);
    if(script){ctx.direction='ltr';ctx.textAlign='center';ctx.fillStyle=ng;ctx.fillText(ln,W/2,yy);ctx.direction='rtl';}
    else drawLine(ctx,ln,W/2,yy,ng,th.text);});
  ctx.restore(); y=nTop+nH+4;

  // Subline under name
  const sub=String(cv.sub||'').trim();
  if(sub){
    const lat=!AR_RE.test(sub); ctx.font=`700 36px ${B}`; ctx.fillStyle=th.accent; ctx.textAlign='center';
    if(lat){ctx.direction='ltr'; ctx.fillText(sub,W/2,y+16,maxW); ctx.direction='rtl';} else ctx.fillText(sub,W/2,y+16,maxW);
    y+=50;
  }

  // Two short lines
  const L1=dark?th.accent:th.text, L2=dark?th.text:th.accent;
  [[cv.l1,800,44,L1],[cv.l2,500,40,L2]].forEach(([s,wt,sz,col])=>{ s=String(s||'').trim(); if(!s) return;
    const f=fitFont(ctx,s,maxW,1,Math.round(sz*S.line),30,wt,0,B,false); ctx.font=`${wt} ${f.size}px ${B}`;
    f.lines.forEach(ln=>{y+=f.size*1.32/2; drawLine(ctx,ln,W/2,y,col,col===th.accent?th.text:th.accent); y+=f.size*1.32/2;}); y+=4; });
  ctx.restore();

  // 4) Device preview (matches selected frameMode: laptop / card / phone!) inside 4:5 grid safe zone
  const fMode=cfg.frameMode||'phone';
  const m=cv.img;
  const startY=Math.max(y+26, 930);
  if(fMode==='laptop'){
    const gL={mode:'laptop',x:(W-880)/2,y:startY,w:880,h:552,r:26,bez:16};
    drawMedia(ctx,th,m,gL,0,1,0,{laptopFit:cfg.laptopFit||'scroll',t:0});
  } else if(fMode==='card'){
    const gC={mode:'card',x:(W-780)/2,y:startY,w:780,h:620,r:38,bez:12};
    drawMedia(ctx,th,m,gC,0,1,0,{laptopFit:'scroll',t:0});
  } else {
    const pw=540, px=(W-pw)/2, py=startY, ph=Math.round(pw*1.85), bz=14, white=!!th.coverWhitePhone;
    ctx.save(); ctx.shadowColor=dark?'rgba(0,0,0,.52)':rgba(th.text,.24); ctx.shadowBlur=64; ctx.shadowOffsetY=22;
    rr(ctx,px,py,pw,ph,82); ctx.fillStyle=white?'#FFFFFF':th.bezel; ctx.fill(); ctx.restore();
    ctx.lineWidth=dark?4:3; ctx.strokeStyle=white?rgba(th.accent,.35):rgba(th.gold||th.accent,dark?.85:.6); rr(ctx,px,py,pw,ph,82); ctx.stroke();
    const sx=px+bz, sy=py+bz, sw=pw-2*bz, sh=ph-2*bz;
    ctx.save(); rr(ctx,sx,sy,sw,sh,68); ctx.clip();
    drawMediaIntoRect(ctx,th,m,sx,sy,sw,sh,0,'scroll',false);
    ctx.restore();
    ctx.fillStyle='#000'; rr(ctx,W/2-56,sy+18,112,32,16); ctx.fill();
  }
}

/* ---------- public api ---------- */
const Reel={THEMES,MASCOTS,POSES,INTRO_SCENES,TOPDOWN_ASSET,hasMultiPoses,FONTS,W,H,loadFont,ensureFonts,ensureMascot,ensureSceneImg,loadMedia,buildTimeline,drawFrame,drawCover,themeOf,voicePlan,
  _h:{W,H,SAFE_TOP,SAFE_BOTTOM,FONT,S,rgba,shade,lum,themeOf,clamp,ease,easeOut,rr,tokenize,joinT,wrap,lineWidth,drawLine,balance,fitFont,drawBg,drawTag,drawTextBlock,phoneGeom,frameGeom,drawMedia,drawMediaIntoRect,hasVoice,drawMascotOverlay},
  pickMime(){
    if(typeof MediaRecorder==='undefined') return null;
    const c=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/mp4;codecs=avc1.42E01F','video/mp4',
      'video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
    for(const m of c){ try{ if(MediaRecorder.isTypeSupported(m)) return m; }catch(e){} } return '';
  },
  primeAudio(){
    try{
      const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null;
      if(!Reel._ac||Reel._ac.state==='closed') Reel._ac=new AC();
      const p=Reel._ac.resume(); if(p&&p.catch) p.catch(()=>{});
      return Reel._ac;
    }catch(e){ return null; }
  },
  _silentTrack(){
    const ac=Reel.primeAudio(); if(!ac||!ac.createMediaStreamDestination) return null;
    const dest=ac.createMediaStreamDestination(); const g=ac.createGain(); g.gain.value=0;
    let src; if(ac.createConstantSource){ src=ac.createConstantSource(); src.offset.value=0; }
    else { src=ac.createOscillator(); src.frequency.value=440; }
    src.connect(g); g.connect(dest); src.start();
    const tr=dest.stream.getAudioTracks()[0]; if(!tr){ try{src.stop();}catch(e){} return null; }
    return {track:tr,stop(){ try{src.stop();}catch(e){} try{src.disconnect();g.disconnect();}catch(e){} tr.stop(); }};
  },
  /* ----- voiceover / music (v9) ----- */
  async loadAudio(file){
    const ac=Reel.primeAudio(); if(!ac) throw new Error('no-audio');
    const ab=await file.arrayBuffer();
    const buffer=await new Promise((res,rej)=>{ let p; try{ p=ac.decodeAudioData(ab,res,rej); }catch(e){ rej(e); return; } if(p&&p.then) p.then(res,rej); });
    if(!buffer||!(buffer.duration>0)) throw new Error('audio');
    return {buffer,dur:buffer.duration,env:computeEnvelope(buffer),name:file.name};
  },
  voiceFromBuffer(buffer,name){ return {buffer,dur:buffer.duration,env:computeEnvelope(buffer),name:name||'تسجيلك 🎙️'}; },
  hasMix(cfg){ return hasVoice(cfg) || !!(cfg&&cfg.music&&cfg.music.buffer); },
  // Schedules voice (+ optional ducked music) on the AudioContext so that audio time `when` == reel t=0.
  _startMix(ac,out,cfg,tl,when){
    const nodes=[]; const total=tl.total;
    if(hasVoice(cfg)&&cfg.voice.buffer){
      const src=ac.createBufferSource(); src.buffer=cfg.voice.buffer; const g=ac.createGain(); g.gain.value=1;
      src.connect(g); g.connect(out); src.start(when+(cfg._vOff||0)); nodes.push(src,g);
    }
    if(cfg.music&&cfg.music.buffer){
      const vol=clamp(cfg.music.vol==null?0.35:+cfg.music.vol,0,1);
      const src=ac.createBufferSource(); src.buffer=cfg.music.buffer; src.loop=true; const g=ac.createGain();
      const gp=g.gain; gp.setValueAtTime(0,when); gp.linearRampToValueAtTime(vol,when+0.4);
      // Auto-duck to ~25% while the voice is above threshold — computed from the precomputed envelope (deterministic)
      if(hasVoice(cfg)&&cfg.voice.env){
        const env=cfg.voice.env, off=(cfg._vOff||0); let ducked=false, last=when+0.4;
        for(let i=0;i<env.length;i++){
          const v=env[i], at=when+off+i*ENV_STEP; const want=ducked?v>0.12:v>0.2;
          if(want!==ducked && at>=last){ const from=ducked?vol*0.25:vol; ducked=want; const r=ducked?0.08:0.35; gp.setValueAtTime(from,at); gp.linearRampToValueAtTime(ducked?vol*0.25:vol,at+r); last=at+r; }
        }
        if(ducked){ const at=Math.max(last,when+off+env.length*ENV_STEP); gp.setValueAtTime(vol*0.25,at); gp.linearRampToValueAtTime(vol,at+0.35); }
      }
      const fadeAt=Math.max(when+0.5,when+total-1.0);
      gp.setValueAtTime(vol,fadeAt); gp.linearRampToValueAtTime(0,when+total);
      src.connect(g); g.connect(out); src.start(when); try{ src.stop(when+total+0.2); }catch(e){}
      nodes.push(src,g);
    }
    return {stop(){ nodes.forEach(n=>{ try{ if(n.stop) n.stop(); }catch(e){} try{ n.disconnect(); }catch(e){} }); }};
  },
  // Preview: plays the mix on the speakers and returns a clock (seconds since reel t=0) locked to audio time.
  startPreviewAudio(cfg,tl){
    if(!Reel.hasMix(cfg)) return null;
    const ac=Reel.primeAudio(); if(!ac) return null;
    const when=ac.currentTime+0.08; const mix=Reel._startMix(ac,ac.destination,cfg,tl,when);
    const p0=performance.now(), a0=ac.currentTime;
    return {now(){ const at=ac.currentTime; return (ac.state==='running'&&at>a0)?at-when:((performance.now()-p0)/1000-(when-a0)); },stop(){mix.stop();}};
  },
  async record(canvas,cfg,onProgress){
    if(Reel.hasMix(cfg)) return Reel._recordMix(canvas,cfg,onProgress);
    const silent=Reel._silentTrack();
    await ensureFonts(cfg);
    if(Reel._ac&&Reel._ac.state!=='running'){ try{ await Reel._ac.resume(); }catch(e){} }
    const ctx=canvas.getContext('2d'); const tl=buildTimeline(cfg);
    const mime=Reel.pickMime(); if(mime===null) throw new Error('no-mediarecorder');
    if(!canvas.captureStream) throw new Error('no-capture');
    const fps=30; const stream=canvas.captureStream(fps);
    if(silent) stream.addTrack(silent.track);
    const opts={videoBitsPerSecond:9000000}; if(silent) opts.audioBitsPerSecond=128000; if(mime) opts.mimeType=mime;
    let rec; try{ rec=new MediaRecorder(stream,opts); }catch(e){ delete opts.mimeType; rec=new MediaRecorder(stream,opts); }
    const chunks=[]; rec.ondataavailable=e=>{if(e.data&&e.data.size) chunks.push(e.data);};
    const done=new Promise(r=>rec.onstop=r);
    tl.segs.forEach(s=>{if(s.media&&s.media.kind==='video'){s.media.el.pause(); s.media.el.currentTime=0;}});
    cfg.playing=true; drawFrame(ctx,cfg,tl,0);
    rec.start(500);
    const t0=performance.now(), step=1000/fps, nFrames=Math.ceil((tl.total+0.15)*fps);
    await new Promise(resolve=>{
      let n=0;
      const tick=()=>{
        if(n>nFrames){ drawFrame(ctx,cfg,tl,tl.total); resolve(); return; }
        const t=n/fps; drawFrame(ctx,cfg,tl,Math.min(t,tl.total)); onProgress&&onProgress(Math.min(t/tl.total,1));
        n++; const late=performance.now()-t0;
        if(late>n*step+step*2) n=Math.floor(late/step);
        setTimeout(tick,Math.max(0,t0+n*step-performance.now())); };
      tick();
    });
    cfg.playing=false; tl.segs.forEach(s=>{if(s.media&&s.media.kind==='video') s.media.el.pause();});
    rec.stop(); await done; stream.getTracks().forEach(t=>t.stop()); if(silent) silent.stop();
    const type=(rec.mimeType||mime||'video/webm').split(';')[0];
    return {blob:new Blob(chunks,{type}),type,duration:tl.total,mime:rec.mimeType||mime,audio:!!silent};
  },
  async _recordMix(canvas,cfg,onProgress){
    const ac=Reel.primeAudio(); if(!ac||!ac.createMediaStreamDestination) throw new Error('no-audio');
    await ensureFonts(cfg);
    if(ac.state!=='running'){ try{ await ac.resume(); }catch(e){} }
    const ctx=canvas.getContext('2d'); const tl=buildTimeline(cfg);
    const mime=Reel.pickMime(); if(mime===null) throw new Error('no-mediarecorder');
    if(!canvas.captureStream) throw new Error('no-capture');
    const fps=30; const stream=canvas.captureStream(fps);
    const dest=ac.createMediaStreamDestination(); const atr=dest.stream.getAudioTracks()[0];
    if(atr) stream.addTrack(atr);
    const opts={videoBitsPerSecond:9000000,audioBitsPerSecond:128000}; if(mime) opts.mimeType=mime;
    let rec; try{ rec=new MediaRecorder(stream,opts); }catch(e){ delete opts.mimeType; rec=new MediaRecorder(stream,opts); }
    const chunks=[]; rec.ondataavailable=e=>{if(e.data&&e.data.size) chunks.push(e.data);};
    const done=new Promise(r=>rec.onstop=r);
    tl.segs.forEach(s=>{if(s.media&&s.media.kind==='video'){s.media.el.pause(); s.media.el.currentTime=0;}});
    cfg.playing=true; drawFrame(ctx,cfg,tl,0);
    rec.start(500);
    // Frame clock is the AudioContext clock: frame t is drawn when the audio is at t → lip-tight sync.
    const when=ac.currentTime+0.15; const mix=Reel._startMix(ac,dest,cfg,tl,when);
    const p0=performance.now(), a0=ac.currentTime; let lastA=a0, stall=0;
    const clock=()=>{ const at=ac.currentTime; if(at>lastA){ lastA=at; stall=performance.now(); } else if(!stall) stall=performance.now();
      // safety: if the audio clock is frozen (suspended context) fall back to wall-clock
      if(ac.state!=='running' || (performance.now()-stall>600 && at===a0)) return (performance.now()-p0)/1000-(when-a0);
      return at-when; };
    const step=1000/fps;
    await new Promise(resolve=>{
      const tick=()=>{
        const t=clock();
        if(t>tl.total+0.15){ drawFrame(ctx,cfg,tl,tl.total); resolve(); return; }
        drawFrame(ctx,cfg,tl,clamp(t,0,tl.total)); onProgress&&onProgress(clamp(t/tl.total,0,1));
        setTimeout(tick,step*0.5); };
      tick();
    });
    cfg.playing=false; tl.segs.forEach(s=>{if(s.media&&s.media.kind==='video') s.media.el.pause();});
    rec.stop(); await done; mix.stop(); stream.getTracks().forEach(t=>t.stop());
    const type=(rec.mimeType||mime||'video/webm').split(';')[0];
    return {blob:new Blob(chunks,{type}),type,duration:tl.total,mime:rec.mimeType||mime,audio:!!atr,voice:hasVoice(cfg)};
  },
  async cover(canvas,cfg,cv){ await ensureFonts(cfg); drawCover(canvas.getContext('2d'),cfg,cv||{}); return await new Promise(r=>canvas.toBlob(r,'image/png')); }
};
window.Reel=Reel;
})();
