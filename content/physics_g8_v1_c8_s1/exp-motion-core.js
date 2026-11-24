/* ============================================================
 * exp-motion-core.js — C8 场景1「运动与惯性实验室」核心（D1＋D2＋D6＋D7·2026-11-24）
 * 基线＝8e20717。设计书 v5 块1 P1-P14／块3／块5 权威＋变更单轮3十项（11:07拍板）；样板间＝c7_s1 exp-road。
 * D7 轮3十项：①废瞬态状态提示（「已收回器材栏」类全删·禁字零出现）——橙字幕条保留＝hint状态机分支持久显示（placeHint按reserved含顶部横条硬避·
 *   canvas层＝pointer-events:none语义·禁与控制栏相交）；②器材缩略源移顶部横条：三裸缩略图（测速仪/挡块/测力计）横排·无框无标题无计数·
 *   拖出新增/拖回删除不变·上限6/2/1静默执行＋满时limitFull语音一句·入reserved清单；③控制栏单行≤96px硬验收（fitZone联动减钮禁换行）：
 *   开始｜重置⟳｜力示意图｜慢放｜坡μ｜水平μ｜坡高(坡=0该槽换给推力)｜坡形｜砝码步进；系统簇顶右＝全屏/声音/返回章卡（砍全页重置）；
 *   μ床=0.3内部常量（滑杆已砍·语音提及）；旧解说开关钮砍（语音clip自动触发＋字幕条显示）；④测速显隐复选砍——右上面板＝合力/数值/车轮抱死/倒置(轮朝上)四项一列；
 *   ⑤重置单一＝车回起点＋探针清空＋器材实例清零＋滑杆回默认；⑥砝码尺寸单源＝cart_bed斗内尺寸（直径≈斗内宽/3·高≈斗内深×0.55·
 *   weight_cyl显式w/h·标签字号随缩）·撞块脱离落地车旁正确态保留；⑦倒置＝180°轮朝上（页面变换rotate(θ+π)·斗缘触路滑·库零改）：
 *   翻斗砝码物理掉出落地·倒置态斗内禁画砝码·count=0鬼影修（按count画禁占位）；⑧抱死/倒置复选并入右上面板；⑨给推力滑杆（原同冲量J·
 *   N·s小字＋语音解释）仅坡=0出现占坡高槽·坡≠0隐藏；坡≠0静持时start自动轻推v0≈0.3m/s＋clip s1-tap（mp3后供·暂静音不报错）；
 *   ⑩类名全出自ui.css＋c7 DOM基线·手绘按钮CSS=0。
 * D6 遗产保留：撞块前飞（先捕获v_pre→脱离抛物线·底柱顶统一坐标语义）／探针自由拖（轨内吸附s读点·轨外整车·拖回dock删除）／
 *   测力计拖出近车自动钩线水平拖拉·|a|<阈0.5s判匀速／曲线车动即画与探针解耦＋reservedRects单源硬避／读数面板固定左上全中文／
 *   init/重置held坡顶待命点开始才释放／急停＝拖出挡块撞停（brakeStop脉冲＋hasBraked承载s1-c2/s1-end语音链）／z序天空<路面<器材<标签。
 * D2 遗产保留：脱离双分支（行程中只认「车减速且|a|>μ床·g」crashFly＋启动冲量detachStay留原地）／P8拉力逐帧stretch重算／
 *   P12车轮抱死（wheels:'lock'·μ+0.35）／pickSlot避让含解说条／resize三件套含orientationchange。
 * P2 外推＝μ滑杆到0即达（zeroUniform→s1-a3 已接线）；P5-P7 对比序列＝同J/同急停/探针同点手工三跑（clip c1/c2/c3 均可达）。
 * 纪律：器材一律 PROPS 调用禁私画；物理常量单点；动画期间禁逐帧DOM写；慢放只缩每帧推进仿真时间；
 *   禁描点/禁样条/禁跑后连线；坐标域每跑预置不跳轴；禁内建随机。
 * ============================================================ */
