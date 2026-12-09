/* ============================================================
 * exp-tug-core.js — C8 场景2「拔河竞技场」（探究同一直线上二力的合成）C8-D3
 * 物理规格（轻绳·评审稿§§1-9锁定）：
 *   每队 合力=Σ拉力−f；f静摩擦=min(μN,需求)、滑动=μN；N=队总重；绳张力 T 两端恒等（轻绳）；
 *   未剪断时两队 |a| 同（绳约束·整绳同向平动）；剪断→两半各自积分独立。
 *   拉力=每人定值×人数（成人=3孩拉力且=3孩质量）；μ每边连续滑杆；红丝带结过阈值判胜→
 *   赢方半屏 ConfettiBurst(region) 浮出喝彩≈2.5s淡出。
 *   模型：D_i=min(F_i, μ_i·N_i)=地面实际摩擦（静=min(μN,需求)/滑动=μN）；
 *         a=(D_R−D_L)/(m_L+m_R)（右为正）；T=(D_L·m_R+D_R·m_L)/(m_L+m_R) 两端恒等；
 *         被拖队判据 T>μ_i·N_i ⇔ 该队拉力需求超过地面摩擦（clip s2-e2 口径）。
 * 摆放契约（D23轮18·人物渲染sprite）：人物握点落绳锚（grip分数单源 PROPS.C8_GRIP·蓝队dir=-1镜像）；绳＝rope_marker opt.via
 *   平滑polyline穿过每人握点世界位＋绳结（成人/儿童握高不同→绳微起伏自然）；绘制序=绳先人后（手盖绳=握持感）；
 *   人物＝渲染sprite（服装队色烘焙PNG·程序化绘制/tint/mask已废）；身高单源＝成人画布高×0.34、儿童＝成人×GRIP_Y_FRAC_ADULT/GRIP_Y_FRAC_CHILD（D25项③派生≈0.7036）。
 * D24轮19：拖拽冻屏修复（drawDrag兼容池示例p=null＋tick draw包try/catch保rAF循环）；空锚位可见标记（D24锚标函数·D25轮20已废→绳锚同语言：rope_marker opt.anchors握节球）。
 * D25轮20六项（蔡总16:47拍板＋17:23「僵持改8秒」）：①绳锚同语言（D24锚标函数整段删·绳上握节球只画anchors两队8锚·丝带单飘尾）②手为吸附指示（拖拽幽灵拳心live磁吸空锚·onUp落锚·拳心不近锚静默拒）
 *   ③握点逐队常量＋儿童比例单源childH＝adultH×0.482/0.685≈0.7036（儿童握高＝成人红握高→绳水平共线）④受力分析解耦（chk-l1..l4不再联动开力图示·力图示只管mg/N·dT→l2门/df→l3门·各层只画自己取消只撤自己）
 *   ⑤僵持8秒→平局（winner='draw'·RS.over/win同步·netline「平局·双方力均衡」）⑥再赛＝软重置resetAll(false)（人员/μ/复选保留→idle艺术字回「开始」）。
 * D27轮22：等效互换T1泛化——触发 child>=3&&adult==0（旧恰3过窄·4孩边也触发）；槽号最大3名小孩回池、其余人slot/dy零动＋池1成人takeSlot最近空锚上绳（与保留小孩连片）；等效不变（3孩≡1成人）。
 * D30轮25：面板重组——力图示→纵向力（每人压力↓棕＋支持力↑蓝·同点反向共线于脚跟-地面接触面(q.x,groundY)·值m·g·相互作用对语义）、每人拉力→横向力（每人拉力＝T×m_i/M队·指向绳结·作用点手gripPoint·橙 ＋ 每人摩擦＝f队×m_i/M队·dirOut·作用点脚跟·红·分摊单源禁能力值PULL）；
 *   删「绳两端拉力」/「全队合力」两层（原第2/3受力层·注册段/handler/FO_IDS随删）；合力chk-net＝每队PhET三箭组（同源(teamAnchorX,groundY−adultH×1.25)总拉力/总摩擦共线反向对＋合力绿偏置上方44px·块状箭style:'block'·T=0/f=0短桩0N勾了即见）；
 *   新增chk-grav重力独立层（每人重力↓紫#7c3aed·重心FO_COM·值m·g·不连带其他层·每次勾上pulse('grav')→clip s2-e10播报）。
 * D31轮26五项（蔡总16:11两图五条）：①三箭组同源y降 groundY−adultH×1.12（旧1.25）·合力绿offset y=-24（旧-44）贴近对；②复选面板删组头小标题·列重排（左＝合力/质量/摩擦动力卡｜右＝重力/纵向力/横向力·grid两栏照旧·html侧）；
 *   ③开始/再赛艺术字 fs 0.17uH→0.13uH·热区220×100→180×80（中心uH×0.20照旧）；④接触点＝脚底中心 FO_FOOT_CENTER 分数单源 footContact()（横向每人摩擦＋纵向压力/支持力对共用·旧q.x中心废·拉力手点/重力重心零改）；
 *   ⑤定格钮移grp-sys恒显（废run-only隐藏）·文案定格↔继续·toggle S.paused＝全画面暂停（advance()跳step与S.t推进·dirty重绘仍许供勾选检查）·run中S.frozen镜像paused（pose/merge语义保留）·
 *   暂停帧mergeP按wall-dt特例推进（自step()移入advance()暂停分支·剪断态照常·保合拢教学动画）·开赛/重置清paused。
 * D33轮28（蔡总11-29 00:51/01:13拍板）：①定格合并影子改ForceOverlay.drawBlockArrow块状箭单源画法（飞行末段0.15s交叉淡化·闪烁0.6s两下·
 *   len=blockLen(S.T/DISP,120)与真箭spec完全同参严丝合缝·不画字·绿合力箭不闪）＋__exp2.mergeShadowSpecs测试钩子；
 *   ②剪绳后时序：人物后仰（旋转轴footContact·红左蓝右·LEAN_MAX 0.45rad ease-out 0.8s后持续小摆永不停）＋后退（min(leanT×46,钳制值)人全程完整可见）·
 *   绳端跟随人手位（drawRope绘制端偏移·ropeEnds纯净）·race保持'run'不进over（s2-end加cut.on闸）·cut.on剪绳钮隐藏·2s后浮「再赛」药丸（_startLabel钩子）·
 *   startOrRematch软重置扩展cut态·s2-e8孤儿clip救活：RS.layer4死键删→cutRematch（cut.t跨2.0上升沿pulse恰一次·say逐字零改）；内容零改：Σ=T/f分摊/触发条件/三箭组几何/面板/语音文案冻结。
 * D34轮29（蔡总11-29 00:51「闪两下」可见性）：drawFreezeMerge 拆绘制序两段——drawMergeFly（细箭飞行＋交叉淡化淡出·原L822位不变·真箭之下无碍）＋
 *   drawMergeFlash（块状影淡入＋闪烁两下·移到 ForceOverlay.draw 之后·影叠真箭之上→峰谷像素可见·修复前闪烁段全屏像素差=0）；几何/参数/时序零改。
 * D35轮30（蔡总11-29 08:56三条＋09:22三修正＋09:38「开始」）：①合并飞行0.6s→1.2s放慢（MERGE_FLY=1.2/1.8·MERGE_FLASH_END=1.0·时间轴除数仍1.8s）＋错峰起飞（每人箭按slot升序间隔0.12s·第i人飞行窗[i×MERGE_STAGGER,MERGE_FLY]各自easeInOut·飞行箭禁带标签）；
 *   ②三处水平位置固定 teamFixedX(红W·0.25/蓝W·0.75)不随人飘：syncOverlay三箭组bx／合并靶mergeTargetX／动力卡driveCardPos x（删teamAnchorX+clamp）三处共用＋质量标massLabelPos改锚0基准（anchorXs[0]+dirOf×REF_W×0.55·REF_W=参考成人宽单源·不读people·勾选即见空队0kg）；
 *   ③pullRamp单源：开赛up 0.8s easeOut滚上／剪断down 0.5s easeIn滚下·有效拉力 F_eff=effPull=teamPull×pullRamp 单乘数派生全链（D/T/net/aPhys/v/s＋computeStaticForces idle ramp=0→0N）·力标签逐帧Math.round滚动·
 *   保护门 staticNow 加 ramp>=1 闸（up期间 stalemateT=0/RS.stalemate=false/8秒平局/swapArmed/打滑 全不计）·cut物理retL/retR/leanT/2s药丸独立零改·T/f 随down坡道滚下非瞬零；__exp2 增 displayForces/teamFixedX/mergeTargetX 钩子；内容零改（物理终态/相持8秒/胜负阈值/分摊Σ=T/f/面板/语音文案/触发键全冻结）。
 * D36轮31（蔡总11-29 12:42三条＋14:10「开工」）：①判胜负瞬间力状态冻结快照——win分支与8秒draw分支 run→over 那一帧拍 S.endSnap={T,fRed,fBlue,net}（cut分支零改不拍·down ramp照旧）；
 *   computeStaticForces over且有快照→直接恢复快照值（废over归零与重算）→三箭组/每人分摊箭/箭长/数值全停留结束那一刻；startRace/resetAll清快照；__exp2.endSnap()钩子；netline/s2-end 2.6s/再赛药丸/喝彩零改；
 *   ②三箭组随人物同滑——syncOverlay bx＝teamFixedX(tm)+S.s／mergeTargetX＝teamFixedX(tm)+S.s（同公式·影子零偏移）；over时S.s冻住→停滑动终点；idle S.s=0→四分之一位；动力卡不滑·质量标锚0随滑零改；
 *   ③动力卡内挪＋窝卡让位单源 cardGeom(tm)——txt同drawDriveCards文案·textW=measureText+16(700 12px)·自由区 red=[poolRed右缘+10,cx−10]/blue=[cx+10,poolBlue左缘−10]·cardW=min(textW,zoneW)·scale=cardW/textW·
 *   x=clamp(W×0.30/0.70,lo+cardW/2,hi−cardW/2)·y土层零改→卡边缘离窝卡≥10px恒成立（窄屏自动缩卡）；driveCardPos/drawDriveCards/μ系数行字共用cardGeom（font=12×scale·卡宽=w·无第二套卡宽）；红左蓝右镜像零改。
 * D37轮32（蔡总11-29 21:40标签跳变bug＋幕布解法＋21:44「可以」）：①三箭组块状箭标签位置模式一次定死（禁逐帧判随箭长瞬跳）——core 判定单源 blockLabelFields：
 *   up-ramp 用目标满值 blockLen(target/DISP,120) vs tw+12（全程恒定）／down-ramp 锁存 cut 瞬间 S.labelLatch[id]（enterCut 唯一写点·禁按最终0重判）／静态逐帧（值不变→无跳变·idle 0N→'out'）；
 *   finalC＝目标箭长杆中心（up满值·down锁存·静态当前）·clipLen＝max(0,当前len−HL) 单源（HL 读 ForceOverlay.blockHL）；spec 增 labelMode/labelClipLen/labelFinalC 透传 force-overlay.labelBlock；
 *   ②幕布揭示——labelBlock opt.mode='in'：裁剪窗＝当前杆内腔 rect(0,-SW/2,clipLen,SW)（rotate对齐杆向）·文字以 finalC 世界坐标居中深字绘→杆短露0字/涨长左→右露全（剧幕拉开·down 反向合拢·归0切 'out' 挂0N）；
 *   范围仅三箭组三支块状箭（triDescs 单源·syncOverlay/labelModes 共用）·每人细箭侧挂白盒/合并块状影（无字）零碰；__exp2.labelModes() 钩子；内容零改（数值滚动/终局快照/随滑/窝卡让位/cut物理/判胜8秒/分摊Σ=T/f/面板/语音全冻结）。
 * D38轮33（蔡总11-29 22:44「剪断后摩擦不该归零·冻结规则同适剪绳」＋22:51「按照建议开工」）：①剪断瞬间拍 cutSnap 冻摩擦、滚拉力——
 *   cut分支头部覆写前懒拍单点 if(!S.cutSnap) S.cutSnap={T,fRed,fBlue}（首cut帧 S.* 仍持上一run帧值＝剪前真实态·禁 cutRope/btn-cut 重复拍）；
 *   cut分支覆写改 fRed/fBlue＝快照冻值（不再读 D.red/D.blue→摩擦不归零）、S.T＝Tnow（down 坡道滚减零改）、S.net＝0 零改；
 *   computeStaticForces 加 cut 闸（cut.on&&cutSnap→恢复快照f·T保持现值·return 前跳过静态f重算→定格暂停期间摩擦仍冻·禁被 F_eff 覆盖）；
 *   合力自动派生零新码——triDescs 既有 netMag=|T−f|／netDirX=(T>=f?−dirOut:dirOut)：T 滚过 f 时合力自动翻向 dirOut（朝本队外＝与后仰/后退同向自洽）·T==f 瞬间0N短桩照旧；
 *   每人横向摩擦分摊箭读 S.fRed/fBlue→自动冻、拉力分摊读 S.T→自动滚；driveCard 读冻值＝剪断瞬间摩擦（语义正确）；startRace/resetAll 清 cutSnap；__exp2.cutSnap() 钩子；
 *   netline cut文案/s2-e6/e7/e8/2s药丸/后仰/retL/retR/leanT/标签锁存幕布/细箭 全零改；内容零改（win/draw endSnap/绳飞物理/判胜8秒/分摊Σ=T/f/面板/语音全冻结）。
 * D40轮35（蔡总11-30 09:34「闪的是字不是箭」＋09:45「A」＝bodyAlpha方案）：①闪窗（S.frozen且mergeP∈[MERGE_FLY,MERGE_FLASH_END)）三箭组总拉/总摩 spec.bodyAlpha＝1−0.75|sin(ft·2π)|（ft同闪阶段口径·两脉冲dips·箭体对天空明暗闪两下）——
 *   force-overlay drawOne 块分支 globalAlpha 只包箭体（浅填+深边+基点圆）·labelBlock 包外恒不透明；绿合力/窗外 spec 不设（恒1）；
 *   drawMergeFlash 闪阶段两支同色影子 drawBlockArrow 删除（同色叠画真箭＝字闪根因）·交叉淡化段（k<MERGE_FLY 末0.15s）影子保留零改；几何/长度/blockLen/时序/mergeAnimActive临时靶窗 全零改。
 * 器材库冻结：person_adult/person_child_c8/rope_marker/stop_block/ForceOverlay/ConfettiBurst 全走 PROPS/共享件调用，禁私画器材。
 * UI：全 ui.css token＋c7 DOM 基线；控制栏单行（剪绳/合成冻结仅开赛后出现）；标题禁章节号；
 *   实心地面（土黄实心体＋草绿薄带·蔡总12:03禁一条线）；顶中纯文本合力行只在变化时写 DOM（PhET 笔记#10）。
 * MRR：window.MRR={mode:'tug',tug:RS} 原地 mutate 禁重赋值；core 每 tick 写电平/脉冲；GUIDE_RESET/GUIDE_PAUSE 接线。
 * 积分器：1/240s 子步＋rAF；慢放0.2×。
 * D43轮38（丝滑手感包 P1-P3/P7·蔡总 11-30 22:04 拍板「先丝滑后语音」·基线 add2a65·铁律：语音 clip 文案/触发/歌词字幕引擎生命周期零碰·触发语义(pulse/电平)/物理积分/槽判定/pointerCapture 接线/拖拽阈值 零碰）：
 *   项①P1 加载遮罩淡出＝就绪单源 bootLift（首帧全绘制完成 bootFrameDone ∧ 在册 sprite 全就绪 bootSprite 计数归零 ∨ BOOT_CEIL_MS=2.5s 兜底上限）→#boot-mask 加 .off（CSS 淡出 .35s）→400ms 后 removeChild（bootFired 闸＝幂等一次）；
 *   项②P2 微过渡全在 exp-tug.html 页内 CSS（ui.css 共享件零碰）；
 *   项③P3 提示生命周期单源 showHint（textContent 写入→显示→3s 淡出→淡出结束清 textContent='' 防残影复闪）；showFsToast 退化为「只拼文案后走 showHint」，调用点接线零改；字幕层自有 entry 淡出生命周期不共用；
 *   项④P7 拖拽视觉 lerp（dragVisPos 单源·k=12≈100ms 追上）——拖拽中实体的「绘制位」追随逻辑位；逻辑位/槽判定/hit/物理一律读 logic 零改；松手后继续追随至 <0.5px 收敛并自删条目（禁瞬跳）；dragVisSweep 每帧清 30 帧未触碰残影；抓起 grabbing 光标（仅变化时写 DOM）＋微提影 dragLift（shadowBlur+2/offsetY-1·绘制层 save/restore 内）。
 * ============================================================ */
