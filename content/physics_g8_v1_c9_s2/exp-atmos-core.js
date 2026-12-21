/* ============================================================================
 * exp-atmos-core.js — C9 实验2「大气压两用装置」核心（R20a·2026-12-21·版本戳 20261221C9R20a 单源·R20a：T2(24-2) 气压计超顶三态溢流/喷射失液链——
 *       临界单源每帧现算 p_crit1=p_sealed−ρg·H_top（H_top=盆面→管顶·g.liqY/g.topY 实读红线17）·p_crit2=p_crit1−0.5ρ·v_thr²（v_thr=V_THR=0.15m/s 单源）：
 *       p_ext>p_crit1=正常柱（原式逐字零改）/ p_crit1≥p_ext>p_crit2=溢流（满管封顶+管顶翻沿外壁下淌回盆视觉·零净损盆面不动）/
 *       p_ext≤p_crit2=喷射（v=√(2g·Δh_over)·Δh_over=(p_sealed−p_ext)/(ρg)−H_top·射流抛物落盆外=失液→盆面降→H_top涨→v涨正反馈·JET_LOSS_K 单源）/
 *       盆面<管口=空气进口闩 airIn→柱自管口快排（BARO_DRAIN_MM 单源）→喷停·柱归盆面；读数液柱=实际柱高·托里拆利态（顶塞封 plugOpen=false）整条零改·
 *       分子层/箭头/对比度零改·配置切换（setMode）失液链回初始＋__probe 只追加 baroOverflow）
 * 玩法：E2-P1 托里拆利「开始实验」全程倒置时间线（v4 C1：初始=管竖直立槽旁·满液+顶塞微浮→
 *       塞紧→提管→180°弧线倒转→管口入液→液下自动拔塞→液柱连续下降→760mm 稳定+真空段渐露·约3s·慢放0.2×可看·
 *       托里拆利演到760mm即终点）/
 *       E2-P2 倾斜不变 / E2-P3 粗细插深不变 /
 *       E2-P4 进空气＝R3c 5-5=B 裁决撤出实验页（进空气钮删·考点挪讲解页线3承载·塞子只走时间线自动拔塞）/
 *       E2-P5 密度滑杆+水版彩蛋（物理锁④）/ E2-P6 自制气压计配置（R3c：气压计管=两端平口敞开无塞·baroT 连续形变）/
 *       D4：E2-P7 海拔滑杆+沸点标牌（粗算 p_ext=p₀−10h·T=100−28(1−p_ext/p₀)）/ E2-P8 两色分子层（mol-layer.js·物理锁⑦越界=0）/
 *       E2-P9 四联读数牌（大气压Pa/液柱mm/海拔m/沸点℃·常驻幽灵化 pickSlot 选空位）。
 * S2b（v4 C3/C4）：三段背景随海拔 crossfade（0~800m海边→800~2500m草地→2500~5000m高山·过渡带±400m渐隐渐显·
 *       天空色随海拔连续变深·桌面保留远景替换）；分子色语义重排（蓝=连通大气/橙=封闭气·盖开盆内全蓝密度随海拔·
 *       管顶真空段=零分子·拔塞蓝分子自管口涌入+液柱同步回落·物理锁⑦）。
 * R3c（5-1/5-2a/5-2b/5-3/5-4）：盆=瓶下半截·盖=瓶上半截倒扣挪放（props-atmos SEAM_FRAC=0.30）＋
 *       托里拆利管封口端真半圆弧底/气压计管两端平口无塞＋进空气钮三处全删＋UI三区重构（底部=全局动作·
 *       参数组挪右侧固定面板·R3b s1 同款 pcard 分组可折叠卡+滑杆◀▶步进+语义锚点）＋海面深蓝+桌面段土地面。
 * R4c（8-8~8-12）：箭头入盆居中（down=盆内水面正上方 x=basin.cx·up=封闭盆顶 x=basin.cx·S.arrow 判定逐字不动）＋
 *       管顶真空段橙色脉冲「真空」标签（vacuumMm>0 单判据·sin 呼吸 1.75s·拔塞进气/未倒置/水版满管=不显示）＋
 *       大气压滑杆 rng-pressure 双向联动（p=P0−10h 可逆单源·p<51325Pa 海拔钉 5000m pExt 直驱·切换连续锁⑭）＋
 *       背景随 pExt/P0 渐暗至黑（sceneryState dim=(pExt/P0)×(1−SKY_DIM·alt/5000)·远景/桌面同暗·装置后绘保持可辨）＋
 *       面板加宽 138→170px＋全屏钮文案 toggle（s1 R4b 同款）＋◀▶四步进钮及其步进常量删除·滑杆占满卡宽。
 * R16a（20-2/20-3/20-4）：滑杆锚点小字 span 退役→数值框「值＋空格＋锚点名」后缀（三表单源·
 *       随 input/追踪实时换·沸点框零改·读数缓存去抖口径零改）＋分子钮移底栏 #zone-bottom grp-mol（右面板分子卡
 *       整卡撤·id/绑定零改）＋暗底对比度自适应 uiContrast(dk=1−dim) 单源（h=标尺字 mix(#475569→#f1f5f9,dk)/线
 *       mix(#64748b→#e2e8f0,dk)·读数牌底 mix(rgba(255,255,255,.45)→rgba(15,23,42,.62),dk)·标签/sub→#cbd5e1/#e2e8f0·
 *       值色 mix(col→#fff,0.3dk)·dk>0.5 字加 1px 深描边 rgba(0,0,0,0.55)·亮底 dk≈0 现状色值零变·真空标签橙=语义色
 *       不参与灰系 mix 仅吃深描边）。物理零涉：p_ext 粗算/沸点公式/分子层/锁③④⑦零改。
 * R18a（22-1）：对比度v2 二值+光晕——inkOn(lum,key) 新单源：lum<0.42→浅字#f8fafc＋深晕 rgba(2,6,23,0.75)/lum>0.58→深字#1e293b＋浅晕 rgba(255,255,255,0.7)/0.42..0.58 滞回带保持上一帧边（inkMem 按 key 单源记忆防抖）·v1 字色连续 mix 过中灰路径整撤（contrastAt 硬阈0.45/uiContrast lab/sub/foot mix 退役）·h=标尺/管侧刻度（props-atmos markUCAt 注入增 haloRGB/haloA·数字刻度先晕后字·缺省零变）/真空标签（橙语义保留＋晕宽1→2）＝strokeText 先晕后字常挂·读数牌 lumPanel=牌底 mix rgb 亮度×alpha(≥0.85) 与牌心局部场景亮度合成→inkOn(…,'panel') 二值＋值色语义 mix(col→#fff,0.35dk) 保留＋反色晕强 mix 0.3→0.55 by (1−lumPanel)·uiContrast 保留取证壳·probe uiContrast()=lastPanelUC 实绘直读（未绘兜壳算）。
 * R17a（21-2/21-3）：局部背景对比度——localBgLum(y) 单源按文字世界 y 落场景三段（天空0..hz/海·草·山hz..deskY/地deskY..H）
 *       取带基色亮度×dim→0..1（场景色带绘制零改·GRASS/MTN 镜像常量仅取样）；contrastAt(y)：带暗(lum<0.45)→浅字#f1f5f9+深描边
 *       rgba(0,0,0,0.55)/带亮→深字#334155+浅描边rgba(255,255,255,0.5)·h=标尺/管侧刻度(props-atmos markUCAt 注入·缺省=原色零变)/
 *       真空标签各按自身 y；读数牌底改近不透明 mix(rgba(248,250,252,0.92)→rgba(15,23,42,0.88),dk全局) 不再半透叠带·牌内
 *       标签/值/粗算值行字色跟牌底·值色 mix(col→#fff,0.35·dk)。后缀精确匹配——exactAnchor(v,arr,step)：|v−a|<step·0.5+1e-9
 *       才返名否则''（就近归名逻辑退役）·三表同口径(step=滑杆step单源：密度0.05/海拔50/气压P_SNAP=50)·显示串=值+(名?' '+名:'')·
 *       沸点零改·缓存去抖全串比较口径零改。物理零涉：p_ext 粗算/沸点公式/分子层/场景色带绘制/锁③④⑦零改。
 * 托里拆利高度差解算器：h=p₀/(ρg)·p₀=1.013×10⁵Pa·g=9.8；倾斜几何=斜柱变长/竖直高度差恒等/液面恒水平（物理锁③）。
 * 工程红线：17分数坐标零像素缓存（几何每帧由 layout+state 现算）/ 18版本戳单源 / 尺寸=画布H比例单点常量 /
 *       rAF 连续动画禁 setInterval / 状态切换全走缓动积分（锁⑭）/ 欠阻尼参数写死常量 / 音效判 SFX.isOn / 真 pointer 事件。
 * 设计依据：八下-第9章-设计书.md v4（C1/C2）；视觉玩法原创，教材图仅意境参考。
 * ========================================================================== */
