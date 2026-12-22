import {defs} from './light.js';
const noise=`
 uniform sampler2D textureNoise;
 float sn(vec2 p){
   vec2 t=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   return texture2D(textureNoise,(t+f+.5)/256.).r;
 }
 float fb(vec2 p){
   float value=.0;
   mat2 s=mat2(1.624,1.265,-1.265,1.624);
   float a=.5;
   for(int k=0;k<7;k++){
    value+=sn(p)*a;
    p=s*p+vec2(12.54,3.23);
    a*=.5;
   }
   return value;
 }
`;
// Static spatial frequencies of the Milky Way. This target is rebuilt when the frame changes.
export const heavens=`
 varying vec2 st;
 uniform float aspect;
 ${noise}
 void main(){
   vec2 uv=vec2((st.x-.5)*aspect,st.y);
   float x=uv.x;
   float y=uv.y;
   float high=fb(vec2(x,y)*3.6+74.);
   float jet=.7+.14*sin(3.4*x-.72)+.11*x+.067*sin(7.*x+1.)+.16*(high-.51);
   float d=y-jet;
   float lane=fb(vec2(x+high*.29,d*3.)*3.21+vec2(38.,4.));
   float ink=fb(vec2(uv*11.+vec2(lane,high)));
   float dust=fb(uv*vec2(14.,35.)+2.*ink);
   float cloud=exp(-d*d*14.)*pow(lane*ink*3.,2.)*.41;
   float gossamer=exp(-abs(d*14.))*(.32+smoothstep(.47,.82,dust)*2.4)*smoothstep(.19,.73,ink);
   float band=cloud+gossamer*.49;
   float mist=fb(vec2(x*1.6,y*15.)+vec2(3.1,52.4)+ink*.58);
   gl_FragColor=vec4(band,high,mist,ink);
 }`;
