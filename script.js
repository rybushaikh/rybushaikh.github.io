(function(){
'use strict';
var d=document,root=d.documentElement,$=function(s,c){return(c||d).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))};
var reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
var fine=!!(window.matchMedia&&matchMedia('(pointer: fine)').matches);
var hasIO='IntersectionObserver' in window;
var behavior=reduce?'auto':'smooth';
var howState={step:-1};

/* ---------- theme ---------- */
var tm=$('#theme');
function isLight(){return root.getAttribute('data-theme')==='light'}
function syncTheme(){
  var l=isLight();
  if(tm)tm.setAttribute('aria-label',l?'Switch to night mode':'Switch to day mode');
  var m=$('meta[name=theme-color]');if(m)m.content=l?'#f4ecdc':'#0c1a24';
}
syncTheme();
if(tm)tm.addEventListener('click',function(){
  var n=isLight()?'dark':'light';
  root.setAttribute('data-theme',n);
  try{localStorage.setItem('theme',n)}catch(e){}
  syncTheme();
  d.dispatchEvent(new Event('themechange'));
});

/* ---------- mobile menu ---------- */
var menu=$('#menu'),links=$('#links');
function closeMenu(){if(!links)return;links.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open menu')}
if(menu&&links){
  menu.addEventListener('click',function(){
    var o=links.classList.toggle('open');
    menu.setAttribute('aria-expanded',o);menu.setAttribute('aria-label',o?'Close menu':'Open menu');
  });
  links.addEventListener('click',function(e){if(e.target.tagName==='A')closeMenu()});
  d.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu()});
  d.addEventListener('click',function(e){if(!e.target.closest('.nav'))closeMenu()});
}

/* ---------- scroll: progress bar + nav shrink ---------- */
var bar=$('#progress'),nav=$('#nav'),tick=false;
var lastNY=0;
function navVis(y){
  if(!nav)return;
  var d2=y-lastNY;
  if(y<=24||d2<-4||nav.contains(d.activeElement)||(links&&links.classList.contains('open')))nav.classList.remove('nav-hide');
  else if(d2>6&&y>140)nav.classList.add('nav-hide');
  if(Math.abs(d2)>4)lastNY=y;
}
d.addEventListener('focusin',function(e){if(nav&&nav.contains(e.target))nav.classList.remove('nav-hide')});
function onScroll(){
  var h=root.scrollHeight-innerHeight,y=window.scrollY;navVis(y);
  if(bar)bar.style.transform='scaleX('+(h>0?Math.min(y/h,1):0)+')';
  if(nav)nav.classList.toggle('scrolled',y>12);
  tick=false;
}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});
onScroll();

/* ---------- active section ---------- */
var navLinks=$$('.links a'),map={};
navLinks.forEach(function(a){var h=a.getAttribute('href');if(h.indexOf('#')>-1)map[h.split('#')[1]]=a});
if(hasIO){
  var so=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(e.isIntersecting){var a=map[e.target.id];if(a){navLinks.forEach(function(x){x.classList.remove('active')});a.classList.add('active')}}
    });
  },{rootMargin:'-45% 0px -50% 0px'});
  $$('main section[id]').forEach(function(s){so.observe(s)});
}

/* ---------- scenes: line-mask headings, staggered cards ---------- */
var scenes=$$('.scene');
function wrapLine(h){
  if($('.ln',h))return;
  var ln=d.createElement('span'),inner=d.createElement('span');ln.className='ln';
  while(h.firstChild)inner.appendChild(h.firstChild);
  ln.appendChild(inner);h.appendChild(ln);
}
function decorate(){
  root.classList.add('anim');
  scenes.forEach(function(s){
    $$('h1,h2',s).forEach(wrapLine);
    $$('.eyebrow',s).forEach(function(e){e.classList.add('eb')});
    var items=$$('.card,.impact-n>div,.stats>div,.steps>li,.callout,.tbl,.portrait,.facts,.lens-tabs,.cta,.lead,.role,.q-filters,.q-code,.g-meta,.g-stage,.strip,.exp-bar,.about-cta,figure.chart',s);
    items=items.filter(function(el){return!el.closest('[data-noanim]')&&!items.some(function(o){return o!==el&&o.contains(el)})});
    items.forEach(function(el,i){el.classList.add('st');el.style.setProperty('--d',(160+Math.min(i,9)*70)+'ms')});
  });
}
if(hasIO&&scenes.length){
  if(!reduce)decorate();
  var sio=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in-view');sio.unobserve(e.target)}});
  },{rootMargin:'-12% 0px -12% 0px',threshold:0});
  scenes.forEach(function(s){sio.observe(s)});
}else{scenes.forEach(function(s){s.classList.add('in-view')})}

/* ---------- gentle cursor tilt, only on the Off the clock cards ---------- */
if(fine){
  var lastCard=null;
  d.addEventListener('pointermove',function(e){
    var c=e.target.closest?e.target.closest('.oc'):null;
    if(lastCard&&lastCard!==c){lastCard.style.setProperty('--rx','0deg');lastCard.style.setProperty('--ry','0deg')}
    lastCard=c;
    if(!c)return;
    var r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    if(!reduce){
      c.style.setProperty('--rx',(((y/r.height)-.5)*-8).toFixed(2)+'deg');
      c.style.setProperty('--ry',(((x/r.width)-.5)*8).toFixed(2)+'deg');
    }
  },{passive:true});
  d.addEventListener('pointerleave',function(){if(lastCard){lastCard.style.setProperty('--rx','0deg');lastCard.style.setProperty('--ry','0deg');lastCard=null}});
}

/* ---------- rotating role ---------- */
var roles=['Data Analyst','Data Scientist','Data Engineer','BI Analyst','Analytics Engineer','Product Analyst'],rEl=$('#role');
if(rEl&&!reduce){
  var ri=0,ci=roles[0].length,del=true;
  (function loop(){
    var w=roles[ri],wait=40;
    if(del){ci--;rEl.textContent=w.slice(0,ci);if(ci===0){del=false;ri=(ri+1)%roles.length;wait=120}}
    else{w=roles[ri];ci++;rEl.textContent=w.slice(0,ci);if(ci===w.length){del=true;wait=1700}}
    setTimeout(loop,wait);
  })();
}

/* ---------- show more / full story ---------- */
$$('.more').forEach(function(m,i){
  var b=d.createElement('button');b.type='button';b.className='toggle';
  m.id='more-'+i;b.setAttribute('aria-controls',m.id);
  function label(o){b.textContent=o?'Show less ▴':(m.dataset.label||'Show more')+' ▾';b.setAttribute('aria-expanded',o)}
  label(false);m.classList.add('collapsed');m.style.height='0px';
  b.addEventListener('click',function(){
    var open=b.getAttribute('aria-expanded')==='true';
    if(open){m.style.height=m.scrollHeight+'px';m.offsetHeight;m.classList.add('collapsed');m.style.height='0px'}
    else{m.classList.remove('collapsed');m.style.height=m.scrollHeight+'px';
      setTimeout(function(){if(b.getAttribute('aria-expanded')==='true')m.style.height=''},320)}
    label(!open);
  });
  m.parentNode.insertBefore(b,m.nextSibling);
});

/* ---------- copy email ---------- */
var cb=$('#copy'),cl=$('#copy-label'),live=$('#copy-live'),timer;
if(cb)cb.addEventListener('click',function(){
  var em=cb.dataset.email;
  function done(ok){
    cl.textContent=ok?'Copied!':'Copy failed - '+em;live.textContent=ok?'Email copied':'';
    clearTimeout(timer);timer=setTimeout(function(){cl.textContent=em;live.textContent=''},1800);
  }
  function fallback(){
    var ta=d.createElement('textarea');ta.value=em;ta.style.position='fixed';ta.style.opacity='0';d.body.appendChild(ta);ta.select();
    var ok=false;try{ok=d.execCommand('copy')}catch(e){}d.body.removeChild(ta);done(ok);
  }
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(em).then(function(){done(true)},fallback)}
  else fallback();
});

/* ---------- career highlight tracks ---------- */
(function(){
  var tabs=$$('.lens-tabs .tab'),panels=$$('.track');
  if(!tabs.length||tabs.length!==panels.length)return;
  function setv(el,v){
    var dec=+el.dataset.dec||0,s=dec?v.toFixed(dec):String(Math.round(v));
    if(el.hasAttribute('data-comma'))s=Number(s).toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec});
    el.textContent=s+(el.dataset.suf||'');
  }
  function count(el){
    var to=+el.dataset.to,t0=performance.now(),dur=1100;
    (function step(t){
      var p=Math.min((t-t0)/dur,1);setv(el,to*(1-Math.pow(1-p,3)));
      if(p<1)requestAnimationFrame(step);
    })(t0);
  }
  function run(p){$$('.count',p).forEach(count);inkGo(p)}
  panels.forEach(function(p,i){p.hidden=i!==0});
  var first=true;
  /* closed hand-drawn ellipse around each figure, sized from the number's measured width; it overshoots its start so it reads as one marker stroke */
  function inkD(W,H,rx,ry){
    var pts=[],steps=56,a0=-2.5+Math.random()*.7,turns=1.1,i,sd=Math.random()*9,cx=W/2,cy=H/2;
    for(i=0;i<=steps;i++){
      var t=i/steps,a=a0+t*Math.PI*2*turns,r=1+.022*Math.sin(a*2+sd)+.014*Math.sin(a*3+sd*2)+t*.04;
      pts.push([cx+r*rx*Math.cos(a),cy+r*ry*Math.sin(a)]);
    }
    var dd='M'+pts[0][0].toFixed(1)+' '+pts[0][1].toFixed(1);
    for(i=1;i<pts.length-1;i++){var m=[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2];dd+='Q'+pts[i][0].toFixed(1)+' '+pts[i][1].toFixed(1)+' '+m[0].toFixed(1)+' '+m[1].toFixed(1)}
    return dd;
  }
  function inkClear(p){$$('.impact-n dd .ink',p).forEach(function(e){e.remove()})}
  function inkDraw(p){
    inkClear(p);
    $$('.impact-n dd',p).forEach(function(dd,di){
      var c=$('.count',dd);if(!c)return;
      /* layout coordinates (offsetLeft/Top), never getBoundingClientRect: the number may be mid-flip with a transform on it. The ink box of the digits comes from font metrics so the ellipse sits on the glyphs, not on the line box. */
      var cs=getComputedStyle(c),mcx=(inkDraw.cv||(inkDraw.cv=d.createElement('canvas'))).getContext('2d');
      mcx.font=cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;
      /* measure the FINAL text (the number is still counting up when the circle is drawn) */
      var to=+c.dataset.to||0,dec=+c.dataset.dec||0,fin=dec?to.toFixed(dec):String(Math.round(to));
      if(c.hasAttribute('data-comma'))fin=Number(fin).toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec});
      fin+=(c.dataset.suf||'');
      var cell=dd.parentElement.offsetWidth||200,m=mcx.measureText(fin);
      if(m.width>cell-18){fin=fin.split(' ')[0];m=mcx.measureText(fin)}
      var fs=parseFloat(cs.fontSize)||48,fA=m.fontBoundingBoxAscent||fs*.9,fD=m.fontBoundingBoxDescent||fs*.25,aA=m.actualBoundingBoxAscent||fs*.7,aD=m.actualBoundingBoxDescent||0;
      var lh=fA+fD,x0=c.offsetLeft,cx=x0+((m.actualBoundingBoxRight||m.width)-(m.actualBoundingBoxLeft||0))/2,cw=m.width;
      var cy=c.offsetTop+(Math.min(c.offsetHeight||lh,lh*1.5)-lh)/2+fA-(aA-aD)/2;
      /* an ellipse that clears the corners of the digits' box: ry first, then the rx that keeps (a/rx)^2+(b/ry)^2 < 1, plus padding */
      var ha=cw/2,hb=(aA+aD)/2,ry=hb*1.3+Math.max(5,fs*.06),rx=ha/Math.sqrt(1-Math.pow(hb/ry,2))*1.08+Math.max(6,cw*.05);
      rx=Math.min(rx,cell/2+12);
      var W=Math.ceil(rx*2+16),H=Math.ceil(ry*2+16),ns='http://www.w3.org/2000/svg',sv=d.createElementNS(ns,'svg'),pa=d.createElementNS(ns,'path');
      sv.setAttribute('class','ink');sv.setAttribute('aria-hidden','true');sv.setAttribute('viewBox','0 0 '+W+' '+H);sv.setAttribute('width',W);sv.setAttribute('height',H);
      sv.style.left=(cx-W/2).toFixed(1)+'px';sv.style.top=(cy-H/2).toFixed(1)+'px';
      pa.style.animationDelay=(di*.4).toFixed(2)+'s';pa.setAttribute('pathLength','1');pa.setAttribute('d',inkD(W,H,rx,ry));sv.appendChild(pa);dd.appendChild(sv);
    });
    p.classList.remove('ink-go');void p.offsetWidth;p.classList.add('ink-go');
  }
  function inkGo(p){
    clearTimeout(p._ink);p.classList.remove('ink-go');inkClear(p);
    p._ink=setTimeout(function(){inkDraw(p)},reduce?0:30);
  }
  function sel(k,focus){
    tabs.forEach(function(t,i){t.setAttribute('aria-selected',i===k);t.tabIndex=i===k?0:-1});
    panels.forEach(function(p,i){p.hidden=i!==k});
    var p=panels[k];p.classList.remove('flip');
    if(!reduce&&!first){void p.offsetWidth;p.classList.add('flip');run(p)}
    if(!first)inkGo(panels[k]);first=false;
    if(focus)tabs[k].focus();
  }
  tabs.forEach(function(b,i){
    b.addEventListener('click',function(){sel(i)});
    b.addEventListener('keydown',function(e){
      var n=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?tabs.length-1:null;
      if(n===null)return;e.preventDefault();sel((n+tabs.length)%tabs.length,true);
    });
  });
  if(hasIO&&!reduce){
    $$('.count',panels[0]).forEach(function(el){setv(el,0)});
    var co=new IntersectionObserver(function(es){if(es[0].isIntersecting){co.disconnect();panels[0].classList.add('flip');run(panels[0])}},{threshold:.3});
    co.observe($('.impact-n',panels[0]));
  }
  sel(0);if(reduce||!hasIO)inkGo(panels[0]);
  first=false;
})();

/* ---------- experience window ---------- */
(function(){
  var win=$('#exp-win'),btn=$('#exp-toggle'),list=win&&$('.exp-list',win);
  if(!win||!list)return;
  var items=$$('.exp-item',list),open=false,raf=0,busy=false,DY=35;
  /* The guide line runs from the first dot's centre to the last dot's centre.
     Its fill follows the window's own scroll (0% at the top, 100% at the end);
     when the list is fully open it follows the page scroll through the list instead. */
  function update(){
    raf=0;
    var y0=items[0].offsetTop+DY,y1=items[items.length-1].offsetTop+DY,span=Math.max(1,y1-y0),p;
    if(open){p=(innerHeight*.55-list.getBoundingClientRect().top-y0)/span}
    else{var max=win.scrollHeight-win.clientHeight;p=max>1?win.scrollTop/max:0}
    p=Math.max(0,Math.min(1,p));if(p>.985)p=1;
    var fill=p*span,cur=0;
    list.style.setProperty('--y0',y0+'px');list.style.setProperty('--span',span+'px');list.style.setProperty('--fill',fill.toFixed(1)+'px');
    items.forEach(function(li,i){var on=li.offsetTop+DY<=y0+fill+.5;li.classList.toggle('on',on);if(on)cur=i});
    items.forEach(function(li,i){li.classList.toggle('cur',i===cur)});
  }
  function req(){if(!raf)raf=requestAnimationFrame(update)}
  win.addEventListener('scroll',req,{passive:true});
  addEventListener('scroll',function(){if(open)req()},{passive:true});
  addEventListener('resize',req);
  if(window.ResizeObserver){var ro=new ResizeObserver(req);ro.observe(list);ro.observe(win)}
  update();
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(req);
  addEventListener('load',req);
  if(!btn)return;
  btn.hidden=false;
  function label(){btn.textContent=open?'Collapse':'Expand all experience';btn.setAttribute('aria-expanded',open)}
  btn.addEventListener('click',function(){
    if(busy)return;
    if(reduce){open=!open;win.classList.toggle('open',open);label();if(!open)win.scrollTop=0;req();return}
    busy=true;
    var h0=win.offsetHeight,h1;
    if(!open){
      win.style.height=h0+'px';win.style.overflow='hidden';win.classList.add('open');
      h1=win.scrollHeight;win.style.height=h0+'px';void win.offsetHeight;win.style.height=h1+'px';
    }else{
      win.style.height=h0+'px';win.style.overflow='hidden';win.classList.remove('open');
      win.style.height='';h1=win.offsetHeight;win.style.height=h0+'px';void win.offsetHeight;win.style.height=h1+'px';
      win.scrollTop=0;
      var sec=$('#experience');if(sec&&sec.getBoundingClientRect().top<0)sec.scrollIntoView({block:'start',behavior:behavior});
    }
    open=!open;label();req();
    setTimeout(function(){win.style.height='';win.style.overflow='';busy=false;req()},800);
  });
  label();
})();

