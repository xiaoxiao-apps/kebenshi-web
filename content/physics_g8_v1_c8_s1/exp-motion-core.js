/* ============================================================
 * exp-motion-core.js — C8 场景1「运动与惯性实验室」核心（D1＋D2＋D6＋D7＋D8·2026-11-24）
 * 基线＝0b1049f。设计书 v7＋变更单轮4十项（15:42拍板）权威；样板间＝c7_s1 exp-road。
 * D8 轮4十项：①解说条/瞬态横幅全废（验收grep禁字零出现）——解说＝语音clip＋字幕浮标双承载：字幕浮标＝vB-core
 *   .gvb-caption 绿图标字幕行（B版标配形态·clip触发显示·pointer-events:none·避控制栏），与本文件零耦合、旧章同款保留；
 *   ②车改零唇平板（平板小卡车＝驾驶室+车轮+平板）：PROPS.cart_bed(bed:false)＝轮+底盘全幅平板（厚6sc·无侧板无唇·
 *   mounts.bed＝契约板面中心）＋页面clip只露cart_bed全绘的驾驶室区（库冻结零改·非私画）；砝码坐板面全见叠放露顶（遮挡复画已删）；
 *   总质量标签＝板侧页面文字（1+0.5n kg）；倒置＝车顶触路（rimAbs＝车高单源CART_H_SC）；低缘/cutaway旧画法删净；
 *   ③脱离判据只用切向减速度 |a_t|>μ板·g（μ板默认0.5单源·>常规路面μ→正常摩擦永不甩出）——判据无法向项；
 *   折点（坡→水平）切向v连续、法向尖峰不入判据；抱死(滑动μ+0.35)/撞块仍甩出；水平摩擦渐停＝正确教学保留；
 *   ④重置/起点位姿按当前geom(H/shape)重算；坡高/坡形改动held车实时跟坡顶重摆（rebuildGeom单点snap·修悬浮）；
 *   ⑤挡块高≤车高×0.8（BLOCK_H_FRAC单源）·拖拽全屏自由不锁y·松手落路面带内(BLOCK_BAND)=吸附激活碰撞/落别处=惰性停置可再拖；
 *   碰撞响应顺序（先捕获v_pre→脱离抛物→车v=0）不变；碰撞只认激活挡块；
 *   ⑥按钮样式＝ui.css D8 append段（c7逐字提取 .sys/button基/secondary/toggle/toggle.on/zone/zgroup/zlabel/seg）·
 *   控制栏/系统簇逐字复用c7类名＋DOM结构·返回章卡＝顶栏.back链接（样式+位置照c7）·手绘按钮CSS=0；
 *   ⑦曲线面板右上/复选面板右中（layout单点写chk-panel top＝曲线底缘+8·reserved清单同步）；曲线标题只留「速度曲线」；
 *   ⑧重置＝仅车状态：车回起点＋砝码按当前枚数重坐板＋曲线清空；μ/坡高/坡形/探针实例/器材实例/复选/枚数设置全保留（旧全回默认重置已删）；
 *   ⑨初始砝码0枚·单枚500g·车自重1kg·总标签=1+0.5n kg·N/f/惯性读数随总质量联动（carMass单源）；
 *   ⑩clip措辞「板上/平板上」审计：guide-data全文受影响0条（mp3结算复核·暂用旧音频不报错）。
 * D7 轮3遗产保留：器材缩略源顶部横条三裸PROPS（上限6/2/1静默＋limitFull语音）／控制栏单行9控件fitZone联动减钮／
 *   系统簇顶右／右上四复选（D8换位后右中）／给推力N·s仅坡=0占坡高槽·坡≠0静持start自动轻推v0=0.3＋s1-tap／砝码bedDims单源缩放。
 * D6 遗产保留：撞块前飞（先捕获v_pre→脱离抛物线·底柱顶统一坐标语义）／探针自由拖（轨内吸附s读点·轨外整车·拖回dock删除）／
 *   测力计拖出近车自动钩线水平拖拉·|a|<阈0.5s判匀速／曲线车动即画与探针解耦／读数面板固定左上全中文／
 *   init/重置held坡顶待命点开始才释放／急停＝拖出挡块撞停（brakeStop脉冲＋hasBraked承载s1-c2/s1-end语音链）／z序天空<路面<器材<标签。
 * D2 遗产保留：脱离双分支（行程中只认「车减速且|a_t|>μ板·g」crashFly＋启动冲量detachStay留原地）／P8拉力逐帧stretch重算／
 *   P12车轮抱死（wheels:'lock'·μ+0.35）／resize三件套含orientationchange。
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
  var M_CART = 1.0;            // kg 小车自重（轮4#9）
  var M_WEIGHT = 0.5;          // kg/枚砝码（500g·weight_cyl·轮4#9）
  var W_MAX = 3;               // 砝码数上限（0-3步进）
  var MU_BED_DEF = 0.5;        // μ板＝砝码-平板摩擦系数内部常量（轮4#3：脱离判据只用切向减速度 |a_t|>μ板·g·>常规路面μ→正常摩擦永不甩出）
  var LOCK_MU_ADD = 0.35;      // 车轮抱死附加μ（滚动→滑动阻力骤增·P12·抱死减速可超μ板·仍甩出）
  var DETACH_FREEZE = 0.15;    // s 脱离帧保留原位再积分（手感：车走了码愣一下；撞块crash=0立即抛物·D6⑩）
  var J_DEF = 2;               // N·s 给推力（原同冲量·D7⑨：仅坡=0出现·坡≠0隐藏；对比序列锁同值）
  var TAP_V0 = 0.3;            // m/s 坡≠0静持时start自动轻推初速（D7⑨·clip s1-tap）
  var MU_FLAT_DEF = 0.35, MU_SLOPE_DEF = 0.10, H_DEF = 150, SHAPE_DEF = 'deg45', WN_DEF = 0;   // 滑杆默认＋初始砝码0枚（轮4#9）
  var CART_H_SC = 2 * 17 + 8 + 44 + 44 * 0.42;   // 车高sc单位单源（cart_bed契约：轮径34＋底8＋车身44＋驾驶室顶 rise 44×0.42≈104.5·轮4#2⑤倒置/挡块共用）
  var BLOCK_H_FRAC = 0.8;      // 挡块高上限＝车高×0.8（轮4#5单源）
  var BLOCK_BAND = 56;         // px 挡块松手激活判定路面带（带内吸附碰撞激活·带外惰性停置可再拖·轮4#5）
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
  var COL = { v: '#2563eb', fric: '#ea580c', grav: '#4b5563', norm: '#16a34a', net: '#7c3aed', pull: '#b45309' };

  /* ===== 画布脚手架 ===== */
  var cv = document.getElementById('scene');
  var ctx = cv.getContext('2d');
  var W = 960, H = 540, DPR = 1, dirty = true, lastNow = 0;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function sfx(name) { if (!S.muted && window['play' + name]) { try { window['play' + name](); } catch (e) {} } }

  /* ===== 状态 ===== */
  var S = {
    hPx: H_DEF, shape: SHAPE_DEF,             // 坡高px/坡形（默认直坡·常量单源）
    mu: { slope: MU_SLOPE_DEF, flat: MU_FLAT_DEF },   // 分段μ两组（坡段+水平段·连续可调·默认常量单源）
    muBed: MU_BED_DEF, wN: WN_DEF, wNReq: WN_DEF, jImp: J_DEF,  // μ板常量(轮4#3=0.5)/砝码数(当前在板)/请求数(重置重坐·轮4#8保留)/给推力
    car: { sp: CART_S0_SLOPE, v: 0, a: 0, spin: 0, moved: false },   // sp=弧长px v/a=m/s制
    held: true,                             // D6⑤：初始/重置后车held坡顶待命v=0积分器暂停；点开始才释放
    weights: null,                          // 脱离砝码堆 {x,y,vx,vy,freeze,landed,n}（y=底柱顶世界坐标·底= y+单柱高）
    pull: { active: false, dragging: false, hookX: 0, F: 0 },
    blocks: [],                             // 挡块实例（轮4#5）：激活{active:true,sp}=吸附路面带碰撞／惰性{active:false,x,y}=停置自由位可再拖；上限2·拖回dock删除
    meter: { on: false, x: 0, y: 0, hooked: false, dragging: false },   // 测力计实例（顶部器材条拖出·上限1·近车自动钩线）
    probes: [],                             // [{sp,v,hold,passed,free,fx,fy}] 多实例（free=轨外整车模式）
    slow: false, diagram: false, narr: true, muted: false,
    locked: false, upright: false,          // P12车轮抱死／D7⑦倒置（轮朝上·180°车顶触路·面积证伪物理不变）
    netForce: false, values: true,          // D7④：探针显隐复选已砍（实例常驻可拖）
    run: false, tRun: 0,
    uniformT: 0, uniform: false,
    axis: 't',                              // 曲线横轴 t/s
    ps: { mode: 'idle', idx: -1 },
    trans: { t: 0, dir: 'in', active: true, cb: null }   // 飞入飞出600ms锁输入
  };
  window.C8S1_MOTION = S;

  /* ===== MRR 电平/脉冲（core 每 tick 写·GuideEngine 只读） ===== */
  var RS = {
    v: 0, a: 0, spFrac: 0, muSlope: 0.1, muFlat: 0.35, muBed: MU_BED_DEF,
    hPx: H_DEF, shape: SHAPE_DEF, weights: WN_DEF,
    probeCount: 0, uniform: false, slow: false, diagram: false, narr: true,
    pull: false, pullF: 0, onFlat: false, running: false, stopped: false, idle: 0,
    /* 脉冲（1s自动归零）；brakeStop＝挡块急停触发（s1-c2语音链承载）；tap＝坡≠0静持轻推（D7⑨s1-tap）；limitFull＝器材满员（D7②语音一句） */
    start: false, pushDone: false, tap: false, limitFull: false, stopRough: false, stopSmooth: false, zeroUniform: false,
    detachStay: false, detach: false, crashFly: false, crash: false, brakeStop: false,
    probeHit: false, probeThird: false, uniformPull: false, weightPullUniform: false, muUniform: false,
    /* P11侧立开关／P12抱死（D2 已接电） */
    sideFlip: false, rollSwitch: false,
    locked: false, upright: false,
    /* 完成度电平（置true后整页生命周期保留·轮4#8重置=仅车状态不清完成度）；hasBraked＝挡块急停完成度（s1-end 链保通） */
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
    /* 轮4#4：held待命车按当前geom(H/shape)实时重摆坡顶/起点（坡高坡形改动跟坡顶·修悬浮）；行程中车保弧长比例 */
    S.car.sp = S.held ? (S.hPx > 0 ? CART_S0_SLOPE : CART_S0_FLAT) : frac * GEOM.length;
    /* 坡/水平分界弧长（|theta|>0.045=坡段·track_slope同判据）；H=0→S_SPLIT=0全平 */
    S_SPLIT = 0;
    for (var i = GEOM.pts.length - 1; i >= 0; i--) { if (Math.abs(GEOM.pts[i].theta) > SLOPE_TH) { S_SPLIT = GEOM.pts[i].s; break; } }
    MU_SEGS = [{ s0: 0, s1: S_SPLIT, mu: S.mu.slope }, { s0: S_SPLIT, s1: GEOM.length, mu: S.mu.flat }];
    for (var b = 0; b < S.blocks.length; b++) if (S.blocks[b].active) S.blocks[b].sp = clamp(S.blocks[b].sp, 60, GEOM.length - 20);   // 几何重建激活挡块位clamp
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
    /* D6②：读数面板固定左上天空 reserved rect（禁漂移·禁压路面） */
    L.readout = { x: 14, y: 12, w: 196, h: 104 };
    /* D7②：顶部横条器材dock（三裸缩略图横排·无框无标题无提示无计数）＝入reserved清单；窄屏缩格并右移避读数面板 */
    var dw = W < 640 ? 48 : (W < 900 ? 56 : 76), dh = W < 640 ? 44 : (W < 900 ? 46 : 54);
    var dbW = dw * 3 + 16;
    L.dockBar = { x: clamp(Math.round((W - dbW) / 2), Math.min(L.readout.x + L.readout.w + 8, Math.max(0, W - dbW - 8)), Math.max(0, W - dbW - 8)), y: 8, w: dbW, h: dh };
    L.dockCells = [];
    for (var i = 0; i < 3; i++) L.dockCells.push({ x: L.dockBar.x + i * (dw + 8), y: L.dockBar.y, w: dw, h: dh });
    var cw = clamp(Math.round(W * 0.24), 240, 360);
    var chH = Math.round(cw * 0.62) + 44;
    /* 轮4#7：曲线面板右上（顶右·避系统簇top8+高≈30→y=44；窄屏系统簇下移118→y=156）；复选面板右中＝曲线底缘+8（layout单点写·reserved清单同步） */
    L.chartOuter = { x: W - cw - 14, y: W < 640 ? 156 : 44, w: cw, h: chH };
    L.chart = { x: L.chartOuter.x + 10, y: L.chartOuter.y + 34, w: cw - 20, h: Math.round(cw * 0.62) };
    var chk = document.querySelector('.chk-panel');
    if (chk) chk.style.top = (L.chartOuter.y + L.chartOuter.h + 8) + 'px';   // DOM写仅在resize/layout（动画期间禁逐帧DOM写红线不破）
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

  /* ===== reserved zones 单源（轮4#7同步：曲线面板右上天空整块/读数左上天空/D7②顶部横条器材dock；
     解说条已废（轮4#1）→本清单为canvas天空占位唯一登记处·后续标签件入清单硬避） ===== */
  function reservedRects() { return [L.chartOuter, L.readout, L.dockBar]; }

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
    S.car.sp = S.hPx > 0 ? CART_S0_SLOPE : CART_S0_FLAT;         // 轮4#4：起点位姿按当前geom(H)重算
    S.car.v = 0; S.car.a = 0; S.car.moved = false;
    S.held = true;                                           // D6⑤：车held坡顶v=0积分器暂停，点开始才释放
    S.weights = null; S.wN = S.upright ? 0 : S.wNReq;          // 轮4#8：砝码按当前枚数设置重坐板（倒置态板上禁砝码恒0）
    S.run = false; S.tRun = 0;
    S.uniformT = 0; S.uniform = false;
    S.pull.active = false; S.pull.dragging = false; S.pull.F = 0;
    S.meter.hooked = false; S.meter.dragging = false;
    S.probes.forEach(function (p) { p.v = 0; p.hold = false; p.passed = false; });
    probeHits = 0; weightUniformFired = false; muUniformFired = false;
    clearPulses();
    for (var rk in RS) { if (rk.indexOf('has') !== 0) RS[rk] = false; }   // has*完成度电平重置保留（轮4#8）
    RS.diagram = S.diagram; RS.narr = S.narr; RS.slow = S.slow;
    RS.locked = S.locked; RS.upright = S.upright;
    RS.muSlope = S.mu.slope; RS.muFlat = S.mu.flat; RS.muBed = S.muBed;
    RS.hPx = S.hPx; RS.shape = S.shape; RS.weights = S.wN;
    RS.probeCount = S.probes.length;
    rebuildChart();                                          // 轮4#8：曲线清空
    if (window.ForceOverlay) ForceOverlay.clear();
    if (!keepGuide && window.GUIDE_RESET) window.GUIDE_RESET.all();
    dirty = true;
  }
  /* 轮4#8：重置＝仅车状态（btn-reset→resetRun(false)）——车回起点＋砝码按当前枚数重坐板＋曲线清空；
     μ/坡高/坡形/给推力/探针实例/器材实例/复选/枚数设置全保留（旧全回默认重置已删） */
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
      if (Math.abs(drive0) <= hold0) { S.car.v = TAP_V0; pulse('tap'); }
    } else {
      /* 分支2：坡=0＝给推力（冲量J·D7⑨滑杆仅坡=0出现）释放（对比序列锁同值） */
      S.car.sp = CART_S0_FLAT;
      S.car.v = S.jImp / carMass();
      /* 冲量瞬间 |Δv/Δt|≫μ板·g → 砝码留原地（P3：车弹走码愣一下·D6⑩保留不动） */
      detachStack('impulse', 0);
      pulse('pushDone');                                       // 推毕瞬间（s1-c1）
    }
    sfx('Click');
    dirty = true;
  }

  /* ===== 砝码脱离状态机 ===== */
  function detachStack(reason, wVx) {
    if (S.weights || S.wN === 0) return;
    var bed = S.bedMount;
    if (!bed) return;
    var n = S.wN;
    /* D6⑩：撞块crash＝freeze 0立即重力抛物线（vx=v_pre捕获值）；其余分支保留0.15s愣一下手感。
       y=底柱顶（drawDetached 底柱画在 w.y，底=w.y+单柱高）——D6 前飞真根因修复：生成与落地同一坐标语义
       （旧码以板面y配 stackH 顶面判据，生成即满足落地条件被当帧锁死 vx=0＝假前飞） */
    S.weights = { x: bed.x, y: bed.y - weightUnitH(), vx: wVx || 0, vy: 0, freeze: reason === 'crash' ? 0 : DETACH_FREEZE, landed: false, n: n };
    S.wN = 0;                                                  // 板上清空（脱离堆独立积分）
    RS.weights = 0; syncWnRo();
    RS.hasDetached = true;
    if (reason === 'crash') { pulse('crashFly'); pulse('detach'); }    // 急停前飞抛物（s1-b2）
    else if (Math.abs(wVx || 0) < 0.3) pulse('detachStay');            // 启动留原地（s1-b1）
    else pulse('detach');
  }
  /* 轮4#2砝码尺寸单源＝cart_bed板面契约尺寸（件顶：车身外廓0.54×150sc·边距7sc→板面可用宽67sc；车身高bedH=44sc）：
     直径≈板面可用宽/3、高≈44sc×0.55（weight_cyl显式w/h·标签字号随缩）；叠放/脱离/落地判定同源 */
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
    if (w.y >= gy) { w.y = gy; w.vy = 0; w.vx = 0; w.landed = true; }   // 落地静默（轮4#1瞬态提示已废）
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
    stepWeights(dt);                                           // D7⑦脱离堆世界竖直积分与车解耦（held待命也照常下落落地——翻车掉砝码即触发于未开始态）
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
      /* 砝码脱离（轮4#3·D2双分支保留）：行程中只认切向减速度 |a_t|>μ板·g（0.5·常规路面μ≤0.35永不甩出；抱死滑动μ0.7可甩出）
         →前飞抛物（crashFly·水平初速=脱离瞬时车速）。判据只含切向项：car.a 由沿轨切向力合成，无法向/向心项——
         折点（坡→水平）切向v连续、θ跳变只改后续切向力，法向尖峰不入判据（轮4#3）。
         启动加速脱离＝startRun 冲量分支留原地（P3·detachStay·D6⑩保留不动）——行程加速不脱 */
      if (!S.weights && S.wN > 0 && vOld * car.a < 0 && Math.abs(car.a) > S.muBed * G) detachStack('crash', vOld);
    }
    car.sp += car.v * PXM * dt;
    car.spin += car.v * PXM * dt / (17 * L.cartScale);         // 轮转速=v/r
    if (Math.abs(car.v) > 0.3) car.moved = true;
    /* 边界：左端clamp；挡块碰撞＝急停事件（D6④⑩：急停统一走拖出式挡块·轮4#5只认激活挡块） */
    if (car.sp < 8) { car.sp = 8; if (car.v < 0) car.v = 0; }
    var half = 75 * L.cartScale * 0.45;                        // 车头前伸（弧长px）
    var front = car.sp + half;
    var bd = blockDims();
    for (var bi = 0; bi < S.blocks.length; bi++) {
      if (!S.blocks[bi].active) continue;                      // 惰性停置挡块不碰撞（轮4#5）
      var face = S.blocks[bi].sp - bd.w * 0.05;                // stop_block 迎车斜面底端（契约 faceX=-w/2+w*0.45=-0.05w 单源）
      if (front >= face && car.v > 0) {
        /* D6⑩ 碰撞响应顺序：①先捕获车碰前速度v_pre→②砝码脱离vx=v_pre、vy=0→③重力抛物线渲染(stepWeights)→④车v=0 */
        var vPre = car.v;
        if (!S.weights && S.wN > 0) detachStack('crash', vPre);
        car.sp = face - half;
        car.v = 0; car.a = -(vPre / dt);
        pulse('crash'); RS.hasCrashed = true;
        pulse('brakeStop'); RS.hasBraked = true;               // 急停语音链（s1-c2/s1-end·刹车删除后由挡块急停承载）
        onRunStop(vPre, true);
        break;
      }
    }
    /* 右端边界（无挡块时）：到路面尽头停住（非碰撞事件） */
    var endS = GEOM.length - half - 6;
    if (car.sp > endS) {
      car.sp = endS;
      if (car.v > 0) { var vEnd = car.v; car.v = 0; car.a = 0; onRunStop(vEnd, true); }
    }
    /* 匀速判定（|a|<阈值持续0.5s·P8/理想光滑共用） */
    if (S.run && Math.abs(car.v) > 0.3 && Math.abs(car.a) < A_UNI) S.uniformT += dt; else S.uniformT = 0;
    var wasUni = S.uniform;
    S.uniform = S.uniformT >= T_UNI;
    if (S.uniform && !wasUni) {
      RS.hasStarted = true;
      if (muAt(car.sp) === 0) { pulse('zeroUniform'); RS.hasUniformZero = true; }
      if (S.pull.active) {
        pulse('uniformPull'); RS.hasUniformPull = true;
        if (S.wN > 0 && !weightUniformFired) { weightUniformFired = true; pulse('weightPullUniform'); }
        if (muDirty && !muUniformFired) { muUniformFired = true; pulse('muUniform'); }
      }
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
  function blockDims() {                                       // 轮4#5：挡块高＝车高×0.8单源（车高=CART_H_SC·sc随画布）·宽=高×4/3（stop_block比例）
    var h = Math.round(CART_H_SC * L.cartScale * BLOCK_H_FRAC);
    return { w: Math.round(h * 4 / 3), h: h };
  }
  function drawBlocks() {                                      // D6⑨挡块实例（上限2）·轮4#5：激活=吸附路面／惰性=停置自由位
    var bd = blockDims();
    for (var i = 0; i < S.blocks.length; i++) {
      var b = S.blocks[i];
      if (b.active) { var w = world(b.sp); PROPS.stop_block(ctx, w.x, w.y, { w: bd.w, h: bd.h }); }
      else PROPS.stop_block(ctx, b.x, b.y, { w: bd.w, h: bd.h });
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
  /* 轮4#2：平板小卡车＝驾驶室+车轮+平板（零唇）——冻结库零改合成：
     ①PROPS.cart_bed(bed:false)＝车轮(roll/lock两态)+底盘全幅平板（厚6sc·无侧板无唇·mounts.bed＝契约板面中心wp(0,floorTop)）；
     ②驾驶室＝cart_bed全绘经页面clip只露驾驶室区（局部x∈[7,80]sc·y∈[-106,-42]sc·货箱壁/尾门/轮拱裁净）——器材仍PROPS画非私画；
     ③低缘/cutaway旧画法删净（本轮起唯一画法＝本合成件） */
  function drawTruck(ax, ay, ang, wheelsOpt, spin) {
    var sc = L.cartScale;
    var c1 = PROPS.cart_bed(ctx, ax, ay, { bed: false, angle: ang, scale: sc, wheels: wheelsOpt, spin: spin });
    ctx.save();
    ctx.translate(ax, ay); ctx.rotate(ang);
    ctx.beginPath(); ctx.rect(7 * sc, -106 * sc, 73 * sc, 64 * sc); ctx.clip();
    PROPS.cart_bed(ctx, 0, 0, { angle: 0, scale: sc, wheels: wheelsOpt, spin: spin });
    ctx.restore();
    return c1;
  }
  function drawCarAndWeights() {
    var car = S.car, w = world(car.sp);
    var kg = Math.round((M_CART + S.wN * M_WEIGHT) * 10) / 10;   // 轮4#9：总质量标签=1+0.5n kg（N/f/惯性读数carMass同源联动）
    var sc = L.cartScale;
    if (S.upright) {
      /* D7⑦倒置＝180°轮朝上：页面变换rotate(θ+π)·车锚放局部(0,车高)→车顶触路滑（轮4#2 rimAbs＝CART_H_SC单源·库零改）；
         倒置态板上禁画砝码（无板锚·滑行动力学不变＝面积证伪） */
      var rimAbs = CART_H_SC * sc;
      ctx.save();
      ctx.translate(w.x, w.y); ctx.rotate(w.theta + Math.PI);
      drawTruck(0, rimAbs, 0, S.locked ? 'lock' : 'roll', 0);
      ctx.restore();
      S.bedMount = null;
      return;
    }
    var c1 = drawTruck(w.x, w.y, w.theta, S.locked ? 'lock' : 'roll', car.spin);
    S.bedMount = c1.mounts.bed;
    /* 轮4#2⑨：总质量标签贴板侧（平板后段·随车切角·页面文字层） */
    ctx.save();
    ctx.translate(w.x, w.y); ctx.rotate(w.theta);
    txt(kg + 'kg', -45 * sc, -37 * sc, Math.max(9, Math.round(11 * sc)), '#fff', 'center', '700');
    ctx.restore();
    /* 轮4#2：砝码叠坐板面全见·叠放露顶（严格按count画·count=0零绘制·旧遮挡复画已删）；尺寸＝bedDims单源显式w/h·克重印500g（轮4#9） */
    if (S.wN > 0) {
      var uw = weightUnitW(), uh = weightUnitH();
      ctx.save();
      ctx.translate(c1.mounts.bed.x, c1.mounts.bed.y); ctx.rotate(c1.mounts.bed.angle);
      for (var i = 1; i <= S.wN; i++) PROPS.weight_cyl(ctx, 0, -uh * i, { mass: 500, w: uw, h: uh });
      ctx.restore();
    }
  }
  function drawDetached() {
    var w = S.weights;
    if (!w || !(w.n > 0)) return;                              // D7⑦按count画·n=0禁占位（鬼影修）
    /* 脱离后回世界竖直（禁随板倾）·重力抛物线渲染 */
    var uw = weightUnitW(), uh = weightUnitH();
    for (var i = 1; i <= w.n; i++) PROPS.weight_cyl(ctx, w.x, w.y - uh * (w.n - i), { mass: 500, w: uw, h: uh });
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
    txt('速度曲线', o.x + 10, o.y + 16, 12, COL.pull, 'left', '700');   // 轮4#7：标题只留「速度曲线」（括号说明删）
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
  /* D6②：读数面板＝速度/加速度/摩擦力/支持力＋值单位；固定左上天空reserved rect（禁漂移·禁压路面·全中文禁字母主标签） */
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
    drawChart(); drawReadout();                                // 标签/面板（轮4#1：canvas解说条已废·解说＝语音clip＋字幕浮标）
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
    var bd = blockDims();
    for (var i = 0; i < S.blocks.length; i++) {
      var b = S.blocks[i], bx, by;
      if (b.active) { var w = world(b.sp); bx = w.x; by = w.y; }
      else { bx = b.x; by = b.y; }
      if (Math.abs(p.x - bx) < bd.w * 0.6 && p.y > by - bd.h - 12 && p.y < by + 12) return i;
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
      var bb = S.blocks[bi];
      if (bb.active) { var wb = world(bb.sp); bb.x = wb.x; bb.y = wb.y; }   // 激活→拖起先转自由坐标
      bb.active = false;                                                   // 轮4#5：拖起即离带（自由拖·松手重判激活/惰性）
      S.ps = { mode: 'block', idx: bi }; cv.setPointerCapture(ev.pointerId); ev.preventDefault();
      return;
    }
    if (meterHit(p)) {
      S.ps = { mode: 'meter', idx: -1 }; S.meter.dragging = true;
      if (S.meter.hooked) { S.pull.dragging = true; S.pull.active = true; S.pull.hookX = S.meter.x; }
      cv.setPointerCapture(ev.pointerId); ev.preventDefault();
      dirty = true; return;
    }
    /* D7②顶部横条缩略源：拖出新增实例；上限6/2/1静默执行＋满时limitFull语音一句（轮4#1：无横幅提示） */
    var di = dockCellAt(p);
    if (di === 0) {
      if (S.probes.length >= PROBE_MAX) { pulse('limitFull'); return; }
      S.probes.push({ sp: 0, v: 0, hold: false, passed: false, free: true, fx: p.x, fy: p.y });
      applyProbePos(S.probes[S.probes.length - 1], p);
      S.ps = { mode: 'probe', idx: S.probes.length - 1 };
      cv.setPointerCapture(ev.pointerId); ev.preventDefault();
      dirty = true; return;
    }
    if (di === 1) {
      if (S.blocks.length >= BLOCK_MAX) { pulse('limitFull'); return; }
      S.blocks.push({ active: false, x: p.x, y: p.y, sp: 0 });   // 轮4#5：拖出＝惰性随指针·松手落路面带内才激活
      S.ps = { mode: 'block', idx: S.blocks.length - 1 };
      cv.setPointerCapture(ev.pointerId); ev.preventDefault();
      dirty = true; return;
    }
    if (di === 2) {
      if (S.meter.on) { pulse('limitFull'); return; }
      S.meter.on = true; S.meter.x = p.x; S.meter.y = clamp(p.y - L.meterH / 2, 40, Math.max(41, TAN.y - L.meterH));
      S.meter.dragging = true;
      S.ps = { mode: 'meter', idx: -1 };
      cv.setPointerCapture(ev.pointerId); ev.preventDefault();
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
      var b = S.blocks[S.ps.idx];
      b.x = p.x; b.y = p.y;                                    // 轮4#5：全屏自由拖不锁y（松手才判路面带激活/惰性停置）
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
    var toDock = p && inRect(p, L.dockBar, 14);                // 拖回顶部横条＝删除该实例（静默·轮4#1横幅已废）
    if (S.ps.mode === 'probe' && S.ps.idx >= 0 && toDock) S.probes.splice(S.ps.idx, 1);
    if (S.ps.mode === 'block' && S.ps.idx >= 0) {
      var b = S.blocks[S.ps.idx];
      if (toDock) S.blocks.splice(S.ps.idx, 1);
      else {
        /* 轮4#5：松手落路面带内（最近轨道点距≤BLOCK_BAND）＝吸附激活碰撞；落别处＝惰性停置（原位·可再拖） */
        var n = nearestSpPx(b.x, b.y);
        if (n.d <= BLOCK_BAND) { b.active = true; b.sp = clamp(n.s, 60, GEOM.length - 20); }
        else b.active = false;
      }
    }
    if (S.ps.mode === 'meter') {
      if (toDock) { S.meter.on = false; S.meter.hooked = false; S.meter.dragging = false; S.pull.active = false; S.pull.dragging = false; S.pull.F = 0; }
      else { S.meter.dragging = false; if (S.pull.active) { S.pull.dragging = false; S.pull.active = false; S.pull.F = 0; } }
    }
    S.ps = { mode: 'idle', idx: -1 };
    dirty = true;
  }

  /* ===== 控件 wiring（DOM写仅在输入事件·动画期间禁逐帧DOM写） ===== */
  function syncWnRo() { var el = document.getElementById('ro-wn'); if (el) el.textContent = S.wN + '枚'; }
  function onBtn(id, on) { var b = document.getElementById(id); if (b) b.classList.toggle('on', !!on); }   // 轮4#6：按钮态类＝ui.css c7段 .toggle.on
  function syncFullBtn() {                                       // D6⑥：照c7——btn-full 文案 toggle＋.back 随 fullscreenElement 隐/现
    var fs = !!document.fullscreenElement;
    var b = document.getElementById('btn-full');
    if (b) b.textContent = fs ? '退出全屏' : '全屏';
    var back = document.querySelector('header .back');
    if (back) back.style.display = fs ? 'none' : '';
  }
  function syncMuteBtn() {                                       // 轮4#6：照c7 DOM——🔊/🔇 图标钮＋title声音＋.toggle.on 态
    var b = document.getElementById('btn-mute');
    if (b) { b.textContent = S.muted ? '🔇' : '🔊'; b.classList.toggle('on', !S.muted); }
  }
  function wire() {
    function on(id, ev, fn) { var el = document.getElementById(id); if (el) el.addEventListener(ev, fn); }
    ['pointerdown', 'keydown', 'wheel'].forEach(function (e) { window.addEventListener(e, markUser, true); });
    on('btn-start', 'click', function () { startRun(); });
    on('btn-reset', 'click', function () { resetRun(false); syncWnRo(); sfx('Click'); });   // 轮4#8：重置＝仅车状态（参数/器材/探针/复选全保留）
    on('btn-force', 'click', function () {
      S.diagram = !S.diagram; RS.diagram = S.diagram;
      if (S.diagram) RS.hasDiagramOn = true;
      if (window.ForceOverlay) ForceOverlay.setOn(S.diagram);
      onBtn('btn-force', S.diagram);
      sfx('Click'); dirty = true;
    });
    on('btn-slow', 'click', function () {
      S.slow = !S.slow; onBtn('btn-slow', S.slow);
      sfx('Click'); dirty = true;
    });
    /* 轮4#9：砝码步进——初始0枚·上限W_MAX·倒置态板上禁砝码（静默）；枚数设置wNReq重置保留（轮4#8） */
    on('btn-w-minus', 'click', function () { if (S.wN > 0) { S.wN--; S.wNReq = S.wN; RS.weights = S.wN; syncWnRo(); sfx('Click'); dirty = true; } });
    on('btn-w-plus', 'click', function () { if (S.wN < W_MAX && !S.weights && !S.upright) { S.wN++; S.wNReq = S.wN; RS.weights = S.wN; syncWnRo(); sfx('Click'); dirty = true; } });
    /* P12 车轮抱死开关（右上面板「车轮抱死」·滚动→滑动阻力骤增·s1-d4·抱死减速可超μ板→甩出保留） */
    on('chk-lock', 'change', function (e) {
      S.locked = e.target.checked; RS.locked = S.locked;
      pulse('rollSwitch');
      sfx('Click'); dirty = true;
    });
    /* D7⑦ 倒置（轮朝上）开关（右上面板·180°车顶触路滑·面积证伪物理不变·s1-d3）：翻车时板上砝码物理掉出落地 */
    on('chk-upright', 'change', function (e) {
      S.upright = e.target.checked; RS.upright = S.upright;
      pulse('sideFlip');
      if (S.upright && S.wN > 0 && !S.weights) {
        /* 砝码物理掉出：世界竖直独立积分落地（不触脱离语音链·非惯性事件） */
        var w0 = world(S.car.sp);
        S.weights = { x: w0.x + 0.9 * PXM, y: w0.y - weightUnitH() - 24 * L.cartScale, vx: 0, vy: 0, freeze: 0, landed: false, n: S.wN };   // +0.9m下坡偏置：翻车滑出滚一段落车旁可见（避开倒置车体遮挡）
        S.wN = 0; RS.weights = 0; syncWnRo();
      }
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
    /* D7③：μ板滑杆已砍（内部常量·轮4#3=0.5）；D7⑨坡高滑杆联动坡=0⇄给推力槽（held车随rebuildGeom实时重摆坡顶·轮4#4） */
    bindRange('rng-h', 'ro-h', function (v) { S.hPx = v; RS.hPx = v; rebuildGeom(); syncHSlot(); }, function (v) { return v + 'px'; });
    bindRange('rng-j', 'ro-j', function (v) { S.jImp = v; }, function (v) { return v.toFixed(1) + ' N·s'; });
    on('sel-shape', 'change', function (e) { S.shape = e.target.value; RS.shape = S.shape; rebuildGeom(); if (!S.run) rebuildChart(); dirty = true; });
    on('chk-net', 'change', function (e) { S.netForce = e.target.checked; dirty = true; });
    on('chk-num', 'change', function (e) { S.values = e.target.checked; dirty = true; });
    /* 轮4#6 系统簇顶右：全屏/退全屏·声音开关（c7类名/DOM逐字）；返回章卡＝顶栏.back链接直达（样式+位置照c7·无js） */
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
      /* μ板＝内部常量0.5（轮4#3·脱离判据 |a_t|>μ板·g） */
      setWeights: function (n) { S.wNReq = clamp(n, 0, W_MAX); S.wN = S.upright ? 0 : S.wNReq; S.weights = null; },   // 轮4#8：start内resetRun按wNReq重坐板→钩子必须同写枚数设置源
      setJ: function (j) { S.jImp = j; },
      blockAdd: function (sp) { S.blocks.push({ active: true, sp: clamp(sp, 60, GEOM.length - 20), x: 0, y: 0 }); return S.blocks.length - 1; },   // D6④⑨：挡块实例（探针电池＝直接激活吸附路面·轮4#5）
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
