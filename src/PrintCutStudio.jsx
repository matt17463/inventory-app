import {useMemo,useState} from 'react';
import {PROFILE,MARK_RECTS,MARK_TRIANGLE,inspectPlt,plotToPage,layoutSheet,calibrationLayout,encodeObservedPlt} from './lib/mh200PrintCut';
import {makeObservedFramePdf} from './lib/mh200PrintPdf';

function download(name,data,type) {
  const url=URL.createObjectURL(new Blob([data],{type}));
  const a=document.createElement('a');a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
}
const btn={padding:'10px 14px',borderRadius:8,border:'1px solid #708198',fontSize:14,cursor:'pointer'};
const panel={background:'var(--card-bg, #f8fafc)',color:'#152735',border:'1px solid #b7c4d0',padding:16,borderRadius:12};

export default function PrintCutStudio(){
  const [mode,setMode]=useState('calibration');
  const [dimensions,setDimensions]=useState({widthMm:76.2,heightMm:76.2,quantity:6,gapMm:4});
  const [shape,setShape]=useState('rectangle');
  const [mirror,setMirror]=useState(false);
  const [art,setArt]=useState(null);
  const [reference,setReference]=useState(null);
  const [error,setError]=useState('');
  const [approved,setApproved]=useState(false);
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState('');
  const [prepared,setPrepared]=useState(null);
  const calculated=useMemo(()=>{
    try{return {layout:mode==='calibration'?calibrationLayout():layoutSheet({...dimensions,shape,mirror})};}
    catch(e){return {error:e.message};}
  },[mode,dimensions,shape,mirror]);
  const layout=calculated.layout;
  function changeMode(next){setMode(next);setPrepared(null);setApproved(false);setStatus('');setError('');}
  async function readPlt(file){
    setError('');setReference(null);
    if(!file)return;
    try{
      if(file.size>2_000_000)throw Error('PLT exceeds 2 MB.');
      setReference({...inspectPlt(await file.text()),name:file.name});
    }catch(e){setError(e.message);}
  }
  async function readArtwork(file){
    setError('');setArt(null);setPrepared(null);setApproved(false);
    if(!file)return;
    try{
      if(!['image/png','image/jpeg'].includes(file.type)||file.size>24*1024*1024)throw Error('Choose a PNG/JPEG under 24 MB.');
      const bitmap=await createImageBitmap(file);
      const {width,height}=bitmap;bitmap.close();
      if(width*height>24_000_000)throw Error('Image exceeds 24 megapixels.');
      const dataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});
      setArt({bytes:new Uint8Array(await file.arrayBuffer()),type:file.type,dataUrl,name:file.name,width,height});
    }catch(e){setError(e.message||'Could not decode artwork.');}
  }
  async function exportPair(){
    if(!approved||!layout||busy||mode==='inspect'||(mode==='artwork'&&!art))return;
    setBusy(true);setPrepared(null);setError('');setStatus('');
    try{
      const plt=encodeObservedPlt(layout.items.map(i=>i.plotPath));
      const pdf=await makeObservedFramePdf(layout,mode==='artwork'?art:null,mode==='calibration',mode==='artwork'&&mirror);
      const id='MH200_TEST_'+Date.now();
      const manifest={id,profile:PROFILE.id,validation:'unverified-physical-test-only',mode,pagePt:[PROFILE.pageWidthPt,PROFILE.pageHeightPt],registrationFrameUnits:[PROFILE.frameX,PROFILE.frameY],quantity:layout.items.length,requested:mode==='artwork'?{...dimensions,shape,mirror}:null,files:[id+'.pdf',id+'.plt'],instructions:'Print at 100% with no rotation, nesting, fit-to-media, or added crop marks. Confirm physical dimensions. Test only with pen on scrap; no unattended cutting.'};
      setPrepared({id,pdf,plt,manifest:JSON.stringify(manifest,null,2)});
      setStatus('Candidate prepared. Download each of the three matched files below.');
      setApproved(false);
    }catch(e){setError(e.message);}
    finally{setBusy(false);}
  }
  const showRef=mode==='inspect'&&reference;
  return <main style={{padding:'20px',maxWidth:1450,margin:'auto',fontFamily:'inherit'}}>
    <h1 style={{marginBottom:4}}>Print &amp; Cut Studio</h1>
    <p style={{marginTop:0}}>Roland BN2-30 → USCutter MH200 · Compatibility lab</p>
    <div role="note" style={{padding:12,borderRadius:8,background:'#fff3cd',color:'#543700',border:'1px solid #e0bf72',marginBottom:16}}>
      Fixed registration frame from one supplied print/cut pair. Geometry verified digitally; physical compatibility is not certified. No equipment connection or direct machine controls.
    </div>
    <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:16}}>
      {[['calibration','Calibration'],['artwork','Prepare artwork'],['inspect','Inspect existing PLT']].map(([id,label])=><button key={id} type="button" aria-pressed={mode===id} onClick={()=>changeMode(id)} style={{...btn,background:mode===id?'#183f59':'#fff',color:mode===id?'white':'#183f59'}}>{label}</button>)}
    </div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,300px),1fr))',gap:16,alignItems:'start'}}>
      <section style={panel}>
        {mode==='inspect'?<>
          <h2>Existing cut file</h2>
          <label>Import PLT <input type="file" accept=".plt" onChange={e=>readPlt(e.target.files?.[0])}/></label>
          {reference&&<dl><dt>Cut paths</dt><dd>{reference.paths.length}</dd><dt>Points</dt><dd>{reference.pointCount}</dd><dt>Registration frame</dt><dd>{reference.frameWidthMm.toFixed(3)} × {reference.frameHeightMm.toFixed(3)} mm</dd><dt>Frame matches observed profile?</dt><dd>{reference.frameX===PROFILE.frameX&&reference.frameY===PROFILE.frameY?'Yes':'No — preview suppressed'}</dd></dl>}
          <p>Read-only. Unknown commands or out-of-frame points are rejected; files remain on this computer.</p>
        </>:<>
          <h2>{mode==='calibration'?'Asymmetric calibration test':'Artwork and layout'}</h2>
          {mode==='artwork'?<>
            <label>Artwork (PNG/JPEG)<input type="file" accept="image/png,image/jpeg" onChange={e=>readArtwork(e.target.files?.[0])}/></label>
            {art&&<p>{art.name} · {art.width} × {art.height} px</p>}
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,margin:'12px 0'}}>
              {Object.entries({widthMm:'Cut width (mm)',heightMm:'Cut height (mm)',quantity:'Quantity',gapMm:'Gap (mm)'}).map(([k,label])=><label key={k}>{label}<input style={{display:'block',width:'100%',boxSizing:'border-box'}} type="number" min={k==='quantity'?1:k==='gapMm'?2:5} step={k==='quantity'?1:.1} value={dimensions[k]} onChange={e=>{setDimensions(d=>({...d,[k]:Number(e.target.value)}));setPrepared(null);setApproved(false);}}/></label>)}
            </div>
            <label>Cut shape <select value={shape} onChange={e=>{setShape(e.target.value);setPrepared(null);setApproved(false);}}><option value="rectangle">Rectangle</option><option value="ellipse">Ellipse</option><option value="arrow">Asymmetric arrow</option></select></label>
            <label style={{display:'block',marginTop:10}}><input type="checkbox" checked={mirror} onChange={e=>{setMirror(e.target.checked);setPrepared(null);setApproved(false);}}/> Mirror artwork and cut path</label>
            <p>Artwork fits inside the chosen bounding box. Shape-only cutting, not automatic logo tracing or bleed; check that your artwork does not cross the dashed cut boundary.</p>
            {layout&&<p>{layout.items.length} of {layout.capacity} available positions used.</p>}
          </>:<p>Three targets in different corners/regions: a known 50 × 30 mm rectangle, a 40 mm circle, and a directional arrow. Use a pen and scrap media only.</p>}
          <p>Page: 420.16 × 308.68 mm. The frame is fixed until additional samples and hardware confirmation validate alternate sizes.</p>
          {calculated.error&&<p role="alert">{calculated.error}</p>}
          <label style={{display:'block',padding:'8px 0'}}><input type="checkbox" checked={approved} onChange={e=>setApproved(e.target.checked)}/> I understand this is a draft calibration candidate, not a verified production cut.</label>
          <button type="button" disabled={!approved||!layout||busy||(mode==='artwork'&&!art)} onClick={exportPair} style={btn}>{busy?'Preparing files…':'Prepare matched test files'}</button>
          {prepared&&<div style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:10}}>
            <button type="button" style={btn} onClick={()=>download(prepared.id+'.pdf',prepared.pdf,'application/pdf')}>Print PDF</button>
            <button type="button" style={btn} onClick={()=>download(prepared.id+'.plt',prepared.plt,'text/plain')}>Test PLT</button>
            <button type="button" style={btn} onClick={()=>download(prepared.id+'.json',prepared.manifest,'application/json')}>Manifest</button>
          </div>}
          <p style={{fontSize:13}}>Import PDF into VersaWorks as print-only, original size. Disable resizing, auto-rotation and additional registration marks. Verify preview, dimensions and usable width before printing. Load the paired PLT from USB only when physically ready to test.</p>
        </>}
        {error&&<p role="alert" style={{color:'#a40000'}}>{error}</p>}{status&&<p role="status">{status}</p>}
      </section>
      <section style={panel}>
        <h2 style={{marginTop:0}}>Sheet preview</h2>
        <svg role="img" aria-label="Print sheet and cut path geometry" viewBox={`0 0 ${PROFILE.pageWidthPt} ${PROFILE.pageHeightPt}`} style={{width:'100%',height:'auto',background:'white',border:'1px solid #bccad0'}}>
          {MARK_RECTS.map(([x,y,w,h],i)=><rect key={i} x={x} y={y} width={w} height={h} fill="#111"/>)}
          <polygon points={MARK_TRIANGLE.map(p=>p.join(',')).join(' ')} fill="#111"/>
          {showRef&&reference.frameX===PROFILE.frameX&&reference.frameY===PROFILE.frameY&&reference.paths.map((p,i)=><polyline key={i} points={p.map(q=>plotToPage(q).join(',')).join(' ')} fill="none" stroke="#b7156b" strokeWidth="2"/>)}
          {mode!=='inspect'&&layout?.items.map((item,i)=><g key={i}>
            {mode==='artwork'&&art&&<image href={art.dataUrl} x={item.x} y={item.y} width={item.w} height={item.h} preserveAspectRatio="xMidYMid meet" transform={mirror?`translate(${2*item.x+item.w},0) scale(-1,1)`:undefined}/>}
            <polyline points={item.pagePath.map(p=>p.join(',')).join(' ')} fill="none" stroke="#b7156b" strokeWidth="2" strokeDasharray="6 3"/>
          </g>)}
        </svg>
        <p style={{fontSize:13,color:'#4b5663'}}>Black: printed registration marks. Magenta dashed lines: the cut paths (not printed in artwork mode).</p>
      </section>
    </div>
  </main>;
}
