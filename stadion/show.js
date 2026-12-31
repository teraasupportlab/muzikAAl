'use strict';
/* De show: robots, camera's, schermen, effecten en bediening.
   Alles wordt berekend uit de muziektijd, zodat spoelen altijd klopt. */

/* ---------- robots ---------- */
const BANDLEDEN=[['saartje','sAArtje','Keyboard',-9.6,3.2,-46.4],['aali','AAli','Saxofoon',-5,3.2,-45.6],['haarald','hAArald','Drums',0,4.2,-46.6],['paablo','PAAblo','Percussie',5.4,3.2,-46],['chaang','chAAng','Synthesizer',10,3.2,-46.4],['aadrie','AAdrie','Elektrische gitaar',-8.6,2,-40],['saarah','sAArah','Zang',-2.7,2,-39],['aadje','AAdje','Leadzang',2.2,2,-38.6],['kaarel','kAArel','Basgitaar',8,2,-40],['aarno','AArno','Dirigent',13.6,2,-40.6]];
const cast=BANDLEDEN.map(([id,name,role,x,y,z],i)=>({id,name,role,home:[x,y,z],i,h:id==='haarald'?4.3:4.1}));
const actor=id=>cast.find(a=>a.id===id);
// Loopposities per deel van het lied; wie niet genoemd is, staat op de eigen plek.
const VOORAAN={aadje:[1.4,2,-6.8],saarah:[-1.5,2,-6.8],aadrie:[-4,2,-9.5],kaarel:[4,2,-9.5],aarno:[0,2,-30]};
const ROUTE={vers1:{aadje:[0,2,-28]},vers2:{saarah:[0,2,-27]},pre1:{aadje:[1.8,2,-13],saarah:[-1.8,2,-13]},refrein1:{aadje:[2.2,2,-8],saarah:[-2.2,2,-8],aadrie:[-15,2,-38.6]},kreet1:{aadje:[2.6,2,-7.5],saarah:[-2.6,2,-7.5],aadrie:[-1.3,2,-18],aali:[1.3,2,-18]},solo1:{aadje:[4.2,2,-8],saarah:[-4.2,2,-8],aadrie:[-1.5,2,-9.5],aali:[1.5,2,-9.5]},vers3:{aadje:[1,2,-7.5],saarah:[-3.5,2,-8],kaarel:[10,2,-38.2]},pre2:{aadje:[3,2,-9],saarah:[-1,2,-7.5],aadrie:[-15,2,-38.6]},refrein2:{aadje:[3.2,2,-7.5],saarah:[-3.2,2,-7.5],aadrie:[0,2,-10.5],kaarel:[15.5,2,-38.2]},brug:{saarah:[0,2,-8]},aftellen:{...VOORAAN,saarah:[0,2,-8],aarno:undefined},drop:VOORAAN,slot:VOORAAN,outro:VOORAAN};
const place=(a,st)=>LOOP(a,st.t);
let lyric=null;
function voice(t,id){if(!lyric||lyric.who==='P'||lyric.who!=='B'&&lyric.who!==(id==='aadje'?'A':'S')||lyric.u>=.93)return 0;return clamp(.16+.84*Math.abs(Math.sin(lyric.u*lyric.syl*Math.PI))**.7)}

/* ---------- tijd ---------- */
const LINES=SONG.flatMap((s,i)=>s.lines.map(([bar,who,text])=>({i,bar,who,text,syl:(text.match(/[aeiouyéë]+/gi)||[1]).length})));
let tikken=null;
function setTiming(){const dur=Sound.buf.duration,goed=x=>Array.isArray(x)&&x.length===LINES.length,eigen=!Sound.demo&&goed(tikken),tl=Sound.demo?null:eigen?tikken:goed(REGELS)?REGELS:null;
 SONG.forEach((s,i)=>{s.t0=Sound.demo?s.start*240/BPM:eigen&&i&&s.lines.length?tl[LINES.findIndex(l=>l.i===i)]-.1:DELEN[s.id]});
 SONG.forEach((s,i)=>s.t1=i+1<SONG.length?SONG[i+1].t0:dur);
 LINES.forEach((l,k)=>{const s=SONG[l.i];l.uit=!!tl&&tl[k]===null;l.t=tl&&!l.uit?tl[k]:s.t0+l.bar/s.bars*(s.t1-s.t0)});
 LINES.forEach((l,k)=>l.end=Math.min(k+1<LINES.length?LINES[k+1].t:dur,l.t+(SONG[l.i].id==='aftellen'?.85:l.who==='P'?4.5:5.8)));LOOP.plan=true;buildEvents()}
function beatPhase(t){const b=Sound.info.beats;let l=0,r=b.length-1;while(l<r){const m=(l+r+1)>>1;if(b[m]<=t)l=m;else r=m-1}return l+clamp((t-b[l])/((b[l+1]||b[l]+.43)-b[l]))}
// In rustige delen beweegt alles op halve snelheid, in de refreinen op elke tel.
function state(t){let i=SONG.length-1;while(i&&SONG[i].t0>t)i--;const s=SONG[i],u=clamp((t-s.t0)/(s.t1-s.t0),0,.99999),raw=beatPhase(t),ph=/refrein|slot|outro|solo|drop/.test(s.id)?raw:raw/2;return {t,i,s,u,raw,loc:u*s.bars,b:s.start+u*s.bars,sec:t-s.t0,ph,beat:Math.exp(-(ph%1)*4.2)}}
function lyricAt(st){let k=-1;while(k+1<LINES.length&&LINES[k+1].t<=st.t)k++;if(k<0||LINES[k].uit||st.t>=LINES[k].end)return null;const l=LINES[k];return {who:l.who,text:l.text,u:(st.t-l.t)/(l.end-l.t),syl:l.syl,key:k,nr:SONG[l.i].lines.findIndex(x=>x[2]===l.text),i:l.i}}

