
/* أنماط الريلز — تنبيهات، زوم وتركيز، قبل وبعد، قائمة ✓، عدّاد، كلام بس، كلام متحرك (v10)، ديمو جوال (v10) */
(function(){
const R=window.Reel, h=R._h;
const {W,H,SAFE_TOP,SAFE_BOTTOM,FONT,S,clamp,ease,easeOut,rr,tokenize,fitFont,drawLine,drawTextBlock,drawBg}=h;
const BOTTOM=H-SAFE_BOTTOM; // 1540
const easeBack=t=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);};
const easeIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const lerp=(a,b,k)=>a+(b-a)*k;
const pop=p=>1+0.28*Math.sin(Math.PI*clamp(p,0,1));
function hexA(hex,a){const m=hex.replace('#','');const n=parseInt(m.length===3?m.split('').map(c=>c+c).join(''):m,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;}
function ell(ctx,s,maxW){s=String(s||'');if(ctx.measureText(s).width<=maxW)return s;while(s.length>1&&ctx.measureText(s+'…').width>maxW)s=s.slice(0,-1);return s+'…';}
function wrapPlain(ctx,s,maxW,maxLines){const words=String(s||'').split(/\s+/).filter(Boolean);const out=[];let cur='';
  for(const w of words){const t=cur?cur+' '+w:w; if(cur&&ctx.measureText(t).width>maxW){out.push(cur);cur=w;} else cur=t;}
  if(cur)out.push(cur); if(out.length>maxLines){const k=out.slice(0,maxLines);k[maxLines-1]=ell(ctx,out.slice(maxLines-1).join(' '),maxW);return k;} return out;}
function listLayout(ctx,items,colW,maxH,start,min,wt){ // largest size where every bullet fits (≤3 lines each)
  for(let s=start;;s-=2){ const r=Math.round(s*0.42), tw=colW-2*r-22; ctx.font=`${wt} ${s}px ${S.body}`; const gap=Math.round(s*0.55);
    const rows=items.map(x=>wrapPlain(ctx,x,tw,s<=min?3:99)); const total=rows.reduce((a,l)=>a+l.length*s*1.28,0)+gap*(rows.length-1);
    if(s<=min||(total<=maxH&&rows.every(l=>l.length<=3))) return {size:s,rows:rows.map((l,i)=>l.length<2?l:evenWrap(ctx,items[i],tw,l.length)),total,gap}; } }
function evenWrap(ctx,s,maxW,n){ // same number of lines, but no lonely last word
  let lo=maxW*0.5,hi=maxW,best=wrapPlain(ctx,s,maxW,99); for(let k=0;k<8;k++){const mid=(lo+hi)/2,t=wrapPlain(ctx,s,mid,99); if(t.length<=n){best=t;hi=mid;} else lo=mid;} return best; }
function media(cfg,i){const L=cfg.mediaList||[];return L[i]||null;}
function playIf(cfg,m){if(m&&m.kind==='video'&&cfg.playing&&m.el.paused)m.el.play().catch(()=>{});}
function coverDraw(ctx,m,x,y,w,hh,zoom){const sc=Math.max(w/m.w,hh/m.h)*(zoom||1);const vw=m.w*sc,vh=m.h*sc;try{ctx.drawImage(m.el,x+(w-vw)/2,y+(hh-vh)/2,vw,vh);}catch(e){}}
const blurCache=new WeakMap();
function blurred(m){ // cheap blur that works everywhere (no ctx.filter on Safari): downscale then upscale
  if(m.kind==='video') return null; if(blurCache.has(m)) return blurCache.get(m);
  const c=document.createElement('canvas');const k=24/Math.max(m.w,m.h)*2;c.width=Math.max(4,Math.round(m.w*k));c.height=Math.max(4,Math.round(m.h*k));
  const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.drawImage(m.el,0,0,c.width,c.height);
  const c2=document.createElement('canvas');c2.width=c.width*4;c2.height=c.height*4;const x2=c2.getContext('2d');x2.imageSmoothingEnabled=true;x2.imageSmoothingQuality='high';x2.drawImage(c,0,0,c2.width,c2.height);
  blurCache.set(m,c2);return c2;}
function iconText(th){return {'Glow Up 365':'Glow','البوصلة':'بوصلة','ميثاق الحفظ':'ميثاق','المجتمع المحاسبي المحترف':'أدوات','بوابة التدقيق الإلكترونية':'تدقيق'}[th.name]||th.name.slice(0,4);}
function checkPath(ctx,cx,cy,s,p){ // animated tick, p 0..1
  const a=[cx-0.32*s,cy+0.02*s],b=[cx-0.08*s,cy+0.26*s],c=[cx+0.36*s,cy-0.24*s];
  const l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]),L=(l1+l2)*clamp(p,0,1);
  ctx.beginPath();ctx.moveTo(a[0],a[1]);
  if(L<=l1){ctx.lineTo(a[0]+(b[0]-a[0])*L/l1,a[1]+(b[1]-a[1])*L/l1);} else {ctx.lineTo(b[0],b[1]);const k=(L-l1)/l2;ctx.lineTo(b[0]+(c[0]-b[0])*k,b[1]+(c[1]-b[1])*k);}
  ctx.stroke();}
function crossPath(ctx,cx,cy,s,p){const d=0.26*s;const p1=clamp(p*2,0,1),p2=clamp(p*2-1,0,1);ctx.beginPath();
  ctx.moveTo(cx+d,cy-d);ctx.lineTo(cx+d-2*d*p1,cy-d+2*d*p1); if(p2>0){ctx.moveTo(cx-d,cy-d);ctx.lineTo(cx-d+2*d*p2,cy-d+2*d*p2);} ctx.stroke();}
function badge(ctx,cx,cy,r,fill,kind,p,col){ctx.save();ctx.translate(cx,cy);const s=pop(p)*easeOut(clamp(p*2,0,1));ctx.scale(s,s);ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
  ctx.strokeStyle=col||'#fff';ctx.lineWidth=r*0.2;ctx.lineCap='round';ctx.lineJoin='round';(kind==='x'?crossPath:checkPath)(ctx,0,0,r*2,clamp(p*1.6-0.2,0,1));ctx.restore();}
