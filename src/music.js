// Original 6/8 music-box score. The accompaniment and touch notes share a harmony.
const notes=[
 [[50,57,62,66,69], [81,78,0,74,0,69]],
 [[49,57,61,64,69], [76,0,73,69,0,76]],
 [[47,54,62,66,71], [78,0,0,74,78,0]],
 [[42,49,61,66,69], [76,73,69,0,0,66]],
 [[43,50,59,62,67], [71,0,0,74,78,79]],
 [[42,50,57,62,66], [78,76,74,69,0,66]],
 [[40,47,59,62,67], [67,0,71,74,0,76]],
 [[45,52,57,61,64], [73,0,0,0,76,81]],
 [[50,57,62,66,69], [78,0,81,86,0,85]],
 [[49,57,61,64,69], [81,0,76,73,0,0]],
 [[47,54,62,66,71], [74,0,76,78,81,0]],
 [[45,54,61,66,69], [85,0,0,81,0,78]],
 [[43,50,59,62,67], [79,0,76,74,0,71]],
 [[42,50,57,62,66], [69,0,74,78,0,76]],
 [[45,52,57,61,64], [73,76,0,69,0,73]],
 [[50,57,62,66,69], [74,0,0,0,0,0]],
 [[43,50,59,62,67], [83,0,81,79,0,74]],
 [[45,52,57,61,64], [76,0,0,73,0,69]],
 [[42,50,57,62,66], [74,0,78,81,0,76]],
 [[47,54,62,66,71], [78,0,74,71,0,0]],
 [[40,47,59,62,67], [71,0,69,67,0,74]],
 [[45,52,57,61,64], [76,0,79,81,0,73]],
 [[50,57,62,66,69], [74,0,0,0,0,0]],
 [[45,52,57,61,64], [0,0,0,69,73,76]]
];
let ac,master,dry,enabled=true,seq=0,beat,next,timer,stopping,current=0;
function setup(){
 ac=new (window.AudioContext||window.webkitAudioContext)();
 master=ac.createGain();master.gain.value=.0001;
 const peaks=ac.createDynamicsCompressor();peaks.threshold.value=-8;peaks.knee.value=6;peaks.ratio.value=8;peaks.attack.value=.004;peaks.release.value=.154;
 master.connect(peaks);peaks.connect(ac.destination);
 dry=ac.createGain();dry.gain.value=.85;dry.connect(master);
 const room=ac.createConvolver(),length=Math.floor(ac.sampleRate*3.3),buf=ac.createBuffer(2,length,ac.sampleRate);
 for(let c=0;c<2;c++){
    const a=buf.getChannelData(c);
    for(let j=0;j<length;j++)a[j]=(2*Math.random()-1)*Math.pow(1-j/length,3.05)*Math.min(1,j/1418);
 }
 room.buffer=buf;const wet=ac.createGain();wet.gain.value=.41;
 dry.connect(room);room.connect(wet);wet.connect(master);
 beat=.374;next=ac.currentTime+.068;
}
function key(m,t,amp,pan=0,harp=false){
 let base=440*Math.pow(2,(m-69)/12);
 const out=ac.createStereoPanner();out.pan.value=pan;out.connect(dry);
 let envs=harp?[[1,1,2.72],[2.001,.22,1.45],[3.001,.12,.73]]:[[1,1,2.17],[2.009,.25,1.06],[3.97,.063,.32],[5.25,.025,.15]];
 for(let [k,g,d] of envs){
   const o=ac.createOscillator(),e=ac.createGain();
   o.type='sine';o.frequency.value=base*k;
   o.connect(e);e.connect(out);
   const p=e.gain,level=g*amp;
   p.setValueAtTime(0,t);p.linearRampToValueAtTime(level,t+(harp?.038:.009));p.exponentialRampToValueAtTime(level*.34,t+d*.176);p.exponentialRampToValueAtTime(.00002,t+d);
   o.start(t);o.stop(t+d+.045)
 }
}
function schedule(){
 if(!enabled||!ac||ac.state!=='running')return;
 if(next<ac.currentTime-.12)next=ac.currentTime+.03;
 while(next<ac.currentTime+.22){
  let n=seq%6;current=Math.floor(seq/6)%notes.length;
  const [ch,mel]=notes[current];
  let note=mel[n];
  if(note)key(note,next,.09*(n===0?1:.85),.12*Math.sin(seq));
  const index=[0,2,4,1,3,4][n];
  key(ch[index],next+.014,[.057,.028,.018,.032,.018,.016][n],-.22+n*.058,true);
  if(n===0&&current%4===0)key(ch[3]+12,next+.063,.022,.32);
  if(n===0){
   // Sustained open intervals, breathing under the celesta.
   for(let j of [0,1,2]){
     let osc=ac.createOscillator(),vol=ac.createGain(),left=ac.createStereoPanner();
     osc.frequency.value=440*2**((ch[j]-69+.03*Math.sin(seq+j))/12);
     left.pan.value=(j-1)*.44;osc.connect(vol);vol.connect(left);left.connect(dry);
     const t=next+.01;vol.gain.value=0;
     vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime([.024,.014,.009][j],t+.69);
     vol.gain.exponentialRampToValueAtTime(.0001,t+beat*10);
     osc.start(t);osc.stop(t+beat*10+.01)
   }
  }
  next+=beat*(1+.019*Math.cos(seq*.82)+(current===22?.08:0));seq++;
 }
}
function fade(){
 if(!ac)return;
 const active=enabled&&!document.hidden;
 clearTimeout(stopping);clearInterval(timer);
 const t=ac.currentTime,g=master.gain;
 g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(active?1.41:.0001,t+(active?.18:.14));
 if(active){
  ac.resume().then(schedule).catch(()=>{});timer=setInterval(schedule,80);
 }else stopping=setTimeout(()=>ac.suspend(),182);
}
export async function toggleMusic(on){
 if(!ac)setup();enabled=on;
 if(enabled)await ac.resume();
 fade();return enabled
}
document.addEventListener('visibilitychange',fade);
export function ring(a=.5,big=false){
 if(!enabled||!ac||ac.state!=='running')return;
 let chord=notes[current][0],t=ac.currentTime+.027;
 if(!big)key(chord[2+Math.floor(a*2.999)]+12,t,.071,a-.5);
 else for(let i=0;i<10;i++)key(chord[1+i%4]+12*Math.floor(i/4+1),t+i*.114,.051-.0028*i,Math.sin(i)*.32);
}

