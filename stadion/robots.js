'use strict';
/* De bandleden als echte 3D-figuren: gebouwd uit losse onderdelen met heupen, knieen, ellebogen en polsen.
   Voeten en handen krijgen een doelpunt; knieen en ellebogen worden daaruit berekend (inverse kinematica).
   Alles volgt uit de muziektijd, zodat spoelen altijd klopt. Maten in modelmaat: een robot is ongeveer 1,66 hoog. */
let hits=[[0,0,0]];
function timeline(arr,t){let l=0,r=arr.length;while(l<r){const m=(l+r)>>1;if(arr[m][0]<=t)l=m+1;else r=m}return l-1}

/* ---------- matrices ---------- */
const M4={T:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],S:(x,y=x,z=x)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1],
 X:a=>{const c=Math.cos(a),s=Math.sin(a);return [1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},Y:a=>{const c=Math.cos(a),s=Math.sin(a);return [c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},Z:a=>{const c=Math.cos(a),s=Math.sin(a);return [c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]}};
const maal=(...l)=>l.reduce((a,b)=>mm(a,b));
const punt=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
const richt=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]];
const terug=(m,p)=>{const d=[p[0]-m[12],p[1]-m[13],p[2]-m[14]];return [m[0]*d[0]+m[1]*d[1]+m[2]*d[2],m[4]*d[0]+m[5]*d[1]+m[6]*d[2],m[8]*d[0]+m[9]*d[1]+m[10]*d[2]]}; // wereld -> lokaal (alleen draaien en schuiven)
// stand van een bot: begint in o, loopt langs dn (lokaal -y), voorkant (lokaal +z) naar fw
function stand(o,dn,fw){const y=norm(mul(dn,-1));let z=sub(fw,mul(y,dot(fw,y)));z=Math.hypot(...z)<1e-4?norm(cross(y,[1,0,.01])):norm(z);const x=cross(y,z);return [...x,0,...y,0,...z,0,...o,1]}
// twee botten van S naar T; pool = kant waar knie of elleboog heen buigt
function buig(S,T,a,b,pool){const d=sub(T,S),l=clamp(Math.hypot(...d),Math.abs(a-b)+.02,a+b-.003),n=norm(d),u=(a*a-b*b+l*l)/(2*l),h=Math.sqrt(Math.max(0,a*a-u*u)),p=norm(sub(pool,mul(n,dot(pool,n))));return [add(add(S,mul(n,u)),mul(p,h)),add(S,mul(n,l))]}

/* ---------- shader ---------- */
P.fig=prog(`layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in float aE;${COMMON}uniform mat4 uMod;out vec3 p,n,c,q;flat out float e;void main(){vec4 w=uMod*vec4(aP,1.);p=w.xyz;n=mat3(uMod)*aN;c=aC;e=aE;q=aP;gl_Position=uVP*w;}`,
`in vec3 p,n,c,q;flat in float e;out vec4 o;${COMMON}uniform vec3 uRim;uniform float uKey,uSlijt;
float h(vec3 a){return fract(sin(dot(a,vec3(127.1,311.7,74.7)))*43758.5);}
float ns(vec3 a){vec3 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 N=normalize(n),v=normalize(uCam-p);if(dot(N,v)<0.)N=-N;vec3 b=c;float gl=.55,pw=48.,met=0.;
 if(e<-2.5){gl=1.;pw=90.;}else if(e<-1.5){met=1.;gl=1.1;pw=36.;}else if(e<-.5){gl=.04;pw=8.;b*=.86+.28*ns(q*60.);}
 else if(e<.5){float s=ns(q*48.)*.55+ns(q*120.)*.45;b=mix(b,b*vec3(.45,.36,.3),smoothstep(.78-uSlijt*.2,.9-uSlijt*.12,s)*(.3+uSlijt*.4));b*=.93+.12*ns(q*9.);}
 vec3 L1=normalize(vec3(-.42,.72,.8)),L2=normalize(vec3(.75,.35,.5)),L3=normalize(vec3(.15,.6,-1.));
 float d1=max(dot(N,L1),0.),d2=max(dot(N,L2),0.),d3=max(dot(N,L3),0.);
 vec3 li=vec3(.17,.17,.22)*(.65+.35*N.y)+vec3(1.,.96,.9)*d1*1.1*uKey+mix(vec3(.5,.55,.7),uRim,.45)*d2*.34*uKey+uRim*d3*.85;
 vec3 k=b*li*mix(1.,.75,met);
 vec3 r=reflect(-v,N);float env=smoothstep(-.1,.9,r.y)*.35+smoothstep(.75,.98,r.y)*.5+smoothstep(.12,.02,abs(r.y-.25))*.25;float fr=pow(1.-max(dot(N,v),0.),3.);
 k+=(pow(max(dot(N,normalize(L1+v)),0.),pw)*uKey*.8+env*(.12+.5*fr)*(.4+.6*uKey))*gl*mix(vec3(1.),b*2.1,met)*mix(vec3(1.),uRim+.35,.35);
 k+=uRim*fr*(e<-.5&&e>-1.5?.25:.5);
 if(e>.5)k=c*e*(.85+.25*uBeat);
 float d=distance(p,uCam);k=mix(k,vec3(.06,.05,.1),1.-exp(-d*.003));k=mix(k,vec3(.15,.085,.11),smoothstep(130.,390.,d));o=vec4(k,1.);}`);
P.vlek=prog(`layout(location=0) in vec2 aQ;${COMMON}uniform vec4 uV;uniform float uY;out vec2 q;void main(){q=aQ*2.-1.;gl_Position=uVP*vec4(uV.x+q.x*uV.z,uY,uV.y+q.y*uV.w,1.);}`,`in vec2 q;out vec4 o;uniform float uK;void main(){float a=max(0.,1.-dot(q,q));o=vec4(0.,0.,0.,a*uK);}`);

/* ---------- vormen ---------- */
const FIG=(()=>{
const I=M4.T(0,0,0),kl=h=>typeof h==='string'?[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**1.35):h;
const sp=(v,p)=>Math.sign(v)*Math.abs(v)**p,TAU=Math.PI*2;
let fijn=1; // hoe fijn de vormen zijn; op afstand volstaat een grovere versie
class Bouw{
 constructor(){this.v=[];this.m=I}
 met(m,f){const o=this.m;this.m=mm(o,m);f(this);this.m=o;return this}
 h(p,n,c,e){this.v.push(...punt(this.m,p),...norm(richt(this.m,n)),...c,e)}
 raster(P,nu,nv,c,e){nu=Math.max(Math.min(nu,5),Math.round(nu*fijn));nv=Math.max(Math.min(nv,3),Math.round(nv*fijn));const col=typeof c==='function'?c:()=>c,rij=[];for(let j=0;j<=nv;j++){const r=[];for(let i=0;i<=nu;i++)r.push(P(i/nu,j/nv));rij.push(r)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=rij[j][i],b=rij[j][i+1],d=rij[j+1][i+1],f=rij[j+1][i],k=col((i+.5)/nu,(j+.5)/nv);for(const x of [a,b,d,a,d,f])this.h(x[0],x[1],k,e)}return this}
 // (afgeronde) bol of blok; p kleiner dan 1 = hoekiger
 ei(x,y,z,rx,ry,rz,c,e=0,p=1,n=18){return this.raster((u,v)=>{const a=u*TAU,t=v*Math.PI,s=Math.sin(t),X=sp(s,p)*sp(Math.cos(a),p),Y=sp(Math.cos(t),p),Z=sp(s,p)*sp(Math.sin(a),p),q=2-p;return [[x+X*rx,y+Y*ry,z+Z*rz],[sp(s,q)*sp(Math.cos(a),q)/rx,sp(Math.cos(t),q)/ry+1e-6,sp(s,q)*sp(Math.sin(a),q)/rz]]},n,Math.ceil(n*.6),kl(c),e)}
 bol(x,y,z,r,c,e=0,n=14){return this.ei(x,y,z,r,r,r,c,e,1,n)}
 // draaivorm rond de y-as: pr = [[straal,hoogte],...]
 draai(pr,c,e=0,o={}){const {sx=1,sz=1,a0=0,a1=TAU,n=20}=o,k=pr.length-1,cc=typeof c==='function'?c:kl(c);for(let j=0;j<k;j++){const [r0,y0]=pr[j],[r1,y1]=pr[j+1],l=Math.hypot(r1-r0,y1-y0)||1,nr=(y0-y1)/l,ny=(r1-r0)/l;this.raster((u,v)=>{const a=mix(a0,a1,u),r=mix(r0,r1,v),C=Math.cos(a),S=Math.sin(a);return [[C*r*sx,mix(y0,y1,v),S*r*sz],[-C*nr/sx,-ny,-S*nr/sz]]},n,1,typeof cc==='function'?u=>kl(cc(j,u)):cc,e)}return this}
 buis(a,b,r,c,e=0,r2=r,n=12){const d=sub(b,a),l=Math.hypot(...d);return this.met(stand(a,mul(d,-1),[.01,.02,1]),q=>q.draai([[0,0],[r,0],[r2,l],[0,l]],c,e,{n}))}
 // slang langs een vloeiende lijn
 slang(pt,r,c,e=0,n=10,m=24){const P=vloei(pt),as=[[1,0,0],[0,1,0],[0,0,1]].map((x,i)=>{let h=0;for(let k=0;k<20;k++)h=Math.max(h,Math.abs(norm(sub(P((k+1)/20),P(k/20)))[i]));return [h,x]}).sort((a,b)=>a[0]-b[0])[0][1],R=typeof r==='function'?r:()=>r;return this.raster((u,v)=>{const p=P(v),t=norm(sub(P(Math.min(1,v+.01)),P(Math.max(0,v-.01)))),x=norm(cross(t,as)),y=cross(t,x),a=u*TAU,N=add(mul(x,Math.cos(a)),mul(y,Math.sin(a)));return [add(p,mul(N,R(v))),N]},n,m,kl(c),e)}
 // vlakke vorm met dikte; c2 = kleur in het midden
 vorm(pt,z0,z1,c,e=0,c2=c,m=48){const P=vloei([...pt.map(p=>[...p,0]),[...pt[0],0]],true),a=kl(c),b=kl(c2),in_=.93;for(let i=0;i<m;i++){const p=P(i/m),q=P((i+1)/m),N=norm([q[1]-p[1],p[0]-q[0],0]);
   for(const [z,s,zz]of[[z1,1,z1-.012],[z0,-1,z0+.012]]){const A=[p[0]*in_,p[1]*in_,z],B=[q[0]*in_,q[1]*in_,z],n=[0,0,s];this.h([0,0,z],n,b,e);this.h(A,n,a,e);this.h(B,n,a,e);const k=[N[0],N[1],s];for(const x of [A,B,[q[0],q[1],zz],A,[q[0],q[1],zz],[p[0],p[1],zz]])this.h(x,k,a,e)}
   for(const x of [[p[0],p[1],z0+.012],[q[0],q[1],z0+.012],[q[0],q[1],z1-.012],[p[0],p[1],z0+.012],[q[0],q[1],z1-.012],[p[0],p[1],z1-.012]])this.h(x,N,a,e)}return this}
 blok(x,y,z,w,h,d,c,e=0){return this.ei(x,y,z,w/2,h/2,d/2,c,e,.18,12)}
}
function vloei(pt,rond){const n=pt.length-1,g=i=>rond?pt[(i+n)%n]:pt[clamp(i,0,n)];return u=>{const f=clamp(u)*n,i=Math.min(n-1,Math.floor(f)),t=f-i,a=g(i-1),b=g(i),c=rond&&i+1===n?pt[0]:g(i+1),d=g(i+2);return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t))}}
let driehoeken=0;
const mk=f=>{const m=maakVorm(f,1);m.ver=maakVorm(f,.45);return m};
const maakVorm=(f,fn)=>{fijn=fn;const b=new Bouw();f(b);driehoeken+=b.v.length/30;const v=vbo(new Float32Array(b.v));return {a:vao([[v,0,3,10,0],[v,1,3,10,3],[v,2,3,10,6],[v,3,1,10,9]]),n:b.v.length/10}};

