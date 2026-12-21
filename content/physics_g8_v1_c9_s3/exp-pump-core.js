/* ============================================================================
 * exp-pump-core.js — C9 实验3「活塞抽水机」核心（R23a·2026-12-21·版本戳 20261221C9R23a 单源）
 * 玩法：E3-P1 三态循环（提A关B开进水/压B关A开上移/再提出水+再进水·阀门水流全程跟随·物理锁⑨）/
 *       E3-P2 目标高度滑杆0→15m·≤约10m正常·超高抽不上弹提示条+音效（p₀/ρg≈10.3m）/
 *       E3-P3 故障归因（活塞缝隙漏气→抽不满 / 阀门双向可开→压活塞水回盆）/
 *       E3-P4 部件标注层（圆筒/活塞/阀A/阀B/出水管 逐件高亮+中文名牌·轮播+hover）。
 * 驱动：支点压杆手动驱动（v4 3-2：拖手柄端·角度限幅·杆下压→活塞上行反相·停手即停·速率=冲程频次×排量）
 *       ＋手动拖活塞（手柄/杆真pointer）＋自动演示钮（演示模式压杆自动摆动）。R3d 6-4：提/压两钮已删·压杆拖拽=唯一手动入口。
 * S3 v4 追加：3-1 出水管接口贯通（锁⑧）/ 3-3 主体水平居中（回归三件套）/ 3-4 闲置慢回落＋灌引水科普点 /
 *       3-5 吸水扬程瞬态尺寸标注（拖滑杆期间·松手约1s淡出）/ 3-6 深水井科普句（egg-hint+引导文本层）。
 * R3d 追加：6-1 水量交换位置驱动（press 相下腔水面钉死活塞底·转移量=活塞扫过体积/帧·FILL/TRANSFER/DRAIN_RATE 解耦常量退役）/
 *       6-2 portY 下调+等径直插（props 侧）/ 6-3 水面到口才排水（几何判据 upLvlY≤portY·出水量=口高以上扫过体积）。
 * R4d 追加：8-13 上腔「水坐活塞头」模型（体积单源 S.upV=水柱高/行程·upLvlY=headY−upV×strokeLen·提跟随升/过口按扫过体积速率排水/
 *       压跟随降＋阀A批量入V/停=V 慢漏回 0·LEAK_BACK 单源）/ 8-9 全屏 toggle 文案「全屏」⇋「退出全屏」（s1 R4b·s2 R4c 同款范式）。
 * R19b 追加：23-1尾 title 全撤（syncFullBtn b.title 写点撤·HTML title 属性全撤=页面层）/
 *       23-4 闲置三段排空链（仅 phase==='hold' 且闲置判定 idleT>IDLE_GRACE 生效·串行单源状态机 idleDrainStage 0/1/2/3：
 *       ①上腔漏回=现有 LEAK_BACK 零改→upV=0 进② ②下腔慢漏回盆 LEAK_LOW 单源→筒内液体全降完 ③出水管竖段存水柱 LEAK_PIPE 单源下移至管口流尽
 *       ·管口出流=纯视觉细流 pipeFlow 不入 outVol/jar/读数·再提/压立即中断回操作物理（阶段归0·水量按当前值接续）·操作中提/压相物理零改锁⑨）。
 * R20a 追加：24-1 出水管两相并行快排（③串行闸撤：管排空触发=idle&&!portOpen·与②下腔慢漏并行起不等②完·两相状态机 pipeDrainPhase 0/1/2/3 单源：
 *       相A(1) horizV 1→0 快率 PIPE_DRAIN_A=1.0/s＝横管存水朝弯头退入立管（立管 pipeV 保持1＋底口出流视觉 pipeFlow）→
 *       相B(2) pipeV 1→0 快率 PIPE_DRAIN_B=0.8/s＝柱顶落至底口流尽·合计≈2.25s·连续禁跳锁⑭；
 *       渲染＝横管水挂 horizV 分数＋竖段柱挂 pipeV＝「横空竖满」不物理快照消除（LEAK_PIPE=0.30 慢速串行口径退役）；
 *       portOpen 恢复（操作 wet）→立即中断回建（PIPE_FILL 口径零改·horizV 同回建）·outVol/jar/出水量读数零涉）。
 * R21a 追加：25-2 进水管齐平段（新单源 intakeCol 0..1=柱顶自阀B座侧→盆面·触发 intakeDrainOn=drainOn&&lowV≤0.001（下腔排空=筒侧通气·与管排空并行）·
 *       LEAK_INTAKE 单源慢降至柱顶=盆面齐平＝连通器终态·渲染=props suctionColTopY 单源·操作恢复 INTAKE_FILL 快速回建1（吸水侧满水口径零改）·纯视觉不入读数）/
 *       25-3a 管排空触发改可见主筒液面（新单源 visLvlY=上腔有水(upV>0.004)看 upLvlY/空看下腔 lowLvlY=seatY−lowV×strokeLen 世界y（与渲染 lowTop 同式）·
 *       pipeDrainOn=drainOn&&visLvlY>portY＝可见液面低于口即起回流·不再挂 portOpen 等 LEAK_BACK 慢降拖晚·portOpen 原语义（出流视觉/声/wet 门控）零改）/
 *       25-3b 出水口限流排水+漫口动力学（撤 R3d 6-3 vExp=min(upV,df)「水面钉口高=排水能力无限」假设·托里拆利限流 q=K_OUT×√max(0,headM)·
 *       headM=超口水头(portY−upLvlY)/mmPx（mmPx=dimScale 单源 px/m）·任意相（raise/hold/press）只要 upLvlY<portY&&upV>0.004 即排：
 *       vOut=min(upV,q·dt)→S.upV−=vOut/S.qDrained+=vOut/S.outTgt+=vOut×STROKE_VOL（守恒禁造水·drained 仅 raise 相计=DRAIN_REF 提水信用口径零改）·
 *       液面=headY−upV×strokeLen 成「活塞带入−限流排出」动力学结果：快压漫口（upLvlY<portY 持续）/慢压≈钉口不漫/停压超口头回落至口高（q 排回）·
 *       flowTgt 扩为 (raise||qOn)&&portOpen＝回落排水期股流视觉/声同门控·连续禁跳锁⑭）。
 * R22a 追加：26-1 一体成型出水口（props 侧：管体左端收筒外壁 portX 齐平零进内腔＋筒壁侧孔孔口＋融合领圈＋wet 水柱三段衔接·flowPaths.outlet 零改）；
 *       core 侧仅取证面同式随几何更新（outletSeam tubeLeftX=portX 齐平/seamPx=构造恒0·connGeom xL 字段退役→tubeLeftX·idleDrain 横水左端锚 xL→内壁 portX−wall 与 drawOutlet 同式单源）·物理/状态机零改。
 * R23a 追加：27-3 退去前沿跟气泡同速（PIPE_DRAIN_A=1.0/PIPE_DRAIN_B=0.8 分数慢率退役·新单源 DRAIN_PX=PT_SPEED×outletPathLen px/s
 *       （outletPathLen=flowPaths.outlet 折线长每帧现算·红线17·drainRates() 单源）：相A速率=DRAIN_PX/horizLen（portX→肘折线长）·
 *       相B速率=DRAIN_PX/vertLen（肘→spout）→前沿 px/s=气泡平流 px/s 同单源·总时长≈0.7s 重力感快退（旧≈2.25s）·
 *       相A/相B 状态机 pipeDrainPhase/horizV/pipeV R20a/R21a 口径零改（仅速率源换）·连续禁跳锁⑭保留·outVol/jar/读数零涉）。
 * 工程红线：17分数/逻辑量零像素缓存（几何每帧 pumpGeom+flowPaths 现算）/ 18版本戳单源 / 尺寸=画布H比例单点常量 /
 *       rAF 连续动画禁 setInterval / 一切位置液面水量走阻尼积分器（物理锁⑭·grep 直接赋值=0·过冲≤2）/
 *       音效判 SFX.isOn / 真 pointer 事件（第22条）。
 * 设计依据：八下-第9章-设计书.md v4；视觉玩法原创，教材图仅意境参考。
 * ========================================================================== */
