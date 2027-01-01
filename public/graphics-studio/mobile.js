/* Dime mobile campaign view. Supply onAction to route intent to an authenticated host.
   Demo state is local and never authorizes rewards. See the included handoff notes. */
window.DimeMobile=function(root,d,{demo=false,onAction,onBack,state={},mediaHTML}={}){
 const e=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
 const rgb=d.button.match(/[0-9a-f]{2}/gi).map(s=>parseInt(s,16)/255).map(v=>v<.04045?v/12.92:((v+.055)/1.055)**2.4);
 const fg=(.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2])>.22?'#101319':'white';
 const svg=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
 const trophy=svg('<path d="M7 3h10v6a5 5 0 1 1-10 0ZM7 5H3v2q0 5 5 5m9-7h4v2q0 5-5 5m-4 2v4m-4 3h8m-7 0h6"/>');
 const clock=svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>');
 const progress=d.group==='Quests',score=d.id==='score',prediction=d.group==='Predictions',amount=Number(d.points)||0;
 const steps=d.stops.length?d.stops:Array.from({length:Math.min(30,d.count||0)},(_,i)=>[(d.unit==='week'?'Week ':d.unit==='day'?'Day ':'Game ')+(i+1),d.activity,d.target]);
 const art=mediaHTML||((d.media?.video?'<video src="'+e(d.media.video)+'" autoplay muted loop playsinline></video><img src="overlay.png" alt="">':'<img src="banner.png" alt="'+e(d.headline+' '+d.accentLine)+'">'));
 let selected=-1,scores=['',''],started=!!state.started,done=new Set(state.completedSteps||[]),sent=!!state.submitted,message=state.message||'',pending=false;
 root.classList.add('dime-mobile');root.style.setProperty('--dm-btn',d.button);root.style.setProperty('--dm-hi',d.accent);root.style.setProperty('--dm-fg',fg);
 root.innerHTML='<div class="dm-top">'+(onBack?'<button class="dm-close" aria-label="Back">'+svg('<path d="M20 12H4m7 7-7-7 7-7"/>')+'</button>':'')+'<span>'+e(d.group)+'</span></div><div class="dm-scroll"><div class="dm-art">'+art+'</div><div class="dm-main"><div class="dm-title"><span>'+e(d.brand)+'</span> '+e(d.name)+(d.group==='Challenges'&&!/challenge$/i.test(d.name)?' Challenge':progress&&!/quest$/i.test(d.name)?' Quest':'')+'</div><div class="dm-details">'+e(d.description)+'</div>'+(amount||d.reward?'<div class="dm-reward"><i>'+trophy+'</i><div>'+(amount?'<strong>+'+amount.toLocaleString('en-US')+' <em>D</em></strong>':'')+'<small>'+e(d.reward||(progress?'Complete the quest to earn Dimes':'Complete this activity to earn Dimes'))+'</small></div></div>':'')+'<div class="dm-activity"></div></div></div><div class="dm-bottom"><div class="dm-message" role="status"></div><button class="dm-cta"></button>'+(d.end?'<div class="dm-end">'+clock+' Ends '+e(d.end)+'</div>':'')+'</div>';
 let clip=root.querySelector('.dm-art video');
 if(clip){
  const x=100*d.media.x+'%',y=100*d.media.y+'%';
  clip.style.objectPosition=x+' '+y;clip.style.transformOrigin=x+' '+y;clip.style.transform='scale('+d.media.zoom+')';
  clip.parentElement.style.overflow='hidden'
 }
 const $=s=>root.querySelector(s),act=$('.dm-activity'),cta=$('.dm-cta');
 if(onBack)$('.dm-close').onclick=onBack;
 function update(){
  const count=done.size,all=count===steps.length;
  $('.dm-message').textContent=message;
  if(progress){
   const word=d.id==='passport'?'Locations':d.id==='streak'?'Streak':d.id==='milestone'?'Progress':'Stops';
   act.innerHTML='<div class="dm-progress">'+word+'<small>'+count+' of '+steps.length+' completed</small></div><div class="dm-line">'+steps.map((s,i)=>'<i class="'+(done.has(i)?'yes':'')+'"></i>').join('')+'</div><div class="dm-items">'+steps.map(([title,type,ref],i)=>{
    const locked=(d.ordered||d.id==='streak')&&i>count;
    return '<button data-step="'+i+'" class="dm-step '+(done.has(i)?'dm-selected':'')+'" '+(locked||sent||pending||done.has(i)?'disabled':'')+'><span>'+(done.has(i)?'✓':i+1)+'</span><span>'+e(title)+'<small>'+e(ref)+'</small></span>'+(d.stepPoints?'<b>+'+d.stepPoints+'</b>':'')+'</button>'
   }).join('')+'</div>';
   act.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>send(started?'step':'start',Number(b.dataset.step)));
  }else if(score){
   if(!act.children.length){act.innerHTML='<div class="dm-section">'+e(d.prompt)+'</div><div class="dm-items dm-options">'+d.choices.map((t,i)=>'<label>'+e(t)+'<input type="number" min="0" max="999" step="1" inputmode="numeric" placeholder="0" aria-label="'+e(t)+' score"></label>').join('')+'</div>';act.querySelectorAll('input').forEach((v,i)=>v.oninput=()=>{scores[i]=v.value})}
   act.querySelectorAll('input').forEach(v=>v.disabled=sent||pending)
  }else if(d.choices.length){
   act.innerHTML='<div class="dm-section">'+e(d.prompt)+'</div><div class="dm-items '+(d.choices.every(t=>t.length<18)?'dm-options':'')+'">'+d.choices.map((t,i)=>'<button aria-pressed="'+(selected===i)+'" class="'+(selected===i?'dm-selected':'')+'" '+(sent||pending?'disabled':'')+'>'+e(t)+'</button>').join('')+'</div>';
   act.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{selected=i;message='';update();act.querySelectorAll('button')[i].focus({preventScroll:true})})
  }else act.innerHTML='<div class="dm-items"><div class="dm-step"><span>✓</span><span>'+e(d.target)+(d.id==='content'?'<small>Watch at least '+e(d.threshold)+'%</small>':'')+'</span></div></div>';
  cta.disabled=sent||pending;
  cta.textContent=pending?'Sending…':sent?(prediction?'Prediction submitted':progress?'Quest complete':d.group==='Voting'?'Vote submitted':'Completed'):progress&&started?(all?'Finish quest':'Continue quest'):d.cta
 }
 async function send(type,index){
  if(sent||pending)return;
  if(type==='submit'){
   if(score&&scores.some(t=>!/^\d{1,3}$/.test(t))){message='Enter a score from 0 to 999 for each team.';return update()}
   if(!score&&d.choices.length&&selected<0){message='Choose an option to continue.';return update()}
  }
  if(!demo){
   pending=true;update();
   try{let s=await onAction({type,templateId:d.id,stepIndex:index,selectedIndex:selected,scores:score?scores.map(Number):undefined});
    if(!s)throw Error('Waiting for confirmation.');
    started=s.started??started;done=new Set(s.completedSteps||done);sent=!!s.submitted;message=s.message||''
   }catch(err){message=err.message||'Please try again.'}
   finally{pending=false;update()}return
  }
  if(type==='start'){started=true;message='Preview • Choose a stop to test progress.';update();act.scrollIntoView({block:'nearest'});return}
  if(type==='step'){done.add(index);message='Preview • '+done.size+' of '+steps.length+' completed';if(done.size<steps.length)return update()}
  if(d.id==='trivia'&&selected!==d.correct){message='Try another answer.';return update()}
  sent=true;message=prediction?'Preview • Awaiting the game result.':'Preview complete. No rewards issued.';update()
 }
 cta.onclick=()=>{let next=steps.findIndex((s,i)=>!done.has(i));send(!progress?'submit':!started?'start':next<0?'finish':'step',progress&&started&&next>=0?next:undefined)};
 update();return {reset:()=>{selected=-1;scores=['',''];started=sent=false;done.clear();message='';act.innerHTML='';update();$('.dm-scroll').scrollTop=0}}
};