(function(){
'use strict';
var STAMP='20261221C9R20a'; /* 红线18：版本戳单源（HTML ?v= 与此同值） */
var cv=document.getElementById('scene'); if(!cv) return;
var ctx=cv.getContext('2d');
var PA=window.PROPS_ATMOS;
if(!PA){ console.error('[C9S2CORE] props-atmos 未加载'); return; }

/* ---------- 物理/布局常量（单点定义·尺寸=画布H比例禁绝对px） ---------- */
var P0=1.013e5, G=9.8;          /* 标准大气压 Pa · g N/kg（解算器单源） */
var TUBE_MM=1000;               /* 玻璃管长 1m=1000mm */
var RHO_MIN=1.0, RHO_MAX=13.6;  /* 密度滑杆行程 g/cm³（水↔水银） */
var TUBE_H_FRAC=0.52;           /* 1m管长px = 画布H×此（尺寸单源） */
var TUBE_R_THIN=0.0105, TUBE_R_THICK=0.017; /* 管外半径=画布H比例（粗细两档） */
var BASIN_W_FRAC=0.36, BASIN_H_FRAC=0.135;  /* 槽外框宽/高=画布H比例 */
var BASIN_BOT_FRAC=0.80;        /* 槽底y=画布H比例（避控制栏区） */
var DESK_Y_FRAC=0.58;           /* 桌面线y=画布H比例 */
var DEPTH_MIN=0.25, DEPTH_MAX=0.80, DEPTH_DEF=0.5; /* 插入深度行程（分数） */
var DEPTH_SUB_A=0.06, DEPTH_SUB_B=0.30; /* 管底没深=槽内深×(A+B·depth)（单源） */
var TILT_MAX=32*Math.PI/180;    /* 倾斜限幅（35°极限时斜柱超管长的物理边界内） */
var OMEGA=7.5, ZETA=0.55;       /* 液柱阻尼弹簧：欠阻尼·过冲≤2次·~1s停稳（物理锁⑭·参数写死） */
var OVER_MIN_MM=1.0;            /* 过冲计数最小幅值（mm） */
var FALL_T=2.2, FALL_HANDOFF=0.8, FALL_P=3; /* 倒置缓落：总时长s/交接点/(1-u)³缓出（仪式感节奏 2-3s） */
var TILT_OMEGA=9, TILT_ZETA=0.95; /* 倾斜阻尼（分量感·近临界） */
var LVL_OMEGA=6, LVL_ZETA=0.7;    /* 槽液面弹簧（管插入排开微升→回落平衡） */
var LVL_MM_A=3, LVL_MM_B=8;       /* 槽液面抬升目标=A+B·depth（mm·视觉放大 LVL_AMP） */
var LVL_AMP=2.2;                  /* 液面位移视觉放大系数（真排开量太小·教学可视） */
var SEAL_RATIO=1.08;              /* 气压计配置：盆内封闭气压=SEAL_RATIO×p₀（盖密封微压缩·定性常量） */
var V_THR=0.15;                   /* R20a 24-2：溢流→喷射临界出口速 m/s（单源常量·p_crit2=p_crit1−0.5ρ·v_thr²） */
var JET_LOSS_K=0.9;               /* R20a 24-2：喷射失液链盆面降幅系数 mm/(m/s)/s（盆面降速=JET_LOSS_K×vJet·盆面降→H_top涨→v涨正反馈单源·实测定） */
var BARO_DRAIN_MM=900;            /* R20a 24-2：空气进口后柱快排速率 mm/s（盆面<管口→柱顶自满管落至盆液面·连续禁跳锁⑭·实测定） */
var FLY_T=0.6;                    /* 场景飞入 600ms 锁输入（四规范①） */
var RHO_TRACK=6, DEP_TRACK=8, RAD_TRACK=10; /* 密度/插深/管径 连续追踪速率（1/s·禁跳变） */
var LID_T=0.6;                    /* 盖开合/配置切换过渡 600ms */
var EGG_RHO=1.06;                 /* 彩蛋触发密度阈值（滑杆到 1.0 档） */
/* ---- D4 新增：海拔/沸点（E2-P7）＋分子层（E2-P8）＋四联读数牌（E2-P9）·单点常量 ---- */
var ALT_MAX=5000;                 /* 海拔滑杆行程 m（青藏高原档） */
var ALT_PA_M=10;                  /* 粗算式斜率：p_ext(h)=P0−10·h（设计书：3000m内每10m约减100Pa·全程同斜率粗算） */
var BOIL_K=28;                    /* 沸点映射：T_boil=100−28·(1−p_ext/P0)（h=0→100.0℃·5000m→≈86.1℃） */
var ALT_TRACK=5;                  /* 海拔→外气压连续追踪速率 1/s（锁⑭禁跳变） */
var MOL_N0=60;                    /* 分子每侧上限（性能优先） */
var MOL_R_FRAC=0.006;             /* 分子半径=画布H比例（尺寸单源） */
var MOL_V_FRAC=0.15;              /* 布朗基础速率=画布H比例/s */
var MOL_FADE=6;                   /* 分子淡入淡出 alpha 追踪速率（渐变禁瞬闪） */
var PANEL_TRACK=7;                /* 读数牌 pickSlot 换位连续追踪速率 */
var MOL_TUBE_FRAC=0.4;            /* S2b C4：管内气室蓝分子编制=大气侧编制×此分数（管容积小·定性常量） */
/* ---- S2b 新增（v4 C3）：三段背景 crossfade·单点常量 ---- */
var SCY_HZ_FRAC=0.62;             /* 地平线/地面基准=deskY分数（远景带=0→deskY·桌面段保留不动） */
var SCY_BAND=400;                 /* 过渡带半宽 m（段界 800/2500 各±400 渐隐渐显·禁硬切） */
var SKY_SEG=[                     /* 三段天空渐变色标 [topR,G,B,botR,G,B]（亮底克制·逐段变深=空气稀薄） */
  [226,236,244,241,246,250],      /* 0~800m 海边 */
  [204,222,238,232,240,245],      /* 800~2500m 草地 */
  [173,198,224,219,230,239]       /* 2500~5000m 高山（青藏高原意境·与沸点<90℃呼应） */
];
var SKY_DIM=0.16;                 /* 天空随海拔连续变深系数（×(1−DIM·alt/5000)·严格单调） */
/* ---- S2a 新增（v4 C1/C2）：「开始实验」全程时间线＋管立槽旁位姿＋慢放·单点常量 ---- */
var PLUG_LOOSE=0.22;              /* 初始态塞子微浮量（plugT·时间线塞紧拍 ease-in 压到 0） */
var STAND_GAP_FRAC=0.105;         /* 初始立管位：管轴与槽左缘水平间距=画布H分数（管立槽旁左侧·盖挪放右侧不互扰） */
var TL_LIFT_FRAC=0.045;           /* 提管拍抬升高度=画布H分数 */
var TL_SEAT_T=0.28, TL_LIFT_T=0.5, TL_FLIP_T=0.95, TL_ENTRY_T=0.4, TL_UNPLUG_T=0.28; /* 拍时长s（塞紧/提管/弧线倒转/入液/液下拔塞） */
var TL_FALL_T=1.3, TL_FALL_HANDOFF=0.75; /* 液柱下降拍：FALL_P 缓出节奏复用＋交接弹簧（总时长常速≈3.4s） */
var TL_ENTRY_ABOVE_MM=12;         /* 弧线拍终点管口悬于槽液面上方高度（mm） */
var SLOWMO=0.2;                   /* 慢放倍率（照 s1 口径：只缩每帧仿真 dt·物理不变） */
/* ---- R3c 新增（5-3/5-4）：海面/土地面色值（单源·探针㊱㊲引用；R4c 8-10：◀▶步进钮删除→其步进常量一并退役） ---- */
var SEA_TOP='#0b3a66', SEA_BOT='#2e86c8';   /* 海面渐变：远海深海蓝→近岸亮蓝（5-4 一眼是海） */
var LAND_TOP='#b98d5a', LAND_BOT='#8a6238'; /* 土地面渐变：远缘土黄→近缘土棕（5-4 全海拔统一土地基） */
/* ---- R17a-T2(21-2) 新增：草地/高山带基色镜像常量（localBgLum 取样专用·drawGrass/drawMountains 绘制体色值零改） ---- */
var GRASS_TOP='#c5d7ae', GRASS_BOT='#b3cca0';  /* 草地缓坡基色（与 drawGrass 两层填充同值镜像） */
var MTN_TOP='#aab9cd', MTN_BOT='#93a5bc';      /* 高山山脊基色（与 drawMountains 两层填充同值镜像） */
/* ---- R4c 新增（8-11/8-12）：真空橙脉冲标签＋大气压滑杆钉态阈值（单源·探针㊶㊷引用） ---- */
var VAC_RGB='255,140,0';        /* 真空标签橙（与 mol-layer SEAL_COL 封闭气橙同色系·协调单源） */
var VAC_T=1.75;                 /* 脉冲呼吸周期 s（sin 透明度呼吸·约1.5-2s档） */
var VAC_A0=0.45, VAC_A1=0.40;   /* 标签 alpha=VAC_A0+VAC_A1·sin（[0.05,0.85]·两次采样差>0=脉冲证据） */
var P_PIN=51325;                /* 大气压滑杆钉态阈值 Pa：p<此→海拔钉 ALT_MAX 趋真空态·pExt 目标=滑杆值直驱（≥此恢复 P0−10h 换算·边界两侧 pExt 目标恒等=连续禁跳变锁⑭） */
var P_SNAP=50;                  /* rng-pressure 滑杆 step（=html 单源同值·回写 snap 用·锚点 51300/101300 恰落刻度） */
/* ---- R16a(20-2)→R17a-T3(21-3)：数值框后缀锚点（三表单源·沸点框零后缀）——就近归名退役→精确匹配：
   exactAnchor(v,arr,step) |v−a|<step·0.5+1e-9 才返名，否则 ''（显示串=纯值）·step=滑杆 step 单源同值 ---- */
var RHO_ANCHORS=[[1.0,'水'],[13.6,'水银']];               /* 密度 g/cm³（精确窗 ±RHO_STEP/2） */
var ALT_ANCHORS=[[0,'海边'],[1500,'草地'],[5000,'高原']];   /* 海拔 m（原 alt-anchors 三锚同值） */
var P_ANCHORS=[[0,'真空'],[51300,'半真空'],[101300,'标准']]; /* 大气压 Pa（原 p-anchors 三锚同值·51300 恰落 P_SNAP 刻度） */
var RHO_STEP=0.05, ALT_STEP=50;  /* rng-density/rng-altitude 滑杆 step（=html step 属性同值单源·气压 step=P_SNAP=50） */
function exactAnchor(v,arr,step){ /* R17a-T3(21-3) 精确匹配单源：非锚点=''（纯值串） */
  for(var i=0;i<arr.length;i++){ if(Math.abs(v-arr[i][0])<step*0.5+1e-9) return arr[i][1]; }
  return '';
}

/* ---------- 布局（resize 全量重算·红线17：状态只存分数/物理量，像素每帧现算） ---------- */
var L={W:0,H:0,dpr:1,tubeLen:0,mmPx:0,basinW:0,basinH:0,basinCX:0,basinTopY:0,deskY:0};
function layout(){
  var rect=cv.getBoundingClientRect();
  L.W=Math.max(320,rect.width); L.H=Math.max(240,rect.height);
  L.dpr=Math.min(2,window.devicePixelRatio||1);
  cv.width=Math.round(L.W*L.dpr); cv.height=Math.round(L.H*L.dpr);
  L.tubeLen=L.H*TUBE_H_FRAC;
  L.mmPx=L.tubeLen/TUBE_MM;
  L.basinW=Math.min(L.W*0.62,L.H*BASIN_W_FRAC);
  L.basinH=L.H*BASIN_H_FRAC;
  L.basinCX=L.W*0.5;
  L.basinTopY=L.H*BASIN_BOT_FRAC-L.basinH;
  L.deskY=L.H*DESK_Y_FRAC;
}

/* ---------- 状态（逻辑量单源：mm/分数/弧度·禁存像素） ---------- */
var S={
  t:0, flyT:0, locked:true,
  mode:'torricelli',
  lidSealed:false, lidT:0,          /* lidT 动画量 0=盖开 1=盖密封 */
  plugOpen:false, plugT:0,          /* plugT 动画量 0=塞住 1=拔出（R3c：手动入口退役·只走时间线自动拔塞） */
  baroT:0,                          /* R3c：管形连续形变量 0=托里拆利(弧底+翻边+塞) 1=气压计(两端平口无塞)·锁⑭ */
  inverted:false,
  rhoTgt:RHO_MAX, rhoCur:RHO_MAX,   /* 密度：滑杆目标+连续追踪（色相/高度禁跳变） */
  thick:0, rCur:0,                  /* 粗细档+半径连续追踪 */
  depth:DEPTH_DEF, depthTgt:DEPTH_DEF,
  tilt:0, tiltV:0, tiltTgt:0, drag:null, pdown:null,
  hMm:TUBE_MM, hV:0, phase:'hold', fallT:0, fallH0:0, fallHT:0,
  over:0, overMax:0, hTgtPrev:null, settled:true,
  lvl:0, lvlV:0,                    /* 槽液面抬升（mm） */
  ovfSt:0, airIn:false, jetLossMm:0, vJet:0, pC1:0, pC2:0,  /* R20a 24-2：超顶三态 0=正常柱/1=溢流/2=喷射/3=空气进口快排·airIn 闩·失液量mm（盆面降）·出口速m/s·两临界Pa（每帧现算存证） */
  egg:false, eggFired:false,
  altTgt:0, altM:0, pExt:P0, boilC:100,   /* D4：海拔滑杆目标/追踪值·外气压粗算 Pa·沸点 ℃ */
  pPinned:false, pPinTgt:P0, pSrc:'alt',  /* R4c 8-12：大气压滑杆钉态（p<P_PIN）/钉态 pExt 目标 Pa/滑杆回写源（alt=海拔驱动·pres=气压驱动） */
  showMol:false, arrow:'down', molViol:0, /* D4：分子层开关（默认关 v3⑨）/净压差箭头态/越界累计（物理锁⑦） */
  panX:null, panY:null,                   /* D4：四联读数牌现位（pickSlot 连续追踪·禁跳变） */
  slow:false,                             /* S2a：慢放0.2×（照 s1 模式·dt 缩放物理不变） */
  tl:'idle', tlT:0, tlTotal:0,            /* S2a：时间线拍（idle|seat|lift|flip|entry|unplug|fall|done）/拍内时长/累计时长 */
  plugOut:false,                          /* S2a：塞子已被液下拔出（拔出态视觉保持·plugOpen 语义零改） */
  tickT:0
};
var RS={mode:S.mode,lidSealed:false,plugOpen:false,inverted:false,density:RHO_MAX,
  thick:0,depth:DEPTH_DEF,tiltDeg:0,hMm:TUBE_MM,egg:false,settled:true,
  altM:0,pExt:P0,boilC:100,showMol:false};
window.MRR={mode:'atmos',s2:RS}; /* 原地mutate禁重赋值（engine-core契约·D4接线备用） */

/* ---------- 几何现算（每帧/每次命中都重建·零像素缓存） ---------- */
function eased(u){ u=Math.max(0,Math.min(1,u)); return u*u*(3-2*u); } /* smoothstep（时间线脚本拍缓动） */
function lerpN(a,b,t){ return a+(b-a)*t; }
/* S2a 管位姿单源（v4 C1）：初始=管竖直立槽旁左侧（封闭端立桌面·管口朝上·塞微浮）；
   时间线脚本拍：塞紧→提管→180°弧线倒转（绕管中心·口端扫弧）→管口入液→液下拔塞→落定；
   落定/倒置态=原槽内支点（管口端为轴·与既有倾斜/插深玩法几何逐位兼容）。
   轴端约定：翻转拍前轴端=封闭端（plugAtPivot=false·口在远端）；入液拍起轴端=管口（plugAtPivot=true）——
   ψ=π 交接瞬间两约定描述同一世界线段（禁跳变·探针⑰逐帧采样验证） */
function tubePose(g,p){
  var w2=L.tubeLen/2;
  var inX=g.basin.cx, inY=g.liqBaseY+g.innerH*(DEPTH_SUB_A+DEPTH_SUB_B*S.depth); /* 槽内支点（管口终位） */
  var standX=g.basin.cx-g.basin.w/2-L.H*STAND_GAP_FRAC;                          /* 立管位轴x（槽旁左侧） */
  if(S.tl!=='idle'){
    if(S.tl==='seat'){
      p.tubeBotX=standX; p.tubeBotY=g.basin.botY; p.tiltDraw=S.tilt; p.plugAtPivot=false; p.pivotInBasin=false;
    }else if(S.tl==='lift'){
      var ul=eased(S.tlT/TL_LIFT_T);
      p.tubeBotX=standX; p.tubeBotY=g.basin.botY-L.H*TL_LIFT_FRAC*ul; p.tiltDraw=S.tilt; p.plugAtPivot=false; p.pivotInBasin=false;
    }else if(S.tl==='flip'){
      var uf=eased(S.tlT/TL_FLIP_T), psi=uf*Math.PI;
      var entryStartY=g.liqBaseY-TL_ENTRY_ABOVE_MM*g.mmPx;
      var c0x=standX, c0y=g.basin.botY-L.H*TL_LIFT_FRAC-w2;      /* 提管后管中心 */
      var c1x=inX,    c1y=entryStartY-w2;                         /* 弧线终点管中心（口悬液面上方） */
      var ccx=lerpN(c0x,c1x,uf), ccy=lerpN(c0y,c1y,uf);
      /* 口端=中心+(len/2)(sinψ,−cosψ)·封闭端(轴)=中心−同向量 */
      p.tubeBotX=ccx-Math.sin(psi)*w2; p.tubeBotY=ccy+Math.cos(psi)*w2;
      p.tiltDraw=psi; p.plugAtPivot=false; p.pivotInBasin=false;
    }else if(S.tl==='entry'){
      var ue=eased(S.tlT/TL_ENTRY_T);
      var entryStartY2=g.liqBaseY-TL_ENTRY_ABOVE_MM*g.mmPx;
      p.tubeBotX=inX; p.tubeBotY=lerpN(entryStartY2,inY,ue); p.tiltDraw=S.tilt; p.plugAtPivot=true; p.pivotInBasin=true;
    }else{ /* unplug/fall/done：落定位姿（槽内支点·既有玩法几何） */
      p.tubeBotX=inX; p.tubeBotY=inY; p.tiltDraw=S.tilt; p.plugAtPivot=true; p.pivotInBasin=true;
    }
  }else if(S.inverted){
    p.tubeBotX=inX; p.tubeBotY=inY; p.tiltDraw=S.tilt; p.plugAtPivot=true; p.pivotInBasin=true;
  }else{
    p.tubeBotX=standX; p.tubeBotY=g.basin.botY; p.tiltDraw=S.tilt; p.plugAtPivot=false; p.pivotInBasin=false;
  }
}
function geom(){
  var g={};
  g.mmPx=L.mmPx;
  g.basin={cx:L.basinCX,topY:L.basinTopY,w:L.basinW,h:L.basinH,botY:L.basinTopY+L.basinH};
  var wth=L.basinW*0.028;
  g.innerTop=g.basin.topY+g.basin.h*PA.SEAM_FRAC+wth*0.6; /* R3c：盆=瓶下半截·内腔顶=截口内侧（SEAM_FRAC 单源引用禁硬编码） */
  g.innerBot=g.basin.botY-wth*1.4;
  g.innerH=g.innerBot-g.innerTop;
  g.liqBaseY=g.innerTop+g.innerH*0.30;          /* 槽内静液面基准 */
  g.liqY=Math.min(g.innerBot-2,g.liqBaseY-S.lvl*g.mmPx*LVL_AMP+S.jetLossMm*g.mmPx); /* 当前液面（排开微升＋R20a 24-2 喷射失液降项 jetLossMm·mm→px 1:1·插深/排开弹簧口径零改） */
  g.tubeR=L.H*(S.thick?TUBE_R_THICK:TUBE_R_THIN);
  g.rAnim=S.rCur;
  /* S2a：管位姿（立槽旁/时间线脚本/槽内支点 三态单源·tubeBotX/Y=轴端动画量） */
  tubePose(g,g);
  g.subPx=g.pivotInBasin?Math.max(0,g.tubeBotY-g.liqY):0; /* 管口没入深度（竖直px·管立槽旁=0） */
  g.subMm=g.subPx/g.mmPx;
  g.len=L.tubeLen;
  g.topX=g.tubeBotX+Math.sin(g.tiltDraw)*g.len;
  g.topY=g.tubeBotY-Math.cos(g.tiltDraw)*g.len;
  /* 液柱：竖直高度差 hMm（物理量·锁③不变量）→ 沿管长度（斜柱变长）；时间线脚本拍=密封满管 */
  g.tlScript=(S.tl==='seat'||S.tl==='lift'||S.tl==='flip'||S.tl==='entry'||S.tl==='unplug');
  g.colLenMm=g.tlScript?TUBE_MM:Math.max(0,Math.min(TUBE_MM,(S.hMm+g.subMm)/Math.cos(S.tilt)));
  g.colLenPx=g.colLenMm*g.mmPx;
  g.vDiffMm=g.pivotInBasin?g.colLenMm*Math.cos(S.tilt)-g.subMm:S.hMm; /* 实际竖直高度差（满管封顶时自洽·管在槽外=满管柱高） */
  g.menX=g.tubeBotX+Math.sin(g.tiltDraw)*g.colLenPx;
  g.menY=g.tubeBotY-Math.cos(g.tiltDraw)*g.colLenPx;
  g.vacuumMm=(S.plugOpen||!S.inverted)?0:TUBE_MM-g.colLenMm;
  g.rhoFrac=(S.rhoCur-RHO_MIN)/(RHO_MAX-RHO_MIN);
  return g;
}
function pExtMm(){ return S.pExt/(S.rhoCur*1000*G)*1000; } /* D4：p_ext/(ρg)（alt=0 时 pExt=P0 与 D3 p₀/(ρg) 逐位一致） */
function hFullMm(g){ return TUBE_MM*Math.cos(S.tilt)-g.subMm; }
/* 托里拆利高度差解算器：目标竖直高度差（mm）
   塞住+倒置：h=p_ext/(ρg)（封顶=满管）；塞住+未倒置：满管；
   打开+盖开：0（进空气·唯一变小→回落至槽液面）；打开+盖密封：气压计 (p_sealed−p_ext)/(ρg)
   D4：p_ext=P0−10·altM（h=0 时 p_sealed−p_ext=(SEAL_RATIO−1)P0 与 D3 逐位一致·60.8mm 禁回归） */
function hTargetMm(g){
  g=g||geom();
  if(S.plugOpen){
    if(S.lidSealed){
      if(S.airIn)return 0;                           /* R20a 24-2：盆面<管口空气进口→柱归盆液面（与盖开进空气同口径） */
      if(S.ovfSt===1||S.ovfSt===2)return hFullMm(g); /* R20a 24-2：溢流/喷射期=满管封顶（读数液柱=实际柱高） */
      return Math.min((SEAL_RATIO*P0-S.pExt)/(S.rhoCur*1000*G)*1000, hFullMm(g)); /* 正常柱原式逐字零改 */
    }
    return 0;
  }
  if(!S.inverted) return hFullMm(g);
  return Math.min(pExtMm(),hFullMm(g));
}

/* ---------- 仿真步进（全连续积分·禁赋值跳变·锁⑭） ---------- */
function stepSim(dt){
  S.t+=dt;
  /* 场景飞入 600ms 锁输入 */
  if(S.flyT<FLY_T){ S.flyT+=dt; S.locked=S.flyT<FLY_T; }
  /* 动画量连续追踪（600ms 过渡/指数趋近）·S2a 塞子目标量：拔出(手动/液下)=1·时间线脚本拍由 tlStep 覆写·初始=微浮 */
  S.lidT+=((S.lidSealed?1:0)-S.lidT)*Math.min(1,dt/LID_T*3);
  S.baroT+=((S.mode==='barometer'?1:0)-S.baroT)*Math.min(1,dt/LID_T*3); /* R3c：管形连续形变（锁⑭禁瞬跳） */
  var plugTgt=(S.plugOpen||S.plugOut)?1:(S.tl==='idle'?PLUG_LOOSE:0);
  S.plugT+=(plugTgt-S.plugT)*Math.min(1,dt/LID_T*3);
  S.rhoCur+=(S.rhoTgt-S.rhoCur)*Math.min(1,dt*RHO_TRACK);
  S.depth+=(S.depthTgt-S.depth)*Math.min(1,dt*DEP_TRACK);
  var rTgt=L.H*(S.thick?TUBE_R_THICK:TUBE_R_THIN);
  S.rCur+=(rTgt-S.rCur)*Math.min(1,dt*RAD_TRACK);
  /* D4：海拔→外气压→沸点 连续追踪（粗算单源·alt=0 时 pExt≡P0 逐位不变）
     R4c 8-12：pExt 目标单源＝钉态(p<P_PIN·气压滑杆直驱 S.pPinTgt)/换算态(P0−10·altM)·
     边界 p=51325 两侧目标恒等(51325=51325·altTgt 4997.5↔钉5000 由 altM 追踪吸收)＝连续禁跳变锁⑭ */
  S.altM+=(S.altTgt-S.altM)*Math.min(1,dt*ALT_TRACK);
  var pTgt=S.pPinned?S.pPinTgt:Math.max(0,P0-ALT_PA_M*S.altM);
  S.pExt+=(pTgt-S.pExt)*Math.min(1,dt*ALT_TRACK);
  S.boilC=100-BOIL_K*(1-S.pExt/P0);
  /* D4：净压差箭头态（气压计=sign(p_sealed−p_ext) 上托 / 托里拆利=大气下压盆面） */
  S.arrow=(S.mode==='barometer'&&SEAL_RATIO*P0>S.pExt)?'up':'down';
  /* S2b C4：分子层编制目标单源（橙=仅盖密封盆内恒N0 / 蓝=连通：盖开盆内+大气∝pExt / 管内=拔塞后涌入·塞住真空段=零分子） */
  if(MOL)MOL.setTargets(molTargets());
  /* D4：海拔/沸点控制栏读数（缓存去抖·仅变化帧写DOM）＋R4c 8-12：大气压读数/滑杆回写（海拔驱动相·缓存去抖禁抖）
     R16a 20-2→R17a-T3(21-3)：海拔/大气压读数后缀＝值+(exactAnchor 名?' '+名:'') 精确匹配（非锚点=纯值串·沸点框零改·缓存比较=全串含后缀·去抖口径零改） */
  var aName=exactAnchor(S.altM,ALT_ANCHORS,ALT_STEP);
  var aStr=Math.round(S.altM)+(aName?' '+aName:''), bStr=S.boilC.toFixed(1);
  if(aStr!==uiAlt){ uiAlt=aStr; var eA=el('ro-altitude'); if(eA)eA.textContent=aStr; }
  if(bStr!==uiBoil){ uiBoil=bStr; var eB=el('ro-boil'); if(eB)eB.textContent=bStr; }
  var pName=exactAnchor(S.pExt,P_ANCHORS,P_SNAP);
  var pStr=Math.round(S.pExt)+(pName?' '+pName:'');
  if(pStr!==uiPres){ uiPres=pStr; var eP=el('ro-pressure'); if(eP)eP.textContent=pStr; }
  if(S.pSrc==='alt'){ var eR=el('rng-pressure'); if(eR){ var sn=String(Math.round(Math.round(S.pExt)/P_SNAP)*P_SNAP);
    if(eR.value!==sn)eR.value=sn; } }
  /* 倾斜阻尼弹簧（分量感） */
  var ta=TILT_OMEGA*TILT_OMEGA*(S.tiltTgt-S.tilt)-2*TILT_ZETA*TILT_OMEGA*S.tiltV;
  S.tiltV+=ta*dt; S.tilt+=S.tiltV*dt;
  /* 槽液面弹簧（管插入排开微升→回落平衡·S2a：管立槽旁/时间线未入液=无排开） */
  var lvlTgt=S.inverted?LVL_MM_A+LVL_MM_B*S.depth:0;
  var la=LVL_OMEGA*LVL_OMEGA*(lvlTgt-S.lvl)-2*LVL_ZETA*LVL_OMEGA*S.lvlV;
  S.lvlV+=la*dt; S.lvl+=S.lvlV*dt;
  /* 液柱高度：S2a 时间线脚本拍=密封满管连续追踪；否则 倒置缓落段（脚本化连续下落·交接速度连续）→ 欠阻尼弹簧段 */
  var g=geom();
  /* R20a 24-2：气压计超顶三态单源（每帧现算·gate=管顶开+盖密封+管口在盆（pivotInBasin）+非脚本拍·托里拆利态 plugOpen=false 整块零触）
     p_crit1=p_sealed−ρg·H_top（p_sealed=SEAL_RATIO·P0·H_top=盆面→管顶 m）·p_crit2=p_crit1−0.5ρ·v_thr²（V_THR 单源）
     0=正常柱（hTargetMm 原式零改）1=溢流（满管封顶+翻沿淌回盆视觉·零净损盆面不动）2=喷射（v=√(2g·Δh_over)·射流落盆外=失液→盆面降→H_top涨→v涨正反馈）
     3=空气进口快排（盆面<管口世界y→闩 airIn·柱自管口快排至盆面·喷停） */
  var baroNow=S.plugOpen&&S.lidSealed&&g.pivotInBasin&&!g.tlScript;
  if(!baroNow){ S.ovfSt=0; S.vJet=0; }
  else if(S.airIn){ S.ovfSt=3; S.vJet=0; }
  else{
    var rhoKg=S.rhoCur*1000, pSealed=SEAL_RATIO*P0;
    var hTopM=Math.max(0,(g.liqY-g.topY)/g.mmPx)/1000;       /* 盆面→管顶 m（y轴向下·liqY>topY·红线17 每帧实读现算） */
    S.pC1=pSealed-rhoKg*G*hTopM;
    S.pC2=S.pC1-0.5*rhoKg*V_THR*V_THR;
    if(S.pExt>S.pC1){ S.ovfSt=0; S.vJet=0; }
    else if(S.pExt>S.pC2){ S.ovfSt=1; S.vJet=0; }            /* 溢流带（宽=0.5ρ·v_thr²·水≈11Pa）：零净损=jetLossMm 不动 */
    else{
      S.ovfSt=2;
      var dHOver=(pSealed-S.pExt)/(rhoKg*G)-hTopM;           /* 超顶压头 m */
      S.vJet=Math.sqrt(Math.max(0,2*G*dHOver));              /* 出口速单源 */
      S.jetLossMm+=JET_LOSS_K*S.vJet*dt;                     /* 失液→盆面降（下帧 hTopM 涨→p_crit1 降→vJet 涨=正反馈） */
      if(g.liqY>=g.tubeBotY){ S.airIn=true; S.ovfSt=3; S.vJet=0; } /* 盆面降到管口以下→空气进口闩（喷停） */
    }
  }
  var hT=hTargetMm(g);
  if(g.tlScript){
    S.hMm=hFullMm(g); S.hV=0; S.phase='hold'; S.settled=true; S.hTgtPrev=hT;
  }else if(S.ovfSt===3&&S.hMm>0){ /* R20a 24-2：空气进口柱快排（限速下降·快率单源 BARO_DRAIN_MM·连续禁跳锁⑭·喷停后柱归盆面） */
    S.hMm=Math.max(0,S.hMm-BARO_DRAIN_MM*dt); S.hV=0; S.phase='hold';
    S.settled=S.hMm<0.5; S.hTgtPrev=hT;
  }else{
    if(S.hTgtPrev!==null&&Math.abs(hT-S.hTgtPrev)>2){ S.over=0; if(S.phase==='fall'&&Math.abs(hT-S.fallHT)>2)S.phase='spring'; }
    S.hTgtPrev=hT;
    if(S.phase==='fall'){
      S.fallT+=dt;
      var u=S.fallT/(S.tl==='fall'?TL_FALL_T:FALL_T);
      if(u<(S.tl==='fall'?TL_FALL_HANDOFF:FALL_HANDOFF)){
        var D=S.fallH0-S.fallHT;
        S.hMm=S.fallHT+D*Math.pow(1-u,FALL_P);
        S.hV=-FALL_P*D*Math.pow(1-u,FALL_P-1)/(S.tl==='fall'?TL_FALL_T:FALL_T);
      }else{
        S.phase='spring';
      }
    }
    if(S.phase==='spring'||S.phase==='hold'){
      var pe=S.hMm-hT;
      var a=OMEGA*OMEGA*(hT-S.hMm)-2*ZETA*OMEGA*S.hV;
      S.hV+=a*dt; S.hMm+=S.hV*dt;
      var e=S.hMm-hT;
      if(pe*e<0&&Math.abs(pe)>OVER_MIN_MM){ S.over++; if(S.over>S.overMax)S.overMax=S.over; }
      S.settled=Math.abs(e)<0.5&&Math.abs(S.hV)<3;
      if(S.settled&&S.phase==='spring')S.phase='hold';
    }
  }
  /* S2a：时间线拍推进（塞紧/提管/弧线/入液/液下拔塞 脚本·fall 拍交棒既有弹簧机制） */
  if(S.tl!=='idle'&&S.tl!=='done')tlStep(dt,g,hT);
  /* 水版彩蛋（物理锁④）：密度滑到 1.0 → 满管无真空段 → 教学彩蛋提示条＋音效（边沿触发一次） */
  var eggNow=S.rhoCur<=EGG_RHO&&S.inverted&&!S.plugOpen&&g.colLenMm>=TUBE_MM-1;
  if(eggNow&&!S.eggFired){
    S.eggFired=true;
    if(SFX_ON()&&window.playEasterEgg)playEasterEgg();
  }
  if(S.rhoCur>EGG_RHO+0.2)S.eggFired=false; /* 回拖水银区重新武装 */
  S.egg=eggNow;
  var hint=document.getElementById('egg-hint');
  if(hint)hint.classList.toggle('on',eggNow);
  /* MRR 同步（原地mutate·D4 引导/读数接线备用） */
  RS.mode=S.mode; RS.lidSealed=S.lidSealed; RS.plugOpen=S.plugOpen; RS.inverted=S.inverted;
  RS.density=+S.rhoCur.toFixed(2); RS.thick=S.thick; RS.depth=+S.depth.toFixed(3);
  RS.tiltDeg=+(S.tilt*180/Math.PI).toFixed(2); RS.hMm=+g.vDiffMm.toFixed(1);
  RS.egg=S.egg; RS.settled=S.settled&&S.phase!=='fall';
  RS.altM=Math.round(S.altM); RS.pExt=Math.round(S.pExt);
  RS.boilC=+S.boilC.toFixed(1); RS.showMol=S.showMol;
}
function SFX_ON(){ return window.SFX&&SFX.isOn?SFX.isOn():false; }
var uiAlt=null, uiBoil=null, uiPres=null;      /* D4 读数DOM缓存（R4c：+大气压） */
var MOL=null;                     /* D4 分子层实例（mol-layer.js·首次开启时创建） */
/* S2b C4 编制目标单源：sb=盆内橙(盖密封恒N0) / bb=盆内蓝(盖开∝pExt) / ba=大气蓝(∝pExt) /
   bt=管内蓝(倒置+拔塞进气后·真空段塞住时恒=0——真空定义零分子) */
function molTargets(){
  var t={sb:0,bb:0,ba:0,bt:0};
  if(!S.showMol)return t;
  var n=Math.round(MOL_N0*S.pExt/P0);
  if(S.lidSealed)t.sb=MOL_N0; else t.bb=n;
  t.ba=n;
  if(S.inverted&&S.plugOpen)t.bt=Math.round(n*MOL_TUBE_FRAC);
  return t;
}

/* ---------- S2a「开始实验」全程时间线（v4 C1·拍序列脚本·全连续禁赋值跳变） ---------- */
function tlStep(dt,g,hT){
  S.tlT+=dt; S.tlTotal+=dt;
  if(S.tl==='seat'){                       /* 塞紧：plugT ease-in 压到 0（咚声已在 tlStart 播） */
    var u0=Math.min(1,S.tlT/TL_SEAT_T);
    S.plugT=PLUG_LOOSE*(1-u0*u0);
    if(u0>=1){ S.plugT=0; S.tl='lift'; S.tlT=0; }
  }else if(S.tl==='lift'){                 /* 提管（尾端离桌·倾斜弹簧同步归零） */
    if(S.tlT>=TL_LIFT_T){ S.tl='flip'; S.tlT=0; if(SFX_ON()&&window.playTubeInvert)playTubeInvert(); }
  }else if(S.tl==='flip'){                 /* 180°弧线倒转（ψ=0→π·口端扫弧） */
    if(S.tlT>=TL_FLIP_T){ S.tl='entry'; S.tlT=0; if(SFX_ON()&&window.playDrop)playDrop(); }
  }else if(S.tl==='entry'){                /* 管口入液：跨过液面瞬间 inverted=true（排开液面弹簧启动） */
    var ue=eased(Math.min(1,S.tlT/TL_ENTRY_T));
    var mouthY=lerpN(g.liqBaseY-TL_ENTRY_ABOVE_MM*g.mmPx,
      g.liqBaseY+g.innerH*(DEPTH_SUB_A+DEPTH_SUB_B*S.depth),ue);
    if(!S.inverted&&mouthY>=g.liqY)S.inverted=true;
    if(S.tlT>=TL_ENTRY_T){ S.inverted=true; S.tl='unplug'; S.tlT=0; if(SFX_ON()&&window.playPlugOut)playPlugOut(); }
  }else if(S.tl==='unplug'){               /* 液下拔塞：plugT ease-in 0→1 → 交棒缓落 */
    var u1=Math.min(1,S.tlT/TL_UNPLUG_T);
    S.plugT=u1*u1;
    if(u1>=1){
      S.plugT=1; S.plugOut=true;
      S.fallH0=g.vDiffMm; S.fallHT=hT; S.fallT=0; S.phase='fall'; S.over=0;
      S.tl='fall'; S.tlT=0;
    }
  }else if(S.tl==='fall'){                 /* 液柱连续下降→760mm 稳定：弹簧接手即时间线收官 */
    if(S.phase!=='fall'){ S.tl='done'; syncUi(); }
  }
}
function tlStart(){ /* E2-P1 开始实验（btn-start·done 态再点=重置后重播） */
  if(S.locked)return;
  if(S.tl!=='idle'&&S.tl!=='done')return;
  if(S.tl==='done')resetAll();
  S.tl='seat'; S.tlT=0; S.tlTotal=0;
  S.tiltTgt=0;                             /* 立管若有倾角：弹簧连续归零（seat+lift 拍内收敛·禁跳变） */
  if(SFX_ON()&&window.playPlugIn)playPlugIn();
  syncUi();
}
function tlActive(){ return S.tl!=='idle'&&S.tl!=='done'; } /* 时间线脚本进行中=锁配置类交互 */

/* ---------- D4 T2 分子区域（每帧现算·零像素缓存）：
   盆内气室＝盆壁内侧×盖下缘(lidT连续插值)×液面 −管身线段剔除（盖开=蓝bb/盖密封=橙sb·mol-layer 编制分侧）；
   大气侧＝画布矩形−剔除矩形（槽含盖/管包络含顶塞/控制栏/读数牌/彩蛋提示条可见时）；
   S2b C4 管内气室＝弯月面→管顶胶囊（倒置态恒提供·拔塞进气时 bt 编制>0 涌入·塞住=0→真空段零分子） ---------- */
function zoneRect(){
  var z=document.querySelector('.zone'); if(!z)return null;
  var zr=z.getBoundingClientRect(), cr=cv.getBoundingClientRect();
  return {x0:zr.left-cr.left,y0:zr.top-cr.top,x1:zr.right-cr.left,y1:zr.bottom-cr.top};
}
function panelRightRect(){ /* R3c：右侧固定参数面板 DOM 矩形（画布坐标系·剔除区/读数牌避让共用） */
  var z=document.getElementById('panel-right'); if(!z)return null;
  var cs=getComputedStyle(z); if(cs.display==='none'||cs.visibility==='hidden')return null;
  var zr=z.getBoundingClientRect(), cr=cv.getBoundingClientRect();
  return {x0:zr.left-cr.left,y0:zr.top-cr.top,x1:zr.right-cr.left,y1:zr.bottom-cr.top};
}
function hintRect(){
  var hint=el('egg-hint');
  if(!hint||!hint.classList.contains('on'))return null;
  var hr=hint.getBoundingClientRect(), cr=cv.getBoundingClientRect();
  return {x0:hr.left-cr.left,y0:hr.top-cr.top,x1:hr.right-cr.left,y1:hr.bottom-cr.top};
}
function molRegions(){
  var g=geom();
  var wth=L.basinW*0.028;
  var lh=Math.max(5,L.basinH*0.10);
  var rimY=g.basin.topY+wth*0.5;            /* 盖开：气室顶＝盆沿 */
  var lidBotY=g.basin.topY+g.basin.h*0.06;  /* 盖密封：气室顶＝瓶口沿内侧（S2a 瓶剖面视觉同源） */
  var y0=rimY+(lidBotY-rimY)*S.lidT;        /* 盖开合连续过渡（锁⑭） */
  var r=Math.max(2.5,L.H*MOL_R_FRAC);
  var sealed={x0:g.basin.cx-g.basin.w/2+wth+r*0.5,y0:y0+r*0.5,
    x1:g.basin.cx+g.basin.w/2-wth-r*0.5,y1:g.liqY-r*0.5,
    tube:{ax:g.tubeBotX,ay:g.tubeBotY,bx:g.topX,by:g.topY,r:Math.max(g.rAnim,2)}};
  var holes=[];
  var lp=PA.lidPose(g.basin.cx,g.basin.topY,g.basin.w,g.basin.h,S.lidT); /* S2a：盖挪放位并入剔除区（R3c：用旋转包围盒 bb·盖倒扣姿态随动） */
  holes.push({x0:Math.min(g.basin.cx-g.basin.w/2,lp.bb.x0)-2,y0:Math.min(g.basin.topY-lh,lp.bb.y0)-2,
    x1:Math.max(g.basin.cx+g.basin.w/2,lp.bb.x1)+2,y1:Math.max(g.basin.botY,lp.bb.y1)+2});
  var prh=panelRightRect(); if(prh)holes.push(prh); /* R3c：右侧固定面板 DOM 矩形并入大气侧剔除区（分子禁游入面板下） */
  holes.push({x0:Math.min(g.topX,g.tubeBotX)-g.rAnim-4,
    y0:Math.min(g.topY,g.tubeBotY)-g.rAnim-L.H*0.04,
    x1:Math.max(g.topX,g.tubeBotX)+g.rAnim+4,
    y1:Math.max(g.topY,g.tubeBotY)+g.rAnim+4});
  var zr=zoneRect(); if(zr)holes.push(zr);
  if(S.panX!==null&&S.panY!==null){ var s=panelWH();
    holes.push({x0:S.panX,y0:S.panY,x1:S.panX+s.w,y1:S.panY+s.h}); }
  var hr=hintRect(); if(hr)holes.push(hr);
  var ext={x0:r+2,y0:r+2,x1:L.W-r-2,y1:L.H-r-2,holes:holes};
  /* S2b C4：管内气室胶囊（弯月面→管顶·两端各内缩 r+1 禁探入液柱/塞口外·过短=无气室） */
  var tubeGas=null;
  if(S.inverted){
    var tdx=g.topX-g.menX, tdy=g.topY-g.menY, tll=Math.hypot(tdx,tdy);
    if(tll>2*r+4){
      var tux=tdx/tll, tuy=tdy/tll;
      tubeGas={ax:g.menX+tux*(r+1),ay:g.menY+tuy*(r+1),
        bx:g.topX-tux*(r+1),by:g.topY-tuy*(r+1),
        r:Math.max(g.rAnim-1.5,3)};
    }
  }
  return {sealed:sealed,ext:ext,tube:tubeGas};
}

/* ---------- R16a T3(20-4)→R17a-T2(21-2)→R18a-T1(22-1) 对比度v2：局部背景取样保留·消费端改二值字色＋反色光晕：
   localBgLum(y)——口径零改（天空0..hz/海·草·山hz..deskY/地deskY..H 三段取样·含 crossfade 权重·×dim·场景色带绘制零改·镜像常量仅取样）。
   inkOn(lum,key)——R18a-T1(22-1) 新单源·二值字色＋反色光晕：
     lum<0.42→暗底：浅字#f8fafc＋深晕 rgba(2,6,23,0.75)；lum>0.58→亮底：深字#1e293b＋浅晕 rgba(255,255,255,0.7)；
     0.42..0.58＝滞回带保持上一帧边（inkMem 按 key 单源记忆防抖·首次无记忆按 lum<0.5 定边）；
     v1 连续混色字色路径（mix(#475569→#f1f5f9,dk) 等中段过中灰＝字色与牌底相交自杀点）整撤；
     消费端 h=标尺/管侧刻度/真空标签（橙语义保留）＝inkOn(localBgLum(y))＋常挂反色描边光晕（strokeText 先晕后字）。
   uiContrast(dk)——读数牌族取证壳保留（内部改调 inkOn＋晕参数）：牌底 mix(rgba(248,250,252,0.92)→rgba(15,23,42,0.88),dk) 近不透明零改；
     lumPanel＝牌底混色后亮度单源；牌内标签/sub/脚注字色＝inkOn(lumPanel,'panel') 二值＋光晕；
     值色＝语义色 mix(col→#fff,0.35·dk) 保留＋常挂反色光晕（中暗景晕更强 mix 0.3→0.55 by (1−lumPanel)）。
   mix 函数单源 mixArr（仅牌底/值色路径）·渲染/probe uiContrast()/localBgLum()/contrastAt()/hRulerUC()/vacuumUC()/deskBands() 同函数取证。 */
var lastHUC=null, lastVacUC=null, lastPanelUC=null; /* R17a-T2：h=标尺/真空标签本帧局部对比度取证·R18a-T1：读数牌实绘取证（render 每帧清 null·绘制才写·probe 只读） */
function mixArr(a,b,t){ return [Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t)]; }
function localBgLum(y){
  var sc=sceneryState();
  var d=L.deskY, hz=d*SCY_HZ_FRAC;
  var c,k;
  if(y>=d){
    var t=Math.max(0,Math.min(1,(y-d)/Math.max(1,L.H-d)));
    c=mixArr(hexRgb(LAND_TOP),hexRgb(LAND_BOT),t);
  }else if(y>=hz){
    var t2=Math.max(0,Math.min(1,(y-hz)/Math.max(1,d-hz)));
    var sea=mixArr(hexRgb(SEA_TOP),hexRgb(SEA_BOT),t2);
    var grass=mixArr(hexRgb(GRASS_TOP),hexRgb(GRASS_BOT),t2);
    var mtn=mixArr(hexRgb(MTN_TOP),hexRgb(MTN_BOT),t2);
    c=[0,0,0];
    for(k=0;k<3;k++) c[k]=Math.round(sc.w0*sea[k]+sc.w1*grass[k]+sc.w2*mtn[k]);
  }else{
    var ts=Math.max(0,Math.min(1,y/Math.max(1,d)));
    var top=[0,0,0],bot=[0,0,0],ws=[sc.w0,sc.w1,sc.w2];
    for(var j=0;j<3;j++){ for(k=0;k<3;k++){ top[k]+=ws[j]*SKY_SEG[j][k]; bot[k]+=ws[j]*SKY_SEG[j][3+k]; } }
    c=mixArr(top,bot,ts);
  }
  var lum=(0.2126*c[0]+0.7152*c[1]+0.0722*c[2])/255;
  return Math.max(0,Math.min(1,lum*sc.dim));
}
var inkMem={}; /* R18a-T1(22-1)：inkOn 滞回带边记忆（按 key 单源·跨帧保持·防抖） */
function inkOn(lum,key){
  key=key||'g';
  var dark=inkMem[key];
  if(lum<0.42) dark=true;
  else if(lum>0.58) dark=false;
  else if(dark===undefined) dark=(lum<0.5);
  inkMem[key]=dark;
  return dark
    ? {dark:true, ink:'#f8fafc',inkRGB:[248,250,252],halo:'rgba(2,6,23,0.75)',   haloRGB:[2,6,23],    haloA:0.75}
    : {dark:false,ink:'#1e293b',inkRGB:[30,41,59],   halo:'rgba(255,255,255,0.7)',haloRGB:[255,255,255],haloA:0.7};
}
function contrastAt(y,key){ /* R18a-T1(22-1)：dark 边改 inkOn 滞回二值单源（v1 lum<0.45 硬阈退役）·线色二值保留 */
  var lum=localBgLum(y), ik=inkOn(lum,key);
  return {lum:lum,dark:ik.dark,
    hText:ik.ink,
    hLine:ik.dark?'#e2e8f0':'#64748b',
    edgeCol:ik.halo,
    lineRGB:ik.dark?[226,232,240]:[100,116,139],
    textRGB:ik.inkRGB,
    haloRGB:ik.haloRGB,haloA:ik.haloA};
}
function uiContrast(dk){ /* R18a-T1(22-1)：取证壳保留·内部改调 inkOn(lumPanel,'panel')——lab/sub/foot v1 连续 mix 整撤=二值 ink＋光晕参数 */
  dk=Math.max(0,Math.min(1,dk));
  var bgRGB=mixArr([248,250,252],[15,23,42],dk); /* 牌底 mix 保留（近不透明 alpha 0.92→0.88 恒≥0.85） */
  var lumPanel=Math.max(0,Math.min(1,(0.2126*bgRGB[0]+0.7152*bgRGB[1]+0.0722*bgRGB[2])/255)); /* 牌底混色后亮度单源 */
  var ik=inkOn(lumPanel,'uiShell'); /* 壳口径（纯牌底 rgb 亮度·独立滞回键）；实绘口径=drawPanel 内合成亮度（lastPanelUC 取证） */
  return {dk:dk,
    panelBg:'rgba('+bgRGB.join(',')+','+(0.92-0.04*dk).toFixed(3)+')',
    lumPanel:+lumPanel.toFixed(4),
    lab:ik.ink, sub:ik.ink, foot:ik.ink,          /* 标签/sub/脚注＝inkOn(lumPanel) 二值字色 */
    halo:ik.halo, haloRGB:ik.haloRGB,             /* 牌内文字反色光晕（strokeText 先晕后字） */
    valT:0.35*dk,                                  /* 值色语义 mix(col→#fff,0.35·dk) 保留 */
    valHaloA:+(0.3+0.25*(1-lumPanel)).toFixed(3)}; /* 值色晕强 mix 0.3→0.55 by (1−lumPanel)：中暗景更强 */
}
function valCol(hex,uc){ return rgbCss(mixArr(hexRgb(hex),[255,255,255],uc.valT)); } /* 值色 mix(col→#fff,0.35·dk) 单源 */

/* ---------- D4 T3 四联读数牌（常驻·幽灵化 rgba.45 无阴影无硬边框·pickSlot 选空位禁钉死·三级色阶：
   标签灰/数值色/单位灰；色族照设计书：大气压=紫/液柱=压强红/海拔=深度蓝/沸点=深红渐变）
   R16a 20-4：全部用色改走 uiContrast(dk) 单源（亮底 dk≈0 恒等零变·暗底自适应提对比） ---------- */
function panelWH(){ return {w:Math.max(148,Math.min(224,L.W*0.20)),h:Math.max(152,Math.min(238,L.H*0.33))}; }
function apparatusRect(g){
  var lh=Math.max(5,L.basinH*0.10);
  var lp=PA.lidPose(g.basin.cx,g.basin.topY,g.basin.w,g.basin.h,S.lidT); /* S2a：含盖挪放位/立管位（R3c：旋转包围盒 bb） */
  return {x0:Math.min(g.basin.cx-g.basin.w/2,g.topX,g.tubeBotX,lp.bb.x0)-g.rAnim-L.H*0.02,
    y0:Math.min(g.basin.topY-lh,g.topY,lp.bb.y0)-L.H*0.05,
    x1:Math.max(g.basin.cx+g.basin.w/2,g.topX,g.tubeBotX,lp.bb.x1)+g.rAnim+L.H*0.02,
    y1:Math.max(g.basin.botY,lp.bb.y1)+L.H*0.02};
}
function overlapArea(a,b){
  var w=Math.max(0,Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0));
  var h=Math.max(0,Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0));
  return w*h;
}
function pickSlotPanel(g){ /* 候选槽：左上→右上→左下(控制栏上方)→右下；取首个零相交，全相交取重叠面积最小 */
  var s=panelWH(), zr=zoneRect();
  var zoneTop=zr?zr.y0:L.H;
  var av=[apparatusRect(g)];
  if(zr)av.push(zr);
  var pr=panelRightRect(); if(pr)av.push(pr); /* R3c：读数牌禁藏右侧固定面板下 */
  var hr=hintRect(); if(hr)av.push(hr);
  var m=L.W*0.018;
  var yBot=Math.max(L.H*0.045,zoneTop-s.h-L.H*0.025);
  var cands=[{x:m,y:L.H*0.045},{x:L.W-s.w-m,y:L.H*0.045},{x:m,y:yBot},{x:L.W-s.w-m,y:yBot}];
  var best=null,bestOv=Infinity;
  for(var i=0;i<cands.length;i++){
    var r={x0:cands[i].x,y0:cands[i].y,x1:cands[i].x+s.w,y1:cands[i].y+s.h};
    var ov=0; for(var j=0;j<av.length;j++)ov+=overlapArea(r,av[j]);
    if(ov<0.5){ best=cands[i]; break; }
    if(ov<bestOv){ bestOv=ov; best=cands[i]; }
  }
  return {x:best.x,y:best.y,w:s.w,h:s.h};
}
function drawPanel(g,e,dt,uc){ /* R16a 20-4：uc=uiContrast(dk) render 单源传入 */
  var slot=pickSlotPanel(g);
  if(S.panX===null||S.panY===null){ S.panX=slot.x; S.panY=slot.y; } /* 构造初值（非动画赋值） */
  S.panX+=(slot.x-S.panX)*Math.min(1,dt*PANEL_TRACK);
  S.panY+=(slot.y-S.panY)*Math.min(1,dt*PANEL_TRACK);
  var x=S.panX,y=S.panY,w=slot.w,h=slot.h;
  /* R18a-T1(22-1)：牌内二值字色单源=inkOn(牌底合成亮度)——牌底 mix rgb×alpha(0.92−0.04dk 恒≥0.85) 与牌心局部场景亮度合成（取证 lastPanelUC·probe uiContrast() 直读实绘值） */
  var scLum=localBgLum(y+h/2), pA=0.92-0.04*uc.dk;
  var lumP=Math.max(0,Math.min(1,uc.lumPanel*pA+scLum*(1-pA)));
  var ikP=inkOn(lumP,'panel');
  var valHA=+(0.3+0.25*(1-lumP)).toFixed(3); /* 值色晕强 mix 0.3→0.55 by (1−lumPanel)：中暗景更强 */
  uc={dk:uc.dk,panelBg:uc.panelBg,lumPanel:+lumP.toFixed(4),lab:ikP.ink,sub:ikP.ink,foot:ikP.ink,halo:ikP.halo,haloRGB:ikP.haloRGB,valT:uc.valT,valHaloA:valHA};
  lastPanelUC={dk:+uc.dk.toFixed(4),panelBg:uc.panelBg,lumPanel:uc.lumPanel,lab:uc.lab,sub:uc.sub,foot:uc.foot,halo:uc.halo,valT:+uc.valT.toFixed(4),valHaloA:valHA};
  ctx.save();
  ctx.globalAlpha=e;
  PA.roundRect(ctx,x,y,w,h,L.H*0.022);
  ctx.fillStyle=uc.panelBg; ctx.fill();
  var pad=w*0.09;
  ctx.textAlign='left'; ctx.textBaseline='alphabetic';
  /* R18a-T1(22-1)：牌内文字常挂反色光晕单源（strokeText 先晕后字·晕色=inkOn(lumPanel) 反色） */
  function haloTxt(txt,hx,hy,haloStr){ ctx.lineJoin='round'; ctx.lineWidth=Math.max(2,L.H*0.0035); ctx.strokeStyle=haloStr; ctx.strokeText(txt,hx,hy); ctx.fillText(txt,hx,hy); }
  ctx.font='600 '+(L.H*0.0165).toFixed(0)+'px sans-serif';
  ctx.fillStyle=uc.lab;
  haloTxt('实时读数 · 四联',x+pad,y+h*0.10,uc.halo);
  var rows=[
    {lab:'大气压',val:String(Math.round(S.pExt)),unit:'Pa',col:'#7c3aed'},
    {lab:'液柱',val:g.vDiffMm.toFixed(1),unit:'mm',col:'#dc2626'},
    {lab:'海拔',val:String(Math.round(S.altM)),unit:'m',col:'#2563eb'},
    {lab:'沸点',val:S.boilC.toFixed(1),unit:'℃',col:'boil'}
  ];
  var rowH=(h*0.72)/rows.length;
  for(var i=0;i<rows.length;i++){
    var ry=y+h*0.155+rowH*i;
    ctx.font='500 '+(L.H*0.0145).toFixed(0)+'px sans-serif';
    ctx.fillStyle=uc.sub;
    haloTxt(rows[i].lab,x+pad,ry+rowH*0.34,uc.halo);
    ctx.font='700 '+(L.H*0.0215).toFixed(0)+'px sans-serif';
    if(rows[i].col==='boil'){
      var bg=ctx.createLinearGradient(x+pad,0,x+w-pad,0);
      bg.addColorStop(0,valCol('#b91c1c',uc)); bg.addColorStop(1,valCol('#7f1d1d',uc)); /* R16a 20-4：沸点渐变双 stop 同吃值色 mix */
      ctx.fillStyle=bg;
    }else ctx.fillStyle=valCol(rows[i].col,uc);
    ctx.lineJoin='round'; ctx.lineWidth=Math.max(2,L.H*0.004); ctx.strokeStyle='rgba('+uc.haloRGB.join(',')+','+uc.valHaloA+')';
    ctx.strokeText(rows[i].val,x+pad,ry+rowH*0.80); /* R18a-T1(22-1)：值色=语义色常挂反色光晕（中暗景晕更强 mix 0.3→0.55 by (1−lumPanel)） */
    ctx.fillText(rows[i].val,x+pad,ry+rowH*0.80);
    var vw=ctx.measureText(rows[i].val).width;
    ctx.font='500 '+(L.H*0.0135).toFixed(0)+'px sans-serif';
    ctx.fillStyle=uc.sub;
    haloTxt(rows[i].unit,x+pad+vw+4,ry+rowH*0.80,uc.halo);
  }
  ctx.font='400 '+(L.H*0.0128).toFixed(0)+'px sans-serif';
  ctx.fillStyle=uc.foot;
  haloTxt('粗算值 · p₀=1.013×10⁵Pa',x+pad,y+h*0.955,uc.halo);
  ctx.restore();
}