function txt(ctx,s,x,y,font,col,align,maxW){ctx.font=font;ctx.fillStyle=col;ctx.textAlign=align||'right';ctx.direction='rtl';ctx.textBaseline='middle';ctx.fillText(maxW?ell(ctx,s,maxW):s,x,y);}

/* ============ 1) تنبيهات ============ */
const notifs={
  step:c=>Math.max(0.9,c.lineSec*0.7),
  list:c=>(c.notifs||[]).filter(n=>n&&(n.t||n.b)).slice(0,6),
  dur(c){const n=Math.max(1,this.list(c).length);return 0.6+n*this.step(c)+1.4;},
  draw(ctx,c,th,local){
    const L=this.list(c), n=L.length, step=this.step(c), ns=clamp(S.line,0.85,1.2);
    const px=150,pw=780,py0=330,ph=1290; const rise=easeOut(clamp((local+0.3)/0.75,0,1)); const py=py0+(1-rise)*900;
    // phone body
    ctx.save();ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=70;ctx.shadowOffsetY=30;rr(ctx,px,py,pw,ph,96);ctx.fillStyle='#0B0B0F';ctx.fill();ctx.restore();
    const bz=16,sx=px+bz,sy=py+bz,sw=pw-2*bz,sh=ph-2*bz;
    ctx.save();rr(ctx,sx,sy,sw,sh,82);ctx.clip();
    const g=ctx.createLinearGradient(0,sy,0,sy+sh);g.addColorStop(0,th.dark?th.bg[0]:hexA(th.text,1));g.addColorStop(1,'#07070B');ctx.fillStyle=g;ctx.fillRect(sx,sy,sw,sh);
    const rg=ctx.createRadialGradient(sx+sw*0.3,sy+sh*0.18,0,sx+sw*0.3,sy+sh*0.18,sw*0.9);rg.addColorStop(0,hexA(th.accent,.55));rg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=rg;ctx.fillRect(sx,sy,sw,sh);
    const rg2=ctx.createRadialGradient(sx+sw*0.85,sy+sh*0.75,0,sx+sw*0.85,sy+sh*0.75,sw*0.8);rg2.addColorStop(0,hexA(th.accent,.25));rg2.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=rg2;ctx.fillRect(sx,sy,sw,sh);
    // status + clock
    ctx.fillStyle='#000';rr(ctx,px+pw/2-80,sy+22,160,46,23);ctx.fill();
    txt(ctx,c.date||'',px+pw/2,sy+140,`600 38px ${S.body}`,'rgba(255,255,255,.85)','center');
    ctx.save();ctx.direction='ltr';txt(ctx,c.clock||'9:41',px+pw/2,sy+250,`700 170px ${S.body}`,'rgba(255,255,255,.95)','center');ctx.restore();
    // cards
    const top=sy+390, avail=BOTTOM-30-top, gap=16; const ch=Math.min(178,(avail-(Math.max(n,1)-1)*gap)/Math.max(n,1));
    const cw=sw-44, cx=sx+22; const arrive=i=>0.55+i*step;
    for(let i=0;i<n;i++){
      const ta=arrive(i); if(local<ta) continue; const k=clamp((local-ta)/0.55,0,1);
      let push=0; for(let j=i+1;j<n;j++){const tj=arrive(j); if(local>tj) push+=easeBack(clamp((local-tj)/0.5,0,1));}
      const y=top+push*(ch+gap)-(1-easeBack(k))*(ch*0.9); const a=clamp(k*2.2,0,1); const sc=0.92+0.08*easeBack(k);
      ctx.save();ctx.globalAlpha*=a;ctx.translate(cx+cw/2,y+ch/2);ctx.scale(sc,sc);ctx.translate(-cw/2,-ch/2);
      rr(ctx,0,0,cw,ch,38);ctx.fillStyle='rgba(38,34,40,.78)';ctx.fill();ctx.strokeStyle='rgba(255,255,255,.10)';ctx.lineWidth=2;ctx.stroke();
      const isz=Math.min(84,ch-44);const ix=cw-24-isz, iy=(ch-isz)/2;
      rr(ctx,ix,iy,isz,isz,isz*0.24);const ig=ctx.createLinearGradient(ix,iy,ix+isz,iy+isz);ig.addColorStop(0,th.accent);ig.addColorStop(1,th.dark?th.bg[1]:th.text);ctx.fillStyle=ig;ctx.fill();
      const it=iconText(th);ctx.font=`800 ${Math.round(isz*0.3)}px ${S.body}`;const tw=ctx.measureText(it).width;const fs=Math.round(isz*0.3*Math.min(1,(isz*0.86)/tw));
      txt(ctx,it,ix+isz/2,iy+isz/2+2,`800 ${fs}px ${S.body}`,'#fff','center');
      const N=L[i], tx=ix-22, tmax=tx-30; const timeW=N.time?(ctx.font=`500 28px ${S.body}`,ctx.measureText(N.time).width+16):0;
      const two=ch>=120&&N.b;
      txt(ctx,N.t||'',tx,two?ch*0.35:ch/2,`800 ${Math.round(40*ns)}px ${S.body}`,'#fff','right',tmax-timeW-24);
      if(N.time) txt(ctx,N.time,24,two?ch*0.35:ch/2,`500 29px ${S.body}`,'rgba(255,255,255,.55)','left');
      if(two){ctx.font=`500 ${Math.round(35*ns)}px ${S.body}`;const bl=wrapPlain(ctx,N.b,tmax,ch>=170?2:1);bl.forEach((s,q)=>txt(ctx,s,tx,ch*0.35+50*ns+q*44*ns-(bl.length>1?6:0),`500 ${Math.round(35*ns)}px ${S.body}`,'rgba(255,255,255,.88)','right'));}
      ctx.restore();
    }
    ctx.restore();
    ctx.strokeStyle='rgba(255,255,255,.16)';ctx.lineWidth=3;rr(ctx,px+1.5,py+1.5,pw-3,ph-3,96);ctx.stroke();
  }
};

