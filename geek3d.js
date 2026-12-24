/* Boardgamegeek als 3D-Comicfigur, Version 15 (three.js r128)
   Ein nahtloser, weich verformbarer Koerper nach der 2D-Vorlage (Skelett + Haut), Mimik mit Lidern und
   Lippenbewegung, alle Bewegungen laufen ueber Federn (Ausholen, Ueberschwingen, Nachwippen).
   Vorgaenger: sicherung/geek3d-v13.js */
(function(){
"use strict";
const INK=0x16324f, SKY=0x3ec1f3, RED=0xff5a5a, YEL=0xffd23f, WHITE=0xffffff, MOUTH=0x7a1530, TONGUE=0xff7a90;
const LINE=.036;
const TORSO="M100 8C124 8 134 26 134 42C134 56 126 64 122 68C134 71 142 80 145 94C147 106 147 116 148 128L168 200C172 210 164 212 156 212L118 212C112 212 108 208 106 200L100 184L94 200C92 208 88 212 82 212L44 212C36 212 28 210 32 200L52 128C53 116 53 106 55 94C58 80 66 71 78 68C74 64 66 56 66 42C66 26 76 8 100 8Z";
const MEEPLE="M100 18C122 18 132 34 132 50C132 64 124 72 120 76C144 80 184 90 184 110C184 122 168 122 152 118C144 116 140 122 144 134L164 206C168 216 160 218 152 218L116 218C110 218 106 214 104 206C103 200 97 200 96 206C94 214 90 218 84 218L48 218C40 218 32 216 36 206L56 134C60 122 56 116 48 118C32 122 16 122 16 110C16 90 56 80 80 76C76 72 68 64 68 50C68 34 78 18 100 18";

const X=x=>(x-130)/100, Y=y=>(286-y)/100;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);}, mix=(a,b,k)=>a+(b-a)*k;
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

function pathShape(d,fx,fy){
  const s=new THREE.Shape(),tk=d.match(/[MCLZ]|-?[\d.]+/g);let i=0,c;
  const p=()=>[fx(+tk[i++]),fy(+tk[i++])];
  while(i<tk.length){if(/[MCLZ]/.test(tk[i])){c=tk[i++];if(c==="Z")continue;}
    if(c==="M")s.moveTo(...p());else if(c==="L")s.lineTo(...p());
    else if(c==="C"){const a=p(),b=p(),e=p();s.bezierCurveTo(...a,...b,...e);}}
  return s;
}

/* ================= Material: weiches Toon-Vinyl ================= */
let GRAD=null;
function toon(color,o){
  if(!GRAD){const n=128,d=new Uint8Array(n*4);for(let i=0;i<n;i++){const x=i/(n-1);const v=.50+.36*sst(.44,.60,x)+.14*sst(.6,1,x);d[i*4]=d[i*4+1]=d[i*4+2]=v*255;d[i*4+3]=255;}
    GRAD=new THREE.DataTexture(d,n,1,THREE.RGBAFormat);GRAD.minFilter=GRAD.magFilter=THREE.LinearFilter;GRAD.needsUpdate=true;}
  const m=new THREE.MeshToonMaterial(Object.assign({color,gradientMap:GRAD},o||{}));
  // Glanzpunkt und Lichtkante, damit die Figur wie eine lackierte Spielfigur wirkt
  m.onBeforeCompile=s=>{const mk=!!(o&&o.skinning);if(mk){s.vertexShader='attribute float gl;varying float vGl;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGl=gl;');s.fragmentShader='varying float vGl;\n'+s.fragmentShader;}s.fragmentShader=s.fragmentShader.replace("#include <dithering_fragment>",`#include <dithering_fragment>
    {vec3 gN=normalize(vNormal),gV=normalize(vViewPosition);float gF=1.-max(dot(gN,gV),0.);
    float gS=pow(max(dot(gN,normalize(normalize(vec3(-.5,.75,.75))+gV)),0.),60.);
    gl_FragColor.rgb+=vec3(1.)*smoothstep(.35,.75,gS)*.30${mk?'*smoothstep(.55,1.,vGl)':''};
    float gR=smoothstep(.45,.85,gF)*smoothstep(-.1,.7,dot(gN,normalize(vec3(.8,.35,.1))));
    gl_FragColor.rgb+=vec3(.55,.8,1.)*gR*.28;}`);};
  return m;
}
const INKM=o=>new THREE.MeshBasicMaterial(Object.assign({color:INK,side:THREE.BackSide},o||{}));
const flat=(c,lvl)=>new THREE.MeshBasicMaterial({color:c,polygonOffset:true,polygonOffsetFactor:-1-lvl,polygonOffsetUnits:-4-4*lvl});
// Kontur: gleiche Form, entlang der Normalen nach aussen geschoben (ueberall gleich stark)
function hull(geo,w){const g=geo.clone(),p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i++)p[i]+=n[i]*w;return g;}
function solid(geo,color,w){const g=new THREE.Group(),m=new THREE.Mesh(geo,toon(color));m.castShadow=m.receiveShadow=true;g.add(m,new THREE.Mesh(hull(geo,w==null?LINE:w),INKM()));return g;}
const sph=(r,s)=>new THREE.SphereGeometry(r,s||40,Math.round((s||40)*.75));
const lathe=(pts,seg)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg||56);g.computeVertexNormals();return g;};

