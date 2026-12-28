import {createMemoryClient} from '@tevm/memory-client'
import {decodeEventLog,encodeFunctionData} from 'viem'
import {abi,code} from './roll.mjs'

const to='0x000000000000000000000000000000000000abc1'
const from='0x000000000000000000000000000000000000fed1'
const callData=(functionName,args=[])=>encodeFunctionData({abi,functionName,args})
const check=(ok,msg)=>{if(!ok)throw Error(msg)}

export async function execute(scores, cutoff) {
  const client=createMemoryClient({miningConfig:{type:'auto'}})
  await client.tevmSetAccount({address:to,deployedBytecode:code})
  await client.tevmSetAccount({address:from,balance:10n**20n})
  const read=async name=>BigInt(await client.request({method:'eth_call',params:[{to,data:callData(name)},'latest']}))
  const emptyBefore=await read('total')
  const data=callData('evaluate',[scores,cutoff])
  const {txHash}=await client.tevmCall({to,from,data,addToBlockchain:true,gas:8_000_000n})
  check(txHash,'No transaction was mined')
  const tx=await client.getTransactionReceipt({hash:txHash})
  check(tx.status==='success','Rule transaction reverted')
  const total=await read('total')
  const rule=await read('minimum')
  check(emptyBefore===0n && rule===BigInt(cutoff),'Unexpected Roll storage')
  const events=tx.logs.map((log,i)=>{
    const {eventName,args}=decodeEventLog({abi,...log})
    check(eventName==='Decision' && log.address.toLowerCase()===to && args.row===BigInt(i) && args.score===BigInt(scores[i]),'Mismatched Decision event')
    return {row:i,score:Number(args.score),admitted:args.admitted}
  })
  const counts=events.map(e=>Number(e.admitted))
  check(events.length===scores.length && counts.reduce((a,b)=>a+BigInt(b),0n)===total,'Log count differs from storage')
  // All row indices, uint16 inputs and totals are bounded before conversion.
  const receipt={status:tx.status,transactionHash:txHash,blockNumber:String(tx.blockNumber),gasUsed:String(tx.gasUsed),from,to}
  return {receipt,events,counts,total:Number(total),minimum:Number(rule),emptyBefore:Number(emptyBefore)}
}
