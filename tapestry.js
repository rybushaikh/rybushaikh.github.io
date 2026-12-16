/* The data tapestry: every stitch is one real month (2003-2026): the average of the NYT and Guardian scary shares from my Fear in the Headlines model.
   Rows of 17 make a square (17 x 17 = 289 cells for 286 months). Scroll states: 1 the square with its reflection, 2 the timeline, 3 the NYT bars from the report. */
(function(){
'use strict';
var D=[["2003-01",4.93,7.71,2.15],["2003-02",5.7,8.52,2.88],["2003-03",7.35,10.7,4.0],["2003-04",7.98,11.22,4.74],["2003-05",7.4,8.97,5.82],["2003-06",6.23,7.15,5.31],["2003-07",3.92,7.83,0.0],["2003-08",7.76,8.26,7.27],["2003-09",5.41,7.33,3.48],["2003-10",4.43,6.92,1.94],["2003-11",5.06,7.1,3.03],["2003-12",6.06,7.95,4.17],["2004-01",6.34,7.67,5.0],["2004-02",6.42,6.99,5.86],["2004-03",4.9,7.73,2.08],["2004-04",6.68,9.15,4.21],["2004-05",7.89,8.24,7.55],["2004-06",5.54,7.63,3.45],["2004-07",5.24,7.17,3.3],["2004-08",7.3,7.17,7.42],["2004-09",5.78,7.65,3.9],["2004-10",6.69,6.69,null],["2004-11",6.18,7.29,5.07],["2004-12",5.68,7.46,3.89],["2005-01",5.19,7.58,2.81],["2005-02",5.06,6.78,3.33],["2005-03",5.77,7.33,4.21],["2005-04",3.98,6.47,1.49],["2005-05",5.87,8.23,3.52],["2005-06",6.6,8.4,4.79],["2005-07",7.84,11.09,4.6],["2005-08",7.2,11.1,3.29],["2005-09",6.65,9.66,3.64],["2005-10",6.53,8.87,4.2],["2005-11",7.35,8.84,5.86],["2005-12",5.11,7.85,2.36],["2006-01",6.72,8.92,4.51],["2006-02",7.01,9.17,4.85],["2006-03",6.1,8.22,3.97],["2006-04",4.88,8.6,1.17],["2006-05",5.67,8.58,2.75],["2006-06",7.75,10.34,5.15],["2006-07",7.34,11.31,3.36],["2006-08",6.31,11.61,1.0],["2006-09",6.08,7.68,4.48],["2006-10",6.3,8.79,3.82],["2006-11",4.89,8.29,1.49],["2006-12",6.02,8.75,3.3],["2007-01",5.12,8.49,1.75],["2007-02",8.03,8.77,7.29],["2007-03",5.18,7.99,2.36],["2007-04",6.85,8.22,5.48],["2007-05",5.26,8.49,2.04],["2007-06",4.79,7.86,1.71],["2007-07",7.24,9.5,4.99],["2007-08",9.4,9.4,null],["2007-09",5.5,6.93,4.07],["2007-10",4.61,7.33,1.89],["2007-11",5.15,6.66,3.65],["2007-12",6.45,8.31,4.59],["2008-01",5.31,7.95,2.68],["2008-02",6.52,8.34,4.7],["2008-03",5.28,6.34,4.21],["2008-04",5.58,6.51,4.65],["2008-05",5.21,7.62,2.8],["2008-06",5.6,6.36,4.83],["2008-07",6.09,6.17,6.02],["2008-08",5.85,8.11,3.58],["2008-09",6.0,7.0,5.0],["2008-10",4.24,5.96,2.52],["2008-11",5.09,6.79,3.38],["2008-12",4.88,6.35,3.4],["2009-01",5.71,7.49,3.94],["2009-02",5.62,7.2,4.05],["2009-03",4.85,6.34,3.37],["2009-04",5.31,7.2,3.42],["2009-05",4.94,7.89,1.99],["2009-06",6.53,6.75,6.31],["2009-07",7.86,8.53,7.19],["2009-08",6.04,8.21,3.86],["2009-09",6.06,7.92,4.19],["2009-10",4.52,6.25,2.79],["2009-11",5.92,7.13,4.71],["2009-12",6.06,6.74,5.38],["2010-01",6.78,8.9,4.67],["2010-02",5.46,8.36,2.56],["2010-03",5.24,6.25,4.24],["2010-04",5.26,7.78,2.75],["2010-05",6.69,8.13,5.25],["2010-06",6.1,7.03,5.17],["2010-07",4.95,7.62,2.27],["2010-08",5.77,9.07,2.46],["2010-09",4.74,6.79,2.69],["2010-10",5.41,6.74,4.09],["2010-11",6.28,6.63,5.93],["2010-12",5.63,7.01,4.24],["2011-01",6.55,8.15,4.95],["2011-02",7.11,9.34,4.87],["2011-03",8.14,12.22,4.07],["2011-04",8.23,11.08,5.38],["2011-05",7.32,11.33,3.31],["2011-06",7.55,9.98,5.12],["2011-07",7.37,9.36,5.37],["2011-08",8.7,11.7,5.7],["2011-09",6.51,9.23,3.78],["2011-10",5.8,7.92,3.67],["2011-11",5.81,7.39,4.22],["2011-12",6.39,8.37,4.4],["2012-01",6.47,7.51,5.43],["2012-02",6.44,7.84,5.03],["2012-03",5.76,8.34,3.17],["2012-04",5.6,7.83,3.38],["2012-05",6.44,7.9,4.97],["2012-06",5.04,8.7,1.39],["2012-07",6.93,9.56,4.29],["2012-08",6.73,10.84,2.61],["2012-09",7.47,8.53,6.41],["2012-10",9.64,9.48,9.79],["2012-11",7.21,10.27,4.14],["2012-12",6.73,9.81,3.65],["2013-01",8.82,11.32,6.31],["2013-02",7.95,11.14,4.76],["2013-03",7.35,9.44,5.25],["2013-04",9.01,11.89,6.13],["2013-05",6.69,9.17,4.2],["2013-06",7.36,9.5,5.21],["2013-07",6.8,9.27,4.33],["2013-08",6.87,8.62,5.11],["2013-09",7.1,9.07,5.13],["2013-10",5.76,7.34,4.17],["2013-11",5.72,8.12,3.32],["2013-12",7.46,8.91,6.01],["2014-01",5.79,9.47,2.1],["2014-02",5.88,7.35,4.41],["2014-03",7.19,10.43,3.95],["2014-04",7.55,9.58,5.52],["2014-05",6.25,9.73,2.77],["2014-06",6.77,9.84,3.7],["2014-07",9.22,11.42,7.02],["2014-08",9.33,13.4,5.26],["2014-09",7.36,10.65,4.06],["2014-10",8.74,10.91,6.57],["2014-11",8.14,9.0,7.29],["2014-12",7.96,9.86,6.05],["2015-01",7.95,10.5,5.4],["2015-02",8.49,9.29,7.69],["2015-03",6.81,9.51,4.12],["2015-04",7.05,9.41,4.68],["2015-05",8.12,8.59,7.65],["2015-06",9.22,10.24,8.2],["2015-07",7.1,8.19,6.01],["2015-08",8.68,11.52,5.85],["2015-09",6.42,8.55,4.29],["2015-10",8.21,9.9,6.53],["2015-11",10.41,10.58,10.25],["2015-12",6.67,10.06,3.27],["2016-01",8.72,9.33,8.12],["2016-02",5.66,8.2,3.12],["2016-03",6.38,8.01,4.75],["2016-04",5.96,7.55,4.37],["2016-05",5.68,7.09,4.27],["2016-06",6.04,8.43,3.65],["2016-07",8.51,9.31,7.72],["2016-08",7.62,9.68,5.56],["2016-09",5.45,7.3,3.6],["2016-10",6.32,8.37,4.28],["2016-11",5.36,6.77,3.96],["2016-12",8.0,7.67,8.33],["2017-01",5.09,6.09,4.1],["2017-02",6.73,6.4,7.06],["2017-03",5.29,7.08,3.51],["2017-04",6.56,7.57,5.56],["2017-05",5.64,7.93,3.35],["2017-06",9.53,8.83,10.23],["2017-07",5.95,7.46,4.44],["2017-08",9.16,10.09,8.23],["2017-09",8.79,9.74,7.85],["2017-10",6.21,8.76,3.67],["2017-11",6.02,7.9,4.13],["2017-12",8.37,7.79,8.96],["2018-01",5.06,7.77,2.35],["2018-02",5.86,7.91,3.82],["2018-03",5.0,7.58,2.43],["2018-04",8.52,8.35,8.7],["2018-05",6.91,7.29,6.53],["2018-06",5.29,7.25,3.32],["2018-07",6.94,8.15,5.73],["2018-08",7.27,7.94,6.6],["2018-09",8.32,7.99,8.64],["2018-10",8.82,9.41,8.22],["2018-11",6.82,8.14,5.49],["2018-12",8.57,8.21,8.94],["2019-01",5.94,8.4,3.47],["2019-02",7.67,7.34,8.0],["2019-03",8.5,9.16,7.85],["2019-04",6.67,9.22,4.11],["2019-05",7.05,8.36,5.75],["2019-06",5.64,7.71,3.57],["2019-07",7.58,9.19,5.96],["2019-08",8.97,10.54,7.41],["2019-09",7.1,8.43,5.76],["2019-10",7.34,10.3,4.38],["2019-11",7.62,7.26,7.97],["2019-12",8.05,9.09,7.02],["2020-01",9.44,10.8,8.09],["2020-02",8.62,8.68,8.56],["2020-03",10.58,9.89,11.28],["2020-04",10.33,8.87,11.79],["2020-05",13.07,10.51,15.62],["2020-06",9.71,9.59,9.83],["2020-07",12.1,9.84,14.35],["2020-08",9.62,8.34,10.91],["2020-09",10.13,9.21,11.06],["2020-10",7.95,8.63,7.27],["2020-11",9.05,7.04,11.05],["2020-12",13.24,9.53,16.96],["2021-01",9.1,9.54,8.66],["2021-02",10.15,8.8,11.5],["2021-03",8.12,9.94,6.31],["2021-04",8.47,9.39,7.56],["2021-05",9.7,10.79,8.61],["2021-06",8.85,9.33,8.37],["2021-07",10.56,12.85,8.28],["2021-08",13.34,16.23,10.46],["2021-09",9.4,9.3,9.5],["2021-10",8.23,8.23,null],["2021-11",8.26,8.26,null],["2021-12",9.94,9.94,null],["2022-01",8.92,11.22,6.62],["2022-02",8.14,10.82,5.46],["2022-03",11.02,11.97,10.08],["2022-04",10.02,11.57,8.47],["2022-05",9.96,11.31,8.61],["2022-06",8.75,10.04,7.46],["2022-07",11.14,11.63,10.64],["2022-08",10.04,11.3,8.79],["2022-09",9.58,10.48,8.67],["2022-10",9.89,9.71,10.08],["2022-11",9.28,9.48,9.09],["2022-12",9.39,9.13,9.65],["2023-01",9.41,10.81,8.02],["2023-02",12.65,10.82,14.48],["2023-03",6.82,9.11,4.53],["2023-04",7.46,8.81,6.11],["2023-05",10.88,9.02,12.74],["2023-06",9.29,10.68,7.91],["2023-07",9.16,10.07,8.25],["2023-08",10.47,13.21,7.73],["2023-09",8.69,9.81,7.57],["2023-10",14.15,15.64,12.66],["2023-11",10.71,13.21,8.21],["2023-12",9.3,11.8,6.81],["2024-01",10.49,11.18,9.8],["2024-02",10.06,9.83,10.29],["2024-03",9.45,9.89,9.01],["2024-04",9.6,10.28,8.92],["2024-05",9.67,9.46,9.88],["2024-06",8.43,10.11,6.75],["2024-07",9.6,10.1,9.09],["2024-08",11.02,10.32,11.71],["2024-09",11.13,13.62,8.64],["2024-10",10.65,10.82,10.48],["2024-11",8.05,9.03,7.07],["2024-12",9.92,12.42,7.43],["2025-01",11.7,12.08,11.33],["2025-02",7.44,9.5,5.39],["2025-03",8.44,9.15,7.73],["2025-04",6.65,9.09,4.2],["2025-05",9.83,8.06,11.61],["2025-06",9.66,12.03,7.29],["2025-07",9.26,13.25,5.26],["2025-08",12.15,10.84,13.45],["2025-09",8.27,9.96,6.58],["2025-10",11.06,10.9,11.22],["2025-11",8.24,9.54,6.94],["2025-12",8.85,11.4,6.31],["2026-01",11.05,13.32,8.78],["2026-02",9.12,8.34,9.91],["2026-03",12.24,13.77,10.71],["2026-04",7.63,9.47,5.8],["2026-05",9.78,10.55,9.01],["2026-06",9.6,11.03,8.16],["2026-07",13.65,13.81,13.48],["2026-08",10.35,11.74,8.96],["2026-09",9.43,8.87,10.0],["2026-10",9.64,9.64,null]];   /* [month, combined, nyt, guardian] */
window.__FEAR=D.map(function(r){return r[1]});
var d=document,root=d.documentElement,track=d.getElementById('peek-track'),stage=d.getElementById('peek-stage'),cv=d.getElementById('tap');
if(!track||!stage||!cv||!cv.getContext)return;
var reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
root.classList.add('tap-on');if(reduce)root.classList.add('tap-static');
var ttl=d.getElementById('tap-title'),fact=d.getElementById('tap-fact');
var g=cv.getContext('2d'),tip=d.getElementById('tap-tip'),copy=d.getElementById('peek-copy'),sub=d.getElementById('tap-sub'),live=d.getElementById('tap-live');
var W=0,H=0,dpr=1,S=[],cell=0,gx=0,gy=0,wide=true,kb=-1,mx=-999,my=-999,hover=null,visible=true,raf=0,P=0,NOTES=[],LINE={},BARS={},BND=[],REF=.38,COLS=17;
var VMIN=4,VMAX=14.2;
function mon(m){return new Date(m+'-01T00:00:00').toLocaleString('en',{month:'short',year:'numeric'})}
var FIRST=D[0][0],LAST=D[D.length-1][0],pk=D[0];D.forEach(function(r){if(r[1]>pk[1])pk=r});
function avg(a){var s=0;a.forEach(function(r){s+=r[1]});return s/a.length}
var early=D.filter(function(r){return r[0]<'2008'}),late=D.filter(function(r){return r[0]>='2024'});
var YR={"guardian":{"2003":3.95,"2004":4.58,"2005":3.66,"2006":3.22,"2007":3.79,"2008":3.96,"2009":4.08,"2010":3.96,"2011":4.57,"2012":4.68,"2013":5.03,"2014":4.96,"2015":6.11,"2016":5.23,"2017":5.85,"2018":5.77,"2019":6.14,"2020":11.4,"2021":8.81,"2022":8.7,"2023":8.62,"2024":9.26,"2025":8.16,"2026":9.33},"nyt":{"2003":8.36,"2004":7.54,"2005":8.52,"2006":9.15,"2007":8.16,"2008":6.95,"2009":7.29,"2010":7.52,"2011":9.69,"2012":8.84,"2013":9.41,"2014":10.15,"2015":9.68,"2016":8.14,"2017":7.97,"2018":8.0,"2019":8.76,"2020":9.23,"2021":10.18,"2022":10.74,"2023":11.13,"2024":10.59,"2025":10.45,"2026":11.01},"abc":{"2003":12.39,"2004":12.29,"2005":11.83,"2006":12.45,"2007":12.82,"2008":13.2,"2009":13.98,"2010":12.19,"2011":12.61,"2012":10.54,"2013":10.77,"2014":10.72,"2015":11.46,"2016":11.88,"2017":11.68,"2018":12.73,"2019":14.01,"2020":16.02,"2021":18.03},"huffpost":{"2012":1.58,"2013":1.43,"2014":3.83,"2015":5.84,"2016":6.84,"2017":6.24,"2018":7.5,"2019":16.42,"2020":11.11,"2021":13.02,"2022":16.02}};/* yearly share of headlines rated scary (%), weighted by headlines scored; source: outlet_monthly.csv. 2026 is Jan-Oct (NYT) / Jan-Sep (Guardian); HuffPost 2022 is Jan-Sep. */
var YEARS=[];for(var yy=2003;yy<=2026;yy++)YEARS.push(yy);
function yavg(k,a,b){var s=0,n=0;for(var y=a;y<=b;y++)if(YR[k][y]!=null){s+=YR[k][y];n++}return n?s/n:null}
var CHEAD='Share of news headlines rated scary, by year: NYT vs Guardian vs others, 2003-2026';
var nytPk=2003,gdLo=2003;YEARS.forEach(function(y){if(YR.nyt[y]>YR.nyt[nytPk])nytPk=y;if(YR.guardian[y]<YR.guardian[gdLo])gdLo=y});
var CFACT='<b>NYT news:</b> '+YR.nyt[2003].toFixed(1)+'% in 2003, peak '+YR.nyt[nytPk].toFixed(1)+'% in '+nytPk+', '+YR.nyt[2026].toFixed(1)+'% in 2026 so far. <b>Guardian:</b> '+YR.guardian[gdLo].toFixed(1)+'% in '+gdLo+' to '+YR.guardian[2026].toFixed(1)+'%. 2026 is partial (to Oct).';
var HEAD1='Every stitch is one month: share of NYT + Guardian news headlines rated scary, '+mon(FIRST)+' to '+mon(LAST);
var FACT1='<b>Peak: '+mon(pk[0])+', '+pk[1].toFixed(1)+'%</b> of headlines scary. '+late.length+' months of 2024-26 averaged <b>'+avg(late).toFixed(1)+'%</b>, against '+avg(early).toFixed(1)+'% in 2003-07.';
var HEAD2='NYT news only, from the report: share of headlines rated scary';
var FACT2='<b>8.2%</b> in 2017-19, <b>10.7%</b> in 2024-26.';
var notes={'2021-08':'Kabul + wildfires','2023-10':'Gaza','2020-03':'COVID arrives'};
var SUB=['Yearly share of scary headlines. NYT and Guardian in colour, ABC and HuffPost for context. Hover a year.',
 'The same stitches in time order: the average of NYT and Guardian.',
 'NYT news, from the report: <b>8.2%</b> (2017-19) to <b>10.7%</b> (2024-26).'];
var stopsH=[[0,'#16324a'],[.3,'#2f6f7a'],[.55,'#d9c49a'],[.78,'#e8662a'],[1,'#b8321f']],stops=stopsH.map(function(a){return[a[0],[1,3,5].map(function(i){return parseInt(a[1].slice(i,i+2),16)})]});
function col(v){var t=Math.max(0,Math.min(1,(v-VMIN)/(VMAX-VMIN)));for(var i=1;i<stops.length;i++)if(t<=stops[i][0]){var a=stops[i-1],b=stops[i],k=(t-a[0])/(b[0]-a[0]);return a[1].map(function(x,j){return x+(b[1][j]-x)*k})}return stops[4][1]}
var SPR=[],NB=40;
function sprite(k){
  if(SPR[k])return SPR[k];
  var c=col(VMIN+(k/(NB-1))*(VMAX-VMIN)),sz=64,cvs=d.createElement('canvas');cvs.width=cvs.height=sz;var x=cvs.getContext('2d'),r=22,cx=32,cy=32,R=c[0],G=c[1],B=c[2];
  x.lineCap='round';
  x.lineWidth=r*.62;x.strokeStyle='rgb('+(R*.55|0)+','+(G*.55|0)+','+(B*.55|0)+')';x.beginPath();x.moveTo(cx-r*.62,cy-r*.62+1.5);x.lineTo(cx+r*.62,cy+r*.62+1.5);x.moveTo(cx+r*.62,cy-r*.62+1.5);x.lineTo(cx-r*.62,cy+r*.62+1.5);x.stroke();
  var gr=x.createLinearGradient(cx-r,cy-r,cx+r,cy+r);gr.addColorStop(0,'rgb('+Math.min(255,R+60)+','+Math.min(255,G+55)+','+Math.min(255,B+45)+')');gr.addColorStop(.5,'rgb('+(R|0)+','+(G|0)+','+(B|0)+')');gr.addColorStop(1,'rgb('+(R*.55|0)+','+(G*.55|0)+','+(B*.55|0)+')');
  x.lineWidth=r*.5;x.strokeStyle=gr;x.beginPath();x.moveTo(cx-r*.6,cy-r*.6);x.lineTo(cx+r*.6,cy+r*.6);x.stroke();x.beginPath();x.moveTo(cx+r*.6,cy-r*.6);x.lineTo(cx-r*.6,cy+r*.6);x.stroke();
  x.lineWidth=r*.12;x.strokeStyle='rgba(255,255,255,.25)';x.beginPath();x.moveTo(cx-r*.35,cy-r*.5);x.lineTo(cx+r*.1,cy-r*.05);x.stroke();
  return SPR[k]=cvs;
}
function bucket(v){return Math.max(0,Math.min(NB-1,Math.round((v-VMIN)/(VMAX-VMIN)*(NB-1))))}
function css(n){return getComputedStyle(root).getPropertyValue(n).trim()}
var TXT='#efe2c4',MUT='#a9b6b8',ACC='#e8662a',TEAL='#4fa3a5',chartTip=null;
function readTheme(){TXT=css('--text')||TXT;MUT=css('--muted')||MUT;ACC=css('--accent-text')||ACC;TEAL=css('--teal')||TEAL}
function fmt(v){return v==null?'no data':v.toFixed(1)+'%'}

function layout(){
  var r=stage.getBoundingClientRect();W=Math.round(stage.clientWidth);H=Math.round(stage.clientHeight);
  dpr=Math.min(window.devicePixelRatio||1,2);cv.width=W*dpr;cv.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);
  wide=W>860;
  var X0,X1,tTop,tBot,notesZ;
  if(wide){var cr=copy.getBoundingClientRect().right-r.left;X0=cr+24;X1=W-140;tTop=132;tBot=H-96;notesZ=Math.min(170,Math.max(0,(X1-X0)-300))}
  else{var cb=copy.getBoundingClientRect().bottom-r.top;X0=16;X1=W-66;tTop=cb+54;tBot=H-58;notesZ=0}
  var availW=X1-X0-notesZ,availH=tBot-tTop-18;
  var Ssz=Math.min(availW,availH/(1+REF));
  cell=Ssz/COLS;gx=X0+notesZ+(availW-Ssz)/2;gy=tTop+14;
  var gb=gy+cell*COLS*(1+REF);
  var lx0=X0+(wide?10:0),lx1=X1+(wide?24:0),ly0=tTop+availH*.08,ly1=tTop+availH*.74;
  LINE={lx0:lx0,lx1:lx1,ly0:ly0,ly1:ly1};
  S=[];
  D.forEach(function(row,i){
    var rw=Math.floor(i/COLS),cl=i%COLS;
    S.push({i:i,m:row[0],v:row[1],n:row[2],gu:row[3],b:bucket(row[1]),bN:bucket(row[2]),A:[gx+cl*cell+cell/2,gy+rw*cell+cell/2],B:[lx0+(i/(D.length-1))*(lx1-lx0),ly1-(row[1]-3)/(15-3)*(ly1-ly0)],C:null,x:null,y:null});
  });
  var bw=Math.min(wide?150:100,availW*.3),bx=[(X0+X1)/2-bw-14,(X0+X1)/2+14],base=tTop+availH*.76,unit=(availH*.56)/11;
  var per=[S.filter(function(s){return s.m>='2017'&&s.m<'2020'}),S.filter(function(s){return s.m>='2024'})];
  per.forEach(function(arr,k){
    var val=[8.2,10.7][k],hh=val*unit,cols=Math.max(3,Math.round(Math.sqrt(arr.length*bw/hh))),rws=Math.ceil(arr.length/cols),cwb=bw/cols,rhb=hh/rws;
    arr.forEach(function(s,j){s.C=[bx[k]+(j%cols)*cwb+cwb/2,base-Math.floor(j/cols)*rhb-rhb/2];s.cwb=cwb;s.rhb=rhb});
  });
  S.forEach(function(s){s.A=s.B;if(!s.C)s.C=[s.B[0],H+60];s.x=s.A[0];s.y=s.A[1]});
  BARS={bx:bx,bw:bw,base:base,unit:unit};
  /* drawn extent of the graph in each state: headline sits just above, fact just below */
  var y14=ly1-(14-3)/12*(ly1-ly0);
  BND=[{t:ly0-14,b:ly1+36,c:(lx0+lx1)/2,w:lx1-lx0},{t:y14-18,b:ly1+36,c:(lx0+lx1)/2,w:lx1-lx0},{t:base-10.7*unit-14-(wide?34:26)-2,b:base+50,c:(bx[0]+bx[1]+bw)/2,w:bx[1]+bw-bx[0]}];
  draw.st=-1;
  NOTES=[];
  if(false){['2020-03','2021-08','2023-10'].forEach(function(m,k){var s=S.filter(function(t){return t.m===m})[0];if(s)NOTES.push({s:s,t:notes[m],dy:[-8,0,8][k]})})}
  draw();
}
function place(k){
  var b=BND[k];if(!b)return;
  var w=Math.min(W-16,Math.max(wide?500:280,b.w+(wide?90:30))),l=Math.max(8,Math.min(W-8-w,b.c-w/2));
  [ttl,fact].forEach(function(e){e.style.width=w.toFixed(0)+'px';e.style.left=l.toFixed(0)+'px'});
  var th=ttl.offsetHeight||36,top=Math.max(8,b.t-th-10),ft=Math.min(H-fact.offsetHeight-4,b.b+10);
  ttl.style.top=top.toFixed(0)+'px';fact.style.top=ft.toFixed(0)+'px';
}
function prog(){var max=track.offsetHeight-innerHeight;if(max<=0)return 0;var r=track.getBoundingClientRect();return Math.max(0,Math.min(1,-r.top/max))*3}
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function copyRight(){var r=copy.getBoundingClientRect(),sr=stage.getBoundingClientRect();return r.right-sr.left}
var PERF=/[?&]bgperf/.test(location.search);if(PERF)window.__tap={ms:[]};
function draw(){
  var _t0=PERF?performance.now():0;raf=0;
  P=reduce?0:prog();
  var t1=ease(Math.max(0,Math.min(1,(P-.35)/.6))),t2=ease(Math.max(0,Math.min(1,(P-1.55)/.6))),state=P<.85?0:P<2.05?1:2;
  if(state!==draw.st){draw.st=state;ttl.textContent=[CHEAD,HEAD1,HEAD2][state];fact.innerHTML=[CFACT,FACT1,FACT2][state];place(state);sub.innerHTML=reduce?'NYT news, from the report: <b>8.2%</b> in 2017-19 and <b>10.7%</b> in 2024-26.':SUB[state]}
  g.clearRect(0,0,W,H);
  var now=reduce?0:performance.now();
  g.font='500 11px "JetBrains Mono",monospace';
  var ha=1-t1;
  /* yearly line chart (state 0): NYT and Guardian bold, ABC and HuffPost thin and muted, direct end labels, 2026 dashed as a partial year */
  if(ha>.02){
    var L0=LINE,cx0=L0.lx0,cw=L0.lx1-L0.lx0,cy1=L0.ly1,ch=L0.ly1-L0.ly0,YM=20;
    function X(y){return cx0+(y-2003)/(2026-2003)*cw}
    function Y(v){return cy1-v/YM*ch}
    g.globalAlpha=ha;g.textAlign='left';g.font='500 11px "JetBrains Mono",monospace';
    [0,5,10,15,20].forEach(function(v){g.strokeStyle=MUT;g.globalAlpha=(v?.22:.4)*ha;g.lineWidth=1;g.beginPath();g.moveTo(cx0,Y(v));g.lineTo(cx0+cw,Y(v));g.stroke();g.globalAlpha=.85*ha;g.fillStyle=MUT;g.fillText(v+'%',cx0,Y(v)-4)});
    g.textAlign='center';[2003,2008,2013,2018,2023,2026].forEach(function(yr){g.fillText(String(yr),Math.min(cx0+cw-12,Math.max(cx0+12,X(yr))),cy1+20)});
    var SER=[['abc',MUT,1.6,'ABC',.75],['huffpost',MUT,1.6,'HuffPost',.75],['guardian',TEAL,3.2,'Guardian',1],['nyt',ACC,3.6,'NYT news',1]];
    var LAST={abc:2021,huffpost:2022};
    SER.forEach(function(sr){
      var k=sr[0],yrs=YEARS.filter(function(y){return YR[k][y]!=null}),lastY=yrs[yrs.length-1],partial=(k==='nyt'||k==='guardian')?2026:(k==='huffpost'?2022:null);
      g.strokeStyle=sr[1];g.lineWidth=sr[2];g.lineJoin='round';g.lineCap='round';g.globalAlpha=sr[4]*ha;g.setLineDash([]);
      var full=yrs.filter(function(y){return !(partial&&y===partial)});
      g.beginPath();full.forEach(function(y,i){if(i)g.lineTo(X(y),Y(YR[k][y]));else g.moveTo(X(y),Y(YR[k][y]))});g.stroke();
      if(partial&&YR[k][partial]!=null){var pf=full[full.length-1];g.setLineDash([5,4]);g.beginPath();g.moveTo(X(pf),Y(YR[k][pf]));g.lineTo(X(partial),Y(YR[k][partial]));g.stroke();g.setLineDash([])}
      if(sr[2]>3){yrs.forEach(function(y){g.beginPath();g.arc(X(y),Y(YR[k][y]),y===partial?2.6:3,0,7);g.fillStyle=y===partial?'transparent':sr[1];g.fill();if(y===partial){g.lineWidth=1.6;g.stroke()}})}
      /* direct end label */
      var ex=X(lastY),ey=Y(YR[k][lastY]),lab=sr[3],val=YR[k][lastY].toFixed(1)+'%';
      g.fillStyle=sr[1];g.globalAlpha=ha;g.font=(sr[2]>3?'600 ':'500 ')+(wide?12:11)+'px Inter,sans-serif';
      if(k==='abc'){g.textAlign='right';g.fillText(lab+' to '+lastY,ex+4,ey-9)}
      else if(k==='huffpost'){g.textAlign='left';g.fillText(wide?lab+' to '+lastY:lab,ex+8,ey+4)}
      else{g.textAlign='left';g.fillText(wide?lab+' '+val:lab,ex+9,ey+4)}
    });
    g.setLineDash([]);g.globalAlpha=1;g.textAlign='left';
    /* hover: one year */
    if(ha>.5&&mx>cx0-6&&mx<cx0+cw+6&&my>L0.ly0-10&&my<cy1+4){
      var hy=Math.max(2003,Math.min(2026,Math.round(2003+(mx-cx0)/cw*(2026-2003))));
      g.strokeStyle=TXT;g.globalAlpha=.35;g.lineWidth=1;g.beginPath();g.moveTo(X(hy),L0.ly0-8);g.lineTo(X(hy),cy1);g.stroke();g.globalAlpha=1;
      chartTip={y:hy,html:'<b>'+hy+(hy===2026?' (to Oct)':'')+'</b><br>NYT news '+YR.nyt[hy].toFixed(1)+'%<br>Guardian '+YR.guardian[hy].toFixed(1)+'%'+(YR.abc[hy]!=null?'<br>ABC '+YR.abc[hy].toFixed(1)+'%':'')+(YR.huffpost[hy]!=null?'<br>HuffPost '+YR.huffpost[hy].toFixed(1)+'%':'')};
    }else chartTip=null;
  }else chartTip=null;
  /* line chart axes (state 2) */
  if(t1>0&&t2<1){var L=LINE,aa=t1*(1-t2);g.strokeStyle=MUT;g.fillStyle=MUT;g.lineWidth=1;
    [5,8,11,14].forEach(function(v){var y=L.ly1-(v-3)/(15-3)*(L.ly1-L.ly0);g.globalAlpha=.25*aa;g.beginPath();g.moveTo(L.lx0,y);g.lineTo(L.lx1,y);g.stroke();g.globalAlpha=.85*aa;g.textAlign='left';g.fillText(v+'%',L.lx0,y-4)});
    g.textAlign='center';[2003,2010,2020,2026].forEach(function(yr){var i=D.findIndex(function(r){return r[0].indexOf(String(yr))===0});var x=L.lx0+(i/(D.length-1))*(L.lx1-L.lx0);g.fillText(String(yr),Math.min(L.lx1-12,Math.max(L.lx0+12,x)),L.ly1+30)});g.textAlign='left';g.globalAlpha=1}
  hover=null;
  for(var k=0;k<S.length;k++){
    var s=S[k],tx=s.A[0]+(s.B[0]-s.A[0])*t1,ty=s.A[1]+(s.B[1]-s.A[1])*t1;
    tx+=(s.C[0]-tx)*t2;ty+=(s.C[1]-ty)*t2;
    var f=reduce?1:.18;s.x+=(tx-s.x)*f;s.y+=(ty-s.y)*f;
    var rA=cell*.5,rB=3.8,rxc=s.cwb?s.cwb*.5:3,ryc=s.rhb?s.rhb*.5:3;
    var rx=rA*(1-t1)+rB*t1*(1-t2)+rxc*t2,ry=rA*(1-t1)+rB*t1*(1-t2)+ryc*t2;
    var a2=Math.min(1,t1*1.8);if(t2>0&&!s.cwb)a2=1-t2;
    if(a2<.03)continue;
    if(t1>.5&&Math.abs(mx-s.x)<Math.max(rx,7)&&Math.abs(my-s.y)<Math.max(ry,7))hover=s;
    g.globalAlpha=a2;g.drawImage(sprite(t2>.5?s.bN:s.b),s.x-rx*1.02,s.y-ry*1.02,rx*2.04,ry*2.04);
  }
  g.globalAlpha=1;
  if(kb>=0&&S[kb]){hover=S[kb];var kk=S[kb],kw=Math.max(cell*(1-t1),12);g.strokeStyle=TXT;g.lineWidth=2;g.strokeRect(kk.x-kw/2,kk.y-kw/2,kw,kw)}
  /* hand notes with leader lines (state 1) */
  var na=t1<.5?1-t1*2:0;
  if(na>0&&NOTES.length){g.font='600 21px Caveat,cursive';NOTES.forEach(function(n,k){
    var s=n.s,tw=g.measureText(n.t).width,x1=Math.max(copyRight()+10,gx-cell*.6-18-tw-k*8),y1=s.y+n.dy;
    g.globalAlpha=na;g.fillStyle=ACC;g.textAlign='left';g.fillText(n.t,x1,y1+4);
    g.strokeStyle=ACC;g.lineWidth=1.2;g.setLineDash([3,4]);g.beginPath();g.moveTo(x1+tw+6,y1);g.lineTo(s.x-cell*.42,s.y);g.stroke();g.setLineDash([]);
    g.beginPath();g.arc(s.x-cell*.42,s.y,2.4,0,7);g.fillStyle=ACC;g.fill();g.globalAlpha=1})}
  /* bar labels (state 3) */
  if(t2>.6){var B=BARS,al=(t2-.6)/.4;g.globalAlpha=al;g.textAlign='center';g.fillStyle=TXT;g.font='400 '+(wide?34:26)+'px Gloock,serif';
    ['8.2%','10.7%'].forEach(function(l,i){g.fillText(l,B.bx[i]+B.bw/2,B.base-[8.2,10.7][i]*B.unit-14)});
    g.font='500 12px "JetBrains Mono",monospace';g.fillStyle=MUT;['2017-19','2024-26'].forEach(function(l,i){g.fillText(l,B.bx[i]+B.bw/2,B.base+22)});
    g.font='500 11px "JetBrains Mono",monospace';g.fillStyle=ACC;g.fillText('NYT news, from the report',B.bx[0]+(B.bx[1]+B.bw-B.bx[0])/2,B.base+44);g.textAlign='left';g.globalAlpha=1}
  /* tooltip */
  if(!hover&&chartTip){tip.innerHTML=chartTip.html;tip.style.left=Math.max(8,Math.min(W-170,mx+14))+'px';tip.style.top=Math.max(8,Math.min(H-120,my+14))+'px';tip.style.opacity=1}
  else if(hover){
    var dt=new Date(hover.m+'-01T00:00:00'),lab=dt.toLocaleString('en',{month:'short',year:'numeric'});
    var txt=lab+' · '+hover.v.toFixed(1)+'% combined (NYT '+hover.n.toFixed(1)+'%, '+(hover.gu==null?'no Guardian data':'Guardian '+hover.gu.toFixed(1)+'%')+')';
    tip.innerHTML=lab+' · <b>'+hover.v.toFixed(1)+'%</b> combined<br>NYT '+hover.n.toFixed(1)+'%, '+(hover.gu==null?'no Guardian data':'Guardian '+hover.gu.toFixed(1)+'%')+(notes[hover.m]?'<br>'+notes[hover.m]:'');
    var px=(kb>=0?hover.x:mx),py=(kb>=0?hover.y:my);
    tip.style.left=Math.max(8,Math.min(W-250,px+14))+'px';tip.style.top=Math.max(8,Math.min(H-80,py+14))+'px';tip.style.opacity=1;
    if(kb>=0&&draw.last!==hover.m){draw.last=hover.m;live.textContent=txt+'.'+(notes[hover.m]?' '+notes[hover.m]+'.':'')}
  }else tip.style.opacity=0;
  if(PERF)window.__tap.ms.push(+(performance.now()-_t0).toFixed(2));
  if(visible&&!reduce)raf=requestAnimationFrame(draw);
}
function kick(){if(!raf)raf=requestAnimationFrame(draw)}
function rel(e){var r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;if(kb>=0){kb=-1;draw.last=null}kick()}
addEventListener('pointermove',function(e){if(visible)rel(e)},{passive:true});
cv.addEventListener('pointerdown',rel);
cv.addEventListener('pointerleave',function(){mx=my=-999;kick()});
cv.addEventListener('focus',function(){if(kb<0)kb=S.findIndex(function(s){return s.m==='2021-08'});kick()});
cv.addEventListener('blur',function(){kb=-1;kick()});
cv.addEventListener('keydown',function(e){
  var step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-COLS,ArrowDown:COLS,Home:-9999,End:9999}[e.key];if(step==null)return;
  e.preventDefault();kb=Math.max(0,Math.min(S.length-1,(kb<0?0:kb)+step));kick();
});
if('IntersectionObserver' in window){new IntersectionObserver(function(es){visible=es[0].isIntersecting;if(visible&&!reduce)kick()},{rootMargin:'100px'}).observe(stage)}
var rt=0;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(layout,120)});
d.addEventListener('themechange',function(){readTheme();kick()});
readTheme();layout();
if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){readTheme();layout()});
addEventListener('load',layout);
if(reduce)draw();else kick();
})();