/* ---------- S2b C3 三段背景 crossfade（v4：桌面保留·远景替换·矢量原创·亮底克制） ----------
   单源 sceneryState()：三段权重（段界 800/2500 各±400m smoothstep 渐隐渐显·和恒=1）＋
   天空色（三段色标按权重插值 ×(1−SKY_DIM·alt/5000) 连续变深=空气稀薄·严格单调·禁分档硬切） */
function sceneryState(){
  var alt=Math.max(0,Math.min(ALT_MAX,S.altM)); /* 连续追踪值（禁直接用 altTgt） */
  var w0=1-eased((alt-800+SCY_BAND)/(2*SCY_BAND));
  var w2=eased((alt-2500+SCY_BAND)/(2*SCY_BAND));
  var w1=1-w0-w2;
  /* R4c 8-12：dim 由海拔驱动改 pExt/P0 基底（pExt=P0→1 现状亮度·pExt→0→近纯黑）×SKY_DIM 海拔微修正叠加·严格单调连续禁分档硬切 */
  var dim=Math.max(0,Math.min(1,S.pExt/P0))*(1-SKY_DIM*alt/ALT_MAX);
  var ws=[w0,w1,w2], top=[0,0,0], bot=[0,0,0];
  for(var k=0;k<3;k++){
    var sg=SKY_SEG[k], w=ws[k];
    top[0]+=w*sg[0]; top[1]+=w*sg[1]; top[2]+=w*sg[2];
    bot[0]+=w*sg[3]; bot[1]+=w*sg[4]; bot[2]+=w*sg[5];
  }
  for(var c=0;c<3;c++){ top[c]=Math.round(top[c]*dim); bot[c]=Math.round(bot[c]*dim); }
  return {w0:w0,w1:w1,w2:w2,skyTop:top,skyBot:bot,altM:S.altM,deskY:L.deskY,dim:dim};
}
function rgbCss(c){ return 'rgb('+c[0]+','+c[1]+','+c[2]+')'; }
function hexRgb(x){ return [parseInt(x.substr(1,2),16),parseInt(x.substr(3,2),16),parseInt(x.substr(5,2),16)]; }
function drawSea(hz){ /* 0~800m 海边：海面渐变+地平线+疏波痕（R3c 5-4：深海蓝→近岸亮蓝·一眼是海·色值单源常量） */
  var d=L.deskY;
  var sg=ctx.createLinearGradient(0,hz,0,d);
  sg.addColorStop(0,SEA_TOP); sg.addColorStop(1,SEA_BOT);
  ctx.fillStyle=sg; ctx.fillRect(0,hz,L.W,d-hz);
  ctx.strokeStyle='rgba(10,42,74,0.65)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(0,hz+0.5); ctx.lineTo(L.W,hz+0.5); ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,0.38)'; ctx.lineWidth=Math.max(1,L.H*0.0022); ctx.lineCap='round';
  var rows=[[0.18,0.30],[0.55,0.22],[0.38,0.58],[0.78,0.48],[0.12,0.75],[0.62,0.82],[0.88,0.68]];
  for(var i=0;i<rows.length;i++){
    var wx=L.W*rows[i][0], wy=hz+(d-hz)*rows[i][1], wl=L.W*(0.030+0.012*((i*7)%3));
    ctx.beginPath(); ctx.moveTo(wx,wy); ctx.lineTo(wx+wl,wy); ctx.stroke();
  }
}
function drawGrass(hz){ /* 800~2500m 草地：两层连绵缓坡（克制绿·矢量原创） */
  var d=L.deskY, dh=d-hz;
  ctx.fillStyle='#c5d7ae';
  ctx.beginPath();
  ctx.moveTo(0,hz+dh*0.35);
  ctx.quadraticCurveTo(L.W*0.18,hz-dh*0.25,L.W*0.42,hz+dh*0.30);
  ctx.quadraticCurveTo(L.W*0.68,hz+dh*0.85,L.W,hz+dh*0.25);
  ctx.lineTo(L.W,d); ctx.lineTo(0,d); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#b3cca0';
  ctx.beginPath();
  ctx.moveTo(0,hz+dh*0.78);
  ctx.quadraticCurveTo(L.W*0.30,hz+dh*0.38,L.W*0.58,hz+dh*0.82);
  ctx.quadraticCurveTo(L.W*0.82,hz+dh*1.12,L.W,hz+dh*0.70);
  ctx.lineTo(L.W,d); ctx.lineTo(0,d); ctx.closePath(); ctx.fill();
}
function snowCap(px,py,hw){ /* 雪顶小矢量（山尖白） */
  ctx.beginPath();
  ctx.moveTo(px,py);
  ctx.lineTo(px-hw,py+hw*0.95);
  ctx.lineTo(px-hw*0.42,py+hw*0.60);
  ctx.lineTo(px,py+hw*1.05);
  ctx.lineTo(px+hw*0.42,py+hw*0.60);
  ctx.lineTo(px+hw,py+hw*0.95);
  ctx.closePath(); ctx.fill();
}
function drawMountains(hz){ /* 2500~5000m 连绵高山：远淡近深两层山脊+雪顶（青藏高原意境·克制蓝灰） */
  var d=L.deskY, dh=d-hz;
  ctx.fillStyle='#aab9cd';
  ctx.beginPath();
  ctx.moveTo(0,hz+dh*0.55);
  ctx.lineTo(L.W*0.10,hz-dh*0.55); ctx.lineTo(L.W*0.20,hz+dh*0.25);
  ctx.lineTo(L.W*0.32,hz-dh*0.95); ctx.lineTo(L.W*0.46,hz+dh*0.30);
  ctx.lineTo(L.W*0.58,hz-dh*0.40); ctx.lineTo(L.W*0.70,hz+dh*0.20);
  ctx.lineTo(L.W*0.82,hz-dh*0.75); ctx.lineTo(L.W*0.93,hz+dh*0.10);
  ctx.lineTo(L.W,hz-dh*0.30); ctx.lineTo(L.W,d); ctx.lineTo(0,d);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle='#93a5bc';
  ctx.beginPath();
  ctx.moveTo(0,hz+dh*0.90);
  ctx.lineTo(L.W*0.14,hz+dh*0.15); ctx.lineTo(L.W*0.30,hz+dh*0.85);
  ctx.lineTo(L.W*0.47,hz-dh*0.15); ctx.lineTo(L.W*0.64,hz+dh*0.90);
  ctx.lineTo(L.W*0.80,hz+dh*0.30); ctx.lineTo(L.W,hz+dh*0.95);
  ctx.lineTo(L.W,d); ctx.lineTo(0,d); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(250,252,255,0.8)';
  snowCap(L.W*0.32,hz-dh*0.95,L.W*0.038);
  snowCap(L.W*0.47,hz-dh*0.15,L.W*0.026);
}
function drawLand(){ /* R3c 5-4：桌面段=土地面（全海拔统一土黄棕渐变基底·碎石+草叶点缀·矢量原创·确定性位置禁随机闪烁）
   草地/高山档远景（drawGrass/drawMountains 只画到 deskY）叠在土地基上逻辑不变 */
  var d=L.deskY;
  var lg=ctx.createLinearGradient(0,d,0,L.H);
  lg.addColorStop(0,LAND_TOP); lg.addColorStop(1,LAND_BOT);
  ctx.fillStyle=lg; ctx.fillRect(0,d,L.W,L.H-d);
  /* 远缘浅色地平过渡带（土地纵深·禁硬边） */
  ctx.fillStyle='rgba(216,190,150,0.55)';
  ctx.fillRect(0,d,L.W,Math.max(2,(L.H-d)*0.05));
  ctx.strokeStyle='rgba(96,70,42,0.5)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(0,d+0.5); ctx.lineTo(L.W,d+0.5); ctx.stroke();
  /* 碎石点缀（位置=W/H 比例确定性单源·禁 Math.random 每帧闪） */
  var pebbles=[[0.10,0.72,0.010],[0.24,0.88,0.007],[0.41,0.68,0.006],[0.63,0.90,0.009],
    [0.77,0.70,0.007],[0.88,0.84,0.010],[0.55,0.78,0.005],[0.33,0.95,0.008]];
  for(var i=0;i<pebbles.length;i++){
    var px=pebbles[i][0]*L.W, py=d+(L.H-d)*pebbles[i][1], pr=pebbles[i][2]*L.H;
    ctx.fillStyle='rgba(108,84,56,0.5)';
    ctx.beginPath(); ctx.ellipse(px,py,pr*1.5,pr*0.8,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='rgba(196,168,128,0.4)';
    ctx.beginPath(); ctx.ellipse(px-pr*0.3,py-pr*0.25,pr*0.9,pr*0.45,0,0,Math.PI*2); ctx.fill();
  }
  /* 草叶点缀（左/右两丛·三叶弧线·土地生机） */
  var tufts=[[0.06,0.80],[0.17,0.93],[0.83,0.76],[0.94,0.90]];
  ctx.strokeStyle='rgba(122,140,74,0.75)'; ctx.lineWidth=Math.max(1.5,L.H*0.0025); ctx.lineCap='round';
  for(var j=0;j<tufts.length;j++){
    var tx=tufts[j][0]*L.W, ty=d+(L.H-d)*tufts[j][1], th=L.H*0.022;
    ctx.beginPath(); ctx.moveTo(tx,ty); ctx.quadraticCurveTo(tx-th*0.35,ty-th*0.6,tx-th*0.5,ty-th); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx,ty); ctx.quadraticCurveTo(tx+th*0.1,ty-th*0.65,tx+th*0.05,ty-th*1.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx,ty); ctx.quadraticCurveTo(tx+th*0.45,ty-th*0.5,tx+th*0.6,ty-th*0.85); ctx.stroke();
  }
}
function drawScenery(){ /* 墙段远景＝天空连续渐变＋三段地物按权重 crossfade（和恒=1·禁硬切） */
  var sc=sceneryState();
  var tg=ctx.createLinearGradient(0,0,0,L.deskY);
  tg.addColorStop(0,rgbCss(sc.skyTop)); tg.addColorStop(1,rgbCss(sc.skyBot));
  ctx.fillStyle=tg; ctx.fillRect(0,0,L.W,L.deskY);
  var hz=L.deskY*SCY_HZ_FRAC;
  if(sc.w0>0.004){ ctx.save(); ctx.globalAlpha=sc.w0; drawSea(hz); ctx.restore(); }
  if(sc.w1>0.004){ ctx.save(); ctx.globalAlpha=sc.w1; drawGrass(hz); ctx.restore(); }
  if(sc.w2>0.004){ ctx.save(); ctx.globalAlpha=sc.w2; drawMountains(hz); ctx.restore(); }
}

