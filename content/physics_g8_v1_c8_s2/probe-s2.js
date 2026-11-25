/* content/physics_g8_v1_c8_s2/probe-s2.js — C8-D3 探针电池骨架（?probe=1 自动跑；无头 __exp2.step 推进＋RS 边沿计数断言）
   任务书 D5：双视口＋长窗口（相持→滑移边沿/剪绳边沿/冻结边沿）；骨架随 D3 同步建，case 断言先跑通结构。
   核心不变量：轻绳张力 T 两端恒等（未剪断时由两队运动方程分别反解必相等）；手绳对齐（mounts.hands.y==ropeY）。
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

  /* ---------- case 5 手绳对齐断言（mounts.hands.y==ropeY·绳上人逐一核） ---------- */
  function caseHandAlign(x) {
    x.reset();
    x.addPerson('red', 'adult'); x.addPerson('red', 'child'); x.addPerson('red', 'child');
    x.addPerson('blue', 'adult'); x.addPerson('blue', 'child');
    x.drawOnce();                         // 刷新 ropeRet（grips 世界坐标）
    var rows = x.handAlign();
    var worst = 0;
    rows.forEach(function (q) {
      if (Math.abs(q.dy) < 1e-9) { var d = Math.abs(q.handY - q.ropeY); if (d > worst) worst = d; }
    });
    check('手绳对齐（手高==ropeY·' + rows.length + '人）', rows.length >= 5 && worst <= 0.6, 'worst|handY−ropeY|=' + worst.toFixed(3));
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

  function runAll() {
    var x = window.__exp2;
    if (!x) { console.warn('[probe-s2] window.__exp2 未就绪（core 未加载？）'); return; }
    console.log('=== probe-s2 开始（' + PULSE_KEYS.length + '脉冲键边沿采样·STEP=' + STEP + 's） ===');
    caseTInvariant(x);
    caseWinEdge(x);
    caseCutEdge(x);
    caseFreezeEdge(x);
    caseHandAlign(x);
    caseSwapEquiv(x);
    caseStartPill(x);
    var pass = results.filter(function (q) { return q.ok; }).length;
    console.log('=== probe-s2 结束：' + pass + '/' + results.length + ' PASS ===');
    window.PROBE_RESULTS = results;
    x.reset();
  }

  window.PROBE_S2_RUN = runAll;
  if (/[?&]probe=1/.test((typeof location !== 'undefined' && location.search) || '')) runAll();
})();
