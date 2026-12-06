(function(){
var C=window.PCFG||{key:'teikyo-lp-v1',course:['Mathematics for Business II — Final examination','ຄະນິດສາດທຸລະກິດ II — ສອບເສັງພາກຮຽນ'],chap:['Chapters 2–3: Linear Programming · The Simplex Method','ບົດທີ 2–3: ການວາງແຜນເສັ້ນຊື່ · ວິທີ Simplex'],instr:['Answer ALL SIX questions (three from each chapter). Total: 100 marks. Show all working: marks are awarded for method as well as the final answer. Time allowed: 90 minutes.','ຕອບທັງ 6 ຂໍ້ (ບົດລະ 3 ຂໍ້). ລວມ 100 ຄະແນນ. ສະແດງວິທີເຮັດທັງໝົດ: ໃຫ້ຄະແນນທັງວິທີ ແລະ ຄໍາຕອບສຸດທ້າຍ. ເວລາ 90 ນາທີ.'],secs:{A:['Section A — Chapter 2: Linear Programming (An Introduction)','ພາກ A — ບົດທີ 2: ການວາງແຜນເສັ້ນຊື່ (ບົດນໍາ)'],B:['Section B — Chapter 3: The Simplex Method','ພາກ B — ບົດທີ 3: ວິທີ Simplex']},cardline:['6 questions · 100 marks · 90 min','6 ຂໍ້ · 100 ຄະແນນ · 90 ນາທີ']};
var KEY=C.key, store={};
try{store=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
function save(){localStorage.setItem(KEY,JSON.stringify(store))}
var $=function(id){return document.getElementById(id)};
var L=window.LP, cur=null, timer=null;
function math(el){if(window.renderMathInElement)renderMathInElement(el,{delimiters:[{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false});else setTimeout(function(){math(el)},150)}
function st(p){store[p.id]=store[p.id]||{m:{},open:{},t:0};return store[p.id]}
function total(p){var s=store[p.id];if(!s)return null;var k=Object.keys(s.m);if(!k.length)return null;return [k.reduce(function(a,q){return a+(+s.m[q]||0)},0),k.length]}
function fmt(t){var m=Math.floor(t/60),s=t%60;return m+':'+(s<10?'0':'')+s}

function renderHome(){
  stopTimer(); cur=null; $('stage').hidden=true; $('home').hidden=false;
  var done=0;
  $('cards').innerHTML=L.map(function(p,i){
    var t=total(p), full=t&&t[1]===p.qs.length; if(full)done++;
    return '<div class="card'+(full?' done':'')+(p.real?' real':'')+'"><h3>'+T(p.name,p.lo)+'</h3><p>'+T(p.sub,p.losub||(p.id==='past'?'ຂໍ້ສອບຈິງ ພ້ອມວິທີແກ້ທຸກຂັ້ນຕອນ':'ໂຄງສ້າງ ແລະ ຄວາມຍາກດຽວກັນ, ຕົວເລກໃໝ່'))+'</p><p class="score">'+(t?T('Self-marked: ','ຄະແນນຕົນເອງ: ')+t[0]+' / 100 ('+t[1]+'/'+p.qs.length+' '+T('questions','ຂໍ້')+')':T((p.cardline||C.cardline)[0],(p.cardline||C.cardline)[1]))+'</p><button data-i="'+i+'">'+(store[p.id]?T('Continue','ເຮັດຕໍ່'):T('Open paper','ເປີດ'))+'</button></div>';
  }).join('');
  $('pbar-fill').style.width=Math.round(done/L.length*100)+'%';
  $('pbar-text').textContent=done+' / '+L.length+T(' papers self-marked',' ຊຸດທີ່ໃຫ້ຄະແນນແລ້ວ');
}
function startTimer(){stopTimer();timer=setInterval(function(){var s=st(cur);s.t=(s.t||0)+1;if(s.t%10===0)save();var c=$('lclock');if(c){c.textContent=fmt(Math.max(0,5400-s.t));c.parentNode.classList.toggle('late',s.t>5400)}},1000)}
function stopTimer(){if(timer)clearInterval(timer);timer=null;save()}

function renderPaper(){
  var p=cur, s=st(p), t=total(p);
  var h='<div class="xhead"><button id="lback">← '+T('All papers','ທຸກຊຸດ')+'</button><strong>'+T(p.name,p.lo)+'</strong><span class="clock">⏱ <span id="lclock">'+fmt(Math.max(0,5400-(s.t||0)))+'</span> <button id="ltime">'+(timer?T('Pause','ຢຸດ'):T('Start 90-min timer','ເລີ່ມຈັບເວລາ 90 ນາທີ'))+'</button></span></div>';
  h+='<div class="lphead"><p><b>'+T(C.course[0],C.course[1])+'</b> · '+T(C.chap[0],C.chap[1])+'</p><p>'+T((p.instr||C.instr)[0],(p.instr||C.instr)[1])+'</p>'+(p.tables?'<details class="lpmore" open><summary>'+T('Table values you may need','ຄ່າຈາກຕາຕະລາງທີ່ອາດຕ້ອງໃຊ້')+'</summary>'+p.tables+'</details>':'')
   +'<p><button id="lall">'+T('Show all model answers','ເບິ່ງຄໍາຕອບທັງໝົດ')+'</button> <button id="lnone">'+T('Hide all','ເຊື່ອງທັງໝົດ')+'</button> <span class="score" id="ltot">'+(t?T('Your marks: ','ຄະແນນຂອງທ່ານ: ')+t[0]+' / 100':'')+'</span></p></div>';
  var lastSec='';
  p.qs.forEach(function(q){
    if(q.sec!==lastSec){lastSec=q.sec;h+='<h2>'+T(((p.secs||C.secs)[q.sec])[0],((p.secs||C.secs)[q.sec])[1])+'</h2>'}
    var open=!!s.open[q.n], mk=s.m[q.n];
    h+='<div class="xq lpq" id="lq'+q.n+'"><div class="xqh"><b>'+T('Question ','ຂໍ້ ')+q.n+'. '+q.title+'</b> <span class="muted">['+q.marks+' '+T('marks','ຄະແນນ')+']</span></div>'+q.q
     +'<p><button class="lshow primary" data-q="'+q.n+'">'+(open?T('Hide model answer','ເຊື່ອງຄໍາຕອບ'):T('Show model answer','ເບິ່ງຄໍາຕອບຕົວແບບ'))+'</button></p>'
     +'<div class="model lpsol"'+(open?'':' hidden')+'><div class="mh">'+T('Model answer','ຄໍາຕອບຕົວແບບ')+'</div>'+q.s
     +'<p class="lpmark">'+T('My marks for this question:','ຄະແນນຂອງຂ້ອຍໃນຂໍ້ນີ້:')+' <input type="number" min="0" max="'+q.marks+'" step="1" data-q="'+q.n+'" value="'+(mk!=null?mk:'')+'"> / '+q.marks+' <button class="lfull" data-q="'+q.n+'" data-m="'+q.marks+'">'+T('Full marks','ຄະແນນເຕັມ')+'</button></p></div></div>';
  });
  h+='<p><button id="lback2">← '+T('All papers','ທຸກຊຸດ')+'</button></p>';
  var el=$('stage'); el.innerHTML=h; math(el);
}
function open(i,qn){
  cur=L[i]; st(cur); save(); $('home').hidden=true; $('stage').hidden=false; renderPaper();
  if(qn){var q=$('lq'+qn);if(q)q.scrollIntoView()}else window.scrollTo(0,0);
  history.replaceState(null,'','#'+cur.id);
}
function upd(){var t=total(cur),e=$('ltot');if(e)e.textContent=t?T('Your marks: ','ຄະແນນຂອງທ່ານ: ')+t[0]+' / 100':''}

document.addEventListener('click',function(e){
  var b=e.target.closest('button'); if(!b)return;
  if(b.dataset.i!=null&&b.closest('#cards')){open(+b.dataset.i);return}
  if(b.id==='lback'||b.id==='lback2'){history.replaceState(null,'',location.pathname);renderHome();window.scrollTo(0,0);return}
  if(b.id==='resetL'){store={};save();renderHome();return}
  if(!cur)return;
  var s=st(cur);
  if(b.id==='ltime'){if(timer){stopTimer();b.textContent=T('Resume timer','ເລີ່ມຕໍ່')}else{startTimer();b.textContent=T('Pause','ຢຸດ')}return}
  if(b.id==='lall'||b.id==='lnone'){cur.qs.forEach(function(q){s.open[q.n]=b.id==='lall'});save();var y=window.scrollY;renderPaper();window.scrollTo(0,y);return}
  if(b.classList.contains('lshow')){var n=b.dataset.q;s.open[n]=!s.open[n];save();var box=b.closest('.lpq').querySelector('.lpsol');box.hidden=!s.open[n];b.textContent=s.open[n]?T('Hide model answer','ເຊື່ອງຄໍາຕອບ'):T('Show model answer','ເບິ່ງຄໍາຕອບຕົວແບບ');return}
  if(b.classList.contains('lfull')){s.m[b.dataset.q]=+b.dataset.m;save();b.parentNode.querySelector('input').value=b.dataset.m;upd();return}
});
document.addEventListener('input',function(e){
  var t=e.target; if(!cur||!t.matches('.lpmark input'))return;
  var s=st(cur), v=t.value===''?null:Math.max(0,Math.min(+t.max,Math.round(+t.value)));
  if(v==null)delete s.m[t.dataset.q];else s.m[t.dataset.q]=v; save(); upd();
});
document.addEventListener('langchange',function(){if(cur){var y=window.scrollY;renderPaper();window.scrollTo(0,y)}else renderHome()});
var h=location.hash.slice(1), k=L.map(function(p){return p.id}).indexOf(h);
if(k>=0)open(k);else renderHome();
window.addEventListener('hashchange',function(){var j=L.map(function(p){return p.id}).indexOf(location.hash.slice(1));if(j>=0)open(j)});
})();
