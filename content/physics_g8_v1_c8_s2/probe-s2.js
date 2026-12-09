/* content/physics_g8_v1_c8_s2/probe-s2.js — C8-D3 探针电池骨架（?probe=1 自动跑；无头 __exp2.step 推进＋RS 边沿计数断言）
   任务书 D5：双视口＋长窗口（相持→滑移边沿/剪绳边沿/冻结边沿）；骨架随 D3 同步建，case 断言先跑通结构。
   核心不变量：轻绳张力 T 两端恒等（未剪断时由两队运动方程分别反解必相等）；grip对齐（绳polyline穿过每人握点±2px·D23轮18渲染sprite）。
   D24 轮19：新增 case8 drag-drop-raf（合成PointerEvent序列拖池adult示例落红边绳＋rAF存活＝S.t两帧间递增·draw零异常——旧drawDrag对p:null抛TypeError杀rAF循环画布永冻）。
   D25 轮20：case8 锚标断言改「绳锚同语言」（D24锚标函数废→rope_marker mounts.grips＝anchors 两队8锚·y=ropeY）＋落子改拳心磁吸逆解 ghostFootForFist；
   新增 case9 僵持8秒平局（over/draw/RS同步）、case10 再赛＝软重置（人员/μ/复选保留→idle→再开）、case11 力层解耦（FO_IDS 在册清单：力图示只mg/N·l1..l4各画自己·取消只撤自己）。
   D26 轮21：case11 删 l4 层断言改「无 l4*＋chk-num/chk-l4 元素不存在」（项⑦删数值框/人拉绳层）；新增 case12 等效互换单边真替换（项⑩：T1 红3孩→1成人·T/net守恒·两边同满足只红变·不满足横幅提示无变化）。
   D27 轮22：case12 扩展 T1 泛化——红4孩+蓝1成人→swap→红=1成人+1小孩（保留槽号最小者·拉力160/质量120守恒·T/net不变·蓝零动）；「两边同满足」子case改红4孩+蓝3孩→只红变。
   D28 轮23：case12 扩展 T1 去成人限制——红3孩+1成人（slot0..3）+蓝2成人（对称相持240/240）→swap→红=2成人（原成人slot3零动＋新成人takeSlot最近空锚slot0）·拉力240/质量180守恒·T/net不变·蓝零动。
   D29 轮24：case12 扩展 T2 泛化——(a)红2成人+蓝2成人（240/240相持）→start→swap→红=1成人+3小孩（原成人slot0零动·最外1成人回池·240/180守恒·T/net不变·蓝零动）；(b)回归红1成人+1小孩→4小孩（160/120守恒）；(c)回归红1成人+3空锚→3小孩+1空锚（120/90守恒）；(d)不满足改红3成人+1空锚（总人数≤2不成立）→无变化＋横幅（旧红2成人配置现触发T2·移作子case(a)）。
   D31 轮26：case4 适配项⑤新语义（定格＝全画面暂停 S.paused·x.freeze()＝setPaused toggle·run中frozen镜像paused·mergeP wall-dt特例推进→断言不变）；case11 块状箭偏置-44→-24＋三箭组y=groundY−adultH×1.12＋项④前脚跟断言（press/N/pfric 三层同人 point＝contactPoint 单源）；
   新增 case13 定格全画面暂停（btn-freeze恒显于grp-sys·文案定格↔继续·idle/run paused时 S.t 与 s 两帧不变·step不推进·继续恢复）。
   D32 轮27：case11 项④前脚跟→脚底中心 footContact 单源；新增 case14（①ΣF紫箭id不存在 ②定格合并临时三箭组增删恢复·合力未勾动画期显靶播完恢复
   ③动力卡y在土黄层红左蓝右 ④接触点x=footContact单源 ⑤质量标锚最内第一人前上方）。
   D33 轮28：PULSE_KEYS layer4死键→cutRematch；case14 扩展（项①合并影子＝块状箭单源：mergeShadowSpecs style:'block'·label无字·len=真箭±0.5px·FO导出drawBlockArrow/blockLen在位·MINLEN同源）；
   新增 case15 剪绳时序（项②：后仰/后退2s后永不停·t<2药丸隐≥2浮「再赛」＋cutRematch恰一次·全程run不进over·netline剪断·无winner·无burst·软重置保人员μ复选清cut全字段·cut后剪绳钮隐藏·人钳制不出屏）。
   D34 轮29：新增 case16 闪烁像素可见（drawFreezeMerge拆drawMergeFly/drawMergeFlash·影叠真箭之上：pin mergeP peak=0.4167/xfade=0.30/fly=0.15 vs trough=0.50 全屏像素差均>1000·修复前闪烁段=0）；case1-15 零改。
   D35 轮30：case16 pin 重算（飞行0.6s→1.2s放慢·MERGE_FLY=0.6667/FLASH_END=1.0：peak=0.75/trough=0.8333/xfade=0.62/fly=0.33）；case14 ③⑤改 D35 固定x三处（动力卡/三箭组Tpull x=W·0.25/0.75 teamFixedX单源·质量标锚0基准 addPerson/swap/清空前后x,y不变）＋越窗2.0s；
   新增 case17 pullRamp单源（对称队：start滚上0<T<终·s≈0·T单调增至120·ramp期间stalemateT=0；cut滚下T非瞬零·单调减·0.6s内归零·retL独立推进；displayForces ramp中≠终值）；case1-13/15 零改。
   D36 轮31：case14 ③动力卡断言改 cardGeom 内挪单源（x=clamp(W×0.30/0.70,自由区)·卡边缘离窝卡≥8px）；新增 case18 判胜负瞬间冻结快照六断言（(a)win→over step1.0后T===endSnap.T>0·f/net同快照±0.01
   (b)三箭组合力=|snap.T−snap.f|±1 (c)等μ等队8秒draw同冻结 (d)reset清快照T=0 (e)cut路径endSnap恒null·T单调减归零 (f)run中Tpull.x−S.s=W×0.25/0.75±0.5·合并靶同公式）；
   新增 case19 动力卡窝卡让位双视口1280/1024（withCanvasWidth helper：红卡左缘−poolRed右缘≥8·poolBlue左缘−蓝卡右缘≥8·cardW≤zoneW·driveCardPos=cardGeom单源）；case16/17 pin 零改。
   D37 轮32：新增 case20 三箭组标签位置模式一次定死＋幕布揭示（对称2成人→len120）五断言（(a)up全程mode='in'无一帧'out' (b)clipLen单调不减且确增 (c)ramp完成帧finalCx=箭中心±0.5 (d)down锁存恒'in'+clipLen单调不增 (e)idle三箭全'out'）；__exp2.labelModes()现算钩子（无需drawOnce）；case1-19 零改。
   D41 轮36：新增 case24 fs-toast 全屏失败显因三断言（(a)stub标准API reject(TEST-DENY)→#fs-toast可见且textContent显因 (b)stub无标准API+webkitRequestFullscreen spy→调用1次且无toast (c)读码双证handler含catch+webkit分支+fullscreenerror）——FIT2/⛶swap/case16-22 零改。
   D38 轮33：case17 (d) 修订——增「cut后 fRed/fBlue 恒===cutSnap±0.01 且>0」（摩擦不归零·旧"f随T滚"废）·(a)(b)(c)(e)(f) 零改；
   新增 case21 剪断瞬间拍 cutSnap 五断言（(a)cut+0.05s fRed===snap±0.01且>0·T>0 (b)cut步进1.0s f恒定·T单调减至0 (c)T<f−1后 FO_SPECS 合力 dir===dirOut(红−1/蓝+1)·magN≈|T−f|/DISP±0.5 (d)cut中定格暂停0.3s f仍===snap（cut闸） (e)startOrRematch后 cutSnap===null·fRed回静态口径0N）；__exp2.cutSnap()钩子；case1-16/18/19/20 pin 零改。
   D40 轮35：case16 改「闪的是箭不是字」双区门（Tpull-red 箭矩形掩文字区：箭体区 peak/trough>1000·文字区字形墨像素（离屏同参掩码 alpha≥250·字恒 alpha1）<50·xfade/fly pin 零改照过）＋新增 check（闪窗总拉/总摩 bodyAlpha 两 dips min<0.4·绿合力/窗外无 bodyAlpha·闪阶段 drawBlockArrow 钩子计数=0·交叉淡化段=4 影保留）；case17-22 pin 零改。
   D70 轮65：case13 文案断言 定格→暂停（功能零改）；新增 case26 zone四组DOM顺序（项①）/case27 netline idle空串（项③）/case28 stage状态机（项④：0→1→2→3+started3→paused3→over3/At→4+enter4+μ0.80+hint→5→硬重置全清）/
   case29 力箭悬浮提示（项⑤：hoverRects命中→#hover-tip 文案/隐藏/pointer-events:none）/case30 guide-data 保留六条逐字＋废条零残留＋intro新欢迎词（项④4.3）；case1-12/14-25 pin 零改。
   D71 轮66：case30 重写（保留清单14条+intro·内联常量自git d840b74自动提取／废8条零残留／queue计数=0／w1w2六条trigger+say逐字／audios21条全表戳20261209D71）；
   新增 case31 win即时置旗（项①：μ不对称双向夹具·判定帧同帧RS.over/win/winner已置·不等overT2.6s·overT冻结于判定帧值＝死码证明·后续3s旗不落）＋case32 zone整体水平居中（项③：1280/390双视口rect中心＝视口中心±2px＋CSS读码）；case1-29 pin 零改（case2 over边沿OR兜底置旗后仍绿）。
   D72 轮67：方案A拉力放大 PULL{child:150,adult:450}（临界μ=PULL/(MASS×G)=0.5102·旧0.136近九成死区·严格3倍保等效互换）＋DISP 50→200（1cm=200N·块状箭不撞maxLen:120封顶）——写死值适配：pull()本地重算450/150·case11/18/21 DISP=200·case12守恒 600/900/900/600/450（质量120/180/90零改）·case17 Tfinal 450·case16/19/20 注释随源（断言全动态spec驱动零改）；
   新增 case33 临界μ行为（0.60相持8s draw／0.45红滑蓝胜判定帧置旗／边界0.52相持·0.50见胜负／滑杆中段0.60→0.45行程内赛果改变＝旧死区回归门）＋case34 等效互换守恒新常量（红3孩+1成人 vs 蓝2成人·T=900严格等效·swap后T/net/fRed/fBlue/s逐帧1e-6不变）＋case35 DISP标尺线性区（Tpull magN===T/200·ramp采样len===magN×getScale()线性不封顶·blockLen同参复算一致·getLegendN()===200）。
   D73 轮68：旧case全量零适配（sweep 84处x.reset()＝resetAll(true)＋全部setChk/setLayer/setDiagram调用点·无一例「reset前勾置真且reset后断言依赖勾为真」·case10软重置走startOrRematch不受项②影响·实测72/72全绿）；
   新增 case36 僵持脚下尘土（项①：(a)μ0.60对称相持1.3s dustN≥2＋S.fx gray/count12/scale0.55/life0.9小土条目（与打滑42粒大土区分） (b)idle步进1s dustN=0 (c)μ0.30/0.80不对称局|v|>2移动窗dustN冻结 (d)over后步进1s dustN冻结）
   ＋case37 硬重置清复选（项②：六勾全置真→x.reset()→S.chk.net/grav/mass/drive∧S.layers.l1∧S.diagram全false∧六DOM checked全false∧ForceOverlay.isOn()=false；软重置回归门：setChk net→造over→startOrRematch→net仍true）；case1-35 pin 零改。
   D74 轮69（纯数据轮·core零diff）：case30 内联常量重生成（s2n-s3/f2/s1 三条新文本 node 脚本自新 guide-data 自动提取·禁手抄·audios 戳断言改 3×20261209D74/18×20261209D71）
   ＋新增 caseF 歌词短句数据门（内联复现 vB-core splitLyricLines「按。！？；切·标点留行尾·末尾余串自成一行」规则：s2n-s3/f2/s1 三条新文本 行数≥3 ∧ 单行≤40字·旧f2后半66字单行＝长播报糊屏病灶·intro与其余条目不追溯）；case1-37 pin 零改。
   约定：脉冲字段由 pulse() 置 1、1s 自动归零 → 无头以 0.05s 小步推进并逐步采样，计数上升沿（0→非0）。
   结果 console＋window.PROBE_RESULTS。 */
