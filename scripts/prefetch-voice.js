import {createHash} from 'node:crypto'
import {writeFile,rename,unlink} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const url='https://huggingface.co/rhasspy/piper-voices/resolve/6f75de497640247e030d7607ac2a5fe335b6f8e9/ml/ml_IN/meera/medium/ml_IN-meera-medium.onnx'
const target=fileURLToPath(new URL('../public/neural/meera.onnx',import.meta.url))
const expected='2e2687c43d0259d6586787c60707de4fd2e4bacb0006c6e1cc0eca35b69a7e9f'
try{
 console.log('Downloading the pinned Malayalam voice model (~63 MB)…')
 const r=await fetch(url,{signal:AbortSignal.timeout(240000)})
 if(!r.ok)throw Error('Download failed: HTTP '+r.status)
 const bytes=Buffer.from(await r.arrayBuffer())
 if(createHash('sha256').update(bytes).digest('hex')!==expected)throw Error('The voice file failed its integrity check.')
 await writeFile(target+'.tmp',bytes);await rename(target+'.tmp',target)
 console.log('Voice model ready. Restart the app and read aloud in Malayalam.')
}catch(e){await unlink(target+'.tmp').catch(()=>{});console.error(e.message);process.exitCode=1}