/* ---------- robotonderdelen ---------- */
const CY='#25e2f2',DK='#23262b',GL='#040508',GR='#83898f',GOUD='#d8a02c',WIT='#e9e4de';
const KLEUR={aadje:{W:WIT,A:'#ee7a17',slijt:.3},aadrie:{W:WIT,A:'#ee6a12',slijt:.35},aali:{W:'#b98d6c',A:'#8f5433',slijt:.6,donker:1},chaang:{W:'#e6e2d8',A:'#eda90c',slijt:.3,geel:1},haarald:{W:'#c98a62',A:'#a5522a',slijt:.8,donker:1},kaarel:{W:WIT,A:'#3aa127',slijt:.3},paablo:{W:WIT,A:'#d9d4cc',slijt:.35},saarah:{W:'#f0dfe8',A:'#e92a9c',slijt:.1,slank:1},saartje:{W:'#f0dfe8',A:'#ea3aa0',slijt:.2,slank:1},aarno:{slijt:0}};
const F={y:.238,z:.074,rx:.2,ry:.148,rz:.176}; // vizier
const vp=(u,v,d=.004)=>{const k=1-(u/F.rx)**2-((v-F.y)/F.ry)**2;return [u,v,F.z+F.rz*Math.sqrt(Math.max(k,0))+d]};
const boog=(b,cu,cv,rx,ry,a0,a1,d=.0085,c=CY,e=2)=>b.slang(Array.from({length:9},(_,i)=>{const a=mix(a0,a1,i/8);return vp(cu+Math.cos(a)*rx,cv+Math.sin(a)*ry)}),u=>d*Math.min(1,.35+4*Math.min(u,1-u)),c,e,6,14);
function hoofd(id,K){const {W,A}=K,kop=K.geel?A:W;return mk(b=>{
 b.buis([0,-.02,0],[0,.06,0],.055,DK);b.draai([[.07,.02],[.075,.035],[.07,.05]],GR,-2);
 b.ei(0,.235,0,.236,.204,.2,kop,0,1,36);
 b.ei(0,F.y,F.z-.012,F.rx+.014,F.ry+.013,F.rz,DK,0,1,36);b.ei(0,F.y,F.z,F.rx,F.ry,F.rz,GL,-3,1,40);
 if(!K.geel)b.raster((u,v)=>{const a=u*TAU,t=Math.min(v*1.12,1)*.27*Math.PI,k=v>.9?1:1.028,q=[Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a)];return [[q[0]*.236*k,.235+q[1]*.204*k,q[2]*.2*k],q]},36,10,kl(A),0);
 b.ei(0,.436,0,.05,.018,.05,DK);b.draai([[0,.47],[.026,.468],[.032,.455],[.03,.43]],A,0,{n:14});
 for(const s of[-1,1]){b.met(M4.T(s*.215,.235,0),q=>q.met(M4.Z(-s*Math.PI/2),r=>{r.draai([[.085,0],[.1,.02],[.1,.05],[.085,.07],[.06,.072]],A,0,{n:22});r.draai([[.06,.068],[.058,.076],[.044,.076],[.042,.068]],CY,1.6,{n:22});r.draai([[.042,.066],[.034,.08],[0,.084]],DK,0,{n:16})}));b.ei(s*.19,.3,.075,.018,.03,.012,A)}
 if(/saarah|kaarel|chaang/.test(id)){const c=id==='kaarel'?DK:id==='chaang'?DK:A,p=Array.from({length:9},(_,i)=>{const a=Math.PI*i/8;return [Math.cos(a)*.262,.27+Math.sin(a)*.225,-.012]});b.slang(p,.021,c,0,10,26);b.slang(p.map(q=>[q[0]*1.06,.27+(q[1]-.27)*1.075,-.012]),.009,A,0,6,26)}
 if(id==='saartje')b.slang([[.27,.2,.03],[.25,.1,.14],[.13,.07,.215]],.008,DK,0,6,14).bol(.12,.07,.22,.02,DK,-1);
 if(id==='saartje'||id==='aali')b.buis([0,.45,0],[0,.5,0],.012,DK).bol(0,.51,0,.022,A);
 if(id==='aadrie')b.slang([[-.205,.29,.1],[-.15,.315,.2],[0,.322,.243],[.15,.315,.2],[.205,.29,.1]],.013,DK,0,8,20);
 if(id==='paablo'){ // sombrero en snor
  b.met(maal(M4.T(0,.375,-.015),M4.X(-.1)),q=>{const V=['#c98a35','#e0502e','#e8b23a','#2f9d8f','#e0502e','#d9a24a'],n=36;q.draai([[.15,.0],[.25,-.012],[.29,.0],[.33,.022],[.365,.05],[.395,.092]],(j,u)=>j===2||j===4?(Math.floor(u*n)%2?V[j]:'#2a4a8f'):V[j],-1,{n});q.draai([[.395,.092],[.4,.102],[.39,.1]],'#b3231e',-1,{n});q.draai([[.165,-.01],[.16,.055],[.145,.06],[.125,.15],[.08,.2],[0,.215]],j=>j===0?'#b3231e':'#dcae62',-1,{n:24})});
  for(const s of[-1,1])b.slang([[0,.178,.252],[s*.045,.186,.25],[s*.095,.162,.232],[s*.135,.186,.2]],u=>.021*(1-u*.8),'#4a2413',-1,8,16)}
 })}
const wimper=id=>/saar/.test(id);
const oog=(id)=>mk(b=>{const cy=.262;b.met(M4.T(0,-cy,0),q=>{for(const s of[-1,1]){const x=s*.082;
 if(id==='aadrie'){boog(q,x,cy,.05,.032,0,TAU,.007);boog(q,x,cy-.004,.026,.014,.3,Math.PI-.3,.007)}else boog(q,x,cy-.018,.04,.045,.25,Math.PI-.25,.0105);
 if(wimper(id))for(const k of[.55,1.05]){const a=s>0?k:Math.PI-k;q.slang([vp(x+Math.cos(a)*.043,cy-.018+Math.sin(a)*.047),vp(x+Math.cos(a)*.066,cy-.018+Math.sin(a)*.07)],.005,CY,2,5,3)}}})});
const lach=id=>mk(b=>boog(b,0,id==='paablo'?.165:.2,id==='paablo'?.035:.05,.032,Math.PI+.35,TAU-.35,.0075));
// open mond om te zingen: gemaakt rond het eigen midden, zodat hij in de hoogte kan meebewegen
const MOND=[0,.165,0];
const zingmond=()=>mk(b=>{const G=(ry,dy,r,d,c,e)=>b.raster((u,v)=>{const a=u*TAU,x=Math.cos(a)*r*v,y=dy+Math.sin(a)*ry*v*(Math.sin(a)>0?.55:1);return [[x,y,vp(x,MOND[1]+y*.6,d)[2]],[0,0,1]]},20,3,kl(c),e);G(.05,0,.062,.006,CY,1.7);G(.042,0,.054,.009,'#2a0710',-1);G(.018,-.024,.034,.012,'#f0508a',-1);b.raster((u,v)=>{const x=mix(-.044,.044,u),y=mix(.006,.019,v);return [[x,y,vp(x,MOND[1]+y,.013)[2]],[0,0,1]]},8,1,kl('#ffffff'),0)});

