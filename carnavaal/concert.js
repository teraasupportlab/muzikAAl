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
const bg=new Image(),get=(img,url)=>{img.src=url;return img.decode()};
Promise.all([get(bg,'assets/tent.webp'),...bots.map(b=>get(b.img,'assets/robots/'+b.id+'.webp'))]).then(()=>{for(const b of bots){
 const shadow=document.createElement('canvas');shadow.width=b.img.width;shadow.height=b.img.height;
 let c=shadow.getContext('2d');c.drawImage(b.img,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#020619';c.fillRect(0,0,shadow.width,shadow.height);b.shadow=shadow
 }
 ready=true;el('notice').textContent='';el('play').disabled=false;requestAnimationFrame(frame)}).catch(e=>{el('notice').textContent='Controleer de map assets.';console.error(e)});
const cues=[[0,''],[1.1,'haarrie'],[2.95,'*'],[4.85,'haarrie'],[8.65,''],[11.38,'haarrie'],[12.98,''],[23,'haarrie'],[38.85,'*'],[39.2,'haarrie'],[40.55,'*'],[40.97,'haarrie'],[42.62,''],[43.46,'haarrie'],[45.55,''],[46.45,'*'],[52.85,'haarrie'],[59,'*'],[77.55,'haarrie'],[80.56,'*'],[83.8,''],[90.66,'haarrie'],[95.3,'saartje'],[96.95,'haarrie'],[104.8,'*'],[105.14,'haarrie'],[106.34,'*'],[106.72,'saartje'],[108.7,'haarrie'],[110.7,''],[111.22,'*'],[118,'haarrie'],[124.35,'*'],[137.45,'maax'],[151.65,''],[153.2,'*'],[155.6,''],[156.38,'*'],[159.55,''],[171.6,'haarrie'],[177.94,'*'],[181.2,''],[181.85,'haarrie'],[184.55,''],[200.2,'*'],[205.47,'haarrie'],[210.6,'*'],[227.76,'haarrie'],[230.3,'*'],[233.6,''],[235.94,'haarrie'],[237,''],[238.4,'haarrie'],[240,''],[241,'haarrie'],[243.35,''],[245.9,'*'],[247.7,'']];
const find=id=>bots.find(b=>b.id===id),cl=x=>Math.max(0,Math.min(x,1)),smooth=x=>cl(x)**2*(3-2*cl(x)),mix=(x,y,k)=>x+(y-x)*k;
const shots=[[0,'',1],[.3,'haarrie',3.3,1.35],[8.65,'haarrie',3.95,2.7],[12.35,'',1,1.35],[20,'haarrie',3.1,3],[30,'haarrie',2.45,3],[36,'',1,2.7],[42,'haarrie',3.2,1.75],[45,'',1,1.6],[51.8,'haarrie',2.6,1.7],[57,'',1,2],[75,'haarrie',2.3,2.7],[81,'',1,2.2],[88.3,'haarrie',2.8,2.5],[93,'saartje',3,2.1],[96,'haarrie',2.4,1.9],[102,'',1,2],[106,'haarrie',3.2,2.55],[109.85,'',1,1.4],[116,'haarrie',2.25,2.55],[122,'',1,2.5],[135.6,'maax',3.25,2.1],[147,'',1,3.2],[181.1,'haarrie',3.2,1.1],[184.45,'',1,1.5],[204.5,'haarrie',2.4,1.85],[209,'',1,1.8],[232.6,'haarrie',3,3.25],[239.8,'haarrie',3.7,1.7],[243.25,'',1,2.5]];
function pose(b,z){return b?[Math.max(960/z,Math.min(1920-960/z,b.x)),Math.max(540/z,Math.min(1080-540/z,b.y-b.h*.54)),z]:[960,540,1]}
function camera(t){if((t>=150&&t<181.1)||t>245.7)return pose();if(focusBot)return pose(focusBot,3.7);if(!auto)return pose();const i=shots.findLastIndex(c=>c[0]<=t),[s,id,z,d]=shots[i],p=pose(find(id),z);if(!i||t>=s+d)return p;let q=shots[i-1];return pose(find(q[1]),q[2]).map((v,j)=>mix(v,p[j],smooth((t-s)/d)))}
let cam=[960,540,1],last=0;
function hit(e){let rect=stage.getBoundingClientRect(),x=cam[0]+((e.clientX-rect.left)/rect.width*1920-960)/cam[2],y=cam[1]+((e.clientY-rect.top)/rect.height*1080-540)/cam[2];return bots.findLast(b=>Math.abs(x-(b.px??b.x))<b.h*.29&&y>(b.py??b.y)-b.h&&y<(b.py??b.y)-4)}
stage.onpointermove=e=>{let b=hit(e);stage.style.cursor=b?'pointer':'';stage.title=b?b.face[0]:''};
stage.onclick=e=>{let b=hit(e);if(focusBot)focusBot=null;else if(b)focusBot=b;else toggle();controls()};
function oval(x,y,w,h,fill){ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()}
function glow(x,y,r,color){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
function beam(x,X,y,w,color,power){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=cl(power);let g=ctx.createLinearGradient(x,0,X,y);g.addColorStop(0,color+'c0');g.addColorStop(1,color+'12');ctx.fillStyle=g;for(let i=1;i<=5;i++){ctx.beginPath();ctx.moveTo(x-9,24);ctx.lineTo(X-w*i/5,y);ctx.lineTo(X+w*i/5,y);ctx.lineTo(x+9,24);ctx.fill()}ctx.restore()}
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
// One continuous route through four lanes with rounded bends.
const course=[];
function pathPoint(x,y){course.push([x,y])}
for(let i=0;i<4;i++){
 let y=865-158*i,d=i%2?-1:1;
 for(let j=0;j<68;j++)pathPoint(1020+d*(j*20-680),y);
 if(i<3)for(let j=0;j<12;j++){let v=Math.PI*j/12;pathPoint(1020+d*(680+79*Math.sin(v)),y-79+79*Math.cos(v))}
}
for(let j=0;j<12;j++)pathPoint(340-14*j,391+55*(1-Math.cos(j*Math.PI/12)));
for(let j=0;j<15;j++)pathPoint(172,501+17*j);
for(let j=0;j<12;j++)pathPoint(172+j*14,756+54.5*(1-Math.cos(j*Math.PI/12)));
function march(f){
 const k=frac(f)*course.length,i=Math.floor(k),a=course[i],b=course[(i+1)%course.length];
 return [mix(a[0],b[0],k-i),mix(a[1],b[1],k-i)]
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
function robot(b,ph,lead,group,v,step,down,train,t){
 const {id,img,h,i,face}=b,solo=lead===b,lit=solo||b===focusBot;
 let path=ph+.13*i,phase=ph+.47*Math.sin(i*5)+train*i*.46;
 let wobble=Math.sin(phase/2),jump=step*(.5-.5*Math.cos(phase)),shade=(lead&&!lit?.43*(1-train):0)+down*.4;
 const sz=mix(h,169,train);
 ctx.save();ctx.translate(b.px,b.py);ctx.scale(sz/160,sz/160);
 oval(0,-2,39,7,'#0e001dad');
 if(lit){ctx.save();ctx.scale(1,.17);glow(0,-20,88,'#fff4a8f0');ctx.restore();glow(0,-108,96,'#ffb2418f')}
 ctx.translate(0,-jump*(solo?12:7));ctx.rotate(wobble*(.035+step*.055)+train*.055);
 const w=160*img.width/img.height,cut=img.height*.72;
 const crouch=down*29,foot=step*Math.sin(phase/2)*10;
 for(let k of [-1,1]){
  const lift=Math.max(0,k*foot),dx=k>0?0:-w/2;
  ctx.save();ctx.translate(0,-44.8+crouch);ctx.transform(1,0,(k*down*.54+foot*.013),1,0,0);
  ctx.drawImage(img,k>0?img.width/2:0,cut,img.width/2,img.height-cut,dx,0,w/2,44.8-crouch-lift);
  if(shade) {ctx.globalAlpha=shade;ctx.drawImage(b.shadow,k>0?img.width/2:0,cut,img.width/2,img.height-cut,dx,0,w/2,44.8-crouch-lift)}
  ctx.restore()
 }
 ctx.translate(0,-160+crouch);
 ctx.drawImage(img,0,0,img.width,cut,-w/2,0,w,115.7);
 if(lit){ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.4;ctx.drawImage(img,0,0,img.width,cut,-w/2,0,w,115.7);ctx.restore()}
 if(shade){ctx.save();ctx.globalAlpha=shade;ctx.drawImage(b.shadow,0,0,img.width,cut,-w/2,0,w,115.7);ctx.restore()}
 ctx.globalAlpha=1-shade*.79;
 const mx=face[1]-80,my=face[2];
 ctx.save();ctx.translate(mx*.55,my-32);ctx.rotate(wobble*.085-.08);
 ctx.drawImage(b.cap,-57,-60,352/3,80);ctx.restore();
 if((solo||group)&&v>.13&&id!=='aabraham'){
  oval(mx,my,5.7,3.8,'#031728');oval(mx,my,4.6,1+v*3.1,'#aaffff');oval(mx,my,3,v*2.85,'#041933')
 }
 if(id==='haarrie'&&train<.3){
  ctx.save();ctx.translate(mx+14,my+10);ctx.rotate(-1.07+.06*wobble);
  ctx.fillStyle='#171526';ctx.fillRect(-3,0,6,28);ctx.fillStyle='#ffd233';ctx.fillRect(-3,9,6,3);oval(0,0,7,9,'#171725');oval(-.7,-1,6,7,'#aab0ba');oval(-2,-3,3,3,'#fff');ctx.restore()
 }
 if(id==='maax'){shape('M-22 55 Q0 107 20 57 Q2 116 -22 55',gold);oval(0,87,8,8,'#ffce32');oval(0,87,6,6,red);ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 8px Arial';ctx.fillText('11',0,90)}
 ctx.restore()
}
function render(t){
 const [s,id]=cues.findLast(c=>c[0]<=t),lead=find(id),group=id==='*',k=Math.floor(t*25),v=cl(((voice[k]||0)/255-.09)*1.3),drum=(bass[k]||0)/255,ph=tempo(t);
 const train=(smooth((t-159.5)/4)*(1-smooth((t-180.8)/1.15))+smooth((t-246.8)/2.5)*(1-smooth((t-255)/3.3)));
 const down=smooth((t-150.3)/1.16)*(1-smooth((t-155.75)/.8)),quiet=t<12.8||t>=181.65&&t<184.8||t>=235.7&&t<245.9;
 const step=(reduced?.08:quiet?.13:.69+.31*drum)*(1-down)*smooth(t/.7)*(1-smooth((t-258.3)/1.7));
 const dir=t<177.94||t>181.1?0:t<178.74?-1:t<179.53?1:t<180.31?-1:1;
 let dx=0;for(let [tm,sign] of [[177.9,-1],[178.7,2],[179.49,-2],[180.27,2],[181.09,-1]])dx+=sign*smooth((t-tm)/.28)*71;
 cam=camera(t);let [x,y,z]=cam;
 ctx.setTransform(z,0,0,z,960-z*x,540-z*y);ctx.drawImage(bg,0,0,1920,1080);
 ctx.fillStyle='rgba(12,1,29,'+(.18+(lead?.18:0)+.46*down)+')';ctx.fillRect(0,0,1920,1080);
 for(let i=0;i<4;i++){
 let X=[378,590,1335,1540][i];ctx.save();ctx.translate(0,214);
 beam(X,960+Math.sin(.92*t+2*i)*770,710,167,colors[i],(.034+.042*step)*(1-down));ctx.restore()
 }
 for(let r=0;r<4;r++){
 const Y=[465,605,747,910][r],W=756+46*r;
 const g=ctx.createLinearGradient(0,Y-36,0,Y+72);g.addColorStop(0,'#200f21');g.addColorStop(.29,'#602247');g.addColorStop(.42,'#210921');g.addColorStop(1,'#130820');
 ctx.fillStyle=g;ctx.fillRect(960-W,Y-36,2*W,91);ctx.fillStyle='#d57b2d';ctx.fillRect(960-W,Y+8,2*W,3);
 for(let j=-22;j<=22;j++)oval(960+j*W/23,Y+18,5,4,(j+r+Math.floor(t*4))%4?'#f9a53d':'#fffacd')
 }
 if(lead&&!train)beam(960,lead.x,lead.y,123,'#fff4cb',.12);
 for(const b of bots){
 const lane=3-b.r,j=b.i%13,idx=lane*13+(lane%2?12-j:j);
 let [tx,ty]=march(idx/52+(t-165)*.024);
 b.px=mix(b.x,tx,train)+dx;b.py=mix(b.y,ty,train)
 }
 const sorted=bots.slice().sort((a,b)=>a.py-b.py);
 for(const b of sorted){
 if(train>.4){
 const [ex,ey]=march(((3-b.r)*13+((3-b.r)%2?12-b.i%13:b.i%13)+1)/52+(t-165)*.024);
 ctx.save();ctx.globalAlpha=smooth((train-.4)/.6);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(b.px,b.py-80);const elbow=(b.px+ex+dx)/2,ey0=(b.py+ey)/2-67;
 ctx.lineTo(elbow,ey0);ctx.lineTo(ex+dx,ey-100);
 for(let [w,c] of [[15,'#151326'],[10,'#736875'],[4,'#cfc7bc']]){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
 oval(elbow,ey0,11,11,'#21152b');oval(elbow,ey0,8,8,colors[b.i%6]);oval(elbow,ey0,4,4,'#332438');
 ctx.restore()
 }
 robot(b,ph,lead,group,v,step,down,train,t)
 }
 ctx.resetTransform();
 for(const start of [12.87,46.55,71.5,111.22,156.5,159.55,171.6,200.3,222.05,245.9,252.5])burst(t,start,start===156.5||start===245.9?330:162);
 const title=t<2?1-smooth((t-.05)/.93):smooth((t-258)/1.5);
 $('header').style.opacity=focusBot?0:title;
 if(z<1.38&&!focusBot&&t>2&&t<258){
 const big=dir?(dir<0?'◀  LINKS':'RECHTS  ▶'):t>156.55&&t<160.5?'WE DOEN HET WEER!':train>.7?'POLONAISE!':t>150&&t<151.8?'DEUR DE KNIEËN!':t>245.7?'ALAAF!':t>184.65&&t<188?'DELETE?!':t>12.8&&t<19?'HELMOND!':group?'ALAAF!':'CarnavAAl';
 lettering(big,960,train>.7?139:222,78+drum*5,gold)
 }
 if(t>=151.62&&t<156.7)restartScreen(t);
 el('lyrics').textContent=cc&&!(t>151.65&&t<156.28)?(lines.findLast(l=>l[0]<=t)?.[1]||''):'';
 el('label').textContent=focusBot&&!train?leadName(focusBot):z>2&&lead?leadName(lead):'';
}
function frame(now){
 requestAnimationFrame(frame);if(!dirty&&(a.paused||now-last<31))return;last=now;dirty=false;
 let t=a.currentTime;render(t);seek.value=t;seek.style.setProperty('--p',t/2.6124+'%');el('clock').textContent=fmt(t)+' / 4:21';
 let ci=chapters.findLastIndex(c=>c[0]<=t);if(ci!==chapter){chapter=ci;icon('chapter','chapter','Kies een fragment',chapters[ci][1])}
}
