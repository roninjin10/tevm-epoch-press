import {readFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {build} from 'esbuild'
import {publication} from '../src/publication.mjs'
async function bundle(file){
  return (await build({entryPoints:['src/'+file+'.mjs'],bundle:true,platform:'browser',minify:true,format:'iife',write:false,charset:'utf8',inject:file==='worker'?['src/shim.mjs']:[],define:{global:'globalThis'}})).outputFiles[0].text
}
export async function page(editions,standalone=false){
  const [app,vm]=await Promise.all([bundle('app'),bundle('worker')])
  const worker=gzipSync(vm,{level:9}).toString('base64')
  let style=readFileSync('src/style.css','utf8')
  for(const id of ['assembly','beacon','mill'])style+='.'+id+'{background-image:url(data:image/webp;base64,'+readFileSync('assets/'+id+'.webp').toString('base64')+')}'
  for(const [name,face,type] of [['News','source-serif-4','normal'],['News','source-serif-4','italic'],['Sans','dm-sans','normal']]){
    const src=readFileSync('node_modules/@fontsource-variable/'+face+'/files/'+face+'-latin-standard-'+type+'.woff2').toString('base64')
    style+='@font-face{font-family:'+name+';font-weight:100 900;font-style:'+type+';font-display:swap;src:url(data:font/woff2;base64,'+src+') format("woff2")}'
  }
  return publication({app,worker,style,editions,standalone})
}
