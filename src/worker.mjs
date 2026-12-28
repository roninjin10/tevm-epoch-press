import {replay} from './replay.mjs'
self.onmessage=async ({data:{story,rule,proof}})=>{
  try{self.postMessage({proof:await replay(story,rule,proof)})}
  catch(e){self.postMessage({error:e.message.slice(0,260)})}
}
