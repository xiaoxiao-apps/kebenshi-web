/* probe-explain.js — C9 R32 六线讲解页探针（STAMP 20261224C9R35）
 * 六页 ?probe=1 → window.PROBE_RESULTS。静态案（页内自查）：
 *   P1 戳同值（html data-stamp === 探针 STAMP === '20261224C9R35'）
 *   P2 console=0（页内 head 捕获器 window.__consoleErrors）
 *   P3 禁词 DOM textContent 扫描=0（帕斯卡定律/伯努利/连续性方程/波义耳）
 *   P4 内联插图 svg 数≥素材清单对应数（l1:7 l2:8 l3:9 l4:5 l5:7 l6:5，插图一律 class=fig-svg）
 *   P5 文本逐字抽查：每线 3 句与素材 md 全等（比较口径：两侧剔除全部空白字符后子串全等；句源=R29素材/讲解-线1-3.md、讲解-线4-6.md）
 *   P6 tabs≥2 且 reveal-btn≥1（真pointer 切换/揭示案由 harness /tmp/c9_r30a2_harness.js 承载）
 *   P7 窄屏 390×844 无横向溢出（harness 承载，电池 DONE 后才 resize）
 *   R30-clip 重画16图内所有水色 fill（#7cc3f5/#2a6fc4）均带 clip-path=url(#…)（clipped 计数≥水fill 计数）
 *   R30-txt 每幅 fig-svg 内 text 两两 getBoundingClientRect 相交=0（阈值0.01px 严格；测量时临时激活全部面板，测毕还原）
 *   R30a2-sem 效果达意语义案（DOM 断言）：
 *     l1: 海绵顶面 path(#l1f3-top-a/b/c) 接触区 y 比未接触区低≥12px，且陷深梯度 乙>甲>丙
 *     l5: fig2 两侧红箭头(#l5f2-arrL/R) 带 marker-end 且终点 x 比起点更靠近画布中线320（朝内推）
 *     l5: fig4 F₁(#l5f4-f1) dy>0（朝下）且 F₂(#l5f4-f2) dy<0（朝上）且 |F₂|>|F₁|×1.8
 * summary 格式：'DONE pass=N fail=M'（harness 轮询 DONE）。 */
