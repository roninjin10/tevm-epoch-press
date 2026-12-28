import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stories} from '../src/stories.mjs'
import {archive} from '../src/language.mjs'
import {replay} from '../src/replay.mjs'
import {page} from './bundle.mjs'
mkdirSync('dist',{recursive:true})
const entries=[]
for(const story of stories){
  const p=await replay(story,story.rule.initial)
  const edition=archive(story,p)
  entries.push(edition)
  writeFileSync('dist/'+story.id+'.epoch.json',JSON.stringify(edition)+'\n')
  writeFileSync('dist/'+story.id+'.json',JSON.stringify(story,null,2)+'\n')
  console.log(story.id,p.values.eligible,'of',p.values.population,p.after.transactionHash)
}
const html=await page(entries)
const id=createHash('sha256').update(html).digest('hex')
writeFileSync('dist/index.html',html)
writeFileSync('dist/sw.js',readFileSync('src/sw.js','utf8').replace('REVISION',id))
console.log('index.html',Buffer.byteLength(html),'bytes',id)
