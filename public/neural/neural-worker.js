// Independent open-source Piper neural voice, executed client-side.
importScripts('./ort.wasm.min.js','./piper_phonemize.js')
ort.env.wasm.numThreads=1
ort.env.wasm.wasmPaths=new URL('./',self.location.href).href
const MODEL='https://huggingface.co/rhasspy/piper-voices/resolve/6f75de497640247e030d7607ac2a5fe335b6f8e9/ml/ml_IN/meera/medium/ml_IN-meera-medium.onnx'
const EXPECTED_SHA='2e2687c43d0259d6586787c60707de4fd2e4bacb0006c6e1cc0eca35b69a7e9f'
async function checked(bytes){
  if(bytes.byteLength!==63221984)throw Error('The Malayalam voice file is incomplete.')
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('')
  if(hash!==EXPECTED_SHA)throw Error('The voice model failed its integrity check.')
  return bytes
}
let session,config
function status(message){self.postMessage({status:message})}
async function modelBytes(){
  // Optional model file for users who need a fully local voice after prefetching it.
  try{const local=await fetch('./meera.onnx',{method:'HEAD'});if(local.ok&&Number(local.headers.get('content-length'))>50000000){status('Loading local Malayalam neural voice…');const response=await fetch('./meera.onnx');if(response.ok)return await checked(await response.arrayBuffer())}}catch{}
  let cache
  try{cache=await caches.open('assistive-neural-meera-v1'); const hit=await cache.match(MODEL); if(hit){status('Loading cached Malayalam neural voice…');return await checked(await hit.arrayBuffer())}}catch{}
  status('Downloading Malayalam neural voice (first use only)…')
  const response=await fetch(MODEL)
  if(!response.ok) throw Error('Could not download the Malayalam voice.')
  const size=Number(response.headers.get('content-length'))||63100000
  const reader=response.body.getReader();const chunks=[];let count=0,last=-1
  for(;;){const {done,value}=await reader.read();if(done)break;chunks.push(value);count+=value.length;const percent=Math.min(99,Math.floor(100*count/size));if(percent>=last+5){last=percent;status('Downloading Malayalam voice… '+percent+'%')}}
  const bytes=new Uint8Array(count);let offset=0
  for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}
  await checked(bytes.buffer)
  try{if(cache)await cache.put(MODEL,new Response(bytes,{headers:{'Content-Type':'application/octet-stream'}}))}catch{}
  return bytes.buffer
}
async function initialize(){
  if(session)return
  const response=await fetch('./meera.json')
  if(!response.ok)throw Error('The voice configuration could not load.')
  config=await response.json()
  const model=await modelBytes()
  status('Preparing neural Malayalam voice…')
  session=await ort.InferenceSession.create(model,{executionProviders:['wasm']})
}
function splitText(text){
  return text.replace(/[“”"‘’]/g,'').normalize('NFC').split(/(?<=[.!?])\s+|\n+/u).map(s=>s.trim()).filter(Boolean).flatMap(s=>s.length<=240?[s]:s.match(/.{1,220}(?:\s|$)/gu)||[s])
}
async function phonemize(text){
  const records=[];const errors=[]
  const module=await createPiperPhonemize({
    print:data=>{try{const j=JSON.parse(data);if(j.phoneme_ids?.length)records.push(j.phoneme_ids)}catch{}},
    printErr:msg=>errors.push(msg),
    locateFile:name=>new URL(name,self.location.href).href
  })
  const lines=splitText(text)
  module.callMain(['-l','ml','--input',JSON.stringify(lines.map(text=>({text}))), '--espeak_data','/espeak-ng-data'])
  if(!records.length)throw Error('Malayalam text could not be converted into speech sounds.')
  return records
}
function encodeWav(chunks,rate){
  const gap=Math.round(rate*.22)
  const length=chunks.reduce((n,c)=>n+c.length+gap,0)
  const buffer=new ArrayBuffer(44+length*2),v=new DataView(buffer)
  function tag(at,s){for(let i=0;i<s.length;i++)v.setUint8(at+i,s.charCodeAt(i))}
  tag(0,'RIFF');v.setUint32(4,36+length*2,true);tag(8,'WAVE');tag(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,'data');v.setUint32(40,length*2,true)
  let max=0;for(const c of chunks)for(const x of c)max=Math.max(max,Math.abs(x))
  if(max<.001)throw Error('The neural voice returned silent audio.')
  const gain=.9/Math.max(max,.5);let at=44
  for(const c of chunks){for(const x of c){v.setInt16(at,Math.round(Math.max(-1,Math.min(1,x*gain))*32767),true);at+=2}at+=gap*2}
  return buffer
}
self.onmessage=async ({data})=>{
  try{
    if(typeof data.text!=='string'||!data.text.trim()||data.text.length>6000)throw Error('Invalid story for narration.')
    await initialize()
    status('Preparing Malayalam speech sounds…')
    const phonemes=await phonemize(data.text)
    const pcm=[]
    for(let i=0;i<phonemes.length;i++){
      status('Creating natural Malayalam narration… '+(i+1)+'/'+phonemes.length)
      const ids=BigInt64Array.from(phonemes[i].map(BigInt))
      const feeds={
        input:new ort.Tensor('int64',ids,[1,ids.length]),
        input_lengths:new ort.Tensor('int64',BigInt64Array.of(BigInt(ids.length)),[1]),
        scales:new ort.Tensor('float32',Float32Array.of(config.inference.noise_scale,1.06,config.inference.noise_w),[3])
      }
      if(session.inputNames.includes('sid'))feeds.sid=new ort.Tensor('int64',BigInt64Array.of(0n),[1])
      const out=await session.run(feeds)
      pcm.push(Float32Array.from(out[session.outputNames[0]].data))
    }
    const wav=encodeWav(pcm,config.audio.sample_rate)
    self.postMessage({wav,neural:true},[wav])
  }catch(error){self.postMessage({error:error.message||String(error)})}
}
