/* probe-c9.js — C9 实验1「水管沙盒+压强计」探针骨架+电池（D2·2026-12-14·版本戳 20261214C9D2）
 * 第22条铁律：电池全部走真 pointer 事件流（PointerEvent 派发·坐标经 getBoundingClientRect 换算），
 *   拖放/旋转/拧阀/塞管全部模拟真人操作路径，禁直改内部状态。
 * 自动跑门：?probe=1 且顶层窗口（iframe 内嵌加载零干扰）；结果落 window.PROBE_RESULTS + console 汇总。
 * D1 电池七案（任务书）：①拼管未注水水量=0 ②吸附后接口偏差=0 ③注水稳定后连通器液面差<容差
 *   ④粒子越界=0 ⑤液面变化过冲≤2 ⑥U形管旋转90°/180°后液面仍齐平且水平 ⑦塞口侧液面停高 */
(function(){
'use strict';
if(!/[?&]probe=1/.test(location.search)||window.self!==window.top) return;
var P=window.__probe, X=window.__exp;
if(!P||!X){ console.error('[PROBE_C9] __probe/__exp 缺失：core 未就绪'); return; }
var cv=document.getElementById('scene');
var rect=cv.getBoundingClientRect();
function pev(t,p){ return new PointerEvent(t,{clientX:rect.left+p.x,clientY:rect.top+p.y,pointerId:7,bubbles:true,cancelable:true}); }
function fire(t,p){ cv.dispatchEvent(pev(t,p)); }
function sleep(ms){ return new Promise(function(r){setTimeout(r,ms);}); }
function cellXY(c,r){ return P.cellCenterXY(c,r); }
function cell(){ return P.grid().cell; }

/* 真pointer拖放：托盘→网格 */
function trayIndexOf(type){ for(var i=0;i<X.tray.length;i++) if(X.tray[i].type===type) return i; return -1; }
async function dragFromTray(type,col,row){
  var ti=trayIndexOf(type); if(ti<0) throw new Error('托盘无此件:'+type);
  var from=P.trayItemCenter(ti), to=cellXY(col,row);
  fire('pointerdown',from);
  await sleep(30);
  fire('pointermove',{x:(from.x+to.x)/2,y:(from.y+to.y)/2});
  await sleep(30);
  fire('pointermove',to);
  await sleep(30);
  fire('pointerup',to);
  await sleep(60);
}
/* 真pointer选中件+点旋转钮 */
function btnCenter(id){
  var el=document.getElementById(id); if(!el) throw new Error('无按钮:'+id);
  var r=el.getBoundingClientRect();
  return {el:el,x:r.left+r.width/2,y:r.top+r.height/2};
}
function clickBtn(id){
  var b=btnCenter(id);
  ['pointerdown','pointerup','click'].forEach(function(t){
    b.el.dispatchEvent(new PointerEvent(t,{clientX:b.x,clientY:b.y,pointerId:7,bubbles:true,cancelable:true}));
  });
}
async function selectPiece(col,row){ var c=cellXY(col,row); fire('pointerdown',c); await sleep(20); fire('pointerup',c); await sleep(40); }
async function rotatePiece(col,row,times){
  await selectPiece(col,row);
  for(var i=0;i<times;i++){ clickBtn('btn-rot'); await sleep(50); }
}
/* 真pointer拧水龙头手轮（点击=开/关切换） */
async function toggleValveByHandle(){
  var h=P.faucetHandleXY(); if(!h) throw new Error('找不到水龙头手轮');
  fire('pointerdown',h); await sleep(20); fire('pointerup',h); await sleep(80);
}
function totalVol(){ var v=0; P.volumes().forEach(function(x){v+=x;}); return v; }
/* 等液面停稳（|h−tgt|<tol 持续 keepMs） */
async function waitSettled(timeoutMs,tolCell,keepMs){
  var t0=Date.now(), okSince=0;
  var tol=(tolCell||0.03)*cell();
  while(Date.now()-t0<timeoutMs){
    var li=P.levelInfo();
    var settled=li.length>0&&li.every(function(d){ return d.tgt===null||Math.abs(d.h-d.tgt)<tol; });
    if(settled){ if(!okSince)okSince=Date.now(); if(Date.now()-okSince>(keepMs||400)) return true; }
    else okSince=0;
    await sleep(100);
  }
  return false;
}
async function waitVol(minV,timeoutMs){
  var t0=Date.now();
  while(Date.now()-t0<timeoutMs){ if(totalVol()>minV) return true; await sleep(100); }
  return totalVol()>minV;
}

/* ---------- 夹具管网（照 grid() 行列·水箱行 tr） ----------
 * 水箱(0,tr) → 出厂龙头(2,tr+1) → 直管A(3,tr+1) → 三通(4,tr+1){W,E,S}
 *   S→竖直管(4,tr+2)rot1 → U形管(4,tr+3)占(4,5)列：口1接竖管·口2(5.5,tr+3)开放
 *   E→直管B(5,tr+1) → 90°弯(6,tr+1)rot1{W,N}：N口(6.5,tr+1)开放朝上
 * 两开放臂高度不同（tr+1 / tr+3）＝连通器等高检验场 */
async function buildFixture(){
  var tr=P.grid().tankRow;
  await dragFromTray('pipe_straight',3,tr+1);
  await dragFromTray('pipe_tee',4,tr+1);
  await dragFromTray('pipe_straight',4,tr+2); await rotatePiece(4,tr+2,1);
  await dragFromTray('pipe_u',4,tr+3);
  await dragFromTray('pipe_straight',5,tr+1);
  await dragFromTray('pipe_bend90',6,tr+1); await rotatePiece(6,tr+1,1);
  /* D1F：夹具完整性断言 — 应落位6件(pipe_straight×3+pipe_tee×1+pipe_u×1+pipe_bend90×1)
   * 加预置 water_tank+faucet_valve 2件 ≥ 8；不满足即抛错终止电池，防空过 */
  if(!(X.state.pieces.length>=8)) throw new Error('夹具落位失败 pieces='+X.state.pieces.length);
}

/* ---------- 电池七案 ---------- */
window.PROBE_RESULTS={page:'c9_s1_exp-fluid',stamp:'20261214C9D2',results:[],summary:''};
var CASES=[];
function ok(name,pass,detail){
  window.PROBE_RESULTS.results.push({name:name,ok:!!pass,detail:detail||''});
  console.log('[PROBE_C9] '+(pass?'✔':'✘')+' '+name+(detail?' — '+detail:''));
}

CASES.push(async function case1(){ /* ①拼管未注水：水量=0 硬断言 */
  await buildFixture();
  await sleep(400);
  var v=totalVol(), st=P.states();
  ok('①拼管未注水水量=0', v===0&&st.every(function(s){return s==='EMPTY';}), 'ΣV='+v+' states='+st.join(','));
});
CASES.push(async function case2(){ /* ②吸附后接口偏差=0 */
  var d=P.snapDev();
  ok('②吸附接口偏差=0', d<0.01, 'maxDev='+d.toFixed(6)+'px');
});
CASES.push(async function case3(){ /* ③注水稳定后连通器液面差<容差（真pointer拧阀） */
  await toggleValveByHandle();
  var got=await waitVol(0.35,15000);
  await toggleValveByHandle(); /* 关阀 */
  var settled=await waitSettled(12000,0.03,500);
  var li=P.levelInfo(), tol=0.02*cell();
  var diffMax=0, hTgtOk=true;
  li.forEach(function(d){ diffMax=Math.max(diffMax,d.diff); if(d.tgt!==null&&Math.abs(d.h-d.tgt)>0.05*cell()) hTgtOk=false; });
  ok('③连通器液面差<容差', got&&settled&&li.length>0&&diffMax<tol&&hTgtOk,
    'ΣV='+totalVol().toFixed(3)+' diffMax='+diffMax.toFixed(4)+'px tol='+tol.toFixed(2)+' settled='+settled);
});
CASES.push(async function case4(){ /* ④粒子越界计数=0（流动中校验） */
  await toggleValveByHandle(); /* 再开阀制造流动 */
  await sleep(2500);
  var n=X.state.particles.length, viol=P.particleViolations();
  await toggleValveByHandle();
  await waitSettled(10000,0.05,400);
  ok('④粒子越界=0', viol===0, 'violations='+viol+' 在途粒子='+n);
});
CASES.push(async function case5(){ /* ⑤液面变化过冲≤2（旋转U形管触发重解算） */
  var tr=P.grid().tankRow;
  P.resetOver();
  await rotatePiece(4,tr+3,1); /* U rot0→rot1 */
  var settled=await waitSettled(8000,0.03,400);
  var ov=P.overshoots();
  ok('⑤过冲≤2', ov<=2&&settled, 'overshoots='+ov+' settled='+settled);
});
CASES.push(async function case6(){ /* ⑥U旋转90°/180°后液面仍齐平且水平（水面不随件转） */
  var tr=P.grid().tankRow, tol=0.02*cell(), pass=true, det=[];
  /* 已到 rot1（90°）：补检 */
  await waitSettled(8000,0.04,300);
  var li1=P.levelInfo();
  li1.forEach(function(d){ if(d.diff>=tol)pass=false; if(d.tgt!==null&&Math.abs(d.h-d.tgt)>0.08*cell())pass=false; });
  det.push('rot1 diff='+li1.map(function(d){return d.diff.toFixed(3);}).join('/'));
  /* rot1→rot2（180°·开口朝下·水排出中动态追踪） */
  await rotatePiece(4,tr+3,1);
  await sleep(900);
  var li2=P.levelInfo();
  li2.forEach(function(d){ if(d.diff>=tol)pass=false; });
  det.push('rot2 diff='+li2.map(function(d){return d.diff.toFixed(3);}).join('/'));
  /* 水面水平性：所有 surfaces==h（全局水平面·不随件旋转） */
  var horiz=li2.every(function(d){ return d.surfaces.every(function(s){return Math.abs(s-d.h)<1e-6;}); });
  /* 转回 rot0 复原（供⑦） */
  await rotatePiece(4,tr+3,2);
  await waitSettled(8000,0.05,300);
  ok('⑥U旋转后液面齐平且水平', pass&&horiz, det.join(' ')+' horiz='+horiz);
});
CASES.push(async function case7(){ /* ⑦塞口侧液面停高（冻结臂） */
  var tr=P.grid().tankRow;
  /* 补水：开阀至 ΣV>1.0 关阀停稳（两臂有水） */
  await toggleValveByHandle();
  var got=await waitVol(0.35,15000);
  await toggleValveByHandle();
  await waitSettled(12000,0.03,400);
  var hBefore=P.levelInfo()[0];
  /* 真pointer拖管塞到 U 口2（5.5格列,tr+3行 的 N 口） */
  var target=null, best=1e9;
  P.openPorts().forEach(function(p){
    var c=cellXY(5,tr+3);
    var d=Math.hypot(p.x-c.x,p.y-c.y);
    if(d<best){best=d;target=p;}
  });
  if(!target) throw new Error('找不到U形管开放口');
  var ti=trayIndexOf('pipe_plug'), from=P.trayItemCenter(ti);
  fire('pointerdown',from); await sleep(30);
  fire('pointermove',{x:target.x,y:target.y}); await sleep(30);
  fire('pointerup',{x:target.x,y:target.y}); await sleep(150);
  var arms=P.plugArmLevel();
  if(!arms.length||arms[0]===null){ ok('⑦塞口侧液面停高',false,'管塞未成冻结臂 arms='+JSON.stringify(arms)); return; }
  var frozenH=arms[0];
  /* 再开阀 1.5s：自由侧液面上升，冻结臂应停高不动 */
  await toggleValveByHandle();
  await sleep(1500);
  await toggleValveByHandle();
  await waitSettled(10000,0.04,400);
  var arms2=P.plugArmLevel(), hAfter=P.levelInfo()[0];
  var armHold=Math.abs(arms2[0]-frozenH)<0.02*cell();
  var freeMoved=hBefore&&hAfter?Math.abs(hAfter.h-hBefore.h)>0.1*cell():false;
  ok('⑦塞口侧液面停高', got&&armHold&&freeMoved,
    'frozenH='+frozenH.toFixed(2)+'→'+arms2[0].toFixed(2)+' 自由侧h '+(hBefore?hBefore.h.toFixed(2):'?')+'→'+(hAfter?hAfter.h.toFixed(2):'?')+' hold='+armHold+' moved='+freeMoved);
});

/* ---------- D2 新增五案：⑧压强计误差<1% ⑨朝向等值 ⑩变径流速比 ⑪气体模式单调 ⑫多实例同深同读 ---------- */
async function dragProbeTo(x,y){ /* 真pointer：角落坞拖出压强计到 (x,y) */
  var d=P.probeDockXY();
  fire('pointerdown',d); await sleep(30);
  fire('pointermove',{x:(d.x+x)/2,y:(d.y+y)/2}); await sleep(30);
  fire('pointermove',{x:x,y:y}); await sleep(30);
  fire('pointerup',{x:x,y:y}); await sleep(150);
}
function probesArr(){ return P.probes(); }
async function waitProbeConvge(timeoutMs){ /* 等数显平滑逼近解析值（disp→target） */
  var t0=Date.now();
  while(Date.now()-t0<timeoutMs){
    var ps=probesArr();
    if(ps.length&&ps.every(function(p){return p.sub&&Math.abs(p.disp-p.target)<Math.max(1,p.target*0.005);})) return true;
    await sleep(100);
  }
  return false;
}

CASES.push(async function case8(){ /* ⑧压强计误差<1%（p=ρgh 解析 vs 数显·锁②） */
  var tr=P.grid().tankRow, cellv=cell();
  /* 补水抬液面（开阀1.2s关阀停稳·确保横管没顶） */
  await toggleValveByHandle(); await sleep(1200); await toggleValveByHandle();
  await waitSettled(10000,0.03,400);
  var c0=cellXY(3,tr+1), yT=c0.y+cellv*0.1;
  await dragProbeTo(c0.x,yT);
  var conv=await waitProbeConvge(6000);
  var ps=probesArr(); if(!ps.length) throw new Error('case8 探头未放置');
  var pr=ps[ps.length-1];
  var rho=P.density(), analytic=(pr.levelY!==null)?rho*9.8*((pr.y-pr.levelY)/cellv*0.1):0;
  var err=analytic>0?Math.abs(pr.disp-analytic)/analytic:1;
  ok('⑧压强计误差<1%', conv&&pr.sub&&err<0.01,
    'disp='+pr.disp+'Pa analytic='+analytic.toFixed(2)+'Pa err='+(err*100).toFixed(3)+'% ρ='+rho.toFixed(0)+' h='+((pr.y-(pr.levelY||0))/cellv*10).toFixed(1)+'cm');
});
CASES.push(async function case9(){ /* ⑨朝向旋钮三态同深同读（真pointer点旋钮） */
  var ps=probesArr(); if(!ps.length) throw new Error('case9 无探头');
  var uid=ps[ps.length-1].uid, readings=[];
  for(var i=0;i<3;i++){
    var k=P.probeKnobXY(uid);
    if(!k) throw new Error('找不到探头旋钮');
    fire('pointerdown',k); await sleep(20); fire('pointerup',k); await sleep(600);
    await waitProbeConvge(4000);
    var p2=probesArr().filter(function(p){return p.uid===uid;})[0];
    readings.push({orient:p2.orient,disp:p2.disp,sub:p2.sub});
  }
  var seen={}; readings.forEach(function(r){seen[r.orient]=1;});
  var base=readings[0].disp;
  var eq=readings.every(function(r){return r.sub&&Math.abs(r.disp-base)<=Math.max(1,base*0.01);});
  ok('⑨朝向等值同深同读', Object.keys(seen).length===3&&eq,
    'orients='+readings.map(function(r){return r.orient;}).join(',')+' disp='+readings.map(function(r){return r.disp.toFixed(1);}).join('/'));
});
CASES.push(async function case10(){ /* ⑩变径流速比：窄处粒子均速>粗处（锁⑧/⑩） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  var tr=P.grid().tankRow, cellv=cell();
  await dragFromTray('pipe_straight',3,tr+1);
  await dragFromTray('pipe_venturi',5,tr+1); /* 3格件·锚=中心格 → 占col4..6 */
  await dragFromTray('pipe_bend90',7,tr+1); await rotatePiece(7,tr+1,1);
  if(!(X.state.pieces.length>=5)) throw new Error('case10 夹具落位失败 pieces='+X.state.pieces.length);
  await toggleValveByHandle();
  /* 在流动窗口内采样：等喉部窄粒子与粗段粒子同场共存（粒子需行进时间抵达喉部·D1F2 教训=时机门槛） */
  var t0=Date.now(), flowing=false, sp=[];
  while(Date.now()-t0<18000){
    sp=P.particleSpeeds().filter(function(p){return !p.gas;});
    var nn=sp.filter(function(p){return p.r<cellv*0.12;}).length;
    var ww=sp.filter(function(p){return p.r>cellv*0.14;}).length;
    if(nn>=5&&ww>=5){flowing=true;break;}
    await sleep(200);
  }
  var narrow=sp.filter(function(p){return p.r<cellv*0.12;});
  var wide=sp.filter(function(p){return p.r>cellv*0.14;});
  function mean(a){var s=0;a.forEach(function(x){s+=x.v;});return a.length?s/a.length:0;}
  var mn=mean(narrow), mw=mean(wide), viol=P.particleViolations();
  await toggleValveByHandle();
  ok('⑩变径窄处快于粗处', flowing&&narrow.length>0&&wide.length>0&&mn>mw&&viol===0,
    'narrow n='+narrow.length+' v̄='+mn.toFixed(2)+'px/s | wide n='+wide.length+' v̄='+mw.toFixed(2)+'px/s viol='+viol+' ΣV='+totalVol().toFixed(3));
});
CASES.push(async function case11(){ /* ⑪气体模式：抽水泵入风·风速随档位单调升·粒子越界=0（锁⑩） */
  var tr=P.grid().tankRow, cellv=cell();
  /* 拆走直管(3)：真pointer拖出网格左缘=收回托盘 → 变径管W口开放 */
  var c3=cellXY(3,tr+1);
  fire('pointerdown',c3); await sleep(30);
  fire('pointermove',{x:c3.x-cellv,y:c3.y}); await sleep(30);
  fire('pointermove',{x:2,y:c3.y}); await sleep(30);
  fire('pointerup',{x:2,y:c3.y}); await sleep(200);
  clickBtn('btn-gas'); /* 气体模式=抽掉水 */
  var t0=Date.now(), drained=false;
  while(Date.now()-t0<12000){ if(totalVol()<0.01){drained=true;break;} await sleep(150); }
  /* 真pointer拖风机到弯管N开放口 */
  var target=null,best=1e9,c7=cellXY(7,tr+1);
  P.openPorts().forEach(function(p){ var d=Math.hypot(p.x-c7.x,p.y-c7.y); if(d<best){best=d;target=p;} });
  if(!target) throw new Error('case11 找不到风机开放口');
  var ti=trayIndexOf('water_source_fan'), from=P.trayItemCenter(ti);
  fire('pointerdown',from); await sleep(30);
  fire('pointermove',{x:target.x,y:target.y}); await sleep(30);
  fire('pointerup',{x:target.x,y:target.y}); await sleep(250);
  if(!P.fanXY().length) throw new Error('case11 风机未吸附');
  /* 逐档采样：真pointer点风机 housing 循环档位（level0 低密慢速可见 → 3 高速） */
  var samples=[];
  for(var lv=0;lv<=3;lv++){
    var guard=0;
    while(P.fanLevel()!==lv&&guard<5){
      var fxy=P.fanXY()[0];
      fire('pointerdown',{x:fxy.x,y:fxy.y}); await sleep(20);
      fire('pointerup',{x:fxy.x,y:fxy.y}); await sleep(150); guard++;
    }
    await sleep(1300);
    var gp=P.particleSpeeds().filter(function(p){return p.gas;});
    var s=0; gp.forEach(function(p){s+=p.v;});
    samples.push({lv:P.fanLevel(),n:gp.length,vbar:gp.length?s/gp.length:0});
  }
  var viol=P.particleViolations();
  var monoV=samples[0].vbar<samples[1].vbar&&samples[1].vbar<samples[2].vbar&&samples[2].vbar<samples[3].vbar;
  var allN=samples.every(function(s){return s.n>0;});
  ok('⑪气体模式档位单调', drained&&P.gasMode()&&allN&&monoV&&viol===0,
    'drained='+drained+' samples='+JSON.stringify(samples.map(function(s){return [s.lv,s.n,+s.vbar.toFixed(2)];}))+' viol='+viol);
  clickBtn('btn-gas'); /* 退出气体模式（复原水系统） */
});
CASES.push(async function case12(){ /* ⑫多实例同深同读（3探头同水平线·上限3） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  var tr=P.grid().tankRow, cellv=cell();
  await dragFromTray('pipe_straight',3,tr+1);
  await dragFromTray('pipe_straight',4,tr+1);
  await dragFromTray('pipe_straight',5,tr+1);
  await dragFromTray('pipe_bend90',6,tr+1); await rotatePiece(6,tr+1,1);
  if(!(X.state.pieces.length>=6)) throw new Error('case12 夹具落位失败');
  await toggleValveByHandle();
  var got=await waitVol(0.3,15000);
  await sleep(600);
  await toggleValveByHandle();
  var settled=await waitSettled(12000,0.03,400);
  var yT=cellXY(4,tr+1).y+cellv*0.1;
  await dragProbeTo(cellXY(3,tr+1).x,yT);
  await dragProbeTo(cellXY(4,tr+1).x,yT);
  await dragProbeTo(cellXY(5,tr+1).x,yT);
  var conv=await waitProbeConvge(6000);
  var ps=probesArr();
  var allSub=ps.length===3&&ps.every(function(p){return p.sub;});
  var maxDiff=0;
  for(var i=0;i<ps.length;i++)for(var j=i+1;j<ps.length;j++)maxDiff=Math.max(maxDiff,Math.abs(ps[i].disp-ps[j].disp));
  var tol=Math.max(1,ps.length?ps[0].disp*0.01:0);
  ok('⑫多实例同深同读', got&&settled&&conv&&allSub&&maxDiff<=tol,
    'n='+ps.length+' disp='+ps.map(function(p){return p.disp.toFixed(1);}).join('/')+' maxDiff='+maxDiff.toFixed(2)+'Pa tol='+tol.toFixed(2));
});

/* ---------- 自动跑 ---------- */
async function run(){
  console.log('[PROBE_C9] 电池开跑（真pointer事件流·夹具管网）…');
  X.reset();
  await sleep(300);
  rect=cv.getBoundingClientRect(); /* reset/resize 后刷新换算基准 */
  for(var i=0;i<CASES.length;i++){
    try{ await CASES[i](); }
    catch(err){ ok('case'+(i+1)+'异常',false,String(err&&err.message||err)); }
    await sleep(120);
  }
  var passN=window.PROBE_RESULTS.results.filter(function(r){return r.ok;}).length;
  var total=window.PROBE_RESULTS.results.length;
  window.PROBE_RESULTS.summary='总计 '+passN+'/'+total+' 通过';
  console.log('[PROBE_C9] '+window.PROBE_RESULTS.summary);
  var v=P.volumes(),tot=0;v.forEach(function(x){tot+=x;});
  console.log('[PROBE_C9] 尾态：ΣV='+tot.toFixed(3)+' states='+P.states().join(',')+' overshootMax='+P.overshoots()+' violations='+P.particleViolations());
}
setTimeout(run,400);
})();
