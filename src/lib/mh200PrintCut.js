// Empirical format adapter. Not a certified machine driver.
// Only the observed TC contour format is accepted. Do not transmit directly.
export const PROFILE = Object.freeze({
  id: 'mh200-observed-2026-12-31',
  pageWidthPt: 1191, pageHeightPt: 875,
  originXPt: 28.35, originYPt: 27.87,
  frameX: 11554, frameY: 16009, unitsPerMm: 40,
  command: 'TC25', flags: Object.freeze([1,1,1]),
});
export const PT_PER_MM = 72 / 25.4;
const MAX_BYTES = 2_000_000;
const MAX_POINTS = 100_000;
const STEP_PT = PT_PER_MM / PROFILE.unitsPerMm;

export function inspectPlt(source) {
  if (typeof source !== 'string' || source.length > MAX_BYTES) throw Error('PLT is missing or exceeds inspection limit.');
  const commands = source.trim().split(';');
  if (commands.pop() !== '') throw Error('Missing final command terminator.');
  const header = /^TC25,(\d+),(\d+),1,1,1$/.exec(commands.shift() || '');
  if (!header) throw Error('Unsupported contour header; preserve the original file for investigation.');
  const frameX = Number(header[1]), frameY = Number(header[2]);
  if (![frameX,frameY].every(v => Number.isSafeInteger(v) && v > 0 && v <= 200000)) throw Error('Invalid registration frame.');
  if (commands.shift() !== 'SP1') throw Error('Expected initial pen selection.');
  const tail = commands.splice(-5);
  if (tail.join(';') !== `SP0;PU${frameX+200},200;!PG;QR=0;SP0`) throw Error('Unsupported closing commands; inspect original.');
  const paths = [];
  let count=0;
  for (const command of commands) {
    const match = /^(PU|PD)(\d+),(\d+)$/.exec(command);
    if (!match) throw Error('Unsupported path command.');
    const p = [Number(match[2]), Number(match[3])];
    if (!p.every(Number.isSafeInteger) || p[0]>frameX || p[1]>frameY) throw Error('Cut point outside registration frame.');
    if (++count > MAX_POINTS) throw Error('Too many cut points.');
    if (match[1] === 'PU') paths.push([p]);
    else {
      if (!paths.length) throw Error('Pen-down without path start.');
      paths.at(-1).push(p);
    }
  }
  if (!paths.length || paths.some(p => p.length < 2)) throw Error('Empty cut path.');
  return {frameX, frameY, paths, pointCount:count, frameWidthMm:frameY/40, frameHeightMm:frameX/40};
}

export function plotToPage([x,y], profile=PROFILE) {
  return [profile.originXPt + y*STEP_PT, profile.originYPt + x*STEP_PT];
}
export function pageToPlot([x,y], profile=PROFILE) {
  if (![x,y].every(Number.isFinite)) throw Error('Nonfinite page point.');
  const p=[Math.round((y-profile.originYPt)/STEP_PT),Math.round((x-profile.originXPt)/STEP_PT)];
  if (p[0]<0 || p[0]>profile.frameX || p[1]<0 || p[1]>profile.frameY) throw Error('Cut point outside registration frame.');
  return p;
}

export function encodeObservedPlt(paths, profile=PROFILE) {
  if (profile !== PROFILE) throw Error('Only the observed fixed-frame profile is enabled.');
  if (!Array.isArray(paths) || !paths.length || paths.some(p=>!Array.isArray(p)||p.length<2)) throw Error('Empty cut path.');
  const commands=[`TC25,${profile.frameX},${profile.frameY},1,1,1`,'SP1'];
  let total=0;
  for (const path of paths) path.forEach((p,i)=>{
    if (!Array.isArray(p) || p.length!==2 || !p.every(Number.isSafeInteger) || p[0]<0 || p[0]>profile.frameX || p[1]<0 || p[1]>profile.frameY) throw Error('Invalid plot point.');
    if (++total > MAX_POINTS) throw Error('Too many cut points.');
    commands.push(`${i?'PD':'PU'}${p[0]},${p[1]}`);
  });
  commands.push('SP0',`PU${profile.frameX+200},200`,'!PG','QR=0','SP0');
  return commands.join(';')+';\r\n';
}