function romp(id,K){const {W,A}=K,sl=K.slank;return mk(b=>{ // oorsprong = taille
 for(let i=0;i<4;i++)b.draai([[.075-(sl?.012:0),-.05+i*.03],[.088-(sl?.014:0),-.035+i*.03],[.075-(sl?.012:0),-.02+i*.03]],DK,0,{n:18,sz:.85});
 if(sl){b.ei(0,.1,0,.105,.075,.085,W,0,.9,20);b.ei(0,.205,.005,.155,.115,.115,W,0,.85,24);for(const s of[-1,1]){b.ei(s*.065,.2,.075,.072,.062,.052,W,0,.95,18);b.ei(s*.105,.11,.03,.03,.07,.06,A,0,.9,14)}b.ei(0,.305,.0,.14,.028,.09,A,0,.8,20);b.ei(0,.235,.118,.03,.012,.012,CY,1.7,1,10)}
 else{b.ei(0,.19,0,.185,.14,.138,W,0,.72,26);b.ei(0,.297,-.004,.15,.05,.112,A,0,.75,22);for(const s of[-1,1])b.ei(s*.082,.195,.095,.075,.06,.052,K.geel?A:W,0,.7,18);b.ei(0,.09,.085,.085,.035,.05,A,0,.7,16);
  b.met(maal(M4.T(0,.2,.143),M4.X(Math.PI/2)),q=>{q.draai([[.036,0],[.036,.012],[.026,.014]],DK,0,{n:18});q.draai([[.026,.012],[.012,.016],[0,.016]],CY,1.6,{n:18})})}
 b.ei(0,.2,-.13,.1,.09,.045,A,0,.6,16);b.ei(0,.2,-.172,.05,.045,.012,DK,0,.6,12); // rugpaneel
 for(const s of[-1,1])b.buis([s*(sl?.13:.165),.255,0],[s*.215,.27,0],.045,DK);
 if(id==='paablo')b.draai([[.07,.335],[.13,.325],[.2,.29],[.245,.24],[.275,.18],[.3,.12],[.32,.06],[.335,0],[.345,-.05]],(j)=>['#c92a22','#e8872a','#f0c533','#3f9d3c','#2c6fc0','#7a3aa8','#c92a22','#f0c533'][j],-1,{n:32,sz:.82}).draai([[.345,-.05],[.35,-.095]],(j,u)=>Math.floor(u*64)%2?'#c92a22':'#f0c533',-1,{n:64,sz:.82});
 if(/aadrie|kaarel/.test(id))b.slang([[-.17,.05,.11],[-.02,.2,.165],[.13,.315,.09],[.12,.32,-.08],[-.03,.18,-.165],[-.17,.04,-.1]],.013,'#3a2418',-1,6,26);
 if(id==='aali')b.slang([[-.1,.31,.06],[-.02,.2,.17],[.03,.17,.24]],.007,DK,-1,6,14).slang([[.1,.31,.06],[.07,.22,.15],[.03,.17,.24]],.007,DK,-1,6,14);
 })}
const bekken=K=>mk(b=>{const {W,A}=K,s0=K.slank?.88:1;b.ei(0,0,0,.125*s0,.065,.1,A,0,.7,20);b.ei(0,.005,.06,.05,.05,.055,K.slank?W:A,0,.7,14);b.ei(0,.05,0,.108*s0,.022,.092,DK,0,.8,18);for(const s of[-1,1])b.bol(s*.095,-.03,0,.062,DK)});
const bovenarm=K=>mk(b=>{const {W,A}=K,d=K.slank?.85:1;b.ei(0,-.005,0,.078*d,.072*d,.08*d,A,0,.85,20);b.draai([[.045*d,-.06],[.052*d,-.068],[.045*d,-.076]],GR,-2,{n:14});b.buis([0,-.05,0],[0,-.2,0],.036,DK);b.ei(0,-.125,0,.053*d,.052,.053*d,K.geel?A:W,0,.75,16);b.bol(0,-.205,0,.045*d,DK);b.met(M4.T(0,-.205,0),q=>q.buis([-.046*d,0,0],[.046*d,0,0],.024,A))});
const onderarm=K=>mk(b=>{const {W,A}=K,d=K.slank?.85:1;b.draai([[.03,-.02],[.055*d,-.04],[.062*d,-.09],[.052*d,-.165],[.036,-.18]],W,0,{n:18});b.draai([[.063*d,-.075],[.066*d,-.09],[.062*d,-.11]],A,0,{n:18});b.ei(0,-.12,.054*d,.01,.028,.008,CY,1.6,1,10);b.buis([0,-.17,0],[0,-.212,0],.026,DK)});
const VINGER={open:[[-.036,-.5,.05],[-.013,-.18,.02],[.012,.14,.02],[.035,.42,.05]]};
const hand=(K,s,open)=>mk(b=>{const {W}=K,c=K.donker||open?DK:W;b.ei(0,-.035,0,.042,.04,.026,DK,0,.75,14);b.ei(0,-.035,-.014,.034,.032,.018,K.W,0,.75,12);
 if(open){for(const[x,a]of VINGER.open){const e=[x+Math.sin(a)*.045,-.068-.038*Math.cos(a),.008],f=[x+Math.sin(a)*.085,-.068-.075*Math.cos(a),.026];b.buis([x,-.062,0],e,.0125,c,0,.012,8);b.bol(...e,.0135,GR,-2,8);b.buis(e,f,.0115,c,0,.009,8);b.bol(...f,.0095,c,0,8)}}
 else for(let i=0;i<4;i++){const x=-.03+i*.02;b.slang([[x,-.06,-.012],[x,-.087,.006],[x,-.08,.034],[x,-.055,.04]],.0115,c,0,7,9)}
 const e=[-s*.062,-.05,.018];b.buis([-s*.03,-.025,.004],e,.014,c,0,.013,8);b.buis(e,open?[-s*.082,-.08,.03]:[-s*.03,-.068,.05],.0125,c,0,.01,8)}); // binnenkant van de hand = +z
const GS=1.18,L1=.285,L2=.285,ENKEL=.105;
const dij=K=>mk(b=>{const {W,A}=K,d=K.slank?.86:1;b.buis([0,0,0],[0,-.27,0],.04,DK);b.draai([[.045,-.015],[.076*d,-.04],[.085*d,-.1],[.072*d,-.2],[.05,-.225]],W,0,{n:20});b.ei(0,-.11,.05*d,.05*d,.075,.04,A,0,.7,16);b.bol(0,-L1,0,.056*d,DK);b.met(M4.T(0,-L1,0),q=>q.buis([-.06*d,0,0],[.06*d,0,0],.032,A));b.ei(0,-L1+.004,.05*d,.036,.04,.018,W,0,.7,12)});
const scheen=K=>mk(b=>{const {W,A}=K,d=K.slank?.86:1;b.buis([0,0,0],[0,-L2,0],.036,DK);b.draai([[.045,-.045],[.07*d,-.065],[.088*d,-.14],[.092*d,-.21],[.078*d,-.245],[.05,-.25]],W,0,{n:20});b.ei(0,-.13,.058*d,.042*d,.06,.032,A,0,.7,14);b.draai([[.093*d,-.2],[.097*d,-.215],[.09*d,-.232]],A,0,{n:20});for(const s of[-1,1])b.met(maal(M4.T(s*.082*d,-.215,0),M4.Z(-s*Math.PI/2)),q=>{q.draai([[.03,0],[.03,.014],[.022,.016]],DK,0,{n:14});q.draai([[.02,.013],[0,.016]],CY,1.4,{n:14})})});
const schoen=K=>mk(b=>{const {W,A}=K,d=K.slank?.86:1;b.bol(0,0,0,.055,DK);b.ei(0,-.045,.03,.083*d,.062,.115,W,0,.72,20);b.ei(0,-.05,.095,.081*d,.05,.075,A,0,.78,18);b.ei(0,-.035,-.06,.06*d,.045,.045,A,0,.75,14);b.ei(0,-.09,.045,.09*d,.015,.138,DK,-1,.6,18);b.ei(0,-.012,.105,.028,.007,.02,CY,1.6,.8,10)});