/* ================= Koerper: eine Haut aus einem Guss ================= */
const SH=[.35,1.235,0], EL=[.615,1.13,0], HA=[.875,1.03,0];     // Schulter, Ellbogen, Hand (rechts, links gespiegelt)
// macht aus einer 2D-Silhouette einen weich gepolsterten Koerper ohne Naehte
function inflate(pts,h,box,R0,HD,arms){
  const n=pts.length,[x0,y0,z0]=box,nx=Math.ceil(box[3]/h)+1,ny=Math.ceil(box[4]/h)+1,nz=Math.ceil(-2*z0/h)+1;
  // 2D-Abstand zur Silhouette
  const S=new Float32Array(nx*ny);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const px=x0+i*h,py=y0+j*h;let d=1e9,ins=false;
    for(let a=0,b=n-1;a<n;b=a++){const A=pts[a],B=pts[b],ex=B.x-A.x,ey=B.y-A.y,wx=px-A.x,wy=py-A.y,L=ex*ex+ey*ey,t=L?clamp((wx*ex+wy*ey)/L,0,1):0,qx=wx-ex*t,qy=wy-ey*t;d=Math.min(d,qx*qx+qy*qy);
      if((A.y>py)!==(B.y>py)&&px<(B.x-A.x)*(py-A.y)/(B.y-A.y)+A.x)ins=!ins;}
    S[j*nx+i]=(ins?-1:1)*Math.sqrt(d);}
  // glaetten: keine Mittelgrate auf dem Bauch
  for(let r=0;r<3;r++){const T=S.slice();for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const k=j*nx+i,s=(T[k]*4+(T[k-1]+T[k+1]+T[k-nx]+T[k+nx])*2+T[k-nx-1]+T[k-nx+1]+T[k+nx-1]+T[k+nx+1])/16;S[k]=T[k]<-2*h?s:mix(T[k],s,.5);}}
  const seg=(x,y,z,A,B,ra,rb)=>{const dx=B[0]-A[0],dy=B[1]-A[1],wx=x-A[0],wy=y-A[1],t=clamp((wx*dx+wy*dy)/(dx*dx+dy*dy),0,1);return Math.hypot(wx-dx*t,wy-dy*t,z)-mix(ra,rb,t);};
  const smin=(a,b,k)=>{const q=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-q*q*q*k/6;};
  const F=new Float32Array(nx*ny*nz);
  for(let k=0;k<nz;k++){const z=z0+k*h;for(let j=0;j<ny;j++){const y=y0+j*h;for(let i=0;i<nx;i++){const x=x0+i*h,ax=Math.abs(x),s=S[j*nx+i];
    const u=s+R0,w=Math.abs(z)-(HD-R0);let d=Math.min(Math.max(u,w),0)+Math.hypot(Math.max(u,0),Math.max(w,0))-R0;
    if(arms)d=smin(d,Math.min(seg(ax,y,z,SH,EL,.165,.155),seg(ax,y,z,EL,HA,.155,.172)),.17);
    F[(k*ny+j)*nx+i]=d;}}}
  // Oberflaechennetz (Surface Nets)
  const id=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[],at=(i,j,k)=>(k*ny+j)*nx+i;
  const E=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const v=[];let m=0;for(let c=0;c<8;c++){const f=F[at(i+(c&1),j+(c>>1&1),k+(c>>2&1))];v.push(f);if(f<0)m|=1<<c;}
    if(m===0||m===255)continue;let sx=0,sy=0,sz=0,q=0;
    for(const[a,b]of E){if((v[a]<0)===(v[b]<0))continue;const t=v[a]/(v[a]-v[b]);sx+=mix(a&1,b&1,t);sy+=mix(a>>1&1,b>>1&1,t);sz+=mix(a>>2&1,b>>2&1,t);q++;}
    id[at(i,j,k)]=P.length/3;P.push(x0+(i+sx/q)*h,y0+(j+sy/q)*h,z0+(k+sz/q)*h);}
  const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c);};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const f=F[at(i,j,k)]<0;
    if(f!==(F[at(i+1,j,k)]<0))quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],f);
    if(f!==(F[at(i,j+1,k)]<0))quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],f);
    if(f!==(F[at(i,j,k+1)]<0))quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],f);}
  // Netz glaetten, damit Glanzlichter sauber laufen
  const N=P.length/3,nb=Array.from({length:N},()=>new Set());for(let k=0;k<I.length;k+=3){const a=I[k],b=I[k+1],c=I[k+2];nb[a].add(b).add(c);nb[b].add(a).add(c);nb[c].add(a).add(b);}
  for(const f of[.55,-.57,.55,-.57,.55,-.57]){const Q=P.slice();nb.forEach((q,v)=>{if(!q.size)return;let a=0,b=0,c=0;q.forEach(w=>{a+=Q[w*3];b+=Q[w*3+1];c+=Q[w*3+2];});const m=q.size;P[v*3]+=(a/m-Q[v*3])*f;P[v*3+1]+=(b/m-Q[v*3+1])*f;P[v*3+2]+=(c/m-Q[v*3+2])*f;});}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  return g;
}
function buildBody(){
  const g=inflate(pathShape(TORSO,x=>X(x+30),y=>Y(y+74)).getPoints(16),.027,[-1.18,-.12,-.42,2.36,1.95],.25,.30,true),P=g.attributes.position.array;
  // Gewichte: 0 Becken 1 Brust 2/3 Arm L 4/5 Arm R 6 Bein L 7 Bein R
  const si=[],sw=[],gl=[],AL=Math.hypot(HA[0]-SH[0],HA[1]-SH[1]),dx=(HA[0]-SH[0])/AL,dy=(HA[1]-SH[1])/AL,eU=Math.hypot(EL[0]-SH[0],EL[1]-SH[1]);
  for(let v=0;v<P.length;v+=3){const x=P[v],y=P[v+1],z=P[v+2],ax=Math.abs(x),r=x>0;
    const u=(ax-SH[0])*dx+(y-SH[1])*dy,dist=Math.hypot((ax-SH[0])-dx*u,(y-SH[1])-dy*u,z);
    const un=(y-SH[1])*dx-(ax-SH[0])*dy,wa=sst(-.02,.25,u)*sst(.36,.22,dist)*(un<0?sst(-.30,-.13,un):1),wf=wa*sst(eU-.1,eU+.1,u);
    const leg=sst(.62,.12,y),ls=sst(-.05,.05,x),ch=sst(.42,1.02,y),b=1-wa;
    const L=[[0,b*(1-leg)*(1-ch)],[1,b*(1-leg)*ch],[r?4:2,wa-wf],[r?5:3,wf],[6,b*leg*(1-ls)],[7,b*leg*ls]].sort((p,q)=>q[1]-p[1]).slice(0,4),t=L.reduce((s,q)=>s+q[1],0)||1;
    L.forEach(q=>{si.push(q[0]);sw.push(q[1]/t);});gl.push(wf);}
  g.setAttribute("gl",new THREE.Float32BufferAttribute(gl,1));
  g.setAttribute("skinIndex",new THREE.Uint16BufferAttribute(si,4));g.setAttribute("skinWeight",new THREE.Float32BufferAttribute(sw,4));
  const B=[],bone=(p,x,y,z)=>{const b=new THREE.Bone();b.position.set(x,y,z);if(p)p.add(b);B.push(b);return b;};
  const root=new THREE.Group(),pel=bone(root,0,.5,0),che=bone(pel,0,.2,0);
  const arm=s=>{const a=bone(che,s*SH[0],SH[1]-.7,0),f=bone(a,s*(EL[0]-SH[0]),EL[1]-SH[1],0);a.rotation.order=f.rotation.order="YZX";return[a,f];};
  const[aL,fL]=arm(-1),[aR,fR]=arm(1),lL=bone(root,-.3,.5,0),lR=bone(root,.3,.5,0);
  root.updateMatrixWorld(true);const sk=new THREE.Skeleton(B);
  const skin=new THREE.SkinnedMesh(g,toon(SKY,{skinning:true})),out=new THREE.SkinnedMesh(hull(g,LINE),INKM({skinning:true}));
  [skin,out].forEach(m=>{m.frustumCulled=false;root.add(m);m.bind(sk,new THREE.Matrix4());});
  skin.castShadow=skin.receiveShadow=true;
  return{root,pel,che,aL,fL,aR,fR,lL,lR};
}

/* ================= Gesicht: Flaechen, die auf der Kopfkugel anliegen ================= */
const RH=.54;
function onHead(a,i,x,y,off){const R=RH+off,z=Math.sqrt(Math.max(.0001,R*R-x*x-y*y));a[i]=x;a[i+1]=y;a[i+2]=z;}
// Flaeche mit nu x nv Punkten, fn(u,v) -> [x,y]; u -1..1, v 0..1
function patch(nu,nv,color,lvl,off){
  const g=new THREE.BufferGeometry(),pos=new Float32Array((nu+1)*(nv+1)*3),I=[];
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;I.push(a,c,b,b,c,d);}
  g.setAttribute("position",new THREE.BufferAttribute(pos,3));g.setIndex(I);
  const m=new THREE.Mesh(g,flat(color,lvl));m.material.side=THREE.DoubleSide;m.frustumCulled=false;
  return{mesh:m,set(fn){let k=0;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++,k+=3){const q=fn(i/nu*2-1,j/nv);onHead(pos,k,q[0],q[1],off);}g.attributes.position.needsUpdate=true;}};
}
const disc=(cx,cy,rx,ry)=>(u,v)=>{const a=u*Math.PI;return[cx+Math.sin(a)*rx*v,cy+Math.cos(a)*ry*v];};
const EYE=[-.182,.182],EY=-.02,ER=.172;

/* ================= Federn ================= */
// Kanaele: [Frequenz Hz, Daempfung, Ruhewert]
const CH={px:[2,.6,0],py:[3,.5,0],cx:[2.4,.55,0],cy:[2.2,.6,0],cz:[2.2,.55,0],hx:[2.9,.55,0],hy:[2.6,.62,0],hz:[2.4,.5,0],
  Lr:[2.7,.55,-.3],Lf:[2.5,.6,.1],Lb:[3.1,.5,.1],Lg:[3,.6,.1],Rr:[2.7,.52,-.3],Rf:[2.5,.6,.1],Rb:[3.1,.45,.1],Rg:[3,.55,.1],
  kL:[2.6,.45,0],kR:[2.6,.45,0],fL:[2.6,.5,0],fR:[2.6,.5,0],gx:[7,.85,0],gy:[7,.85,0],lid:[7,.8,0],low:[5,.8,0],sm:[4,.7,.75],mo:[8,.8,.28],mw:[8,.8,0],
  tw:[2.2,.62,0],ln:[2.2,.5,0],sq:[4.2,.32,1],prop:[.9,1,5],bow:[4.4,.22,0],capx:[4.2,.22,0],capz:[4.2,.22,0]};
const KEYS=Object.keys(CH),S={},Vv={},T={};
function resetSprings(){KEYS.forEach(k=>{S[k]=T[k]=CH[k][2];Vv[k]=0;});}
function stepSprings(dt){const n=Math.max(1,Math.ceil(dt/.0085)),h=dt/n;for(let i=0;i<n;i++)for(const k of KEYS){const c=CH[k],w=c[0]*6.2832;Vv[k]+=(w*w*(T[k]-S[k])-2*c[1]*w*Vv[k])*h;S[k]+=Vv[k]*h;}}

/* ================= Aufbau der Szene ================= */
let R=null,scene,cam,geek,B,head,cap,stick,prop,blur,bow,eyes=[],lids=[],mouth={},shadow,mic,cup,horn,hold=null,noFans=false,side=1,script=null,spark,sun,meeples=[],dust=[],confetti=[],dice,
    raf=0,last=0,t=0,reduce=false,mode=0,phase="in",phaseT=0,landed=false,talkEnd=0,talkFrom=0,syl=0,beat=0,ges=null,queue=[],nextBlink=2,blinkT=-9,nextIdle=5,idleP=null,idleEnd=0,look=[0,0],nextLook=1,actIdx=0,py0=0,vy0=0,vx0=0,px0=0,lastVy=0,lastVx=0;