/* ---------- career controls: jump to a role, filter by type, tool or industry ---------- */
(function(){
  var box=$('#exp-tools'),win=$('#exp-win'),C=window.CAREER;
  if(!box||!win||!C||!C.ROLES)return;
  var KEY={worldunity:1,honar:2,ff:3,phoenix:4,rebecca:5,taxgpt:6,nu:7,textile:8};
  var rows=$$('.exp-item',win).map(function(li){
    var a=$('article',li),k=a?a.id.replace('exp-',''):'',role=C.ROLES.filter(function(r){return r.id===KEY[k]})[0];
    return role?{li:li,role:role,tools:C.RT[role.id]||[]}:null;
  }).filter(Boolean);
  if(!rows.length)return;
  var cnt={};rows.forEach(function(r){r.tools.forEach(function(t){cnt[t]=(cnt[t]||0)+1})});
  (C.PROJECTS||[]).forEach(function(p){(p.tools||[]).forEach(function(t){cnt[t]=(cnt[t]||0)+1})});
  /* keep the row to one line at desktop width: drop the supporting libraries, keep the headline tools */
  var SKIP={pandas:1,BeautifulSoup:1,NumPy:1,Seaborn:1,Selenium:1,MySQL:1,'Node.js':1,React:1,Jira:1,R:1};
  var TOOLS=Object.keys(cnt).filter(function(k){return cnt[k]>=2&&!SKIP[k]}).sort(function(a,b){return cnt[b]-cnt[a]||(a<b?-1:1)});
  var FN={DA:'Data analytics',BA:'Business analysis',DS:'Data science',DE:'Data engineering',PM:'Project management'};
  /* thirteen industries are merged into eight groups so the row fits on one line */
  var IG={'Software':'Tech & AI','Marketplace':'Tech & AI','Memory engine':'Tech & AI','AI & tax':'Tech & AI','Edtech':'Education','Higher education':'Education','Staffing & payroll':'Staffing','Manufacturing':'Retail & mfg','Retail':'Retail & mfg','Media and news':'Media','Financial crime':'Finance'};
  window.__indG=function(x){return IG[x]||x};
  var INDS=[];rows.forEach(function(r){var g=window.__indG(r.role.industry);if(INDS.indexOf(g)<0)INDS.push(g)});
  (C.PROJECTS||[]).forEach(function(p){var g=p.industry&&window.__indG(p.industry);if(g&&INDS.indexOf(g)<0)INDS.push(g)});
  var st={tool:'',ind:''};
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
  box.innerHTML='<div class="et-row"><label class="lbl" for="et-jump">Jump to role</label><select id="et-jump"><option value="">Choose a role</option>'+rows.map(function(r,i){return'<option value="'+i+'">'+esc(r.role.short)+' · '+esc(r.role.title)+'</option>'}).join('')+'</select></div>'+
   '<div class="et-row one"><span class="lbl" id="et-l2">Tool</span><span class="et-chips" role="group" aria-labelledby="et-l2" data-g="tool"></span></div>'+
   '<div class="et-row one"><span class="lbl" id="et-l3">Industry</span><span class="et-chips" role="group" aria-labelledby="et-l3" data-g="ind"></span></div>'+
   '<div class="et-meta"><span class="badge" id="et-count" role="status" aria-live="polite"></span><button type="button" class="cb" id="et-clear" hidden>Clear</button></div>';
  box.hidden=false;
  var chips={tool:[],ind:[]};
  function mkChips(g,vals,lab){
    var host=$('[data-g="'+g+'"]',box),all=d.createElement('button');
    all.type='button';all.className='cb';all.textContent='All';all.setAttribute('aria-pressed','true');all._v='';
    all.addEventListener('click',function(){st[g]='';apply(true)});host.appendChild(all);chips[g].push(all);
    vals.forEach(function(v){
      var b=d.createElement('button');b.type='button';b.className='cb';b.setAttribute('aria-pressed','false');b.textContent=lab?lab(v):v;
      b.addEventListener('click',function(){st[g]=st[g]===v?'':v;apply(true)});
      b._v=v;host.appendChild(b);chips[g].push(b);
    });
  }
  mkChips('tool',TOOLS,function(t){return t+' ('+cnt[t]+')'});mkChips('ind',INDS);
  var cntEl=$('#et-count'),clr=$('#et-clear'),jump=$('#et-jump');
  function apply(scroll){
    var n=0,first=null;
    rows.forEach(function(r){
      var m=(!st.tool||r.tools.indexOf(st.tool)>-1)&&(!st.ind||window.__indG(r.role.industry)===st.ind);
      r.li.classList.toggle('dim',!m);if(m){n++;if(!first)first=r}
    });
    ['tool','ind'].forEach(function(g){chips[g].forEach(function(b){b.setAttribute('aria-pressed',st[g]===b._v)})});
    var any=st.tool||st.ind;
    cntEl.textContent=n+' of '+rows.length+' roles';clr.hidden=!any;
    win.classList.toggle('filtered',!!any);
    if(scroll&&any&&first)goTo(first,false);
    if(window.__qRender)window.__qRender(st.tool,st.ind);
  }
  function goTo(r,flash){
    if(win.classList.contains('open'))r.li.scrollIntoView({block:'center',behavior:behavior});
    else win.scrollTo({top:Math.max(0,r.li.offsetTop-20),behavior:behavior});
    if(flash){r.li.classList.remove('flash');void r.li.offsetWidth;r.li.classList.add('flash');setTimeout(function(){r.li.classList.remove('flash')},2200)}
  }
  clr.addEventListener('click',function(){st.tool=st.ind='';jump.value='';apply(false);win.scrollTo({top:0,behavior:behavior})});
  jump.addEventListener('change',function(){if(jump.value==='')return;goTo(rows[+jump.value],true)});
  apply(false);
})();

/* ---------- query drawer: the career list is the default; the query builder drops down on demand ---------- */
(function(){
  var b=$('#q-open'),p=$('#q-drop');if(!b||!p)return;
  var inner=$('.q-drop-in',p);
  function set(o){p.classList.toggle('open',o);b.setAttribute('aria-expanded',o);if(inner){if(o)inner.removeAttribute('inert');else inner.setAttribute('inert','')}}
  b.addEventListener('click',function(){set(b.getAttribute('aria-expanded')!=='true')});
  set(false);
})();

/* ---------- how I work: a tall section holding a sticky panel. Native scroll-snap targets (one per step) do the stepping; this only reads which one is centred. ---------- */
(function(){
  var sec=$('#how'),box=$('#how-scroll'),panel=$('#how-panel');if(!sec||!box||!panel)return;
  var steps=$$('.how-step',box),dots=$$('.rail-dot',box),rail=$('.how-rail',box),snaps=$$('.how-snap',sec),n=steps.length;
  var mq=window.matchMedia?matchMedia('(min-width:861px)'):{matches:false},live=false,cur=0,raf=0;
  function mark(i){
    dots.forEach(function(b,k){b.classList.toggle('done',k<=i);if(k===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
    if(reduce||!window.__orbOn)rail.style.setProperty('--p',Math.min(1,Math.max(0,i/(n-1))).toFixed(3));
  }
  function setStep(i){
    cur=Math.max(0,Math.min(n-1,i));
    steps.forEach(function(s,k){
      var on=k===cur;s.classList.toggle('is-on',on);
      if(on){s.removeAttribute('inert');s.removeAttribute('aria-hidden')}else{s.setAttribute('inert','');s.setAttribute('aria-hidden','true')}
    });
    mark(cur);report();
  }
  function nearest(){
    var vh=innerHeight,best=1e9,idx=0;
    steps.forEach(function(s,k){var b=s.getBoundingClientRect(),dd=Math.abs((b.top+b.bottom)/2-vh/2);if(dd<best){best=dd;idx=k}});return idx;
  }
  function report(){var r=sec.getBoundingClientRect(),vh=innerHeight;howState.step=(r.top<vh*.7&&r.bottom>vh*.3)?(live?cur:nearest()):-1}
  function setLive(){
    var want=mq.matches&&!reduce;if(want===live)return;live=want;
    sec.classList.toggle('how-live',live);
    if(!live){
      steps.forEach(function(s){s.classList.remove('is-on');s.removeAttribute('inert');s.removeAttribute('aria-hidden')});
      dots.forEach(function(b){b.removeAttribute('aria-current');b.classList.remove('done')});
    }else setStep(cur);
    report();
  }
  /* the centred snap target is the current step */
  if(hasIO){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&live)setStep(snaps.indexOf(e.target))})},{rootMargin:'-45% 0px -45% 0px'});
    snaps.forEach(function(s){io.observe(s)});
  }
  dots.forEach(function(b,i){b.addEventListener('click',function(){
    if(live){var t=sec.getBoundingClientRect().top+scrollY+i*innerHeight;window.scrollTo({top:t,behavior:behavior})}else setStep(i)
  })});
  /* no scroll-end settling: the page scrolls natively and the orb and rail follow a smoothed progress */
  addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(function(){raf=0;report()})},{passive:true});
  addEventListener('resize',report);
  if(mq.addEventListener)mq.addEventListener('change',setLive);else if(mq.addListener)mq.addListener(setLive);
  setLive();report();
})();

/* ---------- photo strip: poem overlays on hover, focus or tap ---------- */
$$('.strip').forEach(function(s){
  var figs=$$('figure',s);if(!figs.length)return;
  function itemOf(fg){
    var K=window.PoemKit,codes=(fg.getAttribute('data-codes')||'').split(' ').filter(Boolean),im=$('img',fg),multi=codes.length>1;
    return{imgs:[{src:im.getAttribute('src'),alt:im.alt}],date:multi?'September 14, 19 and 21, 2020':K.by[codes[0]].date,title:fg.getAttribute('data-title')||K.titleOf(codes[0]),html:K.poem(codes),
      links:multi?codes.map(function(c,j){return{l:'Part '+(j+1)+' on Instagram',u:K.by[c].url}}):[{l:'View on Instagram',u:K.by[codes[0]].url}]};
  }
  function openPoem(k){if(!window.PoemKit)return;window.PoemKit.open(figs.map(itemOf),k,figs[k])}
  function rove(k){figs.forEach(function(f,i){f.tabIndex=i===k?0:-1})}
  rove(0);
  figs.forEach(function(fg,k){
    fg.addEventListener('focus',function(){rove(k);fg.classList.remove('dismiss')});
    fg.addEventListener('click',function(){openPoem(k)});
    fg.addEventListener('pointerleave',function(){fg.classList.remove('dismiss')});
    fg.addEventListener('blur',function(){fg.classList.remove('dismiss')});
    fg.addEventListener('keydown',function(e){
      var n=e.key==='ArrowRight'?k+1:e.key==='ArrowLeft'?k-1:e.key==='Home'?0:e.key==='End'?figs.length-1:null;
      if(e.key==='Escape'){fg.classList.remove('show');fg.classList.add('dismiss');return}
      if(e.target!==fg)return;
      if(e.key==='Enter'||e.key===' '){e.preventDefault();fg.click();return}
      if(n===null||n<0||n>=figs.length)return;
      e.preventDefault();rove(n);figs[n].focus({preventScroll:true});
      figs[n].scrollIntoView({inline:'center',block:'nearest',behavior:behavior});
    });
  });
  if(!fine||reduce)return;
  figs.forEach(function(fg){
    var img=$('img',fg);if(!img)return;
    fg.addEventListener('pointermove',function(e){
      var r=fg.getBoundingClientRect();
      img.style.setProperty('--tx',(((e.clientX-r.left)/r.width-.5)*-16).toFixed(1)+'px');
      img.style.setProperty('--ty',(((e.clientY-r.top)/r.height-.5)*-16).toFixed(1)+'px');
    });
    fg.addEventListener('pointerleave',function(){img.style.setProperty('--tx','0px');img.style.setProperty('--ty','0px')});
  });
});

