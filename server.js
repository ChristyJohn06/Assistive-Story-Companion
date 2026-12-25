import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {createApp} from './server/app.js'
const base=fileURLToPath(new URL('.',import.meta.url))
const int=(v,fallback,min,max)=>{const n=Number(v);return Number.isInteger(n)&&n>=min&&n<=max?n:fallback}
const port=int(process.env.PORT,3000,1024,65535)
const key=process.env.GEMINI_FREE_TIER_CONFIRMED==='yes'?(process.env.GEMINI_API_KEY?.trim()||''):''
await build({entryPoints:[resolve(base,'src/app.jsx')],bundle:true,minify:true,outfile:resolve(base,'public/app.js'),jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}})
const server=createApp({root:resolve(base,'public'),port,key:key==='paste_your_key_here'?'':key,model:process.env.GEMINI_MODEL||'gemini-3.5-flash-lite',perMinute:int(process.env.AI_REQUESTS_PER_MINUTE,6,1,60),perDay:int(process.env.AI_REQUESTS_PER_DAY,40,1,1000)})
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Port is already in use. Change PORT in .env and restart.':e.message);process.exitCode=1})
server.listen(port,'127.0.0.1',()=>{console.log('Assistive Story Companion — open http://127.0.0.1:'+port);console.log(key&&key!=='paste_your_key_here'?'AI generation configured (live key checked on first request).':'Free library mode; AI generation requires your API key in .env.')})