function buildGeek(){
  scene=new THREE.Scene();
  cam=new THREE.PerspectiveCamera(24,.8,.1,60);cam.position.set(0,1.8,8.75);cam.lookAt(0,1.47,0);
  scene.add(new THREE.HemisphereLight(0xffffff,0xb5e2ff,.60));
  sun=new THREE.DirectionalLight(0xfff8ec,.52);sun.position.set(-2.6,5.2,5);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-2.2,right:2.2,top:3.4,bottom:-2.2,near:1,far:14});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=5;
  sun.target.position.set(0,1,0);scene.add(sun,sun.target);

  geek=new THREE.Group();scene.add(geek);
  B=buildBody();B.root.position.y=.038;geek.add(B.root);

  // Fliege
  bow=new THREE.Group();bow.position.set(0,1.15-.7,.35);bow.rotation.x=-.12;B.che.add(bow);
  const wing=new THREE.Shape();wing.moveTo(.01,-.03);wing.lineTo(.01,.03);wing.quadraticCurveTo(.1,.07,.175,.105);wing.quadraticCurveTo(.215,.11,.215,.06);wing.quadraticCurveTo(.225,0,.215,-.06);wing.quadraticCurveTo(.215,-.11,.175,-.105);wing.quadraticCurveTo(.1,-.07,.01,-.03);
  const wx={depth:.03,bevelEnabled:true,bevelThickness:.035,bevelSize:.02,bevelSegments:6,curveSegments:14},wo=Object.assign({},wx,{bevelThickness:.035+LINE*.7,bevelSize:.02+LINE*.75});
  bow.wings=[1,-1].map(s=>{const g=new THREE.Group(),m=new THREE.Mesh(new THREE.ExtrudeGeometry(wing,wx),toon(RED));g.add(m,new THREE.Mesh(new THREE.ExtrudeGeometry(wing,wo),INKM()));if(s<0)g.rotation.y=Math.PI,g.position.z=.03;bow.add(g);return g;});
  const kn=solid(sph(.058,24),RED,LINE*.75);kn.position.z=.05;kn.scale.set(.9,1.05,.8);bow.add(kn);

  // Kopf
  head=new THREE.Group();head.position.set(0,1.42-.7,0);head.rotation.order="YXZ";B.che.add(head);        // Drehpunkt im Nacken
  const hd=new THREE.Group();hd.position.y=.36;head.add(hd);head.ball=hd;hd.add(solid(sph(RH,64),SKY));
  EYE.forEach((ex,i)=>{
    const w=patch(40,5,WHITE,0,.006);w.set(disc(ex,EY,ER,ER));
    const p=patch(30,4,INK,1,.010),g1=patch(18,2,WHITE,2,.014),g2=patch(14,2,WHITE,2,.014);
    const up=patch(26,8,SKY,3,.017),upE=patch(26,2,INK,4,.020),lo=patch(26,5,SKY,3,.017);
    [w,p,g1,g2,up,upE,lo].forEach(q=>hd.add(q.mesh));eyes.push({ex,p,g1,g2});lids.push({ex,up,upE,lo});
    // Brillenrand als echter Ring
    const ri=new THREE.Mesh(new THREE.TorusGeometry(ER+.014,.0255,14,64),toon(INK));ri.castShadow=true;
    const nrm=V(ex,EY,Math.sqrt(RH*RH-ex*ex-EY*EY)).normalize();ri.position.copy(nrm).multiplyScalar(RH-.012);ri.quaternion.setFromUnitVectors(V(0,0,1),nrm);hd.add(ri);
  });
  mouth={line:patch(34,7,INK,0,.006),hole:patch(34,7,MOUTH,1,.010),teeth:patch(26,2,WHITE,2,.013),tongue:patch(26,4,TONGUE,2,.0135)};
  Object.values(mouth).forEach(q=>hd.add(q.mesh));

  // Propellermuetze
  cap=new THREE.Group();cap.position.y=.215;hd.add(cap);
  const DR=.475,DH=.50,dome=[];for(let i=0;i<=26;i++){const a=i/26*Math.PI/2;dome.push([Math.max(.0005,Math.cos(a)*DR),.05+Math.sin(a)*DH]);}
  const tc=document.createElement("canvas");tc.width=2048;tc.height=8;{const g=tc.getContext("2d");g.fillStyle="#ff5a5a";g.fillRect(0,0,2048,8);[0,1/3,2/3,1].forEach(q=>{const c=q*2048,w=136;g.fillStyle="#16324f";g.fillRect(c-w-13,0,2*w+26,8);g.fillStyle="#ffd23f";g.fillRect(c-w,0,2*w,8);});}
  const dtx=new THREE.CanvasTexture(tc);dtx.anisotropy=8;dtx.wrapS=THREE.RepeatWrapping;
  const dm=new THREE.Mesh(lathe(dome,96),toon(WHITE,{map:dtx,side:THREE.DoubleSide}));dm.castShadow=dm.receiveShadow=true;cap.add(dm);
  {const o=dome.map((p,i)=>{const a=i/26*Math.PI/2;return[Math.max(.0005,p[0]+Math.cos(a)*LINE),p[1]+Math.sin(a)*LINE+.012];});o[0][0]=.44;cap.add(new THREE.Mesh(lathe(o,72),INKM()));}
  const br=[];for(let i=0;i<=14;i++){const a=-Math.PI/2+i/14*Math.PI;br.push([.485+Math.cos(a)*.05,Math.sin(a)*.068+.02]);}
  const bandPts=[[.40,-.048],...br,[.40,.088]],band=solid(lathe(bandPts,72),SKY,0);band.children[1].visible=false;cap.add(band);
  {const o=[[.38,-.086]];for(let i=0;i<=14;i++){const a=-Math.PI/2+i/14*Math.PI;o.push([.485+Math.cos(a)*(.05+LINE),Math.sin(a)*(.068+LINE)+.02]);}o.push([.38,.126]);cap.add(new THREE.Mesh(lathe(o,72),INKM()));}
  stick=new THREE.Group();stick.position.y=.05+DH;cap.add(stick);
  const st=new THREE.Mesh(new THREE.CylinderGeometry(.026,.034,.15,16),toon(INK));st.position.y=.06;stick.add(st);
  prop=new THREE.Group();prop.position.y=.15;stick.add(prop);
  const blade=sph(1,36);{const p=blade.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=(x+1)/2,wd=.062*(0.45+.85*Math.sin(Math.PI*Math.pow(k,.75))),tw=mix(.55,.12,k);const zz=z*wd*1.35,yy=y*.026;p.setXYZ(i,.045+k*.36,yy*Math.cos(tw)+zz*Math.sin(tw),zz*Math.cos(tw)-yy*Math.sin(tw));}blade.computeVertexNormals();}
  [[YEL,0],[RED,Math.PI]].forEach(([c,r])=>{const b=solid(blade,c,LINE*.62);b.rotation.y=r;prop.add(b);});
  const hub=solid(sph(.05,24),WHITE,LINE*.7);hub.position.y=.01;prop.add(hub);
  {const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");for(let i=0;i<256;i++){const a=i/256*Math.PI*2,q=(i%128)/128;g.beginPath();g.moveTo(128,128);g.arc(128,128,124,a,a+.03);g.fillStyle=i<128?`rgba(255,210,63,${.75*(1-q)+.12})`:`rgba(255,90,90,${.75*(1-q)+.12})`;g.fill();}
    g.strokeStyle="rgba(22,50,79,.45)";g.lineWidth=6;g.beginPath();g.arc(128,128,122,0,7);g.stroke();
    blur=new THREE.Mesh(new THREE.CircleGeometry(.42,48),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));blur.rotation.x=-Math.PI/2;prop.add(blur);}

  // Mikrofon in der linken Bildhand
  mic=new THREE.Group();mic.position.set(-(HA[0]-EL[0])-.01,HA[1]-EL[1],.13);B.fL.add(mic);
  const hdl=solid(lathe([[.0005,-.2],[.036,-.2],[.044,-.185],[.05,.12],[.0005,.12]],24),0x2b4a6b,LINE*.65);mic.add(hdl);
  const foam=solid(sph(.098,30),RED,LINE*.8);foam.position.y=.19;foam.scale.y=1.08;mic.add(foam);
  const cuf=solid(new THREE.TorusGeometry(.055,.022,12,30).rotateX(Math.PI/2),YEL,LINE*.5);cuf.position.y=.1;mic.add(cuf);

  // Pokal (rechte Bildhand) und Megafon (statt Mikrofon)
  cup=new THREE.Group();cup.position.set(HA[0]-EL[0]+.03,HA[1]-EL[1],.10);B.fR.add(cup);cup.visible=false;
  {const G1=0xffc91f,g=new THREE.Group();g.position.y=.02;g.scale.setScalar(1.22);cup.add(g);cup.in=g;
    const bowl=[[.0005,.17],[.05,.175],[.13,.22],[.185,.31],[.205,.43],[.21,.55],[.225,.575],[.215,.60],[.19,.595],[.18,.55],[.165,.42],[.12,.30],[.0005,.26]];
    g.add(solid(lathe(bowl,56),G1,LINE*.75),solid(lathe([[.0005,-.02],[.05,-.01],[.036,.07],[.062,.12],[.04,.16],[.05,.19],[.0005,.19]],40),0xe8a800,LINE*.6),
      solid(lathe([[.0005,-.13],[.14,-.13],[.15,-.115],[.145,-.03],[.12,-.012],[.0005,-.005]],48),0x9b2226,LINE*.75));
    [1,-1].forEach(q=>{const h=solid(new THREE.TorusGeometry(.115,.026,14,40,Math.PI*1.25),G1,LINE*.6);h.position.set(q*.21,.42,0);h.rotation.set(0,q>0?0:Math.PI,-Math.PI*.62);g.add(h);});
    const st=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2,q=i%2?.036:.082;st[i?"lineTo":"moveTo"](Math.sin(a)*q,Math.cos(a)*q);}
    const sm=new THREE.Mesh(new THREE.ExtrudeGeometry(st,{depth:.012,bevelEnabled:true,bevelThickness:.01,bevelSize:.01,bevelSegments:3}),toon(WHITE));sm.position.set(0,.43,.2);sm.rotation.x=-.12;g.add(sm);}
  horn=new THREE.Group();horn.visible=false;horn.position.copy(mic.position);B.fL.add(horn);
  {const g=new THREE.Group();horn.add(g);horn.in=g;const w=(p,c,l)=>{const m=solid(lathe(p,48),c,l==null?LINE*.8:l);g.add(m);return m;};
    w([[.0005,-.24],[.06,-.24],[.068,-.22],[.068,-.13],[.05,-.12],[.0005,-.12]],0x2b4a6b);
    w([[.055,-.15],[.075,-.14],[.10,.02],[.165,.20],[.27,.36],[.30,.39],[.285,.405],[.25,.385],[.15,.23],[.085,.04],[.05,-.12]],YEL);
    w([[.262,.345],[.318,.385],[.322,.405],[.30,.425],[.268,.40]],RED);
    const inn=new THREE.Mesh(lathe([[.0005,.0],[.085,.045],[.15,.232],[.262,.392]],48),new THREE.MeshBasicMaterial({color:0xd99200,side:THREE.DoubleSide}));g.add(inn);
    const gr=solid(new THREE.CylinderGeometry(.034,.034,.2,18),0x2b4a6b,LINE*.6);gr.position.set(0,-.02,-.15);gr.rotation.x=Math.PI/2;g.add(gr);}

  // Glanz-Stern an der Brille
  const ss=new THREE.Shape();for(let i=0;i<8;i++){const a=i/8*Math.PI*2,r=i%2?.03:.15;ss[i?"lineTo":"moveTo"](Math.sin(a)*r,Math.cos(a)*r);}
  spark=new THREE.Mesh(new THREE.ShapeGeometry(ss),new THREE.MeshBasicMaterial({color:WHITE,depthTest:false}));spark.renderOrder=9;spark.position.set(.31,.12,.6);spark.visible=false;hd.add(spark);

  // weicher Bodenschatten
  {const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d"),q=g.createRadialGradient(64,64,6,64,64,64);q.addColorStop(0,"rgba(22,50,79,.62)");q.addColorStop(.55,"rgba(22,50,79,.34)");q.addColorStop(1,"rgba(22,50,79,0)");g.fillStyle=q;g.fillRect(0,0,128,128);
    const tx=new THREE.CanvasTexture(c);shadow=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;scene.add(shadow);shadow.tx=tx;}

  // Staubwoelkchen
  const pg=sph(.1,16),pgo=hull(pg,LINE*.6);for(let i=0;i<14;i++){const g=new THREE.Group();g.add(new THREE.Mesh(pg,toon(WHITE)),new THREE.Mesh(pgo,INKM()));g.visible=false;scene.add(g);dust.push({m:g,a:9,L:1,x:0,z:0,vx:0,vy:0,vz:0,y:0,s:1});}

  // Wuerfel mit runden Ecken
  {const g=new THREE.BoxGeometry(.34,.34,.34,10,10,10),p=g.attributes.position,q=V();for(let i=0;i<p.count;i++){q.set(p.getX(i),p.getY(i),p.getZ(i));const c=q.clone().clampScalar(-.115,.115);q.sub(c).normalize().multiplyScalar(.055).add(c);p.setXYZ(i,q.x,q.y,q.z);}g.computeVertexNormals();
    const pip={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
    const mats=[1,6,2,5,3,4].map(n=>{const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,128,128);pip[n].forEach(([a,b])=>{x.fillStyle=n===1?"#ff5a5a":"#16324f";x.beginPath();x.arc(64+a*28,64+b*28,n===1?18:12,0,7);x.fill();});return toon(WHITE,{map:new THREE.CanvasTexture(c)});});
    const m=new THREE.Group(),k=new THREE.Mesh(g,mats);k.castShadow=true;const og=sph(1,8);
    const o=new THREE.Mesh(g,INKM());o.scale.setScalar(1+LINE*.9/.17);m.add(k,o);m.visible=false;scene.add(m);dice={m,p:V(),v:V(),r:V(),w:V(),rest:0,on:false};}

  // Konfetti
  const cc=[0xff5a5a,0xffd23f,0x7cc000,0xa46bff,0xffffff,0x3ec1f3,0xff9f1c],cg=new THREE.PlaneGeometry(.095,.05);
  for(let i=0;i<80;i++){const m=new THREE.Mesh(cg,new THREE.MeshBasicMaterial({color:cc[i%7],side:THREE.DoubleSide}));m.visible=false;scene.add(m);confetti.push({m,x:0,y:0,z:0,vx:0,vy:0,vz:0,w:0,ph:0,d:0});}

  // Meeple-Fans
  const m1=inflate(pathShape(MEEPLE,x=>(x-100)/100*.44,y=>(218-y)/100*.44).getPoints(12),.024,[-.46,-.08,-.19,.92,1.06],.10,.125,false).translate(0,-.45,0),m2=hull(m1,LINE*.85);
  for(let i=0;i<10;i++){const m=new THREE.Group();m.add(new THREE.Mesh(m1,toon(cc[i%7])),new THREE.Mesh(m2,INKM()));m.visible=false;scene.add(m);meeples.push({m,x:0,y:0,z:0,vy:0,rx:0,rz:0,ry:0,wx:0,wz:0,d:0,land:0,sq:1,sv:0,ph:i*1.7});}
}