/* ============ 2) زوم وتركيز ============ */
const zoom={
  seg:c=>c.lineSec+0.6,
  spots(c){let s=(c.spots||[]).filter(p=>p&&isFinite(p.x)).slice(0,3); if(!s.length){const L=c.lines.slice(0,3);s=(L.length?L:['']).map((t,i,arr)=>({x:0.5,y:(i+1)/(arr.length+1),cap:t}));} return s;},
  dur(c){return 1.0+this.spots(c).length*this.seg(c)+1.0;},
  draw(ctx,c,th,local,dur){
    const m=media(c,0); const sp=this.spots(c), n=sp.length, seg=this.seg(c);
    const vx=80,vy=600,vw=920,vh=BOTTOM-600; const intro=easeOut(clamp((local+0.3)/0.6,0,1));
    ctx.save();ctx.translate(0,(1-intro)*120);
    ctx.save();ctx.shadowColor='rgba(0,0,0,.25)';ctx.shadowBlur=50;ctx.shadowOffsetY=24;rr(ctx,vx-12,vy-12,vw+24,vh+24,56);ctx.fillStyle=th.bezel;ctx.fill();ctx.restore();
    ctx.save();rr(ctx,vx,vy,vw,vh,46);ctx.clip();ctx.fillStyle=th.dark?'#0d1030':'#fff';ctx.fillRect(vx,vy,vw,vh);
    const iw=m?m.w:1080, ih=m?m.h:1920; const base=vw/iw; const ihS=ih*base; // image height at zoom 1
    const zf=Math.min(2.1,Math.max(1.6,ihS/vh>1.4?2.0:1.8));
    const meanY=sp.reduce((a,p)=>a+p.y,0)/n;
    const camFor=(p,z)=>{const hw=0.5/z, hh=vh/(2*ihS*z);return {x:hw>=0.5?0.5:clamp(p.x,hw,1-hw),y:hh>=0.5?0.5:clamp(p.y,hh,1-hh),z};};
    const ov=camFor({x:0.5,y:meanY},1);
    // keyframes
    let cam=ov, hole=null, holeA=0, circP=0, capI=-1, capLocal=0, capOut=0;
    const t1=1.0;
    if(local<t1){cam=ov;}
    else{
      const k=Math.min(n-1,Math.floor((local-t1)/seg)); const lt=local-t1-k*seg;
      if(local>=t1+n*seg){ // zoom out
        const q=easeIO(clamp((local-t1-n*seg)/0.8,0,1)); const last=camFor(sp[n-1],zf); cam={x:lerp(last.x,ov.x,q),y:lerp(last.y,ov.y,q),z:lerp(last.z,ov.z,q)};
        hole=sp[n-1];holeA=1-q;circP=1;capI=n-1;capLocal=99;capOut=clamp(q*2,0,1);
      } else {
        const from=k===0?ov:camFor(sp[k-1],zf); const to=camFor(sp[k],zf); const mv=easeIO(clamp(lt/0.85,0,1)); const push=1+0.05*clamp((lt-0.85)/(seg-0.85),0,1);
        cam={x:lerp(from.x,to.x,mv),y:lerp(from.y,to.y,mv),z:lerp(from.z,to.z,mv)*push};
        const hp=k===0?sp[0]:{x:lerp(sp[k-1].x,sp[k].x,mv),y:lerp(sp[k-1].y,sp[k].y,mv)};
        hole=hp; holeA=k===0?clamp((lt-0.5)/0.4,0,1):1; circP=clamp((lt-0.8)/0.55,0,1); capI=k; capLocal=lt-0.75; capOut=clamp((lt-(seg-0.25))/0.25,0,1);
        if(k===n-1) capOut=0;
      }
    }
    const s=base*cam.z; const ox=vx+vw/2-cam.x*iw*s, oy=vy+vh/2-cam.y*ih*s;
    if(m){playIf(c,m);try{ctx.drawImage(m.el,ox,oy,iw*s,ih*s);}catch(e){}} else {ctx.fillStyle=th.soft;ctx.fillRect(vx,vy,vw,vh);}
    if(hole&&holeA>0){
      const hx=ox+hole.x*iw*s, hy=oy+hole.y*ih*s, R=150;
      ctx.save();ctx.beginPath();ctx.rect(vx,vy,vw,vh);ctx.arc(hx,hy,R,0,Math.PI*2,true);ctx.fillStyle=`rgba(10,8,20,${0.55*holeA})`;ctx.fill('evenodd');ctx.restore();
      if(circP>0){ctx.save();ctx.globalAlpha*=holeA;ctx.lineCap='round';ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=18;ctx.beginPath();ctx.arc(hx,hy,R+4,-Math.PI/2,-Math.PI/2+Math.PI*2*easeOut(circP));ctx.stroke();
        ctx.strokeStyle=th.accent;ctx.lineWidth=10;ctx.stroke();
        const bp=clamp((circP-0.5)*2,0,1); if(bp>0){const bx=hx+R*0.72,by=hy-R*0.72;ctx.save();ctx.translate(bx,by);const sc=pop(bp)*easeOut(bp);ctx.scale(sc,sc);ctx.beginPath();ctx.arc(0,0,40,0,Math.PI*2);ctx.fillStyle=th.accent;ctx.fill();
          txt(ctx,String((capI>=0?capI:0)+1),0,3,`900 46px ${S.body}`,th.pillText,'center');ctx.restore();}
        ctx.restore();}
    }
    ctx.restore();ctx.restore();
    if(capI>=0&&sp[capI].cap) drawTextBlock(ctx,th,sp[capI].cap,{top:SAFE_TOP+100,bottom:vy-40,size:74,min:46,weight:800,maxLines:3,pad:80,local:capLocal,out:capOut,anchor:'center',scale:S.line});
  }
};

