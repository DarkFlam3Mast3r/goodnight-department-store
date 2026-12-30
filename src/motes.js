import * as T from 'three'
import {random,PI,TAU,polar,cos,sin} from './model'
const vert=`
uniform float time;
uniform vec3 mode;
uniform vec2 res;
attribute vec3 meta;
attribute vec3 hue;
varying vec3 c;
varying float seed,form;
void main(){
 float j=meta.y,kind=meta.z;
 vec3 p=position;
 seed=j;form=kind;
 if(kind<.5){
  p+=vec3(.35*sin(time*.292+j*429.),.69*cos(time*.279+j*62.3),.34*cos(time*.22+j*133.22));
 }
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 float fade=smoothstep(.51,1.34,-mv.z)*(1.-smoothstep(13.,26.,-mv.z));
 float size=res.y*meta.x/max(.29,-mv.z);
 gl_PointSize=clamp(size,1.,res.y*.46);
 float twinkle=pow(max(0.,.5+.5*sin(j*179.6+time*(.42+.364*j))),3.);
 float strength=mix(.89,.27,mode.z);
 if(kind<.5)strength*=.38*(.21+1.84*twinkle);
 else if(kind<1.5)strength*=.88;
 else strength*=.13+1.76*pow(twinkle,7.);
 c=hue*strength*fade*min(1.,size);
}`
const frag=`
varying vec3 c;
varying float seed,form;
void main(){
 vec2 q=gl_PointCoord*2.-1.;
 float d=dot(q,q);
 if(d>=1.)discard;
 float a=exp(-d*5.8)-.0031;
 if(form>.5&&form<1.5)a=.186*(exp(-d*5.1)+.41*exp(-d*16.)+.19*exp(-d*2.4));
 else if(form>1.5){
   vec2 r=abs(mat2(.949,.315,-.315,.949)*q);
   a=.34*exp(-d*14.)+exp(-min(r.x,r.y)*81.)*pow(1.-length(r),2.);
 }
 gl_FragColor=vec4(c*a,1.);
}`
export function motes(w,u){
 const rng=random(489)
 let g=new T.BufferGeometry(),p=[],data=[],hue=[]
 const add=(pos,r,c,kind=0)=>{p.push(...pos);data.push(r,rng(),kind);hue.push(((c>>16)&255)/255,((c>>8)&255)/255,(c&255)/255)}
 for(let i=0;i<1143;i++){
  let a=rng()*TAU,rad=2+rng()*11.9,t=rng()
  add(polar(a,rad,.44+9.77*t),.016+rng()**3*.076,i%3?0xffbf76:0x91caf0)
 }
 for(let i=0;i<38;i++){
  let a=TAU*i/38
  const pos=polar(a,4.31,4.119)
  add(pos,.804,0xff8120,1)
  if(i%2===0)add(pos,.855,0xffb64b,2)
  add(polar(a,4.109,.296),.449,0xff571e,1)
  if(i%3===0)add(polar(a,4.205,.296),.681,0xff9451,2)
 }
 for(let i=0;i<16;i++){
  const a=TAU*(i+.5)/16
  add(polar(a,4.269,3.693),.841,0xff8e22,1)
  if(i%4===0)add(polar(a,4.279,3.693),.619,0xffc35a,2)
  if(i%2===1){
    add(polar(a,12.079,3.736),2.897,0xff8c80,1)
    add(polar(a,12.072,8.405),2.897,0x7ddfff,1)
  }
 }
 for(let j=0;j<2;j++){
  add([0,6.371,.194],2.3,0xffb655,1)
  add([0,6.382,.207],1.636,0xffcb64,2)
 }
 for(let i=0;i<9;i++){
  add([-6.07+.23*i,2.735,4.666],.393,0xff8541,1)
  add([4.646+.243*i,3.455,4.583-i*.121],.405,0x5bf4fa,1)
 }
 for(let [x,y,z,d,c] of [[-4.83,6.268,2.906,4.461,0xffac3c],[3.63,5.885,3.791,1.717,0xf48028],[6.056,3.525,3.634,1.12,0x58f7dd],[-8.12,2.78,-.918,2.381,0xff3b69],[11.162,1.412,3.02,.694,0xff4819],[11.121,3.451,1.45,.836,0xfe5419],[-4.716,1.323,3.912,1.131,0xef3e21]]){
  add([x,y,z],d,c,1);add([x,y,z],d*.473,c,2)
 }
 for(let j=0;j<4;j++){
  let r=11.96+7.724*j
  add([.83147*r,2.832,.55557*r],1.987,0x53fcdc,1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('meta',new T.Float32BufferAttribute(data,3))
 g.setAttribute('hue',new T.Float32BufferAttribute(hue,3))
 const m=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:u,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
 let dust=new T.Points(g,m);dust.layers.set(2);dust.renderOrder=2;dust.frustumCulled=false;w.scene.add(dust)
}