/* ================= Posen und Gesten ================= */
// Lr/Rr Arm heben, Lf/Rf nach vorne, Lb/Rb Unterarm heben, Lg/Rg Unterarm nach vorne
const MICP={Lr:-.42,Lf:1.02,Lb:1.25,Lg:.35}, DOWN={Rr:-.42,Rf:.12,Rb:.12,Rg:.12};
const HAPPY={sm:1.1,low:.35}, G={
  wave:{d:2.3,k:[[0,{Rr:-.7,cz:.07,px:-.03,hz:.05}],[.16,{Rr:.74,Rf:.3,Rb:.72,cz:-.09,px:.06,hz:-.17,hy:.06,...HAPPY}],[1.95,{}]],
    f:(a)=>{if(a>.3&&a<1.9){const e=sst(.3,.5,a)*sst(1.95,1.7,a),s=Math.sin((a-.3)*12.5);T.Rb+=s*.72*e;T.Rr+=s*.10*e;T.hz+=s*.03*e;T.cz+=s*.018*e;}}},
  point:{d:2.6,k:[[0,{Rr:-.62,Rf:-.15,cy:-.2,hy:-.12,px:-.05,py:-.03}],[.2,{Rr:.42,Rf:.28,Rb:.0,Rg:0,cy:.3,hy:.42,hz:-.09,px:.09,cz:-.07,gx:.05,gy:.005,...HAPPY}],[1.0,{Rr:.2,Rf:.34,Rb:.2,cy:.2,hy:.02,px:.05,gx:0}],[1.25,{Rr:.44,Rf:.26,Rb:0,cy:.31,hy:.34,hz:-.07,px:.09,cz:-.07,gx:.05,...HAPPY}],[2.2,{}]]},
  jump:{d:1.9,air:[.3,.62,.5],k:[[0,{py:-.17,Rr:-.6,Lr:-.6,Lf:.3,Lb:.3,cx:.14,hx:.14,sm:.6}],[.27,{py:.05,Rr:1.15,Rb:.25,Lr:1.1,Lf:.25,Lb:.3,Lg:.1,kL:-.26,kR:.26,hx:-.2,cx:-.06,mo:.95,...HAPPY}],[.88,{py:-.08,Rr:.75,Rb:.7,Lr:.6,Lf:.5,Lb:.9,mo:.7,...HAPPY}],[1.45,{}]]},
  call:{d:1.25,k:[[0,{py:-.05,cx:-.1,hx:-.1,Lf:.95}],[.2,{py:.03,cx:.2,hx:.02,hy:.36,Lf:1.2,Rr:.42,Rb:.95,px:.07}],[.62,{py:-.02,cx:.1,hy:.34,Rr:.3,Rb:.6}],[.8,{cx:.19,hy:.36,Rr:.44,Rb:.95,px:.07}],[1.12,{}]]},
  cheer:{d:1.9,air:[.3,.62,.34],k:[[0,{py:-.15,cx:.12,hx:.1,sm:.7}],[.27,{py:.05,kL:-.26,kR:.26,hx:-.1,mo:.95,...HAPPY}],[.88,{py:-.06}],[1.4,{}]]},
  hover:{d:2.7,k:[[0,{py:-.06,gy:.045,hx:-.16,sm:.4,mo:.15}],[.35,{Rr:.1,Rb:-.25,Lr:-.1,Lf:.7,hx:.2,gy:-.045,lid:-.1,mo:.6,mw:-.4,sm:.2,prop:46}],[1.15,{Rr:.25,Rb:-.2,hx:-.04,prop:46,...HAPPY}],[2.0,{prop:9}]],
    y:a=>.42*sst(.3,.95,a)*sst(2.25,1.75,a)+(a>.8&&a<1.9?Math.sin(a*6)*.025:0),
    f:a=>{const e=sst(.4,.8,a)*sst(2.2,1.8,a);T.fL+=Math.sin(a*8)*.32*e;T.fR+=Math.sin(a*8+2.4)*.32*e;T.ln+=Math.sin(a*4.2)*.07*e;T.kL-=.05*e;T.kR+=.05*e;},land:2.2},
  glasses:{d:2.2,k:[[0,{hx:-.1}],[.14,{hx:.25,hy:-.2,hz:.1,lid:.42,low:.2,sm:1.2,mo:.05,mw:.35,gx:.02,gy:.03,Rr:-.5,Rb:.95,Rf:.2,Rg:-.9,px:-.06,cz:.05}],[1.0,{hx:-.05,hy:-.05,hz:.06,lid:.2,sm:1.2,mo:.1,mw:.3,Rr:-.5,Rb:.95,Rg:-.9,px:-.06}],[1.75,{}]],spark:.42},
  dice:{d:3.5,k:[[0,{Rr:-.15,Rf:.75,Rb:1.0,Rg:.3,hy:.22,hx:.08,gx:.045,gy:-.02,sm:1}],[.72,{Rr:-.8,Rf:.1,Rb:.2,cy:-.22,py:-.06,sm:.9}],[.92,{Rr:.35,Rf:.95,Rb:.0,cy:.2,cx:.1,mo:.7,sm:1}],[1.35,{Rr:-.2,Rf:.4,Rb:.35,hx:.14,py:-.04,low:.0,lid:-.08,mo:.3}],[2.55,{Rr:.55,Rb:1.0,py:.04,hx:-.1,mo:.75,...HAPPY}],[3.1,{}]],
    f:a=>{if(a>.1&&a<.72){T.Rb+=Math.sin(a*38)*.42;T.hz+=Math.sin(a*19)*.05;}if(a>1&&dice.on){const q=dice.p;T.hy=clamp((q.x-0)*.32,-.5,.5);T.hx=clamp((1.7-q.y)*.16,-.2,.3);T.gx=clamp(q.x*.05,-.05,.05);T.gy=clamp((q.y-1.5)*.035,-.05,.05);}},throwAt:.93},
};
// Kleine Eigenheiten zwischendurch
const IDLE=[
  {d:1.9,p:{hx:-.2,gy:.05,hz:.07,prop:30,mo:.35,mw:-.3}},                         // schaut zum Propeller hoch
  {d:1.7,p:{hy:.38,gx:.05,cy:.08,hz:-.05}},                                       // liest bei den Meldungen mit
  {d:1.6,p:{px:.09,cz:-.05,hz:.09,sm:1}}, {d:1.6,p:{px:-.09,cz:.05,hz:-.09,sm:1}},   // Gewicht verlagern
  {d:1.8,p:{hy:-.32,gx:-.045,gy:-.03,hx:.1,sm:1}},                                // zwinkert den Meeples zu
];
// Handbewegungen beim Reden
const BEATS=[{Rr:-.05,Rf:.55,Rb:.75,Rg:.1,cy:.06},{Rr:.12,Rf:.3,Rb:.45,Rg:-.1,cy:.12,cz:-.03},{Rr:-.2,Rf:.8,Rb:.95,Rg:.3,cy:-.05},{Rr:-.02,Rf:.15,Rb:.95,Rg:-.35,cz:.03},{Rr:-.3,Rf:.45,Rb:.55,Rg:.2}];
const VIS=[[.85,-.1],[.55,.25],[.7,-.5],[.35,.35],[1,0],[.25,-.6],[.6,.1],[.08,.1]];   // Mundformen [offen, breit]