/* ============ 3) قبل وبعد ============ */
const ba={
  p:c=>Math.max(1.2,c.lineSec*1.0),
  dur(c){return this.p(c)+1.1+this.p(c)+0.8+1.8;},
  draw(ctx,c,th,local,dur){
    const P=this.p(c); const X=80,Y=360,Wd=920,Hd=BOTTOM-360; const intro=easeOut(clamp((local+0.3)/0.6,0,1));
    const tW=P, tB=P+1.1, tS=tB+P, tE=tS+0.8;
    let d; // divider x: before = [d, X+Wd], after = [X, d]
    if(local<tW) d=X; else if(local<tB) d=X+Wd*easeIO((local-tW)/1.1); else if(local<tS) d=X+Wd; else d=X+Wd-Wd/2*easeBack(clamp((local-tS)/0.8,0,1));
    const splitK=clamp((local-tS)/0.8,0,1);
    const imgMode=c.baMode==='img'&&media(c,0)&&media(c,1);
    ctx.save();ctx.translate(0,(1-intro)*140);
    ctx.save();ctx.shadowColor='rgba(0,0,0,.22)';ctx.shadowBlur=50;ctx.shadowOffsetY=24;rr(ctx,X,Y,Wd,Hd,50);ctx.fillStyle='#fff';ctx.fill();ctx.restore();
    const side=(isAfter)=>{
      ctx.save();rr(ctx,X,Y,Wd,Hd,50);ctx.clip();ctx.beginPath();if(isAfter)ctx.rect(X,Y,d-X,Hd);else ctx.rect(d,Y,X+Wd-d,Hd);ctx.clip();
      if(imgMode){const m=media(c,isAfter?1:0);playIf(c,m);ctx.fillStyle='#111';ctx.fillRect(X,Y,Wd,Hd);coverDraw(ctx,m,X,Y,Wd,Hd,1+0.03*clamp(local/dur,0,1));
        if(!isAfter){ctx.fillStyle='rgba(70,64,72,.38)';ctx.fillRect(X,Y,Wd,Hd);} }
      else{
        ctx.fillStyle=isAfter?(th.dark?hexA(th.accent,.22):'#FFFFFF'):(th.dark?'rgba(255,255,255,.05)':'#EEEAEC');ctx.fillRect(X,Y,Wd,Hd);
        if(isAfter&&!th.dark){ctx.fillStyle=th.soft;ctx.fillRect(X,Y,Wd,Hd);}
        const items=((isAfter?c.baAfter:c.baBefore)||[]).slice(0,6);
        const appear=isAfter?tW+0.5:0.15, wt=isAfter?800:600, col=isAfter?th.text:(th.dark?'rgba(255,255,255,.6)':'#6F6469');
        const ic=isAfter?th.accent:(th.dark?'rgba(255,255,255,.35)':'#B8AEB3');
        // big while one side fills the card, re-fitted to half width once they split (crossfade, no jump)
        const list=(cx,colW,alpha)=>{ if(alpha<=0.01||!items.length) return;
          const L=listLayout(ctx,items,colW,Hd-250,Math.round((colW>600?74:64)*S.line),34,wt);
          const r=Math.round(L.size*0.42), right=cx+colW/2, tw=colW-2*r-22; let y=Y+170+(Hd-230-L.total)/2;
          L.rows.forEach((ls,i)=>{const k=easeOut(clamp((local-appear-i*0.18)/0.4,0,1)); const hgt=ls.length*L.size*1.28; if(k>0){
            ctx.save();ctx.globalAlpha*=k*alpha;const yy=y+(1-k)*30, y1=yy+L.size*0.64;
            ctx.beginPath();ctx.arc(right-r,y1,r,0,Math.PI*2);ctx.fillStyle=ic;ctx.fill();ctx.strokeStyle=isAfter?th.pillText:'#fff';ctx.lineWidth=Math.max(5,r*0.24);ctx.lineCap='round';(isAfter?checkPath:crossPath)(ctx,right-r,y1,r*2,1);
            ls.forEach((l,q)=>txt(ctx,l,right-2*r-22,y1+q*L.size*1.28,`${wt} ${L.size}px ${S.body}`,col,'right'));
            ctx.restore();} y+=hgt+L.gap;});
        };
        if(splitK<1) list(X+Wd/2,Wd-130,1-splitK);
        if(splitK>0) list(isAfter?X+Wd*0.25:X+Wd*0.75,Wd*0.5-46,splitK);
      }
      ctx.restore();
    };
    side(false); side(true);
    // labels
    const lab=(isAfter)=>{const vis=isAfter?d-X:X+Wd-d; if(vis<160) return; const a=clamp((vis-160)/120,0,1); const cx=isAfter?(X+d)/2:(d+X+Wd)/2;
      const s=isAfter?(c.baL2||'بعد'):(c.baL1||'قبل'); ctx.save();ctx.globalAlpha*=a;ctx.font=`900 54px ${S.title}`;const w=ctx.measureText(s).width+140;
      rr(ctx,cx-w/2,Y+46,w,92,46);ctx.fillStyle=isAfter?th.accent:'rgba(60,52,58,.82)';ctx.fill();
      txt(ctx,s,cx+w/2-36,Y+94,`900 54px ${S.title}`,isAfter?th.pillText:'#fff','right');
      const bp=isAfter?clamp((local-tW-0.7)/0.6,0,1):clamp((local-0.35)/0.6,0,1);
      badge(ctx,cx-w/2+46,Y+92,28,isAfter?'#2FA36B':'#D2454A',isAfter?'v':'x',bp,'#fff');ctx.restore();};
    lab(false); lab(true);
    // divider
    if(d>X+4&&d<X+Wd-4){ctx.fillStyle='#fff';ctx.shadowColor='rgba(0,0,0,.3)';ctx.shadowBlur=16;ctx.fillRect(d-5,Y,10,Hd);ctx.beginPath();ctx.arc(d,Y+Hd/2,48,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
      ctx.fillStyle=th.dark?th.bg[1]:th.text;ctx.beginPath();ctx.moveTo(d-30,Y+Hd/2);ctx.lineTo(d-12,Y+Hd/2-16);ctx.lineTo(d-12,Y+Hd/2+16);ctx.fill();ctx.beginPath();ctx.moveTo(d+30,Y+Hd/2);ctx.lineTo(d+12,Y+Hd/2-16);ctx.lineTo(d+12,Y+Hd/2+16);ctx.fill();}
    ctx.restore();
  }
};

/* ============ 4) قائمة ✓ ============ */
const check={
  step:c=>Math.max(0.8,c.lineSec*0.55),
  items:c=>(c.ckItems||[]).slice(0,7),
  dur(c){return 0.5+Math.max(1,this.items(c).length)*this.step(c)+1.6;},
  bg(ctx,th,t,c){drawBg(ctx,th,t); const m=c.ckBlur&&media(c,0); if(!m) return; const b=blurred(m); if(!b) return;
    ctx.save();const z=1.08+0.03*Math.sin(t*0.4);const sc=Math.max(W/b.width,H/b.height)*z;ctx.globalAlpha=0.9;ctx.drawImage(b,(W-b.width*sc)/2,(H-b.height*sc)/2,b.width*sc,b.height*sc);
    ctx.globalAlpha=1;const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,hexA(th.bg[0],.55));g.addColorStop(1,hexA(th.bg[1],.68));ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore();},
  draw(ctx,c,th,local){
    const it=this.items(c), n=Math.max(it.length,1), step=this.step(c);
    const rowH=n<=4?200:n<=5?170:n<=6?150:132, titleH=c.ckTitle?150:30, ph=titleH+rowH*n+100; const px=80,pw=920; const py=Math.max(SAFE_TOP+130,(SAFE_TOP+130+BOTTOM)/2-ph/2);
    const intro=easeBack(clamp((local+0.3)/0.6,0,1));
    ctx.save();ctx.translate(W/2,py+ph/2);ctx.scale(0.9+0.1*intro,0.9+0.1*intro);ctx.translate(-W/2,-(py+ph/2));
    ctx.save();ctx.shadowColor='rgba(0,0,0,.16)';ctx.shadowBlur=50;ctx.shadowOffsetY=22;rr(ctx,px,py,pw,ph,54);ctx.fillStyle=th.dark?'rgba(255,255,255,.08)':'rgba(255,255,255,.86)';ctx.fill();ctx.restore();
    if(th.dark){ctx.strokeStyle=hexA(th.accent,.45);ctx.lineWidth=2;rr(ctx,px,py,pw,ph,54);ctx.stroke();}
    if(c.ckTitle){txt(ctx,c.ckTitle,px+pw/2,py+88,`900 ${Math.round(72*S.line)}px ${S.title}`,th.text,'center',pw-100);ctx.fillStyle=hexA(th.accent,.35);ctx.fillRect(px+60,py+titleH,pw-120,3);}
    let done=0;
    it.forEach((s,i)=>{const ta=0.3+i*step, tc=ta+step*0.55; const k=easeOut(clamp((local-ta)/0.4,0,1)); if(k<=0) return;
      const y=py+titleH+40+rowH*i+rowH/2; const cx=px+pw-90; const cp=clamp((local-tc)/0.45,0,1); if(cp>0.5) done++;
      ctx.save();ctx.globalAlpha*=k;ctx.translate((1-k)*-70,0);
      // ripple
      if(cp>0&&cp<1){ctx.beginPath();ctx.arc(cx,y,40+60*cp,0,Math.PI*2);ctx.strokeStyle=hexA(th.accent,0.5*(1-cp));ctx.lineWidth=6;ctx.stroke();}
      ctx.save();ctx.translate(cx,y);const sc=cp>0?pop(cp):1;ctx.scale(sc,sc);
      ctx.scale(1.2,1.2);ctx.beginPath();ctx.arc(0,0,40,0,Math.PI*2);ctx.lineWidth=6;ctx.strokeStyle=hexA(th.accent,.7);ctx.stroke();
      if(cp>0){ctx.beginPath();ctx.arc(0,0,40*easeOut(clamp(cp*2.2,0,1)),0,Math.PI*2);ctx.fillStyle=th.accent;ctx.fill();ctx.strokeStyle=th.pillText;ctx.lineWidth=9;ctx.lineCap='round';ctx.lineJoin='round';checkPath(ctx,0,0,80,clamp((cp-0.25)/0.6,0,1));}
      ctx.restore();
      let fs=Math.round((n<=4?62:n<=5?56:50)*S.line); ctx.font=`800 ${fs}px ${S.body}`; while(fs>40&&ctx.measureText(s).width>pw-240){fs-=2;ctx.font=`800 ${fs}px ${S.body}`;} const ls=wrapPlain(ctx,s,pw-240,2);const fz=ls.length>1?Math.min(fs,Math.round(rowH/2.6)):fs;
      ls.forEach((l,q)=>txt(ctx,l,cx-86,y+(q-(ls.length-1)/2)*fz*1.25,`800 ${fz}px ${S.body}`,cp>0.5?th.text:hexA(th.text,.75),'right'));
      ctx.restore();});
    // progress bar
    const fr=it.length?done/it.length:0; const bw=pw-120, by=py+ph-50; rr(ctx,px+60,by,bw,14,7);ctx.fillStyle=hexA(th.accent,.18);ctx.fill();
    if(fr>0){const w=bw*fr; rr(ctx,px+60+bw-w,by,w,14,7);ctx.fillStyle=th.accent;ctx.fill();}
    ctx.restore();
  }
};

