/* content/physics_g8_v1_c8_s2/probe-s2.js — C8-D3 探针电池骨架（?probe=1 自动跑；无头 __exp2.step 推进＋RS 边沿计数断言）
   任务书 D5：双视口＋长窗口（相持→滑移边沿/剪绳边沿/冻结边沿）；骨架随 D3 同步建，case 断言先跑通结构。
   核心不变量：轻绳张力 T 两端恒等（未剪断时由两队运动方程分别反解必相等）；grip对齐（绳polyline穿过每人握点±2px·D23轮18渲染sprite）。
   D24 轮19：新增 case8 drag-drop-raf（合成PointerEvent序列拖池adult示例落红边绳＋rAF存活＝S.t两帧间递增·draw零异常——旧drawDrag对p:null抛TypeError杀rAF循环画布永冻）＋锚标接口断言（drawAnchors存在·anchorXs每边4）；runAll改async（等真rAF帧·800ms超时兜底判负不悬挂）。
   约定：脉冲字段由 pulse() 置 1、1s 自动归零 → 无头以 0.05s 小步推进并逐步采样，计数上升沿（0→非0）。
   结果 console＋window.PROBE_RESULTS。 */
(function () {
  'use strict';

  var STEP = 0.05;                       // 采样步长（<脉冲1s窗，边沿不漏）
  var PULSE_KEYS = ['started', 'dragged', 'win', 'cut', 'mergeDone', 'swapDone', 'realign', 'layer3', 'layer4', 'driveCard', 'over'];

  function edgeRunner(x) {
    var counts = {}, last = {};
    function sample() {
      var RS = x.RS;
      PULSE_KEYS.forEach(function (k) {
        var now = RS[k] ? 1 : 0;
        if (now && !last[k]) counts[k] = (counts[k] || 0) + 1;
        last[k] = now;
      });
      return counts;
    }
    return {
      step: function (sec) {
        var n = Math.max(1, Math.round(sec / STEP));
        for (var i = 0; i < n; i++) { x.step(sec / n); sample(); }
        return counts;
      },
      counts: function () { return counts; }
    };
  }

  var results = [];
  function check(name, ok, detail) {
    results.push({ name: name, ok: !!ok, detail: detail || '' });
    console.log((ok ? '[PASS] ' : '[FAIL] ') + name + (detail ? ' — ' + detail : ''));
  }

  /* ---------- case 1 T 恒等不变量（轻绳·多构型采样：未剪断时两端反解张力必相等） ---------- */
  function caseTInvariant(x) {
    var worst = 0, samples = 0;
    var cfgs = [
      { red: [['adult', 2], ['child', 2]], blue: [['child', 3]], muR: 0.9, muB: 0.4 },
      { red: [['child', 4]], blue: [['adult', 1], ['child', 1]], muR: 0.3, muB: 0.8 },
      { red: [['adult', 1]], blue: [['adult', 1]], muR: 0.6, muB: 0.6 },
      { red: [['child', 2], ['adult', 1]], blue: [['child', 4], ['adult', 2]], muR: 1.2, muB: 0.05 }
    ];
    cfgs.forEach(function (cfg, ci) {
      x.reset();
      x.setMu('red', cfg.muR); x.setMu('blue', cfg.muB);
      cfg.red.forEach(function (kn) { for (var i = 0; i < kn[1]; i++) x.addPerson('red', kn[0]); });
      cfg.blue.forEach(function (kn) { for (var i = 0; i < kn[1]; i++) x.addPerson('blue', kn[0]); });
      x.start();
      for (var s = 0; s < 30; s++) {
        x.step(STEP);
        if (x.S.race !== 'run' || x.S.cut.on || x.S.frozen) break;
        var te = x.tensionEnds();
        var d = Math.abs(te.l - te.r);
        if (d > worst) worst = d;
        samples++;
        if (Math.abs(te.T - te.l) > 1e-6) { check('T恒等 cfg' + ci + ' 单标量一致', false, 'T=' + te.T + ' TL=' + te.l); return; }
      }
    });
    check('T恒等不变量（两端反解相等·' + samples + '采样）', worst < 1e-6, 'worst|TL−TR|=' + worst.toExponential(2));
  }

  /* ---------- case 2 win 边沿（红强蓝弱→红胜：win 恰一次、dragged 边沿、方向向左） ---------- */
  function caseWinEdge(x) {
    x.reset();
    x.setMu('red', 1.0); x.setMu('blue', 1.0);
    x.addPerson('red', 'adult'); x.addPerson('red', 'adult');
    x.addPerson('red', 'child'); x.addPerson('red', 'child');
    x.addPerson('blue', 'child');
    var r = edgeRunner(x);
    x.start();
    for (var i = 0; i < 160 && !x.RS.win; i++) r.step(0.1);
    var c = r.counts();
    check('win边沿 恰一次', c.win === 1, 'win=' + (c.win || 0));
    check('win边沿 赢方=red（合力向左）', x.RS.winner === 'red' && x.S.s < 0, 'winner=' + x.RS.winner + ' s=' + x.S.s.toFixed(1));
    check('dragged边沿 被拖瞬间播发', (c.dragged || 0) >= 1, 'dragged=' + (c.dragged || 0));
    check('over边沿 流程结束播发', (c.over || 0) === 1 || x.RS.over === true || x.S.overT >= 0, 'over=' + (c.over || 0));
  }

  /* ---------- case 3 cut 边沿（相持中剪绳→两半各自积分独立） ---------- */
  function caseCutEdge(x) {
    x.reset();
    x.setMu('red', 0.8); x.setMu('blue', 0.8);
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    var r = edgeRunner(x);
    x.start();
    r.step(0.4);                          // 进入相持
    var stalemate = x.RS.stalemate || Math.abs(x.S.v) < 0.5;
    x.cutRope();
    r.step(1.2);
    var c = r.counts();
    check('cut边沿 恰一次', c.cut === 1, 'cut=' + (c.cut || 0));
    check('cut前相持', !!stalemate, 'v=' + x.S.v.toFixed(2));
    check('剪断后两半独立积分（各自被拉走）', x.S.cut.retL > 5 && x.S.cut.retR > 5, 'retL=' + x.S.cut.retL.toFixed(1) + ' retR=' + x.S.cut.retR.toFixed(1));
    check('剪断后系统不再平动', Math.abs(x.S.s) < 1e-6, 's=' + x.S.s);
  }

  /* ---------- case 4 freeze 边沿（合成冻结：物理定格＋合并动画完成脉冲） ---------- */
  function caseFreezeEdge(x) {
    x.reset();
    x.setMu('red', 1.0); x.setMu('blue', 0.3);
    x.addPerson('red', 'adult'); x.addPerson('red', 'child');
    x.addPerson('blue', 'child'); x.addPerson('blue', 'child');
    var r = edgeRunner(x);
    x.start();
    for (var i = 0; i < 40 && Math.abs(x.S.v) < 3; i++) r.step(0.1);   // 等到被拖行军中
    x.freeze();
    var s0 = x.S.s, v0 = x.S.v;
    r.step(0.6);
    var held = Math.abs(x.S.s - s0) < 1e-9;
    r.step(1.6);                          // 合并动画 1.8s 走完
    var c = r.counts();
    check('freeze边沿 物理定格（s 不动）', held, 'Δs=' + (x.S.s - s0));
    check('freeze边沿 mergeDone 恰一次', c.mergeDone === 1, 'mergeDone=' + (c.mergeDone || 0));
    check('freeze态电平', x.S.frozen === true && x.RS.frozen === true, 'v0=' + v0.toFixed(1));
    x.freeze();                           // 解冻→物理续跑
    r.step(0.4);
    check('解冻后续跑', x.S.frozen === false && Math.abs(x.S.s - s0) > 1e-6, 's=' + x.S.s.toFixed(1));
  }

  /* ---------- case 5 grip对齐断言（D23轮18：绳polyline穿过每人握点世界位±2px·绳上人逐一核） ---------- */
  function caseGripAlign(x) {
    x.reset();
    x.addPerson('red', 'adult'); x.addPerson('red', 'child'); x.addPerson('red', 'child');
    x.addPerson('blue', 'adult'); x.addPerson('blue', 'child');
    x.drawOnce();                         // 刷新 ropeRet（pts polyline＋grips 世界坐标）
    var rows = x.gripAlign();
    var worst = 0;
    rows.forEach(function (q) { if (q.dist > worst) worst = q.dist; });
    check('grip对齐（绳polyline穿过握点·' + rows.length + '人）', rows.length >= 5 && worst <= 2, 'worst dist=' + worst.toFixed(3) + 'px');
  }

  /* ---------- case 6 等效换人（3孩↔1成人：同μ同总重→赛果不变） ---------- */
  function caseSwapEquiv(x) {
    function runOnce(preSwap) {
      x.reset();
      x.setMu('red', 0.25); x.setMu('blue', 0.05);   // μ不对等→有胜负可验「赛果不变」
      if (preSwap) { x.addPerson('red', 'child'); x.addPerson('red', 'child'); x.addPerson('red', 'child'); x.addPerson('blue', 'adult'); x.swap(); }
      else { x.addPerson('red', 'adult'); x.addPerson('blue', 'child'); x.addPerson('blue', 'child'); x.addPerson('blue', 'child'); }
      x.start();
      for (var i = 0; i < 200 && !x.RS.win; i++) x.step(0.05);
      return { winner: x.RS.winner, s: x.S.s };
    }
    var a = runOnce(true), b = runOnce(false);
    check('等效换人 赛果不变', a.winner === b.winner && a.winner !== '', 'swap后=' + a.winner + ' 直接组=' + b.winner);
  }

  /* ---------- case 7 D19轮14#3：开始药丸＝绳结正上方（idle显·run隐·重置复现） ---------- */
  function caseStartPill(x) {
    x.reset(); x.drawOnce();
    var r = x.S._startPill;
    var mk = x.ropeGeom() && x.ropeGeom().marker;
    var okShow = !!r && !!mk && Math.abs((r.x + r.w / 2) - mk.x) <= 2 && (r.y + r.h) <= mk.y - 6;
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.start(); x.drawOnce();
    var okHide = !x.S._startPill;
    x.reset(); x.drawOnce();
    check('开始药丸绳结正上方（idle显·run隐·重置复现）', okShow && okHide && !!x.S._startPill,
      'pill=' + (r ? (r.x | 0) + ',' + (r.y | 0) : 'null') + ' marker=' + (mk ? (mk.x | 0) + ',' + (mk.y | 0) : 'null'));
  }

  /* ---------- case 8 D24轮19：合成PointerEvent拖池示例落子＋rAF存活（旧drawDrag对p:null抛TypeError→rAF循环被杀→画布永冻"只有声音人物不上台"）＋锚标接口 ---------- */
  function nextFrames(n) {
    /* 等n个真rAF帧；800ms超时兜底返'timeout'（rAF已死时case可判负不悬挂） */
    return new Promise(function (res) {
      var i = 0, done = false;
      function fin(v) { if (!done) { done = true; res(v); } }
      function f() { if (++i >= n) fin('frames'); else requestAnimationFrame(f); }
      requestAnimationFrame(f);
      setTimeout(function () { fin('timeout'); }, 800);
    });
  }
  async function caseDragDropRaf(x) {
    x.reset(); x.drawOnce();
    /* 锚标断言：idle态绘制函数存在＋anchorXs每边4（x单源禁另算） */
    var axR = x.anchorXs('red'), axB = x.anchorXs('blue');
    check('锚标接口（drawAnchors存在·anchorXs每边4）',
      typeof x.drawAnchors === 'function' && axR.length === 4 && axB.length === 4,
      'red=' + axR.length + ' blue=' + axB.length);
    /* 合成PointerEvent序列：pointerdown(池adult示例中心)→真rAF两帧(tick→draw→drawDrag p=null旧崩溃路径)→pointermove(红边绳区锚0)→pointerup */
    var cv = document.getElementById('scene');
    var rect = cv.getBoundingClientRect();
    var sr = x.poolSampleRects('red').adult;
    var p0 = { x: sr.x, y: sr.y - sr.h * 0.5 };               // 示例命中区内（|Δx|<0.34h·y∈(s.y−1.1h, s.y+8)）
    var tgt = { x: axR[0], y: x.L.ropeY };                    // 红边绳区＝最内锚·nearRope/ownSide双满足
    function pev(type, p) {
      return new PointerEvent(type, { clientX: rect.left + p.x, clientY: rect.top + p.y, pointerId: 7, bubbles: true, cancelable: true });
    }
    var drawErrs = [];
    var origErr = console.error;
    console.error = function () { drawErrs.push(Array.prototype.join.call(arguments, ' ')); origErr.apply(console, arguments); };
    var f1, f2, dragStateOk, tAlive = false, dt = 0;
    try {
      cv.dispatchEvent(pev('pointerdown', p0));
      dragStateOk = !!x.S.drag && x.S.drag.p === null && x.S.drag.kind === 'adult' && x.S.drag.from === 'poolSample';
      f1 = await nextFrames(2);
      cv.dispatchEvent(pev('pointermove', tgt));
      await nextFrames(1);
      cv.dispatchEvent(pev('pointerup', tgt));
      /* rAF存活：S.t两帧间递增（循环被异常杀则S.t冻结·step内S.t+=dt单源） */
      var t0 = x.S.t;
      f2 = await nextFrames(2);
      dt = x.S.t - t0;
      tAlive = dt > 0;
    } finally { console.error = origErr; }
    var adults = x.S.teams.red.people.filter(function (p) { return p.place === 'rope' && p.kind === 'adult'; });
    check('拖池示例落子（pointerup后红边绳上含该adult）',
      adults.length === 1 && adults[0].slot >= 0 && !x.S.drag && dragStateOk,
      'ropeAdults=' + adults.length + ' dragState=' + dragStateOk);
    check('rAF存活（S.t两帧间递增·draw零异常）',
      tAlive && f1 === 'frames' && f2 === 'frames' && drawErrs.length === 0,
      'ΔS.t=' + dt.toFixed(4) + ' f1=' + f1 + ' f2=' + f2 + ' drawErrs=' + drawErrs.length);
    x.reset();
  }

  async function runAll() {
    var x = window.__exp2;
    if (!x) { console.warn('[probe-s2] window.__exp2 未就绪（core 未加载？）'); return; }
    console.log('=== probe-s2 开始（' + PULSE_KEYS.length + '脉冲键边沿采样·STEP=' + STEP + 's） ===');
    caseTInvariant(x);
    caseWinEdge(x);
    caseCutEdge(x);
    caseFreezeEdge(x);
    caseGripAlign(x);
    caseSwapEquiv(x);
    caseStartPill(x);
    await caseDragDropRaf(x);
    var pass = results.filter(function (q) { return q.ok; }).length;
    console.log('=== probe-s2 结束：' + pass + '/' + results.length + ' PASS ===');
    window.PROBE_RESULTS = results;
    x.reset();
  }

  window.PROBE_S2_RUN = runAll;
  if (/[?&]probe=1/.test((typeof location !== 'undefined' && location.search) || '')) runAll();
})();
