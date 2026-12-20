
(function(){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const WA='https://wa.me/12512765320?text='+encodeURIComponent('بدي رأيك بهالريلز 🎬');
$('#reviewTop').href=WA;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const emph=s=>esc(s).replace(/\*([^*]+)\*|\[([^\]]+)\]/g,'<em>$1$2</em>');
const plain=s=>String(s).replace(/\*|\[|\]/g,'');
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),1600);}
async function copy(txt,field){
  try{ if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(txt);toast('انسخ ✅');return true;} }catch(e){}
  // fallback (older iOS): select a readonly textarea and use execCommand
  const ta=document.createElement('textarea'); ta.value=txt; ta.setAttribute('readonly',''); ta.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px';
  document.body.appendChild(ta); ta.focus(); ta.select(); try{ta.setSelectionRange(0,txt.length);}catch(e){} let ok=false; try{ok=document.execCommand('copy');}catch(e){} ta.remove();
  if(ok){toast('انسخ ✅');return true;}
  if(field){field.focus();field.select();try{field.setSelectionRange(0,field.value.length);}catch(e){}}
  toast('اضغطي مطوّل على النص واختاري «نسخ»'); return false;}
const TH=Reel.THEMES;
const KIND={glow:'store',methaq:'store',compass:'store',tools:'community',portal:'portal'};
const KINDNAME={store:'المتجر',community:'المجتمع المحاسبي',portal:'بوابة التدقيق'};

/* ---------- routing ---------- */
function route(){const h=(location.hash||'#today').slice(1).split('?')[0]; const id=['today','reel','lessons','products'].includes(h)?h:'today';
  $$('.page').forEach(p=>p.classList.toggle('on',p.id==='page-'+id)); $$('.tabs a').forEach(a=>a.classList.toggle('on',a.dataset.tab===id));
  if(id==='reel') ReelUI.show(); window.scrollTo(0,0);}
window.addEventListener('hashchange',route);

/* ---------- today ---------- */
const EPOCH=new Date(2026,10,2); // 2 Nov 2026
function dayIdx(d){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());return Math.round((x-EPOCH)/86400000);}
function pick(i){const S=SCRIPTS.store,C=SCRIPTS.community,n=((i%S.length)+S.length)%S.length,m=((i%C.length)+C.length)%C.length;return [S[n],C[m]];}
function fullText(s){return [plain(s.hook),...s.lines].join('\n');}
function card(s){
  const k=KIND[s.theme]; const id='s'+Math.random().toString(36).slice(2,8);
  setTimeout(()=>{const el=document.getElementById(id);if(!el)return;
    el.querySelector('[data-a=hook]').onclick=()=>copy(plain(s.hook));
    el.querySelector('[data-a=text]').onclick=()=>copy(fullText(s));
    el.querySelector('[data-a=cap]').onclick=()=>copy(s.caption+'\n\n'+s.tags.join(' '));
    el.querySelector('[data-a=open]').onclick=()=>{ReelUI.prefill(s);location.hash='#reel';};
  });
  return `<article class="card" id="${id}">
   <span class="pill ${k}">${KINDNAME[k]} · ${esc(TH[s.theme].label)}</span>
   <div class="hook">${emph(s.hook)}</div>
   <div class="blk"><b>الكلام على الشاشة (سطر سطر)</b><ol>${s.lines.map(l=>`<li>${esc(l)}</li>`).join('')}</ol></div>
   <div class="blk"><b>شو تصوري / تعملي سكرين شوت</b><ul>${s.shots.map(l=>`<li>${esc(l)}</li>`).join('')}</ul></div>
   <div class="blk"><b>الكابشن</b><div class="caption">${esc(s.caption)}</div><div class="tags">${esc(s.tags.join(' '))}</div></div>
   <div class="row"><button class="btn sm" data-a="hook">نسخ الهوك</button><button class="btn sm" data-a="text">نسخ النص</button><button class="btn sm" data-a="cap">نسخ الكابشن</button></div>
   <button class="btn main big" style="margin-top:12px" data-a="open">🎬 افتحيه بصانع الريلز</button>
  </article>`;
}
function renderToday(){
  const now=new Date(), i=dayIdx(now); const [a,b]=pick(i);
  const fmt=d=>d.toLocaleDateString('ar-JO',{weekday:'long',day:'numeric',month:'long'});
  let arch='';
  for(let k=1;k<=14;k++){const d=new Date(now);d.setDate(d.getDate()-k);const [x,y]=pick(dayIdx(d));
    arch+=`<div class="arch-item"><span>${fmt(d)}<br><small class="hint">${esc(plain(x.hook))} · ${esc(plain(y.hook))}</small></span><button class="btn sm" data-day="${dayIdx(d)}">افتحي</button></div>`;}
  $('#page-today').innerHTML=`<h1>سكريبت اليوم</h1><p class="sub">${fmt(now)} · واحد للمتجر وواحد للمجتمع</p>
   <h2>🌸 للمتجر</h2>${card(a)}<h2>🎓 للمجتمع المحاسبي</h2>${card(b)}
   <div class="card"><details class="arch"><summary>📂 الأرشيف (آخر ١٤ يوم)</summary>${arch}</details><div id="archOut"></div></div>
   <div class="card"><details class="arch"><summary>📚 المكتبة كاملة (${SCRIPTS.store.length+SCRIPTS.community.length} سكريبت)</summary><div id="libList"></div></details></div>`;
  $$('#page-today [data-day]').forEach(btn=>btn.onclick=()=>{const [x,y]=pick(+btn.dataset.day);$('#archOut').innerHTML=card(x)+card(y);$('#archOut').scrollIntoView({behavior:'smooth'});});
  const all=[...SCRIPTS.store,...SCRIPTS.community];
  $('#libList').innerHTML=all.map((s,j)=>`<div class="arch-item"><span>${esc(plain(s.hook))}<br><small class="hint">${esc(TH[s.theme].label)}</small></span><button class="btn sm" data-lib="${j}">افتحي</button></div>`).join('')+'<div id="libOut"></div>';
  $$('#libList [data-lib]').forEach(btn=>btn.onclick=()=>{$('#libOut').innerHTML=card(all[+btn.dataset.lib]);$('#libOut').scrollIntoView({behavior:'smooth'});});
}

/* ---------- script → style (only where it's obvious) ---------- */
const STYLE_PICK={
 'تنبيه المي':{style:'notifs',notifs:[{t:'Glow Up 365',b:'صباح الخير، أول كاسة مي إلك',time:'٩:٠٠ ص'},{t:'Glow Up 365',b:'صار وقت الكاسة الثانية',time:'١١:٠٠ ص'},{t:'Glow Up 365',b:'لا تنسي كاستك، جسمك بيستاهل',time:'١:٠٠ م'},{t:'Glow Up 365',b:'باقيلك ٣ كاسات بس لهدف اليوم',time:'٤:٠٠ م'}]},
 'تنبيهات الصلاة':{style:'notifs',notifs:[{t:'صلاة الفجر',b:'حان وقت صلاة الفجر',time:'٥:٠٢ ص'},{t:'صلاة الظهر',b:'حان وقت صلاة الظهر',time:'١١:٣٨ ص'},{t:'صلاة العصر',b:'حان وقت صلاة العصر',time:'٢:٤١ م'},{t:'صلاة المغرب',b:'حان وقت صلاة المغرب',time:'٥:٠٦ م'},{t:'صلاة العشاء',b:'حان وقت صلاة العشاء',time:'٦:٢٧ م'}]},
 'روتين البشرة':{style:'notifs',notifs:[{t:'روتين الصباح',b:'غسول، مرطب، واقي شمس',time:'٨:٠٠ ص'},{t:'تذكير',b:'جددي واقي الشمس',time:'١:٠٠ م'},{t:'روتين المسا',b:'نظفي بشرتك قبل النوم',time:'١٠:٠٠ م'}]},
 'روتين الشعر':{style:'notifs',notifs:[{t:'روتين الشعر',b:'اليوم يوم الزيت',time:'٧:٠٠ م'},{t:'روتين الشعر',b:'ماسك الأسبوع',time:'٨:٠٠ م'},{t:'روتين الشعر',b:'لا تنسي الترطيب',time:'٩:٠٠ م'}]},
 'عداد اليوم':{style:'counter',counters:[{to:'100',suf:'%',label:'إنجاز يومك'},{to:'',suf:'',label:''},{to:'',suf:'',label:''}]},
 'عادة جديدة':{style:'check',ckTitle:'عادة جديدة',ckItems:'اختاري عادة وحدة\nسجليها بقسم العادات\nعلّمي عليها كل يوم\nوشوفي سلسلتك عم تطول',ckBlur:true},
 'يوم هادي':{style:'check',ckTitle:'الأساسيات بس',ckItems:'مي\nصلاة\nعناية\nعادة',ckBlur:true},
 'وِرد اليوم':{style:'check',ckTitle:'وِرد اليوم',ckItems:'فتحت المصحف\nقرأت وِردي\nراجعت اللي حفظته\nعلّمت ✓',ckBlur:true},
 'تعلّمي على الإنجاز':{style:'check',ckTitle:'إنجازي',ckItems:'وِرد اليوم\nالمراجعة\nالحفظ الجديد',ckBlur:true},
 'دفتر البيع':{style:'ba',baMode:'text',baL1:'الورقة',baL2:'البوصلة',baBefore:'الورقة بتضيع\nالحساب بيلخبط\nآخر الشهر بتدوري',baAfter:'كل بيعة إلها مكان\nالمصاريف جنبها\nالأرقام جاهزة'}
};
/* ---------- reel maker ---------- */
const PRESETS={ // «ستايل المنتج»: one tap = colours + fonts + end card + CTA
 glow:{title:'Tajawal',body:'Tajawal'}, compass:{title:'Lalezar',body:'Cairo'}, methaq:{title:'Amiri',body:'Almarai'}, tools:{title:'Cairo',body:'Cairo'}, portal:{title:'Cairo',body:'Cairo'}};
const TAGS={glow:['#روتين','#تنظيم','#glowup','#عادات_يومية','#روتين_يومي'],compass:['#مشاريع_صغيرة','#تنظيم','#محاسبة_بسيطة','#بيع_اونلاين'],
 methaq:['#حفظ_القرآن','#ورد_يومي','#تنظيم','#مراجعة_القرآن'],portal:['#تدقيق','#مكاتب_التدقيق','#محاسبة']};
