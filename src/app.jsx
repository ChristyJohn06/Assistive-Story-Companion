import React,{useState,useEffect,useRef,useMemo} from 'react'
import {createRoot} from 'react-dom/client'
import {books,categories,bookView,related} from './library.js'
import {useNarration} from './narration.js'
const LOCALE={en:'en-IN',ml:'ml-IN'}
const I={en:{discover:'Discover',create:'Create a story',saved:'My books',brand:'Story Companion',tag:'A little world of big adventures',hero:'Every story opens a new world.',heroBody:'Read, listen and imagine in English or Malayalam. Find your next adventure, or create a story of your own.',explore:'Explore the library',newStory:'Create a story',library:'Story library',search:'Search stories…',all:'All stories',favorites:'Saved stories',recent:'Recently read',generated:'My creations',read:'Read story',save:'Save story',remove:'Remove from saved',back:'Back to books',readAloud:'Read aloud',stop:'Stop',pause:'Pause',resume:'Resume',basic:'Basic voice',rate:'Reading speed',discussion:'Let’s talk about it',lesson:'What we learned',quiz:'Quick reading quiz',correct:'Well done!',incorrect:'Try again. You can read the story once more.',theme:'What is your story about?',placeholder:'e.g. A little blue bird',speak:'Speak your theme',age:'Reading age',genre:'Story style',length:'Story length',generate:'Generate story',another:'Generate another story',freeMode:'Library mode',aiMode:'AI creator available',aiInfo:'Create an original story using AI. A grown-up should review it before sharing it with children.',freeInfo:'The story library is free to read. AI creation needs an API key. Configure a free Gemini key to create custom stories.',browseRelated:'Find a related story',busy:'Creating a new adventure…',none:'No matching stories. Try another search.',emptySaved:'Save a story to see it here.',emptyRecent:'Stories you open will appear here.',emptyGenerated:'AI-created stories are stored here on this device.',clear:'Clear reading history',confirm:'Clear your reading history?',storyCount:'stories',allAge:'Ages',min:'min read',bright:'Light reading',night:'Night reading',mlVoice:'Malayalam narration uses a neural voice. First use downloads its model (about 63 MB); no voice installation is required. Basic voice is a fallback.',enVoice:'English narration uses an available browser voice, or the included basic voice.',private:'Your library and settings stay in this browser. AI themes are sent to Google Gemini; avoid personal details.',credits:'Voice credits',ready:'Story ready.',keyCheck:'Checking AI connection…',aiError:'Could not generate a story.',aiLabel:'AI-created',catalogLabel:'Original library',child:'Made for curious young readers',settings:'Reading controls',notAvailable:'Voice input is not supported here; please type a theme.',micError:'Could not hear your theme. Check microphone permission or type instead.',generatingInfo:'Use an unbilled Gemini free-tier project only. Quotas apply.',different:'New plot on each request',more:'Show more stories',finish:'Finished reading',done:'Marked as read',retry:'Try again',new:'New',popular:'Choose a theme',privacy:'Privacy & voice information',erase:'Delete my creations',confirmErase:'Delete your saved AI creations from this browser?'},
ml:{discover:'കഥകൾ',create:'കഥ സൃഷ്ടിക്കുക',saved:'എന്റെ പുസ്തകങ്ങൾ',brand:'കഥാക്കൂട്ടുകാരൻ',tag:'കുഞ്ഞു ലോകം, വലിയ സാഹസങ്ങൾ',hero:'ഓരോ കഥയും പുതിയൊരു ലോകം തുറക്കുന്നു.',heroBody:'മലയാളത്തിലും ഇംഗ്ലീഷിലും വായിക്കാം, കേൾക്കാം, ഭാവനയിൽ സഞ്ചരിക്കാം. പുതിയ കഥ കണ്ടെത്താം, സ്വന്തം കഥ സൃഷ്ടിക്കാം.',explore:'കഥാശേഖരം കാണുക',newStory:'കഥ സൃഷ്ടിക്കുക',library:'കഥാശേഖരം',search:'കഥകൾ തിരയുക…',all:'എല്ലാ കഥകളും',favorites:'സൂക്ഷിച്ച കഥകൾ',recent:'അടുത്തിടെ വായിച്ചവ',generated:'എന്റെ സൃഷ്ടികൾ',read:'കഥ വായിക്കുക',save:'കഥ സൂക്ഷിക്കുക',remove:'സൂക്ഷിച്ചതിൽ നിന്ന് നീക്കുക',back:'കഥകളിലേക്ക്',readAloud:'ഉറക്കെ വായിക്കുക',stop:'നിർത്തുക',pause:'താൽക്കാലികമായി നിർത്തുക',resume:'തുടരുക',basic:'അടിസ്ഥാന ശബ്ദം',rate:'വായനയുടെ വേഗം',discussion:'കഥയെക്കുറിച്ച് സംസാരിക്കാം',lesson:'നாம் പഠിച്ചത്',quiz:'കഥയിൽ നിന്നൊരു ചോദ്യം',correct:'വളരെ നന്നായി!',incorrect:'വീണ്ടും ശ്രമിക്കൂ. കഥ വീണ്ടും വായിക്കാം.',theme:'നിന്റെ കഥയുടെ വിഷയം എന്താണ്?',placeholder:'ഉദാ: ഒരു ചെറിയ നീലക്കിളി',speak:'വിഷയം പറഞ്ഞുകൊടുക്കുക',age:'വായനാ പ്രായം',genre:'കഥയുടെ ശൈലി',length:'കഥയുടെ നീളം',generate:'കഥ സൃഷ്ടിക്കുക',another:'മറ്റൊരു കഥ സൃഷ്ടിക്കുക',freeMode:'കഥാശേഖര രീതി',aiMode:'AI കഥാസൃഷ്ടി ലഭ്യമാണ്',aiInfo:'കൃത്രിമബുദ്ധി ഉപയോഗിച്ച് പുതിയ കഥ സൃഷ്ടിക്കാം. കുട്ടികൾക്ക് നൽകും മുമ്പ് മുതിർന്നവർ കഥ പരിശോധിക്കുക.',freeInfo:'കഥാശേഖരം സൗജന്യമായി വായിക്കാം. AI കഥകൾക്ക് API കീ ആവശ്യമാണ്. പുതിയ കഥയ്ക്ക് സൗജന്യ Gemini കീ ക്രമീകരിക്കുക.',browseRelated:'സമാന കഥ കണ്ടെത്തുക',busy:'പുതിയ കഥ തയ്യാറാകുന്നു…',none:'കഥകൾ കണ്ടെത്താനായില്ല. മറ്റൊരു വാക്ക് തിരയൂ.',emptySaved:'കഥ സൂക്ഷിച്ചാൽ ഇവിടെ കാണാം.',emptyRecent:'തുറക്കുന്ന കഥകൾ ഇവിടെ കാണാം.',emptyGenerated:'AI സൃഷ്ടിച്ച കഥകൾ ഈ ഉപകരണത്തിൽ സൂക്ഷിക്കുന്നു.',clear:'വായനാ ചരിത്രം മായ്ക്കുക',confirm:'വായനാ ചരിത്രം മായ്ക്കട്ടേ?',storyCount:'കഥകൾ',allAge:'പ്രായം',min:'മിനിറ്റ് വായന',bright:'പകൽ വായന',night:'രാത്രി വായന',mlVoice:'മലയാളം വായനയ്ക്ക് ന്യൂറൽ ശബ്ദം ഉപയോഗിക്കുന്നു. ആദ്യ തവണ ഏകദേശം 63 MB ഡൗൺലോഡ് ചെയ്യും; പ്രത്യേക ശബ്ദം ഇൻസ്റ്റാൾ ചെയ്യേണ്ടതില്ല. അടിസ്ഥാന ശബ്ദവും ലഭ്യമാണ്.',enVoice:'ഇംഗ്ലീഷ് വായനയ്ക്ക് ബ്രൗസറിലെ ശബ്ദമോ ഉൾപ്പെടുത്തിയ അടിസ്ഥാന ശബ്ദമോ ഉപയോഗിക്കുന്നു.',private:'കഥകളും ക്രമീകരണങ്ങളും ഈ ബ്രൗസറിൽ സൂക്ഷിക്കുന്നു. AI വിഷയങ്ങൾ Google Gemini-ലേക്ക് അയക്കും; വ്യക്തിഗത വിവരങ്ങൾ നൽകാതിരിക്കുക.',credits:'ശബ്ദ വിവരങ്ങൾ',ready:'കഥ തയ്യാറായി.',keyCheck:'AI ലഭ്യത പരിശോധിക്കുന്നു…',aiError:'കഥ സൃഷ്ടിക്കാനായില്ല.',aiLabel:'AI സൃഷ്ടിച്ചത്',catalogLabel:'കഥാശേഖരം',child:'കുഞ്ഞു വായനക്കാർക്കായി',settings:'വായനാ ക്രമീകരണങ്ങൾ',notAvailable:'ശബ്ദലേഖനം ലഭ്യമല്ല; വിഷയം ടൈപ്പ് ചെയ്യൂ.',micError:'വിഷയം കേൾക്കാനായില്ല. മൈക്രോഫോൺ പരിശോധിക്കൂ അല്ലെങ്കിൽ ടൈപ്പ് ചെയ്യൂ.',generatingInfo:'സൗജന്യ Gemini പദ്ധതി മാത്രം ഉപയോഗിക്കുക. പരിധികൾ ബാധകമാണ്.',different:'ഓരോ തവണയും പുതിയ കഥ',more:'കൂടുതൽ കഥകൾ',finish:'വായിച്ചു കഴിഞ്ഞു',done:'വായിച്ചതായി രേഖപ്പെടുത്തി',retry:'വീണ്ടും ശ്രമിക്കുക',new:'പുതിയത്',popular:'ഒരു വിഷയം തിരഞ്ഞെടുക്കുക',privacy:'സ്വകാര്യതയും ശബ്ദവും',erase:'എന്റെ സൃഷ്ടികൾ മായ്ക്കുക',confirmErase:'ഈ ബ്രൗസറിൽ സൂക്ഷിച്ച AI കഥകൾ മായ്ക്കട്ടേ?'}}
const styles={adventure:['Adventure','സാഹസം'],friendship:['Friendship','സൗഹൃദം'],nature:['Nature','പ്രകൃതി'],fantasy:['Fantasy','ഭാവന'],bedtime:['Bedtime','ഉറക്കക്കഥ'],learning:['Learning','പഠനം']}
const lengths={short:['Short','ചെറുത്'],medium:['Medium','ഇടത്തരം'],long:['Long','നീളമുള്ളത്']}
const themes=[['A little blue bird','ഒരു ചെറിയ നീലക്കിളി'],['A magical forest','ഒരു മായാവനം'],['A trip to the moon','ചന്ദ്രനിലേക്കൊരു യാത്ര'],['Two best friends','രണ്ടു പ്രിയ കൂട്ടുകാർ'],['A tiny elephant','ഒരു കുഞ്ഞാന'],['A paper boat','ഒരു കടലാസ് വഞ്ചി']]
const readLocal=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem('asc-pro:'+key));return value??fallback}catch{return fallback}}
function useStored(key,initial){const [value,set]=useState(()=>readLocal(key,initial));useEffect(()=>{try{localStorage.setItem('asc-pro:'+key,JSON.stringify(value))}catch{}},[key,value]);return [value,set]}
const getCat=(b)=>categories[b.category]||categories.friend
const uuid=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)
const countTime=b=>Math.max(1,Math.ceil(b.paragraphs.join(' ').split(/\s+/).length/85))
function App(){
 const [language,setLanguage]=useStored('language','en'),lang=language==='ml'?'ml':'en',t=I[lang]
 const [saved,setSaved]=useStored('saved',[]),[history,setHistory]=useStored('history',[]),[created,setCreated]=useStored('created',[]),[finished,setFinished]=useStored('finished',[])
 const [font,setFont]=useStored('font',23),[dark,setDark]=useStored('dark',false),[rate,setRate]=useStored('rate',0.9)
 const [page,setPage]=useState('discover'),[section,setSection]=useState('favorites'),[selected,setSelected]=useState(null)
 const [search,setSearch]=useState(''),[cat,setCat]=useState('all'),[visible,setVisible]=useState(12)
 const [theme,setTheme]=useState(''),[age,setAge]=useState('7–9'),[length,setLength]=useState('medium'),[genre,setGenre]=useState('adventure')
 const [ai,setAi]=useState(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[answer,setAnswer]=useState(null),[mic,setMic]=useState(false)
 const recognition=useRef(null),sequence=useRef({}),request=useRef(null),readerRef=useRef(null)
 const voice=useNarration(lang)
 const all=useMemo(()=>[...books,...created],[created])
 const active=selected?bookView(selected,lang):null
 const [returnPage,setReturnPage]=useState('discover')
 useEffect(()=>{document.documentElement.lang=lang==='ml'?'ml':'en'},[lang])
 useEffect(()=>{fetch('/api/status').then(r=>r.json()).then(s=>setAi(s.aiAvailable===true)).catch(()=>setAi(false));window.speechSynthesis?.getVoices();return()=>request.current?.abort()},[])
 useEffect(()=>{setVisible(12)},[cat,search])
 function changeLang(next){if(next===lang)return;voice.stop(true);recognition.current?.abort();setMic(false);setLanguage(next);setNotice('');setAnswer(null)}
 function nav(next){voice.stop(true);recognition.current?.abort();setMic(false);setPage(next);setSelected(null);setNotice('');setAnswer(null);window.scrollTo({top:0,behavior:'instant'})}
 function open(book,from=page){
  voice.stop(true);setNotice('');setAnswer(null);setReturnPage(from==='reader'?'discover':from);setSelected(book);setPage('reader')
  setHistory(old=>[book.id,...old.filter(id=>id!==book.id)].slice(0,100));window.scrollTo({top:0,behavior:'instant'})
  setTimeout(()=>readerRef.current?.focus(),0)
 }
 function toggle(b){setSaved(old=>old.includes(b.id)?old.filter(id=>id!==b.id):[b.id,...old])}
 function mark(){if(active&&!finished.includes(active.id))setFinished(old=>[active.id,...old])}
 function dictate(){
  if(recognition.current){recognition.current.stop();return}
  const R=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!R){setNotice(t.notAvailable);return}
  voice.stop(true)
  const r=new R();recognition.current=r;r.lang=LOCALE[lang];r.interimResults=false
  r.onresult=e=>setTheme(e.results[0][0].transcript.slice(0,120))
  r.onerror=()=>setNotice(t.micError)
  r.onend=()=>{recognition.current=null;setMic(false)}
  try{r.start();setMic(true);setNotice('')}catch{recognition.current=null;setNotice(t.micError)}
 }
 async function generate(e){
  e?.preventDefault();const clean=theme.trim();if(!clean||busy)return
  if(ai&&created.length>=150){setNotice(lang==='ml'?'ഈ ഉപകരണത്തിൽ 150 AI കഥകൾ സൂക്ഷിച്ചിട്ടുണ്ട്. പുതിയ കഥയ്ക്കായി എന്റെ പുസ്തകങ്ങളിൽ നിന്ന് സൃഷ്ടികൾ മായ്ക്കുക.':'This browser has 150 AI stories. Delete your creations from My books before generating more.');return}
  recognition.current?.abort();setNotice('')
  const matches=related(clean)
  if(!ai){setNotice(lang==='ml'?'സൗജന്യ Gemini കീ ക്രമീകരിക്കുക.':'Custom generation requires a free Gemini key. See README.');return}
  setBusy(true);const controller=new AbortController();request.current=controller
  const previous=created.filter(b=>b.theme.toLowerCase().trim()===clean.toLowerCase().trim()).slice(0,6).map(b=>{const v=bookView(b,lang);return (v.title+'\n'+v.paragraphs[0]).slice(0,500)})
  try{
   const response=await fetch('/api/story',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({theme:clean,lang,age,length,genre,previous}),signal:controller.signal})
   const data=await response.json();if(!response.ok)throw Error(data.error||t.aiError)
   const b={...data.story,id:uuid(),theme:clean,category:matches[0]?.category||({nature:'forest',friendship:'friend',learning:'space',bedtime:'bird',fantasy:'forest',adventure:'animal'}[genre]),age,type:'generated',lang,createdAt:Date.now()}
   setCreated(old=>[b,...old]);open(b,'create')
  }catch(e){if(e.name!=='AbortError')setNotice(e.message||t.aiError)}
  finally{setBusy(false);request.current=null}
 }
 function card(book){
  const b=bookView(book,lang),isSaved=saved.includes(book.id)
  return <article className="book-card" key={book.id}>
   <div className="book-heading"><span className="book-category">{book.type==='generated'?t.aiLabel:getCat(book)[lang]}</span><button className={'heart '+(isSaved?'selected':'')} aria-label={isSaved?t.remove:t.save} aria-pressed={isSaved} onClick={()=>toggle(book)}>{isSaved?'♥':'♡'}</button></div>
   <h3><button className="title-action" onClick={()=>open(book)}>{b.title}</button></h3>
   <p className="book-preview" lang={b.lang==='ml'?'ml':'en'}>{b.paragraphs[0]}</p>
   <div className="book-meta"><span>{t.allAge} {b.age}</span><span aria-hidden="true">·</span><span>{countTime(b)} {t.min}</span>{book.type==='generated'&&<span lang={b.lang}>· {b.lang==='ml'?'മലയാളം':'English'}</span>}</div>
   <div className="book-actions"><button className="read-link" aria-label={t.read+': '+b.title} onClick={()=>open(book)}>{t.read} <span aria-hidden="true">→</span></button>{finished.includes(book.id)&&<span className="read-status">✓ {t.done}</span>}</div>
  </article>
 }
 const filtered=books.filter(b=>(cat==='all'||b.category===cat)&&(!search.trim()||[b.en.title,b.ml.title,...b.en.paragraphs,...b.ml.paragraphs,categories[b.category].en,categories[b.category].ml].join(' ').toLowerCase().includes(search.trim().toLowerCase())))
 const own=section==='generated'?created:(section==='favorites'?saved:history).map(id=>all.find(b=>b.id===id)).filter(Boolean)
 const chosen=lang==='ml'?1:0
 return <div className="app-shell">
 <a className="skip" href="#main">Skip to content</a>
 <header className="topbar"><div className="top-inner"><button className="brand" onClick={()=>nav('discover')}><span>{t.brand}<small>{lang==='ml'?'ദ്വിഭാഷാ കഥാശേഖരം':'Bilingual story library'}</small></span></button>
 <nav aria-label="Main navigation">{[['discover',t.discover],['create',t.create],['saved',t.saved]].map(([p,label])=><button key={p} disabled={busy} onClick={()=>nav(p)} className={page===p?'nav-active':''} aria-current={page===p?'page':undefined}>{label}</button>)}</nav>
 <div className="lang-switch" aria-label="Language"><button onClick={()=>changeLang('en')} disabled={busy} aria-pressed={lang==='en'} className={lang==='en'?'on':''}>EN</button><button onClick={()=>changeLang('ml')} disabled={busy} aria-pressed={lang==='ml'} className={lang==='ml'?'on':''}>മലയാളം</button></div></div></header>
 <main id="main" className="main">
 {page==='discover'&&<>
 <section className="hero"><div className="hero-text"><h1>{lang==='ml'?'വായിക്കൂ. കേൾക്കൂ. സങ്കൽപ്പിക്കൂ.':'Read, listen and imagine.'}</h1><p>{t.heroBody}</p><div className="actions"><button className="primary" onClick={()=>document.getElementById('library').scrollIntoView({behavior:'smooth'})}>{t.explore} ↓</button><button className="secondary" onClick={()=>nav('create')}>{t.newStory} →</button></div></div>
  <div className="hero-stats"><div><strong>{books.length}</strong><span>{lang==='ml'?'കഥാശേഖരത്തിലെ കഥകൾ':'Stories in the library'}</span></div><div><strong>{saved.length}</strong><span>{t.favorites}</span></div><div className="hero-languages"><strong>English · മലയാളം</strong><span>{t.readAloud}</span></div></div></section>
 <section className="library" id="library"><div className="section-head"><h2>{t.library}<span className="number">{filtered.length}</span></h2><input type="search" className="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder={t.search} aria-label={t.search}/></div>
 <div className="filters" role="group" aria-label={t.library}><button className={cat==='all'?'selected':''} onClick={()=>setCat('all')} aria-pressed={cat==='all'}>{t.all}</button>{Object.entries(categories).map(([k,v])=><button key={k} className={cat===k?'selected':''} aria-pressed={cat===k} onClick={()=>setCat(k)}>{v[lang]}</button>)}</div>
 <div className="book-grid">{filtered.slice(0,visible).map(card)}</div>{!filtered.length&&<p className="empty">{t.none}</p>}{filtered.length>visible&&<button className="secondary show-more" onClick={()=>setVisible(v=>v+12)}>{t.more} ({filtered.length-visible})</button>}</section></>}
 {page==='create'&&<div className="create-layout"><section className="panel create-form"><div className="section-head"><h1>{t.create}</h1><span className={'mode '+(ai?'available':'')}>{ai===null?t.keyCheck:ai?t.aiMode:t.freeMode}</span></div>
 <p className="muted">{ai?t.aiInfo:t.freeInfo}</p>
 <form onSubmit={generate}><label htmlFor="theme">{t.theme}</label><textarea id="theme" maxLength={120} required value={theme} disabled={busy} onChange={e=>setTheme(e.target.value)} placeholder={t.placeholder} rows={3}/>
 <div className="input-footer"><button type="button" className="secondary mic" disabled={busy} onClick={dictate}>{mic?t.stop:t.speak}</button><small>{theme.length}/120</small></div>
 <p className="form-label">{t.popular}</p><div className="theme-chips">{themes.map(pair=><button key={pair[0]} type="button" disabled={busy} onClick={()=>setTheme(pair[chosen])}>{pair[chosen]}</button>)}</div>
 {ai&&<div className="form-grid"><label>{t.age}<select value={age} disabled={busy} onChange={e=>setAge(e.target.value)}>{['4–6','7–9','10–12'].map(v=><option key={v}>{v}</option>)}</select></label><label>{t.genre}<select value={genre} disabled={busy} onChange={e=>setGenre(e.target.value)}>{Object.entries(styles).map(([v,labels])=><option value={v} key={v}>{labels[chosen]}</option>)}</select></label><label>{t.length}<select value={length} disabled={busy} onChange={e=>setLength(e.target.value)}>{Object.entries(lengths).map(([v,labels])=><option value={v} key={v}>{labels[chosen]}</option>)}</select></label></div>}
 <button className="primary full" disabled={busy||!theme.trim()||ai===null} type="submit">{busy?t.busy:ai?(created.some(b=>b.theme===theme&&b.lang===lang)?t.another:t.generate):t.generate}</button>
 {busy&&<button className="secondary full" type="button" onClick={()=>request.current?.abort()}>{t.stop}</button>}
 <p className="muted micro">{ai?t.generatingInfo:t.private}</p><p className="notice" role="status">{notice}</p></form></section></div>}
 {page==='saved'&&<section className="library"><div className="section-head"><h1>{t.saved}</h1><span className="number">{own.length}</span></div><div className="filters">{[['favorites',t.favorites],['recent',t.recent],['generated',t.generated]].map(([key,label])=><button key={key} aria-pressed={section===key} className={section===key?'selected':''} onClick={()=>setSection(key)}>{label}</button>)}</div>
 {section==='recent'&&history.length>0&&<button className="text-button" onClick={()=>{if(confirm(t.confirm))setHistory([])}}>{t.clear}</button>}
 {section==='generated'&&created.length>0&&<button className="text-button" onClick={()=>{if(confirm(t.confirmErase)){const ids=new Set(created.map(b=>b.id));setCreated([]);setSaved(s=>s.filter(id=>!ids.has(id)));setHistory(s=>s.filter(id=>!ids.has(id)));setFinished(s=>s.filter(id=>!ids.has(id)))}}}>{t.erase}</button>}
 <div className="book-grid">{own.map(card)}</div>{!own.length&&<p className="empty">{section==='recent'?t.emptyRecent:section==='generated'?t.emptyGenerated:t.emptySaved}</p>}</section>}
 {page==='reader'&&active&&<section className={'reader '+(dark?'night':'')} aria-label={active.title}>
 <div className="reader-top"><button className="secondary" onClick={()=>nav(returnPage)}>← {t.back}</button><button className="secondary" onClick={()=>toggle(selected)} aria-pressed={saved.includes(active.id)}>{saved.includes(active.id)?'♥':'♡'} {saved.includes(active.id)?t.remove:t.save}</button></div>
 <div className="reader-hero"><div><p className="kicker">{active.type==='generated'?t.aiLabel:getCat(active)[lang]}</p><h1 tabIndex={-1} ref={readerRef}>{active.title}</h1><p className="muted">{active.lang==='ml'?'മലയാളം':'English'} · {t.allAge} {active.age} · {countTime(active)} {t.min}</p></div></div>
 <div className="reader-tools" aria-label={t.settings}>
 <div className="font-controls"><button className="secondary" onClick={()=>setFont(v=>Math.max(17,v-2))} disabled={font<=17} aria-label="Decrease text size">A−</button><button className="secondary" onClick={()=>setFont(v=>Math.min(35,v+2))} disabled={font>=35} aria-label="Increase text size">A+</button></div>
 <button className="secondary" aria-pressed={dark} onClick={()=>setDark(v=>!v)}>{dark?'☀ '+t.bright:'☾ '+t.night}</button><label className="speed">{t.rate}<select value={rate} onChange={e=>{voice.stop(true);setRate(Number(e.target.value))}}><option value="0.75">0.75×</option><option value="0.9">0.9×</option><option value="1">1×</option><option value="1.15">1.15×</option></select></label></div>
 {active.type==='generated'&&active.lang!==lang&&<p role="status">{lang==='ml'?'ഈ പഴയ കഥയ്ക്ക് മലയാള പരിഭാഷ ലഭ്യമല്ല. പുതിയ കഥ സൃഷ്ടിക്കുക.':'This older story has no English translation. Generate a new story.'}</p>}
 <div className="audio-box"><div className="audio-actions"><button className="primary" disabled={voice.phase!=='idle'} onClick={()=>voice.play({text:active.title+'. '+active.paragraphs.join('\n\n'),language:active.lang,rate})}>▶ {t.readAloud}</button>{voice.phase==='playing'&&<button className="secondary" onClick={voice.pause}>Ⅱ {t.pause}</button>}{voice.phase==='paused'&&<button className="secondary" onClick={voice.resume}>▶ {t.resume}</button>}<button className="secondary" disabled={voice.phase==='idle'} onClick={()=>voice.stop()}>■ {t.stop}</button><button className="text-button" disabled={voice.phase!=='idle'} onClick={()=>voice.play({text:active.title+'. '+active.paragraphs.join('\n\n'),language:active.lang,rate,basic:true})}>{t.basic}</button></div>
 <div className="audio-progress"><progress max="100" value={voice.progress} aria-label={t.readAloud}/><span>{Math.round(voice.progress)}%</span></div><p className="notice" role="status">{voice.message}</p><p className="micro muted">{active.lang==='ml'?t.mlVoice:t.enVoice}</p></div>
 <div className="story-text" lang={active.lang==='ml'?'ml':'en'} style={{fontSize:Math.max(17,Math.min(35,font))+'px'}}>{active.paragraphs.map((p,i)=><p key={i}>{p}</p>)}</div>
 {(active.discussion||active.moral)&&<div className="reflection"><h2>{active.moral?t.lesson:t.discussion}</h2><p lang={active.lang}>{active.moral||active.discussion}</p></div>}
 {active.quiz&&<div className="reflection quiz"><h2>{t.quiz}</h2><p>{active.quiz.question}</p>{active.quiz.options.map((option,i)=><button key={i} className={'quiz-option '+(answer===i?(i===active.quiz.correctIndex?'correct':'incorrect'):'')} onClick={()=>setAnswer(i)} aria-pressed={answer===i}>{option}</button>)}{answer!==null&&<p role="status">{answer===active.quiz.correctIndex?t.correct:t.incorrect}</p>}</div>}
 <div className="actions reader-bottom"><button className="primary" disabled={finished.includes(active.id)} onClick={mark}>{finished.includes(active.id)?'✓ '+t.done:t.finish}</button>{returnPage==='create'&&<button className="secondary" onClick={()=>nav('create')}>{t.another}</button>}<button className="secondary" onClick={()=>nav('discover')}>{t.explore}</button></div>
 </section>}
 </main><footer><span>{t.brand} · English & മലയാളം</span><details><summary>{t.privacy}</summary><p>{t.private}</p><p><a href="/neural/SOURCE.txt" target="_blank" rel="noreferrer">{t.credits}</a> · <a href="/speech/LICENSE.txt" target="_blank" rel="noreferrer">eSpeak license</a></p></details></footer>
 </div>
}
createRoot(document.getElementById('root')).render(<App/>)
