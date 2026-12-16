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
    rail.style.setProperty('--p',Math.min(1,Math.max(0,i/(n-1))).toFixed(3));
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
  /* stepping: when scrolling stops inside the section, settle on the next step in the direction of travel (so one wheel notch is one step, trackpad inertia lands on a step, and scrolling out of either end just continues). No wheel events are intercepted. */
  var lastY=scrollY,dir=0,startRel=0,idle=0,busy=0,gest=false,resid=false,doneAt=-9e9;
  function relNow(){var top=sec.getBoundingClientRect().top+scrollY;return(scrollY-top)/innerHeight}
  function settle(){
    gest=false;if(!live||busy||d.hidden||root.classList.contains('lb-open'))return;
    var rel=relNow(),k,out=startRel<-.04||startRel>3.04;
    if(rel<-.6||rel>3.6)return;
    if(out&&!((startRel<0&&dir>0)||(startRel>3&&dir<0)))return;
    var s0=Math.round(startRel);k=out?Math.round(rel):(resid&&Math.abs(rel-s0)*innerHeight<60)?s0:(Math.abs(rel-s0)>.04?s0+(rel>s0?1:-1):s0);
    if(k<0||k>n-1)return;
    var target=sec.getBoundingClientRect().top+scrollY+k*innerHeight;if(Math.abs(target-scrollY)<3)return;
    busy=1;var y0=scrollY,t0=performance.now(),dur=reduce?1:240;
    (function st(t){var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);window.scrollTo({top:y0+(target-y0)*e,behavior:'instant'});if(p<1)requestAnimationFrame(st);else{busy=0;lastY=scrollY;doneAt=performance.now()}})(t0);
  }
  addEventListener('scroll',function(){
    if(!raf)raf=requestAnimationFrame(function(){raf=0;report()});
    if(!live||busy)return;
    var y=scrollY,dl=y-lastY;if(Math.abs(dl)>1)dir=dl>0?1:-1;lastY=y;
    if(!gest){gest=true;resid=performance.now()-doneAt<450;startRel=relNow()-(dl/innerHeight)}
    window.__howRange=relNow()>-.6&&relNow()<3.6;
    clearTimeout(idle);idle=setTimeout(settle,140);
  },{passive:true});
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

