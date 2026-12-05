(function(){
var KEY='teikyo-flash-v1', S={known:{},best:{},front:'name'};
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
function save(){localStorage.setItem(KEY,JSON.stringify(S))}
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function tex(f){try{return katex.renderToString(f,{displayMode:true,throwOnError:false})}catch(e){return '<code>'+esc(f)+'</code>'}}
function texi(f){try{return katex.renderToString(f,{displayMode:false,throwOnError:false})}catch(e){return '<code>'+esc(f)+'</code>'}}
var C=window.CARDS;
var DECKS=[['all','All decks','ທຸກໝວດ'],['math','Mathematics','ຄະນິດສາດ'],['stats','Statistics','ສະຖິຕິ'],['micro','Microeconomics','ເສດຖະສາດຈຸລະພາກ'],['macro','Macroeconomics','ເສດຖະສາດມະຫາພາກ']];
var deck='all', mode='cards', order=[], pos=0, flipped=false, onlyNew=false, quiz=null;
function deckName(d){var x=DECKS.filter(function(k){return k[0]===d})[0];return T(x[1],x[2])}
function inDeck(d){return C.filter(function(c){return d==='all'||c.d===d})}
function nm(c){return T(c.n,c.lo)}
function sub(c){return T(c.lo,c.n)}

/* ---------- top controls ---------- */
function renderTop(){
  $('decks').innerHTML=DECKS.map(function(d){var cs=inDeck(d[0]),k=cs.filter(function(c){return S.known[c.id]}).length;
    return '<button data-deck="'+d[0]+'"'+(deck===d[0]?' class="on"':'')+'>'+T(d[1],d[2])+' <small>'+k+'/'+cs.length+'</small></button>'}).join('');
  $('modes').innerHTML='<button data-mode="cards"'+(mode==='cards'?' class="on"':'')+'>🃏 '+T('Flashcards','ບັດຄໍາ')+'</button><button data-mode="quiz"'+(mode==='quiz'?' class="on"':'')+'>✅ '+T('Multiple-choice test','ແບບທົດສອບເລືອກຄໍາຕອບ')+'</button>';
  var cs=inDeck(deck),k=cs.filter(function(c){return S.known[c.id]}).length;
  $('pbar-fill').style.width=Math.round(k/cs.length*100)+'%';
  $('pbar-text').textContent=k+' / '+cs.length+T(' formulas known',' ສູດທີ່ຈື່ໄດ້')+' · '+deckName(deck);
}
document.addEventListener('click',function(ev){
  var b=ev.target.closest('button[data-deck]');if(b){deck=b.dataset.deck;quiz=null;newOrder();render();return}
  b=ev.target.closest('button[data-mode]');if(b){mode=b.dataset.mode;quiz=null;render();return}
});

/* ---------- flashcards ---------- */
function newOrder(){var cs=inDeck(deck);if(onlyNew){var u=cs.filter(function(c){return !S.known[c.id]});if(u.length)cs=u}order=shuffle(cs);pos=0;flipped=false}
function renderCards(){
  if(!order.length)newOrder();
  var c=order[pos], known=!!S.known[c.id], fF=S.front==='formula';
  var front=fF?'<div class="fc-f">'+tex(c.f)+'</div><p class="fc-q">'+T('What is this formula, and when do you use it?','ສູດນີ້ແມ່ນຫຍັງ ແລະ ໃຊ້ເມື່ອໃດ?')+'</p>'
               :'<div class="fc-n">'+esc(nm(c))+'</div><div class="fc-sub">'+esc(sub(c))+'</div><p class="fc-q">'+T('Write the formula from memory, then flip.','ຂຽນສູດຈາກຄວາມຈໍາ ແລ້ວພິກບັດ.')+'</p>';
  var back='<div class="fc-n">'+esc(nm(c))+'</div><div class="fc-sub">'+esc(sub(c))+'</div>'+(fF?'':'<div class="fc-f">'+tex(c.f)+'</div>')
    +(c.s?'<p class="fc-s"><b>'+T('Symbols','ສັນຍາລັກ')+':</b> '+esc(c.s)+'</p>':'')+'<p class="fc-s"><b>'+T('Use it when','ໃຊ້ເມື່ອ')+':</b> '+esc(c.u)+'</p>';
  $('body').innerHTML='<div class="fc-opts"><label><input type="radio" name="front" value="name"'+(fF?'':' checked')+'> '+T('Show the name first','ສະແດງຊື່ກ່ອນ')+'</label> <label><input type="radio" name="front" value="formula"'+(fF?' checked':'')+'> '+T('Show the formula first','ສະແດງສູດກ່ອນ')+'</label> <label><input type="checkbox" id="onlyNew"'+(onlyNew?' checked':'')+'> '+T('Only cards I don’t know yet','ສະເພາະບັດທີ່ຍັງບໍ່ຈື່')+'</label> <button id="fcShuffle">🔀 '+T('Shuffle','ສັບປ່ຽນ')+'</button></div>'
   +'<div class="fc-meta"><span class="course">'+deckName(c.d)+' · '+esc(c.t)+'</span> <span class="muted">'+(pos+1)+' / '+order.length+(known?' · ✓ '+T('known','ຈື່ແລ້ວ'):'')+'</span></div>'
   +'<div class="fc'+(flipped?' flip':'')+'" id="fcCard" tabindex="0">'+(flipped?back:front)+'<div class="fc-hint">'+(flipped?'':T('Click or press Space to flip','ກົດ ຫຼື Space ເພື່ອພິກ'))+'</div></div>'
   +'<div class="fc-btns"><button id="fcPrev">← '+T('Back','ກັບ')+'</button>'
   +(flipped?'<button id="fcAgain" class="bad">✗ '+T('Again','ອີກເທື່ອ')+' <small>(1)</small></button><button id="fcGot" class="good">✓ '+T('Got it','ຈື່ໄດ້')+' <small>(2)</small></button>':'<button id="fcFlip">'+T('Flip','ພິກ')+' <small>(Space)</small></button>')
   +'<button id="fcNext">'+T('Next','ຕໍ່ໄປ')+' →</button></div>';
}
function step(d){pos=(pos+d+order.length)%order.length;flipped=false;renderCards()}
function mark(k){var c=order[pos];if(k)S.known[c.id]=1;else delete S.known[c.id];save();renderTop();
  if(pos===order.length-1){newOrder()}else{pos++;flipped=false}renderCards()}
$('body').addEventListener('click',function(ev){
  if(mode!=='cards')return;var t=ev.target.closest('button,#fcCard');if(!t)return;
  if(t.id==='fcCard'||t.id==='fcFlip'){flipped=!flipped;renderCards()}
  else if(t.id==='fcNext')step(1);else if(t.id==='fcPrev')step(-1);
  else if(t.id==='fcGot')mark(1);else if(t.id==='fcAgain')mark(0);
  else if(t.id==='fcShuffle'){newOrder();renderCards()}
});
$('body').addEventListener('change',function(ev){
  var t=ev.target;
  if(t.name==='front'){S.front=t.value;save();flipped=false;renderCards()}
  if(t.id==='onlyNew'){onlyNew=t.checked;newOrder();renderCards()}
});
document.addEventListener('keydown',function(ev){
  if(mode!=='cards'||/INPUT|TEXTAREA/.test(ev.target.tagName)&&ev.target.type!=='radio'&&ev.target.type!=='checkbox')return;
  if(ev.key===' '){ev.preventDefault();flipped=!flipped;renderCards()}
  else if(ev.key==='ArrowRight')step(1);else if(ev.key==='ArrowLeft')step(-1);
  else if(flipped&&ev.key==='1')mark(0);else if(flipped&&ev.key==='2')mark(1);
});

/* ---------- multiple-choice test ---------- */
function distract(c,pool,key){
  var same=shuffle(pool.filter(function(x){return x.id!==c.id&&x.t===c.t})), rest=shuffle(pool.filter(function(x){return x.id!==c.id&&x.t!==c.t}));
  var out=[],seen={};seen[c[key]]=1;
  same.slice(0,2).concat(rest).forEach(function(x){if(out.length<3&&!seen[x[key]]){seen[x[key]]=1;out.push(x)}});
  return out;
}
function leaks(c){var u=c.u.toLowerCase();return c.n.toLowerCase().replace(/[^a-z\s]/g,' ').split(/\s+/).some(function(w){return w.length>3&&['test','rule','form','line','curve','value','rate','formula','with','from','each','mean','means'].indexOf(w)<0&&u.indexOf(w.slice(0,5))>=0})}
function makeQuiz(n,ids){
  var pool=inDeck(deck), deckPool=pool;
  var src=ids?C.filter(function(c){return ids.indexOf(c.id)>=0}):shuffle(pool).slice(0,n);
  var qs=src.map(function(c){
    var dp=inDeck(c.d), type=['nf','fn','uf','un'][Math.floor(Math.random()*4)];
    if(type[0]==='u'&&leaks(c))type=type==='uf'?'nf':'fn';
    var key=(type==='nf'||type==='uf')?'f':'n';
    var opts=shuffle([c].concat(distract(c,dp,key)));
    return {c:c.id,type:type,opts:opts.map(function(o){return o.id}),pick:null};
  });
  return {qs:qs,i:0,deck:deck,done:false};
}
function card(id){return C[id]}
function renderQuizStart(){
  var b=S.best[deck];
  $('body').innerHTML='<div class="qz-start"><p>'+T('Each question shows a formula, a name or a situation. Choose the matching answer. Wrong answers are removed from your “known” cards so they come back in the flashcards.','ແຕ່ລະຄໍາຖາມສະແດງສູດ, ຊື່ ຫຼື ສະຖານະການ. ເລືອກຄໍາຕອບທີ່ກົງກັນ. ຂໍ້ທີ່ຕອບຜິດຈະຖືກເອົາອອກຈາກບັດທີ່ “ຈື່ແລ້ວ” ເພື່ອໃຫ້ກັບມາໃນບັດຄໍາ.')+'</p>'
   +'<p><b>'+deckName(deck)+'</b> · '+inDeck(deck).length+T(' formulas',' ສູດ')+(b!=null?' · '+T('best score','ຄະແນນດີສຸດ')+': '+b+'%':'')+'</p>'
   +'<p>'+[10,20,30].map(function(n){return '<button data-qn="'+n+'">'+n+T(' questions',' ຂໍ້')+'</button>'}).join(' ')+' <button data-qn="all">'+T('All','ທັງໝົດ')+' ('+inDeck(deck).length+')</button></p></div>';
}
function qText(q){var c=card(q.c);
  if(q.type==='nf')return T('Which formula is the ','ສູດໃດແມ່ນ ')+'<b>'+esc(nm(c))+'</b>?';
  if(q.type==='fn')return T('What is this formula?','ສູດນີ້ແມ່ນຫຍັງ?')+tex(c.f);
  if(q.type==='uf')return T('Which formula do you use? ','ທ່ານໃຊ້ສູດໃດ? ')+'<i>'+esc(c.u)+'</i>';
  return T('Which formula do you use? ','ທ່ານໃຊ້ສູດໃດ? ')+'<i>'+esc(c.u)+'</i>';
}
function optHTML(q,o){var c=card(o);return (q.type==='nf'||q.type==='uf')?texi(c.f):esc(nm(c))}
function renderQuiz(){
  if(!quiz){renderQuizStart();return}
  if(quiz.done){renderResult();return}
  var q=quiz.qs[quiz.i], c=card(q.c), ans=q.pick!=null;
  var h='<div class="fc-meta"><span class="course">'+deckName(c.d)+' · '+esc(c.t)+'</span> <span class="muted">'+T('Question ','ຂໍ້ ')+(quiz.i+1)+' / '+quiz.qs.length+' · '+T('score','ຄະແນນ')+' '+quiz.qs.filter(function(x){return x.pick===x.c}).length+'</span></div>'
   +'<div class="qz"><div class="qz-q">'+qText(q)+'</div><div class="qz-opts">';
  q.opts.forEach(function(o,k){var cls='';if(ans){if(o===q.c)cls=' ok';else if(o===q.pick)cls=' no'}
    h+='<button class="qz-o'+cls+'" data-o="'+o+'"'+(ans?' disabled':'')+'><span class="qz-k">'+'ABCD'[k]+'</span> '+optHTML(q,o)+'</button>'});
  h+='</div>';
  if(ans){h+='<div class="qz-exp '+(q.pick===q.c?'good':'bad')+'"><b>'+(q.pick===q.c?T('Correct!','ຖືກຕ້ອງ!'):T('Not quite.','ຍັງບໍ່ຖືກ.'))+'</b> '+esc(nm(c))+tex(c.f)+(c.s?'<p class="fc-s"><b>'+T('Symbols','ສັນຍາລັກ')+':</b> '+esc(c.s)+'</p>':'')+'<p class="fc-s"><b>'+T('Use it when','ໃຊ້ເມື່ອ')+':</b> '+esc(c.u)+'</p></div><p><button id="qzNext">'+(quiz.i===quiz.qs.length-1?T('See result','ເບິ່ງຜົນ'):T('Next question','ຂໍ້ຕໍ່ໄປ'))+' →</button></p>'}
  h+='</div>';
  $('body').innerHTML=h;
}
function renderResult(){
  var qs=quiz.qs, ok=qs.filter(function(q){return q.pick===q.c}).length, pct=Math.round(ok/qs.length*100), wrong=qs.filter(function(q){return q.pick!==q.c});
  var h='<div class="qz-res"><h2>'+ok+' / '+qs.length+' ('+pct+'%)</h2><p>'+(pct>=80?T('Excellent. Try a harder deck or the full set.','ດີເລີດ. ລອງໝວດອື່ນ ຫຼື ທັງໝົດ.'):pct>=50?T('Good start. Review the formulas below, then retry them.','ເລີ່ມຕົ້ນດີ. ທົບທວນສູດລຸ່ມນີ້ ແລ້ວລອງໃໝ່.'):T('Go back to the flashcards for this deck, then try again.','ກັບໄປເບິ່ງບັດຄໍາໝວດນີ້ ແລ້ວລອງໃໝ່.'))+'</p>';
  if(wrong.length){h+='<h3>'+T('Formulas to review','ສູດທີ່ຕ້ອງທົບທວນ')+'</h3><div class="qz-rev">'+wrong.map(function(q){var c=card(q.c);return '<div class="qz-ri"><b>'+esc(nm(c))+'</b> <span class="muted">'+esc(c.t)+'</span>'+tex(c.f)+'<p class="fc-s">'+esc(c.u)+'</p></div>'}).join('')+'</div><p><button id="qzRetry">'+T('Retry the ones I missed','ເຮັດຂໍ້ທີ່ຜິດໃໝ່')+' ('+wrong.length+')</button> ';}
  else h+='<p>';
  h+='<button id="qzNew">'+T('New test','ແບບທົດສອບໃໝ່')+'</button></p></div>';
  $('body').innerHTML=h;
}
$('body').addEventListener('click',function(ev){
  if(mode!=='quiz')return;var t=ev.target.closest('button');if(!t)return;
  if(t.dataset.qn){var n=t.dataset.qn==='all'?inDeck(deck).length:+t.dataset.qn;quiz=makeQuiz(n);renderQuiz();window.scrollTo(0,0);return}
  if(t.dataset.o!=null&&quiz&&!quiz.done){var q=quiz.qs[quiz.i];if(q.pick!=null)return;q.pick=+t.dataset.o;
    if(q.pick!==q.c){delete S.known[q.c];save();renderTop()}renderQuiz();return}
  if(t.id==='qzNext'){if(quiz.i===quiz.qs.length-1){quiz.done=true;
      var pct=Math.round(quiz.qs.filter(function(q){return q.pick===q.c}).length/quiz.qs.length*100);
      if(quiz.qs.length>=10&&(S.best[quiz.deck]==null||pct>S.best[quiz.deck])){S.best[quiz.deck]=pct;save()}}
    else quiz.i++;renderQuiz();return}
  if(t.id==='qzRetry'){quiz=makeQuiz(0,quiz.qs.filter(function(q){return q.pick!==q.c}).map(function(q){return q.c}));renderQuiz();return}
  if(t.id==='qzNew'){quiz=null;renderQuiz();return}
});
document.addEventListener('keydown',function(ev){
  if(mode!=='quiz'||!quiz||quiz.done)return;var q=quiz.qs[quiz.i];
  var k='abcd'.indexOf(ev.key.toLowerCase());if(k<0)k='1234'.indexOf(ev.key);
  if(q.pick==null&&k>=0&&q.opts[k]!=null){q.pick=q.opts[k];if(q.pick!==q.c){delete S.known[q.c];save();renderTop()}renderQuiz()}
  else if(q.pick!=null&&ev.key==='Enter'){var b=$('qzNext');if(b)b.click()}
});

function render(){renderTop();if(mode==='cards')renderCards();else renderQuiz()}
document.addEventListener('langchange',render);
var h=location.hash.slice(1);if(/^(math|stats|micro|macro)$/.test(h))deck=h;if(/quiz/.test(location.search))mode='quiz';
newOrder();render();
})();
