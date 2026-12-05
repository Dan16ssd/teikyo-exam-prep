(function(){
var KEY='teikyo-reading-v1', store={};
try{store=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
function save(){localStorage.setItem(KEY,JSON.stringify(store))}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
var $=function(id){return document.getElementById(id)};
var R=window.READ, LET='ABCDEFGH', cur=null, timer=null;

function renderHome(){
  var passed=R.filter(function(r){return store[r.id]&&store[r.id].best>=80}).length;
  $('pbar-fill').style.width=Math.round(passed/R.length*100)+'%';
  $('pbar-text').textContent=passed+' / '+R.length+T(' passages passed (≥ 80%)',' ບົດທີ່ຜ່ານ (≥ 80%)');
  $('cards').innerHTML=R.map(function(r,i){
    var s=store[r.id], best=s?s.best:null;
    var badge=best==null?T('Not taken','ຍັງບໍ່ໄດ້ເຮັດ'):(best>=80?T('Passed · best ','ຜ່ານ · ດີສຸດ ')+best+'%':T('Best ','ດີສຸດ ')+best+'%');
    var words=r.paras.join(' ').split(/\s+/).length;
    return '<div class="card'+(best>=80?' done':'')+'"><h3>'+T('Passage '+(i+1),'ບົດທີ '+(i+1))+': '+esc(T(r.title,r.lo))+'</h3><p>'+words+T(' words · ',' ຄໍາ · ')+(r.tf.length+r.mc.length)+T(' questions · ',' ຂໍ້ · ')+r.minutes+T(' min',' ນາທີ')+'</p><p class="score">'+badge+'</p><button data-i="'+i+'">'+(best==null?T('Start','ເລີ່ມ'):T('Retake','ເຮັດຄືນ'))+'</button></div>';
  }).join('');
  [].forEach.call(document.querySelectorAll('#cards button'),function(b){b.onclick=function(){start(+b.dataset.i)}});
}

function start(i){
  var r=R[i];
  cur={r:r,i:i,mc:r.mc.map(function(q){return {q:q[0],correct:q[1][0],opts:shuffle(q[1]),why:q[2]}})};
  var h='<div class="rd-head"><button id="back">← '+T('All passages','ທຸກບົດ')+'</button><span id="clock" class="clock"></span></div>';
  h+='<div class="rd-wrap"><article class="rd-text"><p class="kicker">'+T('Passage '+(i+1),'ບົດທີ '+(i+1))+'</p><h2>'+esc(r.title)+'</h2>';
  r.paras.forEach(function(p,k){h+='<p class="rd-p" id="para'+k+'"><span class="rd-l">'+LET[k]+'</span>'+esc(p)+'</p>'});
  h+='</article><section class="rd-q"><h3>'+T('Part 1 · True or False','ພາກ 1 · ຖືກ ຫຼື ຜິດ')+'</h3><p class="muted">'+T('Choose <strong>True</strong> if the statement agrees with the passage, <strong>False</strong> if it contradicts it.','ເລືອກ <strong>True</strong> ຖ້າຂໍ້ຄວາມກົງກັບບົດອ່ານ, <strong>False</strong> ຖ້າຂັດກັບບົດອ່ານ.')+'</p><ol class="quiz">';
  r.tf.forEach(function(q,k){h+='<li id="t'+k+'"><p class="qq">'+esc(q[0])+'</p><label class="opt tfo"><input type="radio" name="t'+k+'" value="1"> True</label><label class="opt tfo"><input type="radio" name="t'+k+'" value="0"> False</label><div class="why" hidden></div></li>'});
  h+='</ol><h3>'+T('Part 2 · Multiple choice','ພາກ 2 · ຫຼາຍຕົວເລືອກ')+'</h3><ol class="quiz" start="'+(r.tf.length+1)+'">';
  cur.mc.forEach(function(q,k){
    h+='<li id="m'+k+'"><p class="qq">'+esc(q.q)+'</p>';
    q.opts.forEach(function(o,j){h+='<label class="opt"><input type="radio" name="m'+k+'" value="'+j+'"> '+'ABCD'[j]+'. '+esc(o)+'</label>'});
    h+='<div class="why" hidden></div></li>';
  });
  h+='</ol><div class="bar"><button id="mark" class="primary">'+T('Mark my answers','ກວດຄະແນນ')+'</button></div><div id="result"></div></section></div>';
  $('home').hidden=true;$('stage').hidden=false;$('stage').innerHTML=h;window.scrollTo(0,0);
  $('back').onclick=home;$('mark').onclick=mark;
  var end=Date.now()+r.minutes*60000;
  clearInterval(timer);
  function tick(){var left=Math.max(0,end-Date.now()),m=Math.floor(left/60000),s=Math.floor(left/1000)%60;
    var c=$('clock');if(!c){clearInterval(timer);return}
    c.textContent=T('Time left ','ເວລາທີ່ເຫຼືອ ')+m+':'+(s<10?'0':'')+s;c.classList.toggle('late',left<5*60000);
    if(!left){clearInterval(timer);c.textContent=T('Time is up: finish and mark','ໝົດເວລາ: ກວດຄະແນນໄດ້')}}
  tick();timer=setInterval(tick,1000);
}

function linkWhy(txt){
  return esc(txt).replace(/Paragraph ([A-H])/g,function(m,l){return '<a href="#para'+LET.indexOf(l)+'" class="plink" data-p="'+LET.indexOf(l)+'">'+m+'</a>'});
}
function mark(){
  clearInterval(timer);
  var r=cur.r,right=0,total=r.tf.length+cur.mc.length;
  r.tf.forEach(function(q,k){
    var sel=document.querySelector('input[name=t'+k+']:checked'),li=$('t'+k);
    var ok=sel&&(sel.value==='1')===q[1];if(ok)right++;
    li.className=ok?'right':'wrong';
    var w=li.querySelector('.why');w.hidden=false;
    w.innerHTML='<strong>'+(ok?T('Correct.','ຖືກຕ້ອງ.'):T('Answer: ','ຄໍາຕອບ: ')+(q[1]?'True':'False')+'.')+'</strong> '+linkWhy(q[2]);
  });
  cur.mc.forEach(function(q,k){
    var sel=document.querySelector('input[name=m'+k+']:checked'),li=$('m'+k);
    var ok=sel&&q.opts[+sel.value]===q.correct;if(ok)right++;
    li.className=ok?'right':'wrong';
    var w=li.querySelector('.why');w.hidden=false;
    w.innerHTML='<strong>'+(ok?T('Correct.','ຖືກຕ້ອງ.'):T('Answer: ','ຄໍາຕອບ: ')+esc(q.correct)+'.')+'</strong> '+linkWhy(q.why);
  });
  [].forEach.call(document.querySelectorAll('.rd-q input'),function(x){x.disabled=true});
  [].forEach.call(document.querySelectorAll('.plink'),function(a){a.onclick=function(e){e.preventDefault();var p=$('para'+a.dataset.p);
    [].forEach.call(document.querySelectorAll('.rd-p.hl'),function(x){x.classList.remove('hl')});p.classList.add('hl');p.scrollIntoView({behavior:'smooth',block:'center'})}});
  var pct=Math.round(right/total*100),s=store[r.id]||{best:0,attempts:0};
  s.attempts++;s.best=Math.max(s.best,pct);store[r.id]=s;save();
  $('result').innerHTML='<div class="callout"><strong>'+T('Score: ','ຄະແນນ: ')+right+' / '+total+' ('+pct+'%)</strong><br>'+
    (pct>=80?T('Passed. Read the explanations for any red answers.','ຜ່ານ. ອ່ານຄໍາອະທິບາຍຂອງຂໍ້ສີແດງ.'):T('Click the paragraph links in the red answers to see where the evidence is, then try the next passage.','ກົດລິ້ງວັກໃນຂໍ້ສີແດງ ເພື່ອເບິ່ງຫຼັກຖານ, ແລ້ວລອງບົດຕໍ່ໄປ.'))+
    '</div><button id="retake" class="primary">'+T('Retake','ເຮັດຄືນ')+'</button> <button id="back2">'+T('All passages','ທຸກບົດ')+'</button>';
  $('mark').disabled=true;$('retake').onclick=function(){start(cur.i)};$('back2').onclick=home;
  $('result').scrollIntoView({behavior:'smooth'});
}
function home(){clearInterval(timer);$('stage').hidden=true;$('home').hidden=false;renderHome();window.scrollTo(0,0)}
document.addEventListener('langchange',function(){if(!$('home').hidden)renderHome()});
renderHome();
})();
