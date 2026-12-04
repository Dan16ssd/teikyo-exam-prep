(function(){
  var KEY='teikyo-prep-v1', saved={};
  try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
  var boxes=[].slice.call(document.querySelectorAll('input[data-k]'));
  // sidebar: list every lesson under its section
  [].forEach.call(document.querySelectorAll('#toc a[data-u]'),function(link){
    var sub=document.createElement('div');sub.className='sub';
    [].forEach.call(document.querySelectorAll('input[data-k^="'+link.dataset.u+'"]'),function(b){
      var h=b.closest('h3'),sp=h.querySelector('span[data-lo]'),x=document.createElement('a');
      x.href='#'+h.id;x.dataset.k=b.dataset.k;
      x.innerHTML='<span data-lo="'+sp.getAttribute('data-lo').replace(/"/g,'&quot;')+'">'+(sp.dataset.en||sp.innerHTML)+'</span>';
      sub.appendChild(x)});
    link.parentNode.insertBefore(sub,link.nextSibling)});
  function update(){
    boxes.forEach(function(b){var x=document.querySelector('#toc .sub a[data-k="'+b.dataset.k+'"]');if(x)x.classList.toggle('ok',b.checked)});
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

// mock exam tabs (A / B / C)
(function(){
  var tabs=document.getElementById('mtabs'); if(!tabs) return;
  tabs.addEventListener('click',function(ev){
    var b=ev.target.closest('button[data-set]'); if(!b) return;
    tabs.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});
    document.querySelectorAll('ol.mock[data-set]').forEach(function(o){o.hidden=o.dataset.set!==b.dataset.set});
  });
})();