/* ---------- the dot companion: one painting of thread-like dots that dissolves into each section's real-data formation ---------- */
(function(){
  var cv=$('#bg');
  if(!cv||!cv.getContext)return;
  var ctx=cv.getContext('2d');
  var K=12,W=0,H=0,dpr=1,N=0,F=[];
  var PX,PY,PB,PA,PH,ordIdx;           /* painting: position, sprite id, alpha, phase, koi weight, koi along */
  var SPRS=[],SKEY={},PS=8,FS=5,FSP=null,built=false,building=false;
  var RGB='79,163,165',LO=.16,HI=.3;
  var A=[['top','top'],['peek','peek'],['bring','bring'],['experience','experience'],['projects','projects'],['how','how'],['about','about'],['skills','skills'],['building','building'],['education','education'],['play','play'],['beyond','contact']];
  var ha=[],hb=[],cp=0,tp=0,last=0,raf=0,mx=-999,my=-999,capEl=$('#bg-cap'),capTxt='',ripples=[],dirty=true,lastSY=-1,heroVis=true;
  var perf=/[?&]bgperf/.test(location.search),pm=[];
  if(perf)window.__bg={ms:pm};
  var fineP=fine,hasHero=!!$('.hero');

  function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function readColors(){
    var cs=getComputedStyle(root),g=function(n){return cs.getPropertyValue(n).trim()};
    RGB=g('--dot-rgb')||RGB;LO=parseFloat(g('--dot-lo'))||LO;HI=parseFloat(g('--dot-hi'))||HI;
  }
  function lerp(a,b,t){return a+(b-a)*t}
  function sm(a,b,v){var t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
  function hash(x,y){var h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return(((h^(h>>>16))>>>0)/4294967295)}
  function vn(x,y){var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return lerp(lerp(hash(xi,yi),hash(xi+1,yi),u),lerp(hash(xi,yi+1),hash(xi+1,yi+1),u),v)}
  function fbm(x,y){var s=0,a=.5,f=1;for(var o=0;o<5;o++){s+=a*vn(x*f+o*7.3,y*f+o*3.1);f*=2.03;a*=.5}return s}

  /* ----- the hero is an LED panel: a FIXED grid of small round LEDs. The animated scene (sun rays, cumulus, stream, koi) is painted to a tiny offscreen canvas with one pixel per LED; every frame each LED lerps toward its pixel's colour. Nothing translates while the hero is at rest. ----- */
  var LIGHTM=false,GP=null,LC=0,LR=0,PD=4,CP=4,XD=0,YD=0;
  var sg=null,scn=null,ledS=null,lsg=null,ledI=null,lo=null,log=null,maskC=null,CUR=null,PCELL=null,snapDone=false,lastScn=-9;
  /* ----- the hero scene: an original procedural night (and day) landscape. Painted at LED resolution; see ledStep. ----- */
  var SK=[null,null],FGc=[null,null],LCV=[null,null,null],PIV={x:0,y:0},RAD=0,Rm=10,BR=[],LEAF=[],PART=[],STARS=[],VORT=[],LINES=[],UU=100,Kx=1,LANT=null,leafEv=-1,leafOK=false;
  var mixT=0,mixV=0,gustT0=-99,gustDur=5,nextGust=5,gEnv=0,gRng=rng(77),pvx=0,pvy=0,pSpd=0,clickA={t:-9,x:0,y:0},sceneT=0;
  var PAL=[
    {base:'#02101a',strokes:['#0a5a78','#0e7f9a','#169cb0','#26b8c0','#46cfca','#7ee3d8','#1d6fb0','#1a58a6','#0b3f80','#1c88c8','#8ff0e0'],cream:[250,244,206],hi:[210,250,238],
     bark:['#2a1736','#3a2150','#1b0f26','#4d2e62','#5e3a52','#7a4a3a','#a2683e','#c88a52'],shrub:['#0c3524','#165038','#082a1c','#216a46','#2f8a58'],
     leaf:['#7a4608','#a86a10','#d09418','#f0b830','#ffd852','#fff4a4'],line:'#3a2008'},
    {base:'#0d3f94',strokes:['#2b7fe0','#3d96ee','#58aef6','#7cc6fb','#a4dcfd','#d6f2ff','#1d6ad0','#4aa0ea','#66b8f6','#ffffff'],cream:[255,255,240],hi:[255,255,255],
     bark:['#3a2448','#4d3060','#2a1a36','#5e4072','#6a4458','#8a5a40','#b07a44','#d8a060'],shrub:['#1f6e3a','#2f8a4c','#165a2e','#46a860','#5cc070'],
     leaf:['#9a7210','#c49a1c','#e2b828','#f4d040','#ffe45a','#fff6a8'],line:'#4a2c0c'}
  ];
  function mkCanvas(w,h,rf){var c=d.createElement('canvas');c.width=w;c.height=h;c.g=c.getContext('2d',rf?{willReadFrequently:true}:undefined);return c}
  function hex(s){return[1,3,5].map(function(i){return parseInt(s.slice(i,i+2),16)})}
  function rgba(c,a){return'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+a.toFixed(3)+')'}
  function mixc(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
  function crom(P,u){var n=P.length-1,f=Math.min(n-1e-6,Math.max(0,u*n)),i=f|0,t=f-i,p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(n,i+2)],t2=t*t,t3=t2*t;
    return[.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)]}
  /* the sky's flow: vortices turn the streamlines into concentric swirls around the moon and stars */
  function flowAngle(x,y){
    var vx=.9,vy=.18*Math.sin(y*.03+x*.008),i;
    for(i=0;i<VORT.length;i++){var v=VORT[i],dx=x-v.x,dy=y-v.y,r=Math.sqrt(dx*dx+dy*dy)+.001,w=v.s*Math.exp(-r/v.L);vx+=(-dy/r)*w+(-dx/r)*w*.18;vy+=(dx/r)*w+(-dy/r)*w*.18}
    return Math.atan2(vy,vx);
  }
  /* engraved sky: evenly spaced streamlines (thin, parallel, with dark gaps between them) */
  function buildLines(){
    var S=Math.ceil(RAD*2),dsep=2.3*Kx,cs=dsep,gw=Math.ceil(S/cs)+2,grid=new Array(gw*gw),r=rng(4),i,j;
    function cell(x,y){return((Math.floor((y+S/2)/cs)+1)*gw)+Math.floor((x+S/2)/cs)+1}
    function close(x,y,d){var cx=Math.floor((x+S/2)/cs)+1,cy=Math.floor((y+S/2)/cs)+1,dx,dy,a,k,d2=d*d;
      for(dy=-1;dy<=1;dy++)for(dx=-1;dx<=1;dx++){a=grid[(cy+dy)*gw+cx+dx];if(a)for(k=0;k<a.length;k+=2){var ex=a[k]-x,ey=a[k+1]-y;if(ex*ex+ey*ey<d2)return true}}return false}
    function blocked(x,y){if(Math.hypot(x,y)<Rm*1.06)return true;for(var q=0;q<STARS.length;q++)if(Math.hypot(x-STARS[q].x,y-STARS[q].y)<STARS[q].R*1.06)return true;return false}
    LINES=[];var N=Math.floor(S*S/(dsep*2.2));
    for(i=0;i<N;i++){
      var x=(r()-.5)*S*.98,y=(r()-.5)*S*.98;if(blocked(x,y)||close(x,y,dsep))continue;
      var pts=[x,y],dirs=[1,-1],px0=x,py0=y;
      for(j=0;j<2;j++){
        var cx=px0,cy=py0,pa=null,k=0,seg=[];
        while(k<180){
          var a=flowAngle(cx,cy);if(pa!==null&&Math.cos(a-pa)<0)a+=Math.PI;if(j)a+=0;
          var sx=Math.cos(a)*dirs[j]*dsep*.5,sy=Math.sin(a)*dirs[j]*dsep*.5;
          if(pa===null)pa=a;else pa=a;
          cx+=sx;cy+=sy;k++;
          if(Math.abs(cx)>S*.5||Math.abs(cy)>S*.5||blocked(cx,cy))break;
          if(k>3&&close(cx,cy,dsep*.62))break;
          seg.push(cx,cy);
        }
        if(j===0)pts=pts.concat(seg);else{var rev=[];for(k=seg.length-2;k>=0;k-=2)rev.push(seg[k],seg[k+1]);pts=rev.concat(pts)}
      }
      if(pts.length<10)continue;
      for(k=0;k<pts.length;k+=2){var ci=cell(pts[k],pts[k+1]);(grid[ci]||(grid[ci]=[])).push(pts[k],pts[k+1])}
      var mx2=pts[pts.length>>1&~1],my2=pts[(pts.length>>1&~1)+1],dm=Math.hypot(mx2,my2)/Rm;
      LINES.push({p:pts,ci:(fbm(mx2*.01,my2*.01)*11|0)%11,br:Math.max(0,1-dm/2.8),cr:r()<.07,w:.85+r()*.5});
    }
  }
  function buildSky(pi){
    var P=PAL[pi],S=Math.ceil(RAD*2),c=mkCanvas(S,S),g=c.g,i,k,sc=P.strokes.map(hex),hi=P.hi;
    g.fillStyle=P.base;g.fillRect(0,0,S,S);g.translate(S/2,S/2);g.lineCap='round';g.lineJoin='round';
    LINES.forEach(function(L){
      var col=sc[L.ci%sc.length];if(L.cr)col=P.cream;if(L.br>0)col=mixc(col,hi,.55*L.br);
      g.strokeStyle=rgba(col,.85+.15*L.br);g.lineWidth=L.w*Kx;g.beginPath();g.moveTo(L.p[0],L.p[1]);for(k=2;k<L.p.length;k+=2)g.lineTo(L.p[k],L.p[k+1]);g.stroke();
    });
    if(pi===0){var r=rng(9);g.fillStyle='#f6ecc8';for(i=0;i<90;i++){var sx=(r()-.5)*S,sy=(r()-.5)*S;if(Math.hypot(sx,sy)<Rm*2.6)continue;g.globalAlpha=.3+r()*.6;g.fillRect(Math.round(sx),Math.round(sy),Math.ceil(Kx*.8),Math.ceil(Kx*.8))}g.globalAlpha=1}
    return c;
  }
  /* ----- the tree. Each limb is a smooth path that never turns back on itself; wiggles are applied sideways, so it twists without looping. ----- */
  function limb(r,x,y,ang,len,w0,d,par,pu,lim){
    var n=Math.max(5,Math.round(len/(UU*.03))),seg=len/n,pts=[],a=ang,i,ph=r()*6.28,wa=UU*(d<2?.012:.006),turn=(r()-.5)*.5;
    var cx=x,cy=y;
    for(i=0;i<=n;i++){
      var nx=-Math.sin(a),ny=Math.cos(a),wg=Math.sin(i*.8+ph)*wa*Math.min(1,i/3);
      pts.push([cx+nx*wg,cy+ny*wg]);
      a+=turn*.07+(r()-.5)*(d<2?.2:.16);
      a=Math.max(lim[0],Math.min(lim[1],a));
      cx+=Math.cos(a)*seg;cy+=Math.sin(a)*seg;
    }
    var idx=BR.length;BR.push({pts:pts,w0:w0,w1:w0*.55,d:d,par:par,pu:pu,ph:ph,kids:0,len:len});
    if(d>=6)return;
    var kc=d===0?6:d===1?4:d===2?3:d===3?2:d===4?2:2,k;
    for(k=0;k<kc;k++){
      var u=d===0?.18+.72*(k+r()*.5)/kc:.35+.6*r(),pi=Math.max(1,Math.min(n-1,Math.round(u*n))),p=pts[pi],tg=Math.atan2(pts[pi+1][1]-pts[pi-1][1],pts[pi+1][0]-pts[pi-1][0]);
      var up=(k%3!==2),na=tg+(up?(.45+r()*.5):-(.3+r()*.35));
      na=Math.max(Math.PI*.82,Math.min(Math.PI*1.82,na));
      var cl=len*(.5+r()*.2),ex,ey,tr=0;
      do{ex=p[0]+Math.cos(na)*cl;ey=p[1]+Math.sin(na)*cl;if(ey<LR*.03||ex<LC*.04||ey>LR*.97||Math.hypot(ex-PIV.x,ey-PIV.y)<Rm*1.5)cl*=.78;else break}while(++tr<4);
      if(ey<LR*.03||ex<LC*.04||ey>LR*.97||Math.hypot(ex-PIV.x,ey-PIV.y)<Rm*1.5||cl<UU*.05)continue;
      BR[idx].kids++;
      limb(r,p[0],p[1],na,cl,w0*.55,d+1,idx,pi/n,[Math.max(Math.PI*.8,na-.55),Math.min(Math.PI*1.85,na+.55)]);
    }
  }
  function buildTree(){
    var r=rng(29);BR=[];
    limb(r,LC*1.08,LR*.88,Math.PI*1.1,LC*.8,UU*.075,0,-1,0,[Math.PI*1.0,Math.PI*1.4]);
    LEAF=[];LANT=null;var bestX=1e9,lb=-1;BR.forEach(function(B){B.mx=B.pts[B.pts.length>>1][0]});
    BR.forEach(function(B,bi){if(B.d>=4&&B.kids===0){var e=B.pts[B.pts.length-1];if(e[1]>LR*.45&&e[1]<LR*.75&&e[0]<bestX&&e[0]>LC*.3){bestX=e[0];lb=bi}}});
    if(lb>=0)LANT={b:lb};
    BR.forEach(function(B,bi){
      if(B.d<2||bi===lb)return;
      var n=B.pts.length,tip=B.kids===0,per=Math.max(2,Math.round(B.len/(UU*.024))),m,k,pickBr=function(){var dl=r();return dl<.3?0:dl<.7?1:2};
      for(m=0;m<per;m++){var f=.2+.8*(m+r()*.7)/per,dp=pickBr();LEAF.push({b:bi,f:Math.min(1,f),ox:(r()-.5)*UU*.025,oy:(r()-.5)*UU*.025,ang:r()*6.28,s:UU*(.011+r()*.008),ph:r()*6.28,dp:dp,sh:Math.min(5,Math.max(0,(dp===0?2:dp===1?3:4)+((r()*2)|0)))})}
      if(tip)for(k=0;k<11;k++){var dp2=pickBr();LEAF.push({b:bi,f:.9+r()*.1,ox:(r()-.5)*UU*.05,oy:(r()-.5)*UU*.05,ang:r()*6.28,s:UU*(.012+r()*.008),ph:r()*6.28,dp:dp2,sh:Math.min(5,Math.max(0,(dp2===0?2:dp2===1?3:4)+((r()*2)|0)))})}
    });
  }
  /* bark: a tapered plum body covered in many short curved strokes (plum, purple, brown) with warm highlights on the lit side */
  function polyLimb(g,B,bark,r){
    var N=B.d<2?60:B.d<4?22:10,i,L=[],R=[],pts=[],bk=bark.map(hex);
    for(i=0;i<=N;i++){var u=i/N,p=crom(B.pts,u),q=crom(B.pts,Math.min(1,u+.015)),dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,w=Math.max(.45*Kx,(B.w0+(B.w1-B.w0)*u)*(1+.12*Math.sin(u*19+B.ph)));pts.push([p,dx/l,dy/l,w]);L.push([p[0]-dy/l*w,p[1]+dx/l*w]);R.push([p[0]+dy/l*w,p[1]-dx/l*w])}
    g.fillStyle=bark[0];g.beginPath();L.forEach(function(p,k){if(k)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1])});for(i=N;i>=0;i--)g.lineTo(R[i][0],R[i][1]);g.closePath();g.fill();
    if(B.d>=4)return;
    var cnt=Math.floor(B.w0*(B.d===0?42:26)),k;
    g.lineCap='round';
    for(k=0;k<cnt;k++){
      var q2=pts[(r()*N)|0],v=(r()*2-1)*.92,ang=Math.atan2(q2[2],q2[1])+(r()-.5)*.5,len=(1.6+r()*3.4)*Kx,px=q2[0][0]-q2[2]*q2[3]*v,py=q2[0][1]+q2[1]*q2[3]*v,lit=v<-.1;
      var ci=lit&&r()<.5?6+((r()*2)|0):(r()<.35?4+((r()*2)|0):1+((r()*3)|0));
      g.strokeStyle=rgba(bk[ci],.45+r()*.5);g.lineWidth=(.7+r()*.5)*Kx;g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px+Math.cos(ang+.5)*len*.6,py+Math.sin(ang+.5)*len*.6,px+Math.cos(ang)*len,py+Math.sin(ang)*len);g.stroke();
    }
  }
  function buildFG(pi){
    var P=PAL[pi],c=mkCanvas(LC,LR),g=c.g,r=rng(91+pi),i,sh=P.shrub.map(hex);
    for(i=0;i<110;i++){var bx=LC*(.84+r()*.26),by=LR*(.88+r()*.16),br=UU*(.04+r()*.07);g.fillStyle=rgba(sh[(r()*5)|0],.95);g.beginPath();g.arc(bx,by,br,0,7);g.fill()}
    g.lineCap='round';
    for(i=0;i<900;i++){var sx=LC*(.78+r()*.3),sy=LR*(.78+r()*.26),cc=mixc(sh[(r()*5)|0],[255,255,255],.16*r());g.strokeStyle=rgba(cc,.8);g.lineWidth=.9*Kx;g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo(sx+(r()-.2)*3*Kx,sy-1*Kx,sx+(r()-.3)*5*Kx,sy-(1.5+r()*3)*Kx);g.stroke()}
    BR.forEach(function(B){polyLimb(g,B,P.bark,r)});
    return c;
  }
  function buildScene(){
    var wide=W>860;
    Kx=3.5/CP;UU=Math.min(LC,LR);Rm=UU*(wide?.115:.15);
    PIV={x:LC*(wide?.62:.6),y:LR*(wide?.27:.3)};
    var cs=[[0,0],[LC,0],[0,LR],[LC,LR]];RAD=0;cs.forEach(function(q){RAD=Math.max(RAD,Math.hypot(q[0]-PIV.x,q[1]-PIV.y))});RAD=Math.ceil(RAD*1.06+4);
    STARS=[{x:-.34*LC,y:-.1*LR,R:UU*.04},{x:.27*LC,y:-.12*LR,R:UU*.032}];
    VORT=[{x:0,y:0,s:2.2,L:Rm*3.4},{x:STARS[0].x,y:STARS[0].y,s:1.7,L:UU*.2},{x:STARS[1].x,y:STARS[1].y,s:1.5,L:UU*.17},{x:-.15*LC,y:.55*LR,s:-1.3,L:UU*.26},{x:.34*LC,y:.5*LR,s:1.1,L:UU*.24},{x:-.5*LC,y:.3*LR,s:1,L:UU*.2},{x:.05*LC,y:.85*LR,s:-1.1,L:UU*.2}];
    buildLines();buildTree();
    SK[0]=buildSky(0);SK[1]=buildSky(1);FGc[0]=buildFG(0);FGc[1]=buildFG(1);
    LCV=[mkCanvas(LC,LR),mkCanvas(LC,LR),mkCanvas(LC,LR)];leafOK=false;
    PART=[];mixV=mixT=isLight()?1:0;gustT0=-99;nextGust=5+gRng()*3;
  }
  function disp(bi,f,t,E,out){
    var B=BR[bi],k=B.d<3?.2:B.d===3?.5:B.d===4?.9:1.3,A=(.25+2.4*E)*k*f*f*Kx,dx=A*Math.sin(t*1.9+B.ph+f*1.4),dy=A*.5*Math.sin(t*2.3+B.ph*1.7);
    out[0]=dx;out[1]=dy;return out;
  }
  function ptOn(B,f){var n=B.pts.length-1,i=Math.min(n-1,(f*n)|0),u=f*n-i,p=B.pts[i],q=B.pts[i+1];return[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u]}
  function gustE(x,t){
    var u=(t-gustT0)/gustDur;if(gustT0<0||u<0||u>1)return 0;
    var pos=-.25*LC+u*1.5*LC,w=LC*.26,q=(x-pos)/w;return Math.exp(-q*q);
  }
  function drawSun(g,x,y,a,t){
    if(a<.01)return;g.save();g.globalAlpha=a;
    g.globalCompositeOperation='lighter';
    var gl=g.createRadialGradient(x,y,Rm*.5,x,y,Rm*5.5);gl.addColorStop(0,'rgba(255,220,100,.6)');gl.addColorStop(.4,'rgba(255,190,70,.3)');gl.addColorStop(1,'rgba(255,190,70,0)');g.fillStyle=gl;g.fillRect(x-Rm*6,y-Rm*6,Rm*12,Rm*12);
    var NR=18,i,j,rot=t*.03;
    for(i=0;i<NR;i++){var an=i/NR*6.2832+rot,w=.06;for(j=0;j<7;j++){var r0=Rm*(1.2+j*.5),r1=r0+Rm*.55,al=.34*(1-j/8)*(.5+.5*Math.sin(t*.9-j*.8+i*1.7));g.fillStyle='rgba(255,226,120,'+al.toFixed(3)+')';g.beginPath();g.moveTo(x+Math.cos(an-w)*r0,y+Math.sin(an-w)*r0);g.lineTo(x+Math.cos(an+w)*r0,y+Math.sin(an+w)*r0);g.lineTo(x+Math.cos(an+w*1.3)*r1,y+Math.sin(an+w*1.3)*r1);g.lineTo(x+Math.cos(an-w*1.3)*r1,y+Math.sin(an-w*1.3)*r1);g.closePath();g.fill()}}
    g.globalCompositeOperation='source-over';
    var sd=g.createRadialGradient(x-Rm*.2,y-Rm*.2,Rm*.1,x,y,Rm);sd.addColorStop(0,'#fffdea');sd.addColorStop(.55,'#ffec8a');sd.addColorStop(1,'#ffc83a');g.fillStyle=sd;g.beginPath();g.arc(x,y,Rm,0,7);g.fill();
    g.restore();
  }
  function drawMoon(g,x,y,R,a,t,rings,small){
    if(a<.01)return;g.save();g.globalAlpha=a;
    g.globalCompositeOperation='lighter';
    var gl=g.createRadialGradient(x,y,R*.7,x,y,R*(small?2.4:4.4));gl.addColorStop(0,'rgba(255,244,190,'+(small?.3:.34)+')');gl.addColorStop(.45,'rgba(255,236,160,'+(small?.08:.12)+')');gl.addColorStop(1,'rgba(255,236,160,0)');g.fillStyle=gl;g.fillRect(x-R*5,y-R*5,R*10,R*10);
    g.globalCompositeOperation='source-over';g.lineCap='round';
    var k;for(k=0;k<rings;k++){var rr=R*(1.22+.2*k),al=(.7-.08*k)*(.75+.25*Math.sin(t*.9-k*.7));g.strokeStyle=(k%2?'rgba(255,246,210,':'rgba(170,244,232,')+Math.max(0,al).toFixed(3)+')';g.lineWidth=(k<2?1.3:.9)*Kx;g.setLineDash([rr*1.1,rr*.22+k*1.2*Kx]);g.lineDashOffset=-t*(2.2+k*.6)*Kx*(k%2?-1:1);g.beginPath();g.arc(x,y,rr,0,6.2832);g.stroke()}
    g.setLineDash([]);
    var md=g.createRadialGradient(x-R*.22,y-R*.22,R*.05,x,y,R);md.addColorStop(0,'#fffff0');md.addColorStop(.6,'#fff7c8');md.addColorStop(.93,'#ffec9c');md.addColorStop(1,'#ffdc78');g.fillStyle=md;g.beginPath();g.arc(x,y,R,0,7);g.fill();
    g.save();g.beginPath();g.arc(x,y,R,0,7);g.clip();g.strokeStyle='rgba(236,190,96,.45)';g.lineWidth=.9*Kx;
    for(k=0;k<5;k++){var r2=R*(.18+.17*k);g.setLineDash([r2*1.4,r2*.5]);g.lineDashOffset=t*(1.2+k*.5)*Kx*(k%2?1:-1);g.beginPath();g.arc(x+R*.04*k,y-R*.03*k,r2,0,6.2832);g.stroke()}
    g.restore();g.setLineDash([]);
    g.restore();
  }
  var LB=[],LBM=[],LBO=[];
  (function(){var i;for(i=0;i<36;i++)LB.push([]);for(i=0;i<3;i++){LBM.push([]);LBO.push([])}})();
  function leafPush(px,py,ang,sz,lx,ly,dp,sh){
    var c=Math.cos(ang),s=Math.sin(ang),wd=sz*.55,nx=-s,ny=c,lit=(nx*(lx-px)+ny*(ly-py))>=0,hs=lit?[Math.min(5,sh+1),Math.max(0,sh-1)]:[Math.max(0,sh-1),Math.min(5,sh+1)];
    var bu=LB[dp*12+hs[0]],bl=LB[dp*12+6+hs[1]],o=LBO[dp];
    var ax=px-c*sz,ay=py-s*sz,bx=px+(-sz*.45)*c+wd*s,by=py+(-sz*.45)*s-wd*c,cx=px+sz*.4*c+wd*.85*s,cy=py+sz*.4*s-wd*.85*c,dx=px+c*sz,dy=py+s*sz,ex=px+sz*.4*c-wd*.85*s,ey=py+sz*.4*s+wd*.85*c,fx=px+(-sz*.45)*c-wd*s,fy=py+(-sz*.45)*s+wd*c;
    bu.push(ax,ay,bx,by,cx,cy,dx,dy,NaN,0);bl.push(ax,ay,fx,fy,ex,ey,dx,dy,NaN,0);
    o.push(ax,ay,bx,by,cx,cy,dx,dy,ex,ey,fx,fy);
    LBM[dp].push(px-c*sz*.9,py-s*sz*.9,px+c*sz*.9,py+s*sz*.9);
  }
  function leafFlush(g,dp,lc,rib,line){
    var k,i,a;
    g.lineJoin='round';
    for(k=0;k<12;k++){
      a=LB[dp*12+k];if(!a.length)continue;
      g.fillStyle=rgba(lc[k%6],1);g.beginPath();
      for(i=0;i<a.length;i+=10){g.moveTo(a[i],a[i+1]);g.lineTo(a[i+2],a[i+3]);g.lineTo(a[i+4],a[i+5]);g.lineTo(a[i+6],a[i+7]);g.closePath()}
      g.fill();a.length=0;
    }
    var o=LBO[dp];if(o.length){g.strokeStyle=rgba(line,.5);g.lineWidth=.36*Kx;g.beginPath();for(i=0;i<o.length;i+=12){g.moveTo(o[i],o[i+1]);g.lineTo(o[i+2],o[i+3]);g.lineTo(o[i+4],o[i+5]);g.lineTo(o[i+6],o[i+7]);g.lineTo(o[i+8],o[i+9]);g.lineTo(o[i+10],o[i+11]);g.closePath()}g.stroke();o.length=0}
    var m=LBM[dp];if(m.length){g.strokeStyle=rgba(rib,.6);g.lineWidth=.5*Kx;g.beginPath();for(i=0;i<m.length;i+=4){g.moveTo(m[i],m[i+1]);g.lineTo(m[i+2],m[i+3])}g.stroke();m.length=0}
  }
  var tmpD=[0,0];
  function inIV(iv,x){for(var k=0;k<iv.length;k++)if(x>=iv[k][0]&&x<=iv[k][1])return true;return false}
  function placeLeaves(dpL,t,Eb,iv){
    for(var q=0;q<LEAF.length;q++){
      var L=LEAF[q];if(L.dp!==dpL)continue;
      if(iv&&!inIV(iv,BR[L.b].mx))continue;
      var B=BR[L.b],E=Eb?Eb[L.b]:0,p=ptOn(B,L.f),lx2=p[0]+L.ox,ly2=p[1]+L.oy,fl=0;
      if(E>.01){var dd=disp(L.b,L.f,t,E,tmpD);fl=Math.sin(t*(1.3+E*8)+L.ph)*(.15+E*1.1);lx2+=dd[0]+E*Math.sin(t*9+L.ph)*1.1*Kx;ly2+=dd[1]+E*Math.cos(t*8+L.ph)*.8*Kx}
      leafPush(lx2,ly2,L.ang+fl,L.s,PIV.x,PIV.y,dpL,L.sh);
      if(Eb&&gustT0>=0&&E>.6&&PART.length<10&&gRng()<.004)PART.push({x:lx2,y:ly2,vx:(6+gRng()*8)*Kx,vy:(1+gRng()*3)*Kx,a:L.ang,vr:(gRng()-.5)*4,age:0,life:3.2+gRng()*1.6,sh:L.sh,s:L.s,ph:gRng()*6});
    }
  }
  function renderScene(t,dt){
    sceneT=t;var g=sg,i,ev,tm=mixT;dt=dt||0;
    if(mixV!==tm){var st=dt/1.7;mixV=mixV<tm?Math.min(tm,mixV+st):Math.max(tm,mixV-st)}
    ev=mixV*mixV*(3-2*mixV);
    if(!reduce){
      if(gustT0<0&&t>=nextGust){gustT0=t;gustDur=4.2+gRng()*1.4}
      if(gustT0>=0&&t>gustT0+gustDur){gustT0=-99;nextGust=t+12+gRng()*8}
      gEnv=gustT0>=0?Math.pow(Math.sin(Math.PI*Math.min(1,(t-gustT0)/gustDur)),1.4):0;
    }else gEnv=0;
    var gust=gustT0>=0;
    var px_=-999,py_=-999,pOn=!reduce&&mx>-900&&fineP;
    if(pOn){px_=(mx*dpr-XD)/PD;py_=(my*dpr-YD)/PD;var vx=px_-pvx,vy=py_-pvy;pvx=px_;pvy=py_;pSpd+=(Math.min(1,Math.hypot(vx,vy)/14)-pSpd)*.2}else pSpd*=.9;
    var Rp=UU*.2,pStr=pOn&&px_>0&&px_<LC&&py_>0&&py_<LR?.25+.75*pSpd:0;
    g.globalCompositeOperation='source-over';g.globalAlpha=1;
    var th=(reduce?0:t)*.0035;
    g.save();g.translate(PIV.x,PIV.y);g.rotate(th);
    g.drawImage(SK[0],-RAD,-RAD);if(ev>.003){g.globalAlpha=ev;g.drawImage(SK[1],-RAD,-RAD);g.globalAlpha=1}
    if(ev<.997){STARS.forEach(function(s,k){drawMoon(g,s.x,s.y,s.R,1-ev,t+k*2,4,true)})}
    g.restore();
    var dip=LR*.2;
    drawMoon(g,PIV.x,PIV.y+ev*dip,Rm,1-ev,t,8,false);
    drawSun(g,PIV.x,PIV.y+(1-ev)*dip,ev,t);
    g.drawImage(FGc[0],0,0);if(ev>.003){g.globalAlpha=ev;g.drawImage(FGc[1],0,0);g.globalAlpha=1}
    var tp=reduce?0:t,lc=PAL[0].leaf.map(function(c,k){return mixc(hex(c),hex(PAL[1].leaf[k]),ev)}),rib=mixc([60,34,6],[96,70,10],ev),lineC=mixc(hex(PAL[0].line),hex(PAL[1].line),ev),Eb=null;
    var trans=ev>0&&ev<1||mixV!==tm,live=gust||pStr>0||trans,iv=null;
    if(live){
      Eb=[];
      for(i=0;i<BR.length;i++){var B=BR[i];if(B.d<2){Eb[i]=0;continue}var mp=B.pts[B.pts.length>>1],Eg=gust?gustE(mp[0],t):0,Ec=0;if(pStr){var dxp=mp[0]-px_,dyp=mp[1]-py_;Ec=pStr*Math.exp(-(dxp*dxp+dyp*dyp)/(Rp*Rp))}Eb[i]=Math.min(1.6,Eg+Ec)}
      if(!trans){
        iv=[];
        if(gust){var u0=(t-gustT0)/gustDur,gp0=-.25*LC+u0*1.5*LC,gw=LC*.26*1.8;iv.push([gp0-gw,gp0+gw])}
        if(pStr)iv.push([px_-Rp*2.1,px_+Rp*2.1]);
        iv.sort(function(a,b){return a[0]-b[0]});
      }
    }
    var needRB=!trans&&(!leafOK||Math.abs(leafEv-ev)>.001);
    if(needRB){for(var dq=0;dq<3;dq++){var cg2=LCV[dq].g;cg2.clearRect(0,0,LC,LR);placeLeaves(dq,0,null,null);leafFlush(cg2,dq,lc,rib,lineC)}leafOK=true;leafEv=ev}
    if(trans)leafOK=false;
    function leafLayer(dp){
      if(!live){g.drawImage(LCV[dp],0,0);return}
      if(iv){
        g.save();g.beginPath();var x0=0;iv.forEach(function(v){if(v[0]>x0)g.rect(x0,0,v[0]-x0,LR);x0=Math.max(x0,v[1])});if(x0<LC)g.rect(x0,0,LC-x0,LR);g.clip();g.drawImage(LCV[dp],0,0);g.restore();
      }
      placeLeaves(dp,tp,Eb,iv);leafFlush(g,dp,lc,rib,lineC);
    }
    leafLayer(0);leafLayer(1);
    /* lantern, hanging from a thin twig */
    if(LANT){
      var LB0=BR[LANT.b],LE=Eb?Eb[LANT.b]:0,end=ptOn(LB0,1),dl=disp(LANT.b,1,tp,LE,tmpD),anx=end[0]+dl[0],any=end[1]+dl[1],pend=.05*Math.sin(tp*1.25+1)+.12*LE*Math.sin(tp*3.1),ll=UU*.1,lx=anx+Math.sin(pend)*ll,ly=any+Math.cos(pend)*ll;
      var fl3=.62+.2*Math.sin(tp*7.3)*Math.sin(tp*3.7)+.1*Math.sin(tp*13.1+1),on=1-ev*.86;
      var barkc=mixc(hex(PAL[0].bark[1]),hex(PAL[1].bark[1]),ev);
      g.strokeStyle=rgba(barkc,1);g.lineWidth=.9*Kx;g.beginPath();g.moveTo(anx,any);g.lineTo(lx,ly-UU*.034);g.stroke();
      g.save();g.globalCompositeOperation='lighter';
      var lg=g.createRadialGradient(lx,ly,0,lx,ly,UU*.28);lg.addColorStop(0,'rgba(255,190,80,'+(.6*fl3*on).toFixed(3)+')');lg.addColorStop(.35,'rgba(255,160,50,'+(.22*fl3*on).toFixed(3)+')');lg.addColorStop(1,'rgba(255,140,40,0)');g.fillStyle=lg;g.fillRect(lx-UU*.28,ly-UU*.28,UU*.56,UU*.56);g.restore();
      var lw=UU*.026,lh=UU*.042,fr=rgba(mixc([60,34,18],[90,60,40],ev),1);
      g.fillStyle=fr;g.fillRect(lx-lw*1.1,ly-lh*.7,lw*2.2,lh*1.5);
      var pane=mixc([255,196,84],[210,176,120],ev*.85),pc=rgba(pane,Math.min(1,.45+fl3*.8*on+.15)),k2;
      g.fillStyle=pc;
      g.fillRect(lx-lw*.85,ly-lh*.55,lw*.75,lh*.6);g.fillRect(lx+lw*.1,ly-lh*.55,lw*.75,lh*.6);g.fillRect(lx-lw*.85,ly+lh*.1,lw*.75,lh*.45);g.fillRect(lx+lw*.1,ly+lh*.1,lw*.75,lh*.45);
      g.fillStyle=fr;g.beginPath();g.moveTo(lx-lw*1.4,ly-lh*.7);g.lineTo(lx,ly-lh*1.25);g.lineTo(lx+lw*1.4,ly-lh*.7);g.closePath();g.fill();g.fillRect(lx-lw*1.2,ly+lh*.75,lw*2.4,lh*.2);
    }
    leafLayer(2);
    /* a few leaves let go and drift across, fading */
    for(i=PART.length-1;i>=0;i--){
      var pp2=PART[i];pp2.age+=dt;if(pp2.age>pp2.life){PART.splice(i,1);continue}
      pp2.x+=pp2.vx*dt;pp2.y+=(pp2.vy+Math.sin(pp2.age*2.4+pp2.ph)*3*Kx)*dt;pp2.a+=pp2.vr*dt;
      var al=Math.min(1,(pp2.life-pp2.age)/1.2),cc=lc[pp2.sh];g.fillStyle=rgba(cc,al);g.beginPath();var c3=Math.cos(pp2.a),s3=Math.sin(pp2.a),sz=pp2.s;g.moveTo(pp2.x-c3*sz,pp2.y-s3*sz);g.lineTo(pp2.x-s3*sz*.5,pp2.y+c3*sz*.5);g.lineTo(pp2.x+c3*sz,pp2.y+s3*sz);g.lineTo(pp2.x+s3*sz*.5,pp2.y-c3*sz*.5);g.closePath();g.fill();
    }
    /* LED-panel hover: brightness only */
    if(pOn&&pStr>0){
      g.save();g.globalCompositeOperation='lighter';
      var pg=g.createRadialGradient(px_,py_,0,px_,py_,UU*.2);pg.addColorStop(0,'rgba(255,238,190,'+(.2+.12*pSpd).toFixed(3)+')');pg.addColorStop(1,'rgba(255,238,190,0)');g.fillStyle=pg;g.fillRect(px_-UU*.2,py_-UU*.2,UU*.4,UU*.4);g.restore();
    }
    var ca=t-clickA.t;if(!reduce&&ca>=0&&ca<1){g.save();g.globalCompositeOperation='lighter';g.strokeStyle='rgba(255,240,200,'+(.5*(1-ca)).toFixed(3)+')';g.lineWidth=1.4*Kx;g.beginPath();g.arc(clickA.x,clickA.y,UU*.32*ca,0,6.2832);g.stroke();g.restore()}
  }
  d.addEventListener('pointerdown',function(e){if(reduce||cp>.5||!GP||!lo)return;var x=(e.clientX*dpr-XD)/PD,y=(e.clientY*dpr-YD)/PD;if(x<0||y<0||x>LC||y>LR)return;clickA={t:sceneT,x:x,y:y}},{passive:true});


  /* each LED eases to its pixel's colour (k=1 snaps) and the LED layer is redrawn once */
  function ledStep(k){
    var data=sg.getImageData(0,0,LC,LR).data,out=ledI.data,n=LC*LR,i,j,gn=1.42-.2*mixV;
    for(i=0,j=0;i<n;i++,j+=3){
      var q=i*4;CUR[j]+=(data[q]-CUR[j])*k;CUR[j+1]+=(data[q+1]-CUR[j+1])*k;CUR[j+2]+=(data[q+2]-CUR[j+2])*k;
      out[q]=Math.min(255,CUR[j]*gn);out[q+1]=Math.min(255,CUR[j+1]*gn);out[q+2]=Math.min(255,CUR[j+2]*gn);out[q+3]=255;
    }
    lsg.putImageData(ledI,0,0);
    var w=LC*PD,h=LR*PD;
    log.globalCompositeOperation='copy';log.imageSmoothingEnabled=false;log.drawImage(ledS,0,0,LC,LR,0,0,w,h);
    log.globalCompositeOperation='destination-in';log.drawImage(maskC,0,0);
    var bev=mixV*mixV*(3-2*mixV);
    log.globalCompositeOperation='destination-over';
    if(bev<.997){log.globalAlpha=1-bev;log.drawImage(backN,0,0)}
    if(bev>.003){log.globalAlpha=bev;log.drawImage(backD,0,0)}
    log.globalAlpha=1;log.globalCompositeOperation='source-over';
  }
  var backN=null,backD=null;
  function buildMask(){
    var w=LC*PD,h=LR*PD;maskC=mkCanvas(w,h);var g=maskC.g,tc=mkCanvas(PD,PD),tg=tc.g;
    tg.fillStyle='#fff';tg.beginPath();var m=PD<=4?.25:.4,sz=PD-m*2;if(tg.roundRect)tg.roundRect(m,m,sz,sz,sz*.5);else tg.arc(PD/2,PD/2,sz/2,0,7);tg.fill();
    g.fillStyle=g.createPattern(tc,'repeat');g.fillRect(0,0,w,h);
    /* soft fade where the painting meets the page */
    function fade(gg){
      var wideP=W>860,gr=wideP?gg.createLinearGradient(0,0,w,0):gg.createLinearGradient(0,0,0,h),i,top=wideP?.3:.16;
      for(i=0;i<=10;i++){var u=i/10;gr.addColorStop(u*top,'rgba(0,0,0,'+sm(0,1,u).toFixed(3)+')')}
      gr.addColorStop(1,'rgba(0,0,0,1)');gg.globalCompositeOperation='destination-in';gg.fillStyle=gr;gg.fillRect(0,0,w,h);
      if(wideP){var gv=gg.createLinearGradient(0,0,0,h);for(i=0;i<=8;i++){var uu=i/8,al=sm(0,1,Math.min(1,uu/.12))*sm(0,1,Math.min(1,(1-uu)/.12));gv.addColorStop(uu,'rgba(0,0,0,'+al.toFixed(3)+')')}gg.fillStyle=gv;gg.fillRect(0,0,w,h)}
      gg.globalCompositeOperation='source-over';
    }
    fade(g);
    /* the dark (night) and pale-blue (day) panel behind the LEDs, so the page's colour haze does not tint the picture through the gaps */
    backN=mkCanvas(w,h);backN.g.fillStyle='rgba(3,12,20,.92)';backN.g.fillRect(0,0,w,h);fade(backN.g);
    backD=mkCanvas(w,h);backD.g.fillStyle='rgba(255,246,222,.28)';backD.g.fillRect(0,0,w,h);fade(backD.g);
  }
  function spriteFor(rr,gg,bb){
    var key=((rr/10|0)<<10)|((gg/10|0)<<5)|(bb/10|0),id=SKEY[key];
    if(id!==undefined)return id;
    var sz=Math.ceil(PS*dpr)+2,c=d.createElement('canvas');c.width=c.height=sz;var g=c.getContext('2d'),m=1,w=sz-2;
    var q=function(v,k){return Math.max(0,Math.min(255,v*k))|0};
    var gr=g.createLinearGradient(0,0,sz,sz);gr.addColorStop(0,'rgb('+q(rr,1.22)+','+q(gg,1.22)+','+q(bb,1.22)+')');gr.addColorStop(.5,'rgb('+rr+','+gg+','+bb+')');gr.addColorStop(1,'rgb('+q(rr,.66)+','+q(gg,.66)+','+q(bb,.66)+')');
    g.fillStyle='rgba('+q(rr,.45)+','+q(gg,.45)+','+q(bb,.45)+',.9)';g.beginPath();g.roundRect?g.roundRect(m,m+.6,w,w,w*.3):g.rect(m,m+.6,w,w);g.fill();
    g.fillStyle=gr;g.beginPath();g.roundRect?g.roundRect(m,m,w-.6,w-.6,w*.3):g.rect(m,m,w-.6,w-.6);g.fill();
    g.fillStyle='rgba(255,255,255,.22)';g.fillRect(m+w*.22,m+w*.2,w*.28,Math.max(1,w*.12));
    id=SPRS.length;SPRS.push(c);SKEY[key]=id;return id;
  }
  var FSP2=null;
  function buildFormSprite(){
    FS=W>860?8:7;var lt=isLight(),cols=lt?['18,84,98','190,66,22']:['96,200,196','255,150,80'];
    [0,1].forEach(function(k){
      var sz=Math.ceil(FS*dpr)+2,c=d.createElement('canvas');c.width=c.height=sz;var g=c.getContext('2d'),a=sz*.2,b=sz*.8;
      g.strokeStyle='rgb('+cols[k]+')';g.lineWidth=Math.max(1.4,sz*.2);g.lineCap='round';g.beginPath();g.moveTo(a,a);g.lineTo(b,b);g.moveTo(b,a);g.lineTo(a,b);g.stroke();
      if(k)FSP2=c;else FSP=c;
    });
  }
  function geoPaint(){
    var wide=W>860;
    if(wide)return{x0:W*.38,y0:H*.1,w:W*.62,h:H*.8};
    /* phones: the scene starts below the hero text and buttons so the moon never sits behind them */
    var hc=$('#hero-copy'),bot=hc?hc.getBoundingClientRect().bottom+window.scrollY:H*.5,y0=Math.min(H*.7,Math.max(H*.42,bot+10));
    return{x0:0,y0:y0,w:W,h:Math.max(220,H-y0)};
  }
  /* dots that take over when the dissolve starts: a spread of the LED cells, coloured from what the LEDs show at that moment */
  function snapshotDots(){
    for(var i=0;i<N;i++){var c=PCELL[i]*3;PB[i]=spriteFor(Math.min(255,CUR[c])|0,Math.min(255,CUR[c+1])|0,Math.min(255,CUR[c+2])|0)}
  }
  function samplePainting(){
    var gp=geoPaint(),light=isLight(),i,x,y;
    GP=gp;LIGHTM=light;
    PD=Math.max(3,Math.round(1.75*dpr));CP=PD/dpr;
    LC=Math.max(20,Math.floor(gp.w/CP));LR=Math.max(20,Math.floor(gp.h/CP));
    var wdev=LC*PD,hdev=LR*PD;
    XD=W>860?cv.width-wdev:Math.floor((cv.width-wdev)/2);YD=Math.round(gp.y0*dpr);
    scn=mkCanvas(LC,LR,true);sg=scn.g;
    ledS=mkCanvas(LC,LR);lsg=ledS.g;ledI=lsg.createImageData(LC,LR);lo=mkCanvas(wdev,hdev);log=lo.g;
    CUR=new Float32Array(LC*LR*3);buildMask();
    buildScene();renderScene(0,0);ledStep(1);
    /* dissolve dots */
    var target=W<=860?3600:10500,pick=Math.min(1,target/(LC*LR)),r=rng(33),sel=[];
    PS=Math.max(5,Math.round(Math.sqrt(gp.w*gp.h/target)*1.02));SPRS=[];SKEY={};
    for(i=0;i<LC*LR;i++)if(r()<pick)sel.push(i);
    N=sel.length;PCELL=Int32Array.from(sel);
    PX=new Float32Array(N);PY=new Float32Array(N);PB=new Uint16Array(N);PA=new Float32Array(N);PH=new Float32Array(N);
    var x0c=XD/dpr,y0c=YD/dpr,pw=LC*CP,ph=LR*CP;
    for(i=0;i<N;i++){
      var ci=sel[i],cx=ci%LC,cy=(ci/LC)|0;PX[i]=x0c+(cx+.5)*CP;PY[i]=y0c+(cy+.5)*CP;
      PA[i]=W>860?sm(0,.3,(cx+.5)*CP/pw)*sm(0,.12,(cy+.5)*CP/ph)*sm(0,.12,1-(cy+.5)*CP/ph):sm(0,.16,(cy+.5)*CP/ph);PH[i]=r()*6.28;
    }
    snapshotDots();snapDone=false;
    ordIdx=new Int32Array(N);var tmp=[];for(i=0;i<N;i++)tmp.push(i);tmp.sort(function(a,b){return PX[a]+PY[a]*.001-(PX[b]+PY[b]*.001)});for(i=0;i<N;i++)ordIdx[i]=tmp[i];
    lastScn=-9;
    if(perf){window.__bg.cnt={N:N,LEDs:LC*LR,pitchCss:+CP.toFixed(2),cols:LC,rows:LR};window.__bg.sv=function(){return sv.toFixed(2)+' boost='+sBoost.toFixed(2)};window.__bg.hold=function(){gustT0=-99;nextGust=1e9};window.__bg.force=function(){gustT0=-99;nextGust=0};window.__bg.tree=function(){return JSON.stringify({br:BR.length,leaves:LEAF.length,lant:LANT,d:BR.map(function(b){return b.d}).join(''),LC:LC,LR:LR,ends:BR.slice(0,12).map(function(b){var e=b.pts[b.pts.length-1];return[b.d,Math.round(e[0]),Math.round(e[1])]})})}}
  }
  var BC=null,bcOK=false;

  /* ----- formations: each section gets its own shape (and its own kind of idle motion), assigned to a spread of the painting's dots ----- */
  var wide=true,S=200,cx0=0,cy0=0,SP=8;
  function assign(pts,cap,mo,ext){
    var fx=new Float32Array(N),fy=new Float32Array(N),am=new Float32Array(N),gr=new Uint8Array(N),i,n=pts.length;
    for(i=0;i<N;i++){fx[i]=PX[i];fy[i]=PY[i]}
    pts.sort(function(a,b){return a[0]-b[0]+(a[1]-b[1])*.001});
    for(i=0;i<n;i++){var dot=ordIdx[Math.min(N-1,Math.floor((i+.5)*N/n))];fx[dot]=cx0+pts[i][0];fy[dot]=cy0+pts[i][1];am[dot]=pts[i][2];gr[dot]=pts[i][3]||0}
    return{x:fx,y:fy,am:am,gr:gr,cap:cap||'',mo:mo||0,ext:ext||S};
  }
  function dotsDisc(p,cx,cy,R,n,amp,g){for(var k=0;k<n;k++){var rad=R*Math.sqrt((k+.5)/n),an=k*2.39996;p.push([cx+Math.cos(an)*rad,cy+Math.sin(an)*rad,amp,g])}}
  function line(p,x0,y0,x1,y1,sp,amp,g){var L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(L/sp)),k;for(k=0;k<=n;k++)p.push([x0+(x1-x0)*k/n,y0+(y1-y0)*k/n,amp,g])}
  function gBlank(){return assign([],'',0)}
  function gBarSet(vals,cap,Hh,bw){
    var p=[],mxv=Math.max.apply(null,vals),n=vals.length,gap=bw*.5,tot=n*bw+(n-1)*gap,area=0;
    vals.forEach(function(v){area+=bw*(v/mxv*Hh)});
    var sp=Math.max(4,Math.sqrt(area/1300));
    vals.forEach(function(v,k){var h=v/mxv*Hh,x0=-tot/2+k*(bw+gap);for(var xx=0;xx<bw;xx+=sp)for(var yy=0;yy<h;yy+=sp)p.push([x0+xx+sp/2,Hh/2-yy-sp/2,1,k])});
    return assign(p,cap,1);
  }
  function gMedicare(){return gBarSet([11.1,34.5,51.1,70.9,95.0],'behind you: Medicare spend by the top 1, 5, 10, 20 and 50% of patients',S*1.5,S*.3)}
  /* career: a vertical rail with one node per role, a pulse running down it */
  function gTimeline(){
    var p=[],n=8,len=S*2.3,top=-len/2,sp=S*.045,i,yy,R=S*.11;
    for(yy=top;yy<=top+len;yy+=sp){p.push([0,yy,.8,0]);p.push([-sp*.6,yy+sp*.3,.4,0]);p.push([sp*.6,yy+sp*.3,.4,0])}
    for(i=0;i<n;i++){
      var cy=top+len*(i+.5)/n,side=i%2?1:-1,L=S*(.35+.12*((i*5)%4));
      dotsDisc(p,0,cy,R,46,1,i);line(p,side*R*1.3,cy,side*(R*1.3+L),cy,sp*.8,.7,i);
    }
    return assign(p,'behind you: one node for each of my eight roles, latest at the top',2,len/2);
  }
  function gTopics(){
    var p=[],per=170,i,R=S*.3;
    for(i=0;i<7;i++){var cx=i===0?0:Math.cos((i-1)/6*Math.PI*2-Math.PI/2)*S*.78,cy=i===0?0:Math.sin((i-1)/6*Math.PI*2-Math.PI/2)*S*.78;dotsDisc(p,cx,cy,R,per,1,i)}
    return assign(p,'behind you: 11,500+ TaxGPT queries, 7 topics',10);
  }
  /* how I work: four clusters around a loop; the one for the current step lights up */
  function gHow(){
    var p=[],c=[[-1,-1],[1,-1],[1,1],[-1,1]],i,k;
    for(i=0;i<4;i++){var x=c[i][0]*S*.62,y=c[i][1]*S*.55,nx=c[(i+1)%4][0]*S*.62,ny=c[(i+1)%4][1]*S*.55;dotsDisc(p,x,y,S*.32,120,1,i);
      var a=Math.atan2(ny-y,nx-x),sx=x+Math.cos(a)*S*.4,sy=y+Math.sin(a)*S*.4,ex=nx-Math.cos(a)*S*.4,ey=ny-Math.sin(a)*S*.4;line(p,sx,sy,ex,ey,S*.07,.6,i)}
    return assign(p,'behind you: the four steps of how I work, lighting up in turn',3);
  }
  /* about / off the clock: loose, playful blobs that wander */
  function gPlay(){
    var p=[],r=rng(8),i,k;
    for(i=0;i<7;i++){var bx=(r()*2-1)*S*1.05,by=(r()*2-1)*S*.95,br=S*(.16+r()*.14);for(k=0;k<110;k++){var a=r()*6.28,rd=br*Math.sqrt(r());p.push([bx+Math.cos(a)*rd,by+Math.sin(a)*rd,.75,i])}}
    return assign(p,'',5);
  }
  /* toolkit: a small constellation of stars joined by faint dotted lines */
  function gConst(){
    var p=[],r=rng(13),nodes=[],cols=4,rows=4,i,j,k;
    for(j=0;j<rows;j++)for(i=0;i<cols;i++)nodes.push([(i-(cols-1)/2)*S*.62+(r()-.5)*S*.3,(j-(rows-1)/2)*S*.52+(r()-.5)*S*.26]);
    nodes.forEach(function(n,q){dotsDisc(p,n[0],n[1],S*.07,14,1,q)});
    for(j=0;j<rows;j++)for(i=0;i<cols;i++){
      var a=nodes[j*cols+i];
      if(i<cols-1&&r()<.85){var b=nodes[j*cols+i+1];line(p,a[0]+S*.09,a[1],b[0]-S*.09,b[1],S*.06,.4,j*cols+i)}
      if(j<rows-1&&r()<.7){var c=nodes[(j+1)*cols+i];line(p,a[0],a[1]+S*.09,c[0],c[1]-S*.09,S*.06,.4,j*cols+i)}
    }
    return assign(p,'behind you: the toolkit, drawn as a constellation',6);
  }
  function gHonar(){
    var p=[],seg=[74,26,20],tot=120,gap=.07,a=-Math.PI/2,rings=8,r0=S*.75,r1=S*1.25,j,k,sum=0,rr=[];
    for(j=0;j<rings;j++){rr.push(r0+(r1-r0)*(j+.5)/rings);sum+=rr[j]}
    seg.forEach(function(v,si){
      var a0=a+gap/2,a1=a+v/tot*Math.PI*2-gap/2,cnt=Math.round(1300*v/tot);
      for(j=0;j<rings;j++){var c=Math.round(cnt*rr[j]/sum);for(k=0;k<c;k++){var an=a0+(a1-a0)*(k+.5+(j%2?.5:0))/(c+.5);p.push([Math.cos(an)*rr[j],Math.sin(an)*rr[j],si===2?.5:1,si])}}
      a+=v/tot*Math.PI*2;
    });
    return assign(p,'behind you: Honar $120K budget, 74 development, 26 marketing, ~20 reserve',9);
  }
  /* credentials: concentric seal rings that turn against each other, with a serrated edge */
  function gSeal(){
    var p=[],rad=[.2,.45,.7,.92,1],sp=S*.035,i,k,R;
    rad.forEach(function(f,ri){R=f*S*.95;var n=Math.max(8,Math.round(Math.PI*2*R/sp));for(k=0;k<n;k++){var a=k/n*6.2832;p.push([Math.cos(a)*R,Math.sin(a)*R,ri===4?.6:1,ri+1])}});
    for(k=0;k<28;k++){var a2=k/28*6.2832;line(p,Math.cos(a2)*S*.95,Math.sin(a2)*S*.95,Math.cos(a2)*S*1.12,Math.sin(a2)*S*1.12,sp*1.1,.8,5)}
    line(p,-S*.2,S*.02,-S*.07,S*.17,sp*.8,1,0);line(p,-S*.07,S*.17,S*.2,-S*.14,sp*.8,1,0);
    return assign(p,'behind you: credentials, drawn as a seal',4);
  }
  /* quiz: question marks that bob and drift */
  function gQ(){
    var p=[],pos=[[-.62,-.35,.9],[.58,-.55,.55],[.5,.4,.75],[-.42,.55,.5],[0,.05,.4]];
    pos.forEach(function(P,g){
      var sc=S*P[2]*1.15,cx=P[0]*S,cy=P[1]*S,sp=S*.032,pts=[],a;
      for(a=3.4;a<=7.7;a+=sp/(sc*.22))pts.push([Math.cos(a)*.22,-.28+Math.sin(a)*.22]);
      for(var yy=-.06;yy<=.1;yy+=sp/sc)pts.push([0,yy]);
      pts.forEach(function(q2){p.push([cx+q2[0]*sc,cy+q2[1]*sc,1,g]);p.push([cx+q2[0]*sc+sp*.7,cy+q2[1]*sc+sp*.4,.5,g])});
      dotsDisc(p,cx,cy+.27*sc,sc*.045,8,1,g);
    });
    return assign(p,'',7);
  }
  /* beyond / contact: calm water, rows of dots on a slow swell */
  function gCalm(){
    var p=[],rows=8,wd=S*(wide?2.5:2.2),sp=S*.045,i,x;
    for(i=0;i<rows;i++){for(x=-wd/2;x<=wd/2;x+=sp)p.push([x+(i%2)*sp*.5,(i-(rows-1)/2)*S*.22+Math.sin(x*.01+i)*3,.55+.3*(1-Math.abs(i-(rows-1)/2)/(rows/2)),0])}
    return assign(p,'',8);
  }

  /* ----- full-background formations, the same scale and weight as the Education seal: each one spans its section, and scroll velocity spins or pulses it ----- */
  function gImpact(){
    var p=[],k,sp=S*.042,n;
    for(k=0;k<8;k++){var R=S*(.2+.14*k);n=Math.max(8,Math.round(6.2832*R/sp));for(var m=0;m<n;m++){var a=m/n*6.2832;p.push([Math.cos(a)*R,Math.sin(a)*R,k%2?.8:1,k])}}
    dotsDisc(p,0,0,S*.12,34,1,0);
    return assign(p,'behind you: ink rings widening outward around the numbers',11);
  }
  function gSpiral(){
    var p=[],G=40,th,sp=S*.036,pts=[],tot=6*Math.PI,i;
    for(th=0;th<=tot;th+=.05){var R=S*(.1+1.05*th/tot);pts.push([Math.cos(th)*R,Math.sin(th)*R,th/tot])}
    var last=null,acc=0;
    pts.forEach(function(q){if(last){acc+=Math.hypot(q[0]-last[0],q[1]-last[1])}if(!last||acc>=sp){p.push([q[0],q[1],.85,Math.min(G-1,Math.floor(q[2]*G))]);acc=0}last=q});
    for(i=0;i<8;i++){var u=(i+.6)/8.4,t2=u*tot,R2=S*(.1+1.05*u);dotsDisc(p,Math.cos(t2)*R2,Math.sin(t2)*R2,S*.075,26,1,Math.min(G-1,Math.floor(u*G)))}
    return assign(p,'behind you: one node for each of my eight roles, a pulse running along the spiral',12);
  }
  function gOrbit(){
    var p=[],rad=[.36,.6,.82,1.02,1.2],sp=S*.04,ri,m,pl=[3,2,3,2,3];
    rad.forEach(function(f,ri2){var R=f*S,n=Math.max(8,Math.round(6.2832*R/sp));for(m=0;m<n;m++){var a=m/n*6.2832;p.push([Math.cos(a)*R,Math.sin(a)*R,.7,ri2+1])}
      for(m=0;m<pl[ri2];m++){var a2=(m+.3*ri2)/pl[ri2]*6.2832;dotsDisc(p,Math.cos(a2)*R,Math.sin(a2)*R,S*.075,24,1,ri2+1)}});
    dotsDisc(p,0,0,S*.14,40,1,0);
    return assign(p,'behind you: an orbit for each project',4);
  }
  function gHowC(){
    var p=[],k,sp=S*.04;
    for(k=0;k<4;k++){var a=k/4*6.2832-Math.PI/4,cx=Math.cos(a)*S*.78,cy=Math.sin(a)*S*.78;
      for(var q=1;q<=4;q++){var R=S*.1*q,n=Math.max(6,Math.round(6.2832*R/sp));for(var m=0;m<n;m++){var b=m/n*6.2832;p.push([cx+Math.cos(b)*R,cy+Math.sin(b)*R,1,k])}}
      dotsDisc(p,cx,cy,S*.07,14,1,k)}
    var n2=Math.round(6.2832*S*.78/sp);for(k=0;k<n2;k++){var a3=k/n2*6.2832;p.push([Math.cos(a3)*S*.78,Math.sin(a3)*S*.78,.35,Math.floor(k/n2*4)])}
    return assign(p,'behind you: the four steps of how I work, the current one lit',13);
  }
  function gRose(){
    var p=[],th,sp=S*.034,last=null,acc=0,tot=Math.PI*2*2;
    [[5,1.15,0],[3,.62,.5]].forEach(function(cfg){last=null;acc=0;for(th=0;th<=tot*2;th+=.012){var R=S*cfg[1]*Math.cos(cfg[0]*th/2+cfg[2]),x=Math.cos(th)*R,y=Math.sin(th)*R;if(last)acc+=Math.hypot(x-last[0],y-last[1]);if(!last||acc>=sp){p.push([x,y,.9,0]);acc=0}last=[x,y]}});
    dotsDisc(p,0,0,S*.09,22,1,0);
    return assign(p,'',14);
  }
  function gWheel(){
    var p=[],k,n=16,R=S*1.0,sp=S*.045;
    for(k=0;k<n;k++){var a=k/n*6.2832,x=Math.cos(a)*R,y=Math.sin(a)*R;dotsDisc(p,x,y,S*.07,16,1,0);
      var b=((k+5)%n)/n*6.2832;line(p,x,y,Math.cos(b)*R,Math.sin(b)*R,sp,.45,0);line(p,x,y,0,0,sp*1.6,.4,0)}
    for(k=0;k<8;k++){var a2=k/8*6.2832+.2;dotsDisc(p,Math.cos(a2)*R*.45,Math.sin(a2)*R*.45,S*.05,10,1,0)}
    dotsDisc(p,0,0,S*.12,34,1,0);
    return assign(p,'behind you: the toolkit as a wheel of constellations',14);
  }
  function gQRing(){
    var p=[],k,n=8,sp=S*.034;
    for(k=0;k<n;k++){var a=k/n*6.2832,cx=Math.cos(a)*S*.86,cy=Math.sin(a)*S*.86,sc=S*.44,pts=[],t;
      for(t=3.5;t<=7.7;t+=sp/(sc*.22))pts.push([Math.cos(t)*.22,-.28+Math.sin(t)*.22]);
      for(var yy=-.06;yy<=.1;yy+=sp/sc)pts.push([0,yy]);
      pts.forEach(function(q){p.push([cx+q[0]*sc,cy+q[1]*sc,1,k])});
      dotsDisc(p,cx,cy+.27*sc,sc*.05,8,1,k)}
    var n2=Math.round(6.2832*S*.86/sp);for(k=0;k<n2;k++){var a2=k/n2*6.2832;p.push([Math.cos(a2)*S*.86,Math.sin(a2)*S*.86,.3,0])}
    return assign(p,'',14);
  }
  function gWaves(){
    var p=[],k,sp=S*.045;
    for(k=0;k<9;k++){var R=S*(.2+.12*k),n=Math.max(8,Math.round(6.2832*R/sp));for(var m=0;m<n;m++){var a=m/n*6.2832;p.push([Math.cos(a)*R,Math.sin(a)*R,.6+.35*(1-k/9),k])}}
    return assign(p,'',15);
  }
  function buildForms(){
    wide=W>860;cx0=wide?W*.74:W*.5;cy0=H*.5;S=wide?Math.min(H*.3,W*.17):Math.min(W*.4,H*.22);
    F=[null,gBlank(),gImpact(),gSpiral(),gOrbit(),gHowC(),gRose(),gWheel(),gHonar(),gSeal(),gQRing(),gWaves()];
    buildFormSprite();
  }
  function build(done){
    if(building)return;building=true;
    var go=function(){
      size();samplePainting();buildForms();
      cX=new Float32Array(M);cY=new Float32Array(M);sX=new Float32Array(M);sY=new Float32Array(M);cuX=new Float32Array(M);cuY=new Float32Array(M);
      cG=new Uint8Array(M);cD=new Float32Array(M);cpt=new Float32Array(M);offX=new Float32Array(M);offY=new Float32Array(M);cvalid=false;
      var q=rng(11),i;for(i=0;i<M;i++){cD[i]=q();var rad=Math.sqrt(q())*.62,an=q()*6.2832;offX[i]=Math.cos(an)*rad;offY[i]=Math.sin(an)*rad}
      built=true;building=false;dirty=true;if(done)done();
    };
    if(window.requestIdleCallback)requestIdleCallback(go,{timeout:400});else setTimeout(go,30);
  }
  function size(){
    W=root.clientWidth||innerWidth;H=innerHeight;dpr=Math.min(window.devicePixelRatio||1,2);
    cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
    M=W<=860?1100:2600;
  }

  /* ----- scroll mapping ----- */
  var TR=[],TV=[];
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

  /* ----- How I work overlay: stitches act out the active step ----- */
  var mode=0,ow=0,owT=0,om=1,omDur=.9,tNow=0;
  var mc=d.createElement('canvas'),mctx=mc.getContext('2d',{willReadFrequently:true});
  var M=0,cX,cY,sX,sY,cG,cD,cpt,offX,offY,cuX,cuY,cvalid=false,G0=null;
  var cA=.88,cR=1.2,crT=1.2,disc=0,discT0=0,bstage=0,bT0=0,curHow=-2;

  function geoH(){
    var w=W>860,v=$('#how-viz'),bx=$('#how');
    if(w&&v&&bx&&bx.classList.contains('how-live')){
      var r=v.getBoundingClientRect();
      if(r.width>40)return{cx:r.left+r.width/2,cy:r.top+r.height/2,S:Math.min(r.width/1.55,r.height/1.25)};
    }
    return{cx:w?W*.77:W*.5,cy:H*.5,S:Math.min(H*.56,w?W*.3:W*.7)};
  }
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}



  function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
  /* How I work shapes */
  function dKpi(g,G){
    var S=G.S,tw=S*.5,th=S*.44,gp=S*.08,x0=G.cx-tw-gp/2,y0=G.cy-th-gp/2,i,c,r,x,y;
    g.lineWidth=Math.max(3,S*.022);
    for(i=0;i<4;i++){
      c=i%2;r=i>>1;x=x0+c*(tw+gp);y=y0+r*(th+gp);
      g.strokeStyle='#000';rr(g,x,y,tw,th,S*.05);g.stroke();
      g.strokeStyle='#f00';g.fillStyle='#f00';
      if(i===0){g.lineWidth=S*.05;g.beginPath();g.arc(x+tw/2,y+th/2,th*.28,Math.PI*.75,Math.PI*2.1);g.stroke();g.lineWidth=Math.max(3,S*.022)}
      else if(i===1){g.fillRect(x+tw*.16,y+th*.3,tw*.68,th*.14);g.fillRect(x+tw*.16,y+th*.56,tw*.42,th*.1)}
      else if(i===2){for(var k=0;k<4;k++){var hh=th*(.2+.14*k);g.fillRect(x+tw*(.16+.18*k),y+th*.8-hh,tw*.12,hh)}}
      else{g.lineWidth=S*.03;g.beginPath();g.moveTo(x+tw*.14,y+th*.7);g.lineTo(x+tw*.38,y+th*.45);g.lineTo(x+tw*.56,y+th*.6);g.lineTo(x+tw*.86,y+th*.25);g.stroke();g.lineWidth=Math.max(3,S*.022)}
    }
  }
  function dPipe(g,G){
    var S=G.S,y=G.cy,x0=G.cx-S*.68,x1=G.cx+S*.68,i,bw=S*.24;
    g.lineWidth=Math.max(3,S*.024);g.strokeStyle='#000';
    rr(g,x0,y-S*.15,bw,S*.3,S*.04);g.stroke();
    rr(g,x1-bw,y-S*.15,bw,S*.3,S*.04);g.stroke();
    g.beginPath();g.moveTo(x0+bw,y-S*.06);g.lineTo(x1-bw,y-S*.06);g.moveTo(x0+bw,y+S*.06);g.lineTo(x1-bw,y+S*.06);g.stroke();
    for(i=0;i<3;i++){var nx=G.cx-S*.26+i*S*.26;g.fillStyle='#000';g.beginPath();g.arc(nx,y,S*.095,0,Math.PI*2);g.fill()}
    g.fillStyle='#f00';g.fillRect(x0+S*.05,y-S*.07,bw-S*.1,S*.04);g.fillRect(x0+S*.05,y+S*.02,bw-S*.1,S*.04);g.fillRect(x1-bw+S*.05,y-S*.07,bw-S*.1,S*.04);g.fillRect(x1-bw+S*.05,y+S*.02,bw-S*.1,S*.04);
  }
  function dStack(g,G){
    var S=G.S,hs=[.34,.52,.44,.78,.64],bw=S*.2,gp=S*.07,x0=G.cx-(5*bw+4*gp)/2,base=G.cy+S*.4,i;
    for(i=0;i<5;i++){
      var h=hs[i]*S*.95,x=x0+i*(bw+gp);
      g.fillStyle='#f00';g.fillRect(x,base-h*.55,bw,h*.55);
      g.fillStyle='#000';g.fillRect(x,base-h,bw,h*.42);
    }
    g.lineWidth=Math.max(3,S*.016);g.strokeStyle='#000';g.beginPath();g.moveTo(x0-S*.06,base+g.lineWidth/2);g.lineTo(x0+5*bw+4*gp+S*.06,base+g.lineWidth/2);g.stroke();
  }
  function dCheck(g,G){
    var S=G.S;
    g.strokeStyle='#f00';g.lineWidth=Math.max(4,S*.03);g.beginPath();g.arc(G.cx,G.cy,S*.5,0,Math.PI*2);g.stroke();
    g.strokeStyle='#000';g.lineWidth=S*.11;g.lineCap='round';g.lineJoin='round';
    g.beginPath();g.moveTo(G.cx-S*.24,G.cy+S*.02);g.lineTo(G.cx-S*.06,G.cy+S*.2);g.lineTo(G.cx+S*.28,G.cy-S*.2);g.stroke();
  }
  var HOW=[null,dKpi,dPipe,dCheck];

  /* turn a drawing into exactly M dot positions (x,y,lighter-flag triples) */
  function sample(fn,G){
    var w=Math.round(W),h=Math.round(H),x,y,C=0,data,q,k,n;
    mc.width=w;mc.height=h;mctx.setTransform(1,0,0,1,0,0);mctx.clearRect(0,0,w,h);
    mctx.fillStyle='#000';mctx.strokeStyle='#000';mctx.lineCap='round';mctx.lineJoin='round';
    fn(mctx,G);
    data=mctx.getImageData(0,0,w,h).data;
    for(y=0;y<h;y+=3)for(x=0;x<w;x+=3)if(data[(y*w+x)*4+3]>110)C+=9;
    if(!C)return null;
    var s=Math.max(2.3,Math.sqrt(C/M)),p=[];
    for(y=s/2;y<h;y+=s)for(x=s/2;x<w;x+=s){q=((y|0)*w+(x|0))*4;if(data[q+3]>110)p.push(x+(Math.random()-.5)*s*.5,y+(Math.random()-.5)*s*.5,data[q]>128?1:0)}
    n=p.length/3;
    while(n>M){k=(Math.random()*n)|0;n--;p[k*3]=p[n*3];p[k*3+1]=p[n*3+1];p[k*3+2]=p[n*3+2];p.length=n*3}
    while(n<M&&n>0){k=(Math.random()*n)|0;p.push(p[k*3]+(Math.random()-.5)*s,p[k*3+1]+(Math.random()-.5)*s,p[k*3+2]);n++}
    return n===M?{p:p,s:s}:null;
  }
  function scatterRes(G){
    var p=[],i;
    for(i=0;i<M;i++)p.push(G.cx+(Math.random()*2-1)*G.S*.95,G.cy+(Math.random()*2-1)*G.S*.8,Math.random()<.3?1:0);
    return{p:p,s:3.2};
  }
  function ord(X,Y){
    var a=new Array(M),K=new Float64Array(M),i,B=28;
    for(i=0;i<M;i++){a[i]=i;var c=Math.floor(X[i]/B);K[i]=c*100000+((c&1)?(H-Y[i]):Y[i])}
    a.sort(function(u,v){return K[u]-K[v]});return a;
  }
  /* start from wherever the dots are now (crisp dots if showing, else the background dots), glide to the new shape */
  function applyTargets(res){
    var i,k,P=res.p,tx=new Float32Array(M),ty=new Float32Array(M),tg=new Uint8Array(M);
    if(ow>.02&&cvalid){for(i=0;i<M;i++){sX[i]=cuX[i];sY[i]=cuY[i]}}
    else{var kk=Math.min(K-1,Math.round(cp)),FF=kk>=1?F[kk]:null;for(i=0;i<M;i++){var b=ordIdx[Math.floor(i*N/M)];sX[i]=(FF?FF.x[b]:PX[b])+(Math.random()-.5)*8;sY[i]=(FF?FF.y[b]:PY[b])+(Math.random()-.5)*8}}
    for(i=0;i<M;i++){tx[i]=P[i*3];ty[i]=P[i*3+1];tg[i]=P[i*3+2]}
    var ia=ord(sX,sY),ib=ord(tx,ty);
    for(k=0;k<M;k++){var j=ia[k],t=ib[k];cX[j]=tx[t];cY[j]=ty[t];cG[j]=tg[t];cpt[j]=0}
    om=0;crT=clamp(res.s*.4,.8,1.5);
  }



  /* How I work: the background dots act out the active step */
  function howShow(s){
    bstage=0;disc=0;
    if(s<0){owT=0;return}
    var G=geoH(),res;G0=G;
    if(s===0){disc=1;res=scatterRes(G)}else res=sample(HOW[s],G);
    if(!res)return;
    cA=(W>860?.42:.4)*(isLight()?1.45:1);omDur=1.15;applyTargets(res);owT=1;if(ow<.01)ow=.001;discT0=tNow;bT0=tNow;
  }
  function howTick(){
    var s=howState.step;
    if(s!==curHow){curHow=s;howShow(s)}
    if(curHow===2&&bstage===0&&om>=1&&tNow-bT0>2.1){
      bstage=1;var res=sample(dStack,geoH());if(res){omDur=1.15;applyTargets(res)}
    }
  }





  /* ----- render ----- */
  function drawCrisp(t,dt,eo){
    var i,x,y,q,g0,sx,ex,gt=0,gE=0,rx=0,ry=0,RR=0,ringVis=0,cw,dx,dy,g1=geoH(),ox=G0?g1.cx-G0.cx:0,oy=G0?g1.cy-G0.cy:0;
    if(disc){
      g0=g1;gt=t-discT0;var g=clamp((gt-1.2)/3.6,0,1);gE=g*g*(3-2*g);
      sx=g0.cx-g0.S*.9;ex=g0.cx+g0.S*.1;
      rx=sx+(ex-sx)*gE;ry=g0.cy-g0.S*.05+g0.S*.5*Math.sin(gE*5.6)*(1-.6*gE);RR=g0.S*.4;ringVis=clamp((gt-.7)/.5,0,1);
    }
    cR+=(crT-cR)*(dt>0?1-Math.exp(-dt*6):1);
    for(i=0;i<M;i++){
      q=clamp((om-cD[i]*.42)/.58,0,1);q=q*q*(3-2*q);
      x=sX[i]+(cX[i]+ox-sX[i])*q;y=sY[i]+(cY[i]+oy-sY[i])*q;
      if(disc&&om>=1){
        cw=cpt[i];
        if(cw===0&&gt>1.2){dx=rx-x;dy=ry-y;if(dx*dx+dy*dy<RR*RR)cw=cpt[i]=.001}
        if(cw>0){cw=Math.min(1,cw+dt*1.5);cpt[i]=cw;var ee=cw*cw*(3-2*cw);x+=(rx+offX[i]*RR-x)*ee;y+=(ry+offY[i]*RR-y)*ee}
      }
      cuX[i]=x;cuY[i]=y;
    }
    cvalid=true;
    var a=cA*eo,pass,r=Math.max(1,cR*.9),s2=r*1.7;
    for(pass=0;pass<2;pass++){
      ctx.fillStyle='rgba('+RGB+','+(pass?a*.6:a).toFixed(3)+')';ctx.beginPath();
      for(i=0;i<M;i++)if(cG[i]===pass)ctx.rect(cuX[i]-r,cuY[i]-r,s2,s2);
      ctx.fill();
    }
    if(disc&&ringVis>0){
      ctx.strokeStyle='rgba('+RGB+','+(.5*eo*ringVis).toFixed(3)+')';ctx.lineWidth=2;ctx.lineCap='round';
      ctx.beginPath();ctx.arc(rx,ry,RR,0,6.2832);ctx.stroke();
      ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(rx+RR*.71,ry+RR*.71);ctx.lineTo(rx+RR*1.4,ry+RR*1.4);ctx.stroke();
    }
  }
  function capIsFree(){
    if(!capEl||!capEl.textContent)return true;
    var r=capEl.getBoundingClientRect(),y=(r.top+r.bottom)/2,pts=[r.left-6,r.left+r.width*.25,r.left+r.width*.5,r.left+r.width*.75,r.right+6],i,e;
    for(i=0;i<pts.length;i++){e=d.elementFromPoint(pts[i],y);if(e&&e!==capEl&&e.closest&&e.closest('.card,.hs-card,.tbl,.q-code,figure,table,.strip,p,h1,h2,h3,h4,li,button,a,input,select,.tab,.lb,.river,header,footer,label,canvas#tap'))return false}
    return true;
  }
  var capN=0,capFree=true,capShown=false;
  /* idle motion for each formation kind: sets MX, MY (px offset) and MA (alpha multiplier) for dot i at (X,Y) */
  var MX=0,MY=0,MA=1,LW=[0,0,0,0,0,0,0,0];
  function mo(Fm,i,X,Y,t){
    var k=Fm.mo,g,a,dx,dy,c,s;MX=0;MY=0;MA=1;
    switch(k){
      case 1:MY=Math.sin(t*1.1+X*.018)*2.6;MA=.85+.15*Math.sin(t*.9+Fm.gr[i]*1.1);break;
      case 2:{var pr=(Y-cy0)/Fm.ext*.5+.5,dd=pr-((t*.1)%1.3-.15);MA=.6+.85*Math.exp(-dd*dd*55);MX=Math.sin(t*.7+PH[i])*.9;break}
      case 3:g=Fm.gr[i];MA=.45+.95*LW[g];MX=Math.sin(t*.6+PH[i])*1.2;MY=Math.cos(t*.5+PH[i]*1.3)*1.2-LW[g]*2;break;
      case 4:{g=Fm.gr[i];a=t*.1*((g%2)?1:-1)*(1+g*.12);dx=X-cx0;dy=Y-cy0;c=Math.cos(a);s=Math.sin(a);MX=dx*(c-1)-dy*s;MY=dx*s+dy*(c-1);MA=.8+.2*Math.sin(t*.8+g);break}
      case 5:MX=Math.sin(t*.45+PH[i]*1.3)*9;MY=Math.cos(t*.38+PH[i])*9+Math.sin(t*.9+X*.01)*3;MA=.7+.3*Math.sin(t*1.1+PH[i]*2);break;
      case 6:MA=.4+.6*Math.pow(.5+.5*Math.sin(t*1.5+PH[i]*2.3),2);MX=Math.sin(t*.3+PH[i])*1.8;MY=Math.cos(t*.27+PH[i])*1.8;break;
      case 7:g=Fm.gr[i];MY=Math.sin(t*.9+g*1.7)*9;MX=Math.sin(t*.6+g)*5;MA=.7+.3*Math.sin(t*1.3+PH[i]);break;
      case 8:MY=Math.sin(X*.011-t*.5)*4+Math.sin(t*.25+PH[i])*1.2;MA=.75+.25*Math.sin(X*.008-t*.6);break;
      case 9:a=.025*Math.sin(t*.8);MX=(X-cx0)*a;MY=(Y-cy0)*a;MA=.85+.15*Math.sin(t*.7+Fm.gr[i]);break;
      case 11:{dx=X-cx0;dy=Y-cy0;var ph=(t*.1+Fm.gr[i]/8)%1;MX=dx*ph*.45;MY=dy*ph*.45;MA=(1-ph)*1.1+.2;break}
      case 12:{g=Fm.gr[i];var pu=(t*.09%1)*40,dd2=Math.abs(g-pu);dd2=Math.min(dd2,40-dd2);a=t*.03;dx=X-cx0;dy=Y-cy0;c=Math.cos(a);s=Math.sin(a);MX=dx*(c-1)-dy*s;MY=dx*s+dy*(c-1);MA=.5+1.1*Math.exp(-dd2*dd2/10);break}
      case 13:{g=Fm.gr[i];a=t*.06;dx=X-cx0;dy=Y-cy0;c=Math.cos(a);s=Math.sin(a);MX=dx*(c-1)-dy*s;MY=dx*s+dy*(c-1);MA=.4+.9*LW[g];break}
      case 14:{a=t*.07;dx=X-cx0;dy=Y-cy0;c=Math.cos(a);s=Math.sin(a);MX=dx*(c-1)-dy*s;MY=dx*s+dy*(c-1);MA=.8+.2*Math.sin(t+PH[i]);break}
      case 15:{dx=X-cx0;dy=Y-cy0;var rd=Math.sqrt(dx*dx+dy*dy)+.001,an=Math.atan2(dy,dx),kw=Math.sin(an*6+rd*.05-t*.8)*7;MX=dx/rd*kw;MY=dy/rd*kw;MA=.8+.2*Math.sin(an*3+t);break}
      case 10:g=Fm.gr[i];MX=Math.sin(t*.5+g*1.3)*5;MY=Math.cos(t*.45+g)*5;MA=.75+.25*Math.sin(t*.9+g*1.9);break;
      default:MX=Math.sin(t*.3+PH[i])*1.5;MY=Math.cos(t*.27+PH[i])*1.5;
    }
  }
  function frameDraw(t,dtp){
    if(!built)return;
    var kA=Math.floor(cp),u=cp-kA,e,i;
    if(kA>=K-1){kA=K-1;u=0}
    e=u*u*(3-2*u);if(e<.003)e=0;if(e>.997){kA=Math.min(K-1,kA+1);e=0}
    var f1=kA>=1?F[kA]:null,f2=(e>0&&kA+1<K)?F[kA+1]:null;
    if(kA===0&&e>0)f2=F[1];
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    var eo=ow*ow*(3-2*ow),cursor=mx>-900&&fineP,fade=1-.92*eo,wp=(kA===0&&hasHero)?1-e:0,hasR=ripples.length>0;
    var bA=1+.5*Math.min(1,Math.abs(sv)),X,Y,ap,af,dx,dy,dd,kk,ps=PS,fs=FS,fsp=FSP,w1=1-e,w2=e,tt=reduce?0:t+sBoost,sy0=window.scrollY,nVT=0,VT=TV,LGT=isLight();
    for(i=0;i<TR.length;i++){var tr0=TR[i];if(tr0[3]>sy0-40&&tr0[1]<sy0+H+40){TV[nVT++]=tr0}}
    /* which cluster is lit for the "how" formation */
    var lit=howState.step>=0?howState.step%4:Math.floor(tt/1.8)%4;
    for(i=0;i<4;i++)LW[i]+=((i===lit?1:0)-LW[i])*(reduce?1:.06);
    var hero=kA===0&&hasHero&&GP&&lo;
    if(hero){
      if(reduce||e>.3){}else if(t-lastScn>=.028){var sdt=Math.min(.06,t-lastScn);lastScn=t;renderScene(t,sdt);ledStep(1-Math.exp(-Math.max(dtp,.016)*10))}
      if(e>0&&!snapDone){snapshotDots();snapDone=true}
      var la=1-sm(0,.25,e);
      if(la>.003){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=la;ctx.drawImage(lo,XD,YD);ctx.restore()}
    }else{snapDone=false;mixV=mixT}
    var heroRest=kA===0&&e===0;
    for(i=0;i<N&&!heroRest;i++){
      var sx=f1?f1.x[i]:PX[i],sy=f1?f1.y[i]:PY[i],sa=f1?f1.am[i]:0,tx=f2?f2.x[i]:sx,ty=f2?f2.y[i]:sy,ta=f2?f2.am[i]:sa;
      X=sx+(tx-sx)*e;Y=sy+(ty-sy)*e;
      ap=wp*PA[i]*(kA===0?sm(0,.25,e):1);af=sa+(ta-sa)*e;
      if(ap<.02&&af<.02)continue;
      if(af>=.02){
        var ma=1,mxx=0,myy=0;
        if(f1&&sa>=.02){mo(f1,i,sx,sy,tt);mxx+=MX*w1*2.2;myy+=MY*w1*2.2;ma=MA*w1+(1-w1)}
        if(f2&&ta>=.02){mo(f2,i,tx,ty,tt);mxx+=MX*w2*2.2;myy+=MY*w2*2.2;ma=ma*(1-w2)+MA*w2}
        X+=mxx;Y+=myy;af*=ma*bA;
      }
      if(ap>0){ap*=.94+.06*Math.sin(tt*1.3+PH[i])}
      if(cursor){dx=mx-X;dy=my-Y;dd=dx*dx+dy*dy;if(dd<12100){kk=1-Math.sqrt(dd)/110;X-=dx*kk*.32;Y-=dy*kk*.32}}
      if(hasR){for(var rr=0;rr<ripples.length;rr++){var R2=ripples[rr],rx=X-R2.x,ry=Y-R2.y,rd=Math.sqrt(rx*rx+ry*ry)||1,ring=Math.max(0,1-Math.abs(rd-R2.t*7)/38)*Math.max(0,1-R2.t/70);if(ring>0){X+=rx/rd*ring*14;Y+=ry/rd*ring*14}}}
      if(ap>=.02){ctx.globalAlpha=ap;ctx.drawImage(SPRS[PB[i]],X-ps/2,Y-ps/2,ps,ps)}
      if(af>=.02){var dm=1;if(nVT){var Yp=Y+sy0;for(var q2=0;q2<nVT;q2++){var tr=VT[q2];if(X>tr[0]&&X<tr[2]&&Yp>tr[1]&&Yp<tr[3]){dm=.45;break}}}ctx.globalAlpha=Math.min(1,af*fade*(LGT?1:.95)*dm);ctx.drawImage(((PH[i]*37)%1<.3)?FSP2:fsp,X-fs/2,Y-fs/2,fs,fs)}
    }
    ctx.globalAlpha=1;
    if(hasR){for(var q=0;q<ripples.length;q++)ripples[q].t++;ripples=ripples.filter(function(r){return r.t<70})}
    if(eo>.003)drawCrisp(t,dtp,eo);
    if(capEl){
      var ci=Math.max(1,Math.min(K-1,Math.round(cp))),want=(cp>.6&&Math.abs(cp-ci)<.3&&eo<.05&&F[ci])?(F[ci].cap||''):'';
      if(want&&capTxt!==want)capEl.textContent=want;
      if(++capN%10===0||want!==capTxt){capFree=capIsFree()}
      var show=want&&capFree;
      if(show!==capShown||want!==capTxt){capShown=show;capTxt=want;capEl.classList.toggle('on',!!show)}
    }
  }
  var skipN=0,sv=0,sBoost=0;
  function frame(ts){
    raf=requestAnimationFrame(frame);
    var t0=perf?performance.now():0,dt=Math.min(.05,(ts-last)/1000);last=ts;tNow=ts/1000;
    var sy=window.scrollY;
    tp=posOf(sy+H*.5);
    var oc=cp;cp+=(tp-cp)*(1-Math.exp(-dt*5.5));if(Math.abs(tp-cp)<.0004)cp=tp;
    if(om<1)om=Math.min(1,om+dt/omDur);
    if(ow!==owT)ow=owT>ow?Math.min(owT,ow+dt/.55):Math.max(owT,ow-dt/.8);
    howTick();
    heroVis=cp<1.02;
    /* the field never stops: it redraws every frame while scrolling or interacting, and at half rate when only idling */
    var busy=dirty||Math.abs(sv)>.02||oc!==cp||sy!==lastSY||ripples.length||ow>0||owT>0||(mx>-900&&mxMoved)||om<1;
    if(reduce){sv=0}else{var vel=(sy-lastSY)/Math.max(dt,.001),tg=Math.max(-3,Math.min(3,vel/700));sv+=(tg-sv)*(1-Math.exp(-dt*(Math.abs(tg)>Math.abs(sv)?12:3.3)));sBoost+=sv*dt*2.4;if(Math.abs(sv)>.02)busy=true}
    lastSY=sy;
    if(!busy&&(++skipN&1))return;
    dirty=false;mxMoved=false;frameDraw(ts/1000,dt);if(perf)pm.push(+(performance.now()-t0).toFixed(2));
  }
  var mxMoved=false;

  /* ----- boot ----- */
  readColors();
  function start(){
    layout();
    if(reduce){
      var rq=0;function rs(){rq=0;layout();cp=tp=Math.round(posOf(window.scrollY+H*.5));last=0;frameDraw(0,0)}
      rs();addEventListener('scroll',function(){if(!rq)rq=requestAnimationFrame(rs)},{passive:true});
      d.addEventListener('themechange',function(){readColors();buildFormSprite();mixT=mixV=isLight()?1:0;if(built&&GP){renderScene(0,0);ledStep(1)}rs()});
    }else{
      cp=tp=posOf(window.scrollY+H*.5);last=performance.now();
      raf=requestAnimationFrame(frame);
      d.addEventListener('visibilitychange',function(){
        if(d.hidden){cancelAnimationFrame(raf);raf=0}
        else if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}
      });
      if(fine)d.addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY;mxMoved=true},{passive:true});
      d.addEventListener('pointerleave',function(){mx=my=-999;mxMoved=true});
      d.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('a,button,input,select,.river,.lb,canvas#tap'))return;ripples.push({x:e.clientX,y:e.clientY,t:0});dirty=true});
      d.addEventListener('themechange',function(){readColors();buildFormSprite();mixT=isLight()?1:0;dirty=true});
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
      lw=w;lh=h;built=false;curHow=-2;owT=ow=0;om=1;build(function(){layout();dirty=true;if(reduce){cp=tp=Math.round(posOf(window.scrollY+H*.5));last=0;frameDraw(0,0)}});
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

