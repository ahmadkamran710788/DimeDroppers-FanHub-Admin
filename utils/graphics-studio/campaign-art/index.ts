// The 14 Fan Hub campaign templates and the drawing of a campaign's 16:9 banner. A port of the catalog and the
// `art` function in the developer's campaigns.js: the template data and the drawing code below are copied from
// it unchanged (docs/ui/graphics-studio-parity/port-tools/port_campaigns.py wrote this file and added only the
// types), so every banner comes out pixel for pixel as in the original. Don't tidy it by hand.
/* eslint-disable prefer-const -- the developer's code, kept line for line */

import type { Picture } from "@/utils/graphics-studio/art";
import type { IconName } from "@/utils/graphics-studio/icons";

type Fill = string | CanvasGradient;

// One campaign: a template as it starts, and the same object as the editor changes it. Also what a project
// ZIP's campaign.json carries (schema dime.campaign/1), without the two files.
export interface CampaignDesign {
  id: string;
  // Challenges, Quests, Predictions or Voting.
  group: string;
  kind: string;
  name: string;
  sport: string;
  // The library photo behind the banner (public/graphics-studio/assets/<asset>.webp).
  asset: string;
  // The sponsor's name.
  brand: string;
  // The drawn sponsor mark, or "none".
  symbol: string;
  headline: string;
  accentLine: string;
  accent: string;
  base: string;
  button: string;
  ink: string;
  // The design style: rush, summit, brush (Rally), line (Classic) or edge.
  look: string;
  description: string;
  points: number;
  cta: string;
  font: string;
  position: number;
  vertical: number;
  zoom: number;
  shade: number;
  scale: number;
  offset: number;
  tilt: number;
  end: string;
  activity: string;
  target: string;
  reward: string;
  instructions: string;
  prompt: string;
  choices: string[];
  correct: number;
  threshold: number;
  // Quest stops: [title, activity, reference].
  stops: [string, string, string][];
  ordered: boolean;
  stepPoints: number;
  // The sponsor's logo and an uploaded photo or video, as files.
  logo: Blob | null;
  upload: File | null;
  // Streak and Milestone quests: how many, counted by game, day or week.
  count?: number;
  unit?: string;
}