/* ---------- the data-dust sphere: one pool of dots that starts as a 3D sphere in the hero, then dissolves and re-forms into a 3D shape for each section ---------- */
(function(){
  var cv=$('#bg');
  if(!cv||!cv.getContext)return;
  var ctx=cv.getContext('2d');
  var K=13,W=0,H=0,dpr=1,N=0,q1=1,F=[],wide=true,S=200,LT=false,BS=5,LO=.38,SK=1.3;
  var gyaw=0,gpit=0,spinA=0,spinV=0,pmx=-999,pmy=-999,pspd=0,burst=0,NT=0,hover=0,strN=0,perfOn=/[?&]bgperf/.test(location.search),CAR=window.CAREER||{},fineP=fine;
  if(perfOn)window.__dust={ms:[]};
  var PH,PS,PC,idleF=0,fdt=.016,RAIL=null,railP=-1,DL,JX,JY,ordIdx,SU,ONES,BUF=[null,null],SPR=[],GLOW=null,SPS=20;
  var A=[['top','top'],['peek','peek'],['bring','bring'],['experience','experience'],['projects','projects'],['how','how'],['about','about'],['skills','skills'],['building','building'],['education','education'],['play','play'],['beyond','beyond'],['contact','contact']];
  var ha=[],hb=[],cp=0,tp=0,last=0,raf=0,mx=-999,my=-999,capEl=$('#bg-cap'),capTxt='',ripples=[],dirty=true,lastSY=-1,built=false,building=false,TR=[],TV=[];
  var skipN=0,sv=0,sBoost=0,mxMoved=false,capN=0,capFree=true,capShown=false,LW=[0,0,0,0];

  function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function lerp(a,b,t){return a+(b-a)*t}
  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function sm(a,b,v){var t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}
  function h3(x,y,z){var h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)|0;h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967295}
  function n3(x,y,z){
    var xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf);
    var a=lerp(lerp(h3(xi,yi,zi),h3(xi+1,yi,zi),u),lerp(h3(xi,yi+1,zi),h3(xi+1,yi+1,zi),u),v),
        b=lerp(lerp(h3(xi,yi,zi+1),h3(xi+1,yi,zi+1),u),lerp(h3(xi,yi+1,zi+1),h3(xi+1,yi+1,zi+1),u),v);
    return lerp(a,b,w);
  }
  function hexc(s){return[1,3,5].map(function(i){return parseInt(s.slice(i,i+2),16)})}
  /* sprite colours: 16 steps from sky blue to violet-pink (night) or indigo to violet (day), plus one highlight */
  var RAMP_D=[[0,'#F2FFFC'],[.16,'#9DF9EC'],[.4,'#7FF5E0'],[.72,'#CFE79A'],[1,'#FFD27A']],RAMP_L=[[0,'#12B5A8'],[.4,'#0E8C9A'],[.7,'#F0A020'],[1,'#FF7A45']];
  function rampRGB(st,t){
    for(var i=0;i<st.length-1;i++)if(t<=st[i+1][0]||i===st.length-2){var u=clamp((t-st[i][0])/(st[i+1][0]-st[i][0]),0,1),a=hexc(st[i][1]),b=hexc(st[i+1][1]);return[lerp(a[0],b[0],u)|0,lerp(a[1],b[1],u)|0,lerp(a[2],b[2],u)|0]}
  }
  function buildSprites(){
    LT=isLight();LO=LT?.62:.4;SK=LT?2.3:1.3;
    var st=LT?RAMP_L:RAMP_D,sz=Math.max(24,Math.round(SPS*dpr*(LT?1.3:1))),h=sz/2,i,c,g,rgb,gr;SPR=[];
    for(i=0;i<=16;i++){
      rgb=i<16?rampRGB(st,i/15):(LT?[255,255,255]:[255,255,255]);
      c=d.createElement('canvas');c.width=c.height=sz;g=c.getContext('2d');
      if(LT){
        gr=g.createRadialGradient(h,h,0,h,h,h*.5);
        if(i===16){gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(.7,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)')}
        else{var dk=rgb[0]*.38|0+','+0;dk=(rgb[0]*.38|0)+','+(rgb[1]*.38|0)+','+(rgb[2]*.38|0);gr.addColorStop(0,'rgba('+rgb+',1)');gr.addColorStop(.66,'rgba('+rgb+',1)');gr.addColorStop(.82,'rgba('+dk+',.85)');gr.addColorStop(.95,'rgba('+dk+',.5)');gr.addColorStop(1,'rgba('+dk+',0)')}
      }else{
        gr=g.createRadialGradient(h,h,0,h,h,h);gr.addColorStop(0,'rgba('+rgb+',1)');gr.addColorStop(.68,'rgba('+rgb+',.97)');gr.addColorStop(.88,'rgba('+rgb+',.4)');gr.addColorStop(1,'rgba('+rgb+',0)');
      }
      g.fillStyle=gr;g.fillRect(0,0,sz,sz);SPR.push(c);
    }
    GLOW=d.createElement('canvas');GLOW.width=GLOW.height=128;g=GLOW.getContext('2d');
    gr=g.createRadialGradient(64,64,0,64,64,64);
    var gc=LT?'240,160,32':'127,245,224';
    gr.addColorStop(0,'rgba('+gc+','+(LT?.16:.55)+')');gr.addColorStop(.35,'rgba('+gc+','+(LT?.06:.22)+')');gr.addColorStop(1,'rgba('+gc+',0)');
    g.fillStyle=gr;g.fillRect(0,0,128,128);
  }

  /* ----- formation builder: points are collected, then padded with faint dust and assigned to the shared dots ----- */
  var bx,by,bz,ba,bc,bs;
  function bReset(){bx=[];by=[];bz=[];ba=[];bc=[];bs=[]}
  function add(x,y,z,a,c,s){bx.push(x);by.push(y);bz.push(z);ba.push(a);bc.push(c);bs.push(s)}
  function rc(t){return Math.round(clamp(t,0,1)*15)}
  function cn(n){return Math.max(3,Math.round(n*q1))}
  function cq(n){return Math.max(3,Math.round(n*q1*q1))}
  function rdir(r){var z=r()*2-1,a=r()*6.2832,s=Math.sqrt(1-z*z);return[s*Math.cos(a),z,s*Math.sin(a)]}
  function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
  function norm(a){var l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}
  function dline(x0,y0,z0,x1,y1,z1,n,a,c,s){for(var k=0;k<=n;k++){var u=k/n;add(lerp(x0,x1,u),lerp(y0,y1,u),lerp(z0,z1,u),a,c,s)}}
  function fin(o){
    var n=bx.length,i,j,idx=[],r=rng(o.seed||3),dz=o.dust||[1.9,1.2,1];
    for(i=0;i<n;i++)idx.push(i);
    if(n>N){for(i=0;i<N;i++){j=i+Math.floor(r()*(n-i));var t=idx[i];idx[i]=idx[j];idx[j]=t}idx.length=N}
    var m=idx.length,X=new Float32Array(N),Y=new Float32Array(N),Z=new Float32Array(N),AM=new Float32Array(N),C=new Uint8Array(N),SZ=new Float32Array(N);
    for(i=0;i<m;i++){j=idx[i];X[i]=bx[j];Y[i]=by[j];Z[i]=bz[j];AM[i]=ba[j];C[i]=bc[j];SZ[i]=bs[j]}
    var kk=o.k||1;for(i=0;i<m;i++){X[i]*=kk;Y[i]*=kk;Z[i]*=kk}
    for(i=m;i<N;i++){X[i]=(r()*2-1)*S*dz[0];Y[i]=(r()*2-1)*S*dz[1];Z[i]=(r()*2-1)*S*dz[2];AM[i]=(.16+.16*r())*(o.dam||1);C[i]=Math.floor(r()*16);SZ[i]=.45+.5*r()}
    var ord=[];for(i=0;i<N;i++)ord.push(i);
    ord.sort(function(a,b){return X[a]-X[b]+(Y[a]-Y[b])*.001});
    var fx=new Float32Array(N),fy=new Float32Array(N),fz=new Float32Array(N),fa=new Float32Array(N),fc=new Uint8Array(N),fs=new Float32Array(N);
    for(i=0;i<N;i++){var dt=ordIdx[i],s0=ord[i];fx[dt]=X[s0];fy[dt]=Y[s0];fz[dt]=Z[s0];fa[dt]=AM[s0];fc[dt]=C[s0];fs[dt]=SZ[s0]}
    return mkF({x:fx,y:fy,z:fz,am:fa,col:fc,sz:fs},o);
  }
  function mkF(base,o){
    var Fm=base;Fm.cx=o.cx!==undefined?o.cx:(wide?W*.74:W*.5);Fm.cy=o.cy!==undefined?o.cy:H*.5;
    Fm.ry=o.ry||0;Fm.r0=o.r0||0;Fm.sw=o.sw||0;Fm.tilt=o.tilt||0;Fm.tw=o.tw||0;Fm.D=(o.D||4.6)*S;Fm.zr=(o.zr||1.2)*S;Fm.db=o.db!==undefined?o.db:.22;
    Fm.ia=o.ia!==undefined?o.ia:.5;Fm.br=o.br||0;Fm.bf=o.bf||1;Fm.wob=o.wob||0;Fm.cap=o.cap||'';Fm.anc=o.anc||null;Fm.fix=!!o.fix;Fm.ay=o.ay||0;Fm.pr=new Float64Array(8);Fm.wires=o.wires||null;Fm.sph=o.sph||null;
    if(Fm.sph){Fm.am=ONES;Fm.sz=o.dsz?new Float32Array(N).fill(o.dsz):ONES}
    return Fm;
  }

  /* ----- the sphere: a lattice of dots on a radius pushed in and out by slow 3D noise, so it folds into soft ridges ----- */
  function buildDirs(){
    var rows=Math.round(Math.sqrt(N*Math.PI/4)),cnt=[],sum=0,i,j,k,tot=0;
    for(j=0;j<rows;j++)sum+=Math.sin((j+.5)/rows*Math.PI);
    for(j=0;j<rows;j++){cnt.push(Math.max(3,Math.round(N*Math.sin((j+.5)/rows*Math.PI)/sum)));tot+=cnt[j]}
    j=0;while(tot<N){cnt[(j++*7)%rows]++;tot++}
    j=0;while(tot>N){if(cnt[(j*7)%rows]>3){cnt[(j*7)%rows]--;tot--}j++}
    SU=new Float32Array(N*3);i=0;
    for(j=0;j<rows;j++){var th=(j+.5)/rows*Math.PI,sy=Math.sin(th),cy=Math.cos(th);
      for(k=0;k<cnt[j];k++){var ph=(k+(j%2)*.5)/cnt[j]*6.2832;SU[i*3]=sy*Math.cos(ph);SU[i*3+1]=cy;SU[i*3+2]=sy*Math.sin(ph);i++}}
  }
  function disp(ux,uy,uz,t,p){
    var q=p.fq,tx=t*p.ts,wv=n3(ux*q+tx*.7,uy*q+3.1,uz*q-tx*.5)-.5;
    var px=ux*q+wv*1.3+tx,py=uy*q+wv*.9-tx*.6,pz=uz*q+wv*1.1+1.7;
    var n1=n3(px,py,pz)-.5,n2=n3(px*2.1+5,py*2.1,pz*2.1+9),ridge=1-Math.abs(2*n2-1);
    return p.amp*n1*2+p.am2*(ridge-.5)+.018*Math.sin(uy*3.2-t*.55+ux);
  }
  function gSphere(R,amp,am2,o){
    o.sph={R:R,amp:amp,am2:am2,fq:o.fq||1.45,ts:o.ts||.07};o.db=0;o.zr=o.zr||1.35*R/S;
    return mkF({},o);
  }

  /* ----- the formations ----- */
  /* ----- graph bands: each of these four sections has an empty band beside its heading; the orb lands there as a flat-ish 3D chart ----- */
  function band(id){
    var e=$('#gb-'+id),r=e&&e.getBoundingClientRect();
    if(!r||r.width<40)return{w:wide?420:340,h:wide?270:200,cx:W*.7,py:H*.4};
    return{w:r.width,h:r.height,cx:r.left+r.width/2,py:r.top+window.scrollY+r.height/2}
  }
  function bandOpts(b,id,o){
    o=o||{};o.anc=id;o.cx=b.cx;o.ay=b.py;o.cy=H*.4;o.ia=.12;o.sw=.1;o.tw=.03;o.D=4.6;o.zr=b.h*.8/S;o.r0=-.26;o.tilt=o.tilt!==undefined?o.tilt:.14;o.db=.12;
    o.dust=[W*.5/S,H*.45/S,.5];o.dam=.4;return o;
  }
  function bst(b){return Math.max(3.6,Math.sqrt(b.w*b.h/(N*.38)))}
  /* bring: a column chart. One group per tab, one column per number in that tab, read from the page (log scale, so 857,563 and 6 can share a chart) */
  function gBars(){
    bReset();var b=band('bring'),rows=[],i,j,k,l,st=bst(b);
    $$('#bring .track').forEach(function(t){var v=[];$$('.count',t).forEach(function(c){var n=parseFloat(c.getAttribute('data-to'));if(n>0)v.push(Math.log(1+n))});if(v.length){var mxv=Math.max.apply(null,v);rows.push(v.map(function(x){return .12+.88*x/mxv}))}});
    if(!rows.length)rows=[[.4,.6,.8,1],[.3,.5,.9,.7]];
    var ng=rows.length,nc=0;rows.forEach(function(v){nc+=v.length});
    var tw=b.w*.94,gap=1.1,cp=tw/(nc+(ng-1)*gap),cw=Math.max(st*1.6,cp*.66),hm=b.h*.8,x=-tw/2+cp*.5,yb=b.h*.5,nx=Math.max(2,Math.round(cw/st));
    for(i=0;i<ng;i++){
      var cc=rc(.06+.8*i/Math.max(1,ng-1));
      for(j=0;j<rows[i].length;j++){
        var h=rows[i][j]*hm;
        for(l=0;l*st<h;l++)for(k=0;k<nx;k++)for(var zz=0;zz<2;zz++)add(x+(k-(nx-1)/2)*st,yb-l*st,(zz-.5)*st*1.6,.55+.4*(l*st/h),cc,.72);
        for(k=0;k<nx;k++)add(x+(k-(nx-1)/2)*st,yb-h-st,0,1,16,1.15);
        x+=cp}
      x+=cp*gap}
    for(l=1;l<=3;l++){var gy=yb-hm*l/3;for(k=0;k<=b.w*.94/(st*2);k++)add(-tw/2+k*st*2,gy,-st*2,.3,rc(.3),.4)}
    for(k=0;k<=tw/st;k++)add(-tw/2+k*st,yb+st*1.2,0,.55,rc(.3),.6);
    return fin(bandOpts(b,'bring',{cap:'behind the heading: the numbers on this page as a column chart, one group per tab'}));
  }
  function r_(i){return((i*2654435761)>>>0)/4294967296}
  /* experience: a Gantt chart. One bar per role, real start and end, latest on top, with a dotted year axis */
  function gGantt(){
    bReset();var b=band('experience'),R_=(CAR.ROLES||[]).slice(),i,k,st=bst(b);
    function mo(q){return q?(+q.slice(0,4))*12+(+q.slice(5,7))-1:2026*12+11}
    if(!R_.length)R_=[{start:'2021-03',end:'2022-08'},{start:'2023-10',end:null}];
    R_.sort(function(a,c){return mo(c.start)-mo(a.start)});
    var m0=Infinity,m1=2026*12+11,n=R_.length,fam={DA:.1,DS:.35,BA:.6,PM:.8},tw=b.w*.94,X0=-tw/2,pitch=b.h*.8/n,th=Math.max(2,Math.min(4,Math.floor(pitch*.55/st)));
    R_.forEach(function(r){m0=Math.min(m0,mo(r.start))});
    function xo(m){return X0+(m-m0)/(m1-m0)*tw}
    var y0=-b.h*.5+pitch*.5;
    for(i=0;i<n;i++){var ro=R_[i],a=xo(mo(ro.start)),e=xo(ro.end?mo(ro.end)+1:m1),y=y0+i*pitch,cc=rc(ro.family&&fam[ro.family]!==undefined?fam[ro.family]:.95),len=Math.max(st,e-a);
      for(var xx=0;xx<=len;xx+=st)for(var yy=0;yy<th;yy++)for(var zz=0;zz<2;zz++)add(a+xx,y+(yy-(th-1)/2)*st,(zz-.5)*st*1.6,.6+.4*(xx/len),cc,.74);
      add(a,y,0,1,16,1.25);add(e,y,0,1,16,1.25)}
    var yb=b.h*.5;
    for(k=0;k<=tw/st;k++)add(X0+k*st,yb+st*1.2,0,.55,rc(.3),.6);
    for(var yr=Math.ceil(m0/12);yr*12<=m1;yr++){var xt=xo(yr*12);for(k=0;k<4;k++)add(xt,yb+st*1.2-(k+1)*st,0,.6,rc(.3),.6);for(k=0;k<b.h*.8/(st*2.2);k++)add(xt,yb-st*3-k*st*2.2,-st*2,.28,rc(.3),.4)}
    return fin(bandOpts(b,'experience',{cap:'behind the heading: my roles as a Gantt chart, each bar from its real start to its end'}));
  }
  /* projects: a scatter of clusters, one per kind of work, bigger where there are more projects */
  function gScatter(){
    bReset();var b=band('projects'),r=rng(17),P=(CAR.PROJECTS||[]),fams={},i,k,st=bst(b),
      pos={DA:[-.5,-.1],DS:[-.05,-.28],DE:[.5,-.02],BA:[.08,.36]},fc={DS:.3,DE:.55,DA:.1,BA:.8};
    P.forEach(function(p){(fams[p.family||'DA']=fams[p.family||'DA']||[]).push(p)});
    Object.keys(fams).forEach(function(f){
      var c=(pos[f]||[r()*1.4-.7,r()*.8-.4]),cx=c[0]*b.w*.46,cy=c[1]*b.h*.46,cnt=fams[f].length,rad=Math.min(b.h*.27,b.h*(.1+.05*Math.sqrt(cnt))),cc=rc(fc[f]!==undefined?fc[f]:.5),m=cq(Math.min(620,90+60*cnt));
      for(i=0;i<m;i++){var rd=rad*Math.pow(r(),.55),a=r()*6.2832,bb=Math.acos(2*r()-1);add(cx+rd*Math.sin(bb)*Math.cos(a),cy+rd*Math.sin(bb)*Math.sin(a),rd*Math.cos(bb),.7+.3*(1-rd/rad),cc,.85)}
      fams[f].forEach(function(p){var u=rdir(r),dd=rad*.55*r(),px=cx+u[0]*dd,py=cy+u[1]*dd,pz=u[2]*dd;add(px,py,pz,1,16,1.5)});
    });
    for(k=0;k<=b.h*.92/st;k++)add(-b.w*.5,b.h*.46-k*st,0,.5,rc(.3),.55);
    for(k=0;k<=b.w/st;k++)add(-b.w*.5+k*st,b.h*.46,0,.5,rc(.3),.55);
    return fin(bandOpts(b,'projects',{cap:'behind the heading: projects as clusters by kind of work, bigger where there are more'}));
  }
  /* how I work: the wire bloom. A glowing core, curly fibres flowing out, each ending in a half-disc cap on a ring, plus faint looping strands behind */
  function gBloom(){
    bReset();var r=rng(21),nf=cn(300),L=26,i,l,k,X=new Float32Array(nf*L),Y=new Float32Array(nf*L),Z=new Float32Array(nf*L),G=new Uint8Array(nf);
    for(i=0;i<nf;i++){
      var ph=(i+.5)/nf*6.2832+(r()-.5)*.03,Re=S*(1.02+.1*r()),ze=(r()-.5)*S*.34,sw=(r()<.5?-1:1)*(.25+.5*r()),A1=S*(.06+.22*r()),k1=1.5+2.5*r(),p1=r()*6.28,k2=2+3*r(),p2=r()*6.28,A2=S*.22*r();
      G[i]=Math.min(3,Math.floor(ph/6.2832*4));
      for(l=0;l<L;l++){
        var s=l/(L-1),pr=Math.pow(s,.85),ang=ph+sw*Math.sin(3.1416*s)*.75,ca=Math.cos(ang),sa=Math.sin(ang),pw=A1*Math.sin(k1*3.1416*s+p1)*Math.pow(1-s,1.3)*Math.pow(s,.5),
            zz=ze*s+A2*Math.sin(k2*3.1416*s+p2)*s*(1-s)*2;
        X[i*L+l]=ca*Re*pr-sa*pw;Y[i*L+l]=sa*Re*pr+ca*pw;Z[i*L+l]=zz;
      }
      for(l=4;l<L-1;l+=Math.max(3,Math.round(4/q1)))if(r()<.7)add(X[i*L+l],Y[i*L+l],Z[i*L+l],.5,rc(.02+.3*r()),.5);
      add(X[i*L+L-1],Y[i*L+L-1],Z[i*L+L-1],1,r()<.5?16:rc(.1),1.35);
    }
    for(i=0;i<cn(320);i++){var rd=S*.11*Math.sqrt(-2*Math.log(Math.max(1e-6,r()))),a=r()*6.2832,b=Math.acos(2*r()-1);add(Math.cos(a)*Math.sin(b)*rd,Math.sin(a)*Math.sin(b)*rd*.9,Math.cos(b)*rd*.5,1,16,.6+r()*.8)}
    for(i=0;i<9;i++){
      var lx=(r()*2-1)*2*S,ly=(r()*2-1)*1.3*S,lz=(r()*2-1)*S,R=S*(.4+.7*r()),pp=r()*6.28,pz=r()*6.28,m=cn(86);
      for(k=0;k<m;k++){var t=k/m*6.2832;add(lx+R*Math.cos(t)+.3*R*Math.cos(3*t+pp),ly+R*.8*Math.sin(2*t+pz),lz+.4*R*Math.sin(t+pp),.3,rc(.1+.5*r()),.5)}
    }
    return fin({cap:'behind you: ideas blooming outward, every thread ending in a result',cx:W*(wide?.72:.5),cy:H*.5,sw:.42,tilt:.2,tw:.06,D:4.8,zr:1.4,seed:23,dust:[2,1.3,1],wires:{n:nf,L:L,X:X,Y:Y,Z:Z,G:G}});
  }
  /* skills: a radial bar chart, one bar per tool, length = how many roles and projects use it (from the career data) */
  function gRadial(){
    bReset();var b=band('skills'),r=rng(27),cnt={},i,k,tools=[],st=bst(b);
    function bump(a){(a||[]).forEach(function(t){cnt[t]=(cnt[t]||0)+1})}
    var RT_=CAR.RT||{},PT_=CAR.PT||{};Object.keys(RT_).forEach(function(q){bump(RT_[q])});Object.keys(PT_).forEach(function(q){bump(PT_[q])});
    Object.keys(cnt).forEach(function(t){tools.push([t,cnt[t]])});tools.sort(function(a,c){return c[1]-a[1]});
    tools=tools.slice(0,Math.max(14,Math.round(44*q1/1.3)));if(tools.length<6)tools=[['a',5],['b',4],['c',3],['d',2],['e',1],['f',1]];
    var n=tools.length,mx=tools[0][1],Rm=Math.min(b.h*.5,b.w*.45),R0=Rm*.3,step=6.2832/n;
    for(i=0;i<n;i++){var an=i*step,len=(.2+.8*Math.sqrt(tools[i][1]/mx))*(Rm-R0),cc=rc(.05+.85*tools[i][1]/mx);
      for(k=0;k*st<=len;k++){var rr=R0+k*st,aw=Math.max(1,Math.round(step*rr*.55/st));for(var w=0;w<aw;w++){var an2=an+(w-(aw-1)/2)*st/rr;add(Math.cos(an2)*rr,Math.sin(an2)*rr,0,.55+.4*k*st/len,cc,.72)}}
      add(Math.cos(an)*(R0+len+st),Math.sin(an)*(R0+len+st),0,1,16,1.3)}
    [R0*.9,Rm*1.04].forEach(function(R,q){var m=Math.round(6.2832*R/(st*(q?2:1)));for(k=0;k<m;k++){var a2=k/m*6.2832;add(Math.cos(a2)*R,Math.sin(a2)*R,0,q?.3:.5,rc(.3),.5)}});
    return fin(bandOpts(b,'skills',{tilt:.5,cap:'behind the heading: tools as a radial bar chart, longer where more of my work uses them'}));
  }
  /* building: a sphere of great circles, with nodes where they cross: a knowledge graph */
  function gGraph(){
    bReset();var r=rng(31),nCirc=9,ns=[],i,j,k,R=S*1.0;
    for(i=0;i<nCirc;i++)ns.push(norm(rdir(r)));
    ns.forEach(function(nv,q){var p1=norm(cross(nv,Math.abs(nv[1])<.9?[0,1,0]:[1,0,0])),p2=cross(nv,p1),m=cn(135);
      for(k=0;k<m;k++){var t=k/m*6.2832,c=Math.cos(t),s=Math.sin(t);add((p1[0]*c+p2[0]*s)*R,(p1[1]*c+p2[1]*s)*R,(p1[2]*c+p2[2]*s)*R,.9,rc(.05+.8*q/nCirc),.7)}});
    for(i=0;i<nCirc;i++)for(j=i+1;j<nCirc;j++){var cr=norm(cross(ns[i],ns[j]));[1,-1].forEach(function(sg){add(cr[0]*R*sg,cr[1]*R*sg,cr[2]*R*sg,1,r()<.5?16:rc(r()*.6),1+r()*.8)})}
    for(i=0;i<cq(120);i++){var d3=rdir(r),rr=R*(.2+.55*r());add(d3[0]*rr,d3[1]*rr,d3[2]*rr,.4,rc(r()),.5)}
    return fin({cap:'behind you: a knowledge graph, nodes joined along great circles',cx:W*(wide?.6:.5),k:wide?1.3:1,ry:.16,tilt:.3,tw:.1,D:4.8,zr:1.3,seed:33,dust:[1.6,1.2,1]});
  }
  /* education: the seal, kept */
  function gSeal(){
    bReset();var rad=[.2,.45,.7,.92,1],sp=S*.035,k,R;
    rad.forEach(function(f,ri){R=f*S*.95;var n=Math.max(8,Math.round(Math.PI*2*R/sp*q1));for(k=0;k<n;k++){var a=k/n*6.2832;add(Math.cos(a)*R,Math.sin(a)*R,0,ri===4?.6:1,rc(ri/5),.85)}});
    for(k=0;k<28;k++){var a2=k/28*6.2832,x0=Math.cos(a2)*S*.95,y0=Math.sin(a2)*S*.95,x1=Math.cos(a2)*S*1.12,y1=Math.sin(a2)*S*1.12,n2=Math.max(2,Math.round(Math.hypot(x1-x0,y1-y0)/(sp*1.1)));dline(x0,y0,0,x1,y1,0,n2,.8,rc(.8),.8)}
    dline(-S*.2,S*.02,0,-S*.07,S*.17,0,5,1,16,1);dline(-S*.07,S*.17,0,S*.2,-S*.14,0,10,1,16,1);
    return fin({cap:'behind you: credentials, drawn as a seal',cx:W*(wide?.74:.5),br:.025,bf:.8,db:.4,ia:.2,seed:37,dust:[1.6,1.2,.2]});
  }
  /* play: light drifting dust */
  function gDust(){
    bReset();var r=rng(41),i,n=cq(2600);
    for(i=0;i<n;i++){var rr=r();add((r()*2-1)*W*.55,(r()*2-1)*H*.55,(r()*2-1)*S,.35+.35*r(),Math.floor(r()*16),.5+rr*rr*1.4)}
    return fin({cx:W*.5,cy:H*.5,wob:14,sw:.2,D:4.6,zr:1.2,seed:43,dust:[1,1,1]});
  }
  /* beyond: a calm sheet of dust, a slow sea */
  function gSea(){
    bReset();var r=rng(47),cols=cn(88),rows=cn(34),i,j;
    for(j=0;j<rows;j++)for(i=0;i<cols;i++){var x=(i/(cols-1)*2-1)*(wide?W*.5:W*.6),z=(j/(rows-1)*2-1)*S*1.3,y=Math.sin(x*.011+z*.014)*S*.16+Math.sin(x*.023-z*.02)*S*.05;add(x,y,z,.5,rc(.5+.5*(y/(S*.2)*.5+.5)*.5),.7)}
    return fin({cx:W*.5,cy:H*.58,tilt:.75,tw:.05,sw:.15,wob:3,D:4.4,zr:1.4,seed:49,dust:[1,.8,1]});
  }
  function gPeek(){
    bReset();PK=null;
    return fin({cx:0,cy:0,fix:true,ia:0,sw:0,tw:0,tilt:0,r0:0,D:60,zr:3,db:0,seed:5,dust:[1.6,1.2,.4],dam:1});
  }
  function buildForms(){
    wide=W>860;S=wide?Math.min(H*.3,W*.17):Math.min(W*.4,H*.22);
    var gp=heroGeo();
    F=[];
    F[0]=gSphere(gp.R,.42,.2,{cx:gp.cx,cy:gp.cy,ry:.11,r0:.4,tilt:.3,tw:.06,D:4.6,ia:1});
    var B=BUF[0];proj(F[0],0,B);
    var ord=[],i;for(i=0;i<N;i++)ord.push(i);ord.sort(function(a,b){return B.x[a]-B.x[b]+(B.y[a]-B.y[b])*.001});ordIdx=Int32Array.from(ord);
    F[1]=gPeek();F[2]=gBars();F[3]=gGantt();F[4]=gScatter();F[5]=gBloom();howInit(F[5]);
    F[6]=gSphere(S*.56,.1,.04,(function(){var b=band('about');return{anc:'about',cx:b.cx,ay:b.py,cy:H*.4,ia:1,dsz:.6,ry:.07,tilt:.3,tw:.05,fq:.9,ts:.04,cap:'behind the heading: the sphere returns, small and calm'}})());
    F[7]=gRadial();F[8]=gGraph();F[9]=gSeal();F[10]=gDust();F[11]=gSea();
    F[12]=gSphere(S*(wide?.42:.66),.22,.08,{cx:W*(wide?.87:.5),cy:H*(wide?.62:.5),ia:1,dsz:.55,ry:.1,tilt:.3,tw:.05,br:.04,bf:1.5,cap:'behind you: everything gathers back into one sphere'});
  }
  function heroGeo(){
    if(wide)return{cx:W*.73,cy:H*.52,R:Math.min(H*.285,W*.15)};
    var hc=$('#hero-copy'),bot=hc?hc.getBoundingClientRect().bottom+window.scrollY:H*.5,y0=Math.min(H*.7,Math.max(H*.42,bot+10)),h=Math.max(200,H-y0);
    return{cx:W*.5,cy:y0+h*.5,R:Math.min(W*.3,h*.36)};
  }

  function cyOf(Fm){return Fm.anc?clamp(Fm.ay-window.scrollY,-H*.15,H*1.15):Fm.cy}
  /* ----- projection: rotate on two axes, perspective, then dot size and alpha come from depth ----- */
  function proj(Fm,t,B){
    var ia=Fm.ia,a=Fm.r0+Fm.ry*t+Fm.sw*Math.sin(t*.23+Fm.r0)+(gyaw+spinA)*ia,b=Fm.tilt+Fm.tw*Math.sin(t*.17)+gpit*ia,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),
      D=Fm.D,zr=Fm.zr,cx=Fm.cx,cy=cyOf(Fm),sc=(1+Fm.br*Math.sin(t*Fm.bf))*(1+.14*burst),xs=1-.07*strN,ys=1+.16*strN,db=Fm.db,wob=Fm.wob,P=Fm.pr,sph=Fm.sph,i,x,y,z,x1,z1,y2,z2,f,dp,
      FX=Fm.x,FY=Fm.y,FZ=Fm.z,FA=Fm.am,FS=Fm.sz,FC=Fm.col,hb=0,hx=0,hy=0,hz=0,R0=sph?sph.R:1;
    if(Fm.fix){sc=1;xs=1;ys=1}
    P[0]=ca;P[1]=sa;P[2]=cb;P[3]=sb;P[4]=sc;P[5]=xs;P[6]=ys;
    if(sph&&hover>.02){
      var R1=R0*1.25,qx=(mx-cx)/R1,qy=(my-cy)/R1,qq=qx*qx+qy*qy,fall=1;
      if(qq>1){var ql=Math.sqrt(qq);qx/=ql;qy/=ql;qq=1;fall=Math.max(0,1-(ql-1)*2.2)}
      var qz=Math.sqrt(1-qq),z1h=qz*cb+qy*sb,yh=qy*cb-qz*sb;hx=qx*ca-z1h*sa;hy=yh;hz=qx*sa+z1h*ca;hb=hover*fall*(.12+.16*pspd);
    }
    for(i=0;i<N;i++){
      if(sph){var ux=SU[i*3],uy=SU[i*3+1],uz=SU[i*3+2],rr=R0*(1+disp(ux,uy,uz,NT,sph)+(burst>.01?burst*.1*Math.sin(ux*5+uy*3-(1-burst)*16):0));
        if(hb)rr*=1+hb*Math.exp((ux*hx+uy*hy+uz*hz-1)*11);x=ux*rr;y=uy*rr;z=uz*rr}
      else{x=FX[i];y=FY[i];z=FZ[i]}
      x*=sc;y*=sc;z*=sc;
      if(wob){x+=Math.sin(t*.37+PH[i]*1.7)*wob;y+=Math.cos(t*.31+PH[i])*wob}
      x1=x*ca+z*sa;z1=z*ca-x*sa;y2=y*cb+z1*sb;z2=z1*cb-y*sb;
      f=D/(D-z2);
      B.x[i]=cx+x1*f*xs;B.y[i]=cy+y2*f*ys;
      dp=z2/zr*.5+.5+db;B.d[i]=dp<0?0:dp>1?1:dp;B.s[i]=FS[i]*f;B.a[i]=FA[i];
      if(sph){var fc=(z2/R0+.2)/1.2;fc=fc<0?0:fc>1?1:fc;B.c[i]=(fc>.55&&PH[i]>6.05)?16:Math.round(15*(.18+.82*Math.pow(1-fc,1.6)))}
      else B.c[i]=FC[i];
    }
  }
  /* the wire bloom's fibres: thin lines, projected with the same rotation as the dots */
  function drawWires(Fm,t,w,lit){
    var Wr=Fm.wires,P=Fm.pr,ca=P[0],sa=P[1],cb=P[2],sb=P[3],xs=P[5],ys=P[6],D=Fm.D,cx=Fm.cx,cy=cyOf(Fm),n=Wr.n,L=Wr.L,i,l,g,x,y,z,x1,z1,y2,z2,f,ex,ey,ox,oy,ang,rr;
    var w0=w,wsc=Fm.wsc===undefined?1:Fm.wsc;w*=(Fm.wal===undefined?1:Fm.wal);
    if(w0<.01)return;
    var tint=LT?'14,140,154':'140,245,225',tint2=LT?'224,140,20':'255,224,150';
    for(g=0;g<4;g++){
      if(w<.01)break;
      var al=(.38+.5*LW[g])*w*(LT?1.3:1);
      ctx.strokeStyle='rgba('+(LW[g]>.5?tint2:tint)+','+al.toFixed(3)+')';ctx.lineWidth=LT?1.3:1.2;ctx.beginPath();
      for(i=0;i<n;i++){if(Wr.G[i]!==g)continue;
        for(l=0;l<L;l++){
          x=Wr.X[i*L+l]*wsc;y=Wr.Y[i*L+l]*wsc;z=Wr.Z[i*L+l]*wsc;x1=x*ca+z*sa;z1=z*ca-x*sa;y2=y*cb+z1*sb;z2=z1*cb-y*sb;f=D/(D-z2);
          if(l)ctx.lineTo(cx+x1*f*xs,cy+y2*f*ys);else ctx.moveTo(cx+x1*f*xs,cy+y2*f*ys);
        }
      }
      ctx.stroke();
      ctx.fillStyle='rgba('+(LW[g]>.5?tint2:tint)+','+Math.min(1,al*1.8).toFixed(3)+')';ctx.beginPath();
      for(i=0;i<n;i++){if(Wr.G[i]!==g)continue;
        x=Wr.X[i*L+L-1]*wsc;y=Wr.Y[i*L+L-1]*wsc;z=Wr.Z[i*L+L-1]*wsc;x1=x*ca+z*sa;z1=z*ca-x*sa;y2=y*cb+z1*sb;z2=z1*cb-y*sb;f=D/(D-z2);
        ex=cx+x1*f*xs;ey=cy+y2*f*ys;ang=Math.atan2(ey-cy,ex-cx);rr=S*.02*f;
        ctx.moveTo(ex+Math.cos(ang+1.5708)*rr,ey+Math.sin(ang+1.5708)*rr);ctx.arc(ex,ey,rr,ang+1.5708,ang-1.5708,true);ctx.closePath();
      }
      ctx.fill();
    }
    ctx.globalAlpha=w0*(LT?.7:1);var gs=S*(1.1+2.1*wsc);ctx.drawImage(GLOW,cx-gs/2,cy-gs/2,gs,gs);ctx.globalAlpha=1;
  }


  /* ----- peek: the chart (tapestry.js) draws axes, lines and crisp points; the orb only adds a soft glow cluster on the active series' points
     and swaps between them as the steps change (NYT -> Guardian -> both). Never a second copy of the line. ----- */
  var PK=null;
  function peekBuild(G){
    var r=rng(61),j,i,nm=G.marks.length/2|0,Mg=G.marks.filter(function(m){return m.k==='guardian'}),Mn=G.marks.filter(function(m){return m.k==='nyt'}),nc=Math.round(N*.58),
      P={key:G.key,Mg:Mg,Mn:Mn,ser:new Uint8Array(N),yr:new Uint8Array(N),an:new Float32Array(N),rd:new Float32Array(N),lx:new Float32Array(N),ly:new Float32Array(N),map:new Int32Array(N),cc:new Uint8Array(N),w:new Float32Array(N),ty:new Uint8Array(N)};
    nm=Mn.length;
    for(j=0;j<N;j++){
      if(j<nc){P.ty[j]=1;P.ser[j]=j&1;P.yr[j]=Math.floor(j/2)%nm;P.an[j]=r()*6.2832;P.rd[j]=(.18+.82*Math.sqrt(r()))*(wide?9:7);P.cc[j]=P.ser[j]?rc(.1+.1*r()):rc(.88+.1*r());P.w[j]=1;P.lx[j]=Mn[P.yr[j]].x;P.ly[j]=Mn[P.yr[j]].y}
      else{P.ty[j]=3;P.lx[j]=r()*W;P.ly[j]=r()*H;P.w[j]=.12+.1*r();P.cc[j]=Math.floor(r()*16)}
    }
    var xs=new Float32Array(N),ord=[];
    for(j=0;j<N;j++){ord.push(j);xs[j]=P.ty[j]===3?P.lx[j]:G.ox+P.lx[j]}
    ord.sort(function(a,b){return xs[a]-xs[b]});
    for(j=0;j<N;j++)P.map[ord[j]]=ordIdx[j];
    return P;
  }
  function dynPeek(t){
    var G=window.__tapGeom&&window.__tapGeom();if(!G||!F[1]||!ordIdx)return;
    if(!PK||PK.key!==G.key)PK=peekBuild(G);
    var P=PK,Fm=F[1],X=Fm.x,Y=Fm.y,Z=Fm.z,AM=Fm.am,CO=Fm.col,SZ=Fm.sz,ox=G.ox,oy=G.oy,pin=G.pin,hp=G.hp,j,dt,m,mg,gm=clamp(hp,0,1),gm2=gm*gm*(3-2*gm),
      nA=hp<=1?1-.7*gm:.3+.7*clamp(hp-1,0,1),gA=clamp(hp*1.4,0,1),a,x,y,Mn=P.Mn,Mg=P.Mg,k;
    for(j=0;j<N;j++){
      dt=P.map[j];Z[dt]=0;
      if(P.ty[j]===3){X[dt]=P.lx[j];Y[dt]=P.ly[j];AM[dt]=P.w[j];CO[dt]=P.cc[j];SZ[dt]=.6;continue}
      k=P.yr[j];m=Mn[k];mg=Mg[k];
      if(P.ser[j]){x=mg.x;y=mg.y;a=mg.a*gA*pin}
      else{x=m.x;y=m.y;a=m.a*nA*pin}
      k=P.an[j]+t*.5;
      X[dt]=ox+x+Math.cos(k)*P.rd[j];Y[dt]=oy+y+Math.sin(k)*P.rd[j]*.9;AM[dt]=.8*a;CO[dt]=P.cc[j];SZ[dt]=1.15;
    }
  }

  /* ----- how I work: the orb follows the step you are on, continuously. Discover = loose dust, Define KPIs = dust snapping onto axes and targets,
     Build = the wire bloom growing out of the core, Decide = the bloom contracting to one bright point and an arrow ----- */
  var HS=null,hp=0;
  function howProg(){
    HS=HS||$$('.how-snap');
    var vc=H*.5,c=[],i,r,tg=0;
    for(i=0;i<HS.length;i++){r=HS[i];if(!r.offsetParent){c=[];break}r=r.getBoundingClientRect();c.push((r.top+r.bottom)/2)}
    if(c.length>1){
      if(vc<=c[0])tg=0;else if(vc>=c[c.length-1])tg=c.length-1;
      else for(i=0;i<c.length-1;i++)if(vc>=c[i]&&vc<c[i+1]){tg=i+(vc-c[i])/(c[i+1]-c[i]);break}
    }else tg=howState.step>=0?howState.step:0;
    hp+=(tg-hp)*(reduce?1:1-Math.exp(-fdt*8));if(Math.abs(tg-hp)<.0005)hp=tg;return hp;
  }
  function howInit(Fm){
    var r=rng(71),i,H3=Fm.x.length,sx=[],sy=[],sz_=[],sa=[],sc=[],ss=[],rn=new Float32Array(H3),mr=1;
    var S0={x:new Float32Array(N),y:new Float32Array(N),z:new Float32Array(N),a:new Float32Array(N),c:new Uint8Array(N),s:new Float32Array(N)},
        S1={x:new Float32Array(N),y:new Float32Array(N),z:new Float32Array(N),a:new Float32Array(N),c:new Uint8Array(N),s:new Float32Array(N)},
        S3={x:new Float32Array(N),y:new Float32Array(N),z:new Float32Array(N),a:new Float32Array(N),c:new Uint8Array(N),s:new Float32Array(N)},
        S2={x:Float32Array.from(Fm.x),y:Float32Array.from(Fm.y),z:Float32Array.from(Fm.z),a:Float32Array.from(Fm.am),c:Uint8Array.from(Fm.col),s:Float32Array.from(Fm.sz)};
    function gauss(){return Math.sqrt(-2*Math.log(Math.max(1e-6,r())))*Math.cos(6.2832*r())}
    for(i=0;i<N;i++){mr=Math.max(mr,Math.hypot(S2.x[i],S2.y[i],S2.z[i]))}
    for(i=0;i<N;i++){
      rn[i]=Math.hypot(S2.x[i],S2.y[i],S2.z[i])/mr;
      /* 0: loose scattered dust */
      S0.x[i]=gauss()*S*.62;S0.y[i]=gauss()*S*.42;S0.z[i]=gauss()*S*.4;S0.a[i]=.3+.3*r();S0.c[i]=Math.floor(r()*16);S0.s[i]=.6+.5*r();
      /* 1: three axes with ticks, and a target ring at each end */
      var u=r(),ax=i%3,L=S*1.15,t=(r()*2-1)*L,jt=(r()-.5)*S*.012,px,py,pz,col=[.1,.45,.8][ax],am=.9,sz=.85;
      if(u<.7){px=ax===0?t:jt;py=ax===1?t*.75:jt;pz=ax===2?t:jt}
      else if(u<.86){var tk=Math.round((r()*2-1)*5)/5*L,off=(r()*2-1)*S*.05;px=ax===0?tk:off;py=ax===1?tk*.75:(ax===0?off:0);pz=ax===2?tk:(ax===0?0:off);am=.95;sz=.7}
      else{var sg=r()<.5?-1:1,an=r()*6.2832,rr=S*.1;var ex=ax===0?sg*L:0,ey=ax===1?sg*L*.75:0,ez=ax===2?sg*L:0;
        px=ex+(ax===0?0:Math.cos(an)*rr);py=ey+(ax===1?0:(ax===0?Math.cos(an)*rr:Math.sin(an)*rr));pz=ez+(ax===2?0:Math.sin(an)*rr);col=.95;am=1;sz=1.15}
      S1.x[i]=px;S1.y[i]=py;S1.z[i]=pz;S1.a[i]=am;S1.c[i]=i%11===0?16:rc(col);S1.s[i]=sz;
      /* 3: one bright point, and an arrow pointing out of it */
      var q=r();
      if(q<.78){var rr3=S*.05*Math.abs(gauss()),a3=r()*6.2832,b3=Math.acos(2*r()-1);S3.x[i]=rr3*Math.sin(b3)*Math.cos(a3);S3.y[i]=rr3*Math.sin(b3)*Math.sin(a3);S3.z[i]=rr3*Math.cos(b3);S3.a[i]=1;S3.c[i]=r()<.6?16:rc(.9);S3.s[i]=1.1}
      else{var k3=r();
        if(k3<.55){S3.x[i]=S*(.2+.8*r());S3.y[i]=(r()-.5)*S*.012;S3.z[i]=0}
        else{var hs=r()<.5?-1:1,tt=r();S3.x[i]=S*(1-.22*tt);S3.y[i]=hs*S*.16*tt;S3.z[i]=0}
        S3.a[i]=1;S3.c[i]=r()<.5?16:rc(.95);S3.s[i]=1}
    }
    Fm.hw={S:[S0,S1,S2,S3],rn:rn};
  }
  function dynHow(t){
    var Fm=F[5],hw=Fm&&Fm.hw;if(!hw)return;
    var p=howProg();
    window.__orbOn=1;
    if(RAIL===null)RAIL=$('#how .how-rail')||false;
    if(RAIL&&Math.abs(p/3-railP)>.0015){railP=p/3;RAIL.style.setProperty('--p',clamp(railP,0,1).toFixed(3))}
    var a=Math.min(2,Math.floor(p)),e=p-a,i,A=hw.S[a],B=hw.S[a+1],ee,w0=Math.max(0,1-p),X=Fm.x,Y=Fm.y,Z=Fm.z,AM=Fm.am,CO=Fm.col,SZ=Fm.sz,rad=a===1;
    e=e*e*(3-2*e);
    for(i=0;i<N;i++){
      ee=e<=0?0:clamp(e*1.8-(rad?hw.rn[i]:DL[i])*.8,0,1);ee=ee*ee*(3-2*ee);
      X[i]=lerp(A.x[i],B.x[i],ee);Y[i]=lerp(A.y[i],B.y[i],ee);Z[i]=lerp(A.z[i],B.z[i],ee);
      if(w0>0){X[i]+=Math.sin(t*.7+PH[i])*S*.05*w0;Y[i]+=Math.cos(t*.6+PH[i]*1.3)*S*.04*w0}
      AM[i]=lerp(A.a[i],B.a[i],ee);SZ[i]=lerp(A.s[i],B.s[i],ee);CO[i]=ee<.5?A.c[i]:B.c[i];
    }
    /* the wires: grow out of the core while building, pull back in while deciding */
    var g=clamp((p-1.35)/.7,0,1);g=g*g*(3-2*g);var c=clamp(p-2,0,1);c=c*c*(3-2*c);
    Fm.wsc=Math.max(.04,g*(1-.96*c));Fm.wal=g*(1-.85*c);
  }

  /* ----- scroll mapping ----- */
  function layout(){
    var sy=window.scrollY,k,a,b;ha=[];hb=[];
    TR=[];$$('main .card,main .hs-card,main h1,main h2,main .lead,main .big-p,main .q-code,main .tbl,main .callout,main .eyebrow,.hero-copy').forEach(function(e){var r=e.getBoundingClientRect();if(r.width>60&&r.height>12)TR.push([r.left-6,r.top+sy-6,r.right+6,r.bottom+sy+6])});
    var ok=true;
    for(k=0;k<K;k++){
      a=$('#'+A[k][0]);b=$('#'+A[k][1]);
      if(!a||!b){ok=false;break}
      var ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();
      ha.push(ra.top+sy+ra.height*.2);hb.push(Math.max(ra.top+sy+ra.height*.2,rb.bottom+sy-rb.height*.2));
    }
    if(ok&&F&&F.length)for(k=0;k<K;k++)if(F[k]&&F[k].anc){var bb=$('#gb-'+F[k].anc);if(bb){var rr=bb.getBoundingClientRect();if(rr.width>40){F[k].ay=rr.top+sy+rr.height/2;F[k].cx=rr.left+rr.width/2;ha[k]=Math.max(ha[k-1]||0,F[k].ay-H*.12);hb[k]=Math.max(ha[k],F[k].ay+H*.3);if(k>0)hb[k-1]=Math.min(ha[k],Math.max(hb[k-1],ha[k]-H*1.1))}}}
    if(!ok){
      ha=[];hb=[];var tot=Math.max(1,root.scrollHeight-H);
      for(k=0;k<K;k++){var y=H*.5+tot*k/(K-1);ha.push(y);hb.push(y)}
    }
  }
  function posOf(y){
    if(y<=hb[0])return 0;
    for(var k=0;k<K-1;k++){
      if(y<ha[k+1])return k+(y-hb[k])/Math.max(1,ha[k+1]-hb[k]);
      if(y<=hb[k+1])return k+1;
    }
    return K-1;
  }

  function capIsFree(){
    if(!capEl||!capEl.textContent)return true;
    var r=capEl.getBoundingClientRect(),y=(r.top+r.bottom)/2,pts=[r.left-6,r.left+r.width*.25,r.left+r.width*.5,r.left+r.width*.75,r.right+6],i,e;
    for(i=0;i<pts.length;i++){e=d.elementFromPoint(pts[i],y);if(e&&e!==capEl&&e.closest&&e.closest('.card,.hs-card,.tbl,.q-code,figure,table,.strip,p,h1,h2,h3,h4,li,button,a,input,select,.tab,.lb,.river,header,footer,label,canvas#tap'))return false}
    return true;
  }

  /* ----- render ----- */
  function frameDraw(t,dtp){
    if(!built)return;
    var kA=Math.floor(cp),u=cp-kA,e,i;
    if(kA>=K-1){kA=K-1;u=0}
    e=u*u*(3-2*u);if(e<.003)e=0;if(e>.997){kA=Math.min(K-1,kA+1);e=0}
    var f1=F[kA],f2=(e>0&&kA+1<K)?F[kA+1]:null,b0=BUF[0],b1=BUF[1];
    var tt=reduce?0:t+sBoost,sy0=window.scrollY,nVT=0,cursor=mx>-900&&fineP&&!reduce,hasR=ripples.length>0,bA=1+.4*Math.min(1,Math.abs(sv)),mcx=0,mcy=0;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    for(i=0;i<TR.length;i++){var tr0=TR[i];if(tr0[3]>sy0-40&&tr0[1]<sy0+H+40)TV[nVT++]=tr0}
    var shS=Math.sin(tt*1.2),shC=Math.cos(tt*1.2);
    var lit=howState.step>=0?howState.step%4:Math.floor(tt/1.8)%4;
    for(i=0;i<4;i++)LW[i]+=((i===lit?1:0)-LW[i])*(reduce?1:.06);
    proj(f1,tt,b0);if(f2){proj(f2,tt,b1);mcx=(f1.cx+f2.cx)/2;mcy=(cyOf(f1)+cyOf(f2))/2}
    if(f1.wires)drawWires(f1,tt,1-e);
    if(f2&&f2.wires)drawWires(f2,tt,e);
    var x,y,al,sz,dp,c,ee,sw,s,k,q,dx,dy,dd,kk,rx,ry,rd,ring,R2,th,cs,sn,ddx,ddy,sk=SK;
    for(i=0;i<N;i++){
      ee=e>0?clamp(e*1.8-DL[i]*.8,0,1):0;
      if(ee>0){
        ee=ee*ee*(3-2*ee);
        x=lerp(b0.x[i],b1.x[i],ee);y=lerp(b0.y[i],b1.y[i],ee);al=lerp(b0.a[i],b1.a[i],ee);s=lerp(b0.s[i],b1.s[i],ee);dp=lerp(b0.d[i],b1.d[i],ee);c=Math.round(lerp(b0.c[i],b1.c[i],ee));
        sw=Math.sin(ee*3.1416);
        th=sw*(DL[i]-.3)*1.1;cs=Math.cos(th);sn=Math.sin(th);ddx=x-mcx;ddy=y-mcy;x=mcx+ddx*cs-ddy*sn+JX[i]*sw;y=mcy+ddx*sn+ddy*cs+JY[i]*sw;
        s*=1+.35*sw;
      }else{x=b0.x[i];y=b0.y[i];al=b0.a[i];s=b0.s[i];dp=b0.d[i];c=b0.c[i]}
      al*=(.93+.07*(shS*PC[i]+shC*PS[i]))*bA;
      if(cursor){dx=mx-x;dy=my-y;dd=dx*dx+dy*dy;if(dd<22500){kk=1-Math.sqrt(dd)/150;kk*=kk*(3-2*kk);s*=1+kk*.65;al*=1+kk*.4;if(kk>.82)c=16}}
      if(hasR){for(q=0;q<ripples.length;q++){R2=ripples[q];rx=x-R2.x;ry=y-R2.y;rd=Math.sqrt(rx*rx+ry*ry)||1;ring=Math.max(0,1-Math.abs(rd-R2.t*8)/46)*Math.max(0,1-R2.t/80);if(ring>0){x+=rx/rd*ring*22;y+=ry/rd*ring*22;s*=1+ring*.7;al*=1+ring*.9;if(ring>.6)c=16}}}
      al*=LO+(1-LO)*dp;
      if(nVT){var Yp=y+sy0;for(k=0;k<nVT;k++){var tr=TV[k];if(x>tr[0]&&x<tr[2]&&Yp>tr[1]&&Yp<tr[3]){al*=.85;break}}}
      sz=BS*s*(.6+.7*dp);
      if(al<.03||sz<.4)continue;
      sz*=sk;
      ctx.globalAlpha=al>1?1:al;ctx.drawImage(SPR[c],x-sz*.5,y-sz*.5,sz,sz);
    }
    ctx.globalAlpha=1;
    if(hasR){for(q=0;q<ripples.length;q++)ripples[q].t++;ripples=ripples.filter(function(r){return r.t<80})}
    if(capEl){
      var ci=Math.max(1,Math.min(K-1,Math.round(cp))),want=(cp>.6&&Math.abs(cp-ci)<.3&&F[ci])?(F[ci].cap||''):'';
      if(want&&capTxt!==want)capEl.textContent=want;
      if(++capN%10===0||want!==capTxt){capFree=capIsFree()}
      var show=want&&capFree;
      if(show!==capShown||want!==capTxt){capShown=show;capTxt=want;capEl.classList.toggle('on',!!show)}
    }
  }
  function frame(ts){
    raf=requestAnimationFrame(frame);
    /* nothing is scrolling, hovering or settling: the slow idle drift only needs 30 fps */
    if(window.scrollY===lastSY&&!mxMoved&&Math.abs(sv)<.02&&Math.abs(tp-cp)<.0008&&!ripples.length&&burst<.02&&Math.abs(spinV)<.06&&(hover<.02||hover>.98)&&(idleF^=1))return;
    var t0=perfOn?performance.now():0,dt=Math.min(.05,(ts-last)/1000);last=ts;fdt=dt;
    var sy=window.scrollY,oc=cp;
    tp=posOf(sy+H*.5);
    cp+=(tp-cp)*(1-Math.exp(-dt*4.2));if(Math.abs(tp-cp)<.0004)cp=tp;
    var vel=(sy-lastSY)/Math.max(dt,.001),tg=Math.max(-3,Math.min(3,vel/700));sv+=(tg-sv)*(1-Math.exp(-dt*(Math.abs(tg)>Math.abs(sv)?12:3.3)));sBoost+=sv*dt*2.4;
    var cur=mx>-900&&fineP;
    hover+=((cur?1:0)-hover)*(1-Math.exp(-dt*4));
    gyaw+=((cur?(mx/W-.5)*1.1:0)-gyaw)*(1-Math.exp(-dt*3.2));gpit+=((cur?(my/H-.5)*.8:0)-gpit)*(1-Math.exp(-dt*3.2));
    if(cur&&pmx>-900){var pdx=mx-pmx,pdy=my-pmy;spinV+=clamp(pdx,-80,80)*.03;pspd+=(Math.min(1,Math.hypot(pdx,pdy)/40)-pspd)*.2}else pspd*=Math.exp(-dt*3);
    pmx=cur?mx:-999;pmy=my;
    spinV+=sv*dt*3.2;spinV=clamp(spinV,-7,7);spinV*=Math.exp(-dt*1.7);spinA+=spinV*dt;
    strN+=(Math.min(1,Math.abs(sv)/2.4)-strN)*(1-Math.exp(-dt*(Math.abs(sv)/2.4>strN?10:2.6)));
    NT+=dt*(1+6*Math.min(1,Math.abs(sv)/2));burst*=Math.exp(-dt*2.4);
    var busy=true;
    lastSY=sy;
    dirty=false;mxMoved=false;
    if(built){if(Math.abs(cp-1)<1.02)dynPeek(ts/1000);if(Math.abs(cp-5)<1.02)dynHow(ts/1000)}
    frameDraw(ts/1000,dt);
    if(perfOn){window.__dust.ms.push(+(performance.now()-t0).toFixed(2));if(window.__dust.ms.length>600)window.__dust.ms.shift()}
  }

  /* ----- build and boot ----- */
  function size(){
    W=root.clientWidth||innerWidth;H=innerHeight;dpr=Math.min(window.devicePixelRatio||1,1.5);
    cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
    var lowEnd=(navigator.hardwareConcurrency||8)<=4||((window.devicePixelRatio||1)>=2&&W*H>1900000&&(navigator.hardwareConcurrency||8)<=8);
    N=W<=860?2200:(lowEnd?4200:5600);q1=Math.sqrt(N/4000);BS=W>860?4.0:3.8;
  }
  function build(done){
    if(building)return;building=true;
    var go=function(){
      size();var r=rng(11),i;
      PH=new Float32Array(N);DL=new Float32Array(N);JX=new Float32Array(N);JY=new Float32Array(N);ONES=new Float32Array(N).fill(1);
      PS=new Float32Array(N);PC=new Float32Array(N);
      for(i=0;i<N;i++){PH[i]=r()*6.2832;PS[i]=Math.sin(PH[i]);PC[i]=Math.cos(PH[i]);DL[i]=r();var an=r()*6.2832,rad=(.4+.6*r())*Math.min(W,H)*.09;JX[i]=Math.cos(an)*rad;JY[i]=Math.sin(an)*rad}
      for(i=0;i<2;i++)BUF[i]={x:new Float32Array(N),y:new Float32Array(N),d:new Float32Array(N),a:new Float32Array(N),s:new Float32Array(N),c:new Uint8Array(N)};
      buildDirs();buildSprites();buildForms();
      built=true;building=false;dirty=true;if(done)done();
    };
    if(window.requestIdleCallback)requestIdleCallback(go,{timeout:400});else setTimeout(go,30);
  }
  function start(){
    layout();
    if(reduce){
      var rq=0;function rs(){rq=0;layout();cp=tp=posOf(window.scrollY+H*.5);last=0;frameDraw(0,0)}
      rs();addEventListener('scroll',function(){if(!rq)rq=requestAnimationFrame(rs)},{passive:true});
      d.addEventListener('themechange',function(){buildSprites();rs()});
    }else{
      cp=tp=posOf(window.scrollY+H*.5);last=performance.now();
      raf=requestAnimationFrame(frame);
      d.addEventListener('visibilitychange',function(){
        if(d.hidden){cancelAnimationFrame(raf);raf=0}
        else if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}
      });
      if(fine)d.addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY;mxMoved=true},{passive:true});
      d.addEventListener('pointerleave',function(){mx=my=-999;mxMoved=true});
      d.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('a,button,input,select,.river,.lb,canvas#tap'))return;ripples.push({x:e.clientX,y:e.clientY,t:0});burst=1;spinV+=(Math.random()<.5?-1:1)*2.4;dirty=true});
      d.addEventListener('themechange',function(){buildSprites();dirty=true});
    }
  }
  size();
  build(start);
  var rt=0,lw=W,lh=H;
  addEventListener('resize',function(){
    clearTimeout(rt);
    rt=setTimeout(function(){
      var w=root.clientWidth||innerWidth,h=innerHeight;
      if(w===lw&&Math.abs(h-lh)<120){layout();dirty=true;return}
      lw=w;lh=h;built=false;build(function(){layout();dirty=true;if(reduce){cp=tp=posOf(window.scrollY+H*.5);last=0;frameDraw(0,0)}});
    },200);
  });
  var lt=0;
  if(window.ResizeObserver)new ResizeObserver(function(){clearTimeout(lt);lt=setTimeout(function(){layout();dirty=true},120)}).observe($('#main')||d.body);
  addEventListener('load',function(){layout();if(d.fonts&&d.fonts.ready)d.fonts.ready.then(layout)});
})();

