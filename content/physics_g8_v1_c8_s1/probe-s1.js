/* content/physics_g8_v1_c8_s1/probe-s1.js — C8 探针电池（?probe=1 自动跑；无头 __exp.step 推进＋RS 边沿计数断言）
   D1 骨架四case＋D2 加密＋D6 首件轮2（2026-11-24·变更单十项）＋D7 轮3（十项）＋D8 轮4（2026-11-24·十项）＋D10 轮6（2026-11-25·十一项）＋D11 轮7（2026-11-25·八项）＋D13 轮8（2026-11-25·六项）＋D14 轮9（2026-11-25·五项）＋D15 轮10（2026-11-25·五项）＋D16 轮11（2026-11-25·单项）：
   D16 轮11：新增 case11 mouse-band-engage（轮11#1第三engage条件双断言：A鼠标贴车+表在绳位→engage=true且触发源='mouse'＝并集第三条件生效（钩点两旧条件该位形不触发）；
     B鼠标贴车+表300px外→engage=false＝守卫（表体中心距车bbox≤200px）拒横穿误触——__exp.engageTest＝页面meterEngageAt同谓词无头直断·0.15s吸附/0.2s出带滞回＝读代码核承载）；
   D15 轮10：case9 slot断言改D15布局——slot-shape-j整盒display:none＋wrap-jset/grp-mu visibility互换（左区slot-mu-j grid叠放槽）·
     新增推力填槽（|槽宽−簇宽|≤2px＝无白空洞）＋槽右缘贴坡高组左（间距∈(0,16]）断言；
     新增 case10 curve-continuity（轮10#5③：__exp.tracePoly('t')＝TraceChart decimation后渲染笔迹——col严格递增＝每像素列≤1点无竖直晕带＋相邻|Δv|≤A_MAX·Δt＋同t单v）；
     砝码接收区外扩40/绳0.5车长/拉力行/侧带60/dwell0.3/v坡道0.2＝读代码核承载（页面交互路径·板中点±2px/push-threshold/lock-eject断言照跑不受影响）。
   D14 轮9：case9 h-slider-anchor 槽断言改 display swap（轮9#3 grid叠放visibility预留已废——D15轮10#1左区grid叠放槽恢复·见上）；
     砝码枚数设置照旧走 __exp.setWeights API（轮9#1控制栏stepper已删·dock拖放为页面交互路径·push-threshold/plate-center 断言照跑·W_MAX 3→6 不影响 n=1..3 三枚数）；
   D13 轮8：case3/4b 挡块间隙断言改用渲染face——faceGap()＝frontX−(blockX+PROPS.stop_block.faceXAt(轮心高))（轮8#2斜face几何件层单源·独立于页面blockFaceX核算·差≤1px）；
     新增 case9 h-slider-anchor（轮8#1 DOM硬断言：rng-h getBoundingClientRect().x 在坡>0/坡=0两态差≤1px·__exp.setHUi滑杆同路切换）；
     edgeRunner 采样列追加 v0Run（轮8#6双模下拉v0模推毕脉冲·物理断言由读代码核承载）。
   D11 轮7：case3/4b 新增挡块停止间隙硬断言（轮7#3：停时前轮前缘与挡块面间隙∈±1px＝blockFaceX==轮心x+轮半径·__exp.frontX/blockFaceX 单源）；
     case7 新增 lock-eject 双分支（轮7#4：抱死瞬间 v≥1.0→撞块同款脱离砝码继承v前飞 Δx@0.3s>0.2m＋crashFly恰一次；v<1.0→不甩 wN保留＋减速限抓力内 maxA≤μ板·g+0.15＝lockSoft）；
     case8 新增 push-threshold 三枚数（轮7#5：J阈=μ板·g·0.3·m=1.47×(1+0.5n) 涌现禁硬编码表——μ路=0 时判据|a|>4.9恰以J阈为界；n=1/2/3 各 J阈±0.15 甩/不甩·
     n=1 甩J=2.355>2.2 不甩J=2.055<2.2 满足钦定边界±0.1）；case6 板中点±2px 照旧（cart_bed 冻结零diff）。
   D10 轮6：case5 改拉停意向状态机（setPull(truthy)＝拉意向pulling助匀速±V_PULL·表针μ_k·N；setPull(null)＝停意向coasting摩擦滑行停——
     弹簧张力hookX模型已废·__exp.vpull()单源断言）；case6 新增砝码锚硬断言（堆中心x∈cart_bed mounts.plateCenter板中点±2px·排除驾驶室）；
     case3/4b 碰撞参考点改前轮最前缘x（轮心+轮半径·轮6#1）边沿语义不变；case1 无尽头墙（轮6#4）不影响onFlat断言；
     坡=0 μ锁0.05（轮6#6）：case4a/5 setMu在setH(0)之后调用＝直接写S.mu/MU_SEGS（__exp.setMu不走滑杆disabled路径·语义照旧）。
   ①刹车删除（轮2#4）：case3 brake-edge → stopblock-edge（拖出式挡块撞停＝急停边沿·brakeStop/hasBraked 由挡块急停承载）；
   ②撞块前飞硬断言（轮2#10）：脱离后 0.3s 砝码水平位移 >0.2m（禁只断言脉冲标志——废标志位假绿）；碰撞响应顺序＝先捕获车v_pre→
     砝码vx=v_pre、vy=0、freeze=0→重力抛物线→车v=0；启动加速脱离留原地分支保留（4a）；
   ③case1/2/5 去 setBrake（刹车API已删）；case4b 挡块经 __exp.blockAdd 放置；
   ④D8 轮4：脱离判据＝切向减速度 |a_t|>μ板·g（μ板内部常量0.5·轮4#3）——撞块脱离分支不经阈值；
     D9 轮5#6：推力＝有限时长力（PUSH_T=0.3s内F=J/0.3·a=F/m−摩擦·|a|>μ板·g砝码才滑出留原地·小J砝码跟车）——
     case4a J=6（a=(20−0.39)/2=9.8>4.9 滑出·detachStay语义不变）；case5 J=2.4＋推毕0.35s后才挂钩（推后v≈J/m−μg·0.3≈1.52·防推力拉力叠加）；
     pushDone＝推毕0.3s时脉冲（原瞬时）；静持轻推改有限时长ramp至v0=0.3（tap语义不变）；
     砝码500g/枚·初始0枚（轮4#9）：case4a 质量 1+2×0.5=2.0kg、case4b 1.5kg（撞块脱离无条件·
     v_pre>0.3＋Δx硬断言仍成立）、case5 质量1.0kg不变；挡块拖拽改全屏自由+落点激活/惰性（轮4#5）——blockAdd＝直接激活吸附路面，电池不受影响；
     轮5#1碰撞参考点＝前轮接地点x（停时前轮切挡块面·撞前v继承照旧）——case3/4b 碰撞边沿语义不变；
     重置＝仅车状态（轮4#8）——电池 x.reset()＝resetRun(true)（从来只回车态·语义一致）；
     坡≠0静持start自动轻推v0≈0.3＋tap脉冲（s1-tap）：本电池case均为可自滑坡面不触轻推，断言零依赖；
     砝码尺寸＝板面单源（轮3#6·轮4#2措辞）只影响绘制尺寸，脱离/落地物理坐标语义（底柱顶=路面−单柱高）不变。
   约定：脉冲字段由 pulse() 置 1、1s 自动归零 → 无头以 0.05s 小步推进并逐步采样，计数上升沿（0→非0）。
   竞态防护：run() 先清 trans 锁（飞入 600ms 可能未走完→startRun 静默拒发）。 */