/* ---------- camera's ---------- */
let camMode='auto',calm=false,yaw=0,pitch=0,yawV=0,pitchV=0;
const CAMS={
 flyin:u=>{const e=ease(u);return {p:[mix(34,6,e),mix(50,13,e),mix(140,26,e)],l:mix3([0,4,-10],[0,8,-44],e),f:50}},
 flyout:u=>({p:mix3([6,9,14],[-52,74,128],ease(u)),l:mix3([0,7,-40],[0,8,-6],ease(u)),f:50}),
 outside:u=>({p:[mix(98,84,u),mix(9,30,ease(u)),mix(92,100,u)],l:[0,20,-16],f:58}),
 wide:u=>({p:[mix(-7,7,u),mix(11,9,u),mix(17,8,u)],l:[0,8,-44],f:54}),
 drone:u=>({p:[mix(-30,26,u),mix(25,15,Math.sin(u*Math.PI)),mix(38,4,u)],l:[0,4,-30],f:60}),
 crowdlow:(u,t)=>({p:[mix(-9,-6,u)+Math.sin(t*1.7)*.1,2.55+Math.sin(t*2.3)*.07,mix(9,4,u)],l:[0,5.5,-34],f:56}),
 crane:u=>({p:[mix(17,9,u),mix(3.2,17,ease(u)),mix(-13,0,u)],l:[-1,6,-43],f:56}),
 stand:u=>({p:[-47,13.4,mix(22,12,u)],l:[0,4,-30],f:50}),
 arc:u=>{const a=mix(-.6,.6,ease(u));return {p:[Math.sin(a)*21,7,-42+Math.cos(a)*21],l:[0,5.4,-43],f:50}},
 runway:u=>({p:[mix(5.5,3.4,u),4.4,mix(-8,-20,u)],l:[0,4.6,-41],f:56}),
 back:u=>({p:[mix(-6,5,u),mix(10.5,11.5,u),-50.3],l:[0,3,2],f:62}),
 top:u=>({p:[0,mix(58,50,u),mix(34,30,u)],l:[0,0,9],f:58}),
 sea:u=>({p:[mix(5,-3,u),mix(4.6,12,ease(u)),mix(-16,-30,ease(u))],l:[0,mix(4.6,3,u),mix(-8,26,ease(u))],f:58}),
 countdown:u=>({p:[0,mix(8,9,u),mix(-8,-24,u)],l:[0,10.4,-51],f:54}),
 solo:(u,t,st)=>{const a=place(actor('aadrie'),st).p,b=place(actor('aali'),st).p,c=mix3(a,b,.5);return {p:[c[0]+mix(-4,4,u),c[1]+2.2,c[2]+8],l:[c[0],c[1]+2.2,c[2]],f:50}},
 duo:(u,t,st)=>{const a=place(actor('aadje'),st).p,b=place(actor('saarah'),st).p,c=mix3(a,b,.5);return {p:[c[0]+mix(3.4,-3.4,u),c[1]+2.5,c[2]+8.5],l:[c[0],c[1]+2.5,c[2]],f:50}}
};
function shot(name,u,t,st){if(name.startsWith('close:')){const a=actor(name.slice(6)),p=place(a,st).p,s=a.i%2?1:-1,rear=p[2]<-43;return {p:[p[0]+s*(rear?mix(1.4,.6,u):mix(2.6,1.2,u)),p[1]+2.9,p[2]+(rear?mix(5.2,4.6,u):mix(7.6,6,u))],l:[p[0],p[1]+2.35,p[2]],f:rear?52:44}}return CAMS[name](u,t,st)}
// alles wat een robot moet weten om op dit moment te bewegen
const DRUK=/refrein|slot|outro|solo|drop/,REFREIN=/refrein|slot/;
const glad=(st,f)=>{const pv=SONG[st.i-1];return pv?mix(f(pv),f(st.s),ease(st.sec/.9)):f(st.s)};
function spel(a,st,mo){const t=st.t,zanger=a.id==='aadje'?'A':a.id==='saarah'?'S':'',regels=[];let zing=0,publiek=0,samen=0;
 for(const [k,l] of LINES.entries()){if(l.uit||t<l.t-.5||t>l.end+.4)continue;const w=ease((t-l.t+.5)/.5)*ease((l.end+.4-t)/.5);if(l.who==='P')publiek=Math.max(publiek,w);else if(zanger&&(l.who===zanger||l.who==='B')){zing=Math.max(zing,w);regels.push([k,w]);if(l.who==='B')samen=Math.max(samen,w)}}
 let partner=0;if(samen){const p=place(a,st).p,q=place(actor(zanger==='A'?'saarah':'aadje'),st).p;partner=samen*.5*Math.sign(q[0]-p[0])*ease(Math.sin(t*.9)+.3)}
 const so=soloNu(t);return {t,raw:st.raw,mo,druk:glad(st,s=>+DRUK.test(s.id)),ch:glad(st,s=>+REFREIN.test(s.id)),en:glad(st,s=>s.energy),zing,publiek,regels,partner,stem:zanger?voice(t,a.id):0,solo:so?so[2]:st.s.id==='solo1'&&/aali|aadrie/.test(a.id)?a.id:''}}
