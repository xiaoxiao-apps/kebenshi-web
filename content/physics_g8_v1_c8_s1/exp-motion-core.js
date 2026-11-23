/* ============================================================
 * exp-motion-core.js — C8 场景1「运动与惯性实验室」核心（D1＋D2·2026-11-23）
 * 基线＝34c0b98（D1 四件在其工作树上叠改）。设计书 v4 块1 P1-P14／块3／块5 权威；样板间＝c7_s1 exp-road。
 * D2 修订：①脱离双分支修复——行程中脱离判据只认「车减速且|a|>μ斗·g」(刹车急停前飞 crashFly·水平初速=脱离瞬时车速)＋
 *   启动脱离=startRun 冲量分支留原地(detachStay)；废 D1 行程加速脱离（坡上低斗μ提前脱堆致 crashFly 永缺·探针 detach-edge FAIL 根因）。
 *   ②P8 拉力逐帧由 hookX-车锚 stretch 重算（不匀速读数自跳=设计书 P8 现象）。③P11 侧放/立放开关(cart_bed side 白名单变体·物理不变·s1-d3)。
 *   ④P12 车轮抱死开关(wheels:'lock'·μ+0.35 滑动骤增)＋油膜/气垫预设(μ双清零·s1-d4)。⑤pickSlot 避让含解说条 rect。⑥resize 三件套补 orientationchange。
 * 核心范围（D1）：轨道参数化(track_slope.geom 单源)＋定步长积分器(1/240s子步+rAF)＋
 *   砝码脱离状态机(随车/留原地/前飞抛物)＋开始双分支(坡≠0静止释放/坡=0同冲量J)＋
 *   测速探针多实例(源常驻/拖出新增≤6/吸附s/10Hz/过后hold/拖回删除)＋TraceChart增量笔迹(t/s切轴/域预置)＋
 *   刹车(brake_pedal锁F定值牛顿明示·仅水平段联动出现)＋力示意图三力(ForceOverlay)＋
 *   匀速拉P8(meter_side钩拉车·|a|<阈持续0.5s判匀速)＋MRR电平/脉冲＋clip接线(GUIDE_RESET/GUIDE_PAUSE契约)＋
 *   场景飞入飞出600ms锁输入(单场景留接口)＋pickSlot幽灵读数＋placeHint橙色解说条。
 * P2 外推＝μ滑杆到0即达（zeroUniform→s1-a3 已接线）；P5-P7 对比序列＝同J/同刹车F/探针同点手工三跑（clip c1/c2/c3 均可达，无专用序列器）。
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
  var MU_BED_DEF = 0.45;       // 车斗摩擦系数默认（脱离判据 |a车|>μ斗·g）
  var LOCK_MU_ADD = 0.35;      // 车轮抱死附加μ（滚动→滑动阻力骤增·P12）
  var DETACH_FREEZE = 0.15;    // s 脱离帧保留原位再积分（手感：车走了码愣一下）
  var BRAKE_F_DEF = 2;         // N 刹车锁定力定值（牛顿明示禁μ）
  var BRAKE_F_MAX = 5;         // N
  var J_DEF = 2;               // N·s 同冲量（坡=0释放；对比序列锁同值）
  var SLOWMO = 0.2;            // 慢放倍率（只缩每帧推进仿真时间）
  var K_PULL = 10;             // N/m 匀速拉绳刚度
  var PULL_REST = 70;          // px 绳自然长
  var A_UNI = 0.15, T_UNI = 0.5;   // 匀速判定 |a|<阈值 持续0.5s
  var V_EPS = 0.02;            // m/s 静止判据
  var PROBE_HZ = 10;           // 探针电子数显采样
  var PROBE_MAX = 6;           // 探针实例上限（防clutter）
  var V_PROBE_MAX = 8;         // m/s 测速满量程
  var TRANS_MS = 600;          // 场景飞入飞出 ms（锁输入）
  var SLOPE_TH = 0.045;        // 坡/水平分界角（track_slope 同值）
  var CART_S0_SLOPE = 24;      // px 坡顶释放位（弧长）
  var CART_S0_FLAT = 40;       // px 平面冲量释放位

  /* 物理量编码色（全章统一·设计书块3）：速度=蓝/摩擦阻力=橙红/重力=深灰/支持=绿/合力=紫/拉力=琥珀 */
  var COL = { v: '#2563eb', fric: '#ea580c', grav: '#4b5563', norm: '#16a34a', net: '#7c3aed', pull: '#b45309', hint: '#e0a20a' };

  /* ===== 画布脚手架 ===== */
  var cv = document.getElementById('scene');
  var ctx = cv.getContext('2d');
  var W = 960, H = 540, DPR = 1, dirty = true, lastNow = 0;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function sfx(name) { if (!S.muted && window['play' + name]) { try { window['play' + name](); } catch (e) {} } }

  /* ===== 状态 ===== */
  var S = {
    hPx: 150, shape: 'deg45',               // 坡高px/坡形（默认直坡：ease坡顶导数=0静止释放永不启动，见rebuildGeom注）
    mu: { slope: 0.10, flat: 0.35 },        // 分段μ两组（坡段+水平段·连续可调）
    muBed: MU_BED_DEF, wN: 1, wNReq: 1, jImp: J_DEF,  // 斗μ/砝码数(当前在斗)/请求数(重置恢复)/同冲量
    car: { sp: CART_S0_SLOPE, v: 0, a: 0, spin: 0, moved: false },   // sp=弧长px v/a=m/s制
    weights: null,                          // 脱离砝码堆 {x,y,vx,vy,freeze,landed,n}（y=顶面中心世界坐标）
    brakeOn: false, brakeF: BRAKE_F_DEF, brakeVis: false,
    pull: { active: false, dragging: false, hookX: 0, F: 0 },
    probes: [],                             // [{sp,v,hold,passed}] 多实例（源缩略图常驻）
    slow: false, diagram: false, narr: true, muted: false,
    locked: false, upright: false,          // P12车轮抱死／P11侧放立放（面积证伪·物理不变）
    netForce: false, values: true, speedo: true,
    run: false, tRun: 0, stuckT: 0,
    uniformT: 0, uniform: false,
    axis: 't',                              // 曲线横轴 t/s
    hint: '拖μ滑杆改路面摩擦，点开始放车；把测速探针拖到轨道任意点读速度',
    ps: { mode: 'idle', idx: -1 },
    trans: { t: 0, dir: 'in', active: true, cb: null }   // 飞入飞出600ms锁输入
  };
  window.C8S1_MOTION = S;

  /* ===== MRR 电平/脉冲（core 每 tick 写·GuideEngine 只读） ===== */
  var RS = {
    v: 0, a: 0, spFrac: 0, muSlope: 0.1, muFlat: 0.35, muBed: MU_BED_DEF,
    hPx: 150, shape: 'deg45', weights: 1, brakeF: BRAKE_F_DEF, brakeOn: false,
    probeCount: 0, uniform: false, slow: false, diagram: false, narr: true,
    pull: false, pullF: 0, onFlat: false, running: false, stopped: false, idle: 0,
    /* 脉冲（1s自动归零） */
    start: false, pushDone: false, stopRough: false, stopSmooth: false, zeroUniform: false,
    detachStay: false, detach: false, crashFly: false, crash: false, brakeStop: false, brakeEdge: false,
    probeHit: false, probeThird: false, uniformPull: false, weightPullUniform: false, muUniform: false,
    /* P11侧立开关／P12抱死·油膜（D2 已接电） */
    sideFlip: false, rollSwitch: false,
    locked: false, upright: false,
    /* 完成度电平（置true仅重置清） */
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
  var probeHits = 0, muDirty = false, weightUniformFired = false, muUniformFired = false;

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
    S.blockSp = GEOM.length - 30;            // 挡块位（弧长px）
    S.meterSp = Math.max(S_SPLIT + 60, GEOM.length - 210);   // 测力计位（水平段右部·车前方）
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
    L.src = { x: 14, y: 12, w: 66, h: 66 };             // 探针源缩略框（常驻角落）
    var cw = clamp(Math.round(W * 0.24), 240, 360);
    L.chartOuter = { x: W - cw - 14, y: 56, w: cw, h: Math.round(cw * 0.62) + 44 };
    L.chart = { x: L.chartOuter.x + 10, y: L.chartOuter.y + 34, w: cw - 20, h: Math.round(cw * 0.62) };
    var pedY = L.chartOuter.y + L.chartOuter.h + 16;
    L.pedal = { x: W - 104, y: pedY, w: 64, h: clamp(TAN.y - 60 - pedY, 110, 160) };
    var hEl = document.getElementById('rng-h');
    if (hEl) { hEl.max = String(L.hMax); if (S.hPx > L.hMax) { S.hPx = L.hMax; hEl.value = String(S.hPx); var ro = document.getElementById('ro-h'); if (ro) ro.textContent = S.hPx + 'px'; } }
    rebuildGeom();
  }
  function resize() {
    DPR = window.devicePixelRatio || 1;
    var r = cv.getBoundingClientRect();
    W = Math.max(360, Math.round(r.width)); H = Math.max(320, Math.round(r.height));
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    layout();
    if (window.ForceOverlay) ForceOverlay.setScale(clamp(Math.round(W * 0.008), 5, 9));
    dirty = true;
  }
  function canvasXY(ev) { var r = cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; }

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

  /* ===== 运行控制（开始双分支） ===== */
  function resetRun(keepGuide) {
    S.car.sp = S.hPx > 0 ? CART_S0_SLOPE : CART_S0_FLAT;
    S.car.v = 0; S.car.a = 0; S.car.moved = false; S.stuckT = 0;
    S.weights = null; S.wN = S.wNReq; S.run = false; S.tRun = 0;
    S.uniformT = 0; S.uniform = false;
    S.pull.active = false; S.pull.dragging = false; S.pull.F = 0;
    S.probes.forEach(function (p) { p.v = 0; p.hold = false; p.passed = false; });
    probeHits = 0; weightUniformFired = false; muUniformFired = false;
    clearPulses();
    for (var rk in RS) { if (rk.indexOf('has') !== 0) RS[rk] = false; }   // has*完成度仅重置钮清
    RS.diagram = S.diagram; RS.narr = S.narr; RS.slow = S.slow;
    RS.locked = S.locked; RS.upright = S.upright;
    RS.muSlope = S.mu.slope; RS.muFlat = S.mu.flat; RS.muBed = S.muBed;
    RS.hPx = S.hPx; RS.shape = S.shape; RS.weights = S.wN; RS.brakeF = S.brakeF;
    RS.probeCount = S.probes.length;
    rebuildChart();
    if (window.ForceOverlay) ForceOverlay.clear();
    if (!keepGuide && window.GUIDE_RESET) window.GUIDE_RESET.all();
    syncBrakeBtn();
    dirty = true;
  }
  function resetAll() {                                        // 重置圆环钮：全清＋has*清＋语音从头
    for (var rk in RS) { if (rk.indexOf('has') === 0) RS[rk] = false; }
    muDirty = false;
    resetRun(false);
    setHint('已重置：调μ/坡高/砝码，点开始放车');
  }
  function startRun() {
    if (S.trans.active) return;                                // 飞入飞出锁输入
    resetRun(true);
    S.run = true; RS.running = true; RS.hasStarted = true;
    pulse('start');
    if (S.hPx > 0) {
      /* 分支1：坡≠0＝坡顶静止释放 */
      S.car.sp = CART_S0_SLOPE; S.car.v = 0;
      setHint('坡顶静止释放：重力沿坡分量让车越滑越快（轮转速联动）');
    } else {
      /* 分支2：坡=0＝同冲量J释放（对比序列锁同值=S.jImp 面板） */
      S.car.sp = CART_S0_FLAT;
      S.car.v = S.jImp / carMass();
      /* 冲量瞬间 |Δv/Δt|≫μ斗·g → 砝码留原地（P3：车弹走码愣一下） */
      detachStack('impulse', 0);
      pulse('pushDone');                                       // 推毕瞬间（s1-c1）
      setHint('同冲量释放：车弹走，砝码由于惯性保持静止留在原地');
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
    S.weights = { x: bed.x, y: bed.y - stackH() * 0.0, vx: wVx || 0, vy: 0, freeze: DETACH_FREEZE, landed: false, n: n };
    S.wN = 0;                                                  // 斗内清空（脱离堆独立积分）
    RS.weights = 0; syncWnRo();
    RS.hasDetached = true;
    if (reason === 'crash') { pulse('crashFly'); pulse('detach'); }    // 急停前飞抛物（s1-b2）
    else if (Math.abs(wVx || 0) < 0.3) pulse('detachStay');            // 启动留原地（s1-b1）
    else pulse('detach');
    setHint(reason === 'crash' ? '车急停，砝码由于惯性向前飞出（脱离后回世界竖直独立积分）' : '车走了，砝码留在原地——静止的物体由于惯性要保持静止');
  }
  function weightUnitH() { return 30 * Math.pow(100 / 50, 1 / 3) * Math.min(1, L.cartScale + 0.25); }   // 砝码单高（叠放/脱离/落地判定同源）
  function stackH() { return weightUnitH() * Math.max(1, S.weights ? S.weights.n : S.wN); }
  function stepWeights(dt) {
    var w = S.weights;
    if (!w) return;
    if (w.landed) return;
    if (w.freeze > 0) { w.freeze -= dt; return; }              // 脱离帧保留原位0.15s（手感）
    w.vy += G * dt;                                            // 世界竖直独立积分
    w.x += w.vx * PXM * dt; w.y += w.vy * PXM * dt;
    var hh = stackH();
    var gy = roadY(w.x) - hh;                                  // 顶面y=路面−堆高
    if (w.y >= gy) { w.y = gy; w.vy = 0; w.vx = 0; w.landed = true; setHint('砝码落地静止'); }
  }

  /* ===== 物理子步（定步长dt=1/240·力→加速度） ===== */
  function pullAnchorX() { var c = world(S.car.sp); return c.x + 75 * L.cartScale * 0.45; }
  function updatePullF() {                                       // P8 拉力逐帧由手位-车锚 stretch 重算（车加/减速→伸缩变→读数跳）
    if (!S.pull.active) { S.pull.F = 0; return; }
    var stretch = (S.pull.hookX - pullAnchorX() - PULL_REST) / PXM;   // m
    S.pull.F = clamp(Math.round(K_PULL * Math.max(0, stretch) * 10) / 10, 0, 5);
  }
  function physicsSub(dt) {
    var car = S.car, m = carMass();
    var p = GEOM.at(car.sp), th = p.theta;
    var mu = muAt(car.sp);
    if (S.locked) mu = Math.min(0.95, mu + LOCK_MU_ADD);         // 抱死＝滑动摩擦骤增（P12）
    var onFlat = car.sp >= S_SPLIT;
    var Fg = m * G * Math.sin(th);                             // 重力沿坡分量（+s向下坡）
    var N = m * G * Math.cos(th);
    var f = 0, Fb = 0, Fp = 0;
    /* 匀速拉（P8）：绳张紧才传力·仅水平段 */
    updatePullF();
    if (S.pull.active && onFlat) Fp = S.pull.F;
    if (Math.abs(car.v) < V_EPS) {
      /* 驻停判据 |g sinθ|≤μg cosθ（含刹车保持） */
      var drive = Fg + Fp;
      var holdF = mu * N + (S.brakeOn && onFlat ? S.brakeF : 0);
      if (Math.abs(drive) <= holdF) { car.v = 0; car.a = 0; }
      else {
        var sg = drive > 0 ? 1 : -1;
        f = mu * N * sg; Fb = (S.brakeOn && onFlat) ? S.brakeF * sg : 0;
        car.a = (drive - f - Fb) / m;
        car.v += car.a * dt;
      }
    } else {
      var sv = car.v > 0 ? 1 : -1;
      f = mu * N * sv;                                         // 摩擦逆相对滑动
      if (S.brakeOn && onFlat) Fb = S.brakeF * sv;             // 刹车＝牛顿定值力（禁μ）
      var vOld = car.v;
      car.a = (Fg + Fp - f - Fb) / m;
      car.v += car.a * dt;
      if (car.v * vOld < 0) {                                  // 摩擦/刹车不得反推
        car.v = 0;
        onRunStop(vOld, onFlat);
      }
      /* 砝码脱离（D2 双分支修复）：行程中只认「车减速急停且|a|>μ斗·g」→前飞抛物（P4 刹车类·crashFly·水平初速=脱离瞬时车速）；
         启动加速脱离＝startRun 冲量分支留原地（P3·detachStay）——行程加速不脱（废 D1 'accel' 通用判据：坡上低斗μ提前脱堆致 crashFly 永缺） */
      if (!S.weights && S.wN > 0 && vOld * car.a < 0 && Math.abs(car.a) > S.muBed * G) detachStack('crash', vOld);
    }
    car.sp += car.v * PXM * dt;
    car.spin += car.v * PXM * dt / (17 * L.cartScale);         // 轮转速=v/r
    if (Math.abs(car.v) > 0.3) car.moved = true;
    /* 边界：左端clamp；右端挡块碰撞＝急停事件脉冲（P4） */
    if (car.sp < 8) { car.sp = 8; if (car.v < 0) car.v = 0; }
    var blockFace = S.blockSp - 60 * 0.5;                      // stop_block 迎车斜面底端
    var front = car.sp + 75 * L.cartScale * 0.45;
    if (front >= blockFace && car.v > 0) {
      var vOld2 = car.v;
      car.sp = blockFace - 75 * L.cartScale * 0.45;
      car.v = 0; car.a = -(vOld2 / dt);
      pulse('crash'); RS.hasCrashed = true;
      if (!S.weights && S.wN > 0 && Math.abs(vOld2 / dt) > S.muBed * G) detachStack('crash', vOld2);   // 急停前飞
      else if (S.weights && !S.weights.landed) { /* 已脱离堆不受碰撞影响 */ }
      onRunStop(vOld2, true);
      setHint('撞上挡块急停——车停了，砝码由于惯性还要往前');
    }
    /* 坡顶卡死提示（ease形坡顶θ=0静摩擦顶得住） */
    if (S.run && S.hPx > 0 && !car.moved) {
      S.stuckT += dt;
      if (S.stuckT > 0.8) { S.stuckT = -1e9; setHint('静摩擦顶得住：|g·sinθ|≤μg·cosθ——调低坡段μ或换更陡坡形'); }
    }
    /* 匀速判定（|a|<阈值持续0.5s·P8/理想光滑共用） */
    if (S.run && Math.abs(car.v) > 0.3 && Math.abs(car.a) < A_UNI) S.uniformT += dt; else S.uniformT = 0;
    var wasUni = S.uniform;
    S.uniform = S.uniformT >= T_UNI;
    if (S.uniform && !wasUni) {
      RS.hasStarted = true;
      if (muAt(car.sp) === 0) { pulse('zeroUniform'); RS.hasUniformZero = true; setHint('阻力为零：车一直匀速跑下去，v-t 是水平线（实验＋推理＝牛顿第一定律）'); }
      if (S.pull.active) {
        pulse('uniformPull'); RS.hasUniformPull = true;
        if (S.wN > 0 && !weightUniformFired) { weightUniformFired = true; pulse('weightPullUniform'); }
        if (muDirty && !muUniformFired) { muUniformFired = true; pulse('muUniform'); }
        setHint('匀速拉动：读数稳定且正好等于摩擦力（二力平衡）');
      }
    }
    /* 探针10Hz采样（吸附轨道s读该点v·过后hold末次） */
    S._probeAcc = (S._probeAcc || 0) + dt;
    if (S._probeAcc >= 1 / PROBE_HZ) {
      S._probeAcc = 0;
      var half = 75 * L.cartScale;
      S.probes.forEach(function (pr) {
        if (pr.passed) return;
        if (Math.abs(car.sp - pr.sp) < half) { pr.v = Math.abs(car.v); pr.hold = false; }
        else if (car.sp > pr.sp + half && car.moved) {
          pr.passed = true; pr.hold = true; pr.v = Math.abs(car.v) || pr.v;
          probeHits++; RS.hasProbed = true; pulse('probeHit');
          if (probeHits === 3) pulse('probeThird');            // s1-c3 第三次过探针
        }
      });
    }
    /* 曲线增量笔迹：物理子步同频push（禁描点/禁样条/禁跑后连线） */
    if (S.run && tc) { S.tRun += dt; tc.push(S.tRun, car.sp / PXM, Math.abs(car.v)); }
    stepWeights(dt);
    return true;
  }
  function onRunStop(vOld, onFlat) {                           // 行进中停稳边沿→分段条语音（s1-a1/a2）＋刹车停（s1-c2）
    if (!S.run || !S.car.moved || vOld < 0.3) return;
    S.car.moved = false;
    RS.stopped = true;
    if (S.brakeOn && onFlat) { pulse('brakeStop'); RS.hasBraked = true; return; }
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
    syncOverlay(); syncMRR(); syncBrakeBtn();
    dirty = true;                                              // 全canvas常驻重绘（动画期间禁逐帧DOM写）
    draw(now);
    requestAnimationFrame(tick);
  }
  function syncMRR() {
    var car = S.car;
    RS.v = Math.round(car.v * 100) / 100; RS.a = Math.round(car.a * 100) / 100;
    RS.spFrac = GEOM ? car.sp / GEOM.length : 0;
    RS.onFlat = car.sp >= S_SPLIT; RS.running = S.run;
    RS.uniform = S.uniform; RS.pull = S.pull.active; RS.pullF = Math.round(S.pull.F * 10) / 10;
    RS.probeCount = S.probes.length; RS.brakeOn = S.brakeOn; RS.brakeF = S.brakeF;
    RS.muSlope = S.mu.slope; RS.muFlat = S.mu.flat; RS.muBed = S.muBed;
    RS.hPx = S.hPx; RS.shape = S.shape; RS.weights = S.wN;
    RS.slow = S.slow; RS.diagram = S.diagram; RS.narr = S.narr;
    RS.locked = S.locked; RS.upright = S.upright;
  }

  /* ===== 力示意图（ForceOverlay 三力＋读数·摩擦逆相对滑动） ===== */
  function syncOverlay() {
    var FO = window.ForceOverlay; if (!FO) return;
    if (!S.diagram) { FO.unregister('grav'); FO.unregister('norm'); FO.unregister('fric'); FO.unregister('net'); FO.unregister('pullF'); return; }
    var car = S.car, m = carMass() + (S.weights ? 0 : 0);
    var p = GEOM.at(car.sp), th = p.theta;
    var w = world(car.sp);
    var hh = 60 * L.cartScale;
    var com = { x: w.x - Math.sin(th) * hh, y: w.y - Math.cos(th) * hh };
    var N = m * G * Math.cos(th);
    var lbl = S.values;
    FO.register('grav', { point: com, dir: { x: 0, y: 1 }, magN: m * G, color: COL.grav, label: lbl ? 'G=' + (m * G).toFixed(1) + 'N' : '' });
    FO.register('norm', { point: com, dir: { x: -Math.sin(th), y: -Math.cos(th) }, magN: N, color: COL.norm, label: lbl ? 'N=' + N.toFixed(1) + 'N' : '' });
    var fmag = 0, fdir = null;
    if (Math.abs(car.v) > V_EPS) { fmag = muAt(car.sp) * N; fdir = { x: -Math.cos(th) * (car.v > 0 ? 1 : -1), y: -Math.sin(th) * (car.v > 0 ? 1 : -1) }; }
    else if (Math.abs(Math.sin(th)) > 1e-4 || S.pull.active) { fmag = Math.min(Math.abs(m * G * Math.sin(th)) + (S.pull.active ? S.pull.F : 0), muAt(car.sp) * N + (S.brakeOn ? S.brakeF : 0)); fdir = { x: -Math.cos(th) * (Math.sin(th) > 0 ? 1 : -1), y: -Math.sin(th) * (Math.sin(th) > 0 ? 1 : -1) }; }
    if (S.brakeOn && car.sp >= S_SPLIT && Math.abs(car.v) > V_EPS) fmag += S.brakeF;
    if (fdir && fmag > 0.05) FO.register('fric', { point: com, dir: fdir, magN: fmag, color: COL.fric, label: lbl ? 'f=' + fmag.toFixed(1) + 'N' : '' });
    else FO.unregister('fric');
    if (S.pull.active && S.pull.F > 0.05) {
      FO.register('pullF', { point: com, dir: { x: Math.cos(th), y: Math.sin(th) }, magN: S.pull.F, color: COL.pull, label: lbl ? '拉=' + S.pull.F.toFixed(1) + 'N' : '' });
    } else FO.unregister('pullF');
    if (S.netForce) {
      var fnet = m * car.a;
      if (Math.abs(fnet) > 0.02) FO.register('net', { point: com, dir: { x: Math.cos(th) * (car.a > 0 ? 1 : -1), y: Math.sin(th) * (car.a > 0 ? 1 : -1) }, magN: Math.abs(fnet), color: COL.net, label: lbl ? '合力=' + Math.abs(fnet).toFixed(1) + 'N' : '', dash: true });
      else FO.unregister('net');
    } else FO.unregister('net');
  }

  /* ===== 绘制 ===== */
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
    /* μ标注只标数字无材质名（蔡总12:03：路面视觉统一） */
    if (S_SPLIT > 0) { var q = world(S_SPLIT * 0.5); txt('坡段 μ=' + S.mu.slope.toFixed(2), q.x, q.y - 26, 12, COL.pull, 'center'); }
    var q2 = world(Math.min(S_SPLIT + (GEOM.length - S_SPLIT) * 0.35, GEOM.length - 40));
    txt('水平段 μ=' + S.mu.flat.toFixed(2), q2.x, q2.y - 24, 12, COL.pull, 'center');
  }
  function drawBlock() {
    var w = world(S.blockSp);
    PROPS.stop_block(ctx, w.x, w.y, { w: 120, h: 90 });
  }
  function drawMeter() {
    /* meter_side 立在水平段路面上（匀速拉P8·照门2轮2预览页立姿范式）；钩→车前绳 */
    if (S_SPLIT >= GEOM.length - 40) return;
    var mw = world(S.meterSp);
    var topY = mw.y - L.meterH;
    var r = S.pull.active ? S.pull.F : 0;
    var ret = PROPS.meter_side(ctx, mw.x, topY, { r: r, range: 5, bodyH: L.meterH, flash: r >= 5 ? 1 : 0 });
    S.meterHook = { x: mw.x, y: ret.hookY };
    if (S.pull.active || S.pull.dragging) {
      var car = world(S.car.sp), ax = car.x + 75 * L.cartScale * 0.45, ay = car.y - 24 * L.cartScale;
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(mw.x, ret.hookY); ctx.lineTo(ax, ay); ctx.stroke();
    }
    txt('匀速拉：拖钩', mw.x, topY - 12, 11, '#64748b', 'center');
  }
  function drawCarAndWeights() {
    var car = S.car, w = world(car.sp);
    var copt = { angle: w.theta, scale: L.cartScale, wheels: S.locked ? 'lock' : 'roll', spin: S.locked ? 0 : car.spin, side: S.upright ? 'upright' : 'flat', massKg: Math.round((M_CART + S.wN * M_WEIGHT) * 10) / 10 };
    var c1 = PROPS.cart_bed(ctx, w.x, w.y, copt);
    S.bedMount = c1.mounts.bed;
    /* 斗内叠砝码（随车：轴向=车切角·锚点斗底·绕bed旋转=垂直斗底）；再叠画车体=斗内遮挡 */
    if (S.wN > 0) {
      var hOne = weightUnitH();
      ctx.save();
      ctx.translate(c1.mounts.bed.x, c1.mounts.bed.y); ctx.rotate(c1.mounts.bed.angle);
      for (var i = 1; i <= S.wN; i++) PROPS.weight_cyl(ctx, 0, -hOne * i, { mass: 100, u: { w: hOne * 1.35, h: hOne } });
      ctx.restore();
      PROPS.cart_bed(ctx, w.x, w.y, copt);
    }
  }
  function drawDetached() {
    var w = S.weights; if (!w) return;
    /* 脱离后回世界竖直（禁随斗倾） */
    var hOne = weightUnitH();
    for (var i = 1; i <= w.n; i++) PROPS.weight_cyl(ctx, w.x, w.y - hOne * (w.n - i), { mass: 100, u: { w: hOne * 1.35, h: hOne } });
  }
  function drawProbes() {
    if (!S.speedo) return;
    /* 角落缩略源常驻（拖出新增/拖回删除） */
    var q = L.src;
    ctx.save(); ctx.strokeStyle = '#94a3b8'; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.4;
    ctx.strokeRect(q.x, q.y, q.w, q.h); ctx.setLineDash([]); ctx.restore();
    PROPS.speedo_probe(ctx, q.x + q.w / 2, q.y + q.h - 6, { thumb: true });
    txt('源·拖出新增', q.x + q.w / 2, q.y + q.h + 12, 10, '#64748b', 'center');
    S.probes.forEach(function (pr, i) {
      var w = world(pr.sp);
      PROPS.speedo_probe(ctx, w.x, w.y, { v: pr.v, vmax: V_PROBE_MAX, hold: pr.hold, w: 88 });
      txt('#' + (i + 1) + ' s=' + (pr.sp / PXM).toFixed(1) + 'm' + (pr.hold ? ' HOLD' : ''), w.x, w.y + 16, 10, '#475569', 'center');
    });
  }
  function drawChart() {
    var o = L.chartOuter;
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.strokeStyle = COL.pull; ctx.lineWidth = 1.4; ctx.strokeRect(o.x, o.y, o.w, o.h);
    txt('速度曲线（笔尖=车状态·同源）', o.x + 10, o.y + 16, 12, COL.pull, 'left', '700');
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
  function drawPedal() {
    if (!S.brakeVis) return;
    var p = L.pedal;
    PROPS.brake_pedal(ctx, p.x, p.y, {
      w: p.w, h: p.h, frac: S.brakeF / BRAKE_F_MAX, dis: !S.brakeOn,
      valTxt: '刹车力 ' + S.brakeF.toFixed(1) + ' N',           // 牛顿明示禁μ
      hintTxt: S.brakeOn ? '锁定F定值·拖滑钮调N' : '点控制栏刹车=锁定'
    });
  }
  /* 读数面板 pickSlot 幽灵化（三级色阶选空位） */
  function drawReadout() {
    if (!S.values) return;
    var cands = [
      { x: 14, y: L.src.y + L.src.h + 34, w: 190, h: 74 },
      { x: 14, y: Math.round(L.uH * 0.42), w: 190, h: 74 },
      { x: Math.round(W * 0.30), y: 12, w: 190, h: 74 }
    ];
    var occ = [L.src, L.chartOuter];                             // avoidRects：常驻占位＋联动件＋解说条（读数面板避让）
    if (S.brakeVis) occ.push(L.pedal);
    var hr = hintRect(); if (hr) occ.push(hr);
    var best = cands[0], bestOv = 1e9;
    cands.forEach(function (c) {
      var ov = 0;
      occ.forEach(function (o) {
        var ix = Math.max(0, Math.min(c.x + c.w, o.x + o.w) - Math.max(c.x, o.x));
        var iy = Math.max(0, Math.min(c.y + c.h, o.y + o.h) - Math.max(c.y, o.y));
        ov += ix * iy;
      });
      if (ov < bestOv) { bestOv = ov; best = c; }
    });
    var alpha = bestOv <= 0 ? 0.5 : (bestOv < 4000 ? 0.38 : 0.26);   // 三级色阶
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,' + alpha + ')'; ctx.fillRect(best.x, best.y, best.w, best.h);
    ctx.strokeStyle = COL.pull; ctx.lineWidth = 1.2; ctx.strokeRect(best.x, best.y, best.w, best.h);
    var car = S.car, m = carMass(), th = GEOM.at(car.sp).theta;
    var N = m * G * Math.cos(th), f = Math.abs(car.v) > V_EPS ? muAt(car.sp) * N : 0;
    txt('v = ' + Math.abs(car.v).toFixed(2) + ' m/s', best.x + 10, best.y + 16, 13, COL.v, 'left', '700');
    txt('a = ' + car.a.toFixed(2) + ' m/s²', best.x + 10, best.y + 36, 13, '#1e293b');
    txt('f = ' + f.toFixed(1) + ' N　N = ' + N.toFixed(1) + ' N', best.x + 10, best.y + 56, 13, COL.fric);
    ctx.restore();
  }
  /* 橙色解说条 placeHint（竖排可选·canvas层=pointer-events:none 语义）；hintRect 单源供绘制＋读数面板避让 */
  function hintRect() {
    if (!S.hint) return null;
    if (W < 900) { var hy = Math.round(L.uH * 0.30); return { x: 12, y: hy, w: 40, h: Math.min(230, L.uH - hy - 20) }; }
    var hw = Math.min(560, W * 0.5);
    return { x: Math.round((W - hw) / 2), y: 8, w: hw, h: 30 };
  }
  function drawHint() {
    var hr = hintRect();
    if (!hr) return;
    var vert = W < 900;
    ctx.save();
    ctx.fillStyle = 'rgba(255,244,214,.96)'; ctx.strokeStyle = COL.hint; ctx.lineWidth = 1.4;
    ctx.fillRect(hr.x, hr.y, hr.w, hr.h); ctx.strokeRect(hr.x, hr.y, hr.w, hr.h);
    if (vert) {
      ctx.translate(hr.x + 22, hr.y + 14); ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#5b3a00'; ctx.font = '600 12px "PingFang SC",sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(S.hint.slice(0, 34), 0, 0);
    } else {
      ctx.fillStyle = '#5b3a00'; ctx.font = '600 13px "PingFang SC",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(S.hint.slice(0, 46), hr.x + hr.w / 2, hr.y + 15);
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
    drawSky(); drawGround(); drawTrack(); drawBlock(); drawMeter();
    drawCarAndWeights(); drawDetached(); drawProbes(); drawPedal();
    drawChart(); drawReadout(); drawHint();
    if (window.ForceOverlay) ForceOverlay.draw(ctx, { w: W, h: H });
    ctx.restore();
  }
  /* 本章单场景但留接口：SCENE_SWITCH.to(name,cb)＝飞出600ms→cb→（宿主切换后）飞入 */
  window.SCENE_SWITCH = {
    to: function (name, cb) {
      S.trans = { t: 0, dir: 'out', active: true, cb: function () { if (cb) cb(name); S.trans = { t: 0, dir: 'in', active: true, cb: null }; } };
    }
  };

  /* ===== pointer（探针拖拽/刹车滑钮/测力计钩/图表轴钮） ===== */
  function inRect(p, r, pad) { pad = pad || 0; return p.x >= r.x - pad && p.x <= r.x + r.w + pad && p.y >= r.y - pad && p.y <= r.y + r.h + pad; }
  function inSrc(p) { return inRect(p, L.src, 18); }
  function nearestSp(px, py) {
    var best = 0, bd = 1e9;
    for (var i = 0; i < GEOM.pts.length; i++) {
      var p = GEOM.pts[i], dx = TAN.x + p.x - px, dy = TAN.y + p.y - py, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = p.s; }
    }
    return best;
  }
  function probeHit(p) {
    for (var i = 0; i < S.probes.length; i++) {
      var w = world(S.probes[i].sp);
      if (Math.hypot(p.x - w.x, p.y - (w.y - 46)) < 48 || Math.hypot(p.x - w.x, p.y - w.y) < 26) return i;
    }
    return -1;
  }
  function brakeFromY(y) {
    var p = L.pedal;
    S.brakeF = clamp(Math.round(clamp((y - (p.y + 10)) / (p.h - 20), 0, 1) * BRAKE_F_MAX * 10) / 10, 0, BRAKE_F_MAX);
    RS.brakeF = S.brakeF; dirty = true;
  }
  function onDown(ev) {
    if (S.trans.active) return;                                // 转场锁输入
    var p = canvasXY(ev);
    if (S.speedo) {
      var hi = probeHit(p);
      if (hi >= 0) { S.ps = { mode: 'probe', idx: hi }; cv.setPointerCapture(ev.pointerId); ev.preventDefault(); return; }
      if (inSrc(p) && S.probes.length < PROBE_MAX) {
        S.probes.push({ sp: nearestSp(p.x, p.y), v: 0, hold: false, passed: false });
        S.ps = { mode: 'probe', idx: S.probes.length - 1 };
        cv.setPointerCapture(ev.pointerId); ev.preventDefault();
        setHint('探针吸附轨道：车经过时10Hz读数，过后保留末次；拖回角落删除');
        dirty = true; return;
      }
    }
    if (S.brakeVis && inRect(p, { x: L.pedal.x - 12, y: L.pedal.y - 30, w: L.pedal.w + 24, h: L.pedal.h + 66 })) {
      if (S.brakeOn) { S.ps = { mode: 'pedal', idx: -1 }; brakeFromY(p.y); cv.setPointerCapture(ev.pointerId); ev.preventDefault(); }
      return;
    }
    if (S.meterHook && Math.hypot(p.x - S.meterHook.x, p.y - S.meterHook.y) < 30 && S.car.sp >= S_SPLIT) {
      S.ps = { mode: 'pull', idx: -1 }; S.pull.dragging = true; S.pull.active = true; S.pull.hookX = p.x;
      cv.setPointerCapture(ev.pointerId); ev.preventDefault();
      setHint('拖住钩向右拉车：保持匀速（|a|小）读数才稳＝摩擦力');
      dirty = true; return;
    }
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
      var pr = S.probes[S.ps.idx];
      pr.sp = nearestSp(p.x, p.y);                             // 吸附轨道s（snap手感）
      dirty = true; return;
    }
    if (S.ps.mode === 'pedal') { brakeFromY(p.y); return; }
    if (S.ps.mode === 'pull') { S.pull.hookX = p.x; updatePullF(); dirty = true; return; }   // 手位记录；F 逐子步重算（读数跳=非匀速）
    var over = (S.speedo && (probeHit(p) >= 0 || inSrc(p))) ||
      (S.meterHook && Math.hypot(p.x - S.meterHook.x, p.y - S.meterHook.y) < 30) ||
      (S.brakeVis && inRect(p, L.pedal, 12));
    cv.style.cursor = over ? 'pointer' : 'default';
  }
  function onUp(ev) {
    if (S.ps.mode === 'probe' && ev) {
      var p = canvasXY(ev);
      if (inSrc(p) && S.ps.idx >= 0) { S.probes.splice(S.ps.idx, 1); setHint('探针已删除（拖回角落=删除该实例·上限6）'); }  // 拖回角落删除该实例
    }
    if (S.ps.mode === 'pull') { S.pull.dragging = false; S.pull.active = false; S.pull.F = 0; setHint('松钩：读数归0，弹簧回弹'); }
    S.ps = { mode: 'idle', idx: -1 };
    dirty = true;
  }

  /* ===== 控件 wiring（DOM写仅在输入事件·动画期间禁逐帧DOM写） ===== */
  function syncBrakeBtn() {
    var want = RS.onFlat || S.brakeOn;                         // 仅车入水平段后按钮出现（联动按需）
    if (want === S.brakeVis) return;
    S.brakeVis = want;
    var b = document.getElementById('btn-brake');
    if (b) b.style.display = want ? '' : 'none';
  }
  function syncWnRo() { var el = document.getElementById('ro-wn'); if (el) el.textContent = S.wN + '枚'; }
  function onBtn(id, on) { var b = document.getElementById(id); if (b) b.classList.toggle('primary', !!on); }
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
      setHint(S.diagram ? '力示意图：重力/支持力/摩擦力（逆相对滑动）＋读数f/N/a' : '力示意图：关');
      sfx('Click'); dirty = true;
    });
    on('btn-slow', 'click', function () {
      S.slow = !S.slow; onBtn('btn-slow', S.slow);
      setHint(S.slow ? '慢放0.2×：只缩每帧推进的仿真时间，物理不变' : '恢复常速');
      sfx('Click'); dirty = true;
    });
    on('btn-narr', 'click', function () {
      S.narr = !S.narr; RS.narr = S.narr; onBtn('btn-narr', S.narr);
      if (window.GUIDE_PAUSE) window.GUIDE_PAUSE.set(!S.narr);  // 契约4：暂停/恢复解说
      sfx('Click');
    });
    on('btn-brake', 'click', function () {
      S.brakeOn = !S.brakeOn; onBtn('btn-brake', S.brakeOn);
      if (S.brakeOn) { RS.hasBraked = true; pulse('brakeEdge'); }
      setHint(S.brakeOn ? '刹车锁定 F=' + S.brakeF.toFixed(1) + 'N（牛顿定值·禁μ）——仅水平段生效；拖踏板滑钮调N' : '刹车已松开');
      sfx('Click'); dirty = true;
    });
    on('btn-w-minus', 'click', function () { if (S.wN > 0) { S.wN--; S.wNReq = S.wN; RS.weights = S.wN; syncWnRo(); sfx('Click'); dirty = true; } });
    on('btn-w-plus', 'click', function () { if (S.wN < W_MAX && !S.weights) { S.wN++; S.wNReq = S.wN; RS.weights = S.wN; syncWnRo(); sfx('Click'); dirty = true; } });
    /* P12 车轮抱死开关（滚动→滑动阻力骤增·s1-d4） */
    on('chk-lock', 'change', function (e) {
      S.locked = e.target.checked; RS.locked = S.locked;
      pulse('rollSwitch');
      setHint(S.locked ? '车轮抱死：滚动变滑动，阻力骤增（μ+' + LOCK_MU_ADD.toFixed(2) + '）' : '解除抱死回滚动：阻力读数骤减');
      sfx('Click'); dirty = true;
    });
    /* P11 侧放/立放开关（面积证伪·物理不变·s1-d3） */
    on('chk-upright', 'change', function (e) {
      S.upright = e.target.checked; RS.upright = S.upright;
      pulse('sideFlip');
      setHint(S.upright ? '立放：接触面积变小，读数与减速度不变——滑动摩擦不看面积' : '侧放：接触面积变大，读数与减速度也不变');
      sfx('Click'); dirty = true;
    });
    /* P12 油膜/气垫预设（μ双清零=接触面分离·s1-d4） */
    on('btn-film', 'click', function () {
      setMuSliders(0, 0);
      pulse('rollSwitch');
      setHint('油膜/气垫预设：μ双清零，阻力几乎为零——车接近匀速不停');
      sfx('Click'); dirty = true;
    });
    function setMuSliders(sl, fl) {                              // 预设写滑杆＝DOM写仅在输入事件（非动画帧）
      S.mu.slope = sl; S.mu.flat = fl; MU_SEGS[0].mu = sl; MU_SEGS[1].mu = fl;
      muDirty = true; RS.muSlope = sl; RS.muFlat = fl;
      var a = document.getElementById('rng-mu-slope'), b = document.getElementById('rng-mu-flat');
      if (a) a.value = String(sl); if (b) b.value = String(fl);
      var ra = document.getElementById('ro-mu-slope'), rb = document.getElementById('ro-mu-flat');
      if (ra) ra.textContent = sl.toFixed(2); if (rb) rb.textContent = fl.toFixed(2);
      if (!S.run) rebuildChart();
    }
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
    bindRange('rng-mu-bed', 'ro-mu-bed', function (v) { S.muBed = v; RS.muBed = v; }, function (v) { return v.toFixed(2); });
    bindRange('rng-h', 'ro-h', function (v) { S.hPx = v; RS.hPx = v; rebuildGeom(); }, function (v) { return v + 'px'; });
    bindRange('rng-j', 'ro-j', function (v) { S.jImp = v; }, function (v) { return v.toFixed(1) + ' N·s'; });
    on('sel-shape', 'change', function (e) { S.shape = e.target.value; RS.shape = S.shape; rebuildGeom(); if (!S.run) rebuildChart(); dirty = true; });
    on('chk-net', 'change', function (e) { S.netForce = e.target.checked; dirty = true; });
    on('chk-num', 'change', function (e) { S.values = e.target.checked; dirty = true; });
    on('chk-probe', 'change', function (e) { S.speedo = e.target.checked; dirty = true; });
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (e) { document.addEventListener(e, function () { setTimeout(resize, 60); }); });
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
  resetRun(true);
  syncWnRo();
  onBtn('btn-narr', true);
  requestAnimationFrame(tick);

  /* ===== 调试/探针钩子（?debug=1 或 ?probe=1） ===== */
  if (/[?&](debug|probe)=1/.test((typeof location !== 'undefined' && location.search) || '')) {
    window.__exp = {
      S: S, RS: RS, L: L,
      get W() { return W; }, get H() { return H; },
      geom: function () { return GEOM; }, split: function () { return S_SPLIT; }, world: world,
      start: startRun, reset: function () { resetRun(true); },
      setMu: function (sl, fl) { S.mu.slope = sl; S.mu.flat = fl; MU_SEGS[0].mu = sl; MU_SEGS[1].mu = fl; },
      setH: function (px, shape) { S.hPx = px; if (shape) S.shape = shape; rebuildGeom(); },
      setBed: function (mu) { S.muBed = mu; },
      setWeights: function (n) { S.wN = clamp(n, 0, W_MAX); S.weights = null; },
      setBrake: function (on, F) { S.brakeOn = !!on; if (F != null) S.brakeF = F; syncBrakeBtn(); },
      setJ: function (j) { S.jImp = j; },
      setPull: function (F) {                                    // 无头匀速拉：null=松钩；F=手跟随保持张力（每步重锚 hookX）
        if (F == null || F === false) { S.pull.active = false; S.pull.dragging = false; S.pull.F = 0; return; }
        S.pull.active = true; S.pull.dragging = true;
        S.pull.hookX = pullAnchorX() + PULL_REST + clamp(F, 0, 5) * PXM / K_PULL;
        updatePullF();
      },
      setLocked: function (on) { S.locked = !!on; },
      setUpright: function (on) { S.upright = !!on; },
      probeAdd: function (sp) { S.probes.push({ sp: sp, v: 0, hold: false, passed: false }); return S.probes.length - 1; },
      probeMove: function (i, sp) { if (S.probes[i]) S.probes[i].sp = sp; },
      probeRemove: function (i) { S.probes.splice(i, 1); },
      step: function (seconds) { simulate(seconds); syncOverlay(); syncMRR(); }   // 无头推进仿真（探针电池用）
    };
  }
})();