const groups: Record<string,IconName>={Challenges:'trophy',Quests:'route',Predictions:'target',Voting:'vote'};
const galleryPhotos: Record<string,string>={play2:'Quarterback',play1:'Soccer team',sport0:'Dunk',varsity1:'Basketball',play0:'Road trip',play3:'Crowd',sport1:'Batter',sport2:'Stadium',sport3:'Sneaker',court1:'Volleyball',varsity0:'Football',varsity2:'Goal celebration',varsity3:'Baseball',court0:'Basketball player',court2:'Runner',court3:'Lacrosse',pizza:'Pizza',burger:'Burger',truck:'Food truck',shoe:'Running shoe',pool:'Hotel pool',auto:'Crossover'};
const looks: Record<string,string>={rush:'Rush',summit:'Summit',brush:'Rally',line:'Classic',edge:'Edge'};
const fonts: Record<string,string>={Oswald:'Oswald',Bebas:'Bebas Neue',Barlow:'Barlow Condensed',Mont:'Montserrat',Space:'Space Grotesk'};
const eventNames: Record<string,string>={
 follow:'Follow a Fan Hub',survey:'Submit a survey',trivia:'Pass a quiz',view:'Watch a clip',vote:'Cast a vote',predict:'Submit a prediction',arcade:'Complete an arcade round',checkin:'Check in',claim:'Claim an offer',redeem:'Redeem an offer'
};
const verification: Record<string,string>={
 follow:'Confirm an active follow. Count each fan and Hub once.',survey:'Record one completed response per fan. Responses are self-reported.',trivia:'Match the selected choice against the answer key on the server.',view:'Count unique playback time from a validated session. Exclude seeks and repeated segments.',vote:'Count one accepted ballot per fan and poll.',predict:'Accept a single pick per fan before the event cutoff.',arcade:'Check the completed round ID against the game session.',checkin:'Validate a time-limited check-in code for the selected venue and event.',claim:'Confirm a unique offer claim. A claim provides no purchase evidence.',redeem:'Match a unique redemption to an authenticated merchant or POS confirmation.',score:'Accept both score entries before the event cutoff. Grade against the confirmed final score.',winner:'Accept one team pick before kickoff. Grade against the confirmed result.',journey:'Require each configured stop once, with separate evidence per stop.',milestone:'Count distinct qualifying events up to the target.',streak:'Require consecutive eligible events. Exclude cancelled events.',passport:'Count one validated check-in per distinct eligible location.'
};
const catalog: CampaignDesign[]=[];
function add(id: string,group: string,kind: string,name: string,sport: string,asset: string,brand: string,symbol: string,lines: string,colors: string,look: string,description: string,points: number,cta: string,extra: Partial<CampaignDesign>={}){
 let [headline,accentLine]=lines.split('|'),[accent,base,button]=colors.split(' ').map(s=>'#'+s);
 catalog.push({id,group,kind,name,sport,asset,brand,symbol,headline,accentLine,accent,base,button,ink:'#ffffff',look,description,points,cta,
  font:look==='line'?'Bebas':'Oswald',position:50,vertical:50,zoom:100,shade:88,scale:100,offset:0,tilt:look==='line'?0:-4,
  end:'June 2',activity:id,target:'',reward:'',instructions:'',prompt:'',choices:[],correct:0,threshold:80,stops:[],ordered:false,stepPoints:0,logo:null,upload:null,
  ...extra});
}
add('trivia','Challenges','Trivia','Game Day Trivia','Football','play2','Volt Energy','flash','GAME DAY|TRIVIA','ffce14 151313 ffb900','rush','Put your football knowledge to the test. Pick the right answer to earn Dimes.',250,'Submit answer',{prompt:'How many points is a touchdown worth?',choices:['3 points','6 points','7 points','8 points'],correct:1,reward:'Answer correctly to earn Dimes',vertical:0});
add('journey','Quests','Journey','Road to the Pitch','Soccer','play1','Car World','car','ROAD TO|THE PITCH','37e1ff 032b60 197cca','summit','Complete all five stops this season to earn Dimes and an exclusive Car World family offer.',1000,'Start quest',{stops:[['Follow your club','follow','Ridgeview FC'],['Answer the Road Warrior survey','survey','Road Warrior'],['Watch a match highlight','view','Match highlights'],['Check in on game day','checkin','Ridgeview Field'],['Claim your family offer','claim','Car World family offer']],reward:'Plus an exclusive Car World family offer',stepPoints:100,vertical:25});
add('winner','Predictions','Game winner','Who Will Win?','Basketball','sport0','Apex Sports','apex','WHO WILL|WIN?','ff432d 35090d e93424','brush','Pick the winner before tipoff. Earn Dimes for a correct prediction.',300,'Lock in pick',{prompt:'Who will win tonight’s game?',choices:['Eastview Lions','Westbrook Wolves'],reward:'For a correct prediction',end:'Today at 7 PM',vertical:20});
add('player','Voting','Player of the game','Player of the Game','Basketball','varsity1','Elevate','bars','PLAYER OF|THE GAME','6dcaff 04164c 236cee','edge','Recognize a standout performance. Choose one player to earn Dimes.',100,'Submit vote',{prompt:'Who gets your vote?',choices:['Jordan Ellis · #23','Taylor Jones · #8','Morgan Lee · #14','Cameron Bell · #2'],activity:'vote',vertical:0});
add('survey','Challenges','Survey','Road Warrior','Multi-sport','play0','Car World','car','ROAD|WARRIOR','28d9ff 05223e 197cca','line','Tell us how far your family traveled to this weekend’s tournament. Answer one question to complete the challenge.',250,'Submit answer',{prompt:'How far did your family travel this weekend?',choices:['Under 25 mi','25–50 mi','51–100 mi','Over 100 mi'],reward:'Answer the question to earn Dimes',vertical:50});
add('engagement','Challenges','Fan engagement','Fan Frenzy','Multi-sport','play3','Pulse','pulse','FAN|FRENZY','e1adff 26044d 853dd6','brush','Show your team some love. Follow the Fan Hub to earn Dimes and keep up with the season.',150,'Follow team',{activity:'follow',target:'Ridgeview Falcons',vertical:25});
add('streak','Quests','Streak','Keep the Streak','Baseball','sport1','Fieldhouse','bars','KEEP THE|STREAK','c6ff50 032e26 087756','rush','Make a prediction at three consecutive home games to finish your streak.',600,'Start quest',{activity:'predict',target:'Ridgeview home games',count:3,unit:'game',vertical:20});
add('checkin','Challenges','Check-in','Friday Night Lights','Football','sport2','Summit Bank','apex','FRIDAY NIGHT|LIGHTS','ff9c49 231137 dc6026','summit','Scan the game day code at the stadium during the check-in window.',200,'Scan code',{target:'Memorial Stadium'});
add('offer','Challenges','Offer','Game Day Kicks','Multi-sport','sport3','Stride Lab','bars','GAME DAY|KICKS','ffb837 431206 e34c12','edge','Claim your fan offer to save on your next pair of shoes.',150,'Claim offer',{activity:'claim',target:'15% off at Stride Lab',reward:'Plus your exclusive fan discount'});
add('score','Predictions','Final score','Call the Score','Volleyball','court1','Volt Energy','flash','CALL THE|SCORE','ffcf19 261709 f5b211','brush','Predict the final set score before the first serve. Earn Dimes for an exact match.',500,'Submit prediction',{prompt:'What will the final score be?',choices:['Northgate','Eastview'],vertical:5,reward:'For a correct final score'});
add('milestone','Quests','Milestone','Home Field Hero','Football','varsity0','Forge Athletics','apex','HOME FIELD|HERO','ff793e 211519 e75721','rush','Check in at five different home games this season to reach the milestone.',1000,'Start quest',{activity:'checkin',target:'Northgate home games',count:5,unit:'game',vertical:0});
add('content','Challenges','Content','Highlight Reel','Soccer','varsity2','Evergreen','apex','HIGHLIGHT|REEL','8bffc7 00332b 07886a','line','Watch the featured highlight to earn Dimes.',100,'Watch highlight',{activity:'view',target:'Play of the Week',threshold:80,vertical:2});
add('play','Voting','Play of the week','Play of the Week','Baseball','varsity3','Fieldhouse','bars','PLAY OF|THE WEEK','ff5754 350b16 e73741','summit','Pick this week’s best play. Each fan gets one vote.',150,'Cast vote',{activity:'vote',prompt:'Which play deserves the spotlight?',choices:['The walk-off homer','The diving catch','The double play'],vertical:10});
add('passport','Quests','Passport','Postgame Passport','Multi-sport','pizza','Slice Club','slice','POSTGAME|PASSPORT','ffe694 4e0b0b c7341d','edge','Collect a stamp at each participating location to complete your passport.',750,'Start quest',{activity:'checkin',stops:[['Downtown','checkin','Slice Club Downtown'],['Riverside','checkin','Slice Club Riverside'],['Hillcrest','checkin','Slice Club Hillcrest']],reward:'Plus a free slice at Slice Club'});