const soloNu=t=>Sound.demo?null:SOLOS.find(x=>t>=x[0]&&t<x[1]);
function direct(st){
 if(camMode!=='auto')return shot(camMode,calm?.5:.5-.5*Math.cos(st.t*.22),st.t,st);
 const so=soloNu(st.t);if(so){const u=(st.t-so[0])/(so[1]-so[0]);return shot('close:'+so[2],calm?.35+.3*u:u,st.t,st)}
 const cut=calm?Math.max(4,st.s.cut):st.s.cut,n=Math.floor(st.loc/cut),u=clamp((st.loc-n*cut)/cut);return shot(st.s.shots[n%st.s.shots.length],calm?.35+.3*u:u,st.t,st)}
for(const [v,n] of [['wide','Hele podium'],['drone','Drone'],['crowdlow','In het publiek'],['stand','Vanaf de tribune'],['back','Achter de band'],['top','Van bovenaf'],['outside','Buiten het stadion'],['duo','Zangers'],...cast.map(a=>['close:'+a.id,a.name+' – '+a.role])])$('cam').append(new Option(n,v));

/* ---------- schermen ---------- */
function drawScreens(st,e){
 const g=sg,W=1024,H=480,s=st.s,k=st.beat,big=(t,size,y=H/2,col='#fff')=>{g.font='italic 900 '+size+'px Segoe UI,sans-serif';g.textAlign='center';g.textBaseline='middle';const w=g.measureText(t).width;if(w>W*.92)g.font='italic 900 '+size*W*.92/w+'px Segoe UI,sans-serif';g.fillStyle=col;g.fillText(t,W/2,y)};
 const ch=/refrein|slot/.test(s.id),regel=Math.max(0,LINES.filter(l=>l.i===st.i&&l.t<=st.t).length-1);g.globalAlpha=1;g.fillStyle=ch?'#2a0b05':s.id==='brug'?'#04040a':'#0a0714';g.fillRect(0,0,W,H);
 if(s.id==='brug'){const n=Math.floor(st.u*st.u*420)+1;for(let i=0;i<n;i++){const x=i?(Math.sin(i*127.1)*43758.5%1+1)%1*W:W/2,y=i?(Math.sin(i*311.7)*24634.6%1+1)%1*H:H/2;g.globalAlpha=.55+.45*Math.sin(st.t*2+i);g.fillStyle='#ffe2b0';g.beginPath();g.arc(x,y,i?3.5:11,0,7);g.fill()}}
 else if(s.id==='aftellen'){const L=lyric&&SONG[lyric.i].id==='aftellen',d=L?4-lyric.nr:4-Math.min(3,Math.floor(st.loc*2)),f=L?lyric.u:(st.loc*2)%1;g.fillStyle='#c01010';g.fillRect(0,0,W,H);big(String(d),mix(470,330,ease(f*2)),H/2+14)}
 else if(/kreet|outro/.test(s.id)){const tail=s.id==='outro'&&st.loc>=3.5,w=regel;g.fillStyle='#efa242';g.fillRect(0,0,W,H);if(tail){if(logo.naturalWidth){g.fillStyle='#fff';g.fillRect(0,0,W,H);const r=Math.min(620/logo.naturalWidth,250/logo.naturalHeight);g.drawImage(logo,W/2-logo.naturalWidth*r/2,60,logo.naturalWidth*r,logo.naturalHeight*r)}big('ICT & DESIGN COLLEGE',62,390,'#17110a')}else big(w<1?'A':w<2?'AA':'TER AA',w<2?430+k*30:270+k*14,H/2+10,'#17110a')}
 else if(ch){for(let i=0;i<9;i++){const r=((((i+st.ph*.5)%9)+9)%9)*85;g.strokeStyle=i%2?'#efa242':'#d4261c';g.lineWidth=26;g.globalAlpha=clamp(1.1-r/760);g.beginPath();g.ellipse(W/2,H/2,r*1.25,r,0,0,7);g.stroke()}g.globalAlpha=1;const w=['ALLES AAN','TER AA',lyric&&lyric.nr===2&&lyric.u<.33?'ICT':'DESIGN','DE TOEKOMST BEN JIJ'][Math.min(3,regel)];g.shadowColor='#000';g.shadowBlur=30;big(w,205+k*16,H/2+8);if(w==='ALLES AAN'){const x=W/2-g.measureText(w).width/2+g.measureText('ALLES ').width;g.textAlign='left';g.lineJoin='round';g.lineWidth=14;g.strokeStyle='#1a0905';g.strokeText('AA',x,H/2+8);g.fillStyle='#efa242';g.fillText('AA',x,H/2+8);g.shadowBlur=0;g.fillStyle='#fff';g.fillText('N',x+g.measureText('AA').width,H/2+8)}g.shadowBlur=0}
 else{for(let i=0;i<40;i++){const v=e[i<13?0:i<26?1:2]*(.35+.65*Math.abs(Math.sin(i*1.7+st.t*3.1))),h=14+v*300;g.fillStyle=i%3?'#7a3b12':'#efa242';g.fillRect(12+i*25,H-h,17,h)}if(s.id==='intro'){const r=lyric?lyric.nr:-1,so=soloNu(st.t);big(so?actor(so[2]).name:r===0?'HELMOND!':r===1?'HEY! HEY! HEY!':'THE AA-TEAM',r===0?210:150,200)}else if(/pre/.test(s.id)){big('FUTURE',150,130,'#efa242');big('IN THE MAKING',110,255)}else big({vers1:'AAdje',vers2:'sAArah',solo1:'AAli & AAdrie',drop:st.loc<1.4?'ZET…':'ZET ALLES…'}[s.id]||'ICT & DESIGN',150,170)}
 g.globalAlpha=1;upload(scrT,scr);
 // zijschermen: live in beeld
 const so=soloNu(st.t),who=so?so[2]:lyric&&lyric.who==='S'?'saarah':lyric&&lyric.who==='A'?'aadje':s.id==='brug'?'saarah':Math.floor(st.b/2)%2?'saarah':'aadje',a=actor(who),d=dg;const q=d.createLinearGradient(0,0,512,384);q.addColorStop(0,who==='aadje'?'#7a3208':'#6b0d3c');q.addColorStop(1,'#12061f');d.fillStyle=q;d.fillRect(0,0,512,384);upload(sideT,side);
 zijRobot=a;}
