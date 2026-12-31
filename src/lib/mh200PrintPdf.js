import {PDFDocument,rgb} from 'pdf-lib';
import {PROFILE,MARK_RECTS,MARK_TRIANGLE} from './mh200PrintCut.js';

export async function makeObservedFramePdf(layout, artwork=null, calibration=false, mirror=false) {
  const pdf=await PDFDocument.create();
  const page=pdf.addPage([PROFILE.pageWidthPt,PROFILE.pageHeightPt]);
  const black=rgb(0,0,0), ink=rgb(.15,.25,.35);
  const H=PROFILE.pageHeightPt;
  for (const [x,y,width,height] of MARK_RECTS) page.drawRectangle({x,y:H-y-height,width,height,color:black});
  // pdf-lib's SVG path uses a downward-positive direction at the specified origin.
  page.drawSvgPath('M '+MARK_TRIANGLE.map(p=>p.join(' ')).join(' L ')+' Z',{x:0,y:H,color:black});
  let embedded;
  if (artwork) {
    if (!(artwork.bytes instanceof Uint8Array) || artwork.bytes.length>24*1024*1024) throw Error('Image exceeds local file limit.');
    embedded=artwork.type==='image/png'?await pdf.embedPng(artwork.bytes):
      artwork.type==='image/jpeg'?await pdf.embedJpg(artwork.bytes):null;
    if(!embedded) throw Error('Use a PNG or JPEG image.');
  }
  for(const item of layout.items){
    if(calibration || !embedded){
      for(let j=1;j<item.pagePath.length;j++){
        const [x1,y1]=item.pagePath[j-1],[x2,y2]=item.pagePath[j];
        page.drawLine({start:{x:x1,y:H-y1},end:{x:x2,y:H-y2},color:ink,thickness:.5});
      }
      page.drawLine({start:{x:item.x+item.w/2-3,y:H-item.y-item.h/2},end:{x:item.x+item.w/2+3,y:H-item.y-item.h/2},color:ink,thickness:.5});
      page.drawLine({start:{x:item.x+item.w/2,y:H-item.y-item.h/2-3},end:{x:item.x+item.w/2,y:H-item.y-item.h/2+3},color:ink,thickness:.5});
    } else {
      // Fit without stretching or silently cropping artwork. Mirror raster and cut axes together.
      const scale=Math.min(item.w/embedded.width,item.h/embedded.height);
      const w=embedded.width*scale, h=embedded.height*scale;
      const left=item.x+(item.w-w)/2;
      page.drawImage(embedded,{x:mirror?left+w:left,y:H-item.y-(item.h+h)/2,width:mirror?-w:w,height:h});
    }
  }
  pdf.setTitle(calibration?'MH200 calibration candidate - not production certified':'MH200 paired print candidate - not production certified');
  return pdf.save();
}
