// Draws a Brands or Sports design on a canvas. A port of the developer's art.js: the drawing code below is
// copied from it unchanged (docs/ui/graphics-studio-parity/port-tools/port_art.py wrote this file and added
// only the types), so every template comes out pixel for pixel as in the original. Don't tidy it by hand:
// a changed number or a reordered call changes the artwork. Change the look in the port tool's source, or
// replace this module, when the studio gets its own designs.
//
// Coordinates use a 1000-unit column. Text is width fitted inside its own box. Drawing returns the hit areas
// for editing on the canvas and never changes the design.
/* eslint-disable @typescript-eslint/no-unused-vars, prefer-const -- the developer's code, kept line for line */

import { Catalog as C } from "@/utils/graphics-studio/catalog";
import { BrandQR } from "@/utils/graphics-studio/qr";
import type { Design, FormatKey } from "@/utils/graphics-studio/types";

type SizeKey = Exclude<FormatKey, "phone">;
type Paint = string | CanvasGradient | CanvasPattern;

// An image, video frame or canvas to draw from.
export interface Picture {
  width: number;
  height: number;
  naturalWidth?: number;
  naturalHeight?: number;
  videoWidth?: number;
  videoHeight?: number;
}

// What a design is drawn with: its logos and media, and the sample photo sheets.
export interface ArtAssets {
  logo?: Picture | null;
  opp?: Picture | null;
  sponsor?: Picture | null;
  media?: Picture | null;
  // Sports sample photos: two 2×2 sheets.
  sheets?: Picture[];
  // Brand sample photos: four 4×3 sheets.
  brandSheets?: Picture[];
}

export interface DrawOptions {
  // No film grain.
  flat?: boolean;
}