function toolTag(t){return /معلم|ذكي|اسأل|سؤال/.test(t)?'#المعلم_الذكي':/معيار|معايير|IFRS/i.test(t)?'#معايير_المحاسبة':/دورة|قيد|قيود/.test(t)?'#الدورة_المحاسبية':/نسب|نسبة/.test(t)?'#النسب_المالية':'#أدوات_المحاسبة';}
const ReelUI=(function(){
  const KEY='hs_reel_v5', LEGACY_KEY='hs_reel_v1', MKEY='hs_reel_media_v1', DKEY='hs_drafts_v1', DPRE='hs_draft_';
  const def={
    theme:'glow',
    tag:TH.glow.tag,
    hook:TH.glow.defaultHook,
    lines:TH.glow.defaultLines,
    hookSec:2.2, lineSec:2.6,
    frame:true, frameMode:'phone', laptopFit:'scroll', cursor:true,
    mascot:'glowup', charMode:'peek', charPose:'auto', introScene:'none',
    textStyle:'pill', transition:'zoom', textPos:'top',
    endInteractive:true, endPill:TH.glow.endPill, endKeyword:TH.glow.endKeyword,
    endName:TH.glow.name, endSub:'', cta:TH.glow.cta, cta2:TH.glow.cta2,
    endConfirm:TH.glow.endConfirm, endBio:TH.glow.endBio,
    handle:'', credit:false,
    aiClipSec:4.5, aiClipMuted:true,
    map:[], style:'classic',
    clock:'9:41', date:'الإثنين، ٢ تشرين الثاني',
    notifs:[{t:'Glow Up 365',b:'صباح الخير، أول كاسة مي إلك اليوم',time:'الآن'},{t:'صلاة الظهر',b:'حان وقت صلاة الظهر',time:'الآن'},{t:'Glow Up 365',b:'باقيلك ٣ كاسات بس',time:'الآن'}],
    spots:[], baMode:'text',
    baBefore:'بنسى أشرب مي\nبتفوتني الصلاة بزحمة اليوم\nروتيني كل يوم غير',
    baAfter:'تنبيه لكل كاسة\nتذكير بوقت كل صلاة\nروتين ثابت وهادي',
    baL1:'قبل', baL2:'بعد',
    ckTitle:'روتين اليوم', ckItems:'شربت ٨ كاسات مي\nصليت كل صلاة بوقتها\nروتين البشرة\nعادة جديدة', ckBlur:true,
    counters:[{to:'100',suf:'%',label:'إنجاز يومك'},{to:'66',suf:'يوم',label:'لتصير العادة جزء منك'},{to:'',suf:'',label:''}],
    text:{title:'Tajawal',body:'Tajawal',hook:1,line:1,end:1},
    colors:{text:'',accent:'',bg0:'',bg1:''},
    cv:{pill:'',name:'',sub:'',l1:'',l2:''}, cvEdited:{},
    capText:'', capEdited:false, draftId:null,
    // v10: كلمات متزامنة · جوال بإيد · ضغطات · كتابة آلية
    kcOverlay:false, kcSrc:'script', kcText:'', kcStyle:'auto', kcTimes:null, kcSig:'',
    skin:'ml', taps:[], tapStyle:'finger',
    tw:{on:false,text:'كيف أرتّب يومي؟',kind:'search',where:'screen',x:0.5,y:0.16,t0:0.8,cps:14},
    dmZoom:{on:false,x:0.5,y:0.4,from:2,to:4.5,k:1.7}
  };

  const STYLE_LBL={classic:'مدة كل سطر',notifs:'المسافة بين التنبيهات',zoom:'مدة كل نقطة',ba:'مدة كل جهة',check:'مدة كل بند',counter:'مدة كل عدّاد',kinetic:'مدة كل جملة',voice:'(بيمشي على الصوت)',demo:'مدة كل صورة'};
  const clone=o=>JSON.parse(JSON.stringify(o));

  function normalize(o){
    const x=Object.assign(clone(def),o||{});
    ['text','colors','cv','tw','dmZoom'].forEach(k=>x[k]=Object.assign(clone(def[k]),(o&&o[k])||{}));
    if(!TH[x.theme]) x.theme='glow';
    if(!Array.isArray(x.taps)) x.taps=[];
    x.cvEdited=Object.assign({},(o&&o.cvEdited)||{});
    const th=TH[x.theme]||TH.glow;
    if(o && !o.frameMode) x.frameMode = o.frame===false ? 'card' : (th.frameMode||'phone');
    if(o && !o.mascot) x.mascot = th.mascot||'none';
    if(x.charPose!=='auto' && x.charPose!=='point') x.charPose = 'auto';
    if(!['none','coffee','skincare','journal','custom'].includes(x.introScene)) x.introScene = 'none';
    if(o && !o.textStyle) x.textStyle = 'pill';
    if(o && o.endInteractive===undefined) x.endInteractive = !!th.endInteractive;
    if(x.theme==='tools'){ x.endInteractive=false; x.credit=false; }
    return x;
  }

  let saved=null;
  try{ saved=JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){}
  if(!saved){ try{ saved=JSON.parse(localStorage.getItem(LEGACY_KEY)||'null'); }catch(e){} }
  let st=normalize(saved);
  let media=[], coverImg=null, aiClip=null, introCustomImg=null;
  let voice=null, music=null, voiceNudge=[], musicVol=0.35, prevAudio=null; // v9 voiceover (in memory only, not saved in drafts)
  let built=false, playing=false, busy=false, raf=0, activeScene='body';

  function store(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
  let dT=0;
  const save=()=>{st._dirty=true; if(!store(KEY,JSON.stringify(st))) quotaWarn(); laterDraft(1500);};
  function laterDraft(ms){clearTimeout(dT); const id=st.draftId; if(id) dT=setTimeout(()=>{if(st.draftId===id) writeDraft(id,false);},ms);}
  let warned=0; function quotaWarn(){if(Date.now()-warned>20000){warned=Date.now();toast('الذاكرة مليانة 😅 احذفي مسودات قديمة من «مسوداتي»');}}

  function isDefaultText(val, field){
    const v=String(val||'').trim();
    if(!v) return true;
    return Object.values(TH).some(t=>String(t[field]||'').trim()===v);
  }

  function themeDefaults(t, forceCopy){
    const th=TH[t]||TH.glow, p=PRESETS[t]||(th.font?{title:th.font.title,body:th.font.body}:(PRESETS[th.base]||PRESETS.tools));
    const prevHookDefault=isDefaultText(st.hook,'defaultHook');
    const prevLinesDefault=isDefaultText(st.lines,'defaultLines');
    st.theme=t;
    st.tag=th.tag;
    st.mascot=th.mascot||'none';
    st.charPose='auto';
    st.frameMode=th.frameMode||'phone';
    st.frame=(st.frameMode==='phone');
    st.textStyle=th.textStyle||'pill';
    st.cursor=(st.frameMode==='laptop'||st.frameMode==='card');
    st.endInteractive=!!th.endInteractive && t!=='tools';
    st.endPill=th.endPill||th.name;
    st.endKeyword=t==='tools'?'':(th.endKeyword||'');
    st.endName=th.name;
    st.endSub=th.sub||'';
    st.cta=th.cta;
    st.cta2=th.cta2;
    st.endConfirm=th.endConfirm||'';
    st.endBio=th.endBio||'';
    st.handle=th.handle||'';
    st.credit=false;
    st.text.title=p.title; st.text.body=p.body;
    st.colors={text:'',accent:'',bg0:'',bg1:''};
    ['name','sub','l1','l2'].forEach(k=>delete st.cvEdited[k]);
    if(forceCopy || prevHookDefault){ st.hook=th.defaultHook||st.hook; delete st.cvEdited.pill; }
    if(forceCopy || prevLinesDefault){ st.lines=th.defaultLines||st.lines; }
    st.capEdited=false;
  }

  const sl=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
  function lines(){return st.lines.split('\n').map(s=>s.trim()).filter(Boolean);}
  function cfg(){
    const L=lines();
    const isTools=(st.theme==='tools');
    return {
      theme:st.theme, tag:st.tag, hook:st.hook.trim()||' ', lines:L,
      hookSec:+st.hookSec, lineSec:+st.lineSec,
      endSec:(st.endInteractive&&!isTools)?4.2:3.4,
      frame:st.frameMode==='phone',
      frameMode:st.frameMode||'phone',
      laptopFit:st.laptopFit||'scroll',
      cursor:!!st.cursor,
      mascot:st.mascot||'none',
      charMode:st.charMode||'peek',
      charPose:st.charPose||'auto',
      introScene:st.introScene||'none',
      introCustomImg:introCustomImg,
      textStyle:st.textStyle||'pill',
      transition:st.transition||'zoom',
      textPos:st.textPos||'top',
      endInteractive:!!st.endInteractive && !isTools,
      endPill:st.endPill||st.endName,
      endKeyword:isTools?'':(st.endKeyword||''),
      endName:st.endName, endSub:st.endSub,
      cta:st.cta, cta2:st.cta2,
      endConfirm:st.endConfirm||'',
      endBio:st.endBio||'',
      handle:st.handle||'',
      credit:!isTools && !!st.credit,
      aiClip:aiClip, aiClipSec:+st.aiClipSec||4.5,
      text:st.text, colors:st.colors,
      style:st.style||'classic', mediaList:media,
      clock:st.clock, date:st.date,
      notifs:(st.notifs||[]).filter(n=>n&&(n.t||n.b)),
      spots:st.spots||[], baMode:st.baMode,
      baBefore:sl(st.baBefore), baAfter:sl(st.baAfter), baL1:st.baL1, baL2:st.baL2,
      ckTitle:(st.ckTitle||'').trim(), ckItems:sl(st.ckItems), ckBlur:!!st.ckBlur,
      counters:st.counters||[],
      voice:voice?{buffer:voice.buffer,dur:voice.dur,env:voice.env,nudges:voiceNudge}:null,
      music:music?{buffer:music.buffer,dur:music.dur,vol:musicVol}:null,
      kc:kcCfg(), skin:st.skin||'ml', taps:st.taps||[], tapStyle:st.tapStyle||'finger', tw:st.tw, dmZoom:st.dmZoom,
      mediaFor:i=>{const v=st.map[i]; if(v==='none') return null; const n=(v===undefined||v===''||v===null)?(media.length?i%media.length:-1):+v; return media[n]||null;}
    };
  }

  function kcSource(){ return (st.kcSrc==='custom'&&String(st.kcText||'').trim())?st.kcText:[st.hook,st.lines].join('\n'); }
  function kcCfg(){ const text=kcSource(); const sig=ReelFX.captionSig(text); return {text,style:st.kcStyle||'auto',overlay:!!st.kcOverlay,times:(st.kcTimes&&st.kcSig===sig)?st.kcTimes:null}; }

  /* ---------- media persistence ---------- */
  function shrink(m){ if(m.kind!=='image') return null; if(m.d) return m.d;
    const k=Math.min(1,640/m.w,3600/m.h); const c=document.createElement('canvas'); c.width=Math.max(1,Math.round(m.w*k)); c.height=Math.max(1,Math.round(m.h*k));
    const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(m.el,0,0,c.width,c.height); m.d=c.toDataURL('image/jpeg',0.72); return m.d;}
  function packMedia(){return {list:media.map(m=>m.kind==='image'?{k:'i',d:shrink(m),n:m.name}:{k:'v',n:m.name}),cover:coverImg?shrink(coverImg):null,introCustom:introCustomImg?shrink(introCustomImg):null};}
  function fromData(d,name){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res({kind:'image',el:im,w:im.naturalWidth,h:im.naturalHeight,url:d,d,name:name||'صورة'});im.onerror=rej;im.src=d;});}
  async function unpackMedia(p){ const out=[]; let lostVideo=0; for(const it of (p&&p.list)||[]){ if(it.k==='i'&&it.d){try{out.push(await fromData(it.d,it.n));}catch(e){}} else lostVideo++; }
    let cov=null; if(p&&p.cover){try{cov=await fromData(p.cover,'غلاف');}catch(e){}} let ic=null; if(p&&p.introCustom){try{ic=await fromData(p.introCustom,'مشهد المقدمة');}catch(e){}} return {out,cov,ic,lostVideo};}
  function saveMedia(){ const p=packMedia(); if(!store(MKEY,JSON.stringify(p))){ if(!store(MKEY,JSON.stringify({list:[],cover:null}))) quotaWarn(); else toast('الصور كبيرة على الذاكرة، شغلك محفوظ بدونها'); } laterDraft(1500); }

  /* ---------- drafts ---------- */
  function drafts(){try{return JSON.parse(localStorage.getItem(DKEY)||'[]');}catch(e){return [];}}
  function setDrafts(a){return store(DKEY,JSON.stringify(a));}
  function draftName(x){return plain((x.hook||'').split('\n')[0]).slice(0,40)||'ريلز بدون اسم';}
  function writeDraft(id,announce,name){
    const L=drafts(); let d=L.find(x=>x.id===id);
    if(!d){d={id,name:name||draftName(st),theme:st.theme,style:st.style||'classic',at:Date.now()}; L.unshift(d);}
    else {if(name) d.name=name; d.theme=st.theme; d.style=st.style||'classic'; d.at=Date.now();}
    let body={st:clone(st),media:packMedia()}; delete body.st._dirty;
    let res='ok';
    if(!store(DPRE+id,JSON.stringify(body))){ body.media={list:[],cover:null}; d.noimg=true; res=store(DPRE+id,JSON.stringify(body))?'noimg':'full'; }
    else delete d.noimg;
    if(res==='full'){ if(announce) quotaWarn(); return 'full'; }
    L.sort((a,b)=>b.at-a.at); setDrafts(L); renderDrafts();
    if(announce) toast(res==='noimg'?'انحفظت المسودة (بدون الصور عشان المساحة) 💾':'انحفظت المسودة 💾');
    return res;
  }
  const newId=()=>'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  const clean=()=>{delete st._dirty; store(KEY,JSON.stringify(st));};
  function stash(){ clearTimeout(dT); if(!st._dirty) return; if(st.draftId) writeDraft(st.draftId,false); else { const id=newId(); st.draftId=id; writeDraft(id,false); } }
  async function openDraft(id){ let b=null; try{b=JSON.parse(localStorage.getItem(DPRE+id)||'null');}catch(e){} if(!b){toast('ما لقيت هالمسودة');return;}
    stash(); st=normalize(b.st); st.draftId=id; const u=await unpackMedia(b.media); media=u.out; coverImg=u.cov; introCustomImg=u.ic||null; aiClip=null; save(); saveMedia(); clean(); fill(); draw();
    toast(u.lostVideo?'انفتحت المسودة (ارفعي الفيديو تاني)':'انفتحت المسودة ✅');}
  function dupDraft(id){ const L=drafts(), d=L.find(x=>x.id===id); const raw=localStorage.getItem(DPRE+id); if(!d||!raw) return;
    const nid=newId(); if(!store(DPRE+nid,raw)){quotaWarn();return;}
    L.unshift({id:nid,name:d.name+' (نسخة)',theme:d.theme,style:d.style,at:Date.now()}); setDrafts(L); renderDrafts(); toast('انعملت نسخة ⧉');}
  function delDraft(id){ if(!confirm('أكيد بدك تحذفي هالمسودة؟')) return; localStorage.removeItem(DPRE+id); setDrafts(drafts().filter(x=>x.id!==id));
    if(st.draftId===id){st.draftId=null;save();} renderDrafts(); toast('انحذفت');}
  function renderDrafts(){ const L=drafts(), box=$('#draftList'); if(!box) return; $('#draftCount').textContent=L.length?`(${L.length})`:'';
    if(!L.length){box.innerHTML='<p class="hint" style="margin:6px 0 0">ما في مسودات محفوظة لسا. اضغطي «احفظي مسودة» بأي وقت.</p>'; return;}
    const fdt=t=>new Date(t).toLocaleDateString('ar-JO',{day:'numeric',month:'short'});
    box.innerHTML=L.map(d=>`<div class="dr ${d.id===st.draftId?'cur':''}"><span class="drn">${esc(d.name)}<br><small class="hint">${esc((TH[d.theme]||TH.glow).short||'')+' · '+fdt(d.at)}${d.noimg?' · بدون صور':''}</small></span>
      <span class="drb"><button class="btn sm" data-do="open" data-id="${d.id}">افتحي</button><button class="btn sm" data-do="dup" data-id="${d.id}" title="نسخة">⧉</button><button class="btn sm" data-do="del" data-id="${d.id}" title="حذف">🗑</button></span></div>`).join('');
    $$('#draftList [data-do]').forEach(b=>b.onclick=()=>({open:openDraft,dup:dupDraft,del:delDraft}[b.dataset.do])(b.dataset.id));}

  /* ---------- cover helpers ---------- */
  function cvAuto(k){const th=TH[st.theme]||TH.glow; return k==='pill'?st.hook.replace(/\s+/g,' ').trim():k==='name'?th.coverName:k==='sub'?th.coverSub:k==='l1'?th.coverL1:th.coverL2;}
  const cvVal=k=>st.cvEdited[k]?st.cv[k]:cvAuto(k);
  function cvObj(){const firstImg=media.find(m=>m.kind==='image')||null; return {pill:cvVal('pill'),name:cvVal('name'),sub:cvVal('sub'),l1:cvVal('l1'),l2:cvVal('l2'),img:coverImg||firstImg};}
  let cvT=0; function scheduleCover(){clearTimeout(cvT);cvT=setTimeout(drawCoverPreview,120);}
  async function drawCoverPreview(){const c=$('#cvc'); if(!c) return; const conf=cfg(); await Reel.ensureFonts(conf); Reel.drawCover(c.getContext('2d'),conf,cvObj());}

  /* ---------- auto-caption ---------- */
  function bodyLines(){const s=st.style;
    if(s==='notifs') return (st.notifs||[]).map(n=>n.b).filter(Boolean);
    if(s==='zoom') return (st.spots||[]).map(p=>p.cap).filter(Boolean);
    if(s==='ba') return sl(st.baAfter);
    if(s==='check') return sl(st.ckItems);
    if(s==='counter') return (st.counters||[]).filter(c=>c.to).map(c=>c.to+(c.suf||'')+' '+c.label);
    return lines();}
  function autoCaption(){
    const hook=plain(st.hook).trim(); const b=bodyLines().map(plain); let mid=b.slice(0,2).join('\n');
    if(mid.replace(/\s+/g,'')===hook.replace(/\s+/g,'')) mid=b.slice(2,4).join('\n');
    let tags=(TAGS[st.theme]||TAGS[(TH[st.theme]||{}).base]||[]).slice(0,4);
    if(st.theme==='tools') tags=['#محاسبة','#طلاب_المحاسبة',toolTag([st.hook,st.lines,st.endName,st.tag,b.join(' ')].join(' '))];
    const ctaLine = st.theme==='tools'
      ? [plain(st.cta), st.endBio||'الرابط بالبايو ✨', st.handle||'@pro.accounting.tools'].filter(Boolean).join('\n')
      : [plain(st.cta), plain(st.cta2)].filter(Boolean).join('\n');
    return [hook,mid,ctaLine,tags.join(' ')].filter(x=>x&&x.trim()).join('\n\n');
  }
  function updateCaption(){const t=$('#capTxt'); if(!t) return; if(!st.capEdited){st.capText=autoCaption(); if(document.activeElement!==t) t.value=st.capText;} }

  function sceneTime(tl, name){
    const ai=tl.segs.find(s=>s.type==='aiIntro');
    const hook=tl.segs.find(s=>s.type==='hook');
    const end=tl.segs[tl.segs.length-1];
    if(name==='ai' && ai) return ai.t0 + Math.min(1.0, (ai.t1-ai.t0)*0.4);
    if(name==='hook' && hook) return hook.t0 + Math.min(1.1, (hook.t1-hook.t0)*0.55);
    if(name==='end' && end) return end.t0 + (st.endInteractive&&st.theme!=='tools' ? 2.35 : 1.4);
    if(tl.style){
      const body=tl.segs.find(s=>s.type==='body');
      return body ? body.t0 + (body.t1-body.t0)*0.6 : 1.2;
    }
    const lineSeg=tl.segs.find(s=>s.type==='line');
    return lineSeg ? lineSeg.t0 + (lineSeg.t1-lineSeg.t0)*0.48 : (hook ? hook.t0+1.0 : 1.0);
  }

  function updateSmartFitBadge(){
    const box=$('#smartFitInfo'); if(!box) return;
    if(st.frameMode!=='laptop'){ box.innerHTML=''; return; }
    const first=media[0];
    if(!first){
      box.innerHTML='<span class="badge-smart">💻 ذكي تلقائيًا: يملأ صور اللابتوب العريضة، ويرتّب سكرين شوت التلفون بدون تمطيط</span>';
      return;
    }
    const isPort=(first.w/Math.max(1,first.h))<1.12;
    box.innerHTML = isPort
      ? `<span class="badge-smart">📱 تم اكتشاف لقطة تلفون (${first.w}×${first.h}) — مضبطة تلقائيًا بدون أي تمطيط ✨</span>`
      : `<span class="badge-smart">💻 لقطة عريضة (${first.w}×${first.h}) — معبّاة كامل شاشة اللابتوب بنظافة ✨</span>`;
  }

  function build(){
    const p=$('#page-reel');
    p.innerHTML=`<div>
      <div class="hrow"><h1>صانع الريلز</h1><button class="btn sm help" id="helpBtn" aria-label="تعليمات">ⓘ تعليمات</button></div>
      <p class="sub">اختاري البراند بكبسة وحدة، عدّلي الكلام والشخصية، وارفعي اللقطات — شغلك محفوظ لحاله 💾</p>

      <!-- 1. Brand Smart Presets -->
      <div class="card">
        <label class="f" style="margin-top:0">١. اختاري البراند <span class="hint">(كبسة وحدة: الألوان + الشخصية + الخاتمة + الكبسولة)</span></label>
        <div class="presets-v5" id="presetsMain"></div>
        <div class="presets-more" id="presetsMore"></div>
        <div class="presets-more" id="presetsCustom"></div>
        <div class="ai-slot" id="themeBox">
          <b style="font-size:13.5px">🎨 بوكس الثيم <span class="hint">(اكتبي وصف بالعربي أو English، وبطلعلك ثيم كامل)</span></b>
          <div class="th-in"><input type="text" id="thDesc" placeholder="مثلًا: وردي ناعم فخم"><button type="button" class="btn sm main" id="thGen">✨ اعمليلي</button></div>
          <div class="th-ideas" id="thIdeas"></div>
          <div class="th-prev" id="thPrevBox" hidden>
            <canvas id="thPrev" width="216" height="384"></canvas>
            <div class="th-meta"><b id="thPrevName"></b><div class="chips" id="thPrevChips"></div><p class="hint" id="thPrevInfo" style="margin:6px 0 0"></p>
              <div class="row"><button type="button" class="btn sm" id="thReroll">🎲 جربي غيره</button><button type="button" class="btn sm main" id="thSave">💾 احفظي واستعملي</button></div></div>
          </div>
        </div>
      </div>

      <!-- 2. Hook, Script & Text Style -->
      <div class="card">
        <label class="f" style="margin-top:0">٢. الهوك والكلام <span class="hint">(حطي الكلمة بين [أقواس] أو *نجمتين* لتطلع بكبسولة ملوّنة)</span></label>
        <textarea id="hook" rows="2"></textarea>
        <div id="linesWrap"><label class="f" id="linesLbl">الكلام سطر سطر <span class="hint">(كل سطر مشهد مستقل)</span></label>
        <textarea id="lines" rows="4"></textarea></div>
        <label class="f">الشارة الصغيرة فوق</label><input type="text" id="tag">

        <div class="ai-slot" id="voiceSlot">
          <div class="ai-row">
            <b style="font-size:13.5px">🎙️ التعليق الصوتي <span class="hint">(اختياري — الريل بيمشي على طول صوتك)</span></b>
            <button type="button" class="btn sm" id="voiceClear" hidden>حذف الصوت</button>
          </div>
          <label class="upload" for="voiceFile" style="margin-top:8px;padding:10px" id="voiceLbl">ارفعي الصوت 🎙️</label>
          <input type="file" id="voiceFile" accept="audio/*,.mp3,.wav,.m4a" hidden>
          <button type="button" class="btn rec-btn" id="micBtn">🔴 أو سجّلي بصوتك هون</button>
          <div id="voiceMeta" hidden>
            <p class="hint" style="margin:8px 0 0">كل سطر بياخد من الصوت على قد طوله، والخاتمة بتبلش لما يخلص الصوت ✨</p>
            <div class="row" style="margin-top:8px"><button type="button" class="btn sm" id="voiceTimeBtn">⏱ تعديل التوقيت</button></div>
            <div id="voiceTiming" hidden style="margin-top:8px"></div>
          </div>
          <div class="kc-box" id="kcBox">
            <b style="font-size:13.5px">🔤 كلمات متزامنة مع الصوت</b>
            <p class="hint" id="kcHint" style="margin:4px 0 0"></p>
            <div class="toggle" id="kcOverlayRow"><span>اعرضي الكلمات فوق الفيديو <span class="hint">(بـ«كلام متحرك» و«ديمو جوال» بتطلع لحالها)</span></span><input type="checkbox" id="kcOverlay"></div>
            <label class="f">الكلام اللي بينحكى</label>
            <div class="seg" id="kcSrcSeg"><button type="button" class="sm" data-kcsrc="script">من السكريبت</button><button type="button" class="sm" data-kcsrc="custom">نص خاص</button></div>
            <textarea id="kcText" rows="4" hidden placeholder="كل سطر جملة. الكلمة المهمة بين *نجمتين* بتطلع أكبر وبلون مميز"></textarea>
            <label class="f">حركة الكلمات</label>
            <div class="kc-chips" id="kcStyles"></div>
            <label class="f">التوقيت</label>
            <div class="seg wrap"><button type="button" id="kcAuto">🤖 تلقائي</button><button type="button" id="kcTapBtn">👆 تزامن بالضغط</button><button type="button" id="kcListBtn">📝 كلمة كلمة</button></div>
            <div id="kcTap" class="kc-tap" hidden>
              <p class="hint" style="margin:0">اضغطي «ابدئي»، وبعدين اضغطي الزر الكبير مع <b>بداية</b> كل كلمة بتسمعيها 👆</p>
              <button type="button" class="btn main" id="kcTapGo" style="width:100%;margin-top:8px">▶ ابدئي</button>
              <button type="button" class="kc-hit" id="kcTapHit" disabled>…</button>
              <p class="hint" id="kcTapInfo" style="text-align:center;margin:4px 0 0"></p>
            </div>
            <div id="kcList" class="kc-list" hidden></div>
          </div>
          <div class="ai-row" style="margin-top:12px">
            <b style="font-size:13.5px">🎵 موسيقى خلفية <span class="hint">(اختياري — بتوطى لحالها وقت الكلام)</span></b>
            <button type="button" class="btn sm" id="musicClear" hidden>حذف الموسيقى</button>
          </div>
          <label class="upload" for="musicFile" style="margin-top:8px;padding:10px" id="musicLbl">⬆️ ارفعي موسيقى (mp3 / m4a / wav)</label>
          <input type="file" id="musicFile" accept="audio/*,.mp3,.wav,.m4a" hidden>
          <div id="musicMeta" hidden>
            <label class="f" style="margin-top:8px">علو الموسيقى</label>
            <div class="range"><input type="range" id="musicVol" min="0" max="1" step="0.05"><output id="musicVolO"></output></div>
          </div>
        </div>

        <label class="f">ستايل وحركة النص</label>
        <div class="seg wrap" id="textStyleSeg">
          <button type="button" data-ts="pill">🏷️ الكبسولة الملوّنة</button>
          <button type="button" data-ts="word">✨ كلمة بكلمة</button>
          <button type="button" data-ts="card">🃏 كرت عائم</button>
          <button type="button" data-ts="classic">🖋️ ناعم كلاسيكي</button>
        </div>

        <div class="two">
          <div>
            <label class="f">انتقال المشاهد</label>
            <div class="seg" id="transSeg">
              <button type="button" class="sm" data-tr="zoom">زووم</button>
              <button type="button" class="sm" data-tr="slide">انزلاق</button>
              <button type="button" class="sm" data-tr="fade">تلاشي</button>
            </div>
          </div>
          <div>
            <label class="f">مكان النص <span class="hint">(آمن)</span></label>
            <div class="seg" id="posSeg">
              <button type="button" class="sm" data-tp="top">فوق</button>
              <button type="button" class="sm" data-tp="center">وسط</button>
              <button type="button" class="sm" data-tp="bottom">تحت</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. 3D Mascots + Appearance Mode + AI Intro Clip -->
      <div class="card">
        <label class="f" style="margin-top:0">٣. الشخصية الثلاثية وكليب الـ AI</label>
        <div class="mascot-grid" id="mascotGrid"></div>

        <div id="charModeWrap">
          <label class="f">نمط ظهور الشخصية</label>
          <div class="seg" id="charModeSeg">
            <button type="button" class="sm" data-cm="peek">👋 إطلالة من الزاوية</button>
            <button type="button" class="sm" data-cm="presenter">🎤 تقديم ومشاهد</button>
            <button type="button" class="sm" data-cm="medallion">⭕ بورتريه دائري</button>
          </div>
          <label class="f" style="margin-top:10px">وضعية الشخصية <span class="hint">(تلقائي بين المشاهد أو تأشير)</span></label>
          <div class="pose-chips" id="charPoseSeg">
            <button type="button" class="sm" data-cp="auto">تغيير تلقائي ✨</button>
            <button type="button" class="sm" data-cp="point">تأشير</button>
          </div>
          <p class="hint pose-note" id="charPoseNote" hidden>متوفّر بوضعية التأشير</p>
        </div>

        <div class="scene-slot" id="introSceneWrap">
          <div class="scene-hdr">
            <label class="f" style="margin:0">🎬 مشهد المقدمة <span class="hint">(خلفيات لايف ستايل 3D)</span></label>
            <button type="button" class="btn sm" id="introCustomClear" hidden>حذف المشهد</button>
          </div>
          <div class="scene-grid" id="introSceneGrid"></div>
          <input type="file" id="introCustomFile" accept="image/*" hidden>
        </div>

        <div class="ai-slot">
          <div class="ai-row">
            <b style="font-size:13.5px">🎥 كليب AI للمقدمة <span class="hint">(اختياري — Kling / Hedra)</span></b>
            <button type="button" class="btn sm" id="aiClearBtn" hidden>حذف الكليب</button>
          </div>
          <label class="upload" for="aiFile" style="margin-top:8px;padding:10px" id="aiUploadLbl">⬆️ ارفعي كليب AI قصير (.mp4 / .mov) يشتغل كمشهد أول</label>
          <input type="file" id="aiFile" accept="video/*" hidden>
          <div id="aiMeta" hidden>
            <label class="f" style="margin-top:8px">مدة كليب المقدمة</label>
            <div class="range"><input type="range" id="aiClipSec" min="2" max="10" step="0.5"><output id="aiClipSecO"></output></div>
            <div class="toggle" style="padding:4px 0"><span>🔊 تشغيل صوت الكليب بالمعاينة</span><input type="checkbox" id="aiUnmute"></div>
          </div>
        </div>
      </div>

      <!-- 4. Showcase Media & 3 Device Frames -->
      <div class="card" id="mediaCard">
        <label class="f" style="margin-top:0">٤. اللقطات وشكل العرض <span class="hint">(موبايل · لابتوب · كرت عائم · تصوير من فوق)</span></label>
        <div class="frame-grid" id="frameGrid">
          <button type="button" class="fr-btn" data-fm="phone"><b>📱</b><span>إطار موبايل</span><small>تمرير ناعم</small></button>
          <button type="button" class="fr-btn" data-fm="laptop"><b>💻</b><span>إطار لابتوب</span><small>تضبيط تلقائي</small></button>
          <button type="button" class="fr-btn" data-fm="card"><b>🃏</b><span>كرت عائم مكبّر</span><small>بدون إطار جهاز</small></button>
          <button type="button" class="fr-btn" data-fm="topdown"><b>✋📱</b><span>تصوير من فوق</span><small>التلفون بيدك</small></button>
          <button type="button" class="fr-btn" data-fm="hand"><b>🤳</b><span>جوال بإيد</span><small>إيد مرسومة بتتمايل</small></button>
        </div>
        <div id="skinWrap" hidden><label class="f">لون الإيد</label><div class="skins" id="skinSeg"></div></div>

        <div id="laptopFitWrap" hidden style="margin-top:10px">
          <label class="f" style="margin-top:4px">تضبيط صور التلفون داخل اللابتوب</label>
          <div class="seg" id="laptopFitSeg">
            <button type="button" class="sm" data-lf="scroll">📜 تمرير ناعم (Auto-Scroll)</button>
            <button type="button" class="sm" data-lf="fit">🖼️ توسيط أنيق (Fit + خلفية)</button>
          </div>
          <div id="smartFitInfo"></div>
        </div>

        <div class="toggle" id="cursorRow" style="margin-top:6px">
          <span>🖱️ سهم ماوس تفاعلي <span class="hint">(يمر ويكبس بلمعة لطيفة)</span></span>
          <input type="checkbox" id="cursor">
        </div>

        <label class="upload" for="files" style="margin-top:8px">📷 ارفعي صور أو فيديوهات لأداتك</label>
        <input type="file" id="files" accept="image/*,video/*" multiple hidden>
        <div class="media" id="media"></div>
        <div id="lmapWrap"></div>
      </div>

      <!-- Style-specific card (when non-classic style active) -->
      <div class="card" id="styleCard" hidden></div>

      <!-- 5. Collapsible: Interactive End Card -->
      <details class="card acc" id="endAcc" open>
        <summary>✨ ٥. الخاتمة التفاعلية</summary>
        <div class="acc-body">
          <div id="toolsRuleNotice" class="badge-warn" hidden>🧡 وضع المجتمع المحاسبي: بدون شريط تعليقات وبدون اسم شخصي — يعرض @pro.accounting.tools والرابط بالبايو فقط.</div>
          <div class="toggle" id="endInterRow">
            <span>💬 خاتمة تفاعلية <span class="hint">(كتابة الكلمة + نقرة السهم + تم ✓)</span></span>
            <input type="checkbox" id="endInteractive">
          </div>
          <label class="f">كبسولة البراند فوق</label><input type="text" id="endPill" placeholder="Glow Up 365">
          <label class="f">عنوان الخاتمة <span class="hint">(حطي الكلمة بين [أقواس] لتطلع بكبسولة)</span></label><input type="text" id="cta">
          <label class="f">السطر تحت العنوان</label><input type="text" id="cta2">
          <div id="endInterFields">
            <label class="f">الكلمة اللي بتنكتب بالتعليق</label><input type="text" id="endKeyword" placeholder="Glow أو بوصلة">
            <label class="f">رسالة التأكيد بعد النقرة</label><input type="text" id="endConfirm" placeholder="تم! الرابط بيوصلك عالخاص 🩷">
          </div>
          <label class="f">سطر الرابط بالبايو</label><input type="text" id="endBio" placeholder="أو من الرابط بالبايو ✨">
          <label class="f">الحساب <span class="hint">(مثل @pro.accounting.tools)</span></label><input type="text" id="handle" dir="ltr" placeholder="@">
        </div>
      </details>

      <!-- 6. Collapsible: Extra v4 Reel Styles -->
      <details class="card acc" id="stylesAcc">
        <summary>🎬 أنماط إضافية <span class="hint">(تنبيهات · زوم · قبل وبعد · قائمة · عدّاد)</span></summary>
        <div class="acc-body" style="padding-top:12px">
          <div class="styles" id="styles"></div>
        </div>
      </details>

      <!-- 7. Collapsible: Fonts, Colors & Timing -->
      <details class="card acc" id="textCard">
        <summary>🎨 الخطوط والألوان والمدة</summary>
        <div class="acc-body">
          <label class="f">مدة الهوك</label><div class="range"><input type="range" id="hookSec" min="1" max="4" step="0.1"><output id="hookSecO"></output></div>
          <label class="f" id="lineSecL">مدة كل سطر</label><div class="range"><input type="range" id="lineSec" min="1.5" max="5" step="0.1"><output id="lineSecO"></output></div>
          <div class="two"><div><label class="f">خط العناوين</label><select id="fTitle"></select></div><div><label class="f">خط الكلام</label><select id="fBody"></select></div></div>
          <div class="fprev" id="fprev"><b>روتينك اليومي</b><span>كل يوم خطوة صغيرة</span></div>
          <label class="f">حجم الهوك</label><div class="range"><input type="range" id="szHook" min="0.7" max="1.4" step="0.05"><output id="szHookO"></output></div>
          <label class="f">حجم الكلام والنقاط</label><div class="range"><input type="range" id="szLine" min="0.7" max="1.4" step="0.05"><output id="szLineO"></output></div>
          <label class="f">حجم الخاتمة</label><div class="range"><input type="range" id="szEnd" min="0.7" max="1.3" step="0.05"><output id="szEndO"></output></div>
          <div class="colors">
            <label><input type="color" id="cText"><span>لون الكلام</span></label>
            <label><input type="color" id="cAccent"><span>لون التمييز</span></label>
            <label><input type="color" id="cBg0"><span>الخلفية فوق</span></label>
            <label><input type="color" id="cBg1"><span>الخلفية تحت</span></label>
          </div>
          <button type="button" class="btn sm" id="resetColors" style="margin-top:10px">↺ رجّعي ألوان البراند</button>
        </div>
      </details>

      <!-- 8. Collapsible: Cover Customization -->
      <details class="card acc" id="coverCard">
        <summary>🖼 تخصيص غلاف الريل (Cover PNG)</summary>
        <div class="acc-body" style="padding-top:12px">
          <div class="covgrid">
            <div class="cvbox"><canvas id="cvc" width="1080" height="1920"></canvas><div class="igsafe" aria-hidden="true"><i class="t"></i><i class="b"></i><i class="r"></i></div></div>
            <div>
              <label class="f" style="margin-top:0">الهوك بالكبسولة</label><input type="text" id="cv_pill">
              <label class="f">اسم البراند الكبير</label><input type="text" id="cv_name">
              <label class="f">سطر صغير تحت الاسم</label><input type="text" id="cv_sub">
              <label class="f">السطر الأول</label><input type="text" id="cv_l1">
              <label class="f">السطر الثاني</label><input type="text" id="cv_l2">
            </div>
          </div>
          <label class="upload" for="cvFile" style="margin-top:10px">📷 سكرين شوت للغلاف <span class="hint" id="cvImgHint"></span></label><input type="file" id="cvFile" accept="image/*" hidden>
          <div class="row"><button type="button" class="btn main" id="coverBtn" style="flex:1">⬇ تحميل غلاف الريل PNG</button><button type="button" class="btn sm" id="cvReset">↺ تلقائي</button></div>
        </div>
      </details>

      <!-- 9. Collapsible: Drafts -->
      <details class="card acc drafts" id="draftsBox">
        <summary>📁 مسوداتي <span id="draftCount" class="hint"></span></summary>
        <div class="acc-body">
          <div id="draftList"></div>
          <div class="row"><button type="button" class="btn sm main" id="saveDraft">💾 احفظي مسودة</button><button type="button" class="btn sm" id="newReel">✨ ريلز جديد</button></div>
        </div>
      </details>
    </div>

    <!-- Sticky Preview & Export Panel -->
    <div class="preview-wrap"><div class="card">
      <div class="cvbox main"><canvas id="cv" width="1080" height="1920"></canvas><div class="igsafe" aria-hidden="true"><i class="t"><span>اسم الصفحة والوقت</span></i><i class="b"><span>اسمك والكابشن والصوت</span></i><i class="r"><span>❤️ 💬 ➤</span></i></div></div>
      <div class="scene-bar" id="sceneBar">
        <button type="button" data-sc="ai" id="scAiBtn" hidden>🎥 كليب AI</button>
        <button type="button" data-sc="hook">⚡ المقدمة</button>
        <button type="button" data-sc="body" class="on">📱 العرض</button>
        <button type="button" data-sc="end">✨ الخاتمة</button>
      </div>
      <div class="toggle sm"><span>📐 المنطقة الآمنة لإنستغرام <span class="hint">(معاينة فقط)</span></span><input type="checkbox" id="igSafe"></div>
      <div class="row" style="justify-content:center;margin-top:8px"><button type="button" class="btn sm" id="play" style="flex:1">▶ تشغيل المعاينة</button></div>
      <p class="hint" id="durInfo" style="text-align:center;margin:6px 0 0"></p>
      <button type="button" class="btn rose big" id="make" style="margin-top:10px">🎬 اصنعي الفيديو</button>
      <button type="button" class="btn cover-cta" id="coverBtn2">🖼 تحميل غلاف الريل PNG</button>
      <div class="bar" id="bar" hidden><i></i></div><p class="hint" id="status" style="text-align:center"></p>
      <div class="out" id="out"></div>
      <div class="capbox"><label class="f">✍️ الكابشن الجاهز <span class="hint">(بيتغير تلقائيًا)</span></label>
        <textarea id="capTxt" rows="6" dir="rtl"></textarea>
        <div class="row"><button type="button" class="btn main" id="capCopy" style="flex:1">📋 انسخي الكابشن</button><button type="button" class="btn sm" id="capReset" hidden>↺ تلقائي</button></div></div>
      <div class="note">خلي الشاشة مفتوحة أثناء تصنيع الفيديو (بياخد وقت الفيديو نفسه تقريبًا).</div>
    </div></div>`;

    // Build 3 main brand preset cards + secondary themes (Methaq & Portal)
    const mainBrands=['glow','compass','tools'];
    const avMap={glow:'assets/characters/glowup-bust.png',compass:'assets/characters/compass-bust.png',tools:'assets/characters/tools-bust.png'};
    $('#presetsMain').innerHTML=mainBrands.map(k=>{
      const t=TH[k];
      return `<button type="button" class="preset-btn" data-t="${k}" style="background:linear-gradient(155deg,${t.bg[0]},${t.bg[1]});color:${t.text}">
        <span class="av"><img src="${avMap[k]}" alt="${esc(t.short)}"></span>
        <b>${esc(t.label)}</b>
      </button>`;
    }).join('');
    $('#presetsMore').innerHTML=['methaq','portal'].map(k=>{
      const t=TH[k];
      return `<button type="button" class="th-sm" data-t="${k}" style="background:linear-gradient(155deg,${t.bg[0]},${t.bg[1]});color:${t.text}">${esc(t.emoji+' '+t.label)}</button>`;
    }).join('');

    // Build Mascot selector cards
    $('#mascotGrid').innerHTML=Object.values(Reel.MASCOTS).map(m=>`
      <button type="button" class="mc-btn" data-mc="${m.id}">
        <span class="mc-av">${(m.endBust||m.bust)?`<img src="${m.endBust||m.bust}" alt="${esc(m.label)}">`:'🚫'}</span>
        <span>${esc(m.short||m.label)}</span>
      </button>
    `).join('');

    // Extra v4 styles
    $('#styles').innerHTML=ReelStyleMeta.map(s=>`<button type="button" class="sty" data-s="${s.id}"><b>${s.ico}</b><span>${esc(s.name)}</span></button>`).join('');

    // Fonts
    const FO=Reel.FONTS;
    $('#fTitle').innerHTML=Object.keys(FO).map(f=>`<option value="${f}" style="font-family:'${f}'">${esc(FO[f].label)}</option>`).join('');
    $('#fBody').innerHTML=Object.keys(FO).filter(f=>!FO[f].title).map(f=>`<option value="${f}" style="font-family:'${f}'">${esc(FO[f].label)}</option>`).join('');

    // Events: Brand presets (1-click auto-fill!)
    $$('[data-t]').forEach(el=>el.onclick=()=>{
      themeDefaults(el.dataset.t, false);
      fill(); save(); draw();
      toast('تم ضبط براند «'+TH[el.dataset.t].name+'» ✅');
    });

    // Build Lifestyle Intro Scene cards
    function renderIntroScenes(){
      const grid=$('#introSceneGrid'); if(!grid) return;
      grid.innerHTML=(Reel.INTRO_SCENES||[]).map(sc=>{
        let thumb='';
        if(sc.url) thumb=`<img src="${sc.url}" alt="${esc(sc.label)}" loading="lazy">`;
        else if(sc.id==='custom' && introCustomImg && introCustomImg.url) thumb=`<img src="${introCustomImg.url}" alt="${esc(sc.label)}">`;
        else thumb=`<span class="sc-em">${sc.emoji}</span>`;
        return `<button type="button" class="sc-btn" data-scid="${sc.id}">
          <span class="sc-th">${thumb}</span>
          <span class="sc-lb">${(sc.id==='none'||sc.id==='custom')?'':sc.emoji+' '}${esc(sc.label)}</span>
        </button>`;
      }).join('');
      $$('#introSceneGrid .sc-btn').forEach(el=>{
        el.onclick=()=>{
          const id=el.dataset.scid;
          if(id==='custom'){
            if(!introCustomImg){ $('#introCustomFile').click(); return; }
            st.introScene='custom';
          } else {
            st.introScene=id;
          }
          activeScene='hook';
          save(); fill(); draw();
        };
      });
    }
    renderIntroScenes();

    $('#introCustomFile').addEventListener('change',async e=>{
      const f=e.target.files[0]; e.target.value=''; if(!f) return;
      try{
        introCustomImg=await Reel.loadMedia(f);
        shrink(introCustomImg);
        st.introScene='custom';
        activeScene='hook';
        save(); saveMedia(); renderIntroScenes(); fill(); draw();
        toast('تم رفع مشهد المقدمة ✅');
      }catch(err){ toast('ما قدرت أفتح الصورة'); }
    });
    $('#introCustomClear').onclick=()=>{
      introCustomImg=null;
      if(st.introScene==='custom') st.introScene='none';
      save(); saveMedia(); renderIntroScenes(); fill(); draw();
      toast('تم حذف المشهد المخصص');
    };

    // Mascot & appearance
    $$('#mascotGrid .mc-btn').forEach(el=>el.onclick=()=>{st.mascot=el.dataset.mc;save();fill();draw();});
    $$('#charModeSeg button').forEach(el=>el.onclick=()=>{st.charMode=el.dataset.cm; if(st.charMode==='presenter') activeScene='hook'; save();fill();draw();});
    $$('#charPoseSeg button').forEach(el=>el.onclick=()=>{
      if(el.disabled) return;
      st.charPose=el.dataset.cp;
      if(st.charPose!=='auto' && activeScene==='end') activeScene='body';
      save();fill();draw();
    });

    // Frame mode & Laptop fit & Cursor
    $$('#frameGrid .fr-btn').forEach(el=>el.onclick=()=>{
      st.frameMode=el.dataset.fm; st.frame=(st.frameMode==='phone');
      if(st.frameMode==='laptop'||st.frameMode==='card') st.cursor=true;
      activeScene='body'; save(); fill(); draw();
    });
    $$('#laptopFitSeg button').forEach(el=>el.onclick=()=>{st.laptopFit=el.dataset.lf; activeScene='body'; save();fill();draw();});
    $('#cursor').addEventListener('change',e=>{st.cursor=e.target.checked;save();draw();});

    // Text Style, Transition, Safe-Zone Position
    $$('#textStyleSeg button').forEach(el=>el.onclick=()=>{st.textStyle=el.dataset.ts;save();fill();draw();});
    $$('#transSeg button').forEach(el=>el.onclick=()=>{st.transition=el.dataset.tr;save();fill();draw();});
    $$('#posSeg button').forEach(el=>el.onclick=()=>{st.textPos=el.dataset.tp;activeScene='body';save();fill();draw();});

    // Scene scrubber
    $$('#sceneBar button').forEach(el=>el.onclick=()=>{activeScene=el.dataset.sc; scrubT=null; $$('#sceneBar button').forEach(b=>b.classList.toggle('on',b===el)); draw(); if(st.style==='demo') renderStyle();});

    // Extra v4 styles
    $$('#styles .sty').forEach(el=>el.onclick=()=>{st.style=el.dataset.s; scrubT=null; pickMode=''; if(st.style==='voice'||st.style==='demo') activeScene='body'; save();fill();draw();});

    // Text inputs
    ['hook','lines','tag','endPill','cta','cta2','endKeyword','endConfirm','endBio','handle'].forEach(k=>{
      const el=$('#'+k); if(!el) return;
      el.addEventListener('input',e=>{
        st[k]=e.target.value;
        if(k==='endPill') st.endName=e.target.value;
        save();
        if(k==='lines') renderMap();
        if(k==='lines'||k==='hook') updateKc();
        if((k==='lines'||k==='hook') && voice && !$('#voiceTiming').hidden) renderVoiceTiming();
        if(k==='hook'&&!st.cvEdited.pill) $('#cv_pill').value=cvAuto('pill');
        if(['endPill','cta','cta2','endKeyword','endConfirm','endBio','handle'].includes(k)) activeScene='end';
        draw();
      });
    });

    $('#endInteractive').addEventListener('change',e=>{
      st.endInteractive=st.theme==='tools'?false:e.target.checked;
      activeScene='end'; save(); fill(); draw();
    });

    // AI Talking Intro Clip Upload
    $('#aiFile').addEventListener('change',async e=>{
      const f=e.target.files[0]; e.target.value=''; if(!f) return;
      try{
        if(aiClip&&aiClip.url) URL.revokeObjectURL(aiClip.url);
        aiClip=await Reel.loadMedia(f);
        st.aiClipSec=Math.min(Math.max(Math.round((aiClip.dur||4.5)*2)/2, 2), 10);
        aiClip.el.muted=st.aiClipMuted!==false;
        activeScene='ai';
        save(); fill(); draw();
        toast('تم رفع كليب المقدمة AI ✅');
      }catch(err){ toast('ما قدرت أفتح كليب الفيديو'); }
    });
    $('#aiClearBtn').onclick=()=>{
      if(aiClip&&aiClip.el){try{aiClip.el.pause();aiClip.el.remove();}catch(e){}}
      aiClip=null; if(activeScene==='ai') activeScene='body'; fill(); draw(); toast('تم حذف كليب المقدمة');
    };
    $('#aiClipSec').addEventListener('input',e=>{st.aiClipSec=+e.target.value;$('#aiClipSecO').textContent=st.aiClipSec.toFixed(1)+' ث';save();draw();});
    $('#aiUnmute').addEventListener('change',e=>{st.aiClipMuted=!e.target.checked; if(aiClip&&aiClip.el) aiClip.el.muted=st.aiClipMuted; save();});

    // Voiceover & background music (v9)
    $('#voiceFile').addEventListener('change',async e=>{
      const f=e.target.files[0]; e.target.value=''; if(!f) return;
      try{ voice=await Reel.loadAudio(f); voiceNudge=[]; fill(); draw(); toast('تم رفع الصوت ✅ الريل صار على طوله'); }
      catch(err){ console.warn(err); toast('ما قدرت أفتح ملف الصوت 😕 جربي mp3 أو m4a أو wav'); }
    });
    $('#voiceClear').onclick=()=>{ stopPrevAudio(); voice=null; voiceNudge=[]; $('#voiceTiming').hidden=true; fill(); draw(); toast('تم حذف الصوت'); };
    $('#voiceTimeBtn').onclick=()=>{ const b=$('#voiceTiming'); b.hidden=!b.hidden; if(!b.hidden) renderVoiceTiming(); };
    $('#musicFile').addEventListener('change',async e=>{
      const f=e.target.files[0]; e.target.value=''; if(!f) return;
      try{ music=await Reel.loadAudio(f); fill(); draw(); toast('تم رفع الموسيقى ✅'); }
      catch(err){ console.warn(err); toast('ما قدرت أفتح ملف الموسيقى 😕'); }
    });
    $('#musicClear').onclick=()=>{ stopPrevAudio(); music=null; fill(); draw(); toast('تم حذف الموسيقى'); };
    $('#musicVol').addEventListener('input',e=>{musicVol=+e.target.value;$('#musicVolO').textContent=Math.round(musicVol*100)+'%';});

    // Timing, Fonts, Colors
    ['hookSec','lineSec'].forEach(k=>$('#'+k).addEventListener('input',e=>{st[k]=+e.target.value;$('#'+k+'O').textContent=st[k].toFixed(1)+' ث';save();draw();}));
    [['fTitle','title'],['fBody','body']].forEach(([id,k])=>$('#'+id).addEventListener('change',e=>{st.text[k]=e.target.value;save();fillText();draw();}));
    [['szHook','hook'],['szLine','line'],['szEnd','end']].forEach(([id,k])=>$('#'+id).addEventListener('input',e=>{st.text[k]=+e.target.value;$('#'+id+'O').textContent=Math.round(st.text[k]*100)+'%';save();draw();}));
    [['cText','text'],['cAccent','accent'],['cBg0','bg0'],['cBg1','bg1']].forEach(([id,k])=>$('#'+id).addEventListener('input',e=>{st.colors[k]=e.target.value;save();draw();}));
    $('#resetColors').onclick=()=>{st.colors={text:'',accent:'',bg0:'',bg1:''};save();fillText();draw();toast('رجعت ألوان البراند ✅');};

    // Cover fields & upload
    ['pill','name','sub','l1','l2'].forEach(k=>$('#cv_'+k).addEventListener('input',e=>{st.cv[k]=e.target.value;st.cvEdited[k]=true;save();scheduleCover();}));
    $('#cvReset').onclick=()=>{st.cvEdited={};save();fillCover();scheduleCover();};
    $('#cvFile').addEventListener('change',async e=>{const f=e.target.files[0]; e.target.value=''; if(!f) return; try{coverImg=await Reel.loadMedia(f);shrink(coverImg);saveMedia();fillCover();scheduleCover();}catch(err){toast('ما قدرت أفتح الصورة');}});

    // Showcase media upload
    $('#files').addEventListener('change',async e=>{
      for(const f of e.target.files){
        try{const m=await Reel.loadMedia(f); if(m.kind==='image')shrink(m); media.push(m);}
        catch(err){toast('ما قدرت أفتح '+f.name);}
      }
      e.target.value=''; saveMedia(); renderMedia();
      if(st.style==='zoom'||st.style==='ba'||st.style==='check') renderStyle();
      fillCover(); updateSmartFitBadge(); activeScene='body'; draw();
      if(media.some(m=>m.kind==='video')) toast('الفيديوهات ما بتنحفظ بالمسودة، الصور بس 📷');
    });

    // IG Safe toggle
    const ig=$('#igSafe'); ig.checked=localStorage.getItem('hs_igsafe')==='1';
    const igApply=()=>{document.body.classList.toggle('show-ig',ig.checked);store('hs_igsafe',ig.checked?'1':'0');};
    ig.onchange=igApply; igApply();

    // Caption & drafts
    $('#capTxt').addEventListener('input',e=>{st.capText=e.target.value;st.capEdited=true;$('#capReset').hidden=false;save();});
    $('#capReset').onclick=()=>{st.capEdited=false;$('#capReset').hidden=true;save();updateCaption();$('#capTxt').value=st.capText;};
    $('#capCopy').onclick=()=>copy($('#capTxt').value,$('#capTxt'));
    $('#saveDraft').onclick=()=>{const n=prompt('اسم المسودة؟',draftName(st)); if(n===null) return; if(!st.draftId) st.draftId=newId(); save(); writeDraft(st.draftId,true,n.trim()||draftName(st)); clean(); $('#draftsBox').open=true;};
    $('#newReel').onclick=()=>{stash(); const t=st.theme; st=normalize({}); themeDefaults(t,true); st.draftId=null; media=[]; coverImg=null; aiClip=null; introCustomImg=null; stopPrevAudio(); voice=null; music=null; voiceNudge=[]; save(); saveMedia(); clean(); fill(); draw(); toast('ريلز جديد ✨ (القديم بمسوداتي)');};
    $('#helpBtn').onclick=()=>Help.open();
    $('#play').onclick=play; $('#make').onclick=make; $('#coverBtn').onclick=cover; $('#coverBtn2').onclick=cover;
    wireV10();
    built=true; fill(); renderDrafts();
  }

  function fillText(){const th=TH[st.theme]||TH.glow; $('#fTitle').value=st.text.title; $('#fBody').value=st.text.body;
    [['szHook','hook'],['szLine','line'],['szEnd','end']].forEach(([id,k])=>{$('#'+id).value=st.text[k];$('#'+id+'O').textContent=Math.round(st.text[k]*100)+'%';});
    $('#cText').value=st.colors.text||th.text; $('#cAccent').value=st.colors.accent||th.accent; $('#cBg0').value=st.colors.bg0||th.bg[0]; $('#cBg1').value=st.colors.bg1||th.bg[1];
    const fp=$('#fprev'); fp.querySelector('b').style.fontFamily=`'${st.text.title}',Cairo`; fp.querySelector('span').style.fontFamily=`'${st.text.body}',Cairo`;
    fp.style.background=`linear-gradient(160deg,${$('#cBg0').value},${$('#cBg1').value})`; fp.style.color=$('#cText').value; fp.querySelector('b').style.color=$('#cAccent').value;}

  function fillCover(){['pill','name','sub','l1','l2'].forEach(k=>{const el=$('#cv_'+k); if(el&&document.activeElement!==el) el.value=cvVal(k); if(el) el.placeholder=cvAuto(k);});
    $('#cvImgHint').textContent=coverImg?'(✅ مرفوعة. ارفعي غيرها لتبدليها)':media.some(m=>m.kind==='image')?'(هلأ بياخد أول صورة من اللقطات)':'';}

  function fill(){
    ['hook','lines','tag','endPill','cta','cta2','endKeyword','endConfirm','endBio','handle'].forEach(k=>{
      const el=$('#'+k); if(el&&document.activeElement!==el) el.value=st[k]||'';
    });
    ['hookSec','lineSec'].forEach(k=>{$('#'+k).value=st[k];$('#'+k+'O').textContent=(+st[k]).toFixed(1)+' ث';});
    $$('[data-t]').forEach(el=>el.classList.toggle('on',el.dataset.t===st.theme));
    $$('#mascotGrid .mc-btn').forEach(el=>el.classList.toggle('on',el.dataset.mc===st.mascot));
    $('#charModeWrap').hidden=(!st.mascot || st.mascot==='none');
    $$('#charModeSeg button').forEach(el=>el.classList.toggle('on',el.dataset.cm===st.charMode));
    const multiP=Reel.hasMultiPoses(st.mascot);
    const mcObj=Reel.MASCOTS[st.mascot]||{};
    const effPose=multiP?(st.charPose||'auto'):'point';
    $$('#charPoseSeg button').forEach(el=>{
      const cp=el.dataset.cp;
      const supported=multiP ? (cp==='auto' || !!(mcObj.poses && mcObj.poses[cp])) : (cp==='point');
      el.hidden=!supported;
      el.disabled=!supported;
      el.classList.toggle('on', cp===effPose);
    });
    $('#charPoseNote').hidden=multiP || !st.mascot || st.mascot==='none';

    const custTh=$('#introSceneGrid .sc-btn[data-scid="custom"] .sc-th');
    if(custTh){ custTh.innerHTML=(introCustomImg&&introCustomImg.url)?`<img src="${introCustomImg.url}" alt="مشهدك">`:'<span class="sc-em">➕</span>'; }
    const effIntro=(st.introScene==='custom' && !introCustomImg)?'none':(st.introScene||'none');
    $$('#introSceneGrid .sc-btn').forEach(el=>el.classList.toggle('on',el.dataset.scid===effIntro));
    $('#introCustomClear').hidden=!introCustomImg;

    $$('#frameGrid .fr-btn').forEach(el=>el.classList.toggle('on',el.dataset.fm===st.frameMode));
    $('#laptopFitWrap').hidden=(st.frameMode!=='laptop');
    $$('#laptopFitSeg button').forEach(el=>el.classList.toggle('on',el.dataset.lf===st.laptopFit));
    $('#cursor').checked=!!st.cursor;

    $$('#textStyleSeg button').forEach(el=>el.classList.toggle('on',el.dataset.ts===st.textStyle));
    $$('#transSeg button').forEach(el=>el.classList.toggle('on',el.dataset.tr===st.transition));
    $$('#posSeg button').forEach(el=>el.classList.toggle('on',el.dataset.tp===st.textPos));

    // End card visibility (strict Accounting Community rule!)
    const isTools=(st.theme==='tools');
    $('#toolsRuleNotice').hidden=!isTools;
    $('#endInterRow').hidden=isTools;
    $('#endInteractive').checked=!isTools && !!st.endInteractive;
    $('#endInterFields').hidden=isTools || !st.endInteractive;

    // AI clip UI
    $('#aiClearBtn').hidden=!aiClip;
    $('#aiMeta').hidden=!aiClip;
    $('#scAiBtn').hidden=!aiClip;
    $('#aiUploadLbl').textContent=aiClip?`✅ كليب AI جاهز: ${aiClip.name} (${aiClip.w}×${aiClip.h}) — اضغطي لتبديله`:'⬆️ ارفعي كليب AI قصير (.mp4 / .mov) يشتغل كمشهد أول';
    $('#aiClipSec').value=st.aiClipSec||4.5; $('#aiClipSecO').textContent=(+st.aiClipSec||4.5).toFixed(1)+' ث';
    $('#aiUnmute').checked=(st.aiClipMuted===false);

    // Voiceover UI
    $('#voiceClear').hidden=!voice; $('#voiceMeta').hidden=!voice;
    $('#voiceLbl').textContent=voice?`✅ الصوت جاهز: ${voice.name} (${voice.dur.toFixed(1)} ث) — اضغطي لتبديله`:'ارفعي الصوت 🎙️';
    $('#musicClear').hidden=!music; $('#musicMeta').hidden=!music;
    $('#musicLbl').textContent=music?`✅ الموسيقى جاهزة: ${music.name} — اضغطي لتبديلها`:'⬆️ ارفعي موسيقى (mp3 / m4a / wav)';
    $('#musicVol').value=musicVol; $('#musicVolO').textContent=Math.round(musicVol*100)+'%';
    if(voice && !$('#voiceTiming').hidden) renderVoiceTiming();

    // v10: captions, mic, skins, custom themes
    $('#kcOverlay').checked=!!st.kcOverlay;
    $$('#kcSrcSeg [data-kcsrc]').forEach(b=>b.classList.toggle('on',b.dataset.kcsrc===(st.kcSrc||'script')));
    { const kt=$('#kcText'); kt.hidden=st.kcSrc!=='custom'; if(document.activeElement!==kt) kt.value=st.kcText||''; }
    $$('#kcStyles [data-kcs]').forEach(b=>b.classList.toggle('on',b.dataset.kcs===(st.kcStyle||'auto')));
    $('#kcOverlayRow').hidden=(st.style==='voice'||st.style==='demo');
    $('#voiceTimeBtn').hidden=(st.style==='voice');
    $$('#skinSeg [data-skin]').forEach(b=>b.classList.toggle('on',b.dataset.skin===(st.skin||'ml')));
    $('#skinWrap').hidden=!(st.frameMode==='hand'||st.style==='demo');
    renderCustomThemes(); updateKc();

    // Scene scrubber active state
    $$('#sceneBar button').forEach(b=>b.classList.toggle('on',b.dataset.sc===activeScene));

    $('#capReset').hidden=!st.capEdited; $('#capTxt').value=st.capEdited?st.capText:autoCaption();
    updateSmartFitBadge(); fillText(); fillCover(); renderMedia(); renderStyle(); renderDrafts();
  }

  /* ---------- per-style inputs (v4 styles preserved) ---------- */
  function renderStyle(){
    const s=st.style||'classic'; $$('#styles .sty').forEach(el=>el.classList.toggle('on',el.dataset.s===s));
    $('#lineSecL').textContent=STYLE_LBL[s]||'مدة كل سطر';
    $('#linesWrap').hidden=!(s==='classic'||s==='kinetic'||s==='voice'||s==='demo');
    $('#linesLbl').innerHTML=s==='kinetic'?'الجمل <span class="hint">(كل سطر جملة، كلماتها بتنط وحدة وحدة. حطي الكلمة المهمة بين [أقواس])</span>':'الكلام سطر سطر <span class="hint">(كل سطر مشهد مستقل)</span>';
    $('#mediaCard').hidden=(s==='notifs'||s==='counter'||s==='kinetic'||s==='voice'||(s==='ba'&&st.baMode!=='img'));
    $('#lmapWrap').hidden=s!=='classic';
    $('#frameGrid').hidden=(s==='demo'); $('#cursorRow').hidden=(s==='demo'); $('#laptopFitWrap').hidden=(st.frameMode!=='laptop'||s==='demo');
    $('#skinWrap').hidden=!(st.frameMode==='hand'||s==='demo');
    $('#cv').classList.toggle('picking',s==='demo'&&!!pickMode);
    const box=$('#styleCard'); box.hidden=s==='classic'||s==='kinetic'; const inp=(id,v,ph,extra)=>`<input type="text" id="${id}" value="${esc(v||'')}" placeholder="${esc(ph||'')}" ${extra||''}>`;
    if(s==='notifs'){
      const N=st.notifs||[];
      box.innerHTML=`<label class="f" style="margin-top:0">🔔 التنبيهات <span class="hint">(لحد ٦، الأحدث بينزل فوق)</span></label>
        <div class="nfl">${N.map((n,i)=>`<div class="nf"><div class="nfh"><b>${i+1}</b><button type="button" class="btn sm" data-nfdel="${i}">حذف</button></div>
          ${inp('nft'+i,n.t,'العنوان (مثلًا Glow Up 365)')}${inp('nfb'+i,n.b,'نص التنبيه')}${inp('nftm'+i,n.time,'الوقت (الآن، ٩:٠٠ ص)')}</div>`).join('')}</div>
        ${N.length<6?'<button type="button" class="btn sm" id="nfadd">+ تنبيه</button>':''}
        <div class="two"><div><label class="f">الساعة على الشاشة</label>${inp('clock',st.clock,'9:41','dir="ltr"')}</div><div><label class="f">التاريخ</label>${inp('date',st.date,'')}</div></div>`;
      N.forEach((n,i)=>{[['nft','t'],['nfb','b'],['nftm','time']].forEach(([p,k])=>$('#'+p+i).addEventListener('input',e=>{st.notifs[i][k]=e.target.value;save();draw();}));});
      $$('[data-nfdel]').forEach(b=>b.onclick=()=>{st.notifs.splice(+b.dataset.nfdel,1);save();renderStyle();draw();});
      if($('#nfadd'))$('#nfadd').onclick=()=>{st.notifs.push({t:TH[st.theme].name,b:'',time:'الآن'});save();renderStyle();};
      ['clock','date'].forEach(k=>$('#'+k).addEventListener('input',e=>{st[k]=e.target.value;save();draw();}));
    } else if(s==='zoom'){
      const m=media[0]; const S=st.spots||(st.spots=[]);
      box.innerHTML=`<label class="f" style="margin-top:0">🔍 النقاط المهمة <span class="hint">(اضغطي على الصورة لتحطي لحد ٣ نقاط، وكل نقطة إلها سطر)</span></label>
        ${m&&m.kind==='image'?`<div class="zpad"><div class="zin" id="zpad"><img src="${m.url}" alt="">${S.map((p,i)=>`<i style="left:${p.x*100}%;top:${p.y*100}%">${i+1}</i>`).join('')}</div></div>`:'<p class="hint">ارفعي سكرين شوت وحدة (من «اللقطات»)، وبعدين اضغطي على الأماكن المهمة فيها.</p>'}
        ${S.map((p,i)=>`<label class="f">سطر النقطة ${i+1}</label><div class="two" style="grid-template-columns:1fr auto">${inp('spc'+i,p.cap,'شو بدك تقولي عن هالنقطة؟')}<button type="button" class="btn sm" data-spdel="${i}">حذف</button></div>`).join('')}
        ${S.length?'<button type="button" class="btn sm" id="spclr" style="margin-top:8px">مسح كل النقاط</button>':''}`;
      if($('#zpad'))$('#zpad').onclick=e=>{if(S.length>=3){toast('٣ نقاط بالكثير، احذفي وحدة');return;}const r=e.currentTarget.getBoundingClientRect();S.push({x:+((e.clientX-r.left)/r.width).toFixed(3),y:+((e.clientY-r.top)/r.height).toFixed(3),cap:''});save();renderStyle();draw();};
      S.forEach((p,i)=>$('#spc'+i).addEventListener('input',e=>{S[i].cap=e.target.value;save();draw();}));
      $$('[data-spdel]').forEach(b=>b.onclick=()=>{S.splice(+b.dataset.spdel,1);save();renderStyle();draw();});
      if($('#spclr'))$('#spclr').onclick=()=>{st.spots=[];save();renderStyle();draw();};
    } else if(s==='ba'){
      box.innerHTML=`<label class="f" style="margin-top:0">↔️ قبل وبعد</label>
        <div class="seg"><button type="button" data-bm="text" class="${st.baMode!=='img'?'on':''}">نص</button><button type="button" data-bm="img" class="${st.baMode==='img'?'on':''}">صورتين</button></div>
        <div class="two"><div><label class="f">اسم الجهة الأولى</label>${inp('baL1',st.baL1,'قبل')}</div><div><label class="f">اسم الجهة الثانية</label>${inp('baL2',st.baL2,'بعد')}</div></div>
        ${st.baMode==='img'?`<p class="hint">ارفعي صورتين: اللقطة ١ = قبل ✗، اللقطة ٢ = بعد ✓ ${media.length<2?'(لسا ناقص '+(2-media.length)+')':'✅'}</p>`:
        `<label class="f">قبل ✗ <span class="hint">(سطر لكل نقطة، لحد ٥)</span></label><textarea id="baBefore" rows="4">${esc(st.baBefore||'')}</textarea>
         <label class="f">بعد ✓</label><textarea id="baAfter" rows="4">${esc(st.baAfter||'')}</textarea>`}`;
      $$('[data-bm]').forEach(b=>b.onclick=()=>{st.baMode=b.dataset.bm;save();renderStyle();draw();});
      ['baL1','baL2','baBefore','baAfter'].forEach(k=>{const el=$('#'+k);if(el)el.addEventListener('input',e=>{st[k]=e.target.value;save();draw();});});
    } else if(s==='check'){
      box.innerHTML=`<label class="f" style="margin-top:0">✅ القائمة</label>
        <label class="f">العنوان <span class="hint">(اختياري)</span></label>${inp('ckTitle',st.ckTitle,'روتين اليوم')}
        <label class="f">البنود <span class="hint">(من ٣ لـ٧، سطر لكل بند)</span></label><textarea id="ckItems" rows="5">${esc(st.ckItems||'')}</textarea>
        <div class="toggle"><span>🌫 سكرين شوت مغبّش ورا <span class="hint">(أول لقطة من «اللقطات»)</span></span><input type="checkbox" id="ckBlur" ${st.ckBlur?'checked':''}></div>`;
      ['ckTitle','ckItems'].forEach(k=>$('#'+k).addEventListener('input',e=>{st[k]=e.target.value;save();draw();}));
      $('#ckBlur').onchange=e=>{st.ckBlur=e.target.checked;save();draw();};
    } else if(s==='counter'){
      const C=st.counters||(st.counters=[]); while(C.length<3)C.push({to:'',suf:'',label:''});
      box.innerHTML=`<label class="f" style="margin-top:0">⏱ العدّاد <span class="hint">(الرقم بيعدّ من ٠. الثاني والثالث اختياريين)</span></label>
        ${C.slice(0,3).map((c,i)=>`<div class="nf"><div class="nfh"><b>${i+1}</b>${i?'<span class="hint">اختياري</span>':''}</div>
          <div class="two"><div><label class="f">الرقم</label>${inp('cto'+i,c.to,'100','inputmode="decimal" dir="ltr"')}</div><div><label class="f">الوحدة</label>${inp('csu'+i,c.suf,'% أو يوم')}</div></div>
          <label class="f">السطر تحت</label>${inp('cla'+i,c.label,'إنجاز يومك')}</div>`).join('')}`;
      C.slice(0,3).forEach((c,i)=>[['cto','to'],['csu','suf'],['cla','label']].forEach(([p,k])=>$('#'+p+i).addEventListener('input',e=>{C[i][k]=e.target.value;save();draw();})));
    } else if(s==='voice'){
      box.innerHTML=`<label class="f" style="margin-top:0">🎙️ كلام متحرك</label>
        <p class="hint" style="margin:0">صوتك بيقود الريل كله: كل كلمة بتحكيها بتطلع عالشاشة بوقتها، والريل بيطول على قد الصوت. ارفعي أو سجّلي صوتك بقسم ٢، واختاري «حركة الكلمات» 🔤</p>
        <p class="hint">بدون صوت؟ عادي، الكلمات بتمشي على توقيت تقديري للمعاينة.</p>
        <button type="button" class="btn sm" id="goKc">⬆️ إعدادات الكلمات والتوقيت</button>`;
      $('#goKc').onclick=()=>$('#kcBox').scrollIntoView({behavior:'smooth',block:'center'});
    } else if(s==='demo'){ renderDemoCard(box); }
    else box.innerHTML='';
  }

  /* ---------- v10: بوكس الثيم · تسجيل الصوت · كلمات متزامنة · ديمو جوال ---------- */
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  let curT=0, scrubT=null, pickMode='', mic=null, micTimer=0, tapRun=null, tapPoll=0, tapPlan=null, tapTimes=null, tapIdx=0, thDraft=null, kcListOpen=false, snip=null;
  const IDEAS=['وردي ناعم فخم','رمضان ذهبي','كحلي رسمي','بحر','طبيعة خضراء','أسود ونيون','شتوي'];
  const PAT_AR={dots:'نقاط',stars:'نجوم',crescent:'هلال وفوانيس',waves:'موج',sparkles:'لمعات',snow:'ثلج',leaves:'ورق شجر',hearts:'قلوب',grid:'شبكة',none:'بدون زخرفة'};
  const fmtS=x=>(Math.round((+x||0)*10)/10).toFixed(1);
  function stopSnip(){ if(snip){ try{snip.stop();}catch(e){} snip=null; } }

  function wireV10(){
    $('#thIdeas').innerHTML=IDEAS.map(x=>`<button type="button" data-idea="${esc(x)}">${esc(x)}</button>`).join('');
    $$('#thIdeas [data-idea]').forEach(b=>b.onclick=()=>{$('#thDesc').value=b.dataset.idea; genPreview(0);});
    $('#thGen').onclick=()=>genPreview(0);
    $('#thDesc').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();genPreview(0);}});
    $('#thReroll').onclick=()=>genPreview((thDraft?thDraft.seed:0)+1);
    $('#thSave').onclick=()=>{ if(!thDraft) return; if(!ReelFX.saveTheme(thDraft)){toast('الذاكرة مليانة 😅');return;}
      themeDefaults(thDraft.id,false); thDraft=null; $('#thPrevBox').hidden=true; fill(); save(); draw(); toast('انحفظ الثيم وصار مستعمل ✅'); };
    $('#micBtn').onclick=toggleMic;
    $('#kcOverlay').onchange=e=>{st.kcOverlay=e.target.checked;save();draw();};
    $$('#kcSrcSeg [data-kcsrc]').forEach(b=>b.onclick=()=>{st.kcSrc=b.dataset.kcsrc; if(st.kcSrc==='custom'&&!String(st.kcText||'').trim()) st.kcText=[st.hook,st.lines].join('\n'); save(); fill(); draw();});
    $('#kcText').addEventListener('input',e=>{st.kcText=e.target.value;save();updateKc();draw();});
    $('#kcStyles').innerHTML=ReelFX.CAP_META.map(m=>`<button type="button" data-kcs="${m.id}">${esc(m.n)}</button>`).join('');
    $$('#kcStyles [data-kcs]').forEach(b=>b.onclick=()=>{st.kcStyle=b.dataset.kcs;save();fill();previewWords();});
    $('#kcAuto').onclick=()=>{st.kcTimes=null;save();updateKc();draw();toast('رجع التوقيت تلقائي 🤖');};
    $('#kcTapBtn').onclick=()=>{const b=$('#kcTap'); b.hidden=!b.hidden; kcListOpen=false; $('#kcList').hidden=true; if(!b.hidden&&!voice) toast('ارفعي أو سجّلي الصوت أول 🎙️');};
    $('#kcListBtn').onclick=()=>{kcListOpen=!kcListOpen; $('#kcList').hidden=!kcListOpen; $('#kcTap').hidden=true; if(kcListOpen) renderKcList();};
    $('#kcTapGo').onclick=tapSyncToggle;
    $('#kcTapHit').addEventListener('pointerdown',e=>{e.preventDefault();tapHit();});
    document.addEventListener('keydown',e=>{ if(tapRun&&(e.code==='Space'||e.key===' ')){ e.preventDefault(); tapHit(); } });
    $('#skinSeg').innerHTML=ReelFX.SKINS.map(k=>`<button type="button" data-skin="${k.id}"><i style="background:${k.c}"></i><span>${esc(k.n)}</span></button>`).join('');
    $$('#skinSeg [data-skin]').forEach(b=>b.onclick=()=>{st.skin=b.dataset.skin;save();fill();draw();});
    $('#cv').addEventListener('click',onCanvasPick);
    ReelFX.onSeeked=()=>{ if(!playing&&!busy) draw(scrubT!=null&&st.style==='demo'?scrubT:undefined); };
  }

  /* ---- theme box ---- */
  function genPreview(seed){
    const d=$('#thDesc').value.trim(); if(!d){ toast('اكتبي وصف للثيم أول ✍️'); $('#thDesc').focus(); return; }
    const cur=TH[st.theme]||TH.glow; const base=cur.custom?cur.base:st.theme;
    thDraft=ReelFX.genTheme(d,seed,base); const T=thDraft, f=T.font;
    $('#thPrevBox').hidden=false; ReelFX.drawThemePreview($('#thPrev'),T);
    Promise.all([document.fonts.load(`900 80px "${f.title}"`,'عربي'),document.fonts.load(`700 80px "${f.body}"`,'عربي')]).catch(()=>{}).then(()=>{ if(thDraft===T) ReelFX.drawThemePreview($('#thPrev'),T); });
    $('#thPrevName').textContent=T.label;
    $('#thPrevChips').innerHTML=[T.bg[0],T.bg[1],T.text,T.accent].map(c=>`<span class="chip"><i style="background:${c}"></i><span dir="ltr">${c}</span></span>`).join('');
    $('#thPrevInfo').textContent=`الخط: ${(Reel.FONTS[f.title]||{}).label||f.title} · الزخرفة: ${PAT_AR[T.pattern]||T.pattern} · ${T.dark?'غامق':'فاتح'} · الخاتمة والكلام من «${(TH[T.base]||TH.glow).short}»`;
  }
  function renderCustomThemes(){
    const box=$('#presetsCustom'); if(!box) return; const L=ReelFX.customThemes(); box.hidden=!L.length;
    box.innerHTML=L.map(t=>`<span class="th-c"><button type="button" class="th-sm" data-t="${t.id}" style="background:linear-gradient(155deg,${t.bg[0]},${t.bg[1]});color:${t.text}">${esc(t.label)}</button><button type="button" class="th-x" data-thdel="${t.id}" aria-label="حذف الثيم">×</button></span>`).join('');
    $$('#presetsCustom [data-t]').forEach(el=>{ el.classList.toggle('on',el.dataset.t===st.theme); el.onclick=()=>{ themeDefaults(el.dataset.t,false); fill(); save(); draw(); toast('تم ضبط ثيم «'+TH[el.dataset.t].short+'» ✅'); }; });
    $$('#presetsCustom [data-thdel]').forEach(b=>b.onclick=()=>{ if(!confirm('أكيد بدك تحذفي هالثيم؟')) return; const id=b.dataset.thdel; const base=(TH[id]&&TH[id].base)||'glow';
      if(st.theme===id) themeDefaults(base,false); ReelFX.deleteTheme(id); fill(); save(); draw(); toast('انحذف الثيم'); });
  }

  /* ---- mic ---- */
  async function toggleMic(){
    const b=$('#micBtn');
    if(mic){ const m=mic; mic=null; clearInterval(micTimer); b.classList.remove('on'); b.textContent='⏳ لحظة…';
      try{ const buf=await m.stop(); stopPrevAudio(); voice=Reel.voiceFromBuffer(buf,'تسجيلك 🎙️'); voiceNudge=[]; toast('تم التسجيل ✅ الريل صار على طول صوتك'); }
      catch(e){ toast(e&&e.message==='short'?'التسجيل قصير كتير، جربي كمان مرة 🎙️':'ما زبط التسجيل 😕'); }
      b.textContent='🔴 أو سجّلي بصوتك هون'; fill(); draw(); return; }
    if(playing) play();
    try{ mic=await ReelFX.startMic(); }
    catch(e){ mic=null; toast(e&&(e.name==='NotAllowedError'||e.name==='SecurityError')?'اسمحي للمايك من إعدادات Safari 🎙️':'المايك مش متاح هون 😕 (لازم الموقع يكون https)'); return; }
    b.classList.add('on');
    const tick=()=>{ if(!mic) return; const s=mic.secs(), lv=Math.min(5,Math.round(mic.level()*14)); b.textContent=`⏹ وقّفي التسجيل · ${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')} ${'●'.repeat(lv)}${'○'.repeat(5-lv)}`; };
    tick(); micTimer=setInterval(tick,150);
  }

  /* ---- captions ---- */
  function updateKc(){
    const el=$('#kcHint'); if(!el) return; const p=ReelFX.captionPlan(cfg()); const n=p.flat.length, man=p.flat.filter(w=>w.manual).length;
    el.textContent=!n?'ما في كلام لسا ✍️':voice?`✅ ${n} كلمة متزامنة مع صوتك (${voice.dur.toFixed(1)} ث)`+(man?` · ${man} مضبوطة بإيدك 👆`:' · توقيت تلقائي من الصوت 🤖'):`${n} كلمة · بدون صوت بتمشي على توقيت تقديري. ارفعي أو سجّلي صوتك ليتزامنوا معه 🎙️`;
    if(kcListOpen) renderKcList();
  }
  function wordTime(i){ const c=cfg(); const tl=Reel.buildTimeline(c); const p=ReelFX.captionPlan(c); const body=tl.segs.find(s=>s.type==='body');
    const base=voice?(c._vOff||0):(body?body.t0:0); return {t:base+(p.starts[i]||0)+0.3,tl}; }
  function previewWords(){ if(!(st.style==='voice'||st.style==='demo'||st.kcOverlay)) return draw(); const p=ReelFX.captionPlan(cfg()); if(!p.flat.length) return draw();
    const ph=p.phrases[Math.min(1,p.phrases.length-1)]; draw(wordTime(ph.first+ph.words.length-1).t); }
  function renderKcList(){
    const box=$('#kcList'); if(!box||box.hidden) return; const p=ReelFX.captionPlan(cfg());
    if(!p.flat.length){ box.innerHTML='<p class="hint">ما في كلام لسا.</p>'; return; }
    const sc=box.scrollTop;
    box.innerHTML='<p class="hint" style="margin:0 0 6px">وقت بداية كل كلمة بالثواني. كل كبسة ± ٠.٠٥ ث، و▶ بتسمّعك المقطع.</p>'+p.flat.map((w,i)=>`<div class="kw${w.manual?' man':''}${i&&w.p!==p.flat[i-1].p?' np':''}"><span class="kww">${esc(w.w)}</span><span class="kwc" dir="ltr"><button type="button" data-kn="${i}" data-d="-0.05">−</button><output>${p.starts[i].toFixed(2)}</output><button type="button" data-kn="${i}" data-d="0.05">+</button><button type="button" data-kp="${i}" aria-label="اسمعي">▶</button></span></div>`).join('');
    box.scrollTop=sc;
    $$('#kcList [data-kn]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.kn; const q=ReelFX.captionPlan(cfg()); const T=q.starts.map(x=>Math.round(x*1000)/1000);
      T[i]=Math.max(0,Math.round((T[i]+(+b.dataset.d))*1000)/1000); st.kcTimes=T; st.kcSig=q.sig; save(); updateKc(); draw(wordTime(i).t); });
    $$('#kcList [data-kp]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.kp; const q=ReelFX.captionPlan(cfg()); draw(wordTime(i).t);
      if(voice){ stopSnip(); snip=ReelFX.playVoice(voice.buffer,Math.max(0,q.starts[i]-0.2),1.4); } });
  }
  function tapSyncToggle(){
    if(tapRun){ tapFinish(); return; }
    if(!voice){ toast('ارفعي أو سجّلي الصوت أول 🎙️'); return; }
    if(playing) play(); stopSnip();
    tapPlan=ReelFX.captionPlan(cfg()); if(!tapPlan.flat.length){ toast('ما في كلام لسا ✍️'); tapPlan=null; return; }
    tapTimes=new Array(tapPlan.flat.length).fill(null); tapIdx=0;
    tapRun=ReelFX.playVoice(voice.buffer,0); if(!tapRun){ toast('الصوت مش شغال هون 😕'); return; }
    $('#kcTapGo').textContent='⏹ خلصت'; $('#kcTapHit').disabled=false; tapLabel();
    clearInterval(tapPoll); tapPoll=setInterval(()=>{ if(tapRun&&tapRun.ended()) tapFinish(); else if(tapRun) tapLabel(true); },120);
  }
  function tapLabel(timeOnly){ if(!tapPlan) return; const n=tapPlan.flat.length; if(!timeOnly) $('#kcTapHit').textContent=tapIdx<n?tapPlan.flat[tapIdx].w:'خلصنا ✅';
    $('#kcTapInfo').textContent=`${tapIdx}/${n} كلمة · ${fmtS(tapRun?tapRun.now():0)} ث`; }
  function tapHit(){ if(!tapRun||!tapPlan) return; const n=tapPlan.flat.length; if(tapIdx>=n) return;
    tapTimes[tapIdx]=Math.round(tapRun.now()*1000)/1000; tapIdx++; tapLabel();
    const hb=$('#kcTapHit'); hb.classList.remove('pulse'); void hb.offsetWidth; hb.classList.add('pulse'); if(tapIdx>=n) setTimeout(tapFinish,350); }
  function tapFinish(){ clearInterval(tapPoll); if(tapRun){ tapRun.stop(); tapRun=null; }
    $('#kcTapGo').textContent='▶ ابدئي من جديد'; $('#kcTapHit').disabled=true;
    if(tapIdx>0&&tapPlan){ st.kcTimes=tapTimes; st.kcSig=tapPlan.sig; save(); toast(`تم! ضبطتي ${tapIdx} كلمة ✅`+(tapIdx<tapPlan.flat.length?' والباقي تلقائي':'')); }
    tapPlan=null; updateKc(); draw(); }

  /* ---- demo: phone-in-hand card + canvas picks ---- */
  function demoBody(){ const c=cfg(); const tl=Reel.buildTimeline(c); const b=tl.segs.find(x=>x.type==='body'); return {c,tl,b,bd:b.t1-b.t0}; }
  function renderDemoCard(box){
    const {b,bd}=demoBody(); const T=(st.taps||[]).slice().sort((x,y)=>x.t-y.t); const tw=st.tw, z=st.dmZoom;
    const sv=clamp((scrubT!=null?scrubT:curT)-b.t0,0,bd); const rng=(id,min,max,step,val,o)=>`<div class="range"><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><output id="${id}O">${o}</output></div>`;
    const seg=(id,attr,items,cur)=>`<div class="seg wrap" id="${id}">${items.map(([k,n])=>`<button type="button" data-${attr}="${k}" class="${cur===k?'on':''}">${n}</button>`).join('')}</div>`;
    box.innerHTML=`<label class="f" style="margin-top:0">🤳 ديمو جوال <span class="hint">(تسجيل الشاشة أو الصور من «اللقطات» فوق بيطلعوا بجوال بإيد)</span></label>
      <label class="f">⏱ وقت المعاينة <span class="hint">(حركي لتختاري اللحظة)</span></label>${rng('dmScrub',0,bd.toFixed(2),0.05,sv.toFixed(2),fmtS(sv)+' ث')}
      <label class="f">الضغط على المعاينة بيعمل:</label>
      ${seg('pickSeg','pk',[['','✋ ولا شي'],['tap','📍 ضغطة إصبع'],['zoom','🔍 مكان الزوم'],['tw','⌨️ مكان الكتابة']],pickMode)}
      <p class="hint" style="margin:2px 0 0">${pickMode==='tap'?'شغّلي المعاينة أو حركي الوقت، واضغطي على شاشة الجوال بالمعاينة بالمكان اللي بدك الإصبع يكبس عليه 👆':pickMode==='zoom'?'اضغطي على المنطقة اللي بدك الكاميرا تقرّب عليها 🔍':pickMode==='tw'?'اضغطي جوا الشاشة لتنكتب جواتها، أو برا الجوال لتنكتب عالخلفية ⌨️':'اختاري شو بيصير لما تضغطي على المعاينة.'}</p>
      <div class="dm-sec"><b>📍 ضغطات الإصبع</b> <span class="hint">(${T.length})</span>
        ${seg('tapStyleSeg','tps',[['finger','☝️ إصبع'],['dot','⚪ دائرة لمس']],st.tapStyle||'finger')}
        <div class="tap-list">${T.map((p,i)=>`<div class="kw"><span class="kww">${i+1} · ${fmtS(p.t)} ث</span><span class="kwc" dir="ltr"><button type="button" data-tn="${i}" data-d="-0.1">−</button><button type="button" data-tn="${i}" data-d="0.1">+</button><button type="button" data-tgo="${i}">👁</button><button type="button" data-tdel="${i}">حذف</button></span></div>`).join('')||'<p class="hint">لسا ما في ضغطات.</p>'}</div>
        ${T.length?'<button type="button" class="btn sm" id="tapClr">مسح كل الضغطات</button>':''}</div>
      <div class="dm-sec"><div class="toggle"><b>⌨️ كتابة آلية</b><input type="checkbox" id="twOn" ${tw.on?'checked':''}></div>
        <div ${tw.on?'':'hidden'}>
          <input type="text" id="twText" value="${esc(tw.text||'')}" placeholder="شو بدك ينكتب؟">
          ${seg('twKind','twk',[['search','🔍 بحث'],['chat','💬 شات'],['note','📝 ملاحظة']],tw.kind||'search')}
          ${seg('twWhere','tww',[['screen','📱 جوا الشاشة'],['bg','🎨 عالخلفية']],tw.where||'screen')}
          <label class="f">بتبلش الكتابة بعد</label>${rng('twT0',0,bd.toFixed(1),0.1,(+tw.t0||0),fmtS(tw.t0)+' ث')}
          <label class="f">السرعة</label>${rng('twCps',5,30,1,(+tw.cps||14),(+tw.cps||14)+' حرف/ث')}
        </div></div>
      <div class="dm-sec"><div class="toggle"><b>🔍 زوم على منطقة</b><input type="checkbox" id="zOn" ${z.on?'checked':''}></div>
        <div ${z.on?'':'hidden'}>
          <p class="hint" style="margin:0">اختاري «🔍 مكان الزوم» فوق واضغطي عالشاشة لتحددي المنطقة.</p>
          <label class="f">بيقرّب من</label>${rng('zFrom',0,bd.toFixed(1),0.1,(+z.from||0),fmtS(z.from)+' ث')}
          <label class="f">لـ</label>${rng('zTo',0,bd.toFixed(1),0.1,(+z.to||0),fmtS(z.to)+' ث')}
          <label class="f">قوة الزوم</label>${rng('zK',1.2,2.6,0.1,(+z.k||1.7),'×'+(+z.k||1.7).toFixed(1))}
        </div></div>`;
    const redraw=()=>{ save(); if(!playing) draw(scrubT!=null?scrubT:undefined); };
    $('#dmScrub').addEventListener('input',e=>{ const v=+e.target.value; scrubT=b.t0+v; $('#dmScrubO').textContent=fmtS(v)+' ث'; if(!playing) draw(scrubT); });
    $$('#pickSeg [data-pk]').forEach(x=>x.onclick=()=>{ pickMode=x.dataset.pk; if(pickMode&&scrubT==null&&activeScene!=='body'){ activeScene='body'; } renderStyle(); draw(scrubT!=null?scrubT:undefined); });
    $$('#tapStyleSeg [data-tps]').forEach(x=>x.onclick=()=>{ st.tapStyle=x.dataset.tps; renderStyle(); redraw(); });
    const sortTaps=()=>{ st.taps.sort((x,y)=>x.t-y.t); };
    $$('[data-tn]').forEach(x=>x.onclick=()=>{ sortTaps(); const i=+x.dataset.tn; st.taps[i].t=Math.max(0,Math.round((st.taps[i].t+(+x.dataset.d))*100)/100); sortTaps(); scrubT=b.t0+st.taps[Math.min(i,st.taps.length-1)].t+0.05; renderStyle(); redraw(); });
    $$('[data-tgo]').forEach(x=>x.onclick=()=>{ sortTaps(); scrubT=b.t0+st.taps[+x.dataset.tgo].t+0.05; renderStyle(); draw(scrubT); });
    $$('[data-tdel]').forEach(x=>x.onclick=()=>{ sortTaps(); st.taps.splice(+x.dataset.tdel,1); renderStyle(); redraw(); });
    if($('#tapClr')) $('#tapClr').onclick=()=>{ if(!confirm('أمسح كل الضغطات؟')) return; st.taps=[]; renderStyle(); redraw(); };
    $('#twOn').onchange=e=>{ tw.on=e.target.checked; if(tw.on&&scrubT==null) scrubT=b.t0+Math.min(bd,(+tw.t0||0)+1.2); renderStyle(); redraw(); };
    if($('#twText')) $('#twText').addEventListener('input',e=>{ tw.text=e.target.value; redraw(); });
    $$('#twKind [data-twk]').forEach(x=>x.onclick=()=>{ tw.kind=x.dataset.twk; renderStyle(); redraw(); });
    $$('#twWhere [data-tww]').forEach(x=>x.onclick=()=>{ tw.where=x.dataset.tww; if(tw.where==='bg') tw.y=0.26; else { tw.x=0.5; tw.y=0.16; } renderStyle(); redraw(); });
    if($('#twT0')) $('#twT0').addEventListener('input',e=>{ tw.t0=+e.target.value; $('#twT0O').textContent=fmtS(tw.t0)+' ث'; redraw(); });
    if($('#twCps')) $('#twCps').addEventListener('input',e=>{ tw.cps=+e.target.value; $('#twCpsO').textContent=tw.cps+' حرف/ث'; redraw(); });
    $('#zOn').onchange=e=>{ z.on=e.target.checked; if(z.on){ if(!(+z.to>+z.from)){ z.from=+(bd*0.35).toFixed(1); z.to=+(bd*0.7).toFixed(1); } scrubT=b.t0+Math.min(bd,(+z.from)+0.8); } renderStyle(); redraw(); };
    [['zFrom','from',v=>fmtS(v)+' ث'],['zTo','to',v=>fmtS(v)+' ث'],['zK','k',v=>'×'+(+v).toFixed(1)]].forEach(([id,k,f])=>{ const el=$('#'+id); if(el) el.addEventListener('input',e=>{ z[k]=+e.target.value; $('#'+id+'O').textContent=f(z[k]); if(k!=='k') scrubT=b.t0+Math.min(bd,z[k]+(k==='from'?0.8:-0.1)); redraw(); }); });
  }
  function onCanvasPick(e){
    if(st.style!=='demo'||!pickMode||busy) return;
    const cv=$('#cv'), r=cv.getBoundingClientRect(); const X=(e.clientX-r.left)/r.width*1080, Y=(e.clientY-r.top)/r.height*1920;
    const {c,b,bd}=demoBody(); const local=curT-b.t0;
    if(local<0||curT>b.t1){ toast('روحي لمشهد «📱 العرض» أول'); return; }
    const hh=ReelStyles.demo.hit(c,Math.min(local,bd),X,Y);
    if(pickMode==='tap'){ if(!hh.inside){ toast('اضغطي جوا شاشة الجوال 📱'); return; }
      st.taps.push({t:Math.round(local*100)/100,x:+hh.u.toFixed(3),y:+hh.v.toFixed(3)}); st.taps.sort((x,y)=>x.t-y.t); toast('📍 ضغطة على '+fmtS(local)+' ث'); }
    else if(pickMode==='zoom'){ if(!hh.inside){ toast('اضغطي جوا شاشة الجوال 📱'); return; }
      Object.assign(st.dmZoom,{on:true,x:+hh.u.toFixed(3),y:+hh.v.toFixed(3)}); if(!(+st.dmZoom.to>+st.dmZoom.from)){ st.dmZoom.from=+(bd*0.35).toFixed(1); st.dmZoom.to=+(bd*0.7).toFixed(1); } toast('🔍 تحدد مكان الزوم'); }
    else if(pickMode==='tw'){ st.tw.on=true; if(hh.inside) Object.assign(st.tw,{where:'screen',x:+hh.u.toFixed(3),y:+hh.v.toFixed(3)}); else Object.assign(st.tw,{where:'bg',y:+(Y/1920).toFixed(3)}); toast('⌨️ تحدد مكان الكتابة'); }
    save(); renderStyle(); if(!playing) draw(scrubT!=null?scrubT:curT);
  }
  function renderMedia(){
    $('#media').innerHTML=media.map((m,i)=>`<div class="m">${m.kind==='video'?`<video src="${m.url}" muted playsinline></video>`:`<img src="${m.url}">`}<span>${i+1}</span><button type="button" data-del="${i}">×</button></div>`).join('');
    $$('#media [data-del]').forEach(b=>b.onclick=()=>{media.splice(+b.dataset.del,1);st.map=[];save();saveMedia();renderMedia();updateSmartFitBadge();draw();});
    renderMap();
  }
  function renderMap(){
    const L=lines(); if(!media.length||!L.length){$('#lmapWrap').innerHTML=media.length?'':'<p class="hint">بدون لقطات بيطلع الفيديو نص على خلفية البراند.</p>';return;}
    const opts=i=>{const v=st.map[i];const cur=(v===undefined||v===null||v==='')?String(i%media.length):String(v);
      return media.map((m,j)=>`<option value="${j}" ${cur===String(j)?'selected':''}>لقطة ${j+1}</option>`).join('')+`<option value="none" ${cur==='none'?'selected':''}>بدون</option>`;};
    $('#lmapWrap').innerHTML='<label class="f">أي لقطة مع أي سطر؟</label><div class="lmap">'+L.map((l,i)=>`<span>${esc(plain(l))}</span><select data-i="${i}">${opts(i)}</select>`).join('')+'</div>';
    $$('#lmapWrap select').forEach(s=>s.onchange=()=>{st.map[+s.dataset.i]=s.value;save();draw();});
  }

  function renderVoiceTiming(){
    const box=$('#voiceTiming'); if(!box||!voice) return;
    const c=cfg(); const tl=Reel.buildTimeline(c); const vp=tl.voice; if(!vp){box.innerHTML='';return;}
    const nm=i=>vp.kinds[i]==='hook'?'⚡ الهوك':vp.kinds[i]==='body'?'📱 العرض':esc(plain(vp.texts[i]));
    box.innerHTML='<p class="hint" style="margin:0 0 6px">وقت بداية كل سطر (بالثواني). كل كبسة ± ٠.١ ث</p><div class="lmap" style="grid-template-columns:1fr auto">'+
      vp.texts.map((x,i)=>`<span>${nm(i)}</span><span class="row" dir="ltr" style="gap:4px;margin:0;flex-wrap:nowrap;align-items:center">${i?`<button type="button" class="btn sm" data-vn="${i}" data-d="-0.1">−</button>`:'<span class="btn sm" style="visibility:hidden">−</span>'}<output style="min-width:44px;text-align:center;font-weight:800" dir="ltr">${vp.starts[i].toFixed(1)}</output>${i?`<button type="button" class="btn sm" data-vn="${i}" data-d="0.1">+</button>`:'<span class="btn sm" style="visibility:hidden">+</span>'}</span>`).join('')+
      '</div><button type="button" class="btn sm" id="voiceTimeReset" style="margin-top:8px">↺ توزيع تلقائي</button>';
    $$('#voiceTiming [data-vn]').forEach(b=>b.onclick=()=>{
      const i=+b.dataset.vn; const cur=Reel.buildTimeline(cfg()).voice; if(!cur) return;
      const want=cur.starts[i]-cur.offset+(+b.dataset.d);
      voiceNudge[i]=Math.round((want-cur.base[i])*10)/10;
      renderVoiceTiming(); const lt=Reel.buildTimeline(cfg()); draw(lt.voice?lt.voice.starts[i]+0.05:undefined);
    });
    $('#voiceTimeReset').onclick=()=>{voiceNudge=[];renderVoiceTiming();draw();};
  }
  function stopPrevAudio(){ if(prevAudio){ try{prevAudio.stop();}catch(e){} prevAudio=null; } }

  async function draw(t){
    if(built){updateCaption(); if(document.activeElement&&!/^cv_/.test(document.activeElement.id||'')) fillCover(); scheduleCover(); fillText();}
    if(busy) return; const c=cfg(); await Reel.ensureFonts(c); const tl=Reel.buildTimeline(c);
    $('#durInfo').textContent='المدة الكاملة: '+tl.total.toFixed(1)+' ثانية'+(tl.voice?' · على طول الصوت 🎙️':'');
    if(playing) return;
    const pv=(t===undefined)?((scrubT!=null&&st.style==='demo')?Math.min(scrubT,tl.total):sceneTime(tl,activeScene)):t; curT=pv;
    Reel.drawFrame($('#cv').getContext('2d'),c,tl,pv);
  }

  async function play(){
    if(busy) return; if(playing){playing=false;stopPrevAudio();return;}
    if(voice||music) Reel.primeAudio();
    await Reel.ensureFonts(cfg()); playing=true; $('#play').textContent='⏹ إيقاف المعاينة';
    const c=cfg(); c.playing=true; const tl=Reel.buildTimeline(c); const ctx=$('#cv').getContext('2d'); const t0=performance.now();
    media.forEach(m=>{if(m.kind==='video'){m.el.currentTime=0;}});
    if(aiClip&&aiClip.el){ aiClip.el.currentTime=0; aiClip.el.muted=(st.aiClipMuted!==false); }
    stopPrevAudio(); prevAudio=Reel.startPreviewAudio(c,tl); const pa=prevAudio;
    const f=()=>{
      const t=pa?Math.max(0,pa.now()):(performance.now()-t0)/1000;
      if(!playing||t>tl.total){
        playing=false; $('#play').textContent='▶ تشغيل المعاينة';
        if(pa){ try{pa.stop();}catch(e){} if(prevAudio===pa) prevAudio=null; }
        media.forEach(m=>m.kind==='video'&&m.el.pause());
        if(aiClip&&aiClip.el) aiClip.el.pause();
        draw(); return;
      }
      curT=t; Reel.drawFrame(ctx,c,tl,t); raf=requestAnimationFrame(f);
    }; f();
  }

  function stamp(){const d=new Date();return d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'-'+String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0');}

  async function cover(){
    const cv=document.createElement('canvas'); cv.width=1080; cv.height=1920;
    const blob=await Reel.cover(cv,cfg(),cvObj());
    const name='cover-'+st.theme+'-'+stamp()+'.png';
    window.__lastCover={name,size:blob.size,type:blob.type};
    const file=new File([blob],name,{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})&&/iPhone|iPad|Android/i.test(navigator.userAgent)){try{await navigator.share({files:[file]});return;}catch(e){if(e&&e.name==='AbortError')return;}}
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove();
    toast('تم تحميل الغلاف PNG ✅');
  }

  async function make(){
    if(busy) return; Reel.primeAudio(); playing=false; stopPrevAudio(); busy=true; $('#make').disabled=true; $('#bar').hidden=false; $('#out').innerHTML='';
    $('#status').textContent='عم بصنع الفيديو…'; const bar=$('#bar i'); bar.style.width='0';
    try{
      const r=await Reel.record($('#cv'),cfg(),p=>{bar.style.width=(p*100).toFixed(0)+'%';});
      bar.style.width='100%';
      const ext=r.type.includes('mp4')?'mp4':'webm'; const name='reel-'+st.theme+'-'+(st.style||'classic')+'-'+stamp()+'.'+ext;
      const url=URL.createObjectURL(r.blob); window.__lastReel={name,size:r.blob.size,type:r.type,mime:r.mime,audio:r.audio,url};
      $('#out').innerHTML=`<video src="${url}" controls playsinline></video>
        <a class="btn main big" id="dl" href="${url}" download="${name}">⬇ تنزيل الفيديو</a>
        <p class="hint" style="text-align:center">إذا واتساب أو إنستغرام رفض الفيديو، ابعتيه لـTab وبصلحه</p>
        <div class="row"><button type="button" class="btn" id="share" hidden style="flex:1">📲 حفظ بالصور / مشاركة</button><button type="button" class="btn" id="cov2" style="flex:1">🖼 تحميل الغلاف PNG</button></div>
        <p class="hint" style="text-align:center">${ext.toUpperCase()} · ${(r.blob.size/1048576).toFixed(1)} MB · ${r.duration.toFixed(1)} ث</p>
        <a class="btn big" style="background:#25D366;color:#fff;margin-top:8px" href="${WA}" target="_blank" rel="noopener">💬 ابعتيلي للمراجعة</a>
        ${ext==='webm'?'<p class="note">هالمتصفح طلّع WebM. إذا إنستغرام ما قبله، افتحي الموقع من Safari على الآيفون.</p>':''}`;
      $('#cov2').onclick=cover;
      const file=new File([r.blob],name,{type:r.type});
      if(navigator.canShare&&navigator.canShare({files:[file]})){const b=$('#share');b.hidden=false;b.onclick=()=>navigator.share({files:[file]}).catch(()=>{});}
      $('#status').textContent='جاهز ✅ والكابشن تحت 👇'; $('#out').scrollIntoView({behavior:'smooth',block:'nearest'});
    }catch(e){ console.error(e); $('#status').textContent= e.message==='no-mediarecorder'||e.message==='no-capture' ? 'هالمتصفح ما بيدعم تصنيع الفيديو. جربي Safari أو Chrome محدث.' : 'صار خطأ: '+e.message; }
    busy=false; $('#make').disabled=false; draw();
  }

  const restored=(async()=>{try{const p=JSON.parse(localStorage.getItem(MKEY)||'null'); if(p){const u=await unpackMedia(p); if(!media.length){media=u.out; coverImg=u.cov;} if(!introCustomImg && u.ic){introCustomImg=u.ic;} if(built){fill();draw();}}}catch(e){}})();

  return {
    show(){if(!built)build(); draw();},
    prefill(s){
      stash(); themeDefaults(s.theme, false);
      st.hook=s.hook; st.lines=s.lines.join('\n'); st.map=[]; st.style='classic'; st.draftId=null; st.capEdited=false; st.cvEdited={};
      const P=STYLE_PICK[s.title];
      if(P){st.style=P.style; Object.keys(P).forEach(k=>{if(k!=='style')st[k]=JSON.parse(JSON.stringify(P[k]));});}
      activeScene='body'; save(); clean(); if(built) fill();
      toast(P?'انفتح السكريبت بنمط «'+ReelStyleMeta.find(m=>m.id===st.style).name+'» ✅':'انفتح السكريبت بصانع الريلز ✅');
    },
    previewScene(name){ activeScene=name; if(built){$$('#sceneBar button').forEach(b=>b.classList.toggle('on',b.dataset.sc===name));} return draw(); },
    selectBrand(t){ themeDefaults(t, true); if(built) fill(); save(); return draw(); },
    _st:()=>st, _media:()=>media, _draw:draw, _voice:()=>({voice,music,voiceNudge}), _cfg:()=>cfg(), _cover:cover, restored
  };
})();