(function () {
  'use strict';

  var STEP = 0.05;                       // 采样步长（<脉冲1s窗，边沿不漏）

  /* D13轮8#2：挡块间隙＝前轮前缘x − 渲染face（PROPS.stop_block.faceXAt(轮心高)斜face几何件层单源·独立于页面blockFaceX核算） */
  function faceGap(x) {
    var b = x.S.blocks[0];
    if (!b) return 999;
    var face = x.world(b.sp).x + PROPS.stop_block.faceXAt(x.wheelRpx(), x.blockDims());
    return x.frontX() - face;
  }

  function edgeRunner(x) {
    /* 返回：step(sec) 小步推进＋采样 RS 脉冲边沿计数的运行器（D6：brakeEdge 已随刹车删除出列） */
    var counts = {}, last = {};
    function sample() {
      var RS = x.RS;
      ['start', 'pushDone', 'stopRough', 'stopSmooth', 'zeroUniform', 'detachStay', 'detach', 'crashFly',
        'crash', 'brakeStop', 'probeHit', 'probeThird', 'uniformPull', 'weightPullUniform', 'muUniform', 'inertiaHold', 'flipGrip', 'v0Run'].forEach(function (k) {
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

  /* ---------- case 1 越坡持触（slope-hold）：坡≠0 静止释放→持续加速越坡→入水平段边沿恰一次（D6⑤held：释放前积分器暂停） ---------- */
  function caseSlopeHold(x) {
    x.reset(); x.blockClear();
    x.setH(150, 'deg45'); x.setMu(0.10, 0.35); x.setWeights(0);
    /* D6⑤ 硬断言：held 待命——start 前推进 0.5s 车必须纹丝不动（v=0 且 sp 不变） */
    var sp0 = x.S.car.sp;
    x.step(0.5);
    var heldOk = x.S.car.v === 0 && x.S.car.sp === sp0;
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
      ok: heldOk && mono && x.RS.onFlat === true && (c.start || 0) === 1 && vSeq.length >= 3,
      detail: 'held待命=' + heldOk + ' vSeq=' + vSeq.map(function (v) { return v.toFixed(2); }).join('>') + ' onFlat=' + x.RS.onFlat + ' 单调=' + mono
    };
  }

  /* ---------- case 2 拖探针持触（probe-drag-hold·长窗口）：跑动中拖探针→hit 边沿＋过点后 hold 保留末次（D6⑦轨内吸附支） ---------- */
  function caseProbeDragHold(x) {
    x.reset(); x.blockClear();
    x.setH(150, 'deg45'); x.setMu(0.05, 0.02); x.setWeights(0);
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

  /* ---------- case 3 挡块急停边沿（stopblock-edge·D6④改自 brake-edge）：入水平段放挡块→撞停 brakeStop 恰一次＋v 不反推＋完成度 ---------- */
  function caseStopblockEdge(x) {
    x.reset(); x.blockClear();
    x.setH(150, 'deg45'); x.setMu(0.05, 0.00); x.setWeights(0);
    var r = edgeRunner(x);
    x.start();
    var placed = false, vNeg = false;
    for (var i = 0; i < 160; i++) {
      r.step(0.05);
      if (!placed && x.RS.onFlat) { placed = true; x.blockAdd(x.geom().length - 140); }   // 联动边沿：入水平段才放挡块
      if (x.RS.v < -0.001) vNeg = true;
      if (placed && x.RS.stopped) break;
    }
    var c = r.counts();
    var gap = placed ? faceGap(x) : 999;                           // D13轮8#2硬断言：停时前轮前缘与渲染斜面face(轮心高)间隙∈±1px（faceXAt件层单源）
    x.blockClear();
    return {
      ok: placed && (c.crash || 0) === 1 && (c.brakeStop || 0) === 1 && !vNeg && x.RS.stopped === true && x.RS.hasCrashed === true && x.RS.hasBraked === true && Math.abs(gap) <= 1,
      detail: 'crash=' + (c.crash || 0) + ' brakeStop=' + (c.brakeStop || 0) + ' stopped=' + x.RS.stopped + ' hasCrashed=' + x.RS.hasCrashed + ' hasBraked=' + x.RS.hasBraked + ' v反推=' + vNeg + ' 渲染face间隙=' + gap.toFixed(2) + 'px(须∈±1)'
    };
  }

  /* ---------- case 4 脱离边沿（detach-edge·D6 两支）：4a 大J推力滑出留原地（轮5#6阈值化）；4b 撞挡块前飞＋Δx>0.2m@0.3s 硬断言＋落地静止 ---------- */
  function caseDetachEdge(x) {
    /* 4a 推力留原地（轮5#6：|a|>μ板·g才滑出——J=6·m=2kg→a=(6/0.3−0.39)/2=9.8>4.9·留原地分支语义保留） */
    x.reset(); x.blockClear();
    x.setH(0); x.setMu(0.10, 0.02); x.setWeights(2); x.setJ(6);
    var r1 = edgeRunner(x);
    x.start();
    r1.step(0.4);                                                // 0.3s推窗＋余量：pushDone推毕脉冲在窗内
    var c1 = r1.counts();
    var stayOk = (c1.detachStay || 0) === 1 && (c1.pushDone || 0) === 1 && x.S.wN === 0 && x.RS.hasDetached === true;
    /* 脱离堆留原地：世界竖直独立积分，水平速度≈0 */
    var wStay = !!(x.S.weights && Math.abs(x.S.weights.vx) < 0.3);

    /* 4b 撞挡块前飞（D6⑩）：碰撞响应顺序＝先捕获v_pre→砝码vx=v_pre/vy=0/freeze=0→重力抛物线→车v=0；
       硬断言：脱离后 0.3s 砝码水平位移 >0.2m（真抛物·禁只断言 crashFly 脉冲标志） */
    x.reset(); x.blockClear();
    x.setH(220, 'deg45'); x.setMu(0.02, 0.00); x.setWeights(1);
    var r2 = edgeRunner(x);
    x.start();
    x.blockAdd(x.geom().length - 120);
    var flew = false, x0 = null, vPre = 0;
    for (var i = 0; i < 200; i++) {
      r2.step(0.05);
      if (r2.counts().crashFly) { flew = true; break; }
    }
    if (flew && x.S.weights) { x0 = x.S.weights.x; vPre = x.S.weights.vx; }
    /* 脱离后精确推进 0.3s：Δx（米）=（x−x0）/PXM 必须 >0.2m */
    var dxM = 0;
    if (x0 !== null) {
      r2.step(0.3);
      dxM = (x.S.weights.x - x0) / x.pxm();
    }
    var c2 = r2.counts();
    var crashOk = flew && (c2.crashFly || 0) === 1 && (c2.crash || 0) >= 1 && x.RS.hasCrashed === true &&
      vPre > 0.3 && dxM > 0.2;                                 // 水平初速=碰前车速（前飞非留原地）＋Δx硬断言
    /* 抛物积分落地静止 */
    for (var k = 0; k < 60 && x.S.weights && !x.S.weights.landed; k++) r2.step(0.05);
    var landedOk = !!(x.S.weights && x.S.weights.landed && x.S.weights.vx === 0);
    var gapB = faceGap(x);                                         // D13轮8#2硬断言：撞停时前轮前缘与渲染斜面face(轮心高)间隙∈±1px
    x.blockClear();

    return {
      ok: stayOk && wStay && crashOk && landedOk && Math.abs(gapB) <= 1,
      detail: 'detachStay=' + (c1.detachStay || 0) + ' 留原地堆=' + wStay +
        ' 撞块crashFly=' + (c2.crashFly || 0) + '(hasCrashed=' + x.RS.hasCrashed + ')' +
        ' v_pre=' + vPre.toFixed(2) + 'm/s Δx@0.3s=' + dxM.toFixed(3) + 'm(须>0.2) 落地静止=' + landedOk + ' 渲染face间隙=' + gapB.toFixed(2) + 'px(须∈±1)'
    };
  }

  /* ---------- case 5 匀速判定边沿（uniform-pull-edge·P8/D6⑧·轮6#10改拉停意向状态机）：拉意向→助匀速+V_PULL→uniform建立恰一次＋表针=μ_k·N；松手停意向→即塌 ---------- */
  function caseUniformPullEdge(x) {
    x.reset(); x.blockClear();
    x.setH(0); x.setMu(0.10, 0.30); x.setWeights(0); x.setJ(2.4);
    var r = edgeRunner(x);
    x.start();                                                   // 轮5#6：有限时长推力0.3s（F=J/0.3=8N）→推毕 v ≈ J/m − μg·0.3 = 2.4−0.88 ≈ 1.52 m/s
    var f = 0.30 * 1.0 * 9.8;                                    // 轮6#10：拉意向表针＝μ_k·N = 2.94 N（弹簧张力模型已废）
    r.step(0.35);                                                // 等推窗结束才进拉意向（防推力与拉力叠加抬高匀速速度）
    x.setPull(1);                                                // 拉意向＝pulling：助匀速±V_PULL（鼠标快慢不决定速度）
    var uniRise = 0, uniFall = 0, lastU = false;
    /* 建立段：a=0（运动学给定匀速）→ |a|<A_UNI 持续 T_UNI=0.5s → uniform 建立恰一次 */
    for (var i = 0; i < 150; i++) {
      r.step(0.01);
      var u = !!x.RS.uniform;
      if (u && !lastU) uniRise++;
      if (!u && lastU) uniFall++;
      lastU = u;
    }
    var c = r.counts();
    var riseOk = uniRise === 1 && uniFall === 0 && (c.uniformPull || 0) === 1 && x.RS.hasUniformPull === true;
    var readOk = Math.abs(x.RS.pullF - f) < 0.2 && Math.abs(x.RS.v - x.vpull()) < 0.2;   // 表针稳=μ_k·N·速度=助匀速V_PULL单源
    /* 破坏段：松手＝停意向coasting → F=0摩擦滑行减速 → |a|≥阈 → uniform 塌落（判定边沿双向） */
    x.setPull(null);
    for (var j = 0; j < 50; j++) {
      r.step(0.01);
      var u2 = !!x.RS.uniform;
      if (!u2 && lastU) uniFall++;
      lastU = u2;
    }
    var fallOk = uniFall === 1 && x.RS.uniform === false;
    return {
      ok: riseOk && readOk && fallOk,
      detail: 'uniRise=' + uniRise + ' uniformPull=' + (c.uniformPull || 0) + ' hasUniformPull=' + x.RS.hasUniformPull +
        ' 表针=' + x.RS.pullF + 'N(μ_k·N=' + f.toFixed(2) + ') v=' + x.RS.v + '(V_PULL=' + x.vpull() + ') uniFall=' + uniFall
    };
  }

  /* ---------- case 6 砝码锚=后拖板跨度中点（轮6#11）：硬断言砝码堆中心x∈板中点±2px（cart_bed append-only mounts.plateCenter契约·排除驾驶室·≠全幅板中mounts.bed） ---------- */
  function casePlateCenter(x) {
    x.reset(); x.blockClear();
    x.setH(0); x.setMu(0.10, 0.30); x.setWeights(2);
    x.step(0.05);                                                // __exp.step末调drawCarAndWeights→S.bedMount=mounts.plateCenter刷新
    var st = x.S, w0 = x.world(st.car.sp);
    var oc = document.createElement('canvas').getContext('2d');
    var ret = PROPS.cart_bed(oc, w0.x, w0.y, { bed: false, angle: w0.theta, scale: x.L.cartScale });   // 契约单源：同位姿离屏重调取plateCenter
    var pc = ret.mounts.plateCenter;
    var dx = st.bedMount ? Math.abs(st.bedMount.x - pc.x) : 999;
    var dy = st.bedMount ? Math.abs(st.bedMount.y - pc.y) : 999;
    var offBed = Math.abs(pc.x - ret.mounts.bed.x);              // 板中点排除驾驶室：与全幅板中偏移≈33sc>0（若页面仍用bed此值不参与但dx断言必红）
    var ok = dx <= 2 && dy <= 2 && st.wN === 2 && offBed > 10;
    return { ok: ok, detail: '堆中心Δx=' + dx.toFixed(2) + 'px(须≤2) Δy=' + dy.toFixed(2) + 'px wN=' + st.wN + ' 板中点−全幅板中=' + offBed.toFixed(1) + 'px' };
  }

  /* ---------- case 7 抱死瞬间甩码（lock-eject·轮7#4双分支）：高速(v≥1.0)勾选瞬间→撞块同款脱离（继承v前飞Δx@0.3s>0.2m·crashFly恰一次）；低速(v<1.0)→不甩（wN保留）＋减速限抓力内（maxA≤μ板·g+0.15·lockSoft） ---------- */
  function caseLockEject(x) {
    /* 高速甩：坡滑至v≥1.2勾选抱死→砝码继承v前飞抛物 */
    x.reset(); x.blockClear(); x.setLocked(false);
    x.setH(150, 'deg45'); x.setMu(0.05, 0.05); x.setWeights(2);
    var r1 = edgeRunner(x);
    x.start();
    for (var i = 0; i < 100 && x.RS.v < 1.2; i++) r1.step(0.05);
    var vAt = x.S.car.v;
    x.setLocked(true);                                           // 勾选抱死瞬间（applyLock单入口·checkbox同路径）
    var eject = !!x.S.weights;
    var x0 = eject ? x.S.weights.x : null, vxW = eject ? x.S.weights.vx : 0;
    r1.step(0.3);
    var dxM = (x0 !== null && x.S.weights) ? (x.S.weights.x - x0) / x.pxm() : 0;
    var highOk = vAt >= 1.0 && eject && Math.abs(vxW - vAt) < 0.15 && dxM > 0.2 && (r1.counts().crashFly || 0) === 1 && x.S.wN === 0;
    /* 低速不甩：平面弱推v≈0.25<1.0勾选抱死→wN保留＋lockSoft减速限抓力内（路μ0.45+抱死0.35=0.8→限至μ板0.5·a≤4.9判据不触发） */
    x.reset(); x.blockClear(); x.setLocked(false);
    x.setH(0); x.setMu(0.02, 0.45); x.setWeights(2); x.setJ(3.24);
    var r2 = edgeRunner(x);
    x.start();
    r2.step(0.31);                                               // 推窗刚毕v≈0.30（a=(10.8−8.82)/2=0.99·0.3s）
    var vLow = x.S.car.v;
    x.setLocked(true);
    var maxA = 0;
    for (var j = 0; j < 60 && (x.S.car.v > 0 || j === 0); j++) { r2.step(0.01); maxA = Math.max(maxA, Math.abs(x.S.car.a)); }
    var lowOk = vLow > 0 && vLow < 1.0 && !x.S.weights && x.S.wN === 2 && maxA <= 0.5 * 9.8 + 0.15 && (r2.counts().crashFly || 0) === 0;
    return {
      ok: highOk && lowOk,
      detail: '高速甩=' + highOk + '(v=' + vAt.toFixed(2) + ' vx继承=' + vxW.toFixed(2) + ' Δx@0.3s=' + dxM.toFixed(3) + 'm须>0.2 crashFly=' + (r1.counts().crashFly || 0) + ')' +
        ' 低速不甩=' + lowOk + '(v=' + vLow.toFixed(2) + ' wN=' + x.S.wN + ' maxA=' + maxA.toFixed(2) + '须≤' + (0.5 * 9.8 + 0.15).toFixed(2) + ' crashFly=' + (r2.counts().crashFly || 0) + ')'
    };
  }

  /* ---------- case 8 推力甩出阈值物理递增（push-threshold·轮7#5）：J阈=μ板·g·0.3·m=1.47×(1+0.5n)涌现（禁硬编码阈值表）——μ路=0时判据|a|>μ板·g=4.9恰以J阈为界；三枚数各 J阈±0.15 甩/不甩（n=1甩2.355>2.2·不甩2.055<2.2·钦定边界±0.1满足） ---------- */
  function casePushThreshold(x) {
    var rows = [];
    [1, 2, 3].forEach(function (n) {
      var m = 1 + 0.5 * n, jTh = 1.47 * m;
      function trial(J) {
        x.reset(); x.blockClear(); x.setLocked(false);           // case7 留抱死态（reset 仅车态·勾选保留）——本case判据须 μ路=0 纯净
        x.setH(0); x.setMu(0, 0); x.setWeights(n); x.setJ(J);
        var r = edgeRunner(x);
        x.start(); r.step(0.4);                                  // 0.3s推窗＋余量（pushDone/inertiaHold窗内）
        return { det: !!x.S.weights && x.S.wN === 0, stay: (r.counts().detachStay || 0), inertia: (r.counts().inertiaHold || 0) };
      }
      var hi = trial(jTh + 0.15), lo = trial(jTh - 0.15);
      rows.push({ n: n, jTh: jTh, hiOk: hi.det && hi.stay === 1, loOk: !lo.det && lo.stay === 0 && (n < 2 || lo.inertia === 1) });
    });
    var ok = rows.every(function (t) { return t.hiOk && t.loOk; });
    return { ok: ok, detail: rows.map(function (t) { return 'n=' + t.n + ' J阈=' + t.jTh.toFixed(2) + '(甩=' + t.hiOk + ' 不甩=' + t.loOk + ')'; }).join(' ') + ' inertiaHold(n≥2弱推)=' + rows[rows.length - 1].loOk };
  }

  /* ---------- case 9 坡高滑杆x锚死（h-slider-anchor·D13轮8#1→D15轮10#1）：DOM硬断言 rng-h 的 getBoundingClientRect().x 在坡>0/坡=0两态差≤1px
     （左区slot-mu-j grid叠放槽visibility互换＝槽宽两态恒定·右区坡形select盒display互换零预留）；
     D15轮10#1加断言：坡=0推力簇填满槽（无白空洞·|槽宽−簇宽|≤2px）＋槽右缘贴坡高组左（间距∈(0,16]px＝zone gap） ---------- */
  function caseHSliderAnchor(x) {
    var el = document.getElementById('rng-h');
    if (!el) return { ok: false, detail: 'rng-h 缺失' };
    x.reset();
    x.setHUi(150);
    var x1 = el.getBoundingClientRect().left, w1 = el.getBoundingClientRect().width;
    x.setHUi(0);
    var x2 = el.getBoundingClientRect().left, w2 = el.getBoundingClientRect().width;
    /* D15轮10#1：坡=0态＝slot-shape-j整盒display:none＋wrap-jset visibility:visible＋grp-mu visibility:hidden */
    var slotSwap = (function () {
      var sl = document.getElementById('slot-shape-j'), js = document.getElementById('wrap-jset'), gm = document.getElementById('grp-mu');
      return !!(sl && js && gm && sl.style.display === 'none' && js.style.visibility === 'visible' && gm.style.visibility === 'hidden');
    })();
    /* D15轮10#1：无白空洞——推力簇填满grid槽（宽差≤2px）＋槽右缘贴坡高组左（间距∈(0,16]） */
    var fillOk = false, adjOk = false, gapAdj = -1, dFill = -1;
    (function () {
      var sm = document.getElementById('slot-mu-j'), js = document.getElementById('wrap-jset'), gh = document.getElementById('grp-h');
      if (!sm || !js || !gh) return;
      var sr = sm.getBoundingClientRect(), jr = js.getBoundingClientRect(), gr = gh.getBoundingClientRect();
      dFill = Math.abs(sr.width - jr.width); fillOk = dFill <= 2;
      gapAdj = gr.left - sr.right; adjOk = gapAdj > 0 && gapAdj <= 16;
    })();
    x.setHUi(150);                                                 // 还原坡>0（电池后续case自设H·此处保持页面默认态）
    var dx = Math.abs(x1 - x2), dw = Math.abs(w1 - w2);
    return {
      ok: dx <= 1 && dw <= 1 && slotSwap && fillOk && adjOk,
      detail: '坡高滑杆x: 坡>0=' + x1.toFixed(1) + ' 坡=0=' + x2.toFixed(1) + ' Δx=' + dx.toFixed(2) + 'px(须≤1) Δw=' + dw.toFixed(2) + 'px 槽互换=' + slotSwap +
        ' 推力填槽Δw=' + dFill.toFixed(2) + 'px(须≤2·无白空洞) 槽→坡高组间距=' + gapAdj.toFixed(1) + 'px(须∈(0,16]贴锚)'
    };
  }

  /* ---------- case 10 曲线连续性（curve-continuity·D15轮10#5③）：全程滑行（无撞块→|a|≤g·(1+μ)有界）跑至停稳，
     取 __exp.tracePoly('t')＝TraceChart decimation后实际渲染笔迹，硬断言：
     ①col严格递增＝每像素列≤1点（min/max取一）→无竖直晕带（同t多v叠笔不可能）；②相邻点|Δv|≤A_MAX·Δt＋eps（笔迹物理连续·无跳变糊带）；③同t桶单v ---------- */
  function caseCurveContinuity(x) {
    x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false);
    x.setH(150, 'deg45'); x.setMu(0.10, 0.30); x.setWeights(0); x.setJ(2);
    var r = edgeRunner(x);
    x.start();
    for (var i = 0; i < 240 && !x.RS.stopped; i++) r.step(0.05);   // 坡滑＋水平摩擦停（无挡块·a有界）
    var pl = x.tracePoly('t');
    if (!pl || pl.length < 3) return { ok: false, detail: '笔迹点数不足：' + (pl ? pl.length : 'null') };
    var A_MAX = 9.8 * 2.5 + 2;                                      // |a|上限：坡g·sinθ≤g＋摩擦μ_eff≤1.5g＋推力余量（无撞块场景）
    var colOk = true, dvOk = true, tOk = true, maxDv = 0, worst = '';
    var seen = {}; seen[Math.round(pl[0].t * 1e4)] = pl[0].v;
    for (var j = 1; j < pl.length; j++) {
      if (pl[j].col <= pl[j - 1].col) colOk = false;
      var dt = pl[j].t - pl[j - 1].t, dv = Math.abs(pl[j].v - pl[j - 1].v);
      if (dv > maxDv) maxDv = dv;
      if (!(dt > 0) || dv > A_MAX * dt + 0.05) { dvOk = false; if (!worst) worst = 't=' + pl[j].t.toFixed(3) + ' Δv=' + dv.toFixed(2) + ' Δt=' + dt.toFixed(4); }
      var k = Math.round(pl[j].t * 1e4);
      if (seen[k] != null && Math.abs(seen[k] - pl[j].v) > 1e-9) tOk = false;
      seen[k] = pl[j].v;
    }
    var ok = colOk && dvOk && tOk;
    return {
      ok: ok,
      detail: '点数=' + pl.length + ' 每像素列≤1点(col严格递增·无竖直晕带)=' + colOk +
        ' 相邻|Δv|≤A_MAX·Δt=' + dvOk + '(maxΔv=' + maxDv.toFixed(3) + (worst ? ' 首例' + worst : '') + ') 同t单v=' + tOk
    };
  }

  /* ---------- case 11 鼠标贴带engage（mouse-band-engage·D16轮11#1/#5）：第三engage条件双断言（__exp.engageTest＝页面meterEngageAt同谓词）——
     A 鼠标贴车（bbox中心∈侧带）＋表在绳位（稳态位·表体中心距车bbox≤200px守卫内）→engage 且触发源='mouse'（钩点两旧条件该位形不触发＝第三条件独立生效）；
     B 鼠标贴车＋表300px外（>守卫200px）→不engage（守卫拒横穿误触） ---------- */
  function caseMouseBandEngage(x) {
    x.reset(); x.blockClear();
    x.setH(0); x.setMu(0.10, 0.30); x.setWeights(0);
    var m = x.S.meter;
    var keep = { on: m.on, hooked: m.hooked, dragging: m.dragging, side: m.side, x: m.x, y: m.y };
    var bb = x.carBBox();
    var mx = (bb.x0 + bb.x1) / 2, my = (bb.y0 + bb.y1) / 2;          // 鼠标贴车＝bbox中心（必在侧带内：水平外扩60＋垂直车高带）
    m.on = true; m.hooked = false; m.dragging = true; m.side = 1;    // 竖放拖拽态·表在车左侧
    var a = x.meterAnchor();
    /* A：表在绳位（x＝钩点+绳长沿拉向稳态·表体中心取轮心高）→守卫内→鼠标条件成立 */
    m.x = x.meterRopeX(); m.y = a.y - x.L.meterH / 2;
    var rA = x.engageTest(mx, my);
    var dA = Math.abs(bb.x0 - m.x);                                  // 表距车bbox左缘（须>60＝钩点旧侧带条件确不触发·<200守卫内）
    /* B：表在bbox右缘外300px（>守卫200px）→鼠标虽贴车不engage */
    m.x = bb.x1 + 300; m.y = (bb.y0 + bb.y1) / 2;
    var rB = x.engageTest(mx, my);
    m.on = keep.on; m.hooked = keep.hooked; m.dragging = keep.dragging; m.side = keep.side; m.x = keep.x; m.y = keep.y;   // 还原现场
    var ok = rA === 'mouse' && dA > 60 && dA <= 200 && rB === '';
    return {
      ok: ok,
      detail: 'A表绳位+鼠标贴车=' + (rA || '不engage') + "(须'mouse') 表距车=" + dA.toFixed(1) + 'px(须>60旧带不触发·≤200守卫内) B表300px外=' + (rB || '不engage') + "(须空＝守卫拒)"
    };
  }

  /* ---------- 电池 ---------- */
  window.PROBE_S1 = {
    viewports: [
      { name: 'desktop', w: 1280, h: 720 },
      { name: 'mobile', w: 390, h: 844 }
    ],
    cases: [
      { id: 'slope-hold', name: '越坡持触＋held待命', fn: caseSlopeHold },
      { id: 'probe-drag-hold', name: '拖探针持触·长窗口', fn: caseProbeDragHold },
      { id: 'stopblock-edge', name: '挡块急停边沿（原brake-edge·D6④）', fn: caseStopblockEdge },
      { id: 'detach-edge', name: '脱离边沿（留原地＋撞块前飞Δx硬断言）', fn: caseDetachEdge },
      { id: 'uniform-pull-edge', name: '匀速判定边沿（轮6#10意向状态机建立＋破坏）', fn: caseUniformPullEdge },
      { id: 'plate-center', name: '砝码锚=后拖板跨度中点±2px（轮6#11）', fn: casePlateCenter },
      { id: 'lock-eject', name: '抱死瞬间甩码双分支（轮7#4：高速Δx>0.2m/低速不甩限抓力）', fn: caseLockEject },
      { id: 'push-threshold', name: '推力甩出阈值物理递增三枚数（轮7#5：J阈=1.47×(1+0.5n)涌现）', fn: casePushThreshold },
      { id: 'h-slider-anchor', name: '坡高滑杆x锚死两态≤1px（D15轮10#1：左区grid叠放槽＋推力填槽无洞贴锚）', fn: caseHSliderAnchor },
      { id: 'curve-continuity', name: '曲线连续性（D15轮10#5③：每像素列≤1点无竖直晕带＋相邻|Δv|≤a_max·Δt）', fn: caseCurveContinuity },
      { id: 'mouse-band-engage', name: '鼠标贴带engage双断言（D16轮11#1：表绳位=mouse触发·表300px外=守卫拒）', fn: caseMouseBandEngage }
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
      x.blockClear();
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
