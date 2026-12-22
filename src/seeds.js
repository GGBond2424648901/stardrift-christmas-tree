// All distances are in tree space. The lake is y = 0. Coordinates are fixed at birth.
export const PI=Math.PI, TAU=2*PI, TOP=7.73, BASE=.86;
export const {sin,cos,pow,sqrt,max,min,abs,exp}=Math;
export const clamp=(v,a=0,b=1)=>min(b,max(a,v)),mix=(x,y,t)=>x+(y-x)*t;
export function smooth(a,b,x){let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export function seeded(seed){
 return (lo=0,hi=1)=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return lo+(hi-lo)*seed/4294967296}
}
const width=y=>.026+2.68*clamp((7.31-y)/6.48)**.935;
export function createSeeds(){
 const rnd=seeded(84012), nrm=()=>rnd()+rnd()+rnd()-1.5;
 const limit=340000,P=new Float32Array(3*limit),M=new Float32Array(4*limit),G=new Float32Array(4*limit);
 let n=0;
 function pt(x,y,z,s,b,c,k){
   let m=n*3,j=n*4;P[m]=x;P[m+1]=y;P[m+2]=z;
   M[j]=s;M[j+1]=b;M[j+2]=c;M[j+3]=k+rnd(.004,.994);n++;
 }
 function polar(a,r,y,s,b,c,k){pt(sin(a)*r,y,cos(a)*r,s,b,c,k)}
 // The inner spindle and the fine strands visible between the fir boughs.
 for(let i=0;i<4000;i++){
   let y=rnd(.25,7.32),a=rnd()*TAU;
   polar(a+y*2,(.024+.115*(1-y/7.5))*rnd(.4,1.15),y,rnd(.8,1.9),rnd(.07,.43),rnd(.2,1),0)
 }
 for(let tier=0;tier<16;tier++){
   let f=tier/16,cy=BASE+f*6.49,r0=width(cy),count=Math.round(7+r0*5.2),phase=2.39996*tier;
   for(let j=0;j<count;j++){
     let a=phase+TAU*(j+rnd(-.22,.22))/count;
     let yend=cy+nrm()*.19*(1-.46*f)+.061*cos(5*a+2*f);
     let R=width(yend)*rnd(.866,1.046);
     let arch=rnd(.16,.32)*R+.083, lift=.22+.31*R, sweep=rnd(-.196,.236);
     let seed=rnd(0,6),tone=rnd(.11,.73),glint=rnd(.5,1.25);
     function path(t){
       let ang=a+sweep*(1-t)+.022*sin(t*6+seed);
       let y=yend+lift*(1-t)-arch*.61*sin(t*PI)-.113*sin(2.73*t);
       return [sin(ang)*R*t,y,cos(ang)*R*t]
     }
     for(let i=0;i<Math.floor(R*32)+5;i++){
       let u=rnd(.09,1),[x,y,z]=path(u);
       pt(x+nrm()*.015,y+nrm()*.022,z+nrm()*.015,rnd(.88,2.12),(.14+u*.48)*glint,tone+u*.42,0)
     }
     const pairs=Math.ceil(3+R*4.6);
     for(let k=0;k<pairs;k++)for(let side of [-1,1]){
       let u=.209+.788*(k+rnd(.14,.99))/pairs;
       let [x,y,z]=path(u);
       let l=(.19+.225*R)*rnd(.77,1.23)*(1-.46*u**3);
       let az=a+side*rnd(.49,1.32),dx=sin(az),dz=cos(az);
       let drop=rnd(-.64,.27)+f*.28, curl=rnd(.28,.69)*l;
       let strength=(.21+u*.75)*glint*rnd(.44,1.28),hue=tone+rnd(-.12,.25);
       const steps=Math.round(7+12*l);
       for(let i=0;i<steps;i++){
         let t=(i+rnd(.04,.96))/steps;
         let w=.015+.075*l*sin(t*PI),X=x+l*t*dx,Y=y+l*t*drop-curl*t*(1-t),Z=z+l*t*dz;
         const b=strength*(.34+t*.99);
         pt(X+nrm()*w,Y+nrm()*w,Z+nrm()*w,rnd(.78,2.26),b,clamp(hue+.225*t+.225*u,0,1.5),0);
         if(rnd()<.88){
           let q=rnd(-1,1)*(.095+.161*l)*(1.-.48*t),ss=q>0?1:-1;
           pt(X+q*dz+abs(q)*.46*dx,Y+abs(q)*sin(i*3.1)*.62+nrm()*.052,Z-q*dx+abs(q)*.46*dz,rnd(.6,1.59),b*rnd(.67,1.33),clamp(hue+t*.46+nrm()*.2,0,1.76),0)
         }
       }
       if(u>.41&&rnd()<.24){
         pt(x+l*dx,y+l*drop,z+l*dz,rnd(2.01,4.2),rnd(.65,2.23),rnd(1,2),0)
       }
     }
   }
 }
 const branchCount=n;
 // Filigree boughs: graduated pearl chains curving out from the trunk.
 for(let i=0;i<13;i++){
   const f=i/13,yy=1.04+6.13*f,N=Math.round(6+8*(1-f));
   for(let j=0;j<N;j++){
     const a0=TAU*(j+rnd(.05,.95))/N+i*2.4;
     const h=yy+.194*nrm(),r=(width(h)+.02)*rnd(.944,1.091);
     const slope=.32*r+.25,k=rnd(.116,.36);
     for(let l=-1;l<2;l++){
       const count=Math.floor(r*18+11);
       let sp=rnd(.56,1.52);
       for(let z=0;z<count;z++){
         const u=(z+rnd(-.13,.13))/count, t=.53+.47*u;
         const y=h+slope*(1.-t)-.18*sin(u*PI)+.044*l+.018*nrm();
         const a=a0+k*(1.-u)**1.36+l*u*.069+nrm()*.009;
         const shine=.59+u*.8;
         polar(a,r*t,y,(.94+u*rnd(.15,1.66))*(l===0?1.06:.74),sp*shine*(l===0?1:.39),.98+(l===0?.62:.34)*u,8)
       }
     }
   }
 }
 // Individual free points soften the silhouette without filling the branch gaps.
 for(let j=0;j<12400;j++){
    const y=.7+6.62*(1-sqrt(rnd())),q=rnd(),r=width(y)*rnd(.49,1.09)+.26*q*q;
    polar(rnd(0,TAU),r,y,rnd(.68,2.05),rnd(.12,.69),rnd()<.18?rnd(3.2,4.5):rnd(.08,1.5),0)
 }
 // Continuous orbit with multiple braided fibres and a comet of loose grains.
 function ribbon(t,w) {
   let a=TAU*(4.23*t+.194)+.32*sin(8*t+.6);
   let y=.46+6.97*t+.068*sin(a-.85)*(1.-.44*t)+w;
   return [a,y,width(y)+.304*(1-t)+.095+.105*cos(a*1.21)]
 }
 for(let i=0;i<25500;i++){
   let t=1-sqrt(1-rnd()*.99995);
   if(i%4===0)t=rnd();
   let thread=i%11;
   let shape=1.06+.32*sin(37*t-.42);
   let q=(thread<4?(-.093+.061*thread)+nrm()*.008:nrm()*(thread<9?.12:.37))*shape*(1-.54*t);
   let [a,y,r]=ribbon(t,q*cos(.9*sin(t*16+.3)));
   r+=q*sin(t*16+.3)+.024*nrm();
   a+=nrm()*.017;
   let hue=thread===0?3.88:thread<4?1.43:clamp(.93+.58*nrm()+.29*sin(t*24),.12,2);
   polar(a,r,y,rnd(.69,1.96)*(thread<4?.9:1),rnd(.44,.96)*(thread<4?1.63:.64),hue,2);
 }
 for(let i=0;i<239;i++){
   let t=1-Math.sqrt(1-i/239),[a,y,r]=ribbon(t,0);
   polar(a,r,y,i%7===1?rnd(5.2,8):rnd(2.5,4.3),rnd(1.3,2.9),rnd(1,2),i%7===1?5:2)
 }
 // Perforated spherical ornaments, latitude bands and fine suspension filaments.
 const occ=[];
 for(let row=0;row<8;row++){
   let y0=1.083+row*.782, R=width(y0),num=Math.floor(R*4.29+2);
   for(let j=0;j<num;j++){
    let a=TAU*(j+rnd(-.23,.23))/num+2.368*row;
    let y=y0+rnd(-.235,.235),s=rnd(.137,.216)*(1-.32*row/8),r=width(y)+s*.84+.042;
    let x=r*sin(a),z=r*cos(a);
    let rose=(j+row*5)%5<3,kind=(j+row)%3;
    if(occ.some(b=>(b[0]-x)**2+(b[1]-y)**2+(b[2]-z)**2<(b[3]+s+.07)**2))continue;
    occ.push([x,y,z,s]);
    const N=Math.round(15400*s*s);
    for(let i=0;i<N;i++){
       let v=1-2*(i+.5)/N,rad=sqrt(1-v*v),ang=i*2.399963;
       let sx=rad*sin(ang),sz=rad*cos(ang);
       let line=kind===0?(abs(v)<.04||abs(abs(v)-.27)<.033):kind===1?cos(ang*6+v*5)>.955:abs(v-.21*sin(6*ang))<.045;
       let lit=max(0,.54*v-.57*sx+.613*sz);
       let spec=lit**12;
       pt(x+s*sx,y+s*v,z+s*sz,rnd(1.39,2.31),(.66+spec*1.87+(line?1.23:0))*(rose?1.31:1.02),line?1.52:rose?3.06+spec*1.18:.63+spec*.94,1)
    }
    for(let i=0;i<16;i++)pt(x+nrm()*.008,y+s*(.94+i*.115),z+nrm()*.008,rnd(.95,1.34),rnd(.29,.85),1.22,1)
    pt(x-s*.45,y+s*.58,z+s*.65,rnd(4.6,6.1),2.83,1.8,5)
   }
 }
 // Lights under the boughs. Small warm lights alternate with ruby pinpoints.
 for(let i=0;i<605;i++){
   let y=.89+6.24*(1.-sqrt(rnd())),a=TAU*rnd(),r=width(y)+rnd(-.32,.18),b=rnd();
   let size=2.13+b*b*6.95;
   polar(a,r,y,size,rnd(.93,2.06),i%5<2?3.38+rnd()*.95:rnd(.6,1.98),i%7===1?5:1)
 }
 const jewelCount=n-branchCount;
 // Five-point Christmas star. Each folded triangular face is a plume of particles.
 function tip(i){
   let a=i*PI/5,r=i%2===0?.594:.265;
   return [sin(a)*r,cos(a)*r];
 }
 for(let k=0;k<10;k++){
   let [x,y]=tip(k),[x1,y1]=tip(k+1);
   for(let i=0;i<431;i++){
     let t=rnd(),outer=i<132,d=outer?(i%2?.995:.861)+nrm()*.015:sqrt(rnd())*.955;
     let px=mix(x,x1,t)*d,py=mix(y,y1,t)*d,pz=(1.-d)*.17;
     pt(px,TOP+py,pz,rnd(.94,1.94),outer?rnd(.56,1.28):rnd(.17,.65)*(k%2?.55:1),outer?1.41:k%2?.35:1.08,3)
   }
   if(k%2===0)pt(x,y+TOP,.007,5.8,2.5,1.94,3)
 }
 for(let i=0;i<1030;i++){
   let a=rnd()*TAU,r=.12+.81*rnd()**2,off=cos(a*5);
   pt(r*sin(a),TOP+r*cos(a),nrm()*.27,rnd(.7,1.87),rnd(.12,.66)*(.77+.23*off),rnd(.2,1.45),3)
 }
 pt(0,TOP,.19,15,3.7,1.81,3);
 // Loose embers lifting off the branch ends.
 for(let i=0;i<5220;i++){
   let y=rnd(.39,7.5),r=width(y)+rnd()**3*1.56+rnd(-.04,.3);
   polar(rnd(0,TAU),r,y,rnd(.78,2.43),rnd(.1,.88),rnd()<.17?3.7:rnd(.35,1.59),4)
 }
 const crestCount=n;
 // Silver-gold whirlpools close to the water surface.
 for(let i=0;i<25800;i++){
   let a=rnd(0,TAU),k=i%7,r=k<4?2.11+k*.449+.16*sin(a*2.0+k*.41)+nrm()*.117:rnd()**.63*5.09;
   let y=.054+.043*(1+sin(a*3.+r*4))+nrm()*(k<4?.041:.141);
   polar(a,r,y,rnd(.63,2.21),rnd(.11,.71)*(k<4?.85:.53),k===1?3.75:rnd(.48,1.53),6)
 }
 for(let i=0;i<450;i++){
  let r=rnd(.8,4.42);
  polar(rnd(0,TAU),r,rnd(.04,.34),rnd(1.56,4.33),rnd(.19,1.1),rnd(.84,1.95),6)
 }
 if(n>=limit)throw new RangeError('Increase particle capacity');
 // A matching spiral coordinate for every point, including the star and ornaments.
 for(let i=0;i<n;i++){
   let k=i*4,r=rnd()**.795,cloud=rnd(),arms=i%3,scatter=.025+.225*r*r;
   let a=arms*TAU/3+10.9*(r**.69)+(i%9<3?.349:0)+nrm()*(.28+.5*r)+r*.102*sin(i*1.37);
   if(cloud<.247)a=rnd(0,TAU);
   if(cloud<.108)r*=.235;
   let distance=r*5.86+nrm()*scatter;
   G[k]=sin(a)*distance;G[k+1]=nrm()*(.18+.61*(1-r)**4+(cloud<.17?.61:0));G[k+2]=cos(a)*distance;
   G[k+3]=rnd(.06,.46)+(cloud>.21?.45:0)
 }
 if(__DEV__)console.log('seeds',n,branchCount,jewelCount,crestCount);
 return {p:P.slice(0,n*3),m:M.slice(0,n*4),g:G.slice(0,n*4),n,crestCount}
}