/* ---------- Data or hunch? ---------- */
(function(){
  var dataEl=$('#g-data'),game=$('#game');
  if(!dataEl||!game)return;
  var data;try{data=JSON.parse(dataEl.textContent)}catch(e){return}
  var ROUNDS=12,MIX={p:6,m:3,t:3};
  var flip=$('#g-flip'),front=$('#g-front'),back=$('#g-back'),stage=$('#g-stage'),res=$('#g-result'),box=$('#g-choices');
  var roundEl=$('#g-round'),scoreEl=$('#g-score'),barEl=$('#g-bar'),liveEl=$('#g-live'),nextBtn=$('#g-next');
  var queue=[],i=0,score=0,answered=0,cur=null,locked=false;
  var ANS={
    a:{x:[10,8,13,9,11,14,6,4,12,7,5],y:[8.04,6.95,7.58,8.81,8.33,9.96,7.24,4.26,10.84,4.82,5.68]},
    b:{x:[10,8,13,9,11,14,6,4,12,7,5],y:[9.14,8.14,8.74,8.77,9.26,8.10,6.13,3.10,9.13,7.26,4.74]},
    c:{x:[10,8,13,9,11,14,6,4,12,7,5],y:[7.46,6.77,12.74,7.11,7.81,8.84,6.08,5.39,8.15,6.42,5.73]},
    d:{x:[8,8,8,8,8,8,8,19,8,8,8],y:[6.58,5.76,7.71,8.84,8.47,7.04,5.25,12.50,5.56,7.91,6.89]}
  };
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function shuffle(a){for(var k=a.length-1;k>0;k--){var j=Math.floor(Math.random()*(k+1)),t=a[k];a[k]=a[j];a[j]=t}return a}
  function pick(){
    var out=[];
    ['p','m','t'].forEach(function(k){out=out.concat(shuffle(data.filter(function(q){return q.k===k})).slice(0,MIX[k]))});
    return shuffle(out);
  }
  function start(){queue=pick();i=0;score=0;answered=0;res.hidden=true;stage.hidden=false;render()}
  function setInert(el,v){if(v){el.setAttribute('inert','');el.setAttribute('aria-hidden','true')}else{el.removeAttribute('inert');el.removeAttribute('aria-hidden')}}
  var CAT={p:'From my projects',m:'Media vs reality',t:'Thought experiment'};
  function render(){
    cur=queue[i];locked=false;
    var ch=shuffle(cur.c.map(function(t,k){return{t:t,ok:k===0}}));cur.sh=ch;
    flip.classList.remove('flipped');setInert(front,false);setInert(back,true);
    $('#g-cat').textContent=CAT[cur.k];$('#g-head').textContent=cur.q;
    box.innerHTML='';
    ch.forEach(function(c,k){
      var b=d.createElement('button');b.type='button';b.className='g-choice';
      b.innerHTML='<span class="g-k" aria-hidden="true">'+(k+1)+'</span><span>'+esc(c.t)+'</span>';
      b.addEventListener('click',function(){answer(k)});box.appendChild(b);
    });
    roundEl.textContent=i+1;scoreEl.textContent=score+' / '+answered;barEl.style.width=(i/ROUNDS*100)+'%';
  }
  function bars(ch){
    var n=ch.v.length,mx=Math.max.apply(null,ch.v),W=300,gp=n>2?10:40,bw=(W-gp*(n+1))/n,h='<svg class="pc" viewBox="0 0 300 140" role="img" aria-label="'+esc(ch.cap+': '+ch.l.map(function(l,k){return l+' '+ch.v[k]+ch.u}).join(', '))+'"><line class="gl" x1="0" y1="104" x2="300" y2="104"/>';
    ch.v.forEach(function(v,k){
      var bh=v/mx*80,x=gp+k*(bw+gp);
      h+='<rect class="b'+(k===n-1&&n===2?'':' m')+'" style="--i:'+(k+2)+'" x="'+x.toFixed(1)+'" y="'+(104-bh).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+bh.toFixed(1)+'" rx="2"/><text class="fi" style="--i:'+(k+2)+'" x="'+(x+bw/2).toFixed(1)+'" y="'+(98-bh).toFixed(1)+'" text-anchor="middle">'+v+ch.u+'</text><text class="k" x="'+(x+bw/2).toFixed(1)+'" y="120" text-anchor="middle">'+esc(ch.l[k])+'</text>';
    });
    return h+'</svg>';
  }
  function stack(ch){
    var x=10,W=280,h='<svg class="pc" viewBox="0 0 300 130" role="img" aria-label="'+esc(ch.cap+': '+ch.l.map(function(l,k){return l+' '+ch.v[k]}).join(', ')+' of '+ch.tot)+'">';
    ch.v.forEach(function(v,k){
      var w=v/ch.tot*W;
      h+='<rect class="b h'+(k?' d':'')+'" style="--i:'+k+'" x="'+x.toFixed(1)+'" y="20" width="'+Math.max(w,2).toFixed(1)+'" height="30" rx="2"/>';
      x+=w;
    });
    ch.l.forEach(function(l,k){h+='<text class="'+(k?'k':'')+' fi" style="--i:'+(k+2)+'" x="10" y="'+(78+k*18)+'">'+esc(l)+' '+esc(ch.txt[k])+'</text>'});
    return h+'</svg>';
  }
  function quartet(ch){
    var h='<div class="q4" role="img" aria-label="'+esc(ch.cap)+'">';
    ['a','b','c','d'].forEach(function(k,n){
      var D=ANS[k],s='<svg class="pc" viewBox="0 0 80 64"><rect class="box" x="1" y="1" width="78" height="62" rx="4"/>';
      D.x.forEach(function(x,j){s+='<circle class="pt fi" style="--i:'+(n+2)+'" cx="'+(6+x/20*68).toFixed(1)+'" cy="'+(58-(D.y[j]-2)/13*52).toFixed(1)+'" r="2"/>'});
      h+=s+'</svg>';
    });
    return h+'</div>';
  }
  function viz(q){
    var c=q.ch,h='';
    if(c){h=c.t==='bars'?bars(c):c.t==='stack'?stack(c):quartet(c);h='<figure class="chart">'+h+'<figcaption>'+esc(c.cap)+'</figcaption></figure>'}
    else h='<p class="g-big">'+esc(q.big)+'</p>';
    return h;
  }
  function srcHtml(q){
    var s=q.src;
    if(!s.href)return'<span class="mono-note">Source: '+esc(s.label)+'</span>';
    if(s.ext)return'<a class="link" href="'+esc(s.href)+'" target="_blank" rel="noopener">Source: '+esc(s.label)+' <svg class="ic" aria-hidden="true"><use href="#i-ext"/></svg></a>';
    return'<a class="link" href="'+esc(s.href)+'">Source: '+esc(s.label)+'</a>';
  }
  function answer(k){
    if(locked)return;locked=true;
    var ch=cur.sh[k],ok=ch.ok;
    answered++;if(ok)score++;
    $('#g-truth').innerHTML=ok?'<em>Right.</em> You went with the data.':'<em>Not quite.</em> The data says: '+esc(cur.c[0]);
    $('#g-why').textContent=cur.r;
    $('#g-viz').innerHTML=viz(cur);$('#g-src').innerHTML=srcHtml(cur);
    scoreEl.textContent=score+' / '+answered;
    nextBtn.textContent=i===ROUNDS-1?'See result':'Next';
    setInert(front,true);setInert(back,false);flip.classList.add('flipped');
    if(liveEl)liveEl.textContent=(ok?'Right. ':'Not quite. The answer is '+cur.c[0]+'. ')+cur.r+' Score '+score+' of '+answered+'.';
    setTimeout(function(){nextBtn.focus({preventScroll:true})},reduce?0:450);
  }
  function inView(){var r=game.getBoundingClientRect();return r.top<innerHeight*.8&&r.bottom>innerHeight*.2}
  d.addEventListener('keydown',function(e){
    if(e.altKey||e.ctrlKey||e.metaKey||!inView())return;
    var t=e.target,tag=t&&t.tagName;if(tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA')return;
    if(!locked&&!stage.hidden&&/^[123]$/.test(e.key)){var k=+e.key-1;if(k<cur.sh.length){e.preventDefault();answer(k)}}
    else if(e.key==='Enter'&&locked&&tag!=='BUTTON'&&tag!=='A'){e.preventDefault();nextBtn.click()}
  });
  nextBtn.addEventListener('click',function(){
    i++;
    if(i>=ROUNDS){
      stage.hidden=true;res.hidden=false;barEl.style.width='100%';
      $('#g-final').innerHTML='You trusted data <em>'+score+'</em>/'+ROUNDS+' times.';
      $('#g-final2').textContent=score>=10?'You check the numbers before the story.':score>=6?'About half and half, which is how most of us do on these.':'Hunches are loud. That is exactly why the data matters.';
      if(liveEl)liveEl.textContent='Finished. You trusted data '+score+'/'+ROUNDS+' times.';
      $('#g-again').focus({preventScroll:true});
    }else render();
  });
  $('#g-again').addEventListener('click',start);
  start();
})();

/* ---------- Query my career ---------- */
(function(){
  if(!$('#query-app'))return;
  var C=window.CAREER||{},ROLES=C.ROLES||[],METRICS=C.METRICS||[],PROJECTS=C.PROJECTS||[],RT=C.RT||{},PT=C.PT||{};
  var TOOLS=[],byRole={},byProj={};
  Object.keys(RT).forEach(function(k){byRole[k]=RT[k];RT[k].forEach(function(t){TOOLS.push({tool:t,role_id:+k,project_id:null})})});
  Object.keys(PT).forEach(function(k){byProj[k]=PT[k];PT[k].forEach(function(t){TOOLS.push({tool:t,role_id:null,project_id:+k})})});
  function roleById(id){return ROLES.filter(function(r){return r.id===id})[0]}
  /* the "work" view used by the builder: roles plus projects that are not already a role */
  var WORK=ROLES.map(function(r){return{name:r.org,what:r.title,kind:'role',family:r.family,industry:r.industry,start:r.start,tools:byRole[r.id]||[]}})
    .concat(PROJECTS.filter(function(p){return p.role_id===null}).map(function(p){return{name:p.name,what:p.headline,kind:'project',family:p.family,industry:p.domain,start:null,tools:byProj[p.id]||[]}}));

  function sortBy(a,f,desc){return a.slice().sort(function(x,y){var u=f(x),v=f(y);return(u<v?-1:u>v?1:0)*(desc?-1:1)})}
  function countBy(rows,f){var m={},o=[];rows.forEach(function(r){var k=f(r);if(!(k in m)){m[k]=0;o.push(k)}m[k]++});return o.map(function(k){return{k:k,n:m[k]}})}
  function fmt(m){return m.unit==='%'?m.value+'%':m.value+' '+m.unit}
  function bars(items){return{kind:'bars',items:items}}
  function table(cols,rows){return{kind:'table',cols:cols,rows:rows}}

  /* two separate groups: Experience (roles) and Selected work (projects); tools and industry are tagged on each */
  function per(r){return r.start+' - '+(r.end||'now')}
  var G_EXP=ROLES.map(function(r){return{name:r.org,what:r.title,per:per(r),tools:byRole[r.id]||[],industry:r.industry,start:r.start}}).sort(function(a,b){return a.start<b.start?1:-1});
  var G_PRJ=PROJECTS.map(function(p){return{name:p.name,what:p.headline,tools:p.tools||[],industry:p.industry}});
  var tcount={},TOOLF=[],INDF=[];
  G_EXP.concat(G_PRJ).forEach(function(x){x.tools.forEach(function(t){tcount[t]=(tcount[t]||0)+1});if(INDF.indexOf(window.__indG(x.industry))<0)INDF.push(window.__indG(x.industry))});
  TOOLF=Object.keys(tcount).filter(function(t){return tcount[t]>=2}).sort(function(a,b){return tcount[b]-tcount[a]||(a<b?-1:1)});
  var flt={tool:'',ind:''};
  function matchG(x){return(!flt.tool||x.tools.indexOf(flt.tool)>-1)&&(!flt.ind||window.__indG(x.industry)===flt.ind)}
  function groupSql(){
    var w=[];if(flt.tool)w.push("'"+flt.tool+"' = ANY(tools)");if(flt.ind)w.push("industry_group = '"+flt.ind+"'");
    var L=['SELECT grp, name, what','FROM work'];w.forEach(function(x,i){L.push((i?'  AND ':'WHERE ')+x)});
    L.push('ORDER BY grp, start DESC NULLS LAST;');return L;
  }
  function runGroups(){
    var e=G_EXP.filter(matchG),p=G_PRJ.filter(matchG);
    return{kind:'groups',exp:e,prj:p};
  }
  var mode='groups';
  var code=$('#q-sql'),out=$('#q-out'),badge=$('#q-count'),liveEl=$('#q-live'),ttl=$('#q-title');
  var typing=0;
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
  var KWR='SELECT|FROM|WHERE|AND|OR|IN|ANY|ARRAY|ORDER|BY|DESC|ASC|LIMIT|JOIN|ON|GROUP_CONCAT|GROUP|COUNT|AS|DISTINCT|UNION|ALL|LIKE|IS|NOT|NULL|NULLS|LAST';
  var HLRE=new RegExp("('[^']*'?)|(--[^\\n]*)|\\b("+KWR+")\\b|\\b(\\d+(?:\\.\\d+)?)\\b",'g');
  function hl(s){
    return esc(s).replace(HLRE,function(m,str,cm,kw,num){
      return str?'<span class="s">'+str+'</span>':cm?'<span class="c">'+cm+'</span>':kw?'<span class="k">'+kw+'</span>':'<span class="n">'+num+'</span>';
    });
  }
  function nrows(res){return res.kind==='bars'?res.items.length:res.kind==='groups'?res.exp.length+res.prj.length:res.rows.length}
  function countText(res){if(res.kind!=='groups'){var n=nrows(res);return n+(n===1?' row':' rows')}var a=res.exp.length,b=res.prj.length;return a+(a===1?' role':' roles')+', '+b+(b===1?' project':' projects')}
  function show(lines,n){
    clearInterval(typing);
    var text=lines.join('\n'),tail='\n-- '+(mode==='groups'?countText(runGroups()):n+(n===1?' row':' rows'));
    if(reduce){code.innerHTML=hl(text+tail);return}
    var k=0,step=Math.max(3,Math.ceil(text.length/50));
    typing=setInterval(function(){
      k=Math.min(text.length,k+step);
      code.innerHTML=hl(text.slice(0,k))+(k<text.length?'<span class="cur"></span>':hl(tail));
      if(k>=text.length)clearInterval(typing);
    },16);
  }
  function paint(res,title){
    out.innerHTML='';
    if(res.kind==='groups'){
      function grp(label,rows,cols,fn){
        var h='<div class="q-grp"><p class="q-gh">'+esc(label)+' <span>('+rows.length+')</span></p>';
        if(!rows.length)h+='<p class="mono-note q-none">No matches in this group.</p>';
        else{h+='<div class="tbl"><table><caption class="sr">'+esc(label)+'</caption><thead><tr>'+cols.map(function(c){return'<th scope="col">'+esc(c)+'</th>'}).join('')+'</tr></thead><tbody>'+rows.map(function(r,i){return'<tr style="--r:'+Math.min(i,12)+'">'+fn(r)+'</tr>'}).join('')+'</tbody></table></div>'}
        return h+'</div>';
      }
      out.innerHTML=grp('Experience',res.exp,['org','role','period','industry'],function(r){return'<td><strong>'+esc(r.name)+'</strong></td><td>'+esc(r.what)+'</td><td>'+esc(r.per)+'</td><td>'+esc(r.industry)+'</td>'})+grp('Selected work',res.prj,['project','headline','industry'],function(r){return'<td><strong>'+esc(r.name)+'</strong></td><td>'+esc(r.what)+'</td><td>'+esc(r.industry)+'</td>'});
      return;
    }
    if(res.kind==='bars'){
      var mx=Math.max.apply(null,res.items.map(function(i){return i.v}).concat([1])),ol=d.createElement('ol');ol.className='q-bars';ol.setAttribute('aria-label',title);
      res.items.forEach(function(it,i){
        var li=d.createElement('li');li.style.setProperty('--r',i);
        li.innerHTML='<span class="ql">'+esc(it.l)+(it.s?'<small>'+esc(it.s)+'</small>':'')+'</span><span class="qt" aria-hidden="true"><i data-w="'+(it.v/mx*100).toFixed(1)+'"></i></span><span class="qv">'+esc(it.t)+'</span>';
        ol.appendChild(li);
      });
      out.appendChild(ol);
      var fills=$$('i',ol);
      if(reduce)fills.forEach(function(f){f.style.setProperty('--w',f.dataset.w+'%')});
      else requestAnimationFrame(function(){requestAnimationFrame(function(){fills.forEach(function(f){f.style.setProperty('--w',f.dataset.w+'%')})})});
    }else{
      var wrap=d.createElement('div');wrap.className='tbl';
      var h='<table><caption class="sr">'+esc(title)+'</caption><thead><tr>'+res.cols.map(function(c){return'<th scope="col">'+esc(c)+'</th>'}).join('')+'</tr></thead><tbody>';
      if(!res.rows.length)h+='<tr><td class="nr" colspan="'+res.cols.length+'">0 rows. Try removing a filter.</td></tr>';
      res.rows.forEach(function(r,i){
        h+='<tr style="--r:'+Math.min(i,12)+'">'+r.map(function(c,j){return j===0?'<td><strong>'+esc(c)+'</strong></td>':'<td>'+esc(c)+'</td>'}).join('')+'</tr>';
      });
      wrap.innerHTML=h+'</tbody></table>';out.appendChild(wrap);
    }
  }
  function render(animate){
    var res,lines,title;
    {res=runGroups();lines=groupSql();title=(flt.tool||flt.ind)?'Matching '+[flt.tool,flt.ind].filter(Boolean).join(' and '):'Experience and selected work'}
    var n=nrows(res),ct=countText(res);
    if(animate!==false)show(lines,n);else{clearInterval(typing);code.innerHTML=hl(lines.join('\n')+'\n-- '+ct)}
    paint(res,title);
    badge.textContent=ct;
    ttl.textContent=title;
    liveEl.textContent=title+': '+ct;
  }
  window.__qRender=function(t,i){flt.tool=t||'';flt.ind=i||'';render(true)};
  render(false);
  if(hasIO&&!reduce){
    var qo=new IntersectionObserver(function(es){if(es[0].isIntersecting){qo.disconnect();render(true)}},{threshold:.5});
    qo.observe(code);
  }
})();

/* ---------- off the clock: spring in, type the line, micro-animate the icon ---------- */
(function(){
  var cards=$$('#off-clock .oc');if(!cards.length)return;
  var small=window.matchMedia&&matchMedia('(max-width:640px)').matches;
  function prep(c){
    var p=$('.oc-l',c);if(!p||c._w)return;
    var words=p.textContent.split(/\s+/).filter(Boolean);
    p.textContent='';
    c._w=words.map(function(w,i){var s=d.createElement('span');s.className='w';s.textContent=w;p.appendChild(s);if(i<words.length-1)p.appendChild(d.createTextNode(' '));return s});
    c.classList.add('typing');if(small||p.textContent.length>90)c.classList.add('fu');
    $$('.oc-fields span',c).forEach(function(f){f.style.setProperty('--n',Math.max(4,f.textContent.length))});
  }
  function type(c,delay){
    var fu=c.classList.contains('fu'),t=delay;
    c._w.forEach(function(w){setTimeout(function(){w.classList.add('on')},t);t+=fu?45:w.textContent.length*25+25});
    $$('.oc-fields span',c).forEach(function(f,k){setTimeout(function(){f.classList.add('on')},t+250+k*420)});
  }
  if(!hasIO){cards.forEach(function(c){c.classList.add('in','vis')});return}
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      var c=e.target;
      if(e.isIntersecting){
        c.classList.add('vis');
        if(!c._done){c._done=1;c.classList.add('in');
          if(reduce)return;
          prep(c);type(c,(+c.style.getPropertyValue('--i')||0)*90+420);
        }
      }else c.classList.remove('vis');
    });
  },{threshold:.35});
  cards.forEach(function(c){io.observe(c)});
})();

