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
const env=vm.createContext({TextEncoder,TextDecoder,window:{},document:{getElementById:id=>els[id],createElement:()=>({getContext:()=>mock})}})
vm.runInContext(script,env)
const run=s=>vm.runInContext(s,env)
test('Work Hub launches a file-only studio without bundled customer paths',()=>{
 assert.match(work,/href="\/print-cut-studio\.html"/)
 assert.match(html,/const samples=\[\]/)
 assert.doesNotMatch(script,/navigator\.serial|window\.print\(|XMLHttpRequest|fetch\(/)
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
test('Roland spot color PDF contains one closed vector per copy and no MH commands',()=>{
 const p=env.bnPaths(null,0,0,76.2,50,1.5,'rect',false)
 const plan=env.bnLayout(76.2,50,1.5,2,3,3,p)
 const pdf=Buffer.from(env.bnExport(plan,'JPEG',30,20)).toString('latin1')
 assert.match(pdf,/\/Separation \/CutContour \/DeviceCMYK/)
 assert.match(pdf,/\/CutContour CS 1 SCN 0\.25 w/)
 assert.equal(pdf.match(/h S\n/g).length,6)
 assert.equal(pdf.match(/\/Art Do/g).length,6)
 assert.doesNotMatch(pdf,/TC25|QR=|%Studio/)
 assert.equal(pdf.slice(Number(pdf.split('startxref\n')[1].split('\n')[0]),Number(pdf.split('startxref\n')[1].split('\n')[0])+4),'xref')
 assert.throws(()=>env.bnLayout(76.2,50,1.5,10,1,3,p))
})
test('transparency, interior cuts and expanded border',()=>{
 const mask=new Uint8Array(20*20*4).fill(255)
 for(let i=6;i<14;i++)for(let j=6;j<14;j++)mask[4*(20*i+j)+3]=0
 assert.equal(env.bnPaths(mask,20,20,20,20,0,'trace',false).length,1)
 assert.equal(env.bnPaths(mask,20,20,20,20,0,'trace',true).length,2)
 const p=env.bnPaths(mask,20,20,20,20,2,'trace',false)[0]
 assert.equal(Math.max(...p.map(a=>a[0])),24)
 assert.equal(Math.min(...p.map(a=>a[1])),0)
 assert.throws(()=>env.bnPaths(new Uint8Array(1600),20,20,20,20,0,'trace',false))
})

test('HTV mirrors cut paths, rejects overflow and never emits ARMS or QR',()=>{
 const items=[{w:2,h:1,paths:[[[0,0],[2,0],[0,1],[0,0]]]}]
 const j=env.htvPlan(items,10,.2,true,true)
 assert.equal(j.paths[0][0][0],2.4)
 assert.equal(j.paths.length,2)
 assert.throws(()=>env.htvPlan(items,2,.2,true,false))
 assert.doesNotMatch(env.vinyl(j),/TC25|QR/)
})
test('USB output requires identification, test and review. No automatic retries',async()=>{
 assert.ok(els.cutUSB.disabled)
 assert.throws(()=>env.usbEndpoint({configurations:[]}))
 let calls=[],dev={productName:'MH200',configurations:[{configurationValue:1,interfaces:[{interfaceNumber:0,alternates:[{alternateSetting:0,interfaceClass:255,endpoints:[{type:'bulk',direction:'out',endpointNumber:2}]}]}]}],
 open(){},selectConfiguration(){},claimInterface(){},releaseInterface(){},close(){},transferOut(ep,b){calls.push(b);return {status:'ok',bytesWritten:b.length}}}
 env.navigator={usb:{requestDevice:async()=>dev}}
 await els.pickUSB.onclick()
 assert.equal(calls.length,0)
 assert.ok(els.cutUSB.disabled)
 env.confirm=()=>false
 await els.probeUSB.onclick()
 assert.equal(calls.length,0)
 env.confirm=()=>true
 await els.probeUSB.onclick()
 assert.equal(calls.length,1)
 assert.ok(els.cutUSB.disabled)
 dev.transferOut=()=>{calls.push(null);return {status:'stall'}}
 await els.probeUSB.onclick()
 assert.equal(calls.length,2)
 assert.match(els.usbStatus.textContent,/Stopped/)
})

test('Team layouts rotate to fit and leave intact source shapes',()=>{
 const a={w:12,h:3,paths:[[[0,0],[12,0],[12,3],[0,0]]]}
 assert.throws(()=>env.nestTeam([a],10,.25,true,false,false))
 let j=env.nestTeam([a,a],10,.25,true,false,true)
 assert.equal(j.turns,2)
 assert.equal(j.height,12.5)
 assert.equal(a.paths[0][0][0],0)
 assert(j.paths.flat().every(([x,y])=>x>=0&&y>=0&&x<=j.width&&y<=j.height))
})
test('Team proofs escape customer input and contain no cost fields',()=>{
 els.teamName.value='<script>alert(0)</script>'
 els.placement.value='Back'
 els.ink.value='#abcdef'
 const proof=env.teamProof([{text:'07',first:true,label:'Youth M',w:2,h:3,paths:[[[0,0],[2,3],[0,0]]]}])
 assert.match(proof,/Youth M/)
 assert.match(proof,/07/)
 assert.doesNotMatch(proof,/<script>|laborRate|vinRate/)
})
test('Client Orders maps only personalization, size and garment data',()=>{
 const src=readFileSync(new URL('../src/ClientOrders.jsx',import.meta.url),'utf8')
 const body=src.slice(src.indexOf('function openTeamStudio'),src.indexOf('const [selected,setSelected]'))
 let saved
 vm.runInNewContext(body+';openTeamStudio()',{
 items:[{name_on_back:'Lee',jersey_number:'07',quantity:2,size:'YM',recipient_name:'Private'}, {recipient_name:'Private',quantity:1}],
 selected:{organization:'Test',order_number:'1'},window:{open:()=>({sessionStorage:{setItem:(k,v)=>{saved=v}},location:{replace(){}}})}})
 assert.equal(JSON.parse(saved).rows.length,2)
 assert.equal(JSON.parse(saved).rows[0][1],'07')
 assert.doesNotMatch(saved,/Private/)
})
