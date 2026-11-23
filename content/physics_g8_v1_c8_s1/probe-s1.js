/* content/physics_g8_v1_c8_s1/probe-s1.js — C8 探针电池（?probe=1 自动跑；无头 __exp.step 推进＋RS 边沿计数断言）
   D1 骨架四 case＋D2 加密（2026-11-23）：脱离双分支拆三支（4a 冲量留原地／4b 撞挡块前飞／4c 刹车急停前飞=必修缺陷回归位）；
   新增 case5 匀速判定边沿（P8 匀速拉：建立恰一次＋读数=摩擦±0.2N＋破坏即塌·手跟随小步重锚防弹簧锯齿）。
   约定：脉冲字段由 pulse() 置 1、1s 自动归零 → 无头以 0.05s 小步推进并逐步采样，计数上升沿（0→非0）。
   竞态防护：run() 先清 trans 锁（飞入 600ms 可能未走完→startRun 静默拒发）。 */
(function () {
  'use strict';

  var STEP = 0.05;                       // 采样步长（<脉冲1s窗，边沿不漏）

  function edgeRunner(x) {
    /* 返回：step(sec) 小步推进＋采样 RS 脉冲边沿计数的运行器 */
    var counts = {}, last = {};
    function sample() {
      var RS = x.RS;
      ['start', 'pushDone', 'stopRough', 'stopSmooth', 'zeroUniform', 'detachStay', 'detach', 'crashFly',
        'crash', 'brakeStop', 'probeHit', 'probeThird', 'uniformPull', 'weightPullUniform', 'muUniform', 'brakeEdge'].forEach(function (k) {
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

  /* ---------- case 1 越坡持触（slope-hold）：坡≠0 静止释放→持续加速越坡→入水平段边沿恰一次 ---------- */
  function caseSlopeHold(x) {
    x.reset();
    x.setH(150, 'deg45'); x.setMu(0.10, 0.35); x.setBed(0.9); x.setWeights(0); x.setBrake(false);
    var r = edgeRunner(x);
    x.start();
    /* 持触采样：坡上每 0.25s 记一次 v，断言单调不降（越滑越快·持触非单点） */
    var vSeq = [], split = x.split();
    for (var i = 0; i < 40; i++) {
      r.step(0.25);
      if (x.S.car.sp < split) vSeq.push(x.RS.v);
      if (x.RS.onFlat && vSeq.length > 2) break;
    }
    var mono = vSeq.every(function (v, j) { return j === 0 || v >= vSeq[j - 1] - 0.001; });
    var c = r.counts();
    return {
      ok: mono && x.RS.onFlat === true && (c.start || 0) === 1 && vSeq.length >= 3,
      detail: 'vSeq=' + vSeq.map(function (v) { return v.toFixed(2); }).join('>') + ' onFlat=' + x.RS.onFlat + ' 单调=' + mono
    };
  }

  /* ---------- case 2 拖探针持触（probe-drag-hold·长窗口）：跑动中拖探针→hit 边沿＋过点后 hold 保留末次 ---------- */
  function caseProbeDragHold(x) {
    x.reset();
    x.setH(150, 'deg45'); x.setMu(0.05, 0.02); x.setBed(0.9); x.setWeights(0); x.setBrake(false);
    var r = edgeRunner(x);
    var split = x.split();
    var pi = x.probeAdd(split + (x.geom().length - split) * 0.5);   // 水平段中点吸附
    x.start();
    var holdV = null, hitSeen = false;
    for (var i = 0; i < 120 && !holdV; i++) {                       // 长窗口：最多 6s 仿真
      r.step(0.05);
      var pr = x.S.probes[pi];
      if (pr && pr.passed) { hitSeen = true; holdV = pr.v; }
      if (i === 30 && pr && !pr.passed) x.probeMove(pi, pr.sp - 60); // 跑动中拖前一点＝拖拽持触语义
    }
    var c = r.counts();
    var ok = hitSeen && (c.probeHit || 0) >= 1 && holdV > 0 && x.RS.hasProbed === true;
    x.probeRemove(pi);
    return { ok: ok, detail: 'probeHit=' + (c.probeHit || 0) + ' holdV=' + (holdV == null ? 'null' : holdV.toFixed(2)) + ' hasProbed=' + x.RS.hasProbed };
  }

  /* ---------- case 3 刹车边沿（brake-edge）：入水平段后锁 F 定值→brakeStop 恰一次＋v 不反推 ---------- */
  function caseBrakeEdge(x) {
    x.reset();
    x.setH(150, 'deg45'); x.setMu(0.05, 0.00); x.setBed(0.9); x.setWeights(0);
    var r = edgeRunner(x);
    x.start();
    var split = x.split(), braked = false, vNeg = false;
    for (var i = 0; i < 160; i++) {
      r.step(0.05);
      if (!braked && x.RS.onFlat) { braked = true; x.setBrake(true, 2); }   // 联动边沿：入水平段才上刹
      if (x.RS.v < -0.001) vNeg = true;
      if (braked && x.RS.stopped) break;
    }
    var c = r.counts();
    return {
      ok: (c.brakeStop || 0) === 1 && !vNeg && x.RS.stopped === true && x.RS.hasBraked === true,
      detail: 'brakeStop=' + (c.brakeStop || 0) + ' stopped=' + x.RS.stopped + ' v反推=' + vNeg
    };
  }

  /* ---------- case 4 脱离边沿（detach-edge·D2 三支）：4a 冲量留原地；4b 撞挡块前飞；4c 刹车急停前飞（必修缺陷回归位） ---------- */
  function caseDetachEdge(x) {
    /* 4a 冲量留原地 */
    x.reset();
    x.setH(0); x.setMu(0.10, 0.02); x.setBed(0.05); x.setWeights(2); x.setJ(2); x.setBrake(false);
    var r1 = edgeRunner(x);
    x.start();
    r1.step(0.4);
    var c1 = r1.counts();
    var stayOk = (c1.detachStay || 0) === 1 && (c1.pushDone || 0) === 1 && x.S.wN === 0 && x.RS.hasDetached === true;
    /* 脱离堆留原地：世界竖直独立积分，水平速度≈0 */
    var wStay = !!(x.S.weights && Math.abs(x.S.weights.vx) < 0.3);

    /* 4b 撞挡块前飞（D2 修复后：行程加速不脱→砝码随车越坡，撞块急停才脱） */
    x.reset();
    x.setH(220, 'deg45'); x.setMu(0.02, 0.00); x.setBed(0.05); x.setWeights(1); x.setBrake(false);
    var r2 = edgeRunner(x);
    x.start();
    var flew = false;
    for (var i = 0; i < 200; i++) {
      r2.step(0.05);
      if (r2.counts().crashFly) { flew = true; break; }
    }
    var c2 = r2.counts();
    var crashOk = flew && (c2.crashFly || 0) === 1 && (c2.crash || 0) >= 1 && x.RS.hasCrashed === true &&
      !!(x.S.weights && x.S.weights.vx > 0.3);                    // 水平初速=脱离瞬时车速（前飞非留原地）

    /* 4c 刹车急停前飞：|a|>μ斗·g 且车减速 → crashFly 置 1＋前飞＋落地静止 */
    x.reset();
    x.setH(150, 'deg45'); x.setMu(0.02, 0.02); x.setBed(0.25); x.setWeights(1); x.setBrake(false);
    var r3 = edgeRunner(x);
    x.start();
    var braked = false, brakeFlew = false;
    for (var j = 0; j < 200 && !brakeFlew; j++) {
      r3.step(0.05);
      if (!braked && x.RS.onFlat) { braked = true; x.setBrake(true, 3); }   // 入水平段才上刹（联动边沿）
      if (braked && r3.counts().crashFly) brakeFlew = true;
    }
    var c3 = r3.counts();
    var wFly = !!(x.S.weights && x.S.weights.vx > 0.3 && x.S.wN === 0);
    for (var k = 0; k < 40 && x.S.weights && !x.S.weights.landed; k++) r3.step(0.05);   // 抛物积分落地静止
    var landedOk = !!(x.S.weights && x.S.weights.landed && x.S.weights.vx === 0);
    var brakeFlyOk = brakeFlew && (c3.crashFly || 0) === 1 && wFly && landedOk;

    return {
      ok: stayOk && wStay && crashOk && brakeFlyOk,
      detail: 'detachStay=' + (c1.detachStay || 0) + ' 留原地堆=' + wStay +
        ' 撞块crashFly=' + (c2.crashFly || 0) + '(hasCrashed=' + x.RS.hasCrashed + ')' +
        ' 刹车crashFly=' + (c3.crashFly || 0) + ' 前飞=' + wFly + ' 落地静止=' + landedOk
    };
  }

  /* ---------- case 5 匀速判定边沿（uniform-pull-edge·P8）：手跟随匀速拉→uniform 建立恰一次＋读数=摩擦；破坏拉力→即塌 ---------- */
  function caseUniformPullEdge(x) {
    x.reset();
    x.setH(0); x.setMu(0.10, 0.30); x.setBed(0.9); x.setWeights(0); x.setJ(1.5); x.setBrake(false);
    var r = edgeRunner(x);
    x.start();                                                   // v0 = J/m = 1.5 m/s（m=1.0·砝码0）
    var f = 0.30 * 1.0 * 9.8;                                    // 滑动摩擦 = μmg = 2.94 N
    x.setPull(f);
    var uniRise = 0, uniFall = 0, lastU = false;
    /* 建立段：手跟随小步重锚（0.004s≈1子步·防弹簧锯齿 ΔF=K·v·dt 超 |a| 阈）跑 0.9s > T_UNI=0.5s */
    for (var i = 0; i < 225; i++) {
      r.step(0.004);
      x.setPull(f);                                              // 手跟随：保持张力=摩擦（模拟用户匀速拖钩）
      var u = !!x.RS.uniform;
      if (u && !lastU) uniRise++;
      if (!u && lastU) uniFall++;
      lastU = u;
    }
    var c = r.counts();
    var riseOk = uniRise === 1 && uniFall === 0 && (c.uniformPull || 0) === 1 && x.RS.hasUniformPull === true;
    var readOk = Math.abs(x.RS.pullF - f) < 0.2 && Math.abs(x.RS.v - 1.5) < 0.2;   // 读数稳=摩擦·速度近似恒定
    /* 破坏段：拉力骤减 → |a|≥阈 → uniform 塌落（判定边沿双向） */
    x.setPull(0.5);
    for (var j = 0; j < 50; j++) {
      r.step(0.004);
      var u2 = !!x.RS.uniform;
      if (!u2 && lastU) uniFall++;
      lastU = u2;
    }
    var fallOk = uniFall === 1 && x.RS.uniform === false;
    x.setPull(null);                                             // 松钩归零
    return {
      ok: riseOk && readOk && fallOk,
      detail: 'uniRise=' + uniRise + ' uniformPull=' + (c.uniformPull || 0) + ' hasUniformPull=' + x.RS.hasUniformPull +
        ' 读数=' + x.RS.pullF + 'N(摩擦' + f.toFixed(2) + ') v=' + x.RS.v + ' uniFall=' + uniFall
    };
  }

  /* ---------- 电池 ---------- */
  window.PROBE_S1 = {
    viewports: [
      { name: 'desktop', w: 1280, h: 720 },
      { name: 'mobile', w: 390, h: 844 }
    ],
    cases: [
      { id: 'slope-hold', name: '越坡持触', fn: caseSlopeHold },
      { id: 'probe-drag-hold', name: '拖探针持触·长窗口', fn: caseProbeDragHold },
      { id: 'brake-edge', name: '刹车边沿', fn: caseBrakeEdge },
      { id: 'detach-edge', name: '脱离边沿（留原地＋撞块前飞＋刹车前飞）', fn: caseDetachEdge },
      { id: 'uniform-pull-edge', name: '匀速判定边沿（P8建立＋破坏）', fn: caseUniformPullEdge }
    ],
    run: function () {
      var x = window.__exp;
      var results = { at: new Date().toISOString(), viewport: { w: window.innerWidth, h: window.innerHeight }, cases: [] };
      if (!x) { console.error('[PROBE_S1] __exp 缺失：请以 ?probe=1 打开 exp-motion.html'); window.PROBE_RESULTS = results; return results; }
      if (x.S && x.S.trans) { x.S.trans.active = false; x.S.trans.cb = null; }   // 竞态防护：清飞入锁防 startRun 静默拒发
      this.cases.forEach(function (c) {
        var t0 = (typeof performance !== 'undefined' ? performance.now() : Date.now());
        var out;
        try { out = c.fn(x); } catch (e) { out = { ok: false, detail: '异常: ' + (e && e.message) }; }
        var ms = Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0);
        results.cases.push({ id: c.id, name: c.name, ok: !!out.ok, detail: out.detail, ms: ms });
        console.log('[PROBE_S1] ' + (out.ok ? 'PASS' : 'FAIL') + ' ' + c.id + '（' + c.name + '）' + ms + 'ms — ' + out.detail);
      });
      x.reset();
      results.allOk = results.cases.every(function (r) { return r.ok; });
      console.log('[PROBE_S1] 总计 ' + (results.allOk ? '全绿' : '有红') + '：' + results.cases.filter(function (r) { return r.ok; }).length + '/' + results.cases.length);
      window.PROBE_RESULTS = results;
      return results;
    }
  };

  if (/[?&]probe=1/.test(location.search)) {
    /* 等 core init＋sprite 帧稳定后自动跑（900ms>飞入600ms＋余量；run() 内另有 trans 强制清锁双保险） */
    setTimeout(function () { window.PROBE_S1.run(); }, 900);
  }
})();
