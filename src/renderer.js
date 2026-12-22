import * as T from 'three';
import {seeded,TOP,clamp,sin,cos} from './seeds.js';
import {landscape} from './alps.js';
import {particleVertex,particleFragment,planeVertex,blurPass,defs} from './light.js';
import {heavens,finalPass} from './sky.js';

// The same optics are used for the points and the reflection.
export function optical(s){
 const project=(y,z=0)=>{y-=3.56;return (y*cos(s.tilt)-z*sin(s.tilt))*19.6/(19.6-y*sin(s.tilt)-z*cos(s.tilt))*s.fit*s.zoom/10.5-.006*(s.zoom-1)};
 return {water:.5+project(.046),star:.5+project(TOP+.017*sin(s.t*1.13)),center:.5+.59*s.fit*s.zoom/10.5}
}

const starVertex=defs+`
 attribute vec4 air;
 varying vec3 light;
 varying float isStar;
 varying float softness;
 void main(){
   float id=air.w;
   bool snow=air.z>1.;
   float speed=fract(312.24*id),s=air.x;
   float a=position.x,b=position.y;
   float pulse1=sin(clock*(.377+speed*1.83)+id*634.);
   float lum=air.y*(.85+.4*pulse1)*min(1.,sqrt(res.x/res.y+.16));
   if(snow){
      a=fract(a+sin(clock*.23+id*38.)*.023+.011*sin(clock*.7+id*113.)+.08*spin*position.z);
      b=fract(b-clock*(.012+.066*position.z));
      lum*=smoothstep(0.,.12,b);
   }else{
      a=fract(a-sin(.055*clock+id)*.006-.013*spin);
      lum*=smoothstep(.437,.631,b);
      if(id<.042)lum*=1.+3.*pow(abs(pulse1),5.);
   }
   vec3 col=mix(palette[5],palette[2],snow?.74:fract(id*2361.));
   float pixel=clamp(res.y/1000.,.62,3.4);
   isStar=air.z==1.?1.:0.;
   softness=snow?position.z*.85:0.;
   float size=s*pixel*(isStar>.5?6.:2.);
   gl_PointSize=clamp(size,1.75,88.);
   light=col*lum*gain*min(1.,size*size*.327);
   gl_Position=vec4(a*2.-1.,b*2.-1.,0.,1.);
 }
`;
function airField(){
 const pos=[],meta=[],random=seeded(120128);
 for(let i=0;i<4910;i++){
   const z=random(),big=i%111===0,snow=i>=4390;
   pos.push(random(),random(),z);
   if(!snow)meta.push(big?random(2.2,5):random(.37,1.51),big?random(.23,1.1):random(.046,.63),big?1:0,random());
   else meta.push(.66+z**4*6,.098+random()*.50*(1.-z*.71),2,random())
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geom.setAttribute('air',new T.Float32BufferAttribute(meta,4));return geom
}
export function startGPU(canvas,data,effects){
 let gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',depth:false});
 if(!gl)return null;
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:false,antialias:false});
 const float=!!gl.getExtension('EXT_color_buffer_float');
 const scene=new T.Scene(),cam=new T.Camera();
 const u={};
 function uniform(k,v){u[k]={value:v}}
 for(let n of ['clock','spin','tilt','shift','zoom','fit','hover','pulse','twinkle','lake','slide','aspect'])uniform(n,0);
 uniform('gain',float?1:.292);
 uniform('touch',new T.Vector2(2,2));uniform('flare',new T.Vector4());
 uniform('palette',Array.from({length:7},()=>new T.Vector3()));
 uniform('res',new T.Vector2());uniform('pixel',new T.Vector2());
 const mountain=new T.CanvasTexture(landscape());mountain.colorSpace=T.NoColorSpace;mountain.anisotropy=4;uniform('alpine',mountain);
 const seed=seeded(717381);
 const noise=new T.DataTexture(Uint8Array.from({length:65536},()=>seed()*256),256,256,T.RedFormat);
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.magFilter=noise.minFilter=T.LinearFilter;noise.needsUpdate=true;
 uniform('textureNoise',noise);
 const geo=new T.BufferGeometry();
 for(let [name,dataArray,itemSize] of [['position',data.p,3],['attributes',data.m,4],['spiral',data.g,4]])geo.setAttribute(name,new T.BufferAttribute(dataArray,itemSize));
 const addPoints=(geo,vertexShader)=>{
    let mat=new T.ShaderMaterial({uniforms:u,vertexShader,fragmentShader:particleFragment,transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false});
    const cloud=new T.Points(geo,mat);cloud.frustumCulled=false;scene.add(cloud);return cloud
 };
 addPoints(geo,particleVertex);
 const dust=addPoints(airField(),starVertex);
 const firework=new T.BufferGeometry();
 const dotPos=new T.BufferAttribute(effects.xyz,3).setUsage(T.DynamicDrawUsage),radiance=new T.BufferAttribute(effects.rgb,4).setUsage(T.DynamicDrawUsage);
 firework.setAttribute('position',dotPos);firework.setAttribute('fireTone',radiance);
 const display=addPoints(firework,defs+`
   attribute vec4 fireTone;
   varying vec3 light;
   varying float isStar,softness;
   void main(){
     gl_Position=vec4(position.x*2.-1.,1.-position.y*2.,0.,1.);
     isStar=fireTone.w;softness=0.;
     float size=position.z*(2.+4.*isStar)*res.y/1000.;
     gl_PointSize=clamp(size,1.5,450.);
     light=fireTone.rgb*gain*min(1.,size*size*.44444);
   }`);
 uniform('sparkLight',effects.ripples);
 uniform('fireTime',0);
 const image=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;image.add(quad);
 function pass(fragmentShader){return new T.ShaderMaterial({uniforms:u,vertexShader:planeVertex,fragmentShader,depthWrite:false,depthTest:false})}
 const output=pass(finalPass),sky=pass(heavens),blur=pass(blurPass);
 const buffer=(hdr=true)=>new T.WebGLRenderTarget(1,1,{type:hdr&&float?T.HalfFloatType:T.UnsignedByteType,depthBuffer:false,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const texSky=buffer(false),frame=buffer(),levels=Array.from({length:5},()=>buffer());
 uniform('clouds',texSky.texture);uniform('baseMap',frame.texture);uniform('image',null);
 levels.forEach((v,i)=>uniform('glow'+(i+1),v.texture));
 renderer.setClearColor(0x000000,1);
 const paint=(mat,tex)=>{quad.material=mat;renderer.setRenderTarget(tex);renderer.render(image,cam)};
 function resize(w,h){
   renderer.setSize(w,h,false);frame.setSize(w,h);u.res.value.set(w,h);
   levels.forEach((rt,i)=>rt.setSize(Math.ceil(w/(2**(i+1))),Math.ceil(h/(2**(i+1)))));
   texSky.setSize(Math.ceil(w*.78),Math.ceil(h*.78));u.aspect.value=w/h;
   dust.geometry.setDrawRange(0,4910);
   paint(sky,texSky);renderer.setRenderTarget(null);
 }
 function draw(s){
   const {water,star,center}=optical(s);
   u.clock.value=s.t;u.spin.value=s.spin;u.tilt.value=s.tilt;
   u.fit.value=s.fit;u.zoom.value=s.zoom;u.shift.value=s.m;
   u.touch.value.set(s.tx,s.ty);
   u.twinkle.value=s.hot;
   u.hover.value=s.hover;
   u.pulse.value=s.pulse;
   u.lake.value=water;u.slide.value=.5*sin(s.spin*.65);
   const glint=(.89+.11*sin(s.t*1.4));
   u.flare.value.set(0,star+(center-star)*s.m,s.fit*s.zoom*(1+.86*s.m),glint*(1-sin(s.m*Math.PI)**.5)*(1+s.hover));
   s.palette.forEach((val,i)=>u.palette.value[i].fromArray(val));
   display.visible=effects.n>0;u.fireTime.value=display.visible?1:0;
   if(display.visible){
     firework.setDrawRange(0,effects.n);
     for(let attr of [dotPos,radiance]){
       attr.clearUpdateRanges();attr.addUpdateRange(0,effects.n*attr.itemSize);attr.needsUpdate=true
     }
   }
   renderer.setRenderTarget(frame);renderer.render(scene,cam);
   let source=frame;
   for(let i=0;i<5;i++){
     u.image.value=source.texture;
     let step=i===0?.67:1.126;
     u.pixel.value.set(step/source.width,step/source.height);
     paint(blur,levels[i]);source=levels[i];
   }
   paint(output,null)
 }
 return {resize,draw,renderer,gl}
}