const liveT=(()=>{const c=canvas(128,64),d=c.getContext('2d');d.fillStyle='#d4261c';d.fillRect(0,0,128,64);d.fillStyle='#fff';d.font='800 38px Segoe UI,sans-serif';d.textBaseline='middle';d.textAlign='center';d.fillText('LIVE',64,34);return tex(c)})();
let zijRobot=null;

/* ---------- effecten op vaste momenten ---------- */
let FW=[],CONF=[],FLAME=[];
function buildEvents(){FW=[];CONF=[];FLAME=[];rs=99;const B=Sound.info.beats;const shell=t=>FW.push([t,(rnd()-.5)*95,34+rnd()*26,-72-rnd()*25,rnd()*5|0,12+rnd()*9]);
 for(const s of SONG){const inS=B.filter(t=>t>=s.t0-.1&&t<s.t1-.5);if(/refrein|slot/.test(s.id)){CONF.push(s.t0);inS.forEach((t,k)=>{if(k%4===0)FLAME.push(t)})}
  if(s.id==='drop')inS.forEach((t,k)=>{if(t>203.8&&k%2===0)FLAME.push(t)});if(s.id==='slot')inS.forEach((t,k)=>{if(k%2===0)shell(t)});if(s.id==='outro')inS.forEach((t,k)=>{if(k%4===0)shell(t);if(k%32===0)CONF.push(t)});if(s.id==='refrein2')for(let k=0;k<4;k++)shell(s.t0+k*.4)}}
const FC=[[1,.55,.15],[1,.2,.15],[1,.95,.8],[.5,.3,1],[.2,.7,1]];
let extraConf=[],cheer=0,phoneMode=0;

/* ---------- robots tekenen ---------- */
const zijBeeld=(()=>{const t=tex(canvas(512,384)),f=gl.createFramebuffer(),d=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,512,384);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);return {t,f}})();
function tekenRobot(u,a,key){gl.uniform1f(u.uKey,key);gl.uniform1f(u.uSlijt,FIG.KLEUR[a.id].slijt);const ver=Math.hypot(...sub(G.cam,a.nu.p))>15;for(const [v,x] of a.delen){const m=ver?v.ver:v;gl.uniformMatrix4fv(u.uMod,false,x);gl.bindVertexArray(m.a);gl.drawArrays(gl.TRIANGLES,0,m.n)}}
// camera die de zanger of solist volgt, voor de schermen naast het podium
function tekenZij(acc){const a=zijRobot;if(!a||!a.delen)return;const l=a.nu,g=l.yaw+Math.sin(G.uT*.4)*.35,oog=[l.p[0]+Math.sin(g)*3.9,l.p[1]+(a.id==='haarald'?2.9:3.4),l.p[2]+Math.cos(g)*3.9],vw=look(oog,[l.p[0],l.p[1]+(a.id==='haarald'?2.5:3),l.p[2]]),oud=[G.vp,G.cam];
 gl.bindFramebuffer(gl.FRAMEBUFFER,zijBeeld.f);gl.viewport(0,0,512,384);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);G.vp=M4.S(1);gl.bindVertexArray(gridA);
 const vlak=(t,x,y,w,h)=>{const u=use(P.tex);bind(t);gl.uniform1i(u.uTex,0);gl.uniform3f(u.uO,x,y,0);gl.uniform3f(u.uR,w,0,0);gl.uniform3f(u.uU,0,h,0);gl.uniform4f(u.uUV,0,0,1,1);gl.uniform1f(u.uGain,1);gl.uniform1f(u.uDots,0);gl.uniform1f(u.uCloth,0);gl.uniform1f(u.uCl,1);gl.drawArrays(gl.TRIANGLES,0,gridN)};
 vlak(sideT,-1,-1,2,2);gl.enable(gl.DEPTH_TEST);G.vp=mm(persp(.72,4/3,.3,60),vw.m);G.cam=oog;const u=use(P.fig);gl.uniform3fv(u.uRim,acc);tekenRobot(u,a,1.1);
 gl.disable(gl.DEPTH_TEST);G.vp=M4.S(1);gl.bindVertexArray(gridA);vlak(liveT,-.94,.76,.27,.17);[G.vp,G.cam]=oud;bind(zijBeeld.t);gl.generateMipmap(gl.TEXTURE_2D)}