/* ============ 5) عدّاد ============ */
const counter={
  each:c=>Math.max(2.4,c.lineSec+1.0),
  list(c){const L=(c.counters||[]).filter(x=>x&&String(x.to).trim()!==''&&isFinite(parseFloat(x.to))).slice(0,3);return L.length?L:[{to:'100',suf:'%',label:c.lines[0]||''}];},
  dur(c){return this.list(c).length*this.each(c)+0.4;},
  draw(ctx,c,th,local){
    const L=this.list(c), E=this.each(c); const k=Math.min(L.length-1,Math.floor(Math.max(local,0)/E)); const lt=local-k*E; const C=L[k];
    const to=parseFloat(C.to), dec=(String(C.to).split('.')[1]||'').length, pct=/%|٪/.test(C.suf||''); const cd=Math.max(1.2,(E-1.0)*0.85);
    const q=clamp((lt-0.25)/cd,0,1), v=to*easeOut(q); const prog=pct&&to<=100?v/100:q;
    const enter=easeBack(clamp((lt+ (k===0?0.3:0))/0.5,0,1)); const exit=k<L.length-1?easeIO(clamp((lt-(E-0.45))/0.45,0,1)):0;
    const cx=W/2, cy=870, R=320;
    ctx.save();ctx.globalAlpha*=clamp(enter*1.5,0,1)*(1-exit);ctx.translate(cx+exit*-260,cy);const s0=(0.8+0.2*enter)*(1-0.15*exit);ctx.scale(s0,s0);
    ctx.lineCap='round';ctx.lineWidth=46;ctx.beginPath();ctx.arc(0,0,R,0,Math.PI*2);ctx.strokeStyle=th.dark?'rgba(255,255,255,.10)':hexA(th.accent,.16);ctx.stroke();
    if(prog>0.001){ctx.beginPath();ctx.arc(0,0,R,-Math.PI/2,-Math.PI/2+Math.PI*2*prog);const gr=ctx.createLinearGradient(-R,-R,R,R);gr.addColorStop(0,th.accent);gr.addColorStop(1,th.gold||th.text);ctx.strokeStyle=gr;ctx.stroke();
      const ea=-Math.PI/2+Math.PI*2*prog;ctx.beginPath();ctx.arc(Math.cos(ea)*R,Math.sin(ea)*R,30,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.beginPath();ctx.arc(Math.cos(ea)*R,Math.sin(ea)*R,16,0,Math.PI*2);ctx.fillStyle=th.accent;ctx.fill();}
    // finish burst
    const fb=clamp((lt-0.25-cd)/0.7,0,1);
    if(fb>0&&fb<1){for(let i=0;i<14;i++){const an=i/14*Math.PI*2;const rr2=R+40+fb*120;ctx.beginPath();ctx.arc(Math.cos(an)*rr2,Math.sin(an)*rr2,12*(1-fb),0,Math.PI*2);ctx.fillStyle=i%2?th.accent:(th.gold||th.text);ctx.fill();}}
    const ps=1+0.12*Math.sin(Math.PI*fb); ctx.scale(ps,ps);
    const num=v.toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec});
    const unit=pct?'':(C.suf||''); const big=unit?230:250; ctx.direction='ltr';ctx.textBaseline='middle';ctx.textAlign='center';
    let fsz=big; ctx.font=`900 ${fsz}px ${S.title}`; const sufW=pct?0.5:0; let w=ctx.measureText(num).width*(1+sufW*0.45);
    if(w>R*1.6){fsz=Math.floor(fsz*R*1.6/w);} ctx.font=`900 ${fsz}px ${S.title}`; const nw=ctx.measureText(num).width; ctx.font=`900 ${Math.round(fsz*0.5)}px ${S.title}`; const sw=pct?ctx.measureText('%').width+8:0;
    const yN=unit?-40:0; ctx.fillStyle=th.text; ctx.font=`900 ${fsz}px ${S.title}`; ctx.textAlign='left'; ctx.fillText(num,-(nw+sw)/2,yN+fsz*0.06);
    if(pct){ctx.font=`900 ${Math.round(fsz*0.5)}px ${S.title}`;ctx.fillStyle=th.accent;ctx.fillText('%',-(nw+sw)/2+nw+8,yN+fsz*0.12);}
    if(unit){ctx.direction='rtl';txt(ctx,unit,0,yN+fsz*0.62,`800 76px ${S.body}`,th.accent,'center',R*1.5);}
    ctx.restore();
    if(C.label){ctx.save();ctx.globalAlpha*=1-exit;drawTextBlock(ctx,th,C.label,{top:cy+R+70,bottom:BOTTOM-50,size:76,min:48,weight:800,maxLines:2,pad:90,local:lt-0.35+(k===0?0.3:0),out:exit,anchor:'center',scale:S.line});ctx.restore();}
    if(L.length>1){for(let i=0;i<L.length;i++){ctx.beginPath();ctx.arc(W/2+(i-(L.length-1)/2)*-44,BOTTOM-20,i===k?13:9,0,Math.PI*2);ctx.fillStyle=i===k?th.accent:hexA(th.accent,.3);ctx.fill();}}
  }
};

