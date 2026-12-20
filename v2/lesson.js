const API='https://clearwords-stage2-api.onrender.com';
const params=new URLSearchParams(location.search);
const language=params.get('language')||localStorage.getItem('cw_v2_language')||'yoruba';
const names={yoruba:'Yorùbá',igbo:'Igbo',hausa:'Hausa',pidgin:'Nigerian Pidgin',urhobo:'Urhobo',itsekiri:'Itsekiri'};
let curriculum=null,level=null,items=[],index=0,quiz=[],quizIndex=0,quizCorrect=0,answered=false;
const $=id=>document.getElementById(id);
const setText=(id,value)=>{const el=$(id);if(el)el.textContent=value||'';};
const show=(id)=>$(id).classList.remove('hidden');
const hide=(id)=>$(id).classList.add('hidden');

async function init(){
  setText('lesson-language',names[language]||language);
  localStorage.setItem('cw_v2_language',language);
  try{
    const response=await fetch('../data/v2/'+encodeURIComponent(language)+'.json');
    if(!response.ok)throw new Error('Curriculum unavailable');
    curriculum=await response.json();
    renderLevels();
  }catch(error){
    setText('lesson-title','This language content is not available yet.');
    setText('lesson-description','There is no curriculum file for this language in this preview. No lessons have been invented.');
  }
}
function renderLevels(){
  setText('lesson-title','Choose a place to begin.');
  setText('lesson-description','Explore a topic, then work through words, dialogue and context. You can move around instead of following a fixed level order.');
  const wrap=$('level-picker');wrap.innerHTML='';
  (curriculum.levels||[]).forEach(entry=>{
    const button=document.createElement('button');button.className='language-option';
    const left=document.createElement('span'),strong=document.createElement('strong'),small=document.createElement('small'),arrow=document.createElement('span');
    strong.textContent=entry.title||('Level '+entry.level);
    small.textContent=(entry.topic||'Language practice')+' · '+(entry.vocabulary||[]).length+' words · '+(entry.dialogue||[]).length+' dialogue lines';
    arrow.textContent='→';left.append(strong,small);button.append(left,arrow);button.onclick=()=>openLevel(entry);wrap.appendChild(button);
  });
}
function openLevel(entry){
  level=entry;
  items=[
    ...(entry.vocabulary||[]).map(item=>({...item,_type:'vocabulary'})),
    ...(entry.dialogue||[]).map(item=>({...item,_type:'dialogue'})),
    ...(entry.grammarPoints||[]).map(item=>({...item,_type:'grammar'}))
  ];
  if(!items.length){setText('lesson-description','This level does not contain practice items yet.');return;}
  index=0;hide('level-picker');show('lesson-stage');
  setText('lesson-title',entry.title||('Level '+entry.level));
  setText('lesson-eyebrow',entry.topic||'YOUR LEARNING PATH');
  renderItem();
}
function audioUrl(item){
  if(!item.audioId)return null;
  const folder=item._type==='dialogue'?'dialogue':'vocabulary';
  return 'https://megxgmsivslzdxaqxxpl.supabase.co/storage/v1/object/public/audio/'+language+'/'+folder+'/'+encodeURIComponent(item.audioId)+'.mp3';
}
function renderItem(){
  const item=items[index],type=item._type;
  $('lesson-progress').style.width=((index+1)/items.length*100)+'%';
  setText('item-type',type==='dialogue'?'DIALOGUE':type==='grammar'?'CONTEXT & PATTERN':'WORD');
  setText('item-word',type==='dialogue'?(item.speaker?item.speaker+': ':'')+item.text:type==='grammar'?item.concept:item.word);
  const translation=$('item-translation');
  translation.textContent=type==='grammar'?item.explanation:item.translation||'';
  translation.classList.add('hidden');
  $('reveal-translation').textContent=type==='grammar'?'Read explanation':'Show meaning';
  $('reveal-translation').onclick=()=>{translation.classList.toggle('hidden');$('reveal-translation').textContent=translation.classList.contains('hidden')?(type==='grammar'?'Read explanation':'Show meaning'):'Hide';};
  setText('item-example',type==='grammar'?(item.pattern||((item.examples||[]).join(' · '))):item.example||item.audioContext||'Notice how the expression is used, then try it in your own words.');
  const src=audioUrl(item),play=$('play-audio');
  play.disabled=!src;play.onclick=()=>{if(!src)return;const audio=new Audio(src);audio.play().catch(()=>setText('audio-note','This recording could not be played.'));};
  setText('audio-note',src?'Audio recording available':'No mapped recording for this item.');
  $('previous-item').disabled=index===0;
  $('next-item').textContent=index===items.length-1?'Finish lesson →':'Next →';
  const note=item.culturalNote||item.audioContext||'';
  if(note){setText('item-example',($('item-example').textContent?$('item-example').textContent+' ':'')+note);}
}
function startQuiz(){
  const pool=(level.vocabulary||[]).filter(item=>item.word&&item.translation);
  if(pool.length<3){setText('lesson-description','There are not enough vocabulary items in this level to create a practice check.');return;}
  quiz=pool.slice(0,Math.min(5,pool.length)).map(item=>{
    const distractors=pool.filter(other=>other.id!==item.id&&other.translation!==item.translation).slice(0,3).map(other=>other.translation);
    return {item,options:[item.translation,...distractors].sort(()=>Math.random()-.5)};
  });
  quizIndex=0;quizCorrect=0;answered=false;hide('lesson-stage');show('quiz-stage');renderQuiz();
}
function renderQuiz(){
  const question=quiz[quizIndex];answered=false;
  setText('quiz-prompt','What does “'+question.item.word+'” mean?');
  setText('quiz-feedback','Choose the best answer.');
  const wrap=$('quiz-options');wrap.innerHTML='';
  question.options.forEach(option=>{
    const button=document.createElement('button');button.className='answer-option';button.textContent=option;
    button.onclick=()=>{
      if(answered)return;answered=true;
      const correct=option===question.item.translation;if(correct)quizCorrect++;
      wrap.querySelectorAll('button').forEach(candidate=>{candidate.disabled=true;if(candidate.textContent===question.item.translation)candidate.classList.add('selected');});
      setText('quiz-feedback',correct?'Correct.':('The stored meaning is: '+question.item.translation));
      recordEvidence(question.item,correct);
    };
    wrap.appendChild(button);
  });
  $('quiz-next').textContent=quizIndex===quiz.length-1?'Finish →':'Next →';
}
async function recordEvidence(item,correct){
  const token=localStorage.getItem('cw_jwt');if(!token)return;
  try{
    const response=await fetch(API+'/api/learner/evidence',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({language,skill:'vocabulary',activityId:item.id||item.audioId||('level-'+level.level+'-vocab'),evidenceType:'practice',score:correct?100:0,itemCount:1,contentReviewStatus:item.reviewStatus==='verified'?'verified':'provisional'})});
    if(!response.ok)throw new Error('Evidence sync failed');
  }catch(error){setText('quiz-feedback',$('quiz-feedback').textContent+' Your result is only on this device for now.');}
}
function finish(){
  hide('quiz-stage');show('lesson-done');
  setText('lesson-description','You answered '+quizCorrect+' of '+quiz.length+' correctly in this practice check.');
  const done=$('lesson-done');
  const result=document.createElement('p');result.className='muted';result.textContent='This is practice feedback, not an official language-proficiency score. Unreviewed curriculum does not update your verified skill estimate.';
  done.appendChild(result);
}
$('start-check').onclick=startQuiz;
$('previous-item').onclick=()=>{index=Math.max(0,index-1);renderItem();};
$('next-item').onclick=()=>{if(index<items.length-1){index++;renderItem();}else startQuiz();};
$('quiz-next').onclick=()=>{if(!answered){setText('quiz-feedback','Choose an answer first.');return;}quizIndex++;if(quizIndex<quiz.length)renderQuiz();else finish();};
init();