(function () {
  'use strict';

  /* ===== 物理常量（单点定义·全页唯一来源） ===== */
  var G = 9.8;                 // m/s²
  var PXM = 80;                // px/米（track_slope tickPx 同值单源）
  var DT = 1 / 240;            // 定步长子步 s
  var M_CART = 1.0;            // kg 小车
  var M_WEIGHT = 0.1;          // kg/枚砝码（100g·weight_cyl）
  var W_MAX = 3;               // 砝码数上限（0-3步进）
  var MU_BED_DEF = 0.3;        // 床面摩擦系数内部常量（D7③滑杆已砍·脱离判据 |a车|>μ床·g·语音提及）
  var LOCK_MU_ADD = 0.35;      // 车轮抱死附加μ（滚动→滑动阻力骤增·P12）
  var DETACH_FREEZE = 0.15;    // s 脱离帧保留原位再积分（手感：车走了码愣一下；撞块crash=0立即抛物·D6⑩）
  var J_DEF = 2;               // N·s 给推力（原同冲量·D7⑨：仅坡=0出现·坡≠0隐藏；对比序列锁同值）
  var TAP_V0 = 0.3;            // m/s 坡≠0静持时start自动轻推初速（D7⑨·clip s1-tap）
  var MU_FLAT_DEF = 0.35, MU_SLOPE_DEF = 0.10, H_DEF = 150, SHAPE_DEF = 'deg45', WN_DEF = 1;   // 滑杆默认（重置回默认单源·D7⑤）
  var SLOWMO = 0.2;            // 慢放倍率（只缩每帧推进仿真时间）
  var K_PULL = 10;             // N/m 匀速拉绳刚度
  var PULL_REST = 70;          // px 绳自然长
  var A_UNI = 0.15, T_UNI = 0.5;   // 匀速判定 |a|<阈值 持续0.5s
  var V_EPS = 0.02;            // m/s 静止判据
  var PROBE_HZ = 10;           // 探针电子数显采样
  var PROBE_MAX = 6;           // 探针实例上限（防clutter）
  var BLOCK_MAX = 2;           // 挡块实例上限（D6⑨）
  var METER_MAX = 1;           // 测力计实例上限（D6⑨）
  var SNAP_R = 60;             // px 探针落轨吸附半径（D6⑦：半径内吸附s·半径外整车自由位）
  var HOOK_R = 150;            // px 测力计近车自动钩线半径（D6⑧）
  var V_PROBE_MAX = 8;         // m/s 测速满量程
  var TRANS_MS = 600;          // 场景飞入飞出 ms（锁输入）
  var SLOPE_TH = 0.045;        // 坡/水平分界角（track_slope 同值）
  var CART_S0_SLOPE = 24;      // px 坡顶释放位（弧长）
  var CART_S0_FLAT = 40;       // px 平面冲量释放位

  /* 物理量编码色（全章统一·设计书块3）：速度=蓝/摩擦阻力=橙红/重力=深灰/支持=绿/合力=紫/拉力=琥珀 */
  var COL = { v: '#2563eb', fric: '#ea580c', grav: '#4b5563', norm: '#16a34a', net: '#7c3aed', pull: '#b45309', hint: '#e0a20a' };

  /* 字幕条 idle 分支文案（hint状态机·D7①：只教当前可见操作·无瞬态状态提示） */
  var HINT0 = '拖μ滑杆改路面摩擦；从顶部器材条拖出挡块放到路面上，点开始放车；把测速仪拖到轨道任意点读速度';

  /* ===== 画布脚手架 ===== */
  var cv = document.getElementById('scene');
  var ctx = cv.getContext('2d');
  var W = 960, H = 540, DPR = 1, dirty = true, lastNow = 0;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function sfx(name) { if (!S.muted && window['play' + name]) { try { window['play' + name](); } catch (e) {} } }

  /* ===== 状态 ===== */
  var S = {
    hPx: 150, shape: 'deg45',               // 坡高px/坡形（默认直坡）
    mu: { slope: 0.10, flat: 0.35 },        // 分段μ两组（坡段+水平段·连续可调）
    muBed: MU_BED_DEF, wN: WN_DEF, wNReq: WN_DEF, jImp: J_DEF,  // μ床常量/砝码数(当前在斗)/请求数(重置恢复)/给推力
    car: { sp: CART_S0_SLOPE, v: 0, a: 0, spin: 0, moved: false },   // sp=弧长px v/a=m/s制
    held: true,                             // D6⑤：初始/重置后车held坡顶待命v=0积分器暂停；点开始才释放
    weights: null,                          // 脱离砝码堆 {x,y,vx,vy,freeze,landed,n}（y=底柱顶世界坐标·底= y+单柱高）
    pull: { active: false, dragging: false, hookX: 0, F: 0 },
    blocks: [],                             // 挡块实例 [{sp}]（顶部器材条拖出·上限2·落实路面任意s碰撞触发·拖回删除）
    meter: { on: false, x: 0, y: 0, hooked: false, dragging: false },   // 测力计实例（顶部器材条拖出·上限1·近车自动钩线）
    probes: [],                             // [{sp,v,hold,passed,free,fx,fy}] 多实例（free=轨外整车模式）
    slow: false, diagram: false, narr: true, muted: false,
    locked: false, upright: false,          // P12车轮抱死／D7⑦倒置（轮朝上·180°斗缘触路·面积证伪物理不变）
    netForce: false, values: true,          // D7④：探针显隐复选已砍（实例常驻可拖）
    run: false, tRun: 0, stuckT: 0,
    uniformT: 0, uniform: false,
    axis: 't',                              // 曲线横轴 t/s
    hint: HINT0,
    ps: { mode: 'idle', idx: -1 },
    trans: { t: 0, dir: 'in', active: true, cb: null }   // 飞入飞出600ms锁输入
  };
  window.C8S1_MOTION = S;

  /* ===== MRR 电平/脉冲（core 每 tick 写·GuideEngine 只读） ===== */
  var RS = {
    v: 0, a: 0, spFrac: 0, muSlope: 0.1, muFlat: 0.35, muBed: MU_BED_DEF,
    hPx: 150, shape: 'deg45', weights: 1,
    probeCount: 0, uniform: false, slow: false, diagram: false, narr: true,
    pull: false, pullF: 0, onFlat: false, running: false, stopped: false, idle: 0,
    /* 脉冲（1s自动归零）；brakeStop＝挡块急停触发（s1-c2语音链承载）；tap＝坡≠0静持轻推（D7⑨s1-tap）；limitFull＝器材满员（D7②语音一句） */
    start: false, pushDone: false, tap: false, limitFull: false, stopRough: false, stopSmooth: false, zeroUniform: false,
    detachStay: false, detach: false, crashFly: false, crash: false, brakeStop: false,
    probeHit: false, probeThird: false, uniformPull: false, weightPullUniform: false, muUniform: false,
    /* P11侧立开关／P12抱死（D2 已接电） */
    sideFlip: false, rollSwitch: false,
    locked: false, upright: false,
    /* 完成度电平（置true仅重置清）；hasBraked＝挡块急停完成度（s1-end 链保通） */
    hasStarted: false, hasUniformZero: false, hasDetached: false, hasCrashed: false,
    hasBraked: false, hasProbed: false, hasDiagramOn: false, hasUniformPull: false
  };
  window.MRR = { mode: 'motion', s1: RS };   // 原地mutate禁重赋值（engine-core契约）
  var pulseTimers = {};
  function pulse(key) {
    RS[key] = true;
    if (pulseTimers[key]) clearTimeout(pulseTimers[key]);
    pulseTimers[key] = setTimeout(function () { RS[key] = false; pulseTimers[key] = null; }, 1000);
  }
  function clearPulses() { for (var pk in pulseTimers) { clearTimeout(pulseTimers[pk]); pulseTimers[pk] = null; } }
  var probeHits = 0, muDirty = false, weightUniformFired = false, muUniformFired = false, pullBreakHinted = false;

  /* ===== 轨道几何（PROPS.track_slope.geom 单源·页面禁自算坡几何） ===== */
  var GEOM = null, S_SPLIT = 0, MU_SEGS = [];
  var TAN = { x: 480, y: 400 };              // 轨道地面线中心锚（世界）
  var L = {};                                // 布局（resize全量重算）
  function rebuildGeom() {
    var frac = GEOM ? S.car.sp / GEOM.length : 0;
    GEOM = PROPS.track_slope.geom({ H: S.hPx, shape: S.shape, len: L.trackLen || 1200 });
    S.car.sp = frac * GEOM.length;
    /* 坡/水平分界弧长（|theta|>0.045=坡段·track_slope同判据）；H=0→S_SPLIT=0全平 */
    S_SPLIT = 0;
    for (var i = GEOM.pts.length - 1; i >= 0; i--) { if (Math.abs(GEOM.pts[i].theta) > SLOPE_TH) { S_SPLIT = GEOM.pts[i].s; break; } }
    MU_SEGS = [{ s0: 0, s1: S_SPLIT, mu: S.mu.slope }, { s0: S_SPLIT, s1: GEOM.length, mu: S.mu.flat }];
    for (var b = 0; b < S.blocks.length; b++) S.blocks[b].sp = clamp(S.blocks[b].sp, 60, GEOM.length - 20);   // 几何重建挡块位clamp
  }
  function muAt(sp) { for (var i = 0; i < MU_SEGS.length; i++) { var g = MU_SEGS[i]; if (sp >= g.s0 && (sp < g.s1 || i === MU_SEGS.length - 1)) return g.mu; } return S.mu.flat; }
  function world(sp) { var p = GEOM.at(sp); return { x: TAN.x + p.x, y: TAN.y + p.y, theta: p.theta }; }
  function roadY(x) {                        // 路面世界y（脱离砝码落地用·最近点粗采样）
    var best = null, bd = 1e9;
    for (var i = 0; i < GEOM.pts.length; i += 4) {
      var wx = TAN.x + GEOM.pts[i].x, d = Math.abs(wx - x);
      if (d < bd) { bd = d; best = TAN.y + GEOM.pts[i].y; }
    }
    return best == null ? TAN.y - 12 : best;
  }
  function carMass() { return M_CART + S.wN * M_WEIGHT; }

  /* ===== 布局（resize/fullscreen 全量重算逻辑参数·工程红线） ===== */
  function layout() {
    var zEl = document.querySelector('.zone');
    var zoneH = zEl && zEl.offsetHeight > 0 ? zEl.offsetHeight : (W < 640 ? 170 : 96);
    var uH = H - zoneH;
    L.zoneH = zoneH; L.uH = uH;
    L.trackLen = Math.max(560, W - 90);
    TAN.x = Math.round(W / 2);
    TAN.y = Math.round(uH * 0.78);
    L.hMax = Math.min(Math.round(uH * 0.42), TAN.y - 90);
    L.cartScale = clamp(uH / 950, 0.42, 0.85);          // 器材尺寸=画布H比例单点
    L.meterH = clamp(Math.round(uH * 0.30), 130, 210);
    /* D6②：读数面板固定左上天空 reserved rect（禁pickSlot漂移·禁压路面） */
    L.readout = { x: 14, y: 12, w: 196, h: 104 };
    /* D7②：顶部横条器材dock（三裸缩略图横排·无框无标题无提示无计数）＝入reserved清单；窄屏缩格并右移避读数面板 */
    var dw = W < 640 ? 48 : (W < 900 ? 56 : 76), dh = W < 640 ? 44 : (W < 900 ? 46 : 54);
    var dbW = dw * 3 + 16;
    L.dockBar = { x: clamp(Math.round((W - dbW) / 2), Math.min(L.readout.x + L.readout.w + 8, Math.max(0, W - dbW - 8)), Math.max(0, W - dbW - 8)), y: 8, w: dbW, h: dh };
    L.dockCells = [];
    for (var i = 0; i < 3; i++) L.dockCells.push({ x: L.dockBar.x + i * (dw + 8), y: L.dockBar.y, w: dw, h: dh });
    var cw = clamp(Math.round(W * 0.24), 240, 360);
    var chH = Math.round(cw * 0.62) + 44;
    /* D7④：曲线下移让位右上复选面板（四项一列DOM·实测高）；矮画布clamp不出路面（窄屏面板降档top见html media） */
    var chk = document.querySelector('.chk-panel');
    var panelBtm = (W < 640 ? 156 : 46) + (chk && chk.offsetHeight > 0 ? chk.offsetHeight : 132) + 8;
    L.chartOuter = { x: W - cw - 14, y: Math.round(Math.max(56, Math.min(panelBtm, TAN.y - chH - 10))), w: cw, h: chH };
    L.chart = { x: L.chartOuter.x + 10, y: L.chartOuter.y + 34, w: cw - 20, h: Math.round(cw * 0.62) };
    var hEl = document.getElementById('rng-h');
    if (hEl) { hEl.max = String(L.hMax); if (S.hPx > L.hMax) { S.hPx = L.hMax; hEl.value = String(S.hPx); var ro = document.getElementById('ro-h'); if (ro) ro.textContent = S.hPx + 'px'; } }
    rebuildGeom();
  }
  /* D7③：控制栏单行≤96px硬验收——放不下靠状态联动减钮（梯队：慢放→力示意图→μ读数→μ标签→砝码读数→砝码标签），禁换行凑（开发规则第14条）；
     坡高/给推力槽件不入梯队（syncHSlot专管显隐·防互踩） */
  var FIT_STAGES = [['btn-slow'], ['btn-force'], ['ro-mu-slope', 'ro-mu-flat'], ['lbl-mu-s', 'lbl-mu-f'], ['ro-wn'], ['lbl-wn']];
  function zoneRows() {
    var z = document.querySelector('.zone'); if (!z) return 1;
    var zt = z.getBoundingClientRect().top, tops = {};
    Array.prototype.forEach.call(z.querySelectorAll('.zgroup'), function (g) { tops[Math.round((g.getBoundingClientRect().top - zt) / 30)] = 1; });   // rect.top分桶（offsetTop受align居中亚像素差干扰）
    return Object.keys(tops).length;
  }
  function fitZone() {
    var z = document.querySelector('.zone'); if (!z) return;
    FIT_STAGES.forEach(function (st) { st.forEach(function (id) { var el = document.getElementById(id); if (el) el.style.display = ''; }); });
    for (var s = 0; s < FIT_STAGES.length && (zoneRows() > 1 || z.offsetHeight > 96); s++) {
      FIT_STAGES[s].forEach(function (id) { var el = document.getElementById(id); if (el) el.style.display = 'none'; });
    }
  }
  /* D7⑨：坡高槽联动——坡=0时该槽换「给推力」滑杆（N·s），坡≠0隐藏给推力 */
  function syncHSlot() {
    var h0 = (S.hPx === 0);
    ['lbl-h', 'wrap-h', 'ro-h'].forEach(function (id) { var el = document.getElementById(id); if (el) el.style.display = h0 ? 'none' : ''; });
    ['lbl-j', 'wrap-j', 'ro-j'].forEach(function (id) { var el = document.getElementById(id); if (el) el.style.display = h0 ? '' : 'none'; });
  }
  function setCtl(id, val, roId, roTxt) {
    var el = document.getElementById(id); if (el) el.value = String(val);
    var r = document.getElementById(roId); if (r) r.textContent = roTxt;
  }
  function resize() {
    DPR = window.devicePixelRatio || 1;
    var r = cv.getBoundingClientRect();
    W = Math.max(360, Math.round(r.width)); H = Math.max(320, Math.round(r.height));
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    fitZone();                                                   // 先减钮定zone实高，layout再量（单行联动）
    layout();
    syncHSlot();
    if (window.ForceOverlay) ForceOverlay.setScale(clamp(Math.round(W * 0.008), 5, 9));
    dirty = true;
  }
  function canvasXY(ev) { var r = cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; }

  /* ===== reserved zones 单源（曲线面板右上天空整块/读数左上天空/D7②顶部横条器材dock；μ标签只进编辑器条=canvas无μ字） ===== */
  function reservedRects() { return [L.chartOuter, L.readout, L.dockBar]; }
  function overlapArea(a, b) {
    var ix = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
    var iy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    return ix * iy;
  }
  function pickSlot(cands, extraAvoid) {      // avoidRects按reserved清单＋追加件；返回重叠最小的候选
    var avoid = reservedRects().concat(extraAvoid || []);
    var best = cands[0], bestOv = 1e9;
    cands.forEach(function (c) {
      var ov = 0;
      avoid.forEach(function (o) { if (o) ov += overlapArea(c, o); });
      if (ov < bestOv) { bestOv = ov; best = c; }
    });
    return best;
  }

  /* ===== 曲线（TraceChart 增量笔迹·坐标域每跑预置不跳轴） ===== */
  var tc = null;
  function chartDomain() {
    var hM = S.hPx / PXM;
    var vmax = S.hPx > 0 ? Math.sqrt(2 * G * hM) * 1.15 : (S.jImp / carMass()) * 1.2;
    vmax = Math.max(2, Math.ceil(vmax));
    var smax = Math.max(1, Math.ceil(GEOM.length / PXM));
    var tmax = clamp(Math.round(3 * smax / Math.max(vmax, 0.5)), 6, 30);
    return { vmax: vmax, smax: smax, tmax: tmax };
  }
  function rebuildChart() {
    var d = chartDomain();
    tc = TraceChart.create({ vmax: d.vmax, smax: d.smax, tmax: d.tmax, w: L.chart.w, h: L.chart.h, pad: 30, color: COL.v });
    tc.setAxis(S.axis);
  }

  /* ===== 运行控制（开始双分支·D6⑤held待命） ===== */
  function resetRun(keepGuide) {
    S.car.sp = S.hPx > 0 ? CART_S0_SLOPE : CART_S0_FLAT;
    S.car.v = 0; S.car.a = 0; S.car.moved = false; S.stuckT = 0;
    S.held = true;                                           // D6⑤：车held坡顶v=0积分器暂停，点开始才释放
    S.weights = null; S.wN = S.upright ? 0 : S.wNReq;          // D7⑦倒置态斗内禁砝码（床数恒0）
    S.run = false; S.tRun = 0;
    S.uniformT = 0; S.uniform = false;
    S.pull.active = false; S.pull.dragging = false; S.pull.F = 0;
    S.meter.hooked = false; S.meter.dragging = false;
    S.probes.forEach(function (p) { p.v = 0; p.hold = false; p.passed = false; });
    probeHits = 0; weightUniformFired = false; muUniformFired = false; pullBreakHinted = false;
    clearPulses();
    for (var rk in RS) { if (rk.indexOf('has') !== 0) RS[rk] = false; }   // has*完成度仅重置钮清
    RS.diagram = S.diagram; RS.narr = S.narr; RS.slow = S.slow;
    RS.locked = S.locked; RS.upright = S.upright;
    RS.muSlope = S.mu.slope; RS.muFlat = S.mu.flat; RS.muBed = S.muBed;
    RS.hPx = S.hPx; RS.shape = S.shape; RS.weights = S.wN;
    RS.probeCount = S.probes.length;
    rebuildChart();
    if (window.ForceOverlay) ForceOverlay.clear();
    if (!keepGuide && window.GUIDE_RESET) window.GUIDE_RESET.all();
    dirty = true;
  }
  function resetAll() {                                        // D7③⑤重置单一（圆图标钮）＝车回起点＋探针清空＋器材实例清零＋滑杆回默认
    for (var rk in RS) { if (rk.indexOf('has') === 0) RS[rk] = false; }
    muDirty = false;
    S.probes.length = 0; S.blocks.length = 0;
    S.meter.on = false; S.meter.hooked = false; S.meter.dragging = false;
    S.mu.slope = MU_SLOPE_DEF; S.mu.flat = MU_FLAT_DEF; S.shape = SHAPE_DEF; S.jImp = J_DEF; S.wNReq = WN_DEF;
    setCtl('rng-mu-slope', MU_SLOPE_DEF, 'ro-mu-slope', MU_SLOPE_DEF.toFixed(2));
    setCtl('rng-mu-flat', MU_FLAT_DEF, 'ro-mu-flat', MU_FLAT_DEF.toFixed(2));
    setCtl('rng-j', J_DEF, 'ro-j', J_DEF.toFixed(1) + ' N·s');
    var sel = document.getElementById('sel-shape'); if (sel) sel.value = SHAPE_DEF;
    S.hPx = Math.min(H_DEF, L.hMax);
    setCtl('rng-h', S.hPx, 'ro-h', S.hPx + 'px');
    resetRun(false);
    syncWnRo(); syncHSlot();
    setHint(HINT0);
  }
  function startRun() {
    if (S.trans.active) return;                                // 飞入飞出锁输入
    resetRun(true);
    S.held = false;                                            // D6⑤：点开始才释放
    S.run = true; RS.running = true; RS.hasStarted = true;
    pulse('start');
    if (S.hPx > 0) {
      /* 分支1：坡≠0＝坡顶静止释放；D7⑨静持（重力沿坡分量≤最大静摩擦）时自动轻推v0≈0.3克服静摩擦（clip s1-tap） */
      S.car.sp = CART_S0_SLOPE; S.car.v = 0;
      var m0 = carMass(), th0 = GEOM.at(CART_S0_SLOPE).theta;
      var mu0 = Math.min(0.95, muAt(CART_S0_SLOPE) + (S.locked ? LOCK_MU_ADD : 0));
      var drive0 = m0 * G * Math.sin(th0), hold0 = mu0 * m0 * G * Math.cos(th0);
      if (Math.abs(drive0) <= hold0) {
        S.car.v = TAP_V0; pulse('tap');
        setHint('轻推一下克服最大静摩擦，车就动了；若摩擦仍占上风，调低坡段μ或换更陡坡形');
      } else {
        setHint('坡顶静止释放：重力沿坡分量让车越滑越快（轮转速联动）；想演示急停前飞，把挡块拖到水平段路面上');
      }
    } else {
      /* 分支2：坡=0＝给推力（冲量J·D7⑨滑杆仅坡=0出现）释放（对比序列锁同值） */
      S.car.sp = CART_S0_FLAT;
      S.car.v = S.jImp / carMass();
      /* 冲量瞬间 |Δv/Δt|≫μ床·g → 砝码留原地（P3：车弹走码愣一下·D6⑩保留不动） */
      detachStack('impulse', 0);
      pulse('pushDone');                                       // 推毕瞬间（s1-c1）
      setHint('给推力释放：车弹走，砝码由于惯性保持静止留在原地');
    }
    sfx('Click');
    dirty = true;
  }
  function setHint(t) { S.hint = t; dirty = true; }

  /* ===== 砝码脱离状态机 ===== */
  function detachStack(reason, wVx) {
    if (S.weights || S.wN === 0) return;
    var bed = S.bedMount;
    if (!bed) return;
    var n = S.wN;
    /* D6⑩：撞块crash＝freeze 0立即重力抛物线（vx=v_pre捕获值）；其余分支保留0.15s愣一下手感。
       y=底柱顶（drawDetached 底柱画在 w.y，底=w.y+单柱高）——D6 前飞真根因修复：旧码以床面y配 stackH 顶面判据，
       生成即满足落地条件被当帧锁死 vx=0（假前飞/看不见飞），改生成与落地同一坐标语义 */
    S.weights = { x: bed.x, y: bed.y - weightUnitH(), vx: wVx || 0, vy: 0, freeze: reason === 'crash' ? 0 : DETACH_FREEZE, landed: false, n: n };
    S.wN = 0;                                                  // 斗内清空（脱离堆独立积分）
    RS.weights = 0; syncWnRo();
    RS.hasDetached = true;
    if (reason === 'crash') { pulse('crashFly'); pulse('detach'); }    // 急停前飞抛物（s1-b2）
    else if (Math.abs(wVx || 0) < 0.3) pulse('detachStay');            // 启动留原地（s1-b1）
    else pulse('detach');
    setHint(reason === 'crash' ? '车急停，砝码由于惯性向前飞出（脱离后回世界竖直独立积分）' : '车走了，砝码留在原地——静止的物体由于惯性要保持静止');
  }
  /* D7⑥砝码尺寸单源＝cart_bed斗内尺寸契约（props-mech件顶：斗外廓0.54×150sc·壁厚7sc→斗内宽67sc；斗内深bedH=44sc）：
     直径≈斗内宽/3、高≈斗内深×0.55（weight_cyl显式w/h·标签字号随缩）；叠放/脱离/落地判定同源 */
  function bedDims() { var sc = L.cartScale; return { innerW: (150 * 0.54 - 2 * 7) * sc, depth: 44 * sc }; }
  function weightUnitW() { return bedDims().innerW / 3; }
  function weightUnitH() { return bedDims().depth * 0.55; }
  function stepWeights(dt) {
    var w = S.weights;
    if (!w) return;
    if (w.landed) return;
    if (w.freeze > 0) { w.freeze -= dt; return; }              // 脱离帧保留原位0.15s（手感·crash=0不进此支）
    w.vy += G * dt;                                            // 世界竖直独立积分（重力抛物线）
    w.x += w.vx * PXM * dt; w.y += w.vy * PXM * dt;
    var gy = roadY(w.x) - weightUnitH();                       // 底柱顶y=路面−单柱高（底触路面即落地·与生成坐标同语义）
    if (w.y >= gy) { w.y = gy; w.vy = 0; w.vx = 0; w.landed = true; }   // D7①落地瞬态提示已废（静默）
  }

  /* ===== 物理子步（定步长dt=1/240·力→加速度） ===== */
  function pullAnchorX() { var c = world(S.car.sp); return c.x + 75 * L.cartScale * 0.45; }
  function updatePullF() {                                       // P8 拉力逐帧由测力计位-车锚 stretch 重算（车加/减速→伸缩变→读数跳）
    if (!S.pull.active) { S.pull.F = 0; return; }
    var stretch = (S.pull.hookX - pullAnchorX() - PULL_REST) / PXM;   // m
    S.pull.F = clamp(Math.round(K_PULL * Math.max(0, stretch) * 10) / 10, 0, 5);
  }
  function physicsSub(dt) {
    var car = S.car, m = carMass();
    stepWeights(dt);                                           // D7⑦脱离堆世界竖直积分与车解耦（held待命也照常下落落地——翻斗掉砝码即触发于未开始态）
    /* D6⑤：held＝坡顶待命积分器暂停（v=0 a=0）；仅「点开始释放」或「水平段挂钩拉车」解除 */
    if (S.held && !(S.pull.active && car.sp >= S_SPLIT)) { car.v = 0; car.a = 0; return true; }
    var p = GEOM.at(car.sp), th = p.theta;
    var mu = muAt(car.sp);
    if (S.locked) mu = Math.min(0.95, mu + LOCK_MU_ADD);         // 抱死＝滑动摩擦骤增（P12）
    var onFlat = car.sp >= S_SPLIT;
    var Fg = m * G * Math.sin(th);                             // 重力沿坡分量（+s向下坡）
    var N = m * G * Math.cos(th);
    var f = 0;
    /* 匀速拉（P8）：绳张紧才传力·仅水平段 */
    updatePullF();
    var Fp = (S.pull.active && onFlat) ? S.pull.F : 0;
    if (Math.abs(car.v) < V_EPS) {
      /* 驻停判据 |g sinθ|≤μg cosθ */
      var drive = Fg + Fp;
      var holdF = mu * N;
      if (Math.abs(drive) <= holdF) { car.v = 0; car.a = 0; }
      else {
        var sg = drive > 0 ? 1 : -1;
        f = mu * N * sg;
        car.a = (drive - f) / m;
        car.v += car.a * dt;
      }
    } else {
      var sv = car.v > 0 ? 1 : -1;
      f = mu * N * sv;                                         // 摩擦逆相对滑动
      var vOld = car.v;
      car.a = (Fg + Fp - f) / m;
      car.v += car.a * dt;
      if (car.v * vOld < 0) {                                  // 摩擦不得反推
        car.v = 0;
        onRunStop(vOld, onFlat);
      }
      /* 砝码脱离（D2 双分支保留）：行程中只认「车减速急停且|a|>μ床·g」→前飞抛物（crashFly·水平初速=脱离瞬时车速）；
         启动加速脱离＝startRun 冲量分支留原地（P3·detachStay·D6⑩保留不动）——行程加速不脱 */
      if (!S.weights && S.wN > 0 && vOld * car.a < 0 && Math.abs(car.a) > S.muBed * G) detachStack('crash', vOld);
    }
    car.sp += car.v * PXM * dt;
    car.spin += car.v * PXM * dt / (17 * L.cartScale);         // 轮转速=v/r
    if (Math.abs(car.v) > 0.3) car.moved = true;
    /* 边界：左端clamp；挡块碰撞＝急停事件（D6④⑩：急停统一走拖出式挡块） */
    if (car.sp < 8) { car.sp = 8; if (car.v < 0) car.v = 0; }
    var half = 75 * L.cartScale * 0.45;                        // 车头前伸（弧长px）
    var front = car.sp + half;
    for (var bi = 0; bi < S.blocks.length; bi++) {
      var face = S.blocks[bi].sp - 30;                         // stop_block 迎车斜面底端
      if (front >= face && car.v > 0) {
        /* D6⑩ 碰撞响应顺序：①先捕获车碰前速度v_pre→②砝码脱离vx=v_pre、vy=0→③重力抛物线渲染(stepWeights)→④车v=0 */
        var vPre = car.v;
        if (!S.weights && S.wN > 0) detachStack('crash', vPre);
        car.sp = face - half;
        car.v = 0; car.a = -(vPre / dt);
        pulse('crash'); RS.hasCrashed = true;
        pulse('brakeStop'); RS.hasBraked = true;               // 急停语音链（s1-c2/s1-end·刹车删除后由挡块急停承载）
        onRunStop(vPre, true);
        setHint('撞上挡块急停——车停了，砝码由于惯性还要往前');
        break;
      }
    }
    /* 右端边界（无挡块时）：到路面尽头停住（非碰撞事件） */
    var endS = GEOM.length - half - 6;
    if (car.sp > endS) {
      car.sp = endS;
      if (car.v > 0) { var vEnd = car.v; car.v = 0; car.a = 0; onRunStop(vEnd, true); setHint('到达路面尽头停住；想演示急停前飞，把挡块拖到路面上'); }
    }
    /* 坡顶卡死提示（ease形坡顶θ=0静摩擦顶得住） */
    if (S.run && S.hPx > 0 && !car.moved) {
      S.stuckT += dt;
      if (S.stuckT > 0.8) { S.stuckT = -1e9; setHint('静摩擦顶得住：调低坡段μ或换更陡坡形'); }
    }
    /* 匀速判定（|a|<阈值持续0.5s·P8/理想光滑共用） */
    if (S.run && Math.abs(car.v) > 0.3 && Math.abs(car.a) < A_UNI) S.uniformT += dt; else S.uniformT = 0;
    var wasUni = S.uniform;
    S.uniform = S.uniformT >= T_UNI;
    if (S.uniform && !wasUni) {
      RS.hasStarted = true;
      if (muAt(car.sp) === 0) { pulse('zeroUniform'); RS.hasUniformZero = true; setHint('阻力为零：车一直匀速跑下去，速度-时间图线是水平线（实验＋推理＝牛顿第一定律）'); }
      if (S.pull.active) {
        pulse('uniformPull'); RS.hasUniformPull = true; pullBreakHinted = false;
        if (S.wN > 0 && !weightUniformFired) { weightUniformFired = true; pulse('weightPullUniform'); }
        if (muDirty && !muUniformFired) { muUniformFired = true; pulse('muUniform'); }
        setHint('匀速拉动：读数稳定且正好等于摩擦力（二力平衡）');
      }
    }
    /* D6⑧：拉着车但不匀速→解说提示（每轮建立期提示一次·防逐子步刷屏） */
    if (!S.uniform && wasUni && S.pull.active && Math.abs(car.v) > V_EPS && !pullBreakHinted) {
      pullBreakHinted = true;
      setHint('拉得不匀速：读数会跳动——只有匀速拉动，读数才稳定等于摩擦力');
    }
    /* 探针10Hz采样（D6⑦：轨内吸附实例读该点v·过后hold末次；轨外整车实例由syncProbes实时喂·与采样解耦） */
    S._probeAcc = (S._probeAcc || 0) + dt;
    if (S._probeAcc >= 1 / PROBE_HZ) {
      S._probeAcc = 0;
      var phalf = 75 * L.cartScale;
      S.probes.forEach(function (pr) {
        if (pr.free || pr.passed) return;
        if (Math.abs(car.sp - pr.sp) < phalf) { pr.v = Math.abs(car.v); pr.hold = false; }
        else if (car.sp > pr.sp + phalf && car.moved) {
          pr.passed = true; pr.hold = true; pr.v = Math.abs(car.v) || pr.v;
          probeHits++; RS.hasProbed = true; pulse('probeHit');
          if (probeHits === 3) pulse('probeThird');            // s1-c3 第三次过探针
        }
      });
    }
    /* D6③：曲线车动即画——物理子步每步push（车v>0或a≠0即push·与探针有无解耦；禁描点/禁样条/禁跑后连线） */
    if (tc && (S.run || Math.abs(car.v) > 0 || car.a !== 0)) {
      S.tRun += dt;
      if (Math.abs(car.v) > 0 || car.a !== 0) tc.push(S.tRun, car.sp / PXM, Math.abs(car.v));
    }
    return true;
  }
  function onRunStop(vOld, onFlat) {                           // 行进中停稳边沿→分段条语音（s1-a1/a2）
    if (!S.run || !S.car.moved || vOld < 0.3) return;
    S.car.moved = false;
    RS.stopped = true;
    var mu = muAt(S.car.sp);
    if (mu >= 0.35) pulse('stopRough'); else if (mu > 0) pulse('stopSmooth');
  }

  /* 仿真推进（tick 与 __exp.step 共用；慢放只缩每帧推进仿真时间） */
  var acc = 0;
  function simulate(dtSim) {
    acc += dtSim;
    var n = 0;
    while (acc >= DT && n < 600) { physicsSub(DT); acc -= DT; n++; }
    if (acc > DT * 600) acc = 0;
  }

  /* ===== rAF 单循环 ===== */
  var lastUserT = 0;
  function markUser() { lastUserT = performance.now(); }
  function tick(now) {
    var dtReal = lastNow ? Math.min(48, now - lastNow) : 16; lastNow = now;
    RS.idle = (now - lastUserT) / 1000;
    if (S.trans.active) {                                      // 飞入飞出600ms
      S.trans.t += dtReal;
      if (S.trans.t >= TRANS_MS) {
        S.trans.active = false; S.trans.t = TRANS_MS;
        if (S.trans.cb) { var cb = S.trans.cb; S.trans.cb = null; cb(); }
      }
      dirty = true;
    }
    if (!S.trans.active || S.trans.dir === 'in') simulate(dtReal / 1000 * (S.slow ? SLOWMO : 1) * (S.trans.active ? 0 : 1));
    syncProbes(); updateHook(); syncOverlay(); syncMRR();
    dirty = true;                                              // 全canvas常驻重绘（动画期间禁逐帧DOM写）
    draw(now);
    requestAnimationFrame(tick);
  }
  function syncProbes() {                                      // D6⑦：轨外整车实例＝实时|v|（与10Hz采样解耦）
    var av = Math.abs(S.car.v);
    for (var i = 0; i < S.probes.length; i++) if (S.probes[i].free) S.probes[i].v = av;
  }
  function updateHook() {                                      // D6⑧：测力计近车自动钩线（车动/计动都重判）
    if (!S.meter.on) return;
    var a = carAnchor();
    S.meter.hooked = Math.hypot(S.meter.x - a.x, meterHookY() - a.y) < HOOK_R;
  }
  function carAnchor() { var c = world(S.car.sp); return { x: c.x + 75 * L.cartScale * 0.45, y: c.y - 24 * L.cartScale }; }
  function meterHookY() { return S.meter.y + L.meterH * 0.86; }
  function syncMRR() {
    var car = S.car;
    RS.v = Math.round(car.v * 100) / 100; RS.a = Math.round(car.a * 100) / 100;
    RS.spFrac = GEOM ? car.sp / GEOM.length : 0;
    RS.onFlat = car.sp >= S_SPLIT; RS.running = S.run;
    RS.uniform = S.uniform; RS.pull = S.pull.active; RS.pullF = Math.round(S.pull.F * 10) / 10;
    RS.probeCount = S.probes.length;
    RS.muSlope = S.mu.slope; RS.muFlat = S.mu.flat; RS.muBed = S.muBed;
    RS.hPx = S.hPx; RS.shape = S.shape; RS.weights = S.wN;
    RS.slow = S.slow; RS.diagram = S.diagram; RS.narr = S.narr;
    RS.locked = S.locked; RS.upright = S.upright;
  }

  /* ===== 力示意图（ForceOverlay 三力＋读数·D6②全中文标签·禁N=/G=/f=字母主标签） ===== */
  function syncOverlay() {
    var FO = window.ForceOverlay; if (!FO) return;
    if (!S.diagram) { FO.unregister('grav'); FO.unregister('norm'); FO.unregister('fric'); FO.unregister('net'); FO.unregister('pullF'); return; }
    var car = S.car, m = carMass();
    var p = GEOM.at(car.sp), th = p.theta;
    var w = world(car.sp);
    var hh = 60 * L.cartScale;
    var com = { x: w.x - Math.sin(th) * hh, y: w.y - Math.cos(th) * hh };
    var N = m * G * Math.cos(th);
    var lbl = S.values;
    /* 箭头标签跟车走（ForceOverlay 注册点=车质心）：重力/支持力/摩擦力＋值单位 */
    FO.register('grav', { point: com, dir: { x: 0, y: 1 }, magN: m * G, color: COL.grav, label: lbl ? '重力 ' + (m * G).toFixed(1) + 'N' : '' });
    FO.register('norm', { point: com, dir: { x: -Math.sin(th), y: -Math.cos(th) }, magN: N, color: COL.norm, label: lbl ? '支持力 ' + N.toFixed(1) + 'N' : '' });
    var fmag = 0, fdir = null;
    if (Math.abs(car.v) > V_EPS) { fmag = muAt(car.sp) * N; fdir = { x: -Math.cos(th) * (car.v > 0 ? 1 : -1), y: -Math.sin(th) * (car.v > 0 ? 1 : -1) }; }
    else if (Math.abs(Math.sin(th)) > 1e-4 || S.pull.active) { fmag = Math.min(Math.abs(m * G * Math.sin(th)) + (S.pull.active ? S.pull.F : 0), muAt(car.sp) * N); fdir = { x: -Math.cos(th) * (Math.sin(th) > 0 ? 1 : -1), y: -Math.sin(th) * (Math.sin(th) > 0 ? 1 : -1) }; }
    if (fdir && fmag > 0.05) FO.register('fric', { point: com, dir: fdir, magN: fmag, color: COL.fric, label: lbl ? '摩擦力 ' + fmag.toFixed(1) + 'N' : '' });
    else FO.unregister('fric');
    if (S.pull.active && S.pull.F > 0.05) {
      FO.register('pullF', { point: com, dir: { x: Math.cos(th), y: Math.sin(th) }, magN: S.pull.F, color: COL.pull, label: lbl ? '拉力 ' + S.pull.F.toFixed(1) + 'N' : '' });
    } else FO.unregister('pullF');
    if (S.netForce) {
      var fnet = m * car.a;
      if (Math.abs(fnet) > 0.02) FO.register('net', { point: com, dir: { x: Math.cos(th) * (car.a > 0 ? 1 : -1), y: Math.sin(th) * (car.a > 0 ? 1 : -1) }, magN: Math.abs(fnet), color: COL.net, label: lbl ? '合力 ' + Math.abs(fnet).toFixed(1) + 'N' : '', dash: true });
      else FO.unregister('net');
    } else FO.unregister('net');
  }

  /* ===== 绘制（D6③ z序：天空<路面<器材<标签） ===== */
  function txt(s, x, y, size, color, align, weight) {
    ctx.fillStyle = color || '#1e293b';
    ctx.font = (weight || '600') + ' ' + (size || 13) + 'px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(s, x, y);
  }
  function drawSky() {
    var g = ctx.createLinearGradient(0, 0, 0, TAN.y);
    g.addColorStop(0, '#bfe3f7'); g.addColorStop(1, '#e8f4fb');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, TAN.y + 2);
    ctx.fillStyle = 'rgba(255,214,90,.30)'; ctx.beginPath(); ctx.arc(W * 0.16, TAN.y * 0.28, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd85e'; ctx.beginPath(); ctx.arc(W * 0.16, TAN.y * 0.28, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    [[0.55, 0.22, 1], [0.82, 0.34, 0.7]].forEach(function (c) {
      var x = W * c[0], y = TAN.y * c[1], s = c[2];
      ctx.beginPath(); ctx.arc(x, y, 13 * s, 0, Math.PI * 2); ctx.arc(x + 15 * s, y - 7 * s, 10 * s, 0, Math.PI * 2); ctx.arc(x + 30 * s, y, 12 * s, 0, Math.PI * 2); ctx.fill();
    });
  }
  function drawGround() {
    /* 锚线以下实心路基（双层土色·PhET范式实心地面体·禁一条线） */
    var bandH = Math.max(40, Math.round((H - TAN.y) * 0.55));
    ctx.fillStyle = '#b9c2cb'; ctx.fillRect(0, TAN.y, W, bandH);
    ctx.fillStyle = '#a8b1bb'; ctx.fillRect(0, TAN.y + bandH, W, H - TAN.y - bandH);
  }
  function drawTrack() {
    PROPS.track_slope(ctx, TAN.x, TAN.y, { H: S.hPx, shape: S.shape, len: L.trackLen, muSegs: MU_SEGS, tickPx: PXM });
    /* D6②③：canvas禁μ字（μ标签只进编辑器条＝底栏坡段μ/水平μ滑杆读数） */
  }
  function drawBlocks() {                                      // D6⑨：挡块实例（拖出放置·上限2）
    for (var i = 0; i < S.blocks.length; i++) {
      var w = world(S.blocks[i].sp);
      PROPS.stop_block(ctx, w.x, w.y, { w: 120, h: 90 });
    }
  }
  function drawMeter() {
    /* D6⑧：测力计实例＝dock拖出才在场（手持自由位·近车自动钩线·水平拖它拉车） */
    if (!S.meter.on) return;
    var topY = S.meter.y;
    var r = S.pull.active ? S.pull.F : 0;
    var ret = PROPS.meter_side(ctx, S.meter.x, topY, { r: r, range: 5, bodyH: L.meterH, flash: r >= 5 ? 1 : 0 });
    var a = carAnchor();
    if (S.meter.hooked) {
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(S.meter.x, ret.hookY); ctx.lineTo(a.x, a.y); ctx.stroke();
    }
    txt(S.meter.hooked ? '匀速拉：水平拖动测力计' : '拖近小车自动挂钩', S.meter.x, topY - 12, 11, '#64748b', 'center');
  }
  function drawCarAndWeights() {
    var car = S.car, w = world(car.sp);
    var kg = Math.round((M_CART + S.wN * M_WEIGHT) * 10) / 10;
    if (S.upright) {
      /* D7⑦倒置＝180°轮朝上：页面变换rotate(θ+π)·车锚放局部(0,轮缘高)→斗顶/斗缘触路滑（库零改；轮缘高=2×wheelR+floorT+bedH=86sc·cart_bed契约尺寸）；
         倒置态斗内禁画砝码（无斗锚·滑行动力学不变＝面积证伪） */
      var rimAbs = (2 * 17 + 8 + 44) * L.cartScale;
      ctx.save();
      ctx.translate(w.x, w.y); ctx.rotate(w.theta + Math.PI);
      PROPS.cart_bed(ctx, 0, rimAbs, { angle: 0, scale: L.cartScale, wheels: S.locked ? 'lock' : 'roll', spin: 0 });
      ctx.restore();
      S.bedMount = null;
      return;
    }
    var copt = { angle: w.theta, scale: L.cartScale, wheels: S.locked ? 'lock' : 'roll', spin: car.spin, side: 'flat', massKg: kg };
    var c1 = PROPS.cart_bed(ctx, w.x, w.y, copt);
    S.bedMount = c1.mounts.bed;
    /* D7⑥⑦斗内叠砝码严格按count画（count=0零绘制·鬼影修）：轴向=车切角·锚点斗底·尺寸=斗内单源显式w/h；再叠画车体=斗内遮挡 */
    if (S.wN > 0) {
      var uw = weightUnitW(), uh = weightUnitH();
      ctx.save();
      ctx.translate(c1.mounts.bed.x, c1.mounts.bed.y); ctx.rotate(c1.mounts.bed.angle);
      for (var i = 1; i <= S.wN; i++) PROPS.weight_cyl(ctx, 0, -uh * i, { mass: 100, w: uw, h: uh });
      ctx.restore();
      PROPS.cart_bed(ctx, w.x, w.y, copt);
    }
  }
  function drawDetached() {
    var w = S.weights;
    if (!w || !(w.n > 0)) return;                              // D7⑦按count画·n=0禁占位（鬼影修）
    /* 脱离后回世界竖直（禁随斗倾）·重力抛物线渲染 */
    var uw = weightUnitW(), uh = weightUnitH();
    for (var i = 1; i <= w.n; i++) PROPS.weight_cyl(ctx, w.x, w.y - uh * (w.n - i), { mass: 100, w: uw, h: uh });
  }
  function drawDockBar() {
    /* D7②：顶部横条三裸缩略图（测速仪/挡块/测力计）——无框/无标题/无提示文字/无计数；拖出新增/拖回删除；器材缩略一律PROPS调用禁私画 */
    var cells = L.dockCells;
    PROPS.speedo_probe(ctx, cells[0].x + cells[0].w / 2, cells[0].y + cells[0].h - 4, { thumb: true });
    PROPS.stop_block(ctx, cells[1].x + cells[1].w / 2, cells[1].y + cells[1].h - 2, { w: Math.min(52, cells[1].w - 10), h: Math.min(38, cells[1].h - 8) });
    PROPS.meter_side(ctx, cells[2].x + cells[2].w / 2, cells[2].y + 2, { r: 0, range: 5, bodyH: cells[2].h - 6 });
  }
  function drawProbes() {
    /* 实例两种态——轨内吸附（读该s点v·过后hold）／轨外自由（整车实时v标「整车」）；尖底定位针=件自带（D7④复选已砍·实例常驻） */
    S.probes.forEach(function (pr, i) {
      var px, py;
      if (pr.free) { px = pr.fx; py = pr.fy; }
      else { var w = world(pr.sp); px = w.x; py = w.y; }
      PROPS.speedo_probe(ctx, px, py, { v: pr.v, vmax: V_PROBE_MAX, hold: pr.hold, w: 88 });
      txt(pr.free ? '#' + (i + 1) + ' 整车' : '#' + (i + 1) + ' 位置 ' + (pr.sp / PXM).toFixed(1) + ' 米' + (pr.hold ? '·保持' : ''), px, py + 16, 10, '#475569', 'center');
    });
  }
  function drawChart() {
    var o = L.chartOuter;
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.strokeStyle = COL.pull; ctx.lineWidth = 1.4; ctx.strokeRect(o.x, o.y, o.w, o.h);
    txt('速度曲线（车动即画·笔尖=车状态）', o.x + 10, o.y + 16, 12, COL.pull, 'left', '700');
    /* 图表角内横轴 t/s 切换 */
    var tw = 30, tx0 = o.x + o.w - 2 * tw - 8, ty0 = o.y + 6;
    S._axisTabs = [{ k: 't', x: tx0, y: ty0, w: tw, h: 20 }, { k: 's', x: tx0 + tw, y: ty0, w: tw, h: 20 }];
    S._axisTabs.forEach(function (tb) {
      ctx.fillStyle = S.axis === tb.k ? COL.v : '#e2e8f0';
      ctx.fillRect(tb.x, tb.y, tb.w, tb.h);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1; ctx.strokeRect(tb.x, tb.y, tb.w, tb.h);
      txt(tb.k, tb.x + tb.w / 2, tb.y + tb.h / 2 + 1, 12, S.axis === tb.k ? '#fff' : '#475569', 'center', '700');
    });
    if (tc) tc.draw(ctx, { x: L.chart.x, y: L.chart.y, w: L.chart.w, h: L.chart.h });
  }
  /* D6②：读数面板＝速度/加速度/摩擦力/支持力＋值单位；固定左上天空reserved rect（禁pickSlot漂移·禁压路面·全中文禁字母主标签） */
  function drawReadout() {
    if (!S.values) return;
    var r = L.readout;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = COL.pull; ctx.lineWidth = 1.2; ctx.strokeRect(r.x, r.y, r.w, r.h);
    var car = S.car, m = carMass(), th = GEOM.at(car.sp).theta;
    var N = m * G * Math.cos(th), f = Math.abs(car.v) > V_EPS ? muAt(car.sp) * N : 0;
    txt('速度　　' + Math.abs(car.v).toFixed(2) + ' 米/秒', r.x + 10, r.y + 18, 13, COL.v, 'left', '700');
    txt('加速度　' + car.a.toFixed(2) + ' 米/秒²', r.x + 10, r.y + 42, 13, '#1e293b');
    txt('摩擦力　' + f.toFixed(1) + ' 牛', r.x + 10, r.y + 66, 13, COL.fric);
    txt('支持力　' + N.toFixed(1) + ' 牛', r.x + 10, r.y + 90, 13, COL.norm);
    ctx.restore();
  }
  /* 橙色字幕条 placeHint（D7①②：内容＝hint状态机分支持久显示·瞬态状态提示已废；pickSlot按reserved清单硬避——曲线/读数/顶部横条；
     横/竖按当屏空位；canvas层＝pointer-events:none语义·候选均远离底栏＝禁与控制栏相交；resize重算） */
  function hintRect() {
    if (!S.hint) return null;
    var cands = [];
    var belowY = L.dockBar.y + L.dockBar.h + 10;               // 顶部横条下缘带
    if (W >= 900) {
      var hx = Math.round(L.readout.x + L.readout.w + 14);
      cands.push({ x: hx, y: belowY, w: Math.min(560, W - hx - 10), h: 44, vert: false });
      cands.push({ x: L.dockBar.x, y: belowY, w: Math.min(560, W - L.dockBar.x - 10), h: 44, vert: false });
      var hw0 = Math.min(640, W * 0.52);
      cands.push({ x: Math.round((W - hw0) / 2), y: 8, w: hw0, h: 44, vert: false });   // 与顶部横条重叠时由pickSlot自动避让
    } else {
      var vh = Math.min(230, Math.round(L.uH * 0.45));
      cands.push({ x: W - 46, y: Math.round(L.chartOuter.y + L.chartOuter.h + 14), w: 36, h: vh, vert: true });
      cands.push({ x: 8, y: Math.round(L.readout.y + L.readout.h + 14), w: 36, h: vh, vert: true });
      var hw2 = Math.min(340, W * 0.74);
      cands.push({ x: Math.round((W - hw2) / 2), y: belowY, w: hw2, h: 44, vert: false });
    }
    return pickSlot(cands);
  }
  function hintLines(maxW) {                                   // 贪婪按字折行≤2行·超出补…（禁文字溢出框体压reserved区）
    ctx.font = '600 13px "PingFang SC",sans-serif';
    var t = S.hint, lines = [], cur = '', rem = null;
    for (var i = 0; i < t.length; i++) {
      if (cur && ctx.measureText(cur + t[i]).width > maxW) {
        if (!lines.length) { lines.push(cur); cur = t[i]; }
        else { rem = t.slice(i); break; }
      } else cur += t[i];
    }
    if (rem !== null) {
      while (rem.length && ctx.measureText(cur + rem + '…').width > maxW) rem = rem.slice(0, -1);
      lines.push(cur + rem + '…');
    } else lines.push(cur);
    return lines;
  }
  function drawHint() {
    var hr = hintRect();
    if (!hr) return;
    ctx.save();
    if (hr.vert) {
      ctx.fillStyle = 'rgba(255,244,214,.96)'; ctx.strokeStyle = COL.hint; ctx.lineWidth = 1.4;
      ctx.fillRect(hr.x, hr.y, hr.w, hr.h); ctx.strokeRect(hr.x, hr.y, hr.w, hr.h);
      ctx.translate(hr.x + 22, hr.y + 14); ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#5b3a00'; ctx.font = '600 12px "PingFang SC",sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(S.hint.slice(0, 34), 0, 0);
    } else {
      var lines = hintLines(hr.w - 14);
      var bh = 8 + lines.length * 17;
      ctx.fillStyle = 'rgba(255,244,214,.96)'; ctx.strokeStyle = COL.hint; ctx.lineWidth = 1.4;
      ctx.fillRect(hr.x, hr.y, hr.w, bh); ctx.strokeRect(hr.x, hr.y, hr.w, bh);
      ctx.fillStyle = '#5b3a00'; ctx.font = '600 13px "PingFang SC",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (var i = 0; i < lines.length; i++) ctx.fillText(lines[i], hr.x + hr.w / 2, hr.y + 8 + i * 17 + 9);
    }
    ctx.restore();
  }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    /* 场景切换飞入飞出600ms（本章单场景但留接口） */
    var off = 0;
    if (S.trans.active) {
      var p = easeOut(clamp(S.trans.t / TRANS_MS, 0, 1));
      off = S.trans.dir === 'in' ? (1 - p) * W * 0.3 : -p * W * 0.3;
    }
    ctx.save(); ctx.translate(off, 0);
    /* z序（D6③）：天空 < 路面 < 器材 < 标签 */
    drawSky();                                                 // 天空
    drawGround(); drawTrack();                                 // 路面
    drawBlocks(); drawMeter(); drawCarAndWeights(); drawDetached(); drawProbes(); drawDockBar();   // 器材
    drawChart(); drawReadout(); drawHint();                    // 标签/面板
    if (window.ForceOverlay) ForceOverlay.draw(ctx, { w: W, h: H });
    ctx.restore();
  }
  /* 本章单场景但留接口：SCENE_SWITCH.to(name,cb)＝飞出600ms→cb→（宿主切换后）飞入 */
  window.SCENE_SWITCH = {
    to: function (name, cb) {
      S.trans = { t: 0, dir: 'out', active: true, cb: function () { if (cb) cb(name); S.trans = { t: 0, dir: 'in', active: true, cb: null }; } };
    }
  };

  /* ===== pointer（D6⑦⑧⑨：探针自由拖/挡块拖放/测力计拖拉/dock增删/图表轴钮） ===== */
  function inRect(p, r, pad) { pad = pad || 0; return p.x >= r.x - pad && p.x <= r.x + r.w + pad && p.y >= r.y - pad && p.y <= r.y + r.h + pad; }
  function nearestSpPx(px, py) {                               // 最近轨道点：返回 {s,d}（d=像素距·吸附半径判据）
    var best = 0, bd = 1e9;
    for (var i = 0; i < GEOM.pts.length; i++) {
      var p = GEOM.pts[i], dx = TAN.x + p.x - px, dy = TAN.y + p.y - py, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = p.s; }
    }
    return { s: best, d: Math.sqrt(bd) };
  }
  function applyProbePos(pr, p) {                              // D6⑦：落轨内吸附半径→吸附s；落轨外→自由位整车模式
    var n = nearestSpPx(p.x, p.y);
    if (n.d <= SNAP_R) { pr.free = false; pr.sp = n.s; }
    else { pr.free = true; pr.fx = p.x; pr.fy = p.y; pr.hold = false; }
  }
  function probeHit(p) {
    for (var i = 0; i < S.probes.length; i++) {
      var pr = S.probes[i], px, py;
      if (pr.free) { px = pr.fx; py = pr.fy; }
      else { var w = world(pr.sp); px = w.x; py = w.y; }
      if (Math.hypot(p.x - px, p.y - (py - 46)) < 48 || Math.hypot(p.x - px, p.y - py) < 26) return i;
    }
    return -1;
  }
  function blockHit(p) {
    for (var i = 0; i < S.blocks.length; i++) {
      var w = world(S.blocks[i].sp);
      if (Math.abs(p.x - w.x) < 70 && p.y > w.y - 100 && p.y < w.y + 12) return i;
    }
    return -1;
  }
  function meterHit(p) {
    if (!S.meter.on) return false;
    return Math.abs(p.x - S.meter.x) < 46 && p.y > S.meter.y - 14 && p.y < S.meter.y + L.meterH + 14;
  }
  function dockCellAt(p) {
    for (var i = 0; i < L.dockCells.length; i++) if (inRect(p, L.dockCells[i], 8)) return i;
    return -1;
  }
  function onDown(ev) {
    if (S.trans.active) return;                                // 转场锁输入
    var p = canvasXY(ev);
    /* 既有实例优先（探针→挡块→测力计） */
    var hi = probeHit(p);
    if (hi >= 0) { S.ps = { mode: 'probe', idx: hi }; cv.setPointerCapture(ev.pointerId); ev.preventDefault(); return; }
    var bi = blockHit(p);
    if (bi >= 0) {
      S.ps = { mode: 'block', idx: bi }; cv.setPointerCapture(ev.pointerId); ev.preventDefault();
      setHint('拖动挡块到路面任意位置：车撞上它就急停——砝码由于惯性向前飞');
      return;
    }
    if (meterHit(p)) {
      S.ps = { mode: 'meter', idx: -1 }; S.meter.dragging = true;
      if (S.meter.hooked) { S.pull.dragging = true; S.pull.active = true; S.pull.hookX = S.meter.x; }
      cv.setPointerCapture(ev.pointerId); ev.preventDefault();
      setHint('水平拖动测力计拉车：保持匀速（加速度小）读数才稳＝摩擦力');
      dirty = true; return;
    }
    /* D7②顶部横条缩略源：拖出新增实例；上限6/2/1静默执行＋满时limitFull语音一句（无瞬态提示） */
    var di = dockCellAt(p);
    if (di === 0) {
      if (S.probes.length >= PROBE_MAX) { pulse('limitFull'); return; }
      S.probes.push({ sp: 0, v: 0, hold: false, passed: false, free: true, fx: p.x, fy: p.y });
      applyProbePos(S.probes[S.probes.length - 1], p);
      S.ps = { mode: 'probe', idx: S.probes.length - 1 };
      cv.setPointerCapture(ev.pointerId); ev.preventDefault();
      setHint('探针拖到轨道上＝读该点速度（车过后保持末次）；拖离轨道＝显整车实时速度；拖回顶部器材条删除');
      dirty = true; return;
    }
    if (di === 1) {
      if (S.blocks.length >= BLOCK_MAX) { pulse('limitFull'); return; }
      var n = nearestSpPx(p.x, p.y);
      S.blocks.push({ sp: clamp(n.s, 60, GEOM.length - 20) });
      S.ps = { mode: 'block', idx: S.blocks.length - 1 };
      cv.setPointerCapture(ev.pointerId); ev.preventDefault();
      setHint('挡块放到路面上：车撞上它就急停，砝码由于惯性向前飞；拖回顶部器材条删除');
      dirty = true; return;
    }
    if (di === 2) {
      if (S.meter.on) { pulse('limitFull'); return; }
      S.meter.on = true; S.meter.x = p.x; S.meter.y = clamp(p.y - L.meterH / 2, 40, Math.max(41, TAN.y - L.meterH));
      S.meter.dragging = true;
      S.ps = { mode: 'meter', idx: -1 };
      cv.setPointerCapture(ev.pointerId); ev.preventDefault();
      setHint('把测力计拖到小车附近自动挂钩，水平拖动它拉车；拖回顶部器材条删除');
      dirty = true; return;
    }
    /* 图表角内 t/s 轴钮 */
    if (S._axisTabs) {
      for (var i = 0; i < S._axisTabs.length; i++) {
        var tb = S._axisTabs[i];
        if (inRect(p, tb)) { S.axis = tb.k; if (tc) tc.setAxis(S.axis); sfx('Click'); dirty = true; return; }
      }
    }
  }
  function onMove(ev) {
    var p = canvasXY(ev);
    if (S.ps.mode === 'probe' && S.probes[S.ps.idx]) {
      applyProbePos(S.probes[S.ps.idx], p);                    // 全屏自由拖：轨内吸附/轨外整车（D6⑦）
      dirty = true; return;
    }
    if (S.ps.mode === 'block' && S.blocks[S.ps.idx]) {
      var n = nearestSpPx(p.x, p.y);
      S.blocks[S.ps.idx].sp = clamp(n.s, 60, GEOM.length - 20);   // 落实路面任意s（吸附轨道）
      dirty = true; return;
    }
    if (S.ps.mode === 'meter') {
      S.meter.x = p.x;
      S.meter.y = clamp(p.y - L.meterH / 2, 40, Math.max(41, TAN.y - L.meterH));
      updateHook();
      if (S.meter.hooked) { S.pull.dragging = true; S.pull.active = true; S.pull.hookX = S.meter.x; updatePullF(); }
      else { S.pull.dragging = false; S.pull.active = false; S.pull.F = 0; }
      dirty = true; return;
    }
    var over = probeHit(p) >= 0 || blockHit(p) >= 0 || meterHit(p) || dockCellAt(p) >= 0;
    cv.style.cursor = over ? 'pointer' : 'default';
  }
  function onUp(ev) {
    var p = ev ? canvasXY(ev) : null;
    var toDock = p && inRect(p, L.dockBar, 14);                // D7①②：拖回顶部横条＝删除该实例（静默·瞬态提示已废）
    if (S.ps.mode === 'probe' && S.ps.idx >= 0 && toDock) S.probes.splice(S.ps.idx, 1);
    if (S.ps.mode === 'block' && S.ps.idx >= 0 && toDock) S.blocks.splice(S.ps.idx, 1);
    if (S.ps.mode === 'meter') {
      if (toDock) { S.meter.on = false; S.meter.hooked = false; S.meter.dragging = false; S.pull.active = false; S.pull.dragging = false; S.pull.F = 0; }
      else { S.meter.dragging = false; if (S.pull.active) { S.pull.dragging = false; S.pull.active = false; S.pull.F = 0; } }
    }
    S.ps = { mode: 'idle', idx: -1 };
    dirty = true;
  }

  /* ===== 控件 wiring（DOM写仅在输入事件·动画期间禁逐帧DOM写） ===== */
  function syncWnRo() { var el = document.getElementById('ro-wn'); if (el) el.textContent = S.wN + '枚'; }
  function onBtn(id, on) { var b = document.getElementById(id); if (b) b.classList.toggle('primary', !!on); }
  function syncFullBtn() {                                       // D6⑥：照c7——btn-full 文案 toggle＋.back 随 fullscreenElement 隐/现
    var fs = !!document.fullscreenElement;
    var b = document.getElementById('btn-full');
    if (b) b.textContent = fs ? '退出全屏' : '全屏';
    var back = document.querySelector('header .back');
    if (back) back.style.display = fs ? 'none' : '';
  }
  function syncMuteBtn() {
    var b = document.getElementById('btn-mute');
    if (b) { b.textContent = S.muted ? '🔇 声音' : '🔊 声音'; b.classList.toggle('primary', !S.muted); }
  }
  function wire() {
    function on(id, ev, fn) { var el = document.getElementById(id); if (el) el.addEventListener(ev, fn); }
    ['pointerdown', 'keydown', 'wheel'].forEach(function (e) { window.addEventListener(e, markUser, true); });
    on('btn-start', 'click', function () { startRun(); });
    on('btn-reset', 'click', function () { resetAll(); sfx('Click'); });
    on('btn-force', 'click', function () {
      S.diagram = !S.diagram; RS.diagram = S.diagram;
      if (S.diagram) RS.hasDiagramOn = true;
      if (window.ForceOverlay) ForceOverlay.setOn(S.diagram);
      onBtn('btn-force', S.diagram);
      setHint(S.diagram ? '力示意图：重力/支持力/摩擦力（逆相对滑动）＋中文读数' : '力示意图：关');
      sfx('Click'); dirty = true;
    });
    on('btn-slow', 'click', function () {
      S.slow = !S.slow; onBtn('btn-slow', S.slow);
      setHint(S.slow ? '慢放0.2×：只缩每帧推进的仿真时间，物理不变' : '恢复常速');
      sfx('Click'); dirty = true;
    });
    /* D7③⑤：旧解说开关钮已砍（语音clip自动触发＋字幕条显示）；重置单一＝resetAll（车回起点+探针清空+滑杆回默认） */
    on('btn-w-minus', 'click', function () { if (S.wN > 0) { S.wN--; S.wNReq = S.wN; RS.weights = S.wN; syncWnRo(); sfx('Click'); dirty = true; } });
    on('btn-w-plus', 'click', function () { if (S.wN < W_MAX && !S.weights && !S.upright) { S.wN++; S.wNReq = S.wN; RS.weights = S.wN; syncWnRo(); sfx('Click'); dirty = true; } });   // D7⑦倒置态斗内禁砝码（静默）
    /* P12 车轮抱死开关（D7⑧并入右上面板「车轮抱死」·滚动→滑动阻力骤增·s1-d4） */
    on('chk-lock', 'change', function (e) {
      S.locked = e.target.checked; RS.locked = S.locked;
      pulse('rollSwitch');
      setHint(S.locked ? '车轮抱死：滚动变滑动，阻力骤增（μ+' + LOCK_MU_ADD.toFixed(2) + '）' : '解除抱死回滚动：阻力读数骤减');
      sfx('Click'); dirty = true;
    });
    /* D7⑦ 倒置（轮朝上）开关（右上面板·180°斗缘触路滑·面积证伪物理不变·s1-d3）：翻斗时斗内砝码物理掉出落地 */
    on('chk-upright', 'change', function (e) {
      S.upright = e.target.checked; RS.upright = S.upright;
      pulse('sideFlip');
      if (S.upright && S.wN > 0 && !S.weights) {
        /* 砝码物理掉出：世界竖直独立积分落地（不触脱离语音链·非惯性事件） */
        var w0 = world(S.car.sp);
        S.weights = { x: w0.x + 0.9 * PXM, y: w0.y - weightUnitH() - 24 * L.cartScale, vx: 0, vy: 0, freeze: 0, landed: false, n: S.wN };   // +0.9m下坡偏置：翻斗滑出滚一段落车旁可见（避开倒置车体遮挡）
        S.wN = 0; RS.weights = 0; syncWnRo();
      }
      setHint(S.upright ? '倒置（轮朝上）：斗缘触路滑——接触面积变了，读数与减速度不变，滑动摩擦不看面积' : '正放回四轮着地：接触面积变大，读数与减速度也不变');
      sfx('Click'); dirty = true;
    });
    function bindRange(id, ro, fn, fmt) {
      var el = document.getElementById(id); if (!el) return;
      el.addEventListener('input', function () {
        var v = parseFloat(el.value);
        fn(v);
        var r = document.getElementById(ro); if (r) r.textContent = fmt(v);
        if (!S.run) rebuildChart();                            // 空闲时域随参数预置；跑中不跳轴
        dirty = true;
      });
    }
    bindRange('rng-mu-slope', 'ro-mu-slope', function (v) { S.mu.slope = v; MU_SEGS[0].mu = v; muDirty = true; RS.muSlope = v; }, function (v) { return v.toFixed(2); });
    bindRange('rng-mu-flat', 'ro-mu-flat', function (v) { S.mu.flat = v; MU_SEGS[1].mu = v; muDirty = true; RS.muFlat = v; }, function (v) { return v.toFixed(2); });
    /* D7③：μ床滑杆已砍（内部常量0.3·语音提及）；D7⑨坡高滑杆联动坡=0⇄给推力槽 */
    bindRange('rng-h', 'ro-h', function (v) { S.hPx = v; RS.hPx = v; rebuildGeom(); syncHSlot(); }, function (v) { return v + 'px'; });
    bindRange('rng-j', 'ro-j', function (v) { S.jImp = v; }, function (v) { return v.toFixed(1) + ' N·s'; });
    on('sel-shape', 'change', function (e) { S.shape = e.target.value; RS.shape = S.shape; rebuildGeom(); if (!S.run) rebuildChart(); dirty = true; });
    on('chk-net', 'change', function (e) { S.netForce = e.target.checked; dirty = true; });
    on('chk-num', 'change', function (e) { S.values = e.target.checked; dirty = true; });
    /* D7③ 系统簇顶右：全屏/退全屏·声音开关·返回章卡（DOM链接直达；全页重置已砍） */
    on('btn-full', 'click', function () {
      var el = document.documentElement;
      if (!document.fullscreenElement) { if (el.requestFullscreen) el.requestFullscreen(); }
      else if (document.exitFullscreen) document.exitFullscreen();
    });
    on('btn-mute', 'click', function () { S.muted = !S.muted; syncMuteBtn(); });
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (e) { document.addEventListener(e, function () { syncFullBtn(); setTimeout(resize, 60); }); });
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', function () { setTimeout(resize, 120); });   // resize 三件套：resize/fullscreen/orientation
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (e) { cv.addEventListener(e, onUp); });
  }

  /* ===== sprite 就绪重绘钩子（工程红线：canvas重绘钩子） ===== */
  if (PROPS.meter_side && PROPS.meter_side.onLoad) PROPS.meter_side.onLoad(function () { dirty = true; });
  if (PROPS.rope_marker && PROPS.rope_marker.onSprite) PROPS.rope_marker.onSprite(function () { dirty = true; });
  if (PROPS.person_adult && PROPS.person_adult.onSprite) PROPS.person_adult.onSprite(function () { dirty = true; });

  /* ===== init ===== */
  wire();
  if (window.ForceOverlay) { ForceOverlay.setOn(false); ForceOverlay.setLegendN(1); }   // 1cm=1N（真实牛顿）
  resize();
  resetRun(true);                                              // D6⑤：初始即held（车坡顶待命v=0）
  syncWnRo();
  syncFullBtn();
  syncMuteBtn();
  requestAnimationFrame(tick);

  /* ===== 调试/探针钩子（?debug=1 或 ?probe=1） ===== */
  if (/[?&](debug|probe)=1/.test((typeof location !== 'undefined' && location.search) || '')) {
    window.__exp = {
      S: S, RS: RS, L: L,
      get W() { return W; }, get H() { return H; },
      geom: function () { return GEOM; }, split: function () { return S_SPLIT; }, world: world,
      pxm: function () { return PXM; },                        // D6⑩：Δx硬断言换算用
      start: startRun, reset: function () { resetRun(true); },
      setMu: function (sl, fl) { S.mu.slope = sl; S.mu.flat = fl; MU_SEGS[0].mu = sl; MU_SEGS[1].mu = fl; },
      setH: function (px, shape) { S.hPx = px; if (shape) S.shape = shape; rebuildGeom(); },
      /* D7③：setBed已随μ床滑杆砍除（内部常量0.3） */
      setWeights: function (n) { S.wN = clamp(n, 0, W_MAX); S.weights = null; },
      setJ: function (j) { S.jImp = j; },
      blockAdd: function (sp) { S.blocks.push({ sp: clamp(sp, 60, GEOM.length - 20) }); return S.blocks.length - 1; },   // D6④⑨：挡块实例
      blockClear: function () { S.blocks.length = 0; },
      setPull: function (F) {                                    // 无头匀速拉：null=松钩；F=手跟随保持张力（每步重锚 hookX）
        if (F == null || F === false) { S.pull.active = false; S.pull.dragging = false; S.pull.F = 0; return; }
        S.pull.active = true; S.pull.dragging = true;
        S.pull.hookX = pullAnchorX() + PULL_REST + clamp(F, 0, 5) * PXM / K_PULL;
        updatePullF();
      },
      setLocked: function (on) { S.locked = !!on; },
      setUpright: function (on) { S.upright = !!on; },
      probeAdd: function (sp) { S.probes.push({ sp: sp, v: 0, hold: false, passed: false, free: false, fx: 0, fy: 0 }); return S.probes.length - 1; },
      probeMove: function (i, sp) { if (S.probes[i]) { S.probes[i].sp = sp; S.probes[i].free = false; } },
      probeRemove: function (i) { S.probes.splice(i, 1); },
      step: function (seconds) { simulate(seconds); syncProbes(); syncOverlay(); syncMRR(); drawCarAndWeights(); }   // 无头推进仿真（探针电池用；末调drawCarAndWeights＝同步刷新bedMount·电池run()同步执行期间rAF draw不跑·防脱离生成点用陈旧床位假绿）
    };
  }
})();