// Firework sounds are shaped white noise, low sine sweeps and the current chord.
let hiss;
export function starChord(){
 if(!enabled||!ac||ac.state!=='running'||document.hidden)return;
 const ch=notes[current][0],t=ac.currentTime+.013;
 for(let j=0;j<3;j++)key(ch[j+2]+12,t+j*.083,.049-j*.007,(j-1)*.32)
}
export function pyroSound(phase,x,big=false){
 if(!enabled||!ac||ac.state!=='running'||document.hidden)return;
 if(!hiss){
    hiss=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
    let a=hiss.getChannelData(0);
    for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 }
 const pan=ac.createStereoPanner();
 pan.pan.value=(x-.5)*1.32;pan.connect(dry);
 const t=ac.currentTime+.009;
 function noise(delay,hz,finish,amp,attack,life,type='lowpass'){
   const start=t+delay,noise=ac.createBufferSource(),eq=ac.createBiquadFilter(),v=ac.createGain();
   noise.buffer=hiss;noise.playbackRate.value=.83+.2*Math.random();
   noise.connect(eq);eq.type=type;eq.Q.value=.72;
   eq.frequency.setValueAtTime(hz,start);eq.frequency.exponentialRampToValueAtTime(finish,start+life);
   eq.connect(v);v.connect(pan);let a=v.gain;
   a.setValueAtTime(.00001,start);a.linearRampToValueAtTime(amp,start+attack);a.exponentialRampToValueAtTime(.00001,start+life);
   noise.start(start,Math.random()*.39);noise.stop(start+life+.01)
 }
 if(phase==='up'){
   noise(0,1160,2900,.035,.31,.791,'bandpass');return
 }
 const wave=ac.createOscillator(),level=ac.createGain(),start=t+.064;
 wave.connect(level);level.connect(pan);
 wave.frequency.setValueAtTime(big?112:145,start);
 wave.frequency.exponentialRampToValueAtTime(big?39:54,start+.33);
 level.gain.setValueAtTime(0,start);level.gain.linearRampToValueAtTime(big?.084:.053,start+.013);
 level.gain.exponentialRampToValueAtTime(.0001,start+.47);
 wave.start(start);wave.stop(start+.5);
 noise(.062,1020,118,big?.34:.24,.016,1.09);
 noise(.065,4950,510,.055,.006,.27);
 for(let i=0;i<(big?18:9);i++)noise(.21+Math.random()*.97,2100+Math.random()*4500,870,.009+Math.random()*.022,.003,.125,'bandpass')
}
