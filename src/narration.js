import {useState,useRef,useEffect} from 'react'
const locale=lang=>lang==='ml'?'ml-IN':'en-IN'
export function useNarration(lang){
 const [phase,setPhase]=useState('idle'),[message,setMessage]=useState(''),[progress,setProgress]=useState(0)
 const current=useRef(null),context=useRef(null),cache=useRef(null),neuralWorker=useRef(null)
 const t=(en,ml)=>lang==='ml'?ml:en
 function release(job,terminate=true){
  if(!job)return
  clearTimeout(job.timer)
  clearInterval(job.tick)
  if(job.worker&&terminate){job.worker.terminate();if(neuralWorker.current===job.worker)neuralWorker.current=null}
  if(job.source){job.source.onended=null;try{job.source.stop()}catch{};try{job.source.disconnect()}catch{}}
 }
 function stop(quiet=false){
  const job=current.current;current.current=null
  release(job)
  if(job?.line){job.line.onend=job.line.onerror=job.line.onstart=null}
  window.speechSynthesis?.cancel()
  setPhase('idle');setProgress(0);setMessage(quiet?'':t('Narration stopped.','വായന നിർത്തി.'))
 }
 useEffect(()=>()=>{const job=current.current;current.current=null;release(job);neuralWorker.current?.terminate();window.speechSynthesis?.cancel();context.current?.close().catch(()=>{})},[])
 function finish(job,error=''){
  if(current.current!==job)return
  current.current=null;release(job,!!error);setPhase('idle');setProgress(error?0:100);setMessage(error||t('Narration complete.','വായന പൂർത്തിയായി.'))
 }
 async function bundled(job,neural){
  if(current.current!==job)return
  setPhase('preparing')
  setMessage(neural?t('Preparing Malayalam neural voice…','മലയാളം ശബ്ദം തയ്യാറാക്കുന്നു…'):t('Preparing built-in voice…','ശബ്ദം തയ്യാറാക്കുന്നു…'))
  try{
   if(!context.current)throw Error('Audio playback is unavailable in this browser.')
   await job.unlocked
   if(current.current!==job)return
   const key=job.text+'|'+job.lang+'|'+neural
   let buffer=cache.current?.key===key?cache.current.buffer:null
   if(!buffer){
    let worker=neural?neuralWorker.current:null
    if(!worker){worker=new Worker(neural?'/neural/neural-worker.js':'/speech/speech-worker.js',{type:neural?'classic':'module'});if(neural)neuralWorker.current=worker}
    job.worker=worker
    const wav=await new Promise((resolve,reject)=>{
     job.timer=setTimeout(()=>reject(Error('Narration preparation timed out.')),neural?360000:90000)
     worker.onmessage=e=>{
      if(current.current!==job)return
      if(e.data.status){setMessage(lang==='ml'?translateStatus(e.data.status):e.data.status);return}
      if(e.data.error)reject(Error(e.data.error))
      else if(e.data.wav)resolve(e.data.wav)
     }
     worker.onerror=()=>reject(Error('Could not load narration.'))
     worker.postMessage({text:job.text,lang:job.lang})
    })
    clearTimeout(job.timer)
    if(!neural)worker.terminate()
    job.worker=null
    if(current.current!==job)return
    buffer=await context.current.decodeAudioData(wav)
    cache.current={key,buffer}
   }
   if(current.current!==job)return
   await context.current.resume()
   if(current.current!==job)return
   const source=context.current.createBufferSource();source.buffer=buffer;source.playbackRate.value=job.rate;source.connect(context.current.destination)
   job.source=source;source.onended=()=>finish(job);source.start()
   const start=context.current.currentTime
   job.tick=setInterval(()=>setProgress(Math.min(99,100*(context.current.currentTime-start)*job.rate/buffer.duration)),250)
   setPhase('playing');setMessage(neural?t('Reading with Malayalam neural voice.','മലയാളം ന്യൂറൽ ശബ്ദത്തിൽ വായിക്കുന്നു.'):t('Reading aloud.','വായിക്കുന്നു…'))
  }catch(e){
   finish(job,t('Could not start narration. '+(neural?'Retry or choose Basic voice.':'Please try again.'),'ശബ്ദം ലഭിച്ചില്ല. '+(neural?'വീണ്ടും ശ്രമിക്കുക അല്ലെങ്കിൽ അടിസ്ഥാന ശബ്ദം തിരഞ്ഞെടുക്കുക.':'വീണ്ടും ശ്രമിക്കുക.')))
  }
 }
 function translateStatus(s){
  if(s.includes('Downloading'))return 'മലയാളം ശബ്ദം ഡൗൺലോഡ് ചെയ്യുന്നു… '+(s.match(/\d+%/)?.[0]||'')
  if(s.includes('Creating'))return 'വായന തയ്യാറാക്കുന്നു… '+(s.match(/\d+\/\d+/)?.[0]||'')
  return 'മലയാളം ശബ്ദം തയ്യാറാക്കുന്നു…'
 }
 function play({text,language,rate=0.9,basic=false}){
  stop(true)
  if(!text)return
  const job={text,lang:language,rate};current.current=job;setPhase('preparing');setProgress(0)
  try{const C=window.AudioContext||window.webkitAudioContext;if(C){context.current ||= new C();job.unlocked=context.current.resume();job.unlocked.catch(()=>{})}}catch{}
  if(language==='ml')return void bundled(job,!basic)
  const speech=window.speechSynthesis,voices=speech?.getVoices()||[]
  const voice=voices.find(v=>v.lang.toLowerCase()==='en-in')||voices.find(v=>v.lang.toLowerCase().startsWith('en'))
  if(basic||!voice||!window.SpeechSynthesisUtterance)return void bundled(job,false)
  // Native Chrome speech can stop on a very long utterance, so queue sentences individually.
  const chunks=text.match(/[^.!?]+[.!?]*/g)?.flatMap(s=>s.length>220?s.match(/.{1,200}(?:\s|$)/g)||[s]:[s])||[text]
  let index=0
  const fallback=()=>{if(current.current!==job)return;clearTimeout(job.timer);if(job.line)job.line.onend=job.line.onerror=job.line.onstart=null;speech.cancel();bundled(job,false)}
  const next=()=>{
   if(current.current!==job)return
   if(index>=chunks.length)return finish(job)
   try{
    const line=new SpeechSynthesisUtterance(chunks[index].trim())
    line.lang=voice.lang;line.voice=voice;line.rate=rate;job.line=line
    line.onstart=()=>{if(current.current===job){clearTimeout(job.timer);setPhase('playing');setMessage(t('Reading aloud.','വായിക്കുന്നു…'))}}
    line.onend=()=>{if(current.current===job){index++;setProgress(index/chunks.length*100);next()}}
    line.onerror=fallback;job.timer=setTimeout(fallback,5500);speech.speak(line)
   }catch{fallback()}
  }
  next()
 }
 function pause(){
  if(!current.current||phase!=='playing')return
  if(current.current.source)context.current?.suspend().catch(()=>{})
  else window.speechSynthesis?.pause()
  setPhase('paused');setMessage(t('Paused.','താൽക്കാലികമായി നിർത്തി.'))
 }
 function resume(){
  if(!current.current||phase!=='paused')return
  if(current.current.source)context.current?.resume().catch(()=>{})
  else window.speechSynthesis?.resume()
  setPhase('playing');setMessage(t('Reading aloud.','വായിക്കുന്നു…'))
 }
 return {phase,message,progress,play,stop,pause,resume}
}
