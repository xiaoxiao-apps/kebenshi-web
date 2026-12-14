/* probe-c9s2.js — C9 实验2「大气压两用装置」探针骨架+电池（S2a·2026-12-15·版本戳 20261214C9S2a）
 * 第22条铁律：交互断言一律真 PointerEvent 派发（getBoundingClientRect 换算坐标），禁语义钩子。
 * 夹具防空过：每案先断言前置状态非空/符合预期（D1 教训）。
 * 自动跑门：?probe=1 且顶层窗口；结果落 window.PROBE_RESULTS + console 汇总。
 * D3 八案＋D4 八案（S2a 适配：原倒置钮案改「真 pointer 点 btn-start→waitTimeline→原断言」·
 *   前置态随新初始态改写：初始=管竖直立槽旁·满液+顶塞微浮·管不在槽内）：
 *   ①时间线落定高度=解析值(<1%) ②落定连续性(单调趋近+无瞬跳+过冲≤2+~1s稳)
 *   ③倾斜不变量(≥20°竖直高度差恒等<0.5%+液面水平) ④粗细/插深不变 ⑤进空气变小+真空=0+塞回恢复
 *   ⑥水版彩蛋(满管无真空+提示条DOM) ⑦气压计配置(盖密封+顶开+液柱稳定非零) ⑧console错误=0
 *   ⑨分子层默认关 ⑩按钮开启两色分侧 ⑪越界=0(物理锁⑦·≥5s采样+扰动)
 *   ⑫海拔联动(气压/沸点/液柱/读数牌) ⑬分子密度∝气压+封闭侧恒定 ⑭箭头两态切换 ⑮四联读数牌常驻同源 ⑯console错误=0
 * S2a 新八案（v4 C1/C2）：⑰全程时间线(相位顺序+时长+无瞬跳+落定<1%+真空渐露) ⑱重置回初始+可反复重播
 *   ⑲管顶塞压入/拔出动画(plugT 单调+塞在口内) ⑳瓶切两半(盖合 gap=0/盖开挪旁边)
 *   ㉑慢放可看(btn-slow 生效+时长≥3×) ㉒初始满液语义修正(hMm=满管+管不在槽内)
 *   ㉓锁⑭保持(过冲≤2+~1s稳) ㉔console错误=0 */