/* ---------- R4c 8-11→R19a-T2/T3(23-2/23-3)：净压差箭头族落点单源（S.arrow 判定 L278 逐字不动）
   down＝大气下压：蓝六根（两侧各三·x=basin.cx±offs 等距）盆内水面正上方·y 同原 down 口径（liqY−0.085H）·size 恒定 L.H*0.055（禁 t 调制）；
   up＝封闭气下压：橙六根小（size×0.62·朝下）锁密封气带内（gasLidBotY+margin..liqY−margin·margin=min(0.03H,带高×0.15)——
     契约 0.03H 边距在实测带高≈0.06H 下退化，自适应收紧·口径记报告）·顶标文案随改「封闭气下压」（旧上托二字退役）；
   x 两态同走 arrowOffsets：最外≤盆内壁−0.06w·让开管包络±(rAnim+0.05w)（管轴 x 按落点 y 现算·管不穿落点带=无需让位）；
   动画参数 loop 单源下发（周期=ARROW_LOOP_T·蓝位移=0.05H·橙位移=带内回卷），mol-layer drawArrow 执行整体 y 下移锯齿回卷。
   ＋管顶真空段橙色脉冲「真空」标签（vacuumMm>0 单判据·弯月面→管顶段中部·sin 呼吸·渲染与探针共用单源·R19a 零改） ---------- */
