import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const stage=document.querySelector('#stage'), label=document.querySelector('#index');
const buttons=[...document.querySelectorAll('[data-mood]')], player=document.querySelector('#play');
const capture=new URLSearchParams(location.search).has('capture');
if(capture)document.body.classList.add('capture');
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:capture});}
catch(err){const p=document.createElement('p');p.className='error';p.textContent='This study needs WebGL. Try a browser with hardware acceleration enabled.';stage.append(p);[...buttons,player].forEach(b=>b.disabled=true);throw err;}
stage.prepend(renderer.domElement);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene();scene.background=new T.Color('#181717');
const camera=new T.OrthographicCamera(-3.35,3.35,5.95,-5.95,.1,65);camera.position.set(.005,14,.006);camera.up.set(0,0,-1);camera.lookAt(0,0,0);scene.add(camera);
const hemi=new T.HemisphereLight('#fff3dd','#63627e',2.05);scene.add(hemi);
const key=new T.DirectionalLight('#fff6e3',3.1);key.position.set(5,8,-4);key.castShadow=true;key.shadow.mapSize.set(capture?2048:1024,capture?2048:1024);key.shadow.camera.left=-8;key.shadow.camera.right=8;key.shadow.camera.top=7;key.shadow.camera.bottom=-7;key.shadow.bias=-.0002;key.shadow.normalBias=.021;scene.add(key);
const fill=new T.DirectionalLight('#a9badc',.6);fill.position.set(-5,7,5);scene.add(fill);
const moods=[
 {n:'01 / WALNUT + PLASTER', floor:'#735440', wall:'#d9c8b2', rug:'#ac9c89', sofa:'#dfd0bb', trim:'#78513a', stone:'#a1957f', accent:'#7f5844', beam:'#fff2dc', sky:'#fff0dd', power:3.08},
 {n:'02 / COBALT + CHROME', floor:'#828c9b', wall:'#a9bacf', rug:'#687686', sofa:'#244dd2', trim:'#b7bed2', stone:'#e4ebf3', accent:'#ef5c40', beam:'#c7ddff', sky:'#e2ebff', power:2.8},
 {n:'03 / AMBER + DARK OAK', floor:'#4b3429', wall:'#95664a', rug:'#984c35', sofa:'#d49643', trim:'#5e3626', stone:'#755647', accent:'#58736b', beam:'#ffbb78', sky:'#f9d29f', power:2.75},
];
const rough=(color,roughness=.9,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
const boxCache=new Map();
function rounded(x,y,z,r){const k=[x,y,z,r].join();if(!boxCache.has(k))boxCache.set(k,new RoundedBoxGeometry(x,y,z,2,r));return boxCache.get(k);}
function mesh(parent,geom,mat,x,y,z,rot=0){const o=new T.Mesh(geom,mat);o.position.set(x,y,z);o.rotation.y=rot;o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function box(g,x,y,z,w,h,d,m,r=.04,rot=0){return mesh(g,r?rounded(w,h,d,r):new T.BoxGeometry(w,h,d),m,x,y,z,rot);}
function cyl(g,x,y,z,r,h,m,rb=r){return mesh(g,new T.CylinderGeometry(r,rb,h,36),m,x,y,z);}
function textile(color){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#d4d0ca';x.fillRect(0,0,128,128);for(let i=0;i<128;i+=2){x.fillStyle=i%4?'#cbc5be':'#ebe7e2';x.fillRect(i,0,1,128);x.fillStyle='#bbb6af5c';x.fillRect(0,i,128,1);}const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:.019,roughness:1});}
function makeRoom(p,i){
 const g=new T.Group(),floor=rough(p.floor),wall=rough(p.wall),rug=textile(p.rug),sofa=textile(p.sofa),trim=rough(p.trim,i===1?.26:.6,i===1?.34:.04),stone=rough(p.stone,.48),accent=textile(p.accent),metal=rough('#25211e',.5,.38);
 box(g,0,-.25,0,6.6,.38,8.96,floor,.025);
 for(let j=0;j<25;j++){const c=new T.Color(p.floor).multiplyScalar(.80+((j*19)%11)*.029);box(g,-3.19+j*.265,-.04,0,.256,.06,8.8,rough(c,.8),.007);}
 box(g,-3.26,.48,0,.18,1.02,8.9,wall,.025);box(g,3.26,.48,0,.18,1.02,8.9,wall,.025);box(g,0,.48,-4.39,6.57,1.02,.18,wall,.025);
 for(let w=0;w<12;w++)box(g,2.96,.1,-3.88+w*.69,.09,.28,.54,trim,.027);
 box(g,-.04,.05,.45,4.45,.09,5.5,rug,.16);
 for(let n=0;n<30;n++)box(g,-2.1+n*.143,.105,3.18,.026,.01,.15,rug,.003);
 const couch=new T.Group();g.add(couch);couch.position.set(-.54,0,-1.72);couch.rotation.y=i===2?-Math.PI/2:0;
 if(i===1){
  for(let s=0;s<3;s++)box(couch,-1.05+s*1.04,.31,-.04,1.09,.43,1.04,sofa,.21);
  for(let s=0;s<3;s++)box(couch,-1.05+s*1.04,.62,-.46,1.09,.49,.35,sofa,.15);
 }else{
  box(couch,0,.23,0,3.43,.33,1.2,trim,.12);
  for(let s=0;s<3;s++)box(couch,-1.06+s*1.05,.47,.04,1.02,.30,1.04,sofa,.14);
  box(couch,0,.69,-.45,3.38,.57,.34,sofa,.12);
  box(couch,-1.57,.63,0,.27,.47,1.2,sofa,.07);box(couch,1.57,.63,0,.27,.47,1.2,sofa,.07);
  if(i===0)box(couch,-1.05,.49,.77,1.02,.32,.75,sofa,.15);
 }
 box(couch,-.8,.78,-.05,.43,.14,.42,accent,.065,.23);box(couch,.76,.77,-.18,.40,.15,.37,trim,.07,-.16);
 function chair(x,z,ang){const ch=new T.Group();ch.position.set(x,0,z);ch.rotation.y=ang;g.add(ch);box(ch,0,.18,0,1.04,.19,1.1,trim,.10);box(ch,0,.44,.04,.93,.36,.97,accent,.17);box(ch,0,.69,-.47,.99,.47,.26,accent,.12);box(ch,-.49,.57,.08,.11,.11,.85,trim,.04);box(ch,.49,.57,.08,.11,.11,.85,trim,.04);}
 chair(-1.48,2.12,Math.PI-.28);chair(1.46,2.18,Math.PI+.36);
 if(i===1){cyl(g,-.05,.27,.52,.54,.36,trim);cyl(g,-.05,.47,.52,.83,.12,stone);}
 else{box(g,.04,.26,.57,1.5,.36,.89,trim,.15,.17);box(g,.04,.48,.57,1.68,.13,1.04,stone,.17,.17);}
 box(g,.22,.57,.49,.34,.045,.26,accent,.01,.17);cyl(g,-.37,.61,.7,.115,.145,trim,.08);
 cyl(g,2.10,.21,-.93,.30,.42,stone);cyl(g,2.10,.46,-.93,.35,.09,trim);cyl(g,2.10,.56,-.93,.12,.17,stone,.08);
 const leaf=rough(i===1?'#687f4e':'#586142',.93),plant=new T.Group();plant.position.set(-2.48,0,2.89);g.add(plant);cyl(plant,0,.18,0,.24,.36,trim,.18);for(let f=0;f<10;f++){const ang=f*2.39;const ob=mesh(plant,new T.SphereGeometry(.17,13,8),leaf,Math.sin(ang)*.29,.47+(f%4)*.07,Math.cos(ang)*.31);ob.scale.set(1,.23,1.9);ob.rotation.set(.03,ang,.35);}
 return g;
}
const rooms=moods.map((p,i)=>makeRoom(p,i));rooms.forEach(g=>scene.add(g));
const sweep=new T.Mesh(new T.PlaneGeometry(11.5,18),new T.MeshBasicMaterial({color:'#191211',depthTest:false,depthWrite:false}));sweep.renderOrder=20;sweep.rotation.z=-.44;sweep.position.z=-.26;camera.add(sweep);
const edge=new T.Mesh(new T.PlaneGeometry(.18,18),new T.MeshBasicMaterial({color:'#8c6242',depthTest:false,depthWrite:false}));edge.renderOrder=21;edge.position.x=-5.67;sweep.add(edge);
let state=-1,frame=0;
function mood(i){if(i===state)return;state=i;rooms.forEach((o,j)=>o.visible=i===j);const p=moods[i];key.color.set(p.beam);key.intensity=p.power;hemi.color.set(p.sky);label.textContent=p.n;buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));}
function resize(){const width=stage.clientWidth,height=stage.clientHeight;const halfH=5.65,halfW=halfH*width/height;Object.assign(camera,{left:-halfW,right:halfW,top:halfH,bottom:-halfH});camera.updateProjectionMatrix();renderer.setPixelRatio(capture?1:Math.min(devicePixelRatio,1.5));renderer.setSize(width,height,false);renderer.render(scene,camera);}
function plain(i){mood(i);sweep.visible=false;renderer.render(scene,camera);}
const hits=[1.5,3.6,5.7],duration=7.2;
function at(t){const i=(hits.filter(x=>t>=x).length)%3; mood(i);const hit=hits.find(x=>Math.abs(x-t)<.36);sweep.visible=hit!==undefined;if(sweep.visible){const q=(t-hit)/.36;const smooth=q*(1.14-.14*q*q);sweep.position.x=smooth*12;}renderer.render(scene,camera);}
new ResizeObserver(resize).observe(stage);resize();plain(0);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
buttons.forEach((b,i)=>b.addEventListener('click',()=>{cancelAnimationFrame(frame);plain(i);}));
player.addEventListener('click',()=>{cancelAnimationFrame(frame);if(reduced.matches){plain((state+1)%3);return;}const begin=performance.now();const f=(now)=>{const t=(now-begin)/1000;at(Math.min(t,duration));if(t<duration)frame=requestAnimationFrame(f)};frame=requestAnimationFrame(f);});
if(capture)window.roomCapture={at,duration,mode:()=>state,opaque:()=>sweep.visible};
