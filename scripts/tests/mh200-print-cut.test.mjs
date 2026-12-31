import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PROFILE,inspectPlt,encodeObservedPlt,plotToPage,pageToPlot,layoutSheet,calibrationLayout,MARK_RECTS} from '../../src/lib/mh200PrintCut.js';
test('exact round trip of observed subset',()=>{
  const source='TC25,11554,16009,1,1,1;SP1;PU10,20;PD10,50;PD20,50;SP0;PU11754,200;!PG;QR=0;SP0;\r\n';
  assert.equal(encodeObservedPlt(inspectPlt(source).paths),source);
});
test('rejects malformed, unknown, and out of frame commands',()=>{
  for (const source of ['IN;','TC25,11554,16009,1,1,1;SP1;PD10,50;SP0;PU11754,200;!PG;QR=0;SP0;','TC25,11554,16009,1,1,1;SP1;PU1,1;PD99999,50;SP0;PU11754,200;!PG;QR=0;SP0;']) assert.throws(()=>inspectPlt(source));
  assert.throws(()=>encodeObservedPlt([[[0,0],[PROFILE.frameX+1,0]]]));
  assert.throws(()=>encodeObservedPlt([[[0,0],[0,1]]],{...PROFILE}));
});
test('page transform is invertible at plot precision; axes exchanged',()=>{
  for (const p of [[0,0],[11554,16009],[873,768],[500,1000]]) assert.deepEqual(pageToPlot(plotToPage(p)),p);
  const [x,y]=plotToPage([40,0]);
  assert.equal(x,PROFILE.originXPt);assert.ok(Math.abs(y-PROFILE.originYPt-72/25.4)<1e-8);
});
test('sheet placement, mirror, capacity guard and calibration path bounds',()=>{
  const job=layoutSheet({widthMm:76.2,heightMm:76.2,quantity:12,gapMm:4,shape:'ellipse'});
  assert.equal(job.items.length,12);assert.equal(inspectPlt(encodeObservedPlt(job.items.map(i=>i.plotPath))).paths.length,12);
  const args={widthMm:50,heightMm:30,quantity:1,shape:'arrow'};
  assert.notDeepEqual(layoutSheet(args).items[0].plotPath,layoutSheet({...args,mirror:true}).items[0].plotPath);
  assert.throws(()=>layoutSheet({...args,quantity:500}));
  assert.throws(()=>layoutSheet({...args,widthMm:NaN}));
  assert.equal(inspectPlt(encodeObservedPlt(calibrationLayout().items.map(i=>i.plotPath))).paths.length,3);
  assert.equal(MARK_RECTS.length,14);
});
