(function(){
'use strict';
var d=document,root=d.documentElement,$=function(s,c){return(c||d).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))};
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

// theme
var tm=$('#theme');
tm.addEventListener('click',function(){
  var n=root.getAttribute('data-theme')==='light'?'dark':'light';
  root.setAttribute('data-theme',n);
  try{localStorage.setItem('theme',n)}catch(e){}
  var m=$('meta[name=theme-color]');if(m)m.content=n==='light'?'#f7f7f5':'#0b0d12';
});
var tc=$('meta[name=theme-color]');if(tc&&root.getAttribute('data-theme')==='light')tc.content='#f7f7f5';

// mobile menu
var menu=$('#menu'),links=$('#links');
function closeMenu(){links.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open menu')}
menu.addEventListener('click',function(){
  var o=links.classList.toggle('open');
  menu.setAttribute('aria-expanded',o);menu.setAttribute('aria-label',o?'Close menu':'Open menu');
});
links.addEventListener('click',function(e){if(e.target.tagName==='A')closeMenu()});
d.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu()});
d.addEventListener('click',function(e){if(!e.target.closest('.nav'))closeMenu()});

// scroll: progress bar + nav shrink
var bar=$('#progress'),nav=$('#nav'),tick=false;
function onScroll(){
  var h=root.scrollHeight-innerHeight,y=window.scrollY;
  bar.style.transform='scaleX('+(h>0?Math.min(y/h,1):0)+')';
  nav.classList.toggle('scrolled',y>12);
  tick=false;
}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});
onScroll();

// active section
var navLinks=$$('.links a'),map={};
navLinks.forEach(function(a){map[a.getAttribute('href').split('#')[1]]=a});
if('IntersectionObserver' in window){
  var so=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(e.isIntersecting){navLinks.forEach(function(a){a.classList.remove('active')});var a=map[e.target.id];if(a)a.classList.add('active')}
    });
  },{rootMargin:'-45% 0px -50% 0px'});
  $$('main section[id]').forEach(function(s){so.observe(s)});
}

// reveals
if('IntersectionObserver' in window&&!reduce){
  var groups=['.bring>*','.cs-stats>div','.steps>li','.callout','.tbl','.about>*','.timeline>li','.grid2>*','.projects>*','.stats>div','.facts li','.beyond','.contact .wrap>*','section h2','section .eyebrow'];
  var els=[];
  groups.forEach(function(g){$$(g).forEach(function(el,i){
    if(el.closest('.hero')&&!el.closest('.stats'))return;
    if(el.classList.contains('reveal'))return;
    el.classList.add('reveal');el.style.transitionDelay=(Math.min(i,5)*60)+'ms';els.push(el);
  })});
  var ro=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target);
      var t=e.target;setTimeout(function(){t.style.transitionDelay=''},700)}});
  },{threshold:.12,rootMargin:'0px 0px -40px 0px'});
  els.forEach(function(el){ro.observe(el)});
}

// counters
function fmt(n,c){return c?n.toLocaleString('en-US'):String(n)}
function count(el){
  var to=+el.dataset.to,c=el.hasAttribute('data-comma'),t0=performance.now(),dur=900;
  (function step(t){
    var p=Math.min((t-t0)/dur,1),v=Math.round(to*(1-Math.pow(1-p,3)));
    el.textContent=fmt(v,c);if(p<1)requestAnimationFrame(step);
  })(t0);
}
var counters=$$('.count');
if('IntersectionObserver' in window&&!reduce){
  var co=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);co.unobserve(e.target)}})},{threshold:.6});
  counters.forEach(function(el){el.textContent='0';co.observe(el)});
}

// rotating role
var roles=['Data Analyst','BI Analyst','Analytics Engineer','Product Analyst'],rEl=$('#role');
if(rEl&&!reduce){
  var ri=0,ci=roles[0].length,del=true;
  function loop(){
    var w=roles[ri],wait=40;
    if(del){ci--;rEl.textContent=w.slice(0,ci);if(ci===0){del=false;ri=(ri+1)%roles.length;wait=120}}
    else{w=roles[ri];ci++;rEl.textContent=w.slice(0,ci);if(ci===w.length){del=true;wait=1700}}
    setTimeout(loop,wait);
  }
  setTimeout(loop,3000);
}

// show more / less
$$('.more').forEach(function(m,i){
  var b=d.createElement('button');b.type='button';b.className='toggle';
  m.id='more-'+i;b.setAttribute('aria-controls',m.id);
  function label(o){b.textContent=o?'Show less \u25B4':(m.dataset.label||'Show more')+' \u25BE';b.setAttribute('aria-expanded',o)}
  label(false);m.classList.add('collapsed');m.style.height='0px';
  b.addEventListener('click',function(){
    var open=b.getAttribute('aria-expanded')==='true';
    if(open){m.style.height=m.scrollHeight+'px';m.offsetHeight;m.classList.add('collapsed');m.style.height='0px'}
    else{m.classList.remove('collapsed');m.style.height=m.scrollHeight+'px';
      setTimeout(function(){if(b.getAttribute('aria-expanded')==='true')m.style.height=''},280)}
    label(!open);
  });
  m.parentNode.insertBefore(b,m.nextSibling);
});

// copy email
var cb=$('#copy'),cl=$('#copy-label'),live=$('#copy-live'),timer;
if(cb)cb.addEventListener('click',function(){
  var em=cb.dataset.email;
  function done(ok){
    cl.textContent=ok?'Copied!':'Copy failed — '+em;live.textContent=ok?'Email copied':'';
    clearTimeout(timer);timer=setTimeout(function(){cl.textContent=em;live.textContent=''},1800);
  }
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(em).then(function(){done(true)},function(){fallback()})}
  else fallback();
  function fallback(){
    var ta=d.createElement('textarea');ta.value=em;ta.style.position='fixed';ta.style.opacity='0';d.body.appendChild(ta);ta.select();
    var ok=false;try{ok=d.execCommand('copy')}catch(e){}d.body.removeChild(ta);done(ok);
  }
});

// year
var yr=$('#year');if(yr)yr.textContent=new Date().getFullYear();
})();