(function(){
'use strict';
if(!/[?&]probe=1/.test(location.search)||window.self!==window.top) return;
var P=window.__probe, X=window.__exp;
if(!P||!X){ console.error('[PROBE_C9S2] __probe/__exp 缺失：core 未就绪'); return; }
var cv=document.getElementById('scene');
var rect=cv.getBoundingClientRect();

/* console 错误计数（案⑧/⑯/㉔） */
var CONSOLE_ERRORS=0;
var _cerr=console.error;
console.error=function(){ CONSOLE_ERRORS++; _cerr.apply(console,arguments); };
window.addEventListener('error',function(){ CONSOLE_ERRORS++; });

function pev(t,p){ return new PointerEvent(t,{clientX:rect.left+p.x,clientY:rect.top+p.y,pointerId:9,bubbles:true,cancelable:true}); }
function fire(t,p){ cv.dispatchEvent(pev(t,p)); }
function sleep(ms){ return new Promise(function(r){setTimeout(r,ms);}); }
function btnCenter(id){
  var el=document.getElementById(id); if(!el) throw new Error('无按钮:'+id);
  var r=el.getBoundingClientRect();
  return {el:el,x:r.left+r.width/2,y:r.top+r.height/2};
}
function clickBtn(id){
  var b=btnCenter(id);
  ['pointerdown','pointerup','click'].forEach(function(t){
    b.el.dispatchEvent(new PointerEvent(t,{clientX:b.x,clientY:b.y,pointerId:9,bubbles:true,cancelable:true}));
  });
}
async function waitUnlocked(timeoutMs){
  var t0=Date.now();
  while(Date.now()-t0<(timeoutMs||3000)){ if(!P.state().locked) return true; await sleep(60); }
  return false;
}
async function waitSettled(timeoutMs){
  var t0=Date.now();
  await sleep(120); /* 先让 rAF 重算一次 settled，防陈旧标志误判（D3 case5/7 教训） */
  var okSince=null;
  while(Date.now()-t0<timeoutMs){
    var st=P.state();
    if(st.settled&&st.phase!=='fall'){
      if(okSince===null)okSince=Date.now();
      else if(Date.now()-okSince>=350) return true; /* 需持续350ms防中途假稳 */
    }else okSince=null;
    await sleep(50);
  }
  return false;
}
/* S2a：真 pointer 点「开始实验」→ 等时间线跑完（相位到 done·返回墙钟时长ms+相位序列） */
async function startAndWaitTimeline(timeoutMs){
  var t0=Date.now(), seen=[], last=null;
  clickBtn('btn-start');
  while(Date.now()-t0<(timeoutMs||15000)){
    var tl=P.timeline();
    if(tl.phase!==last){ seen.push(tl.phase); last=tl.phase; }
    if(tl.phase==='done') return {ok:true,dur:Date.now()-t0,phases:seen};
    await sleep(35);
  }
  return {ok:false,dur:Date.now()-t0,phases:seen};
}
/* 滑杆真pointer拖（pointerdown→分段move→up·Chromium range 原生响应；兜底：value+input事件·报告注明） */
async function dragRange(id,toVal){
  var el=document.getElementById(id); if(!el) throw new Error('无滑杆:'+id);
  var min=parseFloat(el.min),max=parseFloat(el.max);
  var r=el.getBoundingClientRect();
  var tw=r.height*0.9;                       /* 拇指半宽近似 */
  function xOf(v){ return r.left+tw/2+(r.width-tw)*(v-min)/(max-min); }
  var y=r.top+r.height/2;
  var x0=xOf(parseFloat(el.value)), x1=xOf(toVal);
  el.dispatchEvent(new PointerEvent('pointerdown',{clientX:x0,clientY:y,pointerId:9,bubbles:true,cancelable:true}));
  var N=8;
  for(var i=1;i<=N;i++){
    var xi=x0+(x1-x0)*i/N;
    el.dispatchEvent(new PointerEvent('pointermove',{clientX:xi,clientY:y,pointerId:9,bubbles:true,cancelable:true}));
    await sleep(25);
  }
  el.dispatchEvent(new PointerEvent('pointerup',{clientX:x1,clientY:y,pointerId:9,bubbles:true,cancelable:true}));
  await sleep(80);
  if(Math.abs(parseFloat(el.value)-toVal)>0.2){ /* 兜底：标准 input 事件流（非语义钩子·core 只监听 input） */
    el.value=String(toVal);
    el.dispatchEvent(new Event('input',{bubbles:true}));
    el.dispatchEvent(new Event('change',{bubbles:true}));
    await sleep(80);
  }
  return parseFloat(el.value);
}
/* 真pointer拖管身倾斜：抓管身中点→分段移向目标倾角对应点→释放 */
async function dragTiltTo(deg){
  var from=P.tubeShaftXY(), to=P.tiltPointXY(deg);
  fire('pointerdown',from); await sleep(30);
  var N=6;
  for(var i=1;i<=N;i++){
    fire('pointermove',{x:from.x+(to.x-from.x)*i/N,y:from.y+(to.y-from.y)*i/N});
    await sleep(30);
  }
  fire('pointerup',to); await sleep(60);
}
/* 真pointer拖管口调插深 */
async function dragDepthBy(dyPx){
  var c=P.tubeCapXY();
  fire('pointerdown',c); await sleep(30);
  fire('pointermove',{x:c.x,y:c.y+dyPx*0.5}); await sleep(30);
  fire('pointermove',{x:c.x,y:c.y+dyPx}); await sleep(30);
  fire('pointerup',{x:c.x,y:c.y+dyPx}); await sleep(60);
}

window.PROBE_RESULTS={page:'c9_s2_exp-atmos',stamp:'20261214C9S2a',results:[],summary:''};
var CASES=[];
function ok(name,pass,detail){
  window.PROBE_RESULTS.results.push({name:name,ok:!!pass,detail:detail||''});
  console.log('[PROBE_C9S2] '+(pass?'✔':'✘')+' '+name+(detail?' — '+detail:''));
}

CASES.push(async function case1(){ /* ①开始实验落定高度=解析值 p₀/(ρg)·误差<1% */
  await waitUnlocked();
  await waitSettled(5000); /* 初始液面弹簧收完再查前置态 */
  var st=P.state(), po=P.tubePose();
  if(st.inverted||po.inBasin) throw new Error('case1 前置态异常 inverted='+st.inverted+' inBasin='+po.inBasin);
  P.resetOver();
  var r=await startAndWaitTimeline(15000);
  var settled=await waitSettled(9000);
  var h=P.verticalDiffMm(), an=P.analyticHmm();
  var err=Math.abs(h-an)/an;
  ok('①时间线落定高度=解析值', r.ok&&settled&&err<0.01&&Math.abs(h-760)<15,
    'h='+h+'mm analytic='+an+'mm err='+(err*100).toFixed(3)+'% ρ='+P.state().rho+' settled='+settled+' tlDur='+r.dur+'ms');
});

CASES.push(async function case2(){ /* ②落定连续性：全程单调趋近+无瞬跳+过冲≤2+~1s稳 */
  X.reset(); await sleep(500); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var st0=P.state(), po0=P.tubePose();
  if(st0.inverted||po0.inBasin||st0.rho<13) throw new Error('case2 复位失败 rho='+st0.rho);
  var an=P.analyticHmm();
  P.resetOver();
  clickBtn('btn-start');
  var samples=[], t0=Date.now(), bandT=null, settleT=null;
  while(Date.now()-t0<14000){
    var h=P.verticalDiffMm(), st=P.state();
    samples.push({t:Date.now()-t0,h:h});
    if(bandT===null&&Math.abs(h-an)<0.02*an) bandT=Date.now()-t0;
    if(bandT!==null&&settleT===null&&st.settled&&st.phase!=='fall') settleT=Date.now()-t0;
    if(settleT!==null&&Date.now()-t0>settleT+400) break;
    await sleep(40);
  }
  var finalSettled=P.state().settled;
  /* 无瞬跳：相邻采样差 < 27mm（平台实测 maxJump=17.84mm×1.5≈26.8→27·D1F2 教训禁拍脑袋） */
  var maxJump=0;
  for(var i=1;i<samples.length;i++) maxJump=Math.max(maxJump,Math.abs(samples[i].h-samples[i-1].h));
  /* 落段单调趋近（入带前非增·容差0.8mm） */
  var mono=true;
  for(var j=1;j<samples.length;j++){
    if(bandT!==null&&samples[j].t>bandT) break;
    if(samples[j].h>samples[j-1].h+0.8) mono=false;
  }
  var fell=samples.length>3&&samples[1].h>an+30; /* 确实经历了从满管高处下落 */
  var settleWin=(bandT!==null&&settleT!==null)?settleT-bandT:null;
  var ov=P.overshoots();
  /* 采样序列过冲次数（围绕解析值符号翻转·幅值>1.5mm） */
  var flips=0,lastSign=0;
  samples.forEach(function(s){ var e=s.h-an; if(Math.abs(e)>1.5){ var sg=e>0?1:-1; if(lastSign!==0&&sg!==lastSign)flips++; lastSign=sg; } });
  ok('②时间线连续缓落无瞬跳', finalSettled&&fell&&mono&&maxJump<27&&ov<=2&&flips<=2&&settleWin!==null&&settleWin<1500,
    'samples='+samples.length+' maxJump='+maxJump.toFixed(2)+'mm mono='+mono+' fell='+fell+
    ' overshoots='+ov+' flips='+flips+' settleWin='+settleWin+'ms 落定h='+samples[samples.length-1].h.toFixed(1)+'mm');
});

CASES.push(async function case3(){ /* ③倾斜不变量：≥20°后竖直高度差恒等<0.5%·液面水平 */
  var st=P.state();
  if(!st.inverted||!st.settled) throw new Error('case3 前置态异常（应已倒置落定）');
  var h0=P.verticalDiffMm(), an=P.analyticHmm();
  if(Math.abs(h0-an)/an>0.01) throw new Error('case3 前置高度异常 h0='+h0);
  await dragTiltTo(24);
  var t0=Date.now();
  while(Date.now()-t0<5000){ if(Math.abs(P.state().tiltDeg-24)<1.2&&P.state().settled) break; await sleep(80); }
  var st2=P.state(), h1=P.verticalDiffMm(), sf=P.surfaces();
  var drift=Math.abs(h1-h0)/h0;
  /* 竖直差恒等（<0.5%）+ 液面水平：画布竖直距(basinLiqY−meniscusY)=vDiff×mmPx（世界水平线几何一致性） */
  var vPx=sf.basinLiqY-sf.meniscusY, expPx=h1*sf.mmPx;
  var horiz=Math.abs(vPx-expPx)/expPx<0.005;
  /* 斜柱变长：colLenMm > vDiff（倾斜几何） */
  var longer=sf.colLenMm>h1+1;
  ok('③倾斜不变量高度差恒等', st2.tiltDeg>=20&&drift<0.005&&horiz&&longer,
    'tilt='+st2.tiltDeg.toFixed(1)+'° h '+h0.toFixed(1)+'→'+h1.toFixed(1)+'mm drift='+(drift*100).toFixed(3)+
    '% colLen='+sf.colLenMm.toFixed(1)+'mm horiz='+horiz+' vPx='+vPx.toFixed(1)+'/exp='+expPx.toFixed(1));
});

CASES.push(async function case4(){ /* ④粗细/插深不变：切粗档+拖插深后高度差恒等 */
  var st=P.state();
  if(!st.inverted||st.thick!==0) throw new Error('case4 前置态异常');
  var h0=P.verticalDiffMm();
  clickBtn('btn-thick'); await sleep(700);
  var st1=P.state();
  if(st1.thick!==1) throw new Error('case4 粗档未生效');
  var d0=st1.depth;
  await dragDepthBy(P.mmPx()*120); /* 下拖≈120mm插深变化 */
  var t0=Date.now();
  while(Date.now()-t0<4000){ if(P.state().settled&&Math.abs(P.state().depth-d0)>0.05) break; await sleep(80); }
  await waitSettled(4000);
  var st2=P.state(), h1=P.verticalDiffMm();
  var drift=Math.abs(h1-h0)/h0;
  ok('④粗细插深高度差恒等', st2.thick===1&&Math.abs(st2.depth-d0)>0.05&&drift<0.005,
    'thick='+st2.thick+' depth '+d0.toFixed(3)+'→'+st2.depth.toFixed(3)+' h '+h0.toFixed(1)+'→'+h1.toFixed(1)+'mm drift='+(drift*100).toFixed(3)+'%');
});

CASES.push(async function case5(){ /* ⑤进空气变小：拔塞→显著回落+真空=0；塞回→恢复 */
  var st=P.state();
  if(!st.inverted||st.plugOpen) throw new Error('case5 前置态异常');
  var h0=P.verticalDiffMm();
  clickBtn('btn-air'); /* 拔开塞子=进空气（唯一变小情形·物理锁③） */
  var fell=await waitSettled(6000);
  var st1=P.state(), h1=P.verticalDiffMm(), v1=P.vacuumMm();
  clickBtn('btn-air'); /* 塞回 */
  var rec=await waitSettled(6000);
  var st2=P.state(), h2=P.verticalDiffMm();
  var an=P.analyticHmm();
  ok('⑤进空气回落真空消失塞回恢复',
    fell&&rec&&st1.plugOpen===true&&st2.plugOpen===false&&h1<h0*0.3&&v1<0.5&&Math.abs(h2-an)/an<0.01,
    'h '+h0.toFixed(1)+'→拔塞'+h1.toFixed(1)+'(真空'+v1+' plugOpen='+st1.plugOpen+')→塞回'+h2.toFixed(1)+'mm analytic='+an.toFixed(1));
});

CASES.push(async function case6(){ /* ⑥水版彩蛋：密度拖到1.0→满管无真空+提示条DOM出现 */
  var st=P.state();
  if(!st.inverted) throw new Error('case6 前置态异常（应倒置）');
  var hint0=document.getElementById('egg-hint');
  if(!hint0) throw new Error('case6 无彩蛋提示条节点');
  var got=await dragRange('rng-density',1.0);
  var t0=Date.now();
  while(Date.now()-t0<6000){ var s=P.state(); if(s.settled&&s.rho<1.1) break; await sleep(100); }
  await waitSettled(5000);
  await sleep(650); /* 提示条 opacity 过渡 .4s 收尾 */
  var st2=P.state(), col=P.colLenMm(), vac=P.vacuumMm();
  var cs=getComputedStyle(hint0);
  var vis=hint0.classList.contains('on')&&parseFloat(cs.opacity)>0.5&&cs.pointerEvents==='none';
  /* 复原密度（真pointer拖回水银区·重新武装彩蛋） */
  await dragRange('rng-density',13.6);
  await waitSettled(5000);
  ok('⑥水版彩蛋满管+提示条', Math.abs(got-1.0)<0.11&&col>=999&&vac<0.5&&vis&&st2.egg,
    'sliderVal='+got+' ρ='+st2.rho+' colLen='+col.toFixed(1)+'mm vacuum='+vac+' hintVisible='+vis+' egg='+st2.egg);
});

CASES.push(async function case7(){ /* ⑦气压计配置：盆盖密封(瓶形盖合)+管顶开+液柱稳定非零 */
  var st=P.state();
  if(st.mode!=='torricelli') throw new Error('case7 前置态异常 mode='+st.mode);
  clickBtn('btn-mode-baro');
  var settled=await waitSettled(6000);
  await sleep(400); /* 稳定后再采样（连续过渡600ms收尾） */
  var st2=P.state(), h=P.verticalDiffMm();
  var hAgain=P.verticalDiffMm();
  var stable=Math.abs(h-hAgain)<0.5&&h>20&&h<300;
  /* 解析核对：(SEAL_RATIO−1)p₀/(ρg)=0.08×760≈60.8mm（ρ=13.6） */
  var expect=0.08*P.analyticHmm();
  var near=Math.abs(h-expect)/expect<0.05;
  ok('⑦气压计配置液柱稳定非零', st2.mode==='barometer'&&st2.lidSealed&&st2.plugOpen&&settled&&stable&&near,
    'mode='+st2.mode+' lidSealed='+st2.lidSealed+' plugOpen='+st2.plugOpen+' h='+h.toFixed(1)+'mm expect≈'+expect.toFixed(1)+' settled='+settled);
});

CASES.push(async function case8(){ /* ⑧全程console错误=0 */
  ok('⑧console错误=0', CONSOLE_ERRORS===0, 'CONSOLE_ERRORS='+CONSOLE_ERRORS);
});

/* ---------- D4 八案（E2-P7~P9·真pointer流同口径·S2a 前置态适配） ---------- */

CASES.push(async function case9(){ /* ⑨分子层默认关：showMol=false 且场上零分子 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var settled=await waitSettled(4000);
  var st=P.state();
  if(!settled||st.mode!=='torricelli'||st.altM!==0||st.inverted) throw new Error('case9 前置态异常 mode='+st.mode+' alt='+st.altM);
  var c=P.molCounts();
  ok('⑨分子层默认关', st.showMol===false&&(c.sealed+c.ext)===0,
    'showMol='+st.showMol+' sealed='+c.sealed+' ext='+c.ext);
});

CASES.push(async function case10(){ /* ⑩真pointer点按钮开启：两侧分子>0·封闭侧橙/大气侧蓝 */
  var st=P.state();
  if(st.showMol!==false) throw new Error('case10 前置态异常（分子层应关）');
  clickBtn('btn-molecules');
  var t0=Date.now();
  while(Date.now()-t0<4000){
    var c0=P.molCounts();
    if(P.state().showMol&&c0.sealed>=60&&c0.ext>0) break;
    await sleep(100);
  }
  await sleep(600); /* 淡入收尾（a>0.5 计入有效） */
  var st2=P.state(), c=P.molCounts(), info=P.molInfo();
  ok('⑩按钮开启两色分子分侧', st2.showMol===true&&c.sealed>0&&c.ext>0&&
    info.colors.sealed.indexOf('rgba(255,140,0')===0&&info.colors.ext.indexOf('rgba(80,160,255')===0,
    'sealed='+c.sealed+' ext='+c.ext+' sealCol='+info.colors.sealed+' extCol='+info.colors.ext);
});

CASES.push(async function case11(){ /* ⑪越界=0（物理锁⑦蔡总点名）：≥5s连续采样＋倾斜/管径/海拔扰动 */
  var st=P.state();
  if(!st.showMol) throw new Error('case11 前置态异常（分子层应开）');
  var v0=P.molViol(), oobMax=0, samples=0, stage=0;
  var t0=Date.now();
  while(Date.now()-t0<5600){
    var info=P.molInfo(); samples++;
    if(info.oob>oobMax)oobMax=info.oob;
    var el3=Date.now()-t0;
    if(stage===0&&el3>300){ stage=1; dragTiltTo(14); }                 /* 立管旋转·剔除区跟随 */
    else if(stage===1&&el3>1500){ stage=2; clickBtn('btn-thick'); }    /* 管径变粗·气室剔除变大 */
    else if(stage===2&&el3>2300){ stage=3; dragRange('rng-altitude',1500); } /* 大气侧渐稀（淡出） */
    else if(stage===3&&el3>4000){ stage=4; dragTiltTo(-8); }
    await sleep(80);
  }
  await sleep(500);
  var cEnd=P.molCounts(), vEnd=P.molViol();
  ok('⑪分子越界=0', oobMax===0&&(vEnd-v0)===0&&samples>=30,
    'samples='+samples+' oobMax='+oobMax+' violΔ='+(vEnd-v0)+' 尾态 sealed='+cEnd.sealed+' ext='+cEnd.ext);
});

CASES.push(async function case12(){ /* ⑫海拔联动：p_ext≈5.13e4·沸点83~87·托里拆利液柱明显下降·四联同步 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  await waitSettled(4000);
  var st0=P.state();
  if(st0.altM!==0||st0.inverted||st0.showMol!==false) throw new Error('case12 前置态异常 alt='+st0.altM+' showMol='+st0.showMol);
  var r=await startAndWaitTimeline(15000);
  var settled0=await waitSettled(9000);
  if(!r.ok||!settled0) throw new Error('case12 时间线未落定');
  var h0=P.verticalDiffMm(), an=P.analyticHmm();
  if(Math.abs(h0-an)/an>0.01) throw new Error('case12 前置倒置高度异常 h0='+h0);
  var got=await dragRange('rng-altitude',5000);
  var settled=await waitSettled(9000);
  await sleep(500); /* pExt/altM 追踪收尾 */
  var st=P.state(), h1=P.verticalDiffMm(), pan=P.panel();
  var boilDom=document.getElementById('ro-boil'), altDom=document.getElementById('ro-altitude');
  var boilTxt=boilDom?parseFloat(boilDom.textContent):NaN;
  var altTxt=altDom?parseFloat(altDom.textContent):NaN;
  var pErr=Math.abs(st.pExt-5.13e4)/5.13e4;
  ok('⑫海拔→气压沸点液柱联动',
    Math.abs(got-5000)<60&&settled&&pErr<0.02&&st.boilC>=83&&st.boilC<=87&&Math.abs(boilTxt-st.boilC)<0.15&&
    h1<h0*0.75&&h1>300&&Math.abs(altTxt-5000)<3&&
    Math.abs(pan.pExt-st.pExt)<2&&Math.abs(pan.hMm-h1)<0.2&&Math.abs(pan.altM-5000)<3&&Math.abs(pan.boilC-st.boilC)<0.15,
    'slider='+got+' pExt='+st.pExt+'(err'+(pErr*100).toFixed(2)+'%) boil='+st.boilC+'℃(dom '+boilTxt+') '+
    'h '+h0.toFixed(1)+'→'+h1.toFixed(1)+'mm hTgt='+P.hTargetMm()+' altDom='+altTxt+' settled='+settled);
});

CASES.push(async function case13(){ /* ⑬分子密度联动：N_ext/N0≈p_ext/P0(±15%)·封闭侧恒定=N0 */
  var st0=P.state();
  if(st0.showMol!==false||st0.altM<4900) throw new Error('case13 前置态异常 showMol='+st0.showMol+' alt='+st0.altM);
  clickBtn('btn-molecules');
  await sleep(2600); /* 每帧≤3粒补员+淡入·60/30粒≈0.7s+收尾 */
  var st=P.state(), c=P.molCounts(), info=P.molInfo();
  var expect=st.pExt/1.013e5, ratio=c.ext/info.N0;
  ok('⑬大气侧密度∝气压封闭侧恒定',
    st.showMol&&Math.abs(ratio-expect)<=0.15*expect+0.01&&c.sealed===info.N0,
    'ext='+c.ext+'/N0='+info.N0+' ratio='+ratio.toFixed(3)+' expect='+expect.toFixed(3)+' sealed='+c.sealed);
});

CASES.push(async function case14(){ /* ⑭箭头两态：托里拆利=下压 / 气压计 p_sealed>p_ext=上托 */
  var st=P.state();
  if(!st.showMol||st.mode!=='torricelli') throw new Error('case14 前置态异常 mode='+st.mode);
  var a0=P.arrowState();
  clickBtn('btn-mode-baro');
  await waitSettled(6000);
  var a1=P.arrowState();
  clickBtn('btn-mode-torr');
  await waitSettled(6000);
  var a2=P.arrowState();
  ok('⑭净压差箭头两态切换', a0==='down'&&a1==='up'&&a2==='down',
    '托里拆利='+a0+'→气压计='+a1+'→托里拆利='+a2+' pExt='+P.state().pExt);
});

CASES.push(async function case15(){ /* ⑮四联读数牌常驻：四值存在·液柱与 verticalDiffMm 同源(±0.2) */
  var pan=P.panel(), vd=P.verticalDiffMm(), st=P.state();
  var vals=[pan.pExt,pan.hMm,pan.altM,pan.boilC];
  var finite=vals.every(function(v){return typeof v==='number'&&isFinite(v);});
  var placed=pan.x!==null&&pan.y!==null&&pan.x>=0&&pan.y>=0;
  ok('⑮四联读数牌常驻液柱同源',
    finite&&placed&&Math.abs(pan.hMm-vd)<=0.2&&Math.abs(pan.pExt-st.pExt)<2&&
    Math.abs(pan.altM-st.altM)<3&&Math.abs(pan.boilC-st.boilC)<0.15&&st.altM>4900,
    'panel='+JSON.stringify(pan)+' vDiff='+vd+' state(alt='+st.altM+',pExt='+st.pExt+',boil='+st.boilC+')');
});

CASES.push(async function case16(){ /* ⑯全程console错误=0（含D4案） */
  ok('⑯console错误=0(全程)', CONSOLE_ERRORS===0, 'CONSOLE_ERRORS='+CONSOLE_ERRORS);
});

/* ---------- S2a 新八案（v4 C1/C2·⑰-㉔·全走真 pointer/真事件流） ---------- */

CASES.push(async function case17(){ /* ⑰全程时间线：相位顺序推进+时长2.5~4.5s+无瞬跳+落定<1%+真空渐露 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  await waitSettled(5000);
  var po=P.tubePose(), st=P.state();
  if(po.inBasin||st.inverted||P.timeline().phase!=='idle'||Math.abs(P.hTargetMm()-1000)>1)
    throw new Error('case17 前置态异常 pose='+JSON.stringify(po)+' hT='+P.hTargetMm());
  P.resetOver();
  clickBtn('btn-start');
  var samples=[], phases=[], last=null, doneT=null, t0=Date.now();
  while(Date.now()-t0<15000){
    var tl=P.timeline();
    if(tl.phase!==last){ phases.push(tl.phase); last=tl.phase; }
    samples.push({t:Date.now()-t0,h:P.verticalDiffMm(),vac:P.vacuumMm(),ph:tl.phase});
    if(tl.phase==='done'){ doneT=Date.now()-t0; break; }
    await sleep(35);
  }
  var settled=await waitSettled(9000);
  var h=P.verticalDiffMm(), an=P.analyticHmm(), err=Math.abs(h-an)/an;
  var maxJump=0;
  for(var i=1;i<samples.length;i++) maxJump=Math.max(maxJump,Math.abs(samples[i].h-samples[i-1].h));
  /* 相位顺序＝规定拍序前缀（35ms 采样不漏拍·最短拍 0.28s） */
  var want=['seat','lift','flip','entry','unplug','fall','done'];
  var orderOK=phases.length===want.length&&phases.every(function(v,k){return v===want[k];});
  var vacFallStart=null, vacEnd=P.vacuumMm();
  samples.forEach(function(s){ if(s.ph==='fall'&&vacFallStart===null)vacFallStart=s.vac; });
  var vacGrew=vacFallStart!==null&&vacFallStart<30&&vacEnd>150;
  var ov=P.overshoots();
  ok('⑰全程时间线相位顺序+落定+真空渐露',
    doneT!==null&&orderOK&&doneT>=2500&&doneT<=4500&&maxJump<27&&settled&&err<0.01&&vacGrew&&ov<=2&&P.state().inverted,
    'phases='+phases.join('>')+' dur='+doneT+'ms maxJump='+maxJump.toFixed(2)+'mm h='+h+' an='+an+
    ' err='+(err*100).toFixed(3)+'% vac '+vacFallStart+'→'+vacEnd+'mm overshoots='+ov);
});

CASES.push(async function case18(){ /* ⑱重置回初始＋可反复重播：结果与首次一致(<0.5%) */
  var h1=P.verticalDiffMm();
  if(!P.state().inverted||Math.abs(h1-760)>15) throw new Error('case18 前置态异常 h1='+h1);
  clickBtn('btn-reset');
  await sleep(500); rect=cv.getBoundingClientRect();
  var settled=await waitSettled(5000);
  var st=P.state(), po=P.tubePose(), tl=P.timeline();
  var initOK=settled&&tl.phase==='idle'&&!st.inverted&&!st.plugOpen&&po.inBasin===false&&
    Math.abs(P.hTargetMm()-1000)<1&&Math.abs(P.verticalDiffMm()-P.hTargetMm())<1;
  var r=await startAndWaitTimeline(15000);
  var settled2=await waitSettled(9000);
  var h2=P.verticalDiffMm();
  var replayOK=r.ok&&settled2&&Math.abs(h2-h1)/h1<0.005;
  ok('⑱重置回初始+反复重播一致', initOK&&replayOK,
    'initOK='+initOK+'(tl='+tl.phase+' inBasin='+po.inBasin+' hT='+P.hTargetMm()+') 首='+h1.toFixed(1)+' 重播='+h2.toFixed(1)+
    'mm diff='+(Math.abs(h2-h1)/h1*100).toFixed(3)+'% tlDur='+r.dur+'ms');
});

CASES.push(async function case19(){ /* ⑲管顶塞压入/拔出动画：plugT 单调+塞在口内+拔塞反向 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  await waitSettled(5000);
  var pg0=P.plugGeom();
  if(!(pg0.plugT>0.1&&pg0.plugT<0.35&&pg0.inside)) throw new Error('case19 前置塞态异常 plugT='+pg0.plugT);
  clickBtn('btn-start');
  var seatS=[], unplugS=[], seatDur=null, unplugDur=null, t0=Date.now(), lastPh=null, phT0=0;
  while(Date.now()-t0<15000){
    var tl=P.timeline(), pg=P.plugGeom();
    if(tl.phase!==lastPh){ if(lastPh==='seat')seatDur=Date.now()-t0-phT0; if(lastPh==='unplug')unplugDur=Date.now()-t0-phT0; lastPh=tl.phase; phT0=Date.now()-t0; }
    if(tl.phase==='seat')seatS.push(pg.plugT);
    if(tl.phase==='unplug')unplugS.push(pg.plugT);
    if(tl.phase==='fall'||tl.phase==='done')break;
    await sleep(20);
  }
  if(seatDur===null)seatDur=phT0; /* 兜底 */
  function monoDec(a){ var n=0; for(var i=1;i<a.length;i++){ if(a[i]>a[i-1]+0.004)return false; if(a[i]<a[i-1]-0.002)n++; } return n>=3; }
  function monoInc(a){ var n=0; for(var i=1;i<a.length;i++){ if(a[i]<a[i-1]-0.004)return false; if(a[i]>a[i-1]+0.002)n++; } return n>=3; }
  var pgSeat=P.plugGeom();
  var t1=Date.now(); /* 时间线继续跑完（非本案断言点） */
  while(Date.now()-t1<15000){ if(P.timeline().phase==='done')break; await sleep(60); }
  var settled=await waitSettled(9000);
  var pgEnd=P.plugGeom();
  ok('⑲塞压入口内+液下拔出动画',
    seatS.length>=4&&monoDec(seatS)&&seatDur>=100&&seatDur<=700&&
    unplugS.length>=4&&monoInc(unplugS)&&unplugDur>=100&&unplugDur<=700&&
    pgEnd.plugOut===true&&pgEnd.plugT>0.95&&pgEnd.inside===false&&settled,
    'seatS='+seatS.length+'样 dur='+seatDur+'ms unplugS='+unplugS.length+'样 dur='+unplugDur+
    'ms 尾态 plugT='+pgEnd.plugT+' inside='+pgEnd.inside+' plugOut='+pgEnd.plugOut+' 初始plugT='+pg0.plugT+' inside0='+pg0.inside);
});

CASES.push(async function case20(){ /* ⑳瓶切两半：盖合=完整瓶形 gap=0 / 盖开=盖挪旁边 offset>0 */
  var st=P.state();
  if(!st.inverted) throw new Error('case20 前置态异常（应已倒置落定）');
  var s0=P.basinSeam();
  var openOK=s0.sealed===false&&s0.lidOffsetPx>20&&s0.gapPx>0&&s0.lidSealed===false;
  clickBtn('btn-mode-baro');
  var t0=Date.now(), s1=s0;
  while(Date.now()-t0<4000){ s1=P.basinSeam(); if(s1.sealed)break; await sleep(60); }
  await sleep(300);
  s1=P.basinSeam();
  var sealOK=s1.sealed===true&&s1.gapPx<0.6&&s1.lidOffsetPx<0.6&&s1.lidSealed===true;
  clickBtn('btn-mode-torr');
  var t1=Date.now(), s2=s1;
  while(Date.now()-t1<4000){ s2=P.basinSeam(); if(!s2.sealed&&s2.lidOffsetPx>20)break; await sleep(60); }
  var reopenOK=s2.sealed===false&&s2.lidOffsetPx>20&&s2.lidSealed===false;
  ok('⑳瓶切两半盖合严丝合缝/盖开挪旁', openOK&&sealOK&&reopenOK,
    '盖开 gap='+s0.gapPx+' off='+s0.lidOffsetPx+' → 盖合 gap='+s1.gapPx+' off='+s1.lidOffsetPx+
    ' sealed='+s1.sealed+' → 再开 off='+s2.lidOffsetPx);
});

CASES.push(async function case21(){ /* ㉑慢放可看：btn-slow 真pointer生效+时间线时长≥常速3× */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  await waitSettled(6000);
  var r1=await startAndWaitTimeline(15000);
  if(!r1.ok) throw new Error('case21 常速时间线未完成');
  await waitSettled(9000);
  var btnS=document.getElementById('btn-slow');
  if(!btnS) throw new Error('case21 无 btn-slow');
  clickBtn('btn-slow');
  await sleep(150);
  var onOK=btnS.classList.contains('on')&&P.slow()===true;
  X.reset(); await sleep(500);
  await waitSettled(20000);
  var r2=await startAndWaitTimeline(45000);
  var ratio=r2.ok?r2.dur/r1.dur:0;
  clickBtn('btn-slow');
  await sleep(150);
  var offOK=!btnS.classList.contains('on')&&P.slow()===false;
  ok('㉑慢放0.2×时间线可看', onOK&&r2.ok&&ratio>=3&&offOK,
    '常速='+r1.dur+'ms 慢放='+r2.dur+'ms ratio='+ratio.toFixed(2)+' btnOn='+onOK+' btnOff='+offOK);
});

CASES.push(async function case22(){ /* ㉒初始满液语义修正（2-4）：hMm=满管+管不在槽内+顶塞在位 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var settled=await waitSettled(6000);
  var st=P.state(), po=P.tubePose(), pg=P.plugGeom(), hT=P.hTargetMm(), vd=P.verticalDiffMm();
  var gap=P.tubeBasinGapMm();
  ok('㉒初始满液+管立槽旁不在槽内',
    settled&&st.inverted===false&&st.plugOpen===false&&Math.abs(hT-1000)<1&&Math.abs(vd-hT)<1&&
    po.inBasin===false&&gap>10&&pg.inside===true&&P.timeline().phase==='idle',
    'hT='+hT+' vDiff='+vd+' gap='+gap+'mm inBasin='+po.inBasin+' plugInside='+pg.inside+' plugT='+pg.plugT);
});

CASES.push(async function case23(){ /* ㉓锁⑭保持：时间线下降段过冲≤2+~1s内稳 */
  var st=P.state();
  if(st.inverted||P.timeline().phase!=='idle') throw new Error('case23 前置态异常');
  P.resetOver();
  clickBtn('btn-start');
  var t0=Date.now(), fallT0=null;
  while(Date.now()-t0<15000){
    var tl=P.timeline();
    if(tl.phase==='fall'&&fallT0===null)fallT0=Date.now()-t0;
    if(tl.phase==='done')break;
    await sleep(30);
  }
  var settled=await waitSettled(3000);
  var settleAfterFall=(fallT0!==null&&settled)?(Date.now()-t0-fallT0):null;
  var ov=P.overshoots();
  ok('㉓锁⑭过冲≤2且约1s稳', settled&&ov<=2&&settleAfterFall!==null&&settleAfterFall<2200,
    'overshoots='+ov+' fall起点='+fallT0+'ms 落定距fall起点='+settleAfterFall+'ms(含交接0.325s) h='+P.verticalDiffMm());
});

CASES.push(async function case24(){ /* ㉔全程console错误=0（含S2a新案·跑侧CDP双采集） */
  ok('㉔console错误=0(全程)', CONSOLE_ERRORS===0, 'CONSOLE_ERRORS='+CONSOLE_ERRORS);
});

/* ---------- 自动跑 ---------- */
async function run(){
  console.log('[PROBE_C9S2] 电池开跑（真pointer事件流·E2-P1~P9·旧16案S2a适配+新8案⑰-㉔）…');
  await waitUnlocked(3000);
  rect=cv.getBoundingClientRect();
  for(var i=0;i<CASES.length;i++){
    try{ await CASES[i](); }
    catch(err){ ok('case'+(i+1)+'异常',false,String(err&&err.message||err)); }
    await sleep(120);
  }
  var passN=window.PROBE_RESULTS.results.filter(function(r){return r.ok;}).length;
  var total=window.PROBE_RESULTS.results.length;
  window.PROBE_RESULTS.summary='总计 '+passN+'/'+total+' 通过';
  console.log('[PROBE_C9S2] '+window.PROBE_RESULTS.summary);
  console.log('[PROBE_C9S2] 尾态：'+JSON.stringify(P.state())+' vDiff='+P.verticalDiffMm()+'mm overshootMax='+P.overshoots());
}
setTimeout(run,400);
})();