/* ---------- beeld ---------- */
let W=0,H=0,ms,mc,md,res,blur=[],scale=1,people=ppl.length;
function target(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return {f,t,w,h}}
function resize(){const dpr=Math.min(devicePixelRatio||1,1.5)*scale,w=Math.max(2,Math.round(innerWidth*dpr)),h=Math.max(2,Math.round(innerHeight*dpr));if(w===W&&h===H)return;
 if(ms){gl.deleteFramebuffer(ms);gl.deleteRenderbuffer(mc);gl.deleteRenderbuffer(md);for(const x of [res,...blur]){gl.deleteFramebuffer(x.f);gl.deleteTexture(x.t)}}
 W=cv.width=w;H=cv.height=h;const n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));ms=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,ms);mc=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,mc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,mc);md=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,md);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,md);
 res=target(W,H);const a=Math.max(1,W>>2),b=Math.max(1,H>>2),c=Math.max(1,W>>4),d=Math.max(1,H>>4);blur=[target(a,b),target(a,b),target(c,d),target(c,d)]}
let G={};
function use(p){gl.useProgram(p.p);const u=p.u;gl.uniformMatrix4fv(u.uVP,false,G.vp);if(u.uCam)gl.uniform3fv(u.uCam,G.cam);for(const k of ['uT','uBeat','uE','uFlood','uMotion','uBass','uPh','uPx'])if(u[k])gl.uniform1f(u[k],G[k]);if(u.uSpot){gl.uniform4fv(u.uSpot,G.spot);gl.uniform3fv(u.uSpotC,G.spotC);gl.uniform3fv(u.uStageC,G.stage)}return u}
const bind=(t,n=0)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t)};
const PAL={intro:[[.35,.25,1],[1,.5,.15]],vers1:[[1,.5,.12],[.35,.2,1]],vers2:[[1,.18,.5],[.3,.3,1]],vers3:[[.15,.7,.9],[1,.5,.12]],brug:[[.25,.3,.9],[.25,.3,.9]],aftellen:[[1,.08,.06],[1,.08,.06]],drop:[[1,.2,.12],[1,.62,.2]],slot:[[1,.62,.2],[1,.2,.12]]};
const BM={twinkle:0,stage:1,rings:2,letter:3,wave:4,phones:5,count:6};
let frame=0,lastNow=0,slow=0,lastKey='';
function render(now){requestAnimationFrame(render);const dt=Math.min(100,now-lastNow||16);lastNow=now;if(Sound.info)draw(now,dt)}
function draw(now,dt){
 frame++;
 // kwaliteit stap voor stap verlagen als het beeld hapert
 if(Sound.playing&&!document.hidden){if(dt<95)slow=slow*.97+(dt>24?1:0)*.03;if(slow>.55&&scale>.55){scale*=.85;people=Math.max(6000,people*.8|0);slow=0}}
 resize();const on=Sound.playing,t=on||Sound.off?Sound.time():now/1000%13.9;if(on&&t>=Sound.buf.duration-.02){Sound.stop();Sound.off=Sound.buf.duration;ui()}
 const st=state(t),s=st.s,e=on?Sound.info.at(t):[.25,.25,.25];cheer*=Math.exp(-dt/1600);const energy=clamp(s.energy*(on?.75+.35*e[0]:.5)+cheer*.7),mo=calm?.35:1;lyric=lyricAt(st);hits=Sound.info.hits;
 const ch=/refrein|slot/.test(s.id),prev=SONG[st.i-1],power=mix(prev?prev.power:0,s.power,clamp(st.sec/.5)),flood=power*(ch?.75:.55);
 const show=direct(st);yaw+=(yawV-yaw)*.15;pitch+=(pitchV-pitch)*.15;const off=sub(show.p,show.l),R0=Math.hypot(...off),ya=Math.atan2(off[0],off[2])+yaw,pa=clamp(Math.asin(off[1]/R0)+pitch,-.35,1.45);const eye=add(show.l,[Math.sin(ya)*Math.cos(pa)*R0,Math.sin(pa)*R0,Math.cos(ya)*Math.cos(pa)*R0]);eye[1]=Math.max(1.4,eye[1]);
 if(!calm&&on&&energy>.8)eye[1]+=st.beat*.06;const asp=W/H,fov=show.f*Math.PI/180*(asp<1?1.28:1),vw=look(eye,show.l);
 const [c1,c2]=PAL[s.id]||PAL.vers1,acc=mix3(c1,c2,.5+.5*Math.sin(st.ph*Math.PI/4));
 G={vp:mm(persp(fov,asp,.3,700),vw.m),cam:eye,uT:t%1000,uBeat:st.beat*(calm?.4:1),uE:energy,uFlood:flood,uMotion:mo,uBass:e[0]*(calm?.5:1),uPh:st.ph,uPx:H/(2*Math.tan(fov/2)),stage:mul(acc,(s.id==='brug'?.35:1.1)+e[0]*.5),spot:new Float32Array(32),spotC:new Float32Array(24)};
 for(let i=0;i<8;i++)G.spot[i*4+2]=1;
 // lichtbundels
 let n=0;const spd=calm?.3:1,beam=(o,to,c,k,w,len)=>{if(n>=90)return;const d=sub(to,o),L=Math.hypot(...d);beamData.set([...o,...mul(d,1/L),len||L,...mul(c,k),w],n*11);n++};
 const dim=s.id==='brug'?.12:s.id==='aftellen'?.1:s.id==='intro'?.5:.75;
 for(let i=0;i<14;i++){const x=-19.5+i*3,c=i%2?c1:c2,p=st.ph*.25*spd*Math.PI;const to=ch?[x*2.1+Math.sin(p+i*.5)*16,Math.max(0,24*Math.sin(p*.5+i*.9)),22+Math.cos(p+i)*14]:[x*1.2+Math.sin(p*.6+i*1.3)*11,0,-18+Math.cos(p*.5+i)*13];beam([x,17,i%2?-40:-47],to,c,dim*(.42+.25*e[2]+.15*G.uBeat),3.1,ch?75:0);
  if(i<6){G.spot.set([to[0],to[2],6.5,dim*(to[1]>2?.15:1)*1.1],i*4);G.spotC.set(c,i*3)}}
 const so=soloNu(t),focus=so?[so[2]]:s.id==='solo1'?['aali','aadrie']:s.id==='brug'?['saarah']:lyric&&lyric.who==='A'?['aadje']:lyric&&lyric.who==='S'?['saarah']:['aadje','saarah'];focus.forEach((id,i)=>{const p=place(actor(id),st).p;beam([i?-34:34,17.8,p[2]+16],[p[0],p[1]+1.5,p[2]],[1,.93,.8],.4,1.8);G.spot.set([p[0],p[2],3.4,1.3],(6+i)*4);G.spotC.set([1,.9,.75],(6+i)*3)});
 if(s.id!=='brug')for(const sd of [-1,1])for(let i=0;i<5;i++){const z=-30+i*18,a=st.ph*.2*spd+i*.8;beam([sd*34,17.6,z],[sd*(-4+Math.sin(a)*16),0,z+Math.cos(a)*14],i%2?c1:c2,dim*.3*(ch?1.2:.8),3.2)}
 if(ch||s.id==='outro')for(let i=0;i<8;i++){const a=(i-3.5)*.2+Math.sin(st.ph*.3*spd+i)*.2;beam([(i-3.5)*16,17,-64],[(i-3.5)*16+Math.sin(a)*70,90,-64+20*Math.cos(i)],[1,.75,.4],.22,5,95)}
 if(!calm&&(ch||/pre|drop/.test(s.id)))for(let i=0;i<22;i++){const sd=i<11?-1:1,j=i%11,a=(j-5)*.13+Math.sin(st.ph*.39)*.35;beam([sd*13,16.6,-50],[sd*13-sd*Math.sin(a+.4)*70,9+Math.sin(st.ph*.2+j*.35)*9,20],s.id==='slot'?[1,.35,.1]:[.15,1,.45],.5,.05,95)}
 for(const a of cast){a.nu=place(a,st);a.delen=FIG.poseer(a,a.nu,spel(a,st,mo))}
 if(frame%3===0){drawScreens(st,e);tekenZij(acc)}

 gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.viewport(0,0,W,H);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
 let u;gl.useProgram(P.sky.p);u=P.sky.u;gl.uniform3fv(u.uX,vw.x);gl.uniform3fv(u.uY,vw.y);gl.uniform3fv(u.uZ,vw.z);gl.uniform2f(u.uF,Math.tan(fov/2)*asp,Math.tan(fov/2));gl.uniform1f(u.uGlow,power);gl.bindVertexArray(gridA);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.DEPTH_TEST);u=use(P.mesh);gl.uniform3fv(u.uAcc,acc);gl.bindVertexArray(meshA);gl.drawArrays(gl.TRIANGLES,0,meshN);
 u=use(P.tex);gl.bindVertexArray(gridA);gl.uniform1i(u.uTex,0);const quadT=(tx,o,r,up,uv,gain,dots,cloth=0)=>{bind(tx);gl.uniform3fv(u.uO,o);gl.uniform3fv(u.uR,r);gl.uniform3fv(u.uU,up);gl.uniform4fv(u.uUV,uv);gl.uniform1f(u.uGain,gain);gl.uniform1f(u.uDots,dots);gl.uniform1f(u.uCloth,cloth);gl.uniform1f(u.uCl,cloth);gl.drawArrays(gl.TRIANGLES,0,gridN)};
 quadT(scrT,[-12.5,4.8,-51.1],[25,0,0],[0,11.7,0],[0,0,1,1],calm?.7:.92,110);for(const x of [-35.5,24.5])quadT(zijBeeld.t,[x,6,-49.6],[11,0,0],[0,8.3,0],[0,1,1,-1],.95,90);
 const scroll=t*.025%1;quadT(ribTex,[-36.6,.1,50],[0,0,-90],[0,.95,0],[scroll,0,1.4,1],1,0);quadT(ribTex,[36.6,.1,-40],[0,0,90],[0,.95,0],[scroll,0,1.4,1],1,0);
 for(let i=0;i<16;i++){const x=((i*37)%61)-30,z=-24+((i*23)%68),y=3.3+Math.sin(t*2+i)*.3*mo;if(Math.abs(x)<8&&z<0||Math.hypot(x-eye[0],z-eye[2])<9)continue;quadT(flagTex,[x,y,z],[2.6,Math.sin(t*1.6+i)*.5,.5],[0,1.7,0],[i%4/4,0,.25,1],.35+flood*.5+energy*.25,0,1)}
 // schaduw onder de robots en daarna de robots zelf
 gl.enable(gl.BLEND);gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);u=use(P.vlek);gl.bindVertexArray(gridA);for(const a of cast)for(const [x,z,r,k] of [[a.nu.p[0],a.nu.p[2],1.25,.6],...a.nu.voet.map(v=>[v.x,v.z,.42,.7*(1-Math.min(1,v.lift*8))])]){gl.uniform4f(u.uV,x,z,r,r*.9);gl.uniform1f(u.uY,a.nu.p[1]+.03);gl.uniform1f(u.uK,k);gl.drawArrays(gl.TRIANGLES,0,gridN)}gl.depthMask(true);gl.disable(gl.BLEND);
 u=use(P.fig);gl.uniform3fv(u.uRim,acc);for(const a of cast)tekenRobot(u,a,focus.includes(a.id)?1.03:s.id==='brug'?.28:.78+flood*.25);
 gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
 u=use(P.crowd);bind(atlas);gl.uniform1i(u.uTex,0);gl.uniform1f(u.uWave,/kreet|outro/.test(s.id)||cheer>.3?1:0);gl.bindVertexArray(crowdA);gl.drawArraysInstanced(gl.TRIANGLES,0,6,people);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
 // confetti
 gl.bindVertexArray(partA);u=use(P.part);const ages=CONF.map(b=>t-b).concat(extraConf.map(x=>(now-x)/1000));gl.uniform1f(u.uKind,1);for(const a of ages)if(a>0&&a<14){gl.uniform1f(u.uAge,a);gl.drawArrays(gl.POINTS,0,calm?900:2400)}extraConf=extraConf.filter(x=>now-x<14000);
 // alles wat licht geeft
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
 for(const [b,x,y,z,c,pw] of FW){const a=t-b;if(a>0&&a<2.8){gl.uniform1f(u.uKind,0);gl.uniform1f(u.uAge,a);gl.uniform1f(u.uPow,pw);gl.uniform3f(u.uO,x,y,z);gl.uniform3fv(u.uC,FC[c]);gl.drawArrays(gl.POINTS,0,calm?130:300)}}
 for(const b of FLAME){const a=t-b;if(a>=0&&a<.85&&on){gl.uniform1f(u.uKind,2);gl.uniform1f(u.uPow,Math.sin(a/.85*Math.PI)*(calm?.5:1));for(const x of [-18.5,-12,12,18.5]){gl.uniform3f(u.uO,x,2,-37.6);gl.drawArrays(gl.POINTS,0,130)}}}
 for(const b of CONF){const a=t-b;if(a>0&&a<3){gl.uniform1f(u.uKind,3);gl.uniform1f(u.uAge,a);for(const x of [-15,-6,6,15]){gl.uniform3f(u.uO,x,2,-37.4);gl.drawArrays(gl.POINTS,0,90)}}}
 u=use(P.band);gl.bindVertexArray(bandA);const mode=phoneMode?5:BM[s.bands];gl.uniform1f(u.uMode,mode);gl.uniform1f(u.uMix,calm&&mode!==5?.55:.95);gl.uniform1f(u.uN,phoneMode?1:st.u);gl.drawArrays(gl.POINTS,0,people);
 gl.bindBuffer(gl.ARRAY_BUFFER,beamB);gl.bufferSubData(gl.ARRAY_BUFFER,0,beamData);use(P.beam);gl.bindVertexArray(beamA);gl.drawArraysInstanced(gl.TRIANGLES,0,6,n);
 // nabewerking: gloed
 gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,res.f);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindVertexArray(gridA);
 const pass=(p,src,dst,f)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:W,dst?dst.h:H);gl.useProgram(p.p);bind(src.t);gl.uniform1i(p.u.uTex,0);f&&f(p.u);gl.drawArrays(gl.TRIANGLES,0,3)};
 pass(P.bright,res,blur[0]);for(const k of [1,2]){pass(P.blur,blur[0],blur[1],u=>gl.uniform2f(u.uD,k/blur[0].w,0));pass(P.blur,blur[1],blur[0],u=>gl.uniform2f(u.uD,0,k/blur[0].h))}
 pass(P.blur,blur[0],blur[2],u=>gl.uniform2f(u.uD,1/blur[2].w,0));for(const k of [1,2]){pass(P.blur,blur[2],blur[3],u=>gl.uniform2f(u.uD,0,k/blur[2].h));pass(P.blur,blur[3],blur[2],u=>gl.uniform2f(u.uD,k/blur[2].w,0))}
 pass(P.post,res,null,u=>{bind(blur[0].t,1);bind(blur[2].t,2);gl.uniform1i(u.uB1,1);gl.uniform1i(u.uB2,2);gl.uniform1f(u.uT,now/1000%10);gl.activeTexture(gl.TEXTURE0)});
 // karaoke en bediening
 if(on||Sound.off){const key=lyric?lyric.key:'';if(key!==lastKey){lastKey=key;$('karaoke').replaceChildren(...(lyric?lyric.text.split(' ').flatMap(w=>{const x=document.createElement('i');if(w.startsWith('AAn')){const a=document.createElement('b');a.textContent='AA';x.append(a,w.slice(2))}else x.textContent=w;return [x,' ']}):[]))}if(lyric){const tot=lyric.text.length;let c=0;for(const x of $('karaoke').children){x.className=c/tot<=lyric.u*1.12?'on':'';c+=x.textContent.length+1}}}
 if(frame%10===0){Sound.crowd(on?.035+.11*s.energy*(lyric&&lyric.who==='P'?1.5:1)+cheer*.3+(st.sec<2&&ch?.12:0):Sound.off?.03:0);$('seek').value=t/Sound.buf.duration;$('now').textContent=fmt(t);$('section').textContent=NAMES[s.id]+(Sound.demo?' · tijdelijke beat':'')}
}
const NAMES={intro:'Intro',solo1:'Solo',vers1:'Couplet 1',vers2:'Couplet 2',pre1:'Opbouw',refrein1:'Refrein',kreet1:'Publiek',vers3:'Couplet 3',pre2:'Opbouw',refrein2:'Refrein',brug:'Brug',aftellen:'Aftellen',drop:'Klaar voor het slot',slot:'Slotrefrein',outro:'Outro'};
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');

