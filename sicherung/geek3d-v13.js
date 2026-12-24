/* Boardgamegeek 2A als 3D-Comicfigur (three.js r128, Toon-Shading + Konturen)
   Auftritt per Propeller-Landung, Meeple-Regen, Reden, Winken, Abflug.
   Dazu ein 3D-Nachrichtenwuerfel fuer den Kopf der Stunden-News. */
(function(){
const INK=0x16324f, SKY=0x3ec1f3, RED=0xff5a5a, YEL=0xffd23f, WHITE=0xffffff, MOUTH=0x7a1530, TONGUE=0xff7a90;
const LINE=.034;                                   // einheitliche Konturstaerke
// Rumpf von 2A ohne Arme (Arme kommen extra), lokale SVG-Koordinaten (+30/+74 = 2A-Raum)
const TORSO="M100 8C124 8 134 26 134 42C134 56 126 64 122 68C134 71 142 80 145 94C147 106 147 116 148 128L168 200C172 210 164 212 156 212L118 212C112 212 108 208 106 200L100 184L94 200C92 208 88 212 82 212L44 212C36 212 28 210 32 200L52 128C53 116 53 106 55 94C58 80 66 71 78 68C74 64 66 56 66 42C66 26 76 8 100 8Z";
const MEEPLE="M100 18C122 18 132 34 132 50C132 64 124 72 120 76C144 80 184 90 184 110C184 122 168 122 152 118C144 116 140 122 144 134L164 206C168 216 160 218 152 218L116 218C110 218 106 214 104 206C103 200 97 200 96 206C94 214 90 218 84 218L48 218C40 218 32 216 36 206L56 134C60 122 56 116 48 118C32 122 16 122 16 110C16 90 56 80 80 76C76 72 68 64 68 50C68 34 78 18 100 18";
const X=x=>(x-130)/100, Y=y=>(286-y)/100;           // 2A-SVG -> Welt (Fuesse auf y=0)

function pathShape(d,fx,fy){
  const s=new THREE.Shape(),tk=d.match(/[MCLZ]|-?[\d.]+/g);let i=0,c;
  const p=()=>[fx(+tk[i++]),fy(+tk[i++])];
  while(i<tk.length){if(/[MCLZ]/.test(tk[i])){c=tk[i++];if(c==="Z")continue;}
    if(c==="M")s.moveTo(...p());else if(c==="L")s.lineTo(...p());
    else if(c==="C"){const a=p(),b=p(),e=p();s.bezierCurveTo(...a,...b,...e);}}
  return s;
}
let GRAD=null;
function toon(color){
  if(!GRAD){GRAD=new THREE.DataTexture(new Uint8Array([120,120,120,255,178,178,178,255,228,228,228,255,255,255,255,255]),4,1,THREE.RGBAFormat);GRAD.minFilter=GRAD.magFilter=THREE.NearestFilter;GRAD.needsUpdate=true;}
  return new THREE.MeshToonMaterial({color,gradientMap:GRAD});
}
const INKM=()=>new THREE.MeshBasicMaterial({color:INK,side:THREE.BackSide});
const flat=(c,lvl)=>new THREE.MeshBasicMaterial({color:c,polygonOffset:true,polygonOffsetFactor:-1-lvl,polygonOffsetUnits:-4-4*lvl});
// Kugel mit Kontur (Kontur = etwas groessere Rueckseiten-Kugel)
function ball(r,color,seg){const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.SphereGeometry(r,seg||32,Math.round((seg||32)*.75)),toon(color)));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r+LINE,seg||32,Math.round((seg||32)*.75)),INKM()));return g;}
// Kapsel von a nach b (lokal), Radius r, mit Kontur
function capsule(a,b,r,color){
  const g=new THREE.Group(),d=new THREE.Vector3().subVectors(b,a),L=d.length();
  const body=new THREE.Group();body.position.copy(a);body.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());g.add(body);
  const cyl=(rr,m)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr,L,28,1,true),m);c.position.y=L/2;return c;};
  body.add(cyl(r,toon(color)),cyl(r+LINE,INKM()));
  [0,L].forEach(y=>{const s=ball(r,color,28);s.position.y=y;body.add(s);});
  return g;
}

