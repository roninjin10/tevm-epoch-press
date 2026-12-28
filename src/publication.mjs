import {header,reader,footer,esc} from './ui.mjs'
export function publication({style,worker,app,editions,standalone=false}){
  const first=editions[0]
  const data=JSON.stringify({editions,standalone}).replaceAll('<','\\u003c')
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#faf8f1"><title>'+esc(first.story.title.replaceAll('\n',' '))+' · Epoch Press</title><style id="style">'+style+'</style></head><body><a class="skip" href="#main">Skip to story</a><div id="shell">'+header()+'<main class="wrap" id="main" tabindex="-1">'+reader(first.story,first.proof)+'</main>'+footer+'</div><dialog id="drawer" aria-labelledby="dialog-title"></dialog><div role="status" aria-live="polite" id="notice"></div><script id="data" type="application/json">'+data+'</script><script id="worker" type="application/octet-stream">'+worker+'</script><script id="app">'+app+'</script></body></html>\n'
}
