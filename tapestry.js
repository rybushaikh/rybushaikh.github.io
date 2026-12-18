/* The yearly line chart ("Did the news get scarier?"), in three scroll steps like How I work: 1 NYT, 2 Guardian (NYT fades to a ghost), 3 in context (ABC and HuffPost join in grey).
   The chart canvas draws axes, lines and crisp points; the background dust only adds a soft glow cluster on the active series' points (never a second copy of the line).
   window.__tapGeom() reports where every line sample and point is, so the background dust can land on them. */
(function(){
'use strict';
var d=document,root=d.documentElement,track=d.getElementById('peek-track'),stage=d.getElementById('peek-stage'),cv=d.getElementById('tap'),rail=d.getElementById('peek-rail');
if(!track||!stage||!cv||!cv.getContext)return;
var reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
root.classList.add('tap-on');if(reduce)root.classList.add('tap-static');
var ttl=d.getElementById('tap-title'),fact=d.getElementById('tap-fact');
var g=cv.getContext('2d'),tip=d.getElementById('tap-tip'),copy=d.getElementById('peek-copy'),sub=d.getElementById('tap-sub'),live=d.getElementById('tap-live');
var YR={"guardian":{"2003":3.95,"2004":4.58,"2005":3.66,"2006":3.22,"2007":3.79,"2008":3.96,"2009":4.08,"2010":3.96,"2011":4.57,"2012":4.68,"2013":5.03,"2014":4.96,"2015":6.11,"2016":5.23,"2017":5.85,"2018":5.77,"2019":6.14,"2020":11.4,"2021":8.81,"2022":8.7,"2023":8.62,"2024":9.26,"2025":8.16,"2026":9.33},"nyt":{"2003":8.36,"2004":7.54,"2005":8.52,"2006":9.15,"2007":8.16,"2008":6.95,"2009":7.29,"2010":7.52,"2011":9.69,"2012":8.84,"2013":9.41,"2014":10.15,"2015":9.68,"2016":8.14,"2017":7.97,"2018":8.0,"2019":8.76,"2020":9.23,"2021":10.18,"2022":10.74,"2023":11.13,"2024":10.59,"2025":10.45,"2026":11.01},"abc":{"2003":12.39,"2004":12.29,"2005":11.83,"2006":12.45,"2007":12.82,"2008":13.2,"2009":13.98,"2010":12.19,"2011":12.61,"2012":10.54,"2013":10.77,"2014":10.72,"2015":11.46,"2016":11.88,"2017":11.68,"2018":12.73,"2019":14.01,"2020":16.02,"2021":18.03},"huffpost":{"2012":1.58,"2013":1.43,"2014":3.83,"2015":5.84,"2016":6.84,"2017":6.24,"2018":7.5,"2019":16.42,"2020":11.11,"2021":13.02,"2022":16.02}};/* yearly share of headlines rated scary (%), weighted by headlines scored; source: outlet_monthly.csv. 2026 is Jan-Oct (NYT) / Jan-Sep (Guardian); HuffPost 2022 is Jan-Sep. */
var YEARS=[];for(var yy=2003;yy<=2026;yy++)YEARS.push(yy);
var W=0,H=0,dpr=1,wide=true,kyr=-1,mx=-999,my=-999,visible=false,raf=0,T0=-1,fc=0,dirty=true,LINE={},GEO=null,PL=0,TT=0,TH=1,tp=0,hp=0,lastTs=0,step=-1,hyp=null;
function css(n){return getComputedStyle(root).getPropertyValue(n).trim()}
var TXT='#efe2c4',MUT='#a9b6b8',ACC='#e8662a',TEAL='#4fa3a5';
var CTX='#a9b6b8',LAB={};
function readTheme(){TXT=css('--text')||TXT;MUT=css('--muted')||MUT;ACC=css('--accent-text')||ACC;TEAL=css('--teal')||TEAL;CTX=MUT;LAB={nyt:ACC,guardian:TEAL,abc:MUT,huffpost:MUT};
  if(root.getAttribute('data-theme')==='light'){ACC='#B86A12';TEAL='#0F6E77';CTX='#7A8C94';LAB={nyt:'#4A3003',guardian:'#0F5C63',abc:'#3F5864',huffpost:'#3F5864'}}}
var nytPk=2003,gdLo=2003;YEARS.forEach(function(y){if(YR.nyt[y]>YR.nyt[nytPk])nytPk=y;if(YR.guardian[y]<YR.guardian[gdLo])gdLo=y});
var CFACT='<b>NYT news:</b> '+YR.nyt[2003].toFixed(1)+'% in 2003, peak '+YR.nyt[nytPk].toFixed(1)+'% in '+nytPk+', '+YR.nyt[2026].toFixed(1)+'% in 2026 so far. <b>Guardian:</b> '+YR.guardian[gdLo].toFixed(1)+'% in '+gdLo+' to '+YR.guardian[2026].toFixed(1)+'%. 2026 is partial (to Oct).';
/* per step: chart title, fact line under the chart, side note */
var STEPS=[
 {t:'NYT news: share of headlines rated scary, by year, 2003-2026',f:'<b>NYT news:</b> '+YR.nyt[2003].toFixed(1)+'% in 2003, peak '+YR.nyt[nytPk].toFixed(1)+'% in '+nytPk+', '+YR.nyt[2026].toFixed(1)+'% in 2026 so far. 2026 is partial (to Oct).',s:'The New York Times first: the share of its news headlines my model rated scary, each year. Scroll to add the Guardian.'},
 {t:'The Guardian joins, NYT fades to a ghost',f:'<b>Guardian:</b> '+YR.guardian[gdLo].toFixed(1)+'% in '+gdLo+' to '+YR.guardian[2026].toFixed(1)+'%. 2026 is partial (to Oct).',s:'Now the Guardian. Scroll for ABC and HuffPost.'},
 {t:'Share of news headlines rated scary, by year: NYT vs Guardian vs others, 2003-2026',f:CFACT,s:'ABC (to 2021) and HuffPost (to 2022) join in grey for context. Hover a year.'}];
/* line order = draw order; each has its own scroll window (nyt draws in on entry) */
var SER=[{k:'abc',lab:'ABC',w:1.6,al:.75,part:null,a:1.1,b:1.9},{k:'huffpost',lab:'HuffPost',w:1.6,al:.75,part:2022,a:1.15,b:1.95},{k:'guardian',lab:'Guardian',w:3.2,al:1,part:2026,glow:1,a:.18,b:.85},{k:'nyt',lab:'NYT news',w:3.6,al:1,part:2026,glow:1}];
var END=2.2;
function clamp(v,a,b){return v<a?a:v>b?b:v}
function eio(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}
function eob(t){var c=1.9,u=t-1;return 1+(c+1)*u*u*u+c*u*u}
/* where the pinned stage sits in the viewport (its top edge) at this scroll position */
function stageTop(){var t=TT-scrollY;return t>0?t:Math.min(0,TT+TH-H-scrollY)}
function target(){return reduce?2:clamp((scrollY-TT)/Math.max(1,TH-H),0,1)*2}

function layout(){
  var r=stage.getBoundingClientRect(),tr=track.getBoundingClientRect();TT=tr.top+scrollY;TH=track.offsetHeight;PL=r.left;
  W=Math.round(stage.clientWidth);H=Math.round(stage.clientHeight);
  dpr=Math.min(window.devicePixelRatio||1,1.5);cv.width=W*dpr;cv.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);
  wide=W>860;
  var X0,X1,tTop,tBot;
  var cr0=copy.getBoundingClientRect(),st=stageTop();
  if(wide){X0=cr0.right-r.left+24;X1=W-140;tTop=120;tBot=H-110}
  else{X0=16;X1=W-66;tTop=cr0.bottom-st+46;tBot=H-96}
  var availH=tBot-tTop-18;
  var lx0=X0+(wide?10:0),lx1=X1+(wide?24:0),ly0=tTop+availH*.08,ly1=tTop+availH*.8,cw=lx1-lx0,ch=ly1-ly0;
  LINE={lx0:lx0,lx1:lx1,ly0:ly0,ly1:ly1};
  var lines=[],marks=[];
  SER.forEach(function(sr){
    var pts=[];YEARS.forEach(function(y){if(YR[sr.k][y]!=null)pts.push([lx0+(y-2003)/23*cw,ly1-YR[sr.k][y]/20*ch,y])});
    var n=pts.length,ms=(sr.part&&pts[n-1][2]===sr.part)?n-2:n-1;
    lines.push({k:sr.k,pts:pts,ms:ms,prog:0,al:1,sr:sr});
    if(sr.glow)pts.forEach(function(p,i){marks.push({k:sr.k,x:p[0],y:p[1],i:i,a:0,part:p[2]===sr.part})});
  });
  GEO={lines:lines,marks:marks};
  var wd=Math.min(W-16,Math.max(wide?500:280,cw+(wide?90:30))),lf=Math.max(8,Math.min(W-8-wd,(lx0+lx1)/2-wd/2));
  [ttl,fact].forEach(function(e){e.style.width=wd.toFixed(0)+'px';e.style.left=lf.toFixed(0)+'px'});
  ttl.style.top=Math.max(8,ly0-14-(ttl.offsetHeight||36)-10).toFixed(0)+'px';
  fact.style.top=(ly1+40).toFixed(0)+'px';
  if(rail){rail.style.left=(wide?Math.max(16,lx0-20):16)+'px';rail.style.width=Math.min(560,wide?cw+40:W-32)+'px'}
  step=-1;dirty=true;draw.last=null;kick();
}
function setStep(k){
  if(k===step)return;step=k;
  ttl.textContent=STEPS[k].t;fact.innerHTML=STEPS[k].f;sub.innerHTML=reduce?STEPS[2].s:STEPS[k].s;
  var ds=rail?rail.querySelectorAll('.rail-dot'):[];
  for(var i=0;i<ds.length;i++){ds[i].classList.toggle('done',i<=k);if(i===k)ds[i].setAttribute('aria-current','step');else ds[i].removeAttribute('aria-current')}
}
function colOf(k){return k==='nyt'?ACC:k==='guardian'?TEAL:CTX}
function pt(p,u){var i=Math.min(p.length-2,Math.max(0,Math.floor(u))),f=u-i;return[p[i][0]+(p[i+1][0]-p[i][0])*f,p[i][1]+(p[i+1][1]-p[i][1])*f]}
function pathR(p,a,b){
  var n=p.length-1;a=Math.max(0,a);b=Math.min(n,b);if(b<=a+1e-4)return false;
  var s=pt(p,a),i;g.beginPath();g.moveTo(s[0],s[1]);
  for(i=Math.floor(a)+1;i<b;i++)g.lineTo(p[i][0],p[i][1]);
  s=pt(p,b);g.lineTo(s[0],s[1]);return true;
}
var PERF=/[?&]bgperf/.test(location.search);if(PERF)window.__tap={ms:[]};
function draw(ts){
  raf=0;
  var now=(ts||performance.now())/1000,dt=lastTs?Math.min(.05,now-lastTs):.016;lastTs=now;
  var el=reduce?99:(T0<0?-1:now-T0),L0=LINE;
  if(!W||!GEO||L0.lx0===undefined)return;
  tp=target();
  var mv=Math.abs(tp-hp)>.0006;
  if(reduce)hp=tp;else if(mv){hp+=(tp-hp)*(1-Math.exp(-dt*7));if(Math.abs(tp-hp)<.0006)hp=tp}
  setStep(hp<.5?0:hp<1.5?1:2);
  var settled=el>END&&!mv;
  if(!reduce&&settled&&!dirty&&kyr<0&&!(mx>-900&&my>L0.ly0-20&&my<L0.ly1+10)&&(fc^=1)){if(visible)raf=requestAnimationFrame(draw);return}
  dirty=false;
  var _t0=PERF?performance.now():0;
  g.clearRect(0,0,W,H);
  if(rail)rail.style.setProperty('--p',(hp/2).toFixed(3));
  if(el<0){GEO.lines.forEach(function(l){l.prog=0});GEO.marks.forEach(function(m){m.a=0});tip.style.opacity=0;if(T0>=0&&visible)raf=requestAnimationFrame(draw);return}
  var cx0=L0.lx0,cw=L0.lx1-L0.lx0,cy1=L0.ly1,ch=L0.ly1-L0.ly0,ga=reduce?1:clamp(el/.7,0,1),i;
  function X(y){return cx0+(y-2003)/23*cw}
  function Y(v){return cy1-v/20*ch}
  g.font='500 11px "JetBrains Mono",monospace';g.textAlign='left';g.lineJoin='round';g.lineCap='round';
  [0,5,10,15,20].forEach(function(v){g.strokeStyle=MUT;g.globalAlpha=(v?.22:.4)*ga;g.lineWidth=1;g.beginPath();g.moveTo(cx0,Y(v));g.lineTo(cx0+cw*ga,Y(v));g.stroke();g.globalAlpha=.85*ga;g.fillStyle=MUT;g.fillText(v+'%',cx0,Y(v)-4)});
  g.textAlign='center';g.globalAlpha=.85*ga;g.fillStyle=MUT;(wide?[2003,2008,2013,2018,2023,2026]:[2003,2010,2018,2026]).forEach(function(yr){g.fillText(String(yr),Math.min(cx0+cw-12,Math.max(cx0+12,X(yr))),cy1+20)});
  var LT=root.getAttribute('data-theme')==='light';
  var nytA=hp<=1?1-.7*clamp(hp,0,1):.3+.7*clamp(hp-1,0,1);
  GEO.lines.forEach(function(l){
    var sr=l.sr,p=l.pts,n=p.length-1,f,c=colOf(sr.k),gp=1,al;
    if(sr.k==='nyt'){f=reduce?1:eio(clamp((el-0)/1.9,0,1));al=nytA}
    else f=reduce?1:eio(clamp((hp-sr.a)/(sr.b-sr.a),0,1));
    if(sr.k!=='nyt')al=sr.al;
    var r=f*n;l.prog=f;l.al=al;if(f<=0)return;
    if(sr.glow){gp=(settled?.85+.15*Math.sin(now*1.3+(sr.k==='nyt'?0:2)):1)*(sr.k==='nyt'?clamp(nytA*1.4,0,1):1);
      g.strokeStyle=c;g.lineWidth=sr.w+9;g.globalAlpha=.07*gp;if(pathR(p,0,Math.min(r,l.ms)))g.stroke();
      g.lineWidth=sr.w+4;g.globalAlpha=.15*gp;if(pathR(p,0,Math.min(r,l.ms)))g.stroke()}
    g.strokeStyle=c;g.lineWidth=sr.w;g.globalAlpha=sr.al*al;g.setLineDash([]);
    if(pathR(p,0,Math.min(r,l.ms)))g.stroke();
    if(l.ms<n&&r>l.ms){g.setLineDash([5,4]);if(pathR(p,l.ms,r))g.stroke();g.setLineDash([])}
    if(sr.glow&&f>=1&&al>.6){var u=((now*.11+(sr.k==='nyt'?0:.5))%1.5)*l.ms;g.strokeStyle=LT?'rgba(255,255,255,.5)':'rgba(255,248,230,.55)';g.lineWidth=sr.w*.5;g.globalAlpha=.8;if(pathR(p,u-2.4,Math.min(u,l.ms)))g.stroke()}
    if(f<1){var h=pt(p,r);g.fillStyle=c;g.globalAlpha=.22;g.beginPath();g.arc(h[0],h[1],10,0,7);g.fill();g.globalAlpha=.95;g.beginPath();g.arc(h[0],h[1],sr.w*.9+1.2,0,7);g.fill()}
    g.globalAlpha=1;
  });
  /* crisp points pop in as the lines reach them; the dust only adds a soft glow around them */
  GEO.marks.forEach(function(m){
    var l=GEO.lines[m.k==='guardian'?2:3],a=reduce?1:clamp((l.prog*(l.pts.length-1)-m.i)/.9,0,1);m.a=a;
    if(a<=0)return;
    var s=eob(a),c=colOf(m.k),rad=(m.part?2.6:3)*s;
    if(a<1){g.strokeStyle=c;g.lineWidth=1.4;g.globalAlpha=.55*(1-a)*l.al;g.beginPath();g.arc(m.x,m.y,3+13*a,0,7);g.stroke()}
    g.globalAlpha=l.al;g.lineWidth=1.6;g.beginPath();g.arc(m.x,m.y,Math.max(.1,rad),0,7);
    if(m.part){g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
  });
  g.setLineDash([]);
  GEO.lines.forEach(function(l){
    var sr=l.sr,la=reduce?1:clamp((l.prog-.9)/.1,0,1)*(sr.k==='nyt'?clamp(nytA*1.6,0,1):1);if(la<=0)return;
    var p=l.pts[l.pts.length-1],lastY=p[2],val=YR[sr.k][lastY].toFixed(1)+'%';
    g.fillStyle=LAB[sr.k];g.globalAlpha=la;g.font=(sr.w>3?'600 ':'500 ')+(wide?12:11)+'px Inter,sans-serif';
    if(sr.k==='abc'){g.textAlign='right';g.fillText(sr.lab+' to '+lastY,p[0]+4,p[1]-9)}
    else if(sr.k==='huffpost'){g.textAlign='left';g.fillText(wide?sr.lab+' to '+lastY:sr.lab,p[0]+8,p[1]+4)}
    else{g.textAlign='left';g.fillText(wide?sr.lab+' '+val:sr.lab,p[0]+9,p[1]+4)}
  });
  g.globalAlpha=1;g.textAlign='left';
  /* hover (or keyboard): one year across the lines that are showing */
  var hy=-1;
  if(kyr>0)hy=kyr;else if(el>1&&mx>cx0-6&&mx<cx0+cw+6&&my>L0.ly0-10&&my<cy1+4)hy=Math.max(2003,Math.min(2026,Math.round(2003+(mx-cx0)/cw*23)));
  if(hy>0){
    g.strokeStyle=TXT;g.globalAlpha=.35;g.lineWidth=1;g.beginPath();g.moveTo(X(hy),L0.ly0-8);g.lineTo(X(hy),cy1);g.stroke();
    var shown=[['nyt','NYT news'],['guardian','Guardian'],['abc','ABC'],['huffpost','HuffPost']].filter(function(q){return q[0]==='nyt'||(q[0]==='guardian'&&hp>.5)||(hp>1.5&&q[0]!=='guardian')});
    var html='<b>'+hy+(hy===2026?' (to Oct)':'')+'</b>';
    shown.forEach(function(q){var v=YR[q[0]][hy];if(v==null)return;html+='<br>'+q[1]+' '+v.toFixed(1)+'%';g.globalAlpha=1;g.fillStyle=colOf(q[0]);g.strokeStyle=LT?'#fff':'#0c1a24';g.lineWidth=1.6;g.beginPath();g.arc(X(hy),Y(v),q[0]==='nyt'||q[0]==='guardian'?5:3.6,0,7);g.fill();g.stroke()});
    g.globalAlpha=1;
    var tx=kyr>0?X(hy):mx,ty=kyr>0?Y(YR.nyt[hy]):my;
    tip.innerHTML=html;tip.style.left=Math.max(8,Math.min(W-170,tx+14))+'px';tip.style.top=Math.max(8,Math.min(H-120,ty+14))+'px';tip.style.opacity=1;
    if(kyr>0&&draw.last!==hy){draw.last=hy;live.textContent=hy+': NYT news '+YR.nyt[hy].toFixed(1)+'%, Guardian '+YR.guardian[hy].toFixed(1)+'%.'}
  }else tip.style.opacity=0;
  if(PERF)window.__tap.ms.push(+(performance.now()-_t0).toFixed(2));
  if(visible&&!reduce)raf=requestAnimationFrame(draw);
}
/* read-only: where the lines and points are right now, in viewport pixels, the smoothed step progress (0-2) and how pinned the stage is (0-1) */
window.__tapGeom=function(){
  if(!GEO||!W)return null;
  var st=stageTop();
  return{ox:PL,oy:st,lines:GEO.lines,marks:GEO.marks,hp:hp,pin:clamp(1-Math.abs(st)/(H*.28),0,1),key:GEO};
};
function kick(){dirty=true;if(!raf)raf=requestAnimationFrame(draw)}
function rel(e){mx=e.clientX-PL;my=e.clientY-stageTop();if(kyr>0){kyr=-1;draw.last=null}kick()}
addEventListener('pointermove',function(e){if(visible)rel(e)},{passive:true});
addEventListener('scroll',function(){if(visible)kick()},{passive:true});
cv.addEventListener('pointerdown',rel);
cv.addEventListener('pointerleave',function(){mx=my=-999;kick()});
cv.addEventListener('focus',function(){if(kyr<0)kyr=2021;kick()});
cv.addEventListener('blur',function(){kyr=-1;kick()});
cv.addEventListener('keydown',function(e){
  var step={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,Home:-99,End:99}[e.key];if(step==null)return;
  e.preventDefault();kyr=Math.max(2003,Math.min(2026,(kyr<0?2021:kyr)+step));kick();
});
if(rail)rail.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('.rail-dot');if(!b)return;
  var k=+b.getAttribute('data-step'),y=TT+(k/2)*Math.max(1,TH-H);
  window.scrollTo({top:y,behavior:reduce?'auto':'smooth'});
});
if('IntersectionObserver' in window){
  new IntersectionObserver(function(es){
    var e=es[0],was=visible;visible=e.isIntersecting;
    if(reduce){if(visible)kick();return}
    if(e.intersectionRatio>=.3&&T0<0)T0=performance.now()/1000+.15;
    if(!e.isIntersecting&&T0>=0){T0=-1}
    if(visible&&!was)kick();
  },{threshold:[0,.3]}).observe(stage);
}else{visible=true;T0=0}
var rt=0;function relayout(){clearTimeout(rt);rt=setTimeout(layout,120)}
addEventListener('resize',relayout);
if('ResizeObserver' in window){var ro=0;new ResizeObserver(function(){clearTimeout(ro);ro=setTimeout(function(){var tr=track.getBoundingClientRect();TT=tr.top+scrollY;TH=track.offsetHeight;if(Math.round(stage.clientWidth)!==W||Math.round(stage.clientHeight)!==H)layout()},150)}).observe(d.body)}
d.addEventListener('themechange',function(){readTheme();kick()});
new MutationObserver(function(){readTheme();kick()}).observe(root,{attributes:true,attributeFilter:['data-theme']});
readTheme();layout();
if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){readTheme();layout()});
addEventListener('load',layout);
if(reduce)kick();
})();
