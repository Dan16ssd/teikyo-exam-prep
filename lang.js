// Language toggle: EN / ລາວ. Elements with data-lo get their HTML swapped; .en / .lo blocks are shown/hidden by CSS.
(function(){
  var KEY='teikyo-lang';
  window.LANG=function(){return localStorage.getItem(KEY)==='lo'?'lo':'en'};
  window.T=function(en,lo){return LANG()==='lo'?lo:en};
  function apply(){
    var lo=LANG()==='lo';
    document.body.classList.toggle('lo',lo);
    document.documentElement.lang=lo?'lo':'en';
    [].forEach.call(document.querySelectorAll('[data-lo]'),function(e){
      if(e.dataset.en==null)e.dataset.en=e.innerHTML;
      e.innerHTML=lo?e.dataset.lo:e.dataset.en;
    });
    var b=document.getElementById('langBtn');if(b)b.textContent=lo?'EN':'ພາສາລາວ';
    document.dispatchEvent(new Event('langchange'));
  }
  document.addEventListener('DOMContentLoaded',function(){
    var nav=document.querySelector('.topnav');
    if(nav){var b=document.createElement('button');b.id='langBtn';b.className='langbtn';b.onclick=function(){localStorage.setItem(KEY,LANG()==='lo'?'en':'lo');apply()};nav.appendChild(b)}
    apply();
    if(nav){var on=nav.querySelector('a.on');if(on&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft=Math.max(0,on.offsetLeft-(nav.clientWidth-on.offsetWidth)/2)}
  });
})();
