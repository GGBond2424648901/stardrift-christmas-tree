// Software perspective projection for browsers without WebGL 2.
// Reuse the same ornament, spiral and terrain generators. Reduce sample density per material.
import {seeded,clamp,cos,sin,smooth,mix,TAU,TOP} from './seeds.js';
import {landscape} from './alps.js';
import {optical} from './renderer.js';
const make=()=>document.createElement('canvas');
function halo(ctx,x,y,r,col,alpha=1){
 const a=ctx.createRadialGradient(x,y,0,x,y,r);
 a.addColorStop(0,col);a.addColorStop(1,'transparent');
 const prev=ctx.globalAlpha;ctx.globalAlpha=prev*alpha;ctx.fillStyle=a;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.globalAlpha=prev
}
function spark(ctx,x,y,r,color){
 ctx.save();ctx.translate(x,y);ctx.scale(r,r);
 halo(ctx,0,0,1.2,color,.26);
 ctx.fillStyle=color;ctx.beginPath();
 for(let i=0;i<4;i++){
  ctx.moveTo(-.13,0);ctx.quadraticCurveTo(-.029,-.065,0,-1);
  ctx.quadraticCurveTo(.029,-.065,.13,0);ctx.rotate(Math.PI*.5)
 }
 ctx.fill();ctx.restore()
}
function background(ctx,w,h,mts){
 const rnd=seeded(7694),water=h*.667;
 const sky=ctx.createLinearGradient(0,0,0,h);
 for(let [k,c] of [[0,'#080815'],[.34,'#111531'],[.61,'#30214c'],[.667,'#100f26'],[1,'#03040b']])sky.addColorStop(k,c);
 ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 const x=w*(w/h>.915?.794:.812),y=h*(w/h>.915?.232:.288),r=h*.031*clamp(1.3*w/h,.68,1);
 ctx.globalCompositeOperation='lighter';
 for(let j=0;j<130;j++){
   const u=rnd(),v=.265+.115*sin(u*6.5-.57)+rnd(-.081,.081);
   halo(ctx,u*w,h*v,h*rnd(.037,.18),j%2?'#493139':'#313584',rnd(.021,.089))
 }
 for(let j=0;j<2000;j++){
   let xx=rnd()*w,yy=rnd()*water,rr=.4+rnd()**4*1.6;ctx.globalAlpha=rnd(.03,.64);
   if(j%100===0)spark(ctx,xx,yy,rr*4+2,'#fff0d7');
   else {ctx.fillStyle='#ccd9ff';ctx.fillRect(xx,yy,rr,rr)}
 }
 ctx.globalAlpha=1;halo(ctx,x,y,r*4,'#a68fe6',.29);
 ctx.globalCompositeOperation='source-over';
 ctx.fillStyle='#fff7d9';ctx.beginPath();ctx.arc(x,y,r,.43,4.35);ctx.bezierCurveTo(x-.74*r,y-.016*r,x+.04*r,y+.73*r,x+.91*r,y+.42*r);ctx.fill();
 ctx.drawImage(mts,(w-3.2*h)/2,water-.325*h,3.2*h,.325*h);
 ctx.save();ctx.translate(0,water);ctx.scale(1,-.8);ctx.globalAlpha=.25;
 ctx.drawImage(mts,(w-3.2*h)/2,-.325*h,3.2*h,.325*h);ctx.restore();
 for(let i=0;i<2140;i++){
    ctx.fillStyle=i%2?'#444174':'#090617';ctx.globalAlpha=.24*rnd();
    ctx.fillRect(rnd()*w,water+rnd()**1.44*h*.32,rnd(2,.23*h),rnd(.3,1.23))
 }
 ctx.globalAlpha=1
}
export function startCPU(canvas,data,effects){
 const b=make(),layer=make(),soft=make(),mts=landscape();
 const terrain=mts.getContext('2d'),at=terrain.getImageData(0,0,mts.width,mts.height);
 for(let i=0;i<at.data.length;i+=4){
    const a=at.data,r=a[i],g=a[i+1],z=a[i+2];
    a[i]=1+.076*r+.075*g+z;a[i+1]=2+.123*r+.09*g+.52*z;a[i+2]=6+.184*r+.18*g+.22*z
 }
 terrain.putImageData(at,0,0);
 const c=canvas.getContext('2d',{alpha:false}),dots=layer.getContext('2d'),blur=soft.getContext('2d');
 const {p:P,m:M,g:G,n}=data;
 const objects=[],rate=[.183,.43,.348,.56,.3,1,.24,1,.311];
 const rnd=seeded(35623);
 for(let i=0;i<n;i++){
   const j=i*4,k=M[j+3]|0,large=M[j]>3.2;
   if(!large&&rnd()>rate[k])continue;
   const id=M[j+3]-k;
   objects.push([i,k,id,Math.hypot(P[i*3],P[i*3+2]),Math.hypot(G[j],G[j+2]),Math.min(3,Math.sqrt(1/(large?1:rate[k]))),rnd(),rnd()])
 }
 const idList=Float32Array.from(objects.flat()),N=idList.length;
 objects.length=0;
 let w,h,img,buf;
 function resize(W,H){
   w=W;h=H;canvas.width=layer.width=b.width=w;canvas.height=layer.height=b.height=h;
   soft.width=Math.ceil(w/10);soft.height=Math.ceil(h/10);
   img=dots.createImageData(w,h);buf=img.data;buf.fill(255);
   background(b.getContext('2d'),w,h,mts)
 }
 function draw(s){
   const T=s.t,A=s.spin,C=cos(A),S=sin(A),B=cos(s.tilt),D=sin(s.tilt),m=s.m;
   const u=cos(-.51+s.tilt),v=sin(-.51+s.tilt),ct=cos(.324),st=sin(.324);
   const q=h*s.fit*s.zoom/10.5,gs=Math.min(.874,w/h*.834)/s.fit;
   const palette=s.palette;
   const glints=[],pixel=Math.min(2,Math.max(.63,h/950*s.fit**.68))*s.zoom**.79;
   // Opaque black in the additive pass.
   new Uint32Array(buf.buffer).fill(0xff000000);
   for(let j=0;j<N;j+=8){
     const idx=idList[j],k=idList[j+1],id=idList[j+2],r=idList[j+3],gr=idList[j+4],weight=idList[j+5],a=idList[j+6],f=idList[j+7];
     const i=idx*3,l=idx*4;
     let blend=m<=0?0:m>=1?1:smooth(.23*id,.75+.248*id,m);
     let x=0,y=0,z=0,fade=1,b=M[l],col=M[l+2],flicker=.82+.33*sin(T*(1+2*f)+id*526.);
     if(blend<1){
       let px=P[i],py=P[i+1]-3.56,pz=P[i+2];
       if(k===3){x=px;z=pz;py+=.017*sin(T*1.13)}
       else{
         x=px*C+pz*S;z=-px*S+pz*C;
         if(k!==6)fade=.043+1.12*smooth(-.5,.85,z/(r+.05));
         if(k===0){
           fade*=.26+1.39*smooth(.5,1,r/Math.max(.12,(3.92-py)*.4));
           b*=1.2;if(a>.76)col=3.3+.73*id
         }
         if(k===2){py+=.045*sin(T+px);fade*=1+1.4*Math.max(0,cos((py-T*.9)*5))**4}
         if(k===4)py+=.42*sin(T+id*676)
       }
       y=py*B-z*D;z=z*B+py*D;
     }
     let lum=M[l+1]*fade*(k===0?1.06:.95);
     if(blend>0){
       const e=.38*A+T*(.08+.073/(.32+gr*.18)),co=cos(e),si=sin(e);
       let gx=G[l]*co+G[l+2]*si,gz=-G[l]*si+G[l+2]*co;
       const gy=G[l+1]*u-gz*v;
       const open=4*blend*(1-blend);
       x=mix(x,(gx*ct-gy*st)*gs,blend)+open*(a-.5)*6;
       y=mix(y,(gx*st+gy*ct)*gs+.59,blend)+open*(f-.5)*5.32;
       z=mix(z,(gz*u+G[l+1]*v)*gs,blend)+open*(id-.5)*6;
       lum=mix(lum,(.08+.46*G[l+3]**2+Math.exp(-gr*1.2)*.26)*(a>.96?2.4:1),blend);
       b=mix(b,.83+f**3*1.5+(a>.98?2.2:0),blend)
     }
     if(lum<.017)continue;
     const depth=19.6/(19.6-z);
     const cx=w*.5+x*q*depth,cy=h*(.5+.006*(s.zoom-1))-y*q*depth;
     if(cx<1||cy<1||cx>=w-2||cy>=h-2)continue;
     let c0=col<2.5?Math.min(1,col|0):Math.max(3,Math.min(4,col|0)),cc=clamp(col-c0);
     const base=palette[c0],tip=palette[c0+1],gs1=palette[a<.63?5:4],gs2=palette[2],gc=f**4*.88;
     const power=lum*weight*pixel*flicker*235*depth*(s.pulse<0?1:1+1.7*Math.exp(-((y+4.9-s.pulse*11)**2)));
     const red=mix(mix(base[0],tip[0],cc),mix(gs1[0],gs2[0],gc),blend)*power;
     const green=mix(mix(base[1],tip[1],cc),mix(gs1[1],gs2[1],gc),blend)*power;
     const blue=mix(mix(base[2],tip[2],cc),mix(gs1[2],gs2[2],gc),blend)*power;
     const sz=Math.min(15,b*pixel*depth),R=Math.max(1.06,sz*.8),rad=R*R,amp=Math.min(1,sz*sz*.82);
     let limitX=Math.min(w-1,cx+R),limitY=Math.min(h-1,cy+R);
     for(let yy=Math.max(0,Math.ceil(cy-R));yy<=limitY;yy++){
       const off=(yy-cy)*(yy-cy);
       for(let xx=Math.max(0,Math.ceil(cx-R));xx<=limitX;xx++){
         let d=1-((xx-cx)*(xx-cx)+off)/rad;if(d<=0)continue;
         const j1=(xx+yy*w)*4,val=d*d*d*amp;
         buf[j1]+=red*val;buf[j1+1]+=green*val;buf[j1+2]+=blue*val
       }
     }
     if((k===5||k===3&&b>5)&&power>76&&m<.6)glints.push(cx,cy,sz*2.29);
   }
   for(let i=0;i<effects.n;i++){
     const j=i*3,k=i*4;
     let x=effects.xyz[j]*w,y=effects.xyz[j+1]*h,diam=effects.xyz[j+2]*h*.001;
     let radius=Math.max(1.21,diam*.77),power=Math.min(1,diam*.86)*213;
     const width=Math.min(w-1,x+radius),height=Math.min(h-1,y+radius);
     for(let v=Math.max(0,Math.ceil(y-radius));v<=height;v++){
       for(let u=Math.max(0,Math.ceil(x-radius));u<=width;u++){
         let d=1-((x-u)**2+(y-v)**2)/(radius*radius);if(d<=0)continue;
         let off=(u+v*w)*4,l=power*d*d*d;
         buf[off]+=effects.rgb[k]*l;buf[off+1]+=effects.rgb[k+1]*l;buf[off+2]+=effects.rgb[k+2]*l
       }
     }
     if(effects.rgb[k+3]&&effects.rgb[k]>.4)glints.push(x,y,diam*2)
   }
   dots.putImageData(img,0,0);
   c.globalCompositeOperation='source-over';c.fillStyle='#04040b';c.fillRect(0,0,w,h);c.globalAlpha=1-.73*m;c.drawImage(b,0,0);
   c.globalAlpha=1;c.globalCompositeOperation='lighter';
   c.drawImage(layer,0,0);
   blur.imageSmoothingQuality='medium';
   blur.drawImage(layer,0,0,soft.width,soft.height);
   c.globalAlpha=.92;c.drawImage(soft,0,0,w,h);
   c.globalAlpha=.58;c.filter='blur('+Math.ceil(h*.014)+'px)';c.drawImage(soft,0,0,w,h);c.filter='none';
   const {water,star,center}=optical(s);
   const lake=h*(1-water);
   if(m<.7){
     for(let yy=lake;yy<h;yy+=1.69){
        let f=(yy-lake)/h,rnd=sin(yy*23.49+T*.82)*sin(yy*2.13+T*.17);
        const ty=Math.max(0,lake-f*h*(1.25+rnd*.6));
        c.globalAlpha=(1-m)*(.46+.43*rnd)*Math.exp(-f*7.1);
        c.drawImage(layer,0,ty,w,2+(rnd+1)*5,rnd*h*.028,yy,w,1.54);
     }
   }
   c.globalAlpha=1;
   for(let j=0;j<glints.length;j+=3)spark(c,glints[j],glints[j+1],glints[j+2],'#ffeacf');
   c.globalAlpha=1-sin(Math.PI*m);let yy=h*(1-mix(star,center,m));
   spark(c,w*.5,yy,h*s.fit*s.zoom*.045,'#ffe7a1');halo(c,w*.5,yy,h*.122*s.fit*s.zoom,'#ffb973',.29);
   c.globalAlpha=1
 }
 return {draw,resize}
}
