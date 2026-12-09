/* Boardgamegeek 2A als 3D-Comicfigur (three.js r128, Toon-Shading + Konturen)
   Auftritt per Propeller-Landung, Meeple-Regen, Reden, Winken, Abflug.
   Dazu ein 3D-Nachrichtenwuerfel fuer den Kopf der Stunden-News. */
(function(){
const INK=0x16324f, SKY=0x3ec1f3, SKYD=0x2297d8, RED=0xff5a5a, YEL=0xffd23f, WHITE=0xffffff, MOUTH=0x7a1530, TONGUE=0xff7a90;
// Koerper von 2A ohne Winkarm (Arm wird extra gebaut), Koordinaten wie im SVG (translate 30 74)
const BODY="M100 8C124 8 134 26 134 42C134 56 126 64 122 68C148 72 190 82 190 104C190 116 172 116 156 112C148 110 144 116 148 128L168 200C172 210 164 212 156 212L118 212C112 212 108 208 106 200L100 184L94 200C92 208 88 212 82 212L44 212C36 212 28 210 32 200L52 128C57 112 64 84 78 68C74 64 66 56 66 42C66 26 76 8 100 8Z";
const MEEPLE="M100 18C122 18 132 34 132 50C132 64 124 72 120 76C144 80 184 90 184 110C184 122 168 122 152 118C144 116 140 122 144 134L164 206C168 216 160 218 152 218L116 218C110 218 106 214 104 206C103 200 97 200 96 206C94 214 90 218 84 218L48 218C40 218 32 216 36 206L56 134C60 122 56 116 48 118C32 122 16 122 16 110C16 90 56 80 80 76C76 72 68 64 68 50C68 34 78 18 100 18";
const X=x=>(x-130)/100, Y=y=>(286-y)/100;           // SVG -> Welt (Fuesse auf y=0)

function pathShape(d,fx,fy){
  const s=new THREE.Shape(),tk=d.match(/[MCLZ]|-?[\d.]+/g);let i=0,c;
  const p=()=>[fx(+tk[i++]),fy(+tk[i++])];
  while(i<tk.length){if(/[MCLZ]/.test(tk[i])){c=tk[i++];if(c==="Z")continue;}
    if(c==="M")s.moveTo(...p());else if(c==="L")s.lineTo(...p());
    else if(c==="C"){const a=p(),b=p(),e=p();s.bezierCurveTo(...a,...b,...e);}}
  return s;
}
let GRAD=null;
function toon(color,emissive){
  if(!GRAD){GRAD=new THREE.DataTexture(new Uint8Array([110,110,110,255,190,190,190,255,255,255,255,255]),3,1,THREE.RGBAFormat);GRAD.minFilter=GRAD.magFilter=THREE.NearestFilter;GRAD.needsUpdate=true;}
  return new THREE.MeshToonMaterial({color,gradientMap:GRAD,emissive:emissive||0x000000});
}
const ink=()=>new THREE.MeshBasicMaterial({color:INK,side:THREE.BackSide});
function part(geo,color,line){const m=new THREE.Mesh(geo,toon(color));if(line){const o=new THREE.Mesh(geo,ink());o.scale.setScalar(1+line);m.add(o);}return m;}

/* ================= Geek ================= */
let R=null,scene,cam,geek,body,arm,head,mouth,mouthBase,prop,eyes=[],pupils=[],glint=[],shadow,meeples=[],raf=0,t0=0,last=0,
    talkUntil=0,hopAt=-9,waveAt=-9,nextBlink=2,nextWave=7,reduce=false,leaving=-1;

function buildGeek(){
  scene=new THREE.Scene();
  cam=new THREE.PerspectiveCamera(28,.8,.1,60);cam.position.set(0,1.5,6.9);cam.lookAt(0,1.22,0);
  scene.add(new THREE.AmbientLight(0xffffff,.3));
  const sun=new THREE.DirectionalLight(0xffffff,.66);sun.position.set(-3,5,6);scene.add(sun);
  const rim=new THREE.DirectionalLight(0xbfe9ff,.35);rim.position.set(4,2,-3);scene.add(rim);

  geek=new THREE.Group();scene.add(geek);
  // Koerper
  const D=.46,ex={depth:D,bevelEnabled:true,bevelThickness:.08,bevelSize:.07,bevelSegments:5,curveSegments:20};
  const shp=pathShape(BODY,x=>X(x+30),y=>Y(y+74));
  body=new THREE.Mesh(new THREE.ExtrudeGeometry(shp,ex).translate(0,0,-D/2),toon(SKY));
  const hull=new THREE.Mesh(new THREE.ExtrudeGeometry(shp,{...ex,bevelThickness:.12,bevelSize:.12}).translate(0,0,-D/2),ink());
  geek.add(body,hull);
  const F=D/2+.08;
  // Winkarm mit Drehpunkt an der Schulter
  arm=new THREE.Group();arm.position.set(X(92),Y(172),0);geek.add(arm);
  const cv=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(X(74)-X(92),Y(160)-Y(172),.02),new THREE.Vector3(X(58)-X(92),Y(136)-Y(172),.05),new THREE.Vector3(X(55)-X(92),Y(122)-Y(172),.06)]);
  const tube=part(new THREE.TubeGeometry(cv,24,.12,14,false),SKY,.0);arm.add(tube);
  const tubeO=new THREE.Mesh(new THREE.TubeGeometry(cv,24,.155,14,false),ink());arm.add(tubeO);
  const hand=part(new THREE.SphereGeometry(.15,20,16),SKY,.22);hand.position.copy(cv.getPoint(1));arm.add(hand);
  // Kopf
  head=new THREE.Group();head.position.set(0,Y(106),.02);geek.add(head);
  head.add(part(new THREE.SphereGeometry(.54,40,30),SKY,.09));
  // Muetze: rote Kuppel, gelbes Mittelpanel, blaue Krempe
  const cap=new THREE.Group();cap.position.y=Y(80)-Y(106);head.add(cap);
  const dome=part(new THREE.SphereGeometry(.5,40,20,0,Math.PI*2,0,Math.PI/2),RED,.06);dome.scale.set(1,1.02,1);cap.add(dome);
  const panel=new THREE.Mesh(new THREE.SphereGeometry(.506,40,20,Math.PI*.37,Math.PI*.26,0,Math.PI/2),toon(YEL));panel.scale.set(1,1.02,1);cap.add(panel);
  const brim=part(new THREE.CylinderGeometry(.535,.55,.12,48),SKY,.12);brim.position.y=.02;cap.add(brim);
  const stick=part(new THREE.CylinderGeometry(.028,.028,.16,10),INK,0);stick.position.y=.58;cap.add(stick);
  prop=new THREE.Group();prop.position.y=.67;cap.add(prop);
  [[YEL,1],[RED,-1]].forEach(([c,s])=>{const b=part(new THREE.SphereGeometry(.17,20,10),c,.14);b.scale.set(1,.16,.42);b.position.x=s*.17;b.rotation.x=s*.25;prop.add(b);});
  prop.add(part(new THREE.SphereGeometry(.05,12,10),WHITE,.3));
  // Brille + Augen
  [-.18,.18].forEach((x,i)=>{
    const g=new THREE.Group();g.position.set(x,-.02,.525);g.lookAt(x*2.4,-.04,2.2);head.add(g);
    const w=new THREE.Mesh(new THREE.CircleGeometry(.165,32),new THREE.MeshBasicMaterial({color:WHITE}));g.add(w);eyes.push(w);
    const r=new THREE.Mesh(new THREE.TorusGeometry(.17,.032,12,40),toon(INK));g.add(r);
    const p=new THREE.Mesh(new THREE.CircleGeometry(.075,24),new THREE.MeshBasicMaterial({color:INK}));p.scale.y=1.22;p.position.set(.01,-.01,.012);g.add(p);pupils.push(p);
    const gl=new THREE.Mesh(new THREE.CircleGeometry(.028,12),new THREE.MeshBasicMaterial({color:WHITE}));gl.position.set(-.02,.035,.02);g.add(gl);glint.push(gl);
  });
  const bridge=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.06,8),toon(INK));bridge.rotation.z=Math.PI/2;bridge.position.set(0,-.02,.56);head.add(bridge);
  // Mund
  mouthBase=new THREE.Group();mouthBase.position.set(0,-.27,.475);mouthBase.rotation.x=-.5;head.add(mouthBase);
  const smile=new THREE.Shape();smile.moveTo(-.13,0);smile.quadraticCurveTo(0,-.2,.13,0);smile.quadraticCurveTo(0,-.05,-.13,0);
  mouth=new THREE.Mesh(new THREE.ExtrudeGeometry(smile,{depth:.03,bevelEnabled:false,curveSegments:16}),new THREE.MeshBasicMaterial({color:MOUTH}));mouthBase.add(mouth);
  const tongue=new THREE.Shape();tongue.moveTo(-.06,-.085);tongue.quadraticCurveTo(0,-.14,.06,-.085);tongue.quadraticCurveTo(0,-.07,-.06,-.085);
  const tg=new THREE.Mesh(new THREE.ShapeGeometry(tongue),new THREE.MeshBasicMaterial({color:TONGUE}));tg.position.z=.032;mouth.add(tg);
  const mline=new THREE.Mesh(new THREE.ExtrudeGeometry(smile,{depth:.02,bevelEnabled:false,curveSegments:16}),new THREE.MeshBasicMaterial({color:INK}));mline.scale.set(1.12,1.2,1);mline.position.z=-.012;mouth.add(mline);
  // Fliege
  const bow=new THREE.Group();bow.position.set(0,Y(166),F+.02);geek.add(bow);
  [-1,1].forEach(s=>{const w=part(new THREE.ConeGeometry(.12,.2,4),RED,.14);w.rotation.z=-s*Math.PI/2;w.rotation.y=Math.PI/4;w.scale.set(1,1,.45);w.position.x=s*.1;bow.add(w);});
  bow.add(part(new THREE.SphereGeometry(.05,14,12),RED,.25));
  // Schatten
  shadow=new THREE.Mesh(new THREE.CircleGeometry(1,40),new THREE.MeshBasicMaterial({color:INK,transparent:true,opacity:.22}));
  shadow.rotation.x=-Math.PI/2;shadow.scale.set(1,.32,1);shadow.position.y=.005;scene.add(shadow);
  // Meeple-Regen im Hintergrund
  const mshape=pathShape(MEEPLE,x=>(x-100)/100*.42,y=>(218-y)/100*.42);
  const mgeo=new THREE.ExtrudeGeometry(mshape,{depth:.14,bevelEnabled:true,bevelThickness:.03,bevelSize:.025,bevelSegments:2,curveSegments:8}).center();
  const cols=[0xff5a5a,0xffd23f,0x7cc000,0xa46bff,0xffffff,0xff9f1c,0x3ec1f3];
  for(let i=0;i<16;i++){const m=part(mgeo,cols[i%cols.length],.1);scene.add(m);meeples.push({m,x:0,y:0,z:0,vy:0,rx:0,ry:0,rz:0,vr:0,delay:0,land:false});}
}
function resetMeeples(){
  meeples.forEach((p,i)=>{const side=i%2?1:-1;p.x=side*(.95+Math.random()*1.05);p.z=-.5-Math.random()*1.6;p.y=6+Math.random()*3;p.vy=0;p.delay=.25+i*.09+Math.random()*.2;
    p.rx=Math.random()*6;p.ry=Math.random()*6;p.rz=Math.random()*6;p.vr=4+Math.random()*6;p.land=false;p.m.position.set(p.x,p.y,p.z);p.m.visible=!reduce;});
}
const easeOutBack=x=>{const c=1.6;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
function frame(now){
  raf=requestAnimationFrame(frame);
  const t=(now-t0)/1000,dt=Math.min(.05,(now-last)/1000);last=now;
  // Auftritt: Propeller-Landung von oben, am Ende kleiner Federsprung
  let y=0,sq=1;
  if(!reduce){
    const L=1.6;
    if(t<L){const k=t/L,e=1-Math.pow(1-k,3);y=(1-e)*4.2+Math.sin(k*Math.PI*3)*.12*(1-k);}
    else if(t<L+.45){const k=(t-L)/.45;sq=1-Math.sin(k*Math.PI)*.12;}
    y+=t>L?Math.sin((t-L)*2.4)*.035:0;
    const h=t-hopAt;if(h>0&&h<.5)y+=Math.sin(h/.5*Math.PI)*.2;
    if(leaving>=0){const k=(now-leaving)/1000;y+=k*k*5;}
  }
  geek.position.y=y;geek.scale.set(1+(1-sq)*.6,sq,1+(1-sq)*.6);
  geek.rotation.y=reduce?0:Math.sin(t*.6)*.28+(t<1.6?(1-t/1.6)*Math.PI*1.5:0);
  geek.rotation.z=reduce?0:Math.sin(t*1.2)*.03;
  shadow.scale.set(Math.max(.25,1-y*.18),.32*Math.max(.25,1-y*.18),1);shadow.material.opacity=Math.max(.05,.22-y*.04);
  // Propeller: schnell beim Fliegen, gemuetlich am Boden
  const fly=t<1.8||leaving>=0;prop.rotation.y+=dt*(reduce?0:fly?38:7);
  // Winken
  const w=t-waveAt;let wa=0;
  if(!reduce&&w>0&&w<1.6)wa=Math.sin(w/1.6*Math.PI)*(.35+Math.sin(w*14)*.25);
  if(!reduce&&t>nextWave){waveAt=t;nextWave=t+9+Math.random()*6;}
  arm.rotation.z=wa;
  // Blinzeln
  if(t>nextBlink){const b=t-nextBlink;const s=b<.16?1-Math.sin(b/.16*Math.PI)*.92:1;eyes.forEach(m=>m.scale.y=s);pupils.forEach(p=>p.scale.y=1.22*s);if(b>.16)nextBlink=t+2.2+Math.random()*3;}
  pupils.forEach((p,i)=>{p.position.x=.01+Math.sin(t*.8)*.025;p.position.y=-.01+Math.cos(t*.55)*.015;});
  // Reden
  const talking=now<talkUntil&&!reduce;
  const target=talking?.6+.9*Math.abs(Math.sin(t*15)*Math.sin(t*6.3+1)):1;
  mouthBase.scale.y+=((talking?target:1)-mouthBase.scale.y)*Math.min(1,dt*22);
  head.rotation.x=talking?Math.sin(t*7)*.04:0;head.rotation.z=talking?Math.sin(t*3.1)*.05:0;
  // Meeples
  meeples.forEach(p=>{if(!p.m.visible)return;if(t<p.delay)return;
    if(!p.land){p.vy-=dt*14;p.y+=p.vy*dt;p.rx+=p.vr*dt;p.rz+=p.vr*.7*dt;
      if(p.y<.27){p.y=.27;if(Math.abs(p.vy)<1.6){p.land=true;}else{p.vy=-p.vy*.38;p.vr*=.5;}}}
    else{p.rx+=(Math.round(p.rx/(Math.PI*2))*Math.PI*2-p.rx)*Math.min(1,dt*6);p.rz+=(Math.round(p.rz/(Math.PI*2))*Math.PI*2-p.rz)*Math.min(1,dt*6);}
    p.m.position.set(p.x,p.y,p.z);p.m.rotation.set(p.rx,p.ry,p.rz);});
  R.render(scene,cam);
}

/* ================= Nachrichtenwuerfel ================= */
let CR=null,cscene,ccam,cube,craf=0,ct0=0,cTarget=0,cAngle=0;
function face(txt,bg,fg,sub){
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
  const mats=[face("NEWS!","#ff5a5a","#ffd23f"),face(String(h).padStart(2,"0")+":00","#3ec1f3","#ffd23f","UHR"),face("LIVE","#16324f","#ff5a5a"),
              face("GEEK","#ffd23f","#3ec1f3","REPORT"),face("★","#a46bff","#ffd23f"),face("18h","#7cc000","#fff","MARATHON")];
  const geo=new THREE.BoxGeometry(1.5,1.5,1.5);
  cube=new THREE.Group();cscene.add(cube);
  const m=new THREE.Mesh(geo,[mats[1],mats[3],mats[4],mats[5],mats[0],mats[2]]);cube.add(m);
  const o=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:INK,side:THREE.BackSide}));o.scale.setScalar(1.06);cube.add(o);
}
function cubeFrame(now){
  craf=requestAnimationFrame(cubeFrame);const t=(now-ct0)/1000;
  cAngle+=(cTarget-cAngle)*.09;
  cube.rotation.y=cAngle+(reduce?0:Math.sin(t*1.1)*.18);cube.rotation.x=reduce?0:-.18+Math.sin(t*.8)*.08;
  const pop=t<.8&&!reduce?easeOutBack(t/.8):1;cube.scale.setScalar(Math.max(.01,pop));
  CR.render(cscene,ccam);
}

