import {buildSync} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const js=buildSync({entryPoints:['app.jsx'],bundle:true,write:false,minify:true,define:{AI_ENABLED:'false'}}).outputFiles[0].text
writeFileSync('Demo.html',readFileSync('public/index.html','utf8')
  .replace('<link rel="stylesheet" href="/style.css">',()=>'<style>'+readFileSync('public/style.css','utf8')+'</style>')
  .replace('<script src="/app.js"></script>',()=>'<script>'+js+'</script>'))
