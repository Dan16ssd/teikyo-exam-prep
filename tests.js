(function(){
var KEY='teikyo-tests-v1', store={};
try{store=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
function save(){localStorage.setItem(KEY,JSON.stringify(store))}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function ri(a,b){return a+Math.floor(Math.random()*(b-a+1))}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
var $=function(id){return document.getElementById(id)};
var B=window.BANK, keys=Object.keys(B);
var SETLO={math:'ຊຸດ 1 · ຄະນິດສາດ',stats:'ຊຸດ 2 · ສະຖິຕິ',metrics:'ຊຸດ 3 · ເສດຖະມິຕິ',micro:'ຊຸດ 4 · ເສດຖະສາດຈຸລະພາກ',macro:'ຊຸດ 5 · ເສດຖະສາດມະຫາພາກ',english:'ຊຸດ 6 · ພາສາອັງກິດສໍາລັບເສດຖະສາດ'};
function setName(k){return k==='mixed'?T('Mixed mock test','ບົດສອບເສັງທົດລອງແບບປະສົມ'):T(B[k].name,SETLO[k])}

/* ---------- progress + set cards ---------- */
function renderHome(){
  var passed=keys.filter(function(k){return store[k]&&store[k].best>=80}).length;
  var total=keys.length+1; // + mixed test
  if(store.mixed&&store.mixed.best>=80)passed++;
  var pct=Math.round(passed/total*100);
  $('pbar-fill').style.width=pct+'%';
  $('pbar-text').textContent=passed+' / '+total+T(' tests passed (≥ 80%)',' ບົດທົດສອບທີ່ຜ່ານ (≥ 80%)');
  var drills=store.drill||{right:0,tries:0};
  var html='';
  keys.forEach(function(k){html+=card(k,setName(k),B[k].q.length+T(' questions',' ຂໍ້'),store[k])});
  html+=card('mixed',setName('mixed'),T('20 random questions from all sets. New test every time.','ສຸ່ມ 20 ຂໍ້ຈາກທຸກຊຸດ. ບົດໃໝ່ທຸກເທື່ອ.'),store.mixed);
  html+='<div class="card" data-go="drill"><h3>'+T('Number drill','ແບບຝຶກຄິດໄລ່')+'</h3><p>'+T('Unlimited calculation problems with fresh numbers every time.','ໂຈດຄິດໄລ່ບໍ່ມີວັນໝົດ, ຕົວເລກໃໝ່ທຸກເທື່ອ.')+'</p><p class="score">'+T(drills.right+' correct of '+drills.tries+' tried','ຖືກ '+drills.right+' ຈາກ '+drills.tries+' ຂໍ້')+'</p><button>'+T('Start drill','ເລີ່ມຝຶກ')+'</button></div>';
  $('cards').innerHTML=html;
  [].forEach.call(document.querySelectorAll('.card'),function(c){c.querySelector('button').onclick=function(){c.dataset.go==='drill'?startDrill():startTest(c.dataset.go)}});
}
function card(k,name,sub,s){
  var best=s?s.best:null;
  var badge=best==null?T('Not taken','ຍັງບໍ່ໄດ້ເຮັດ'):(best>=80?T('Passed · best ','ຜ່ານ · ດີສຸດ ')+best+'%':T('Best ','ດີສຸດ ')+best+T('% (aim for 80%)','% (ເປົ້າໝາຍ 80%)'));
  return '<div class="card'+(best>=80?' done':'')+'" data-go="'+k+'"><h3>'+esc(name)+'</h3><p>'+esc(sub)+'</p><p class="score">'+badge+(s?' · '+T(s.attempts+' attempt'+(s.attempts>1?'s':''),'ເຮັດ '+s.attempts+' ເທື່ອ'):'')+'</p><button>'+(best==null?T('Start','ເລີ່ມ'):T('Retake','ເຮັດຄືນ'))+'</button></div>';
}

/* ---------- MCQ test ---------- */
var cur=null;
function startTest(k){
  var qs;
  if(k==='mixed'){qs=[];keys.forEach(function(x){B[x].q.forEach(function(q){qs.push(q)})});qs=shuffle(qs).slice(0,20)}
  else qs=shuffle(B[k].q);
  cur={k:k,qs:qs.map(function(q){return {q:q[0],correct:q[1][0],opts:shuffle(q[1]),why:q[2]}})};
  var h='<h2>'+esc(setName(k))+'</h2><p class="muted">'+T('Answer every question, then press <strong>Mark my test</strong>. Options are shuffled each attempt.','ຕອບທຸກຂໍ້ ແລ້ວກົດ <strong>ກວດຄະແນນ</strong>. ຕົວເລືອກຖືກສັບປ່ຽນທຸກເທື່ອ.')+'</p><ol class="quiz">';
  cur.qs.forEach(function(q,i){
    h+='<li id="q'+i+'"><p class="qq">'+esc(q.q)+'</p>';
    q.opts.forEach(function(o,j){h+='<label class="opt"><input type="radio" name="r'+i+'" value="'+j+'"> '+esc(o)+'</label>'});
    h+='<div class="why" hidden></div></li>';
  });
  h+='</ol><div class="bar"><button id="mark" class="primary">'+T('Mark my test','ກວດຄະແນນ')+'</button> <button id="back">'+T('Back to all tests','ກັບໄປໜ້າບົດທົດສອບ')+'</button></div><div id="result"></div>';
  show(h);$('mark').onclick=mark;$('back').onclick=home;
}
function mark(){
  var right=0, unanswered=0;
  cur.qs.forEach(function(q,i){
    var sel=document.querySelector('input[name=r'+i+']:checked'), li=$('q'+i), why=li.querySelector('.why');
    var ok=sel&&q.opts[+sel.value]===q.correct; if(!sel)unanswered++;
    if(ok)right++;
    li.className=ok?'right':'wrong';
    why.hidden=false;
    why.innerHTML=(ok?'<strong>'+T('Correct.','ຖືກຕ້ອງ.')+'</strong> ':'<strong>'+T('Answer: ','ຄໍາຕອບ: ')+esc(q.correct)+'.</strong> ')+esc(q.why);
    [].forEach.call(li.querySelectorAll('input'),function(x){x.disabled=true});
  });
  var pct=Math.round(right/cur.qs.length*100), s=store[cur.k]||{best:0,attempts:0};
  s.attempts++; s.best=Math.max(s.best,pct); store[cur.k]=s; save();
  var msg=pct>=90?T('Excellent: exam-ready on this set.','ດີເລີດ: ພ້ອມສອບເສັງໃນຫົວຂໍ້ນີ້.'):pct>=80?T('Passed. Review the red ones once more.','ຜ່ານ. ທົບທວນຂໍ້ສີແດງອີກເທື່ອໜຶ່ງ.'):pct>=60?T('Getting there. Re-read the lessons for the red questions, then retake.','ໃກ້ແລ້ວ. ອ່ານບົດຮຽນຂອງຂໍ້ສີແດງຄືນ ແລ້ວເຮັດໃໝ່.'):T('Go back to the lessons for this topic first, then retake.','ກັບໄປອ່ານບົດຮຽນຫົວຂໍ້ນີ້ກ່ອນ ແລ້ວເຮັດໃໝ່.');
  $('result').innerHTML='<div class="callout"><strong>'+T('Score: ','ຄະແນນ: ')+right+' / '+cur.qs.length+' ('+pct+'%)</strong>'+(unanswered?' · '+unanswered+T(' unanswered',' ຂໍ້ບໍ່ໄດ້ຕອບ'):'')+'<br>'+msg+'</div><button id="retake" class="primary">'+T('Retake (new order)','ເຮັດຄືນ (ລໍາດັບໃໝ່)')+'</button> <button id="back2">'+T('Back to all tests','ກັບໄປໜ້າບົດທົດສອບ')+'</button>';
  $('mark').disabled=true;$('retake').onclick=function(){startTest(cur.k)};$('back2').onclick=home;
  $('result').scrollIntoView({behavior:'smooth'});
}

/* ---------- number drill (generated) ---------- */
var GEN=[
function(){var P=ri(5,30),b=ri(1,5),d=ri(1,5),Q=ri(30,120),a=Q+b*P,c=Q-d*P;
  return {t:'Market',q:'Qd = '+a+' − '+b+'P,  Qs = '+(c<0?'−'+(-c):c)+' + '+d+'P. Find the equilibrium price P.',a:P,s:'Set equal: '+a+' − '+b+'P = '+c+' + '+d+'P → '+(b+d)+'P = '+(a-c)+' → P = '+P+' (Q = '+Q+').'}},
function(){var P=ri(5,30),b=ri(1,5),Q=ri(30,120),e=-b*P/Q;
  return {t:'Elasticity',q:'At P = '+P+', Q = '+Q+' on the demand curve Q = '+(Q+b*P)+' − '+b+'P. Find the point price elasticity (2 decimals).',a:+e.toFixed(2),s:'E = (dQ/dP)(P/Q) = −'+b+' × '+P+'/'+Q+' = '+e.toFixed(2)+(Math.abs(e)>1?' (elastic).':' (inelastic).')}},
function(){var m=pick([0.5,0.6,0.75,0.8,0.9]),g=ri(1,20)*25,k=1/(1-m);
  return {t:'Multiplier',q:'MPC = '+m+'. Government spending rises by '+g+'. By how much does GDP rise?',a:+(g*k).toFixed(2),s:'Multiplier = 1/(1 − '+m+') = '+(+k.toFixed(2))+'; ΔY = '+(+(g*k).toFixed(2))+'.'}},
function(){var m=pick([0.5,0.6,0.75,0.8,0.9]),t=ri(1,20)*10,k=m/(1-m);
  return {t:'Tax multiplier',q:'MPC = '+m+'. Taxes are cut by '+t+'. By how much does GDP rise?',a:+(t*k).toFixed(2),s:'Tax multiplier = −MPC/(1 − MPC) = −'+(+k.toFixed(2))+'; ΔY = '+(+(t*k).toFixed(2))+'.'}},
function(){var Q=ri(5,30),b=ri(1,4),c=ri(2,20),a=c+2*b*Q;
  return {t:'Monopoly',q:'Monopoly demand P = '+a+' − '+b+'Q, constant MC = '+c+'. Find the profit-maximising price.',a:a-b*Q,s:'MR = '+a+' − '+(2*b)+'Q = '+c+' → Q = '+Q+'; P = '+a+' − '+b+'×'+Q+' = '+(a-b*Q)+'.'}},
function(){var a=ri(1,6),b=ri(-12,12),x=ri(-4,6);
  return {t:'Derivative',q:'f(x) = '+a+'x³ + '+b+'x². Find f′('+x+').',a:3*a*x*x+2*b*x,s:"f′(x) = "+(3*a)+"x² + "+(2*b)+"x; at x = "+x+": "+(3*a*x*x+2*b*x)+"."}},
function(){var x0=ri(1,9),a=ri(1,4)*2;var b=-a*x0*2;var c=ri(-10,10);
  return {t:'Optimisation',q:'Find the x that minimises f(x) = '+a+'x² '+(b<0?'− '+(-b):'+ '+b)+'x '+(c<0?'− '+(-c):'+ '+c)+'.',a:x0,s:"f′(x) = "+(2*a)+"x "+(b<0?'− '+(-b):'+ '+b)+" = 0 → x = "+x0+"; f″ = "+(2*a)+" > 0 so minimum."}},
function(){var n=pick([16,25,36,49,64,100]),sg=ri(2,10)*2,mu=ri(40,100),z=pick([-2.5,-2,-1.5,-1,1,1.5,2,2.5,3]),se=sg/Math.sqrt(n),xb=+(mu+z*se).toFixed(2);z=+((xb-mu)/se).toFixed(2);
  return {t:'z-test',q:'H₀: μ = '+mu+'. Sample n = '+n+', x̄ = '+(+xb.toFixed(2))+', σ = '+sg+'. Compute the z statistic (2 decimals). Reject at 5% (two-tailed)?',a:z,s:'SE = '+sg+'/√'+n+' = '+(+se.toFixed(3))+'; z = ('+(+xb.toFixed(2))+' − '+mu+')/'+(+se.toFixed(3))+' = '+z+'. '+(Math.abs(z)>1.96?'|z| > 1.96, so reject H₀.':'|z| ≤ 1.96, so fail to reject H₀.')}},
function(){var n=pick([16,25,36,64,100]),sg=ri(2,10)*5,xb=ri(50,200),se=sg/Math.sqrt(n),lo=xb-1.96*se;
  return {t:'Confidence interval',q:'n = '+n+', x̄ = '+xb+', σ = '+sg+'. Lower bound of the 95% CI (2 decimals)?',a:+lo.toFixed(2),s:'SE = '+sg+'/√'+n+' = '+(+se.toFixed(2))+'; '+xb+' − 1.96×'+(+se.toFixed(2))+' = '+lo.toFixed(2)+'.'}},
function(){var b1=pick([-3,-2,-1.5,-0.5,0.5,1,1.5,2,2.5,3]),sxx=ri(2,20)*5,sxy=b1*sxx,xb=ri(2,20),yb=ri(10,80);
  return {t:'OLS',q:'Σ(x−x̄)(y−ȳ) = '+sxy+', Σ(x−x̄)² = '+sxx+', x̄ = '+xb+', ȳ = '+yb+'. Find the intercept β̂₀.',a:+(yb-b1*xb).toFixed(2),s:'β̂₁ = '+sxy+'/'+sxx+' = '+b1+'; β̂₀ = '+yb+' − '+b1+'×'+xb+' = '+(+(yb-b1*xb).toFixed(2))+'.'}},
function(){var sst=ri(4,20)*10,r2=pick([0.2,0.35,0.5,0.6,0.75,0.8,0.9]),ssr=+(sst*(1-r2)).toFixed(1);
  return {t:'R²',q:'SSR (residual sum of squares) = '+ssr+', SST = '+sst+'. Find R².',a:r2,s:'R² = 1 − '+ssr+'/'+sst+' = '+r2+'.'}},
function(){var c=pick([0.4,0.8,1.2,2.5,0.25,1.5]),se=pick([0.1,0.2,0.4,0.5,0.8]),t=c/se;
  return {t:'t-statistic',q:'Coefficient = '+c+', standard error = '+se+' (large n). t-statistic (2 decimals)? Significant at 5%?',a:+t.toFixed(2),s:'t = '+c+'/'+se+' = '+t.toFixed(2)+'. '+(Math.abs(t)>1.96?'> 1.96, significant.':'≤ 1.96, not significant.')}},
function(){var x=ri(-5,8),y=ri(-5,8),a=ri(1,6),b=ri(-4,5),c=ri(-4,5),d=ri(1,6);if(a*d-b*c===0)d++;
  return {t:'Cramer',q:a+'x '+(b<0?'− '+(-b):'+ '+b)+'y = '+(a*x+b*y)+',   '+c+'x '+(d<0?'− '+(-d):'+ '+d)+'y = '+(c*x+d*y)+'. Find x.',a:x,s:'|A| = '+(a*d-b*c)+'. x = |Aₓ|/|A| = '+x+' (y = '+y+').'}},
function(){var c0=ri(100,250),inf=pick([2,4,5,8,10,12.5,15,20,25]),c1=c0*(1+inf/100);
  return {t:'Inflation',q:'CPI goes from '+c0+' to '+(+c1.toFixed(2))+'. Inflation rate in %?',a:inf,s:'('+(+c1.toFixed(2))+' − '+c0+')/'+c0+' × 100 = '+inf+'%.'}},
function(){var fv=ri(1,20)*1000,r=pick([5,8,10,12]),n=ri(1,4),pv=fv/Math.pow(1+r/100,n);
  return {t:'Present value',q:'What is the present value of '+fv+' received in '+n+' year(s) at '+r+'% per year? (2 decimals)',a:+pv.toFixed(2),s:fv+' / (1.'+(r<10?'0':'')+r+')^'+n+' = '+pv.toFixed(2)+'.'}},
function(){var p=pick([0.2,0.3,0.4,0.5,0.6]),n=ri(3,6),k=ri(0,n),comb=1;for(var i=0;i<k;i++)comb=comb*(n-i)/(i+1);var pr=comb*Math.pow(p,k)*Math.pow(1-p,n-k);
  return {t:'Binomial',q:'X ~ Binomial(n = '+n+', p = '+p+'). Find P(X = '+k+') (4 decimals).',a:+pr.toFixed(4),s:'C('+n+','+k+') = '+comb+'; '+comb+' × '+p+'^'+k+' × '+(+(1-p).toFixed(1))+'^'+(n-k)+' = '+pr.toFixed(4)+'.'}}
];
var d=null;
function startDrill(){
  show('<h2>'+T('Number drill','ແບບຝຶກຄິດໄລ່')+'</h2><p class="muted">'+T('Type a number (use − for negatives, a dot for decimals). Answers within rounding are accepted. Every problem is new.','ພິມຕົວເລກ (ໃຊ້ − ສໍາລັບຄ່າລົບ, ຈຸດ ສໍາລັບທົດສະນິຍົມ). ຍອມຮັບຄໍາຕອບທີ່ປັດເສດໃກ້ຄຽງ. ທຸກໂຈດແມ່ນໃໝ່.')+'</p><div id="drillbox"></div><div class="bar"><button id="back">'+T('Back to all tests','ກັບໄປໜ້າບົດທົດສອບ')+'</button></div>');
  $('back').onclick=home; nextDrill();
}
function nextDrill(){
  d=pick(GEN)();
  var s=store.drill||{right:0,tries:0,streak:0};
  $('drillbox').innerHTML='<div class="drill"><span class="tag">'+esc(d.t)+'</span><p class="qq">'+esc(d.q)+'</p><input id="ans" inputmode="decimal" autocomplete="off" placeholder="'+T('Your answer','ຄໍາຕອບຂອງທ່ານ')+'"> <button id="chk" class="primary">'+T('Check','ກວດ')+'</button><div id="fb"></div><p class="muted">'+T('Score: ','ຄະແນນ: ')+s.right+' / '+s.tries+T(' · streak ',' · ຖືກຕິດຕໍ່ກັນ ')+(s.streak||0)+'</p></div>';
  $('ans').focus();
  $('ans').onkeydown=function(e){if(e.key==='Enter')$('chk').click()};
  $('chk').onclick=check;
}
function check(){
  var v=parseFloat($('ans').value.replace('−','-').replace(',','.'));
  if(isNaN(v)){$('fb').innerHTML='<p class="wrongt">'+T('Enter a number.','ກະລຸນາພິມຕົວເລກ.')+'</p>';return}
  var ok=Math.abs(v-d.a)<=Math.max(0.011,Math.abs(d.a)*0.005);
  var s=store.drill||{right:0,tries:0,streak:0};
  s.tries++; if(ok){s.right++;s.streak=(s.streak||0)+1}else s.streak=0; store.drill=s; save();
  $('fb').innerHTML='<p class="'+(ok?'rightt':'wrongt')+'"><strong>'+(ok?T('Correct!','ຖືກຕ້ອງ!'):T('Not quite. Answer: ','ຍັງບໍ່ຖືກ. ຄໍາຕອບ: ')+d.a)+'</strong><br>'+esc(d.s)+'</p><button id="nx" class="primary">'+T('Next problem →','ໂຈດຕໍ່ໄປ →')+'</button>';
  $('chk').disabled=true; $('nx').onclick=nextDrill; $('nx').focus();
}

/* ---------- navigation ---------- */
function show(h){$('home').hidden=true;$('stage').hidden=false;$('stage').innerHTML=h;window.scrollTo(0,0)}
function home(){$('stage').hidden=true;$('home').hidden=false;renderHome();window.scrollTo(0,0)}
$('resetT').onclick=function(){store={};localStorage.removeItem(KEY);renderHome()};
document.addEventListener('langchange',function(){if(!$('home').hidden)renderHome()});
renderHome();
})();