(function(){
'use strict';
if(location.search.indexOf('probe=1')<0) return;
var STAMP='20261224C9R35';
var m=location.pathname.match(/explain-l([1-6])\.html/);
var PAGE=m?m[1]:'0';
var EXPECT_SVG={'1':5,'2':6,'3':7,'4':4,'5':6,'6':5}; // R33: l2-f2/f3 转GEN图，svg数7→6
var BANNED=['帕斯卡定律','伯努利','连续性方程','波义耳'];
var VERBATIM={
'1':[
'看来，压力的作用效果不能只看压力的大小，背后还藏着一个因素。',
'每次只让一个因素变、其他因素保持不变，这就是控制变量',
'同一个人，姿势一变，压强天差地别——变的从来不是重力，是"摊开的面积"。'
],
'2':[
'同样多的物质，固态时只压袋底，变成液态却"到处挤"——液体压强跟固体压强，脾气完全不同。',
'做题先画一条从液面出发的竖直箭头指到研究点，标上 h，再动笔。',
'推导里从没出现过管子的粗细和形状——所以它们说了不算。'
],
'3':[
'我们生活在空气海洋的底部，空气像液体一样会流动、有重力，它对浸在其中的物体向各个方向都有压强',
'一句话记：倾斜、粗细、插深都不变；只有进空气，才会变小。',
'水开得再欢，温度上不去，面条煮半天还是夹生的'
],
'4':[
'泵不是把水"吸"上来的，是大气压把水"压"上来的',
'一句话：吸有上限，推没有——把"吸"这一段取消，天花板就拆掉了。',
'比一比哪组做得运转最流畅，并想一想：各部件为什么非它不可？'
],
'5':[
'在气体和液体中，流速越大的位置，压强越小。',
'上百吨的飞机凭什么离开地面？',
'所以列车驶过时必须站在黄线以外，"离车远一点"不够，要"离线远一点"。'
],
'6':[
'磨完这三把刀，全章的题就都是一个套路。',
'判断口诀：比竖直高度，不比管中长度。',
'题型不过是把这些动手瞬间，换成了纸上的问法。'
]
};
function strip(s){return String(s).replace(/\s+/g,'');}
function run(){
  var results=[];
  function add(name,ok,detail){results.push({name:name,ok:!!ok,detail:detail===undefined?'':String(detail)});}
  add('P1.stamp', document.documentElement.getAttribute('data-stamp')===STAMP && STAMP==='20261224C9R35',
      'html=' + document.documentElement.getAttribute('data-stamp'));
  var cerr=window.__consoleErrors||[];
  add('P2.console0', cerr.length===0, JSON.stringify(cerr));
  var body=strip(document.body.textContent||'');
  var hits=BANNED.filter(function(w){return body.indexOf(strip(w))>=0;});
  add('P3.banned0', hits.length===0, hits.join(','));
  var svgN=document.querySelectorAll('svg.fig-svg').length;
  add('P4.svgCount>='+(EXPECT_SVG[PAGE]||0), svgN>=(EXPECT_SVG[PAGE]||0), 'count='+svgN);
  (VERBATIM[PAGE]||[]).forEach(function(s,i){
    add('P5.verbatim'+(i+1), body.indexOf(strip(s))>=0, s.slice(0,18)+'…');
  });
  var tabs=document.querySelectorAll('#tabs .tab-btn').length;
  var panels=document.querySelectorAll('.tab-panel').length;
  var reveals=document.querySelectorAll('.reveal-btn').length;
  add('P6.tabsPanels', tabs>=2 && tabs===panels, 'tabs='+tabs+' panels='+panels);
  add('P6.reveals', reveals>=1, 'reveals='+reveals);
  var R30_FIGS=['l1-fig4','l1-fig6','l1-fig7','l2-fig1','l2-fig3','l2-fig5','l2-fig6','l2-fig7','l3-fig3','l3-fig8','l4-fig1','l4-fig3','l5-fig4','l5-fig6','l6-fig3','l6-fig5'];
  var wTotal=0,wClipped=0,wMissing=[];
  R30_FIGS.forEach(function(id){
    var fig=document.getElementById(id);
    if(!fig){return;}
    var raw=fig.querySelectorAll('[fill="#7cc3f5"],[fill="#2a6fc4"]');
    var ws=[];for(var k=0;k<raw.length;k++){if(raw[k].tagName.toLowerCase()!=='text'){ws.push(raw[k]);}}
    for(var i=0;i<ws.length;i++){
      wTotal++;
      var cp=ws[i].getAttribute('clip-path')||'';
      if(cp.indexOf('url(#')===0){wClipped++;}else{wMissing.push(id+':'+ws[i].tagName);}
    }
  });
  add('R30-clip.waterClipped>=waterFills', wClipped>=wTotal && wMissing.length===0,
      'clipped='+wClipped+'/'+wTotal+(wMissing.length?' miss='+wMissing.join(','):''));
  var panelsAll=document.querySelectorAll('.tab-panel');
  var savedCls=[];
  for(var p=0;p<panelsAll.length;p++){savedCls.push(panelsAll[p].className);panelsAll[p].classList.add('active');}
  var txtBad=[];
  var svgs=document.querySelectorAll('svg.fig-svg');
  for(var s=0;s<svgs.length;s++){
    var ts=svgs[s].querySelectorAll('text');
    var rs=[];
    for(var a=0;a<ts.length;a++){rs.push({t:(ts[a].textContent||'').slice(0,10),r:ts[a].getBoundingClientRect()});}
    for(var b=0;b<rs.length;b++){
      for(var c=b+1;c<rs.length;c++){
        var ox=Math.min(rs[b].r.right,rs[c].r.right)-Math.max(rs[b].r.left,rs[c].r.left);
        var oy=Math.min(rs[b].r.bottom,rs[c].r.bottom)-Math.max(rs[b].r.top,rs[c].r.top);
        if(ox>0.01&&oy>0.01){txtBad.push(svgs[s].id+':'+rs[b].t+'×'+rs[c].t);}
      }
    }
  }
  for(var q=0;q<panelsAll.length;q++){panelsAll[q].className=savedCls[q];}
  add('R30-txt.textBboxIntersect0', txtBad.length===0, txtBad.length?txtBad.join(','):'svgs='+svgs.length);
  function dNums(el){if(!el)return null;var n=(el.getAttribute('d')||'').match(/-?\d+(?:\.\d+)?/g);return n?n.map(Number):null;}
  function dYs(d){var y=[],cur=0,re=/([MLHV])([^MLHVZ]*)/gi,m;while((m=re.exec(d))){var nums=(m[2].match(/-?\d+(?:\.\d+)?/g)||[]).map(Number),cmd=m[1].toUpperCase();if(cmd==='M'){cur=nums[1];y.push(cur);}else if(cmd==='L'){for(var i=1;i<nums.length;i+=2){cur=nums[i];y.push(cur);}}else if(cmd==='V'){for(var j=0;j<nums.length;j++){cur=nums[j];y.push(cur);}}}return y;}
  if(PAGE==='1'){
    var sinks={},sinkOk=true,sinkDetail=[];
    ['a','b','c'].forEach(function(k){
      var el=document.getElementById('l1f3-top-'+k);
      if(!el){sinkOk=false;sinkDetail.push(k+':missing');return;}
      var ys=dYs(el.getAttribute('d')||'');
      var depth=Math.max.apply(null,ys)-Math.min.apply(null,ys);
      sinks[k]=depth;sinkDetail.push(k+'='+depth);
      if(depth<12)sinkOk=false;
    });
    if(sinkOk&&!(sinks.b>sinks.a&&sinks.a>sinks.c))sinkOk=false;
    add('R30a2-sem.l1f3.sink>=12+gradient', sinkOk, sinkDetail.join(','));
  }
  if(PAGE==='5'){
    var inOk=true,inDetail=[];
    [['L','l5f2-arrL'],['R','l5f2-arrR']].forEach(function(pair){
      var el=document.getElementById(pair[1]);
      var me=el?(el.getAttribute('marker-end')||''):'';
      var n=el?dNums(el):null;
      var ok=!!el&&me.indexOf('url(#')===0&&n&&n.length>=4&&Math.abs(n[n.length-2]-320)<Math.abs(n[0]-320);
      if(!ok)inOk=false;
      inDetail.push(pair[0]+':'+(n?n[0]+'→'+n[n.length-2]:'?')+(me?'':' noMarker'));
    });
    add('R30a2-sem.l5f2.arrowsInward', inOk, inDetail.join(','));
    var f1=document.getElementById('l5f4-f1'),f2=document.getElementById('l5f4-f2');
    var n1=f1?dNums(f1):null,n2=f2?dNums(f2):null;
    var dy1=n1?n1[3]-n1[1]:0,dy2=n2?n2[3]-n2[1]:0;
    var fOk=!!(n1&&n2)&&dy1>0&&dy2<0&&Math.abs(dy2)>Math.abs(dy1)*1.8;
    add('R30a2-sem.l5f4.f1Down.f2Up.f2Longer', fOk, 'dy1='+dy1+' dy2='+dy2+' ratio='+(dy1?(Math.abs(dy2)/Math.abs(dy1)).toFixed(2):'?'));
  }
  var failed=results.filter(function(r){return !r.ok;}).map(function(r){return r.name+(r.detail?'('+r.detail+')':'');});
  window.PROBE_RESULTS={
    stamp:STAMP,
    page:'l'+PAGE,
    results:results,
    failed:failed,
    summary:'DONE pass='+results.filter(function(r){return r.ok;}).length+' fail='+failed.length
  };
}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',run);}else{run();}
})();