function startGes(name){const g=G[name];if(!g)return;if(name==='hover')fx('wusch');ges={n:name,g,t:0,i:-1,done:{}};idleP=null;}
function blink(){blinkT=t;}
function puff(n,x,pow){let c=0;for(const d of dust){if(c>=n)break;if(d.a<d.L)continue;const s=c%2?1:-1;d.a=0;d.L=rnd(.55,.85);d.x=x+s*rnd(.35,.65);d.z=rnd(.05,.45);d.y=.07;d.vx=s*rnd(.7,1.7)*pow;d.vy=rnd(.25,.75)*pow;d.vz=rnd(0,.4);d.s=rnd(.7,1.35)*pow;c++;}}
const fx=n=>{try{window.GeekFx&&window.GeekFx(n);}catch(e){}};
function land(pow){fx('landen');Vv.sq-=5.2*pow;Vv.hx+=3.4*pow;Vv.capx+=2.2*pow;Vv.bow+=6*pow;Vv.py-=.8*pow;Vv.Rr-=3.5*pow;Vv.Rb-=4*pow;puff(Math.round(8*pow),geek.position.x,pow);
  meeples.forEach((m,i)=>{if(m.land)m.hopAt=t+.03+i*.018,m.hopP=.5*pow;});blink();}
function party(){fx('konfetti');confetti.forEach((c,i)=>{const s=i%2?1:-1;c.x=s*1.25;c.y=.5;c.z=rnd(-.5,.5);const a=rnd(.05,.42);c.vx=-s*Math.sin(a)*rnd(3,5.4);c.vy=Math.cos(a)*rnd(4.8,7.6);c.vz=rnd(-.3,.6);c.w=rnd(5,13);c.ph=rnd(0,6);c.d=rnd(0,.16);c.m.visible=!reduce;c.m.rotation.set(rnd(0,6),rnd(0,6),0);});
  meeples.forEach((m,i)=>{m.hopAt=t+.1+i*.05;m.hopP=1;m.hopN=3;});}

const ROT=["point","dice","hover","jump"];
function actFor(n){
  if(!n)return ROT[actIdx++%4];const k=String(n.k||"").toUpperCase();
  if(n.g)return"glasses";if(k==="SIEG"||k==="SPITZE"||k==="REKORD")return"jump";if(k==="HALLO"||k==="BYE")return"wave";if(k==="LIVE")return"point";
  if(k==="GLEICH"||k==="ZEITPLAN")return"hover";if(n.r)return actIdx++%2?"dice":"point";return ROT[actIdx++%4];
}