/* ---------- AArno, de uil ---------- */
function uil(){const V='#a87040',V2='#d9b48c',Z='#17171c',Y='#e9a417',U={};
 U.romp=mk(b=>{b.ei(0,.13,0,.3,.33,.25,V,-1,.95,26);b.ei(0,.08,.055,.225,.28,.215,V2,-1,.95,22);for(let r=0;r<4;r++)for(let i=-3;i<=3;i++){const y=.02-r*.06,x=(i+(r%2)/2)*.052,q=1-(x/.225)**2-((y-.08)/.28)**2;if(q>0)b.ei(x,y,.055+.215*Math.sqrt(q),.026,.032,.01,'#e8cba8',-1,1,8)}
  b.draai([[.23,.36],[.27,.27],[.292,.17],[.297,.06]],'#f07818',-1,{n:28,sz:.9,a0:.35,a1:Math.PI-.35});for(const y of[.2,.09])b.draai([[.297-(y>.15?.01:0),y+.03],[.301,y-.01]],'#e6eaec',0,{n:28,sz:.91,a0:.35,a1:Math.PI-.35});b.blok(.0,.13,.283,.075,.095,.014,'#f3f3f3');b.blok(0,.15,.292,.04,.035,.008,'#2b4f86');b.slang([[-.13,.37,.17],[-.05,.27,.262],[0,.18,.288],[.05,.27,.262],[.13,.37,.17]],.007,'#8c1c2a',-1,6,18);
  const g=[[.2,.42],[.3,.33],[.335,.18],[.36,0],[.4,-.2],[.44,-.38]],op={n:36,sz:.86,a0:Math.PI*.5+.78,a1:Math.PI*2.5-.78};b.draai(g,(j,u)=>Math.floor(u*18)%2?Z:'#22222a',-1,op);b.draai([[.44,-.38],[.447,-.4]],Y,-1,op);for(const s of[-1,1])b.slang(g.map(([r,y])=>{const a=Math.PI*.5+s*.78;return [Math.cos(a)*r*1.01,y,Math.sin(a)*r*.87]}),.016,Y,-1,8,20)});
 U.hoofd=mk(b=>{b.ei(0,.2,0,.27,.225,.23,V,-1,.95,28);for(const s of[-1,1]){b.ei(s*.1,.19,.085,.135,.135,.14,V2,-1,1,20);b.ei(s*.24,.1,.02,.06,.1,.09,V,-1,1,12);
   b.ei(s*.1,.215,.16,.078,.082,.07,'#ffffff',0,1,20);b.ei(s*.095,.212,.203,.05,.054,.034,'#c97a10',0,1,18);b.ei(s*.092,.212,.222,.032,.036,.021,GL,-3,1,16);b.ei(s*.092+.012,.228,.241,.009,.01,.005,'#ffffff',1.2,1,8);
   b.slang(Array.from({length:13},(_,i)=>{const a=TAU*i/12;return [s*.1+Math.cos(a)*.088,.215+Math.sin(a)*.09,.2]}),.006,GOUD,-2,6,24);b.slang([[s*.05,.335,.18],[s*.12,.35,.17],[s*.2,.33,.1]],u=>.018*(1-u*.5),'#6a4022',-1,8,10)}
  b.ei(0,.4,0,.215,.06,.19,Z,-1,.8,20);b.met(maal(M4.T(0,.46,0),M4.Y(.75)),q=>{q.blok(0,0,0,.46,.022,.46,Z,-1);q.bol(0,.018,0,.018,Y,-1)});b.slang([[0,.48,0],[.17,.478,.06],[.27,.44,.1],[.275,.35,.1]],.006,Y,-1,6,14);b.draai([[.008,.36],[.02,.33],[.024,.27]],Y,-1,{n:10})});
 U.kwast=null;U.snavel=mk(b=>b.ei(0,.135,.235,.038,.03,.055,Y,0,.9,14));U.onder=mk(b=>{b.ei(0,-.012,.02,.03,.014,.04,'#c97a10',0,.9,12);b.ei(0,-.004,.022,.02,.008,.028,'#c03040',-1,1,10)});
 U.boven=mk(b=>{b.draai([[.02,.05],[.075,.02],[.085,-.08],[.1,-.2]],Z,-1,{n:18});b.bol(0,0,0,.08,Z,-1)});
 U.onderarm=mk(b=>{b.bol(0,0,0,.095,Z,-1);b.draai([[.095,0],[.12,-.1],[.15,-.19]],(j,u)=>Math.floor(u*14)%2?Z:'#22222a',-1,{n:28});b.draai([[.15,-.19],[.152,-.2],[.13,-.18]],Y,-1,{n:28});b.buis([0,-.05,0],[0,-.21,0],.045,V,-1)});
 U.hand=[-1,1].map(s=>mk(b=>{b.ei(0,-.035,0,.045,.05,.026,V,-1,1,12);for(const[x,a]of VINGER.open)b.slang([[x,-.05,0],[x*1.3+Math.sin(a)*.04,-.1,.004],[x*1.5+Math.sin(a)*.07,-.14-.02*Math.cos(a),.016]],u=>.019*(1-u*.55),V,-1,7,8);b.slang([[-s*.03,-.02,0],[-s*.07,-.05,.015],[-s*.085,-.08,.03]],u=>.018*(1-u*.5),V,-1,7,8)}));
 U.vuist=mk(b=>{b.ei(0,-.045,.005,.045,.05,.038,V,-1,1,14);for(let i=0;i<3;i++)b.ei(-.025+i*.025,-.065,.035,.014,.024,.014,V2,-1,1,8)});
 U.stok=mk(b=>{b.buis([0,-.05,0],[0,.05,0],.013,'#6b3b1c',0,.009);b.buis([0,.05,0],[0,.42,0],.006,'#f2ead8',.55,.003,8)});
 U.dij=mk(b=>b.ei(0,-.06,0,.085,.12,.085,V,-1,1,14));U.scheen=mk(b=>b.buis([0,.02,0],[0,-.14,0],.032,Y,0,.028));
 U.schoen=mk(b=>{b.bol(0,0,0,.034,Y);for(const a of[-.45,0,.45]){const e=[Math.sin(a)*.14,-.075,.02+Math.cos(a)*.13];b.slang([[0,-.03,0],[Math.sin(a)*.07,-.05,.07],e],.026,Y,0,8,8);b.bol(...e,.028,Y);b.buis(e,[e[0]*1.25,-.095,e[2]+.045],.013,'#3a2a1c',0,.003,8)}b.slang([[0,-.03,0],[0,-.08,-.07]],.022,Y,0,8,5)});return U}

/* ---------- instrumenten ---------- */
const STRAT=[[.17,.055],[.215,.115],[.19,.145],[.12,.112],[.04,.1],[-.06,.13],[-.16,.125],[-.205,.04],[-.2,-.07],[-.14,-.135],[-.05,-.128],[.03,-.092],[.1,-.105],[.155,-.135],[.175,-.115],[.15,-.055]].reverse();
const gitaar=bas=>mk(b=>{const c=bas?'#37a01f':'#7a1712',c2=bas?'#57c234':'#f0941f',Lh=bas?.66:.58;b.vorm(STRAT,-.028,.028,bas?'#1f6d10':'#1a1026',0,c2);if(!bas)b.vorm(STRAT.map(p=>[p[0]*.8,p[1]*.8]),-.027,.0295,c,0,c2);b.vorm([[.15,.03],[.1,.07],[0,.055],[-.06,.02],[-.09,-.06],[-.02,-.09],[.05,-.07],[.13,-.05]].reverse(),.025,.036,bas?'#20242a':'#f1ead9',0);
 b.blok((.1+Lh)/2,0,.034,Lh-.1,.044,.026,'#b9803f');b.blok((.08+Lh)/2,0,.049,Lh-.08,.04,.008,'#33201a');for(let i=0;i<12;i++)b.blok(Lh-(Lh-.12)*(1-.93**i)/(1-.93**12)*.95,0,.0535,.003,.04,.003,GR,-2);for(const i of[.2,.3,.4,.47])b.bol(i,0,.052,.005,'#f3f3f3',0,8);
 b.met(maal(M4.T(Lh+.055,.006,.03),M4.Z(.12)),q=>{q.vorm([[-.065,-.022],[.03,-.028],[.085,.0],[.075,.045],[.0,.04],[-.065,.022]],-.01,.012,'#d58a2c');for(let i=0;i<(bas?4:6);i++){const x=-.045+i*(bas?.034:.021);q.buis([x,.03,0],[x+.004,.07,0],.004,GR,-2);q.bol(x+.004,.074,0,bas?.013:.009,GR,-2,8)}});
 for(const x of bas?[-.02,.04]:[-.05,.0,.05])b.blok(x,0,.041,.022,.07,.014,bas?'#111318':'#f7f3ea');b.blok(-.11,0,.041,.03,.07,.016,GR,-2);for(let i=0;i<(bas?4:6);i++){const y=(i-(bas?1.5:2.5))*(bas?.0095:.0064);b.buis([-.11,y,.054],[Lh+.02,y*.85,.058],.0012,'#eef2f5',-2,.0012,4)}for(const[x,y]of[[-.1,-.075],[-.06,-.095]])b.met(maal(M4.T(x,y,.03),M4.X(Math.PI/2)),q=>q.draai([[.014,0],[.013,.018],[0,.02]],bas?DK:'#f7f3ea',0,{n:12}))});
const SAX=[[0,.0,.0],[.004,.022,.05],[.012,.012,.1],[.026,-.05,.125],[.045,-.18,.13],[.066,-.32,.135],[.08,-.41,.16],[.09,-.44,.205],[.1,-.41,.25],[.105,-.32,.275],[.112,-.22,.305]]; // oorsprong = mondstuk
const sax=()=>mk(b=>{b.slang(SAX,u=>u<.1?.011:mix(.011,.05,((u-.1)/.9)**1.5),GOUD,-2,14,46);b.slang([[0,0,-.012],[0,0,0],[.002,.012,.03]],.014,'#111111',0,8,8);b.met(stand(SAX[10],[-.05,-.9,-.28],[0,0,1]),q=>{q.draai([[.05,-.03],[.054,.01],[.07,.05],[.1,.085],[.122,.098]],GOUD,-2,{n:24});q.draai([[.122,.098],[.126,.104],[.12,.106],[.09,.082],[.03,0]],'#8f6414',-2,{n:24})});
 const P=vloei(SAX);for(let i=0;i<9;i++){const u=.36+i*.034,p=P(u);b.met(maal(M4.T(p[0]-.004,p[1],p[2]+.026+i*.0015),M4.X(Math.PI/2)),q=>q.draai([[.016,0],[.016,.008],[0,.012]],i%3?GOUD:'#f1ead9',i%3?-2:0,{n:12}))}b.buis([.055,-.06,.13],[.078,-.36,.14],.005,GOUD,-2,.005,6);b.buis([.02,-.1,.15],[.04,-.32,.155],.004,GOUD,-2,.004,6)});
