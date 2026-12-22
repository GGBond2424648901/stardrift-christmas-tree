import {clamp,sin,cos,smooth,seeded,TAU} from './seeds.js';
import {pyroSound,starChord} from './music.js';

// Screen coordinates are fractions, particle diameters are relative to a 1000-pixel frame.
// The two renderers share the same three-dimensional shell trajectories and trail samples.
const amber=[1,.397,.058],cream=[1,.827,.468],lemon=[1,.647,.157],ice=[.12,.559,1],ruby=[1,.037,.132],orchid=[.633,.203,1],pink=[1,.158,.391],mint=[.047,1,.652];
const book=[
 [amber,cream,ruby,lemon,ice,pink,amber],
 [ice,cream,orchid,mint,pink,ice,lemon],
 [pink,lemon,ruby,cream,orchid,pink,amber],
 [mint,lemon,ruby,amber,ice,mint,lemon]
];
// x, y, radius. Height is the unit of radius in a landscape composition, width in portrait.
const wide=[[.685,.29,.164],[.382,.173,.115],[.176,.512,.092],[.872,.365,.133],[.645,.143,.128],[.335,.399,.116]];
const middle=[[.707,.303,.128],[.371,.147,.104],[.176,.498,.096],[.875,.416,.119],[.668,.148,.108],[.304,.432,.116]];
const square=[[.747,.177,.119],[.168,.386,.122],[.684,.385,.099],[.318,.094,.076],[.856,.42,.126],[.198,.313,.129]];
const tall=[[.23,.27,.172],[.788,.399,.158],[.675,.195,.108],[.162,.43,.139],[.829,.37,.137],[.269,.268,.183]];
const times=[1.78,2.14,2.66,3.02,3.62,3.89];
const random=seeded(3162874);
const cap=36000;
function shell(j,rnd,tints){
 const rays=[],golden=j===0||j===5,ring=j===2||j===4;
 const tint=tints[[0,2,4,5,3,6][j]];
 const count=golden?186:136;
 const offset=rnd(0,TAU);
 for(let i=0;i<count;i++){
   let inner=i%5===0;
   let z=ring&&i%3!==0?rnd(-.022,.022):rnd(-1,1);
   let length=(inner?rnd(.27,.63):rnd(.83,1.05))*Math.sqrt(1-z*z);
   let a=offset+i*2.39996322+rnd(-.028,.028);
   const color=inner?cream:i%7===1?lemon:i%11===3?cream:tint;
   let scale=rnd(.68,1.32),life=rnd(1.13,2.15)*(golden?1.32:1.05);
   rays.push({x:cos(a)*length,y:sin(a)*length,z,scale,a:offset+i*1.3712,life,
      lag:rnd(0,.039),speed:rnd(2.39,3.7),color,fine:i%4===0,spike:i%13===1,trail:golden?rnd(.5,.87):rnd(.23,.48)})
 }
 return {rays,tint,up:false,bang:false,delay:times[j],j,wind:rnd(-.071,.071),drift:rnd(-.42,.42),golden}
}

