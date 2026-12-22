import {createSeeds,clamp,mix,sin,smooth} from './seeds.js';
import {startGPU,optical} from './renderer.js';
import {startCPU} from './canvas.js';
import {resizeLetters,drawInscription,greeting} from './inscription.js';
import {festival} from './fireworks.js';
import {ring,toggleMusic} from './music.js';

const $=id=>document.getElementById(id),buttons=Array.from(document.querySelectorAll('.hue'));
const lettering=$('letter'),music=$('sound'),full=$('full'),morph=$('morph');
let canvas=$('art');
const themes=[
 [[1,.13,.018],[1,.486,.115],[1,.874,.53],[1,.003,.032],[1,.058,.296],[.158,.496,1.],[.589,.211,1.]],
 [[.03,.11,1],[.066,.712,1],[.854,1,1],[.284,.071,1],[.738,.338,1],[.068,.766,1],[.259,.112,1]],
 [[1,.008,.074],[1,.112,.295],[1,.812,.694],[1,.245,.037],[1,.547,.17],[.451,.154,1],[1,.089,.473]],
 [[.008,.168,.135],[.021,.741,.389],[.914,1,.758],[1,.062,.013],[1,.55,.119],[.024,.628,.643],[.165,.192,.967]]
];
let chosen=0,from=themes[0],mixTime=1;
const s={zoom:1,t:0,spin:1.58,tilt:-.034,fit:1,m:0,pulse:-1,hover:0,hot:0,tx:-5,ty:-5,palette:from.map(row=>row.slice())};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const show=festival(reduce),data=createSeeds();
const lines=['愿你平安喜乐，岁岁如愿','愿你所念，皆有回响','愿你有灯可等，有人可拥','愿每一场雪，都捎来好消息','愿你心有星光，一路明亮'];
let line=0,nextShow=.74,started=-50,lastTouch=-50,showing=false,manual=false,announced=false;
const blessing=$('blessing');
let gpu,view,w=0,h=0,width,height,density=1;
try{gpu=startGPU(canvas,data,show.field)}catch(e){console.warn('3D',e.message)}
if(!gpu){
 let other=canvas.cloneNode();canvas.replaceWith(other);canvas=other;
 view=startCPU(canvas,data,show.field)
}else view=gpu;
let galaxy=0,yaw=1.58,pitch=-.034,scale=1,velocity=0,hover=0,heat=0,lastPointer=-1,elapsed=0;
const mobile=matchMedia('(pointer: coarse)').matches;
let messageTimer;
function notify(msg){
 const note=$('note');note.textContent=msg;note.classList.add('visible');clearTimeout(messageTimer);
 messageTimer=setTimeout(()=>note.classList.remove('visible'),1770)
}
function state(el,on,a,b){
 el.setAttribute('aria-pressed',String(on));el.title=on?b:a;el.setAttribute('aria-label',el.title.split(' (')[0])
}
function size(force=false){
 const nw=innerWidth||1,nh=innerHeight||1;
 if(force!==true&&w===nw&&h===nh)return;
 w=nw;h=nh;
 const ratio=w/h;
 s.fit=Math.min(1,ratio/.719);
 if(ratio<.66)s.fit=Math.min(.736,ratio/.7);
 const maxPixels=gpu?(mobile?2030000:3520000):1260000;
 const ratioMax=gpu?Math.min(2.8,Math.max(2.1,devicePixelRatio)):1.7;
 const d=Math.min(ratioMax,Math.sqrt(maxPixels/(w*h)),5120/Math.max(w,h))*density;
 width=Math.max(2,Math.round(w*d));height=Math.max(2,Math.round(h*d));
 view.resize(width,height);
 resizeLetters(lettering,w,h);
 view.draw(s)
}
addEventListener('resize',size);
document.addEventListener('visibilitychange',()=>{prior=0});
let messageLost=false;
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();messageLost=true;notify('正在恢复星光…')});
canvas.addEventListener('webglcontextrestored',()=>{messageLost=false;size(true)});
function sweep(){if(!reduce)s.pulse=0}
function finishWish(){
 showing=false;show.stop();document.body.classList.remove('reading')
}
function wish(byHand=true){
 if(byHand&&elapsed-lastTouch<.48)return;
 if(byHand){
   lastTouch=elapsed;
   if(!galaxy){scale=Math.min(1,scale);pitch=-.034}
   let sy=1-(galaxy?optical(s).center:optical(s).star);
   show.pop(elapsed,.5,clamp(sy,.04,.96),1.17);ring(.45,true);
 }
 manual=byHand;started=elapsed;nextShow=elapsed+16;
 showing=true;announced=false;
 document.body.classList.remove('reading');
 show.begin(elapsed,chosen);sweep()
}
function updateWish(){
 if(elapsed>=nextShow&&!fingers.size&&!galaxy&&s.m===0&&scale<1.13&&!saving)wish(false);
 if(showing){
   const age=elapsed-started;
   if(!announced&&age>=(reduce?.04:manual?.35:1.42)){
     blessing.textContent=lines[line++%lines.length];
     document.body.classList.add('reading');announced=true
   }
   if(age>8.29)finishWish();
 }
 show.update(elapsed,s,optical(s),w,h)
}
$('make').onclick=()=>wish();
function setTheme(id){
 if(chosen===id){sweep();ring(id/4);return}
 from=s.palette.map(v=>v.slice());mixTime=0;chosen=id;
 buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===id)));
 ring(id/4);sweep()
}
buttons.forEach((el,id)=>{el.onclick=()=>setTheme(id)});
function transform(){
 finishWish();nextShow=elapsed+9;
 galaxy=1-galaxy;
 morph.setAttribute('aria-pressed',String(!!galaxy));
 morph.lastElementChild.textContent=galaxy?'聚成圣树':'化作星河';
 canvas.setAttribute('aria-label',(galaxy?'三维粒子星系，点按聚成圣树。':'三维粒子圣诞树，点击树顶星许愿，点击树身切换星系。')+'拖动旋转，滚轮或双指缩放。');
 scale=1;pitch=-.034;velocity=0;
 s.pulse=-1;
 if(!galaxy)yaw+=1.97;
 ring(.42,true)
}
morph.onclick=transform;
const fingers=new Map();
let dragging=false,pinch=0,originZoom=1,pressed=0;
function distance(){
 const [a,b]=fingers.values();return Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))
}
function atStar(e){
 return !galaxy&&s.m<.01&&Math.hypot(e.clientX-w*.5,e.clientY-h*(1-optical(s).star))<Math.max(24,h*.072*s.fit*s.zoom)
}
function focus(e){
 s.tx=(e.clientX-w*.5)/h;s.ty=.5-e.clientY/h;
 heat=1;lastPointer=elapsed;
 const bright=atStar(e)?.2:0;
 canvas.classList.toggle('near',!!bright);
 if(!hover&&bright&&!dragging&&s.pulse<0&&elapsed>1.6)sweep();
 hover=bright
}
function hideCursor(){hover=0;heat=0;canvas.classList.remove('near')}
canvas.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'&&e.button!==0)return;
 focus(e);
 canvas.setPointerCapture(e.pointerId);
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:e.timeStamp});
 if(fingers.size===1){
  velocity=0;dragging=false;pressed=e.timeStamp
 }else{
  pinch=distance();originZoom=scale;dragging=true
 }
});
canvas.addEventListener('pointermove',e=>{
 focus(e);
 const f=fingers.get(e.pointerId);
 if(!f)return;
 const dx=e.clientX-f.x,dy=e.clientY-f.y,dt=clamp((e.timeStamp-f.t)/1000,.008,.1);
 f.x=e.clientX;f.y=e.clientY;f.t=e.timeStamp;
 if(fingers.size>1){scale=clamp(originZoom*distance()/pinch,.63,2.25);return}
 if(!dragging&&Math.hypot(f.x-f.x0,f.y-f.y0)<5)return;
 dragging=true;
 show.trace(elapsed,e.clientX/w,e.clientY/h);
 const dxAngle=dx*5.32/(Math.min(h,w)*Math.sqrt(scale))*(1+1.05*s.m);
 yaw+=dxAngle;velocity=mix(velocity,clamp(dxAngle/dt,-8,8),.41);
 pitch=clamp(pitch+dy*1.67/(h*s.fit),-.304-.53*galaxy,.28+.24*galaxy);
});
function up(e){
 let last=fingers.get(e.pointerId);if(!last)return;
 fingers.delete(e.pointerId);
 if(fingers.size===0){
   const tap=!dragging&&e.timeStamp-pressed<810&&e.type==='pointerup'&&Math.hypot(e.clientX-last.x0,e.clientY-last.y0)<7;
   dragging=false;
   if(e.timeStamp-last.t>112)velocity=0;
   if(tap){
     if(atStar(e))wish();
     else{transform();show.pop(elapsed,e.clientX/w,e.clientY/h,.88)}
   }
   if(e.pointerType!=='mouse')hideCursor()
 }
}
for(let action of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(action,up);
canvas.addEventListener('pointerleave',hideCursor);
canvas.addEventListener('wheel',e=>{
 e.preventDefault();
 scale=clamp(scale*Math.exp(-clamp(e.deltaY*(e.deltaMode===1?.032:e.deltaMode===2?.24:.00137),-.39,.39)),.63,2.25)
},{passive:false});
function home(){
 scale=1;pitch=-.034;yaw=1.58+Math.round((yaw-1.58)/6.2831853)*6.2831853;velocity=0
}
let pending=true;
function syncSound(on){
 music.removeAttribute('data-wait');
 state(music,on,'开启声音 (M)','关闭声音 (M)')
}
setTimeout(()=>{
 if(!pending)return;
 music.setAttribute('data-wait','');
 music.title='浏览器正在等待操作，点按播放声音 (M)';
 music.setAttribute('aria-label','点按播放声音')
},650);
async function autoplay(e){
 if(!pending||e?.target?.closest?.('#sound')||e?.key?.toLowerCase()==='m')return;
 try{let on=await toggleMusic(true);if(pending&&on){syncSound(on);pending=false}}catch{}
}
for(let name of ['pointerdown','click','keydown','touchend'])addEventListener(name,autoplay,true);
music.onclick=async()=>{
 const turnOn=pending||music.getAttribute('aria-pressed')!=='true';
 pending=false;
 try{syncSound(await toggleMusic(turnOn))}catch{syncSound(false);notify('浏览器未能播放声音')}
};
let clean=false,idle;
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function wake(){
 document.body.classList.remove('cinema');clearTimeout(idle);
 if(isFull()||clean)idle=setTimeout(()=>{if(!fingers.size)document.body.classList.add('cinema')},3250)
}
function display(){
 state(full,isFull()||clean,'全屏欣赏 (F)','退出全屏 (F)');
 wake();size()
}
for(let name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,display);
for(let evt of ['pointermove','pointerdown','pointerup','wheel','keydown'])addEventListener(evt,wake,{passive:true});
full.onclick=async()=>{
 const el=document.documentElement;
 if(clean){clean=false;display();return}
 try{
   if(isFull())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
   else await (el.requestFullscreen||el.webkitRequestFullscreen).call(el)
 }catch{clean=true;display();notify('轻点屏幕可唤出工具')}
};
let saving=false;
$('save').onclick=async()=>{
 if(saving||messageLost)return;
 saving=true;
 try{
   const img=document.createElement('canvas');
   const k=Math.min(4096/Math.max(w,h),Math.sqrt(8400000/(w*h)));
   img.width=Math.round(w*k);img.height=Math.round(h*k);
   const c=img.getContext('2d',{alpha:false});
   if(gpu){
     view.resize(img.width,img.height);
     view.draw({...s,hot:0,hover:0})
   }
   c.drawImage(canvas,0,0,img.width,img.height);
   if(!lettering.classList.contains('hidden')){
     c.shadowColor='#1c082bee';c.shadowBlur=img.width*.003;drawInscription(c,img.width,img.height)
   }
   if(showing)greeting(c,img.width,img.height,announced?blessing.textContent:lines[line%lines.length]);
   if(gpu){view.resize(width,height);view.draw(s)}
   const blob=await new Promise(ok=>img.toBlob(ok,'image/png'));
   if(!blob)throw new Error('png');
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);
   a.download=(galaxy?'星河':'圣诞快乐')+' · '+buttons[chosen].title+'.png';
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);ring(.73);
   notify('已生成高清贺卡')
 }catch{size(true);notify('未能保存，请稍后重试')}
 finally{saving=false}
};
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.key.toLowerCase();
 if(e.target.closest?.('button')&&(k===' '||k==='enter'))return;
 if(k==='arrowleft'||k==='arrowright')yaw+=(k==='arrowleft'?-.24:.24);
 else if(k==='arrowup'||k==='arrowdown')pitch=clamp(pitch+(k==='arrowup'?-.079:.079),-.304-.53*galaxy,.28+.24*galaxy);
 else if(k==='+'||k==='='||k==='-')scale=clamp(scale*(k==='-'?.9:1.11),.63,2.25);
 else if(k==='0'||k==='home')home();
 else if(e.repeat)return;
 else if(+k>=1&&+k<=4)setTheme(+k-1);
 else if(k===' ')transform();
 else if(k==='enter'||k==='w')wish();
 else if(k==='m')music.click();
 else if(k==='s')$('save').click();
 else if(k==='f')full.click();
 else if(k==='escape'&&clean){clean=false;display()}
 else return;
 e.preventDefault()
});
let prior=0,count=0,measure=0,start=0,slow=0;
function render(ms){
 requestAnimationFrame(render);
 if(messageLost||document.hidden)return;
 if(prior&&ms-prior<(gpu?13:29))return;
 const dt=prior?Math.min((ms-prior)*.001,.113):.016;
 prior=ms;elapsed+=dt;
 if(!reduce)s.t+=dt;
 if(!fingers.size){
   yaw+=velocity*dt+(reduce?0:dt*(.096+.149*s.m));
   velocity*=Math.exp(-dt*3.58)
 }
 s.spin=mix(s.spin,yaw,1-Math.exp(-dt*(dragging?29:9)));
 s.zoom=mix(s.zoom,scale,1-Math.exp(-dt*10));
 s.tilt=mix(s.tilt,pitch,1-Math.exp(-dt*13));
 if(s.pulse>=0){s.pulse+=dt*.572;if(s.pulse>1)s.pulse=-1}
 if(elapsed-lastPointer>2.2)heat=hover=0;
 s.hot=mix(s.hot,heat,1-Math.exp(-dt*6));
 s.hover=mix(s.hover,hover+show.field.glint,1-Math.exp(-dt*10));
 if(galaxy!==s.m){
   const step=dt*(reduce?4.4:.373);
   s.m+=clamp(galaxy-s.m,-step,step);
   if(s.m===0)sweep()
 }
 const hidden=s.m>.09||s.zoom>(w/h<1.25?1.25:1.67);
 if(lettering.classList.contains('hidden')!==hidden)lettering.classList.toggle('hidden',hidden);
 if(mixTime<1){
   mixTime=clamp(mixTime+dt*(reduce?8:1.11));let q=smooth(0,1,mixTime);
   for(let i=0;i<7;i++)for(let j=0;j<3;j++)s.palette[i][j]=mix(from[i][j],themes[chosen][i][j],q)
 }
 updateWish();
 view.draw(s);
 // Reduce the number of shaded pixels if the device struggles with sustained playback.
 if(gpu&&density>.6&&!saving&&elapsed>1){
  if(!start)start=ms;
  count++;
  if(ms-start>2380){
    measure=(ms-start)/count;
    if(measure>37)slow++;else slow=0;
    if(slow>=2||measure>61){
      density=Math.max(.59,density*.8);size(true);slow=0
    }
    count=0;start=ms
  }
 }
}
size();autoplay();requestAnimationFrame(render);