/* ============ 6) كلام بس ============ */
const AR=/[\u0600-\u06FF]/;
function units(toks){ // merge consecutive non-Arabic tokens so "Glow Up 365" keeps its order inside an RTL line
  const out=[]; toks.forEach(t=>{const l=out[out.length-1];
    if(l&&!t.glue&&l.parts.length===1&&!AR.test(t.w)&&!AR.test(l.w)&&l.acc===t.acc){l.w+=' '+t.w;l.parts[0].w=l.w;}
    else if(l&&t.glue){l.w+=t.w;l.parts.push({w:t.w,acc:t.acc});l.acc=l.acc||t.acc;}
    else out.push({w:t.w,acc:t.acc,parts:[{w:t.w,acc:t.acc}]});}); return out;}
const kinetic={
  noTag:true,
  dur(c){return Math.max(1,c.lines.length)*c.lineSec+0.2;},
  bg(ctx,th,t){
    const a=t*0.12; const x1=W/2+Math.cos(a)*W, y1=H/2+Math.sin(a)*H*0.6;
    const g=ctx.createLinearGradient(x1,y1,W-x1,H-y1); g.addColorStop(0,th.bg[0]); g.addColorStop(0.55,th.bg[1]); g.addColorStop(1,th.dark?th.bg[0]:hexA(th.accent,.55)); ctx.fillStyle=th.bg[0]; ctx.fillRect(0,0,W,H); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    const shapes=[[0.15,0.2,180,0],[0.85,0.3,120,1],[0.75,0.78,220,2],[0.2,0.7,140,1],[0.5,0.95,260,0],[0.9,0.55,90,2]];
    shapes.forEach((s,i)=>{const x=s[0]*W+Math.sin(t*0.35+i)*60, y=((s[1]*H-t*28*(1+i%3*0.4))%(H+400)+H+400)%(H+400)-200, r=s[2];
      ctx.save();ctx.translate(x,y);ctx.rotate(t*0.2*(i%2?1:-1)+i);ctx.globalAlpha=0.16;
      if(s[3]===0){ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle=th.accent;ctx.fill();}
      else if(s[3]===1){rr(ctx,-r/2,-r/2,r,r,r*0.28);ctx.fillStyle=th.dark?'#fff':th.text;ctx.globalAlpha=0.08;ctx.fill();}
      else {ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.lineWidth=18;ctx.strokeStyle=th.accent;ctx.globalAlpha=0.22;ctx.stroke();}
      ctx.restore();});
  },
  draw(ctx,c,th,local){
    const Ls=c.lines.length?c.lines:[' ']; const D=c.lineSec; const k=Math.min(Ls.length-1,Math.floor(Math.max(local,0)/D)); const lt=local-k*D;
    ctx.save(); ctx.direction='rtl'; ctx.textBaseline='middle';
    const f=fitFont(ctx,Ls[k],W-180,4,140*S.line,Math.round(72*Math.min(S.line,1)),900,BOTTOM-SAFE_TOP-260,S.title); const fs=f.size, lh=fs*1.32;
    ctx.font=`900 ${fs}px ${S.title}`; const sp=ctx.measureText(' ').width;
    const rows=f.lines.map(toks=>{const u=units(toks); const ws=u.map(x=>ctx.measureText(x.w).width); return {u,ws,tot:ws.reduce((a,b)=>a+b,0)+sp*(u.length-1)};});
    const nU=rows.reduce((a,r)=>a+r.u.length,0); const wst=Math.min(0.2,(D*0.5)/Math.max(nU,1));
    const yTop=(SAFE_TOP+120+BOTTOM)/2-lh*rows.length/2+lh/2; let idx=0;
    const exitP=easeIO(clamp((lt-(D-0.32))/0.32,0,1)); const last=k===Ls.length-1;
    rows.forEach((r,ri)=>{let x=W/2+r.tot/2; const y=yTop+ri*lh;
      r.u.forEach((u,ui)=>{const w=r.ws[ui]; const cxu=x-w/2; x-=w+sp; const ta=0.06+idx*wst; idx++;
        const p=clamp((lt-ta)/0.42,0,1); if(p<=0) return; const e=easeBack(p);
        const ex=last?0:exitP; ctx.save(); ctx.globalAlpha*=clamp(p*2.5,0,1)*(1-ex);
        const dir=(idx%2)?1:-1; ctx.translate(cxu+(1-e)*dir*0,y+(1-e)*70-ex*90); const sc=(0.55+0.45*e)*(u.acc?1+0.04*Math.sin((lt-ta)*5):1); ctx.scale(sc,sc);
        let px=w/2; const pw=u.parts.map(q=>ctx.measureText(q.w).width);
        u.parts.forEach((q,qi)=>{ if(q.acc){const hp=easeOut(clamp((lt-ta-0.2)/0.35,0,1)); if(hp>0){const ww=pw[qi]+16;rr(ctx,px+8-ww*hp,-fs*0.36,ww*hp,fs*0.78,fs*0.2);ctx.fillStyle=hexA(th.accent,th.dark?.30:.20);ctx.fill();}}
          ctx.fillStyle=q.acc?th.accent:th.text; ctx.textAlign='right'; ctx.fillText(q.w,px,fs*0.04); px-=pw[qi];});
        ctx.restore();});
    });
    ctx.restore();
  }
};