/* ---------- help («تعليمات») ---------- */
const Help=(function(){
  const H=[
   ['✨ الكبسولة الملوّنة وتمييز الكلمات','<li>حطي الكلمة بين أقواس مربعة <code>[Glow]</code> أو نجمتين <code>*مي*</code> ← بتطلع داخل كبسولة بلون البراند 🎨</li><li>بتمشي بالهوك، الكلام، الخاتمة، والغلاف.</li>'],
   ['🌸 اختاري البراند بكبسة وحدة','<li>Glow Up 365 · البوصلة · المجتمع المحاسبي ← بضغطة وحدة بيتضبطوا الألوان، الشخصية الـ 3D، إطار العرض، والخاتمة التفاعلية لحالهم.</li>'],
   ['👩‍💻 الشخصيات الثلاث وكليب AI','<li>اختاري الشخصية المناسبة + نمط الظهور + <b>وضعية الشخصية</b> (<b>تغيير تلقائي ✨</b> بيبدّل بين الأمامي والتأشير والزاوية والجانبي تلقائيًا بين المشاهد، أو تختاري وضعية ثابتة).</li><li>إذا عملتِ لقطة AI بتحكي (بـ Kling أو Hedra)، ارفعيها بخانة <b>كليب AI للمقدمة</b> وبتركب تلقائيًا كمشهد أول!</li>'],
   ['💻 أشكال العرض الأربعة والتصوير من فوق','<li>عندك ٤ أشكال عرض: <b>إطار موبايل</b> · <b>إطار لابتوب</b> · <b>كرت عائم مكبّر</b> · <b>تصوير من فوق ✋📱</b> (التلفون بيدك وشاشتك جواته!).</li><li>بلابتوب، إذا رفعتِ سكرين شوت تلفون الاستوديو بيضبطها تلقائيًا بدون أي تمطيط (بتمرير ناعم أو توسيط مع خلفية متناسقة).</li><li>فعّلي <b>سهم الماوس التفاعلي</b> ليمر ويكبس على أداتك بلمعة لطيفة ✨</li>'],
   ['💬 الخاتمة التفاعلية','<li>لـ Glow Up والبوصلة: بتكتب الكلمة بالتعليقات تلقائيًا، السهم بيكبس «إرسال» وتتحول لـ «تم ✓» وتطلع رسالة التأكيد!</li><li>للمجتمع المحاسبي: خاتمة نظيفة باسم الحساب @pro.accounting.tools والرابط بالبايو بدون تعليق وبدون اسم شخصي.</li>'],
   ['🖼 تحميل غلاف الريل PNG','<li>بكبس زر <b>تحميل غلاف الريل PNG</b> بينزل غلاف نظيف بألوان البراند والشخصية، متوازن داخل مربع بروفايل إنستغرام (4:5).</li>'],
   ['📲 التنزيل على الآيفون','<li>بعد «اصنعي الفيديو» اضغطي «📲 حفظ بالصور / مشاركة» ← «حفظ الفيديو» ← بيروح على <b>الصور</b>.</li><li>إذا ضغطتي «تنزيل»: بيروح على تطبيق <b>الملفات</b> ← «التنزيلات».</li>'],
   ['🎙️ صوت + كلمات متزامنة','<li>ارفعي صوتك أو سجّليه مباشرة بقسم ٢، واختاري نمط <b>كلام متحرك</b> ← كل كلمة بتطلع وقت ما تحكيها.</li><li>التوقيت تلقائي، وبتقدري تزبطيه <b>كلمة كلمة</b> أو <b>بالضغط</b> مع الصوت. الكلمة بين <code>*نجمتين*</code> بتطلع أكبر وملوّنة.</li>'],
   ['🤳 ديمو جوال + ضغطات + كتابة','<li>نمط <b>ديمو جوال</b>: تسجيل شاشتك جوا جوال بإيد مرسومة (اختاري لون الإيد).</li><li>من «الضغط على المعاينة» اختاري <b>📍 ضغطة إصبع</b> واضغطي عالشاشة بالمعاينة بالوقت اللي بدك ← بيطلع إصبع بيكبس مع دائرة.</li><li><b>⌨️ كتابة آلية</b>: جملة بتنكتب حرف حرف بشريط بحث أو شات أو ملاحظة، و<b>🔍 زوم</b> على أي منطقة.</li>'],
   ['🎨 بوكس الثيم','<li>اكتبي وصف زي «وردي ناعم فخم» أو «رمضان ذهبي» ← بيطلعلك ثيم كامل (ألوان + خط + زخرفة). «🎲 جربي غيره» بيعطيكي نسخة ثانية، و«💾 احفظي» بيضيفه لاختيارات البراند.</li>'],
   ['🆘 إذا صار شي','<li>إذا انرفض الفيديو، <b>ابعتيه لـTab</b> وبصلحه 🤍</li>']];

  function open(){ if(!el){ el=document.createElement('div'); el.className='sheet'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label','تعليمات');
      el.innerHTML=`<div class="sheet-in"><div class="sheet-h"><b>ⓘ تعليمات صانع الريلز</b><button class="btn sm" data-x aria-label="سكري">✕</button></div>
        ${H.map(([t,b],i)=>`<details ${i<3||i===H.length-1?'open':''}><summary>${t}</summary><ul>${b}</ul></details>`).join('')}
        <a class="btn big" style="background:#25D366;color:#fff;margin-top:12px" href="${WA}" target="_blank" rel="noopener">💬 ابعتي لـTab</a></div>`;
      document.body.appendChild(el); el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-x]')) close();}); }
    el.classList.add('on'); document.body.style.overflow='hidden'; }
  function close(){ if(el) el.classList.remove('on'); document.body.style.overflow=''; }
  document.addEventListener('keydown',e=>{if(e.key==='Escape') close();});
  return {open,close};
})();

