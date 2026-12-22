// Rendering is performed in a floating-point target. Colour values here are emitted radiance.
export const defs=`
 uniform vec2 res;
 uniform float clock,spin,tilt,shift,zoom,fit,gain,hover,pulse,twinkle;
 uniform vec2 touch;
 uniform vec3 palette[7];
 const float TAU=6.28318530718;
 const float FOCUS=3.56;
 const float DEPTH=19.6;
 const float FRAME=10.5;
 const float STAR=7.73;
 mat2 turn(float t){float c=cos(t),s=sin(t);return mat2(c,s,-s,c);}
 vec3 dye(float c){
    if(c<1.)return mix(palette[0],palette[1],c);
    if(c<2.5)return mix(palette[1],palette[2],min(1.,c-1.));
    if(c<4.)return mix(palette[3],palette[4],clamp(c-3.,0.,1.));
    return mix(palette[4],palette[2],clamp(c-4.,0.,1.));
 }
`;
export const particleVertex=defs+`
 attribute vec4 attributes;
 attribute vec4 spiral;
 varying vec3 light;
 varying float isStar;
 varying float softness;
 void main(){
   float k=floor(attributes.w);
   float id=fract(attributes.w);
   float wave=sin(id*587.26+clock*(.7+fract(id*81.)*1.18));
   float m = smoothstep(.23*id,.75+.248*id,shift);
   float open=4.*m*(1.-m);
   float c=attributes.z;
   vec3 p=position;
   float radius=length(p.xz);
   float drift=sin(clock*.74+p.y*1.85+p.x*1.02);
   float fade=1.;
   float boost=1.;
   float speed=.0;
   float sz=attributes.x;
   if(k==0.){
      sz*=1.27;
      c*=1.06;
      if(fract(id*73.13)>.732)c=3.36+.72*id;
   }
   if(k==3.){
     p.y-=STAR;
     p.xz=turn(.35*sin(spin+clock*.47))*p.xz;
     p.xy=turn(.027*sin(clock*.64))*p.xy;
     p*=1.+.018*sin(clock*1.74)+.7*hover;
     p.y+=STAR+.017*sin(clock*1.13);
   }else if(k==6.){
     p.xz=turn(-clock*(.073+.028*sin(radius*2.))-.44*spin)*p.xz;
     p.y+=.028*sin(clock*1.32+id*836.33);
     fade=.85+.27*wave;
   }else{
     if(k==0.){p.xz*=1.+drift*.003; p.y+=.009*drift;}
     if(k==4.){
       float life=fract(id*218.66+clock*(.065+.09*fract(id*541.93)));
       p.y+=life*1.01-.3;
       p.x+=.15*sin(life*4.+id*231.);
       p.z+=.22*life;
       fade*=sin(life*3.14159);
     }
     if(k==2.){
       p.xz=turn(.054*sin(clock*.79+p.y*.91)+.004*wave)*p.xz;
       p.y+=.039*sin(clock*1.2+position.x*1.4+position.y*1.05);
       speed=.5+.5*cos((p.y-.86*clock)*5.36-id*.34);
       boost+=2.37*pow(speed,9.);
     }
     p.xz=turn(-spin)*p.xz;
     float front=smoothstep(-.47,.84,p.z/(radius+.05));
     float visibility=.028+1.07*front;
     if(k==0.)visibility*=.292+1.77*smoothstep(.5,1.,radius/max(.12,(7.48-p.y)*.404));
     if(k==8.)visibility*=1.52;
     if(k==4.)visibility=mix(visibility,1.,.51);
     fade*=visibility;
   }
   float rand2=fract(id*845.7);
   float rand3=fract(id*422.8);
   float rand4=fract(id*206.1);
   p.y-=FOCUS;
   p.yz=turn(tilt)*p.yz;
   float asp=res.x/res.y;
   vec3 g=spiral.xyz;
   float gr=length(g.xz);
   g.xz=turn(-.38*spin-clock*(.08+.073/(.32+gr*.18)))*g.xz;
   g.yz=turn(-.51+tilt*1.04)*g.yz;
   g.xy=turn(.324)*g.xy;
   float galScale=min(.874,asp*.834)/fit;
   g*=galScale;
   g.y+=.59;
   vec3 model=mix(p,g,m);
   if(open>.0001){
     float a0=rand3*TAU;
     model.xz=turn(-open*(.65+id*2.45))*model.xz;
     model.y+=open*(rand2-.49)*5.35;
     model.xz+=vec2(cos(a0),sin(a0))*open*(1.+rand4*3.1);
     // Temporary helical streams form as the branches and the spiral exchange places.
     float u=.74*min(1.,gr/5.97)+.26*rand2;
     float phase=floor(rand4*3.)*TAU/3.+u*7.6-shift*8.9+.375*(rand3-.5);
     float streamR=.119+4.75*u+.31*sin(phase*3.+6.*shift);
     vec3 thread=vec3(cos(phase)*streamR,(u-.46)*5.9+.39*sin(phase*2.+u*11.),sin(phase)*streamR);
     thread.yz=turn(-.436)*thread.yz;
     thread.xy=turn(.28)*thread.xy;
     thread.xz*=min(1.,asp*1.285/fit);
     float river=smoothstep(.26,.97,open)*(.928-.91*pow(rand2,5.));
     model=mix(model,thread,river);
   }
   float waveAt=FOCUS+model.y;
   float hit=exp(-pow(abs((waveAt+1.4)-pulse*11.),2.)*.88)*step(.0,pulse);
   float depth=DEPTH/(DEPTH-model.z);
   vec2 uv=model.xy/FRAME*depth*fit*zoom;
   uv.y-=.006*(zoom-1.);
   vec2 offset=uv-touch;
   float push=exp(-dot(offset,offset)*135.)*twinkle;
   if(k!=6.)uv+=offset*(.14*push*wave);
   vec2 clip=uv*vec2(2./asp,2.);
   gl_Position=vec4(clip,0.,1.);
   float scint=.73+.32*wave+.85*pow(.5+.5*sin(clock*(2.+rand4*3.25)+id*366.8),12.);
   scint=mix(scint,1.,.33);
   if(k==5.)scint*=.4+1.46*pow(.5+.5*wave,4.);
   vec3 tree=dye(c)*attributes.y*fade*boost;
   float f=exp(-gr*1.12);
   float arm=smoothstep(.53,.86,spiral.w);
   vec3 gc=mix(palette[5]*1.32,palette[4],.19+.18*cos(gr*2.3));
   gc=mix(gc,mix(palette[4],palette[2],.14+.76*arm),.035+.51*arm+f*.41);
   vec3 galaxy=gc*(.054+.43*spiral.w*spiral.w+.27*f)*(.8+.27*rand3);
   if(rand2>.982)galaxy*=3.;
   vec3 emission=mix(tree,galaxy,m);
   emission*=1.+.26*open;
   emission+=pow(push,2.)*palette[2]*.28;
   emission*=1.+hit*1.64;
   float galaxySize=(.67+1.6*pow(rand4,3.)+(rand2>.981?2.54:0.))*sqrt(galScale);
   float pixel=max(.3,res.y/1000.*pow(fit,.69))*pow(zoom,.79);
   float size=mix(sz,galaxySize,m)*pixel*depth*(1.+.047*wave+.23*hit+.13*push);
   isStar=(k==5.||k==3.&&sz>4.)?1.-m:(rand2>.997?m:0.);
   float sprite=size*(2.+isStar*4.55);
   gl_PointSize=clamp(sprite,1.65,147.);
   float coverage=min(1.,sprite/1.65);
   softness=clamp(abs(model.z-1.)*.09-.16,0.,.55);
   light=emission*scint*gain*coverage*coverage;
 }
`;
export const particleFragment=`
 varying vec3 light;
 varying float isStar,softness;
 void main(){
    vec2 q=gl_PointCoord*2.-1.;
    float r2=dot(q,q);
    if(r2>1.)discard;
    float a = exp(-r2*(7.9-3.*softness))*(.82-.18*softness)+.2*exp(-r2*32.);
    if(isStar>.005){
       vec2 axy=abs(q);
       float d=sqrt(r2);
       float h=exp(-d*6.)*.19+1.43*exp(-r2*86.);
       h+=exp(-47.*min(axy.x,axy.y))*pow(1.-d,2.6)*.84;
       h+=exp(-63.*abs(axy.x-axy.y))*pow(1.-d,4.)*.28;
       a=mix(a,h,isStar);
    }
    gl_FragColor=vec4(light*a,1.);
 }
`;
export const planeVertex=`
 varying vec2 st;
 void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
export const blurPass=`
 uniform sampler2D image;
 uniform vec2 pixel;
 varying vec2 st;
 void main(){
   vec3 sum=texture2D(image,st).rgb*4.;
   sum+=texture2D(image,st+vec2(-1.,-1.)*pixel).rgb;
   sum+=texture2D(image,st+vec2(-1.,1.)*pixel).rgb;
   sum+=texture2D(image,st+vec2(1.,-1.)*pixel).rgb;
   sum+=texture2D(image,st+vec2(1.,1.)*pixel).rgb;
   gl_FragColor=vec4(sum*.125,1.);
 }
`;