/* ---------- bediening ---------- */
function ui(){const p=Sound.playing;$('play').textContent=p?'❚❚':'▶';$('play').setAttribute('aria-label',p?'Pauzeren':'Afspelen');$('dur').textContent=Sound.buf?fmt(Sound.buf.duration):'0:00';$('calm').setAttribute('aria-pressed',calm);wake()}
function begin(c){calm=c;$('intro').hidden=true;$('hud').hidden=false;Sound.start(0);ui()}
function toggle(){if(!$('intro').hidden)return;Sound.playing?Sound.stop():Sound.start();ui()}
function doCheer(){cheer=1;Sound.crowd(.45)}
function doConf(){extraConf.push(performance.now());if(extraConf.length>4)extraConf.shift()}
function doPhones(){phoneMode=phoneMode?0:1;$('phones').setAttribute('aria-pressed',!!phoneMode)}
$('hud').hidden=true;$('go').onclick=()=>begin(false);$('goCalm').onclick=()=>begin(true);$('play').onclick=toggle;$('cheer').onclick=doCheer;$('confetti').onclick=doConf;$('phones').onclick=doPhones;
$('calm').onclick=()=>{calm=!calm;ui()};$('mute').onclick=()=>{Sound.mute(!Sound.muted);$('mute').setAttribute('aria-pressed',Sound.muted);$('mute').textContent=Sound.muted?'Geluid uit':'Geluid aan'};
$('cam').onchange=e=>{camMode=e.target.value;yawV=pitchV=0};$('seek').oninput=e=>Sound.seek(e.target.value*Sound.buf.duration);
$('full').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})};
addEventListener('keydown',e=>{if($('hud').hidden||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('select')||e.target.closest('button')&&e.code==='Space')return;const k=e.key.toLowerCase();if(e.code==='Space'){e.preventDefault();toggle()}else if(k==='j')doCheer();else if(k==='c')doConf();else if(k==='l')doPhones();else if(k==='f')$('full').click();wake()});
let drag=null,idle;cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{wake();if(!drag)return;yawV-=(e.clientX-drag[0])*.005;pitchV=clamp(pitchV+(e.clientY-drag[1])*.004,-.6,1.2);drag=[e.clientX,e.clientY]};cv.onpointerup=cv.onpointercancel=()=>drag=null;cv.ondblclick=()=>yawV=pitchV=0;
function wake(){$('hud').classList.remove('idle');clearTimeout(idle);idle=setTimeout(()=>{if(Sound.playing&&!$('hud').querySelector(':focus-visible'))$('hud').classList.add('idle')},3500)}
const ready=b=>{$('go').disabled=$('goCalm').disabled=!b};
(async()=>{
 logo.src='assets/logo.png';
 FIG.bouw();
 if(LIED)try{await Sound.loadBytes(await (await fetch(LIED)).arrayBuffer())}catch(e){console.warn('Lied niet geladen, tijdelijke beat gebruikt',e)}
 if(!Sound.buf)await Sound.loadDemo();
 const tik=new URLSearchParams(location.search).has('tik');if(tik)try{tikken=JSON.parse(localStorage.getItem('aa-timing'))}catch(e){}
 setTiming();if(tik)tikmodus();
 $('state').textContent=ppl.length.toLocaleString('nl-NL')+' bezoekers staan klaar.';ready(true);requestAnimationFrame(render)
})().catch(e=>{$('state').textContent='Laden mislukt: '+e.message;console.error(e)});

