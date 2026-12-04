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
var PAPERS=['p1','p2','p3','p4','p5'];
function paperQs(k){var n=+k.slice(1)-1,qs=[];keys.forEach(function(x){B[x].q.forEach(function(q,i){if(i%5===n)qs.push(q)})});return qs}
function setName(k){if(/^p\d$/.test(k))return T('Exam paper '+k.slice(1),'ຊຸດສອບເສັງ '+k.slice(1));return k==='mixed'?T('Mixed mock test','ບົດສອບເສັງທົດລອງແບບປະສົມ'):T(B[k].name,SETLO[k])}

/* ---------- progress + set cards ---------- */
function renderHome(){
  var passed=keys.filter(function(k){return store[k]&&store[k].best>=80}).length;
  var total=keys.length+1+PAPERS.length; // + mixed test + fixed papers
  if(store.mixed&&store.mixed.best>=80)passed++;
  PAPERS.forEach(function(k){if(store[k]&&store[k].best>=80)passed++});
  var pct=Math.round(passed/total*100);
  $('pbar-fill').style.width=pct+'%';
  $('pbar-text').textContent=passed+' / '+total+T(' tests passed (≥ 80%)',' ບົດທົດສອບທີ່ຜ່ານ (≥ 80%)');
  var drills=store.drill||{right:0,tries:0};
  var html='';
  html+='<h3 class="cardgrp">'+T('Full exam papers: all subjects mixed, fixed questions (no overlap between papers)','ຊຸດສອບເສັງເຕັມ: ທຸກວິຊາປະສົມ, ຄໍາຖາມຄົງທີ່ (ບໍ່ຊໍ້າກັນລະຫວ່າງຊຸດ)')+'</h3>';
  PAPERS.forEach(function(k){html+=card(k,setName(k),paperQs(k).length+T(' questions · about 30 min',' ຂໍ້ · ປະມານ 30 ນາທີ'),store[k])});
  html+='<h3 class="cardgrp">'+T('Practice by subject','ຝຶກຕາມວິຊາ')+'</h3>';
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
  else if(/^p\d$/.test(k))qs=shuffle(paperQs(k));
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
function D(x){return '\\['+x+'\\]'}
function I(x){return '\\('+x+'\\)'}
function fm(x){return String(+(+x).toFixed(4))}
function sg(c,v){v=v||'';return (c<0?' - '+fm(-c):' + '+fm(c))+v}
var GEN=[
function(){var P=ri(5,30),b=ri(1,5),d=ri(1,5),Q=ri(30,120),a=Q+b*P,c=Q-d*P;
  return {t:'Market equilibrium',q:'Demand '+I('Q_d='+a+'-'+b+'P')+', supply '+I('Q_s='+c+'+'+d+'P')+'. Find the equilibrium price P.',a:P,steps:[
   ['Set demand = supply','ໃຫ້ອຸປະສົງ = ອຸປະທານ',D(a+'-'+b+'P='+c+'+'+d+'P')],
   ['Collect the P terms on one side','ລວມ P ໄວ້ຂ້າງດຽວ',D((b+d)+'P='+a+sg(-c)+'='+(a-c))],
   ['Divide','ຫານ',D('P=\\frac{'+(a-c)+'}{'+(b+d)+'}='+P)],
   ['Quantity (check)','ປະລິມານ (ກວດ)',D('Q='+a+'-'+b+'('+P+')='+Q)]]}},
function(){var P=ri(5,30),b=ri(1,5),Q=ri(30,120),e=-b*P/Q;
  return {t:'Elasticity',q:'Demand '+I('Q='+(Q+b*P)+'-'+b+'P')+'. At '+I('P='+P)+' (so '+I('Q='+Q)+'), find the point price elasticity (2 decimals).',a:+e.toFixed(2),steps:[
   ['Slope of demand','ຄວາມຊັນຂອງອຸປະສົງ',D('\\frac{dQ}{dP}=-'+b)],
   ['Elasticity formula','ສູດຄວາມຢືດຢຸ່ນ',D('E=\\frac{dQ}{dP}\\cdot\\frac{P}{Q}=-'+b+'\\times\\frac{'+P+'}{'+Q+'}='+e.toFixed(2))],
   ['Interpret','ຕີຄວາມໝາຍ',Math.abs(e)>1?'|E| > 1 → <strong>elastic</strong>: a price cut raises revenue.':'|E| < 1 → <strong>inelastic</strong>: a price rise raises revenue.']]}},
function(){var m=pick([0.5,0.6,0.75,0.8,0.9]),g=ri(1,20)*25,k=1/(1-m);
  return {t:'Spending multiplier',q:I('MPC='+m)+'. Government spending rises by '+g+'. By how much does GDP rise?',a:+(g*k).toFixed(2),steps:[
   ['Multiplier','ຕົວຄູນ',D('k=\\frac{1}{1-MPC}=\\frac{1}{1-'+m+'}='+fm(k))],
   ['Multiply','ຄູນ',D('\\Delta Y=k\\,\\Delta G='+fm(k)+'\\times'+g+'='+fm(g*k))]]}},
function(){var m=pick([0.5,0.6,0.75,0.8,0.9]),t=ri(1,20)*10,k=m/(1-m);
  return {t:'Tax multiplier',q:I('MPC='+m)+'. Taxes are cut by '+t+'. By how much does GDP rise?',a:+(t*k).toFixed(2),steps:[
   ['Tax multiplier','ຕົວຄູນພາສີ',D('k_T=\\frac{-MPC}{1-MPC}=\\frac{-'+m+'}{'+fm(1-m)+'}=-'+fm(k))],
   ['A tax cut is a negative ΔT','ການຫຼຸດພາສີ ແມ່ນ ΔT ຕິດລົບ',D('\\Delta T=-'+t)],
   ['Multiply','ຄູນ',D('\\Delta Y=k_T\\,\\Delta T=(-'+fm(k)+')(-'+t+')='+fm(t*k))]]}},
function(){var Q=ri(5,30),b=ri(1,4),c=ri(2,20),a=c+2*b*Q;
  return {t:'Monopoly',q:'Monopoly demand '+I('P='+a+'-'+b+'Q')+', constant '+I('MC='+c)+'. Find the profit-maximising price.',a:a-b*Q,steps:[
   ['Total revenue and MR','TR ແລະ MR',D('TR=PQ='+a+'Q-'+b+'Q^2\\;\\Rightarrow\\;MR='+a+'-'+(2*b)+'Q')],
   ['Set MR = MC','ໃຫ້ MR = MC',D(a+'-'+(2*b)+'Q='+c+'\\;\\Rightarrow\\;Q=\\frac{'+(a-c)+'}{'+(2*b)+'}='+Q)],
   ['Price from the demand curve (not from MR!)','ລາຄາຈາກເສັ້ນອຸປະສົງ (ບໍ່ແມ່ນຈາກ MR!)',D('P='+a+'-'+b+'('+Q+')='+(a-b*Q))]]}},
function(){var a=ri(1,6),b=ri(-12,12),x=ri(-4,6),v=3*a*x*x+2*b*x;
  return {t:'Derivative',q:I('f(x)='+a+'x^3'+sg(b,'x^2'))+'. Find '+I("f'("+x+")")+'.',a:v,steps:[
   ['Power rule on each term','ກົດກໍາລັງ ທຸກພົດ',D("f'(x)="+(3*a)+'x^2'+sg(2*b,'x'))],
   ['Substitute x = '+x,'ແທນຄ່າ x = '+x,D("f'("+x+")="+(3*a)+'('+x+')^2'+sg(2*b,'('+x+')')+'='+(3*a*x*x)+sg(2*b*x)+'='+v)]]}},
function(){var x0=ri(1,9),a=ri(1,4)*2,b=-a*x0*2,c=ri(-10,10);
  return {t:'Optimisation',q:'Find the x that minimises '+I('f(x)='+a+'x^2'+sg(b,'x')+sg(c))+'.',a:x0,steps:[
   ['Differentiate','ຫາອະນຸພັນ',D("f'(x)="+(2*a)+'x'+sg(b))],
   ['Set to zero','ໃຫ້ເທົ່າກັບສູນ',D((2*a)+'x'+sg(b)+'=0\\;\\Rightarrow\\;x=\\frac{'+(-b)+'}{'+(2*a)+'}='+x0)],
   ['Second derivative','ອະນຸພັນຂັ້ນສອງ',D("f''(x)="+(2*a)+'>0\\;\\Rightarrow\\;\\text{minimum}')]]}},
function(){var n=pick([16,25,36,49,64,100]),sgm=ri(2,10)*2,mu=ri(40,100),z=pick([-2.5,-2,-1.5,-1,1,1.5,2,2.5,3]),se=sgm/Math.sqrt(n),xb=+(mu+z*se).toFixed(2);z=+((xb-mu)/se).toFixed(2);
  return {t:'z-test',q:I('H_0:\\mu='+mu)+'. Sample '+I('n='+n)+', '+I('\\bar x='+xb)+', '+I('\\sigma='+sgm)+'. Compute z (2 decimals). Reject at 5% (two-tailed)?',a:z,steps:[
   ['Standard error','Standard error',D('SE=\\frac{\\sigma}{\\sqrt n}=\\frac{'+sgm+'}{\\sqrt{'+n+'}}='+fm(se.toFixed(3)))],
   ['Test statistic','ຄ່າສະຖິຕິທົດສອບ',D('z=\\frac{\\bar x-\\mu_0}{SE}=\\frac{'+xb+'-'+mu+'}{'+fm(se.toFixed(3))+'}='+z)],
   ['Decide','ຕັດສິນ',D('|z|='+Math.abs(z)+(Math.abs(z)>1.96?'>1.96\\;\\Rightarrow\\;\\text{reject }H_0':'\\le1.96\\;\\Rightarrow\\;\\text{fail to reject }H_0'))]]}},
function(){var n=pick([16,25,36,64,100]),sgm=ri(2,10)*5,xb=ri(50,200),se=sgm/Math.sqrt(n),lo=xb-1.96*se;
  return {t:'Confidence interval',q:I('n='+n)+', '+I('\\bar x='+xb)+', '+I('\\sigma='+sgm)+'. Lower bound of the 95% CI (2 decimals)?',a:+lo.toFixed(2),steps:[
   ['Standard error','Standard error',D('SE=\\frac{'+sgm+'}{\\sqrt{'+n+'}}='+fm(se))],
   ['Margin of error','ຂອບເຂດຄວາມຜິດພາດ',D('1.96\\times'+fm(se)+'='+fm((1.96*se).toFixed(3)))],
   ['Interval','ຊ່ວງ',D(xb+'\\pm'+fm((1.96*se).toFixed(3))+'=('+lo.toFixed(2)+',\\;'+(xb+1.96*se).toFixed(2)+')')]]}},
function(){var b1=pick([-3,-2,-1.5,-0.5,0.5,1,1.5,2,2.5,3]),sxx=ri(2,20)*5,sxy=b1*sxx,xb=ri(2,20),yb=ri(10,80),b0=+(yb-b1*xb).toFixed(2);
  return {t:'OLS',q:I('\\sum(x-\\bar x)(y-\\bar y)='+sxy)+', '+I('\\sum(x-\\bar x)^2='+sxx)+', '+I('\\bar x='+xb)+', '+I('\\bar y='+yb)+'. Find the intercept '+I('\\hat\\beta_0')+'.',a:b0,steps:[
   ['Slope first','ຫາຄວາມຊັນກ່ອນ',D('\\hat\\beta_1=\\frac{S_{xy}}{S_{xx}}=\\frac{'+sxy+'}{'+sxx+'}='+b1)],
   ['Intercept: the line passes through the means','ຈຸດຕັດ: ເສັ້ນຜ່ານຄ່າສະເລ່ຍ',D('\\hat\\beta_0=\\bar y-\\hat\\beta_1\\bar x='+yb+'-('+b1+')('+xb+')='+b0)]]}},
function(){var sst=ri(4,20)*10,r2=pick([0.2,0.35,0.5,0.6,0.75,0.8,0.9]),ssr=+(sst*(1-r2)).toFixed(1);
  return {t:'R²',q:'Residual sum of squares '+I('SSR='+ssr)+', total '+I('SST='+sst)+'. Find '+I('R^2')+'.',a:r2,steps:[
   ['Formula','ສູດ',D('R^2=1-\\frac{SSR}{SST}=1-\\frac{'+ssr+'}{'+sst+'}='+r2)],
   ['Interpret','ຕີຄວາມໝາຍ',(r2*100)+'% of the variation in y is explained by the model.']]}},
function(){var c=pick([0.4,0.8,1.2,2.5,0.25,1.5]),se=pick([0.1,0.2,0.4,0.5,0.8]),t=c/se;
  return {t:'t-statistic',q:'Coefficient '+I('='+c)+', standard error '+I('='+se)+' (large n). t-statistic (2 decimals)? Significant at 5%?',a:+t.toFixed(2),steps:[
   ['t = coefficient ÷ SE','t = ສໍາປະສິດ ÷ SE',D('t=\\frac{'+c+'}{'+se+'}='+t.toFixed(2))],
   ['Compare with 1.96','ປຽບທຽບກັບ 1.96',D(Math.abs(t)>1.96?t.toFixed(2)+'>1.96\\;\\Rightarrow\\;\\text{significant}':t.toFixed(2)+'\\le1.96\\;\\Rightarrow\\;\\text{not significant}')]]}},
function(){var x=ri(-5,8),y=ri(-5,8),a=ri(1,6),b=ri(-4,5),c=ri(-4,5),dd=ri(1,6);if(a*dd-b*c===0)dd++;var det=a*dd-b*c,e=a*x+b*y,f=c*x+dd*y;
  return {t:'Cramer’s rule',q:'Solve '+I(a+'x'+sg(b,'y')+'='+e)+', '+I(c+'x'+sg(dd,'y')+'='+f)+'. Find x.',a:x,steps:[
   ['Determinant of A','ດີເທີມິແນັງຂອງ A',D('|A|=\\begin{vmatrix}'+a+'&'+b+'\\\\'+c+'&'+dd+'\\end{vmatrix}=('+a+')('+dd+')-('+b+')('+c+')='+det)],
   ['Replace column 1 with the constants','ແທນຖັນ 1 ດ້ວຍຄ່າຄົງທີ່',D('|A_x|=\\begin{vmatrix}\\color{#b4232c}{'+e+'}&'+b+'\\\\\\color{#b4232c}{'+f+'}&'+dd+'\\end{vmatrix}=('+e+')('+dd+')-('+b+')('+f+')='+(e*dd-b*f))],
   ['Divide','ຫານ',D('x=\\frac{|A_x|}{|A|}=\\frac{'+(e*dd-b*f)+'}{'+det+'}='+x+'\\quad(y='+y+')')]]}},
function(){var g=GE.gen(3),M=g.M,ask=ri(0,2),st=[['Augmented matrix','ມາຕຣິກຂະຫຍາຍ',D(GE.mtex(M,-1))]];
  g.res.steps.forEach(function(s){st.push([s.en,s.lo,D(s.kind==='back'?s.tex:'\\xrightarrow{'+s.tex+'}'+GE.mtex(s.M,s.hl))])});
  return {t:'Gaussian elimination',q:'Solve with Gaussian elimination and give '+I(GE.VARS[ask])+':'+D('\\begin{aligned}'+M.map(function(r){return GE.eqTex(r).replace(' = ','&=')}).join('\\\\')+'\\end{aligned}'),a:g.sol[ask],steps:st}},
function(){var c0=ri(100,250),inf=pick([2,4,5,8,10,12.5,15,20,25]),c1=+(c0*(1+inf/100)).toFixed(2);
  return {t:'Inflation',q:'CPI goes from '+c0+' to '+c1+'. Inflation rate in %?',a:inf,steps:[
   ['Percentage change','ອັດຕາການປ່ຽນແປງ %',D('\\pi=\\frac{'+c1+'-'+c0+'}{'+c0+'}\\times100='+inf+'\\%')]]}},
function(){var fv=ri(1,20)*1000,r=pick([5,8,10,12]),n=ri(1,4),f=Math.pow(1+r/100,n),pv=fv/f;
  return {t:'Present value',q:'Present value of '+fv+' received in '+n+' year(s) at '+r+'% per year? (2 decimals)',a:+pv.toFixed(2),steps:[
   ['Formula','ສູດ',D('PV=\\frac{FV}{(1+r)^n}=\\frac{'+fv+'}{('+fm(1+r/100)+')^{'+n+'}}')],
   ['Discount factor','ຕົວຫຼຸດມູນຄ່າ',D('('+fm(1+r/100)+')^{'+n+'}='+fm(f.toFixed(4)))],
   ['Divide','ຫານ',D('PV=\\frac{'+fv+'}{'+fm(f.toFixed(4))+'}='+pv.toFixed(2))]]}},
function(){var p=pick([0.2,0.3,0.4,0.5,0.6]),n=ri(3,6),k=ri(0,n),comb=1;for(var i=0;i<k;i++)comb=comb*(n-i)/(i+1);var q=+(1-p).toFixed(1),pr=comb*Math.pow(p,k)*Math.pow(q,n-k);
  return {t:'Binomial',q:I('X\\sim\\text{Binomial}(n='+n+',\\,p='+p+')')+'. Find '+I('P(X='+k+')')+' (4 decimals).',a:+pr.toFixed(4),steps:[
   ['Number of ways','ຈໍານວນວິທີ',D('\\binom{'+n+'}{'+k+'}='+comb)],
   ['Binomial formula','ສູດ Binomial',D('P(X='+k+')='+comb+'\\,('+p+')^{'+k+'}('+q+')^{'+(n-k)+'}='+pr.toFixed(4))]]}}
];
var d=null;
function stepsHtml(st){return '<ol class="steps">'+st.map(function(x){return '<li><div class="st">'+T(x[0],x[1])+'</div><div class="sb">'+x[2]+'</div></li>'}).join('')+'</ol>'}
function math(el){if(window.renderMathInElement)renderMathInElement(el,{delimiters:[{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false});else setTimeout(function(){math(el)},150)}
function startDrill(){
  show('<h2>'+T('Number drill','ແບບຝຶກຄິດໄລ່')+'</h2><p class="muted">'+T('Type a number (use − for negatives, a dot for decimals). Answers within rounding are accepted. Every problem is new.','ພິມຕົວເລກ (ໃຊ້ − ສໍາລັບຄ່າລົບ, ຈຸດ ສໍາລັບທົດສະນິຍົມ). ຍອມຮັບຄໍາຕອບທີ່ປັດເສດໃກ້ຄຽງ. ທຸກໂຈດແມ່ນໃໝ່.')+'</p><div id="drillbox"></div><div class="bar"><button id="back">'+T('Back to all tests','ກັບໄປໜ້າບົດທົດສອບ')+'</button></div>');
  $('back').onclick=home; nextDrill();
}
function nextDrill(){
  d=pick(GEN)();
  var s=store.drill||{right:0,tries:0,streak:0};
  $('drillbox').innerHTML='<div class="drill"><span class="tag">'+esc(d.t)+'</span><div class="qq">'+d.q+'</div><input id="ans" inputmode="decimal" autocomplete="off" placeholder="'+T('Your answer','ຄໍາຕອບຂອງທ່ານ')+'"> <button id="chk" class="primary">'+T('Check','ກວດ')+'</button><div id="fb"></div><p class="muted">'+T('Score: ','ຄະແນນ: ')+s.right+' / '+s.tries+T(' · streak ',' · ຖືກຕິດຕໍ່ກັນ ')+(s.streak||0)+'</p></div>';
  math($('drillbox'));$('ans').focus();
  $('ans').onkeydown=function(e){if(e.key==='Enter')$('chk').click()};
  $('chk').onclick=check;
}
function check(){
  var v=parseFloat($('ans').value.replace('−','-').replace(',','.'));
  if(isNaN(v)){$('fb').innerHTML='<p class="wrongt">'+T('Enter a number.','ກະລຸນາພິມຕົວເລກ.')+'</p>';return}
  var ok=Math.abs(v-d.a)<=Math.max(0.011,Math.abs(d.a)*0.005);
  var s=store.drill||{right:0,tries:0,streak:0};
  s.tries++; if(ok){s.right++;s.streak=(s.streak||0)+1}else s.streak=0; store.drill=s; save();
  $('fb').innerHTML='<p class="'+(ok?'rightt':'wrongt')+'"><strong>'+(ok?T('Correct!','ຖືກຕ້ອງ!'):T('Not quite. Answer: ','ຍັງບໍ່ຖືກ. ຄໍາຕອບ: ')+d.a)+'</strong></p>'+stepsHtml(d.steps)+'<button id="nx" class="primary">'+T('Next problem →','ໂຈດຕໍ່ໄປ →')+'</button>';
  math($('fb'));$('chk').disabled=true; $('nx').onclick=nextDrill; $('nx').focus();
}

/* ---------- navigation ---------- */
function show(h){$('home').hidden=true;$('stage').hidden=false;$('stage').innerHTML=h;window.scrollTo(0,0)}
function home(){$('stage').hidden=true;$('home').hidden=false;renderHome();window.scrollTo(0,0)}
$('resetT').onclick=function(){store={};localStorage.removeItem(KEY);renderHome()};
document.addEventListener('langchange',function(){if(!$('home').hidden)renderHome()});
renderHome();
})();
