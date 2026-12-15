/* probe-c9.js — C9 实验1「水管沙盒+压强计」探针骨架+电池（R2F·2026-12-15·版本戳 20261215C9R2F）
 * R2F：夹具首列改「龙头列+1」真源派生（fixtureCb）＋连通性硬断言——T1 窄托盘后 cols 6→7，旧 cb=cols-3 与龙头脱接成干管＝⑦⑧⑨三红根因
 * 第22条铁律：电池全部走真 pointer 事件流（PointerEvent 派发·坐标经 getBoundingClientRect 换算），
 *   拖放/旋转/拧阀/塞管全部模拟真人操作路径，禁直改内部状态。
 * 自动跑门：?probe=1 且顶层窗口（iframe 内嵌加载零干扰）；结果落 window.PROBE_RESULTS + console 汇总。
 * R1b 电池二十六案：①-⑱ 断言原样保留（夹具适配：格距放大后 cols 收敛——连通器夹具列号改 grid().cols 相对量；
 *   旋转操作随 B3 改「点击场上件=旋转90°」真pointer路径，btn-rot 已退役；托盘项拖取前先真滚轮滚动入可视带）；
 *   新案⑲格距放大+网格减数 ⑳点击旋转90°位置不变 ㉑dwell 拖动移动不误旋转 ㉒右面板几何/收干净/不穿透
 *   ㉓底部按钮无叠压 ㉔托盘三分组+可滚 ㉕镜像钮迁右面板+旋转钮已删 ㉖console 错误=0 */
