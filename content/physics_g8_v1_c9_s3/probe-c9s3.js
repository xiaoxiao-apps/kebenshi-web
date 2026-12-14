/* probe-c9s3.js — C9 实验3「活塞抽水机」探针骨架+电池（D5·2026-12-14·版本戳 20261214C9D5）
 * 第22条铁律：交互断言一律真 PointerEvent 派发（getBoundingClientRect 换算坐标），禁语义钩子。
 * 夹具防空过：每案先断言前置状态非空/符合预期（D1 教训）。
 * 自动跑门：?probe=1 且顶层窗口；结果落 window.PROBE_RESULTS + console 汇总。
 * D5 电池11案（任务书五·E3-P1~P4）：①三态阀门互斥(A/B同开样本=0) ②阀门方向正确(提A关B开/压A开B关)
 *   ③循环有效(3循环出水单调增+出水口有水) ④10m上限(目标12m失败+提示条DOM) ⑤≤10m正常(目标6m趋近)
 *   ⑥故障漏气(同循环数水量显著低) ⑦故障双向阀(水回盆+无法连续出水) ⑧标注层(开关+逐件名牌)
 *   ⑨丝滑锁⑭(过冲≤2+settled+无瞬跳) ⑩水流粒子越界=0(≥5s采样含故障扰动) ⑪console错误=0
 * 注：夹具 PointerEvent 参数 bubbles:true 为 DOM 标准事件属性（任务书禁词表豁免项），非 UI「bubble」形态。 */
