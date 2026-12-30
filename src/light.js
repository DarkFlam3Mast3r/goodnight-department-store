import * as T from 'three'
import {v,TAU,PI,sin,cos,random,polar} from './model'
const vert=`
attribute vec4 tint;
attribute vec3 paint;
varying vec4 ink;varying vec3 p,N,uvt;
void main(){
 vec4 q=modelMatrix*vec4(position,1.);
 p=q.xyz;N=mat3(modelMatrix)*normal;
 uvt=paint;ink=tint;
 gl_Position=projectionMatrix*viewMatrix*q;
}`
const base=`
uniform float time;
uniform vec3 mode;
uniform vec2 res;
uniform mat4 sun;
uniform sampler2D atlas;
uniform sampler2D occ;
uniform float state;
uniform float spark;
#define day mode.x
#define night mode.y
#define black mode.z
float sat(float a){return clamp(a,0.,1.);}
float sq(float a){return a*a;}
float hash(vec2 p){vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float smoothN(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);p=floor(p);return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);}
float range(vec3 d,float s){return 1./(1.+dot(d,d)*s);}
vec2 corridor(vec3 pos){
 return vec2(dot(pos.xz,vec2(-.555570,.83147)),dot(pos.xz,vec2(.83147,.555570)));
}
float hall(vec2 q){
 return smoothstep(9.68,13.24,q.y)*(1.-smoothstep(2.71,3.46,abs(q.x)));
}
float power(){return max(0.,1.-black*.89-.95*spark);}
float lamp(){return max(0.,1.-black*.976-spark);}
float booth(vec3 p){return range(vec3(p.x+5.88,p.y-2.,p.z-3.2),.25);}
float game(vec3 p){return range(vec3(p.x+8.6,p.y-1.6,p.z+1.7),.15)+range(vec3(p.x-5.963,p.y-1.91,p.z-3.241),.476);}
float lifts(vec3 p){return range(vec3(p.x-9.9,p.y-3.,p.z-2.3),.17);}
float litShadow(vec3 x,float nd){
 vec3 q=(sun*vec4(x,1.)).xyz*.5+.5;
 if(any(lessThan(q,vec3(.0)))||any(greaterThan(q,vec3(1.))))return 1.;
 float z=q.z-.00048-.001*(1.-abs(nd));
 vec2 dd=vec2(1.15)/vec2(textureSize(occ,0));
 float acc=0.;
 acc+=step(z,texture2D(occ,q.xy+vec2(-.39,-.91)*dd).r);
 acc+=step(z,texture2D(occ,q.xy+vec2(-.87,.42)*dd).r);
 acc+=step(z,texture2D(occ,q.xy+vec2(.73,.61)*dd).r);
 acc+=step(z,texture2D(occ,q.xy+vec2(.5,-.5)*dd).r);
 return acc*.25;
}
vec3 haze(vec3 rgb,vec3 pos,float dist){
 float y=max(pos.y*.86-6.,0.);
 float d=max(.0,dist-5.)+.34*y;
 vec3 fog=vec3(.114,.071,.19)*night+vec3(.455,.278,.37)*day+vec3(.025,.036,.091)*black;
 vec3 far=vec3(.07,.044,.19)*night+vec3(.26,.19,.34)*day+vec3(.01,.015,.05)*black;
 fog=mix(fog,far,smoothstep(8.,21.,pos.y));
 vec3 o=cameraPosition;
 vec3 D=(pos-o)/max(dist,.0001);
 vec3 L=vec3(-1,2.45,0)-o;
 float a=clamp(dot(D,L),0.,dist);
 vec3 m=L-a*D;
 float m2=dot(m,m*.9);
 vec3 aurora=vec3(.094,.035,.018)*exp(-m2*.028)*power()*(1.-exp(-.038*dist));
 return mix(rgb,fog,1.-exp(-d*(.013+.00042*d)))*1.+aurora;
}
`
const frag=base+`
varying vec4 ink;varying vec3 p,N,uvt;
void main(){
 vec3 n=normalize(N),q=cameraPosition-p;
 float dist=length(q);vec3 V=q/max(.0001,dist);
 if(dot(n,V)<0.)n=-n;
 vec3 a=ink.rgb;float type=floor(ink.a*255.+.5),e=uvt.z;
 if(uvt.x>=0.){
   vec4 map=texture2D(atlas,uvt.xy);
   if(map.a<.38)discard;
   a*=map.rgb;
 }
 if(e< -3.5){
   if(e< -5.5){a*=.82+.138*hash(vec2(floor(p.y*155.),0.))+.067*sin((p.z+p.x)*6.);e=-2.;}else if(e> -4.5){
    float seam=fract(p.y*10.3);
    a*=.79+.19*seam+.072*smoothstep(.78,.89,seam)-.27*(1.-smoothstep(.012,.065,seam));
    a*=.87+.13*smoothN(vec2(p.x+p.z,p.y*116.));
    e=-2.;
   }else{
    float tex=smoothN(p.xz*3.21+p.y*1.11);
    a*=.884+.068*tex+.062*sat(2.*smoothN(p.xz*5.+p.y*3.3))-.065*sat(11.*tex-7.);
    e=-2.;
   }
 }
 float rad=length(p.xz);
 float r=power(),w=lamp();
 float nv=sat(dot(n,V));
 vec3 R=reflect(-V,n);
 float rim=sq(1.-nv);
 float lacquer=step(e,-1.5),metal=(step(e,-.5)-lacquer)+step(e,-2.5);
 vec3 L=normalize(vec3(-6.,13.,7.));
 float nd=dot(n,L);
 float vis=(p.y<9. && rad<13.)?litShadow(p+n*.006,nd):1.;
 float spot=exp(-.009*(rad*rad))*vis*(.228*day+.47*night+.029*black);
 float under=(1.-smoothstep(3.14,3.83,p.y))*smoothstep(.42,.86,p.y);
 float key=spot*(.6*smoothstep(-.07,.10,nd)+.54*max(0.,nd));
 vec3 c0=vec3(-p.x,.0,-p.z)/max(rad,.001);
 float side=dot(n,c0);
 vec3 front=vec3(-p.x,3.-p.y,-p.z);
 float hit=dot(n,normalize(front));
 float prox=1./(1.+.10*sq(max(rad-3.5,0.))+.155*sq(p.y-2.8));
 float line=1./(1.+.75*sq(rad-3.97)+1.8*sq(p.y-3.22));
 float park=(.22+.78*sat(.20+hit))*(.453*prox+line*.41);
 float roof=under*(1.-smoothstep(3.88,4.8,rad))*(.206+.225*max(n.y,0.)+.096*sat(-side));
 float height=mod(p.y+4.65,4.65);
 float outer=smoothstep(8.,13.,rad);
 float ceil=1.-smoothstep(.0,3.2,abs(height-3.75));
 float bottom=mix(.68,1.,smoothstep(0.,.39,p.y));
 float window=smoothstep(11.,14.,rad)*(.15+.27*ceil);
 float horn=exp(-.28*sq(p.z+4.)-.23*sq(p.x-7.2));
 float ambience=.58+.3*n.y+.16*max(0.,n.x)-.12*max(0.,-n.z);
 vec3 C=night*mix(vec3(.158,.098,.226),vec3(.57,.51,.81),ambience)*.79;
 C+=day*mix(vec3(.364,.284,.426),vec3(.899,.817,.851),ambience);
 C+=black*mix(vec3(.085,.069,.225),vec3(.16,.36,.62),ambience)*.674;
 C+=key*vec3(1.,.89,.7);
 C+=vec3(1.,.661,.29)*(park+roof+.65*window+.34*booth(p))*r;
 C+=vec3(.52,.75,.94)*(game(p)*.62+lifts(p)*.58+outer*.13+horn*.43)*w;
 C+=vec3(.96,.15,.34)*(.29*outer*ceil*(1.-.8*day)+.18*sat(-n.y)*prox+.28*booth(p)+horn*.29)*w;
 C+=vec3(.17,.272,.56)*black*(.66*game(p)+.65*lifts(p)+.56*prox);
 float rgbL=dot(C,vec3(.36,.44,.2));
 a=mix(a,a*vec3(.94,.83,1.16)+vec3(.05,.012,.045),.50*(1.-sat(rgbL)));
 float cone=smoothstep(2.9,4.75,rad)*(1.-smoothstep(4.51,8.93,rad));
 C*=mix(vec3(1.),vec3(.76,.782,.923),night*cone);
 C+=vec3(1.,.72,.415)*night*.32*range(vec3(p.x+4.93,p.y-6.75,p.z-2.47),.65);
 float tod=.994+.012*smoothN(p.xz*23.+p.yz*9.);
 vec3 result=a*C*bottom*tod*(1.-.29*prox-.035*w);
 float hilite=pow(max(0.,dot(R,L)),35.);
 vec3 gleam=vec3(1.,.78,.57)*(.09+.7*metal+.44*lacquer)*hilite*spot;
 vec3 arc=vec3(1.24,.57,.28)*smoothstep(.7,.94,dot(R,normalize(front)))*(.124+metal*.355)*prox;
 float lip=smoothstep(.06,.22,n.y)*smoothstep(.90,.99,1.-abs(R.y-.31)*.7);
 vec3 sky=vec3(.19,.18,.40)*(.52+.46*R.y);
 sky+=vec3(.69,.205,.22)*smoothstep(.94,1.,1.-abs(R.y-.24));
 sky+=vec3(.84,.69,.5)*(smoothstep(.23,.24,R.y)-smoothstep(.24,.29,R.y)+.16*lip);
 sky+=vec3(.33,.78,.91)*.33*smoothstep(.934,.99,cos(12.*atan(R.x,R.z)-.3))*smoothstep(-.23,.36,R.y);
 if(e<-.5){
   if(e< -2.5){result=mix(result,sky*.83+vec3(.25,.09,.19)*rim,.57*r);}
   result+=a*sky*(.37*metal+.16*lacquer)*r;
 }
 result+=gleam+r*(arc+vec3(1.,.562,.22)*max(.0,hit)*pow(1.-nv,3.)*prox*.69);
 result+=rim*(vec3(.76,.49,.51)*r+vec3(.02,.24,.38)*black)*(.067+spot*.17+metal*.23+lacquer*.14);
 if(e>.001){
   float b=w;
   if(type==1.){
    float wave=cos(12.*atan(p.x,p.z)-time*4.9+p.y*3.6);
    b=(1.-.67*smoothstep(.17,.99,wave))*(r+.205*black);
   }
   if(type==2.)b=1.-.3*spark;
   if(type==3.)b=w*(1.-.87*step(.978,sin(11.*time*.67))*step(.57,cos(35.*time)));
   if(type==4.)b=1.;
   if(type==5.)b=w*mix(.28,1.,.5+.5*cos(time*3.8+p.x*3.));
   if(type==6.)b=w+black*.31;
   if(type==7.)b=w*mix(.96,1.,sin(time*86.));
   if(type==8.)b=1.-.35*black;
   if(type==10.)b=w+.74*black;
   if(type==9.)b=1.-smoothstep(.03,.87,night+black)*.77;
   result=mix(result,a*e,.86*min(1.,e*1.43)*b)+a*max(.0,e-1.7)*b*.11;
 }
 vec2 walk=corridor(p);
 float interior=hall(walk);
 float recession=smoothstep(7.,14.5,rad)*night*(1.-interior);
 result*=mix(vec3(1.),vec3(.435,.579,.785),recession*(1.-.63*step(.92,e)));
 result*=mix(vec3(1.),vec3(.24,.31,.61),smoothstep(6.4,22.,p.y)*(.64+.36*night));
 vec3 hallLight=(vec3(1.,.919,.59)*(.694+.337*cos(1.6269*(walk.y-13.893))+.16*n.y)+vec3(.0,.07,.03))*w;
 hallLight+=vec3(.036,.298,.264)*(.37+.63*black)*(.49+.51*cos(1.6269*(walk.y-12.193)*.5));
 result=mix(result,hallLight*a*bottom+.047,interior*.77*(1.-step(.04,e)));
 float above=smoothstep(11.,13.,p.y)*(1.-smoothstep(6.01,7.2,rad))*(1.-smoothstep(21.,22.,p.y));
 result=mix(result,result*vec3(1.88,1.995,2.61)+.308*a*vec3(.871,.587,.811),above);
 result=haze(result,p,dist*(1.-.5*interior-.452*above));
 gl_FragColor=vec4(result,1.);
}`
const glass=base+`
varying vec4 ink;varying vec3 p,N,uvt;
void main(){
 vec3 n=normalize(N),V=normalize(cameraPosition-p),R=reflect(-V,n);
 float nv=abs(dot(n,V)),f=pow(1.-nv,2.);
 float strip=smoothstep(.94,1.,sin(9.*atan(R.x,R.z)+R.y*.7))*.45+smoothstep(.976,1.,sin(8.*R.y))*.45;
 float w=smoothstep(.945,1.,sin(p.x*4.6+p.z*5.-p.y*2.5))*.38;
 vec3 C=ink.rgb*(.72+.65*f)+vec3(.55,.33,.33)*strip+vec3(w*.46);
 gl_FragColor=vec4(C*(.42+.58*lamp()),clamp(.135+f*.43+strip*.21+w*.16,.0,.7));
}`
const floor=base+`
varying vec3 p;
uniform sampler2D mirrorMap;
uniform float lod;
float edge(float x, float f){float aa=fwidth(x)*.66+.00001;return 1.-smoothstep(f-aa,f+aa,abs(x));}
float blockContact(vec2 a,vec2 s){vec2 q=max(abs(a)-s,0.);return exp(-dot(q,q)*2.9);}
void main(){
 vec2 x=p.xz;
 float r=length(x);
 vec3 view=cameraPosition-p;
 float dist=length(view);
 vec3 V=view/dist;
 float sun=litShadow(p+.012,.8);
 float f=power(),w=lamp();
 vec2 q=mat2(.7071,.7071,-.7071,.7071)*x/1.12;
 vec2 cell=floor(q);float v=hash(cell+.1);
 vec2 side=(.5-abs(fract(q)-.5));float grout=edge(min(side.x,side.y),.004);
 float dark=mod(cell.x+cell.y,2.);
 vec3 albedo=mix(vec3(.93,.75,.69),vec3(.64,.44,.51),dark);
 float inlay=edge(r-5.92,.36);
 float trim=max(edge(r-5.58,.028),max(edge(r-6.26,.028),edge(r-5.35,.021)));
 float motif=atan(x.y,x.x)/6.2831853*48.;
 vec2 m=vec2((fract(motif+.5)-.5)*.78,r-5.92);
 float diamond=1.-smoothstep(.14,.15,abs(m.x)+abs(m.y)*1.06);
 albedo=mix(albedo,vec3(.56,.196,.31),inlay);
 float metal=max(trim,diamond);
 albedo=mix(albedo,vec3(1.,.723,.34),metal);
 albedo*=.92+v*.12;
 albedo+=.045*(hash(floor(x*98.))-.48)+.022*(smoothN(x*8.)-.5);
 albedo*=1.-.37*grout;
 vec3 color=vec3(.325,.26,.537)*night+vec3(.89,.79,.84)*day+vec3(.103,.21,.376)*black;
 color+=vec3(.26,.113,.19)*(.5+.5*sun)*exp(-.015*r*r)*w;
 float R=abs(r-4.);
 float pool=1./(1.+R*.62+R*R*.087);
 color+=(vec3(.9,.61,.25)*pool+.64*vec3(.85,.39,.18)*booth(p))*f;
 color+=vec3(.19,.55,.73)*(.7*game(p)+.51*lifts(p))*w;
 color+=vec3(.89,.28,.36)*.18*exp(-abs(r-10.)*.43)*w;
 color+=vec3(1.,.74,.52)*(.14+.37*day)*exp(-max(.0,14.-r)*.7)*f;
 color*=.72+.28*sun;
 vec2 a=vec2(1.,-1.)*gl_FragCoord.xy/res; a=vec2(1.)-gl_FragCoord.xy/res*vec2(1.,-1.)-vec2(0.,1.);
 float rough=clamp(1.245+log2(1.+.19*dist)+.55*v+.18*dark-.65*metal+lod,.0,5.7);
 vec2 off=(vec2(hash(q*234.568),hash(q*11.24))-.5)*.00074;
 vec3 reflected=textureLod(mirrorMap,a+off,rough).rgb;
 float shadow=exp(-max(.0,r-4.17)*3.1);
 shadow=max(shadow,exp(-max(0.,length(x-vec2(-5.94,3.1))-1.25)*4.));
 shadow=max(shadow,blockContact(x-vec2(.1,15.7),vec2(2.2,5.5)));
 shadow=max(shadow,exp(-max(0.,length(x-vec2(7.23,-4.55))-2.67)*4.));
 shadow=max(shadow,blockContact(mat2(.846,-.533,.533,.846)*(x-vec2(5.963,3.241)),vec2(1.054,.762)));
 shadow=max(shadow,blockContact(x-vec2(-9.,-1.7),vec2(.78,2.5)));
 float a1=atan(x.x,x.y);float cA=floor(a1*2.54648+.5)*.3926991;
 vec2 C=x-vec2(sin(cA),cos(cA))*12.62;
 shadow=max(shadow,exp(-max(.0,length(C)-.49)*3.8));
 vec2 walk=corridor(p);float interior=hall(walk);
 vec2 hallTile=.5-abs(fract(walk*1.49)-.5);
 float border=edge(min(hallTile.x,hallTile.y),.007);
 albedo=mix(albedo,vec3(.919,.87,.74)*(1.-.31*border),interior);
 color=mix(color,vec3(.82,.881,.617)*(.766+.245*cos(1.6269*(walk.y-13.893)))*w+vec3(.03,.17,.16)*black,interior);
 float refl=1.-sat(V.y);
 float fr=(.185+.353*refl+.298*refl*refl+.08*dark+.21*metal)*(1.-.49*grout);
 vec3 rgb=mix(albedo*color,reflected*(.99+.12*albedo),fr);
 rgb*=(1.-.66*shadow);
 gl_FragColor=vec4(haze(rgb,p,dist*(1.-.5*interior)),1.);
}`
export function paints(u){
 return {
  solid:new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:u,side:T.DoubleSide}),
  glass:new T.ShaderMaterial({vertexShader:vert,fragmentShader:glass,uniforms:u,side:T.DoubleSide,transparent:true,depthWrite:false}),
  floor:new T.ShaderMaterial({vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:floor,uniforms:u})
 }
}
