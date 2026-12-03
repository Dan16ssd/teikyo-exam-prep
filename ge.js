// Interactive Gaussian elimination stepper (formula page).
(function(){
var G=window.GE; if(!G)return;
var host=document.getElementById('f3'); if(!host)return;
var sec=document.createElement('section'); sec.className='fcard ge-box'; sec.id='ge'; sec.style.display='block';
host.parentNode.insertBefore(sec,host.nextSibling);
function T(e,l){return window.T?window.T(e,l):e}
function k(texStr,display){var span=document.createElement('span');try{katex.render(texStr,span,{displayMode:!!display,throwOnError:false})}catch(e){span.textContent=texStr}return span.outerHTML}
var cur=null, shown=0;
function newSys(){var g=G.gen(3);cur={M:g.M,res:g.res};shown=0;render()}
function render(){
  if(!window.katex){setTimeout(render,100);return}
  var M=cur.M, steps=cur.res.steps;
  var sys='\\begin{aligned}'+M.map(function(r){return G.eqTex(r).replace(' = ','&=')}).join('\\\\')+'\\end{aligned}';
  var h='<span class="tag">'+T('Mathematics · interactive','ຄະນິດສາດ · ໂຕ້ຕອບ')+'</span><h3>'+T('Gaussian elimination stepper','ເຄື່ອງມືແກ້ດ້ວຍວິທີກໍາຈັດຂອງ Gauss ເທື່ອລະຂັ້ນ')+'</h3>'+
    '<p>'+T('A new 3×3 system every time. Try each step yourself on paper first, then press <b>Next step</b> to check. The red row is the row that just changed.','ລະບົບ 3×3 ໃໝ່ທຸກເທື່ອ. ລອງເຮັດແຕ່ລະຂັ້ນໃນເຈ້ຍກ່ອນ ແລ້ວກົດ <b>ຂັ້ນຕໍ່ໄປ</b> ເພື່ອກວດ. ແຖວສີແດງແມ່ນແຖວທີ່ຫາກໍປ່ຽນ.')+'</p>'+
    '<div class="ge-sys">'+k(sys,true)+'</div>'+
    '<ol class="steps ge-steps"><li><div class="st">'+T('Write the augmented matrix [A | b]','ຂຽນມາຕຣິກຂະຫຍາຍ [A | b]')+'</div><div class="sb">'+k(G.mtex(M,-1),true)+'</div></li>';
  for(var i=0;i<shown;i++){var s=steps[i];
    h+='<li><div class="st">'+T(s.en,s.lo)+'</div><div class="sb">'+(s.kind==='back'?k(s.tex,true):k('\\xrightarrow{'+s.tex+'}'+G.mtex(s.M,s.hl),true))+'</div></li>'}
  h+='</ol>';
  if(shown>=steps.length)h+='<div class="final"><span class="fl">'+T('Answer','ຄໍາຕອບ')+'</span> '+k(cur.res.x.map(function(v,i){return G.VARS[i]+'='+G.tex(v)}).join(',\\;'))+'</div>';
  h+='<div class="bar"><button class="primary" id="geNext"'+(shown>=steps.length?' disabled':'')+'>'+T('Next step →','ຂັ້ນຕໍ່ໄປ →')+'</button><button id="geAll">'+T('Show all steps','ສະແດງທຸກຂັ້ນ')+'</button><button id="geNew">'+T('New system','ລະບົບໃໝ່')+'</button>'+
    '<span class="muted"> '+T('Step','ຂັ້ນ')+' '+shown+' / '+steps.length+'</span></div>';
  sec.innerHTML=h;
  document.getElementById('geNext').onclick=function(){shown++;render()};
  document.getElementById('geAll').onclick=function(){shown=steps.length;render()};
  document.getElementById('geNew').onclick=newSys;
}
document.addEventListener('langchange',function(){if(cur)render()});
var a=document.createElement('a');a.href='#ge';a.innerHTML='<span class="en">Gaussian elimination</span><span class="lo">ກໍາຈັດ Gauss</span>';
var nav=document.getElementById('fnav');if(nav)nav.appendChild(a);
newSys();
})();
