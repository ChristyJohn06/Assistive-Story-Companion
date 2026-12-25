import {createServer} from 'node:http'
import {createReadStream, statSync} from 'node:fs'
import {resolve,relative,extname,isAbsolute} from 'node:path'
import {AppError,validateInput,aiClient} from './ai.js'

const contentTypes={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.wasm':'application/wasm','.data':'application/octet-stream','.png':'image/png','.txt':'text/plain; charset=utf-8','.md':'text/plain; charset=utf-8','.onnx':'application/octet-stream'}
export function createApp({root,port=3000,key='',model='gemini-3.5-flash-lite',fetchImpl=globalThis.fetch,perMinute=6,perDay=40}){
 const generate=key?aiClient({key,model,fetchImpl}):null
 let calls=[],active=0
 return createServer(async(req,res)=>{
  const host=req.headers.host
  const secure={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Permissions-Policy':'microphone=(self), camera=(), geolocation=()','Content-Security-Policy':"default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; worker-src 'self' blob:; connect-src 'self' https://huggingface.co https://*.huggingface.co https://*.hf.co https://*.xethub.hf.co; media-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"}
  const send=(status,value)=>{if(res.headersSent)return;res.writeHead(status,{...secure,'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(value))}
  try{
   if(!['localhost:'+port,'127.0.0.1:'+port].includes(host))return send(403,{error:'Open the local address printed in VS Code.'})
   const url=new URL(req.url,'http://'+host)
   if(url.pathname==='/api/status'&&req.method==='GET')return send(200,{aiAvailable:Boolean(generate),limits:{perMinute,perDay}})
   if(url.pathname==='/api/story'){
    if(req.method!=='POST')return send(405,{error:'Method not allowed.'})
    if(req.headers.origin!=='http://'+host||!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))return send(403,{error:'Invalid request origin.'})
    if(!generate)return send(503,{error:'AI is not configured. Add your API key to .env, then restart.'})
    const chunks=[];let size=0
    for await(const chunk of req){size+=chunk.length;if(size>14000){return send(413,{error:'Request too large.'})}chunks.push(chunk)}
    const body=Buffer.concat(chunks).toString('utf8')
    let parsed
    try{parsed=JSON.parse(body)}catch{throw new AppError(400,'Invalid JSON.')}
    const input=validateInput(parsed)
    const now=Date.now()
    calls=calls.filter(t=>now-t<86400000)
    if(active>=2||calls.length>=perDay||calls.filter(t=>now-t<60000).length>=perMinute)return send(429,{error:'Story creation limit reached. You can keep reading the library.'})
    calls.push(now);active++
    try{const story=await generate(input);return send(200,{story})}finally{active--}
   }
   if(!['GET','HEAD'].includes(req.method))return send(405,{error:'Method not allowed.'})
   const decoded=decodeURIComponent(url.pathname)
   if(decoded.split('/').some(part=>part.startsWith('.'))||decoded.includes('\\')||decoded.includes('\0'))return send(404,{error:'Not found.'})
   const path=resolve(root,'.'+(decoded==='/'?'/index.html':decoded))
   const rel=relative(root,path)
   if(rel.startsWith('..')||isAbsolute(rel))return send(404,{error:'Not found.'})
   const mime=contentTypes[extname(path)]
   let stat
   try{stat=statSync(path)}catch{return send(404,{error:'Not found.'})}
   if(!mime||!stat.isFile())return send(404,{error:'Not found.'})
   res.writeHead(200,{...secure,'Content-Type':mime,'Content-Length':stat.size,'Cache-Control':decoded.startsWith('/neural/')||decoded.startsWith('/speech/')?'public, max-age=86400':'no-cache'})
   if(req.method==='HEAD')return res.end()
   createReadStream(path).on('error',()=>res.destroy()).pipe(res)
  }catch(e){send(e instanceof AppError?e.status:500,{error:e instanceof AppError?e.message:'Something went wrong. Please try again.'})}
 })
}
