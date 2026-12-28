import {article,esc,header,icon,outcome,reader,footer} from './ui.mjs'
import {archive,format,MAX_BYTES,parse,queries} from './language.mjs'
import {evidence,table} from './evidence.mjs'
import {library,readEditor,section,studio} from './studio.mjs'
import {initial,locales,restore} from './state.mjs'
import {publication} from './publication.mjs'

const $=selector=>document.querySelector(selector)
const {editions,standalone}=JSON.parse($('#data').textContent)
const key='epoch-press:'+location.pathname
const drawer=$('#drawer'), main=$('#main'), notice=$('#notice')
let state=initial(), page='reader', offline=standalone, writable=!standalone
let edition=editions[0], index=0, job, timer, draft, lastBody
const stories=()=>editions.map(e=>e.story).concat(state.local?[state.local]:[])
const storyTitle=()=>edition.story.title.replaceAll('\n',' ')

function message(text,failed=false){
  clearTimeout(timer)
  notice.replaceChildren()
  if(!text)return
  const span=document.createElement('span')
  span.textContent=text
  notice.append(span)
  if(failed){
    notice.insertAdjacentHTML('beforeend','<button data-action="dismiss" aria-label="Dismiss">'+icon('close')+'</button>')
  }else timer=setTimeout(()=>notice.replaceChildren(),4200)
}
function save(){
  if(!writable)return
  try{localStorage.setItem(key,JSON.stringify(state))}
  catch{writable=false;message('Storage unavailable. Export your edition to keep it.',true)}
}
function show(pageName,focus=true){
  cancel()
  if(page==='studio')draft=$('#editor')
  page=pageName
  $('header').outerHTML=header(page,offline)
  document.body.classList.toggle('large',state.large)
  document.title=(page==='reader'?storyTitle():page==='studio'?'Studio':'Library')+' · Epoch Press'
  if(page==='studio'&&draft)main.replaceChildren(draft.head,draft)
  else if(page==='studio'){
    main.innerHTML=studio(edition.story)
    $('#editor').head=$('.page-title')
    lastBody=null
  }else if(page==='library')main.innerHTML=library(stories(),index)
  else main.innerHTML=reader(edition.story,edition.proof,state.locale)
  if(focus){main.focus({preventScroll:true});scrollTo(0,0)}
}
function modal(title,content){
  drawer.innerHTML=`<div class="drawer-head"><h2 id="dialog-title">${esc(title)}</h2><button aria-label="Close" data-action="close" autofocus>${icon('close',21)}</button></div><div class="drawer-body">${content}</div>`
  drawer.showModal()
  drawer.scrollTop=0
}
function position(n){
  if(!$('#range'))return
  const {rule:r,unit}=edition.story
  const text=format(n,'rule',state.locale)+' '+unit
  $('#reading').value=text
  $('#range').value=n
  $('#range').style.setProperty('--fill',(n-r.min)*100/(r.max-r.min)+'%')
  $('#range').setAttribute('aria-valuetext',text)
}
function cancel(){
  if(!job)return
  clearTimeout(job.start)
  clearTimeout(job.limit)
  job.worker?.terminate()
  job=null
  main.removeAttribute('aria-busy')
  $('form fieldset') && $('#editor').querySelectorAll('fieldset,button').forEach(el=>el.disabled=false)
  position(edition.rule)
  message('')
}
let scriptURL
async function workerURL(){
  if(!scriptURL){
    const bytes=Uint8Array.from(atob($('#worker').textContent),c=>c.charCodeAt(0))
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    scriptURL=URL.createObjectURL(new Blob([await new Response(stream).arrayBuffer()],{type:'text/javascript'}))
  }
  return scriptURL
}
function run({story,rule,proof},done,delay=0){
  cancel()
  const task=job={}
  if(story===edition.story)position(rule)
  main.setAttribute('aria-busy','true')
  $('#editor')?.querySelectorAll('fieldset,button').forEach(el=>el.disabled=true)
  message('')
  notice.innerHTML='Running both rules in Tevm… <button data-action="cancel">Cancel</button>'
  function fail(reason){
    if(job!==task)return
    cancel()
    message('Replay failed. '+reason,true)
  }
  task.limit=setTimeout(()=>fail('Time limit reached. Try a smaller fixture.'),30000)
  task.start=setTimeout(async()=>{
    try{
      const url=await workerURL()
      if(job!==task)return
      const worker=task.worker=new Worker(url)
      worker.onerror=event=>fail(event.message||'This browser could not start the local worker.')
      worker.onmessage=({data})=>{
        if(job!==task)return
        if(data.error)return fail(data.error)
        cancel()
        done(archive(story,data.proof))
      }
      worker.postMessage({story,rule,proof})
    }catch(error){fail(error.message)}
  },delay)
}
function commit(next,at){
  edition=next
  index=state.index=at
  state.rules[index]=next.rule
  if(index===editions.length)state.local=next.story
  save()
}
function update(rule,verify=false){
  const {story,proof}=edition
  run({story,rule,proof:verify?proof:undefined},next=>{
    commit(next,index)
    const {values}=next.proof
    position(rule)
    $('#outcome').innerHTML=outcome(story,next.proof,state.locale)
    $('article').innerHTML=article(story,next.proof,state.locale)
    $('.print-only').textContent=`Simulated edition · ${story.fixture.label} · Original minimum ${values.oldRule} · Selected minimum ${rule} ${story.unit} · Score ≥ minimum · Transaction ${next.proof.after.transactionHash}`
    message((verify?'Receipts match. ':'')+format(values.eligible,'eligible',state.locale)+' eligible at '+rule+' '+story.unit+'.')
  },verify?0:180)
}
function open(at,focus=true){
  const story=stories()[at]
  const rule=state.rules[at]??editions[at]?.rule??story.rule.initial
  const display=next=>{commit(next,at);show('reader',focus)}
  if(editions[at]?.rule===rule)display(editions[at])
  else run({story,rule},display)
}
function local(next){
  commit(next,editions.length)
  show('reader')
  draft=null
  message('Local edition ready. Both rules executed in Tevm.')
}
function download(kind){
  const base=edition.story.id
  let name=base+'.epoch.json',content,type='application/json'
  if(kind==='html'){
    name=base+'.html'
    type='text/html'
    content=publication({style:$('#style').textContent,app:$('#app').textContent,worker:$('#worker').textContent,editions:[edition],standalone:true})
  }else if(kind==='source'){
    name=base+'.json'
    content=JSON.stringify(edition.story,null,2)+'\n'
  }else content=JSON.stringify(edition)+'\n'
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([content],{type}))
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  drawer.close()
}
function settings(){
  modal('Reading preferences',`<label>Number format<select id="locale">${Object.entries(locales).map(([id,name])=>`<option value="${id}" ${state.locale===id?'selected':''}>${name}</option>`).join('')}</select></label>
    <label class="check"><input type="checkbox" id="large" ${state.large?'checked':''}> Larger article type</label>
    <p>${standalone?'This standalone edition keeps changes for this session only. Export to save them.':'This browser remembers the last rule for each story, your preferences and one local edition.'}</p>
    <button class="outline" data-action="clear">Clear reading data</button>`)
}
function applyPrefs(){
  save()
  document.body.classList.toggle('large',state.large)
  if(page==='reader')main.innerHTML=reader(edition.story,edition.proof,state.locale)
}
function chooseFile(){
  const input=document.createElement('input')
  input.type='file'
  input.accept='.json,application/json'
  input.onchange=async()=>{
    const file=input.files[0]
    if(!file)return
    try{
      if(file.size>MAX_BYTES)throw Error('File too large. Limit: 192 KiB.')
      const data=parse(await file.text())
      run(data,local)
    }catch(e){message(e.message,true)}
  }
  input.click()
}
const actions={
  close:()=>drawer.close(),
  cancel,
  dismiss:()=>message(''),
  reset:()=>update(edition.story.rule.initial),
  original:()=>update(edition.story.rule.baseline),
  replay:()=>update(edition.rule,true),
  settings,
  clear:()=>{
    if(!confirm('Remove the local edition, draft, saved rules and reading preferences?'))return
    if(!standalone)try{localStorage.removeItem(key);writable=true}catch{message('Browser storage could not be cleared.',true)}
    state=initial()
    edition=editions[index=0]
    drawer.close()
    show('reader')
    draft=null
  },
  inputs:()=>modal('Model & inputs',evidence(edition.story,edition.proof,null,state.locale)),
  export:()=>modal('Export edition',`<p>${esc(storyTitle())} · ${edition.rule} ${esc(edition.story.unit)}</p>
    ${page==='studio'?'<p>Export uses the current reader edition. Run and save Studio edits to include them.</p>':''}
    ${[['html','book','Offline reader','Self-contained interactive HTML'],['archive','receipt','Evidence archive','Story, rule and receipts · JSON'],['source','file','Story source','Editable inputs and starting rule · JSON']].map(([id,ic,name,note])=>`<button class="choice" data-export="${id}">${icon(ic,24)}<span>${name}<small>${note}</small></span>${icon('download')}</button>`).join('')}
    <button class="choice" data-action="print">${icon('print',24)}<span>Print edition<small>Story with the current assumptions</small></span></button>`),
  print:()=>{drawer.close();if(page!=='reader')show('reader');window.print()},
  import:chooseFile,
  add:()=>{
    if(document.querySelectorAll('.section').length>=24)return message('Use up to 24 sections.',true)
    $('#sections').insertAdjacentHTML('beforeend',section())
    $('.section:last-child input').focus()
  },
  remove:button=>{
    const el=button.closest('.section')
    if(document.querySelectorAll('.section').length===1)return message('Keep at least one section.',true)
    if(confirm('Remove this section?'))el.remove()
  },
  discard:()=>{
    if(!confirm('Discard edits and start from the current reader edition?'))return
    draft=undefined
    page='reader'
    show('studio')
  }
}
document.addEventListener('click',event=>{
  const b=event.target.closest('button')
  if(!b)return
  const {go,open:at,action,proof,insert,export:kind}=b.dataset
  if(job&&action!=='cancel')cancel()
  if(go)return show(go)
  if(at!=null)return open(Number(at))
  if(action)return actions[action](b)
  if(kind)return download(kind)
  if(proof)return modal(queries[proof][0],evidence(edition.story,edition.proof,proof,state.locale))
  if(insert){
    const field=lastBody?.isConnected?lastBody:$('[name="body"]')
    field.setRangeText('{{'+insert+'}}',field.selectionStart,field.selectionEnd,'end')
    field.focus()
  }
})
document.addEventListener('focusin',e=>{if(e.target.name==='body')lastBody=e.target})
document.addEventListener('input',e=>{
  if(e.target.id==='range')update(e.target.valueAsNumber)
})
document.addEventListener('change',({target})=>{
  if(target.id==='filter')$('#table').innerHTML=table(edition.proof,target.value,state.locale)
  if(target.id==='locale'){state.locale=target.value;applyPrefs()}
  if(target.id==='large'){state.large=target.checked;applyPrefs()}
})
document.addEventListener('submit',event=>{
  event.preventDefault()
  $('#invalid').textContent=''
  try{
    const story=readEditor(event.target)
    run({story,rule:story.rule.initial},local)
  }catch(e){$('#invalid').textContent=e.message}
})
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&job)cancel()})
if(!standalone){
  try{state=restore(localStorage.getItem(key),editions)}
  catch{writable=false;message('Could not restore reading data. Use Reading preferences to clear it.',true)}
  if('serviceWorker' in navigator&&location.protocol!=='file:'){
    navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
      offline=true
      $('#offline').textContent='Offline ready'
    }).catch(()=>{$('#offline').textContent='Local edition'})
  }
}
show('reader',false)
if(state.index!==0||state.rules[0]!=null)open(state.index,false)
