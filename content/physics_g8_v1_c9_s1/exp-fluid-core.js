/* ============================================================================
 * exp-fluid-core.js — C9 实验1「水管沙盒」核心（R28a·2026-12-22·版本戳 20261222C9R28a 单源·R28a 仅升戳零代码改（33-1 queue 键全摘在 guide-data 侧＝打断语义·蔡总 12-22 22:20 铁律）·沿革 R27a-T1(32-1)：h 标尺标签补深水分支——depthLabelCmOf(pr) 单源提取（depthPx/cell×(pr.deep?DEEP_M_PER_CELL:M_PER_CELL)×100＝与 probeTarget 深水换算同式·drawDepthScale 绘制/__probe.depthLabelCm 暴露共用·禁第二份公式）＋__probe 追加只读 depthLabelCm(uid)（既有成员签名零改·案123/124）·旧标尺串 M_PER_CELL(0.1) 写死致深水标签=真深度1/6 已废·物理/玩法/绘制几何零改）
 * R26a：深水三孔孔位方案A DEEP_K=[0.1,0.25,0.4]（孔深=比例×2.0m→0.2/0.5/0.8m·三孔全在上半水柱·射程 x∝√(h(H−h)) 单调增 浅<中<深（0.60/0.87/0.98）·初速 √h 亦单调增·旧 0.3/0.6/0.9（0.6/1.2/1.8m）废）·RS 新4字段 deepProbeIn/deepProbeM/shapeChanged/atmChanged（全部从既有单源现算·禁存像素·guide trigger 状态门用）＋pr.deep 深水水样旗（probeSample smp.deep 同源追加·__probe 既有成员零改））
 * R19a-T1(23-1)：syncFullBtn b.title 写点撤·HTML title 属性全撤=页面层（本文件仅此一写点·物理/绘制零改））
 * R18a（22-2/22-3）：推导层深水分支——drawDeriveDeep()（drawDerive 头部 deep.on 优先互斥·pr 选取扩深水口径 mode==='water' 水样·yTop=深水水面世界y deepGeom/S.deep.sp.h 单源（probeSample 同式）·yBot=针尖·柱体 clip 深水槽 poly 内·rPx 同口径·解析式 p=ρgh 用 (yBot−yTop)×DEEP_M_PER_CELL 与深水读数 probeTarget 同式同源（disc=1）·显示串同沙盒口径·S.deriveInfo 绘制取证（render 每帧清 null）/__probe.deriveDrawInfo 只读·renderDeep 增 drawDerive() 入口（drawProbes 后同沙盒序）·推导沙盒分支零改）
 *   ＋对照容器深水隐——syncPresetUi() 新单源（btn-preset display=deep.on?'none':''·frame 每帧缓存比较·syncAllUi 并入）＋syncVesselCard 显隐条件增补 !deep.on（原 vessel&&V>0 保留·已置 vessel 件零删零改·vessel 物理零改·回拼接恢复）。
 * R17a-T1(21-1)：推导钮水样门控——waterProbeAny() 单源（S.probes 任一 mode==='water'·深水水样同口径）·
 *   syncDeriveUi() 每帧刷新：无水样 btn-derive display=none 且 S.derive 自动关（不留孤儿推导层）·有水样恢复可显可开·
 *   推导层内容/解析式零改（仅钮显隐门控）·RS.deriveOn 引导电平口径零改。
 * ## 进行中（断点注释·实时更新）：
 *   [x] D1-1 页面骨架接线（网格布局/托盘/蓝图背景/resize全量重算·红线17）
 *   [x] D1-2 网格拼接引擎（物理锁⑬：拖放吸附偏差=0/拔出重摆/90°旋转变换/弯曲半径滑杆/连通flood-fill/管塞冻结臂）
 *   [x] D1-3 水龙头五态注水状态机（物理锁⑧：EMPTY→FILLING→FLOWING/HELD/OVERFLOW·拼好管道水量=0硬断言·溢出外壁下淌+落地水洼+波纹）
 *   [x] D1-4 水流粒子积分器（物理锁⑧⑩：贴中心线+壁面约束出界计数=0·重力驱动·窄处提速·禁跳帧）
 *   [x] D1-5 连通器液面平衡解算+丝滑锁（物理锁①⑥⑭：同连通分量自由液面等高·水面恒水平只认世界y·阻尼弹簧过冲≤2·禁直接赋值）
 *   [x] D1-6 探针骨架（?probe=1 六量+电池夹具接口·真pointer事件流由 probe-c9.js 驱动·第22条铁律）
 *   [x] D2-T1~T10 压强计多实例/密度/风机气体/异形对照/推导层/工具玩法/探针⑧-⑫（D2 轮存档·戳见 git 史）
 *   [x] R1a-T1 持续水源件（替换 water_tank：预置位(0,tr)·无限水 S.tank.frac 恒1）——R4b(8-6) 该件整体退役删除，预置归零、tankFrac() 接口保留恒返1
 *   [x] R1a-T2 deep_tank 深水槽（点托盘进覆盖场景：米深度标尺+3侧孔(0.1/0.25/0.4满深·R26a方案A孔深0.2/0.5/0.8m)独立开关+一键回满(锁⑭连续回升)+退出保沙盒·喷射抛物线深孔更远·探头可入测 p=ρgh·E1-P11）
 *   [x] R1a-T3 pipe_straight_thin 细直管+自拼变径（对接自动匹配上一件管径：细接漏斗宽端自动变粗/粗接细锥形过渡段·粒子连续窄段提速·pipe_venturi 退役）
 *   [x] R1a-T4 pipe_u 退役（U形由弯管+直管拼）
 *   [x] R1a-T5 管网接口贯通（已连接端口端帽=0·内壁贯通·粒子跨接口连续·物理锁⑧ v4）
 *   [x] R1a-T6 托盘拖回回收（拖场上件到托盘区高亮→松手回收删除·回收轻响）
 *   [x] R1a-T8 探针电池（⑥⑩夹具重写+⑬~⑱新案·①-⑤⑦-⑨⑪⑫回归原样）
 *   [x] R1b-B1 格距放大（CELL_FRAC 0.108→0.16 单源·cols/rows 公式自动减数）＋蓝图网格线/图纸边框视觉弱化（工程图纸风保留）
 *   [x] R1b-B3 点击器材=旋转90°·按住拖动超过 dwell 阈值=移动（旋转⟳钮删·镜像⇋钮迁右面板随选中件出现）
 *   [x] R1b-B9 UI三区重构（底部=全局动作+全局视图开关·右侧=选中件专属面板 fixed 右缘垂直居中未选中收干净·
 *       底部叠压 bug 修复=zgroup 一律 flex:0 0 auto+zone 横向滚动·托盘 side-dock 纵向滚动+分组小标题水源/管件/测量·
 *       画布布局避让=cols 预留 --panel-w 条带）
 *   [x] R3a-T1~T7 打磨轮3（7-1 深水槽2m标尺+金属边框·DEEP_M_PER_CELL=0.6 单源 / 7-2 连续喷射股流（ribbon 连线） /
 *       7-3 N孔=N倍单孔严格出流（中孔水头共担） / 7-4 真实孔口(暗洞+法兰)+红色手轮阀（「开」字钮删） /
 *       7-6 直径无关件（PIPE_FAM 全族 ends 端口半径对接·锥形过渡画在小基础半径侧·jointMaxStep=0） /
 *       7-8 墙接水龙头件（手轮单源常量·faucet_valve 托盘退役；R4b 该件整体退役） /
 *       7-10 三槽形（方池/梯形池/阶梯腔）左缘缩略图切换·水面形变连续（锁⑭）·同深同读数（锁②））
 *   [x] R4a-T1~T5 打磨轮4（8-1 开放口平口收边（禁半圆弧面·FLUID.END_CAP='flat' 单源） /
 *       8-2 已连接口零法兰零接缝内壁全空（flangeAt 统一闸·connFlangeDrawn 恒0）＋管身中段 T-tap 分支（拖件端口吸附宿主中心线→
 *       宿主注册分支口·节点拓扑/flood-fill/粒子路由自然生效·红线17 世界几何每 rebuild 现算） /
 *       8-3 拖回回收条件=hitTray 同源 / 8-5 格距 CELL_FRAC 0.16→0.21 单源（cols 自动减数） /
 *       8-7 托盘常驻名字删·图标+0.14·hover 画布浮标名牌（红线24例外=控件名牌））
 *   [x] R4b-T1~T6 打磨轮4第二段（8-6 水源件整体退役：拼接盘最左水龙头删·预置归零·手轮命中/注水入口钮全删 →
 *       右侧三档弹簧拨杆＝唯一注水入口（左档 momentary 按住注水松手弹回中/中档 off/右档 latch 卡住常开流水·
 *       门控=存在≥2件的连通分量否则整杆置灰禁用·lever!==0→valveOpen→既有五态状态机·进水节点=分量最左节点＝左→右粒子流） /
 *       8-4 压强计仿 PhET 表盘式重绘×1.5（圆表盘刻度环+指针＋数显窗字号加大＋探杆橙膜测头＝全件唯一球体·PROBE_VIS 新增 dialR·零拷贝自绘） /
 *       8-8 右面板加宽 132→170px＋密度语义锚点两行排布（禁挤一行溢出） /
 *       8-9 全屏钮改 toggle（exitFullscreen＋fullscreenchange 文案「全屏」⇋「退出全屏」） /
 *       8-10 ◀▶四步进钮删·弯曲半径/密度滑杆占满卡宽）
 *   [x] R5a-T1~T4 打磨轮5（9-1 画幅最大化：layout 边距单源收紧 顶=header底+6/底=控制栏顶−6/右=panel-w+8·截断余量居中·rows/cols 自动增多 /
 *       9-2 探头=橙膜球单体（props-fluid drawProbeDev：金属球删·PROBE_VIS 头球参数收入单源·probeMetalSphereDrawn 恒0） /
 *       9-3 拨杆归列：#lever-water 移入 #panel-right 首卡（position:static·width:auto·门控开放时面板常驻=注水入口可达·三档语义/门控/弹簧回正 JS 零改） /
 *       9-4 托盘重排去字：管件→水源→测量（probe 仍 index7）·「器材托盘」标题/分组头/深水槽「场景」角标全删·itemH=cell×0.78·sc 三档×1.25 托盘宽封顶·hover 浮标保留）
 *   [x] R8a-T1~T8 打磨轮8（12-1 浮标真顶层+条目右上方+itemH 0.78→0.64 / 12-3 面板落空带：top=布局顶边(--canvas-top)·水平=网格右缘~窗右缘空带中心(--panel-left) /
 *       12-4 放水直减：淹没口效率中间对象删·V-=DRAIN_K·drainOpen·dt（坡道保留） / 12-5 拖出即测：拖影每帧针尖采样·松手无缝续接 /
 *       12-6 深度标记标尺图四式（两端虚线基准线+细实线竖直尺寸线+三角箭头+h=侧中） / 12-7 开放口翻边（END_CAP='flare'·封边线删·小喇叭外翻） /
 *       12-8 冻结单源 frozenOf（拨杆中档+无淹没开放口+V>0→V钉死·显示零回落·溢出概率0.35→0.8更醒目） / 12-9 两档自动量程 RANGE=[2000,20000]Pa 滞回·指针=表压·刻度数字/量程标签随档）
 *   [x] R12a-T1~T3 打磨轮12（16-1 出流连续：出流死区 head>0.02→head>1e-6（√在0连续单调→平衡点稳定钉住·锯齿消除；spawnJet 视觉阈值 head>0.02 保留仅视觉） /
 *       16-2 无尖峰+连续冻结+口沿即冻：①满溢顶切换点(volSolveFullTop 单源=b.ymin−0.5cell)/注水中大目标追逐(|Δ|>0.5cell)→stepSpring 限速档 sp.v 钳±1.2cell/s＋ζ临时=1 临界阻尼（禁冲高尖峰·过冲断言口径保持）；
 *       ②冻结一帧钉 sp.h=tgt/sp.v=0 → convergeSpring 连续滑（指数 dt×10≈0.3s＋速率限 1.1cell/s＝60fps 单帧≤0.02cell·到位钉平收敛口径同源·松手冻住语义保留）；
 *       ③拨杆回中斜坡尾(leverOpen/drainOpen>0 递减)且水位高于最低敞口沿→rimFreezeLevel 单源：冻目标=最低敞口沿水位＋V 连续收敛钳到口沿体积＋进水抑制（无进水）＝排水尾在口沿收住不再多排·满=平口沿语义 /
 *       16-3 静压偏差定性＋气样隐标尺：air 读数 Δp_s=−K_VENT×(max(areaF,1)²−1)×档系数（窄口负偏差更大·宽口=0·无风/静止=0·K_VENT/RANGE_AIR 单源保留）＋数显带符号整数 Pa（fmtPa 钳0删）＋sub='静压·定性'＋
 *       风吹采样不绘 h 深度标尺（drawProbes 每帧 mkVis 清零→markInfo()=null·水样标尺零改））
 *   [x] R13a-T1~T5 打磨轮13（17-1 吹风右栏换血＋顶栏归一：btn-gas/sel-fan 退役→card-blow（吹风开关＝fanLevel 0↔上次档＋低/中/高三档分段钮＝档1/2/3·与画布点风机循环同源单源）·gasMode 组合=lever/part/density 隐·收风机恢复（风机出入=模式开关语义零改） /
 *       17-2 流水三档：#seg-flowrate（低0.6/中1/高1.4·S.flowKTgt 单源·0.3s 斜坡=锁⑭精神）仅 S.lever===1 流水 latch 滑出·注水块 Q=Q_FILL×S.flowK×openEff·粒子/水柱速度经 Q/Q_FILL 现算随档 /
 *       17-3 折减隐标尺：pr.flowDisc＝水样∧FLOWING/OVERFLOW∧|areaF−1|>1e-6（针尖局部判）→drawDepthScale 早退（markInfo()=null）·静止持水/宽管段流水照绘·水样口径零改 /
 *       17-4 解说钮删：btn-narr DOM/bind 退役·引导唯一入口=教师 FAB（vB-core 播控逻辑零改） /
 *       17-5 对照容器卡：card-vessel（vessel 件在场且 V>0 每帧随条件显隐）＝「注同体积水」一键钮（两容器各 VESSEL_V·同质量水语义·presetVessels 同式）＋结论文案）
 *   [x] R14a-T1~T5 打磨轮14（18-1 风声门控加风速档：wantWind 增 fanLevel>0（送风关/风0=静音＋windOn=false·风粒子发射同门控=风0零粒子）·音调/节流零改 /
 *       18-2 满溢顶连续＋波纹挂水活动：①volSolve 满溢顶硬钳 b.ymin−0.5cell 直返 → 连续隆起 ex=(V−Vtop)/cap 归一 bump=0.5cell×ex/(ex+1)（单调渐近封顶·消极限环晃·空态零改）；
 *       ②waterActivity(comp) 单源＝clamp01(|sp.v|/(0.15cell)＋(Qin+Qout)/Q_FILL×0.5＋jets活跃×0.3)→props-fluid opt.ripple 数值化振幅系数（false→0/缺省→1 兼容）＋深水槽面波 1.6×waterActivityDeep()（静止→振幅→0 液面平·流动留淡纹理） /
 *       18-3 切模式清瞬态＋隐字幕：enterDeep/exitDeep 清 S.puddles/ripples/spills/jets（视觉层·水量零损）＋.gvb-caption display:none（下次 say() render 自动恢复=vB-core 零碰） /
 *       18-4 气路多汇分流：gasSrc 时汇=全部开放口（除 start）·每口 BFS 最短路＋权重 w=1/(1+pathLen/cell) 归一·comp.routes 多路数组·风粒子按权重独立累加器分流（Σw=1→总量守恒·确定性）·单口管网退化单路（旧案零影响）·风声/静压采样/折减口径零改 /
 *       18-5 sel-fan 删：DOM＋绑定＋syncFanUi 引用退役——风速=吹风开关＋低/中/高分段钮＋画布点风机循环单源 fanLevel）
 *   [x] R15a-T1~T3 打磨轮15（19-1 溢流/流水平衡态水面收敛：出流激活态 flowActive（任一开放口 head>1e-6＝Qout 同门槛 ∨ state∈{FLOWING,OVERFLOW}）→convergeSpring 指数收敛（R12a 冻结收敛单源复用）替代欠阻尼 stepSpring——Qout(h) 反馈环 ringing 随水面钉稳自熄·静止注水/冻结/口沿即冻/满溢顶chase 路径逐字保留·Qout 公式零改 /
 *       19-2 进深水=终止沙盒实验：enterDeep 增 leverSet(0)（断进出流·leverOpen/drainOpen 斜坡门外归零）·deep.on 期间 stepSim 沙盒段整段跳过（comps 物理/弹簧/出流/粒子路由/外淌全冻结·水量保留不蒸发）·renderDeep 无tag jets 圆点＋共享 puddles 绘制整删（深水只绘 tagged deep0-2 股流＋ripples·spills 原不绘）·事件字幕 deep.on 期间抑制=guide-data 全部 trigger 增 R.s1.deepOn!==true 闸（不重发新句·隐条沿用 18-3 hideCaptionBar·vB-core 零碰）·exitDeep 恢复物理（水量=冻结值·lever 保持0） /
 *       19-3 T-tap 吸附退役：拖件端口-他件管身中段吸附分支（R4a-T3 tryTap/attachTap/绿圈预览/pointerup 落位分支）整删——连通只认端口-端口对齐容差（既有口径零改）·交叉摆放=两独立分量·件位各回各格（吸附位移源删除）·SNAP_TOL 管塞/风机端口吸附另用保留·detachTap/rebuild taps 解算留为惰性防御（tap 源已灭）·三通件=唯一三口件）
 *   [x] R16b-T1 打磨轮16（20-1 敞口法兰退役：props-fluid flangeAt/drawFlange 绘制体+全部调用点（drawPipeBody 端口循环/drawFunnel 两端/drawFanDev 插管嘴）整删——未连接开放口零法兰横带零铆点（像封口→整撤）·敞口收边=flare 斜耳喇叭唯一（END_CAP='flare' 单源零改·探针45/76 口径零改）·connected 口本零画（锁⑧贯通口径零改）·FLUID.connFlangeDrawn 违例计数保留恒0（探针46/76/113）·漏斗N口沿高光/深水槽孔口法兰圈=另绘制体保留·core 零逻辑改动＝戳行+头注）
 * 设计依据：八下-第9章-设计书.md v4；原创红线：视觉玩法不照搬教材插图；PhET 参照零拷贝（表盘＝仿样子自绘）。
 * 工程红线：18版本戳单源 / 19矢量绘制件不挂onSprite / 23页内声明SPRITE_BASE / 24禁废弃UI元素 / 25本地禁push / 27他章资产零碰
 * ========================================================================== */