(function () {
  'use strict';

  /* ===== 常量（物理量单点·照 exp-road-core 范式） ===== */
  var G = 9.8;
  var PULL = { child: 150, adult: 450 };     // 每人拉力定值 N（成人=3孩）D72轮67方案A（蔡总12-09 15:53拍板）：临界μ＝PULL/(MASS×G)＝0.5102（旧0.136·滑杆0~1.2近九成行程死区）·严格整数3倍保等效互换守恒·450N量级贴近真人拔河
  var MASS = { child: 30, adult: 90 };       // 每人质量 kg（成人=3孩体重参数）
  var MU_DEF = 0.60, MU_MAX = 1.2;
  var PX_M = 40;                             // 物理米→画布px（积分位移用）
  var SUB = 1 / 240;                         // 子步长 s
  var DISP = 200;                            // ForceOverlay 标尺 1cm=200N（magN 传 F/DISP）D72轮67配套标尺（旧50N）：拉力放大后总拉/总摩块状箭不撞maxLen:120封顶·主教学场景T≤900N线性区·legend经setLegendN(DISP)单源自动跟随
  var FO_COM = { x: 0.45, y: 0.55 };         // D26轮21项⑧：重心附着点＝sprite分数单源（mg↓与N↑同点反向画在重心）
  var FO_FOOT_CENTER = { adult: { red: 0.807, blue: 0.800 }, child: { red: 0.774, blue: 0.749 } };   // D32轮27项④：脚底中心-地面接触面x分数（主会话11-28实测鞋底暗簇中心单源·禁改）
  var SIDE_SLOTS = 4;                        // item1：每边4锚＝每边人数上限（与item3同源）
  var POOL = { child: 4, adult: 4 };         // D26轮21项①：每边人物池库存4大人4小孩（与4锚上限对齐·示例拖源背后库存）
  var COL = {
    red: '#dc2626', blue: '#2563eb',         // 队色（=衣裤tint同色·物理量编码）
    tension: '#d97706',                      // 张力=琥珀（块3编码色）
    fric: '#ea580c',                         // 摩擦/阻力=橙红
    net: '#7c3aed',                          // 合力=紫
    react: '#2563eb',                        // 反作用=蓝
    press: '#8d6e63',                        // D30轮25：压力（纵向力·作用地面）=棕
    pullH: '#f97316',                        // D30轮25：横向拉力（每人/总拉力）=橙统一色
    fricH: '#dc2626',                        // D30轮25：横向摩擦（每人/总摩擦）=红统一色
    netG: '#65a30d',                         // D30轮25：三箭组合力=绿
    grav: '#7c3aed',                         // D30轮25：重力独立层=紫
    text: '#28323d', sub: '#6b7885',
    sky1: '#cfe8fa', sky2: '#eef7fd', grass: '#7cb342', dirt: '#d9b380', dirtDk: '#c39a63'
  };

  /* ===== 画布脚手架 ===== */
  var cv = document.getElementById('scene');
  var ctx = cv.getContext('2d');
  var W = 960, H = 540, DPR = 1, dirty = true, lastNow = 0;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function sfx(name) { if (!S.muted && window['play' + name]) { try { window['play' + name](); } catch (e) {} } }

  /* ===== 布局 L（resize 全量重算） ===== */
  var L = {};
  function layout() {
    var zEl = document.querySelector('.zone');
    var zoneH = zEl && zEl.offsetHeight > 0 ? zEl.offsetHeight : (W < 640 ? 120 : 70);
    var uH = H - zoneH;
    L.zoneH = zoneH; L.uH = uH;
    L.groundY = Math.round(uH * 0.72);
    L.adultH = clamp(Math.round(uH * 0.34), 70, 250);        // D23轮18规格3：成人h＝画布高×0.34
    L.childH = L.adultH * PROPS.GRIP_Y_FRAC_ADULT / PROPS.GRIP_Y_FRAC_CHILD;   // D25轮20项③单源派生≈0.7036（禁写死0.62）：儿童握高＝成人红握高→绳via水平共线
    L.ropeY = L.groundY - PROPS.GRIP_Y_FRAC_ADULT * L.adultH;   // 绳名义高＝成人红握点高（GRIP_Y_FRAC_ADULT=1−sprite gripY(red) 单源派生）
    L.personW = Math.round(L.childH * 0.32);
    L.ropeLen = clamp(Math.round(W * 0.90), 240, Math.max(240, W - 8));   // item1：绳×1.5铺满画布宽
    L.cx = Math.round(W / 2);
    L.winThresh = Math.round(W * 0.14);                      // 红丝带结过阈值判胜
    var pw = clamp(Math.round(W * 0.17), 140, 260), ph = Math.round(L.adultH * 0.56) + 22;
    /* D39轮34项②：窝卡（poolRed/poolBlue）y/高按控制栏占地单源钳制——trayBand() 唯一出口（治「栏压窝卡」） */
    var tb = trayBand(ph);
    L.poolRed = { x: 12, y: tb.y, w: pw, h: tb.h };
    L.poolBlue = { x: W - 12 - pw, y: tb.y, w: pw, h: tb.h };
    L.poolScale = 0.5;                                       // 池内 idle 人物倍率
  }
  /* D39轮34项②：控制栏占地单源→图层让位——zone 顶缘（canvas 坐标）＝H−10−zoneH（.zone bottom:10px·zoneH＝zone.offsetHeight 单源·fitZone 后重测）；
     窝卡/动力卡底缘上限＝zone 顶−6px；带内上限＝groundY+4（不越地面线）；需要高超出带高则整卡压高（y＝底缘−h）·禁第二套底缘算法 */
  function trayBand(needH) {
    var zoneTop = H - 10 - (L.zoneH || 0);
    var bot = Math.min(H - 8, zoneTop - 6);
    var top = Math.max(0, (L.groundY || 0) + 4);
    var h = Math.max(24, Math.min(needH || 0, bot - top));
    return { top: top, bottom: bot, y: bot - h, h: h };
  }

  /* ===== D39轮34项①：控制栏单行 fitZone 梯队（S1 同口径页内独立实现·禁引 S1 文件）——
     判据 rows>1 || offsetHeight>96 || scrollWidth 溢出；FIT2 三阶段＝zone内全部组标签 → 两个μ读数盒 → 全屏钮文字换图标；
     每阶段后重判；调用点 init/resize/syncRunButtons/startRace/resetAll（幂等：先全复原再逐阶收）；收完立刻 layout() 重量 zoneH（项②单源） ===== */
  var FIT2 = [['zlabels'], ['ro-mu-red', 'ro-mu-blue'], ['fullicon']];
  function zoneRows() {
    var z = document.querySelector('.zone'); if (!z) return 1;
    var zt = z.getBoundingClientRect().top, tops = {};
    Array.prototype.forEach.call(z.children, function (g) {
      var r = g.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;             // display:none 收起件不入行分桶（防虚增 rows 误触发梯队）
      tops[Math.round((r.top - zt) / 30)] = 1;                 // 30px 分桶＝align-items:center 下等高件的亚像素差归一
    });
    return Math.max(1, Object.keys(tops).length);
  }
  function zoneOverflow() {
    var z = document.querySelector('.zone'); if (!z) return false;
    return z.scrollWidth > z.clientWidth + 1;                  // nowrap 下内容超容器即溢出（含收缩链到底后的残余溢出）
  }
  function fitApply(stage, hide) {
    stage.forEach(function (tok) {
      if (tok === 'zlabels') {
        var z = document.querySelector('.zone'); if (!z) return;
        Array.prototype.forEach.call(z.querySelectorAll('.zlabel'), function (el) { el.style.display = hide ? 'none' : ''; });
      } else if (tok === 'fullicon') {
        setFullIcon(hide);                                     // 文字⇄'⛶'（title 保留·S.fullIcon 态幂等）
      } else {
        var el = document.getElementById(tok); if (el) el.style.display = hide ? 'none' : '';
      }
    });
  }
  function fitZone() {
    var z = document.querySelector('.zone'); if (!z) return;
    FIT2.forEach(function (st) { fitApply(st, false); });      // 先全复原（幂等·宽档零退化）
    for (var s = 0; s < FIT2.length && (zoneRows() > 1 || z.offsetHeight > 96 || zoneOverflow()); s++) fitApply(FIT2[s], true);
    layout();                                                  // 项②：zoneH＝zone.offsetHeight 收梯队后重测（单源）
  }

  /* ===== 状态 ===== */
  var pidSeq = 0;
  function mkPerson(kind) { return { id: ++pidSeq, kind: kind, place: 'pool', dy: 0, slot: -1 }; }
  function newTeams() {
    function side() {
      var people = [];
      for (var i = 0; i < POOL.child; i++) people.push(mkPerson('child'));
      for (var j = 0; j < POOL.adult; j++) people.push(mkPerson('adult'));
      return { mu: MU_DEF, people: people };
    }
    return { red: side(), blue: side() };
  }
  var S = {
    teams: newTeams(),
    race: 'idle',                    // idle | run | over
    s: 0, v: 0, a: 0,                // 绳偏移px（右为正）/速度px/s/加速度物理m/s²
    T: 0, net: 0,                    // 绳张力N（两端恒等）/系统合力N（右为正）
    fRed: 0, fBlue: 0,               // 两边地面实际摩擦N
    slipRed: false, slipBlue: false, // 脚底打滑态（需求>μN）
    winner: '',
    endSnap: null,                     // D36轮31项①：run→over 转换那一帧力状态冻结快照 {T,fRed,fBlue,net}（win/draw两分支各一处·cut除外）
    cutSnap: null,                     // D38轮33项①：剪断瞬间摩擦冻结快照 {T,fRed,fBlue}（cut分支头部懒拍唯一写点·f冻在剪前真实态/T随down坡道滚减·startRace/resetAll清）
    cut: { on: false, t: 0, leanT: 0, remPulsed: false, retL: 0, retR: 0, vL: 0, vR: 0 },   // D33轮28项②：t剪断累计/leanT后仰动画相位/remPulsed s2-e8上升沿闸
    frozen: false, paused: false, mergeP: 0, mergeFired: false,   // D31轮26项⑤：paused＝全画面暂停（定格钮·run中frozen镜像paused）
    fullIcon: false,                    // D39轮34项①：fitZone 阶段3＝全屏钮文字⇄'⛶' 锁存态（syncFullBtn 据此让位·幂等）
    slow: false, diagram: false, narr: true, muted: false,
    layers: { l1: false },   // D30轮25：l2绳两端拉力/l3全队合力层随面板行删；l1＝横向力（每人拉力＋摩擦·分摊）
    chk: { net: false, mass: false, drive: false, grav: false }, // D30轮25：新增chk-grav重力独立层（显示组）；net＝三箭组门
    markerOff: 0, realignArmed: true, // Q7 不共线→红标横移量/边沿武装
    swapArmed: false,                 // Q4 等效换人后待开赛结果
    stalemateT: 0, overT: -1,
    dustT: 0, dustN: 0,               // D73轮68项①：僵持脚下尘土发批计时秒/累计批数（探针读口·resetAll两分支清零）
    pullRamp: 0, rampMode: null, rampT: 0, rampFrom: 0,   // D35轮30项③：拉力坡道单源（idle=0·开赛=up 0.8s easeOut滚上·剪断=down 0.5s easeIn滚下；有效拉力 F_eff=teamPull×pullRamp 单乘数派生全链）
    labelLatch: {},               // D37轮32项①：三箭组块状箭标签模式锁存（仅 enterCut 赋值·down-ramp 期间恒用 cut 瞬间 {mode,len}·禁按最终0重判→防标签跳变）
    t: 0,                             // 全局动画相位（呼吸/飘尾）
    fx: [],                           // ConfettiBurst 特效队列 {t0,seed,x,y,opt}
    drag: null,                       // {p:person, team:'red'|'blue', from:'pool'|'rope', x, y}
    ps: { mode: 'idle' },
    ropeRet: null                     // rope_marker 本帧返回 {mounts:{grips},marker,ends}
  };
  window.C8V1_TUG = S;

  /* ===== MRR（engine-core 只读契约：原地 mutate 禁重赋值） ===== */
  var RS = {
    started: false, stalemate: false, dragged: false, win: false, cut: false,
    frozen: false, mergeDone: false, realign: false, layer3: false, cutRematch: false,   // D33轮28项②C：layer4死键删→cutRematch（剪绳2s再赛药丸浮现＝s2-e8触发）
    driveCard: false, swapDone: false, needGuide: false, over: false, grav: false,
    winner: '', netForce: 0, idle: 0,
    stage: 0, started3: false, paused3: false, enter4: false, over3: false, over3At: 0   // D70轮65项④：播报剧本状态机（stage 0未开赛/1首轮/2调摩擦轮/3合力轮/4僵持轮/5自由·三脉冲闩＋over3At毫秒戳·硬重置全清）
  };
  window.MRR = { mode: 'tug', tug: RS };
  var pulseTimers = {};
  function pulse(key) {
    RS[key] = true;
    if (pulseTimers[key]) clearTimeout(pulseTimers[key]);
    pulseTimers[key] = setTimeout(function () { RS[key] = false; pulseTimers[key] = null; }, 1000);
  }
  function clearPulses() { for (var pk in pulseTimers) { clearTimeout(pulseTimers[pk]); pulseTimers[pk] = null; } }

  /* ===== 队伍派生量 ===== */
  function ropePeople(team) { return S.teams[team].people.filter(function (p) { return p.place === 'rope'; }); }
  function teamPull(team) { var f = 0; ropePeople(team).forEach(function (p) { f += PULL[p.kind]; }); return f; }
  function effPull(team) { return teamPull(team) * S.pullRamp; }   // D35轮30项③：有效拉力单源＝队总拉力×坡道（单乘数·下游D/T/net/aPhys/v/s全链据此派生·禁第二套动画）
  function teamMass(team) { var m = 0; ropePeople(team).forEach(function (p) { m += MASS[p.kind]; }); return m; }
  function teamCounts(team) {
    var c = { child: 0, adult: 0 };
    ropePeople(team).forEach(function (p) { c[p.kind]++; });
    return c;
  }

  /* ===== 人物世界位（D23轮18：握点落绳锚＋绳via平滑polyline穿握点） ===== */
  function personH(p) { return p.kind === 'adult' ? L.adultH : L.childH; }
  function dirOf(team) { return team === 'red' ? 1 : -1; }   // sprite原生朝右＝红队朝绳结；蓝队 dir=-1 镜像
  function personW(team, p) { return PROPS.personSpriteW(p.kind, team, personH(p)); }   // sprite宽＝h×PNG宽高比（库单源）
  function anchorXs(team) {
    /* item1：每边4锚均布外段；绳结±12%绳长＝清场禁锚区；index0＝最内（近结） */
    var ends = ropeEnds();
    var knot = L.cx + S.s;
    var clear = L.ropeLen * 0.12;
    /* D33轮28项②A：剪断态锚位不随被拉走的绳尾漂移（去retL/retR＝静绳端）——人留原位后仰+小幅后退全程完整可见，只有绳被拖走（绳尾可出屏） */
    var e0x = S.cut.on ? ends[0].x + S.cut.retL : ends[0].x;
    var e1x = S.cut.on ? ends[1].x - S.cut.retR : ends[1].x;
    var a, b;
    if (team === 'red') { a = e0x; b = knot - clear; }
    else { a = knot + clear; b = e1x; }
    var out = [];
    for (var i = 0; i < SIDE_SLOTS; i++) {
      var t = (team === 'red') ? (SIDE_SLOTS - 1 - i + 0.5) / SIDE_SLOTS : (i + 0.5) / SIDE_SLOTS;
      out.push(a + (b - a) * t);
    }
    return out;
  }
  function personPos(team, p) {
    var ax = anchorXs(team);
    var k = clamp(p.slot, 0, SIDE_SLOTS - 1);
    var G = PROPS.C8_GRIP[p.kind][team === 'blue' ? 'blue' : 'red'];   // D25项③：握点分数逐队
    var gx = (G.x - 0.5) * personW(team, p);   // 握点离身体中心x偏移（sprite分数单源）
    return { x: ax[k] - dirOf(team) * gx, y: L.groundY + p.dy };   // 脚落地·握点恰落绳锚ax[k]；dy=Q7 上下微拖偏移
  }
  function emptySlots(team) {
    var used = {}; ropePeople(team).forEach(function (p) { used[p.slot] = 1; });
    var out = []; for (var i = 0; i < SIDE_SLOTS; i++) if (!used[i]) out.push(i);
    return out;
  }
  function takeSlot(team, x) {
    var es = emptySlots(team); if (!es.length) return -1;
    var ax = anchorXs(team), best = -1, bd = 1e9;
    es.forEach(function (s) { var d = Math.abs(ax[s] - x); if (d < bd) { bd = d; best = s; } });
    return best;
  }
  function handY(team, p) {                                      // 握点世界y（D25项③＝groundY+dy−GRIP_Y_FRAC[kind][team]×h·逐队单源派生）
    var fr = PROPS.GRIP_Y_FRAC[p.kind][team === 'blue' ? 'blue' : 'red'];
    return L.groundY + p.dy - fr * personH(p);
  }
  function gripPoint(team, p) {                              // 握点世界位＝绳锚x＋握点高y（绳via/力箭头附着/探针对齐单源）
    var ax = anchorXs(team);
    return { x: ax[clamp(p.slot, 0, SIDE_SLOTS - 1)], y: handY(team, p) };
  }
  function footContact(team, p) {                           // D32轮27项④：脚底中心-地面接触面世界位单源（横向每人摩擦＋纵向压力/支持力对共用·FO_FOOT_CENTER分数×sprite宽）
    var q = personPos(team, p);
    return { x: q.x + dirOf(team) * (FO_FOOT_CENTER[p.kind][team === 'blue' ? 'blue' : 'red'] - 0.5) * personW(team, p), y: L.groundY };
  }

  /* ===== 特效 ===== */
  function burst(x, y, seed, opt) { S.fx.push({ t0: S.t, seed: seed, x: x, y: y, opt: opt || {} }); }
  function winRegion(winner) {
    return winner === 'red'
      ? { x: 0, y: 0, w: W / 2, h: L.uH }
      : { x: W / 2, y: 0, w: W / 2, h: L.uH };
  }

  /* ===== D35轮30项③：拉力坡道单源 advanceRamp——开赛=up滚上（0.8s easeOut 1−(1−t)³）／剪断=down滚下（0.5s easeIn t²·从 rampFrom 递减到0）；
     到端点置 rampMode=null；有效拉力 F_eff=effPull 全链据 pullRamp 派生（单乘数·禁第二套动画）；up期间保护门（相持/8秒平局/swapArmed/打滑）不计（见 staticNow 闸） ===== */
  function advanceRamp(dt) {
    if (S.rampMode === 'up') {
      S.rampT += dt;
      var t = Math.min(1, S.rampT / 0.8);
      S.pullRamp = 1 - Math.pow(1 - t, 3);            // easeOut=1−(1−t)³
      if (t >= 1) { S.pullRamp = 1; S.rampMode = null; }
    } else if (S.rampMode === 'down') {
      S.rampT += dt;
      var t2 = Math.min(1, S.rampT / 0.5);
      S.pullRamp = S.rampFrom * (1 - t2 * t2);        // easeIn=t²→rampFrom×(1−t²)
      if (t2 >= 1) { S.pullRamp = 0; S.rampMode = null; }
    }
  }

  /* ===== 物理步进（1/240 子步由 tick 拆入；本函数吃任意 dt） ===== */
  function step(dt) {
    var ch = false;
    S.t += dt;
    /* fx 生命周期清理 */
    for (var fi = S.fx.length - 1; fi >= 0; fi--) {
      var age = S.t - S.fx[fi].t0;
      if (age > (S.fx[fi].opt.region ? 2.6 : 1.3)) S.fx.splice(fi, 1);
    }
    /* Q7 不共线归线：dy 指数松弛回0，红标横移量随之回归 */
    var anyDy = 0;
    ['red', 'blue'].forEach(function (tm) {
      S.teams[tm].people.forEach(function (p) {
        if (p.place === 'rope' && Math.abs(p.dy) > 0.2) { p.dy *= Math.exp(-dt * 2.2); anyDy += p.dy * (tm === 'red' ? 1 : -1); ch = true; }
        else if (p.place === 'rope') p.dy = 0;
      });
    });
    var mTarget = anyDy * 0.35 * L.winThresh / 60;
    if (Math.abs(S.markerOff - mTarget) > 0.2) { S.markerOff += (mTarget - S.markerOff) * Math.min(1, dt * 4); ch = true; }
    else S.markerOff = mTarget;
    if (anyDy !== 0 && S.realignArmed) { S.realignArmed = false; pulse('realign'); }
    if (anyDy === 0 && Math.abs(S.markerOff) < 0.5) S.realignArmed = true;

    /* D31轮26项⑤：冻结合并动画块（mergeP推进）移出step→advance()暂停分支（定格＝全画面暂停·mergeP按wall-dt特例推进） */

    if (S.race !== 'run' || S.frozen) {
      S.a = 0; S.net = 0;
      computeStaticForces();
      syncRS(dt);
      return ch;
    }

    /* --- 开赛动力学（D35轮30项③：有效拉力 F_eff=effPull=teamPull×pullRamp·下游 D/T/net/aPhys/v/s 全链单乘数派生·禁第二套动画） --- */
    advanceRamp(dt);                                 // 坡道推进（up滚上/down滚下）；up期间下方 staticNow 闸使保护门不计
    var F = { red: effPull('red'), blue: effPull('blue') };
    var m = { red: teamMass('red'), blue: teamMass('blue') };
    var N = { red: m.red * G, blue: m.blue * G };
    var fmax = { red: S.teams.red.mu * N.red, blue: S.teams.blue.mu * N.blue };
    var D = { red: Math.min(F.red, fmax.red), blue: Math.min(F.blue, fmax.blue) };   // 地面实际摩擦=驱动（静=min(μN,需求)/滑动=μN）
    var M = m.red + m.blue;
    var Tnow = M > 0 ? (D.red * m.blue + D.blue * m.red) / M : 0;   // 轻绳：张力两端恒等（单标量·cut态随down坡道递减→非瞬零）

    if (S.cut.on) {
      /* 剪断→两半各自积分独立：各队被自己拉力拖离中心（摩擦限速）；D33项②：cut保持race='run'（不进over·物理与后仰动画持续）；
         D35项③：cut物理（retL/retR acc260/leanT/2s药丸/e6/e8）独立零改；T 数值随坡道 down 滚下至0（非瞬零）；
         D38轮33项①：摩擦不归零——首cut帧覆写前懒拍剪前真实态（S.fRed/fBlue 仍持上一run帧值·唯一写点），f 冻在快照、T 照旧滚减
         → triDescs 合力 |T−f| 随 T 滚过 f 自动翻向 dirOut（与后仰/后退同向自洽·零新增动画码） */
      if (!S.cutSnap) S.cutSnap = { T: S.T, fRed: S.fRed, fBlue: S.fBlue };
      S.T = Tnow; S.net = 0; S.fRed = S.cutSnap.fRed; S.fBlue = S.cutSnap.fBlue;
      var acc = 260;
      S.cut.vL = Math.min(S.cut.vL + acc * dt, 180);
      S.cut.vR = Math.min(S.cut.vR + acc * dt, 180);
      S.cut.retL += S.cut.vL * dt; S.cut.retR += S.cut.vR * dt;
      S.cut.t += dt; S.cut.leanT += dt;                    // D33项②：剪断累计t（2s再赛药丸/s2-e8）＋后仰动画相位（永不停）
      if (S.cut.t >= 2.0 && !S.cut.remPulsed) { S.cut.remPulsed = true; pulse('cutRematch'); }   // s2-e8 再赛药丸浮现上升沿（恰一次）
      S.v = 0; S.a = 0;
      ch = true;
      syncRS(dt);
      return ch;
    }

    var netN = D.blue - D.red;                       // 系统合力（右为正）＝两边地面摩擦驱动之差
    var aPhys = M > 0 ? netN / M : 0;                // 绳约束：两队 |a| 同（整绳同向平动）
    S.T = Tnow;
    S.net = netN;
    S.fRed = D.red; S.fBlue = D.blue;
    S.slipRed = F.red > fmax.red + 1e-9;             // 被拖/打滑判据：拉力需求(F_eff)超过地面摩擦（ramp期间不滑）
    S.slipBlue = F.blue > fmax.blue + 1e-9;
    S.a = aPhys;

    var staticNow = S.pullRamp >= 1 && Math.abs(netN) < 0.5 && Math.abs(S.v) < 0.5;   // D35项③保护门：ramp<1（up期间）不入相持支→stalemateT/RS.stalemate/8秒平局/swapArmed 仅 ramp>=1 才计（else支清 stalemateT=0/RS.stalemate=false）
    if (staticNow && Math.abs(anyDy) < 0.5) {
      /* 相持：静摩擦自调 min(μN,需求)，系统不动 */
      S.v = 0;
      S.stalemateT += dt;
      if (S.stalemateT >= 1.0 && !RS.stalemate) { RS.stalemate = true; }   // s2-e1 相持定格播（电平）
      if (S.swapArmed && S.stalemateT >= 1.2) { S.swapArmed = false; pulse('swapDone'); }   // Q4 等效换人赛果不变
      if (S.stalemateT >= 8) {                     // D25轮20项⑤：僵持8秒→平局（蔡总17:23「僵持改8秒」）
        S.race = 'over'; S.winner = 'draw'; S.v = 0; S.overT = 0;
        S.endSnap = { T: S.T, fRed: S.fRed, fBlue: S.fBlue, net: S.net };   // D36项①：平局瞬间冻结快照（run→over那一帧·此处赋值之一）
        RS.winner = 'draw'; RS.over = true; RS.win = true;
        if (RS.stage === 3) { RS.over3 = true; RS.over3At = performance.now(); }   // D70项④：合力轮判进over那刻置闩＋毫秒戳（win/draw两分支都置·s2n-f4自延时1s触发源）
        syncRunButtons();
      }
    } else {
      if (RS.stalemate) { RS.stalemate = false; S.stalemateT = 0; }
      S.v += aPhys * PX_M * dt;
      S.s += S.v * dt;
      ch = true;
      if (!RS.dragged && Math.abs(S.v) > 2) {
        pulse('dragged');                            // s2-e2 被拖瞬间播
        var loser = S.v > 0 ? 'red' : 'blue';        // 被拖方＝合力指向的对侧
        var lx = teamAnchorX(loser);
        burst(lx, L.groundY - 6, 7.7, { gray: true });   // 败方脚滑尘土（手感：蹭蹭蹭碎步+尘土）
      }
      if (S.swapArmed && Math.abs(S.s) > L.winThresh * 0.5) { S.swapArmed = false; pulse('swapDone'); }
      /* 胜负：红丝带结过阈值（D19轮14#5：地面三角标记已删·判胜逻辑不动） */
      if (Math.abs(S.s) >= L.winThresh) {
        S.winner = S.s > 0 ? 'blue' : 'red';
        S.race = 'over'; S.v = 0;
        S.endSnap = { T: S.T, fRed: S.fRed, fBlue: S.fBlue, net: S.net };   // D36项①：判胜瞬间冻结快照（run→over那一帧·此处赋值之二）
        pulse('win');
        RS.winner = S.winner;
        RS.over = true; RS.win = true;   // D71项①：win分支判定瞬间置旗（draw分支同款·根治overT死码——race='over'后step()物理段入口提前返回·overT块永不再执行·致所有R.tug.over===true胜负判定clip在win局永不播）
        if (RS.stage === 3) { RS.over3 = true; RS.over3At = performance.now(); }   // D70项④：同上（win分支）
        burst(0, 0, S.winner === 'red' ? 3.1 : 5.3, { region: winRegion(S.winner) });   // 赢方半屏喝彩≈2.5s淡出
        S.overT = 0;
        syncRunButtons();
      }
    }
    /* D73轮68项①：僵持/上坡期脚下较劲尘土（蔡总12-09 20:35：点开始后全静看不出开赛）——
       条件＝run∧非剪断∧|v|≤2（绳未移动：含0.8s上坡＋整段僵持）；每0.55s给每个绳上选手脚底一小撮灰土
       （count12/scale0.55/life0.9＝比打滑42粒小土·视觉区分「蹬地较劲」vs「蹭蹭滑」）；
       移动(|v|>2)/判定(over)/暂停(step不进)/剪断(cut分支先return) 四态自然停；seed=p.id*13+dustN 确定性伪随机；
       纯视觉追加：只读S.v/S.cut.on判条件＋写S.dustT/S.dustN/S.fx·不碰任何物理量 */
    if (S.race === 'run' && !S.cut.on && Math.abs(S.v) <= 2) {
      S.dustT += dt;
      if (S.dustT >= 0.55) {
        S.dustT = 0; S.dustN++;
        ['red', 'blue'].forEach(function (tm) {
          ropePeople(tm).forEach(function (p) {
            var fc = footContact(tm, p);
            burst(fc.x, L.groundY - 4, p.id * 13 + S.dustN, { gray: true, count: 12, scale: 0.55, life: 0.9 });
          });
        });
      }
    }
    if (S.race === 'over' && S.overT >= 0 && !S.cut.on) {   // D33项②：cut.on 后 s2-end 总结语音不得触发（剪绳态永不进over·双保险skip）
      S.overT += dt;
      if (S.overT >= 2.6 && !RS.over) { RS.over = true; pulse('over'); S.overT = -1; }   // s2-end 流程结束播（queue）
    }
    syncRS(dt);
    return true;
  }
  function computeStaticForces() {
    /* D38轮33项①：cut 闸——剪断态摩擦恒冻在 cutSnap（定格/暂停帧亦不被 F_eff 静态重算覆盖）；T 保持现值（down 坡道滚减）→跳过下方静态 f 重算 */
    if (S.cut.on && S.cutSnap) { S.fRed = S.cutSnap.fRed; S.fBlue = S.cutSnap.fBlue; return; }
    /* 非开赛/冻结帧：静态口径（f=需求=min(μN,Σ有效拉力)，T=Σ端值）；D35轮30项③：亦乘 ramp（idle ramp=0→F_eff=0→0N短桩照旧） */
    var F = { red: effPull('red'), blue: effPull('blue') };
    var fmax = { red: S.teams.red.mu * teamMass('red') * G, blue: S.teams.blue.mu * teamMass('blue') * G };
    S.fRed = Math.min(F.red, fmax.red); S.fBlue = Math.min(F.blue, fmax.blue);
    S.T = S.race === 'run' ? S.T : 0;
    S.slipRed = F.red > fmax.red + 1e-9; S.slipBlue = F.blue > fmax.blue + 1e-9;
    /* D36轮31项①：判胜负瞬间力状态冻结快照——over 且有 endSnap（win/draw 两分支所拍·cut态race仍run不入）→
       T/fRed/fBlue/net 直接恢复快照值（废 over 归零与重算）→三箭组总拉/总摩/合力、每人横向分摊箭、箭长、数值全部停留结束那一刻 */
    if (S.race === 'over' && S.endSnap) {
      S.T = S.endSnap.T; S.fRed = S.endSnap.fRed; S.fBlue = S.endSnap.fBlue; S.net = S.endSnap.net;
    }
  }
  function teamAnchorX(team) {
    var rp = ropePeople(team);
    if (!rp.length) return team === 'red' ? L.cx - L.ropeLen * 0.3 : L.cx + L.ropeLen * 0.3;
    var x = 0, n = 0;
    rp.forEach(function (p) { var q = personPos(team, p); x += q.x; n++; });
    return n ? x / n : L.cx;
  }
  /* D35轮30项②：三处水平位置固定（不随人飘）——单源 teamFixedX＝红 W×0.25／蓝 W×0.75；三箭组 bx／合并靶 mergeTargetX／动力卡 driveCardPos x 三处共用
     D36轮31项②：三箭组随人物同滑——固定基准＋S.s（与绳结同位移）：bx＝teamFixedX(tm)+S.s／mergeTargetX＝teamFixedX(tm)+S.s（同公式·影子零偏移）；
     over时 S.s 冻住→停滑动终点；idle S.s=0→四分之一位（加人换人不飘）；动力卡不滑（只按项③内挪） */
  function teamFixedX(team) { return team === 'red' ? W * 0.25 : W * 0.75; }
  function mergeTargetX(team) { return teamFixedX(team) + S.s; }   // D36项②：合并靶落点＝三箭组总箭位（同公式含S.s·飞行箭/块状影与真箭零偏移）
  /* D35轮30项②：质量标改锚0基准固定——x＝最内锚 anchorXs[0]+dirOf×REF_W×0.55（REF_W＝参考成人宽常量单源·禁读实际占位者）、y＝groundY−adultH×1.08；
     不读 people 数组（换小孩/空槽/挪人位置不变·随绳结 S.s 与人同滑＝锚点本义）；chk-mass 勾选即见（空队『总质量 0kg』位置不变） */
  function massLabelPos(team) {
    var REF_W = PROPS.personSpriteW('adult', team, L.adultH);
    return { x: anchorXs(team)[0] + dirOf(team) * REF_W * 0.55, y: L.groundY - L.adultH * 1.08 };
  }
  /* D32轮27项③＋D35轮30项②＋D36轮31项③：摩擦动力卡沉土层——y＝groundY+(H−groundY)×0.30 单源零改·红左蓝右镜像零改；
     项③内挪＋窝卡让位单源 cardGeom(tm)：txt同drawDriveCards文案·textW=measureText+16（font 700 12px基准）·
     自由区 red=[L.poolRed.x+w+10, L.cx−10]／blue=[L.cx+10, L.poolBlue.x−10]·zoneW=hi−lo·cardW=min(textW,zoneW)·scale=cardW/textW·
     x=clamp(W×(red?0.30:0.70), lo+cardW/2, hi−cardW/2) → 卡边缘离窝卡≥10px恒成立（含窄屏自动缩卡）；动力卡不随S.s滑（土层地面带） */
  function cardGeom(tm) {
    var f = tm === 'red' ? S.fRed : S.fBlue;
    var txt = '摩擦力＝摩擦系数×压力＝' + Math.round(f) + 'N';   // D26轮21项⑨：纯中文文案（与drawDriveCards同源·禁第二套）
    ctx.save();
    ctx.font = '700 12px sans-serif';
    var textW = ctx.measureText(txt).width + 16;
    ctx.restore();
    var lo = tm === 'red' ? (L.poolRed.x + L.poolRed.w + 10) : (L.cx + 10);
    var hi = tm === 'red' ? (L.cx - 10) : (L.poolBlue.x - 10);
    var zoneW = Math.max(0, hi - lo);
    var cardW = Math.min(textW, zoneW);
    var scale = textW > 0 ? cardW / textW : 1;
    var x = clamp(W * (tm === 'red' ? 0.30 : 0.70), lo + cardW / 2, hi - cardW / 2);
    /* D39轮34项②：动力卡 y 同钳（图层带内且卡底缘 ≤ zone顶−6·trayBand 单源·桌面档原式即满足→零位移） */
    var y = Math.min(L.groundY + (H - L.groundY) * 0.30, trayBand(0).bottom - 8);
    return { x: x, y: y, w: cardW, scale: scale, txt: txt, textW: textW, zoneW: zoneW, lo: lo, hi: hi };
  }
  function driveCardPos(team) { return cardGeom(team); }   // D36项③：x/w/scale 单源改调 cardGeom（旧 teamFixedX 固定x废）
  var lastUserT = 0;
  function markUser() { lastUserT = performance.now(); }
  function syncRS(dt) {
    RS.netForce = Math.round(S.net);
    RS.started = S.race !== 'idle';
    RS.cut = S.cut.on;
    RS.frozen = S.frozen;
    RS.win = RS.win || false;
    var ropeN = ropePeople('red').length + ropePeople('blue').length;
    RS.needGuide = S.race === 'idle' && ropeN === 0 && RS.idle > 5;
  }

  /* ===== D31轮26项⑤：advance＝tick/探针共用的步进闸——paused＝全画面暂停（跳过step与S.t推进）；
     run中 S.frozen 镜像 paused（pose/merge语义保留）；暂停帧 mergeP 按 wall-dt 特例推进（剪断态照常）保合拢教学动画 ===== */
  function advance(dt) {
    if (S.race === 'run') S.frozen = S.paused;
    if (!S.paused) return step(dt);
    RS.frozen = S.frozen;                          // syncRS随step跳过→电平直写
    if (S.frozen && S.mergeP < 1) {
      S.mergeP = Math.min(1, S.mergeP + dt / 1.8);
      dirty = true;
      if (S.mergeP >= 1 && !S.mergeFired) { S.mergeFired = true; pulse('mergeDone'); }
    }
    return false;
  }

  /* ===== D43轮38项①P1：加载遮罩淡出（就绪单源·样式与 DOM 在 exp-tug.html）=====
     就绪＝首帧全绘制完成（tick 内 draw 成功后 bootFrameDone）∧ 在册 sprite 全就绪（bootSprite 计数归零）；
     BOOT_CEIL_MS 兜底上限＝sprite 缺失环境（props-mech 只 warn 不画）也不把页面永久关在白幕后面；bootFired 闸＝幂等一次。 */
  var BOOT_CEIL_MS = 2500, bootPending = 0, bootDrawn = false, bootFired = false;
  function bootLift() {
    if (bootFired || !bootDrawn || bootPending > 0) return;
    bootFired = true;
    var m = document.getElementById('boot-mask');
    if (!m) return;
    m.classList.add('off');
    setTimeout(function () { if (m.parentNode) m.parentNode.removeChild(m); }, 400);
  }
  function bootFrameDone() { if (!bootDrawn) { bootDrawn = true; bootLift(); } }
  function bootSprite(fn, hook) {                                  // 在册 sprite 就绪计数（缺钩子的件不计 pending·回调双用＝置 dirty 重绘＋计数递减）
    if (!fn || !fn[hook]) return;
    bootPending++;
    fn[hook](function () { dirty = true; bootPending--; bootLift(); });
  }

  /* ===== D43轮38项④P7：拖拽视觉 lerp（绘制层 only）=====
     拖拽中实体「绘制位」vis 指数追随「逻辑位」logic：vis += (logic−vis)·(1−e^(−dt·DRAG_LERP_K))，k=12≈100ms 追上；
     本函数只被绘制点调用——逻辑位/槽判定/hit/物理一律读 logic 零改；返回 null＝无残影，调用方直接用 logic；
     松手后（dragging=false）继续追随至 <DRAG_VIS_EPS 收敛并删条目（禁瞬跳）；dragVisSweep 每帧清 TTL 帧未被触碰的残影
     （实体被删/拖回 dock/转激活吸附＝绘制路径不再经过它，防条目滞留常驻续绘）。 */
  var DRAG_LERP_K = 12, DRAG_VIS_EPS = 0.5, DRAG_VIS_TTL = 30, DRAG_VIS_REL = 24, VIS_DT = 1 / 60, dragVis = {}, dragVisFrame = 0;
  function dragVisPos(key, lx, ly, dragging) {
    var e = dragVis[key];
    if (!e) { if (!dragging) return null; e = dragVis[key] = { k: key, x: lx, y: ly, lx: lx, ly: ly, f: dragVisFrame, dg: true, rel: 0 }; return e; }
    e.lx = lx; e.ly = ly; e.f = dragVisFrame; e.dg = !!dragging;
    var k = 1 - Math.exp(-(VIS_DT > 0 ? VIS_DT : 1 / 60) * DRAG_LERP_K);
    e.x += (lx - e.x) * k; e.y += (ly - e.y) * k;
    if (dragging) { e.rel = 0; return e; }
    /* 松手后只再追随 DRAG_VIS_REL 帧（禁瞬跳）；逻辑位自身仍随车运动者（测速仪挂钩/探针同步）不无限追尾＝残影根治 */
    e.rel++;
    if (e.rel > DRAG_VIS_REL || (Math.abs(e.x - lx) < DRAG_VIS_EPS && Math.abs(e.y - ly) < DRAG_VIS_EPS)) { delete dragVis[key]; return null; }
    return e;
  }
  function dragVisSweep() {
    dragVisFrame++;
    for (var k in dragVis) if (Object.prototype.hasOwnProperty.call(dragVis, k) && dragVisFrame - dragVis[k].f > DRAG_VIS_TTL) delete dragVis[k];
  }
  function dragVisDrop(prefix) { for (var k in dragVis) if (Object.prototype.hasOwnProperty.call(dragVis, k) && k.indexOf(prefix) === 0) delete dragVis[k]; }
  function dragVisUnsettled() { for (var k in dragVis) if (Object.prototype.hasOwnProperty.call(dragVis, k)) return true; return false; }
  function dragVisualPos() {
    var best = null;
    for (var k in dragVis) {
      if (!Object.prototype.hasOwnProperty.call(dragVis, k)) continue;
      var e = dragVis[k];
      if (!best || (e.dg && !best.dg) || (e.dg === best.dg && e.f > best.f)) best = e;
    }
    return best ? { key: best.k, x: best.x, y: best.y, lx: best.lx, ly: best.ly, dragging: !!best.dg } : null;
  }
  function dragLift() {                                            // 抓起微提影（绘制层·调用点必须在 save/restore 内）
    ctx.shadowColor = 'rgba(20,30,45,.30)';
    ctx.shadowBlur = (ctx.shadowBlur || 0) + 2;
    ctx.shadowOffsetY = (ctx.shadowOffsetY || 0) - 1;
  }

  /* ===== rAF 单循环（子步 1/240） ===== */
  function tick(now) {
    var dt = lastNow ? Math.min(48, now - lastNow) / 1000 : 0.016; lastNow = now;
    VIS_DT = dt;                                                 // D43轮38项④P7：拖拽视觉 lerp 帧步长（绘制层单源·与物理子步 1/240 零耦合）
    dragVisSweep();
    RS.idle = (now - lastUserT) / 1000;
    var scaled = S.slow ? dt * 0.2 : dt;
    var ch = false;
    var left = scaled;
    while (left > 1e-9) { var h = Math.min(SUB, left); ch = advance(h) || ch; left -= h; }
    if (!S.paused && (S.race === 'run' || S.fx.length || S.drag || S.frozen || ch || dragVisUnsettled())) dirty = true;   // D43轮38项④P7：拖拽残影未收敛期续绘（收敛即自删条目＝不常驻）   // D31项⑤：暂停期只按需重绘（dirty由勾选/控件置位·merge特例自置）
    /* D24轮19R1防御：draw异常不得杀rAF循环（requestAnimationFrame在其后＝旧路径一抛全冻）——catch内console.error如实报＋dirty=true下帧重画，禁吞错静默 */
    /* D43轮38项①P1：首个成功全绘制帧＝遮罩就绪源之一（bootFrameDone 幂等·draw 异常帧不算就绪） */
    if (dirty) { dirty = false; try { draw(); bootFrameDone(); } catch (e) { console.error('[exp-tug] draw异常（rAF循环保活）', e); dirty = true; } }
    requestAnimationFrame(tick);
  }

  /* ===== 场景绘制 ===== */
  function rr(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function muBandColor(mu) {
    /* μ/MU_MAX 连续插值：绿(0)→黄(0.5)→红(1) 分段线性 */
    var t = clamp(mu / MU_MAX, 0, 1);
    var g = [76, 175, 80], y = [253, 216, 53], r = [229, 57, 53];
    var a = t < 0.5 ? g : y, b = t < 0.5 ? y : r, k = t < 0.5 ? t / 0.5 : (t - 0.5) / 0.5;
    var c = [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * k); });
    return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';
  }
  function drawGround() {
    /* 淡蓝天 */
    var sg = ctx.createLinearGradient(0, 0, 0, L.groundY);
    sg.addColorStop(0, COL.sky2); sg.addColorStop(1, COL.sky1);
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, L.groundY);
    /* 草绿薄带＋土黄实心地面体（蔡总12:03：面以下实心填充，禁一条线） */
    ctx.fillStyle = COL.grass; ctx.fillRect(0, L.groundY - 8, W, 8);
    var dg = ctx.createLinearGradient(0, L.groundY, 0, H);
    dg.addColorStop(0, COL.dirt); dg.addColorStop(1, COL.dirtDk);
    ctx.fillStyle = dg;
    ctx.beginPath(); ctx.moveTo(0, L.groundY); ctx.lineTo(W, L.groundY); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    /* D19轮14#6：草地下摩擦色阶层（红/蓝半场各按本队μ有效值连续插值绿→黄→红·联动滑杆）；顶层草地绿不变 */
    var bandH = 12, bandY = L.groundY;
    ctx.fillStyle = muBandColor(S.teams.red.mu); ctx.fillRect(0, bandY, W / 2, bandH);
    ctx.fillStyle = muBandColor(S.teams.blue.mu); ctx.fillRect(W / 2, bandY, W - W / 2, bandH);
    /* 色阶层下方各半场纯中文标签（值联动·禁μ字母）——D36项③：μ系数行字跟动力卡同x同scale（cardGeom单源·内挪/缩卡随动） */
    ctx.save();
    ctx.fillStyle = COL.text; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ['red', 'blue'].forEach(function (tm) {
      var g = cardGeom(tm);
      ctx.font = '700 ' + (12 * g.scale) + 'px sans-serif';
      ctx.fillText((tm === 'red' ? '红队摩擦系数 ' : '蓝队摩擦系数 ') + S.teams[tm].mu.toFixed(2), g.x, bandY + bandH + 4);
    });
    ctx.restore();
    /* 中线 */
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(L.cx, L.groundY + 2); ctx.lineTo(L.cx, L.groundY + 16); ctx.stroke(); ctx.setLineDash([]);
  }
  function poolSampleRects(r) {
    var h = L.childH * L.poolScale, yBase = r.y + r.h - 6;
    return {
      child: { x: r.x + r.w * 0.30, y: yBase, h: h },
      adult: { x: r.x + r.w * 0.70, y: yBase, h: L.adultH * L.poolScale }
    };
  }
  function drawPools() {
    [['red', L.poolRed], ['blue', L.poolBlue]].forEach(function (pr) {
      var tm = pr[0], r = pr[1];
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,.92)'; rr(r.x, r.y, r.w, r.h, 12); ctx.fill();
      ctx.strokeStyle = tm === 'red' ? COL.red : COL.blue; ctx.lineWidth = 2; rr(r.x, r.y, r.w, r.h, 12); ctx.stroke();
      /* item3：每队面板一小孩＋一大人示例拖源（零数字·计数文字已删） */
      var sr = poolSampleRects(r);
      PROPS.person_child_c8(ctx, sr.child.x, sr.child.y, { pose: 'idle', team: tm, dir: tm === 'red' ? 1 : -1, h: sr.child.h, t: S.t });
      PROPS.person_adult(ctx, sr.adult.x, sr.adult.y, { pose: 'idle', team: tm, dir: tm === 'red' ? 1 : -1, h: sr.adult.h, t: S.t + 1 });
      ctx.restore();
    });
  }
  function ropeEnds() {
    var half = L.ropeLen / 2;
    var a = { x: L.cx - half + S.s - S.cut.retL, y: L.ropeY };
    var b = { x: L.cx + half + S.s + S.cut.retR, y: L.ropeY };
    return [a, b];
  }
  function drawRope() {
    var ends = ropeEnds();
    if (S.cut.on) {
      /* D33项②A：人后退时绳端跟随人手位（retreat偏移只加在绘制端·ropeEnds本体纯净＝anchorXs/人物站位不双重计退）；绳尾可出屏＝绳被拖走 */
      ends = [
        { x: ends[0].x - cutRetreatOf('red'), y: ends[0].y },
        { x: ends[1].x + cutRetreatOf('blue'), y: ends[1].y }
      ];
    }
    var mS = clamp(0.5 + (S.markerOff) / L.ropeLen, 0.03, 0.97);
    var moving = S.race === 'run' && Math.abs(S.v) > 2 && !S.frozen;
    /* D26轮21项②：绳锚同语言——两队每边4锚（anchorXs单源）传 rope_marker opt.anchors＝绳路径分段（锚区恒水平 ropeY·永不垂＋绳端↔最外锚x 两尾段 sag）；
       握节球沿路径在锚 x 取点（球永远在绳上）；不再传 via（分段锚区路径取代 Catmull-Rom·有人无人同）；剪断态不传 anchors→旧直线两半各自收回 */
    var anchors = null;
    if (!S.cut.on) {
      anchors = [];
      ['red', 'blue'].forEach(function (tm) {
        anchorXs(tm).forEach(function (axx) { anchors.push({ x: axx, y: L.ropeY }); });
      });
    }
    S.ropeRet = PROPS.rope_marker(ctx, 0, 0, {
      ends: ends, markerS: mS, anchors: anchors,
      taut: S.race === 'idle' ? 0.86 : 1,
      cut: S.cut.on, cutGap: 16 + S.cut.retL + S.cut.retR,
      flutter: moving ? S.t * 6 : 1.2,
      personH: L.childH, personW: L.personW
    });
  }
  /* D24轮19R2 空锚标（圆圈/地面脚印）D25轮20项①已废——绳锚同语言：rope_marker opt.anchors 握节球即空锚标记（drawRope 传两队8锚） */
  function poseOf(tm, p) {
    if (p.place !== 'rope') return 'idle';
    if (S.race === 'run' && !S.frozen && !S.cut.on) {
      var slipping = tm === 'red' ? S.slipRed : S.slipBlue;
      var losing = S.v > 0.5 ? (tm === 'red') : S.v < -0.5 ? (tm === 'blue') : false;
      if (slipping && losing) return 'slip';
    }
    return 'pull';
  }
  /* ===== D33轮28项②A：剪绳后人物后仰＋后退动画（页面侧ctx变换实现·禁碰props-mech/sprite）——
     旋转轴＝footContact脚底中心（与D31项④单源口径一致）；红队后仰朝左(-lean)蓝队朝右(+lean)＝本队外指dirOut向；
     lean曲线：0→0.8s ease-out升到LEAN_MAX，之后持续小幅摆动（永不停）；后退retreat=min(leanT×46, RETREAT_MAX)钳制＝人全程完整可见禁出屏；
     持续到「再赛/重置」才收（resetAll/startRace清S.cut全字段） ===== */
  var LEAN_MAX = 0.45;
  function leanOf() {
    var lt = S.cut.leanT;
    if (lt <= 0) return 0;
    if (lt < 0.8) return LEAN_MAX * (1 - Math.pow(1 - lt / 0.8, 2));   // ease-out
    return LEAN_MAX + Math.sin(lt * 2.4) * 0.045;                      // 持续小幅摆动
  }
  function retreatMaxOf(tm) {
    /* RETREAT_MAX＝人到画布边距24px为止（含后仰外倾极值 h·sin(LEAN_MAX+摆幅) 与半身宽·取本队最外者钳制） */
    var dirOut = tm === 'red' ? -1 : 1;
    var sn = Math.sin(LEAN_MAX + 0.045);
    var room = Infinity;
    ropePeople(tm).forEach(function (p) {
      var q = personPos(tm, p), w = personW(tm, p), h = personH(p);
      var fx = footContact(tm, p).x;
      var edge = dirOut < 0
        ? Math.min(q.x - w / 2, fx - h * sn)            // 红：左边缘极值
        : Math.max(q.x + w / 2, fx + h * sn);           // 蓝：右边缘极值
      var r = dirOut < 0 ? edge - 24 : (W - 24) - edge;
      room = Math.min(room, Math.max(0, r));
    });
    return room === Infinity ? 0 : room;
  }
  function cutRetreatOf(tm) { return Math.min(S.cut.leanT * 46, retreatMaxOf(tm)); }
  function drawTeam(tm) {
    var rp = ropePeople(tm);
    var dir = tm === 'red' ? 1 : -1;      // D19轮14#1：手/脸朝绳结（场内）身体后仰场外——红队sprite原生脸右抓绳仰左(dir=1)、蓝队镜像(dir=-1)
    var dirOut = tm === 'red' ? -1 : 1;
    var lean = S.cut.on ? leanOf() : 0;                       // D33项②A：剪绳后仰（红-lean朝左·蓝+lean朝右＝rotate(dirOut×lean)）
    var ret = S.cut.on ? cutRetreatOf(tm) : 0;                // 后退位移＝本队外指（钳制不出屏）
    rp.forEach(function (p) {
      var q = personPos(tm, p);
      var fn = p.kind === 'adult' ? PROPS.person_adult : PROPS.person_child_c8;
      if (S.cut.on && (lean !== 0 || ret !== 0)) {
        var fc = footContact(tm, p);
        var px = fc.x + dirOut * ret, py = L.groundY;         // 旋转轴＝后退后的脚底中心点
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(dirOut * lean);
        ctx.translate(-px, -py);
        ctx.translate(dirOut * ret, 0);
        fn(ctx, q.x, q.y, { pose: poseOf(tm, p), team: tm, dir: dir, h: personH(p), t: S.t + p.id });
        ctx.restore();
      } else {
        fn(ctx, q.x, q.y, { pose: poseOf(tm, p), team: tm, dir: dir, h: personH(p), t: S.t + p.id });   // D23轮18：渲染sprite（ropeD拳眼通道参数已废）
      }
    });
    /* 质量标注（复选面板·质量）：D35轮30项②改锚0基准固定（不随人飘·空队显示『总质量 0kg』位置不变·勾选即见） */
    if (S.chk.mass) {
      var mp = massLabelPos(tm);
      if (mp) {
        ctx.save();
        ctx.fillStyle = COL.text; ctx.font = '700 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        ctx.fillText('总质量 ' + teamMass(tm) + 'kg', mp.x, mp.y);
        ctx.restore();
      }
    }
  }
  function drawDrag() {
    var d = S.drag; if (!d) return;
    var kind = (d.p || d).kind;   // D24轮19R1：拖池示例时p=null→kind自drag记录取（＝d.p?d.p的kind:d的kind·旧首行直取对null抛TypeError杀rAF循环→画布永冻）
    var fn = kind === 'adult' ? PROPS.person_adult : PROPS.person_child_c8;
    /* D43轮38项④P7：拖拽中人物「绘制位」走 lerp（d.x/d.y 逻辑位＝磁吸预览/落槽判定/hit 单源零改）＋抓起微提影 */
    var vp = dragVisPos('person', d.x, d.y, true);
    var vx = vp ? vp.x : d.x, vy = vp ? vp.y : d.y;
    ctx.save();
    if (vp) dragLift();
    fn(ctx, vx, vy, { pose: 'pull', team: d.team, dir: d.team === 'red' ? 1 : -1, h: personH({ kind: kind }), t: S.t });
    ctx.restore();
  }
  function drawFx() {
    S.fx.forEach(function (f) {
      ConfettiBurst.burst(ctx, f.x, f.y, f.t0, f.seed, Object.assign({}, f.opt, { now: S.t }));
    });
    /* Q8 摩擦动力卡：赢方地面摩擦箭头指向赢方运动方向（摩擦=动力·8.3-1补；D25项⑤平局无赢方不画） */
    if (S.chk.drive && S.race === 'over' && S.winner && S.winner !== 'draw') {
      var dirW = S.winner === 'red' ? -1 : 1;
      var ax = teamAnchorX(S.winner), ay = L.groundY - 4;
      arrow(ax - dirW * 30, ay, dirW, 0, 46, COL.fric, 4);
      ctx.save(); ctx.fillStyle = COL.fric; ctx.font = '700 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('摩擦=动力', ax, ay + 18); ctx.restore();
    }
  }
  /* item6 摩擦动力卡：每队 f=μN 卡（勾选即画即联动·D32轮27项③沉土黄层内·红左蓝右镜像·禁浮天空/与三箭组叠）
     D36轮31项③：几何走 cardGeom 单源（卡宽=w·font=12×scale·窄屏自动缩卡·离窝卡≥10px）——禁第二套卡宽算法 */
  function drawDriveCards() {
    if (!S.chk.drive) return;
    ['red', 'blue'].forEach(function (tm) {
      var rp = ropePeople(tm); if (!rp.length) return;
      var g = cardGeom(tm);                                  // D36项③：x/y/w/scale/txt 单源
      var ax = g.x, ay = g.y, fs = 12 * g.scale;
      ctx.save();
      ctx.font = '700 ' + fs + 'px sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,.92)'; rr(ax - g.w / 2, ay - fs, g.w, fs * 2, 8 * g.scale); ctx.fill();
      ctx.strokeStyle = COL.fric; ctx.lineWidth = 1.5; rr(ax - g.w / 2, ay - fs, g.w, fs * 2, 8 * g.scale); ctx.stroke();
      ctx.fillStyle = COL.fric; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(g.txt, ax, ay);
      ctx.restore();
    });
  }
  function arrow(x0, y0, ux, uy, len, color, lw) {
    var x1 = x0 + ux * len, y1 = y0 + uy * len, hd = Math.max(7, Math.min(14, len * 0.3));
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw || 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - ux * hd * 0.8, y1 - uy * hd * 0.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - ux * hd - uy * hd * 0.5, y1 - uy * hd + ux * hd * 0.5);
    ctx.lineTo(x1 - ux * hd + uy * hd * 0.5, y1 - uy * hd - ux * hd * 0.5);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x0, y0, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return { x1: x1, y1: y1 };
  }
  /* ===== D32轮27项②＋D33轮28项①：定格合并动画（废紫色合力读数箭）——每人脚底红摩擦箭(footContact)＋手部橙拉力箭(gripPoint)从分散位飞上合并进
     三箭组总摩擦/总拉力箭位(0.6s ease·飞行末段0.15s交叉淡化：细箭alpha 1→0、靶位块状箭alpha 0→1直接就位)→
     合并影子＝ForceOverlay.drawBlockArrow（块状箭单源画法·与syncOverlay真箭完全同参：blockLen(S.T/DISP,120)/blockLen(f/DISP,120)·不画字）
     与现总箭严丝合缝重叠闪两下(0.6s·|sin|两脉冲)即消；绿合力箭不闪保持静止（合成结果非汇合来·零改）；合并数值=Σ分力单源(分摊逆运算Σ=T/f)。
     时间轴以 mergeP∈[0,1]（wall-dt 1.8s 推进）：fly=[0,MERGE_FLY]、flash=[MERGE_FLY,MERGE_FLASH_END]、其后影消。 ===== */
  var MERGE_FLY = 1.2 / 1.8, MERGE_FLASH_END = 1.0;   // D35轮30项①：飞行0.6s→1.2s放慢（时间轴除数仍1.8s＝fly1.2＋flash0.6）→0.6667/1.0
  var MERGE_XFADE = 0.15 / 1.8;                                     // D33项①：飞行末段0.15s交叉淡化窗（mergeP单位·零改）
  var MERGE_STAGGER = 0.12 / 1.8;                                   // D35轮30项①：错峰起飞间隔0.12s（mergeP单位）——每人箭按slot升序（最内先）第i人飞行窗=[i×间隔,MERGE_FLY]各自easeInOut·4人末位0.36s出发仍1.2s齐到
  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function mergeTargetY() { return L.groundY - L.adultH * 1.12; }    // 三箭组同源y（与syncOverlay单源一致）
  function mergeAnimActive() { return S.frozen && S.mergeP < MERGE_FLASH_END; }   // 临时三箭组靶可见窗（syncOverlay据S.chk.net||此）
  function mergeShadowSpecs(tm) {
    /* D33项①测试钩子：影子spec（块状·无字·长度走blockLen单源）vs 真箭在册spec长度（探针断言等长±0.5px） */
    var FO = window.ForceOverlay;
    var f = tm === 'red' ? S.fRed : S.fBlue;
    var rp = FO_SPECS['Tpull-' + tm], rf = FO_SPECS['Tfric-' + tm];
    return {
      pull: { style: 'block', len: FO.blockLen(S.T / DISP, 120), label: '' },
      fric: { style: 'block', len: FO.blockLen(f / DISP, 120), label: '' },
      realPullLen: rp ? FO.blockLen(rp.magN, rp.maxLen) : NaN,
      realFricLen: rf ? FO.blockLen(rf.magN, rf.maxLen) : NaN
    };
  }
  /* D34轮29：drawFreezeMerge 拆两段修绘制序——合并影子原画在不透明真箭之下（ForceOverlay.draw 之前），闪烁段峰谷像素差=0肉眼零效果。
     drawMergeFly()＝每人细箭飞行＋交叉淡化细箭淡出（调用位不变·真箭之下无碍：末段细箭入真箭区被盖时块状影已在顶上接管）；
     drawMergeFlash()＝交叉淡化块状影淡入（D40轮35项①：闪阶段同色影叠真箭＝字闪根因→影子删除·闪烁改真箭箭体自身 bodyAlpha 两脉冲·字恒不透明·见 syncOverlay）。
     几何/参数/时序零改；fade=1 瞬间影（无字）盖真箭嵌字属预期（≤0.15s窗尾一瞬）。 */
  function drawMergeFly() {
    if (!mergeAnimActive() || !window.ForceOverlay) return;
    var k = S.mergeP;
    if (k >= MERGE_FLY) return;                              // 阶段2无飞行细箭（影子归 drawMergeFlash）
    var FO = window.ForceOverlay;
    var sc = FO.getScale() / DISP;                           // px/N（与三箭组overlay同比例尺单源）
    var fade = k >= MERGE_FLY - MERGE_XFADE ? clamp((k - (MERGE_FLY - MERGE_XFADE)) / MERGE_XFADE, 0, 1) : 0;
    if (fade >= 1) return;
    ctx.save();
    if (fade > 0) ctx.globalAlpha = 1 - fade;
    ['red', 'blue'].forEach(function (tm) {
      var rp = ropePeople(tm); if (!rp.length) return;
      var dirOut = tm === 'red' ? -1 : 1;                 // 本队外指（摩擦向）；指向绳结＝-dirOut（拉力向）
      var f = tm === 'red' ? S.fRed : S.fBlue;
      var bx = mergeTargetX(tm), by = mergeTargetY();      // D35项②：合并靶＝三箭组总箭位固定x（不随人飘·与syncOverlay真箭同值）
      /* 阶段1：每人分散箭（脚底红摩擦＋手部橙拉力）飞上合并进三箭组总箭位；
         D35项①：错峰起飞——slot升序（最内先）间隔0.12s依次出发·第i人飞行窗=[i×MERGE_STAGGER,MERGE_FLY]各自easeInOut·4人末位0.36s出发仍1.2s齐到·末段0.15s交叉淡化；飞行箭禁带任何标签 */
      var ordered = rp.slice().sort(function (a, b) { return a.slot - b.slot; });
      ordered.forEach(function (p, i) {
        var startK = i * MERGE_STAGGER;
        var span = MERGE_FLY - startK;
        var qi = span > 1e-9 ? clamp((k - startK) / span, 0, 1) : 1;
        var q = easeInOut(qi);
        var sh = personShare(tm, p);
        var pullN = S.T * sh, fricN = f * sh;            // 分摊单源（Σ=T/f）
        var g = gripPoint(tm, p), ctc = footContact(tm, p);
        var pxx = g.x + (bx - g.x) * q, pyy = g.y + (by - g.y) * q;     // 拉力箭 手→靶
        arrow(pxx, pyy, -dirOut, 0, Math.max(8, pullN * sc), COL.pullH, 3.4);
        var fxx = ctc.x + (bx - ctc.x) * q, fyy = ctc.y + (by - ctc.y) * q;   // 摩擦箭 脚底→靶
        arrow(fxx, fyy, dirOut, 0, Math.max(8, fricN * sc), COL.fricH, 3.4);
      });
    });
    ctx.restore();
  }
  function drawMergeFlash() {
    /* D40轮35项①字闪根因＝闪阶段同色影子叠画真箭（影alpha连带嵌字双影忽明忽暗）——闪阶段影子删除，闪烁改由真箭箭体自身 bodyAlpha 承担（syncOverlay 单源·globalAlpha 只包箭体·字恒不透明）；
       本函数仅存交叉淡化段（k<MERGE_FLY 末0.15s）块状影淡入·零改；绿合力箭不闪（零改） */
    if (!mergeAnimActive() || !window.ForceOverlay) return;
    var k = S.mergeP;
    if (k >= MERGE_FLY) return;                              // 闪阶段无影子（闪归真箭 bodyAlpha）
    var FO = window.ForceOverlay;
    ['red', 'blue'].forEach(function (tm) {
      var rp = ropePeople(tm); if (!rp.length) return;
      var dirOut = tm === 'red' ? -1 : 1;                 // 本队外指（摩擦向）；指向绳结＝-dirOut（拉力向）
      var f = tm === 'red' ? S.fRed : S.fBlue;
      var bx = mergeTargetX(tm), by = mergeTargetY();      // D35项②：块状影落点＝三箭组总箭位固定x（与drawMergeFly/syncOverlay同值）
      /* 阶段1末段0.15s交叉淡化：靶位块状箭影子淡入（与真箭同参·无字·叠真箭之上） */
      var fade = k >= MERGE_FLY - MERGE_XFADE ? clamp((k - (MERGE_FLY - MERGE_XFADE)) / MERGE_XFADE, 0, 1) : 0;
      if (fade > 0) {
        FO.drawBlockArrow(ctx, bx, by, -dirOut, 0, FO.blockLen(S.T / DISP, 120), COL.pullH, { alpha: fade });
        FO.drawBlockArrow(ctx, bx, by, dirOut, 0, FO.blockLen(f / DISP, 120), COL.fricH, { alpha: fade });
      }
    });
  }

  /* ===== ForceOverlay 力层（D30轮25面板重组·受力分析解耦——各层只画自己·取消只撤自己·互不联动；overlay on＝任一层勾选）：
     纵向力 chk-force/S.diagram＝每人压力↓(作用地面)＋支持力↑(作用人) 同点反向共线于前脚跟-地面接触面（D31项④footContact单源）·值m·g；
     横向力 chk-l1/S.layers.l1＝每人拉力(绳拉人·指向绳结·作用点手gripPoint·橙)＋每人摩擦(地对人·dirOut·作用点前脚跟footContact·红)·分摊T×m_i/M、f×m_i/M（和＝三箭组总值·禁能力值PULL）；
     合力 chk-net/S.chk.net＝每队PhET三箭组(同源teamAnchorX,groundY−adultH×1.12·D31项①)：总拉力橙·指向绳结·T ＋ 总摩擦红·dirOut·f队 ＋ 合力绿·偏置上方24px·指较大者·|T−f|·块状箭style:'block'·T=0/f=0短桩0N勾了即见；
     重力 chk-grav/S.chk.grav＝独立层·每人重力↓紫·重心FO_COM·值m·g·不连带任何其他层 ===== */
  var FO_IDS = [], FO_SPECS = {};
  function foReg(id, spec) { ForceOverlay.register(id, spec); if (FO_IDS.indexOf(id) < 0) FO_IDS.push(id); FO_SPECS[id] = spec; }
  function forceNeeded() { return !!(S.diagram || S.layers.l1 || S.chk.net || S.chk.grav || mergeAnimActive()); }   // D30轮25：l2/l3层已删·重力独立层加入 overlay on；D32项②：合并动画临时三箭组靶窗也需 on
  function syncForceOn() { if (window.ForceOverlay) ForceOverlay.setOn(forceNeeded()); }
  function personShare(tm, p) {                              // 分摊单源：m_i/M队（横向每人拉力/摩擦＝总值×此分数·和恒＝三箭组总值）
    var M = teamMass(tm);
    return M > 0 ? MASS[p.kind] / M : 0;
  }
  /* ===== D37轮32项①②：三箭组块状箭标签位置模式一次定死＋幕布揭示（禁逐帧判随箭长瞬跳）——
     labelMode 三态判定单源：up-ramp 用目标满值 blockLen(target/DISP,120) vs tw+12（全程恒定）／down-ramp 锁存 cut 瞬间 S.labelLatch[id]／静态逐帧（值不变→无跳变）；
     finalC＝目标箭长杆中心（up满值·down锁存·静态当前）；clipLen＝max(0,当前len−HL) 单源（HL 读 ForceOverlay.blockHL·禁第二套）；仅三箭组三支块状箭·细箭/合并影子零碰 ===== */
  var BLOCK_LABEL_FONT = '700 12px "PingFang SC","Microsoft YaHei",sans-serif';   // 与 force-overlay.labelBlock 嵌字同款字体（tw 判定一致）
  function measureBlockLabel(txt) {                          // 标签文字宽单源（core 判定 mode 用·save/restore 不污染绘制态）
    ctx.save(); ctx.font = BLOCK_LABEL_FONT;
    var w = ctx.measureText(txt).width;
    ctx.restore(); return w;
  }
  function rampTargetForces() {                              // up-ramp 目标满值力（pullRamp=1 口径·只读不改 S·与 step 同一 D=min(F,fmax)/Tnow 公式）
    var m = { red: teamMass('red'), blue: teamMass('blue') };
    var fmax = { red: S.teams.red.mu * m.red * G, blue: S.teams.blue.mu * m.blue * G };
    var D = { red: Math.min(teamPull('red'), fmax.red), blue: Math.min(teamPull('blue'), fmax.blue) };
    var M = m.red + m.blue;
    return { T: (M > 0 ? (D.red * m.blue + D.blue * m.red) / M : 0), fRed: D.red, fBlue: D.blue };
  }
  function triDescs(tm) {                                    // 每队三箭组描述单源（注册字段＋标签判定输入·syncOverlay 与 labelModes 共用·禁两套几何）
    var dirOut = tm === 'red' ? -1 : 1;                      // 本队外指（摩擦向）；指向绳结＝-dirOut（拉力向）
    var f = tm === 'red' ? S.fRed : S.fBlue;
    var bx = teamFixedX(tm) + S.s, by = mergeTargetY();      // D36项②：随人物同滑（固定基准 W×0.25/0.75＋S.s）＋同源y
    var netMag = Math.abs(S.T - f);
    var netDirX = (S.T >= f) ? -dirOut : dirOut;             // 合力指向较大者（T≥f→指绳结·否则→外指）
    var tgt = (S.rampMode === 'up') ? rampTargetForces() : null;   // up 期间用目标满值定 mode（全程恒定）；否则 target=当前
    var tgtT = tgt ? tgt.T : S.T, tgtF = tgt ? (tm === 'red' ? tgt.fRed : tgt.fBlue) : f, tgtNet = Math.abs(tgtT - tgtF);
    return [
      { id: 'Tpull-' + tm, point: { x: bx, y: by }, dir: { x: -dirOut, y: 0 }, magN: S.T / DISP, maxLen: 120, color: COL.pullH, label: '总拉力 ' + Math.round(S.T) + 'N', style: 'block', curMag: S.T, tgtMag: tgtT, tgtLabel: '总拉力 ' + Math.round(tgtT) + 'N' },
      { id: 'Tfric-' + tm, point: { x: bx, y: by }, dir: { x: dirOut, y: 0 }, magN: f / DISP, maxLen: 120, color: COL.fricH, label: '总摩擦力 ' + Math.round(f) + 'N', style: 'block', curMag: f, tgtMag: tgtF, tgtLabel: '总摩擦力 ' + Math.round(tgtF) + 'N' },
      { id: 'net-' + tm, point: { x: bx, y: by }, offset: { x: 0, y: -24 }, dir: { x: netDirX, y: 0 }, magN: netMag / DISP, maxLen: 120, color: COL.netG, label: '合力 ' + Math.round(netMag) + 'N', style: 'block', above: true, curMag: netMag, tgtMag: tgtNet, tgtLabel: '合力 ' + Math.round(tgtNet) + 'N' }   // D31项①：旧-44→-24贴近对·D32项①：绿合力短→挂上方
    ];
  }
  function blockLabelFields(d) {                             // 单支块状箭标签字段单源 {mode,clipLen,finalC}（三态判定·finalC 单源·clipLen=max(0,curLen−HL)）
    var FO = window.ForceOverlay;
    var curLen = FO.blockLen(d.curMag / DISP, 120);
    var clipLen = Math.max(0, curLen - FO.blockHL);          // 幕布裁剪窗＝当前杆内腔（基到 heads 起·HL 单源）
    var mode, finalLen;
    if (S.rampMode === 'up') {                               // up：目标满值定 mode（全程恒定·禁随当前箭长瞬跳）
      finalLen = FO.blockLen(d.tgtMag / DISP, 120);
      mode = (finalLen >= measureBlockLabel(d.tgtLabel) + 12) ? 'in' : 'out';
    } else if (S.rampMode === 'down') {                      // down：锁存 cut 瞬间 mode/len（禁按最终0重判）
      var latch = S.labelLatch[d.id];
      mode = latch ? latch.mode : ((curLen >= measureBlockLabel(d.label) + 12) ? 'in' : 'out');
      finalLen = latch ? latch.len : curLen;
    } else {                                                 // idle/over/静态：逐帧当前值（值不变→无跳变·idle 0N→'out' 前挂照旧）
      mode = (curLen >= measureBlockLabel(d.label) + 12) ? 'in' : 'out';
      finalLen = curLen;
    }
    var m = Math.hypot(d.dir.x, d.dir.y) || 1, ux = d.dir.x / m, uy = d.dir.y / m;
    var ox = d.point.x + (d.offset ? d.offset.x : 0), oy = d.point.y + (d.offset ? d.offset.y : 0);
    return { mode: mode, clipLen: clipLen, finalC: { x: ox + ux * finalLen / 2, y: oy + uy * finalLen / 2 } };
  }
  function latchBlockLabels() {                              // 仅 enterCut 调用：cut 瞬间按当时值拍三箭组 {mode,len}→down-ramp 锁存（S.labelLatch 唯一写点）
    ['red', 'blue'].forEach(function (tm) {
      triDescs(tm).forEach(function (d) {
        var curLen = window.ForceOverlay.blockLen(d.curMag / DISP, 120);
        S.labelLatch[d.id] = { mode: (curLen >= measureBlockLabel(d.label) + 12) ? 'in' : 'out', len: curLen };
      });
    });
  }
  function syncOverlay() {
    if (!window.ForceOverlay) return;
    syncForceOn();
    FO_IDS.forEach(function (id) { ForceOverlay.unregister(id); });
    FO_IDS.length = 0; FO_SPECS = {};                   // 每帧清册重登→FO_IDS/FO_SPECS＝当前在册清单（探针解耦/分摊断言单源）
    /* 合力 chk-net＝每队PhET三箭组（D30轮25项④·D31轮26项①降高）：总拉力/总摩擦共线反向一对（同源）＋合力绿偏置上方24px·块状箭·勾了即见（T=0/f=0短桩0N）
       D32轮27项②：合力未勾时定格合并动画期间临时显三箭组当合并靶（mergeAnimActive·FO_IDS临时增删·播完恢复原勾选态） */
    if (S.chk.net || mergeAnimActive()) {
      /* D40轮35项①：闪窗（定格合并闪阶段）总拉/总摩真箭箭体自身明暗闪两下——bodyAlpha＝1−0.75|sin(ft·2π)|（ft同闪阶段口径·两脉冲dips）；
         globalAlpha 只包箭体（force-overlay drawOne）·嵌字恒不透明；绿合力不闪/窗外不设（恒1） */
      var flashOn = S.frozen && S.mergeP >= MERGE_FLY && S.mergeP < MERGE_FLASH_END;
      var flashFt = flashOn ? (S.mergeP - MERGE_FLY) / (MERGE_FLASH_END - MERGE_FLY) : 0;
      var flashBodyA = flashOn ? 1 - 0.75 * Math.abs(Math.sin(flashFt * Math.PI * 2)) : null;
      ['red', 'blue'].forEach(function (tm) {
        triDescs(tm).forEach(function (d) {                // D37轮32项①：三箭组 desc 单源（几何/标签/目标满值）＋标签位置模式一次定死
          var lf = blockLabelFields(d);
          var spec = {
            point: d.point, dir: d.dir, magN: d.magN, maxLen: d.maxLen, color: d.color, label: d.label, style: d.style,
            labelMode: lf.mode, labelClipLen: lf.clipLen, labelFinalC: lf.finalC   // D37项①②：透传 force-overlay.labelBlock（幕布揭示·禁逐帧跳变）
          };
          if (d.offset) spec.offset = d.offset;
          if (d.above) spec.above = true;
          if (flashBodyA !== null && d.id.indexOf('net-') !== 0) spec.bodyAlpha = flashBodyA;   // D40项①：仅总拉/总摩闪·绿合力恒1
          foReg(d.id, spec);
        });
      });
    }
    /* 纵向力 chk-force（S.diagram）：每人压力↓(作用地面)＋支持力↑(作用人) 同点反向共线于前脚跟-地面接触面（D31项④footContact单源）·值m·g·相互作用对（标签禁写平衡力） */
    if (S.diagram) {
      ['red', 'blue'].forEach(function (tm) {
        ropePeople(tm).forEach(function (p) {
          var ctc = footContact(tm, p);                  // 前脚跟-地面接触面（与横向摩擦共用单源·旧q.x中心废）
          var wN = MASS[p.kind] * G;
          foReg('press-' + tm + '-' + p.id, { point: ctc, dir: { x: 0, y: 1 }, magN: wN / DISP, maxLen: 80, color: COL.press, label: '压力 ' + Math.round(wN) + 'N' });
          foReg('N-' + tm + '-' + p.id, { point: ctc, dir: { x: 0, y: -1 }, magN: wN / DISP, maxLen: 80, color: COL.react, label: '支持力 ' + Math.round(wN) + 'N' });
        });
      });
    }
    /* 横向力 chk-l1（S.layers.l1）：每人拉力(绳拉人·指向绳结-dirOut·作用点手gripPoint·橙)＋每人摩擦(地对人·dirOut·作用点前脚跟footContact·红)·分摊T×m_i/M、f×m_i/M（禁能力值PULL） */
    if (S.layers.l1) {
      ['red', 'blue'].forEach(function (tm) {
        var dirOut = tm === 'red' ? -1 : 1;
        var f = tm === 'red' ? S.fRed : S.fBlue;
        ropePeople(tm).forEach(function (p) {
          var g = gripPoint(tm, p);
          var sh = personShare(tm, p);
          var pullN = S.T * sh, fricN = f * sh;
          foReg('pull-' + tm + '-' + p.id, {
            point: { x: g.x, y: g.y }, dir: { x: -dirOut, y: 0 }, magN: pullN / DISP, maxLen: 90,
            color: COL.pullH, label: '拉力 ' + Math.round(pullN) + 'N'
          });
          foReg('pfric-' + tm + '-' + p.id, {
            point: footContact(tm, p), dir: { x: dirOut, y: 0 }, magN: fricN / DISP, maxLen: 90,   // D31项④：作用点＝前脚跟接触面（与纵向对共用单源）
            color: COL.fricH, label: '摩擦力 ' + Math.round(fricN) + 'N'
          });
        });
      });
    }
    /* 重力独立层 chk-grav（S.chk.grav）：每人重力↓紫·重心FO_COM{0.45,0.55}·值m·g·不连带任何其他层 */
    if (S.chk.grav) {
      ['red', 'blue'].forEach(function (tm) {
        ropePeople(tm).forEach(function (p) {
          var q = personPos(tm, p);
          var comX = q.x + dirOf(tm) * (FO_COM.x - 0.5) * personW(tm, p);
          var comY = q.y - (1 - FO_COM.y) * personH(p);
          var wN = MASS[p.kind] * G;
          foReg('mg-' + tm + '-' + p.id, { point: { x: comX, y: comY }, dir: { x: 0, y: 1 }, magN: wN / DISP, maxLen: 80, color: COL.grav, label: '重力 ' + Math.round(wN) + 'N' });
        });
      });
    }
    /* D30轮25项①：「绳两端拉力」/「全队合力」两层（原第2/3受力层·含dT/df注册段）随面板行整段删除 */
  }

  /* ===== D70轮65项⑤：力标签/箭悬浮提示（页内自建命中区·_lib 零碰）——几何单源 FO_SPECS（在册才可见才可悬停）·箭长＝ForceOverlay.blockLen（与 drawOne 同一长度规则导出）；
     命中优先级：绿合力(0)＞总拉/总摩(1)＞每人箭(2)；拖拽中(S.drag)不显示不吃事件；
     鼠标＝canvas mousemove 即显即隐；触屏(pointer:coarse)＝pointerdown 命中显示、点空白收起；#hover-tip 节点/样式在 exp-tug.html（pointer-events:none·跟随光标偏移·视口内clamp） ===== */
  var HOVER_PAD = 4;
  function hoverText(id) {                                   // 命中文案单源（每人拉力/每人摩擦固定文案·总拉/总摩分队实时拼加数＝当时每人分摊读数·绿合力三分支）
    var m;
    if (id.indexOf('pull-') === 0) return '人受到的拉力：绳拉人，方向沿绳指向绳结；与人拉绳的力互为相互作用力、等大反向';
    if (id.indexOf('pfric-') === 0) return '人受到的摩擦力：地面施加给人，方向与相对滑动趋势相反';
    if ((m = id.match(/^Tpull-(red|blue)$/))) {
      var tm = m[1];
      var parts = ropePeople(tm).map(function (p) { return Math.round(S.T * personShare(tm, p)) + 'N'; });
      return (parts.length ? parts.join('+') : '0N') + '=' + Math.round(S.T) + 'N，方向向' + (tm === 'red' ? '右' : '左') + '（指向绳结）';
    }
    if ((m = id.match(/^Tfric-(red|blue)$/))) {
      var tm2 = m[1];
      var f2 = tm2 === 'red' ? S.fRed : S.fBlue;
      var parts2 = ropePeople(tm2).map(function (p) { return Math.round(f2 * personShare(tm2, p)) + 'N'; });
      return (parts2.length ? parts2.join('+') : '0N') + '=' + Math.round(f2) + 'N，方向向' + (tm2 === 'red' ? '左' : '右');
    }
    if ((m = id.match(/^net-(red|blue)$/))) {
      var tm3 = m[1];
      var T3 = Math.round(S.T), F3 = Math.round(tm3 === 'red' ? S.fRed : S.fBlue), N3 = Math.abs(T3 - F3);
      if (T3 === F3) return '两力等大反向，合力为0';
      if (T3 > F3) return '总拉力' + T3 + 'N − 总摩擦力' + F3 + 'N = ' + N3 + 'N，方向跟较大的力（向' + (tm3 === 'red' ? '右' : '左') + '）';
      return '总摩擦力' + F3 + 'N − 总拉力' + T3 + 'N = ' + N3 + 'N，方向跟较大的力（向' + (tm3 === 'red' ? '左' : '右') + '）';
    }
    return '';                                               // mg/press/N 等其余在册箭不挂提示
  }
  function hoverRects() {                                    // 命中区清单单源（canvas 坐标·轴对齐 rect 盖箭杆＋HOVER_PAD 余量·块状箭半厚12/细箭8）＋探针钩子 __exp2.hoverRects
    var FO = window.ForceOverlay, out = [];
    if (!FO) return out;
    FO_IDS.forEach(function (id) {
      var sp = FO_SPECS[id]; if (!sp) return;
      var txt = hoverText(id); if (!txt) return;
      var len = FO.blockLen(sp.magN, sp.maxLen);
      var mm = Math.hypot(sp.dir.x, sp.dir.y) || 1, ux = sp.dir.x / mm, uy = sp.dir.y / mm;
      var ox = sp.point.x + (sp.offset ? sp.offset.x : 0), oy = sp.point.y + (sp.offset ? sp.offset.y : 0);
      var x1 = ox + ux * len, y1 = oy + uy * len;
      var th = sp.style === 'block' ? 12 : 8;
      var prio = id.indexOf('net-') === 0 ? 0 : ((id.indexOf('Tpull-') === 0 || id.indexOf('Tfric-') === 0) ? 1 : 2);
      out.push({ id: id, prio: prio, text: txt, x: Math.min(ox, x1) - HOVER_PAD, y: Math.min(oy, y1) - th, w: Math.abs(x1 - ox) + HOVER_PAD * 2, h: Math.abs(y1 - oy) + th * 2 });
    });
    return out;
  }
  function hoverHit(p0) {                                    // 命中判定（多重命中取 prio 最小＝绿合力＞总拉/总摩＞每人箭）
    var best = null;
    hoverRects().forEach(function (r) {
      if (p0.x >= r.x && p0.x <= r.x + r.w && p0.y >= r.y && p0.y <= r.y + r.h) { if (!best || r.prio < best.prio) best = r; }
    });
    return best;
  }
  function showHoverTip(txt, cx, cy) {                       // 显示＋跟随光标偏移14px＋视口内 clamp（右上越界翻到光标左侧/上侧·最小8px 边距）
    var t = document.getElementById('hover-tip'); if (!t) return;
    t.textContent = txt; t.style.display = 'block';
    var pad = 14, w = t.offsetWidth, h = t.offsetHeight;
    var x = cx + pad, y = cy + pad;
    if (x + w > window.innerWidth - 8) x = cx - pad - w;
    if (y + h > window.innerHeight - 8) y = cy - pad - h;
    t.style.left = Math.max(8, x) + 'px'; t.style.top = Math.max(8, y) + 'px';
  }
  function hideHoverTip() { var t = document.getElementById('hover-tip'); if (t) { t.style.display = 'none'; t.textContent = ''; } }
  function hoverCoarse() { return !!(window.matchMedia && window.matchMedia('(pointer:coarse)').matches); }

  /* ===== D19轮14#3：开始药丸＝绳结正上方浮动 canvas 药丸（场景1车旁钮基线：点击开赛+隐藏·重置复现·控制栏内禁开始钮） ===== */
  function startTextRect() {
    /* item2：热区 generous（天空区大字周围放宽·D31轮26项③随字缩小220×100→180×80·中心uH×0.20照旧） */
    var cx = L.cx, cy = Math.round(L.uH * 0.20);
    var bw = 180, bh = 80;
    return { x: cx - bw / 2, y: cy - bh / 2, w: bw, h: bh };
  }
  function drawStartText() {
    /* D33轮28项②B：剪绳后不进over（保持run+cut.on）——cut且t<2不显、t>=2浮「再赛」药丸；run未剪照旧隐藏 */
    if (S.race === 'run' && !S.cut.on) { S._startPill = null; S._startLabel = ''; return; }
    if (S.cut.on && S.cut.t < 2.0) { S._startPill = null; S._startLabel = ''; return; }
    var r = startTextRect();
    S._startPill = r;
    var cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    var label = (S.race === 'over' || S.cut.on) ? '再赛' : '开始';
    S._startLabel = label;   // 探针钩子：药丸文案单源
    var fs = Math.round(L.uH * 0.13);   // D31轮26项③：旧0.17→0.13（缩约24%·再赛同字同缩）
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 ' + fs + 'px "Yuanti SC","YouYuan","PingFang SC",sans-serif';
    ctx.lineJoin = 'round';
    /* 投影＋白描边（厚） */
    ctx.save();
    ctx.shadowColor = 'rgba(20,30,45,.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    ctx.lineWidth = fs * 0.24; ctx.strokeStyle = '#ffffff';
    ctx.strokeText(label, cx, cy);
    ctx.restore();
    /* 字身暖红（无背景色无蓝底） */
    ctx.fillStyle = '#e0492f';
    ctx.fillText(label, cx, cy);
    ctx.restore();
  }

  /* ===== 顶中合力播报行（只在文本变化时写 DOM） ===== */
  var netlineEl = document.getElementById('netline');
  var lastNetText = '';
  var swapHintUntil = 0;                              // D26轮21项⑩：等效互换未触发的横幅提示有效期（performance.now() 截止·期间 syncNetline 不覆盖·startRace/resetAll 清零提前解除）
  function syncNetline() {
    if (performance.now() < swapHintUntil) return;
    var txt;
    if (S.cut.on) txt = '绳已剪断：两半绳各自被拉走（不再是同一个物体）';
    else if (S.race === 'over' && S.winner === 'draw') txt = '平局·双方力均衡';   // D25项⑤：僵持8秒平局横幅
    else if (S.race === 'over') txt = (S.winner === 'red' ? '红队胜！' : '蓝队胜！') + '合力向' + (S.winner === 'red' ? '左' : '右') + '，红标过了阈值线';
    else if (S.race === 'idle') txt = '';   // D70轮65项③：idle 说明条删（方案A留开赛播报·开赛/over/cut/swapHint 横幅全保留）
    else if (S.frozen) txt = '暂停：各队拉力与摩擦合成（红队总拉力 ' + teamPull('red') + 'N ↔ 蓝队总拉力 ' + teamPull('blue') + 'N）';   // D70项②：定格→暂停起头·其余逐字不变
    else if (Math.abs(S.net) < 0.5) txt = '合力为 0（相持）';
    else txt = '合力向' + (S.net > 0 ? '右' : '左') + ' ' + Math.abs(Math.round(S.net)) + 'N';
    if (txt !== lastNetText) { lastNetText = txt; netlineEl.textContent = txt; }
  }

  /* ===== 合成 draw ===== */
  function draw() {
    ctx.clearRect(0, 0, W, H);
    drawGround();
    drawRope();                     // 绳先（D25项①：锚位握节球随绳同帧——opt.anchors 单源）
    drawTeam('red'); drawTeam('blue');   // 人后（手盖绳=握持感）
    drawPools();
    drawDrag();
    drawFx();
    drawMergeFly();                   // D34：细箭飞行＋交叉淡化淡出（真箭之下无碍）
    drawStartText();                  // item2：天空区开始艺术字（idle/over显·run隐）
    drawDriveCards();                 // item6：摩擦动力卡（每队f=μN浮卡）
    syncOverlay();
    if (window.ForceOverlay) ForceOverlay.draw(ctx, { w: W, h: H });
    drawMergeFlash();                 // D34：块状影淡入＋闪烁两下（真箭之上→峰谷可见）
    syncNetline();
  }

  /* ===== 拖拽（人物池→绳端 grips 吸附·snap 手感） ===== */
  function hitPool(p0) {
    var out = null;
    [['red', L.poolRed], ['blue', L.poolBlue]].forEach(function (pr) {
      var tm = pr[0], r = pr[1];
      if (p0.x < r.x || p0.x > r.x + r.w || p0.y < r.y || p0.y > r.y + r.h) return;
      var sr = poolSampleRects(r);
      ['child', 'adult'].forEach(function (kd) {
        var s = sr[kd];
        if (Math.abs(p0.x - s.x) < s.h * 0.34 && p0.y > s.y - s.h * 1.1 && p0.y < s.y + 8) out = { kind: kd, team: tm, from: 'poolSample' };
      });
    });
    return out;
  }
  function hitRope(p0) {
    var out = null;
    ['red', 'blue'].forEach(function (tm) {
      ropePeople(tm).forEach(function (p) {
        var q = personPos(tm, p), h = personH(p), w = personW(tm, p);
        if (Math.abs(p0.x - q.x) < w * 0.5 + 8 && p0.y > q.y - h * 1.05 && p0.y < q.y + 12) out = { p: p, team: tm, from: 'rope' };   // D23：命中宽＝sprite宽单源
      });
    });
    return out;
  }
  function canAdd(team, kind) {
    return ropePeople(team).length < SIDE_SLOTS;   // item1：每边人数上限4（锚位槽）
  }
  function inRect(p0, r) { return p0.x >= r.x && p0.x <= r.x + r.w && p0.y >= r.y && p0.y <= r.y + r.h; }
  function canvasXY(ev) { var r = cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; }
  /* ===== D25轮20项②：手为吸附指示——拖拽幽灵拳心世界位单源＋live磁吸 ===== */
  function dragKind(d) { return d.kind || (d.p ? d.p.kind : 'child'); }
  function fistPoint(team, kind, fx, fy) {
    /* 幽灵拳心世界位＝(foot.x+dir×(gripX−0.5)×w, foot.y−GRIP_Y_FRAC×h)（C8_GRIP逐队单源·禁另算） */
    var tm = team === 'blue' ? 'blue' : 'red';
    var h = personH({ kind: kind });
    var w = PROPS.personSpriteW(kind, tm, h);
    var G = PROPS.C8_GRIP[kind][tm];
    return { x: fx + dirOf(tm) * (G.x - 0.5) * w, y: fy - PROPS.GRIP_Y_FRAC[kind][tm] * h };
  }
  function ghostFootForFist(team, kind, fx, fy) {
    /* 拳心落(fx,fy)时的幽灵脚位（fistPoint 逆解·磁吸姿态/探针落子单源） */
    var tm = team === 'blue' ? 'blue' : 'red';
    var h = personH({ kind: kind });
    var w = PROPS.personSpriteW(kind, tm, h);
    var G = PROPS.C8_GRIP[kind][tm];
    return { x: fx - dirOf(tm) * (G.x - 0.5) * w, y: fy + (1 - G.y) * h };
  }
  function nearestEmptyAnchor(team, fist) {
    /* 拳心距某空锚<半锚距（锚均布·间距单源anchorXs）→该锚槽号；否则-1＝静默拒（ownSide/nearRope旧判定废·拳心坐标即判据） */
    var ax = anchorXs(team);
    var used = {}; ropePeople(team).forEach(function (p) { used[p.slot] = 1; });
    var halfGap = Math.abs(ax[1] - ax[0]) / 2;
    var best = -1, bd = 1e9;
    for (var i = 0; i < ax.length; i++) {
      if (used[i]) continue;
      var d = Math.hypot(ax[i] - fist.x, L.ropeY - fist.y);
      if (d < bd) { bd = d; best = i; }
    }
    return (best >= 0 && bd < halfGap) ? best : -1;
  }
  function onDown(ev) {
    var p0 = canvasXY(ev);
    if (S._startPill && inRect(p0, S._startPill)) { startOrRematch(); return; }   // D25项⑥：idle点击开赛·over点击再赛=软重置
    if (S.race === 'run' && Math.abs(S.v) > 2) return;      // 滑行中禁拖（相持中可加人破相持=Q5）
    var hit = hitPool(p0) || hitRope(p0);   // D26轮21项①：命中序 hitPool 优先于 hitRope（面板UI控件优先·站着的人身体框禁盖示例拖源）
    if (!hit) {
      /* D70轮65项⑤：触屏（pointer:coarse）pointerdown 命中显示、点空白收起（鼠标走 mousemove 悬停） */
      if (hoverCoarse()) { var hr = hoverHit(p0); if (hr) showHoverTip(hr.text, ev.clientX, ev.clientY); else hideHoverTip(); }
      return;
    }
    hideHoverTip();                                            // D70项⑤：拖拽中不显示（抓起即收）
    S.drag = { p: hit.p || null, kind: hit.kind || null, team: hit.team, from: hit.from, x: p0.x, y: p0.y, px: p0.x, py: p0.y, downY: p0.y, snapSlot: -1 };
    S.ps.mode = 'drag';
    if (cv.setPointerCapture && ev.pointerId != null) { try { cv.setPointerCapture(ev.pointerId); } catch (e) {} }
    ev.preventDefault(); dirty = true;
  }
  function onMove(ev) {
    var p0 = canvasXY(ev);
    if (S.ps.mode === 'drag' && cv.style.cursor !== 'grabbing') cv.style.cursor = 'grabbing';   // D43轮38项④P7：抓起态 grabbing 光标（仅变化时写 DOM＝动画期禁逐帧 DOM 写不破）
    if (S.ps.mode === 'drag' && S.drag) {
      var d = S.drag;
      d.px = p0.x; d.py = p0.y;                            // 原始指针位（磁吸判定/静默拒单源）
      if (d.from === 'poolSample') {
        /* D25项②：live磁吸——拳心距某空锚<半锚距→幽灵摆到该锚握绳姿预览；离锚→回随指针 */
        var kind = dragKind(d);
        var sl = nearestEmptyAnchor(d.team, fistPoint(d.team, kind, d.px, d.py));
        d.snapSlot = sl;
        if (sl >= 0) {
          var foot = ghostFootForFist(d.team, kind, anchorXs(d.team)[sl], L.ropeY);
          d.x = foot.x; d.y = foot.y;
        } else { d.x = d.px; d.y = d.py; }
      } else { d.x = d.px; d.y = d.py; }
      dirty = true; return;
    }
    cv.style.cursor = ((S._startPill && inRect(p0, S._startPill)) || hitRope(p0) || hitPool(p0)) ? 'pointer' : 'default';
  }
  function onUp(ev) {
    if (S.ps.mode !== 'drag' || !S.drag) { S.ps.mode = 'idle'; return; }
    var d = S.drag, p0 = { x: d.x, y: d.y };                    // D43轮38项④P7：落槽/回池判定读逻辑位 d.x/d.y（绘制位 vis 零参与＝判定语义不变）
    S.drag = null; S.ps.mode = 'idle';
    dragVisDrop('person');                                       // D43轮38项④P7：松手即弃幽灵残影（drawDrag 不再经过·留条目会白续绘 TTL 帧）
    if (cv.style.cursor === 'grabbing') cv.style.cursor = 'default';   // D43轮38项④P7：松手复原光标（悬停判定下一次 onMove 照旧）
    var ownPool = d.team === 'red' ? L.poolRed : L.poolBlue;
    if (d.p && inRect(p0, ownPool)) { d.p.place = 'pool'; d.p.slot = -1; d.p.dy = 0; sfx('Click'); dirty = true; return; }
    if (d.from === 'poolSample') {
      /* D25项②：落子判据＝拳心磁吸——live磁吸槽(onMove)或抬手瞬间拳心近空锚→占该锚；拳心不近任何锚＝静默拒照旧（不播音效不提示） */
      var kind = dragKind(d);
      var slot = d.snapSlot;
      if (slot < 0) slot = nearestEmptyAnchor(d.team, fistPoint(d.team, kind, d.px, d.py));
      var cand = S.teams[d.team].people.filter(function (p) { return p.place === 'pool' && p.kind === kind; })[0];
      if (slot >= 0 && cand && canAdd(d.team, kind) && !S.cut.on) {
        cand.place = 'rope'; cand.slot = slot; cand.dy = 0; sfx('Match');
        if (RS.stalemate) { RS.stalemate = false; S.stalemateT = 0; }   // Q5 相持中加人破相持
      }
    } else {
      /* 绳上人：上下微拖=Q7 不共线（dy 偏移→红标横移归线）；拖出绳区→回池（D25照旧） */
      var stillNear = Math.abs(p0.x - L.cx) < L.ropeLen * 0.62 && p0.y < L.groundY + 20 && p0.y > L.ropeY - L.adultH * 1.1;
      if (stillNear) {
        d.p.dy = clamp(p0.y - d.downY, -L.adultH * 0.20, L.adultH * 0.06);
      } else {
        d.p.place = 'pool'; d.p.slot = -1; d.p.dy = 0; sfx('Click');
      }
    }
    dirty = true;
  }

  /* ===== 控件 wiring ===== */
  function syncRunButtons() {
    var run = S.race === 'run';
    var bc = document.getElementById('btn-cut');
    if (bc) bc.style.display = (run && !S.cut.on) ? '' : 'none';   // D31轮26项⑤：btn-freeze移grp-sys恒显；D33轮28项②：cut.on后剪绳钮隐藏（不可二次剪）
    fitZone();                                                  // D39轮34项①：剪绳钮显隐后重评梯队（单行恒成立·幂等）
  }                                        // D19轮14#3：控制栏开始钮已删——开赛入口＝绳结正上方浮动药丸（drawStartPill/onDown命中）＋__exp2.start（探针电池）
  function syncFreezeBtn() {                                       // D31轮26项⑤→D70轮65项②：暂停钮文案 暂停↔继续 ＋ .on 态
    var b = document.getElementById('btn-freeze');
    if (b) { b.textContent = S.paused ? '继续' : '暂停'; b.classList.toggle('on', !!S.paused); }
  }
  function setPaused(v) {
    /* D31轮26项⑤：定格＝全画面暂停 S.paused（advance跳step与S.t推进·dirty重绘仍许）；run中 S.frozen 镜像 paused（pose/merge语义保留·暂停瞬间mergeP归零＝合拢动画从头走） */
    S.paused = !!v;
    if (S.paused && RS.stage === 3 && S.race === 'run') RS.paused3 = true;   // D70项④：合力轮run中暂停上升沿闩（s2n-f2触发源）
    if (S.race === 'run') {
      S.frozen = S.paused;
      if (S.frozen) { S.mergeP = 0; S.mergeFired = false; }
    }
    syncFreezeBtn();
    dirty = true;
  }
  function syncToggle(id, on) {
    var b = document.getElementById(id);
    if (b) b.classList.toggle('on', !!on);      // 开发规则⑭：.toggle.on/.seg.on 深填白字
  }
  function syncFullBtn() {                                       // D19轮14#7：btn-full＝文字药丸（全屏/退出全屏·文案逐字c7/场景1）
    var fs = !!document.fullscreenElement;
    var b = document.getElementById('btn-full');
    if (b && !S.fullIcon) b.textContent = fs ? '退出全屏' : '全屏';   // D39轮34项①：fitZone 图标态（⛶）优先·title 恒「全屏」不改
    var back = document.querySelector('header .back');
    if (back) back.style.display = fs ? 'none' : '';
  }
  function setFullIcon(on) {                                     // D39轮34项①：FIT2 阶段3 单点（幂等·只写 textContent·title/类名零改）
    S.fullIcon = !!on;
    var b = document.getElementById('btn-full');
    if (b) b.textContent = on ? '⛶' : (document.fullscreenElement ? '退出全屏' : '全屏');
  }
  /* D41轮36项②→D43轮38项③P3：提示生命周期单源 showHint——textContent 写入（防注入）→显示→HINT_MS 后撤 .show 淡出→淡出走完（CSS .3s）清 textContent=''
     （防残影复闪：旧实现淡出后文案常驻，下一次淡入的第一帧会闪出上一条）；
     全屏失败显因 showFsToast 退化为「只拼文案后走 showHint」（.catch(showFsToast)/fullscreenerror 接线零改·文案逐字不变）；
     字幕层自有 entry 淡出生命周期零碰不共用（铁律③）。样式在 exp-tug.html #fs-toast。 */
  var HINT_MS = 3000, HINT_FADE_MS = 320, hintT = 0, hintClearT = 0;
  function showHint(msg) {
    var t = document.getElementById('fs-toast');
    if (!t) return;
    t.textContent = String(msg == null ? '' : msg);
    t.classList.add('show');
    clearTimeout(hintT); clearTimeout(hintClearT);
    hintT = setTimeout(function () {
      t.classList.remove('show');
      hintClearT = setTimeout(function () { if (!t.classList.contains('show')) t.textContent = ''; }, HINT_FADE_MS);
    }, HINT_MS);
  }
  function showFsToast(reason) { showHint('全屏不可用：' + ((reason && reason.message) || '此浏览器不支持元素全屏')); }
  function syncMuteBtn() {                                       // D19轮14#7：声音🔊/🔇 icon＋.toggle.on 态（照场景1）
    var b = document.getElementById('btn-mute');
    if (b) { b.textContent = S.muted ? '🔇' : '🔊'; b.classList.toggle('on', !S.muted); }
  }
  function setDiagram(v) {
    S.diagram = !!v;
    syncForceOn();                                           // D25项④：overlay on＝力图示或任一层/合力勾选（解耦）
    syncToggle('btn-force', S.diagram);
    var cf = document.getElementById('chk-force');
    if (cf) cf.checked = S.diagram;
    dirty = true;
  }
  function syncSwap() {
    /* D26轮21项⑩：等效互换——永不 disabled（不满足点击＝netline 横幅提示触发条件＋sfx Click·见 doSwap）；title 恒说明触发条件 */
    var b = document.getElementById('btn-swap'); if (!b) return;
    b.disabled = false;
    b.title = '等效互换：某边≥3小孩（其中3孩换1成人上绳·原有成人不动）；或≥1成人且本边≤2人（≥2空锚）→最外1成人换3小孩上绳（成人=3孩等效·红边优先）';
  }
  /* D33轮28项②：剪绳入口单源（btn-cut与__exp2.cutRope共用）——race保持'run'（不进over·物理与后仰动画持续推进）；
     cut计时/leanT清零起算·剪绳钮即隐（不可二次剪）·s2-e6剪断瞬间播 */
  function enterCut() {
    if (S.race !== 'run' || S.cut.on) return;
    latchBlockLabels();   // D37轮32项①：cut 瞬间按当时值拍三箭组标签 mode/len（down-ramp 锁存恒定·防标签跳变）——S.labelLatch 唯一写点
    S.cut.on = true; S.cut.t = 0; S.cut.leanT = 0; S.cut.remPulsed = false;
    S.frozen = false;
    RS.stalemate = false;
    S.rampMode = 'down'; S.rampT = 0; S.rampFrom = S.pullRamp;   // D35轮30项③：剪绳→坡道向下滚（记录当前ramp·0.5s easeIn递减到0·T/f数值随之滚下非瞬零；cut物理独立零改）
    syncRunButtons();
    pulse('cut');
  }
  function startRace() {
    swapHintUntil = 0;                              // D26轮21项⑩：开赛清除等效互换横幅提示
    if (ropePeople('red').length === 0 || ropePeople('blue').length === 0) {
      lastNetText = ''; syncNetline();
      netlineEl.textContent = '每边绳上至少一人才能开赛——把人物拖到绳两端';
      lastNetText = netlineEl.textContent;
      return;
    }
    S.race = 'run'; S.s = 0; S.v = 0; S.a = 0; S.net = 0; S.T = 0;
    S.winner = ''; S.overT = -1; S.stalemateT = 0;
    S.endSnap = null;                                  // D36项①：开赛清冻结快照
    S.cutSnap = null;                                  // D38项①：开赛清剪断摩擦快照
    S.pullRamp = 0; S.rampMode = 'up'; S.rampT = 0; S.rampFrom = 0;   // D35轮30项③：开赛坡道置0起 up 滚上（0.8s easeOut·期间保护门不计）
    S.cut = { on: false, t: 0, leanT: 0, remPulsed: false, retL: 0, retR: 0, vL: 0, vR: 0 };   // D33项②：开赛/重置清cut全字段＋leanT（后仰动画到此才收）
    S.frozen = false; S.paused = false; S.mergeP = 0; S.mergeFired = false;   // D31项⑤：开赛清paused
    RS.stalemate = false; RS.over = false; RS.win = false; RS.winner = '';
    S.fx.length = 0;
    S.dustT = 0; S.dustN = 0;                         // D73轮68项①：开赛清尘土计时/批数（每局从0计·探针读口干净）
    if (RS.stage === 0) RS.stage = 1;                                          // D70项④：startRace 转移——stage0→1
    else if (RS.stage === 2 && S.chk.net && S.layers.l1) { RS.stage = 3; RS.started3 = true; }   // stage2 且点击瞬间合力∧横向力双勾→3＋started3 闩；其余不变
    pulse('started');
    syncRunButtons(); syncFreezeBtn(); sfx('Click'); dirty = true;
    fitZone();                                       // D39轮34项①：开赛末尾重评梯队（幂等）
  }
  function startOrRematch() {
    /* D25轮20项⑥：再赛＝软重置——over态点热区→resetAll(false)（人员站位/μ/复选保留）→idle艺术字回「开始」；idle态照旧startRace；
       D33轮28项②B：剪绳态（run+cut.on·2s后药丸=「再赛」）同样走软重置（清cut全字段＋leanT·无需任何恢复提示文字） */
    if (S.race === 'over' || S.cut.on) {
      /* D70轮65项④：再赛点击 stage 转移——1→2；2→2；3→4＋自动两边μ=0.80（滑杆value/readout/S单源同步）＋hint＋enter4闩；4/5→5（软重置后写闩＝started3/paused3/enter4保留口径下 enter4 存活） */
      var st0 = RS.stage;
      resetAll(false);
      if (st0 === 1) RS.stage = 2;
      else if (st0 === 2) RS.stage = 2;
      else if (st0 === 3) {
        RS.stage = 4;
        S.teams.red.mu = 0.80; S.teams.blue.mu = 0.80;
        var rr4 = document.getElementById('rng-mu-red'), rb4 = document.getElementById('rng-mu-blue');
        if (rr4) rr4.value = '0.80'; if (rb4) rb4.value = '0.80';
        syncMuReadout();
        showHint('两边摩擦已重置为 0.80');
        RS.enter4 = true;
      }
      else if (st0 === 4 || st0 === 5) RS.stage = 5;
      sfx('Click');
    }
    else startRace();
  }
  function resetAll(full) {
    S.race = 'idle'; S.s = 0; S.v = 0; S.a = 0; S.net = 0; S.T = 0;
    S.winner = ''; S.overT = -1; S.stalemateT = 0;
    S.endSnap = null;                                  // D36项①：重置清冻结快照
    S.cutSnap = null;                                  // D38项①：重置清剪断摩擦快照
    S.pullRamp = 0; S.rampMode = null; S.rampT = 0; S.rampFrom = 0;   // D35轮30项③：重置坡道置0·mode=null（idle F_eff=0→0N短桩）
    S.cut = { on: false, t: 0, leanT: 0, remPulsed: false, retL: 0, retR: 0, vL: 0, vR: 0 };   // D33项②：开赛/重置清cut全字段＋leanT（后仰动画到此才收）
    S.frozen = false; S.paused = false; S.mergeP = 0; S.mergeFired = false;   // D31项⑤：重置清paused
    S.markerOff = 0; S.realignArmed = true; S.fx.length = 0; S.drag = null;
    S.dustT = 0; S.dustN = 0;                          // D73轮68项①：重置清尘土计时/批数（软硬两分支共用段）
    S.teams.red.people.forEach(function (p) { p.dy = 0; });
    S.teams.blue.people.forEach(function (p) { p.dy = 0; });
    if (full) {
      /* 人物回池、μ回缺省（组队保留=软重置由 resize 用） */
      S.teams.red.people.forEach(function (p) { p.place = 'pool'; p.slot = -1; });
      S.teams.blue.people.forEach(function (p) { p.place = 'pool'; p.slot = -1; });
      S.teams.red.mu = MU_DEF; S.teams.blue.mu = MU_DEF;
      var rr2 = document.getElementById('rng-mu-red'), rb = document.getElementById('rng-mu-blue');
      if (rr2) rr2.value = MU_DEF; if (rb) rb.value = MU_DEF;
      syncMuReadout();
      /* D73轮68项②：硬重置＝显示设置全初始化（蔡总12-09 20:35）——六勾全取消＋DOM checked 同步＋箭全撤；软重置(再赛)保留勾零改（剧本stage3→4依赖） */
      S.chk.net = false; S.chk.grav = false; S.chk.mass = false; S.chk.drive = false;
      S.layers.l1 = false;
      setDiagram(false);                                 // chk-force/S.diagram 单源（btn-force药丸＋DOM checked＋syncForceOn 一并同步）
      ['chk-net', 'chk-grav', 'chk-mass', 'chk-force', 'chk-drive', 'chk-l1'].forEach(function (id) { var el = document.getElementById(id); if (el) el.checked = false; });
      syncForceOn();
    }
    S.swapArmed = false;
    clearPulses();
    var keep3 = { started3: RS.started3, paused3: RS.paused3, enter4: RS.enter4 };   // D70项④：软重置不清三闩（硬重置随下方全清＋stage=0＋over3At=0）
    for (var k in RS) { if (typeof RS[k] === 'boolean') RS[k] = false; }
    if (!full) { RS.started3 = keep3.started3; RS.paused3 = keep3.paused3; RS.enter4 = keep3.enter4; }
    else { RS.stage = 0; RS.over3At = 0; }
    RS.winner = ''; RS.netForce = 0;
    if (window.ForceOverlay) ForceOverlay.clear();
    syncRunButtons(); syncSwap(); syncFreezeBtn();
    swapHintUntil = 0;
    lastNetText = null; syncNetline();   // D70轮65项③：null 强制写 DOM（idle 空串若走 ''==='' 无写路径会残留旧横幅）
    fitZone();                                       // D39轮34项①：重置末尾重评梯队（幂等·宽档全复原）
    dirty = true;
  }
  function swapHint(msg) {                                  // D26轮21项⑩：不满足触发条件＝netline 横幅提示 2.5s（期间 syncNetline 不覆盖）
    swapHintUntil = performance.now() + 2500;
    netlineEl.textContent = msg; lastNetText = msg;
  }
  function doSwap() {
    /* D26轮21项⑩：等效互换(a) 单边真替换——触发判据逐边（红=左优先·两边同满足只执行红）：
       T1 绳上 child>=3（D28轮23项①去成人限制：3孩+1成人边也触发·绳上3孩≡池1成人等效成立）→ 槽号最大的3名小孩（最外3）回池、
       其余人（含原成人）slot/dy 零动＋池1成人上绳（takeSlot最近空锚）；等效不变（3孩≡1成人：PULL/MASS单源）；
       T2 绳上 adult>=1&&总人数<=2&&emptySlots>=2（D29轮24项①泛化：2成人+2空锚也触发·总人数≤2⇒空锚≥2与池孩≥3自动成立）
       → 槽号最大的1名成人（最外1）回池、其余人（含保留成人）slot/dy 零动＋池3孩上绳（腾出锚+原空锚接3孩）＝T1逆；
       同边池↔绳真换组合；换后 μ/赛果语义不变（成人=3孩等效）；永不 disabled（不满足→横幅提示） */
    function findCand(tm, kind) {
      return S.teams[tm].people.filter(function (p) { return p.place === 'pool' && p.kind === kind; })[0] || null;
    }
    var side = null, type = '';
    ['red', 'blue'].forEach(function (tm) {                 // 红=左优先：先命中的边执行（两边同满足只执行红）
      if (side) return;
      var c = teamCounts(tm);
      if (c.child >= 3 && findCand(tm, 'adult')) { side = tm; type = 'T1'; }   // D28轮23项①：去 adult===0 限制（3孩+1成人边也触发·与T2互斥不冲突）
      else if (c.adult >= 1 && c.child + c.adult <= 2 && emptySlots(tm).length >= 2 && findCand(tm, 'child')) { side = tm; type = 'T2'; }   // D29轮24项①：T2泛化（旧adult===1&&child<=1过窄·2成人+2空锚也触发；与T1 child>=3互斥）
    });
    if (!side) {
      swapHint('等效互换未触发：需某边≥3小孩（其中3孩换1成人上绳·原有成人不动）、或≥1成人且本边≤2人（≥2空锚）→最外1成人换3小孩上绳');
      sfx('Click'); dirty = true; return;
    }
    if (type === 'T1') {
      /* D28轮23项①：槽号最大的3名小孩回池（slot0=最内·index越大越外=anchorXs单源）；其余人（含保留小孩/原成人）slot/dy零动 */
      ropePeople(side).filter(function (p) { return p.kind === 'child'; })
        .sort(function (a, b) { return b.slot - a.slot; }).slice(0, 3)
        .forEach(function (p) { p.place = 'pool'; p.slot = -1; p.dy = 0; });
      var ad = findCand(side, 'adult'), s1 = takeSlot(side, L.cx);
      if (ad && s1 >= 0) { ad.place = 'rope'; ad.slot = s1; ad.dy = 0; }                     // 池1成人上绳（takeSlot最近空锚→与保留小孩连片）
    } else {
      /* D29轮24项①：槽号最大的1名成人（最外1）回池；其余人（含保留成人）slot/dy 零动 */
      ropePeople(side).filter(function (p) { return p.kind === 'adult'; })
        .sort(function (a, b) { return b.slot - a.slot; }).slice(0, 1)
        .forEach(function (p) { p.place = 'pool'; p.slot = -1; p.dy = 0; });
      for (var i = 0; i < 3; i++) {
        var ch = findCand(side, 'child'); if (!ch) break;
        var sl = takeSlot(side, L.cx); if (sl < 0) break;
        ch.place = 'rope'; ch.slot = sl; ch.dy = 0;                                          // 池3孩上绳（占3空锚）
      }
    }
    S.swapArmed = true;
    RS.stalemate = false; S.stalemateT = 0;
    sfx('Click'); syncSwap(); dirty = true;
  }
  function syncMuReadout() {
    var a = document.getElementById('ro-mu-red'), b = document.getElementById('ro-mu-blue');
    if (a) a.textContent = S.teams.red.mu.toFixed(2);
    if (b) b.textContent = S.teams.blue.mu.toFixed(2);
  }
  function wire() {
    function on(id, ev, fn) { var el = document.getElementById(id); if (el) el.addEventListener(ev, fn); }
    ['pointerdown', 'keydown', 'wheel'].forEach(function (e) { window.addEventListener(e, markUser, true); });
    on('btn-reset', 'click', function () {
      resetAll(true); sfx('Click');
      if (window.GUIDE_RESET) window.GUIDE_RESET.all();       // 接口契约3：重置后语音字幕全部从头
    });
    on('btn-force', 'click', function () { setDiagram(!S.diagram); sfx('Click'); });
    on('chk-force', 'change', function (e) { setDiagram(e.target.checked); sfx('Click'); });   // D19轮14#4：面板力图示复选与系统段药丸同源
    on('btn-mute', 'click', function () { S.muted = !S.muted; syncMuteBtn(); });
    /* D41轮36项②：全屏健壮化（与 c8_s1 同口径）——标准API promise拒绝catch显因＋webkit前缀兜底（iOS Edge=WebKit无元素全屏API）＋两路皆无toast显因（禁静默失败） */
    on('btn-full', 'click', function () {
      var el = document.documentElement;
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        var p = el.requestFullscreen ? el.requestFullscreen() : (el.webkitRequestFullscreen ? (el.webkitRequestFullscreen(), null) : null);
        if (p && p.catch) p.catch(showFsToast);
        else if (!el.requestFullscreen && !el.webkitRequestFullscreen) showFsToast(null);
      } else {
        var q = document.exitFullscreen ? document.exitFullscreen() : (document.webkitExitFullscreen ? (document.webkitExitFullscreen(), null) : null);
        if (q && q.catch) q.catch(showFsToast);
      }
    });
    on('btn-swap', 'click', function () { doSwap(); });
    on('btn-cut', 'click', function () {
      if (S.race !== 'run' || S.cut.on) return;
      enterCut();
      sfx('Match'); dirty = true;
    });
    on('btn-freeze', 'click', function () {
      setPaused(!S.paused);                                  // D31轮26项⑤：恒显toggle S.paused（废race==='run'门·全画面暂停）
      sfx('Click');
    });
    on('rng-mu-red', 'input', function (e) { S.teams.red.mu = clamp(parseFloat(e.target.value) || 0, 0, MU_MAX); syncMuReadout(); dirty = true; });
    on('rng-mu-blue', 'input', function (e) { S.teams.blue.mu = clamp(parseFloat(e.target.value) || 0, 0, MU_MAX); syncMuReadout(); dirty = true; });
    /* 复选面板（D30轮25面板重组：纵向力 chk-force＝压力/支持力·横向力 chk-l1＝每人拉力/摩擦·合力 chk-net＝三箭组·重力 chk-grav＝独立层·各层只画自己不联动） */
    on('chk-net', 'change', function (e) { S.chk.net = e.target.checked; syncForceOn(); dirty = true; });
    on('chk-mass', 'change', function (e) { S.chk.mass = e.target.checked; dirty = true; });
    on('chk-drive', 'change', function (e) {
      S.chk.drive = e.target.checked;
      if (S.chk.drive && S.race === 'over') pulse('driveCard');   // s2-e7 开卡播
      dirty = true;
    });
    on('chk-l1', 'change', function (e) { S.layers.l1 = e.target.checked; syncForceOn(); dirty = true; });
    on('chk-grav', 'change', function (e) {
      S.chk.grav = e.target.checked; syncForceOn();
      if (S.chk.grav) pulse('grav');                              // D30轮25项⑤：每次勾上重力层即播报（clip s2-e10·非首播粘性）
      dirty = true;
    });
    /* D30轮25项①：「绳两端拉力」/「全队合力」监听段（原第2/3受力层）随面板行删除 */
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('mousemove', function (ev) {         // D70轮65项⑤：鼠标悬停提示（拖拽中不显不吃事件·命中显示·脱靶即隐）
      if (S.drag) { hideHoverTip(); return; }
      var r = hoverHit(canvasXY(ev));
      if (r) showHoverTip(r.text, ev.clientX, ev.clientY); else hideHoverTip();
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (e) { cv.addEventListener(e, onUp); });
    window.addEventListener('resize', resize);
    /* resize 三件套：进全屏/退全屏/拖窗口 */
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (e) { document.addEventListener(e, function () { syncFullBtn(); setTimeout(resize, 60); }); });
    document.addEventListener('fullscreenerror', showFsToast);   // D41轮36项②：浏览器策略拒绝（站点权限/非用户手势）→toast显因
  }

  /* ===== resize（三件套：进全屏/退全屏/拖窗口） ===== */
  function resize() {
    DPR = window.devicePixelRatio || 1;
    var r = cv.getBoundingClientRect();
    W = Math.max(360, Math.round(r.width)); H = Math.max(320, Math.round(r.height));
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    fitZone();                                       // D39轮34项①②：先收梯队定 zone 实高→内部 layout() 重量 zoneH（单源·禁直接 layout）
    if (window.ForceOverlay) ForceOverlay.setScale(clamp(Math.round(W * 0.028), 18, 30));
    /* 软重置：保留组队/μ/复选，清动力学（s 按新阈值比例折算防越界） */
    S.s = clamp(S.s * (L.winThresh / Math.max(1, W * 0.14)), -L.winThresh * 0.9, L.winThresh * 0.9);
    if (S.race === 'over') { S.race = 'idle'; S.winner = ''; S.overT = -1; RS.over = false; RS.win = false; syncRunButtons(); }
    dirty = true;
  }

  /* ===== init ===== */
  wire();
  if (window.ForceOverlay) { ForceOverlay.setOn(false); ForceOverlay.setLegendN(DISP); }
  /* D43轮38项①P1：sprite 就绪回调双用＝置 dirty 重绘＋遮罩就绪计数（bootSprite 单源·缺钩子的件不计 pending） */
  bootSprite(PROPS.person_adult, 'onSprite');
  bootSprite(PROPS.person_child_c8, 'onSprite');
  bootSprite(PROPS.rope_marker, 'onSprite');
  setTimeout(function () { bootDrawn = true; bootPending = 0; bootLift(); }, BOOT_CEIL_MS);   // 兜底上限：sprite 缺失环境（props-mech 只 warn 不画）也不把页面永久关在白幕后
  syncMuteBtn(); syncFullBtn();
  syncMuReadout(); syncRunButtons(); syncSwap(); syncFreezeBtn();
  resize();
  requestAnimationFrame(tick);

  /* ===== 无头调试/探针接口（probe-s2.js ?probe=1 自动跑） ===== */
  window.__exp2 = {
    S: S, RS: RS, L: L,
    get W() { return W; }, get H() { return H; },
    step: advance,   // D31轮26项⑤：探针步进走 advance 闸（paused时跳step与S.t·mergeP wall-dt特例·与tick同源）
    reset: function () { resetAll(true); },
    start: startRace,
    cutRope: enterCut,   // D33轮28项②：剪绳入口单源（btn-cut同源·计时清零/钮隐/pulse('cut')）
    freeze: function () { setPaused(!S.paused); },   // D31轮26项⑤：定格钮同义（全画面暂停toggle·文案定格↔继续）
    setMu: function (tm, v) { if (S.teams[tm]) S.teams[tm].mu = clamp(v, 0, MU_MAX); },
    addPerson: function (tm, kind) {
      var cand = S.teams[tm].people.filter(function (p) { return p.place === 'pool' && p.kind === kind; })[0];
      var sl = takeSlot(tm, L.cx);
      if (cand && sl >= 0 && canAdd(tm, kind)) { cand.place = 'rope'; cand.slot = sl; cand.dy = 0; return true; }
      return false;
    },
    swap: doSwap,
    /* T 恒等不变量：由两队运动方程分别反解绳两端张力（轻绳必恒等） */
    tensionEnds: function () {
      var m = { red: teamMass('red'), blue: teamMass('blue') };
      var aPhys = S.a;                                   // 右为正 m/s²
      var TL = S.fRed + m.red * aPhys;                   // 红队方程 m_L·a = T − D_L
      var TR = S.fBlue - m.blue * aPhys;                 // 蓝队方程 m_R·a = D_R − T
      return { l: TL, r: TR, T: S.T };
    },
    /* grip对齐断言接口（D23轮18）：每人握点世界位 vs 绳polyline（rope_marker ret.pts）最近距离 */
    gripAlign: function () {
      var out = [];
      var pts = (S.ropeRet && S.ropeRet.pts) || [];
      ['red', 'blue'].forEach(function (tm) {
        ropePeople(tm).forEach(function (p) {
          var g = gripPoint(tm, p);
          var d = NaN;
          if (pts.length > 1) {
            d = 1e9;
            for (var i = 1; i < pts.length; i++) {
              var ax2 = pts[i - 1].x, ay2 = pts[i - 1].y;
              var bx2 = pts[i].x - ax2, by2 = pts[i].y - ay2;
              var l2 = bx2 * bx2 + by2 * by2;
              var tt = l2 > 0 ? clamp(((g.x - ax2) * bx2 + (g.y - ay2) * by2) / l2, 0, 1) : 0;
              var dd = Math.hypot(g.x - (ax2 + bx2 * tt), g.y - (ay2 + by2 * tt));
              if (dd < d) d = dd;
            }
          }
          out.push({ team: tm, id: p.id, x: g.x, y: g.y, dy: p.dy, dist: d });
        });
      });
      return out;
    },
    ropeGeom: function () { return S.ropeRet; },
    drawOnce: function () { draw(); },
    /* D25轮20探针接口：锚位/拳心磁吸逆解/力层在册清单/开赛-再赛单源（D24锚标导出随函数废） */
    anchorXs: anchorXs,
    footContact: footContact,   // D32轮27项④：脚底中心接触面单源（探针核压力/支持/摩擦三层同点）
    driveCardPos: function (tm) { return driveCardPos(tm); },   // D32轮27项③：动力卡土层位（探针核y在土层·红左蓝右·D36项③x/w/scale改调cardGeom单源）
    cardGeom: cardGeom,           // D36轮31项③：动力卡几何单源（探针核窝卡让位：卡边缘离poolRed/poolBlue≥10px·cardW≤zoneW）
    endSnap: function () { return S.endSnap; },   // D36轮31项①：判胜负瞬间冻结快照钩子（win/draw拍·cut恒null·reset清）
    cutSnap: function () { return S.cutSnap; },   // D38轮33项①：剪断瞬间摩擦冻结快照钩子（cut分支懒拍·f恒===snap·startRace/resetAll清null）
    massLabelPos: massLabelPos,   // D35轮30项②：质量标锚0基准固定（探针核 addPerson/swap/清空前后 x,y 不变）
    teamFixedX: teamFixedX,       // D35轮30项②：固定水平位单源（探针核三箭组/动力卡/合并靶三处共用 W×0.25/0.75）
    mergeTargetX: mergeTargetX,   // D35轮30项②：合并靶固定x（与三箭组 bx 同值）
    displayForces: function () {   // D35轮30项③：数值滚动钩子——返回当前有效力 .round 值（ramp期间≠目标满值＝肉眼滚动·禁读满值）
      return {
        pullRamp: S.pullRamp, rampMode: S.rampMode,
        T: Math.round(S.T), fRed: Math.round(S.fRed), fBlue: Math.round(S.fBlue),
        pullRed: Math.round(effPull('red')), pullBlue: Math.round(effPull('blue')),
        net: Math.round(S.net)
      };
    },
    mergeAnimActive: mergeAnimActive,   // D32轮27项②：定格合并动画临时三箭组靶窗（探针核增删恢复）
    mergeShadowSpecs: mergeShadowSpecs, // D33轮28项①：合并影子spec（块状·无字·len=blockLen单源）vs 真箭在册长度（探针核等长）
    labelModes: function () {          // D37轮32：三箭组标签位置模式钩子（现算 triDescs+blockLabelFields·无需 drawOnce）→每 id {mode,clipLen,finalCx}（探针 case20 核 up恒in/clipLen单调/终态居中/down锁存/idle out）
      var out = {};
      ['red', 'blue'].forEach(function (tm) {
        triDescs(tm).forEach(function (d) {
          var lf = blockLabelFields(d);
          out[d.id] = { mode: lf.mode, clipLen: lf.clipLen, finalCx: lf.finalC.x };
        });
      });
      return out;
    },
    showHint: showHint,                 // D43轮38项③P3：提示生命周期单源（探针 case26(c)：立即显→3.4s 后 opacity0＋textContent 清空）
    dragVisualPos: dragVisualPos,       // D43轮38项④P7：当前拖拽实体绘制位＋逻辑位（探针 case26(d) |vis−logic| 断言）
    personPos: personPos,               // D33轮28项②：人物世界位（探针核后退钳制不出屏）
    leanOf: leanOf,                     // D33轮28项②A：后仰角单源（探针核随步进上升·2s后仍摆动）
    cutRetreat: cutRetreatOf,           // D33轮28项②A：后退位移单源（leanT×46钳RETREAT_MAX）
    fistPoint: function (team, kind, fx, fy) { return fistPoint(team, kind, fx, fy); },
    ghostFootForFist: ghostFootForFist,
    nearestEmptyAnchor: nearestEmptyAnchor,
    foIds: function () { return FO_IDS.slice(); },
    foSpecs: function () { return FO_SPECS; },   // D30轮25：在册 spec 明细（探针核分摊值/接触点y/手点/偏置/块状箭单源）
    hoverRects: hoverRects,               // D70轮65项⑤：悬浮提示命中区清单（探针确定性断言·canvas 坐标＋text＋prio）
    setDiagram: function (v) { setDiagram(v); },
    setLayer: function (k, v) { S.layers[k] = !!v; syncForceOn(); dirty = true; },
    setChk: function (k, v) { S.chk[k] = !!v; syncForceOn(); dirty = true; },
    startOrRematch: startOrRematch,
    poolSampleRects: function (tm) { return poolSampleRects(tm === 'red' ? L.poolRed : L.poolBlue); }
  };
})();