(function(){
'use strict';
var STAMP='20261221C9R23a'; /* 红线18：版本戳单源（HTML ?v= 与此同值） */
var cv=document.getElementById('scene'); if(!cv) return;
var ctx=cv.getContext('2d');
var PP=window.PROPS_PUMP;
if(!PP){ console.error('[C9S3CORE] props-pump 未加载'); return; }

/* ---------- 物理/布局常量（单点定义·尺寸=画布H比例禁绝对px） ---------- */
var P0=1.013e5, RHO_W=1000, G_ACC=9.8;   /* 标准大气压/水密度/g（解算器单源） */
var H_CAP=P0/(RHO_W*G_ACC);              /* 提升高度上限 ≈10.34m（物理锁⑨：p₀/ρg） */
var TARGET_MAX=15, TARGET_DEF=6;         /* 目标高度滑杆行程 m / 默认档 */
var P_OMEGA=11, P_ZETA=0.82;             /* 活塞阻尼弹簧：欠阻尼·过冲≤2次·~1s停稳（锁⑭参数写死） */
var OVER_MIN_F=0.02;                     /* 过冲计数最小幅值（活塞行程分数） */
/* R3d 6-1：W_TRACK/FILL_RATE/TRANSFER_RATE/DRAIN_RATE 四个解耦速率常量退役——
   下腔水位=几何单源（lowV×活塞位换算·零滞后），充水/转移/排水全改活塞扫过体积/帧位置驱动 */
var VALVE_TRACK=13;                      /* 阀开度追踪速率（可见小动画：塑料片掀开/玻璃球顶起） */
var LEAK_FILL=0.35;                      /* 故障①漏气：下腔只能建到35%（抽不满） */
var BIDIR_UP=0.15, BIDIR_BACK=0.70;      /* 故障②双向阀：压活塞时仅15%上移·70%被压回盆 */
var STROKE_VOL=0.38;                     /* 每满行程排水量 L（出水量读数换算） */
var LIFT_APPROACH=0.65;                  /* 每有效提程：liftTgt 向有效目标逼近比例 */
var DRAIN_REF=0.45;                      /* 有效提程参考排量（gain=drained/DRAIN_REF 截1） */
var AUTO_STROKE_T=0.85, AUTO_DWELL=0.30; /* 自动演示：行程时长/端点驻留 s（慢速连续循环） */
var LABEL_T=2.2;                         /* 标注层轮播间隔 s */
var FLY_T=0.6;                           /* 场景飞入 600ms 锁输入（四规范①） */
var PANEL_TRACK=7;                       /* 读数牌 pickSlot 换位连续追踪速率 */
var PART_N=5;                            /* 标注部件数（圆筒/活塞/阀A/阀B/出水管） */
var PT_CAP=64, PT_SPEED=1.15;            /* 水流粒子总数上限/沿程速率（路径t/s） */
var JAR_CAP_L=1.3;                       /* 接水杯满杯对应出水量 L */
var RETURN_RATE=0.05;                    /* 3-4 闲置慢回落：liftTgt 绝对回落速率 m/s（极慢·肉眼可辨不焦躁·实测调定） */
var IDLE_GRACE=1.2;                      /* 停压→回落起步宽限 s（防冲程间隙误判闲置） */
var DIM_FADE=1.0;                        /* 3-5 扬程标注松手淡出时长 s */
var DIM_TRACK=9;                         /* 标注 alpha 追踪速率 1/s（连续禁跳变） */
var LEAK_BACK=0.05;                      /* R4d 8-13：停（hold）相上腔体积慢漏回速率（归一化体积/s·极慢肉眼可辨·连续禁瞬跳·实测定） */
var LEAK_LOW=0.10;                       /* R19b 23-4②：闲置下腔慢漏回盆速率（归一化体积/s·≈LEAK_BACK 同量级·连续禁跳锁⑭） */
/* R23a 27-3：PIPE_DRAIN_A=1.0/PIPE_DRAIN_B=0.8 分数慢率常量退役（旧合计≈2.25s）——退去前沿跟气泡同速：
   新单源 DRAIN_PX=PT_SPEED×outletPathLen（px/s·outletPathLen=flowPaths.outlet 折线长·drainRates() 每帧现算·红线17）；
   相A速率=DRAIN_PX/horizLen（portX→肘折线长）·相B速率=DRAIN_PX/vertLen（肘→spout）→前沿 px/s=气泡平流 px/s（合计≈0.7s 重力感快退·连续禁跳锁⑭保留） */
var PIPE_FILL=1.5;                       /* R19b：操作出水（wet）期竖段存水柱连续回建速率（渲染为满管·回建不可见·连续积分锁⑭） */
var PIPE_FLOW_TRACK=6;                   /* R19b：管口视觉细流强度追踪速率（与 outFlow 同口径·纯视觉） */
var K_OUT=1.75;                          /* R21a 25-3b：出水口限流系数 q=K_OUT×√headM（归一化体积/s·每√米·实测定标：慢压≈钉口（超口≈6px）≈旧观感/快压漫口（≥45px）） */
var LEAK_INTAKE=0.12;                    /* R21a 25-2：闲置进水管柱顶慢降速率（1/s·下腔排空后柱顶→盆面齐平≈8.3s·连续禁跳锁⑭） */
var INTAKE_FILL=1.5;                     /* R21a 25-2：操作恢复进水管水柱快速回建速率（1/s·回建至1=吸水侧满水口径零改·连续积分锁⑭） */

/* ---------- 布局（resize 全量重算·红线17：状态只存逻辑量，像素每帧现算） ---------- */
var L={W:0,H:0,dpr:1};
function layout(){
  var rect=cv.getBoundingClientRect();
  L.W=Math.max(320,rect.width); L.H=Math.max(240,rect.height);
  L.dpr=Math.min(2,window.devicePixelRatio||1);
  cv.width=Math.round(L.W*L.dpr); cv.height=Math.round(L.H*L.dpr);
}
function geom(){ return PP.pumpGeom(L.W,L.H); }

/* ---------- 状态（逻辑量单源：分数/米/升·禁存像素） ---------- */
var S={
  t:0, flyT:0, locked:true,
  f:0, fV:0, fTgt:0,                     /* 活塞位置分数 0=底 1=顶（弹簧追踪 fTgt） */
  phase:'hold',                          /* raise/press/hold（每帧由 fTgt-f 与 fV 推导） */
  autoOn:false, autoT:0,
  vA:0, vATgt:0, vB:0, vBTgt:0,          /* 阀A塑料片掀开度 / 阀B玻璃球顶起度（0..1·只向上） */
  low:0, lowTgt:0, up:0, upTgt:0,        /* 下腔充水分数 / 上腔水位分数（R3d：low=lowV几何导出钉死·R4d：up=upTgt=upV/capNow 换算导出·渲染接口签名零改） */
  lowV:0,                                /* R3d 6-1：下腔水柱体积（归一化=水柱高/行程·无量纲单源·禁存像素） */
  upV:0,                                 /* R4d 8-13：上腔水柱体积（归一化=水柱高/行程·与 lowV 同范式单源·水面坐活塞头 upLvlY=headY−upV×strokeLen·禁存像素） */
  portOpen:false,                        /* R3d 6-3：上腔水面已到出水口（几何判据 upLvlY≤portY） */
  jar:0, outVol:0, outTgt:0,             /* 接水杯水位 / 出水量 L（追踪值/目标值） */
  basinRet:0,                            /* 故障②被压回盆的水量 L（量化断言源） */
  outFlow:0, drained:0,                  /* 当前股流强度 / 本提程累计排放分数 */
  targetH:TARGET_DEF, liftedH:0, liftTgt:0,
  cycles:0, raiseDone:0, pressDone:0,
  overFail:false, overFired:false,
  leakOn:false, bidirOn:false,
  labelsOn:false, labelIdx:0, labelHot:-1, labelT:0,
  drag:null, pdown:null, tickT:0,
  idleT:0, echoArm:false, idleEcho:0,     /* 3-4 闲置计时/灌引水彩蛋边沿闩/回落归零累计（guide 触发源） */
  idleDrainStage:0,                      /* R19b 23-4：闲置三段排空链串行状态机 0=未排空 1=上腔漏回 2=下腔漏回盆 3=竖段排空（含终态） */
  pipeV:1, pipeFlow:0,                   /* R19b 23-4③：出水管竖段存水柱剩余分数（1=静置满存水=旧基线·0=排尽到管口）/管口视觉细流强度（纯视觉·不入读数） */
  horizV:1, pipeDrainPhase:0,            /* R20a 24-1：横管存水分数（1=满存·0=已退入立管）/管两相快排状态机 0=未排空 1=相A横退 2=相B竖落 3=排尽终态 */
  intakeCol:1, qDrained:0,               /* R21a 25-2：进水管存水柱分数（1=满管旧基线·0=柱顶降至盆面齐平）/25-3b：出水口限流 q 排出累计（归一化体积·守恒探针单源） */
  dimA:0, dimTgt:0,                          /* 3-5 扬程标注透明度（追踪值/目标值） */
  panX:null, panY:null,
  over:0, overMax:0, errPrev:0, settled:true, atEndPrev:true,
  parts:[], viol:0, pt:[]                /* 水流粒子 [{id,t,v,off,a}]＋越界累计 */
};
var RS={cycles:0,raiseDone:0,pressDone:0,phase:'hold',liftedH:0,targetH:TARGET_DEF,
  outVol:0,overFail:false,leakOn:false,bidirOn:false,labelsOn:false,autoOn:false,idleEcho:0};
window.MRR={mode:'pump',s3:RS}; /* 原地mutate禁重赋值（engine-core契约·引导链接线） */

/* ---------- 仿真步进（全连续积分·禁赋值跳变·锁⑭） ---------- */
function clamp01(v){return Math.max(0,Math.min(1,v));}
function track(cur,tgt,rate,dt){ return cur+(tgt-cur)*Math.min(1,dt*rate); }
/* 限速趋近（目标阶跃时读数仍匀速连续爬升·禁跳变传导到显示层·锁⑭） */
function rateLim(cur,tgt,maxRate,dt){
  var d=tgt-cur, m=maxRate*dt;
  return cur+(d>m?m:(d<-m?-m:d));
}

function phaseOf(){
  if(S.fTgt-S.f>0.03||S.fV>0.06)return 'raise';
  if(S.f-S.fTgt>0.03||S.fV<-0.06)return 'press';
  return 'hold';
}
function fillCap(){ return S.leakOn?LEAK_FILL:1; }

function stepSim(dt){
  S.t+=dt;
  if(S.flyT<FLY_T){ S.flyT+=dt; S.locked=S.flyT<FLY_T; }
  /* 自动演示：端点驻留后翻转目标（慢速连续循环） */
  if(S.autoOn){
    S.autoT+=dt;
    var atEndNow=Math.abs(S.f-S.fTgt)<0.03&&Math.abs(S.fV)<0.12;
    if(atEndNow&&S.autoT>AUTO_DWELL){ S.autoT=0; S.fTgt=S.fTgt<0.5?1:0; }
  }
  /* 腔室几何归一化（R3d 6-1：无量纲每子步现算·水位-活塞位耦合单源·红线17 禁存像素） */
  S.phase=phaseOf();
  var G0=geom(), strokeLen=G0.strokeBot-G0.strokeTop;
  var headY0=PP.pistonHeadY(G0,S.f), upHpx=Math.max(1,headY0-G0.innerTop);
  var hcNow=Math.max(1e-6,(G0.seatY-headY0-G0.headH)/strokeLen); /* 下腔归一化高度（含下止点死区体积 seatY-headH-strokeBot） */
  var capNow=Math.max(1e-6,upHpx/strokeLen);                     /* R4d 8-13：上腔当前容量（归一化=innerTop..headY 高/行程·截面恒 innerW） */
  var capV=fillCap()*hcNow;
  var vacancy=Math.max(0,capV-S.lowV);                            /* 下腔可吸水空缺（充水体积守恒上限） */
  /* 相位与阀门目标（物理锁⑨：提=A关B开 / 压=B关A开 / 停=双关·A/B严禁同开——目标层即互斥）
     R3d：B开=存在吸水空缺或活塞正在上行吸水（阀B开动画与位置驱动充水同步）；A开=下腔实存水柱（旧 low>0.015 等价） */
  if(S.phase==='raise'){ S.vATgt=0; S.vBTgt=(vacancy>1e-4||S.fV>0.05)?1:0; }
  else if(S.phase==='press'){ S.vBTgt=0; S.vATgt=S.lowV>0.008?1:0; }
  else { S.vATgt=0; S.vBTgt=0; }
  /* 阀开度追踪（掀开/顶起小动画）＋开闭轻响（边沿触发） */
  var vA0=S.vA, vB0=S.vB;
  S.vA=track(S.vA,S.vATgt,VALVE_TRACK,dt);
  S.vB=track(S.vB,S.vBTgt,VALVE_TRACK,dt);
  if(SFX_ON()&&window.playValveFlap){
    if((vA0<0.5&&S.vA>=0.5)||(vA0>=0.5&&S.vA<0.5))playValveFlap(S.vA>=0.5);
    if((vB0<0.5&&S.vB>=0.5)||(vB0>=0.5&&S.vB<0.5))playValveFlap(S.vB>=0.5);
  }
  /* 活塞阻尼弹簧（欠阻尼·过冲计数·R3d 前移：水量交换依赖本帧 δf=活塞扫过体积） */
  var fPrev=S.f;
  var a=P_OMEGA*P_OMEGA*(S.fTgt-S.f)-2*P_ZETA*P_OMEGA*S.fV;
  S.fV+=a*dt; S.f=clamp01(S.f+S.fV*dt);
  if(S.f<=0||S.f>=1)S.fV*=0.4;           /* 行程限位软碰撞（非跳变） */
  var df=S.f-fPrev;
  var err=S.f-S.fTgt;
  if(S.errPrev*err<0&&Math.abs(S.errPrev)>OVER_MIN_F){ S.over++; if(S.over>S.overMax)S.overMax=S.over; }
  S.errPrev=err;
  /* R3d 6-1 位置驱动水量交换（转移量=活塞扫过体积/帧·守恒 mv≤lowV＝旧 mv≤lowTgt 语义·禁滞后造水）
     press：下腔水柱随扫过体积减→水面钉死活塞底（low≡1·零空隙）；raise：经阀B按扫过体积速率充水（漏气封顶35%）
     R4d 8-13：压相阀A批量入上腔体积单源 upV（水坐活塞头·故障档系数逐字保留 0.92/0.5×0.25/0.15+回盆0.70） */
  if(S.phase==='press'&&df<0){
    var swept=-df;
    if(S.lowV>0.008){
      var mv=Math.min(swept,S.lowV);
      if(S.bidirOn){
        S.lowV-=mv;
        S.upV=Math.min(capNow,S.upV+mv*BIDIR_UP);
        S.basinRet+=mv*BIDIR_BACK*STROKE_VOL;   /* 量化：回盆水量 */
      }else if(S.leakOn){
        S.lowV-=mv*0.5;                          /* 漏气：半数漏回下腔（水面仍钉活塞底·仅25%上移·R3d 位置驱动后故障降级加深标定） */
        S.upV=Math.min(capNow,S.upV+mv*0.25);
      }else{
        S.lowV-=mv;
        S.upV=Math.min(capNow,S.upV+mv*0.92);
      }
    }
  }else if(S.phase==='raise'&&df>0){
    S.lowV+=Math.min(df,vacancy);
  }
  /* R4d 8-13：停（hold）＝上腔体积慢漏回 0（LEAK_BACK 单源·连续禁瞬跳锁⑭·回落期禁触发排水计数 outTgt/drained 不增） */
  if(S.phase==='hold'&&S.upV>0)S.upV=Math.max(0,S.upV-LEAK_BACK*dt);
  S.lowV=Math.min(S.lowV,capV);                  /* 封顶（漏气35%·切换故障档即时生效） */
  /* 下腔水位分数=几何单源导出（零跟踪滞后·水面=f(lowV,活塞位)·raise 相 partial vacuum 合法=吸水侧物理正确） */
  S.lowTgt=clamp01(S.lowV/hcNow);
  S.low=S.lowTgt;
  /* R4d 8-13 上腔「水坐在活塞头上」：upLvlY=headY−upV×strokeLen（截面恒 innerW·水柱直接坐活塞头顶面）
     → 提未过口 upV 不变＝水面随头同步上升（水被一点点带上去）；压＝水面跟随头下降＋阀A批量入 V。
     R3d 6-3 到口才排水保留——portOpen=几何判据 upLvlY≤portY（y轴向下·与渲染 upLvl=lerp(headY,innerTop,up) 同源）；
     过口后排出具积=活塞在口高以上扫过体积（vExp 守恒范式·水面钉在口高·DRAIN_REF/STROKE_VOL 标定不动·锁⑭禁跳变） */
  var upLvlY=headY0-S.upV*strokeLen;
  /* R21a 25-3b：出水口限流排水＋漫口动力学（撤 R3d 6-3 vExp=min(upV,df)「水面钉口高＝排水能力无限」假设）——
     托里拆利限流：headM=超口水头(portY−upLvlY) 换算米（mmPx=dimScale 单源 px/m）·q=K_OUT×√max(0,headM)（K_OUT 单源常量·实测定标使常速压≈旧观感）；
     任意相（raise/hold/press）只要 upLvlY<portY 且 upV>0.004 即排：vOut=min(upV,q·dt) 守恒禁造水·
     液面=headY−upV×strokeLen 成「活塞带入−限流排出」动力学结果：快压漫口/慢压≈钉口/停压超口头回落至口高（q 排回）·连续禁跳锁⑭ */
  var mmPx=Math.max(1e-6,dimScale(G0));
  var headM=Math.max(0,(G0.portY-upLvlY)/mmPx);
  var qOut=K_OUT*Math.sqrt(headM);
  var qOn=headM>0&&S.upV>0.004;
  if(qOn){
    var vOut=Math.min(S.upV,qOut*dt);              /* 排出体积（归一化）≤上腔实存（守恒·禁造水·旧 vExp 范式） */
    S.upV-=vOut;
    S.qDrained+=vOut;                              /* q 排出累计（守恒探针单源·只增不减） */
    if(S.phase==='raise')S.drained+=vOut;          /* 满行程排量归一（DRAIN_REF 标定口径＝提水信用仅 raise 相·零改） */
    S.outTgt+=vOut*STROKE_VOL;
    upLvlY=headY0-S.upV*strokeLen;                 /* 同帧排出后液面（单源式重算·portOpen/渲染/探针同帧同源） */
  }
  S.portOpen=upLvlY<=G0.portY;                     /* R3d 6-3 几何判据零改（R21a 后仅挂出流视觉/声/wet 门控·管排空触发已改挂 visLvlY） */
  /* 渲染/探针接口换算（drawPump·flowPaths 的 st.upFill 签名零改）：上腔水位分数=水柱高/当前腔高 */
  S.upTgt=clamp01(S.upV/capNow);
  S.up=S.upTgt;                                  /* 上腔水面同源钉死（位置驱动天然连续·无需指数追踪） */
  /* 股流强度（到口+排水活跃=1·停排淡出）＋出水声（边沿）·R21a 25-3b：限流排出活跃（含 hold 相超口回落 q 排回）＝股流视觉/声同门控 */
  var flowTgt=((S.phase==='raise'||qOn)&&S.portOpen&&S.up>0.01)?clamp01(S.up*6):0;
  if(flowTgt>0.5&&S.outFlow<=0.5&&SFX_ON()&&window.playPumpFlow)playPumpFlow();
  S.outFlow=track(S.outFlow,flowTgt,6,dt);
  /* 追踪值积分（指数趋近=连续动画·无过冲） */
  S.outVol=rateLim(S.outVol,S.outTgt,0.6,dt);          /* ≤0.6 L/s 匀速爬升 */
  S.jar=track(S.jar,Math.min(1,S.outVol/JAR_CAP_L),3,dt);
  /* 3-4 闲置慢回落（轻微漏气真实感）：停手闲置超宽限→liftTgt 以极慢恒速率回落井里（连续禁跳变·锁⑭） */
  var idleNow=!S.autoOn&&!S.drag&&S.phase==='hold'&&Math.abs(S.fV)<0.06;
  if(idleNow)S.idleT+=dt; else S.idleT=0;
  if(S.idleT>IDLE_GRACE&&S.liftTgt>0)S.liftTgt=Math.max(0,S.liftTgt-RETURN_RATE*dt);
  if(S.liftTgt>0.5)S.echoArm=true;                      /* 曾抽起>0.5m 才武装「灌引水」彩蛋 */
  else if(S.echoArm&&S.liftTgt<=0.01){ S.idleEcho++; S.echoArm=false; } /* 回落归零＝边沿一次 */
  S.liftedH=rateLim(S.liftedH,S.liftTgt,1.6,dt);       /* ≤1.6 m/s 匀速爬升/回落 */
  /* R19b 23-4→R20a 24-1：闲置排空链。腔室①②仍串行（①上腔漏回=上方 hold LEAK_BACK 行逐字零改·仅记阶段；②下腔慢漏回盆 LEAK_LOW 单源）；
     出水管两相快排与②并行（③串行闸撤：触发=idle&&!portOpen·不等②完）：相A horizV 1→0（R23a 27-3 同速率 drainRates().rA·横管水朝弯头退入立管·立管 pipeV 保持1）
     →相B pipeV 1→0（drainRates().rB·柱顶落至底口流尽）·底口出流=纯视觉细流 pipeFlow 不入 outVol/jar/读数·连续禁跳锁⑭。
     再提/压=闲置判定失→立即中断（idleDrainStage/pipeDrainPhase 归0·水量按当前值接续）；操作出水（wet）期 horizV/pipeV 连续回建（PIPE_FILL 口径零改） */
  if(S.outFlow>0.02&&S.portOpen){ S.pipeV=Math.min(1,S.pipeV+PIPE_FILL*dt); S.horizV=Math.min(1,S.horizV+PIPE_FILL*dt); }
  var drainOn=S.idleT>IDLE_GRACE&&S.phase==='hold';
  if(!drainOn||S.upV>0){                                 /* 中断 / 段①（漏体=既有 LEAK_BACK 行·此处仅记阶段） */
    S.idleDrainStage=drainOn&&S.upV>0?1:0;
  }else if(S.lowV>0){                                    /* 段②：下腔慢漏回盆（连续禁跳锁⑭·水位分数=几何单源同步导出） */
    S.idleDrainStage=2;
    S.lowV=Math.max(0,S.lowV-LEAK_LOW*dt);
    S.lowTgt=clamp01(S.lowV/hcNow); S.low=S.lowTgt;
  }else{                                                 /* 段③=腔室链终态（上腔+下腔全降完·管排空已并行拆出=pipeDrainPhase 单源） */
    S.idleDrainStage=3;
  }
  /* R20a 24-1→R21a 25-3a：出水管两相并行快排（单源状态机 pipeDrainPhase）——触发改可见主筒液面：
     visLvlY=上腔有水(upV>0.004)看 upLvlY／空看下腔液面 lowLvlY=seatY−lowV×strokeLen（世界y单源·与渲染 lowTop=lerp(seatY,headBot,lowFill) 同式）
     可见液面低于口（visLvlY>portY）即起回流·不再挂 portOpen（空腔时=活塞头口径）等 LEAK_BACK 慢降拖晚时机·portOpen 原语义零改 */
  var lowLvlY=G0.seatY-S.lowV*strokeLen;
  var visLvlY=(S.upV>0.004)?upLvlY:lowLvlY;
  var pipeDrainOn=drainOn&&visLvlY>G0.portY;
  var dr=pipeDrainOn?drainRates():null;              /* R23a 27-3：同速率源每帧现算（排空期才现算·DRAIN_PX=PT_SPEED×outletPathLen 单源） */
  if(!pipeDrainOn){                                      /* 非闲置或水面在口上=中断（相归0·细流淡出） */
    S.pipeDrainPhase=0;
    S.pipeFlow=track(S.pipeFlow,0,PIPE_FLOW_TRACK,dt);
  }else if(S.horizV>0){                                  /* 相A：横管存水朝弯头退入立管（竖段满存·底口细流·前沿 px/s=DRAIN_PX） */
    S.pipeDrainPhase=1;
    S.horizV=Math.max(0,S.horizV-dr.rA*dt);
    S.pipeFlow=track(S.pipeFlow,1,PIPE_FLOW_TRACK,dt);
  }else if(S.pipeV>0){                                   /* 相B：竖段柱顶下移至底口流尽（前沿 px/s=DRAIN_PX） */
    S.pipeDrainPhase=2;
    S.pipeV=Math.max(0,S.pipeV-dr.rB*dt);
    S.pipeFlow=track(S.pipeFlow,1,PIPE_FLOW_TRACK,dt);
  }else{                                                 /* 终态：横空竖尽·细流淡出 */
    S.pipeDrainPhase=3;
    S.pipeFlow=track(S.pipeFlow,0,PIPE_FLOW_TRACK,dt);
  }
  /* R21a 25-2：闲置进水管齐平段——下腔排完（lowV≤0.001）且闲置后，进水管存水柱顶慢降至盆面（连通器终态｜柱顶−liqY｜≤1px）·
     LEAK_INTAKE 单源慢速率·连续禁跳锁⑭；非闲置/操作恢复（phase≠hold）→INTAKE_FILL 快回建至 1＝吸水侧满水口径零改（锁⑨） */
  var intakeDrainOn=drainOn&&S.lowV<=0.001;
  if(intakeDrainOn)S.intakeCol=Math.max(0,S.intakeCol-LEAK_INTAKE*dt);
  else S.intakeCol=Math.min(1,S.intakeCol+INTAKE_FILL*dt);
  /* 3-5 扬程标注透明度（拖滑杆即亮·松手~1s淡出·非对称速率连续） */
  S.dimA=track(S.dimA,S.dimTgt,S.dimTgt>S.dimA?25:3.2,dt);
  /* 行程端点事件（边沿触发：计数/提水信用/节奏声） */
  var atEnd=Math.abs(S.f-S.fTgt)<0.02&&Math.abs(S.fV)<0.12;
  if(atEnd&&!S.atEndPrev){
    if(S.fTgt>0.5){ /* 提程完成 */
      S.raiseDone++;
      if(SFX_ON()&&window.playPumpStroke)playPumpStroke('up');
      var gain=clamp01(S.drained/DRAIN_REF);
      var effT=Math.min(S.targetH,H_CAP);
      S.liftTgt+=(effT-S.liftTgt)*LIFT_APPROACH*gain;
      S.drained=0;
      /* E3-P2 超高：目标>上限→抽不上（提水停在 H_CAP 之下），弹教学彩蛋提示条＋失败音（边沿一次） */
      S.overFail=S.targetH>H_CAP;
      if(S.overFail&&!S.overFired){
        S.overFired=true;
        if(SFX_ON()&&window.playPumpFail)playPumpFail();
      }
      if(!S.overFail)S.overFired=false;
    }else{          /* 压程完成 */
      S.pressDone++; S.cycles++;
      if(SFX_ON()&&window.playPumpStroke)playPumpStroke('down');
    }
  }
  S.atEndPrev=atEnd;
  /* 提示条 DOM（超高失败期间常驻·回拖≤上限自动收起并重新武装） */
  if(S.targetH<=H_CAP-0.2)S.overFired=false;
  var hint=document.getElementById('egg-hint');
  if(hint)hint.classList.toggle('on',S.overFail&&S.raiseDone>=1);
  /* 标注层轮播 */
  if(S.labelsOn&&S.labelHot<0){
    S.labelT+=dt;
    if(S.labelT>LABEL_T){ S.labelT=0; S.labelIdx=(S.labelIdx+1)%PART_N; }
  }
  /* 粒子系统（沿 flowPaths 折线·管壁约束天然成立·越界独立复检累计） */
  stepParticles(dt);
  /* settled 判定（探针⑨：一切追踪量到位） */
  S.settled=Math.abs(S.f-S.fTgt)<0.012&&Math.abs(S.fV)<0.06&&
    Math.abs(S.low-S.lowTgt)<0.004&&Math.abs(S.up-S.upTgt)<0.004&&
    Math.abs(S.outVol-S.outTgt)<0.006&&Math.abs(S.liftedH-S.liftTgt)<0.012;
  /* MRR 同步（原地mutate·引导链触发源） */
  RS.cycles=S.cycles; RS.raiseDone=S.raiseDone; RS.pressDone=S.pressDone;
  RS.phase=S.phase; RS.liftedH=+S.liftedH.toFixed(2); RS.targetH=S.targetH;
  RS.outVol=+S.outVol.toFixed(3); RS.overFail=S.overFail;
  RS.leakOn=S.leakOn; RS.bidirOn=S.bidirOn; RS.labelsOn=S.labelsOn; RS.autoOn=S.autoOn;
  RS.idleEcho=S.idleEcho;
}
function SFX_ON(){ return window.SFX&&SFX.isOn?SFX.isOn():false; }

/* ---------- 水流粒子（零状态路径每帧现算·t 参数沿线流动＝禁跳帧瞬移） ---------- */
function pathsNow(){
  return PP.flowPaths(geom(),{lowFill:S.low,upFill:S.up,f:S.f});
}
/* R23a 27-3：两相排空同速速率单源（每帧现算·红线17·禁另立几何）——
   DRAIN_PX=PT_SPEED×outletPathLen（outlet 折线全长·=气泡平流 px/s 名义值）；
   horizLen=P[1](portX)→P[3](肘) 折线长·vertLen=P[3](肘)→P[4](spout)（flowPaths.outlet 点序单源）；
   相A速率=DRAIN_PX/horizLen·相B速率=DRAIN_PX/vertLen→前沿 px/s=气泡平流 px/s（渲染前沿行程与折线长同量级差≤2%） */
function drainRates(){
  var P=pathsNow().outlet;
  var outLen=PP.pathLen(P);
  var hLen=Math.hypot(P[2][0]-P[1][0],P[2][1]-P[1][1])+Math.hypot(P[3][0]-P[2][0],P[3][1]-P[2][1]);
  var vLen=Math.hypot(P[4][0]-P[3][0],P[4][1]-P[3][1]);
  var px=PT_SPEED*outLen;
  return {px:px,outLen:outLen,hLen:hLen,vLen:vLen,rA:px/Math.max(1e-6,hLen),rB:px/Math.max(1e-6,vLen)};
}
function stepParticles(dt){
  var G=geom(), P=PP.flowPaths(G,{lowFill:S.low,upFill:S.up,f:S.f});
  /* spawn：按活跃流强度补员 */
  function spawn(id,rate){
    if(S.pt.length>=PT_CAP)return;
    if(Math.random()<rate*dt)S.pt.push({id:id,t:0,v:PT_SPEED*(0.85+Math.random()*0.3),
      off:(Math.random()-0.5)*1.1,a:0});
  }
  if(S.phase==='raise'&&S.vB>0.5&&S.vBTgt>0.5)spawn('intake',16); /* R3d：吸水活跃=阀B开目标（位置驱动充水中） */
  if(S.phase==='press'&&S.vA>0.5&&S.low>0.02)spawn('transfer',14);
  if(S.outFlow>0.06)spawn('outlet',18);
  if(S.bidirOn&&S.phase==='press'&&S.low>0.02)spawn('backflow',10);
  for(var i=S.pt.length-1;i>=0;i--){
    var p=S.pt[i];
    p.t+=p.v*dt; p.a=Math.min(1,p.a+dt*6);
    if(p.t>=1){S.pt.splice(i,1);continue;}
    /* 越界复检（诚实断言：位置到所属路径折线距离 > 走廊半径 → viol） */
    var pos=PP.samplePath(P[p.id],p.t);
    var d=distToPoly(pos,P[p.id]);
    if(d>PP.corridorR(G,p.id))S.viol++;
  }
}
function distToPoly(pt,pts){
  var best=Infinity;
  for(var i=1;i<pts.length;i++){
    var ax=pts[i-1][0],ay=pts[i-1][1],bx=pts[i][0],by=pts[i][1];
    var dx=bx-ax,dy=by-ay,ll=dx*dx+dy*dy;
    var u=ll<1e-9?0:Math.max(0,Math.min(1,((pt.x-ax)*dx+(pt.y-ay)*dy)/ll));
    var d=Math.hypot(pt.x-(ax+dx*u),pt.y-(ay+dy*u));
    if(d<best)best=d;
  }
  return best;
}
function drawParticles(paths,e){
  var G=geom();
  ctx.save(); ctx.globalAlpha=e;
  for(var i=0;i<S.pt.length;i++){
    var p=S.pt[i], pts=paths[p.id];
    var pos=PP.samplePath(pts,p.t);
    var nx=Math.cos(pos.ang+Math.PI/2), ny=Math.sin(pos.ang+Math.PI/2);
    var r=Math.max(1.4,G.H*0.0042)*(p.id==='outlet'?0.9:1);
    var cR=PP.corridorR(G,p.id);
    var x=pos.x+nx*p.off*cR*0.5, y=pos.y+ny*p.off*cR*0.5;
    var fade=Math.min(1,Math.min(p.t,1-p.t)*6);
    ctx.fillStyle=p.id==='backflow'
      ?'rgba(220,120,90,'+(0.62*p.a*fade).toFixed(2)+')'   /* 故障回水=暖色示警 */
      :'rgba(110,175,235,'+(0.68*p.a*fade).toFixed(2)+')';
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='rgba(225,242,255,'+(0.4*p.a*fade).toFixed(2)+')';
    ctx.beginPath(); ctx.arc(x-r*0.3,y-r*0.3,r*0.38,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
}

/* ---------- 读数牌（幽灵化 rgba.45 无blur·三级色阶·pickSlot 选空位禁钉死） ---------- */
function panelWH(){ return {w:Math.max(150,Math.min(228,L.W*0.20)),h:Math.max(150,Math.min(236,L.H*0.33))}; }
function zoneRect(){
  var z=document.querySelector('.zone'); if(!z)return null;
  var zr=z.getBoundingClientRect(), cr=cv.getBoundingClientRect();
  return {x0:zr.left-cr.left,y0:zr.top-cr.top,x1:zr.right-cr.left,y1:zr.bottom-cr.top};
}
function hintRect(){
  var hint=el('egg-hint');
  if(!hint||!hint.classList.contains('on'))return null;
  var hr=hint.getBoundingClientRect(), cr=cv.getBoundingClientRect();
  return {x0:hr.left-cr.left,y0:hr.top-cr.top,x1:hr.right-cr.left,y1:hr.bottom-cr.top};
}
function apparatusRect(G){
  /* S3：包络并入压杆手柄全域扫掠（读数牌 pickSlot 避让） */
  var lvX0=G.leverPX-G.leverDH-G.leverBallR*1.4;
  var lvY0=G.leverPY-G.leverDH*Math.sin(G.leverThMax)-G.leverBallR*1.4;
  return {x0:Math.min(G.cx-G.basinW/2,G.cx-G.cylW,lvX0)-L.H*0.03,
    y0:Math.min(G.cylTop-G.neckH,PP.rodTopY(G,S.f),lvY0)-L.H*0.04,
    x1:Math.max(G.cx+G.basinW/2,G.elbowX+G.jarW)+L.H*0.03,
    y1:G.groundY+L.H*0.02};
}
/* ---------- 3-5 吸水扬程瞬态尺寸标注（井水面→泵吸水口·示意比例·样式同实验2 760mm 幽灵灰尺寸线） ---------- */
function dimScale(G){ return (G.liqY-L.H*0.055)/TARGET_MAX; } /* px/m：15m 满程可容（井水面起往上） */
function dimGeom(G){
  var sc=dimScale(G);
  return {x:G.cx+G.cylW*0.86,               /* 右侧竖直走廊：筒壁↔出水管肘之间 */
    y0:G.liqY,                              /* 下端＝井水面（水源液面） */
    y1:G.liqY-S.targetH*sc,                 /* 上端＝泵吸水口示意高度 */
    sc:sc};
}
function drawDim(G,e){
  var d=dimGeom(G), a=S.dimA*e;
  var span=Math.abs(d.y0-d.y1);
  var ah=Math.max(4,Math.min(G.H*0.012,span*0.30)), aw=ah*0.44;
  ctx.save();
  ctx.globalAlpha=0.62*a;
  ctx.strokeStyle='#64748b'; ctx.fillStyle='#475569';
  ctx.lineWidth=Math.max(1,G.H*0.0016);
  /* 延伸虚线：井水面→尺寸线 / 吸水口示意高度短横线 */
  ctx.setLineDash([4,4]);
  ctx.beginPath(); ctx.moveTo(G.portX+G.H*0.008,d.y0); ctx.lineTo(d.x-G.H*0.010,d.y0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(d.x+G.H*0.006,d.y1); ctx.lineTo(d.x+G.H*0.030,d.y1); ctx.stroke();
  ctx.setLineDash([]);
  /* 主尺寸线＋双向箭头（尖朝端点·底朝内） */
  ctx.beginPath(); ctx.moveTo(d.x,d.y0); ctx.lineTo(d.x,d.y1); ctx.stroke();
  function arrow(tipY,baseY){
    ctx.beginPath(); ctx.moveTo(d.x,tipY);
    ctx.lineTo(d.x-aw,baseY); ctx.lineTo(d.x+aw,baseY);
    ctx.closePath(); ctx.fill();
  }
  arrow(d.y0,d.y0-ah); arrow(d.y1,d.y1+ah);
  /* 数值＋端标签 */
  ctx.globalAlpha=0.92*a;
  ctx.textAlign='left'; ctx.textBaseline='middle';
  ctx.font='700 '+Math.max(11,G.H*0.019).toFixed(0)+'px sans-serif';
  ctx.fillText(S.targetH.toFixed(1)+' m',d.x+G.H*0.016,(d.y0+d.y1)/2);
  ctx.font='500 '+Math.max(9,G.H*0.0145).toFixed(0)+'px sans-serif';
  ctx.fillStyle='#64748b';
  ctx.fillText('泵吸水口（示意）',d.x+G.H*0.036,d.y1);
  ctx.fillText('井水面',d.x+G.H*0.016,d.y0+G.H*0.021);
  ctx.restore();
}
function overlapArea(a,b){
  return Math.max(0,Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0))*
         Math.max(0,Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0));
}
function pickSlotPanel(G){ /* 候选槽：左上→右上→左下(控制栏上方)→右下；取首个零相交，全相交取重叠面积最小 */
  var s=panelWH(), zr=zoneRect();
  var zoneTop=zr?zr.y0:L.H;
  var av=[apparatusRect(G)];
  if(zr)av.push(zr);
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
function stateText(){
  if(S.phase==='raise')return (S.up>0.02&&S.outFlow>0.06)?'再提·出水+进水':'提活塞·B开进水';
  if(S.phase==='press')return '压活塞·A开上移';
  return '待机·双阀关';
}
function drawPanel(G,e,dt){
  var slot=pickSlotPanel(G);
  if(S.panX===null||S.panY===null){ S.panX=slot.x; S.panY=slot.y; } /* 构造初值（非动画赋值） */
  S.panX+=(slot.x-S.panX)*Math.min(1,dt*PANEL_TRACK);
  S.panY+=(slot.y-S.panY)*Math.min(1,dt*PANEL_TRACK);
  var x=S.panX,y=S.panY,w=slot.w,h=slot.h;
  ctx.save();
  ctx.globalAlpha=e;
  PP.roundRect(ctx,x,y,w,h,L.H*0.022);
  ctx.fillStyle='rgba(255,255,255,0.45)'; ctx.fill();
  var pad=w*0.09;
  ctx.textAlign='left'; ctx.textBaseline='alphabetic';
  ctx.font='600 '+(L.H*0.0165).toFixed(0)+'px sans-serif';
  ctx.fillStyle='rgba(100,116,139,0.92)';
  ctx.fillText('实时读数 · 四联',x+pad,y+h*0.10);
  var rows=[
    {lab:'目标高度',val:S.targetH.toFixed(1),unit:'m',col:'#2563eb'},
    {lab:'已提升高度',val:S.liftedH.toFixed(1),unit:'m',col:'#dc2626'},
    {lab:'当前态',val:stateText(),unit:'',col:'#0e7490'},
    {lab:'出水量',val:S.outVol.toFixed(2),unit:'L',col:'#ea580c'}
  ];
  var rowH=(h*0.72)/rows.length;
  for(var i=0;i<rows.length;i++){
    var ry=y+h*0.155+rowH*i;
    ctx.font='500 '+(L.H*0.0145).toFixed(0)+'px sans-serif';
    ctx.fillStyle='rgba(120,134,150,0.95)';
    ctx.fillText(rows[i].lab,x+pad,ry+rowH*0.34);
    var vSize=(i===2)?L.H*0.0175:L.H*0.0215;    /* 状态行文本较长·字号略降 */
    ctx.font='700 '+vSize.toFixed(0)+'px sans-serif';
    ctx.fillStyle=rows[i].col;
    ctx.fillText(rows[i].val,x+pad,ry+rowH*0.80);
    if(rows[i].unit){
      var vw=ctx.measureText(rows[i].val).width;
      ctx.font='500 '+(L.H*0.0135).toFixed(0)+'px sans-serif';
      ctx.fillStyle='rgba(120,134,150,0.95)';
      ctx.fillText(rows[i].unit,x+pad+vw+4,ry+rowH*0.80);
    }
  }
  ctx.font='400 '+(L.H*0.0128).toFixed(0)+'px sans-serif';
  ctx.fillStyle='rgba(130,144,160,0.95)';
  ctx.fillText('上限 p₀/ρg≈'+H_CAP.toFixed(1)+'m',x+pad,y+h*0.955);
  ctx.restore();
}

/* ---------- 渲染（亮底：工作间木桌＋暖灰墙·块3 底色律） ---------- */
function easeOut(u){ return 1-Math.pow(1-u,3); }
function render(dt){
  var G=geom();
  ctx.setTransform(L.dpr,0,0,L.dpr,0,0);
  ctx.clearRect(0,0,L.W,L.H);
  /* 暖灰墙 */
  var wg=ctx.createLinearGradient(0,0,0,G.deskY);
  wg.addColorStop(0,'#e7e1d7'); wg.addColorStop(1,'#f0ebe2');
  ctx.fillStyle=wg; ctx.fillRect(0,0,L.W,G.deskY);
  /* 墙脚线 */
  ctx.strokeStyle='rgba(150,138,120,0.35)'; ctx.lineWidth=Math.max(1,L.H*0.004);
  ctx.beginPath(); ctx.moveTo(0,G.deskY-L.H*0.012); ctx.lineTo(L.W,G.deskY-L.H*0.012); ctx.stroke();
  /* 工作间木桌（木纹横板·wood 色系） */
  var dg=ctx.createLinearGradient(0,G.deskY,0,L.H);
  dg.addColorStop(0,'#c89b5f'); dg.addColorStop(0.12,'#d9b379'); dg.addColorStop(1,'#b98d55');
  ctx.fillStyle=dg; ctx.fillRect(0,G.deskY,L.W,L.H-G.deskY);
  ctx.strokeStyle='rgba(140,100,55,0.30)'; ctx.lineWidth=1;
  for(var k=1;k<=4;k++){
    var gy=G.deskY+(L.H-G.deskY)*k/5;
    ctx.beginPath(); ctx.moveTo(0,gy); ctx.lineTo(L.W,gy); ctx.stroke();
  }
  ctx.strokeStyle='rgba(160,120,70,0.55)'; ctx.lineWidth=Math.max(1,L.H*0.005);
  ctx.beginPath(); ctx.moveTo(0,G.deskY+0.5); ctx.lineTo(L.W,G.deskY+0.5); ctx.stroke();
  /* 飞入偏移（600ms·泵体自上/盆杯自下·锁输入期间纯视觉） */
  var e=easeOut(Math.min(1,S.flyT/FLY_T));
  var dyUp=(1-e)*-L.H*0.14, dyDn=(1-e)*L.H*0.12;
  /* 支点压杆（3-2·后层：杆身中段从木支架左立柱之后穿过＝深度关系自然） */
  ctx.save();
  ctx.translate(0,dyUp*0.5);
  PP.drawLever(ctx,G,{f:S.f,th:leverThNow(G),t:S.t,alpha:e});
  ctx.restore();
  /* 盆/杯/支架层（自下飞入）：drawPump 内部整体一次画·这里用整体 alpha+泵体微偏 */
  ctx.save();
  ctx.translate(0,dyDn*0.35);
  PP.drawPump(ctx,G,{
    f:S.f,valveA:S.vA,valveB:S.vB,lowFill:S.low,upFill:S.up,
    jarFill:S.jar,outFlow:S.outFlow,portOpen:S.portOpen,pipeV:S.pipeV,horizV:S.horizV,pipeFlow:S.pipeFlow,leakOn:S.leakOn,bidirOn:S.bidirOn,intakeCol:S.intakeCol,
    label:S.labelsOn?{on:true,idx:S.labelIdx,hot:S.labelHot>=0?S.labelHot:null}:null,
    t:S.t,alpha:e
  });
  ctx.restore();
  /* 水流粒子（叠在剖面上层·半透前壁下可见） */
  drawParticles(pathsNow(),e);
  /* 3-5 扬程瞬态尺寸标注（仅拖滑杆期间+淡出尾·幽灵灰） */
  if(S.dimA>0.012)drawDim(G,e);
  /* 四联读数牌（最后绘制） */
  drawPanel(G,e,dt);
  /* 拖拽光标提示（手柄命中区微光环） */
  if(S.drag&&S.drag.kind==='piston'){
    ctx.save(); ctx.globalAlpha=0.35*e;
    ctx.strokeStyle='#d97706'; ctx.lineWidth=Math.max(1.5,L.H*0.003);
    ctx.beginPath(); ctx.arc(G.cx,PP.rodTopY(G,S.f)-L.H*0.012,L.H*0.030,0,Math.PI*2); ctx.stroke();
    ctx.restore();
  }
  if(S.drag&&S.drag.kind==='lever'){
    var El=PP.leverEnd(G,leverThNow(G));
    ctx.save(); ctx.globalAlpha=0.35*e;
    ctx.strokeStyle='#d97706'; ctx.lineWidth=Math.max(1.5,L.H*0.003);
    ctx.beginPath(); ctx.arc(El.handle.x,El.handle.y,G.leverBallR*1.9,0,Math.PI*2); ctx.stroke();
    ctx.restore();
  }
}

/* ---------- 主循环 ---------- */
var lastT=0,booted=false;
var SUB_DT=1/120;
function frame(ts){
  var dt=Math.min(0.05,(ts-lastT)/1000||0.016); lastT=ts;
  var n=Math.min(8,Math.ceil(dt/SUB_DT)), sub=dt/n;
  for(var i=0;i<n;i++) stepSim(sub);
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
function hitHandle(p,G){ /* 手柄握把命中（拖柄） */
  var hy=PP.rodTopY(G,S.f)-G.H*0.010;
  return Math.hypot(p.x-G.cx,p.y-hy)<Math.max(G.cylW*0.55,G.H*0.032);
}
function hitRod(p,G){ /* 杆身命中（筒顶以上段） */
  var rt=PP.rodTopY(G,S.f);
  return Math.abs(p.x-G.cx)<Math.max(G.cylW*0.14,G.H*0.012)&&p.y>rt-G.H*0.02&&p.y<G.cylTop;
}
function leverThNow(G){ /* 当前绘制杆角：拖动中=指针驱动角 / 平时=由活塞 f 导出（跟随一致） */
  return (S.drag&&S.drag.kind==='lever')?S.drag.th:PP.thetaOfF(G,S.f);
}
function hitLeverHandle(p,G){ /* 3-2 压杆手柄球命中（宽触屏半径） */
  var E=PP.leverEnd(G,leverThNow(G));
  return Math.hypot(p.x-E.handle.x,p.y-E.handle.y)<Math.max(G.leverBallR*2.0,G.H*0.038);
}
function partHot(p,G){ /* 标注层 hover 命中部件序号（-1=无） */
  if(!S.labelsOn)return -1;
  var parts=PP.partRects(G,S.f);
  for(var i=parts.length-1;i>=0;i--){ /* 倒序：具体件(阀B/出水管)优先于圆筒全包矩形 */
    var r=parts[i];
    if(p.x>=r.x0&&p.x<=r.x1&&p.y>=r.y0&&p.y<=r.y1)return i;
  }
  return -1;
}
cv.addEventListener('pointerdown',function(ev){
  if(S.locked)return;
  var p=evPos(ev), G=geom();
  try{ cv.setPointerCapture(ev.pointerId); }catch(_){}
  S.pdown={x:p.x,y:p.y,moved:false};
  if(hitLeverHandle(p,G)){                                /* 3-2 压杆优先（新主驱动） */
    S.drag={kind:'lever',th:leverThNow(G)};
    if(S.autoOn)toggleAuto();                             /* 拖动接管＝退出自动演示 */
    if(window.playPick)playPick();
  }else if(hitHandle(p,G)||hitRod(p,G)){
    S.drag={kind:'piston',y0:p.y,f0:S.f};
    if(S.autoOn)toggleAuto();               /* 拖动接管＝退出自动演示 */
    if(window.playPick)playPick();
  }else{
    var h=partHot(p,G);
    if(h>=0){ S.labelIdx=h; S.labelT=0; if(window.playPick)playPick(); }
  }
});
cv.addEventListener('pointermove',function(ev){
  var p=evPos(ev), G=geom();
  if(S.pdown&&Math.hypot(p.x-S.pdown.x,p.y-S.pdown.y)>4)S.pdown.moved=true;
  if(S.drag&&S.drag.kind==='lever'&&!S.locked){
    /* 杆角=指针相对支点方位（手柄侧向左：θ>0=下压）·限幅±θmax·f=杆角×臂比反相映射 */
    var th=Math.atan2(p.y-G.leverPY,G.leverPX-p.x);
    th=Math.max(-G.leverThMax,Math.min(G.leverThMax,th));
    S.drag.th=th;
    S.fTgt=PP.fOfLever(G,th);               /* 停手即停：松手后 fTgt 冻结·弹簧自然停稳·零残余冲程 */
    S.over=0;
    if(window.playTick&&SFX_ON()){ if(S.t-S.tickT>0.08){S.tickT=S.t;playTick();} }
    return;
  }
  if(S.drag&&S.drag.kind==='piston'&&!S.locked){
    var stroke=G.strokeTop-G.strokeBot;
    var fT=S.drag.f0+(S.drag.y0-p.y)/stroke;  /* 上拖=提 */
    S.fTgt=Math.max(0,Math.min(1,fT));
    if(window.playTick&&SFX_ON()){ if(S.t-S.tickT>0.08){S.tickT=S.t;playTick();} }
    return;
  }
  /* 标注层 hover 高亮（无拖拽时） */
  if(!S.drag&&S.labelsOn){
    var h=partHot(p,G);
    if(h!==S.labelHot){ S.labelHot=h; S.labelT=0; }
  }
});
function endDrag(){
  if(S.drag&&S.pdown&&S.pdown.moved&&window.playDrop)playDrop();
  S.drag=null; S.pdown=null;
}
cv.addEventListener('pointerup',endDrag);
cv.addEventListener('pointercancel',endDrag);
cv.addEventListener('pointerleave',function(){ S.labelHot=-1; });

/* ---------- 控制栏 ---------- */
function el(id){ return document.getElementById(id); }
function syncUi(){
  var ra=el('rng-target');
  if(ra&&parseFloat(ra.value)!==S.targetH)ra.value=String(S.targetH);
  var rt=el('ro-target');
  if(rt)rt.textContent=S.targetH.toFixed(1);
  var ba=el('btn-auto');
  if(ba){ ba.classList.toggle('on',S.autoOn); ba.textContent=S.autoOn?'停止演示':'自动演示'; }
  var fl=el('btn-fault-leak');
  if(fl)fl.classList.toggle('on',S.leakOn);
  var fb=el('btn-fault-bidir');
  if(fb)fb.classList.toggle('on',S.bidirOn);
  var lb=el('btn-labels');
  if(lb)lb.classList.toggle('on',S.labelsOn);
}
function manualStroke(tgt){ /* 手动驱动一个行程（R3d 6-4：提/压两钮已删·__exp 契约成员保留供探针/调试） */
  if(S.autoOn)toggleAuto();
  S.fTgt=tgt;
  S.over=0;
  if(SFX_ON()&&window.playClick)playClick();
  syncUi();
}
function toggleAuto(){ /* 自动演示钮：慢速连续循环 */
  S.autoOn=!S.autoOn;
  S.autoT=0;
  if(S.autoOn&&Math.abs(S.f-S.fTgt)<0.03)S.fTgt=S.fTgt<0.5?1:0; /* 立即起步 */
  if(SFX_ON()&&window.playClick)playClick();
  syncUi();
}
function toggleFault(k){ /* 故障开关组：各自可开关可复位 */
  if(k==='leak')S.leakOn=!S.leakOn; else S.bidirOn=!S.bidirOn;
  if(SFX_ON()&&window.playValveFlap)playValveFlap(k==='leak'?S.leakOn:S.bidirOn);
  syncUi();
}
function toggleLabels(){ /* E3-P4 部件标注层 */
  S.labelsOn=!S.labelsOn;
  S.labelIdx=0; S.labelHot=-1; S.labelT=0;
  if(SFX_ON()&&window.playClick)playClick();
  syncUi();
}
var bindClick=function(id,fn){ var e2=el(id); if(e2)e2.addEventListener('click',fn); };
bindClick('btn-auto',toggleAuto);
bindClick('btn-fault-leak',function(){toggleFault('leak');});
bindClick('btn-fault-bidir',function(){toggleFault('bidir');});
bindClick('btn-labels',toggleLabels);
bindClick('btn-reset',function(){ if(SFX_ON()&&window.playClick)playClick(); resetAll(); });
bindClick('btn-full',function(){ /* R4d 8-9：全屏 toggle（s1 R4b·s2 R4c 同款·含 webkit 前缀兜底） */
  if(SFX_ON()&&window.playClick)playClick();
  var elF=document.documentElement;
  var cur=document.fullscreenElement||document.webkitFullscreenElement;
  if(cur){
    var ex=document.exitFullscreen||document.webkitExitFullscreen;
    if(ex){ try{ var pe=ex.call(document); if(pe&&pe.catch)pe.catch(function(err){console.warn('[C9S3] 退出全屏失败:',err&&err.message);}); }catch(err){ console.warn('[C9S3] 退出全屏失败:',err.message); } }
    return;
  }
  var req=elF.requestFullscreen||elF.webkitRequestFullscreen;
  if(req){ try{ var pr=req.call(elF); if(pr&&pr.catch)pr.catch(function(err){console.warn('[C9S3] 全屏失败:',err&&err.message);}); }catch(err){ console.warn('[C9S3] 全屏失败:',err.message); } }
});
function syncFullBtn(){ /* R4d 8-9：fullscreenchange → 文案「全屏」⇋「退出全屏」 */
  var b=el('btn-full'); if(!b) return;
  var on=!!(document.fullscreenElement||document.webkitFullscreenElement);
  var txt=on?'退出全屏':'全屏';
  if(b.textContent!==txt) b.textContent=txt; /* R19b-T1(23-1尾)：b.title 同步写点撤（title 全撤·文案即无障碍名·s1/s2 R19a 同款） */
}
var rg=el('rng-target');
var dimTimer=null;                                     /* 3-5 松手判定的输入去抖计时器（一次性·非动画循环） */
if(rg)rg.addEventListener('input',function(){ /* E3-P2 目标高度滑杆 0→15m */
  S.targetH=Math.max(0,Math.min(TARGET_MAX,parseFloat(this.value)||0));
  S.dimTgt=1;                                          /* 拖动期间扬程标注即亮 */
  if(dimTimer)clearTimeout(dimTimer);
  dimTimer=setTimeout(function(){ S.dimTgt=0; },150);  /* 松手→淡出启动（~1s 淡尽·DIM_TRACK） */
  if(SFX_ON()&&window.playTick){ if(S.t-S.tickT>0.055){S.tickT=S.t;playTick();} }
  syncUi();
});

/* ---------- 重置（全量回初始单源） ---------- */
function resetAll(){
  S.f=0; S.fV=0; S.fTgt=0;               /* 构造初值（非动画赋值）：活塞回底停位 */
  S.phase='hold';
  S.autoOn=false; S.autoT=0;
  S.vA=0; S.vATgt=0; S.vB=0; S.vBTgt=0;
  S.low=0; S.lowTgt=0; S.up=0; S.upTgt=0;
  S.lowV=0; S.upV=0; S.portOpen=false;   /* R3d 下腔体积单源/R4d 上腔体积单源/到口判据回初始 */
  S.jar=0; S.outVol=0; S.outTgt=0; S.basinRet=0;
  S.outFlow=0; S.drained=0;
  S.targetH=TARGET_DEF; S.liftedH=0; S.liftTgt=0;
  S.cycles=0; S.raiseDone=0; S.pressDone=0;
  S.overFail=false; S.overFired=false;
  S.leakOn=false; S.bidirOn=false;
  S.labelsOn=false; S.labelIdx=0; S.labelHot=-1; S.labelT=0;
  S.drag=null; S.pdown=null;
  S.idleT=0; S.echoArm=false; S.idleEcho=0;
  S.idleDrainStage=0; S.pipeV=1; S.horizV=1; S.pipeDrainPhase=0; S.pipeFlow=0; S.intakeCol=1; S.qDrained=0;  /* R19b 23-4→R20a 24-1：排空链状态回初始（横竖两段满存=基线渲染态） */
  S.dimA=0; S.dimTgt=0;
  S.panX=null; S.panY=null;              /* 读数牌回构造初值（下一帧 pickSlot 直设·非动画跳变） */
  S.over=0; S.overMax=0; S.errPrev=0; S.settled=true; S.atEndPrev=true;
  S.pt.length=0; S.viol=0;
  var hint=el('egg-hint'); if(hint)hint.classList.remove('on');
  syncUi();
}

/* ---------- resize（红线17：全量重算） ---------- */
function onResize(){ layout(); }
window.addEventListener('resize',onResize);
document.addEventListener('fullscreenchange',function(){syncFullBtn();setTimeout(onResize,120);}); /* R4d 8-9 */
document.addEventListener('webkitfullscreenchange',function(){syncFullBtn();setTimeout(onResize,120);});

/* ---------- 初始化 ---------- */
layout();
resetAll();
requestAnimationFrame(frame);

/* ---------- 探针/调试暴露（?probe=1|debug=1 且顶层窗口） ---------- */
if(/[?&](probe|debug)=1/.test(location.search)&&window.self===window.top){
  window.__exp={ step:stepSim, reset:resetAll, state:S, layout:L, geom:geom,
    manualStroke:manualStroke, toggleAuto:toggleAuto };
  window.__probe={
    stamp:function(){return STAMP;},
    state:function(){return {locked:S.locked,phase:S.phase,f:+S.f.toFixed(4),fTgt:+S.fTgt.toFixed(3),
      valveA:+S.vA.toFixed(3),valveB:+S.vB.toFixed(3),
      lowFill:+S.low.toFixed(4),upFill:+S.up.toFixed(4),
      liftedH:+S.liftedH.toFixed(3),liftTgt:+S.liftTgt.toFixed(3),targetH:S.targetH,
      outVol:+S.outVol.toFixed(4),basinRet:+S.basinRet.toFixed(4),jarFill:+S.jar.toFixed(3),
      cycles:S.cycles,raiseDone:S.raiseDone,pressDone:S.pressDone,
      autoOn:S.autoOn,leakOn:S.leakOn,bidirOn:S.bidirOn,
      labelsOn:S.labelsOn,labelIdx:S.labelIdx,labelHot:S.labelHot,
      overFail:S.overFail,settled:S.settled,outFlow:+S.outFlow.toFixed(3)};},
    panel:function(){var G=geom();return {tgtH:S.targetH,liftedH:+S.liftedH.toFixed(2),
      stateText:stateText(),outVol:+S.outVol.toFixed(3),
      x:S.panX===null?null:+S.panX.toFixed(1),y:S.panY===null?null:+S.panY.toFixed(1),
      w:panelWH().w,h:panelWH().h,appRect:apparatusRect(G)};},
    overshoots:function(){return S.overMax;},
    resetOver:function(){S.overMax=0;S.over=0;},
    violCount:function(){return S.viol;},
    particles:function(){return {n:S.pt.length,ids:S.pt.map(function(p){return p.id;})};},
    parts:function(){return PP.partRects(geom(),S.f).map(function(r){
      return {id:r.id,name:r.name,x0:+r.x0.toFixed(1),y0:+r.y0.toFixed(1),x1:+r.x1.toFixed(1),y1:+r.y1.toFixed(1)};});},
    handleXY:function(){var G=geom();return {x:G.cx,y:PP.rodTopY(G,S.f)-G.H*0.010};},
    hCap:function(){return +H_CAP.toFixed(3);},
    /* ---- S3 v4 追加（既有成员签名零改）：压杆/扬程标注/出水口接口 取证面 ---- */
    lever:function(){var G=geom();var th=leverThNow(G);var E=PP.leverEnd(G,th);
      return {thDeg:+(th*180/Math.PI).toFixed(2),thMaxDeg:+(G.leverThMax*180/Math.PI).toFixed(2),
        handleX:+E.handle.x.toFixed(1),handleY:+E.handle.y.toFixed(1),
        pivotX:+E.px.toFixed(1),pivotY:+E.py.toFixed(1),
        rodEndX:+E.rod.x.toFixed(1),rodEndY:+E.rod.y.toFixed(1)};},
    leverPoints:function(thTo){var G=geom();var th=leverThNow(G);
      var a=PP.leverEnd(G,th).handle, b=PP.leverEnd(G,Math.max(-G.leverThMax,Math.min(G.leverThMax,thTo))).handle;
      return {from:{x:a.x,y:a.y},to:{x:b.x,y:b.y}};},
    dim:function(){var G=geom();var d=dimGeom(G);
      return {visible:S.dimA>0.5,alpha:+S.dimA.toFixed(3),lenM:+S.targetH.toFixed(2),
        pxLen:+Math.abs(d.y0-d.y1).toFixed(1),scalePxPerM:+d.sc.toFixed(2),
        x:+d.x.toFixed(1),y0:+d.y0.toFixed(1),y1:+d.y1.toFixed(1)};},
    outletSeam:function(){var G=geom();
      var tubeL=G.portX;                         /* 管体左端=筒外壁（R22a 26-1 一体口·drawOutlet fusionPath 同值·零进内腔） */
      var openY0=G.portY-(G.outR-0.15*G.outR), openY1=G.portY+(G.outR-0.15*G.outR);
      var portY0=G.portY-G.outR, portY1=G.portY+G.outR;
      return {yOverlap:+(Math.min(openY1,portY1)-Math.max(openY0,portY0)).toFixed(2),
        seamPx:+(tubeL-G.portX).toFixed(2),      /* 接缝＝管体左端与筒外壁错位（构造恒0＝齐平融合·零接缝） */
        tubeLeftX:+tubeL.toFixed(1),portX:+G.portX.toFixed(1),portY:+G.portY.toFixed(1)};},
    outletPath:function(){return PP.flowPaths(geom(),{lowFill:S.low,upFill:S.up,f:S.f}).outlet;},
    /* ---- R3d 追加只读取证面（既有成员签名零改）：低腔几何耦合/到口判据/出水口等径 ---- */
    lowGeom:function(){var G0=geom();var s=G0.strokeBot-G0.strokeTop;
      var headY=PP.pistonHeadY(G0,S.f),headBot=headY+G0.headH;
      var hc=Math.max(1e-6,(G0.seatY-headBot)/s);
      var lowTopY=G0.seatY-S.low*hc*s;                 /* 下腔水面 y（flowPaths/drawPump lowTop 同源） */
      return {lowFrac:+S.low.toFixed(4),lowV:+S.lowV.toFixed(4),
        gapPx:+Math.max(0,headBot-lowTopY).toFixed(2), /* 活塞底↔水面间隙（press 相钉死判据） */
        deadPx:+(G0.seatY-G0.headH-G0.strokeBot).toFixed(2), /* 下止点余隙体积（几何常量·间隙容差基准） */
        headBotY:+headBot.toFixed(1),lowTopY:+lowTopY.toFixed(1),hc:+hc.toFixed(4)};},
    upLevel:function(){var G0=geom();var headY=PP.pistonHeadY(G0,S.f);
      var s=G0.strokeBot-G0.strokeTop;
      var upLvlY=headY-S.upV*s;                       /* R4d 8-13：水面坐活塞头（体积单源 upV 直算·与渲染 upFill 换算同源） */
      return {upLvlY:+upLvlY.toFixed(1),portY:+G0.portY.toFixed(1),
        reached:upLvlY<=G0.portY,upFill:+S.up.toFixed(4),portOpen:S.portOpen};},
    /* ---- R4d 8-13 追加只读取证面（既有成员签名零改·禁写钩子）：上腔「水坐活塞头」体积单源 ---- */
    upVolInfo:function(){var G0=geom();var s=G0.strokeBot-G0.strokeTop;
      var headY=PP.pistonHeadY(G0,S.f);
      var upLvlY=headY-S.upV*s;
      return {upV:+S.upV.toFixed(4),upLvlY:+upLvlY.toFixed(2),headY:+headY.toFixed(2),
        portY:+G0.portY.toFixed(2),capNow:+((headY-G0.innerTop)/s).toFixed(4),
        portOpen:S.portOpen,leakRate:LEAK_BACK,phase:S.phase};},
    outletInfo:function(){var G0=geom();var r=G0.outR;
      var openHalf=r-0.15*r;                           /* 开口同高对齐口径（outletSeam 同源·L722-726） */
      return {portY:+G0.portY.toFixed(1),innerTop:+G0.innerTop.toFixed(1),
        strokeTop:+G0.strokeTop.toFixed(1),cylH:+G0.cylH.toFixed(1),
        yOverlap:+(Math.min(G0.portY+openHalf,G0.portY+r)-Math.max(G0.portY-openHalf,G0.portY-r)).toFixed(2),
        inUpper:G0.portY>G0.innerTop&&G0.portY<G0.strokeTop};},
    connGeom:function(){var G0=geom();var r=G0.outR;   /* drawOutlet 连接段几何（26-1 一体口：等径直边左端=portX 同式导出·领圈不改管腔径） */
      return {tubeLeftX:+G0.portX.toFixed(1),portX:+G0.portX.toFixed(1),outR:+r.toFixed(2),
        topYL:+(G0.portY-r).toFixed(2),botYL:+(G0.portY+r).toFixed(2),   /* 管体左端(portX)管外壁顶/底 y（直边） */
        topYP:+(G0.portY-r).toFixed(2),botYP:+(G0.portY+r).toFixed(2),   /* 同值→等径无锥度 */
        bandY0:+(G0.portY-r).toFixed(2),bandY1:+(G0.portY+r).toFixed(2)};}, /* 壁孔开口=全径高2r＝开口同高（锁⑧·drawPump 壁孔块同值） */
    /* ---- R19b 23-4→R20a 24-1 追加只读取证面（既有成员 append-only·leakPipe 退役随 LEAK_PIPE 常量删=夹具适配记报告）：闲置排空链＋两相并行快排 ---- */
    idleDrain:function(){var G0=geom();var r=G0.outR;
      var restTop=G0.portY+r*0.6;                        /* 静置存水柱顶（drawOutlet restTop 同式·单源几何导出） */
      var topY=restTop+(1-S.pipeV)*(G0.spoutY-restTop);  /* 竖段水柱顶 y（drawOutlet wTop 非 wet 分支同式） */
      var tubeL=G0.portX;                              /* 管体左端=筒外壁（drawOutlet fusionPath 同式·26-1） */
      var xHW=G0.portX-G0.wall;                        /* 横水左端锚=筒内壁（drawOutlet iR 同式·26-1） */
      var hx=G0.elbowX-S.horizV*(G0.elbowX-xHW);       /* 横管存水左缘 x（drawOutlet 非 wet 分支同式·朝弯头退） */
      /* R21a 取证面（单源式与 stepSim 同式重导·禁另立公式） */
      var strokeLen=G0.strokeBot-G0.strokeTop, headY=PP.pistonHeadY(G0,S.f);
      var upLvlY=headY-S.upV*strokeLen, lowLvlY=G0.seatY-S.lowV*strokeLen;
      var visLvlY=(S.upV>0.004)?upLvlY:lowLvlY;
      var intakeTopY=Math.max(G0.cylBot,PP.suctionColTopY(G0,S.intakeCol));
      var drr=drainRates();                              /* R23a 27-3 取证面（drainRates 单源同式·禁另立公式）：drainA/drainB 键保留·值改每帧现算同速率（PIPE_DRAIN_A/B 常量退役＝夹具适配记报告） */
      return {stage:S.idleDrainStage,pd:S.pipeDrainPhase,upV:+S.upV.toFixed(4),lowV:+S.lowV.toFixed(4),
        pipeV:+S.pipeV.toFixed(4),horizV:+S.horizV.toFixed(4),horizX:+hx.toFixed(2),
        elbowX:+G0.elbowX.toFixed(2),tubeLeftX:+tubeL.toFixed(2),portOpen:S.portOpen,
        pipeFlow:+S.pipeFlow.toFixed(3),idleT:+S.idleT.toFixed(2),
        topY:+topY.toFixed(2),restTopY:+restTop.toFixed(2),spoutY:+G0.spoutY.toFixed(2),
        leakBack:LEAK_BACK,leakLow:LEAK_LOW,drainA:+drr.rA.toFixed(4),drainB:+drr.rB.toFixed(4),phase:S.phase,
        drainPx:+drr.px.toFixed(1),outletLen:+drr.outLen.toFixed(1),horizLen:+drr.hLen.toFixed(1),vertLen:+drr.vLen.toFixed(1),
        /* ---- R21a 25-2/25-3a/25-3b 追加只读取证面（既有成员 append-only）：进水管齐平段＋可见液面触发＋漫口限流动力学 ---- */
        upLvlY:+upLvlY.toFixed(2),lowLvlY:+lowLvlY.toFixed(2),visLvlY:+visLvlY.toFixed(2),
        portY:+G0.portY.toFixed(2),headY:+headY.toFixed(2),strokeLen:+strokeLen.toFixed(2),
        intakeCol:+S.intakeCol.toFixed(4),intakeTopY:+intakeTopY.toFixed(2),liqY:+G0.liqY.toFixed(2),cylBot:+G0.cylBot.toFixed(2),
        leakIntake:LEAK_INTAKE,intakeFill:INTAKE_FILL,kOut:K_OUT,mmPx:+Math.max(1e-6,dimScale(G0)).toFixed(3),
        qDrained:+S.qDrained.toFixed(4)};},
    /* R23a 27-3 append-only：出水口气泡平流 px/s 取证面——活 outlet 粒子均 v×outletPathLen（drainRates 单源同式·禁另立公式）；
       n=0=当下无 outlet 粒子（闲置排空相不 spawn·操作出水期实测气泡速供案39 前沿速/气泡速比值） */
    outletPtPx:function(){
      var Ln=drainRates().outLen, n=0, sum=0;
      for(var i=0;i<S.pt.length;i++)if(S.pt[i].id==='outlet'){sum+=S.pt[i].v;n++;}
      return {n:n,avgPxS:n>0?+(sum/n*Ln).toFixed(1):0,drainPx:+(PT_SPEED*Ln).toFixed(1)};
    },
    /* 真pointer夹具：活塞拖到目标分数（分段move·调用侧换算rect） */
    dragPoints:function(fTo){var G=geom();
      var y0=PP.rodTopY(G,S.f)-G.H*0.010;
      var y1=y0-(PP.pistonHeadY(G,fTo)-PP.pistonHeadY(G,S.f));
      return {from:{x:G.cx,y:y0},to:{x:G.cx,y:y1}};}
  };
}
})();