const clamp=(n: number,a: number,b: number)=>Math.max(a,Math.min(n,b));
function art(canvas: HTMLCanvasElement,d: CampaignDesign,media?: Picture|null,logo?: Picture|null,transparent=false){
 const c=canvas.getContext('2d') as CanvasRenderingContext2D,W=1200,H=675;
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 c.clearRect(0,0,W,H);
 function paint(col: Fill,a=1){c.fillStyle=col;c.globalAlpha=clamp(a,0,1)}
 function rect(col: Fill,x: number,y: number,w: number,h: number,a=1){paint(col,a);c.fillRect(x,y,w,h)}
 function poly(col: Fill,ps: number[],a=1){paint(col,a);c.beginPath();for(let i=0;i<ps.length;i+=2)c.lineTo(ps[i],ps[i+1]);c.closePath();c.fill()}
 const grad=(x: number,y: number,u: number,v: number,...cols: [number,string][])=>{let g=c.createLinearGradient(x,y,u,v);for(let [k,h] of cols)g.addColorStop(k,h);return g};
 let seed=293438;
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const {base,accent,ink,look}=d;
 function brush(col: Fill,x: number,y: number,w: number,h: number,angle=0,opacity=1){
  c.save();c.translate(x,y);c.rotate(angle);
  for(let i=0;i<62;i++){
   let p=r(),y0=h*p,x0=r()*w*.055+(1-p)*h*.3,x1=w*(1-r()**2*.18)-p*h*.06,t=h*(.005+.055*r());
   poly(col,[x0,y0,x1,y0+(r()-.5)*t*2,x1-10,y0+t*.4,x0-3,y0+t],opacity*(.76+r()*.24))
  }
  poly(col,[h*.31,h*.14,w*.9,h*.08,w*.88,h*.82,0,h*.9],opacity);
  for(let i=0;i<63;i++){let a=r(),x0=r()*w,y0=a>.5?r()*.09*h:h*(.90+r()*.12);rect(col,x0,y0,(r()-.26)*.12*w,1+r()*2,r()*.85*opacity)}
  c.restore()
 }
 function dots(x: number,y: number,n: number,m: number,size: number){
  c.save();c.translate(x,y);c.rotate(-.12);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){let s=size*(1-i/n)*(1-j/m);paint(accent,.38);c.beginPath();c.arc(15*i,15*j,s,0,2*Math.PI);c.fill()}c.restore()
 }
 if(!transparent){
  rect(base,0,0,W,H);
  if(media){
   const mw=media.videoWidth||media.naturalWidth||media.width,mh=media.videoHeight||media.naturalHeight||media.height;
   if(mw&&mh){
    let shift=d.upload?0:mw/mh<1.25?420:d.asset==='play1'?148:d.asset==='sport1'?130:d.asset==='play3'?126:0;
    let k=Math.max((W-shift)/mw,H/mh)*d.zoom/100,w=mw*k,h=mh*k;
    let left=shift+(W-shift-w)*d.position/100,top=(H-h)*d.vertical/100;
    c.drawImage(media as CanvasImageSource,left,top,w,h);if(shift)rect(grad(shift,0,shift+280,0,[0,base],[1,base+"00"]),shift-1,0,285,H)
   }
  }
 }
 let dim=d.shade/100;
 rect(grad(0,80,940,0,[0,base],[.32,base+'ed'],[.64,base+'9a'],[1,base+'00']),0,0,W,H,dim);
 rect(grad(0,0,0,H,[0,'#00000058'],[.26,'#00000000'],[.66,'#00000000'],[1,base+'ba']),0,0,W,H,dim);
 if(look==='rush'){
  poly(base,[0,0,470,0,96,675,0,675],.26);
  poly(accent,[0,0,50,0,0,134],.95);
  for(let i=0;i<3;i++)poly(accent,[W-42-i*51,H,W+62-i*51,H-217,W+97-i*51,H-217,W-7-i*51,H],.88-i*.18);
  dots(-10,565,31,12,5);
 }else if(look==='summit'){
  brush(base,-120,560,1130,243,-.07,.68);
  brush(accent,848,679,558,108,-.23,.93);
  dots(-10,139,17,12,4.2)
 }else if(look==='brush'){
  brush(accent,-110,682,852,86,-.11,.96);dots(-4,155,23,16,4);
  for(let i=0;i<3;i++)brush(accent,W-158+i*71,690,585,20,-1.12,.76-i*.15)
 }else if(look==='edge'){
  poly(accent,[0,0,681,0,659,10,0,10]);poly(accent,[1200,358,1200,675,965,675],.97);
  poly(ink,[1200,280,1200,310,924,675,899,675],.8);dots(-10,495,29,15,4.5)
 }else{
  rect(accent,65,577,140,9);rect(ink,217,577,38,9)
 }
 function mark(x: number,y: number,s: number){
  c.save();c.translate(x,y);c.scale(s/100,s/100);
  if(d.symbol==='flash'){poly(accent,[48,0,95,0,60,37,90,37,13,100,39,54,9,54])}
  if(d.symbol==='car'){paint(accent);c.beginPath();c.roundRect(0,0,100,100,23);c.fill();c.fillStyle='#07548c';c.fill(new Path2D('M17 49L23 46 31 30Q32 27 38 27H62Q68 27 70 31L77 46 84 49V72H75V66H26V72H17ZM30 46H70L64 33H36ZM24 52V59H36V55ZM76 52L64 55V59H76Z'),'evenodd')}
  if(d.symbol==='apex'){poly(accent,[0,87,55,8,102,87,76,87,54,49,27,87]);poly(ink,[39,87,54,67,66,87])}
  if(d.symbol==='bars'){for(let i=0;i<3;i++)poly(i===2?accent:ink,[i*29,86,22+i*29,86,40+i*29,42-i*15,18+i*29,42-i*15])}
  if(d.symbol==='pulse'){paint(accent);for(let i=0;i<5;i++){let h=[31,64,96,55,31][i];c.beginPath();c.roundRect(i*21,50-h/2,14,h,7);c.fill()}}
  if(d.symbol==='slice'){poly(accent,[0,19,98,19,50,99]);for(let [x,y] of [[33,39],[63,39],[50,62]]){paint(base);c.beginPath();c.arc(x,y,7,0,7);c.fill()}}
  c.restore()
 }
 let sx=64;
 if(logo){
  let k=Math.min(270/logo.width,94/logo.height);
  c.globalAlpha=1;c.drawImage(logo as CanvasImageSource,sx,78-logo.height*k/2,logo.width*k,logo.height*k);sx+=logo.width*k+18
 }else if(d.symbol!=='none'){mark(sx,48,65);sx+=77}
 if(d.brand){
  c.save();c.translate(sx,96);if(!['car','none'].includes(d.symbol)&&!logo)c.transform(1,0,-.14,1,0,0);
  paint(ink);c.font='44px Mont';c.scale(Math.min(1,(850-sx)/c.measureText(d.brand.toUpperCase()).width),1);
  c.fillText(d.brand.toUpperCase(),0,0);c.restore()
 }
 // The live canvas and all exports use the same cap-height, bounds and baseline math.
 function type(t: string,x: number,y: number,h: number,max: number,col: string,italic: number,stretch=1){
  if(!t)return;
  c.save();c.translate(x,y);c.transform(1,0,-italic,1,0,0);paint(col);c.font='200px '+d.font;
  let ch=c.measureText('H').actualBoundingBoxAscent,tw=c.measureText(t).width;
  let sy=h/ch,sx=Math.min(max/(tw||1),sy*stretch);
  if(sx<sy*.61)sy=Math.max(sy*.5,sx/.61);
  c.scale(sx,sy);c.lineJoin='round';c.strokeStyle=col;c.lineWidth=d.font==='Oswald'?4.2:2;
  c.strokeText(t,0,0);c.fillText(t,0,0);c.restore()
 }
 c.save();c.translate(60,clamp(532+d.offset,434,610));c.rotate(d.tilt*Math.PI/180);
 let scale=d.scale/100,ital=look==='line'?0:look==='summit'?.08:.13;
 let first=d.headline.toUpperCase(),second=d.accentLine.toUpperCase(),a=first.length<6?146:122,b=second.length<=6?172:126;
 if(look==='summit'){a=115;b=135;brush(accent,-13,36,540,18,-.02,.98)}
 if(look==='rush')brush(accent,-8,42,Math.min(530,second.length*90),18,-.022,.98);
 if(look==='brush'){a=128;b=second.length<6?188:139}
 if(look==='edge'){a=105;b=129;poly(accent,[-25,23,648,23,627,48,-28,48])}
 if(look==='line'){a=119;b=151}
 if(!second){a=171;b=0}
 if(!first)b=174;
 let room=clamp((530+d.offset)-145,286,476);
 scale=Math.min(scale,room/((first?a:0)+b+24));
 c.scale(scale,scale);
 type(first,second?22:0,second?-b-23:0,a,614,ink,ital,1.01);
 type(second,0,0,b,look==='summit'?675:645,accent,ital,1.06);
 c.restore();c.globalAlpha=1
}

export { groups, galleryPhotos, looks, fonts, eventNames, verification, catalog, clamp, art };