export const finalPass=defs+`
 varying vec2 st;
 uniform sampler2D baseMap,glow1,glow2,glow3,glow4,glow5,clouds,alpine;
 uniform vec4 flare;
 uniform float lake,slide,fireTime;
 uniform vec4 sparkLight[6];
 ${noise}
 vec3 bloom(vec2 uv){
    return texture2D(glow1,uv).rgb*.27+texture2D(glow2,uv).rgb*.32+texture2D(glow3,uv).rgb*.49+texture2D(glow4,uv).rgb*.475+texture2D(glow5,uv).rgb*.44;
 }
 vec2 stream(vec2 uv){
    float x=uv.x,y=uv.y;
    // An undulating curtain high above the peaks.
    float s=sin(4.32*x+clock*.066-.4)*.121+.048*sin(x*7.725+clock*.135)+.019*cos(x*12.-clock*.094);
    float f=.663+s;
    float d=y-f;
    float lines=sn(vec2(154.*x+9.*d+sin(x*3.+clock*.086)*11.,.16*clock));
    lines=.13*lines+.25*sn(vec2(x*42.+sin(clock*.103+8.*x)*5.+d*2.,clock*.15))+.46*sn(vec2(7.*x+clock*.022,clock*.076+1.));
    float a=exp(-abs(d-.033)*9.)*smoothstep(-.072,.046,d)*lines;
    float b=exp(-abs(d-.084-.079*sin(7.1*x+clock*.17))*5.)*lines;
    return vec2(a,b)*(.43+.57*smoothstep(.05,.78,abs(x)));
 }
 float meteor(vec2 uv,float aspect,float offset) {
    float epoch=(clock+offset)/12.4;
    float live=fract(epoch)*9.1;
    if(live>1.)return 0.;
    float id=fract(39.5218*sin(floor(epoch)*253.954+offset));
    float drift=(id>.49?1.:-1.);
    vec2 tip=vec2(drift*(.076+.32*id)*min(aspect,2.),.965-.132*fract(9.34*id));
    vec2 dir=normalize(vec2(-drift,-.43-.49*id));
    float len=.34+id*.22;
    tip+=dir*(live*len);
    vec2 p=uv-tip;
    float along=dot(p,dir),across=abs(dot(p,vec2(-dir.y,dir.x)));
    float rain=exp(-across*1322.-abs(along)*17.)*step(along,.0)*smoothstep(-.268,.0,along);
    float head=exp(-472.*length(p))*2.2+exp(-91.*length(p))*.12;
    return (rain*.87+head)*smoothstep(.0,.127,live)*(1.-smoothstep(.31,.98,live));
 }
 float starburst(vec2 p,float blades,float power){
   return pow(max(0.,abs(sin(atan(p.y,p.x)*blades))),power);
 }
 vec3 sky(vec2 uv,vec2 coord,float asp){
    float v=uv.y;
    float wx=uv.x;
    float grad=clamp((1.-v)/.74,0.,1.);
    vec4 nebula=texture2D(clouds,clamp(coord,0.,1.));
    vec3 a=palette[5],b=palette[6];
    vec3 sky=mix(vec3(.008,.009,.031),vec3(.022,.039,.099),grad);
    sky+=a*(.004+.103*pow(grad,2.45))*(.64+nebula.b*.58);
    sky+=mix(a,b,.63)*.018*nebula.g;
    sky+=mix(a,b,smoothstep(.22,.68,nebula.g))*(.187*nebula.r+.032*nebula.a)*smoothstep(.33,.85,v);
    vec2 northern=stream(uv);
    sky+=a*(northern.x*.32+northern.y*.071)+b*northern.y*.15;
    float twilight=exp(-abs(v-.404)*9.);
    sky+=mix(vec3(.212,.067,.086),b*.164,.51)*twilight*(.57+nebula.b);
    sky*=.94-.45*shift;
    float haze=exp(-abs(v-.349)*27.);
    float px=asp>.915?.294:.312;
    vec2 moon=uv-vec2(px*asp,(asp<.915?.712:.768));
    float r=.033*clamp(asp*1.3,.68,1.);
    float md=length(moon)/r;
    float cut=length(moon-r*vec2(.38,.29))/r;
    float disc=1.-smoothstep(.974,1.023,md);
    vec3 moonColour=vec3(1.,.84,.65);
    vec3 lunar=moonColour*disc*smoothstep(.922,1.,cut)+vec3(.1,.087,.15)*disc*.24;
    lunar+=moonColour*(.16*exp(-1.41*abs(md-.8))+.076*exp(-md*.236));
    sky+=lunar*(1.-shift);
    if(v>.45){
       float streak=meteor(uv,asp,10.44)+meteor(uv,asp,4.27);
       sky+=streak*mix(palette[2],vec3(.664,.85,1.),.53)*(1.-.87*shift);
    }
    if(v<.67){
       float t=(v-.333)*3.076923;
       float u=(wx+slide*.019)*.3125+.5;
       vec4 rock=texture2D(alpine,vec2(u,clamp(t,.001,.997)));
       vec3 land=vec3(.006,.01,.026)*rock.a+rock.g*vec3(.058,.08,.13)+rock.r*mix(vec3(.137,.17,.23),palette[5]*.26,.48);
       land+=rock.b*vec3(.92,.44,.153);
       float coeff=1.-.81*shift;
       sky=sky*(1.-rock.a*coeff)+land*coeff;
       sky+=haze*(.16+.63*nebula.b)*(.29+rock.g*1.13)*vec3(.108,.131,.186);
    }
    return sky;
 }
 void main(){
    float aspect=res.x/res.y;
    vec2 screen=vec2((st.x-.5)*aspect,st.y);
    float r=.333-st.y;
    float depth=max(.0,r)*3.;
    float horizon=smoothstep(-.0012,.0014,r);
    float x=screen.x;
    float t=clock;
    float n=0.;
    float streak=0.;
    float dy=0.;
    if(horizon>.0){
      vec2 space=vec2(x/(.34+depth),1./(.13+depth));
      n=sn(space*vec2(11.,69.)+vec2(t*.146,-t*.24));
      float n2=sn(space*vec2(4.,41.)+vec2(-t*.21,-t*.24));
      float n3=sn(vec2(x*173.,r*1302.+t*1.9));
      streak=n*.4+n2*.44+n3*.16;
      dy=(streak-.5)*(.008+.074*depth);
      x+=(streak-.5)*(.012+.064*depth);
    }
    float y=st.y+horizon*(2.*r+dy);
    vec2 suv=vec2(x,y);
    vec3 field=sky(suv,vec2(x/aspect+.5,y),aspect);
    vec3 waterColor=field*(.24+.43*streak+.52*exp(-depth*8.))*(1.-.63*depth);
    waterColor+=vec3(.003,.004,.009)+vec3(.055,.071,.113)*pow(streak,3.)*(1.-depth*.54);
    waterColor+=exp(-r*r*4900.)*vec3(.022,.027,.051);
    vec3 bg=mix(field,waterColor,horizon);
    vec3 light=texture2D(baseMap,st).rgb*1.21+bloom(st)*.735;
    if(st.y<lake&&lake>.0){
       float fall=lake-st.y;
       vec2 water=vec2(.5+x/aspect,2.*lake-st.y+dy*2.46);
       vec3 ref=texture2D(glow2,water).rgb*.61+texture2D(glow3,water).rgb*.63+texture2D(glow4,water).rgb*.76+texture2D(baseMap,water).rgb*.21;
       light+=ref*exp(-fall*7.2)*(.092+2.71*pow(streak,3.3))*(1.-.96*shift)*smoothstep(.0,.023,fall);
    }
    light/=gain;
    if(fireTime>.5&&horizon>.0){
       vec3 spray=vec3(0.);
       for(int i=0;i<6;i++){
         vec4 shell=sparkLight[i];
         float rx=x-(shell.x-.5)*aspect+dy*.78;
         spray+=shell.yzw*exp(-abs(rx)*18./min(1.,aspect));
       }
       float silk=smoothstep(.06,.62,depth)*(1.-.55*depth);
       light+=spray*silk*(.028+1.63*pow(streak,5.));
    }
    float d=length(st-.5);
    bg*=1.-.45*smoothstep(.37,.735,d);
    vec2 pv=screen-flare.xy;
    float fr=length(pv)/max(.001,flare.z);
    if(fr<.34){
      float rays=.12*starburst(pv,10.,42.)+.4*starburst(pv,4.,73.)+.67*starburst(pv,2.,144.);
      float lines=exp(-abs(pv.y*1337./flare.z))*exp(-fr*10.)*.33;
      float lum=(exp(-fr*16.)*.23+exp(-fr*42.)*.42+rays*exp(-fr*17.)+lines)*flare.w;
      light+=mix(palette[1],palette[2],.18)*lum;
    }
    float tri=clamp((flare.y-st.y)/(max(.2,flare.y-lake)),.0,1.);
    float shadow=(1.-smoothstep(.106,.317,abs(screen.x)/(tri+.1)/max(fit*zoom,.05)))*smoothstep(.04,.22,tri)*(1.-smoothstep(.82,.96,tri));
    bg*=1.-.82*shadow*(1.-shift);
    vec3 result=1.-exp(-max(vec3(.0),light)*1.09);
    result=pow(result,vec3(.833));
    vec3 col=bg+(1.-bg)*result;
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
    gl_FragColor=vec4(col+grain*.0068,1.);
 }
`;