/* ---------- tikmodus (?tik): per regel op de spatiebalk tikken ---------- */
function tikmodus(){
 const el=document.createElement('div');el.id='tik';el.innerHTML='<b>Karaoke timen</b><p>Tik op de spatiebalk zodra een regel begint. Backspace gaat een regel terug.</p><p class="nu"></p><p class="straks"></p><div><button id="tikStart">Begin opnieuw</button> <button id="tikTerug">Regel terug</button> <button id="tikKlaar">Bewaar timing</button></div><p class="meld" role="status"></p>';document.body.append(el);
 let T=[];const q=s=>el.querySelector(s),toon=()=>{const l=LINES[T.length];q('.nu').textContent=l?(T.length+1)+'/'+LINES.length+'  '+l.text:'Alle regels staan erin. Bewaar de timing.';q('.straks').textContent=LINES[T.length+1]?'Daarna: '+LINES[T.length+1].text:'';q('#tikKlaar').disabled=T.length<LINES.length};
 const tik=()=>{if(Sound.playing&&T.length<LINES.length){T.push(+Math.max(0,Sound.time()-.12).toFixed(2));toon()}},terug=()=>{const t=T.pop();toon();if(t!==undefined)Sound.seek(Math.max(0,t-3))};
 addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)tik()}else if(e.code==='Backspace'){e.preventDefault();terug()}},true);
 addEventListener('keyup',e=>{if(e.code==='Space')e.preventDefault()},true);
 q('#tikStart').onclick=()=>{T=[];toon();q('.meld').textContent='';$('intro').hidden=true;$('hud').hidden=false;Sound.start(0);ui()};q('#tikTerug').onclick=terug;
 q('#tikKlaar').onclick=()=>{tikken=T.slice();try{localStorage.setItem('aa-timing',JSON.stringify(T))}catch(e){}setTiming();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(T)],{type:'application/json'}));a.download='aa-timing.json';a.click();q('.meld').textContent='Bewaard. Het bestand aa-timing.json staat bij je downloads.'};toon()}
