// Separate worker for eSpeak NG, an independent open-source speech engine.
// Only the text selected for narration is passed to it; processing stays on-device.
import ESpeakNG from './espeak-ng.js'
self.onmessage=async ({data})=>{
  try{
    const {text,lang}=data
    if(typeof text!=='string'||!text.trim()||text.length>5000||!['en','ml'].includes(lang)) throw Error('Invalid narration request.')
    const messages=[]
    let exit=0
    const module=await ESpeakNG({
      arguments:['-b','1','-v',lang==='ml'?'ml':'en-in','-s','145','-w','/narration.wav',text.normalize('NFC')],
      printErr:message=>messages.push(message),
      quit:status=>{exit=status}
    })
    if(exit!==0) throw Error(messages.join(' ')||'Narration generation failed.')
    const dataBytes=module.FS.readFile('/narration.wav')
    if(dataBytes.length<44||String.fromCharCode(...dataBytes.subarray(0,4))!=='RIFF') throw Error('The speech engine produced invalid audio.')
    const wav=dataBytes.buffer.slice(dataBytes.byteOffset,dataBytes.byteOffset+dataBytes.byteLength)
    self.postMessage({wav},[wav])
  }catch(error){
    self.postMessage({error:error.message||'Built-in narration failed.'})
  }
}