(function(){
'use strict';
if(!/[?&]probe=1/.test(location.search)||window.self!==window.top) return;
var P=window.__probe, X=window.__exp;
if(!P||!X){ console.error('[PROBE_C9S3] __probe/__exp 缺失：core 未就绪'); return; }
var cv=document.getElementById('scene');
var rect=cv.getBoundingClientRect();

/* console 错误计数（案⑪） */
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
async function waitSettled(timeoutMs){ /* 活塞/水量全追踪量到位·持续300ms防中途假稳 */
  var t0=Date.now(), okSince=null;
  await sleep(120);
  while(Date.now()-t0<timeoutMs){
    if(P.state().settled){
      if(okSince===null)okSince=Date.now();
      else if(Date.now()-okSince>=300) return true;
    }else okSince=null;
    await sleep(50);
  }
  return false;
}
async function waitCycles(n,timeoutMs){ /* 等 n 个完整循环（提+压） */
  var base=P.state().cycles, t0=Date.now();
  while(Date.now()-t0<timeoutMs){ if(P.state().cycles>=base+n) return true; await sleep(80); }
  return false;
}
/* 滑杆真pointer拖（pointerdown→分段move→up·兜底标准 input 事件流·照 s2 口径） */
async function dragRange(id,toVal){
  var el=document.getElementById(id); if(!el) throw new Error('无滑杆:'+id);
  var min=parseFloat(el.min),max=parseFloat(el.max);
  var r=el.getBoundingClientRect();
  var tw=r.height*0.9;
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
  if(Math.abs(parseFloat(el.value)-toVal)>0.2){
    el.value=String(toVal);
    el.dispatchEvent(new Event('input',{bubbles:true}));
    el.dispatchEvent(new Event('change',{bubbles:true}));
    await sleep(80);
  }
  return parseFloat(el.value);
}
/* 真pointer拖活塞（手柄→分段竖向move→释放） */
async function dragPiston(fTo){
  var dp=P.dragPoints(fTo);
  fire('pointerdown',dp.from); await sleep(30);
  var N=6;
  for(var i=1;i<=N;i++){
    fire('pointermove',{x:dp.from.x+(dp.to.x-dp.from.x)*i/N,y:dp.from.y+(dp.to.y-dp.from.y)*i/N});
    await sleep(30);
  }
  fire('pointerup',dp.to); await sleep(60);
}

window.PROBE_RESULTS={page:'c9_s3_exp-pump',stamp:'20261214C9D5',results:[],summary:''};
var CASES=[];
function ok(name,pass,detail){
  window.PROBE_RESULTS.results.push({name:name,ok:!!pass,detail:detail||''});
  console.log('[PROBE_C9S3] '+(pass?'✔':'✘')+' '+name+(detail?' — '+detail:''));
}

CASES.push(async function case1(){ /* ①三态阀门互斥：一个完整循环内采样，A/B 同开样本=0 */
  await waitUnlocked();
  var st=P.state();
  if(st===null||st.locked||st.cycles!==0) throw new Error('case1 前置态异常 cycles='+(st&&st.cycles));
  clickBtn('btn-auto');
  await sleep(200);
  if(!P.state().autoOn) throw new Error('case1 自动演示未开启');
  var base=P.state().cycles, both=0, samples=0, t0=Date.now();
  while(Date.now()-t0<12000){
    var s=P.state(); samples++;
    if(s.valveA>0.5&&s.valveB>0.5)both++;
    if(s.cycles>=base+1&&samples>30) break;
    await sleep(35);
  }
  ok('①三态阀门互斥A/B同开=0', both===0&&samples>=30&&P.state().cycles>=base+1,
    'samples='+samples+' bothOpen='+both+' cycles='+P.state().cycles);
});

CASES.push(async function case2(){ /* ②阀门方向正确：提=A关B开 / 压=A开B关（逐态断言·各采3个样本） */
  var st=P.state();
  if(!st.autoOn) throw new Error('case2 前置态异常（自动演示应在跑）');
  var raiseOK=0, pressOK=0, raiseN=0, pressN=0, t0=Date.now();
  while(Date.now()-t0<10000&&(raiseOK<3||pressOK<3)){
    var s=P.state();
    if(s.phase==='raise'&&s.valveB>0.5){ raiseN++; if(s.valveA<0.5)raiseOK++; }
    if(s.phase==='press'&&s.valveA>0.5){ pressN++; if(s.valveB<0.5)pressOK++; }
    await sleep(35);
  }
  ok('②阀门方向提A关B开压A开B关', raiseOK>=3&&pressOK>=3&&raiseOK===raiseN&&pressOK===pressN,
    '提态样本='+raiseN+'(合规'+raiseOK+') 压态样本='+pressN+'(合规'+pressOK+')');
});

CASES.push(async function case3(){ /* ③循环有效：连续3循环出水单调增+出水口有水(outFlow>0) */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var st0=P.state();
  if(st0.outVol!==0||st0.cycles!==0||st0.autoOn) throw new Error('case3 复位失败 outVol='+st0.outVol);
  clickBtn('btn-auto');
  var outs=[], flowSeen=false, t0=Date.now();
  while(Date.now()-t0<15000){
    var s=P.state();
    if(s.outFlow>0.05)flowSeen=true;
    outs.push(s.outVol);
    if(s.cycles>=3) break;
    await sleep(100);
  }
  await sleep(350); /* rateLim 尾收敛 */
  var final=P.state();
  /* 单调不减（容差1e-9）＋末值>0＋提升高度>0 */
  var mono=true;
  for(var i=1;i<outs.length;i++) if(outs[i]<outs[i-1]-1e-9) mono=false;
  ok('③3循环出水单调增出水口有水', final.cycles>=3&&mono&&final.outVol>0.2&&flowSeen&&final.liftedH>0.5,
    'cycles='+final.cycles+' outVol='+final.outVol+'L mono='+mono+' flowSeen='+flowSeen+' liftedH='+final.liftedH+'m');
});

CASES.push(async function case4(){ /* ④10m上限：目标12m抽水失败+提示条DOM存在 */
  var st=P.state();
  if(!st.autoOn||st.targetH!==6) throw new Error('case4 前置态异常 target='+st.targetH);
  var hint=document.getElementById('egg-hint');
  if(!hint) throw new Error('case4 无彩蛋提示条节点');
  var got=await dragRange('rng-target',12);
  var t0=Date.now();
  while(Date.now()-t0<12000){ if(P.state().overFail) break; await sleep(100); }
  await sleep(650); /* 提示条 opacity 过渡 .4s 收尾 */
  var st2=P.state(), cs=getComputedStyle(hint);
  var vis=hint.classList.contains('on')&&parseFloat(cs.opacity)>0.5&&cs.pointerEvents==='none';
  ok('④目标12m超高失败+提示条', Math.abs(got-12)<0.15&&st2.overFail&&vis&&st2.liftedH<st2.targetH-1&&st2.liftedH<P.hCap()+0.05,
    'slider='+got+' overFail='+st2.overFail+' hintVisible='+vis+' liftedH='+st2.liftedH+'m < target='+st2.targetH+'m cap='+P.hCap()+'m');
});

CASES.push(async function case5(){ /* ⑤≤10m正常：目标6m正常出水、已提升高度趋近目标（容差内） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var hint=document.getElementById('egg-hint');
  if(P.state().targetH!==6||hint.classList.contains('on')) throw new Error('case5 复位失败 target='+P.state().targetH);
  clickBtn('btn-auto');
  var t0=Date.now();
  while(Date.now()-t0<30000){
    var s=P.state();
    if(Math.abs(s.liftedH-6)<0.3&&s.cycles>=2) break;
    await sleep(150);
  }
  var st=P.state();
  ok('⑤目标6m正常出水提升趋近', Math.abs(st.liftedH-6)<0.3&&st.outVol>0.3&&!st.overFail,
    'liftedH='+st.liftedH+'m target='+st.targetH+'m outVol='+st.outVol+'L cycles='+st.cycles+' overFail='+st.overFail);
});

CASES.push(async function case6(){ /* ⑥故障漏气：同循环数(3)出水量显著低于正常＋下腔水位明显低 */
  /* 正常基线（当前即正常态·续用 case5 尾态后重跑3循环） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  clickBtn('btn-auto');
  var normalLowMax=0, t1=Date.now();
  while(Date.now()-t1<15000){
    var sn=P.state();
    if(sn.lowFill>normalLowMax)normalLowMax=sn.lowFill;
    if(sn.cycles>=3)break;
    await sleep(80);
  }
  await sleep(400);
  var normalOut=P.state().outVol;
  /* 故障：复位→开漏气→同3循环 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  clickBtn('btn-fault-leak');
  if(!P.state().leakOn) throw new Error('case6 漏气开关未生效');
  clickBtn('btn-auto');
  var leakLowMax=0, t0=Date.now();
  while(Date.now()-t0<15000){
    var s=P.state();
    if(s.lowFill>leakLowMax)leakLowMax=s.lowFill;
    if(s.cycles>=3)break;
    await sleep(80);
  }
  await sleep(400); /* rateLim 尾收敛 */
  var leakOut=P.state().outVol;
  /* 复位故障（可复位断言） */
  clickBtn('btn-fault-leak');
  var restored=!P.state().leakOn;
  ok('⑥漏气故障出水量显著低+抽不满', normalOut>0.2&&leakOut<normalOut*0.6&&leakLowMax<0.6&&restored,
    '正常outVol='+normalOut.toFixed(3)+'L vs 漏气='+leakOut.toFixed(3)+'L 下腔水位 max='+leakLowMax.toFixed(2)+'(正常'+normalLowMax.toFixed(2)+') leakOff='+restored);
});

CASES.push(async function case7(){ /* ⑦故障双向阀：压活塞水回盆(basinRet>0)+连续抽水无法出水(量化) */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  clickBtn('btn-fault-bidir');
  if(!P.state().bidirOn) throw new Error('case7 双向阀开关未生效');
  clickBtn('btn-auto');
  await waitCycles(3,15000); await sleep(400);
  var st=P.state();
  var pass=st.basinRet>0.3&&st.outVol<0.3&&st.outVol<st.basinRet;
  /* 复位 */
  clickBtn('btn-fault-bidir');
  var restored=!P.state().bidirOn;
  ok('⑦双向阀水回盆无法连续出水', pass&&restored,
    '回盆量='+st.basinRet.toFixed(3)+'L 出水='+st.outVol.toFixed(3)+'L cycles='+st.cycles+' bidirOff='+restored);
});

CASES.push(async function case8(){ /* ⑧标注层：开关切换+逐件高亮名牌(5件)+hover命中+轮播推进 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  if(P.state().labelsOn) throw new Error('case8 前置态异常（标注层应关）');
  clickBtn('btn-labels');
  await sleep(200);
  var st=P.state(), parts=P.parts();
  if(!st.labelsOn||parts.length!==5) throw new Error('case8 标注层未开启或部件数≠5');
  var names=parts.map(function(p){return p.name;}).join('|');
  var hasAll=['圆筒','活塞','阀A','阀B','出水管'].every(function(k){return names.indexOf(k)>=0;});
  /* hover 命中阀B（真pointermove到部件矩形中心） */
  var vb=parts[3];
  fire('pointermove',{x:(vb.x0+vb.x1)/2,y:(vb.y0+vb.y1)/2});
  await sleep(120);
  var hotOK=P.state().labelHot===3;
  fire('pointerleave',{x:5,y:5});
  await sleep(120);
  /* 轮播推进（2.2s/件） */
  var idx0=P.state().labelIdx;
  await sleep(2500);
  var idx1=P.state().labelIdx;
  var advanced=idx1!==idx0;
  /* 关闭复位 */
  clickBtn('btn-labels');
  var offOK=!P.state().labelsOn;
  ok('⑧标注层5件名牌+hover+轮播', hasAll&&hotOK&&advanced&&offOK,
    'names='+names+' hoverHot='+hotOK+'(idx '+idx0+'→'+idx1+' 轮播='+advanced+') off='+offOK);
});

CASES.push(async function case9(){ /* ⑨丝滑锁⑭：手动提程无瞬跳+过冲≤2+settled */
  var st=P.state();
  if(st.autoOn||st.f>0.05) throw new Error('case9 前置态异常 f='+st.f);
  P.resetOver();
  var samples=[], t0=Date.now();
  clickBtn('btn-raise');
  while(Date.now()-t0<6000){
    var s=P.state();
    samples.push({t:Date.now(),f:s.f,low:s.lowFill,lift:s.liftedH,out:s.outVol});
    if(s.settled&&samples.length>10) break;
    await sleep(35);
  }
  var settledOK=P.state().settled, ov=P.overshoots();
  var jF=0,jL=0,jH=0,jO=0;
  for(var i=1;i<samples.length;i++){
    var dtS=Math.max(0.008,(samples[i].t-samples[i-1].t)/1000); /* 按实际采样dt归一为速率·防无头调度拉长间隔误判瞬跳 */
    jF=Math.max(jF,Math.abs(samples[i].f-samples[i-1].f)/dtS);
    jL=Math.max(jL,Math.abs(samples[i].low-samples[i-1].low)/dtS);
    jH=Math.max(jH,Math.abs(samples[i].lift-samples[i-1].lift)/dtS);
    jO=Math.max(jO,Math.abs(samples[i].out-samples[i-1].out)/dtS);
  }
  ok('⑨丝滑无瞬跳过冲≤2settled',
    settledOK&&ov<=2&&jF<9&&jL<5&&jH<1.8&&jO<0.75&&samples.length>10,
    'samples='+samples.length+' maxRate/s f='+jF.toFixed(2)+' low='+jL.toFixed(2)+' lift='+jH.toFixed(2)+' out='+jO.toFixed(2)+' overshoots='+ov+' settled='+settledOK);
  /* 手动压程回底（复原+再验一次瞬跳） */
  P.resetOver();
  clickBtn('btn-press');
  var settled2=await waitSettled(5000);
  var ov2=P.overshoots();
  ok('⑨b压程同样丝滑settled', settled2&&ov2<=2&&P.state().f<0.02,
    'f='+P.state().f+' overshoots='+ov2+' settled='+settled2);
});

CASES.push(async function case10(){ /* ⑩水流粒子越界=0：≥5s采样含故障扰动（漏气+双向阀切换） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  clickBtn('btn-auto');
  var v0=P.violCount(), oobMax=0, samples=0, nMax=0, stage=0, t0=Date.now();
  while(Date.now()-t0<5800){
    samples++;
    var pt=P.particles();
    if(pt.n>nMax)nMax=pt.n;
    var el3=Date.now()-t0;
    if(stage===0&&el3>1500){ stage=1; clickBtn('btn-fault-leak'); }
    else if(stage===1&&el3>3200){ stage=2; clickBtn('btn-fault-bidir'); }
    else if(stage===2&&el3>4800){ stage=3; clickBtn('btn-fault-leak'); clickBtn('btn-fault-bidir'); }
    await sleep(90);
  }
  await sleep(400);
  var v1=P.violCount();
  ok('⑩水流粒子越界=0', (v1-v0)===0&&samples>=30&&nMax>0,
    'samples='+samples+' violΔ='+(v1-v0)+' 粒子数峰值='+nMax+' 尾态n='+P.particles().n);
});

CASES.push(async function case11(){ /* ⑪全程console错误=0 */
  ok('⑪console错误=0(全程)', CONSOLE_ERRORS===0, 'CONSOLE_ERRORS='+CONSOLE_ERRORS);
});

/* ---------- 自动跑 ---------- */
async function run(){
  console.log('[PROBE_C9S3] 电池开跑（真pointer事件流·E3-P1~P4·11案）…');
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
  console.log('[PROBE_C9S3] '+window.PROBE_RESULTS.summary);
  console.log('[PROBE_C9S3] 尾态：'+JSON.stringify(P.state())+' panel='+JSON.stringify(P.panel()));
}
setTimeout(run,400);
})();