(function(){
'use strict';
if(!/[?&]probe=1/.test(location.search)||window.self!==window.top) return;
/* ㉖ console 错误采集钩子（电池全程·先于用例注册；跑侧 CDP 另有外部双采集） */
window.__consoleErrors=[];
(function(){
  var ce=console.error.bind(console);
  console.error=function(){ try{window.__consoleErrors.push(Array.prototype.slice.call(arguments).map(String).join(' '));}catch(_){} ce.apply(null,arguments); };
  window.addEventListener('error',function(e){ window.__consoleErrors.push('window.onerror: '+(e.message||'')); });
  window.addEventListener('unhandledrejection',function(e){ window.__consoleErrors.push('unhandledrejection: '+String(e.reason)); });
})();
var P=window.__probe, X=window.__exp;
if(!P||!X){ console.error('[PROBE_C9] __probe/__exp 缺失：core 未就绪'); return; }
var cv=document.getElementById('scene');
var rect=cv.getBoundingClientRect();
function pev(t,p){ return new PointerEvent(t,{clientX:rect.left+p.x,clientY:rect.top+p.y,pointerId:7,bubbles:true,cancelable:true}); }
function fire(t,p){ cv.dispatchEvent(pev(t,p)); }
function sleep(ms){ return new Promise(function(r){setTimeout(r,ms);}); }
function cellXY(c,r){ return P.cellCenterXY(c,r); }
function cell(){ return P.grid().cell; }

/* 真pointer拖放：托盘→网格（R1b：拖取前先真滚轮把目标项滚入可视带——side-dock 纵向滚动分组） */
function trayIndexOf(type){ for(var i=0;i<X.tray.length;i++) if(X.tray[i].type===type) return i; return -1; }
function wheelAt(p,dy){
  cv.dispatchEvent(new WheelEvent('wheel',{clientX:rect.left+p.x,clientY:rect.top+p.y,deltaY:dy,bubbles:true,cancelable:true}));
}
async function ensureTrayVisible(type){
  var ti=trayIndexOf(type); if(ti<0) throw new Error('托盘无此件:'+type);
  var info=P.trayScrollInfo();
  var wp={x:P.grid().x0*0.5,y:(info.viewTop+info.viewBottom)/2};
  for(var g=0;g<40;g++){
    var c=P.trayItemCenter(ti);
    if(c.y>=info.viewTop+2&&c.y<=info.viewBottom-2) return;
    wheelAt(wp,c.y>info.viewBottom?140:-140);
    await sleep(35);
  }
  throw new Error('托盘项滚入可视带失败:'+type);
}
async function dragFromTray(type,col,row){
  await ensureTrayVisible(type);
  var ti=trayIndexOf(type);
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
/* 真pointer点托盘项不拖（深水槽=模式开关件） */
async function clickTray(type){
  await ensureTrayVisible(type);
  var ti=trayIndexOf(type);
  var c=P.trayItemCenter(ti);
  fire('pointerdown',c); await sleep(30); fire('pointerup',c); await sleep(150);
}
/* 真pointer点画布钮（孔钮/回满/退出） */
async function clickXY(p){ fire('pointerdown',p); await sleep(20); fire('pointerup',p); await sleep(120); }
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
/* R1b-B3：点击场上件=旋转90°（btn-rot 已退役·短按位移<dwell 阈值走点击旋转路径） */
async function clickCell(col,row){ var c=cellXY(col,row); fire('pointerdown',c); await sleep(25); fire('pointerup',c); await sleep(110); }
async function rotatePiece(col,row,times){ for(var i=0;i<times;i++) await clickCell(col,row); }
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
/* 真pointer拖管塞到指定开放口 */
async function dragPlugToPort(target){
  await ensureTrayVisible('pipe_plug');
  var ti=trayIndexOf('pipe_plug'), from=P.trayItemCenter(ti);
  fire('pointerdown',from); await sleep(30);
  fire('pointermove',{x:target.x,y:target.y}); await sleep(30);
  fire('pointerup',{x:target.x,y:target.y}); await sleep(150);
}
function nearestOpenPort(px,py){
  var target=null,best=1e9;
  P.openPorts().forEach(function(p){ var d=Math.hypot(p.x-px,p.y-py); if(d<best){best=d;target=p;} });
  return target;
}

/* ---------- 夹具管网（R2F 修：夹具首列改「龙头列+1」真源派生——T1 窄托盘后 cols 6→7，旧口径 cb=cols-3
 *   与 col2 龙头脱接＝干管，③ 空过、⑦⑧⑨ 三红；行号 tr 相对不变·断言原样零改） ----------
 * water_source(0,tr) → 出厂龙头(2,tr+1) → 直管A(cb,tr+1) → 三通(cb+1,tr+1){W,E,S}
 *   S→竖直管(cb+1,tr+2)rot1 → 弯管(cb+1,tr+3)rot2{E,N}：N接竖管·E→三通(cb+2,tr+3)rot1{N,S,W}
 *     W接横管·N口(顶边中点)=低位开放口·S口(底边中点)=管塞封死（排除下支路存根）
 *   E→弯管(cb+2,tr+1)rot1{W,N}：N口(顶边中点)=高位开放口
 * 两开放臂高度不同（tr+1 / tr+3）＝连通器等高检验场（pipe_u 退役替代方案） */
function fixtureCb(){ /* 夹具首列＝出厂龙头列+1（真源=core placeFixed 的 faucet 件·禁写死/禁用 cols 反推） */
  var f=X.state.pieces.filter(function(p){return p.type==='faucet_valve';})[0];
  var cb=f?f.col+1:3, g=P.grid();
  if(cb+2>g.cols-1) throw new Error('夹具列不足：cols='+g.cols+' cb='+cb+'（需 cols≥'+(cb+3)+'）');
  return cb;
}
async function buildFixture(){
  var g=P.grid(), tr=g.tankRow, cb=fixtureCb();
  if(cb<3||g.rows<tr+4) throw new Error('R1b 夹具需 cols≥6 且 rows≥tr+4：cols='+g.cols+' rows='+g.rows+' tr='+tr);
  await dragFromTray('pipe_straight',cb,tr+1);
  await dragFromTray('pipe_tee',cb+1,tr+1);
  await dragFromTray('pipe_bend90',cb+2,tr+1); await rotatePiece(cb+2,tr+1,1);
  await dragFromTray('pipe_straight',cb+1,tr+2); await rotatePiece(cb+1,tr+2,1);
  await dragFromTray('pipe_bend90',cb+1,tr+3); await rotatePiece(cb+1,tr+3,2);
  await dragFromTray('pipe_tee',cb+2,tr+3); await rotatePiece(cb+2,tr+3,1);
  /* 管塞封三通(cb+2,tr+3)S口：低臂只留 N 一个开放口 */
  var cs=cellXY(cb+2,tr+3);
  var sPort=nearestOpenPort(cs.x,cs.y+cell()*0.5);
  if(!sPort) throw new Error('夹具找不到三通S口');
  await dragPlugToPort(sPort);
  /* 夹具完整性断言：应落位6拖放件+2预置件(water_source+faucet_valve)≥8；不满足即抛错终止电池，防空过 */
  if(!(X.state.pieces.length>=8)) throw new Error('夹具落位失败 pieces='+X.state.pieces.length);
  /* 夹具连通性硬断言（R2F 新增·防空过）：龙头 E 口所在节点必须已并入夹具（同节点端口数≥2）——
   * 干管时 ③ 会以 ΣV=0 空过、⑦⑧⑨ 只报「读数0」而无定位信息（本轮三红即此） */
  var fpc=X.state.pieces.filter(function(p){return p.type==='faucet_valve';})[0];
  var fpe=(fpc&&fpc._ports||[]).filter(function(q){return q.side==='E';})[0];
  var fnd=fpe?X.state.nodes[fpe.key]:null;
  if(!fpe||!fnd||fnd.ports.length<2)
    throw new Error('夹具与龙头脱接（干管）：龙头E口节点端口数='+(fnd?fnd.ports.length:0)+' cb='+cb+' cols='+g.cols);
}

/* ---------- 电池十八案 ---------- */
window.PROBE_RESULTS={page:'c9_s1_exp-fluid',stamp:'20261215C9R2F',results:[],summary:''};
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
CASES.push(async function case5(){ /* ⑤液面变化过冲≤2（旋转低臂拐角弯管触发重解算） */
  var tr=P.grid().tankRow, cb=fixtureCb();
  P.resetOver();
  await rotatePiece(cb+1,tr+3,1); /* 弯管 rot2{E,N}→rot3{S,E}：竖管列断开排水=重解算 */
  var settled=await waitSettled(8000,0.03,400);
  var ov=P.overshoots();
  ok('⑤过冲≤2', ov<=2&&settled, 'overshoots='+ov+' settled='+settled);
});
CASES.push(async function case6(){ /* ⑥角件旋转90°×4扫描后液面仍齐平且水面恒水平（不随件转·非对称夹具） */
  var tr=P.grid().tankRow, cb=fixtureCb(), tol=0.02*cell(), pass=true, det=[];
  /* 先复原⑤的拐角：弯管(cb+1,tr+3) rot3→rot2（夹具原位{E,N}） */
  await rotatePiece(cb+1,tr+3,3);
  await waitSettled(10000,0.05,400);
  /* 高位臂角件弯管(cb+2,tr+1) rot 扫描一周（rot1→2→3→0→1）：每步水面恒水平 */
  for(var k=0;k<4;k++){
    await rotatePiece(cb+2,tr+1,1);
    await sleep(900);
    var li=P.levelInfo();
    var horiz=li.every(function(d){ return d.surfaces.every(function(s){return Math.abs(s-d.h)<1e-6;}); });
    li.forEach(function(d){ if(d.diff>=tol*3)pass=false; }); /* 排水暂态放宽diff·水平性硬断言 */
    det.push('rot'+((k+2)%4)+' horiz='+horiz);
    if(!horiz)pass=false;
  }
  await waitSettled(12000,0.04,400);
  var li2=P.levelInfo(), diffMax=0;
  li2.forEach(function(d){ diffMax=Math.max(diffMax,d.diff); });
  var horiz2=li2.every(function(d){ return d.surfaces.every(function(s){return Math.abs(s-d.h)<1e-6;}); });
  ok('⑥旋转后液面齐平且水平', pass&&horiz2&&diffMax<tol,
    det.join(' ')+' diffMax='+diffMax.toFixed(3)+'px horiz='+horiz2);
});
CASES.push(async function case7(){ /* ⑦塞口侧液面停高（冻结臂=低臂N口） */
  var tr=P.grid().tankRow, cb=fixtureCb();
  /* 补水：开阀至 ΣV>0.35 关阀停稳（两臂有水） */
  await toggleValveByHandle();
  var got=await waitVol(0.35,15000);
  await toggleValveByHandle();
  await waitSettled(12000,0.03,400);
  var hBefore=P.levelInfo()[0];
  /* 真pointer拖管塞到低位开放口：三通(cb+2,tr+3) N口（顶边中点） */
  var c6=cellXY(cb+2,tr+3);
  var target=nearestOpenPort(c6.x,c6.y-cell()*0.5);
  if(!target) throw new Error('找不到低臂开放口');
  await dragPlugToPort(target);
  var arms=P.plugArmLevel().filter(function(h){return h!==null;}); /* 夹具S口塞臂h=null（空塞）·只取有水位冻结臂 */
  if(!arms.length){ ok('⑦塞口侧液面停高',false,'管塞未成冻结臂 arms='+JSON.stringify(P.plugArmLevel())); return; }
  var frozenH=arms[arms.length-1];
  /* 再开阀 1.5s：自由侧液面上升，冻结臂应停高不动 */
  await toggleValveByHandle();
  await sleep(1500);
  await toggleValveByHandle();
  await waitSettled(10000,0.04,400);
  var arms2=P.plugArmLevel().filter(function(h){return h!==null;}), hAfter=P.levelInfo()[0];
  var armHold=Math.abs(arms2[arms2.length-1]-frozenH)<0.02*cell();
  var freeMoved=hBefore&&hAfter?Math.abs(hAfter.h-hBefore.h)>0.1*cell():false;
  ok('⑦塞口侧液面停高', got&&armHold&&freeMoved,
    'frozenH='+frozenH.toFixed(2)+'→'+arms2[arms2.length-1].toFixed(2)+' 自由侧h '+(hBefore?hBefore.h.toFixed(2):'?')+'→'+(hAfter?hAfter.h.toFixed(2):'?')+' hold='+armHold+' moved='+freeMoved);
});

/* ---------- D2 案⑧⑨（原样保留） ---------- */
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
  var tr=P.grid().tankRow, cb=fixtureCb(), cellv=cell();
  var c0=cellXY(cb,tr+1), yT=c0.y+cellv*0.1;
  /* 补水抬液面：开阀充至自由臂液位逼近高位开放口（探头上方水深≥0.5cell≈5cm→读数≥490Pa——
   * 收敛容差 max(1Pa,·) 的绝对预算在小读数下超 1%，充深后 <0.21%·断言原样不弱化） */
  await toggleValveByHandle();
  var t8=Date.now();
  while(Date.now()-t8<25000){
    var hs8=P.levelInfo().map(function(x){return x.h;}).filter(function(x){return x!==null;});
    if(hs8.length&&Math.min.apply(null,hs8)<c0.y-cellv*0.4) break;
    await sleep(200);
  }
  await toggleValveByHandle();
  await waitSettled(10000,0.03,400);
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
CASES.push(async function case10(){ /* ⑩自拼变径：粗直管+细直管对接，窄段粒子均速>粗段1.5x（锁⑧/⑩·T3） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  var tr=P.grid().tankRow, cellv=cell();
  await dragFromTray('pipe_straight',3,tr+1);      /* 粗档 r=0.16格 */
  await dragFromTray('pipe_straight_thin',4,tr+1); /* 细档 r=0.09格·W端自动锥形放大对接粗档（T3自动匹配） */
  await dragFromTray('pipe_bend90',5,tr+1); await rotatePiece(5,tr+1,1); /* {W,N} N口朝上开放 */
  if(!(X.state.pieces.length>=5)) throw new Error('case10 夹具落位失败 pieces='+X.state.pieces.length);
  await toggleValveByHandle();
  /* 在流动窗口内采样：等细管窄粒子与粗管粒子同场共存（粒子需行进时间·D1F2 教训=时机门槛） */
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
  ok('⑩自拼变径窄处快于粗处', flowing&&narrow.length>0&&wide.length>0&&mn>mw*1.5&&viol===0,
    'narrow n='+narrow.length+' v̄='+mn.toFixed(2)+'px/s | wide n='+wide.length+' v̄='+mw.toFixed(2)+'px/s 比='+(mw>0?(mn/mw).toFixed(2):'∞')+' viol='+viol+' ΣV='+totalVol().toFixed(3));
});
CASES.push(async function case11(){ /* ⑪气体模式：抽水泵入风·风速随档位单调升·粒子越界=0（锁⑩·夹具=⑩自拼变径管网） */
  var tr=P.grid().tankRow, cellv=cell();
  /* 拆走粗直管(3)：真pointer拖出网格左缘=收回托盘 → 细管W口开放 */
  var c3=cellXY(3,tr+1);
  fire('pointerdown',c3); await sleep(30);
  fire('pointermove',{x:c3.x-cellv,y:c3.y}); await sleep(30);
  fire('pointermove',{x:2,y:c3.y}); await sleep(30);
  fire('pointerup',{x:2,y:c3.y}); await sleep(200);
  clickBtn('btn-gas'); /* 气体模式=抽掉水 */
  var t0=Date.now(), drained=false;
  while(Date.now()-t0<12000){ if(totalVol()<0.01){drained=true;break;} await sleep(150); }
  /* 真pointer拖风机到弯管N开放口（弯管在(5,tr+1)） */
  var c5=cellXY(5,tr+1);
  var target=nearestOpenPort(c5.x,c5.y);
  if(!target) throw new Error('case11 找不到风机开放口');
  await ensureTrayVisible('water_source_fan');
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
CASES.push(async function case12(){ /* ⑫多实例同深同读（3探头同水平线·上限3·R1b 夹具适配 cols 收敛：直管3,4+弯管5） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  var tr=P.grid().tankRow, cellv=cell();
  await dragFromTray('pipe_straight',3,tr+1);
  await dragFromTray('pipe_straight',4,tr+1);
  await dragFromTray('pipe_bend90',5,tr+1); await rotatePiece(5,tr+1,1);
  if(!(X.state.pieces.length>=5)) throw new Error('case12 夹具落位失败');
  await toggleValveByHandle();
  var got=await waitVol(0.3,15000);
  await sleep(600);
  await toggleValveByHandle();
  var settled=await waitSettled(12000,0.03,400);
  var yT=cellXY(4,tr+1).y+cellv*0.1;
  await dragProbeTo(cellXY(3,tr+1).x,yT);
  await dragProbeTo(cellXY(4,tr+1).x,yT);
  await dragProbeTo(cellXY(5,tr+1).x-cellv*0.35,yT); /* R1b：第三探头落弯管水平段内（角点中心读数退化0·同深同读断言原样） */
  var conv=await waitProbeConvge(6000);
  var ps=probesArr();
  var allSub=ps.length===3&&ps.every(function(p){return p.sub;});
  var maxDiff=0;
  for(var i=0;i<ps.length;i++)for(var j=i+1;j<ps.length;j++)maxDiff=Math.max(maxDiff,Math.abs(ps[i].disp-ps[j].disp));
  var tol=Math.max(1,ps.length?ps[0].disp*0.01:0);
  ok('⑫多实例同深同读', got&&settled&&conv&&allSub&&maxDiff<=tol,
    'n='+ps.length+' disp='+ps.map(function(p){return p.disp.toFixed(1);}).join('/')+' maxDiff='+maxDiff.toFixed(2)+'Pa tol='+tol.toFixed(2));
});

/* ---------- R1a 新案⑬-⑱ ---------- */
CASES.push(async function case13(){ /* ⑬端帽贯通：已连接端口端帽计数=0（锁⑧ v4·构造性恒0·R1b 夹具件数随 cols 收敛 6→5） */
  var n=X.state.pieces.length, cap=P.cappedConnected();
  ok('⑬已连接端口端帽=0', n>=5&&cap===0, 'pieces='+n+' cappedConn='+cap);
});
CASES.push(async function case14(){ /* ⑭粒子跨接口连续：采样间隔内最近邻位移<阈值（无跳变·⑫夹具通流中） */
  await toggleValveByHandle();
  var t0=Date.now(), okFlow=false;
  while(Date.now()-t0<15000){ if(P.particlePositions().length>=8){okFlow=true;break;} await sleep(200); }
  var s1=P.particlePositions();
  await sleep(60);
  var s2=P.particlePositions();
  var cellv=cell(), maxStep=0, matched=0;
  s1.forEach(function(a){
    var best=1e9;
    s2.forEach(function(b){ if(b.comp!==a.comp)return; var d=Math.hypot(a.x-b.x,a.y-b.y); if(d<best)best=d; });
    if(best<cellv*0.8){ matched++; if(best>maxStep)maxStep=best; }
  });
  var viol=P.particleViolations();
  await toggleValveByHandle();
  ok('⑭粒子跨接口连续位移<阈值', okFlow&&matched>=6&&maxStep<cellv*0.45&&viol===0,
    'matched='+matched+'/'+s1.length+' maxStep='+maxStep.toFixed(2)+'px thr='+(cellv*0.45).toFixed(2)+' viol='+viol);
});
CASES.push(async function case15(){ /* ⑮深水槽：三孔独立开关+排水+一键回满连续+过冲≤2+锁②探头p=ρgh+退出保沙盒 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  var snapBefore=X.state.pieces.length;
  await clickTray('deep_tank'); /* 真pointer点托盘项=进入深水槽模式 */
  if(!P.deepOn()) throw new Error('case15 未进入深水槽模式');
  /* 三孔独立开关：逐个点开，holes 状态逐一翻转互不串扰 */
  var seqOK=true;
  for(var i=0;i<3;i++){
    await clickXY(P.deepHoleXY(i));
    var hs=P.deepState().holes;
    for(var k=0;k<3;k++) if(hs[k]!==(k<=i)) seqOK=false;
  }
  /* 关前两孔只留最深孔3排水：水位连续下降 */
  await clickXY(P.deepHoleXY(0));
  await clickXY(P.deepHoleXY(1));
  var l0=P.deepState().level;
  await sleep(1500);
  var l1=P.deepState().level;
  var drained=l1<l0-0.01;
  await clickXY(P.deepHoleXY(2)); /* 关孔3 */
  /* 一键回满：连续回升（60ms采样·单步增量<0.4=禁赋值跳变——弹簧连续回升峰值速度≈4/s·60ms步长≈0.24，赋值跳变单步≥0.6仍可检出）+过冲≤2 */
  P.resetOver();
  await clickXY(P.deepBtnXY('refill'));
  var prevL=P.deepState().level, noJump=true, full=false;
  var t1=Date.now();
  while(Date.now()-t1<12000){
    await sleep(60);
    var lv=P.deepState().level;
    if(lv-prevL>0.4) noJump=false;
    prevL=lv;
    if(!P.deepState().refill&&lv>0.99){ full=true; break; }
  }
  var ov=P.overshoots();
  /* 锁②：真pointer拖压强计入槽内水中，解析 ρgh 与数显误差<1%（comp=null→折减=1） */
  var sp=P.deepSampleXY(0.5);
  await dragProbeTo(sp.x,sp.y);
  var conv=await waitProbeConvge(6000);
  var ps=probesArr(); if(!ps.length) throw new Error('case15 探头未放置');
  var pr=ps[ps.length-1];
  var rho=P.density(), analytic=(pr.levelY!==null)?rho*9.8*((pr.y-pr.levelY)/cell()*0.1):0;
  var err=analytic>0?Math.abs(pr.disp-analytic)/analytic:1;
  /* 退出钮：回沙盒且状态保留（件数不变） */
  await clickXY(P.deepBtnXY('exit'));
  var exited=!P.deepOn()&&X.state.pieces.length===snapBefore;
  ok('⑮深水槽孔/回满/锁②/退出保沙盒', seqOK&&drained&&noJump&&full&&ov<=2&&conv&&pr.sub&&err<0.01&&exited,
    'seqOK='+seqOK+' drain '+l0.toFixed(3)+'→'+l1.toFixed(3)+' noJump='+noJump+' full='+full+' over='+ov+
    ' err='+(err*100).toFixed(3)+'% disp='+pr.disp+'Pa analytic='+analytic.toFixed(1)+'Pa exited='+exited);
});
CASES.push(async function case16(){ /* ⑯持续水源无限水：长注水 tankFrac 恒1 且管网体积持续增长（T1） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  var tr=P.grid().tankRow;
  await dragFromTray('pipe_straight',3,tr+1);
  await dragFromTray('pipe_bend90',4,tr+1); await rotatePiece(4,tr+1,1);
  if(!(X.state.pieces.length>=4)) throw new Error('case16 夹具落位失败');
  var f0=P.tankFrac();
  await toggleValveByHandle();
  var got=await waitVol(0.08,15000);
  var v1=totalVol(), f1=P.tankFrac();
  await sleep(2500); /* 长注水 */
  var v2=totalVol(), f2=P.tankFrac();
  await toggleValveByHandle();
  ok('⑯持续水源无限水', got&&f0===1&&f1===1&&f2===1&&v2>v1+0.03,
    'tankFrac '+f0+'/'+f1+'/'+f2+' ΣV '+v1.toFixed(3)+'→'+v2.toFixed(3));
});
CASES.push(async function case17(){ /* ⑰托盘拖回回收：真pointer拖场上件到托盘区→件删除（T6） */
  var tr=P.grid().tankRow, cellv=cell();
  var n0=X.state.pieces.length;
  var c=cellXY(3,tr+1);
  fire('pointerdown',c); await sleep(30);
  fire('pointermove',{x:c.x-cellv,y:c.y}); await sleep(30);
  fire('pointermove',{x:cellv*0.6,y:c.y}); await sleep(30);
  fire('pointerup',{x:cellv*0.6,y:c.y}); await sleep(200);
  var n1=X.state.pieces.length;
  ok('⑰托盘拖回回收', n1===n0-1, 'pieces '+n0+'→'+n1);
});
CASES.push(async function case18(){ /* ⑱细管接漏斗N口：T5(4-5) 漏斗N口对接半径=RT(0.16)·细管W端自动锥形放大到0.16（非旧0.40） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  var tr=P.grid().tankRow, cols=P.grid().cols;
  await dragFromTray('pipe_funnel',cols-2,tr+1); await rotatePiece(cols-2,tr+1,1); /* rot1：宽口朝E·窄口朝W */
  await dragFromTray('pipe_straight_thin',cols-1,tr+1);
  var fUid=P.pieceUidAt(cols-2,tr+1), tUid=P.pieceUidAt(cols-1,tr+1);
  if(!fUid||!tUid) throw new Error('case18 夹具落位失败');
  var tR=P.portRadii(tUid)||[], fR=P.portRadii(fUid)||[];
  var wOK=false,eOK=false;
  tR.forEach(function(q){
    if(q.side==='W'&&Math.abs(q.r-0.16)<0.005) wOK=true; /* T5：对接端=锥形放大到漏斗N口半径 RT=0.16 */
    if(q.side==='E'&&Math.abs(q.r-0.09)<0.005) eOK=true; /* 开放端保持细档 */
  });
  ok('⑱细管接漏斗N口自动变粗到RT', wOK&&eOK,
    'thin ports='+JSON.stringify(tR)+' funnel ports='+JSON.stringify(fR));
});

/* ---------- R1b 新案⑲-㉖（B1格距/B3点击旋转dwell/B9三区+右面板+托盘分组） ---------- */
CASES.push(async function case19(){ /* ⑲格距放大：cell/H≈CELL_FRAC(0.16)±5% 且 cols<R1a 同视口 cols（网格减数生效） */
  var g=P.grid(), r=cv.getBoundingClientRect();
  var frac=g.cell/r.height;
  var cellA=Math.max(28,r.height*0.108); /* R1a 公式复算（CELL_FRAC=0.108·x0=2.05cell·cols=floor((W-x0-0.45cell)/cell)） */
  var colsA=Math.max(4,Math.min(14,Math.floor((r.width-2.05*cellA-0.45*cellA)/cellA)));
  ok('⑲格距放大且网格减数', Math.abs(frac-0.16)<=0.16*0.05&&g.cols<colsA,
    'cell/H='+frac.toFixed(4)+'（0.16±5%） cell='+g.cell.toFixed(1)+'px cols='+g.cols+'<R1aCols='+colsA+' rows='+g.rows);
});
CASES.push(async function case20(){ /* ⑳点击旋转：真pointer down+up 同点（位移<dwell）落场上件→rot+1，col/row 不变 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  var tr=P.grid().tankRow, col=3;
  await dragFromTray('pipe_bend90',col,tr+1);
  var uid=P.pieceUidAt(col,tr+1); if(!uid) throw new Error('case20 夹具落位失败');
  function pc(){ return X.state.pieces.filter(function(p){return p.uid===uid;})[0]; }
  var r0=pc().rot;
  await clickCell(col,tr+1); /* 点击=选中+旋转（dwell 阈值内零位移） */
  var p1=pc();
  ok('⑳点击旋转90°位置不变', p1&&p1.rot===(r0+1)%4&&p1.col===col&&p1.row===tr+1&&X.state.sel===uid,
    'rot '+r0+'→'+(p1?p1.rot:'?')+' col/row '+col+'/'+(tr+1)+'→'+(p1?p1.col+'/'+p1.row:'?')+' sel='+X.state.sel+' dwell='+P.dwellPx()+'px');
});
CASES.push(async function case21(){ /* ㉑拖动移动 dwell：down→分步 move 超阈值→up→col/row 变化且 rot 不变（拖动不误触发旋转·B11逐字） */
  var tr=P.grid().tankRow, col=3, uid=P.pieceUidAt(col,tr+1);
  if(!uid) throw new Error('case21 无场上件');
  function pc(){ return X.state.pieces.filter(function(p){return p.uid===uid;})[0]; }
  var r0=pc().rot;
  var from=cellXY(col,tr+1), to=cellXY(col,tr+2), dwell=P.dwellPx();
  var dist=Math.hypot(to.x-from.x,to.y-from.y);
  if(dist<dwell*1.5) throw new Error('case21 拖动距离不足 1.5x dwell 裕度：dist='+dist+' dwell='+dwell);
  fire('pointerdown',from); await sleep(25);
  for(var k=1;k<=6;k++){
    fire('pointermove',{x:from.x+(to.x-from.x)*k/6,y:from.y+(to.y-from.y)*k/6});
    await sleep(25);
  }
  fire('pointerup',to); await sleep(150);
  var p1=pc();
  ok('㉑dwell拖动移动不误旋转', p1&&p1.col===col&&p1.row===tr+2&&p1.rot===r0,
    'col/row '+col+'/'+(tr+1)+'→'+(p1?p1.col+'/'+p1.row:'?')+' rot '+r0+'→'+(p1?p1.rot:'?')+'（不变） dist='+dist.toFixed(1)+'px≥1.5×dwell('+dwell+'px)');
});
CASES.push(async function case22(){ /* ㉒右面板：选中件贴屏幕右缘+垂直居中；点面板不穿透（S.sel 不变）；未选中收干净 */
  var tr=P.grid().tankRow, col=3, uid=P.pieceUidAt(col,tr+2);
  if(!uid) throw new Error('case22 无场上件');
  await clickCell(col,tr+2); /* 点击=选中（附带旋转·本案不断言 rot） */
  var pr=P.panelRect();
  var shown=!!pr&&pr.display!=='none'&&pr.w>0;
  var rightOK=shown&&Math.abs(pr.right-pr.vw)<=2;
  var midOK=shown&&Math.abs(pr.cy-pr.vh/2)<=4;
  /* 面板区域 pointerdown/up 不穿透画布：面板上点击后 S.sel 不变/无新拾取 */
  var el=document.getElementById('panel-right'), rr=el.getBoundingClientRect();
  ['pointerdown','pointerup'].forEach(function(t){
    el.dispatchEvent(new PointerEvent(t,{clientX:rr.left+3,clientY:rr.top+3,pointerId:7,bubbles:true,cancelable:true}));
  });
  await sleep(80);
  var selHold=X.state.sel===uid;
  /* 点空白画布格(0,0)取消选中→面板收干净（display:none 或宽0） */
  await clickCell(0,0);
  var pr2=P.panelRect();
  var hidden=!pr2||pr2.display==='none'||pr2.w===0;
  var desel=X.state.sel===null;
  ok('㉒右面板右缘居中+不穿透+收干净', shown&&rightOK&&midOK&&selHold&&hidden&&desel,
    'shown='+shown+' right='+(pr?pr.right:'-')+'/'+(pr?pr.vw:'-')+' |cy−vh/2|='+(pr?Math.abs(pr.cy-pr.vh/2).toFixed(1):'-')+' selHold='+selHold+' hidden='+hidden+' desel='+desel);
});
CASES.push(async function case23(){ /* ㉓底部无叠压：bottomBtnRects() 两两 rect 相交面积=0（当前视口·390×844 由跑侧二次加载复验） */
  var rs=P.bottomBtnRects(), bad=0, worst='';
  for(var i=0;i<rs.length;i++)for(var j=i+1;j<rs.length;j++){
    var a=rs[i],b=rs[j];
    var ix=Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left));
    var iy=Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
    if(ix>0.5&&iy>0.5){ bad++; worst=a.id+'×'+b.id+' '+ix.toFixed(1)+'×'+iy.toFixed(1); }
  }
  ok('㉓底部按钮无叠压', rs.length>=12&&bad===0,
    'n='+rs.length+' overlaps='+bad+(worst?' worst='+worst:'')+' vw='+window.innerWidth+'×'+window.innerHeight);
});
CASES.push(async function case24(){ /* ㉔托盘分组滚动：三组小标题（水源/管件/测量）·10件全登记·内容超高可滚（真滚轮 offset 变化） */
  var gs=P.trayGroups(), info=P.trayScrollInfo();
  var titles=gs.map(function(g){return g.title;});
  var total=0, uniq={};
  gs.forEach(function(g){ total+=g.types.length; g.types.forEach(function(t){uniq[t]=(uniq[t]||0)+1;}); });
  var regOK=Object.keys(uniq).length===X.tray.length&&Object.keys(uniq).every(function(t){return uniq[t]===1;});
  var scrollable=info.contentH>info.viewH&&info.max>0;
  var off0=P.trayScrollInfo().offset;
  var wp={x:P.grid().x0*0.5,y:(info.viewTop+info.viewBottom)/2};
  wheelAt(wp,200); await sleep(60);
  var off1=P.trayScrollInfo().offset;
  wheelAt(wp,-200); await sleep(60);
  var off2=P.trayScrollInfo().offset;
  ok('㉔托盘三分组+10件+可滚', titles.length===3&&titles[0]==='水源'&&titles[1]==='管件'&&titles[2]==='测量'&&total===10&&regOK&&scrollable&&off1>off0&&off2===off0,
    'groups='+titles.join('/')+' total='+total+' regOK='+regOK+' contentH='+info.contentH+'>viewH='+info.viewH+' offset '+off0+'→'+off1+'→'+off2);
});
CASES.push(async function case25(){ /* ㉕镜像钮迁移：btn-mirror 在右面板内不在底部 zone·随选中件出现；btn-rot 已从 DOM 删除 */
  var rotGone=document.querySelector('#btn-rot')===null;
  var mir=document.getElementById('btn-mirror');
  var inPanel=!!mir&&!!mir.closest('#panel-right');
  var notInZone=!!mir&&!mir.closest('.zone');
  var tr=P.grid().tankRow, col=3;
  await clickCell(col,tr+2); /* 选中件→面板随选中出现 */
  var pr=P.panelRect();
  var visWithSel=!!pr&&pr.display!=='none'&&pr.w>0;
  ok('㉕镜像钮迁右面板+旋转钮已删', rotGone&&inPanel&&notInZone&&visWithSel,
    'btn-rot=null:'+rotGone+' mirror∈panel:'+inPanel+' ∉zone:'+notInZone+' 选中随显:'+visWithSel);
});
CASES.push(async function case26(){ /* ㉖console 错误=0（全程·页内钩子采集；跑侧 CDP 另有外部双采集） */
  var errs=window.__consoleErrors||[];
  ok('㉖console错误=0', errs.length===0, 'n='+errs.length+(errs.length?' first='+errs[0].slice(0,120):''));
});

/* ---------- R2 新案㉗-㉛（T1托盘解耦/T2对照toggle/T3深水槽拖放/T5漏斗等径/T6压强计主次） ---------- */
CASES.push(async function case27(){ /* ㉗T1托盘解耦：trayW/H<0.17（窄托盘）且 cols>R1b 基线值（摆放区放大） */
  var g=P.grid(), r=cv.getBoundingClientRect();
  var trayWFrac=g.trayW/r.height;
  /* R1b 基线 cols 复算（旧 trayW=cell×1.5=H×0.16×1.5=H×0.24·x0=H×0.328） */
  var cellB=Math.max(28,r.height*0.16);
  var trayWB=cellB*1.5, x0B=trayWB+cellB*0.55;
  var panelW=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--panel-w'))||132;
  var colsB=Math.max(4,Math.min(14,Math.floor((r.width-x0B-cellB*0.45-panelW-10)/cellB)));
  ok('㉗托盘解耦窄托盘+摆放区放大', trayWFrac<0.17&&g.cols>colsB,
    'trayW/H='+trayWFrac.toFixed(4)+'<0.17 cols='+g.cols+'>R1bCols='+colsB+' trayW='+g.trayW.toFixed(1)+'px');
});
CASES.push(async function case28(){ /* ㉘T2对照容器双态toggle：真点击进→再点恢复快照（pieces数量/uid/type逐一还原＋钮文案切换） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  var tr=P.grid().tankRow;
  /* 先在沙盒放一件（供恢复断言） */
  await dragFromTray('pipe_straight',3,tr+1);
  var n0=X.state.pieces.length;
  var uids0=X.state.pieces.map(function(p){return p.uid;}).sort(function(a,b){return a-b;});
  var types0=X.state.pieces.map(function(p){return p.type;}).sort();
  /* 点击→进入对照容器 */
  clickBtn('btn-preset'); await sleep(200);
  var presetIn=P.presetName(), btnIn=document.getElementById('btn-preset').textContent;
  /* 再点击→恢复沙盒 */
  clickBtn('btn-preset'); await sleep(300);
  var presetOut=P.presetName(), btnOut=document.getElementById('btn-preset').textContent;
  var n1=X.state.pieces.length;
  var uids1=X.state.pieces.map(function(p){return p.uid;}).sort(function(a,b){return a-b;});
  var types1=X.state.pieces.map(function(p){return p.type;}).sort();
  var piecesOK=n1===n0&&JSON.stringify(uids1)===JSON.stringify(uids0)&&JSON.stringify(types1)===JSON.stringify(types0);
  ok('㉘对照容器toggle快照恢复', presetIn==='vessels'&&btnIn==='返回拼接'&&presetOut===''&&btnOut==='对照容器'&&piecesOK,
    'preset '+presetIn+'→'+presetOut+' btn "'+btnIn+'"→"'+btnOut+'" pieces '+n0+'→'+n1+' uidsOK='+piecesOK);
});
CASES.push(async function case29(){ /* ㉙T3深水槽拖放进入：真pointer拖deep_tank到画布区→S.deep.on=true→退出→沙盒pieces不变 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  var tr=P.grid().tankRow;
  await dragFromTray('pipe_straight',3,tr+1);
  var n0=X.state.pieces.length;
  /* 真pointer拖deep_tank到画布区（x≥L.x0） */
  await ensureTrayVisible('deep_tank');
  var ti=trayIndexOf('deep_tank'), from=P.trayItemCenter(ti);
  var to=cellXY(4,tr); /* 画布区内一点 */
  fire('pointerdown',from); await sleep(30);
  fire('pointermove',{x:(from.x+to.x)/2,y:(from.y+to.y)/2}); await sleep(30);
  fire('pointermove',to); await sleep(30);
  fire('pointerup',to); await sleep(200);
  var deepOn=P.deepOn();
  /* 退出深水槽 */
  var exitBtn=P.deepBtnXY('exit');
  await clickXY(exitBtn); await sleep(200);
  var deepOff=!P.deepOn();
  var n1=X.state.pieces.length;
  ok('㉙深水槽拖放进入+退出保沙盒', deepOn&&deepOff&&n1===n0,
    'deepOn='+deepOn+' deepOff='+deepOff+' pieces '+n0+'→'+n1);
});
CASES.push(async function case30(){ /* ㉚T5弯管接漏斗N口等径对接：snapDev=0＋jointMaxStep<0.02 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  var tr=P.grid().tankRow, cols=P.grid().cols;
  await dragFromTray('pipe_funnel',cols-2,tr+1); await rotatePiece(cols-2,tr+1,1); /* rot1：N口朝E */
  await dragFromTray('pipe_bend90',cols-1,tr+1); /* 弯管W口接漏斗N口（等径RT=0.16） */
  var fUid=P.pieceUidAt(cols-2,tr+1), bUid=P.pieceUidAt(cols-1,tr+1);
  if(!fUid||!bUid) throw new Error('case30 夹具落位失败');
  var sd=P.snapDev(), js=P.jointMaxStep();
  ok('㉚弯管接漏斗N口等径', sd<0.01&&js<0.02,
    'snapDev='+sd.toFixed(6)+' jointMaxStep='+js.toFixed(4)+'<0.02 funnelUid='+fUid+' bendUid='+bUid);
});
CASES.push(async function case31(){ /* ㉛T6压强计主次分层：FLUID.PROBE_VIS.headR>knobH×1.3（测头=视觉焦点量化） */
  var vis=window.PROPS&&PROPS.FLUID&&PROPS.FLUID.PROBE_VIS;
  var hasVis=!!vis&&typeof vis.headR==='number'&&typeof vis.knobH==='number';
  var ratio=hasVis?vis.headR/vis.knobH:0;
  ok('㉛压强计主次headR>knobH×1.3', hasVis&&vis.headR>vis.knobH*1.3,
    'PROBE_VIS='+JSON.stringify(vis)+' ratio='+ratio.toFixed(2)+'>1.3');
});

/* ---------- 自动跑 ---------- */
async function run(){
  console.log('[PROBE_C9] 电池开跑（真pointer事件流·R2F 三十一案）…');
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
  console.log('[PROBE_C9] 尾态：ΣV='+tot.toFixed(3)+' states='+P.states().join(',')+' overshootMax='+P.overshoots()+' violations='+P.particleViolations()+' cappedConn='+P.cappedConnected());
}
setTimeout(run,400);
})();
