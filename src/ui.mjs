import {tokens,format,queries} from './language.mjs'
export const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icons={
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 library:'M3 4v16M7 4v16M11 6v14M15 4l5 16',
 edit:'M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7M18 3a2 2 0 0 1 3 3L11 16l-4 1 1-4Z',
 down:'M6 9l6 6 6-6', download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 arrow:'M4 12h16m-6-6 6 6-6 6',close:'M5 5l14 14M19 5 5 19',
 print:'M6 9V3h12v6M6 18H2V9h20v9h-4M6 14h12v7H6zM18 11h1',
 sliders:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4h4v4H7zM13 10h4v4h-4zM7 16h4v4H7z',
 reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
 flask:'M9 3h6M10 3v6l-6 10q-.6 2 1.6 2h12.8q2.2 0 1.6-2L14 9V3M7 14h10',
 receipt:'M5 3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2ZM9 9h6m-6 4h6m-6 4h3',
 database:'M3 6c0-5 18-5 18 0S3 11 3 6v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0',
 check:'M4 12l5 5L20 6',plus:'M5 12h14M12 5v14',up:'M4 12h16M12 4v16',
 file:'M5 2h9l5 5v15H5zM13 2v6h6M8 13h8M8 17h6',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 upload:'M12 15V3M7 8l5-5 5 5M4 16v4h16v-4',
 save:'M6 3h12v18l-6-4-6 4z',
 back:'M20 12H4m6-6-6 6 6 6',external:'M7 17 18 6M7 6h11v11'
}
export const icon=(name,size=18)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>'
export const brand='<svg class="logo" width="42" height="38" viewBox="0 0 46 38" aria-hidden="true" fill="currentColor">'+Array.from({length:17},(_,i)=>'<path d="M22.25 14 21.5 1h3L23.75 14Z" transform="rotate('+(i*10-80)+' 23 23)"/>').join('')+'<path d="M13 23a10 10 0 0 1 20 0zM0 24h46v2H0zm4 4h38v2H4zm5 4h28v2H9zm7 4h14v2H16z"/></svg>Epoch Press'
export function header(page='reader',offline=false){
  return '<header><div class="wrap head"><button class="brand" data-go="reader">'+brand+'</button><nav aria-label="Main">'+
  [['reader','Reader','book'],['library','Library','library'],['studio','Studio','edit']].map(([id,title,i])=>'<button data-go="'+id+'" '+(id===page?'aria-current="page"':'')+'>'+icon(i)+title+'</button>').join('')+
  '</nav><div class="tools"><span class="offline" id="offline">'+(offline?'Offline ready':'Local edition')+'</span><button class="dark" data-action="export" aria-haspopup="dialog">'+icon('download',17)+'Export</button></div></div></header>'
}
export const footer='<footer class="wrap"><strong>Epoch Press</strong><span>Simulated data · Local Tevm execution</span><button data-action="settings">Reading preferences</button></footer>'
export const titleMarkup=s=>esc(s.title).replace(/\n(.+)$/,'<br><em>$1</em>')
export const plate=s=>'<div class="plate '+s.art+'" role="img" aria-label="'+({assembly:'A classical assembly hall among cypress trees beneath a vermilion sun',beacon:'A lighthouse over the settlement at North Jetty',mill:'An old windmill at West Fen'})[s.art]+'"></div>'
const eyebrow=s=>'<div class="eyebrow"><span>'+esc(s.category)+'</span><i></i> Case study '+({assembly:'01',harbor:'02',mill:'03'})[s.id]+'</div>'
export function hero(s,saved=false){
  const meta=eyebrow(s).replace('Case study undefined','Local edition')
  return '<div class="hero"><div class="intro">'+meta+'<h1>'+titleMarkup(s)+'</h1><p>'+esc(s.deck)+'</p><div class="byline"><b>By '+esc(s.author)+'</b><i></i>'+icon('clock',16)+' '+Math.max(2,Math.ceil(s.sections.map(x=>x.body).join(' ').split(/\s+/).length/180)+s.sections.filter(x=>x.figure!=='none').length)+' min read<i></i>'+icon('flask',16)+' Simulated</div></div>'+plate(s)+'</div>'
}
export function fig(s,p,locale,kind,n){
  const v=p.values,f=k=>format(v[k],k,locale)
  const keys=['retained','gained','lost','neither'].filter(k=>v[k]>0)
  const names={retained:'Still eligible',gained:'Newly eligible',lost:'No longer eligible',neither:'Ineligible under both'}
  const dots=keys.map(k=>'<span class="'+k+'"><i></i>'+names[k]+' <b>'+f(k)+'</b></span>').join('')
  const title=kind==='dots'?'Eligibility by member':'Original and current rules'
  const label=kind==='dots'?title.replace('member',s.noun.replace(/s$/,'')):title
  const chart=kind==='dots'?'<div class="legend">'+dots+'</div><div class="dots" aria-hidden="true">'+keys.map(k=>('<i class="'+k+'"></i>').repeat(v[k])).join('')+'</div>':
    ['baseline','eligible'].map((k,i)=>'<div class="bar"><span>'+(i?'Current':'Original')+'</span><div><i style="width:'+(100*v[k]/v.population)+'%"></i></div><b>'+f(k)+'</b></div>').join('')
  return '<figure><figcaption><span>Fig. '+String(n).padStart(2,'0')+'</span>'+esc(label)+'<button data-proof="'+(kind==='dots'?'gained':'eligible')+'" aria-label="Evidence for figure '+n+'">'+icon('receipt',18)+'</button></figcaption>'+(v.population?chart:'<p>No rows in this fixture.</p>')+
    '<small>'+(kind==='dots'?'Each dot represents a single entry on the roll.':'Eligible entries out of '+f('population')+'.')+'</small></figure>'
}
export function article(s,p,locale){
  let n=0
  return s.sections.map((section,i)=>{
    const paragraphs=section.body.split(/\n\s*\n/).map(t=>'<p>'+tokens(t).map(({key,text})=>key?
      '<button data-proof="'+key+'" class="claim" title="Inspect evidence: '+queries[key][0]+'" aria-label="'+format(p.values[key],key,locale)+', evidence for '+queries[key][0]+'">'+format(p.values[key],key,locale)+'</button>':esc(text)).join('')+'</p>').join('')
    return '<section><h2>'+esc(section.heading)+'</h2>'+paragraphs+(section.figure==='none'?'':fig(s,p,locale,section.figure,++n))+'</section>'
  }).join('')+
    '<section class="notes"><h2>About this simulation</h2><p>'+esc(s.fixture.label)+' is a synthetic fixture. Each row is evaluated once, with no transfers or interactions. A score equal to the minimum qualifies. Only the threshold changes.</p><button data-action="inputs">'+icon('database')+'Inspect fixture and assumptions</button></section>'
}
export function outcome(s,p,l){
  const v=p.values,f=k=>format(v[k],k,l)
  return '<div class="metrics"><button data-proof="eligible"><span>Eligible '+esc(s.noun)+'</span><strong>'+f('eligible')+' <small>/ '+f('population')+'</small></strong></button><button data-proof="change"><span>Net change</span><strong class="'+(v.change?'accent':'')+'">'+f('change')+'</strong></button></div><button class="evidence" data-proof="eligible">'+icon('receipt')+'View evidence'+icon('arrow')+'</button>'
}
export function reader(s,p,l='en-US'){
  const r=s.rule,v=p.values,ratio=x=>(x-r.min)*100/(r.max-r.min)
  return hero(s)+'<div class="spread"><aside><div class="panel"><div class="panel-head">'+icon('sliders',22)+'<h2>Change the rule</h2><button data-action="reset">'+icon('reset',15)+'Reset</button></div>'+
    '<div class="rule"><label for="range">'+esc(s.label)+'</label><output for="range" id="reading">'+format(v.rule,'rule',l)+' '+esc(s.unit)+'</output></div>'+
    '<input id="range" type="range" style="--fill:'+ratio(v.rule)+'%" min="'+r.min+'" max="'+r.max+'" step="'+r.step+'" value="'+v.rule+'" aria-valuetext="'+v.rule+' '+esc(s.unit)+'">'+
    '<div class="scale"><span>'+format(r.min,'rule',l)+'</span><button data-action="original">Original · '+format(r.baseline,'rule',l)+'</button><span>'+format(r.max,'rule',l)+'</span></div>'+
    '<div class="run" hidden></div><div id="outcome">'+outcome(s,p,l)+'</div></div>'+
    '<div class="under"><button data-action="inputs">'+icon('database',16)+'Model & inputs</button><button data-action="replay">'+icon('reset',16)+'Replay in Tevm</button></div></aside>'+
    '<article>'+article(s,p,l)+'</article></div><div class="print-only">Simulated edition · '+esc(s.fixture.label)+' · Original minimum '+v.oldRule+' · Selected minimum '+v.rule+' '+esc(s.unit)+' · Rule: score ≥ minimum · Transaction '+p.after.transactionHash+'</div>'
}