var ARROW_LOOP_T=1.6;             /* R19a：箭头族整体下移循环周期(s)单源 */
var ARROW_DY_FRAC=0.05;           /* R19a：蓝箭头下移位移=画布H比例（≤0.05H） */
var ARROW_UP_SCALE=0.62;          /* R19a(23-3)：橙(up态)箭头 size=蓝×0.62 */
var ARROW_UP_LABEL='封闭气下压';   /* R19a(23-3)：up 态顶标文案单源（旧上托二字退役） */
function gasLidBotY(g){ return g.basin.topY+g.basin.h*0.06; } /* 盖密封气室顶口径（与 molRegions lidBotY 同值·分子层区域计算零碰） */
function arrowOffsets(g,y){ /* R19a(23-2/23-3)：每侧三根等距 offsets（内→外）＋落点高管轴 x（探针让管取证同源） */
  var w=g.basin.w, wth=w*0.028;                       /* 盆壁厚口径同 geom/molRegions */
  var oMax=w/2-wth-0.06*w;                            /* 最外≤盆内壁−0.06w */
  var oMin=w*0.10;                                    /* 最内默认间距 */
  var ct=Math.cos(g.tiltDraw);
  var tubeX=Math.abs(ct)>1e-6?g.tubeBotX+Math.sin(g.tiltDraw)/ct*(g.tubeBotY-y):g.tubeBotX;
  var clear=Math.max(g.rAnim,1)+0.05*w;               /* 管包络让位=±(tubeR+0.05w) */
  if(g.tubeBotY>y&&g.topY<y&&tubeX>g.basin.cx-oMax-clear&&tubeX<g.basin.cx+oMax+clear){
    var need=Math.abs(tubeX-g.basin.cx)+clear;
    if(need>oMin)oMin=Math.min(need,oMax);
  }
  if(oMin>oMax)oMin=oMax;
  return {offs:[oMin,(oMin+oMax)/2,oMax],tubeX:tubeX};
}
function arrowSpec(g){
  var size=L.H*0.055, pts=[], i;
  if(S.arrow==='down'){
    var yd=g.liqY-L.H*0.085;                          /* y 同原 down 口径逐字 */
    var ad=arrowOffsets(g,yd);
    for(i=0;i<3;i++){ pts.push({x:g.basin.cx-ad.offs[i],y:yd}); pts.push({x:g.basin.cx+ad.offs[i],y:yd}); }
    return {state:'down',t:S.t,size:size,pts:pts,tubeXAt:ad.tubeX,
      loop:{period:ARROW_LOOP_T,dy:L.H*ARROW_DY_FRAC},
      label:{text:'大气下压',x:g.basin.cx,y:yd-size*1.05}};
  }
  var lidY=gasLidBotY(g), bandH=g.liqY-lidY;
  var mg=Math.min(L.H*0.03,Math.max(0,bandH*0.15));   /* 带内边距：契约0.03H·退化带自适应收紧 */
  var y0=lidY+mg, y1=g.liqY-mg;
  if(y1<y0)y1=y0;
  var au=arrowOffsets(g,(y0+y1)/2);
  for(i=0;i<3;i++){ pts.push({x:g.basin.cx-au.offs[i],y:y0}); pts.push({x:g.basin.cx+au.offs[i],y:y0}); }
  return {state:'up',t:S.t,size:size*ARROW_UP_SCALE,pts:pts,tubeXAt:au.tubeX,
    loop:{period:ARROW_LOOP_T,dy:y1-y0},              /* 下移循环带内回卷 */
    band:{y0:y0,y1:y1},
    label:{text:ARROW_UP_LABEL,x:g.basin.cx,y:g.basin.topY-L.H*0.03-size*ARROW_UP_SCALE*1.02}};
}
function vacuumLabelState(g){
  var vis=g.vacuumMm>0.5; /* 拔塞进气(plugOpen)/未倒置/水版彩蛋满管/时间线脚本满管拍 → vacuumMm=0 → 不显示 */
  return {visible:vis,text:'真空',
    alpha:vis?VAC_A0+VAC_A1*Math.sin(S.t*2*Math.PI/VAC_T):0,
    x:(g.menX+g.topX)/2,y:(g.menY+g.topY)/2};
}
function drawVacuumLabel(g,e){ /* R18a-T1(22-1)：橙语义色保留＋常挂反色描边光晕（inkOn 滞回二值·strokeText 先晕后字·晕宽 1→2） */
  var v=vacuumLabelState(g); if(!v.visible)return;
  var off=Math.max(g.rAnim*2.6,L.H*0.028);           /* 垂直管轴右侧让位（标签不压管身） */
  var x=v.x+Math.cos(g.tiltDraw)*off, y=v.y+Math.sin(g.tiltDraw)*off;
  var lc=contrastAt(y,'vac');
  lastVacUC={y:y,lum:lc.lum,dark:lc.dark,edgeCol:lc.edgeCol};
  ctx.save();
  ctx.globalAlpha=e*Math.max(0,v.alpha);
  ctx.font='700 '+Math.max(10,L.H*0.021).toFixed(0)+'px sans-serif';
  ctx.textAlign='left'; ctx.textBaseline='middle';
  ctx.lineJoin='round'; ctx.strokeStyle=lc.edgeCol; ctx.lineWidth=2; ctx.strokeText(v.text,x,y);
  ctx.fillStyle='rgba('+VAC_RGB+',0.95)';
  ctx.fillText(v.text,x,y);
  ctx.restore();
}

