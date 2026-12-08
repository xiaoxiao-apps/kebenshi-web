/* ============================================================
 * exp-motion-core.js — C8 场景1「运动与惯性实验室」核心（D1＋D2＋D6＋D7＋D8＋D9＋D10＋D11＋D12＋D13＋D14＋D15＋D16＋D17＋D18＋D20＋D21·2026-11-26）
 * 基线＝a7680ce。设计书 v19（11-26 10:24冻结）＋变更单轮16六项权威；样板间＝c7_s1 exp-road/exp-bench。
 * D66 轮61（蔡总12-07 23:08 两条逐字反馈＋23:26 裁决＋23:29「开工就按照你自己的安排来就行」·基线1a6202d）：删顶点空等（连续回落）＋修「非拉动场景滑动摩擦＝最大静摩擦」显示回归。**无文案变更＝无新配音·guide-data.js 零碰·引擎（_lib）零碰·物理常量除 PEAK_T 零改。**
 *   蔡总原话①23:08：「这次确实有回落的效果了，但是回落的有一点点慢。应该是到达最大静摩擦的时候，立刻就开始回落了，而不是到达最大静摩擦的时候，等了大概一秒才开始回落。」
 *   蔡总原话②23:08：「抛开这个水平测力计拉小车的这种情况，其他的无论踩油门还是车从坡顶往下滑的时候，滑动摩擦力怎么跟最大静摩擦力相等呢，这是不对的吧。应该要略小于最大静摩擦力才对呀。」
 *   蔡总裁决23:26（唯一验收判据·禁扩大解释）：「我指的就是 0.8 秒的空等。……我只要要求的效果就是，当拉力达到最大静摩擦力的时候，开始回落，回落到略小一点的滑动摩擦力数值就可以了。不要，当达到最大静摩擦力的时候，还得等一下才回落。**因为这本来就应该是一个连续的过程。**」⇒ PULL_FALL_T=0.4 不动（回落时长本身蔡总未嫌短），只删 0.8s 空等。
 *   主会话真pointer实测证据（坡0/挂钩教学μ0.30·fmax=4.41·μ_k·N=4.009）：
 *     顶点空等＝tFallStart 2334ms − tTgtPeak 1519ms ＝ **815ms** ⇒ 唯一来源 PEAK_T=0.8（D65轮60项②主会话自加「顶点停留加长」·非蔡总要求）。
 *     非拉动场景比值 A_throttle f/fmax＝**1.0000**、B_slope f/fmax＝**1.0000**（应＝1/K_STATIC＝0.9091）；物理积分正确（μ_k=0.04545=0.05/1.1），错的只在显示层；力图摩擦箭 fkin=μ_k·N（正确）与面板（μ_s·N·错）同屏矛盾＝**8.02 vs 8.82**。
 *   三真因（钉死·禁再改判）：
 *     真因1 顶点空等＝PEAK_T=0.8 ⇒ 项①归零（peakT 字段＋递减行＋13处清零点全保留＝append-only 恒0 no-op）。
 *     真因2 显示层双重平滑＝updateDisp 锁目标条件挂在 pullPeakActive()；PEAK_T→0 后若不换锁条件，升力期退回 τ=0.14s 指数平滑⇒稳态滞后＝rate×τ＝(2.205/1.2)×0.14＝0.2573N（实测 0.2448N）⇒显示峰值永远到不了 fmax ⇒ 项④新增单源谓词 pullSeqActive()＝active∧pulling 全程锁目标。
 *     真因3 非拉动场景 f===fmax（D65 回归）＝pullMuEff 第二分支缺「拉动语境」守卫，fallT=0 有二义（「回落窗刚开始」／「从未拉动过」）⇒ 项②新增 pullFallActive()＝pullBrkLatch∧pulling∧fallT<PULL_FALL_T，**pullBrkLatch 清零点与全部 fallT=0 清零点逐行对齐（漏一处＝整单作废）**。
 *   五项变更：项①PEAK_T 0.8→0；项②pullFallActive()＋pullMuEff 重写＋闩清零对齐（15处 pullBrkLatch=false·含声明1＋resetRun1＋pull静持1＋非pull静持1＋新增11）；项③三处摩擦表达式统一吃 pullMuEff（fkin 改单源·**物理积分 sgP/sv 两支逐字零改**）；项④pullSeqActive()＋updateDisp 锁＋pullDispClamp 改无条件 min；项⑤探针 case75/76/77＋D65b 适配＋附录A 三处探针缺陷修复（目标95 case allOk）。
 *   ⚠️项④偏差（报告须显著写明）：任务书给的 `pullDispClamp(v,fmaxP){return Math.min(v,fmaxP);}` 只在 θ=0 成立。坡道逆重力拉动时静持支与运动支合法超过 fmaxP——case14（deg45·θ≈11.47°·μ_eff0.40·m1.5）：N=14.407、fmaxP=5.763、μ_k·N=5.239、mg·sinθ=2.921、fUp=8.160 ⇒ 裸 min 会把表针永久钉在 5.763，坡道读数差 2mg·sinθ 恒等式被吃掉（diff 3.445 vs 期望 5.842·误差41%）＝D18轮13#1 已验收行为回归（红线7）。**故实现为「无条件 min（不再依赖 peakT·满足任务书『改无条件』与 grep 门禁）＋坡道感知天花板 fmaxP+|m·g·sinθ|」**：θ=0 ⇒ 天花板精确退化为 fmaxP（蔡总15:21 与快甩过冲夹持零改），三处调用点逐字零改。
 * D63 轮58（蔡总12-07 11:10逐字反馈＋11:50「可以，开工」认可主会话方案 PEAK_T=0.25s＋峰值窗内滚值锁目标·基线d6d4fd3）：恢复破静峰值窗（peakT）＋条A同步＋慢放联动滚值。**无文案变更＝无新配音·guide-data.js 零碰·引擎零碰。**
 *   主会话真浏览器实测证据（场景＝坡0/1砝码/挂钩教学μ0.30→fmax=4.41、μ_k·N=4.41÷1.1=4.009；四组逐帧采样·真根因禁再改判）：
 *     常速·快拖150ms : peakPull=4.009 peakF=4.009 达4.41帧数=0 ／ 常速·中拖600ms : peakPull=4.009 peakF=4.009 达4.41帧数=0
 *     慢放·快拖150ms : peakPull=4.038 peakF=4.009 达4.41帧数=0 ／ 慢放·中拖600ms : peakPull=4.549 peakF=4.174 达4.41帧数=11（且过冲）
 *     ⇒ 常速下无论拖多慢，拉力峰值恒＝4.009（滑动值）·从未到过4.41＝蔡总描述完全成立。三层根因：
 *       ①物理层峰值窗仅3~5帧：破静帧 car.v += a·dt 后 V_EPS=0.02 两三帧即越过→下一帧进运动分支，拉力直接改写为 μ_k·N；
 *       ②显示层滚值追不上：τ=DISP_TAU=0.14s 每帧只追11%，对50~80ms的目标最多爬到30%即被拉回（fmax 能稳显是因目标恒定）；
 *       ③慢放只缩物理不缩滚值：simulate 吃 dtReal·SLOWMO，updateDisp 吃 VIS_DT＝真实帧步长（D43/D44 为拖拽手感特意与慢放解耦）→蔡总「慢放应看到全过程」不成立。
 *     决定性历史证据 `git show e03ef11^:content/physics_g8_v1_c8_s1/exp-motion-core.js`：D48 前本机制在位（muPull = peakT>0 ? mu : mu/K_STATIC；peakT -= dt 用物理dt；|v|<V_EPS 破静瞬间置 PEAK_T）；
 *       D48轮43 改弹簧张力模型时判「弹簧破静自然产生峰值」而废除＝**该判断错误**（弹簧峰值仅数十毫秒·滚值追不上）→本轮复活并强化。
 *   项①物理层：PEAK_T 0.2→0.25（唯一允许变更的常量·其余物理常量/公式零改）；置位点恰1处＝pull 破静 bsLatch 边沿（onMove/mode切换/setPull 禁置）；递减恰1处＝physicsSub 顶部用物理 dt（含 SLOWMO→慢放0.2x窗自动拉长至1.25s墙钟）；
 *     运动分支 muPull = pullPeakActive() ? mu : mu/K_STATIC（e03ef11^ 原式复活）→表针/拉力＝max(0, muPull·N − dir·m·g·sinθ)，窗后与旧稳态同式逐字零改；S.pull.F 仍禁任何量化（D62项③保留）；静持/破静支 Fapp 实时零改；coasting 支 F=0 零改；
 *     单源谓词 pullPeakActive()＝peakT>0 ∧ mode==='pulling'（physics/gripReadout/updateDisp 三处同读·禁两处各写表达式；mode 守卫＝松手coasting/脱钩idle后窗立即失效·防「滑行中仍标实时静摩擦」）；清零点＝resetRun（既有）＋meterAutoUnhookDock/meterUnhookFree/手动toDock（D62脱钩三路径·挂钩脱钩幂等）。
 *   项②条A同步：gripReadout 滑动支窗内 f=fmax（＝μ_s·N）∧标签「实时静摩擦」，窗后 f=fmax/K_STATIC∧「滑动摩擦」（既有）；held支 f=min(外力,fmax) 逐字零改；barFrac/ratio 由 f/fmax 派生自动满轨；待命'--'（D24）/未开始拉车中豁免（D55项⑥）零改。
 *     契约算式（坡0/1砝码/挂钩教学μ0.30）：窗内 拉力＝条A＝4.41＝条B最大静摩擦（三者同高·标签实时静摩擦）；窗后 拉力＝条A＝4.01、条B仍4.41恒定、标签滑动摩擦＝蔡总教学叙事自洽。
 *   项③慢放联动滚值＋峰值窗锁目标：新增 SIM_DT = dtReal/1000·(S.slow?SLOWMO:1) 单源（tick 内赋值·simulate 实参与 updateDisp 两处共用·trans 守卫语义零改）；updateDisp 的 k 由 VIS_DT 改吃 SIM_DT（面板力值滚值随慢放同步减速5倍）；
 *     **VIS_DT 变量本体与 dragVisSweep() 逐字零改**＝D43/D44「慢放不减速拖拽手感」保留（本轮只让面板力值滚值改吃仿真步长）；峰值窗内 D.disp.pull/D.disp.f 直接赋物理目标（不走指数逼近→常速也能看到满值4.41），窗后恢复指数逼近（回落过程看得见）；D.disp.fmax 照旧逼近；dispReset/待命归零/'--'契约零改；drawMeter 指针读 D.disp.pull 零改自动获益；__exp2.dispForces()/targets()/dispTau() 导出零改。
 *   项④探针：新增 case69（peak-window-visible·常速＋慢放双段·常速断言 disp 峰值≥fmax×0.97＝旧码此处恒4.009 FAIL）＋适配 case27b/31/67/14/54/65/66/68/55~60（常速既有断言零放宽·仅格式/倍率/峰值连带）＝87 case（86+1）allOk 零 console 错。
 * D62 轮57（蔡总12-07 07:20三条＋07:51两条反驳＋08:26两裁决·基线ba6cdc9）：
 *   项①引导句从未派发·真修＋2s延时（主会话 voice 模实测钉死根因·禁再改判）：timeline=["D:s1-crashFly"]／atCrash blockStopPending=false／after9s blockGuideDispatched=false∧RS.blockGuide=false∧curClip='s1-crashFly'——
 *     根因A＝撞块急停点置 blockStopPending=true 后紧接调用 onRunStop(vPre,true)，其首行守卫 `if(!S.run||!S.car.moved||vOld<0.3){blockStopPending=false;return;}` 把武装清掉（撞块语境 S.car.moved 已 false）→crashFly 播完 end 钩进 onBlockStopAudioEnd 时 !blockStopPending 直接 return＝引导句永不接；
 *       修＝新增 crashStopCtx 撞块致停语境单源旗（physicsSub 撞块急停点包裹 onRunStop 调用·恰1处置位/恰1处复位），守卫改为 `if(!crashStopCtx) blockStopPending=false`＝撞块致停不清武装、自然滑行停/早退照旧作废清；μ=0撞停分支（无停播报）与 suppressStopClips（教学链抑制停词）两处 D60 作废清语义逐字零改；
 *     根因B＝坡段撞块时 stopRough/stopSmooth 的 guide-data trigger 均带 `&& R.s1.onFlat===true`（实测 onFlat=false）→两条停播报都不派发、只有 crashFly 播＝end 钩实际承接者只有 crashFly（已在 clipEndHook 注册表内·无需新增id·guide-data trigger 零改）；
 *     2s延时＝新常量 BLOCK_GUIDE_DELAY_MS=2000（蔡总07:20「隔个两秒」）＋blockGuideTimer：onBlockStopAudioEnd 不再直接置电平，改 startBlockGuideTimer()（clearTimeout＋2s后 RS.blockGuide=true·chain7 startChain7Timer 同款写法）；chainHardReset 清计时器＋两闩（每硬重置周期恰一次）；
 *     guide-data s1-blockGuide say 改「接下来我们用测力计水平匀速拖动小车再试试。」（mp3 主会话已重录4.776s·戳D62·repeat:false/queue:true/trigger 零改）；其余34条 clip 逐字零改。
 *   项②踩油门/刹车自动脱钩＋飞回托盘动画（蔡总07:20#2＋08:26裁决「要有一个从下面进入托盘的动画过程」·禁突然消失）：pedalPress（油门/刹车两按下共用的踏板闩锁单源·pointerdown 与探针 throttleDown/brakeDown 同路）首行守卫后调 meterAutoUnhookDock()——hooked 即刻 false＋pull 归 idle（S.pull.F=0）＋S.meterDock={x0,y0,tx,ty,t,e} 起飞（x0/y0＝脱钩瞬间表位 S.meter.x/S.meter.hy·tx/ty＝meterDockTarget()＝顶部器材托盘测力计格 METER_DOCK_CELL(=2·依据 drawDockBar cells[2] 渲染 meter_side 缩略) 竖放缩略体中心）；
 *     tick 内 dtReal 帧步长推进（wSnap 同款·与仿真时间/慢放解耦）：k=min(1,t/METER_DOCK_T=0.5s)·e=easeOut(k)（既有 easeOut 复用·禁第二套缓动）·x/hy 线性插值；动画期 S.meter.on 保持 true∧hooked=false∧绳不画∧横放朝向不变（drawMeter 早退分支·bodyH 随 e 由 L.meterH 收至托盘缩略长 c.h−6＝到位与 dock 竖放缩略几何衔接·禁透明度渐隐）；k>=1→S.meter.on=false（归托盘待命）＋S.meterDock=null；
 *     动画期用户抓起（meterHit 横带命中·onDown）＝取消动画（meterDock=null·表位转竖放自由拖语义）恢复自由拖；软/硬重置（resetRun 单源）清 meterDock；既有 unhook 两路径零改不走飞回动画＝上移0.2s滞回 meterUnhookFree（竖放原地自由拖）／手动拖回 dock（onUp toDock·已在托盘位即时归位）。
 *   项③拉力 0.30 ≠ 滑动摩擦 0.27·真bug＝物理层量化（蔡总07:51反驳成立：三个值都在滚·主会话「数值太小」归因错误已认）——physicsSub 三处 `Math.round(...*10)/10` 把 S.pull.F 量化成1位小数（面板1位小数时代残留）：坡=0空车μ=0.03 匀速真实拉力 μ_k·N=0.2673→量化0.3→面板2位显示'0.30'，与滑动摩擦'0.27'对不上；
 *     修＝三处量化删除（静持支/破静支 S.pull.F=Fapp·匀速支 S.pull.F=Math.max(0,(mu/K_STATIC)*N−dir*m*G*sin(th))）＋RS.pullF 镜像改2位（Math.round(*100)/100·与D61面板2位小数同口径）＋力示意图拉力箭标 fTxt(nm,val,dp) 增可选位数参（拉力传2·其余六箭标 toFixed(1) 逐字零改）；显示层 D.disp/dispReadout/gripReadout 零改（D61 已2位）；
 *     改后契约（坡=0空车μ=0.03）：匀速 S.pull.F＝μ_k·N＝0.2673→面板'0.27'＝滑动摩擦'0.27'✓；破静峰值≈fmax＝μ_s·N＝0.294→'0.29'＝最大静摩擦'0.29'✓（蔡总教学叙事自洽）；「看不见涨落」＝μ=0.03 时破静仅需 fmax/K_PULL=0.294/0.05≈5.88px 几帧跑完（非显示bug）→由项④ B方案解。
 *   项④挂钩教学μ·B方案（蔡总08:26裁决·仅坡=0）：新常量 MU_PULL_TEACH=0.30＋muTeachHook 托管旗——S.hPx===0 时测力计 engage 挂钩成功（onMove 单源边沿 hooked=false→true）→hookTeachArm()＝setMuFlat(null,'teach') 直写 S.mu.flat=MU_PULL_TEACH（force='teach' 绕坡=0锁·不记忆 muFlatAdj＝零污染）＋水平μ滑杆 disabled＋读数显 0.30＋title「测力计挂钩教学μ0.3（挂钩期间托管·脱钩恢复）」；
 *     坡>0 挂钩零改（μ 由用户滑杆控制·默认0.6·破静距离≈117px 已足够可见＝不托管·case14 坡道读数差零影响）；托管期 UI 写入口（bindRange/syncHSlot）在 setMuFlat 首行早退失效、探针 __exp.setMu(fl,true) force 路径仍可写（探针优先）；坡切换时 syncHSlot 依 hooked∧hPx 重判 arm/release（挂钩期调坡>0＝release 回用户值·回坡=0＝re-arm＝幂等）；
 *     脱钩恢复单源 hookTeachRelease()＝setMuFlat(muFlatAdj)（坡=0→MU_H0_LOCK·坡>0→记忆值）＋滑杆 disabled 态恢复既有逻辑，接在全部脱钩路径：自动飞回（meterAutoUnhookDock）/上移滞回（meterUnhookFree）/手动拖回dock（onUp toDock）/软重置（resetRun）/全量重置（resetAll·须在 setMuFlat(默认) 之前＝否则被托管闸挡住）；挂钩→脱钩→再挂钩 幂等；
 *     交互约束＝挂钩期 μ 恒0.30≠0→D56 μ=0 互斥链（muZero/zeroUniform/zeroFlat/chain3）不触发·μ=0 教学须先脱钩。
 *   项⑤探针：case62 由 sleep 模改 **voice 模真实音频时序**（D60 假绿教训＝sleep 派发路径同步调 end 钩∧夹具场景未走到清除分支）：坡12°＋1砝码＋挡块→start→撞停（step 循环内采样 blockStopPending 曾为 true＝武装存活）→等 crashFly 真实音频 END（__gvbClipEndHook 外包·禁 sleep 模）→END 后 +2s±0.4s 内 blockGuide 恰1派发∧闩置位电平清／对照自然滑行停（无挡块）blockGuide=0；
 *     新增 case66（throttle-unhook-dockfly：油门/刹车两路 hooked 立即 false∧meterDock 启动∧≥8帧单调向托盘格插值 easeOut 禁瞬跳∧总时长≈0.5±0.15s∧动画期 meter.on=true∧到位 on=false∧车 v 持续增长而表位不随车∧动画中抓起取消）／case67（pull-no-quantize：缓步加力→破静前 disp.f 单调增峰值≈fmax±0.02∧破静后回落 μ_k·N±0.005∧匀速稳态 S.pull.F 与 gripReadout().f 差≤0.005（旧码差0.033）∧面板 pullText 与条A valueText 数值部分同为'0.27'）／case68（hook-mu-teach：坡=0真 engage→μ=0.30∧RS.muFlat=0.30∧滑杆disabled∧fmax≈2.94∧破静 stretch≈58.8px 可见性契约／脱钩→0.03＋disabled 恢复／坡>0挂钩 μ 不变）＝86 记录目标（83+3）。
 * D61 轮56（蔡总12-06 23:59逐字三条＋12-07 00:14「开工」·基线bf9ef79）：
 *   项①补播场景跳过 chain3 语音（core 单源）：dispatchChain3Replay 由「补播 chain3 音频」改静默补进——chain3「接下来我们把坡度调为零，再推小车试试吧」与 slopeZero「现在我们调成一条水平路面」语义重复（补播场景＝用户已提前把坡调零）→slopeZero 播完不再置 RS.chain3=true（音频不派发），直接 chain.step=3＋chain3Dispatched 置位（状态机与「已消费」等价）＋chain3ReplayPending 消费即清＋dispatchChain4（单源共用·禁第二套实现）＝顺序 slopeZero→chain4（油门刹车句照旧）；
 *     chain3ReplayPending 闩机制保留（坡=0 禁链豁免/作废 pendingChain3·chain3Timer·chain3Watchdog 既有职责零改）·chain4Watchdog 15s 兜底两路共用零改·chainHardReset 清闩零改；正常路径（chain3 自然派发＝在 slopeZero 之前播·引导句不重复）照旧播语音零改；onChain3AudioEnd 接线保留（静默补进后闩已清＝早退·行为不可达）。
 *   项②③面板力值 2 位小数（显示层单源·物理常量/公式零改）：dispReadout pullText/valueText/fmaxText＋gripReadout valueText 四处 toFixed(1)→toFixed(2)——坡=0 锁μ=0.03 时空车 fmax=0.294/滑动=0.267→旧同显'0.3'、1砝码 fmax=0.441/滑动=0.401→旧同显'0.4'（蔡总23:59#2#3「全相等」症状同根因·物理已对：fmax=μN 每帧定值·滑动=fmax/K_STATIC·表针峰值回落已在）→2位小数 '0.29'/'0.27'、'0.44'/'0.40' 可区分；
 *     待命'--'/barFrac/ratio/滚值τ=DISP_TAU/速度行 toFixed(2)/控制区值盒（v0/jImp toFixed(1)）/力示意图箭标（fTxt toFixed(1)）/μ显示 toFixed(2) 全部零改。
 * D60 轮55（蔡总12-06 21:24逐字2–6＋21:46「就按照我刚才说的语音播报内容来做」·基线80a0722）：
 *   项①装砝码单句：guide-data s1-dragWeight 改稿（数据文件·core零涉）；s1-flatWeights clip 删除（steps＋audios）——core pulse('flatWeights')/RS.flatWeights/checkFlatWeights 写点保留＝无listener孤儿脉冲（行为零差·报告注明）。
 *   项②挡板只下拖播：onDown blockHit 路面抓起分支 dragBlock 脉冲写点删除（含往托盘拖回不播）·dock拖出点保留＝仅托盘→路面播（say/trigger/repeat零改·guide-data零涉）。
 *   项③挡停播完接引导句（新clip s1-blockGuide·repeat:false+queue:true）：挡停播报实际id＝s1-stopRough/s1-stopSmooth（onRunStop 撞块急停支·无独立挡停clip）＋带砝码撞块同发 s1-crashFly（打断式顶掉停词时由其end钩承接）——
 *     撞块急停点置 blockStopPending 武装→__gvbClipEndHook('s1-stopRough'/'s1-stopSmooth'/'s1-crashFly') 单源 onBlockStopAudioEnd→RS.blockGuide=true（blockGuideDispatched 一次性闩·clipHook 派发即消费清电平＋置闩·chainHardReset 清＝每硬重置周期恰一次·D59 chain4接slopeZero-end先例同款）；
 *     μ=0撞块（无停播报）/onRunStop早退守卫/教学链suppress抑制＝武装作废（blockStopPending 清·禁新造播报）；自然滑行停/抱死甩码 crashFly＝pending 恒 false 不接（挡停专属）。
 *   项④拖测力计改口：guide-data s1-dragScale 改稿（数据文件·core零涉）。
 *   项⑤勾住拉动播整句（s1-uniformFlat 替换）：trigger 新＝测力计勾住＋拉动＋水平——syncMRR 单源镜像 RS.hookPull = S.meter.hooked ∧ S.pull.active ∧ S.pull.mode==='pulling'（guide-data trigger 叠 && R.s1.onFlat===true）＝勾住并且拉动就播（不再仅匀速·旧「只有匀速读数稳定」语义被新句涵盖）；
 *     repeat:true→false ＋ core uniformFlatFired 一次性闩（clipHook('s1-uniformFlat') 置位·chainHardReset 清＝每硬重置周期一次·闩生效期 syncMRR 电平恒false＝D58 chain2逐帧硬清同款·防20.33s长句反复播）。
 * D58 轮53（蔡总12-05 22:33两条反馈·基线29c6da0）：
 *   项①chain2过期排队补播·根因修（三重断根）：根因＝vB接口契约6——queue:true条目在「当前有语音真在播」时排队持有、待不播时排空补播；chain2第2轮停稳置闩派发恰逢有语音在播→进队列持有；随后μ=0→muZero播→排空→过期chain2补播；D56/D57的闩闸/触发闸只拦「新派发」拦不住「早已进队列的过期条目」＝三遍未愈。
 *     断1＝guide-data s1-chain2 queue:true→false（停稳置闩即打断式立即派发·不进队列持有·无过期条目可补播·chain1/chain3 queue零改）；断2＝core syncMRR逐帧硬清 `if (S.mu.flat === 0) RS.chain2 = false;`（μ=0时chain2触发电平恒false·任何边沿置闩当帧即清）；断3＝D57 trigger `&& R.s1.muFlat>0` 硬闸＋D56 chain2Dispatched一次性派发闩＋μ=0 settle互斥清电平 保留不删（叠加保险）。
 *   项②点空白不应停播（蔡总22:33#1）：markUser早退扩展 blankCanvasPointerHit(ev)＝ev.type==='pointerdown' ∧ ev.target===cv ∧ canvasInteractiveHit(canvasXY(ev))===false →只刷lastUserT·不停播/不置guideKilled/不解除武装；
 *     canvasInteractiveHit(p)＝纯函数·复用onDown命中链同一判据集（开始钮/轻推药丸/软重置/踏板/探针/挡块/砝码堆/测力计/器材条缩略/轴钮任一命中=true·软重置与D56单源softResetHitTest共用）；命中交互控件＝停播照旧；非canvas目标（滑杆/复选/VIEW_CTL_SEL豁免清单）语义零改；钩__exp.canvasInteractiveHit(px,py)。
 * D57 轮52（蔡总12-05 14:27两条反馈·基线5a500d2）：
 *   项①μ=0 chain2 重播·触发级硬闸＝落在 guide-data（s1-chain2 trigger 加 `&& R.s1.muFlat>0`·RS.muFlat 镜像 core syncMRR 逐帧单源已在＝禁第二写点）；core 侧 D56 双保险（chain2Dispatched 一次性闩＋μ=0 settle 清 RS.chain2）保留不删·物理常量/其余 trigger 零改。
 *   项②提前调坡仍按顺序接链（core 单源）：armBrakeChain 武装闸放宽＝(chain.step>=2 || RS.zeroUniform===true || zeroFlatConsumed) && brakeChain.step===0（旧 !chain3Dispatched||chain.step!==3 早退＝zeroFlat 没播完就调坡则断链·根因治愈）；
 *     chain3 未派发时置 chain3ReplayPending＝①坡=0 禁链电平清除对 chain3 豁免②作废挂起的 pendingChain3/chain3Timer/chain3Watchdog（防 chain3 抢在 slopeZero 前播）③slopeZero 播完→dispatchChain3Replay（chain.step=3·RS.chain3=true）→clipEndHook('s1-chain3')→onChain3AudioEnd→dispatchChain4＝顺序 slopeZero→chain3→chain4 不跳级不丢；
 *     chain3 已派发（正常路径）＝闩恒 false·slopeZero-end→chain4 零改；CHAIN4_FALLBACK_MS(15s) 看门狗兜底两路共用；chainHardReset 清闩；zeroFlat 被打断语义零改（未播完的牛顿内容不补播）。
 * D54 轮49（蔡总12-04 13:52五条反馈·基线0c06748）：
 *   项①刹车踏板＋标签整体上移单源（pedalRects：brakeY=min(底缘对齐位, zoneTop−PEDAL_ZONE_GAP−标签带)·zoneTop=H−10−zoneH chk-panel钳位同口径·左油门y零改·命中rect随动·PEDAL_LABEL_DY单源化）。
 *   项②F_BRAKE_DEF 3→0.5（唯一物理常量改·蔡总拍板刹车距离约6倍长·公式注释同步 s=m·v0²/(2(F刹+μ_k·mg))）。
 *   项③水平「刹车N/停止N」成对虚线间距离标注（markDistPairs配对单源·distM=(停止sp−刹车sp)/PXM·drawMarkDist两线水平居中·TAN.y+MARK_DIST_DY=44绿层下避μ指示行·米两位小数·随marks生命周期·坡「第N次」不加·S._markDistLabels读口）。
 *   项④标记复选取消勾选边沿→pulse('markOff')（s1-markOff「标记清除了。」·markOn电平语义/清空语义零改）。
 *   项⑤b muZero与muSettle同源同1s防抖（settled时S.mu.flat==0加发pulse('muZero')·与zeroFlat下滑匀速牛顿定律clip独立互不替代·zeroFlat回退D51逐字在guide-data）。
 * D52b 轮46续（蔡总12-03 22:31两条＋D52结算四红·基线30d3c02）：
 *   项①guide-data s1-guide措辞改稿＋戳v=20261203D52b（数据文件·core零涉）。
 *   项②踏板参照图纯canvas矢量重绘：左刹车＝宽矮圆角面(66×30)＋3条水平深色圆头横肋(贯宽80%)／右油门＝竖长圆角面(26×68)＋黑点阵(2列×5行)·
 *     白/米白面＋细描边＋投影·底缘对齐摩擦层下方带·按压下沉PEDAL_SINK=3px＋面暗＋细节加深·下方小字标签PEDAL_LABELS单源(置null即删)·
 *     S._pedalDraw绘制状态读口(sink/标签)·行为契约(按住/巡航锁v0/刹车恒力/质量无关/命中钩子)零改。
 *   红A引导武装：三闩齐才武装（s1-welcome派发立新周期清闩解除武装∧EndHook落定∧IntroEndN释放沿）·防vB陈旧holdScheduleRelease定时器假沿早武装·46s看门狗兜底。
 *   红B水平态jMode='v0'单源绑定（applyJUi h0分支唯一写点·滑杆写v0Set·setJ临时切'j'保impulse兼容测后还原）＋fitZone unhide-all不再回踩wrap-jmode收敛。
 *   红C诊断：resetAll清标记/链已由chainHardReset单源承载（代码零改）·真根因＝case40夹具挡块位θ切换后成坡上阻停点→probe侧修夹具。
 *   红D诊断：case41夹具水平start旧jMode='j'冲量推力F=J_DEF/0.3<μ0.42静摩擦顶住→车未动曲线空→红B修复后水平start=v0ramp运动学起步必动＋夹具补前置断言。
 * D48 轮43（语音改稿25条落地＋破静力模型＋指针滚值·蔡总12-02 21:32改稿docx＋21:47八裁决＋22:13/22:31定稿·基线b690056）：
 *   项②破静力模型（tap＋pull同套·禁运动学给定速度）：tap＝外推力F_tap 0→Fpeak线性ramp(PUSH_T)再0·正常力积分——算术依据：净冲量≈原运动学冲量
 *   (F_peak−fmax)·PUSH_T/2 ≈ m·TAP_V0 → F_peak = fmax + 2m·TAP_V0/PUSH_T（tapArm单源·startRun分支1/tapPush同路·v0ramp运动学契约照旧）；
 *   pull＝弹簧张力复活 F_app=K_PULL(0.05N/px)·stretch（手距−pullRestLen自然长·clamp≥0·上限F_APP_MAX=15N）——held且F_app≤fmax：静摩擦=F_app·v=0；
 *   F_app>fmax：破静（pulse breakStatic·bsLatch边沿一次）正常积分；动起来后助匀速控制器收向维持±V_PULL·表针=μ_k·N−dir·mg·sinθ clamp≥0（动完拉力降下来·与旧稳态同式零回归）；
 *   gripReadout held支＝f=min(外力(重力分量＋轻推F_tap/拉力F_app), fmax)实时静摩擦顶住→破静后滑动＝天花板演出照旧；
 *   slopeHold边沿脉冲（shLatch）＝坡≠0坡道段停驻一次·车动重置再arm；新脉冲drag×4抓起各一次/flatWeights每session一次/muSettle·slopeZero·slopeNonZero滑杆停1s防抖/slowOn放慢开启。
 *   项③指针滚值：drawMeter改读D.disp.pull（τ=DISP_TAU=0.14s面板同单源·禁直读S.pull.F瞬跳·S._meterR逐帧留痕＝case31锚）。项①guide-data 25条全戳?v=20261202D48（数据文件·core零涉）。
 * D24 轮19R3（摩擦组pre-start待命态·基线4296b1e）：gripReadout增!RS.hasStarted分支＝条A标签「实时静摩擦」值'--'空bar（barFrac=0·条B最大静摩擦照旧数值）；
 *   持住态标签「静摩擦」→「实时静摩擦」（滑动「滑动摩擦」/天花板「最大静摩擦」零改）；resetRun例外清RS.hasStarted=false（重置回--待开始·start置true照旧）；
 *   drawReadout条A值文本/填充＝gripReadout.valueText/barFrac单源（valueText优先于数值格式化）。
 * D21 轮16微修（面板摩擦组课本化）：①面板删「加速度/支持力」两显示行＋旧独立「摩擦力」行并进摩擦组（内部a/N计算零改——a仍供甩码判据/曲线·N仍供f_max）；
 *   ②摩擦组课本化三标签状态切换＝持住态(|v|≤V_EPS)bar「静摩擦」实时自调节值f＝m·g·|sinθ|（水平持住sinθ=0→0）/滑动态bar「滑动摩擦」f＝μ_eff·N/天花板bar「最大静摩擦」f_max＝μ_eff·N（muEffAt单源·含倒置+0.6）——破静/停滑边沿即时切换；
 *   ③轮15双色条组改造：绿色段/轮15第三行/其标签/变量全删（gripReadout单源去reserve/reserveRatio键·probe grip-labels同读）；④μ材质单源静动共用（禁任何μ_s≠μ_k比例·破静瞬间mg·sinθ＝μ·N数值连续不跳·坡hold阈值μ=tanθ照旧）。
 *   面板布局＝速度/拉力＋摩擦组三行（组头/条A/条B）·L.readout h196→120·语音clip零改（s1-grip原文保留·RS.grip脉冲照旧）。其余物理/分段药丸/单源尺寸/切向力公式零改。
 * D20 轮15单项：左上数据栏新增双色条组（D21轮16已课本化改造·见上）。
 *   clip s1-grip「静摩擦会自己调节大小，μ只决定它的上限。」触发＝持住态(|v|≤V_EPS)μ滑杆变动（RS.grip脉冲）。
 * D18 轮13三项：①坡道段开放拉车——engage/assist/intent状态机坡道段切向全生效（拉分支onFlat门槛废·held门槛改「拉意向即释放」）；
 *   拉力读数＝μ_k·m·g·cosθ − dir·m·g·sinθ（dir=-1拉向坡上取＋/dir=+1拉向坡下取−·clamp≥0＝重力主导下坡绳松显0）·破静峰同式以μ_s=(μ_k+MU_S_ADD)代入·
 *   水平θ=0退化μ_k·N零回归；匀速助速V_PULL/出带滞回/unhook只认上/coast保持挂钩全照旧（方向由S.meter.side单源）；probe case14同μ同载上坡−下坡读数差≈2·m·g·sinθ(±5%)；
 *   ②分段度量单源（ui.css D18 append段六常量：段间距/段padding/滑杆轨宽/值盒min-width 3.5em居中tabular/药丸高/组标签宽·各状态节奏一致禁逐态手调）——
 *   页内#ro-h58/#ro-j74/#ro-mu40手调宽已删；值盒内容统一纯数值（单位：推力/初速＝select文案·坡高＝ro-h title）→恒宽＝坡高x锚源四态Δx0；
 *   重置/全屏＝文字药丸（文案逐字c7·syncFullBtn全屏激活态「退出全屏」）·🔊声音保留·图标系统钮废止；③PANEL_TOP=12单源——左上数据框top＝曲线框top（常规屏上沿齐平≤1px·
 *   窄屏W<640曲线框落数据框下方+8避器材dock＝单源推导·魔数156/44废）·复选面板＝曲线底缘+8照旧·resize/全屏按单源重算·probe case15两框top差断言。
 * D17 轮12三项：①砝码接收区扩容＝车bbox外扩40px ∪ 堆叠柱（板中x±砝码宽/2+W_COL_PAD_X=20·板面到堆顶+W_COL_TOP=80px竖直带·板局部旋转系weightZone单源）·
 *   拖拽悬停接收区内→堆顶画虚线幽灵位预示落点（drawStackGhost·page虚线笔·件零改）·松手吸附动画坐入照旧（startWeightSnap）·probe case13堆顶+50px→count+1；
 *   ②unhook只认上＝鼠标y高于车bbox顶−UNHOOK_UP_DY=30px持续≥UNHOOK_HOLD_T=0.2s才unhook回竖放自由拖（outT改上移计时·updateHook每帧推进）·
 *   左右拉任何距离保持挂钩（D16 x出带滞回unhook已废·方向随拖向照旧）·松手=coast撤力但保持挂钩（再抓再拉）·拖回dock=删除照旧·probe case12双断言；
 *   ③控制栏分段药丸式（开发规则⑭基线·类名全出自ui.css D17 append段＝c7 exp-bench逐字提取·禁手绘）——四段：摩擦(坡μ/水平μ·坡=0整段display:none锁0.05)｜
 *   坡形/推力(坡>0坡形select·坡=0推力模select+滑杆贴锚左·wrap互换·grid叠放槽已废)‖坡(坡高+值盒·锚x±1px照旧)｜系统五药丸(力示意图/慢放/重置/声音/全屏·:active压暗·.on深填白字)；
 *   锚源＝右簇(坡段+系统段)flex:0 0 auto定宽左对齐·左簇flex:1 1 auto右对齐贴锚吸收伸缩；返回章卡钮已删（btn-back·导航归章卡页·顶栏.back链接保留）；单行≤96四态照旧。
 * D16 轮11单项（只动engage触发逻辑·库零改）：①第三engage条件＝拖拽中鼠标位置进车侧带（bbox水平外扩METER_BAND_X=60px＋垂直车高带）·与钩重叠/钩点侧带取并集（meterEngageAt单源）·守卫＝表体中心距车bbox最近点≤METER_GUARD_R=200px才认鼠标条件（防横穿误触）；
 *   ②engage瞬间METER_ENG_T=0.15s吸附动画（easeOut从拖拽位→「车钩点+绳长沿拉向」稳态位·engT0/engX0/engY0·旧snap瞬跳已废）·钩自动朝车绳连前/后轮随dir照旧；
 *   ③出带滞回＝鼠标x出带须持续UNHOOK_HOLD_T=0.2s才unhook（outT计时tick每帧推进·回带即清）·松手/上挪(−20px)照旧unhook回竖放自由拖；④engage后鼠标只决定拉/停/方向（intent/dwell照旧·表位不跟鼠标）；⑤probe case11双断言（鼠标贴车+表绳位=engage·鼠标贴车+表300px外=守卫拒）。
 * D15 轮10五项：①推力滑杆槽入左区最右（slot-mu-j grid叠放：grp-mu｜wrap-jset visibility互换→槽宽两态恒定＝坡高锚源·坡=0推力簇rng-j flex:1填满槽贴坡高组左＝整栏无白空洞·左区flex-end恒右对齐·右区=坡形select(坡>0)/空(坡=0)+sys贴锚右）；
 *   ②砝码接收区＝车bbox外扩W_RECV_PAD=40px（weightAdd/weightTake同判）·松手区内→吸附动画（W_SNAP_T=0.18s easeOut幽灵飞板中下一枚叠放位→addWeight(1)）；
 *   ③绳长单源＝车长×0.5（METER_ROPE_FRAC 0.25→0.5）·左上数据栏加「拉力」行（面板h104→128·S.pull.F单源：engage破静μ_s·N峰值→稳态μ_k·N·coast/未挂钩0·琥珀COL.pull）；
 *   ④engage＝钩与车bbox重叠 OR 钩点在车侧带（bbox水平外扩METER_BAND_X=60px＋垂直车高带）·侧贴钩自动朝车绳连前/后轮随dir·出带(鼠标x越bb±60)/上挪(−20px)=unhook回竖放自由拖；
 *   ⑤曲线防晕三修——intent双向最小dwell（DWELL_MS=300＋位移阈DWELL_DX=3px·cand登记onMove/提交syncPullIntent·tick每帧同判防逐帧颤振）；
 *     助匀速v目标0.2s坡道渐变（V_RAMP·速率V_PULL/V_RAMP线性逼近禁瞬跳）；TraceChart单条1.5px实线polyline＋每像素列≤1点decimation（ui-c8·probe连续性断言tracePoly）。
 * D14 轮9五项：①砝码dock化——顶部器材横条第4格weight_cyl缩略（thumb态500g小字·props-mech append-only）＋角标n/6；
 *   拖缩略到车bbox=+1坐板中叠放／拖已装砝码离车=−1回dock（weightStackHit板锚命中·addWeight单入口）；上限6静默执行；
 *   控制栏砝码stepper（−/枚数/＋）已删·syncWnRo删净——计数反馈只走dock角标（禁贴车身）；probe枚数照旧走__exp.setWeights API；init0枚500g照旧；
 *   ②左区定宽按内容给足——#zone-left flex:0 0 auto＝reset+力示意图+慢放+坡μ+水平μ自然宽之和（μ滑杆min-width 96px完整·禁shrink截断）·坡=0 grp-mu改visibility收起（宽度占位保留）→左区总宽两态恒定（保锚）；
 *   ③右区swap不预留——坡形select/推力簇display互换（D13轮8 grid叠放预留槽已废→坡>0无白空）·#zone-right flex:1 1 auto左对齐·.sys margin-left:auto右端同行；
 *   ④坡高滑杆自身x锚——rng-h x＝左区定宽+gap（槽宽变化不回传grp-h）·任何状态x不变·probe两态Δx≤1px硬断言；⑤单行实高≤96px四态照旧（fitZone梯队·zoneOverflow改全zone核算）。
 * D13 轮8六项：①坡高滑杆自身x固定——坡高组只含坡高滑杆+值盒；推力滑杆移入右区坡形select槽（grid叠放·坡=0时select隐、推力占其槽·槽宽=max两态恒定）；
 *   #zone-right flex:0 0 auto右区左对齐定宽＋#zone-left flex:1 1 auto右对齐吸收全部伸缩（probe h-anchor硬断言两态差≤1px）；
 *   ②挡块斜face轮心高度碰撞——blockFaceX=PROPS.stop_block.faceXAt(轮心高)（件层append-only斜face几何单源·挡块绘制零改）·停止条件＝轮前缘x==faceXAt(轮心y)；
 *   ③曲线横轴生长（ui-c8 TraceChart）——x-max=max(预置域,ceil(t_now))动态扩＋nice-tick重算·车出画布笔迹续长·纵轴域预置不跳；
 *   ④push脱离分支零改（原地落正确·仅验证）；⑤测力计三修——表位=车钩点+绳长沿拉向＋低通平滑（METER_SMOOTH·鼠标抖动不晃表）；
 *   intent滞回＝仅松手/明显回拖向车(PULL_BACK=4px)/脱钩才coast（鼠标停住/微抖不断拉·STILL_MS超时分支已删）；全屏自由拖（y clamp删）；
 *   挂钩与车身bbox重叠才engage（横放+拉车态·近车半径HOOK_R自动钩已废·dock拖出不自动挂钩）；上挪离开(bb.y0-20)=unhook回竖放；
 *   ⑥双模下拉——sel-jmode「推力 N·s／初始速度 m/s」默认推力；v0模=0.3s坡道拉车到v0（a=v0/0.3·甩阈v0>μ板·g·0.3≈1.47m/s与质量无关涌现）；
 *   滑杆单位/范围随模切换（j:0.5-6/v0:0.2-3）；车旁钮两模统一「开始」；clip s1-v0（v0Run脉冲·推毕时）。
 * D12 单行布局微修（D11结算门禁FAIL项）：控制栏.zone nowrap单行硬规则·.sys并入右端同一行不掉行；坡高x锚死＋坡=0靠拢改CSS flex收敛（zone-left flex:1 1 auto·滑杆min-width 70px可缩·.sys定宽）·JS定宽测量写已删；物理/器材/探针逻辑零改。
 * D11 轮7八项：①坡面左延至画布边缘（track_slope opt.extendLeft append-only·同坡度外推·s=0在左边缘·车起点=边缘坡顶·禁左端水平shelf）；
 *   ②坡高滑杆x锚死（D12起改flex收敛实现·坡=0 μ组收起时左组向坡高靠拢·坡高任何状态不位移）；③挡块停止＝前轮心x＋轮半径（carFrontX/blockFaceX单源·probe间隙∈±1px硬断言）；
 *   ④抱死瞬间甩码（勾选瞬间v≥1.0m/s→撞块同款脱离分支applyLock·v<1.0不甩且减速限抓力内lockSoft·probe lock-eject双分支）；⑤推力阈值涌现J阈=μ板·g·0.3·m=1.47×(1+0.5n)（禁硬编码表·probe三枚数±边界·clip s1-inertia）；
 *   ⑥倒置μ_eff=μ路+0.6 clamp≤1.5单源（UPSIDE_MU_ADD/MU_CAP·muEffAt·指示显有效值·clip s1-flip）；⑦meter 'h'真旋转（件层）＋钩点随dir切前/后轮心wheelAnchor＋绘制序右拉车→绳→表/左拉表→绳→车；
 *   ⑧μ指示＝色阶层下方·水平段跨度中点·纯中文「水平段摩擦系数」单条（D52轮46项①：坡段μ标签整体删除＝坡μ恒MU_SLOPE_FIX0.05单源不可调无指示·坡=0整条隐藏·旧两端边缘标签已废）。
 * D10 轮6十一项：①碰撞参考点＝前轮最前缘x（前轮心x＋轮半径 WHEEL_R_SC·轮心=FRONT_AXLE_SC轴向偏移+轮心高sinθ项旋转入世界）·停时前缘切挡块面车身零穿入；
 *   ②开始钮锚＝车bbox右缘+24px垂直居车中（carBBox四角旋转取世界轴对齐）·avoidRects列车bbox硬避·画布边缘clamp·坡上自然落右侧下坡空处；
 *   ③路面/下层/路基视觉层x=0..画布宽全铺（drawTrackExtensions端点外按端点高度水平延伸·物理s域不变）；④去尽头隐形墙：world(sp)超轨道长按端点水平外推续积分·车可驶出画布·曲线/读数续·重置拉回；
 *   ⑤纹理morph已废（轮5#5作废）：路面下层颜色＝μ连续插值绿→黄→红（色相lerp非离散·drawMuBand）·马路下方左右两端显μ值（drawMuLabels·覆盖旧「μ标签只进编辑器」规矩）·顶层沥青灰不变；
 *   ⑥D49轮44项④：坡段μ固定MU_SLOPE_FIX=0.05不可调（坡μ滑杆/读数/标签三件已删·旧「坡=0锁μ＋摩擦段隐藏＋上次值保留」机制整体废）·水平μ滑杆常驻全场景可调；⑦力示意图钮永不因坡高隐藏（出FIT_STAGES减钮梯队）；
 *   ⑧合净力复选已砍＋箭头/读数逻辑删净（面板＝数值/车轮抱死/倒置）；⑨meter_side 'h'＝竖放同造型旋转90°（件层props-mech重写·废胶囊）·钩＝车头前钩点＋短绳（绳自然长=车长×METER_ROPE_FRAC单源·张紧直线/松弛垂弧）·双向dir±1随拖向；
 *   ⑩拉停意向状态机 idle→pulling→coasting→idle：拉意向＝鼠标位移远离车（张紧向）→助匀速±V_PULL（鼠标快慢不决定速度）＋表针μ_k·N（破静瞬间μ_s·N峰值PEAK_T=0.2s）；
 *     停意向＝回拖向车(明显·PULL_BACK)/松手→F=0摩擦滑行停＋表针0绳松（K_PULL/PULL_REST弹簧模型已废·D13轮8#5鼠标停住/微抖不断拉）；⑪砝码锚＝后拖板跨度中点（cart_bed append-only mounts.plateCenter·排除驾驶室）·probe-s1硬断言堆中心x∈板中点±2px。
 * D9 轮5遗产保留：②开始钮＝车旁浮动canvas钮（锚起点位姿·坡高改动跟摆·点击车动＋钮隐·重置复现·坡=0文案「给推力」）·控制栏开始钮已删；
 *   ③车侧质量标签已删（页面kg文字=0）；④坡高滑杆常驻·坡=0时坡形select槽换给推力滑杆（坡高随时调回）；
 *   ⑥推力＝有限时长力：PUSH_T=0.3s内F=J/0.3·a=F/m−摩擦·|a|>μ板·g砝码才滑出（小J砝码跟车）·静持自动轻推同改有限时长线性ramp至v0=0.3（禁瞬时Δv尖峰）；
 *   ⑦⑧件层：speedo_probe对称测速徽章重设计／meter_side append-only横放variant（props-mech）——页面测力计实例挂钩后用orient:'h'+dir随拉向·钩线水平连车钩点；
 *   ⑨件层：TraceChart nice-step刻度（1/2/5×10ⁿ·每轴5-7格·标值+淡网格+轴端单位·ui-c8）；
 *   ⑩系统钮（全屏·声音🔊🔇·返回章卡←）归控制栏右端.sys组（D17轮12：系统段五药丸归控制栏右簇·返回章卡钮已删；D18轮13#2：重置/全屏＝文字药丸·图标系统钮废止·全屏激活态文案「退出全屏」）·顶右系统簇已撤·顶右只留曲线面板/右中复选面板·单行≤96px照旧fitZone。
 * D8 轮4遗产保留：解说＝语音clip＋字幕浮标双承载（canvas解说条废）／零唇平板车cart_bed(bed:false)+页面clip露驾驶室／脱离判据切向-only |a_t|>μ板·g／
 *   held/重置起点位姿跟当前geom／挡块高≤车高0.8自由拖吸附激活／按钮类名逐字c7零手绘／曲线右上复选右中／重置=仅车状态／init 0枚500g总质量carMass单源。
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
 * D7 轮3遗产保留：器材缩略源顶部横条裸PROPS缩略（D14轮9#1起四格：测速/挡块/测力计/砝码·上限6/2/1/6静默＋limitFull语音）／控制栏单行9控件fitZone联动减钮／
 *   系统簇顶右／右上四复选（D8换位后右中）／给推力N·s仅坡=0占坡高槽·坡≠0静持start自动轻推v0=0.3＋s1-tap／砝码bedDims单源缩放。
 * D6 遗产保留：撞块前飞（先捕获v_pre→脱离抛物线·底柱顶统一坐标语义）／探针自由拖（轨内吸附s读点·轨外整车·拖回dock删除）／
 *   测力计拖出近车自动钩线水平拖拉·|a|<阈0.5s判匀速／曲线车动即画与探针解耦／读数面板固定左上全中文／
 *   init/重置held坡顶待命点开始才释放／急停＝拖出挡块撞停（brakeStop脉冲＋hasBraked承载s1-c2/s1-end语音链）／z序天空<路面<器材<标签。
 * D2 遗产保留：脱离双分支（行程中只认「车减速且|a_t|>μ板·g」crashFly＋启动冲量detachStay留原地）／P8拉力逐帧stretch重算／
 *   P12车轮抱死（wheels:'lock'·μ+0.35）／resize三件套含orientationchange。
 * P2 外推＝μ滑杆到0即达（zeroUniform→s1-a3 已接线）；P5-P7 对比序列＝同J/同急停/探针同点手工三跑（clip c1/c2/c3 均可达）。
 * 纪律：器材一律 PROPS 调用禁私画；物理常量单点；动画期间禁逐帧DOM写；慢放只缩每帧推进仿真时间；
 *   禁描点/禁样条/禁跑后连线；坐标域每跑预置不跳轴；禁内建随机。
 * D43轮38（丝滑手感包 P1-P3/P7·蔡总 11-30 22:04 拍板「先丝滑后语音」·基线 add2a65·铁律：语音 clip 文案/触发/歌词字幕引擎生命周期零碰·触发语义(pulse/电平)/物理积分/槽判定/pointerCapture 接线/拖拽阈值 零碰）：
 *   项①P1 加载遮罩淡出＝就绪单源 bootLift（首帧全绘制完成 bootFrameDone ∧ 在册 sprite 全就绪 bootSprite 计数归零 ∨ BOOT_CEIL_MS=2.5s 兜底上限）→#boot-mask 加 .off（CSS 淡出 .35s）→400ms 后 removeChild（bootFired 闸＝幂等一次）；
 *   项②P2 微过渡全在 exp-motion.html 页内 CSS（ui.css 共享件零碰）；
 *   项③P3 提示生命周期单源 showHint（textContent 写入→显示→3s 淡出→淡出结束清 textContent='' 防残影复闪）；showFsToast 退化为「只拼文案后走 showHint」，调用点接线零改；字幕层自有 entry 淡出生命周期不共用；
 *   项④P7 拖拽视觉 lerp（dragVisPos 单源·k=12≈100ms 追上）——拖拽中实体的「绘制位」追随逻辑位；逻辑位/槽判定/hit/物理一律读 logic 零改；松手后继续追随至 <0.5px 收敛并自删条目（禁瞬跳）；dragVisSweep 每帧清 30 帧未触碰残影；抓起 grabbing 光标（仅变化时写 DOM）＋微提影 dragLift（shadowBlur+2/offsetY-1·绘制层 save/restore 内）。
 * D44轮39（蔡总 12-01 09:42 两症状·基线 428e751·物理终态冻结零改动：停距/甩阈/探针读数/触发键/语音全冻结）：
 *   项①缓坡慢滑卡帧取证＝A/B皆非（禁猜改→物理零改·probe case27(a) 转平滑度门禁防回归）：根因A几何取整不成立——GEOM.at 本已段内线性插值（props-mech.js at() 三分量 lerp·只读核实零碰·props-mech 不改），无头恒步(1/60×150帧)六场景（ease/deg45/concave×默认μ/低μ·含钦定 setHUi(40)+ease+默认μ）sp 增量连续浮点无固定量子；根因B静动切换抖振不成立——破静与滑动同为 μ_k=μ_s/K_STATIC 力跨 V_EPS 连续，六场景 v 零交叉=0、v=0→重启=0、慢滑段无整帧停顿；缓滑本身为亚像素运动（0.003~0.4px/帧）＋宿主 rAF 帧间隔抖动（无头实测 dt 3~30ms→帧间增量 max/med 3.3·vsync 恒帧率下无此抖动）＝卡帧观感来源，非物理/代码缺陷；钦定场景（H40 ease 默认μ）tanθmax=0.081<μ_s=0.10 轻推后驻停＝物理正确持住态。
 *   项②面板力值迅速上涨滚值＝显示层单源 D.disp{pull,f,fmax}（τ=DISP_TAU=0.14s 指数逼近·tick 内 k=1−exp(−VIS_DT/τ) 真实帧步长与仿真时间解耦＝P7 同口径·慢放不减速滚值【D63轮58项③已改：k 改吃 SIM_DT＝慢放同步减速滚值·拖拽 lerp 的 VIS_DT 语义仍零改】）：drawReadout 拉力行/条A值/条B值/两bar宽全读 D.disp（barFrac=disp.f/disp.fmax·条B宽=disp.fmax/fmax 天花板同滚·μ=0 时条B恒满轨照旧）；速度行读 car.v 瞬时零改（蔡总只点「力」）；状态标签（实时静摩擦/滑动摩擦/最大静摩擦）gripReadout 逐帧即时派生不滚；reset/未开始待命态 disp 立即归零＋'--'照旧（禁滚'--'·D24 契约保留；未开始而拉车中仅拉力行跟随）；gripReadout/S.pull.F 等物理与读数语义零改；导出 __exp2.dispForces()/targets()；probe case27(b)：start 后 disp.pull/f/fmax 单调增且 ≤0.5s 达目标±0.1＋vRow=car.v 瞬时逐帧全等＋reset 后全 0 回 '--'。
 * D45轮40（蔡总 12-01 10:56·基线 dfe2ea3·物理/触发键/语音文案/面板/其他形状与阶段行为全冻结）：
 *   项①「轻推」药丸＝缓坡坡顶停驻态专属（显示条件单源 tapPillOn()：shape==='ease' ∧ RS.hasStarted ∧ !S.held ∧ car.sp<S_SPLIT ∧ |theta(car.sp)|≤TH_TOP(=0.06rad·坡顶近平台段「坡顶阶段」口径) ∧ |car.v|≤V_EPS——车一动即隐·离坡顶/换形状/重置即隐；deg45/concave/水平态/坡中停驻一律不显）；
 *   位置＝开始药丸同一单源 startBtnRect()（禁第二套坐标）·文案「轻推」·样式照开始药丸 token（基蓝#2563eb rrect8＋影＋白14px700）；开始药丸 held 才显/轻推药丸 !held 才显＝两者互斥不叠；
 *   点击＝现 tap 路径原样复用（tapPush：S.push={active:true,mode:'tap',t:0}·physicsSub PUSH_T 内线性 ramp 至 TAP_V0·pulse('tap')→s1-tap 语音照旧·禁新物理）·连点幂等（push.active 期间不重入）；命中并入 onDown 药丸命中单源（tapPillOn 时同 rect 命中走 tap）·探针合成点击同路（__exp.tapPillClick）；
 *   项②probe case28 五断言：(a)ease+start 停驻坡顶→药丸可见+文案+rect=开始药丸单源±0.5 (b)合成点击→|v|>V_EPS+药丸隐 (c)deg45 同流程→恒不显 (d)h=0 水平→恒不显 (e)滑离坡顶(theta>TH_TOP)再停→不显；既有 case27 pin 零改。
 * D46轮41（蔡总 12-01 16:22/16:36/22:01 三条定稿·基线 032f623·物理模型/触发键语义/ease·concave/s2 全页零碰）：
 *   项③箭标与数值勾选解耦＝syncOverlay 单点改 lbl=S.diagram（箭标跟箭走：示意图开→标签必在）；drawReadout 仍由 S.values 闸（数值勾选只管左上数据框）；chk-num 接线零改；
 *   项④直坡恒45°＝SHAPE_DEF 'deg45'→'straight45'（props-mech append-only 新分支 SFs=clamp(H/len,0.02,0.95)·run=SFs·len=H→tanθ≡1＞μ上限0.8＝全量程释放即滑·消旧固定跨0.62·len 的持住死区）；旧 deg45 分支库内逐字保留（case14/case27(a) 无头夹具专用·UI 不再出现）。
 * D47轮42（蔡总 12-01 23:20坡诉＋12-02 00:25两裁决·基线032f623＋D46工作树·物理模型/触发键语义/语音文案/s2全页/他章零碰）：
 *   项⓪轮41回收核验结论：D46四件全在位·续用零重写——①intro定稿文案逐字＋s1-welcome戳v=20261201D46✓ ②vB-core holdUntilIntro闸append-only（HOLD_INTRO=false分支逐字零改）＋本页cfg true✓ ③syncOverlay lbl=S.diagram单点＋drawReadout仍!S.values闸✓ ④straight45几何（SFs=H/len→tanθ≡1）在位✓；
 *   项①直坡改坡度角滑杆：状态单源 S.slopeDeg（仅straightAng用·0..45整数度·默认DEG_DEF·D52轮46项④起=10＜θc≈14°两阶段分界·分界角随视口与默认角解耦）；straightAng下 S.hPx＝派生值H(θ)（物理/布局读hPx零改口径）；
 *     两阶段几何单源（slopeH/slopeRun·页面唯一算术入口）：run0=ANG_RUN_FRAC(0.62)×trackLen·H(θ)=min(run0·tanθ, L.hMax)·run(θ)=θ>0? H/tanθ : trackLen——θ≤θc(≈14°)高度随θ长·run恒run0；θ>θc高度封顶H_max·run收缩＝坡底左移·水平段变长（蔡总23:20机制逐字）；
 *     几何＝props-mech append-only 新shape键'straightAng'（opt.run＝坡水平跨度px·SFa=clamp(run/len,0.02,0.95)→tanθ≡H/run恒角·旧straight45/deg45分支逐字保留·memo key含run）；
 *     滑杆双语义单点 applyHSliderMode（layout/sel-shape/setHUi三处调用）：straightAng→rng-h min0 max45 step1·标签「坡度」·ro-h「N°」·title两阶段机制一句；ease/concave→min0 max hMax step5·「坡高」·ro-h纯数值（D18契约）——rng-h元素id/x锚/右簇定宽零改·ro-h定min-width（页CSS＝ui.css D18 3.5em同值·窄档40px同段）防°/px宽度差破锚断言；
 *     setH/setHUi探针入口：straightAng下入参＝deg；物理涌现禁硬编码：tanθ与μ谁大谁小决定持住/滑（θ>38.7°→tanθ>0.8＝μ滑杆上限→全μ必滑）；
 *   项②轻推药丸扩任意坡停驻（蔡总12-02 00:25#1逐字）：tapPillOn＝RS.hasStarted∧!S.held∧car.sp<S_SPLIT∧slopeSetting>0∧|car.v|≤V_EPS——slopeSetting＝straightAng?S.slopeDeg:S.hPx（坡不为0）；删shape==='ease'限制与TH_TOP坡顶限制（坡道阶段任意位置停驻都显）·水平段停驻(sp≥S_SPLIT)不显·θ=0/h=0不显；位置/点击/tap路径/幂等零改（startBtnRect单源照旧·TH_TOP常量与thTop()导出保留＝case28(a)坡顶证据参照）；
 *   项③探针重钉：case27增(c)geom-pins六场景最终几何pin（straightAng θ10/20/35/45按H(θ)/run(θ)算术独立重算＋两阶段断言·ease/concave照旧tanθmax=1.5H/(0.62len)·2H/(0.62len)）·平滑(a)/滚值(b)/锚断言口径零改照过；case28翻面+扩（(c)θ20μ0.5停驻显·(c2)ease坡中段停驻显＝旧(e)翻面·(d)θ=0/h=0不显·(e2)水平段停驻不显·(a)(b)照旧）；case1-10/14/16/17/29 straight45/deg45/ease库形状夹具零改照过。
 * ============================================================ */
(function () {
  'use strict';

  /* ===== 物理常量（单点定义·全页唯一来源） ===== */
  var G = 9.8;                 // m/s²
  var PXM = 80;                // px/米（track_slope tickPx 同值单源）
  var DT = 1 / 240;            // 定步长子步 s
  var M_CART = 1.0;            // kg 小车自重（轮4#9）
  var M_WEIGHT = 0.5;          // kg/枚砝码（500g·weight_cyl·轮4#9）
  var W_MAX = 6;               // 砝码数上限（D14轮9#1：dock拖放+1/−1·上限6静默执行·旧控制栏stepper0-3已删）
  var W_RECV_PAD = 40;         // px D15轮10#2：砝码接收区基础＝车bbox外扩40px（D17轮12#1：∪堆叠柱＝weightZone单源·松手区内→吸附动画坐板中叠放位·拖已装砝码离车判定同源）
  var W_COL_PAD_X = 20;        // px D17轮12#1：堆叠柱水平半宽外扩＝板中x±(砝码宽/2+20)
  var W_COL_TOP = 80;          // px D17轮12#1：堆叠柱竖直带上界＝堆顶（下一枚落位）再向上80px（板面到堆顶+80·probe落点堆顶+50px→count+1）
  var W_COL_BOT = 10;          // px D17轮12#1：堆叠柱竖直带下界容差（板面下方10px内仍认·斜板边缘松手友好）
  var W_SNAP_T = 0.18;         // s D15轮10#2：砝码松手→板中叠放位吸附动画时长
  var MU_BED_DEF = 0.5;        // μ板＝砝码-平板摩擦系数内部常量（轮4#3：脱离判据只用切向减速度 |a_t|>μ板·g·>常规路面μ→正常摩擦永不甩出）
  var LOCK_MU_ADD = 0.35;      // 车轮抱死附加μ（滚动→滑动阻力骤增·P12·抱死减速可超μ板·仍甩出）
  var UPSIDE_MU_ADD = 0.6;     // 轮7#6：倒置附加μ（车顶蹭地摩擦大增·单源）
  var MU_CAP = 1.5;            // 轮7#6：μ_eff 上限 clamp（单源）
  var V_LOCK_EJECT = 1.0;      // m/s 轮7#4：勾选抱死瞬间甩码阈值（v≥1.0→撞块同款脱离分支·v<1.0不甩且减速限抓力内）
  var DETACH_FREEZE = 0.15;    // s 脱离帧保留原位再积分（手感：车走了码愣一下；撞块crash=0立即抛物·D6⑩）
  var J_DEF = 2;               // N·s 给推力（原同冲量·D7⑨：仅坡=0出现·坡≠0隐藏；对比序列锁同值）
  var V0_DEF = 1.0, V0_MIN = 0.2, V0_MAX = 3;   // D13轮8#6：初始速度模默认/范围（m/s·0.3s坡道拉至v0·甩阈v0>μ板·g·0.3≈1.47涌现）
  var F_BRAKE_DEF = 0.5;       // N D52轮46项⑦→D54轮49项②（蔡总12-04 13:52#2拍板 3→0.5＝刹车距离约变长6倍）：刹车踏板恒定制动力单源（与运动方向相反·与地面摩擦叠加合成减速度 a=(F刹+μ_k·mg)/m·μ_k=μ/K_STATIC；刹停距离 s=m·v0²/(2(F刹+μ_k·mg))·坡0锁μ0.03 m=1 v0=1 → ≈0.65m·仍随m单调增）
  var PUSH_T = 0.3;            // s 推力有限时长（轮5#6：0.3s内F=J/0.3·a=F/m−摩擦·|a|>μ板·g砝码才滑出；静持轻推同改有限时长ramp禁瞬时Δv尖峰）
  var TAP_V0 = 0.3;            // m/s 坡≠0静持时start自动轻推末速（D7⑨·clip s1-tap·轮5#6改PUSH_T内线性ramp至此值）
  var FRONT_AXLE_SC = 48;      // sc 前轮心轴向偏移（cart_bed前轴距 wb=W×0.32=150×0.32·契约同源）
  var WHEEL_R_SC = 17;         // sc 轮半径（cart_bed wheelR=17sc契约同源·轮6#1：碰撞参考点＝前轮最前缘x＝前轮心x＋轮半径）
  var MU_FLAT_DEF = 0.6, H_DEF = 150, SHAPE_DEF = 'straightAng', WN_DEF = 0;   // 滑杆默认＋初始砝码0枚（轮4#9）；D47轮42项①：默认形状＝变角直坡 straightAng（坡度角滑杆·D46 straight45 被其θ=45特例覆盖）；D49轮44项④：坡段μ滑杆已删（旧坡段μ默认常量随之废）；D52轮46项④：默认水平μ 0.35→0.6（蔡总拍板·单源＝本常量·resetAll/html初值/读数同源）
  var ANG_RUN_FRAC = 0.62, DEG_DEF = 10, DEG_MAX = 45;   // D47轮42项①：straightAng 两阶段单源常量——run0=0.62×trackLen（与库SF同值）；θc＝两阶段分界（tanθc=H_max/run0·θ≤θc 高度随角度增长/run恒run0·θ>θc 高度封顶/run收缩·θc数值随视口≈14°与默认角解耦）；D52轮46项④：默认坡度角 14→10（蔡总拍板·10°<θc 落高度增长段·tan10°≈0.176＞坡μ0.05→必滑）；滑杆上限45°（tan45°=1＞μ上限0.8→θ>38.7°全μ必滑）
  var MU_SLOPE_FIX = 0.05;     // D49轮44项④单源（蔡总12-03 11:05#5＋12:43#2#3裁决）：坡段μ固定0.05不可调（任何场景含hPx=0）·旧轮6#6「坡=0两段μ锁定」机制整体废＝只剩水平段一条μ滑杆全场景可调；物理后果＝tanθ>0.05（θ>约2.9°）坡道必滑·坡上停驻只由抱死(+0.35→0.40)/倒置(+0.6→0.65)附加μ造成
  var MU_PULL_TEACH = 0.15;    // D62轮57项④单源（蔡总12-07 08:26 B方案裁决）→D64轮59项④改值（蔡总12-07 16:10裁决·μ用0.15）：坡=0（hPx=0）测力计挂钩成功→水平μ托管此教学值（滑杆disabled＋读数显0.15·脱钩恢复 MU_H0_LOCK/muFlatAdj）——旧0.30 破静需拖≈130px 门槛过高（蔡总真手拖不出拉力涨落），0.15 破静 stretch≈fmax/K_PULL=0.15·9.8/0.05≈29.4px（+pullRestLen≈42px）可见可达；坡>0 挂钩不托管（用户滑杆值照旧）
  var MU_H0_LOCK = 0.03;       // D52c轮47项④单源（蔡总12-04 00:04#④逐字锁定值0.03·旧0.05废）：坡=0（hPx=0 纯水平/踏板巡航模）水平μ锁定此值不可调——滑杆 disabled＋指示显锁值＋S.mu.flat 单源写入；坡>0 滑杆照旧可调（含μ=0 zeroUniform 教学场景）；resetAll 按最终坡度分派（坡=0→MU_H0_LOCK·坡>0→MU_FLAT_DEF）
  var CART_H_SC = 2 * 17 + 8 + 44 + 44 * 0.42;   // 车高sc单位单源（cart_bed契约：轮径34＋底8＋车身44＋驾驶室顶 rise 44×0.42≈104.5·轮4#2⑤倒置/挡块共用）
  var CART_LEN_SC = 150;       // sc 车长（cart_bed W=150sc契约单源·轮6#9短绳自然长=车长×METER_ROPE_FRAC用）
  var BLOCK_H_FRAC = 0.8;      // 挡块高上限＝车高×0.8（轮4#5单源）
  var BLOCK_BAND = 56;         // px 挡块松手激活判定路面带（带内吸附碰撞激活·带外惰性停置可再拖·轮4#5）
  var SLOWMO = 0.2;            // 慢放倍率（只缩每帧推进仿真时间）
  var V_PULL = 1.0;            // m/s 轮6#10助匀速拉车速单源（拉意向＝匀速±V_PULL·鼠标快慢不决定速度）
  var V_RAMP = 0.2;            // s D15轮10#5②：助匀速v目标坡道渐变时长（禁瞬跳·速率=V_PULL/V_RAMP线性逼近目标）
  var K_STATIC = 1.1;          // D22轮17#8静/动比单源常量：滑杆＝μ_s材质单源·滑动摩擦＝μ_s/K_STATIC·N·天花板/hold阈值＝μ_s（破静掉格1−1/1.1可见·旧MU_S_ADD峰值附加废）
  var PEAK_T = 0;              // s D66轮61项①归零（蔡总2026-12-07 23:08#1「到达最大静摩擦的时候，立刻就开始回落了，而不是…等了大概一秒才开始回落」＋23:26「我指的就是 0.8 秒的空等…当拉力达到最大静摩擦力的时候，开始回落…不要，当达到最大静摩擦力的时候，还得等一下才回落。**因为这本来就应该是一个连续的过程**」）——旧 0.8（D65轮60项② 主会话自加「顶点停留加长」·非蔡总要求）＝顶点空等 815ms 的唯一来源（主会话真pointer实测 tTgtPeak1519ms→tFallStart2334ms）；归零后峰值仍不丢＝回落插值起点 kf=0 承担（pullMuEff 返回 μ_s⇒破静帧三值同高 fmax），次帧起 fallT 递增⇒μ 线性降⇒连续回落（回落时长 PULL_FALL_T=0.4 蔡总23:26 确认不动）。peakT 字段与递减行/13处清零点全部保留（append-only·恒0 no-op）
  var PULL_RISE_T = 1.2;       // s D65轮60项①单源（蔡总21:17认可）：施加拉力升力速率受控标称时长＝拉力从0升到 fmax 所需物理时间——速率上限 = fmaxP/PULL_RISE_T（N/s·按当前位置 fmaxP 动态算＝坡道/载荷变化自洽）。设计哲学与既有 V_PULL「鼠标快慢不决定车速」同一抽象＝**鼠标快慢不决定力的上升快慢**（任何拖速下升力过程都完整可见）；吃物理dt→慢放0.2x 自动拉长至6s墙钟
  var PULL_FALL_T = 0.4;       // s D65轮60项②单源（蔡总21:17认可）：破静后回落时长——运动支有效μ 由 μ_s 线性降至 μ_k＝μ_s/K_STATIC（拉力与条A 同步 fmax→fmax/K_STATIC 单调降·条B恒 fmax·标签切「滑动摩擦」）；递增用物理dt 恰1处（physicsSub 内·条件＝已过峰值窗∧mode==='pulling'∧车在动∧fallT<PULL_FALL_T）→慢放0.2x 自动拉长至2s墙钟
  var K_PULL = 0.05;           // N/px D48轮43项②：弹簧张力刚度单源 F_app=K_PULL·stretch（stretch=手距−自然长 clamp≥0）
  var F_APP_MAX = 15;          // N D48轮43项②：施加力上限（须≥15：case14上坡破静阈 fmax+mg·sinθ+0.3≈11.87N）
  var METER_ROPE_FRAC = 0.5;   // D15轮10#3：短绳自然长＝车长×0.5（单源·旧0.25已废）
  var METER_SMOOTH = 0.25;     // D13轮8#5：表位低通平滑系数/帧（表位=钩点+绳长沿拉向·鼠标抖动不晃表）
  var PULL_BACK = 4;           // px D13轮8#5：intent滞回——明显回拖向车阈值（微抖/停住不断拉·旧STILL_MS超时分支已删）
  var DWELL_MS = 300, DWELL_DX = 3;   // ms/px D15轮10#5①：intent双向最小dwell 0.3s＋位移阈（候选方向持续≥DWELL_MS且累计位移≥DWELL_DX才切换mode·防逐帧颤振）
  var UNHOOK_UP_DY = 30;       // px D17轮12#2：unhook只认上＝鼠标y高于车bbox顶−30px（旧上挪−20px即时脱已废·左右拉任何距离保持挂钩）
  var METER_BAND_X = 60;       // px D15轮10#4：engage侧带＝车bbox水平外扩60px＋垂直车高带；出带（鼠标x越界）/上挪=unhook回竖放自由拖
  var METER_GUARD_R = 200;     // px D16轮11#1：鼠标入带engage守卫＝表体中心距车bbox最近点≤200px才认鼠标条件（防横穿误触·钩重叠/钩点侧带两旧条件不受守卫）
  var METER_ENG_T = 0.15;      // s D16轮11#2：engage瞬间吸附动画时长（easeOut拖拽位→稳态位·禁瞬跳·旧snap直达已废）
  var METER_DOCK_T = 0.5;      // s D62轮57项②单源：踏板按下自动脱钩→测力计飞回顶部器材托盘动画时长（easeOut·禁瞬跳/禁渐隐·wSnap 帧步长同款）
  var METER_DOCK_CELL = 2;     // D62轮57项②单源：托盘测力计格下标——依据 drawDockBar（cells[2] 渲染 PROPS.meter_side 缩略·cells[0]测速/1挡块/3砝码）＝飞回目标格与缩略绘制共用同一下标（禁硬编码猜测）
  var UNHOOK_HOLD_T = 0.2;     // s D16轮11#3→D17轮12#2：unhook滞回＝上移（y<bbox顶−30px）持续≥0.2s才unhook（回位即清计时·D16 x出带滞回已废＝左右拉保持挂钩）
  var A_UNI = 0.15, T_UNI = 0.5;   // 匀速判定 |a|<阈值 持续0.5s
  var V_EPS = 0.02;            // m/s 静止判据
  var TH_TOP = 0.06;           // rad D45轮40：坡顶阶段角阈＝缓坡坡顶近平台段；D47轮42项②：已出 tapPillOn 判据（药丸扩任意坡停驻）——保留常量＋thTop()导出＝case28(a)坡顶段证据/坡中段取样参照
  var TAP_PILL_LABEL = '轻推'; // D45轮40：坡顶停驻轻推药丸文案（样式照开始药丸token·位置共用startBtnRect单源）
  var SOFT_RESET_LABEL = '重新开始', SOFT_ZERO_T = 10;  // D49轮44项③→D52轮46项②→D53轮48项④（蔡总12-04 09:09#4#5#7三合一裁决）：文案「重新开始」（纯艺术字无背景胶囊·位置＝器材托盘正下方水平居中·点击语义不变＝resetRun(true)）；门槛5→10s·计时起点改 run 起跑（S.tRun·非匀速判定起点 S.uniformT）∧仍前进（|v|>V_EPS）；判定体纯运动态＝零读参数（调坡/μ/复选/踏板永不隐钮·单源见 softResetOn）
  var PROBE_HZ = 10;           // 探针电子数显采样
  var PROBE_MAX = 6;           // 探针实例上限（防clutter）
  var BLOCK_MAX = 2;           // 挡块实例上限（D6⑨）
  var METER_MAX = 1;           // 测力计实例上限（D6⑨）
  var SNAP_R = 60;             // px 探针落轨吸附半径（D6⑦：半径内吸附s·半径外整车自由位）
  var V_PROBE_MAX = 8;         // m/s 测速满量程
  var TRANS_MS = 600;          // 场景飞入飞出 ms（锁输入）
  var SLOPE_TH = 0.045;        // 坡/水平分界角（track_slope 同值）
  var CART_S0_SLOPE = 24;      // px 坡顶释放位（弧长）
  var CART_S0_FLAT = 40;       // px 平面冲量释放位
  var PANEL_TOP = 12;          // px D18轮13#3：面板顶缘单源＝左上数据框top＝曲线框top（常规屏上沿齐平≤1px·窄屏曲线框落数据框下方+8避器材dock·resize/全屏按此重算）

  /* 物理量编码色（全章统一·设计书块3）：速度=蓝/摩擦阻力=橙红/重力=深灰/支持=绿/拉力=琥珀（轮6#8：合净力复选+紫色箭头已砍净） */
  var COL = { v: '#2563eb', fric: '#ea580c', grav: '#4b5563', norm: '#16a34a', pull: '#b45309' };

  /* ===== 画布脚手架 ===== */
  var cv = document.getElementById('scene');
  var ctx = cv.getContext('2d');
  var W = 960, H = 540, DPR = 1, dirty = true, lastNow = 0;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function sfx(name) { if (!S.muted && window['play' + name]) { try { window['play' + name](); } catch (e) {} } }

  /* ===== 状态 ===== */
  var S = {
    hPx: H_DEF, shape: SHAPE_DEF,             // 坡高px/坡形（默认直坡·常量单源）；D47轮42项①：straightAng下hPx＝派生值H(θ)（rebuildGeom单源重算）
    slopeDeg: DEG_DEF,                        // D47轮42项①：坡度角（整数度0..45·仅straightAng用＝滑杆状态单源·默认14＝θc取整两阶段分界）
    mu: { slope: MU_SLOPE_FIX, flat: MU_FLAT_DEF },   // 分段μ两组（坡段＝D49轮44项④固定0.05单源不可调＋水平段连续可调·默认常量单源）
    muBed: MU_BED_DEF, wN: WN_DEF, wNReq: WN_DEF, jImp: J_DEF,  // μ板常量(轮4#3=0.5)/砝码数(当前在板)/请求数(重置重坐·轮4#8保留)/给推力
    jMode: 'j', v0Set: V0_DEF,                // D13轮8#6：坡=0起步双模（'j'=推力N·s／'v0'=初始速度m/s·滑杆单位范围随模切换）
    car: { sp: CART_S0_SLOPE, v: 0, a: 0, spin: 0, moved: false },   // sp=弧长px v/a=m/s制
    held: true,                             // D6⑤：初始/重置后车held坡顶待命v=0积分器暂停；点开始才释放
    push: { active: false, mode: 'impulse', t: 0, Fpeak: 0, F: 0 },   // 轮5#6：有限时长推力（impulse=给推力J 0.3s恒力F=J/PUSH_T／tap=D48轮43外推力0→Fpeak线性ramp(PUSH_T)再0正常积分（Fpeak=fmax+2m·TAP_V0/PUSH_T·tapArm单源）／v0ramp=D13轮8#6 0.3s线性ramp至S.v0Set·F=当前外推力瞬时值（gripReadout读））
    pedal: { throttle: false, brake: false },   // D52轮46项⑥⑦：水平模式踏板按住态（油门＝0.3s ramp至v0Set后巡航锁速／刹车＝恒力F_BRAKE_DEF减速·互斥·按住语义pointerdown/up·仅hPx=0生效可见）
    weights: null,                          // 脱离砝码堆 {x,y,vx,vy,freeze,landed,n}（y=底柱顶世界坐标·底= y+单柱高）
    pull: { active: false, dragging: false, mode: 'idle', F: 0, Fsmooth: 0, dir: 1, peakT: 0, fallT: 0, lastDist: 0, cand: '', candT: 0, candD0: 0 },   // 轮6#10意向状态机：mode idle→pulling→coasting→idle（D15轮10#5①：双向dwell候选 cand/candT/candD0·防逐帧颤振）；D65轮60：Fsmooth＝升力速率受控后的施加拉力（项①·slew rate limiter·初值0·清零点与 F=0 逐处对齐）／fallT＝破静后回落计时（项②·0→PULL_FALL_T·破静边沿置0）
    blocks: [],                             // 挡块实例（轮4#5）：激活{active:true,sp}=吸附路面带碰撞／惰性{active:false,x,y}=停置自由位可再拖；上限2·拖回dock删除
    meter: { on: false, x: 0, y: 0, hy: 0, hooked: false, dragging: false, side: 1, engT0: 0, engX0: 0, engY0: 0, outT: 0, ptrX: 0, ptrY: 0 },   // 测力计实例（顶部器材条拖出·上限1·side=表在车侧(+1左/-1右)·D16轮11：engT0/engX0/engY0=engage 0.15s吸附动画起止（旧snap瞬跳已废）·hy=D22轮17#9挂钩态表位y低通/动画派生（切向）·outT=D17轮12#2上移unhook滞回计时（tick每帧推进）·ptrX/ptrY=最近鼠标位）
    probes: [],                             // [{sp,v,hold,passed,free,fx,fy}] 多实例（free=轨外整车模式）
    slow: false, diagram: false, narr: true, muted: false,
    locked: false, upright: false,          // P12车轮抱死／D7⑦倒置（轮朝上·180°车顶触路·轮7#6 μ_eff=μ路+0.6 clamp≤1.5）
    lockSoft: false,                        // 轮7#4：低速抱死（勾选瞬间v<1.0）＝减速限抓力内（μ_eff≤max(路μ,μ板)·砝码不甩）
    values: true,                             // D7④：探针显隐复选已砍（实例常驻可拖）；轮6#8：合净力复选已砍（面板＝数值/车轮抱死/倒置）
    markOn: false, marksDrawn: 0,             // D51轮45项①：标记选框（勾选＝合格停稳画车前端竖虚线＋「第N次」·数据常记勾选只控渲染）／本帧实绘标记数（probe case37渲染断言）
    run: false, tRun: 0,
    uniformT: 0, uniform: false,
    axis: 't',                              // 曲线横轴 t/s
    wDrag: null,                            // D14轮9#1：砝码拖拽幽灵位 {x,y}（weightAdd=dock缩略拖向车／weightTake=板上砝码拖离车·onUp判定+1/−1）
    wSnap: null,                            // D15轮10#2：砝码吸附动画 {x0,y0,tx,ty,t}（松手接收区内→幽灵动画飞板中叠放位→addWeight(1)）
    meterDock: null,                        // D62轮57项②：踏板按下自动脱钩→测力计飞回托盘动画 {x0,y0,tx,ty,t,e}（tick dtReal 帧步长推进·easeOut·到位 meter.on=false＋归 null）
    ps: { mode: 'idle', idx: -1 },
    trans: { t: 0, dir: 'in', active: true, cb: null }   // 飞入飞出600ms锁输入
  };
  window.C8S1_MOTION = S;

  /* ===== MRR 电平/脉冲（core 每 tick 写·GuideEngine 只读） ===== */
  var RS = {
    v: 0, a: 0, spFrac: 0, muSlope: MU_SLOPE_FIX, muFlat: MU_FLAT_DEF, muBed: MU_BED_DEF,
    hPx: H_DEF, shape: SHAPE_DEF, weights: WN_DEF,
    probeCount: 0, uniform: false, slow: false, diagram: false, narr: true,
    pull: false, pullF: 0, onFlat: false, running: false, stopped: false, idle: 0,
    /* D49轮44项②引导提醒计时电平（s1-guide 新 trigger 源＝guideArmed∧guideT>=12·旧 idle>12&&hasStarted 已删·idle 字段本身保留） */
    guideArmed: false, guideT: 0,
    /* 脉冲（1s自动归零）；brakeStop＝挡块急停触发（s1-c2语音链承载）；tap＝坡≠0静持轻推（D7⑨s1-tap）；limitFull＝器材满员（D7②语音一句） */
    start: false, pushDone: false, tap: false, limitFull: false, stopRough: false, stopSmooth: false, zeroUniform: false,
    v0Run: false,                           // D13轮8#6：v0模推毕脉冲（clip s1-v0「同初始速度时甩不甩只看加速度」）
    grip: false,                            // D20轮15#2：持住态μ滑杆变动脉冲（clip s1-grip「静摩擦会自己调节大小，μ只决定它的上限」）
    inertiaHold: false, flipGrip: false,   // 轮7#5多载弱推不甩(s1-inertia)／轮7#6倒置车顶蹭地摩擦大增(s1-flip)
    detachStay: false, detach: false, crashFly: false, crash: false, brakeStop: false,
    probeHit: false, probeThird: false, uniformPull: false, weightPullUniform: false, muUniform: false,
    /* D48轮43新脉冲（guide-data 25条改稿配套）：slopeHold=坡道段停驻边沿／breakStatic=破静瞬间（tap或pull共用·边沿一次）／drag×4=各器材抓起每次一次／
       flatWeights=坡0车上有砝码每session一次／muSettle·slopeZero·slopeNonZero=滑杆调完停1s防抖／slowOn=放慢0.2×开启 */
    slopeHold: false, breakStatic: false, dragWeight: false, dragScale: false, dragBlock: false, dragProbe: false,
    flatWeights: false, muSettle: false, slopeZero: false, slopeNonZero: false, slowOn: false,
    /* D51轮45新电平/闩：markOn＝标记选框电平（repeat:true引擎上升沿＝每次勾选都播·非pulse防1s归零假沿）；chain1/2/3＝教学链闩（repeat:false+queue:true·
       引擎排队重判要求电平持续到派发→vB __gvbClipHook 消费后清·硬重置随 GUIDE_RESET 重武装）；
       D54轮49项④：markOff＝取消勾选边沿脉冲（事件型一次·pulse与dragWeight同模式·markOn电平语义零改）；
       D54轮49项⑤b：muZero＝水平μ调至0防抖脉冲（muSettle同源1s·两clip独立互不替代） */
    markOn: false, markOff: false, muZero: false, chain1: false, chain2: false, chain3: false,
    /* D55轮50项④：水平刹车教学链电平 chain4~7（同chain1-3消费即清机制）＋brakeChainStep 只读镜像（探针） */
    chain4: false, chain5: false, chain6: false, chain7: false, brakeChainStep: 0,
    /* D60轮55：blockGuide＝挡停播报播完接引导句闩（项③·repeat:false+queue:true·消费即清·每硬重置周期恰一次）＋hookPull＝测力计勾住＋拉动电平镜像（项⑤·syncMRR单源·uniformFlatFired闩生效期恒false） */
    blockGuide: false, hookPull: false,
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
  var shLatch = false, bsLatch = false, flatWeightsFired = false;   // D48轮43：slopeHold/breakStatic边沿闩（车动/破静后置回false再arm）＋flatWeights session一次闩（重置不清）
  var pullBrkLatch = false;    // D65轮60项①：pull 破静专属闩（**与 bsLatch 解耦**）——唯一职责＝峰值窗 peakT／回落计时 fallT 的置位边沿守卫（恰1处）；置位＝pull 破静支；清零＝pull 静持支／非 pull 静持支／resetRun（与 bsLatch 同点位）。根因：旧式 bsLatch 与轻推 tap 共用（tap 置 true 却不置 peakT·车运动期不重新 arm）⇒ 拉动若非「干净静止＋bsLatch=false」入口则 peakT 永不置位＝蔡总2026-12-07 21:01「我能看到他从小值滚动到大值，却看不到他从大值回滚到小值」的直接理由（峰值窗从未被触发）
  var muSettleT = 0, slopeSettleT = 0;                              // D48轮43：滑杆停1s防抖timer句柄
  /* ===== D51轮45 B批：标记计数＋三步教学播报链（蔡总12-03裁决·B批） =====
     标记：条件A（与 softResetOn 显示条件同源＝hasStarted ∧ !held ∧ sp≥S_SPLIT ∧ |v|≤V_EPS）上升沿 ∧ 本次真跑过（runMoved闩）→
     记车前端停点（sp＋停时x）；数据常记·勾选只控渲染；软重置保留／硬重置清空；取消勾选隐藏·再勾恢复。零μ匀速永不停＝不计·坡道停驻 sp<S_SPLIT＝不计。
     教学链：step0→1 首次μ_flat>0水平停稳→chain1（记d1/μ1）；step1→2 下次停稳 μ2<μ1 ∧ 实测 d2>d1 →chain2（d2≤d1 禁播＝知识点保真·链留step1可重试）；
     step2→3 μ=0匀速建立（zeroUniform上升沿）：zeroFlat已消费（乱序早烧）→直接3s计时；未消费→等 vB-core __gvbClipEndHook('s1-zeroFlat') 音频完→3s→chain3；
     25s看门狗兜底＝引擎 queue 重判掉clip（zeroUniform脉冲1s过期）时 chain3 仍可走通（旁路静默·主路＝音频完+3s契约不破）。
     防双播：chain1/chain2 触发瞬间清同一停稳事件的 stopRough/stopSmooth 脉冲（替代＝每停稳至多一条播报；旧脉冲发射代码与触发词零改——
     自然摩擦停本就不过 onRunStop vOld≥0.3 闸（D50实证）·仅撞块停稳会双源·suppress 单点收口）。
     链状态不入 RS：resetRun 的 RS wipe 会把数值/闩全清＝链生命周期（软重置保留）必须由独立闭包对象承载。 */
  var marks = [];
  var brakeStopN = 0;   // D52c轮47项③：水平模式刹车/停止标记配对计数（刹车N↔停止N 同N·取消勾选/硬重置归零）
  var chain = { step: 0, d1: null, d2: null, mu1: null };
  var zeroFlatConsumed = false, pendingChain3 = false, chain3Timer = 0, chain3Watchdog = 0;
  var runMoved = false, prevStopA = false, prevZeroUni = false;
  var CHAIN3_DELAY_MS = 3000, CHAIN3_FALLBACK_MS = 25000;
  /* D56轮51项①：chain2 一次性派发闩（clipHook 's1-chain2' 派发即置·chainHardReset 清）——chain2 每硬重置周期至多派发一次（钉死重播边沿·与μ=0 settle互斥双保险） */
  var chain2Dispatched = false;
  /* ===== D55轮50项④：水平刹车教学链（chain4~7）闭包状态 =====
     step: 0未武装→4（chain3派发后首次坡调0武装·播chain4）→5（首次完整「油门起步→刹车闩→v=0自解」刹停·记d1/w1·播chain5）→6（再刹停∧砝码增多∧d2>d1·播chain6）→7（chain6播完+真实2s·播chain7）；
     d＝刹停距离物理米 (停止sp−刹车sp)/PXM＝markDistPairs 同公式单源（marks清空不影响链比较）；w1＝首次刹停时砝码枚数；
     d2≤d1 或砝码未增＝禁播chain6（知识点保真）回落通用词·链留step5可重试；
     chain3Dispatched＝s1-chain3 派发闩（clipHook消费即置）——chain3从未播过＋坡调0＝不武装（刹车链永不跳级·D52c坡0禁坡链语义零改）；
     chain7 延时机制＝chain3+3s 同款镜像（CHAIN7_DELAY_MS=2000 单源·clipEndHook('s1-chain6')→2s→chain7·25s看门狗兜底）；
     markOnSilent＝自动勾选静默闩（autoCheckMark 期间 RS.markOn 恒false＝引擎不见上升沿＝不播markOn·手动取消勾选/硬重置解除） */
  var brakeChain = { step: 0, d1: null, d2: null, w1: null };
  var brakeSp = null, brakeUsed = false;
  var chain3Dispatched = false;
  /* D56轮51项②方案A：chain4 延到 slopeZero 播完再派发——chain4Dispatched＝派发闩（onSlopeZeroAudioEnd 主路/看门狗兜底 两路共用·置位即清看门狗·chainHardReset 清）；
     chain4Watchdog＝slopeZero end 钩悬挂（音频error/挂起）兜底句柄·CHAIN4_FALLBACK_MS(15s)超时仍武装未派发即补派发（同chain3/chain7看门狗先例） */
  var chain4Dispatched = false, chain4Watchdog = 0;
  var CHAIN4_FALLBACK_MS = 15000;
  /* D57轮52项②（蔡总12-05 14:27#2）：提前调坡仍按顺序接链——chain3ReplayPending＝chain3 顺序补播闩。
     武装闸放宽后（教学已进到「减μ更远/零匀速」阶段即武装），若坡→0 时 chain3 尚未派发（chain3Dispatched=false ∧ chain.step>=2）＝用户没等 zeroFlat/chain3 播报结束就调坡，
     此闩置位：①updateChainAndMarks 的「坡=0 禁链」电平清除对 chain3 豁免（电平须持续到派发·queue 重判契约）；②armChain3 侧挂起的 pendingChain3/chain3Timer/chain3Watchdog 就地作废（补播改走 slopeZero 播完单源·防 chain3 抢在 slopeZero 前播＝乱序）；
     ③onSlopeZeroAudioEnd 先补派 chain3（dispatchChain3Replay）·chain3 播完（clipEndHook('s1-chain3')→onChain3AudioEnd）再 dispatchChain4＝顺序 slopeZero→chain3→chain4 不跳级不丢；
     chain3 已派发（正常等播报结束路径）＝闩恒 false·slopeZero-end→chain4 现状零改；硬重置清。
     D61轮56项①（蔡总12-06 23:59#1）：补播改静默补进——chain3 语音与 slopeZero 语义重复（补播场景＝用户已提前调坡零）→dispatchChain3Replay 不再派发 chain3 音频，chain.step=3＋chain3Dispatched 置位＋闩消费即清＋直 dispatchChain4＝顺序 slopeZero→chain4；本闩既有职责（豁免/作废挂起计时）保留·正常路径 chain3 自然播零改。 */
  var chain3ReplayPending = false;
  var pendingChain7 = false, chain7Timer = 0, chain7Watchdog = 0;
  var CHAIN7_DELAY_MS = 2000, CHAIN7_FALLBACK_MS = 25000;
  var markOnSilent = false;
  /* D60轮55项③：挡停接引导句——blockStopPending＝撞块急停武装（stopRough/stopSmooth/crashFly 播完 end 钩消费→RS.blockGuide；μ=0/onRunStop早退/suppress抑制＝作废清；chainHardReset 清）；
     blockGuideDispatched＝s1-blockGuide 派发闩（clipHook 消费即置·每硬重置周期恰一次·chainHardReset 清）；项⑤：uniformFlatFired＝s1-uniformFlat 一次性闩（同款·防20.33s长句反复播） */
  var blockStopPending = false, blockGuideDispatched = false;
  /* D62轮57项①：crashStopCtx＝撞块致停语境单源旗（physicsSub 撞块急停点包裹 onRunStop 调用·置位/复位各恰1处）——onRunStop 首行守卫据此不清 blockStopPending（真根因A：撞块语境 S.car.moved 已 false→旧无条件清＝引导句永不接）；
     BLOCK_GUIDE_DELAY_MS/blockGuideTimer＝挡停播报真播完后隔 2s 再接引导句（蔡总07:20「隔个两秒」·chain7 CHAIN7_DELAY_MS 同款 setTimeout 写法·chainHardReset 清） */
  var crashStopCtx = false;
  var BLOCK_GUIDE_DELAY_MS = 2000, blockGuideTimer = 0;
  var uniformFlatFired = false;
  /* D48轮43项②破静力模型单源三件套：短绳自然长（弹簧rest·旧ropeWith内联算式收编）／坡设置（直坡=坡度角deg·其余=坡高px·tapPillOn/防抖分支/slopeHold共用）／
     轻推武装 tapArm＝F_tap 0→Fpeak线性ramp(PUSH_T)再0——算术依据：净冲量≈原运动学冲量 (F_peak−fmax)·PUSH_T/2 ≈ m·TAP_V0 → F_peak = fmax + 2m·TAP_V0/PUSH_T */
  function pullRestLen() { return CART_LEN_SC * L.cartScale * METER_ROPE_FRAC; }
  /* D63轮58项①②单源谓词：破静峰值窗在位＝peakT>0 ∧ 仍在拉意向（pulling）——physicsSub 运动分支（pullMuEff）与 gripReadout 滑动支（条A值/标签）同读此函数（禁两处各写一份表达式）；
     mode 守卫＝松手 coasting/脱钩归 idle 后窗立即失效（摩擦回 μ_k 语义·与 D48 前行为一致·防「车滑行中仍标实时静摩擦」）；
     D65轮60项①：置位点仍恰1处＝physicsSub pull 破静支（|v|<V_EPS ∧ |driveP|>fmaxP），但**已与 bsLatch 解耦**——旧式 `if (!bsLatch) { …peakT = PEAK_T; }` 中 bsLatch 与轻推 tap 共用闩（tap 置 true 却不置 peakT·且车运动期不重新 arm）⇒ 一次拉动若不是「干净静止＋bsLatch=false」入口则 peakT 永不置位＝蔡总2026-12-07 21:01「我能看到他从小值滚动到大值，却看不到他从大值回滚到小值」的真根因（峰值窗从未被触发·非「触发了但太快」）；bsLatch 现仅保留其防重复 pulse('breakStatic') 职责（tap/pull 共用闩语义逐字零改）；
     D66轮61项①：PEAK_T 归零后 peakT 恒0 ⇒ 本谓词恒 false。**保留定义与全部引用点（physicsSub fallT 递增守卫／gripReadout 的 peak 标签支）＝append-only no-op·删则牵连面大易回归**（禁删） */
  function pullPeakActive() { return S.pull.peakT > 0 && S.pull.mode === 'pulling'; }
  /* D66轮61项②单源谓词：回落窗在位＝**本次拉动已破静**（pullBrkLatch）∧ 仍在拉意向（mode==='pulling'）∧ fallT<PULL_FALL_T。
     根因（真因3·蔡总2026-12-07 23:08#2「无论踩油门还是车从坡顶往下滑的时候，滑动摩擦力怎么跟最大静摩擦力相等呢…应该要略小于最大静摩擦力才对呀」）：
     旧 pullMuEff 第二分支只以 `S.pull.fallT < PULL_FALL_T` 为判据，而 fallT=0 有**两义**（「回落窗刚开始」／「从未拉动过」）——
     油门巡航／坡顶下滑／自由滑行等非拉动场景 fallT 恒0（递增行要求 mode==='pulling'）⇒ 永命中插值起点 kf=0 ⇒ 返回 μ_s ⇒ gripReadout 滑动支 f＝μ_s·N＝fmax（主会话实测 A_throttle ratio=1.0000／B_slope ratio=1.0000·应 1/1.1=0.9091），
     且与力图摩擦箭 fkin＝μ_k·N 互相矛盾（同屏面板 8.82 vs 箭头 8.02）。加 pullBrkLatch 守卫后非拉动场景一律走 μ_k 稳态支。
     **physics（pullMuEff）／gripReadout（滑动支经 pullMuEff）／力图 fkin（经 pullMuEff）三处必须同读此单源（D63教训·禁两处各写表达式）** */
  function pullFallActive() { return pullBrkLatch && S.pull.mode === 'pulling' && S.pull.fallT < PULL_FALL_T; }
  /* D66轮61项④单源谓词：拉动序列在位＝active ∧ mode==='pulling'（升力／破静／回落／稳态全程）。
     根因（真因2·删空等的前置陷阱）：旧 updateDisp 锁目标条件挂在 pullPeakActive() 上，PEAK_T 归零后升力期退回 τ=DISP_TAU=0.14s 指数平滑
     ⇒ 对匀速上升目标产生稳态滞后＝速率×τ＝(fmax/PULL_RISE_T)×0.14（μ0.15场景实测 maxLag=0.2448N·理论0.2573 吻合）⇒ 显示峰值只到 ~1.95、永远到不了 fmax＝D63/D64 反复修的「看不到满值」老问题回归。
     认识：物理层已做速率受控（升力 PULL_RISE_T／回落 PULL_FALL_T 均吃物理dt），显示层再叠一层 τ 平滑＝双重平滑（纯冗余且制造滞后）⇒ 拉动序列期间显示直读物理值；非拉动场景（油门/坡滑/coasting）保留 τ 指数平滑＋SIM_DT 慢放联动（D63项③零改）。 */
  function pullSeqActive() { return S.pull.active && S.pull.mode === 'pulling'; }
  /* D65轮60项②单源函数→D66轮61项②改造：运动支有效μ——回落窗内（pullFallActive）＝μ_s→μ_k 线性（kf=fallT/PULL_FALL_T·拉力与条A fmax→fmax/K_STATIC 单调降）；其余一律 μ_k＝μ_s/K_STATIC（与 D63 前旧稳态同式零改）。
     删除的 `if (pullPeakActive()) return mu;` 支＝PEAK_T=0 后死代码（peakT 恒0），其「峰值＝μ_s」职责由插值起点 kf=0 承担（破静帧 fallT=0 ⇒ 返回 μ_s ⇒ 三值同高 fmax·峰值不丢）。
     **physicsSub 运动支／gripReadout 滑动支／力图 fkin 三处必须同读本函数（D63教训·禁两处各写表达式）** */
  function pullMuEff(mu) {
    if (pullFallActive()) { var kf = S.pull.fallT / PULL_FALL_T; return mu * (1 - kf) + (mu / K_STATIC) * kf; }
    return mu / K_STATIC;
  }
  /* D64轮59项③单源显示夹→D66轮61项④改无条件：拉力显示值 S.pull.F 夹到 ≤ 天花板（蔡总15:21「测力计表针不该超过最大静摩擦」）——只作用于显示（S.pull.F 供 gripReadout ext／dispReadout 读），不夹物理 Fsmooth/Fapp/driveP（运动学零回归）；三处 S.pull.F 写点（静持/破静/运动）同调本函数（调用点逐字保留）。
     旧式 `pullPeakActive() ? Math.min(v, fmaxP) : v` 在 PEAK_T=0 后恒走透传支⇒快甩破静帧过冲（Fsmooth 跳至 Fapp·主会话实测 5.65N）复现⇒改无条件 min。
     **天花板含坡道重力补偿（＝与旧式逐调用点等价性核验结论·禁简化为裸 fmaxP）**：静持支 |Fg+dir·Fsmooth|≤fmaxP ⇒ Fsmooth ≤ fmaxP＋|mg·sinθ|；运动支 muPull·N−dir·mg·sinθ ≤ μ_s·N＋|mg·sinθ|——
     坡道上拉（dir 逆重力）时两支真值均可**合法超过** fmaxP（case14 deg45 θ=11.47°·μ_eff0.40·m1.5：fUp＝μ_k·N＋mg·sinθ＝5.239＋2.921＝8.160 ＞ fmaxP＝5.763），裸 min(v,fmaxP) 会把表针永久钉在 fmaxP＝坡道读数差 2mg·sinθ 恒等式被吃掉（diff 3.445 vs 期望 5.842·误差41%）＝D18轮13#1 已验收行为回归。
     水平 θ=0 ⇒ ceil 退化为 fmaxP（＝蔡总15:21 要求逐字成立·快甩过冲照钳）。 */
  function pullDispClamp(v, fmaxP) {
    var thC = GEOM.at(S.car.sp).theta;
    return Math.min(v, fmaxP + Math.abs(carMass() * G * Math.sin(thC)));
  }
  function slopeSettingNow() { return S.shape === 'straightAng' ? S.slopeDeg : S.hPx; }
  function tapArm(m0, fmax0) {
    S.push.active = true; S.push.mode = 'tap'; S.push.t = 0;
    S.push.F = 0; S.push.Fpeak = fmax0 + 2 * m0 * TAP_V0 / PUSH_T;
  }

  /* ===== 轨道几何（PROPS.track_slope.geom 单源·页面禁自算坡几何） ===== */
  var GEOM = null, S_SPLIT = 0, MU_SEGS = [];
  var TAN = { x: 480, y: 400 };              // 轨道地面线中心锚（世界）
  var L = {};                                // 布局（resize全量重算）
  /* ===== D47轮42项①：straightAng 两阶段几何单源（页面唯一算术入口·probe case27(c) pin 独立重算参照） =====
     run0＝ANG_RUN_FRAC(0.62)×trackLen·H(θ)＝min(run0·tanθ, L.hMax)·run(θ)＝θ>0? H/tanθ : trackLen（θ=0→H=0水平）；
     θ≤θc：高度随θ长·run恒run0（tanθ≤hMax/run0 时 min 取前者→run=H/tanθ≡run0）；θ>θc：高度封顶H_max·run=H_max/tanθ收缩＝坡底左移·水平段变长（蔡总12-01 23:20机制逐字） */
  function angTan(deg) { return Math.tan(deg * Math.PI / 180); }
  function slopeH(deg) { return deg > 0 ? Math.min(ANG_RUN_FRAC * (L.trackLen || 1200) * angTan(deg), L.hMax) : 0; }
  function slopeRun(deg) { var h = slopeH(deg); return (deg > 0 && h > 0) ? h / angTan(deg) : (L.trackLen || 1200); }
  function angRun() { return S.shape === 'straightAng' ? slopeRun(S.slopeDeg) : 0; }   // geom opt.run 单源（rebuildGeom/drawTrack 两处同读·非straightAng恒0＝库缺省零diff）
  function rebuildGeom() {
    if (S.shape === 'straightAng') S.hPx = slopeH(S.slopeDeg);   // D47轮42项①：直坡下 hPx＝派生值 H(θ) 单源（物理/布局读 hPx 零改口径）
    var frac = GEOM ? S.car.sp / GEOM.length : 0;
    L.extLeft = S.hPx > 0 ? Math.max(0, Math.round(TAN.x - (L.trackLen || 1200) / 2)) : 0;   // 轮7#1：坡面左延至画布边缘（水平外推px·s=0落x=0·车起点=边缘坡顶）；H=0不外推（左端水平shelf禁·水平态照旧）
    GEOM = PROPS.track_slope.geom({ H: S.hPx, shape: S.shape, len: L.trackLen || 1200, extendLeft: L.extLeft, run: angRun() });   // D47轮42项①：run＝straightAng坡水平跨度（两阶段单源·记忆化key含run）
    /* 轮4#4：held待命车按当前geom(H/shape)实时重摆坡顶/起点（坡高坡形改动跟坡顶·修悬浮）；行程中车保弧长比例 */
    S.car.sp = S.held ? (S.hPx > 0 ? CART_S0_SLOPE : CART_S0_FLAT) : frac * GEOM.length;
    /* 坡/水平分界弧长（|theta|>0.045=坡段·track_slope同判据）；H=0→S_SPLIT=0全平 */
    S_SPLIT = 0;
    for (var i = GEOM.pts.length - 1; i >= 0; i--) { if (Math.abs(GEOM.pts[i].theta) > SLOPE_TH) { S_SPLIT = GEOM.pts[i].s; break; } }
    MU_SEGS = [{ s0: 0, s1: S_SPLIT, mu: MU_SLOPE_FIX }, { s0: S_SPLIT, s1: GEOM.length, mu: S.mu.flat }];   // D49轮44项④：坡段μ＝MU_SLOPE_FIX 单源硬钉（S.mu.slope 恒同值·禁第二写点）
    for (var b = 0; b < S.blocks.length; b++) if (S.blocks[b].active) S.blocks[b].sp = clamp(S.blocks[b].sp, 60, GEOM.length - 20);   // 几何重建激活挡块位clamp
  }
  function muAt(sp) { for (var i = 0; i < MU_SEGS.length; i++) { var g = MU_SEGS[i]; if (sp >= g.s0 && (sp < g.s1 || i === MU_SEGS.length - 1)) return g.mu; } return S.mu.flat; }
  /* 轮7#6单源：μ_eff＝路μ（＋倒置0.6）（＋抱死0.35）clamp≤MU_CAP=1.5；轮7#4 lockSoft（低速抱死）限抓力内＝≤max(路μ,μ板)→|a|≤μ板·g脱离判据不触发 */
  function muEffAt(sp) {
    var mu = muAt(sp), pre = mu;
    if (S.upright) mu += UPSIDE_MU_ADD;
    if (S.locked) mu += LOCK_MU_ADD;
    mu = Math.min(MU_CAP, mu);
    if (S.locked && S.lockSoft) mu = Math.min(mu, Math.max(pre, S.muBed));
    return mu;
  }
  /* 轮6#4去尽头隐形墙：s超轨道长按端点切向水平外推续积分（车可驶出画布·曲线/读数续·重置拉回）；s域内照旧GEOM.at */
  function world(sp) {
    if (sp > GEOM.length) {
      var pe = GEOM.pts[GEOM.pts.length - 1];
      return { x: TAN.x + pe.x + (sp - GEOM.length), y: TAN.y + pe.y, theta: 0 };
    }
    var p = GEOM.at(sp); return { x: TAN.x + p.x, y: TAN.y + p.y, theta: p.theta };
  }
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
    /* D6②→D18轮13#3：读数面板固定左上天空 reserved rect（禁漂移·禁压路面）——D21轮16#1：速度/拉力两行＋摩擦组三行（组头/条A状态标签/条B最大静摩擦）；top＝PANEL_TOP单源；
       D21轮16：h196→120（删加速度/支持力/旧摩擦力三行·条宽排版自r单源·窄屏曲线框落底缘+8照单源推导） */
    L.readout = { x: 14, y: PANEL_TOP, w: 196, h: 120 };
    /* D7②→D14轮9#1：顶部横条器材dock（四裸缩略图横排：测速/挡块/测力计/砝码·无框无标题无提示·砝码格角标n/6＝计数反馈唯一承载）＝入reserved清单；窄屏缩格并右移避读数面板 */
    var dw = W < 640 ? 48 : (W < 900 ? 56 : 76), dh = W < 640 ? 44 : (W < 900 ? 46 : 54);
    var dbW = dw * 4 + 24;
    L.dockBar = { x: clamp(Math.round((W - dbW) / 2), Math.min(L.readout.x + L.readout.w + 8, Math.max(0, W - dbW - 8)), Math.max(0, W - dbW - 8)), y: 8, w: dbW, h: dh };
    L.dockCells = [];
    for (var i = 0; i < 4; i++) L.dockCells.push({ x: L.dockBar.x + i * (dw + 8), y: L.dockBar.y, w: dw, h: dh });
    var cw = clamp(Math.round(W * 0.24), 240, 360);
    var chH = Math.round(cw * 0.62) + 44;
    /* 轮4#7→D18轮13#3：曲线面板右上top＝PANEL_TOP单源（与左上数据框上沿齐平·旧魔数44/156废）；窄屏W<640落数据框下方+8避顶部器材dock（单源推导非魔数）；复选面板右中＝曲线底缘+8（layout单点写·reserved清单同步） */
    L.chartOuter = { x: W - cw - 14, y: W < 640 ? Math.max(PANEL_TOP, L.readout.y + L.readout.h + 8) : PANEL_TOP, w: cw, h: chH };
    L.chart = { x: L.chartOuter.x + 10, y: L.chartOuter.y + 34, w: cw - 20, h: Math.round(cw * 0.62) };
    var chk = document.querySelector('.chk-panel');
    if (chk) {
      /* D39轮34项②：复选面板底缘钳在控制栏顶缘之上——zone顶（canvas坐标）＝H−10−zoneH（.zone bottom:10px·zoneH 单源）；
         top＝min(曲线底缘+8, zone顶−8−panelH)（原曲线底缘+8 基础上再钳·桌面档曲线底缘即满足→零位移） */
      var panelH = chk.offsetHeight || 0;
      var topWant = L.chartOuter.y + L.chartOuter.h + 8;
      var topMax = (H - 10 - zoneH) - 8 - panelH;
      chk.style.top = Math.max(0, Math.min(topWant, topMax)) + 'px';   // DOM写仅在resize/layout（动画期间禁逐帧DOM写红线不破）
    }
    /* 轮7#2→D12#2：坡高滑杆x锚死改CSS flex收敛（页面style段：#zone-left flex:1 1 auto＋右对齐·滑杆min-width 70px可缩·.zone nowrap）——
       坡=0 μ组收起时左组向坡高靠拢（grow闭合·右端定宽簇锚死·禁换行禁挤出.sys）；JS定宽测量写已删（定宽基准两态溢出是D11 gatefail .sys掉行根因） */
    var zl = document.getElementById('zone-left');
    if (zl) zl.style.width = '';   // 清历史定宽内联（D12起宽度全权交flex）
    var hEl = document.getElementById('rng-h');
    if (hEl) {   /* D47轮42项①：滑杆双语义——straightAng＝坡度角（max恒45·hPx=H(θ)派生随视口hMax重算·min()内保证≤hMax无需clamp）；ease/concave＝坡高px照旧clamp */
      if (S.shape !== 'straightAng') { if (S.hPx > L.hMax) S.hPx = L.hMax; }
      applyHSliderMode();
    }
    rebuildGeom();
  }
  /* D7③→D14轮9#2：控制栏单行≤96px硬验收——放不下靠状态联动减钮（轮6#7：力示意图钮永不因坡高隐藏＝出梯队；
     D41轮36项①：梯队全归左簇——btn-slow（右簇）与fullicon-s1（右簇⛶swap）出梯队＝右簇永不隐藏/永不swap（S1全屏钮恒文字「全屏/退出全屏」·
     两态右簇宽恒定→坡高rng-h x锚 Δx≤1px 四视口恒成立）；右簇窄档只靠媒体档压缩（font/padding/range宽·html页内段）；
     左簇隐藏梯队保留/扩展（μ读数→μ标签→推力读数→坡形标签→μ滑杆对→坡形/推力模下拉）吸收宽度；
     坡高/推力槽件不入梯队（syncHSlot专管显隐·防互踩）；砝码stepper已删（轮9#1）出梯队；
     zoneOverflow＝全zone内容宽核算（左区定宽flex:0 0 auto＋右区flex:1 1 auto·nowrap下内容超容器即溢出·grp-mu visibility收起仍占宽照计＝两态need一致锚不破） */
  var FIT_STAGES = [['ro-mu-flat'], ['lbl-mu-f'], ['ro-j'], ['lbl-shape'], ['sel-shape', 'wrap-jmode'], ['wrap-j']];   // D41轮36项①：右簇件全部出梯队·窄档兜底两阶段追加；D49轮44项④：坡μ三件随元素删除出梯队；D50红2/3（蔡总12:43#3水平μ滑杆两态常驻可调）：wrap-mu-f 出梯队＝水平μ滑杆永不收起·改把坡=0推力滑杆 wrap-j 列为末位兜底（超窄档单行优先保水平μ·推力滑杆可让位）
  function fitApply(st, hide) {
    st.forEach(function (id) {
      var el = document.getElementById(id); if (el) el.style.display = hide ? 'none' : '';
    });
  }
  function zoneOverflow() {
    var z = document.querySelector('.zone'); if (!z) return false;
    var zl = document.getElementById('zone-left'), zr = document.getElementById('zone-right');
    if (!zl || !zr) return false;
    var need = 0;
    [zl, zr].forEach(function (zone) {
      var n = 0;
      Array.prototype.forEach.call(zone.children, function (g) {
        if (g.style.display === 'none') return;                  // D17轮12#3：display:none收起段（grp-mu坡=0）不占宽→不计（左簇flex右对齐吸收·锚源在右簇）
        need += g.getBoundingClientRect().width; n++;
      });
      need += Math.max(0, n - 1) * 8;
    });
    /* D39轮34项③：＋scrollWidth 实溢核算——收缩链（zgroup/ctl-row min-width:0）到底后的残余溢出 need 量不到（各段 rect 已被压缩） */
    return need + 8 > z.clientWidth + 1 || z.scrollWidth > z.clientWidth + 1;
  }
  function zoneRows() {
    var z = document.querySelector('.zone'); if (!z) return 1;
    var zt = z.getBoundingClientRect().top, tops = {};
    Array.prototype.forEach.call(z.querySelectorAll('.zgroup'), function (g) {
      var r = g.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;               // D15轮10#1→D17轮12#3：display:none收起段（grp-mu坡=0）rect全0→不入行分桶（否则虚增rows=2误触发梯队减钮毁锚）
      tops[Math.round((r.top - zt) / 30)] = 1;                    // rect.top分桶（offsetTop受align居中亚像素差干扰）
    });
    return Object.keys(tops).length;
  }
  function fitZone() {
    var z = document.querySelector('.zone'); if (!z) return;
    FIT_STAGES.forEach(function (st) { fitApply(st, false); });
    /* D52b红B：水平态双模下拉收敛（applyJUi 单源 display:none）不被梯队 unhide-all 回踩——测量口径＝实际可见集（h0 时 wrap-jmode 恒隐·宽度不计） */
    if (S.hPx === 0) { var jmw = document.getElementById('wrap-jmode'); if (jmw) jmw.style.display = 'none'; }
    for (var s = 0; s < FIT_STAGES.length && (zoneRows() > 1 || z.offsetHeight > 96 || zoneOverflow()); s++) fitApply(FIT_STAGES[s], true);
  }
  /* D7⑨→轮5#4：坡高滑杆常驻（坡=0也可随时调回）；坡=0时坡形select槽换「给推力」滑杆（N·s），坡≠0恢复坡形隐藏给推力；
     D49轮44项④（蔡总12-03 11:05#5＋12:43#2#3裁决）：旧轮6#6「坡=0两段μ锁定＋摩擦段整段隐藏＋上次值保留」机制整体删除——
     坡段μ恒 MU_SLOPE_FIX(0.05) 任何场景不可调（滑杆/读数/标签三件已从 html 删除）；水平段μ滑杆常驻全场景可调（含坡度=0）；
     grp-mu 常驻只含水平μ一条滑杆（左簇 flex:1 1 auto 右对齐贴锚吸收伸缩·锚源＝右簇定宽→坡高 rng-h x 不破＝D12单行布局契约口径更新） */
  var muFlatAdj = MU_FLAT_DEF;   // D52c轮47项④：坡>0 用户可调μ记忆（坡=0锁定MU_H0_LOCK·回坡>0恢复此值·resetAll 重置为MU_FLAT_DEF）
  function setMuFlat(fl, force) {
    /* D52c轮47项④：坡=0（hPx=0）水平μ锁定 MU_H0_LOCK 单源——UI写入口（滑杆bindRange/syncHSlot/resetAll）在此收口（滑杆disabled·bindRange不触发）；
       force=true（__exp.setMu 探针专用）＝绕锁直写 fl（测物理μ参数化·case30/31/33 既有 hPx0 设μ断言零改）；坡>0 照旧可调（fl 数值记忆 muFlatAdj·回坡>0恢复） */
    if (force === 'teach') S.mu.flat = MU_PULL_TEACH;              // D62轮57项④：挂钩教学μ托管直写（不记忆 muFlatAdj＝零污染·绕坡=0锁）
    else {
      if (muTeachHook && force !== true) return;                   // D62轮57项④：托管期 UI 写入口（bindRange/syncHSlot/resetAll）失效＝滑杆 disabled 不响应；探针 __exp.setMu force=true 仍可写（探针优先·case55~60 μ=0 系列零影响）
      if (typeof fl === 'number') muFlatAdj = fl;
      if (S.hPx === 0 && !force) S.mu.flat = MU_H0_LOCK;
      else S.mu.flat = muFlatAdj;
    }
    if (MU_SEGS[1]) MU_SEGS[1].mu = S.mu.flat;
    RS.muFlat = S.mu.flat;
    var el = document.getElementById('rng-mu-flat'); if (el) { el.value = String(S.mu.flat); el.disabled = (S.hPx === 0) || muTeachHook; }
    var ro = document.getElementById('ro-mu-flat'); if (ro) { ro.textContent = S.mu.flat.toFixed(2); ro.title = muTeachHook ? '测力计挂钩教学μ' + MU_PULL_TEACH + '（挂钩期间托管·脱钩恢复）' : (S.hPx === 0) ? '坡=0水平μ锁定' + MU_H0_LOCK + '（蔡总拍板·不可调）' : '水平段摩擦系数'; }
  }
  /* D62轮57项④：挂钩教学μ托管（B方案·蔡总12-07 08:26裁决）——仅 S.hPx===0 生效；engage 挂钩边沿（onMove 单源写点）arm／全部脱钩路径 release（自动飞回·上移滞回·手动拖回dock·软重置·全量重置）＝幂等（重复 arm 只重写同值·未托管时 release 早退不碰μ不碰 muFlatAdj） */
  var muTeachHook = false;
  function hookTeachArm() {
    if (S.hPx !== 0) return;                                       // 坡>0 挂钩零改（μ 由用户滑杆控制·默认0.6·破静距离≈117px 已足够可见＝不托管）
    muTeachHook = true;
    setMuFlat(null, 'teach');
  }
  function hookTeachRelease() {
    if (!muTeachHook) return;
    muTeachHook = false;
    setMuFlat(muFlatAdj);                                          // 坡=0→锁分支 MU_H0_LOCK／坡>0→记忆值 muFlatAdj（未被托管污染）＋滑杆 disabled 态恢复既有逻辑
  }
  function syncHSlot() {
    var h0 = (S.hPx === 0);
    /* D17轮12#3：分段药丸式显隐——坡形|推力段（slot-shape-j）内 wrap-shape（坡形select）｜wrap-jset（推力模select+滑杆）display互换（推力簇右端自然贴锚左＝无白空洞）；
       D49轮44项④：摩擦段（grp-mu）不再随坡=0隐藏＝常驻（μ锁分支已删·zoneOverflow 的 display:none 不计宽分支对本页恒不触发＝两态 need 一致锚不破） */
    var ws = document.getElementById('wrap-shape'); if (ws) ws.style.display = h0 ? 'none' : 'flex';
    var js = document.getElementById('wrap-jset'); if (js) js.style.display = h0 ? 'flex' : 'none';   // inline CSS默认none→显式flex（禁''回退踩默认隐藏）
    if (S.meter.hooked) { if (S.hPx === 0) hookTeachArm(); else hookTeachRelease(); }   // D62轮57项④：挂钩态坡切换→教学μ托管重判（坡=0 arm／坡>0 release 回用户值·幂等·下行 setMuFlat 在托管期早退＝μ 不被踩回锁值）
    setMuFlat();                                                 // D52c轮47项④：坡=0⇄坡>0 切换→水平μ锁定/恢复单源重同步（hPx=0锁MU_H0_LOCK＋滑杆disabled·hPx>0恢复muFlatAdj）
    applyJUi();                                                // D52轮46项⑥：水平态＝「初始速度」单语义滑杆（sel-jmode隐藏）／坡态＝双模照旧
    fitZone();                                                   // 段显隐互换后重评梯队（右簇定宽锚源不受左簇伸缩影响·坡高锚x不破）
  }
  /* ===== D47轮42项①：坡高/坡度滑杆双语义单点 applyHSliderMode（layout/sel-shape/setHUi 三处调用·rng-h DOM 唯一写点） =====
     straightAng：min0 max45 step1·标签「坡度」·ro-h「N°」·title两阶段机制一句；ease/concave：min0 max=L.hMax step5·「坡高」·ro-h纯数值（单位px＝title承载·D18轮13#2契约照旧）；
     rng-h 元素id/x锚/右簇定宽零改；ro-h 定min-width（页CSS＝ui.css D18 3.5em同值）→°/px两模宽度差=0＝锚断言（case9/case23(e) Δx≤1px）不破 */
  function applyHSliderMode() {
    var ang = S.shape === 'straightAng';
    var el = document.getElementById('rng-h'), ro = document.getElementById('ro-h'), lb = document.getElementById('lbl-h');
    if (el) { el.min = '0'; el.max = ang ? String(DEG_MAX) : String(L.hMax); el.step = ang ? '1' : '5'; el.value = String(ang ? S.slopeDeg : S.hPx); }
    if (ro) {
      ro.textContent = ang ? S.slopeDeg + '°' : String(S.hPx);
      ro.title = ang ? '坡度角（度）：≤θc 高度随角度增长·水平跨度不变；＞θc 高度到顶·跨度收缩（坡底左移·水平段变长）' : '坡高（px）';
    }
    if (lb) lb.textContent = ang ? '坡度' : '坡高';
  }
  /* D13轮8#6双模下拉：滑杆单位/范围随模切换（j:0.5-6 N·s／v0:0.2-3 m/s·各自记值互不覆盖）；默认推力——D52轮46项⑥：自wire()闭包提升至模块级（resetAll/applyJUi 单源调用） */
  function applyJMode() {
    var el = document.getElementById('rng-j'), ro = document.getElementById('ro-j');
    var v0 = S.jMode === 'v0';
    if (el) { el.min = v0 ? String(V0_MIN) : '0.5'; el.max = v0 ? String(V0_MAX) : '6'; el.step = '0.1'; el.value = String(v0 ? S.v0Set : S.jImp); }
    if (ro) { ro.textContent = (v0 ? S.v0Set : S.jImp).toFixed(1); ro.title = v0 ? '初始速度＝0.3秒内匀加速到的速度（米/秒）：加速度a=v0/0.3，甩不甩只看加速度' : '给推力＝冲量，单位牛·秒（N·s）：同样的推力作用一下，车获得速度'; }   // D18轮13#2：值盒纯数值（单位＝select文案/title承载）
  }
  /* D52轮46项⑥：水平态（hPx=0）推力/初速双模UI收敛＝单语义「初始速度」滑杆（0.2~3 m/s step0.1·rng-j id保留·写 S.v0Set＝油门巡航锁速目标）；
     sel-jmode 隐藏但 S.jMode/impulse 物理路径全保留（__exp.setJ＋startRun水平分支impulse＝旧探针夹具兼容·无UI入口）；
     D52b红B（蔡总22:20#6语义）：水平态 S.jMode='v0' 单源绑定＝本函数 h0 分支唯一写点——滑杆写v0Set（rng-j绑定hPx===0分支同源）·startRun水平分支=v0ramp·chartDomain预置域随v0；
     setJ 临时切'j'保留 impulse 兼容（旧探针夹具），测后由本绑定点在下一次 applyJUi（setHUi/setV0/resize/syncHSlot）还原'v0'；坡态双模 select 现状零改（else 分支不写 jMode） */
  function applyJUi() {
    var h0 = (S.hPx === 0);
    var jm = document.getElementById('wrap-jmode'); if (jm) jm.style.display = h0 ? 'none' : '';
    if (h0) {
      S.jMode = 'v0';
      var el = document.getElementById('rng-j'), ro = document.getElementById('ro-j');
      if (el) { el.min = String(V0_MIN); el.max = String(V0_MAX); el.step = '0.1'; el.value = String(S.v0Set); }
      if (ro) { ro.textContent = S.v0Set.toFixed(1); ro.title = '初始速度（米/秒）＝油门按下后0.3秒匀加速到的巡航速度'; }
    } else applyJMode();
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
    layout();                                                    // D39轮34项②：syncHSlot 内 fitZone 可能再收梯队→zoneH 重测（单源）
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
    var vmax = S.hPx > 0 ? Math.sqrt(2 * G * hM) * 1.15 : (S.jMode === 'v0' ? S.v0Set * 1.2 : (S.jImp / carMass()) * 1.2);   // D13轮8#6：v0模预置域随v0（横轴生长仍由TraceChart自扩·轮8#3）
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
    S.push.active = false; S.push.t = 0;                     // 轮5#6：推力窗口随重置清零
    S.pedal.throttle = false; S.pedal.brake = false;         // D52轮46项⑥：「重新开始」点击/任何重置＝踏板态清（防按住残留卡巡航/卡刹车）
    S.lockSoft = S.locked;                                   // 轮7#4：重置后v=0，仍勾选抱死＝低速抱死（减速限抓力内）
    S.weights = null; S.wN = S.upright ? 0 : S.wNReq;          // 轮4#8：砝码按当前枚数设置重坐板（倒置态板上禁砝码恒0）
    S.run = false; S.tRun = 0;
    S.uniformT = 0; S.uniform = false;
    S.pull.active = false; S.pull.dragging = false; S.pull.mode = 'idle'; S.pull.F = 0; S.pull.Fsmooth = 0; S.pull.peakT = 0; S.pull.fallT = 0; S.pull.lastDist = 0;   // 轮6#10意向状态机随重置归idle；D65轮60：Fsmooth/fallT 清零点与 F=0 同点位（漏一处＝下次拉动从残值起跳）
    S.pull.cand = ''; S.pull.candT = 0; S.pull.candD0 = 0;       // D15轮10#5①：dwell候选随重置清空
    S.wSnap = null; S.wDrag = null;                              // D15轮10#2：吸附动画/幽灵随重置清空
    S.meterDock = null;                                          // D62轮57项②：飞回托盘动画随软/硬重置清（照 wSnap 清零同点位）
    S.meter.hooked = false; S.meter.dragging = false; S.meter.engT0 = 0; S.meter.outT = 0;   // D16轮11：engage吸附动画/出带滞回计时随重置清空
    hookTeachRelease();                                          // D62轮57项④：重置即脱钩→教学μ托管解除（坡=0 回 MU_H0_LOCK／坡>0 回 muFlatAdj·未托管时早退）
    S.probes.forEach(function (p) { p.v = 0; p.hold = false; p.passed = false; });
    probeHits = 0; weightUniformFired = false; muUniformFired = false;
    clearPulses();
    var keepChain1 = RS.chain1, keepChain2 = RS.chain2, keepChain3 = RS.chain3;   // D51b轮45：wipe前捕获教学链闩（电平须持续到派发·queue重判契约）
    var keepChain4 = RS.chain4, keepChain5 = RS.chain5, keepChain6 = RS.chain6, keepChain7 = RS.chain7, keepBCS = RS.brakeChainStep;   // D55轮50项④：软重置保留刹车链（step/d1/w1闭包本就不入RS）
    var keepBlockGuide = RS.blockGuide;                        // D60轮55项③：blockGuide 待派发闩同款保留（queue:true 电平持续到派发契约·硬重置由 chainHardReset 归零＝净行为零改）
    for (var rk in RS) { if (rk.indexOf('has') !== 0) RS[rk] = false; }   // has*完成度电平重置保留（轮4#8）
    RS.guideT = 0;                                             // D49轮44项②：计时数值归零（上式布尔wipe后保数值型）·guideArmed 随wipe＝false（软重置不重新武装；硬重置由 intro 重播完再武装）
    RS.hasStarted = false;                                   // D24轮19R3例外：重置回「实时静摩擦 --」待开始态（start置true照旧）
    dispReset();                                               // D44轮39项②：重置即 disp 全零（禁滚'--'·下一帧 updateDisp 待命分支保持零）
    shLatch = false; bsLatch = false; pullBrkLatch = false;         // D48轮43：边沿闩随重置清（flatWeightsFired＝session一次·不随重置清）；D65轮60项①：pull 破静闩同点位清
    runMoved = false; prevStopA = false; prevZeroUni = false;    // D51轮45：停稳/匀速边沿检测随重置re-arm（链状态与marks：软重置保留·硬重置走下方 chainHardReset）
    brakeSp = null; brakeUsed = false;                           // D55轮50项④：刹车周期旗随重置清（新一轮「油门起步→刹车」重新记）
    RS.diagram = S.diagram; RS.narr = S.narr; RS.slow = S.slow;
    RS.locked = S.locked; RS.upright = S.upright;
    RS.markOn = markOnSilent ? false : S.markOn;                 // D51轮45项①：wipe后恢复标记电平（复选保留语义·防引擎见假下降/上升沿重播）；D55轮50项④：静默闩期恒false＝自动勾选不播markOn
    RS.chain1 = keepChain1; RS.chain2 = keepChain2; RS.chain3 = keepChain3;   // D51b轮45：软重置/start保留待派发链闩（电平持续到派发→引擎派发→__gvbClipHook消费即清；硬重置由下方chainHardReset归零·此恢复在其前＝净硬重置行为零改）
    RS.chain4 = keepChain4; RS.chain5 = keepChain5; RS.chain6 = keepChain6; RS.chain7 = keepChain7; RS.brakeChainStep = keepBCS;   // D55轮50项④
    RS.blockGuide = keepBlockGuide;                            // D60轮55项③
    RS.muSlope = S.mu.slope; RS.muFlat = S.mu.flat; RS.muBed = S.muBed;
    RS.hPx = S.hPx; RS.shape = S.shape; RS.weights = S.wN;
    RS.probeCount = S.probes.length;
    rebuildChart();                                          // 轮4#8：曲线清空
    if (window.ForceOverlay) ForceOverlay.clear();
    /* D49轮44项②：硬重置＝重开 guide session（清永久终止闩→intro 重播完后重新武装）；软重置 keepGuide=true 不清＝已终止保持终止 */
    if (!keepGuide) guideKilled = false;
    if (!keepGuide) chainHardReset();                            // D51轮45：硬重置＝标记/计数/链状态/zeroFlat消费闩全清（chain clips 随下行 GUIDE_RESET.all 重武装）
    if (!keepGuide && window.GUIDE_RESET) window.GUIDE_RESET.all();
    dirty = true;
  }
  /* 轮4#8→D52轮46项③：resetRun(keepGuide)＝车状态重置单源——车回起点＋砝码按当前枚数重坐板＋曲线清空＋踏板态清；
     入口分派：btn-reset→resetAll()（全量回常量默认＋本函数keepGuide=false收尾）；「重新开始」艺术字/电池x.reset()→resetRun(true)（参数/器材/复选全保留·语音不重开） */
  function startRun() {
    if (S.trans.active) return;                                // 飞入飞出锁输入
    resetRun(true);
    S.held = false;                                            // D6⑤：点开始才释放
    S.run = true; RS.running = true; RS.hasStarted = true;
    pulse('start');
    if (S.hPx > 0) {
      /* 分支1：坡≠0＝坡顶静止释放；D7⑨静持（重力沿坡分量≤最大静摩擦）时自动轻推——轮5#6改有限时长：PUSH_T内线性ramp至v0=0.3克服静摩擦（clip s1-tap·禁瞬时Δv尖峰） */
      S.car.sp = CART_S0_SLOPE; S.car.v = 0;
      var m0 = carMass(), th0 = GEOM.at(CART_S0_SLOPE).theta;
      var mu0 = muEffAt(CART_S0_SLOPE);                          // 轮7#6：驻留判据用μ_eff（含倒置+0.6/抱死+0.35/lockSoft抓力限）
      var drive0 = m0 * G * Math.sin(th0), hold0 = mu0 * m0 * G * Math.cos(th0);
      if (Math.abs(drive0) <= hold0) { tapArm(m0, hold0); pulse('tap'); }   // D48轮43项②：静持自动轻推＝外推力模型武装（Fpeak=fmax+2m·TAP_V0/PUSH_T·hold0即fmax·正常积分破静）
    } else {
      /* 分支2：坡=0＝双模起步（D13轮8#6）——推力模：有限时长力（PUSH_T=0.3s内F=J/PUSH_T恒力·physicsSub积分·a=F/m−摩擦）；
         v0模：0.3s坡道拉车到v0（运动学ramp·a=v0/0.3与质量无关）；砝码去留统一由 |a|>μ板·g 判（超阈滑出留原地detachStay·未超跟车）；
         pushDone＝推毕0.3s时脉冲（s1-c1）·v0模推毕另发v0Run（s1-v0） */
      S.car.sp = CART_S0_FLAT; S.car.v = 0;
      S.push.active = true; S.push.mode = S.jMode === 'v0' ? 'v0ramp' : 'impulse'; S.push.t = 0;
    }
    sfx('Click');
    dirty = true;
  }

  /* ===== D52轮46项③：resetAll() 全量回初始单源（btn-reset 唯一入口·替代旧 resetRun(false) 直挂） =====
     所有参数回代码常量默认（单源＝常量声明·本函数内禁第二套硬编码值）：μ水平=MU_FLAT_DEF·坡度角=DEG_DEF·坡形=SHAPE_DEF·砝码=WN_DEF·推力/初速=J_DEF/V0_DEF·jMode='j'；
     复选/视图开关全默认（数值√·抱死×·倒置×·标记×·力示意图×·慢放×·声音开）；器材实例全清回（测速仪/挡块/测力计·拉意向归零）；
     标记/教学链归零＋车held回起点＋曲线清空＋guide session重开（GUIDE_RESET.all→intro重播）＝resetRun(false) 尾部单源承载（标记清在chainHardReset）；
     「重新开始」艺术字仍走 resetRun(true)（参数保留·语音不重开）；电池 __exp.reset=resetRun(true) 语义保留（探针隔离·与btn-reset分路） */
  function resetAll() {
    var el;
    S.shape = SHAPE_DEF; S.slopeDeg = DEG_DEF;
    S.jMode = 'j'; S.jImp = J_DEF; S.v0Set = V0_DEF;
    S.wNReq = WN_DEF;
    S.values = true; S.slow = false; S.diagram = false; S.muted = false;
    S.locked = false; S.lockSoft = false; S.upright = false; S.markOn = false;
    S.probes.length = 0; S.blocks.length = 0;
    S.meter.on = false; S.meter.hooked = false; S.meter.dragging = false;
    S.meterDock = null; hookTeachRelease();                      // D62轮57项②④：飞回动画清＋教学μ托管解除（须在本函数下方 setMuFlat(默认值) 之前＝否则被托管闸挡住）
    S.pull.active = false; S.pull.dragging = false; S.pull.mode = 'idle'; S.pull.F = 0; S.pull.Fsmooth = 0; S.pull.peakT = 0; S.pull.fallT = 0; pullBrkLatch = false;   // D65轮60：Fsmooth/fallT 清零点与 F=0 同点位；D66轮61项②：pull 破静闩同点位清（与全部 fallT=0 清零点逐行对齐·漏一处＝下次非拉动场景误判为「回落窗在位」⇒μ_s 泄漏）
    el = document.getElementById('sel-shape'); if (el) el.value = SHAPE_DEF;
    el = document.getElementById('sel-jmode'); if (el) el.value = 'j';
    el = document.getElementById('chk-num'); if (el) el.checked = true;
    el = document.getElementById('chk-lock'); if (el) el.checked = false;
    el = document.getElementById('chk-upright'); if (el) el.checked = false;
    el = document.getElementById('chk-mark'); if (el) el.checked = false;
    onBtn('btn-slow', false); onBtn('btn-force', false);
    if (window.ForceOverlay) window.ForceOverlay.setOn(false);
    syncMuteBtn();
    rebuildGeom(); RS.hPx = S.hPx; RS.shape = S.shape;
    setMuFlat(S.hPx === 0 ? MU_H0_LOCK : MU_FLAT_DEF);           // D52c轮47项④：resetAll μ按最终坡度分派（坡=0锁MU_H0_LOCK·坡>0回MU_FLAT_DEF）·须在rebuildGeom后（hPx已更新）
    applyHSliderMode(); syncHSlot();
    resetRun(false);                                             // 硬重置收尾：车回坡顶起点·chainHardReset（标记/链/zeroFlat闩）·guideKilled清·GUIDE_RESET.all（intro重播）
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
    RS.weights = 0;                                            // D14轮9#1：计数反馈只走dock角标（canvas逐帧·syncWnRo/ro-wn已删）
    RS.hasDetached = true;
    if (reason === 'crash') { pulse('crashFly'); pulse('detach'); }    // 急停前飞抛物（s1-b2）
    else if (Math.abs(wVx || 0) < 0.3) pulse('detachStay');            // 启动留原地（s1-b1）
    else pulse('detach');
  }
  /* 轮7#4 抱死瞬间甩码：勾选抱死那一刻 v≥V_LOCK_EJECT=1.0m/s → 走撞块同款脱离分支（砝码继承v前飞抛物·pulse crashFly族·freeze=0）；
     v<1.0 → 不甩且减速限抓力内（lockSoft：μ_eff≤max(路μ,μ板)→|a|≤μ板·g脱离判据不触发）；checkbox/__exp.setLocked 同走本入口 */
  function applyLock(on) {
    var was = S.locked;
    S.locked = !!on;
    S.lockSoft = false;
    if (S.locked && !was) {
      if (Math.abs(S.car.v) >= V_LOCK_EJECT) { if (!S.weights && S.wN > 0 && S.bedMount) detachStack('crash', S.car.v); }
      else S.lockSoft = true;
    }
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
  /* 轮7#7：钩点随dir切前/后轮中心——dir=+1（表在车左·左拉）勾后轮／dir=-1（表在车右·右拉）勾前轮；轮心局部(±FRONT_AXLE_SC,-WHEEL_R_SC)sc缩放θ旋转（cart_bed wheels契约同值）；
     D13轮8#5：dir＝S.meter.side拖拽侧判定单源（engage时定·拖拽中过车中心±12px滞回翻转）——旧「表位vs车心」逐帧比较已废（表位改派生量后自激振荡根因） */
  function meterDir() { return S.meter.side < 0 ? -1 : 1; }
  function wheelAnchor(dir) {
    var w0 = world(S.car.sp), sc = L.cartScale, lx = (dir < 0 ? FRONT_AXLE_SC : -FRONT_AXLE_SC);
    var c = Math.cos(w0.theta), s = Math.sin(w0.theta);
    return { x: w0.x + (lx * c + WHEEL_R_SC * s) * sc, y: w0.y + (lx * s - WHEEL_R_SC * c) * sc };
  }
  function pullAnchorX() { return wheelAnchor(meterDir()).x; }   // 轮7#7：拉停意向距离参考＝当前钩轮心x（旧车头前钩点75sc×0.45已废）
  function physicsSub(dt) {
    var car = S.car, m = carMass();
    stepWeights(dt);                                           // D7⑦脱离堆世界竖直积分与车解耦（held待命也照常下落落地——翻车掉砝码即触发于未开始态）
    if (S.pull.peakT > 0) S.pull.peakT -= dt;                   // D63轮58项①：峰值窗递减用物理dt（physicsSub 的 dt＝已含 SLOWMO 系数·恰1处）→慢放0.2x时窗自动拉长至 PEAK_T/SLOWMO＝4s 墙钟（D65轮60项②：e03ef11^ D48前同款语义＝蔡总「慢放应看到全过程」成立）
    /* D65轮60项②：回落计时 fallT 递增**恰1处**（physicsSub 内·物理dt＝含 SLOWMO→慢放0.2x 自动拉长至 PULL_FALL_T/SLOWMO＝2s墙钟）；
       条件＝已过峰值窗（!pullPeakActive() 单源）∧ mode==='pulling' ∧ 车在动（|v|≥V_EPS）∧ fallT<PULL_FALL_T（到位即停＝稳态恒 μ_k） */
    if (S.pull.fallT < PULL_FALL_T && !pullPeakActive() && S.pull.mode === 'pulling' && Math.abs(car.v) >= V_EPS) S.pull.fallT += dt;
    /* D6⑤→D18轮13#1：held＝坡顶待命积分器暂停（v=0 a=0）；「点开始释放」或「拉意向pulling」解除（轮6#10仅水平段→D18坡道段开放） */
    if (S.held && !(S.pull.mode === 'pulling')) { car.v = 0; car.a = 0; return true; }
    var p = GEOM.at(car.sp), th = p.theta;
    var mu = muEffAt(car.sp);                                    // 轮7#6：倒置+0.6/抱死+0.35 clamp≤1.5单源（muEffAt）；轮7#4 lockSoft限抓力内（旧0.95上限并入MU_CAP）
    var onFlat = car.sp >= S_SPLIT;
    /* 轮5#6→D48轮43项②：有限时长推力窗口——tap＝外推力F_tap 0→Fpeak线性ramp(PUSH_T)再0·正常力积分（旧TAP_V0运动学给定v已废·Fpeak=fmax+2m·TAP_V0/PUSH_T净冲量等效）；
       impulse＝恒力F=J/PUSH_T入力合成（a=F/m−摩擦·砝码|a|>μ板·g才滑出·小J砝码跟车）；
       D13轮8#6 v0ramp＝PUSH_T内线性ramp至S.v0Set（a=v0/0.3·甩阈v0>μ板·g·0.3≈1.47m/s与质量无关涌现·禁硬编码·运动学给定契约保留） */
    var pushing = S.push.active && S.push.t < PUSH_T;
    var Fpush = 0;
    if (pushing) {
      S.push.t += dt;
      if (S.push.mode === 'tap') {
        Fpush = S.push.Fpeak * Math.min(1, S.push.t / PUSH_T);    // D48轮43：外推力线性ramp（下方静/动分支正常积分·破静边沿发breakStatic）
      } else if (S.push.mode === 'v0ramp') {
        car.v = S.v0Set * Math.min(1, S.push.t / PUSH_T);
        car.a = S.v0Set / PUSH_T;
      } else {
        Fpush = S.jImp / PUSH_T;
      }
      S.push.F = Fpush;                                            // D48轮43：外推力瞬时留痕（gripReadout held支实时静摩擦读）
      if (S.push.t >= PUSH_T) {
        S.push.active = false;
        S.push.F = 0;
        if (S.push.mode === 'impulse') {
          pulse('pushDone');                                     // 推毕瞬间（s1-c1）
          if (S.wN >= 2 && !S.weights) pulse('inertiaHold');     // 轮7#5：多载（≥2枚）弱推不甩＝砝码越多越难甩·惯性越大（s1-inertia·阈值J阈=μ板·g·0.3·m涌现禁硬编码）
        }
        if (S.push.mode === 'v0ramp') {
          pulse('pushDone'); pulse('v0Run');                     // D13轮8#6：v0模推毕（s1-v0「同初始速度时甩不甩只看加速度」）
          if (S.wN >= 2 && !S.weights) pulse('inertiaHold');
        }
      }
    }
    /* D52轮46项⑥⑦：水平模式踏板（hPx=0 专属·刹车优先互斥）——
       油门＝0.3s运动学ramp（a=v0Set/PUSH_T 与质量无关·v0ramp同口径）至 v0Set 后巡航锁速（v≡v0Set·a=0＝驱动力自动平衡摩擦·载重任何枚数同速）；
       甩码判据沿用 |a|>μ板·g 现口径零新物理（v0Set>μ板·g·0.3≈1.47 才甩）；松油门＝推力消失纯摩擦滑行；
       刹车＝驱动切断（Fpush置0）＋恒力 F_BRAKE_DEF 逆向＋地面摩擦（运动分支 Fbrake 合成·μ=0 减速度=F刹/m→s=m·v0²/(2F刹)∝m）；松刹车＝制动力消失滑行 */
    var pedalFlat = S.hPx === 0 && S.run && !S.held;
    var throttling = pedalFlat && S.pedal.throttle && !S.pedal.brake;
    var braking = pedalFlat && S.pedal.brake;
    if (braking && Math.abs(car.v) <= V_EPS) { S.pedal.brake = false; braking = false; }   // D53轮48红3：刹车闩锁 v=0 自动解除单源前置——旧解除点仅过零分支（car.v*vOld<0）不可达：静持分支先吃 |v|<V_EPS 吸 0 永不过零＝case44/蔡总09:09#7 按钮不显根因；此点覆盖静持/过零全路径（过零分支同款解除保留＝子步过冲兜底·同契约）
    if (throttling) {
      if (car.v < S.v0Set) { car.a = S.v0Set / PUSH_T; car.v = Math.min(S.v0Set, car.v + car.a * dt); if (car.v >= S.v0Set) car.a = 0; }
      else { car.v = S.v0Set; car.a = 0; }
      if (!S.weights && S.wN > 0 && Math.abs(car.a) > S.muBed * G) detachStack('impulse', 0);
    }
    if (braking) Fpush = 0;
    if (!(pushing && S.push.mode === 'v0ramp') && !throttling) {   // D48轮43：tap已改力积分入下方静/动分支·仅v0ramp保留运动学窗（v0模给定速度契约）；D52轮46项⑥：油门运动学窗同款排他
    var Fg = m * G * Math.sin(th);                             // 重力沿坡分量（+s向下坡）
    var N = m * G * Math.cos(th);
    var f = 0;
    /* D48轮43项②拉停意向＝弹簧张力力模型（D63轮58项①：破静峰值窗 peakT 复活·见下方 muPull）：F_app=K_PULL·stretch（stretch=手距−pullRestLen·clamp≥0·上限F_APP_MAX）——
       ①静持：|v|<V_EPS且|Fg+dir·F_app|≤fmax＝静摩擦顶住（S.pull.F=F_app实时·v=0·坡道段停驻发slopeHold边沿）；
       ②破静瞬间：F_app超阈→正常力积分（μ_k摩擦）＋breakStatic脉冲边沿一次（bsLatch·与tap共用闩语义）；
       ③动起来后：助匀速控制器把v收向dir·V_PULL（V_RAMP坡道渐变禁瞬跳）·表针=μ_k·N−dir·mg·sinθ clamp≥0＝维持匀速所需拉力补偿（动完拉力降下来·与旧稳态同式零回归·
       水平θ=0退化μ_k·N）；coasting＝F=0表针0绳松·摩擦滑行停→停稳归idle（照旧） */
    if (S.pull.mode === 'pulling' && !pushing) {
      var fmaxP = mu * N;
      var Fapp = Math.min(K_PULL * Math.max(0, S.pull.lastDist - pullRestLen()), F_APP_MAX);
      /* D65轮60项①：升力速率受控（slew rate limiter·**单源恰1处**＝本段）——鼠标位移只表达「拉／停／方向」意向，力的上升速率由物理时间控制（速率上限＝fmaxP/PULL_RISE_T N/s·按当前位置 fmaxP 动态算＝坡道/载荷变化自洽）·与既有 V_PULL「鼠标快慢不决定车速」同一抽象＝**鼠标快慢不决定力的上升快慢**（任何拖速下升力过程都完整可见）；
         dt＝物理步长（已含 SLOWMO）→慢放0.2x 自动拉长至 PULL_RISE_T/SLOWMO＝6s 墙钟；下降立即跟随（松手/回拖/撤力不延迟＝既有手感零改）；
         Fsmooth 已达 fmaxP 后不再限速（⇒破静支自然触发·见下）；**μ=0 时 fmaxP=0 ⇒ 0≥0 恒成立 ⇒ 立即跟随 Fapp＝行为与既有一致（无 NaN／负值／永锁0）**；
         自洽性：升力期 Fsmooth≤fmaxP ⇒ |driveP|≤fmaxP（θ=0）⇒ 走静持支＝车静止∧静摩擦 f=Fsmooth（既有语义零改·教学「静摩擦随外力等大」保留·轻拉不足 fmax 时停在 Fsmooth 不被强制拉满） */
      if (Fapp > S.pull.Fsmooth) {
        if (S.pull.Fsmooth >= fmaxP) S.pull.Fsmooth = Fapp;
        else S.pull.Fsmooth = Math.min(Fapp, S.pull.Fsmooth + (fmaxP / PULL_RISE_T) * dt);
      } else S.pull.Fsmooth = Fapp;
      var driveP = Fg + S.pull.dir * S.pull.Fsmooth;
      if (Math.abs(car.v) < V_EPS && Math.abs(driveP) <= fmaxP) {
        car.v = 0; car.a = 0;
        S.pull.F = pullDispClamp(S.pull.Fsmooth, fmaxP);            // D62轮57项③：量化删除——实时静摩擦＝施加拉力（gripReadout held支同口径 min(外力,fmax)）；D64轮59项③：显示夹（静持支 pullPeakActive()=false→恒等透传·此支 Fsmooth≤fmaxP 本已成立·夹为口径统一）；D65轮60项①：改吃速率受控后的 Fsmooth（升力期数字 0.00→fmax 单调涨·车不动）
        bsLatch = false; pullBrkLatch = false;                      // D65轮60项①：pull 破静闩回置（回到静持＝下一次升力可再武装峰值窗）
        if (!shLatch && RS.hasStarted && !S.held && slopeSettingNow() > 0 && car.sp < S_SPLIT) { pulse('slopeHold'); shLatch = true; }
      } else if (Math.abs(car.v) < V_EPS) {
        var sgP = driveP > 0 ? 1 : -1;
        if (!bsLatch) { pulse('breakStatic'); bsLatch = true; }     // bsLatch 现仅保留防重复 pulse('breakStatic') 职责（tap／pull 共用闩语义逐字零改）
        if (!pullBrkLatch) { pullBrkLatch = true; S.pull.peakT = PEAK_T; S.pull.fallT = 0; }   // D65轮60项①②：峰值窗＋回落计时置位（**与 bsLatch 解耦**·由「Fsmooth 达 fmax→破静支」物理条件驱动·pull 专属闩＝tap 置 bsLatch 不再吞掉峰值窗·恰1处置位·清零点与 S.pull.F=0 逐处对齐）
        f = (mu / K_STATIC) * N * sgP;
        car.a = (driveP - f) / m;
        car.v += car.a * dt;
        S.pull.F = pullDispClamp(S.pull.Fsmooth, fmaxP);            // D62轮57项③：量化删除；D64轮59项③：显示夹——破静帧 Fsmooth 可>fmax（蔡总15:21 表针不该超最大静摩擦）→窗内 min(Fsmooth,fmaxP)=fmax 满轨；物理 Fsmooth/driveP/car.a 不夹（运动学零改）
        shLatch = false;
      } else {
        var muPull = pullMuEff(mu);                                 // D65轮60项②：单源 pullMuEff（峰值窗内 μ_s＝拉力恰 fmax 顶点停留／回落窗 fallT<PULL_FALL_T 内 μ_s→μ_k 线性＝拉力单调降可见／稳态 μ_k＝与 D63 前旧稳态同式逐字零改）；旧三元式 pullPeakActive()?mu:mu/K_STATIC 已收编（physics 与 gripReadout 同读一处·禁两处各写表达式）
        S.pull.F = pullDispClamp(Math.max(0, muPull * N - S.pull.dir * m * G * Math.sin(th)), fmaxP);   // D62轮57项③：量化删除（禁任何 Math.round(*10)/10 残留）——表针＝μPull·N−dir·mg·sinθ（水平θ=0退化μPull·N）；D64轮59项③：显示夹（窗内 μPull=μ→μN=fmax 夹恒等·窗后 μPull·N≤fmax 恒等透传·稳态零改）
        var vTgt = S.pull.dir * V_PULL, dvR = vTgt - car.v, vStep = (V_PULL / V_RAMP) * dt;
        if (Math.abs(dvR) <= vStep) { car.v = vTgt; car.a = 0; }
        else { car.a = dvR > 0 ? V_PULL / V_RAMP : -V_PULL / V_RAMP; car.v += car.a * dt; }
        shLatch = false;
      }
    } else {
    if (S.pull.mode === 'coasting') {
      S.pull.F = 0; S.pull.Fsmooth = 0; S.pull.fallT = 0; pullBrkLatch = false;           // 停意向：表针0·绳松·纯摩擦滑行；D65轮60：Fsmooth/fallT 清零点与 F=0 同点位（松手不延迟＝既有手感零改）；D66轮61项②：破静闩同点位清
      if (Math.abs(car.v) < V_EPS && car.sp >= S_SPLIT) { S.pull.mode = 'idle'; S.pull.active = false; }
    } else if (S.pull.mode === 'pulling') { S.pull.F = 0; S.pull.Fsmooth = 0; S.pull.fallT = 0; pullBrkLatch = false; }   // 推力窗内拉意向不传力（D18轮13#1：坡道段已开放·此分支仅剩推力窗重叠期）；D65轮60：Fsmooth/fallT 同点位清；D66轮61项②：破静闩同点位清
    if (Math.abs(car.v) < V_EPS) {
      /* 驻停判据 |g sinθ|≤μg cosθ */
      var drive = Fg + Fpush;
      var holdF = mu * N;
      if (Math.abs(drive) <= holdF) {
        car.v = 0; car.a = 0;
        bsLatch = false; pullBrkLatch = false;                       // D48轮43：静持＝破静闩回置（再破再播）；D65轮60项①：pull 破静闩同点位回置（车停稳后再拉可重新武装峰值窗）
        if (!shLatch && RS.hasStarted && !S.held && slopeSettingNow() > 0 && car.sp < S_SPLIT) { pulse('slopeHold'); shLatch = true; }   // 坡≠0坡道段停驻＝边沿一次
      }
      else {
        var sg = drive > 0 ? 1 : -1;
        if (!bsLatch && S.push.active && S.push.mode === 'tap') { pulse('breakStatic'); bsLatch = true; }   // D48轮43：tap破静边沿一次（重力滑落不发·pull破静在拉分支）
        f = (mu / K_STATIC) * N * sg;                            // D22轮17#8：破静即滑动摩擦μ_k＝μ_s/K_STATIC（掉格可见）
        car.a = (drive - f) / m;
        car.v += car.a * dt;
      }
    } else {
      shLatch = false;                                             // D48轮43：车动＝slopeHold闩再arm（再停驻再播）
      var sv = car.v > 0 ? 1 : -1;
      f = (mu / K_STATIC) * N * sv;                              // 摩擦逆相对滑动（D22轮17#8滑动摩擦＝μ_s/K_STATIC·N）
      var Fbrake = braking ? -sv * F_BRAKE_DEF : 0;              // D52轮46项⑦：刹车恒力与运动反向（与摩擦叠加·零交叉走下方vOld现成分支＝onRunStop停稳/chain同源）
      var vOld = car.v;
      car.a = (Fg + Fpush + Fbrake - f) / m;
      car.v += car.a * dt;
      if (car.v * vOld < 0) {                                  // 摩擦不得反推
        car.v = 0;
        if (braking) S.pedal.brake = false;                    // D52c轮47项③：刹车闩锁减速至 v=0 自动解除（恒力F_BRAKE_DEF 到位即松·再点再闩）
        onRunStop(vOld, onFlat);
      }
      /* 砝码脱离（轮4#3·D2双分支保留）：行程中只认切向减速度 |a_t|>μ板·g（0.5·常规路面μ≤0.35永不甩出；抱死滑动μ0.7可甩出）
         →前飞抛物（crashFly·水平初速=脱离瞬时车速）。判据只含切向项：car.a 由沿轨切向力合成，无法向/向心项——
         折点（坡→水平）切向v连续、θ跳变只改后续切向力，法向尖峰不入判据（轮4#3） */
      if (!S.weights && S.wN > 0 && vOld * car.a < 0 && Math.abs(car.a) > S.muBed * G) detachStack('crash', vOld);
    }
    /* 轮5#6：impulse推力期加速脱离＝|a|>μ板·g 才滑出留原地（detachStay·P3车弹走码愣一下）；小J（a≤μ板·g）砝码跟车不脱 */
    if (pushing && S.push.mode === 'impulse' && !S.weights && S.wN > 0 && Math.abs(car.a) > S.muBed * G) detachStack('impulse', 0);
    }
    }
    /* D13轮8#6：v0坡道期脱离＝|a|=v0/0.3>μ板·g（甩阈v0≈1.47m/s与质量无关涌现）——vx=0留原地detachStay（ramp为运动学给定·在力积分wrapper外判） */
    if (pushing && S.push.mode === 'v0ramp' && !S.weights && S.wN > 0 && Math.abs(car.a) > S.muBed * G) detachStack('impulse', 0);
    car.sp += car.v * PXM * dt;
    car.spin += car.v * PXM * dt / (17 * L.cartScale);         // 轮转速=v/r
    if (Math.abs(car.v) > 0.3) car.moved = true;
    /* 边界：左端clamp；挡块碰撞＝急停事件（轮6#1→轮7#3：停止条件 blockFaceX==前轮心x＋轮半径＝前轮最前缘齐平零穿入·carFrontX/blockFaceX单源·probe间隙∈±1px硬断言；
       D6④⑩响应顺序不变·轮4#5只认激活挡块） */
    if (car.sp < 8) { car.sp = 8; if (car.v < 0) car.v = 0; }
    var wc = world(car.sp), cth = Math.abs(Math.cos(wc.theta)) > 1e-6 ? Math.cos(wc.theta) : 1e-6;
    var frontX = carFrontX(wc);                                  // 前轮最前缘x（世界）
    for (var bi = 0; bi < S.blocks.length; bi++) {
      if (!S.blocks[bi].active) continue;                        // 惰性停置挡块不碰撞（轮4#5）
      var faceX = blockFaceX(S.blocks[bi]);                      // stop_block 迎车斜面底端（契约 faceX=-w/2+w*0.45=-0.05w 单源）
      if (frontX >= faceX && car.v > 0) {
        /* D6⑩ 碰撞响应顺序：①先捕获车碰前速度v_pre→②砝码脱离vx=v_pre、vy=0→③重力抛物线渲染(stepWeights)→④车v=0（撞前v继承照旧·轮5#1） */
        var vPre = car.v;
        if (!S.weights && S.wN > 0) detachStack('crash', vPre);
        car.sp -= (frontX - faceX) / cth;                      // 前轮最前缘切挡块面（世界x差沿切向投影回弧长·轮6#1）
        car.v = 0; car.a = -(vPre / dt);
        pulse('crash'); RS.hasCrashed = true;
        pulse('brakeStop'); RS.hasBraked = true;               // 急停语音链（s1-c2/s1-end·刹车删除后由挡块急停承载）
        blockStopPending = true;                               // D60轮55项③：撞块挡停→blockGuide 武装（停播报播完 end 钩消费·μ=0撞停/教学链suppress＝作废清）
        crashStopCtx = true; onRunStop(vPre, true); crashStopCtx = false;   // D62轮57项①真根因A修：撞块致停语境包裹（置位/复位各恰1处）＝onRunStop 首行守卫不清武装（旧直调→守卫 blockStopPending=false＝引导句永不接）
        break;
      }
    }
    /* 轮6#4：右端尽头隐形墙已去——s超轨道长按水平外推续积分（world()外推·车可驶出画布·曲线/读数续·重置拉回） */
    /* 匀速判定（|a|<阈值持续0.5s·P8/理想光滑共用） */
    if (S.run && Math.abs(car.v) > 0.3 && Math.abs(car.a) < A_UNI) S.uniformT += dt; else S.uniformT = 0;
    var wasUni = S.uniform;
    S.uniform = S.uniformT >= T_UNI;
    if (S.uniform && !wasUni) {
      RS.hasStarted = true;
      if (muEffAt(car.sp) === 0) { pulse('zeroUniform'); RS.hasUniformZero = true; }   // 轮7#6：零匀速＝有效μ为零（倒置+0.6时不误触发）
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
  function carFrontX(wc) {                                       // 轮7#3单源：前轮最前缘世界x＝前轮心x（FRONT_AXLE_SC轴向偏移＋轮心高sinθ项旋转入世界）＋轮半径WHEEL_R_SC（停时与挡块面齐平零穿入）
    wc = wc || world(S.car.sp);
    return wc.x + (FRONT_AXLE_SC * Math.cos(wc.theta) + WHEEL_R_SC * Math.sin(wc.theta)) * L.cartScale + WHEEL_R_SC * L.cartScale;
  }
  function blockFaceX(b) { var bd = blockDims(), w = world(b.sp), yH = WHEEL_R_SC * L.cartScale, fx = PROPS.stop_block.faceXAt(yH, bd), c = Math.cos(w.theta), s = Math.sin(w.theta); return w.x + fx * c + yH * s; }   // D13轮8#2单源：挡块迎车斜面在轮心高度处的世界x（faceXAt斜face几何＝件层append-only单源·旧顶缘-0.05w已废）；D69轮64项②同角旋转＝局部接触点(fx,−yH)经R(θ)入世界：w.x＋fx·cosθ＋yH·sinθ（与 drawBlocks 包旋转/blockHit 逆旋转同角单源 world(sp).theta）——**θ=0 退化 c=1,s=0 ⇒ w.x＋fx＝旧式逐字等价＝水平零回归证明**；停止条件1043/touchingBlock1671/__exp.blockFaceX2885 调用点零改（单源自动一致）
  function onRunStop(vOld, onFlat) {                           // 行进中停稳边沿→分段条语音（s1-a1/a2）
    if (!S.run || !S.car.moved || vOld < 0.3) { if (!crashStopCtx) blockStopPending = false; return; }   // D60轮55项③：无停播报→blockGuide 武装作废（自然停路径 pending 本就 false＝零影响）；D62轮57项①：撞块致停语境（crashStopCtx 单源判据）＝武装保活到挡停播报真播完（坡段撞块场景承接者＝crashFly·end 钩单源）
    S.car.moved = false;
    RS.stopped = true;
    var mu = muEffAt(S.car.sp);                                // 轮7#6：分段条判据用有效μ（倒置摩擦大增→粗糙段语义）
    if (mu >= 0.35) pulse('stopRough'); else if (mu > 0) pulse('stopSmooth');
    else blockStopPending = false;                             // D60轮55项③：μ=0撞停无停播报＝无end钩可接·武装作废（禁新造播报）
  }
  /* ===== D51轮45：标记＋教学链 逐帧检测（tick simulate后 与 __exp.step simulate后 同口径调用＝无头电池/真rAF行为一致） ===== */
  function updateChainAndMarks() {
    if (S.hPx === 0) { RS.chain1 = false; RS.chain2 = false; if (!chain3ReplayPending) RS.chain3 = false; }   // D52c轮47项⑤：坡=0禁链播报（trigger电平强制false·已武装未派发即清·切回坡>0不重播；stopRough/stopSmooth 已有hPx>0闸零改）；D57轮52项②：chain3 顺序补播闩期豁免（电平须持续到派发·补播完/硬重置即恢复清除）
    if (Math.abs(S.car.v) > V_EPS) runMoved = true;
    var zu = RS.zeroUniform === true;
    if (zu && !prevZeroUni && chain.step === 2) armChain3();
    prevZeroUni = zu;
    var stopA = RS.hasStarted && !S.held && S.car.sp >= S_SPLIT && Math.abs(S.car.v) <= V_EPS;
    if (stopA && !prevStopA && runMoved) { runMoved = false; onQualifiedStop(); }
    prevStopA = stopA;
  }
  function onQualifiedStop() {
    var fx = carFrontX();
    /* D52c轮47项③：水平模式（hPx=0）停稳＝「停止N」标记（与刹车N配对·brakeStopN 单源）；项②：标记记录门控 S.markOn（取消勾选已清空·再勾从第1次重记）；项⑤：坡=0不进教学链 */
    if (S.hPx === 0) {
      if (S.markOn) marks.push({ n: marks.length + 1, sp: S.car.sp, x: fx, label: '停止' + brakeStopN });
      onBrakeChainStop();                                        // D55轮50项④：水平刹车教学链停稳判定（链内刹停suppress通用词防双播·非链/未武装＝通用词照旧）
      dirty = true;
      return;
    }
    /* 坡>0：「第N次」标记（项②门控markOn）＋三步教学链（项⑤仅坡>0·d1/d2 比较基准＝停时车前端世界x） */
    if (S.markOn) marks.push({ n: marks.length + 1, sp: S.car.sp, x: fx, label: '第' + (marks.length + 1) + '次' });
    var muF = S.mu.flat;
    if (chain.step === 0 && muF > 0) {
      chain.step = 1; chain.d1 = fx; chain.mu1 = muF;
      suppressStopClips();
      RS.chain1 = true;
    } else if (chain.step === 1 && muF < chain.mu1 && fx > chain.d1 && !chain2Dispatched) {   // D56轮51项①：!chain2Dispatched 闸＝chain2每硬重置周期至多派发一次（钉死重播边沿）
      chain.step = 2; chain.d2 = fx;
      suppressStopClips();
      RS.chain2 = true;
    }
    /* 其余（乱序/链满/μ未降/d2≤d1/μ=0撞停）＝回落既有通用词路径（stopRough/stopSmooth 照常）·链留原step可重试 */
    dirty = true;
  }
  function suppressStopClips() {
    RS.stopRough = false; RS.stopSmooth = false;
    blockStopPending = false;                                  // D60轮55项③：教学链抑制停词＝挡停播报被链句替代·blockGuide 武装作废（end钩无承接者）
    if (pulseTimers.stopRough) { clearTimeout(pulseTimers.stopRough); pulseTimers.stopRough = null; }
    if (pulseTimers.stopSmooth) { clearTimeout(pulseTimers.stopSmooth); pulseTimers.stopSmooth = null; }
  }
  function armChain3() {
    if (chain.step !== 2 || pendingChain3 || chain3Timer || S.hPx === 0) return;   // D52c轮47项⑤：坡=0不武装chain3（禁链播报单源）
    if (zeroFlatConsumed) { startChain3Timer(); return; }        // 乱序：zeroFlat 早烧过→匀速建立即起3s计（不重播）
    pendingChain3 = true;
    clearTimeout(chain3Watchdog);
    chain3Watchdog = setTimeout(function () { chain3Watchdog = 0; if (pendingChain3 && chain.step === 2) { pendingChain3 = false; startChain3Timer(); } }, CHAIN3_FALLBACK_MS);
  }
  function startChain3Timer() {
    clearTimeout(chain3Timer);
    chain3Timer = setTimeout(function () { chain3Timer = 0; if (chain.step === 2) { chain.step = 3; RS.chain3 = true; dirty = true; } }, CHAIN3_DELAY_MS);
  }
  function onZeroFlatAudioEnd() {                                // vB-core __gvbClipEndHook('s1-zeroFlat')：音频 ended/error/文本模 单源→真实3s后 chain3
    if (!pendingChain3) return;
    pendingChain3 = false;
    clearTimeout(chain3Watchdog); chain3Watchdog = 0;
    startChain3Timer();
  }
  function chainHardReset() {                                    // 硬重置（resetRun(false)）专属：链/标记/zeroFlat消费闩全归零（引擎 firedSteps 由 GUIDE_RESET.all 重武装）
    chain.step = 0; chain.d1 = null; chain.d2 = null; chain.mu1 = null;
    marks.length = 0;
    brakeStopN = 0;                                              // D52c轮47项③：硬重置＝刹车/停止配对计数归零
    zeroFlatConsumed = false; pendingChain3 = false;
    clearTimeout(chain3Timer); chain3Timer = 0;
    clearTimeout(chain3Watchdog); chain3Watchdog = 0;
    RS.chain1 = false; RS.chain2 = false; RS.chain3 = false;
    chain2Dispatched = false;                                    // D56轮51项①：chain2派发闩随硬重置清（新周期可重播一次）
    /* D55轮50项④：硬重置＝刹车链全归零（chain3派发闩/静默勾选闩/chain7计时器同清·引擎 firedSteps 由 GUIDE_RESET.all 重武装） */
    brakeChain.step = 0; brakeChain.d1 = null; brakeChain.d2 = null; brakeChain.w1 = null;
    brakeSp = null; brakeUsed = false; chain3Dispatched = false; markOnSilent = false;
    chain4Dispatched = false; clearTimeout(chain4Watchdog); chain4Watchdog = 0;   // D56轮51项②：chain4派发闩＋看门狗随硬重置清
    chain3ReplayPending = false;                             // D57轮52项②：chain3顺序补播闩随硬重置清（坡=0禁链清除恢复全额生效）
    blockStopPending = false; blockGuideDispatched = false; RS.blockGuide = false;   // D60轮55项③：挡停接引导句武装/派发闩随硬重置清（新周期可再播一次）
    clearTimeout(blockGuideTimer); blockGuideTimer = 0;          // D62轮57项①：2s 引导句延时计时器随硬重置清（挂起延时作废＝每硬重置周期恰一次）
    uniformFlatFired = false;                                  // D60轮55项⑤：勾拉整句一次性闩随硬重置清（新周期可再播一次）
    pendingChain7 = false;
    clearTimeout(chain7Timer); chain7Timer = 0;
    clearTimeout(chain7Watchdog); chain7Watchdog = 0;
    RS.chain4 = false; RS.chain5 = false; RS.chain6 = false; RS.chain7 = false; RS.brakeChainStep = 0;
  }
  /* ===== D55轮50项③④：坡调0自动回起点（单源）＋水平刹车教学链 =====
     项③：坡设置四入口（rng-h滑杆/sel-shape/__exp.setH/__exp.setHUi）共用 slopeZeroAutoReturn——新 hPx==0 ∧ 车不在水平起点（sp≠CART_S0_FLAT ∨ |v|>V_EPS ∨ !held）→ resetRun(true) 软重置（参数/语音/标记/教学链保留）；已在起点＝no-op；坡>0切换零改。
     项④武装：D57轮52项②放宽＝教学已进到「减μ更远（chain.step>=2）／零匀速（RS.zeroUniform∨zeroFlatConsumed）」阶段后首次坡→0（与项③同事件）→ 自动勾选标记（静默·禁播markOn）＋武装刹车链（step4）；教学未进到该阶段（chain.step<2 且无零匀速）＝不武装（旧「chain3从未播过＝不武装」硬依赖已废＝蔡总14:27#2「用户不一定等播报结束才调坡」）。
     D56轮51项②方案A：chain4 不在坡→0当tick派发——延到 slopeZero 播完（clipEndHook('s1-slopeZero')→dispatchChain4）再播·15s看门狗兜底（slopeZero end钩悬挂）＝坡0当下只播 slopeZero·chain4 接播不互掐。
     D57轮52项②顺序补播：坡→0 时 chain3 尚未派发（chain3Dispatched=false∧chain.step>=2）＝chain3ReplayPending 置位→slopeZero 播完先补派 chain3→chain3 播完（clipEndHook('s1-chain3')）再派 chain4＝顺序 slopeZero→chain3→chain4 不跳级不丢；chain3 已派发（正常等播报结束路径）＝现状 slopeZero-end→chain4 零改；zeroFlat 被坡→0 打断＝照常（打断语义零改·其未播完的牛顿内容不补播）。
     D61轮56项①（蔡总12-06 23:59#1）：上段「补派 chain3」改静默补进——chain3 语音与 slopeZero 语义重复（补播场景＝用户已提前调坡零·slopeZero 播完再播「接下来我们把坡度调为零」多余）→slopeZero 播完直接 chain.step=3＋chain3Dispatched 置位＋dispatchChain4＝顺序 slopeZero→chain4（chain3 音频不派发）；正常路径 chain3 在 slopeZero 之前自然播＝引导句不重复·照旧零改。 */
  function autoCheckMark() {
    if (S.markOn) return;                                        // 已勾选＝no-op
    S.markOn = true;
    markOnSilent = true;
    var el = document.getElementById('chk-mark'); if (el) el.checked = true;
    RS.markOn = false;                                           // 静默闩期电平恒false＝引擎不见上升沿（markOn禁播·手动取消勾选即解除闩）
  }
  function armBrakeChain() {
    /* D57轮52项②武装闸放宽（蔡总14:27#2：用户不一定等播报结束才调坡）——旧闸 !chain3Dispatched||chain.step!==3 早退＝zeroFlat/chain3 没播完就调坡则断链（不勾标记不接chain4）；
       新闸＝教学已进到「减μ更远（chain.step>=2）／零匀速（RS.zeroUniform 脉冲 ∨ zeroFlatConsumed 闩）」阶段后，任何坡→0 都武装＋autoCheckMark（brakeChain.step===0 保至多武装一次） */
    if (!(chain.step >= 2 || RS.zeroUniform === true || zeroFlatConsumed) || brakeChain.step !== 0) return;
    if (!chain3Dispatched && chain.step >= 2) {
      /* 顺序补播：chain3 尚未派发＝改由 slopeZero 播完单源补派（下方 dispatchChain3Replay）——就地作废 armChain3 侧挂起的等待（zeroFlat 音频完+3s／25s看门狗），防 chain3 抢在 slopeZero 之前播＝乱序 */
      pendingChain3 = false;
      clearTimeout(chain3Timer); chain3Timer = 0;
      clearTimeout(chain3Watchdog); chain3Watchdog = 0;
      chain3ReplayPending = true;
    }
    autoCheckMark();
    brakeChain.step = 4; RS.brakeChainStep = 4;
    /* D56轮51项②方案A：坡→0当tick只武装（step4＋autoCheckMark）·不再立即置 RS.chain4——chain4 延到 slopeZero 播完（clipEndHook('s1-slopeZero') 单源）再派发·防 slopeZero 防抖脉冲掐断 chain4；
       看门狗兜底＝slopeZero end 钩悬挂（音频error/挂起）时 CHAIN4_FALLBACK_MS(15s) 超时仍武装未派发即补派发（同 chain3/chain7 先例；补播路径下亦为 chain3 end 钩悬挂的兜底） */
    clearTimeout(chain4Watchdog);
    chain4Watchdog = setTimeout(function () { chain4Watchdog = 0; dispatchChain4(); }, CHAIN4_FALLBACK_MS);
  }
  function dispatchChain4() {                                    // D56轮51项②：chain4 派发单源（slopeZero end 钩主路＋看门狗兜底 共用·chain4Dispatched 闩保至多一次·幂等）
    if (brakeChain.step !== 4 || chain4Dispatched) return;
    chain4Dispatched = true;
    clearTimeout(chain4Watchdog); chain4Watchdog = 0;
    RS.chain4 = true; dirty = true;
  }
  function dispatchChain3Replay() {                              // D57轮52项②→D61轮56项①：chain3 顺序补播改静默补进（蔡总12-06 23:59#1：chain3「接下来我们把坡度调为零，再推小车试试吧」与 slopeZero「现在我们调成一条水平路面」语义重复——补播场景＝用户已提前把坡调零）：不再置 RS.chain3=true（音频不派发），直接 chain.step=3＋chain3Dispatched 置位（状态机与「已消费」等价）＋chain3ReplayPending 消费即清＋dispatchChain4（与 onChain3AudioEnd 共用单源·禁第二套 chain4 派发实现）＝顺序 slopeZero→chain4；正常路径（chain3Dispatched 已派发）＝直派 chain4 零改·幂等
    if (!chain3ReplayPending || chain3Dispatched) { dispatchChain4(); return; }
    chain.step = 3;
    chain3Dispatched = true;
    chain3ReplayPending = false;
    dispatchChain4();
  }
  function onChain3AudioEnd() {                                  // D57轮52项②：vB-core __gvbClipEndHook('s1-chain3')——仅补播路径接 chain4（正常路径 chain3 播完时刹车链尚未武装＝dispatchChain4 早退·现状零改）；D61轮56项①后补播改静默补进（chain3ReplayPending 在 dispatchChain3Replay 内消费即清）＝本钩早退·接线保留零改
    if (!chain3ReplayPending) return;
    chain3ReplayPending = false;
    dispatchChain4();
  }
  function onSlopeZeroAudioEnd() {                               // D56轮51项②：vB-core __gvbClipEndHook('s1-slopeZero') 单源＝slopeZero 播完后接链（方案A：坡0当下只播 slopeZero·后续 clip 在其后接播不互相掐）；D57轮52项②：补播闩在＝先补 chain3（chain3 播完再 chain4）·否则直派 chain4（现状零改）
    if (chain3ReplayPending) { dispatchChain3Replay(); return; }
    dispatchChain4();
  }
  function slopeZeroAutoReturn() {
    if (S.hPx !== 0) return;
    armBrakeChain();
    if (S.held && S.car.sp === CART_S0_FLAT && Math.abs(S.car.v) <= V_EPS) return;   // 已在水平起点＝no-op
    resetRun(true);                                              // 软重置：参数/语音/标记/教学链（chain+brakeChain闭包）全保留
  }
  function onBrakeChainStop() {                                  // 水平停稳（onQualifiedStop hPx=0 分支）调用：完整「油门起步→刹车闩→v=0自解」刹停检测
    if (!brakeUsed) return;                                      // 非刹车闩停（撞块/自然滑行停）＝不入链·通用词照旧
    brakeUsed = false;
    var d = brakeSp !== null ? (S.car.sp - brakeSp) / PXM : null;   // 物理米＝markDistPairs 同公式单源
    brakeSp = null;
    if (brakeChain.step === 4) {
      brakeChain.step = 5; brakeChain.d1 = d; brakeChain.w1 = S.wN;
      suppressStopClips();
      RS.chain5 = true; RS.brakeChainStep = 5;
    } else if (brakeChain.step === 5 && brakeChain.w1 !== null && S.wN > brakeChain.w1 && d !== null && brakeChain.d1 !== null && d > brakeChain.d1) {
      brakeChain.step = 6; brakeChain.d2 = d;
      suppressStopClips();
      RS.chain6 = true; RS.brakeChainStep = 6;
      armChain7();
    }
    /* d2≤d1 或砝码未增＝禁播chain6（知识点保真）·回落通用词 stopRough/stopSmooth·链留step5可重试 */
  }
  function armChain7() {                                         // chain3+3s 机制镜像：chain6音频完（clipEndHook）→真实2s→chain7；25s看门狗兜底
    if (brakeChain.step !== 6 || pendingChain7 || chain7Timer) return;
    pendingChain7 = true;
    clearTimeout(chain7Watchdog);
    chain7Watchdog = setTimeout(function () { chain7Watchdog = 0; if (pendingChain7 && brakeChain.step === 6) { pendingChain7 = false; startChain7Timer(); } }, CHAIN7_FALLBACK_MS);
  }
  function startChain7Timer() {
    clearTimeout(chain7Timer);
    chain7Timer = setTimeout(function () { chain7Timer = 0; if (brakeChain.step === 6) { brakeChain.step = 7; RS.chain7 = true; RS.brakeChainStep = 7; dirty = true; } }, CHAIN7_DELAY_MS);
  }
  function onChain6AudioEnd() {
    if (!pendingChain7) return;
    pendingChain7 = false;
    clearTimeout(chain7Watchdog); chain7Watchdog = 0;
    startChain7Timer();
  }
  function onBlockStopAudioEnd() {                             // D60轮55项③：vB-core __gvbClipEndHook('s1-stopRough'/'s1-stopSmooth'/'s1-crashFly') 单源＝挡停播报播完接 blockGuide（武装＝撞块急停点 blockStopPending·D59 chain4接slopeZero-end先例同款）
    if (blockGuideDispatched) { blockStopPending = false; return; }   // 已播过＝武装吞掉（每硬重置周期恰一次）
    if (!blockStopPending) return;                             // 自然滑行停/抱死甩码 crashFly 等非挡停语境＝不接
    blockStopPending = false;
    startBlockGuideTimer();                                    // D62轮57项①：不再直接置电平——挡停播报真播完后隔 2s 再接引导句（蔡总07:20「隔个两秒」）
  }
  function startBlockGuideTimer() {                            // D62轮57项①：chain7 startChain7Timer 同款写法（clearTimeout＋BLOCK_GUIDE_DELAY_MS 到点置电平·重复调用只保留最后一次）——电平持续到派发→引擎派发→clipHook 消费即清＋置 blockGuideDispatched 闩（queue:true 重判契约同 chain 闩）
    clearTimeout(blockGuideTimer);
    blockGuideTimer = setTimeout(function () { blockGuideTimer = 0; if (blockGuideDispatched) return; RS.blockGuide = true; dirty = true; }, BLOCK_GUIDE_DELAY_MS);
  }

  /* 仿真推进（tick 与 __exp.step 共用；慢放只缩每帧推进仿真时间） */
  var acc = 0;
  function simulate(dtSim) {
    acc += dtSim;
    var n = 0;
    while (acc >= DT && n < 600) { physicsSub(DT); acc -= DT; n++; }
    if (acc > DT * 600) acc = 0;
  }

  /* ===== D43轮38项①P1：加载遮罩淡出（就绪单源·样式与 DOM 在 exp-motion.html）=====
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
  var SIM_DT = 1 / 60;           // D63轮58项③单源：仿真步长＝dtReal/1000·(S.slow?SLOWMO:1)——与 tick 内 simulate(...) 实参同源（禁重复表达式）；面板力值滚值 updateDisp 改吃本量＝慢放时滚值同步减速5倍（蔡总11:10「慢放0.2倍…所有过程包括涨动幅度就应该慢下来」）。VIS_DT 本体语义与 dragVisSweep 逐字零改＝D43/D44「慢放不减速拖拽手感」设计保留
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

  /* ===== rAF 单循环 ===== */
  var lastUserT = 0;
  /* D49轮44项②引导提醒计时（蔡总12-03 11:05#1逐字）：intro 音频播完起算·每满12s无用户动作播一次 s1-guide·播完周期重计（12s/24s/36s…）；
     任何用户动作→本 guide session 内永久终止（guideKilled 闩·硬重置 intro 重播才重新武装·软重置不武装）；
     武装源＝vB-core holdRelease 单点计数 window.__gvbIntroEndN（音频ended/文本调度完/看门狗/切模 四路同口径）；
     归零源＝s1-guide clip 实际播出（window.__gvbClipHook 消费闩·不受引擎 repeat/cooldown 影响）；
     解除武装＝markUser 单点（与 lastUserT 同源·禁多处散挂）。语音层自身控件（#guide-layer 内启动卡/三态浮标/重播/字幕）＝讲解交互非实验动作→
     只刷 lastUserT 不解除武装（否则浏览器音频解锁必点启动卡＝s1-guide 永不播·D46 旧 idle 口径同样把启动卡点击当活跃用户处理） */
  var introEndSeen = 0, guideKilled = false;
  /* D52b红A根因修复（主会话真电池实测：intro 音频未播完 guideArmed 已 true＋闸早开）：vB holdScheduleRelease 是裸 setTimeout——
     上一轮 intro 失败兜底/text 调度的释放定时器可跨过 GUIDE_RESET 重播，把新一轮 intro 的闸提前释放并 __gvbIntroEndN++（陈旧沿）→旧「见沿即武装」被假沿提前武装。
     修复（core 侧单源·vB 零改）：武装＝三闩齐——①s1-welcome 派发（__gvbClipHook）立新周期并清沿/落定闩＋解除武装（intro 期间 guideArmed 必须 false）；
     ②intro 真正落定＝__gvbClipEndHook('s1-welcome')（音频ended/error/text·sleep派发 四路同钩·settle 先于 holdRelease 释放＝真沿必带落定）；
     ③释放沿＝__gvbIntroEndN 变化（派发后）。陈旧沿＝有③无②→不武装，真 ended 到时②③齐→武装（12s周期/永久终止/软重置不重武装语义零改）。
     看门狗兜底：45s 释放无落定（音频悬挂不 settle）→边沿＋超时(46s)仍武装＝D49「四路同口径」保留 */
  var introLiveT = 0, introSettled = false, introEndEdge = false, INTRO_ARM_WATCHDOG_MS = 46000;
  /* D52轮46项⑤根因修复（蔡总观察「s1-guide一直重复播报」）：旧实现 __gvbClipHook（派发即播出start）把 guideT 归零后播放期间照常按墙钟累计——
     s1-guide 音频≈9.2s＜12s→下一次上升沿出现在上次「播出开始」+12s＝播完后仅≈2.8s→感知为一直重复。根因＝周期起点错挂在播出start且播放期间不冻结（引擎repeat上升沿+3s冷却本身无连珠bug）。
     修复（core侧单源·引擎/vB零改）：clipHook 置冻结闩＋guideT=0→tick 冻结期不累计→clipEndHook（音频ended/error/文本/sleep模即时）解冻＋guideT=0
     ＝12s从「上一次播完」起算（连续挂机每12s一次·契约逐字）；他clip打断＝新clipHook即解冻重计（打断时刻≈播完时刻）；看门狗 GUIDE_FREEZE_MAX 防 vB 启动层拦截（settle blocked 不回调end钩）漏钩永冻 */
  var guideClipFrozen = false, guideFrozenT0 = 0, GUIDE_FREEZE_MAX = 30000;
  var VIEW_CTL_SEL = '#guide-layer, #btn-full, #btn-mute, .back';   // D55轮50项①：视图类控件单源清单（全屏/静音/返回章卡＋语音层自有控件）——命中＝只刷 lastUserT（idle计时），不停播、不解除武装、不置 guideKilled
  /* D56轮51项③：「重新开始」软重置命中测试单源（纯函数·读 softResetOn()＋命中rect S._softReset·与 onDown 软重置命中同单源 softResetHitTest）——
     canvas pointerdown 命中软重置＝只刷 lastUserT，不停播/不置 guideKilled/不解除武装（与视图钮同待遇）；其余 canvas 实验操作（开始/踏板/拖器材）停播语义零改 */
  function softResetPointerHit(ev) {
    return !!(ev && ev.type === 'pointerdown' && ev.target === cv && softResetHitTest(canvasXY(ev)));
  }
  /* D58轮53项②（蔡总22:33#1「点空白不应停播」）：canvas 交互控件命中测试单源（纯函数·复用 onDown 命中链同一判据集·顺序同 onDown）——
     开始钮/轻推药丸/软重置（D56单源softResetHitTest共用）/踏板/探针/挡块/板上砝码堆/测力计/器材条缩略/图表轴钮 任一命中＝true；
     canvas pointerdown 空白处（全不命中）＝只刷 lastUserT，不停播/不置 guideKilled/不解除武装；命中交互控件＝停播照旧 */
  function canvasInteractiveHit(p) {
    if (S.held && S._startBtn && inRect(p, S._startBtn)) return true;
    if (tapPillOn() && S._tapPill && inRect(p, S._tapPill)) return true;
    if (softResetHitTest(p)) return true;
    if (S._pedals && (inRect(p, S._pedals.throttle) || inRect(p, S._pedals.brake))) return true;
    if (probeHit(p) >= 0) return true;
    if (blockHit(p) >= 0) return true;
    if (weightStackHit(p)) return true;
    if (meterHit(p)) return true;
    if (dockCellAt(p) >= 0) return true;
    if (S._axisTabs) { for (var i = 0; i < S._axisTabs.length; i++) if (inRect(p, S._axisTabs[i])) return true; }
    return false;
  }
  function blankCanvasPointerHit(ev) {
    return !!(ev && ev.type === 'pointerdown' && ev.target === cv && !canvasInteractiveHit(canvasXY(ev)));
  }
  /* D67轮62项②（蔡总08:30裁决「所有的器材只有从托盘托出的那一刻才播报语音，其余时刻都不播报，也不打断其他播报」）：器材拖动豁免命中测试单源（纯函数·与 canvasInteractiveHit 同款判据集，但**仅四类器材的场内既有实例**：探针/挡块/板上砝码堆/测力计）——
     canvas pointerdown 命中四类器材场内实例＝只刷 lastUserT，不停播/不置 guideKilled/不解除武装（拖动器材不打断在播语音·撞停播报中拖挡块→carrier 不被掐→自然播完→end钩→2s→引导句 s1-blockGuide 自动接上）；
     ⚠️ **不含 dockCellAt**（托盘拖出＝派发新句·照旧停播·属既有 D52c 打断语义）；⚠️ 不含踏板/开始钮/轻推药丸/软重置/坐标轴 Tab（各自既有豁免或照旧停播） */
  function equipDragPointerHit(ev) {
    if (!ev || ev.type !== 'pointerdown' || ev.target !== cv) return false;
    var p = canvasXY(ev);
    return probeHit(p) >= 0 || blockHit(p) >= 0 || weightStackHit(p) || meterHit(p);
  }
  function markUser(ev) {
    lastUserT = performance.now();
    if (ev && ev.target && ev.target.closest && ev.target.closest(VIEW_CTL_SEL)) return;
    if (softResetPointerHit(ev)) return;   // D56轮51项③：软重置命中＝不停播不解除武装（同视图钮待遇）
    if (blankCanvasPointerHit(ev)) return;   // D58轮53项②：canvas空白pointerdown＝只刷lastUserT·不停播不置guideKilled不解除武装（非canvas目标/交互控件命中语义零改）
    if (equipDragPointerHit(ev)) return;   // D67轮62：拖动器材（场内既有实例·四类）＝只刷 lastUserT·不停播不置 guideKilled 不解除武装（蔡总08:30「也不打断其他播报」）；托盘拖出与其余控件照旧停播
    guideKilled = true; RS.guideArmed = false;
    if (window.__gvbUserStop) window.__gvbUserStop();   // D53轮48项②：任何用户动作→立即停播当前在播语音（vB-core 单源钩子·与 guideKilled 同事件源同判据：语音层自有控件上方早退＝不打断）
  }
  window.__gvbClipHook = function (kind, audioId) {
    /* D52b红A：intro（s1-welcome）派发＝新周期起点——清沿/落定闩＋解除武装（intro 期间 guideArmed 必须 false·硬重置 wipe 后双保险） */
    if (audioId === 's1-welcome') { introLiveT = performance.now(); introSettled = false; introEndEdge = false; RS.guideArmed = false; RS.guideT = 0; }
    /* D52轮46项⑤：s1-guide 派发＝冻结周期计数＋归零（播完才起算12s·解冻单源在 __gvbClipEndHook）；他clip派发时若guide冻结中＝被打断→即解冻重计 */
    if (audioId === 's1-guide') { RS.guideT = 0; guideClipFrozen = true; guideFrozenT0 = performance.now(); }
    else if (guideClipFrozen) { guideClipFrozen = false; RS.guideT = 0; }
    /* D51轮45项②：教学链闩消费即清（派发后清→queue重判/下轮沿无残留）＋zeroFlat消费标志（乱序口径：早烧→step2匀速建立后直接3s计·不重播） */
    if (audioId === 's1-chain1') RS.chain1 = false;
    if (audioId === 's1-chain2') { RS.chain2 = false; chain2Dispatched = true; }   // D56轮51项①：chain2派发闩＝每硬重置周期至多一次（钉死重播边沿·μ=0 settle互斥双保险）
    if (audioId === 's1-chain3') { RS.chain3 = false; chain3Dispatched = true; }   // D55轮50项④：chain3派发闩＝刹车链武装前置（从未播过＝坡调0不武装）
    if (audioId === 's1-chain4') RS.chain4 = false;
    if (audioId === 's1-chain5') RS.chain5 = false;
    if (audioId === 's1-chain6') RS.chain6 = false;
    if (audioId === 's1-chain7') RS.chain7 = false;
    if (audioId === 's1-blockGuide') { RS.blockGuide = false; blockGuideDispatched = true; }   // D60轮55项③：消费即清（电平持续到派发·queue重判契约）＋一次性闩（每硬重置周期恰一次）
    if (audioId === 's1-uniformFlat') uniformFlatFired = true;   // D60轮55项⑤：一次性闩＝勾拉整句20.33s每硬重置周期只播一次（syncMRR 闩生效期 hookPull 电平恒false）
    if (audioId === 's1-zeroFlat') zeroFlatConsumed = true;
  };
  window.__gvbClipEndHook = function (id) { if (id === 's1-welcome') introSettled = true; if (id === 's1-zeroFlat') onZeroFlatAudioEnd(); if (id === 's1-chain3') onChain3AudioEnd(); if (id === 's1-chain6') onChain6AudioEnd(); if (id === 's1-slopeZero') onSlopeZeroAudioEnd(); if (id === 's1-stopRough' || id === 's1-stopSmooth' || id === 's1-crashFly') onBlockStopAudioEnd(); if (id === 's1-guide' && guideClipFrozen) { guideClipFrozen = false; RS.guideT = 0; } };   // D51轮45项②：vB-core append-only 钩＝clip音频ended/error/文本模单源→chain3真实3s延迟计时；D55轮50项④：chain6播完→chain7真实2s（同机制镜像）；D56轮51项②方案A：slopeZero播完→dispatchChain4（chain4延后接播不互掐）；D57轮52项②：chain3播完→补播路径接chain4（顺序slopeZero→chain3→chain4）；D60轮55项③：挡停播报（stopRough/stopSmooth·带砝码撞块被crashFly顶掉时由crashFly）播完→blockGuide接播（blockStopPending武装闸·非挡停语境恒false不接）；D52轮46项⑤：s1-guide播完＝解冻＋归零（周期起点＝播完）；D52b红A：s1-welcome落定闩＝武装前置（陈旧释放沿无落定不武装）
  function tick(now) {
    var dtReal = lastNow ? Math.min(48, now - lastNow) : 16; lastNow = now;
    VIS_DT = dtReal / 1000;                                        // D43轮38项④P7：拖拽视觉 lerp 帧步长（绘制层单源·与物理积分时间零耦合）
    dragVisSweep();
    RS.idle = (now - lastUserT) / 1000;
    /* D49轮44项②→D52b红A：intro 结束事件（vB-core holdRelease→__gvbIntroEndN 计数增）＝释放沿登记；武装＝沿∧落定（s1-welcome EndHook 已收）双闩齐·
       看门狗兜底（沿到而无落定＝音频悬挂 45s 路）超时仍武装；guideKilled 期间不武装（intro 播放中有用户动作＝永久终止）；
       guideArmed 期间按真实墙钟累计 guideT（dtReal＝rAF 帧步长·与仿真/慢放零耦合＝12s 是真实秒） */
    var ien = window.__gvbIntroEndN || 0;
    if (ien !== introEndSeen) { introEndSeen = ien; introEndEdge = true; }
    if (introEndEdge && !guideKilled && RS.guideArmed !== true &&
        (introSettled || (introLiveT > 0 && now - introLiveT >= INTRO_ARM_WATCHDOG_MS))) { RS.guideArmed = true; RS.guideT = 0; }
    if (guideClipFrozen && performance.now() - guideFrozenT0 > GUIDE_FREEZE_MAX) { guideClipFrozen = false; RS.guideT = 0; }   // D52轮46项⑤：冻结看门狗（漏钩兜底·解冻后重新起算）
    if (RS.guideArmed === true && !guideClipFrozen) RS.guideT = (RS.guideT || 0) + dtReal / 1000;   // D52轮46项⑤：s1-guide播放冻结期不累计（周期起点＝播完·非播出start）
    if (S.trans.active) {                                      // 飞入飞出600ms
      S.trans.t += dtReal;
      if (S.trans.t >= TRANS_MS) {
        S.trans.active = false; S.trans.t = TRANS_MS;
        if (S.trans.cb) { var cb = S.trans.cb; S.trans.cb = null; cb(); }
      }
      dirty = true;
    }
    SIM_DT = dtReal / 1000 * (S.slow ? SLOWMO : 1);                // D63轮58项③：仿真步长单源（下行 simulate 实参 ＋ updateDisp 面板滚值 两处共用·禁重复表达式；trans 守卫语义逐字零改）
    if (!S.trans.active || S.trans.dir === 'in') simulate(SIM_DT * (S.trans.active ? 0 : 1));
    /* D13轮8#5：旧「拖拽中鼠标停≥STILL_MS＝coasting」超时分支已删——intent滞回＝仅松手/明显回拖向车/脱钩才coast（onMove/onUp）·鼠标停住/微抖不断拉 */
    syncPullIntent();
    updateChainAndMarks();                                       // D51轮45：标记计数＋教学链停稳/匀速边沿检测（simulate后·绘制前）
    /* D15轮10#2：砝码吸附动画推进（幽灵从松手点easeOut飞板中叠放位→addWeight(1)） */
    if (S.wSnap) {
      S.wSnap.t += dtReal / 1000;
      var kS = Math.min(1, S.wSnap.t / W_SNAP_T), eS = easeOut(kS);
      S.wDrag = { x: S.wSnap.x0 + (S.wSnap.tx - S.wSnap.x0) * eS, y: S.wSnap.y0 + (S.wSnap.ty - S.wSnap.y0) * eS };
      if (kS >= 1) { S.wSnap = null; S.wDrag = null; addWeight(1); }
    }
    /* D62轮57项②：测力计飞回托盘动画推进（dtReal 真实帧步长＝与仿真时间/慢放解耦·wSnap 同款·easeOut 复用禁第二套缓动）——起点在路面（下方）终点在顶部托盘格＝「从下面进入托盘」；动画期 meter.on 保持 true∧hooked=false（updateHook 早退＝表不随车）；到位归托盘待命 */
    if (S.meterDock) {
      S.meterDock.t += dtReal / 1000;
      var kM = Math.min(1, S.meterDock.t / METER_DOCK_T), eM = easeOut(kM);
      S.meterDock.e = eM;
      S.meter.x = S.meterDock.x0 + (S.meterDock.tx - S.meterDock.x0) * eM;
      S.meter.hy = S.meterDock.y0 + (S.meterDock.ty - S.meterDock.y0) * eM;
      if (kM >= 1) { S.meter.on = false; S.meterDock = null; }
    }
    syncProbes(); updateHook(); syncOverlay(); syncMRR(); updateDisp();   // D44轮39项②：力值滚值显示层逐帧逼近（D63轮58项③：单源改吃仿真步长 SIM_DT＝与 simulate 同源·慢放同步减速；物理零碰）
    dirty = true;                                              // 全canvas常驻重绘（动画期间禁逐帧DOM写）
    draw(now);
    bootFrameDone();                                             // D43轮38项①P1：首个成功全绘制帧＝遮罩就绪源之一（幂等）
    requestAnimationFrame(tick);
  }
  function syncProbes() {                                      // D6⑦：轨外整车实例＝实时|v|（与10Hz采样解耦）
    var av = Math.abs(S.car.v);
    for (var i = 0; i < S.probes.length; i++) if (S.probes[i].free) S.probes[i].v = av;
  }
  /* D13轮8#5：测力计表位＝派生量——挂钩态每帧 表位=车钩点+绳长沿拉向（轮心anchor−dir·(钩偏移+绳自然长)）＋低通平滑（鼠标抖动不晃表·engage瞬间snap直达）；
     钩偏移＝meter_side横放契约 hookX=x+dir·off（离屏同参预取缓存·页面禁自算）；近车半径HOOK_R自动钩已废——engage只在拖拽中挂钩与车身bbox重叠时（onMove） */
  var hookOffCache = { k: '', v: 0 };
  function meterHookOff(dir) {
    var key = dir + '_' + L.meterH;
    if (hookOffCache.k === key) return hookOffCache.v;
    if (!METER_OC) METER_OC = document.createElement('canvas').getContext('2d');
    var ret = PROPS.meter_side(METER_OC, 0, 0, { r: 0, range: 5, bodyH: L.meterH, orient: 'h', dir: dir });
    var v = (ret && ret.ready) ? ret.hookX * dir : L.meterH * 0.5;
    hookOffCache = { k: key, v: v };
    return v;
  }
  function meterTarget() {                                       // D22轮17#9：稳态表位＝钩轮心锚−dir·(钩偏移+绳自然长)沿轨道切向(cosθ,sinθ)（θ=0水平退化零diff）
    var dir = meterDir(), a = wheelAnchor(dir);
    var th = world(S.car.sp).theta;
    var d = meterHookOff(dir) + CART_LEN_SC * L.cartScale * METER_ROPE_FRAC;
    return { x: a.x - dir * d * Math.cos(th), y: a.y - dir * d * Math.sin(th) };
  }
  function meterTargetX() { return meterTarget().x; }
  function updateHook() {                                      // D13轮8#5：挂钩态表位低通跟随派生位（车动表随动·鼠标只传intent不定表位）；未挂钩态零动作（engage全在onMove·D17轮12#2上移unhook滞回在此每帧推进＝鼠标停住上方也能到时脱钩）
    if (!S.meter.on || !S.meter.hooked) return;
    /* D17轮12#2：unhook只认上——拖拽中鼠标y高于车bbox顶−UNHOOK_UP_DY=30px须持续≥UNHOOK_HOLD_T=0.2s才unhook回竖放自由拖（回位即清计时）；
       左右拉任何距离保持挂钩（D16 x出带滞回unhook已废·方向随拖向side滞回照旧）；松手=coast撤力但保持挂钩（onUp）；拖回dock=删除照旧 */
    if (S.meter.dragging) {
      var bbH = carBBox();
      if (S.meter.ptrY < bbH.y0 - UNHOOK_UP_DY) {
        if (!S.meter.outT) S.meter.outT = performance.now();
        else if (performance.now() - S.meter.outT >= UNHOOK_HOLD_T * 1000) { meterUnhookFree(); return; }
      } else S.meter.outT = 0;
    }
    var tt = meterTarget(), tx = tt.x, ty = tt.y;
    /* D16轮11#2：engage瞬间0.15s吸附动画——easeOut从拖拽起始位engX0/engY0→稳态位（禁瞬跳·旧snap直达已废）；动画期跳过低通 */
    if (S.meter.engT0) {
      var kE = Math.min(1, (performance.now() - S.meter.engT0) / (METER_ENG_T * 1000)), eE = easeOut(kE);
      S.meter.x = S.meter.engX0 + (tx - S.meter.engX0) * eE;
      S.meter.hy = S.meter.engY0 + (ty - S.meter.engY0) * eE;
      if (kE >= 1) S.meter.engT0 = 0;
      return;
    }
    S.meter.x += (tx - S.meter.x) * METER_SMOOTH;
    S.meter.hy += (ty - S.meter.hy) * METER_SMOOTH;
  }
  function meterDockTarget() {                                 // D62轮57项②单源：飞回目标＝顶部器材托盘测力计格（METER_DOCK_CELL·drawDockBar 同下标）竖放缩略体中心（顶锚 c.y+2 ＋ bodyH=c.h−6 半高）
    var c = L.dockCells[METER_DOCK_CELL];
    return { x: c.x + c.w / 2, y: c.y + 2 + (c.h - 6) / 2 };
  }
  function meterAutoUnhookDock() {                             // D62轮57项②：踏板按下→自动脱钩＋飞回托盘动画（蔡总08:26裁决「要有一个从下面进入托盘的动画过程」＝禁瞬跳/禁突然消失/禁渐隐）；未挂钩或无实例＝no-op（既有 unhook 两路径不走本动画）
    if (!S.meter.on || !S.meter.hooked) return;
    var tg = meterDockTarget();
    S.meter.hooked = false; S.meter.outT = 0; S.meter.engT0 = 0; S.meter.dragging = false;
    S.pull.dragging = false; S.pull.active = false; S.pull.mode = 'idle'; S.pull.F = 0; S.pull.Fsmooth = 0; S.pull.cand = ''; S.pull.peakT = 0; S.pull.fallT = 0; pullBrkLatch = false;   // 撤拉意向（表针0·绳松·车自行加速）；D63轮58项①：峰值窗随脱钩清零（挂钩/脱钩幂等·与 pullPeakActive 的 mode 守卫双保险）；D65轮60：Fsmooth/fallT 清零点与 F=0 同点位；D66轮61项②：破静闩同点位清
    S.meterDock = { x0: S.meter.x, y0: S.meter.hy, tx: tg.x, ty: tg.y, t: 0, e: 0 };
    hookTeachRelease();                                        // D62轮57项④：自动脱钩＝教学μ托管解除
  }
  function meterUnhookFree() {                                 // D16轮11→D17轮12#2：unhook回竖放自由拖（位跟最近鼠标·pull归idle）——上移持续0.2s到时（updateHook单点判定·onMove即时脱已废）；D62轮57项②：本路径不走飞回动画（竖放原地自由拖·既有语义零改）
    S.meter.hooked = false; S.meter.outT = 0; S.meter.engT0 = 0;
    S.meter.x = S.meter.ptrX; S.meter.y = S.meter.ptrY - L.meterH / 2;
    S.pull.dragging = false; S.pull.active = false; S.pull.mode = 'idle'; S.pull.F = 0; S.pull.Fsmooth = 0; S.pull.cand = ''; S.pull.peakT = 0; S.pull.fallT = 0; pullBrkLatch = false;   // D63轮58项①：上移滞回脱钩＝峰值窗清零（同 meterAutoUnhookDock 幂等口径）；D65轮60：Fsmooth/fallT 清零点与 F=0 同点位；D66轮61项②：破静闩同点位清
    hookTeachRelease();                                        // D62轮57项④：上移滞回脱钩＝托管解除
  }
  /* D16轮11#1：engage并集谓词单源（onMove拖拽中＋__exp.engageTest探针共用）＝①钩点与车bbox重叠 OR ②钩点在车侧带（水平外扩METER_BAND_X＋垂直车高带） OR ③鼠标位置进车侧带；
     ③守卫＝表体中心(S.meter.x, S.meter.y+meterH/2)距车bbox最近点≤METER_GUARD_R=200px（防横穿误触·①②不受守卫）；返回触发源'bbox'/'band'/'mouse'/''（空=不engage） */
  function meterEngageAt(p, bbM) {
    var hk = { x: S.meter.x, y: meterHookY() };
    if (hk.x > bbM.x0 && hk.x < bbM.x1 && hk.y > bbM.y0 && hk.y < bbM.y1) return 'bbox';
    if (hk.x > bbM.x0 - METER_BAND_X && hk.x < bbM.x1 + METER_BAND_X && hk.y > bbM.y0 && hk.y < bbM.y1) return 'band';
    if (p.x > bbM.x0 - METER_BAND_X && p.x < bbM.x1 + METER_BAND_X && p.y > bbM.y0 && p.y < bbM.y1) {
      var mcx = S.meter.x, mcy = S.meter.y + L.meterH * 0.5;
      var gdx = Math.max(bbM.x0 - mcx, 0, mcx - bbM.x1), gdy = Math.max(bbM.y0 - mcy, 0, mcy - bbM.y1);
      if (Math.sqrt(gdx * gdx + gdy * gdy) <= METER_GUARD_R) return 'mouse';
    }
    return '';
  }
  function meterHookY() { return S.meter.y + L.meterH * 0.86; }   // 竖放提携态钩点＝本体下部（engage重叠判定用·横放态表位/钩线全派生自wheelAnchor）
  /* D15轮10#5①：intent双向最小dwell——onMove只登记候选方向（cand/candT/candD0），本函数（tick每帧＋onMove同路）判：
     候选持续≥DWELL_MS=0.3s 且 自候选起点累计位移≥DWELL_DX=3px 才切换mode（pulling⇄coasting双向）·中途反向/复位＝候选作废（防逐帧颤振） */
  function syncPullIntent() {
    if (!S.pull.dragging || !S.pull.cand) return;
    if (performance.now() - S.pull.candT < DWELL_MS) return;
    if (Math.abs(S.pull.lastDist - S.pull.candD0) < DWELL_DX) return;
    if (S.pull.cand === 'pulling') {
      S.pull.mode = 'pulling';                                      // D48轮43：弹簧张力F_app>fmax力积分破静（breakStatic脉冲接管演出）；D63轮58项①：破静边沿（physicsSub bsLatch）置 peakT 峰值窗＝窗内 μ_s·N（本行禁置位·置位点恰1处）
    } else if (S.pull.cand === 'coasting') {
      S.pull.mode = 'coasting'; S.pull.F = 0; S.pull.Fsmooth = 0; S.pull.fallT = 0; pullBrkLatch = false;   // D65轮60：Fsmooth/fallT 清零点与 F=0 同点位（撤拉＝升力态作废·下次拉动从0起）；D66轮61项②：破静闩同点位清
    }
    S.pull.cand = '';
  }
  function syncMRR() {
    var car = S.car;
    RS.v = Math.round(car.v * 100) / 100; RS.a = Math.round(car.a * 100) / 100;
    RS.spFrac = GEOM ? car.sp / GEOM.length : 0;
    RS.onFlat = car.sp >= S_SPLIT; RS.running = S.run;
    RS.uniform = S.uniform; RS.pull = S.pull.active; RS.pullF = Math.round(S.pull.F * 100) / 100;   // D62轮57项③：镜像同步去1位量化→2位（与 D61 面板2位小数同口径·禁保留1位量化＝否则 trigger/探针读到与面板不一致值）
    RS.probeCount = S.probes.length;
    RS.muSlope = S.mu.slope; RS.muFlat = S.mu.flat; RS.muBed = S.muBed;
    RS.hPx = S.hPx; RS.shape = S.shape; RS.weights = S.wN;
    RS.slow = S.slow; RS.diagram = S.diagram; RS.narr = S.narr;
    RS.locked = S.locked; RS.upright = S.upright;
    RS.markOn = markOnSilent ? false : S.markOn;                 // D51轮45项①：标记电平逐帧同步（checkbox单源·wipe后自愈）；D55轮50项④：自动勾选静默闩期恒false＝引擎无上升沿（markOn禁播）
    RS.brakeChainStep = brakeChain.step;                         // D55轮50项④：刹车链步只读镜像
    RS.hookPull = S.meter.hooked && S.pull.active && S.pull.mode === 'pulling';   // D60轮55项⑤：测力计勾住＋拉动电平镜像单源（guide-data trigger 叠 onFlat＝勾住并且拉动就播·不再仅匀速）
    if (uniformFlatFired) RS.hookPull = false;                   // D60轮55项⑤：已播过电平恒false＝一次性闩（每硬重置周期一次·D58 chain2逐帧硬清同款·防20.33s长句反复播）
    if (S.mu.flat === 0) RS.chain2 = false;                      // D58轮53项①断2：μ=0逐帧硬清chain2触发电平（与断1 guide-data queue:false＝无过期排队条目、断3 D57 trigger硬闸/D56派发闩叠加＝任何边沿置闩当帧即清·无残留可排空补播）
  }

  /* ===== 力示意图（ForceOverlay 箭体＋core 单源标签布局·D6②全中文标签·禁N=/G=/f=字母主标签） =====
     D52c轮47项⑥：箭体仍走 ForceOverlay（register label:''＝禁其内部标签）·标签统一由 core drawForceLabels 单源布局——
     D68轮63项①：白底盒**近端边缘贴箭尖外 gap**（水平箭＝文字整体在尖的外侧同轴·竖直箭＝整体在尖上/下·斜箭＝沿箭向整体在外）⇒箭体/箭头永不被自家白底盒盖住；
     两标签 bbox 相交＝后画者**沿箭向再往外推**（保持同轴·禁弹到箭上方/下方）·仅沿向外推 guard 用尽仍碰撞才回退法向弹（兜底·正常布局不可达）；
     新增踏板驱动力箭（油门ramp＝m·a+摩擦／巡航＝摩擦平衡值 前向·刹车＝恒力F_BRAKE_DEF 后向）＝旧「只画摩擦」bug 修复 */
  var overlayLabels = [];   // 本帧力标签 [{x0,y0,ux,uy,len,color,text}]（syncOverlay 重建·drawForceLabels 消费）
  var MIN_ARROW_PX = 14;    // D55轮50项⑤：最小可见箭长单源（箭体经 force-overlay append-only spec.minPx 透传·标签布局 forceArrowLen 同读＝禁第二套几何；库内部 MINLEN=10 被 14 覆盖为 no-op）
  var FORCE_LABEL_GAP = 12; // D55轮50项⑤：标签距箭尖间隙单源（drawForceLabels 沿箭向延长线落点）；D68轮63项①语义改＝**白底盒近端边缘**距箭尖间隙（旧＝盒中心距箭尖⇒半宽35px回盖箭尖外23px＝整支短箭被自家盒吃掉·蔡总2026-12-08 10:42「拉力的箭头完全看不见」）
  function forceArrowLen(magN, maxLen) {
    var CM = (window.ForceOverlay && window.ForceOverlay.getScale) ? window.ForceOverlay.getScale() : 26;
    var len = (magN || 0) * CM;
    if (typeof maxLen === 'number' && maxLen > 0) len = Math.min(len, maxLen);
    if (len < MIN_ARROW_PX) len = MIN_ARROW_PX;
    return len;
  }
  function regForce(FO, id, point, dir, magN, color, text, maxLen) {
    FO.register(id, { point: point, dir: dir, magN: magN, color: color, label: '', minPx: MIN_ARROW_PX });   // label:''＝ForceOverlay 不画字（core drawForceLabels 单源画）；minPx＝D55项⑤最小可见箭长（magN注册值不变＝钩子/断言读真实值·显示下限库侧单点）
    var m = Math.hypot(dir.x, dir.y) || 1;
    overlayLabels.push({ x0: point.x, y0: point.y, ux: dir.x / m, uy: dir.y / m, len: forceArrowLen(magN, maxLen), color: color, text: text });
    /* D68轮63项②：箭体几何镜像（探针钩子·不参与渲染/物理）——__exp.forceArrows() 供 case81 以 forceArrowLen 单源算箭尖/箭身中点，核对任何标签盒都不盖箭 */
    S._forceArrowSpecs = S._forceArrowSpecs || {};
    S._forceArrowSpecs[id] = { point: { x: point.x, y: point.y }, dir: { x: dir.x, y: dir.y }, magN: magN };
  }
  function unregForce(FO, id) { FO.unregister(id); if (S._forceArrowSpecs) delete S._forceArrowSpecs[id]; }   // D68轮63项②：注销与镜像同步（探针钩子·渲染/物理零影响）
  function syncOverlay() {
    var FO = window.ForceOverlay; if (!FO) return;
    overlayLabels.length = 0;
    if (!S.diagram) { S._fricMagN = null; unregForce(FO, 'grav'); unregForce(FO, 'norm'); unregForce(FO, 'fric'); unregForce(FO, 'pullF'); unregForce(FO, 'drive'); unregForce(FO, 'brakeF'); unregForce(FO, 'blockF'); return; }   // D66轮61项⑤：示意图关＝无摩擦箭可核对，镜像置 null（探针据此跳过断言而非误读 0）
    var car = S.car, m = carMass();
    var lbl = S.diagram;   // D53轮48红1：箭标显隐单源恢复（D46契约：箭标跟箭走＝示意图开→标签带值·与 S.values 数值勾选解耦·drawReadout 仍 S.values 门零改）——标签文本经 fTxt 统一带值（D52c 沿箭向标位布局保留）
    function fTxt(nm, val, dp) { return lbl ? nm + ' ' + val.toFixed(dp || 2) + 'N' : nm; }   // D62轮57项③：可选位数参；D69轮64项①：缺省 dp=2＝全部力箭标统一2位小数（蔡总12:11#1「匀速直线运动下，拉力值怎么跟摩擦力值大小不相等？」——物理实测相等 pullF.magN===fric.magN===1.3364，旧口径半截＝箭标'拉力 1.34N'(传2) vs '摩擦力 1.3N'(缺省1) 同屏假不等；改后摩擦/重力/支持力/驱动/刹车/挡块力全2位＝与面板 D61 2位同口径；拉力调用显式传2保留＝与缺省等价）
    var p = GEOM.at(car.sp), th = p.theta;
    var w = world(car.sp);
    var hh = 60 * L.cartScale;
    var com = { x: w.x - Math.sin(th) * hh, y: w.y - Math.cos(th) * hh };
    var N = m * G * Math.cos(th);
    var fwd = { x: Math.cos(th), y: Math.sin(th) };      // 沿轨前向（+s 前进/下坡）
    var back = { x: -Math.cos(th), y: -Math.sin(th) };
    var fkin = pullMuEff(muEffAt(car.sp)) * N;           // 滑动摩擦 μ_k·N（D22轮17#8）；D66轮61项③改吃单源 pullMuEff（与面板 gripReadout 滑动支同一函数＝同屏一致·旧式 muEffAt/K_STATIC*N 在拉动回落窗内与面板 fmax→μ_k·N 插值不同源⇒互相矛盾）——**非拉动场景 pullFallActive()=false ⇒ pullMuEff(μ)≡μ/K_STATIC ⇒ 数值与旧式完全等价（零改证明）**
    /* 箭头标签跟车走（ForceOverlay 注册点=车质心）：重力/支持力/摩擦力＋值单位（标签由 drawForceLabels 单源画） */
    regForce(FO, 'grav', com, { x: 0, y: 1 }, m * G, COL.grav, fTxt('重力', m * G));
    regForce(FO, 'norm', com, { x: -Math.sin(th), y: -Math.cos(th) }, N, COL.norm, fTxt('支持力', N));
    var fmag = 0, fdir = null;
    if (Math.abs(car.v) > V_EPS) { fmag = fkin; fdir = { x: back.x * (car.v > 0 ? 1 : -1), y: back.y * (car.v > 0 ? 1 : -1) }; }   // D22轮17#8滑动摩擦μ_k·N
    /* D69轮64项③（D68上报真bug·蔡总14:57「开工，一起修」）：静止支＝静摩擦与**净切向驱动**等大反向（heldExtT 与面板 gripReadout held支同源单源·禁两处各写ext）·上限 μ_s·N——
       旧码双错：①大小 min(|m·G·sinθ|＋(pull.active?S.pull.F:0), μ_s·N)＝绝对值相加≠净驱动（坡上拉上坡时反向力被加成·与面板 min(|ext|,fmax) 同屏矛盾）②方向 back·sign(sinθ)：水平 sinθ=0→−1→fdir=fwd＝与右拉力**同向**（蔡总12:11现象字面复现）·坡上亦忽略 pull/push 贡献；
       新式：extT＝净切向驱动（重力分量＋轻推窗＋拉力带号）⇒ fmag=min(|extT|,fmaxS) ∧ fdir=−fwd·sign(extT)；|extT|≈0→无箭（fmag≤0.05 走下方 unregister 照旧）；
       同屏一致硬契约：静止时箭 magN===gripReadout().f（held支 min(|ext|,fmax) 同式）±1e-6·方向===−sign(ext)·fwd（case84）；滑动支（上一行 |v|>V_EPS）逐字零改（D68已验方向正确） */
    else { var extT = heldExtT(); var fmaxS = muEffAt(car.sp) * N;
      if (Math.abs(extT) > 1e-4) { fmag = Math.min(Math.abs(extT), fmaxS); var sg = extT > 0 ? 1 : -1; fdir = { x: -fwd.x * sg, y: -fwd.y * sg }; } }
    if (fdir && fmag > 0.05) regForce(FO, 'fric', com, fdir, fmag, COL.fric, fTxt('摩擦力', fmag));
    else unregForce(FO, 'fric');
    S._fricMagN = (fdir && fmag > 0.05) ? fmag : null;   // D66轮61项⑤探针钩子（append-only·不参与任何计算/渲染）：摩擦箭 magN 单源镜像同一 fmag 变量——forceLabels 文本经 fTxt 仅1位小数、ForceOverlay 无 magN getter，case75 需以 ≤0.01 精度核对「力图箭头 μ_k·N」与「面板 μ_s·N」的同屏矛盾（旧码 8.02 vs 8.82＝真因3 铁证）
    if (S.pull.active && S.pull.F > 0.05) {
      regForce(FO, 'pullF', com, { x: fwd.x * S.pull.dir, y: fwd.y * S.pull.dir }, S.pull.F, COL.pull, fTxt('拉力', S.pull.F, 2));   // 轮6#9：箭头随拉向dir±1；D62轮57项③：拉力箭标2位小数（去量化后与面板/滑动摩擦同口径'0.27'）
    } else unregForce(FO, 'pullF');
    /* D52c轮47项⑥：踏板驱动力箭（水平模式 hPx=0 专属·油门前向驱动／刹车后向制动·旧「只画摩擦」bug 修复）——
       油门 ramp＝m·a+摩擦（净力=驱动−摩擦=m·a）／巡航 a=0＝摩擦平衡值（case45：巡航驱动≈摩擦±5%）；刹车＝恒力 F_BRAKE_DEF 后向（与摩擦同向·D68轮63项①：标签沿箭向再往外推防叠＝保持同轴） */
    var pedalFlat = S.hPx === 0 && S.run && !S.held;
    var throttling = pedalFlat && S.pedal.throttle && !S.pedal.brake;
    var braking = pedalFlat && S.pedal.brake;
    if (throttling) {
      var driveMag = fkin + m * Math.max(0, car.a);
      if (driveMag > 0.05) regForce(FO, 'drive', com, fwd, driveMag, COL.pull, fTxt('驱动力', driveMag)); else unregForce(FO, 'drive');
      unregForce(FO, 'brakeF');
    } else if (braking) {
      regForce(FO, 'brakeF', com, back, F_BRAKE_DEF, COL.fric, fTxt('刹车力', F_BRAKE_DEF));
      unregForce(FO, 'drive');
    } else { unregForce(FO, 'drive'); unregForce(FO, 'brakeF'); }
    /* D55轮50项⑤：撞块停住反作用箭 blockF——车贴挡块（前缘与block面≤1.5px）∧ |v|≤V_EPS ∧ 水平前进驱动力/推力>0.05 →
       注册反向等值箭「挡块力 X.XN」＝水平平衡对（推力被挡块反作用顶住·净力0物理正确）；接触丢失/车再动即注销；纯滑行撞停（无驱动）＝无箭 */
    var fwdDrive = 0;
    if (S.push.active && S.push.t < PUSH_T && (S.push.mode === 'tap' || S.push.mode === 'impulse')) fwdDrive = S.push.F;
    else if (throttling) fwdDrive = fkin + m * Math.max(0, car.a);
    var touchingBlock = false;
    if (fwdDrive > 0.05 && Math.abs(car.v) <= V_EPS) {
      var cfxB = carFrontX(w);
      for (var bi = 0; bi < S.blocks.length; bi++) {
        if (!S.blocks[bi].active) continue;
        if (Math.abs(cfxB - blockFaceX(S.blocks[bi])) <= 1.5) { touchingBlock = true; break; }
      }
    }
    if (touchingBlock) regForce(FO, 'blockF', com, back, fwdDrive, COL.norm, fTxt('挡块力', fwdDrive));
    else unregForce(FO, 'blockF');
    /* 轮6#8：合净力箭头/复选已砍净（面板＝数值/车轮抱死/倒置） */
  }
  /* D52c轮47项⑥：力标签单源布局——D68轮63项①「盒近端贴箭尖」：盒中心沿箭向 u 落 shift＝gap＋盒半 extents 沿 u 投影(bw/2·|ux|＋bh/2·|uy|) ⇒ 盒近端距箭尖恰 gap（箭头/箭体不被自家白底盒盖住·水平箭标签与箭同轴＝禁上下弹）；
     bbox 相交＝后画者**沿箭向再往外推**（步长18px·guard≤12·保持同轴）·仅沿向外推用尽仍碰撞才回退旧法向弹（兜底·正常布局不可达）；
     白底盒+彩字（照 ForceOverlay label 形态）；S._forceLabels＝本帧标签bbox读口（probe case45 零交叠断言） */
  function drawForceLabels() {
    if (!S.diagram || !overlayLabels.length) { S._forceLabels = null; return; }
    ctx.save();
    ctx.font = '600 12px "PingFang SC","Microsoft YaHei",sans-serif';
    var placed = [], out = [];
    function boxHits(bx, by, w, h) {
      for (var k = 0; k < placed.length; k++) { var b0 = placed[k]; if (Math.abs(bx - b0.cx) < (w + b0.w) / 2 && Math.abs(by - b0.cy) < (h + b0.h) / 2) return true; }
      return false;
    }
    for (var i = 0; i < overlayLabels.length; i++) {
      var it = overlayLabels[i];
      var tipx = it.x0 + it.ux * it.len, tipy = it.y0 + it.uy * it.len;
      var bw = ctx.measureText(it.text).width + 8, bh = 15;
      var gap = FORCE_LABEL_GAP;   // D55轮50项⑤：间隙单源；D68轮63项①＝盒近端距箭尖（旧为盒中心距箭尖⇒短箭整支被盖）
      var shift = gap + (bw / 2) * Math.abs(it.ux) + (bh / 2) * Math.abs(it.uy);
      var cx = tipx + it.ux * shift, cy = tipy + it.uy * shift;
      var collided = boxHits(cx, cy, bw, bh), guard = 0;
      while (collided && guard < 12) { shift += 18; cx = tipx + it.ux * shift; cy = tipy + it.uy * shift; guard++; collided = boxHits(cx, cy, bw, bh); }
      /* 兜底·正常布局不可达：沿箭向外推 guard 用尽仍碰撞才回退旧法向弹（nx,ny 步长 h+2）＝蔡总明禁的「标签在箭上方/下方」仅此死路可达 */
      var nx = -it.uy, ny = it.ux, fb = 0;
      while (collided && fb < 12) { cx += nx * (bh + 2); cy += ny * (bh + 2); fb++; collided = boxHits(cx, cy, bw, bh); }
      placed.push({ cx: cx, cy: cy, w: bw, h: bh });
      out.push({ text: it.text, cx: cx, cy: cy, w: bw, h: bh, color: it.color });
    }
    for (var j = 0; j < out.length; j++) {
      var b = out[j];
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.fillRect(b.cx - b.w / 2, b.cy - b.h / 2, b.w, b.h);
      ctx.fillStyle = b.color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(b.text, b.cx, b.cy);
    }
    S._forceLabels = out;
    ctx.restore();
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
    drawTrackExtensions();                                       // 轮6#3：视觉层全铺x=0..W先行（端点外按端点高度水平延伸；轮7#1坡态左端已由extendLeft几何铺至x=0→左侧延伸自动跳过·禁左端水平shelf）
    PROPS.track_slope(ctx, TAN.x, TAN.y, { H: S.hPx, shape: S.shape, len: L.trackLen, muSegs: MU_SEGS, tickPx: PXM, extendLeft: L.extLeft, run: angRun() });   // 轮7#1：extendLeft与rebuildGeom同参（geom记忆化同key）；D47轮42项①：run同源angRun()（两处同读·禁第二套算术）
    drawMuBand();                                                // 轮6#5：下层μ色相色阶（绿→黄→红连续lerp·纹理morph已废）——顶层沥青灰不变（track_slope冻结件零改）
    drawMuIndicator();                                           // 轮7#8：μ指示＝色阶层下方·段中·纯中文（旧两端边缘标签drawMuLabels已废）
  }
  /* 轮6#3：路面/下层/路基视觉层x=0..画布宽全铺——端点外按端点高度水平延伸（物理s域不变·行驶外推见world()）；
     左端＝坡起点侧延伸（混凝土护坡#9aa5b1同族）／右端＝水平段路基双层土色#b9c2cb/#a8b1bb同族；沥青8px＋白路缘线2px照track_slope同构 */
  function drawTrackExtensions() {
    var pts = GEOM.pts;
    var p0 = pts[0], pN = pts[pts.length - 1];
    var lx = TAN.x + p0.x, rx = TAN.x + pN.x;
    var ly = TAN.y + p0.y, ry = TAN.y + pN.y;
    var sides = [[0, lx, ly, true], [rx, W, ry, false]];
    for (var i = 0; i < 2; i++) {
      var x0 = sides[i][0], x1 = sides[i][1], yE = sides[i][2], steep = sides[i][3];
      if (x1 - x0 <= 0.5) continue;
      ctx.fillStyle = steep ? '#9aa5b1' : '#b9c2cb';             // 下层/路基随端点段族（坡端混凝土／水平端土色）
      ctx.fillRect(x0, yE + 4, x1 - x0, Math.max(0, TAN.y - yE - 4));
      if (!steep) { ctx.fillStyle = '#a8b1bb'; ctx.fillRect(x0, TAN.y - 6, x1 - x0, 8); }
      ctx.fillStyle = '#6b7280'; ctx.fillRect(x0, yE - 4, x1 - x0, 8);    // 顶层沥青灰不变
      ctx.fillStyle = '#f4f7fa'; ctx.fillRect(x0, yE - 3.8, x1 - x0, 2);  // 白路缘线2px
    }
  }
  /* 轮6#5：路面下层颜色＝μ连续插值绿(120°)→黄(60°)→红(0°)——色相lerp非离散色块（轮5#5纹理morph已废删净）；
     下层带＝沥青顶层正下方8px（法向偏移4..12px）沿轨逐段随muAt(s)；两端延伸段用端点μ同色 */
  function muColor(mu) { return 'hsl(' + Math.round(120 * (1 - clamp(mu / 0.8, 0, 1))) + ',72%,45%)'; }
  function drawMuBand() {
    var pts = GEOM.pts, i, p, q;
    ctx.save();
    ctx.translate(TAN.x, TAN.y);
    ctx.lineCap = 'butt'; ctx.lineWidth = 8;
    for (i = 0; i < pts.length - 1; i++) {
      p = pts[i]; q = pts[i + 1];
      var nx = -Math.sin(p.theta), ny = Math.cos(p.theta);
      ctx.strokeStyle = muColor(muAt(p.s));
      ctx.beginPath();
      ctx.moveTo(p.x + nx * 8, p.y + ny * 8);
      ctx.lineTo(q.x + nx * 8, q.y + ny * 8);
      ctx.stroke();
    }
    ctx.restore();
    var p0 = pts[0], pN = pts[pts.length - 1];
    ctx.fillStyle = muColor(muAt(0));
    ctx.fillRect(0, TAN.y + p0.y + 4, Math.max(0, TAN.x + p0.x), 8);
    ctx.fillStyle = muColor(muAt(GEOM.length));
    ctx.fillRect(TAN.x + pN.x, TAN.y + pN.y + 4, Math.max(0, W - TAN.x - pN.x), 8);
  }
  /* 轮7#8→D49轮44项④→D52轮46项①：μ指示＝色阶层底缘下方一行·纯中文（禁μ字母）；值＝muEffAt有效值（随水平μ滑杆/抱死+0.35/倒置+0.6联动＝D11轮7#6契约保留）——
     D52轮46项①（蔡总裁决）：坡段标签文字整体删除（标签＋数值都不留·坡段μ=MU_SLOPE_FIX恒定值无教学增量）；任何坡态只绘水平段一条（case35断言翻面＝源码零残留该标签字符串） */
  function drawMuIndicator() {
    var m2 = (S_SPLIT + GEOM.length) / 2, p2 = GEOM.at(m2);
    txt('水平段摩擦系数 ' + muEffAt(m2).toFixed(2), TAN.x + p2.x, TAN.y + p2.y + 26, 12, '#334155', 'center', '700');
  }
  function blockDims() {                                       // 轮4#5：挡块高＝车高×0.8单源（车高=CART_H_SC·sc随画布）·宽=高×4/3（stop_block比例）
    var h = Math.round(CART_H_SC * L.cartScale * BLOCK_H_FRAC);
    return { w: Math.round(h * 4 / 3), h: h };
  }
  function drawBlocks() {                                      // D6⑨挡块实例（上限2）·轮4#5：激活=吸附路面／惰性=停置自由位
    var bd = blockDims();
    S._blockDrawTheta = S._blockDrawTheta || [];               // D69轮64项②探针镜像（append-only·不参与渲染/物理）：每实例本帧绘制角（激活=w.theta 切线角／惰性=0）——case83 断言绘制角=world(b.sp).theta 单源±1e-6
    for (var i = 0; i < S.blocks.length; i++) {
      var b = S.blocks[i];
      /* D69轮64项②（蔡总12:11#2「挡块如果放在坡上，挡块底部应该平行于坡面，而不是一直保持水平；如果是弧形的，那就应该平行于切线位置」）：激活支＝页面包旋转 translate(底面中心锚点)→rotate(w.theta)→件层原点绘制（stop_block 本体无 opt.angle·_lib 零碰＝页面级真旋转·先例＝engaged 测力计横放 compose/meterDigitsUpright 同支）；w.theta=world(b.sp).theta 单源＝弧形自动局部切线；θ=0 退化＝旧直调 (w.x,w.y) 逐字等价；惰性支（拖拽空中/停置自由位）保持水平零改（红线5·托盘缩略 drawDockBar 零改） */
      if (b.active) { var w = world(b.sp); S._blockDrawTheta[i] = w.theta; ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(w.theta); PROPS.stop_block(ctx, 0, 0, { w: bd.w, h: bd.h }); ctx.restore(); }
      else {
        S._blockDrawTheta[i] = 0;                              // D69轮64项②镜像：惰性＝水平0（case83(f) 断言）
        /* D43轮38项④P7：拖拽中＝绘制位走 lerp（逻辑位 b.x/b.y 零改＝松手 nearestSpPx 落带判定同读逻辑位）＋抓起微提影 */
        var dgB = S.ps.mode === 'block' && S.ps.idx === i;
        var vpB = dragVisPos('blk' + i, b.x, b.y, dgB);
        ctx.save();
        if (vpB && dgB) dragLift();
        PROPS.stop_block(ctx, vpB ? vpB.x : b.x, vpB ? vpB.y : b.y, { w: bd.w, h: bd.h });
        ctx.restore();
      }
    }
    S._blockDrawTheta.length = S.blocks.length;                // D69轮64项②：镜像与实例数同步（blockClear/splice 后陈旧位不残·仍 append-only 不参与渲染/物理）
  }
  /* D6⑧：测力计实例＝dock拖出才在场（手持自由位·近车自动钩线·水平拖它拉车）；轮6#9→轮7#7：横放variant＝件层竖放同一绘制函数rotate±90°真旋转（数字随体转·废胶囊/程序体）·
     双向dir±1随拖向·钩点＝随dir切前/后轮中心wheelAnchor＋短绳（自然长=车长×METER_ROPE_FRAC单源·张紧直线/松弛垂弧·轮6#10停意向绳松）；未挂钩=竖放提携态（默认竖放件零改）；
     轮7#7绘制序：右拉(dir=-1)车→短绳→钩朝左表（绳先表后·车已在draw()提前画）／左拉(dir=+1)钩朝右表→短绳→车（表先绳后·车在draw()随后画）——右拉绳在表下需钩点几何，离屏同参预取件返回值（页面禁自算钩点） */
  var METER_OC = null;
  /* D22轮17#9：engaged表轴＝轨道切向——页面级真旋转compose件层横放variant（总旋转=φ−dir·90°＝90°∓θ随dir）；
     绳沿切向连轮钩（钩点世界位＝表心+R(φ)·局部钩偏移）；同支表真旋转保轮7造型；刻度数字反旋正立（sprite内数字覆白重画世界正立）；θ=0水平退化 */
  function meterDigitsUpright(c2, ret, phi, dir) {
    c2.save();
    c2.rotate(-dir * Math.PI / 2);                               // 进竖放sprite局部系（l1meterH内旋同源）
    var len = L.meterH, bw = ret.bodyW || len * 165 / 800, top = -len / 2;
    var y0 = top + 0.40 * len, y1 = top + 0.94 * len;
    c2.fillStyle = '#f5f7f8';                                    // 覆白sprite旋转数字两列（刻度中线保留）
    c2.fillRect(-bw * 0.5, y0, bw * 0.30, y1 - y0);
    c2.fillRect(bw * 0.20, y0, bw * 0.30, y1 - y0);
    var up = -(phi - dir * Math.PI / 2);                         // 反旋总旋转＝世界正立
    function dig(s, cx, cy) {
      c2.save(); c2.translate(cx, cy); c2.rotate(up);
      c2.fillStyle = '#20242a'; c2.font = '700 ' + Math.max(6, Math.round(bw * 0.17)) + 'px "PingFang SC","Microsoft YaHei",sans-serif';
      c2.textAlign = 'center'; c2.textBaseline = 'middle';
      c2.fillText(s, 0, 0);
      c2.restore();
    }
    dig('N', -bw * 0.34, top + 0.425 * len); dig('N', bw * 0.34, top + 0.425 * len);
    for (var v = 0; v <= 5; v++) {
      var yy = top + (0.4501 + (0.9024 - 0.4501) * v / 5) * len;
      dig(String(v), -bw * 0.34, yy); dig(String(v), bw * 0.34, yy);
    }
    c2.restore();
  }
  function drawMeter() {
    if (!S.meter.on) return;
    var r = D.disp.pull;                                             // D48轮43项③：指针滚值＝面板同单源 D.disp.pull（τ=0.14s逐帧逼近·禁直读S.pull.F瞬跳）
    if (S.meterDock) {                                               // D62轮57项②：飞回托盘动画期＝横放表体照画（朝向不变·绳不画·无提示文字·bodyH 随 e 由 L.meterH 收至托盘缩略长 c.h−6＝到位与 dock 竖放缩略几何衔接·禁透明度渐隐）
      var cD = L.dockCells[METER_DOCK_CELL], eD = S.meterDock.e || 0;
      PROPS.meter_side(ctx, S.meter.x, S.meter.hy, { r: r, range: 5, bodyH: L.meterH + ((cD.h - 6) - L.meterH) * eD, orient: 'h', dir: S.meter.side, flash: r >= 5 ? 1 : 0 });
      return;
    }
    S._meterR = r;                                                   // case31锚：指针逐帧实用读数留痕
    if (S.meter.hooked) {
      var dir = meterDir();
      var a = wheelAnchor(dir);
      var my = S.meter.hy;                                       // D22轮17#9：切向表位y（updateHook低通/engage吸附动画派生）
      var phi = world(S.car.sp).theta;                           // 轨道切向角（θ=0水平退化）
      var mo = { r: r, range: 5, bodyH: L.meterH, orient: 'h', dir: dir, flash: r >= 5 ? 1 : 0 };
      function meterAt(c2) {                                     // 真旋转绘制（件层横放variant内旋−dir·90°＋页面φ）＋数字反旋正立
        c2.save();
        c2.translate(S.meter.x, my); c2.rotate(phi);
        var ret = PROPS.meter_side(c2, 0, 0, mo);
        meterDigitsUpright(c2, ret, phi, dir);
        c2.restore();
        return ret;
      }
      function hookWorld(ret) {
        var c = Math.cos(phi), s = Math.sin(phi);
        return { x: S.meter.x + ret.hookX * c - ret.hookY * s, y: my + ret.hookX * s + ret.hookY * c };
      }
      function ropeWith(ret) {
        if (!ret || !ret.ready) return;
        var hk = hookWorld(ret);
        var ropeNat = pullRestLen();                                   // D15轮10#3→D48轮43：短绳自然长单源收编 pullRestLen()（弹簧rest同源）
        var dRope = Math.hypot(a.x - hk.x, a.y - hk.y);
        ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(hk.x, hk.y);
        if (S.pull.mode === 'pulling' || dRope >= ropeNat * 1.02) ctx.lineTo(a.x, a.y);            // 张紧直线（沿切向·coasting/idle绳松垂弧）
        else ctx.quadraticCurveTo((hk.x + a.x) / 2, (hk.y + a.y) / 2 + (ropeNat - dRope) * 0.7, a.x, a.y);   // 松弛垂弧（coasting/idle绳松）
        ctx.stroke();
        txt('匀速拉：水平拖动测力计', S.meter.x, my - L.meterH * 0.10 - 14, 11, '#64748b', 'center');
      }
      if (dir === -1) {
        if (!METER_OC) METER_OC = document.createElement('canvas').getContext('2d');
        ropeWith(PROPS.meter_side(METER_OC, 0, 0, mo));          // 离屏同参几何预取（局部系·绳先画）
        meterAt(ctx);                                            // 表后画（绳在表下）
      } else {
        ropeWith(meterAt(ctx));                                  // 表先画·绳后画（车最后画＝表→绳→车）
      }
    } else {
      /* D43轮38项④P7：竖放自由拖＝绘制位走 lerp（挂钩态另有 updateHook 低通，两条平滑路径不叠加）；S.meter.x/y 逻辑位零改＝engage 谓词/hit 判定同源＋抓起微提影 */
      var dgM = S.ps.mode === 'meter' && S.meter.dragging;
      var vpM = dragVisPos('mtr', S.meter.x, S.meter.y, dgM);
      var vmx = vpM ? vpM.x : S.meter.x, vmy = vpM ? vpM.y : S.meter.y;
      ctx.save();
      if (vpM && dgM) dragLift();
      PROPS.meter_side(ctx, vmx, vmy, { r: r, range: 5, bodyH: L.meterH, flash: r >= 5 ? 1 : 0 });
      ctx.restore();
      txt('把挂钩拖到车身上挂钩', vmx, vmy - 12, 11, '#64748b', 'center');   // D13轮8#5：bbox重叠才engage（旧「拖近自动挂钩」文案已废）
    }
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
    var sc = L.cartScale;
    /* 轮5#3：车侧质量标签已删（页面车侧kg文字=0）；总质量仍由 carMass() 单源联动物理/读数面板 */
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
    S.bedMount = c1.mounts.plateCenter;                          // 轮6#11：砝码锚＝后拖板跨度中点（cart_bed append-only mounts.plateCenter·排除驾驶室·脱离生成点同源）
    /* 轮6#11：砝码锚点＝后拖板跨度中点（plateCenter=-33sc·旧mounts.bed全幅板中已弃用）叠放起堆·叠坐板面全见露顶（尺寸bedDims单源·克重印500g·count=0零绘制） */
    if (S.wN > 0) {
      var uw = weightUnitW(), uh = weightUnitH();
      ctx.save();
      ctx.translate(c1.mounts.plateCenter.x, c1.mounts.plateCenter.y); ctx.rotate(c1.mounts.plateCenter.angle);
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
    /* D7②→D14轮9#1：顶部横条四裸缩略图（测速仪/挡块/测力计/砝码）——无框/无标题/无提示文字；拖出新增/拖回删除；器材缩略一律PROPS调用禁私画；
       砝码格＝weight_cyl thumb态（件层500g小字）＋角标n/6（计数反馈唯一承载·禁贴车身） */
    var cells = L.dockCells;
    PROPS.speedo_probe(ctx, cells[0].x + cells[0].w / 2, cells[0].y + cells[0].h - 4, { thumb: true });
    PROPS.stop_block(ctx, cells[1].x + cells[1].w / 2, cells[1].y + cells[1].h - 2, { w: Math.min(52, cells[1].w - 10), h: Math.min(38, cells[1].h - 8) });
    var cm = cells[METER_DOCK_CELL];                                 // D62轮57项②：测力计格下标单源（飞回目标 meterDockTarget 同下标·禁硬编码猜测）
    PROPS.meter_side(ctx, cm.x + cm.w / 2, cm.y + 2, { r: 0, range: 5, bodyH: cm.h - 6 });
    var c3 = cells[3];
    PROPS.weight_cyl(ctx, c3.x + c3.w / 2, c3.y + 12, { mass: 500, thumb: true, w: Math.min(36, c3.w - 16), h: Math.min(28, c3.h - 18) });
    txt(S.wN + '/' + W_MAX, c3.x + c3.w - 5, c3.y + 9, 11, COL.v, 'right', '700');   // 角标n/6（在板枚数/dock上限）
  }
  /* D14轮9#1：砝码拖拽幽灵（weightAdd=dock缩略拖向车／weightTake=板上砝码拖离车）——跟指针单枚weight_cyl常规态（叠放同尺寸·坐板视觉一致）；
     D15轮10#2：吸附动画期间（ps已归idle·wSnap在跑）照画——幽灵飞板中叠放位 */
  function drawWeightGhost() {
    if (!S.wDrag) return;
    if (!S.wSnap && S.ps.mode !== 'weightAdd' && S.ps.mode !== 'weightTake') return;
    var uw = weightUnitW(), uh = weightUnitH();
    PROPS.weight_cyl(ctx, S.wDrag.x, S.wDrag.y - uh * 0.5, { mass: 500, w: uw, h: uh });
  }
  /* D17轮12#1：拖拽砝码悬停接收区内（weightZone）→堆顶画虚线幽灵位预示落点——板局部旋转系下一枚槽位（startWeightSnap目标同语义）·
     page虚线笔（setLineDash+strokeRect·器材仍PROPS画非私画·件层零改）；超限/倒置/脱离堆在场＝不画（与addWeight静默判据一致） */
  function drawStackGhost() {
    if (!S.wDrag || S.wSnap || S.ps.mode !== 'weightAdd') return;
    var m = S.bedMount;
    if (!m || S.upright || S.weights || S.wN >= W_MAX) return;
    if (!weightZone(S.wDrag)) return;
    var a = m.angle || 0, uw = weightUnitW(), uh = weightUnitH();
    var ly = -uh * (S.wN + 1);
    ctx.save();
    ctx.translate(m.x, m.y); ctx.rotate(a);
    ctx.globalAlpha = 0.8; ctx.setLineDash([6, 5]);
    ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 1.6;
    ctx.strokeRect(-uw / 2, ly - uh / 2, uw, uh);
    ctx.restore();
  }
  function drawProbes() {
    /* 实例两种态——轨内吸附（读该s点v·过后hold）／轨外自由（整车实时v标「整车」）；尖底定位针=件自带（D7④复选已砍·实例常驻） */
    S.probes.forEach(function (pr, i) {
      var px, py;
      if (pr.free) { px = pr.fx; py = pr.fy; }
      else { var w = world(pr.sp); px = w.x; py = w.y; }
      /* D43轮38项④P7：拖拽中测速仪绘制位走 lerp（pr.sp/pr.free/pr.hold 采样判定逻辑零改）＋抓起微提影 */
      var dgP = S.ps.mode === 'probe' && S.ps.idx === i;
      var vpP = dragVisPos('prb' + i, px, py, dgP);
      if (vpP) { px = vpP.x; py = vpP.y; }
      ctx.save();
      if (vpP && dgP) dragLift();
      PROPS.speedo_probe(ctx, px, py, { v: pr.v, vmax: V_PROBE_MAX, hold: pr.hold, w: 88 });
      ctx.restore();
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
  /* D6②→D21轮16#1：读数面板＝速度/拉力两行＋摩擦组（组头/条A/条B三行）；固定左上天空reserved rect（禁漂移·禁压路面·全中文禁字母主标签）；
     旧加速度/支持力/独立摩擦力三显示行已删（内部a/N计算零改：a仍供甩码判据/曲线·N仍供f_max）；
     拉力行＝S.pull.F单源（engage破静瞬间μ_s·N峰值PEAK_T→稳态μ_k·N·coast/未挂钩=0·琥珀色照力示意图拉力同token） */
  /* D21轮16#2#3#5单源→D22轮17#8静/动两全→D24轮19R3 pre-start待命态：摩擦组读数（drawReadout 与 probe grip-labels/grip-prestart 同读）——
     滑杆＝μ_s材质单源；未开始(!RS.hasStarted·初始/重置后)：条A标签「实时静摩擦」值'--'空bar（barFrac=0·条B天花板照旧数值）；
     持住态(|v|≤V_EPS)：f＝m·g·|sinθ|（静摩擦实时自调节值·与μ无关·水平持住sinθ=0→0）·标签「实时静摩擦」；
     滑动态：f＝μ_s/K_STATIC·N·标签「滑动摩擦」；天花板 f_max＝μ_s·N（muEffAt单源·含倒置+0.6/抱死+0.35）·标签「最大静摩擦」；
     hold阈值μ_s=tanθ零改（physicsSub驻停判据）；破静边沿 f 自 mgsinθ(=μ_s·N阈) 掉格到 μ_s/1.1·N 可见；
     valueText/barFrac＝条A值文本/填充单源（drawReadout valueText优先于数值格式化）；状态标签逐帧自held派生＝破静/停滑边沿即时切换 */
  function pullPreStartLive() { return !RS.hasStarted && S.pull.active && S.pull.mode === 'pulling'; }   // D55轮50项⑥单源：未开始但测力计主动拉车中＝待命'--'闸豁免（实时静摩擦读数恢复）；松手/非pulling＝回待命'--'
  /* D69轮64项③单源：静止态净切向驱动 ext＝重力沿坡分量＋轻推F_tap/impulse（推力窗内）＋拉力dir·F_app（pulling且非推窗）——gripReadout held支（D48轮43项②三行**原样搬入**·语义逐字零改）与力图静止支（旧绝对值相加≠净驱动＝蔡总12:11#1同屏矛盾根因）同读此函数·禁两处各写表达式 */
  function heldExtT() {
    var car = S.car, th = GEOM.at(car.sp).theta, ext = carMass() * G * Math.sin(th);
    if (S.push.active && S.push.t < PUSH_T && (S.push.mode === 'tap' || S.push.mode === 'impulse')) ext += S.push.F;
    if (S.pull.mode === 'pulling' && S.pull.active && !(S.push.active && S.push.t < PUSH_T)) ext += S.pull.dir * S.pull.F;
    return ext;
  }
  function gripReadout() {
    var car = S.car, m = carMass(), th = GEOM.at(car.sp).theta;
    var muE = muEffAt(car.sp);
    var N = m * G * Math.cos(th), fmax = muE * N;
    var held = Math.abs(car.v) <= V_EPS;
    /* D48轮43项②：held支＝f=min(外力, fmax)实时静摩擦顶住（外力＝重力沿坡分量＋轻推F_tap（推力窗内tap/impulse）＋拉力F_app（pulling·dir带号）·与physicsSub静持分支同口径）·
       滑动态＝μ_s/K_STATIC·N天花板演出照旧；水平无外推sinθ=0→0零回归 */
    var ext = heldExtT();                                      // D69轮64项③：上方三行原样搬入单源 heldExtT（本支语义逐字零改·力图静止支同读＝同屏一致硬契约 case84 magN===f ±1e-6）
    var peak = pullPeakActive();                                 // D63轮58项②：破静峰值窗单源谓词（physicsSub muPull 同读·禁两处各写表达式）
    var f = held ? Math.min(Math.abs(ext), fmax) : N * pullMuEff(muE);   // D65轮60项②：滑动支改吃单源 pullMuEff（与 physicsSub 运动支同一函数·禁两处各写表达式）＝峰值窗内 N·μ_s=fmax（蔡总11:10「无论是拉力还是实时静摩擦力应该要先达到最大静摩擦再回落」）／回落窗 fallT<PULL_FALL_T 内 fmax→fmax/K_STATIC 线性单调降（标签已切「滑动摩擦」）／稳态 N·μ_k=fmax/K_STATIC（既有式零改）；held 支语义逐字零改；μ=0 时 muE=0→pullMuEff(0)=0→f=0（无除零/NaN/负值）   // 滑动支窗内 f＝fmax＝μ_s·N（蔡总11:10「无论是拉力还是实时静摩擦力应该要先达到最大静摩擦再回落」）·窗后 f＝fmax/K_STATIC＝μ_k·N（既有式零改）；held 支语义逐字零改；μ=0 时 fmax=0→窗内窗后均0（无除零/NaN/负值）
    var ratio = fmax > 1e-6 ? clamp(f / fmax, 0, 1) : 0;
    if (!RS.hasStarted && !pullPreStartLive()) {                // D24轮19R3：未开始＝「实时静摩擦」待命读数'--'（空bar·条B最大静摩擦照常）；D55轮50项⑥：未开始但拉车中＝豁免（下方实时支＝min(ext,fmax)实时静摩擦）
      return {
        f: f, fmax: fmax, held: held,
        stateLabel: '实时静摩擦', maxLabel: '最大静摩擦',
        valueText: '--', barFrac: 0, ratio: 0
      };
    }
    return {
      f: f, fmax: fmax, held: held,
      stateLabel: (held || peak) ? '实时静摩擦' : '滑动摩擦', maxLabel: '最大静摩擦',   // D63轮58项②：峰值窗内标签保持「实时静摩擦」（与 f=fmax 满轨同步）·窗后切「滑动摩擦」（既有）
      valueText: f.toFixed(2) + ' 牛', barFrac: ratio, ratio: ratio   // D61轮56项②：2位小数（坡0锁μ0.03时 fmax0.294/滑动0.267 一位小数同显'0.3'吃掉差异·蔡总23:59#2#3）
    };
  }
  /* 摩擦条：底轨浅灰＋填充段(ratio·col)＋描边；条宽/排版自面板r单源（D21轮16#4：轮15绿色段已删） */
  function drawGripBar(x, y, w, h, ratio, col) {
    ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(x, y, w, h);
    var used = Math.round(ratio * w);
    if (used > 0) { ctx.fillStyle = col; ctx.fillRect(x, y, used, h); }
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }
  /* ===== D44轮39项②：面板力值滚值显示层（单源 D.disp·仅 drawReadout/__exp2 消费·物理/gripReadout/S.pull.F 零耦合零改动）=====
     τ=DISP_TAU=0.14s 指数逼近「迅速上涨」：D63轮58项③ k=1−exp(−SIM_DT/τ) 改吃仿真步长（与 simulate 同源→慢放0.2x滚值同步减速5倍·蔡总11:10「慢放…涨动幅度就应该慢下来」）；旧 k 吃 VIS_DT 真实帧步长（D44原设计「与仿真时间/慢放解耦」·VIS_DT 本体与 dragVisSweep 仍逐字零改＝拖拽手感保留）；
     D63轮58项③：峰值窗内（pullPeakActive）D.disp.pull/D.disp.f 直接锁物理目标（不走指数逼近）＝常速也能看到满值 fmax；窗后恢复指数逼近（回落看得见）；D.disp.fmax 恒目标照旧逼近；
     D66轮61项④：锁条件由「峰值窗」改为「拉动序列全程」pullSeqActive()＝active∧pulling（PEAK_T=0 后窗恒不在位⇒若仍挂 pullPeakActive 则升力期退回 τ 平滑＝稳态滞后 0.2448N·显示峰值到不了 fmax＝真因2）；非拉动场景 τ 平滑＋SIM_DT 慢放联动零改；
     reset/未开始待命＝立即归零（禁滚'--'·D24 待命契约保留：条A值'--'/条A空轨）；未开始而拉车中仅拉力行跟随（拉力物理即时存在）；
     速度行不滚（读 car.v 瞬时·蔡总只点「力」）；状态标签不滚（gripReadout 逐帧即时派生）。 */
  var DISP_TAU = 0.14;
  var D = { disp: { pull: 0, f: 0, fmax: 0 } };
  function dispReset() { D.disp.pull = 0; D.disp.f = 0; D.disp.fmax = gripReadout().fmax; }   // D64轮59项①：条B重置直达材料定值 fmax（旧归零→重置首帧闪 0.00 再滚回＝蔡总15:21「最大静摩擦应恒显」）；条A/拉力仍归零（D24 待命零契约保留）
  function updateDisp() {
    var g = gripReadout();
    D.disp.fmax = g.fmax;                                          // D64轮59项①条B：脱离全部门控（hasStarted/pullPreStartLive/pull.active）＋不滚值＝恒材料定值单源 gripReadout().fmax（直接赋值·无指数逼近·无 0.00 闪）；dispReadout maxBarFrac=D.disp.fmax/g.fmax 恒1
    if (!RS.hasStarted && !S.pull.active) { D.disp.pull = 0; D.disp.f = 0; return; }   // 条A/拉力待命归零（D24 契约零改·条B已在上一行恒置 fmax 不归零）
    var k = 1 - Math.exp(-(SIM_DT > 0 ? SIM_DT : 1 / 60) / DISP_TAU);   // D63轮58项③：滚值改吃仿真步长 SIM_DT（＝simulate 同源·慢放0.2x时滚值同步减速5倍）；旧吃 VIS_DT 真实帧步长＝D43/D44「慢放不减速滚值」＝蔡总「慢放应看到全过程」预期不成立（VIS_DT 本体/dragVisSweep 零改＝拖拽手感保留）
    var lock = pullSeqActive();                                    // D66轮61项④：锁目标条件由 pullPeakActive()（PEAK_T=0 后恒 false⇒升力期退回 τ 平滑⇒稳态滞后 (fmax/PULL_RISE_T)×DISP_TAU＝实测0.2448N·显示峰值到不了 fmax）改为**拉动序列全程**单源 pullSeqActive()＝active∧mode==='pulling'——物理层已速率受控（升力 PULL_RISE_T／回落 PULL_FALL_T 吃物理dt）⇒显示直读物理值＝无滞后无双重平滑；非拉动场景（油门/坡滑/coasting）走 else 支＝τ 指数平滑＋SIM_DT 慢放联动（D63项③零改）
    var pullTgt = S.pull.active ? S.pull.F : 0;
    if (lock) D.disp.pull = pullTgt; else D.disp.pull += (pullTgt - D.disp.pull) * k;
    if (!RS.hasStarted && !pullPreStartLive()) { D.disp.f = 0; return; }   // D55轮50项⑥：未开始拉车中＝条A滚值逼近实时grip（松手/开始语义零改）；D64轮59项①：条B已在函数首行恒置 fmax·本闸不再归零 fmax
    if (lock) D.disp.f = g.f; else D.disp.f += (g.f - D.disp.f) * k;
  }
  function dispReadout() {
    var g = gripReadout();
    return {
      pull: D.disp.pull, f: D.disp.f, fmax: D.disp.fmax,
      vRow: Math.abs(S.car.v),
      pullText: D.disp.pull.toFixed(2),
      valueText: RS.hasStarted ? D.disp.f.toFixed(2) + ' 牛' : g.valueText,
      fmaxText: D.disp.fmax.toFixed(2),
      barFrac: D.disp.fmax > 1e-6 ? clamp(D.disp.f / D.disp.fmax, 0, 1) : 0,
      maxBarFrac: g.fmax > 1e-6 ? clamp(D.disp.fmax / g.fmax, 0, 1) : 1,
      stateLabel: g.stateLabel, maxLabel: g.maxLabel, held: g.held
    };
  }
  function drawReadout() {
    if (!S.values) return;
    var r = L.readout;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = COL.pull; ctx.lineWidth = 1.2; ctx.strokeRect(r.x, r.y, r.w, r.h);
    var car = S.car;
    txt('速度　　' + Math.abs(car.v).toFixed(2) + ' 米/秒', r.x + 10, r.y + 18, 13, COL.v, 'left', '700');   // D44：速度行＝car.v 瞬时零改（不滚）
    /* D21轮16#2#3：摩擦组（分隔线＋组头＋条A状态标签bar＋条B最大静摩擦天花板bar）——摩擦值单一来源gripReadout（旧独立行0.0vs组内2.0同屏矛盾消除）
       D44轮39项②：拉力行/条A值/条B值/两bar宽全读 D.disp（dispReadout 单源·标签即时不滚·滚值仅力） */
    var dr = dispReadout();
    txt('拉力　　' + dr.pullText + ' 牛', r.x + 10, r.y + 42, 13, COL.pull);
    var gx0 = r.x + 8, gx1 = r.x + r.w - 8;
    ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(gx0, r.y + 52); ctx.lineTo(gx1, r.y + 52); ctx.stroke();
    txt('摩擦力', r.x + 10, r.y + 66, 11, '#64748b', 'left', '700');
    var barX = r.x + 66, barW = r.w - 66 - 50, barH = 10;
    txt(dr.stateLabel, r.x + 10, r.y + 86, 11, COL.fric, 'left', '700');
    txt(dr.valueText, r.x + r.w - 10, r.y + 86, 11, COL.fric, 'right', '700');   // D24轮19R3：未开始'--'不带牛（dispReadout 待命透传 g.valueText）
    drawGripBar(barX, r.y + 81, barW, barH, dr.barFrac, COL.fric);
    txt(dr.maxLabel, r.x + 10, r.y + 108, 11, '#1e293b', 'left', '700');
    txt(dr.fmaxText + ' 牛', r.x + r.w - 10, r.y + 108, 11, '#1e293b', 'right', '700');
    drawGripBar(barX, r.y + 103, barW, barH, dr.maxBarFrac, 'rgba(234,88,12,.35)');
    ctx.restore();
  }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  /* 轮5#2→轮6#2：开始钮＝车旁浮动canvas钮——锚＝车bbox右缘+24px间隙垂直居车中（held车跟坡高/坡形实时重摆，钮同步跟摆）；
     avoidRects列车bbox硬避（clamp压车则右推→下推→上推）；画布边缘clamp；坡上＝车在坡顶右侧即下坡空处；点击→车动＋钮隐；重置复现；坡=0文案「给推力」 */
  function carBBox() {                                           // 车bbox（世界轴对齐）：局部外廓x[-75sc,75sc]×y[-CART_H_SC·sc,0]四角旋转θ
    var w0 = world(S.car.sp), sc = L.cartScale;
    var hw = 75 * sc, hh = CART_H_SC * sc;
    var c = Math.cos(w0.theta), s = Math.sin(w0.theta);
    var xs = [], ys = [];
    [[-hw, 0], [hw, 0], [hw, -hh], [-hw, -hh]].forEach(function (q) {
      xs.push(w0.x + q[0] * c - q[1] * s);
      ys.push(w0.y + q[0] * s + q[1] * c);
    });
    return { x0: Math.min.apply(null, xs), x1: Math.max.apply(null, xs), y0: Math.min.apply(null, ys), y1: Math.max.apply(null, ys) };
  }
  function rrect(rx, ry, rw, rh, rr) {
    ctx.beginPath();
    ctx.moveTo(rx + rr, ry);
    ctx.arcTo(rx + rw, ry, rx + rw, ry + rh, rr);
    ctx.arcTo(rx + rw, ry + rh, rx, ry + rh, rr);
    ctx.arcTo(rx, ry + rh, rx, ry, rr);
    ctx.arcTo(rx, ry, rx + rw, ry, rr);
    ctx.closePath();
  }
  function startBtnRect() {
    var bb = carBBox();
    var bw = 84, bh = 30;
    var cx = bb.x1 + 24 + bw / 2;                                // 锚＝车bbox右缘+24px间隙
    var cy = (bb.y0 + bb.y1) / 2;                                // 垂直居车中
    cx = clamp(cx, bw / 2 + 6, W - bw / 2 - 6);                  // 画布边缘clamp
    cy = clamp(cy, bh / 2 + 6, H - L.zoneH - bh / 2 - 10);
    function hitsCar(rx, ry) { return rx < bb.x1 + 4 && rx + bw > bb.x0 - 4 && ry < bb.y1 + 4 && ry + bh > bb.y0 - 4; }   // avoidRects列车bbox硬避判据
    var bx = cx - bw / 2, by = cy - bh / 2;
    if (hitsCar(bx, by)) { bx = Math.min(bb.x1 + 24, W - bw - 6); }                     // 先右推
    if (hitsCar(bx, by)) { by = Math.min(bb.y1 + 8, H - L.zoneH - bh - 10); }           // 再下推
    if (hitsCar(bx, by)) { by = Math.max(bb.y0 - bh - 8, 6); }                          // 再上推
    return { x: bx, y: by, w: bw, h: bh };
  }
  function drawStartBtn() {
    if (!S.held || S.trans.active || S.hPx === 0) { S._startBtn = null; return; }   // D52轮46项⑥：水平态开始钮撤（起步＝油门踏板；__exp.start 无头路径保留＝旧探针兼容）
    var r = startBtnRect();
    S._startBtn = r;
    ctx.save();
    ctx.shadowColor = 'rgba(20,30,45,.30)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#2563eb';                                    // ui.css button基蓝同token
    rrect(r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.restore();
    txt('开始', r.x + r.w / 2, r.y + r.h / 2 + 1, 14, '#fff', 'center', '700');   // D13轮8#6：车旁钮两模统一「开始」（旧坡=0「给推力」文案已废·双模语义由sel-jmode承载）
  }
  /* ===== D45轮40：「轻推」药丸（显示条件单源tapPillOn·位置共用startBtnRect·点击走现tap路径禁新物理）——D47轮42项②：扩任意坡停驻（蔡总12-02 00:25#1逐字·删ease形状限制与TH_TOP坡顶限制） ===== */
  function tapPillOn() {
    var slopeSetting = slopeSettingNow();                            // D47轮42项②→D48轮43：坡设置单源收编 slopeSettingNow()——θ=0/h=0（=0）不显
    return RS.hasStarted && !S.held && S.car.sp < S_SPLIT && slopeSetting > 0 && Math.abs(S.car.v) <= V_EPS;   // 坡道阶段任意位置停驻都显·水平段停驻(sp≥S_SPLIT)不显·车动/重置即隐
  }
  function tapPush() {                                            // 轻推药丸点击＝startRun分支1静持轻推同一路（475行原参数）·连点幂等：push.active期间不重入
    if (S.trans.active) return;
    if (S.push.active) return;
    var mT = carMass(), thT = GEOM.at(S.car.sp).theta;
    tapArm(mT, muEffAt(S.car.sp) * mT * G * Math.cos(thT));           // D48轮43项②：轻推＝外推力模型武装（Fpeak=fmax+2m·TAP_V0/PUSH_T·startRun分支1同路）
    pulse('tap');
    sfx('Click');
    dirty = true;
  }
  function drawTapPill() {
    if (!tapPillOn() || S.trans.active) { S._tapPill = null; return; }
    var r = startBtnRect();                                       // 位置＝开始药丸同一单源rect（禁另写坐标）
    S._tapPill = r;
    ctx.save();
    ctx.shadowColor = 'rgba(20,30,45,.30)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#2563eb';                                    // ui.css button基蓝同token（照开始药丸）
    rrect(r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.restore();
    txt(TAP_PILL_LABEL, r.x + r.w / 2, r.y + r.h / 2 + 1, 14, '#fff', 'center', '700');
  }
  /* ===== D49轮44项③→D52轮46项②→D53轮48项④：「重新开始」纯艺术字（显示条件单源 softResetOn＝纯运动态·蔡总12-04 09:09#4#5#7 三合一契约·位置＝器材托盘dockBar正下方水平居中·点击＝resetRun(true) 不 startRun） =====
     a run起跑后停稳：hasStarted ∧ !held ∧ 车在水平段(sp≥S_SPLIT) ∧ |v|≤V_EPS——含水平踏板模式刹停（依赖红3刹车闩锁 v=0 自解·停稳即显钮）；
     b 起跑(tRun·非匀速判定起点)≥SOFT_ZERO_T(10s) ∧ 仍前进(|v|>V_EPS)——μ=0滑行/油门巡航/任何长滑都算；油门停后再起步＝新计时周期（pedalPress 内 tRun 清零）；
     参数变化永不隐钮（#5bug修复）：判定体零读 hPx/μ/复选/器材/坡度——坡>0零μ跑车出钮后调坡度0/调μ/勾复选钮仍在；车重新运动→隐·再停→显（#7钮恒随运动态）；
     水平模式钮与踏板共存（#4）：钮显时油门/刹车照点照生效（旧「踏板按住隐钮」闸已删·踩下即车动→按b/a自然判定）；
     坡上停驻一律不显（a 的 sp≥S_SPLIT 闸＝抱死/倒置坡上停驻归轻推药丸管·零改）；
     形态＝纯艺术字（粗体＋白描边＋投影＋蓝渐变填充·无背景胶囊）；点击语义不变：只走 resetRun(true) 现有清除范围（keepGuide→不调 GUIDE_RESET→语音不从头·禁新增任何额外清除调用＝标记虚线层跨软重置保留前提·踏板闩锁清已并入resetRun单源） */
  function softResetOn() {
    if (S.trans.active || S.held || !RS.hasStarted) return false;
    if (S.car.sp >= S_SPLIT && Math.abs(S.car.v) <= V_EPS) return true;   // a 停稳（含踏板刹停·与踏板共存）
    return S.tRun >= SOFT_ZERO_T && Math.abs(S.car.v) > V_EPS;            // b 起跑≥10s仍前进（纯运动态·零读参数）
  }
  function softResetHitTest(p) { return !!(softResetOn() && S._softReset && inRect(p, S._softReset)); }   // D56轮51项③：软重置命中测试单源（onDown 软重置分支＋markUser 豁免 softResetPointerHit 共用·读 softResetOn()＋命中rect）
  function softResetRect() {
    var bw = 112, bh = 28;                                               // D52轮46项②：命中带＝艺术字包围盒（17px粗体四字＋描边余量）
    var db = L.dockBar || { y: 8, h: 44 };
    var cx = W / 2;                                                      // 水平居中（画布中线）
    var y = clamp(db.y + db.h + 8, 6, Math.max(6, H - L.zoneH - bh - 6));   // 托盘正下方+8px·不出控制栏以上可视下缘
    return { x: cx - bw / 2, y: y, w: bw, h: bh };
  }
  function softResetClick() {
    if (!softResetOn()) return false;
    resetRun(true);                                                      // 车回起点(hPx>0→坡顶/否则水平起点)·held=true·v=0·砝码按请求数重坐板·曲线清空·踏板态清·has*电平保留·hasStarted=false·脉冲/边沿闩清（现状范围）
    sfx('Click');
    dirty = true;
    return true;
  }
  function drawSoftReset() {
    if (!softResetOn()) { S._softReset = null; return; }
    var r = softResetRect();
    S._softReset = r;
    /* D52轮46项②：纯艺术字绘制路径（无背景胶囊）——粗体17px＋白描边3px＋投影＋竖直蓝渐变填充（ui.css 基蓝族同token #3b82f6→#1d4ed8） */
    ctx.save();
    ctx.font = '700 17px "Yuanti SC","YouYuan","PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var gx = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    gx.addColorStop(0, '#3b82f6'); gx.addColorStop(1, '#1d4ed8');
    ctx.shadowColor = 'rgba(20,30,45,.45)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
    ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.92)';
    ctx.strokeText(SOFT_RESET_LABEL, r.x + r.w / 2, r.y + r.h / 2);
    ctx.fillStyle = gx;
    ctx.fillText(SOFT_RESET_LABEL, r.x + r.w / 2, r.y + r.h / 2);
    ctx.restore();
  }
  /* ===== D52轮46项⑥⑦→D52b项②→D53轮48项⑤：水平模式踏板（油门＝canvas左侧摩擦层下方／刹车＝右侧摩擦层下方·D53项⑤位置互换·参照图纯canvas矢量重绘·canvas绘制＋命中＋按住语义） =====
     仅 hPx=0 水平态可见（坡态隐藏·pedalsOn 单源）；按下＝pedalPress——油门首按未起步＝自动起步（水平态开始钮已撤·起步语义保留：held解除·hasStarted置位·start脉冲·车置水平起点·无冲量推力窗）；
     松开＝pedalRelease（pointerup/cancel/leave→onUp 单源全松·探针钩 throttleDown/Up·brakeDown/Up 同路）；触屏＋鼠标同源（pointer事件·setPointerCapture保按住滑出仍收到up） */
  function pedalsOn() { return S.hPx === 0 && !S.trans.active; }
  function pedalStartFlat() {
    S.held = false;
    S.run = true; RS.running = true; RS.hasStarted = true;
    S.car.sp = CART_S0_FLAT; S.car.v = 0; S.car.a = 0;
    pulse('start');
  }
  function pedalPress(w) {
    if (!pedalsOn()) return false;
    meterAutoUnhookDock();                                       // D62轮57项②：踩油门（w==='throttle'）/踩刹车（w==='brake'）两按下共用本踏板闩锁单源（pointerdown 命中与探针 throttleDown/brakeDown 同路）→挂钩中即自动脱钩＋飞回托盘动画（车此后自行加速·测力计不随动）
    /* D52c轮47项③：踏板闩锁语义——点击一次闩锁（松手不解除·持续生效）；油门闩锁＝巡航锁v0（直到刹车点击）·刹车闩锁＝恒力减速（v=0自动解除）；互斥（点刹车＝松油门闩＋合刹车闩·点油门＝松刹车闩）；停后再点油门＝重新起步巡航 */
    if (w === 'throttle') {
      if (!S.run || S.held) pedalStartFlat();
      else if (Math.abs(S.car.v) <= V_EPS) { S.tRun = 0; S.uniformT = 0; rebuildChart(); }   // D53轮48项④：停后再点油门＝新 run 计时周期（「重新开始」b条件起点＝起步瞬间·曲线同清防 tRun 回退重叠）
      S.pedal.throttle = true; S.pedal.brake = false;
      brakeUsed = false; brakeSp = null;                         // D55轮50项④：新油门周期＝旧刹车旗清（「完整油门起步→刹车」重新记）
    } else {
      S.pedal.brake = true; S.pedal.throttle = false;
      brakeSp = S.car.sp; brakeUsed = true;                      // D55轮50项④：刹车闩合闸位记录（链d＝(停止sp−刹车sp)/PXM·markDistPairs同公式·marks清空不影响）
      if (S.markOn) { brakeStopN++; marks.push({ n: marks.length + 1, sp: S.car.sp, x: carFrontX(), label: '刹车' + brakeStopN }); }   // 项③：刹车闩锁合闸瞬间记「刹车N」标记（车前端·与停止N配对）
    }
    dirty = true;
    return true;
  }
  function pedalRelease(w) {
    /* D52c轮47项③：闩锁语义＝松手不解除（持续生效）——保留为探针兼容空操作（throttleUp/brakeUp 不再清闩·刹车闩由 v=0 自动解除·油门闩由刹车点击/重置解除） */
    dirty = true;
  }
  /* D52b项②（蔡总12-03 22:31逐字：参照图片样子重新绘制·禁原图抠图/禁图片资源）→D53轮48项⑤位置互换（左油门·右刹车）：纯canvas矢量重绘——
     油门（左）＝竖长圆角矩形（h:w≈2.6:1）白/米白面＋黑点阵（2列×5行均匀分布）；
     刹车（右）＝宽矮圆角矩形（w:h≈2.2:1）白/米白面＋3条水平深色圆头横肋（等距·横贯面宽80%）；
     两踏板同底色家族（白面＋深色细节＋细描边＋投影）·底缘对齐同带·适配摩擦层下方；形状/尺寸/按压反馈/小字标签零改·仅互换位置（命中矩形随位置走）；
     按压态＝下沉 PEDAL_SINK px＋面略暗＋肋/点加深，松开复原（D53红2：下沉跟随闩锁态＝闩合沉3px·刹车v=0自解/油门被刹车互斥清/重新开始全清→回0）；正下方小字标签＝PEDAL_LABELS 单源（蔡总不要可删＝置null）；
     命中测试随新几何（pedalRects 导出沿用 D52 钩子·S._pedalDraw＝绘制状态读口：sink位移/标签·probe case39/42 断言源） */
  var PEDAL_LABELS = { brake: '刹车', throttle: '油门' };   // 踏板下方小字标签单源（教学辨识·置null即删）
  var PEDAL_SINK = 3;                                        // px 按压下沉量（规格2~4px）
  var PEDAL_LABEL_DY = 11, PEDAL_LABEL_HALFH = 5, PEDAL_ZONE_GAP = 4;   // px D54轮49项①单源：标签中心＝踏板底缘+DY（字号10·middle基线半字高5）·刹车标签底缘与控制栏顶缘最小间隙GAP
  function pedalRects() {
    if (!pedalsOn()) return null;
    var bw = 66, bh = 30;                                    // 刹车：宽矮 66:30＝2.2:1
    var tw = 26, th = 68;                                    // 油门：高窄 26:68≈1:2.6
    var half = (L.trackLen || 1200) / 2;
    var y = clamp(TAN.y + 30, 60, Math.max(60, H - L.zoneH - th - 22));   // 摩擦色阶层（TAN.y+4起8px厚）下方·左油门零改（D54项①：旧底缘对齐上界=刹车标签叠控制栏根因）
    var lx = clamp(TAN.x - half + 24, 8, Math.max(8, W - tw - 8));        // D53轮48项⑤换位：左＝油门（clamp边界随tw）
    var rx = clamp(TAN.x + half - 24 - bw, 8, Math.max(8, W - bw - 8));   // 右＝刹车（clamp边界随bw）
    /* D54轮49项①（蔡总12-04 13:52#1）：刹车踏板＋标签整体上移单源——标签底缘（brakeY+bh+PEDAL_SINK+DY+半字高）与控制栏顶缘（H−10−zoneH·chk-panel钳位同源口径）留 PEDAL_ZONE_GAP 间隙；左油门 y 零改·命中rect随新位置（pedalRects 即命中源） */
    var zoneTop = H - 10 - L.zoneH;
    var brakeY = Math.min(y + th - bh, zoneTop - PEDAL_ZONE_GAP - (bh + PEDAL_SINK + PEDAL_LABEL_DY + PEDAL_LABEL_HALFH));
    return { throttle: { x: lx, y: y, w: tw, h: th }, brake: { x: rx, y: brakeY, w: bw, h: bh } };   // D53轮48项⑤：左油门右刹车·D54项①：刹车独立上移（不再底缘对齐）
  }
  function drawPedals() {
    var pr = pedalRects();
    S._pedals = pr;
    if (!pr) { S._pedalDraw = null; return; }
    var bs = S.pedal.brake ? PEDAL_SINK : 0, ts = S.pedal.throttle ? PEDAL_SINK : 0;
    drawBrakePedal(pr.brake, bs);
    drawThrottlePedal(pr.throttle, ts);
    S._pedalDraw = {
      brakeSink: bs, throttleSink: ts,
      brakeLabel: (PEDAL_LABELS && PEDAL_LABELS.brake) || '', throttleLabel: (PEDAL_LABELS && PEDAL_LABELS.throttle) || ''
    };
  }
  function drawPedalLabel(r, sink, label) {
    if (label) txt(label, r.x + r.w / 2, r.y + sink + r.h + PEDAL_LABEL_DY, 10, '#475569', 'center', '600');   // D54轮49项①：DY单源（pedalRects 刹车上移净空同读）
  }
  function drawBrakePedal(r, sink) {
    var y = r.y + sink, down = sink > 0;
    ctx.save();
    ctx.globalAlpha = down ? 0.98 : 0.92;
    ctx.shadowColor = 'rgba(20,30,45,.30)'; ctx.shadowBlur = down ? 3 : 5; ctx.shadowOffsetY = down ? 1 : 2;
    ctx.fillStyle = down ? '#e2e8f0' : '#f8fafc';
    rrect(r.x, y, r.w, r.h, 7); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#64748b';
    rrect(r.x, y, r.w, r.h, 7); ctx.stroke();
    ctx.strokeStyle = down ? '#0f172a' : '#334155';          // 3条水平深色圆头横肋·等距·横贯面宽80%
    ctx.lineWidth = 3; ctx.lineCap = 'round';
    var rw = r.w * 0.8, rx0 = r.x + (r.w - rw) / 2;
    for (var i = 1; i <= 3; i++) {
      var ry = y + r.h * i / 4;
      ctx.beginPath(); ctx.moveTo(rx0, ry); ctx.lineTo(rx0 + rw, ry); ctx.stroke();
    }
    ctx.restore();
    drawPedalLabel(r, sink, PEDAL_LABELS && PEDAL_LABELS.brake);
  }
  function drawThrottlePedal(r, sink) {
    var y = r.y + sink, down = sink > 0;
    ctx.save();
    ctx.globalAlpha = down ? 0.98 : 0.92;
    ctx.shadowColor = 'rgba(20,30,45,.30)'; ctx.shadowBlur = down ? 3 : 5; ctx.shadowOffsetY = down ? 1 : 2;
    ctx.fillStyle = down ? '#e2e8f0' : '#f8fafc';
    rrect(r.x, y, r.w, r.h, 7); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#64748b';
    rrect(r.x, y, r.w, r.h, 7); ctx.stroke();
    ctx.fillStyle = down ? '#000' : '#111827';               // 黑点阵 2列×5行均匀分布
    var cols = 2, rows = 5;
    for (var cj = 1; cj <= cols; cj++) {
      for (var ri = 1; ri <= rows; ri++) {
        ctx.beginPath();
        ctx.arc(r.x + r.w * cj / (cols + 1), y + r.h * ri / (rows + 1), 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    drawPedalLabel(r, sink, PEDAL_LABELS && PEDAL_LABELS.throttle);
  }
  /* D51轮45项①：标记渲染——合格停稳记录的车前端位画竖虚线＋「第N次」（按存储sp经world重换算＝之后改坡度标记仍贴轨不漂）；
     相邻标记<34px近距时标签上移16px防重叠；S.marksDrawn＝本帧实绘数（probe case37渲染断言·未勾选/空=0）；层序＝路面上器材下（draw内单点）；
     D54轮49项③：水平「刹车N/停止N」成对虚线间距离标注（drawMarkDist 单源·随标记生命周期＝marks派生零独立状态·坡模式「第N次」不加） */
  var MARK_DIST_DY = 44;   // px D54轮49项③单源：距离标注基线＝TAN.y下方（摩擦绿色层底缘+12以下·避「水平段摩擦系数」指示行+26）
  function markDistPairs() {
    /* 配对单源：labels「刹车N」×「停止N」按N撮合（brakeStopN 计数同源）→[{n,xBrake,xStop,spBrake,spStop,distM}]·distM＝(停止sp−刹车sp)/PXM 物理米（px→米单源换算） */
    var brakes = {}, pairs = [];
    for (var i = 0; i < marks.length; i++) {
      var m = marks[i], mb = /^刹车(\d+)$/.exec(m.label || ''), ms = /^停止(\d+)$/.exec(m.label || '');
      if (mb) brakes[mb[1]] = m;
      else if (ms && brakes[ms[1]]) {
        var bm = brakes[ms[1]];
        pairs.push({ n: +ms[1], spBrake: bm.sp, spStop: m.sp, distM: (m.sp - bm.sp) / PXM });
      }
    }
    return pairs;
  }
  function drawMarkDist() {
    var out = [];
    var pairs = markDistPairs();
    for (var i = 0; i < pairs.length; i++) {
      var p = pairs[i];
      var xb = carFrontX(world(p.spBrake)), xs = carFrontX(world(p.spStop));
      var cx = (xb + xs) / 2, y = TAN.y + MARK_DIST_DY;
      var text = p.distM.toFixed(2) + '米';
      txt(text, cx, y, 12, '#e11d48', 'center', '700');
      out.push({ n: p.n, text: text, distM: p.distM, cx: cx, y: y, xBrake: xb, xStop: xs });
    }
    return out;
  }
  function drawMarks() {
    var drawn = 0;
    var distLabels = [];
    if (S.markOn && marks.length) {
      var lastX = null, lastLy = 0;
      ctx.save();
      ctx.setLineDash([5, 4]); ctx.lineWidth = 2; ctx.strokeStyle = '#e11d48';
      for (var i = 0; i < marks.length; i++) {
        var m = marks[i], wc = world(m.sp), fx = carFrontX(wc);
        ctx.beginPath(); ctx.moveTo(fx, wc.y - 2); ctx.lineTo(fx, wc.y - 56); ctx.stroke();
        var ly = wc.y - 68;
        if (lastX !== null && Math.abs(fx - lastX) < 34 && Math.abs(ly - lastLy) < 14) ly -= 16;
        txt(m.label || ('第' + m.n + '次'), fx, ly, 12, '#e11d48', 'center', '700');   // D52c轮47项③：标签单源 m.label（坡>0「第N次」／水平「刹车N」「停止N」）·旧硬编码「第N次」为回退
        lastX = fx; lastLy = ly; drawn++;
      }
      ctx.restore();
      distLabels = drawMarkDist();   // D54轮49项③：虚线画完→成对距离标注（绿层下方·两线水平居中）
    }
    S.marksDrawn = drawn;
    S._markDistLabels = distLabels;   // probe case48 读口（未勾选/空/坡模式＝[]）
  }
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
    drawMarks();                                               // D51轮45项①：标记层（停点竖虚线＋「第N次」·路面上器材下）
    /* 器材（轮7#7测力计挂钩态层序随dir：右拉(dir=-1)车→短绳→表／左拉(dir=+1)表→短绳→车） */
    drawBlocks();
    if (S.meter.on && S.meter.hooked && meterDir() === -1) { drawCarAndWeights(); drawMeter(); }
    else { drawMeter(); drawCarAndWeights(); }
    drawDetached(); drawProbes(); drawDockBar(); drawStackGhost(); drawWeightGhost();   // D14轮9#1：砝码拖拽幽灵最上层（dock格上方即时可见）·D17轮12#1：堆顶虚线幽灵位在幽灵砝码下
    drawPedals();                                              // D52轮46项⑥⑦→D52b项②→D53轮48项⑤：水平态踏板（左油门高窄点阵/右刹车宽矮横肋·摩擦层下方·药丸层下）
    drawStartBtn();                                              // 轮5#2：车旁浮动开始钮（held才显·器材层上·D52项⑥水平态隐藏）
    drawTapPill();                                               // D45轮40：轻推药丸（D47轮42项②：任意坡停驻态才显·与开始钮held互斥不叠）
    drawSoftReset();                                             // D49轮44项③→D52轮46项②：「重新开始」纯艺术字（器材托盘底缘下带水平居中·运行结束停稳/零μ匀速满5s才显·与开始钮held互斥·与轻推药丸坡停/水平停互斥）
    drawChart(); drawReadout();                                // 标签/面板（轮4#1：canvas解说条已废·解说＝语音clip＋字幕浮标）
    if (window.ForceOverlay) ForceOverlay.draw(ctx, { w: W, h: H });
    drawForceLabels();                                         // D52c轮47项⑥：箭体画完→core 单源标签沿箭向布局（ForceOverlay label:'' 已禁其内部字）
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
      var b = S.blocks[i];
      /* D69轮64项②：激活支逆旋转命中＝世界偏移(dx,dy)经R(−θ)入挡块局部系(lx,ly)再走原判据（与 drawBlocks 包旋转/blockFaceX 同角单源 world(sp).theta·跟坡/切线抓取一致）；θ=0 退化 lx=dx∧ly=dy＝旧轴对齐判据逐字等价（水平零回归）；惰性支判据逐字零改（红线5） */
      if (b.active) {
        var w = world(b.sp), c = Math.cos(w.theta), s = Math.sin(w.theta);
        var dx = p.x - w.x, dy = p.y - w.y;
        var lx = dx * c + dy * s, ly = -dx * s + dy * c;
        if (Math.abs(lx) < bd.w * 0.6 && ly > -bd.h - 12 && ly < 12) return i;
      }
      else {
        if (Math.abs(p.x - b.x) < bd.w * 0.6 && p.y > b.y - bd.h - 12 && p.y < b.y + 12) return i;
      }
    }
    return -1;
  }
  function meterHit(p) {
    if (!S.meter.on) return false;
    if (S.meterDock) return Math.abs(p.x - S.meter.x) < L.meterH / 2 + 14 && Math.abs(p.y - S.meter.hy) < L.meterH * 0.14 + 14;   // D62轮57项②：飞回动画期＝横放带命中（onDown 抓起即取消动画恢复自由拖·既有挂钩/竖放两态命中判据逐字零改）
    if (S.meter.hooked) {                                       // 轮5#8横放态命中：钩轮心高中轴横带（本体长=L.meterH横放语义·轮7#7钩点wheelAnchor）
      var a2 = wheelAnchor(meterDir());
      return Math.abs(p.x - S.meter.x) < L.meterH / 2 + 14 && Math.abs(p.y - a2.y) < L.meterH * 0.14 + 14;
    }
    return Math.abs(p.x - S.meter.x) < 46 && p.y > S.meter.y - 14 && p.y < S.meter.y + L.meterH + 14;
  }
  function dockCellAt(p) {
    for (var i = 0; i < L.dockCells.length; i++) if (inRect(p, L.dockCells[i], 8)) return i;
    return -1;
  }
  /* D14轮9#1：板上砝码堆命中（weightTake拖离=−1回dock）——堆锚＝bedMount(plateCenter)·局部系逆旋转判定（叠放绘制同系·坡上斜板照准） */
  function weightStackHit(p) {
    if (S.wN <= 0 || S.upright || !S.bedMount) return false;
    var m = S.bedMount, a = m.angle || 0;
    var uw = weightUnitW(), uh = weightUnitH();
    var dx = p.x - m.x, dy = p.y - m.y;
    var lx = dx * Math.cos(a) + dy * Math.sin(a);
    var ly = -dx * Math.sin(a) + dy * Math.cos(a);
    return Math.abs(lx) < uw / 2 + 10 && ly < 8 && ly > -uh * S.wN - 12;
  }
  /* D14轮9#1：砝码枚数单入口（dock拖放+1/−1·旧stepper已删）——+1须<W_MAX且无脱离堆且非倒置（超限/倒置静默执行）；−1须>0；wNReq同写（重置重坐板·轮4#8语义保留）；计数反馈只走dock角标 */
  function addWeight(d) {
    if (d > 0) { if (S.wN >= W_MAX || S.weights || S.upright) return; S.wN++; }
    else { if (S.wN <= 0) return; S.wN--; }
    S.wNReq = S.wN; RS.weights = S.wN; sfx('Click'); dirty = true;
    checkFlatWeights();                                              // D48轮43：坡0装车砝码→flatWeights（session一次）
  }
  /* D48轮43：坡=0且车上有砝码→flatWeights每session一播（addWeight/坡滑杆防抖settled两处调用·flatWeightsFired重置不清） */
  function checkFlatWeights() {
    if (!flatWeightsFired && slopeSettingNow() === 0 && S.wN > 0) { flatWeightsFired = true; pulse('flatWeights'); }
  }
  function onDown(ev) {
    if (S.trans.active) return;                                // 转场锁输入
    var p = canvasXY(ev);
    /* 轮5#2：车旁浮动开始钮最优先命中——点击→startRun（车动＋钮隐·held=false） */
    if (S.held && S._startBtn && inRect(p, S._startBtn)) { startRun(); return; }
    /* D45轮40：轻推药丸命中并入同一药丸命中单源（tapPillOn时同rect命中走现tap路径·与开始钮held互斥不叠） */
    if (tapPillOn() && S._tapPill && inRect(p, S._tapPill)) { tapPush(); return; }
    /* D49轮44项③：「重新开始」艺术字命中并入同一 onDown 药丸命中单源（显示条件单源 softResetOn·与开始钮 held 闸/轻推药丸坡停闸互斥不叠） */
    if (softResetHitTest(p)) { softResetClick(); return; }   // D56轮51项③：软重置命中测试单源 softResetHitTest（与 markUser 豁免同源）
    /* D52轮46项⑥⑦：踏板按住命中（仅水平态 S._pedals 非空）——setPointerCapture 保证滑出canvas仍收 pointerup→onUp 释放；刹车优先由 pedalPress 互斥承载 */
    if (S._pedals) {
      if (inRect(p, S._pedals.throttle)) { pedalPress('throttle'); cv.setPointerCapture(ev.pointerId); ev.preventDefault(); return; }
      if (inRect(p, S._pedals.brake)) { pedalPress('brake'); cv.setPointerCapture(ev.pointerId); ev.preventDefault(); return; }
    }
    /* 既有实例优先（探针→挡块→测力计） */
    var hi = probeHit(p);
    if (hi >= 0) { S.ps = { mode: 'probe', idx: hi }; cv.setPointerCapture(ev.pointerId); ev.preventDefault(); return; }   // D67轮62：场内抓起不播＝仅 dock 拖出播（蔡总08:30裁决·旧D48「探针抓起每次一播」废止）
    var bi = blockHit(p);
    if (bi >= 0) {
      var bb = S.blocks[bi];
      if (bb.active) { var wb = world(bb.sp); bb.x = wb.x; bb.y = wb.y; }   // 激活→拖起先转自由坐标
      bb.active = false;                                                   // 轮4#5：拖起即离带（自由拖·松手重判激活/惰性）
      S.ps = { mode: 'block', idx: bi }; cv.setPointerCapture(ev.pointerId); ev.preventDefault();   // D60轮55项②：路面抓起（含往托盘拖回）不播 dragBlock＝仅 dock 拖出（托盘→路面）播（旧D48抓起每播已删）
      return;
    }
    /* D14轮9#1：板上砝码堆拖离＝weightTake（松手在车bbox外=−1回dock·bbox内=不动） */
    if (weightStackHit(p)) {
      S.wDrag = { x: p.x, y: p.y };
      S.ps = { mode: 'weightTake', idx: -1 }; cv.setPointerCapture(ev.pointerId); ev.preventDefault();   // D67轮62：场内抓起不播＝仅 dock 拖出播（蔡总08:30裁决·旧D48「砝码抓起每次一播」废止）
      dirty = true; return;
    }
    if (meterHit(p)) {
      if (S.meterDock) { S.meterDock = null; S.meter.y = S.meter.hy - L.meterH / 2; }   // D62轮57项②：动画期抓起＝取消飞回（meterDock=null）恢复竖放自由拖（y 转自由拖语义原点·onMove 即跟指针）
      S.ps = { mode: 'meter', idx: -1 }; S.meter.dragging = true;   // D67轮62：场内抓起不播＝仅 dock 拖出播（蔡总08:30裁决·旧D48「测力计抓起每次一播」废止）
      if (S.meter.hooked) {                                      // 轮6#10→D13轮8#5：挂钩态按下＝进入拉/停意向跟踪（intent参考＝鼠标x与钩轮心距·表位另为派生量）
        S.pull.dragging = true; S.pull.active = true; S.pull.cand = '';   // D15轮10#5①：dwell候选随新拖起清空
        S.pull.lastDist = Math.abs(p.x - pullAnchorX());
      }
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
      pulse('dragProbe');                                            // D48轮43：dock拖出＝抓起同播
      cv.setPointerCapture(ev.pointerId); ev.preventDefault();
      dirty = true; return;
    }
    if (di === 1) {
      if (S.blocks.length >= BLOCK_MAX) { pulse('limitFull'); return; }
      S.blocks.push({ active: false, x: p.x, y: p.y, sp: 0 });   // 轮4#5：拖出＝惰性随指针·松手落路面带内才激活
      S.ps = { mode: 'block', idx: S.blocks.length - 1 };
      pulse('dragBlock');                                            // D48轮43：dock拖出＝抓起同播
      cv.setPointerCapture(ev.pointerId); ev.preventDefault();
      dirty = true; return;
    }
    if (di === 2) {
      if (S.meter.on) { pulse('limitFull'); return; }
      S.meter.on = true; S.meter.x = p.x; S.meter.y = p.y - L.meterH / 2;   // D13轮8#5：全屏自由拖（y clamp已删）·dock拖出不自动挂钩（engage只在bbox重叠）
      S.meter.dragging = true;
      S.ps = { mode: 'meter', idx: -1 };
      pulse('dragScale');                                            // D48轮43：dock拖出＝抓起同播
      cv.setPointerCapture(ev.pointerId); ev.preventDefault();
      dirty = true; return;
    }
    if (di === 3) {
      /* D14轮9#1：砝码缩略拖出＝weightAdd（松手在车bbox内=+1坐板中叠放·外=取消）——上限6静默执行（addWeight内判·无limitFull横幅） */
      S.wDrag = { x: p.x, y: p.y };
      S.ps = { mode: 'weightAdd', idx: -1 };
      pulse('dragWeight');                                           // D48轮43：dock拖出＝抓起同播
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
    if (S.ps.mode !== 'idle' && cv.style.cursor !== 'grabbing') cv.style.cursor = 'grabbing';   // D43轮38项④P7：抓起态 grabbing 光标（仅变化时写 DOM＝动画期禁逐帧 DOM 写不破）
    if (S.ps.mode === 'probe' && S.probes[S.ps.idx]) {
      applyProbePos(S.probes[S.ps.idx], p);                    // 全屏自由拖：轨内吸附/轨外整车（D6⑦）
      dirty = true; return;
    }
    if (S.ps.mode === 'block' && S.blocks[S.ps.idx]) {
      var b = S.blocks[S.ps.idx];
      b.x = p.x; b.y = p.y;                                    // 轮4#5：全屏自由拖不锁y（松手才判路面带激活/惰性停置）
      dirty = true; return;
    }
    if (S.ps.mode === 'weightAdd' || S.ps.mode === 'weightTake') {
      S.wDrag = { x: p.x, y: p.y };                            // D14轮9#1：幽灵跟指针全屏自由拖（松手才判车bbox +1/−1）
      dirty = true; return;
    }
    if (S.ps.mode === 'meter') {
      /* D15轮10#4/#5①→D17轮12#2：挂钩态表位＝派生量（updateHook低通·鼠标不定表位）；unhook只认上＝鼠标y高于车bbox顶−30px持续0.2s（updateHook每帧判·回位即清）→回竖放自由拖；
         左右拉任何距离保持挂钩（x出带判定已废·方向随拖向side滞回照旧）；
         intent只登记候选方向（cand/candT/candD0·dwell 0.3s＋位移阈3px由syncPullIntent提交·双向防逐帧颤振） */
      var bbM = carBBox();
      S.meter.ptrX = p.x; S.meter.ptrY = p.y;                      // D16轮11#3→D17轮12#2：最近鼠标位登记（上移unhook滞回计时在updateHook每帧推进＝鼠标停住上方也能到时脱钩）
      if (S.meter.hooked) {
        var cwM = world(S.car.sp).x;
        if (p.x < cwM - 12) S.meter.side = 1; else if (p.x > cwM + 12) S.meter.side = -1;   // 拖向侧滞回：过车中心±12px才翻转
        var axM = pullAnchorX();
        var distM = Math.abs(p.x - axM);
        S.pull.dragging = true; S.pull.active = true;
        S.pull.dir = S.meter.side === 1 ? -1 : 1;                  // 表在车左＝拉向左（v负）／表在车右＝拉向右
        /* D15轮10#5①：位移远离车(+0.5px)＝拉候选／明显回拖向车(−PULL_BACK=4px)＝停候选——只登记不即切；
           候选持续≥DWELL_MS且自候选起点累计位移≥DWELL_DX才commit（syncPullIntent·tick每帧同判＝鼠标停住也能到时提交） */
        var wantM = null;
        if (distM > S.pull.lastDist + 0.5) wantM = 'pulling';
        else if (distM < S.pull.lastDist - PULL_BACK) wantM = 'coasting';
        if (wantM && wantM !== S.pull.mode) {
          if (S.pull.cand !== wantM) { S.pull.cand = wantM; S.pull.candT = performance.now(); S.pull.candD0 = S.pull.lastDist; }   // D64轮59项②：候选起点＝移动前旧 lastDist（非本帧覆盖后的 distM）——单帧猛甩跳变的位移计入 |lastDist−candD0| 累计≥DWELL_DX（旧＝distM 致甩后停住累计恒0·dwell 永不提交＝蔡总真手快拖无响应根因）；syncPullIntent 本体／lastDist 赋值时机逐字零改
        } else S.pull.cand = '';
        S.pull.lastDist = distM;
        syncPullIntent();
      } else {
        S.meter.x = p.x; S.meter.y = p.y - L.meterH / 2;           // 竖放全屏自由拖（y clamp已删）
        /* D15轮10#4→D16轮11#1：engage触发＝三条件并集（meterEngageAt单源）＝钩与车bbox重叠 OR 钩点在车侧带 OR 鼠标位置进车侧带（bbox水平外扩METER_BAND_X=60px＋垂直车高带·守卫＝表体中心距车bbox≤200px防横穿误触）；
           侧贴时钩自动朝车（meter_side orient:'h' dir随side真旋转）·绳连前/后轮随dir（wheelAnchor）照旧；engage瞬间0.15s吸附动画到稳态位（engT0/engX0/engY0·updateHook/drawMeter插值·禁瞬跳） */
        if (meterEngageAt(p, bbM)) {
          S.meter.hooked = true; S.meter.outT = 0;
          hookTeachArm();                                          // D62轮57项④：engage 挂钩成功边沿（hooked false→true 唯一交互写点）→坡=0 教学μ托管 MU_PULL_TEACH（坡>0 早退＝零改）
          S.meter.engT0 = performance.now(); S.meter.engX0 = S.meter.x; S.meter.engY0 = S.meter.y;
          S.meter.hy = S.meter.y;                                // D22轮17#9：切向表位y吸附动画起点＝拖拽位
          S.meter.side = p.x < world(S.car.sp).x ? 1 : -1;
          S.pull.active = true; S.pull.dragging = true; S.pull.mode = 'idle'; S.pull.F = 0; S.pull.Fsmooth = 0; S.pull.peakT = 0; S.pull.fallT = 0; S.pull.cand = ''; pullBrkLatch = false;   // D65轮60：engage 边沿＝升力态从0起（Fsmooth/fallT/peakT 清零点与 F=0 同点位）；D66轮61项②：破静闩同点位清
          S.pull.lastDist = Math.abs(p.x - pullAnchorX());
        } else { S.pull.dragging = false; S.pull.active = false; S.pull.mode = 'idle'; S.pull.F = 0; S.pull.Fsmooth = 0; S.pull.peakT = 0; S.pull.fallT = 0; S.pull.cand = ''; pullBrkLatch = false; }   // D65轮60：engage 未成立＝升力态清零（Fsmooth/fallT/peakT 与 F=0 同点位）；D66轮61项②：破静闩同点位清
      }
      dirty = true; return;
    }
    var over = probeHit(p) >= 0 || blockHit(p) >= 0 || meterHit(p) || weightStackHit(p) || dockCellAt(p) >= 0;
    cv.style.cursor = over ? 'pointer' : 'default';
  }
  function inCarBBox(p, pad) {                                   // D15轮10#2：pad＝接收区外扩（砝码判定W_RECV_PAD=40px·默认0=严格bbox）
    var bb = carBBox(); pad = pad || 0;
    return p.x > bb.x0 - pad && p.x < bb.x1 + pad && p.y > bb.y0 - pad && p.y < bb.y1 + pad;
  }
  /* D17轮12#1：砝码接收区单源＝车bbox外扩W_RECV_PAD=40px ∪ 堆叠柱（板中x±砝码宽/2+W_COL_PAD_X=20·板面到堆顶+W_COL_TOP=80px竖直带·下界板面下方W_COL_BOT=10px容差）——
     堆叠柱＝板局部旋转系判定（weightStackHit同语义·堆顶=下一枚落位ly=−uh·(wN+1)·斜板照准）；倒置/脱离堆在场/满员＝柱不适用（addWeight/startWeightSnap静默判据一致）；
     weightAdd松手区内→吸附动画坐入／weightTake松手区外→−1回dock（onUp同源） */
  function weightZone(p) {
    if (inCarBBox(p, W_RECV_PAD)) return true;
    var m = S.bedMount;
    if (!m || S.upright || S.weights || S.wN >= W_MAX) return false;
    var a = m.angle || 0, uw = weightUnitW(), uh = weightUnitH();
    var dx = p.x - m.x, dy = p.y - m.y;
    var lx = dx * Math.cos(a) + dy * Math.sin(a);
    var ly = -dx * Math.sin(a) + dy * Math.cos(a);
    return Math.abs(lx) <= uw / 2 + W_COL_PAD_X && ly <= W_COL_BOT && ly >= -(uh * (S.wN + 1) + W_COL_TOP);
  }
  /* D15轮10#2：砝码松手接收区内→吸附动画——幽灵从松手点easeOut飞坐板中叠放位（下一枚槽位·plateCenter旋转系同绘制语义）→addWeight(1)；
     超限/倒置/脱离堆在场＝不启动（与addWeight静默判据一致） */
  function startWeightSnap(p) {
    var m = S.bedMount;
    if (!m || S.wN >= W_MAX || S.weights || S.upright) return;
    var a = m.angle || 0, uh = weightUnitH(), ly = -uh * (S.wN + 1);
    S.wSnap = { x0: p.x, y0: p.y, tx: m.x - ly * Math.sin(a), ty: m.y + ly * Math.cos(a) + uh * 0.5, t: 0 };
    S.wDrag = { x: p.x, y: p.y };
  }
  function onUp(ev) {
    /* D52c轮47项③：踏板闩锁语义——松手不再清闩（油门闩锁持续巡航直到刹车点击·刹车闩锁持续到v=0自动解除）；旧「松手即推力/制动力消失」已废 */
    var p = ev ? canvasXY(ev) : null;
    var toDock = p && inRect(p, L.dockBar, 14);                // 拖回顶部横条＝删除该实例（静默·轮4#1横幅已废）
    if (S.ps.mode === 'probe' && S.ps.idx >= 0 && toDock) S.probes.splice(S.ps.idx, 1);
    /* D14轮9#1→D17轮12#1：砝码拖放判定（接收区＝weightZone单源＝车bbox外扩40px∪堆叠柱）——weightAdd松手区内=吸附动画坐板中叠放位+1（超限/倒置/脱离堆在场静默）·区外=取消；weightTake松手出区=−1回dock·区内=不动 */
    if (S.ps.mode === 'weightAdd') { if (p && weightZone(p)) startWeightSnap(p); else S.wDrag = null; }
    if (S.ps.mode === 'weightTake') { if (p && !weightZone(p)) addWeight(-1); S.wDrag = null; }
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
      if (toDock) { S.meter.on = false; S.meter.hooked = false; S.meter.dragging = false; S.pull.active = false; S.pull.dragging = false; S.pull.mode = 'idle'; S.pull.F = 0; S.pull.Fsmooth = 0; S.pull.peakT = 0; S.pull.fallT = 0; pullBrkLatch = false; S.meterDock = null; hookTeachRelease(); }   // D62轮57项②④：手动拖回 dock＝已在托盘位即时归位（不走飞回动画·既有语义零改）＋教学μ托管解除；D63轮58项①：峰值窗随脱钩清零；D66轮61项②：破静闩同点位清
      else { S.meter.dragging = false; if (S.pull.active) { S.pull.dragging = false; S.pull.mode = 'coasting'; S.pull.F = 0; S.pull.Fsmooth = 0; S.pull.fallT = 0; pullBrkLatch = false; } }   // 轮6#10松手＝停意向：F=0摩擦滑行停＋表针0绳松（停稳归idle在physicsSub）·D17轮12#2：松手保持挂钩（再抓再拉·只有上移0.2s/拖回dock才脱）；D66轮61项②：破静闩同点位清
    }
    S.ps = { mode: 'idle', idx: -1 };
    if (cv.style.cursor === 'grabbing') cv.style.cursor = 'default';   // D43轮38项④P7：松手复原光标（悬停 pointer/default 判定下一次 onMove 照旧）
    dirty = true;
  }

  /* ===== 控件 wiring（DOM写仅在输入事件·动画期间禁逐帧DOM写） ===== */
  /* D14轮9#1：syncWnRo/ro-wn已删——砝码计数反馈只走dock角标n/6（drawDockBar canvas逐帧·禁贴车身） */
  function onBtn(id, on) { var b = document.getElementById(id); if (b) b.classList.toggle('on', !!on); }   // 轮4#6：按钮态类＝ui.css c7段 .toggle.on
  function syncFullBtn() {                                       // D18轮13#2：btn-full＝文字药丸（全屏/退出全屏·文案逐字c7·旧⛶🗗图标废止＝图标系统钮清零）；.back 随 fullscreenElement 隐/现照旧
    var fs = !!document.fullscreenElement;                       // D41轮36项①：⛶swap在S1废除＝全屏钮恒文字（右簇宽两态恒定·坡高锚不破）
    var b = document.getElementById('btn-full');
    if (b) b.textContent = fs ? '退出全屏' : '全屏';               // title 恒「全屏」不改
    var back = document.querySelector('header .back');
    if (back) back.style.display = fs ? 'none' : '';
  }
  /* D41轮36项②→D43轮38项③P3：提示生命周期单源 showHint——textContent 写入（防注入）→显示→HINT_MS 后撤 .show 淡出→淡出走完（CSS .3s）清 textContent=''
     （防残影复闪：旧实现淡出后文案常驻，下一次淡入的第一帧会闪出上一条）；
     全屏失败显因 showFsToast 退化为「只拼文案后走 showHint」（.catch(showFsToast)/fullscreenerror 接线零改·文案逐字不变）；
     字幕层自有 entry 淡出生命周期零碰不共用（铁律③）。样式在 exp-motion.html #fs-toast。 */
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
  function syncMuteBtn() {                                       // 轮4#6：照c7 DOM——🔊/🔇 图标钮＋title声音＋.toggle.on 态
    var b = document.getElementById('btn-mute');
    if (b) { b.textContent = S.muted ? '🔇' : '🔊'; b.classList.toggle('on', !S.muted); }
  }
  function wire() {
    function on(id, ev, fn) { var el = document.getElementById(id); if (el) el.addEventListener(ev, fn); }
    ['pointerdown', 'keydown', 'wheel'].forEach(function (e) { window.addEventListener(e, markUser, true); });
    /* 轮5#2：控制栏开始钮已删——startRun 入口＝车旁浮动canvas钮（drawStartBtn/onDown命中）＋__exp.start（探针电池）；D17轮12#3：控制栏返回章卡钮已删（开发规则⑭导航归章卡页·顶栏.back链接保留） */
    on('btn-reset', 'click', function () { resetAll(); sfx('Click'); });   // D52轮46项③：重置＝全量回初始单源 resetAll()（参数回常量默认·器材清空·标记/链归零·guide session重开；旧 resetRun(false) 直挂已废·电池 x.reset()=resetRun(true) 分路保留）
    on('btn-force', 'click', function () {
      S.diagram = !S.diagram; RS.diagram = S.diagram;
      if (S.diagram) RS.hasDiagramOn = true;
      if (window.ForceOverlay) ForceOverlay.setOn(S.diagram);
      onBtn('btn-force', S.diagram);
      sfx('Click'); dirty = true;
    });
    on('btn-slow', 'click', function () {
      S.slow = !S.slow; onBtn('btn-slow', S.slow);
      if (S.slow) pulse('slowOn');                                   // D48轮43：放慢0.2×开启脉冲（关闭不播）
      sfx('Click'); dirty = true;
    });
    /* D14轮9#1：控制栏砝码stepper（−/枚数/＋）已删——枚数唯一入口＝顶部dock缩略拖放（addWeight单入口·上限6静默·倒置态板上禁砝码静默）；wNReq重置保留语义照旧（轮4#8） */
    /* P12 车轮抱死开关（右上面板「车轮抱死」·滚动→滑动阻力骤增·s1-d4）；轮7#4：勾选瞬间v≥1.0甩码/v<1.0 lockSoft限抓力——checkbox与__exp.setLocked同走applyLock单入口 */
    on('chk-lock', 'change', function (e) {
      applyLock(e.target.checked); RS.locked = S.locked;
      pulse('rollSwitch');
      sfx('Click'); dirty = true;
    });
    /* D7⑦ 倒置（轮朝上）开关（右上面板·180°车顶触路滑·s1-d3）：翻车时板上砝码物理掉出落地；轮7#6：μ_eff=μ路+0.6 clamp≤1.5（muEffAt单源）＋flipGrip脉冲（s1-flip「翻车以后车顶蹭地，摩擦大增」） */
    on('chk-upright', 'change', function (e) {
      S.upright = e.target.checked; RS.upright = S.upright;
      pulse('sideFlip');
      if (S.upright) pulse('flipGrip');
      if (S.upright && S.wN > 0 && !S.weights) {
        /* 砝码物理掉出：世界竖直独立积分落地（不触脱离语音链·非惯性事件） */
        var w0 = world(S.car.sp);
        S.weights = { x: w0.x + 0.9 * PXM, y: w0.y - weightUnitH() - 24 * L.cartScale, vx: 0, vy: 0, freeze: 0, landed: false, n: S.wN };   // +0.9m下坡偏置：翻车滑出滚一段落车旁可见（避开倒置车体遮挡）
        S.wN = 0; RS.weights = 0;
      }
      sfx('Click'); dirty = true;
    });
    /* D51轮45项①：标记选框——电平写 S.markOn/RS.markOn（引擎 repeat:true 上升沿＝每次勾选都播 s1-markOn）；
       此处 markOn 禁 pulse＝1s归零会造电平假下降沿→引擎误判重复上升沿循环重播；
       D54轮49项④：取消勾选边沿→pulse('markOff')（事件型一次性·与 dragWeight 同 pulse 模式·s1-markOff「标记清除了。」）；清空语义 D52c 零改 */
    on('chk-mark', 'change', function (e) {
      markOnSilent = false;                                      // D55轮50项④：手动边沿＝静默闩解除（自动勾选后手动取消/再勾＝正常上升沿播markOn）
      S.markOn = e.target.checked; RS.markOn = S.markOn;
      if (!S.markOn) { marks.length = 0; brakeStopN = 0; brakeSp = null; brakeUsed = false; pulse('markOff'); }   // D52c轮47项②：取消勾选＝清空标记数组＋计数归零（再勾从第1次重记·旧「隐藏保留」已废）；D54轮49项④：同边沿加发 markOff 脉冲；D55轮50项④：刹车周期旗同清（链step/d1保留＝距离全新重记·教学链不清）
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
    /* D48轮43：滑杆调完停1s防抖（任一input重计时）——μ＝muSettle一播·坡＝按 settled 时=0/≠0分支 slopeZero/slopeNonZero＋flatWeights补查；
       D54轮49项⑤b：muZero 与 muSettle 同源同防抖（同一定时器·1s后仍 S.mu.flat==0 →加发 muZero 脉冲＝调零瞬间播「摩擦力调为零…」·与 zeroFlat（下滑匀速＝牛顿第一定律）两clip独立互不替代） */
    function muSettleArm() { clearTimeout(muSettleT); muSettleT = setTimeout(function () { if (S.mu.flat === 0) { RS.chain2 = false; pulse('muZero'); } else { pulse('muSettle'); } }, 1000); }   // D59轮54项③：μ=0互斥＝只发muZero（旧连发muSettle+muZero相隔16ms＝engine-core假打断双脉冲源·muSettle本来就被muZero顶掉听不见·蔡总原话「只播报摩擦力调为零这一句」）；μ>0照旧只发muSettle；RS.chain2互斥清电平/D56 settle语义/D48 1s防抖同源零改
    function slopeSettleArm() { clearTimeout(slopeSettleT); slopeSettleT = setTimeout(function () { pulse(slopeSettingNow() === 0 ? 'slopeZero' : 'slopeNonZero'); checkFlatWeights(); }, 1000); }
    /* D49轮44项④：坡μ滑杆绑定已删（坡段μ固定 MU_SLOPE_FIX 不可调）＝muSettleArm 现挂点只剩水平μ滑杆（s1-muSettle 语义不变＝水平滑杆调完停1s防抖）；
       D20轮15#2 持住态调μ→s1-grip 照旧（grip clip 已随 D48 改稿删除＝脉冲保留无引用·零副作用） */
    bindRange('rng-mu-flat', 'ro-mu-flat', function (v) { setMuFlat(v); muDirty = true; if (Math.abs(S.car.v) <= V_EPS) pulse('grip'); muSettleArm(); }, function (v) { return v.toFixed(2); });   // D52c轮47项④：走 setMuFlat 单源（坡>0记忆muFlatAdj·坡=0滑杆disabled不触发）＝禁第二套直写 S.mu.flat/MU_SEGS/RS.muFlat
    /* D7③：μ板滑杆已砍（内部常量·轮4#3=0.5）；D7⑨坡高滑杆联动坡=0⇄给推力槽（held车随rebuildGeom实时重摆坡顶·轮4#4） */
    bindRange('rng-h', 'ro-h', function (v) {
      if (S.shape === 'straightAng') S.slopeDeg = clamp(Math.round(v), 0, DEG_MAX);   // D47轮42项①：直坡滑杆语义＝坡度角（整数度0..45·hPx=H(θ)由rebuildGeom派生单源）
      else S.hPx = v;                                                                  // ease/concave：坡高px照旧
      rebuildGeom(); RS.hPx = S.hPx; syncHSlot(); slopeZeroAutoReturn(); slopeSettleArm();   // D48轮43：坡滑杆停1s防抖→slopeZero/slopeNonZero分支；D55轮50项③：坡调0自动回起点＋项④刹车链武装（单源）
    }, function (v) { return S.shape === 'straightAng' ? Math.round(v) + '°' : String(v); });   // D18轮13#2：值盒纯数值＋单位（坡度＝°后缀·坡高单位px＝ro-h title承载）→ro-h定宽＝x锚源
    /* D52轮46项⑥：applyJMode 已提升模块级（applyJUi/resetAll 单源）；rng-j 绑定＝水平态（初始速度单语义滑杆）或坡态v0模写 v0Set·坡态推力模写 jImp（双模保留） */
    bindRange('rng-j', 'ro-j', function (v) { if (S.hPx === 0 || S.jMode === 'v0') S.v0Set = v; else S.jImp = v; }, function (v) { return v.toFixed(1); });
    on('sel-jmode', 'change', function (e) { S.jMode = e.target.value === 'v0' ? 'v0' : 'j'; applyJMode(); if (!S.run) rebuildChart(); sfx('Click'); dirty = true; });
    on('sel-shape', 'change', function (e) { S.shape = e.target.value; RS.shape = S.shape; rebuildGeom(); applyHSliderMode(); syncHSlot(); slopeZeroAutoReturn(); if (!S.run) rebuildChart(); dirty = true; });   // D47轮42项①：形状切换→滑杆双语义单点重挂（切回ease/concave恢复坡高语义·hPx=末次H(θ)结转≤hMax）＋h0态段显隐重评（θ=0⇄坡高0同态）；D55轮50项③：坡调0自动回起点（同单源）
    on('chk-num', 'change', function (e) { S.values = e.target.checked; dirty = true; });   // 轮6#8：合净力复选已砍（面板＝数值/车轮抱死/倒置）
    /* 轮4#6 系统簇顶右：全屏/退全屏·声音开关（c7类名/DOM逐字）；返回章卡＝顶栏.back链接直达（样式+位置照c7·无js）
       D41轮36项②：全屏健壮化——标准API promise拒绝catch显因＋webkit前缀兜底（iOS Edge=WebKit无元素全屏API）＋两路皆无toast显因（禁静默失败） */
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
    on('btn-mute', 'click', function () { S.muted = !S.muted; syncMuteBtn(); });
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (e) { document.addEventListener(e, function () { syncFullBtn(); setTimeout(resize, 60); }); });
    document.addEventListener('fullscreenerror', showFsToast);   // D41轮36项②：浏览器策略拒绝（站点权限/非用户手势）→toast显因
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', function () { setTimeout(resize, 120); });   // resize 三件套：resize/fullscreen/orientation
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (e) { cv.addEventListener(e, onUp); });
  }

  /* ===== sprite 就绪重绘钩子（工程红线：canvas重绘钩子）＋D43轮38项①P1：同一回调双用＝置 dirty 重绘＋遮罩就绪计数（bootSprite 单源·缺钩子的件不计 pending） ===== */
  bootSprite(PROPS.meter_side, 'onLoad');
  bootSprite(PROPS.rope_marker, 'onSprite');
  bootSprite(PROPS.person_adult, 'onSprite');
  setTimeout(function () { bootDrawn = true; bootPending = 0; bootLift(); }, BOOT_CEIL_MS);   // 兜底上限：sprite 缺失环境也不把页面永久关在白幕后

  /* ===== init ===== */
  wire();
  if (window.ForceOverlay) { ForceOverlay.setOn(false); ForceOverlay.setLegendN(1); }   // 1cm=1N（真实牛顿）
  resize();
  resetRun(true);                                              // D6⑤：初始即held（车坡顶待命v=0）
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
      setMu: function (sl, fl) { S.mu.slope = MU_SLOPE_FIX; MU_SEGS[0].mu = MU_SLOPE_FIX; setMuFlat(fl, true); },   // D49轮44项④：签名不变·第一参忽略（坡段μ恒 MU_SLOPE_FIX 单源）·第二参写水平μ；D52c轮47项④：force=true 绕坡=0锁（探针直写物理μ·case30/31/33 零改）·UI锁仍走 syncHSlot/bindRange/resetAll
      setH: function (v, shape) { if (shape) S.shape = shape; if (S.shape === 'straightAng') S.slopeDeg = clamp(Math.round(v), 0, DEG_MAX); else S.hPx = v; rebuildGeom(); RS.hPx = S.hPx; slopeZeroAutoReturn(); },   // D47轮42项①：straightAng下入参＝坡度角deg（hPx=H(θ)派生走rebuildGeom单源）；其余形状＝px照旧；D55轮50项③：坡调0自动回起点（同单源）
      /* μ板＝内部常量0.5（轮4#3·脱离判据 |a_t|>μ板·g） */
      setWeights: function (n) { S.wNReq = clamp(n, 0, W_MAX); S.wN = S.upright ? 0 : S.wNReq; S.weights = null; },   // 轮4#8：start内resetRun按wNReq重坐板→钩子必须同写枚数设置源
      setJ: function (j) { S.jMode = 'j'; S.jImp = j; },   // D52b红B：临时切回推力模（impulse 内部路径兼容旧探针夹具·水平态下一次 applyJUi 由绑定点还原'v0'＝「测后还原」）
      blockAdd: function (sp) { S.blocks.push({ active: true, sp: clamp(sp, 60, GEOM.length - 20), x: 0, y: 0 }); return S.blocks.length - 1; },   // D6④⑨：挡块实例（探针电池＝直接激活吸附路面·轮4#5）
      blockClear: function () { S.blocks.length = 0; },
      setPull: function (on, dir, fApp) {                             // 轮6#10→D48轮43：无头拉停意向＝弹簧模型——truthy＝拉意向pulling；可选fApp＝合成施加力N（缺省＝破静阈+0.3必破静·给≤fmax值合成静持）·合成手距＝pullRestLen()+F/K_PULL；D63轮58项①：破静峰值窗由 physicsSub 破静边沿置位（本探针禁置）；null|false＝松手→coasting摩擦滑行停
        S.pull.cand = '';
        if (on == null || on === false || on === 0) { S.pull.dragging = false; S.pull.mode = 'coasting'; S.pull.F = 0; S.pull.Fsmooth = 0; S.pull.fallT = 0; pullBrkLatch = false; return; }   // D66轮61项②：setPull 撤拉＝破静闩同点位清（探针单点驱动路径亦不留残闩）
        S.pull.active = true; S.pull.dragging = true; S.pull.mode = 'pulling'; S.pull.dir = dir === -1 ? -1 : 1;
        var mS = carMass(), thS = GEOM.at(S.car.sp).theta;
        var fmaxS = muEffAt(S.car.sp) * mS * G * Math.cos(thS), fgS = mS * G * Math.sin(thS);
        var fWant = (fApp == null) ? Math.max(0.1, Math.min(fmaxS - S.pull.dir * fgS + 0.3, F_APP_MAX)) : fApp;   // 破静阈：|fg+dir·F|>fmax → F>fmax−dir·fg（缺省超阈0.3N·上限F_APP_MAX=15）
        S.pull.lastDist = pullRestLen() + fWant / K_PULL;
      },
      showHint: showHint,                                         // D43轮38项③P3：提示生命周期单源（探针 case26(c)：立即显→3.4s 后 opacity0＋textContent 清空）
      dragVisualPos: dragVisualPos,                               // D43轮38项④P7：当前拖拽实体绘制位＋逻辑位（探针 case26(d) |vis−logic| 断言）
      vpull: function () { return V_PULL; },                      // 轮6#10助匀速单源（探针断言用）
      vramp: function () { return V_RAMP; },                      // D15轮10#5②助匀速v目标坡道时长单源（探针连续性核算用）
      tracePoly: function (kind) { return tc && tc.polyline ? tc.polyline(kind || 't') : null; },   // D15轮10#5③：TraceChart decimation后笔迹[{col,t,v}]（probe连续性断言：col严格递增＝每像素列≤1点无竖直晕带＋相邻|Δv|≤a_max·Δt）
      setLocked: function (on) { applyLock(on); },                // 轮7#4：走勾选抱死同入口（瞬间甩码/低速lockSoft判定·probe lock-eject双分支用）
      setUpright: function (on) { S.upright = !!on; },
      frontX: function () { return carFrontX(); },                // 轮7#3：前轮最前缘世界x＝轮心x＋轮半径（probe挡块间隙±1px硬断言用）
      carBBox: carBBox,                                           // D16轮11#5：车bbox世界轴对齐（probe engage双case取带/守卫参考）
      meterAnchor: function () { return wheelAnchor(meterDir()); },   // D16轮11#5：当前dir钩轮轮心锚（probe绳位y参考）
      meterRopeX: meterTargetX,                                   // D16轮11#5：稳态表位x＝钩点+绳长沿拉向（probe「表在绳位」摆放）
      engageTest: function (mx, my) { return meterEngageAt({ x: mx, y: my }, carBBox()); },   // D16轮11#5：engage三条件并集谓词无头断言（返回'bbox'/'band'/'mouse'/''＝触发源/不触发·守卫含在内）
      hookTick: function () { updateHook(); return S.meter.hooked; },   // D17轮12#2：unhook滞回单帧推进（probe case12：上移计时→拨回outT→再推进＝同步断言0.2s持续判定）
      weightZoneTest: function (px, py) { return weightZone({ x: px, y: py }); },   // D17轮12#1：砝码接收区谓词无头断言（车bbox外扩40∪堆叠柱·板局部旋转系）
      wUnit: function () { return { w: weightUnitW(), h: weightUnitH() }; },   // D17轮12#1：砝码单枚宽/高px（bedDims板面契约单源·probe堆叠柱取点换算用）
      dropWeight: function (px, py) {                     // D17轮12#1：无头砝码松手（onUp weightAdd同判定）——区内→吸附动画即时完成坐入（addWeight(1)·动画路径读代码核承载）·区外→false
        var p = { x: px, y: py };
        if (!weightZone(p)) return false;
        startWeightSnap(p);
        S.wSnap = null; S.wDrag = null;
        addWeight(1);
        return true;
      },
      blockFaceX: function (i) { return blockFaceX(S.blocks[i]); },   // D13轮8#2：挡块迎车斜面在轮心高度处世界x（faceXAt件层单源）
      blockDims: blockDims,                                       // D13轮8#2：挡块w/h单源（probe渲染face独立核算用）
      blockDrawTheta: function (i) { return (S._blockDrawTheta && S._blockDrawTheta[i] != null) ? S._blockDrawTheta[i] : null; },   // D69轮64项②探针钩子（append-only·不参与渲染/物理）：drawBlocks 本帧绘制角镜像（激活=w.theta 切线角／惰性=0）——case83 断言绘制角=world(b.sp).theta 单源±1e-6
      wheelRpx: function () { return WHEEL_R_SC * L.cartScale; }, // D13轮8#2：轮心高（=轮半径px·碰撞face取样高度）
      setHUi: function (v) {   // D13轮8#1：滑杆同路setH（probe h-anchor DOM两态断言用）；D18轮13#2值盒纯数值；D47轮42项①：straightAng下入参＝deg·DOM同步收口applyHSliderMode单点（旧手写el.value/ro.text同语义并入）
        if (S.shape === 'straightAng') S.slopeDeg = clamp(Math.round(v), 0, DEG_MAX);
        else S.hPx = clamp(v, 0, L.hMax);
        rebuildGeom(); RS.hPx = S.hPx; applyHSliderMode(); syncHSlot(); slopeZeroAutoReturn();   // D55轮50项③：坡调0自动回起点（同单源·滑杆同路）
      },
      degDef: function () { return DEG_DEF; },                    // D47轮42项①→D52轮46项④：默认坡度角单源10°（＜θc高度增长段·probe 收尾还原页面默认态用）
      angGeom: function (deg) { return { h: slopeH(deg), run: slopeRun(deg) }; },   // D47轮42项①：H(θ)/run(θ)两阶段单源出口（probe case27(c) pin 对照·独立算式另核）
      muEffAt: muEffAt,                                           // 轮7#6：μ_eff单源（倒置+0.6/抱死+0.35·clamp≤1.5·lockSoft抓力限）
      kStatic: function () { return K_STATIC; },                  // D22轮17#8：静/动比单源（probe读数断言同步1.1）
      gripReadout: gripReadout,                                   // D21轮16#6→D24轮19R3：摩擦组单源（f/fmax/held/stateLabel/maxLabel/valueText/barFrac/ratio·probe grip-labels/grip-prestart同读drawReadout公式）
      tapPillOn: tapPillOn,                                       // D45轮40：轻推药丸显示条件单源（probe case28）
      softResetOn: softResetOn,                                   // D49轮44项③：「重新开始」显示条件单源（probe case34/41）
      softResetRect: function () { return softResetOn() ? softResetRect() : null; },   // 艺术字命中带rect（不显时null＝无第二套坐标）
      softResetLabel: function () { return SOFT_RESET_LABEL; },   // 文案单源「重新开始」（D52轮46项②）
      softResetClick: softResetClick,                             // 合成点击＝onDown命中同路（resetRun(true)·不 startRun）
      softZeroT: function () { return SOFT_ZERO_T; },             // D53轮48项④：显钮门槛单源10s（计时起点＝tRun run起跑）
      guideKilled: function () { return guideKilled; },           // D49轮44项②：永久终止闩读口（probe case36）
      markUserProbe: function (inGuideLayer, sel) { var s0 = sel || '#guide-layer'; markUser(inGuideLayer ? { target: { closest: function (s) { return s === s0 ? {} : null; } } } : null); },   // 合成用户动作（inGuideLayer=true＝语音层自身控件→只刷idle不解除武装）；D55轮50项①：可选sel＝视图类控件命中模拟（closest 单源判据同款·如'#btn-full'）
      canvasInteractiveHit: function (px, py) { return canvasInteractiveHit({ x: px, y: py }); },   // D58轮53项②：canvas交互控件命中谓词读口（纯函数·onDown命中链同源·case61空白点扫描/断言用）
      equipDragHit: function (px, py) { return equipDragPointerHit({ type: 'pointerdown', target: cv, clientX: px + cv.getBoundingClientRect().left, clientY: py + cv.getBoundingClientRect().top }); },   // D67轮62项②：器材拖动豁免谓词读口（纯函数·与 markUser 第四类豁免同源·四类器材场内实例命中＝true·不含 dock/踏板/开始钮；合成 pointerdown 事件经 canvasXY 还原 px,py·case78/79 断言豁免判据本身）
      tapPillRect: function () { return tapPillOn() ? startBtnRect() : null; },   // 药丸rect＝开始药丸同一单源startBtnRect（无第二套坐标）
      tapPillLabel: function () { return TAP_PILL_LABEL; },       // 文案单源「轻推」
      tapPillClick: tapPush,                                      // 合成点击＝onDown命中同路（tap路径复用·禁新物理）
      startBtnRect: startBtnRect,                                 // 开始药丸位置单源（case28(a) rect±0.5参照）
      thTop: function () { return TH_TOP; },                      // 坡顶阶段角阈单源0.06rad
      vEps: function () { return V_EPS; },                        // 静止判据单源
      probeAdd: function (sp) { S.probes.push({ sp: sp, v: 0, hold: false, passed: false, free: false, fx: 0, fy: 0 }); return S.probes.length - 1; },
      probeMove: function (i, sp) { if (S.probes[i]) { S.probes[i].sp = sp; S.probes[i].free = false; } },
      probeRemove: function (i) { S.probes.splice(i, 1); },
      /* D51轮45测试钩（append-only）：标记＝选框态/标记数组副本[{n,sp,x＝停时车前端世界x}]/计数；教学链＝{step,d1,d2,mu1}快照 */
      markOn: function () { return S.markOn; },
      marks: function () { return marks.slice(); },
      markCount: function () { return marks.length; },
      chainState: function () { return { step: chain.step, d1: chain.d1, d2: chain.d2, mu1: chain.mu1 }; },
      step: function (seconds) { simulate(seconds); updateChainAndMarks(); syncProbes(); syncOverlay(); syncMRR(); drawCarAndWeights(); },   // 无头推进仿真（探针电池用；D51轮45：并入 updateChainAndMarks＝与tick同口径停稳/匀速边沿检测；末调drawCarAndWeights＝同步刷新bedMount·电池run()同步执行期间rAF draw不跑·防脱离生成点用陈旧床位假绿）
      /* D52轮46项③⑥⑦测试钩（append-only）：踏板＝按住语义无头入口（与pointerdown/up同路单源pedalPress/pedalRelease）／水平态可见单源／巡航速度目标；
         resetAll＝btn-reset全量重置同路；setV0＝初始速度滑杆同路（rng-j/ro-j DOM同步）；fBrakeDef＝刹车恒力常量单源（probe减速度/刹停距离期望值核算） */
      throttleDown: function () { return pedalPress('throttle'); },
      throttleUp: function () { pedalRelease('throttle'); },
      brakeDown: function () { return pedalPress('brake'); },
      brakeUp: function () { pedalRelease('brake'); },
      pedalsOn: pedalsOn,
      pedalRects: function () { return pedalRects(); },
      cruiseV: function () { return S.v0Set; },
      setV0: function (v) { S.v0Set = clamp(v, V0_MIN, V0_MAX); applyJUi(); if (!S.run) rebuildChart(); },
      fBrakeDef: function () { return F_BRAKE_DEF; },
      resetAll: resetAll,
      /* D52c轮47项③④⑥⑦测试钩（append-only）：踏板闩锁态快照／坡=0水平μ锁定值单源／力标签bbox读口（probe case43~45） */
      pedalLatch: function () { return { throttleLatch: !!S.pedal.throttle, brakeLatch: !!S.pedal.brake }; },
      muH0Lock: function () { return MU_H0_LOCK; },
      forceLabels: function () { return S._forceLabels ? S._forceLabels.slice() : null; },
      fricArrowMagN: function () { return S._fricMagN; },      // D66轮61项⑤探针钩子（append-only）：syncOverlay 注册摩擦箭的 magN 镜像（关示意图/无摩擦箭＝null）——case75 需 ≤0.01 精度核对箭头与面板同屏一致（forceLabels 文本仅1位小数不够）
      forceArrows: function () { return (S._forceArrowSpecs || null); },   // D68轮63项②探针钩子（append-only·不参与渲染/物理）：本帧注册箭几何镜像 {id:{point,dir,magN}}（regForce 写/unregForce 删＝与注册同步）——case81 据此＋forceArrowLen 单源算箭尖与箭身中点，断言标签盒不盖箭
      forceArrowLen: forceArrowLen,                          // D68轮63项②探针钩子（append-only）：箭长单源出口（MIN_ARROW_PX/getScale/maxLen 夹持同渲染路径·禁探针自造第二套长度公式）
      /* D54轮49项③测试钩（append-only）：距离标注＝本帧绘制快照[{n,text,distM,cx,y,xBrake,xStop}]（drawMarks 单源派生·未勾选/空/无成对＝[]）·绿层参照 tanY（μ色阶带＝TAN.y+4..+12）·MARK_DIST_DY 基线偏置单源 */
      markDistLabels: function () { return S._markDistLabels ? S._markDistLabels.slice() : []; },
      tanY: function () { return TAN.y; },
      markDistDy: function () { return MARK_DIST_DY; },
      /* D55轮50测试钩（append-only）：刹车教学链快照{step,d1,d2,w1}／最小可见箭长单源／视图类控件单源清单／自动勾选静默闩读口／未开始拉车实时读数谓词／chain7延时常量 */
      brakeChainState: function () { return { step: brakeChain.step, d1: brakeChain.d1, d2: brakeChain.d2, w1: brakeChain.w1 }; },
      minArrowPx: function () { return MIN_ARROW_PX; },
      forceLabelGap: function () { return FORCE_LABEL_GAP; },
      viewCtlSel: function () { return VIEW_CTL_SEL; },
      markOnSilentProbe: function () { return markOnSilent; },
      chain3Dispatched: function () { return chain3Dispatched; },
    chain3ReplayPending: function () { return chain3ReplayPending; },   // D57轮52项②：chain3 顺序补播闩读口（探针 case59）
      /* D56轮51测试钩（append-only）：chain2一次性派发闩／chain4派发闩＋看门狗兜底常量（项①②读口·case55/56） */
      chain2Dispatched: function () { return chain2Dispatched; },
      chain4Dispatched: function () { return chain4Dispatched; },
      chain4FallbackMs: function () { return CHAIN4_FALLBACK_MS; },
      chain7DelayMs: function () { return CHAIN7_DELAY_MS; },
      pullPreStartLive: pullPreStartLive,
      /* D60轮55测试钩（append-only）：挡停接引导句武装/派发闩读口＋勾拉整句一次性闩读口（case62） */
      blockStopPending: function () { return blockStopPending; },
      blockGuideDispatched: function () { return blockGuideDispatched; },
      uniformFlatFired: function () { return uniformFlatFired; },
      /* D62轮57测试钩（append-only）：引导句2s延时常量/计时器态＋撞块致停语境旗＋飞回托盘动画态/常量/目标格＋挂钩教学μ托管（case62/66/67/68） */
      blockGuideDelayMs: function () { return BLOCK_GUIDE_DELAY_MS; },
      blockGuideTimerPending: function () { return !!blockGuideTimer; },
      crashStopCtx: function () { return crashStopCtx; },
      meterDockT: function () { return METER_DOCK_T; },
      meterDockCell: function () { return METER_DOCK_CELL; },
      meterDockTarget: meterDockTarget,
      meterDockState: function () { return S.meterDock ? { x: S.meter.x, y: S.meter.hy, t: S.meterDock.t, e: S.meterDock.e, x0: S.meterDock.x0, y0: S.meterDock.y0, tx: S.meterDock.tx, ty: S.meterDock.ty, on: S.meter.on, hooked: S.meter.hooked } : null; },
      muPullTeach: function () { return MU_PULL_TEACH; },
      muTeachHooked: function () { return muTeachHook; },
      muFlatAdj: function () { return muFlatAdj; },
      kPull: function () { return K_PULL; }
    };
    window.__exp2 = {                                          // D44轮39项②：力值滚值显示层探针钩子
      dispForces: dispReadout,                                 // 滚值快照（pull/f/fmax/vRow/pullText/valueText/fmaxText/barFrac/maxBarFrac/标签）＝drawReadout同单源
      dispTau: function () { return DISP_TAU; },               // τ=0.14s 单源
      targets: function () { var g = gripReadout(); return { pull: S.pull.active ? S.pull.F : 0, f: g.f, fmax: g.fmax }; }   // 物理目标（断言参照·gripReadout/S.pull.F零改）
    };
  }
})();