(function () {
  'use strict';

  var STEP = 0.05;                       // 采样步长（<脉冲1s窗，边沿不漏）
  var PULSE_KEYS = ['started', 'dragged', 'win', 'cut', 'mergeDone', 'swapDone', 'realign', 'layer3', 'cutRematch', 'driveCard', 'grav', 'over'];   // D33轮28：layer4死键删→cutRematch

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

  /* ---------- case 4 freeze 边沿（D31轮26项⑤新语义：定格＝全画面暂停 S.paused·run中frozen镜像·mergeP wall-dt特例推进→合并动画完成脉冲） ---------- */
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

  /* ---------- case 8 D24轮19/D25轮20：合成PointerEvent拖池示例落子＋rAF存活＋绳锚同语言（grips=anchors 8锚·拳心磁吸逆解落子） ---------- */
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
    /* D25项①绳锚同语言断言：rope_marker mounts.grips＝anchors（两队8锚·x=anchorXs单源·y=ropeY·中段清场零球） */
    var axR = x.anchorXs('red'), axB = x.anchorXs('blue');
    var rg0 = x.ropeGeom();
    var grips = (rg0 && rg0.mounts) ? rg0.mounts.grips : null;
    var worstA = 0;
    var okA = !!grips && grips.length === 8 && axR.length === 4 && axB.length === 4;
    if (okA) {
      for (var gi = 0; gi < 4; gi++) {
        worstA = Math.max(worstA,
          Math.abs(grips[gi].x - axR[gi]), Math.abs(grips[4 + gi].x - axB[gi]),
          Math.abs(grips[gi].y - x.L.ropeY), Math.abs(grips[4 + gi].y - x.L.ropeY));
      }
      okA = worstA < 0.5;
    }
    check('绳锚同语言（mounts.grips=anchors·8锚·y=ropeY）', okA,
      'n=' + (grips ? grips.length : 0) + ' worst=' + worstA.toFixed(3));
    /* 合成PointerEvent序列：pointerdown(池adult示例中心)→真rAF两帧(tick→draw→drawDrag p:null旧崩溃路径)→pointermove(拳心落红边锚0的脚位逆解)→pointerup */
    var cv = document.getElementById('scene');
    var rect = cv.getBoundingClientRect();
    var sr = x.poolSampleRects('red').adult;
    var p0 = { x: sr.x, y: sr.y - sr.h * 0.5 };               // 示例命中区内（|Δx|<0.34h·y∈(s.y−1.1h, s.y+8)）
    var tgt = x.ghostFootForFist('red', 'adult', axR[0], x.L.ropeY);   // D25项②：拳心恰落锚0→live磁吸（禁探针另算握点几何）
    function pev(type, p) {
      return new PointerEvent(type, { clientX: rect.left + p.x, clientY: rect.top + p.y, pointerId: 7, bubbles: true, cancelable: true });
    }
    var drawErrs = [];
    var origErr = console.error;
    console.error = function () { drawErrs.push(Array.prototype.join.call(arguments, ' ')); origErr.apply(console, arguments); };
    var f1, f2, dragStateOk, snapOk = false, tAlive = false, dt = 0;
    try {
      cv.dispatchEvent(pev('pointerdown', p0));
      dragStateOk = !!x.S.drag && x.S.drag.p === null && x.S.drag.kind === 'adult' && x.S.drag.from === 'poolSample';
      f1 = await nextFrames(2);
      cv.dispatchEvent(pev('pointermove', tgt));
      await nextFrames(1);
      snapOk = !!x.S.drag && x.S.drag.snapSlot === 0;         // live磁吸：幽灵已摆到锚0握绳姿
      cv.dispatchEvent(pev('pointerup', tgt));
      /* rAF存活：S.t两帧间递增（循环被异常杀则S.t冻结·step内S.t+=dt单源） */
      var t0 = x.S.t;
      f2 = await nextFrames(2);
      dt = x.S.t - t0;
      tAlive = dt > 0;
    } finally { console.error = origErr; }
    var adults = x.S.teams.red.people.filter(function (p) { return p.place === 'rope' && p.kind === 'adult'; });
    check('拖池示例拳心磁吸落子（pointerup后红边绳上含该adult·锚0）',
      adults.length === 1 && adults[0].slot === 0 && !x.S.drag && dragStateOk && snapOk,
      'ropeAdults=' + adults.length + ' slot=' + (adults[0] ? adults[0].slot : -1) + ' dragState=' + dragStateOk + ' snap=' + snapOk);
    check('rAF存活（S.t两帧间递增·draw零异常）',
      tAlive && f1 === 'frames' && f2 === 'frames' && drawErrs.length === 0,
      'ΔS.t=' + dt.toFixed(4) + ' f1=' + f1 + ' f2=' + f2 + ' drawErrs=' + drawErrs.length);
    x.reset();
  }

  /* ---------- case 9 D25轮20项⑤：僵持8秒→平局（over/draw/RS.over/win同步） ---------- */
  function caseStalemateDraw(x) {
    x.reset();
    x.setMu('red', 0.77); x.setMu('blue', 0.77);   // 等μ对称队→合力0相持（0.77兼验case10软重置μ保留）
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.start();
    var guard = 0;
    while (x.S.race === 'run' && guard < 240) { x.step(0.05); guard++; }   // ≤12s
    check('僵持8秒平局（over/draw·RS.over/win/winner同步）',
      x.S.race === 'over' && x.S.winner === 'draw' && x.RS.winner === 'draw' && x.RS.over === true && x.RS.win === true && x.S.stalemateT >= 8,
      'race=' + x.S.race + ' winner=' + x.S.winner + ' stalemateT=' + x.S.stalemateT.toFixed(2));
  }

  /* ---------- case 10 D25轮20项⑥：再赛＝软重置（人员站位/μ/复选保留→idle艺术字回「开始」→再点开赛） ---------- */
  function caseRematchSoft(x) {
    /* 前置＝case9 留下的 draw over 态（禁单独跑） */
    function ropeN() {
      return x.S.teams.red.people.filter(function (p) { return p.place === 'rope'; }).length
           + x.S.teams.blue.people.filter(function (p) { return p.place === 'rope'; }).length;
    }
    x.setChk('net', true);                          // 复选态应被软重置保留
    var before = ropeN();
    x.startOrRematch();                             // over→resetAll(false)
    var okSoft = x.S.race === 'idle' && x.S.winner === '' && ropeN() === before && before === 2
      && Math.abs(x.S.teams.red.mu - 0.77) < 1e-9 && x.S.chk.net === true;
    x.drawOnce();
    var pillBack = !!x.S._startPill;                // idle态艺术字「开始」热区复现
    x.startOrRematch();                             // idle→startRace（人齐→run）
    check('再赛软重置（人员/μ/复选保留→idle→再点开赛）',
      okSoft && pillBack && x.S.race === 'run',
      'soft=' + okSoft + ' pill=' + pillBack + ' race=' + x.S.race);
    x.setChk('net', false);
    x.reset();
  }

  /* ---------- case 11 D30轮25：面板重组＋力层解耦（纵向只press/N·横向只pull/pfric·合力只Tpull/Tfric/net三箭组·重力只mg·互不连带）
     ＋定量断言：Σ每人拉力=T±1/Σ每人摩擦=f±1/三箭组合力=|T−f|±1/重力值=mg/压力·支持=m·g/接触点y=groundY/手点=grip/块状箭偏置/勾重力pulse上升沿 ---------- */
  function caseForceLayers(x) {
    var DISP = 200;
    x.reset();
    x.setMu('red', 1.0); x.setMu('blue', 0.3);
    x.addPerson('red', 'adult'); x.addPerson('red', 'child');
    x.addPerson('blue', 'child'); x.addPerson('blue', 'child');
    x.start(); x.step(0.2);                         // run中行军（T/f非零·未过阈值）
    function has(arr, pre) { return arr.some(function (s) { return s.indexOf(pre) === 0; }); }
    function only(arr, pres) { return arr.length > 0 && arr.every(function (s) { return pres.some(function (p) { return s.indexOf(p) === 0; }); }); }

    /* 解耦：每层只注册自己 id·互不连带 */
    x.setDiagram(true); x.drawOnce();
    var a = x.foIds();
    var okVertical = has(a, 'press-') && has(a, 'N-') && only(a, ['press-', 'N-']);     // 纵向只压力/支持
    x.setDiagram(false); x.setLayer('l1', true); x.drawOnce();
    var b = x.foIds();
    var okHorizontal = has(b, 'pull-') && has(b, 'pfric-') && only(b, ['pull-', 'pfric-']);   // 横向只拉力/摩擦
    x.setLayer('l1', false); x.setChk('net', true); x.drawOnce();
    var c = x.foIds();
    var okNet = has(c, 'Tpull-') && has(c, 'Tfric-') && has(c, 'net-') && only(c, ['Tpull-', 'Tfric-', 'net-']);   // 合力只三箭组
    x.setChk('net', false); x.setChk('grav', true); x.drawOnce();
    var d = x.foIds();
    var okGrav = has(d, 'mg-') && only(d, ['mg-']);   // 重力只mg

    /* 删/增元素：原第2/3受力层复选＋数值框＋l4复选 不存在·重力复选 存在 */
    var goneIds = ['chk-l' + '2', 'chk-l' + '3', 'chk-num', 'chk-l' + '4'];
    var okRemoved = goneIds.every(function (id) { return !document.getElementById(id); });
    var okGravEl = !!document.getElementById('chk-grav');

    /* 定量断言：纵向＋横向＋合力＋重力全开（run态T/f非零） */
    x.setDiagram(true); x.setLayer('l1', true); x.setChk('net', true);   // grav 已开
    x.drawOnce();
    var sp = x.foSpecs();
    var kindOf = {};
    ['red', 'blue'].forEach(function (tm) { x.S.teams[tm].people.forEach(function (p) { kindOf[p.id] = p.kind; }); });
    function massOf(id) { return kindOf[parseInt(id.split('-')[2], 10)] === 'adult' ? 90 : 30; }
    var T = x.S.T, fR = x.S.fRed, fB = x.S.fBlue;
    var sumPullR = 0, sumPullB = 0, sumFricR = 0, sumFricB = 0;
    var okGravVal = true, okPressVal = true, okContact = true, nGrav = 0;
    Object.keys(sp).forEach(function (id) {
      var v = sp[id].magN * DISP;
      if (id.indexOf('pull-red-') === 0) sumPullR += v;
      if (id.indexOf('pull-blue-') === 0) sumPullB += v;
      if (id.indexOf('pfric-red-') === 0) sumFricR += v;
      if (id.indexOf('pfric-blue-') === 0) sumFricB += v;
      if (id.indexOf('mg-') === 0) { nGrav++; if (Math.abs(v - massOf(id) * 9.8) > 1) okGravVal = false; }   // 重力值=mg
      if (id.indexOf('press-') === 0 || id.indexOf('N-') === 0) {
        if (Math.abs(v - massOf(id) * 9.8) > 1) okPressVal = false;                                          // 压力/支持值=m·g
        if (Math.abs(sp[id].point.y - x.L.groundY) > 0.5) okContact = false;                                 // 接触点y=groundY
      }
      if (id.indexOf('pfric-') === 0 && Math.abs(sp[id].point.y - x.L.groundY) > 0.5) okContact = false;     // 摩擦作用脚跟接触面
    });
    var okSumPull = Math.abs(sumPullR - T) <= 1 && Math.abs(sumPullB - T) <= 1;         // Σ每人拉力=T
    var okSumFric = Math.abs(sumFricR - fR) <= 1 && Math.abs(sumFricB - fB) <= 1;       // Σ每人摩擦=f
    var netRed = sp['net-red'], netBlue = sp['net-blue'];
    var okNetVal = !!netRed && !!netBlue
      && Math.abs(netRed.magN * DISP - Math.abs(T - fR)) <= 1                            // 三箭组合力=|T−f|
      && Math.abs(netBlue.magN * DISP - Math.abs(T - fB)) <= 1;
    /* 手点=grip：pull-* 作用点与 gripPoint（gripAlign 单源）一致 */
    var gripMap = {};
    x.gripAlign().forEach(function (r) { gripMap[r.team + '-' + r.id] = r; });
    var okHand = true, nHand = 0;
    Object.keys(sp).forEach(function (id) {
      if (id.indexOf('pull-') !== 0) return;
      nHand++;
      var pr = id.split('-');                    // pull, team, pid
      var gm = gripMap[pr[1] + '-' + pr[2]];
      if (!gm || Math.abs(sp[id].point.x - gm.x) > 0.5 || Math.abs(sp[id].point.y - gm.y) > 0.5) okHand = false;
    });
    /* 合力三箭组：块状箭 style:'block'＋合力偏置上方24px（D31项①旧-44）＋同源y=groundY−adultH×1.12（D31项①旧1.25） */
    var okBlock = !!netRed && netRed.style === 'block' && netRed.offset && netRed.offset.y === -24
      && Math.abs(netRed.point.y - (x.L.groundY - x.L.adultH * 1.12)) < 0.5
      && !!sp['Tpull-red'] && sp['Tpull-red'].style === 'block'
      && !!sp['Tfric-red'] && sp['Tfric-red'].style === 'block';
    /* D31轮26项④：摩擦作用点＝前脚跟接触面——press-/N-/pfric- 三层同人 point＝contactPoint 单源（旧q.x中心废·拉力手点/重力重心零改不在此核） */
    var personMap = {};
    ['red', 'blue'].forEach(function (tm) { x.S.teams[tm].people.forEach(function (p) { if (p.place === 'rope') personMap[tm + '-' + p.id] = p; }); });
    var okHeel = true, nHeel = 0;
    Object.keys(sp).forEach(function (id) {
      var m = /^(press|N|pfric)-(red|blue)-(\d+)$/.exec(id);
      if (!m) return;
      nHeel++;
      var pp = personMap[m[2] + '-' + m[3]];
      var cp = pp ? x.footContact(m[2], pp) : null;
      if (!cp || Math.abs(sp[id].point.x - cp.x) > 0.5 || Math.abs(sp[id].point.y - cp.y) > 0.5) okHeel = false;
    });

    /* 勾重力 pulse 上升沿（真实 change 事件触发 handler→pulse('grav')） */
    x.setDiagram(false); x.setLayer('l1', false); x.setChk('net', false); x.setChk('grav', false);
    var r = edgeRunner(x);
    var gravEl = document.getElementById('chk-grav');
    gravEl.checked = false; r.step(0.05);                              // 基线 grav=0
    gravEl.checked = true; gravEl.dispatchEvent(new Event('change'));  // change→pulse('grav')
    r.step(0.05);                                                      // 采样上升沿
    var okGravPulse = (r.counts().grav || 0) === 1;
    gravEl.checked = false; gravEl.dispatchEvent(new Event('change')); // 清理取消勾选

    check('面板重组＋力层解耦（纵向press/N·横向pull/pfric·合力Tpull/Tfric/net三箭组·重力mg·各画自己·删l2/l3/num/l4·增grav）',
      okVertical && okHorizontal && okNet && okGrav && okRemoved && okGravEl,
      'vert=' + okVertical + ' horz=' + okHorizontal + ' net=' + okNet + ' grav=' + okGrav + ' removed=' + okRemoved + ' gravEl=' + okGravEl);
    check('D30定量＋D31（Σ拉力=T/Σ摩擦=f/合力=|T−f|/重力值=mg/压力·支持=m·g/接触y=groundY/手=grip/块状箭偏置-24·三箭y1.12/前脚跟contactPoint单源/勾重力pulse）',
      okSumPull && okSumFric && okNetVal && okGravVal && okPressVal && okContact && okHand && okBlock && okHeel && okGravPulse && nGrav > 0 && nHand > 0 && nHeel > 0,
      'Σpull=' + okSumPull + '(' + sumPullR.toFixed(1) + '/' + sumPullB.toFixed(1) + ' T=' + T.toFixed(1) + ') Σfric=' + okSumFric + ' net=' + okNetVal
      + ' gravVal=' + okGravVal + '(n=' + nGrav + ') pressVal=' + okPressVal + ' contact=' + okContact + ' hand=' + okHand + '(n=' + nHand + ') block=' + okBlock + ' heel=' + okHeel + '(n=' + nHeel + ') gravPulse=' + okGravPulse);
    x.reset();
  }

  /* ---------- case 12 D26轮21项⑩＋D27轮22项①＋D28轮23项①＋D29轮24项①：等效互换(a) 单边真替换（T1 红3孩→1成人·T1泛化红4孩→1成人+1小孩（保留槽号最小者）·T1去成人限制红3孩+1成人→2成人（原成人slot零动）·T2泛化红2成人→1成人+3小孩（最外1成人回池·原成人slot零动）·拉力/质量守恒→T/net 不变；两边同满足只红变；不满足→横幅提示无变化） ---------- */
  function caseSwapSingleSide(x) {
    function counts(tm) { var c = { child: 0, adult: 0 }; x.S.teams[tm].people.forEach(function (p) { if (p.place === 'rope') c[p.kind]++; }); return c; }
    function pull(tm) { var f = 0; x.S.teams[tm].people.forEach(function (p) { if (p.place === 'rope') f += (p.kind === 'adult' ? 450 : 150); }); return f; }
    function mass(tm) { var m = 0; x.S.teams[tm].people.forEach(function (p) { if (p.place === 'rope') m += (p.kind === 'adult' ? 90 : 30); }); return m; }
    /* T1：红3孩+蓝1成人（对称相持）→ 点互换 → 红变1成人（同边真换）·拉力/质量守恒→T/net 不变·蓝边不动 */
    x.reset(); x.setMu('red', 0.6); x.setMu('blue', 0.6);
    x.addPerson('red', 'child'); x.addPerson('red', 'child'); x.addPerson('red', 'child');
    x.addPerson('blue', 'adult');
    x.start(); x.step(1.0);                              // D35轮30项③：步过坡道完成(0.8s)取稳态T/net再验等效互换守恒（旧0.3处ramp中·T未达终值）
    var pR0 = pull('red'), mR0 = mass('red'), T0 = x.S.T, net0 = x.S.net, cB0 = counts('blue');
    x.swap(); x.step(0.05);
    var cR = counts('red'), cB = counts('blue');
    var okT1 = cR.child === 0 && cR.adult === 1 && pull('red') === pR0 && mass('red') === mR0
      && Math.abs(x.S.T - T0) < 1 && Math.abs(x.S.net - net0) < 1
      && cB.adult === cB0.adult && cB.child === cB0.child;
    /* D27轮22项①T1泛化：红4孩（槽0..3）+蓝1成人 → swap → 槽号最大3孩回池：红=1成人+1小孩（保留槽号最小者slot0·成人takeSlot最近空锚slot1连片）·拉力600/质量120守恒→T/net 不变·蓝零动 */
    x.reset(); x.setMu('red', 0.6); x.setMu('blue', 0.6);
    x.addPerson('red', 'child'); x.addPerson('red', 'child'); x.addPerson('red', 'child'); x.addPerson('red', 'child');
    x.addPerson('blue', 'adult');
    x.start(); x.step(1.0);                              // D35轮30项③：步过坡道完成(0.8s)取稳态T/net再验等效互换守恒（旧0.3处ramp中·T未达终值）
    var pR1 = pull('red'), mR1 = mass('red'), T1 = x.S.T, net1 = x.S.net, cB1 = counts('blue');
    x.swap(); x.step(0.05);
    var cR4 = counts('red'), cB4 = counts('blue');
    var ropeR4 = x.S.teams.red.people.filter(function (p) { return p.place === 'rope'; });
    var kidR4 = ropeR4.filter(function (p) { return p.kind === 'child'; })[0];
    var adR4 = ropeR4.filter(function (p) { return p.kind === 'adult'; })[0];
    var okT1gen = cR4.adult === 1 && cR4.child === 1 && !!kidR4 && kidR4.slot === 0 && !!adR4 && adR4.slot === 1
      && pR1 === 600 && mR1 === 120 && pull('red') === pR1 && mass('red') === mR1
      && Math.abs(x.S.T - T1) < 1 && Math.abs(x.S.net - net1) < 1
      && cB4.adult === cB1.adult && cB4.child === cB1.child;
    /* D28轮23项①T1去成人限制：红3孩+1成人（slot0..3·成人slot3）+蓝2成人（对称相持900/900）→ start → swap
       → 3孩回池·原成人slot3零动＋新成人takeSlot最近空锚slot0上绳：红=2成人（slot0+slot3）·拉力900/质量180守恒→T/net 不变·蓝零动 */
    x.reset(); x.setMu('red', 0.6); x.setMu('blue', 0.6);
    x.addPerson('red', 'child'); x.addPerson('red', 'child'); x.addPerson('red', 'child');
    x.addPerson('red', 'adult');
    x.addPerson('blue', 'adult'); x.addPerson('blue', 'adult');
    x.start(); x.step(1.0);                              // D35轮30项③：步过坡道完成(0.8s)取稳态T/net再验等效互换守恒（旧0.3处ramp中·T未达终值）
    var adOrig = x.S.teams.red.people.filter(function (p) { return p.place === 'rope' && p.kind === 'adult'; })[0];
    var adOrigSlot = adOrig ? adOrig.slot : -9;
    var pR5 = pull('red'), mR5 = mass('red'), T5 = x.S.T, net5 = x.S.net, cB5 = counts('blue');
    x.swap(); x.step(0.05);
    var cR6 = counts('red'), cB6 = counts('blue');
    var ropeR6 = x.S.teams.red.people.filter(function (p) { return p.place === 'rope'; });
    var adsR6 = ropeR6.filter(function (p) { return p.kind === 'adult'; });
    var slotsR6 = adsR6.map(function (p) { return p.slot; }).sort();
    var okT1ad = cR6.adult === 2 && cR6.child === 0
      && !!adOrig && adOrig.place === 'rope' && adOrig.slot === adOrigSlot && adOrigSlot === 3   // 原成人 slot 零动
      && slotsR6.length === 2 && slotsR6[0] === 0 && slotsR6[1] === 3                            // 新成人 takeSlot 最近空锚 slot0
      && pR5 === 900 && mR5 === 180 && pull('red') === pR5 && mass('red') === mR5               // 拉力/质量守恒
      && Math.abs(x.S.T - T5) < 1 && Math.abs(x.S.net - net5) < 1                               // T/net 不变
      && cB6.adult === cB5.adult && cB6.child === cB5.child;                                    // 蓝零动
    /* D29轮24项①T2泛化(a)：红2成人（slot0+slot1）+蓝2成人（对称相持900/900）→ start → swap
       → 槽号最大的1成人（slot1）回池·原成人slot0零动＋池3孩takeSlot最近空锚（slot1/2/3）上绳：红=1成人+3小孩满4锚·拉力900/质量180守恒→T/net 不变·蓝零动 */
    x.reset(); x.setMu('red', 0.6); x.setMu('blue', 0.6);
    x.addPerson('red', 'adult'); x.addPerson('red', 'adult');
    x.addPerson('blue', 'adult'); x.addPerson('blue', 'adult');
    x.start(); x.step(1.0);                              // D35轮30项③：步过坡道完成(0.8s)取稳态T/net再验等效互换守恒（旧0.3处ramp中·T未达终值）
    var adStay = x.S.teams.red.people.filter(function (p) { return p.place === 'rope' && p.kind === 'adult'; })
      .sort(function (p, q) { return p.slot - q.slot; })[0];                       // 槽号最小成人＝应保留者
    var adStaySlot = adStay ? adStay.slot : -9;
    var pR7 = pull('red'), mR7 = mass('red'), T7 = x.S.T, net7 = x.S.net, cB7 = counts('blue');
    x.swap(); x.step(0.05);
    var cR8 = counts('red'), cB8 = counts('blue');
    var ropeR8 = x.S.teams.red.people.filter(function (p) { return p.place === 'rope'; });
    var kidSlots8 = ropeR8.filter(function (p) { return p.kind === 'child'; }).map(function (p) { return p.slot; }).sort();
    var okT2gen = cR8.adult === 1 && cR8.child === 3
      && !!adStay && adStay.place === 'rope' && adStay.slot === adStaySlot && adStaySlot === 0   // 原成人（最内）slot 零动
      && kidSlots8.length === 3 && kidSlots8[0] === 1 && kidSlots8[1] === 2 && kidSlots8[2] === 3 // 池3孩接腾出锚+原2空锚
      && pR7 === 900 && mR7 === 180 && pull('red') === pR7 && mass('red') === mR7               // 拉力/质量守恒（2成人≡1成人+3孩）
      && Math.abs(x.S.T - T7) < 1 && Math.abs(x.S.net - net7) < 1                               // T/net 不变
      && cB8.adult === cB7.adult && cB8.child === cB7.child;                                    // 蓝零动
    /* D29轮24项①回归(b)：红1成人+1小孩+2空锚 → swap → 4小孩满4锚·拉力600/质量120守恒 */
    x.reset(); x.setMu('red', 0.6); x.setMu('blue', 0.6);
    x.addPerson('red', 'adult'); x.addPerson('red', 'child');
    var pRb = pull('red'), mRb = mass('red');
    x.swap();
    var cRb = counts('red');
    var okT2b = cRb.adult === 0 && cRb.child === 4 && pRb === 600 && mRb === 120
      && pull('red') === pRb && mass('red') === mRb;
    /* D29轮24项①回归(c)：红1成人+3空锚 → swap → 3小孩+1空锚·拉力450/质量90守恒 */
    x.reset(); x.setMu('red', 0.6); x.setMu('blue', 0.6);
    x.addPerson('red', 'adult');
    var pRc = pull('red'), mRc = mass('red');
    x.swap();
    var cRc = counts('red');
    var emptyRc = x.S.teams.red.people.filter(function (p) { return p.place === 'rope'; }).length;
    var okT2c = cRc.adult === 0 && cRc.child === 3 && emptyRc === 3 && pRc === 450 && mRc === 90
      && pull('red') === pRc && mass('red') === mRc;
    /* 两边同满足（D27：红4孩+蓝3孩）→ 只红变（红优先·红=1成人+1小孩）·蓝保持3孩 */
    x.reset(); x.setMu('red', 0.6); x.setMu('blue', 0.6);
    x.addPerson('red', 'child'); x.addPerson('red', 'child'); x.addPerson('red', 'child'); x.addPerson('red', 'child');
    x.addPerson('blue', 'child'); x.addPerson('blue', 'child'); x.addPerson('blue', 'child');
    x.swap();
    var cR2 = counts('red'), cB2 = counts('blue');
    var okBoth = cR2.adult === 1 && cR2.child === 1 && cB2.child === 3 && cB2.adult === 0;
    /* D29轮24项①不满足(d)：红3成人+1空锚（child>=3不成立·总人数≤2不成立·空锚<2）+蓝2小孩 → 无变化＋netline 横幅提示（旧红2成人配置现触发T2·移作子case(a)） */
    x.reset(); x.setMu('red', 0.6); x.setMu('blue', 0.6);
    x.addPerson('red', 'adult'); x.addPerson('red', 'adult'); x.addPerson('red', 'adult');
    x.addPerson('blue', 'child'); x.addPerson('blue', 'child');
    x.drawOnce();
    var nlBefore = document.getElementById('netline').textContent;
    x.swap(); x.drawOnce();
    var cR3 = counts('red'), cB3 = counts('blue');
    var nlAfter = document.getElementById('netline').textContent;
    var okNoOp = cR3.adult === 3 && cR3.child === 0 && cB3.adult === 0 && cB3.child === 2
      && nlAfter !== nlBefore && nlAfter.indexOf('等效互换') === 0;
    check('等效互换单边真替换（T1红3孩→1成人·T1泛化红4孩→1成人+1小孩保留槽号最小者·T1去成人限制红3孩+1成人→2成人原成人slot零动·T2泛化红2成人→1成人+3小孩原成人slot零动·回归1成人+1孩→4孩/1成人→3孩·T/net守恒·两边同满足只红变·红3成人不满足横幅提示无变化）',
      okT1 && okT1gen && okT1ad && okT2gen && okT2b && okT2c && okBoth && okNoOp,
      'T1=' + okT1 + ' T1gen=' + okT1gen + ' T1ad=' + okT1ad + ' T2gen=' + okT2gen + ' T2b=' + okT2b + ' T2c=' + okT2c + ' both=' + okBoth + ' noop=' + okNoOp);
    x.reset();
  }

  /* ---------- case 13 D31轮26项⑤：定格＝全画面暂停（btn-freeze恒显grp-sys·文案定格↔继续·idle/run paused时S.t与s两帧不变·step不推进·run中frozen镜像paused＋RS.frozen电平·继续恢复·开赛清paused） ---------- */
  function casePauseAll(x) {
    x.reset();
    var bf = document.getElementById('btn-freeze');
    var inSys = !!bf && !!bf.closest && !!bf.closest('#grp-sys');
    var shownIdle = !!bf && bf.style.display !== 'none';
    var labelIdle = !!bf && bf.textContent === '暂停';
    /* idle 定格：S.t 两帧不变（step不推进）·继续恢复 */
    bf.click();
    var labelOn = bf.textContent === '继续';
    var t0 = x.S.t;
    x.step(0.05); x.step(0.05);
    var okIdleHold = x.S.t === t0 && x.S.paused === true;
    bf.click();
    var labelOff = bf.textContent === '暂停';
    x.step(0.05);
    var okIdleResume = x.S.t > t0 && x.S.paused === false;
    /* run 定格：s不动·frozen镜像paused·RS.frozen电平直写·继续物理续跑 */
    x.reset();
    x.setMu('red', 1.0); x.setMu('blue', 0.3);
    x.addPerson('red', 'adult'); x.addPerson('red', 'child');
    x.addPerson('blue', 'child'); x.addPerson('blue', 'child');
    x.start();
    for (var i = 0; i < 40 && Math.abs(x.S.v) < 3; i++) x.step(0.1);   // 行军中
    bf.click();
    var okMirror = x.S.paused === true && x.S.frozen === true;
    var s1 = x.S.s, t1 = x.S.t;
    x.step(0.05); x.step(0.05);
    var okRunHold = x.S.s === s1 && x.S.t === t1 && x.RS.frozen === true;
    bf.click();
    x.step(0.2);
    var okRunResume = x.S.paused === false && x.S.frozen === false && x.S.t > t1 && Math.abs(x.S.s - s1) > 1e-6;
    /* 开赛清paused：run中定格→start()直接重置（文案回定格） */
    bf.click();
    var okPausedOn = x.S.paused === true;
    x.start();
    var okStartClear = x.S.paused === false && x.S.frozen === false && bf.textContent === '暂停';
    check('暂停＝全画面暂停（grp-sys恒显/文案暂停↔继续/idle+run paused S.t・s两帧不变step不推进/frozen镜像＋RS.frozen/继续恢复/开赛清paused）',
      inSys && shownIdle && labelIdle && labelOn && labelOff && okIdleHold && okIdleResume
      && okMirror && okRunHold && okRunResume && okPausedOn && okStartClear,
      'sys=' + inSys + ' shown=' + shownIdle + ' label=' + labelIdle + '/' + labelOn + '/' + labelOff
      + ' idleHold=' + okIdleHold + ' idleResume=' + okIdleResume + ' mirror=' + okMirror
      + ' runHold=' + okRunHold + ' runResume=' + okRunResume + ' startClear=' + okStartClear);
    x.reset();
  }

  /* ---------- case 14 D32轮27＋D35轮30项②＋D36轮31项②③：①ΣF紫箭id不存在 ②定格合并临时三箭组增删恢复（合力未勾·动画期显靶·播完恢复·D35 MERGE_FLASH_END=1.0→2.0s越窗）
     ④接触点x=footContact单源（press/N/pfric三层同点） ③D36动力卡cardGeom内挪单源（自由区clamp W×0.30/0.70·卡边缘离窝卡≥8px）·三箭组Tpull.x−S.s=W·0.25/0.75（随人物同滑） ⑤D35质量标改锚0基准固定（addPerson/swap/清空前后x,y不变±0.5·不读people） ---------- */
  function caseFreezeMergeAndAnchors(x) {
    function hasPre(arr, pre) { return arr.some(function (s) { return s.indexOf(pre) === 0; }); }
    x.reset();
    x.setMu('red', 1.0); x.setMu('blue', 0.3);
    x.addPerson('red', 'adult'); x.addPerson('red', 'child');
    x.addPerson('blue', 'child'); x.addPerson('blue', 'child');
    x.start();
    for (var i = 0; i < 40 && Math.abs(x.S.v) < 3; i++) x.step(0.1);   // 行军中
    /* ②合力未勾→定格合并动画期临时显三箭组靶·播完恢复 */
    x.setChk('net', false);
    x.freeze();                                  // paused+frozen·mergeP=0
    x.drawOnce();
    var duringIds = x.foIds();
    var animOn = x.mergeAnimActive() === true;
    var hasTemp = hasPre(duringIds, 'Tpull-') && hasPre(duringIds, 'Tfric-') && hasPre(duringIds, 'net-');
    /* D33轮28项①：合并影子＝块状箭单源（style:'block'·label无字·len与真箭在册spec等长±0.5px）＋ForceOverlay导出drawBlockArrow/blockLen在位 */
    var ms = x.mergeShadowSpecs('red');
    var okShadow = !!ms && ms.pull.style === 'block' && ms.fric.style === 'block'
      && ms.pull.label === '' && ms.fric.label === ''
      && Math.abs(ms.pull.len - ms.realPullLen) <= 0.5
      && Math.abs(ms.fric.len - ms.realFricLen) <= 0.5;
    var okFOExp = typeof window.ForceOverlay.drawBlockArrow === 'function' && typeof window.ForceOverlay.blockLen === 'function'
      && window.ForceOverlay.blockLen(0, 120) === 10;   // MINLEN短桩下限同源
    for (var j = 0; j < 40; j++) x.step(0.05);   // D35：2.0s 越过 MERGE_FLASH_END=1.0（mergeP=2.0/1.8→clamp 1.0·动画窗结束·三箭组靶恢复）
    x.drawOnce();
    var afterIds = x.foIds();
    var restored = !hasPre(afterIds, 'Tpull-') && !hasPre(afterIds, 'Tfric-') && !hasPre(afterIds, 'net-');
    /* ①ΣF紫箭id不存在（全程在册id无 ΣF/sigma/mergeF 命名） */
    var noSigma = duringIds.concat(afterIds).every(function (s) { return !/ΣF|sigma|mergeF/i.test(s); });
    x.freeze();                                  // 解冻复位

    /* ④接触点x=footContact单源＋③动力卡土层＋⑤质量标锚第一人（重新布 fresh 静态） */
    x.reset();
    x.setMu('red', 0.8); x.setMu('blue', 0.8);
    x.addPerson('red', 'adult'); x.addPerson('red', 'child');
    x.addPerson('blue', 'child'); x.addPerson('blue', 'child');
    x.start(); x.step(0.2);
    x.setDiagram(true); x.setLayer('l1', true); x.drawOnce();
    var sp = x.foSpecs();
    var okFoot = true, nFoot = 0;
    ['red', 'blue'].forEach(function (tm) {
      x.S.teams[tm].people.forEach(function (p) {
        if (p.place !== 'rope') return;
        var fc = x.footContact(tm, p);
        ['press', 'N', 'pfric'].forEach(function (pre) {
          var id = pre + '-' + tm + '-' + p.id;
          if (!sp[id]) return;
          nFoot++;
          if (Math.abs(sp[id].point.x - fc.x) > 0.5 || Math.abs(sp[id].point.y - fc.y) > 0.5) okFoot = false;
        });
      });
    });
    /* ③动力卡 D36项③：y在土层内（groundY<H）·x＝cardGeom 内挪单源（自由区clamp W×0.30/0.70·卡边缘离窝卡≥8px·红左蓝右镜像） */
    var dR = x.driveCardPos('red'), dB = x.driveCardPos('blue');
    var gR = x.cardGeom('red'), gB = x.cardGeom('blue');
    var okDrive = dR.y > x.L.groundY && dR.y < x.H && dB.y > x.L.groundY && dB.y < x.H
      && Math.abs(dR.y - dB.y) < 0.5
      && dR.x === gR.x && dB.x === gB.x && dR.w === gR.w && dB.w === gB.w
      && (gR.x - gR.w / 2) - (x.L.poolRed.x + x.L.poolRed.w) >= 8
      && x.L.poolBlue.x - (gB.x + gB.w / 2) >= 8
      && gR.x < x.L.cx && gB.x > x.L.cx;
    /* D35项②＋D36项②：三箭组 Tpull-*.point.x−S.s＝teamFixedX（W×0.25/0.75±0.5·随人物同滑） */
    x.setChk('net', true); x.drawOnce();
    var spn = x.foSpecs();
    var tpR = spn['Tpull-red'], tpB = spn['Tpull-blue'];
    var okNetX = !!tpR && !!tpB
      && Math.abs(tpR.point.x - x.S.s - x.W * 0.25) <= 0.5 && Math.abs(tpB.point.x - x.S.s - x.W * 0.75) <= 0.5;
    x.setChk('net', false);
    /* ⑤ D35项②：质量标改锚0基准固定（不读 people 数组）——addPerson/swap/清空 三种操作前后 x,y 不变（±0.5）·S.s 恒0 */
    x.setDiagram(false); x.setLayer('l1', false);
    x.reset();
    function nearPos(a, b) { return !!a && !!b && Math.abs(a.x - b.x) <= 0.5 && Math.abs(a.y - b.y) <= 0.5; }
    var mR0 = x.massLabelPos('red'), mB0 = x.massLabelPos('blue');   // 空队基准（勾选即见·位置固定）
    x.addPerson('red', 'child'); x.addPerson('red', 'child'); x.addPerson('red', 'child');
    x.addPerson('blue', 'adult');
    var mR1 = x.massLabelPos('red');                                  // addPerson 后
    x.swap();                                                         // T1 红3孩→1成人（占位者变）
    var mR2 = x.massLabelPos('red');                                  // swap 后
    x.reset();                                                        // 清空（回池）
    var mR3 = x.massLabelPos('red'), mB3 = x.massLabelPos('blue');
    var okMass = nearPos(mR0, mR1) && nearPos(mR0, mR2) && nearPos(mR0, mR3) && nearPos(mB0, mB3)
      && mR0.y < x.L.groundY && mB0.y < x.L.groundY && mR0.x < x.L.cx && mB0.x > x.L.cx;

    check('D32定格合并（ΣF紫id不存在/临时三箭组增删恢复·animOn=' + animOn + '）＋D33影子块状箭单源（style:block·无字·len=真箭±0.5px·FO导出在位）',
      noSigma && hasTemp && restored && animOn && okShadow && okFOExp,
      'noSigma=' + noSigma + ' hasTemp=' + hasTemp + ' restored=' + restored + ' animOn=' + animOn
      + ' shadow=' + okShadow + (ms ? '(pull ' + ms.pull.len.toFixed(1) + '/' + ms.realPullLen.toFixed(1) + ' fric ' + ms.fric.len.toFixed(1) + '/' + ms.realFricLen.toFixed(1) + ')' : '')
      + ' foExp=' + okFOExp);
    check('D32锚位＋D36（接触点=footContact单源/动力卡cardGeom内挪·窝卡让位≥8px/三箭组Tpull.x−S.s=W·0.25/0.75随滑/质量标锚0基准 addPerson·swap·清空前后x,y不变）',
      okFoot && nFoot > 0 && okDrive && okNetX && okMass,
      'foot=' + okFoot + '(n=' + nFoot + ') drive=' + okDrive + '(xR=' + dR.x.toFixed(1) + ' wR=' + dR.w.toFixed(1) + ' yR=' + dR.y.toFixed(1) + ') netX=' + okNetX + ' mass=' + okMass);
    x.setDiagram(false); x.setLayer('l1', false);
    x.reset();
  }

  /* ---------- case 15 D33轮28项②：剪绳后时序——(a)后仰lean/leanT随步进上升且2s后仍在变（永不停）·(b)cut.t>=2时cutRematch上升沿恰一次＋药丸浮现label=再赛·
     (c)全程race='run'不进over（RS.over=false·s2-end未触发）·netline含「剪断」·无winner·禁喝彩burst·(d)startOrRematch软重置：idle·人员place/slot与μ与复选全保留·cut全字段清零＋leanT清零·(e)cut.on后btn-cut隐藏 ---------- */
  function caseCutSequence(x) {
    x.reset();
    x.setMu('red', 0.8); x.setMu('blue', 0.8);
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.setChk('net', true);                          // 复选态应被软重置保留
    x.start();
    r0step(x, 0.4);                                 // 进入相持
    var bc = document.getElementById('btn-cut');
    var shownRun = bc.style.display !== 'none';
    var r = edgeRunner(x);
    x.cutRope();
    var hiddenCut = bc.style.display === 'none';    // (e) cut.on后隐藏（不可二次剪）
    function slotsOf() {
      var out = [];
      ['red', 'blue'].forEach(function (tm) { x.S.teams[tm].people.forEach(function (p) { if (p.place === 'rope') out.push(tm + p.id + ':' + p.slot); }); });
      return out.sort().join();
    }
    var slots0 = slotsOf();
    r.step(0.5);
    var lean1 = x.leanOf(), lt1 = x.S.cut.leanT;
    r.step(0.5);
    var lean2 = x.leanOf();
    x.drawOnce();
    var pillEarly = x.S._startPill;                 // t≈1.0<2 → 药丸不显
    var raceMid = x.S.race;
    r.step(1.2);                                    // t≈2.2≥2 → cutRematch上升沿＋药丸浮现
    x.drawOnce();
    var pillLate = x.S._startPill, labelLate = x.S._startLabel;
    var lt3 = x.S.cut.leanT, lean3 = x.leanOf();
    r.step(0.5);
    var lean4 = x.leanOf(), lt4 = x.S.cut.leanT;    // (a) 2s后仍在变（摆动永不停）
    /* 人钳制不出屏：后退retreat=min(leanT×46,钳制)·脚底中心退后仍在画布内（人全程完整可见） */
    var visOk = true;
    ['red', 'blue'].forEach(function (tm) {
      var dirOut = tm === 'red' ? -1 : 1;
      var ret = x.cutRetreat(tm);
      if (!(ret >= 0) || ret > x.S.cut.leanT * 46 + 1e-6) visOk = false;
      x.S.teams[tm].people.forEach(function (p) {
        if (p.place !== 'rope') return;
        var q = x.personPos(tm, p);
        var fx = x.footContact(tm, p).x + dirOut * ret;
        if (q.x < 8 || q.x > x.W - 8 || fx < 8 || fx > x.W - 8) visOk = false;
      });
    });
    var c = r.counts();
    var okPulse = (c.cutRematch || 0) === 1 && (c.over || 0) === 0 && (c.cut || 0) === 1;
    var nl = document.getElementById('netline').textContent;
    var okNoOver = x.RS.over === false && x.S.winner === '' && x.RS.winner === ''
      && raceMid === 'run' && x.S.race === 'run'
      && nl.indexOf('剪断') >= 0 && x.S.fx.length === 0;   // (c) 不进over·netline剪断文案·无winner·禁喝彩burst
    var okAnim = lt1 > 0 && lean1 > 0 && lean2 > lean1 && lt4 > lt3 && Math.abs(lean4 - lean3) > 1e-9
      && pillEarly === null && !!pillLate && labelLate === '再赛';
    /* (d) 软重置：startOrRematch（cut态）→idle·人员place/slot与μ与复选全保留·S.cut全字段清＋leanT清零·药丸回「开始」 */
    x.startOrRematch();
    x.drawOnce();
    var okSoft = x.S.race === 'idle' && x.S.cut.on === false && x.S.cut.leanT === 0 && x.S.cut.t === 0
      && x.S.cut.retL === 0 && x.S.cut.retR === 0 && x.S.cut.remPulsed === false
      && slotsOf() === slots0
      && Math.abs(x.S.teams.red.mu - 0.8) < 1e-9 && Math.abs(x.S.teams.blue.mu - 0.8) < 1e-9
      && x.S.chk.net === true && x.S._startLabel === '开始';
    check('D33剪绳时序（后仰后退上升2s后永不停/t<2药丸隐≥2浮再赛＋cutRematch恰一次/全程run不进over·netline剪断·无winner·无burst/软重置保人员μ复选清cut全字段/cut后剪绳钮隐藏）',
      shownRun && hiddenCut && okAnim && okPulse && okNoOver && okSoft && visOk,
      'shown=' + shownRun + ' hidden=' + hiddenCut
      + ' anim=' + okAnim + '(lean ' + lean1.toFixed(3) + '→' + lean2.toFixed(3) + '→' + lean3.toFixed(3) + '→' + lean4.toFixed(3) + ' lt=' + lt4.toFixed(2) + ' pill=' + (!!pillLate) + '/' + labelLate + ')'
      + ' pulse=' + okPulse + '(cutRematch=' + (c.cutRematch || 0) + ' over=' + (c.over || 0) + ' cut=' + (c.cut || 0) + ')'
      + ' noOver=' + okNoOver + ' soft=' + okSoft + ' vis=' + visOk);
    x.setChk('net', false);
    x.reset();
  }
  function r0step(x, sec) { for (var i = 0, n = Math.max(1, Math.round(sec / STEP)); i < n; i++) x.step(sec / n); }

  /* ---------- case 16 D34轮29＋D35轮30项①＋D40轮35项①②：闪烁像素可见——D40 口径改「闪的是箭不是字」双区门：
     闪窗真箭箭体自身 bodyAlpha 两脉冲（syncOverlay 单源）·闪阶段同色影子已删（字闪根因）。
     pin mergeP 逐帧 drawOnce 取 canvas 全屏 getImageData：取 Tpull-red 箭矩形（point+blockLen+HW/2±2·DPR 换算），
     掩掉文字区（文字矩形＝spec.label measureText宽×12px高·居中嵌字位 labelFinalC 单源推算）→
     箭体区 peak(0.75·bodyAlpha=0.25) vs trough(0.8333·bodyAlpha≈1) 差异像素>1000（验箭闪）；
     文字区字形墨像素（离屏同参 fillText alpha≥250 掩码·字恒 alpha1 不透明）差异<50（验字不闪）；
     xfade=0.62(交叉淡化影保留零改)/fly=0.33(飞行中段·错峰) vs trough 全屏差 >1000 照旧（MERGE_FLY=0.6667/FLASH_END=1.0）。
     新增断言：闪窗 FO_SPECS 总拉/总摩 bodyAlpha 采样两 dips（min<0.4 恰两次）·绿合力 spec 无 bodyAlpha·窗外无 bodyAlpha；
     闪阶段 drawBlockArrow 调用计数=0（钩子包裹实调）·交叉淡化段=4（2队×2箭·影保留双证） ---------- */
  function caseFlashPixels(x) {
    x.reset();
    /* D40：构型改对称2成人（case20 同款·D72后 T=900→len=blockLen(900/200,120)=117 线性区不封顶）——总拉箭标签恒 'in' 嵌杆内居中，
       文字矩形＝tw×12 居中嵌字位（labelFinalC）单源推算才成立（旧不对称构型 T≈112·len=56<tw+12→'out' 前挂·推算位错位）；xfade/fly pin 零改照过 */
    x.setMu('red', 0.8); x.setMu('blue', 0.8);
    x.addPerson('red', 'adult'); x.addPerson('red', 'adult');
    x.addPerson('blue', 'adult'); x.addPerson('blue', 'adult');
    x.start();
    for (var i = 0; i < 40 && Math.abs(x.S.v) < 3; i++) x.step(0.1);   // 对称队相持·跑满4s（ramp 0.8s 完成后 T=900 恒定·D72）
    x.setChk('net', true);
    x.freeze();                                        // paused+frozen·mergeP=0
    var cv = document.getElementById('scene');
    var g2 = cv.getContext('2d');
    var DPR = cv.width / x.W;                          // resize 口径 cv.width=round(W×DPR)
    function grab(k) {
      x.S.mergeP = k;                                  // pin（暂停帧无advance推进·drawOnce直读S.mergeP）
      x.drawOnce();
      return g2.getImageData(0, 0, cv.width, cv.height).data;
    }
    function diffCount(a, b) {
      var n = 0;
      for (var p = 0; p < a.length; p += 4) {
        if (Math.abs(a[p] - b[p]) > 2 || Math.abs(a[p + 1] - b[p + 1]) > 2 || Math.abs(a[p + 2] - b[p + 2]) > 2) n++;
      }
      return n;
    }
    var trough = grab(0.8333);                         // 谷（flash ft=0.5·bodyAlpha≈1 真箭原貌）
    var sp = x.foSpecs()['Tpull-red'];                 // trough 帧在册 spec（point/dir/magN/maxLen/label/labelFinalC 单源）
    var peak = grab(0.75);                             // |sin|峰（flash ft=0.25·bodyAlpha=0.25 箭体最浅）
    var dXfade = diffCount(grab(0.62), trough);        // 交叉淡化影淡入（fly末0.15s窗内·fade≈0.44·D40保留零改）
    var dFly = diffCount(grab(0.33), trough);          // 飞行中途（细箭在分散位·错峰飞行）
    /* ----- D40双区门：Tpull-red 箭矩形（箭体区/文字区）peak vs trough ----- */
    var FO = window.ForceOverlay;
    var len = FO.blockLen(sp.magN, sp.maxLen);
    var ux = sp.dir.x / (Math.hypot(sp.dir.x, sp.dir.y) || 1);
    var ax0 = Math.min(sp.point.x, sp.point.x + ux * len), ax1 = Math.max(sp.point.x, sp.point.x + ux * len);
    var rect = {                                        // 箭矩形（HW/2=11＋2 边距·DPR 设备像素·clamp 画布内）
      x0: Math.max(0, Math.floor((ax0 - 4) * DPR)), x1: Math.min(cv.width, Math.ceil((ax1 + 4) * DPR)),
      y0: Math.max(0, Math.floor((sp.point.y - 13) * DPR)), y1: Math.min(cv.height, Math.ceil((sp.point.y + 13) * DPR))
    };
    g2.save(); g2.font = '700 12px "PingFang SC","Microsoft YaHei",sans-serif';   // 与 force-overlay.labelBlock 嵌字同款（core BLOCK_LABEL_FONT 同串）
    var tw = g2.measureText(sp.label).width;
    g2.restore();
    var fc = sp.labelFinalC;
    var hole = {                                        // 文字矩形＝tw×12 居中嵌字位（labelFinalC 单源·DPR 设备像素）
      x0: Math.floor((fc.x - tw / 2) * DPR), x1: Math.ceil((fc.x + tw / 2) * DPR),
      y0: Math.floor((fc.y - 6) * DPR), y1: Math.ceil((fc.y + 6) * DPR)
    };
    var off = document.createElement('canvas');         // 字形墨掩码：离屏同参（同DPR变换/同font/同finalC居中）fillText→alpha≥250＝墨身像素
    off.width = cv.width; off.height = cv.height;
    var oc = off.getContext('2d');
    oc.setTransform(DPR, 0, 0, DPR, 0, 0);
    oc.font = '700 12px "PingFang SC","Microsoft YaHei",sans-serif';
    oc.textAlign = 'center'; oc.textBaseline = 'middle';
    oc.fillStyle = '#000000';
    oc.fillText(sp.label, fc.x, fc.y);
    var ink = oc.getImageData(0, 0, off.width, off.height).data;
    var dBody = 0, dTextInk = 0, inkN = 0;
    for (var yy = rect.y0; yy < rect.y1; yy++) {
      for (var xx = rect.x0; xx < rect.x1; xx++) {
        var p = (yy * cv.width + xx) * 4;
        var inHole = xx >= hole.x0 && xx < hole.x1 && yy >= hole.y0 && yy < hole.y1;
        var isInk = inHole && ink[p + 3] >= 250;
        if (isInk) inkN++;                             // 掩码覆盖数（与diff无关·防离屏空绘假过）
        var isDiff = Math.abs(peak[p] - trough[p]) > 2 || Math.abs(peak[p + 1] - trough[p + 1]) > 2 || Math.abs(peak[p + 2] - trough[p + 2]) > 2;
        if (!isDiff) continue;
        if (!inHole) dBody++;
        else if (isInk) dTextInk++;
      }
    }
    /* ----- D40新增断言：bodyAlpha 两 dips＋绿合力/窗外无 bodyAlpha＋闪阶段 drawBlockArrow=0（钩子）·交叉淡化段=4（影保留） ----- */
    var ids = ['Tpull-red', 'Tfric-red', 'Tpull-blue', 'Tfric-blue'];
    var series = {}; ids.forEach(function (id) { series[id] = []; });
    var netHasBody = false, NS = 60, kFlyBody = null;
    for (var si = 0; si <= NS; si++) {
      var kk = (1.2 + 0.6 * si / NS) / 1.8;             // 闪窗 [MERGE_FLY,MERGE_FLASH_END] 等分采样
      x.S.mergeP = kk; x.drawOnce();
      var sps = x.foSpecs();
      ids.forEach(function (id) { series[id].push(sps[id] ? sps[id].bodyAlpha : null); });
      if (sps['net-red'] && typeof sps['net-red'].bodyAlpha === 'number') netHasBody = true;
      if (sps['net-blue'] && typeof sps['net-blue'].bodyAlpha === 'number') netHasBody = true;
    }
    x.S.mergeP = 0.33; x.drawOnce();                    // 窗外（飞行段）：bodyAlpha 不设
    var spFly = x.foSpecs()['Tpull-red'];
    kFlyBody = spFly ? spFly.bodyAlpha : null;
    var dipsOk = true, dipInfo = [];
    ids.forEach(function (id) {
      var v = series[id], mn = 1, dips = 0;
      for (var j = 0; j < v.length; j++) {
        if (typeof v[j] !== 'number') { dipsOk = false; continue; }
        if (v[j] < mn) mn = v[j];
        if (j > 0 && j < v.length - 1 && v[j] < 0.4 && v[j] <= v[j - 1] && v[j] <= v[j + 1]) dips++;
      }
      if (!(mn < 0.4 && dips === 2)) dipsOk = false;
      dipInfo.push(id + '(min=' + mn.toFixed(3) + '/dips=' + dips + ')');
    });
    var orig = FO.drawBlockArrow, callsFlash = 0, callsXfade = 0;
    FO.drawBlockArrow = function () { callsFlash++; return orig.apply(this, arguments); };
    x.S.mergeP = 0.75; x.drawOnce();                    // 闪阶段：影子已删→计数=0
    x.S.mergeP = 0.9167; x.drawOnce();
    FO.drawBlockArrow = function () { callsXfade++; return orig.apply(this, arguments); };
    x.S.mergeP = 0.62; x.drawOnce();                    // 交叉淡化段：影保留→2队×2箭=4
    FO.drawBlockArrow = orig;
    x.S.mergeP = 0;                                    // 清 pin
    x.freeze();                                        // 解冻复位
    var okZones = dBody > 1000 && dTextInk < 50 && dXfade > 1000 && dFly > 1000 && inkN > 100;
    check('D40闪的是箭不是字·双区像素门（Tpull-red箭矩形掩文字区：箭体区 peak/trough=' + dBody + '>1000·文字区字形墨=' + dTextInk + '<50(墨像素' + inkN + ')·xfade=' + dXfade + '·fly=' + dFly + ' 均>1000）',
      okZones,
      'body_vs_trough=' + dBody + ' textInk_vs_trough=' + dTextInk + ' inkPx=' + inkN + ' xfade_vs_trough=' + dXfade + ' fly_vs_trough=' + dFly
      + ' rect=[' + rect.x0 + ',' + rect.y0 + ',' + rect.x1 + ',' + rect.y1 + '] hole=[' + hole.x0 + ',' + hole.y0 + ',' + hole.x1 + ',' + hole.y1 + '] len=' + len.toFixed(1) + ' labelMode=' + sp.labelMode + ' DPR=' + DPR);
    var okBody = dipsOk && !netHasBody && typeof kFlyBody !== 'number' && callsFlash === 0 && callsXfade === 4;
    check('D40 bodyAlpha两脉冲单源（闪窗总拉/总摩 min<0.4恰两dips·绿合力无bodyAlpha·窗外无bodyAlpha·闪阶段drawBlockArrow=0·交叉淡化段=4影保留）',
      okBody,
      dipInfo.join(' ') + ' netHasBody=' + netHasBody + ' flyBodyAlpha=' + kFlyBody + ' flashCalls=' + callsFlash + ' xfadeCalls=' + callsXfade);
    x.setChk('net', false);
    x.reset();
  }

  /* ---------- case 17 D35轮30项③：pullRamp 单源（开赛向上滚／剪断向下滚）——对称平衡队（netN=0·s≈0·T随坡道从0升到终值）
     (a) start后step0.1：0<T<T终 且 s≈0(<2px) (b) T采样单调增至终值±1 (c) ramp期间 stalemateT===0·RS.stalemate=false
     (d) cut后step0.05：T>0(非瞬零)且单调减·cut+0.6s内T===0·D38轮33项①修订：fRed/fBlue 恒===cutSnap±0.01 且>0（摩擦不归零·旧"f随T滚"废）
     (e) cut衰减期间 retL 仍推进(物理独立) (f) displayForces() ramp中返回当前.round值≠终值 ---------- */
  function casePullRamp(x) {
    x.reset();
    x.setMu('red', 0.8); x.setMu('blue', 0.8);   // 对称平衡队→netN=0·无运动(s≈0)·T 随 ramp 从0升到终值450（D72）
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.start();
    /* (a)＋(f) start后step0.1：0<T<T终 且 s≈0；displayForces 当前.round值 */
    x.step(0.1);
    var Ta = x.S.T, sa = Math.abs(x.S.s);
    var df = x.displayForces();
    /* (b)＋(c) 采样到 ramp 完成：T 单调增·ramp期间 stalemateT===0/RS.stalemate=false（ramping 取 step 后口径） */
    var mono = true, lastT = Ta, gateOk = true;
    for (var i = 0; i < 40; i++) {               // 40×0.05=2.0s（远超 ramp 0.8s 完成）
      x.step(0.05);
      if (x.S.T + 1e-9 < lastT) mono = false;    // 单调增（容浮点微抖）
      lastT = x.S.T;
      var ramping = x.S.rampMode === 'up' || x.S.pullRamp < 1;
      if (ramping && (x.S.stalemateT !== 0 || x.RS.stalemate !== false)) gateOk = false;
    }
    var Tfinal = x.S.T;                          // ramp 完成后稳态 T＝终值
    var okA = Ta > 0 && Ta < Tfinal - 1 && sa < 2;
    var okB = mono && Math.abs(Tfinal - 450) <= 1;
    var okC = gateOk;
    var okF = df.T !== Math.round(Tfinal) && df.T < Math.round(Tfinal) && df.pullRamp < 1;
    /* (d)＋(e) cut → T 非瞬零·单调减·0.6s内归零·retL 独立推进；D38轮33项①：fRed/fBlue 恒===cutSnap±0.01 且>0（摩擦不归零·禁随T滚） */
    x.cutRope();
    x.step(0.05);
    var Tcut1 = x.S.T, ret1 = x.S.cut.retL;
    var csnap = x.cutSnap();                         // D38项①：剪断瞬间摩擦冻结快照（首cut帧懒拍唯一写点）
    var fR0 = x.S.fRed, fB0 = x.S.fBlue;
    var monoDown = true, lastTc = Tcut1, retAdv = true, lastRet = ret1, zeroBy06 = false, fFrozen = true;
    for (var j = 0; j < 12; j++) {               // 12×0.05=0.6s
      x.step(0.05);
      if (x.S.T > lastTc + 1e-9) monoDown = false;
      lastTc = x.S.T;
      if (x.S.cut.retL < lastRet - 1e-9) retAdv = false;
      lastRet = x.S.cut.retL;
      if (x.S.T === 0) zeroBy06 = true;
      if (!csnap || Math.abs(x.S.fRed - csnap.fRed) > 0.01 || Math.abs(x.S.fBlue - csnap.fBlue) > 0.01) fFrozen = false;
    }
    var okD = Tcut1 > 0 && monoDown && zeroBy06 && x.S.T === 0
      && !!csnap && csnap.fRed > 0 && csnap.fBlue > 0 && fFrozen && x.S.fRed > 0 && x.S.fBlue > 0
      && Math.abs(fR0 - csnap.fRed) <= 0.01 && Math.abs(fB0 - csnap.fBlue) <= 0.01;
    var okE = retAdv && x.S.cut.retL > ret1 + 1;
    check('D35 pullRamp单源（开赛滚上0<T<终·s≈0·T单调增至450·ramp期间stalemateT=0/RS.stalemate=false ／ 剪断滚下T非瞬零·单调减·0.6s内归零·retL独立推进·D38 fRed/fBlue恒冻cutSnap>0 ／ displayForces ramp中≠终值）',
      okA && okB && okC && okD && okE && okF,
      'a=' + okA + '(T=' + Ta.toFixed(1) + '/终' + Tfinal.toFixed(1) + ' s=' + sa.toFixed(2) + ')'
      + ' b=' + okB + '(mono=' + mono + ')' + ' c=' + okC
      + ' d=' + okD + '(Tcut=' + Tcut1.toFixed(1) + ' down=' + monoDown + ' zero06=' + zeroBy06
      + ' fR=' + x.S.fRed.toFixed(2) + '/snap=' + (csnap ? csnap.fRed.toFixed(2) : 'null') + ' frozen=' + fFrozen + ')'
      + ' e=' + okE + '(retL=' + x.S.cut.retL.toFixed(1) + '>' + (ret1 + 1).toFixed(1) + ')'
      + ' f=' + okF + '(dfT=' + df.T + '/终' + Math.round(Tfinal) + ' ramp=' + df.pullRamp.toFixed(2) + ')');
    x.reset();
  }

  /* ---------- case 18 D36轮31项①＋②：判胜负瞬间力状态冻结快照 endSnap（win＋draw·cut除外）＋三箭组随人物同滑（固定基准＋S.s）
     (a)不等队run至win→over：step1.0后 S.T===endSnap.T 且 >0·fRed/fBlue/net 同快照±0.01
     (b)三箭组合力标签值＝|snap.T−snap.f对应队|±1（总拉/总摩读S.*自动冻结）
     (c)等μ等队8秒draw→over 同(a)
     (d)reset后 endSnap=null 且 T=0
     (e)cut路径 endSnap恒null 且 T 单调减归零（down ramp照旧·race仍run）
     (f)run中 FO_SPECS['Tpull-red'].point.x − S.s === W*0.25±0.5（蓝0.75同·合并靶同公式零偏移） ---------- */
  function caseEndSnapFreeze(x) {
    var DISP = 200;
    /* (a)＋(b) win分支：不等队（红强蓝弱）run至over→快照冻结（over态再推进1.0s值不动） */
    x.reset();
    x.setMu('red', 1.0); x.setMu('blue', 1.0);
    x.addPerson('red', 'adult'); x.addPerson('red', 'adult');
    x.addPerson('red', 'child'); x.addPerson('red', 'child');
    x.addPerson('blue', 'child');
    x.start();
    var guard = 0;
    while (x.S.race === 'run' && guard < 400) { x.step(0.05); guard++; }   // ≤20s
    var snap = x.endSnap();
    var overWin = x.S.race === 'over' && x.S.winner === 'red' && !!snap;
    x.step(1.0);                                          // over态 computeStaticForces 每帧恢复快照
    var okA = overWin && snap.T > 0 && x.S.T === snap.T
      && Math.abs(x.S.fRed - snap.fRed) <= 0.01 && Math.abs(x.S.fBlue - snap.fBlue) <= 0.01
      && Math.abs(x.S.net - snap.net) <= 0.01;
    check('D36(a) win→over快照冻结（step1.0后 T===endSnap.T>0·fRed/fBlue/net同快照±0.01）', okA,
      'over=' + overWin + ' T=' + x.S.T.toFixed(1) + '/snap=' + (snap ? snap.T.toFixed(1) : 'null')
      + ' fR=' + x.S.fRed.toFixed(2) + '/snap=' + (snap ? snap.fRed.toFixed(2) : '-')
      + ' fB=' + x.S.fBlue.toFixed(2) + '/snap=' + (snap ? snap.fBlue.toFixed(2) : '-')
      + ' net=' + x.S.net.toFixed(2) + '/snap=' + (snap ? snap.net.toFixed(2) : '-'));
    /* (b) 三箭组冻结值（总拉/总摩/合力读S.*自动冻结） */
    x.setChk('net', true); x.drawOnce();
    var sp = x.foSpecs();
    var nR = sp['net-red'], nB = sp['net-blue'];
    var tR = sp['Tpull-red'];
    var okB = !!nR && !!nB && !!tR
      && Math.abs(nR.magN * DISP - Math.abs(snap.T - snap.fRed)) <= 1
      && Math.abs(nB.magN * DISP - Math.abs(snap.T - snap.fBlue)) <= 1
      && Math.abs(tR.magN * DISP - snap.T) <= 1;          // 总拉力箭值同冻
    check('D36(b) 三箭组冻结值（合力=|snap.T−snap.f对应队|±1·总拉=snap.T±1）', okB,
      'netR=' + (nR ? (nR.magN * DISP).toFixed(1) : 'null') + '/|T−fR|=' + (snap ? Math.abs(snap.T - snap.fRed).toFixed(1) : 'null')
      + ' netB=' + (nB ? (nB.magN * DISP).toFixed(1) : 'null') + '/|T−fB|=' + (snap ? Math.abs(snap.T - snap.fBlue).toFixed(1) : 'null')
      + ' pullR=' + (tR ? (tR.magN * DISP).toFixed(1) : 'null') + '/snapT=' + (snap ? snap.T.toFixed(1) : 'null'));
    x.setChk('net', false);
    /* (c) draw分支：等μ等队相持8秒→over 同冻结 */
    x.reset();
    x.setMu('red', 0.77); x.setMu('blue', 0.77);
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.start();
    guard = 0;
    while (x.S.race === 'run' && guard < 400) { x.step(0.05); guard++; }   // ≤20s（ramp0.8＋相持8）
    var snapD = x.endSnap();
    x.step(1.0);
    var okC = x.S.race === 'over' && x.S.winner === 'draw' && !!snapD && snapD.T > 0
      && x.S.T === snapD.T
      && Math.abs(x.S.fRed - snapD.fRed) <= 0.01 && Math.abs(x.S.fBlue - snapD.fBlue) <= 0.01
      && Math.abs(x.S.net - snapD.net) <= 0.01;
    check('D36(c) 等μ等队8秒draw→over同冻结（T/f/net同快照±0.01）', okC,
      'race=' + x.S.race + ' winner=' + x.S.winner + ' T=' + x.S.T.toFixed(1) + '/snap=' + (snapD ? snapD.T.toFixed(1) : 'null')
      + ' fR=' + x.S.fRed.toFixed(2) + ' fB=' + x.S.fBlue.toFixed(2) + ' net=' + x.S.net.toFixed(2));
    /* (d) reset后清快照·T归0 */
    x.reset();
    var okD = x.endSnap() === null && x.S.T === 0;
    check('D36(d) reset后 endSnap=null 且 T=0', okD, 'snap=' + x.endSnap() + ' T=' + x.S.T);
    /* (e) cut路径：不拍快照 endSnap恒null·T随down ramp单调减归零·race仍run（蔡总09:22口径保留） */
    x.reset();
    x.setMu('red', 0.8); x.setMu('blue', 0.8);
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.start(); x.step(1.0);                               // ramp完成 T=450（D72）
    x.cutRope();
    var monoDown = true, lastT = x.S.T, snapNull = x.endSnap() === null;
    for (var i = 0; i < 14; i++) {                        // 0.7s > down ramp 0.5s
      x.step(0.05);
      if (x.S.T > lastT + 1e-9) monoDown = false;
      lastT = x.S.T;
      if (x.endSnap() !== null) snapNull = false;
    }
    var okE = snapNull && monoDown && x.S.T === 0 && x.S.race === 'run';
    check('D36(e) cut路径 endSnap恒null·T单调减归零（down ramp照旧·race仍run）', okE,
      'snapNull=' + snapNull + ' monoDown=' + monoDown + ' T=' + x.S.T + ' race=' + x.S.race);
    /* (f) run中三箭组随人物同滑：Tpull.point.x − S.s = teamFixedX（W×0.25/0.75±0.5）·mergeTargetX同公式 */
    x.reset();
    x.setMu('red', 1.0); x.setMu('blue', 0.3);
    x.addPerson('red', 'adult'); x.addPerson('red', 'child');
    x.addPerson('blue', 'child'); x.addPerson('blue', 'child');
    x.setChk('net', true);
    x.start(); x.step(0.5);                               // run中行军（S.s已非0）
    x.drawOnce();
    var spf = x.foSpecs();
    var tpR = spf['Tpull-red'], tpB = spf['Tpull-blue'];
    var okF = x.S.race === 'run' && !!tpR && !!tpB
      && Math.abs((tpR.point.x - x.S.s) - x.W * 0.25) <= 0.5
      && Math.abs((tpB.point.x - x.S.s) - x.W * 0.75) <= 0.5
      && Math.abs(x.mergeTargetX('red') - tpR.point.x) < 1e-9
      && Math.abs(x.mergeTargetX('blue') - tpB.point.x) < 1e-9;
    check('D36(f) run中 Tpull.x−S.s=W×0.25/0.75±0.5（蓝同·合并靶同公式零偏移）', okF,
      's=' + x.S.s.toFixed(2) + ' tpR.x=' + (tpR ? tpR.point.x.toFixed(1) : 'null') + '/W·.25+s=' + (x.W * 0.25 + x.S.s).toFixed(1)
      + ' tpB.x=' + (tpB ? tpB.point.x.toFixed(1) : 'null') + '/W·.75+s=' + (x.W * 0.75 + x.S.s).toFixed(1));
    x.setChk('net', false);
    x.reset();
  }

  /* ---------- case 19 D36轮31项③：动力卡内挪＋窝卡让位（双视口1280/1024·worst-case 4成人μ1.2满拉力长文案）——
     红卡左缘−(poolRed.x+poolRed.w)≥8 且 (poolBlue.x)−蓝卡右缘≥8；cardGeom.w≤zoneW（窄屏自动缩卡恒不叠）；driveCardPos=cardGeom单源 ---------- */
  function withCanvasWidth(wPx, fn) {
    /* 双视口helper：临时强制canvas宽＋window resize（core resize/layout全量重算·probe-s1 viewports双视口电池同口径）→跑fn→恢复原宽再resize */
    var cv = document.getElementById('scene');
    var old = cv.style.width;
    cv.style.width = wPx + 'px';
    window.dispatchEvent(new Event('resize'));
    try { return fn(); }
    finally { cv.style.width = old; window.dispatchEvent(new Event('resize')); }
  }
  function caseCardZone(x) {
    [1280, 1024].forEach(function (vw) {
      var o = withCanvasWidth(vw, function () {
        x.reset();
        x.setMu('red', 1.2); x.setMu('blue', 1.2);
        for (var i = 0; i < 4; i++) { x.addPerson('red', 'adult'); x.addPerson('blue', 'adult'); }
        x.start(); x.step(1.0);                           // 过ramp f=1800N 长文案（worst-case卡宽·D72）
        var gR = x.cardGeom('red'), gB = x.cardGeom('blue');
        var dR = x.driveCardPos('red'), dB = x.driveCardPos('blue');
        return {
          W: x.W, gR: gR, gB: gB,
          gapR: (gR.x - gR.w / 2) - (x.L.poolRed.x + x.L.poolRed.w),
          gapB: x.L.poolBlue.x - (gB.x + gB.w / 2),
          zoneOk: gR.w <= gR.zoneW + 1e-6 && gB.w <= gB.zoneW + 1e-6,
          sameSrc: dR.x === gR.x && dR.w === gR.w && dR.scale === gR.scale && dB.x === gB.x && dB.w === gB.w
        };
      });
      var ok = o.gapR >= 8 && o.gapB >= 8 && o.zoneOk && o.sameSrc;
      check('D36动力卡窝卡让位@' + vw + '（红卡左缘−poolRed右缘≥8·poolBlue左缘−蓝卡右缘≥8·cardW≤zoneW·driveCardPos=cardGeom单源）',
        ok,
        'W=' + o.W + ' gapR=' + o.gapR.toFixed(1) + ' gapB=' + o.gapB.toFixed(1)
        + ' wR=' + o.gR.w.toFixed(1) + '/zoneR=' + o.gR.zoneW.toFixed(1)
        + ' wB=' + o.gB.w.toFixed(1) + '/zoneB=' + o.gB.zoneW.toFixed(1)
        + ' zoneOk=' + o.zoneOk + ' sameSrc=' + o.sameSrc);
    });
    x.reset();
  }

  /* ---------- case 20 D37轮32项①②：三箭组标签位置模式一次定死＋幕布揭示（对称2成人队→D72目标len=blockLen(900/200,120)=117→Tpull/Tfric 'in'·net 'out'）
     (a) up-ramp 且目标在内：采样全程 mode==='in' 无一帧 'out'（旧逐帧判会先 'out' 后 'in' 瞬跳）
     (b) up 期间 clipLen 单调不减且确从0增（幕布拉开）
     (c) ramp 完成帧 finalCx===当前在册箭中心±0.5（finalLen==curLen→居中嵌字终态不变）
     (d) down-ramp：mode 锁存恒定(='in')＋clipLen 单调不增（幕布合拢）
     (e) idle reset 后三箭 mode==='out'（0N 短桩前挂/上挂照旧） ---------- */
  function caseLabelCurtain(x) {
    var FO = window.ForceOverlay;
    x.reset();
    x.setMu('red', 0.8); x.setMu('blue', 0.8);            // 对称2成人→非滑 D=teamPull=900→T=f=900→len=117('in'·D72)；net=0('out')
    x.addPerson('red', 'adult'); x.addPerson('red', 'adult');
    x.addPerson('blue', 'adult'); x.addPerson('blue', 'adult');
    x.setChk('net', true);
    x.start();
    /* (a)+(b) up-ramp 采样：Tpull-red mode 恒 'in'（无一帧 'out'）·clipLen 单调不减且确增 */
    var allIn = true, sawUp = false, monoUp = true, clipGrew = false, lastClip = -1;
    for (var i = 0; i < 40; i++) {                         // 40×0.05=2.0s（>> ramp 0.8s）
      x.step(0.05);
      var lm = x.labelModes()['Tpull-red'];
      if (!lm) { allIn = false; continue; }
      if (x.S.rampMode === 'up') { sawUp = true; if (lm.mode !== 'in') allIn = false; }
      if (lm.clipLen < lastClip - 1e-9) monoUp = false;
      if (lm.clipLen > lastClip + 1e-9) clipGrew = true;
      lastClip = lm.clipLen;
    }
    var okA = sawUp && allIn;
    var okB = monoUp && clipGrew;
    /* (c) ramp 完成帧：finalCx === 当前在册箭中心（finalLen==curLen→居中嵌字终态不变） */
    x.drawOnce();
    var spec = x.foSpecs()['Tpull-red'];
    var lenC = FO.blockLen(spec.magN, spec.maxLen);
    var uxC = spec.dir.x / (Math.hypot(spec.dir.x, spec.dir.y) || 1);
    var centerCx = spec.point.x + (spec.offset ? spec.offset.x : 0) + uxC * lenC / 2;
    var lmC = x.labelModes()['Tpull-red'];
    var okC = !!spec && x.S.rampMode === null && x.S.pullRamp === 1 && Math.abs(lmC.finalCx - centerCx) <= 0.5;
    /* (d) down-ramp：cut→mode 锁存恒 'in'＋clipLen 单调不增（幕布合拢） */
    x.cutRope();
    var latchMode = x.labelModes()['Tpull-red'].mode;
    var modeConst = true, monoDown = true, lastClipD = 1e9;
    for (var j = 0; j < 12; j++) {                          // 12×0.05=0.6s（> down ramp 0.5s）
      x.step(0.05);
      var lmd = x.labelModes()['Tpull-red'];
      if (x.S.rampMode === 'down' && lmd.mode !== latchMode) modeConst = false;
      if (lmd.clipLen > lastClipD + 1e-9) monoDown = false;
      lastClipD = lmd.clipLen;
    }
    var okD = latchMode === 'in' && modeConst && monoDown;
    /* (e) idle reset 后三箭 mode==='out'（0N 短桩） */
    x.reset(); x.setChk('net', true); x.step(0.01);
    var lme = x.labelModes();
    var okE = ['Tpull-red', 'Tfric-red', 'net-red', 'Tpull-blue', 'Tfric-blue', 'net-blue']
      .every(function (id) { return lme[id] && lme[id].mode === 'out'; });
    check('D37 标签位置模式一次定死＋幕布揭示（up全程in无一帧out·clipLen单调增·完成帧finalCx=中心±0.5·down锁存恒in+clipLen单调减·idle全out）',
      okA && okB && okC && okD && okE,
      'a=' + okA + '(sawUp=' + sawUp + '/allIn=' + allIn + ')'
      + ' b=' + okB + '(mono=' + monoUp + '/grew=' + clipGrew + '/last=' + lastClip.toFixed(1) + ')'
      + ' c=' + okC + '(finalCx=' + lmC.finalCx.toFixed(1) + '/center=' + centerCx.toFixed(1) + '/ramp=' + x.S.rampMode + ',' + x.S.pullRamp + ')'
      + ' d=' + okD + '(latch=' + latchMode + '/const=' + modeConst + '/monoDown=' + monoDown + ')'
      + ' e=' + okE);
    x.setChk('net', false);
    x.reset();
  }

  /* ---------- case 21 D38轮33项①：剪断瞬间拍 cutSnap——摩擦冻结（不归零）、拉力随 down 坡道滚减、合力自动翻向 dirOut（零新增动画码）
     (a) cut+0.05s：fRed===cutSnap.fRed±0.01 且>0、T>0（非瞬零）·snap=剪前真实态
     (b) cut 步进1.0s：fRed/fBlue 恒定±0.01（全程冻·>0）、T 单调减至0
     (c) T<f−1 后 FO_SPECS 合力 dir===dirOut（红−1/蓝+1·朝本队外＝与后仰/后退同向自洽）且 magN≈|T−f|/DISP±0.5
     (d) cut 中 setPaused(true) 步进0.3s：fRed/fBlue 仍===snap±0.01（computeStaticForces cut 闸生效·禁被 F_eff 重算覆盖）
     (e) startOrRematch 后：cutSnap===null·cut.on=false·race=idle 且 fRed 回静态口径（idle ramp=0→0N·≠snap） ---------- */
  function caseCutFrictionFreeze(x) {
    var DISP = 200;
    x.reset();
    x.setMu('red', 0.8); x.setMu('blue', 0.8);   // 对称平衡队（成人1v1）→netN=0·s≈0·剪前稳态 T=f=450（D72）
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.start();
    var guard = 0;
    while (x.S.pullRamp < 1 && guard < 100) { x.step(0.05); guard++; }   // up 坡道走完（≤5s）→剪前真实稳态
    var preF = x.S.fRed, preT = x.S.T;
    x.cutRope();
    /* (a) cut+0.05s：懒拍已落（覆写前·首cut帧 S.* 持上一run帧值）→f 冻、T 仍>0 */
    x.step(0.05);
    var snap = x.cutSnap();
    var okA = !!snap && snap.fRed > 0 && x.S.T > 0
      && Math.abs(x.S.fRed - snap.fRed) <= 0.01
      && Math.abs(snap.fRed - preF) <= 0.01 && Math.abs(snap.T - preT) <= 0.01;
    check('D38(a) cut+0.05s 摩擦冻结快照（fRed===cutSnap.fRed±0.01且>0·T>0·snap=剪前真实态）', okA,
      'snap=' + (snap ? 'fR' + snap.fRed.toFixed(2) + '/fB' + snap.fBlue.toFixed(2) + '/T' + snap.T.toFixed(2) : 'null')
      + ' fRed=' + x.S.fRed.toFixed(2) + ' T=' + x.S.T.toFixed(2)
      + ' 剪前fR=' + preF.toFixed(2) + '/T=' + preT.toFixed(2));
    /* (b) cut 步进1.0s：f 恒定冻结·T 单调减（down 坡道0.5s→0） */
    var fConst = true, monoT = true, lastT = x.S.T;
    for (var i = 0; i < 20; i++) {                 // 20×0.05=1.0s
      x.step(0.05);
      if (Math.abs(x.S.fRed - snap.fRed) > 0.01 || Math.abs(x.S.fBlue - snap.fBlue) > 0.01) fConst = false;
      if (x.S.T > lastT + 1e-9) monoT = false;
      lastT = x.S.T;
    }
    var okB = fConst && monoT && x.S.fRed > 0 && x.S.fBlue > 0 && x.S.T === 0;
    check('D38(b) cut步进1.0s（fRed/fBlue恒定±0.01且>0·T单调减至0）', okB,
      'fConst=' + fConst + '(fR=' + x.S.fRed.toFixed(2) + '/snap=' + snap.fRed.toFixed(2)
      + ' fB=' + x.S.fBlue.toFixed(2) + '/snap=' + snap.fBlue.toFixed(2) + ')'
      + ' monoT=' + monoT + ' Tend=' + x.S.T.toFixed(2));
    /* (c) T<f−1 → triDescs 既有派生自动翻向：合力 dir=dirOut（红−1朝左外/蓝+1朝右外）·magN=|T−f|/DISP */
    x.setChk('net', true); x.drawOnce();
    var sp = x.foSpecs();
    var nR = sp['net-red'], nB = sp['net-blue'];
    var expR = Math.abs(x.S.T - x.S.fRed) / DISP, expB = Math.abs(x.S.T - x.S.fBlue) / DISP;
    var flipped = x.S.T < x.S.fRed - 1;
    var okC = flipped && !!nR && !!nB && nR.dir.x === -1 && nB.dir.x === 1 && nR.magN > 0
      && Math.abs(nR.magN - expR) <= 0.5 && Math.abs(nB.magN - expB) <= 0.5;
    check('D38(c) T<f−1后合力自动翻向dirOut（红dir.x=−1/蓝=+1·magN≈|T−f|/DISP±0.5·零新增动画码）', okC,
      'flipped=' + flipped + '(T=' + x.S.T.toFixed(2) + '<f−1=' + (x.S.fRed - 1).toFixed(2) + ')'
      + ' dirR=' + (nR ? nR.dir.x : 'null') + '/dirB=' + (nB ? nB.dir.x : 'null')
      + ' magR=' + (nR ? nR.magN.toFixed(3) : 'null') + '/exp=' + expR.toFixed(3)
      + ' magB=' + (nB ? nB.magN.toFixed(3) : 'null') + '/exp=' + expB.toFixed(3));
    /* (d) cut 中定格暂停 0.3s：摩擦仍冻（cut 闸·暂停帧亦不被静态 F_eff 重算覆盖） */
    x.freeze();                                    // setPaused(true)（run中 S.frozen 镜像 paused）
    var pausedOn = x.S.paused === true;
    x.step(0.3);
    var okD = pausedOn && x.S.cut.on && x.S.fRed > 0
      && Math.abs(x.S.fRed - snap.fRed) <= 0.01 && Math.abs(x.S.fBlue - snap.fBlue) <= 0.01;
    check('D38(d) cut中定格暂停0.3s（fRed/fBlue仍===snap±0.01且>0·定格闸生效）', okD,
      'paused=' + pausedOn + ' cut=' + x.S.cut.on
      + ' fR=' + x.S.fRed.toFixed(2) + '/snap=' + snap.fRed.toFixed(2)
      + ' fB=' + x.S.fBlue.toFixed(2) + '/snap=' + snap.fBlue.toFixed(2));
    x.freeze();                                    // 继续（恢复非暂停）
    x.setChk('net', false);
    /* (e) startOrRematch（cut态→软重置 resetAll(false)）：cutSnap 清 null·f 回静态口径（idle ramp=0→0N） */
    x.startOrRematch();
    var cleared = x.cutSnap() === null && x.S.cut.on === false && x.S.race === 'idle';
    x.step(0.05);                                  // idle 帧 computeStaticForces（cut 闸失效→静态口径重算）
    var okE = cleared && x.S.fRed !== snap.fRed
      && Math.abs(x.S.fRed) <= 0.01 && Math.abs(x.S.fBlue) <= 0.01;
    check('D38(e) startOrRematch后（cutSnap===null·cut.on=false·race=idle·fRed回静态口径0N≠snap）', okE,
      'cleared=' + cleared + '(cutSnap=' + x.cutSnap() + '/cut=' + x.S.cut.on + '/race=' + x.S.race + ')'
      + ' fR=' + x.S.fRed.toFixed(2) + '/snap=' + snap.fRed.toFixed(2));
    x.reset();
  }

  /* ---------- case 22 D39轮34项①②：控制栏单行硬规则＋fitZone梯队＋图层让位（四视口 390/768/1024/1280）
     承载＝子 iframe 真视口（页内媒体档按 iframe 视口宽生效·与真机同口径；withCanvasWidth 只改 canvas 宽不改媒体档→此处不复用）：
     (a) zone 单行＝子元素 rect.top 30px 分桶唯一 且 offsetHeight≤96
     (b) 无横溢 zone.scrollWidth ≤ clientWidth+1
     (c) 窝卡两 rect 底缘 ≤ zone.getBoundingClientRect().top − 4（canvas 坐标＋canvas rect.top 换页坐标）
     (d) chk-panel 在视口内 且与 #netline rect 零交
     (e) 1280 档 btn-full 文字='全屏'（非⛶）且两μ读数盒可见＝桌面零退化
     idle 与 run（剪绳钮显·蔡总截图两行现场）两态各核一遍 ---------- */
  function childViewport(vw, vh, fn) {
    return new Promise(function (resolve) {
      var ifr = document.createElement('iframe');
      ifr.setAttribute('aria-hidden', 'true');
      ifr.style.cssText = 'position:fixed;left:0;top:0;width:' + vw + 'px;height:' + vh + 'px;border:0;visibility:hidden;pointer-events:none;z-index:-1';
      var done = false;
      function finish(out) { if (done) return; done = true; try { ifr.parentNode.removeChild(ifr); } catch (e) {} resolve(out); }
      ifr.onload = function () {
        var t0 = Date.now();
        (function wait() {
          var w = ifr.contentWindow, x2 = w && w.__exp2;
          if (x2) { setTimeout(function () { try { finish(fn(w, x2)); } catch (e) { finish({ fatal: '异常: ' + (e && e.message) }); } }, 300); return; }
          if (Date.now() - t0 > 30000) { finish({ fatal: 'iframe 内 __exp2 未就绪' }); return; }
          setTimeout(wait, 100);
        })();
      };
      ifr.src = location.pathname + '?embed=1';
      document.body.appendChild(ifr);
      setTimeout(function () { finish({ fatal: 'iframe 加载超时' }); }, 45000);
    });
  }
  function zoneFitSample(w, x2) {
    var d = w.document;
    var z = d.querySelector('.zone'), zr = z.getBoundingClientRect();
    var tops = {};
    Array.prototype.forEach.call(z.children, function (g) {
      var r = g.getBoundingClientRect();
      if (!r.width && !r.height) return;
      tops[Math.round((r.top - zr.top) / 30)] = 1;
    });
    var cvTop = d.getElementById('scene').getBoundingClientRect().top;
    var poolBot = ['poolRed', 'poolBlue'].map(function (k) { var p = x2.L[k]; return p ? cvTop + p.y + p.h : NaN; });
    var chk = d.querySelector('.chk-panel').getBoundingClientRect();
    var nl = d.getElementById('netline').getBoundingClientRect();
    return {
      rows: Object.keys(tops).length, h: z.offsetHeight,
      single: Object.keys(tops).length === 1 && z.offsetHeight <= 96,
      noOver: z.scrollWidth <= z.clientWidth + 1, sw: z.scrollWidth, cw: z.clientWidth,
      poolOk: poolBot.every(function (b) { return b <= zr.top - 4; }), poolBot: poolBot, zoneTop: zr.top,
      panelIn: chk.top >= -0.5 && chk.bottom <= w.innerHeight + 0.5 && chk.left >= -0.5 && chk.right <= w.innerWidth + 0.5,
      panelFree: !(chk.left < nl.right && nl.left < chk.right && chk.top < nl.bottom && nl.top < chk.bottom),
      rectTxt: 'chk[' + [chk.left, chk.top, chk.right, chk.bottom].map(Math.round).join(',') + ']/nl[' + [nl.left, nl.top, nl.right, nl.bottom].map(Math.round).join(',') + ']',
      chk: chk, nl: nl
    };
  }
  async function caseZoneFit(x) {
    var VPS = [[390, 844], [768, 1024], [1024, 768], [1280, 720]];
    for (var i = 0; i < VPS.length; i++) {
      var vw = VPS[i][0], vh = VPS[i][1];
      var r = await childViewport(vw, vh, function (w, x2) {
        var out = { st: [] };
        x2.reset();
        out.st.push({ name: 'idle', s: zoneFitSample(w, x2) });
        x2.setMu('red', 1.2); x2.setMu('blue', 1.2);            // worst-case：满μ长文案＋剪绳钮出现
        x2.addPerson('red', 'adult'); x2.addPerson('red', 'child');
        x2.addPerson('blue', 'adult'); x2.addPerson('blue', 'child');
        x2.start(); x2.step(1.0);
        out.st.push({ name: 'run', s: zoneFitSample(w, x2) });
        var bf = w.document.getElementById('btn-full');
        out.fullText = bf ? bf.textContent : '';
        out.fullIcon = !!x2.S.fullIcon;
        out.roVis = ['ro-mu-red', 'ro-mu-blue'].map(function (id) {
          var e = w.document.getElementById(id); return !!e && e.getBoundingClientRect().width > 0;
        });
        out.lblVis = (function () { var n = 0; Array.prototype.forEach.call(w.document.querySelectorAll('.zone .zlabel'), function (e) { if (e.getBoundingClientRect().width > 0) n++; }); return n; })();
        x2.reset();
        return out;
      });
      if (r.fatal) { check('D39 case22 控制栏单行/让位@' + vw, false, r.fatal); continue; }
      var a = r.st.every(function (t) { return t.s.single; });
      var b = r.st.every(function (t) { return t.s.noOver; });
      var c = r.st.every(function (t) { return t.s.poolOk; });
      var dd = r.st.every(function (t) { return t.s.panelIn && t.s.panelFree; });
      var eOk = vw !== 1280 || (r.fullText === '全屏' && r.fullIcon === false && r.roVis[0] && r.roVis[1] && r.lblVis >= 4);
      check('D39 case22 控制栏单行/无横溢/窝卡让位/面板零交@' + vw + '×' + vh + (vw === 1280 ? '＋桌面零退化' : ''),
        a && b && c && dd && eOk,
        r.st.map(function (t) {
          return t.name + '[a rows=' + t.s.rows + '/h=' + t.s.h + ' b sw=' + t.s.sw + '/cw=' + t.s.cw
            + ' c 窝卡底=' + t.s.poolBot.map(function (v) { return v.toFixed(0); }).join(',') + '/zone顶=' + t.s.zoneTop.toFixed(0)
            + ' d in=' + t.s.panelIn + '/free=' + t.s.panelFree + ' ' + t.s.rectTxt + ']';
        }).join(' ') + ' e(仅1280核)=' + eOk + '(btn-full="' + r.fullText + '" icon=' + r.fullIcon + ' 读数盒=' + r.roVis.join(',') + ' 组标签可见=' + r.lblVis + ')');
    }
  }

  /* ---------- case 24 D41轮36项②③：全屏失败显因 fs-toast（两页同口径·三断言）
     (a) stub 标准API＝Promise.reject(TEST-DENY)→真实click btn-full→#fs-toast 可见且 textContent 含 TEST-DENY→恢复stub
     (b) stub 标准API＝undefined＋webkitRequestFullscreen＝spy→click→spy调用1次且无toast（webkit兜底命中不误报）
     (c) 读码双证：handler 含 catch 与 webkit 分支（requestFullscreen/webkitRequestFullscreen/webkitExitFullscreen/fullscreenerror） ---------- */
  async function caseFsToast() {
    var d = document, el = d.documentElement;
    var btn = d.getElementById('btn-full'), toast = d.getElementById('fs-toast');
    check('D41 case24 fs-toast/btn-full 元素在位', !!btn && !!toast, 'btn=' + !!btn + ' toast=' + !!toast);
    if (!btn || !toast) return;
    /* 可见判定＝.show 类（无头虚拟时间下 opacity 过渡不走帧·computed opacity 恒0＝环境伪影；.show→opacity 规则由(c)读码双证） */
    function shown() { return toast.classList.contains('show'); }
    function clearToast() { toast.classList.remove('show'); toast.textContent = ''; }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    /* (a) 标准API拒绝→toast显因 */
    el.requestFullscreen = function () { return Promise.reject(new Error('TEST-DENY')); };
    clearToast();
    btn.click();
    await wait(700);
    var aOk = shown() && /TEST-DENY/.test(toast.textContent);
    check('D41 case24(a) requestFullscreen拒绝→toast可见＋显因TEST-DENY', aOk, 'shown=' + shown() + ' text="' + toast.textContent + '"');
    delete el.requestFullscreen;                                   // 恢复原型标准API
    /* (b) 无标准API→webkit兜底调用一次且无toast */
    var calls = 0;
    el.requestFullscreen = undefined;                              // own属性遮蔽原型＝「无标准API」现场（iOS Edge=WebKit）
    el.webkitRequestFullscreen = function () { calls++; };
    clearToast();
    btn.click();
    await wait(700);
    var bOk = calls === 1 && !shown();
    check('D41 case24(b) 无标准API→webkit兜底调用1次且无toast', bOk, 'calls=' + calls + '(须1) shown=' + shown() + '(须false)');
    delete el.requestFullscreen; delete el.webkitRequestFullscreen;
    clearToast();
    /* (c) 读码双证：catch＋webkit分支＋fullscreenerror 监听＋toast CSS .show 规则＋textContent 写入（禁innerHTML） */
    var src = '', htm = '';
    try { src = await (await fetch('exp-tug-core.js')).text(); } catch (e) { src = ''; }
    try { htm = await (await fetch('exp-tug.html')).text(); } catch (e) { htm = ''; }
    var cOk = /p\.catch\(showFsToast\)/.test(src) && /q\.catch\(showFsToast\)/.test(src) &&
      /webkitRequestFullscreen/.test(src) && /webkitExitFullscreen/.test(src) &&
      /addEventListener\('fullscreenerror', showFsToast\)/.test(src) &&
      /showHint\('全屏不可用：'/.test(src) &&
      /#fs-toast\.show\{opacity/.test(htm) && /pointer-events:none/.test(htm);
    check('D41 case24(c) 读码：handler含catch＋webkit分支＋fullscreenerror＋toastCSS', cOk,
      'p.catch=' + /p\.catch\(showFsToast\)/.test(src) + ' q.catch=' + /q\.catch\(showFsToast\)/.test(src) +
      ' webkitReq=' + /webkitRequestFullscreen/.test(src) + ' webkitExit=' + /webkitExitFullscreen/.test(src) +
      ' fserror=' + /addEventListener\('fullscreenerror', showFsToast\)/.test(src) +
      ' css.show=' + /#fs-toast\.show\{opacity/.test(htm));
  }

  /* ---------- case 26 D43轮38 丝滑手感包（P1 加载遮罩／P2 微过渡／P3 提示生命周期单源／P7 拖拽视觉 lerp·与 c8_s1 同口径） ---------- */
  async function caseSilk(x) {
    function check2(name, ok, detail) { check(name, ok, detail); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    var cv = document.getElementById('scene');
    var htm = '';
    try { htm = await (await fetch('exp-tug.html')).text(); } catch (e) { htm = ''; }
    /* (a) P1 加载遮罩：已移除＋画布中心命中栈含 canvas（遮罩不再吃事件·语音启动层 z80 覆盖中心＝既有设计，故用命中栈而非单点命中）＋CSS .35s/.off 规则 */
    var r0 = cv.getBoundingClientRect();
    var cx = Math.round(r0.left + r0.width / 2), cy = Math.round(r0.top + r0.height / 2);
    var stack = document.elementsFromPoint(cx, cy);
    var mask = document.getElementById('boot-mask');
    var cssFade = /#boot-mask\{[^}]*transition:opacity \.35s/.test(htm);
    var cssOff = /#boot-mask\.off\{opacity:0;pointer-events:none\}/.test(htm);
    check2('silk-boot-mask', 'D43 case26(a) P1 遮罩淡出后已移除＋画布中心命中栈含canvas＋CSS .35s/.off',
      !mask && stack.indexOf(cv) >= 0 && cssFade && cssOff,
      'mask在DOM=' + !!mask + ' 栈顶=' + (stack[0] ? (stack[0].id || stack[0].className || stack[0].tagName) : 'null')
      + ' 含canvas=' + (stack.indexOf(cv) >= 0) + ' css.35s=' + cssFade + ' css.off=' + cssOff);
    /* (b) P2 微过渡：btn-reset computed transition 含 background-color .12s＋按下 scale(.97) 规则在位＋字幕文本层仍歌词自有 .15s（未被覆盖）＋选择器禁表 0 命中 */
    var bReset = document.getElementById('btn-reset');
    var trB = bReset ? (getComputedStyle(bReset).transition || '') : '';
    var capT = document.querySelector('.gvb-caption .guide-caption-text');
    var trC = capT ? (getComputedStyle(capT).transition || '') : '';
    var mSel = htm.match(/([^\n{}]*)\{transition:background-color \.12s,opacity \.12s,transform \.12s\}/);
    var selClean = !!mSel && !/guide-caption|gvb-|fs-toast|boot-mask/.test(mSel[1]);
    var actRule = /button:active\{transform:scale\(\.97\)\}/.test(htm);
    check2('silk-micro-transition', 'D43 case26(b) P2 btn-reset过渡含background-color .12s＋字幕层仍.15s未被覆盖＋选择器禁表0命中',
      /background-color/.test(trB) && /0?\.12s/.test(trB) && actRule && !!capT && /opacity/.test(trC) && /0?\.15s/.test(trC) && !/0?\.12s/.test(trC) && selClean,
      'btn.transition="' + trB + '" 字幕.transition="' + trC + '" active规则=' + actRule + ' 选择器="' + (mSel ? mSel[1].trim() : 'null') + '" 禁表洁净=' + selClean);    /* (c) P3 提示生命周期单源：showHint('T') 立即可见；3.4s 后 opacity=0 且 textContent===''（淡出末清空防残影复闪） */
    var toast = document.getElementById('fs-toast');
    if (!x.showHint || !toast) {
      check2('silk-hint-lifecycle', 'D43 case26(c) P3 showHint单源（立即显→3.4s后 opacity0＋textContent清空）', false,
        'showHint=' + !!x.showHint + ' #fs-toast=' + !!toast);
    } else {
      toast.classList.remove('show'); toast.textContent = '';
      x.showHint('T');
      var imm = toast.classList.contains('show') && toast.textContent === 'T';
      await wait(3400);
      var op = parseFloat(getComputedStyle(toast).opacity);
      check2('silk-hint-lifecycle', 'D43 case26(c) P3 showHint单源（立即显→3.4s后 opacity0＋textContent清空）',
        imm && !toast.classList.contains('show') && toast.textContent === '' && op < 0.01,
        '立即可见=' + imm + ' 3.4s后 show=' + toast.classList.contains('show') + ' opacity=' + op + ' text="' + toast.textContent + '"');
    }    /* (d) P7 拖拽视觉 lerp：合成快跳拖池示例（斜下 30px＝远离绳锚不触磁吸）→跳后即时 |vis−logic|>2px·停 300ms 后 <2px·逻辑位恰＝指针位（磁吸/落槽判定零改）·grabbing 光标
       stub setPointerCapture＝合成 pointerId 无活动指针会抛 NotFoundError（core 接线零碰） */
    if (!x.dragVisualPos) {
      check2('silk-drag-lerp', 'D43 case26(d) P7 拖拽视觉lerp（快跳后>2px·停300ms<2px·逻辑位＝指针位·grabbing）', false, 'dragVisualPos 未导出');
    } else {
      x.reset();
      await frames(2);
      var sr = x.poolSampleRects('red').adult;
      var p0 = { x: sr.x, y: sr.y - sr.h * 0.5 };
      var p1 = { x: p0.x + 18, y: p0.y + 24 };                               // 30px 快跳（斜下远离绳锚·250ms 内 e^-3≈5% 残差＝1.5px<2px 阈）
      var rect = cv.getBoundingClientRect();
      function pev(t, p) { return new PointerEvent(t, { clientX: rect.left + p.x, clientY: rect.top + p.y, pointerId: 7, bubbles: true, cancelable: true }); }
      var oCap = cv.setPointerCapture, oRel = cv.releasePointerCapture;
      cv.setPointerCapture = function () {}; cv.releasePointerCapture = function () {};
      var grabbed = false, gap1 = -1, gap2 = -1, logicOk = false, cursorGrab = '', snapSlot = -9;
      try {
        cv.dispatchEvent(pev('pointerdown', p0));
        grabbed = !!x.S.drag && x.S.ps.mode === 'drag';
        await frames(1);                                                     // 抓起帧＝残影播种在抓起位（真人手势同序）
        cv.dispatchEvent(pev('pointermove', p1));
        cursorGrab = cv.style.cursor;
        await frames(1);
        var v1 = x.dragVisualPos();
        gap1 = v1 ? Math.hypot(v1.x - v1.lx, v1.y - v1.ly) : -1;
        await wait(300);
        var v2 = x.dragVisualPos();
        gap2 = v2 ? Math.hypot(v2.x - v2.lx, v2.y - v2.ly) : 0;
        logicOk = !!v2 && Math.abs(v2.lx - p1.x) < 0.5 && Math.abs(v2.ly - p1.y) < 0.5;
        snapSlot = x.S.drag ? x.S.drag.snapSlot : -9;
        cv.dispatchEvent(pev('pointerup', p1));
      } finally { cv.setPointerCapture = oCap; cv.releasePointerCapture = oRel; }
      check2('silk-drag-lerp', 'D43 case26(d) P7 拖拽视觉lerp（快跳后>2px·停300ms<2px·逻辑位＝指针位·grabbing）',
        grabbed && gap1 > 2 && gap2 >= 0 && gap2 < 2 && logicOk && cursorGrab === 'grabbing' && snapSlot < 0,
        '抓起=' + grabbed + ' 跳后即时gap=' + gap1.toFixed(2) + 'px(须>2) 停300ms gap=' + gap2.toFixed(2) + 'px(须<2)'
        + ' 逻辑位＝指针位=' + logicOk + ' 磁吸snapSlot=' + snapSlot + '(须<0＝未触磁吸) cursor=' + cursorGrab);
      x.reset();
    }
  }

  /* ---------- case 25 D42轮37项①②：歌词式单行字幕（lyric flag·四断言·两页同口径）
     (a) 单行：caption clientHeight≤1.6×fontSize·whiteSpace nowrap·pointer-events none·font=13px（≤640档12px）·断行≤20字
     (b) 真实mp3播放采样：行索引单调且与 currentTime 窗（行字数/总字数×duration）±1行一致（autoplay被拦→兜底4.2字/秒同口径核，detail标注）
     (c) 位置单源：caption rect 底缘 ≤ .zone rect 顶−4 且与动力卡(cardGeom红/蓝worst-case)rect 零交
     (d) 换行微过渡：.guide-caption-text computed transition 含 opacity 且 0.15s ---------- */
  async function caseLyric(x) {
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    var g = window.__gvbLyric;
    check('D42 case25 lyric钩子/字幕容器在位', !!g && !!document.querySelector('.gvb-caption .guide-caption-text'),
      '__gvbLyric=' + !!g + ' cap=' + !!document.querySelector('.gvb-caption'));
    if (!g) return;
    var cap = document.querySelector('.gvb-caption'), txt = cap.querySelector('.guide-caption-text');
    var mode0 = g.getMode();
    g.setMode('voice');
    x.reset();
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');      // 绳上有人→needGuide=false（D71：循环提示音clip已删·旗无语音消费者·防护行为保留零改）
    /* (a) 单行容器（无audio→兜底时钟） */
    var TXT_A = '同方向的几个力合成，合力等于相加，方向不变。反方向就相减，跟着较大的力走。';
    g.say(TXT_A, null);
    await wait(450);
    var cs = getComputedStyle(cap), fs = parseFloat(cs.fontSize), fsWant = window.innerWidth <= 640 ? 12 : 13;
    var stA = g.state();
    var aOk = cap.style.display === 'flex' && cap.clientHeight > 0 && cap.clientHeight <= 1.6 * fs
      && cs.whiteSpace === 'nowrap' && cs.pointerEvents === 'none' && fs === fsWant
      && !!stA && !!stA.lines && stA.lines.length > 1
      && stA.lines.every(function (l) { return '。！？；'.indexOf(l.charAt(l.length - 1)) >= 0; })   // D70轮65锁对象随源（D69先例）：D48轮43项⑤vB断行改「只按句边界·每行完整一句·超宽句缩字号」→旧「每行≤20字」＝D42贪心逗号拆句口径的过时假设（TXT_A首句22字合法成行·vB本轮零diff＝基线同红·探针自身缺陷非产物脏）
      && stA.lines.join('') === TXT_A;
    check('D42 case25(a) 单行容器 h≤1.6fs＋nowrap＋PE none＋断行＝句边界完整句（D48口径）', aOk,
      'h=' + cap.clientHeight + ' fs=' + fs + '(须' + fsWant + ') ws=' + cs.whiteSpace + ' pe=' + cs.pointerEvents
      + ' lines=' + (stA && stA.lines ? stA.lines.length + '×[' + stA.lines.map(function (l) { return l.length; }).join(',') + ']' : 'null')
      + ' 拼合还原=' + (stA && stA.lines ? stA.lines.join('') === TXT_A : false));
    /* (d) 换行微过渡（computed transition 含 opacity 0.15s） */
    var tt = getComputedStyle(txt).transition || '';
    check('D42 case25(d) 换行微过渡 transition含opacity且0.15s', /opacity/.test(tt) && /0?\.15s/.test(tt), 'transition="' + tt + '"');
    /* (b) 真实mp3播放采样：行索引单调＋与 currentTime 窗±1行一致 */
    var intro = ((window.C8S2_GUIDE || {}).tug || {}).intro || { text: TXT_A, audio: 's2-welcome' };
    g.say(intro.text, intro.audio);
    var sl = document.querySelector('.gvb-start'); if (sl) sl.click();       // 启动层若现即点掉（＝认可重播当前条）
    await wait(900);
    var samples = [], audioMode = false;
    for (var i = 0; i < 14; i++) {
      var st = g.state();
      if (!st || st.text !== intro.text) break;                              // 被顶掉/已结束→停止采样
      if (st.clock === 'audio' && st.audioD > 0) audioMode = true;
      samples.push({ t: performance.now(), idx: st.idx, clock: st.clock, aT: st.audioT, aD: st.audioD, at: st.at, lines: st.lines, h: cap.clientHeight });
      if (st.clock === 'audio' && st.aD > 0 && st.aT >= st.aD - 0.05) break; // 播完
      await wait(450);
    }
    function expIdx(s) {                                                     // 行窗＝累计字数/总字数×duration（兜底＝4.2字/秒×elapsed）
      var total = 0, cum = [], acc = 0;
      s.lines.forEach(function (l) { total += l.length; });
      s.lines.forEach(function (l) { acc += l.length; cum.push(acc / total); });
      var f = (s.clock === 'audio' && s.aD > 0 && s.aT !== null) ? s.aT / s.aD : (s.t - s.at) / 1000 * 4.2 / total;
      if (f > 1) f = 1; if (f < 0) f = 0;
      var k = cum.length - 1;
      for (var j = 0; j < cum.length; j++) { if (f < cum[j]) { k = j; break; } }
      return k;
    }
    var mono = true, winOk = true, hOk = true, maxDev = 0;
    for (var s1 = 0; s1 < samples.length; s1++) {
      var sp = samples[s1];
      if (s1 > 0 && sp.idx < samples[s1 - 1].idx) mono = false;
      var dev = Math.abs(sp.idx - expIdx(sp)); if (dev > maxDev) maxDev = dev;
      if (dev > 1) winOk = false;
      if (!(sp.h > 0 && sp.h <= 1.6 * fs)) hOk = false;
    }
    check('D42 case25(b) 行索引单调＋与currentTime窗±1行一致（' + (audioMode ? 'audio真实语速' : '兜底4.2字/秒') + '）',
      samples.length >= 3 && mono && winOk && hOk,
      'n=' + samples.length + ' audioMode=' + audioMode + ' 单调=' + mono + ' 窗一致=' + winOk + '(maxDev=' + maxDev + ') 单行h=' + hOk
      + ' idx轨迹=' + samples.map(function (s) { return s.idx; }).join('>')
      + (audioMode ? '' : '（audio未起播＝autoplay拦截环境→兜底时钟同口径核）'));
    /* (c) 位置单源：caption底缘≤zone顶−4＋与动力卡worst-case rect零交（满μ4成人开赛f=480N最长文案·step后＋测量时双采样） */
    x.setMu('red', 1.2); x.setMu('blue', 1.2);
    for (var k2 = 0; k2 < 3; k2++) { x.addPerson('red', 'adult'); x.addPerson('blue', 'adult'); }
    x.start(); x.step(1.0);
    function cardRect(gm) {                                                  // drawDriveCards 同口径：rect(x−w/2, y−fs, w, 2fs)·fs=12×scale
      var cvR = document.getElementById('scene').getBoundingClientRect();
      var fs2 = 12 * gm.scale;
      return { left: cvR.left + gm.x - gm.w / 2, top: cvR.top + gm.y - fs2, right: cvR.left + gm.x + gm.w / 2, bottom: cvR.top + gm.y + fs2 };
    }
    var cards1 = [cardRect(x.cardGeom('red')), cardRect(x.cardGeom('blue'))];
    await wait(3200);                                                        // 引擎步骤冷却3s过窗（脉冲say不撞测量窗）
    var tW = 0;
    while (x.S.race === 'run' && tW < 15000) { await wait(500); tW += 500; } // 等赛况落定（win/over→btn-cut出现→zone高度终态）再测，防测量窗内控制栏增高
    await wait(700);                                                         // btn-cut 出现后 zone 稳定窗（tick/RO 重放位置）
    g.say(TXT_A, null); await wait(500);                                     // 测量前必发新条＝render→placeLyric 现测 zone（不依赖旧条驻留）
    g.place();                                                               // 位置单源即时重放（公式核，不依赖 tick 相位）
    var cards2 = [cardRect(x.cardGeom('red')), cardRect(x.cardGeom('blue'))];
    var cr = cap.getBoundingClientRect(), zr = document.querySelector('.zone').getBoundingClientRect();
    function crosses(r) { return cr.left < r.right && r.left < cr.right && cr.top < r.bottom && r.top < cr.bottom; }
    var above = cr.height > 0 && cr.bottom <= zr.top - 4;
    var noCross = !cards1.concat(cards2).some(crosses);
    check('D42 case25(c) 位置单源：底缘≤zone顶−4＋与动力卡rect零交', above && noCross,
      'capBottom=' + cr.bottom.toFixed(1) + ' zoneTop=' + zr.top.toFixed(1) + '(须≤' + (zr.top - 4).toFixed(1) + ')=' + above
      + ' 卡(step后)=' + cards1.map(function (r) { return '[' + [r.left, r.top, r.right, r.bottom].map(Math.round).join(',') + ']'; }).join('')
      + ' 卡(测量时)=' + cards2.map(function (r) { return '[' + [r.left, r.top, r.right, r.bottom].map(Math.round).join(',') + ']'; }).join('')
      + ' cap=[' + [cr.left, cr.top, cr.right, cr.bottom].map(Math.round).join(',') + '] 零交=' + noCross);
    /* 清理：还原模式·收字幕·回idle */
    x.reset();
    g.clear(); g.setMode(mode0);
  }

  /* ---------- case26 D70轮65项①：控制栏摩擦滑杆拆两组——zone 四组 DOM 顺序 grp-mu-red＜grp-play＜grp-sys＜grp-mu-blue·旧 grp-mu 废·zlabel 红μ/蓝μ 文案不改·滑杆+值盒各归其组 ---------- */
  function caseZoneSplit(x) {
    var ids = Array.prototype.map.call(document.querySelector('.zone').children, function (g) { return g.id; });
    var okOrder = ids.join(',') === 'grp-mu-red,grp-play,grp-sys,grp-mu-blue';
    var okLbl = document.querySelector('#grp-mu-red .zlabel').textContent === '红μ'
      && document.querySelector('#grp-mu-blue .zlabel').textContent === '蓝μ';
    var okOld = !document.getElementById('grp-mu');
    var okIn = !!document.querySelector('#grp-mu-red #rng-mu-red') && !!document.querySelector('#grp-mu-red #ro-mu-red')
      && !!document.querySelector('#grp-mu-blue #rng-mu-blue') && !!document.querySelector('#grp-mu-blue #ro-mu-blue');
    check('D70 case26 zone四组DOM顺序（红μ组＜玩法＜系统＜蓝μ组·旧grp-mu废·红μ/蓝μ文案不改·滑杆值盒归组）',
      okOrder && okLbl && okOld && okIn, 'ids=' + ids.join(',') + ' lbl=' + okLbl + ' oldGone=' + okOld + ' inGroup=' + okIn);
  }

  /* ---------- case27 D70轮65项③：说明条删 idle 文案（方案A留开赛播报）——初始/idle 步进/软重置回 idle 皆空串·run 合力横幅保留非空 ---------- */
  function caseNetlineIdle(x) {
    x.reset();
    var nl = document.getElementById('netline');
    var okInit = nl.textContent === '';
    x.step(0.05); x.drawOnce();
    var okIdle = nl.textContent === '';
    x.setMu('red', 1.0); x.setMu('blue', 0.2);
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.start();
    for (var i = 0; i < 12; i++) x.step(0.1);
    x.drawOnce();
    var okRun = nl.textContent !== '';                       // run 横幅（合力向X/相持）保留
    for (i = 0; i < 300 && x.S.race === 'run'; i++) x.step(0.1);
    x.drawOnce();
    var okOver = nl.textContent !== '';                      // over 横幅保留
    x.reset(); x.drawOnce();
    var okBack = nl.textContent === '';                      // 硬重置回 idle＝空
    check('D70 case27 netline idle空串（初始/idle步进/重置回idle皆空·run与over横幅保留非空）',
      okInit && okIdle && okRun && okOver && okBack,
      'init=' + okInit + ' idle=' + okIdle + ' run=' + okRun + '(' + nl.textContent.slice(0, 8) + ') over=' + okOver + ' back=' + okBack);
  }

  /* ---------- case28 D70轮65项④：stage 状态机——start→1·over再赛→2·stage2无勾start仍2·勾双复选start→3+started3·stage3暂停→paused3·stage3 over置over3/over3At·
     再赛→4+enter4+双滑杆μ=0.80+readout+hint·stage4 over再赛→5·硬重置全清（stage=0/三闩/over3At=0） ---------- */
  function caseStageMachine(x) {
    x.reset();
    var okHard0 = x.RS.stage === 0 && !x.RS.started3 && !x.RS.paused3 && !x.RS.enter4 && !x.RS.over3 && x.RS.over3At === 0;
    x.setMu('red', 1.2); x.setMu('blue', 0.1);
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.start();
    var okS1 = x.RS.stage === 1;
    var i;
    for (i = 0; i < 300 && x.S.race === 'run'; i++) x.step(0.1);
    var okOver1 = x.S.race === 'over';
    x.startOrRematch();
    var okS2 = x.RS.stage === 2;
    x.start();                                               // stage2 未勾双复选→仍2
    var okS2stay = x.RS.stage === 2 && !x.RS.started3;
    for (i = 0; i < 300 && x.S.race === 'run'; i++) x.step(0.1);
    x.startOrRematch();
    var okS2again = x.RS.stage === 2;
    x.setChk('net', true); x.setLayer('l1', true);           // 勾合力∧横向力
    x.start();
    var okS3 = x.RS.stage === 3 && x.RS.started3 === true;
    x.freeze();                                              // stage3 run 中暂停→paused3 上升沿闩
    var okP3 = x.RS.paused3 === true && x.S.paused === true && x.S.frozen === true;
    x.freeze();                                              // 继续
    for (i = 0; i < 300 && x.S.race === 'run'; i++) x.step(0.1);
    var okOver3 = x.RS.over3 === true && x.RS.over3At > 0 && x.S.race === 'over';
    x.startOrRematch();                                      // stage3→4：μ自动0.80＋hint＋enter4
    var rr = document.getElementById('rng-mu-red'), rb = document.getElementById('rng-mu-blue');
    var okS4 = x.RS.stage === 4 && x.RS.enter4 === true
      && x.S.teams.red.mu === 0.80 && x.S.teams.blue.mu === 0.80
      && parseFloat(rr.value).toFixed(2) === '0.80' && parseFloat(rb.value).toFixed(2) === '0.80'
      && document.getElementById('ro-mu-red').textContent === '0.80' && document.getElementById('ro-mu-blue').textContent === '0.80'
      && document.getElementById('fs-toast').textContent === '两边摩擦已重置为 0.80';
    x.start();
    var okS4stay = x.RS.stage === 4;
    x.setMu('red', 1.2); x.setMu('blue', 0.1);
    for (i = 0; i < 300 && x.S.race === 'run'; i++) x.step(0.1);
    x.startOrRematch();
    var okS5 = x.RS.stage === 5;
    x.reset();                                               // 硬重置全清
    var okHardClear = x.RS.stage === 0 && !x.RS.started3 && !x.RS.paused3 && !x.RS.enter4 && !x.RS.over3 && x.RS.over3At === 0;
    check('D70 case28 stage机（0→start1→再赛2→无勾仍2→双勾start3+started3→暂停paused3→over置over3/At→再赛4+enter4+μ0.80三处+hint→over再赛5→硬重置全清）',
      okHard0 && okS1 && okOver1 && okS2 && okS2stay && okS2again && okS3 && okP3 && okOver3 && okS4 && okS4stay && okS5 && okHardClear,
      'hard0=' + okHard0 + ' s1=' + okS1 + ' over1=' + okOver1 + ' s2=' + okS2 + '/' + okS2stay + '/' + okS2again
      + ' s3=' + okS3 + ' p3=' + okP3 + ' over3=' + okOver3 + ' s4=' + okS4 + '/' + okS4stay + ' s5=' + okS5 + ' hardClear=' + okHardClear);
  }

  /* ---------- case29 D70轮65项⑤：力箭悬浮提示——mousemove 到每人拉力区→#hover-tip 含「人受到的拉力」·绿合力区→含「−」与「方向跟较大的力」·空白移动→隐藏·tip不吃事件（pointer-events:none） ---------- */
  function caseHoverTip(x) {
    x.reset();
    x.setChk('net', true); x.setLayer('l1', true);
    x.setMu('red', 1.2); x.setMu('blue', 0.2);
    x.addPerson('red', 'adult'); x.addPerson('red', 'child');
    x.addPerson('blue', 'adult');
    x.start();
    for (var i = 0; i < 14; i++) x.step(0.1);                // ramp 完成·run 中（T>0·蓝 f 小→net 文案含 −）
    x.drawOnce();                                            // syncOverlay→FO_SPECS 在册
    var rects = x.hoverRects();
    var pull = rects.filter(function (r) { return r.id.indexOf('pull-') === 0; })[0];
    var net = rects.filter(function (r) { return r.id.indexOf('net-') === 0 && r.text.indexOf('−') >= 0; })[0];
    var fricP = rects.filter(function (r) { return r.id.indexOf('pfric-') === 0; })[0];
    var okHas = !!pull && !!net && !!fricP;
    var cv = document.getElementById('scene'), cr = cv.getBoundingClientRect(), tip = document.getElementById('hover-tip');
    function moveTo(r) { cv.dispatchEvent(new MouseEvent('mousemove', { clientX: cr.left + r.x + r.w / 2, clientY: cr.top + r.y + r.h / 2, bubbles: true })); }
    var okPull = false, okNet = false, okFric = false, okHide = false, okPE = false;
    if (okHas) {
      moveTo(pull);
      okPull = tip.style.display === 'block' && tip.textContent.indexOf('人受到的拉力') === 0;
      moveTo(fricP);
      okFric = tip.textContent.indexOf('人受到的摩擦力') === 0;
      moveTo(net);
      okNet = tip.textContent.indexOf('−') > 0 && tip.textContent.indexOf('方向跟较大的力') > 0;
      cv.dispatchEvent(new MouseEvent('mousemove', { clientX: cr.left + 3, clientY: cr.top + 3, bubbles: true }));   // 空白→隐藏
      okHide = tip.style.display === 'none' && tip.textContent === '';
      okPE = getComputedStyle(tip).pointerEvents === 'none';
    }
    check('D70 case29 悬浮提示（每人拉力区含「人受到的拉力」/每人摩擦区含「人受到的摩擦力」/绿合力区含「−」与「方向跟较大的力」/空白移动隐藏/tip不吃事件）',
      okHas && okPull && okFric && okNet && okHide && okPE,
      'has=' + okHas + '(rects=' + rects.length + ') pull=' + okPull + ' fric=' + okFric + ' net=' + okNet + ' hide=' + okHide + ' pe=' + okPE
      + (net ? ' netText=' + net.text : ''));
    x.reset();
    x.setChk('net', false); x.setLayer('l1', false);
  }

  /* ---------- case30 D71轮66项②：guide-data 保留14条 id+repeat+trigger+say+audio 逐字 assert（内联常量＝node脚本自 git d840b74 旧文件自动提取回填·禁手抄）
   ＋intro 逐字＋废8条（s2-guide/s2n-d2/d3/r2/r3/b2/b3/c1）steps/audios 零残留＋queue 计数=0（蔡总12-09 10:08：所有语音绝不排队）
   ＋w1/w2 六条 trigger/say 逐字（say＝判定语+引导句/总结合句·与已录mp3文本同源）＋audios 21条版本戳 3×20261209D74(f2/s1/s3)/18×20261209D71＋steps=20
   D74轮69：s2n-s3/f2/s1 三条 say 内联常量 node 脚本自新 guide-data 自动提取重生成（禁手抄）·戳断言随源改双戳 ---------- */
function caseGuideKeep() {
    var g = window.C8S2_GUIDE && window.C8S2_GUIDE.tug;
    var KEEP = {
      "s2n-d1": {
        "repeat": false,
        "trigger": "R.tug.stalemate===true&&R.tug.stage===1",
        "say": "红蓝双方势均力敌，谁也不能拉动对方！",
        "audio": "s2n-d1"
      },
      "s2n-r1": {
        "repeat": false,
        "trigger": "R.tug.dragged===true&&R.tug.netForce<0&&R.tug.stage===1",
        "say": "蓝队脚下滑了，绳子开始向红队移动！",
        "audio": "s2n-r1"
      },
      "s2n-b1": {
        "repeat": false,
        "trigger": "R.tug.dragged===true&&R.tug.netForce>0&&R.tug.stage===1",
        "say": "红队脚下滑了，绳子开始向蓝队移动！",
        "audio": "s2n-b1"
      },
      "s2n-f1": {
        "repeat": false,
        "trigger": "R.tug.started3===true",
        "say": "比赛开始了，我们点击暂停按钮。",
        "audio": "s2n-f1"
      },
      "s2n-f2": {
        "repeat": false,
        "trigger": "R.tug.paused3===true",
        "say": "我们看下方的小箭头到上方合成了一个大箭头，这就是合力。我们看到红蓝两队双方的总拉力是相等的。因此决定拔河输赢的关键在于脚下的摩擦力，而并非拉力。摩擦力大的一方就会赢得比赛。我们继续比赛，看看结果吧！",
        "audio": "s2n-f2"
      },
      "s2n-f4": {
        "repeat": false,
        "trigger": "R.tug.over3===true&&(performance.now()-R.tug.over3At)>=1000",
        "say": "接下来我们点击再赛，更换替补队员，再来试试吧！",
        "audio": "s2n-f4"
      },
      "s2n-s1": {
        "repeat": false,
        "trigger": "R.tug.enter4===true",
        "say": "接下来我们把红方派三个小孩和一个成人上场。蓝方派两个成年人上场。选手上场后点击开始。",
        "audio": "s2n-s1"
      },
      "s2n-s2": {
        "repeat": false,
        "trigger": "R.tug.stalemate===true&&R.tug.stage===4",
        "say": "双方选手僵持不下，我们点击下方的等效互换按钮试试！",
        "audio": "s2n-s2"
      },
      "s2n-s3": {
        "repeat": false,
        "trigger": "R.tug.swapDone===true&&R.tug.stage===4",
        "say": "现在，我们把三个小孩换成一个成人了，两边依然僵持不下。三个小孩的总摩擦力变成了一个大人的摩擦力。它们方向相同，数值正好是三个小孩摩擦力数值的和。这就是合力，拉力也是如此！",
        "audio": "s2n-s3"
      },
      "s2-e6": {
        "repeat": true,
        "trigger": "R.tug.cut===true",
        "say": "绳一剪断，两半各被拉走。平衡的两个力必须作用在同一个物体上，剪开就不是同体了。",
        "audio": "s2-e6"
      },
      "s2-e7": {
        "repeat": true,
        "trigger": "R.tug.driveCard===true",
        "say": "赢方脚下的摩擦指向赢方运动的方向——摩擦阻碍的是相对运动，不一定阻碍运动，这里它就是动力。",
        "audio": "s2-e7"
      },
      "s2-e8": {
        "repeat": true,
        "trigger": "R.tug.cutRematch===true",
        "say": "书压桌子和桌子支持书，作用在两个物体上，是相互作用力；书受的重力和支持力作用在同一物体上，才是平衡力。",
        "audio": "s2-e8"
      },
      "s2-e9": {
        "repeat": true,
        "trigger": "R.tug.realign===true",
        "say": "人上下挪一点，绳不共线，红标就横移归线。不在同一直线上的两个力平衡不了。",
        "audio": "s2-e9"
      },
      "s2-grav": {
        "repeat": true,
        "trigger": "R.tug.grav===true",
        "say": "这是重力，作用在人的重心。当前人竖直方向平衡，所以压力数值跟重力相等；但压力作用在地面，受力物体和作用点都跟重力不同，它们不是同一个力。",
        "audio": "s2-grav"
      }
    };
    var NEW6 = {
      "s2n-w1-draw": {
        "trigger": "R.tug.over===true&&R.tug.winner==='draw'&&R.tug.stage===1",
        "say": "双方平局！接下来我们改变一方脚下的摩擦力再试试！"
      },
      "s2n-w1-red": {
        "trigger": "R.tug.over===true&&R.tug.winner==='red'&&R.tug.stage===1",
        "say": "红队胜！接下来我们减小红队脚下的摩擦力再试试！"
      },
      "s2n-w1-blue": {
        "trigger": "R.tug.over===true&&R.tug.winner==='blue'&&R.tug.stage===1",
        "say": "蓝队胜！接下来我们减小蓝队脚下的摩擦力再试试！"
      },
      "s2n-w2-draw": {
        "trigger": "R.tug.over===true&&R.tug.winner==='draw'&&R.tug.stage===2",
        "say": "双方平局！因此我们可以知道，脚下的摩擦力是决定拔河胜负的关键！那么它们跟两边的拉力有关系吗？我们打开合力和横向力按钮，再比一次！"
      },
      "s2n-w2-red": {
        "trigger": "R.tug.over===true&&R.tug.winner==='red'&&R.tug.stage===2",
        "say": "红队胜！因此我们可以知道，脚下的摩擦力是决定拔河胜负的关键！那么它们跟两边的拉力有关系吗？我们打开合力和横向力按钮，再比一次！"
      },
      "s2n-w2-blue": {
        "trigger": "R.tug.over===true&&R.tug.winner==='blue'&&R.tug.stage===2",
        "say": "蓝队胜！因此我们可以知道，脚下的摩擦力是决定拔河胜负的关键！那么它们跟两边的拉力有关系吗？我们打开合力和横向力按钮，再比一次！"
      }
    };
    var INTRO = {"text":"欢迎来到拔河竞技场，在这里我们一起来探索胜利的秘诀吧。首先我们让双方参赛选手就位，然后点击开始。","audio":"s2-welcome"};
    var DEL8 = ['s2-guide', 's2n-d2', 's2n-d3', 's2n-r2', 's2n-r3', 's2n-b2', 's2n-b3', 's2n-c1'];
    var ok = !!g, bad = [];
    if (ok) {
      var byId = {}; g.steps.forEach(function (s) { byId[s.id] = s; });
      Object.keys(KEEP).forEach(function (id) {
        var o = KEEP[id], n = byId[id];
        if (!n) return bad.push(id + ':missing');
        if (n.say !== o.say) bad.push(id + ':say');
        if (n.trigger !== o.trigger) bad.push(id + ':trigger');
        if (n.repeat !== o.repeat) bad.push(id + ':repeat');
        if (n.audio !== o.audio) bad.push(id + ':audio');
        if (n.queue !== undefined) bad.push(id + ':queue残留');
      });
      if (g.intro.text !== INTRO.text || g.intro.audio !== INTRO.audio) bad.push('intro');
      Object.keys(NEW6).forEach(function (id) {
        var o = NEW6[id], n = byId[id];
        if (!n) return bad.push(id + ':missing');
        if (n.trigger !== o.trigger) bad.push(id + ':trigger');
        if (n.say !== o.say) bad.push(id + ':say');
        if (n.repeat !== false || n.audio !== id || n.queue !== undefined) bad.push(id + ':field');
      });
      var gone = DEL8.every(function (id) { return !byId[id] && !window.C8S2_GUIDE.audios[id]; });
      if (!gone) bad.push('废条残留');
      var qn = g.steps.filter(function (s) { return s.queue !== undefined; }).length;
      if (qn !== 0) bad.push('queue=' + qn);
      var ak = Object.keys(window.C8S2_GUIDE.audios), D74 = ['s2n-f2', 's2n-s1', 's2n-s3'];
      if (ak.length !== 21 || !ak.every(function (id) { return window.C8S2_GUIDE.audios[id] === 'guide/audio/' + id + '.mp3?v=' + (D74.indexOf(id) >= 0 ? '20261209D74' : '20261209D71'); })) bad.push('audios戳(' + ak.length + ')');
      if (g.steps.length !== 20) bad.push('steps=' + g.steps.length);
      ok = bad.length === 0;
      check('D74 case30 guide-data保留14条逐字（f2/s1/s3＝D74新文本）＋intro逐字＋废8条零残留＋queue=0＋w1w2六条trigger/say逐字＋audios21条戳3×D74/18×D71',
        ok, 'bad=' + (bad.join('/') || '无') + ' steps=' + g.steps.length + ' audios=' + ak.length);
    } else {
      check('D74 case30 guide-data保留14条逐字＋废条零残留', false, 'C8S2_GUIDE 未加载');
    }
  }

  /* ---------- caseF D74轮69项②：歌词短句数据门——内联复现 vB-core splitLyricLines 规则（按 。！？； 句边界切·标点留行尾·末尾无标点余串自成一行），
     断言 s2n-s3/f2/s1 三条新文本：行数≥3 ∧ 单行≤40字（旧 f2 后半 66 字单行＝蔡总点名「长播报整段糊屏」病灶·引擎已支持逐句显示·病根在文案句界太少）；
     intro 与其余条目不追溯（仅门 3 新文本） ---------- */
  function caseLyricLinesData() {
    var g = window.C8S2_GUIDE && window.C8S2_GUIDE.tug;
    if (!g) { check('D74 caseF 歌词短句数据门（3新文本行数≥3∧单行≤40字）', false, 'C8S2_GUIDE 未加载'); return; }
    function splitLyricLines(text) {
      var lines = [], buf = '', i, ch;
      for (i = 0; i < (text || '').length; i++) {
        ch = text.charAt(i); buf += ch;
        if ('。！？；'.indexOf(ch) >= 0) { lines.push(buf); buf = ''; }
      }
      if (buf) lines.push(buf);
      return lines.length ? lines : [text];
    }
    var byId = {}; g.steps.forEach(function (s) { byId[s.id] = s; });
    var bad = [], rep = [];
    ['s2n-s3', 's2n-f2', 's2n-s1'].forEach(function (id) {
      var s = byId[id];
      if (!s) { bad.push(id + ':missing'); return; }
      var L = splitLyricLines(s.say), mx = Math.max.apply(null, L.map(function (q) { return q.length; }));
      rep.push(id + '=' + L.length + '行/最长' + mx + '字');
      if (L.length < 3) bad.push(id + ':行数' + L.length + '<3');
      if (mx > 40) bad.push(id + ':单行' + mx + '>40');
    });
    check('D74 caseF 歌词短句数据门（s2n-s3/f2/s1 按。！？；拆行·行数≥3∧单行≤40字·splitLyricLines同规则内联复现）',
      bad.length === 0, (bad.length ? 'bad=' + bad.join('/') + ' ' : '') + rep.join(' '));
  }

  /* ---------- case31 D71轮66项①：win 即时置旗——夹具 win 局（μ不对称1.2/0.1·红胜/蓝胜双向各一局）步进到判定帧，断言同一帧 RS.over/win/winner 已置（不等 overT 2.6s）
     ＋overT 冻结于判定帧值≤dt（判定同次 step 尾部 overT 块最后跑一次 0→0.1·此后 race='over' step() 物理段入口提前返回＝死码块不可达证明）＋RS.over 不回落＋胜方 s 符号正确 ---------- */
  function caseWinFlagNow(x) {
    function runOne(winTeam, loseTeam) {
      x.reset();
      x.setMu(winTeam, 1.2); x.setMu(loseTeam, 0.1);
      x.addPerson(winTeam, 'adult'); x.addPerson(loseTeam, 'adult');
      x.start();
      var same = null, i;
      for (i = 0; i < 300 && x.S.race === 'run'; i++) {
        x.step(0.1);
        if (x.S.race === 'over' && same === null) {
          same = { over: x.RS.over, win: x.RS.win, winner: x.RS.winner, sw: x.S.winner, overT: x.S.overT, s: x.S.s };
        }
      }
      if (!same) return 'no-over(300步未判胜)';
      if (same.over !== true || same.win !== true) return '判定帧RS未置(over=' + same.over + '/win=' + same.win + ')';
      if (same.winner !== winTeam || same.sw !== winTeam) return 'winner=' + same.winner + '/' + same.sw;
      if (same.overT > 0.1 + 1e-9) return 'overT=' + same.overT;   // 判定帧同次step尾部overT块先跑一次0→dt=0.1（此后提前返回永不可达）＝合法上限
      if ((winTeam === 'red') !== (same.s < 0)) return 's符号=' + same.s;
      for (var j = 0; j < 30; j++) {
        x.step(0.1);
        if (!x.RS.over || x.S.overT !== same.overT) return '后续旗动(over=' + x.RS.over + '/overT=' + x.S.overT + '≠判定帧值' + same.overT + '@+' + ((j + 1) / 10).toFixed(1) + 's)';
      }
      return '';
    }
    var e1 = runOne('red', 'blue'), e2 = runOne('blue', 'red');
    check('D71 case31 win即时置旗（红胜/蓝胜双向：判定帧同帧RS.over/win/winner已置·不等overT2.6s·overT冻结于判定帧值≤0.1死码证明·后续3s旗不落不动·s符号正确）',
      e1 === '' && e2 === '', 'red局=' + (e1 || 'OK') + ' blue局=' + (e2 || 'OK'));
    x.reset();
  }

  /* ---------- case32 D71轮66项③：控制栏整体水平居中——宽1280/窄390双视口子iframe真媒体档：zone rect 水平中心＝视口中心±2px（窄档 flex 收缩+max-width 内仍居中）＋CSS读码 left:50%/translateX(-50%)/max-width:calc(100% - 20px) ---------- */
  async function caseZoneCenter() {
    var htm = '';
    try { htm = await (await fetch('exp-tug.html')).text(); } catch (e) { htm = ''; }
    var cssOk = /\.zone\{position:absolute;left:50%;transform:translateX\(-50%\);width:max-content;max-width:calc\(100% - 20px\);bottom:10px/.test(htm);
    var VPS = [[1280, 720], [390, 844]], bad = [], det = [];
    for (var i = 0; i < VPS.length; i++) {
      var vw = VPS[i][0], vh = VPS[i][1];
      var r = await childViewport(vw, vh, function (w, x2) {
        var z = w.document.querySelector('.zone');
        var zr = z.getBoundingClientRect();
        x2.reset();
        return { c: zr.left + zr.width / 2, vw: w.innerWidth, w: zr.width };
      });
      if (r.fatal) { bad.push(vw + ':' + r.fatal); continue; }
      var d = Math.abs(r.c - r.vw / 2);
      det.push(vw + '[Δ中心=' + d.toFixed(2) + '/zoneW=' + r.w.toFixed(0) + ']');
      if (d > 2) bad.push(vw + ':Δ中心=' + d.toFixed(2));
    }
    check('D71 case32 zone整体水平居中（1280/390双视口rect中心＝视口中心±2px＋CSS读码left:50%+translateX(-50%)+max-width）',
      cssOk && bad.length === 0, 'css=' + cssOk + ' ' + det.join(' ') + (bad.length ? ' bad=' + bad.join('/') : ''));
  }


  /* ---------- case33 D72轮67 caseA：临界μ行为（方案A PULL{150,450}→临界μ=PULL/(MASS×G)=150/(30×9.8)=450/(90×9.8)=0.5102）
     (a) 对称1成人 μ0.60：相持成立（stalemateT≥1·RS.stalemate）→8秒判draw；
     (b) μred=0.45/μblue=0.60：红打滑蓝胜（winner='blue'·判定帧RS.over/win已置·dragged脉冲≥1）；
     (c) 边界：μ=0.52对称相持（0.52×882=458.6>450·3s无胜负）／μred=0.50（0.50×882=441<450红滑）vs 0.60 蓝胜——0.5102两侧各一位；
     (d) 滑杆中段有效性回归门：run中 μred 0.60→0.45（中段行程）赛果由相持变蓝胜（旧临界0.136时0.14~1.2近九成死区拖不动赛果） ---------- */
  function caseCriticalMu(x) {
    /* (a) μ0.60 对称相持→8秒draw */
    x.reset();
    x.setMu('red', 0.60); x.setMu('blue', 0.60);
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.start();
    var guard = 0;
    while (x.S.stalemateT < 1 && guard < 100) { x.step(0.05); guard++; }
    var okHold = x.S.stalemateT >= 1 && x.S.race === 'run' && x.RS.stalemate === true;
    guard = 0;
    while (x.S.race === 'run' && guard < 240) { x.step(0.05); guard++; }   // ≤12s（ramp0.8＋相持8）
    var okDraw = x.S.race === 'over' && x.S.winner === 'draw' && x.RS.over === true;
    /* (b) μred=0.45：红滑→蓝胜·判定帧即置旗（D71 win分支当场置）·dragged脉冲捕获 */
    x.reset();
    x.setMu('red', 0.45); x.setMu('blue', 0.60);
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    var rb = edgeRunner(x);
    x.start();
    guard = 0;
    while (x.S.race === 'run' && guard < 400) { rb.step(0.05); guard++; }
    var okWinB = x.S.race === 'over' && x.S.winner === 'blue' && x.RS.over === true && x.RS.win === true
      && (rb.counts().dragged || 0) >= 1;
    /* (c) 边界 0.52 对称相持（3s无胜负）／0.50 vs 0.60 见胜负（蓝胜） */
    x.reset();
    x.setMu('red', 0.52); x.setMu('blue', 0.52);
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.start();
    for (var i = 0; i < 60; i++) x.step(0.05);            // 3s
    var okC52 = x.S.race === 'run' && x.S.stalemateT >= 1 && x.RS.stalemate === true;
    x.reset();
    x.setMu('red', 0.50); x.setMu('blue', 0.60);
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.start();
    guard = 0;
    while (x.S.race === 'run' && guard < 400) { x.step(0.05); guard++; }
    var okC50 = x.S.race === 'over' && x.S.winner === 'blue';
    /* (d) run中滑杆 0.60→0.45 中段行程赛果改变 */
    x.reset();
    x.setMu('red', 0.60); x.setMu('blue', 0.60);
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.start();
    for (var j = 0; j < 60; j++) x.step(0.05);            // 3s 相持（无胜负）
    var holdAt060 = x.S.race === 'run' && x.S.stalemateT >= 1;
    x.setMu('red', 0.45);                                   // 中段拖到0.45（>旧死区下沿0.14一个数量级）
    guard = 0;
    while (x.S.race === 'run' && guard < 400) { x.step(0.05); guard++; }
    var flipAt045 = x.S.race === 'over' && x.S.winner === 'blue';
    check('D72 caseA 临界μ=0.5102行为（(a)μ0.60相持→8s draw (b)μred0.45红滑蓝胜判定帧置旗dragged≥1 (c)0.52相持/0.50vs0.60蓝胜边界两侧 (d)run中滑杆0.60→0.45赛果改变＝旧死区回归门）',
      okHold && okDraw && okWinB && okC52 && okC50 && holdAt060 && flipAt045,
      'a=' + okHold + '/' + okDraw + '(stalemateT=' + x.S.stalemateT.toFixed(1) + ')'
      + ' b=' + okWinB + '(winner=' + x.S.winner + '/dragged=' + (rb.counts().dragged || 0) + ')'
      + ' c52=' + okC52 + ' c50=' + okC50
      + ' d=' + holdAt060 + '→' + flipAt045);
    x.reset();
  }

  /* ---------- case34 D72轮67 caseB：等效互换守恒（新常量严格3倍）——红3孩+1成人（拉力3×150+450=900·质量180）vs 蓝2成人（900·180）对称相持
     → swap（红变2成人）→ T/net/fRed/fBlue/s 逐帧1e-6不变（450=3×150 严格整数等效·「换了人赛果不变」守恒） ---------- */
  function caseSwapEquivNewConst(x) {
    x.reset();
    x.setMu('red', 0.60); x.setMu('blue', 0.60);
    x.addPerson('red', 'child'); x.addPerson('red', 'child'); x.addPerson('red', 'child');
    x.addPerson('red', 'adult');
    x.addPerson('blue', 'adult'); x.addPerson('blue', 'adult');
    x.start(); x.step(1.0);                               // ramp完成·相持稳态 T=900
    var T0 = x.S.T, net0 = x.S.net, fR0 = x.S.fRed, fB0 = x.S.fBlue, s0 = x.S.s;
    var okPre = Math.abs(T0 - 900) <= 1e-6 && (3 * 150 + 450) === (2 * 450);   // 严格整数3倍等效
    x.swap();
    var cAd = x.S.teams.red.people.filter(function (p) { return p.place === 'rope' && p.kind === 'adult'; }).length;
    var cCh = x.S.teams.red.people.filter(function (p) { return p.place === 'rope' && p.kind === 'child'; }).length;
    var same = true, worst = 0;
    for (var i = 0; i < 20; i++) {                        // swap后1.0s逐帧核（相持态积分静止·应严格逐位不变）
      x.step(0.05);
      var d = Math.max(Math.abs(x.S.T - T0), Math.abs(x.S.net - net0),
        Math.abs(x.S.fRed - fR0), Math.abs(x.S.fBlue - fB0), Math.abs(x.S.s - s0));
      if (d > worst) worst = d;
      if (d > 1e-6) same = false;
    }
    check('D72 caseB 等效互换守恒新常量（红3孩+1成人≡蓝2成人·T=900严格3倍等效·swap→红2成人·T/net/fRed/fBlue/s逐帧1e-6不变）',
      okPre && cAd === 2 && cCh === 0 && same,
      'pre=' + okPre + '(T0=' + T0.toFixed(2) + ') swap后=' + cAd + '成人/' + cCh + '孩 逐帧same=' + same + '(worstΔ=' + worst.toExponential(1) + ')');
    x.reset();
  }

  /* ---------- case35 D72轮67 caseC：DISP标尺线性区（50→200·1cm=200N）——对称1成人局：
     (a) Tpull magN===T/200 单源 (b) ramp全程采样 len===magN×getScale() 线性且 len<maxLen 未封顶（主教学场景T≤900N线性区）
     (c) blockLen(T/DISP,maxLen) 同参复算逐位一致 (d) ForceOverlay.getLegendN()===200（setLegendN(DISP)单源自动跟随） ---------- */
  function caseDispScale(x) {
    var FO = window.ForceOverlay;
    x.reset();
    x.setMu('red', 0.8); x.setMu('blue', 0.8);
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.setChk('net', true);
    x.start();
    var okMag = true, okLin = true, okCap = true, n = 0, maxLen = 0;
    for (var i = 0; i < 20; i++) {                        // ramp 0→1.0s 采样20点（T 0→450 全程线性区）
      x.step(0.05);
      x.drawOnce();
      var sp = x.foSpecs()['Tpull-red'];
      if (!sp) continue;
      n++; maxLen = sp.maxLen;
      if (Math.abs(sp.magN - x.S.T / 200) > 1e-9) okMag = false;                       // (a) magN=T/DISP
      var len = FO.blockLen(sp.magN, sp.maxLen);
      if (Math.abs(len - sp.magN * FO.getScale()) > 1e-9) okLin = false;                // (b) len=magN×CM 线性
      if (len >= sp.maxLen) okCap = false;                                              // (b) 未封顶
    }
    var spF = x.foSpecs()['Tpull-red'];
    var okRecalc = !!spF && FO.blockLen(x.S.T / 200, maxLen) === FO.blockLen(spF.magN, spF.maxLen);   // (c) 同参复算一致
    var okLegend = FO.getLegendN() === 200;                                             // (d) legend单源跟随
    check('D72 caseC DISP=200标尺线性区（Tpull magN===T/200·ramp采样len===magN×getScale()线性未封顶·blockLen同参复算一致·getLegendN()===200）',
      okMag && okLin && okCap && okRecalc && okLegend && n >= 15,
      'mag=' + okMag + ' lin=' + okLin + ' cap=' + okCap + '(n=' + n + ' T=' + x.S.T.toFixed(1) + ' len=' + FO.blockLen(spF.magN, spF.maxLen).toFixed(1) + '/' + maxLen + ')'
      + ' recalc=' + okRecalc + ' legendN=' + FO.getLegendN());
    x.setChk('net', false);
    x.reset();
  }

  /* ---------- case36 D73轮68 caseD：僵持脚下尘土（纯视觉追加）——(a)对称相持步进1.3s dustN≥2 且 S.fx 有 gray/count12/scale0.55/life0.9 小土条目（与打滑42粒大土区分）
     (b)idle未开赛步进1s dustN===0 (c)不对称移动局 |v|>2 窗内 dustN 不增 (d)over 后步进1s dustN 不增 ---------- */
  function caseStalemateDust(x) {
    /* (a) 对称相持：μ0.60 双1成人 → 1.3s（ramp0.8s上坡＋僵持0.5s）应发≥2批（0.55s/批） */
    x.reset();
    x.setMu('red', 0.60); x.setMu('blue', 0.60);
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.start();
    for (var i = 0; i < 26; i++) x.step(0.05);
    var okRun = x.S.race === 'run' && x.S.stalemateT >= 0.4;
    var grayHit = x.S.fx.filter(function (f) {
      return f.opt && f.opt.gray === true && f.opt.count === 12 && f.opt.scale === 0.55 && f.opt.life === 0.9;
    }).length;
    var dustN_a = x.S.dustN;
    var okA = okRun && dustN_a >= 2 && grayHit >= 1;
    /* (b) idle 未开赛：步进1s 不发 */
    x.reset();
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.step(1.0);
    var okB = x.S.dustN === 0 && x.S.fx.length === 0;
    /* (c)(d) 不对称移动局（μ0.30/0.80 红滑蓝胜）：|v|>2 窗内 dustN 冻结；over 后再步1s 仍冻结 */
    x.reset();
    x.setMu('red', 0.30); x.setMu('blue', 0.80);
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.start();
    var inWin = false, dAtWin = -1, okNoGrow = true, guard = 0;
    while (x.S.race === 'run' && guard < 400) {
      x.step(0.05); guard++;
      if (Math.abs(x.S.v) > 2) {
        if (!inWin) { inWin = true; dAtWin = x.S.dustN; }
        else if (x.S.dustN !== dAtWin) okNoGrow = false;
      }
    }
    var okC = inWin && okNoGrow && x.S.race === 'over';
    var dOver = x.S.dustN;
    x.step(1.0);
    var okD = x.S.dustN === dOver;
    check('D73 caseD 僵持脚下尘土（(a)相持1.3s dustN≥2＋fx gray/count12/scale0.55/life0.9小土 (b)idle dustN=0 (c)|v|>2移动窗不增 (d)over后不增）',
      okA && okB && okC && okD,
      'a=' + okA + '(run=' + okRun + ' dustN=' + dustN_a + ' grayHit=' + grayHit + ')'
      + ' b=' + okB + ' c=' + okC + '(inWin=' + inWin + ' noGrow=' + okNoGrow + ') d=' + okD + '(dOver=' + dOver + ')');
    x.reset();
  }

  /* ---------- case37 D73轮68 caseE：硬重置清复选——六勾（合力/重力/质量/摩擦动力卡/纵向力/横向力）全置真→x.reset()→
     S.chk.四键∧S.layers.l1∧S.diagram 全 false ∧ 六 DOM input.checked 全 false ∧ ForceOverlay.isOn()===false；
     软重置回归门：setChk('net',true)→造 over→startOrRematch()→S.chk.net===true（剧本 stage3→4 依赖保留） ---------- */
  function caseHardResetChk(x) {
    x.reset();
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.setChk('net', true); x.setChk('grav', true); x.setChk('mass', true); x.setChk('drive', true);
    x.setLayer('l1', true); x.setDiagram(true);
    var okPre = x.S.chk.net && x.S.chk.grav && x.S.chk.mass && x.S.chk.drive && x.S.layers.l1 && x.S.diagram
      && window.ForceOverlay.isOn() === true;
    x.reset();                                             // 硬重置＝resetAll(true)
    var ids = ['chk-net', 'chk-grav', 'chk-mass', 'chk-force', 'chk-drive', 'chk-l1'];
    var domOff = ids.every(function (id) { var el = document.getElementById(id); return !!el && el.checked === false; });
    var okHard = !x.S.chk.net && !x.S.chk.grav && !x.S.chk.mass && !x.S.chk.drive
      && !x.S.layers.l1 && !x.S.diagram && domOff && window.ForceOverlay.isOn() === false;
    /* 软重置保留勾（再赛路径）：不对称局造 over → startOrRematch → net 勾仍在 */
    x.setMu('red', 0.30); x.setMu('blue', 0.80);
    x.addPerson('red', 'adult'); x.addPerson('blue', 'adult');
    x.setChk('net', true);
    x.start();
    var guard = 0;
    while (x.S.race !== 'over' && guard < 400) { x.step(0.05); guard++; }
    x.startOrRematch();                                    // over→resetAll(false) 软重置
    var okSoft = x.S.race === 'idle' && x.S.chk.net === true;
    check('D73 caseE 硬重置清六勾（S态全false＋六DOM checked false＋ForceOverlay.isOn false）＋软重置再赛保留勾回归门',
      okPre && okHard && okSoft,
      'pre=' + okPre + ' hard=' + okHard + '(domOff=' + domOff + ' isOn=' + window.ForceOverlay.isOn() + ') soft=' + okSoft);
    x.setChk('net', false);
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
    caseStalemateDraw(x);
    caseRematchSoft(x);       // 前置＝case9 的 draw over 态（顺序锁定）
    caseForceLayers(x);
    caseSwapSingleSide(x);    // D26轮21项⑩：等效互换单边真替换
    casePauseAll(x);          // D31轮26项⑤：定格＝全画面暂停
    caseFreezeMergeAndAnchors(x);   // D32轮27：定格合并动画＋锚位五项
    caseCutSequence(x);             // D33轮28项②：剪绳后时序（后仰后退/再赛药丸/cutRematch/软重置）
    caseFlashPixels(x);             // D34轮29：闪烁像素可见（合并影子绘制序修复·peak/xfade/fly vs trough >1000）
    casePullRamp(x);                // D35轮30项③：pullRamp 单源（开赛滚上/剪断滚下·T非瞬零·保护门·数值滚动钩子）
    caseEndSnapFreeze(x);           // D36轮31项①＋②：判胜负瞬间冻结快照（win/draw·cut除外）＋三箭组随人物同滑
    caseCardZone(x);                // D36轮31项③：动力卡内挪＋窝卡让位（双视口1280/1024）
    caseLabelCurtain(x);            // D37轮32项①②：三箭组标签位置模式一次定死＋幕布揭示（up恒in/clipLen单调/终态居中/down锁存/idle out）
    caseCutFrictionFreeze(x);       // D38轮33项①：剪断瞬间拍 cutSnap 冻摩擦滚拉力（f恒冻>0/T单调减/合力自动翻dirOut/定格闸/软重置清null）
    await caseZoneFit(x);           // D39轮34项①②：控制栏单行硬规则＋fitZone梯队＋窝卡让位（四视口子iframe真媒体档·idle/run两态）
    await caseFsToast();            // D41轮36项②③：全屏失败显因 fs-toast（stub拒绝显因/webkit兜底不误报/读码双证）
    await caseSilk(x);              // D43轮38项①②③④：丝滑手感包（P1遮罩移除/P2微过渡不覆盖字幕/P3提示单源清空/P7拖拽视觉lerp）
    await caseLyric(x);             // D42轮37项①②：歌词式单行字幕（单行容器/真实mp3行窗同步/位置单源零交动力卡/换行微过渡）
    caseZoneSplit(x);               // D70轮65项①：控制栏摩擦滑杆拆两组（zone四组DOM顺序）
    caseNetlineIdle(x);             // D70轮65项③：说明条删 idle 文案（idle空串·横幅保留）
    caseStageMachine(x);            // D70轮65项④：stage 状态机全转移链＋硬重置全清
    caseHoverTip(x);                // D70轮65项⑤：力箭悬浮提示（命中区/文案/隐藏/不吃事件）
    caseWinFlagNow(x);              // D71轮66项①：win 即时置旗（判定帧同帧 RS.over=true·不等 overT 死码块）
    caseCriticalMu(x);              // D72轮67 caseA：临界μ=0.5102行为（相持/打滑/边界/滑杆中段死区回归门）
    caseSwapEquivNewConst(x);       // D72轮67 caseB：等效互换守恒（新常量严格3倍·逐帧1e-6不变）
    caseDispScale(x);               // D72轮67 caseC：DISP=200标尺线性区（magN/len/复算/legendN）
    caseStalemateDust(x);           // D73轮68 caseD：僵持脚下尘土（相持发批/idle不发/移动窗不增/over后不增）
    caseHardResetChk(x);            // D73轮68 caseE：硬重置清六勾＋DOM同步＋overlay off·软重置保留勾回归门
    await caseZoneCenter();         // D71轮66项③：控制栏整体水平居中（双视口 rect 中心±2px＋CSS 读码）
    caseGuideKeep();                // D71轮66项②：guide-data 保留14条逐字＋废8条零残留＋queue=0＋w1w2六条逐字＋戳3×D74/18×D71（D74轮69重生成）
    caseLyricLinesData();           // D74轮69 caseF：歌词短句数据门（3新文本按。！？；拆·行数≥3∧单行≤40字）
    var pass = results.filter(function (q) { return q.ok; }).length;
    console.log('=== probe-s2 结束：' + pass + '/' + results.length + ' PASS ===');
    window.PROBE_RESULTS = results;
    x.reset();
  }

  window.PROBE_S2_RUN = runAll;
  if (/[?&]probe=1/.test((typeof location !== 'undefined' && location.search) || '')) runAll();
})();