/* ================= Ein Zeitschritt ================= */
const easeOut=(k,p)=>1-Math.pow(1-clamp(k,0,1),p);
function step(dt){
  t+=dt;phaseT+=dt;let x=0,y=0,tw=0,ln=0,stretch=0;
  KEYS.forEach(k=>T[k]=CH[k][2]);
  // Grundhaltung mit Atmen und Gewichtsverlagerung
  Object.assign(T,MICP,DOWN,hold||{});
  const br=Math.sin(t*2.1),sw=Math.sin(t*.93),sw2=Math.sin(t*.61+1.3);
  T.px=sw*.032;T.cz=-sw*.028;T.hz=sw2*.045+sw*.02;T.hy=sw2*.07;T.hx=br*.014;T.cx=br*.012;T.py=br*.006;T.Lr+=br*.02;T.Rr+=br*.035+sw*.03;T.tw=Math.sin(t*.47)*.09;T.Rb+=sw2*.05;

  if(phase==="in"){
    if(mode===0){ // Landung mit dem Propeller
      const a=phaseT,A=2.0,h=.42;T.prop=50;S.prop=Math.max(S.prop,46);
      y=a<A?h+4.3*Math.pow(1-a/A,2.6)+Math.sin(a*5)*.05*sst(0,.6,a):h-Math.pow((a-A)/.24,2)*h;
      const e=sst(A+.1,A-.3,a);tw=(1-easeOut(a/A,3))*4.4;ln=Math.sin(a*3.6)*.17*e*(1-a/A*.4);x=Math.sin(a*3.6+.9)*.17*e*(1-a/A*.55);
      T.fL=Math.sin(a*6.5)*.4*e+.12;T.fR=Math.sin(a*6.5+2.6)*.4*e+.12;T.kL=-.06;T.kR=.06;T.Rr=.12+Math.sin(a*6.5)*.14;T.Rb=-.2;T.Lr=-.05;T.Lf=.5;T.Lb=.7;T.hx=.2*sst(.5,1.5,a);T.gy=-.05;T.mo=.5;T.low=.2;
      if(a>=A+.24)touch(1);
    }else if(mode===1){ // springt von unten auf die Buehne
      const a=phaseT-.15,D=.98,k=clamp(a/D,0,1);y=a<0?-3.6:mix(-3.6,0,k)+4*2.35*k*(1-k);
      stretch=clamp((.4-k)*.28,-.02,.1);tw=(1-easeOut(k,2))*-6.283;
      T.Rr=k<.62?1.2:.5;T.Lr=k<.62?1.0:.4;T.Lf=.3;T.Lb=.4;T.kL=-.2*k;T.kR=.2*k;T.mo=.9;T.sm=1.1;T.hx=k<.5?-.2:.22;
      if(a>=D)touch(1.15);
    }else if(mode===3){ // plumpst von oben aufs Podest
      const a=phaseT-.3,k=a/.55;y=a<0?4.4:4.4*(1-k*k);stretch=a>0?.10*sst(0,.5,k):0;T.kL=-.2;T.kR=.2;T.mo=.9;T.hx=.18;T.gy=-.04;T.lid=-.1;S.prop=Math.max(S.prop,20);
      if(k>=1)touch(1.15);
    }else if(mode===4){phase="on";phaseT=0;
    }else{ // schlittert herein
      const a=phaseT,D=1.25,k=clamp(a/D,0,1),e=easeOut(k,2.6);x=side*3.7*(1-e);const v=1-k;tw=-side*.75*sst(1,.55,k);ln=side*.32*sst(1,.35,k);y=0;
      T.kL=-.2*v;T.kR=.34*v;T.Rr=.5+Math.sin(a*17)*.55*v;T.Rb=.3;T.Lr=.35+Math.cos(a*17)*.5*v;T.Lf=.4;T.Lb=.5;T.mo=.85;T.mw=-.2;T.lid=-.1;T.hy=.2;
      if(a>.12&&k<.9&&(a*14|0)!==((a-dt)*14|0))puff(1,x-.1,.75*(1-k*.5));
      if(k>=1){Vv.ln-=2.6*side;Vv.cz+=2.6*side;Vv.hz+=2.4*side;Vv.capz+=2.4*side;S.ln=0;touch(.35);}
    }
  }else if(phase==="out"){
    const a=phaseT;ges=null;
    if(mode===0){T.prop=52;const c=.34;if(a<c){T.py=-.15;T.hx=-.15;T.gy=.05;T.Rr=-.6;}else{const k=a-c;y=k*k*4.2;T.fL=.35+Math.sin(a*9)*.25;T.fR=.35-Math.sin(a*9)*.25;T.Rr=.95;T.Rb=.5+Math.sin(a*13)*.45;T.hx=.22;T.gy=-.045;T.mo=.8;T.sm=1.1;ln=Math.sin(k*5)*.1;}}
    else if(mode===1){const c=.26;if(a<c){T.py=-.17;T.Rr=T.Lr=-.7;}else{const k=a-c;y=5.4*k-10.5*k*k;tw=k*5.2;T.Rr=1.2;T.Lr=1;T.Lf=.3;T.mo=.9;T.sm=1.1;}}
    else{const c=.3;if(a<c){T.cy=.3;T.px=.12;T.py=-.08;T.ln=-.08;tw=.25*a/c;}else{const k=a-c;x=-k*k*3.6-k*.6;tw=-1.0*sst(0,.18,k);ln=.2*sst(0,.2,k);y=Math.abs(Math.sin(k*13))*.13;T.fL=Math.sin(k*13)*.6;T.fR=-Math.sin(k*13)*.6;T.Rr=.3;T.Rb=.5;T.mo=.7;if((k*9|0)!==((k-dt)*9|0))puff(1,x+.3,.6);}}
  }else{
    // Blick und kleine Eigenheiten
    const talking=t<talkEnd;
    if(t>nextLook){nextLook=t+rnd(1.1,2.6);look=Math.random()<.55?[0,0]:[rnd(-.035,.045),rnd(-.018,.02)];}
    T.gx=look[0];T.gy=look[1];T.hy+=look[0]*2.4;
    if(!talking&&!ges&&t>nextIdle){idleP=pick(IDLE);idleEnd=t+idleP.d;nextIdle=t+rnd(3.4,6);if(Math.random()<.5)blink();}
    if(idleP&&!ges&&!talking){if(t>idleEnd)idleP=null;else for(const k in idleP.p)T[k]=idleP.p[k]+(k==="px"||k==="hz"?0:T[k]-CH[k][2]);}
    // Reden: Mundformen im Silbentakt, Nicken und Handbewegungen
    if(talking){
      if(t>syl){const q=pick(VIS);syl=t+rnd(.075,.15);mouth.q=q;if(Math.random()<.16)mouth.q=[.03,.1];Vv.hx+=rnd(-.1,.55)*q[0];}
      const q=mouth.q||VIS[0];T.mo=q[0];T.mw=q[1];T.sm=.62;
      if(t>beat){beat=t+rnd(.42,.8);mouth.b=pick(BEATS);mouth.h=[rnd(-.1,.12),rnd(-.09,.09)];Vv.py-=.25;}
      if(!ges&&mouth.b){for(const k in mouth.b)T[k]=(k==="cy"||k==="cz"?T[k]:0)+mouth.b[k];T.hy+=mouth.h[0];T.hz+=mouth.h[1];}
    }
    // Geste
    if(ges){const g=ges.g,a=ges.t+=dt;let i=-1;g.k.forEach((q,j)=>{if(a>=q[0])i=j;});
      const pz=g.k[i][1];for(const k in pz)if(!(talking&&(k==="mo"||k==="mw")))T[k]=pz[k];
      if(g.f)g.f(a);if(g.y)y=g.y(a);
      if(g.air){const[s,D,h]=g.air,k=(a-s)/D;if(k>0&&k<1){y=4*h*k*(1-k);stretch=.09*Math.cos(k*Math.PI)*(k<.5?1:.4)*sst(0,.16,k)*sst(1,.88,k);}
        if(a>=s&&!ges.done.up){ges.done.up=1;fx('sprung');party();Vv.sq+=2.2;}if(k>=1&&!ges.done.dn){ges.done.dn=1;land(.85);}}
      if(g.land&&a>=g.land&&!ges.done.l){ges.done.l=1;land(.4);}
      if(g.spark){if(a>=g.spark&&!ges.done.s){ges.done.s=1;fx('glanz');}const k=(a-g.spark)/.75;spark.visible=k>0&&k<1;if(spark.visible){spark.scale.setScalar(.01+Math.sin(k*Math.PI)*1.5);spark.rotation.z=k*1.9;}}
      if(g.throwAt&&a>=g.throwAt&&!ges.done.d){ges.done.d=1;throwDice();}
      if(a>g.d){spark.visible=false;ges=null;nextIdle=Math.max(nextIdle,t+1.2);if(queue.length)startGes(queue.shift());}}
  }
  // Schwung: Beschleunigung der Figur wirkt auf Muetze, Fliege, Arme
  const vy=(y-py0)/dt,vx=(x-px0)/dt,ay=clamp((vy-lastVy)/dt,-40,40),ax=clamp((vx-lastVx)/dt,-40,40);
  if(t>.05){Vv.capx+=ay*.012*dt*8;Vv.capz+=ax*.02*dt*8;Vv.bow+=ay*.05*dt*8;}lastVy=vy;lastVx=vx;py0=y;px0=x;
  T.capx=-Vv.hx*.022;T.capz=-Vv.hz*.03-Vv.ln*.02;T.bow=Vv.cx*.05;
  stepSprings(dt);
  pose(x,y,tw,ln,stretch);particles(dt);
}
function touch(p){phase="on";phaseT=0;landed=true;land(p);nextIdle=t+5;nextLook=t+1.2;S.tw=0;if(p>.8)Vv.prop=0;queue=[];hello=script?0:t+.42;}
let hello=0;