(function(){
'use strict';
var STAMP='20261222C9R28a'; /* 红线18：版本戳单源（HTML ?v= 与此同值） */
var cv=document.getElementById('scene'); if(!cv) return;
var ctx=cv.getContext('2d');
var FLUID=(window.PROPS&&PROPS.FLUID)||null; if(!FLUID){ console.error('[C9CORE] props-fluid 未加载'); return; }
var RT=FLUID.RT, RT_THIN=FLUID.RT_THIN, WALL=FLUID.WALL;

/* ---------- 物理/布局常量（单点定义） ---------- */
var CELL_FRAC=0.21;         /* 格尺寸=画布高×此单源常数（禁绝对px·R4a-T5(8-5)：0.16→0.21 再放大·cols/rows 由 layout() 公式自动减数） */
var TRAY_FRAC=0.108;        /* T1(4-1)：托盘格距基准=画布高×此单源（=R1b 前旧格距·器材图标回到原大小·摆放区自动放大） */
var Q_FILL=0.55;            /* 水龙头开度=1 注水流量（格³/s）：开多久进多少水（v3②）·R13a-T2(17-2)：注水块实际 Q=Q_FILL×S.flowK×openEff */
var FLOWK_LOW=0.6, FLOWK_MID=1, FLOWK_HIGH=1.4; /* R13a-T2(17-2)：流水三档系数单源（S.flowKTgt 目标·S.flowK 斜坡现值） */
var FLOWK_RATE=(FLOWK_HIGH-FLOWK_LOW)/0.3;      /* R13a-T2(17-2)：切档斜坡速率＝全量程/0.3s（锁⑭精神：连续过渡禁跳变） */
var KO=0.55;                /* 低处开口出流系数（格³/s per √格水深） */
var DRAIN_K=0.55;           /* R6a-T5(10-6)：放水档速率单源（格³/s·下拨按住→分量水量连续下降·锁⑭经弹簧目标连续禁跳变；R8a-T3(12-4)：直减——淹没口效率中间对象已删） */
var RANGE=[2000,20000];     /* R8a-T8(12-9)：两档自动量程单源（Pa）——档0=2kPa/档1=20kPa；升档 target>上限×1.0·降档 target<0.8×下档上限（滞回防跳）；指针=表压/RANGE[idx]（空气 target=0 归零） */
var OMEGA=7.5, ZETA=0.55;   /* 液面阻尼弹簧：ζ<1 欠阻尼·过冲≤2次·~1s停稳（物理锁⑭） */
var SLOWMO=0.2;             /* 慢放倍率 */
var OVERFLOW_DELAY=1.5;     /* 持续进水+低开口出流 超此时长 → OVERFLOW 溢出态 */
var SUB_DT=1/120;           /* 仿真子步 */
var P_CAP=240, J_CAP=360, SP_CAP=140; /* 粒子/射流/外淌上限（R3a-T2：J_CAP 140→360 容纳三口连续股流） */
var SNAP_TOL=0.45;          /* 管塞吸附到开口 距离容差（格） */
var TANK_ROW_OFF=1;         /* L.tr 基准行 = floor(rows/2)-1（R4b 水源件退役后＝夹具/摆放基准行·探针 grid().tankRow 口径不变） */
/* ---- D2 常量（单点定义） ---- */
var M_PER_CELL=0.1;         /* 物理标度：1格=0.1m（p=ρgh 换算单源） */
var G_ACC=9.8;              /* g=9.8 N/kg */
var RHO_WATER=1000, RHO_SALT=1030, RHO_ALCOHOL=800, RHO_AIR=1.29; /* kg/m³（E1-P5 三预设＋气体模式空气） */
var ATM_PA=1.013e5;        /* R3b(7-9) 标准大气压单源：探头在空气中主显此值（设计书 v4.1 锁②「水中主显表压不破」＋E1-P3 连续场传感器） */
var RHO_MIN=800, RHO_MAX=1100; /* 密度旋钮行程 */
var PROBE_MAX=3;            /* 压强计多实例上限（E1-P10） */
var VENT_DISC=0.075;        /* 变径流速折减系数：窄处读数定性变小（禁超纲词·T2） */
var K_VENT=2.5;             /* R12a-T3(16-3)：静压偏差定性系数单源——Δp_s=−K_VENT×(max(areaF,1)²−1)×档系数（窄口Δp_s负偏差更大·宽口areaF=1→0·设计书注定性不标度；R11a 旧风压差正值式已删） */
var FAN_DP=[0,1/3,2/3,1];   /* R11a-T4：fanLevel 0..3 档系数（风0=0→无风/静止空气 Δp=0·atm 语义不变） */
var RANGE_AIR=100;          /* R11a-T4：气流专用小量程（Pa）——表盘指针 pressT=Δp/RANGE_AIR（刻度 0/25/50/75/100·rangeIdx=2 档） */
var WIND_RATE=[5,13,27,45]; /* 风机档位0..3 粒子生成率（个/s·密度单调·T3/案⑪） */
var WIND_V=[0.10,0.34,0.55,0.78]; /* 风机档位0..3 基速（格/s·速度单调·无风也可见=档0慢速漂移） */
var VESSEL_V=0.9;           /* 异形对照预设注水体积（格³·两容器同值=同质量水·E1-P6） */
var DERIVE_STEP_T=2.4;      /* 推导层每步驻留（s·连续淡入禁跳帧·锁⑭） */
/* ---- R1a/R3a 深水槽常量（单点定义） ---- */
var DEEP_K=[0.1,0.25,0.4];  /* 三侧孔深度=满深比例（从顶面往下量·R26a-T1 方案A：物理深度=比例×2.0m→0.2/0.5/0.8m·三孔全在上半水柱→射程 x∝√(h(H−h)) 与初速 √h 双单调增「越深越猛越远」） */
var DEEP_M_PER_CELL=0.6;    /* R3a-T1 深水槽物理标度单源：1格=0.6m（满槽≈3.34格≈2.0m；沙盒 M_PER_CELL=0.1 另一套体系不动） */
var DEEP_KO=0.05;           /* R3a-T3 侧孔出流系数（水位占比/s per √格水深）：单孔满排≈92s≥45s·N孔=N倍严格（7-1/7-3） */
var DEEP_KJ=1.5;            /* 喷射初速系数（格/s per √格水深·抛物线弹道·初速=√(孔上水深) 口径不变） */
var DEEP_CAP=3.6;           /* R3a 等效容积基数（格³）：capEff=DEEP_CAP×DEEP_CAP_K[shape] */
var DEEP_CAP_K=[1,1.15,1.4];/* 三槽形容量系数（R9a-T5 参数化后按兼容映射 deepShape() 0/1/2 索引） */
var DEEP_MIN_L=0.06;        /* 水位低于此占比=见底不再出流 */
var DEEP_FULL_CELLS=3.34;   /* R3a-T1 满槽高度（格）≈2.0m÷0.6m */
var DEEP_JET_RATE=90;       /* R3a-T2 连续喷射发射率（粒/s·每孔）：股流密连 */
var DEEP_DEF_GEOM={mode:0,topW:1,botW:1,stretch:0}; /* R9a-T5(13-5)：形状参数单源默认（标准全1=方池）·DEEP_SH 缩略图几何分数随缩略图栈退役 */
var DEEP_BASE_STEP={lw:0.30,rw:0.52,jh:0.22}; /* R9a-T5：异形阶梯腔基（左柱宽比/右柱宽比/底部连通带高分数·原 DEEP_SH 同源数值） */
/* ---- R1b 常量（单点定义） ---- */
/* B3 dwell 阈值：实测平台基线=R1a 真pointer链 moved 判定 4px（探针①-⑱全绿稳定），取 2.0x（≥1.5x 裕度·D1F2教训）
 * 且随格距微放大（大格大指针位移噪声），下限 8px；点击（位移≤阈值）=旋转90°，按住拖过阈值=移动 */
function dwellPx(){ return Math.max(8,L.cell*0.07); }
var PANEL_RESERVE_PAD=8;    /* B9 布局避让：cols 计算预留右面板条带=--panel-w（CSS单源）+此边距（R5a-T1(9-1)：10→8 收紧） */
var GRID_TOP=6;             /* R5a-T1(9-1) 画幅最大化边距单源：顶边=header 底（=画布顶）+6px */
var GRID_BOTTOM=6;          /* R5a-T1(9-1) 底边=控制栏顶−6px（控制栏顶=zone-bottom rect 现算·红线17） */

/* ---------- 布局（resize/全屏全量重算·红线17：件只存逻辑 col/row/rot/bendR，世界几何每次重建） ---------- */
var L={W:0,H:0,dpr:1,cell:80,x0:0,y0:0,cols:8,rows:8,trayW:0,floorY:0,tr:0,ctrlTop:0};
function panelReserve(){ /* B9 布局避让：右面板条带宽度=--panel-w（页内CSS单源·媒体档变窄自动跟随）+边距 */
  var v=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--panel-w'));
  return (isFinite(v)&&v>0?v:132)+PANEL_RESERVE_PAD;
}
function layout(){
  var rect=cv.getBoundingClientRect();
  L.W=Math.max(320,rect.width); L.H=Math.max(240,rect.height);
  L.dpr=Math.min(2,window.devicePixelRatio||1);
  cv.width=Math.round(L.W*L.dpr); cv.height=Math.round(L.H*L.dpr);
  L.cell=Math.max(28,L.H*CELL_FRAC);
  L.trayW=Math.max(46,L.H*TRAY_FRAC*1.5); /* T1(4-1)：窄托盘=H×TRAY_FRAC×1.5（摆放区 cols 自动放大） */
  /* R5a-T1(9-1) 画幅最大化：底边=控制栏顶−GRID_BOTTOM（zone-bottom rect 现算）·顶边=GRID_TOP·右边=panelReserve()
   * （cell×0.45 额外右衬已并入余量居中）·rows/cols 公式随新边距自动增多·截断余量居中（rem/2 分摊两侧） */
  var zb=document.getElementById('zone-bottom'), zbR=zb?zb.getBoundingClientRect():null;
  L.ctrlTop=(zbR&&zbR.height>0)?(zbR.top-rect.top):L.H-40;
  L.x0=L.trayW+L.cell*0.55;
  L.y0=GRID_TOP;
  var availW=L.W-L.x0-panelReserve(), availH=L.ctrlTop-GRID_BOTTOM-L.y0;
  L.cols=Math.max(4,Math.min(14,Math.floor(availW/L.cell)));
  L.rows=Math.max(3,Math.floor(availH/L.cell));
  L.x0+=Math.max(0,availW-L.cols*L.cell)/2;
  L.y0+=Math.max(0,availH-L.rows*L.cell)/2;
  L.floorY=L.y0+L.rows*L.cell;
  L.tr=Math.max(0,Math.min(L.rows-2,Math.floor(L.rows/2)-TANK_ROW_OFF));
  syncPanelPos(rect); /* R8a-T2(12-3)：面板位 CSS 变量随布局现算写入（resize/全屏/初始化同路·红线17） */
}
/* R8a-T2(12-3) 面板落位单源：--canvas-top=布局顶边（网格顶 viewport y=画布顶+L.y0·面板 top 对齐）；
 * --panel-left=空带中心−半面板宽（空带=网格右缘~窗口右缘·(gridRight+winW)/2−panelW/2·构造上恒不压网格=panelReserve 预留带内） */
function syncPanelPos(rect){
  var r=rect||cv.getBoundingClientRect();
  var rs=document.documentElement.style;
  var panelW=panelReserve()-PANEL_RESERVE_PAD;
  var gridRight=r.left+L.x0+L.cols*L.cell;
  rs.setProperty('--canvas-top',(r.top+L.y0).toFixed(1)+'px');
  rs.setProperty('--panel-left',((gridRight+window.innerWidth)/2-panelW/2).toFixed(1)+'px');
}

/* ---------- 状态 ---------- */
/* R5a-T4(9-4) 托盘重排：管件(直/弯90/三通/漏斗/管塞)→水源(风机/深水槽)→测量(压强计·序号7不变)；
 * 常驻分组头/标题/角标全删（trayMetrics titleH=headerH=0·分组信息只入 hover 浮标名牌），显示序=数组序 */
var TRAY=[
  {type:'pipe_straight',     name:'直管',    group:'管件'},
  {type:'pipe_bend90',       name:'90°弯',   group:'管件'},
  {type:'pipe_tee',          name:'三通',    group:'管件'},
  {type:'pipe_funnel',       name:'漏斗',    group:'管件'},
  {type:'pipe_plug',         name:'管塞',    group:'管件'},
  {type:'water_source_fan',  name:'风机',    group:'水源'},
  {type:'deep_tank',         name:'深水槽',  group:'水源'},
  {type:'pressure_probe',    name:'压强计',  group:'测量'}
];
var S={
  pieces:[], plugs:[], uidSeq:1,
  sel:null, drag:null, hoverPort:null,
  pending:null,   /* B3 dwell 待定：pointerdown 落场上件→{uid,x,y}；move 超 dwell 阈值晋升为 drag，up 未晋升=点击旋转90° */
  trayHover:-1, trayHoverDrawn:null, /* R4a-T5(8-7)：hover 托盘项 idx＋画布浮标名牌绘制旗（探针50采样·每帧重算） */
  trayPersistentText:0,     /* R5a-T4(9-4)：托盘常驻文字计数器（drawTray 每帧自重置·结构上恒0·hover 浮标名牌除外） */
  tapSeq:0,       /* R4a-T3(8-2②)：T-tap 孔口 id 序列（宿主件 taps 注册·分支件 tap 挂靠） */
  trayScroll:0,   /* B9 托盘 side-dock 纵向滚动偏移（内容坐标px） */
  valveOpen:false,          /* R4b(8-6)：字段保留·语义＝拨杆非中位（三档弹簧拨杆驱动·水源件退役） */
  lever:0, leverOpen:0, drainOpen:0, /* R4b-T2+R6a-T5：lever=-1 左档 momentary 注水 / 0 中档 off / 1 右档 latch 常开流水 / 2 下档 momentary 放水（十字拨杆竖直支·松手弹回中）；leverOpen=注水开度斜坡·drainOpen=放水开度斜坡（独立斜坡防换档瞬间误注水·锁⑭连续过渡） */
  tank:{frac:1,target:1,h:1,v:0}, /* R1a-T1 无限水：frac 恒1（tankFrac() 接口保留恒返1·水源件退役后语义不变） */
  springs:{}, comps:[], arms:{}, pieceLvl:{},
  particles:[], jets:[], spills:[], puddles:[], ripples:[],
  pViol:0, snapDev:0, overMax:0, cappedConn:0, jointStepMax:0, /* R1a-T5：已连接端口端帽计数（恒0断言）+接口半径阶跃实测 */
  t:0, slow:false, flowNoise:false,
  net:[], edges:[], nodes:{},
  /* ---- D2 状态 ---- */
  probes:[], probeSeq:1,          /* 电子压强计多实例（≤PROBE_MAX） */
  dragGhost:{disp:0,target:0,press:0,pressT:0,mode:'none',sub:'',depthPx:0,levelY:null,areaF:1,rangeIdx:0}, /* R8a-T4(12-5)：托盘拖影实时读数态（每帧 updateProbes 尾针尖采样·松手 addProbe 续接） */
  density:RHO_WATER, densityTgt:RHO_WATER, /* ρ 连续过渡（禁跳变·锁⑭同源） */
  gasMode:false, fanLevel:0, fans:[], windOn:false, windT:0, windPitch:0, windNoiseWanted:false, /* R14a-T1(18-1)：windNoise 调用方向旗 */
  fanPrev:1,               /* R13a-T1(17-1)：吹风开关「上次档」记忆（送风开=fanLevel 0→fanPrev·任何非零档切换即更新） */
  flowK:1, flowKTgt:1,     /* R13a-T2(17-2)：流水三档系数（现值=斜坡·目标=分段钮单源 0.6/1/1.4） */
  derive:false, deriveT:0, deriveStep:0, deriveFade:1,
  velColor:true, partsOn:true,    /* 流速色阶/粒子层开关（E1-P10） */
  preset:'',                      /* ''=沙盒 / 'vessels'=异形对照（E1-P6） */
  vesselSnap:null,                /* T2(4-2)：进入对照容器前的沙盒快照（结构化深拷贝·恢复时还原） */
  /* ---- R1a-T2 深水槽覆盖场景（R9a-T2(13-2)：默认开启·沙盒=退出钮「管道拼接」/托盘 deep_tank 项再入·退出保沙盒状态不重置·不参与管网拼接） ---- */
  deep:{on:true, sp:{h:1,v:0,over:0,tPrev:1}, holes:[false,false,false], refill:false, jetOn:false, jetStr:0,
        shape:0, wheel:[0,0,0], acc:[0,0,0],
        geom:{mode:DEEP_DEF_GEOM.mode,topW:DEEP_DEF_GEOM.topW,botW:DEEP_DEF_GEOM.botW,stretch:DEEP_DEF_GEOM.stretch}}, /* R3a+R9a-T5(13-5)：shape=兼容映射索引·geom=形状参数单源（mode 0标准梯形族/1异形阶梯腔）·wheel=手轮开度动画0..1·acc=连续喷射发射累加器 */
};
S.atmPa=ATM_PA; /* R9a-T8(13-8)：大气压单源（面板滑杆 0..ATM_PA·探头空气读数=此值·深水背景渐暗同源·默认=标准大气压） */
S.jetLands=[]; /* R9a-T1(13-1)：jet 落地记录（探针案80：落点 x 距随孔深单调增·封顶300条） */
S.trayDrawn=0;S.deepLidDrawn=0;S.probeDragAlpha=null;S.jetDrawMaxY=0;S.deepStroke=null; /* R9a 绘制旗（案85/86/82：每帧 render 清零→drawTray 置1/顶盖段已删构造性恒0/拖影 alpha 现值）·R10a-T1(14-1)：股流绘制点最大y（renderDeep 每帧现算·案88）·R11a-T1(15-1)：槽体开放描边真值（案90） */
var RS={valveOpen:false,netPieces:0,waterIn:0,stateMain:'EMPTY',balanced:false,plugged:0,tankFrac:1,
  probeN:0,probeSub:false,probeDeep:false,density:RHO_WATER,vesselPreset:false,deriveOn:false,
  ventFlow:false,gasMode:false,fanLevel:0,fanRun:false,deepOn:false,deepHoles:0,deepRefilling:false,
  deepProbeIn:false,deepProbeM:0,shapeChanged:false,atmChanged:false}; /* R26a-T2：guide trigger 状态门新4字段（MRR 同步块单源现算·禁存像素） */
window.MRR={mode:'fluid',s1:RS}; /* 原地mutate禁重赋值（engine-core契约） */

/* ---------- 几何工具 ---------- */
function rotMir(p,rot,mirror){
  var x=mirror?-p.x:p.x, y=p.y;
  var a=(rot&3)*Math.PI/2, ca=Math.cos(a), sa=Math.sin(a);
  return {x:x*ca-y*sa, y:x*sa+y*ca};
}
function cellsRel(type,rot,mirror,bendR){
  var g=FLUID.geom(type,bendR);
  var cs=g.cells.map(function(c){ var q=rotMir({x:c[0],y:c[1]},rot,mirror); return [Math.round(q.x+100)-100,Math.round(q.y+100)-100]; });
  var mnx=Math.min.apply(null,cs.map(function(c){return c[0];}));
  var mny=Math.min.apply(null,cs.map(function(c){return c[1];}));
  var rel=cs.map(function(c){return [c[0]-mnx,c[1]-mny];});
  var sx=Math.max.apply(null,rel.map(function(c){return c[0];}))+1;
  var sy=Math.max.apply(null,rel.map(function(c){return c[1];}))+1;
  return {rel:rel,sx:sx,sy:sy};
}
function originOf(piece){
  var ci=cellsRel(piece.type,piece.rot,piece.mirror,piece.bendR);
  return {x:L.x0+(piece.col+ci.sx/2)*L.cell, y:L.y0+(piece.row+ci.sy/2)*L.cell};
}
function toWorld(piece,p){
  var q=rotMir(p,piece.rot,piece.mirror);
  var o=piece._o;
  return {x:o.x+q.x*L.cell, y:o.y+q.y*L.cell};
}
function portNormal(side,rot,mirror){
  var n={W:{x:-1,y:0},E:{x:1,y:0},N:{x:0,y:-1},S:{x:0,y:1}}[side]||{x:0,y:0};
  return rotMir(n,rot,mirror);
}
function nodeKey(wx,wy){ return Math.round(wx*2/L.cell)+','+Math.round(wy*2/L.cell); }

/* ---------- 重建世界几何+拓扑+连通分量+水量重分配+弹簧 ---------- */
function pieceCap(p){ /* 容积（格³）= Σ 2r·ds（世界采样px→格单位·含锥形过渡段） */
  var c=0;
  p._paths.forEach(function(s){ for(var i=1;i<s.length;i++){
    var dx=s[i].x-s[i-1].x, dy=s[i].y-s[i-1].y;
    c+=2*s[i].r*Math.sqrt(dx*dx+dy*dy);
  }});
  return c/(L.cell*L.cell);
}
/* R3a-T5 直径无关件：管族表（与 props-fluid PIPE_FAM 同口径·ends 生效范围） */
var PIPE_FAM={'pipe_straight':1,'pipe_straight_thin':1,'pipe_bend90':1,'pipe_tee':1,'pipe_funnel':1,'faucet_valve':1};
/* 端口基础半径单源：geom 已给显式 pt.r（漏斗N/细直管等），兜底=细档 RT_THIN·其余 RT（wide 特判已随 T5 删除） */
function portBaseR(type,pt){
  if(pt.r) return pt.r;
  return type==='pipe_straight_thin'?RT_THIN:RT;
}
function rebuild(){
  var i,j;
  /* 旧分量水量/容积（用于拓扑变化时按容积份额守恒重分配） */
  var oldVol={},oldCap={},oldPieceComp={},oldCompOf={};
  S.comps.forEach(function(c){ oldVol[c.id]=c.V; oldCap[c.id]=Math.max(1e-6,c.cap); oldCompOf[c.id]=c; });
  S.pieces.forEach(function(p){ if(p._comp!==undefined) oldPieceComp[p.uid]=p._comp; });

  /* R4a-T3 origin 解算（红线17：tap 挂靠件世界几何每次 rebuild 现算·禁像素缓存）：
   * ① 网格件 origin=originOf；② 宿主 tap 局部锚点→吸附基础中心线采样→世界点/节点键/法向＋孤儿 tap 剪枝；③ 挂靠件 origin=宿主 tap 世界点−旋转后连接口 */
  S.pieces.forEach(function(p){ if(!p.tap) p._o=originOf(p); });
  S.pieces.forEach(function(p){
    if(!p.taps||!p.taps.length) return;
    p.taps=p.taps.filter(function(t){ var b=byUid(t.branchUid); return b&&b.tap&&b.tap.host===p.uid&&b.tap.tid===t.id; });
    var g0=FLUID.geom(p.type,p.bendR);
    p.taps.forEach(function(t){
      var best=null,bd=1e9;
      g0.paths.forEach(function(s,pi){ s.forEach(function(q,si){
        var d=Math.hypot(q.x-t.lx,q.y-t.ly); if(d<bd){bd=d;best={pi:pi,si:si,x:q.x,y:q.y,r:q.r};} }); });
      t._d=best;
      var w=toWorld(p,{x:best.x,y:best.y});
      t._w=w; t.key=nodeKey(w.x,w.y);
      var nl=rotMir({x:t.nlx,y:t.nly},p.rot,p.mirror), nln=Math.hypot(nl.x,nl.y)||1;
      t._n={x:nl.x/nln,y:nl.y/nln};
    });
  });
  S.pieces.forEach(function(p){
    if(!p.tap) return;
    var h=byUid(p.tap.host), t=null;
    if(h&&h.taps) h.taps.forEach(function(q){ if(q.id===p.tap.tid) t=q; });
    if(!h||!t||!t._w){ p.tap=null; p._o=originOf(p); return; } /* 宿主/tap 失踪：退回普通网格件（col/row=最近同步值） */
    p.rot=(h.rot+p.tap.relRot)&3;
    var g=FLUID.geom(p.type,p.bendR);
    var cp=g.ports[Math.min(p.tap.connPort,g.ports.length-1)];
    var q=rotMir(cp,p.rot,p.mirror);
    p._o={x:t._w.x-q.x*L.cell, y:t._w.y-q.y*L.cell};
  });
  /* tap 挂靠件 col/row 同步（近似格位·供 occupied/hitPiece 粗判；真实 origin=p._o） */
  S.pieces.forEach(function(p){ if(p.tap&&p._o){ var ci=cellsRel(p.type,p.rot,p.mirror,p.bendR);
    p.col=Math.round((p._o.x-L.x0)/L.cell-ci.sx/2); p.row=Math.round((p._o.y-L.y0)/L.cell-ci.sy/2); } });

  /* 件世界几何·第一遍（基础几何建端口邻接表：位置恒在格边中点·ends 不改位置只改半径；R4a-T3：宿主 tap 伪端口 side='T'+id 一并入表→jointR/_open/贯通自然生效） */
  var basePorts={}, nodePortsA={};
  S.pieces.forEach(function(p){
    var g0=FLUID.geom(p.type,p.bendR);
    basePorts[p.uid]=g0.ports.map(function(pt){
      var w=toWorld(p,pt);
      return {key:nodeKey(w.x,w.y),side:pt.side,wide:!!pt.wide,r:portBaseR(p.type,pt),uid:p.uid};
    });
    (p.taps||[]).forEach(function(t){
      basePorts[p.uid].push({key:t.key,side:'T'+t.id,r:t._d.r,uid:p.uid,isTap:t});
    });
    basePorts[p.uid].forEach(function(bp){ (nodePortsA[bp.key]=nodePortsA[bp.key]||[]).push(bp); });
  });
  /* R3a-T5 直径无关对接：共享节点 jointR=参与者基础半径最大值；锥形过渡只画在基础半径较小一侧
   *（较大侧保原径）→ 接口半径阶跃恒0（案㉘/㊲）且窄段提速保留（锁：中段半径=各自基础值）
   * 排除：漏斗S口（恒 RT_THIN 固定） */
  var endsOf={}, cappedConn=0;
  Object.keys(nodePortsA).forEach(function(k){
    var arr=nodePortsA[k];
    if(arr.length<2) return;
    var fam=arr.filter(function(bp){
      var pc=byUid(bp.uid);
      return pc&&PIPE_FAM[pc.type]&&!(pc.type==='pipe_funnel'&&bp.side==='S');
    });
    /* R3aF 例外②修复：漏斗S口（恒 RT_THIN 固定·不入 fam）所在节点——邻件向下锥化到 RT_THIN，
     * 否则接口阶跃 0.07 违反 T5 自身契约「jointMaxStep=0（案⑱/㊲）」；窄段提速不受影响（中段=各自基础值） */
    var thinS=arr.some(function(bp){ var pc=byUid(bp.uid); return pc&&pc.type==='pipe_funnel'&&bp.side==='S'; });
    if(thinS){
      fam.forEach(function(bp){
        if(Math.abs(bp.r-RT_THIN)<1e-9) return;
        var e=(endsOf[bp.uid]=endsOf[bp.uid]||{});
        e[bp.side]={r:RT_THIN};
      });
      return;
    }
    if(fam.length<2) return;
    var jointR=0; fam.forEach(function(bp){ if(bp.r>jointR) jointR=bp.r; });
    fam.forEach(function(bp){
      if(bp.r>=jointR-1e-9) return; /* 等大/较大侧：保持原径 */
      var e=(endsOf[bp.uid]=endsOf[bp.uid]||{});
      e[bp.side]={r:jointR}; /* ends 大写边键（W/E/N/S 局部系·旋转由画布变换承载·锁⑬） */
    });
  });

  /* 件世界几何·第二遍（带 ends 的最终几何＋接口贯通端帽开关单源 p._open·锁⑧ v4） */
  S.pieces.forEach(function(p){
    var ends=endsOf[p.uid]||null;
    p._ends=ends;
    var g=FLUID.geom(p.type,p.bendR,ends);
    p._ports=g.ports.map(function(pt,idx){
      var w=toWorld(p,pt);
      var bp=basePorts[p.uid][idx];
      return {x:w.x,y:w.y,side:pt.side,wide:!!pt.wide,r:portBaseR(p.type,pt)*L.cell,key:bp.key,
              nx:portNormal(pt.side,p.rot,p.mirror).x,ny:portNormal(pt.side,p.rot,p.mirror).y,uid:p.uid};
    });
    (p.taps||[]).forEach(function(t){ /* R4a-T3：tap 分支口=真实端口实例（半径随 jointR 对接匹配·法向=局部分支方向旋转现算） */
      var te=ends&&ends['T'+t.id];
      var tr2=(te&&te.r)?te.r:t._d.r;
      p._ports.push({x:t._w.x,y:t._w.y,side:'T'+t.id,wide:false,r:tr2*L.cell,key:t.key,
                     nx:t._n.x,ny:t._n.y,uid:p.uid,isTap:t});
    });
    p._paths=g.paths.map(function(s){
      return s.map(function(q){ var w=toWorld(p,q); return {x:w.x,y:w.y,r:q.r*L.cell,area:q.area}; });
    });
    p._cap=pieceCap(p);
    /* 端帽开关（单源）：连通节点(≥2端口)=已对接→不画端帽弧面；孤立口→画端帽。渲染层按此执行，探针⑬断言违规计数=0 */
    p._open={};
    basePorts[p.uid].forEach(function(bp){
      var conn=(nodePortsA[bp.key]||[]).length>1;
      p._open[bp.side]=!conn;
      if(conn&&p._open[bp.side]!==false) cappedConn++;
    });
  });
  S.cappedConn=cappedConn;
  /* R3a-T5 接口阶跃实测改用最终几何（含锥形 ends）：共享节点上邻件端口半径差 → 恒0 */
  var jStep=0, nodeR={};
  S.pieces.forEach(function(p){ p._ports.forEach(function(pt){
    (nodeR[pt.key]=nodeR[pt.key]||[]).push(pt.r/L.cell);
  }); });
  Object.keys(nodeR).forEach(function(k){ var a=nodeR[k];
    for(var x=0;x<a.length;x++)for(var y=x+1;y<a.length;y++){ var d=Math.abs(a[x]-a[y]); if(d>jStep) jStep=d; } });
  S.jointStepMax=jStep;

  /* 节点表：每个 port 实例登记；conducting 边表（三通中心=虚拟节点：支路在 (0,0) 交汇非管口） */
  S.nodes={}; S.edges=[];
  function regPort(port){ (S.nodes[port.key]=S.nodes[port.key]||{x:port.x,y:port.y,ports:[],edges:[]}).ports.push(port); }
  S.pieces.forEach(function(p){
    p._ports.forEach(regPort);
    /* R4a-T3 统一路径切分器：按「tap 切点＋三通虚拟中心」切边（无 tap 时=R3b 三半边/单链行为逐字保留） */
    function splitChain(samples,pi,ka,kb,cuts){
      cuts=cuts.slice().sort(function(a,b){return a.si-b.si;});
      var idxs=[0],keys=[ka];
      cuts.forEach(function(c){ if(c.si>0&&c.si<samples.length-1){ idxs.push(c.si); keys.push(c.key); } });
      idxs.push(samples.length-1); keys.push(kb);
      var totalArc=0,i;
      for(i=1;i<samples.length;i++) totalArc+=Math.hypot(samples[i].x-samples[i-1].x,samples[i].y-samples[i-1].y);
      for(i=0;i<keys.length-1;i++){
        var seg=samples.slice(idxs[i],idxs[i+1]+1);
        var arc=0; for(var j2=1;j2<seg.length;j2++) arc+=Math.hypot(seg[j2].x-seg[j2-1].x,seg[j2].y-seg[j2-1].y);
        var e={uid:p.uid,pi:pi,samples:seg,a:keys[i],b:keys[i+1],
               len:p._cap*(totalArc>1e-9?arc/totalArc:1/Math.max(1,keys.length-1)),conduct:true};
        S.edges.push(e); S.nodes[e.a].edges.push(S.edges.length-1); S.nodes[e.b].edges.push(S.edges.length-1);
      }
    }
    var gp=p._ports.filter(function(q){return !q.isTap;}); /* 几何端口（tap 伪端口不入链端） */
    p._paths.forEach(function(samples,pi){
      var cuts=[];
      (p.taps||[]).forEach(function(t){ if(t._d.pi===pi) cuts.push({si:t._d.si,key:t.key}); });
      if(p.type==='pipe_tee'){
        /* 三通拓扑=三半边：W↔中心、中心↔E、中心↔S（支路必须在中心节点汇入主管，否则分支孤立） */
        var cw=toWorld(p,{x:0,y:0}), ck=nodeKey(cw.x,cw.y);
        if(pi===0){
          if(!S.nodes[ck]) S.nodes[ck]={x:cw.x,y:cw.y,ports:[{x:cw.x,y:cw.y,key:ck,virtual:true,uid:p.uid,nx:0,ny:0}],edges:[]};
          var m=0,best=1e9;
          samples.forEach(function(s,i){ var d=Math.abs(s.x-cw.x)+Math.abs(s.y-cw.y); if(d<best){best=d;m=i;} });
          cuts.push({si:m,key:ck});
          splitChain(samples,pi,gp[0].key,gp[1].key,cuts);
        }else{
          splitChain(samples,pi,ck,gp[2].key,cuts);
        }
      }else{
        splitChain(samples,pi,gp[0].key,gp[gp.length-1].key,cuts);
      }
    });
  });
  /* R3a-T6：水源-水龙头对接检测已删（水源本体=阀·出水口直连管网） */

  /* flood-fill 连通分量（沿 conducting 边；水箱不参与） */
  var seenN={},comps=[];
  S.edges.forEach(function(e,ei){
    if(!e.conduct||e._c!==undefined) return;
    var stack=[ei],nodes={},edges=[];
    e._c=comps.length;
    while(stack.length){
      var ci2=stack.pop(), ed=S.edges[ci2];
      if(ed._c!==undefined&&ed._c!==comps.length){ /* 已属他分量：合并（不应发生于BFS） */ }
      ed._c=comps.length; edges.push(ci2);
      [ed.a,ed.b].forEach(function(nk){
        if(nodes[nk])return; nodes[nk]=1;
        S.nodes[nk].edges.forEach(function(ei2){
          var e2=S.edges[ei2];
          if(e2.conduct&&e2._c===undefined) { e2._c=comps.length; stack.push(ei2); }
        });
      });
    }
    comps.push({nodes:nodes,edges:edges});
  });
  S.edges.forEach(function(e){ delete e._c; });

  /* 分量物化：id=最小uid（跨拓扑稳定→弹簧持久）；水量按容积份额守恒重分配 */
  var newComps=[];
  comps.forEach(function(c){
    var uids={},cap=0;
    c.edges.forEach(function(ei){ var p=byUid(S.edges[ei].uid); if(!uids[p.uid]){uids[p.uid]=1;cap+=p._cap;} });
    var id=Math.min.apply(null,Object.keys(uids).map(Number));
    /* 水量继承：Σ 旧分量V × 共享容积/旧分量容积 */
    var V=0, fromOld={};
    Object.keys(uids).forEach(function(u){ var oc=oldPieceComp[u]; if(oc!==undefined&&oldVol[oc]!==undefined){ fromOld[oc]=1; } });
    Object.keys(fromOld).forEach(function(oc){
      var shared=0; Object.keys(uids).forEach(function(u){ if(oldPieceComp[u]==oc) shared+=byUid(Number(u))._cap; });
      V+=oldVol[oc]*(shared/oldCap[oc]);
    });
    var comp={id:id,V:V,cap:cap,edges:c.edges.map(function(ei){return S.edges[ei];}),nodes:c.nodes,
              state:'EMPTY',flowT:0,openPorts:[],route:null,routeDirty:true,inflowNode:null};
    newComps.push(comp);
    Object.keys(uids).forEach(function(u){ byUid(Number(u))._comp=id; });
  });
  S.pieces.forEach(function(p){ if(newComps.every(function(c){return c.id!==p._comp;})) delete p._comp; });

  /* 管塞冻结臂（先于开口登记：臂上开口不参与出流/液面差）：BFS 至首个 deg>2 汇点；臂边退出解算，水量冻结 */
  var oldArms=S.arms;
  S.arms={};
  S.plugs.forEach(function(pl){
    var nk=pl.key, nd=S.nodes[nk]; if(!nd) return;
    /* 找含此节点的分量 */
    var comp=null;
    newComps.forEach(function(c){ if(c.nodes[nk]) comp=c; });
    var arm={key:pl.key,edges:[],nodes:{},whole:false,comp:comp?comp.id:null,h:oldArms[nk]?oldArms[nk].h:null};
    var deg={};
    comp&&comp.edges.forEach(function(e){ deg[e.a]=(deg[e.a]||0)+1; deg[e.b]=(deg[e.b]||0)+1; });
    var stack=nd.edges.filter(function(ei){ var e=S.edges[ei]; return e.conduct&&comp&&comp.edges.indexOf(e)>=0; }).slice();
    var seenE={};
    arm.nodes[nk]=1;
    while(stack.length){
      var ei=stack.pop(), e=S.edges[ei];
      if(seenE[ei])continue; seenE[ei]=1;
      if(e.conduct===false)continue;
      arm.edges.push(e);
      [e.a,e.b].forEach(function(k){
        arm.nodes[k]=1;
        if((deg[k]||0)>2){ return; } /* 汇点：停止扩展（臂边界） */
        S.nodes[k].edges.forEach(function(ei2){
          var e2=S.edges[ei2];
          if(e2.conduct&&!seenE[ei2]&&comp&&comp.edges.indexOf(e2)>=0) stack.push(ei2);
        });
      });
    }
    if(comp&&arm.edges.length===comp.edges.length) arm.whole=true; /* 无汇点：整分量封闭冻结 */
    S.arms[nk]=arm;
  });
  /* D2-T3 风机维护：节点消失即拆除；口坐标随件重建刷新；标记所属分量（气体模式风路源） */
  S.fans=S.fans.filter(function(f){ return !!S.nodes[f.key]; });
  S.fans.forEach(function(f){
    var nd=S.nodes[f.key];
    if(nd&&nd.ports.length){ var pr=nd.ports[0]; f.x=pr.x;f.y=pr.y;f.nx=pr.nx;f.ny=pr.ny; }
  });
  newComps.forEach(function(c){ c.fanKey=null; });
  S.fans.forEach(function(f){ newComps.forEach(function(c){ if(c.nodes[f.key]) c.fanKey=f.key; }); });
  /* 开口登记（节点上仅一个 port 实例且无管塞/风机；虚拟节点/冻结臂上的口除外） */
  newComps.forEach(function(comp){
    var armEdgeSet={};
    Object.keys(S.arms).forEach(function(k){ var a=S.arms[k]; if(a.comp===comp.id) a.edges.forEach(function(e){ armEdgeSet[e.a+'|'+e.b]=1; }); });
    Object.keys(comp.nodes).forEach(function(nk){
      var nd=S.nodes[nk];
      if(nd.ports.length===1){
        var pr=nd.ports[0];
        if(pr.virtual)return;
        var onArmEdge=comp.edges.some(function(e){ return (e.a===nk||e.b===nk)&&armEdgeSet[e.a+'|'+e.b]; });
        if(!onArmEdge&&!plugAt(nk)&&!fanAt(nk)&&comp.edges.some(function(e){return e.uid===pr.uid;})) comp.openPorts.push(pr);
      }
    });
  });
  /* 水箱出口若未接管：视为开放（射流用），不入分量 */
  /* 件→液面来源映射 */
  S.pieceLvl={};
  newComps.forEach(function(c){ c.edges.forEach(function(e){ if(S.pieceLvl[e.uid]===undefined) S.pieceLvl[e.uid]={k:'comp',id:c.id}; }); });
  Object.keys(S.arms).forEach(function(k){ var a=S.arms[k];
    a.edges.forEach(function(e){ if(a.h!==null) S.pieceLvl[e.uid]={k:'arm',key:k}; }); });

  /* 弹簧持久（同 id 复用；新分量以解算初值起振——构造初值非动画赋值） */
  var keep={};
  newComps.forEach(function(c){
    var sp=S.springs[c.id];
    if(!sp){ var h0=c.cap>1e-9?volSolve(c.V,c):null; sp=S.springs[c.id]={h:h0===null?0:h0,v:0,over:0}; }
    keep[c.id]=sp; c.sp=sp;
  });
  Object.keys(S.springs).forEach(function(k){ if(!keep[k]) delete S.springs[k]; });

  /* 吸附偏差实测（接口同节点=偏差恒0，实测连接点对距离供探针） */
  var dev=0;
  Object.keys(S.nodes).forEach(function(k){ var nd=S.nodes[k];
    for(var a=0;a<nd.ports.length;a++)for(var b=a+1;b<nd.ports.length;b++){
      var d=Math.hypot(nd.ports[a].x-nd.ports[b].x,nd.ports[a].y-nd.ports[b].y);
      if(d>dev)dev=d;
    }});
  S.snapDev=dev;
  S.comps=newComps;
  compById={}; newComps.forEach(function(c){compById[c.id]=c;});
}
var compById={};
function byUid(u){ for(var i=0;i<S.pieces.length;i++) if(S.pieces[i].uid===u) return S.pieces[i]; return null; }
function plugAt(nk){ for(var i=0;i<S.plugs.length;i++) if(S.plugs[i].key===nk) return S.plugs[i]; return null; }
function fanAt(nk){ for(var i=0;i<S.fans.length;i++) if(S.fans[i].key===nk) return S.fans[i]; return null; }
function probeByUid(u){ for(var i=0;i<S.probes.length;i++) if(S.probes[i].uid===u) return S.probes[i]; return null; }
function compOfUid(u){ var p=byUid(u); return p&&p._comp!==undefined?compById[p._comp]:null; }

/* ---------- 液面解算（体积守恒·二分）：V(h) 随 h（世界y·y向下）单调减 ---------- */
function edgesOf(comp,excludeArms){
  var ex={};
  if(excludeArms) Object.keys(S.arms).forEach(function(k){ var a=S.arms[k]; if(a.comp===comp.id) a.edges.forEach(function(e){ex[S.edges.indexOf(e)]=1;}); });
  return comp.edges.filter(function(e){return !ex[S.edges.indexOf(e)];});
}
function volAtLevel(h,edges){ /* 水面y=h 时 edges 内水体体积（格³） */
  var V=0;
  edges.forEach(function(e){
    var s=e.samples;
    for(var i=1;i<s.length;i++){
      var ys=(s[i].y+s[i-1].y)/2/L.cell, r=(s[i].r+s[i-1].r)/2/L.cell;
      var ds=Math.hypot(s[i].x-s[i-1].x,s[i].y-s[i-1].y)/L.cell;
      var f=Math.max(0,Math.min(1,(ys+r-h/L.cell)/(2*r))); /* y向下：ys+r>h 侧为水下 */
      V+=f*2*r*ds;
    }
  });
  return V;
}
function compBounds(edges){
  var ymin=1e9,ymax=-1e9;
  edges.forEach(function(e){e.samples.forEach(function(s){ ymin=Math.min(ymin,s.y-s.r); ymax=Math.max(ymax,s.y+s.r); });});
  return {ymin:ymin,ymax:ymax};
}
function volSolve(V,comp){
  var edges=edgesOf(comp,true);
  if(!edges.length||comp.cap<=1e-9) return null;
  var b=compBounds(edges);
  if(V<=1e-6) return b.ymax+0.5*L.cell; /* 空：水面悬在件底下方（不可见·y向下） */
  /* R14a-T2①(18-2) 满溢顶连续隆起（旧硬钳 b.ymin−0.5cell 直返已删）：超出体积归一 ex=(V−Vtop)/cap→bump=0.5cell×ex/(ex+1)
   * 连续单调渐近 0.5cell 封顶——V 越 Vtop 时目标水位零跳变（切换点不连续=溢流态极限环晃根因·消除）；空态/二分求解零改 */
  var Vtop=volAtLevel(b.ymin,edges);
  if(V>=Vtop){
    var ex=(V-Vtop)/Math.max(1e-9,comp.cap);
    return b.ymin-0.5*L.cell*(ex/(ex+1));
  }
  var lo=b.ymin-0.2*L.cell, hi=b.ymax+0.2*L.cell;
  for(var i=0;i<42;i++){
    var mid=(lo+hi)/2;
    if(volAtLevel(mid,edges)>V) lo=mid; else hi=mid; /* V(h)递减 */
  }
  return (lo+hi)/2;
}

/* ---------- 弹簧积分（丝滑锁⑭：一切液面变化经此·过冲计数） ---------- */
function stepSpring(sp,tgt,dt,lim){ /* R12a-T2①(16-2) lim 可选限速档{vmax,zeta}：满溢顶切换点/注水中大目标追逐→临界阻尼+v钳（显示水面平滑逼近管口禁冲高尖峰·过冲计数断言口径保持） */
  if(tgt===null||!isFinite(tgt))return;
  /* 移动目标（持续进出水）＝新整定回合：过冲计数清零重计，只对静止目标收敛过程计过冲（≤2 断言口径） */
  if(sp.tPrev!==undefined&&Math.abs(tgt-sp.tPrev)>0.01*L.cell) sp.over=0;
  sp.tPrev=tgt;
  var zeta=(lim&&lim.zeta!==undefined)?lim.zeta:ZETA;
  var a=OMEGA*OMEGA*(tgt-sp.h)-2*zeta*OMEGA*sp.v;
  sp.v+=a*dt;
  if(lim&&lim.vmax!==undefined){ if(sp.v>lim.vmax)sp.v=lim.vmax; else if(sp.v<-lim.vmax)sp.v=-lim.vmax; }
  var prev=sp.h;
  sp.h+=sp.v*dt;
  var e=sp.h-tgt, pe=prev-tgt;
  if(pe*e<0&&Math.abs(pe)>0.006*L.cell){ sp.over++; if(sp.over>S.overMax)S.overMax=sp.over; }
  if(Math.abs(e)<0.0015*L.cell&&Math.abs(sp.v)<0.02*L.cell){ sp.h=tgt; sp.v=0; }
}
/* R12a-T2①(16-2) 满溢顶单源：volSolve 满溢顶返回式=b.ymin−0.5cell 同口径现算（切换点限速判定同源·__probe.fullTopY 暴露） */
function volSolveFullTop(comp){
  var edges=edgesOf(comp,true);
  if(!edges.length||comp.cap<=1e-9) return null;
  return compBounds(edges).ymin-0.5*L.cell;
}
/* R12a-T2②(16-2) 冻结连续收敛（取代旧一帧钉 sp.h=tgt/sp.v=0）：指数滑 dt×10（≈0.3s 到体积水位）＋速率限 1.1cell/s（60fps 单帧≤0.02cell·锁⑭禁跳变）＋到位钉平（收敛口径与 stepSpring 同源） */
function convergeSpring(sp,tgt,dt){
  if(tgt===null||!isFinite(tgt))return;
  var e=tgt-sp.h;
  var step=e*Math.min(1,dt*10);
  var lim=1.1*L.cell*dt;
  if(step>lim)step=lim; else if(step<-lim)step=-lim;
  sp.h+=step;
  sp.v*=Math.max(0,1-dt*10);
  if(Math.abs(tgt-sp.h)<0.0015*L.cell&&Math.abs(sp.v)<0.02*L.cell){ sp.h=tgt; sp.v=0; }
}
/* R12a-T2③(16-2) 口沿即冻单源（__probe.rimFreezeInfo 同源）：拨杆中档＋回中斜坡尾(leverOpen/drainOpen>0 递减)＋水位高于最低敞口沿(h<rimY·y向下)＋V>0＋非全封闭
 * → 返回最低敞口沿 y（=冻结目标水位·满=平口沿语义）；否则 null=常规冻结路径（frozenOf 语义零改：松手冻住） */
function rimFreezeLevel(comp,h){
  if(S.gasMode) return null;
  if(S.lever!==0) return null;
  if(!(S.leverOpen>1e-4||S.drainOpen>1e-4)) return null;
  if(!(comp.V>0)||comp.wholeFrozen) return null;
  if(h===null||h===undefined) return null;
  var rim=null;
  comp.openPorts.forEach(function(p){ if(!rim||p.y>rim.y) rim=p; }); /* 最低敞口沿=y 最大（位置最低）开口 */
  if(!rim) return null;
  if(!(h<rim.y-1e-9)) return null; /* 水位未高于最低敞口沿：常规路径 */
  return rim.y;
}

/* R14a-T2②(18-2) 水面波纹活动度单源（__probe.waterActivityInfo 同源）：act=clamp01(|sp.v|/(0.15cell)＋(Qin+Qout)/Q_FILL×0.5＋jets活跃×0.3)
 * ——波纹振幅挂真实水活动（弹簧速率＋进出流吞吐＋喷射）：收敛/静止 act→0 液面平；流动中留淡纹理。actIn/actOut 由 stepSim 每帧存分量（水量零改·纯视觉层） */
function waterActivity(comp){
  if(!comp) return 0;
  var cell=L.cell;
  var vTerm=comp.sp?Math.abs(comp.sp.v)/(0.15*cell):0;
  var qTerm=((comp.actIn||0)+(comp.actOut||0))/Q_FILL*0.5;
  var jTerm=(!S.deep.on&&S.jets.length>0)?0.3:0;
  return Math.max(0,Math.min(1,vTerm+qTerm+jTerm));
}
/* R14a-T2②(18-2) 深水槽面波活动度（同口径·h 为 0..1 分数→速率项按槽高 H 折算格/s）：弹簧|v|＋回满进水×0.5＋深水 jets×0.3 */
function waterActivityDeep(){
  var dg=deepGeom(), H=dg.bottom-dg.top, dsp=S.deep.sp;
  var vTerm=Math.abs(dsp.v||0)*H/(0.15*L.cell);
  var jTerm=0;
  S.jets.forEach(function(j){ if(j.tag&&j.tag.indexOf('deep')===0) jTerm=0.3; });
  var inTerm=S.deep.refill?0.5:0;
  return Math.max(0,Math.min(1,vTerm+inTerm+jTerm));
}
/* R14a-T2②(18-2) 件级波纹系数：液面来源（comp/arm）→所属分量活动度（props-fluid opt.ripple 数值化传参单源） */
function pieceActivity(p){
  var src=S.pieceLvl[p.uid];
  if(!src) return 0;
  if(src.k==='comp'){ var c=compById[src.id]; return c?waterActivity(c):0; }
  if(src.k==='arm'){ var a=S.arms[src.key]; if(a){ var c2=compById[a.comp]; if(c2) return waterActivity(c2); } }
  return 0;
}

/* R4b-T2：分量进水节点=最左节点（x 最小·同 x 取 y 最小）→ 粒子左→右（取代旧水源 E 口口径） */
function leftmostNode(comp){
  var bk=null,bx=1e9,by=1e9;
  Object.keys(comp.nodes).forEach(function(k){ var n=S.nodes[k]; if(!n)return;
    if(n.x<bx-1e-9||(Math.abs(n.x-bx)<1e-9&&n.y<by)){ bx=n.x; by=n.y; bk=k; } });
  return bk;
}

/* ---------- 粒子路由（BFS 最短路·源=进水节点·汇=出水开口/最深点·R14a-T4(18-4)：气体=多汇分流） ---------- */
/* R14a-T4(18-4) 回溯拼接单源（气路多汇/液路单汇同构·方向 start→tgt·表达式与旧内联逐字一致） */
function chainRoute(start,tgt,prevN,prevE){
  if(prevN[tgt]===undefined) return null;
  var chain=[],nk2=tgt;
  while(nk2!==start){ var e2=prevE[nk2]; chain.unshift({e:e2,from:nk2===e2.b?e2.a:e2.b,to:nk2}); nk2=prevN[nk2]; }
  var pts=[];
  chain.forEach(function(seg){
    var s=seg.e.samples.slice();
    var dA=Math.hypot(s[0].x-S.nodes[seg.from].x,s[0].y-S.nodes[seg.from].y);
    var dB=Math.hypot(s[0].x-S.nodes[seg.to].x,s[0].y-S.nodes[seg.to].y);
    if(dA>dB) s.reverse();
    s.forEach(function(p){ if(!pts.length||Math.hypot(p.x-pts[pts.length-1].x,p.y-pts[pts.length-1].y)>1e-6) pts.push(p); });
  });
  if(pts.length<=1) return null;
  var cum=[0];
  for(var i=1;i<pts.length;i++) cum.push(cum[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));
  return {pts:pts,cum:cum,total:cum[cum.length-1]};
}
function buildRoute(comp){
  comp.route=null;
  comp.routes=null; /* R14a-T4(18-4)：多路数组（气路=每开放口一路＋权重·液路=单路退化 w=1） */
  var gasSrc=(S.gasMode&&comp.fanKey)?comp.fanKey:null; /* D2-T3：气体模式风路 源=风机口 */
  var src=comp.inflowNode;
  var outs=comp.openPorts.filter(function(p){ var h=comp.sp?comp.sp.h:null; return h!==null&&p.y>h; });
  if(!gasSrc&&!src&&!outs.length) return;
  /* 邻接：conducting 边 */
  var adj={};
  comp.edges.forEach(function(e){ if(!e.conduct)return; (adj[e.a]=adj[e.a]||[]).push(e); (adj[e.b]=adj[e.b]||[]).push(e); });
  var start=src;
  if(gasSrc) start=gasSrc;
  if(!start){ /* 排水模式：从最深采样点出发 */
    var best=null; comp.edges.forEach(function(e){e.samples.forEach(function(s){ if(!best||s.y>best.y)best=s; });});
    if(!best)return;
    var bk=null,bd=1e9;
    Object.keys(comp.nodes).forEach(function(k){ var d=Math.hypot(S.nodes[k].x-best.x,S.nodes[k].y-best.y); if(d<bd){bd=d;bk=k;} });
    start=bk;
  }
  if(!start||!adj[start]) { comp.routeDirty=false; return; }
  if(src) outs=outs.filter(function(p){ return p.key!==start; }); /* R4b-T2(8-6)：进水节点自身不得为汇（tgt===start→无路由→粒子全灭）；滤空则落最深点兜底 */
  /* 目标节点：气体=全部开放口多汇分流（R14a-T4(18-4)·封闭网兜底=最远端点单路）；液体=出水开口优先；否则最深端点 */
  var tgt=null;
  if(gasSrc){
    /* R14a-T4(18-4) 气路多汇分流：outs=全部开放口（除 start）·全图 BFS 一次→每口回溯最短路·权重 w=1/(1+pathLen/cell) 归一·
     * 主路=权重最大者（comp.route=旧单路口径承载·绘制/探针兼容）；单口管网退化单路（w=1·旧案零影响）；
     * 全部口不可达→旧封闭网兜底=距风机最远端点单路（口径零改） */
    var gPrevE={},gPrevN={},gq=[start]; gPrevN[start]=start;
    while(gq.length){
      var gnk=gq.shift();
      (adj[gnk]||[]).forEach(function(e){
        var other=e.a===gnk?e.b:e.a;
        if(gPrevN[other]===undefined){ gPrevN[other]=gnk; gPrevE[other]=e; gq.push(other); }
      });
    }
    var mroutes=[],seenTgt={};
    comp.openPorts.forEach(function(p){
      if(p.key===start||seenTgt[p.key]) return; seenTgt[p.key]=1;
      var rt=chainRoute(start,p.key,gPrevN,gPrevE);
      if(rt) mroutes.push({port:{x:p.x,y:p.y,key:p.key},route:rt,w:0});
    });
    if(mroutes.length){
      var wsum=0;
      mroutes.forEach(function(r){ r.w=1/(1+r.route.total/L.cell); wsum+=r.w; });
      mroutes.forEach(function(r){ r.w/=wsum; });
      mroutes.sort(function(a,b){ return b.w-a.w; });
      comp.routes=mroutes; comp.route=mroutes[0].route; comp.routeDirty=false;
      return;
    }
    var nd0=S.nodes[start];
    var far=null; comp.edges.forEach(function(e){e.samples.forEach(function(s){ var d2=Math.hypot(s.x-nd0.x,s.y-nd0.y); if(!far||d2>far.d)far={s:s,d:d2}; });});
    if(far){ var bk3=null,bd3=1e9;
      Object.keys(comp.nodes).forEach(function(k){ var d3=Math.hypot(S.nodes[k].x-far.s.x,S.nodes[k].y-far.s.y); if(d3<bd3){bd3=d3;bk3=k;} });
      tgt=bk3; }
  }
  else if(outs.length){ var bo=null; /* R4b-T2(8-6)：同高开口取更靠右者为汇（进水节点＝最左节点→粒子左→右流向确定） */
    outs.forEach(function(p){ if(!bo){bo=p;return;} if(p.y>bo.y+1e-9||(Math.abs(p.y-bo.y)<=1e-9&&p.x>bo.x)) bo=p; }); tgt=bo.key; }
  else{
    var deep=null; comp.edges.forEach(function(e){e.samples.forEach(function(s){ if(!deep||s.y>deep.y)deep=s; });});
    if(deep){ var bk2=null,bd2=1e9;
      Object.keys(comp.nodes).forEach(function(k){ if(k===start)return; /* R4b：同上·汇≠源 */
        var d=Math.hypot(S.nodes[k].x-deep.x,S.nodes[k].y-deep.y); if(d<bd2){bd2=d;bk2=k;} });
      tgt=bk2; }
  }
  if(!tgt||tgt===start){ comp.routeDirty=false; return; }
  /* BFS（液体/兜底单汇：早退于 tgt·旧口径零改） */
  var prevE={},prevN={},q=[start]; prevN[start]=start;
  while(q.length){
    var nk=q.shift();
    if(nk===tgt)break;
    (adj[nk]||[]).forEach(function(e){
      var other=e.a===nk?e.b:e.a;
      if(prevN[other]===undefined){ prevN[other]=nk; prevE[other]=e; q.push(other); }
    });
  }
  /* R14a-T4(18-4)：拼接经 chainRoute 单源·液路=单路退化数组（w=1） */
  var rt0=chainRoute(start,tgt,prevN,prevE);
  if(rt0){ comp.route=rt0; comp.routes=[{port:null,route:rt0,w:1}]; }
  comp.routeDirty=false;
}
/* R14a-T4(18-4)：粒子所属路由单源——gas 且多路=routes[ri]（钳界防路由重建后 ri 越界）·液体/单路=comp.route */
function routeOfParticle(comp,pt){
  if(pt.gas&&comp.routes&&comp.routes.length){
    var r=comp.routes[Math.max(0,Math.min(pt.ri||0,comp.routes.length-1))];
    if(r&&r.route) return r.route;
  }
  return comp.route;
}
function routePos(route,s){
  var cum=route.cum,pts=route.pts;
  if(s<=0)return {p:pts[0],i:0};
  if(s>=route.total)return {p:pts[pts.length-1],i:pts.length-2};
  var lo=0,hi=cum.length-1;
  while(lo<hi-1){var m=(lo+hi)>>1; if(cum[m]<=s)lo=m;else hi=m;}
  var t=(s-cum[lo])/Math.max(1e-6,cum[hi]-cum[lo]);
  return {p:{x:pts[lo].x+(pts[hi].x-pts[lo].x)*t,y:pts[lo].y+(pts[hi].y-pts[lo].y)*t,r:pts[lo].r+(pts[hi].r-pts[lo].r)*t,area:pts[lo].area+(pts[hi].area-pts[lo].area)*t},i:lo,
          tx:pts[hi].x-pts[lo].x,ty:pts[hi].y-pts[lo].y};
}

/* ---------- 仿真步 ---------- */
/* R8a-T7(12-8) 冻结判定单源（探针72 __probe.frozenInfo() 同源）：lever∉{-1,1,2}（非注水/流水/放水档）＋无淹没开放口（outs=0·严格 p.y>h 无 ≥ 误判）＋V>0 → frozen；
 * 风机抽气（gasMode）刻意抽走不冻结；注水期过冲不管（Q_FILL 零改）；frozen 效果=V 钉死（跳过全部减量项）＋显示连续收敛到目标（R12a-T2②：convergeSpring 取代一帧钉·松手冻住语义保留） */
function frozenOf(comp,h){
  if(S.gasMode) return false;
  if(S.lever===-1||S.lever===1||S.lever===2) return false;
  if(!(comp.V>0)) return false;
  if(h===null||h===undefined) return false;
  for(var i=0;i<comp.openPorts.length;i++){ if(comp.openPorts[i].y>h) return false; }
  return true;
}
function stepSim(dtRaw){
  var dt=dtRaw*(S.slow?SLOWMO:1);
  S.t+=dt;
  var cell=L.cell;
  /* D2：ρ 连续过渡（禁跳变·锁⑭同源）＋推导层步进钟＋风机叶轮转角 */
  S.density+=(S.densityTgt-S.density)*Math.min(1,dtRaw*4);
  /* R13a-T2(17-2)：流水三档系数斜坡（0.3s 全量程·锁⑭精神连续禁跳变·dt 同 leverOpen 斜坡口径=慢放同缩） */
  S.flowK+=Math.max(-dt*FLOWK_RATE,Math.min(dt*FLOWK_RATE,S.flowKTgt-S.flowK));
  if(Math.abs(S.flowKTgt-S.flowK)<1e-4) S.flowK=S.flowKTgt;
  if(S.derive){ S.deriveT+=dtRaw; S.deriveStep=Math.floor(S.deriveT/DERIVE_STEP_T)%4; }
  S.fans.forEach(function(f){ f.spin=(f.spin||0)+dt*(0.7+13*S.fanLevel/3)*(S.gasMode?1:0.3); });
  /* 水箱弹簧（frac 0..1 同参阻尼·R1a 无限水语义保留） */
  stepSpring2(S.tank,dt);
  S.tank.frac=Math.max(0,Math.min(1,S.tank.h));
  /* R4b-T2(8-6) 拨杆开度斜坡：注水档(-1/1)→目标开度1；中位/下档→0。连续过渡（锁⑭·禁直赋跳变）
   * R6a-T5(10-6)：放水档(2)独立斜坡 drainOpen（只有下档→1·注水/中位→0——换档瞬间 openEff 不会残留误注水） */
  var openTarget=(S.lever===-1||S.lever===1)?1:0;
  S.leverOpen+=Math.max(-dt*4,Math.min(dt*4,openTarget-S.leverOpen));
  var openEff=S.leverOpen;
  var drainTarget=(S.lever===2)?1:0;
  S.drainOpen+=Math.max(-dt*4,Math.min(dt*4,drainTarget-S.drainOpen)); /* R8a-T3(12-4)：效率中间对象已删·放水直用 S.drainOpen（坡道保留·锁⑭） */

  /* 注水（R4b-T2）：拨杆开→全部非冻结管网连通分量直接进水（不再依赖水源件 E 口节点）；
   * 开多久进多少水（v3②·Q_FILL 沿用·五态入口零改）；进水节点=分量最左节点＝粒子左→右；封闭网既有保护保留 */
  var inflowSet={}, Q=0;
  var flowAny=false; /* R15a-T2(19-2)：门外提升声明（尾段 wantNoise 共用·门内沙盒段置位） */
  if(!S.deep.on){ /* R15a-T2(19-2) 进深水=终止沙盒实验：沙盒段整段跳过——comps 物理/弹簧/出流/粒子路由/外淌全冻结（水量保留不蒸发·V/h 恒值），leverOpen/drainOpen 斜坡在门外续跑归零（enterDeep leverSet(0)=断进出流）；深水 jets/ripples 推进与深水槽仿真段不门控 */
  /* R12a-T2③(16-2) 口沿即冻预判（rimFreezeLevel 单源·用上一步 h·同帧内进水抑制与逐分量分支一致） */
  S.comps.forEach(function(c){ c._rim=rimFreezeLevel(c,c.h); });
  if(!S.gasMode&&openEff>0.02){
    Q=Q_FILL*S.flowK*openEff; /* R13a-T2(17-2)：注水块 Q=Q_FILL×flowK×openEff（低0.6/中1/高1.4·粒子生成率/vBase 经 Q/Q_FILL 现算随档=粒子/水柱速度随 flowK） */
    var dq=Q*dt;
    S.comps.forEach(function(c){
      if(c.wholeFrozen) return; /* 封闭网：不再注入 */
      if(typeof c._rim==='number') return; /* R12a-T2③：口沿即冻分量不再进水（无进水·V 单调不增·案98） */
      c.V+=dq; inflowSet[c.id]=1; c.inflowNode=leftmostNode(c);
    });
  }

  /* 每分量：解算+弹簧+出流+状态机（R15a-T2(19-2)：flowAny 已门外声明） */
  S.comps.forEach(function(comp){
    var sp=comp.sp; if(!sp)return;
    var armKeys=Object.keys(S.arms).filter(function(k){return S.arms[k].comp===comp.id;});
    var frozenV=0, wholeFrozen=false;
    armKeys.forEach(function(k){ var a=S.arms[k]; if(a.h!==null){ frozenV+=volAtLevel(a.h,a.edges); } if(a.whole) wholeFrozen=true; });
    comp.frozenV=frozenV; comp.wholeFrozen=wholeFrozen;
    if(S.gasMode&&comp.V>0){ comp.V*=Math.max(0,1-dt*1.8); if(comp.V<1e-4)comp.V=0; } /* 抽掉水：V 指数衰减→液面经弹簧连续下沉（E1-P9·禁跳变） */
    var Vfree=Math.max(0,comp.V-frozenV);
    /* R12a-T2③(16-2) 口沿即冻：斜坡尾 tgt=最低敞口沿水位（convergeSpring 连续收敛）＋V 连续收敛钳到口沿体积（排水尾在口沿收住不再多排·进水已抑制→V 单调不增·满=平口沿语义·锁⑭） */
    var rimY=(typeof comp._rim==='number')?comp._rim:null;
    var tgt;
    if(rimY!==null){
      tgt=rimY;
      convergeSpring(sp,tgt,dt);
      var Vrim=frozenV+volAtLevel(rimY,edgesOf(comp,true));
      comp.V+=(Vrim-comp.V)*Math.min(1,dt*10);
    }else{
      tgt=wholeFrozen?null:volSolve(Vfree,comp);
      /* R12a-T2①(16-2) 满溢顶切换点/注水中大目标追逐限速：sp.v 钳±1.2cell/s＋ζ临时=1（临界阻尼）→显示水面平滑逼近管口禁冲高尖峰 */
      if(tgt!==null){
        var ftY=volSolveFullTop(comp);
        var chase=(ftY!==null&&Math.abs(tgt-ftY)<1e-9)||(Math.abs(tgt-sp.h)>0.5*L.cell&&!!inflowSet[comp.id]);
        /* R15a-T1(19-1) 出流激活态水面=指数收敛（convergeSpring R12a 冻结收敛单源复用）：flowActive＝任一开放口 head>1e-6（Qout 同门槛单源）∨ state∈{FLOWING,OVERFLOW}（上帧态）
         * ——溢流/流水平衡态欠阻尼 ringing 退役（Qout(显示h) 反馈环随水面钉稳自熄）；静止注水/满溢顶chase/冻结/口沿即冻路径逐字保留 */
        var flowActive=(comp.state==='FLOWING'||comp.state==='OVERFLOW');
        if(!flowActive){ for(var fa=0;fa<comp.openPorts.length;fa++){ if((comp.openPorts[fa].y-sp.h)/cell>1e-6){ flowActive=true; break; } } }
        if(chase) stepSpring(sp,tgt,dt,{vmax:1.2*L.cell,zeta:1});
        else if(flowActive) convergeSpring(sp,tgt,dt);
        else stepSpring(sp,tgt,dt,null);
      }
    }
    var h=wholeFrozen?(armKeys.length&&S.arms[armKeys[0]].h!==null?S.arms[armKeys[0]].h:null):sp.h;
    comp.h=h;
    /* R8a-T7(12-8) 冻结单源 frozenOf：拨杆中档(非注水/非流水/非放水)＋无淹没开放口(outs=0·严格 p.y>h)＋V>0 → frozen
     * ——V 钉死（跳过全部减量项）·显示弹簧连续收敛到目标（R12a-T2②(16-2)：convergeSpring≈0.3s 滑到体积水位·一帧钉已删·锁⑭禁跳变）；
     * 风机抽气(gasMode)不冻结（刻意抽走）·放水档不冻结；注水期过冲不管：Q_FILL 节流零改；口沿即冻(rimY)分量=冻结态（V 由收敛单源承载） */
    var frz=(rimY!==null)?true:frozenOf(comp,h);
    comp.frozen=frz;
    if(frz&&rimY===null&&tgt!==null) convergeSpring(sp,tgt,dt);

    /* 出流：被淹没的开口（port.y>h ⇔ 开口低于水面·y向下）
     * R12a-T1(16-1) 出流连续：死区 head>0.02→head>1e-6（√在0连续单调→平衡点稳定钉住·锯齿消除）；
     * spawnJet 视觉阈值保留 head>0.02（零头不喷粒子噪点·仅视觉·Qout 连续不受视觉阈值影响）；口沿即冻分量不走常规出流（V 收敛单源承载·排水尾在口沿收住） */
    var Qout=0;
    if(!wholeFrozen&&h!==null&&rimY===null) comp.openPorts.forEach(function(p){
      var head=(p.y-h)/cell;
      if(head>1e-6){
        var q=KO*Math.sqrt(head)*dt;
        Qout+=q;
        if(head>0.02) spawnJet(p.x,p.y,p.nx,p.ny,0.9+1.8*Math.sqrt(head),0.05); /* 视觉阈值（非出流门槛） */
      }
    });
    if(Qout>0){ comp.V=Math.max(0,comp.V-Qout); flowAny=true; }

    /* R8a-T3(12-4) 放水直减：淹没口效率中间对象已删——下档按住即 V-=DRAIN_K·drainOpen·dt（坡道保留·锁⑭），
     * 水位经弹簧连续下沉；spill 视觉不强求（有淹没开放口仍发射·概率随 T7 提 0.8 更醒目）；冻结分量不放水（T7 门控）；松手=弹回中档 drainOpen→0=停 */
    if(!S.gasMode&&S.drainOpen>0.02&&!frz&&comp.V>1e-5){
      comp.V=Math.max(0,comp.V-DRAIN_K*S.drainOpen*dt); flowAny=true;
      if(h!==null) comp.openPorts.forEach(function(p){
        if(p.y>h&&S.spills.length<SP_CAP&&randi(S.t*991+p.x)<0.8){
          S.spills.push({x:p.x+p.nx*(RT+WALL)*cell,y:p.y,vy:0.75*cell,seed:p.x,life:1});
          S.drainSpillTotal=(S.drainSpillTotal||0)+1; /* R8a-66适配：累计生成计数（在场数受 SP_CAP=140 封顶+life 衰减·旧「sc1>sc0 在场数增」近满时非单调偶发·累计口径单调强断言） */
        }
      });
    }

    /* 状态机五态（EMPTY/FILLING/FLOWING/HELD/OVERFLOW·连续过渡禁跳变） */
    var isInflow=!!(inflowSet[comp.id]&&Q>0); /* R4b-T2：多分量同时进水（拨杆驱动·不再单源 E 口） */
    var hasOut=Qout>0;
    comp.actIn=isInflow?Q:0; comp.actOut=dt>0?Qout/dt:0; /* R14a-T2②(18-2)：水活动度进出流吞吐每帧存分量（waterActivity 单源输入·纯视觉层） */
    var prev=comp.state;
    if(comp.V<1e-4&&!isInflow){ comp.state=(h===null&&comp.V<1e-4)?'EMPTY':'EMPTY'; comp.flowT=0; }
    else if(isInflow){
      comp.flowT+=dt;
      if(hasOut&&comp.flowT>OVERFLOW_DELAY) comp.state='OVERFLOW';
      else if(hasOut) comp.state='FLOWING';
      else comp.state='FILLING';
    }else{
      comp.flowT=0;
      comp.state=hasOut?'FLOWING':(wholeFrozen?'HELD':'HELD');
    }
    if(comp.state!==prev) comp.routeDirty=true;
    if(isInflow||hasOut) flowAny=true;

    /* 溢出：外壁下淌→落地水洼+波纹（R8a-T7(12-8)：更醒目——概率 0.35→0.8·初速加大·严格 head>0.02（=p.y>h+阈·无 ≥ 误判）·落地水洼保留） */
    if(comp.state==='OVERFLOW'){
      comp.openPorts.forEach(function(p){
        var head=(p.y-h)/cell;
        if(head>0.02&&S.spills.length<SP_CAP&&randi(S.t*997+p.x)<0.8){
          S.spills.push({x:p.x+p.nx*(RT+WALL)*cell,y:p.y,vy:0.75*cell,seed:p.x,life:1});
        }
      });
    }
    /* 流线粒子（物理锁⑩：贴中心线·窄处提速·出界=0） */
    if((isInflow||hasOut)&&comp.V>1e-3&&!wholeFrozen){
      if(comp.routeDirty||!comp.route) buildRoute(comp);
      if(comp.route){
        var rate=Math.min(90,26+50*Math.min(1,(isInflow?Q:Qout*10)/Q_FILL));
        comp._spawn=(comp._spawn||0)+rate*dt;
        while(comp._spawn>=1&&S.particles.length<P_CAP){
          comp._spawn-=1;
          S.particles.push({comp:comp.id,s:0,off:(randi(S.particles.length*7.7+S.t*13)-0.5)*1.2,seed:randi(S.t*31+S.particles.length),fade:1,v:0,rLast:RT*cell});
        }
      }
    }
    /* D2-T3 风粒子（气体模式：三档密度/速度单调·风路源=风机口）
     * R14a-T1(18-1)：发射门控增 fanLevel>0——风0=零风粒子（旧档0慢速低密漂移=放置即飘·随门控退役·与风声同闸）
     * R14a-T4(18-4)：多汇按权重分流——每路独立累加器 acc[i]+=wRate×w[i]×dt（确定性·Σw=1→总发射率=wRate 守恒）·粒子记 ri=所属路 */
    if(S.gasMode&&comp.fanKey&&S.fanLevel>0){
      if(comp.routeDirty||!comp.route) buildRoute(comp);
      if(comp.route){
        var wRate=WIND_RATE[S.fanLevel]||WIND_RATE[0];
        var rts=(comp.routes&&comp.routes.length)?comp.routes:[{route:comp.route,w:1}];
        if(!comp._wAcc||comp._wAcc.length!==rts.length) comp._wAcc=rts.map(function(){return 0;});
        if(!comp._wEmit||comp._wEmit.length!==rts.length) comp._wEmit=rts.map(function(){return 0;});
        for(var wri=0;wri<rts.length;wri++){
          comp._wAcc[wri]+=wRate*rts[wri].w*dt;
          while(comp._wAcc[wri]>=1&&S.particles.length<P_CAP){
            comp._wAcc[wri]-=1; comp._wEmit[wri]++;
            S.particles.push({comp:comp.id,gas:true,ri:wri,s:0,off:(randi(S.particles.length*5.3+S.t*17)-0.5)*1.3,seed:randi(S.t*29+S.particles.length),fade:1,v:0,rLast:RT*cell});
          }
        }
      }
    }
  });

  /* 粒子推进（s 沿路由弧长·速度=基速×截面系数(窄处提速·流量守恒定性)·连续禁跳帧；gas=风速档位基速） */
  var vBase=cell*(0.45+0.9*Math.min(1,Q/Q_FILL+0.35));
  var vWind=cell*(WIND_V[S.fanLevel]||WIND_V[0]);
  for(var i=S.particles.length-1;i>=0;i--){
    var pt=S.particles[i], comp=compById[pt.comp];
    if(!comp||!comp.route){ S.particles.splice(i,1); continue; }
    var route=routeOfParticle(comp,pt); /* R14a-T4(18-4)：gas 粒子走所属路 ri（多汇分流）·液体=comp.route 单路 */
    var pos=routePos(route,pt.s);
    var areaF=Math.min(3.2,Math.max(0.35,(pos.p.area||1)));
    pt.v=(pt.gas?vWind:vBase)*areaF;
    pt.rLast=pos.p.r||RT*cell;
    pt.s+=pt.v*dt;
    /* 出界校验（壁面约束：|off|·r ≤0.7r <0.8r 恒成立，越界即计数——蔡总点名=0） */
    var offPx=pt.off*0.7*(pos.p.r||RT*cell);
    if(Math.abs(offPx)>0.8*(pos.p.r||RT*cell)) S.pViol++;
    pt.fade=pt.s>route.total-cell*0.12?Math.max(0,(route.total-pt.s)/(cell*0.12)):1;
    if(pt.s>=route.total) S.particles.splice(i,1);
  }
  } /* R15a-T2(19-2) 沙盒段门控结束（下段 jets 推进含 tagged 深水 jets·不门控） */
  /* 射流（空气弹道·R9a-T1(13-1)：删 life 老死——落地(y>floorY：涟漪+小水洼留痕+落点记录)或 x 出屏才消·三股落点完整可比远近） */
  for(var j=S.jets.length-1;j>=0;j--){
    var jt=S.jets[j];
    jt.vy+=9.8*cell*dt*0.9; jt.x+=jt.vx*dt; jt.y+=jt.vy*dt;
    if(jt.y>L.floorY){
      addRipple(jt.x,L.floorY,0.5);
      var pudJ=null;
      S.puddles.forEach(function(p){ if(Math.abs(p.x-jt.x)<cell*0.9) pudJ=p; });
      if(!pudJ&&S.puddles.length<8){ pudJ={x:jt.x,r:cell*0.06,t0:S.t}; S.puddles.push(pudJ); }
      if(pudJ) pudJ.r=Math.min(cell*0.5,pudJ.r+cell*0.004);
      if(jt.tag){ if(S.jetLands.length>300)S.jetLands.shift(); S.jetLands.push({x:jt.x,y:L.floorY,hole:+jt.tag.slice(4)}); }
      S.jets.splice(j,1); continue;
    }
    if(jt.x<-cell*0.5||jt.x>L.W+cell*0.5) S.jets.splice(j,1);
  }
  /* 外淌（贴壁下淌）→水洼（R15a-T2(19-2)：沙盒瞬态·深水期间整段跳过=冻结；生成源已在沙盒段门内+enterDeep 清空） */
  if(!S.deep.on) for(var k=S.spills.length-1;k>=0;k--){
    var sp2=S.spills[k];
    sp2.vy+=3.2*cell*dt; sp2.y+=sp2.vy*dt;
    sp2.x+=Math.sin(sp2.y*0.05+sp2.seed)*cell*0.12*dt;
    if(sp2.y>=L.floorY-2){
      var pud=null;
      S.puddles.forEach(function(p){ if(Math.abs(p.x-sp2.x)<cell*0.9) pud=p; });
      if(!pud&&S.puddles.length<8){ pud={x:sp2.x,r:cell*0.1,t0:S.t}; S.puddles.push(pud); }
      if(pud) pud.r=Math.min(cell*0.85,pud.r+cell*0.012);
      addRipple(sp2.x,L.floorY,1);
      S.spills.splice(k,1);
    }
  }
  /* 波纹扩散 */
  for(var m=S.ripples.length-1;m>=0;m--){
    var rp=S.ripples[m]; rp.age+=dt;
    if(rp.age>rp.life) S.ripples.splice(m,1);
  }
  /* 水流底噪（流动时·静音联动·气体模式强制哑） */
  var wantNoise=!S.gasMode&&flowAny&&(!window.SFX||!SFX.isOn||SFX.isOn());
  if(wantNoise!==S.flowNoise){ S.flowNoise=wantNoise; if(SFX.flowNoise)SFX.flowNoise(wantNoise); }
  /* D2-T3 风声画联动（锁⑩：pitch=档位+在途风粒子平均截面系数→窄处挤密提速升调/粗处稀疏减速降调·0.15s节流平滑）
   * R14a-T1(18-1)：门控增 fanLevel>0——送风关/风0=静音＋windOn=false（旧「放风机即响」退役·音调/节流逻辑零改） */
  var wantWind=S.gasMode&&S.fans.length>0&&S.fanLevel>0&&(!window.SFX||!SFX.isOn||SFX.isOn());
  S.windT-=dtRaw;
  if(wantWind&&S.windT<=0){
    S.windT=0.15;
    var gs=0,gn=0;
    S.particles.forEach(function(p){ if(p.gas&&p.v>0){ gs+=p.v; gn++; } });
    var vRef=cell*WIND_V[3];
    var pf=gn?Math.min(1.6,gs/gn/vRef):0;
    S.windPitch=Math.max(0,Math.min(1,0.14+0.42*(S.fanLevel/3)+0.44*pf));
  }
  S.windOn=wantWind;
  S.windNoiseWanted=wantWind; /* R14a-T1(18-1)：windNoise 调用方向旗（__probe.windInfo 同源·案105） */
  if(SFX.windNoise){ if(wantWind)SFX.windNoise(true,S.windPitch); else SFX.windNoise(false); }
  /* D2-T1 探头读数/形变/膜朝向平滑推进（实时钟·与慢放解耦） */
  updateProbes(dtRaw);

  /* R1a/R3a 深水槽仿真步（T1 2m标尺·T2 连续喷射·T3 N倍严格出流·T4 手轮动画·锁⑭禁赋值跳变） */
  var deepOut=0;
  if(S.deep.on){
    var dg=deepGeom(), H=dg.bottom-dg.top, dsp=S.deep.sp;
    var waterY=dg.bottom-Math.max(0,dsp.h)*H;
    var Hc=H/L.cell; /* 满槽水柱（格）≈DEEP_FULL_CELLS→×DEEP_M_PER_CELL≈2.0m（T1） */
    var capEff=DEEP_CAP*DEEP_CAP_K[S.deep.shape]; /* T7 槽形容量系数（阶梯腔水多排得久） */
    /* T4 手轮开度动画（开=轮拧90°+盖片收回） */
    for(var wi=0;wi<3;wi++){
      var wt=S.deep.holes[wi]?1:0;
      S.deep.wheel[wi]+=Math.max(-dt*10,Math.min(dt*10,wt-S.deep.wheel[wi]));
    }
    /* T3 N倍严格：各开孔出流=DEEP_KO×√(中孔当前水头)（水面在中孔之上时恒等分担→N孔=N倍单孔·案㉝）；
     * 水面过中孔后回落为自身孔上水头（深孔继续排到底·物理正确·案㉜满排） */
    var midY=dg.top+H*DEEP_K[1];
    var headMid=(midY-waterY)/L.cell;
    var jetHead=0;
    S.deep.holes.forEach(function(open,hi){
      if(!open) return;
      var holeY=dg.top+H*DEEP_K[hi]; /* 从顶面往下量·DEEP_K 单源→物理深度=比例×2.0m（T1 标尺同口径） */
      var ownHead=(holeY-waterY)/L.cell;
      if(ownHead<=0.02) return; /* 孔在水面之上：淹没闸 */
      var href=headMid>0.02?headMid:ownHead;
      deepOut+=DEEP_KO*Math.sqrt(href);
      if(ownHead>jetHead) jetHead=ownHead;
      /* T2 连续喷射：累加器恒率发射（DEEP_JET_RATE 粒/s·帧率无关·tag='deep'+孔号供股流连线） */
      var jx=deepRightXAt(dg,holeY)+L.cell*0.06; /* 真实孔口稍外（T4） */
      S.deep.acc[hi]+=dt*DEEP_JET_RATE;
      while(S.deep.acc[hi]>=1&&S.jets.length<J_CAP){ S.deep.acc[hi]-=1;
        spawnJet(jx,holeY,1,0,DEEP_KJ*Math.sqrt(ownHead),1,'deep'+hi); }
      if(S.deep.acc[hi]>4) S.deep.acc[hi]=0; /* 上限保护：粒子满员时不积账 */
    });
    /* 目标连续追踪（排水=移动目标逐帧下移·回满=恒1·禁直赋 h） */
    var dtgt=dsp.tPrev===undefined?dsp.h:dsp.tPrev;
    if(S.deep.refill) dtgt=1;
    else if(deepOut>0){ dtgt=Math.max(0,dtgt-deepOut*dt/capEff); if(dtgt<DEEP_MIN_L) dtgt=0; }
    if(Math.abs(dtgt-dsp.tPrev)>0.01) dsp.over=0; /* 移动目标＝新整定回合（同 stepSpring 口径） */
    dsp.tPrev=dtgt;
    var da=OMEGA*OMEGA*(dtgt-dsp.h)-2*ZETA*OMEGA*dsp.v; /* 同参阻尼（OMEGA/ZETA 单源） */
    dsp.v+=da*dt;
    var dprev=dsp.h; dsp.h+=dsp.v*dt;
    var de=dsp.h-dtgt, dpe=dprev-dtgt;
    if(dpe*de<0&&Math.abs(dpe)>0.008){ dsp.over++; if(dsp.over>S.overMax)S.overMax=dsp.over; }
    dsp.h=Math.max(0,Math.min(1.04,dsp.h));
    if(dsp.h<0.999&&dsp.excess) dsp.excess=0; /* R9a-T5：钳顶困水余量仅在水面贴顶时有意义——排水/回满/渗漏一旦离顶即清零（连续形变守恒单源） */
    if(S.deep.refill&&Math.abs(dsp.h-1)<0.004&&Math.abs(dsp.v)<0.02) S.deep.refill=false;
    /* 喷射声画联动：strength=最大孔上水深归一（禁跳变·setTargetAtTime 在 sfx 内平滑） */
    var jstr=Math.min(1,jetHead/Math.max(0.2,Hc));
    var wantJet=deepOut>0&&(!window.SFX||!SFX.isOn||SFX.isOn());
    if(wantJet!==S.deep.jetOn||wantJet){ S.deep.jetOn=wantJet; S.deep.jetStr=jstr;
      if(SFX.deepJet){ if(wantJet)SFX.deepJet(true,jstr); else SFX.deepJet(false); } }
  }

  /* MRR 同步（原地mutate） */
  var totalV=0; S.comps.forEach(function(c){totalV+=c.V;});
  RS.valveOpen=S.valveOpen;
  RS.netPieces=S.pieces.filter(function(p){return p.type!=='faucet_valve';}).length; /* R4b：水源件退役·过滤项随之删 */
  RS.waterIn=+totalV.toFixed(4);
  RS.stateMain=S.comps.length?S.comps[0].state:'EMPTY';
  RS.plugged=S.plugs.length;
  RS.tankFrac=+S.tank.frac.toFixed(3);
  RS.balanced=levelDiffs().every(function(d){return d.diff<0.02*cell;});
  /* D2 引导链电平（T9） */
  var anySub=false,anyDeep=false;
  S.probes.forEach(function(pr){ if(pr.sub&&pr.mode!=='atm')anySub=true; if(pr.depthPx>2*L.cell)anyDeep=true; }); /* R3b：atm=空气读大气压不算「入水」（s1-c4 水压强引导电平只认水/风介质） */
  RS.probeN=S.probes.length;
  RS.probeSub=anySub;
  RS.probeDeep=anyDeep;
  RS.density=Math.round(S.density);
  RS.vesselPreset=S.preset==='vessels';
  RS.deriveOn=S.derive&&anySub;
  RS.gasMode=S.gasMode;
  RS.fanLevel=S.fanLevel;
  RS.fanRun=S.gasMode&&S.fans.length>0&&S.particles.some(function(p){return p.gas;});
  /* R1a-T3：自拼变径在场（细直管）＋流动中＝「变窄通道」引导电平（替代已退役变径管检测） */
  RS.ventFlow=S.pieces.some(function(p){return p.type==='pipe_straight_thin';})&&
    S.comps.some(function(c){return c.V>0.05&&(c.state==='FLOWING'||c.state==='OVERFLOW');});
  /* R1a-T2：深水槽电平（E1-P11 引导触发·s1-a4 复用） */
  RS.deepOn=S.deep.on;
  RS.deepHoles=S.deep.holes.filter(function(o){return o;}).length;
  RS.deepRefilling=S.deep.refill;
  /* R26a-T2：新4字段单源现算（probeSample smp.deep→pr.deep 追加旗·深度米=depthPx/L.cell×DEEP_M_PER_CELL 探头读数同式·多探头取最深） */
  var dpIn=false,dpM=0;
  S.probes.forEach(function(pr){ if(pr.mode==='water'&&pr.deep){ dpIn=true; var m=pr.depthPx/L.cell*DEEP_M_PER_CELL; if(m>dpM)dpM=m; } });
  RS.deepProbeIn=dpIn;
  RS.deepProbeM=+dpM.toFixed(3);
  var g0=S.deep.geom;
  RS.shapeChanged=!(g0.mode===0&&g0.topW===1&&g0.botW===1&&g0.stretch===0);
  RS.atmChanged=S.atmPa!==ATM_PA;
}
function stepSpring2(o,dt){ /* 水箱 frac 弹簧（同参） */
  var a=OMEGA*OMEGA*(o.target-o.h)-2*ZETA*OMEGA*o.v;
  o.v+=a*dt; o.h+=o.v*dt;
  if(Math.abs(o.h-o.target)<0.002&&Math.abs(o.v)<0.02){o.h=o.target;o.v=0;}
}
function randi(x){ var s=Math.sin(x*127.1)*43758.5453; return s-Math.floor(s); }
/* R3a-T2：tag='deep'+孔号＝连续股流粒子（vx 抖动≤6%·恒发射·渲染层连成水线）；无 tag＝沙盒随机射流（旧口径） */
function spawnJet(x,y,nx,ny,power,rate,tag){
  if(S.jets.length>=J_CAP) return;
  if(!tag&&randi(S.t*131+x)>rate*4) return;
  var sp=tag?(0.97+0.06*randi(S.t*211+x*7+y*13)):(0.7+0.5*randi(S.t*17+y));
  S.jets.push({x:x,y:y,vx:nx*power*L.cell*sp,vy:ny*power*L.cell*0.6,tag:tag||null}); /* R9a-T1：life 字段随老死分支一并删除 */
}
function addRipple(x,y,strength){
  if(S.ripples.length>26||randi(S.t*57+x)>0.25*strength) return;
  S.ripples.push({x:x,y:y,age:0,life:1.1,r0:L.cell*0.05,r1:L.cell*(0.3+0.25*strength)});
}

/* ---------- 液面差读数（探针③⑥⑦口径） ---------- */
function levelDiffs(){
  var out=[];
  S.comps.forEach(function(comp){
    var sp=comp.sp; if(!sp||sp.h===null) return;
    var h=comp.h!==undefined?comp.h:sp.h;
    var surfaces=[];
    comp.openPorts.forEach(function(p){
      /* 该开口所在支臂是否触及水面：沿其边采样找 |ys-h|<r */
      comp.edges.forEach(function(e){
        if(e.a!==p.key&&e.b!==p.key)return;
        e.samples.forEach(function(s){ if(Math.abs(s.y-h)<s.r*1.5&&surfaces.indexOf(h)<0) surfaces.push(h); });
      });
    });
    var frozen=Object.keys(S.arms).filter(function(k){return S.arms[k].comp===comp.id&&S.arms[k].h!==null;})
      .map(function(k){return S.arms[k].h;});
    var frozenV=0;
    Object.keys(S.arms).forEach(function(k){var a=S.arms[k];if(a.comp===comp.id&&a.h!==null)frozenV+=volAtLevel(a.h,a.edges);});
    var tgt=volSolve(Math.max(0,comp.V-frozenV),comp);
    out.push({id:comp.id,h:h,surfaces:surfaces,frozen:frozen,tgt:tgt,
      diff:surfaces.length>1?Math.max.apply(null,surfaces)-Math.min.apply(null,surfaces):0});
  });
  return out;
}

/* ---------- D2-T1 电子压强计子系统（p=ρgh 实时·锁②误差<1%＝解析同式单源） ---------- */
function fmtPa(v){ return String(Math.round(v)); } /* R12a-T3(16-3)：带符号整数 Pa（静压偏差窄口负值显示·钳0删·水/大气读数≥0 输出逐字不变） */
function rrPath(ctx,x,y,w,h,r){
  r=Math.min(r,w/2,h/2);
  ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
}
/* R3b(7-7)：压强计单源＝托盘项（左下坞卡已删·probeDockRect/probeDockCenter 退役·拖出=托盘项 fromTray 路径·计数徽标见 drawTray） */
function resetDragGhost(){ /* R8a-T4(12-5)：拖影读数态归零（每次托盘拖出重置·从零平滑逼近＝与正式实例同链） */
  S.dragGhost={disp:0,target:0,press:0,pressT:0,mode:'none',sub:'',depthPx:0,levelY:null,areaF:1,rangeIdx:0};
}
function addProbe(x,y,init){ /* R8a-T4(12-5)：init=拖影末值（可选）——松手无缝续接（disp/target/mode/sub/量程档位继承·锁⑭无跳变） */
  if(S.probes.length>=PROBE_MAX) return null; /* 上限3静默执行（照 c8 dock 范式·无横幅） */
  var pr={uid:S.probeSeq++,fx:x/L.W,fy:y/L.H,orient:1,disp:0,target:0,press:0,pressT:0,
    memX:0,memY:1,mode:'none',sub:'',depthPx:0,levelY:null,areaF:1,rPx:RT*L.cell,rho:S.density,rangeIdx:0,deep:false}; /* R3b：knobA 已删（朝向拨盘退役）·新增 mode（连续场介质态 water/air/atm）·sub=介质标签字符串·R8a-T8：rangeIdx 两档量程·R26a-T2：deep=深水水样旗（RS.deepProbeIn/M 单源） */
  if(init){ pr.disp=init.disp; pr.target=init.target; pr.press=init.press; pr.pressT=init.pressT;
    pr.mode=init.mode; pr.sub=init.sub; pr.depthPx=init.depthPx; pr.levelY=init.levelY; pr.areaF=init.areaF||1; pr.rangeIdx=init.rangeIdx||0; pr.deep=!!init.deep; }
  S.probes.push(pr);
  if(window.playProbePlace)playProbePlace();
  return pr;
}
function removeProbe(uid){
  var n=S.probes.length;
  S.probes=S.probes.filter(function(p){return p.uid!==uid;});
  if(S.selProbe===uid)S.selProbe=null;
  if(S.probes.length<n){ syncEditUi(); if(window.playDrop)playDrop(); } /* R3b：删除选中探头→右面板收干净 */
}
function compTopY(comp){
  var ymin=1e9;
  comp.edges.forEach(function(e){e.samples.forEach(function(s){ymin=Math.min(ymin,s.y-s.r);});});
  return ymin;
}
function edgeLevelOf(comp,e){ /* 边所属液面：冻结臂=臂停高；否则=分量全局水平面 */
  var ks=Object.keys(S.arms);
  for(var i=0;i<ks.length;i++){ var a=S.arms[ks[i]];
    if(a.comp===comp.id&&a.h!==null&&a.edges.indexOf(e)>=0) return a.h; }
  return comp.h!==undefined?comp.h:(comp.sp?comp.sp.h:null);
}
function probeSample(x,y){
  /* R1a/R3a 深水槽模式：只采槽内水区（T7 三槽形=多边形内判定·comp=null→折减系数=1·纯 ρgh 解析=计读数·锁② 误差<1%） */
  if(S.deep.on){
    var dgd=deepGeom();
    var wy=dgd.bottom-Math.max(0,S.deep.sp.h)*(dgd.bottom-dgd.top);
    if(pointInPoly(dgd.poly,x,y)&&y>wy&&y<=dgd.bottom)
      return {mode:'water',deep:true,depthPx:y-wy,levelY:wy,areaF:1,rPx:0.2*L.cell,comp:null,d:0}; /* R8a-T8(12-9)：深水标记→probeTarget 用 DEEP_M_PER_CELL(0.6) 同标尺换算（锁②一致·问题清单7-1） */
    return {mode:'atm',depthPx:0,levelY:null,areaF:1,rPx:RT*L.cell,comp:null}; /* R3b(7-9)：槽内水面以上/槽外=空气读大气压（连续场·语义a） */
  }
  var best=null;
  S.comps.forEach(function(comp){
    if(comp.V<=1e-4&&!(S.gasMode||(S.fanLevel>0&&comp.fanKey))) return; /* R11a-T4(15-4)：气流采样启用条件扩展——gasMode 抽干/风机风路分量放行空 tank（水路分量仍按零水跳过·物理零改） */
    var topY=compTopY(comp);
    comp.edges.forEach(function(e){
      var lv=edgeLevelOf(comp,e); if(lv===null) return;
      for(var i=0;i<e.samples.length;i++){
        var s=e.samples[i];
        var d=Math.hypot(x-s.x,y-s.y);
        if(d<s.r*0.94){
          if(y>lv&&(!best||d<best.d)) best={d:d,mode:'water',depthPx:y-lv,levelY:lv,areaF:s.area||1,rPx:s.r,comp:comp};
          else if((S.gasMode||(S.fanLevel>0&&comp.fanKey))&&y>topY&&(!best||d<best.d)) best={d:d,mode:'air',depthPx:y-topY,levelY:topY,areaF:s.area||1,rPx:s.r,comp:comp}; /* R11a-T4：gasMode ∨（fanLevel>0 且该分量有风机风路）→气流采样 */
        }
      }
    });
  });
  if(best) return best;
  return {mode:'atm',depthPx:0,levelY:null,areaF:1,rPx:RT*L.cell,comp:null}; /* R3b(7-9)：不在任何水体/风洞气柱内=开放空气读大气压（连续场·语义a·跨介质 disp 由既有平滑承载） */
}
function probeTarget(smp){
  if(smp.mode==='water'){
    /* 变径折减（T2 定性：静水 ρgh 上按局部流速系数简单折减·禁超纲词） */
    var flow=(smp.comp&&(smp.comp.state==='FLOWING'||smp.comp.state==='OVERFLOW'))?1:0;
    var disc=Math.max(0.55,1-VENT_DISC*(smp.areaF-1)*flow);
    return S.density*G_ACC*(smp.depthPx/L.cell*(smp.deep?DEEP_M_PER_CELL:M_PER_CELL))*disc; /* R8a-T8(12-9)：深水槽探头读数用 DEEP_M_PER_CELL(0.6)＝与左壁标尺同源（锁②「探头深水模式读数同标尺换算」·问题清单7-1）；沙盒 M_PER_CELL(0.1) 另一体系不动 */
  }
  if(smp.mode==='air'){
    /* R12a-T3(16-3)：静压偏差定性——Δp_s=−K_VENT×(max(areaF,1)²−1)×档系数（窄口 areaF>1→负偏差更大·宽口 areaF=1→0·风0/静止=0）；
     * K_VENT/RANGE_AIR 单源保留；任务书原式 1/max(areaF,0.2)²−1 按 areaF=(RT/r)²（>1=窄）实码语义等价适配为 (af²−1)·口径逐字记报告；
     * 旧 R11a 风压差正值式 K_VENT×af²×fc 已删·VENT_DISC 水流折减零改·atm 语义不变 */
    var fc=FAN_DP[Math.max(0,Math.min(3,S.fanLevel|0))];
    var af=Math.max(1,smp.areaF||1);
    return -K_VENT*(af*af-1)*fc;
  }
  if(smp.mode==='atm') return S.atmPa; /* R3b(7-9)+R9a-T8(13-8)：空气主显大气压=S.atmPa 单源（面板滑杆联动·锁②水中表压主显不破·两语义并存） */
  return 0;
}
function updateProbes(dtReal){
  S.probes.forEach(function(pr){
    var tp=probeTipXY(pr); /* R6a-T1(10-1)：采样点=针尖（读数/介质判定/深度 h 全按针尖·表体可在水面上） */
    var smp=probeSample(tp.x,tp.y);
    pr.mode=smp.mode; /* R3b(7-9)：连续场介质态 water/air(gasMode风洞梯度)/atm(空气=大气压) */
    pr.deep=!!smp.deep; /* R26a-T2：深水水样旗（probeSample smp.deep 单源·RS.deepProbeIn/deepProbeM 消费） */
    pr.sub=smp.mode==='water'?'水压':(smp.mode==='air'?'静压·定性':(smp.mode==='atm'?'大气压':'')); /* sub=介质标签（㊵断言含「大气压」·旧案真值口径保持·R12a-T3(16-3)：气流=「静压·定性」） */
    pr.depthPx=smp.depthPx; pr.levelY=smp.levelY; pr.areaF=smp.areaF; pr.rPx=smp.rPx;
    /* R13a-T3(17-3)：折减生效旗（探头局部判·按针尖所在采样点）＝水样∧分量流水(FLOWING/OVERFLOW)∧areaF≠1±1e-6——与 probeTarget disc<1 判定同源·隐标尺单源 */
    pr.flowDisc=(smp.mode==='water')&&!!(smp.comp&&(smp.comp.state==='FLOWING'||smp.comp.state==='OVERFLOW'))&&Math.abs((smp.areaF||1)-1)>1e-6;
    pr.rho=(smp.mode==='air'||smp.mode==='atm')?RHO_AIR:S.density;
    pr.target=probeTarget(smp);
    /* 数显平滑逼近（锁⑭：指数趋近·无过冲·禁赋值跳变；snap 阈值取相对值——浅水深小读数下仍保锁② 1% 精度；
     * R3b(7-9) 跨介质 ρgh↔ATM_PA 由同一平滑承载=连续过渡·无模式开关·无跳变清零（㊶） */
    pr.disp+=(pr.target-pr.disp)*Math.min(1,dtReal*5.5);
    if(Math.abs(pr.target-pr.disp)<Math.min(0.4,Math.abs(pr.target)*0.002)) pr.disp=pr.target;
    /* R8a-T8(12-9) 两档自动量程：指针=表压/RANGE[idx]——atm 表压=0（指针归零·数显窗仍主显大气压＝语义零改）；
     * 升档 表压>上限×1.0 · 降档 表压<0.8×下档上限（滞回防跳·锁⑭）；旧「满偏≈5.5cm液深」归一已删；
     * R11a-T4(15-4)：气流=专用小量程 RANGE_AIR（pressT=Δp/100Pa·不入水路滞回档·rangeIdx 水路语义保留） */
    if(pr.mode==='air'){
      pr.pressT=Math.min(1,Math.abs(pr.target)/RANGE_AIR); /* R12a-T3(16-3)：静压偏差 pressT=|Δp_s|/RANGE_AIR（指针偏转=偏差幅值·符号由带符号数显承载·表盘库 press 0..1 钳位白名单外零碰） */
    }else{
      var gauge=(pr.mode==='atm')?0:pr.target;
      if(pr.rangeIdx===undefined) pr.rangeIdx=0;
      if(gauge>RANGE[pr.rangeIdx]&&pr.rangeIdx<RANGE.length-1) pr.rangeIdx++;
      else if(pr.rangeIdx>0&&gauge<0.8*RANGE[pr.rangeIdx-1]) pr.rangeIdx--;
      pr.pressT=Math.min(1,gauge/RANGE[pr.rangeIdx]);
    }
    pr.press+=(pr.pressT-pr.press)*Math.min(1,dtReal*5.5);
    /* 橡皮膜法向随朝向平滑转（朝上/朝下/朝侧三态·R3b(7-5)：本体拨盘已删·朝向入口=右面板分段钮·knobA 退役→memX/memY 现角就地缓动） */
    var tgtA=[-Math.PI/2,Math.PI/2,0][pr.orient%3];
    var curA=Math.atan2(pr.memY,pr.memX);
    var da=tgtA-curA;
    while(da>Math.PI)da-=2*Math.PI; while(da<-Math.PI)da+=2*Math.PI;
    curA+=da*Math.min(1,dtReal*7);
    pr.memX=Math.cos(curA); pr.memY=Math.sin(curA);
  });
  /* R8a-T4(12-5) 拖出即测：托盘拖影每帧针尖采样（probeSample(拖点+(0,tipLen·cell))＝正式探头同源）·disp/两档量程与正式链同款平滑——
   * readText=实时读数＋subText=介质标签；松手 addProbe 以拖影末值无缝续接（初值=ghost 末值·锁⑭无跳变）；已拖实例（probeUid）走正式 pr 链不建 ghost */
  if(S.drag&&S.drag.type==='pressure_probe'&&S.drag.probeUid===undefined&&S.drag.fromTray){
    var g=S.dragGhost;
    var gs=probeSample(S.drag.x,S.drag.y+FLUID.PROBE_VIS.tipLen*L.cell);
    g.mode=gs.mode; g.sub=gs.mode==='water'?'水压':(gs.mode==='air'?'静压·定性':(gs.mode==='atm'?'大气压':'')); /* R12a-T3(16-3)：气流=「静压·定性」 */
    g.depthPx=gs.depthPx; g.levelY=gs.levelY; g.areaF=gs.areaF;
    g.target=probeTarget(gs);
    g.disp+=(g.target-g.disp)*Math.min(1,dtReal*5.5);
    if(Math.abs(g.target-g.disp)<Math.min(0.4,Math.abs(g.target)*0.002)) g.disp=g.target;
    if(g.mode==='air'){
      g.pressT=Math.min(1,Math.abs(g.target)/RANGE_AIR); /* R12a-T3(16-3)：拖影同链静压偏差 |Δp_s| 小量程 */
    }else{
      var gg=(g.mode==='atm')?0:g.target;
      if(gg>RANGE[g.rangeIdx]&&g.rangeIdx<RANGE.length-1) g.rangeIdx++;
      else if(g.rangeIdx>0&&gg<0.8*RANGE[g.rangeIdx-1]) g.rangeIdx--;
      g.pressT=Math.min(1,gg/RANGE[g.rangeIdx]);
    }
    g.press+=(g.pressT-g.press)*Math.min(1,dtReal*5.5);
  }
}
function drawProbes(){
  S.mkVis=null; /* R12a-T3(16-3)：标尺绘制单源每帧清零→markInfo() 反映当前帧（风吹气样隐标尺=null·水样绘制帧重新置位·旧案70/75口径不变） */
  S.probes.forEach(function(pr){
    if(S.drag&&S.drag.probeUid===pr.uid) return; /* 拖拽期跟手画在拖影支 */
    var q=probeXY(pr);
    FLUID.draw(ctx,'pressure_probe',q.x,q.y,{cell:L.cell,rot:0,orient:pr.orient,press:pr.press,
      memDir:{x:pr.memX,y:pr.memY},readText:fmtPa(pr.disp),subText:(pr.mode==='atm'||pr.mode==='air')?pr.sub:'',
      rangeIdx:(pr.mode==='air')?2:(pr.rangeIdx||0),rangeLabel:(pr.mode==='air')?(RANGE_AIR+'Pa'):((RANGE[pr.rangeIdx||0]/1000)+'kPa'),
      rangeMaxPa:(pr.mode==='air')?RANGE_AIR:undefined, /* R12a-T3(16-3)：气流档表盘刻度 0/25/50/75/100 Pa＋铭牌亮「静压·定性」·数显窗=Δp_s 带符号整数 Pa（fmtPa） */
      t:S.t,selected:S.selProbe===pr.uid}); /* R3b(7-9)：空气铭牌亮「大气压」标签 */
    drawDepthScale(pr,q.x,probeTipXY(pr).y); /* R6a-T1(10-1)：深度标尺液面→针尖（h=针尖深度） */
  });
}
function depthLabelCmOf(pr){ /* R27a-T1(32-1)：h 标尺标签 cm 单源——depthPx/cell×(深水?DEEP_M_PER_CELL:M_PER_CELL)×100＝与 probeTarget 读数换算同式（smp.deep?0.6:0.1·L1275 同源）·drawDepthScale 绘制与 __probe.depthLabelCm 暴露共用此函数（禁复制公式第二份） */
  return pr.depthPx/L.cell*(pr.deep?DEEP_M_PER_CELL:M_PER_CELL)*100;
}
function drawDepthScale(pr,px,py){ /* E1-P4 深度标尺：液面→针尖 标尺图（深度≠高度·从液面向下量）
  * R8a-T5(12-6) 标尺图四式：两端虚线水平基准线（长≈0.9cell·setLineDash）＋细实线竖直尺寸线（1px）＋两端小三角箭头＋h= 文字竖直线条侧中部；
  * R7a 外移单源 mkX=px+(dialR+0.25)*cell 保留·橙色系保留·红线17 PV/cell 现算 */
  if(pr.mode==='air'&&(S.windOn||S.fanLevel>0)) return; /* R12a-T3(16-3) 气样隐标尺：风吹采样（mode='air' 且风机吹风中）不绘 h 深度标尺（markInfo()=null·水样标尺零改） */
  if(pr.flowDisc) return; /* R13a-T3(17-3) 折减隐标尺：折减生效（流水∧针尖采样 areaF≠1）不绘 h 标尺（markInfo()=null）·静止持水/宽管段流水（areaF=1）照绘 */
  if(!pr.sub||pr.levelY===null||pr.depthPx<L.cell*0.06) return;
  var cell=L.cell;
  var mkX=px+(FLUID.PROBE_VIS.dialR+0.25)*cell;
  S.mkVis={offFrac:+((mkX-px)/cell).toFixed(4),style:'dim',dashedBase:true,capSolid:false,baseLenFrac:0.9}; /* 70/75：markInfo 实测单源（R8a 口径：style='dim'·虚线基准线=true·实线端帽=false） */
  ctx.save();
  ctx.strokeStyle='rgba(230,120,60,0.7)'; ctx.lineWidth=1;
  ctx.setLineDash([4,3]);
  [pr.levelY,py].forEach(function(yy){ /* 两端虚线水平基准线（以 mkX 为中心·长0.9cell） */
    ctx.beginPath(); ctx.moveTo(mkX-cell*0.45,yy); ctx.lineTo(mkX+cell*0.45,yy); ctx.stroke();
  });
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(mkX,pr.levelY); ctx.lineTo(mkX,py); ctx.stroke(); /* 细实线竖直尺寸线（1px） */
  ctx.fillStyle='rgba(230,120,60,0.85)';
  [[pr.levelY,1],[py,-1]].forEach(function(e2){ /* 两端小三角箭头（R7a 既有三角保留） */
    ctx.beginPath(); ctx.moveTo(mkX,e2[0]);
    ctx.lineTo(mkX-3.5,e2[0]+e2[1]*7); ctx.lineTo(mkX+3.5,e2[0]+e2[1]*7);
    ctx.closePath(); ctx.fill();
  });
  var cm=depthLabelCmOf(pr); /* R27a-T1(32-1)：标签换算走单源（旧 M_PER_CELL 写死致深水标签=真深度1/6·已补 pr.deep 分支） */
  ctx.font='600 11px sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle';
  ctx.fillStyle='rgba(180,80,30,0.95)';
  ctx.fillText('h='+cm.toFixed(1)+'cm',mkX+cell*0.06,(pr.levelY+py)/2);
  ctx.restore();
}
/* R3b(7-7)：drawProbeDock 已删——压强计单源=托盘项（计数徽标见 drawTray） */
function drawFans(){
  S.fans.forEach(function(f){
    if(S.drag&&S.drag.fromFan===f&&!S.drag.detached) return;
    ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(Math.atan2(f.ny,f.nx));
    FLUID.draw(ctx,'water_source_fan',0,0,{cell:L.cell,level:S.fanLevel,spin:f.spin||0,t:S.t});
    ctx.restore();
  });
}
/* ---------- D2-T6 液柱推导层（F=G=ρShg→p=F/S=ρgh·解析值=计读数同式单源·锁⑭连续淡入） ---------- */
function drawDerive(){
  if(!S.derive) return;
  if(S.deep.on){ drawDeriveDeep(); return; } /* R18a-T2(22-2)：深水+沙盒互斥——deep.on 优先深水分支（下方沙盒分支零改） */
  var pr=null;
  S.probes.forEach(function(p){ if(!pr&&p.sub&&p.levelY!==null) pr=p; });
  if(!pr||pr.levelY===null) return;
  var cell=L.cell;
  var qD=probeXY(pr), prx=qD.x, pry=probeTipXY(pr).y; /* R6a-T1(10-1)：液柱底=针尖（h 与计读同源） */
  var yTop=pr.levelY, yBot=pry;
  if(yBot-yTop<cell*0.08) return;
  var rPx=Math.max(pr.rPx*0.92,cell*0.05);
  ctx.save();
  var lg=ctx.createLinearGradient(0,yTop,0,yBot);
  lg.addColorStop(0,'rgba(255,190,80,0.26)'); lg.addColorStop(1,'rgba(255,140,50,0.40)');
  ctx.fillStyle=lg;
  rrPath(ctx,prx-rPx,yTop,2*rPx,yBot-yTop,3); ctx.fill();
  ctx.strokeStyle='rgba(220,120,40,0.8)'; ctx.lineWidth=1.5; ctx.setLineDash([5,3]); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle='rgba(220,120,40,0.9)'; ctx.lineWidth=2.4;
  ctx.beginPath(); ctx.moveTo(prx-rPx,yBot); ctx.lineTo(prx+rPx,yBot); ctx.stroke();
  ctx.font='italic 700 13px serif'; ctx.textAlign='center'; ctx.textBaseline='top'; ctx.fillStyle='#b45a18';
  ctx.fillText('S',prx,yBot+4);
  ctx.save(); ctx.translate(prx-rPx-7,(yTop+yBot)/2); ctx.rotate(-Math.PI/2);
  ctx.textBaseline='middle'; ctx.fillText('h',0,0); ctx.restore();
  /* 公式卡（4步循环·当前步淡入0.35s·数字实时联动 ρ/h/S） */
  var rho=Math.round(pr.rho), hM=(yBot-yTop)/cell*M_PER_CELL, S_m=2*rPx/cell*M_PER_CELL;
  var Gv=rho*S_m*hM*G_ACC, pAna=rho*G_ACC*hM;
  var lines=[
    '① 取探头正上方液柱：S='+S_m.toFixed(3)+'m²，h='+hM.toFixed(3)+'m',
    '② 液柱重 G=ρShg='+rho+'×'+S_m.toFixed(3)+'×'+hM.toFixed(3)+'×9.8='+Gv.toFixed(1)+'N',
    '③ 底面压力 F=G='+Gv.toFixed(1)+'N',
    '④ p=F/S=ρgh='+Math.round(pAna)+'Pa'
  ];
  var cw=Math.min(292,L.W*0.42), ch=94, cx0=prx+rPx+16, cy0=Math.max(46,Math.min(L.H-ch-10,(yTop+yBot)/2-ch/2));
  if(cx0+cw>L.W-8) cx0=Math.max(8,prx-rPx-16-cw);
  ctx.fillStyle='rgba(255,255,255,0.92)'; rrPath(ctx,cx0,cy0,cw,ch,8); ctx.fill();
  ctx.strokeStyle='rgba(220,120,40,0.55)'; ctx.lineWidth=1.2; ctx.stroke();
  ctx.textAlign='left'; ctx.textBaseline='top';
  ctx.font='700 11px sans-serif'; ctx.fillStyle='#b45a18';
  ctx.fillText('液柱推导 p=ρgh',cx0+10,cy0+7);
  ctx.font='500 10.5px sans-serif';
  for(var li=0;li<lines.length;li++){
    var a=li<S.deriveStep?1:(li===S.deriveStep?Math.min(1,(S.deriveT%DERIVE_STEP_T)/0.35):0);
    if(a<=0) continue;
    ctx.fillStyle='rgba(44,62,80,'+(0.92*a).toFixed(3)+')';
    ctx.fillText(lines[li],cx0+10,cy0+24+li*15);
  }
  if(S.deriveStep>=3){
    var a4=Math.min(1,(S.deriveT%DERIVE_STEP_T)/0.35);
    ctx.fillStyle='rgba(38,120,70,'+(0.95*a4).toFixed(3)+')'; ctx.font='600 10.5px sans-serif';
    ctx.fillText('解析值 '+Math.round(pAna)+' Pa ＝ 计读数 '+fmtPa(pr.disp)+' Pa ✓',cx0+10,cy0+ch-13);
  }
  ctx.restore();
}
/* ---------- R18a-T2(22-2) 推导层深水分支（沙盒分支上方零改·deep.on 优先互斥）：
   pr 选取扩深水口径（mode==='water' 水样·sub/levelY 同判据）——yTop=深水水面世界y（deepGeom/S.deep.sp.h 单源·与 probeSample wy 同式）·
   yBot=针尖y（probeTipXY 同源）·柱体 clip 深水槽 poly 内·rPx 同口径；解析式 p=ρgh 用 (yBot−yTop)×DEEP_M_PER_CELL 换算
   （与深水读数 probeTarget 同式同源·comp=null→disc=1·锁②一致）·显示串同沙盒口径；绘制取证存 S.deriveInfo（案115·render 每帧清 null） ---------- */
function drawDeriveDeep(){
  var pr=null;
  S.probes.forEach(function(p){ if(!pr&&p.mode==='water'&&p.sub&&p.levelY!==null) pr=p; });
  if(!pr) return;
  var cell=L.cell, dg=deepGeom();
  var yTop=dg.bottom-Math.max(0,S.deep.sp.h)*(dg.bottom-dg.top); /* 深水水面世界y单源（probeSample 同式） */
  var qD=probeXY(pr), prx=qD.x, pry=probeTipXY(pr).y;
  var yBot=pry;
  if(yBot-yTop<cell*0.08) return;
  var rPx=Math.max(pr.rPx*0.92,cell*0.05);
  ctx.save();
  ctx.beginPath(); dg.poly.forEach(function(q,qi){ if(qi===0)ctx.moveTo(q[0],q[1]);else ctx.lineTo(q[0],q[1]); }); ctx.closePath(); ctx.clip(); /* 柱体 clip 深水槽 poly 内 */
  var lg=ctx.createLinearGradient(0,yTop,0,yBot);
  lg.addColorStop(0,'rgba(255,190,80,0.26)'); lg.addColorStop(1,'rgba(255,140,50,0.40)');
  ctx.fillStyle=lg;
  rrPath(ctx,prx-rPx,yTop,2*rPx,yBot-yTop,3); ctx.fill();
  ctx.strokeStyle='rgba(220,120,40,0.8)'; ctx.lineWidth=1.5; ctx.setLineDash([5,3]); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle='rgba(220,120,40,0.9)'; ctx.lineWidth=2.4;
  ctx.beginPath(); ctx.moveTo(prx-rPx,yBot); ctx.lineTo(prx+rPx,yBot); ctx.stroke();
  ctx.font='italic 700 13px serif'; ctx.textAlign='center'; ctx.textBaseline='top'; ctx.fillStyle='#b45a18';
  ctx.fillText('S',prx,yBot+4);
  ctx.save(); ctx.translate(prx-rPx-7,(yTop+yBot)/2); ctx.rotate(-Math.PI/2);
  ctx.textBaseline='middle'; ctx.fillText('h',0,0); ctx.restore();
  ctx.restore();
  /* 公式卡（4步循环·数字实时联动·显示串同沙盒口径；深度换算 DEEP_M_PER_CELL 单源＝与读数/左壁标尺同源） */
  var rho=Math.round(pr.rho), hM=(yBot-yTop)/cell*DEEP_M_PER_CELL, S_m=2*rPx/cell*DEEP_M_PER_CELL;
  var Gv=rho*S_m*hM*G_ACC, pAna=rho*G_ACC*hM;
  S.deriveInfo={drawn:1,deep:true,clip:1,yTop:+yTop.toFixed(2),yBot:+yBot.toFixed(2),hM:+hM.toFixed(4),
    pAna:+pAna.toFixed(2),disp:+pr.disp.toFixed(2),rho:rho,uid:pr.uid,
    inPoly:pointInPoly(dg.poly,prx,(yTop+yBot)/2)}; /* 案115 绘制旗：柱体在槽内 clip＋解析串取证（每帧现算·未绘=render 清零后 null） */
  var lines=[
    '① 取探头正上方液柱：S='+S_m.toFixed(3)+'m²，h='+hM.toFixed(3)+'m',
    '② 液柱重 G=ρShg='+rho+'×'+S_m.toFixed(3)+'×'+hM.toFixed(3)+'×9.8='+Gv.toFixed(1)+'N',
    '③ 底面压力 F=G='+Gv.toFixed(1)+'N',
    '④ p=F/S=ρgh='+Math.round(pAna)+'Pa'
  ];
  ctx.save();
  var cw=Math.min(292,L.W*0.42), ch=94, cx0=prx+rPx+16, cy0=Math.max(46,Math.min(L.H-ch-10,(yTop+yBot)/2-ch/2));
  if(cx0+cw>L.W-8) cx0=Math.max(8,prx-rPx-16-cw);
  ctx.fillStyle='rgba(255,255,255,0.92)'; rrPath(ctx,cx0,cy0,cw,ch,8); ctx.fill();
  ctx.strokeStyle='rgba(220,120,40,0.55)'; ctx.lineWidth=1.2; ctx.stroke();
  ctx.textAlign='left'; ctx.textBaseline='top';
  ctx.font='700 11px sans-serif'; ctx.fillStyle='#b45a18';
  ctx.fillText('液柱推导 p=ρgh',cx0+10,cy0+7);
  ctx.font='500 10.5px sans-serif';
  for(var li=0;li<lines.length;li++){
    var a=li<S.deriveStep?1:(li===S.deriveStep?Math.min(1,(S.deriveT%DERIVE_STEP_T)/0.35):0);
    if(a<=0) continue;
    ctx.fillStyle='rgba(44,62,80,'+(0.92*a).toFixed(3)+')';
    ctx.fillText(lines[li],cx0+10,cy0+24+li*15);
  }
  if(S.deriveStep>=3){
    var a4=Math.min(1,(S.deriveT%DERIVE_STEP_T)/0.35);
    ctx.fillStyle='rgba(38,120,70,'+(0.95*a4).toFixed(3)+')'; ctx.font='600 10.5px sans-serif';
    ctx.fillText('解析值 '+Math.round(pAna)+' Pa ＝ 计读数 '+fmtPa(pr.disp)+' Pa ✓',cx0+10,cy0+ch-13);
  }
  ctx.restore();
}
/* ---------- D2-T5 异形对照预设（矮宽盘 vs 细高柱·同质量水=同ρ同V·E1-P6） ---------- */
function presetVessels(){
  S.pieces=[];S.plugs=[];S.fans=[];S.uidSeq=1;S.sel=null;S.drag=null;S.selProbe=null;
  S.springs={};S.comps=[];S.arms={};S.pieceLvl={};
  S.particles=[];S.jets=[];S.spills=[];S.drainSpillTotal=0;S.puddles=[];S.ripples=[];
  S.pViol=0;S.snapDev=0;S.overMax=0;S.valveOpen=false;S.flowNoise=false;
  S.lever=0;S.leverOpen=0;S.drainOpen=0; /* R4b-T2+R6a-T5：拨杆回中位·双斜坡归零 */
  if(SFX.flowNoise)SFX.flowNoise(false);
  S.gasMode=false;S.fanLevel=0;S.windOn=false;S.windNoiseWanted=false;
  if(SFX.windNoise)SFX.windNoise(false);
  S.preset='vessels';
  S.probes.forEach(function(pr){ /* 探头保留供同深对照（位置由用户重拖） */ });
  S.pieces.push({uid:S.uidSeq++,type:'vessel_wide',col:Math.max(0,Math.min(2,L.cols-2)),row:L.rows-1,rot:0,mirror:false,bendR:0});
  S.pieces.push({uid:S.uidSeq++,type:'vessel_tall',col:Math.max(1,Math.min(6,L.cols-1)),row:Math.max(0,L.rows-3),rot:0,mirror:false,bendR:0}); /* R1b：col 随 cols 收敛（布局避让=不入右面板条带） */
  rebuild();
  S.comps.forEach(function(c){ c.V=VESSEL_V; c.routeDirty=true; }); /* 同体积=同质量·弹簧自底连续上升=注入动画（锁⑭） */
  syncAllUi();
}

/* ---------- 渲染 ---------- */
function render(){
  var cell=L.cell;
  ctx.save(); ctx.scale(L.dpr,L.dpr);
  S.trayDrawn=0;S.deepLidDrawn=0;S.probeDragAlpha=null;S.deepStroke=null;S.deriveInfo=null; /* R9a 绘制旗每帧清零（案85/86/82 采样）·R11a-T1：开放描边真值（案90）·R18a-T2：推导深水分支绘制取证（案115·drawDeriveDeep 绘制才写） */
  /* R1a-T2 深水槽覆盖场景（沙盒状态保留·渲染分支提前返回·共享 jets/ripples/探头） */
  if(S.deep.on){ renderDeep(); ctx.restore(); return; }
  /* 浅蓝白工程图纸风背景（R1b-B1 视觉弱化：格距放大后网格线/边框更淡更细·工程图纸风保留） */
  ctx.fillStyle='#f2f7fb'; ctx.fillRect(0,0,L.W,L.H);
  ctx.strokeStyle='rgba(110,150,190,0.09)'; ctx.lineWidth=1;
  for(var gx=0;gx<=L.cols;gx++){ var X=L.x0+gx*cell;
    ctx.beginPath();ctx.moveTo(X,L.y0);ctx.lineTo(X,L.floorY);ctx.stroke(); }
  for(var gy=0;gy<=L.rows;gy++){ var Y=L.y0+gy*cell;
    ctx.beginPath();ctx.moveTo(L.x0,Y);ctx.lineTo(L.x0+L.cols*cell,Y);ctx.stroke(); }
  /* 图纸边框+角标（弱化：更淡颜色/更细线宽） */
  ctx.strokeStyle='rgba(70,110,155,0.24)'; ctx.lineWidth=1;
  ctx.strokeRect(L.x0-2,L.y0-2,L.cols*cell+4,L.rows*cell+4);
  ctx.strokeStyle='rgba(70,110,155,0.32)'; ctx.lineWidth=1.5;
  [[L.x0-2,L.y0-2,1,1],[L.x0+L.cols*cell+2,L.y0-2,-1,1],[L.x0-2,L.floorY+2,1,-1],[L.x0+L.cols*cell+2,L.floorY+2,-1,-1]].forEach(function(c){
    ctx.beginPath();ctx.moveTo(c[0]+12*c[2],c[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(c[0],c[1]+12*c[3]);ctx.stroke();
  });
  /* 地面线 */
  ctx.strokeStyle='rgba(70,110,155,0.35)'; ctx.setLineDash([5,4]); ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(L.x0,L.floorY);ctx.lineTo(L.x0+L.cols*cell,L.floorY);ctx.stroke();ctx.setLineDash([]);

  /* 托盘侧坞 */
  drawTray();
  /* R1a-T6 拖回托盘回收高亮（场上件拖起＋指针入托盘区） */
  if(S.drag&&!S.drag.fromTray&&S.drag.uid!==undefined&&S.drag.x<L.x0-cell*0.4){
    ctx.fillStyle='rgba(224,140,60,0.20)';
    ctx.fillRect(4,L.y0-2,L.trayW-10,L.rows*cell+4);
    ctx.strokeStyle='rgba(224,140,60,0.9)';ctx.lineWidth=2;
    ctx.strokeRect(4,L.y0-2,L.trayW-10,L.rows*cell+4);
  }

  /* 水洼+波纹（件下层） */
  S.puddles.forEach(function(p){
    var g=ctx.createRadialGradient(p.x,L.floorY,0,p.x,L.floorY,p.r);
    g.addColorStop(0,'rgba(70,150,225,0.5)');g.addColorStop(0.75,'rgba(70,150,225,0.32)');g.addColorStop(1,'rgba(70,150,225,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(p.x,L.floorY,p.r,p.r*0.22,0,0,7);ctx.fill();
  });
  S.ripples.forEach(function(rp){
    var k=rp.age/rp.life, r=rp.r0+(rp.r1-rp.r0)*k;
    ctx.strokeStyle='rgba(90,170,235,'+(0.5*(1-k)).toFixed(3)+')';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.ellipse(rp.x,rp.y,r,r*0.24,0,0,7);ctx.stroke();
  });

  /* 拖放吸附预览 */
  if(S.drag&&S.drag.type!=='pipe_plug'&&S.drag.snap){
    var sp3=S.drag.snap;
    ctx.fillStyle=sp3.ok?'rgba(57,192,106,0.18)':'rgba(224,86,86,0.18)';
    ctx.strokeStyle=sp3.ok?'rgba(57,192,106,0.8)':'rgba(224,86,86,0.8)';ctx.lineWidth=2;
    for(var q=0;q<sp3.cells.length;q++){
      var cc=sp3.cells[q];
      ctx.fillRect(L.x0+cc[0]*cell+2,L.y0+cc[1]*cell+2,cell-4,cell-4);
      ctx.strokeRect(L.x0+cc[0]*cell+2,L.y0+cc[1]*cell+2,cell-4,cell-4);
    }
  }
  /* R15a-T3(19-3) T-tap 吸附预览（宿主管身绿圈）已退役——吸附分支整删（tryTap/attachTap），连通只认端口-端口对齐容差 */
  /* 管塞吸附口高亮 */
  if(S.drag&&S.drag.type==='pipe_plug'&&S.hoverPort){
    ctx.strokeStyle='rgba(57,192,106,0.9)';ctx.lineWidth=2.5;
    ctx.beginPath();ctx.arc(S.hoverPort.x,S.hoverPort.y,cell*0.2,0,7);ctx.stroke();
  }

  /* 管件（水面恒水平=只认世界y·物理锁⑬；水色随密度微变 E1-P5；R4a-T3：tap 挂靠件后画=分支内腔挖通宿主壁成孔口） */
  var drawOrder=S.pieces.slice();
  drawOrder.sort(function(a,b){return (a.tap?1:0)-(b.tap?1:0);});
  drawOrder.forEach(function(p){
    if(S.drag&&!S.drag.fromTray&&S.drag.uid===p.uid) return; /* 被拖起件原位不画 */
    var lvl=levelForPiece(p);
    var o=p._o;
    FLUID.draw(ctx,p.type,o.x,o.y,{cell:cell,rot:p.rot,mirror:p.mirror,bendR:p.bendR,
      wlLine:lvl?wlLineFor(p,lvl.h):null,t:S.t,selected:S.sel===p.uid,openEnds:p._open||null,
      ripple:pieceActivity(p), /* R14a-T2②(18-2)：波纹振幅系数=水活动度（静止→0 液面平·流动留淡纹理） */
      ends:p._ends||null, /* R3a-T5：锥形过渡端必须传给绘制层（否则变径只存在于几何不显形） */
      open:p.open||0,waterFrac:S.tank.frac,rhoK:S.density/1000});
  });
  /* 管塞 */
  S.plugs.forEach(function(pl){
    ctx.save();ctx.translate(pl.x,pl.y);ctx.rotate(Math.atan2(pl.ny,pl.nx));
    FLUID.draw(ctx,'pipe_plug',0,0,{cell:cell,plugIn:pl.anim});
    ctx.restore();
    if(pl.anim<1)pl.anim=Math.min(1,pl.anim+0.08);
  });
  /* 流线粒子（半透明白高光短线·丝滑连续；D2：流速色阶蓝→红/窄处向心挤密/风纹线加长·粒子层开关 E1-P8/P9/P10） */
  if(S.partsOn) S.particles.forEach(function(pt){
    var comp=compById[pt.comp]; if(!comp||!comp.route)return;
    var pos=routePos(routeOfParticle(comp,pt),pt.s); if(!pos.p)return; /* R14a-T4(18-4)：gas 粒子沿所属多汇路绘制 */
    var tx=pos.tx||1,ty=pos.ty||0,tl=Math.hypot(tx,ty)||1;tx/=tl;ty/=tl;
    var nx=-ty,ny=tx;
    var areaF=Math.min(3.2,Math.max(0.35,(pos.p.area||1)));
    var pinch=1/(1+0.42*(areaF-1)); /* 窄处横向偏移压缩→粒子挤密可见（锁⑩） */
    var off=pt.off*0.7*(pos.p.r||RT*cell)*pinch;
    var X=pos.p.x+nx*off, Y=pos.p.y+ny*off;
    var len=cell*(pt.gas?0.15:0.09)*(0.6+0.8*Math.min(2,areaF));
    var col;
    if(S.velColor){
      var w=Math.max(0,Math.min(1,(areaF-1)/2.0)); /* 0粗冷→1窄暖 */
      var cr=Math.round((pt.gas?185:150)+(236-(pt.gas?185:150))*w);
      var cg=Math.round((pt.gas?218:205)+(100-(pt.gas?218:205))*w);
      var cb=Math.round((pt.gas?244:255)+(58-(pt.gas?244:255))*w);
      col='rgba('+cr+','+cg+','+cb+','+((pt.gas?0.52:0.62)*pt.fade*(0.8+0.3*w)).toFixed(3)+')';
    }else{
      col=pt.gas?'rgba(205,224,240,'+(0.45*pt.fade).toFixed(3)+')':'rgba(235,248,255,'+(0.55*pt.fade).toFixed(3)+')';
    }
    ctx.strokeStyle=col;
    ctx.lineWidth=Math.max(1.2,(pos.p.r||RT*cell)*(pt.gas?0.12:0.16));ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(X-tx*len/2,Y-ty*len/2);ctx.lineTo(X+tx*len/2,Y+ty*len/2);ctx.stroke();
  });
  /* 射流（R9a-T1：life 已删·恒定 alpha） */
  S.jets.forEach(function(j){
    ctx.fillStyle='rgba(80,160,235,0.75)';
    ctx.beginPath();ctx.arc(j.x,j.y,cell*0.028,0,7);ctx.fill();
  });
  /* 外壁下淌（R8a-T7(12-8)：更醒目——线宽加大·落地水洼保留） */
  S.spills.forEach(function(s2){
    ctx.strokeStyle='rgba(80,160,235,0.6)';ctx.lineWidth=cell*0.075;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(s2.x,s2.y-cell*0.07);ctx.lineTo(s2.x+Math.sin(s2.y*0.05+s2.seed)*1.5,s2.y);ctx.stroke();
  });
  /* 风机（挂管口·D2-T3） */
  drawFans();
  /* 拖影件（探头/风机拖影带各自可动层参数；R8a-T4(12-5) 拖出即测：压强计拖影=实时读数——托盘新拖=dragGhost 同链采样·已放实例=正式 pr 链·松手无缝续接） */
  if(S.drag&&S.drag.type){
    var d=S.drag;
    var dRead='', dSub='', dPress=0.2, dRIdx=0;
    if(d.type==='pressure_probe'){
      var prd=(d.probeUid!==undefined)?probeByUid(d.probeUid):(d.fromTray?S.dragGhost:null);
      if(prd){ dRead=fmtPa(prd.disp); dSub=(prd.mode==='atm')?prd.sub:''; dPress=prd.press; dRIdx=prd.rangeIdx||0; }
    }
    var dGhost=(d.type==='pressure_probe')?1:0.65; /* R9a-T3(13-3)：probe 拖影=实体 alpha 1·管件拖影 0.65 保留 */
    S.probeDragAlpha=dGhost;
    FLUID.draw(ctx,d.type,d.x,d.y,{cell:cell,rot:d.rot||0,mirror:d.mirror,bendR:d.bendR||0,ghost:dGhost,t:S.t,open:0,waterFrac:0,level:1,holes:[false,false,false],
      orient:1,press:dPress,memDir:{x:0,y:1},readText:dRead,subText:dSub,rangeIdx:dRIdx,rangeLabel:(RANGE[dRIdx]/1000)+'kPa',spin:S.t*7,rhoK:S.density/1000});
  }
  /* 压强计多实例＋推导层（D2-T1/T6·顶层·R3b：坞卡已删） */
  drawProbes();
  drawDerive();
  drawTrayBadge(); /* R8a-T1(12-1)：hover 浮标名牌真顶层——render() 末端（全部场景/面板 overlay 之后）·位置=条目右上方 */
  /* R6a-T6(10-7)：右上角状态徽标（状态文本渲染块）已删——画面只留场景；RS.stateMain/S.comps.state 保留（探针/引导依赖）·S.stBadgeDrawn 构造性恒0 */
  ctx.restore();
}
function levelForPiece(p){
  var src=S.pieceLvl[p.uid];
  if(!src) return null;
  if(src.k==='comp'){ var c=compById[src.id]; if(!c||c.V<=1e-4||c.wholeFrozen&&false) return null;
    var h=c.h!==undefined?c.h:(c.sp?c.sp.h:null);
    return h===null?null:{h:h}; }
  if(src.k==='arm'){ var a=S.arms[src.key]; return a&&a.h!==null?{h:a.h}:null; }
  return null;
}
/* 世界水平面 y=h → 件局部直线 ax+by=c（水侧=+n）：随件旋转水面恒水平（物理锁⑬核心换算） */
function wlLineFor(p,h){
  var cell=L.cell,o=p._o;
  function inv(wx,wy){ /* 世界→局部（含镜像/旋转逆变换） */
    var vx=(wx-o.x)/cell, vy=(wy-o.y)/cell;
    var a=-(p.rot&3)*Math.PI/2, ca=Math.cos(a), sa=Math.sin(a);
    var rx=vx*ca-vy*sa, ry=vx*sa+vy*ca;
    return p.mirror?{x:-rx,y:ry}:{x:rx,y:ry};
  }
  var p1=inv(o.x-cell*3,h), p2=inv(o.x+cell*3,h), p3=inv(o.x,h+cell*2);
  var dx=p2.x-p1.x, dy=p2.y-p1.y, dl=Math.hypot(dx,dy)||1;
  var n1={x:-dy/dl,y:dx/dl}, n2={x:dy/dl,y:-dx/dl};
  var v3={x:p3.x-p1.x,y:p3.y-p1.y};
  var n=(n1.x*v3.x+n1.y*v3.y>0)?n1:n2; /* 法向指向水侧（深侧） */
  return {a:n.x,b:n.y,c:n.x*p1.x+n.y*p1.y};
}
/* R5a-T4(9-4) 托盘度量重排：titleH/headerH=0（常驻标题/分组头删）·itemH=cell×0.78（版面归图标）·
 * entries 只含 item（kind:'item'·显示序=TRAY 数组序）·纵向滚动保留（滚轮·内容超高可滚·滚动条指示） */
function trayMetrics(){
  var cell=L.cell, viewH=L.rows*cell;
  var titleH=0, headerH=0;
  var itemH=cell*0.64; /* R8a-T1(12-1)：0.78→0.64（条目间距收近·版面更紧凑） */
  var entries=[], content=0;
  TRAY.forEach(function(it,i){ entries.push({kind:'item',idx:i,y:content}); content+=itemH; });
  var maxScroll=Math.max(0,content-viewH);
  return {viewH:viewH,titleH:titleH,headerH:headerH,itemH:itemH,entries:entries,contentH:content,maxScroll:maxScroll};
}
function trayItemScale(type){ /* R5a-T4(9-4)：图标三档×1.25（0.585/0.60/0.66 → 0.725/0.75/0.825·基准 trayCell 单源）·托盘宽钳制 */
  var trayCell=L.H*TRAY_FRAC;
  var sc=type==='deep_tank'?trayCell*0.725:(type==='water_source_fan'||type==='pressure_probe')?trayCell*0.75:trayCell*0.825;
  return Math.min(sc,L.trayW-8);
}
function drawTray(){
  var cell=L.cell,w=L.trayW,m=trayMetrics();
  S.trayPersistentText=0; S.trayDrawn=1; /* R5a-T4(9-4)常驻文字计数每帧重置＋R9a 案85 托盘绘制旗（深水不绘→恒0） */
  ctx.fillStyle='rgba(255,255,255,0.72)';
  ctx.fillRect(4,L.y0-2,w-10,m.viewH+4);
  ctx.strokeStyle='rgba(70,110,155,0.35)';ctx.lineWidth=1;
  ctx.strokeRect(4,L.y0-2,w-10,m.viewH+4);
  ctx.save();
  ctx.beginPath();ctx.rect(4,L.y0-2,w-10,m.viewH+4);ctx.clip();
  m.entries.forEach(function(en){
    var sy=L.y0+en.y-S.trayScroll;
    var it=TRAY[en.idx];
    var c={x:w/2,y:sy+m.itemH/2};
    if(c.y<L.y0-cell||c.y>L.y0+m.viewH+cell) return;
    var sc=trayItemScale(it.type);
    var ox=it.type==='water_source_fan'?-cell*0.16:0;
    FLUID.draw(ctx,it.type,c.x+ox,c.y-4,{cell:sc,rot:0,bendR:0.5,t:S.t,open:0,waterFrac:0,level:1,holes:[false,false,false],spin:0,orient:1,press:0.15,memDir:{x:0,y:1},readText:it.type==='pressure_probe'?'--':'',rhoK:S.density/1000}); /* R8a-T4：托盘图标占位'--'保留（未离托盘）·hover 浮标已移 render 末端 drawTrayBadge（T1 真顶层） */
  });
  ctx.restore();
  if(m.maxScroll>0){ /* 滚动条指示（细圆条·位置=offset/max） */
    var trackTop=L.y0, trackH=m.viewH;
    var barH=Math.max(24,trackH*m.viewH/m.contentH);
    var barY=trackTop+(trackH-barH)*(S.trayScroll/m.maxScroll);
    ctx.fillStyle='rgba(70,110,155,0.28)';
    ctx.beginPath();ctx.roundRect?ctx.roundRect(w-9,barY,4,barH,2):ctx.rect(w-9,barY,4,barH);ctx.fill();
  }
}
function trayItemCenter(i){
  var m=trayMetrics();
  var e=null;
  for(var k=0;k<m.entries.length;k++){ var q=m.entries[k]; if(q.kind==='item'&&q.idx===i){e=q;break;} }
  if(!e) return {x:L.trayW/2,y:-999,type:TRAY[i]?TRAY[i].type:''};
  return {x:L.trayW/2,y:L.y0+e.y-S.trayScroll+m.itemH/2,type:TRAY[i].type};
}
/* R8a-T1(12-1) hover 浮标名牌：真顶层（render()/renderDeep() 末端调用·全部场景/面板 overlay 之后）·位置=条目右上方（右缘外+顶部对齐·超托盘宽时画布内收）·
 * 红线24例外=控件名牌非提示横幅；trayHoverDrawn 绘制旗语义不变（探针50/78采样·每帧重算） */
function drawTrayBadge(){
  S.trayHoverDrawn=null;
  var i=S.trayHover; if(i<0||!TRAY[i]) return;
  var m=trayMetrics(), w=L.trayW, e=null;
  for(var k=0;k<m.entries.length;k++){ var q=m.entries[k]; if(q.kind==='item'&&q.idx===i){e=q;break;} }
  if(!e) return;
  var sy=L.y0+e.y-S.trayScroll;
  var c={x:w/2,y:sy+m.itemH/2};
  if(!(c.y>L.y0&&c.y<L.y0+m.viewH)) return;
  var it=TRAY[i];
  ctx.save();
  ctx.font='600 11px sans-serif';
  var tw2=ctx.measureText(it.name).width, lw2=tw2+14, lh2=18;
  var lx2=w+2, ly2=c.y-m.itemH/2; /* 右上方：条目右缘外+顶部对齐 */
  if(lx2+lw2>L.W-4) lx2=L.W-lw2-4; /* 超托盘宽→画布内收 */
  ctx.fillStyle='rgba(44,62,80,0.9)';
  ctx.beginPath();ctx.roundRect?ctx.roundRect(lx2,ly2,lw2,lh2,4):ctx.rect(lx2,ly2,lw2,lh2);ctx.fill();
  ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(it.name,lx2+lw2/2,ly2+lh2/2);
  ctx.restore();
  S.trayHoverDrawn={idx:i,name:it.name,x:Math.round(lx2),y:Math.round(ly2),w:Math.round(lw2),h:lh2,itemTop:Math.round(c.y-m.itemH/2),itemRight:Math.round(w-6),itemH:+m.itemH.toFixed(2),topLayer:true};
}

/* ---------- R1a/R3a 深水槽覆盖场景（点托盘项进入·退出保沙盒状态·不参与管网拼接·
 * R3a：T1 2m标尺金属边框 / T2 股流 / T4 真实孔口+手轮阀 / T7 三槽形缩略图切换） ---------- */
function deepGeom(){ /* 每帧世界px现算（红线17 零像素缓存·渲染/仿真/探针单源）·R3a-T1 满槽≈DEEP_FULL_CELLS格≈2.0m
 * R9a-T4(13-4)/T8：btnRefill 已删（回满=面板开关 btn-deep-refill）·btnExit=槽体左上横排单源（深水不绘托盘→左空带·面板在右空带→构造性零交叠）；
 * R9a-T5(13-5)：thumb 缩略图列已删（形状=面板参数滑杆·geom 单源）·px0/px1=poly 实际左右界（异形外倾越出 left/right） */
  var cell=L.cell;
  var hCells=Math.min(DEEP_FULL_CELLS,Math.max(2.2,L.rows-1.35));
  var bottom=L.floorY-cell*0.45;
  var top=bottom-hCells*cell;
  var w=Math.min(cell*4.0,(L.W-L.trayW)*0.40);
  var cx=L.trayW+(L.W-L.trayW)*0.46;
  var g=S.deep.geom||DEEP_DEF_GEOM;
  var dg={top:top,bottom:bottom,left:cx-w/2,right:cx+w/2,cx:cx,w:w,shape:S.deep.shape,
    geom:{mode:g.mode,topW:g.topW,botW:g.botW,stretch:g.stretch},
    btnExit:{x:cell*1.35,y:L.y0+cell*0.5}};
  dg.poly=deepPoly(dg);
  dg.px0=Math.min.apply(null,dg.poly.map(function(q){return q[0];}));
  dg.px1=Math.max.apply(null,dg.poly.map(function(q){return q[0];}));
  return dg;
}
function deepPoly(dg){ /* R9a-T5(13-5) 形状参数单源轮廓（场景多边形·锁⑬原创绘制非sprite）：
 * 标准(mode0)=梯形族——顶宽 w*topW/底宽 w*botW（两=1=方池·旧梯形池=topW0.64 兼容映射）；
 * 异形(mode1)=阶梯腔基＋stretch——两柱绕各自底外角铰外倾（每侧顶外移 stretch*w*0.25→顶隙=基隙+stretch*w*0.5·底连通带高/宽不变） */
  var l=dg.left,r=dg.right,t=dg.top,b=dg.bottom,w=dg.w,g=dg.geom||DEEP_DEF_GEOM;
  if(g.mode===1){
    var lw=w*DEEP_BASE_STEP.lw,rw=w*DEEP_BASE_STEP.rw,jy=b-(b-t)*DEEP_BASE_STEP.jh;
    var s=Math.max(0,Math.min(1,g.stretch))*w*0.25;
    return [[l-s,t],[l+lw-s,t],[l+lw,jy],[r-rw,jy],[r-rw+s,t],[r+s,t],[r,jy],[r,b],[l,b],[l,jy]];
  }
  var tw=w*Math.max(0.35,Math.min(1,g.topW)), bw=w*Math.max(0.35,Math.min(1,g.botW));
  return [[dg.cx-tw/2,t],[dg.cx+tw/2,t],[dg.cx+bw/2,b],[dg.cx-bw/2,b]];
}
function deepRightXAt(dg,y){ /* R9a-T5：右壁 x 参数化现算（标准=顶宽→底宽线性·异形=柱外倾段线性/连通带段恒 right）——孔口/手轮/喷射原点/取样点共用单源 */
  var g=dg.geom||DEEP_DEF_GEOM, t=dg.top,b=dg.bottom,w=dg.w;
  if(g.mode===1){
    var jy=b-(b-t)*DEEP_BASE_STEP.jh, s=Math.max(0,Math.min(1,g.stretch))*w*0.25;
    if(y<=jy) return dg.right+s*(1-(y-t)/Math.max(1,jy-t));
    return dg.right;
  }
  var tw=Math.max(0.35,Math.min(1,g.topW)), bw=Math.max(0.35,Math.min(1,g.botW));
  var f=Math.max(0,Math.min(1,(y-t)/Math.max(1,b-t)));
  return dg.cx+w*(tw+(bw-tw)*f)/2;
}
function deepHoleXYi(i){ var dg=deepGeom(); var y=dg.top+(dg.bottom-dg.top)*DEEP_K[i];
  return {x:deepRightXAt(dg,y),y:y}; } /* T4：孔口=壁上真实洞口（非外置按钮）·R9a-T5 随 poly 参数现算 */
function deepWheelXYi(i){ var h=deepHoleXYi(i); return {x:h.x+cell1()*0.62,y:h.y}; } /* T4：外置红色手轮中心 */
function hitDeepWheel(p2){ for(var i=0;i<3;i++){ var w=deepWheelXYi(i);
  if(Math.hypot(p2.x-w.x,p2.y-w.y)<cell1()*0.30) return i; } return -1; }
function pointInPoly(poly,x,y){ var c=false;
  for(var i=0,j=poly.length-1;i<poly.length;j=i++){
    var xi=poly[i][0],yi=poly[i][1],xj=poly[j][0],yj=poly[j][1];
    if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi)) c=!c; }
  return c; }
function deepPolyArea(poly,yTop,yBot){ /* R9a-T5：poly∩水平带[yTop,yBot]面积扫描积分（水量守恒重解水面单源·锁⑭） */
  var N=48,acc=0;
  for(var i=0;i<N;i++){
    var ym=yTop+(yBot-yTop)*(i+0.5)/N, xs=[];
    for(var k=0;k<poly.length;k++){
      var pa=poly[k],pb=poly[(k+1)%poly.length];
      if((pa[1]>ym)!==(pb[1]>ym)) xs.push(pa[0]+(ym-pa[1])*(pb[0]-pa[0])/(pb[1]-pa[1]));
    }
    xs.sort(function(u,v){return u-v;});
    for(var q=0;q+1<xs.length;q+=2) acc+=(xs[q+1]-xs[q]);
  }
  return acc*(yBot-yTop)/N;
}
function deepApplyGeom(nxt,silent){ /* R9a-T5(13-5)：形状参数设定＝水量守恒重解水面 y 的连续形变（滑杆小步长→水面小步长·禁跳变·锁⑭；
 * 新容量<现水量时水面钳到顶（h 保持·水困槽内）；shape=兼容映射索引同步（DEEP_CAP_K/deepShape 探针口径） */
  var dsp=S.deep.sp, g=S.deep.geom||(S.deep.geom={mode:0,topW:1,botW:1,stretch:0});
  var dgO=deepGeom();
  var yO=dgO.bottom-Math.max(0,Math.min(1.04,dsp.h))*(dgO.bottom-dgO.top);
  var V=deepPolyArea(dgO.poly,Math.max(dgO.top,yO),dgO.bottom)+(dsp.excess||0); /* R9a 修正：钳顶困水余量计入真水量（前形钳顶后再切大容量形不得凭空丢水·连续守恒） */
  if(nxt.mode!==undefined) g.mode=nxt.mode?1:0;
  if(nxt.topW!==undefined) g.topW=Math.max(0.35,Math.min(1,nxt.topW));
  if(nxt.botW!==undefined) g.botW=Math.max(0.35,Math.min(1,nxt.botW));
  if(nxt.stretch!==undefined) g.stretch=Math.max(0,Math.min(1,nxt.stretch));
  S.deep.shape=(g.mode===1)?2:((g.topW<0.995||g.botW<0.995)?1:0);
  var dgN=deepGeom(), HN=Math.max(1,dgN.bottom-dgN.top);
  var capN=deepPolyArea(dgN.poly,dgN.top,dgN.bottom);
  if(capN>=V-1e-6){
    var lo=dgN.top,hi=dgN.bottom;
    for(var it=0;it<36;it++){ var mid=(lo+hi)/2;
      if(deepPolyArea(dgN.poly,mid,dgN.bottom)>V) lo=mid; else hi=mid; }
    var yN=(lo+hi)/2;
    var hN=Math.max(0,Math.min(1.04,(dgN.bottom-yN)/HN));
    dsp.h=hN; dsp.v*=0.35; dsp.excess=0; dsp.tPrev=Math.min(S.deep.refill?1:dsp.tPrev,Math.max(hN,0));
  }else{ dsp.excess=V-capN; } /* R9a：钳顶（h 保持·水面贴顶·困水余量记账 excess=V−capN·再切形不丢水） */
  if(!silent&&window.playClick)playClick();
}
function setDeepShape(i){ /* R9a-T5：兼容映射（0→标准全1/1→标准 topW 收=旧梯形 0.64/2→异形 stretch 中）——旧 deepSetShape/deepShape 探针口径保留 */
  i=Math.max(0,Math.min(2,i|0));
  var map=[{mode:0,topW:1,botW:1,stretch:0},{mode:0,topW:0.64,botW:1,stretch:0},{mode:1,topW:1,botW:1,stretch:0.5}];
  deepApplyGeom(map[i]);
}
function deepExitRect(){ /* R9a-T4(13-4)：退出钮横条 rect 单源（绘制/命中/探针同源现算） */
  var dg=deepGeom(), cell=L.cell, hw=cell*0.52, hh=cell*0.24;
  return {x:dg.btnExit.x,y:dg.btnExit.y,hw:hw,hh:hh,left:dg.btnExit.x-hw,right:dg.btnExit.x+hw,top:dg.btnExit.y-hh,bottom:dg.btnExit.y+hh};
}
function hitDeepBtn(p2){ var r=deepExitRect(); /* R9a-T4/T8：回满圆钮已删（面板开关）·退出=左上横条 rect 命中 */
  if(p2.x>=r.left&&p2.x<=r.right&&p2.y>=r.top&&p2.y<=r.bottom) return 'exit';
  return null; }
/* R9a-T6(13-6)：压强计坞单源（R11a-T3(15-3)：坞 x=拼接钮 btnExit.x 单源引用＝同竖线（左上退出钮正下方）·y 左下不变·避右下解说圆钮区·单源一处改命中/探针/绘制全随）——坞图标=压强计缩略实体·从坞拖出=建实例（同托盘 fromTray 拖影路径）·拖回=回收 */
function probeDockXYw(){ var cell=L.cell; return {x:deepGeom().btnExit.x,y:L.floorY-cell*0.7}; }
function hitProbeDock(p2){ var c=probeDockXYw(); return Math.hypot(p2.x-c.x,p2.y-c.y)<L.cell*0.45; }
/* R14a-T3(18-3)：切模式清瞬态（视觉层地面效果四数组·水量/物理零损）＋隐字幕条（.gvb-caption display:none 单源·
 * 下次 say() 时 vB-core render() 置回 display:flex 自动恢复=vB-core 零碰·__probe.transientsInfo 同源） */
function clearTransients(){ S.puddles=[]; S.ripples=[]; S.spills=[]; S.jets=[]; }
function hideCaptionBar(){ var el=document.querySelector('.gvb-caption'); if(el)el.style.display='none'; }
function enterDeep(){ leverSet(0); S.deep.on=true; clearTransients(); hideCaptionBar(); if(window.playClick)playClick(); } /* R15a-T2(19-2)：进深水=终止沙盒实验——leverSet(0) 断进出流（leverOpen/drainOpen 斜坡门外归零）＋清四瞬态数组＋deep.on=true（期间 stepSim 沙盒段整段跳过·水量冻结保留·事件字幕 trigger 闸抑制） */
function exitDeep(){ S.deep.on=false; S.deep.jetOn=false; S.atmPa=ATM_PA; clearTransients(); hideCaptionBar(); if(SFX.deepJet)SFX.deepJet(false); if(window.playClick)playClick(); } /* R11a-T7(15-7)：退深水=大气压回标准值（滑杆作用域收深水·syncDeepPanel key 随 atmPa 变→rng-atm/ro-atm UI 同步·沙盒空气读数=ATM_PA） */
function setDeepOn(b){ if(b) enterDeep(); else exitDeep(); } /* R9a-T2(13-2)：夹具开关（默认深水·沙盒案 ensureSandbox/深水案 ensureDeep） */
function toggleDeepHole(i){ S.deep.holes[i]=!S.deep.holes[i]; if(window.playDeepHole)playDeepHole(S.deep.holes[i]); }
function startDeepRefill(){ S.deep.refill=true; S.deep.sp.target=1; if(window.playDeepRefill)playDeepRefill(); }
function renderDeep(){ /* 已处于 render 的 dpr 变换内：不再 save/scale */
  var cell=L.cell, dg=deepGeom();
  var H=dg.bottom-dg.top, h=Math.max(0,Math.min(1,S.deep.sp.h));
  var waterY=dg.bottom-h*H, W2=cell*0.09;
  /* R9a-T8(13-8)：深水背景渐暗 mix(#eaf3f9,#000,1-S.atmPa/ATM_PA)（s2 R4c 范式·大气压滑杆单源联动） */
  var atmK=Math.max(0,Math.min(1,1-S.atmPa/ATM_PA));
  ctx.fillStyle='rgb('+Math.round(234*(1-atmK))+','+Math.round(243*(1-atmK))+','+Math.round(249*(1-atmK))+')';
  ctx.fillRect(0,0,L.W,L.H);
  var lblC=atmK>0.45?'#cfe0ee':'#2c4a68', blueC=atmK>0.45?'#8ec5f0':'#1f6fb2';
  var rlC=atmK>0.45?'rgba(207,224,238,':'rgba(44,74,104,';
  ctx.font='700 14px sans-serif';ctx.textAlign='left';ctx.textBaseline='top';ctx.fillStyle=lblC;
  ctx.fillText('深水槽 · 液体压强随深度增加（满槽≈'+(H/cell*DEEP_M_PER_CELL).toFixed(1)+'m）',dg.left-W2,L.y0-cell*0.1);
  /* R9a-T5(13-5)：左缘缩略图栈（绘制+点击）已删——形状=右面板参数滑杆（geom 单源·拖动=连续形变） */
  /* 水体（槽形多边形裁剪·面波连续·锁⑭：水位来自弹簧 sp.h 禁直赋·切形=形变连续） */
  ctx.save();
  ctx.beginPath();dg.poly.forEach(function(q,qi){ if(qi===0)ctx.moveTo(q[0],q[1]);else ctx.lineTo(q[0],q[1]); });ctx.closePath();
  ctx.clip();
  if(h>0.002){
    ctx.fillStyle='rgba(74,152,224,0.5)';
    ctx.fillRect(dg.px0-2,waterY,(dg.px1-dg.px0)+4,dg.bottom-waterY+2); /* R9a-T5：水体横界=poly 实际左右界（异形外倾越出 left/right） */
    ctx.strokeStyle='rgba(255,255,255,0.75)';ctx.lineWidth=2;
    ctx.beginPath();
    for(var x=dg.px0;x<=dg.px1;x+=4){
      var yy=waterY+Math.sin(x*0.06+S.t*2.2)*1.6*waterActivityDeep(); /* R14a-T2②(18-2)：深水槽面波振幅挂活动度（静止→0 液面平·喷射/回满留波） */
      if(x===dg.px0)ctx.moveTo(x,yy);else ctx.lineTo(x,yy);
    }
    ctx.stroke();
  }
  ctx.restore();
  /* 槽体：玻璃填充＋金属边框（T1 与水源同材质语言）＋底座托架（R9a-T7(13-7)：顶口金属沿 deepRimSegs 段整删——槽壁/底座/支架/水面/标尺/孔位零改）
   * R11a-T1(15-1)：槽顶开放描边——玻璃填充仍闭合 poly；金属边框改开放子路径（两端 y=top 的顶沿段跳过不描：左顶角→左壁下→底→右壁上→右顶角·不 closePath） */
  var mgd=ctx.createLinearGradient(dg.left,0,dg.right,0);
  mgd.addColorStop(0,'#8e9caa');mgd.addColorStop(0.35,'#c9d4de');mgd.addColorStop(0.7,'#a7b4c0');mgd.addColorStop(1,'#7e8c9a');
  ctx.beginPath();dg.poly.forEach(function(q,qi){ if(qi===0)ctx.moveTo(q[0],q[1]);else ctx.lineTo(q[0],q[1]); });ctx.closePath();
  ctx.fillStyle='rgba(214,230,240,0.28)';ctx.fill();
  var oSubs=[],oCur=null,oRim=0,oDrawn=0;
  for(var oi=0;oi<dg.poly.length;oi++){
    var oa=dg.poly[oi], ob=dg.poly[(oi+1)%dg.poly.length];
    if(Math.abs(oa[1]-dg.top)<0.5&&Math.abs(ob[1]-dg.top)<0.5){ oRim++; oCur=null; continue; } /* 顶沿段：不描（槽顶开放） */
    if(!oCur){ oCur=[oa]; oSubs.push(oCur); }
    oCur.push(ob); oDrawn++;
  }
  ctx.beginPath();
  oSubs.forEach(function(sp){ sp.forEach(function(q,qi){ if(qi===0)ctx.moveTo(q[0],q[1]);else ctx.lineTo(q[0],q[1]); }); });
  ctx.lineWidth=W2*1.7;ctx.strokeStyle=mgd;ctx.stroke();
  ctx.lineWidth=1.4;ctx.strokeStyle='rgba(40,50,60,0.7)';ctx.stroke();
  S.deepStroke={topRimStroked:0,rimSkipped:oRim,drawn:oDrawn,subs:oSubs.length}; /* 案90 构造旗：顶边描边恒0·壁/底段计数在 */
  ctx.fillStyle=mgd;ctx.fillRect(dg.px0-W2*1.5,dg.bottom+W2*0.5,(dg.px1-dg.px0)+W2*3,W2*1.5);
  ctx.strokeStyle='rgba(40,50,60,0.65)';ctx.lineWidth=1.2;
  ctx.strokeRect(dg.px0-W2*1.5,dg.bottom+W2*0.5,(dg.px1-dg.px0)+W2*3,W2*1.5);
  /* 左壁深度标尺（T1：DEEP_M_PER_CELL 单源·每0.5m一刻·米数标注·孔深=0.2/0.5/0.8m 与 DEEP_K 同口径·R26a方案A） */
  ctx.font='600 10px sans-serif';ctx.textAlign='right';ctx.textBaseline='middle';
  for(var md=0;md*cell<=H+1e-6;md+=0.5/DEEP_M_PER_CELL){
    var yy2=dg.top+md*cell, met=md*DEEP_M_PER_CELL, maj=Math.abs(met-Math.round(met))<1e-6;
    ctx.strokeStyle=rlC+(maj?'0.8)':'0.38)'); /* R9a-T8：标尺色随背景渐暗反相（可读性·刻度几何零改） */
    ctx.lineWidth=maj?1.6:1;
    ctx.beginPath();ctx.moveTo(dg.left-W2*1.2-(maj?10:6),yy2);ctx.lineTo(dg.left-W2*1.2,yy2);ctx.stroke();
    if(md>1e-9){ctx.fillStyle=lblC;ctx.fillText(met.toFixed(1)+'m',dg.left-W2*1.2-12,yy2);}
  }
  /* 当前水深读数（DEEP_M_PER_CELL 换算） */
  ctx.textAlign='left';ctx.font='700 12px sans-serif';ctx.fillStyle=blueC;
  ctx.fillText('水深 '+(h*H/cell*DEEP_M_PER_CELL).toFixed(2)+' m',dg.left-W2,dg.bottom+W2*2.2+8);
  /* T4 三孔＝真实孔口（暗洞+金属法兰圈+盖片）＋外置红色手轮阀（开=轮拧90°+盖片上收+喷射·「开」字钮已删·深度数字只在标尺） */
  for(var i2=0;i2<3;i2++){
    var hp2=deepHoleXYi(i2), wo=S.deep.wheel[i2], wx=hp2.x;
    /* 法兰圈＋暗洞 */
    ctx.fillStyle='#9fb0bf';
    ctx.beginPath();ctx.ellipse(wx,hp2.y,cell*0.085,cell*0.115,0,0,7);ctx.fill();
    ctx.strokeStyle='rgba(40,55,70,0.85)';ctx.lineWidth=1.6;ctx.stroke();
    ctx.fillStyle='#1d2833';
    ctx.beginPath();ctx.ellipse(wx+cell*0.015,hp2.y,cell*0.045,cell*0.075,0,0,7);ctx.fill();
    /* 盖片（关=封孔·开=上收 0.16cell·随 wheel 动画连续） */
    var cvy=hp2.y-wo*cell*0.16;
    ctx.fillStyle='rgba(163,180,196,0.96)';
    ctx.fillRect(wx-cell*0.025,cvy-cell*0.10,cell*0.075,cell*0.20);
    ctx.strokeStyle='rgba(40,55,70,0.7)';ctx.lineWidth=1.2;
    ctx.strokeRect(wx-cell*0.025,cvy-cell*0.10,cell*0.075,cell*0.20);
    /* 阀杆＋手轮 */
    var whx=wx+cell*0.62;
    ctx.strokeStyle='#7c8b99';ctx.lineWidth=cell*0.03;
    ctx.beginPath();ctx.moveTo(wx+cell*0.05,hp2.y);ctx.lineTo(whx-cell*0.13,hp2.y);ctx.stroke();
    ctx.save();ctx.translate(whx,hp2.y);ctx.rotate(wo*Math.PI/2);
    ctx.strokeStyle='#b03a3a';ctx.lineWidth=cell*0.045;ctx.lineCap='round';
    ctx.beginPath();ctx.arc(0,0,cell*0.20,0,7);ctx.stroke();
    ctx.lineWidth=cell*0.034;
    ctx.beginPath();ctx.moveTo(-cell*0.20,0);ctx.lineTo(cell*0.20,0);ctx.moveTo(0,-cell*0.20);ctx.lineTo(0,cell*0.20);ctx.stroke();
    ctx.fillStyle='#d45b5b';ctx.beginPath();ctx.arc(0,0,cell*0.05,0,7);ctx.fill();
    ctx.restore();
  }
  /* R9a-T4(13-4)/T8(13-8)：退出钮=槽体左上横排圆角条「管道拼接」（避右面板·rect 单源 deepExitRect）；回满圆钮已删（=面板 btn-deep-refill 开关） */
  var er=deepExitRect();
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(er.left,er.top,er.hw*2,er.hh*2,er.hh);else ctx.rect(er.left,er.top,er.hw*2,er.hh*2);
  ctx.fillStyle='rgba(255,255,255,0.92)';ctx.fill();
  ctx.strokeStyle='rgba(70,110,155,0.55)';ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle='#2c4a68';ctx.font='700 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText('管道拼接',er.x,er.y);
  /* R3a-T2 股流喷射：同孔 tagged 粒子连成水线（polyline 头粗尾细＋全程小水珠）·深孔喷得更远=初速√孔上水深
   * R10a-T1(14-1)：绘制窗口 26粒截断→全量（水线画到落地·稀疏断连判据/落地剔除/水洼涟漪零改）·ageF 归一化到全量长度·尾3珠→每颗粒子 r=cell*0.02 alpha0.5 圆点 */
  var jmY=0;
  for(var tb=0;tb<3;tb++){
    var tag='deep'+tb, pts=[];
    S.jets.forEach(function(j){ if(j.tag===tag) pts.push(j); });
    if(!pts.length) continue;
    var seg=pts.slice().reverse(); /* S.jets 序=发射序（旧→新）：反转后 seg[0]=孔口最新·全量窗口 */
    ctx.lineCap='round';
    for(var sI=0;sI<seg.length-1;sI++){
      var ja=seg[sI], jb=seg[sI+1];
      var dd=Math.hypot(jb.x-ja.x,jb.y-ja.y);
      if(dd>cell*0.35) continue; /* 稀疏断连（寿命尽头不硬连） */
      var ageF=sI/(seg.length-1); /* 0=孔口 → 1=尾端（全量归一化） */
      ctx.strokeStyle='rgba(80,160,235,'+(0.72*(1-ageF*0.55)).toFixed(3)+')';
      ctx.lineWidth=cell*(0.055-0.032*ageF);
      ctx.beginPath();ctx.moveTo(ja.x,ja.y);ctx.lineTo(jb.x,jb.y);ctx.stroke();
    }
    for(var tN=0;tN<seg.length;tN++){
      if(seg[tN].y>jmY) jmY=seg[tN].y; /* R10a-T1：绘制点最大y（世界·案88 jetDrawInfo 采样） */
      ctx.fillStyle='rgba(80,160,235,0.5)'; /* R10a-T1(14-1)：全程小水珠（替代仅尾3珠） */
      ctx.beginPath();ctx.arc(seg[tN].x,seg[tN].y,cell*0.02,0,7);ctx.fill();
    }
  }
  S.jetDrawMaxY=jmY;
  /* R15a-T2(19-2) 共享绘制退役：无tag jets 圆点＋共享 puddles 水洼两块整删（深水只绘 tagged deep0-2 股流＋ripples——沙盒共享数组不再跨绘·spills 原不绘于 renderDeep·生成侧沙盒段已门控冻结） */
  S.ripples.forEach(function(rp){
    var k=rp.age/rp.life, r=rp.r0+(rp.r1-rp.r0)*k;
    ctx.strokeStyle='rgba(90,170,235,'+(0.5*(1-k)).toFixed(3)+')';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.ellipse(rp.x,rp.y,r,r*0.24,0,0,7);ctx.stroke();
  });
  /* R9a-T6(13-6)：深水不绘托盘（drawTray 调用已删）——压强计坞（R10a-T2(14-2)：左下固定位单源 probeDockXYw·避右下解说圆钮区·缩略实体图标·从坞拖出=建实例/拖回=回收）＋压强计多实例（p=ρgh 复用锁②）＋拖影（R9a-T3：probe 拖影=实体 alpha1） */
  var dkc=probeDockXYw();
  ctx.save();
  ctx.fillStyle='rgba(255,255,255,0.5)';
  ctx.beginPath();ctx.arc(dkc.x,dkc.y,cell*0.44,0,7);ctx.fill();
  ctx.strokeStyle='rgba(70,110,155,0.5)';ctx.lineWidth=1.4;ctx.stroke();
  FLUID.draw(ctx,'pressure_probe',dkc.x,dkc.y,{cell:cell*0.5,rot:0,t:S.t,orient:1,press:0,memDir:{x:0,y:1},
    readText:'',subText:'',rangeIdx:0,rangeLabel:'',rhoK:S.density/1000});
  ctx.restore();
  drawProbes();
  drawDerive(); /* R18a-T2(22-2)：推导层深水分支入口（deep.on→drawDeriveDeep·沙盒分支零改·与沙盒 render 同序=probes 之后） */
  if(S.drag&&S.drag.type==='pressure_probe'){
    var prd3=(S.drag.probeUid!==undefined)?probeByUid(S.drag.probeUid):(S.drag.fromTray?S.dragGhost:null);
    S.probeDragAlpha=1; /* R9a-T3(13-3)：probe 拖影=实体（ghost 0.65→1·案82 绘制旗） */
    FLUID.draw(ctx,'pressure_probe',S.drag.x,S.drag.y,{cell:cell,rot:0,ghost:1,t:S.t,orient:1,
      press:prd3?prd3.press:0.2,memDir:{x:0,y:1},readText:prd3?fmtPa(prd3.disp):'',subText:(prd3&&prd3.mode==='atm')?prd3.sub:'',
      rangeIdx:prd3?(prd3.rangeIdx||0):0,rangeLabel:(RANGE[prd3?(prd3.rangeIdx||0):0]/1000)+'kPa'});
  }
  drawTrayBadge(); /* R8a-T1(12-1)：浮标真顶层（renderDeep 末端同规·深水 trayHover 恒-1=浮标不出） */
}

/* ---------- 主循环 ---------- */
var lastT=0,booted=false;
function frame(ts){
  var dt=Math.min(0.05,(ts-lastT)/1000||0.016); lastT=ts;
  var n=Math.min(8,Math.ceil(dt/SUB_DT)), sub=dt/n;
  for(var i=0;i<n;i++) stepSim(sub);
  render();
  syncLever(); /* R4b-T2：门控随拼拆实时刷新（≥2件连通分量才可用） */
  syncDeepPanel(); /* R9a-T8：深水卡组合/回满on态/大气压读数随态刷新·R13a-T1：吹风组合/card-blow 同步并入（key 含 gasMode/fanLevel） */
  syncVesselCard(); /* R13a-T5(17-5)：对照容器卡显隐每帧随条件（vessel 件在场且 V>0·R18a-T3：深水隐） */
  syncPresetUi(); /* R18a-T3(22-3)：对照容器钮深水隐每帧刷新 */
  syncDeriveUi(); /* R17a-T1(21-1)：推导钮水样门控每帧刷新（探头入/离水=显隐+推导自动关） */
  if(!booted){ booted=true;
    var bm=document.getElementById('boot-mask');
    if(bm){ bm.classList.add('off'); setTimeout(function(){ bm.parentNode&&bm.parentNode.removeChild(bm); },400); }
  }
  requestAnimationFrame(frame);
}

/* ---------- 交互（真 pointer 事件·第22条铁律） ---------- */
function evPos(e){
  var r=cv.getBoundingClientRect();
  return {x:e.clientX-r.left,y:e.clientY-r.top};
}
function hitPiece(p2){
  for(var i=S.pieces.length-1;i>=0;i--){
    var p=S.pieces[i];
    if(!p._o)continue;
    var ci=cellsRel(p.type,p.rot,p.mirror,p.bendR);
    var x0=p._o.x-ci.sx/2*cell1(), y0=p._o.y-ci.sy/2*cell1(); /* R4a-T3：bbox 按实际 origin 现算（tap 挂靠件 origin 不在格点上） */
    if(p2.x>=x0&&p2.x<=x0+ci.sx*cell1()&&p2.y>=y0&&p2.y<=y0+ci.sy*cell1()) return p;
  }
  return null;
}
function cell1(){return L.cell;}
function hitPlug(p2){
  for(var i=0;i<S.plugs.length;i++){ var pl=S.plugs[i];
    if(Math.hypot(p2.x-pl.x,p2.y-pl.y)<L.cell*0.24) return pl; }
  return null;
}
/* D2 命中（探头/风机·世界坐标现算禁像素缓存·红线17·R3b：拨盘/坞卡命中已删——朝向=右面板分段钮、拖出=托盘项） */
function probeXY(pr){ return {x:pr.fx*L.W,y:pr.fy*L.H}; }
function probeTipXY(pr){ /* R6a-T1(10-1)：针尖世界坐标单源=probeXY 原点+(0,tipLen·cell)——采样/读数/深度 h/标尺/推导全同源现算（红线17 resize 全量重算自动生效）；表体命中 hitProbe 与读数锚点分离 */
  var q=probeXY(pr);
  return {x:q.x,y:q.y+FLUID.PROBE_VIS.tipLen*L.cell};
}
function hitProbe(p2){ /* R4b-T3(8-4)：命中区随表盘新口径联动（PROBE_VIS 单源·命中区≥视觉区） */
  var PV=FLUID.PROBE_VIS;
  var hw=Math.max(PV.dialR,PV.bodyW*0.5)*L.cell*1.06;
  var top=(PV.dialR+0.18)*L.cell, bot=(PV.dialR*2+0.06)*L.cell;
  for(var i=S.probes.length-1;i>=0;i--){ var pr=S.probes[i],q=probeXY(pr);
    if(Math.abs(p2.x-q.x)<hw&&p2.y>q.y-top&&p2.y<q.y+bot) return pr; }
  return null;
}
function hitFan(p2){
  for(var i=0;i<S.fans.length;i++){ var f=S.fans[i];
    var cx=f.x+f.nx*L.cell*0.52, cy=f.y+f.ny*L.cell*0.52;
    if(Math.hypot(p2.x-cx,p2.y-cy)<L.cell*0.34) return f;
    if(Math.hypot(p2.x-f.x,p2.y-f.y)<L.cell*0.2) return f;
  }
  return null;
}
function clampProbeXY(p2){ return {x:Math.max(L.trayW+10,Math.min(L.W-16,p2.x)),y:Math.max(14,Math.min(L.H-16,p2.y))}; }
function hitTray(p2){
  var m=trayMetrics();
  var top=L.y0+m.titleH-8, bottom=L.y0+m.viewH;
  for(var i=0;i<TRAY.length;i++){ var c=trayItemCenter(i);
    if(c.y<top||c.y>bottom) continue; /* R1b：滚出可视带的项不命中 */
    if(Math.abs(p2.x-c.x)<L.trayW/2-4&&Math.abs(p2.y-c.y)<L.cell*0.45) return i; }
  return -1;
}
function occupied(col,row,sx,sy,skipUid){
  if(col<0||row<0||col+sx>L.cols||row+sy>L.rows) return true;
  for(var j=0;j<S.pieces.length;j++){
    var p2=S.pieces[j]; if(p2.uid===skipUid)continue;
    var ci2=cellsRel(p2.type,p2.rot,p2.mirror,p2.bendR);
    for(var k=0;k<ci2.rel.length;k++){
      var cc=p2.col+ci2.rel[k][0],cr=p2.row+ci2.rel[k][1];
      if(cc>=col&&cc<col+sx&&cr>=row&&cr<row+sy) return true;
    }
  }
  return false;
}
/* R15a-T3(19-3) T-tap 吸附退役说明：R4a-T3(8-2②A案)「拖件端口靠近他件管身中段(<SNAP_TOL·非端口段)→吸附成分支」的 tryTap 探测整块已删——
 * 连通只认端口-端口对齐容差（既有口径零改）；交叉摆放=两独立分量、件位各回各格（吸附位移源删除）；三通件=唯一三口件。
 * SNAP_TOL 常量为管塞/风机端口吸附另用（保留）；worldToLocal/worldToLocalDir/detachTap/rebuild taps 解算留为惰性防御（piece.tap/taps 源已灭·恒 no-op）。 */
/* R4a-T3 世界→局部（toWorld 逆变换·tap 锚点/分支法向共用） */
function worldToLocal(p,w){
  var vx=(w.x-p._o.x)/L.cell, vy=(w.y-p._o.y)/L.cell;
  var a=-(p.rot&3)*Math.PI/2, ca=Math.cos(a), sa=Math.sin(a);
  var rx=vx*ca-vy*sa, ry=vx*sa+vy*ca;
  return p.mirror?{x:-rx,y:ry}:{x:rx,y:ry};
}
function worldToLocalDir(p,v){
  var a=-(p.rot&3)*Math.PI/2, ca=Math.cos(a), sa=Math.sin(a);
  var rx=v.x*ca-v.y*sa, ry=v.x*sa+v.y*ca;
  return p.mirror?{x:-rx,y:ry}:{x:rx,y:ry};
}
function detachTap(pc){ /* 摘挂靠：分支侧清 tap；宿主健在则剪其孔口记录（孔随分支走·禁孤儿孔）——R15a-T3(19-3)：attachTap（pointerup 落位=宿主注册分支口）已整删，本函数留为惰性防御（pc.tap 恒 null） */
  if(!pc.tap) return;
  var h=byUid(pc.tap.host);
  if(h&&h.taps) h.taps=h.taps.filter(function(t){return t.branchUid!==pc.uid;});
  pc.tap=null;
}
/* R4a-T4(8-3) 件删除单入口：T-tap 清理（删分支→宿主剪孔；删宿主→分支退回普通网格件保留现格位）——R15a-T3(19-3)：tap 源已灭·清理分支恒 no-op（防御保留） */
function removePiece(uid){
  var pc=byUid(uid);
  if(pc){
    detachTap(pc);
    (pc.taps||[]).forEach(function(t){ var b=byUid(t.branchUid); if(b) b.tap=null; });
    pc.taps=null;
  }
  S.pieces=S.pieces.filter(function(x){return x.uid!==uid;});
}
function trySnap(drag,px,py){
  var ci=cellsRel(drag.type,drag.rot,drag.mirror,drag.bendR||0);
  var col=Math.round((px-L.x0)/L.cell-ci.sx/2), row=Math.round((py-L.y0)/L.cell-ci.sy/2);
  col=Math.max(0,Math.min(L.cols-ci.sx,col)); row=Math.max(0,Math.min(L.rows-ci.sy,row));
  var ok=!occupied(col,row,ci.sx,ci.sy,drag.uid);
  drag.snap={col:col,row:row,cells:ci.rel.map(function(r2){return [col+r2[0],row+r2[1]];}),ok:ok};
  return drag.snap;
}
cv.addEventListener('pointerdown',function(e){
  var p2=evPos(e);
  try{ cv.setPointerCapture(e.pointerId); }catch(_){}
  /* R9a 深水槽模式命中链：孔手轮→退出（槽体左上横条）→探头体→压强计坞（R9a-T5 缩略图/T8 回满圆钮/T6 托盘已删·坞=拖出建实例源·不进沙盒分支·沙盒状态保留） */
  if(S.deep.on){
    var dhi=hitDeepWheel(p2);
    if(dhi>=0){ toggleDeepHole(dhi); S.pdown={x:p2.x,y:p2.y,moved:false}; return; }
    var dbn=hitDeepBtn(p2);
    if(dbn==='exit'){ exitDeep(); S.pdown={x:p2.x,y:p2.y,moved:false}; return; }
    var ppd=hitProbe(p2);
    if(ppd){ S.selProbe=ppd.uid; syncEditUi(); /* R3b：选中探头→右面板出朝向分段钮 */
      S.drag={type:'pressure_probe',probeUid:ppd.uid,fromTray:false,x:p2.x,y:p2.y};
      S.pdown={x:p2.x,y:p2.y,moved:false}; return; }
    if(hitProbeDock(p2)){ /* R9a-T6(13-6)：从坞拖出=建实例（同托盘 fromTray 拖影路径·拖出即测） */
      S.drag={type:'pressure_probe',fromTray:true,fromDock:true,x:p2.x,y:p2.y};
      resetDragGhost();
      if(window.playPick)playPick();
      S.pdown={x:p2.x,y:p2.y,moved:false}; return; }
    S.pdown={x:p2.x,y:p2.y,moved:false}; return;
  }
  /* D2 命中链（R3b：拨盘/坞卡已删·朝向=右面板分段钮·拖出=托盘项）：探头体→风机→管塞→托盘→网格件 */
  var pp=hitProbe(p2);
  if(pp){ S.selProbe=pp.uid; syncEditUi(); /* R3b：选中探头→右面板出朝向分段钮 */
    S.drag={type:'pressure_probe',probeUid:pp.uid,fromTray:false,x:p2.x,y:p2.y};
    S.pdown={x:p2.x,y:p2.y,moved:false}; return; }
  var fh=hitFan(p2);
  if(fh){ S.drag={type:'water_source_fan',fromFan:fh,detached:false,x:p2.x,y:p2.y};
    S.pdown={x:p2.x,y:p2.y,moved:false}; return; }
  var pl=hitPlug(p2);
  if(pl){ /* 拔出管塞 */
    S.plugs=S.plugs.filter(function(x){return x!==pl;});
    if(window.playPlugOut)playPlugOut();
    rebuild();
    S.drag={type:'pipe_plug',fromTray:true,x:p2.x,y:p2.y,rot:0,mirror:false};
    S.pdown={x:p2.x,y:p2.y,moved:false};
    return;
  }
  var ti=hitTray(p2);
  if(ti>=0){
    S.drag={type:TRAY[ti].type,fromTray:true,x:p2.x,y:p2.y,rot:0,mirror:false,bendR:TRAY[ti].type==='pipe_bend90'?0.5:0};
    if(TRAY[ti].type==='pressure_probe') resetDragGhost(); /* R8a-T4：拖出即测 */
    if(window.playPick)playPick();
    S.pdown={x:p2.x,y:p2.y,moved:false};
    return;
  }
  var hp=hitPiece(p2);
  if(hp){
    /* R1b-B3：选中＋dwell 待定（不立即建 drag）——up 时位移≤阈值=点击旋转90°；move 超阈值晋升为拖动=移动 */
    S.sel=hp.uid; syncEditUi();
    S.pending={uid:hp.uid,x:p2.x,y:p2.y};
    S.pdown={x:p2.x,y:p2.y,moved:false};
    return;
  }
  S.sel=null; S.selProbe=null; syncEditUi();
  S.pdown={x:p2.x,y:p2.y,moved:false};
});
cv.addEventListener('pointermove',function(e){
  var p2=evPos(e);
  S.trayHover=S.deep.on?-1:hitTray(p2); /* R4a-T5(8-7)：hover 托盘项→drawTray 画名字浮标（离开即隐）·R9a-T6：深水不绘托盘→恒-1 */
  if(S.pdown&&Math.hypot(p2.x-S.pdown.x,p2.y-S.pdown.y)>4) S.pdown.moved=true;
  if(S.pending&&Math.hypot(p2.x-S.pending.x,p2.y-S.pending.y)>dwellPx()){ /* B3 dwell 晋升：待定→拖动 */
    var pcp=byUid(S.pending.uid);
    if(pcp) S.drag={type:pcp.type,uid:pcp.uid,fromTray:false,x:p2.x,y:p2.y,rot:pcp.rot,mirror:pcp.mirror,bendR:pcp.bendR,snap:null};
    S.pending=null;
  }
  if(S.drag){
    S.drag.x=p2.x; S.drag.y=p2.y;
    if(S.drag.type==='pressure_probe'){
      if(S.drag.probeUid!==undefined){ /* 已放实例跟手（E1-P4 深度扫描＝拖动中读数实时变） */
        var pr=probeByUid(S.drag.probeUid);
        if(pr){ var cp=clampProbeXY(p2); pr.fx=cp.x/L.W; pr.fy=cp.y/L.H; }
      }
    }else if(S.drag.type==='pipe_plug'||S.drag.type==='water_source_fan'){
      if(S.drag.fromFan&&!S.drag.detached&&S.pdown&&S.pdown.moved){ /* 风机拔出（拖离＝拆回托盘） */
        S.fans=S.fans.filter(function(f){return f!==S.drag.fromFan;});
        S.drag.detached=true; rebuild();
        S.comps.forEach(function(c){c.routeDirty=true;});
        if(window.playPlugOut)playPlugOut();
        if(!S.fans.length&&S.gasMode) setGasMode(false); /* R11a-T5(15-5)：移除最后一个风机=关吹风（gasMode=false+leverSet(0) 拨杆恢复·setGasMode 单源承载） */
      }
      S.hoverPort=null;
      var best=1e9;
      S.pieces.forEach(function(pc){
        pc._ports.forEach(function(pt){
          var nd=S.nodes[pt.key];
          if(nd&&nd.ports.length>1)return; /* 已对接 */
          if(plugAt(pt.key))return;
          if(fanAt(pt.key))return;
          var d=Math.hypot(p2.x-pt.x,p2.y-pt.y);
          if(d<L.cell*SNAP_TOL&&d<best){best=d;S.hoverPort=pt;}
        });
      });
    }else{
      if(S.drag.type!=='deep_tank'){ /* R1a-T2 深水槽=模式开关件：不进网格吸附（cells 空）·R15a-T3(19-3)：管身中段 T-tap 探测退役→网格吸附=唯一落位路径（连通只认端口-端口对齐容差·交叉摆放=两独立分量） */
        trySnap(S.drag,p2.x,p2.y);
      }
    }
  }
});
cv.addEventListener('pointerup',function(e){
  var p2=evPos(e);
  if(S.pending){ /* B3：未晋升=短按——位移≤dwell 阈值→点击旋转90°；>阈值（无 move 事件的跳跃指针兜底）→现场晋升走拖动落位 */
    var pcp=byUid(S.pending.uid);
    if(pcp&&Math.hypot(p2.x-S.pending.x,p2.y-S.pending.y)<=dwellPx()){
      rotateSelected(pcp);
      S.pending=null; S.pdown=null; return;
    }
    if(pcp) S.drag={type:pcp.type,uid:pcp.uid,fromTray:false,x:p2.x,y:p2.y,rot:pcp.rot,mirror:pcp.mirror,bendR:pcp.bendR,snap:null};
    S.pending=null;
  }
  if(S.drag){
    var d=S.drag;
    /* T3(4-3)：点托盘「深水槽」不拖＝进入；拖到画布区(x≥L.x0)＝同语义进入；拖回托盘区＝取消无事发生 */
    if(d.type==='deep_tank'){
      if(!(S.pdown&&S.pdown.moved)) enterDeep();
      else if(p2.x>=L.x0) enterDeep();
      S.drag=null; S.pdown=null; return;
    }
    if(d.type==='pressure_probe'){
      var ti4=hitTray(p2), onTrayProbe=!S.deep.on&&ti4>=0&&TRAY[ti4].type==='pressure_probe';
      var onDock=S.deep.on&&hitProbeDock(p2); /* R9a-T6(13-6)：深水拖回坞=回收（沙盒=拖回托盘删·原路径保留） */
      if(d.probeUid!==undefined){
        if(onTrayProbe||onDock||(!S.deep.on&&p2.x<L.x0-L.cell*0.4)) removeProbe(d.probeUid); /* 拖回托盘＝删（E1-P10·R3b 坞已退役） */
      }else{
        if(!onTrayProbe&&!onDock&&p2.x>=L.x0-L.cell*0.4){ var cp2=clampProbeXY(p2); addProbe(cp2.x,cp2.y,S.dragGhost); } /* 上限3静默（addProbe内判）·R8a-T4：拖影末值无缝续接 */
      }
    }else if(d.type==='pipe_plug'||d.type==='water_source_fan'){
      if(S.hoverPort){
        if(d.type==='pipe_plug'){
          var pk2=S.hoverPort.key, ph=null;
          /* 冻结臂液面=塞入时刻该分量液面：先于 rebuild 从旧分量捕获（旧拓扑此刻仍有效） */
          S.comps.forEach(function(c){ if(c.nodes[pk2]&&c.V>1e-4){ ph=(c.h!==undefined?c.h:(c.sp?c.sp.h:null)); } });
          S.plugs.push({key:pk2,x:S.hoverPort.x,y:S.hoverPort.y,
            nx:S.hoverPort.nx,ny:S.hoverPort.ny,anim:0});
          rebuild();
          if(S.arms[pk2]&&ph!==null) S.arms[pk2].h=ph;
          if(window.playPlugIn)playPlugIn();
          rebuild();
        }else{
          S.fans.push({key:S.hoverPort.key,x:S.hoverPort.x,y:S.hoverPort.y,nx:S.hoverPort.nx,ny:S.hoverPort.ny,spin:0});
          rebuild();
          S.comps.forEach(function(c){c.routeDirty=true;});
          if(window.playSnap)playSnap();
          if(!S.gasMode) setGasMode(true); /* R11a-T5(15-5)：放置风机=开吹风（gasMode=true+leverSet(0) 注水拨杆自动关·setGasMode 单源承载） */
        }
      }else if(d.type==='water_source_fan'&&d.fromFan&&!d.detached&&!(S.pdown&&S.pdown.moved)){
        cycleFanLevel(); /* 点风机不拖＝档位循环 关→1→2→3 */
      }
      S.hoverPort=null;
    }else{
      if(!d.fromTray&&d.uid!==undefined&&hitTray(p2)>=0){ /* R15a-T3(19-3)：T-tap 吸附落位分支（attachTap 优先于网格吸附/回收）已整删——落位=网格吸附/托盘回收两径 */
        /* R1a-T6→R4a-T4(8-3)：拖回托盘回收——松手条件=hitTray(p2)>=0 与高亮命中区同源（件删除·回收轻响） */
        removePiece(d.uid);
        if(S.sel===d.uid)S.sel=null;
        syncEditUi();
        if(window.playRecycle)playRecycle(); else if(window.playDrop)playDrop();
        rebuild();
      }else{
        var snap=trySnap(d,p2.x,p2.y);
        if(snap.ok){
          if(d.fromTray){
            S.pieces.push({uid:S.uidSeq++,type:d.type,col:snap.col,row:snap.row,rot:d.rot,mirror:d.mirror,bendR:d.type==='pipe_bend90'?(d.bendR||0):0,open:0});
          }else{
            var pc=byUid(d.uid);
            if(pc){ detachTap(pc); pc.col=snap.col; pc.row=snap.row; } /* R4a-T3：网格重落位=摘离旧 tap 挂靠 */
          }
          if(window.playSnap)playSnap();
          rebuild();
        }
      }
    }
    S.drag=null;
  }
  S.pdown=null;
});
cv.addEventListener('pointercancel',function(){ S.drag=null;S.pdown=null;S.pending=null;S.hoverPort=null;S.trayHover=-1; });
cv.addEventListener('pointerleave',function(){ S.trayHover=-1; }); /* R4a-T5(8-7)：离开画布浮标即隐 */
/* R1b-B9 滚轮：托盘区=side-dock 纵向滚动；底部控制栏带=横向滚动（zone pointer-events:none 滚轮落到画布·窄档可达性） */
cv.addEventListener('wheel',function(e){
  var p2=evPos(e);
  if(p2.x<L.x0-L.cell*0.4){ /* R3b：深水槽内托盘常显（探头唯一来源）·滚轮不挡 */
    var m=trayMetrics();
    if(m.maxScroll>0){ S.trayScroll=Math.max(0,Math.min(m.maxScroll,S.trayScroll+e.deltaY)); e.preventDefault(); }
    return;
  }
  if(p2.y>L.H-60){
    var zb=document.getElementById('zone-bottom');
    if(zb&&zb.scrollWidth>zb.clientWidth){ zb.scrollLeft+=e.deltaY; e.preventDefault(); }
  }
},{passive:false});

/* ---------- DOM 控制栏 ---------- */
var $=function(id){return document.getElementById(id);};
function bind(id,fn){ var el=$(id); if(el)el.addEventListener('click',fn); }

/* ---------- R4b-T2(8-6) 三档弹簧拨杆＝唯一注水入口（水源件与「开始注水」钮一并退役） ----------
 * 左档=momentary：按住注水·松手弹簧回正中档；中档=off；右档=latch：卡住常开流水·再拨回中才停（操作方向左→右）。
 * 门控：存在≥2 件的连通分量才可用，否则整杆置灰禁用（pointer 不响应＋视觉灰）；单件/空场=灰。
 * 物理接线：lever!==0 → S.valveOpen=true → 既有五态注水状态机走通（锁⑭弹簧连续·溢出/涓流保留）。
 * 音效：档位切换调既有 playValve()（禁新增音频）。探针只读 leverInfo()/__exp.leverState()·夹具走真 pointer 拨 DOM（禁写钩子）。 */
function leverEnabled(){ /* R6a-T2(10-3)：门控=单连通系统——全场管件同属一个连通分量且≥2件（comps.length===1 && 分量件数≥2 && 分量件数===netPieces）；
  * 两套独立系统/单件/空场=灰（管件=PIPE_FAM·deep_tank/压强计/风机不计入）；
  * R11a-T5(15-5)：纳入 !gasMode——吹风模式下拨杆灰（风机出入=模式开关·恢复=收起风机或关吹风·诊断=__probe.gateInfo） */
  if(S.gasMode) return false;
  var net=0;
  S.pieces.forEach(function(p){ if(PIPE_FAM[p.type]) net++; });
  if(S.comps.length!==1||net<2) return false;
  var uids={}; S.comps[0].edges.forEach(function(e){ uids[e.uid]=1; });
  var n=Object.keys(uids).length;
  return n>=2&&n===net;
}
function leverSet(pos){
  pos=Math.max(-1,Math.min(2,pos|0)); /* R6a-T5(10-6)：档位域 -1/0/1/2（2=下档放水 momentary） */
  if(pos===S.lever){ syncLever(); return; }
  S.lever=pos;
  S.valveOpen=(pos!==0);
  if(window.playValve)playValve();
  syncLever();
}
function leverZone(clientX,clientY){ /* R11a-T6(15-6)：十字二维分区——竖支带（vtrack rect 内且 |x−cx|≤竖支半宽）=2 放水；否则横轨三分区（语义零改）；
  * 按下后 pointermove 跨区实时切档（横轨按住拖入竖支=放水 momentary·松手回中=release() 同源）·竖支直按保留（vt 独立 pointerdown） */
  var el=$('lever-track'); if(!el) return 0;
  var vt=$('lever-vtrack');
  if(vt&&clientY!==undefined){
    var vr=vt.getBoundingClientRect();
    if(clientY>=vr.top&&clientY<=vr.bottom&&Math.abs(clientX-(vr.left+vr.width/2))<=vr.width/2) return 2;
  }
  var r=el.getBoundingClientRect(), f=(clientX-r.left)/Math.max(1,r.width);
  return f<1/3?-1:(f<2/3?0:1);
}
var leverHold=false, vtHold=false, leverUi={pos:null,dis:null};
function syncLever(){
  var el=$('lever-water'); if(!el) return;
  var en=leverEnabled();
  if(leverUi.pos!==S.lever){ el.setAttribute('data-pos',S.lever===2?'down':String(S.lever)); leverUi.pos=S.lever; } /* R6a-T5(10-6)：下档 data-pos='down' */
  if(leverUi.dis!==!en){ el.classList.toggle('dis',!en); leverUi.dis=!en; }
  var cap=$('lever-state');
  if(cap){ var txt=!en?(S.gasMode?'吹风模式·不注水（收起风机或关吹风即恢复）':'需≥2件连通·单系统'):(S.lever===-1?'注水·按住':(S.lever===1?'流水·常开':(S.lever===2?'放水·按住':'关'))); /* R11a-T5(15-5)：吹风门控 cap 专用文案 */
    if(cap.textContent!==txt) cap.textContent=txt; }
  /* R13a-T2(17-2)：流水三档分段钮——仅右档流水 latch(S.lever===1) 滑出显示（其余档 display:none）·on 态=S.flowKTgt 单源镜 */
  var segF=$('seg-flowrate');
  if(segF){ var wSeg=(S.lever===1)?'':'none'; if(segF.style.display!==wSeg) segF.style.display=wSeg; }
  [[FLOWK_LOW,'btn-flow-low'],[FLOWK_MID,'btn-flow-mid'],[FLOWK_HIGH,'btn-flow-high']].forEach(function(e3){
    var b=$(e3[1]); if(!b) return;
    var on3=Math.abs(S.flowKTgt-e3[0])<1e-9;
    if(b.classList.contains('on')!==on3) b.classList.toggle('on',on3);
  });
  /* R5a-T3(9-3)：拨杆随面板常驻→门控开合每帧刷新面板显隐（拼好单系统≥2件即出面板·拆散收干净）；
   * R6a-T3(10-4)：选中压强计不再因朝向卡显示（朝向卡已删·其余卡逻辑不变） */
  var panel=$('panel-right');
  if(panel){ var want=panelVisible()?'flex':'none'; if(panel.style.display!==want)panel.style.display=want; } /* R9a-T8：深水恒显（panelVisible 单源） */
}
(function bindLever(){
  var trk=$('lever-track'); if(!trk) return;  function release(){ if(!leverHold) return; leverHold=false;
    if(S.lever===-1||S.lever===2) leverSet(0); /* 左档 momentary：松手弹簧回正中档·R11a-T6：横轨拖入竖支的放水档同规回中 */ }
  trk.addEventListener('pointerdown',function(e){
    if(!leverEnabled()){ syncLever(); return; } /* 门控：整杆置灰禁用 */
    leverHold=true;
    try{ trk.setPointerCapture(e.pointerId); }catch(_){}
    leverSet(leverZone(e.clientX,e.clientY));
    e.preventDefault();
  });
  trk.addEventListener('pointermove',function(e){
    if(!leverHold||!leverEnabled()) return;
    leverSet(leverZone(e.clientX,e.clientY)); /* R11a-T6：跨区实时切档（二维分区） */
  });
  trk.addEventListener('pointerup',release);
  trk.addEventListener('pointercancel',release);
  /* R6a-T5(10-6)：十字拨杆竖直下支＝放水档（momentary：按住放水·松手弹回中档·门控同 leverEnabled） */
  var vt=$('lever-vtrack');
  if(vt){
    function vRelease(){ if(!vtHold) return; vtHold=false;
      if(S.lever===2) leverSet(0); }
    vt.addEventListener('pointerdown',function(e){
      if(!leverEnabled()){ syncLever(); return; }
      vtHold=true;
      try{ vt.setPointerCapture(e.pointerId); }catch(_){}
      leverSet(2);
      e.preventDefault();
    });
    vt.addEventListener('pointerup',vRelease);
    vt.addEventListener('pointercancel',vRelease);
  }
})();
/* R13a-T2(17-2)：流水三档分段钮绑定——S.flowKTgt 单源（0.6/1/1.4）·切档 0.3s 斜坡由 stepSim 承载（锁⑭）·on 态镜=syncLever 每帧 */
function setFlowK(v){ S.flowKTgt=v; if(window.playClick)playClick(); }
bind('btn-flow-low',function(){ setFlowK(FLOWK_LOW); });
bind('btn-flow-mid',function(){ setFlowK(FLOWK_MID); });
bind('btn-flow-high',function(){ setFlowK(FLOWK_HIGH); });

bind('btn-reset',function(){ resetAll(); if(window.playClick)playClick(); });
bind('btn-slow',function(){ S.slow=!S.slow; this.classList.toggle('on',S.slow); if(window.playClick)playClick(); });
/* R13a-T4(17-4)：btn-narr DOM+bind 已删——语音引导唯一入口=教师 FAB（vB-core·播控逻辑零改） */
bind('btn-full',function(){ /* R4b-T5(8-9)：全屏 toggle（原只 request 无 exit）·含 webkit 前缀兜底 */
  var el=document.documentElement;
  var cur=document.fullscreenElement||document.webkitFullscreenElement;
  if(cur){
    var ex=document.exitFullscreen||document.webkitExitFullscreen;
    if(ex){ try{ var pe=ex.call(document); if(pe&&pe.catch)pe.catch(function(err){console.warn('[C9] 退出全屏失败:',err&&err.message);}); }catch(err){ console.warn('[C9] 退出全屏失败:',err.message); } }
    return;
  }
  var req=el.requestFullscreen||el.webkitRequestFullscreen;
  if(req){ try{ var pr=req.call(el); if(pr&&pr.catch)pr.catch(function(err){console.warn('[C9] 全屏失败:',err&&err.message);}); }catch(err){ console.warn('[C9] 全屏失败:',err.message); } }
});
function syncFullBtn(){ /* R4b-T5(8-9)：fullscreenchange → 文案「全屏」⇋「退出全屏」 */
  var b=$('btn-full'); if(!b) return;
  var on=!!(document.fullscreenElement||document.webkitFullscreenElement);
  var txt=on?'退出全屏':'全屏';
  if(b.textContent!==txt) b.textContent=txt; /* R19a-T1(23-1)：b.title 同步写点撤（title 全撤·文案即无障碍名） */
}
/* R1b-B3：点击场上件=旋转90°（旋转⟳钮已删·原钮逻辑单源提取·越界/重叠回退不变） */
function leverState(){ return S.lever; } /* R4b-T2：只读档位 -1=左档注水(momentary) / 0=中档关 / 1=右档流水(latch) */
function rotateSelected(p){
  if(!p)return;
  if(p.tap){ /* R4a-T3：tap 挂靠件旋转=绕 tap 点自转（relRot+1·世界锚点不变·origin 由 rebuild 现算） */
    var ht=byUid(p.tap.host);
    if(ht){ p.tap.relRot=(p.tap.relRot+1)&3; p.rot=(ht.rot+p.tap.relRot)&3;
      if(window.playRotateK)playRotateK(); rebuild(); S.comps.forEach(function(c){c.routeDirty=true;}); return; }
    p.tap=null;
  }
  var oldRot=p.rot;
  p.rot=(p.rot+1)&3;
  var ci=cellsRel(p.type,p.rot,p.mirror,p.bendR);
  if(occupied(p.col,p.row,ci.sx,ci.sy,p.uid)){ /* 旋转后越界/重叠：尝试原位合法否则回退 */
    var ok2=false;
    for(var dr=0;dr<=Math.max(0,L.rows-p.row-ci.sy);dr++){
      if(!occupied(p.col,p.row+dr,ci.sx,ci.sy,p.uid)){p.row+=dr;ok2=true;break;}
    }
    if(!ok2){p.rot=oldRot;return;}
    if(window.playRotateK)playRotateK(); rebuild();
  }else{ if(window.playRotateK)playRotateK(); rebuild(); }
  S.comps.forEach(function(c){c.routeDirty=true;});
}
bind('btn-mirror',function(){ /* 现族全件旋转对称：按钮置灰（title 已释因）·保留结构位（R1b 迁入右侧面板） */ });
var rngBend=$('rng-bend'),roBend=$('ro-bend');
if(rngBend) rngBend.addEventListener('input',function(){
  var p=S.sel!==null?byUid(S.sel):null;
  if(p&&p.type==='pipe_bend90'){ p.bendR=parseFloat(this.value); if(roBend)roBend.textContent=p.bendR.toFixed(2); rebuild(); }
});
function panelVisible(){ /* R5a-T3(9-3)：拨杆归列面板首卡→门控开放(单系统≥2件)时面板须常驻（注水入口可达）；
  * 未选中且门控关=收干净（㉒㊹沙盒口径不破）；R9a-T8(13-8)：深水模式恒 true（深水卡组合常驻）；
  * R11a-T5(15-5)：吹风模式常驻（灰拨杆+cap「吹风模式·不注水」可见化·旧口径 gasMode 下 leverEnabled 恒真的面板可见性等价保留） */
  return !!(S.deep.on||S.sel!==null||S.gasMode||leverEnabled());
}
function syncEditUi(){
  var p=S.sel!==null?byUid(S.sel):null;
  var panel=$('panel-right'); if(panel)panel.style.display=panelVisible()?'flex':'none'; /* R3b-T4+R5a-T3：选中或拨杆门控开放即出面板·否则收干净 */
  var cp=$('card-part'); if(cp)cp.style.display=p?'':'none';
  var wrapB=$('wrap-bend');
  if(wrapB)wrapB.style.display=(p&&p.type==='pipe_bend90')?'flex':'none';
  if(p&&p.type==='pipe_bend90'&&rngBend){rngBend.value=p.bendR||0;if(roBend)roBend.textContent=(p.bendR||0).toFixed(2);}
  /* R6a-T3(10-4)：压强计朝向卡连同三向分段钮与 .on 同步已删——「直接移动就能显示同深压强」；pr.orient 默认1保留·测试口=__probe.setOrient */
}
/* R9a-T8(13-8)：深水面板换血——深水：拨杆卡/部件卡隐·形状卡(T5)/深水卡(回满+大气压)/密度卡显；沙盒：原组合恢复＋panelVisible 原逻辑（syncLever/syncEditUi 承载）。
 * 状态变化才写 DOM（key 比对·每帧调用零抖动）；大气压读数框/滑杆值/回满钮 on 态/形状滑杆禁用态同源刷新
 * R13a-T1(17-1)：吹风组合并入——gasMode：card-blow 显（吹风开关 on 态+三档分段钮单源镜）·lever/part/density 隐；收风机恢复原组合（深水时 deep 卡照旧） */
var deepUiLast=null;
function syncDeepPanel(){
  var d=S.deep.on, g=S.deep.geom||DEEP_DEF_GEOM, gas=!!S.gasMode;
  var key=[d,gas,S.fanLevel,S.deep.refill,Math.round(S.atmPa),g.mode,+g.topW.toFixed(3),+g.botW.toFixed(3),+g.stretch.toFixed(3),S.sel!==null].join('|');
  if(key===deepUiLast) return;
  deepUiLast=key;
  var lw=$('lever-water'),cp=$('card-part'),cd=$('card-deep'),cs=$('card-deepshape'),cb=$('card-blow'),cden=$('card-density');
  if(lw)lw.style.display=(d||gas)?'none':'';
  if(cp)cp.style.display=(d||gas)?'none':((S.sel!==null&&byUid(S.sel))?'':'none');
  if(cd)cd.style.display=d?'':'none';
  if(cs)cs.style.display=d?'':'none';
  if(cden)cden.style.display=gas?'none':''; /* R13a-T1：吹风隐密度卡（深水组合照旧显） */
  if(cb)cb.style.display=gas?'':'none';
  syncFanUi(); /* R13a-T1：吹风开关/风速分段钮 on 态=fanLevel 单源镜（key 含 fanLevel→变化才刷新） */
  var br=$('btn-deep-refill'); if(br)br.classList.toggle('on',!!(d&&S.deep.refill));
  var ra=$('ro-atm'); if(ra)ra.textContent=(S.atmPa/1000).toFixed(1)+' kPa';
  var rg=$('rng-atm'); if(rg&&Math.abs(parseFloat(rg.value)-S.atmPa)>1)rg.value=String(Math.round(S.atmPa));
  var m0=$('btn-deep-std'),m1=$('btn-deep-alt');
  if(m0)m0.classList.toggle('on',g.mode===0);
  if(m1)m1.classList.toggle('on',g.mode===1);
  var rt=$('rng-deep-topw'),rb=$('rng-deep-botw'),rs=$('rng-deep-stretch');
  if(rt){rt.value=g.topW;rt.disabled=g.mode!==0;}
  if(rb){rb.value=g.botW;rb.disabled=g.mode!==0;}
  if(rs){rs.value=g.stretch;rs.disabled=g.mode!==1;}
  /* R11a-T2(15-2)：滑杆按型显隐——标准(mode0)=上底/下底显·拉伸隐；异形(mode1)=只显拉伸；切档即切换 display·滑杆值各自保留（geom 单源回写） */
  var wrt=$('row-deep-topw'),wrb=$('row-deep-botw'),wrs=$('row-deep-stretch');
  if(wrt)wrt.style.display=g.mode===0?'':'none';
  if(wrb)wrb.style.display=g.mode===0?'':'none';
  if(wrs)wrs.style.display=g.mode===1?'':'none';
  var ot=$('ro-deep-topw'),ob=$('ro-deep-botw'),os=$('ro-deep-stretch');
  if(ot)ot.textContent=g.topW.toFixed(2);
  if(ob)ob.textContent=g.botW.toFixed(2);
  if(os)os.textContent=g.stretch.toFixed(2);
}
bind('btn-deep-std',function(){ deepApplyGeom({mode:0}); }); /* T5：型分段（标准/异形） */
bind('btn-deep-alt',function(){ deepApplyGeom({mode:1}); });
bind('btn-deep-refill',function(){ if(S.deep.on) startDeepRefill(); }); /* T8：回满开关钮（同 startDeepRefill 语义） */
(function bindDeepCtl(){
  var rgA=$('rng-atm');
  if(rgA)rgA.addEventListener('input',function(){ var v=parseFloat(this.value); if(!isNaN(v)) S.atmPa=Math.max(0,Math.min(ATM_PA,v)); }); /* T8：大气压滑杆=S.atmPa 单源 */
  function bindShape(id,key){ var el=$(id); if(el)el.addEventListener('input',function(){
    var v=parseFloat(this.value); if(!isNaN(v)){ var o={}; o[key]=v; deepApplyGeom(o,true); } }); } /* T5：拖动=连续形变（silent=免点击音刷屏） */
  bindShape('rng-deep-topw','topW'); bindShape('rng-deep-botw','botW'); bindShape('rng-deep-stretch','stretch');
})();
/* R3b-T4：分组卡折叠钮（▸/▾）＋液体密度/弯曲半径 ◀▶ 微调步进（复用既有 input 事件链·零新物理） */
function bindCard(togId,bodyId){
  bind(togId,function(){ var b=$(bodyId); if(!b)return;
    var t=$(togId); var c=b.classList.toggle('collapsed'); if(t)t.textContent=c?'▸':'▾';
    if(window.playClick)playClick(); });
}
bindCard('tog-part','body-part'); bindCard('tog-density','body-density'); bindCard('tog-deepshape','body-deepshape'); bindCard('tog-deep','body-deep'); /* R9a-T5/T8：形状卡/深水卡折叠钮同规 */
bindCard('tog-blow','body-blow'); bindCard('tog-vessel','body-vessel'); /* R13a-T1/T5：吹风卡/对照容器卡折叠钮同规 */
/* R13a-T5(17-5) 对照容器卡：vessel 件在场且其分量 V>0 → 卡显（每帧随条件·key 去抖）；一键钮=两容器各注 VESSEL_V（同质量水语义·presetVessels 注入同式：V 置值+弹簧自底连续上升=注入动画·锁⑭显示链承载） */
function vesselUidSet(){ var u={}; S.pieces.forEach(function(p){ if(p.type==='vessel_wide'||p.type==='vessel_tall') u[p.uid]=1; }); return u; }
function vesselActive(){
  var u=vesselUidSet(); if(!Object.keys(u).length) return false;
  var v=0;
  S.comps.forEach(function(c){
    var hit=(c.edges||[]).some(function(e){return u[e.uid];}); /* comp 无 pieces 成员：边集 e.uid=件 uid（rebuild 物化单源） */
    if(hit&&c.V>0) v+=c.V;
  });
  return v>0;
}
var vesselUiLast=null;
function syncVesselCard(){
  var on=vesselActive()&&!S.deep.on, key=on?'1':'0'; /* R18a-T3(22-3)：对照容器卡深水隐——显隐条件增补 !deep.on（原 vessel&&V>0 保留·已置 vessel 件零删零改·回拼接恢复） */
  if(key===vesselUiLast) return;
  vesselUiLast=key;
  var el=$('card-vessel'); if(el)el.style.display=on?'':'none';
}
/* R18a-T3(22-3) 对照容器钮深水隐单源：btn-preset display=deep.on?'none':''（frame 每帧刷新·缓存比较免 DOM 白写·syncAllUi 亦经此口） */
var presetUiLast=null;
function syncPresetUi(){
  var vis=!S.deep.on, key=vis?'1':'0';
  if(key===presetUiLast) return; presetUiLast=key;
  var b=$('btn-preset'); if(b)b.style.display=vis?'':'none';
}
bind('btn-vessel-fill',function(){
  var u=vesselUidSet();
  S.comps.forEach(function(c){
    var hit=(c.pieces||[]).some(function(p){return u[p.uid];});
    if(hit){ c.V=VESSEL_V; c.routeDirty=true; } /* 同体积=同质量·水面经弹簧连续上升（presetVessels 同式·禁 setHeight 类直赋=水位显示走弹簧链） */
  });
  vesselUiLast=null; syncVesselCard();
  if(window.playClick)playClick();
});
/* R4b-T6(8-10)：弯曲半径/密度的 ◀ ▶ 四步进钮连同 stepDensity/stepBend 一并删除——
 * 滑杆占满卡宽为唯一连续调节入口，数值框保留；R6a-T3(10-4)：朝向分段钮 bind 已删（memDir 平滑链零改·朝向默认1） */
/* ---- D2 控制：风速档/视图开关/密度/预设（T3/T4/T5/T7/T8·R13a-T1：气体模式钮退役——风机出入=模式开关单源 setGasMode 承载） ---- */
function cycleFanLevel(){
  S.fanLevel=(S.fanLevel+1)%4;
  if(S.fanLevel>0) S.fanPrev=S.fanLevel; /* R13a-T1(17-1)：画布点风机循环与吹风卡同源——非零档即记「上次档」 */
  if(window.playFanCycle)playFanCycle();
  syncFanUi();
}
function setGasMode(on){ /* R11a-T5(15-5)：吹风模式切换副作用单源（风机出入钩子直调）——
  * on：停水声效+leverSet(0) 注水拨杆自动关+斜坡归零+粒子只留气体；off：停风声+leverSet(0) 拨杆恢复；
  * R13a-T1(17-1)：btn-gas 状态镜已删——右栏吹风组合由 syncDeepPanel（key 含 gasMode）每帧承载 */
  on=!!on;
  var changed=(S.gasMode!==on);
  S.gasMode=on;
  if(changed){
    S.comps.forEach(function(c){c.routeDirty=true;});
    S.particles=on?S.particles.filter(function(p){return p.gas;}):S.particles.filter(function(p){return !p.gas;});
  }
  if(on){ if(SFX.flowNoise)SFX.flowNoise(false); S.flowNoise=false; S.valveOpen=false; } /* R4b+R6a-T5：气体模式=拨杆回中位（含放水斜坡） */
  else if(SFX.windNoise)SFX.windNoise(false);
  leverSet(0); S.leverOpen=0; S.drainOpen=0;
  syncLever();
  deepUiLast=null; syncDeepPanel(); /* R13a-T1：组合即时换血（免等下帧 key 判定） */
}
/* R13a-T1(17-1)：toggleGas/flashGasBtn/bind('btn-gas') 已删——无手动模式钮（风机出入=模式开关·蔡总 12-18 00:03 裁决语义零改）；吹风卡「送风」钮=风速开关（fanLevel 0↔fanPrev）非模式开关 */
bind('btn-blow',function(){
  if(S.fanLevel>0){ S.fanPrev=S.fanLevel; S.fanLevel=0; }
  else { S.fanLevel=Math.max(1,Math.min(3,S.fanPrev||1)); }
  if(window.playFanCycle)playFanCycle();
  syncFanUi();
});
function setFanLevelSeg(v){ S.fanLevel=Math.max(1,Math.min(3,v)); S.fanPrev=S.fanLevel; if(window.playFanCycle)playFanCycle(); syncFanUi(); }
bind('btn-fan-low',function(){ setFanLevelSeg(1); });
bind('btn-fan-mid',function(){ setFanLevelSeg(2); });
bind('btn-fan-high',function(){ setFanLevelSeg(3); });
bind('btn-derive',function(){ S.derive=!S.derive; S.deriveT=0; S.deriveStep=0; this.classList.toggle('on',S.derive); if(window.playClick)playClick(); });
bind('btn-velcolor',function(){ S.velColor=!S.velColor; this.classList.toggle('on',S.velColor); if(window.playClick)playClick(); });
bind('btn-parts',function(){ S.partsOn=!S.partsOn; this.classList.toggle('on',S.partsOn); if(window.playClick)playClick(); });
/* T2(4-2)：对照容器双态 toggle——进入前快照沙盒·再点恢复（comps V 走既有弹簧连续动画·锁⑭） */
function snapshotSandbox(){
  return {
    pieces:S.pieces.map(function(p){return {uid:p.uid,type:p.type,col:p.col,row:p.row,rot:p.rot,mirror:p.mirror,bendR:p.bendR,fixed:!!p.fixed,open:p.open||0};}),
    plugs:JSON.parse(JSON.stringify(S.plugs)),
    fans:JSON.parse(JSON.stringify(S.fans)),
    uidSeq:S.uidSeq,
    valveOpen:S.valveOpen, lever:S.lever, gasMode:S.gasMode, fanLevel:S.fanLevel,
    density:S.density, densityTgt:S.densityTgt,
    deep:JSON.parse(JSON.stringify(S.deep)),
    velColor:S.velColor, partsOn:S.partsOn, derive:S.derive,
    compVols:S.comps.map(function(c){
      var uids=(c.pieces||[]).map(function(p){return p.uid;}).sort(function(a,b){return a-b;});
      return {key:uids.join(','),V:c.V};
    })
  };
}
function restoreVesselSnap(){
  var snap=S.vesselSnap; if(!snap) return;
  S.pieces=snap.pieces; S.plugs=snap.plugs; S.fans=snap.fans; S.uidSeq=snap.uidSeq;
  S.valveOpen=snap.valveOpen; S.lever=snap.lever||0; S.leverOpen=(S.lever===-1||S.lever===1)?1:0; S.drainOpen=S.lever===2?1:0; S.gasMode=snap.gasMode; S.fanLevel=snap.fanLevel;
  S.density=snap.density; S.densityTgt=snap.densityTgt;
  S.deep=snap.deep; S.velColor=snap.velColor; S.partsOn=snap.partsOn; S.derive=snap.derive;
  S.particles=[]; S.jets=[]; S.spills=[]; S.drainSpillTotal=0; S.puddles=[]; S.ripples=[];
  S.springs={}; S.comps=[]; S.arms={}; S.pieceLvl={};
  S.preset=''; S.vesselSnap=null; S.sel=null; S.drag=null; S.pending=null; resetDragGhost(); /* R8a-T4：拖影读数态归零 */
  if(SFX.flowNoise)SFX.flowNoise(false); S.flowNoise=false;
  if(SFX.windNoise)SFX.windNoise(false);
  rebuild();
  /* comps V 还原走既有弹簧（锁⑭：禁液位数值类直赋·按件 uid 集合匹配旧分量体积） */
  if(snap.compVols&&snap.compVols.length){
    S.comps.forEach(function(c){
      var uids=(c.pieces||[]).map(function(p){return p.uid;}).sort(function(a,b){return a-b;}).join(',');
      for(var i=0;i<snap.compVols.length;i++){
        if(snap.compVols[i].key===uids){ c.V=snap.compVols[i].V; c.routeDirty=true; break; }
      }
    });
  }
  syncAllUi();
}
bind('btn-preset',function(){
  if(S.preset===''){
    S.vesselSnap=snapshotSandbox();
    presetVessels();
  }else{
    restoreVesselSnap();
  }
  if(window.playClick)playClick();
});
var selDen=$('sel-density'),rngDen=$('rng-density'),roDen=$('ro-density');
function syncDenRo(){ if(roDen)roDen.textContent=(S.densityTgt/1000).toFixed(2)+' g/cm³'; } /* R6a-T4(10-5)：单位进框内（框外锚点行已删） */
function syncDenSel(){
  if(!selDen)return;
  var hit=false;
  for(var i=0;i<selDen.options.length;i++) if(parseFloat(selDen.options[i].value)===S.densityTgt){selDen.selectedIndex=i;hit=true;}
  if(!hit)selDen.selectedIndex=-1;
}
if(selDen)selDen.addEventListener('change',function(){
  var v=parseFloat(this.value); if(!isNaN(v)){ S.densityTgt=v; if(rngDen)rngDen.value=v; syncDenRo(); }
});
if(rngDen)rngDen.addEventListener('input',function(){
  var v=parseFloat(this.value); if(!isNaN(v)){ S.densityTgt=v; syncDenSel(); syncDenRo(); }
});
/* R14a-T5(18-5)：sel-fan 下拉已删（DOM＋change 绑定退役）——风速入口=吹风开关＋低/中/高分段钮＋画布点风机循环·同源单源 fanLevel（R13a 三入口并存冗余收敛） */
function syncFanUi(){
  var bb=$('btn-blow'); if(bb)bb.classList.toggle('on',S.fanLevel>0);
  [[1,'btn-fan-low'],[2,'btn-fan-mid'],[3,'btn-fan-high']].forEach(function(e2){
    var b=$(e2[1]); if(b)b.classList.toggle('on',S.fanLevel===e2[0]);
  });
}
/* R17a-T1(21-1)：推导钮水样门控单源——场上存在水样探头(mode==='water'·含深水水样同口径)才显示 btn-derive；
   无水样且推导开着→自动关（不留孤儿推导层）·探头介质态每帧变→frame() 每帧刷新（缓存比较免 DOM 白写） */
function waterProbeAny(){ return S.probes.some(function(pr){return pr.mode==='water';}); }
var deriveUiLast=null;
function syncDeriveUi(){
  var w=waterProbeAny();
  if(!w&&S.derive){ S.derive=false; S.deriveT=0; S.deriveStep=0; }
  var d=$('btn-derive'); if(!d) return;
  d.classList.toggle('on',S.derive); /* R17aF-2 类同步移出缓存门每帧无条件（同值 toggle 零 DOM churn）：隐藏态程序化 click 直写 'on'+置 derive → 同帧自动关后 k='--' 与缓存同 → 早退吞类同步 = stale 'on' 孤儿（违 21-1 不留孤儿） */
  var k=(w?'w':'-')+(S.derive?'d':'-');
  if(deriveUiLast===k) return; deriveUiLast=k;
  d.style.display=w?'':'none';
}
function syncAllUi(){
  syncLever(); syncFullBtn(); syncEditUi(); syncFanUi(); syncDenRo(); syncDenSel(); deepUiLast=null; syncDeepPanel(); vesselUiLast=null; syncVesselCard(); presetUiLast=null; syncPresetUi(); /* R18a-T3：对照容器钮/卡深水隐走门控单源 */
  if(rngDen)rngDen.value=S.densityTgt;
  deriveUiLast=null; syncDeriveUi(); /* R17a-T1(21-1)：推导钮显隐+on 态走门控单源（原 classList.toggle 直写退役） */
  var v=$('btn-velcolor'); if(v)v.classList.toggle('on',S.velColor);
  var pp=$('btn-parts'); if(pp)pp.classList.toggle('on',S.partsOn);
  var bp=$('btn-preset'); if(bp)bp.textContent=S.preset==='vessels'?'返回拼接':'对照容器'; /* T2：钮文案随态切换 */
}

/* ---------- 重置（全量回初始单源） ---------- */
function resetAll(){
  S.pieces=[];S.plugs=[];S.sel=null;S.drag=null;S.pending=null;S.trayScroll=0;S.uidSeq=1;
  S.springs={};S.comps=[];S.arms={};S.pieceLvl={};
  S.particles=[];S.jets=[];S.spills=[];S.drainSpillTotal=0;S.puddles=[];S.ripples=[];
  S.pViol=0;S.snapDev=0;S.overMax=0;S.valveOpen=false;S.flowNoise=false;
  S.lever=0;S.leverOpen=0;S.drainOpen=0; /* R4b-T2+R6a-T5：拨杆回中位·注水/放水双斜坡归零 */
  S.tank={frac:1,target:1,h:1,v:0}; /* R1a-T1 无限水（tankFrac() 恒返1·接口保留） */
  S.cappedConn=0;S.jointStepMax=0;
  S.tapSeq=0;S.trayHover=-1;S.trayHoverDrawn=null;FLUID.connFlangeDrawn=0;FLUID.probeTipDotDrawn=0;S.stBadgeDrawn=0; /* R4a/R6a：tap 序列/托盘浮标/法兰违例/针尖橙点旗/状态徽标旗归零 */
  S.deep={on:true,sp:{h:1,v:0,over:0,tPrev:1},holes:[false,false,false],refill:false,jetOn:false,jetStr:0,
    shape:0,wheel:[0,0,0],acc:[0,0,0],
    geom:{mode:DEEP_DEF_GEOM.mode,topW:DEEP_DEF_GEOM.topW,botW:DEEP_DEF_GEOM.botW,stretch:DEEP_DEF_GEOM.stretch}}; /* R9a-T2(13-2)：默认深水槽＋T5 形状参数默认（标准方池·初始化/重置同源） */
  S.atmPa=ATM_PA;S.jetLands=[];S.jetDrawMaxY=0; /* R9a-T8(13-8)/T1(13-1)：大气压回标准值·落地记录清零·R10a：绘制采样旗归零 */
  /* D2 全量回初始（探头/密度/气体/风机/视图/预设） */
  S.probes=[];S.probeSeq=1;S.selProbe=null;
  S.density=RHO_WATER;S.densityTgt=RHO_WATER;
  S.gasMode=false;S.fanLevel=0;S.fans=[];S.windOn=false;S.windT=0;S.windPitch=0;S.windNoiseWanted=false;
  S.fanPrev=1;S.flowK=FLOWK_MID;S.flowKTgt=FLOWK_MID; /* R13a-T1/T2：吹风上次档/流水三档回默认中档 */
  S.derive=false;S.deriveT=0;S.deriveStep=0;
  S.velColor=true;S.partsOn=true;S.preset='';
  if(SFX.flowNoise)SFX.flowNoise(false);
  if(SFX.windNoise)SFX.windNoise(false);
  if(SFX.deepJet)SFX.deepJet(false);
  rebuild();
  syncAllUi();
}
/* R4b-T1(8-6)：placeFixed() 已删——水源件整体退役，reset 后场上零预置件（拼管时管内为空由「拨杆中位=off」承载） */

/* ---------- resize（红线17：全量重算） ---------- */
function onResize(){ layout(); rebuild(); } /* R4a-T3：origin（含 tap 挂靠现算）统一在 rebuild 内解算·红线17 全量重算 */
window.addEventListener('resize',onResize);
document.addEventListener('fullscreenchange',function(){syncFullBtn();setTimeout(onResize,120);}); /* R4b-T5(8-9) */
document.addEventListener('webkitfullscreenchange',function(){syncFullBtn();setTimeout(onResize,120);});

/* ---------- 初始化 ---------- */
layout();
resetAll();
/* 拼好管道时管内必须为空（水量=0 硬断言） */
(function(){ var v=0; S.comps.forEach(function(c){v+=c.V;}); if(v!==0) console.error('[C9CORE] 初始水量非零！',v); })();
requestAnimationFrame(frame);

/* ---------- 探针/调试暴露（?probe=1|debug=1 且顶层窗口） ---------- */
if(/[?&](probe|debug)=1/.test(location.search)&&window.self===window.top){
  window.__exp={
    step:stepSim, reset:resetAll, state:S, layout:L, tray:TRAY,
    rebuild:rebuild,
    /* R4b-T2(8-6)：toggleValve（水源手轮/「开始注水」钮语义）随件退役 → 改名 leverSet(pos)（-1左档/0中档/1右档）；
     * 新增只读 leverState()。电池旧案无一调用 toggleValve（全走真 pointer helper），改名零适配成本·记报告 */
    leverSet:leverSet, leverState:leverState
  };
  window.__probe={
    /* 布局/夹具坐标（battery 真pointer换算用·屏幕坐标=canvas内坐标+rect由调用侧补） */
    grid:function(){return {cols:L.cols,rows:L.rows,cell:L.cell,x0:L.x0,y0:L.y0,tankRow:L.tr,floorY:L.floorY,trayW:L.trayW};}, /* T1：trayW 追加暴露（㉗断言用） */
    trayItemCenter:function(i){var c=trayItemCenter(i);return {x:c.x,y:c.y,type:c.type};},
    cellCenterXY:function(c,r){return {x:L.x0+(c+0.5)*L.cell,y:L.y0+(r+0.5)*L.cell};},
    leverInfo:function(){return {state:S.lever,enabled:leverEnabled(),gray:!leverEnabled(),open:+S.leverOpen.toFixed(4),drain:+S.drainOpen.toFixed(4)};}, /* R4b-T2(8-6)+R6a-T5(10-6)：拨杆只读真值（state -1/0/1/2·2=下档放水·enabled=门控单连通系统·gray=置灰·open=注水斜坡·drain=放水斜坡） */
    portXY:function(uid,idx){var p=byUid(uid);return p&&p._ports[idx]?p._ports[idx]:null;},
    openPorts:function(){var out=[];S.comps.forEach(function(c){c.openPorts.forEach(function(p){out.push({key:p.key,x:p.x,y:p.y,uid:p.uid});});});return out;},
    /* 任务书六量 */
    snapDev:function(){return S.snapDev;},
    volumes:function(){return S.comps.map(function(c){return +c.V.toFixed(5);});},
    particleViolations:function(){return S.pViol;},
    levelDiffs:function(){return levelDiffs().map(function(d){return +d.diff.toFixed(4);});},
    levelInfo:function(){return levelDiffs();},
    overshoots:function(){return S.overMax;},
    resetOver:function(){S.overMax=0;Object.keys(S.springs).forEach(function(k){S.springs[k].over=0;});},
    states:function(){return S.comps.map(function(c){return c.state;});},
    plugArmLevel:function(){var out=[];Object.keys(S.arms).forEach(function(k){out.push(S.arms[k].h);});return out;},
    tankFrac:function(){return S.tank.frac;},
    valveOpen:function(){return S.valveOpen;},
    /* ---- D2 新增暴露（电池⑧-⑫只读采样·坐标现算） ---- */
    probes:function(){return S.probes.map(function(pr){var q=probeXY(pr),tp=probeTipXY(pr);
      return {uid:pr.uid,x:+q.x.toFixed(2),y:+q.y.toFixed(2),tipX:+tp.x.toFixed(2),tipY:+tp.y.toFixed(2),orient:pr.orient,mode:pr.mode,
        disp:+pr.disp.toFixed(2),target:+pr.target.toFixed(2),sub:pr.sub,
        depthPx:+pr.depthPx.toFixed(3),levelY:pr.levelY===null?null:+pr.levelY.toFixed(3),
        rho:+pr.rho.toFixed(1),areaF:+pr.areaF.toFixed(3)};});}, /* R6a-T1(10-1)：追加 tipX/tipY（针尖世界坐标·读数锚点单源）·既有字段签名零改 */
    probeDockXY:function(){ /* R9a-T6(13-6)：深水=坞单源（R10a-T2(14-2)：左下固定位 probeDockXYw 同源现算）·沙盒=托盘压强计项（与 trayItemCenter 同源·禁复制坐标） */
      if(S.deep.on){ var c=probeDockXYw(); return {x:+c.x.toFixed(2),y:+c.y.toFixed(2)}; }
      for(var i=0;i<TRAY.length;i++) if(TRAY[i].type==='pressure_probe'){ var t=trayItemCenter(i); return {x:t.x,y:t.y}; }
      return {x:-999,y:-999};},
    dragInfo:function(){ /* R8a-T4(12-5) 拖出即测新口径：拖拽中返回实时读数（已放实例=正式 pr 链·托盘新拖=dragGhost 同链采样）·readText≠'--'；未拖=null；托盘图标占位'--'保留在 drawTray（旧㊷ '--' 断言按新口径重写·记报告） */
      if(!(S.drag&&S.drag.type==='pressure_probe')) return null;
      var g=(S.drag.probeUid!==undefined)?probeByUid(S.drag.probeUid):(S.drag.fromTray?S.dragGhost:null);
      if(!g) return null;
      return {readText:fmtPa(g.disp),sub:g.sub||'',mode:g.mode,disp:+g.disp.toFixed(2),depthPx:+(g.depthPx||0).toFixed(3),rangeIdx:g.rangeIdx||0,fromTray:!!S.drag.fromTray,uid:S.drag.probeUid};},
    trayProbeBadge:function(){ return {n:S.probes.length,max:PROBE_MAX}; }, /* R3b-T3 ㊸：托盘 n/3 角标真值 */
    density:function(){return S.density;},
    densityTgt:function(){return S.densityTgt;},
    gasMode:function(){return S.gasMode;},
    fanLevel:function(){return S.fanLevel;},
    fanXY:function(){return S.fans.map(function(f){return {x:f.x+f.nx*L.cell*0.52,y:f.y+f.ny*L.cell*0.52,key:f.key};});},
    particleSpeeds:function(){return S.particles.map(function(p){return {v:+(p.v||0).toFixed(3),r:+(p.rLast||0).toFixed(4),gas:!!p.gas};});},
    deriveOn:function(){return S.derive;},
    deriveDrawInfo:function(){return S.deriveInfo?{drawn:S.deriveInfo.drawn,deep:S.deriveInfo.deep,clip:S.deriveInfo.clip,
      yTop:S.deriveInfo.yTop,yBot:S.deriveInfo.yBot,hM:S.deriveInfo.hM,pAna:S.deriveInfo.pAna,disp:S.deriveInfo.disp,
      rho:S.deriveInfo.rho,uid:S.deriveInfo.uid,inPoly:S.deriveInfo.inPoly}:null;}, /* R18a-T2(22-2)（只追加）：推导深水分支本帧绘制取证（未绘/沙盒分支=null·案115） */
    waterProbeAny:function(){return waterProbeAny();}, /* R17a-T1(21-1)：水样门控单源取证（案114·只追加） */
    presetName:function(){return S.preset;},
    windOn:function(){return S.windOn;},
    /* ---- R1a 新增暴露（电池⑬-⑱只读采样·坐标现算禁缓存·既有成员签名零改） ---- */
    cappedConnected:function(){return S.cappedConn;}, /* ⑬已连接端口画端帽计数（构造性恒0） */
    jointMaxStep:function(){return S.jointStepMax;}, /* ⑭/⑱接口两侧半径阶跃（格单位·变径对接后≈0） */
    particlePositions:function(){ /* ⑭跨接口连续性采样：非gas粒子世界坐标+局部管半径 */
      return S.particles.filter(function(p){return !p.gas;}).map(function(p){
        var comp=compById[p.comp]; if(!comp||!comp.route)return null;
        var pos=routePos(comp.route,p.s); if(!pos||!pos.p)return null;
        return {x:+pos.p.x.toFixed(2),y:+pos.p.y.toFixed(2),r:+(pos.p.r||0).toFixed(3),comp:p.comp};
      }).filter(Boolean);
    },
    portRadii:function(uid){var p=byUid(uid);return p?p._ports.map(function(q){return {side:q.side,r:+(q.r/L.cell).toFixed(4)};}):null;}, /* ⑱端口半径（格单位） */
    pieceUidAt:function(col,row){for(var i=0;i<S.pieces.length;i++){var p=S.pieces[i];if(p.col===col&&p.row===row)return p.uid;}return null;},
    deepOn:function(){return S.deep.on;},
    deepState:function(){return {on:S.deep.on,level:+S.deep.sp.h.toFixed(4),holes:S.deep.holes.slice(),refill:S.deep.refill};}, /* ⑮ */
    deepHoleXY:function(i){var h=deepHoleXYi(i);return {x:h.x,y:h.y};}, /* R3a-T4 孔口=壁上真实洞口坐标 */
    deepWheelXY:function(i){var w=deepWheelXYi(i);return {x:w.x,y:w.y};}, /* R3a-T4 手轮中心（真pointer命中点） */
    /* R9a-T5(13-5)：deepThumbXY 已删（缩略图栈退役·形状=面板滑杆 geom 单源·夹具案㊱改 deepSetShape/deepSetParams 口径·记报告） */
    deepShape:function(){return S.deep.shape;}, /* R3a-T7 兼容映射索引 0标准全1/1标准收顶/2异形（deepApplyGeom 同步维护） */
    deepSetShape:function(i){setDeepShape(i);},
    deepParams:function(){var dg=deepGeom();return {ko:DEEP_KO,cap:DEEP_CAP,capK:DEEP_CAP_K.slice(),kj:DEEP_KJ,k:DEEP_K.slice(),
      mPerCell:DEEP_M_PER_CELL,minL:DEEP_MIN_L,rate:DEEP_JET_RATE,fullCells:DEEP_FULL_CELLS,
      Hcells:+((dg.bottom-dg.top)/L.cell).toFixed(4),shape:S.deep.shape};}, /* R3a 解析式复算单源（案㉜㉝㉞） */
    deepJets:function(){return S.jets.filter(function(j){return j.tag;}).map(function(j){
      return {hole:+j.tag.slice(4),x:+j.x.toFixed(2),y:+j.y.toFixed(2)};});}, /* R3a-T2 股流粒子采样（R9a-T1：life 字段随老死分支删除·采样口径适配记报告） */
    deepBtnXY:function(which){ /* R9a-T4(13-4)/T8(13-8)：exit=槽体左上横条中心·refill=面板 btn-deep-refill DOM rect→世界坐标换算（getBoundingClientRect·供探针真pointer·画布圆钮已删） */
      if(which==='exit'){ var dg=deepGeom(); return {x:dg.btnExit.x,y:dg.btnExit.y}; }
      var el=document.getElementById('btn-deep-refill');
      if(!el) return {x:-999,y:-999};
      var r=el.getBoundingClientRect(), rc=cv.getBoundingClientRect();
      return {x:+(r.left+r.width/2-rc.left).toFixed(1),y:+(r.top+r.height/2-rc.top).toFixed(1)};},
    deepSampleXY:function(frac){var dg=deepGeom();var y=dg.top+(dg.bottom-dg.top)*Math.max(0,Math.min(1,frac));
      return {x:+(deepRightXAt(dg,y)-dg.w*0.26).toFixed(2),y:+y.toFixed(2)};}, /* R9a-T5：取样点=右壁参数现算内侧 0.26w（任意形状/水位均在水区·锁②探头拖入测深） */
    /* ---- R1b 新增暴露（电池⑲-㉖只读采样·既有成员签名零改·只追加） ---- */
    dwellPx:function(){return +dwellPx().toFixed(2);}, /* B3 点击/拖动区分阈值（px） */
    panelRect:function(){var el=document.getElementById('panel-right');if(!el)return null;
      var cs=getComputedStyle(el),r=el.getBoundingClientRect();
      return {display:cs.display,left:+r.left.toFixed(1),top:+r.top.toFixed(1),right:+r.right.toFixed(1),bottom:+r.bottom.toFixed(1),
        w:+r.width.toFixed(1),h:+r.height.toFixed(1),cx:+(r.left+r.width/2).toFixed(1),cy:+(r.top+r.height/2).toFixed(1),
        vw:window.innerWidth,vh:window.innerHeight};}, /* ㉒右侧面板几何（fixed 右缘垂直居中·未选中 display:none） */
    bottomBtnRects:function(){var zb=document.getElementById('zone-bottom');if(!zb)return [];
      var out=[];zb.querySelectorAll('button,select,input').forEach(function(el){
        var r=el.getBoundingClientRect();
        out.push({id:el.id||el.tagName,left:+r.left.toFixed(1),top:+r.top.toFixed(1),right:+r.right.toFixed(1),bottom:+r.bottom.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1)});});
      return out;}, /* ㉓底部全局动作/视图开关控件 rect（两两不相交断言用） */
    trayGroups:function(){var out=[];TRAY.forEach(function(it){
        var g=null;for(var i=0;i<out.length;i++)if(out[i].title===it.group)g=out[i];
        if(!g){g={title:it.group,types:[]};out.push(g);}
        g.types.push(it.type);});
      return out;}, /* ㉔托盘三分组小标题+成员登记 */
    trayScrollInfo:function(){var m=trayMetrics();
      return {contentH:+m.contentH.toFixed(1),viewH:+m.viewH.toFixed(1),offset:+S.trayScroll.toFixed(1),max:+m.maxScroll.toFixed(1),
        viewTop:+(L.y0+m.titleH-8).toFixed(1),viewBottom:+(L.y0+m.viewH).toFixed(1)};}, /* ㉔side-dock 可滚性（contentH>viewH）+真滚轮偏移采样；R4a：viewTop 与 hitTray 命中带同源（标题栏下沿-8）——此前导出 y0 比可点带宽 titleH-8，夹具 ensureTrayVisible 会把项停在「可视但不可点」死区（case11 风机未吸附根因） */
    /* ---- R4a 新增暴露（电池45-51只读采样·既有成员签名零改·只追加） ---- */
    endCapStyle:function(){return FLUID.END_CAP;}, /* 45(8-1)：开放口平口收边单源（strokeTubeEnds 圆弧端帽已删·grep 辅证） */
    connectedFlangeCount:function(){return FLUID.connFlangeDrawn;}, /* 46(8-2①)：已连接口法兰违例绘制计数（构造性恒0·与 cappedConn 同法） */
    tapNodes:function(){var out=[];S.pieces.forEach(function(p){(p.taps||[]).forEach(function(t){
      if(t._w)out.push({key:t.key,x:+t._w.x.toFixed(2),y:+t._w.y.toFixed(2),hostUid:p.uid,branchUid:t.branchUid,r:+(t._d?t._d.r:0).toFixed(4)});});});
      return out;}, /* 47(8-2②)：T-tap 节点表（宿主孔口世界坐标/半径/双侧uid） */
    trayHoverInfo:function(){return {hover:S.trayHover,name:(S.trayHover>=0&&TRAY[S.trayHover])?TRAY[S.trayHover].name:null,drawn:S.trayHoverDrawn};}, /* 50(8-7)：托盘 hover 浮标名牌真值 */
    /* ---- R5a 新增暴露（电池59-62只读采样·既有成员签名零改·只追加） ---- */
    layoutMargins:function(){ /* 59(9-1)：画幅四边距实测（px·现算）——top=网格顶−画布顶·bottom=控制栏顶−网格底·right=画布右−网格右·left=网格左 */
      return {top:+L.y0.toFixed(1),bottom:+(L.ctrlTop-L.floorY).toFixed(1),
        right:+(L.W-L.x0-L.cols*L.cell).toFixed(1),left:+L.x0.toFixed(1),
        zbTop:+L.ctrlTop.toFixed(1),W:+L.W.toFixed(1),H:+L.H.toFixed(1),cell:+L.cell.toFixed(1),
        rows:L.rows,cols:L.cols,gridTop:GRID_TOP,bottomPad:GRID_BOTTOM,panelReserve:+panelReserve().toFixed(1),trayW:+L.trayW.toFixed(1)};},
    trayMetricsInfo:function(){var m=trayMetrics(); /* 62(9-4)：托盘度量真值（titleH/headerH=0·itemH·三档sc·entries 数） */
      return {titleH:m.titleH,headerH:m.headerH,itemH:+m.itemH.toFixed(2),contentH:+m.contentH.toFixed(1),
        viewH:+m.viewH.toFixed(1),maxScroll:+m.maxScroll.toFixed(1),entries:m.entries.length,
        trayCell:+(L.H*TRAY_FRAC).toFixed(2),scDeep:+trayItemScale('deep_tank').toFixed(2),
        scFanProbe:+trayItemScale('pressure_probe').toFixed(2),scOther:+trayItemScale('pipe_straight').toFixed(2)};},
    trayPersistentText:function(){return S.trayPersistentText;}, /* 62(9-4)：托盘常驻文字计数（drawTray 每帧重置·恒0） */
    probeMetalSphere:function(){return FLUID.probeMetalSphereDrawn;}, /* 60(9-2)：金属球绘制旗（构造性恒0） */
    probeVisInfo:function(){var PV=FLUID.PROBE_VIS; /* R6a-T1(10-1)：探头视觉参数单源换口径（tipLen/tipR·头球参数已删） */
      return {tipLen:PV.tipLen,tipR:PV.tipR,bodyW:PV.bodyW,secondR:PV.secondR,dialR:PV.dialR};},
    probeHeadXY:function(uid){ /* R6a-T1(10-1) 适配：膜球已删——返回针尖锚点（与 probeTipXY 同源·成员保留） */
      return this.probeTipXY(uid);},
    /* ---- R6a 新增暴露（电池63-69只读采样·既有成员签名零改·只追加） ---- */
    probeTipXY:function(uid){ /* 63(10-1)：针尖世界坐标单源（页面 probeTipXY(pr) 同源现算） */
      var pr=probeByUid(uid);
      if(!pr)return null;var q=probeXY(pr),tp=probeTipXY(pr);
      return {x:+tp.x.toFixed(2),y:+tp.y.toFixed(2),originY:+q.y.toFixed(2)};},
    setOrient:function(uid,o){ /* 67(10-4)：朝向测试设定口（朝向卡已删·pr.orient 默认1·memDir 平滑链零改由 updateProbes 承载） */
      var pr=probeByUid(uid); if(!pr)return false;
      pr.orient=((o%3)+3)%3; return true;},
    probeTipDot:function(){return FLUID.probeTipDotDrawn;}, /* 64(10-1)：针尖橙点绘制旗（drawProbeDev 每帧置1） */
    markInfo:function(){return S.mkVis?{offFrac:S.mkVis.offFrac,style:S.mkVis.style,dashedBase:S.mkVis.dashedBase,capSolid:S.mkVis.capSolid,baseLenFrac:S.mkVis.baseLenFrac}:null;}, /* R8a-T5(12-6) 标尺图四式新口径（70/75：style='dim'·dashedBase=true·capSolid=false·基准线长0.9cell·未绘制=null·offFrac=dialR+0.25 保留） */
    stateBadgeDrawn:function(){return S.stBadgeDrawn||0;}, /* 69(10-7)：右上状态徽标绘制旗（渲染块已删＝构造性恒0） */
    spillCount:function(){return S.spills.length;}, /* 66(10-6)：spill 粒子在场计数（放水/溢出共用粒子路径） */
    drainSpillTotal:function(){return S.drainSpillTotal||0;}, /* R8a-T7(12-8)/66适配：放水溅出累计生成计数（单源·在场数受 SP_CAP=140 封顶饱和偶发非单调·累计口径单调强断言·66 sc0/sc1 用） */
    /* ---- R8a 新增暴露（电池72-79只读采样·既有成员签名零改·只追加） ---- */
    frozenInfo:function(){var c=S.comps[0];return c?{frozen:!!c.frozen,V:+c.V.toFixed(5)}:null;}, /* 72(12-8)：冻结单源真值（stepSim frozenOf 同源判定·comp.frozen 每帧置位·R12a-T2③口沿即冻分量同置位） */
    rimFreezeInfo:function(){var c=S.comps[0];if(!c)return null;var rim=null;c.openPorts.forEach(function(p){if(!rim||p.y>rim.y)rim=p;}); /* R12a-T2③(16-2)：口沿即冻真值单源（active=斜坡尾口沿冻结中·rimY=冻结目标水位=最低敞口沿·h/V 现值·案98） */
      return {active:typeof c._rim==='number',rimY:(typeof c._rim==='number')?+c._rim.toFixed(2):null,lowestRimY:rim?+rim.y.toFixed(2):null,
        h:c.sp?+c.sp.h.toFixed(2):null,V:+c.V.toFixed(5),leverOpen:+S.leverOpen.toFixed(4),drainOpen:+S.drainOpen.toFixed(4)};},
    fullTopY:function(){var c=S.comps[0];var v=c?volSolveFullTop(c):null;return v===null?null:+v.toFixed(2);}, /* R12a-T2①(16-2)：满溢顶切换点单源（b.ymin−0.5cell·与 volSolve 满溢返回同值·案97-98 辅证） */
    rangeInfo:function(uid){var pr=probeByUid(uid);if(!pr)return null;return {idx:(pr.mode==='air')?2:(pr.rangeIdx||0),limitPa:(pr.mode==='air')?RANGE_AIR:RANGE[pr.rangeIdx||0],pressT:+(pr.pressT||0).toFixed(4)};}, /* 77(12-9)：两档量程真值（滞回档位+上限Pa）·R11a-T4(15-4)：气流=专用小量程 RANGE_AIR（案93） */
    rangeList:function(){return RANGE.slice();}, /* 77：量程单源表 */
    flatCapCount:function(){return FLUID.flatCapDrawn;}, /* 76(12-7)：平口封边线绘制计数（capEnd 已删＝构造性恒0） */
    panelPosInfo:function(){var r=cv.getBoundingClientRect();var gridRight=r.left+L.x0+L.cols*L.cell;
      return {canvasTop:+(r.top+L.y0).toFixed(1),bandCenter:+((gridRight+window.innerWidth)/2).toFixed(1),gridRight:+gridRight.toFixed(1),panelW:+(panelReserve()-PANEL_RESERVE_PAD).toFixed(1),winW:window.innerWidth};}, /* 79(12-3)：面板落位期望值单源（--canvas-top/--panel-left 同源公式现算） */
    leverRect:function(){ /* 61(9-3)：拨杆归列几何——parent=panel-right·首卡·宽=面板内容宽·与下卡 gap（跳过 display:none 兄弟） */
      var el=document.getElementById('lever-water');if(!el)return null;
      var cs=getComputedStyle(el),panel=el.parentElement,pcs=panel?getComputedStyle(panel):null;
      var gap=null,sib=el.nextElementSibling;
      while(sib){ if(getComputedStyle(sib).display!=='none'){
        gap=+(sib.getBoundingClientRect().top-el.getBoundingClientRect().bottom).toFixed(1); break; }
        sib=sib.nextElementSibling; }
      return {parentId:panel?panel.id:null,isFirst:panel?panel.firstElementChild===el:false,
        w:el.offsetWidth,panelContentW:panel?Math.round(panel.clientWidth-parseFloat(pcs.paddingLeft)-parseFloat(pcs.paddingRight)):null,
        gapToNext:gap,display:cs.display,position:cs.position,pos:el.getAttribute('data-pos'),dis:el.classList.contains('dis')};},
    /* ---- R9a 新增暴露（电池80-87·只追加·既有成员签名零改） ---- */
    setDeepOn:function(b){setDeepOn(!!b);}, /* T2(13-2)：夹具模式开关（默认深水·沙盒案 ensureSandbox/深水案 ensureDeep） */
    deepSetParams:function(o){deepApplyGeom(o||{},true);}, /* T5(13-5)：形状参数设定（水量守恒重解·连续形变） */
    deepGeomParams:function(){var dg=deepGeom(),g=dg.geom; /* T5：形状参数+poly+界（案84 顶/底宽·顶隙·连通带断言单源） */
      return {mode:g.mode,topW:g.topW,botW:g.botW,stretch:g.stretch,shape:S.deep.shape,
        poly:dg.poly.map(function(q){return [+q[0].toFixed(2),+q[1].toFixed(2)];}),
        left:+dg.left.toFixed(2),right:+dg.right.toFixed(2),top:+dg.top.toFixed(2),bottom:+dg.bottom.toFixed(2),
        w:+dg.w.toFixed(2),px0:+dg.px0.toFixed(2),px1:+dg.px1.toFixed(2),
        bandTop:+(dg.bottom-(dg.bottom-dg.top)*DEEP_BASE_STEP.jh).toFixed(2),step:{lw:DEEP_BASE_STEP.lw,rw:DEEP_BASE_STEP.rw,jh:DEEP_BASE_STEP.jh}};},
    deepBtnRect:function(which){var r=deepExitRect();return {left:+r.left.toFixed(1),top:+r.top.toFixed(1),right:+r.right.toFixed(1),bottom:+r.bottom.toFixed(1),hw:+r.hw.toFixed(1),hh:+r.hh.toFixed(1),cx:+r.x.toFixed(1),cy:+r.y.toFixed(1)};}, /* T4(13-4)：退出钮 rect 单源（案83 与 panelRect 零交叠断言） */
    jetLandInfo:function(){var byHole=[null,null,null]; /* T1(13-1)：落地记录汇总（案80：y=floorY±容差+三股落点完整可比远近·R26a方案A三孔全在上半水柱→落点 x 序单调 浅<中<深＝弹道射程物理口径） */
      S.jetLands.forEach(function(j){var b=byHole[j.hole]||(byHole[j.hole]={hole:j.hole,n:0,sumX:0,y:j.y});b.n++;b.sumX+=j.x;});
      return {n:S.jetLands.length,byHole:byHole.map(function(b){return b?{hole:b.hole,n:b.n,meanX:+(b.sumX/b.n).toFixed(2),y:+b.y.toFixed(2)}:null;})};},
    puddleCount:function(){return S.puddles.length;}, /* T1(13-1)：落地小水洼在场数（案80 >0） */
    trayDrawn:function(){return S.trayDrawn;}, /* T6(13-6)：托盘绘制旗（每帧清零→drawTray 置1·深水恒0·案85） */
    deepLidDrawn:function(){return S.deepLidDrawn;}, /* T7(13-7)：顶盖绘制旗（rim 段已删＝构造性恒0·案86） */
    probeGhostAlpha:function(){return S.probeDragAlpha;}, /* T3(13-3)：拖影绘制 alpha 现值（probe=1/管件=0.65/未拖=null·案82） */
    atmPa:function(){return S.atmPa;}, /* T8(13-8)：大气压单源真值（案87） */
    /* ---- R10a 新增暴露（电池88-89·只追加·既有成员签名零改） ---- */
    jetDrawInfo:function(){ /* T1(14-1)：股流绘制窗口真值（案88：win='full'·drawnMaxY=三tag绘制点最大y（世界·renderDeep 每帧现算）·floorY 同源） */
      return {win:'full',drawnMaxY:+S.jetDrawMaxY.toFixed(2),floorY:+L.floorY.toFixed(2)};},
    /* ---- R11a 新增暴露（电池90-96·只追加·既有成员签名零改） ---- */
    deepStrokeInfo:function(){return S.deepStroke;}, /* T1(15-1)：槽体开放描边真值（topRimStroked 构造性恒0·rimSkipped=跳过顶沿段数·drawn=壁/底描边段数·subs=开放子路径数·案90） */
    gateInfo:function(){return {gasMode:S.gasMode,fanCount:S.fans.length,leverEnabled:leverEnabled(),reason:S.gasMode?'gas':(leverEnabled()?'':'net')};}, /* T5(15-5)：风机出入=模式开关诊断单源（reason：gas=吹风门控/net=非单系统/''=可用·案94） */
    airSpotXY:function(kind){ /* T4(15-4)：气流取样点单源——风路分量（gasMode∨fanLevel>0且有风机）边采样点：narrow=areaF 最大点（窄处）/wide=areaF 最接近1点（宽段）·案93 针尖落位 */
      var best=null;
      S.comps.forEach(function(comp){
        if(!(S.gasMode||(S.fanLevel>0&&comp.fanKey))) return;
        comp.edges.forEach(function(e){ e.samples.forEach(function(s){
          var af=s.area||1;
          if(kind==='narrow'){ if(!best||af>best.af) best={af:af,x:s.x,y:s.y}; }
          else { var dd=Math.abs(af-1); if(!best||dd<best.dd) best={dd:dd,af:af,x:s.x,y:s.y}; }
        }); });
      });
      return best?{x:+best.x.toFixed(2),y:+best.y.toFixed(2),areaF:+best.af.toFixed(3)}:null;}
  };
  /* ---- R13a 新增暴露（电池100-104·只追加·既有成员签名零改） ---- */
  window.__probe.blowInfo=function(){ /* T1(17-1)：吹风组合单源——card-blow 显隐/吹风开关 on 态/三档分段 on 态/fanLevel/gasMode＋顶栏零风速控件实证（案100） */
    var el=function(id){return document.getElementById(id);};
    var cb=el('card-blow');
    return {gasMode:S.gasMode,fanLevel:S.fanLevel,fanPrev:S.fanPrev,card:!!cb,
      cardDisplay:cb?getComputedStyle(cb).display:null,
      blowOn:!!(el('btn-blow')&&el('btn-blow').classList.contains('on')),
      segOn:[1,2,3].map(function(k){var b=el(['','btn-fan-low','btn-fan-mid','btn-fan-high'][k]);return !!(b&&b.classList.contains('on'));})};};
  window.__probe.flowInfo=function(){ /* T2(17-2)：流水三档真值——K=斜坡现值·tgt=目标 0.6/1/1.4·segDisplay=#seg-flowrate 计算显隐（案101） */
    var el=document.getElementById('seg-flowrate');
    return {K:+S.flowK.toFixed(4),tgt:S.flowKTgt,lever:S.lever,segDisplay:el?getComputedStyle(el).display:null};};
  window.__probe.discInfo=function(uid){ /* T3(17-3)：折减生效旗单源（updateProbes pr.flowDisc 同源·针尖局部判·案102） */
    var pr=probeByUid(uid);
    return pr?{flowDisc:!!pr.flowDisc,mode:pr.mode,areaF:+(pr.areaF||1).toFixed(4)}:null;};
  window.__probe.waterSpotXY=function(kind){ /* T3(17-3)：水流取样点单源——有水(V>0)分量边采样点（限水面下方≥0.08cell=隐标尺深度阈 0.06cell 之上留裕·案102 落位即淹）：narrow=areaF 最大点（窄段）/wide=areaF 最接近1点（宽段）·airSpotXY 水系对偶 */
    var best=null;
    S.comps.forEach(function(comp){
      if(!(comp.V>1e-4)) return;
      var lv=(comp.h!==undefined&&comp.h!==null)?comp.h:(comp.sp?comp.sp.h:null);
      if(lv===null) return;
      comp.edges.forEach(function(e){ e.samples.forEach(function(s){
        if(!(s.y>lv+0.08*L.cell)) return; /* 水面下裕度：针尖落位即满足 depthPx≥0.06cell 绘制阈 */
        var af=s.area||1;
        if(kind==='narrow'){ if(!best||af>best.af) best={af:af,x:s.x,y:s.y}; }
        else { var dd=Math.abs(af-1); if(!best||dd<best.dd) best={dd:dd,af:af,x:s.x,y:s.y}; }
      }); });
    });
    return best?{x:+best.x.toFixed(2),y:+best.y.toFixed(2),areaF:+best.af.toFixed(3)}:null;};
  window.__probe.vesselCardInfo=function(){ /* T5(17-5)：对照容器卡显隐+active 条件+结论文案在（案104） */
    var el=document.getElementById('card-vessel');
    return {exists:!!el,display:el?getComputedStyle(el).display:null,active:vesselActive(),
      note:el?(el.textContent.indexOf('同体积水')>=0&&el.textContent.indexOf('只跟深度和密度有关')>=0):false};};
  window.__probe.vesselSpots=function(depthFrac){ /* T5(17-5)：两容器同深取样点——vessel 分量水面(sp.h)下方 depthFrac×较浅水深 的世界坐标（案104 双探头同深落位·禁写死坐标） */
    var u=vesselUidSet(), list=[];
    S.comps.forEach(function(comp){
      var hit=(comp.edges||[]).some(function(e){return u[e.uid];}); /* vesselActive 同口径：边集 e.uid 匹配 */
      if(!hit||!(comp.V>1e-4)||!comp.sp) return;
      var ymin=1e9,ymax=-1e9,xmin=1e9,xmax=-1e9;
      comp.edges.forEach(function(e){ e.samples.forEach(function(s){
        ymin=Math.min(ymin,s.y); ymax=Math.max(ymax,s.y); xmin=Math.min(xmin,s.x); xmax=Math.max(xmax,s.x); }); });
      list.push({levelY:comp.sp.h,deep:ymax-comp.sp.h,cx:(xmin+xmax)/2});
    });
    if(list.length<2) return [];
    var minDeep=1e9; list.forEach(function(v){ minDeep=Math.min(minDeep,v.deep); });
    var f=Math.max(0.05,Math.min(0.95,depthFrac===undefined?0.5:depthFrac));
    return list.map(function(v){ return {x:+v.cx.toFixed(2),y:+(v.levelY+minDeep*f).toFixed(2),levelY:+v.levelY.toFixed(2),deep:+v.deep.toFixed(2)}; });};
  /* ---- R14a 新增暴露（电池105-109采样·既有成员签名零改·只追加） ---- */
  window.__probe.windInfo=function(){ /* T1(18-1)：风声门控真值——windOn=wantWind 旗＋noiseWanted=windNoise 调用方向旗＋门控四要素（案105） */
    return {windOn:S.windOn,noiseWanted:!!S.windNoiseWanted,gasMode:S.gasMode,fans:S.fans.length,fanLevel:S.fanLevel};};
  window.__probe.waterActivityInfo=function(){ /* T2②(18-2)：水面波纹活动度单源采样——各分量 act/actIn/actOut/sp.v＋深水 actDeep（案106 辅证·__probe 只追加） */
    return {comps:S.comps.map(function(c){ return {id:c.id,act:+waterActivity(c).toFixed(4),actIn:+(c.actIn||0).toFixed(4),actOut:+(c.actOut||0).toFixed(4),v:+(c.sp?c.sp.v:0).toFixed(4)}; }),
      deepAct:+waterActivityDeep().toFixed(4)};};
  window.__probe.transientsInfo=function(){ /* T3(18-3)：瞬态视觉层四数组在场数＋字幕条计算 display（案107·绘制单源=数组本身） */
    var cap=document.querySelector('.gvb-caption');
    return {puddles:S.puddles.length,ripples:S.ripples.length,spills:S.spills.length,jets:S.jets.length,
      caption:cap?getComputedStyle(cap).display:'MISSING'};};
  window.__probe.gasRoutesInfo=function(){ /* T4(18-4)：气路多汇分流单源——每分量各路（口坐标/权重w/路长）＋累计发射（确定性累加器）＋在飞粒子按路计数＋当前档发射率（案108 分流/守恒断言） */
    var out=[];
    S.comps.forEach(function(c){
      if(!c.routes||!c.routes.length) return;
      var inflight=c.routes.map(function(){return 0;});
      S.particles.forEach(function(p){ if(p.gas&&p.comp===c.id&&p.ri!==undefined&&inflight[p.ri]!==undefined) inflight[p.ri]++; });
      c.routes.forEach(function(r,i){
        out.push({comp:c.id,port:r.port?{x:+r.port.x.toFixed(1),y:+r.port.y.toFixed(1),key:r.port.key}:null,
          w:+r.w.toFixed(4),len:+r.route.total.toFixed(1),emitted:(c._wEmit&&c._wEmit[i])||0,inflight:inflight[i]});
      });
    });
    return {rate:WIND_RATE[Math.max(0,Math.min(3,S.fanLevel|0))]||0,fanLevel:S.fanLevel,routes:out};};
  window.__probe.depthLabelCm=function(uid){ /* R27a-T1(32-1)：h 标签 cm 只读暴露（只追加）——与 drawDepthScale 绘制共用 depthLabelCmOf 单源（深水0.6/沙盒0.1 分支同源·供案123/124 断言）·无此 uid=null */
    var pr=probeByUid(uid); return pr?+depthLabelCmOf(pr).toFixed(4):null;};
}
})();
