import {execute} from './engine.mjs'
import {summarize,validate,checkRule,compare} from './language.mjs'
export async function replay(story,rule,expected){
  validate(story);checkRule(story,rule)
  const before=await execute(story.fixture.scores,story.rule.baseline)
  const after=await execute(story.fixture.scores,rule)
  const proof={values:summarize(before,after),before:before.receipt,after:after.receipt,
    rows:after.events.map((e,i)=>[e.score,before.counts[i],after.counts[i]])}
  if(expected!==undefined)compare(expected,proof)
  return proof
}