const micro=()=>mk(b=>{b.buis([0,-.1,0],[0,.07,0],.013,DK,0,.021);b.draai([[.026,.066],[.029,.074],[.026,.082]],GR,-2,{n:14});b.bol(0,.1,0,.033,'#8b9096',-2)}); // kop naar +y
const KEY=[.80,.40]; // hoogte van de toetsen, afstand
const keys=synth=>mk(b=>{const y=KEY[0],z=KEY[1],c=synth?'#17181d':'#c3122a';b.blok(0,y-.045,z,.98,.075,.27,c);b.blok(0,y-.003,z+.075,.94,.022,.1,synth?'#101116':'#9b0e20');for(let i=0;i<36;i++)b.blok(-.445+i*.0254,y-.004,z-.055,.0235,.014,.135,'#f6f4ee');for(let i=0;i<35;i++)if(![2,6].includes(i%7))b.blok(-.432+i*.0254,y+.006,z-.03,.013,.014,.085,'#101014');
 for(let i=0;i<16;i++){const x=-.42+i*.056;b.bol(x,y+.013,z+.09,.0095,synth?['#ff3fb4','#8a5bff','#25e2f2','#ffb02e'][i%4]:GR,synth?1.5:-2,8)}for(let i=0;i<(synth?2:1);i++){const x=synth?-.25+i*.5:0;b.blok(x,y-.045,z+.136,.3,.045,.008,synth?(i?'#25b7f2':'#c33bff'):'#ffd9d9',synth?1.3:0)}
 for(const s of[-1,1])for(const dz of[-.07,.07]){b.buis([s*.3,y-.08,z+dz],[-s*.27,.03,z+dz],.017,DK);if(dz<0){b.buis([-s*.27,.03,z-.17],[-s*.27,.03,z+.17],.02,DK)}}b.buis([0,(y-.05)/2,z-.09],[0,(y-.05)/2,z+.09],.022,GR,-2)});
const CONGA=[[-.16,.35],[.16,.37]],CH=.74;
const congas=()=>mk(b=>{for(const[x,z]of CONGA)b.met(M4.T(x,0,z),q=>{q.draai([[.1,.02],[.115,.1],[.15,.3],[.158,.46],[.145,.62],[.138,CH-.02]],(j,u)=>Math.floor(u*18)%2?'#c05c18':'#a5480f',0,{n:36});for(const[y,r]of[[.04,.108],[.16,.13],[CH-.05,.146]])q.draai([[r,y-.013],[r+.006,y],[r,y+.013]],GR,-2,{n:30});q.draai([[.144,CH-.02],[.14,CH],[0,CH+.003]],'#efdfc0',-1,{n:30});for(let i=0;i<6;i++){const a=i*TAU/6+.4;q.buis([Math.cos(a)*.152,CH-.05,Math.sin(a)*.152],[Math.cos(a)*.162,CH-.2,Math.sin(a)*.162],.006,GR,-2,.006,6);q.ei(Math.cos(a)*.162,CH-.2,Math.sin(a)*.162,.012,.02,.012,GR,-2,1,8)}})});
// drumstel: doelen voor de stokken in lokale maten van de drummer
const DOEL={snare:[.17,.52,.3],tom1:[.15,.665,.47],tom2:[-.15,.665,.47],vloer:[-.37,.5,.33],bekL:[.47,.95,.42],bekR:[-.47,.95,.42],hihat:[.45,.7,.26]};
const vat=(b,x,y,z,r,h,kan=0,kz=0)=>b.met(maal(M4.T(x,y,z),M4.X(kan),M4.Z(kz)),q=>{q.draai([[r,-h],[r,0]],'#a24d1c',0,{n:26});for(const k of[-h,-.012])q.draai([[r,k-.012],[r+.008,k],[r,k+.012]],GR,-2,{n:26});q.draai([[r,0],[0,.002]],'#eadfce',-1,{n:24});q.draai([[r,-h],[0,-h]],'#4a2412',0,{n:24});for(let i=0;i<8;i++){const a=i*TAU/8;q.buis([Math.cos(a)*(r+.006),-.02,Math.sin(a)*(r+.006)],[Math.cos(a)*(r+.006),-h+.01,Math.sin(a)*(r+.006)],.005,GR,-2,.005,6)}});
const drumstel=()=>mk(b=>{b.met(maal(M4.T(0,.27,.72),M4.X(Math.PI/2)),q=>{q.draai([[.255,-.3],[.255,0]],'#a24d1c',0,{n:36});for(const y of[-.3,0])q.draai([[.255,y-.018],[.272,y],[.255,y+.018]],'#5d2a10',0,{n:36});q.draai([[.255,.004],[0,.012]],'#c98d4e',-1,{n:36});q.draai([[.255,-.3],[0,-.3]],'#4a2412',0,{n:30})});
  // letters AA op de bassdrum
  for(const x of[-.075,.075])for(const l of[[[x-.055,.18],[x,.37]],[[x+.055,.18],[x,.37]],[[x-.03,.25],[x+.03,.25]]])b.buis([...l[0],.738],[...l[1],.738],.012,'#fff3d8',1.1,.012,6);
  vat(b,DOEL.tom1[0],DOEL.tom1[1]-.01,DOEL.tom1[2],.125,.13,-.35,.1);vat(b,DOEL.tom2[0],DOEL.tom2[1]-.01,DOEL.tom2[2],.125,.13,-.35,-.1);vat(b,...DOEL.vloer.map((v,i)=>i===1?v-.01:v),.15,.28);vat(b,DOEL.snare[0]+.03,DOEL.snare[1]-.01,DOEL.snare[2],.125,.075,-.12);
  const poot=(x,z,h)=>{b.buis([x,.05,z],[x,h,z],.011,GR,-2);for(let i=0;i<3;i++){const a=i*TAU/3+.5;b.buis([x,.17,z],[x+Math.cos(a)*.13,.01,z+Math.sin(a)*.13],.008,GR,-2)}};poot(.47,.42,.94);poot(-.47,.42,.94);poot(.45,.26,.69);poot(.2,.3,.43);for(const[x,z]of[[-.45,.42],[-.3,.43],[-.37,.2]])b.buis([x,0,z],[x,.3,z],.008,GR,-2);
  b.draai([[0,.44],[.12,.44],[.135,.42],[.13,.385],[0,.385]],'#1a1a1f',-1,{n:22});b.buis([0,.05,0],[0,.39,0],.02,GR,-2);for(let i=0;i<3;i++){const a=i*TAU/3-.5;b.buis([0,.16,0],[Math.cos(a)*.16,.01,Math.sin(a)*.16],.01,GR,-2)}b.met(maal(M4.T(.45,.68,.26)),q=>q.draai([[0,.02],[.03,.01],[.115,0]],GOUD,-2,{n:26}).draai([[0,-.005],[.115,.0]],GOUD,-2,{n:26}))});
const bekken2=()=>mk(b=>b.draai([[0,.03],[.03,.026],[.05,.01],[.12,.0],[.185,-.014]],(j,u)=>j%2?'#d9a33a':'#c48d28',-2,{n:32}));
const stok=()=>mk(b=>{b.buis([0,-.06,0],[0,.27,0],.0095,'#e0a35c',0,.0065,8);b.bol(0,.275,0,.011,'#f0c78c',0,8)}); // punt naar +y

/* ---------- opbouwen ---------- */
const S={};let mic,sx,git,bs,kb,sy,cg,ds,bk,st2;
function bouw(){mic=micro();sx=sax();git=gitaar(false);bs=gitaar(true);kb=keys(false);sy=keys(true);cg=congas();ds=drumstel();bk=bekken2();st2=stok();
 for(const id in KLEUR){const K=KLEUR[id];if(id==='aarno'){S[id]=uil();continue}
  S[id]={kop:hoofd(id,K),oog:oog(id),lach:lach(id),romp:romp(id,K),bekken:bekken(K),boven:bovenarm(K),onder:onderarm(K),vuist:[hand(K,-1,false),hand(K,1,false)],open:[hand(K,-1,true),hand(K,1,true)],dij:dij(K),scheen:scheen(K),schoen:schoen(K)};if(/^(aadje|saarah)$/.test(id))S[id].mond=zingmond()}
 return driehoeken}

