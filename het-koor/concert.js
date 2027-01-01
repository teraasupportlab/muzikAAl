'use strict';
const $=s=>document.querySelector(s),el=id=>$('#'+id),stage=$('canvas'),ctx=stage.getContext('2d'),box=el('box'),menu=el('menu'),seek=el('seek'),a=new Audio(URL.createObjectURL(new Blob(music,{type:'audio/mpeg'})));
music.length=0;
const icons={play:'M6 4L20 12 6 20Z',pause:'M6 5H10V19H6ZM14 5H18V19H14Z',restart:'M3 4v6h6M3 10a9 9 0 1 1 2 8',chapter:'M4 6h16M4 12h16M4 18h16',cam:'M2 6h13v12H2zM15 10l7-4v12l-7-4',cc:'M2 4H22V20H2ZM10 10Q6 7 6 12Q6 17 10 14M18 10Q14 7 14 12Q14 17 18 14',sound:'M3 9H7L12 5V19L7 15H3ZM15 9Q18 12 15 15M18 6Q24 12 18 18',mute:'M3 9H7L12 5V19L7 15H3ZM16 9l6 6M16 15l6-6',full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15'};
function icon(id,key,title,name='',pressed){const b=el(id);b.title=title;b.setAttribute('aria-label',title);if(pressed!==undefined)b.setAttribute('aria-pressed',pressed);b.innerHTML='<svg viewBox="0 0 24 24" fill="'+(['play','pause'].includes(key)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>'+name}
const chapters=[[0,'Weet je nog?'],[20.7,'De eerste schooldag'],[34.6,'Honderd vragen'],[62.2,'Meer dan nullen en enen'],[87.4,'Rekenen en taal'],[102,'Ik help je'],[120,'Tweede refrein'],[141.65,'Je diploma'],[156.2,'Dat was jij!'],[175,'Tussenspel'],[186.4,'Finale'],[231,'Voor jou'],[245.7,'We zijn trots op je']];
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
let cc=true,auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,focusBot=null,chapter=-1,ready=false,timer,dirty=true;
function controls(){
icon('play',a.paused?'play':'pause',a.paused?'Afspelen':'Pauzeren');icon('restart','restart','Opnieuw beginnen');icon('cam','cam','Camera wisselen',focusBot?'Terug naar koor':auto?'Regie':'Overzicht');icon('cc','cc','Liedtekst tonen of verbergen','',cc);icon('sound',a.muted||!a.volume?'mute':'sound','Geluid aan of uit');icon('full','full','Volledig scherm');dirty=true}
function wake(){clearTimeout(timer);box.classList.remove('hide');timer=setTimeout(()=>{if(!a.paused&&menu.hidden&&!$('footer :focus-visible'))box.classList.add('hide')},2900)}
function start(){a.play().catch(()=>el('notice').textContent='Druk opnieuw op afspelen.')}
function toggle(){if(a.paused)start();else a.pause()}
function jump(t){a.currentTime=Math.max(0,Math.min(t,277.45));dirty=true;wake()}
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
'aarno maartin baart saam aabraham aadje maax saartje aadrie saarah haarrie kaarel sjaak').split(' ');
const bots=order.map((id,i)=>{let r=i/13|0,j=i%13-6,h=[165,180,197,222][r];return {id,i,r,x:960+j*(115+5*r)+(r%2?0:26),y:[485,616,756,915][r]-j*j*1.35,h,img:new Image(),face:cast[id]}});
const bg=new Image(),get=(img,url)=>{img.src=url;return img.decode()};
Promise.all([get(bg,'assets/zaal.webp'),...bots.map(b=>get(b.img,'assets/robots/'+b.id+'.webp'))]).then(()=>{for(const b of bots){
 const shadow=document.createElement('canvas');shadow.width=b.img.width;shadow.height=b.img.height;
 let c=shadow.getContext('2d');c.drawImage(b.img,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#020619';c.fillRect(0,0,shadow.width,shadow.height);b.shadow=shadow
 }
 ready=true;el('notice').textContent='';el('play').disabled=false;requestAnimationFrame(frame)}).catch(e=>{el('notice').textContent='Controleer de map assets.';console.error(e)});
const cues=[[0,''],[2.48,'maax'],[3.35,''],[6.4,'maax'],[7.25,''],[8.3,'maax'],[10.25,''],[10.95,'maax'],[12.9,''],[13.38,'maax'],[15.88,''],[21,'aadje'],[33.45,''],[34.9,'saartje'],[37.3,''],[38.2,'saartje'],[47.5,'*'],[53.6,'aadje'],[56.8,'*'],[59.6,''],[62.5,'*'],[68.8,'aadje'],[74.5,'*'],[77.9,'aadje'],[80.2,'*'],[87.6,'baart'],[89.3,'saam'],[90.7,'aabraham'],[93.8,'haarrie'],[97.1,'aadrie'],[101.15,''],[102.25,'aadje'],[120.2,'*'],[126.7,'aadje'],[132.5,'*'],[135.8,'aadje'],[138,'*'],[141.9,'aadrie'],[148.4,'saartje'],[151.6,'aadrie'],[153.3,'*'],[156.45,'maax'],[158.1,'*'],[159.35,'maax'],[161.3,'*'],[162.4,'maax'],[164.7,'*'],[165.9,'maax'],[168.35,'*'],[174.8,''],[186.7,'*'],[193,'aadje'],[199.5,'*'],[202.4,'aadje'],[204,'*'],[205.5,'aadrie'],[207,'*'],[208.65,'aadrie'],[210.35,'*'],[211.95,'aadje'],[218.4,'*'],[223.85,''],[224.4,'*'],[231.25,'aadje'],[235.5,''],[236.1,'aadje'],[238.6,''],[241,'aadje'],[243.45,''],[246.15,'maax'],[247.9,''],[249.2,'maax'],[250.45,''],[251,'maax'],[252.6,''],[253.55,'maax'],[255.35,''],[256.65,'maax'],[259.55,''],[262.8,'maax'],[264.55,''],[272.65,'maax'],[274.15,'']];
const find=id=>bots.find(b=>b.id===id),cl=x=>Math.max(0,Math.min(x,1)),smooth=x=>cl(x)**2*(3-2*cl(x)),mix=(x,y,k)=>x+(y-x)*k;
const shots=[[0,'',1],[.7,'maax',3.3,4.9],[8,'maax',3.9,7],[15.4,'',1,3.8],[19.1,'aadje',3.15,2.7],[29,'aadje',2.45,3.7],[32.7,'saartje',3.4,2.7],[44,'',1,3.65],[51.8,'aadje',2.4,2.2],[55.6,'',1,2.3],[66.5,'aadje',2.85,3],[72.4,'',1,2.8],[84.25,'saam',2.3,3.6],[91.7,'',1,2.2],[94,'haarrie',2.35,2.5],[96.8,'aadrie',2.5,1.8],[100.3,'aadje',3.2,2.7],[112.6,'',1,7.55],[124.7,'aadje',2.7,2.6],[130.4,'',1,2.6],[139.8,'aadrie',3,2.6],[147.3,'saartje',2.95,1.7],[150.7,'',1,2.6],[154.6,'maax',2.25,2.1],[165.7,'',1,3],[175,'maax',1.45,5],[180.2,'',1,6],[191,'aadje',2.8,2.6],[197.1,'',1,2.9],[210.5,'aadje',2.4,2.9],[215,'',1,3.5],[228.5,'aadje',3.5,3.5],[243.5,'maax',3.65,2.8],[251,'maax',3.1,4],[255.3,'',1,7.2]];
function pose(b,z){return b?[Math.max(960/z,Math.min(1920-960/z,b.x)),Math.max(540/z,Math.min(1080-540/z,b.y-b.h*.46)),z]:[960,540,1]}
function camera(t){if(t>=262.6)return pose();if(focusBot)return pose(focusBot,3.7);if(!auto)return pose();const i=shots.findLastIndex(c=>c[0]<=t),[s,id,z,d]=shots[i],p=pose(find(id),z);if(!i||t>=s+d)return p;let q=shots[i-1];return pose(find(q[1]),q[2]).map((v,j)=>mix(v,p[j],smooth((t-s)/d)))}
let cam=[960,540,1],last=0;
function hit(e){let rect=stage.getBoundingClientRect(),x=cam[0]+((e.clientX-rect.left)/rect.width*1920-960)/cam[2],y=cam[1]+((e.clientY-rect.top)/rect.height*1080-540)/cam[2];return bots.findLast(b=>Math.abs(x-b.x)<b.h*.29&&y>b.y-b.h&&y<b.y-4)}
stage.onpointermove=e=>{let b=hit(e);stage.style.cursor=b?'pointer':'';stage.title=b?b.face[0]:''};
stage.onclick=e=>{let b=hit(e);if(focusBot)focusBot=null;else if(b)focusBot=b;else toggle();controls()};
function oval(x,y,w,h,fill){ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()}
function glow(x,y,r,color){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
function beam(x,X,y,w,color,power){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=cl(power);let g=ctx.createLinearGradient(x,0,X,y);g.addColorStop(0,color+'c0');g.addColorStop(1,color+'12');ctx.fillStyle=g;for(let i=1;i<=5;i++){ctx.beginPath();ctx.moveTo(x-9,24);ctx.lineTo(X-w*i/5,y);ctx.lineTo(X+w*i/5,y);ctx.lineTo(x+9,24);ctx.fill()}ctx.restore()}
function steps(r,dark){
 const y=[485,616,756,915][r],w=792+r*29;
 ctx.save();ctx.translate(960,y);
 const g=ctx.createLinearGradient(0,-65,0,110);['#050c1b','#22334e','#101c31','#040816','#01030a'].forEach((c,i)=>g.addColorStop(i/4,c));
 ctx.beginPath();ctx.moveTo(-w,-110);ctx.quadraticCurveTo(0,12,w,-110);ctx.lineTo(w,65);ctx.quadraticCurveTo(0,190,-w,65);ctx.fillStyle=g;ctx.fill();
 for(const off of [15,22]){ctx.beginPath();ctx.moveTo(-w,-59+off);ctx.quadraticCurveTo(0,59+off,w,-59+off);ctx.strokeStyle=off===15?'#ffe5a7':'#90613b';ctx.lineWidth=off===15?3:2;ctx.stroke()}
 ctx.fillStyle='rgba(1,4,14,'+dark*.87+')';ctx.beginPath();ctx.moveTo(-w,-110);ctx.quadraticCurveTo(0,12,w,-110);ctx.lineTo(w,65);ctx.quadraticCurveTo(0,190,-w,65);ctx.fill();ctx.restore()
}
// Fade across singers and bridge short pauses in the narration.
const spots=[];
cues.forEach(([start,id],i)=>{
 const bot=find(id);if(!bot)return;
 const prior=spots.at(-1),end=cues[i+1][0];
 if(prior?.bot===bot&&start-prior.end<3.6&&cues[i-1][1]!=='*')prior.end=end;
 else spots.push({bot,start,end});
});
function lighting(t,ending){
 const lamps=new Map();
 for(const {bot,start,end} of spots){
  const level=smooth((t-start+.36)/.53)*smooth((end-t+.36)/.53)*(1-ending);
  if(level>0)lamps.set(bot,level);
 }
 return lamps;
}
function spotlight({x,y,h},level){
 ctx.save();ctx.globalAlpha=level;ctx.globalCompositeOperation='lighter';
 ctx.translate(x,y);
 const offset=(960-x)*.24+(x>=960?-100:100),height=y-26;
 ctx.save();ctx.transform(1,0,-offset/height,1,0,0);
 // Bright core, feathered edges and a narrow halo around the light pool.
 for(let i=1;i<=36;i++){
  const u=i/36,w=116*u;
  ctx.fillStyle='rgba(255,244,215,'+(.006+.021*Math.exp(-((u-.71)**2)/.024))+')';
  ctx.beginPath();ctx.moveTo(-w*.1,-height);ctx.lineTo(w*.1,-height);ctx.lineTo(w,0);ctx.lineTo(-w,0);ctx.fill()
 }
 ctx.restore();glow(offset,-height,103,'#ffde8eaa');glow(offset,-height,30,'#fff6dbda');
 glow(0,-h*.67,153,'#ffd17f79');glow(0,-h*.69,85,'#fffada50');
 ctx.scale(1,.21);glow(0,-18,157,'#ffbf43cc');
 oval(0,-18,104,96,'#ffdb8350');oval(0,-18,97,88,'#fff4d899');
 ctx.restore()
}
function render(t){
 let [s,id,harmony]=cues.findLast(c=>c[0]<=t),lead=find(id),loud=id==='*',k=Math.floor(t*25),beat=(bass[k]||0)/255,ending=smooth((t-249.2)/13.4),hearts=smooth((t-262.75)/.48),fade=smooth((t-265)/2.5),p=t*Math.PI*1.22;
 cam=camera(t);let [x,y,z]=cam;
 ctx.setTransform(z,0,0,z,960-z*x,540-z*y);ctx.drawImage(bg,0,0,1920,1080);
 const lamps=lighting(t,smooth((t-257)/4.7)),power=cl([...lamps.values()].reduce((a,b)=>a+b,0));
 let dark=cl(Math.max((z-1)*.31,power*.66)+ending*.97);
 ctx.fillStyle='rgba(0,3,16,'+dark+')';ctx.fillRect(0,0,1920,1080);
 for(let i=0;i<6;i++){let X=[220,420,650,1270,1500,1700][i];beam(X,960+(X-960)*.74+Math.sin(.65*t+i)*320,910,165,i%2?'#ffcd81':'#80baff',(.024+(loud?.044:0)+beat*.025)*(1-ending)*(1-power))}

 for(let r=0;r<4;r++){
 ctx.globalAlpha=1-ending*.96;steps(r,dark);ctx.globalAlpha=1;
 if(r===3&&power>0){
  ctx.fillStyle='rgba(0,1,7,'+(power*.12)+')';ctx.fillRect(0,0,1920,1080)
 }
 for(const [bot,level] of lamps)if(bot.r===r)spotlight(bot,level);
 for(let b of bots.slice(r*13,r*13+13)){
 let {img,i,h,face}=b,solo=lead===b,active=solo||loud||harmony,energy=(voice[k-(i%3)]||0)/255;
 const strength=solo||loud?1:(harmony||0),v=strength*cl((energy-.14)*1.3),phi=i*17.27;
 const ang=(.013+.018*strength)*Math.sin(p*.51+.33*Math.sin(phi)+r*.45)+.006*Math.sin(p+phi);
 const lamp=lamps.get(b)||0;
 const base=smooth((z-1.6)/1.2)*cl(1-Math.hypot(x-b.x,y-b.y+b.h*.46)/160);
 const lit=focusBot===b?1:Math.max(lamp,base*(1-power));
 const shade=cl((1-lit)*Math.max(dark*.91,power*.76));
 ctx.save();ctx.translate(b.x,b.y);oval(0,-4,h*.3,h*.045,'rgba(0,0,0,'+(.66-.46*lamp)+')');
 ctx.globalAlpha=1-ending*.97*(1-lamp);ctx.scale(h/160,h/160);ctx.rotate(ang);
 let width=160*img.width/img.height,top=-160-Math.sin(p+phi)*.83-2.3*v;
 if(r===3){ctx.save();ctx.scale(1,-.38);ctx.globalAlpha*=.15*(1-.95*power+.95*lamp);ctx.drawImage(img,-width/2,-158,width,160);ctx.restore()}
 ctx.drawImage(img,-width/2,top,width,2-top);
 if(lamp>0){ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha*=lamp*.65;ctx.drawImage(img,-width/2,top,width,2-top);ctx.restore()}
 if(shade>.005){ctx.save();ctx.globalAlpha*=shade;ctx.drawImage(b.shadow,-width/2,top,width,2-top);ctx.restore()}
 const mx=face[1]-80,my=top+face[2]*(2-top)/160;
 ctx.globalAlpha*=1-shade;
 if(active&&v>.075&&b.id!=='aabraham'){
 ctx.save();ctx.translate(mx,my);ctx.rotate(b.id==='sjaak'?.16:-.075);
 oval(0,0,6.15,2.65,'#09131d');oval(0,0,4.6-v*.85,1+v*3.1,'#a1faff');if(v>.32)oval(0,0,3.2-v*.55,v*2.7,'#042334');ctx.restore()}
 if(hearts>0){ctx.globalAlpha=hearts;let pulse=1+.2*Math.cos(t*6.2);glow(3,-94,23*pulse,'#ff0c29ef');ctx.save();ctx.translate(3,-94);ctx.scale(pulse,pulse);ctx.beginPath();ctx.moveTo(0,5);ctx.bezierCurveTo(-13,-3,-4,-9,0,-4);ctx.bezierCurveTo(4,-9,13,-3,0,5);ctx.fillStyle='#ff5355';ctx.fill();ctx.restore()}
 ctx.restore()
 }}
 ctx.resetTransform();
 for(let i=1;i<110;i++){let xx=(i*163.7+24*Math.sin(t*.43+i))%1920,yy=(i*79.7+1080-t*(3+i%5)%1080)%1080;ctx.globalAlpha=(.28+.26*Math.sin(t*1.3+i))*(1-ending)*(1-power*.92);oval(xx,yy,1+i%3*.55,1+i%3*.55,'#ffdf95')}ctx.globalAlpha=1;
 el('message').style.opacity=fade;
 $('header').style.opacity=focusBot?0:1-smooth(t/1.5);
 el('label').textContent=t>=262.6?'':focusBot?focusBot.face[0]:z>2.65&&lead?lead.face[0]:'';
 el('lyrics').textContent=cc?(lines.findLast(l=>l[0]<=t)?.[1]||''):'';
}
function frame(now){
 requestAnimationFrame(frame);if(!dirty&&(a.paused||now-last<31))return;last=now;dirty=false;
 let t=a.currentTime;render(t);seek.value=t;seek.style.setProperty('--p',t/2.7746+'%');el('clock').textContent=fmt(t)+' / 4:37';
 let ci=chapters.findLastIndex(c=>c[0]<=t);if(ci!==chapter){chapter=ci;icon('chapter','chapter','Kies een fragment',chapters[ci][1])}
}
