(function(){
  var KEY='teikyo-prep-v1', saved={};
  try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
  var boxes=[].slice.call(document.querySelectorAll('input[data-k]'));
  function update(){
    var done=boxes.filter(function(b){return b.checked}).length, pct=Math.round(done/boxes.length*100);
    document.getElementById('pbar-fill').style.width=pct+'%';
    document.getElementById('pbar-text').textContent=pct+'% · '+done+' / '+boxes.length+(window.T?T(' lessons',' ບົດຮຽນ'):' lessons');
    document.getElementById('progress').textContent=done+' / '+boxes.length;
    document.querySelectorAll('#toc a[data-u]').forEach(function(a){
      var u=boxes.filter(function(b){return b.dataset.k[0]===a.dataset.u});
      var d=u.filter(function(b){return b.checked}).length;
      a.querySelector('.mini b').style.width=(u.length?d/u.length*100:0)+'%';
      a.title=d+' / '+u.length;
    });
  }
  boxes.forEach(function(b){
    b.checked=!!saved[b.dataset.k];
    b.addEventListener('change',function(){saved[b.dataset.k]=b.checked;localStorage.setItem(KEY,JSON.stringify(saved));update()});
  });
  document.getElementById('reset').onclick=function(){saved={};localStorage.removeItem(KEY);boxes.forEach(function(b){b.checked=false});update()};
  update();
  document.addEventListener('langchange',function(){update();cd()});
  function cd(){var now=new Date(Date.now()+7*36e5), today=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()), d=Math.round((Date.UTC(2026,11,7)-today)/864e5), lo=window.LANG&&LANG()==='lo';
  document.getElementById('countdown').textContent=d>0?(lo?'ອີກ '+d+' ມື້ ຮອດມື້ສອບເສັງ':d+' day'+(d>1?'s':'')+' to the exam'):(d===0?(lo?'ມື້ສອບເສັງ. ໂຊກດີ!':'Exam day. Good luck!'):(lo?'ສອບເສັງແລ້ວ':'Exam done'));}
  cd();
})();
