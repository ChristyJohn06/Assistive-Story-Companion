import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import {sample} from './sample.js'

const speech=window.speechSynthesis
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
const locale=lang=>lang==='ml'?'ml-IN':'en-IN'
speech?.getVoices()
let current

function App(){
  const [theme,setTheme]=useState('')
  const [lang,setLang]=useState('en')
  const [result,setResult]=useState(null)
  const [size,resize]=useState(22)
  const [message,notify]=useState('')
  const [busy,setBusy]=useState(false)
  const [reading,read]=useState(false)
  const [mic,listen]=useState(null)

  function stop(){
    current=null
    speech?.cancel()
    read(false)
  }
  function play(){
    if(!speech) return notify('Speech playback is unavailable in this browser.')
    stop()
    const voices=speech.getVoices()
    const voice=voices.find(v=>v.lang===locale(result.lang))||voices.find(v=>v.lang.startsWith(result.lang))
    if(!voice && voices.length) return notify('Please install a '+(result.lang==='ml'?'Malayalam':'English')+' speech voice on this device.')
    const line=new SpeechSynthesisUtterance(result.story)
    current=line
    line.lang=locale(result.lang)
    if(voice) line.voice=voice
    line.rate=0.9
    line.onend=()=>{if(current===line) read(false)}
    line.onerror=()=>{if(current===line){read(false); notify('Playback failed. Check your device voices.')}}
    notify('')
    read(true)
    speech.speak(line)
  }
  function dictate(){
    if(mic) return mic.stop()
    stop()
    const input=new Recognition()
    input.lang=locale(lang)
    input.onresult=e=>setTheme(e.results[0][0].transcript.slice(0,100))
    input.onerror=()=>notify('Could not hear your theme. Check microphone permission or type instead.')
    input.onend=()=>listen(null)
    notify('')
    listen(input)
    input.start()
  }
  async function generate(e){
    e.preventDefault()
    if(!theme.trim()) return notify('Enter a theme first.')
    stop()
    setBusy(true)
    notify('')
    try{
      let story
      if(AI_ENABLED){
        const response=await fetch('/story',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({theme,lang})})
        story=await response.text()
        if(!response.ok) throw Error(story)
      }else story=sample(theme.trim(),lang)
      setResult({theme,lang,story})
      notify('Story ready.')
    }catch(error){notify(error.message)}
    finally{setBusy(false)}
  }
  return <>
    <header><span aria-hidden="true">✦</span> Assistive Story Companion</header>
    <main>
      <form onSubmit={generate}>
        <small>{AI_ENABLED?'OpenAI mode':'Sample mode'}</small>
        <h1>Create a story</h1>
        <label htmlFor="theme">Story theme</label>
        <input id="theme" placeholder="Try a little blue bird" maxLength="100" required disabled={busy} value={theme} onChange={e=>setTheme(e.target.value)}/>
        {Recognition && <button type="button" disabled={busy} onClick={dictate}>{mic?'Stop listening':'Speak your theme'}</button>}
        <label htmlFor="language">Story language</label>
        <select id="language" disabled={busy||!!mic} value={lang} onChange={e=>setLang(e.target.value)}>
          <option value="en">English</option><option value="ml">മലയാളം (Malayalam)</option>
        </select>
        <button className="primary" disabled={busy||!!mic}>{busy?'Writing…':'Generate story'}</button>
        <aside>{AI_ENABLED?'Your theme is sent to OpenAI.':'A fixed sample uses your theme. No API key needed.'}</aside>
        <div role="status">{message}</div>
      </form>
      <article>
        <div className="row"><h2>Your story</h2>
          <button aria-label="Decrease text size" disabled={size<=18} onClick={()=>resize(size-2)}>A−</button>
          <button aria-label="Increase text size" disabled={size>=38} onClick={()=>resize(size+2)}>A+</button>
        </div>
        {result?<p lang={result.lang} style={{fontSize:size}}>{result.story}</p>:
          <section><b aria-hidden="true">☾</b>Choose a theme and a language to begin.</section>}
        <div className="row">
          <button className="primary" disabled={!result||reading||busy||!!mic} onClick={play}>▶ Read aloud</button>
          <button disabled={!reading} onClick={stop}>■ Stop</button>
        </div>
      </article>
    </main>
  </>
}
createRoot(document.getElementById('root')).render(<App/>)
