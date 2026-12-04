import { wheels, type Wheel } from './configuration';
import { wheelProfiles } from './wheel-profiles';

export function wheelArtwork(name:Wheel) {
  const canvas=document.createElement('canvas');
  canvas.width=180;canvas.height=180;
  const ctx=canvas.getContext('2d')!;
  ctx.translate(90,90);
  function ring(radius:number,inner:string,outer:string,stroke?:string) {
    const surface=ctx.createRadialGradient(-23,-40,5,0,0,radius);
    surface.addColorStop(0,inner);surface.addColorStop(1,outer);
    ctx.fillStyle=surface;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();
    if(stroke){ctx.lineWidth=1.2;ctx.strokeStyle=stroke;ctx.stroke();}
  }
  ring(84,'#414448','#14161a','#55585b');
  ring(76,'#9d9fa0','#2a2c2e','#8c9395');
  ring(70,'#4e5154','#0d1114','#a2a6a6');
  ring(58,'#9b9b97','#33383c','#6d7276');
  for(let i=0;i<30;i++) {
    const a=i*Math.PI/15;
    ctx.fillStyle='#191d20';ctx.beginPath();ctx.arc(50*Math.cos(a),50*Math.sin(a),1.65,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#a85d32';ctx.fillRect(43,-18,14,36);
  for(const list of wheelProfiles(name)) {
    const shade=ctx.createLinearGradient(-38,-50,35,55);
    shade.addColorStop(0,'#ebeaeb');shade.addColorStop(.38,wheels[name].tone);shade.addColorStop(1,'#282f36');
    ctx.fillStyle=shade;ctx.beginPath();
    list.forEach(([x,y],i)=>i?ctx.lineTo(x*295,y*295):ctx.moveTo(x*295,y*295));
    ctx.closePath();ctx.fill();
  }
  ring(16,'#55595a','#21252b','#8c9293');
  for(let i=0;i<5;i++) {
    const a=i*Math.PI*.4;
    ctx.fillStyle='#b5b6b4';ctx.beginPath();ctx.arc(10*Math.sin(a),10*Math.cos(a),2.1,0,Math.PI*2);ctx.fill();
  }
  return canvas.toDataURL();
}