/* ---------- river page-map: a sumi-e brush river, stones, and a living procedural koi ---------- */
(function(){
  var nav=$('#river'),riv=$('#riv'),st=$('#stones'),rcv=$('#river-cv'),kcv=$('#koi-cv');
  if(!nav||!riv||!riv.getTotalLength||!rcv||!kcv)return;
  var IDS=[['top','Intro'],['peek','Tapestry'],['bring','Impact'],['experience','Experience'],['projects','Projects'],['how','How I work'],['about','About'],['play','Quiz'],['beyond','Beyond'],['contact','Contact']];
  var secs=IDS.map(function(i){return $('#'+i[0])}),L=riv.getTotalLength(),n=IDS.length,tops=[],NS='http://www.w3.org/2000/svg';
  var rg=rcv.getContext('2d'),kg=kcv.getContext('2d'),cw=0,ch=0,sc=1,ox=0,oy=0,dpr=1,pts=[];
  IDS.forEach(function(it,i){
    var pt=riv.getPointAtLength(L*i/(n-1)),g=d.createElementNS(NS,'g');
    g.setAttribute('class','stone');g.setAttribute('tabindex','0');g.setAttribute('role','link');g.setAttribute('aria-label','Go to '+it[1]);
    g.innerHTML='<circle cx="'+pt.x+'" cy="'+pt.y+'" r="5"/><circle class="hit" cx="'+pt.x+'" cy="'+pt.y+'" r="13"/><text x="'+(pt.x+14)+'" y="'+(pt.y+4)+'" text-anchor="start">'+it[1]+'</text>';
    function go(){var e=secs[i];if(e)e.scrollIntoView({behavior:behavior,block:'start'})}
    g.addEventListener('click',go);
    g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
    st.appendChild(g);
  });
  function hash(x,y){var h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return(((h^(h>>>16))>>>0)/4294967295)}
  function vn(x){var xi=Math.floor(x),xf=x-xi,u=xf*xf*(3-2*xf);return hash(xi,7)*(1-u)+hash(xi+1,7)*u}
  function css(v){return getComputedStyle(root).getPropertyValue(v).trim()}
  function geom(){
    var r=nav.getBoundingClientRect();cw=r.width;ch=r.height;dpr=Math.min(window.devicePixelRatio||1,2);
    [rcv,kcv].forEach(function(c){c.width=Math.round(cw*dpr);c.height=Math.round(ch*dpr)});
    sc=Math.min(cw/96,ch/640);ox=(cw-96*sc)/2;oy=(ch-640*sc)/2;
    pts=[];for(var i=0;i<=260;i++){var p=riv.getPointAtLength(L*i/260);pts.push([ox+p.x*sc,oy+p.y*sc])}
  }
  /* sumi-e: varying-width ink stroke, dry-brush streaks, current lines and splatter */
  function drawRiver(){
    if(!cw)return;var g=rg,light=isLight(),i,N=pts.length;
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,cw,ch);
    var wd=[];for(i=0;i<N;i++){var t=i/(N-1);wd.push((7.5+4.5*Math.sin(t*11+1)+3*vn(t*9))*sc*.95*Math.min(1,Math.pow(Math.sin(Math.PI*Math.min(.999,Math.max(.001,t))),.32)))}
    function nrm(i){var a=pts[Math.max(0,i-1)],b=pts[Math.min(N-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l]}
    var grad=g.createLinearGradient(0,0,0,ch);
    if(light){grad.addColorStop(0,'rgba(47,111,122,.55)');grad.addColorStop(1,'rgba(22,50,74,.78)')}else{grad.addColorStop(0,'rgba(79,163,165,.5)');grad.addColorStop(1,'rgba(30,76,104,.72)')}
    /* soft wash */
    g.lineCap='round';g.lineJoin='round';
    g.strokeStyle=light?'rgba(47,111,122,.12)':'rgba(79,163,165,.12)';g.lineWidth=26*sc;g.beginPath();pts.forEach(function(p,i){if(i)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1])});g.stroke();
    /* main ink body */
    g.fillStyle=grad;g.beginPath();
    for(i=0;i<N;i++){var nn=nrm(i),w=wd[i];if(i)g.lineTo(pts[i][0]+nn[0]*w,pts[i][1]+nn[1]*w);else g.moveTo(pts[i][0]+nn[0]*w,pts[i][1]+nn[1]*w)}
    for(i=N-1;i>=0;i--){var n2=nrm(i),w2=wd[i];g.lineTo(pts[i][0]-n2[0]*w2,pts[i][1]-n2[1]*w2)}
    g.closePath();g.fill();
    /* dry-brush streaks near the edges, broken with dashes */
    var ink=light?'20,33,43':'239,226,196',tealc=light?'22,50,74':'79,163,165';
    for(var k=0;k<9;k++){
      var off=(k/8*2-1)*.92;g.setLineDash([3+hash(k,1)*14,2+hash(k,2)*10]);g.lineDashOffset=hash(k,3)*40;
      g.strokeStyle='rgba('+(k%3===0?ink:tealc)+','+(.16+hash(k,4)*.26).toFixed(2)+')';g.lineWidth=(.6+hash(k,5)*1.2)*sc;g.beginPath();
      for(i=0;i<N;i++){var q=nrm(i),w3=wd[i]*off+Math.sin(i*.35+k)*.7*sc;if(i)g.lineTo(pts[i][0]+q[0]*w3,pts[i][1]+q[1]*w3);else g.moveTo(pts[i][0]+q[0]*w3,pts[i][1]+q[1]*w3)}
      g.stroke();
    }
    g.setLineDash([]);
    /* faint current lines */
    g.strokeStyle='rgba('+ink+',.22)';g.lineWidth=.8*sc;g.setLineDash([2*sc,9*sc]);
    [-.35,.3].forEach(function(off){g.beginPath();for(i=0;i<N;i++){var q=nrm(i),w4=wd[i]*off;if(i)g.lineTo(pts[i][0]+q[0]*w4,pts[i][1]+q[1]*w4);else g.moveTo(pts[i][0]+q[0]*w4,pts[i][1]+q[1]*w4)}g.stroke()});
    g.setLineDash([]);
    /* ink splatter */
    g.fillStyle='rgba('+ink+',.4)';
    for(i=0;i<16;i++){var pi=Math.floor(hash(i,9)*(N-1)),q2=nrm(pi),side=hash(i,10)<.5?-1:1,dist=wd[pi]+(3+hash(i,11)*13)*sc;g.beginPath();g.arc(pts[pi][0]+q2[0]*dist*side,pts[pi][1]+q2[1]*dist*side,(.6+hash(i,12)*1.8)*sc,0,7);g.fill()}
  }
  /* the koi */
  var kpos=0,kang=Math.PI/2,kph=0,lastY=-1,vel=0,tNow=0,raf=0,scrolled=0,dirUp=false,running=false;
  function measure(){tops=secs.map(function(e){return e?e.getBoundingClientRect().top+scrollY:0})}
  function tOf(){
    var y=scrollY+innerHeight*.35,i=0;
    for(var k=0;k<n-1;k++)if(y>=tops[k])i=k;
    var a=tops[i],b=tops[i+1]||a+1;return Math.max(0,Math.min(n-1,i+(y-a)/Math.max(1,b-a)));
  }
  function posAt(f){var x=Math.max(0,Math.min(1,f))*(pts.length-1),i=Math.min(pts.length-2,Math.floor(x)),t=x-i;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*t,pts[i][1]+(pts[i+1][1]-pts[i][1])*t,Math.atan2(pts[i+1][1]-pts[i][1],pts[i+1][0]-pts[i][0])]}
  function angDiff(a,b){var d2=b-a;while(d2>Math.PI)d2-=2*Math.PI;while(d2<-Math.PI)d2+=2*Math.PI;return d2}
  var lastT=0;
  function frame(ts){
    raf=0;if(!pts.length)return;
    var dt=Math.min(.05,(ts-lastT)/1000||.016);lastT=ts;tNow=ts/1000;
    var t=tOf(),target=t/(n-1),prev=kpos;
    kpos+=(target-kpos)*(reduce?1:1-Math.exp(-dt*7));
    var v=(kpos-prev)/Math.max(dt,.001);vel+=(Math.abs(v)-vel)*(1-Math.exp(-dt*8));
    if(Math.abs(v)>.004)dirUp=v<0;
    var p=posAt(kpos),want=dirUp&&vel>.02?p[2]+Math.PI:p[2];
    kang+=angDiff(kang,want)*(reduce?1:1-Math.exp(-dt*5));
    kph+=dt*(reduce?0:(1.6+Math.min(9,vel*70)));
    var amp=reduce?.7:.5+Math.min(.55,vel*5.5),len=60*sc,idle=reduce?0:Math.sin(tNow*.6)*1.4*sc;
    var g=kg;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,cw,ch);
    var nx=-Math.sin(p[2]),ny=Math.cos(p[2]);
    Koi.draw(g,{x:p[0]+nx*idle+Math.cos(kang)*len*.5,y:p[1]+ny*idle+Math.sin(kang)*len*.5,ang:kang,len:len,phase:reduce?.9:kph,amp:amp,light:isLight()});
    var idx=Math.round(t);[].forEach.call(st.children,function(gg,i){gg.classList.toggle('on',i===idx)});
    var moving=Math.abs(target-kpos)>.0004;
    if(!reduce&&running&&!d.hidden)raf=requestAnimationFrame(frame);
    else if(reduce&&moving)raf=requestAnimationFrame(frame);
  }
  function kick(){if(!raf&&nav.offsetParent!==undefined)raf=requestAnimationFrame(frame)}
  function visible(){return getComputedStyle(nav).display!=='none'}
  function setup(){if(!visible())return;geom();measure();drawRiver();running=true;kick()}
  addEventListener('scroll',function(){if(visible()){if(!running){running=true}kick()}},{passive:true});
  addEventListener('resize',function(){setup()});
  addEventListener('load',function(){setup()});
  d.addEventListener('themechange',function(){drawRiver();kick()});
  d.addEventListener('visibilitychange',function(){if(!d.hidden)kick()});
  if(window.ResizeObserver)new ResizeObserver(function(){measure()}).observe($('#main')||d.body);
  setup();
})();