/* ---------- houding ---------- */
const K0=2.47,g3=(a,b,w)=>mix3(a,b,clamp(w));
const hs=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)};
// slag van hand j (0 of 1) rond tijd t
function slag(t,j,f){const k=timeline(hits,t);let v=0,kr=0,nr=0;for(let i=Math.max(0,k-6);i<=Math.min(hits.length-1,k+3);i++){if(j>=0&&i%2!==j)continue;const dt=t-hits[i][0],x=Math.exp(-((dt/(dt<0?.075:.11))**2));if(x>v){v=x;kr=hits[i][1];nr=i}f&&f(dt,i)}return {v,kr,nr}}
/* a = bandlid, l = loop(a,t), o = {t, raw, en, druk, ch, mo, zing, regels, stem, wie, solo} -> lijst met [vorm, matrix] */
function poseer(a,l,o){const id=a.id,m=S[id],uit=[],{t,raw,mo}=o,w=l.w,vrij=1-w,en=o.en,ow=id==='aarno',zit=id==='haarald',vast=/haarald|saartje|chaang|paablo/.test(id),K=K0,schaal=M4.S(K),zet=(v,x)=>uit.push([v,mm(schaal,x)]);
 const nr=a.i,verschuif=hs(nr)*.12,r=raw-verschuif*.5,half=r/2,golf=f=>mix(f(half),f(r),o.druk); // rustige delen: halve maat
 const op=golf(x=>.5+.5*Math.cos(TAU*x)),wieg=golf(x=>Math.sin(Math.PI*x)),adem=Math.sin(t*1.7+nr);
 // sprong op de eerste twee tellen van elke acht, alleen in de refreinen
 let spr=0,druk=0;if(!vast){const q=((r%8)+8)%8,f=q%1,aan=o.ch*vrij*mo;if(q<2){const x=clamp((f-.2)/.55);spr=4*x*(1-x)*(ow?.12:.17)*aan;druk=(f<.2?Math.sin(f/.2*Math.PI/2):f>.75?Math.sin((1-f)/.25*Math.PI):Math.max(0,1-x*6))*.07*aan}}
 const LL=ow?[.14,.14]:[L1,L2],heupB=ow?.1:.095,p=mul(l.p,1/K),yaw=l.yaw;
 const cp=Math.cos(yaw),spn=Math.sin(yaw),zij=[cp,0,-spn],voor=[spn,0,cp];
 // zijstap: rechts uit, sluiten, links uit, sluiten
 const q4=((r%4)+4)%4,A=vast?0:(ow?.05:.13)*o.ch*vrij*mo,st=(x,b)=>ease(clamp((x-b)/.8)),tl=(x,b)=>{const u=clamp((x-b)/.8);return Math.sin(u*Math.PI)};
 const vx=[A*(st(q4,0)-st(q4,3)-.5),A*(st(q4,1)-st(q4,2)-.5)],vl=[Math.max(tl(q4,0),tl(q4,3)),Math.max(tl(q4,1),tl(q4,2))];
 let px=(vx[0]+vx[1])/2+wieg*(.012+.028*en)*vrij*mo*(vast?.7:1),pz=0;
 const c=l.c||0,loopS=Math.sin(TAU*c),loopC=Math.cos(TAU*c),ren=l.ren||0;
 px+=w*(ow?.045:.018)*Math.cos(TAU*(c-.3));
 // voeten: [+x, -x]; tijdens lopen staan ze vast op de vloer tot de volgende stap
 const voeten=[1,-1].map((s,i)=>{const f=l.voet[i];let x=f.x/K,z=f.z/K,y=f.y/K,lift=f.lift,pitch=f.pitch;if(!f.loopt||w<1){x+=zij[0]*vx[i]*vrij;z+=zij[2]*vx[i]*vrij;lift+=vl[i]*A*.45}
  let bz=pitch>0?.1:-.06;const C=Math.cos(pitch),Sn=Math.sin(pitch),dz=bz+ENKEL*Sn-bz*C;return {a:[x+Math.sin(f.yaw)*dz,y+lift+spr*1.05+ENKEL*C+bz*Sn,z+Math.cos(f.yaw)*dz],yaw:f.yaw,pitch:pitch+spr*2.2,s}});
 if(zit){const tik=slag(t,-1);voeten[0].a=add(p,[.2,ENKEL+.02,.32]);voeten[1].a=add(p,[-.13,ENKEL+.025*(1-tik.v)*mo,.3]);voeten[1].pitch=-.16*(1-tik.v)*mo;voeten.forEach(v=>v.yaw=v.s*.25)}
 const hoogte=zit?.5:ENKEL+LL[0]+LL[1]-(ow?.0:.012);
 let py=p[1]+hoogte-(vast?.012:.02)-(op*(.012+.035*en)*(zit?.25:1)*vrij+druk)*mo-w*(ow?.01:.028)+w*(ren?.03*Math.cos(2*TAU*(c-.46)):.011*Math.cos(2*TAU*(c-.3)))+spr;
 const bek=[p[0]+zij[0]*px+voor[0]*pz,0,p[2]+zij[2]*px+voor[2]*pz];
 if(!zit)for(const v of voeten){const hx=bek[0]+zij[0]*v.s*heupB,hz=bek[2]+zij[2]*v.s*heupB,d=Math.hypot(hx-v.a[0],hz-v.a[2]),R=LL[0]+LL[1]-.006;py=Math.min(py,v.a[1]+Math.sqrt(Math.max(.01,R*R-d*d))+.03)}
 bek[1]=py;
 const heupR=w*(ow?.1:.05)*Math.cos(TAU*(c-.3)),Mb=maal(M4.T(...bek),M4.Y(yaw+w*.13*loopC*(l.zij?0:1)+golf(x=>Math.sin(Math.PI*x))*.06*en*vrij*mo),M4.Z(-heupR*.6-wieg*.05*en*vrij*mo));
 // romp: tegen de heupen in, met de muziek mee
 const speelt=o.solo&&(id===o.solo),git_=/aadrie|kaarel/.test(id);let buk=.02*adem+(op*.05*en+.0)*vrij*mo+w*(ren?.16:.05),kant=wieg*.055*(.4+en)*vrij*mo,draai=-w*.2*loopC*(l.zij?0:1)+golf(x=>Math.sin(Math.PI*x+.6))*-.09*en*vrij*mo;
 if(git_)buk-=.05+(speelt?.16:0)*vrij;if(id==='aali')buk+=(-.07+.1*golf(x=>Math.sin(Math.PI*x))*en*(speelt?1.6:1))*vrij*mo;if(zit)buk+=.06;if(/saartje|chaang|paablo/.test(id))buk+=.06;
 if(o.zing>0){buk+=(-.05*Math.sin(t*1.1+nr))*o.zing*vrij*mo;draai+=.1*Math.sin(t*.8+nr*2)*o.zing*vrij*mo}
 const taille=ow?.1:.1,Mr=maal(Mb,M4.T(0,taille,0),M4.Z(heupR*.6-kant),M4.Y(draai),M4.X(buk));
 // hoofd: kijkt vooruit bij het draaien, knikt mee, houdt het publiek in beeld
 const nek=ow?[0,.4,0]:[0,.335,0];let hy=clamp(l.kijk*.8,-.75,.75)-draai*.7+.16*Math.sin(t*.55+nr*2.1)*vrij+(o.partner||0)*vrij,hx=-buk*.7+(golf(x=>Math.cos(TAU*x-.5))*.085*en+.02*adem)*mo,hz=(kant*.6+.05*Math.sin(t*.83+nr))*mo;
 if(id==='aali'){hy=-draai*.2;hx=.03;hz=0}if(zit){hy+=.12*Math.sin(r*Math.PI/2)*mo}if(o.zing>0)hx-=.06*o.stem*o.zing*mo;if(ow)hx+=.05;
 const Mk=maal(Mr,M4.T(...nek),M4.Y(hy),M4.X(hx),M4.Z(hz)),kn=((t*.27+hs(nr+9))%1)*3.7,knip=kn<.13?Math.abs(kn-.065)/.065:1;
 if(ow){zet(m.romp,Mr);zet(m.hoofd,Mk);const roep=clamp(o.publiek*.9*Math.abs(Math.sin(t*8)));zet(m.snavel,Mk);zet(m.onder,maal(Mk,M4.T(0,.115,.225),M4.X(.15+.5*roep)))}
 else{zet(m.romp,Mr);zet(m.bekken,Mb);zet(m.kop,Mk);zet(m.oog,maal(Mk,M4.T(0,.262,0),M4.S(1,Math.max(.12,knip),1)));if(m.mond&&o.stem>.03)zet(m.mond,maal(Mk,M4.T(...MOND),M4.S(.72+.28*o.stem,.3+.95*o.stem,1)));else if(id!=='paablo'||1)zet(m.lach,Mk)}
 // benen
 for(const v of voeten){const H=punt(Mb,[v.s*heupB,-.03+(ow?.03:0),0]),kv=[Math.sin(v.yaw+v.s*(zit?.35:.16)),0,Math.cos(v.yaw+v.s*(zit?.35:.16))],[kn2,en2]=buig(H,v.a,LL[0],LL[1],kv);zet(m.dij,stand(H,sub(kn2,H),kv));zet(m.scheen,stand(kn2,sub(en2,kn2),kv));zet(m.schoen,maal(M4.T(...en2),M4.Y(v.yaw),M4.X(v.pitch)))}
 // armen: doel voor de pols in rompmaten
 const sch=ow?[.24,.27,.02]:[m.mond||id==='saartje'?.195:.215,.268,0],A1=.205,A2=.205;
 const arm=(s,T,v={})=>{const Sx=[s*sch[0],sch[1],sch[2]],[E,Q]=buig(Sx,T,A1,A2,v.pool||[s*.7,-.8,-.55]),d1=sub(E,Sx),d2=sub(Q,E),pl=v.pool||[s*.7,-.8,-.55];zet(m.boven,mm(Mr,stand(Sx,d1,cross(d1,cross([0,0,1],d1)).every(x=>Math.abs(x)<1e-3)?[0,0,1]:[s*.3,.2,1])));zet(m.onder||m.onderarm,mm(Mr,stand(E,d2,[0,.3,1])));if(ow&&0)pl;
  const dir=v.dir||d2,palm=v.palm||[-s*.6,0,-.4],H=stand(Q,dir,palm);zet(ow?(v.open?m.hand[s>0?1:0]:m.vuist):(v.open?m.open:m.vuist)[s>0?1:0],mm(Mr,H));return {Q,H}};
 // vrije arm: losjes langs het lichaam, zwaait tegengesteld aan het been
 const slinger=s=>{const z=w*(ren?.2:.15)*(s>0?-1:1)*loopC;return [s*(sch[0]+.07+.02*op*en),-.115+.05*Math.abs(z)+w*(ren?.13:.02)+.02*op*en*mo,.06+z+w*(ren?.09:.02)]};
 if(id==='aadje'||id==='saarah'){
  // microfoonarm (+x) en gebarenarm (-x)
  const mond=terug(Mr,punt(Mk,[0,.15,.27])),naar=norm([-.35,.62,-.62]),vast_=add(mond,mul(naar,-.135)),laag=add([.15,.13,.235],[0,.02*op*en,w*.03*loopC]),T=g3(laag,vast_,o.zing);const d=norm(mix3(norm([-.2,.8,.45]),naar,clamp(o.zing)));
  const Pm=add(T,mul(norm([-.4,.1,.25]),.05)),h=arm(1,add(T,mul(norm([.3,-.35,-.2]),.03)),{dir:norm([-.55,.35,.45]),palm:mix3([-.3,0,-1],[-.4,-.2,-1],o.zing),pool:[.75,-.75,-.2]});const g=punt(h.H,[0,-.06,.028]);zet(mic,mm(Mr,stand(g,mul(d,-1),[1,0,.2])));
  const gebaar=[()=>[-.47,.2+.05*Math.sin(t*1.9),.2],()=>[-.3,.58+.04*Math.sin(t*2.3),.12],()=>[-.34+.14*Math.sin(t*1.4),.26,.32],()=>[-.05,.17,.225],()=>[-.52,.36+.05*Math.sin(t*1.6),.08]],richting=[[-.8,.15,.55],[-.12,1,.15],[-.25,.25,1],[.85,.2,.15],[-.85,.5,.1]],pal=[[.1,1,.3],[.2,0,1],[.2,1,0],[0,0,-1],[.2,.2,1]];
  let G=slinger(-1),D=[-.08,-1,.12],Pl=[.8,0,.2],ow2=0;for(const[k,g_]of o.regels){const i=(k*2+nr)%5;G=g3(G,gebaar[i](),g_*vrij+g_*w*.35);D=mix3(D,richting[i],g_*vrij);Pl=mix3(Pl,pal[i],g_*vrij);ow2=Math.max(ow2,g_)}
  const pomp=Math.max(o.publiek,o.ch*(((r%16)+16)%16>=12?1:0)*(1-o.zing))*vrij;G=g3(G,[-.27,.5+.13*(1-op)*mo,.1],pomp);D=mix3(D,[-.05,1,.1],pomp);
  arm(-1,G,{dir:norm(D),palm:Pl,open:true,pool:[-.6,-.7,-.5]});
 }else if(git_){const bas=id==='kaarel',hoek=.42+.1*Math.sin(r*Math.PI/4)*en*mo+(speelt?.28:0),Mg=maal(M4.T(-.075,.045+(speelt?.03:0),.205),M4.Y(-.16),M4.Z(hoek),M4.X(-.12),M4.S(GS)),h=slag(t,-1),sl=mix(Math.cos(TAU*r),1-2*h.v,.5)*clamp(.35+en)*mo;zet(bas?bs:git,mm(Mr,Mg));
  const aanslag=punt(Mg,[-.03,.045+sl*(bas?.018:.05),.075]),kv=richt(Mg,[.9,-.35,0]);arm(-1,sub(aanslag,mul(norm(kv),.055)),{dir:kv,palm:richt(Mg,[0,0,-1]),pool:[-1,-.1,-.5]});
  const maat=Math.floor(raw/2),u=ease(clamp((raw/2-maat)*5)),plek=n=>[.5,.42,.36,.46,.3,.4][Math.floor(hs(n+nr)*6)]-(speelt?.08:0),x=mix(plek(maat-1),plek(maat),u)+.006*Math.sin(t*22)*mo,hals=punt(Mg,[x,-.02,.03]),op2=richt(Mg,[0,1,.25]);arm(1,sub(hals,mul(norm(op2),.05)),{dir:op2,palm:richt(Mg,[0,0,1]),pool:[.5,-1,-.1]});
 }else if(id==='aali'){const ms=terug(Mr,punt(Mk,[0,.15,.235])),Mx=maal(M4.T(...ms),M4.Z(-.1),M4.X(.2));zet(sx,mm(Mr,Mx));const v=slag(t,-1).v*mo,b1=punt(Mx,[.045,-.14,.13]),b2=punt(Mx,[.05,-.33,.115]);arm(1,add(b1,[.05,-.012+.008*v,-.045]),{dir:[-.8,.25,.6],palm:[-.6,0,-.8],pool:[.9,-.6,-.1]});arm(-1,add(b2,[-.06,-.012-.008*v,-.03]),{dir:[.85,.15,.45],palm:[.5,0,-.8],pool:[-.9,-.6,-.2]});
 }else if(id==='saartje'||id==='chaang'){const q=Math.floor(raw),u=ease(clamp((raw-q)*3));for(const[j,s]of[[0,1],[1,-1]]){const h=slag(t,j),X=n=>s*(.1+.2*hs(n*2+j+nr)),x=mix(X(q-1),X(q),u),W=[x,KEY[0]+.05+.05*(1-h.v)*clamp(en+.2)*mo,KEY[1]-.17],T=terug(Mr,add(p,W)),D=richtIn(Mr,[-s*.12,-.35-.25*h.v,1]);arm(s,T,{dir:D,palm:richtIn(Mr,[0,-1,-.3]),open:true,pool:[s,-.55,-.5]})}
 }else if(id==='paablo'){for(const[j,s]of[[0,1],[1,-1]]){const h=slag(t,j),g=CONGA[s>0?1:0],W=[g[0]+s*.0,CH+.045+.2*(1-h.v)*clamp(.3+en)*mo,g[1]-.1],T=terug(Mr,add(p,W));arm(s,T,{dir:richtIn(Mr,[0,-.12-.3*(1-h.v)*0+.35*(1-h.v),1]),palm:richtIn(Mr,[0,-1,-.1]),open:true,pool:[s,-.45,-.5]})}
 }else if(zit){for(const[j,s]of[[0,1],[1,-1]]){const wb={v:0};const h=slag(t,j,(dt,i)=>{if(dt>=0&&hits[i][1]>68&&hits[i][2]&&i%5<2)wb.v+=Math.sin(dt*30)*Math.exp(-dt*4)*.22});const bek_=hits[h.nr]&&hits[h.nr][2]&&h.kr>68&&h.nr%5<2,ks=s>0?['snare','tom1','snare','hihat']:['vloer','tom2','snare','tom2'],D=DOEL[bek_?(s>0?'bekL':'bekR'):ks[Math.floor(hs(h.nr)*4)]],v=h.v*mo;
   const rh=[s*.3,1.02+.05*Math.sin(t*2+s),.17],rt=[s*.12,1.27,.2],hh=add(add(D,mul(norm(sub([s*.24,.86,.02],D)),.27)),[0,.05,0]),H=mix3(rh,hh,v),tip=mix3(rt,add(D,[0,.012,0]),v),T=terug(Mr,add(p,H)),dst=norm(richtIn(Mr,sub(tip,H)));const dr=norm(add(mul(dst,.35),richtIn(Mr,[-s*.35,.25,.75])));const g=arm(s,T,{dir:dr,palm:[-s*.3,-1,-.1],pool:[s,-.75,-.2]});const gp=punt(g.H,[0,-.06,.028]);zet(st2,mm(Mr,stand(gp,mul(norm(sub(terug(Mr,add(p,tip)),gp)),-1),[0,0,1])));
   zet(bk,maal(M4.T(p[0]+(s>0?DOEL.bekL:DOEL.bekR)[0],p[1]+.945,p[2]+.42),M4.X(-.18+wb.v*mo),M4.Z(s*(.16+wb.v*.6*mo))))}
 }else if(ow){ // dirigent: slagfiguur in vier
  const B=[[0,-.1],[.12,.02],[-.17,.03],[-.02,.27]],q=((r%4)+4)%4,i=Math.floor(q),u=ease(q-i),P0=B[i],P1=B[(i+1)%4],boogje=Math.sin(u*Math.PI)*.07,bx=mix(P0[0],P1[0],u),by=mix(P0[1],P1[1],u)+boogje,k=(.55+.6*en)*mo;
  const T=g3([-.3+bx*k,.3+by*k,.3],[-.36,.14-.1*loopC*.5,.2],w*.75),D=norm([bx*1.2+.1,.55+by*1.6,.8]);const h=arm(-1,T,{dir:norm([.1,.5,.8]),palm:[.6,-.5,-.2],pool:[-1,-.6,-.3]});zet(m.stok,mm(Mr,stand(punt(h.H,[0,-.05,.03]),mul(D,-1),[1,0,0])));
  const T2=g3([.35-bx*k*.7,.3+(by*.5+.12*Math.sin(r*Math.PI/4))*k,.26],[.38,.12+.1*loopC*.5,.16],w*.75);arm(1,T2,{dir:norm([.5,.75,.4]),palm:[-.5,.3,1],open:true,pool:[1,-.6,-.3]})}
 // instrument op de vaste plek
 const vp_=id==='saartje'?kb:id==='chaang'?sy:id==='paablo'?cg:zit?ds:null;if(vp_)zet(vp_,M4.T(...p));
 return uit}