/* Gesichts-Aufkleber: flache 2D-Form wird auf die Kopfkugel projiziert (sauber anliegend) */
const RH=.54;
function decal(geo,off,color,lvl){
  const base=Float32Array.from(geo.attributes.position.array);
  const m=new THREE.Mesh(geo,flat(color,lvl||0));
  const d={mesh:m,set(sx,sy,dx,dy,cx,cy){
    const a=geo.attributes.position.array,R=RH+off;
    for(let i=0;i<a.length;i+=3){
      const x=cx+(base[i]-cx)*sx+dx,y=cy+(base[i+1]-cy)*sy+dy,z=Math.sqrt(Math.max(.0001,R*R-x*x-y*y)),k=R/Math.sqrt(x*x+y*y+z*z);
      a[i]=x*k;a[i+1]=y*k;a[i+2]=z*k;}
    geo.attributes.position.needsUpdate=true;geo.computeBoundingSphere();}};
  d.set(1,1,0,0,0,0);return d;
}
function circ(r,cx,cy,sx,sy,seg){const g=new THREE.RingGeometry(0,r,seg||48,8);g.scale(sx||1,sy||1,1);g.translate(cx,cy,0);return g;}
function ring(r1,r2,cx,cy){const g=new THREE.RingGeometry(r1,r2,64,3);g.translate(cx,cy,0);return g;}

/* ================= Geek ================= */
let R=null,scene,cam,geek,head,armL,elbowL,armR,prop,eyeW=[],eyeP=[],eyeG=[],mouthD,tongueD,shadow,meeples=[],raf=0,t0=0,last=0,
    talkUntil=0,talkMix=0,act=null,entrance='heli',exitMode='fly',dice=null,confetti=[],spark=null,actIdx=0,body0=null,hopAt=-9,waveAt=-9,nextBlink=2,nextWave=7,reduce=false,leaving=-1,mouthOpen=0;
const EYES=[{x:-.18,y:-.02,px:-.17,py:-.03},{x:.18,y:-.02,px:.19,py:-.03}];

