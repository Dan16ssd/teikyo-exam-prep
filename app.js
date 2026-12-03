(function(){
  var KEY='teikyo-prep-v1', saved={};
  try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
  var boxes=[].slice.call(document.querySelectorAll('input[data-k]'));
  function update(){
    var done=boxes.filter(function(b){return b.checked}).length, pct=Math.round(done/boxes.length*100);
    document.getElementById('pbar-fill').style.width=pct+'%';
    document.getElementById('pbar-text').textContent=pct+'% · '+done+' / '+boxes.length+' lessons';
    document.getElementById('progress').textContent=done+' / '+boxes.length;
    document.querySelectorAll('#toc a[data-u]').forEach(function(a){
      var u=boxes.filter(function(b){return b.dataset.k[0]===a.dataset.u});
      var d=u.filter(function(b){return b.checked}).length;
      a.querySelector('.mini b').style.width=(u.length?d/u.length*100:0)+'%';
      a.title=d+' / '+u.length+' lessons learned';
    });
  }
  boxes.forEach(function(b){
    b.checked=!!saved[b.dataset.k];
    b.addEventListener('change',function(){saved[b.dataset.k]=b.checked;localStorage.setItem(KEY,JSON.stringify(saved));update()});
  });
  document.getElementById('reset').onclick=function(){saved={};localStorage.removeItem(KEY);boxes.forEach(function(b){b.checked=false});update()};
  update();
  var exam=new Date('2026-12-07T08:00:00+07:00'), d=Math.ceil((exam-new Date())/864e5);
  document.getElementById('countdown').textContent=d>0?d+' day'+(d>1?'s':'')+' to the exam':(d===0?'Exam day. Good luck!':'Exam done');
})();