function pose(x,y,tw,ln,stretch){
  const s=S,q=clamp(s.sq+stretch,.62,1.35),f=1/Math.sqrt(q);
  geek.position.set(x,y,0);geek.scale.set(f,q,f);geek.rotation.set(0,s.tw+tw,s.ln+ln);
  B.pel.position.set(s.px,.5+s.py,0);B.che.position.y=.2+s.py*.45;B.pel.rotation.set(s.cx*.3,s.cy*.35,s.cz*.35);B.che.rotation.set(s.cx,s.cy,s.cz);
  B.lL.rotation.set(-s.fL,0,s.kL);B.lR.rotation.set(-s.fR,0,s.kR);
  B.aL.rotation.set(0,s.Lf,-s.Lr);B.fL.rotation.set(0,s.Lg,-s.Lb);B.aR.rotation.set(0,-s.Rf,s.Rr);B.fR.rotation.set(0,-s.Rg,s.Rb);
  // Mikrofon bleibt aufrecht und neigt sich zum Mund
  B.fL.updateWorldMatrix(true,false);const wq=new THREE.Quaternion();B.fL.getWorldQuaternion(wq).invert();const gq=new THREE.Quaternion();geek.getWorldQuaternion(gq);
  mic.quaternion.copy(wq).multiply(gq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.12+s.hx*.3,0,-.42)));
  if(cup.visible){B.fR.updateWorldMatrix(true,false);const q=new THREE.Quaternion();B.fR.getWorldQuaternion(q).invert();cup.quaternion.copy(q).multiply(gq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(.1,-.25,cup.tilt||0)));}
  if(horn.visible)horn.quaternion.copy(wq).multiply(gq).multiply(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),V(horn.dx||.72,.16,.72).normalize()));
  head.rotation.set(s.hx-s.cx*.5,s.hy-s.cy*.4,s.hz-s.cz*.6);
  cap.rotation.set(clamp(s.capx,-.2,.2)*.6,0,clamp(s.capz,-.2,.2)*.6);cap.position.y=.215+clamp(s.capx,-.05,.25)*.12;stick.rotation.set(clamp(s.capx*2.2,-.45,.45),0,clamp(s.capz*2.2,-.45,.45));
  bow.wings[0].rotation.z=s.bow*.35;bow.wings[1].rotation.z=s.bow*.35;bow.rotation.z=-s.cz*.4;
  // Gesicht
  const bl=t-blinkT,b=bl<.05?bl/.05:bl<.09?1:bl<.17?1-(bl-.09)/.08:0;
  eyes.forEach(e=>{const cx=e.ex*.955+s.gx*1.15,cy=EY-.006+s.gy*1.15;e.p.set(disc(cx,cy,.074,.088));e.g1.set(disc(cx-.026,cy+.034,.026,.029));e.g2.set(disc(cx+.026,cy-.036,.0125,.014));});
  const up=clamp(Math.max(s.lid,b),0,1),lo=clamp(Math.max(s.low*.62,b*.3),0,.6);
  lids.forEach(l=>{const r=ER+.004,arc=u=>Math.sqrt(Math.max(0,1-u*u)),yU=u=>{const a=arc(u);return mix(1.0*a,-(.42)*a,up)-(1-up)*0;},yL=u=>{const a=arc(u);return mix(-a,-a*.38,lo/.6*1);};
    l.up.mesh.visible=l.upE.mesh.visible=up>.03;l.lo.mesh.visible=lo>.03;
    if(up>.03){l.up.set((u,v)=>[l.ex+u*r,EY+r*mix(arc(u),yU(u),v)]);l.upE.set((u,v)=>[l.ex+u*r*.97,EY+r*yU(u)-(v-.5)*.026]);}
    if(lo>.03)l.lo.set((u,v)=>[l.ex+u*r,EY+r*mix(-arc(u),yL(u),v)]);});
  const o=clamp(s.mo,.0,1.1),w=.118+.035*s.mw+.022*s.sm-.012*o,sm=s.sm,y0=-.262+.012*sm;
  const top=u=>y0+sm*.052*(u*u)-.012*(1-u*u)*sm+.012*o,h=u=>(.012+.152*o)*Math.pow(Math.max(0,1-u*u),.62),bot=u=>top(u)-h(u);
  const pd=.021;mouth.line.set((u,v)=>[u*(w+pd),mix(top(u)+pd*Math.min(1,.55+arcp(u)),bot(u)-pd*Math.min(1,.55+arcp(u)),v)]);
  mouth.hole.set((u,v)=>[u*w,mix(top(u),bot(u),v)]);mouth.hole.mesh.visible=o>.04;
  mouth.teeth.mesh.visible=o>.42;if(o>.42)mouth.teeth.set((u,v)=>[u*w*.8,top(u*.8)-v*Math.min(.03,h(u*.8)*.3)]);
  mouth.tongue.mesh.visible=o>.16;if(o>.16)mouth.tongue.set((u,v)=>{const q=u*.72,b2=bot(q),k=h(q)*.44*arcp(u);return[q*w,b2+k*v];});
  const sc=clamp(1-Math.abs(y)*.2,.3,1);shadow.position.set(x,.004,-.02);shadow.scale.set(1.12*sc,.46*sc,1);shadow.material.opacity=y<-.15?0:clamp(1-y*.42,.16,1);
}
const arcp=u=>Math.sqrt(Math.max(0,1-u*u));

function throwDice(){fx('wuerfel');const d=dice;d.on=true;d.rest=0;d.m.visible=true;d.m.scale.setScalar(1);geek.updateMatrixWorld(true);d.p.set(HA[0]-EL[0]+.12,HA[1]-EL[1]+.05,.1);B.fR.localToWorld(d.p);d.v.set(rnd(.05,.2),3.1,.35);d.r.set(rnd(0,6),rnd(0,6),rnd(0,6));d.w.set(rnd(8,13),rnd(6,10),rnd(7,12));}
function particles(dt){
  prop.rotation.y+=S.prop*dt*.75;const k=sst(12,34,S.prop);blur.material.opacity=k*.8;prop.children[0].visible=prop.children[1].visible=k<.95;
  dust.forEach(d=>{if(d.a>=d.L){d.m.visible=false;return;}d.a+=dt;const q=d.a/d.L;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;const dr=Math.exp(-3.2*dt);d.vx*=dr;d.vy*=dr;d.m.visible=q<1&&!reduce;d.m.position.set(d.x,d.y,d.z);d.m.scale.setScalar(Math.max(.001,d.s*(q<.25?easeOut(q/.25,2):1-Math.pow((q-.25)/.75,1.6))));});
  confetti.forEach(c=>{if(!c.m.visible)return;if((c.d-=dt)>0)return;const dr=Math.exp(-1.9*dt);c.vx*=dr;c.vz*=dr;c.vy=(c.vy+1.6)*Math.exp(-1.7*dt)-1.6-1.2*dt;c.x+=(c.vx+Math.sin(t*4+c.ph)*.35)*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.m.rotation.x+=c.w*dt;c.m.rotation.y+=c.w*.6*dt;c.m.position.set(c.x,c.y,c.z);if(c.y<.02)c.m.visible=false;});
  const d=dice;if(d.on){if(!d.rest){d.v.y-=9.8*dt;d.p.addScaledVector(d.v,dt);d.r.addScaledVector(d.w,dt);if(d.p.y<.19){d.p.y=.19;if(d.v.y<-1.4)puff(1,d.p.x,.35);d.v.y*=-.44;d.v.x*=.7;d.v.z*=.7;d.w.multiplyScalar(.6);if(Math.abs(d.v.y)<.55)d.rest=t;}}
    else{const Q=Math.PI/2,e=1-Math.exp(-13*dt);["x","y","z"].forEach(a=>d.r[a]+=(Math.round(d.r[a]/Q)*Q-d.r[a])*e);const a=t-d.rest-2.4;if(a>0){d.m.scale.setScalar(Math.max(.001,1+a*1.2-a*a*22));if(a>.26){d.m.visible=false;d.on=false;}}}
    d.m.position.copy(d.p);d.m.rotation.set(d.r.x,d.r.y,d.r.z);}
  meeples.forEach(p=>{if(!p.m.visible)return;if((p.d-=dt)>0)return;
    if(!p.land){p.vy-=11*dt;p.y+=p.vy*dt;p.rx+=p.wx*dt;p.rz+=p.wz*dt;if(p.y<=0){p.y=0;p.sv-=clamp(-p.vy*1.1,0,8);if(p.vy>-1.5){p.land=1;p.vy=0;}else{p.vy*=-.34;p.wx*=.3;p.wz*=.3;}}}
    else if(p.hopAt&&t>p.hopAt){p.vy=2.1*p.hopP+rnd(0,.5);p.hopAt=0;p.air=1;}
    if(p.air){p.vy-=11*dt;p.y+=p.vy*dt;if(p.y<=0&&p.vy<0){p.y=0;p.vy=0;p.air=0;p.sv-=4*(p.hopP||.5);if(p.hopN>1){p.hopN--;p.hopAt=t+.07;}else p.hopN=0;}}
    if(p.y<.02||p.land){const e=1-Math.exp(-9*dt),W=Math.PI*2;p.rx+=(Math.round(p.rx/W)*W-p.rx)*e;p.rz+=(Math.round(p.rz/W)*W+(p.land?Math.sin(t*1.9+p.ph)*.05:0)-p.rz)*e;}
    p.sv+=((1-p.sq)*420-p.sv*13)*dt;p.sq=clamp(p.sq+p.sv*dt,.6,1.3);const f=1/Math.sqrt(p.sq);
    p.m.position.set(p.x,p.y+.45*p.sq,p.z);p.m.scale.set(f,p.sq,f);p.m.rotation.set(p.rx,p.ry,p.rz);});
}
const SLOTS=[[.98,-.45],[1.27,-.8],[.97,-1.2],[1.42,-1.35],[1.18,-1.75]];
function reset(){
  resetSprings();t=0;phase="in";phaseT=0;ges=null;queue=[];talkEnd=syl=beat=0;blinkT=-9;nextBlink=1.2;idleP=null;landed=false;hello=0;py0=px0=lastVy=lastVx=0;spark.visible=false;dice.m.visible=false;dice.on=false;look=[0,0];
  dust.forEach(d=>{d.a=9;d.m.visible=false;});confetti.forEach(c=>c.m.visible=false);
  meeples.forEach((p,i)=>{const s=i%2?1:-1,q=SLOTS[(i>>1)%5];p.x=s*q[0];p.z=q[1];p.y=5.2+rnd(0,1.4);p.vy=0;p.d=(mode===0?1.0:.7)+i*.11+rnd(0,.08);p.rx=rnd(-2,2);p.rz=rnd(-3,3);p.ry=-s*rnd(.08,.3);p.wx=rnd(-5,5);p.wz=rnd(-6,6);p.land=p.air=0;p.hopAt=p.hopN=0;p.sq=1;p.sv=0;p.m.position.set(p.x,p.y+2,p.z);p.m.visible=!reduce&&!noFans;});
  if(mode===1)S.sq=1.1;
}
function advance(dt){
  if(reduce){phase="on";geek.visible=true;}
  if(hello&&t>=hello){hello=0;startGes("wave");talkEnd=Math.max(talkEnd,t+1.1);}
  if(script)while(script.length&&t>=script[0][0]){if(phase!=='on')break;const c=script.shift();if(c[1]==='talk')talkEnd=t+c[2];else startGes(c[1]);}
  if(t>nextBlink){if(phase==='on'&&!(ges&&(ges.n==='jump'||ges.n==='cheer'||ges.n==='hover')))blink();nextBlink=t+(Math.random()<.15?.3:rnd(2.6,5.2));}
  const n=Math.max(1,Math.ceil(dt/.0175));for(let i=0;i<n;i++)step(dt/n);
}
function frame(now){raf=requestAnimationFrame(frame);const dt=clamp((now-last)/1000,.001,.07);last=now;if(!reduce)advance(dt);R.render(scene,cam);
  // schwacher Rechner: lieber etwas weniger Aufloesung als Ruckeln
  slow=mix(slow,dt,.03);if(lvl<3&&t>1.5&&slow>.026){lvl++;slow=.016;if(lvl===2){sun.castShadow=false;}else R.setPixelRatio(lvl===1?1:.75);const e=R.domElement.parentElement;if(e)fit(R,cam,e);}}