/* ---------- section centring: when scrolling stops, nudge FORWARD (in the direction of travel) to the next short section's centre. Tall sections scroll freely. ---------- */
(function(){
  var tiles=$$('main>section.tile');if(!tiles.length||!d.body.classList.contains('home')||reduce)return;
  var last=scrollY,dir=0,t=0,busy=false;
  function settle(){
    if(busy||d.hidden||root.classList.contains('lb-open')||window.__howRange||!dir)return;
    var vh=innerHeight,y=scrollY,best=null,bd=1e9;
    tiles.forEach(function(el){
      var h=el.offsetHeight;if(h>vh*1.05)return;
      var top=el.getBoundingClientRect().top+y,c=Math.round(top-(vh-h)/2),dd=(c-y)*dir;
      if(dd>=-3&&dd<=vh*.45&&dd<bd){bd=dd;best=c}
    });
    if(best===null||bd<4)return;
    busy=true;window.scrollTo({top:Math.max(0,best),behavior:'smooth'});setTimeout(function(){busy=false;last=scrollY},700);
  }
  addEventListener('scroll',function(){
    if(busy)return;
    var y=scrollY,dl=y-last;if(Math.abs(dl)>1)dir=dl>0?1:-1;last=y;
    clearTimeout(t);t=setTimeout(settle,190);
  },{passive:true});
  addEventListener('wheel',function(){busy=false},{passive:true});
  addEventListener('touchstart',function(){busy=false},{passive:true});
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
