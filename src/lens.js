import * as T from 'three'
import {paints} from './light'
import {PI,clamp} from './model'
const screen=`varying vec2 q;
void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}`
const scatter=`
varying vec2 q;
uniform sampler2D pic;
uniform vec2 stepv;
uniform bool begin;
vec3 taps(vec2 o){return texture2D(pic,q+o*stepv).rgb;}
void main(){
 vec3 c=.25*(taps(vec2(-1.,1.))+taps(vec2(1.,1.))+taps(vec2(-1.,-1.))+taps(vec2(1.,-1.)));
 if(begin){
   float top=max(c.r,max(c.g,c.b));
   c*=max(.0,(top-.865)/max(.01,top))*.86+.019;
 }else{
   c=.49*c+.1275*(taps(vec2(-2.,0.))+taps(vec2(2.,0.))+taps(vec2(0.,-2.))+taps(vec2(.0,2.)));
 }
 gl_FragColor=vec4(c,1.);
}`
const final=`
varying vec2 q;
uniform sampler2D pic;
uniform sampler2D z;
uniform sampler2D a;
uniform sampler2D b;
uniform sampler2D c;
uniform sampler2D d;
uniform sampler2D e;
uniform sampler2D f;
uniform vec3 mode;
uniform float time,fade,grain,glass,focus;
uniform vec2 res;
uniform float scale;
uniform float aspect;
uniform float noir;

uniform mat4 viewPose;
uniform vec2 tangent;
// Approximate single scattering along the segment visible at each pixel.
// Soft cylindrical beams with a narrow core of light and broad penumbra.
float beam(vec3 ori,vec3 dir,vec3 A,vec3 B,float width,float len){
 vec3 l=normalize(B-A);
 vec3 a=ori-A;
 float parallel=dot(dir,l);
 vec3 d=dir-l*parallel;
 vec3 b=a-l*dot(a,l);
 float k=max(.001,dot(d,d));
 float t=-dot(b,d)/k;
 float s=clamp(t,0.,len);
 vec3 near=b+d*s;
 float H=dot(a,l)+s*parallel;
 float r2=width*width*(.64+H*.048);
 float through=smoothstep(-1.,1.,H)*(1.-smoothstep(12.,19.,H))*smoothstep(-1.,1.,t)*smoothstep(-1.,1.,len-t);
 float falloff=exp(-dot(near,near)/max(.03,r2));
 float widthd=1./sqrt(k+.0625);
 return through*falloff*min(2.1,widthd)*(.97+1.03*falloff);
}
vec3 air(vec2 ab,float depth){
 vec3 origin=viewPose[3].xyz;
 if(length(origin.xz)>16.3)return vec3(0.);
 vec3 ray=mat3(viewPose)*vec3(2.*ab*tangent,-1.);
 float lengthZ=length(ray)*depth;ray=normalize(ray);
 float ft=.998+.026*cos(.46*time);
 vec3 C=vec3(0.);
 C+=vec3(.25,.161,.39)*beam(origin,ray,vec3(-7.7,14.,-6.66),vec3(-1.33,0.,3.21),1.137,lengthZ);
 C+=vec3(.37,.18,.169)*beam(origin,ray,vec3(-6.67,14.,-6.16),vec3(1.31,0.,4.),.51,lengthZ);
 C+=vec3(.83,.42,.2)*beam(origin,ray,vec3(-6.77,13.,3.6),vec3(-2.46,0.,4.711),1.23,lengthZ);
 C+=vec3(.48,.35,.58)*beam(origin,ray,vec3(-8.43,13.,3.69),vec3(-3.883,0.,4.813),.397,lengthZ);
 C+=vec3(.23,.55,.86)*beam(origin,ray,vec3(9.,13.,3.3),vec3(3.13,0.,3.789),1.12,lengthZ);
 C+=vec3(.44,.21,.37)*beam(origin,ray,vec3(10.13,13.,3.29),vec3(4.76,0.,3.798),.413,lengthZ);
 return C*(.141*mode.x+.091*mode.y+.032*mode.z)*ft*(1.-smoothstep(12.9,16.29,length(origin.xz)));
}

float hash(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float depth(vec2 p){return .05/(1.-.9995*texture2D(z,p).r);}
float edge(vec2 p,float k){float diff=depth(q+p)-k;return clamp((diff-.002*k)/(.019*k),.0,1.);}
float ao(vec2 p,float k){float diff=k-depth(q+p);return smoothstep(.006,.095,diff)*(1.-smoothstep(.14,.81,diff));}
vec3 soft(vec3 x){
 vec3 h=max(x-.70,vec3(0.));
 return min(x,vec3(.7))+.30*(1.-exp(-h*3.2));
}
void main(){
 vec2 px=1./res;
 vec2 ab=q-.5;vec2 p=vec2(ab.x*aspect,ab.y);
 float k=depth(q),r2=dot(ab,ab);
 vec2 shift=ab*(.0005+.0031*r2)*glass;
 vec3 color=texture2D(pic,q).rgb;
 color.r=mix(color.r,texture2D(pic,q+shift).r,.64);
 color.b=mix(color.b,texture2D(pic,q-shift*1.28).b,.75);
 vec2 ss=px*scale;
 vec2 pa=vec2(.71*ss.x,0.),pb=vec2(.0,.71*ss.y);
 float line=max(max(edge(pa,k),edge(-pa,k)),max(edge(pb,k),edge(-pb,k)));
 float angle=hash(gl_FragCoord.xy)*6.283;
 float sum=0.;
 vec2 rot=vec2(cos(angle),sin(angle));
 for(int i=0;i<10;i++){
  rot=mat2(-.737,.675,-.675,-.737)*rot;
  sum+=ao(rot*ss*(.32+float(i))*.89*clamp(10./k,.77,3.45),k);
 }
 color*=1.-.047*sum;
 color=mix(color,color*vec3(.63,.46,.65)+vec3(.043,.019,.038),line*.64*(1.-smoothstep(5.,18.,k))*(1.-smoothstep(.69,1.46,color.r)));
 vec3 h0=texture2D(a,q).rgb;
 vec3 h1=texture2D(b,q).rgb;
 vec3 h2=texture2D(c,q).rgb;
 vec3 h3=texture2D(d,q).rgb;
 vec3 h4=texture2D(e,q).rgb;
 vec3 h5=texture2D(f,q).rgb;
 vec3 star=vec3(0.);
 for(int i=1;i<=5;i++){
  float s=float(i),l=1.-s*.151;
  vec2 off=ss*(1.1+s*s*.51);
  star+=l*(texture2D(a,q+off*vec2(1.,.39)).rgb+texture2D(a,q-off*vec2(1.,.39)).rgb+
         texture2D(a,q+off*vec2(-.39,1.)).rgb+texture2D(a,q-off*vec2(-.39,1.)).rgb);
 }
 vec3 glow=h0*.13+h1*.24+h2*.35+h3*.36+h4*.41+h5*.42+star*.048;
 color+=air(ab,k);
 color+=glow*vec3(1.05,.86,.94)*mix(.76,1.23,mode.z);
 color+=h4*vec3(.188,.098,.079)+h3*vec3(.193,.083,.041);
 float lum=dot(color,vec3(.29,.58,.13));
 color+=vec3(.066,.085,.094)*max(0.,max(color.r,max(color.g,color.b))-1.04);
 color=mix(vec3(lum),color,1.11-mode.x*.13);
 color=(color-.32)*1.115+.32;
 color=soft(max(vec3(0.),color));
 color+=vec3(.025,.014,.049)*(1.-color)*vec3(.91,.78,1.);
 float vignette=1.-smoothstep(.033,.522,r2)*.42;
 color*=vignette;
 float n=hash(gl_FragCoord.xy+fract(floor(time*16.)*.071)*234.);
 color+=.023*(n-.5)*grain;
 color=mix(color,vec3(dot(color,vec3(.32,.54,.14)))*vec3(.98,.87,.99),noir);
 if(focus>0.){
  float blurred=clamp(abs(1.-focus/k)*.8,0.,1.);
  color=mix(color,soft(texture2D(pic,q+vec2(.0,ss.y)*blurred).rgb*.96+glow),.15*blurred);
 }
 gl_FragColor=vec4(mix(max(color,vec3(.0)),vec3(.037,.019,.068),fade),1.);
}`
function uniform(o){return Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{value:v}]))}
export function lens(canvas,atlas){
 const R=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false,depth:true,preserveDrawingBuffer:false})
 R.autoClear=true;R.outputColorSpace=T.LinearSRGBColorSpace;R.info.autoReset=false
 const hdr=R.extensions.has('EXT_color_buffer_float'),type=hdr?T.HalfFloatType:T.UnsignedByteType
 const small=(navigator.maxTouchPoints>0 && innerWidth<1024)||!hdr
 const scene=new T.Scene()
 scene.background=new T.Color(.077,.039,.153)
 const cam=new T.PerspectiveCamera(54,1,.05,100),mirror=cam.clone()
 cam.layers.enableAll();mirror.layers.enable(1)
 const shadow=new T.OrthographicCamera(-14,14,14,-14,.1,47)
 shadow.position.set(-8.4,18.2,9.8);shadow.lookAt(0,0,0);shadow.updateMatrixWorld()
 const sunMat=new T.Matrix4().multiplyMatrices(shadow.projectionMatrix,shadow.matrixWorldInverse)
 const depthMat=new T.MeshDepthMaterial({side:T.DoubleSide});depthMat.colorWrite=false
 function target(w=2,h=2,depth=false,t=type,mip=false){
  const tgt=new T.WebGLRenderTarget(w,h,{type:t,depthBuffer:!!depth,generateMipmaps:mip,minFilter:mip?T.LinearMipmapLinearFilter:T.LinearFilter,stencilBuffer:false})
  if(depth===2)tgt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
  return tgt
 }
 const S=small?1024:2048
 const dep=target(S,S,2,T.UnsignedByteType),refl=target(2,2,1,type,true),main=target(2,2,2)
 const blurs=Array.from({length:6},()=>target())
 const u=uniform({viewPose:cam.matrixWorld,tangent:new T.Vector2(),time:0,state:0,mode:new T.Vector3(0,1,0),spark:0,res:new T.Vector2(),sun:sunMat,occ:dep.depthTexture,mirrorMap:refl.texture,lod:0,atlas:atlas.map,fade:0,grain:1,glass:1,scale:1,noir:0,aspect:1,focus:0,pic:main.texture,z:main.depthTexture})
 for(let i=0;i<6;i++)u['abcdef'[i]]={value:blurs[i].texture}
 let mat=paints(u),quad=new T.Mesh(new T.PlaneGeometry(2,2),null),postCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 quad.frustumCulled=false
 const blit=new T.ShaderMaterial({vertexShader:screen,fragmentShader:scatter,uniforms:uniform({stepv:new T.Vector2(),pic:null,begin:false}),depthTest:false,depthWrite:false})
 const finish=new T.ShaderMaterial({vertexShader:screen,fragmentShader:final,uniforms:u,depthTest:false,depthWrite:false})
 const floor=new T.Mesh(new T.PlaneGeometry(140,140),mat.floor)
 floor.rotation.x=-PI/2;floor.layers.set(3);scene.add(floor);
 let W,H,frames=0,low=small
 const aim=new T.Vector3(),look=new T.Vector3(),up=new T.Vector3()
 function set(w,h,fast=small){
  low=fast;W=Math.round(w);H=Math.round(h)
  R.setSize(W,H,false);u.res.value.set(W,H);u.aspect.value=W/H;u.scale.value=clamp(H/890,.76,3.2)
  main.setSize(W,H);cam.aspect=mirror.aspect=W/H;cam.updateProjectionMatrix()
  const frac=low?.342:.575
  refl.setSize(Math.ceil(W*frac),Math.ceil(H*frac));u.lod.value=Math.log2(H*frac/564)
  blurs.forEach((rt,i)=>rt.setSize(Math.ceil(w/2**(i+1)),Math.ceil(h/2**(i+1))))
 }
 function draw(t,s){
  R.info.reset()
  u.time.value=t;u.mode.value.fromArray(s.mode||[0,1,0]);u.spark.value=s.flash||0;u.fade.value=s.fade||0;u.noir.value=s.noir||0
  scene.background.setRGB(.083+.096*u.mode.value.x,.045+.083*u.mode.value.x,.16+.12*u.mode.value.x)
  if(!low||!(frames++%4)||s.force){
   scene.overrideMaterial=depthMat
   R.setRenderTarget(dep);R.render(scene,shadow)
   scene.overrideMaterial=null
  }
  cam.updateMatrixWorld();u.tangent.value.set(1/cam.projectionMatrix.elements[0],1/cam.projectionMatrix.elements[5])
  cam.getWorldDirection(look)
  up.set(0,1,0).applyQuaternion(cam.quaternion)
  mirror.position.copy(cam.position);mirror.position.y*=-1
  mirror.up.copy(up);mirror.up.y*=-1;look.y*=-1
  mirror.projectionMatrix.copy(cam.projectionMatrix);mirror.lookAt(aim.copy(mirror.position).add(look))
  if(!s.nomirror){R.setRenderTarget(refl);R.render(scene,mirror)}
  R.setRenderTarget(main);R.render(scene,cam)
  let buffer=main;quad.material=blit
  for(let i=0;i<blurs.length;i++){
   blit.uniforms.pic.value=buffer.texture;blit.uniforms.begin.value=i===0
   blit.uniforms.stepv.value.set((i?.81:.65)/buffer.width,(i?.81:.65)/buffer.height)
   buffer=blurs[i]
   R.setRenderTarget(buffer);R.render(quad,postCam)
  }
  R.setRenderTarget(null);quad.material=finish;R.render(quad,postCam)
 }
 return {R,scene,cam,mat,u,small,set,draw,hdr}
}
