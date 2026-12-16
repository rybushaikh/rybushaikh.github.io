/* Procedural koi, drawn with canvas 2D: a 24-segment spine with a travelling body wave, a width profile, kohaku patches, fins that lag and trail.
   Used for the hero painting and for the river page-map. */
(function(){
'use strict';
var N=24;
function lerp(a,b,t){return a+(b-a)*t}
function hash(x,y){var h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return(((h^(h>>>16))>>>0)/4294967295)}
function vn(x,y){var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return lerp(lerp(hash(xi,yi),hash(xi+1,yi),u),lerp(hash(xi,yi+1),hash(xi+1,yi+1),u),v)}
/* organic orange patches in (u along body, v across body) space */
var PATCH=(function(){
  var P=[[.2,.05,.13,.62,0],[.44,-.28,.16,.5,1],[.62,.22,.15,.55,2],[.34,.4,.09,.35,3],[.82,-.05,.1,.5,4],[.07,-.05,.045,.5,5]],out=[];
  P.forEach(function(p){
    var pts=[];for(var k=0;k<18;k++){var a=k/18*Math.PI*2,j=.78+.5*vn(Math.cos(a)*1.7+p[4]*3.1,Math.sin(a)*1.7+p[4]*1.3);pts.push([p[0]+Math.cos(a)*p[2]*j,p[1]+Math.sin(a)*p[3]*j])}
    out.push({pts:pts,hot:(p[4]%3)===0});
  });
  return out;
})();
function prof(u){return u<.3?Math.pow(Math.sin(u/.3*Math.PI/2),.55):Math.max(.07,Math.pow(1-(u-.3)/.7,1.12))}
/* o: {x,y,ang,len,phase,amp,light,mask}  head at (x,y), swimming toward +ang */
function draw(g,o){
  var len=o.len,ph=o.phase||0,amp=o.amp==null?1:o.amp,light=!!o.light,i,sp=[],MW=len*.125;
  for(i=0;i<N;i++){var u=i/(N-1);sp.push({u:u,x:-len*u,y:amp*len*.17*Math.pow(u,1.35)*Math.sin(ph-u*5.4),w:MW*prof(u)})}
  for(i=0;i<N;i++){var a=sp[Math.max(0,i-1)],b=sp[Math.min(N-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;sp[i].nx=-dy/l;sp[i].ny=dx/l}
  function at(u,v){var f=u*(N-1),i0=Math.max(0,Math.min(N-2,Math.floor(f))),t=f-i0,A=sp[i0],B=sp[i0+1],x=lerp(A.x,B.x,t),y=lerp(A.y,B.y,t),nx=lerp(A.nx,B.nx,t),ny=lerp(A.ny,B.ny,t),w=lerp(A.w,B.w,t);return[x+nx*v*w,y+ny*v*w]}
  g.save();g.translate(o.x,o.y);g.rotate(o.ang);
  function body(){g.beginPath();for(i=0;i<N;i++){var s=sp[i];if(i===0)g.moveTo(s.x+s.nx*s.w,s.y+s.ny*s.w);else g.lineTo(s.x+s.nx*s.w,s.y+s.ny*s.w)}
    for(i=N-1;i>=0;i--){var s2=sp[i];g.lineTo(s2.x-s2.nx*s2.w,s2.y-s2.ny*s2.w)}g.closePath()}
  if(o.mask){g.fillStyle='#fff';body();g.fill();g.restore();return}
  /* soft shadow on the water */
  g.save();g.translate(len*.02,len*.05);g.globalAlpha=light?.16:.32;g.fillStyle=light?'#2b3a4a':'#020a10';body();g.fill();g.restore();
  /* tail fin: flowing, translucent, lagging the body wave */
  var tail=sp[N-1],lag=ph-1.15,tl=len*.34,k;
  var tg=g.createLinearGradient(tail.x,tail.y,tail.x-tl,tail.y);tg.addColorStop(0,'rgba(244,231,201,.85)');tg.addColorStop(.55,'rgba(240,160,110,.5)');tg.addColorStop(1,'rgba(240,150,100,.04)');
  g.fillStyle=tg;g.beginPath();g.moveTo(tail.x,tail.y);
  for(k=1;k<=8;k++){var t=k/8,sw=amp*len*.1*Math.sin(lag-t*3.2),fl=tail.w*(1+t*3.4);g.lineTo(tail.x-tl*t,tail.y+sw+fl*Math.sin(t*Math.PI*.7)*.9+sw*.5)}
  for(k=8;k>=1;k--){var t2=k/8,sw2=amp*len*.1*Math.sin(lag-t2*3.2),fl2=tail.w*(1+t2*3.4);g.lineTo(tail.x-tl*t2,tail.y+sw2-fl2*Math.sin(t2*Math.PI*.7)*.9+sw2*.5)}
  g.closePath();g.fill();
  /* pectoral fins paddle */
  var pf=at(.23,0),pw=Math.sin(ph*2.1)*.55;
  [-1,1].forEach(function(sd){
    var p0=at(.23,sd*.95);g.save();g.translate(p0[0],p0[1]);g.rotate(sd*(.9+pw*.5)+Math.PI);g.fillStyle='rgba(244,231,201,.62)';g.beginPath();g.ellipse(len*.07,0,len*.095,len*.032,0,0,7);g.fill();g.restore();
  });
  /* body: cream base with a roundness gradient */
  body();g.fillStyle=light?'#f6ead0':'#efe2c4';g.fill();
  g.save();body();g.clip();
  var hi=g.createLinearGradient(0,-MW,0,MW);hi.addColorStop(0,'rgba(255,255,255,.35)');hi.addColorStop(.35,'rgba(255,255,255,0)');hi.addColorStop(1,'rgba(30,40,60,.3)');
  g.fillStyle=hi;g.fillRect(-len*1.1,-len*.5,len*1.4,len);
  /* kohaku patches, mapped onto the spine */
  PATCH.forEach(function(p){
    g.beginPath();p.pts.forEach(function(q,j){var m=at(Math.max(0,Math.min(1,q[0])),Math.max(-1.05,Math.min(1.05,q[1])));if(j===0)g.moveTo(m[0],m[1]);else g.lineTo(m[0],m[1])});g.closePath();
    var c=at(p.pts[0][0],0),pg=g.createRadialGradient(c[0],c[1]-MW*.25,1,c[0],c[1],len*.14);
    pg.addColorStop(0,p.hot?'#ff9a52':'#f58a45');pg.addColorStop(.6,'#e8662a');pg.addColorStop(1,'#c0401f');g.fillStyle=pg;g.fill();
  });
  /* scale shimmer */
  g.fillStyle=light?'rgba(255,255,255,.28)':'rgba(255,255,255,.2)';
  for(var uu=.12;uu<.92;uu+=.045){for(var vv=-.6;vv<=.61;vv+=.6){var q=at(uu,vv+((Math.round(uu*22)%2)?.3:0)),sh=.5+.5*Math.sin(ph*1.3+uu*14+vv*3);if(sh>.55){g.beginPath();g.arc(q[0],q[1],MW*.07*(.6+sh*.5),0,7);g.fill()}}}
  g.restore();
  g.lineWidth=o.outline||.8;g.strokeStyle=light?'rgba(20,33,43,.45)':'rgba(5,15,25,.6)';body();g.stroke();
  /* dorsal ridge, trailing the wave */
  g.strokeStyle='rgba(235,120,60,.6)';g.lineWidth=Math.max(1.5,len*.012);g.lineCap='round';g.beginPath();
  for(var du=.34;du<=.64;du+=.03){var d0=at(du,.0),lg=Math.sin(ph-du*5.4-.7)*amp*len*.012;if(du<.35)g.moveTo(d0[0],d0[1]+lg);else g.lineTo(d0[0],d0[1]+lg)}g.stroke();
  /* eyes */
  [-1,1].forEach(function(sd){var e=at(.085,sd*.62);g.fillStyle='#0b1620';g.beginPath();g.arc(e[0],e[1],MW*.13,0,7);g.fill();g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.arc(e[0]+MW*.04,e[1]-MW*.04,MW*.04,0,7);g.fill()});
  g.restore();
  /* spine ends, for callers that want to animate dots around the body */
  o.head=[o.x,o.y];
  var c1=Math.cos(o.ang),s1=Math.sin(o.ang);o.tail=[o.x+(-len)*c1,o.y+(-len)*s1];
}
window.Koi={draw:draw};
})();
