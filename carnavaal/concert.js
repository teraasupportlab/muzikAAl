'use strict';
const $=s=>document.querySelector(s),el=id=>$('#'+id),stage=$('canvas'),ctx=stage.getContext('2d'),box=el('box'),menu=el('menu'),seek=el('seek'),a=new Audio(URL.createObjectURL(new Blob(music,{type:'audio/mpeg'})));
music.length=0;
const icons={play:'M6 4L20 12 6 20Z',pause:'M6 5H10V19H6ZM14 5H18V19H14Z',restart:'M3 4v6h6M3 10a9 9 0 1 1 2 8',chapter:'M4 6h16M4 12h16M4 18h16',cam:'M2 6h13v12H2zM15 10l7-4v12l-7-4',cc:'M2 4H22V20H2ZM10 10Q6 7 6 12Q6 17 10 14M18 10Q14 7 14 12Q14 17 18 14',sound:'M3 9H7L12 5V19L7 15H3ZM15 9Q18 12 15 15M18 6Q24 12 18 18',mute:'M3 9H7L12 5V19L7 15H3ZM16 9l6 6M16 15l6-6',full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15'};
function icon(id,key,title,name='',pressed){const b=el(id);b.title=title;b.setAttribute('aria-label',title);if(pressed!==undefined)b.setAttribute('aria-pressed',pressed);b.innerHTML='<svg viewBox="0 0 24 24" fill="'+(['play','pause'].includes(key)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>'+name}
const chapters=[[0,'Hedde gullie d’r zin in?'],[22.85,'De helpdesk'],[46.4,'Storing in m’n kop'],[90.5,'Ons sAArtje'],[111.1,'Tweede refrein'],[137.3,'Prins mAAx'],[149.8,'Opnieuw opstarten'],[171.5,'Polonaise'],[181.7,'Wie drukte op Delete?'],[200,'Laatste refrein'],[235.8,'Morgen naar school?'],[245.7,'Alaaf!']];
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
let cc=true,auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,focusBot=null,chapter=-1,ready=false,timer,dirty=true;
function controls(){
icon('play',a.paused?'play':'pause',a.paused?'Afspelen':'Pauzeren');icon('restart','restart','Opnieuw beginnen');icon('cam','cam','Camera wisselen',focusBot?'Terug':auto?'Regie':'Overzicht');icon('cc','cc','Liedtekst tonen of verbergen','',cc);icon('sound',a.muted||!a.volume?'mute':'sound','Geluid aan of uit');icon('full','full','Volledig scherm');dirty=true}
function wake(){clearTimeout(timer);box.classList.remove('hide');timer=setTimeout(()=>{if(!a.paused&&menu.hidden&&!$('footer :focus-visible'))box.classList.add('hide')},2900)}
function start(){a.play().catch(()=>el('notice').textContent='Druk opnieuw op afspelen.')}
function toggle(){if(a.paused)start();else a.pause()}
function jump(t){a.currentTime=Math.max(0,Math.min(t,261.23));dirty=true;wake()}
chapters.forEach(([t,name])=>{let b=document.createElement('button');b.innerHTML=name+'<span>'+fmt(t)+'</span>';menu.append(b);b.onclick=()=>{menu.hidden=true;focusBot=null;controls();jump(t);start()}});
el('chapter').onclick=()=>menu.hidden=!menu.hidden;
box.onpointermove=wake;box.onpointerdown=e=>{wake();if(!e.target.closest('#chapter,#menu'))menu.hidden=true};
el('play').onclick=toggle;el('restart').onclick=()=>{focusBot=null;controls();jump(0);start()};el('cc').onclick=()=>{cc=!cc;controls()};
el('cam').onclick=()=>{if(focusBot)focusBot=null;else auto=!auto;controls()};
el('sound').onclick=()=>{a.muted=!a.muted;if(!a.muted&&!a.volume)a.volume=1;el('volume').value=a.muted?0:a.volume;controls()};
el('volume').oninput=e=>{a.volume=+e.target.value;a.muted=false;controls()};seek.oninput=()=>jump(+seek.value);
el('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():box.requestFullscreen?.();
document.onkeydown=e=>{wake();if(e.key==='Escape'){focusBot=null;menu.hidden=true;controls()}if(e.target.tagName==='INPUT'||e.key===' '&&e.target.matches('button:focus-visible'))return;if(e.key===' '){e.preventDefault();toggle()}if(e.key==='ArrowRight')jump(a.currentTime+5);if(e.key==='ArrowLeft')jump(a.currentTime-5);if(e.key==='f')el('full').click()};
a.onplay=()=>{el('notice').textContent='';wake();controls()};a.onpause=()=>{wake();controls()};a.onseeked=()=>dirty=true;a.onerror=()=>el('notice').textContent='De opname kan niet worden geopend.';
controls();
const order=('autocraat braaille religiaa aali advocaat ondernemaar magistraat jaacob criminaal agaant dictaator democraat aadhd '+
'werkloozaa armoedaa journalistaa non-binaar regenboog oomaa oopaa mantelzorgaa slachtoffaa activistaa dyslexiaa humaan duurzaam '+
'hoogbegaafd chaang migraant haarald klaas paablo reporteraa gebaar reclasseraar propagaanda hendicaap autistaa diplomaat '+
'aarno maartin baart saam aabraham maax haarrie saartje aadrie saarah aadje kaarel sjaak').split(' ');
const bots=order.map((id,i)=>{let r=i/13|0,j=i%13-6,h=[148,158,172,192][r];return {id,i,r,x:960+j*(110+7*r)+(r%2?0:26),y:[465,605,747,910][r],h,img:new Image(),face:cast[id]}});
const sheet=new Image(),bar=new Image(),bg=new Image(),get=(img,url)=>{img.src=url;return img.decode()};
const footPadding=[4.58333,4.16667,3.75,5,4.16667,4.58333,5,2.13333,5.83333,6.25,4.58333,4.58333,7.5,4.58333,3.33333,5.41667,7.91667,5.83333,7.5,6.66667,4.58333,4.58333,5.41667,3.75,5.83333,5.41667,3.33333,5.83333,7.91667,5.83333,6.66667,7.5,2.91667,3.75,5.83333,5.41667,5.41667,7.91667,5.41667,8.33333,5.83333,4.375,7.5,1.66667,1.37143,4.58333,4.16667,4.16667,6.25,6.66667,4.16667,0.26667];
Promise.all([get(bg,'assets/kroeg.webp'),get(bar,'assets/bar.webp'),get(sheet,'assets/stoet.webp'),...bots.map(b=>get(b.img,'assets/robots/'+b.id+'.webp'))]).then(()=>{for(const b of bots){
 const shadow=document.createElement('canvas');shadow.width=b.img.width;shadow.height=b.img.height;
 let c=shadow.getContext('2d');c.drawImage(b.img,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#020619';c.fillRect(0,0,shadow.width,shadow.height);b.shadow=shadow;
 b.pad=footPadding[b.i];
 }
 ready=true;el('notice').textContent='';el('play').disabled=false;requestAnimationFrame(frame)}).catch(e=>{el('notice').textContent='Controleer de map assets.';console.error(e)});
const cues=[[0,''],[1.1,'haarrie'],[2.95,'*'],[4.85,'haarrie'],[8.65,''],[11.38,'haarrie'],[12.98,''],[23,'haarrie'],[38.85,'*'],[39.2,'haarrie'],[40.55,'*'],[40.97,'haarrie'],[42.62,''],[43.46,'haarrie'],[45.55,''],[46.45,'*'],[52.85,'haarrie'],[59,'*'],[77.55,'haarrie'],[80.56,'*'],[83.8,''],[90.66,'haarrie'],[95.3,'saartje'],[96.95,'haarrie'],[104.8,'*'],[105.14,'haarrie'],[106.34,'*'],[106.72,'saartje'],[108.7,'haarrie'],[110.7,''],[111.22,'*'],[118,'haarrie'],[124.35,'*'],[137.45,'maax'],[151.65,''],[153.2,'*'],[155.6,''],[156.38,'*'],[159.55,''],[171.6,'haarrie'],[177.94,'*'],[181.2,''],[181.85,'haarrie'],[184.55,''],[200.2,'*'],[205.47,'haarrie'],[210.6,'*'],[227.76,'haarrie'],[230.3,'*'],[233.6,''],[235.94,'haarrie'],[237,''],[238.4,'haarrie'],[240,''],[241,'haarrie'],[243.35,''],[245.9,'*'],[247.7,'']];
const find=id=>bots.find(b=>b.id===id),cl=x=>Math.max(0,Math.min(x,1)),smooth=x=>cl(x)**2*(3-2*cl(x)),mix=(x,y,k)=>x+(y-x)*k;
function oval(x,y,w,h,fill){ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()}
function glow(x,y,r,color){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
const tau=2*Math.PI,colors=['#ff224b','#ffca16','#04e4dc','#fa4baf','#fff9de','#ff783e'],red='#d61035',gold='#ffd331';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const frac=x=>x-Math.floor(x),rnd=i=>frac(Math.sin(i*17.115)*32641.13);
function shape(path,fill,outline='#561029',w=1){
 const P=new Path2D(path);ctx.fillStyle=fill;ctx.fill(P);ctx.strokeStyle=outline;ctx.lineWidth=w;ctx.stroke(P)
}
function cap(b){
 const c=document.createElement('canvas');c.width=352;c.height=240;
 const g=c.getContext('2d');g.scale(3,3);g.translate(57,60);
 function part(d,col,edge='#70213b',w=1){
  const path=new Path2D(d),grad=g.createLinearGradient(-18,-28,13,9);
  grad.addColorStop(0,'#fff5b2');grad.addColorStop(.33,col);grad.addColorStop(.58,col);grad.addColorStop(1,'#65102e');
  g.fillStyle=grad;g.fill(path);g.lineWidth=w;g.strokeStyle=edge;g.stroke(path)
 }
 function ball(x,y,r){let f=g.createRadialGradient(x-1,y-2,0,x,y,r);f.addColorStop(0,'white');f.addColorStop(.44,'#ffd44a');f.addColorStop(1,'#9b4800');g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 let main=colors[(b.i*7)%6],kind=b.i%4;
 if(b.id==='maax'){
  for(let i=0;i<3;i++){g.save();g.translate(12,-7);g.rotate(i*.42-.36);part('M0 0 Q-6 -45 39 -33 Q14 -31 0 0','#fffee9','#ffc969');g.restore()}
  part('M-28 3 L-34 -19 Q-11 -7 -1 -31 Q13 -6 33 -21 L28 3 Q0 -5 -28 3',red,gold,2);ball(0,-12,5)
 }else if(b.id==='haarrie'||kind===0){
  part('M-25 3 Q-34 -26 -45 0 Q-47 -31 -7 -16 L4 1',red);part('M0 0 Q20 -39 45 -6 Q31 -16 25 3',red);
  part('M-15 0 Q-3 -38 21 -20 Q6 -19 13 0',gold);ball(-45,0,4);ball(45,-6,4);ball(21,-20,4)
 }else if(kind===1){
  part('M-18 1 L-22 -23 L19 -23 L17 1 Z',main);part('M-19 -9H18V-3H-19Z',gold);
 }else if(kind===2){
  part('M-17 1 L-6 -30 L18 2Z',main);part('M-11 -14L3 -19 L8 -13 L-14 -7Z',gold);ball(-6,-30,4)
 }else{
  part('M-21 1 Q-19 -28 8 -16 Q23 -11 21 3Z',main);ball(4,-17,4)
 }
 part('M-27 4 Q0 -4 27 4 L26 8 Q0 2 -26 8Z',gold,'#ab5107',.65);
 b.cap=c
}
bots.forEach(cap);
const leadName=b=>b?.id==='maax'?'Prins mAAx d’n Urste':b?.face[0]||'';
function lettering(txt,x,y,sz,color='#fff9db'){
 ctx.save();ctx.translate(x,y);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic 1000 '+sz+'px Arial,sans-serif';ctx.lineJoin='round';ctx.lineWidth=sz*.105;ctx.strokeStyle='#600f35';ctx.strokeText(txt,0,4);ctx.fillStyle=color;ctx.fillText(txt,0,0);ctx.restore()
}
function burst(t,at,n){
 const time=t-at;if(time<0||time>6.2||reduced)return;
 ctx.save();
 for(let i=0;i<n;i++){
 let u=time-.55*rnd(i+5);if(u<=0)continue;
 let sign=i%2?1:-1,x=960-sign*882+sign*(1-Math.exp(-u*.87))*(190+1730*rnd(i+33))+45*Math.sin(u*3+i),y=929-u*(740+480*rnd(i+30))+218*u*u;
 if(y<0||y>1080)continue;
 ctx.setTransform(1,0,0,1,x,y);ctx.rotate(i+u*5);ctx.fillStyle=colors[i%6];ctx.fillRect(-6,-4,14,9*Math.cos(i+u*9))
 }
 ctx.restore()
}
function restartScreen(t){
 const elapsed=t-151.62,alpha=smooth(elapsed/.4)*(1-smooth((t-156.22)/.42));if(!alpha)return;
 ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle='#075fae';ctx.fillRect(0,0,1920,1080);
 ctx.textAlign='center';ctx.fillStyle='white';ctx.font='54px Arial';ctx.fillText('Windows wordt opnieuw opgestart…',960,379);
 for(let i=0;i<10;i++){let u=t*4-i*.38;oval(960+53*Math.cos(u),223+53*Math.sin(u),7,7,'rgba(255,255,255,'+(1-i*.09)+')')}
 ctx.font='bold 255px Arial';ctx.fillStyle='#fff';ctx.fillText(t<153.2?'':t<154.02?'3':t<154.84?'2':t<155.6?'1':'',960,698);
 ctx.fillStyle='#00427e';ctx.fillRect(580,807,760,12);ctx.fillStyle='#fff';ctx.fillRect(580,807,760*cl(elapsed/4.55),12);ctx.restore()
}
function tempo(t){
 let q=0,start=0;for(let [end,bpm] of [[70,138],[158,152],[184,154],[270,147]]){q+=(Math.min(end,t)-start)*bpm/60;if(t<end)break;start=end}return q*tau
}
// Floor units are shared between the walking cycle and the camera.
const parade=['haarrie','maax','saartje','saam','aadje','jaacob'].map(find);
parade.push(...bots.filter(b=>!parade.includes(b)));
const boots=['#ef7711','#087f84','#e82b86','#99c83c','#fb8617','#325285'];
function strut(x,y,X,Y,r,col){
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(Y-y,X-x));
 const l=Math.hypot(X-x,Y-y),g=ctx.createLinearGradient(0,-r,0,r);
 ['#171224',col,'#fff8dd',col,'#51404b','#191724'].forEach((c,i)=>g.addColorStop([0,.13,.26,.45,.83,1][i],c));
 ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(-5,-r,l+10,r*2,r*.66);ctx.fill();
 ctx.fillStyle='#18202a';ctx.fillRect(l*.7,-r,9,2*r);ctx.restore()
}
function leg(side,cycle,base,accent){
 const phase=frac(cycle+side*.25),swing=cl(2*phase-1);
 const hx=side*43,hy=base-18,ax=hx+(phase<.5? .5-2*phase : smooth(swing)*2-swing-.5)*158;
 const ay=-50-58*Math.sin(Math.PI*swing),d=Math.hypot(ax-hx,ay-hy);
 const bend=Math.sqrt(Math.max(0,116**2-d*d*.25));
 const kx=(hx+ax)*.5+(ay-hy)*bend/d,ky=(hy+ay)*.5-(ax-hx)*bend/d;
 strut(hx,hy,kx,ky,34,'#abb8c0');strut(kx,ky,ax,ay,36,accent);
 oval(kx,ky,35,35,'#201e26');oval(kx-3,ky-3,28,28,'#878593');oval(kx,ky,21,21,'#2d2d3a');oval(kx,ky,14,14,accent);
 ctx.save();ctx.translate(ax,ay);ctx.rotate(Math.sin(2*Math.PI*swing)*.31);
 strut(-32,35,68,35,15,'#312a38');strut(-29,12,65,16,24,accent);
 strut(-25,7,9,4,30,'#d7dbe0');ctx.restore()
}
function scenery(image,scale,x,y,tilt){
 ctx.save();ctx.translate(960+x,540+y);ctx.rotate(tilt);ctx.scale(scale,scale);
 ctx.drawImage(image,-960,-540,1920,1080);ctx.restore();
 ctx.fillStyle='#10051c35';ctx.fillRect(0,0,1920,1080)
}
// One closed path in floor coordinates, sampled at equal distance.
const path=[],R=320,L=650;
function line(x,y,X,Y){const count=Math.ceil(Math.hypot(X-x,Y-y)/9);for(let i=0;i<count;i++)path.push([mix(x,X,i/count),mix(y,Y,i/count)])}
function arc(x,y,start,angle){
 const count=Math.ceil(Math.abs(angle)*R/9);
 for(let i=0;i<count;i++){const a=start+angle*i/count;path.push([x+R*Math.cos(a),y+R*Math.sin(a)])}
}
const P=Math.PI;
line(-L,0,L,0);arc(L,R,-P/2,P);line(L,2*R,-L,2*R);arc(-L,R,P/2,P);
function point(d){let k=frac(d/(9*path.length))*path.length,i=Math.floor(k),a=path[i],b=path[(i+1)%path.length];return [mix(a[0],b[0],k-i),mix(a[1],b[1],k-i)]}
const coat=['#cc2f37','#ff9e1d','#176e81','#3e73ad','#af64da','#d98b42','#b7cc41','#e25591'];
function faceBody(b,accent,v){
 const img=b.img,unit=img.height/160,fx=img.width/2+(b.face[1]-80)*unit,fy=b.face[2]*unit;
 strut(-50,-45,49,-45,56,accent);strut(-53,-115,57,-115,54,accent);
 strut(-63,-155,66,-155,18,'#e62930');
 oval(6,-83,34,32,'#252531');oval(6,-83,26,25,gold);
 ctx.fillStyle='#622023';ctx.font='bold 27px Arial';ctx.textAlign='center';ctx.fillText('AA',6,-73);
 ctx.save();ctx.translate(10,-225);ctx.scale(4.7,4.7);
 ctx.beginPath();ctx.roundRect(-31,-41,62,53,11);ctx.clip();
 ctx.drawImage(img,-fx/unit,-fy/unit,img.width/unit,160);
 if(v>.2){oval(0,0,5,4,'#102233');oval(0,0,4,3.8*v,'#a6ffff')}
 ctx.restore();
 ctx.drawImage(b.cap,-241,-606,500,343)
}
function person(o,phase,down,sway,lead,group,v){
 const {b,n,x,y,sc,dir,along}=o,accent=n<6?boots[n]:coat[(b.i*3)%coat.length];
 const cycle=phase/2-n*.019,base=-236+13*Math.cos(cycle*2*tau)+118*down;
 ctx.save();ctx.translate(x,y);ctx.scale(sc*dir,sc);
 leg(-1,cycle,base,accent);leg(1,cycle,base,accent);
 strut(-55,base-19,51,base-19,31,accent);
 ctx.translate(0,base);ctx.rotate(.032*Math.sin(tau*cycle)+sway+.09*down);
 const talk=group||b===lead?v:0;
 if(n<6){
  const sx=[0,520,1024,0,518,1024][n],sy=n<3?0:512,offset=[260,748,1241,241,725,1240][n],width=[520,504,512,518,506,512][n];
  ctx.drawImage(sheet,sx,sy,width,512,sx-offset,-489,width,512);
  if(n===0&&talk<.2){oval(52,-251,18,18,'#142025');oval(52,-252,13,3,'#9bffff')}
 }else{
  faceBody(b,accent,talk);
  const reach=105+along*145;
  strut(-61,-124,reach*.32,-76,25,accent);strut(reach*.32,-76,reach,-129,21,'#c7c5ae');
  oval(reach,-129,28,25,'#222537');oval(reach+3,-133,19,17,'#aba8a6');
 }
 ctx.restore()
}
// Fixed positions on three sides of the dance floor.
const guests=parade.slice(10).map((b,j)=>{
 let x,y,h;
 const side=j%2?1:-1,k=j>>1;
 if(k<12){
  const front=k>=6,i=k%6;
  x=960+side*(64+i*123+(front?59:0)+10*Math.sin(j*3.7));
  y=526+(front?93:0)+i*8+14*Math.sin(j*4.4);
 }else{
  const i=k-12;
  x=960+side*130+side*[847,731,886,670,792,893,712,840,910][i];
  y=[633,714,743,813,849,918,973,1031,1072][i]+9*side;
 }
 h=(y-100)*.421*(1+.05*Math.sin(7*j));
 return {b,n:j+10,x,y,sc:1.44*h/730,guest:true}
});
function singer(o,t,active,down){
 const {x,y,b,sc,n}=o,h=sc*730,sz=h/160,w=b.img.width/b.img.height*160;
 const sample=voice[Math.max(0,Math.floor(t*25)-(n%3))]||0;
 const amp=active?cl((sample/255-.12)*1.32)*(.76+.24*Math.cos(21*t+n)):0;
 ctx.save();ctx.translate(x,y);ctx.scale(sz,sz);ctx.save();ctx.scale(1,.17);glow(0,0,74,'#110516ee');ctx.restore();
 oval(0,-1,43,5,'#11041a99');
 if(!reduced)ctx.transform(1,0,.029*Math.sin(tempo(t)*.5+n*.52),1-.014*Math.sin(tempo(t)+n)**2,0,0);
 ctx.translate(0,-160+b.pad);
 ctx.drawImage(b.img,-w/2,0,w,160);ctx.globalAlpha=.22;ctx.drawImage(b.shadow,-w/2,0,w,160);ctx.globalAlpha=1;
 const mx=b.face[1]-80,my=b.face[2];
 ctx.save();ctx.translate(mx*.56,my-31);ctx.rotate(-.07);ctx.drawImage(b.cap,-57,-60,352/3,80);ctx.restore();
 if(amp>.12){
  ctx.translate(mx,my);
  ctx.rotate(-.08);
  oval(0,0,6.6,3.8,'#0b1524');
  oval(0,0,5.45,1.3+4*amp,'#9bfcff');
  oval(0,0,3.85,.65+3.1*amp,'#06203c');
 }
 ctx.restore()
}
const clamp=(v,l,r)=>Math.max(l,Math.min(r,v));
let orderNow=[];
function view(t,mode,elapsed,move){
 const chosen=focusBot?orderNow.find(o=>o.b===focusBot):null;
 const head=orderNow.find(o=>o.n===0);
 let z=1,cx=960,cy=540;
 if(chosen){
  z=chosen.guest?1.75:1.31;cx=chosen.x;cy=chosen.y-340*chosen.sc;
 }else if(mode===1){
  z=1.14+.055*Math.sin(elapsed*.95);cx=960+.47*(head.x-960);cy=605+move*10
 }else if(mode===2){
  z=1.09+.055*Math.sin(elapsed*.94);cx=960+move*188;cy=560+20*Math.cos(elapsed*1.41)
 }else if(auto&&!reduced){z=1.04+.03*move;cx+=move*35}
 cx=clamp(cx,960/z,1920-960/z);cy=clamp(cy,540/z,1080-540/z);
 return [z,960-z*cx,540-z*cy]
}

let targets=[];
function hit(e){
 const rect=stage.getBoundingClientRect(),x=(e.clientX-rect.left)*1920/rect.width,y=(e.clientY-rect.top)*1080/rect.height;
 return targets.findLast(o=>Math.abs(x-o.x)<o.sc*156&&y>o.y-o.sc*727&&y<o.y)?.b
}
stage.onpointermove=e=>{let b=hit(e);stage.style.cursor=b?'pointer':'';stage.title=b?leadName(b):''};
stage.onclick=e=>{let b=hit(e);if(focusBot)focusBot=null;else if(b)focusBot=b;else toggle();controls()};
let last=0;
function render(t){
 const [s,id]=cues.findLast(c=>c[0]<=t),lead=find(id),group=id==='*',k=Math.floor(t*25),voiceLevel=cl(((voice[k]||0)/255-.09)*1.3);
 const down=smooth((t-150.3)/1.16)*(1-smooth((t-155.75)/.8));
 const phase=(tempo(t)-Math.max(0,tempo(Math.min(t,156.4))-tempo(151.6)))/tau;
 const distance=phase*151+1340;
 let slide=0;for(let [tm,sign] of [[177.9,-1],[178.7,2],[179.49,-2],[180.27,2],[181.09,-1]])slide+=sign*smooth((t-tm)/.31);
 const overview=!auto||reduced;
 const shots=[[0,0],[1,1],[12.9,0],[23,1],[37,0],[43.2,1],[46.5,0],[53,1],[59,0],[68,2],[77.55,0],[90.5,1],[103.2,0],[108,1],[111.3,0],[118,2],[124.6,0],[137.3,1],[149.8,0],[156.44,2],[160.3,0],[163.7,1],[168.3,2],[171.55,1],[174.9,0],[177.88,1],[181.62,1],[184.63,2],[191,0],[195.6,1],[200.1,0],[205.43,1],[210.6,2],[218,0],[224,1],[230.2,0],[235.7,1],[245.8,2],[251,1],[255.2,0]];
 const [at,mode]=shots.findLast(c=>c[0]<=t);
 const side=overview?0:mode,elapsed=t-at;
 const move=overview?0:Math.sin(.79*t),roll=overview?0:.013*Math.sin(.96*t);
 const inBreak=t>151.65&&t<156.46;
 const orderByDepth=guests.slice();
 ctx.resetTransform();
 for(let n=0;n<10;n++){
  const d=distance-n*349,[X,Z]=point(d),[A,B]=point(d+63),[U,V]=point(d-63);
  const sc=1.44*(.544-.000115*Z);
  const x=960+(X+slide*137)*sc,y=975-Z*.356;
  const dx=(A-U)/126;
  orderByDepth.push({b:parade[n],n,x,y,dir:dx>=0?1:-1,sc,along:Math.abs(dx)})
 }
 orderNow=orderByDepth.sort((a,b)=>a.y-b.y);
 const [zoom,tx,ty]=view(t,side,elapsed,move);
 targets=orderNow.map(o=>({...o,x:o.x*zoom+tx,y:o.y*zoom+ty,sc:o.sc*zoom}));
 ctx.setTransform(zoom,0,0,zoom,tx,ty);
 const room=side===1?bar:bg;
 const cut=.69;
 ctx.drawImage(room,0,0,room.width,room.height*cut,-9.12,-183,1938.24,1090.08*cut);
 ctx.drawImage(room,0,room.height*cut,room.width,room.height*(1-cut),-9.12,568,1938.24,513);
 ctx.fillStyle='rgba(16,3,14,'+(.24+.53*down)+')';ctx.fillRect(0,0,1920,1080);
 for(const o of orderNow){
  const {x,y,sc,b}=o;
  if(o.guest){singer(o,t,!!id&&!inBreak,down);continue}
  ctx.save();ctx.translate(x,y);ctx.scale(sc,sc*.18);
  glow(0,0,268,'#0e0611ff');oval(0,0,164,76,'#10090c99');
  if(b===lead)glow(0,0,296,'#ffd37aaa');ctx.restore();
  person(o,phase,down,.093*slide,lead,group,voiceLevel)
 }
 ctx.resetTransform();
 for(const start of [12.87,46.55,71.5,111.22,156.5,159.55,171.6,200.3,222.05,245.9,252.5])burst(t,start,start===156.5||start===245.9?294:135);
 if(t>177.94&&t<181.1)lettering(slide<0?'◀  LINKS':'RECHTS  ▶',960,112,83,gold);
 if(t>156.55&&t<159.8)lettering('WE DOEN HET WEER!',960,122,83,gold);
 if(t>245.9&&t<248.5)lettering('ALAAF!',960,115,98,gold);
 if(t>=151.62&&t<156.7)restartScreen(t);
 $('header').style.opacity=focusBot?0:Math.max(1-smooth((t-.05)/.93),smooth((t-258)/1.5));
 el('lyrics').textContent=cc&&!inBreak?(lines.findLast(l=>l[0]<=t)?.[1]||''):'';
 el('label').textContent=inBreak?'':focusBot?leadName(focusBot):side===1&&lead?leadName(lead):'';
}
function frame(now){
 requestAnimationFrame(frame);if(!dirty&&(a.paused||now-last<31))return;last=now;dirty=false;
 let t=a.currentTime;render(t);seek.value=t;seek.style.setProperty('--p',t/2.6124+'%');el('clock').textContent=fmt(t)+' / 4:21';
 let ci=chapters.findLastIndex(c=>c[0]<=t);if(ci!==chapter){chapter=ci;icon('chapter','chapter','Kies een fragment',chapters[ci][1])}
}
