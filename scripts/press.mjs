import {readFileSync,writeFileSync,statSync} from 'node:fs'
import {archive,parse,MAX_BYTES} from '../src/language.mjs'
import {replay} from '../src/replay.mjs'
import {page} from './bundle.mjs'
const [mode,src,out]=process.argv.slice(2)
try{
  if(!['compile','verify'].includes(mode)||!src||mode==='compile'&&!out)throw Error('Usage: npm run press -- verify archive.epoch.json | compile input.json output-prefix')
  if(statSync(src).size>MAX_BYTES)throw Error('File exceeds 192 KiB.')
  const {story,proof,rule}=parse(readFileSync(src,'utf8'))
  if(mode==='verify'&&!proof)throw Error('No receipt proof. Compile the story first.')
  const p=await replay(story,rule,proof)
  console.log('Replayed',story.title.replaceAll('\n',' '),p.values,p.after.transactionHash)
  if(mode==='compile'){
    const a=archive(story,p)
    const html=await page([a],true)
    writeFileSync(out+'.html',html)
    writeFileSync(out+'.epoch.json',JSON.stringify(a)+'\n')
  }
}catch(e){console.error(e.message);process.exitCode=1}