function makeRenderer(){const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));return r;}
function fit(r,c,el){const w=el.clientWidth||300,h=el.clientHeight||375;r.setSize(w,h,false);c.aspect=w/h;c.updateProjectionMatrix();}

window.Geek3D={
  ok(){
    if(R)return true;
    try{if(!window.THREE)return false;R=makeRenderer();buildGeek();return true;}catch(err){R=null;return false;}
  },
  mount(el){
    if(!this.ok()||!el)return;
    reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.appendChild(R.domElement);R.domElement.style.cssText="width:100%;height:100%;display:block";fit(R,cam,el);
    cancelAnimationFrame(raf);t0=last=performance.now();nextBlink=2.4;nextWave=2.2;waveAt=-9;hopAt=-9;talkUntil=0;leaving=-1;resetMeeples();
    raf=requestAnimationFrame(frame);
  },
  say(ms){const now=performance.now();talkUntil=Math.max(talkUntil,now)+ms;hopAt=(now-t0)/1000;if(Math.random()<.5)waveAt=(now-t0)/1000+.2;Cube3D.flip();},
  leave(){leaving=performance.now();},
  stop(){cancelAnimationFrame(raf);raf=0;}
};
window.Cube3D={
  mount(el){
    if(!window.THREE||!el)return false;
    try{if(!CR){CR=makeRenderer();buildCube();}}catch(e){CR=null;return false;}
    reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.appendChild(CR.domElement);CR.domElement.style.cssText="width:100%;height:100%;display:block";fit(CR,ccam,el);
    cancelAnimationFrame(craf);ct0=performance.now();cTarget=0;cAngle=-Math.PI*1.5;craf=requestAnimationFrame(cubeFrame);return true;
  },
  flip(){if(CR)cTarget-=Math.PI/2;},
  stop(){cancelAnimationFrame(craf);craf=0;}
};
})();
