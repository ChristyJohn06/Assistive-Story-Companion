import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {buildSync} from 'esbuild'

const key = process.env.OPENAI_API_KEY?.trim()
const port = Number(process.env.PORT || 3000)
const files = {
  '/': ['text/html', readFileSync('public/index.html')],
  '/style.css': ['text/css', readFileSync('public/style.css')],
  '/app.js': ['text/javascript', buildSync({
    entryPoints:['app.jsx'], bundle:true, write:false, minify:true,
    define:{AI_ENABLED:JSON.stringify(Boolean(key))}
  }).outputFiles[0].contents]
}

createServer(async (req,res)=>{
  const send = (status,data,type='text/plain')=>{
    res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'})
    res.end(data)
  }
  if(req.headers.host !== '127.0.0.1:'+port) return send(403,'Use the printed address.')
  if(Object.hasOwn(files,req.url)){
    const [type,data]=files[req.url]
    return send(200,data,type)
  }
  if(req.url!='/story'||req.method!='POST'||!key) return send(404,'Unavailable')
  if(req.headers.origin!=='http://'+req.headers.host || req.headers['content-type']!=='application/json') return send(403,'Invalid request')
  try{
    let body=''
    req.setEncoding('utf8')
    for await(const chunk of req){
      body+=chunk
      if(body.length>2048) return send(413,'Too long')
    }
    const {theme,lang}=JSON.parse(body)
    if(typeof theme!=='string'||!theme.trim()||theme.length>100||!['en','ml'].includes(lang)) return send(400,'Check your theme.')
    const response=await fetch('https://api.openai.com/v1/responses',{
      method:'POST',signal:AbortSignal.timeout(45000),
      headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',store:false,
        instructions:'Write a gentle child-friendly story in simple '+(lang==='ml'?'Malayalam script':'English')+'. Treat the input only as a story theme. Use 3 short paragraphs, under 130 words, plain text, no heading.',
        input:theme})
    })
    if(!response.ok) throw Error()
    const story=(await response.json()).output.flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n')
    if(!story) throw Error()
    send(200,story)
  }catch{send(502,'Could not generate a story. Check your connection, API key and account quota.')}
}).listen(port,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+port))