/* ============ 7) كلام متحرك (v10) — الصوت هو اللي بيقود ============ */
const FX=window.ReelFX;
const hasV=c=>!!(c&&c.voice&&c.voice.dur>0);
const voiceSt={
  voiceLed:true, ownsHook:true, noTag:true,
  dur(c){ return hasV(c)?c.voice.dur+0.45:Math.max(2,FX.captionPlan(c).total+0.5); },
  bg(ctx,th,t,c){ kinetic.bg(ctx,th,t); FX.drawPattern(ctx,th,t,0.8);
    const lv=FX.level(c,t); const r=360+lv*220; const g=ctx.createRadialGradient(W/2,930,0,W/2,930,r); g.addColorStop(0,hexA(th.accent,0.10+0.22*lv)); g.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); },
  draw(ctx,c,th,local,dur,t){
    FX.drawCaptions(ctx,c,th,local,{top:SAFE_TOP+70,bottom:BOTTOM-90,pad:84,maxSize:Math.round(150*Math.min(S.line,1.25)),minSize:56,maxRows:4,mode:'full'});
    // soft voice meter under the words
    if(hasV(c)&&c.voice.env){ const n=23, bw=12, gap=12, x0=W/2-(n*bw+(n-1)*gap)/2, y=BOTTOM-30;
      for(let i=0;i<n;i++){ const k=Math.abs(i-(n-1)/2)/((n-1)/2); const lv=FX.level(c,t-k*0.12); const hh=10+lv*90*(1-k*0.55);
        ctx.fillStyle=hexA(th.accent,0.25+0.5*lv); rr(ctx,x0+i*(bw+gap),y-hh/2,bw,hh,6); ctx.fill(); } }
  }
};