// A part of the drawing that can be clicked to edit `key`; x, y, w, h are fractions of the canvas.
export interface HitZone {
  key: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface TextOptions {
  raw?: boolean;
  upper?: boolean;
  lower?: boolean;
  align?: string;
  tracking?: number;
  stretch?: number;
  squeeze?: number;
  skew?: number;
  join?: CanvasLineJoin;
  shadow?: string | null;
  outline?: string;
  stroke?: number;
  hollow?: boolean;
  key?: string;
}

interface ScoreOptions {
  align?: string;
  rows?: boolean;
  first?: string;
  second?: string;
  face?: string;
  slash?: boolean;
}

const faces: Record<string,string>={block:'DSBlock',narrow:'DSNarrow',speed:'DSSpeed',bold:'DSBold',script:'DSScript',serif:'DSSerif',ui:'DSUI',geo:'DSGeo',book:'DSBook'};
const white='#ffffff',black='#101116';
const clamp=(v: number,a: number,b: number)=>Math.max(a,Math.min(b,v));
const rgb=(h: string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const alpha=(h: string,a: number)=>'rgba('+rgb(h).join(',')+','+clamp(a,0,1)+')';
const mix=(a: string,b: string,t: number)=>'#'+rgb(a).map((n,i)=>Math.round(n*(1-t)+rgb(b)[i]*t).toString(16).padStart(2,'0')).join('');
const lum=(h: string)=>rgb(h).map(n=>n/255).map(n=>n<=0.04045?n/12.92:Math.pow((n+.055)/1.055,2.4)).reduce((s,v,i)=>s+[.2126,.7152,.0722][i]*v,0);
const ratio=(a: string,b: string)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
const on=(bg: string,pref?: string,min=3.5): string=>pref&&ratio(bg,pref)>=min?pref:lum(bg)>.18?black:white;
const HFonts=['speed','bold','block','speed','narrow','narrow','block','speed'];
const textures=new Map<string,HTMLCanvasElement>();
function draw(canvas: HTMLCanvasElement,d: Design,asset: ArtAssets={},opts: DrawOptions={}): HitZone[]{
 const {k,p,brand:b,text:t,sponsor:sp,media:m}=d;
 const [,w,h]=C.sizes[d.format as SizeKey],ctx=canvas.getContext('2d') as CanvasRenderingContext2D;
 const wide=d.format==='wide',story=d.format==='story',square=d.format==='square',sched=C.schedule(k);
 const W=wide?1777.77778:1000,T=1000*h/(wide?h:w),scale=canvas.width/W;
 const hits: HitZone[]=[],P=b.primary,S=b.secondary,A=b.accent,D=mix(S,'#030407',lum(S)>.09?.78:.27),L=mix(A,'#ffffff',lum(A)<.50?.91:.08);
 const bright=on(D,P,2.9)===P?P:mix(P,white,.56),ink=on(L,P,3.2)===P?P:mix(P,black,.6);
 const sponsor=d.kind!=='brand'&&sp.enabled&&(sp.name.trim()||sp.logo), foot=sponsor?(wide?96:square?84:story?127:96):0,H=T-foot;
 const head=d.font==='pack'?HFonts[p]:d.font;
 const y=(f: number)=>H*f;
 const unit=clamp(H/1250,.78,1.2);
 const c=ctx;
 c.save(); c.scale(scale,scale);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 function zone(key: string|undefined,x: number,y: number,w: number,h: number){if(key)hits.push({key,x:x/W,y:y/T,w:w/W,h:h/T})}
 function rect(x: number,y: number,w: number,h: number,col: Paint){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function path(xys: number[][]){c.beginPath();xys.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath()}
 function poly(points: number[][],col: string){path(points);c.fillStyle=col;c.fill()}
 function line(a: number,b: number,x: number,y: number,col=white,r=2){c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=col;c.lineWidth=r;c.stroke()}
 function box(a: number,b: number,w: number,h: number,col: string,r=2){c.strokeStyle=col;c.lineWidth=r;c.strokeRect(a,b,w,h)}
 function ellipse(x: number,y: number,w: number,h: number,col: string,stroke=0){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);if(stroke){c.strokeStyle=col;c.lineWidth=stroke;c.stroke()}else{c.fillStyle=col;c.fill()}}
 function rot(x: number,y: number,angle: number,fn: ()=>void){c.save();c.translate(x,y);c.rotate(angle*Math.PI/180);c.translate(-x,-y);fn();c.restore()}
 function grad(x: number,y: number,w: number,h: number,col: string,a: number,z: number,hor=false){let g=c.createLinearGradient(x,y,hor?x+w:x,hor?y:y+h);g.addColorStop(0,alpha(col,a));g.addColorStop(1,alpha(col,z));rect(x,y,w,h,g)}
 function grain(amount=.10){
  if(opts.flat)return;
  const id=String(amount);
  if(!textures.has(id)){
   const m=document.createElement('canvas');m.width=m.height=200;
   const mc=m.getContext('2d') as CanvasRenderingContext2D,f=mc.createImageData(200,200);let seed=91;
   for(let i=0;i<f.data.length;i+=4){seed=seed*16807%2147483647;let v=seed/2147483647;f.data[i]=f.data[i+1]=f.data[i+2]=v>.5?255:0;f.data[i+3]=Math.round(Math.abs(v-.5)*2*255*amount)}
   mc.putImageData(f,0,0);textures.set(id,m);
  }
  c.save();c.scale(1.45,1.45);rect(0,0,W,H,c.createPattern(textures.get(id) as HTMLCanvasElement,'repeat') as CanvasPattern);c.restore()
 }
 function labelText(val: unknown,x: number,cy: number,max: number,cap: number,col: string,face='bold',o: TextOptions={}){
  let str=String(val??'').trim(); if(!str||max<=1)return 0;
  if(o.raw!==true&&(o.upper===true||(!o.lower&&face!=='script'&&face!=='serif'&&d.caseStyle!=='typed')))str=str.toUpperCase();
  const al=o.align||'center';
  c.save();c.font='150px '+faces[face]+', Arial, sans-serif';c.textBaseline='alphabetic';c.textAlign='left';
  const mt=c.measureText(str),ref=c.measureText('H'),asc=ref.actualBoundingBoxAscent||105;
  const tr=o.tracking||0;const chars=Array.from(str);
  const cyOffset=(mt.actualBoundingBoxAscent-mt.actualBoundingBoxDescent)/2;
  const sy=cap/asc, raw=mt.width||1;
  let sx=Math.min(sy*(o.stretch||1),(max-Math.min(max*.2,(chars.length-1)*tr))/raw);
  const sy2=Math.min(sy,sx*(o.squeeze||1.35)),tz=Math.min(tr,max*.2/(chars.length||1));
  const len=raw*sx+tz*(chars.length-1);
  const origin=x-(al==='center'?len/2:al==='right'?len:0);
  const dx=o.skew||0;
  c.translate(origin,cy);c.transform(sx,0,sy2*dx,sy2,0,0);
  c.fillStyle=col;c.lineJoin=o.join||'round';
  if(o.shadow){c.shadowColor=o.shadow;c.shadowOffsetX=2*scale;c.shadowOffsetY=4*scale;c.shadowBlur=12*scale}
  if(o.outline){c.strokeStyle=o.outline;c.lineWidth=(o.stroke||3)/sx}
  let cx=0;
  function print(z: string){if(o.outline)c.strokeText(z,cx,cyOffset);if(!o.hollow)c.fillText(z,cx,cyOffset)}
  if(!tz)print(str);else for(let ch of chars){print(ch);cx+=c.measureText(ch).width+tz/sx}
  c.restore();zone(o.key,origin-5,cy-Math.max(cap*.65,18),len+10,Math.max(cap*1.32,36));return len;
 }
 const txt=labelText;
 function wrap(str: string,x: number,cy: number,width: number,cap: number,col: string,opts: TextOptions={}){
  str=String(str||'');let rows=[str];
  if(str.length>Math.floor(width/(cap*.78))&&str.includes(' ')){let split=str.split(/\s+/),mid=1;
   for(let j=2;j<split.length;j++)if(Math.abs(split.slice(0,j).join(' ').length-str.length/2)<Math.abs(split.slice(0,mid).join(' ').length-str.length/2))mid=j;
   rows=[split.slice(0,mid).join(' '),split.slice(mid).join(' ')]}
  rows.forEach((r,i)=>txt(r,x,cy+(i-(rows.length-1)/2)*cap*1.65,width,cap,col,'ui',{raw:true,...opts}))
 }
 function fitImage(im: Picture|null|undefined,x: number,cy: number,w: number,h: number){
  if(!im)return;let iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;
  let f=Math.min(w/iw,h/ih);if(!isFinite(f))return;
  c.drawImage(im as CanvasImageSource,x-iw*f/2,cy-ih*f/2,iw*f,ih*f)
 }
 function crest(x: number,cy: number,size: number,bg: string,opp=false){
  let im=opp?asset.opp:asset.logo;
  if(im){fitImage(im,x,cy,size*1.32,size);zone(opp?'opponentLogo':'brand.logo',x-size*.65,cy-size*.50,1.3*size,size);return}
  let letter=opp?(t.opponent||'?').slice(0,1):b.mark;
  if(!letter)return;
  let base=on(bg,opp?L:P,3.2),fill=opp?on(base,S):on(base,A,2.7);
  let u=size/100;
  c.save();c.translate(x,cy);c.scale(u,u);
  let shield=[[-44,-42],[0,-50],[44,-42],[40,13],[28,31],[0,50],[-28,31],[-40,13]];
  poly(shield,base);c.scale(.904,.894);poly(shield,fill);c.scale(.926,.92);poly(shield,base);
  txt(letter,0,-3,70,58,fill,'bold',{skew:-.1,outline:fill,stroke:2});c.restore();
  zone(opp?'opponentLogo':'brand.logo',x-size/2,cy-size/2,size,size)
 }
 function stars(x: number,cy: number,r: number,color: string,n=5,inner=.47){
  const ar=[];for(let i=0;i<n*2;i++){let a=Math.PI*i/n-Math.PI/2,z=i%2?r*inner:r;ar.push([x+z*Math.cos(a),cy+z*Math.sin(a)])}poly(ar,color)
 }
 function slashes(x: number,cy: number,length: number,height: number,col: string,count=3){
  for(let i=0;i<count;i++){let a=x+i*length*1.6;poly([[a,cy+height/2],[a+length,cy+height/2],[a+length+height*.45,cy-height/2],[a+height*.45,cy-height/2]],col)}
 }
 function dots(x: number,y0: number,w: number,h: number,ink: string,step=17,r=2.6){
  c.beginPath();for(let j=0;j<h;j+=step)for(let i=0;i<w;i+=step){let a=r*(1-j/h*.85);c.moveTo(x+i+a,y0+j);c.arc(x+i,y0+j,a,0,Math.PI*2)}
  c.fillStyle=ink;c.fill()
 }
 function picture(x: number,y0: number,w: number,h: number,bg=D,force=false){
  c.save();c.beginPath();c.rect(x,y0,w,h);c.clip();rect(x,y0,w,h,bg);
  let im=m.src?asset.media:d.kind==="brand"?asset.brandSheets?.[Math.floor(m.photo/12)]:asset.sheets?.[m.photo<4?0:1];
  if((force||m.mode==='photo')&&im){
   let iw=im.videoWidth||im.naturalWidth||im.width,ih=im.videoHeight||im.naturalHeight||im.height,X=0,Y=0;
   if(!m.src&&d.kind==="brand"){iw/=4;ih/=3;X=(m.photo%4)*iw+3;Y=(Math.floor(m.photo/4)%3)*ih+3;iw-=6;ih-=6}else if(!m.src){iw/=2;ih/=2;X=(m.photo%2)*iw+2;Y=(Math.floor(m.photo/2)%2)*ih+2;iw-=4;ih-=4}
   if(iw&&ih){
    let f=Math.max(w/iw,h/ih)*m.zoom/100;
    const bw=w/f,bh=h/f;
    if(m.mono)c.filter='grayscale(100%)';
    c.drawImage(im as CanvasImageSource,X+(iw-bw)*m.x/100,Y+(ih-bh)*m.y/100,bw,bh,x,y0,w,h);c.filter='none';
    if(m.tint>0)rect(x,y0,w,h,alpha(P,m.tint/100))
   }
  }else{
   for(let i=-h;i<w;i+=62)line(x+i,y0+h,x+i+h,y0,alpha(on(bg),.055),21);
   let color=on(bg,A);for(let j=1;j<8;j++)ellipse(x+w/2,y0+h*.45,w*.10+j*22,w*.10+j*22,alpha(color,.17),2.5);
   crest(x+w/2,y0+h*.43,Math.min(h*.61,w*.47),bg);
  }
  c.restore();zone('media',x,y0,w,h)
 }
 function header(bg: string,cy=70*unit,edge=53,size=80*unit,fg=on(bg,L),right=t.sport){
  crest(edge+size*.60,cy,size,bg);
  const x=edge+size*1.42;
  txt(b.school,x,cy-size*.15,430,size*.30,fg,'bold',{align:'left',tracking:2,key:'brand.school'});
  txt(b.team,x,cy+size*.23,423,size*.198,fg,'bold',{align:'left',tracking:3.8,key:'brand.team'});
  txt(right,W-edge,cy,335,size*.27,fg,'bold',{align:'right',tracking:3,key:'text.sport'})
 }
 function lowerInfo(cx: number,cy: number,width: number,titleCol: string,sub: string,bg: string,mode='center',cap=42){
  const o={align:mode}, left=mode==='left';
  if(k===0){
   let label=b.team+'  '+t.versus+'  '+t.opponent;
   let q=cy+cap*1.60;
   txt(label,cx,cy,width,cap,titleCol,'narrow',{...o,tracking:1.1,key:'text.opponent'});
   txt([t.date,t.time,t.venue].filter(Boolean).join('   •   '),cx,q,width,cap*.50,sub,'bold',{...o,tracking:1.2,key:'text.date'})
  }else if(k===5||k===6){
   txt(k===5?t.position:t.college,cx,cy,width,cap*.90,titleCol,'narrow',{...o,tracking:1.2,key:k===5?'text.position':'text.college'});
   txt(k===5?t.stats:[t.year,t.position].filter(Boolean).join('    /    '),cx,cy+cap*1.53,width,cap*.46,sub,'bold',{...o,tracking:2.1,key:k===5?'text.stats':'text.year'})
  }else if(k===7){
   txt([t.date,t.time,t.venue].filter(Boolean).join('   /   '),cx,cy,width,cap*.77,titleCol,'narrow',{...o,tracking:1.2,key:'text.date'});
   wrap(t.body,cx,cy+cap*1.48,width,cap*.48,sub,{...o,key:'text.body'})
  }
 }
 function scores(x: number,cy: number,w: number,h: number,fg: string,accent: string,bg: string,opts: ScoreOptions={}){
  const o=opts.align||'center';
  if(opts.rows){
   [0,1].forEach(i=>{
    let yy=cy+(i-.5)*h*.39;
    let bg0=(i?opts.second:opts.first) as string,txtc=on(bg0,i?fg:accent);
    rect(x,yy-h*.179,w,h*.36,bg0);crest(x+w*.11,yy,h*.245,bg0,!!i);
    txt(i?t.opponent:b.team,x+w*.21,yy,w*.45,h*.125,txtc,'narrow',{align:'left',key:i?'text.opponent':'brand.team'});
    txt(i?t.theirs:t.ours,x+w*.946,yy,w*.254,h*.22,txtc,'block',{align:'right',key:i?'text.theirs':'text.ours'})
   })
  }else{
   for(let i=0;i<2;i++){
    let center=x+w*(i?.764:.236),ys=cy-h*.061;
    let name=i?t.opponent:b.team,lc=i?fg:accent;
    txt(i?t.theirs:t.ours,center,ys,w*.425,h*.47,lc,opts.face||head,{key:i?'text.theirs':'text.ours',stretch:1.15});
    if(asset.opp||asset.logo){
     crest(center-w*.164,cy+h*.29,h*.156,bg,!!i);
     txt(name,center+w*.057,cy+h*.29,w*.29,h*.081,fg,'bold',{key:i?'text.opponent':'brand.team'});
    }else txt(name,center,cy+h*.29,w*.405,h*.078,fg,'bold',{tracking:2.3,key:i?'text.opponent':'brand.team'})
   }
   if(opts.slash)line(x+w*.482,cy+h*.07,x+w*.518,cy-h*.19,fg,6);
   else rect(x+w*.462,cy-h*.081,w*.076,h*.038,fg)
  }
  txt(t.note,x+w*.5,cy+h*.501,w,h*.057,fg,'bold',{tracking:2.5,key:'text.note'})
 }
 function ribbon(str: string,x: number,cy: number,w: number,h: number,bg: string,fg: string,key='text.title',face='bold',tracking=2,slant=0){
  poly([[x-w/2+slant,cy-h/2],[x+w/2+slant,cy-h/2],[x+w/2-slant,cy+h/2],[x-w/2-slant,cy+h/2]],bg);
  txt(str,x,cy,w*.92,h*.46,fg,face,{key,tracking})
 }
 const subject=k===5||k===6,main=subject?t.athlete:t.title,key=subject?'text.athlete':'text.title';
 function nameplate(x: number,cy: number,w: number,cap: number,col: string,f=head,more: TextOptions={}){txt(main,x,cy,w,cap,col,f,{key,stretch:1.05,...more})}
 function awardLine(x: number,cy: number,w: number,h: number,co: string,face='script',opts: TextOptions={}){txt(t.title,x,cy,w,h,co,face,{key:'text.title',...opts})}
 function badgeLine(x: number,cy: number,width: number,col: string){
  const q=[b.school,b.team].filter(Boolean).join(' ');
  txt(q,x,cy,width,27*unit,col,'bold',{tracking:2,key:'brand.school'})
 }
 function smallSport(x: number,cy: number,width: number,col: string){txt(t.sport,x,cy,width,21*unit,col,'bold',{key:'text.sport',tracking:3})}

 function afterburn(){
  rect(0,0,W,H,D);picture(0,0,W,y(.77));
  grad(0,0,W,y(.2),D,.78,0);grad(0,y(.32),W,y(.45),D,0,1);
  grad(0,y(.765),W,y(.235),D,.2,0);
  dots(0,y(.5),W,y(.32),alpha(bright,.26),14,3.1);
  slashes(52,y(.465),14,74,bright,3);
  header(D,y(.069),51,79*unit,L);
  line(54,y(.125),946,y(.125),alpha(white,.36),1.5);
  if(k===1){
   ribbon(t.title,500,y(.515),650,y(.079),P,on(P,L),'text.title','bold',4,16);
   scores(65,y(.755),870,y(.355),white,bright,D,{face:'block',slash:true})
  }else{
   if(subject)rot(495,y(.54),-4,()=>awardLine(495,y(.545),780,y(.065),L,'script',{shadow:D}));
   rot(500,y(.686),-6,()=>{
    const under=y(.789);
    for(let i=0;i<4;i++)line(0,under+i*8,1000,under+i*8,i===0?P:alpha(P,.6-i*.1),i?2:7);
    if(k===0&&t.title.toLowerCase()==='game day'&&d.caseStyle!=='typed'){
     txt('GAME',556,y(.674),497,y(.168),white,head,{align:'right',stretch:1.35,key:'text.title',outline:white,stroke:3});
     txt('DAY',579,y(.674),375,y(.168),bright,head,{align:'left',stretch:1.33,key:'text.title',outline:bright,stroke:3})
    }else nameplate(500,y(.674),890,y(.143),white,head,{outline:white,stroke:2})
   });
   lowerInfo(500,y(.867),886,white,bright,D,'center',y(.047));
  }
  rect(0,H-10,W,10,P);grain(.065)
 }
 function courtside(){
  const base=mix(P,D,lum(P)>.55?.48:.09),fg=on(base,L),fg2=on(base,A);
  rect(0,0,W,H,base);
  for(let i=0;i<9;i++)ellipse(498,y(.432),408+i*29,408+i*29,alpha(fg,.19-i*.018),2);
  dots(0,0,W,y(.38),alpha(fg,.24),18,3.4);
  const rr=Math.min(397,y(.286)),mid=y(.413);
  ellipse(500,mid,rr+14,rr+14,fg,3);
  c.save();c.beginPath();c.arc(500,mid,rr,0,Math.PI*2);c.clip();picture(500-rr,mid-rr,rr*2,rr*2,base);c.restore();
  for(let i=0;i<2;i++){stars(i?852:147,y(i?.244:.45),36,fg,4,.26);stars(i?902:97,y(i?.202:.491),13,fg,4,.26)}
  grad(0,y(.45),W,y(.22),base,0,1);rect(0,y(.667),W,y(.333),base);
  crest(90,y(.074),83*unit,base);txt(k!==0?b.school+' '+b.team:b.school,152,y(.073),341,24*unit,fg,'bold',{align:'left',tracking:1.5,key:'brand.school'});
  txt(t.sport,948,y(.073),334,23*unit,fg,'bold',{align:'right',tracking:1.6,key:'text.sport'});
  if(k===1){
   txt(t.title,500,y(.555),898,y(.097),fg,head,{key:'text.title',skew:-.15,outline:base,stroke:9,shadow:alpha(D,.4),squeeze:1.5});
   rect(0,y(.64),W,y(.36),L);rect(0,y(.64),W,8,D);
   scores(78,y(.794),844,y(.318),D,ink,L,{face:'narrow'})
  }else{
   if(subject)ribbon(t.title,500,y(.539),720,y(.075),L,ink,'text.title','speed',1,14);
   nameplate(500,y(.687),894,y(.13),fg,head,{skew:-.125,outline:fg,stroke:2,squeeze:1.55});
   line(78,y(.79),922,y(.79),fg,3);
   lowerInfo(500,y(.854),880,fg,fg2,base,'center',y(.05));
   
  }
  grain(.057)
 }
 function paperFrame(){
  rect(0,0,W,H,L);box(25,24,W-50,H-48,ink,4);box(35,34,W-70,H-68,ink,1.4);
  for(let i of [0,1]){rect(0+i*(W-14),0,14,H,P);rect(i*(W-19),0,19,H,alpha(S,.2))}
 }
 function heritage(){
  paperFrame();const edge=81;
  crest(500,y(.088),94*unit,L);
  txt(b.school,edge,y(.084),350,24*unit,ink,'bold',{key:'brand.school',tracking:3,align:'left'});
  txt(t.sport,1000-edge,y(.084),350,24*unit,ink,'bold',{key:'text.sport',tracking:3,align:'right'});
  line(78,y(.145),922,y(.145),ink,3);
  const a=354,bb=y(.192),center=y(.38);
  ellipse(500,center,a+13,bb+12,ink,4);
  c.save();c.beginPath();c.ellipse(500,center,a,bb,0,0,Math.PI*2);c.clip();picture(500-a,center-bb,2*a,2*bb,D);c.restore();
  stars(100,y(.37),25,ink);stars(900,y(.37),25,ink);
  if(k===1){
   ribbon(t.title,500,y(.574),706,y(.08),P,on(P,L),'text.title','narrow',5);
   scores(94,y(.769),812,y(.31),D,ink,L,{face:'block',slash:true})
  }else{
   if(subject)rot(500,y(.58),-5,()=>awardLine(500,y(.56),658,y(.054),ink,'script',{outline:L,stroke:11}));
   nameplate(500,y(.69),830,y(.12),ink,head,{stretch:1.4});
   line(100,y(.783),900,y(.783),ink,2);
   lowerInfo(500,y(.836),828,D,ink,L,'center',y(.044));
   if(k!==0){txt(b.team,500,y(.148),310,24*unit,ink,'bold',{tracking:3,key:'brand.team',outline:L,stroke:14})}
  }
  grain(.067)
 }
 function flash(){
  rect(0,0,W,H,D);grad(0,0,W,H,P,.93,.1);
  const lit=on(D,A,4.2),brightPink=on(mix(P,D,.6),A,3.2);
  for(let x=-500;x<W;x+=80)line(x+H*.35,0,x,H,alpha(white,.14),1);
  for(let i=0;i<=30;i++)line(0,i*72,1000,i*72-68,alpha(white,.12),1);
  for(let i=0;i<11;i++)rot(526,y(.45),-27,()=>ellipse(526,y(.45),763-i*8,210+i*10,alpha(lit,.4),2));
  rot(500,y(.406),6,()=>{
    rect(174,y(.119),687,y(.589),P);
    rect(140,y(.129),703,y(.57),white);
    picture(155,y(.129)+15,673,y(.57)-30,D)
  });
  grad(0,y(.53),W,y(.24),D,0,.96);rect(0,y(.77),W,y(.23),D);
  stars(845,y(.25),94,lit,11,.4);stars(845,y(.25),41,D,4,.23);
  stars(111,y(.468),58,white,4,.21);stars(68,y(.525),22,lit,4,.24);
  rect(0,0,W,y(.099),alpha(D,.8));
  header(D,y(.05),46,74*unit,white);
  if(k===1){
   rot(500,y(.55),-6,()=>ribbon(t.title,500,y(.55),750,y(.111),lit,on(lit,D),'text.title','speed',0,22));
   scores(62,y(.769),876,y(.335),white,lit,D,{slash:true})
  }else{
   rot(500,y(.637),-7,()=>{
    if(subject)awardLine(480,y(.551),782,y(.073),lit,'script',{outline:D,stroke:8,shadow:D});
    nameplate(500,y(.687),885,y(.13),white,head,{squeeze:1.5,outline:D,stroke:8,shadow:D});
    poly([[285,y(.771)],[904,y(.76)],[756,y(.779)],[292,y(.789)]],lit)
   });
   lowerInfo(500,y(.871),898,lit,white,D,'center',y(.041))
  }
  grain(.072)
 }
 function letterman(){
  rect(0,0,W,H,L);
  for(let x=8;x<1020;x+=43)line(x,0,x,H,alpha(ink,.12),2);
  rect(46,0,10,H,ink);rect(28,0,5,H,ink);rect(944,0,10,H,ink);rect(967,0,5,H,ink);
  crest(500,y(.075),98*unit,L);
  txt(k!==0?b.school+' '+b.team:b.school,260,y(.073),324,23*unit,ink,'bold',{key:'brand.school',tracking:3});
  smallSport(740,y(.073),330,ink);
  box(91,y(.138),818,y(.47),ink,4);
  picture(103,y(.138)+12,794,y(.47)-24,D);
  rect(0,y(.635),1000,y(.365),L);rect(0,H-14,W,14,P);
  for(let i=-2;i<=2;i++){stars(500+i*37,y(.953),12,ink)}
  if(k===1){
   rot(500,y(.558),-6,()=>awardLine(500,y(.558),858,y(.115),L,head,{outline:ink,stroke:14,shadow:D}));
   scores(83,y(.769),834,y(.29),D,ink,L,{face:'narrow'})
  }else{
   if(subject){
    rot(500,y(.547),-6,()=>awardLine(500,y(.534),864,y(.103),L,'script',{outline:ink,stroke:15,shadow:D}));
    nameplate(500,y(.69),865,y(.087),ink,head,{stretch:1.19})
   }else{
    nameplate(500,y(.617),861,y(.132),ink,head,{outline:L,stroke:16,stretch:1.09})
   }
   lowerInfo(500,y(.805),853,D,ink,L,'center',y(.041));
  }
  grain(.068)
 }
 function breakaway(){
  let fg=on(P,D),lc=on(P,L);
  rect(0,0,W,H,P);dots(0,0,1000,y(.56),alpha(fg,.42),16,4.8);
  c.save();path([[0,0],[1000,0],[1000,y(.47)],[0,y(.61)]]);c.clip();
  picture(0,0,1000,y(.61),D);grad(0,0,W,y(.2),D,.85,0);c.restore();
  poly([[0,y(.579)],[1000,y(.444)],[1000,y(.474)],[0,y(.609)]],D);
  header(D,y(.068),50,77*unit,white);
  if(k===1){
   rot(500,y(.505),-8,()=>ribbon(t.title,500,y(.506),776,y(.105),D,white,'text.title','speed',1,15));
   scores(52,y(.764),896,y(.34),fg,fg,P,{rows:true,first:D,second:L});
  }else{
   rot(500,y(.615),-9,()=>{
    if(subject)ribbon(t.title,500,y(.497),670,y(.071),L,ink,'text.title','bold',1.5);
    nameplate(500,y(.637),888,y(.154),fg,head,{stretch:1.44,skew:-.11,outline:fg,stroke:3})
   });
   rect(0,y(.79),W,y(.21),D);slashes(40,y(.789),16,y(.041),P,4);
   lowerInfo(500,y(.852),880,bright,white,D,'center',y(.054))
  }
  grain(.07)
 }
 function press(){
  rect(0,0,W,H,D);rect(33,0,934,H,L);
  rect(61,y(.037),878,y(.93),P);picture(61,y(.037),878,y(.544),D);
  grad(61,y(.26),878,y(.324),P,0,.72);
  rect(61,y(.037),105,y(.544),P);rot(114,y(.308),-90,()=>txt(t.sport,114,y(.308),y(.48),36,on(P,L),'bold',{tracking:5,key:'text.sport'}));
  crest(850,y(.113),94*unit,D);rect(61,y(.58),878,y(.387),P);
  const fg=on(P,L),base=on(P,D);
  if(k===1){
   ribbon(t.title,500,y(.57),878,y(.128),D,L,'text.title',head,5);
   scores(87,y(.77),826,y(.257),fg,fg,P,{face:'block',slash:true})
  }else{
   if(subject)ribbon(t.title,493,y(.507),654,y(.068),L,ink,'text.title','bold',2);
   nameplate(500,y(.65),813,y(.142),fg,head,{stretch:1.35});
   line(98,y(.751),902,y(.751),fg,4);lowerInfo(500,y(.801),805,fg,on(P,L,4.4),P,'center',y(.046))
  }
  rect(61,y(.924),878,y(.044),D);txt(b.school+' '+b.team,500,y(.946),810,y(.017),white,'bold',{key:'brand.school',tracking:5});grain(.105)
 }
 function tidal(){
  const glow=on(D,P,3.7);
  rect(0,0,W,H,D);picture(0,0,W,y(.632),D);grad(0,0,W,y(.24),D,.93,0);grad(0,y(.29),W,y(.345),D,0,1);header(D,y(.074),58,85*unit,L);
  for(let j=0;j<17;j++){
    c.beginPath();c.moveTo(-10,y(.40)+j*10);c.bezierCurveTo(280,y(.72)+j*2,720,y(.28)+j*5,1010,y(.58)+j*12);
    c.strokeStyle=alpha(glow,.96-j*.042);c.lineWidth=j===0?6:2;c.stroke()
  }
  if(k===1){
   txt(t.title,500,y(.557),812,y(.097),white,head,{outline:D,stroke:7,key:'text.title'});
   scores(55,y(.774),890,y(.355),white,glow,D,{rows:true,first:P,second:mix(L,D,.8)})
  }else{
   if(subject)ribbon(t.title,500,y(.534),660,y(.062),P,on(P,D),'text.title','bold',3);
   nameplate(500,y(.678),885,y(.135),white,head,{stretch:1.25});
   ribbon(k===0?t.venue:k===5?t.position:k===6?t.college:t.venue,500,y(.797),834,y(.058),P,on(P,D),k===5?'text.position':k===6?'text.college':'text.venue','bold',2,12);
   if(k===0){
    txt(b.team+'  '+t.versus+'  '+t.opponent,500,y(.88),866,y(.042),white,'narrow',{key:'text.opponent'});
    txt([t.date,t.time].join('    /    '),500,y(.95),861,y(.023),glow,'bold',{tracking:3,key:'text.date'})
   }else if(k===7){
    txt([t.date,t.time].join('    /    '),500,y(.875),842,y(.039),white,'narrow',{key:'text.date'});
    wrap(t.body,500,y(.945),859,y(.023),glow,{key:'text.body'})
   }else{txt(k===5?t.stats:t.year+'    /    '+t.position,500,y(.907),880,y(.027),white,'bold',{key:k===5?'text.stats':'text.year',tracking:1})}
  }
  grain(.06)
 }
 function gridRows(x: number,top: number,width: number,bottom: number,bg: string,fg: string,ac: string){
  const cap=C.capacity(k), total=Math.ceil(d.rows.length/cap),page=Math.max(0,Math.min(total-1,d.page||0));
  const rows=d.rows.slice(page*cap,(page+1)*cap),count=Math.max(rows.length,Math.min(4,cap));
  const h=(bottom-top)/count;
  const type=[0,1,2,3,4,5,6,7][p];
  if(!rows.length){txt('Add an event',x+width/2,(top+bottom)/2,width,40,fg,'bold',{key:'rows'});return}
  for(let i=0;i<rows.length;i++){
   const row=rows[i], yy=top+i*h,mid=yy+h/2,kt='rows.'+(page*cap+i);
   let left=.017,first=ac,primary=fg,end=fg,n=1;
   if([1,3,5,7].includes(type)){
    const rb=type===1?(i%2?mix(P,L,.14):L):type===3?mix(D,P,i%2?.25:.48):type===7?mix(D,P,.16):D;
    const skew=type===3?13:0;
    poly([[x+skew,yy+3],[x+width,yy+3],[x+width-skew,yy+h-3],[x,yy+h-3]],rb);
    first=on(rb,ac,4.3);primary=on(rb,fg,4.3);end=on(rb,fg,4.3);left=.032;
    if(type===7||type===5){rect(x,yy+3,width*.231,h-6,type===5?L:P);first=on(type===5?L:P,D)}
   }else{
    if(type===4&&!(i%2))rect(x,yy,width,h,alpha(ink,.075));
    line(x,yy,x+width,yy,alpha(fg,.59),type===2?2:1.5);
    if(i===rows.length-1)line(x,yy+h,x+width,yy+h,alpha(fg,.59),2);
    if(type===6||type===0){rect(x,yy+h*.13,width*.214,h*.74,type===0?P:D);first=on(type===0?P:D,L)}
   }
   const size=Math.min(h*(k===4?.454:.39),wide?39:49),label=Math.min(h*(k===4?.385:.316),wide?28:31),right=Math.min(h*(k===4?.34:.29),wide?25:29);
   const o={key:kt};
   txt(row[0],x+width*.116,mid,width*.188,label,first,[0,3,6].includes(type)?'speed':'bold',o);
   txt(row[1],x+width*.262,mid,width*.478,size,primary,p===2?'narrow':p===4?'serif':p===3?'speed':'narrow',{...o,align:'left',tracking:p===2?1.1:0});
   txt(row[2],x+width*(1-left),mid,width*.204,right,end,'bold',{...o,align:'right',tracking:.5});
   zone(kt,x,yy,width,h)
  }
  if(total>1)txt((page+1)+' / '+total,x+width*.5,bottom+(H-bottom)*(p===2&&!wide?.22:p===4&&!wide?.29:.45),width,Math.min((H-bottom)*.36,24),fg,'bold',{tracking:2,raw:true,key:'rows'})
 }
 function schedule(){
  const paper=[2,4,6].includes(p),bg=paper?L:[1,5].includes(p)?P:D,fg=on(bg,paper?D:L),ac=on(bg,paper?ink:bright),photo=m.mode==='photo';
  rect(0,0,W,H,bg);
  if(p===2)paperFrame();
  if(p===4){for(let x=18;x<W;x+=42)line(x,0,x,H,alpha(ink,.12),1.3);box(34,30,W-68,H-60,ink,6)}
  if(p===0){for(let i=0;i<44;i++)line(0,i*17-42,1000,i*17-342,alpha(bright,.12),2);dots(0,0,W,y(.41),alpha(P,.36),18,3)}
  if(p===3){grad(0,0,W,y(.687),P,.8,0);for(let i=0;i<13;i++)line(i*100,0,i*100-125,y(.45),alpha(white,.19),2)}
  if(p===1||p===7){for(let i=0;i<17;i++)ellipse(880,55,216+25*i,216+25*i,alpha(fg,.18),2)}
  if(p===5)dots(0,0,W,y(.5),alpha(D,.42),18,3.2);
  let hbg=bg;
  if(photo){
   picture(0,0,W,y(.39),D);rect(0,0,W,y(.39),alpha(D,.57));hbg=D;
   grad(0,y(.22),W,y(.17),bg,0,1)
  }
  const hf=on(hbg,L),hi=on(hbg,photo?white:paper?ink:p===3?A:bright),margin=paper?78:56;
  if(!photo&&p===2){
   crest(500,y(.088),101*unit,L);
   txt(b.school,75,y(.084),350,25*unit,ink,'bold',{align:'left',tracking:2.4,key:'brand.school'});
   txt(t.sport,925,y(.084),350,25*unit,ink,'bold',{align:'right',tracking:2.4,key:'text.sport'});
   line(75,y(.145),925,y(.145),ink,2);
   const a=t.title.trim().split(' ');
   if(a.length>1&&a[a.length-1].toLowerCase()==='schedule'){
    txt(a.slice(0,-1).join(' '),500,y(.198),650,y(.049),ink,'serif',{key:'text.title'});
    txt(a[a.length-1],500,y(.291),819,y(.107),ink,head,{key:'text.title',stretch:1.35});
    stars(168,y(.19),18,ink);stars(832,y(.19),18,ink)
   }else txt(t.title,500,y(.248),809,y(.12),ink,head,{key:'text.title'});
   ribbon(t.period,500,y(.403),848,y(.069),P,on(P,L),'text.period','bold',2);
   gridRows(78,y(.456),844,y(d.rows.length>C.capacity(k)?.865:.899),bg,D,ink);
   txt(b.team,500,y(.931),404,y(.017),ink,'bold',{key:'brand.team',tracking:4});
  }else{
   if(p===6&&!photo){rect(0,0,W,y(.122),D);header(D,y(.061),52,79*unit,L)}else header(hbg,y(.074),margin,78*unit,hf);
   const x=p===6?margin:500;
   if(p===3||p===0){
    rot(500,y(.211),-5,()=>{txt(t.title,500,y(.209),900,y(.119),p===3?white:hf,head,{outline:D,stroke:6,key:'text.title',squeeze:1.55});
    if(p===3)stars(864,y(.294),14,A,4,.21)})
   }else if(p===4){
    rot(500,y(.207),-3,()=>txt(t.title,500,y(.203),814,y(.083),hi,'script',{key:'text.title',outline:photo?D:L,stroke:6}))
   }else txt(t.title,x,y(.213),1000-2*margin,y(.115),p===5?hf:hi,head,{key:'text.title',align:p===6?'left':'center',skew:p===1?-.1:0,squeeze:1.45});
   const bar=[0,4,6,7].includes(p)?P:p===3?A:D;
   ribbon(t.period,500,y(.327),W-margin*2,y(.058),bar,on(bar,L),'text.period','bold',2);
   gridRows(margin,y(.378),W-2*margin,y(.925),bg,fg,p===5?L:p===3?on(D,A):ac);
   if(p===0||p===5)slashes(margin,y(.96),14,y(.024),fg);
   if((p===4||p===6)&&d.rows.length<=C.capacity(k))line(margin,y(.945),W-margin,y(.945),ink,3)
  }
  grain(.066)
 }
 function horizontal(){
  const light=[2,4,6].includes(p),pop=p===1||p===5,bg=light?L:pop?P:D,fg=on(bg,light?D:L),hi=on(bg,light?ink:pop?D:p===3?A:bright);
  rect(0,0,W,H,bg);
  if(sched){
   const a=680;rect(0,0,a,H,D);
   if(m.mode==='photo'){picture(0,0,a,H,D);rect(0,0,a,H,alpha(D,.68))}
   else {grad(0,0,a,H,P,.5,0);dots(0,0,a,H,alpha(L,.18),19,3);for(let i=0;i<14;i++)line(0,y(.87)+i*12,a,y(.70)+i*12,alpha(bright,.46),2)}
   crest(a/2,y(.129),136,D);txt(b.school+' '+b.team,a/2,y(.26),568,34,white,'bold',{key:'brand.school',tracking:2.6});
   const words=t.title.split(' '),one=words.length===1;
   if(one)awardLine(a/2,y(.5),604,102,white,head);
   else{txt(words.slice(0,-1).join(' '),a/2,y(.429),604,y(.126),white,head,{key:'text.title'});txt(words.slice(-1)[0],a/2,y(.591),604,y(.127),bright,head,{key:'text.title'})}
   ribbon(t.period,a/2,y(.746),560,y(.083),P,on(P,L),'text.period');
   smallSport(a/2,y(.912),537,white);rect(a-12,0,12,H,P);
   gridRows(a+54,y(.064),W-a-108,y(.927),bg,fg,hi)
  }else{
   if(p===1||p===3||p===7)for(let j=0;j<20;j++)ellipse(1277,y(.405),320+20*j,320+20*j,alpha(fg,.13),2);
   if(p===0||p===5)dots(880,0,897,H,alpha(fg,.23),17,3);
   if(light)box(22,22,W-44,H-44,hi,4);
   const sl=[0,3,5,7].includes(p)?155:0;
   c.save();path([[0,0],[820+sl*.5,0],[820-sl*.5,H],[0,H]]);c.clip();picture(0,0,820+sl*.5,H,D);grad(0,y(.6),820,y(.4),D,0,.85);c.restore();
   line(820+sl*.5,0,820-sl*.5,H,hi,16);
   txt(b.school+' '+b.team,51,y(.905),650,45,white,'narrow',{key:'brand.school',tracking:2,align:'left'});
   const x=1302;
   crest(x,y(.123),117,bg);smallSport(x,y(.247),728,fg);
   if(k===1){
    awardLine(x,y(.384),813,y(.113),hi,head);scores(x-408,y(.692),816,y(.429),fg,hi,bg,{face:'narrow',rows:[5,7].includes(p),first:P,second:light?D:L})
   }else{
    if(subject)awardLine(x,y(.356),783,y(.072),hi,[1,5,6].includes(p)?'narrow':'script');
    nameplate(x,y(subject?.521:.475),814,y(subject?.144:.196),subject?fg:hi,head,{skew:[1,5].includes(p)?-.13:0});
    line(x-396,y(.669),x+396,y(.669),hi,4);
    lowerInfo(x,y(.768),789,fg,hi,bg,'center',y(.068))
   }
  }
  grain(.065)
 }

 function brandPoster(){
  const qr=BrandQR(t.url?.trim());
  const tone=on(P,A,3.7),paper=mix(L,white,.45),dark=on(paper,S,5),hasPartner=sp.enabled&&(sp.name.trim()||sp.logo);
  const fonts=['speed','geo','book','geo','speed','narrow','book','block'],font=d.font==='pack'?fonts[p]:d.font;
  const editorial=font==='book'||font==='serif'||font==='script'||(p===1&&font==='geo');
  const curvy=[1,2,3,6].includes(p);
  function rounded(x: number,y: number,w: number,h: number,r: number,fill: string){
   c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));c.fillStyle=fill;c.fill()
  }
  function brandHead(bg: string,yc=.063,edge=48){
   let fg=on(bg,S,5),markBG=on(bg,P,3.4),cy=y(yc),sz=unit*79;
   if(p===0||p===4)markBG=on(bg,A,3);
   let ax=edge;
   if(asset.logo||b.mark){
    if(asset.logo){
     rounded(edge,cy-sz*.55,sz*1.48,sz*1.1,9,white);fitImage(asset.logo,edge+sz*.74,cy,sz*1.32,sz*.96);
     ax+=sz*1.48+20;
    }else{
     if(p===0||p===6)stars(edge+.5*sz,cy,sz*.58,markBG,14,.84);
     else if(p===4||p===7)poly([[edge,cy+sz*.46],[edge+sz*.16,cy-sz*.46],[edge+sz*1.11,cy-sz*.46],[edge+sz*.95,cy+sz*.46]],markBG);
     else rounded(edge,cy-.5*sz,sz,sz,p===1||p===3?20:sz/2,markBG);
     txt(b.mark,edge+.51*sz,cy,sz*.7,sz*.4,on(markBG,bg),'geo',{skew:p===4?-.14:0});
     ax+=sz*1.25
    }
    zone('brand.logo',edge,cy-sz*.6,ax-edge,sz*1.2)
   }
   const space=(hasPartner?W*.592:W-edge)-ax,tag=!!b.team.trim();
   txt(b.school,ax,cy-(tag?sz*.17:0),space,sz*.40,fg,[2,6].includes(p)?'book':'geo',{raw:true,key:'brand.school',align:'left'});
   if(tag)txt(b.team,ax,cy+sz*.324,space,sz*.19,fg,'bold',{tracking:2.4,align:'left',key:'brand.team'});
   if(hasPartner){
    const q=asset.sponsor?sz*1.38:0,xx=W-edge-q;
    if(q){rounded(W-edge-q+9,cy-sz*.53,q-9,sz*1.06,10,white);fitImage(asset.sponsor,W-edge-q/2+4,cy,q-20,sz*.92)}
    const avail=W*.393-edge-q;
    if(sp.tag)txt(sp.tag,xx,cy-(sp.name?sz*.258:0),avail,sz*.18,fg,'bold',{tracking:1.5,key:'sponsor.tag',align:'right'});
    txt(sp.name,xx,cy+(sp.tag?sz*.16:0),avail,sz*.303,fg,'geo',{raw:true,key:'sponsor.name',align:'right'});
    zone('sponsor',W*.6,cy-sz*.6,W*.4,sz*1.2)
   }
  }
  function titleAt(x: number,cy: number,width: number,ht: number,color: string,align='center',lineCount=0,angle=0){
   let a=String(t.title||'').trim().split(/\s+/),ls=[a.join(' ')];
   if(!lineCount)lineCount=ls[0].length>12?2:1;
   if(a.length>1&&lineCount>1){
    let mid=1,tally=1000;
    for(let i=1;i<a.length;i++){
     let left=a.slice(0,i).join(' '),right=a.slice(i).join(' '),score=Math.abs(left.length-right.length);
     if(score<tally){mid=i;tally=score}
    }
    ls=[a.slice(0,mid).join(' '),a.slice(mid).join(' ')];
   }
   let step=ht/ls.length,cap=step*(editorial?.68:.805);
   rot(x,y(cy),angle,()=>ls.forEach((s,j)=>{
    txt(s,x,y(cy)+(j-(ls.length-1)/2)*step,width,cap,color,font,{key:'text.title',raw:editorial,align,squeeze:editorial?1.22:1.45,shadow:p===4?'#0008':null})
   }))
  }
  function kicker(x: number,cy: number,w: number,color: string,justify='center',cap=22){
   txt(t.eyebrow,x,y(cy),w,cap*unit,color,'bold',{tracking:3.1,align:justify,key:'text.eyebrow'})
  }
  function footer(bg: string,ctaBg: string,left=50,maxW=W-100,align='center'){
   const fg=on(bg,S,5),cw=qr?Math.min(219,y(.215)):0;
   const right=left+maxW,usable=maxW-(qr?cw+22:0),center=left+usable/2;
   const tx=align==='left'?left:center;
   wrap(t.body,tx,y(.788),usable,25*unit,fg,{align,key:'text.body'});
   const height=y(.069),btnY=y(.884),code=!!t.code.trim(),cta=!!t.cta.trim();
   let a=cta?Math.min(code?usable*.55:usable,story?618:wide?540:478):0,z=code?Math.min(usable-a-(cta?24:0),375):0;
   let start=align==='left'?left:center-(a+z+(cta&&code?24:0))/2;
   if(cta){
    const btn=ratio(ctaBg,bg)>1.7?ctaBg:fg,bt=on(btn,bg,4.5);
    rounded(start,btnY-height/2,a,height,curvy?height*.5:p===5?0:10,btn);
    txt(t.cta,start+a*.46,btnY,a*.74,height*.324,bt,'geo',{raw:true,key:'text.cta'});
    const e=start+a*.9,j=Math.min(a*.039,height*.17);
    line(e-2*j,btnY,e,btnY,bt,4);line(e-j,btnY-j,e,btnY,bt,4);line(e-j,btnY+j,e,btnY,bt,4);
   }
   if(code){
    start+=cta?a+24:0;
    c.save();c.setLineDash([8,7]);box(start,btnY-height*.46,z,height*.92,fg,2.4);c.restore();
    txt('Code',start+z*.186,btnY,z*.26,height*.197,fg,'bold',{tracking:1});
    txt(t.code,start+z*.65,btnY,z*.586,height*.324,fg,'geo',{raw:true,key:'text.code'});
   }
   wrap(t.terms,tx,y(.959),usable,17.5*unit,fg,{align,key:'text.terms'});
   if(qr){
    const a=qr.modules,n=a.length,sz=cw/(n+8),x=right-cw,yy=y(.861)-cw/2;
    rect(x,yy,cw,cw,white);c.save();c.translate(x+4*sz,yy+4*sz);
    for(let r=0;r<n;r++)for(let j=0;j<n;j++)if(a[r][j])rect(j*sz,r*sz,sz+.19,sz+.19,'#000000');
    c.restore();zone('text.url',x,yy,cw,cw)
   }
  }
  function oval(cx: number,cy: number,w: number,h: number,sx=cx,sy=cy,sw=w,sh=h){
   c.save();c.beginPath();c.ellipse(cx,y(cy),w/2,y(h/2),0,0,Math.PI*2);c.clip();picture(sx-sw/2,y(sy-sh/2),sw,y(sh),S);c.restore()
  }
  function checks(x0: number,yy: number,width: number,step: number,shade: string){
   for(let row=0;row<2;row++)for(let j=0;j*step<width;j++)if((j+row)%2===0)rect(x0+step*j,yy+step*row,Math.min(step,width-j*step),step,shade)
  }
  if(wide){
   const bg=[P,paper,paper,D,D,A,L,S][p],fg=on(bg,S,5),mark=on(bg,P,3.8);
   rect(0,0,W,H,bg);
   if(p===0||p===4||p===7){
    poly([[870,H],[1050,123],[W,123],[W,H]],p===7?P:A);
    c.save();path([[920,H],[1100,123],[W,123],[W,H]]);c.clip();picture(920,123,W-920,H-123);c.restore();
    if(p!==0)slashes(1005,910,37,97,A)
   }else if(p===3||p===1){
    ellipse(1372,571,445,445,p===1?P:A);oval(1372,.571,828,.828)
   }else{
    picture(992,139,W-1042,810,S);rect(965,139,12,810,on(bg,P,3))
   }
   line(52,121,W-52,121,alpha(fg,.48),2);
   kicker(61,.211,790,mark,'left',28);
   titleAt(55,.46,788,371,fg,'left',t.title.length>9?2:1);
   if(p===0||p===6)checks(55,687,800,15,mark);else line(55,689,836,689,mark,4);
   grain(.045);brandHead(bg,.061,56);footer(bg,on(bg,P),57,790,'left');return
  }
  if(p===0){
   rect(0,0,W,H,P);picture(0,y(.333),1000,y(.415));
   poly([[0,y(.39)],[W,y(.317)],[W,y(.303)],[0,y(.303)]],P);
   rect(0,y(.725),W,y(.275),S);
   poly([[0,y(.711)],[W,y(.682)],[W,y(.737)],[0,y(.737)]],S);
   checks(0,y(.699),1000,15,tone);
   grain(.078);
   brandHead(P);line(47,y(.119),953,y(.119),alpha(tone,.7),2);
   titleAt(497,.249,870,y(.208),tone,'center',0,-3);
   rot(500,y(.376),-3,()=>{rect(238,y(.351),524,y(.05),tone);kicker(500,.376,483,on(tone,S),'center',25)});
   footer(S,A)
  }else if(p===1){
   rect(0,0,W,H,paper);ellipse(859,y(.505),452,y(.27),mix(P,paper,.62));
   ellipse(95,y(.553),332,y(.236),P);rect(0,y(.608),W,y(.13),P);
   c.save();c.beginPath();c.moveTo(157,y(.74));c.lineTo(157,y(.534));c.bezierCurveTo(157,y(.259),843,y(.259),843,y(.534));c.lineTo(843,y(.74));c.closePath();c.clip();picture(157,y(.32),686,y(.421),S);c.restore();
   stars(115,y(.431),49,paper,8,.35);stars(898,y(.585),43,on(mix(P,paper,.62),P),8,.35);
   rect(0,y(.73),W,y(.27),paper);
   brandHead(paper);kicker(500,.153,815,on(paper,P,4.3));titleAt(500,.242,897,y(.142),dark);
   footer(paper,P)
  }else if(p===2){
   rect(0,0,W,H,paper);
   picture(42,y(.124),916,y(.397),S);
   line(44,y(.11),956,y(.11),dark,2);
   grain(.043);brandHead(paper,.056,44);
   rect(54,y(.495),488,y(.055),S);kicker(298,.523,452,on(S,A),'center',20);
   titleAt(49,.642,898,y(.155),dark,'left');
   line(52,y(.736),946,y(.736),dark,2);
   footer(paper,S,52,894,'left')
  }else if(p===3){
   rect(0,0,W,H,D);
   let rc=on(D,P,3.1);
   for(let j=5;j>0;j--)ellipse(500,y(.398),358+j*80,y(.252+j*.021),alpha(rc,.1+(5-j)*.08),3);
   ellipse(500,y(.394),445,y(.236),P);
   oval(500,.395,718,.431);
   stars(144,y(.295),73,on(D,A),8,.28);stars(891,y(.439),41,on(D,A),8,.3);
   grad(0,y(.415),W,y(.201),D,0,1);
   grain(.052);brandHead(D);kicker(500,.148,830,on(D,A,4));
   titleAt(500,.622,910,y(.184),on(D,A,4.5));
   footer(D,P)
  }else if(p===4){
   rect(0,0,W,H,D);picture(0,0,W,y(.749),D);
   grad(0,0,W,y(.23),D,.95,.02);grad(0,y(.309),W,y(.446),D,.025,1);grad(0,y(.445),W,y(.313),D,0,.95);
   grain(.04);brandHead(D);
   let bg=on(D,P,3);
   slashes(59,y(.473),18,58*unit,bg,3);kicker(177,.472,700,white,'left',23);
   titleAt(51,.615,890,y(.20),white,'left');line(55,y(.737),952,y(.737),bg,5);footer(D,bg,55,892,'left')
  }else if(p===5){
   rect(0,0,W,H,A);rect(0,y(.126),W,y(.599),P);
   picture(443,y(.126),557,y(.6),S);
   c.save();path([[0,y(.12)],[525,y(.126)],[430,y(.734)],[0,y(.734)]]);c.clip();rect(0,y(.126),560,y(.6),P);dots(0,y(.147),475,y(.561),alpha(tone,.31),19,2.8);c.restore();
   brandHead(A);kicker(248,.212,391,tone);
   titleAt(234,.426,401,y(.306),tone,'center',2);
   stars(219,y(.642),44,tone,5);stars(303,y(.642),27,tone,5);stars(135,y(.642),27,tone,5);
   rect(0,y(.711),1000,y(.017),S);
   grain(.045);footer(A,S)
  }else if(p===6){
   rect(0,0,W,H,L);let fg=on(L,S);
   line(54,y(.124),946,y(.124),fg,3);brandHead(L);
   ellipse(500,y(.397),391,y(.252),fg,3);ellipse(500,y(.397),379,y(.243),on(L,P,3),5);
   oval(500,.397,732,.465);
   rot(500,y(.165),-3,()=>{rounded(262,y(.135),476,y(.058),39,fg);kicker(500,.164,430,on(fg,A),'center',20)});
   for(let a of [57,943]){stars(a,y(.374),43,fg,4,.2);stars(a,y(.425),25,fg,4,.2)}
   rect(0,y(.581),W,y(.148),L);checks(0,y(.577),W,11,fg);
   titleAt(500,.674,910,y(.132),fg);grain(.054);footer(L,P)
  }else{
   rect(0,0,W,H,S);let fg=on(S,A,4.5);
   rect(0,0,W,y(.373),P);brandHead(P);
   rect(0,y(.122),W,y(.054),S);kicker(500,.149,851,fg,'center',24);
   titleAt(500,.269,905,y(.155),on(P,A,4.5));
   picture(0,y(.368),W,y(.352),S);
   rect(0,y(.366),W,y(.011),fg);slashes(771,y(.697),37,101*unit,fg);line(0,y(.721),1000,y(.721),fg,8);
   grain(.06);footer(S,P)
  }
 }


