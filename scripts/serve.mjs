import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
export const serve=port=>createServer(async(req,res)=>{
  const path=req.url.split('?')[0],file=path==='/'?'index.html':path.slice(1)
  try{
    if(!/^(index\.html|sw\.js|[a-z]+(\.epoch)?\.json)$/.test(file))throw Error()
    const bytes=await readFile('dist/'+file)
    res.writeHead(200,{'content-type':(file.endsWith('js')?'text/javascript':file.endsWith('json')?'application/json':'text/html')+'; charset=utf-8','cache-control':'no-cache'})
    res.end(bytes)
  }catch{res.writeHead(404).end('Build the edition with npm run build.')}
}).listen(port,'127.0.0.1')
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const port=Number(process.env.PORT||4173)
  serve(port)
  console.log('http://127.0.0.1:'+port)
}
