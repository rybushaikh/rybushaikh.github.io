/* page backdrop: loads only the active theme's nebula and pans it from top to bottom over the whole page (parallax).
   The pan is a pure transform on a composited layer; sizes are cached and only re-read on resize / load, never per scroll frame. */
(function(){
  var r=document.documentElement,n=document.querySelector('.nebula');if(!n)return;
  var img=document.createElement('img');img.alt='';img.decoding='async';n.appendChild(img);
  var q=0,ih=0,vh=0,mx=1,ty=-1;
  function src(){var u='images/nebula-'+(r.getAttribute('data-theme')==='light'?'light':'dark')+'.jpg';if(img.getAttribute('src')!==u)img.setAttribute('src',u)}
  function measure(){ih=img.offsetHeight||innerWidth*3;vh=innerHeight;mx=Math.max(1,r.scrollHeight-vh)}
  function f(){q=0;var p=Math.min(1,Math.max(0,scrollY/mx)),y=Math.round(-Math.max(0,ih-vh)*p*2)/2;if(y!==ty){ty=y;img.style.transform='translate3d(0,'+y+'px,0)'}}
  function k(){if(!q)q=requestAnimationFrame(f)}
  function re(){measure();ty=-1;k()}
  src();img.addEventListener('load',re);addEventListener('scroll',k,{passive:true});addEventListener('resize',re);addEventListener('load',re);
  if('ResizeObserver' in window)new ResizeObserver(re).observe(document.body);
  re();
  document.addEventListener('themechange',function(){src();n.classList.remove('fx');void n.offsetWidth;n.classList.add('fx')});
  new MutationObserver(src).observe(r,{attributes:true,attributeFilter:['data-theme']});

  /* light theme: read the image's brightness under each text block and flip the ink to light where the image is deep teal */
  (function(){
    var SEL='.eyebrow,h1,h2,.lead,.role,.mono-note,.tap-line,.tap-sub,.tap-title,.tap-fact,.q-help,.impact-n dt,.impact-n dd,.hero-copy p,.ghead-t p,.rail-dot span,.contact-links',
        SKIP='.card,.hs-card,.about,.g-stage,.tbl,.q-code,.q-bars,.po,.lb,.nav,.river,.strip,figure,.q-drop',
        W=64,lum=null,LH=0,els=[],live=[],pg=[],pq=0,pt=0;
    function isL(){return r.getAttribute('data-theme')==='light'}
    function build(){
      lum=null;if(!isL())return;
      var M=window.__NEB_LUM;if(M&&M.d){lum=new Float32Array(M.d.length);for(var k=0;k<M.d.length;k++)lum[k]=M.d[k]/255;LH=M.h;return}
      if(!img.naturalWidth)return;
      try{var c=document.createElement('canvas'),h=Math.max(1,Math.round(W*img.naturalHeight/img.naturalWidth));c.width=W;c.height=h;var x=c.getContext('2d');x.drawImage(img,0,0,W,h);var d=x.getImageData(0,0,W,h).data,L=new Float32Array(W*h),i,j,v;
        for(i=0;i<W*h;i++){j=i*4;v=[d[j],d[j+1],d[j+2]].map(function(u){u/=255;return u<=.04045?u/12.92:Math.pow((u+.055)/1.055,2.4)});L[i]=.2126*v[0]+.7152*v[1]+.0722*v[2]}
        lum=L;LH=h}catch(e){lum=null}
    }
    function collect(){
      var all=[].slice.call(document.querySelectorAll(SEL));els=all.filter(function(e){return !e.closest(SKIP)});
      live=[];pg=[];els.forEach(function(e){var o={e:e,on:false};if(e.closest('#peek-stage,#how,.how-sticky,.how-live'))live.push(o);else pg.push(o)});cache()
    }
    function cache(){pg.forEach(function(o){var b=o.e.getBoundingClientRect();o.t=b.top+scrollY;o.l=b.left;o.w=b.width;o.h=b.height})}
    function sample(top,left,w,h){
      if(!lum||w<2||h<2)return -1;var W2=innerWidth+12,s=0,n=0,a,b,u,v,xi,yi;
      for(a=0;a<4;a++)for(b=0;b<3;b++){
        u=(left+w*(a+.5)/4+6)/W2;v=(top-ty)/ih;v+=h*(b+.5)/3/ih;
        if(u<0||u>=1||v<0||v>=1)continue;xi=Math.min(W-1,u*W|0);yi=Math.min(LH-1,v*LH|0);s+=lum[yi*W+xi];n++}
      return n?s/n:-1;
    }
    function apply(o,L){if(L<0)return;var on=o.on?L<.30:L<.26;if(on!==o.on){o.on=on;o.e.classList.toggle('on-dark',on)}}
    function run(){
      pq=0;if(!lum)return;
      pg.forEach(function(o){apply(o,sample(o.t-scrollY,o.l,o.w,o.h))});
      live.forEach(function(o){var b=o.e.getBoundingClientRect();if(b.bottom>-50&&b.top<innerHeight+50)apply(o,sample(b.top,b.left,b.width,b.height))});
    }
    function go(){if(!pq)pq=requestAnimationFrame(run)}
    function clear(){els.forEach(function(e){e.classList.remove('on-dark')});live.concat(pg).forEach(function(o){o.on=false})}
    function all(){clear();if(!isL()){lum=null;return}build();collect();go()}
    var rt=0;function later(){clearTimeout(rt);rt=setTimeout(function(){if(isL()){cache();go()}},120)}
    img.addEventListener('load',function(){setTimeout(all,0)});
    addEventListener('scroll',go,{passive:true});addEventListener('resize',function(){later()});addEventListener('load',function(){setTimeout(all,200)});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(isL()){cache();go()}});
    new MutationObserver(function(){setTimeout(all,0)}).observe(r,{attributes:true,attributeFilter:['data-theme']});
    if('ResizeObserver' in window)new ResizeObserver(later).observe(document.body);
    setTimeout(all,600);
  })();
})();
