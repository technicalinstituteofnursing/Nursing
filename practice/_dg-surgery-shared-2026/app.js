
(function(){
'use strict';
const D=window.DATA_GROUP_QUIZ,letters=['A','B','C','D'];
const root=document.getElementById('mainContent'),nav=document.getElementById('navigator'),filled=document.getElementById('fill'),meter=document.getElementById('meter'),meta=document.getElementById('meta');
if(!D||!Array.isArray(D.questions)){root.textContent='Quiz data could not be loaded.';return}
const storage='DATA_GROUP_PRACTICE_V1:'+D.slug;
let answer={},cur=0,view='quiz',review=null,essayFrom='quiz';
try{const r=JSON.parse(localStorage.getItem(storage)||'{}');if(r&&typeof r==='object'){answer=r.answers||{};cur=Number.isInteger(r.cur)?Math.min(Math.max(0,r.cur),D.questions.length-1):0}}catch(e){}
function save(){try{localStorage.setItem(storage,JSON.stringify({answers:answer,cur:cur,savedAt:Date.now()}))}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))}
function stats(){let done=0,good=0;D.questions.forEach((q,i)=>{if(letters.includes(answer[i])){done++;if(answer[i]===q.correct)good++}});return {done,good,wrong:done-good,total:D.questions.length}}
function currentOrder(){return review&&review.length?review:D.questions.map((_,i)=>i)}
function drawNav(){const s=stats();filled.style.width=(100*s.done/s.total)+'%';meter.textContent=s.done+' / '+s.total+' answered';meta.textContent=s.good+' correct · '+s.wrong+' incorrect';document.getElementById('asideScore').textContent=s.good+' / '+s.total;
 nav.innerHTML=D.questions.map((q,i)=>'<button class="navbtn '+(i===cur&&view==='quiz'?'here ':'')+(answer[i]?answer[i]===q.correct?'good':'bad':'')+'" type="button" aria-label="Go to original question '+q.n+'" title="Original question '+q.n+'" data-jump="'+i+'">'+q.n+'</button>').join('');
 nav.querySelectorAll('[data-jump]').forEach(b=>b.addEventListener('click',()=>{cur=+b.dataset.jump;review=null;view='quiz';save();render()}))}
