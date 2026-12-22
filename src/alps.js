import {seeded,TAU,clamp,max,min,abs,sin,cos,mix,smooth} from './seeds.js';
// A small terrain generator. Every ridge, fir and shoreline light is drawn from a seed.
// R = snow, G = depth / haze, B = incandescent windows.
export function landscape(){
 const rnd=seeded(77763);
 const H=416,W=4096;
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d');
 const d=ctx.createImageData(W,H),pix=d.data;
 const vals=Float32Array.from({length:8192},()=>rnd(-1,1));
 function noise(x){
    const i=Math.floor(x),t=x-i;
    return mix(vals[i&8191],vals[(i+1)&8191],t*t*(3-2*t))
 }
 function ridge(x){
   let n=0;
   for(let h=1;h<250;h*=2.09)n+=noise(x*h+17*h)*Math.pow(h,-.817);
   return n
 }
 const scale=W/3.2, peaks=[[-1.21,.22,.97],[-.87,.32,.63],[-.62,.22,1.11],[-.486,.16,.75],[-.36,.18,.64],[-.24,.175,.84],[.048,.31,.7],[.325,.18,.74],[.516,.221,1.04],[.632,.196,.76],[.82,.32,1.17],[1.08,.15,.51],[1.245,.34,1.13]];
 // A finite atlas of strata sampled from their far slope towards their near moraine.
 for(let layer=0;layer<5;layer++){
   const heights=new Float32Array(W);
   let prev=new Float32Array(W);
   const far=layer<=1;
   for(let x=0;x<W;x++){
    const u=(x-W/2)/scale,q=Math.abs(u),z=layer*71.4;
    let line=0;
    if(far){
      for(let p of peaks)line=max(line,(1-abs(u-p[0]+.11*(1-layer))/p[1])*p[2]);
      line=.029+.115*line+.026*ridge(u*13+z)+.032*ridge(u*4.68+z+128);
      line*=.37+.63*smooth(.08,.63,q)
    }else{
      let edge=smooth(.24,.91,q);
      line=(.145-layer*.028)*(.53+edge*.7)+.5*edge**3*(.05+layer*.04)+(.023*ridge(u*5.1+z)+.011*ridge(u*19+z))*(.5+.51*edge);
      if(layer==4)line*=.098+edge**1.65;
      if(layer==3)line*=.4+.52*edge;
    }
    heights[x]=clamp(line,.007,.274)*scale;
   }
   const steps=far?72:23;
   for(let step=0;step<steps;step++){
    const t=step/(steps-1);
    let shift=layer*319.34+5*t,delta=0,shear=0;
    for(let x=0;x<W;x++){
     const k=x/scale;
     if(x%2===0)delta=.007*noise(k*10.7+shift*.192)+.0032*noise(k*43+shift)+.00185*noise(k*132+shift*2);
     if(far&&x%2===0)shear=.074*noise(k*7.8+layer*8+t*.13)+.031*noise(k*20.2+11*layer+t*.58)+.016*noise(39.61*k+3*layer+2.73*t);
     const ix=clamp(x+(scale*t*(delta*(far?4.67:4)+shear)+16*t*(.22+noise(shift+3*k)))|0,0,W-1);
     let e=heights[ix];
     let hy=e*(1-.97*t)-t*3+noise(x*.067+shift)*.65+noise(x*.32)*.55;
     const slope=(heights[clamp(ix-4,0,W-1)]-heights[clamp(ix+4,0,W-1)])*.17;
     const h=clamp(Math.round(hy),0,H-1),last=prev[x]|0;
     prev[x]=h;
     if(h>=last&&step)continue;
     let light=clamp(.32+.52*slope+.15*noise(x*.024+shift)+rnd(-.12,.12));
     let snow=far?clamp((1.27-t*2.15)-abs(slope)*.42+noise(ix*.089+shift)*.24+noise(ix*.267+shift*3.3)*.32+noise(ix*.048-shift)*.34):0;
     let value=far?(.041+.113*light+snow*(.201+.71*light))*(layer===0?.81:1):(.08+.11*light)*(.92-t*.31)*(.9-(layer-2)*.26);
     let haze=(.97-layer*.216)*(.8+.21*t);
     for(let yy=h;yy<=(step?last:h);yy++){
       let b=((H-1-yy)*W+x)*4;
       pix[b]=clamp(value)*255;pix[b+1]=haze*255;pix[b+2]=0;pix[b+3]=255
     }
    }
   }
 }
 ctx.putImageData(d,0,0);
 // The last few metres of shoreline are silhouettes of irregular individual spruces.
 function sprig(x,y,h,w,ink){
    ctx.fillStyle=ink;ctx.beginPath();ctx.moveTo(x,y-h);
    for(let s of [1,-1]){
     for(let i=1;i<=8;i++){
       let t=(s===1?i:9-i)/8;
       ctx.lineTo(x+w*t*s*rnd(.73,1.1),y-h*(1.-t));
       ctx.lineTo(x+w*t*s*.47,y-h*(1.-t)-h*.031*s);
     }
    }ctx.fill()
 }
 ctx.fillStyle='rgb(1,10,0)';ctx.fillRect(0,H-1,W,1);
 for(let x=0;x<W;x++){
    let q=abs((x-W/2)/scale),a=smooth(.177,.91,q),f=smooth(.4,.95,q),y=H-1;
    let h=1+a*(14+20*f+9*noise(x/107)+8*noise(x/45));
    if(rnd()<.9)sprig(x,y,h*rnd(.66,1.53),h*rnd(.09,.24),'rgb(5,40,0)');
    if(rnd()<.35)sprig(x,y,(h*.61+88*f*f*f)*rnd(.53,1.43),(.2+h+37*f*f)*rnd(.093,.232),'rgb(3,14,0)');
 }
 // Faint clustered amber lights, never used as the main subject.
 ctx.globalCompositeOperation='lighter';
 for(let s of [-1,1])for(let k=0;k<24;k++){
   const center=W*.5+s*scale*rnd(.167,.81),height=rnd(1,12);
   for(let j=0;j<rnd(3,14);j++){
     let x=center+rnd(-38,38),y=H-2-rnd(0,height),size=rnd(.23,1);
     let g=ctx.createRadialGradient(x,y,0,x,y,6.8*size);
     g.addColorStop(0,'rgba(0,0,255,.95)');g.addColorStop(.22,'rgba(0,0,255,.24)');g.addColorStop(1,'rgba(0,0,255,0)');
     ctx.fillStyle=g;ctx.fillRect(x-size*7,y-size*7,size*14,size*14)
   }
 }
 return canvas
}