const richtIn=(m,d)=>[m[0]*d[0]+m[1]*d[1]+m[2]*d[2],m[4]*d[0]+m[5]*d[1]+m[6]*d[2],m[8]*d[0]+m[9]*d[1]+m[10]*d[2]];
return {bouw,poseer,KLEUR,K:K0}})();

/* ---------- lopen: routes over podium, catwalk en B-podium ---------- */
const vloerH=(x,z)=>{if(z>-44.5)return x>-6.6&&x<-3.4&&z<-43.3?(z<-43.9?2.8:2.4):2;return Math.abs(x)<3.2?4.2:Math.abs(x)<13?3.2:2};
const LOOP=(()=>{const TAU=Math.PI*2,ST=.32,OPTREK=.7;
 // hoekpunten van a naar b, zonder van het podium te stappen
 function punten(a,b,baan){const zone=z=>z<=-37?0:z<=-14?1:2,za=zone(a[2]),zb=zone(b[2]),l=[[a[0],a[2]]];const trap=p=>p[1]>2.1,w=[];
  if(trap(a))w.push([a[0],-42.4]);if(za!==zb&&Math.min(za,zb)===0){const m=[baan,-38.3],f=[baan,-12.7];if(za===0){w.push(m);w.push(zb===2?f:[baan,b[2]-3])}else{w.push(za===2?f:[baan,a[2]-3]);w.push(m)}}if(trap(b))w.push([b[0],-42.4]);l.push(...w,[b[0],b[2]]);
  // hoeken afronden
  const u=[l[0]];for(let i=1;i<l.length-1;i++){const [p,q,r]=[l[i-1],l[i],l[i+1]],d1=Math.hypot(q[0]-p[0],q[1]-p[1]),d2=Math.hypot(r[0]-q[0],r[1]-q[1]);if(d1<.05||d2<.05)continue;const k1=Math.min(1.5,d1*.45)/d1,k2=Math.min(1.5,d2*.45)/d2,A=[mix(q[0],p[0],k1),mix(q[1],p[1],k1)],B=[mix(q[0],r[0],k2),mix(q[1],r[1],k2)];for(let j=0;j<=8;j++){const t=j/8;u.push([0,1].map(n=>(1-t)**2*A[n]+2*t*(1-t)*q[n]+t*t*B[n]))}}u.push(l[l.length-1]);return u}
 function etappe(a,van,naar,t0,ruimte,hoek){const pt=punten(van,naar,a.home[0]<0&&a.id!=='aali'?-1.2:a.id==='aarno'?0:1.2),cum=[0];for(let i=1;i<pt.length;i++)cum.push(cum[i-1]+Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]));const D=cum[cum.length-1],ow=a.id==='aarno',zij=D<4.2;
  const v0=clamp(D/Math.max(1,ruimte*.62),3,5),v=zij?1.7:v0,dur=Math.max(1.4,D/v+OPTREK),vv=D/(dur-OPTREK),ren=!zij&&v>3.9?1:0,wens=(zij?1:ren?3.3:2.55)*(ow&&!zij?.55:1),X=Math.max(1,Math.round((D/wens+.12)*2))/2-.12,d=ren?.42:.6;
  const hk=[];let h=hoek;for(let i=1;i<pt.length;i++){let k=zij?hoek:Math.atan2(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]);while(k-h>Math.PI)k-=TAU;while(k-h<-Math.PI)k+=TAU;hk.push(k);h=k}
  return {t0,t1:t0+dur,D,X,maat:D/X,d,vv,zij,ren,pt,cum,hk,van,naar,h0:hoek,h1:Math.round(h/TAU)*TAU}}
 const afstand=(e,t)=>{const T=e.t1-e.t0,x=clamp(t-e.t0,0,T),k=e.vv/OPTREK;return x<OPTREK?k*x*x/2:x>T-OPTREK?e.D-k*(T-x)**2/2:e.vv*(x-OPTREK/2)};
 const tijd=(e,s)=>{const k=e.vv/OPTREK,r=e.vv*OPTREK/2;return s<r?e.t0+Math.sqrt(2*Math.max(0,s)/k):s>e.D-r?e.t1-Math.sqrt(2*Math.max(0,e.D-s)/k):e.t0+s/e.vv+OPTREK/2};
 const seg=(e,s)=>{let i=1;while(i<e.cum.length-1&&e.cum[i]<s)i++;return i};
 const plek=(e,s)=>{s=clamp(s,0,e.D);const i=seg(e,s),u=(s-e.cum[i-1])/Math.max(1e-6,e.cum[i]-e.cum[i-1]);return [mix(e.pt[i-1][0],e.pt[i][0],u),mix(e.pt[i-1][1],e.pt[i][1],u)]};
 function plan(){for(const a of cast){a.route=[];let hier=a.home,vrij=0,hoek=0;SONG.forEach((s,i)=>{const doel=(ROUTE[s.id]||{})[a.id]||a.home;if(Math.hypot(doel[0]-hier[0],doel[2]-hier[2])<.05)return;let eind=s.t1;for(let j=i+1;j<SONG.length&&((ROUTE[SONG[j].id]||{})[a.id]||a.home)===doel;j++)eind=SONG[j].t1;const t0=Math.max(s.t0+hsh(a.i+i*7)*.5+(a.id==='aali'&&s.id==='vers3'?1.6:0),vrij),e=etappe(a,hier,doel,t0,s.id==='brug'?99:Math.min(13,eind-t0),hoek);a.route.push(e);hier=doel;vrij=e.t1+1.15;hoek=e.h1})}}
 const hsh=n=>{const x=Math.sin(n*91.7+1.3)*4375.5453;return x-Math.floor(x)};
 const kaal=(a,t)=>{let h=0;for(const e of a.route){if(t<e.t0)return h;if(t<=e.t1){return e.hk[seg(e,afstand(e,t))-1]}h=e.h1}return h};
 // kijkrichting: gemiddelde rond dit moment, zodat iedereen vloeiend draait
 const draai=(a,t)=>{let s=0,n=0;for(let i=-6;i<=6;i++){const w=1-(i/7)**2;s+=w*kaal(a,t+i*.085);n+=w}return s/n};
 const RUST={aadje:[.135,.03,-.03],saarah:[.12,.035,-.03],aadrie:[.17,.06,-.05],kaarel:[.17,.06,-.05],aali:[.15,.05,-.04],aarno:[.11,0,0]};
 const voetplek=(x,z,yaw,s,b,dz)=>[x+(Math.cos(yaw)*s*b+Math.sin(yaw)*dz)*FIG.K,z+(-Math.sin(yaw)*s*b+Math.cos(yaw)*dz)*FIG.K];
 return function(a,t){if(LOOP.plan){LOOP.plan=false;plan()}
  let e=null,hier=a.home,w=0;for(const x of a.route){if(t>=x.t0-.35&&t<=x.t1+.35){w=Math.max(w,t<x.t0?1-(x.t0-t)/.35:t>x.t1?1-(t-x.t1)/.35:1)}if(t>=x.t0&&t<=x.t1)e=x;if(t>x.t1)hier=x.naar}
  w=ease(w);const yaw=draai(a,t),R=RUST[a.id]||[.13,.02,-.02],kijk=draai(a,t+.3)-yaw;
  if(!e){const y=hier[1],rust=kaal(a,t); // omdraaien gaat met twee pasjes: eerst de ene voet, dan de andere
   return {p:[...hier],yaw,w,kijk,voet:[1,-1].map((s,i)=>{let van=rust,naar=rust,u=0;for(const x of a.route){const na=t>x.t1&&t<x.t1+.56,voor=t<x.t0&&t>x.t0-.56;if(!na&&!voor)continue;van=na?draai(a,x.t1):x.h0;naar=na?x.h1:draai(a,x.t0);const eerst=(naar>van)===(s>0),b=(na?x.t1+.01:x.t0-.54)+(eerst?0:.27);u=clamp((t-b)/.26);break}
    const fy=mix(van,naar,ease(u)),[vx,vz]=voetplek(hier[0],hier[2],fy,s,R[0],R[i+1]);return {x:vx,z:vz,y,yaw:fy+s*.22,lift:Math.sin(u*Math.PI)*Math.min(1,Math.abs(naar-van)*2)*.05,pitch:0}})}}
  const s=afstand(e,t),x=s/e.maat,[X,Z]=plek(e,s);let h=0;for(let i=-3;i<=3;i++){const q=plek(e,s+i*.35);h+=vloerH(q[0],q[1])/7}if(s<1.2)h=mix(e.van[1],h,ease(s/1.2));if(e.D-s<1.2)h=mix(e.naar[1],h,ease((e.D-s)/1.2));
  const env=clamp(x/.15)*clamp((e.X-x)/.15),smal=a.id==='aarno'?.085:.07;
  const voet=[1,-1].map((sd,i)=>{const c=x+ST+i*.5,k=Math.floor(c),f=c-k,af=i*.5+ST,anker=n=>{const xa=clamp(n-af+e.d/2,0,e.X),sa=xa*e.maat,q=plek(e,sa),rust=xa<=0||xa>=e.X,yw=draai(a,xa<=0?e.t0:xa>=e.X?e.t1:tijd(e,sa)),b=rust||e.zij?R[0]:smal,p=voetplek(q[0],q[1],yw,sd,b,rust?R[i+1]:0);return {x:p[0],z:p[1],yaw:yw+sd*(rust?.22:.06),y:rust?(xa<=0?e.van[1]:e.naar[1]):vloerH(p[0],p[1])}},A=anker(k);
   if(f<e.d){const v=f/e.d;return {...A,lift:0,loopt:1,pitch:e.zij?0:env*(v<.18?-.32*(1-v/.18):v>.55?.7*((v-.55)/.45)**1.6:0)}}
   const B=anker(k+1),lo=Math.max(0,k-af+e.d),hi=Math.min(e.X,k-af+1),u=clamp((x-lo)/Math.max(1e-6,hi-lo)),g=mix(u,ease(u),.6);
   return {x:mix(A.x,B.x,g),z:mix(A.z,B.z,g),y:mix(A.y,B.y,ease(clamp(u*1.6))),yaw:mix(A.yaw,B.yaw,g),loopt:1,lift:Math.sin(u*Math.PI)*(e.zij?.045:e.ren?.13:.075),pitch:e.zij?0:env*mix(.7,-.32,ease(clamp(u*1.15)))}});
  return {p:[X,h,Z],yaw,w,kijk,c:x+ST,ren:e.ren,zij:e.zij,voet}}})();
LOOP.plan=true;
