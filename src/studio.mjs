import {queries,validate} from './language.mjs'
import {icon,esc,titleMarkup,plate} from './ui.mjs'

export function library(stories,current){
  return `<div class="page-title"><div><div class="eyebrow">The collection</div><h1>Library</h1></div>
    <button data-action="import" class="dark">${icon('upload')}Import story</button></div>
    <div class="shelf">${stories.map((s,i)=>`<button data-open="${i}">${plate(s)}<span class="eyebrow">${esc(s.category)}</span>
    <strong>${titleMarkup(s)}</strong><span>${esc(s.deck)}</span>
    <b>${i===current?'Continue reading':'Open story'} ${icon('arrow')}</b></button>`).join('')}</div>
    <p class="hint">Import a story or archive to replay it locally. A successful import replaces your local edition. Export a copy first to keep it.</p>`
}
const field=(label,name,value,lines=0,type='text')=>`<label>${label}${lines?
  `<textarea name="${name}" rows="${lines}">${esc(value)}</textarea>`:
  `<input name="${name}" type="${type}" value="${esc(value)}">`}</label>`
const select=(label,name,options,value)=>`<label>${label}<select name="${name}">${Object.entries(options).map(([k,v])=>`<option value="${k}" ${value===k?'selected':''}>${v}</option>`).join('')}</select></label>`
export function section({heading='',body='',figure='none'}={}){
  return `<fieldset class="section"><legend>Section</legend>${field('Heading','heading',heading)}
    ${field('Body','body',body,6)}<div class="form-actions">
    ${select('Figure','figure',{dots:'Eligibility dots',bars:'Compare totals',none:'No figure'},figure)}
    <button type="button" data-action="remove">Remove section</button></div></fieldset>`
}
export function studio(s){
  return `<div class="page-title"><div><div class="eyebrow">Authoring</div><h1>Studio</h1></div>
    <button data-action="discard">${icon('reset')}Start over</button></div>
    <form id="editor" novalidate><div class="fields">
    <fieldset><legend>Front page</legend>${field('Headline · line break for italics','title',s.title,2)}
    ${field('Introduction','deck',s.deck,3)}
    <div class="group">${field('Byline','author',s.author)}${field('Category','category',s.category)}</div>
    ${select('Illustration','art',{assembly:'Cedar Assembly',beacon:'North Jetty',mill:'West Fen'},s.art)}</fieldset>
    <div id="sections">${s.sections.map(section).join('')}</div>
    <button type="button" data-action="add">${icon('plus')}Add section</button></div>
    <div><fieldset><legend>The model</legend>${field('Fixture name','fixture',s.fixture.label)}
    ${field('Scores · up to 512 integers, comma separated','scores',s.fixture.scores.join(', '),4)}
    ${field('Rule label','label',s.label)}
    <div class="group">${field('Unit','unit',s.unit)}${field('Population noun','noun',s.noun)}
    ${Object.entries({min:'Minimum',max:'Maximum',step:'Step',baseline:'Original',initial:'Starting value'}).map(([k,l])=>field(l,k,s.rule[k],0,'number')).join('')}</div>
    </fieldset><div class="publish"><h2>Bind a number</h2>
    <p>Write plain text. Use a query for each number. Select a body, then insert a query at the cursor.</p>
    <div class="queries">${Object.entries(queries).map(([key,[label]])=>`<button type="button" data-insert="${key}" title="${label}">{{${key}}}</button>`).join('')}</div>
    <p>Run both rules in Tevm. Success replaces your local edition. Export it first to keep a copy.</p>
    <div role="alert" id="invalid"></div><button class="dark" type="submit">${icon('flask')}Run & save edition</button></div></div></form>`
}

export function readEditor(form){
  const data=new FormData(form)
  const fields=Object.fromEntries(['art','title','deck','author','noun','unit','label','category'].map(k=>[k,data.get(k)]))
  const rule=Object.fromEntries(['min','max','step','baseline','initial'].map(k=>[k,Number(data.get(k))]))
  const raw=data.get('scores').trim()
  const scores=raw?raw.split(',').map(n=>/^\d+$/.test(n.trim())?Number(n):NaN):[]
  const sections=[...form.querySelectorAll('.section')].map(el=>Object.fromEntries(
    ['heading','body','figure'].map(k=>[k,el.querySelector('[name="'+k+'"]').value])))
  return validate({version:2,id:'local',...fields,rule,fixture:{label:data.get('fixture'),scores},sections})
}