/* ---------- 渲染（亮底：实验室白桌面保留＋S2b 三段背景远景·D4 叠加：分子层+箭头+四联读数牌） ---------- */
function easeOut(u){ return 1-Math.pow(1-u,3); }
function render(dt){
  var g=geom();
  ctx.setTransform(L.dpr,0,0,L.dpr,0,0);
  ctx.clearRect(0,0,L.W,L.H);
  /* S2b C3：远景三段 crossfade（墙段替换）＋R3c 5-4：桌面段=土地面（全海拔统一基底·桌面线 deskY 禁动） */
  drawScenery();
  drawLand();
  /* R4c 8-12：背景随 pExt/P0 渐暗至黑（天空已×dim·此层同暗远景三段/桌面土地·dim=1 时零绘制零视觉变化；
     装置（管/盆/读数牌/标签）在本层之后绘制＝不暗保持可辨·暗底对比自然增强·口径记报告） */
  var dk=1-sceneryState().dim;
  if(dk>0.004){ ctx.save(); ctx.fillStyle='rgba(0,0,0,'+dk.toFixed(3)+')'; ctx.fillRect(0,0,L.W,L.H); ctx.restore(); }
  var uc=uiContrast(dk); /* R16a 20-4→R17a-T2(21-2)：读数牌族对比度单源（h=标尺/真空标签/管侧刻度改走 contrastAt(y) 局部带·render 每帧现算红线17） */
  lastHUC=null; lastVacUC=null; lastPanelUC=null; /* R17a-T2：本帧局部对比度取证先清 null（h=标尺/真空标签绘制才写）·R18a-T1：读数牌实绘取证同规 */
  /* 飞入偏移（600ms·盆自下/管自上·锁输入期间纯视觉） */
  var e=easeOut(Math.min(1,S.flyT/FLY_T));
  var dyB=(1-e)*L.H*0.16, dyT=dyB-(1-e)*L.H*0.22;

  /* 槽底软影 */
  ctx.save();
  ctx.globalAlpha=0.14*e;
  ctx.fillStyle='#3a4654';
  ctx.beginPath();
  ctx.ellipse(g.basin.cx,g.basin.botY+dyB+L.basinH*0.05,L.basinW*0.56,L.basinH*0.09,0,0,Math.PI*2);
  ctx.fill(); ctx.restore();

  /* 水银槽 */
  ctx.save(); ctx.globalAlpha=e;
  PA.drawBasin(ctx,g.basin.cx,g.basin.topY+dyB,g.basin.w,g.basin.h,
    {lidT:S.lidT,liqY:g.liqY+dyB,rhoFrac:g.rhoFrac,t:S.t});
  ctx.restore();

  /* 玻璃管（S2a：位姿动画量轴端+tiltDraw·翻转=画布旋转变换·禁多朝向副本） */
  ctx.save(); ctx.globalAlpha=e;
  PA.drawTube(ctx,g.tubeBotX,g.tubeBotY+dyB+dyT,{
    len:g.len,r:Math.max(g.rAnim,1),tilt:g.tiltDraw,colLenPx:g.colLenPx,
    rhoFrac:g.rhoFrac,plugT:S.plugT,plugAtPivot:g.plugAtPivot,t:S.t,mmPx:g.mmPx,marks:true,
    mode:S.mode,baroT:S.baroT, /* R3c：管形随模式连续形变（托里拆利弧底+翻边+塞 ↔ 气压计两端平口无塞） */
    markUCAt:function(wy){ var c=contrastAt(wy,'mark'); return {lineRGB:c.lineRGB,textRGB:c.textRGB,haloRGB:c.haloRGB,haloA:c.haloA}; } /* R17a-T2(21-2)→R18a-T1(22-1)：管侧刻度按刻度世界 y 走 inkOn 滞回二值＋反色光晕参数（core 单源注入·gallery 缺省=原色值零变） */
  });
  ctx.restore();

  /* D4 T2：两色分子约束模拟器（叠加可视层·关闭时零渲染开销）＋净压差指示箭头 */
  if(MOL&&(S.showMol||MOL.alive())){
    ctx.save(); ctx.globalAlpha=e;
    MOL.draw(ctx);
    MOL.drawArrow(ctx,arrowSpec(g)); /* R4c 8-11→R19a(23-2/23-3)：落点单源 arrowSpec 六根族（down 蓝两侧三根/up 橙小六根气带内·S.arrow 判定零改） */
    ctx.restore();
  }

  /* 竖直高度差标注（h 尺寸线·幽灵灰·附着装置非读数面板·R16a 20-4：字/线色走 uiContrast 单源随暗度自适应） */
  if(S.inverted&&g.vDiffMm>20){
    var dx=g.basin.cx-L.basinW*0.66;
    var y1=g.liqY+dyB, y2=g.menY+dyB+dyT;
    var ucH=contrastAt((y1+y2)/2,'hruler'); /* R17a-T2(21-2)→R18a-T1(22-1)：h=标尺字/线/描边按文字自身 y 走 inkOn 滞回二值（取证存 lastHUC） */
    lastHUC={y:(y1+y2)/2,lum:ucH.lum,dark:ucH.dark,hText:ucH.hText,hLine:ucH.hLine,edgeCol:ucH.edgeCol};
    ctx.save();
    ctx.globalAlpha=0.55*e;
    ctx.strokeStyle=ucH.hLine; ctx.lineWidth=1;
    ctx.setLineDash([4,4]);
    ctx.beginPath(); ctx.moveTo(g.basin.cx-L.basinW*0.5,g.liqY+dyB); ctx.lineTo(dx-L.H*0.012,y1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(g.menX,g.menY+dyB+dyT); ctx.lineTo(dx-L.H*0.012,y2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(dx,y1); ctx.lineTo(dx,y2); ctx.stroke();
    var ah=Math.max(4,L.H*0.008);
    ctx.fillStyle=ucH.hLine; /* R16a：双箭头填色显式=线色单源（R17a-T2：局部带线色） */
    ctx.beginPath(); ctx.moveTo(dx,y1); ctx.lineTo(dx-ah*0.5,y1+ah); ctx.lineTo(dx+ah*0.5,y1+ah); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(dx,y2); ctx.lineTo(dx-ah*0.5,y2-ah); ctx.lineTo(dx+ah*0.5,y2-ah); ctx.closePath();
    ctx.fill();
    var hTxt='h='+Math.round(g.vDiffMm)+'mm';
    ctx.font='600 '+Math.max(10,L.H*0.017).toFixed(0)+'px sans-serif';
    ctx.textAlign='right'; ctx.textBaseline='middle';
    ctx.lineJoin='round'; ctx.strokeStyle=ucH.edgeCol; ctx.lineWidth=2; ctx.strokeText(hTxt,dx-L.H*0.01,(y1+y2)/2); /* R18a-T1(22-1)：反色光晕常挂（暗底深晕 rgba(2,6,23,0.75)/亮底浅晕 rgba(255,255,255,0.7)·晕宽 1→2） */
    ctx.fillStyle=ucH.hText;
    ctx.fillText(hTxt,dx-L.H*0.01,(y1+y2)/2);
    ctx.restore();
  }

  /* R4c 8-11：管顶真空段橙色脉冲「真空」标签（分子层开关无关·vacuumMm 单判据·R17a-T2：描边走 contrastAt 按标签 y） */
  drawVacuumLabel(g,e);

  /* R20a 24-2：超顶溢流/喷射视觉（纯视觉层·零涉读数/分子层/箭头/对比度·溢流=翻沿外壁下淌回盆/喷射=抛物落盆外+失液由 jetLossMm 盆面单源承载） */
  if(S.ovfSt===1||S.ovfSt===2)drawBaroSpill(ctx,g,S.ovfSt,e);

  /* D4 T3：四联读数牌（常驻·最后绘制=不压分子层） */
  drawPanel(g,e,dt,uc);
}

/* ---------- R20a 24-2：超顶溢流/喷射绘制体（core 自绘·props-atmos 零改·色随密度 rhoFrac 水蓝→水银银灰线性插值） ---------- */
function spillRGB(g,a){
  var f=g.rhoFrac;
  return 'rgba('+Math.round(110+(196-110)*f)+','+Math.round(170+(203-170)*f)+','+Math.round(228+(212-228)*f)+','+a.toFixed(2)+')';
}
function drawBaroSpill(ctx,g,st,e){
  var r=Math.max(g.rAnim,1), tx=g.topX, ty=g.topY;
  ctx.save(); ctx.globalAlpha=e;
  if(st===1){
    /* 溢流：管顶翻沿外溢鼓包＋两侧细流沿管外壁下淌至盆盖（淌回盆·零净损=无失液项） */
    var yEnd=g.basin.topY-r*0.4;
    ctx.strokeStyle=spillRGB(g,0.55); ctx.lineWidth=Math.max(1.2,r*0.34); ctx.lineCap='round';
    [-1,1].forEach(function(s){
      var x0=tx+s*r*0.72;
      ctx.beginPath(); ctx.moveTo(tx+s*r*0.3,ty-r*0.2);
      ctx.quadraticCurveTo(x0+s*r*0.28,(ty+yEnd)/2,x0,yEnd);
      ctx.stroke();
    });
    ctx.fillStyle=spillRGB(g,0.6);
    ctx.beginPath(); ctx.ellipse(tx,ty-r*0.15,r*1.05,r*0.5,0,0,Math.PI*2); ctx.fill();
  }else{
    /* 喷射：出口速 vJet 视觉标度（12m/s 满档钳位）·抛物线射流自管顶落盆外＋沿弧飞沫（t 参数化连续禁跳）＋落地溅花 */
    var vN=Math.min(1,S.vJet/12);
    var rise=Math.min(L.H*0.30,L.H*0.03+S.vJet*L.H*0.018);
    var xMid=tx+(g.basin.cx+g.basin.w*0.5+L.W*0.07-tx)*0.30, xLand=g.basin.cx+g.basin.w*0.5+L.W*0.07;
    var yLand=g.basin.botY+r*0.5;
    ctx.strokeStyle=spillRGB(g,0.5+0.35*vN); ctx.lineWidth=Math.max(1.4,r*(0.5+0.5*vN)); ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(tx,ty-r*0.3);
    ctx.quadraticCurveTo(xMid,ty-rise,xLand,yLand);
    ctx.stroke();
    ctx.fillStyle=spillRGB(g,0.7);
    for(var i=0;i<4;i++){
      var u=((S.t*1.4+i*0.25)%1);
      var px=(1-u)*(1-u)*tx+2*(1-u)*u*xMid+u*u*xLand;
      var py=(1-u)*(1-u)*(ty-r*0.3)+2*(1-u)*u*(ty-rise)+u*u*yLand;
      ctx.beginPath(); ctx.arc(px,py,Math.max(1,r*0.22*(1-u*0.5)),0,Math.PI*2); ctx.fill();
    }
    ctx.fillStyle=spillRGB(g,0.25+0.3*vN);
    ctx.beginPath(); ctx.ellipse(xLand,yLand,r*(1.6+vN),r*0.5,0,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
}

/* ---------- 主循环 ---------- */
var lastT=0,booted=false;
var SUB_DT=1/120;
function frame(ts){
  var dtRaw=Math.min(0.05,(ts-lastT)/1000||0.016); lastT=ts;
  var dt=dtRaw*(S.slow?SLOWMO:1); /* S2a 慢放0.2×：只缩每帧仿真推进·物理不变（照 s1 口径） */
  var n=Math.min(8,Math.ceil(dt/SUB_DT)), sub=dt/n;
  for(var i=0;i<n;i++) stepSim(sub);
  /* D4：分子层步进＋越界独立复检累计（物理锁⑦·探针⑪读 molViol） */
  if(MOL&&(S.showMol||MOL.alive())){
    var mreg=molRegions();
    MOL.step(dt,mreg,{r:Math.max(2.5,L.H*MOL_R_FRAC),speed:L.H*MOL_V_FRAC});
    S.molViol+=MOL.checkOOB(mreg);
  }
  render(dt);
  if(!booted){ booted=true;
    var bm=document.getElementById('boot-mask');
    if(bm){ bm.classList.add('off'); setTimeout(function(){ bm.parentNode&&bm.parentNode.removeChild(bm); },400); }
  }
  requestAnimationFrame(frame);
}

/* ---------- 交互（真 pointer 事件·第22条铁律·setPointerCapture 带防护 D1 教训） ---------- */
function evPos(ev){
  var r=cv.getBoundingClientRect();
  return {x:ev.clientX-r.left,y:ev.clientY-r.top};
}
/* 管顶塞区命中（=插深拖柄）：管口翻边附近 */
function hitTubeCap(p,g){
  return Math.hypot(p.x-g.topX,p.y-g.topY)<Math.max(g.tubeR*3.2,L.H*0.03);
}
/* 管身命中（=倾斜拖柄）：点到管轴线段距离 */
function hitTubeShaft(p,g){
  var ax=g.tubeBotX, ay=g.tubeBotY, bx=g.topX, by=g.topY;
  var vx=bx-ax, vy=by-ay, wx=p.x-ax, wy=p.y-ay;
  var ll=vx*vx+vy*vy; if(ll<1)return false;
  var t=Math.max(0.12,Math.min(0.94,(wx*vx+wy*vy)/ll)); /* 避开底端/顶塞区 */
  var qx=vx*t-wx, qy=vy*t-wy; /* 轴上点−p（w=p−a 已含平移） */
  return Math.hypot(qx,qy)<Math.max(g.tubeR*2.4,L.H*0.026);
}
cv.addEventListener('pointerdown',function(ev){
  if(S.locked||tlActive())return; /* S2a：时间线脚本拍锁拖柄 */
  var p=evPos(ev), g=geom();
  try{ cv.setPointerCapture(ev.pointerId); }catch(_){}
  S.pdown={x:p.x,y:p.y,moved:false};
  if(hitTubeCap(p,g)){
    S.drag={kind:'depth',y0:p.y,depth0:S.depthTgt};
    if(window.playPick)playPick();
  }else if(hitTubeShaft(p,g)){
    S.drag={kind:'tilt',lastDeg:S.tilt*180/Math.PI};
    if(window.playPick)playPick();
  }
});
cv.addEventListener('pointermove',function(ev){
  var p=evPos(ev);
  if(S.pdown&&Math.hypot(p.x-S.pdown.x,p.y-S.pdown.y)>4)S.pdown.moved=true;
  if(!S.drag||S.locked)return;
  var g=geom();
  if(S.drag.kind==='tilt'){
    /* 绕槽内支点：指针方位角→目标倾角（限幅） */
    var a=Math.atan2(p.x-g.tubeBotX,g.tubeBotY-p.y);
    a=Math.max(-TILT_MAX,Math.min(TILT_MAX,a));
    S.tiltTgt=a;
    var deg=a*180/Math.PI;
    if(Math.abs(deg-S.drag.lastDeg)>3){ S.drag.lastDeg=deg; if(SFX_ON()&&window.playTick)playTick(); }
  }else if(S.drag.kind==='depth'){
    var dy=p.y-S.drag.y0;
    var range=g.innerH*DEPTH_SUB_B;
    S.depthTgt=Math.max(DEPTH_MIN,Math.min(DEPTH_MAX,S.drag.depth0+dy/range));
    if(window.playTick&&SFX_ON()){ if(S.t-S.tickT>0.08){S.tickT=S.t;playTick();} }
  }
});
function endDrag(ev){
  if(S.drag&&S.pdown&&S.pdown.moved&&window.playDrop)playDrop();
  S.drag=null; S.pdown=null;
}
cv.addEventListener('pointerup',endDrag);
cv.addEventListener('pointercancel',endDrag);

/* ---------- 控制栏 ---------- */
function el(id){ return document.getElementById(id); }
function syncUi(){
  var bt=el('btn-mode-torr'),bb=el('btn-mode-baro');
  if(bt)bt.classList.toggle('on',S.mode==='torricelli');
  if(bb)bb.classList.toggle('on',S.mode==='barometer');
  var s1=el('btn-thin'),s2=el('btn-thick');
  if(s1)s1.classList.toggle('on',S.thick===0);
  if(s2)s2.classList.toggle('on',S.thick===1);
  var bs=el('btn-start'); /* S2a：原倒置钮退役→开始实验（时间线入口·done 态=再跑一次） */
  if(bs){ bs.classList.toggle('on',tlActive());
    bs.textContent=tlActive()?'实验中…':(S.tl==='done'?'再跑一次':'开始实验'); }
  var rd=el('ro-density'); /* R16a 20-2→R17a-T3(21-3)：密度读数后缀精确匹配 exactAnchor(|v−a|<0.025){水,水银}·非锚点=纯值串（input 事件→syncUi 实时换） */
  if(rd){ var dName=exactAnchor(S.rhoTgt,RHO_ANCHORS,RHO_STEP); rd.textContent=S.rhoTgt.toFixed(2)+(dName?' '+dName:''); }
  var rg=el('rng-density');
  if(rg&&parseFloat(rg.value)!==S.rhoTgt)rg.value=String(S.rhoTgt);
  var bm=el('btn-molecules');
  if(bm){ bm.classList.toggle('on',S.showMol); bm.textContent=S.showMol?'隐藏分子运动':'显示分子运动'; }
  var ra0=el('rng-altitude');
  if(ra0&&parseFloat(ra0.value)!==S.altTgt)ra0.value=String(S.altTgt);
  var rp1=el('rng-pressure'); /* R4c 8-12：海拔驱动相回写大气压滑杆（snap=step 单源·气压拖动相禁写=不打架） */
  if(rp1&&S.pSrc==='alt'){ var sn1=String(Math.round(Math.round(S.pExt)/P_SNAP)*P_SNAP); if(rp1.value!==sn1)rp1.value=sn1; }
}
function setMode(m){
  if(S.mode===m||tlActive())return; /* S2a：时间线拍锁配置切换 */
  S.mode=m;
  S.airIn=false; S.jetLossMm=0; S.ovfSt=0; S.vJet=0; /* R20a 24-2：配置切换=失液链回初始（盆面回基准·闩清） */
  if(m==='barometer'){ /* 盆盖密封＋管顶塞子打开＝盆内封闭气 */
    S.lidSealed=true; S.plugOpen=true;
    if(SFX_ON()){ if(window.playBasinLid)playBasinLid(false); if(window.playPlugOut)playPlugOut(); }
  }else{              /* 拿掉盆盖＋管顶塞住＝托里拆利 */
    S.lidSealed=false; S.plugOpen=false;
    if(SFX_ON()){ if(window.playBasinLid)playBasinLid(true); if(window.playPlugIn)playPlugIn(); }
  }
  syncUi();
}
function togglePlug(){ /* E2-P4 进空气状态机（R3c 5-5=B：手动入口（进空气钮）已删·交互撤出实验页=考点由讲解页线3承载；本函数保留供 __exp 契约与探针状态驱动） */
  if(tlActive())return;
  S.plugOpen=!S.plugOpen;
  if(SFX_ON()){ S.plugOpen?(window.playPlugOut&&playPlugOut()):(window.playPlugIn&&playPlugIn()); }
  syncUi();
}
function toggleInvert(){ /* S2a 退役说明：原倒置钮 DOM 已删——本函数保留为「开始实验」时间线等价入口（__exp 契约面零改） */
  tlStart();
}
function setThick(k){
  if(S.thick===k||tlActive())return;
  S.thick=k;
  if(SFX_ON()&&window.playClick)playClick();
  syncUi();
}
function toggleMol(){ /* E2-P8 分子层开关（默认关·v3⑨ 蔡总确认点） */
  S.showMol=!S.showMol;
  if(S.showMol&&!MOL&&window.MOL_LAYER){
    MOL=window.MOL_LAYER.create({N0:MOL_N0,fade:MOL_FADE});
  }
  if(S.showMol&&!MOL)console.error('[C9S2CORE] mol-layer 未加载');
  if(MOL)MOL.setTargets(molTargets()); /* S2b C4：编制目标单源（与 stepSim 同函数） */
  if(SFX_ON()&&window.playMolLayer)playMolLayer(S.showMol);
  syncUi();
}
var bindClick=function(id,fn){ var e2=el(id); if(e2)e2.addEventListener('click',fn); };
bindClick('btn-mode-torr',function(){setMode('torricelli');});
bindClick('btn-mode-baro',function(){setMode('barometer');});
bindClick('btn-thin',function(){setThick(0);});
bindClick('btn-thick',function(){setThick(1);});
bindClick('btn-start',function(){ if(SFX_ON()&&window.playClick)playClick(); tlStart(); }); /* S2a：开始实验（原倒置钮位·grp-act 首位） */
bindClick('btn-molecules',toggleMol);
bindClick('btn-reset',function(){ if(SFX_ON()&&window.playClick)playClick(); resetAll(); });
bindClick('btn-slow',function(){ S.slow=!S.slow; var b=el('btn-slow'); if(b)b.classList.toggle('on',S.slow); if(SFX_ON()&&window.playClick)playClick(); }); /* S2a：慢放0.2×（照 s1 样式 toggle） */
bindClick('btn-full',function(){ /* R4c 8-9：全屏 toggle（s1 R4b 同款·原只 request 无 exit·含 webkit 前缀兜底） */
  if(SFX_ON()&&window.playClick)playClick();
  var elF=document.documentElement;
  var cur=document.fullscreenElement||document.webkitFullscreenElement;
  if(cur){
    var ex=document.exitFullscreen||document.webkitExitFullscreen;
    if(ex){ try{ var pe=ex.call(document); if(pe&&pe.catch)pe.catch(function(err){console.warn('[C9S2] 退出全屏失败:',err&&err.message);}); }catch(err){ console.warn('[C9S2] 退出全屏失败:',err.message); } }
    return;
  }
  var req=elF.requestFullscreen||elF.webkitRequestFullscreen;
  if(req){ try{ var pr=req.call(elF); if(pr&&pr.catch)pr.catch(function(err){console.warn('[C9S2] 全屏失败:',err&&err.message);}); }catch(err){ console.warn('[C9S2] 全屏失败:',err.message); } }
});
function syncFullBtn(){ /* R4c 8-9：fullscreenchange → 文案「全屏」⇋「退出全屏」 */
  var b=el('btn-full'); if(!b) return;
  var on=!!(document.fullscreenElement||document.webkitFullscreenElement);
  var txt=on?'退出全屏':'全屏';
  if(b.textContent!==txt) b.textContent=txt; /* R19a-T1(23-1)：b.title 同步写点撤（title 全撤·文案即无障碍名） */
}
var rg=el('rng-density');
if(rg)rg.addEventListener('input',function(){ /* E2-P5 密度滑杆 13.6→1.0 连续拖 */
  S.rhoTgt=Math.max(RHO_MIN,Math.min(RHO_MAX,parseFloat(this.value)||RHO_MAX));
  if(SFX_ON()&&window.playTick){ if(S.t-S.tickT>0.055){S.tickT=S.t;playTick();} }
  syncUi();
});
var ra=el('rng-altitude');
if(ra)ra.addEventListener('input',function(){ /* E2-P7 海拔滑杆 0→5000m 连续拖（联动气压/液柱/沸点/分子密度·R4c：解钉回海拔驱动相） */
  S.altTgt=Math.max(0,Math.min(ALT_MAX,parseFloat(this.value)||0));
  S.pSrc='alt'; S.pPinned=false; /* R4c 8-12：海拔驱动→pExt 走 P0−10h 换算链·rng-pressure 每帧回写 */
  if(SFX_ON()&&window.playTick){ if(S.t-S.tickT>0.055){S.tickT=S.t;playTick();} }
  syncUi();
});
var rp=el('rng-pressure');
if(rp)rp.addEventListener('input',function(){ /* R4c 8-12 大气压滑杆 0→101300Pa：双向联动（p=P0−10h 可逆等价换算写既有 altTgt 入口·禁另立驱动链）；
  p<P_PIN(51325) → 海拔钉 ALT_MAX=5000 趋真空态·pExt 目标=滑杆值直驱（两区间边界目标恒等=连续禁跳变锁⑭） */
  var p=Math.max(0,Math.min(P0,parseFloat(this.value)||0));
  S.pSrc='pres';
  if(p<P_PIN){ S.pPinned=true; S.pPinTgt=p; S.altTgt=ALT_MAX; }
  else{ S.pPinned=false; S.altTgt=Math.max(0,Math.min(ALT_MAX,(P0-p)/ALT_PA_M)); }
  if(SFX_ON()&&window.playTick){ if(S.t-S.tickT>0.055){S.tickT=S.t;playTick();} }
  syncUi();
});
/* ---------- R3c 5-3：右侧固定面板＝分组可折叠卡（s1 R3b pcard 同款范式；R4c 8-10：◀▶步进钮删除=滑杆占满卡宽） ---------- */
function bindCard(togId,bodyId){
  bindClick(togId,function(){ var b=el(bodyId); if(!b)return;
    var t=el(togId); var c=b.classList.toggle('collapsed'); if(t)t.textContent=c?'▸':'▾';
    if(SFX_ON()&&window.playClick)playClick(); });
}
bindCard('tog-mode','body-mode'); bindCard('tog-tube','body-tube');
bindCard('tog-rho','body-rho'); bindCard('tog-alt','body-alt'); /* R16a 20-3：分子卡折叠钮随整卡撤（btn-molecules 移底栏·bindClick id 零改） */

/* ---------- 重置（全量回初始单源·S2a：初始=管竖直立槽旁·满液+顶塞微浮·时间线归零） ---------- */
function resetAll(){
  S.mode='torricelli';
  S.lidSealed=false; S.lidT=0;
  S.baroT=0;                        /* R3c：管形回托里拆利（构造初值·非动画赋值） */
  S.plugOpen=false; S.plugT=PLUG_LOOSE;   /* 构造初值（非动画赋值）：塞子微浮待塞紧拍压入 */
  S.plugOut=false;
  S.tl='idle'; S.tlT=0; S.tlTotal=0;
  S.inverted=false;
  S.rhoTgt=RHO_MAX; S.rhoCur=RHO_MAX;
  S.thick=0; S.rCur=L.H*TUBE_R_THIN;
  S.depth=DEPTH_DEF; S.depthTgt=DEPTH_DEF;
  S.tilt=0; S.tiltV=0; S.tiltTgt=0; S.drag=null; S.pdown=null;
  S.phase='hold'; S.fallT=0; S.over=0; S.overMax=0; S.hTgtPrev=null;
  S.lvl=0; S.lvlV=0;             /* 液面从基准起振→排开微升回落平衡（连续动画） */
  S.ovfSt=0; S.airIn=false; S.jetLossMm=0; S.vJet=0; S.pC1=0; S.pC2=0; /* R20a 24-2：超顶三态链回初始（盆面回基准·闩清） */
  S.egg=false; S.eggFired=false;
  S.altTgt=0; S.altM=0; S.pExt=P0; S.boilC=100;   /* D4：海拔回海平面（p_ext≡P0=D3 原值） */
  S.pPinned=false; S.pPinTgt=P0; S.pSrc='alt'; uiPres=null; /* R4c 8-12：大气压滑杆回海拔驱动相（构造初值·非动画赋值） */
  S.showMol=false; S.arrow='down';                 /* D4：分子层回默认关（v3⑨） */
  if(MOL)MOL.reset();
  S.panX=null; S.panY=null;                        /* D4：读数牌回构造初值（下一帧 pickSlot 直设·非动画跳变） */
  S.hMm=hTargetMm(); S.hV=0; S.settled=true; /* 构造初值（非动画赋值）：未倒置=满管 */
  var hint=el('egg-hint'); if(hint)hint.classList.remove('on');
  syncUi();
}

/* ---------- resize（红线17：全量重算） ---------- */
function onResize(){ layout(); }
window.addEventListener('resize',onResize);
document.addEventListener('fullscreenchange',function(){syncFullBtn();setTimeout(onResize,120);}); /* R4c 8-9 */
document.addEventListener('webkitfullscreenchange',function(){syncFullBtn();setTimeout(onResize,120);});

/* ---------- 初始化 ---------- */
layout();
resetAll();
requestAnimationFrame(frame);

/* ---------- 探针/调试暴露（?probe=1|debug=1 且顶层窗口） ---------- */
if(/[?&](probe|debug)=1/.test(location.search)&&window.self===window.top){
  window.__exp={ step:stepSim, reset:resetAll, state:S, layout:L,
    setMode:setMode, togglePlug:togglePlug, toggleInvert:toggleInvert, geom:geom };
  window.__probe={
    stamp:function(){return STAMP;},
    /* 状态读取（案①-⑧只读采样） */
    state:function(){var g=geom();return {mode:S.mode,lidSealed:S.lidSealed,plugOpen:S.plugOpen,
      inverted:S.inverted,thick:S.thick,depth:+S.depth.toFixed(3),tiltDeg:+(S.tilt*180/Math.PI).toFixed(2),
      rho:+S.rhoCur.toFixed(3),rhoTgt:S.rhoTgt,phase:S.phase,settled:S.settled&&S.phase!=='fall',
      locked:S.locked,egg:S.egg,
      showMol:S.showMol,altM:Math.round(S.altM),altTgt:S.altTgt,pExt:Math.round(S.pExt),
      boilC:+S.boilC.toFixed(2),arrow:S.arrow};},
    verticalDiffMm:function(){return +geom().vDiffMm.toFixed(2);},
    colLenMm:function(){return +geom().colLenMm.toFixed(2);},
    vacuumMm:function(){return +geom().vacuumMm.toFixed(2);},
    hTargetMm:function(){return +hTargetMm().toFixed(2);},
    analyticHmm:function(){return +(P0/(S.rhoCur*1000*G)*1000).toFixed(2);}, /* p₀/(ρg) 解析值 */
    overshoots:function(){return S.overMax;},
    resetOver:function(){S.overMax=0;S.over=0;},
    surfaces:function(){var g=geom();return {meniscusY:+g.menY.toFixed(2),basinLiqY:+g.liqY.toFixed(2),
      tubeBotY:+g.tubeBotY.toFixed(2),subMm:+g.subMm.toFixed(2),mmPx:+g.mmPx.toFixed(5),
      tiltRad:+S.tilt.toFixed(4),colLenMm:+g.colLenMm.toFixed(2)};},
    /* 真pointer夹具坐标（canvas内坐标·rect由调用侧换算） */
    tubeCapXY:function(){var g=geom();return {x:g.topX,y:g.topY};},
    tubeShaftXY:function(){var g=geom();var t=0.55;
      return {x:g.tubeBotX+(g.topX-g.tubeBotX)*t,y:g.tubeBotY+(g.topY-g.tubeBotY)*t};},
    tiltPointXY:function(deg){var g=geom();var a=deg*Math.PI/180;var s=g.len*0.7;
      return {x:g.tubeBotX+Math.sin(a)*s,y:g.tubeBotY-Math.cos(a)*s};},
    basinLidXY:function(){var g=geom();return {x:g.basin.cx,y:g.basin.topY-L.basinH*0.1};},
    mmPx:function(){return L.mmPx;},
    /* ---- D4 新增导出（E2-P7~P9·供探针⑨-⑯/D5续单引用） ---- */
    pExt:function(){return Math.round(S.pExt);},
    boilC:function(){return +S.boilC.toFixed(2);},
    altM:function(){return Math.round(S.altM);},
    arrowState:function(){return S.arrow;},
    molCounts:function(){return MOL?MOL.counts():{sealed:0,ext:0};},
    molInfo:function(){var c=MOL?MOL.counts():{sealed:0,ext:0};
      return {sealed:c.sealed,ext:c.ext,N0:MOL_N0,arrow:S.arrow,
        colors:MOL?MOL.colors:{sealed:'',ext:''},
        oob:MOL?MOL.checkOOB(molRegions()):0};},
    molViol:function(){return S.molViol;},
    molOOBDetail:function(){ /* 越界诊断（探针⑪排障/D5续单可复用）：前10个越界粒子+区域快照 */
      if(!MOL)return {n:0,list:[],sealed:null,ext:null,extHoles:[]};
      var R=molRegions(), out=[];
      for(var i=0;i<MOL.mols.length&&out.length<10;i++){
        var m=MOL.mols[i], why=null;
        if(m.side==='sealed'){
          var S2=R.sealed;
          if(m.x<S2.x0-1||m.x>S2.x1+1||m.y<S2.y0-1||m.y>S2.y1+1)why='rect';
          else if(S2.tube){
            var dx=S2.tube.bx-S2.tube.ax, dy=S2.tube.by-S2.tube.ay, ll=dx*dx+dy*dy;
            var t=ll<1e-6?0:Math.max(0,Math.min(1,((m.x-S2.tube.ax)*dx+(m.y-S2.tube.ay)*dy)/ll));
            if(Math.hypot(m.x-(S2.tube.ax+dx*t),m.y-(S2.tube.ay+dy*t))<S2.tube.r-1)why='tube';
          }
        }else{
          var E=R.ext;
          if(m.x<E.x0-1||m.x>E.x1+1||m.y<E.y0-1||m.y>E.y1+1)why='canvas';
          else for(var j=0;j<E.holes.length;j++){ var h=E.holes[j];
            if(m.x>h.x0+1&&m.x<h.x1-1&&m.y>h.y0+1&&m.y<h.y1-1){ why='hole'+j; break; } }
        }
        if(why)out.push({side:m.side,why:why,x:+m.x.toFixed(1),y:+m.y.toFixed(1),a:+m.a.toFixed(2)});
      }
      var cnt=MOL.checkOOB(R);
      return {n:cnt,list:out,sealed:{x0:+R.sealed.x0.toFixed(1),y0:+R.sealed.y0.toFixed(1),
        x1:+R.sealed.x1.toFixed(1),y1:+R.sealed.y1.toFixed(1),tubeR:+R.sealed.tube.r.toFixed(1)},
        ext:{x0:+R.ext.x0.toFixed(1),y0:+R.ext.y0.toFixed(1),x1:+R.ext.x1.toFixed(1),y1:+R.ext.y1.toFixed(1)},
        extHoles:R.ext.holes.map(function(h){return [h.x0,h.y0,h.x1,h.y1].map(function(v){return +v.toFixed(1);});})};
    },
    panel:function(){var g=geom();return {pExt:Math.round(S.pExt),hMm:+g.vDiffMm.toFixed(1),
      altM:Math.round(S.altM),boilC:+S.boilC.toFixed(1),
      x:S.panX===null?null:+S.panX.toFixed(1),y:S.panY===null?null:+S.panY.toFixed(1)};},
    /* ---- S2a 新增导出（v4 C1/C2·供探针⑰-㉔引用·只追加既有签名零改） ---- */
    timeline:function(){return {phase:S.tl,t:+S.tlT.toFixed(3),total:+S.tlTotal.toFixed(3),slow:S.slow};},
    tubePose:function(){var g=geom();return {botX:+g.tubeBotX.toFixed(1),botY:+g.tubeBotY.toFixed(1),
      topX:+g.topX.toFixed(1),topY:+g.topY.toFixed(1),tiltDeg:+(g.tiltDraw*180/Math.PI).toFixed(2),
      plugAtPivot:g.plugAtPivot,inBasin:g.pivotInBasin};},
    tubeBasinGapMm:function(){ /* 管轴与槽外框最小水平净距(mm)−管半径：初始立槽旁>0·入槽=0（探针㉒） */
      var g=geom(),best=Infinity;
      for(var i=0;i<=20;i++){var f=i/20;
        var x=g.tubeBotX+(g.topX-g.tubeBotX)*f, y=g.tubeBotY+(g.topY-g.tubeBotY)*f;
        if(y<g.basin.topY||y>g.basin.botY)continue;
        var dx=0;
        if(x<g.basin.cx-g.basin.w/2)dx=g.basin.cx-g.basin.w/2-x;
        else if(x>g.basin.cx+g.basin.w/2)dx=x-(g.basin.cx+g.basin.w/2);
        if(dx<best)best=dx;}
      if(!isFinite(best))best=Math.abs(g.tubeBotX-g.basin.cx)-g.basin.w/2;
      return +((best-g.rAnim)/g.mmPx).toFixed(1);},
    basinSeam:function(){ /* 瓶切两半接缝（与 drawBasin 同用 PA.lidPose 单源·探针⑳） */
      var lp=PA.lidPose(L.basinCX,L.basinTopY,L.basinW,L.basinH,S.lidT);
      return {gapPx:+lp.gapPx.toFixed(2),lidOffsetPx:+lp.offsetPx.toFixed(2),
        sealed:S.lidT>0.985,lidSealed:S.lidSealed,lidT:+S.lidT.toFixed(3),seamY:+lp.seamY.toFixed(1)};},
    plugGeom:function(){ /* 塞子世界几何（与 drawTube 同参数式·探针⑲：inside=塞身跨管口平面=压入口内） */
      var g=geom(),r=Math.max(g.rAnim,1),ckH=r*2.3;
      var ax=g.plugAtPivot?g.tubeBotX:g.topX, ay=g.plugAtPivot?g.tubeBotY:g.topY;
      var inv=g.plugAtPivot?1:-1;                       /* 轴向指向管内系数 */
      var ix=Math.sin(g.tiltDraw)*inv, iy=-Math.cos(g.tiltDraw)*inv;
      var along=lerpN(0.30,-0.55,S.plugT)*ckH;          /* >0 入口内 · <0 移出口外 */
      var off=lerpN(0,r*4.6,S.plugT);
      var cxw=ax+ix*along+Math.cos(g.tiltDraw)*off;
      var cyw=ay+iy*along+Math.sin(g.tiltDraw)*off;
      var tipY=cyw+iy*ckH*0.5, baseY=cyw-iy*ckH*0.5;    /* tip=管内端 base=外露端 */
      return {plugT:+S.plugT.toFixed(3),plugOpen:S.plugOpen,plugOut:S.plugOut,
        inside:(tipY-ay)*(baseY-ay)<0,x:+cxw.toFixed(1),y:+cyw.toFixed(1),
        tipY:+tipY.toFixed(1),baseY:+baseY.toFixed(1),anchorY:+ay.toFixed(1),atPivotEnd:g.plugAtPivot};},
    slow:function(){return S.slow;},
    /* ---- S2b 新增导出（v4 C3/C4·供探针㉕-㉛取证·只追加既有签名零改） ---- */
    scenery:function(){var sc=sceneryState();
      return {w0:+sc.w0.toFixed(4),w1:+sc.w1.toFixed(4),w2:+sc.w2.toFixed(4),
        skyTop:sc.skyTop,skyBot:sc.skyBot,altM:Math.round(sc.altM),deskY:+sc.deskY.toFixed(1),
        /* R3c 5-4 色值取证（单源常量 hexRgb 解析·探针㊲断言引用） */
        seaTop:hexRgb(SEA_TOP),seaBot:hexRgb(SEA_BOT),landTop:hexRgb(LAND_TOP),landBot:hexRgb(LAND_BOT)};},
    molSides:function(){return MOL?MOL.sideCounts():{basinOrange:0,basinBlue:0,atmosBlue:0,tubeBlue:0,sealAlpha:0};},
    tubeMolCount:function(){ /* 真空段取证（㉗）：弯月面→管顶带内任何颜色分子计数（塞住时应恒=0） */
      if(!MOL)return 0;
      var g=geom();
      var ax=g.menX,ay=g.menY,bx=g.topX,by=g.topY;
      var dx=bx-ax,dy=by-ay,ll=dx*dx+dy*dy;
      if(ll<1e-6)return 0;
      var rr=Math.max(g.rAnim*0.9,3)+2, n=0;
      for(var i=0;i<MOL.mols.length;i++){var m=MOL.mols[i];
        var t=((m.x-ax)*dx+(m.y-ay)*dy)/ll;
        if(t<0||t>1)continue;
        if(Math.hypot(m.x-(ax+dx*t),m.y-(ay+dy*t))<rr)n++;}
      return n;},
    /* ---- R3c 新增导出（5-2/5-3/5-4·供探针㉝-㊲取证·只追加既有签名零改） ---- */
    baroT:function(){return +S.baroT.toFixed(3);}, /* 管形连续形变量（0=托里拆利 1=气压计） */
    tubeGeom:function(){var g=geom();var r=Math.max(g.rAnim,1);
      return {mode:S.mode,baroT:+S.baroT.toFixed(3),plugAtPivot:g.plugAtPivot,
        len:+g.len.toFixed(1),r:+r.toFixed(2),capR:+(r*(1-S.baroT)).toFixed(2)};}, /* 封口端弧底半径=r·(1−baroT)（与 drawTube 同参数式） */
    bottomBtnRects:function(){var zb=document.getElementById('zone-bottom');if(!zb)return [];
      var out=[];zb.querySelectorAll('button,select,input').forEach(function(elm){
        var r=elm.getBoundingClientRect();
        out.push({id:elm.id||elm.tagName,left:+r.left.toFixed(1),top:+r.top.toFixed(1),right:+r.right.toFixed(1),bottom:+r.bottom.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1)});});
      return out;}, /* ㊱底部全局动作钮 rect（两两不相交断言·s1 case23 范式） */
    panelRect:function(){var elm=document.getElementById('panel-right');if(!elm)return null;
      var cs=getComputedStyle(elm),r=elm.getBoundingClientRect();
      return {display:cs.display,left:+r.left.toFixed(1),top:+r.top.toFixed(1),right:+r.right.toFixed(1),bottom:+r.bottom.toFixed(1),
        w:+r.width.toFixed(1),h:+r.height.toFixed(1),cx:+(r.left+r.width/2).toFixed(1),cy:+(r.top+r.height/2).toFixed(1),
        vw:window.innerWidth,vh:window.innerHeight};}, /* ㊱右侧固定面板几何（fixed 右缘垂直居中·s2 全局参数常驻） */
    /* ---- R4c 新增导出（8-8~8-12·供探针㊴-㊺取证·只追加既有签名零改·全只读禁写钩子） ---- */
    arrowInfo:function(){ /* ㊴㊵→R19a(23-2/23-3)：箭头族落点单源 arrowSpec 直读（与渲染同函数·六落点+loop 参数+标签文案+带）＋参照几何 */
      var g=geom(),sp=arrowSpec(g);
      return {state:sp.state,size:+sp.size.toFixed(2),
        pts:sp.pts.map(function(p){return {x:+p.x.toFixed(1),y:+p.y.toFixed(1)};}),
        loop:{period:sp.loop.period,dy:+sp.loop.dy.toFixed(1)},
        labelText:sp.label.text,labelX:+sp.label.x.toFixed(1),labelY:+sp.label.y.toFixed(1),
        band:sp.band?{y0:+sp.band.y0.toFixed(1),y1:+sp.band.y1.toFixed(1)}:null,
        tubeXAt:+sp.tubeXAt.toFixed(1),rAnim:+g.rAnim.toFixed(1),
        liqY:+g.liqY.toFixed(1),basinCx:+g.basin.cx.toFixed(1),basinTopY:+g.basin.topY.toFixed(1),
        basinW:+g.basin.w.toFixed(1),lidBotY:+gasLidBotY(g).toFixed(1)};},
    arrowLive:function(){ /* R19a 新增（只追加）：箭头族实时渲染 y（落点+锯齿下移位移·与 mol-layer drawArrow 同参数式·案50/51 单调增回卷取证） */
      var g=geom(),sp=arrowSpec(g);
      var ph=sp.loop?((sp.t/sp.loop.period)%1+1)%1:0;
      return {t:+S.t.toFixed(3),phase:+ph.toFixed(4),off:+(ph*sp.loop.dy).toFixed(2),
        ys:sp.pts.map(function(p){return +(p.y+ph*sp.loop.dy).toFixed(2);})};},
    simT:function(){return +S.t.toFixed(3);}, /* R19a 新增（只追加）：仿真钟只读 */
    vacuumLabel:function(){ /* ㊶：真空橙脉冲标签状态（与 drawVacuumLabel 同单源 vacuumLabelState·alpha 两次采样差>0=脉冲证据） */
      var v=vacuumLabelState(geom()),c=VAC_RGB.split(',').map(Number);
      return {visible:v.visible,orange:c[0]>c[1]&&c[1]>c[2]&&c[0]>=200,
        alpha:+Math.max(0,v.alpha).toFixed(4),text:v.text,rgb:c};},
    skyDim:function(){ /* ㊹：sceneryState 输出直读（dim=pExt/P0 基底×海拔微修正） */
      var sc=sceneryState();
      return {dim:+sc.dim.toFixed(4),pExt:Math.round(S.pExt),skyTop:sc.skyTop,skyBot:sc.skyBot};},
    pressureInfo:function(){ /* ㊷㊸：滑杆目标/追踪值/钉态（pTgt=当前驱动链目标·钉态=S.pPinTgt/换算态=P0−10·altTgt） */
      return {pTgt:Math.round(S.pPinned?S.pPinTgt:Math.max(0,P0-ALT_PA_M*S.altTgt)),
        pExt:Math.round(S.pExt),altTgt:+S.altTgt.toFixed(1),altM:Math.round(S.altM),pinned:S.pPinned};},
    panelInfo:function(){ /* ㊺：面板宽/步进钮存在性(.step-btn 类+四 id 拼接双判)/全屏钮文案 */
      var bf=el('btn-full');
      var gone=['rho-d','rho-u','alt-d','alt-u'].map(function(k){return document.getElementById('btn-'+k+'own')||document.getElementById('btn-'+k+'p');});
      return {panelW:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--panel-w')),
        hasStepBtns:document.querySelectorAll('.step-btn').length>0||gone.some(Boolean),
        fullLabel:bf?bf.textContent:null};},
    uiContrast:function(){ /* R16a 20-4→R17a-T2→R18a-T1(22-1) 口径随改：读数牌实绘取证直读（lastPanelUC=牌底合成亮度二值 ink＋晕参数·本帧未绘=壳 uiContrast(1−dim) 兜底·v1 lab/sub/foot 连续 rgba mix 退役） */
      var u=lastPanelUC||uiContrast(1-sceneryState().dim);
      return {dk:+(+u.dk).toFixed(4),panelBg:u.panelBg,lumPanel:+(+u.lumPanel).toFixed(4),lab:u.lab,sub:u.sub,foot:u.foot,halo:u.halo,valT:+(+u.valT).toFixed(4),valHaloA:+(+u.valHaloA).toFixed(3)};},
    localBgLum:function(y){ return +localBgLum(y).toFixed(4); }, /* R17a-T2（只追加）：局部背景亮度单源（场景三段 y 区间现算） */
    contrastAt:function(y){ var c=contrastAt(y); return {lum:+c.lum.toFixed(4),dark:c.dark,hText:c.hText,hLine:c.hLine,edgeCol:c.edgeCol}; }, /* R17a-T2（只追加）：双色旗+描边色 */
    hRulerUC:function(){ return lastHUC?{y:+lastHUC.y.toFixed(1),lum:+lastHUC.lum.toFixed(4),dark:lastHUC.dark,hText:lastHUC.hText,hLine:lastHUC.hLine,edgeCol:lastHUC.edgeCol}:null; }, /* R17a-T2（只追加）：h=标尺本帧实绘局部对比度（未绘=null） */
    vacuumUC:function(){ return lastVacUC?{y:+lastVacUC.y.toFixed(1),lum:+lastVacUC.lum.toFixed(4),dark:lastVacUC.dark,edgeCol:lastVacUC.edgeCol}:null; }, /* R17a-T2（只追加）：真空标签本帧描边取证 */
    deskBands:function(){ return {hz:+(L.deskY*SCY_HZ_FRAC).toFixed(1),deskY:+L.deskY.toFixed(1),H:+L.H.toFixed(1)}; }, /* R17a-T2（只追加）：场景三段 y 区间单源（天空0..hz/海草山hz..deskY/地deskY..H） */
    /* ---- R20a 24-2 追加只读取证面（既有成员签名零改·append-only）：气压计超顶三态溢流/喷射失液链 ---- */
    baroOverflow:function(){var g=geom();
      return {st:S.ovfSt,airIn:S.airIn,pExt:Math.round(S.pExt),pSealed:Math.round(SEAL_RATIO*P0),
        pC1:Math.round(S.pC1),pC2:Math.round(S.pC2),vThr:V_THR,lossK:JET_LOSS_K,drainMmS:BARO_DRAIN_MM,
        hTopMm:+((g.liqY-g.topY)/g.mmPx).toFixed(1),vJet:+S.vJet.toFixed(3),jetLossMm:+S.jetLossMm.toFixed(2),
        liqY:+g.liqY.toFixed(2),tubeBotY:+g.tubeBotY.toFixed(2),topY:+g.topY.toFixed(2),mmPx:+g.mmPx.toFixed(5),
        hMm:+S.hMm.toFixed(2),hFullMm:+hFullMm(g).toFixed(2),rho:+S.rhoCur.toFixed(3),
        pivotInBasin:g.pivotInBasin,tlScript:g.tlScript};}
  };
}
})();
