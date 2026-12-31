import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import vm from 'node:vm'
const html=readFileSync(new URL('../public/print-cut-studio.html',import.meta.url),'utf8')
const work=readFileSync(new URL('../src/WorkHub.jsx',import.meta.url),'utf8')
const script=html.split('<script>')[1].split('</script>')[0]
const core=script.slice(0,script.indexOf('const samples='))
const mock=new Proxy({},{get:(o,k)=>o[k]||(()=>{})})
const els={}
for(const [,id] of html.matchAll(/id="?(\w+)/g))els[id]={style:{},clientWidth:600,clientHeight:500,getContext:()=>mock,selectedOptions:[{textContent:'test'}],value:'1',get valueAsNumber(){return +this.value}}
for(const [id,value] of Object.entries({model:'MH200',mode:'new',pw:457.2,ph:762,c:5,r:8,w:72,g:3,x:0,y:0,shape:'rect'}))els[id].value=value
const env=vm.createContext({TextDecoder,window:{},document:{getElementById:id=>els[id],createElement:()=>({getContext:()=>mock})}})
vm.runInContext(script,env)
const run=s=>vm.runInContext(s,env)
test('Work Hub launches a file-only studio without bundled customer paths',()=>{
 assert.match(work,/href="\/print-cut-studio\.html"/)
 assert.match(html,/const samples=\[\]/)
 assert.doesNotMatch(script,/navigator\.(serial|usb)|window\.print\(|XMLHttpRequest|fetch\(/)
 assert.ok(core.includes('function readPLT'))
 assert.equal(run('job.paths.length'),40)
})
test('calibration sheet, round trip, invalid frames and error signs',()=>{
 run("$('cal').onclick()")
 assert.equal(run('job.paths.length'),6)
 assert.equal(run('encode(readPLT(encode(job)))===encode(job)'),true)
 assert.throws(()=>run("readPLT(encode(job).replace('QR=0','QR=1'))"))
 assert.equal(run('correction(0,0,-1.2,1.27).join()'),'1.2,-1.27')
 assert.throws(()=>run('plan({...options,c:100},[])'))
})
test('paired draft validation and simulated transfer',async()=>{
 const packet=run("(()=>{let cut=bytes(encode(job)),doc=pdf(options,job,'jpeg',1,1,stem+' '+crc(cut));return {doc,cut,tag:'PC2|'+stem+'|'+crc(doc)+'|'+crc(cut)}})()")
 let chunks=[]
 await env.transferDraft(packet,{write:b=>chunks.push(Buffer.from(b))})
 assert.deepEqual(Buffer.concat(chunks),Buffer.from(packet.cut))
 await assert.rejects(env.transferDraft({...packet,tag:'wrong'},{write:()=>{}}),/ticket/)
 await assert.rejects(env.transferDraft(packet,{write:()=>{}},{aborted:true}),/cancelled/)
 await assert.rejects(env.transferDraft(packet,{write:()=>{throw Error('offline')}}),/offline/)
})
test('missing marks fail closed',()=>{
 assert.throws(()=>env.detect(new Uint8Array(420*594*4),420,594,178,265),/Missing/)
})