/* ============================================================================
 * exp-atmos-core.js — C9 实验2「大气压两用装置」核心（D3·2026-12-14·版本戳 20261214C9D3 单源）
 * 玩法：E2-P1 托里拆利倒置丝滑落定（物理锁⑭）/ E2-P2 倾斜不变 / E2-P3 粗细插深不变 /
 *       E2-P4 管顶进空气（唯一变小）/ E2-P5 密度滑杆+水版彩蛋（物理锁④）/ E2-P6 自制气压计配置。
 * 托里拆利高度差解算器：h=p₀/(ρg)·p₀=1.013×10⁵Pa·g=9.8；倾斜几何=斜柱变长/竖直高度差恒等/液面恒水平（物理锁③）。
 * 工程红线：17分数坐标零像素缓存（几何每帧由 layout+state 现算）/ 18版本戳单源 / 尺寸=画布H比例单点常量 /
 *       rAF 连续动画禁 setInterval / 状态切换全走缓动积分（锁⑭）/ 欠阻尼参数写死常量 / 音效判 SFX.isOn / 真 pointer 事件。
 * 设计依据：八下-第9章-设计书.md v3；视觉玩法原创，教材图仅意境参考。
 * ========================================================================== */
(function(){
'use strict';
var STAMP='20261214C9D3'; /* 红线18：版本戳单源（HTML ?v= 与此同值） */
var cv=document.getElementById('scene'); if(!cv) return;
var ctx=cv.getContext('2d');
var PA=window.PROPS_ATMOS;
if(!PA){ console.error('[C9S2CORE] props-atmos 未加载'); return; }

/* ---------- 物理/布局常量（单点定义·尺寸=画布H比例禁绝对px） ---------- */
var P0=1.013e5, G=9.8;          /* 标准大气压 Pa · g N/kg（解算器单源） */
var TUBE_MM=1000;               /* 玻璃管长 1m=1000mm */
var RHO_MIN=1.0, RHO_MAX=13.6;  /* 密度滑杆行程 g/cm³（水↔水银） */
var TUBE_H_FRAC=0.52;           /* 1m管长px = 画布H×此（尺寸单源） */
var TUBE_R_THIN=0.0105, TUBE_R_THICK=0.017; /* 管外半径=画布H比例（粗细两档） */
var BASIN_W_FRAC=0.36, BASIN_H_FRAC=0.135;  /* 槽外框宽/高=画布H比例 */
var BASIN_BOT_FRAC=0.80;        /* 槽底y=画布H比例（避控制栏区） */
var DESK_Y_FRAC=0.58;           /* 桌面线y=画布H比例 */
var DEPTH_MIN=0.25, DEPTH_MAX=0.80, DEPTH_DEF=0.5; /* 插入深度行程（分数） */
var DEPTH_SUB_A=0.06, DEPTH_SUB_B=0.30; /* 管底没深=槽内深×(A+B·depth)（单源） */
var TILT_MAX=32*Math.PI/180;    /* 倾斜限幅（35°极限时斜柱超管长的物理边界内） */
var OMEGA=7.5, ZETA=0.55;       /* 液柱阻尼弹簧：欠阻尼·过冲≤2次·~1s停稳（物理锁⑭·参数写死） */
var OVER_MIN_MM=1.0;            /* 过冲计数最小幅值（mm） */
var FALL_T=2.2, FALL_HANDOFF=0.8, FALL_P=3; /* 倒置缓落：总时长s/交接点/(1-u)³缓出（仪式感节奏 2-3s） */
var TILT_OMEGA=9, TILT_ZETA=0.95; /* 倾斜阻尼（分量感·近临界） */
var LVL_OMEGA=6, LVL_ZETA=0.7;    /* 槽液面弹簧（管插入排开微升→回落平衡） */
var LVL_MM_A=3, LVL_MM_B=8;       /* 槽液面抬升目标=A+B·depth（mm·视觉放大 LVL_AMP） */
var LVL_AMP=2.2;                  /* 液面位移视觉放大系数（真排开量太小·教学可视） */
var SEAL_RATIO=1.08;              /* 气压计配置：盆内封闭气压=SEAL_RATIO×p₀（盖密封微压缩·定性常量） */
var FLY_T=0.6;                    /* 场景飞入 600ms 锁输入（四规范①） */
var RHO_TRACK=6, DEP_TRACK=8, RAD_TRACK=10; /* 密度/插深/管径 连续追踪速率（1/s·禁跳变） */
var LID_T=0.6;                    /* 盖开合/配置切换过渡 600ms */
var EGG_RHO=1.06;                 /* 彩蛋触发密度阈值（滑杆到 1.0 档） */

/* ---------- 布局（resize 全量重算·红线17：状态只存分数/物理量，像素每帧现算） ---------- */
var L={W:0,H:0,dpr:1,tubeLen:0,mmPx:0,basinW:0,basinH:0,basinCX:0,basinTopY:0,deskY:0};
function layout(){
  var rect=cv.getBoundingClientRect();
  L.W=Math.max(320,rect.width); L.H=Math.max(240,rect.height);
  L.dpr=Math.min(2,window.devicePixelRatio||1);
  cv.width=Math.round(L.W*L.dpr); cv.height=Math.round(L.H*L.dpr);
  L.tubeLen=L.H*TUBE_H_FRAC;
  L.mmPx=L.tubeLen/TUBE_MM;
  L.basinW=Math.min(L.W*0.62,L.H*BASIN_W_FRAC);
  L.basinH=L.H*BASIN_H_FRAC;
  L.basinCX=L.W*0.5;
  L.basinTopY=L.H*BASIN_BOT_FRAC-L.basinH;
  L.deskY=L.H*DESK_Y_FRAC;
}

/* ---------- 状态（逻辑量单源：mm/分数/弧度·禁存像素） ---------- */
var S={
  t:0, flyT:0, locked:true,
  mode:'torricelli',
  lidSealed:false, lidT:0,          /* lidT 动画量 0=盖开 1=盖密封 */
  plugOpen:false, plugT:0,          /* plugT 动画量 0=塞住 1=拔出 */
  inverted:false,
  rhoTgt:RHO_MAX, rhoCur:RHO_MAX,   /* 密度：滑杆目标+连续追踪（色相/高度禁跳变） */
  thick:0, rCur:0,                  /* 粗细档+半径连续追踪 */
  depth:DEPTH_DEF, depthTgt:DEPTH_DEF,
  tilt:0, tiltV:0, tiltTgt:0, drag:null, pdown:null,
  hMm:TUBE_MM, hV:0, phase:'hold', fallT:0, fallH0:0, fallHT:0,
  over:0, overMax:0, hTgtPrev:null, settled:true,
  lvl:0, lvlV:0,                    /* 槽液面抬升（mm） */
  egg:false, eggFired:false,
  tickT:0
};
var RS={mode:S.mode,lidSealed:false,plugOpen:false,inverted:false,density:RHO_MAX,
  thick:0,depth:DEPTH_DEF,tiltDeg:0,hMm:TUBE_MM,egg:false,settled:true};
window.MRR={mode:'atmos',s2:RS}; /* 原地mutate禁重赋值（engine-core契约·D4接线备用） */

/* ---------- 几何现算（每帧/每次命中都重建·零像素缓存） ---------- */
function geom(){
  var g={};
  g.mmPx=L.mmPx;
  g.basin={cx:L.basinCX,topY:L.basinTopY,w:L.basinW,h:L.basinH,botY:L.basinTopY+L.basinH};
  var wth=L.basinW*0.028;
  g.innerTop=g.basin.topY+wth;
  g.innerBot=g.basin.botY-wth*1.4;
  g.innerH=g.innerBot-g.innerTop;
  g.liqBaseY=g.innerTop+g.innerH*0.30;          /* 槽内静液面基准 */
  g.liqY=g.liqBaseY-S.lvl*g.mmPx*LVL_AMP;        /* 当前液面（排开微升） */
  g.tubeR=L.H*(S.thick?TUBE_R_THICK:TUBE_R_THIN);
  g.rAnim=S.rCur;
  g.tubeBotX=g.basin.cx;
  g.tubeBotY=g.liqBaseY+g.innerH*(DEPTH_SUB_A+DEPTH_SUB_B*S.depth); /* 管底=槽内支点 */
  g.subPx=g.tubeBotY-g.liqY;                     /* 管底没入深度（竖直px） */
  g.subMm=g.subPx/g.mmPx;
  g.len=L.tubeLen;
  g.topX=g.tubeBotX+Math.sin(S.tilt)*g.len;
  g.topY=g.tubeBotY-Math.cos(S.tilt)*g.len;
  /* 液柱：竖直高度差 hMm（物理量·锁③不变量）→ 沿管长度（斜柱变长） */
  g.colLenMm=Math.max(0,Math.min(TUBE_MM,(S.hMm+g.subMm)/Math.cos(S.tilt)));
  g.colLenPx=g.colLenMm*g.mmPx;
  g.vDiffMm=g.colLenMm*Math.cos(S.tilt)-g.subMm; /* 实际竖直高度差（满管封顶时自洽） */
  g.menX=g.tubeBotX+Math.sin(S.tilt)*g.colLenPx;
  g.menY=g.tubeBotY-Math.cos(S.tilt)*g.colLenPx;
  g.vacuumMm=(S.plugOpen||!S.inverted)?0:TUBE_MM-g.colLenMm;
  g.rhoFrac=(S.rhoCur-RHO_MIN)/(RHO_MAX-RHO_MIN);
  return g;
}
function p0mm(){ return P0/(S.rhoCur*1000*G)*1000; }
function hFullMm(g){ return TUBE_MM*Math.cos(S.tilt)-g.subMm; }
/* 托里拆利高度差解算器：目标竖直高度差（mm）
   塞住+倒置：h=p₀/(ρg)（封顶=满管）；塞住+未倒置：满管；
   打开+盖开：0（进空气·唯一变小→回落至槽液面）；打开+盖密封：气压计 (SEAL_RATIO−1)p₀/(ρg) */
function hTargetMm(g){
  g=g||geom();
  if(S.plugOpen){
    if(S.lidSealed) return Math.min((SEAL_RATIO-1)*P0/(S.rhoCur*1000*G)*1000, hFullMm(g));
    return 0;
  }
  if(!S.inverted) return hFullMm(g);
  return Math.min(p0mm(),hFullMm(g));
}

/* ---------- 仿真步进（全连续积分·禁赋值跳变·锁⑭） ---------- */
function stepSim(dt){
  S.t+=dt;
  /* 场景飞入 600ms 锁输入 */
  if(S.flyT<FLY_T){ S.flyT+=dt; S.locked=S.flyT<FLY_T; }
  /* 动画量连续追踪（600ms 过渡/指数趋近） */
  S.lidT+=((S.lidSealed?1:0)-S.lidT)*Math.min(1,dt/LID_T*3);
  S.plugT+=((S.plugOpen?1:0)-S.plugT)*Math.min(1,dt/LID_T*3);
  S.rhoCur+=(S.rhoTgt-S.rhoCur)*Math.min(1,dt*RHO_TRACK);
  S.depth+=(S.depthTgt-S.depth)*Math.min(1,dt*DEP_TRACK);
  var rTgt=L.H*(S.thick?TUBE_R_THICK:TUBE_R_THIN);
  S.rCur+=(rTgt-S.rCur)*Math.min(1,dt*RAD_TRACK);
  /* 倾斜阻尼弹簧（分量感） */
  var ta=TILT_OMEGA*TILT_OMEGA*(S.tiltTgt-S.tilt)-2*TILT_ZETA*TILT_OMEGA*S.tiltV;
  S.tiltV+=ta*dt; S.tilt+=S.tiltV*dt;
  /* 槽液面弹簧（管插入排开微升→回落平衡） */
  var lvlTgt=LVL_MM_A+LVL_MM_B*S.depth;
  var la=LVL_OMEGA*LVL_OMEGA*(lvlTgt-S.lvl)-2*LVL_ZETA*LVL_OMEGA*S.lvlV;
  S.lvlV+=la*dt; S.lvl+=S.lvlV*dt;
  /* 液柱高度：倒置缓落段（脚本化连续下落·交接速度连续）→ 欠阻尼弹簧段 */
  var g=geom(), hT=hTargetMm(g);
  if(S.hTgtPrev!==null&&Math.abs(hT-S.hTgtPrev)>2){ S.over=0; if(S.phase==='fall'&&Math.abs(hT-S.fallHT)>2)S.phase='spring'; }
  S.hTgtPrev=hT;
  if(S.phase==='fall'){
    S.fallT+=dt;
    var u=S.fallT/FALL_T;
    if(u<FALL_HANDOFF){
      var D=S.fallH0-S.fallHT;
      S.hMm=S.fallHT+D*Math.pow(1-u,FALL_P);
      S.hV=-FALL_P*D*Math.pow(1-u,FALL_P-1)/FALL_T;
    }else{
      S.phase='spring';
    }
  }
  if(S.phase==='spring'||S.phase==='hold'){
    var pe=S.hMm-hT;
    var a=OMEGA*OMEGA*(hT-S.hMm)-2*ZETA*OMEGA*S.hV;
    S.hV+=a*dt; S.hMm+=S.hV*dt;
    var e=S.hMm-hT;
    if(pe*e<0&&Math.abs(pe)>OVER_MIN_MM){ S.over++; if(S.over>S.overMax)S.overMax=S.over; }
    S.settled=Math.abs(e)<0.5&&Math.abs(S.hV)<3;
    if(S.settled&&S.phase==='spring')S.phase='hold';
  }
  /* 水版彩蛋（物理锁④）：密度滑到 1.0 → 满管无真空段 → 教学彩蛋提示条＋音效（边沿触发一次） */
  var eggNow=S.rhoCur<=EGG_RHO&&S.inverted&&!S.plugOpen&&g.colLenMm>=TUBE_MM-1;
  if(eggNow&&!S.eggFired){
    S.eggFired=true;
    if(SFX_ON()&&window.playEasterEgg)playEasterEgg();
  }
  if(S.rhoCur>EGG_RHO+0.2)S.eggFired=false; /* 回拖水银区重新武装 */
  S.egg=eggNow;
  var hint=document.getElementById('egg-hint');
  if(hint)hint.classList.toggle('on',eggNow);
  /* MRR 同步（原地mutate·D4 引导/读数接线备用） */
  RS.mode=S.mode; RS.lidSealed=S.lidSealed; RS.plugOpen=S.plugOpen; RS.inverted=S.inverted;
  RS.density=+S.rhoCur.toFixed(2); RS.thick=S.thick; RS.depth=+S.depth.toFixed(3);
  RS.tiltDeg=+(S.tilt*180/Math.PI).toFixed(2); RS.hMm=+g.vDiffMm.toFixed(1);
  RS.egg=S.egg; RS.settled=S.settled&&S.phase!=='fall';
}
function SFX_ON(){ return window.SFX&&SFX.isOn?SFX.isOn():false; }

/* ---------- 渲染（亮底：实验室白桌面＋浅灰墙·D4 叠加层本单不画） ---------- */
function easeOut(u){ return 1-Math.pow(1-u,3); }
function render(){
  var g=geom();
  ctx.setTransform(L.dpr,0,0,L.dpr,0,0);
  ctx.clearRect(0,0,L.W,L.H);
  /* 墙＋桌面 */
  var wg=ctx.createLinearGradient(0,0,0,L.deskY);
  wg.addColorStop(0,'#e8ecf1'); wg.addColorStop(1,'#f2f4f7');
  ctx.fillStyle=wg; ctx.fillRect(0,0,L.W,L.deskY);
  var dg=ctx.createLinearGradient(0,L.deskY,0,L.H);
  dg.addColorStop(0,'#fdfdfe'); dg.addColorStop(1,'#f0f2f5');
  ctx.fillStyle=dg; ctx.fillRect(0,L.deskY,L.W,L.H-L.deskY);
  ctx.strokeStyle='rgba(160,172,186,0.5)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(0,L.deskY+0.5); ctx.lineTo(L.W,L.deskY+0.5); ctx.stroke();
  /* 飞入偏移（600ms·盆自下/管自上·锁输入期间纯视觉） */
  var e=easeOut(Math.min(1,S.flyT/FLY_T));
  var dyB=(1-e)*L.H*0.16, dyT=dyB-(1-e)*L.H*0.22;

  /* 槽底软影 */
  ctx.save();
  ctx.globalAlpha=0.14*e;
  ctx.fillStyle='#3a4654';
  ctx.beginPath();
  ctx.ellipse(g.basin.cx,g.basin.botY+dyB+L.basinH*0.05,L.basinW*0.56,L.basinH*0.09,0,0,Math.PI*2);
  ctx.fill(); ctx.restore();

  /* 水银槽 */
  ctx.save(); ctx.globalAlpha=e;
  PA.drawBasin(ctx,g.basin.cx,g.basin.topY+dyB,g.basin.w,g.basin.h,
    {lidT:S.lidT,liqY:g.liqY+dyB,rhoFrac:g.rhoFrac,t:S.t});
  ctx.restore();

  /* 玻璃管（绕槽内支点旋转=倾斜由画布变换·禁多朝向副本） */
  ctx.save(); ctx.globalAlpha=e;
  PA.drawTube(ctx,g.tubeBotX,g.tubeBotY+dyB+dyT,{
    len:g.len,r:Math.max(g.rAnim,1),tilt:S.tilt,colLenPx:g.colLenPx,
    rhoFrac:g.rhoFrac,plugT:S.plugT,t:S.t,mmPx:g.mmPx,marks:true
  });
  ctx.restore();

  /* 竖直高度差标注（h 尺寸线·幽灵灰·附着装置非读数面板） */
  if(S.inverted&&g.vDiffMm>20){
    var dx=g.basin.cx-L.basinW*0.66;
    var y1=g.liqY+dyB, y2=g.menY+dyB+dyT;
    ctx.save();
    ctx.globalAlpha=0.55*e;
    ctx.strokeStyle='#64748b'; ctx.lineWidth=1;
    ctx.setLineDash([4,4]);
    ctx.beginPath(); ctx.moveTo(g.basin.cx-L.basinW*0.5,g.liqY+dyB); ctx.lineTo(dx-L.H*0.012,y1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(g.menX,g.menY+dyB+dyT); ctx.lineTo(dx-L.H*0.012,y2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(dx,y1); ctx.lineTo(dx,y2); ctx.stroke();
    var ah=Math.max(4,L.H*0.008);
    ctx.beginPath(); ctx.moveTo(dx,y1); ctx.lineTo(dx-ah*0.5,y1+ah); ctx.lineTo(dx+ah*0.5,y1+ah); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(dx,y2); ctx.lineTo(dx-ah*0.5,y2-ah); ctx.lineTo(dx+ah*0.5,y2-ah); ctx.closePath();
    ctx.fillStyle='#64748b'; ctx.fill();
    ctx.font='600 '+Math.max(10,L.H*0.017).toFixed(0)+'px sans-serif';
    ctx.textAlign='right'; ctx.textBaseline='middle';
    ctx.fillStyle='#475569';
    ctx.fillText('h='+Math.round(g.vDiffMm)+'mm',dx-L.H*0.01,(y1+y2)/2);
    ctx.restore();
  }
}

/* ---------- 主循环 ---------- */
var lastT=0,booted=false;
var SUB_DT=1/120;
function frame(ts){
  var dt=Math.min(0.05,(ts-lastT)/1000||0.016); lastT=ts;
  var n=Math.min(8,Math.ceil(dt/SUB_DT)), sub=dt/n;
  for(var i=0;i<n;i++) stepSim(sub);
  render();
  if(!booted){ booted=true;
    var bm=document.getElementById('boot-mask');
    if(bm){ bm.classList.add('off'); setTimeout(function(){ bm.parentNode&&bm.parentNode.removeChild(bm); },400); }
  }
  requestAnimationFrame(frame);
}

/* ---------- 交互（真 pointer 事件·第22条铁律·setPointerCapture 带防护 D1 教训） ---------- */
function evPos(ev){
  var r=cv.getBoundingClientRect();
  return {x:ev.clientX-r.left,y:ev.clientY-r.top};
}
/* 管顶塞区命中（=插深拖柄）：管口翻边附近 */
function hitTubeCap(p,g){
  return Math.hypot(p.x-g.topX,p.y-g.topY)<Math.max(g.tubeR*3.2,L.H*0.03);
}
/* 管身命中（=倾斜拖柄）：点到管轴线段距离 */
function hitTubeShaft(p,g){
  var ax=g.tubeBotX, ay=g.tubeBotY, bx=g.topX, by=g.topY;
  var vx=bx-ax, vy=by-ay, wx=p.x-ax, wy=p.y-ay;
  var ll=vx*vx+vy*vy; if(ll<1)return false;
  var t=Math.max(0.12,Math.min(0.94,(wx*vx+wy*vy)/ll)); /* 避开底端/顶塞区 */
  var qx=vx*t-wx, qy=vy*t-wy; /* 轴上点−p（w=p−a 已含平移） */
  return Math.hypot(qx,qy)<Math.max(g.tubeR*2.4,L.H*0.026);
}
cv.addEventListener('pointerdown',function(ev){
  if(S.locked)return;
  var p=evPos(ev), g=geom();
  try{ cv.setPointerCapture(ev.pointerId); }catch(_){}
  S.pdown={x:p.x,y:p.y,moved:false};
  if(hitTubeCap(p,g)){
    S.drag={kind:'depth',y0:p.y,depth0:S.depthTgt};
    if(window.playPick)playPick();
  }else if(hitTubeShaft(p,g)){
    S.drag={kind:'tilt',lastDeg:S.tilt*180/Math.PI};
    if(window.playPick)playPick();
  }
});
cv.addEventListener('pointermove',function(ev){
  var p=evPos(ev);
  if(S.pdown&&Math.hypot(p.x-S.pdown.x,p.y-S.pdown.y)>4)S.pdown.moved=true;
  if(!S.drag||S.locked)return;
  var g=geom();
  if(S.drag.kind==='tilt'){
    /* 绕槽内支点：指针方位角→目标倾角（限幅） */
    var a=Math.atan2(p.x-g.tubeBotX,g.tubeBotY-p.y);
    a=Math.max(-TILT_MAX,Math.min(TILT_MAX,a));
    S.tiltTgt=a;
    var deg=a*180/Math.PI;
    if(Math.abs(deg-S.drag.lastDeg)>3){ S.drag.lastDeg=deg; if(SFX_ON()&&window.playTick)playTick(); }
  }else if(S.drag.kind==='depth'){
    var dy=p.y-S.drag.y0;
    var range=g.innerH*DEPTH_SUB_B;
    S.depthTgt=Math.max(DEPTH_MIN,Math.min(DEPTH_MAX,S.drag.depth0+dy/range));
    if(window.playTick&&SFX_ON()){ if(S.t-S.tickT>0.08){S.tickT=S.t;playTick();} }
  }
});
function endDrag(ev){
  if(S.drag&&S.pdown&&S.pdown.moved&&window.playDrop)playDrop();
  S.drag=null; S.pdown=null;
}
cv.addEventListener('pointerup',endDrag);
cv.addEventListener('pointercancel',endDrag);

/* ---------- 控制栏 ---------- */
function el(id){ return document.getElementById(id); }
function syncUi(){
  var bt=el('btn-mode-torr'),bb=el('btn-mode-baro');
  if(bt)bt.classList.toggle('on',S.mode==='torricelli');
  if(bb)bb.classList.toggle('on',S.mode==='barometer');
  var s1=el('btn-thin'),s2=el('btn-thick');
  if(s1)s1.classList.toggle('on',S.thick===0);
  if(s2)s2.classList.toggle('on',S.thick===1);
  var ba=el('btn-air');
  if(ba){ ba.classList.toggle('on',S.plugOpen); ba.textContent=S.plugOpen?'塞回塞子':'拔开塞子'; }
  var bi=el('btn-invert');
  if(bi)bi.textContent=S.inverted?'恢复竖立':'倒置';
  var rd=el('ro-density');
  if(rd)rd.textContent=S.rhoTgt.toFixed(2);
  var rg=el('rng-density');
  if(rg&&parseFloat(rg.value)!==S.rhoTgt)rg.value=String(S.rhoTgt);
}
function setMode(m){
  if(S.mode===m)return;
  S.mode=m;
  if(m==='barometer'){ /* 盆盖密封＋管顶塞子打开＝盆内封闭气 */
    S.lidSealed=true; S.plugOpen=true;
    if(SFX_ON()){ if(window.playBasinLid)playBasinLid(false); if(window.playPlugOut)playPlugOut(); }
  }else{              /* 拿掉盆盖＋管顶塞住＝托里拆利 */
    S.lidSealed=false; S.plugOpen=false;
    if(SFX_ON()){ if(window.playBasinLid)playBasinLid(true); if(window.playPlugIn)playPlugIn(); }
  }
  syncUi();
}
function togglePlug(){ /* E2-P4 进空气：拔开管顶塞子/塞回 */
  S.plugOpen=!S.plugOpen;
  if(SFX_ON()){ S.plugOpen?(window.playPlugOut&&playPlugOut()):(window.playPlugIn&&playPlugIn()); }
  syncUi();
}
function toggleInvert(){ /* E2-P1 倒置：满管连续缓落（仪式感）；再点=连续回升复原 */
  if(!S.inverted){
    S.inverted=true;
    S.fallH0=geom().vDiffMm; S.fallHT=hTargetMm(); S.fallT=0; S.phase='fall'; S.over=0;
    if(SFX_ON()&&window.playTubeInvert)playTubeInvert();
  }else{
    S.inverted=false; S.phase='spring';
    if(SFX_ON()&&window.playClick)playClick();
  }
  syncUi();
}
function setThick(k){
  if(S.thick===k)return;
  S.thick=k;
  if(SFX_ON()&&window.playClick)playClick();
  syncUi();
}
function bindClick(id,fn){ var e2=el(id); if(e2)e2.addEventListener('click',fn); }
bindClick('btn-mode-torr',function(){setMode('torricelli');});
bindClick('btn-mode-baro',function(){setMode('barometer');});
bindClick('btn-thin',function(){setThick(0);});
bindClick('btn-thick',function(){setThick(1);});
bindClick('btn-air',togglePlug);
bindClick('btn-invert',toggleInvert);
bindClick('btn-reset',function(){ if(SFX_ON()&&window.playClick)playClick(); resetAll(); });
bindClick('btn-full',function(){
  if(SFX_ON()&&window.playClick)playClick();
  try{
    if(document.fullscreenElement)document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  }catch(_){}
});
var rg=el('rng-density');
if(rg)rg.addEventListener('input',function(){ /* E2-P5 密度滑杆 13.6→1.0 连续拖 */
  S.rhoTgt=Math.max(RHO_MIN,Math.min(RHO_MAX,parseFloat(this.value)||RHO_MAX));
  if(SFX_ON()&&window.playTick){ if(S.t-S.tickT>0.055){S.tickT=S.t;playTick();} }
  syncUi();
});

/* ---------- 重置（全量回初始单源） ---------- */
function resetAll(){
  S.mode='torricelli';
  S.lidSealed=false; S.lidT=0;
  S.plugOpen=false; S.plugT=0;
  S.inverted=false;
  S.rhoTgt=RHO_MAX; S.rhoCur=RHO_MAX;
  S.thick=0; S.rCur=L.H*TUBE_R_THIN;
  S.depth=DEPTH_DEF; S.depthTgt=DEPTH_DEF;
  S.tilt=0; S.tiltV=0; S.tiltTgt=0; S.drag=null; S.pdown=null;
  S.phase='hold'; S.fallT=0; S.over=0; S.overMax=0; S.hTgtPrev=null;
  S.lvl=0; S.lvlV=0;             /* 液面从基准起振→排开微升回落平衡（连续动画） */
  S.egg=false; S.eggFired=false;
  S.hMm=hTargetMm(); S.hV=0; S.settled=true; /* 构造初值（非动画赋值）：未倒置=满管 */
  var hint=el('egg-hint'); if(hint)hint.classList.remove('on');
  syncUi();
}

/* ---------- resize（红线17：全量重算） ---------- */
function onResize(){ layout(); }
window.addEventListener('resize',onResize);
document.addEventListener('fullscreenchange',function(){setTimeout(onResize,120);});

/* ---------- 初始化 ---------- */
layout();
resetAll();
requestAnimationFrame(frame);

/* ---------- 探针/调试暴露（?probe=1|debug=1 且顶层窗口） ---------- */
if(/[?&](probe|debug)=1/.test(location.search)&&window.self===window.top){
  window.__exp={ step:stepSim, reset:resetAll, state:S, layout:L,
    setMode:setMode, togglePlug:togglePlug, toggleInvert:toggleInvert, geom:geom };
  window.__probe={
    stamp:function(){return STAMP;},
    /* 状态读取（案①-⑧只读采样） */
    state:function(){var g=geom();return {mode:S.mode,lidSealed:S.lidSealed,plugOpen:S.plugOpen,
      inverted:S.inverted,thick:S.thick,depth:+S.depth.toFixed(3),tiltDeg:+(S.tilt*180/Math.PI).toFixed(2),
      rho:+S.rhoCur.toFixed(3),rhoTgt:S.rhoTgt,phase:S.phase,settled:S.settled&&S.phase!=='fall',
      locked:S.locked,egg:S.egg};},
    verticalDiffMm:function(){return +geom().vDiffMm.toFixed(2);},
    colLenMm:function(){return +geom().colLenMm.toFixed(2);},
    vacuumMm:function(){return +geom().vacuumMm.toFixed(2);},
    hTargetMm:function(){return +hTargetMm().toFixed(2);},
    analyticHmm:function(){return +(P0/(S.rhoCur*1000*G)*1000).toFixed(2);}, /* p₀/(ρg) 解析值 */
    overshoots:function(){return S.overMax;},
    resetOver:function(){S.overMax=0;S.over=0;},
    surfaces:function(){var g=geom();return {meniscusY:+g.menY.toFixed(2),basinLiqY:+g.liqY.toFixed(2),
      tubeBotY:+g.tubeBotY.toFixed(2),subMm:+g.subMm.toFixed(2),mmPx:+g.mmPx.toFixed(5),
      tiltRad:+S.tilt.toFixed(4),colLenMm:+g.colLenMm.toFixed(2)};},
    /* 真pointer夹具坐标（canvas内坐标·rect由调用侧换算） */
    tubeCapXY:function(){var g=geom();return {x:g.topX,y:g.topY};},
    tubeShaftXY:function(){var g=geom();var t=0.55;
      return {x:g.tubeBotX+(g.topX-g.tubeBotX)*t,y:g.tubeBotY+(g.topY-g.tubeBotY)*t};},
    tiltPointXY:function(deg){var g=geom();var a=deg*Math.PI/180;var s=g.len*0.7;
      return {x:g.tubeBotX+Math.sin(a)*s,y:g.tubeBotY-Math.cos(a)*s};},
    basinLidXY:function(){var g=geom();return {x:g.basin.cx,y:g.basin.topY-L.basinH*0.1};},
    mmPx:function(){return L.mmPx;}
  };
}
})();