/* ---------- lessons ---------- */
const LESSONS=[
 {id:'film',t:'تصوير شاشة الجوال',steps:[
  'افتحي الإعدادات ← مركز التحكم، وأضيفي «تسجيل الشاشة» إذا مش موجود.',
  'شغلي «عدم الإزعاج» (أو التركيز) قبل ما تسجلي، عشان ما يطلع إشعار شخصي بالفيديو.',
  'نظفي الشاشة: شحن مش واطي، وسكري التطبيقات اللي ما بدك ياها تبين.',
  'اسحبي مركز التحكم من فوق يمين، واضغطي زر التسجيل ⏺، بيعدّ ٣ ثواني.',
  'افتحي التطبيق/الموقع، واسكرولي ببطء وهدوء، وقفي ثانية عند الشي المهم.',
  'سجلي مقاطع قصيرة (٥–١٠ ثواني) لكل فكرة، أسهل بالمونتاج من مقطع طويل.',
  'وقفي التسجيل من الشريط الأحمر فوق، والفيديو بيروح على الصور.',
  'نصيحة: سكرين شوت طويل (صفحة كاملة) بيشتغل حلو بإطار الجوال بصانع الريلز.']},
 {id:'voice',t:'الفويس أوفر',opt:true,steps:[
  'هاد الدرس اختياري: الريلز بالنص على الشاشة ممتاز ولحاله بيكفي.',
  'اختاري غرفة هادية وناعمة (فيها سجاد/ستاير/فرشات) عشان الصدى يقل.',
  'خلي الجوال على بعد شبر من تمك، ومش قدامه مباشرة (شوي عالجنب).',
  'اقرئي السكريبت بصوت عالي مرتين قبل التسجيل.',
  'احكي أبطأ من العادي بشوي، ووقفي نفس صغير بين الجمل.',
  'سجلي بتطبيق «مذكرات صوتية»، وإذا غلطتي كمّلي من أول الجملة، بنقص الغلط بالمونتاج.',
  'إذا بدك، ابعتيلي التسجيل وبحط عليه التأثير اللي بتحبيه.']},
 {id:'sync',t:'الصوت والكلمات المتزامنة 🎙️🔤',steps:[
  'بصانع الريلز، بقسم ٢ «الهوك والكلام»: يا ترفعي ملف صوت (من «مذكرات صوتية» أو صوت AI عملتيه بـ CapCut)، يا تكبسي «🔴 سجّلي بصوتك هون» وتحكي مباشرة، وبس تخلصي اكبسي «⏹ وقّفي التسجيل».',
  'أول مرة Safari بيسألك عن المايك: اختاري «سماح». إذا رفضتي بالغلط، من إعدادات Safari ← الميكروفون ← سماح.',
  'الكلام اللي بيطلع عالشاشة بياخده من السكريبت (الهوك + السطور)، أو اختاري «نص خاص» واكتبي بالزبط اللي حكيتيه. الكلمة المهمة حطيها بين *نجمتين* لتطلع أكبر وبلون مميز.',
  'من «🎬 أنماط إضافية» اختاري «🎙️ كلام متحرك»: كل كلمة بتطلع بوقت ما تحكيها، والريل بيطول على قد صوتك. أو خلي أي نمط ثاني وفعّلي «اعرضي الكلمات فوق الفيديو».',
  'اختاري «حركة الكلمات»: «تنويع تلقائي ✨» بيغيّر الحركة كل جملة، أو ثبتي وحدة (نطّة، طلوع، كاريوكي، تكديس…).',
  'التوقيت أول شي تلقائي 🤖 (بيسمع وين بتحكي ووين بتسكتي). إذا كلمة متأخرة شوي: «📝 كلمة كلمة» وزبطيها بـ − و +، و▶ بتسمعك المقطع.',
  'بدك دقة كاملة؟ «👆 تزامن بالضغط»: اكبسي «ابدئي» واكبسي الزر الكبير مع بداية كل كلمة وإنتي سامعة الصوت.',
  'شغلي المعاينة ▶ وتأكدي، وبعدين «🎬 اصنعي الفيديو» — الصوت بيكون جوا الفيديو جاهز للنشر.']},
 {id:'capcut',t:'المونتاج بـ CapCut خطوة خطوة',steps:[
  'افتحي CapCut واضغطي «مشروع جديد» (New project).',
  'اختاري المقاطع/الصور بالترتيب، واضغطي «إضافة» (Add).',
  'تأكدي إن النسبة 9:16 (من «النسبة» Ratio تحت).',
  'قصي البدايات والنهايات الزايدة: اضغطي على المقطع واسحبي أطرافه.',
  'النص: «نص» Text ← «إضافة نص»، اكتبي السطر، وخليه بالنص بعيد عن أعلى وأسفل الشاشة.',
  'إذا في فويس: «نص» ← «تسميات تلقائية» Auto captions، اختاري العربي، وراجعي الكلمات.',
  'التصدير: السهم فوق ← الدقة 1080p و30fps ← تصدير، وبيروح على الصور.',
  'أو اختصري كل هاد: صانع الريلز هون بيعمل النص والإطار والخاتمة لحاله 🎬']},
 {id:'design',t:'تصميم ريلز منتج',steps:[
  'الهوك أول ثانية: جملة عن المشاهِدة نفسها مش عن المنتج («آخر مرة شربتي مي كانت إمتى؟»).',
  'فكرة وحدة بس بكل ريلز: ميزة وحدة، مشكلة وحدة، حل واحد.',
  'بيّني المنتج شغال: سكرين شوت أو تسجيل شاشة حقيقي.',
  'سطر قصير لكل لقطة، ٢–٣ ثواني لكل سطر.',
  'الخاتمة: اسم المنتج + دعوة واضحة (CTA) زي «اكتبيلي Glow وببعتلك الرابط».',
  'ممنوع: السعر، كلمة «مجاني»، والوجوه.',
  'قبل ما تنشري: «ابعتيلي للمراجعة» وبعطيكي رأيي 🤍']}
];
function renderLessons(){
  const done=JSON.parse(localStorage.getItem('hs_lessons')||'{}');
  const n=LESSONS.filter(l=>done[l.id]).length;
  $('#page-lessons').innerHTML=`<h1>الدروس</h1><p class="sub">خلصتي ${n} من ${LESSONS.length} ✅</p>`+LESSONS.map((l,i)=>`
   <details class="card lesson ${done[l.id]?'done':''}" ${i===0?'open':''}><summary><span class="tick">${done[l.id]?'✓':i+1}</span><span>${esc(l.t)} ${l.opt?'<span class="opt">اختياري</span>':''}</span></summary>
   <ol>${l.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
   <button class="btn ${done[l.id]?'':'main'} big" data-done="${l.id}">${done[l.id]?'✓ خلصته (اضغطي للتراجع)':'✅ خلصت هاد الدرس'}</button></details>`).join('');
  $$('#page-lessons [data-done]').forEach(b=>b.onclick=()=>{const d=JSON.parse(localStorage.getItem('hs_lessons')||'{}');d[b.dataset.done]=!d[b.dataset.done];localStorage.setItem('hs_lessons',JSON.stringify(d));renderLessons();if(d[b.dataset.done])toast('برافو 🎉');});
}

