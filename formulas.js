(function(){
/* ---------- tiny SVG plotting helper ---------- */
var NS='http://www.w3.org/2000/svg';
function Plot(svg,o){
  var W=440,H=280,L=44,R=14,T=14,B=36;
  svg.setAttribute('viewBox','0 0 '+W+' '+H);
  function X(x){return L+(x-o.x[0])/(o.x[1]-o.x[0])*(W-L-R)}
  function Y(y){return H-B-(y-o.y[0])/(o.y[1]-o.y[0])*(H-T-B)}
  var tgt=svg,cid='c'+Math.random().toString(36).slice(2);function el(t,a,txt){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;tgt.appendChild(e);return e}
  var P={X:X,Y:Y,el:el,
    clear:function(){while(svg.firstChild)svg.removeChild(svg.firstChild);tgt=svg;
      var cp=el('clipPath',{id:cid});cp.appendChild(document.createElementNS(NS,'rect'));var cr=cp.firstChild;cr.setAttribute('x',L);cr.setAttribute('y',T-4);cr.setAttribute('width',W-L-R);cr.setAttribute('height',H-T-B+4);
      if(!o.noAxes){
      var y0=Math.max(o.y[0],Math.min(o.y[1],0)),x0=Math.max(o.x[0],Math.min(o.x[1],0));
      el('line',{x1:L,x2:W-R,y1:Y(y0),y2:Y(y0),'class':'ax'});
      el('line',{x1:X(x0),x2:X(x0),y1:T,y2:H-B,'class':'ax'});
      if(o.xl)el('text',{x:W-R,y:H-8,'text-anchor':'end','class':'lbl'},o.xl);
      if(o.yl)el('text',{x:L-6,y:T+4,'text-anchor':'end','class':'lbl'},o.yl);
      (o.xt||[]).forEach(function(t){el('text',{x:X(t),y:Y(y0)+15,'text-anchor':'middle','class':'tick'},t)});
      (o.yt||[]).forEach(function(t){el('text',{x:X(x0)-5,y:Y(t)+4,'text-anchor':'end','class':'tick'},t)});}
      tgt=el('g',{'clip-path':'url(#'+cid+')'});
    },
    line:function(x1,y1,x2,y2,c){return el('line',{x1:X(x1),y1:Y(y1),x2:X(x2),y2:Y(y2),'class':c||'c1'})},
    fn:function(f,c,a,b){a=a==null?o.x[0]:a;b=b==null?o.x[1]:b;var d='';for(var i=0;i<=120;i++){var x=a+(b-a)*i/120,y=f(x);if(!isFinite(y))continue;y=Math.max(o.y[0]-1e3,Math.min(o.y[1]+1e3,y));d+=(d?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1)}return el('path',{d:d,'class':c||'c1',fill:'none'})},
    area:function(f,a,b,c,g){g=g||function(){return 0};var d='M'+X(a)+' '+Y(g(a));for(var i=0;i<=80;i++){var x=a+(b-a)*i/80;d+='L'+X(x)+' '+Y(f(x))}for(i=80;i>=0;i--){x=a+(b-a)*i/80;d+='L'+X(x)+' '+Y(g(x))}return el('path',{d:d+'Z','class':c||'f1'})},
    poly:function(pts,c){return el('polygon',{points:pts.map(function(p){return X(p[0])+','+Y(p[1])}).join(' '),'class':c||'f1'})},
    rect:function(x1,y1,x2,y2,c){return el('rect',{x:Math.min(X(x1),X(x2)),y:Math.min(Y(y1),Y(y2)),width:Math.abs(X(x2)-X(x1)),height:Math.abs(Y(y2)-Y(y1)),'class':c||'f1'})},
    dot:function(x,y,c){return el('circle',{cx:X(x),cy:Y(y),r:4.5,'class':c||'dot'})},
    text:function(x,y,s,c,anchor){return el('text',{x:X(x),y:Y(y),'class':c||'lbl','text-anchor':anchor||'start'},s)}
  };
  return P;
}
function f2(x,d){return (+x).toFixed(d==null?2:d).replace(/\.?0+$/,'')||'0'}
function phi(z){var t=1/(1+0.2316419*Math.abs(z)),d=0.3989423*Math.exp(-z*z/2),p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p}
function npdf(x,m,s){return Math.exp(-0.5*Math.pow((x-m)/s,2))/(s*Math.sqrt(2*Math.PI))}

/* ---------- the formula cards ---------- */
var LO=[["ອະນຸພັນ = ຄວາມຊັນ = “ສ່ວນເພີ່ມ (marginal)”", "ອະນຸພັນບອກວ່າເສັ້ນໂຄ້ງຊັນປານໃດຢູ່ຈຸດໜຶ່ງ: y ປ່ຽນເທົ່າໃດເມື່ອ x ເພີ່ມໜ້ອຍໜຶ່ງ. ບວກ = ຂຶ້ນພູ, ລົບ = ລົງພູ, ສູນ = ຢູ່ຈອມ (ຫຼື ກົ້ນ). ເລື່ອນແຖບເລື່ອນ ແລ້ວເບິ່ງເສັ້ນສໍາຜັດສີແດງ.", ["ຄວາມຊັນຂອງ f ຢູ່ x", "= ອະນຸພັນຂອງຕົ້ນທຶນລວມ", "ຮາບພຽງ: ສູງສຸດ ຫຼື ຕໍ່າສຸດ", "ຄວາມຊັນກໍາລັງຫຼຸດ: ແມ່ນຄ່າສູງສຸດ"]], ["ຜົນຕອບແທນຕໍ່ຂະໜາດ (Cobb–Douglas)", "ເພີ່ມທຸກປັດໃຈເປັນສອງເທົ່າ. ຜົນຜະລິດເພີ່ມຫຼາຍກວ່າ, ເທົ່າກັບ, ຫຼື ໜ້ອຍກວ່າສອງເທົ່າ? ພຽງແຕ່ບວກເລກກໍາລັງ α + β. ເສັ້ນແດງ = ຜົນຜະລິດເພີ່ມໄວເທົ່າກັບປັດໃຈ; ເສັ້ນໂຄ້ງດໍາ = ສິ່ງທີ່ຟັງຊັນນີ້ເຮັດ.", ["K ເພີ່ມ 1% → Q ເພີ່ມ α%", "ຜົນຕອບແທນເພີ່ມຂຶ້ນ", "ຜົນຕອບແທນຄົງທີ່", "ຜົນຕອບແທນຫຼຸດລົງ"]], ["Lagrange: ການເລືອກທີ່ດີທີ່ສຸດພາຍໃຕ້ງົບປະມານ", "ທ່ານຢາກໄປເຖິງເສັ້ນຄວາມພໍໃຈເທົ່າກັນ (indifference curve, ເສັ້ນດໍາ) ທີ່ສູງທີ່ສຸດ ແຕ່ຕ້ອງຢູ່ເທິງເສັ້ນງົບປະມານ (ສີແດງ). ຈຸດດີທີ່ສຸດແມ່ນບ່ອນທີ່ສອງເສັ້ນສໍາຜັດກັນພໍດີ: ຄວາມຊັນເທົ່າກັນ. ສໍາລັບ U = xy ທ່ານໃຊ້ເງິນເຄິ່ງໜຶ່ງໃນແຕ່ລະສິນຄ້າ.", ["ລາຍຮັບ", "ລາຄາ", "ຄວາມພໍໃຈເພີ່ມ ຈາກລາຍຮັບເພີ່ມ 1 ກີບ", "ອັດຕາທີ່ຍອມແລກສິນຄ້າ (MRS)"]], ["ດີເທີມິແນັງ: ມີຄໍາຕອບດຽວບໍ?", "ຖັນຂອງມາຕຣິກແມ່ນລູກສອນສອງອັນ. ດີເທີມິແນັງແມ່ນເນື້ອທີ່ຂອງຮູບທີ່ພວກມັນສ້າງ. ຖ້າລູກສອນຊີ້ໄປແນວດຽວກັນ ເນື້ອທີ່ = 0: ສົມຜົນຊໍ້າກັນ ແລະ ບໍ່ມີຄໍາຕອບດຽວ (ບໍ່ມີ inverse).", ["ດີເທີມິແນັງ", "ບໍ່ມີ inverse, ບໍ່ມີຄໍາຕອບດຽວ", "A ທີ່ແທນຖັນ 1 ດ້ວຍຄ່າຄົງທີ່", "x = |A_x|/|A|, y = |A_y|/|A|"]], ["ອິນທິເກຣດ = ເນື້ອທີ່ = ສ່ວນເກີນ", "ເສັ້ນອຸປະສົງບອກລາຄາສູງສຸດທີ່ຜູ້ຊື້ແຕ່ລະຄົນຍອມຈ່າຍ. ທຸກຄົນຈ່າຍລາຄາຕະຫຼາດ. ເນື້ອທີ່ສີຂຽວລະຫວ່າງເສັ້ນໂຄ້ງ ແລະ ລາຄາ ແມ່ນມູນຄ່າທີ່ຜູ້ຊື້ໄດ້ຟຣີ: ສ່ວນເກີນຜູ້ບໍລິໂພກ. ສີ່ຫຼ່ຽມສີຟ້າແມ່ນເງິນທີ່ເຂົາໃຊ້ຈ່າຍ.", ["ບວກຕ່ອນບາງໆ = ເນື້ອທີ່", "ເສັ້ນອຸປະສົງ (ຄວາມເຕັມໃຈຈ່າຍ)", "ລາຄາ ແລະ ປະລິມານຕະຫຼາດ", "ສ່ວນເກີນຜູ້ບໍລິໂພກ"]], ["ດອກເບ້ຍທົບຕົ້ນ ແລະ ການເພີ່ມເປັນສອງເທົ່າ", "ທຸກໆປີ ທ່ານໄດ້ດອກເບ້ຍຈາກດອກເບ້ຍທີ່ໄດ້ມາແລ້ວ, ຖັນຈຶ່ງສູງຂຶ້ນໄວຂຶ້ນເລື້ອຍໆ (ສີເຂັ້ມ) ບໍ່ຄືດອກເບ້ຍທໍາມະດາ (ເສັ້ນແດງ). ການຫຼຸດມູນຄ່າ (PV) ແມ່ນສິ່ງດຽວກັນແຕ່ຄິດກັບຄືນ: ເງິນໃນອະນາຄົດມີຄ່າໜ້ອຍກວ່າມື້ນີ້.", ["ມູນຄ່າມື້ນີ້", "ມູນຄ່າຫຼັງ n ປີ", "ອັດຕາດອກເບ້ຍຕໍ່ປີ (ທົດສະນິຍົມ)", "ຈໍານວນປີທີ່ເງິນເພີ່ມສອງເທົ່າ"]], ["ຄ່າສະເລ່ຍ, ຄວາມແປປວນ, ສ່ວນບ່ຽງເບນມາດຕະຖານ", "ຄ່າສະເລ່ຍແມ່ນຈຸດສົມດຸນ (ເສັ້ນແດງ). ຄວາມແປປວນຖາມວ່າ ແຕ່ລະຈຸດຫ່າງຈາກຄ່າສະເລ່ຍເທົ່າໃດໂດຍສະເລ່ຍ? ເສັ້ນສີຂຽວແຕ່ລະເສັ້ນແມ່ນໄລຍະຫ່າງໜຶ່ງ. ຍົກກໍາລັງສອງ (ເພື່ອບໍ່ໃຫ້ຄ່າລົບຫັກລ້າງກັນ), ບວກ, ແລ້ວຫານດ້ວຍ n − 1. SD ແມ່ນຮາກທີສອງ ເພື່ອກັບເປັນຫົວໜ່ວຍເດີມ.", ["ຄ່າສະເລ່ຍຕົວຢ່າງ", "ໄລຍະຫ່າງຂອງຄ່າໜຶ່ງ", "ອົງສາອິດສະຫຼະ (ຕົວຢ່າງ)", "ສ່ວນບ່ຽງເບນມາດຕະຖານ"]], ["ກົດ Bayes (ເປັນຫຍັງອັດຕາພື້ນຖານຈຶ່ງສໍາຄັນ)", "1,000 ບໍລິສັດ, ແຕ່ລະຫ້ອງແມ່ນໜຶ່ງບໍລິສັດ. ແດງ = ສໍ້ໂກງ ແລະ ຖືກກວດພົບ, ສົ້ມ = ສັດຊື່ ແຕ່ຖືກແຈ້ງເຕືອນຜິດ, ເທົາ = ບໍ່ຖືກກວດພົບ. ໃນບັນດາຫ້ອງທີ່ຖືກກວດພົບ, ສ່ວນໃດເປັນສີແດງແທ້? ເມື່ອການສໍ້ໂກງເກີດຂຶ້ນໜ້ອຍ, ການແຈ້ງເຕືອນຜິດຫຼາຍກວ່າກໍລະນີແທ້.", ["ອັດຕາພື້ນຖານ (ພົບເລື້ອຍປານໃດ)", "ກວດພົບກໍລະນີແທ້ (sensitivity)", "ອັດຕາແຈ້ງເຕືອນຜິດ", "ສິ່ງທີ່ເຮົາຢາກຮູ້ແທ້"]], ["ການແຈກຢາຍປົກກະຕິ ແລະ z-score", "z-score ບອກວ່າຄ່າໜຶ່ງຫ່າງຈາກຄ່າສະເລ່ຍຈັກ SD. ທຸກການແຈກຢາຍປົກກະຕິ ກາຍເປັນເສັ້ນລະຄັງມາດຕະຖານອັນດຽວກັນ. ເນື້ອທີ່ທີ່ລະບາຍສີ ແມ່ນຄວາມເປັນໄປໄດ້ທີ່ຈະຕໍ່າກວ່າຄ່ານັ້ນ. ເນື້ອທີ່ທັງໝົດ = 1.", ["ຄ່າສະເລ່ຍ", "ສ່ວນບ່ຽງເບນມາດຕະຖານ", "ຄ່າມາດຕະຖານ", "ເນື້ອທີ່ເບື້ອງຊ້າຍ (ຈາກຕາຕະລາງ z)"]], ["Standard error ແລະ ຊ່ວງຄວາມເຊື່ອໝັ້ນ", "ຄ່າສະເລ່ຍຕົວຢ່າງບໍ່ແມ່ນຄ່າແທ້, ມັນສັ່ນໄປມາອ້ອມຄ່າແທ້. Standard error ວັດແທກການສັ່ນນັ້ນ ແລະ ນ້ອຍລົງເມື່ອຕົວຢ່າງໃຫຍ່ຂຶ້ນ (ຕາມ √n). ແຖບສີແດງແມ່ນຊ່ວງຄວາມເຊື່ອໝັ້ນ 95%. ເພີ່ມ n ແລ້ວເບິ່ງມັນແຄບລົງ.", ["ການກະຈາຍຂອງແຕ່ລະຄ່າ", "ຂະໜາດຕົວຢ່າງ", "ການກະຈາຍຂອງຄ່າສະເລ່ຍຕົວຢ່າງ", "z ສໍາລັບຄວາມເຊື່ອໝັ້ນ 95%"]], ["ການທົດສອບສົມມຸດຕິຖານ: ປະຕິເສດ ຫຼື ບໍ່?", "ສົມມຸດວ່າ H₀ ເປັນຈິງ, ຄ່າສະຖິຕິທົດສອບຄວນຢູ່ໃກ້ 0. ຫາງສີແດງແມ່ນເຂດປະຕິເສດ: ຜົນທີ່ຜິດປົກກະຕິຫຼາຍ (ລວມພຽງ 5%) ຈົນເຮົາບໍ່ເຊື່ອ H₀ ອີກ. p-value ແມ່ນເນື້ອທີ່ທີ່ເກີນຄ່າສະຖິຕິຂອງທ່ານ ທັງສອງຫາງ.", ["ຂໍ້ອ້າງ “ບໍ່ມີຜົນ”", "ຄ່າພາຍໃຕ້ H₀", "ລະດັບນັຍສໍາຄັນ (ຄວາມສ່ຽງ Type I)", "ໂອກາດຂອງຂໍ້ມູນທີ່ຮຸນແຮງປານນີ້ ຖ້າ H₀ ຈິງ"]], ["OLS: ເສັ້ນທີ່ມີຄວາມຜິດພາດຍົກກໍາລັງສອງນ້ອຍທີ່ສຸດ", "ລອງແຕ້ມເສັ້ນທີ່ດີທີ່ສຸດເອງດ້ວຍແຖບເລື່ອນ. ແຕ່ລະເສັ້ນສີເທົາແມ່ນ residual (ຄວາມຜິດພາດ). OLS ເລືອກເສັ້ນທີ່ເຮັດໃຫ້ຜົນບວກຂອງເສັ້ນເທົາຍົກກໍາລັງສອງນ້ອຍທີ່ສຸດ. ລອງເອົາຊະນະມັນ: ທ່ານເຮັດໄດ້ພຽງແຕ່ເທົ່າກັບມັນ.", ["ຄວາມຊັນ: y ປ່ຽນເທົ່າໃດ ເມື່ອ x ເພີ່ມ 1", "ຈຸດຕັດ: y ເມື່ອ x = 0", "y ແທ້ − ŷ ທີ່ປະມານ", "Σ residual²"]], ["R²: ແບບຈໍາລອງອະທິບາຍໄດ້ຫຼາຍປານໃດ", "ການປ່ຽນແປງທັງໝົດຂອງ y (SST) ແບ່ງເປັນສ່ວນທີ່ເສັ້ນອະທິບາຍໄດ້ (SSE, ສີຂຽວ) ແລະ ສ່ວນທີ່ອະທິບາຍບໍ່ໄດ້ (SSR, ສີແດງ). R² ແມ່ນສ່ວນສີຂຽວ. ຂໍ້ມູນມີສິ່ງລົບກວນຫຼາຍ → R² ນ້ອຍລົງ. R² ສູງ ບໍ່ໄດ້ພິສູດເຫດ ແລະ ຜົນ.", ["ການປ່ຽນແປງທັງໝົດ", "ສ່ວນທີ່ອະທິບາຍໄດ້", "ສ່ວນທີ່ອະທິບາຍບໍ່ໄດ້", "ລະຫວ່າງ 0 ແລະ 1"]], ["ການອ່ານສໍາປະສິດໃນແບບຈໍາລອງ log", "ບ່ອນທີ່ມີ log ກໍານົດວິທີອ່ານ β. ຕັ້ງຄ່າ β ແລະ ຂະໜາດການປ່ຽນແປງຂອງ X, ແລ້ວອ່ານວ່າແຕ່ລະແບບແປເປັນຄໍາເວົ້າແນວໃດ. ນີ້ແມ່ນທັກສະເສດຖະມິຕິທີ່ຖືກຖາມຫຼາຍທີ່ສຸດ.", ["Δy = β·Δx (ຫົວໜ່ວຍ)", "%Δy = β·%Δx (ຄວາມຢືດຢຸ່ນ)", "%Δy ≈ 100β·Δx", "Δy ≈ (β/100)·%Δx"]], ["ຄວາມຢືດຢຸ່ນຕໍ່ລາຄາ ແລະ ລາຍຮັບລວມ", "ເທິງເສັ້ນອຸປະສົງຊື່ ຄວາມຢືດຢຸ່ນປ່ຽນໄປຕາມເສັ້ນ: ຢືດຢຸ່ນຢູ່ເທິງ (ລາຄາສູງ), ບໍ່ຢືດຢຸ່ນຢູ່ລຸ່ມ. ສີ່ຫຼ່ຽມສີຟ້າແມ່ນລາຍຮັບລວມ (P × Q), ໃຫຍ່ທີ່ສຸດບ່ອນ |E| = 1 ຢູ່ເຄິ່ງກາງ.", ["ຢືດຢຸ່ນ: ຫຼຸດລາຄາ → ລາຍຮັບເພີ່ມ", "ບໍ່ຢືດຢຸ່ນ: ຂຶ້ນລາຄາ → ລາຍຮັບເພີ່ມ", "ລາຍຮັບສູງສຸດ", "ຄວາມຊັນຂອງອຸປະສົງ"]], ["ດຸນຍະພາບ, ພາລະພາສີ ແລະ deadweight loss", "ບໍ່ມີພາສີ ຕະຫຼາດຢຸດບ່ອນອຸປະສົງພົບອຸປະທານ. ພາສີສ້າງຊ່ອງຫວ່າງລະຫວ່າງລາຄາທີ່ຜູ້ຊື້ຈ່າຍ ແລະ ລາຄາທີ່ຜູ້ຂາຍໄດ້ຮັບ. ສີຟ້າ = ລາຍຮັບພາສີຂອງລັດ. ສາມຫຼ່ຽມສີແດງ = deadweight loss: ການຊື້ຂາຍທີ່ເປັນປະໂຫຍດທັງສອງຝ່າຍ ແຕ່ບໍ່ເກີດຂຶ້ນອີກ.", ["ພາສີຕໍ່ໜ່ວຍ", "ລາຄາຜູ້ຊື້ຈ່າຍ / ຜູ້ຂາຍໄດ້", "ການຊື້ຂາຍທີ່ສູນເສຍ", "ມູນຄ່າທີ່ຖືກທໍາລາຍໂດຍພາສີ"]], ["ຜູ້ຜູກຂາດ: MR = MC", "ຜູ້ຜູກຂາດຕ້ອງຫຼຸດລາຄາທຸກໜ່ວຍເພື່ອຂາຍເພີ່ມໜຶ່ງໜ່ວຍ, MR (ສີແດງ) ຈຶ່ງຫຼຸດໄວກວ່າອຸປະສົງສອງເທົ່າ. ມັນຜະລິດບ່ອນ MR = MC ແລ້ວຕັ້ງລາຄາສູງສຸດທີ່ອຸປະສົງຍອມ. ຕະຫຼາດແຂ່ງຂັນຈະຜະລິດບ່ອນ P = MC. ຊ່ອງຫວ່າງແມ່ນ deadweight loss.", ["ລາຍຮັບເພີ່ມຈາກໜ່ວຍຕໍ່ໄປ", "ຕົ້ນທຶນເພີ່ມຂອງໜ່ວຍຕໍ່ໄປ", "ດັດຊະນີ Lerner: ອໍານາດຕະຫຼາດ", "ການຊື້ຂາຍທີ່ສູນເສຍ ທຽບກັບການແຂ່ງຂັນ"]], ["GDP ດ້ານລາຍຈ່າຍ", "GDP ນັບທຸກຢ່າງທີ່ໃຊ້ຈ່າຍໃສ່ສິນຄ້າສຸດທ້າຍທີ່ຜະລິດໃນປະເທດ: ຄົວເຮືອນ, ບໍລິສັດ, ລັດຖະບານ, ແລະ ຕ່າງປະເທດ (ສົ່ງອອກ). ການນໍາເຂົ້າຖືກຫັກອອກ ເພາະຜະລິດຢູ່ຕ່າງປະເທດ.", ["ການບໍລິໂພກຂອງຄົວເຮືອນ", "ການລົງທຶນ (ເຄື່ອງຈັກ, ອາຄານ)", "ການຊື້ຂອງລັດຖະບານ", "ການສົ່ງອອກສຸດທິ"]], ["ຕົວຄູນການໃຊ້ຈ່າຍ", "ລັດຖະບານໃຊ້ຈ່າຍ 100. ນັ້ນແມ່ນລາຍຮັບຂອງຄົນໜຶ່ງ ທີ່ໃຊ້ຈ່າຍສ່ວນໜຶ່ງ (MPC). ນັ້ນກາຍເປັນລາຍຮັບຂອງອີກຄົນ ແລະ ຕໍ່ໆໄປ. ແຕ່ລະຖັນແມ່ນໜຶ່ງຮອບ. ບວກທຸກຮອບ ໄດ້ຕົວຄູນ. MPC ສູງ = ຕ່ອງໂສ້ຍາວ = ຜົນໃຫຍ່.", ["ສ່ວນຂອງລາຍຮັບເພີ່ມທີ່ໃຊ້ຈ່າຍ", "ຕົວຄູນການໃຊ້ຈ່າຍ", "ຕົວຄູນພາສີ (ນ້ອຍກວ່າ)", "1 − MPC (ສ່ວນທີ່ເກັບອອມ)"]], ["ເງິນ, ເງິນເຟີ້ ແລະ ອັດຕາດອກເບ້ຍແທ້", "ຖ້າເງິນເພີ່ມໄວກວ່າສິນຄ້າ, ເງິນຫຼາຍຂຶ້ນໄລ່ຕາມສິນຄ້າເທົ່າເດີມ ແລະ ລາຄາຂຶ້ນ. ຖ້າເງິນເຟີ້ສູງກວ່າດອກເບ້ຍທີ່ທະນາຄານໃຫ້, ເງິນອອມຂອງທ່ານສູນເສຍມູນຄ່າແທ້: ດອກເບ້ຍແທ້ຕິດລົບ. ນັ້ນແມ່ນສິ່ງທີ່ຊຸກຍູ້ໃຫ້ຜູ້ອອມເງິນລາວຫຼາຍຄົນຫັນໄປຖືໂດລາ ແລະ ບາດ.", ["ປະລິມານເງິນ", "ຄວາມໄວໝູນວຽນ (ຖືວ່າຄົງທີ່)", "ເງິນເຟີ້", "ອັດຕາດອກເບ້ຍໃນນາມ ແລະ ແທ້"]]],UNITLO={"Mathematics": "ຄະນິດສາດ", "Statistics": "ສະຖິຕິ", "Econometrics": "ເສດຖະມິຕິ", "Economics": "ເສດຖະສາດ"};
var C=[
{unit:'Mathematics',title:'Derivative = slope = “marginal”',tex:"f'(x)=\\lim_{h\\to0}\\frac{f(x+h)-f(x)}{h}",
 plain:'The derivative tells you how steep the curve is at one point: how much y changes when x increases by a tiny bit. Positive means going uphill, negative means downhill, zero means you are at the top (or bottom). Move the slider and watch the red tangent line.',
 sym:[["f'(x)","slope of f at x"],["marginal cost","= derivative of total cost"],["f'(x)=0","flat: a max or min"],["f''(x)<0","slope falling: it's a maximum"]],
 ex:'Profit π(Q) = −Q² + 12Q: π′ = −2Q + 12 = 0 → Q = 6 is the best output.',
 s:[{k:'x',l:'x',min:0,max:12,st:0.1,v:2}],
 plot:{x:[0,12],y:[0,40],xl:'x (output Q)',yl:'profit',xt:[0,3,6,9,12],yt:[10,20,30]},
 draw:function(P,v){var f=function(x){return -(x-6)*(x-6)+36},d=function(x){return -2*(x-6)};P.fn(f,'c1');var m=d(v.x),y=f(v.x);P.line(v.x-2.5,y-2.5*m,v.x+2.5,y+2.5*m,'c2 thick');P.dot(v.x,y);
  return "At x = "+f2(v.x,1)+": slope f′(x) = "+f2(m,1)+(Math.abs(m)<0.25?" → flat: this is the MAXIMUM (f″ = −2 < 0).":m>0?" → still rising: produce more.":" → falling: produce less.")}},

{unit:'Mathematics',title:'Returns to scale (Cobb–Douglas)',tex:"Q=AK^{\\alpha}L^{\\beta}",
 plain:'Double every input. Does output more than double, exactly double, or less than double? Just add the exponents α + β. The red line is “output grows exactly as fast as inputs”; the dark curve is what this production function does.',
 sym:[["α, β","output elasticities: 1% more K gives α% more Q"],["α+β>1","increasing returns"],["α+β=1","constant returns"],["α+β<1","decreasing returns"]],
 ex:'Q = 4K^0.5 L^0.5: 0.5 + 0.5 = 1, so doubling K and L doubles Q.',
 s:[{k:'a',l:'α',min:0.1,max:0.9,st:0.05,v:0.5},{k:'b',l:'β',min:0.1,max:0.9,st:0.05,v:0.5}],
 plot:{x:[1,3],y:[0,5.5],xl:'inputs scaled ×',yl:'output ×',xt:[1,2,3],yt:[1,2,3,4,5]},
 draw:function(P,v){var r=v.a+v.b;P.fn(function(s){return s},'c2 dash');P.fn(function(s){return Math.pow(s,r)},'c1 thick');P.dot(2,Math.pow(2,r));
  return 'α + β = '+f2(r)+' → doubling inputs multiplies output by '+f2(Math.pow(2,r))+' → '+(Math.abs(r-1)<0.001?'CONSTANT':r>1?'INCREASING':'DECREASING')+' returns to scale.'}},

{unit:'Mathematics',title:'Lagrange: best choice on a budget',tex:"\\mathcal L = U(x,y)+\\lambda\\,(M-P_x x-P_y y)\\;\\Rightarrow\\;\\frac{MU_x}{MU_y}=\\frac{P_x}{P_y}",
 plain:'You want to reach the highest indifference curve (dark curve = equal happiness) but you must stay on your budget line (red). The best point is where they just touch: the slopes are equal. For U = xy you spend exactly half of your money on each good.',
 sym:[["M","income"],["P_x, P_y","prices"],["λ","extra utility from 1 more kip of income"],["MU_x/MU_y","rate you are willing to swap goods (MRS)"]],
 ex:'U = xy, 2x + 4y = 80 → x = 20, y = 10, U = 200.',
 s:[{k:'M',l:'Income M',min:20,max:100,st:1,v:80},{k:'px',l:'P_x',min:1,max:5,st:0.5,v:2},{k:'py',l:'P_y',min:1,max:5,st:0.5,v:4}],
 plot:{x:[0,50],y:[0,50],xl:'x',yl:'y',xt:[10,20,30,40,50],yt:[10,20,30,40,50]},
 draw:function(P,v){var x=v.M/(2*v.px),y=v.M/(2*v.py),U=x*y;P.area(function(t){return Math.max(0,(v.M-v.px*t)/v.py)},0,Math.min(50,v.M/v.px),'f3');
  P.fn(function(t){return (v.M-v.px*t)/v.py},'c2 thick',0,v.M/v.px);P.fn(function(t){return U/t},'c1 thick',U/50,50);P.fn(function(t){return U*0.5/t},'c1 dash',U*0.5/50,50);P.dot(x,y);P.text(x+1,y+2,'best ('+f2(x,1)+', '+f2(y,1)+')');
  return 'Optimum x = M/(2Pₓ) = '+f2(x)+', y = M/(2P_y) = '+f2(y)+', U = '+f2(U,1)+'. λ = y/Pₓ = '+f2(y/v.px)+'. Shaded = everything you can afford.'}},

{unit:'Mathematics',title:'Determinant: is there one solution?',tex:"|A|=\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}=ad-bc,\\qquad x=\\frac{|A_x|}{|A|}",
 plain:'The columns of the matrix are two arrows. The determinant is the area of the shape they make. If the arrows point along the same line, the area is 0: the equations repeat each other and there is no unique solution (and no inverse).',
 sym:[["|A|","determinant"],["|A|=0","no inverse, no unique solution"],["A_x","A with column 1 replaced by the constants"],["Cramer","x = |A_x|/|A|, y = |A_y|/|A|"]],
 ex:'2x + y = 7, 5x + 3y = 18: |A| = 1, x = 3, y = 1.',
 s:[{k:'a',l:'a',min:-3,max:5,st:1,v:2},{k:'b',l:'b',min:-3,max:5,st:1,v:1},{k:'c',l:'c',min:-3,max:5,st:1,v:1},{k:'d',l:'d',min:-3,max:5,st:1,v:3}],
 plot:{x:[-4,9],y:[-4,9],xt:[-2,2,4,6,8],yt:[-2,2,4,6,8]},
 draw:function(P,v){var D=v.a*v.d-v.b*v.c;P.poly([[0,0],[v.a,v.c],[v.a+v.b,v.c+v.d],[v.b,v.d]],D===0?'f1':'f3');P.line(0,0,v.a,v.c,'c1 thick');P.line(0,0,v.b,v.d,'c2 thick');P.text(v.a,v.c,' col 1');P.text(v.b,v.d,' col 2');
  return '|A| = ('+v.a+')('+v.d+') − ('+v.b+')('+v.c+') = '+D+(D===0?' → arrows on one line: NO unique solution, no inverse.':' → area '+Math.abs(D)+': a unique solution exists.')}},

{unit:'Mathematics',title:'Integral = area = surplus',tex:"CS=\\int_0^{Q^*}D(Q)\\,dQ-P^*Q^*",
 plain:'The demand curve shows the most each buyer would pay. Everyone actually pays the market price. The green area between the curve and the price is the extra value buyers get for free: consumer surplus. The blue rectangle is what they spend.',
 sym:[["∫","add up thin slices = area"],["D(Q)","demand curve (willingness to pay)"],["P*, Q*","market price and quantity"],["CS","consumer surplus"]],
 ex:'P = 50 − Q, price 20: Q* = 30, CS = ½ × 30 × 30 = 450.',
 s:[{k:'p',l:'Price',min:0,max:50,st:1,v:20}],
 plot:{x:[0,55],y:[0,55],xl:'Q',yl:'P',xt:[10,20,30,40,50],yt:[10,20,30,40,50]},
 draw:function(P,v){var q=50-v.p;P.rect(0,0,q,v.p,'f3');P.poly([[0,50],[0,v.p],[q,v.p]],'f2');P.fn(function(x){return 50-x},'c1 thick',0,50);P.line(0,v.p,55,v.p,'c2 dash');P.dot(q,v.p);
  return 'Q* = '+q+'. Consumer surplus = ½ × '+q+' × '+(50-v.p)+' = '+f2(0.5*q*q)+'. Spending = '+(q*v.p)+'.'}},

{unit:'Mathematics',title:'Compound interest & doubling',tex:"FV=PV(1+r)^n,\\qquad PV=\\frac{FV}{(1+r)^n}",
 plain:'Each year you earn interest on the interest you already earned, so the bars grow faster and faster (dark), unlike simple interest (red dashed line). Discounting (PV) is the same thing backwards: future money is worth less today.',
 sym:[["PV","value today"],["FV","value after n years"],["r","interest rate per year (decimal)"],["70/r%","years to double (rule of 70)"]],
 ex:'5,000 at 8% for 2 years → 5,000 × 1.08² = 5,832.',
 s:[{k:'r',l:'Rate r (%)',min:1,max:25,st:1,v:10},{k:'n',l:'Years n',min:1,max:20,st:1,v:10}],
 plot:{x:[0,21],y:[0,10],xl:'year',yl:'× start',xt:[5,10,15,20],yt:[2,4,6,8,10]},
 draw:function(P,v){var r=v.r/100;for(var k=1;k<=v.n;k++){var h=Math.min(10,Math.pow(1+r,k));P.rect(k-0.38,0,k+0.38,h,k===v.n?'f1':'f3')}P.fn(function(t){return 1+r*t},'c2 dash',0,v.n);
  return '1 kip becomes '+f2(Math.pow(1+r,v.n),3)+' after '+v.n+' years (simple interest: '+f2(1+r*v.n)+'). Doubles in about 70/'+v.r+' ≈ '+f2(70/v.r,1)+' years.'}},

{unit:'Statistics',title:'Mean, variance, standard deviation',tex:"\\bar x=\\frac{\\sum x_i}{n},\\qquad s^2=\\frac{\\sum (x_i-\\bar x)^2}{n-1},\\qquad s=\\sqrt{s^2}",
 plain:'The mean is the balance point (red line). Variance asks: how far is each point from the mean, on average? Each green line is one distance. We square the distances (so negatives don\'t cancel), add them, and divide by n − 1. The standard deviation takes the square root to get back to normal units.',
 sym:[["x̄","sample mean"],["x_i − x̄","deviation of one value"],["n − 1","degrees of freedom (sample)"],["s","standard deviation"]],
 ex:'4, 8, 6, 5, 7: mean 6, Σ(dev²) = 10, s² = 10/4 = 2.5, s = 1.58.',
 s:[{k:'sp',l:'Spread of data',min:0.2,max:3,st:0.1,v:1}],
 plot:{x:[30,70],y:[0,8],xl:'value',xt:[30,40,50,60,70]},
 draw:function(P,v){var base=[-2,-1.2,-0.5,0,0.6,1.1,2],xs=base.map(function(b){return 50+b*v.sp*4}),m=50,ss=0;P.line(m,0,m,8,'c2 thick');
  xs.forEach(function(x,i){P.line(m,i+1,x,i+1,'c3');P.dot(x,i+1);ss+=(x-m)*(x-m)});var s2=ss/6;
  return 'Mean = 50. Sum of squared deviations = '+f2(ss,1)+'. s² = '+f2(ss,1)+'/6 = '+f2(s2)+', s = '+f2(Math.sqrt(s2))+'. Wider spread → bigger variance.'}},

{unit:'Statistics',title:'Bayes’ rule (why the base rate matters)',tex:"P(A|B)=\\frac{P(B|A)\\,P(A)}{P(B|A)P(A)+P(B|A^c)P(A^c)}",
 plain:'1,000 firms, each square is one firm. Red = fraudulent and flagged (true positive), orange = honest but flagged (false alarm), grey = not flagged. Of all the flagged squares, what share is really red? When fraud is rare, false alarms outnumber the real cases.',
 sym:[["P(A)","base rate (how common)"],["P(B|A)","flags a real case (sensitivity)"],["P(B|Aᶜ)","false-alarm rate"],["P(A|B)","what we really want"]],
 ex:'1% fraud, 95% detection, 5% false alarms → P(fraud | flagged) = 0.161.',
 s:[{k:'pr',l:'Base rate %',min:1,max:30,st:1,v:1},{k:'se',l:'Detection %',min:50,max:100,st:1,v:95},{k:'fp',l:'False alarm %',min:1,max:30,st:1,v:5}],
 plot:{x:[0,50],y:[0,20],noAxes:true},
 draw:function(P,v){var N=1000,d=Math.round(N*v.pr/100),tp=Math.round(d*v.se/100),fp=Math.round((N-d)*v.fp/100),i=0;
  function sq(c){var col=i%50,row=Math.floor(i/50);P.rect(col+0.08,20-row-0.08,col+0.92,19-row+0.08,c);i++}
  for(var k=0;k<tp;k++)sq('sq-tp');for(k=0;k<d-tp;k++)sq('sq-fn');for(k=0;k<fp;k++)sq('sq-fp');while(i<N)sq('sq-n');
  return 'Flagged: '+tp+' real + '+fp+' false alarms. P(fraud | flagged) = '+tp+'/'+(tp+fp)+' = '+f2(tp/(tp+fp),3)+'.'}},

{unit:'Statistics',title:'Normal distribution & z-score',tex:"Z=\\frac{X-\\mu}{\\sigma},\\qquad P(X<x)=\\Phi(z)",
 plain:'A z-score says how many standard deviations a value is from the mean. Any normal distribution becomes the same standard bell curve. The shaded area is the probability of being below that value. The total area is 1.',
 sym:[["μ","mean"],["σ","standard deviation"],["Z","standardised value"],["Φ(z)","area to the left (from the z table)"]],
 ex:'Scores ~ N(70, 10²). P(score > 85): z = 1.5, so 1 − 0.9332 = 0.0668.',
 s:[{k:'z',l:'z',min:-3,max:3,st:0.05,v:1.5}],
 plot:{x:[-3.5,3.5],y:[0,0.45],xl:'z',xt:[-3,-2,-1,0,1,2,3]},
 draw:function(P,v){P.area(function(x){return npdf(x,0,1)},-3.5,v.z,'f1');P.fn(function(x){return npdf(x,0,1)},'c1 thick');P.line(v.z,0,v.z,npdf(v.z,0,1),'c2 thick');
  return 'P(Z < '+f2(v.z)+') = '+f2(phi(v.z),4)+'   ·   P(Z > '+f2(v.z)+') = '+f2(1-phi(v.z),4)+'. Memorise: 1.645 → 0.95, 1.96 → 0.975, 2.576 → 0.995.'}},

{unit:'Statistics',title:'Standard error & confidence interval',tex:"SE=\\frac{\\sigma}{\\sqrt n},\\qquad \\bar x\\pm 1.96\\,SE",
 plain:'A sample mean is not exact. It wobbles around the true mean. The standard error measures that wobble, and it shrinks as the sample gets bigger (by √n). The red bar is the 95% confidence interval. Increase n and watch it get narrower.',
 sym:[["σ","spread of individual values"],["n","sample size"],["SE","spread of the sample mean"],["1.96","z for 95% confidence"]],
 ex:'n = 36, x̄ = 50, σ = 12: SE = 2, CI = 50 ± 3.92 = (46.08, 53.92).',
 s:[{k:'n',l:'Sample size n',min:4,max:400,st:1,v:36},{k:'sg',l:'σ',min:4,max:20,st:1,v:12}],
 plot:{x:[35,65],y:[0,0.45],xl:'sample mean',xt:[35,40,45,50,55,60,65]},
 draw:function(P,v){var se=v.sg/Math.sqrt(v.n),lo=50-1.96*se,hi=50+1.96*se,top=npdf(50,50,se),sc=0.4/top;
  P.area(function(x){return npdf(x,50,se)*sc},Math.max(35,lo),Math.min(65,hi),'f3');P.fn(function(x){return npdf(x,50,se)*sc},'c1 thick');P.line(Math.max(35,lo),0.02,Math.min(65,hi),0.02,'c2 thick');
  return 'SE = '+v.sg+'/√'+v.n+' = '+f2(se,3)+'. 95% CI = ('+f2(lo)+', '+f2(hi)+'). Width = '+f2(hi-lo)+'. Four times the data → half the width.'}},

{unit:'Statistics',title:'Hypothesis test: reject or not?',tex:"z=\\frac{\\bar x-\\mu_0}{SE},\\quad\\text{reject }H_0\\text{ if }|z|>1.96\\;(\\alpha=0.05)",
 plain:'Assume H₀ is true. Then the test statistic should land near 0. The red tails are the rejection regions: results so unusual (only 5% chance in total) that we stop believing H₀. The p-value is the area beyond your statistic in both tails.',
 sym:[["H₀","the “no effect” claim"],["μ₀","value under H₀"],["α","significance level (Type I risk)"],["p-value","probability of data this extreme if H₀ true"]],
 ex:'n = 16, x̄ = 105, s = 8, H₀: μ = 100: t = 2.5 > 2.131 → reject.',
 s:[{k:'z',l:'Test statistic',min:-4,max:4,st:0.05,v:1}],
 plot:{x:[-4,4],y:[0,0.45],xl:'statistic',xt:[-3,-1.96,0,1.96,3]},
 draw:function(P,v){var f=function(x){return npdf(x,0,1)};P.area(f,-4,-1.96,'f1');P.area(f,1.96,4,'f1');P.fn(f,'c1 thick');P.line(v.z,0,v.z,0.42,'c3 thick');P.text(v.z,0.43,'you','lbl','middle');
  var p=2*(1-phi(Math.abs(v.z)));return 'p-value = '+f2(p,4)+'. '+(Math.abs(v.z)>1.96?'|z| > 1.96 → REJECT H₀ (statistically significant).':'|z| ≤ 1.96 → FAIL TO REJECT H₀ (not significant).')}},

{unit:'Econometrics',title:'OLS: the line with the smallest squared errors',tex:"\\hat\\beta_1=\\frac{\\sum(x_i-\\bar x)(y_i-\\bar y)}{\\sum(x_i-\\bar x)^2},\\qquad \\hat\\beta_0=\\bar y-\\hat\\beta_1\\bar x",
 plain:'Try to draw the best line yourself with the sliders. Each grey stick is a residual (error). OLS picks the line that makes the sum of the squared sticks as small as possible. Try to beat it: you can only tie it.',
 sym:[["β̂₁","slope: change in y per 1 unit of x"],["β̂₀","intercept: y when x = 0"],["residual","actual y − fitted ŷ"],["SSR","Σ residual²"]],
 ex:'X: 1–5, Y: 2,4,5,4,5 → β̂₁ = 0.6, β̂₀ = 2.2, SSR = 2.4.',
 s:[{k:'b0',l:'your intercept',min:0,max:5,st:0.1,v:1},{k:'b1',l:'your slope',min:-0.5,max:1.5,st:0.05,v:1}],
 plot:{x:[0,6],y:[0,7],xl:'x',yl:'y',xt:[1,2,3,4,5],yt:[2,4,6]},
 draw:function(P,v){var X=[1,2,3,4,5],Y=[2,4,5,4,5],ss=0;P.fn(function(x){return 2.2+0.6*x},'c3 dash');P.fn(function(x){return v.b0+v.b1*x},'c2 thick');
  X.forEach(function(x,i){var yh=v.b0+v.b1*x;P.line(x,Y[i],x,yh,'c4');ss+=Math.pow(Y[i]-yh,2);P.dot(x,Y[i])});
  return 'Your SSR = '+f2(ss,3)+'. OLS line (green dashed) ŷ = 2.2 + 0.6x has SSR = 2.4, the minimum possible.'+(ss<2.401?' You found it!':'')}},

{unit:'Econometrics',title:'R²: how much the model explains',tex:"R^2=1-\\frac{SSR}{SST}=\\frac{SSE}{SST}",
 plain:'Total variation in y (SST) splits into a part the line explains (SSE, green) and a part it doesn\'t (residuals, SSR, red). R² is the green share. More noise in the data means a smaller R². A high R² does not prove causation, and a low R² can still give a significant slope.',
 sym:[["SST","Σ(y − ȳ)², total variation"],["SSE","Σ(ŷ − ȳ)², explained"],["SSR","Σ(y − ŷ)², unexplained"],["R²","between 0 and 1"]],
 ex:'SSR = 2.4, SST = 6 → R² = 0.6: 60% of the variation is explained.',
 s:[{k:'no',l:'Noise in data',min:0,max:3,st:0.1,v:1}],
 plot:{x:[0,12],y:[-1,12],xl:'x',yl:'y',xt:[2,4,6,8,10],yt:[0,5,10]},
 draw:function(P,v){var e=[0.9,-1.2,0.4,1.5,-0.7,-1.4,1.1,0.2,-0.9,1.3,-0.5,-0.8],X=[],Y=[];for(var i=0;i<12;i++){X.push(i*0.8+1);Y.push(1+0.8*(i*0.8+1)+v.no*e[i])}
  var mx=X.reduce(function(a,b){return a+b})/12,my=Y.reduce(function(a,b){return a+b})/12,sxy=0,sxx=0;X.forEach(function(x,i){sxy+=(x-mx)*(Y[i]-my);sxx+=(x-mx)*(x-mx)});var b=sxy/sxx,a=my-b*mx,sst=0,ssr=0;
  X.forEach(function(x,i){sst+=Math.pow(Y[i]-my,2);ssr+=Math.pow(Y[i]-a-b*x,2);P.dot(x,Y[i])});P.fn(function(x){return a+b*x},'c1 thick',0,11);var r2=1-ssr/sst;
  P.rect(11,0,11.6,10*r2,'f2');P.rect(11,10*r2,11.6,10,'f1');P.text(11.3,10.5,'R²','lbl','middle');
  return 'SST = '+f2(sst,1)+', SSR = '+f2(ssr,1)+' → R² = '+f2(r2,3)+'. Bar on the right: green = explained share.'}},

{unit:'Econometrics',title:'Reading coefficients in log models',tex:"\\ln Y=\\beta_0+\\beta_1\\ln X\\;\\Rightarrow\\;\\beta_1=\\frac{\\%\\Delta Y}{\\%\\Delta X}",
 plain:'Where the logs are decides how you read β. Set β and the size of the change in X, and read how each model form translates it into words. This is the most-tested econometrics skill.',
 sym:[["level–level","Δy = β·Δx (units)"],["log–log","%Δy = β·%Δx (elasticity)"],["log–level","%Δy ≈ 100β·Δx"],["level–log","Δy ≈ (β/100)·%Δx"]],
 ex:'ln(wage) = 1.5 + 0.08·educ → each extra year of schooling ≈ +8% wage.',
 s:[{k:'b',l:'β₁',min:-2,max:2,st:0.05,v:0.8},{k:'dx',l:'change in X (units or %)',min:1,max:20,st:1,v:10}],
 plot:null,
 draw:function(P,v){var b=v.b,d=v.dx;return '<table class="mini-t"><tr><th>Model</th><th>If X rises by '+d+'…</th></tr>'+
  '<tr><td>y = β₀ + β₁x</td><td>y changes by <b>'+f2(b*d)+' units</b></td></tr>'+
  '<tr><td>ln y = β₀ + β₁ ln x</td><td>X up '+d+'% → y changes by <b>'+f2(b*d)+'%</b> (elasticity '+f2(b)+')</td></tr>'+
  '<tr><td>ln y = β₀ + β₁x</td><td>X up '+d+' units → y changes by ≈ <b>'+f2(100*b*d)+'%</b> (exact: '+f2(100*(Math.exp(b*d)-1),1)+'%)</td></tr>'+
  '<tr><td>y = β₀ + β₁ ln x</td><td>X up '+d+'% → y changes by ≈ <b>'+f2(b*d/100,4)+' units</b></td></tr></table>'}},

{unit:'Economics',title:'Price elasticity & total revenue',tex:"E_d=\\frac{\\%\\Delta Q}{\\%\\Delta P}=\\frac{dQ}{dP}\\cdot\\frac{P}{Q}",
 plain:'On a straight demand line, elasticity changes along the line: elastic at the top (high price), inelastic at the bottom. The blue rectangle is total revenue (P × Q). It is biggest exactly where |E| = 1, in the middle.',
 sym:[["|E|>1","elastic: cut price → more revenue"],["|E|<1","inelastic: raise price → more revenue"],["|E|=1","revenue is maximised"],["dQ/dP","slope of demand"]],
 ex:'Q = 100 − 2P at P = 20: E = −2 × 20/60 = −0.67 (inelastic).',
 s:[{k:'p',l:'Price P',min:1,max:49,st:1,v:20}],
 plot:{x:[0,110],y:[0,55],xl:'Q',yl:'P',xt:[20,40,60,80,100],yt:[10,25,40,50]},
 draw:function(P,v){var q=100-2*v.p,e=-2*v.p/q;P.rect(0,0,q,v.p,'f3');P.fn(function(Q){return (100-Q)/2},'c1 thick',0,100);P.dot(50,25,'dot2');P.text(52,27,'|E| = 1');P.dot(q,v.p);
  return 'Q = '+q+', E = −2 × '+v.p+'/'+q+' = '+f2(e)+' → '+(Math.abs(e)>1.001?'ELASTIC':Math.abs(e)<0.999?'INELASTIC':'UNIT ELASTIC')+'. Revenue = '+(v.p*q)+' (max 1,250 at P = 25).'}},

{unit:'Economics',title:'Equilibrium, tax incidence & deadweight loss',tex:"Q_d=Q_s,\\qquad DWL=\\tfrac12\\times t\\times\\Delta Q",
 plain:'Without a tax the market settles where demand meets supply. A tax pushes a wedge between what buyers pay and what sellers keep. Blue = tax revenue for the government. Red triangle = deadweight loss: trades that would have helped both sides but no longer happen.',
 sym:[["t","tax per unit"],["P_b, P_s","price buyers pay / sellers keep"],["ΔQ","trades lost"],["DWL","value destroyed by the tax"]],
 ex:'Qd = 100 − 2P, Qs = 20 + 2P, t = 4: Pb = 22, Ps = 18, Q = 56, DWL = 8.',
 s:[{k:'t',l:'Tax per unit t',min:0,max:30,st:1,v:4}],
 plot:{x:[0,100],y:[0,52],xl:'Q',yl:'P',xt:[20,40,60,80,100],yt:[10,20,30,40,50]},
 draw:function(P,v){var t=v.t,Q=60-t,pb=20+t/2,ps=20-t/2;if(t>0){P.rect(0,ps,Q,pb,'f3');P.poly([[Q,pb],[Q,ps],[60,20]],'f1')}
  P.fn(function(q){return 50-q/2},'c1 thick',0,100);P.fn(function(q){return q/2-10},'c1 thick',20,100);if(t>0)P.fn(function(q){return q/2-10+t},'c2 dash',Math.max(0,20-2*t),100);P.dot(60,20,'dot2');P.dot(Q,pb);
  return 'Buyers pay '+f2(pb)+', sellers keep '+f2(ps)+', Q = '+Q+'. Revenue = '+(t*Q)+'. DWL = ½ × '+t+' × '+t+' = '+f2(t*t/2)+'. DWL grows with the SQUARE of the tax.'}},

{unit:'Economics',title:'Monopoly: MR = MC',tex:"MR=MC,\\quad P>MC,\\quad L=\\frac{P-MC}{P}",
 plain:'A monopolist must cut the price on every unit to sell one more, so marginal revenue (red) falls twice as fast as demand. It produces where MR = MC, then charges the highest price demand allows. A competitive market would produce where P = MC. The gap is the deadweight loss.',
 sym:[["MR","extra revenue from one more unit"],["MC","extra cost of one more unit"],["L","Lerner index: market power"],["DWL","lost trades vs competition"]],
 ex:'P = 100 − 2Q, MC = 20: Q = 20, P = 60, competitive Q = 40, DWL = 400.',
 s:[{k:'mc',l:'Marginal cost',min:0,max:80,st:2,v:20}],
 plot:{x:[0,52],y:[0,105],xl:'Q',yl:'P',xt:[10,20,30,40,50],yt:[20,40,60,80,100]},
 draw:function(P,v){var c=v.mc,qm=(100-c)/4,pm=100-2*qm,qc=(100-c)/2;P.poly([[qm,pm],[qm,c],[qc,c]],'f1');P.fn(function(q){return 100-2*q},'c1 thick',0,50);P.fn(function(q){return 100-4*q},'c2 thick',0,25);P.line(0,c,52,c,'c3 thick');P.dot(qm,pm);P.dot(qc,c,'dot2');P.text(1,100-4*1-4,'MR');P.text(46,c+3,'MC');
  return 'Monopoly: Q = '+f2(qm)+', P = '+f2(pm)+'. Competition: Q = '+f2(qc)+', P = '+c+'. DWL = '+f2(0.5*(pm-c)*(qc-qm))+'. Lerner = '+f2((pm-c)/pm)+'.'}},

{unit:'Economics',title:'GDP by expenditure',tex:"Y=C+I+G+(X-M)",
 plain:'GDP counts everything spent on final goods made inside the country: households, firms, government, and foreigners (exports). Imports are subtracted because they were made abroad. The bar shows each part.',
 sym:[["C","household consumption"],["I","investment (machines, buildings)"],["G","government purchases"],["X − M","net exports"]],
 ex:'C 500 + I 200 + G 300 + (150 − 100) = 1,050.',
 s:[{k:'C',l:'C',min:0,max:800,st:10,v:500},{k:'I',l:'I',min:0,max:400,st:10,v:200},{k:'G',l:'G',min:0,max:400,st:10,v:300},{k:'X',l:'X',min:0,max:400,st:10,v:150},{k:'M',l:'M',min:0,max:400,st:10,v:100}],
 plot:{x:[0,10],y:[-400,2000],yl:'',yt:[0,500,1000,1500,2000]},
 draw:function(P,v){var y=0,parts=[['C',v.C,'f3'],['I',v.I,'f2'],['G',v.G,'f4'],['X',v.X,'f5']];parts.forEach(function(p){P.rect(2,y,4,y+p[1],p[2]);if(p[1]>60)P.text(3,y+p[1]/2-20,p[0],'lbl','middle');y+=p[1]});
  P.rect(2,0,4,-v.M,'f1');if(v.M>60)P.text(3,-v.M/2-20,'−M','lbl','middle');var gdp=v.C+v.I+v.G+v.X-v.M;P.rect(6,0,8,gdp,'f6');P.text(7,gdp+40,'GDP','lbl','middle');
  return 'GDP = '+v.C+' + '+v.I+' + '+v.G+' + ('+v.X+' − '+v.M+') = '+gdp+'. Net exports = '+(v.X-v.M)+(v.X<v.M?' (trade deficit).':'.')}},

{unit:'Economics',title:'The spending multiplier',tex:"\\Delta Y=\\frac{1}{1-MPC}\\,\\Delta G,\\qquad \\Delta Y=\\frac{-MPC}{1-MPC}\\,\\Delta T",
 plain:'The government spends 100. That is income for someone, who spends a share (MPC) of it. That is income for someone else, and so on. Each bar is one round. Add all the rounds and you get the multiplier. A higher MPC means longer chains and a bigger effect.',
 sym:[["MPC","share of extra income spent"],["1/(1 − MPC)","spending multiplier"],["−MPC/(1 − MPC)","tax multiplier (smaller)"],["MPS","1 − MPC (saved)"]],
 ex:'MPC = 0.8: multiplier 5. +100 G → +500 GDP. Tax cut 100 → +400.',
 s:[{k:'m',l:'MPC',min:0.1,max:0.95,st:0.05,v:0.8}],
 plot:{x:[0,16],y:[0,105],xl:'spending round',yl:'',xt:[1,5,10,15],yt:[25,50,75,100]},
 draw:function(P,v){for(var k=0;k<15;k++){P.rect(k+0.6,0,k+1.4,100*Math.pow(v.m,k),k===0?'f1':'f3')}var k1=1/(1-v.m);
  return 'Multiplier = 1/(1 − '+f2(v.m)+') = '+f2(k1)+'. +100 spending → +'+f2(100*k1,1)+' GDP. Tax cut of 100 → +'+f2(100*v.m*k1,1)+'.'}},

{unit:'Economics',title:'Money, inflation & the real interest rate',tex:"MV=PY\\;\\Rightarrow\\;\\pi\\approx\\%\\Delta M-\\%\\Delta Y,\\qquad r\\approx i-\\pi",
 plain:'If money grows faster than the amount of goods, more money chases the same goods and prices rise. If inflation is higher than the interest rate the bank pays you, your savings lose real value: the real rate is negative. That is what pushed many Lao savers into dollars and baht.',
 sym:[["M","money supply"],["V","velocity (assumed constant)"],["π","inflation"],["i, r","nominal and real interest rate"]],
 ex:'Money +10%, output +4% → inflation ≈ 6%. Deposit 8% with 20% inflation → real rate −12%.',
 s:[{k:'gm',l:'Money growth %',min:0,max:40,st:1,v:10},{k:'gy',l:'Real output growth %',min:0,max:10,st:0.5,v:4},{k:'i',l:'Nominal deposit rate %',min:0,max:25,st:0.5,v:8}],
 plot:{x:[0,10],y:[-40,40],yl:'%',yt:[-40,-20,0,20,40]},
 draw:function(P,v){var pi=v.gm-v.gy,r=v.i-pi;[[1,v.gm,'f3','money'],[3.5,pi,'f1','inflation'],[6,v.i,'f2','nominal i'],[8.5,r,r<0?'f1':'f2','real r']].forEach(function(b){P.rect(b[0]-0.8,0,b[0]+0.8,b[1],b[2]);P.text(b[0],b[1]>=0?b[1]+3:b[1]-6,b[3],'lbl','middle')});
  return 'Inflation ≈ '+v.gm+' − '+v.gy+' = '+f2(pi,1)+'%. Real rate ≈ '+v.i+' − '+f2(pi,1)+' = '+f2(r,1)+'%'+(r<0?': savers LOSE purchasing power.':'.')}}
];

/* ---------- build cards ---------- */
var box=document.getElementById('cards'),nav=document.getElementById('fnav'),lastUnit='';
C.forEach(function(c,i){
  if(c.unit!==lastUnit){var h=document.createElement('h2');h.id='u-'+c.unit.toLowerCase();h.innerHTML='<span class="en">'+c.unit+'</span><span class="lo">'+UNITLO[c.unit]+'</span>';box.appendChild(h);
    var a=document.createElement('a');a.href='#u-'+c.unit.toLowerCase();a.innerHTML='<span class="en">'+c.unit+'</span><span class="lo">'+UNITLO[c.unit]+'</span>';nav.appendChild(a);lastUnit=c.unit}
  var d=document.createElement('section');d.className='fcard';d.id='f'+i;
  var lo=LO[i];
  d.innerHTML='<div class="ftext"><span class="tag"><span class="en">'+c.unit+'</span><span class="lo">'+UNITLO[c.unit]+'</span></span><h3><span class="en">'+c.title+'</span><span class="lo">'+lo[0]+'</span></h3><div class="tex" data-tex="'+c.tex.replace(/"/g,'&quot;')+'"></div>'+
   '<p class="en">'+c.plain+'</p><p class="lo">'+lo[1]+'</p><table class="symt">'+c.sym.map(function(s,j){return '<tr><td class="sy">'+s[0]+'</td><td><span class="en">'+s[1]+'</span><span class="lo">'+lo[2][j]+'</span></td></tr>'}).join('')+'</table><p class="fex"><b><span class="en">Example:</span><span class="lo">ຕົວຢ່າງ:</span></b> '+c.ex+'</p></div>'+
   '<div class="fvis">'+(c.plot?'<svg class="plot"></svg>':'')+'<div class="sliders"></div><div class="readout"></div></div>';
  box.appendChild(d);
  var vals={},sl=d.querySelector('.sliders'),svg=d.querySelector('svg'),P=c.plot?Plot(svg,c.plot):null,out=d.querySelector('.readout');
  c.s.forEach(function(s){vals[s.k]=s.v;var w=document.createElement('label');w.innerHTML='<span>'+s.l+' = <b>'+s.v+'</b></span><input type="range" min="'+s.min+'" max="'+s.max+'" step="'+s.st+'" value="'+s.v+'">';
    var inp=w.querySelector('input'),b=w.querySelector('b');inp.oninput=function(){vals[s.k]=+inp.value;b.textContent=inp.value;redraw()};sl.appendChild(w)});
  function redraw(){if(P)P.clear();out.innerHTML=c.draw(P,vals)}
  redraw();
});
function renderTex(){if(!window.katex)return setTimeout(renderTex,100);[].forEach.call(document.querySelectorAll('.tex'),function(e){katex.render(e.dataset.tex,e,{displayMode:true,throwOnError:false})})}
renderTex();
})();