export function festival(reduced){
 const xyz=new Float32Array(cap*3),rgb=new Float32Array(cap*4),ripples=new Float32Array(24);
 const field={xyz,rgb,ripples,n:0,glint:0};
 let rounds=[],dust=[],started=-50,topLit=false,theme=0,nextDrag=0;
 let aspect=1,K=1,opacity=1;
 function point(x,y,r,c,intensity,spike=0){
   if(intensity<.004||x<-.05||x>1.05||y<-.05||y>1.05||field.n>=cap)return;
   const n=field.n++,a=n*3,b=n*4;
   xyz[a]=x;xyz[a+1]=y;xyz[a+2]=r*K;
   intensity*=opacity;
   rgb[b]=c[0]*intensity;rgb[b+1]=c[1]*intensity;rgb[b+2]=c[2]*intensity;rgb[b+3]=spike
 }
 function pop(t,x,y,scale=1){
   if(reduced)return;
   let count=Math.round(36*scale);
   for(let i=0;i<count;i++){
     let ang=random()*TAU,speed=random(.026,.176)*scale;
     dust.push({t,x,y,vx:cos(ang)*speed,vy:sin(ang)*speed-.045,r:random(2.4,6.62)*Math.sqrt(scale),life:random(.42,1.31),tint:i%4===1?book[theme][0]:cream,glow:i%5===1})
   }
   if(dust.length>335)dust.splice(0,dust.length-335)
 }
 function trace(t,x,y){
   if(t>nextDrag){nextDrag=t+.027;pop(t,x,y,.22)}
 }
 function begin(t,id){
   started=t;theme=id;topLit=false;
   rounds=times.map((delay,i)=>shell(i,random,book[id]));
 }
 function stop(){started=-50;rounds=[];ripples.fill(0);field.n=0;field.glint=0}
 function twine(age,cx,sy,by){
   let height=by-sy;
   if(age>2.32)return;
   // Three luminous strands climbing around the actual projected tree.
   for(let i=0;i<280;i++){
     let trail=i/279,u=(age-trail*.61)/1.57;
     if(u<0||u>1)continue;
     const a=u*TAU*3.15-1.7;
     const r=height*(1-u)**.92*.479;
     let depth=cos(a),x=cx+sin(a)*r/aspect,y=by-height*u+.118*r*depth;
     let light=(1-trail)**1.42*clamp(.62+.75*depth,.14,1);
     const spread=(.0005+trail*.009)*K;
     point(x,y,2.8+3.1*light,amber,.83*light);
     if(i%2===0)point(x+spread*cos(i*67)/aspect,y+spread*sin(i*37),2.75,cream,light*.97);
     if(i%3===1)point(x+spread*sin(i*79)*3/aspect,y+spread*cos(i*9)*3,4.8,lemon,light);
     if(i%17===4)point(x,y,6.4,cream,1.31*light,1);
     if(i===0){point(x,y,14,cream,light*4,1);point(x,y,51,amber,.63*light)}
   }
 }
 function burst(q,age,x,y,r){
   // The ascending comet slows down as it approaches the shell's centre.
   if(age<-.8||age>2.88)return;
   if(!q.up){
     if(age<-.37&&(q.j===0||q.j===3||q.j===5))pyroSound('up',x);
     q.up=true
   }
   if(age<.21){
     for(let i=0;i<95;i++){
       let tail=i/94,l=age+.8-tail*.242;if(l<0||l>.8)continue;
       let remain=(1-l/.8)**1.52;
       let u=x+r/aspect*(remain*q.drift+.045*sin(remain*6)+.038*tail*sin(i*5+q.j));
       let v=y+(.642-y)*remain+tail*r*.029*cos(i*2.399);
       point(u,v,i?1.56+1.64*(1-tail):7.5,i%2?amber:cream,(1-tail)**1.72*1.4,i===0?1:0);
       if(i===0)point(u,v,17,amber,.59)
     }
   }
   if(age<0)return;
   if(!q.bang){
     if(age<.2)pyroSound('boom',x,q.golden);
     q.bang=true
   }
   const fall=aspect<.66?.21:.221;
   let flash=Math.exp(-age*8.5);
   if(age<1.49){
     point(x,y,181,q.tint,.114*Math.exp(-2.34*age));
     point(x,y,23,cream,flash*3,1);
     point(x,y,134,q.tint,flash*.32);
     point(x,y,57,cream,flash*.47)
   }
   const pos=q.j*4,wet=Math.exp(-age*1.57)*(.98+flash*.86);
   ripples[pos]=x;
   for(let d=0;d<3;d++)ripples[pos+d+1]=q.tint[d]*wet*opacity;
   // Perspective, drag, crosswind, gravity and a fading incandescent wake for every spark.
   for(let p of q.rays){
     let t=age-p.lag;if(t<=0||t>=p.life)continue;
     const life=t/p.life,fade=(1-life)**1.13;
     let intensity=fade*p.scale*(.9+.48*smooth(.1,.53,t))*(.89+.18*sin(t*17+p.a)+.16*sin(t*36+3*p.a));
     const len=p.trail*(1-.31*life),steps=p.fine?13:q.golden?39:25;
     for(let i=0;i<=steps;i++){
       const j=i/steps,u=t-j*len;
       if(u<0)break;
       const d=1-Math.exp(-u*p.speed),k=d/(1-.14*d*p.z);
       let xx=p.x*k+q.wind*u*u,yy=p.y*k+fall*(.7+p.scale*.3)*u*u;
       let tail=.0091*j;
       if(i){
         xx+=tail*sin(p.a+7.24*i);
         yy+=tail*cos(p.a+1.87*i);
       }
       let px=x+xx*r/aspect,py=y+yy*r;
       let strength=intensity*(i===0?2.08:((1-j)**1.14)*(p.fine?.36:.69));
       if(i&&q.golden&&t>.55)strength*=.58+.5*sin(p.a*4.+i*3.22+t*24.);
       const spike=p.spike&&i===0;
       let radius=(spike?4.93:i===0?3.36:2.37-j*.57)*p.scale*(1-.24*life);
       point(px,py,radius,i<3?p.color:q.golden&&i%5===1?amber:p.color,strength,spike?1:0);
       if(!i&&q.golden&&!p.fine&&t>.42&&sin(p.a*77+t*19)>.41){
          point(px+.028*r*cos(p.a)/aspect,py+r*(.032+.05*life),2.7,cream,fade*1.19)
       }
     }
   }
 }
 function update(t,s,optics,w,h){
   aspect=w/h;K=clamp(Math.sqrt(aspect*.87),.598,1);
   field.n=0;field.glint=0;ripples.fill(0);
   const age=t-started,sy=1-optics.star,by=1-optics.water;
   opacity=1;
   if(age>=0&&age<7.1&&rounds.length){
     const apex=reduced?.3:1.56;
     if(!topLit&&age>=apex){
       topLit=true;starChord();pop(t,.5,s.m>.5?1-optics.center:sy,1.31)
     }
     field.glint=(reduced?.075:.235)*Math.exp(-((age-apex)**2)*17);
     if(reduced){
       // Still constellations that cross-fade instead of travelling across the screen.
       opacity*=smooth(.34,1.18,age)*(1-smooth(4.95,6.55,age))
     }else if(s.m<.05)twine(age,.5,sy,by);
     const layout=aspect<.66?tall:aspect<1.08?square:aspect<1.44?middle:wide;
     for(let q of rounds){
       let [x,y,r]=layout[q.j];
       if(aspect>2.18&&q.j===1)x=.365;
       if(reduced){
         if(q.j>=2)continue;
         q.bang=q.up=true
       }
       burst(q,reduced?.57:age-q.delay,x,y,r*Math.min(1,aspect))
     }
   }
   opacity=1;
   for(const p of dust){
     const u=t-p.t,d=(1-Math.exp(-2.8*u))*.36;
     point(p.x+p.vx*d*K/aspect,p.y+(p.vy*d+.041*u*u)*K,p.r*(1-.38*u/p.life),p.tint,(1-u/p.life)*1.32,p.glow?1:0)
   }
   if(dust.length)dust=dust.filter(p=>t-p.t<p.life);
 }
 return {field,begin,stop,update,pop,trace}
}