/* ---------- products ---------- */
const PRODUCTS=[
 {t:'glow',n:'Glow Up 365',d:'تطبيق روتين يومي: المي، الصلوات، البشرة والشعر، عداد نسبة اليوم، تذكيرات وإشعارات حقيقية، والعادات.',
  film:['إشعار تذكير على شاشة القفل','الضغط على كاسة مي أو صلاة','عداد النسبة وهو يرتفع','قسم العادات والسلسلة'],
  angles:['تسجيل شاشة من فوق لتحت ببطء','لقطة قريبة على الإشعار','الجوال على طاولة بإضاءة ناعمة (بدون وجه)'],
  colors:['#FDF0F2','#F0C4CE','#C4627C','#7A3048'],font:'Cairo، عريض للهوك',voice:'مؤنث، ناعم وهادي، عن روتينها وهدوءها',
  cta:'اكتبيلي «Glow» وببعتلك الرابط + الرابط بالبايو'},
 {t:'compass',n:'البوصلة The Compass',d:'محاسبة بسيطة وبوصلة مالية لأصحاب المشاريع الصغيرة: البيعات، المصاريف، الربح، والمركز المالي.',
  film:['إضافة بيعة','قائمة المصاريف','ملخص الربح والمركز المالي'],
  angles:['تسجيل شاشة بطيء','لقطة دفتر ورقي مقابل الشاشة (بدون وجه)'],
  colors:['#1B2165','#D4AF37','#FFFFFF'],font:'Cairo، رسمي ومرتب',voice:'مؤنث، واضح وعملي، عن مشروعها وأرقامها',
  cta:'ابعتلنا «بوصلة» وبنبعتلك الرابط'},
 {t:'methaq',n:'ميثاق الحفظ',d:'متابعة حفظ القرآن: وِرد يومي ومراجعة تلقائية وتقدم واضح.',
  film:['شاشة وِرد اليوم','الضغط على «تم»','المراجعة التلقائية','نسبة/سجل التقدم'],
  angles:['تسجيل شاشة هادي','الجوال جنب مصحف على طاولة (بدون وجه ولا يدين واضحة)'],
  colors:['#FBF5EA','#C9A24A','#6B4A2B'],font:'Cairo، هادي ومريح',voice:'مؤنث، دافي وروحاني بدون مبالغة',
  cta:'اكتبيلي «ميثاق»'},
 {t:'tools',n:'أدوات المحاسبة (المجتمع المحاسبي المحترف)',d:'أدوات لطلاب المحاسبة.',
  links:[['المعلم الذكي','https://auditing-smart-library.ai.studio'],['المعايير','https://hedayaodat20-cell.github.io/Standards/'],['الدورة المحاسبية','https://hedayaodat20-cell.github.io/Interactive-Accounting-Cycle-Companion/'],['النسب المالية','']],
  film:['سؤال للمعلم الذكي والجواب وهو يطلع','البحث عن معيار وفتحه','الانتقال بين خطوات الدورة','إدخال أرقام بنسبة مالية والنتيجة'],
  angles:['تسجيل شاشة الجوال','لقطة شاشة لابتوب من الجنب (بدون وجه)'],
  colors:['#FCF9F5','#EA580C','#1B2165','#D4AF37'],font:'Cairo',voice:'محايد بالجمع: «جربوا، اسألوا، اكتبوا»، ولا مرة «صبايا» ولا مؤنث بس',
  cta:'كل الأدوات بالرابط بالبايو ✨ · @pro.accounting.tools (بدون تعليق، وبدون اسم شخصي)'},
 {t:'portal',n:'بوابة التدقيق الإلكترونية',d:'منصة لمكاتب التدقيق: تنظيم ملفات العملاء ومراحل العمل.',
  film:['لوحة التحكم','قائمة العملاء وملف عميل','مراحل التدقيق وحالة الملف'],
  angles:['تسجيل شاشة لابتوب نظيف','لقطات ثابتة مرتبة'],
  colors:['#070A22','#1B2165','#D4AF37','#FFFFFF'],font:'Cairo، رسمي',voice:'فصحى رسمية موجهة للمكاتب: «تواصلوا معنا»',
  cta:'تواصلوا معنا لطلب عرض تجريبي'}
];
function renderProducts(){
  $('#page-products').innerHTML=`<h1>منتجاتي</h1><p class="sub">لكل منتج: شو تصوري، أحلى زوايا، ألوانه، دعوته، وشو الممنوع.</p>`+PRODUCTS.map(p=>{const th=TH[p.t];return `
  <article class="card prod" style="border-top:6px solid ${th.accent}"><h2><span style="width:14px;height:14px;border-radius:50%;background:${th.accent};display:inline-block"></span>${esc(p.n)}</h2>
   <p style="margin:0">${esc(p.d)}</p>
   ${p.links?`<div class="blk"><b>الروابط</b>${p.links.map(([a,u])=>u?`<div><a href="${u}" target="_blank" rel="noopener">${esc(a)}</a></div>`:`<div>${esc(a)}</div>`).join('')}</div>`:''}
   <div class="blk"><b>شو تصوري</b><ul>${p.film.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
   <div class="blk"><b>أحلى زوايا</b><ul>${p.angles.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
   <div class="blk"><b>الألوان والخط</b><div class="chips">${p.colors.map(c=>`<span class="chip"><i style="background:${c}"></i><span dir="ltr">${c}</span></span>`).join('')}</div><div style="margin-top:6px">الخط: ${esc(p.font)}</div><div>الأسلوب: ${esc(p.voice)}</div></div>
   <div class="blk"><b>الدعوة (CTA)</b>${esc(p.cta)}</div>
   <div class="blk no"><b>ممنوع</b>السعر · كلمة «مجاني» · الوجوه</div>
   <button class="btn big" style="margin-top:10px;background:${th.bg[0]};color:${th.text};border:1px solid ${th.accent}" data-mk="${p.t}">🎬 ريلز بهوية ${esc(p.n.split(' (')[0])}</button>
  </article>`;}).join('')+`<a class="btn big" style="background:#25D366;color:#fff" href="${WA}" target="_blank" rel="noopener">💬 ابعتيلي للمراجعة</a>`;
  $$('#page-products [data-mk]').forEach(b=>b.onclick=()=>{const t=b.dataset.mk;const s=[...SCRIPTS.store,...SCRIPTS.community].find(x=>x.theme===t);ReelUI.prefill(s);location.hash='#reel';});
}

renderToday(); renderLessons(); renderProducts(); route();
window.__ReelUI=ReelUI;
})();