import {format,queries} from './language.mjs'
import {esc,icon} from './ui.mjs'

const filters={
  all:()=>true, eligible:(a,b)=>b, baseline:a=>a, gained:(a,b)=>!a&&b, lost:(a,b)=>a&&!b,
  retained:(a,b)=>a&&b, neither:(a,b)=>!a&&!b, excluded:(a,b)=>!b
}
export function table(proof,key,locale){
  const rows=proof.rows.map(([score,a,b],i)=>filters[key](a,b)?
    `<tr><th scope="row">${format(i,'rule',locale)}</th><td>${format(score,'rule',locale)}</td><td>${a?'Yes':'No'}</td><td>${b?'Yes':'No'}</td></tr>`:'').filter(Boolean)
  return `<div class="scroll" tabindex="0" role="region" aria-label="Decision events"><table>
   <caption>${rows.length} of ${proof.rows.length} rows · indexed from zero</caption>
   <thead><tr>${['Row','Score','Original','Current'].map(t=>`<th scope="col">${t}</th>`).join('')}</tr></thead>
   <tbody>${rows.join('')||'<tr><td colspan="4">No matching rows</td></tr>'}</tbody></table></div>`
}
export function evidence(story,p,key,l){
  const f=k=>format(p.values[k],k,l)
  const {unit,fixture}=story
  const filter=Object.hasOwn(filters,key)?key:'all'
  const receipts=['after','before'].map((id,i)=>`<details><summary>${i?'Original':'Current'} receipt · ${f(i?'oldRule':'rule')} ${esc(unit)}</summary>
   <dl>${Object.entries(p[id]).map(([k,v])=>`<dt>${k}</dt><dd><code>${v}</code></dd>`).join('')}</dl></details>`).join('')
  return `<div class="source">${icon('flask')}Simulated · ${esc(fixture.label)}</div>
  ${key?`<div class="result"><span>{{${key}}}</span><strong>${f(key)}</strong><p>${queries[key][2]}</p></div>`:''}
  <h3>How the rule works</h3>
  <p>The model supplies ${f('population')} scores in ${esc(unit)}. Each run uses an empty Tevm client and the same fixture. Roll.evaluate admits each score at or above the threshold.</p>
  <p>The original minimum of ${f('oldRule')} admits ${f('baseline')}. The current minimum of ${f('rule')} admits ${f('eligible')}. The net change is ${f('change')}.</p>
  <h3>Tevm receipts</h3>${receipts}
  <h3>Decision events</h3>
  <label>Show rows<select id="filter">${Object.keys(filters).map(k=>`<option value="${k}" ${k===filter?'selected':''}>${k==='all'?'All rows':queries[k][0]}</option>`).join('')}</select></label>
  <div id="table">${table(p,filter,l)}</div>`
}
