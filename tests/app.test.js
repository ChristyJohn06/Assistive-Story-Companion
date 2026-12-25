import test from 'node:test'
import assert from 'node:assert/strict'
import {books,related,bookView,categories} from '../src/library.js'
import {aiClient,validateInput,validateStory} from '../server/ai.js'
import {createApp} from '../server/app.js'
import {resolve} from 'node:path'
const en={title:'The tiny artist',paragraphs:['A blue bird painted a bright leaf.','She shared her picture with a friend.'],moral:'Share your joy.',quiz:{question:'What did the bird paint?',options:['A leaf','A stone','A boat'],correctIndex:0}}
const ml={title:'കുഞ്ഞു ചിത്രകാരി',paragraphs:['നീലക്കിളി മനോഹരമായ ഒരു ഇല വരച്ചു.','അവൾ കൂട്ടുകാരിക്ക് ചിത്രം നൽകി.'],moral:'സന്തോഷം പങ്കിടാം.',quiz:{question:'കിളി എന്താണ് വരച്ചത്?',options:['ഇല','കല്ല്','വഞ്ചി'],correctIndex:0}}
const input=lang=>validateInput({theme:lang==='ml'?'ഒരു ചെറിയ നീലക്കിളി':'little blue bird',lang})
const good=story=>async(url,opts)=>{
 assert.ok(url.endsWith(':generateContent'));assert.ok(opts.headers['x-goog-api-key']);assert.equal(JSON.parse(opts.body).generationConfig.responseMimeType,'application/json');return Response.json({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify({en,ml})}]}}]})
}
test('39 original pairs, unique IDs, every category has at least six books',()=>{
 assert.equal(books.length,39);assert.equal(new Set(books.map(b=>b.id)).size,39)
 for(const k of Object.keys(categories))assert.ok(books.filter(b=>b.category===k).length>=6)
 for(const b of books){assert.equal(b.en.paragraphs.length,3);assert.equal(b.ml.paragraphs.length,3);assert.match(b.ml.title,/[\u0D00-\u0D7F]/);assert.ok(b.ml.paragraphs.every(p=>/[\u0D00-\u0D7F]/.test(p)));assert.ok(!b.en.title.includes('{theme}'));assert.ok(bookView(b,'ml').title===b.ml.title)}
})
test('same bird theme has nine different original texts in each language',()=>{
 for(const theme of ['little blue bird','ഒരു ചെറിയ നീലക്കിളി']){
 const matches=related(theme);assert.equal(matches.length,9)
 for(const lang of ['en','ml'])assert.equal(new Set(matches.map(b=>b[lang].paragraphs.join(' '))).size,9)}
})
test('Gemini English response validates',async()=>assert.deepEqual(await aiClient({key:'test',fetchImpl:good(en)})(input('en')),{...en,en,ml}))
test('Gemini Malayalam response validates',async()=>assert.deepEqual(await aiClient({key:'test',fetchImpl:good(ml)})(input('ml')),{...ml,en,ml}))
test('duplicate title rejected',async()=>assert.rejects(()=>aiClient({key:'test',fetchImpl:good(en)})({...input('en'),previous:[en.title]}),e=>e.status===409))
test('blocked prompt rejected',async()=>assert.rejects(()=>aiClient({key:'test',fetchImpl:async()=>Response.json({promptFeedback:{blockReason:'SAFETY'}})})(input('en')),e=>e.status===422))
test('blocked output rejected',async()=>assert.rejects(()=>aiClient({key:'test',fetchImpl:async()=>Response.json({candidates:[{finishReason:'SAFETY'}]})})(input('en')),e=>e.status===422))
test('invalid input, contact details, wrong language and malformed quiz are rejected',()=>{
 assert.throws(()=>validateInput({theme:'name@example.com'}))
 assert.throws(()=>validateInput({theme:'x',lang:'xx'}))
 assert.throws(()=>validateStory(en,'ml'))
 assert.throws(()=>validateStory({...en,quiz:{...en.quiz,correctIndex:3}},'en'))
})
test('API rate limit and upstream errors give safe error messages',async()=>{
 const gen=aiClient({key:'test',fetchImpl:async()=>new Response('private upstream error',{status:429})})
 await assert.rejects(()=>gen(input('en')),e=>e.status===429&&!e.message.includes('private'))
})
async function withServer(opts,fn){
 // Use a random local port and match Host validation exactly.
 const net=await import('node:net');const reservation=net.createServer()
 await new Promise(r=>reservation.listen(0,'127.0.0.1',r))
 const port=reservation.address().port;await new Promise(r=>reservation.close(r))
 const server=createApp({root:resolve('public'),port,...opts})
 await new Promise((r,j)=>{server.once('error',j);server.listen(port,'127.0.0.1',r)})
 const base='http://127.0.0.1:'+port
 try{await fn(base)}finally{await new Promise(r=>server.close(r))}
}
test('free mode starts, serves HTML/speech assets, hides private files',async()=>withServer({},async base=>{
 const status=await (await fetch(base+'/api/status')).json();assert.equal(status.aiAvailable,false)
 const root=await fetch(base);assert.equal(root.status,200);assert.match(await root.text(),/Story Companion/)
 assert.equal((await fetch(base+'/neural/ort-wasm.wasm',{method:'HEAD'})).headers.get('content-type'),'application/wasm')
 assert.equal((await fetch(base+'/.env')).status,404)
 assert.equal((await fetch(base+'/server.js')).status,404)
 assert.equal((await fetch(base+'/api/story',{method:'POST',headers:{origin:base,'Content-Type':'application/json'},body:JSON.stringify(input('en'))})).status,503)
}))
test('local HTTP AI integration, CORS guard, quota and no key exposure',async()=>withServer({key:'test-only-secret',fetchImpl:good(ml),perDay:1},async base=>{
 const status=await fetch(base+'/api/status');const statusText=await status.text();assert.ok(!statusText.includes('test-only-secret'));assert.equal(JSON.parse(statusText).aiAvailable,true)
 const post=(origin)=>fetch(base+'/api/story',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(input('ml'))})
 assert.equal((await post('https://example.com')).status,403)
 const response=await post(base);assert.equal(response.status,200);assert.deepEqual((await response.json()).story,{...ml,en,ml})
 assert.equal((await post(base)).status,429)
}))

test('generated bilingual story switches content and narration language without changing ID',()=>{const b={...en,en,ml,id:'generated-1',type:'generated',lang:'en'};assert.equal(bookView(b,'ml').title,ml.title);assert.equal(bookView(b,'ml').lang,'ml');assert.deepEqual(bookView(b,'ml').quiz,ml.quiz);assert.equal(bookView(b,'en').title,en.title);assert.equal(bookView(b,'ml').id,b.id)})