// Mark rectangles measured from the supplied PDF. Top-left is the PDF page origin.
// Asymmetric extensions/positioning are deliberately fixed pending further exports.
export const MARK_RECTS = Object.freeze([
 [28.35,26.45,99.21,2.83],[26.93,26.45,2.83,29.76],[126.14,26.45,2.84,15.59],
 [508.82,26.45,2.83,15.59],[487.56,26.45,22.68,2.83],
 [1120.34,26.45,42.52,2.83],[1161.44,26.45,2.84,29.76],
 [28.35,845.24,42.52,2.83],[26.93,818.31,2.83,29.76],
 [1161.44,818.31,2.84,29.76],[1063.65,845.24,99.21,2.83],[1062.23,832.48,2.83,15.59],
 [680.97,845.24,22.68,2.83],[679.55,832.48,2.84,15.59],
].map(Object.freeze));
export const MARK_TRIANGLE=Object.freeze([[595.60,6.71],[601.27,16.53],[589.93,16.53]].map(Object.freeze));

export function layoutSheet({widthMm,heightMm,quantity,gapMm=4,shape='rectangle',mirror=false}) {
  if (![widthMm,heightMm,gapMm,quantity].every(Number.isFinite) || widthMm<5 || heightMm<5 || gapMm<2 || quantity<1 || quantity>500 || !Number.isInteger(quantity)) throw Error('Invalid dimensions, spacing or quantity.');
  if (!['rectangle','ellipse','arrow'].includes(shape)) throw Error('Unknown cut shape.');
  const safe=20*PT_PER_MM, w=widthMm*PT_PER_MM,h=heightMm*PT_PER_MM,gap=gapMm*PT_PER_MM;
  const left=PROFILE.originXPt+safe, top=PROFILE.originYPt+safe;
  const availableW=PROFILE.frameY*STEP_PT-2*safe, availableH=PROFILE.frameX*STEP_PT-2*safe;
  const cols=Math.floor((availableW+gap)/(w+gap)), rows=Math.floor((availableH+gap)/(h+gap));
  if (cols<1 || rows<1 || quantity>cols*rows) throw Error(`Only ${Math.max(0,cols)*Math.max(0,rows)} fit inside the observed frame. Reduce quantity or dimensions.`);
  const items=[];
  for(let i=0;i<quantity;i++){
    const x=left+(i%cols)*(w+gap),y=top+Math.floor(i/cols)*(h+gap);
    let normalized=shape==='arrow' ? [[0,.25],[.6,.25],[.6,0],[1,.5],[.6,1],[.6,.75],[0,.75],[0,.25]]
       : shape==='ellipse' ? Array.from({length:97},(_,j)=>[.5+.5*Math.cos(2*Math.PI*j/96),.5+.5*Math.sin(2*Math.PI*j/96)])
       : [[0,0],[1,0],[1,1],[0,1],[0,0]];
    if(mirror) normalized=normalized.map(([u,v])=>[1-u,v]);
    const pagePath=normalized.map(([u,v])=>[x+w*u,y+h*v]);
    items.push({x,y,w,h,pagePath,plotPath:pagePath.map(p=>pageToPlot(p))});
  }
  return {items,cols,rows,capacity:cols*rows};
}

// Small asymmetric calibration targets only; fixed frame, no proprietary job-number assumption.
export function calibrationLayout() {
  const items = [
    {x:70,y:70,w:50*PT_PER_MM,h:30*PT_PER_MM,shape:'rectangle'},
    {x:920,y:650,w:35*PT_PER_MM,h:40*PT_PER_MM,shape:'arrow'},
    {x:520,y:390,w:40*PT_PER_MM,h:40*PT_PER_MM,shape:'ellipse'},
  ].map(item=>{
    const {x,y,w,h,shape}=item;
    const norm=shape==='arrow'?[[0,.25],[.6,.25],[.6,0],[1,.5],[.6,1],[.6,.75],[0,.75],[0,.25]]:shape==='ellipse'?Array.from({length:97},(_,i)=>[.5+.5*Math.cos(2*Math.PI*i/96),.5+.5*Math.sin(2*Math.PI*i/96)]):[[0,0],[1,0],[1,1],[0,1],[0,0]];
    const pagePath=norm.map(([u,v])=>[x+w*u,y+h*v]);
    return {...item,pagePath,plotPath:pagePath.map(p=>pageToPlot(p))};
  });
  return {items,capacity:3};
}
