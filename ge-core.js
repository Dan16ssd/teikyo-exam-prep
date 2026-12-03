// Gaussian elimination engine with exact fractions. Used by the formula page stepper and the number drill.
(function(){
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var t=a%b;a=b;b=t}return a||1}
function F(n,d){d=d==null?1:d;if(d<0){n=-n;d=-d}var g=gcd(n,d);return {n:n/g,d:d/g}}
var add=function(a,b){return F(a.n*b.d+b.n*a.d,a.d*b.d)},sub=function(a,b){return F(a.n*b.d-b.n*a.d,a.d*b.d)},
    mul=function(a,b){return F(a.n*b.n,a.d*b.d)},div=function(a,b){return F(a.n*b.d,a.d*b.n)},
    zero=function(a){return a.n===0},neg=function(a){return F(-a.n,a.d)};
function tex(a){if(a.d===1)return String(a.n);return (a.n<0?'-':'')+'\\tfrac{'+Math.abs(a.n)+'}{'+a.d+'}'}
function val(a){return a.n/a.d}
var VARS=['x','y','z'];
function ri(a,b){return a+Math.floor(Math.random()*(b-a+1))}
// matrix as TeX, optional highlighted row
function mtex(M,hl){var n=M.length,cols='r'.repeat(n)+'|r',rows=M.map(function(r,i){return r.map(function(v){var t=tex(v);return i===hl?'\\color{#b4232c}{'+t+'}':t}).join('&')});
  return '\\left[\\begin{array}{'+cols+'}'+rows.join('\\\\')+'\\end{array}\\right]'}
function eqTex(row){var s='',n=row.length-1;for(var j=0;j<n;j++){var c=row[j];if(zero(c))continue;var abs=F(Math.abs(c.n),c.d),cs=(abs.n===1&&abs.d===1)?'':tex(abs);
  s+=(s===''?(c.n<0?'-':''):(c.n<0?' - ':' + '))+cs+VARS[j]}return (s||'0')+' = '+tex(row[n])}
function opTex(r,k,c){ // R_r -> R_r - k R_c
  var kk=F(Math.abs(k.n),k.d),ks=(kk.n===1&&kk.d===1)?'':tex(kk);
  return 'R_{'+(r+1)+'}\\to R_{'+(r+1)+'}'+(k.n>0?' - ':' + ')+ks+'R_{'+(c+1)+'}'}
// generate a random n×n system with integer solution and det != 0
function gen(n){n=n||3;for(var tries=0;tries<200;tries++){var sol=[],A=[];for(var i=0;i<n;i++)sol.push(ri(-4,5));
    for(i=0;i<n;i++){var r=[];for(var j=0;j<n;j++)r.push(ri(-3,4));A.push(r)}
    if(A[0][0]===0)A[0][0]=1;
    var M=A.map(function(r){var b=r.reduce(function(s,v,j){return s+v*sol[j]},0);return r.map(function(v){return F(v)}).concat([F(b)])});
    var res=solve(M);if(res.ok&&res.steps.length<=6)return {M:M,sol:sol,res:res}}
}
// forward elimination + back-substitution. Returns steps: {kind:'op'|'swap'|'back', tex, M, hl}
function solve(M0){var M=M0.map(function(r){return r.slice()}),n=M.length,steps=[];
  for(var c=0;c<n;c++){
    if(zero(M[c][c])){var p=-1;for(var r=c+1;r<n;r++)if(!zero(M[r][c])){p=r;break}
      if(p<0)return {ok:false,steps:steps,M:M};
      var t=M[c];M[c]=M[p];M[p]=t;steps.push({kind:'swap',tex:'R_{'+(c+1)+'}\\leftrightarrow R_{'+(p+1)+'}',M:M.map(function(r){return r.slice()}),hl:c,
        en:'The pivot is 0, so swap rows '+(c+1)+' and '+(p+1)+'.',lo:'ຕົວຫຼັກ (pivot) ເປັນ 0, ຈຶ່ງສັບປ່ຽນແຖວ '+(c+1)+' ແລະ '+(p+1)+'.'})}
    for(r=c+1;r<n;r++){if(zero(M[r][c]))continue;var k=div(M[r][c],M[c][c]);
      M[r]=M[r].map(function(v,j){return sub(v,mul(k,M[c][j]))});
      steps.push({kind:'op',tex:opTex(r,k,c),M:M.map(function(r){return r.slice()}),hl:r,
        en:'Make a zero below the pivot in column '+(c+1)+'. Multiplier = (number to remove) ÷ (pivot) = '+(k.d===1?k.n:k.n+'/'+k.d)+'.',
        lo:'ສ້າງເລກສູນ ລຸ່ມຕົວຫຼັກໃນຖັນ '+(c+1)+'. ຕົວຄູນ = (ເລກທີ່ຕ້ອງລຶບ) ÷ (ຕົວຫຼັກ) = '+(k.d===1?k.n:k.n+'/'+k.d)+'.',k:k})}
  }
  if(zero(M[n-1][n-1]))return {ok:false,steps:steps,M:M};
  var x=new Array(n);
  for(var i=n-1;i>=0;i--){var rhs=M[i][n],known=[];for(var j=i+1;j<n;j++){rhs=sub(rhs,mul(M[i][j],x[j]));if(!zero(M[i][j]))known.push(VARS[j]+'='+tex(x[j]))}
    x[i]=div(rhs,M[i][i]);
    steps.push({kind:'back',tex:'\\text{Row '+(i+1)+': }'+eqTex(M[i])+(known.length?'\\quad('+known.join(',\\;')+')':'')+'\\;\\Rightarrow\\;'+VARS[i]+' = '+tex(x[i]),hl:-1,
      en:'Back-substitute in row '+(i+1)+(i<n-1?' using the values already found':'')+'.',lo:'ແທນຄ່າກັບຄືນໃນແຖວ '+(i+1)+'.'})}
  return {ok:true,steps:steps,x:x,M:M}}
window.GE={F:F,tex:tex,val:val,mtex:mtex,eqTex:eqTex,gen:gen,solve:solve,VARS:VARS};
})();
