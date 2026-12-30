import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export const PI=Math.PI,TAU=PI*2, {sin,cos,abs,max,min,pow,sqrt}=Math
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,x)=>a+(b-a)*x,sm=x=>(x=clamp(x),x*x*(3-2*x))
export const polar=(a,r,y=0)=>[r*sin(a),y,r*cos(a)],v=a=>new T.Vector3(...a)
export const random=(seed=2718)=>()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
export const gold=0xffbc58, brass=0xcd7436, cream=0xffdfaf, white=0xfff2d7, wine=0x721435, ruby=0xd92245, plum=0x321935, sky=0x69f1de
export const lit=(c=0xffde8d,e=2.4,k=0)=>[c,e,k]
export const metal=(c=gold)=>[c,-1,0], glaze=c=>[c,-2,0], mirror=c=>[c,-3,0]
export const bulb=lit(0xffd482,3.4,1)
const cache=new Map(), get=(id,build)=>{if(!cache.has(id))cache.set(id,build());return cache.get(id)}
const Q=(r=[])=>r.isQuaternion?r:new T.Quaternion().setFromEuler(new T.Euler(r[0]||0,r[1]||0,r[2]||0,'YXZ'))
const M=(p,r,s)=>new T.Matrix4().compose(v(p),Q(r),typeof s==='number'?new T.Vector3(s,s,s):v(s))
const zero=[0,0,0],up=new T.Vector3(0,1,0),zaxis=new T.Vector3(0,0,1)
function uvMesh(rows,cols,func,rev=false){
 const g=new T.BufferGeometry(),p=[],uv=[],id=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  let u=i/cols,w=j/rows; p.push(...func(u,w,i,j));uv.push(u,w)
  if(i<cols&&j<rows){let a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1
   if(rev)id.push(a,c,b,b,c,d);else id.push(a,b,c,c,b,d)}
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals();return g
}
function profile(path,n,steps){
 const points=path.map(p=>v(p.slice(0,3))),c=new T.CatmullRomCurve3(points),frames=c.computeFrenetFrames(steps,false)
 const rad=(i,t)=>{const a=Math.min(path.length-2,Math.floor(t)),p=path[a],q=path[a+1];return mix(p[i]??p[3],q[i]??q[3],t-a)}
 const table=[]
 for(let i=0;i<=steps;i++){
  let u=i/steps,t=c.getUtoTmapping(u)*(path.length-1)
  table.push([c.getPointAt(u),frames.normals[i].multiplyScalar(rad(3,t)),frames.binormals[i].multiplyScalar(rad(4,t))])
 }
 return uvMesh(steps,n,(s,w,i,j)=>{const [p,n,b]=table[j];return p.clone().addScaledVector(n,cos(s*TAU)).addScaledVector(b,sin(s*TAU)).toArray()})
}
export class B {
 constructor(items=[],m=new T.Matrix4()){this.items=items;this.m=m}
 at(p=zero,r=zero,s=1){return new B(this.items,this.m.clone().multiply(M(p,r,s)))}
 ring(a,r=0,y=0){return this.at(polar(a,r,y),[0,a,0])}
 add(g,c,p=zero,r=zero,s=1,uv){this.items.push([g,this.m.clone().multiply(M(p,r,s)),c,uv]);return this}
 box(p,d,c,r=zero,b=0){return b?this.add(get('b'+d+','+b,()=>new RoundedBoxGeometry(...d,1,b)),c,p,r):this.add(get('box',()=>new T.BoxGeometry()),c,p,r,d)}
 ell(p,d,c,r=zero,n=12,k=Math.max(5,Math.ceil(n*.625))){return this.add(get('s'+n+'_'+k,()=>new T.SphereGeometry(1,n,k)),c,p,r,d)}
 ball(p,r,c,n=8){return this.ell(p,[r,r,r],c,zero,n)}
 cyl(p,rad,h,c,n=20,r=zero,top=rad,open=false){const x=top/rad;return this.add(get('c'+n+','+x+','+open,()=>new T.CylinderGeometry(x,1,1,n,1,open)),c,p,r,[rad,h,rad])}
 rod(a,b,r,c,n=8,top=r){const x=v(a),y=v(b),f=y.clone().sub(x);return this.cyl(x.lerp(y,.5).toArray(),r,f.length(),c,n,new T.Quaternion().setFromUnitVectors(up,f.normalize()),top,true)}
 beam(a,b,w,h,c){const x=v(a),y=v(b),f=y.clone().sub(x);return this.box(x.lerp(y,.5).toArray(),[w,h,f.length()],c,new T.Quaternion().setFromUnitVectors(zaxis,f.normalize()))}
 tor(p,rad,t,c,r=[PI/2,0,0],n=32,k=6,arc=TAU){return this.add(get('t'+[rad,t,n,k,arc],()=>new T.TorusGeometry(rad,t,k,n,arc)),c,p,r)}
 tube(ps,rad,c,n=7,s=ps.length*2,closed=false){const curve=new T.CatmullRomCurve3(ps.map(v),closed);return this.add(new T.TubeGeometry(curve,s,rad,n,closed),c)}
 sculpt(ps,c,n=10,s=ps.length*2){return this.add(profile(ps,n,s),c)}
 lathe(pts,c,n=40,start=0,arc=TAU){return this.add(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n,start,arc),c)}
 panel(p,d,c,rect,r=zero){return this.add(get('p',()=>new T.PlaneGeometry()),c,p,r,[d[0],d[1],1],rect)}
 surf(rows,cols,f,c,uv,rev){return this.add(uvMesh(rows,cols,f,rev),c,zero,zero,1,uv)}
 shape(points,depth,c,bevel=0){
  const sh=!Array.isArray(points)?points:new T.Shape(points.map(p=>new T.Vector2(...p)))
  let g=depth?new T.ExtrudeGeometry(sh,{depth,bevelEnabled:!!bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:20}).translate(0,0,-depth/2):new T.ShapeGeometry(sh,28)
  return this.add(g,c)
 }
 star(p,rad,c,rot=0,depth=0,n=5){const k=depth/rad;return this.add(get('star'+n+','+k,()=>{
   let points=Array.from({length:n*2},(_,i)=>{let a=PI*i/n,r=i%2?(n===4?.28:.49):1;return new T.Vector2(sin(a)*r,cos(a)*r)})
   let sh=new T.Shape(points);return depth?new T.ExtrudeGeometry(sh,{depth:k,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:1}).translate(0,0,-k*.5):new T.ShapeGeometry(sh)
 }),c,p,Array.isArray(rot)?rot:[0,0,rot],rad)}
 compile(){
  let nv=0,ni=0
  for(let [g] of this.items){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
  const pos=new Float32Array(nv*3),norm=new Float32Array(nv*3),color=new Uint8Array(nv*4),data=new Float32Array(nv*3),idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni)
  const a=new T.Vector3(),b=new T.Matrix3()
  let vi=0,ii=0
  for(const [g,m,c,uv] of this.items){
    const attr=g.attributes,pa=attr.position,na=attr.normal,t=attr.uv,base=vi
    const [hex,e=0,kind=0]=Array.isArray(c)?c:[c]
    const r=hex>>16&255,gr=hex>>8&255,bl=hex&255
    b.getNormalMatrix(m)
    for(let j=0;j<pa.count;j++,vi++){
     const k=vi*3,l=vi*4
     a.fromBufferAttribute(pa,j).applyMatrix4(m).toArray(pos,k)
     a.fromBufferAttribute(na,j).applyMatrix3(b).normalize().toArray(norm,k)
     color[l]=r;color[l+1]=gr;color[l+2]=bl;color[l+3]=kind
     data[k]=uv?uv[0]+uv[2]*t.getX(j):-1
     data[k+1]=uv?uv[1]+uv[3]*t.getY(j):0
     data[k+2]=e
    }
    if(g.index){const ix=g.index.array;for(let j=0;j<ix.length;j++)idx[ii++]=base+ix[j]}
    else for(let j=0;j<pa.count;j++)idx[ii++]=base+j
    if(m.determinant()<0){for(let j=ii-(g.index?g.index.count:pa.count);j<ii;j+=3){let q=idx[j];idx[j]=idx[j+1];idx[j+1]=q}}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(norm,3));g.setAttribute('tint',new T.BufferAttribute(color,4,true));g.setAttribute('paint',new T.BufferAttribute(data,3));g.setIndex(new T.BufferAttribute(idx,1))
  this.items.length=0;g.computeBoundingSphere();return g
 }
 mesh(mat,into,layer=0){const m=new T.Mesh(this.compile(),mat);into?.add(m);m.layers.set(layer);return m}
}
export function freeCache(){cache.clear()}
export function makeWorld(mat,scene){
 const world={mat,scene,geo:new B(),glass:new B(),updates:[],lights:[],dust:[],signs:[],spots:[],
  group(parent=scene){const g=new T.Group();parent.add(g);return g},
  chunk(b,parent=scene,layer=0){return b.mesh(mat.solid,parent,layer)},
  on(fn){this.updates.push(fn)}, lamp(p,d,c=0xff9f55,mode=0){this.lights.push([p,d,c,mode])},
  use(id,p,r,info){this.spots.push({id,p,r,info})},
  draw(t,s){this.updates.forEach(f=>f(t,s))},
  finish(){this.chunk(this.geo);this.glass.mesh(mat.glass,scene,2);freeCache()}
 }
 return world
}