 c.save();c.beginPath();c.rect(0,0,W,H);c.clip();
 if(d.kind==="brand")brandPoster();else if(wide)horizontal();else if(sched)schedule();else [afterburn,courtside,heritage,flash,letterman,breakaway,press,tidal][p]();
 c.restore();
 if(sponsor){
  rect(0,H,W,foot,white);line(0,H,W,H,D,3);
  const mid=H+foot/2,hasLogo=!!asset.sponsor,name=!!sp.name.trim(),tag=!!sp.tag.trim();
  const items=[tag?{f:.27,type:'tag'}:null,hasLogo?{f:.19,type:'logo'}:null,name?{f:.37,type:'name'}:null].filter((item): item is {f: number;type: string}=>!!item);
  let total=items.reduce((z,item)=>z+item.f,0),xx=(1-total)*W/2;
  for(const item of items){
   let size=item.f*W,cx=xx+size/2;
   if(item.type==='logo')fitImage(asset.sponsor,cx,mid,size*.93,foot*.8);
   else if(item.type==='tag')txt(sp.tag,cx,mid,size*.92,foot*.17,'#484d57','bold',{tracking:1.9,key:'sponsor.tag'});
   else txt(sp.name,cx,mid,size*.92,foot*.286,D,'bold',{key:'sponsor.name',raw:true});
   xx+=size
  }zone('sponsor',0,H,W,foot)
 }
 c.restore();return hits
}

export const Artwork={draw,faces,ratio,on};
