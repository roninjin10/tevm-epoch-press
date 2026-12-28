export const queries={
  rule:['Current threshold','unit','Minimum read from Roll after the current transaction.'],
  oldRule:['Original threshold','unit','Minimum read from Roll after the original transaction.'],
  eligible:['Eligible now','count','Total stored by the current rule.'],
  population:['Population','count','Number of Decision events, one per input row.'],
  baseline:['Originally eligible','count','Total stored by the original rule.'],
  share:['Eligible share','percent','Current total divided by the number of rows. Rounded half up to one decimal place.'],
  change:['Net change','signed','Current total minus original total.'],
  gained:['Newly eligible','count','Rows rejected before and admitted now.'],
  lost:['No longer eligible','count','Rows admitted before and rejected now.'],
  retained:['Still eligible','count','Rows admitted under both rules.'],
  neither:['Ineligible under both','count','Rows rejected under both rules.'],
  excluded:['Ineligible now','count','Rows rejected under the current rule.']
}
export const MAX_BYTES=196608
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max
const keys=(o,expected,path)=>{
  check(o && typeof o==='object' && !Array.isArray(o), 'Missing '+path)
  for(const k of Object.keys(o))check(expected.split(' ').includes(k),'Unknown field in '+path+': '+k.slice(0,36))
  for(const k of expected.split(' '))check(Object.hasOwn(o,k),'Missing '+k+' in '+path)
}
export function tokens(body){
  const parts=body.split(/(\{\{[a-zA-Z]+\}\})/g)
  return parts.map((part,i)=>{
    if(i%2===0){
      check(!/[{}]/.test(part),'Use double braces around a query, such as {{eligible}}.')
      return {text:part}
    }
    const key=part.slice(2,-2)
    check(Object.hasOwn(queries,key),'Unknown query {{'+key.slice(0,40)+'}}.')
    return {key}
  })
}
function prose(value,max,field){
  check(typeof value==='string' && value.trim() && value.length<=max,field+' needs 1–'+max+' characters.')
  check(!/[\p{N}]/u.test(value),field+' contains a literal number. Use a bound query in the body.')
  check(!/[<>\x00-\x08\x0b-\x1f]/.test(value),field+' accepts plain text only.')
}
export function checkRule(s,n){
  const r=s.rule
  check(int(n,r.min,r.max)&&(n-r.min)%r.step===0,'Threshold must fall on a step from '+r.min+' to '+r.max+'.')
}
export function validate(s){
  check(s?.version===2,'Expected an Epoch story, version 2.')
  check(s.fixture,'Missing fixture. Supply a fixture with a label and scores array.')
  keys(s,'id version art title category deck author unit noun label rule fixture sections','story')
  check(typeof s.id==='string'&&/^[a-z][a-z0-9-]{0,39}$/.test(s.id),'Invalid story ID.')
  check(['assembly','beacon','mill'].includes(s.art),'Choose a known illustration.')
  for(const [name,max] of Object.entries({title:90,deck:240,category:28,author:45,unit:20,noun:26,label:45})){
    prose(s[name],max,name)
    check(!/[{}]/.test(s[name]),'Queries belong in section bodies.')
  }
  keys(s.fixture,'label scores','fixture')
  prose(s.fixture.label,80,'Fixture label')
  const rows=s.fixture.scores
  check(Array.isArray(rows)&&rows.length<=512,'Provide an array of at most 512 scores.')
  rows.forEach((n,i)=>check(int(n,0,65535),'Row '+(i+1)+' needs an integer from 0 to 65,535.'))
  keys(s.rule,'min max step baseline initial','rule')
  const {min,max,step,initial,baseline}=s.rule
  check(int(min,1,999)&&int(max,min+1,1000)&&int(step,1,max-min)&& (max-min)%step===0,'Choose increasing limits within 1–1,000 and a whole step that divides the range.')
  checkRule(s,initial);checkRule(s,baseline)
  check(Array.isArray(s.sections)&&int(s.sections.length,1,24),'Use 1–24 sections.')
  let citations=0,length=0
  for(const section of s.sections){
    keys(section,'body heading figure','section')
    prose(section.heading,100,'Heading');prose(section.body,4000,'Body')
    check(!/[{}]/.test(section.heading),'Headings use plain text.')
    check(['dots','bars','none'].includes(section.figure),'Choose a known figure.')
    length+=section.body.length
    citations+=tokens(section.body).filter(t=>t.key).length
  }
  check(length<=32000 && int(citations,1,160),'Use up to 32,000 body characters and 1–160 bound queries.')
  return s
}
export function summarize(before,after){
  const population=after.events.length, eligible=after.total,baseline=before.total
  const retained=after.events.filter((e,i)=>e.admitted&&before.events[i].admitted).length
  const share=population===0?null:Number((BigInt(eligible)*2000n+BigInt(population))/(2n*BigInt(population)))
  return {rule:after.minimum,oldRule:before.minimum,population,eligible,baseline,change:eligible-baseline,share,
    retained,gained:eligible-retained,lost:baseline-retained,excluded:population-eligible,neither:population-baseline-eligible+retained}
}
export function format(n,key,locale='en-US'){
  if(n===null)return '—'
  const type=queries[key][1]
  if(type==='percent')return new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:1}).format(n/1000)
  return new Intl.NumberFormat(locale,{signDisplay:type==='signed'?'exceptZero':'auto'}).format(n)
}
export function archive(story,proof){return {format:'epoch-press/2',story,rule:proof.values.rule,proof}}
export function parse(text){
  check(new TextEncoder().encode(text).length<=MAX_BYTES,'File too large. Limit: 192 KiB.')
  let o
  try{o=JSON.parse(text)}catch{throw Error('Invalid JSON. Choose an Epoch story or .epoch.json archive.')}
  if(o?.format==='epoch-press/2'){
    keys(o,'story format rule proof','archive');validate(o.story);checkRule(o.story,o.rule)
    check(o.proof?.values,'Missing proof. Rebuild from the original story.')
    return o
  }
  validate(o)
  return {story:o,rule:o.rule.initial}
}
export function compare(expected,actual){
  for(const key of Object.keys(queries)){
    check(expected?.values?.[key]===actual.values[key],'Stale claim {{'+key+'}}. Replayed value: '+format(actual.values[key],key)+'. Rebuild the source.')
  }
  function same(a,b){
    if(a===b)return true
    if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false
    return Object.keys(a).length===Object.keys(b).length && Object.keys(b).every(k=>Object.hasOwn(a,k)&&same(a[k],b[k]))
  }
  check(same(expected,actual),'Stale receipts or row decisions. Rebuild the source.')
}
