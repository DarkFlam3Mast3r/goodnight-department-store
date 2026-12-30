const fs=require('node:fs')
const path=require('node:path')
const esbuild=require('esbuild')
process.chdir(__dirname)
for (const folder of ['checks','dist']) fs.mkdirSync(folder,{recursive:true})
const read=p=>fs.readFileSync(p,'utf8').replaceAll('\r\n','\n')
const license=read(path.resolve(path.dirname(require.resolve('three')),'../LICENSE'))
const js=esbuild.buildSync({
  entryPoints:['src/index.js'],bundle:true,format:'iife',minify:!process.env.DEBUG,
  write:false,legalComments:'none',target:'es2020',charset:'utf8'
}).outputFiles[0].text
const url='https://darkflam3mast3r.github.io/goodnight-department-store/'
const description='商场就要打烊了。请走散的大人，到四层半来接你的小朋友。'
const sharing=`
<link rel="canonical" href="${url}">
<link rel="preload" as="image" href="assets/mural.png" fetchpriority="high">
<meta name="description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:title" content="晚安百货 · 四层半">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${url}assets/foyer.jpg">
<meta property="og:image:width" content="1600">
<meta property="og:image:height" content="900">
<meta property="og:image:alt" content="闭店后的百货商场里，旋转木马仍然亮着灯。">
<meta name="twitter:card" content="summary_large_image">`
const icon=encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#92233b"/><path fill="#ffedbd" d="M15 21C8 9 10 3 13 3s7 7 8 16h6C27 11 31 3 35 3s4 9-2 18c14 7 11 22-9 22S1 28 15 21z"/><g fill="#92233b"><circle cx="17" cy="30" r="1.6"/><circle cx="31" cy="30" r="1.6"/><circle cx="24" cy="33" r="1.2"/></g></svg>')
const shell=read('src/base.html')
  .replace('/*STYLE*/',()=>read('src/style.css'))
  .replace('/*SOURCE*/',()=>js.replace(/<\/script/gi,'<\\/script'))
  .replace('</body>',()=>('<!-- Three.js r180\n'+license+'-->\n</body>'))
function asset(name,web){
  const file='assets/'+name
  if(!fs.existsSync(file))throw Error('Missing asset '+name)
  if(web)return file
  const mime=name.endsWith('.png')?'image/png':'image/jpeg'
  return 'data:'+mime+';base64,'+fs.readFileSync(file).toString('base64')
}
for (const web of [true,false]){
  const out=web?'index.html':'dist/Goodnight.html'
  const html=shell.replace(/<title>/,()=>'<link rel="icon" href="data:image/svg+xml,'+icon+'">'+(web?sharing:'')+'\n<title>')
    .replace(/\$file\(([\w.-]+)\)/g,(_,name)=>asset(name,web))
    .replace(/[ \t]+$/gm,'')
  fs.writeFileSync(out,html)
  console.log(out,(fs.statSync(out).size/1e6).toFixed(2),'MB')
}
