import {B,PI,TAU,sin,cos,abs,polar,v,mix,lit,metal,glaze,mirror,brass,gold,cream,white,wine,ruby,plum,sky,bulb,random} from './model'
export function rabbit(b,coat=white,bow=ruby,pose=0,n=13){
 const baby=0xffa195,eyes=glaze(0x311932),velvet=0xbd3249
 const g=b.at([0,.71,0],[.02,.0,pose===1?.106:-.074])
 g.ell([0,0,0],[.437,.357,.365],coat,[],n)
 b.ell([0,.331,-.05],[.303,.341,.262],coat,[],n)
 for(let s of [-1,1]){
  const t=s<0?.41:pose===2?.73:.257
  const ear=g.at([s*.172,.203,-.093],[0,0,-s*t])
  ear.ell([0,.334,0],[.12,.405,.111],coat,[],n)
  ear.ell([0,.358,.06],[.078,.318,.057],baby,[],n)
  g.ell([s*.167,-.015,.338],[.041,.049,.025],eyes,[0,s*.35,0],9)
  g.ball([s*.165-.006,.003,.364],.012,lit(white,1.18,6),6)
  g.ell([s*.251,-.092,.277],[.059,.03,.012],baby,[0,s*.61,0],8)
  if(n>7)g.tube([[0,-.088,.357],[s*.047,-.123,.343],[s*.076,-.096,.339]],.0075,0x61243b,5,7)
  const foot=b.at([s*.216,.147,.144],[.156,s*.236,0])
  foot.ell([0,0,0],[.148,.157,.182],coat,[],n)
  foot.ell([0,-.012,.165],[.086,.093,.018],baby,[],n)
  b.ell([s*.304,pose===1&&s===1?.565:.326,.034],[.118,.179,.121],coat,[0,0,s*(pose===1&&s===1?-1.05:.538)],n)
  b.ell([s*.113,.41,.245],[.121,.082,.054],bow,[0,s*.18,s*.3],n)
  if(n>7)b.ell([s*.071,.328,.236],[.046,.108,.026],bow,[0,0,s*.471],8)
 }
 g.ell([0,-.075,.361],[.034,.02,.016],0xef6861,[],8)
 b.ball([0,.404,.286],.059,bow,8)
 b.ball([0,.187,-.318],.106,coat,8)
 if(pose===1){
  const hat=g.at([-.024,.289,-.012],[0,0,-.17])
  hat.cyl([0,.08,0],.158,.133,velvet,16,[],.185)
  hat.cyl([0,.146,0],.185,.03,gold,16)
  hat.cyl([0,.037,0],.166,.017,gold,16)
  hat.ell([0,.033,.099],[.174,.02,.143],wine)
  hat.star([0,.091,.175],.047,cream,0,.006)
 }
}