function buildGeek(){
  scene=new THREE.Scene();
  cam=new THREE.PerspectiveCamera(26,.8,.1,60);cam.position.set(0,1.55,7.6);cam.lookAt(0,1.32,0);
  scene.add(new THREE.HemisphereLight(0xffffff,0x9fd7f0,.38));
  const sun=new THREE.DirectionalLight(0xffffff,.62);sun.position.set(-3,5,6);scene.add(sun);
  const rim=new THREE.DirectionalLight(0xffffff,.22);rim.position.set(4,3,-4);scene.add(rim);

  geek=new THREE.Group();scene.add(geek);
  const lift=new THREE.Group();lift.position.y=.1;geek.add(lift);body0=lift;
  // Rumpf: weich gepolstert extrudiert
  const D=.36,bt=.2,bs=.07;
  const shp=pathShape(TORSO,x=>X(x+30),y=>Y(y+74));
  const ex=(t,s)=>({depth:D,bevelEnabled:true,bevelThickness:t,bevelSize:s,bevelSegments:8,curveSegments:28});
  lift.add(new THREE.Mesh(new THREE.ExtrudeGeometry(shp,ex(bt,bs)).translate(0,0,-D/2),toon(SKY)));
  lift.add(new THREE.Mesh(new THREE.ExtrudeGeometry(shp,ex(bt+LINE,bs+LINE)).translate(0,0,-D/2),INKM()));
  const FZ=D/2+bt;
  // Arme als eigene Teile mit exakt der 2A-Silhouette, gleiche Polsterung wie der Rumpf (keine Naht sichtbar)
  const armPiece=(d,px,py)=>{const g=new THREE.Group();g.position.set(X(px+30),Y(py+74),0);lift.add(g);
    const sh=pathShape(d,x=>X(x+30)-X(px+30),y=>Y(y+74)-Y(py+74));
    const ab=.045,at=.17;g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh,ex(at,ab)).translate(0,0,-D/2),toon(SKY)));
    g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh,ex(at+LINE,ab+LINE)).translate(0,0,-D/2),INKM()));return g;};
  armR=armPiece("M118 72C148 72 190 82 190 104C190 116 172 116 156 112C150 110 146 112 144 118C140 128 124 124 120 106C117 92 116 80 118 72Z",146,116);
  armL=armPiece("M82 72C64 76 52 72 48 60C46 53 46 46 41 42C34 36 24 40 21 49C18 58 21 68 25 80C32 100 44 114 56 118C68 122 84 114 88 100C92 88 88 76 82 72Z",58,114);
  elbowL=new THREE.Group();
  // Fliege
  const bow=new THREE.Group();bow.position.set(0,Y(166),FZ+.005);lift.add(bow);
  const wing=new THREE.Shape();wing.moveTo(0,0);wing.lineTo(-.17,.09);wing.quadraticCurveTo(-.215,0,-.17,-.09);wing.lineTo(0,0);
  const wex={depth:.04,bevelEnabled:true,bevelThickness:.02,bevelSize:.015,bevelSegments:3,curveSegments:16};
  const wexO={...wex,bevelThickness:.02+LINE*.7,bevelSize:.015+LINE*.7};
  [1,-1].forEach(s=>{const w=new THREE.Mesh(new THREE.ExtrudeGeometry(wing,wex),toon(RED));const o=new THREE.Mesh(new THREE.ExtrudeGeometry(wing,wexO),INKM());
    const g=new THREE.Group();g.add(w,o);g.scale.x=s;bow.add(g);});
  const knot=ball(.045,RED,20);knot.position.z=.06;bow.add(knot);
  // Kopf
  head=new THREE.Group();head.position.set(0,Y(106),.02);lift.add(head);
  head.add(ball(RH,SKY,56));
  // Gesicht als Aufkleber
  const extra=[];
  EYES.forEach(e=>{
    eyeW.push(decal(circ(.165,e.x,e.y),.008,WHITE,0));
    extra.push(decal(ring(.16,.205,e.x,e.y),.011,INK,1));
    eyeP.push(decal(circ(.072,e.px,e.py,1,1.22,36),.012,INK,2));
    eyeG.push(decal(circ(.028,e.px-.025,e.py+.035,1,1,20),.015,WHITE,3));
  });
  const br=new THREE.PlaneGeometry(.05,.03);br.translate(0,-.02,0);extra.push(decal(br,.011,INK,1));
  const ms=new THREE.Shape();ms.moveTo(-.13,-.25);ms.quadraticCurveTo(0,-.43,.13,-.25);ms.quadraticCurveTo(0,-.30,-.13,-.25);
  const msO=new THREE.Shape();msO.moveTo(-.155,-.235);msO.quadraticCurveTo(0,-.47,.155,-.235);msO.quadraticCurveTo(0,-.275,-.155,-.235);
  const mo=decal(new THREE.ShapeGeometry(msO,24),.008,INK,0);mouthD=[mo,decal(new THREE.ShapeGeometry(ms,24),.011,MOUTH,1)];
  const tg=new THREE.Shape();tg.moveTo(-.07,-.33);tg.quadraticCurveTo(0,-.38,.07,-.33);tg.quadraticCurveTo(0,-.31,-.07,-.33);
  tongueD=decal(new THREE.ShapeGeometry(tg,20),.014,TONGUE,2);
  [...eyeW,...eyeP,...eyeG,...mouthD,tongueD,...extra].forEach(d=>head.add(d.mesh));
  // Muetze
  const cap=new THREE.Group();cap.position.y=.28;head.add(cap);
  const domeG=new THREE.SphereGeometry(.465,48,24,0,Math.PI*2,0,Math.PI/2);
  const dome=new THREE.Mesh(domeG,toon(RED));dome.scale.y=1.12;cap.add(dome);
  const domeO=new THREE.Mesh(new THREE.SphereGeometry(.465+LINE,48,24,0,Math.PI*2,0,Math.PI/2),INKM());domeO.scale.y=1.12;cap.add(domeO);
  const panel=new THREE.Mesh(new THREE.SphereGeometry(.468,48,24,Math.PI*.385,Math.PI*.23,0,Math.PI/2),toon(YEL));panel.scale.y=1.12;cap.add(panel);
  [Math.PI*.385,Math.PI*.615].forEach(ph=>{const seam=new THREE.Mesh(new THREE.SphereGeometry(.472,4,24,ph-.008,.016,0,Math.PI/2),flat(INK,0));seam.scale.y=1.12;cap.add(seam);});
  const brim=new THREE.Group();brim.position.y=.0;cap.add(brim);
  brim.add(new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.12,64),toon(SKY)));
  brim.add(new THREE.Mesh(new THREE.CylinderGeometry(.5+LINE,.5+LINE,.12+LINE*2,64),INKM()));
  const stick=new THREE.Mesh(new THREE.CylinderGeometry(.026,.026,.14,12),toon(INK));stick.position.y=.585;cap.add(stick);
  prop=new THREE.Group();prop.position.y=.66;cap.add(prop);
  [[YEL,1],[RED,-1]].forEach(([c,s])=>{const b=ball(.17,c,32);b.scale.set(1,.17,.4);b.position.x=s*.165;b.rotation.x=s*.22;prop.add(b);});
  prop.add(ball(.048,WHITE,20));
  // Schatten
  shadow=new THREE.Mesh(new THREE.CircleGeometry(1,48),new THREE.MeshBasicMaterial({color:INK,transparent:true,opacity:.2,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.scale.set(1,.3,1);shadow.position.y=.004;scene.add(shadow);
  // Wuerfel
  const dm=[1,2,3,4,5,6].map(n=>{const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");
    g.fillStyle="#fff";g.fillRect(0,0,128,128);g.fillStyle="#16324f";
    const P={1:[[64,64]],2:[[34,34],[94,94]],3:[[30,30],[64,64],[98,98]],4:[[34,34],[94,34],[34,94],[94,94]],5:[[30,30],[98,30],[64,64],[30,98],[98,98]],6:[[34,28],[94,28],[34,64],[94,64],[34,100],[94,100]]}[n];
    P.forEach(([x,y])=>{g.beginPath();g.arc(x,y,n===1?16:12,0,7);g.fill();});
    if(n===1){g.fillStyle="#ff5a5a";g.beginPath();g.arc(64,64,16,0,7);g.fill();}
    return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)});});
  const dg=new THREE.Group();dg.add(new THREE.Mesh(new THREE.BoxGeometry(.32,.32,.32),dm));const dO=new THREE.Mesh(new THREE.BoxGeometry(.32,.32,.32),INKM());dO.scale.setScalar(1.18);dg.add(dO);
  dg.visible=false;scene.add(dg);dice={m:dg,p:new THREE.Vector3(),v:new THREE.Vector3(),r:new THREE.Vector3(),w:new THREE.Vector3(),rest:0,thrown:false};
  // Konfetti
  const cc=[0xff5a5a,0xffd23f,0x7cc000,0xa46bff,0xffffff,0x3ec1f3,0xff9f1c];
  for(let i=0;i<70;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.09,.045),new THREE.MeshBasicMaterial({color:cc[i%cc.length],side:THREE.DoubleSide}));m.visible=false;scene.add(m);confetti.push({m,p:new THREE.Vector3(),vy:1,w:5,ph:0,delay:0});}
  // Glanz-Stern an der Brille
  const st=new THREE.Shape();for(let i=0;i<8;i++){const a=i/8*Math.PI*2,r=i%2?.035:.13;st[i?"lineTo":"moveTo"](Math.sin(a)*r,Math.cos(a)*r);}
  spark=new THREE.Mesh(new THREE.ShapeGeometry(st),new THREE.MeshBasicMaterial({color:0xffffff,depthTest:false}));spark.renderOrder=9;spark.position.set(.28,.12,.6);spark.visible=false;head.add(spark);
  // Meeple-Regen im Hintergrund
  const mshape=pathShape(MEEPLE,x=>(x-100)/100*.42,y=>(218-y)/100*.42);
  const mex={depth:.13,bevelEnabled:true,bevelThickness:.035,bevelSize:.03,bevelSegments:3,curveSegments:12};
  const mgeo=new THREE.ExtrudeGeometry(mshape,mex).center(),mgeoO=new THREE.ExtrudeGeometry(mshape,{...mex,bevelThickness:.035+LINE*.8,bevelSize:.03+LINE*.8}).center();
  const cols=[0xff5a5a,0xffd23f,0x7cc000,0xa46bff,0xffffff,0xff9f1c,0x3ec1f3];
  for(let i=0;i<10;i++){const m=new THREE.Group();m.add(new THREE.Mesh(mgeo,toon(cols[i%cols.length])),new THREE.Mesh(mgeoO,INKM()));scene.add(m);meeples.push({m,x:0,y:0,z:0,vy:0,rx:0,ry:0,rz:0,vr:0,delay:0,land:false});}
}
const SLOTS=[[1.0,-.35],[1.32,-.75],[1.02,-1.15],[1.5,-1.35],[1.22,-1.75]];
function resetMeeples(){
  meeples.forEach((p,i)=>{const side=i%2?1:-1;const sl=SLOTS[(i>>1)%SLOTS.length];p.x=side*sl[0];p.z=sl[1];p.y=6+Math.random()*3;p.vy=0;p.delay=.25+i*.09+Math.random()*.2;
    p.rx=Math.random()*6;p.ry=(Math.random()-.5)*.7;p.rz=Math.random()*6;p.vr=4+Math.random()*6;p.land=false;p.m.position.set(p.x,p.y,p.z);p.m.visible=!reduce;});
}
function face(open,blink,lx,ly){
  EYES.forEach((e,i)=>{eyeW[i].set(1,blink,0,0,e.x,e.y);eyeP[i].set(1,blink,lx,ly,e.px,e.py);eyeG[i].set(1,blink,lx,ly,e.px,e.py);eyeG[i].mesh.visible=blink>.4;eyeP[i].mesh.visible=blink>.15;});
  const sy=.55+open*1.1;mouthD.forEach(d=>d.set(1,sy,0,0,0,-.25));tongueD.set(1,sy,0,0,0,-.25);
}
const ACT_DUR={jump:1.1,hover:1.9,point:1.9,glasses:1.6,dice:2.4,wave:2};
function throwDice(){
  const d=dice;d.thrown=true;d.rest=0;d.m.visible=true;d.m.scale.setScalar(1);
  const tip=new THREE.Vector3(.52,-.08,.2);armR.localToWorld(tip);d.p.copy(tip);
  d.v.set(.25+Math.random()*.15,2.6,.45+Math.random()*.2);d.r.set(Math.random()*6,Math.random()*6,Math.random()*6);d.w.set(9+Math.random()*6,7+Math.random()*5,8+Math.random()*6);
}
function burst(t){confetti.forEach((c,i)=>{c.p.set((Math.random()-.5)*3.2,3.3+Math.random()*1.4,(Math.random()-.3)*1.6);c.vy=.9+Math.random()*1.1;c.w=4+Math.random()*8;c.ph=Math.random()*6;c.delay=t+Math.random()*.5;c.m.visible=!reduce;c.m.rotation.set(Math.random()*6,Math.random()*6,0);});}
function startAct(type){
  const t=(performance.now()-t0)/1000;
  if(type==="wave"){waveAt=t;return;}
  act={type,t};
  if(type==="jump")burst(t+.3);
  if(type==="dice"){dice.thrown=false;dice.m.visible=false;}
}
const ROT=["point","dice","hover","jump"];
function actFor(n){
  if(!n)return ROT[actIdx++%ROT.length];
  const k=String(n.k||"").toUpperCase();
  if(n.g)return "glasses";
  if(k==="SIEG"||k==="SPITZE"||k==="REKORD")return "jump";
  if(k==="HALLO"||k==="BYE")return "wave";
  if(k==="LIVE")return "point";
  if(k==="GLEICH"||k==="ZEITPLAN")return "hover";
  if(n.r)return actIdx++%2?"dice":"point";
  return ROT[actIdx++%ROT.length];
}
const easeOutBack=x=>{const c=1.6;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
function frame(now){
  raf=requestAnimationFrame(frame);
  const F=window.GEEK_FREEZE;
  const t=F?F.t:(now-t0)/1000,dt=Math.min(.05,(now-last)/1000);last=now;
  let y=0,x=0,sq=1,spin=0,tilt=0;
  if(!reduce&&!F){
    const L=1.6;
    if(t<L){const k=t/L;
      if(entrance==="spring"){y=-(1-easeOutBack(k))*3.4;}
      else if(entrance==="slide"){const e=1-Math.pow(1-k,3);x=(1-e)*3.6;y=Math.abs(Math.sin(k*Math.PI*5))*.16*(1-k);tilt=(1-e)*.28;}
      else{const e=1-Math.pow(1-k,3);y=(1-e)*4.2+Math.sin(k*Math.PI*3)*.12*(1-k);spin=(1-k)*Math.PI*1.5;}}
    else if(t<L+.45){const k=(t-L)/.45;sq=1-Math.sin(k*Math.PI)*.1;if(entrance==="slide")tilt=-Math.sin(k*Math.PI)*.12;}
    y+=t>L?Math.sin((t-L)*2.4)*.03:0;
    const h=t-hopAt;if(h>0&&h<.5)y+=Math.sin(h/.5*Math.PI)*.18;
    if(leaving>=0){const k=(now-leaving)/1000;
      if(exitMode==="sink")y-=k*k*7;else if(exitMode==="slide"){x-=k*k*9;tilt=-Math.min(.3,k*.6);}else y+=k*k*5;}
  }
  geek.position.set(x,y,0);geek.scale.set(1+(1-sq)*.5,sq,1+(1-sq)*.5);
  geek.rotation.y=F?F.ry:reduce?0:Math.sin(t*.6)*.13+spin;
  geek.rotation.z=F||reduce?0:Math.sin(t*1.2)*.025+tilt;
  const sc=Math.max(.25,1-Math.abs(y)*.18);shadow.position.x=x;shadow.scale.set(sc*1.05,.3*sc,1);shadow.material.opacity=y<-.2?0:Math.max(.05,.2-y*.035);
  const fly=!F&&((t<1.8&&entrance==='heli')||(leaving>=0&&exitMode==='fly')||(act&&act.type==='hover'));prop.rotation.y+=dt*(reduce||F?0:fly?38:6);
  // Arme: staendig in Bewegung, beim Reden gestikulieren, ab und zu winken
  let wv=0;
  if(F)wv=F.wave||0;
  else if(!reduce){const w=t-waveAt;if(w>0&&w<2)wv=Math.sin(w/2*Math.PI);if(t>nextWave){waveAt=t;nextWave=t+4+Math.random()*3;}}
  const talkAmt=F?(F.talk||0):(now<talkUntil?1:0);
  talkMix+=(talkAmt-talkMix)*Math.min(1,dt*4||1);
  const m=F||reduce?0:1, ph=t*13;
  armL.rotation.z=m*(Math.sin(t*1.5)*.08+talkMix*Math.sin(t*4.1)*.12)+wv*Math.sin(ph)*.28-wv*.08;
  armR.rotation.z=m*(Math.sin(t*1.6+1)*.07+talkMix*(.12+Math.sin(t*4.6+.5)*.16));
  armR.rotation.y=m*talkMix*Math.sin(t*2.3)*.12;
  if(F&&F.armR!=null){armR.rotation.z=F.armR;armL.rotation.z=F.armL;}
  // Atmen
  body0.scale.y=1+(m?Math.sin(t*2.2)*.012:0);
  // Blinzeln + Blick
  let blink=1;
  if(!F&&t>nextBlink){const b=t-nextBlink;blink=b<.16?Math.max(.08,1-Math.sin(b/.16*Math.PI)):1;if(b>.16)nextBlink=t+2.2+Math.random()*3;}
  const lx=F?0:Math.sin(t*.8)*.018,ly=F?0:Math.cos(t*.55)*.012;
  // Reden
  const talking=F?F.talk>0:now<talkUntil&&!reduce;
  const target=F?F.talk:talking?Math.abs(Math.sin(t*15)*Math.sin(t*6.3+1)):0;
  mouthOpen+=(target-mouthOpen)*Math.min(1,F?1:dt*22);
  face(mouthOpen,blink,lx,ly);
  head.rotation.x=F||reduce?0:Math.sin(t*1.4)*.04+(talking?Math.sin(t*7)*.04:0);head.rotation.z=F||reduce?0:Math.sin(t*.9)*.05+(talking?Math.sin(t*3.1)*.05:0);head.rotation.y=F||reduce?0:Math.sin(t*.7)*.12;
  // Meeples
  meeples.forEach(p=>{if(!p.m.visible)return;if(F){p.m.visible=false;return;}if(t<p.delay)return;
    if(!p.land){p.vy-=dt*14;p.y+=p.vy*dt;p.rx+=p.vr*dt;p.rz+=p.vr*.7*dt;
      if(p.y<.31){p.y=.31;if(Math.abs(p.vy)<1.6){p.land=true;}else{p.vy=-p.vy*.38;p.vr*=.5;}}}
    else{p.rx+=(Math.round(p.rx/(Math.PI*2))*Math.PI*2-p.rx)*Math.min(1,dt*6);p.rz+=(Math.round(p.rz/(Math.PI*2))*Math.PI*2-p.rz)*Math.min(1,dt*6);}
    p.m.position.set(p.x,p.y,p.z);p.m.rotation.set(p.rx,p.ry,p.rz);});
  // ---------- Aktionen fuer Abwechslung ----------
  if(act&&!F&&!reduce){
    const at=t-act.t,D=ACT_DUR[act.type]||1.5,p=Math.min(1,at/D),s1=Math.sin(p*Math.PI);
    if(act.type==="jump"){const sq2=p<.18?1-Math.sin(p/.18*Math.PI)*.14:p>.85?1-Math.sin((p-.85)/.15*Math.PI)*.12:1;const air=p<.18||p>.85?0:Math.sin((p-.18)/.67*Math.PI);geek.position.y+=air*.5;geek.scale.y*=sq2;geek.scale.x*=2-sq2;geek.scale.z*=2-sq2;geek.rotation.z+=Math.sin(p*Math.PI*2)*.08;armL.rotation.z-=air*.25;armR.rotation.z+=air*.4;}
    else if(act.type==="hover"){const e=Math.sin(Math.min(1,p*1.25)*Math.PI);geek.position.y+=e*.32;geek.rotation.z+=Math.sin(at*7)*.05*e;armR.rotation.z+=e*.3;armL.rotation.z-=e*.15;}
    else if(act.type==="point"){const e=Math.pow(s1,.6);armR.rotation.z+=e*.32;head.rotation.y+=e*.4;geek.rotation.y+=e*.22;}
    else if(act.type==="glasses"){head.rotation.x-=s1*.16;head.rotation.z+=s1*.08;spark.visible=at<D;const k=Math.sin(Math.min(1,at/.9)*Math.PI);spark.scale.setScalar(.001+k*1.8);spark.rotation.z=at*3;}
    else if(act.type==="dice"){const w=Math.min(1,at/.35),r=at<.35?0:Math.min(1,(at-.35)/.3);armR.rotation.z+=w*.7-r*1.1+(r>=1?Math.max(0,1-(at-.65)/.4)*.4:0);if(at>=.35&&!dice.thrown)throwDice();}
    if(at>D){if(act.type==="glasses")spark.visible=false;act=null;}
  }
  // Wuerfel
  if(dice.m.visible){const d=dice,g=9.8;
    if(!d.rest){d.v.y-=g*dt;d.p.addScaledVector(d.v,dt);d.r.x+=d.w.x*dt;d.r.y+=d.w.y*dt;d.r.z+=d.w.z*dt;
      if(d.p.y<.19){d.p.y=.19;d.v.y*=-.42;d.v.x*=.7;d.v.z*=.7;d.w.multiplyScalar(.6);if(Math.abs(d.v.y)<.7){d.rest=t;}}}
    else{const q=Math.PI/2;["x","y","z"].forEach(a=>{d.r[a]+=(Math.round(d.r[a]/q)*q-d.r[a])*Math.min(1,dt*8);});
      if(t-d.rest>2.2){const k=Math.min(1,(t-d.rest-2.2)/.35);d.m.scale.setScalar(Math.max(.001,1-k));if(k>=1)d.m.visible=false;}}
    d.m.position.copy(d.p);d.m.rotation.set(d.r.x,d.r.y,d.r.z);}
  // Konfetti
  confetti.forEach(c=>{if(!c.m.visible)return;if(t<c.delay)return;c.p.y-=c.vy*dt;c.p.x+=Math.sin(t*3+c.ph)*.25*dt;c.m.rotation.x+=c.w*dt;c.m.rotation.y+=c.w*.7*dt;
    c.m.position.copy(c.p);if(c.p.y<.02)c.m.visible=false;});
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
  mount(el,opts){
    if(!this.ok()||!el)return;
    reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.appendChild(R.domElement);R.domElement.style.cssText="width:100%;height:100%;display:block";fit(R,cam,el);
    const hh=new Date().getHours(),mode=(opts&&opts.mode!=null)?opts.mode:hh%3;entrance=['heli','spring','slide'][mode];exitMode=['fly','sink','slide'][mode];act=null;actIdx=hh;dice.m.visible=false;confetti.forEach(c=>c.m.visible=false);spark.visible=false;
    cancelAnimationFrame(raf);t0=last=performance.now();nextBlink=2.4;nextWave=2.2;waveAt=-9;hopAt=-9;talkUntil=0;leaving=-1;resetMeeples();
    raf=requestAnimationFrame(frame);
  },
  say(ms,n){const now=performance.now();talkUntil=Math.max(talkUntil,now)+ms;const a=actFor(n);if(a==='wave'||a==='point'||a==='glasses')hopAt=(now-t0)/1000;startAct(a);Cube3D.flip();},
  act(type){startAct(type);},
  leave(){leaving=performance.now();},
  stop(){cancelAnimationFrame(raf);raf=0;}
};
let cubeHour=-1;
window.Cube3D={
  mount(el){
    if(!window.THREE||!el)return false;
    try{if(!CR)CR=makeRenderer();if(cubeHour!==new Date().getHours()){cubeHour=new Date().getHours();buildCube();}}catch(e){CR=null;return false;}
    reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.appendChild(CR.domElement);CR.domElement.style.cssText="width:100%;height:100%;display:block";fit(CR,ccam,el);
    cancelAnimationFrame(craf);ct0=performance.now();cTarget=0;cAngle=-Math.PI*1.5;craf=requestAnimationFrame(cubeFrame);return true;
  },
  flip(){if(CR)cTarget-=Math.PI/2;},
  stop(){cancelAnimationFrame(craf);craf=0;}
};
})();
