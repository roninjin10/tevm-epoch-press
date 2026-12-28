import {checkRule, validate, MAX_BYTES} from './language.mjs'

export const locales={'en-US':'English (US)','fr-FR':'Français','de-DE':'Deutsch','hi-IN':'हिन्दी','ar-EG':'العربية'}
export const initial=()=>({version:2, locale:'en-US', large:false, index:0, rules:[], local:null})

export function restore(text,editions){
  const state=initial()
  if(!text)return state
  if(new TextEncoder().encode(text).length>MAX_BYTES)throw Error('Reading data is too large.')
  const data=JSON.parse(text)
  if(data?.version===1){
    // The trial reader held a single threshold on the lead story.
    checkRule(editions[0].story,data.threshold)
    state.rules[0]=data.threshold
    return state
  }
  if(data?.version!==2 || !Object.hasOwn(locales,data.locale) || typeof data.large!=='boolean' ||
    !Array.isArray(data.rules) || !Number.isInteger(data.index))throw Error('Unknown reading data.')
  state.large=data.large
  state.locale=data.locale
  if(data.local)state.local=validate(data.local)
  const stories=editions.map(e=>e.story)
  if(state.local)stories.push(state.local)
  if(!stories[data.index])throw Error('Saved story is no longer available.')
  state.index=data.index
  stories.forEach((s,i)=>{
    if(data.rules[i]!=null){
      checkRule(s,data.rules[i])
      state.rules[i]=data.rules[i]
    }
  })
  return state
}
