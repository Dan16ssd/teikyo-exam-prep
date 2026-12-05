(function(){
var KEY='teikyo-exam-v1', store={};
try{store=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
function save(){localStorage.setItem(KEY,JSON.stringify(store))}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
var $=function(id){return document.getElementById(id)};
var E=window.EXAM, R={}; (window.READ||[]).forEach(function(r){R[r.id]=r});
var LET='ABCDEFGH', cur=null, sec='math', timer=null;
var SECS=[['math','1 · Mathematics','1 · ຄະນິດສາດ',50],['stats','2 · Statistics','2 · ສະຖິຕິ',45],['essay','3 · English essay','3 · ບົດຂຽນພາສາອັງກິດ',40],['read','4 · Reading','4 · ການອ່ານ',30]];
var RUBRIC=[['Clear introduction with a thesis (your opinion) in the first paragraph','ບົດນໍາຊັດເຈນ ມີຄວາມຄິດເຫັນຂອງຕົນໃນວັກທໍາອິດ'],
 ['Each body paragraph has one main idea and a topic sentence','ແຕ່ລະວັກມີແນວຄິດຫຼັກດຽວ ແລະ ປະໂຫຍກຫົວຂໍ້'],
 ['At least one concrete example (Laos, a number, a real case)','ມີຕົວຢ່າງທີ່ຈະແຈ້ງຢ່າງໜ້ອຍໜຶ່ງ (ລາວ, ຕົວເລກ, ກໍລະນີຈິງ)'],
 ['Discusses the other side (both views) where the question asks','ກ່າວເຖິງອີກຝ່າຍ (ທັງສອງມຸມມອງ) ເມື່ອຄໍາຖາມຕ້ອງການ'],
 ['Uses linking words (however, in addition, therefore, for example)','ໃຊ້ຄໍາເຊື່ອມ (however, in addition, therefore, for example)'],
 ['Conclusion that restates the opinion; 300–400 words','ບົດສະຫຼຸບທີ່ຢືນຢັນຄວາມຄິດເຫັນ; 300–400 ຄໍາ']];
function st(){var id=cur.id;store[id]=store[id]||{ans:{},essay:'',done:{},score:{},rubric:[],t:0};return store[id]}
function math(el){if(window.renderMathInElement)renderMathInElement(el,{delimiters:[{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false});else setTimeout(function(){math(el)},150)}
function num(s){s=String(s||'').replace(/[,\s]/g,'').replace(/−/g,'-');if(s==='')return NaN;return Number(s)}
function ok(v,p){return !isNaN(v)&&Math.abs(v-p.ans)<=p.tol+1e-9}

/* ---------- home ---------- */
function renderHome(){
  stopTimer(); cur=null; $('stage').hidden=true; $('home').hidden=false;
  var done=0;
  $('cards').innerHTML=E.map(function(p,i){
    var s=store[p.id], sc=s&&s.score||{}, n=Object.keys(sc).length; if(n===4)done++;
    var line=SECS.map(function(x){var v=sc[x[0]];return T(x[1].slice(4),x[2].slice(4))+': '+(v?v[0]+'/'+v[1]:'–')}).join(' · ');
    return '<div class="card'+(n===4?' done':'')+'"><h3>'+T(p.name,'ຊຸດສອບເສັງ '+(i+1))+'</h3><p>'+T('4 sections · 4 maths problems · 3 statistics problems · 1 essay · 1 reading passage','4 ພາກ · ຄະນິດ 4 ຂໍ້ · ສະຖິຕິ 3 ຂໍ້ · ບົດຂຽນ 1 · ການອ່ານ 1 ບົດ')+'</p><p class="score">'+line+'</p><button data-i="'+i+'">'+(s?T('Continue','ເຮັດຕໍ່'):T('Start paper','ເລີ່ມ'))+'</button></div>';
  }).join('');
  $('pbar-fill').style.width=Math.round(done/E.length*100)+'%';
  $('pbar-text').textContent=done+' / '+E.length+T(' papers completed',' ຊຸດທີ່ເຮັດສໍາເລັດ');
  renderMap();
}
function renderMap(){
  var M=window.EXAM_MAP||[]; if(!M.length)return;
  var h='';
  [['math',T('Mathematics','ຄະນິດສາດ')],['stats',T('Statistics','ສະຖິຕິ')]].forEach(function(g){
    h+='<tr><th colspan="2">'+g[1]+'</th></tr>';
    M.filter(function(m){return m.sec===g[0]}).forEach(function(m){
      h+='<tr><td>'+esc(T(m.en,m.lo))+'</td><td>'+m.hits.map(function(x){
        var p=E[x[0]], s=store[p.id], d=s&&s.done&&s.done[m.sec];
        return '<button class="xjump'+(d?' xdone':'')+'" data-i="'+x[0]+'" data-sec="'+m.sec+'" data-q="'+x[1]+'" title="'+esc(p[m.sec][x[1]].title)+'">'+T('Paper ','ຊຸດ ')+(x[0]+1)+' · '+T('Q','ຂໍ້ ')+(x[1]+1)+(d?' ✓':'')+'</button>'}).join(' ')+'</td></tr>';
    });
  });
  $('xmap').innerHTML='<table class="fmtt xmapt">'+h+'</table>';
}
$('cards').addEventListener('click',function(ev){var b=ev.target.closest('button[data-i]');if(b)openPaper(+b.dataset.i)});
$('xmap').addEventListener('click',function(ev){var b=ev.target.closest('button[data-i]');if(b)openPaper(+b.dataset.i,b.dataset.sec,+b.dataset.q)});
$('resetX').addEventListener('click',function(){store={};save();renderHome()});

/* ---------- paper ---------- */
function openPaper(i,sc,qi){cur=E[i];sec=sc||'math';$('home').hidden=true;$('stage').hidden=false;startTimer();renderPaper();var el=qi!=null&&document.getElementById('xq'+qi);if(el)el.scrollIntoView();else window.scrollTo(0,0)}
function startTimer(){stopTimer();timer=setInterval(function(){var s=st();s.t=(s.t||0)+1;if(s.t%10===0)save();var c=$('xclock');if(c)c.textContent=fmt(s.t)},1000)}
function stopTimer(){if(timer)clearInterval(timer);timer=null;save()}
function fmt(t){var h=Math.floor(t/3600),m=Math.floor(t/60)%60,s=t%60;return (h?h+':':'')+(m<10&&h?'0':'')+m+':'+(s<10?'0':'')+s}
function renderPaper(){
  var s=st(), i=E.indexOf(cur);
  var tabs=SECS.map(function(x){var v=s.score[x[0]];return '<button data-s="'+x[0]+'"'+(sec===x[0]?' class="on"':'')+'>'+T(x[1],x[2])+(v?' <small>'+v[0]+'/'+v[1]+'</small>':'')+'</button>'}).join('');
  var info=SECS.filter(function(x){return x[0]===sec})[0];
  var h='<div class="xhead"><button id="xback">← '+T('All papers','ທຸກຊຸດ')+'</button><strong>'+T(cur.name,'ຊຸດສອບເສັງ '+(i+1))+'</strong><span class="clock">⏱ <span id="xclock">'+fmt(s.t||0)+'</span></span></div>'
   +'<div class="mtabs xtabs">'+tabs+'</div><p class="muted">'+T('Suggested time for this section: ','ເວລາແນະນໍາສໍາລັບພາກນີ້: ')+info[3]+T(' min',' ນາທີ')+'. '
   +({math:T('Solve each problem on paper and write a short explanation, as in the exam. Then enter your final numbers and press Check.','ແກ້ແຕ່ລະໂຈດໃສ່ເຈ້ຍ ແລະ ຂຽນຄໍາອະທິບາຍສັ້ນ ຄືໃນການສອບເສັງ. ແລ້ວໃສ່ຄໍາຕອບສຸດທ້າຍ ແລະ ກົດກວດ.'),
     stats:T('Solve each problem on paper and write a short explanation, as in the exam. Then enter your final numbers and press Check.','ແກ້ແຕ່ລະໂຈດໃສ່ເຈ້ຍ ແລະ ຂຽນຄໍາອະທິບາຍສັ້ນ ຄືໃນການສອບເສັງ. ແລ້ວໃສ່ຄໍາຕອບສຸດທ້າຍ ແລະ ກົດກວດ.'),
     essay:T('Write your essay in the box (it is saved automatically). Aim for 300–400 words.','ຂຽນບົດຂຽນໃນກ່ອງ (ບັນທຶກອັດຕະໂນມັດ). ເປົ້າໝາຍ 300–400 ຄໍາ.'),
     read:T('Read the passage, then answer every question. Answers are marked when you press Check.','ອ່ານບົດ ແລ້ວຕອບທຸກຄໍາຖາມ. ກົດກວດເພື່ອໃຫ້ຄະແນນ.')})[sec]+'</p><div id="xbody"></div>';
  $('stage').innerHTML=h;
  ({math:renderProblems,stats:renderProblems,essay:renderEssay,read:renderRead})[sec]();
  math($('stage'));
}
$('stage').addEventListener('click',function(ev){
  var t=ev.target;
  if(t.id==='xback'){renderHome();return}
  var b=t.closest('.xtabs button[data-s]'); if(b){sec=b.dataset.s;renderPaper();return}
  if(t.id==='xcheck'){check();return}
  if(t.id==='xredo'){var s=st();delete s.done[sec];delete s.score[sec];if(sec==='read')Object.keys(s.ans).forEach(function(k){if(k[0]==='r')delete s.ans[k]});if(sec==='math'||sec==='stats')Object.keys(s.ans).forEach(function(k){if(k.indexOf(sec)===0)delete s.ans[k]});save();renderPaper();return}
});
$('stage').addEventListener('input',function(ev){
  var t=ev.target, s=st();
  if(t.dataset.a){s.ans[t.dataset.a]=t.value;save()}
  if(t.id==='xessay'){s.essay=t.value;save();wc()}
});
$('stage').addEventListener('change',function(ev){
  var t=ev.target, s=st();
  if(t.name&&t.name.indexOf('r-')===0){s.ans[t.name]=t.value;save()}
  if(t.dataset.rb!=null){s.rubric[+t.dataset.rb]=t.checked;s.score.essay=[s.rubric.filter(Boolean).length,RUBRIC.length];save()}
});

function renderProblems(){
  var s=st(), done=s.done[sec], qs=cur[sec], h='';
  qs.forEach(function(q,qi){
    h+='<div class="xq" id="xq'+qi+'"><div class="xqh"><span class="exn">'+T('Problem ','ໂຈດ ')+(qi+1)+'</span> <strong>'+esc(q.title)+'</strong> <span class="course">'+esc(q.topic)+'</span></div><p class="xstory">'+esc(q.story)+'</p><ol class="xparts">';
    q.parts.forEach(function(p,pi){
      var k=sec+qi+'-'+pi, v=s.ans[k]||'', mark='';
      if(done){var good=ok(num(v),p);mark='<span class="'+(good?'xok':'xbad')+'">'+(good?'✓':'✗ '+T('answer: ','ຄໍາຕອບ: ')+p.ans.toLocaleString('en-US'))+'</span>'}
      h+='<li><span class="xpl">'+p.l+'</span> '+esc(p.q)+'<div class="xin"><input data-a="'+k+'" value="'+esc(v)+'" inputmode="decimal" placeholder="'+T('your answer','ຄໍາຕອບ')+'"'+(done?' disabled':'')+'> <span class="muted">'+esc(p.unit)+'</span> '+mark+'</div></li>';
    });
    h+='</ol>';
    if(done){
      h+='<details open><summary>'+T('Model solution (step by step)','ວິທີແກ້ຕົວຢ່າງ (ເທື່ອລະຂັ້ນ)')+'</summary><div class="sol"><ol class="steps">'+q.steps.map(function(x){return '<li><div class="st">'+esc(x.l)+'</div><div class="sb">'+x.b+'</div></li>'}).join('')+'</ol>'
        +'<div class="model"><div class="mh">'+T('How to write it in the exam (solve + explain)','ວິທີຂຽນໃນການສອບເສັງ (ແກ້ + ອະທິບາຍ)')+'</div><p>'+esc(q.explain)+'</p></div></div></details>';
    }
    h+='</div>';
  });
  h+=done?scoreLine()+'<p><button id="xredo">'+T('Try this section again','ເຮັດພາກນີ້ໃໝ່')+'</button></p>':'<p><button id="xcheck" class="primary">'+T('Check my answers','ກວດຄໍາຕອບ')+'</button></p>';
  $('xbody').innerHTML=h;
}
function scoreLine(){var v=st().score[sec];return v?'<div class="final"><span class="fl">'+T('Score','ຄະແນນ')+'</span> '+v[0]+' / '+v[1]+'</div>':''}

function wc(){var s=st(),n=(s.essay.match(/\S+/g)||[]).length,el=$('xwc');if(!el)return;el.textContent=n+T(' words',' ຄໍາ');el.className='xwc '+(n<300?'low':n>400?'high':'good')}
function renderEssay(){
  var s=st(), e=cur.essay, done=s.done.essay;
  var h='<div class="xq"><div class="xqh"><span class="exn">'+T('Essay','ບົດຂຽນ')+'</span></div><p class="xstory"><strong>'+esc(e.prompt)+'</strong></p>'
   +'<div class="tipline">'+T('Plan for 5 minutes: thesis → 2–3 body ideas with examples → counter-argument → conclusion.','ວາງແຜນ 5 ນາທີ: ຄວາມຄິດເຫັນ → 2–3 ແນວຄິດ ພ້ອມຕົວຢ່າງ → ອີກຝ່າຍ → ສະຫຼຸບ.')+'</div>'
   +'<textarea id="xessay" rows="18" spellcheck="true" placeholder="'+T('Write your essay here…','ຂຽນບົດຂຽນຢູ່ນີ້…')+'">'+esc(s.essay)+'</textarea><p><span id="xwc" class="xwc"></span></p>';
  if(done){
    h+='<h4>'+T('Mark your essay against the checklist','ໃຫ້ຄະແນນບົດຂຽນຕາມລາຍການ')+'</h4><ul class="xrub">'+RUBRIC.map(function(r,i){return '<li><label><input type="checkbox" data-rb="'+i+'"'+(s.rubric[i]?' checked':'')+'> '+T(r[0],r[1])+'</label></li>'}).join('')+'</ul>'
     +'<div class="model essay"><div class="mh">'+T('Model essay','ບົດຂຽນຕົວຢ່າງ')+' · '+cur.essay.model.join(' ').split(/\s+/).length+T(' words',' ຄໍາ')+'</div>'+e.model.map(function(p){return '<p>'+esc(p)+'</p>'}).join('')+'</div>'
     +'<p><button id="xredo">'+T('Hide model and keep writing','ເຊື່ອງຕົວຢ່າງ ແລະ ຂຽນຕໍ່')+'</button></p>';
  } else h+='<p><button id="xcheck" class="primary">'+T('Finish: show model essay and checklist','ສໍາເລັດ: ສະແດງບົດຕົວຢ່າງ ແລະ ລາຍການກວດ')+'</button></p>';
  h+='</div>';
  $('xbody').innerHTML=h; wc();
}

function readQs(){
  var r=R[cur.read], s=st(); if(!s.mcOrder){s.mcOrder={}}
  if(!s.mcOrder[cur.read]){s.mcOrder[cur.read]=r.mc.map(function(m){return shuffle(m[1].map(function(_,i){return i}))});save()}
  return {r:r,ord:s.mcOrder[cur.read]};
}
function renderRead(){
  var o=readQs(), r=o.r, s=st(), done=s.done.read, n=0;
  var h='<div class="xread"><div class="xpass"><h3>'+esc(r.title)+'</h3><p class="muted">'+T('Paragraphs A–H','ວັກ A–H')+'</p>'+r.paras.map(function(p,i){return '<p><span class="rd-n">'+LET[i]+'</span> '+esc(p)+'</p>'}).join('')+'</div><div class="xrq">';
  h+='<h4>'+T('Part A · True or False','ພາກ A · ຖືກ ຫຼື ຜິດ')+'</h4><ol>';
  r.tf.forEach(function(q,i){var k='r-tf'+i,v=s.ans[k];n++;
    h+='<li>'+esc(q[0])+'<div class="tfo">'+['True','False'].map(function(lab){var val=lab==='True'?'1':'0';return '<label><input type="radio" name="'+k+'" value="'+val+'"'+(v===val?' checked':'')+(done?' disabled':'')+'> '+lab+'</label>'}).join(' ')+'</div>'
     +(done?fb(v===(q[1]?'1':'0'),(q[1]?'True':'False'),q[2]):'')+'</li>'});
  h+='</ol><h4>'+T('Part B · Multiple choice','ພາກ B · ເລືອກຄໍາຕອບ')+'</h4><ol>';
  r.mc.forEach(function(q,i){var k='r-mc'+i,v=s.ans[k];
    h+='<li>'+esc(q[0])+'<div class="xmc">'+o.ord[i].map(function(oi,j){return '<label><input type="radio" name="'+k+'" value="'+oi+'"'+(v===String(oi)?' checked':'')+(done?' disabled':'')+'> '+LET[j]+'. '+esc(q[1][oi])+'</label>'}).join('')+'</div>'
     +(done?fb(v==='0',LET[o.ord[i].indexOf(0)]+'. '+q[1][0],q[2]):'')+'</li>'});
  h+='</ol>'+(done?scoreLine()+'<p><button id="xredo">'+T('Try this section again','ເຮັດພາກນີ້ໃໝ່')+'</button></p>':'<p><button id="xcheck" class="primary">'+T('Check my answers','ກວດຄໍາຕອບ')+'</button></p>')+'</div></div>';
  $('xbody').innerHTML=h;
}
function fb(good,ans,why){return '<div class="'+(good?'xok':'xbad')+'">'+(good?'✓ ':'✗ '+T('Answer: ','ຄໍາຕອບ: ')+esc(ans)+' · ')+esc(why)+'</div>'}

function check(){
  var s=st();
  if(sec==='math'||sec==='stats'){
    var got=0,tot=0;cur[sec].forEach(function(q,qi){q.parts.forEach(function(p,pi){tot++;if(ok(num(s.ans[sec+qi+'-'+pi]),p))got++})});
    s.score[sec]=[got,tot];
  } else if(sec==='read'){
    var r=R[cur.read],g=0;
    r.tf.forEach(function(q,i){if(s.ans['r-tf'+i]===(q[1]?'1':'0'))g++});
    r.mc.forEach(function(q,i){if(s.ans['r-mc'+i]==='0')g++});
    s.score.read=[g,r.tf.length+r.mc.length];
  } else { s.score.essay=[s.rubric.filter(Boolean).length,RUBRIC.length]; }
  s.done[sec]=true; save(); renderPaper();
}
document.addEventListener('langchange',function(){cur?renderPaper():renderHome()});
renderHome();
})();