/* ---------- dividers: a row of cross-stitches that is sewn once, left to right, the first time it scrolls into view ---------- */
(function(){
  var main=$('#main');if(!main||!$('#river'))return;
  var secs=$$('main>section.tile'),ws=[],NS='http://www.w3.org/2000/svg';
  function hash(i,k){var h=Math.sin(i*127.1+k*311.7)*43758.5453;return h-Math.floor(h)}
  function build(w,seed){
    var W=Math.max(200,Math.round(w.clientWidth)),H=16,n=Math.floor((W-24)/16),k,cx,cy,arm=3,h='';
    for(k=0;k<n;k++){
      cx=12+k*16+(hash(k,seed)-.5)*1.5;cy=8+(hash(k,seed+5)-.5)*1.5;
      var dl=Math.min(k*.035,2.6).toFixed(3);
      h+='<g class="stc'+(k%5===2?' hot':'')+'"><path pathLength="1" style="--d:'+dl+'s" d="M'+(cx-arm).toFixed(1)+' '+(cy-arm).toFixed(1)+'L'+(cx+arm).toFixed(1)+' '+(cy+arm).toFixed(1)+'"/><path pathLength="1" style="--d:'+(+dl+.1).toFixed(3)+'s" d="M'+(cx+arm).toFixed(1)+' '+(cy-arm).toFixed(1)+'L'+(cx-arm).toFixed(1)+' '+(cy+arm).toFixed(1)+'"/></g>';
    }
    w.setAttribute('viewBox','0 0 '+W+' '+H);w.setAttribute('height',H);w.innerHTML=h;w._w=W;
  }
  secs.forEach(function(s,i){
    if(i===0)return;
    var w=d.createElementNS(NS,'svg');w.setAttribute('class','wave');w.setAttribute('aria-hidden','true');w.setAttribute('focusable','false');
    main.insertBefore(w,s);ws.push(w);build(w,i*1.7);
  });
  if(!ws.length)return;
  function still(w){w.classList.remove('in');w.classList.add('done')}
  var rt=0;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){ws.forEach(function(w,k){if(Math.abs(w.clientWidth-w._w)>8){build(w,(k+1)*1.7);if(w._played)still(w)}})},200)});
  if(!hasIO||reduce){ws.forEach(function(w){w._played=1;still(w)});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target._played=1;e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -10% 0px'});
  ws.forEach(function(w){io.observe(w)});
})();