/* ============ 8) ديمو جوال (v10) — جوال بإيد + ضغطات + كتابة آلية ============ */
const DEMO={w:520,h:1100,cy:1120,C:{x:W/2,y:1000}};
const demo={
  ownCaptions:true,
  items(c){ const L=(c.mediaList||[]).slice(0,6); return L.length?L:[null]; },
  natural(c,m){ return m&&m.kind==='video'?clamp(m.dur||5,1.5,60):Math.max(2,c.lineSec+0.4); },
  windows(c,dur){ const it=this.items(c); let t=0; const w=it.map(m=>{const d=this.natural(c,m); const o={m,t0:t,t1:t+d}; t+=d; return o;});
    if(dur!=null&&w.length&&t<dur) w[w.length-1].t1=dur; return w; },
  dur(c){ const w=this.windows(c); const tot=w[w.length-1].t1; const L=(c.lines||[]).length; return Math.max(tot,L?L*1.6:0)+0.4; },
  xf(c,local){ const intro=easeOut(clamp(local/0.6,0,1));
    const xf={cx:W/2+Math.sin(local*0.7)*9, cy:DEMO.cy+Math.sin(local*1.1)*7+(1-intro)*760, rot:0.03*Math.sin(local*0.9+0.4), scale:1};
    const bez=Math.round(DEMO.w*0.034); xf.rect={sx:-DEMO.w/2+bez,sy:-DEMO.h/2+bez,sw:DEMO.w-2*bez,sh:DEMO.h-2*bez};
    const z=c.dmZoom; if(z&&z.on){ const a=+z.from||0, b=Math.max(a+0.3,+z.to||0); const q=easeIO(clamp((local-a)/0.6,0,1))*(1-easeIO(clamp((local-b)/0.6,0,1)));
      if(q>0.001){ const Z=FX.toCanvas(xf,xf.rect.sx+clamp(+z.x,0,1)*xf.rect.sw,xf.rect.sy+clamp(+z.y,0,1)*xf.rect.sh); xf.cam={q,k:1+((+z.k||1.7)-1)*q,Z,C:DEMO.C}; } }
    return xf; },
  // canvas point → normalised screen point (or null when outside the phone screen)
  hit(c,local,X,Y){ const xf=this.xf(c,local); const p=FX.camInv(xf.cam,X,Y); const l=FX.fromCanvas(xf,p.x,p.y); const r=xf.rect;
    const u=(l.x-r.sx)/r.sw, v=(l.y-r.sy)/r.sh; return {u,v,inside:u>=0&&u<=1&&v>=0&&v<=1,y:Y/H}; },
  syncVideo(c,m,want){ const v=m.el; if(!v) return; const d=v.duration&&isFinite(v.duration)?v.duration:(m.dur||5); want=Math.min(Math.max(0,want),Math.max(0,d-0.06));
    const atEnd=want>=d-0.07; if(c.playing&&atEnd){ if(!v.paused) v.pause(); if(Math.abs(v.currentTime-want)>0.2&&!v.seeking){ try{v.currentTime=want;}catch(e){} } return; }
    if(c.playing){ if(v.paused){ try{v.currentTime=want;}catch(e){} v.play().catch(()=>{}); } else if(Math.abs(v.currentTime-want)>0.35){ try{v.currentTime=want;}catch(e){} } }
    else { if(!v.paused) v.pause(); if(Math.abs(v.currentTime-want)>0.12&&!v.seeking){ try{v.currentTime=want;}catch(e){} v.onseeked=()=>{ v.onseeked=null; if(FX.onSeeked) FX.onSeeked(); }; } } },
  draw(ctx,c,th,local,dur,t){
    const xf=this.xf(c,local); const W2=this.windows(c,dur); let cur=W2[0]; W2.forEach(w=>{ if(local>=w.t0) cur=w; });
    (c.mediaList||[]).forEach(m=>{ if(m&&m.kind==='video'&&m!==cur.m&&!m.el.paused&&c.playing) m.el.pause(); });
    const m=cur.m, il=local-cur.t0, idur=cur.t1-cur.t0;
    if(m&&m.kind==='video') this.syncVideo(c,m,il);
    const p=m&&m.kind==='image'?ease(clamp((il-0.4)/Math.max(0.5,idur-0.9),0,1)):0;
    const tw=c.tw||{}; const twOn=tw.on&&String(tw.text||'').trim();
    ctx.save(); FX.camApply(ctx,xf.cam);
    FX.drawHandPhone(ctx,th,{cx:xf.cx,cy:xf.cy,w:DEMO.w,h:DEMO.h,rot:xf.rot,skin:FX.skinOf(c.skin),drawScreen:(sx,sy,sw,sh)=>{
      h.drawMediaIntoRect(ctx,th,m,sx,sy,sw,sh,p,'scroll',false);
      if(W2.length>1&&il<0.3&&cur!==W2[0]){ ctx.fillStyle=`rgba(255,255,255,${0.5*(1-il/0.3)})`; ctx.fillRect(sx,sy,sw,sh); }
      if(twOn&&tw.where!=='bg') FX.drawTypewriter(ctx,th,tw,{x:sx+sw*clamp(tw.x==null?0.5:+tw.x,0.25,0.75),y:sy+sh*clamp(tw.y==null?0.2:+tw.y,0.06,0.94),w:sw*0.88},local-(+tw.t0||0),!!th.dark&&!m);
    }});
    FX.drawTaps(ctx,c,th,xf,xf.rect,local);
    ctx.restore();
    if(twOn&&tw.where==='bg') FX.drawTypewriter(ctx,th,tw,{x:W/2,y:H*clamp(tw.y==null?0.25:+tw.y,0.25,0.85),w:860},local-(+tw.t0||0),!!th.dark);
    // top band: synced words when there's a voice, otherwise the script lines
    const top=SAFE_TOP+88, bottom=DEMO.cy-DEMO.h/2-26;
    const bandA=1-(xf.cam?xf.cam.q:0);
    if(bandA>0.01&&!(twOn&&tw.where==='bg'&&(+tw.y||0.25)<0.36)){ ctx.save(); ctx.globalAlpha*=bandA;
      if(hasV(c)&&c.kc&&c.kc.text){ FX.drawCaptions(ctx,c,th,t-(c._vOff||0),{top,bottom,pad:70,maxSize:76,minSize:40,maxRows:2,mode:'band'}); }
      else { const L=c.lines||[]; if(L.length){ const per=dur/L.length; const k=Math.min(L.length-1,Math.floor(Math.max(0,local)/per)); const lt=local-k*per;
        drawTextBlock(ctx,th,L[k],{top,bottom,size:70,min:40,weight:800,maxLines:2,pad:76,local:lt-0.05,out:k<L.length-1?clamp((lt-(per-0.25))/0.25,0,1):0,anchor:'center',scale:S.line,textStyle:c.textStyle||'pill'}); } }
      ctx.restore(); }
  }
};

window.ReelStyles={notifs,zoom,ba,check,counter,kinetic,voice:voiceSt,demo};
window.ReelStyleMeta=[
 {id:'classic',name:'كلاسيك',ico:'📱'},{id:'notifs',name:'تنبيهات',ico:'🔔'},{id:'zoom',name:'زوم وتركيز',ico:'🔍'},
 {id:'ba',name:'قبل وبعد',ico:'↔️'},{id:'check',name:'قائمة ✓',ico:'✅'},{id:'counter',name:'عدّاد',ico:'⏱'},{id:'kinetic',name:'كلام بس',ico:'🔤'},
 {id:'voice',name:'كلام متحرك',ico:'🎙️'},{id:'demo',name:'ديمو جوال',ico:'🤳'}];
})();