let slow=.016,lvl=0;

/* ================= Nachrichtenwuerfel ================= */
let CR=null,cscene,ccam,cube,craf=0,ct0=0,clast=0,cT=0,cA=0,cV=0;
function cubeFace(txt,bg,fg,sub){
  const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");
  g.fillStyle=bg;g.fillRect(0,0,256,256);
  g.fillStyle="rgba(255,255,255,.16)";for(let y=8;y<256;y+=16)for(let x=(y/16%2)*8;x<256;x+=16){g.beginPath();g.arc(x,y,3,0,7);g.fill();}
  g.strokeStyle="#16324f";g.lineWidth=14;g.strokeRect(7,7,242,242);
  g.font="400 "+(sub?80:86)+"px Bangers, Impact, sans-serif";g.textAlign="center";g.textBaseline="middle";
  g.lineWidth=14;g.strokeStyle="#16324f";g.lineJoin="round";g.strokeText(txt,128,sub?112:132);g.fillStyle=fg;g.fillText(txt,128,sub?112:132);
  if(sub){g.font="400 40px Bangers, Impact, sans-serif";g.lineWidth=8;g.strokeText(sub,128,190);g.fillStyle="#fff";g.fillText(sub,128,190);}
  const tx=new THREE.CanvasTexture(c);tx.anisotropy=4;return new THREE.MeshBasicMaterial({map:tx});
}

function buildCube(){
  cscene=new THREE.Scene();ccam=new THREE.PerspectiveCamera(30,1,.1,20);ccam.position.set(0,.35,4.2);ccam.lookAt(0,0,0);
  const h=new Date().getHours();
  const m=[cubeFace("NEWS!","#ff5a5a","#ffd23f"),cubeFace(String(h).padStart(2,"0")+":00","#3ec1f3","#ffd23f","UHR"),cubeFace("LIVE","#16324f","#ff5a5a"),cubeFace("GEEK","#ffd23f","#3ec1f3","REPORT"),cubeFace("★","#a46bff","#ffd23f"),cubeFace("18h","#7cc000","#fff","MARATHON")];
  const geo=new THREE.BoxGeometry(1.5,1.5,1.5);cube=new THREE.Group();cscene.add(cube);
  cube.add(new THREE.Mesh(geo,[m[1],m[3],m[4],m[5],m[0],m[2]]));const o=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:INK,side:THREE.BackSide}));o.scale.setScalar(1.06);cube.add(o);
}
function cubeStep(dt,tt){const n=Math.max(1,Math.ceil(dt/.009)),h=dt/n;for(let i=0;i<n;i++){cV+=((cT-cA)*95-cV*11)*h;cA+=cV*h;}
  const pop=tt<1?1-Math.exp(-6*tt)*Math.cos(tt*13):1;cube.scale.setScalar(Math.max(.01,pop*(1-Math.min(.12,Math.abs(cV)*.012))));
  cube.rotation.set(reduce?0:-.18+Math.sin(tt*.8)*.07,cA+(reduce?0:Math.sin(tt*1.1)*.16),clamp(cV*.018,-.14,.14));}
function cubeFrame(now){craf=requestAnimationFrame(cubeFrame);const dt=clamp((now-clast)/1000,.001,.07);clast=now;cubeStep(dt,(now-ct0)/1000);CR.render(cscene,ccam);}

function makeRenderer(sh){const r=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"});r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));if(sh){r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;}return r;}
function fit(r,c,el){const w=el.clientWidth||300,h=el.clientHeight||375;r.setSize(w,h,false);c.aspect=w/h;c.updateProjectionMatrix();}

window.Geek3D={
  ok(){if(R)return true;try{if(!window.THREE)return false;R=makeRenderer(true);resetSprings();buildGeek();return true;}catch(err){R=null;return false;}},
  mount(el,opts){
    if(!this.ok()||!el)return;
    reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.appendChild(R.domElement);R.domElement.style.cssText="width:100%;height:100%;display:block";fit(R,cam,el);
    const hh=new Date().getHours();mode=(opts&&opts.mode!=null)?opts.mode:hh%3;actIdx=hh;const O=opts||{};hold=O.hold||null;noFans=!!O.noFans;side=O.side||1;script=O.acts?O.acts.slice():null;mic.visible=!O.prop||O.prop==='mic'||!!O.mic;cup.visible=O.prop==='cup';cup.tilt=O.tilt||0;horn.visible=O.prop==='horn';
    const cv=O.view||[1.8,1.47,8.75];cam.position.set(cv[3]||0,cv[0],cv[2]);cam.lookAt(cv[3]||0,cv[1],0);reset();
    if(reduce){phase="on";Object.assign(S,MICP,DOWN);pose(0,0,0,0,0);}else step(.001);
    cancelAnimationFrame(raf);last=performance.now();if(!(opts&&opts.manual))raf=requestAnimationFrame(frame);
  },
  say(ms,n){const len=n&&n.t?clamp(900+n.t.length*48,1700,4600):ms;talkEnd=Math.max(talkEnd,t+.12)+len/1000;const a=actFor(n);if(phase==="on"&&!ges)startGes(a);else if(queue.length<1)queue.push(a);Cube3D.flip();},
  act(n){if(phase==="on")startGes(n);},
  leave(){phase="out";phaseT=0;ges=null;spark.visible=false;talkEnd=0;hello=0;},
  stop(){cancelAnimationFrame(raf);raf=0;},
  _step(dt){advance(dt);},_draw(){R.render(scene,cam);return R.domElement;},_talk(s){talkEnd=t+s;}
};
let cubeHour=-1;
window.Cube3D={
  mount(el){
    if(!window.THREE||!el)return false;
    try{if(!CR)CR=makeRenderer();if(cubeHour!==new Date().getHours()){cubeHour=new Date().getHours();buildCube();}}catch(e){CR=null;return false;}
    reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.appendChild(CR.domElement);CR.domElement.style.cssText="width:100%;height:100%;display:block";fit(CR,ccam,el);
    cancelAnimationFrame(craf);ct0=clast=performance.now();cT=0;cA=-Math.PI*1.5;cV=0;craf=requestAnimationFrame(cubeFrame);return true;
  },
  flip(){if(CR)cT-=Math.PI/2;},
  stop(){cancelAnimationFrame(craf);craf=0;}
};
})();
