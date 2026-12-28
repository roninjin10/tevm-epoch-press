import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execute} from '../src/engine.mjs'

test('lowering the entry rule admits the boundary cohort and leaves earlier members eligible', async () => {
  const fixture = [1, 2, 3, 3, 4, 5, 6, 8]
  const before = await execute(fixture, 5)
  const after = await execute(fixture, 3)
  assert.deepEqual(before.counts, [0,0,0,0,0,1,1,1])
  assert.deepEqual(after.counts, [0,0,1,1,1,1,1,1])
  assert.equal(after.total, 6)
  assert.equal(after.receipt.status, 'success')
  assert.equal(after.events.length, 8)
  assert.equal(after.emptyBefore, 0)
})

test('Roll rejects a zero threshold in the EVM', async()=>{
  await assert.rejects(execute([1],0),/revert|Rule outside range/i)
})