function drawQuestion(){
const q=D.questions[cur],chosen=answer[cur],answered=letters.includes(chosen),idx=currentOrder().indexOf(cur),order=currentOrder();
let options=q.options.map((s,i)=>{const L=letters[i],cl=answered?(L===q.correct?'right':L===chosen?'wrong':''):'';return '<button type="button" class="option '+cl+'" data-option="'+L+'" '+(answered?'disabled':'')+'><span class="letter">'+L+'</span><span>'+esc(s)+'</span></button>'}).join('');
let feedback=answered?'<div class="feedback" role="status"><div class="feedbackheading '+(chosen===q.correct?'yes':'no')+'">'+(chosen===q.correct?'✓ Correct answer':'✕ Incorrect answer')+'</div><div class="answerline">Correct answer: <b>'+q.correct+') '+esc(q.options[letters.indexOf(q.correct)])+'</b></div><div class="arabic" dir="rtl" lang="ar">'+esc(q.arabic)+'</div></div>':'';
root.innerHTML='<article class="card"><div class="qtop"><span class="number">ORIGINAL QUESTION '+q.n+'</span><span class="status">'+(idx+1)+' / '+order.length+(review?' · Mistakes practice':'')+'</span></div><h2 class="question">'+esc(q.text)+'</h2><div class="options">'+options+'</div>'+feedback+'<div class="actions"><button type="button" id="prev" class="btn" '+(idx<=0?'disabled':'')+'>← Previous</button><button type="button" id="next" class="btn primary">'+(idx===order.length-1?'View Results':'Next Question →')+'</button></div></article>';
root.querySelectorAll('[data-option]').forEach(b=>b.addEventListener('click',()=>{if(!answer[cur]){answer[cur]=b.dataset.option;save();render()}}));
root.querySelector('#prev').addEventListener('click',()=>{if(idx>0){cur=order[idx-1];view='quiz';save();render()}});
root.querySelector('#next').addEventListener('click',()=>{if(idx+1<order.length){cur=order[idx+1];view='quiz';save();render()}else{view='results';render()}});
}
function drawResults(){
const s=stats(),pct=Math.round(100*s.good/s.total),missed=D.questions.map((q,i)=>i).filter(i=>answer[i]&&answer[i]!==D.questions[i].correct),unanswered=s.total-s.done;
root.innerHTML='<section class="card"><span class="number">PRACTICE SUMMARY</span><h2>Here is your score</h2><div class="resultscore">'+pct+'%</div><p class="resultmeta">'+s.good+' correct answers out of '+s.total+' questions'+(unanswered?' · '+unanswered+' still unanswered':'')+'</p><div class="scoregrid"><div><strong>'+s.good+'</strong><span>Correct</span></div><div><strong>'+s.wrong+'</strong><span>Incorrect</span></div><div><strong>'+unanswered+'</strong><span>Not answered</span></div></div><div class="toolrow"><button class="btn primary" id="reviewMistakes" '+(!missed.length?'disabled':'')+'>Retry incorrect ('+missed.length+')</button><button class="btn" id="continueQuiz">Continue practice</button><button class="btn" id="viewEssayResult" '+(!D.essayModel?'disabled':'')+'>Essay study</button><button class="btn danger" id="reset">Reset all answers</button></div><div class="sourcewrap"><details><summary>Original PDF model answer key · English + Arabic</summary><pre class="source">'+esc(D.originalAnswerKey)+'</pre></details></div></section>';
root.querySelector('#reviewMistakes').addEventListener('click',()=>{if(!missed.length)return;review=missed;missed.forEach(i=>delete answer[i]);cur=missed[0];view='quiz';save();render()});
root.querySelector('#continueQuiz').addEventListener('click',()=>{view='quiz';review=null;const i=D.questions.findIndex((q,i)=>!answer[i]);if(i>=0)cur=i;save();render()});
root.querySelector('#viewEssayResult').addEventListener('click',()=>{essayFrom='results';view='essay';render()});
root.querySelector('#reset').addEventListener('click',()=>{if(confirm('Reset all answers for this exam?')){answer={};review=null;cur=0;view='quiz';save();render()}});
}
function drawEssay(){root.innerHTML='<article class="card"><span class="number">ORIGINAL ESSAY QUESTION · NOT SCORED</span><h2>Essay study & model answer</h2><p class="fine">The original essay and model answer are preserved separately from the four-choice practice quiz.</p><h3>Question</h3><pre class="source essaypre">'+esc(D.essayQuestion||'See the original model answer below.')+'</pre><h3>Original model answer · English + Arabic</h3><pre class="source essaypre">'+esc(D.essayModel||'Not included in this source file.')+'</pre><div class="actions"><button class="btn primary" id="back">← Back to '+(essayFrom==='results'?'results':'questions')+'</button></div></article>';
root.querySelector('#back').addEventListener('click',()=>{view=essayFrom;render()})}
function render(){document.title=D.title+' | DATA GROUP Practice';document.getElementById('headerTitle').textContent=D.title;document.getElementById('smallTitle').textContent=D.short;document.getElementById('note').textContent=D.note;
drawNav();if(view==='results')drawResults();else if(view==='essay')drawEssay();else drawQuestion();
document.getElementById('essayBtn').disabled=!D.essayModel;document.getElementById('essayBtn').onclick=()=>{essayFrom=view;view='essay';render()};
document.getElementById('scoreBtn').onclick=()=>{view='results';render()};
document.getElementById('quizBtn').onclick=()=>{view='quiz';render()}}
document.addEventListener('keydown',e=>{if(view!=='quiz'||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;
const k=e.key;if(/^[1-4]$/.test(k)&&!answer[cur]){answer[cur]=letters[+k-1];save();render()}else if(k==='ArrowRight'){const o=currentOrder(),i=o.indexOf(cur);if(i<o.length-1){cur=o[i+1];save();render()}}else if(k==='ArrowLeft'){const o=currentOrder(),i=o.indexOf(cur);if(i>0){cur=o[i-1];save();render()}}});
render();
})();