/* ---------- about photo carousel: native scroll-snap, swipe works; advances every 4 s, pauses on hover, focus and hidden tab; still under reduced motion ---------- */
(function(){
  var car=$('#about-car'),dots=$('#car-dots');if(!car||!dots)return;
  var sl=$$('.sl',car),ds=[],paused=false,timer=0,busy=false;
  sl.forEach(function(s,i){var b=d.createElement('button');b.type='button';b.setAttribute('aria-label','Show photo '+(i+1)+' of '+sl.length);b.appendChild(d.createElement('i'));b.addEventListener('click',function(){show(i);restart()});dots.appendChild(b);ds.push(b)});
  function idx(){return Math.max(0,Math.min(sl.length-1,Math.round(car.scrollLeft/Math.max(1,car.clientWidth))))}
  function mark(){var k=idx();ds.forEach(function(x,i){x.firstChild.className=i===k?'on':'';if(i===k)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current')})}
  function show(i){car.scrollTo({left:i*car.clientWidth,behavior:behavior})}
  function next(){
    if(busy||d.hidden)return;var k=idx();
    if(k<sl.length-1){show(k+1);return}
    /* loop: dip to transparent, jump back to the first photo, fade in */
    busy=true;car.style.transition='opacity .35s';car.style.opacity='0';
    setTimeout(function(){car.style.scrollSnapType='none';car.scrollLeft=0;car.style.scrollSnapType='';car.style.opacity='1';setTimeout(function(){busy=false;car.style.transition=''},380)},370);
  }
  function restart(){clearInterval(timer);if(reduce)return;timer=setInterval(function(){if(!paused)next()},4000)}
  ['mouseenter','focusin','touchstart'].forEach(function(ev){car.addEventListener(ev,function(){paused=true},{passive:true});dots.addEventListener(ev,function(){paused=true},{passive:true})});
  ['mouseleave','focusout','touchend'].forEach(function(ev){car.addEventListener(ev,function(){paused=false},{passive:true});dots.addEventListener(ev,function(){paused=false},{passive:true})});
  d.addEventListener('visibilitychange',function(){paused=d.hidden});
  car.addEventListener('scroll',mark,{passive:true});
  car.addEventListener('keydown',function(e){var k=idx();if(e.key==='ArrowRight'){e.preventDefault();show(Math.min(sl.length-1,k+1));restart()}else if(e.key==='ArrowLeft'){e.preventDefault();show(Math.max(0,k-1));restart()}});
  mark();restart();
})();

/* ---------- year ---------- */
var yr=$('#year');if(yr)yr.textContent=new Date().getFullYear();
})();
