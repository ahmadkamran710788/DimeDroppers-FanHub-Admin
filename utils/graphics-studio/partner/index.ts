// The 96 Partner Offers (48 sample businesses × a game-day and an affiliate offer) and the drawing of an
// offer's phone screen: its 1200×694 banner and, below it, the offer as the fan sees it. A port of the
// developer's partner.js: the code below is copied from it unchanged
// (docs/ui/graphics-studio-parity/port-tools/port_partner.py wrote this file and added only the types), so
// every offer comes out pixel for pixel as in the original. Don't tidy it by hand.
/* eslint-disable prefer-const, @typescript-eslint/no-unused-vars -- the developer's code, kept line for line */

import { Artwork as Art, type ArtAssets, type HitZone, type Picture } from "@/utils/graphics-studio/art";
import { Brands as B } from "@/utils/graphics-studio/brands";
import { PartnerCopy as C } from "@/utils/graphics-studio/partner-copy";
import type { Design } from "@/utils/graphics-studio/types";

// What an offer is drawn with: a design's logos and media, the brand photo sheets, and the Automotive
// game-day offer's own photo.
export interface PartnerAssets extends ArtAssets {
  drive?: Picture | null;
}

export interface PartnerDrawOptions {
  // What the phone shows: the offer to claim, claimed, in the Wallet, or expired.
  state?: string;
  // Only the banner, with or without its photo, or only the photo.
  hero?: boolean;
  overlay?: boolean;
  background?: boolean;
  flat?: boolean;
}

 const looks=['Sideline','Split','Marquee','Ribbon'],channels=['Game day','Affiliate'];
 const id=(i: number,g: number)=>`partner-${String(i).padStart(2,'0')}-${g}`;
 const first=[3,13,5,0,6,16,4,2,17,1,12,29,9,8,44,32,43,34,7,37,14,25,10,35];
 const order=[...first,...B.profiles.filter(q=>!first.includes(q.i)).map(q=>q.i)];
 const all: [number,number][]=[...order.map((i,j): [number,number]=>[i,j%2]),...order.map((i,j): [number,number]=>[i,1-j%2])];
 const is=(d?: {kind?: string;k?: number}|null)=>d?.kind==='brand'&&[16,17].includes(d.k as number);
 const clean=(s: unknown)=>String(s||'').trim();
 function make(i: number,g: number): Design{
  const d=B.make(i,g?5:1),p=C[i],q=p[g?'affiliate':'game_day'];
  d.k=16+g;d.p=(order.indexOf(i)+(g!==order.indexOf(i)%2?2:0))%4;
  d.format='phone';d.title=`${d.text.sport} · ${channels[g]} offer`;
  if(i===3&&!g){Object.assign(d.brand,{primary:'#2475b9',secondary:'#092849',accent:'#0ab9dd'});d.media.photo=48;d.media.y=50}
  else if(i===3)d.media.y=48;
  d.brand.team='';
  d.sponsor={enabled:true,name:'Westbrook Wolves',tag:'',logo:''};
  const s=d.text.sport;
  d.text={sport:s,line1:p.line1,line2:p.line2,highlight:p.highlight,alt:i===3&&g?'A crossover on a mountain road':p.alt,
   title:g?'Fan special':'Family offer',titleAccent:'',body:q.description,benefit:q.benefit,qualifier:q.qualifier,
   terms:q.terms.join('\n'),cta:'Claim Offer',walletCta:'View in Wallet',code:q.code||'',url:''};
  return d
 }
 function convert(d: Design): Design{
  const u=make(d.sector as number,d.k===13?1:0);
  u.brand={...d.brand};u.media={...d.media};u.sponsor={...d.sponsor};
  u.title=(d.title.slice(0,66)+' · Mobile offer');u.text.alt='';
  const t=d.text;
  const deal=[9,11,13].includes(d.k);
  u.text.title=(deal?t.eyebrow:t.title)||'Family offer';
  if(deal)u.text.benefit=t.title;
  else{u.text.benefit=t.cta;u.text.qualifier=t.eyebrow}
  u.text.body=t.body;
  u.text.terms=t.terms||'';
  u.text.code=t.code;u.text.url=t.url;
  return u
 }
 const terms=(d: Design)=>d.text.terms.split(/\r?\n/).map(clean).filter(Boolean);
 const video=(d: Design)=>d.media.src&&d.media.mode==='photo'&&d.media.type==='video';
 function data(d: Design){
  const t=d.text,b=d.brand,m=d.media;
  let hero={image:'hero.png',alt:clean(t.alt),line1:t.line1,line2:t.line2,highlight:t.highlight,layout:looks[d.p]};
  if(video(d))Object.assign(hero,{video:'hero.'+(m.src.startsWith('data:video/mp4;')?'mp4':m.src.startsWith('data:video/quicktime;')?'mov':'webm'),overlay:'overlay.png',crop:{x:m.x,y:m.y,tint:m.tint,mono:m.mono,zoom:m.zoom}});
  return {schemaVersion:1,templateId:id(d.sector as number,d.k-16),channel:d.k===16?'game_day':'affiliate',brand:clean(b.school),partner:d.sponsor.enabled?clean(d.sponsor.name):'',theme:{primary:b.primary,accent:b.accent,secondary:b.secondary},hero,titleAccent:clean(t.titleAccent)||clean(b.school),title:clean(t.title),description:clean(t.body),benefit:clean(t.benefit),qualifier:clean(t.qualifier),terms:terms(d),cta:clean(t.cta),walletCta:clean(t.walletCta),code:clean(t.code),url:clean(t.url)}
 }
 function check(d: Design): [string,string]|null{
  const q=data(d);
  if(!q.brand)return ['Branding','Enter the business name.'];
  if(!q.benefit||!q.cta||!q.walletCta)return ['Offer','Enter the benefit and both button labels.'];
  if(q.terms.length<1||q.terms.length>5||q.terms.some(t=>t.length>90))return ['Offer','Use 1–5 terms with up to 90 characters each.'];
  if(q.url){try{if(!/^https?:\/\/[^\s/?#@\\]+(?:[/?#][^\s\\]*)?$/i.test(q.url))throw Error();const u=new URL(q.url);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error()}catch{return ['Offer','Enter an http or https link, or clear it.']}}
  return null
 }
 const W=390,H=848,Y=120,U=390*694/1200,white='#ffffff',black='#030405';
 const ink=(col: string,dark='#0b101a')=>Art.ratio(col,white)>Art.ratio(col,dark)?white:dark;
 const mix=(a: string,b: string,f: number)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-f)+parseInt(b.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join('');
 const accent=(c: string,bg=black)=>Art.ratio(c,bg)>=4.5?c:mix(c,white,.62);
 function draw(cv: HTMLCanvasElement,d: Design,assets: PartnerAssets={},opts: PartnerDrawOptions={}): HitZone[]{
  const c=cv.getContext('2d') as CanvasRenderingContext2D,a=data(d),m=d.media,b=d.brand,t=d.text,sp=d.sponsor,blue=b.primary,fg=ink(blue),hi=accent(b.accent),navy=Art.ratio(b.secondary,white)>4.2?b.secondary:mix(b.secondary,black,.72);
  const hits: HitZone[]=[],state=opts.state||'claim',heroOnly=opts.hero||opts.overlay,saved=['saved','wallet'].includes(state),off=state==='expired';
  c.save();c.clearRect(0,0,cv.width,cv.height);c.scale(cv.width/W,cv.height/(heroOnly?U:H));
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  const zone=(key: string,x: number,y: number,w: number,h: number)=>hits.push({key,x:x/W,y:y/H,w:w/W,h:h/H});
  function box(x: number,y: number,w: number,h: number,col: string|CanvasGradient,r=0){c.fillStyle=col;if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)}
  function line(x: number,y: number,x1: number,y1: number,color=white,size=1.55){c.beginPath();c.lineWidth=size;c.strokeStyle=color;c.lineCap='round';c.lineJoin='round';c.moveTo(x,y);c.lineTo(x1,y1);c.stroke()}
  function circle(x: number,y: number,r: number,col: string,w=0){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}}
  function poly(pts: number[][],color: string){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill()}
  const font=(f: string,z: number)=>{c.font=z+'px '+(Art.faces[f]||'POBody')+', sans-serif';c.textAlign='left';c.textBaseline='alphabetic'};
  function text(v: string,x: number,cy: number,w: number,z: number,col=white,f='body',center=false){
   v=clean(v);if(!v||w<=0)return 0;
   c.save();font(f,z);let mt=c.measureText(v),width=Math.min(mt.width,w),sx=width/(mt.width||1);c.translate(x-(center?width/2:0),cy);c.scale(sx,Math.min(1,sx*1.32));c.fillStyle=col;c.fillText(v,0,(mt.actualBoundingBoxAscent-mt.actualBoundingBoxDescent)/2);c.restore();return width
  }
  function duo(s1: string,s2: string,x: number,cy: number,w: number,z: number,c1: string,c2: string,face: string,center=false){
   const u=clean(s1).toUpperCase(),v=clean(s2).toUpperCase();
   font(face,z);let j=c.measureText(u).width,k=c.measureText(v).width,g=(u&&v?z*.2:0),q=Math.min(1,w/(j+k+g||1));if(center)x-=(j+k+g)*q/2;
   text(u,x,cy,j*q,z,c1,face);text(v,x+(j+g)*q,cy,k*q,z,c2,face)
  }
  function parts(s: string,max: number,z: number){
   font('body',z);let rows: string[]=[],r='';
   for(const w of clean(s).split(/\s+/)){if(r&&c.measureText(r+' '+w).width>max){rows.push(r);r=''}r+=(r?' ':'')+w}
   if(r)rows.push(r);return rows
  }
  function drawImg(im: Picture,x: number,y: number,w: number,h: number){
   const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,sc=Math.min(w/iw,h/ih);
   c.drawImage(im as CanvasImageSource,x+(w-iw*sc)/2,y+(h-ih*sc)/2,iw*sc,ih*sc)
  }
  const right=!m.src&&[0,1,2,4,8,24,28,29,33].includes(m.photo)&&m.mode==='photo';
  function picture(){
   let im=m.src?assets.media:m.photo===48?assets.drive:assets.brandSheets?.[Math.floor(m.photo/12)];
   if(!opts.overlay){
    box(0,0,W,U,navy);
    if(m.mode==='photo'&&im){
     let iw=im.videoWidth||im.naturalWidth||im.width,ih=im.videoHeight||im.naturalHeight||im.height,x=0,y0=0;
     if(!m.src&&m.photo<48){iw/=4;ih/=3;x=(m.photo%4)*iw+3;y0=Math.floor((m.photo%12)/4)*ih+3;iw-=6;ih-=6}
     const px=right?150:0,pw=W-px,f=Math.max(pw/iw,U/ih)*m.zoom/100,w=pw/f,h=U/f;
     c.save();if(m.mono)c.filter='grayscale(100%)';
     if(iw>0&&ih>0)c.drawImage(im as CanvasImageSource,x+(iw-w)*m.x/100,y0+(ih-h)*m.y/100,w,h,px,0,pw,U);c.restore()
    }else if(m.mode!=='photo'){
     for(let i=0;i<12;i++)circle(318,106,58+11*i,blue,3);
     circle(318,106,53,white);
     if(assets.logo)drawImg(assets.logo,278,66,80,80);else text(b.mark,318,106,80,41,navy,'geo',true)
    }
   }
   if(m.tint>0){c.save();c.globalAlpha=m.tint/100;box(0,0,W,U,blue);c.restore()}
   const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,navy+'ed');g.addColorStop(.387,navy+(right?'ff':'a7'));g.addColorStop(.58,navy+(right?'44':'61'));g.addColorStop(.8,navy+'0c');g.addColorStop(1,navy+'00');box(0,0,W,U,g);
   const shade=c.createLinearGradient(0,0,0,U);shade.addColorStop(0,'#00000039');shade.addColorStop(.43,'#00000000');shade.addColorStop(1,d.p===2?'#020408e9':'#00000017');box(0,0,W,U,shade);
  }
  function marks(){
   let start=21;
   if(sp.enabled&&(sp.name||assets.sponsor)){
    if(assets.sponsor){box(18,17,69,36,white,6);drawImg(assets.sponsor,21,19,63,32);start=99}
    else{
     c.save();c.translate(36,35);c.transform(1,0,-.12,1,0,0);
     poly([[-14,-12],[0,-16],[14,-12],[13,4],[9,11],[0,16],[-9,11],[-13,4]],white);
     poly([[-12,-10],[0,-14],[12,-10],[11,4],[7,10],[0,14],[-7,10],[-11,4]],navy);
     text(sp.name.trim().charAt(0).toUpperCase(),0,-1,18,17,white,'bold',true);c.restore();
     const words=clean(sp.name).split(' ');text(words[0].toUpperCase(),54,words.length>1?29:35,58,12,white,'speed');
     text(words.slice(1).join(' ').toUpperCase(),54,41,58,12,white,'speed');start=124
    }
    line(start-6,24,start-6,46,'#ffffff95',.8);start+=5;
   }
   if(assets.logo){box(start,17,81,36,white,6);drawImg(assets.logo,start+3,20,75,30);start+=87}
   else if(b.mark){
    circle(start+13,35,13,hi);
    text(b.mark.toUpperCase(),start+13,35,21,13,ink(hi),'geo',true);start+=32
   }
   const max=Math.min(right?89:128,364-start);text(b.school.toUpperCase(),start,b.team?30:35,max,15.5,white,'geo');if(b.team)text(b.team.toUpperCase(),start,43,max,9.5,white,'body')
  }
  function hero(){
   c.save();c.beginPath();c.rect(0,0,W,U);c.clip();picture();
   const type=d.font!=='pack'?d.font:['narrow','speed','geo','block'][d.p];
   let x=23,w=212,y=148,y2=183,h=25.5,center=false;
   if(d.p===1){
    poly([[0,91],[209,91],[172,U],[0,U]],navy+'ee');poly([[207,91],[213,91],[175,U],[169,U]],hi);
    w=148;x=17;y=137;y2=171;h=25
   }else if(d.p===2){
    x=195;w=349;y=155;y2=186;h=24;center=true;
    box(179,130,32,3,hi,2)
   }else if(d.p===3){
    w=right?166:203;h=29;x=25;y=147;y2=181;
    box(14,124,right?187:231,80,navy+'ed',5);box(14,124,5,80,hi,3)
   }
   marks();
   c.save();c.shadowColor='#00000080';c.shadowBlur=cv.width/W*2;
   text(t.line1.toUpperCase(),x,y,w,h,white,type,center);
   duo(t.line2,t.highlight,x,y2,w,h,white,hi,type,center);c.restore();c.restore();
   zone('media',0,Y,W,U);
   if(sp.enabled)zone('sponsor.name',15,Y+14,104,44);
   zone('brand.school',sp.enabled?120:16,Y+14,159,44);
   zone('text.line1',center?25:x-3,Y+y-15,w,31);
   zone('text.line2',center?25:x-3,Y+y2-15,w,31)
  }
  if(opts.background){picture();c.restore();return hits}
  if(heroOnly){hero();c.restore();return hits}
  box(0,0,W,H,black);box(0,0,W,Y,'#060a10');
  text('9:41',57,31,45,16,white,'ui');box(135,13,120,34,'#1e2128',18);
  for(let i=0;i<4;i++)box(280+5*i,34-i*2.5,3.5,3.5+i*2.5,white,1);
  for(let j=0;j<3;j++){c.beginPath();c.arc(314,36,2+4*j,-2.34,-.8);c.strokeStyle=white;c.lineWidth=2.3;c.stroke()}
  box(329,25,24,12,white,3);box(330,26,22,10,black,2.5);box(331.5,27.5,19,7,white,1.5);box(354,28,1.5,5,'#878b91',1);
  line(28,90,42,90);line(28,90,34,84);line(28,90,34,96);
  c.save();c.translate(195,92);c.transform(1,0,-.14,1,0,0);c.shadowColor=white;c.shadowBlur=.45;
  for(let k=0;k<3;k++)text(state==='wallet'?'MY WALLET':'PARTNER OFFERS',k*.4,0,214,26,white,'script',true);
  c.restore();zone('back',13,66,44,45);
  c.save();c.translate(0,Y);hero();c.restore();
  duo(a.titleAccent,a.title,23,384,344,21.5,hi,white,'narrow');zone('text.title',19,362,353,42);
  let desc=saved?(state==='wallet'?'Preview only. Your offer details appear here after a successful claim.':'Saved to your preview Wallet. Open it to see the offer and redemption details.'):a.description;
  let ds=16,rows=parts(desc,344,ds);while(rows.length>3&&ds>12){ds-=.5;rows=parts(desc,344,ds)}
  if(rows.length>3)rows=[...rows.slice(0,2),rows.slice(2).join(' ')];
  const step=ds*1.42;rows.forEach((r,i)=>text(r,23,421+i*step,344,ds,'#c0c2c7'));zone('text.body',19,405,352,step*rows.length+5);
  const top=rows.length===3?Math.max(478,443+2*step):rows.length===1?455:473;
  const mid=top+45;
  box(23,top,344,91,'#1a1c20',11);box(332,top,35,91,blue,11);box(332,top,10,91,blue);
  circle(111,top,9,black);circle(111,top+91,9,black);
  circle(70,mid,31,blue);
  if(!saved){
   c.strokeStyle=fg;c.lineWidth=1.7;c.strokeRect(61,mid-6,18,12);
   circle(61,mid,2.4,blue);circle(79,mid,2.4,blue);
   for(let y of [-4,0,4])line(68,mid+y-1,68,mid+y+1,fg,1)
  }else{line(60,mid,67,mid+7,fg,2.5);line(67,mid+7,80,mid-7,fg,2.5)}
  c.beginPath();c.roundRect(342,mid-2,14,11,2);c.strokeStyle=fg;c.lineWidth=1.8;c.stroke();
  c.beginPath();c.arc(saved?353:349,mid-5,4,Math.PI,2*Math.PI);c.stroke();
  line(345+(saved?4:0),mid-5,345+(saved?4:0),mid-2,fg);if(!saved)line(353,mid-5,353,mid-2,fg);
  text(a.benefit.toUpperCase(),117,mid-14,202,22,white,'narrow');
  text(a.qualifier,117,mid+21,202,14,'#dadbe0');zone('text.benefit',22,top,345,48);zone('text.qualifier',22,top+48,345,44);
  const code=state==='wallet'&&a.code;
  if(code){box(23,top+100,344,31,'#1b2026',7);text('CODE   '+code,195,top+115,314,15,hi,'ui',true)}
  let yt=top+(code?148:123),sz=12.25,termsList: string[][];
  const getRows=()=>a.terms.slice(0,5).map(v=>parts(v,316,sz));
  termsList=getRows();
  const height=()=>termsList.reduce((total,l)=>total+(l.length*1.26+.55)*sz,0);
  while(yt+height()>742&&sz>11){sz-=.25;termsList=getRows()}
  const rscale=Math.min(1,(738-yt)/Math.max(1,height()));
  termsList.forEach((rs,i)=>{
   const y=yt;circle(31,y,6.6,hi,1.3);line(28,y,30.4,y+2.2,hi,1.25);line(30.4,y+2.2,34,y-2.4,hi,1.25);
   for(let r of rs){text(r,48,yt,316,sz*Math.min(1,rscale*1.15),'#ced0d4');yt+=sz*1.26*rscale}
   yt+=sz*.55*rscale;
  });
  zone('text.terms',22,top+96,347,740-top-96);
  box(0,742,W,106,'#010203');box(0,742,W,1,'#34363a');box(16,757,358,47,off?'#353940':blue,8);
  text(off?'Offer expired':state==='wallet'?'Back to offer':saved?a.walletCta:a.cta,195,780,330,16,off?'#ececf0':fg,'body',true);
  box(128,838,134,4.4,white,3);zone('tap',16,757,358,47);c.restore();return hits
 }

export const Partner={all,id,is,channels,looks,data,make,convert,draw,check,terms,video};
