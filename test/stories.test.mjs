import assert from 'node:assert/strict'
import {test} from 'node:test'
import {archive,compare,format,parse,validate,MAX_BYTES} from '../src/language.mjs'
import {replay} from '../src/replay.mjs'
import {stories} from '../src/stories.mjs'
import {restore} from '../src/state.mjs'
import {article} from '../src/ui.mjs'
const [assembly,harbor,mill]=stories

test('independent case study totals and every Decision pair',async()=>{
  for(const [s,total,baseline,eligible] of [[assembly,240,96,156],[harbor,180,128,64],[mill,512,184,369]]){
    const p=await replay(s,s.rule.initial)
    assert.deepEqual([p.values.population,p.values.baseline,p.values.eligible],[total,baseline,eligible])
    assert.deepEqual(p.rows,s.fixture.scores.map(x=>[x,Number(x>=s.rule.baseline),Number(x>=s.rule.initial)]))
    assert.doesNotMatch(article(s,p,'fr-FR'),/\{\{|undefined/)
  }
})
test('archive replay is deterministic and checks claims, receipts and individual rows',async()=>{
  const p=await replay(assembly,50)
  assert.deepEqual(p.values,{rule:50,oldRule:100,population:240,eligible:156,baseline:96,change:60,share:650,retained:96,gained:60,lost:0,excluded:84,neither:84})
  const bytes=JSON.stringify(archive(assembly,p))
  const a=parse(bytes)
  const actual=await replay(a.story,a.rule,a.proof)
  assert.equal(JSON.stringify(archive(a.story,actual)),bytes)
  for(const key of Object.keys(p.values)){
    const fake=structuredClone(p)
    fake.values[key]++
    assert.throws(()=>compare(fake,actual),/Stale claim/)
  }
  a.proof.rows[0][2]=1
  assert.throws(()=>compare(a.proof,p),/Stale receipts/)
  p.after.gasUsed='0'
  assert.throws(()=>compare(p,actual),/Stale receipts/)
})
test('empty roll and a long feature render without inventing a percentage',async()=>{
  const s=structuredClone(assembly)
  s.fixture.scores=[]
  s.sections=Array.from({length:24},()=>({...s.sections[0],body:'This is a long sentence. '.repeat(50)+'{{share}}'}))
  const p=await replay(s,100)
  assert.equal(p.values.share,null)
  assert.equal(format(null,'share'),'—')
  assert.equal(article(s,p).match(/No rows/g).length,24)
  assert.equal(format(125,'share','de-DE'),'12,5 %')
})
test('bad input stops before execution',()=>{
  const s=structuredClone(assembly)
  assert.throws(()=>validate({...s,fixture:null}),/Missing fixture/)
  assert.throws(()=>parse('x'.repeat(MAX_BYTES+1)),/too large/)
  assert.throws(()=>validate({...s,fixture:{label:'Too many',scores:Array(513).fill(0)}}),/512/)
  for(const body of ['{{missing}}','{{constructor}}','{{a}','20 members','<script>']){
    s.sections[0].body=body
    assert.throws(()=>validate(s))
  }
})
test('version one reading data upgrades without modifying another reader',()=>{
  const catalog=stories.map(story=>({story}))
  const migrated=restore('{"version":1,"threshold":120}',catalog)
  assert.equal(migrated.rules[0],120)
  assert.deepEqual(restore(JSON.stringify(migrated),catalog),migrated)
  assert.deepEqual(restore(null,catalog).rules,[])
  assert.throws(()=>restore('{"version":1,"threshold":111}',catalog),/Threshold/)
})
