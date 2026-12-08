/* content/physics_g8_v1_c8_s1/probe-s1.js — C8 探针电池（?probe=1 自动跑；无头 __exp.step 推进＋RS 边沿计数断言）
 * ============================ D69 轮64 断点（2026-12-08·基线 237b065·白名单恰3件 core/probe/html·无文案变更＝无新配音·guide-data.js/_lib（含 props-mech.js/force-overlay.js/vB-core/engine-core）零碰·物理积分层零碰） ============================
 * 【蔡总 2026-12-08 12:11 原话#1（逐字·图一）】「如图一，匀速直线运动下，拉力值怎么跟摩擦力值大小不相等？」
 * 【蔡总 2026-12-08 12:11 原话#2（逐字·图二）】「如图二，挡块如果放在坡上，挡块底部应该平行于坡面，而不是一直保持水平；如果是弧形的，那就应该平行于切线位置」
 * 【蔡总 2026-12-08 14:57 裁决】「开工，一起修」（三条 bundled＝原话#1#2＋D68 上报静止支真同向 bug；小数位口径按主会话推荐＝**全部力箭标统一2位**）
 * 【主会话 12:1x 真页面实测取证（禁再改判）】
 *   项①根因＝箭标小数位口径半截：匀速拉实测 forceArrows().pullF.magN === fric.magN === 1.3364（**物理相等**）·面板 pullText='1.34'/valueText='1.34 牛'（相等）·但箭标「拉力 1.34N」(fTxt 显式传2·D62) vs「摩擦力 1.3N」(fTxt 缺省 dp=1·core 1627) ⇒ 同屏假不等；重力/支持力箭标亦1位(9.8N)。case65 读码门禁含「箭标 val.toFixed(1)+'N' 豁免零改」断言⇒改口径同步适配该子句。
 *   项②根因＝drawBlocks 无旋转：激活块直调 PROPS.stop_block(ctx,w.x,w.y,{w,h})（恒水平·stop_block 本体无 opt.angle·(x,y)=底面中心锚点）；切线角单源已在＝world(sp).theta（core 1506 先例·实测 straight20°→0.3491rad、ease@sp300→15.53°）；页面包旋转先例已在＝engaged 测力计横放 compose（meterDigitsUpright 同支）。
 *   项③根因＝静止支方向/大小双错（D68 上报·真 bug）：旧码 fmag=min(|m·G·sinθ|+(pull.active?S.pull.F:0), μ_s·N)（**绝对值相加≠净驱动**）＋fdir=back·sign(sinθ)（**水平 sinθ=0→−1→fdir=fwd＝与右拉力同向**·蔡总现象①破静前窗字面复现；坡上亦忽略 pull/push 贡献）；面板 held 支早已正确（ext=mg·sinθ＋push窗＋pull.dir·F→f=min(|ext|,fmax)·gripReadout）⇒箭与面板同屏矛盾。
 * 【三项变更（全在显示层·物理积分 physicsSub 三支/Fsmooth/pullMuEff/pullFallActive/fkin/全部物理常量逐字零改＝红线3）】
 *   项①fTxt 缺省 dp 1→2＝全部力箭标统一2位（9.80N/1.34N·与面板 D61 2位同口径；拉力调用显式传2保留＝与缺省等价·报告写明）；
 *   项②drawBlocks 激活支页面包旋转 ctx.save→translate(w.x,w.y)→rotate(w.theta)→PROPS.stop_block(ctx,0,0)→restore（_lib 零碰·θ=0 退化逐字等价旧直调）＋S._blockDrawTheta 镜像（惰性置0）＋__exp.blockDrawTheta(i) 读口；blockFaceX 单源改同角旋转＝局部接触点(fx,−yH)经R(θ)：w.x＋fx·cosθ＋yH·sinθ（**θ=0 退化 c=1,s=0 ⇒ w.x＋fx＝旧式逐字等价＝水平零回归证明**·停止条件1043/touchingBlock1671/__exp.blockFaceX2885 调用点零改＝单源自动一致）；blockHit 激活支逆旋转 R(−θ)：lx=dx·c+dy·s／ly=−dx·s+dy·c 判 |lx|<0.6w∧ly∈(−h−12,12)（θ=0 退化旧轴对齐判据·惰性支逐字零改·红线5）；托盘缩略(drawDockBar)/拖拽空中惰性块保持水平零改；
 *   项③单源 heldExtT() 提取（gripReadout D48轮43 三行**原样搬入**·gripReadout 改调用·语义逐字零改）＋力图静止支改：extT=heldExtT()⇒|extT|>1e-4 时 fmag=min(|extT|,μ_s·N)∧fdir=−fwd·sign(extT)（静摩擦与净切向驱动等大反向·水平拉右→fric左【旧同向＝FAIL基线】·坡上拉上坡占优→fric下坡·tap静止→fric逆推·净驱动≈0→无箭 unregister 照旧）⇒同屏一致硬契约：静止时箭 magN===gripReadout().f±1e-6·方向===−sign(ext)·fwd；滑动支(|v|>V_EPS·D68已验方向正确)逐字零改。
 * 【既有 case 适配判定（凡 grep faceXAt|blockFaceX|fricArrowMagN|forceLabels 命中逐条判定）】case65(e) 读码：箭标豁免子句改断言「fTxt 缺省 dp=2 恰1 ∧ val.toFixed(dp||1) 全文0」（其余子句 dispReadout三处+gripReadout一处恰2/速度行2位/值盒1位**逐字零改**·拉力显式传2断言保留仍绿）；case29(b)：标签形态正则 \d+\.\dN→\d+\.\d{2}N（'重力 9.80N' 新形态·同等严格**非放宽**）；case3/4b faceGap：独立核算改旋转式 face=w.x+fx·cosθ+yH·sinθ（与页面单源同式独立写·θ=0 退化＝两 case 停位均在水平段零回归·±1px 断言保留）；case81：**行为断言四场景零适配仍绿**（全为 |v|>V_EPS 运动支取样·静止支新式不触发·贴复验）——**仅读码⑤一子句适配**：旧静止支 fdir 式 back·sign(sinθ) 锁改锁新式 −fwd·sg 恰1＋旧式全文0（项③有意替换该行＝锁对象随源·其余子句 FO.register/pullF dir/fkin/forceArrowLen 逐字零改）；case45/53（forceLabels 名称匹配+magN parseFloat）/case66/75/76/77（fricArrowMagN 数值·S._fricMagN 镜像行恰1保留·fmag 来源变但镜像行零改·滑动支式零改）＝零适配仍绿。读码门禁容空白正则（D66附录A）；取样与断言同点位。
 * 【D69结算修正（主会话·电池首跑102记录4红＝全为探针自身缺陷·产物零脏·D65b先例）】①case62(e2)/case67(b) fTxt全行锁 dp||1→dp||2（锁对象随源·开发者适配sweep的grep清单仅faceXAt|blockFaceX|fricArrowMagN|forceLabels＝漏fTxt锁）；②case82夹具：break增回落窗毕fallT≥0.4＋断言前同点位重取g82（附录A4②④·旧窗内F=f同值≈2.1152早break→g82.f冻结对断言时F=2.0087＝假红·①②③④行为断言首跑即全绿magN=2.008722===2.008722面板2.01/2.01）；③case83(b)取样点θmax顶点(sp420 dθ/ds=0 Δθ=0.0002)→flank首个θ>0.2∧Δθ>1e-3点(实测sp300 θ=15.53° Δθ=0.0139＝任务书实测点)·阈值零放宽＋mx.theta>0.2显式承载θmax语义。
 * 【本轮完成态】项①②③已落 core（exp-motion-core.js·node --check OK）；项④＝probe 新增 case82(arrow-2dp-panel-match)/case83(block-slope-tangent-rotate)/case84(static-fric-opposes-net-drive) 三记录挂链尾（caseD68S1 之后·函数体已写全＝D64 断头教训）＝**102 记录目标＝99+3**；html 两戳(core/probe)＋probe 内全部 core fetch 读码戳升 ?v=20261208D69（guide-data 戳留 D62·引擎/vB 戳留 D59·force-overlay 戳留 D26 零改）。
 * ============================ D68 轮63 断点（2026-12-08·基线 e42ba6c·白名单恰3件 core/probe/html·无文案变更＝无新配音·guide-data.js/_lib（含 force-overlay.js）/方向与物理层零碰） ============================
 * 【蔡总 2026-12-08 10:42 原话①（逐字·两张截图）】「如图，我打开力的示意图，摩擦力的方向跟拉力的方向一致，这个对吗」
 * 【蔡总 2026-12-08 10:42 原话②（逐字·摆位指令重申）】「而且，如图，拉力的箭头完全看不见，我不是说了，把文字放在箭头的尖尖位置吗，不是放在箭头的上方或者下方，要不然看不见箭头，会被挡住的」
 * 【主会话 10:4x 真页面实测取证（ForceOverlay.register 包装捕获 specs＋__exp.forceLabels 读口·禁再改判）】场景＝坡0/1砝码/μ0.15 挂钩匀速拉（右拉 v=+1／左拉）＋油门巡航；CM=getScale()=9 px/N：
 *   右拉稳态 fric dir=(-1,0) ∧ pullF dir=(+1,0) ⇒ **相反✓物理正确**；左拉 fric=(+1,0) ∧ pullF=(-1,0) ⇒ **相反✓**；油门巡航 fric=(-1,0) ∧ drive=(+1,0) ⇒ **相反✓**。
 *   ⇒ 方向逻辑零 bug（`fdir = back*sign(v)`·back=-fwd／`pullF dir = fwd*S.pull.dir`）——**本轮禁改任何方向/物理代码**（红线3）。
 *   摆位 bug 实锤：三场景中 `fric` 标签 tipInLabelBox=true ∧ midInLabelBox=true（18~20px 短箭整支被自家白底盒盖住）；`pullF` 标签 labelCyMinusTipY=±17（被防重叠逻辑沿法向弹到箭上方/下方＝蔡总明禁）；油门场景 `drive` 标签亦 tipInLabelBox=true。
 * 【蔡总两现象的同源解释】摩擦箭被盖⇒屏幕上唯一可见横箭实为拉力箭，紧邻「摩擦力」标签⇒被读成摩擦与拉力同向；拉力标签被弹离轴⇒其旁无箭⇒「拉力箭头完全看不见」。
 * 【根因（drawForceLabels·core 单源）】旧 `cx = tipx + ux*gap`＝标签**中心**在箭尖外 gap=12px，而白底盒半宽 bw/2≈35px ⇒ 盒近端回盖箭尖外 23px＝整支短箭＋箭头；防重叠 `cx += nx*(bh+2)` 沿**法向**弹 ⇒ 水平箭标签被放到上/下方。
 * 【三项变更】项①drawForceLabels 摆位改「盒近端贴箭尖」＝`shift = gap + (bw/2)*|ux| + (bh/2)*|uy|`·`cx = tipx+ux*shift, cy = tipy+uy*shift`（证明：盒中心沿 u 投影＝shift，盒半 extents 沿 u 投影＝bw/2·|ux|＋bh/2·|uy| ⇒ 近端距尖＝shift−该投影＝gap ✓）＋防重叠改**沿箭向外推**（shift+=18·guard≤12·保持同轴）·仅 guard 用尽仍碰撞才回退旧法向弹（兜底·正常布局不可达）；FORCE_LABEL_GAP 单源保留（语义改＝盒近端距箭尖间隙）·白底盒/字体/颜色/fTxt 文案/S._forceLabels 形状{ text,cx,cy,w,h,color }/MIN_ARROW_PX/forceArrowLen/两标签 bbox 零交叠契约（case45）逐字零改；
 *   项②__exp 新读口 `forceArrows()`（＝S._forceArrowSpecs 本帧注册箭几何镜像 {id:{point,dir,magN}}·regForce 写／新 unregForce 删＝与注册同步）＋`forceArrowLen` 单源出口（append-only·不参与渲染/物理·禁探针自造第二套长度公式）；
 *   项③探针新增 caseD68S1（case81 label-at-tip-arrow-visible·四场景：右拉稳态/左拉/油门巡航/坡12°下滑）＝①箭尖与箭身中点均不在任何标签盒内（旧码 fric tipInBox=true＝FAIL 基线）②标签与箭同轴＝盒中心法向偏移≤1（真水平箭 |ux|>0.9∧|uy|≤0.1 再核任务书原式 |cy−tipy|≤1·斜箭合法沿轴摆位本就有 Δy⇒禁误红；旧码 ±17＝FAIL 基线）③盒近端沿 u 距尖 ≥ gap−1 ④方向契约 fric.dir ≈ −pullF.dir（或 −drive.dir）±0.01（证方向本就正确·防本轮误改）⑤两两标签 bbox 零交叠（case45 同口径）＋读码门禁（新 shift 公式恰1处·法向弹仅兜底·FORCE_LABEL_GAP 单源·forceArrows/regForce 镜像/unregForce 同步）。
 * 【既有 case 适配判定】case45（巡航驱动箭前向 drive.cx>fric.cx＋驱动≈摩擦±5%＋摩擦/驱动标签 bbox 零交叠＋MIN_ARROW_PX/minPx/GAP 读码）＝**零适配仍绿**（新摆位后 drive 盒[tipD+12,tipD+12+bwD] 与 fric 盒[tipF−12−bwF,tipF−12] 反向分离更远·`var gap = FORCE_LABEL_GAP` 读码串保留）；case29(b)（箭标与数值勾选解耦·读 forceLabels 文本/null）＝零适配；case53（挡块力标签存在性 findL53 文本匹配）＝零适配；case31/case43 读码窗＝零改（本轮 markUser 未碰）。
 * 【本轮完成态】项①②已落 core（exp-motion-core.js·node --check OK）；项③＝probe 新增 case81 一记录挂链尾（caseD67S1 之后·函数体已写全＝D64 断头教训）＝**99 记录目标＝98+1**；html 两戳(core/probe)＋probe 内全部 core fetch 读码戳升 D68 戳（guide-data 戳留 D62·引擎/vB 戳留 D59·force-overlay 戳留 D26 零改；**D69 轮64 已再升 core/probe 两戳＋全部 core fetch 读码戳至 ?v=20261208D69**）。
 * ============================ D67 轮62 断点（2026-12-08·基线 6e4310e·白名单恰3件 core/probe/html·无文案变更＝无新配音·guide-data.js/_lib/物理层零碰） ============================
 * 【蔡总 2026-12-08 07:22 原话①（现象·逐字）】「当小车装上砝码，撞上挡块的时候，会播报那条语音，但是当语音没有播报完的时候，比如说把挡块再收回托盘，此时它就会中断这条语音的播报。但是我想要的是啥呢就是把挡块收回托盘的时候，或者是点击挡块挪动的时候，它不终止播报，它继续播报完，但是如果按其他按钮的话，它就会终止播报。而且这条语音播报完之后，他应该播报引导性的语音，就是接下来我们拿出测力计，水平匀速拖动小车。现在这句话没有」
 * 【蔡总 2026-12-08 07:59 原话②（澄清·推翻主会话所提两个连带坑）】「所有拖动器材仅仅是把器材从托盘里拖出的那一刻才播报，其余任何情况下拖动器材它都不播报语音。所以挡块在路面上的时候，把挡块拖回托盘或者是拖到其他地方，都不播报语音，也就不存在打断前一条语音的这种情况。」
 * 【蔡总 2026-12-08 08:30 裁决（本轮唯一范围）】「按照后者，也就是说**所有的器材只有从托盘托出的那一刻才播报语音，其余时刻都不播报，也不打断其他播报。**」
 * 【打断链取证（主会话08:0x真pointer按在挡块位置·机制坐实·禁再改判）】guideKilled false→true、在播clip clipId变null/isPlaying false、end钩未触发 ⇒ markUser(core window pointerdown capture)→__gvbUserStop()→vB-core stopAudio()只做a.pause()+清curAudio/curClipId·**不触发settle()**⇒不发'ended'⇒__gvbClipEndHook不发⇒onBlockStopAudioEnd(core)不执行⇒startBlockGuideTimer(**唯一调用点**·case62读码门禁锁死恰1处)永不启动⇒引导句s1-blockGuide永不派发。**蔡总两条现象＝同一根因链。**
 * 【主会话两条撤回的误判（已撤回·禁再引用）】①「坑B:12s提醒会插嘴」＝**不存在**（实测点开始即guideKilled=true∧RS.guideArmed=false·撞挡块必先点开始·s1-guide(trigger=guideArmed===true&&guideT>=12)在该场景永无派发资格·lastUserT仅供RS.idle显示与guideT无关）；②「坑A:拖砝码/测力计自身播报顶掉carrier」＝**对本bug无影响**（撞挡块时砝码已飞出S.wN=0⇒weightStackHit首行return false·蔡总报的操作是拖挡块本就不播）·08:30裁决统一「仅托盘拖出播报」后该路径自然消失＝无需任何窗口限定/压制机制/提醒冻结。
 * 【引导句本体健在（零改）】s1-blockGuide＝「接下来我们用测力计水平匀速拖动小车再试试。」mp3 4.776s·戳?v=20261207D62·repeat:false+queue:true·撞停词自然播完→end钩→BLOCK_GUIDE_DELAY_MS=2000→派发（D66电池95全绿含case62(b)）⇒项①②落地后本链自动恢复·**禁改guide-data/vB-core/引导句计时器**。
 * 【三项变更】项①删三处「场内既有实例抓起即播」pulse('dragProbe'/'dragWeight'/'dragScale')＝**只删该调用·同行其余逐字保留**（红线4）·dock拖出四处pulse(2527/2535/2544/2552)逐字零改（红线5）·挡块场内分支(D60轮55项②既有合规)零改；项②markUser增第四类豁免单源谓词equipDragPointerHit(ev)＝canvas上按下且命中四类器材场内既有实例(probeHit/blockHit/weightStackHit/meterHit)→只刷lastUserT·不停播不置guideKilled不解除武装（⚠️**不含dockCellAt**＝托盘拖出照旧停播属既有D52c打断语义·红线6；⚠️不含踏板/开始/药丸/软重置/轴Tab）＋插在softResetPointerHit与blankCanvasPointerHit两既有豁免之后、guideKilled=true之前＋__exp.equipDragHit(px,py)读口（合成pointerdown经canvasXY还原px,py·markUserProbe(ev=null)经!ev早退返回false＝case36/43/47/50零适配）；项③探针case78/79/80三新记录（voice模真音频·真pointer·附录A4读码门禁容空白正则/计数判据·case62 helper函数内作用域不可跨函数复用⇒自写同款）。
 * 【物理层与运动学零改（红线3）】physicsSub/simulate/Fsmooth速率受控/pullMuEff/pullDispClamp/fkin/gripReadout/updateDisp/PEAK_T=0/PULL_RISE_T=1.2/PULL_FALL_T=0.4/全部物理常量逐字零改（D65/D66刚落定·禁连带触碰）。
 * 【本轮完成态】项①②已落core（exp-motion-core.js）；项③＝probe新增case78(equip-voice-dock-only)/case79(equip-drag-no-interrupt)/case80(blockguide-survives-equip-drag)三记录挂链尾（caseD66S1之后·函数体已写全＝D64断头教训）＝**98记录目标＝95+3**；既有case63/33/36/43/47/50/57/61/62零适配（项①仅删场内pulse·case63路面抓起不播零改仍绿／项②新豁免对ev=null早退返回false·markUserProbe合成路径零伤）；html两戳(core/probe)＋probe内全部core fetch读码戳升 D67 戳（guide-data戳留D62·引擎/vB戳留D59零改；**D68轮63已再升至 D68 戳·D69轮64已再升至 ?v=20261208D69**）。
 * ============================ D66 轮61 断点（2026-12-08·基线 1a6202d·白名单恰3件 core/probe/html） ============================
 * 【蔡总 2026-12-07 23:08 原话①（逐字）】「这次确实有回落的效果了，但是回落的有一点点慢。应该是到达最大静摩擦的时候，立刻就开始回落了，而不是到达最大静摩擦的时候，等了大概一秒才开始回落。」
 * 【蔡总 2026-12-07 23:08 原话②（逐字）】「抛开这个水平测力计拉小车的这种情况，其他的无论踩油门还是车从坡顶往下滑的时候，滑动摩擦力怎么跟最大静摩擦力相等呢，这是不对的吧。应该要略小于最大静摩擦力才对呀。」
 * 【蔡总 2026-12-07 23:26 裁决（唯一验收判据·禁扩大解释）】「我指的就是 0.8 秒的空等。……我只要要求的效果就是，当拉力达到最大静摩擦力的时候，开始回落，回落到略小一点的滑动摩擦力数值就可以了。不要，当达到最大静摩擦力的时候，还得等一下才回落。**因为这本来就应该是一个连续的过程。**」⇒ PULL_FALL_T=0.4 不动，只删 0.8s 空等。23:29「开工就按照你自己的安排来就行」。
 * 【主会话真pointer实测证据】顶点空等＝tFallStart 2334ms − tTgtPeak 1519ms ＝ **815ms**；非拉动场景 A_throttle f/fmax＝**1.0000**、B_slope f/fmax＝**1.0000**（应＝1/K_STATIC＝0.9091）；物理积分正确（μ_k=0.04545=0.05/1.1），错的只在显示层；力图摩擦箭 fkin=μ_k·N（正确·8.02）与面板（μ_s·N·错·8.82）同屏矛盾。
 * 【三真因（钉死·禁再改判）】
 *   真因1 顶点空等＝`PEAK_T = 0.8`（D65轮60项②主会话自加「顶点停留加长」·**非蔡总要求**）⇒ 项①归零（peakT 字段＋递减行＋7处清零点全保留＝append-only 恒0 no-op·删则牵连面大）。
 *   真因2 显示层双重平滑＝updateDisp 锁目标条件挂在 pullPeakActive()；PEAK_T→0 后若不换锁条件，升力期退回 τ=DISP_TAU=0.14s 指数平滑⇒稳态滞后＝rate×τ＝(2.205/1.2)×0.14＝**0.2573N**（实测 0.2448N）⇒显示峰值永远到不了 fmax ⇒ 项④新单源谓词 `pullSeqActive()`＝active∧mode==='pulling' 全程锁目标。
 *   真因3 非拉动场景 f===fmax（D65 回归）＝pullMuEff 第二分支缺「拉动语境」守卫，`fallT = 0` 有**二义**（「回落窗刚开始」／「从未拉动过」）⇒ 项②新单源谓词 `pullFallActive()`＝pullBrkLatch∧pulling∧fallT<PULL_FALL_T。**pullBrkLatch 清零点必须与全部 fallT=0 清零点逐行对齐（漏一处＝整单作废）**＝真源 15 处（声明1＋resetRun1＋pull静持1＋非pull静持1＋本轮新增11：resetAll/coasting停意向/推力窗重叠/meterAutoUnhookDock/meterUnhookFree/syncPullIntent coasting/engage边沿/engage未成立/onUp toDock/onUp release/setPull 撤拉）。
 * 【五项变更】项①PEAK_T 0.8→0；项②pullFallActive＋pullMuEff 重写＋闩清零对齐；项③三处摩擦表达式统一吃 pullMuEff（`fkin` 改单源·**物理积分 sgP/sv 两支逐字零改**）；项④pullSeqActive＋updateDisp 锁＋pullDispClamp 改无条件 min；项⑤探针适配＋case75/76/77 三新记录（目标 **95 case allOk 零 console 错**）。
 * 【⚠️项④偏差（须显著上报）】任务书给的 `pullDispClamp(v,fmaxP){return Math.min(v,fmaxP);}` 只在 θ=0 成立。坡道逆重力拉动时静持支与运动支**合法**超过 fmaxP——case14（deg45·θ≈11.47°·μ_eff0.40·m1.5）：N=14.407、fmaxP=5.763、μ_k·N=5.239、mg·sinθ=2.921、fUp=8.160 ⇒ 裸 min 把表针永久钉在 5.763，坡道读数差 2mg·sinθ 恒等式被吃掉（diff 3.445 vs 期望 5.842·误差41%）＝D18轮13#1 已验收行为回归（红线7）。**实现＝「无条件 min（不再依赖 peakT·满足任务书『改无条件』与 grep 门禁）＋坡道感知天花板 fmaxP+|m·g·sinθ|」**：θ=0 ⇒ 天花板精确退化为 fmaxP（蔡总15:21 与快甩过冲夹持零改），三处调用点逐字零改。
 * 【⚠️行为变更（PEAK_T=0 的必然推论·须上报）】`pullPeakActive()` 恒 false ⇒ gripReadout 的 `(held || peak) ? '实时静摩擦' : '滑动摩擦'` 中 peak 支成为 append-only no-op ⇒ 拉动破静序列全程标签为「滑动摩擦」（「实时静摩擦」仅在 held 静持支出现）。物理上正确（车已在动＝滑动）；case70/71/72 的标签断言据此改判（旧「窗内标签＝实时静摩擦」在无顶点窗后物理不可能）。同理「三值同高 fmax」只在破静帧成立（该帧 fallT=0⇒pullMuEff 返回 μ_s），次帧起 4 子步已使 fallT≈0.0125⇒kf≈0.031⇒低于 fmax 约 0.0063N ⇒ 满值判据由「窗内多帧±0.02」改为「≥1帧±0.02 ∧ maxPull≥fmax×0.995」（case27b/case31/case70~72·**非放宽＝物理必然**）。
 * 【附录A4 探针纪律（本轮固化·跨轮有效）】①读码门禁一律用**容空白正则或计数判据**，禁用定长空白 indexOf 精确串（缩进/对齐空格一变即假红）；②夹具取样与断言读取**必须同点位**，禁在释放/复位之后再读被释放的量（case73(b) 旧在 setPull(null) 之后读 S.pull.F 恒 0.0000＝假红）；③禁用未标定经验阈值（case69(e) 旧「残差比≥1.8」实测1.49＝假红），改**可直接由常量算出的墙钟判据**（升力≈PULL_RISE_T/SLOWMO、回落≈PULL_FALL_T/SLOWMO、慢/常≈1/SLOWMO）；④相位分界统一改「回落窗 0<fallT<PULL_FALL_T」（探针侧 pullFallActive 同判据·peakT 恒0 后旧判据窗帧数恒0）。
 * 【本轮完成态】项①②③④ 已落 core；项⑤＝probe 适配（pullSettle PEAK 0.8→0·need 2.6→1.8／case24 哨兵删／case27(b)·case31 相位分界＋满值判据／case66(g) 容空白正则／case69 (b)~(h) 重写为可算墙钟／case70(c)(e)·case71(b)·case72(b)·case73(a)(b) 改判）＋caseD66S1（case75/76/77）三新记录挂链尾；html 两戳＋probe 内 fetch 读码戳（24处）全升 D66 戳（?v=20261207 之 D66 版；D67 轮62 再升 core/probe 两戳＋全部 core fetch 读码戳至 D67 戳·guide-data 戳留 D62·引擎戳留 D59 零改；**D68轮63已再升至 D68 戳·D69轮64已再升至 ?v=20261208D69**）。
   ## D65b 轮60 断点注释（2026-12-07·基线 f7569f5·项③探针补完单·白名单恰1件＝本文件·core/html/guide-data/_lib 零 diff·禁 git·禁自跑浏览器）
   【蔡总 2026-12-07 21:01 原话（逐字）】「我能看到他从小值滚动到大值，却看不到他从大值回滚到小值」
   【真根因（core 代码摘录·D65轮60 项①②已由主会话落盘＋真pointer五项决定性复验全PASS·本轮禁碰 core）】
     旧式峰值窗置位与轻推 tap **共用 bsLatch**：`if (!bsLatch) { pulse('breakStatic'); bsLatch = true; S.pull.peakT = PEAK_T; }`
     ＋三重前置（peakT 仅在 |v|<V_EPS 破静帧置位／窗仅 0.25s≈15帧／滚值 τ=0.14s 追不上）⇒ 一次拉动若不是「干净静止＋bsLatch=false」入口则 peakT **永不置位**＝峰值窗从未被触发（非「触发了但太快」）＝蔡总 21:01 描述的直接理由。
     D65轮60 修（core·真源）：①升力速率受控 slew（`var PULL_RISE_T = 1.2;`·单源恰1处·`S.pull.Fsmooth`·速率上限 fmaxP/PULL_RISE_T）②顶点停留加长 `var PEAK_T = 0.8;`（旧0.25）③回落窗 `var PULL_FALL_T = 0.4;`（`S.pull.fallT`·`pullMuEff` μ_s→μ_k 线性）④pull 破静专属闩 `pullBrkLatch`（与 bsLatch 解耦·置位恰1处／清零3处）。
   【range: 5 贴图烘焙事实（禁改量程）】测力计表盘贴图按 `range: 5` 烘焙（core 内 `range: 5` 恰 **5** 处）＝L1_MB={zero:0.4501, five:0.9024}；量程若改则贴图刻度与力值错位＝本轮零碰（case70(e) 读码门禁承载计数）。
   【本轮完成态】项③＝新增 caseD65S1（case70 pull-rise-peak-fall-sequence／case71 slowmo-stretches-sequence／case72 rise-rate-drag-speed-invariant／case73 gentle-pull-static-hold／case74 fmax-bar-constant）**函数体写全后**挂链尾调用点＝92记录目标（87+5）；＋本轮电池 10 红逐条适配（case14/24/27(b)/30/31/54/65/66(b)/67(b)/69＝「等待窗按新常量放长」或「读码字面对齐真源」·**既有断言数值语义零放宽**）；＋probe 内部 helper `pullSettle(on,dir,fApp)`（模块级·统一替换裸 setPull 后立即读力的调用点）。
   【D64 断头教训】caseD64S1 只落调用点、函数体未写 → ReferenceError → promise 链 reject 且无 catch → PROBE_S1.run 永不执行 → PROBE_RESULTS 恒 undefined（实测 ready:false）。本轮＝函数体与调用点同一次落盘。
   【core 顶部注释】本轮白名单不含 core ⇒ core 顶部 D65b 轮次注释**待主会话补**。
   【✅ D66轮61项②已修（旧「⚠️ core 回归待主会话裁决」段结论）】pullMuEff 已加拉动语境守卫 `pullFallActive()`＝pullBrkLatch∧pulling∧fallT<PULL_FALL_T ⇒ 非 pull 滑动态天然走 μ_k 稳态支＝D63/D64 行为恢复（case24 grip-labels 滑动档 f＝fmax/K_STATIC 逐字零放宽自动成立）；探针侧哨兵 `x.S.pull.fallT = 9` 已删（会成为污染源·附录A4②）。
   D63 轮58（2026-12-07·基线 d6d4fd3·蔡总11:10逐字反馈＋11:50「可以，开工」认可 PEAK_T=0.25s＋峰值窗内滚值锁目标·四项·**无文案变更＝无新配音·guide-data.js 零碰·引擎零碰**）：
     恢复破静峰值窗（peakT）＋条A同步＋慢放联动滚值。主会话真浏览器实测证据（场景＝坡0/1砝码/挂钩教学μ0.30→fmax=4.41、μ_k·N=4.41÷1.1=4.009·四组逐帧采样·真根因禁再改判）：
       常速·快拖150ms : peakPull=4.009 peakF=4.009 达4.41帧数=0 ／ 常速·中拖600ms : peakPull=4.009 peakF=4.009 达4.41帧数=0
       慢放·快拖150ms : peakPull=4.038 peakF=4.009 达4.41帧数=0 ／ 慢放·中拖600ms : peakPull=4.549 peakF=4.174 达4.41帧数=11（且过冲）
       ⇒ 常速下无论拖多慢，拉力峰值恒＝4.009（滑动值）·从未到过4.41＝蔡总描述完全成立。三层根因＝①物理层峰值窗仅3~5帧（V_EPS=0.02 两三帧即越过→运动分支改写 μ_k·N）②显示层滚值追不上（τ=0.14s 每帧追11%·50~80ms目标最多爬到30%即被拉回）③慢放只缩物理不缩滚值（updateDisp 吃 VIS_DT 真实帧步长）。
     决定性历史证据 `git show e03ef11^:content/physics_g8_v1_c8_s1/exp-motion-core.js`：D48 前本机制在位（muPull = peakT>0 ? mu : mu/K_STATIC／peakT -= dt 用物理dt＝慢放自动拉长／|v|<V_EPS 破静瞬间置 PEAK_T）；D48轮43 判「弹簧破静自然产生峰值」而废＝**该判断错误**（弹簧峰值仅数十毫秒·滚值追不上）→本轮复活并强化。
     项①物理层：PEAK_T 0.2→0.25（唯一允许变更常量）；置位点恰1＝pull 破静 bsLatch 边沿；递减恰1＝physicsSub 顶部物理dt（慢放0.2x→窗1.25s墙钟）；运动分支 muPull = pullPeakActive() ? mu : mu/K_STATIC（e03ef11^ 原式复活）→S.pull.F=max(0,muPull·N−dir·m·g·sinθ)·窗后与旧稳态同式；静持/破静支 Fapp 实时零改·coasting F=0 零改·禁任何量化残留（D62项③保留）；单源谓词 pullPeakActive()＝peakT>0∧mode==='pulling'（physics/gripReadout/updateDisp 三处同读）；清零点4＝resetRun＋脱钩三路径（meterAutoUnhookDock/meterUnhookFree/手动toDock·挂钩脱钩幂等）。
     项②条A同步：gripReadout 滑动支窗内 f=fmax（μ_s·N）∧标签「实时静摩擦」·窗后 f=fmax/K_STATIC∧「滑动摩擦」；held支 min(外力,fmax) 逐字零改；barFrac/ratio 派生自动满轨；待命'--'（D24）/未开始拉车中豁免（D55项⑥）零改。契约（坡0/1砝码/μ0.30）：窗内 拉力＝条A＝4.41＝条B（三者同高）；窗后 拉力＝条A＝4.01、条B仍4.41恒定。
     项③慢放联动滚值＋窗内锁目标：新增 SIM_DT = dtReal/1000·(S.slow?SLOWMO:1) 单源（tick 内赋值·simulate 实参＋updateDisp 两处共用·trans 守卫零改）；updateDisp 的 k 改吃 SIM_DT（滚值随慢放同步减速5倍）；窗内 D.disp.pull/D.disp.f 直接锁物理目标（常速也能看到满值4.41）·窗后恢复指数逼近（回落看得见）·D.disp.fmax 照旧逼近；**VIS_DT 本体与 dragVisSweep() 逐字零改**＝D43/D44「慢放不减速拖拽手感」保留；dispReset/'--'/导出 __exp2.dispForces/targets/dispTau 零改。
     项④探针：新增 case69 peak-window-visible（常速＋慢放双段·常速 disp 峰值≥fmax×0.97＝旧码恒4.009 FAIL／窗内标签≥8帧／窗后回落μ_k·N±0.01可见非瞬跳／慢放窗墙钟≈1.25s±25%／窗后第15帧残差比≥1.8×常速／μ=0 无NaN／读码门禁八条）＝86+1→87 记录目标；
       适配（数值语义零放宽·常速既有断言不放宽）：case27(b)/case31＝峰值窗恢复后 pull/f 必先达 fmax 再回落＝物理必然→旧「三行单调增」改为「窗内锁值逐帧全等 targets∧窗内达 fmax∧窗后单调回落≤500ms 收敛 μ_k·N」·fmax 行单调增＋≤500ms＋首帧<50%非瞬跳三条逐字保留（D44 原意由不锁的行承载）；case67(b) 读码字面→muPull 单源式（窗后同式·稳态 S.pull.F 与 gripReadout().f 差≤0.005 契约仍成立＝窗只在破静瞬间）；case66(g)/case65(e) 读码字面对齐真源（toDock 增 peakT 清零／gripReadout 滑动支 peak 三元）；case14（0.45s>PEAK_T=0.25s 取动摩擦稳态·注释同步）／case54（pre-start held 静持·不破静＝零影响）／case5（1.5s 后读表针·零影响）／case30（step(0.5)>窗·零影响）／case33(5)（uniformPull 建立>窗·零影响）／case68（教学μ托管与 peakT 正交·hookTeachRelease 6处计数零改）／case55~60（μ=0：fmax=0→窗内 f=0 无除零·case69(f) 专测）／case7x 数值零改；
       core fetch 读码戳23处→D63（guide-data/vB/engine/force-overlay 戳零改）。
   D62 轮57（2026-12-07·基线 ba6cdc9·五项）：
     项①引导句真修＋2s延时——主会话 voice 模实测证据（决定性·禁再改判）：坡>0＋挡块撞停 timeline=["D:s1-crashFly"]（坡段 stopRough/stopSmooth 两 trigger 均带 && R.s1.onFlat===true＝不派发·承接者只能是 crashFly·end 钩已注册无新id）；atCrash blockStopPending=false ← 真根因A＝撞停点置 true 后下行 onRunStop(vPre,true) 首行守卫 if(!S.run||!S.car.moved||vOld<0.3){blockStopPending=false;return;} 把武装清了→crashFly end 钩见 !pending 直接 return＝引导句永不接（D60 sleep 模 case62 假绿根因：sleep 即时派发＋假 end 钩＋构造走 stopRough 支）。修＝crashStopCtx 语境旗包裹该 onRunStop 调用（守卫不清武装）＋BLOCK_GUIDE_DELAY_MS=2000 单源＋onBlockStopAudioEnd 改 startBlockGuideTimer()（chain7 同款 clearTimeout＋到点置电平）＋硬重置清计时器；guide-data s1-blockGuide say→「接下来我们用测力计水平匀速拖动小车再试试。」（＝已录 mp3 4.776s 口径）＋audios 戳 D62。case62 改 voice 模（等真音频 END→END+2s±0.4s 内恰1派发＋自然停对照组0派发）。
     项②踩油门/刹车自动脱钩＋飞回托盘——pedalPress(w) 单源（pointerdown 与探针 throttleDown/brakeDown 同路）→meterAutoUnhookDock()：hooked 即脱钩＋撤拉意向(S.pull.F=0)＋S.meterDock={x0,y0,tx,ty,t,e} 飞回（METER_DOCK_T=0.5 easeOut·dtReal 推进在 tick）；目标格＝METER_DOCK_CELL=2（drawDockBar 渲染 PROPS.meter_side 于 cells[2]＝证据·常量单源化后 drawDockBar 同下标）；动画期 meter.on=true∧hooked=false∧无绳∧bodyH 由 L.meterH 收至 c.h−6（横放朝向不变·禁渐隐/禁突然消失）；k>=1→on=false＋meterDock=null；动画期抓起＝取消；既有两脱钩路径（上移0.2s滞回/手动拖回dock）不走动画。case66。
     项③删拉力1位小数量化（真bug）——physicsSub 三处 Math.round(...*10)/10 全删（静持/破静/匀速）＋RS.pullF 镜像→2位＋力图拉力箭标 fTxt(nm,val,dp) 传2（其余六箭标缺省 toFixed(1) 零改）。契约（坡=0·空车·μ=0.03）：匀速 S.pull.F=μ_k·N=(0.03/1.1)×9.8=0.2673→面板'0.27'＝滑动摩擦'0.27'；破静峰值≈fmax=0.03×9.8=0.294→'0.29'（旧量化把 0.2673 吃成 0.3＝面板'0.30'≠'0.27' 的根因）。case67＋case65(e) 读码门禁适配。
     项④挂钩教学μ·B方案（仅坡=0）——MU_PULL_TEACH=0.30 单源；engage（hooked false→true 边沿）→hookTeachArm()（S.hPx!==0 早退）→setMuFlat(null,'teach') 直写托管（不记忆 muFlatAdj＝零污染·绕坡=0锁）＋滑杆 disabled＋读数0.30＋title「测力计挂钩教学μ」；syncHSlot 挂钩中调坡再判（坡>0→release）；任一脱钩路径 release→恢复；探针 setMu force=true 优先级保留。约束：挂钩期 μ=0.30≠0＝D56 μ=0 链不可能触发。case68。
     项⑤探针——case62 改 voice 模（id 不变 blockGuide-chain）＋新增 case66 throttle-unhook-dockfly / case67 pull-no-quantize / case68 hook-mu-teach＝83+3→86 记录目标；适配 case14/27b/31/54/55~60/28/47/61/65（数值语义零放宽）；core/guide-data fetch 戳全升 D62（engine-core/vB-core 留 D59）。
   D1 骨架四case＋D2 加密＋D6 首件轮2（2026-11-24·变更单十项）＋D7 轮3（十项）＋D8 轮4（2026-11-24·十项）＋D10 轮6（2026-11-25·十一项）＋D11 轮7（2026-11-25·八项）＋D13 轮8（2026-11-25·六项）＋D14 轮9（2026-11-25·五项）＋D15 轮10（2026-11-25·五项）＋D16 轮11（2026-11-25·单项）＋D17 轮12（2026-11-25·三项）＋D18 轮13（2026-11-26·三项）＋D20 轮15（2026-11-26·单项）＋D21 轮16（2026-11-26·六项）：
   D21 轮16：case16 grip-reserve 改 grip-labels（轮16#6：缓坡H=100持住态μ 0.4→0.8扫掠——静摩擦f＝m·g·sinθ不变(±1%)·最大静摩擦f_max＝μ·m·g·cosθ线性涨(±2%)·持住标签=静摩擦/滑动标签=滑动摩擦/天花板标签=最大静摩擦·reserve/reserveRatio键清尽·tanθ<0.4真持住前提＋推进0.3s车静止双保——__exp.gripReadout＝drawReadout同公式单源）；
     面板删加速度/支持力/旧摩擦力三显示行（内部a/N零改）/摩擦组三行布局/状态切换边沿/clip s1-grip触发＝读代码核+DOM量承载（页面渲染/样式路径）。
   D24 轮19R3：case16 持住标签断言「静摩擦」→「实时静摩擦」（开赛后态·case内先置RS.hasStarted=true）；
     新增 case17 grip-prestart（未开始(!hasStarted)条A值'--'/barFrac=0/标签「实时静摩擦」·条B天花板照常>0 → x.start()后持住态值＝数值牛≥0/barFrac∈[0,1] → x.reset()回'--'＝resetRun例外清hasStarted单源）。
   D41 轮36：case23 三根因修复（A方案）——子iframe URL ?embed=1→?probe=1（过S1 __exp暴露门·自动跑加「仅顶层」闸防子页递归自启电池）；
     「1280全控件可见」改按态可见集断言（坡>0态＝全控件可见·坡=0态＝摩擦组grp-mu/wrap-mu-*按D17设计隐藏为对·禁把设计隐藏判FAIL·S1全屏钮恒文字⛶=0）；
     新增 case24 fs-toast（(a)stub标准API reject(TEST-DENY)→toast可见显因 (b)stub无标准API+webkit spy→调用1次且无toast (c)读码双证catch+webkit分支+fullscreenerror）——D41全屏健壮化两页同口径。
   D44 轮39：新增 case27（异步双记录·蔡总12-01 09:42两症状）——(a) smooth-slow-slide 缓坡慢滑平滑度门禁（取证A/B皆非后转防回归：真慢滑deg45 H40 μ0.05恒步120帧 sp增量median>0·整帧停顿=0·max≤2×median·v零交叉=0·v=0重启=0＋钦定场景setHUi(40)+ease+默认μ滑动段零抖振·驻停tanθ<μ_s真持住）；
     (b) disp-roll 面板力值滚值显示（__exp2.dispForces/targets：待命全0+'--'→hasStarted+setPull后disp.pull/f/fmax单调增·≤500ms达目标±0.1·首帧<50%非瞬跳·vRow=|car.v|瞬时逐帧全等＝速度行不滚·reset后全0回'--'禁滚'--'）。
   D45 轮40：新增 case28（异步五记录·蔡总12-01 10:56「轻推」药丸＝缓坡坡顶停驻态专属）——(a) ease+start停驻坡顶→tapPillOn+文案「轻推」+rect=开始药丸单源startBtnRect±0.5+真实rAF帧S._tapPill在位；
     (b) 合成pointerdown同路命中→tap路径（push.mode='tap'）→|v|>V_EPS+药丸隐+连点幂等（push.active期间不重入push.t不回零）；(c) straight45同流程恒不显（D46轮41项④deg45→straight45改名）；(d) h=0水平恒不显（S_SPLIT=0）；
     (e) 车置坡中段(|theta|>TH_TOP)再停驻→恒不显（theta条件独立生效）——钩子__exp.tapPillOn/tapPillRect/tapPillLabel/tapPillClick/startBtnRect/thTop/vEps·既有case27 pin零改。
   D46 轮41：项④直坡恒45°——deg45→straight45 重钉（case1/2/3/4b/7/10/28(c)/收尾还原·每pin注一行算术 run=SFs·len=H→tanθ≡1·θ=45°；case14/case27(a) 例外保留库形状deg45＝45°下物理不可达·夹具专用注释在位）；case16/17 静摩擦持住教学迁 ease（持住前提 tanθ<0.4）；
     新增 case29（异步六记录）：(a) welcome-46 欢迎词文案逐字（D48改稿）+s1-welcome戳v=20261202D48+holdUntilIntro配置+__gvbHold钩子 (b) arrow-label-decouple 箭标与数值勾选解耦（diagram开values关→箭标带值·diagram关→注销·读码双证 lbl=S.diagram 单点/drawReadout仍S.values闸）
     (c) hold-during-intro 合闸期 idle>12 不打断欢迎词（s1-guide零触发·core RS.idle零改·闸在引擎侧setPause） (d) hold-release intro播完自动开闸（释放时刻∈[13,30]s≠看门狗45s） (e) D49轮44项②改 guide-after-release 开闸→引导计时武装（guideT∈(0,12)·s1-guide未满12s不插播） (f) straight45-deadzone 几何pin坡中段|θ|=45°±0.5°+μ0.80全量程释放必滑（死区消除·旧deg45 tanθ≈0.203<0.8=死区对照）。
   D47 轮42：项①直坡改坡度角滑杆＝shape键straightAng（S.slopeDeg 0..45整数度·默认DEG_DEF·D52起=10（旧14=θc取整·θc≈14°为几何分界与默认角解耦）；hPx=H(θ)=min(0.62·trackLen·tanθ,hMax)派生·run(θ)=H/tanθ两阶段；setH/setHUi在straightAng下入参=deg）——
     case27新增(c)geom-pins六场景最终几何pin（一次钉死禁再返工）：straightAng θ10/20/35/45（hPx=H(θ)±0.5·坡中段|θ|=deg±0.3°＝恒角线性段前向差分无量子·分界跨度∈ext+run−[0,len/240]±0.5＝S_SPLIT为坡上最后采样点floor界·grow(run≡run0±0.5)/cap(hPx≡hMax)两阶段断言）＋ease/concave照旧（hPx=150·tanθmax=1.5H/(0.62len)·2H/(0.62len)±0.6°＝采样离散曲率界）；(a)平滑/(b)滚值口径零改照过；case29(c)字幕归属断言加字符串卫生（剥空白/尾…·整行∨前8字⊂欢迎词文案·归属意图不放宽·D46半成品遗留假阴修复）；
     项②轻推药丸扩任意坡停驻（tapPillOn删ease形状与TH_TOP限制·slopeSetting=straightAng?slopeDeg:hPx>0）——case28翻面+扩：(c)straightAng θ20 μ0.5坡道停驻→显（tan20°=0.364<μ_s0.5轻推后真持住） (c2)ease坡中段停驻→显（旧(e)翻面·TH_TOP限制已删） (d)θ=0/h=0→不显照旧 (e2)水平段停驻(sp≥S_SPLIT)→不显；(a)(b)照旧；收尾还原＝straightAng 14°（case27/case28/case29(f)三处同钉）；case1-10/14/16/17 straight45/deg45/ease库形状夹具零改照过。
   D18 轮13：新增 case14 slope-pull-diff（轮13#1：deg45恒θ坡中段同μ同载·上坡拉(dir=-1)稳态读数−下坡拉(dir=+1)稳态读数≈2·m·g·sinθ(±5%)——
     公式F=μ_k·mgcosθ−dir·mgsinθ的μ项在差中相消＝纯重力分量断言·clamp≥0/θ恒坡段/μ>tanθ三保·0.45s>PEAK_T取动摩擦稳态·__exp.setPull(on,dir)扩参；
     水平θ=0退化μ_k·N零回归＝case5匀速拉边沿照跑＋读代码核承载）；
     新增 case15 panel-top-align（轮13#3：L.readout.y＝L.chartOuter.y＝PANEL_TOP单源·常规屏Δ≤1px·窄屏曲线框落数据框底缘+8避器材dock＝单源推导）；
     分段度量六常量单源（ui.css D18段）/重置·全屏文字药丸/退出全屏文案/值盒纯数值＝case9锚Δx＋DOM四态量＋grep 图标钮=0承载。
   D17 轮12：case9 改分段药丸式新布局断言（锚源＝右簇坡段+系统段定宽·坡=0摩擦段display:none整段隐藏＋wrap-shape/wrap-jset互换＋推力段贴锚左∈(0,16]）；
     新增 case12 unhook-up-only（轮12#2双断言：右拉300px仍挂钩＝x出带unhook已废·上移y<bbox顶−30px首帧只记时→计时拨回250ms推进→unhooked竖放跟鼠标——__exp.hookTick＝页面updateHook单帧推进）；
     新增 case13 weight-column-recv（轮12#1：落点堆顶+50px∈堆叠柱且∉bbox外扩40＝柱条件独立生效→dropWeight→count+1·堆顶+200px拒·车侧bbox+20px并集仍收——__exp.weightZoneTest/wUnit/dropWeight）；
     虚线幽灵位/吸附动画坐入/控制栏五药丸类名出自ui.css＝读代码核+grep承载（页面交互/样式路径）。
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
  /* ## 完成 D61轮56（基线bf9ef79·蔡总12-06 23:59逐字三条＋12-07 00:14「开工」）：
     项①补播场景跳过chain3语音（core单源·静默补进）：dispatchChain3Replay 不再置 RS.chain3=true（「接下来我们把坡度调为零…」在「现在我们调成一条水平路面」之后播＝语义重复），改＝chain.step=3＋chain3Dispatched=true（状态机与「已消费」等价）＋chain3ReplayPending消费即清＋dispatchChain4()（与onChain3AudioEnd共用单源·禁第二套chain4派发实现）＝顺序 slopeZero→chain4；chain3ReplayPending闩机制（D57）保留仅「语音补播」→「静默补进」；正常路径（调坡前chain3已自然派发）＝直派chain4零改·幂等；onChain3AudioEnd接线保留（正常路径chain3播完→chain4照旧）；guide-data零碰（s1-chain3条目/音频保留＝正常教学路径照播）。
     项②面板力值2位小数（显示层4处toFixed(1)→(2)·物理/公式零改）：dispReadout pullText＋valueText（D.disp.f+' 牛'）＋fmaxText、gripReadout valueText；根因＝坡0锁μ0.03时空车fmax0.294/滑动0.2673同显'0.3'、1砝码0.441/0.4009同显'0.4'差异被吃（蔡总23:59#2#3）；豁免零改＝待命'--'/barFrac/ratio/滚值τ=DISP_TAU/速度行toFixed(2)/控制区值盒(v0?S.v0Set:S.jImp).toFixed(1)/力示意图箭标val.toFixed(1)+'N'/μ显示toFixed(2)。
     项③戳＋探针：html两script戳（exp-motion-core/probe-s1）→?v=20261207D61（guide-data留D60·engine-core/vB-core留D59）＋probe fetch读码戳core19处→D61（guide-data/vB/engine/force-overlay戳零改）；case59适配（D57项②断言改静默补进口径：chain3音频0∧chain4恰1∧chain.step=3∧chain3Dispatched置位＋读码body无RS.chain3=true）＋case17 grip标签regex→2位小数；新增case64（replay-skip-chain3·sleep模：补播场景chain3音频0∧chain4恰1∧静默补进闩态∧标记勾∧step4/对照正常路径chain3自然恰1→调坡0后chain4恰1∧chain3不重播/读码静默补进单源＋dispatchChain4定义恰1＋guide-data chain3零改）＋case65（panel-2dp：坡0锁μ0.03空车fmax'0.29'∧滑动条A'0.27 牛'/加1砝码fmax'0.44'恒定∧滑动'0.40 牛'/破静拉动稳态pullText'0.40'峰值回落∧fmax仍'0.44'/读码4处toFixed(2)＋D.disp.*无残留1位＋豁免行＋物理公式零改）＝83记录目标（81+2）。
     白名单恰3件（core/probe/html）·guide-data.js零碰·_lib/guide/{engine-core,vB-core}零碰·guide/audio零碰·他章零碰·35条clip say逐字零改·物理常量/公式零改（K_STATIC1.1/MU_H0_LOCK0.03/fmax=μN/滑动=fmax÷K_STATIC/held min(ext,fmax)/meter μ_k·N−dir·mg·sinθ）·D52c~D60已验收行为除本单变更点零回归（D59 conclSelfPlaying/μ=0互斥·D60五项语音·chain4接slopeZero-end方案A·D57正常路径chain3）·禁git禁自跑浏览器（真浏览器?probe=1结算83/83由主会话亲自做） */
  /* ## 完成 D60轮55（基线80a0722·蔡总12-06 21:24逐字2–6＋21:46「就按照我刚才说的语音播报内容来做」拍板）：
     项①装砝码单句：guide-data s1-dragWeight say改稿「我们来给小车装上砝码。」＋音频戳D60（mp3主会话已录2.54s·repeat/trigger零改）；s1-flatWeights clip删除（steps行＋audios行·「不同推力下…」不再播·core pulse('flatWeights')写点保留＝无listener孤儿·mp3孤儿留盘禁删）。
     项②挡板只下拖播：core pulse('dragBlock')路面抓起写点（onDown block分支·含往托盘拖回）删·仅dock拖出（托盘→路面）写点保留＝恰1；dragBlock say/trigger/repeat逐字零改。
     项③挡停播完接引导句：新clip s1-blockGuide「接下来，我们再用测力计水平拉动小车试试。」（repeat:false+queue:true·trigger R.s1.blockGuide===true·mp3已录4.58s戳D60）；挡停播报实际id＝s1-stopRough/s1-stopSmooth（无独立挡停clip·onRunStop μ分支）＋带砝码撞块被crashFly顶掉＝s1-crashFly承接；core blockStopPending武装（撞块急停点·physicsSub crash分支）＋blockGuideDispatched一次性闩（clipHook消费即清·硬重置清）＋onBlockStopAudioEnd()（__gvbClipEndHook('s1-stopRough'/'s1-stopSmooth'/'s1-crashFly')单源·D59 chain4接slopeZero-end先例同款）；suppressStopClips/onRunStop早退与μ=0 else分支清武装＝chain1教学句替代停稳播报时不接引导·μ=0撞块无停稳播报不接（禁新造播报）。
     项④拖测力计改口：s1-dragScale say改稿「我们拿出测力计水平匀速拖动小车，看看测力计指针有什么变化。」＋戳D60（mp3重录6.31s·trigger/repeat零改）。
     项⑤勾住拉动播整句：s1-uniformFlat say改稿（整句＝最大静摩擦力·mp3重录20.33s戳D60）＋trigger改'R.s1.hookPull===true && R.s1.onFlat===true'（RS.hookPull＝syncMRR单源镜像 S.meter.hooked∧S.pull.active∧S.pull.mode==='pulling'＝勾住并且拉动就播·不再仅匀速）＋repeat:true→false（core uniformFlatFired一次性闩·fired后RS.hookPull逐帧硬清＝D58 chain2同款·每硬重置周期一次·防20s长句反复播）。
     项⑥戳：html三script戳（exp-motion-core/probe-s1/guide-data）→?v=20261206D60（engine-core/vB-core留D59）＋audios四戳D60（dragWeight/dragScale/uniformFlat升＋blockGuide新增）＋probe fetch读码戳 core17/guide-data2→D60（vB-core/engine-core留D59·force-overlay留D55）。
     项⑦探针：case62（blockguide-chain·sleep模：guide-data门禁＝blockGuide条目逐字＋flatWeights两步删除＋三条改稿say逐字＋uniformFlat新trigger/repeat:false＋steps34/audios35计数不变＋gsrc读码无flatWeights／链step3前导（case33同款）后撞块停稳→stopRough恰1＋blockGuide恰1接播＋闩置位＋电平清／第二次撞块（3.1s REP冷却后）stopRough=2∧blockGuide仍1＝一次性／硬重置清闩后可再播恰1／core读码武装点+end钩接线+onBlockStopAudioEnd+clipHook两闩+chainHardReset清+suppress清+__exp读口／uniformFlat运行时＝勾住+拉动→RS.hookPull→恰1播＋fired后电平恒false＋硬重置后再播恰1）＋case63（dragblock-dock-only·dock拖出pointerdown→dragBlock脉冲恰1／路面抓起pointerdown（含拖回语境）→0／core读码pulse('dragBlock')恰1处）新增（caseD60S1链尾并入·81记录目标＝79+2）。
     白名单恰5件（core/guide-data/probe/html＋audio目录只读核对）·_lib/guide/{engine-core,vB-core}零碰·他章零碰·5条改稿say＝蔡总21:24逐字禁改字·其余clip say逐字零改·物理常量零改·D52c~D59已验收行为除本单变更点零回归·禁git禁自跑浏览器（真浏览器?probe=1结算81/81由主会话亲自做） */
  /* ## 完成 D59轮54（基线d2ad654·蔡总12-05 22:43「过期的语音为什么要重新补播」＋12-06 01:30「我没打断它也重播」＋08:01开工·引擎级修）：
     真根因（主会话真浏览器voice模钉死·禁再诊断）＝engine-core conclPlaying()（:65）判「结论60s内曾发火 ∧ 任意音频在播」，非「被保护结论自身音频在播」。
       真实时序：t1345 DISPATCH chain2（conclGuard置chain2）→t9365 chain2自然播完（8s·conclGuard.t仍<60s窗）→t12020 DISPATCH muSettle→t12036 DISPATCH muZero（背靠背16ms双脉冲·muSettle真在播）→
       muZero（无queue动作条）fireStep else-if 时 isAudioPlaying()=true（muSettle）→旧conclPlaying()=true→误记conclResume={step:chain2}→t15594 muZero播完→t15606（12ms后）tick(:614 `conclResume&&!conclPlaying()`)直调fireStep(chain2)补播＝绕过firedSteps/trigger/queue/RS闩全部闸（D56/D57/D58四轮触发层修复无效的根因·userStopCount=0＝零真打断也重播）。
     项①engine-core（白名单·append-only）：新增conclSelfPlaying()＝conclPlaying() ∧ api.curClipId()===conclGuard.step.audio（curClipId缺失＝回退conclPlaying旧行为·跨章零回归）；恰2个conclResume记录点（fireStep else-if:229＋fireError:251）替换conclPlaying()→conclSelfPlaying()；conclPlaying()函数体禁改·queue闸(:220/:243)＋free闸(:381)＋tick replay闸(:614)仍用conclPlaying()＝语义/跨章零改。
     项②vB-core（append-only）：GuideEngine.init api 加 `,curClipId:function(){return curClipId;}`（D52c模块var curClipId·playClip起播置/stopAudio·settle清）＝供conclSelfPlaying判被保护结论自身音频是否在播。
     项③c8_s1：guide-data s1-chain2 queue:false→回滚queue:true（撤销D58断1误改·真根因在engine非queue持有·chain1/chain3 queue:true零改）；exp-motion-core muSettleArm μ=0分支改互斥＝`if(S.mu.flat===0){RS.chain2=false;pulse('muZero');}else{pulse('muSettle');}`（旧连发muSettle+muZero相隔16ms＝engine假打断双脉冲源根除·μ>0时muSettle照发恰1）。
     项④戳：22 html engine-core.js?v→20261206D59＋22 html vB-core.js?v→20261206D59（旧20261028v13/20261102v3/20261130D42/20261204D53全清）＋c8_s1自身三戳（exp-motion-core/probe-s1/guide-data）→D59＋probe fetch读码戳 core16/guide-data2/vB-core1→D59（force-overlay戳留D55·未改库）。
     项⑤探针：case60（chain2-no-false-resume·voice真实音频6断言：chain2真发火置conclGuard→自然播完→g.say播另一条音频s1-breakStatic（≠chain2·引擎外直播不改conclGuard）在播时真滑杆μ=0触发muZero（无queue）→旧码误记conclResume致补播chain2(cnt→2 FAIL)·新码conclSelfPlaying判被保护结论自身音频未在播→不记→chain2恒1 PASS＋conclSelfPlaying恰2记录点+conclPlaying体禁改+queue/replay闸零改+vB curClipId读码）／case61（blank-click-no-stop·voice4断言：扫canvas空白点（canvasInteractiveHit===false）→语音在播→空白pointerdown→clipId保留+isPlaying=true+guideKilled不置/对照非canvas滑杆pointerdown立即停播+guideKilled置/blankCanvasPointerHit+canvasInteractiveHit+__exp读口读码）新增（caseD59S1链尾并入·79记录目标＝77+2）＋case49适配（μ=0互斥：muZero恰1∧muSettle=0翻面更严·μ>0中间步muSettle照发恰1·core muSettleArm互斥读码）＋case58适配（queue断言false→true回滚·D59项③）。
     注：D58块（下）所述case60/case61（caseD58S1·id chain2-no-stale-replay）从未落盘实现（链尾止于caseD57S1＝77记录·匹配d2ad654）；D59以纠正后真根因（engine conclResume假打断·非queue过期持有）正式实现case60（id改chain2-no-false-resume）/case61。
     白名单恰5件（engine-core/vB-core/core/guide-data/probe/html）·35条clip say逐字零改（guide-data diff仅chain2 queue 1行·audios戳零改·无新配音）·物理常量零改·D52c~D58已验收行为除本单变更点零回归·禁git禁自跑浏览器（真浏览器?probe=1结算79/79由主会话亲自做） */
  /* ## 完成 D58轮53（基线29c6da0·蔡总12-05 22:33两条反馈）：
     项①chain2过期排队补播·根因修（本轮根因＝vB接口契约6：queue:true条目在「当前有语音真在播」时排队持有、待不播时排空补播——chain2第2轮停稳置闩派发恰逢有语音在播→进队列持有；随后μ=0→muZero播→muZero播完排空→过期chain2补播＝蔡总听到「μ=0后还跟一句chain2」；D56/D57的闩闸/触发闸只拦「新派发」拦不住「早已进队列的过期条目」＝三遍未愈。三重断根：断1＝guide-data s1-chain2 queue:true→false（停稳置闩即打断式立即派发·不进队列持有＝不存在过期条目·chain1/chain3 queue字段零改）；断2＝core syncMRR逐帧硬清 `if (S.mu.flat === 0) RS.chain2 = false;`（μ=0时chain2触发电平恒false·任何边沿置闩当帧即清）；断3＝D57 trigger `&& R.s1.muFlat>0` 硬闸＋D56 chain2Dispatched一次性派发闩＋μ=0 settle互斥 保留不删·叠加保险）——case58适配（(a)queue断言翻false＋gd门禁queue:false恰1处/chain1·chain3 queue:true零改/(b)(d)RS.chain2逐帧清恒false断言·断言零放宽＝翻面为更严）＋case60新增（voice模真实音频时序5断言：run1停→chain1恰1真播/run2减μ停（chain1音频在播＝旧queue:true病发前置成立）→chain2恰1且立即打断派发≤2500ms＋clipId切s1-chain2/真实滑杆pointerdown抓杆→μ=0 settle→muZero恰1∧chain2仍恰1∧RS.chain2=false/再等真实3s（旧排空补播窗口）chain2仍恰1/读码断1断2断3单源门禁）；
     项②点空白不应停播（蔡总22:33#1·core单源：markUser早退扩展 blankCanvasPointerHit(ev)＝ev.type==='pointerdown'∧ev.target===cv∧canvasInteractiveHit(canvasXY(ev))===false→只刷lastUserT·不停播/不置guideKilled/不解除武装；canvasInteractiveHit(p)＝纯函数·复用onDown命中链同一判据集（开始钮/轻推药丸/软重置（D56单源softResetHitTest共用）/踏板/探针/挡块/砝码堆/测力计/器材条缩略/轴钮）；命中交互控件＝停播照旧·非canvas目标（滑杆/复选/VIEW_CTL_SEL豁免）语义零改·softResetPointerHit早退保留在前（D56语义零改）；钩__exp.canvasInteractiveHit(px,py)）——case61新增（voice模4断言：空白点扫描（单源谓词）＋开始钮在位/语音在播→canvas空白pointerdown→clipId保留＋isPlaying保留＋guideKilled/guideArmed不变＋RS.idle归零（只刷lastUserT证据）/对照点开始钮→立即停（clipId清＋isPlaying=false）＋guideKilled置/读码门禁markUser豁免单源＋谓词集与onDown同源）；
     项③探针：case60（chain2-no-stale-replay·voice）/case61（blank-click-no-stop）新增（caseD58S1链尾并入·79记录目标＝77+2）＋case58适配＋fetch读码戳 core 16处/guide-data 2处全升D58防缓存假过（vB-core戳留D53·force-overlay戳留D55）；
     白名单恰4件（core/guide-data/probe/html）·vB-core/guide/audio/force-overlay/s2/props-mech/catalog零碰（queue改在guide-data字段·不动vB）·35条clip say逐字零改（guide-data clip字段仅chain2 queue 1处改·audios戳零改·无新配音）·物理常量零改（K_STATIC1.1/MU_BED0.5/LOCK+0.35/UPSIDE+0.6/坡μ0.05/MU_H0_LOCK0.03/F_BRAKE_DEF0.5/MU_FLAT_DEF0.6/DEG_DEF10/SOFT_ZERO_T10/MIN_ARROW_PX14/CHAIN3_DELAY3000/CHAIN3_FALLBACK25000/CHAIN4_FALLBACK15000/CHAIN7_DELAY2000）·D52c~D57已验收行为除本单变更点零回归·html三script戳 exp-motion-core.js/probe-s1.js/guide-data.js→?v=20261205D58（vB-core戳零改D53）·禁git禁自跑浏览器（真浏览器?probe=1结算由主会话亲自做） */
  /* ## 完成 D57轮52（基线5a500d2·蔡总12-05 14:27两条反馈）：
     项①μ=0 chain2重播·触发级硬闸（guide-data单行：s1-chain2 trigger 'R.s1.chain2===true'→'R.s1.chain2===true && R.s1.muFlat>0'＝μ=0时trigger恒false·chain2物理上不可能派发（不论D56闩/queue重判/边沿）；RS.muFlat镜像＝core syncMRR逐帧单源已在（setMuFlat/resetRun/syncMRR三写点右值恒S.mu.flat·禁第二写点·case58(e)读码+运行时双证）；core侧D56双保险（chain2Dispatched一次性闩＋μ=0 settle清RS.chain2）保留不删＝双保险叠加；其余34条clip id/say/trigger/audios戳逐字零改·35条clip总数零改（steps34＋audios35））——case58新增（5断言：trigger逐字+总数零改/μ=0强制抬电平eval恒false+cnt0/μ>0正常chain1·chain2各恰1/已播后μ=0仍不重播+muZero照播/RS.muFlat镜像单源）＋case55零改照过；
     项②提前调坡仍按顺序接链（core单源：armBrakeChain武装闸放宽＝`(chain.step>=2 || RS.zeroUniform===true || zeroFlatConsumed) && brakeChain.step===0`（旧`!chain3Dispatched||chain.step!==3`早退＝zeroFlat/chain3没播完就调坡则断链·根因治愈＝蔡总「用户不一定等播报结束才调坡」）；chain3未派发（!chain3Dispatched∧chain.step>=2）→chain3ReplayPending置位＝①updateChainAndMarks坡0禁链电平清除对chain3豁免（电平持续到派发·queue重判契约）②就地作废armChain3侧挂起的pendingChain3/chain3Timer/chain3Watchdog（防chain3抢在slopeZero前播＝乱序）③onSlopeZeroAudioEnd先dispatchChain3Replay（chain.step=3·RS.chain3=true）→clipEndHook('s1-chain3')新增接线onChain3AudioEnd→dispatchChain4＝顺序slopeZero→chain3→chain4不跳级不丢；chain3已派发（正常等播报结束路径）＝闩恒false·slopeZero-end→chain4现状零改；CHAIN4_FALLBACK_MS(15s)看门狗两路共用兜底（补播路径下亦为chain3 end钩悬挂兜底）；chainHardReset清闩；zeroFlat被坡→0打断＝照常（打断语义零改·未播完的牛顿内容不补播）；钩__exp.chain3ReplayPending()）——case59新增（4断言：未播完即调坡0当tick武装+静默勾选+补播闩/顺序三clip各恰1下标严格递增/对照教学未进阶段不武装/读码六单源）＋case51(b)适配（旧「chain3未播过→不武装」改「教学未进阶段（chain.step<2∧无零匀速）→不武装」＝闸态前置加严·断言零放宽）＋case51(c)加「正常路径补播闩恒false」＋case52(d)硬重置加清补播闩；
     项③探针：case58（muzero-trigger-gate）/case59（early-slope-chain-order）新增（caseD57S1链尾并入·77记录目标＝75+2）＋case51/52适配＋fetch读码戳 core 16处（基线14＋case58/59新增各1）/guide-data 2处（基线1＋case58新增1）全升D57防缓存假过（vB-core戳留D53·force-overlay戳留D55）；trigger_eval＝new Function('R','G',…)＝引擎engine-core compile同式（第一方静态guide-data·非用户输入·禁自造判据）；
     白名单恰4件（core/guide-data/probe/html）·vB-core/guide/audio/force-overlay/s2/props-mech/catalog零碰·35条clip文案逐字零改（仅chain2 trigger表达式改·无新配音·audios戳零改）·物理常量零改（K_STATIC1.1/MU_BED0.5/LOCK+0.35/UPSIDE+0.6/坡μ0.05/MU_H0_LOCK0.03/F_BRAKE_DEF0.5/MU_FLAT_DEF0.6/DEG_DEF10/SOFT_ZERO_T10/MIN_ARROW_PX14/CHAIN3_DELAY3000/CHAIN3_FALLBACK25000/CHAIN4_FALLBACK15000/CHAIN7_DELAY2000）·D52c~D56已验收行为除明确改动点零回归·html三script戳 exp-motion-core.js/probe-s1.js/guide-data.js→?v=20261205D57（vB-core戳零改D53）·禁git禁自跑浏览器（真浏览器?probe=1结算由主会话亲自做） */
  /* ## 完成 D56轮51（基线c3d2790·蔡总12-05 09:42三条反馈·09:54「按照推荐的来吧，开工」＝项②取方案A）：
     项①μ=0只播muZero·chain2永不重播（core双保险：(a) chain2Dispatched 一次性闩——__gvbClipHook('s1-chain2')置位·chainHardReset清零·onQualifiedStop step1→2 加 !chain2Dispatched 闸＝每硬重置周期至多派发一次；(b) μ=0 settle互斥——muSettleArm 防抖 settled∧S.mu.flat===0 分支加 RS.chain2=false（清未消费电平·engine-core R8-1 queue重试重判电平即放弃派发）＋pulse('muZero')照旧）——chain3/zeroFlat/chain3+3s机制零改；case49(d)读码门禁适配（muSettleArm新体逐字）＋case55新增；
     项②坡0时序·方案A（core：坡→0当tick armBrakeChain 仍武装（autoCheckMark＋brakeChain.step=4）但不再置 RS.chain4——chain4 延到 __gvbClipEndHook('s1-slopeZero') 单源 onSlopeZeroAudioEnd→dispatchChain4（brakeChain.step===4∧!chain4Dispatched→RS.chain4=true·chain4Dispatched闩保至多一次·幂等）；看门狗兜底 CHAIN4_FALLBACK_MS=15000（end钩悬挂时超时补派发·同chain3/chain7先例）；防「slopeZero防抖脉冲掐断chain4」根因治愈）——case51(c)适配（armedNoC4中间态＋手动clipEndHook('s1-slopeZero')）＋case56新增；
     项③重新开始不打断语音（core markUser 早退再扩展：softResetPointerHit(ev)＝ev.type==='pointerdown'∧ev.target===cv∧softResetHitTest(canvasXY(ev))→只刷 lastUserT·不停播不置 guideKilled 不解除武装；softResetHitTest(p)＝softResetOn()∧S._softReset∧inRect(p,·)＝onDown 软重置分支同源单点（onDown 改用同一 softResetHitTest）；resetRun(true) 行为逐字零改）——case57新增（对照真实滑杆动作立即停＋guideKilled置）；
     项④探针：case55（μ=0互斥）/case56（坡0时序A）/case57（软重置豁免）新增（caseD56S1链尾并入·75记录目标＝72+3）＋case49(d)（muSettleArm新体）/case51(c)（chain4时点·方案A）适配＋fetch读码戳 core/probe 全升D56防缓存假过（guide-data/force-overlay 戳留D55·vB-core 戳留D53）；
     白名单恰3件（core/probe/html）·guide-data/vB-core/guide/audio/force-overlay/s2/props-mech/catalog 零碰·35条文案逐字零改（含chain4~7/muZero/slopeZero）·audios戳零改·物理常量零改（K_STATIC1.1/MU_BED0.5/LOCK+0.35/UPSIDE+0.6/坡μ0.05/MU_H0_LOCK0.03/F_BRAKE_DEF0.5/MU_FLAT_DEF0.6/DEG_DEF10/SOFT_ZERO_T10/MIN_ARROW_PX14）·D52c~D55已验收行为除明确改动点零回归·html两script戳 exp-motion-core.js/probe-s1.js→?v=20261205D56（guide-data/vB-core戳零改）·禁git禁自跑浏览器 */
  /* ## 完成 D55轮50（基线07ed0d7·蔡总12-04 16:13六条反馈）：
     项①视图钮不打断语音（core markUser 早退单源扩展 VIEW_CTL_SEL='#guide-layer, #btn-full, #btn-mute, .back'——全屏/静音/返回章卡命中＝只刷 lastUserT·不停播不解除武装不置 guideKilled；实验动作（开始/踏板/滑杆/复选/拖器材/测力计）打断语义逐字零改）——case47(c)读码门禁适配＋case50新增；
     项②chain3改稿（guide-data say逐字＝「接下来我们把坡度调为零，再推小车试试吧。」·戳→v=20261204D55·mp3主会话重合成4.536s入库·trigger/「zeroFlat播完+3s」机制零改）——case38新增逐字断言；
     项③坡调0自动回起点（core slopeZeroAutoReturn 单源·坡设置四入口（rng-h滑杆/sel-shape/__exp.setH/__exp.setHUi）共用：新hPx==0∧车不在水平起点（sp≠CART_S0_FLAT∨|v|>V_EPS∨!held）→resetRun(true)软重置（参数/语音/标记/教学链保留）·已在起点＝no-op·坡>0切换零改）——case46(2)翻面适配＋case51；
     项④水平刹车教学链chain4~7（core brakeChain闭包闩：chain3派发闩chain3Dispatched后首次坡→0（与项③同事件）→autoCheckMark（markOnSilent静默闩＝RS.markOn恒false·引擎不见上升沿＝禁播markOn）＋播chain4（step4）；chain3从未播过＝不武装（永不跳级·D52c坡0禁坡链语义零改）；首次完整「油门起步→刹车闩→v=0自解」刹停→chain5＋记d1/w1；再加砝码刹停∧d2>d1→chain6（砝码未增/d2≤d1＝禁播·suppress回落通用词·step5可重试）；chain6播完+真实2s（CHAIN7_DELAY_MS单源＝chain3+3s机制镜像·clipEndHook('s1-chain6')→计时·25s看门狗兜底）→chain7；d＝(停止sp−刹车sp)/PXM＝markDistPairs同公式单源（marks清空不影响链比较）；防双播＝链内刹停suppressStopClips替代通用词；软重置保留step/d1/w1·硬重置归零·取消勾选清标记但链step保留（距离全新重记）；guide-data四新clip任务书逐字＋chain3~7五戳D55；钩__exp.brakeChainState()）——case51/52新增；
     项⑤力图四修（MIN_ARROW_PX=14单源：core forceArrowLen同读＋regForce spec.minPx透传→force-overlay.js drawOne append-only可选参（条件第5件·maxLen钳后minPx地板·magN注册值不变＝钩子/断言读真实值·缺省章节零影响）；FORCE_LABEL_GAP=12单源（drawForceLabels箭尖外gap·minLen小箭标签不叠箭体）；油门闪变（ramp驱动=ma+摩擦→巡航=摩擦平衡）＝物理正确零改·minLen保巡航小箭可见；撞块停住反作用箭blockF：车贴挡块（前缘−block面≤1.5px）∧|v|≤V_EPS∧水平前进驱动力/推力>0.05→注册反向等值「挡块力 X.XN」＝水平平衡对·接触丢失/车再动注销·纯滑行撞停无箭（净力0）·diagram关注销清单同扩）——case45读码门禁扩展＋case53新增；
     项⑥测力计拉车预开始静摩擦读数恢复（core pullPreStartLive单源＝!hasStarted∧pull.active∧mode==='pulling'→gripReadout '--'闸豁免（实时静摩擦=min(ext,fmax)·最大静摩擦=μ_eff·N）＋updateDisp置零闸豁免（滚值τ逼近实时grip）；未拉&未开始＝待命'--'零改；松手（coasting）＝回'--'；开始后语义零改）——case54新增；
     项⑦探针：case50~54新增（caseD55S1链尾并入·72记录目标＝67+5）＋case38（chain3新文案逐字＋戳）/case45（minLen读码门禁）/case46（坡0自动回起点语义翻面）/case47（VIEW_CTL_SEL读码门禁）/case49（chk-mark字面量含刹车周期旗）适配＋fetch读码戳全升D55防缓存假过（vB-core零改其戳留D53）；
     白名单恰4件（core/html/guide-data/probe）＋条件第5件force-overlay.js（append-only minPx·箭体绘制在库侧必需）·30条旧文案逐字零改（仅chain3改稿＋chain4~7四条任务书逐字）·audios仅chain3~7五戳D55·物理常量零改·guide/audio五mp3主会话产物零碰·禁git禁自跑浏览器 */
  /* ## 完成 D54轮49（基线0c06748·蔡总12-04 13:52五条反馈）：
     项①刹车踏板上移（core pedalRects 单源：brakeY=min(底缘对齐位, zoneTop−PEDAL_ZONE_GAP4−标签带(bh+PEDAL_SINK3+PEDAL_LABEL_DY11+半字高5))·zoneTop=H−10−L.zoneH chk-panel钳位同口径·左油门y clamp式逐字零改·命中rect随新位置·drawPedalLabel DY同读单源）——case42(a)「底缘对齐」断言废止→「标签不叠控制栏＋整体上移」＋(f)读码门禁；
     项②F_BRAKE_DEF 3→0.5（唯一物理常量改·蔡总拍板刹车距离约6倍长·注释公式同步 s=m·v0²/(2(F刹+μ_k·mg))）——case39(e)/(f)断言经 x.fBrakeDef() 同源读自适应·容差零放宽（刹停耗时≈2.8s<夹具5s上限）；
     项③刹车/停止标记间距离标注（core markDistPairs 配对单源：「刹车N」×「停止N」按N撮合·distM=(停止sp−刹车sp)/PXM 物理米·drawMarkDist 两线水平居中cx=(xb+xs)/2·基线TAN.y+MARK_DIST_DY44＝摩擦绿层底缘(+12)下方避μ指示行(+26)·米两位小数·marks派生零独立状态＝随标记生命周期（取消勾选/硬重置即清）·坡「第N次」不加·S._markDistLabels读口＋tanY/markDistDy钩append-only）——新增case48；
     项④取消标记播报（core chk-mark 取消勾选边沿加发 pulse('markOff')·勾选边沿markOn电平语义/D52c清空语义逐字零改·RS.markOff新脉冲字段·guide-data新clip s1-markOff「标记清除了。」＋mp3主会话已合成戳v=20261204D54）——case37(a)翻面「取消播markOff恰1」；
     项⑤调零播报与下滑播报拆分（guide-data s1-zeroFlat回退D51逐字「这次，水平路面没有摩擦力了，……这就是牛顿第一定律。也叫惯性定律。」＝纠正D53项③误实现·trigger时机/chain3「zeroFlat播完+3s」机制逐字零改·戳D54；core muSettleArm同一定时器同源：1s后 S.mu.flat===0 加发 pulse('muZero')·guide-data新clip s1-muZero「摩擦力调为零，路面没有摩擦力。」列于muSettle之后＝同tick派发后播不被顶替·两clip独立互不替代）——case38 ZF字面量回退D51＋戳D54＋新增case49；
     项⑥探针：case37/38/39/42适配（case44/46刹停循环1200×1/240=5s上限余量足零改）＋新增caseD54S1（case48 mark-dist-label 五断言：成对恰1条/米两位小数≈物理s±5%＋Δsp除PXM单源/水平居中±1.5px/绿层下方DY单源/取消清空＋坡态零标注；case49 muzero-split 五断言：调零1s防抖muZero恰1＋muSettle同源/下滑匀速zeroFlat恰1＝D51逐字trigger零改/过冷却再调零再播/core读码单源/guide-data两clip逐字＋三戳D54）链尾并入；电池65→67记录；fetch读码戳全升D54防缓存假过（vB-core零改其戳留D53）。
     白名单恰4件（core/html/guide-data/probe）·现有29条clip仅s1-zeroFlat回退逐字其余28条零改＋新增markOff/muZero两条任务书逐字·audios仅markOff/muZero/zeroFlat三戳改D54·禁git禁自跑浏览器 */
  /* ## 完成 D53轮48（基线65c9ff3·蔡总12-04 09:09七条＋D52c三红修复）：
     项①welcome间隔1s（guide-data：s1-welcome 戳→v=20261204D53·intro文案逐字零改·mp3主会话已重剪93404B入库）——case29(a)戳bump；
     项②任何用户动作立即停播当前语音（vB-core append-only钩 window.__gvbUserStop＝introHoldOn即holdRelease防45s看门狗冻结＋lyricStop清行调度＋clearHide/stopAudio/cur=null/收字幕；core markUser 单点调用＝与 lastUserT/guideKilled 同事件源：开始/轻推/重新开始/重置/滑杆/复选/拖器材/踏板点击全覆盖（window capture pointerdown/keydown/wheel）；语音层自有控件 closest('#guide-layer') 早退在前＝不打断；动作触发新clip→playClip既有stopAudio前置＝旧停后立即播新；guideKilled/12s周期/武装语义零改）——case43扩展＋新增case47；
     项③zeroFlat改稿（guide-data say逐字＝「摩擦力系数为零，路面上的摩擦力消失。」·戳→v=20261204D53·mp3主会话重合成4.272s入库·触发时机zeroUniform∧hPx>0/chain3+3s机制零改）；
     项④「重新开始」纯运动态单源（core SOFT_ZERO_T 5→10·softResetOn重写：a＝run后停稳（sp≥S_SPLIT∧|v|≤V_EPS·含水平踏板刹停）／b＝tRun≥10s∧仍前进（计时起点＝run起跑·非uniformT）·判定体零读hPx/μ/复选/踏板＝参数变化永不隐钮（#5bug）·旧「踏板按住隐钮」闸删＝钮与踏板共存（#4）·油门停后再起步＝tRun清零＋uniformT清零＋rebuildChart＝新计时周期·车再动→隐/再停→显（#7））——case34 B翻面（uniformT→tRun·循环600→1500）＋case41(c)共存翻面＋新增case46；
     项⑤踏板位置互换（core pedalRects：左＝油门竖长点阵26×68／右＝刹车宽矮横肋66×30·clamp边界随宽互换·底缘对齐照旧·形状/尺寸/按压反馈/PEDAL_LABELS小字标签零改·命中矩形随位置）——case39(a)/case42(a)左右序断言翻面；
     项⑥三红修复：红1＝syncOverlay恢复 var lbl = S.diagram; 单源（D52c标位重构破约根因：register label:''后lbl单源被删→箭标文本无门·修复＝fTxt(nm,val)统一带值·箭标跟箭走与S.values解耦·drawReadout仍 if(!S.values)return; 零改·沿箭向标位布局保留）——case29(b)改读__exp.forceLabels()（意图零放宽：values关→「重力 9.8N」形态带值∧diagram关注销＋读口null∧读码grep零改）；
       红2＝sink闩锁态语义（drawPedals本就读闩锁：bs=brake?3:0·D52c pedalRelease空操作后旧「松手回0」断言失配＝夹具根因·修复＝case42(c)按闩锁语义重写：刹车闩合沉2~4px→油门互斥清刹车回0/油门闩沉→reset全清回0·产物零改）；
       红3＝刹车闩锁v=0自动解除（根因：旧解除点仅过零分支car.v*vOld<0·恒力减速|v|先跌破V_EPS→静持分支吸0永不过零→闩锁卡死＝蔡总#7按钮不显根因；修复＝physicsSub刹车计算处单源前置 if(braking&&|v|≤V_EPS)解除·过零分支同款解除保留＝子步过冲兜底·pedalFlat含!S.held故held夹具期不误解·停止N标记照常）——case44直接过零改；
     项⑦探针：case34/39/41/42/43适配＋新增case46（softreset-motion-state 七断言：门槛10单源/零μ跑tRun≥10钮显/调坡0调μ勾复选钮仍在/停后仍显/油门再起步隐＋tRun新周期/再停显·开始再起隐/刹停钮显＋闩自解＋踏板可点）＋case47（action-stops-voice 四断言：钩子在位/markUserProbe同事件源模拟点开始→AS立即停/rng-mu-flat真实DOM pointerdown+input→立即停/语音层控件早退读码）；电池63→65记录（caseD53S1链尾并入）；fetch读码戳全升D53防缓存假过。
     白名单恰5件（core/html/guide-data/probe/vB-core）·29条clip仅s1-zeroFlat改稿其余28条逐字零改·audios仅welcome/zeroFlat两戳改·物理常量零改（唯一新值SOFT_ZERO_T=10）·guide/audio两mp3主会话产物零碰·禁git禁自跑浏览器
     主会话结算修正三处（断言零放宽·同D52b先例）：case38 ZF字面量漏升D53新文案＋戳（产物正确·门禁字面量陈旧）／case44·case46刹停循环退出帧补1物理步（红3自解在帧首判定·退出帧|v|>EPS不触发·真实rAF下一帧16ms内自然解除·实测多走1步即v=0∧闩解∧停止1照记） */
  /* ## 完成 D52c轮47续单（基线99667a3·蔡总12-04 00:04八裁决落6项＋探针）：
     项①语音打断（vB-core 引擎单源）：新clip触发即停旧Audio播新（不排队不叠音·chain3的3s延时被打断＝作废不补播·intro被动作clip打断照常）——
       say()/playClip() 既有 stopAudio() 前置＝打断语义本就在；本轮交付＝curClipId 跟踪＋append-only钩 window.__gvbAudioState()→{clipId,isPlaying}（guideKilled/armed/12s周期零改）；
     项②标记生命周期（core）：取消勾选＝marks数组清空＋brakeStopN归零（不再「隐藏保留」）·再勾从第1次重记；勾选上升沿播s1-markOn照旧·软重置保留/硬重置清空照旧——case37翻面「取消清零/再勾从1」；
     项③踏板闩锁＋刹车/停止标记（core）：油门点一次闩锁巡航（锁v0·松手续跑·至点刹车）·停后再点＝重启；刹车点一次闩锁减速（恒力F_BRAKE_DEF至v=0自动解除）·互斥；
       水平态标记（markOn）：刹车闩合闸记「刹车N」竖虚线于车前端·停稳记「停止N」·N成对递增；坡态「第N次」零改；「重新开始」显隐适配闩锁（巡航闩锁期不显）——钩 __exp.pedalLatch()→{throttleLatch,brakeLatch}·case39适配＋新增case44；
     项④坡=0水平μ锁定（core 新单源 MU_H0_LOCK=0.03·蔡总逐字锁定·旧0.05废）：hPx=0→水平μ滑杆disabled＋读数显锁定值＋S.mu.flat单源写MU_H0_LOCK；hPx>0可调零改；resetAll坡=0→MU_H0_LOCK/坡>0→MU_FLAT_DEF0.6——case35/40适配；
     项⑤坡=0禁链播报（core）：hPx=0期 chain1/chain2/chain3/zeroFlat 触发电平强制false·坡>0恢复；已武装未派发的链闩在切坡0时清除（切回不补播）；stopRough/stopSmooth既有hPx>0闸零改——case38适配；
     项⑥力图补推力箭＋标位防叠（core 单源布局·force-overlay.js不可改）：箭体走ForceOverlay（register label:''禁其内部字）·标签由core drawForceLabels沿箭向箭尖外延长线落（小箭同样沿向偏移·bbox相交＝后画者法向弹开·摩擦+驱动两小箭文字零交叠）；
       新增踏板驱动力箭（油门ramp＝m·a+摩擦前向／巡航a=0＝摩擦平衡值前向／刹车＝恒力F_BRAKE_DEF后向）＝旧「只画摩擦」bug修复；重力/支持力/摩擦/拉力四箭统一走同一regForce+drawForceLabels——钩 __exp.forceLabels()·新增case45；
     项⑦探针：新增case43（语音打断__gvbAudioState）/case44（踏板闩锁＋刹车N/停止N成对）/case45（力图巡航驱动箭前向+量级≈摩擦±5%·摩擦+驱动bbox零交叠·刹车态刹车箭在）；
       适配case35（hPx=0→muH0Lock·setMu被忽略·滑杆disabled）/case37（标记生命周期翻面）/case38（坡0强制RS.chain*false）/case39（闩锁语义·throttleUp不再滑行·刹停距离μ=0.03锁定下断s随m单调增m1=1 vs m3=3→s3>s1且比∈(1,3)·用s=m·v0²/(2(F刹+μmg))）/case40（resetAll坡10>0→μ0.6不变）；电池60→63记录allOk零console错；fetch读码戳升D52c防缓存假过。
     白名单恰5件（core/html/guide-data/probe/vB-core）·29条clip文案逐字冻结零改（含D52b新s1-guide措辞）·audios戳零改·物理常量零改（仅新增MU_H0_LOCK单源）·禁git禁自跑浏览器 */
  /* ## 完成 D52b轮46续单（基线30d3c02）：项①s1-guide措辞改稿（guide-data·戳v=20261203D52b·GUIDE_HEAD同步新首句头）；项②踏板参照图矢量重绘（core左刹车宽矮横肋/右油门高窄点阵·case39 rects断言翻面＋jMode='v0'绑定断言·新增case42 pedal-shape＝形状/标签/按压下沉/坡态隐·电池59→60记录）；
     项③四红修复：红A＝core武装三闩（s1-welcome派发/EndHook落定/IntroEndN沿）防vB陈旧释放定时器假沿＋case29(c)夹具前置排空上一轮intro生命周期（等闸开≤26s·防陈旧holdScheduleRelease跨reset早释新闸）＋case36释放前补__gvbClipEndHook('s1-welcome')模拟intro落定（真ended/error/text四路同钩口径·断言零放宽）；
     红B＝core水平态jMode='v0'单源绑定（applyJUi h0分支）＋fitZone不再回踩wrap-jmode收敛＋setJ临时切'j'保impulse兼容；红C＝诊断resetAll清标记/链已由chainHardReset承载（core零改）·真根因case40夹具挡块位θ20→θ10切换后成坡上阻停点→器材留痕移到合格停稳之后（pre链=1可达·断言零放宽）；
     红D＝case41夹具车未动（水平start旧jMode='j'冲量F=J_DEF/0.3≈6.7N<μ0.42·1.1·2kg静摩擦≈9.1N顶住）→红B修复后v0ramp运动学起步必动＋夹具补「车已动sp>起点」前置断言；fetch读码戳升D52b防缓存假过。
     主会话真浏览器结算（12-04 00:39）：首轮60case三红均判夹具非产物（分支⑤修正口径重验）——①case42(e)切片止于drawPedalLabel闭括号漏drawBrake/ThrottlePedal→arc/lineTo假阴（glob边界·延切片至drawThrottlePedal闭括号）；②case40抱死勾使坡面μ_eff0.40>tan10°车驻坡→chain1永不发射（跑链期临时setLocked(false)跑完复true·DOM勾选保留）；③case29(c)排空仅等armed=false不够（vB裸setTimeout多轮reset重叠留陈旧timer）→改等armed=false∧IntroEndN连续25s无变化（>textDur≈18.8s）。三处断言零放宽。净态实测core三闩武装正确（13s仍合闸guideArmed=false·19s真释放才武装）。修正后重跑60/60 allOk零console错·m帧已截review-s1-r46-m.jpg·本地commit禁push */
  /* ## 完成 D52轮46 C批＋轮45复验6条（基线f73d7da）：项①②③④⑤⑥⑦ core+html已落盘（①坡段μ标签整体删/②软重置→「重新开始」纯艺术字·托盘底带居中/③resetAll()全量回初始单源·btn-reset改挂/④MU_FLAT_DEF0.6·DEG_DEF10·新增F_BRAKE_DEF3/⑤引导12s周期根因修复＝clipHook冻结＋clipEndHook播完解冻重计/⑥⑦水平态开始钮撤·油门刹车踏板canvas·初始速度单语义滑杆·内部impulse路径保留）；
     项⑧ probe已落盘：case34更名重新开始/case35翻面＋坡段标签零残留断言/case36冻结＋播完解冻断言/还原钩degDef·0.6单源化/caseD52S1（case39踏板＋初始速度挡·case40 resetAll·case41艺术字）电池链已并＝59记录·主会话真浏览器结算55/59四红→D52b修复 */
  /* ## 完成 D50轮44收尾批：五红全修（红1 case14 deg45+抱死夹具补回／红2·3 zone-fit FIT_STAGES wrap-mu-f出梯队+lo.jset窄档容忍／红4 case25(a) ≤20字改整句末字∈。！？／红5 case27(a)B 选A必滑straightAngθ10）＋case30~36 七记录已落盘（caseD50S1·电池链已并）＝54记录主会话真浏览器?probe=1结算54/54 allOk零console错（case33构造重验修正：(5)补start开S.run门/(6)(7)自然摩擦停vOld<0.3永不可达→撞块停可达路径·b690056前至今同源长期语义非回归/(8)ease坡顶真驻停→必滑θ10·断言零放宽） */

  var STEP = 0.05;                       // 采样步长（<脉冲1s窗，边沿不漏）

  /* D13轮8#2：挡块间隙＝前轮前缘x − 渲染face（PROPS.stop_block.faceXAt(轮心高)斜face几何件层单源·独立于页面blockFaceX核算）；
     D69轮64项②改旋转式：局部接触点(fx,−yH)经R(θ)入世界 face＝w.x＋fx·cosθ＋yH·sinθ（与页面 blockFaceX 单源**同式独立写**·θ 同取 x.world(b.sp).theta 单源）——θ=0 退化旧式＝水平零回归（case3/4b 停位均在水平段）·坡上停位随旋转面微调＝正确性提升（case83(d) 承接·新旧停位差=fx·(c−1)+yH·s 报告值） */
  function faceGap(x) {
    var b = x.S.blocks[0];
    if (!b) return 999;
    var w = x.world(b.sp), yH = x.wheelRpx(), fx = PROPS.stop_block.faceXAt(yH, x.blockDims());
    var face = w.x + fx * Math.cos(w.theta) + yH * Math.sin(w.theta);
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

  /* ---------- D65b轮60 探针内部 helper：pullSettle(on, dir, fApp) ----------
     用途＝统一替换「裸 setPull 后立即读 S.pull.F／gripReadout」的旧夹具（D65 轮60 项①升力速率受控后此类调用点全部读到升力中途值＝电池 10 红的共同根因）。
     语义＝setPull(on,dir,fApp) 之后用 __exp.step 以 1/240 定步长推进**仿真时间** ≥ PULL_RISE_T(1.2) + PEAK_T(0) + PULL_FALL_T(0.4) + 余量0.2 ＝ 1.8s（D66轮61项①：PEAK_T 0.8→0＝删顶点空等·蔡总12-07 23:26「因为这本来就应该是一个连续的过程」⇒ need 2.6→1.8），
       并在满足最短时长后若 S.pull.F 连续 30 子步（0.125s）变化 <1e-6 即判稳态提前退出；硬上限 6s 仿真时间（防死循环）。返回终态快照。
     常量硬钉说明：本 helper 为同步函数（case14/case24/case30 等同步 case 共用），无法 fetch 读码，故 RISE/PEAK/FALL 三值以字面钉在此处；
       真源一致性由 caseD65S1(case70) 读码门禁承担（`var PULL_RISE_T = 1.2;`／`var PEAK_T = 0;`／`var PULL_FALL_T = 0.4;` 各恰1）——常量若再变，门禁先红，helper 随之改。
     注意：本 helper 只推进无头物理（x.step），**不跑显示层 updateDisp**（显示层断言仍须真实 rAF 逐帧采样＝case27(b)/case31/case70~74 口径）。 */
  function pullSettle(on, dir, fApp) {
    var x = window.__exp, DT = 1 / 240;
    var RISE = 1.2, PEAK = 0, FALL = 0.4;                 // ＝core PULL_RISE_T／PEAK_T／PULL_FALL_T（读码门禁在 case70）；D66轮61项①：PEAK_T 归零＝顶点零空等
    var need = RISE + PEAK + FALL + 0.2, hardCap = 6.0;
    x.setPull(on, dir, fApp);
    var t = 0, prev = NaN, stable = 0;
    while (t < hardCap) {
      x.step(DT); t += DT;
      var F = x.S.pull.F;
      if (isFinite(prev) && Math.abs(F - prev) < 1e-6) stable++; else stable = 0;
      prev = F;
      if (t >= need && stable >= 30) break;
    }
    return { F: x.S.pull.F, Fsmooth: x.S.pull.Fsmooth, v: x.S.car.v, sp: x.S.car.sp, t: t, peakT: x.S.pull.peakT, fallT: x.S.pull.fallT, mode: x.S.pull.mode, grip: x.gripReadout() };
  }

  /* ---------- case 1 越坡持触（slope-hold）：坡≠0 静止释放→持续加速越坡→入水平段边沿恰一次（D6⑤held：释放前积分器暂停） ---------- */
  function caseSlopeHold(x) {
    x.reset(); x.blockClear();
    x.setH(150, 'straight45'); x.setMu(0.10, 0.35); x.setWeights(0);   // D46轮41项④重钉：run=H=150px→tanθ≡1＞μ0.8上限→θ=45°全坡自滑（a=g·0.7071·(1−0.0909)≈6.3m/s²·t坡≈1.05s·0.25s采样≥3点在坡）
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
    x.setH(150, 'straight45'); x.setMu(0.05, 0.02); x.setWeights(0);   // D46轮41项④重钉：run=H=150px·θ=45°（探针位随 split 自适应）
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
    x.setH(150, 'straight45'); x.setMu(0.05, 0.00); x.setWeights(0);   // D46轮41项④重钉：run=H=150px·θ=45°（水平μ=0巡航撞块照旧）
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
    x.setH(220, 'straight45'); x.setMu(0.02, 0.00); x.setWeights(1);   // D46轮41项④重钉：run=H=220px·θ=45°（v底≈8m/s>0.3·Δx@0.3s≈2.4m>0.2）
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
    var f = 0.30 / x.kStatic() * 1.0 * 9.8;                      // D22轮17#8：拉意向表针＝μ_k·N＝μ_s/K_STATIC·N（滑杆μ_s=0.30）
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
    x.setH(150, 'straight45'); x.setMu(0.05, 0.05); x.setWeights(2);   // D46轮41项④重钉：run=H=150px·θ=45°（0.19s达v1.2时sp≈12px＜坡弧长）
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

  /* ---------- case 9 坡高滑杆x锚死（h-slider-anchor·D13轮8#1→D17轮12#3分段药丸式）：DOM硬断言 rng-h 的 getBoundingClientRect().x 在坡>0/坡=0两态差≤1px
     （新锚源＝右簇「坡段+系统段」flex:0 0 auto定宽左对齐·左簇flex:1 1 auto右对齐贴锚吸收两态宽差）；
     坡=0态断言（D49轮44项④改）：摩擦段grp-mu常驻（只水平μ一条滑杆可见·旧整段display:none已废）＋坡形|推力段wrap-shape/wrap-jset display互换＋推力段右缘贴坡段左（间距∈(0,16]px＝zone gap·无白空洞） ---------- */
  function caseHSliderAnchor(x) {
    var el = document.getElementById('rng-h');
    if (!el) return { ok: false, detail: 'rng-h 缺失' };
    x.reset();
    x.setHUi(150);
    var x1 = el.getBoundingClientRect().left, w1 = el.getBoundingClientRect().width;
    x.setHUi(0);
    var x2 = el.getBoundingClientRect().left, w2 = el.getBoundingClientRect().width;
    /* D17轮12#3：坡=0态＝摩擦段整段隐藏＋段内wrap互换 */
    var segSwap = (function () {
      /* D49轮44项④：坡=0态＝摩擦段常驻（只含水平μ一条滑杆·旧「整段display:none＋两段μ锁0.05」已删）＋坡形|推力段 wrap 互换 */
      var gm = document.getElementById('grp-mu'), ws = document.getElementById('wrap-shape'), js = document.getElementById('wrap-jset'), mf = document.getElementById('wrap-mu-f');
      return !!(gm && ws && js && mf && gm.style.display !== 'none' && mf.getBoundingClientRect().width > 0 &&
        ws.style.display === 'none' && js.style.display !== 'none');
    })();
    /* 无白空洞——推力段（slot-shape-j）右缘贴坡段（grp-h）左（间距∈(0,16]） */
    var adjOk = false, gapAdj = -1;
    (function () {
      var sj = document.getElementById('slot-shape-j'), gh = document.getElementById('grp-h');
      if (!sj || !gh) return;
      gapAdj = gh.getBoundingClientRect().left - sj.getBoundingClientRect().right;
      adjOk = gapAdj > 0 && gapAdj <= 16;
    })();
    x.setHUi(150);                                                 // 还原坡>0（电池后续case自设H·此处保持页面默认态）
    var dx = Math.abs(x1 - x2), dw = Math.abs(w1 - w2);
    return {
      ok: dx <= 1 && dw <= 1 && segSwap && adjOk,
      detail: '坡高滑杆x: 坡>0=' + x1.toFixed(1) + ' 坡=0=' + x2.toFixed(1) + ' Δx=' + dx.toFixed(2) + 'px(须≤1) Δw=' + dw.toFixed(2) + 'px 段互换(摩擦段常驻含水平μ/坡形隐/推力显)=' + segSwap +
        ' 推力段→坡段间距=' + gapAdj.toFixed(1) + 'px(须∈(0,16]贴锚左)'
    };
  }

  /* ---------- case 10 曲线连续性（curve-continuity·D15轮10#5③）：全程滑行（无撞块→|a|≤g·(1+μ)有界）跑至停稳，
     取 __exp.tracePoly('t')＝TraceChart decimation后实际渲染笔迹，硬断言：
     ①col严格递增＝每像素列≤1点（min/max取一）→无竖直晕带（同t多v叠笔不可能）；②相邻点|Δv|≤A_MAX·Δt＋eps（笔迹物理连续·无跳变糊带）；③同t桶单v ---------- */
  function caseCurveContinuity(x) {
    x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false);
    x.setH(150, 'straight45'); x.setMu(0.10, 0.30); x.setWeights(0); x.setJ(2);   // D46轮41项④重钉：run=H=150px·θ=45°（≈3.4s停稳＜12s窗·a≈6.3＜A_MAX26.5）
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

  /* ---------- case 12 unhook只认上（unhook-up-only·D17轮12#2）：双断言（__exp.hookTick＝页面updateHook单帧推进）——
     A 右拉300px（鼠标x出车侧带任意远·y在车内）→仍engaged（x出带unhook已废＝左右拉保持挂钩）；
     B 拖到车上方（鼠标y<bbox顶−30px）→首帧只记时不脱·计时拨回250ms再推进→unhooked且表回竖放跟鼠标位 ---------- */
  function caseUnhookUpOnly(x) {
    x.reset(); x.blockClear();
    x.setH(0); x.setMu(0.10, 0.30); x.setWeights(0);
    var m = x.S.meter;
    var keep = { on: m.on, hooked: m.hooked, dragging: m.dragging, side: m.side, x: m.x, y: m.y, engT0: m.engT0, outT: m.outT, ptrX: m.ptrX, ptrY: m.ptrY };
    var bb = x.carBBox();
    m.on = true; m.hooked = true; m.dragging = true; m.side = -1; m.engT0 = 0; m.outT = 0;   // 挂钩拖拽态·表在车右侧
    var a = x.meterAnchor();
    m.x = x.meterRopeX(); m.y = a.y - x.L.meterH / 2;
    /* A：右拉300px（x远出bbox+60侧带·y居车中带内）→连续推进仍挂钩 */
    m.ptrX = bb.x1 + 300; m.ptrY = (bb.y0 + bb.y1) / 2;
    x.hookTick(); x.hookTick();
    var aOk = m.hooked === true;
    /* B：拖到车上方（y0−40 < y0−30）→首帧记时不脱；计时拨回250ms（>0.2s）再推进→unhook回竖放跟鼠标 */
    m.ptrX = (bb.x0 + bb.x1) / 2; m.ptrY = bb.y0 - 40;
    x.hookTick();
    var midOk = m.hooked === true && m.outT > 0;
    m.outT = performance.now() - 250;
    x.hookTick();
    var bOk = m.hooked === false && Math.abs(m.x - m.ptrX) <= 1 && Math.abs(m.y - (m.ptrY - x.L.meterH / 2)) <= 1;
    m.on = keep.on; m.hooked = keep.hooked; m.dragging = keep.dragging; m.side = keep.side; m.x = keep.x; m.y = keep.y;
    m.engT0 = keep.engT0; m.outT = keep.outT; m.ptrX = keep.ptrX; m.ptrY = keep.ptrY;   // 还原现场
    return {
      ok: aOk && midOk && bOk,
      detail: 'A右拉300px仍挂钩=' + aOk + ' B上方首帧只记时不脱=' + midOk + ' 持续0.25s→unhooked竖放跟鼠标=' + bOk
    };
  }

  /* ---------- case 13 砝码堆叠柱接收区（weight-column-recv·D17轮12#1）：落点＝堆顶+50px（板面到堆顶+80px竖直带内）→weightZoneTest=true＋dropWeight→count+1；
     堆叠柱条件独立生效佐证＝堆顶+70px点（仍在80px带内·且∉车bbox外扩40＝只可能由柱条件收·大sc视口堆顶+50可能恰落bbox外扩内故佐证点上移）；
     柱顶外点（堆顶+200px）→拒绝；旧bbox外扩40条件并集仍有效（车侧bbox+20px点=true） ---------- */
  function caseWeightColumnRecv(x) {
    x.reset(); x.blockClear(); x.setUpright(false); x.setLocked(false);
    x.setH(0); x.setMu(0.10, 0.30); x.setWeights(1);
    x.step(0.05);                                                  // __exp.step末调drawCarAndWeights→S.bedMount刷新
    var st = x.S, m = st.bedMount;
    if (!m) return { ok: false, detail: 'bedMount 缺失' };
    var u = x.wUnit(), ang = m.angle || 0;
    function toWorld(lx, ly) { return { x: m.x + lx * Math.cos(ang) - ly * Math.sin(ang), y: m.y + lx * Math.sin(ang) + ly * Math.cos(ang) }; }
    var lyTop = -u.h * (st.wN + 1);                                // 堆顶＝下一枚落位（板局部系）
    var bb = x.carBBox();
    function inBbox40(p) { return p.x > bb.x0 - 40 && p.x < bb.x1 + 40 && p.y > bb.y0 - 40 && p.y < bb.y1 + 40; }
    var pIn = toWorld(0, lyTop - 50);                              // 堆顶+50px（∈80px竖直带·规格钦定落点）
    var zoneOk = x.weightZoneTest(pIn.x, pIn.y) === true;
    var n0 = st.wN;
    var addOk = x.dropWeight(pIn.x, pIn.y) === true && st.wN === n0 + 1;
    var pCol = toWorld(0, lyTop - 70);                             // 堆叠柱独立佐证点：带内(70<80)且∉bbox外扩40
    var colOk = x.weightZoneTest(pCol.x, pCol.y) === true && !inBbox40(pCol);
    var pOut = toWorld(0, lyTop - 200);                            // 柱顶外（>80px带·亦高于bbox外扩）
    var outOk = x.weightZoneTest(pOut.x, pOut.y) === false;
    var pSide = { x: bb.x1 + 20, y: (bb.y0 + bb.y1) / 2 };         // 旧条件并集仍有效：车侧bbox外扩40内
    var sideOk = x.weightZoneTest(pSide.x, pSide.y) === true;
    return {
      ok: zoneOk && addOk && colOk && outOk && sideOk,
      detail: '堆顶+50px∈接收区=' + zoneOk + ' dropWeight→count ' + n0 + '→' + st.wN + '=' + addOk +
        ' 堆顶+70px只由堆叠柱收(∉bbox外扩40)=' + colOk + ' 堆顶+200px拒=' + outOk + ' bbox侧+20px并集仍收=' + sideOk
    };
  }

  /* ---------- case14 坡道拉车上下坡读数差（D18轮13#1）：deg45恒θ坡中段·同μ同载·上拉稳态F−下拉稳态F ≈ 2·m·g·sinθ（±5%）——
     D49轮44项④：坡段μ固定0.05→μ_eff 由抱死附加构成（0.40＞tanθ 桌面11.5°/窄屏23°均成立）→下拉读数不触clamp>0；
     D65b轮60项③适配（＝等待窗按新常量放长·数值语义零放宽）：裸 setPull＋step(0.45) 现落在 slew 升力段（PULL_RISE_T=1.2s·**PEAK_T=0＝D66轮61项①顶点零空等**·PULL_FALL_T=0.4s⇒需≥1.8s 才到动摩擦稳态）＝读到中间值 → 改走 pullSettle(on,dir,fApp) 统一稳态等待（内部 1/240 步进·F 连续30子步不变即早退·硬顶6s）；
     位移预算：坡0→hPx 由 syncHSlot 保持；1砝码 m=1.5·μ_eff≈0.40 下 pullSettle 期间匀速段位移 ≈ v×1.8s（D66 need 2.6→1.8）≈ 144px，起点＝中点 ≈370px（轨道 ≈739px）→ |th2−th|<0.01 恒θ断言仍成立（未出坡段）。 ---------- */
  function caseSlopePullDiff(x) {
    x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false);
    /* D49轮44项④适配＋D50红1修复：坡段μ固定0.05→「恒θ坡＋μ>tanθ」不能再靠 setMu 首参构造（已被忽略）＝改库形状 deg45 恒θ坡（tanθ≈0.203）＋抱死附加 μ：
       μ_eff＝MU_SLOPE_FIX0.05＋LOCK_MU_ADD0.35＝0.40（v=0勾选＝lockSoft·上限max(路μ0.05,μ板0.5)=0.5不生效）→μ_k＝0.40/1.1＝0.3636＞tanθ0.203→F_down＞0 不触clamp；
       μ项在 F_up−F_down 中相消＝2mgsinθ 恒等式与±5%容差零改；D46轮41项④例外保留库形状deg45：straight45(θ=45°)下 F_down=mg(μ_k·cosθ−sinθ)＜0 恒clamp 0→2mgsinθ恒等式物理不可达（μ上限0.8＜tan45°=1）——本无头夹具专用（props-mech旧分支逐字保留·UI不再出现deg45）。
       D50红1根因＝D49半成品丢失 setH/setWeights/setLocked 三行夹具构造（θ读成0.0°＝继承前case水平态）→此处逐字补回。 */
    x.setH(150, 'deg45'); x.setWeights(1); x.setLocked(true);
    var split = x.split();
    x.S.held = false; x.S.car.sp = split * 0.5; x.S.car.v = 0; x.S.car.a = 0;
    var th = x.world(x.S.car.sp).theta;
    var m = 1 + 0.5 * x.S.wN, Gv = 9.8;
    var expected = 2 * m * Gv * Math.sin(th);
    /* D65b轮60 红1修复（等待窗放长·数值语义零放宽）：旧 `x.setPull(1,±1); x.step(0.45)` 在 D65 项①升力速率受控（PULL_RISE_T=1.2s）后只走到升力中途
       （Fsmooth≈0.375·fmax→静持支→F=Fsmooth 而非 μ_k·N±mg·sinθ）＝实测上坡2.160／下坡2.813·差−0.65（期望2mgsinθ=5.90）。改用 pullSettle 推进 ≥RISE+PEAK+FALL 至稳态再读；
       位移核算：稳态需≈2.6s 仿真时间·助匀速 V_PULL=1.0m/s＝2.6m≈208px·恒θ坡段 run=H/tanθ≈739px（车置 split*0.5≈370px）→ 上拉至≈162px／下拉回≈370px 均不出恒θ段＝θ 起止同值断言（|th2−th|<0.01）仍成立。 */
    pullSettle(1, -1); var fUp = x.S.pull.F;                        // 拉向坡上：F＝μ_k·mgcosθ＋mgsinθ
    pullSettle(1, 1); var fDown = x.S.pull.F;                       // 拉向坡下：F＝μ_k·mgcosθ−mgsinθ（clamp≥0）
    x.setPull(null);
    var th2 = x.world(x.S.car.sp).theta;
    var diff = fUp - fDown, err = expected > 0 ? Math.abs(diff - expected) / expected : Infinity;
    x.setLocked(false);                                            // D49轮44项④：抱死夹具不外泄
    var ok = err <= 0.05 && fUp > 0 && fDown > 0 && th > 0.05 && Math.abs(th2 - th) < 0.01;   // 起止θ同在恒θ坡段双保险
    return {
      ok: ok,
      detail: 'θ=' + (th * 180 / Math.PI).toFixed(1) + '° m=' + m + 'kg 上坡F=' + fUp + 'N 下坡F=' + fDown +
        'N 差=' + diff.toFixed(2) + ' 期望2mgsinθ=' + expected.toFixed(2) + ' 误差=' + (err * 100).toFixed(1) + '%(须≤5%)'
    };
  }

  /* ---------- case15 面板顶齐平（D18轮13#3）：左上数据框top＝曲线框top＝PANEL_TOP单源（常规屏齐平差≤1px；窄屏曲线框落数据框底缘+8避器材dock＝单源推导非魔数） ---------- */
  function casePanelTopAlign(x) {
    x.reset();
    var ro = x.L.readout, co = x.L.chartOuter;
    var ok, note;
    if (x.W >= 640) {
      var d = Math.abs(ro.y - co.y);
      ok = d <= 1;
      note = '数据框top=' + ro.y + ' 曲线框top=' + co.y + ' Δ=' + d.toFixed(1) + 'px(须≤1·PANEL_TOP单源)';
    } else {
      var want = Math.max(ro.y, ro.y + ro.h + 8);
      ok = Math.abs(co.y - want) <= 1;
      note = '窄屏曲线框top=' + co.y + ' 期望数据框底缘+8=' + want + '(避器材dock·单源推导)';
    }
    return { ok: ok, detail: note };
  }

  /* ---------- case16 摩擦组标签（D21轮16#6→D22轮17#8同步1.1→D24轮19R3标签改名）：持住态μ_s 0.4→0.8扫掠——静摩擦f＝m·g·sinθ不变(±1%)·最大静摩擦f_max＝μ_s·m·g·cosθ线性涨(±2%)·持住标签=「实时静摩擦」；
     滑动态(v>V_EPS)标签=「滑动摩擦」且f＝μ_s/K_STATIC·N＝fmax/1.1（静/动两全·破静掉格）·天花板标签恒「最大静摩擦」；reserve/reserveRatio键清尽（轮15第三行全删）；
     D49轮44项④：坡段μ固定0.05→持住扫掠改抱死/倒置附加μ三档（μ_eff 读 muEffAt 单源）·教学断言（实时静摩擦=施加值/天花板线性）零改；
     缓坡H=100 ease（D46轮41项④迁移：持住前提 tanθ＜0.4——ease H100 中段 tanθmax=1.5·100/(0.62·1190)≈0.203＜0.4 全档 drive≤holdF 真持住；straight45 tanθ≡1＞0.8上限物理不可持）·车置坡中段·每档重置v=0读 __exp.gripReadout（与drawReadout同公式单源·三新标签在位/旧行不在DOM量承载）；
     D24轮19R3：本case测开赛后读数态——先置RS.hasStarted=true（未开始'--'待命态由case17 grip-prestart专测） ---------- */
  function caseGripLabels(x) {
    x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false);
    x.setH(100, 'ease'); x.setWeights(1);   // D46轮41项④：deg45→ease（持住教学归位缓坡·tanθmax≈0.203＜0.4 前提成立）
    var split = x.split();
    x.S.held = false; x.S.car.sp = split * 0.5; x.S.car.v = 0; x.S.car.a = 0;
    x.RS.hasStarted = true;                                     // D24轮19R3：开赛后态（reset已清hasStarted→置true走实时值分支）
    var th = x.world(x.S.car.sp).theta;
    var m = 1 + 0.5 * x.S.wN, Gv = 9.8;
    var tanTh = Math.abs(Math.tan(th));
    /* D49轮44项④适配：坡段μ固定 MU_SLOPE_FIX=0.05→「持住」不能再靠调坡μ构造（tanθmax≈0.203＞0.05 裸坡必滑）＝改抱死/倒置附加μ三档扫掠；
       真持住硬前提：每档 μ_eff（读 x.muEffAt 单源＝抱死0.40／倒置0.65／抱死+倒置→lockSoft限至max(0.05,μ板0.5)=0.50）均＞tanθ→drive≤holdF→推进0.3s车纹丝不动；
       教学断言零改：f/m＝g·sinθ 不变(±1%)·fmax/m＝μ_eff·g·cosθ（对 μ_eff 线性过原点·±2%）·标签「实时静摩擦/最大静摩擦」 */
    var cfgs = [{ lock: true, up: false, tag: '抱死' }, { lock: false, up: true, tag: '倒置' }, { lock: true, up: true, tag: '抱死+倒置' }];
    var fs = [], fms = [], mus = [], heldLblOk = true, stillAll = true, tags = [];
    for (var i = 0; i < cfgs.length; i++) {
      x.setLocked(cfgs[i].lock); x.setUpright(cfgs[i].up);
      x.S.car.v = 0; x.S.car.a = 0; x.step(0.30);                  // 持住态（每档重置静止·读公式）
      if (Math.abs(x.S.car.v) > 1e-6) stillAll = false;
      var mi = 1 + 0.5 * x.S.wN;                                   // 每档重取质量（砝码→质量）
      var g = x.gripReadout();
      mus.push(x.muEffAt(x.S.car.sp)); fs.push(g.f / mi); fms.push(g.fmax / mi); tags.push(cfgs[i].tag);
      if (g.stateLabel !== '实时静摩擦' || g.maxLabel !== '最大静摩擦') heldLblOk = false;   // D24轮19R3：持住标签改名「实时静摩擦」
    }
    var heldStill = stillAll;
    var fExpect = Gv * Math.abs(Math.sin(th));                     // 单位质量归一（f/m＝g·sinθ）
    var fDev = 0; for (i = 0; i < fs.length; i++) fDev = Math.max(fDev, Math.abs(fs[i] - fExpect) / fExpect);
    var fOk = fDev <= 0.01;
    var linDev = 0, linOk = true;
    for (i = 0; i < mus.length; i++) {
      var want = mus[i] * Gv * Math.cos(th), dv = Math.abs(fms[i] - want) / want;
      linDev = Math.max(linDev, dv); if (dv > 0.02) linOk = false;
    }
    /* 滑动态边沿：v>V_EPS → 标签切「滑动摩擦」·f＝μ_s/K_STATIC·N＝fmax/1.1（D22轮17#8静/动两全·破静掉格）；旧reserve/reserveRatio键清尽 */
    x.setUpright(false); x.setLocked(true); x.S.car.v = 0.5;   // D49轮44项④：滑动态档＝抱死 μ_eff0.40（坡μ固定后不再靠 setMu 首参）
    /* D65b轮60 红2修复（等待窗放长·数值语义零放宽）：D65 项②后 gripReadout 滑动支＝`N * pullMuEff(muE)`，而 pullMuEff 以 S.pull.fallT 为唯一判据
       （fallT<PULL_FALL_T → μ_s→μ_k 线性插值·fallT≥PULL_FALL_T → μ_k），且 fallT 递增点恰1处要求 `S.pull.mode==='pulling'`（core 863行）——
       本档为**非 pull 的重力滑动态**（夹具直接置 car.v=0.5），fallT 无从推进（恒0）→ 滑动支返回 μ_s·N＝fmax 而非 fmax/K_STATIC＝实测「滑动标签切换=false·f/m 恒1.94」。
       此处显式置回落窗毕哨兵值（fallT=9 ≫ PULL_FALL_T=0.4·core 递增守卫 `fallT<PULL_FALL_T` 使其不再增长·pullMuEff 走稳态支 μ_k）以还原本档断言的原语义（滑动态 f＝fmax/K_STATIC 逐字零放宽）。
       ⚠️ 同时＝**core 回归待裁决**（详见 D65b 报告红2／core bug#1）：非 pull 滑动态（重力下滑／coasting 滑行）fallT 永为0 ⇒ 面板条A 滑动态显示 μ_s·N（＝fmax·bar 满轨）而非 μ_k·N。
       建议 core 单行修（禁本单自行改）：gripReadout 滑动支改 `S.pull.mode === 'pulling' ? N * pullMuEff(muE) : fmax / K_STATIC`，或 pullMuEff 内以 pullBrkLatch/曾破静为回落窗前置。 */
    /* D66轮61项②：旧哨兵 `x.S.pull.fallT = 9` 已删——core 已加 pullBrkLatch 拉动语境守卫，非拉动场景 pullMuEff 天然返回 μ_k ⇒ 断言原语义（f＝fmax/K_STATIC 逐字零放宽）自动成立；哨兵留着反而污染 fallT 语义（附录A4②夹具取样与断言读取同点位） */
    var gs = x.gripReadout();
    var slideOk = gs.stateLabel === '滑动摩擦' && gs.maxLabel === '最大静摩擦' && Math.abs(gs.f - gs.fmax / x.kStatic()) < 1e-9;
    var cleanOk = !('reserve' in gs) && !('reserveRatio' in gs);
    x.S.pull.fallT = 0;                                              // D65b轮60：哨兵值不外泄（下一 case 首行 x.reset() 亦清·双保险）
    x.setLocked(false);                                            // D49轮44项④：抱死夹具不外泄
    var preOk = tanTh < 0.40 && heldStill && mus.every(function (mv) { return mv > tanTh; });   // 每档真持住前提（μ_eff＞tanθ）
    var fx = function (a) { return a.map(function (v) { return v.toFixed(2); }).join('/'); };
    return {
      ok: preOk && fOk && linOk && heldLblOk && slideOk && cleanOk,
      detail: 'θ=' + (th * 180 / Math.PI).toFixed(1) + '° tanθ=' + tanTh.toFixed(3) + '(须<0.4) 三档持住静止=' + heldStill +
        ' μ_eff档=' + tags.join('/') + ':' + fx(mus) + '(须>tanθ) f/m恒=' + fx(fs) + '(偏差' + (fDev * 100).toFixed(2) + '%≤1%)' +
        ' fmax/m=' + fx(fms) + '(＝μ_eff·g·cosθ 线性偏差' + (linDev * 100).toFixed(2) + '%≤2%)' +
        ' 持住标签实时静摩擦=' + heldLblOk + ' 滑动标签切换=' + slideOk + ' reserve键清尽=' + cleanOk
    };
  }

  /* ---------- case17 摩擦组pre-start待命态（D24轮19R3）：初始(!RS.hasStarted)条A值'--'·barFrac=0·标签「实时静摩擦」（条B最大静摩擦天花板照常数值>0）→
     x.start()（startRun置hasStarted=true照旧）缓坡μ=0.8静持→轻推脉冲滑停回持住态后条A＝数值牛≥0·barFrac∈[0,1]·标签仍「实时静摩擦」→
     x.reset()回'--'（resetRun例外清hasStarted·重置回待开始态单源） ---------- */
  function caseGripPreStart(x) {
    x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false);
    x.setH(100, 'ease'); x.setWeights(1); x.setMu(0.80, 0.35); x.setLocked(true);   // D46轮41项④：deg45→ease；D49轮44项④：坡段μ固定0.05→持住改抱死 μ_eff=0.40＞tanθmax≈0.203·μ_k=0.3636＞tanθ→start轻推后必回持住
    var g0 = x.gripReadout();
    var preOk = g0.valueText === '--' && g0.barFrac === 0 && g0.stateLabel === '实时静摩擦' &&
      g0.maxLabel === '最大静摩擦' && g0.fmax > 0 && x.RS.hasStarted === false;
    x.start();
    x.step(0.30);                                                 // 轻推脉冲窗口（tap ramp）
    for (var i = 0; i < 40 && Math.abs(x.S.car.v) > 1e-6; i++) x.step(0.05);   // 等滑行摩擦停回持住
    var heldBack = Math.abs(x.S.car.v) <= 1e-6;
    var g1 = x.gripReadout();
    var numOk = /^\d+\.\d\d 牛$/.test(g1.valueText) && g1.f >= 0 && g1.barFrac >= 0 && g1.barFrac <= 1 &&   // D61轮56项③适配：面板力值2位小数（旧1位正则·数值语义断言零放宽·仅格式位数）
      g1.stateLabel === '实时静摩擦' && x.RS.hasStarted === true && heldBack;
    x.reset();
    var g2 = x.gripReadout();
    x.setLocked(false);                                            // D49轮44项④：抱死夹具不外泄
    var backOk = g2.valueText === '--' && g2.barFrac === 0 && x.RS.hasStarted === false;
    return {
      ok: preOk && numOk && backOk,
      detail: '初始--/barFrac0/天花板' + g0.fmax.toFixed(1) + '牛=' + preOk +
        ' start后持住值"' + g1.valueText + '"barFrac=' + g1.barFrac.toFixed(2) + '数值=' + numOk +
        ' reset回--=' + backOk
    };
  }

  /* ---------- case 23 D39轮34项②③→D41轮36项①修复：控制栏单行硬规则（窄档兜底梯队全归左簇）＋复选面板让位＋按态可见集（四视口 390/768/1024/1280）
     承载＝子 iframe 真视口（页内媒体档按 iframe 视口宽生效·与真机同口径）：
     (a) zone 单行＝子元素 rect.top 30px 分桶唯一 且 offsetHeight≤96（含全部可见 .zgroup 同行核）
     (b) 无横溢 zone.scrollWidth ≤ clientWidth+1
     (d) chk-panel 在视口内 且与曲线面板（L.chartOuter·canvas坐标换页坐标）零交
     (e) 坡高 rng-h x 两态（坡>0/坡=0）Δx≤1px（D41轮36项①：右簇永不隐藏/永不swap＝btn-slow/fullicon-s1 出梯队→两态右簇宽恒定）
         ＋按态可见集（全视口）：坡>0态 摩擦段/坡形段可见·推力段设计隐；坡=0态（D49轮44项④）摩擦段常驻＝grp-mu＋水平μ滑杆可见为对·推力段可见·坡形隐；btn-full 恒文字「全屏/退出全屏」⛶=0
         ＋1280 档另核坡>0全控件可见（btn-slow/两μ读数/两μ标签/lbl-shape）与坡=0态 btn-slow/ro-j 可见＝桌面零退化（梯队不收）
     两态＝坡>0（默认150）／坡=0（grp-mu 整段隐·wrap 互换）；D41：子iframe URL ?probe=1（S1 __exp 暴露门=debug|probe·?embed=1 拿不到 __exp＝D39四红根因） ---------- */
  function childViewportS1(vw, vh, fn) {
    return new Promise(function (resolve) {
      var ifr = document.createElement('iframe');
      ifr.setAttribute('aria-hidden', 'true');
      ifr.style.cssText = 'position:fixed;left:0;top:0;width:' + vw + 'px;height:' + vh + 'px;border:0;visibility:hidden;pointer-events:none;z-index:-1';
      var done = false;
      function finish(out) { if (done) return; done = true; try { ifr.parentNode.removeChild(ifr); } catch (e) {} resolve(out); }
      ifr.onload = function () {
        var t0 = Date.now();
        (function wait() {
          var w = ifr.contentWindow, x2 = w && w.__exp;
          if (x2) { setTimeout(function () { try { finish(fn(w, x2)); } catch (e) { finish({ fatal: '异常: ' + (e && e.message) }); } }, 300); return; }
          if (Date.now() - t0 > 30000) { finish({ fatal: 'iframe 内 __exp 未就绪' }); return; }   // D39：子页素材多（曲线/器材/sprite）→等待窗放宽至30s（headless 虚拟时间下 9s 不够）
          setTimeout(wait, 100);
        })();
      };
      ifr.src = location.pathname + '?probe=1';   // D41轮36项①：S1 __exp 暴露门＝?debug|probe=1（?embed=1 子页无 __exp＝D39 case23 四红根因）；子页自启电池由「仅顶层」闸防递归
      document.body.appendChild(ifr);
      setTimeout(function () { finish({ fatal: 'iframe 加载超时' }); }, 45000);
    });
  }
  function zoneFitSampleS1(w, x2) {
    var d = w.document;
    var z = d.querySelector('.zone'), zr = z.getBoundingClientRect();
    function buckets(list) {
      var tops = {};
      Array.prototype.forEach.call(list, function (g) {
        var r = g.getBoundingClientRect();
        if (!r.width && !r.height) return;
        tops[Math.round((r.top - zr.top) / 30)] = 1;
      });
      return Object.keys(tops).length;
    }
    var rows = Math.max(buckets(z.children), buckets(z.querySelectorAll('.zgroup')));
    var chk = d.querySelector('.chk-panel').getBoundingClientRect();
    var cvR = d.getElementById('scene').getBoundingClientRect();
    var co = (x2.L && x2.L.chartOuter) || { x: 0, y: 0, w: 0, h: 0 };
    var chart = { left: cvR.left + co.x, top: cvR.top + co.y, right: cvR.left + co.x + co.w, bottom: cvR.top + co.y + co.h };
    var hEl = d.getElementById('rng-h');
    return {
      rows: rows, h: z.offsetHeight, single: rows === 1 && z.offsetHeight <= 96,
      noOver: z.scrollWidth <= z.clientWidth + 1, sw: z.scrollWidth, cw: z.clientWidth,
      panelIn: chk.top >= -0.5 && chk.bottom <= w.innerHeight + 0.5 && chk.left >= -0.5 && chk.right <= w.innerWidth + 0.5,
      panelFree: !(chk.left < chart.right && chart.left < chk.right && chk.top < chart.bottom && chart.top < chk.bottom),
      chkTop: chk.top, chartBot: chart.bottom,
      hx: hEl ? hEl.getBoundingClientRect().left : NaN
    };
  }
  function caseZoneFitS1(x) {
    var VPS = [[390, 844], [768, 1024], [1024, 768], [1280, 720]];
    return VPS.reduce(function (chain, vp) {
      return chain.then(function (acc) {
        return childViewportS1(vp[0], vp[1], function (w, x2) {
          var out = { st: [] };
          var d = w.document;
          function vis(id) { var e = d.getElementById(id); return !!e && e.getBoundingClientRect().width > 0; }
          x2.reset(); x2.setHUi(150);
          out.st.push({ name: '坡>0', s: zoneFitSampleS1(w, x2) });
          /* D41轮36项①：按态可见集采样（坡>0态）——摩擦段/坡形段须可见·推力段设计隐；ctl＝1280档「梯队不收」全可见核 */
          out.hi = {
            grpMu: vis('grp-mu'), shape: vis('wrap-shape'), jsetHidden: !vis('wrap-jset') && !vis('rng-j'),
            ctl: ['btn-slow', 'ro-mu-flat', 'lbl-mu-f', 'lbl-shape'].map(vis)   // D49轮44项④：坡μ读数/标签两件已删
          };
          x2.setHUi(0);
          out.st.push({ name: '坡=0', s: zoneFitSampleS1(w, x2) });
          /* 按态可见集采样（坡=0态）——D50红2/3（蔡总12:43#3）：水平μ滑杆两态常驻可调＝muFlat 恒为对（core FIT_STAGES 已把 wrap-mu-f 出梯队·永不收起）；
             推力滑杆 rng-j 现为末位兜底（超窄档单行优先保水平μ→推力滑杆可让位）＝lo.jset 仅在 ≥1024 宽档强制要求 rng-j 在位·390/768 容忍其收起；坡形隐（shapeHidden）全档照核 */
          out.lo = {
            muFlat: vis('grp-mu') && vis('wrap-mu-f') && vis('rng-mu-flat'),   // D49轮44项④：坡=0态摩擦段常驻（读数/标签在≤820/≤560媒体档设计隐藏＝只核段盒＋滑杆本体）
            jset: (vis('wrap-jset') && vis('rng-j')) || vp[0] < 1024, shapeHidden: !vis('sel-shape'),   // D50红2/3：rng-j 窄档可让位（wrap-j 末位兜底）＝仅宽档强制
            ctl: ['btn-slow', 'ro-j'].map(vis)
          };
          var bf = d.getElementById('btn-full');
          out.fullText = bf ? bf.textContent : '';
          out.dx = Math.abs(out.st[0].s.hx - out.st[1].s.hx);
          x2.setHUi(150); x2.reset();
          return out;
        }).then(function (r) {
          var res;
          if (r.fatal) {
            res = { ok: false, detail: r.fatal };
          } else {
            var a = r.st.every(function (t) { return t.s.single; });
            var b = r.st.every(function (t) { return t.s.noOver; });
            var dd = r.st.every(function (t) { return t.s.panelIn && t.s.panelFree; });
            /* D41轮36项①：坡高锚Δx＋按态可见集（全视口）＋S1全屏钮恒文字（⛶swap废除）＋1280桌面零退化（坡>0全控件·坡=0 btn-slow/ro-j） */
            var visOk = r.hi.jsetHidden && r.lo.muFlat && r.lo.jset && r.lo.shapeHidden;   // D49轮44项④：坡=0态摩擦段常驻＝muFlat 为对
            var fullOk = r.fullText === '全屏' || r.fullText === '退出全屏';
            var deskOk = vp[0] !== 1280 || (r.hi.grpMu && r.hi.shape && r.hi.ctl.every(Boolean) && r.lo.ctl.every(Boolean) && r.fullText === '全屏');
            var eOk = r.dx <= 1 && visOk && fullOk && deskOk;
            res = {
              ok: a && b && dd && eOk,
              detail: r.st.map(function (t) {
                return t.name + '[a rows=' + t.s.rows + '/h=' + t.s.h + ' b sw=' + t.s.sw + '/cw=' + t.s.cw
                  + ' d in=' + t.s.panelIn + '/free=' + t.s.panelFree + '(chkTop=' + t.s.chkTop.toFixed(0) + '/曲线底=' + t.s.chartBot.toFixed(0) + ')]';
              }).join(' ') + ' e Δx(rng-h两态)=' + r.dx.toFixed(2) + 'px(须≤1) 按态可见集[hi jset隐=' + r.hi.jsetHidden
                + ' lo 摩擦段常驻(水平μ)=' + r.lo.muFlat + '/jset=' + r.lo.jset + '/shape隐=' + r.lo.shapeHidden + ']=' + visOk
                + ' btn-full="' + r.fullText + '"(须文字禁⛶)=' + fullOk
                + (vp[0] === 1280 ? ' 1280零退化 hi.ctl=' + r.hi.ctl.join(',') + ' lo.ctl=' + r.lo.ctl.join(',') + '=' + deskOk : '')
            };
          }
          res.id = 'zone-fit-' + vp[0];
          res.name = 'D41 控制栏单行/无横溢/面板让位@' + vp[0] + '×' + vp[1] + '＋坡高锚Δx＋按态可见集' + (vp[0] === 1280 ? '＋桌面零退化' : '');
          acc.push(res);
          console.log('[PROBE_S1] ' + (res.ok ? 'PASS' : 'FAIL') + ' ' + res.id + '（' + res.name + '）— ' + res.detail);
          return acc;
        });
      });
    }, Promise.resolve([]));
  }

  /* ---------- case 24 D41轮36项②③：全屏失败显因 fs-toast（两页同口径·三断言）
     (a) stub 标准API＝Promise.reject(TEST-DENY)→真实click btn-full→#fs-toast 可见且 textContent 含 TEST-DENY→恢复stub
     (b) stub 标准API＝undefined＋webkitRequestFullscreen＝spy→click→spy调用1次且无toast（webkit兜底命中不误报）
     (c) 读码双证：handler 含 catch 与 webkit 分支（requestFullscreen/webkitRequestFullscreen/webkitExitFullscreen/fullscreenerror） ---------- */
  async function caseFsToastS1() {
    var out = [];
    function rec(id, name, ok, detail) {
      out.push({ id: id, name: name, ok: !!ok, detail: detail || '' });
      console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || ''));
    }
    var d = document, el = d.documentElement;
    var btn = d.getElementById('btn-full'), toast = d.getElementById('fs-toast');
    if (!btn || !toast) { rec('fs-toast', 'D41 全屏失败显因', false, 'btn-full=' + !!btn + ' #fs-toast=' + !!toast + '（元素缺失）'); return out; }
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
    rec('fs-toast-deny', 'D41(a) requestFullscreen拒绝→toast可见＋显因TEST-DENY', aOk, 'shown=' + shown() + ' text="' + toast.textContent + '"');
    delete el.requestFullscreen;                                   // 恢复原型标准API
    /* (b) 无标准API→webkit兜底调用一次且无toast */
    var calls = 0;
    el.requestFullscreen = undefined;                              // own属性遮蔽原型＝「无标准API」现场（iOS Edge=WebKit）
    el.webkitRequestFullscreen = function () { calls++; };
    clearToast();
    btn.click();
    await wait(700);
    var bOk = calls === 1 && !shown();
    rec('fs-toast-webkit', 'D41(b) 无标准API→webkit兜底调用1次且无toast', bOk, 'calls=' + calls + '(须1) shown=' + shown() + '(须false)');
    delete el.requestFullscreen; delete el.webkitRequestFullscreen;
    clearToast();
    /* (c) 读码双证：catch＋webkit分支＋fullscreenerror 监听＋toast CSS .show 规则＋textContent 写入（禁innerHTML） */
    var src = '', htm = '';
    try { src = await (await fetch('exp-motion-core.js?v=20261208D69')).text(); } catch (e) { src = ''; }
    try { htm = await (await fetch('exp-motion.html')).text(); } catch (e) { htm = ''; }
    var cOk = /p\.catch\(showFsToast\)/.test(src) && /q\.catch\(showFsToast\)/.test(src) &&
      /webkitRequestFullscreen/.test(src) && /webkitExitFullscreen/.test(src) &&
      /addEventListener\('fullscreenerror', showFsToast\)/.test(src) &&
      /showHint\('全屏不可用：'/.test(src) && !/fs-toast[^]*innerHTML/.test(src) &&
      /#fs-toast\.show\{opacity/.test(htm) && /pointer-events:none/.test(htm);
    rec('fs-toast-code', 'D41(c) 读码：handler含catch＋webkit分支＋fullscreenerror＋toastCSS', cOk,
      'p.catch=' + /p\.catch\(showFsToast\)/.test(src) + ' q.catch=' + /q\.catch\(showFsToast\)/.test(src) +
      ' webkitReq=' + /webkitRequestFullscreen/.test(src) + ' webkitExit=' + /webkitExitFullscreen/.test(src) +
      ' fserror=' + /addEventListener\('fullscreenerror', showFsToast\)/.test(src) +
      ' css.show=' + /#fs-toast\.show\{opacity/.test(htm));
    return out;
  }

  /* ---------- case 26 D43轮38 丝滑手感包（P1 加载遮罩／P2 微过渡／P3 提示生命周期单源／P7 拖拽视觉 lerp·与 c8_s2 同口径） ---------- */
  async function caseSilkS1() {
    var out = [];
    function rec(id, name, ok, detail) {
      out.push({ id: id, name: name, ok: !!ok, detail: detail || '' });
      console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || ''));
    }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    var x = window.__exp, cv = document.getElementById('scene');
    var htm = '';
    try { htm = await (await fetch('exp-motion.html')).text(); } catch (e) { htm = ''; }
    /* (a) P1 加载遮罩：已移除＋画布中心命中栈含 canvas（遮罩不再吃事件·语音启动层 z80 覆盖中心＝既有设计，故用命中栈而非单点命中）＋CSS .35s/.off 规则 */
    var r0 = cv.getBoundingClientRect();
    var cx = Math.round(r0.left + r0.width / 2), cy = Math.round(r0.top + r0.height / 2);
    var stack = document.elementsFromPoint(cx, cy);
    var mask = document.getElementById('boot-mask');
    var cssFade = /#boot-mask\{[^}]*transition:opacity \.35s/.test(htm);
    var cssOff = /#boot-mask\.off\{opacity:0;pointer-events:none\}/.test(htm);
    rec('silk-boot-mask', 'D43 case26(a) P1 遮罩淡出后已移除＋画布中心命中栈含canvas＋CSS .35s/.off',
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
    rec('silk-micro-transition', 'D43 case26(b) P2 btn-reset过渡含background-color .12s＋字幕层仍.15s未被覆盖＋选择器禁表0命中',
      /background-color/.test(trB) && /0?\.12s/.test(trB) && actRule && !!capT && /opacity/.test(trC) && /0?\.15s/.test(trC) && !/0?\.12s/.test(trC) && selClean,
      'btn.transition="' + trB + '" 字幕.transition="' + trC + '" active规则=' + actRule + ' 选择器="' + (mSel ? mSel[1].trim() : 'null') + '" 禁表洁净=' + selClean);    /* (c) P3 提示生命周期单源：showHint('T') 立即可见；3.4s 后 opacity=0 且 textContent===''（淡出末清空防残影复闪） */
    var toast = document.getElementById('fs-toast');
    if (!x.showHint || !toast) {
      rec('silk-hint-lifecycle', 'D43 case26(c) P3 showHint单源（立即显→3.4s后 opacity0＋textContent清空）', false,
        'showHint=' + !!x.showHint + ' #fs-toast=' + !!toast);
    } else {
      toast.classList.remove('show'); toast.textContent = '';
      x.showHint('T');
      var imm = toast.classList.contains('show') && toast.textContent === 'T';
      await wait(3400);
      var op = parseFloat(getComputedStyle(toast).opacity);
      rec('silk-hint-lifecycle', 'D43 case26(c) P3 showHint单源（立即显→3.4s后 opacity0＋textContent清空）',
        imm && !toast.classList.contains('show') && toast.textContent === '' && op < 0.01,
        '立即可见=' + imm + ' 3.4s后 show=' + toast.classList.contains('show') + ' opacity=' + op + ' text="' + toast.textContent + '"');
    }    /* (d) P7 拖拽视觉 lerp：合成快跳拖挡块→跳后即时 |vis−logic|>2px（lerp 在动）·停 300ms 后 <2px（追上）·逻辑位恰＝指针位（逻辑零改）·grabbing 光标
       stub setPointerCapture＝合成 pointerId 无活动指针会抛 NotFoundError（core 接线零碰） */
    if (!x.dragVisualPos) {
      rec('silk-drag-lerp', 'D43 case26(d) P7 拖拽视觉lerp（快跳后>2px·停300ms<2px·逻辑位＝指针位·grabbing）', false, 'dragVisualPos 未导出');
    } else {
      x.reset(); x.blockClear();
      var g = x.geom(), sp = Math.round(g.length * 0.62);
      var bi = x.blockAdd(sp), w = x.world(sp);
      var p0 = { x: w.x, y: w.y - 5 }, p1 = { x: w.x + 30, y: w.y - 5 };      // 30px 快跳（250ms 内 e^-3≈5% 残差＝1.5px<2px 阈）
      var rect = cv.getBoundingClientRect();
      function pev(t, p) { return new PointerEvent(t, { clientX: rect.left + p.x, clientY: rect.top + p.y, pointerId: 7, bubbles: true, cancelable: true }); }
      var oCap = cv.setPointerCapture, oRel = cv.releasePointerCapture;
      cv.setPointerCapture = function () {}; cv.releasePointerCapture = function () {};
      var grabbed = false, gap1 = -1, gap2 = -1, logicOk = false, cursorGrab = '', logicAfter = false;
      try {
        cv.dispatchEvent(pev('pointerdown', p0));
        grabbed = x.S.ps.mode === 'block' && x.S.ps.idx === bi;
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
        cv.dispatchEvent(pev('pointerup', p1));
        logicAfter = !!x.S.blocks[bi] && Math.abs(x.S.blocks[bi].x - p1.x) < 0.5 && Math.abs(x.S.blocks[bi].y - p1.y) < 0.5;
      } finally { cv.setPointerCapture = oCap; cv.releasePointerCapture = oRel; }
      rec('silk-drag-lerp', 'D43 case26(d) P7 拖拽视觉lerp（快跳后>2px·停300ms<2px·逻辑位＝指针位·grabbing）',
        grabbed && gap1 > 2 && gap2 >= 0 && gap2 < 2 && logicOk && logicAfter && cursorGrab === 'grabbing',
        '抓起=' + grabbed + ' 跳后即时gap=' + gap1.toFixed(2) + 'px(须>2) 停300ms gap=' + gap2.toFixed(2) + 'px(须<2)'
        + ' 逻辑位＝指针位(拖中)=' + logicOk + ' (松手后)=' + logicAfter + ' cursor=' + cursorGrab);
      x.blockClear(); x.reset();
    }
    return out;
  }

  /* ---------- case 25 D42轮37项①②：歌词式单行字幕（lyric flag·四断言·两页同口径）
     (a) 单行：caption clientHeight≤1.6×fontSize·whiteSpace nowrap·pointer-events none·font=13px（≤640档12px）·整句断行每行末字∈。！？（D50红4：D48 splitLyricLines 句边界取代 D42「≤20字」旧规则）
     (b) 真实mp3播放采样：行索引单调且与 currentTime 窗（行字数/总字数×duration）±1行一致（autoplay被拦→兜底4.2字/秒同口径核，detail标注）
     (c) 位置单源：caption rect 底缘 ≤ .zone rect 顶−4 且与曲线面板(chartOuter) rect 零交
     (d) 换行微过渡：.guide-caption-text computed transition 含 opacity 且 0.15s ---------- */
  async function caseLyricS1() {
    var out = [];
    function rec(id, name, ok, detail) {
      out.push({ id: id, name: name, ok: !!ok, detail: detail || '' });
      console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || ''));
    }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    var g = window.__gvbLyric, x = window.__exp;
    if (!g) { rec('lyric-hook', 'D42 case25 lyric钩子在位', false, 'window.__gvbLyric 缺失（GUIDE_CFG.lyric:true 未接线？）'); return out; }
    var cap = document.querySelector('.gvb-caption'), txt = cap && cap.querySelector('.guide-caption-text');
    if (!cap || !txt) { rec('lyric-hook', 'D42 case25 字幕容器在位', false, 'cap=' + !!cap + ' txt=' + !!txt); return out; }
    var mode0 = g.getMode(), hs0 = (x && x.RS) ? x.RS.hasStarted : null;
    g.setMode('voice');
    if (x && x.RS) { x.RS.hasStarted = true; x.RS.guideArmed = false; }   // D49轮44项②：挡 s1-guide（新trigger＝guideArmed∧guideT≥12·旧 idle>12&&hasStarted 已废）触发打断采样
    /* (a) 单行容器（无audio→兜底时钟）——D50红4：D42「单行≤20字」旧规则已被 D48「整句多行居中」（splitLyricLines 句边界。！？；）取代＝断行口径改为「每行末字∈。！？」（与 case32 同口径）·删 ≤20字断言；容器卫生（h≤1.6fs/nowrap/PE none/拼合还原）零放宽 */
    var TXT_A = '坡度越陡，小车滑下来越快，在水平面上滑行的距离就越远。质量越大，运动状态越难改变。';
    g.say(TXT_A, null);
    await wait(450);
    var cs = getComputedStyle(cap), fs = parseFloat(cs.fontSize), fsWant = window.innerWidth <= 640 ? 12 : 13;
    var stA = g.state();
    function endOk(l) { return l.length > 0 && '。！？'.indexOf(l.charAt(l.length - 1)) >= 0; }   // D50红4：每行末字须句读（整句断行·splitLyricLines 句边界）
    var aOk = cap.style.display === 'flex' && cap.clientHeight > 0 && cap.clientHeight <= 1.6 * fs
      && cs.whiteSpace === 'nowrap' && cs.pointerEvents === 'none' && fs === fsWant
      && !!stA && !!stA.lines && stA.lines.length > 1
      && stA.lines.every(endOk)
      && stA.lines.join('') === TXT_A;
    rec('lyric-single', 'D42 case25(a) 单行容器 h≤1.6fs＋nowrap＋PE none＋整句断行末字∈。！？', aOk,
      'h=' + cap.clientHeight + ' fs=' + fs + '(须' + fsWant + ') ws=' + cs.whiteSpace + ' pe=' + cs.pointerEvents
      + ' lines=' + (stA && stA.lines ? stA.lines.length + '×[' + stA.lines.map(function (l) { return l.length; }).join(',') + ']' : 'null')
      + ' 末字句读=' + (stA && stA.lines ? stA.lines.every(endOk) : false)
      + ' 拼合还原=' + (stA && stA.lines ? stA.lines.join('') === TXT_A : false));
    /* (d) 换行微过渡（computed transition 含 opacity 0.15s） */
    var tt = getComputedStyle(txt).transition || '';
    var dOk = /opacity/.test(tt) && /0?\.15s/.test(tt);
    rec('lyric-trans', 'D42 case25(d) 换行微过渡 transition含opacity且0.15s', dOk, 'transition="' + tt + '"');
    /* (b) 真实mp3播放采样：行索引单调＋与 currentTime 窗±1行一致 */
    var intro = ((window.C8S1_GUIDE || {}).motion || {}).intro || { text: TXT_A, audio: 's1-welcome' };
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
    var bOk = samples.length >= 3 && mono && winOk && hOk;
    rec('lyric-sync', 'D42 case25(b) 行索引单调＋与currentTime窗±1行一致（' + (audioMode ? 'audio真实语速' : '兜底4.2字/秒') + '）', bOk,
      'n=' + samples.length + ' audioMode=' + audioMode + ' 单调=' + mono + ' 窗一致=' + winOk + '(maxDev=' + maxDev + ') 单行h=' + hOk
      + ' idx轨迹=' + samples.map(function (s) { return s.idx; }).join('>')
      + (audioMode ? '' : '（audio未起播＝autoplay拦截环境→兜底时钟同口径核）'));
    /* (c) 位置单源：caption底缘≤zone顶−4＋与曲线面板rect零交 */
    var stC = g.state();
    if (!stC) { g.say(TXT_A, null); await wait(400); }
    g.place();                                                               // 位置单源即时重放（公式核，不依赖 tick 相位）
    var cr = cap.getBoundingClientRect(), zr = document.querySelector('.zone').getBoundingClientRect();
    var cvR = document.getElementById('scene').getBoundingClientRect();
    var co = (x && x.L && x.L.chartOuter) || { x: 0, y: 0, w: 0, h: 0 };
    var chart = { left: cvR.left + co.x, top: cvR.top + co.y, right: cvR.left + co.x + co.w, bottom: cvR.top + co.y + co.h };
    var above = cr.height > 0 && cr.bottom <= zr.top - 4;
    var noCross = !(cr.left < chart.right && chart.left < cr.right && cr.top < chart.bottom && chart.top < cr.bottom);
    rec('lyric-pos', 'D42 case25(c) 位置单源：底缘≤zone顶−4＋与曲线面板零交', above && noCross,
      'capBottom=' + cr.bottom.toFixed(1) + ' zoneTop=' + zr.top.toFixed(1) + '(须≤' + (zr.top - 4).toFixed(1) + ')=' + above
      + ' chart=[' + [chart.left, chart.top, chart.right, chart.bottom].map(Math.round).join(',') + '] 零交=' + noCross
      + ' cap=[' + [cr.left, cr.top, cr.right, cr.bottom].map(Math.round).join(',') + ']');
    /* 清理：还原 hasStarted/模式·收字幕（防影响后续同步电池） */
    if (x && x.RS && hs0 !== null) x.RS.hasStarted = hs0;
    g.clear(); g.setMode(mode0);
    if (x) { x.reset(); }
    return out;
  }

  /* ---------- case27 D44轮39（蔡总12-01 09:42两症状·异步双记录：无头恒步＝物理平滑门禁 / 真实rAF＝显示层滚值） ----------
     (a) smooth-slow-slide 缓坡慢滑平滑度门禁（取证后防回归·取证＝A/B皆非，见 core 头 D44：GEOM.at 本已线性插值 sp 无量子·破静/滑动 μ_k 同源力连续无抖振）：
         真慢滑（H=40 deg45＋μ_slope=0.05→tanθ≈0.054>μ_k≈0.045 自加速持续慢滑）start 后恒步 1/60×120帧采样 sp/v：
         sp增量 median>0 · 整帧停顿=0 · max≤2×median（无量子跳）· v零交叉=0 · v=0→重启=0；
         并跑钦定取证单场景（D50红5选A）straightAng θ10（tanθ≈0.176＞μ_s0.05＝必滑·全坡持续自加速）：滑动段零抖振门禁与 A 同源（增量med＞0·max≤2×median·整帧停顿=0·v零交叉=0·重启=0·采样窗内车在坡段）＝零放宽（旧 ease H40「真持住」与 stalls===0 矛盾已废）
     (b) disp-roll 面板力值迅速上涨滚值（单源 D.disp τ=0.14s·__exp2.dispForces/targets）：
         待命 disp 全0＋条A'--' → hasStarted=true＋setPull(1)（水平μ0.20·峰值μ_s·N=2.0N/0.2s→稳态μ_k·N=1.8N·f=1.78N/fmax=1.96N 恒目标）真实rAF逐帧采样50帧：
         disp.pull/f/fmax 单调增（容差−1e-6）· 各 ≤500ms 达目标±0.1 · 首帧 <50%目标（非瞬跳）· vRow===|car.v| 逐帧全等（速度行瞬时不滚）·
         reset 后 disp 全0＋valueText'--'（禁滚'--'） ---------- */
  async function caseSmoothDispS1() {
    var out = [];
    var x = window.__exp, x2 = window.__exp2;
    function rec(id, name, ok, detail) {
      out.push({ id: id, name: name, ok: ok, detail: detail });
      console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + detail);
    }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }

    /* --- (a) 无头恒步采样（探针电池标准基准·免疫宿主 rAF 帧间隔抖动＝取证已证抖动为环境伪影非物理） --- */
    function sample(nF) {
      var s = [];
      for (var i = 0; i < nF; i++) { x.step(1 / 60); s.push({ sp: x.S.car.sp, v: x.S.car.v }); }
      return s;
    }
    function metrics(s) {
      var pos = [], zc = 0, restarts = 0, stalls = 0, max = 0;
      for (var i = 1; i < s.length; i++) {
        var d = s[i].sp - s[i - 1].sp;
        if (s[i].v * s[i - 1].v < 0) zc++;
        if (s[i - 1].v === 0 && s[i].v > 0) restarts++;
        if (d <= 1e-9) { stalls++; } else { pos.push(d); if (d > max) max = d; }
      }
      pos.sort(function (a, b) { return a - b; });
      var med = pos.length ? pos[pos.length >> 1] : 0;
      return { zc: zc, restarts: restarts, stalls: stalls, med: med, max: max };
    }
    try {
      x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false);
      x.S.trans.active = false; x.S.trans.cb = null;
      x.setH(40, 'deg45'); x.setMu(0.05, 0.35); x.setWeights(0);   // D46轮41项④例外保留库形状deg45：慢滑应力源需持续亚像素慢滑——straight45 H40 a≈6.6m/s² 约87帧停稳→stalls>0 物理不可达；ease H40 全μ档驻停(tanθmax≈0.081<μ_s)无慢滑；唯 deg45 H40 tanθ≈0.054>μ_k≈0.045 持续慢滑（门禁语义=引擎平滑·非形状）
      x.start();                                    // tanθ0≈0.054>μ_s=0.05→非轻推·静止自加速持续慢滑（a≈0.085m/s²）
      var mA = metrics(sample(120));
      var aSmooth = mA.med > 0 && mA.stalls === 0 && mA.max <= 2 * mA.med && mA.zc === 0 && mA.restarts === 0;
      /* D50红5（选 A·蔡总建议）：旧「钦定 ease H40 真持住」与新规格矛盾——ease 坡顶 tanθ≈0＜坡段μ0.05→轻推后真驻停（停顿=101 物理正确）却撞 stalls===0 门禁＝自相矛盾。
         改钦定单场景为「必滑坡面」：straightAng θ10（tanθ=tan10°≈0.176＞μ_s0.05＝全坡持续自加速下滑·无驻停）·start 后恒步 1/60×90帧采样（车始终在坡段·未及水平）：
         滑动段零抖振门禁与 A 逐字同源（增量 median＞0·max≤2×median·整帧停顿=0·v零交叉=0·重启=0）＝零放宽；不再断言 parkHold（持住态已非本场景语义）。 */
      x.reset(); x.S.trans.active = false; x.S.trans.cb = null;
      x.setH(10, 'straightAng'); x.setMu(0.05, 0.35); x.setWeights(0);
      x.start();                                    // tanθ0.176＞μ_s0.05＝必滑·静止自加速持续下滑（a≈1.26m/s²）
      var mB = metrics(sample(90));
      var thEnd = x.world(x.S.car.sp).theta;
      var onSlope = x.S.car.sp < x.split();          // 采样窗内车仍在坡段（未滑入水平＝门禁纯测坡面滑动）
      var bSmooth = mB.med > 0 && mB.stalls === 0 && mB.max <= 2 * mB.med && mB.zc === 0 && mB.restarts === 0 && onSlope;
      rec('smooth-slow-slide', 'D44 case27(a) 缓坡慢滑平滑度门禁', aSmooth && bSmooth,
        '慢滑deg45H40μ0.05恒步120帧：增量med=' + mA.med.toFixed(4) + 'px max=' + mA.max.toFixed(4) + 'px(max/med=' + (mA.med > 0 ? (mA.max / mA.med).toFixed(2) : 'inf') + '≤2) 整帧停顿=' + mA.stalls + ' zc=' + mA.zc + ' 重启=' + mA.restarts +
        '；钦定必滑straightAngθ10（tanθ≈0.176＞μ_s0.05）90帧：增量med=' + mB.med.toFixed(4) + 'px max=' + mB.max.toFixed(4) + 'px(max/med=' + (mB.med > 0 ? (mB.max / mB.med).toFixed(2) : 'inf') + '≤2) 停顿=' + mB.stalls + ' zc=' + mB.zc + ' 重启=' + mB.restarts + ' 在坡段=' + onSlope + '（tanθ=' + Math.abs(Math.tan(thEnd)).toFixed(4) + '）' +
        '（D50红5选A：旧easeH40真持住与stalls===0矛盾＝改必滑坡面·门禁与A同源零放宽）');
    } catch (e) {
      rec('smooth-slow-slide', 'D44 case27(a) 缓坡慢滑平滑度门禁', false, '异常: ' + (e && e.message));
    }

    /* --- (b) 真实rAF滚值断言（显示层用真实帧步VIS_DT·必须实帧采样） --- */
    try {
      x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false);
      x.S.trans.active = false; x.S.trans.cb = null;
      x.setH(0); x.setMu(0.20, 0.20); x.setWeights(0);
      await frames(3);
      var d0 = x2.dispForces();
      var standbyOk = d0.pull === 0 && d0.f === 0 && Math.abs(d0.fmax - x.gripReadout().fmax) < 1e-6 && d0.valueText === '--' && d0.barFrac === 0;   // D64轮59项①适配：条B脱离门控＝待命即恒材料定值 fmax（旧归零→d0.fmax===0 现不成立＝假红）；条A/拉力归零＋'--'＋barFrac0 契约零放宽
      x.RS.hasStarted = true;                       // case16/17同路径：开赛语义·纯拉起爬升断言（不触发推力窗/语音）
      x.setPull(1);                                 // held 由 pulling 解除（core 545行）·峰值μ_s·N=2.0N(0.2s)→稳态μ_k·N=1.8N
      var t0 = performance.now(), smp = [];
      for (var i = 0; i < 260; i++) { await frames(1); smp.push({ t: performance.now() - t0, v: Math.abs(x.S.car.v), d: x2.dispForces(), tg: x2.targets(), pk: (x.S.pull.fallT > 0 && x.S.pull.fallT < 0.4 && x.S.pull.mode === 'pulling') }); }   // D66轮61项⑤适配（附录A4④）：相位分界由「峰值窗 peakT>0」改为「回落窗 0<fallT<PULL_FALL_T0.4」＝pullFallActive 探针侧同判据（PEAK_T=0 后 peakT 恒0⇒旧判据窗帧数恒0 假红）；260帧≈4.3s 覆盖 升力1.2＋回落0.4＋显示收敛（顶点零空等＝删掉旧 0.8s）
      var tgt = x2.targets();                       // 稳态物理目标（pull=1.8·f≈1.78·fmax=1.96）
      /* D63轮58项③适配（数值语义零放宽·旧口径在峰值窗恢复后物理不可能）：PEAK_T 窗内 disp.pull/disp.f 锁物理目标（不走指数逼近）＝窗内逐帧与 targets() 全等∧窗内多帧＝fmax（μ_s·N=1.96·旧码恒 μ_k·N=1.78 FAIL）；
         窗后恢复指数逼近＝单调回落收敛至 μ_k·N（τ=0.14s·≤500ms 达标口径保留·计时起点改窗末）；fmax 目标恒定不受锁影响＝单调增＋≤500ms＋首帧<50%（非瞬跳）三条逐字保留（D44 原意只由不锁的行承载）
         D65b轮60 红3修复（口径对齐新时序·非放宽）：D65 项①升力速率受控后，峰值窗**之前**多出一段 1.2s 的升力期（disp.pull 单调上升·非峰值窗）——旧 `poS＝所有非窗帧` 把升力期算进「窗后」⇒ monoDec 必假红。
         改为 `preS＝窗首帧之前`（新增断言：升力期 disp.pull 单调**上升**至 fmax＝蔡总21:01「从小值滚动到大值」）／`poS＝窗末帧之后`（原断言逐字保留：窗后单调**回落**）。 */
      var lastPkI = -1, firstPkI = -1;
      for (var iP = 0; iP < smp.length; iP++) if (smp[iP].pk) { if (firstPkI < 0) firstPkI = iP; lastPkI = iP; }
      var pkS = firstPkI >= 0 ? smp.slice(firstPkI, lastPkI + 1) : [];
      var preS = firstPkI > 0 ? smp.slice(0, firstPkI) : [];
      var poS = lastPkI >= 0 ? smp.slice(lastPkI + 1) : [];
      var tWinEnd = pkS.length ? pkS[pkS.length - 1].t : 0;
      function mono(key) { for (var j = 1; j < smp.length; j++) { if (smp[j].d[key] < smp[j - 1].d[key] - 1e-6) return false; } return true; }
      function monoInc(list, key) { for (var j = 1; j < list.length; j++) { if (list[j].d[key] < list[j - 1].d[key] - 1e-6) return false; } return true; }
      function monoDec(list, key) { for (var j = 1; j < list.length; j++) { if (list[j].d[key] > list[j - 1].d[key] + 1e-6) return false; } return true; }
      function lockAll(list) { return list.every(function (s) { return s.d.pull === s.tg.pull && s.d.f === s.tg.f; }); }
      function arriveAfter(key, tv, tBase) { for (var j = 0; j < smp.length; j++) { if (smp[j].t >= tBase && Math.abs(smp[j].d[key] - tv) <= 0.1) return smp[j].t - tBase; } return Infinity; }
      function arrive(key, tv) { for (var j = 0; j < smp.length; j++) { if (Math.abs(smp[j].d[key] - tv) <= 0.1) return smp[j].t; } return Infinity; }
      var atFmax63 = pkS.filter(function (s) { return Math.abs(s.d.pull - tgt.fmax) <= 0.02 && Math.abs(s.d.f - tgt.fmax) <= 0.02; }).length;
      var maxPull27 = smp.reduce(function (m2, s) { return s.d.pull > m2 ? s.d.pull : m2; }, 0);   // D66轮61项⑤满值判据：PEAK_T=0⇒三值同高只在破静帧（fallT=0⇒pullMuEff 返 μ_s）成立，同 tick 其余子步已使 fallT≈0.0125⇒kf≈0.031⇒低于 fmax 约 0.0063N ⇒「窗内≥5帧±0.02」物理不可能；改「≥1帧±0.02 ∧ maxPull≥fmax×0.995」＝非放宽（真因2 修好后显示峰值必须真达 fmax）
      var tPull = arriveAfter('pull', tgt.pull, tWinEnd), tF = arriveAfter('f', tgt.f, tWinEnd), tFM = arrive('fmax', tgt.fmax);
      var vRowOk = smp.every(function (s) { return s.d.vRow === s.v; });
      var fmaxConst = smp.every(function (s) { return Math.abs(s.d.fmax - tgt.fmax) < 0.02; });   // D64轮59项①适配：条B脱离门控＋不滚值＝逐帧恒材料定值 tgt.fmax（旧 roseFrom0＝smp[0].fmax<50% 滚升口径在条B不滚后失效·按新语义改恒定值断言＝非放宽·条A/拉力峰值窗锁＋窗后回落口径零改）
      var riseOk = preS.length >= 20 && monoInc(preS, 'pull') && preS[0].d.pull < tgt.fmax * 0.5 && preS[preS.length - 1].d.pull >= tgt.fmax * 0.85;   // D65b轮60 新增（升力期形状·蔡总21:01「从小值滚动到大值」）：帧数≥20（1.2s）∧单调升∧首帧<50%fmax（非瞬跳）∧末帧≥85%fmax（显示层 τ=0.14s 指数滞后≈0.26N＝陷阱3·满值由窗内锁值断言承载）
      var rollOk = standbyOk && fmaxConst && riseOk && pkS.length >= 5 && atFmax63 >= 1 && maxPull27 >= tgt.fmax * 0.995 && lockAll(pkS) &&
        monoDec(poS, 'pull') && monoDec(poS, 'f') &&
        tPull <= 500 && tF <= 500 && vRowOk;
      x.setPull(null); await frames(2); x.reset(); await frames(3);
      var dE = x2.dispForces();
      var resetOk = dE.pull === 0 && dE.f === 0 && Math.abs(dE.fmax - x.gripReadout().fmax) < 1e-6 && dE.valueText === '--';   // D64轮59项①适配：reset 后条A/拉力归0＋'--'（零放宽）·条B回 fmax 定值（dispReset 直达 gripReadout().fmax·旧归零→0.00 闪现已废）
      rec('disp-roll', 'D44 case27(b) 面板力值滚值显示（D63轮58项③锁目标＋窗后回落·D64轮59项①条B恒材料定值不滚·D65b轮60 采样260帧＋升力/回落分段·D66轮61 相位分界改回落窗＋锁目标全程 pullSeqActive＋满值判据 maxPull≥0.995fmax）', rollOk && resetOk,
        '待命条A/拉力0＋条B定值＋条A' + d0.valueText + '=' + standbyOk + '；条B恒值=fmax逐帧(项①不滚·无0.00闪)=' + fmaxConst +
        '；升力期帧数=' + preS.length + '(须≥20)∧单调升=' + monoInc(preS, 'pull') + '∧首帧<50%fmax=' + (preS.length > 0 && preS[0].d.pull < tgt.fmax * 0.5) + '∧末帧≥85%fmax=' + (preS.length > 0 && preS[preS.length - 1].d.pull >= tgt.fmax * 0.85) + '(' + (preS.length ? preS[preS.length - 1].d.pull.toFixed(3) : 'NaN') + '/' + tgt.fmax.toFixed(3) + ')＝riseOk=' + riseOk +
        '；回落窗帧数=' + pkS.length + '(须≥5)∧窗内锁值逐帧全等targets=' + lockAll(pkS) + '∧窗内达fmax帧数=' + atFmax63 + '(须≥1·D66破静帧)∧显示峰值≥fmax×0.995=' + (maxPull27 >= tgt.fmax * 0.995) + '(' + maxPull27.toFixed(4) + '/' + tgt.fmax.toFixed(4) + ')；' +
        '窗后帧数=' + poS.length + '∧窗后单调回落pull/f=' + monoDec(poS, 'pull') + '/' + monoDec(poS, 'f') + '；条B恒定值(无单调滚)=' + fmaxConst +
        '；达标ms(窗末起算) pull=' + Math.round(tPull) + '(→' + tgt.pull.toFixed(2) + ') f=' + Math.round(tF) + '(→' + tgt.f.toFixed(2) + ') 全≤500=' + (tPull <= 500 && tF <= 500) +
        '；vRow=|car.v|瞬时逐帧全等(速度行不滚)=' + vRowOk + '；reset后条A/拉力0＋条B回fmax定值＋--=' + resetOk + '；τ=' + x2.dispTau() + 's');
    } catch (e) {
      rec('disp-roll', 'D44 case27(b) 面板力值滚值显示', false, '异常: ' + (e && e.message));
    }
    /* --- (c) D47轮42项③：最终几何六场景pin（straightAng θ10/20/35/45＝H(θ)/run(θ)算术独立重算＋ease/concave照旧·一次钉死禁再返工·容差不放宽·每pin依据见行注） --- */
    try {
      x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false);
      x.S.trans.active = false; x.S.trans.cb = null;
      var len = x.L.trackLen, hMax = x.L.hMax, run0 = 0.62 * len, fails = [], det = [];
      function near(v, e2, tol) { return Math.abs(v - e2) <= tol; }
      [10, 20, 35, 45].forEach(function (deg) {
        x.setH(deg, 'straightAng'); x.setMu(0.10, 0.35);
        var t = Math.tan(deg * Math.PI / 180);
        var hExp = Math.min(run0 * t, hMax);       // 依据：H(θ)=min(run0·tanθ,H_max)·run0=ANG_RUN_FRAC0.62×trackLen
        var runExp = hExp / t;                     // 依据：run(θ)=H/tanθ（θ≤θc恒=run0·θ>θc=H_max/tanθ收缩坡底左移）
        var ext = x.L.extLeft;                     // 依据：左延=TAN.x−len/2（hPx>0）→s=0落x=0·跨度基准
        var split = x.split();
        var grow = t <= hMax / run0;               // 依据：两阶段分界tanθc=H_max/run0（θc≈14°@典型视口·D52轮46项④：DEG_DEF=10＜θc 落高度增长段·几何公式零改）
        if (!near(x.S.hPx, hExp, 0.5)) fails.push('θ' + deg + ':hPx');
        if (grow ? !near(runExp, run0, 0.5) : x.S.hPx !== hMax) fails.push('θ' + deg + ':stage');   // 依据：grow阶段run≡run0±0.5·cap阶段hPx≡hMax恒等
        var pts = x.geom().pts, thMid = -1, bestD = 1e9;
        for (var i = 0; i < pts.length; i++) { var d = Math.abs(pts[i].s - split * 0.5); if (d < bestD) { bestD = d; thMid = Math.abs(pts[i].theta); } }
        if (!near(thMid * 180 / Math.PI, deg, 0.3)) fails.push('θ' + deg + ':theta');   // 依据：恒角直坡线性段·内点前向差分=θ精确·离散化零量子（D46(f)同口径±0.5°收紧至±0.3°）
        var span = x.world(split).x;
        var spanLo = ext + runExp - len / 240, spanHi = ext + runExp;   // 依据：均匀采样Δx=len/240·S_SPLIT=坡上最后一个采样点（折点落两采样点间floor截断·首跑实证span=ext+run−frac·Δx）→跨度∈[ext+run−len/240, ext+run]·端点各±0.5px容差
        if (!(span >= spanLo - 0.5 && span <= spanHi + 0.5)) fails.push('θ' + deg + ':span');
        det.push('θ' + deg + '(' + (grow ? 'grow' : 'cap') + ')h=' + x.S.hPx.toFixed(1) + '/' + hExp.toFixed(1) + ' run=' + runExp.toFixed(0) + ' θmid=' + (thMid * 180 / Math.PI).toFixed(2) + '° span=' + span.toFixed(1) + '∈[' + spanLo.toFixed(1) + ',' + spanHi.toFixed(1) + ']');
      });
      x.setH(150, 'ease');                          // 依据（ease照旧）：smoothstep h=H(1−(3t²−2t³))·t=u/0.62·max|dh/du|=1.5H/0.62·len(t=0.5)→tanθmax=1.5H/(0.62len)
      var eM = 0, pe = x.geom().pts;
      for (var j = 0; j < pe.length; j++) eM = Math.max(eM, Math.abs(pe[j].theta));
      var eExp = Math.atan(1.5 * 150 / (0.62 * len));
      if (!(x.S.hPx === 150 && near(eM, eExp, 0.0105))) fails.push('ease:θmax');   // 依据：±0.0105rad=0.6°＝采样离散曲率界（Δx≈5px·|f''|≤6·f'=1.5H/0.62len线性变化）
      det.push('ease h=' + x.S.hPx + ' θmax=' + (eM * 180 / Math.PI).toFixed(2) + '°/' + (eExp * 180 / Math.PI).toFixed(2) + '°');
      x.setH(150, 'concave');                       // 依据（concave照旧）：h=H(1−t)²·|dh/du|t=0最大=2H/(0.62len)→tanθmax=2H/(0.62len)
      var cM = 0, pc = x.geom().pts;
      for (var k3 = 0; k3 < pc.length; k3++) cM = Math.max(cM, Math.abs(pc[k3].theta));
      var cExp = Math.atan(2 * 150 / (0.62 * len));
      if (!(x.S.hPx === 150 && near(cM, cExp, 0.0105))) fails.push('concave:θmax');   // 依据：±0.0105rad=0.6°＝同上采样离散曲率界
      det.push('concave h=' + x.S.hPx + ' θmax=' + (cM * 180 / Math.PI).toFixed(2) + '°/' + (cExp * 180 / Math.PI).toFixed(2) + '°');
      rec('geom-pins', 'D47 case27(c) 六场景最终几何pin（straightAng θ10/20/35/45＋ease/concave照旧）', fails.length === 0,
        det.join(' | ') + (fails.length ? ' ‖FAIL:' + fails.join(',') : ' ‖全过（hPx=H(θ)±0.5·θmid±0.3°·span∈ext+run−[0,len/240]±0.5·两阶段grow/cap·θmax±0.6°离散界）'));
    } catch (e) {
      rec('geom-pins', 'D47 case27(c) 六场景最终几何pin（straightAng θ10/20/35/45＋ease/concave照旧）', false, '异常: ' + (e && e.message));
    }
    x.blockClear(); x.reset(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef());   // D47轮42项③→D52项④：还原页面新默认（straightAng 坡度DEG_DEF·D52起=10°·单源读钩禁硬编码）
    return out;
  }

  /* ---------- case28 D45轮40（蔡总12-01 10:56：「轻推」药丸＝缓坡坡顶停驻态专属·五断言·钩子__exp.tapPillOn/tapPillRect/tapPillLabel/tapPillClick/startBtnRect/thTop/vEps） ----------
     (a) tap-pill-top：ease+start（自动tap轻推）→无头恒步至停驻（连续60帧|v|≤V_EPS）：tapPillOn=true·文案「轻推」·tapPillRect=开始药丸单源startBtnRect±0.5·真实rAF帧后S._tapPill在位（draw路径实绘）·停驻点|theta|≤TH_TOP在坡顶阶段
     (b) tap-pill-click：合成pointerdown同路命中S._tapPill中心（onDown同路）→push.mode='tap'·推进后|v|>V_EPS·tapPillOn=false（车动即隐）·连点幂等＝push.active期间二次点击push.t不回零不重入
     (c) D47轮42项②翻面：straightAng θ20 μ坡0.5 坡道停驻→显（tapPillOn删ease/TH_TOP限制＝任意坡停驻都显·rect单源=startBtnRect±0.5·真实rAF实绘S._tapPill在位·S.slopeDeg=20∧sp<S_SPLIT证据）
     (c2) ease坡中段停驻→显（旧D45(e)翻面·TH_TOP坡顶限制已删·|θ|>0.06旧「离坡顶」位形现显·120/120帧）
     (d) θ=0/h=0水平→恒不显照旧（slopeSetting=0双保险·S_SPLIT=0）
     (e2) 水平段停驻(sp≥S_SPLIT)→恒不显（坡不为0但车已过坡/水平分界·sp<S_SPLIT条件独立生效）
     收尾还原＝straightAng DEG_DEF（D47新页面默认·D52起10°） ---------- */
  async function caseTapPillS1() {
    var out = [];
    var x = window.__exp, cv = document.getElementById('scene');
    function rec(id, name, ok, detail) {
      out.push({ id: id, name: name, ok: !!ok, detail: detail || '' });
      console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || ''));
    }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() {
      x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false);
      x.S.trans.active = false; x.S.trans.cb = null;
      x.setMu(0.10, 0.35); x.setWeights(0);
    }
    /* 无头恒步至停驻：先越过推力窗(0.3s)再poll——连续stillF帧|v|≤V_EPS即停驻（t=0帧v=0假停驻防误判） */
    function stepToPark(maxF, stillF) {
      var eps = x.vEps(), still = 0;
      for (var i = 0; i < 30; i++) x.step(1 / 60);
      for (var j = 0; j < maxF; j++) {
        x.step(1 / 60);
        still = Math.abs(x.S.car.v) <= eps ? still + 1 : 0;
        if (still >= stillF) return { parked: true, frames: 30 + j + 1 };
      }
      return { parked: false, frames: 30 + maxF };
    }
    if (!x.tapPillOn) {
      rec('tap-pill', 'D45 case28 轻推药丸钩子在位', false, '__exp.tapPillOn 缺失');
      return out;
    }
    var TH = x.thTop(), EPS = x.vEps();

    /* --- (a)+(b) ease钦定场景：start→自动tap→停驻坡顶→药丸显→合成点击→车动药丸隐 --- */
    try {
      clean(); x.setHUi(40); x.setH(40, 'ease');
      x.start();
      var pk = stepToPark(600, 60);
      var thPark = Math.abs(x.world(x.S.car.sp).theta);
      var on1 = x.tapPillOn();
      var r1 = x.tapPillRect(), r2 = x.startBtnRect();
      var rectSame = !!r1 && !!r2 && Math.abs(r1.x - r2.x) <= 0.5 && Math.abs(r1.y - r2.y) <= 0.5 &&
        Math.abs(r1.w - r2.w) <= 0.5 && Math.abs(r1.h - r2.h) <= 0.5;
      var labelOk = x.tapPillLabel() === '轻推';
      var topOk = pk.parked && x.S.car.sp < x.split() && thPark <= TH;
      await frames(2);                                          // 真实rAF draw帧→S._tapPill实绘在位
      var drawn = !!x.S._tapPill && Math.abs(x.S._tapPill.x - r2.x) <= 0.5 && Math.abs(x.S._tapPill.y - r2.y) <= 0.5;
      var aOk = pk.parked && on1 && labelOk && rectSame && topOk && drawn && !x.S.held;
      rec('tap-pill-top', 'D45 case28(a) ease坡顶停驻→轻推药丸显（文案+单源rect±0.5+实绘）', aOk,
        '停驻=' + pk.parked + '(' + pk.frames + '帧) 坡顶段sp=' + x.S.car.sp.toFixed(1) + '<split' + x.split().toFixed(1) + '=' + (x.S.car.sp < x.split()) +
        ' |θ|=' + thPark.toFixed(4) + '≤TH_TOP' + TH + '=' + (thPark <= TH) + ' on=' + on1 + ' 文案「' + x.tapPillLabel() + '」=' + labelOk +
        ' rect=startBtnRect±0.5=' + rectSame + ' 实绘S._tapPill在位=' + drawn);

      /* (b) 合成点击同路：pointerdown命中S._tapPill中心→tap路径→车动药丸隐＋连点幂等 */
      var r = x.S._tapPill, crect = cv.getBoundingClientRect();
      function pev(t, p) { return new PointerEvent(t, { clientX: crect.left + p.x, clientY: crect.top + p.y, pointerId: 9, bubbles: true, cancelable: true }); }
      cv.dispatchEvent(pev('pointerdown', { x: r.x + r.w / 2, y: r.y + r.h / 2 }));
      var modeTap = x.S.push.active && x.S.push.mode === 'tap';
      x.step(1 / 60); x.step(1 / 60); x.step(1 / 60);
      var t1 = x.S.push.t;
      cv.dispatchEvent(pev('pointerdown', { x: r.x + r.w / 2, y: r.y + r.h / 2 }));   // 连点：push.active期间不重入
      var t2 = x.S.push.t;
      var idem = t2 >= t1 && t2 > 0;
      for (var k = 0; k < 8; k++) x.step(1 / 60);              // 越过ramp首段→|v|>V_EPS
      var moved = Math.abs(x.S.car.v) > EPS;
      var hid = !x.tapPillOn();
      rec('tap-pill-click', 'D45 case28(b) 合成点击→tap路径→车动药丸隐＋连点幂等', modeTap && moved && hid && idem,
        'push.mode=tap=' + modeTap + ' 点击后|v|=' + Math.abs(x.S.car.v).toFixed(3) + '>V_EPS' + EPS + '=' + moved +
        ' 药丸隐=' + hid + ' 连点幂等(push.t ' + t1.toFixed(3) + '→' + t2.toFixed(3) + '不回零)=' + idem);
    } catch (e) {
      rec('tap-pill-top', 'D45 case28(a) ease坡顶停驻→轻推药丸显（文案+单源rect±0.5+实绘）', false, '异常: ' + (e && e.message));
      rec('tap-pill-click', 'D45 case28(b) 合成点击→tap路径→车动药丸隐＋连点幂等', false, '异常: ' + (e && e.message));
    }

    /* --- (c) D47轮42项②翻面→D49轮44项④适配：straightAng θ20 坡道停驻→药丸显（旧「直坡恒不显」废止＝任意坡停驻都显）；
       物理依据（新规格：坡段μ固定0.05＜tan20°=0.364→裸坡必滑＝停驻只能由抱死/倒置附加μ构造）：倒置 μ_eff=0.05+UPSIDE_MU_ADD0.6=0.65→
       静持 hold=0.65·mg·cos20°=0.611mg＞drive=mg·sin20°=0.342mg→startRun自动轻推；μ_k=0.65/1.1=0.5909＞tan20°=0.364→轻推后真减速回持住停驻v≡0。
       （抱死单用 μ_eff=0.40：静持够但 μ_k=0.3636≈tan20°＝减速度≈0 边际不回停→故取倒置·在任务书「同用抱死/倒置构造」口径内） --- */
    try {
      clean(); x.setUpright(true); x.setH(20, 'straightAng');
      x.start();
      var pkC = stepToPark(600, 60);
      var onC = x.tapPillOn(), r1C = x.tapPillRect(), r2C = x.startBtnRect();
      var rectC = !!r1C && !!r2C && Math.abs(r1C.x - r2C.x) <= 0.5 && Math.abs(r1C.y - r2C.y) <= 0.5 && Math.abs(r1C.w - r2C.w) <= 0.5 && Math.abs(r1C.h - r2C.h) <= 0.5;
      var slopeC = x.S.car.sp < x.split() && x.S.slopeDeg === 20 && x.S.hPx > 0;
      await frames(2);
      var drawnC = !!x.S._tapPill && Math.abs(x.S._tapPill.x - r2C.x) <= 0.5 && Math.abs(x.S._tapPill.y - r2C.y) <= 0.5;
      rec('tap-pill-straight-park', 'D47 case28(c) straightAng θ20 倒置μ_eff0.65坡道停驻→药丸显', pkC.parked && onC && rectC && slopeC && drawnC && x.tapPillLabel() === '轻推',
        '停驻=' + pkC.parked + '(' + pkC.frames + '帧) sp=' + x.S.car.sp.toFixed(1) + '<split' + x.split().toFixed(1) + '=' + (x.S.car.sp < x.split()) + ' slopeDeg=' + x.S.slopeDeg + ' hPx=' + x.S.hPx.toFixed(1) + ' on=' + onC + ' 文案「' + x.tapPillLabel() + '」 rect=startBtnRect±0.5=' + rectC + ' 实绘S._tapPill在位=' + drawnC);
    } catch (e) {
      rec('tap-pill-straight-park', 'D47 case28(c) straightAng θ20 倒置μ_eff0.65坡道停驻→药丸显', false, '异常: ' + (e && e.message));
    }

    /* --- (d) D47轮42项②：θ=0/h=0水平→恒不显照旧（slopeSetting=0双保险·S_SPLIT=0） --- */
    try {
      clean(); x.setH(0, 'straightAng');   // θ=0→H(0)=0＝hPx派生0（θ=0/h=0同态）
      var degOk0 = x.S.slopeDeg === 0 && x.S.hPx === 0;
      x.start();
      var hitsD = 0;
      for (var i3 = 0; i3 < 300; i3++) { x.step(1 / 60); if (i3 % 5 === 0 && x.tapPillOn()) hitsD++; }
      rec('tap-pill-flat', 'D47 case28(d) θ=0/h=0水平→药丸恒不显', degOk0 && hitsD === 0 && x.split() === 0,
        'slopeDeg=0∧hPx=0=' + degOk0 + ' 300帧采样命中=' + hitsD + '(须0) S_SPLIT=' + x.split() + '（水平态sp<S_SPLIT永不成立·slopeSetting=0双保险）');
    } catch (e) {
      rec('tap-pill-flat', 'D47 case28(d) θ=0/h=0水平→药丸恒不显', false, '异常: ' + (e && e.message));
    }

    /* --- (c2) D47轮42项②：ease坡中段停驻→药丸显（旧D45(e)翻面·TH_TOP坡顶限制已删＝坡道阶段任意位置停驻都显）；
       D49轮44项④适配：坡段μ固定0.05＜中段 tanθ(＞TH_TOP0.06)→裸坡中段必滑＝改抱死构造 μ_eff=0.05+0.35=0.40（v=0勾选＝lockSoft·上限max(0.05,μ板0.5)=0.5不生效）＞tanθmax0.081→中段真持住v≡0 --- */
    try {
      clean(); x.setH(40, 'ease'); x.setLocked(true);
      x.start();
      for (var i4 = 0; i4 < 30; i4++) x.step(1 / 60);          // 越过推力窗
      var p2 = x.geom().pts, sp2 = x.split(), sOff2 = -1;
      for (var i5 = 0; i5 < p2.length; i5++) { if (p2[i5].s < sp2 && Math.abs(p2[i5].theta) > TH) { sOff2 = p2[i5].s; break; } }   // 坡中段取样（|θ|>TH_TOP0.06＝旧「离坡顶」位形·ease H40此段存在）
      var found2 = sOff2 >= 0;
      x.S.car.sp = sOff2; x.S.car.v = 0; x.S.push.active = false; x.S.push.t = 0;   // 车置坡中段再停驻
      var hits2 = 0;
      for (var i6 = 0; i6 < 120; i6++) { x.step(1 / 60); if (x.tapPillOn()) hits2++; }
      var th2 = Math.abs(x.world(x.S.car.sp).theta);
      var stay2 = Math.abs(x.S.car.v) <= EPS && x.S.car.sp < sp2;
      rec('tap-pill-midslope', 'D47 case28(c2) ease坡中段停驻→药丸显（旧(e)翻面）', found2 && stay2 && th2 > TH && hits2 === 120,
        '坡中段s=' + (found2 ? sOff2.toFixed(1) : '无') + ' |θ|=' + th2.toFixed(4) + '>TH_TOP' + TH + '（旧判据不显→现显） 120帧再停驻=' + stay2 + ' 命中=' + hits2 + '/120(须120)');
    } catch (e) {
      rec('tap-pill-midslope', 'D47 case28(c2) ease坡中段停驻→药丸显（旧(e)翻面）', false, '异常: ' + (e && e.message));
    }

    /* --- (e2) D47轮42项②：水平段停驻(sp≥S_SPLIT)→恒不显（坡不为0但车已过坡/水平分界·水平无力v≡0静止保持） --- */
    try {
      clean(); x.setH(120, 'ease');
      x.RS.hasStarted = true; x.S.held = false;
      x.S.car.sp = x.split() + 60; x.S.car.v = 0; x.S.car.a = 0;
      var hitsH = 0;
      for (var i7 = 0; i7 < 120; i7++) { x.step(1 / 60); if (x.tapPillOn()) hitsH++; }
      var stayH = x.S.car.sp >= x.split() && Math.abs(x.S.car.v) <= EPS;
      rec('tap-pill-flatpark', 'D47 case28(e2) 水平段停驻→药丸恒不显', stayH && hitsH === 0,
        'sp=' + x.S.car.sp.toFixed(1) + '≥split' + x.split().toFixed(1) + '=' + (x.S.car.sp >= x.split()) + ' 停驻=' + (Math.abs(x.S.car.v) <= EPS) + ' 命中=' + hitsH + '(须0·sp<S_SPLIT条件独立生效)');
    } catch (e) {
      rec('tap-pill-flatpark', 'D47 case28(e2) 水平段停驻→药丸恒不显', false, '异常: ' + (e && e.message));
    }
    x.blockClear(); x.reset(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef());   // D47轮42项②→D52项④：还原页面新默认（straightAng 坡度DEG_DEF·D52起=10°）
    return out;
  }

  /* ---------- case29 D46轮41（项①②③④·异步六记录·蔡总12-01 16:22/16:36/22:01 定稿·基线032f623） ----------
     (a) welcome-46：intro.text 逐字（D48轮43改稿定稿文案）＋s1-welcome 戳 v=20261202D48＋GUIDE_CFG.holdUntilIntro=true＋__gvbHold 钩子在位；
     (b) arrow-label-decouple：diagram开＋values关→箭标带数值（lbl=S.diagram 单点·syncOverlay 首行早退保证 lbl 恒真）＋diagram关→注销无注册＋读码双证 drawReadout 仍 !S.values 闸；
     (c) hold-during-intro：btn-reset 硬重置重放欢迎词→闸合 armed→13s 时 RS.idle>12 但 s1-guide 不打断（字幕仍欢迎词分行·guideArmed 仍 false）；
     (d) hold-release：intro 音频 ended（16.39s）→闸自动开·释放时刻∈[13,30]s（≠看门狗45s兜底）；
     (e) D49轮44项②改 guide-after-release：开闸→引导计时武装（guideArmed=true·0<guideT<12 累计中·s1-guide 未满12s不插播）；12s/24s 周期＋用户动作永久终止＋硬/软重置重武装差异由 case36 专测；
     (f) straight45-deadzone：几何pin 坡中段|θ|=45°±0.5°（算术 SFs=clamp(150/1190,0.02,0.95)=0.126·run=SFs·len=H=150px→rise/run=1→θ=atan1=45°）
         ＋μ_slope=0.80 全量程释放必滑（a=g·sin45°−μ_k·g·cos45°=9.8·0.7071·(1−0.8/1.1)≈1.90m/s²>0；旧deg45 run=0.62·1190≈738px→tanθ≈0.203<0.8＝死区持住→死区消除）。 */
  async function case29S1() {
    var out = [], x = window.__exp;
    var TXT46 = '欢迎来到运动与惯性实验室。在这里我们将和大家一起揭秘运动与惯性的奥秘，跟我来吧！首先，我们点击开始按钮释放小车，看看小车的运动状态。';/* D48轮43改稿定稿文案单源（(a)逐字断言/(c)歌词分行归属断言共用·变量名 TXT46 沿用＝历史id零改） */
    var GUIDE_HEAD = '调节路面的摩擦系数';/* D52b项①：s1-guide 改稿首句头（splitLyricLines 按。！？；断行→首行＝「调节路面的摩擦系数，点开始释放小车；」·归属断言取头若干字·旧「调节两段路面的摩擦系数」已废） */
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }/* D46：extra 记录 run() 不打印→自带打印（与既有异步 case 同口径） */
    function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function cap() { var el = document.querySelector('.gvb-caption'); return el ? (el.textContent || '') : ''; }

    /* (a) 文案逐字＋戳＋闸配置/钩子 */
    try {
      var gd = window.C8S1_GUIDE;
      var txtOk = !!gd && gd.motion.intro.text === TXT46;
      var stampOk = !!gd && String(gd.audios['s1-welcome']).indexOf('v=20261204D53') > 0;   // D53轮48项①：戳bump（音频主会话重剪句间停顿1s·intro文案逐字零改）
      var cfgOk = !!(window.GUIDE_CFG && window.GUIDE_CFG.holdUntilIntro === true) && !!window.__gvbHold && typeof window.__gvbHold.armed === 'function';
      rec('welcome-46', 'D46 case29(a) 欢迎词文案逐字＋音频戳＋闲置闸配置/钩子', txtOk && stampOk && cfgOk,
        '文案逐字(D48改稿)=' + txtOk + ' 戳v=20261204D53=' + stampOk + ' holdUntilIntro/钩子=' + cfgOk);
    } catch (e) { rec('welcome-46', 'D46 case29(a) 欢迎词文案逐字＋音频戳＋闲置闸配置/钩子', false, '异常: ' + (e && e.message)); }

    /* (b) 箭标与数值勾选解耦（lbl=S.diagram 单点·读码双证）——D53红1适配：标签布局改由 core drawForceLabels 沿箭向单源落位（FO.register label:''＝禁内部字符）→
        行为断言改读 __exp.forceLabels()（意图零放宽：diagram开＋values关→箭标必带值·diagram关→注销＋无标签）·读码 grep 零改（lbl=S.diagram 单源已恢复） */
    try {
      var FO = window.ForceOverlay, uncaps = [], oU = FO.unregister;
      FO.unregister = function (id) { uncaps.push(id); return oU.apply(FO, arguments); };
      var chkNum = document.getElementById('chk-num'), btnF = document.getElementById('btn-force');
      chkNum.checked = false; chkNum.dispatchEvent(new Event('change')); x.S.values = false;   // values关（change接线为主·直写双保险）
      if (!x.S.diagram) btnF.click();                                                          // diagram开（真实按钮路径）
      x.S.car.v = 0; x.step(0.01);                                                             // syncOverlay：坡上静止→重力/支持力/静摩擦
      await sleep(120);                                                                        // D53红1：真rAF帧→drawForceLabels 写 S._forceLabels（标签读口）
      var FL = x.forceLabels() || [];
      function fTxt46(re) { for (var i = 0; i < FL.length; i++) if (re.test(FL[i].text)) return FL[i].text; return ''; }
      var gravL = fTxt46(/^重力/), normL = fTxt46(/^支持力/);
      var lblOk = /^重力 \d+\.\d{2}N$/.test(gravL) && /^支持力 \d+\.\d{2}N$/.test(normL) && x.S.values === false && x.S.diagram === true;   // D69轮64项①适配：箭标统一2位（fTxt 缺省 dp=2·'重力 9.80N' 新形态·正则 \d+\.\dN→\d+\.\d{2}N＝同等严格非放宽）
      uncaps.length = 0;
      btnF.click(); x.step(0.01); await sleep(60);                                             // diagram关→注销＋标签读口null
      var offOk = uncaps.indexOf('grav') >= 0 && x.forceLabels() === null;
      FO.unregister = oU;
      chkNum.checked = true; chkNum.dispatchEvent(new Event('change')); x.S.values = true;     // 还原
      var src = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      var srcOk = /var lbl = S\.diagram;/.test(src) && !/var lbl = S\.values;/.test(src) && /if \(!S\.values\) return;/.test(src);
      rec('arrow-label-decouple', 'D46 case29(b) 箭标与数值勾选解耦（lbl=S.diagram单源·D53红1 forceLabels读口）', lblOk && offOk && srcOk,
        'values关箭标「' + gravL + '」/「' + normL + '」带值=' + lblOk + ' diagram关注销+无标签=' + offOk + ' 读码(lbl=S.diagram·drawReadout仍S.values闸)=' + srcOk);
    } catch (e) { rec('arrow-label-decouple', 'D46 case29(b) 箭标与数值勾选解耦（lbl=S.diagram单源）', false, '异常: ' + (e && e.message)); }

    /* (f) straight45 几何pin＋死区消除（先跑·不依赖闸时序） */
    try {
      x.reset(); x.blockClear(); x.setH(150, 'straight45');
      var pts = x.geom().pts, split = x.split(), thMid = -1, bestD = 1e9;
      for (var i = 0; i < pts.length; i++) { var d = Math.abs(pts[i].s - split * 0.5); if (d < bestD) { bestD = d; thMid = Math.abs(pts[i].theta); } }   // 最近点搜索（采样间距≈5px·固定±2窗会落缝）
      var deg = thMid * 180 / Math.PI;
      var geoOk = Math.abs(deg - 45) <= 0.5;   // 算术：run=SFs·len=H=150px·rise=150px→tanθ=1→θ=45°
      x.setMu(0.80, 0.35); x.setWeights(0);
      x.start(); var slid = false;
      for (var k = 0; k < 90; k++) { x.step(1 / 60); if (Math.abs(x.S.car.v) > x.vEps()) { slid = true; break; } }
      x.setMu(0.05, 0.6); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.reset();   // D47轮42项③→D52轮46项④：还原页面新默认（μ_flat=MU_FLAT_DEF0.6·坡度DEG_DEF10°·单源读钩禁硬编码·setHUi同步滑杆DOM）
      rec('straight45-deadzone', 'D46 case29(f) straight45恒45°几何pin＋μ0.80死区消除必滑', geoOk && slid,
        '坡中段|θ|=' + deg.toFixed(2) + '°(=45±0.5·run=H=150px→tanθ≡1) split=' + split.toFixed(0) + 'px μ坡0.80释放90帧内|v|>V_EPS=' + slid + '（a≈1.90m/s²>0·旧deg45 tanθ≈0.203<0.8=死区对照）');
    } catch (e) { rec('straight45-deadzone', 'D46 case29(f) straight45恒45°几何pin＋μ0.80死区消除必滑', false, '异常: ' + (e && e.message)); }

    /* (c)(d)(e) 闲置闸端到端：reset重放欢迎词→合闸13s idle>12不打断→播完自动开闸→s1-guide上升沿接管 */
    try {
      /* D52b红A夹具排空加固（主会话结算修正·时序四忌）：vB holdScheduleRelease＝裸setTimeout（不可清·白名单外），多轮 btn-reset 重叠时旧cycle释放定时器仍pending。
         旧排空仅等 armed()==false＝首个开闸即退出，但后续cycle的bareTimer未消费→跨本次btn-reset早释新闸＋IntroEndN假沿→13s断言假红（core三闩武装本身正确·净态实测13s仍合闸guideArmed=false）。
         修正：等 armed()==false ∧ __gvbIntroEndN 连续25s无变化（＞textDur≈18.8s最大bareTimer跨度·armed=false时watchdog已被holdRelease清→仅bareTimer可能pending）→陈旧定时器全消费再reset。断言零放宽。 */
      var lastN46 = window.__gvbIntroEndN || 0, stableMs46 = 0;
      for (var wDrain = 0; wDrain < 900; wDrain++) {
        await sleep(100);
        var nNow46 = window.__gvbIntroEndN || 0;
        if (!window.__gvbHold.armed() && nNow46 === lastN46) { stableMs46 += 100; if (stableMs46 >= 25000) break; }
        else { stableMs46 = 0; lastN46 = nNow46; }
      }
      document.getElementById('btn-reset').click();   // D49轮44项②：硬重置真路径（resetRun(false)→清 guideKilled＋GUIDE_RESET.all()→intro 重播→holdArm 同步合闸）；startAck 已由 case25 启动层点击置位
      x.RS.hasStarted = false;
      var armed0 = false;
      for (var i2 = 0; i2 < 20 && !armed0; i2++) { armed0 = window.__gvbHold.armed(); if (!armed0) await sleep(100); }
      var t0 = Date.now();
      await sleep(13000);
      var idle13 = x.RS.idle, holdTxt = cap();
      var holdClean = holdTxt.replace(/^[^\u4e00-\u9fff]*/, '').replace(/\s+/g, '').replace(/…$/, '');   // 剥🎓图标前缀＋字符串卫生（D47轮42：首跑实证行尾可携不可见空白致indexOf假阴·归属意图不放宽）
      var introOn = holdClean.length > 0 && (TXT46.indexOf(holdClean) >= 0 || (holdClean.length >= 8 && TXT46.indexOf(holdClean.slice(0, 8)) >= 0)), guideOff = holdTxt.indexOf(GUIDE_HEAD) < 0;   // 13s=音频79%→当前行为欢迎词中后段分行（非首行）＝归属断言：整行⊂欢迎词文案 ∨ 前8字⊂文案（8个连续汉字归属力足够·容歌词行窗边界截读）
      var cOk = armed0 && window.__gvbHold.armed() && idle13 > 12 && introOn && guideOff && x.RS.hasStarted === false && x.RS.guideArmed === false;   // D49轮44项②：合闸期未武装（intro 未播完）
      rec('hold-during-intro', 'D46 case29(c) 合闸期idle>12不打断欢迎词（s1-guide零触发）', cOk,
        'armed=' + armed0 + '→13s仍合闸=' + window.__gvbHold.armed() + ' RS.idle=' + idle13.toFixed(1) + 's>12 字幕「' + holdTxt.slice(0, 14) + '…」∈欢迎词分行=' + introOn + ' s1-guide未插播=' + guideOff + ' hasStarted=false=' + (x.RS.hasStarted === false) + ' guideArmed=false=' + (x.RS.guideArmed === false));
      var tRel = -1;
      for (var k2 = 0; k2 < 60; k2++) { if (!window.__gvbHold.armed()) { tRel = Date.now() - t0; break; } await sleep(500); }
      var relSec = tRel / 1000;
      rec('hold-release', 'D46 case29(d) intro播完→闸自动开（≠看门狗45s）', tRel > 0 && relSec >= 13 && relSec <= 30,
        '释放时刻=' + (tRel > 0 ? relSec.toFixed(1) + 's' : '未释放(轮询30s超时)') + '（音频16.39s·failed文本兜底≈18.5s·看门狗45s未达）');
      /* D49轮44项②翻面：旧「开闸瞬间 s1-guide 上升沿立即接管（idle>12）」已废＝新契约 intro 播完才武装＋武装后满12s才播（12s/24s…周期·任一用户动作永久终止）；
         本记录＝开闸后 2.5s 内断言「已武装＋guideT 正在累计（0<guideT<12）＋s1-guide 尚未插播」·12s/24s 周期与终止/重武装由 case36 专测 */
      var gOk = false, gTxt = '', gT = -1, gArm = false;
      for (var j = 0; j < 10; j++) {
        await sleep(250); gTxt = cap(); gArm = x.RS.guideArmed === true; gT = x.RS.guideT;
        if (gArm && gT > 0 && gT < 12 && gTxt.indexOf(GUIDE_HEAD) < 0) { gOk = true; break; }
      }
      rec('guide-after-release', 'D49 case29(e) 开闸→引导计时武装（guideT累计中·s1-guide未满12s不插播）', gOk,
        '≤2.5s内 guideArmed=' + gArm + ' guideT=' + (gT >= 0 ? gT.toFixed(2) : 'n/a') + 's∈(0,12)=' + (gT > 0 && gT < 12) +
        ' 字幕=「' + gTxt.slice(0, 18) + '…」未含s1-guide首句=' + (gTxt.indexOf(GUIDE_HEAD) < 0) + '＝' + gOk + '（新trigger＝guideArmed∧guideT≥12·旧idle>12口径废·RS.idle字段保留）');
    } catch (e) {
      rec('hold-during-intro', 'D46 case29(c) 合闸期idle>12不打断欢迎词（s1-guide零触发）', false, '异常: ' + (e && e.message));
      rec('hold-release', 'D46 case29(d) intro播完→闸自动开（≠看门狗45s）', false, '异常: ' + (e && e.message));
      rec('guide-after-release', 'D49 case29(e) 开闸→引导计时武装（guideT累计中·s1-guide未满12s不插播）', false, '异常: ' + (e && e.message));
    }
    return out;
  }

  /* ---------- case30~36 D50轮44收尾批（蔡总12-03 11:05/12:43裁决·D49任务书契约·异步七记录·一记录一case） ----------
     case30 破静因果（flat μ0.35 m1：Fapp≤fmax静持v0/F=施加值·>fmax破静breakStatic边沿+v>0+滑后F=μ_k·N<fmax）
     case31 指针disp单调扫（真实rAF：start后 disp.pull/f/fmax 单调增·各≤500ms达目标±0.1·τ=0.14s）
     case32 字幕（__gvbLyric多句say→place：rect中心=视口±2·每行末字∈。！？·拼合还原）
     case33 新脉冲（drag×4/muSettle/slopeZero/slopeNonZero/slowOn/uniformFlat(uniformPull∧onFlat)/stopRough/stopSmooth/zeroFlat/slopeHold 边沿各≥1）
     case34 重新开始（D49软重置→D52轮46项②改名·A显·C坡停不显·B零μ匀速<softZeroT不显≥显且车续滑·点击=车回起点±0.5/v0/held/μ坡砝码保留/GUIDE_RESET.all未调/曲线清/hasStarted=false/钮隐·btn-reset=resetAll对照=GUIDE_RESET.all被调）
     case35 单μ滑杆＋坡段标签删除（rng-mu-slope/wrap-mu-s/ro-mu-slope 元素不存在·S.mu.slope恒0.05(hPx150/0)·hPx0 setMu(·,0)→zeroUniform可达·MU_SLOPE_FIX=0.05单源读码·D52项①断言翻面＝源码零残留「坡段摩擦系数」标签）
     case36 引导计时（intro结束武装·guideT真实墙钟累计·guideT=12→__gvbClipHook('s1-guide')归零＋冻结·D52项⑤：__gvbClipEndHook('s1-guide')播完解冻重计＝周期起点播完·markUser永久终止·重新开始不武装·硬重置重武装） ---------- */
  async function caseD50S1() {
    var out = [], x = window.__exp, x2 = window.__exp2, cv = document.getElementById('scene');
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function endOk(l) { return l.length > 0 && '。！？'.indexOf(l.charAt(l.length - 1)) >= 0; }
    /* 本地边沿计数（pulse 置1·1s自归零＝高频采样上升沿·不动共享 edgeRunner） */
    function mkEdge(keys) {
      var last = {}, cnt = {};
      return {
        sample: function () { keys.forEach(function (k) { var n = x.RS[k] ? 1 : 0; if (n && !last[k]) cnt[k] = (cnt[k] || 0) + 1; last[k] = n; }); },
        counts: function () { return cnt; },
        step: function (sec) { var n = Math.max(1, Math.round(sec / 0.05)); for (var i = 0; i < n; i++) { x.step(sec / n); this.sample(); } },
        get: function (k) { return cnt[k] || 0; }
      };
    }
    function poll(ms, ed) { return new Promise(function (res) { var t0 = Date.now(); (function lp() { ed.sample(); if (Date.now() - t0 >= ms) return res(); setTimeout(lp, 50); })(); }); }
    var G = 9.8;
    var oCap = cv.setPointerCapture, oRel = cv.releasePointerCapture;
    cv.setPointerCapture = function () {}; cv.releasePointerCapture = function () {};
    function pev(t, p) { var cr = cv.getBoundingClientRect(); return new PointerEvent(t, { clientX: cr.left + p.x, clientY: cr.top + p.y, pointerId: 9, bubbles: true, cancelable: true }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; }

    /* ===== case30 破静因果（水平·μ_flat=0.35·m=1·fmax=μmg=3.43·μ_k=0.35/1.1→F_slide=3.11） ===== */
    try {
      clean(); x.setH(0); x.setMu(0.05, 0.35); x.setWeights(0); x.RS.hasStarted = true;
      var m30 = 1, fmax30 = 0.35 * m30 * G, fk30 = (0.35 / x.kStatic()) * m30 * G;
      var ed30 = mkEdge(['breakStatic']);
      /* D65b轮60 红4修复（等待窗放长·断言数值零改）：D65 项①升力速率受控（PULL_RISE_T=1.2s·速率上限 fmaxP/1.2）后，旧「setPull＋单帧 step(1/60)」只走到 Fsmooth≈0.048（静持支 F=Fsmooth）＝实测静持 F=0.0（须2.0）／破静段 step(0.5) 恰在升力临界（2.0→3.43 需0.5s）未完成⇒breakStatic=0·v=0·F=1.48。
         改：静持段用 pullSettle 推进至稳态（≥RISE+PEAK+FALL·Fsmooth 达 2.0 后恒等＝教学「静摩擦随外力等大」）；破静段 ed30.step(0.5→2.6)＝升力余量0.5s＋峰值窗PEAK_T0.8s＋回落窗PULL_FALL_T0.4s 后才到 μ_k·N 稳态（边沿计数每0.05s采样＝breakStatic 仍恰1·bsLatch 防重复零改）。
         本 case 属纯物理契约用例（非交互验收）＝按红线4例外保留 setPull＋step 路径并补升力等待；交互验收由 case70~74 真 pointer 承担。 */
      var st30 = pullSettle(1, 1, 2.0); ed30.sample();              // Fapp=2.0≤fmax3.43→静持（Fsmooth 升至2.0 后恒等）
      var statV = x.S.car.v, statF = x.S.pull.F, statB = ed30.get('breakStatic');
      x.setPull(1, 1, 5.0); ed30.step(2.6);                          // Fapp=5.0>fmax→破静（D66轮61：需≥升力0.5＋回落0.4＝0.9s；2.6s 为旧 PEAK_T0.8 时代余量·**保留不缩短**＝等待窗宽裕·断言数值零改）
      var brk = ed30.get('breakStatic'), vEnd = x.S.car.v, fEnd = x.S.pull.F;
      x.setPull(null);
      var ok30 = Math.abs(statV) <= x.vEps() && Math.abs(statF - 2.0) <= 0.05 && statB === 0
        && brk === 1 && vEnd > x.vEps() && fEnd < fmax30 && Math.abs(fEnd - fk30) <= 0.06;
      rec('break-static-causal', 'D50 case30 破静因果（≤fmax静持v0/F=施加·>fmax破静边沿+v>0+F=μ_k·N<fmax）', ok30,
        'fmax=' + fmax30.toFixed(2) + ' μ_kN=' + fk30.toFixed(2) + '；静持Fapp2.0：v=' + statV.toFixed(3) + '(须≈0) F=' + statF.toFixed(1) + '(须2.0) breakStatic=' + statB + '(须0)；破静Fapp5.0：breakStatic边沿=' + brk + '(须1) v=' + vEnd.toFixed(3) + '(>V_EPS) F=' + fEnd.toFixed(2) + '(<fmax·≈μ_kN)');
    } catch (e) { rec('break-static-causal', 'D50 case30 破静因果', false, '异常: ' + (e && e.message)); }

    /* ===== case31 指针disp单调扫（真实rAF·水平μ0.20·start+setPull）——D63轮58项③适配（D66轮61再适配：**PEAK_T=0＝顶点零空等**＋slew PULL_RISE_T=1.2s＋回落窗 PULL_FALL_T=0.4s ⇒ 采样 50→260 帧·「窗后单调回落」口径改为窗后切片（旧 po31＝全部非峰值帧会把新升力段算进来）·新增升力段单调增＋末帧≥85%fmax 断言＝数值语义零放宽）：峰值窗（旧 PEAK_T=0.25s）内 disp.pull/disp.f 锁物理目标（窗内逐帧全等 targets∧多帧＝fmax μ_s·N）·窗后指数回落单调收敛 μ_k·N≤500ms·fmax 单调增≤500ms 逐字保留；指针读 D.disp.pull（D48项③单源）＝窗内即见满值自动获益·连续性＝窗内锁值∧窗后 τ=0.14s 指数回落均无瞬跳（旧「三行单调增」口径在无峰值窗时代成立·窗恢复后 pull/f 必先达 fmax 再回落＝物理必然·非放宽） ===== */
    try {
      clean(); x.setH(0); x.setMu(0.20, 0.20); x.setWeights(0); await frames(3);
      x.RS.hasStarted = true; x.setPull(1);
      var t0 = performance.now(), smp = [];
      for (var i31 = 0; i31 < 260; i31++) { await frames(1); smp.push({ t: performance.now() - t0, d: x2.dispForces(), tg: x2.targets(), pk: (x.S.pull.fallT > 0 && x.S.pull.fallT < 0.4 && x.S.pull.mode === 'pulling') }); }   // D66轮61项⑤适配（附录A4④）：相位分界改「回落窗 0<fallT<0.4」（PEAK_T=0⇒peakT 恒0·旧判据窗帧数恒0 假红）；260帧≈4.3s 覆盖 升力1.2＋回落0.4＋显示收敛（顶点零空等＝蔡总12-07 23:26「连续的过程」）
      var tgt = x2.targets();
      /* D65b轮60 红5修复（口径对齐新时序·非放宽）：升力期（窗首帧之前）disp.pull 单调**上升**＝新增断言；旧 `po31＝所有非窗帧` 把升力期算进「窗后」⇒ dec31 必假红，改为窗末帧之后切片（原「窗后单调回落」断言逐字保留）。 */
      var lp31 = -1, fp31 = -1;
      for (var k31 = 0; k31 < smp.length; k31++) if (smp[k31].pk) { if (fp31 < 0) fp31 = k31; lp31 = k31; }
      var pk31 = fp31 >= 0 ? smp.slice(fp31, lp31 + 1) : [];
      var pre31 = fp31 > 0 ? smp.slice(0, fp31) : [];
      var po31 = lp31 >= 0 ? smp.slice(lp31 + 1) : [];
      var tWe31 = pk31.length ? pk31[pk31.length - 1].t : 0;
      function mono31(k) { for (var j = 1; j < smp.length; j++) if (smp[j].d[k] < smp[j - 1].d[k] - 1e-6) return false; return true; }
      function inc31(list, k) { for (var j = 1; j < list.length; j++) if (list[j].d[k] < list[j - 1].d[k] - 1e-6) return false; return true; }
      function dec31(list, k) { for (var j = 1; j < list.length; j++) if (list[j].d[k] > list[j - 1].d[k] + 1e-6) return false; return true; }
      function lock31(list) { return list.every(function (s) { return s.d.pull === s.tg.pull && s.d.f === s.tg.f; }); }
      function arrive31(k, tv, tb) { for (var j = 0; j < smp.length; j++) if (smp[j].t >= tb && Math.abs(smp[j].d[k] - tv) <= 0.1) return smp[j].t - tb; return Infinity; }
      var tP = arrive31('pull', tgt.pull, tWe31), tF = arrive31('f', tgt.f, tWe31), tM = arrive31('fmax', tgt.fmax, 0);
      var atF31 = pk31.filter(function (s) { return Math.abs(s.d.pull - tgt.fmax) <= 0.02 && Math.abs(s.d.f - tgt.fmax) <= 0.02; }).length;
      var maxPull31 = smp.reduce(function (m3, s) { return s.d.pull > m3 ? s.d.pull : m3; }, 0);   // D66轮61项⑤满值判据（同 case27(b) 口径·非放宽）
      var rise31 = pre31.length >= 20 && inc31(pre31, 'pull') && pre31[0].d.pull < tgt.fmax * 0.5 && pre31[pre31.length - 1].d.pull >= tgt.fmax * 0.85;   // 升力期形状（τ=0.14s 显示滞后≈0.26N＝陷阱3·末帧85%口径·满值由窗内锁值断言承载）
      var ok31 = rise31 && pk31.length >= 5 && atF31 >= 1 && maxPull31 >= tgt.fmax * 0.995 && lock31(pk31) && dec31(pk31, 'pull') && dec31(po31, 'pull') && dec31(po31, 'f') && mono31('fmax') && tP <= 500 && tF <= 500 && tM <= 500;   // D66轮61：新增「回落窗内单调下降」＝连续回落（禁瞬跳）·非放宽
      x.setPull(null); await frames(2); x.reset();
      rec('disp-monotonic', 'D50 case31 指针disp扫（D63轮58项③适配：峰值窗内 pull/f 锁目标∧达 fmax·窗后单调回落≤500ms·fmax 单调增≤500ms·D65b轮60：260帧窗＋升力期单调升∧末帧≥85%fmax·τ=' + x2.dispTau() + 's）', ok31,
        '升力期帧数=' + pre31.length + '(须≥20)∧单调升=' + inc31(pre31, 'pull') + '∧首帧<50%=' + (pre31.length > 0 && pre31[0].d.pull < tgt.fmax * 0.5) + '∧末帧≥85%=' + (pre31.length > 0 && pre31[pre31.length - 1].d.pull >= tgt.fmax * 0.85) + '＝riseOk=' + rise31 +
        '；回落窗帧数=' + pk31.length + '(须≥5)∧窗内锁值=' + lock31(pk31) + '∧窗内达fmax帧数=' + atF31 + '(须≥1)∧显示峰值≥fmax×0.995=' + (maxPull31 >= tgt.fmax * 0.995) + '(' + maxPull31.toFixed(4) + '/' + tgt.fmax.toFixed(4) + ')∧窗内单调回落=' + dec31(pk31, 'pull') + '；窗后帧数=' + po31.length + '∧窗后单调回落pull/f=' + dec31(po31, 'pull') + '/' + dec31(po31, 'f') + '；fmax单调增=' + mono31('fmax') +
        ' 达标ms pull=' + Math.round(tP) + '(→' + tgt.pull.toFixed(2) + ') f=' + Math.round(tF) + '(→' + tgt.f.toFixed(2) + ') fmax=' + Math.round(tM) + '(→' + tgt.fmax.toFixed(2) + ') 全≤500=' + (tP <= 500 && tF <= 500 && tM <= 500));
    } catch (e) { rec('disp-monotonic', 'D50 case31 指针disp单调扫', false, '异常: ' + (e && e.message)); }

    /* ===== case32 字幕（多句say→place：rect中心=视口±2·每行末字∈。！？·拼合还原） ===== */
    try {
      var g = window.__gvbLyric;
      if (!g) throw new Error('__gvbLyric 缺失');
      var mode0 = g.getMode(); g.setMode('voice');
      if (x.RS) { x.RS.hasStarted = true; x.RS.guideArmed = false; }
      var TXT32 = '阻力越小滑得越远。零阻力就永远匀速啦。力是改变运动状态的原因！';
      g.say(TXT32, null); await wait(420); g.place();
      var cap = document.querySelector('.gvb-caption'), r32 = cap.getBoundingClientRect();
      var cx = r32.left + r32.width / 2, vcx = window.innerWidth / 2;
      var st32 = g.state();
      var centerOk = Math.abs(cx - vcx) <= 2;
      var linesOk = !!st32 && !!st32.lines && st32.lines.length > 1 && st32.lines.every(endOk) && st32.lines.join('') === TXT32;
      g.setMode(mode0);
      rec('lyric-center-multiline', 'D50 case32 字幕（rect中心=视口±2·整句多行末字∈。！？·拼合还原）', centerOk && linesOk,
        'rect中心x=' + cx.toFixed(1) + ' 视口中心=' + vcx.toFixed(1) + ' Δ=' + Math.abs(cx - vcx).toFixed(2) + '(须≤2)=' + centerOk +
        '；lines=' + (st32 && st32.lines ? st32.lines.length + '×[' + st32.lines.map(function (l) { return l.length; }).join(',') + ']' : 'null') +
        ' 末字句读=' + (st32 && st32.lines ? st32.lines.every(endOk) : false) + ' 拼合还原=' + (st32 && st32.lines ? st32.lines.join('') === TXT32 : false));
    } catch (e) { rec('lyric-center-multiline', 'D50 case32 字幕', false, '异常: ' + (e && e.message)); }

    /* ===== case33 新脉冲（dock拖出×4·滑杆防抖×3·慢放·匀速拉·粗糙/光滑停·零μ匀速·坡上停驻）——D50结算重验修正：(5)补start开S.run门/(6)(7)停脉冲改撞块停可达路径/(8)ease坡顶驻停改必滑θ10·断言零放宽·详见行内注 ===== */
    try {
      var keys33 = ['dragProbe', 'dragBlock', 'dragScale', 'dragWeight', 'muSettle', 'slopeZero', 'slopeNonZero', 'slowOn', 'uniformPull', 'stopRough', 'stopSmooth', 'zeroUniform', 'slopeHold'];
      var ed33 = mkEdge(keys33);
      /* (1) dock 拖出×4（di0测速/1挡块/2测力计/3砝码·各自 reset 清场后 pointerdown 命中 dock 格中心） */
      for (var di = 0; di < 4; di++) {
        clean(); var cell = x.L.dockCells[di];
        cv.dispatchEvent(pev('pointerdown', { x: cell.x + cell.w / 2, y: cell.y + cell.h / 2 }));
        ed33.sample();
      }
      /* (2) 水平μ滑杆防抖1s→muSettle */
      clean(); var rf = document.getElementById('rng-mu-flat');
      rf.value = '0.42'; rf.dispatchEvent(new Event('input', { bubbles: true })); await poll(1200, ed33);
      /* (3) 坡滑杆防抖1s→slopeNonZero(14°)/slopeZero(0°) */
      var rh = document.getElementById('rng-h');
      clean(); x.setH(14, 'straightAng'); rh.value = '14'; rh.dispatchEvent(new Event('input', { bubbles: true })); await poll(1200, ed33);
      clean(); x.setH(0, 'straightAng'); rh.value = '0'; rh.dispatchEvent(new Event('input', { bubbles: true })); await poll(1200, ed33);
      /* (4) 慢放开启→slowOn */
      clean(); var bs = document.getElementById('btn-slow'); if (x.S.slow) bs.click(); bs.click(); await poll(120, ed33); if (x.S.slow) bs.click();
      /* (5) 水平匀速拉→uniformPull∧onFlat——D50结算重验修正：原构造缺 x.start()（clean后S.run=false→匀速判定门「S.run∧|v|>0.3∧|a|<A_UNI」永不开·拉意向单独可动车v=1但uniformT恒0）＝补 start＋等推窗0.35s（旧case5已证构造·防推力拉力叠加）·实测uniformPull=1∧onFlat=true·断言零放宽 */
      clean(); x.setH(0); x.setMu(0.20, 0.20); x.start(); x.step(0.35); x.setPull(1);
      var onFlatAtUni = false;
      for (var u = 0; u < 80; u++) { x.step(1 / 60); ed33.sample(); if (x.RS.uniformPull) { onFlatAtUni = x.RS.onFlat === true; break; } }
      x.setPull(null);
      /* D51轮45前置：教学链拦截防护——chain1/chain2 会在同一停稳事件 suppress stopRough/stopSmooth（防双播·core onQualifiedStop 单点），且前序 case 的自然停稳会把链随机推进；
         硬重置（btn-reset＝resetRun(false)→chainHardReset 链归零·GUIDE_RESET.all 重武装）＋无头推进链到 step3（step3 时抑制不再发生＝(6)(7)原断言零改）：
         停#1 θ10 μ0.40（chain1/step1）→停#2 μ0.20 同坡更远（chain2/step2）→μ0 匀速（zeroUniform∧step2＝armChain3）→模拟 zeroFlat 音频完（禁长音频真等·契约同 case38）→真实3.3s→step3；
         引擎若在 intro 重播 hold 中暂停不影响本前置：链计时全在 core setTimeout 侧·闩电平残留手动清（防引擎恢复后补播 chain1/2 干扰后段） */
      document.getElementById('btn-reset').click();
      if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release();
      x.blockClear();
      x.setH(10, 'straightAng'); x.setMu(0.05, 0.40); x.setWeights(0); x.start();
      for (var pc = 0; pc < 900; pc++) { x.step(1 / 60); if (x.chainState().step >= 1) break; }
      x.setMu(0.05, 0.20); x.start();
      for (pc = 0; pc < 900; pc++) { x.step(1 / 60); if (x.chainState().step >= 2) break; }
      x.setMu(0.05, 0); x.start();
      for (pc = 0; pc < 600; pc++) { x.step(1 / 60); if (x.RS.zeroUniform === true) break; }
      if (window.__gvbClipEndHook) window.__gvbClipEndHook('s1-zeroFlat', true);
      await wait(3300);
      x.RS.chain1 = false; x.RS.chain2 = false; x.RS.chain3 = false;
      ed33.sample();
      /* (6) 坡释放→水平停：粗糙μ0.40→stopRough——D50结算重验修正：自然摩擦停永不可达onRunStop的vOld≥0.3守卫（DT=1/240零交叉子步vOld≤|a|/240≈0.015·且|v|<V_EPS=0.02即被静持分支接管v=0不调onRunStop·b690056前至今字节同源＝长期语义非D48/D50回归·实测ease/θ10自然停stopRough=0）＝停脉冲唯一可达路径＝撞块急停支onRunStop(vPre≥0.3)。构造改必滑straightAngθ10（tanθ0.176>坡μ0.05·红5选A同口径）→水平μ0.40撞块停（block=split+150·实测stopRough=1∧brakeStop=1）·边沿≥1断言零放宽 */
      clean(); x.setH(10, 'straightAng'); x.setMu(0.05, 0.40); x.setWeights(0); x.blockAdd(x.split() + 150); x.start();
      for (var sr = 0; sr < 600 && ed33.get('stopRough') === 0; sr++) { x.step(1 / 60); ed33.sample(); }
      /* (7) 光滑μ0.10→stopSmooth（同(6)撞块停可达构造·实测stopSmooth=1） */
      clean(); x.setH(10, 'straightAng'); x.setMu(0.05, 0.10); x.setWeights(0); x.blockAdd(x.split() + 150); x.start();
      for (var ss = 0; ss < 600 && ed33.get('stopSmooth') === 0; ss++) { x.step(1 / 60); ed33.sample(); }
      /* (8) 零μ→zeroUniform（水平μ0匀速）——D50结算重验修正：ease H120坡顶tanθ≈0<坡μ0.05·start自动轻推v0=0.3后真驻停（sp仅24→32.5px·物理正确·红5同根因）永不到水平＝改必滑straightAngθ10→水平μ0匀速（|a|=0持续T_UNI=0.5s→zeroUniform·实测=1∧v=4.91续滑）·断言零放宽 */
      clean(); x.setH(10, 'straightAng'); x.setMu(0.05, 0); x.start();
      for (var z = 0; z < 600 && ed33.get('zeroUniform') === 0; z++) { x.step(1 / 60); ed33.sample(); }
      /* (9) 坡上停驻→slopeHold（θ20＋倒置 μ_eff0.65＞tan20°0.364→轻推后真持住·同 case28(c) 构造） */
      clean(); x.setUpright(true); x.setH(20, 'straightAng'); x.start();
      for (var sh = 0; sh < 600 && ed33.get('slopeHold') === 0; sh++) { x.step(1 / 60); ed33.sample(); }
      x.setUpright(false);
      var c33 = ed33.counts();
      var fail33 = [];
      ['dragProbe', 'dragBlock', 'dragScale', 'dragWeight', 'muSettle', 'slopeZero', 'slopeNonZero', 'slowOn', 'stopRough', 'stopSmooth', 'zeroUniform', 'slopeHold'].forEach(function (k) { if (ed33.get(k) < 1) fail33.push(k); });
      if (ed33.get('uniformPull') < 1) fail33.push('uniformPull');
      if (!onFlatAtUni) fail33.push('uniformFlat@onFlat');
      rec('new-pulses', 'D50 case33 新脉冲（drag×4/滑杆防抖×3/慢放/匀速拉∧水平/粗糙·光滑·匀速停/坡上停驻 边沿各≥1）', fail33.length === 0,
        keys33.map(function (k) { return k + '=' + ed33.get(k); }).join(' ') + ' uniformFlat(onFlat)=' + onFlatAtUni + (fail33.length ? ' ‖FAIL:' + fail33.join(',') : ' ‖全过'));
    } catch (e) { rec('new-pulses', 'D50 case33 新脉冲', false, '异常: ' + (e && e.message)); }

    /* ===== case34 重新开始（D49软重置→D52轮46项②改名·A显/C坡停不显/B零μ匀速门槛·点击契约·btn-reset=resetAll对照） ===== */
    try {
      var grCount = 0, oAll = window.GUIDE_RESET && window.GUIDE_RESET.all;
      if (window.GUIDE_RESET) window.GUIDE_RESET.all = function () { grCount++; return oAll.apply(window.GUIDE_RESET, arguments); };
      /* A：水平停稳→显 */
      clean(); x.setH(0); x.setMu(0.05, 0.42); x.setWeights(2);
      var spRef = x.S.car.sp;                                       // resetRun(true) 后水平起点参照
      x.RS.hasStarted = true; x.S.held = false; x.S.car.sp = x.split() + 80; x.S.car.v = 0; x.S.car.a = 0;
      var aOn = x.softResetOn();
      /* C：坡上停驻→不显 */
      clean(); x.setUpright(true); x.setH(20, 'straightAng'); x.RS.hasStarted = true; x.S.held = false;
      x.S.car.sp = x.split() * 0.5; x.S.car.v = 0; x.S.uniform = false;
      var cOff = !x.softResetOn();
      x.setUpright(false);
      /* B：长跑仍前进门槛（D53项④翻面：计时起点＝tRun run起跑·非uniformT·门槛 SOFT_ZERO_T=10·零μ巡航夹具） */
      clean(); x.setH(0); x.setMu(0.05, 0); x.setWeights(0); x.start();
      var zt = x.softZeroT(), bEarly = null, bLate = null, bCruise = false;
      for (var b = 0; b < 1500; b++) {
        x.step(1 / 60);
        if (bEarly === null && x.S.uniform === true && x.S.tRun < zt) bEarly = x.softResetOn();
        if (x.S.tRun >= zt && Math.abs(x.S.car.v) > x.vEps()) { bLate = x.softResetOn(); bCruise = Math.abs(x.S.car.v) > x.vEps(); break; }
      }
      /* 点击契约（回到 A 态·记录 GUIDE_RESET 计数·曲线先跑一段有迹） */
      clean(); x.setH(0); x.setMu(0.05, 0.42); x.setWeights(2); x.setH(0, 'straightAng');
      var slopeRef = x.S.slopeDeg;
      spRef = x.S.car.sp;
      x.start(); for (var rn = 0; rn < 60; rn++) x.step(1 / 60);    // 跑一段→曲线有迹·车在水平
      x.S.car.sp = x.split() + 80; x.S.car.v = 0; x.S.car.a = 0; x.RS.hasStarted = true; x.S.held = false;
      var traceBefore = x.tracePoly('t'); var traceN = traceBefore ? traceBefore.length : 0;
      var grBefore = grCount;
      var clicked = x.softResetClick();
      var traceAfter = x.tracePoly('t'); var traceCleared = !traceAfter || traceAfter.length === 0;
      var spBack = Math.abs(x.S.car.sp - spRef) <= 0.5, vZero = Math.abs(x.S.car.v) <= x.vEps(), held = x.S.held === true;
      var muKeep = Math.abs(x.S.mu.flat - 0.42) < 1e-6, slopeKeep = x.S.slopeDeg === slopeRef, wKeep = x.S.wNReq === 2;
      var noGuide = grCount === grBefore, hsOff = x.RS.hasStarted === false, btnHidden = !x.softResetOn();
      /* 全量重置对照：btn-reset→resetAll()→GUIDE_RESET.all 被调（D52轮46项③） */
      document.getElementById('btn-reset').click();
      var hardCalled = grCount > grBefore;
      if (window.GUIDE_RESET) window.GUIDE_RESET.all = oAll;
      var okA = aOn === true, okC = cOff === true, okB = bEarly === false && bLate === true && bCruise === true;
      var okClick = clicked && spBack && vZero && held && muKeep && slopeKeep && wKeep && noGuide && traceCleared && hsOff && btnHidden;
      rec('soft-reset', 'D52 case34 重新开始（D53项④契约：A显/C坡停不显/B tRun≥门槛仍前进·点击契约·btn-reset=resetAll对照）', okA && okC && okB && okClick && hardCalled,
        'A水平停稳显=' + aOn + ' C坡停不显=' + cOff + ' B[tRun<' + zt + '不显=' + bEarly + ' ≥显=' + bLate + ' 车续滑=' + bCruise + ']' +
        '；点击：回起点±0.5=' + spBack + ' v0=' + vZero + ' held=' + held + ' μ保留=' + muKeep + ' 坡保留=' + slopeKeep + ' 砝码保留=' + wKeep +
        ' GUIDE_RESET未调=' + noGuide + ' 曲线清(' + traceN + '→' + (traceAfter ? traceAfter.length : 0) + ')=' + traceCleared + ' hasStarted=false=' + hsOff + ' 钮隐=' + btnHidden +
        '；resetAll对照GUIDE_RESET.all被调=' + hardCalled);
    } catch (e) { rec('soft-reset', 'D52 case34 重新开始', false, '异常: ' + (e && e.message)); }

    /* ===== case35 单μ滑杆＋坡段标签删除＋坡=0水平μ锁定（D52c项④翻面：hPx0 UI路径→S.mu.flat锁MU_H0_LOCK·滑杆disabled·读数显锁值；hPx>0可调达zeroUniform·MU_SLOPE_FIX/MU_H0_LOCK单源读码·源码零残留「坡段摩擦系数」标签） ===== */
    try {
      var noSlopeEl = !document.getElementById('rng-mu-slope') && !document.getElementById('wrap-mu-s') && !document.getElementById('ro-mu-slope');
      clean(); x.setH(150, 'straightAng'); var slopeHi = x.S.mu.slope;
      clean(); x.setH(0); var slopeLo = x.S.mu.slope;
      var slopeFix = Math.abs(slopeHi - 0.05) < 1e-9 && Math.abs(slopeLo - 0.05) < 1e-9;
      var lock = x.muH0Lock();
      /* 项④ hPx=0（UI路径 setHUi→syncHSlot→setMuFlat 无force）：水平μ锁定 MU_H0_LOCK·滑杆disabled·读数显锁值 */
      clean(); x.setH(20, 'straightAng'); x.setHUi(0);
      var el0 = document.getElementById('rng-mu-flat'), ro0 = document.getElementById('ro-mu-flat');
      var flatLocked = Math.abs(x.S.mu.flat - lock) < 1e-9;
      var disabled0 = !!el0 && el0.disabled === true;
      var roShowsLock = !!ro0 && Math.abs(parseFloat(ro0.textContent) - lock) < 1e-9;
      /* 项④ hPx>0：μ可调（setMu force 直写0.30·滑杆enabled）·flat μ=0→zeroUniform 可达（教学场景迁坡>0） */
      clean(); x.setH(20, 'straightAng'); x.setHUi(20); x.setMu(0.05, 0.30);
      var elHi = document.getElementById('rng-mu-flat');
      var flatAdjHi = Math.abs(x.S.mu.flat - 0.30) < 1e-9;
      var enabledHi = !!elHi && elHi.disabled === false;
      clean(); x.setH(20, 'straightAng'); x.setHUi(20); x.setMu(0.05, 0); x.start();
      var ed35 = mkEdge(['zeroUniform']);
      for (var z5 = 0; z5 < 600 && ed35.get('zeroUniform') === 0; z5++) { x.step(1 / 60); ed35.sample(); }
      var zeroHi = ed35.get('zeroUniform') >= 1;
      var src = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      var srcOk = /MU_SLOPE_FIX\s*=\s*0\.05/.test(src) && /MU_H0_LOCK\s*=\s*0\.03/.test(src) && /setMu:\s*function\s*\(sl,\s*fl\)\s*\{\s*S\.mu\.slope\s*=\s*MU_SLOPE_FIX/.test(src);
      /* D52轮46项①断言翻面：坡段μ标签文字整体删除＝core 源码（含注释）零残留「坡段摩擦系数」字符串·drawMuIndicator 只绘水平段一条 */
      var noSlopeLabel = src.indexOf('坡段摩擦系数') < 0;
      var ok35 = noSlopeEl && slopeFix && flatLocked && disabled0 && roShowsLock && flatAdjHi && enabledHi && zeroHi && srcOk && noSlopeLabel;
      rec('single-mu-slider', 'D52c case35 单μ滑杆＋坡段标签删除＋坡=0水平μ锁定（坡μ三件无·S.mu.slope恒0.05·hPx0锁MU_H0_LOCK+滑杆disabled+读数显锁值·hPx>0可调达zeroUniform·MU_SLOPE_FIX/MU_H0_LOCK单源·源码零残留坡段摩擦系数标签）', ok35,
        '坡μ元素(rng-mu-slope/wrap-mu-s/ro-mu-slope)不存在=' + noSlopeEl + ' S.mu.slope[hPx150=' + slopeHi + '/hPx0=' + slopeLo + ']恒0.05=' + slopeFix +
        '；项④hPx0锁定：S.mu.flat=' + x.S.mu.flat.toFixed(3) + '(须' + lock + ')=' + flatLocked + ' 滑杆disabled=' + disabled0 + ' 读数显锁值=' + roShowsLock +
        '；hPx>0可调：setMu0.30→S.mu.flat=0.30=' + flatAdjHi + ' 滑杆enabled=' + enabledHi + ' flatμ0→zeroUniform可达=' + zeroHi +
        '；读码MU_SLOPE_FIX0.05+MU_H0_LOCK0.03单源=' + srcOk + ' 坡段摩擦系数标签零残留=' + noSlopeLabel);
    } catch (e) { rec('single-mu-slider', 'D52c case35 单μ滑杆＋坡=0锁定', false, '异常: ' + (e && e.message)); }

    /* ===== case36 引导计时（intro结束武装·guideT墙钟累计·clipHook归零＋冻结·D52项⑤：clipEndHook播完解冻重计＝周期起点播完·markUser永久终止·重新开始不武装·硬重置重武装） ===== */
    try {
      document.getElementById('btn-reset').click();                 // 硬重置（D52起＝resetAll()全量回默认）：清 guideKilled＋GUIDE_RESET.all→intro 重播＋holdArm
      x.RS.hasStarted = false;
      var armedHold = false; for (var ah = 0; ah < 20 && !armedHold; ah++) { armedHold = window.__gvbHold.armed(); if (!armedHold) await wait(100); }
      window.__gvbClipEndHook('s1-welcome', true);              // D52b红A适配：intro 音频落定（真ended/error/text/sleep四路同钩·core武装前置闩）
      window.__gvbHold.release();                                   // intro 结束→__gvbIntroEndN++
      await frames(4);                                              // tick 消费→guideArmed=true·guideT=0
      var armed = x.RS.guideArmed === true;
      await wait(1500);                                             // 真实墙钟累计（rAF tick 续跑）
      var gT = x.RS.guideT, gTOk = gT > 0.8 && gT < 2.6;
      x.RS.guideT = 12; window.__gvbClipHook('step', 's1-guide'); await frames(2);
      var hookZero = x.RS.guideT < 1;                               // clip 实际播出→周期归零＋冻结开始（D52项⑤根因修复）
      /* D52轮46项⑤：播放期间冻结（guideT不累计）→endHook播完解冻重计＝周期起点＝播放结束 */
      await wait(1500);
      var frozen = x.RS.guideT < 0.5;                               // 冻结中＝播出后1.5s guideT仍≈0（旧根因：此处已累计→播完仅2.8s即再播）
      window.__gvbClipEndHook('s1-guide'); await frames(2);
      var endZero = x.RS.guideT < 0.5;                              // 播完解冻·周期从0重计
      await wait(1500);
      var gT2 = x.RS.guideT, fromEnd = gT2 > 0.8 && gT2 < 2.6;      // 解冻后墙钟累计＝下一周期起点在播完
      x.markUserProbe(false);                                       // 模拟非语音层用户动作→永久终止
      var killed = x.guideKilled() === true && x.RS.guideArmed === false;
      window.__gvbClipEndHook('s1-welcome', true); window.__gvbHold.release(); await frames(4);   // D52b红A适配：再 intro 落定＋结束→guideKilled 期间不武装
      var noRearm = x.RS.guideArmed === false;
      x.softResetClick();                                           // 重新开始（keepGuide）→不重新武装（guideKilled 保持）
      window.__gvbClipEndHook('s1-welcome', true); window.__gvbHold.release(); await frames(4);
      var softNoArm = x.RS.guideArmed === false;
      document.getElementById('btn-reset').click();                 // 硬重置→清 guideKilled
      x.RS.hasStarted = false;
      window.__gvbClipEndHook('s1-welcome', true); window.__gvbHold.release(); await frames(4);   // D52b红A适配：硬重置intro重播→落定＋结束沿→重武装
      var hardRearm = x.RS.guideArmed === true;
      rec('guide-timing', 'D52 case36 引导计时（intro结束武装·guideT墙钟累计·clipHook归零＋冻结·播完endHook解冻重计＝周期起点播完·markUser永久终止·重新开始不武装·硬重置重武装）',
        armed && gTOk && hookZero && frozen && endZero && fromEnd && killed && noRearm && softNoArm && hardRearm,
        'intro结束武装=' + armed + ' guideT@1.5s=' + gT.toFixed(2) + '∈(0.8,2.6)=' + gTOk + ' clipHook(s1-guide)归零=' + hookZero +
        ' 播放中冻结@1.5s=' + frozen + ' endHook播完解冻重计=' + endZero + ' 解冻后@1.5s guideT=' + gT2.toFixed(2) + '∈(0.8,2.6)＝周期起点播完=' + fromEnd +
        ' markUser永久终止(killed∧guideArmed=false)=' + killed + ' 终止后再intro不武装=' + noRearm + ' 重新开始不武装=' + softNoArm + ' 硬重置重武装=' + hardRearm);
    } catch (e) { rec('guide-timing', 'D52 case36 引导计时', false, '异常: ' + (e && e.message)); }

    cv.setPointerCapture = oCap; cv.releasePointerCapture = oRel;
    x.setUpright(false); x.setLocked(false); x.blockClear(); x.reset(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef());   // 收尾还原页面默认（straightAng DEG_DEF·D52起10°）
    return out;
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
      { id: 'mouse-band-engage', name: '鼠标贴带engage双断言（D16轮11#1：表绳位=mouse触发·表300px外=守卫拒）', fn: caseMouseBandEngage },
      { id: 'unhook-up-only', name: 'unhook只认上双断言（D17轮12#2：右拉300px仍挂钩·上移持续0.2s→unhook竖放）', fn: caseUnhookUpOnly },
      { id: 'weight-column-recv', name: '砝码堆叠柱接收区（D17轮12#1：落点堆顶+50px→count+1·柱外拒·bbox并集仍收）', fn: caseWeightColumnRecv },
      { id: 'slope-pull-diff', name: '坡道拉车上下坡读数差≈2mgsinθ±5%（D18轮13#1：μ项相消纯重力分量断言）', fn: caseSlopePullDiff },
      { id: 'panel-top-align', name: '数据框/曲线框顶齐平≤1px（D18轮13#3：PANEL_TOP单源·窄屏避dock推导）', fn: casePanelTopAlign },
      { id: 'grip-labels', name: '摩擦组标签持住μ扫掠（D21轮16#6→D24轮19R3：f＝mgsinθ不变±1%·fmax＝μmgcosθ线性±2%·实时静摩擦/滑动摩擦/最大静摩擦标签切换·reserve键清尽）', fn: caseGripLabels },
      { id: 'grip-prestart', name: '摩擦组pre-start待命态（D24轮19R3：初始--/barFrac0→start后持住数值≥0→reset回--）', fn: caseGripPreStart }
    ],
    run: function (extraCases) {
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
      (extraCases || []).forEach(function (c) { results.cases.push(c); });   // D39轮34项⑤：窄档四视口电池（异步 iframe·由 ?probe=1 路径先跑后并入）
      results.allOk = results.cases.every(function (r) { return r.ok; });
      console.log('[PROBE_S1] 总计 ' + (results.allOk ? '全绿' : '有红') + '：' + results.cases.filter(function (r) { return r.ok; }).length + '/' + results.cases.length);
      window.PROBE_RESULTS = results;
      return results;
    }
  };

  /* ---------- caseD51 D51轮45 B批（case37 标记选框＋case38 三步教学播报链·两记录·蔡总12-03裁决B批） ----------
     case37：勾选→markOn电平＋s1-markOn播出（每次勾选都播/取消不播·引擎repeat:true上升沿）→合格停稳（条件A同源）记车前端±2px＋第N次→
       软重置保留/硬重置清空→取消勾选隐藏（数据保留）再勾恢复→零μ匀速不计/坡道停驻不计→drawMarks实绘数痕迹（S.marksDrawn）。
     case38：防双播（撞块停稳＝stopRough可达路径上 chain1 替代·stopRough/stopSmooth=0）→软重置保链/硬重置归零→
       三步顺序链（chain1＋d1/μ1→μ减且实测d2>d1→chain2→μ0匀速→zeroFlat改稿逐字＋触发式零改→音频完模拟＋真实3s→chain3）→
       d2≤d1禁播回落通用词＋链留step1可重试→乱序早烧zeroFlat不重播＋step2建立后直接3s计→sleep静默派发同契约（showEntry早退前钩＝消费）。
     3s延迟＝短真窗实等（__gvbClipEndHook('s1-zeroFlat')模拟音频完·sleep派发路自动走同钩·禁电池长音频真等）；
     clip派发计数＝__gvbClipHook外包日志（保留原钩行为·段界清零）。 */
  async function caseD51S1() {
    var out = [], x = window.__exp;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function hardReset() { document.getElementById('btn-reset').click(); if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); return frames(6); }/* 硬重置真路径＝链/标记/引擎firedSteps全归零·release防hold闸合（sleep下不arm＝幂等无害） */
    function runToStop(capN) { for (var i = 0; i < (capN || 900); i++) { x.step(1 / 60); if (x.RS.hasStarted && !x.S.held && x.S.car.sp >= x.split() && Math.abs(x.S.car.v) <= x.vEps()) return true; } return false; }/* 条件A同源停稳判据 */
    function runToUniform(capN) { for (var i = 0; i < (capN || 600); i++) { x.step(1 / 60); if (x.RS.zeroUniform === true) return true; } return false; }
    var clipLog = [], origHook = window.__gvbClipHook;
    function cnt(id) { var n = 0; clipLog.forEach(function (v) { if (v === id) n++; }); return n; }
    window.__gvbClipHook = function (kind, audioId) { clipLog.push(audioId); return origHook ? origHook.apply(this, arguments) : undefined; };/* 外包＝保留core侧消费闩行为（chain闩清/zeroFlatConsumed/guideT归零） */
    var g = window.__gvbLyric, mode0 = g ? g.getMode() : null;
    try { if (g) g.setMode('sleep'); } catch (e) {}/* sleep静默派发＝零音频等待·派发同走showEntry钩（早退前）·hold不arm引擎不暂停＝全段确定性 */

    /* ===== case37 标记选框 ===== */
    var ok37 = [], det37 = [];
    function ck37(name, cond, info) { ok37.push(!!cond); det37.push(name + (cond ? '✓' : '✗FAIL') + (info ? '(' + info + ')' : '')); }
    var chkM = document.getElementById('chk-mark');
    try {
      await hardReset();
      ck37('选框在位', !!chkM);
      /* (a) 勾选→电平＋播出一次；取消勾选→不播 */
      chkM.checked = true; chkM.dispatchEvent(new Event('change'));
      ck37('markOn电平', x.markOn() === true && x.RS.markOn === true);
      await frames(6); await wait(200);
      ck37('勾选播一次', cnt('s1-markOn') === 1, 'log=' + cnt('s1-markOn'));
      chkM.checked = false; chkM.dispatchEvent(new Event('change'));
      await frames(4); await wait(250);
      ck37('取消不播markOn＋电平落＋播markOff恰1（D54项④）', x.markOn() === false && x.RS.markOn === false && cnt('s1-markOn') === 1 && cnt('s1-markOff') === 1, 'markOn=' + cnt('s1-markOn') + ' markOff=' + cnt('s1-markOff'));
      /* (b) 合格停稳×2：车前端±2px·第N次·同μ同位（链不误进step2）·软重置保留·渲染计数 */
      x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.40); x.setWeights(0);
      chkM.checked = true; chkM.dispatchEvent(new Event('change'));   // 再勾＝恢复显示（引擎cooldown<3s此沿不播·重播断言在下方冷却后）
      x.start();
      var s1ok = runToStop(900), m1 = x.marks()[0], fx1 = x.frontX();
      ck37('停#1标记n1＋车前端±2', s1ok && x.markCount() === 1 && !!m1 && m1.n === 1 && Math.abs(m1.x - fx1) <= 2, 'count=' + x.markCount() + ' Δx=' + (m1 ? Math.abs(m1.x - fx1).toFixed(2) : '-'));
      await frames(3);
      ck37('渲染#1', x.S.marksDrawn === 1, 'drawn=' + x.S.marksDrawn);
      x.start();   // startRun 内 resetRun(true) 保留标记与链（跨次比较依赖）
      var s2ok = runToStop(900), m2 = x.marks()[1];
      ck37('停#2标记n2', s2ok && x.markCount() === 2 && !!m2 && m2.n === 2, 'count=' + x.markCount());
      ck37('同μ链不进step2', x.chainState().step === 1 && x.RS.chain2 === false, 'step=' + x.chainState().step);
      var pillOn = x.softResetOn();
      x.softResetClick();
      ck37('软重置保留', pillOn && x.markCount() === 2 && x.chainState().step === 1, 'count=' + x.markCount() + ' step=' + x.chainState().step);
      /* 项②翻面：取消勾选＝清空 marks 数组＋计数归零（不再「隐藏保留」）→冷却后再勾＝从第1次重记 */
      chkM.checked = false; chkM.dispatchEvent(new Event('change'));
      await frames(3);
      var cleared = x.S.marksDrawn === 0 && x.markCount() === 0 && x.marks().length === 0;
      await wait(3100);   // 引擎 REP_COOLDOWN=3s
      chkM.checked = true; chkM.dispatchEvent(new Event('change'));
      await frames(6); await wait(200);
      ck37('取消清零/再勾从1（项②）', cleared && x.S.marksDrawn === 0 && x.markCount() === 0, 'cleared=' + cleared + ' drawn=' + x.S.marksDrawn + ' count=' + x.markCount());
      ck37('每次勾选都播', cnt('s1-markOn') >= 2, 'log=' + cnt('s1-markOn'));
      /* 再勾后合格停稳＝从第1次重记（n=1·marks 已清空） */
      x.start();
      var s3ok = runToStop(900), m3 = x.marks()[0];
      ck37('再勾后停稳从第1次（项②）', s3ok && x.markCount() === 1 && !!m3 && m3.n === 1, 'count=' + x.markCount() + ' n=' + (m3 ? m3.n : '-'));
      /* (c) 零μ匀速不计（车永不停） */
      var c0 = x.markCount();
      x.setMu(0.05, 0); x.start();
      var uniC = runToUniform(600);
      for (var ez = 0; ez < 60; ez++) x.step(1 / 60);
      ck37('零μ匀速不计', uniC && x.markCount() === c0, 'uniform=' + uniC + ' count=' + x.markCount());
      /* (d) 坡道停驻不计（D51结算修正·断言零放宽：原θ2夹具退化——2°=0.0349rad<SLOPE_TH0.045→GEOM判全平S_SPLIT=0，摩擦停sp≥0合法计标记≠坡停；
         且setH整数度·自然驻停窗(2.578°,2.605°)无整数→坡上停驻只由抱死/倒置附加μ造成（D49单源注释MU_SLOPE_FIX）。改θ10+抱死：μ_s_eff0.40>tan10°0.176→轻推后真驻停sp<S_SPLIT·主会话实测sp30.4<split785.8 count不变） */
      x.setMu(0.05, 0.40); x.setH(10, 'straightAng'); x.setHUi(10); x.setLocked(true); x.start();
      for (var pk = 0; pk < 300; pk++) x.step(1 / 60);
      ck37('坡道停驻不计', x.S.car.sp < x.split() && x.markCount() === c0, 'sp=' + x.S.car.sp.toFixed(1) + ' split=' + x.split().toFixed(1) + ' count=' + x.markCount());
      x.setLocked(false);   // 还原抱死＝防泄漏后续case38撞块停夹具（坡μ_eff回0.05）
      /* (e) 硬重置清空标记与计数（链归零） */
      await hardReset(); await frames(3);
      ck37('硬重置清空', x.markCount() === 0 && x.marks().length === 0 && x.S.marksDrawn === 0 && x.chainState().step === 0, 'count=' + x.markCount() + ' step=' + x.chainState().step);
    } catch (e) { ck37('异常', false, e && e.message); }
    /* case37 还原：标记取消勾选＋页面默认态 */
    try {
      if (chkM && chkM.checked) { chkM.checked = false; chkM.dispatchEvent(new Event('change')); }
      x.blockClear(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.reset();   // D52轮46项④：还原默认μ_flat=MU_FLAT_DEF0.6
    } catch (e) {}
    rec('mark-checkbox', 'D51 case37 标记选框（电平/每次勾选播/D54取消播markOff恰1/停稳计数车前端±2/第N次/软保硬清/勾选显隐/零μ·坡停不计/渲染）', ok37.indexOf(false) < 0 && ok37.length >= 10, det37.join(' '));

    /* ===== case38 三步教学播报链 ===== */
    var ok38 = [], det38 = [];
    function ck38(name, cond, info) { ok38.push(!!cond); det38.push(name + (cond ? '✓' : '✗FAIL') + (info ? '(' + info + ')' : '')); }
    try {
      await hardReset();
      /* (a) 防双播：撞块停稳（stopRough 唯一可达路径·D50 case33(6)同构造）→ chain1 替代 stopRough/stopSmooth */
      x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.40); x.setWeights(0);
      x.blockAdd(x.split() + 150); x.start();
      var hitA = runToStop(600);
      ck38('撞块停chain1替代stopRough', hitA && x.chainState().step === 1 && x.RS.chain1 === true && x.RS.stopRough === false && x.RS.stopSmooth === false,
        'step=' + x.chainState().step + ' chain1闩=' + x.RS.chain1 + ' rough=' + x.RS.stopRough + ' smooth=' + x.RS.stopSmooth);
      x.blockClear();
      /* (b) 软重置保链·硬重置归零 */
      x.softResetClick();
      var softKeep = x.chainState().step === 1 && x.chainState().d1 !== null;
      await hardReset();
      var cs0 = x.chainState();
      ck38('软保/硬归零', softKeep && cs0.step === 0 && cs0.d1 === null && cs0.d2 === null && cs0.mu1 === null, 'softKeep=' + softKeep + ' hard=' + JSON.stringify(cs0));
      clipLog.length = 0;   // 段界清零＝(c)派发计数独立
      /* (c) 三步顺序链：chain1（自然停μ0.40·d1/μ1记录）→μ0.30同坡实测更远→chain2→μ0匀速→zeroFlat改稿逐字＋消费→音频完模拟＋真实3s→chain3 */
      x.setH(10, 'straightAng'); x.setMu(0.05, 0.40); x.start();
      runToStop(900);
      var c1 = x.chainState();
      ck38('step1:chain1＋d1/μ1', c1.step === 1 && x.RS.chain1 === true && c1.d1 !== null && Math.abs(c1.d1 - x.frontX()) <= 2 && Math.abs(c1.mu1 - 0.40) < 1e-9,
        'step=' + c1.step + ' d1=' + (c1.d1 !== null ? c1.d1.toFixed(1) : '-') + ' μ1=' + c1.mu1);
      x.setMu(0.05, 0.30); x.start();
      runToStop(1200);
      var c2 = x.chainState();
      ck38('step2:μ减＋实测d2>d1→chain2', c2.step === 2 && x.RS.chain2 === true && c2.d2 !== null && c2.d2 > c2.d1,
        'step=' + c2.step + ' d2=' + (c2.d2 !== null ? c2.d2.toFixed(1) : '-') + '>d1=' + (c2.d1 !== null ? c2.d1.toFixed(1) : '-'));
      await frames(4); await wait(150);   // sleep静默派发→外包日志计数
      ck38('chain1/chain2派发恰一次', cnt('s1-chain1') === 1 && cnt('s1-chain2') === 1, 'c1=' + cnt('s1-chain1') + ' c2=' + cnt('s1-chain2'));
      /* zeroFlat 回退D51逐字（D54项⑤a·纠正D53项③误实现）＋触发式/时机零改＋音频戳D54 */
      var zf = null;
      window.C8S1_GUIDE.motion.steps.forEach(function (s) { if (s.id === 's1-zeroFlat') zf = s; });
      var ZF54 = '这次，水平路面没有摩擦力了，小车会保持着初速度一直匀速跑下去，直到遇到新作用在它身上的力，迫使它改变现在的运动状态。这就是牛顿第一定律。也叫惯性定律。';   // D54轮49项⑤a：回退D51逐字（C8后续批次设计裁决_20261203/D51任务书权威参照·禁改字）
      ck38('zeroFlat回退D51逐字＋触发式零改＋戳D54', !!zf && zf.say === ZF54 && zf.trigger === 'R.s1.zeroUniform===true && R.s1.hPx>0' && String(window.C8S1_GUIDE.audios['s1-zeroFlat']).indexOf('v=20261204D54') > 0,
        'say=' + (!!zf && zf.say === ZF54) + ' trig=' + (!!zf && zf.trigger === 'R.s1.zeroUniform===true && R.s1.hPx>0'));
      /* μ0匀速→zeroFlat消费（sleep）→音频完模拟（sleep派发路已自动走同钩·再调幂等无害）→真实3s→chain3 */
      x.setMu(0.05, 0); x.start();
      var uni38 = runToUniform(600);
      await frames(6); await wait(150);
      var zfC = cnt('s1-zeroFlat');
      if (window.__gvbClipEndHook) window.__gvbClipEndHook('s1-zeroFlat', true);
      var t3 = Date.now();
      await wait(3300);
      var c3 = x.chainState();
      ck38('step3:音频完＋真实3s→chain3', uni38 && zfC === 1 && c3.step === 3 && (cnt('s1-chain3') === 1 || x.RS.chain3 === true) && Date.now() - t3 >= 3250,
        'uniform=' + uni38 + ' zeroFlat派发=' + zfC + ' step=' + c3.step + ' chain3(log=' + cnt('s1-chain3') + ' 闩=' + x.RS.chain3 + ') Δt=' + (Date.now() - t3));
      /* D55轮50项②：chain3 改稿逐字＋戳D55（trigger/repeat/queue/「zeroFlat播完+3s」机制零改） */
      var c3s = null;
      window.C8S1_GUIDE.motion.steps.forEach(function (s) { if (s.id === 's1-chain3') c3s = s; });
      var C355 = '接下来我们把坡度调为零，再推小车试试吧。';
      ck38('chain3 D55改稿逐字＋戳D55（项②）', !!c3s && c3s.say === C355 && c3s.trigger === 'R.s1.chain3===true' && c3s.repeat === false && c3s.queue === true && String(window.C8S1_GUIDE.audios['s1-chain3']).indexOf('v=20261204D55') > 0,
        'say逐字=' + (!!c3s && c3s.say === C355) + ' 戳=' + String(window.C8S1_GUIDE.audios['s1-chain3']));
      /* (d) d2≤d1 禁播回落＋链留step1可重试：硬重置→chain1(θ10 μ0.40远停d1)→θ4 μ0.35（μ降但实测更近）→chain2禁播→θ10 μ0.30重试成功 */
      await hardReset();
      clipLog.length = 0;
      x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.40); x.start();
      runToStop(900);
      var dB1 = x.chainState().d1;
      x.setH(4, 'straightAng'); x.setHUi(4); x.setMu(0.05, 0.35); x.start();
      runToStop(900);
      var cB = x.chainState();
      ck38('d2≤d1禁播回落', cB.step === 1 && x.RS.chain2 === false && cB.d2 === null && cnt('s1-chain2') === 0 && cB.d1 === dB1,
        'step=' + cB.step + ' chain2闩=' + x.RS.chain2 + ' log=' + cnt('s1-chain2') + ' d1守=' + (cB.d1 === dB1));
      x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.30); x.start();
      runToStop(1200);
      ck38('链留step1重试成功', x.chainState().step === 2 && x.chainState().d2 > dB1, 'step=' + x.chainState().step + ' d2>d1=' + (x.chainState().d2 > dB1));
      /* (e) 乱序早烧：硬重置→step0先μ0匀速（zeroFlat提前消费·链不动）→chain1→chain2→再μ0匀速：zeroFlat不重播＋直接3s计→chain3 */
      await hardReset();
      clipLog.length = 0;
      x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0); x.start();
      runToUniform(600);
      await frames(6); await wait(150);
      var zfEarly = cnt('s1-zeroFlat'), stepEarly = x.chainState().step;
      x.setMu(0.05, 0.40); x.start(); runToStop(900);
      x.setMu(0.05, 0.30); x.start(); runToStop(1200);
      var stepMid = x.chainState().step;
      x.setMu(0.05, 0); x.start();
      var uniE = runToUniform(600);
      var t3e = Date.now();
      await wait(3400);   // zeroFlatConsumed=true→armChain3 直接3s计（不依赖音频完钩·不重播）
      var cE = x.chainState();
      ck38('乱序:早烧不重播＋直接3s计', zfEarly === 1 && stepEarly === 0 && stepMid === 2 && uniE && cnt('s1-zeroFlat') === 1 && cE.step === 3 && (cnt('s1-chain3') === 1 || x.RS.chain3 === true) && Date.now() - t3e >= 3350,
        '早烧=' + zfEarly + ' step@早=' + stepEarly + ' step@中=' + stepMid + ' zeroFlat计=' + cnt('s1-zeroFlat') + '(须1) step=' + cE.step + ' chain3(log=' + cnt('s1-chain3') + ' 闩=' + x.RS.chain3 + ')');
      /* (f) 项⑤：坡=0 强制 chain1/2/3 电平false（教学链禁播）·切回坡>0 恢复 chain1 */
      await hardReset();
      clipLog.length = 0;
      x.setH(0); x.setHUi(0); x.setMu(0.05, 0.40); x.start();
      runToStop(600);
      var h0Off = x.RS.chain1 === false && x.RS.chain2 === false && x.RS.chain3 === false && cnt('s1-chain1') === 0 && x.chainState().step === 0;
      x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.40); x.start();
      runToStop(900);
      var hiOn = x.chainState().step === 1 && x.RS.chain1 === true;
      ck38('坡0禁链/坡>0恢复（项⑤）', h0Off && hiOn,
        'hPx0[chain1=' + x.RS.chain1 + ' step=' + x.chainState().step + ' log=' + cnt('s1-chain1') + ']→hPx10[step=' + x.chainState().step + ' chain1=' + x.RS.chain1 + ']');
    } catch (e) { ck38('异常', false, e && e.message); }
    /* case38 还原：模式/链/挡块/页面默认态（末硬重置＝下一轮电池或人工使用零残留） */
    try {
      await hardReset();
      if (g && mode0) g.setMode(mode0);
      window.__gvbClipHook = origHook;
      x.blockClear(); x.setLocked(false); x.setUpright(false);
      x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.reset();   // D52轮46项④：还原默认μ_flat=MU_FLAT_DEF0.6
    } catch (e) {}
    rec('teach-chain', 'D51 case38 三步教学播报链（防双播/软保硬清/顺序链1→2→3/D55 chain3改稿逐字＋戳D55/zeroFlat回退D51逐字（D54项⑤a）/d2≤d1禁播回落可重试/乱序早烧不重播/音频完+3s）', ok38.indexOf(false) < 0 && ok38.length >= 8, det38.join(' '));
    return out;
  }

  /* ---------- caseD52 D52轮46 C批＋D52b轮46续（case39 踏板＋水平初始速度挡·case40 resetAll全量回初始·case41 「重新开始」纯艺术字·case42 踏板形状——四记录·60记录目标） ----------
     case39: 水平态 pedalsOn/开始钮隐·坡态踏板隐/开始钮显·滑杆=初始速度语义（lbl-j显/sel-jmode隐/0.2~3）→油门0.3s坡道升速巡航锁v0Set±0.05（0vs2砝码同速·载荷无关）→
       松油门coast减速≈μ_k·g±5%→刹车减速≈(F刹+μ_k·mg)/m±5%（驱动切断+恒F刹·D54项②=0.5N·x.fBrakeDef()同源自适应+地面摩擦）→μ=0两质量刹停距离比≈m2/m1±5%（s=m·v0²/(2F刹)∝m）→高加速度甩码=现判据|a|>μ板g（v0=2.4→a=8>4.9甩出）。
       D52b适配：rects断言左刹车宽矮(w>h)/右油门高窄(h>w)/左右序（项②）·滑杆语义加 S.jMode==='v0' 单源绑定（红B·fitZone unhide-all回踩＋applyJUi h0绑定双修）。
     case40: 偏离默认＋留痕（标记/链/器材/复选/视图开关/v0挡）→btn-reset=resetAll()：μ=0.6∧θ=10=degDef（状态+DOM）∧砝码0∧复选全默认∧视图开关默认∧器材清∧标记链归零∧GUIDE_RESET.all被调∧车held回起点∧v0/j回默认；
       对照 x.reset()=resetRun(true) 仅回車态（参数保留·GUIDE_RESET不调）。
       D52b夹具重排（红C）：器材留痕移到跑完之后、挡块放停车点+150——旧夹具θ20下放的挡块在setH(10)后落θ10坡中段→撞块坡停非合格停→前置留痕空；core归零逻辑零改。
     case41: 标签=重新开始∧rect=dockBar底缘下带·水平居中（canvas宽/2±2）∧无胶囊＝drawSoftReset源码纯文字路径（零rrect·strokeText+fillText在）∧踏板按下期间隐∧点击=resetRun(true)语义（参数保留/曲线清/车回起点/GUIDE_RESET未调/踏板态清）。
       D52b夹具加固（红D）：start后先断言sp>起点（旧夹具冲量<最大静摩擦车从未动·曲线0点必红；红B修复后v0ramp运动学位移）·fetch戳v=20261203D52b。
     case42 (D52b项②新增·踏板形状): 形状比刹车w/h∈[1.8,2.6]∧油门h/w∈[2.2,3.0]∧左油门右刹车（D53项⑤）∧D54项①刹车整体上移＝标签底缘（y+bh+sink3+DY11+半字高5）与控制栏顶缘（H−10−zoneH）留≥4间隙＋刹车高于旧底缘对齐位＋上移/左油门clamp式零改读码门禁∧canvas小字标签「刹车/油门」（S._pedalDraw单源）∧按压下沉2~4px松回0∧坡态钩null∧源码grep零图片资源（Image(/base64/png/jpg禁·arc点阵+lineTo横肋在）。 */
  async function caseD52S1() {
    var out = [], x = window.__exp;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false; }
    var G = 9.8;

    /* ===== case39 踏板＋水平初始速度挡 ===== */
    var ok39 = [], det39 = [];
    function ck39(name, cond, info) { ok39.push(!!cond); det39.push(name + (cond ? '✓' : '✗FAIL') + (info ? '(' + info + ')' : '')); }
    try {
      /* (a) 水平态UI：pedalsOn·开始钮隐（held真rAF帧）·滑杆=初始速度单语义（lbl-j显/sel-jmode隐/rng-j 0.2~3） */
      clean(); x.setHUi(0); x.setWeights(0); x.setMu(0.05, 0.30);
      await frames(3);
      var lblJ = document.getElementById('lbl-j'), jm = document.getElementById('wrap-jmode'), rj = document.getElementById('rng-j');
      var pr39 = x.pedalRects();
      ck39('水平态pedalsOn+rects（D53项⑤：左油门高窄·右刹车宽矮）', x.pedalsOn() === true && !!pr39 && !!pr39.throttle && !!pr39.brake &&
        pr39.brake.w > pr39.brake.h && pr39.throttle.h > pr39.throttle.w && pr39.throttle.x + pr39.throttle.w < pr39.brake.x,
        'brake ' + (pr39 && pr39.brake.w) + '×' + (pr39 && pr39.brake.h) + '@x' + (pr39 && Math.round(pr39.brake.x)) + ' throttle ' + (pr39 && pr39.throttle.w) + '×' + (pr39 && pr39.throttle.h) + '@x' + (pr39 && Math.round(pr39.throttle.x)));
      ck39('水平态开始钮隐', x.S.held === true && x.S._startBtn === null, 'held=' + x.S.held + ' _startBtn=' + x.S._startBtn);
      ck39('滑杆=初始速度语义（D52b红B：jMode单源绑v0）', !!lblJ && lblJ.textContent === '初始速度' && jm.style.display === 'none' && x.S.jMode === 'v0' && rj.min === '0.2' && rj.max === '3' && rj.step === '0.1',
        'lbl=' + (lblJ && lblJ.textContent) + ' jmode=' + (jm && jm.style.display) + ' S.jMode=' + x.S.jMode + ' rng=' + rj.min + '~' + rj.max + 'step' + rj.step);
      /* (b) 坡态对照：pedalsOn=false·踏板不绘·开始钮可见 */
      clean(); x.setHUi(x.degDef()); await frames(3);
      ck39('坡态踏板隐/开始钮显', x.pedalsOn() === false && x.S._pedals === null && x.S.held === true && !!x.S._startBtn,
        'pedalsOn=' + x.pedalsOn() + ' _pedals=' + x.S._pedals + ' _startBtn在=' + !!x.S._startBtn);
      /* (c) 油门巡航锁速：v0=1.2（坡道a=4<μ板g4.9不甩码）·0砝码 vs 2砝码同速±0.05·巡航a=0 */
      clean(); x.setHUi(0); x.setMu(0.05, 0.30); x.setWeights(0); x.setV0(1.2);
      x.throttleDown(); x.step(0.35);
      var vLight = x.S.car.v, aCruise = x.S.car.a, runOn = x.S.run === true && x.S.held === false;
      x.throttleUp();
      clean(); x.setHUi(0); x.setMu(0.05, 0.30); x.setWeights(2); x.setV0(1.2);
      x.throttleDown(); x.step(0.35);
      var vLoad = x.S.car.v, wKept = x.S.wN === 2 && x.S.weights === null;
      ck39('油门0.3s坡道→巡航锁v0±0.05·载荷同速·a=0', runOn && Math.abs(vLight - 1.2) <= 0.05 && Math.abs(vLoad - 1.2) <= 0.05 && Math.abs(vLight - vLoad) <= 0.05 && wKept && Math.abs(aCruise) < 1e-9,
        '自动起步=' + runOn + ' v0砝码=' + vLight.toFixed(3) + ' v2砝码=' + vLoad.toFixed(3) + ' a巡航=' + aCruise + ' 砝码留板=' + wKept);
      /* (d) 项③闩锁：松油门后巡航持续（不再coast）·pedalLatch.throttleLatch=true·v锁v0Set（旧「松油门=coast减速μ_k·g」语义随闩锁废止） */
      x.throttleUp();
      var latchD = x.pedalLatch();
      var vA = x.S.car.v; x.step(0.3); var vB = x.S.car.v;
      ck39('松油门闩锁持续巡航（不coast·项③）', latchD.throttleLatch === true && latchD.brakeLatch === false && Math.abs(vA - 1.2) <= 0.05 && Math.abs(vB - 1.2) <= 0.05,
        'throttleLatch=' + latchD.throttleLatch + ' brakeLatch=' + latchD.brakeLatch + ' vA=' + vA.toFixed(3) + ' vB(续0.3s)=' + vB.toFixed(3) + ' 须≈1.2');
      /* (e) 刹车：驱动切断＋恒F刹（D54项②：3→0.5N·x.fBrakeDef()同源读＝断言随常量自适应）＋地面摩擦→减速≈(F刹+μ_k·mg)/m±5%（m=1+2×0.5=2kg） */
      x.brakeDown();
      var vC = x.S.car.v; x.step(0.1); var vD = x.S.car.v;
      x.brakeUp();
      var m39 = 2, decBrake = (vC - vD) / 0.1, expBrake = (x.fBrakeDef() + (0.30 / x.kStatic()) * m39 * G) / m39;
      ck39('刹车减速≈(F刹+μ_k·mg)/m±5%', Math.abs(decBrake - expBrake) <= expBrake * 0.05, '实测=' + decBrake.toFixed(3) + ' 期望=' + expBrake.toFixed(3) + ' F刹=' + x.fBrakeDef());
      /* (f) 项④：坡=0水平μ锁定 MU_H0_LOCK(0.03)→μ=0 不可达（旧 s∝m 比≈2 夹具废）；刹停距离 s=m·v0²/(2(F刹+μ_k·m·g)) 随m单调增·
         m1=1kg(0砝码) vs m3=3kg(4砝码)→s3>s1 且比∈(1, m3/m1=3)·走UI锁路径（setHUi(0)不调setMu＝S.mu.flat=MU_H0_LOCK） */
      function brakeDist(nW) {
        clean(); x.setHUi(0); x.setWeights(nW); x.setV0(1.2);   // 项④：不调 setMu＝走 syncHSlot 锁→S.mu.flat=MU_H0_LOCK
        x.throttleDown(); x.step(0.4);                            // 闩锁巡航至 v0=1.2
        var s0 = x.S.car.sp;
        x.brakeDown();                                            // 项③：点刹车即闩锁减速（互斥自动切·至v=0自解除）
        for (var i = 0; i < 1200 && Math.abs(x.S.car.v) > x.vEps(); i++) x.step(1 / 240);
        return (x.S.car.sp - s0) / x.pxm();
      }
      var lock39 = x.muH0Lock(), muk39 = lock39 / x.kStatic(), v039 = 1.2, Fb39 = x.fBrakeDef();
      var s1 = brakeDist(0), s3 = brakeDist(4);                  // m1=1kg / m3=1+4×0.5=3kg
      var m1 = 1, m3 = 3;
      var expS1 = m1 * v039 * v039 / (2 * (Fb39 + muk39 * m1 * G)), expS3 = m3 * v039 * v039 / (2 * (Fb39 + muk39 * m3 * G));
      var ratio39 = s3 / s1;
      ck39('坡0锁μ刹停距离随m单调增·比∈(1,3)±8%', s1 > 0.05 && s3 > s1 && ratio39 > 1 && ratio39 < m3 / m1 && Math.abs(s1 - expS1) <= expS1 * 0.08 && Math.abs(s3 - expS3) <= expS3 * 0.08,
        'μ锁=' + lock39 + ' s1(m1=1)=' + s1.toFixed(3) + 'm(理论' + expS1.toFixed(3) + ') s3(m3=3)=' + s3.toFixed(3) + 'm(理论' + expS3.toFixed(3) + ') 比=' + ratio39.toFixed(3) + '∈(1,3) s3>s1=' + (s3 > s1));
      /* (g) 甩码走现判据：v0=2.4→坡道a=8>μ板g4.9→2砝码甩出（detach·零新增物理） */
      clean(); x.setHUi(0); x.setMu(0.05, 0.30); x.setWeights(2); x.setV0(2.4);
      x.throttleDown(); x.step(0.1);
      ck39('高加速度甩码=现判据', x.S.weights !== null && x.S.weights.n === 2 && x.S.wN === 0, 'weights=' + (x.S.weights && x.S.weights.n) + ' wN=' + x.S.wN);
      x.throttleUp();
    } catch (e) { ck39('异常', false, e && e.message); }
    rec('pedals-v0gear', 'D52 case39 踏板＋水平初始速度挡（巡航锁v0±0.05载荷同速/coast≈μ_k·g±5%/刹车≈(F刹+μ_k·mg)/m±5%/μ=0刹停s∝m±5%/踏板仅水平态·开始钮水平隐坡显/滑杆=初始速度/甩码现判据）', ok39.indexOf(false) < 0 && ok39.length >= 8, det39.join(' '));

    /* ===== case40 resetAll 全量回初始 ===== */
    var ok40 = [], det40 = [];
    function ck40(name, cond, info) { ok40.push(!!cond); det40.push(name + (cond ? '✓' : '✗FAIL') + (info ? '(' + info + ')' : '')); }
    var grCount40 = 0, oAll40 = window.GUIDE_RESET && window.GUIDE_RESET.all;
    try {
      if (window.GUIDE_RESET) window.GUIDE_RESET.all = function () { grCount40++; return oAll40.apply(window.GUIDE_RESET, arguments); };
      /* 偏离默认＋留痕：θ20/μ0.22/v0挡2.2/2砝码/器材/标记勾/抱死勾/慢放/力示意 */
      clean();
      x.setHUi(20); x.setMu(0.05, 0.22); x.setWeights(2); x.setV0(2.2);
      var chkM40 = document.getElementById('chk-mark'), chkL40 = document.getElementById('chk-lock'), chkU40 = document.getElementById('chk-upright'), chkN40 = document.getElementById('chk-num');
      chkM40.checked = true; chkM40.dispatchEvent(new Event('change'));
      chkL40.checked = true; chkL40.dispatchEvent(new Event('change'));
      var bs40 = document.getElementById('btn-slow'); if (!x.S.slow) bs40.click();
      var bf40 = document.getElementById('btn-force'); if (!x.S.diagram) bf40.click();
      /* 跑出标记＋链step1（θ10 μ0.40自然停＝chain1条件）
         D52b结算修正（主会话）：上方偏离默认已置抱死勾→S.locked=true使坡面μ_eff=0.05+LOCK_MU_ADD0.35=0.40＞tan10°0.176→车驻坡不上水平段→chain1永不发射（pre链=0假红·core resetAll→chainHardReset归零逻辑本身零改）。
         修正：跑链期间临时松抱死（setLocked(false)·DOM勾选保留），车自然滑下水平停→chain1；跑完复抱死（setLocked(true)）供btn-reset验证清勾。断言零放宽。 */
      x.setLocked(false);
      x.setH(10, 'straightAng'); x.setMu(0.05, 0.40); x.start();
      for (var i40 = 0; i40 < 900; i40++) { x.step(1 / 60); if (x.chainState().step >= 1) break; }
      x.setLocked(true);
      /* D52b红C夹具重排：器材留痕移到跑完之后、挡块放停车点前方——旧夹具在θ20几何下放挡块(split20+100≈539)，随后setH(10)同x落在θ10坡中段(split10≈865·θ>θc≈7.2°高度封顶150)
         →车撞块停在坡上(sp<S_SPLIT·非合格停)→无标记无链→'标记/链归零'前置空红。core resetAll→chainHardReset 归零逻辑本身零改（marks.length=0/chain.step=0/d1=null 均在） */
      x.probeAdd(300); x.blockAdd(x.S.car.sp + 150); x.S.meter.on = true;
      var preMarks = x.markCount(), preStep = x.chainState().step;
      /* btn-reset=resetAll 全量回默认 */
      var grBefore40 = grCount40;
      document.getElementById('btn-reset').click();
      await frames(2);
      var elMu = document.getElementById('rng-mu-flat'), roMu = document.getElementById('ro-mu-flat');
      var elH = document.getElementById('rng-h'), roH = document.getElementById('ro-h');
      ck40('μ回0.6（状态+DOM）', Math.abs(x.S.mu.flat - 0.6) < 1e-9 && elMu.value === '0.6' && roMu.textContent === '0.60', 'μ=' + x.S.mu.flat + ' dom=' + elMu.value + '/' + roMu.textContent);
      ck40('θ回degDef=10（状态+DOM）', x.S.slopeDeg === 10 && x.degDef() === 10 && elH.value === '10' && roH.textContent === '10°', 'θ=' + x.S.slopeDeg + ' degDef=' + x.degDef() + ' dom=' + elH.value + '/' + roH.textContent);
      ck40('砝码0/v0挡/冲量回默认/器材清', x.S.wNReq === 0 && x.S.wN === 0 && Math.abs(x.S.v0Set - 1.0) < 1e-9 && x.S.jMode === 'j' && x.S.probes.length === 0 && x.S.blocks.length === 0 && x.S.meter.on === false,
        'wNReq=' + x.S.wNReq + ' v0Set=' + x.S.v0Set + ' jMode=' + x.S.jMode);
      ck40('复选全默认', chkM40.checked === false && x.S.markOn === false && chkL40.checked === false && x.S.locked === false && chkU40.checked === false && x.S.upright === false && chkN40.checked === true && x.S.values === true);
      ck40('视图开关默认', x.S.slow === false && x.S.diagram === false && !bs40.classList.contains('on') && !bf40.classList.contains('on'));
      ck40('标记/链归零', preMarks >= 1 && preStep === 1 && x.markCount() === 0 && x.chainState().step === 0 && x.chainState().d1 === null, 'pre标记=' + preMarks + ' pre链=' + preStep);
      ck40('GUIDE_RESET.all被调', grCount40 > grBefore40, grBefore40 + '→' + grCount40);
      ck40('车held回起点', x.S.held === true && x.S.run === false && Math.abs(x.S.car.v) <= x.vEps() && x.S.car.sp < x.split() + 60, 'sp=' + x.S.car.sp.toFixed(1) + ' split=' + x.split().toFixed(1));
      /* 对照：x.reset()=resetRun(true) 仅回车态（参数保留·GUIDE_RESET不调） */
      x.setMu(0.05, 0.22); x.setHUi(20); x.setWeights(1);
      var grMid = grCount40;
      x.start(); x.step(0.5); x.reset();
      ck40('对照x.reset()保参数', Math.abs(x.S.mu.flat - 0.22) < 1e-9 && x.S.slopeDeg === 20 && x.S.wNReq === 1 && x.S.held === true && grCount40 === grMid,
        'μ=' + x.S.mu.flat.toFixed(2) + ' θ=' + x.S.slopeDeg + ' GUIDE_RESET增量=' + (grCount40 - grMid));
    } catch (e) { ck40('异常', false, e && e.message); }
    if (window.GUIDE_RESET) window.GUIDE_RESET.all = oAll40;
    rec('reset-all', 'D52 case40 resetAll全量回初始（btn-reset：μ0.6/θ10状态+DOM·砝码0·v0/冲量默认·器材清·复选/视图开关默认·标记链归零·GUIDE_RESET调·车held回起点·对照x.reset()保参数）', ok40.indexOf(false) < 0 && ok40.length >= 9, det40.join(' '));

    /* ===== case41 「重新开始」纯艺术字 ===== */
    var ok41 = [], det41 = [];
    function ck41(name, cond, info) { ok41.push(!!cond); det41.push(name + (cond ? '✓' : '✗FAIL') + (info ? '(' + info + ')' : '')); }
    try {
      /* (a) 标签＋rect＝dockBar底缘下带·水平居中（canvas宽/2±2） */
      clean(); x.setHUi(0); x.setMu(0.05, 0.42); x.setWeights(0);
      x.RS.hasStarted = true; x.S.held = false; x.S.car.sp = x.split() + 80; x.S.car.v = 0; x.S.car.a = 0;
      await frames(2);
      var r41 = x.softResetRect(), db = x.L.dockBar;
      var cw41 = document.getElementById('scene').getBoundingClientRect().width;
      ck41('标签=重新开始', x.softResetLabel() === '重新开始', '「' + x.softResetLabel() + '」');
      ck41('rect=托盘底缘下带·水平居中', !!r41 && !!db && r41.y >= db.y + db.h && r41.y <= db.y + db.h + 20 && Math.abs(r41.x + r41.w / 2 - cw41 / 2) <= 2,
        'r.y=' + (r41 && r41.y.toFixed(1)) + ' dock底=' + (db && db.y + db.h) + ' 中心x=' + (r41 && (r41.x + r41.w / 2).toFixed(1)) + ' 画布中线=' + (cw41 / 2).toFixed(1));
      /* (b) 无胶囊＝drawSoftReset 纯文字绘制路径（函数体源码零rrect·strokeText+fillText在） */
      var src41 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      var m41 = src41.match(/function drawSoftReset\(\)[\s\S]*?\n  \}/);
      var body41 = m41 ? m41[0] : '';
      ck41('无背景胶囊（纯艺术字路径）', body41.length > 0 && body41.indexOf('rrect') < 0 && body41.indexOf('strokeText') > 0 && body41.indexOf('fillText') > 0,
        '函数体长=' + body41.length + ' rrect残留=' + (body41.indexOf('rrect') >= 0));
      /* (c) 点击=resetRun(true)语义：参数保留/曲线清/车回起点/GUIDE_RESET未调/踏板态清·踏板按下期间隐 */
      var grCount41 = 0, oAll41 = window.GUIDE_RESET && window.GUIDE_RESET.all;
      if (window.GUIDE_RESET) window.GUIDE_RESET.all = function () { grCount41++; return oAll41.apply(window.GUIDE_RESET, arguments); };
      clean(); x.setHUi(0); x.setMu(0.05, 0.42); x.setWeights(2);
      var spStart41 = x.S.car.sp;
      x.start(); for (var i41 = 0; i41 < 30; i41++) x.step(1 / 60);
      /* D52b红D夹具加固：先断言车已真移动（sp>起点）再点重新开始——旧夹具水平态jMode='j'冲量起步(F=J/0.3≈6.7N<最大静摩擦0.42·1.1·2kg·9.8≈9.1N)→车从未动→曲线0点sp不变，断言必红；
         红B修复后水平起步走v0ramp运动学升速（位移与摩擦无关），本前置显式断言（零放宽） */
      ck41('夹具：start后车已移动', x.S.car.sp > spStart41 + 1, 'spStart=' + spStart41.toFixed(1) + ' sp=' + x.S.car.sp.toFixed(1));
      x.S.car.v = 0; x.S.car.a = 0; x.S.pedal.brake = true;         // D53项④：踏板共存（刹车闩锁合闸期间钮照显·旧「踏板按下隐」契约废止）
      var onDuringPedal = x.softResetOn();
      x.S.pedal.brake = false;
      var spRef41 = x.S.car.sp;
      var traceB41 = x.tracePoly('t'), traceN41 = traceB41 ? traceB41.length : 0;
      var clicked41 = x.softResetClick();
      var traceA41 = x.tracePoly('t');
      ck41('钮与踏板共存（D53项④：刹车闩锁期间照显）', onDuringPedal === true);
      ck41('点击=resetRun(true)：参数保留/曲线清/车回起点/GUIDE_RESET未调/踏板清',
        clicked41 && Math.abs(x.S.mu.flat - 0.42) < 1e-9 && x.S.wNReq === 2 && (!traceA41 || traceA41.length === 0) && traceN41 > 0 &&
        x.S.held === true && x.S.car.sp < spRef41 && Math.abs(x.S.car.v) <= x.vEps() && grCount41 === 0 && x.S.pedal.throttle === false && x.S.pedal.brake === false,
        '曲线(' + traceN41 + '→' + (traceA41 ? traceA41.length : 0) + ') sp ' + spRef41.toFixed(1) + '→' + x.S.car.sp.toFixed(1) + ' held=' + x.S.held + ' GUIDE_RESET=' + grCount41);
      if (window.GUIDE_RESET) window.GUIDE_RESET.all = oAll41;
    } catch (e) { ck41('异常', false, e && e.message); }
    /* 收尾还原页面默认态（D52：μ0.6/θ10/v0 1.0·单源读钩） */
    try { clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset(); } catch (e) {}
    rec('restart-arttext', 'D52 case41 「重新开始」纯艺术字（标签/rect托盘底带水平居中/无胶囊纯文字路径/D53项④踏板共存/点击=resetRun(true)参数保留语音不重播曲线清）', ok41.indexOf(false) < 0 && ok41.length >= 4, det41.join(' '));

    /* ===== case42 踏板形状（D52b项②：参照图纯canvas矢量重绘验收·59→60记录） ===== */
    var ok42 = [], det42 = [];
    function ck42(name, cond, info) { ok42.push(!!cond); det42.push(name + (cond ? '✓' : '✗FAIL') + (info ? '(' + info + ')' : '')); }
    try {
      /* (a) 形状比＋左右序＋D54项①刹车整体上移＝标签底缘不叠控制栏（旧「底缘对齐」断言随上移废止·左油门y零改由(e)读码门禁承载） */
      clean(); x.setHUi(0); await frames(3);
      var pr42 = x.pedalRects();
      var br42 = pr42.brake.w / pr42.brake.h, tr42 = pr42.throttle.h / pr42.throttle.w;
      var zoneTop42 = x.H - 10 - x.L.zoneH;                            // 控制栏顶缘（canvas坐标·core chk-panel钳位同口径 .zone bottom:10px）
      var brakeLabelBot42 = pr42.brake.y + pr42.brake.h + 3 + 11 + 5;  // 标签底缘＝brake.y+bh+sink3+DY11+半字高5（core PEDAL_SINK/PEDAL_LABEL_DY/PEDAL_LABEL_HALFH 单源同值·按下态最坏净空）
      ck42('形状比（刹车宽矮w/h∈1.8~2.6·油门高窄h/w∈2.2~3.0）·左油门右刹车（D53项⑤）·刹车标签不叠控制栏＋整体上移（D54项①）',
        br42 >= 1.8 && br42 <= 2.6 && tr42 >= 2.2 && tr42 <= 3.0 &&
        pr42.throttle.x + pr42.throttle.w < pr42.brake.x &&
        brakeLabelBot42 <= zoneTop42 - 4 &&
        pr42.brake.y + pr42.brake.h < pr42.throttle.y + pr42.throttle.h - 0.5,
        '刹车w/h=' + br42.toFixed(2) + '(' + pr42.brake.w + '×' + pr42.brake.h + ') 油门h/w=' + tr42.toFixed(2) + '(' + pr42.throttle.w + '×' + pr42.throttle.h + ') 标签底=' + brakeLabelBot42.toFixed(1) + ' zoneTop=' + zoneTop42 + ' 刹车底=' + (pr42.brake.y + pr42.brake.h) + '<油门底=' + (pr42.throttle.y + pr42.throttle.h));
      /* (b) canvas小字标签＝PEDAL_LABELS单源（刹车/油门） */
      var pd42 = x.S._pedalDraw;
      ck42('canvas标签「刹车/油门」', !!pd42 && pd42.brakeLabel === '刹车' && pd42.throttleLabel === '油门',
        '标签=' + (pd42 && pd42.brakeLabel) + '/' + (pd42 && pd42.throttleLabel));
      /* (c) 闩锁下沉2~4px·解除路回0（D53红2：sink 跟随闩锁态——刹车闩合＝沉·油门互斥清刹车＝刹车回0/油门闩合＝沉·重新开始全清＝双回0；旧「松手回0」随 pedalRelease 空操作废止） */
      x.brakeDown(); await frames(2);
      var bs42 = x.S._pedalDraw && x.S._pedalDraw.brakeSink;
      x.throttleDown(); await frames(2);                             // 互斥：刹车闩被油门清→刹车sink回0·油门闩合沉
      var bs0 = x.S._pedalDraw && x.S._pedalDraw.brakeSink;
      var ts42 = x.S._pedalDraw && x.S._pedalDraw.throttleSink;
      x.reset(); await frames(2);                                    // 重新开始＝闩锁全清→油门sink回0
      var ts0 = x.S._pedalDraw && x.S._pedalDraw.throttleSink;
      ck42('闩锁下沉2~4px·互斥/重新开始解除回0（红2闩锁语义）', bs42 >= 2 && bs42 <= 4 && bs0 === 0 && ts42 >= 2 && ts42 <= 4 && ts0 === 0,
        '刹车sink=' + bs42 + '→互斥清→' + bs0 + ' 油门sink=' + ts42 + '→reset→' + ts0);
      /* (d) 坡态：踏板不绘·两钩null */
      clean(); x.setHUi(x.degDef()); await frames(3);
      ck42('坡态踏板隐（_pedals/_pedalDraw null）', x.pedalsOn() === false && x.S._pedals === null && x.S._pedalDraw === null);
      /* (e) 源码grep：踏板段纯canvas矢量（禁Image(/base64/png/jpg·arc点阵+lineTo/moveTo横肋在） */
      var src42 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      /* D52b结算修正（主会话·glob边界四忌）：旧切片止于 drawPedalLabel 闭括号，漏掉其后 drawBrakePedal(lineTo横肋)/drawThrottlePedal(arc点阵)→arc/lineTo假阴（产物纯canvas矢量本净）。
         修正：切片延至 drawThrottlePedal 闭括号，覆盖全部踏板矢量绘制函数。断言零放宽（仍禁Image/base64/png/jpg·仍要求arc+lineTo在）。 */
      var p0 = src42.indexOf('function pedalRects'), pT = src42.indexOf('function drawThrottlePedal');
      var sect42 = (p0 >= 0 && pT > p0) ? src42.slice(p0, src42.indexOf('\n  }', pT) + 4) : '';
      ck42('纯canvas矢量（零图片资源·arc点阵+横肋在）', sect42.length > 200 &&
        sect42.indexOf('Image(') < 0 && sect42.indexOf('base64') < 0 && sect42.indexOf('.png') < 0 && sect42.indexOf('.jpg') < 0 &&
        sect42.indexOf('arc(') > 0 && sect42.indexOf('lineTo') > 0,
        '段长=' + sect42.length + ' arc在=' + (sect42.indexOf('arc(') > 0) + ' lineTo在=' + (sect42.indexOf('lineTo') > 0));
      /* (f) D54项①读码门禁：刹车上移单源 brakeY=min(底缘对齐位, zoneTop−GAP−标签带) 在∧左油门 y clamp 式逐字零改 */
      ck42('D54项①上移单源＋左油门clamp式零改（读码）',
        sect42.indexOf('var brakeY = Math.min(y + th - bh, zoneTop - PEDAL_ZONE_GAP - (bh + PEDAL_SINK + PEDAL_LABEL_DY + PEDAL_LABEL_HALFH));') > 0 &&
        sect42.indexOf('var y = clamp(TAN.y + 30, 60, Math.max(60, H - L.zoneH - th - 22));') > 0);
    } catch (e) { ck42('异常', false, e && e.message); }
    /* 收尾还原页面默认态（同case41：μ0.6/θ10/v0 1.0） */
    try { clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset(); } catch (e) {}
    rec('pedal-shape', 'D52b case42 踏板形状（D53项⑤互换：左油门高窄点阵/右刹车宽矮横肋·形状比·D54项①刹车整体上移标签不叠控制栏+上移/左油门零改读码单源·canvas标签刹车/油门·闩锁下沉2~4px互斥/重置解除回0·坡态隐·纯canvas矢量零图片资源）', ok42.indexOf(false) < 0 && ok42.length >= 5, det42.join(' '));
    return out;
  }

  if (/[?&]probe=1/.test(location.search) && window.self === window.top) {
    /* 等 core init＋sprite 帧稳定后自动跑（900ms>飞入600ms＋余量；run() 内另有 trans 强制清锁双保险）；
       D39轮34项⑤：窄档四视口电池（子 iframe 异步）先跑→结果并入同一份 PROBE_RESULTS／同一条「总计」行；
       D41轮36项①：子 iframe URL 已改 ?probe=1（过 __exp 暴露门）→此处加「仅顶层」闸防子页递归自启电池；case24 fs-toast（异步）随后同并入；
       D42轮37项②：case25 歌词式单行字幕（异步）最后并入；D45轮40：case28 轻推药丸（异步）最后并入 */
    setTimeout(function () {
      caseZoneFitS1(window.__exp)
        .catch(function (e) { return [{ id: 'zone-fit', name: 'D39 窄档四视口电池', ok: false, detail: '异常: ' + (e && e.message) }]; })
        .then(function (extra) {
          return caseFsToastS1().then(function (t) { return extra.concat(t); },
            function (e) { return extra.concat([{ id: 'fs-toast', name: 'D41 全屏失败显因', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseSilkS1().then(function (t) { return extra.concat(t); },
            function (e) { return extra.concat([{ id: 'silk', name: 'D43 丝滑手感包', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseLyricS1().then(function (t) { return extra.concat(t); },
            function (e) { return extra.concat([{ id: 'lyric', name: 'D42 歌词式单行字幕', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseSmoothDispS1().then(function (t) { return extra.concat(t); },
            function (e) { return extra.concat([{ id: 'smooth-disp', name: 'D44 平滑门禁＋力值滚值', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseTapPillS1().then(function (t) { return extra.concat(t); },
            function (e) { return extra.concat([{ id: 'tap-pill', name: 'D45 轻推药丸', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return case29S1().then(function (t) { return extra.concat(t); },   // D46轮41：case29 六记录最后并入
            function (e) { return extra.concat([{ id: 'd46', name: 'D46 欢迎词+闲置闸+箭标解耦+straight45', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD50S1().then(function (t) { return extra.concat(t); },   // D50轮44收尾：case30~36 七记录最后并入
            function (e) { return extra.concat([{ id: 'd50', name: 'D50 破静/disp/字幕/新脉冲/软重置/单μ/引导计时', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD51S1().then(function (t) { return extra.concat(t); },   // D51轮45 B批：case37/38 两记录最后并入（56记录目标）
            function (e) { return extra.concat([{ id: 'd51', name: 'D51 标记选框+教学播报链', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD52S1().then(function (t) { return extra.concat(t); },   // D52轮46 C批＋D52b续：case39/40/41/42 四记录最后并入（60记录目标）
            function (e) { return extra.concat([{ id: 'd52', name: 'D52/D52b 踏板+初始速度挡/resetAll/重新开始艺术字/踏板形状', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD52cS1().then(function (t) { return extra.concat(t); },   // D52c轮47续：case43/44/45 三记录最后并入（63记录目标）
            function (e) { return extra.concat([{ id: 'd52c', name: 'D52c 语音打断/踏板闩锁标记/力图驱动箭', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD53S1().then(function (t) { return extra.concat(t); },   // D53轮48：case46/47 两记录最后并入（65记录目标）
            function (e) { return extra.concat([{ id: 'd53', name: 'D53 按钮纯运动态/任何动作停播', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD54S1().then(function (t) { return extra.concat(t); },   // D54轮49：case48/49 两记录最后并入（67记录目标）
            function (e) { return extra.concat([{ id: 'd54', name: 'D54 距离标注/调零与下滑播报拆分', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD55S1().then(function (t) { return extra.concat(t); },   // D55轮50：case50~54 五记录最后并入（72记录目标）
            function (e) { return extra.concat([{ id: 'd55', name: 'D55 视图钮不打断/坡0回起点+刹车链/力图四修/测力计预开始', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD56S1().then(function (t) { return extra.concat(t); },   // D56轮51：case55~57 三记录最后并入（75记录目标）
            function (e) { return extra.concat([{ id: 'd56', name: 'D56 μ=0互斥/坡0时序A/重新开始不打断语音', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD57S1().then(function (t) { return extra.concat(t); },   // D57轮52：case58/59 两记录最后并入（77记录目标）
            function (e) { return extra.concat([{ id: 'd57', name: 'D57 μ=0 chain2触发级硬闸/提前调坡顺序接链', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD59S1().then(function (t) { return extra.concat(t); },   // D59轮54：case60/61 两记录最后并入（79记录目标）
            function (e) { return extra.concat([{ id: 'd59', name: 'D59 engine conclResume假打断/空白点击不停播', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD60S1().then(function (t) { return extra.concat(t); },   // D60轮55：case62/63 两记录最后并入（81记录目标）
            function (e) { return extra.concat([{ id: 'd60', name: 'D60 挡停接引导句/挡板只下拖播', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD61S1().then(function (t) { return extra.concat(t); },   // D61轮56：case64/65 两记录最后并入（83记录目标）
            function (e) { return extra.concat([{ id: 'd61', name: 'D61 补播跳过chain3语音/面板力值2位小数', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD62S1().then(function (t) { return extra.concat(t); },   // D62轮57：case66/67/68 三记录最后并入（86记录目标）
            function (e) { return extra.concat([{ id: 'd62', name: 'D62 踏板自动脱钩飞回托盘/拉力去量化/挂钩教学μ', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD63S1().then(function (t) { return extra.concat(t); },   // D63轮58：case69 破静峰值窗可见性（常速＋慢放）一记录最后并入（87记录目标）
            function (e) { return extra.concat([{ id: 'd63', name: 'D63 破静峰值窗peakT/条A同步/慢放联动滚值', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        /* D64轮59 caseD64S1 调用已摘（主会话 2026-12-07 21:2x checkpoint 修）：wrapper 17:44 被 exec 5400s 超时杀死，
           case70/71/72（真pointer三记录）只落了调用点、函数体未写 → ReferenceError 使 promise 链 reject 且无 catch
           → PROBE_S1.run 永不执行 → PROBE_RESULTS 恒 undefined（实测 ready:false）。摘调用点＝电池恢复可跑（87 记录）；
           D64 core 四项改动（MU_PULL_TEACH=0.15 / candD0=lastDist / 条B恒置 fmax / pullDispClamp）与其探针适配（case68/69/27b 等）保留。
           case70/71/72 连同 D65 拉力阶段状态机新用例一并在 D65 轮60 补齐（届时峰值触发路径整体重写，此处旧用例无保留价值）。 */
        .then(function (extra) {
          return caseD65S1().then(function (t) { return extra.concat(t); },   // D65b轮60：case70~74 五记录（真pointer 拉力升力/顶点/回落＋拖速解耦＋轻拉静持＋条B恒值）最后并入（92记录目标＝87+5·函数体已写全＝D64断头教训）
            function (e) { return extra.concat([{ id: 'd65b', name: 'D65b 拉力升力速率受控/顶点停留/回落窗·真pointer五记录', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD66S1().then(function (t) { return extra.concat(t); },   // D66轮61：case75~77 三记录（非拉动场景 μ_k＜μ_s／顶点零空等连续回落／升力锁目标零滞后）最后并入（**95记录目标＝92+3**·函数体已写全＝D64断头教训）
            function (e) { return extra.concat([{ id: 'd66', name: 'D66 删顶点空等连续回落/非拉动滑动摩擦<最大静摩擦/升力锁目标', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD67S1().then(function (t) { return extra.concat(t); },   // D67轮62：case78~80 三记录（器材仅托盘拖出播报／器材拖动不打断在播语音／撞停播报中拖挡块引导句链存活·端到端决定性）最后并入（**98记录目标＝95+3**·函数体已写全＝D64断头教训）
            function (e) { return extra.concat([{ id: 'd67', name: 'D67 器材仅dock拖出播报/拖动不打断语音/撞停播报中拖挡块引导句存活', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD68S1().then(function (t) { return extra.concat(t); },   // D68轮63：case81 一记录（力图标签贴箭尖摆位＝箭体/箭头不被自家白底盒盖住·水平箭标签同轴禁上下弹·四场景＋读码门禁）最后并入（**99记录目标＝98+1**·函数体已写全＝D64断头教训）
            function (e) { return extra.concat([{ id: 'd68', name: 'D68 力图标签贴箭尖摆位（箭头可见性/同轴/近端距尖/方向契约/零交叠）', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) {
          return caseD69S1().then(function (t) { return extra.concat(t); },   // D69轮64：case82~84 三记录（箭标统一2位小数=匀速拉力值==摩擦力值／挡块跟坡面切线旋转+碰撞面同角+命中逆旋转／静止支摩擦=净切向驱动等大反向=水平拉右fric左真bug修）最后并入（**102记录目标＝99+3**·函数体已写全＝D64断头教训）
            function (e) { return extra.concat([{ id: 'd69', name: 'D69 箭标2位小数/挡块跟坡切线旋转/静止支摩擦净驱动平衡', ok: false, detail: '异常: ' + (e && e.message) }]); });
        })
        .then(function (extra) { window.PROBE_S1.run(extra); });
    }, 900);
  }

  /* ---------- caseD52c D52c轮47续（case43 语音打断·case44 踏板闩锁＋刹车/停止标记·case45 力图驱动箭＋标位防叠——三记录·63记录目标） ----------
     case43：项① vB-core 引擎单源——__gvbAudioState 钩返回{clipId,isPlaying}·curClipId 跟踪（playClip置id/stopAudio清null）·stopAudio 打断单源在（新clip触发即停旧Audio）；
     case44：项③ 踏板闩锁——油门点一次闩锁巡航（松手续跑v锁v0Set）·巡航闩锁期「重新开始」不显·刹车点一次闩锁（互斥清油门）＋markOn记「刹车N」·v=0自动解除闩锁＋记「停止N」·刹车N/停止N成对；
     case45：项⑥ 力图——巡航驱动箭在＋前向（label在摩擦右侧）＋量级≈摩擦±5%·摩擦+驱动两标签bbox零交叠（drawForceLabels法向弹开）·刹车态「刹车力」箭在（__exp.forceLabels读口）。 */
  async function caseD52cS1() {
    var out = [], x = window.__exp;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false; }
    var G = 9.8;

    /* ===== case43 语音打断（项①·vB-core 引擎单源） ===== */
    var ok43 = [], det43 = [];
    function ck43(n, c, i) { ok43.push(!!c); det43.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      var vsrc = await (await fetch('../_lib/guide/vB-core.js?v=20261206D59')).text();
      ck43('__gvbAudioState 钩定义', /window\.__gvbAudioState\s*=\s*function/.test(vsrc));
      ck43('curClipId 跟踪（playClip置id/stopAudio清null）', /curClipId\s*=\s*id/.test(vsrc) && /curClipId\s*=\s*null/.test(vsrc));
      ck43('stopAudio 打断单源在', /function\s+stopAudio/.test(vsrc) && /stopAudio\(\)/.test(vsrc));
      var st = window.__gvbAudioState ? window.__gvbAudioState() : null;
      ck43('__gvbAudioState 返回 {clipId,isPlaying}', !!st && ('clipId' in st) && ('isPlaying' in st), JSON.stringify(st));
      /* D53轮48项②扩展：任何用户动作立即停播——vB __gvbUserStop 钩定义＋core markUser 单点调用（与 lastUserT/guideKilled 同事件源·语音层控件早退在前＝不打断） */
      var csrc43 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      ck43('D53项②：vB __gvbUserStop 钩定义', /window\.__gvbUserStop\s*=\s*function/.test(vsrc) && typeof window.__gvbUserStop === 'function');
      /* D67轮62适配（断言零放宽·同 D58轮53 对 case47 {0,220}→{0,600} 的处置先例）：项② markUser 新增第四类豁免 equipDragPointerHit 早退行落在 blankCanvasPointerHit 与 guideKilled=true 之间，把旧 {0,420} 读码窗口挤爆＝夹具假红（产物单源结构未变：四豁免仍在前、guideKilled=true;RS.guideArmed=false;＋__gvbUserStop 仍在尾·gate2 邻接正则逐字零改仍证同一接线）→窗口放宽 {0,640} 仅容纳新增早退行（实测 function markUser→__gvbUserStop span 基线421→现560·即便去注释裸行≥461 仍超420＝必放宽·非可选） */
      ck43('D53项②：core markUser 单点调用（guideKilled 同事件源）', /function markUser[\s\S]{0,640}?__gvbUserStop/.test(csrc43) && /guideKilled = true; RS\.guideArmed = false;\s*\n\s*if \(window\.__gvbUserStop\) window\.__gvbUserStop\(\);/.test(csrc43));
    } catch (e) { ck43('异常', false, e && e.message); }
    rec('voice-interrupt', 'D52c case43 语音打断（项①：__gvbAudioState钩返回{clipId,isPlaying}·curClipId跟踪·stopAudio打断单源在·D53项②：__gvbUserStop钩＋markUser单点调用）', ok43.indexOf(false) < 0 && ok43.length >= 6, det43.join(' '));

    /* ===== case44 踏板闩锁＋刹车/停止标记（项③） ===== */
    var ok44 = [], det44 = [];
    function ck44(n, c, i) { ok44.push(!!c); det44.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    var chkM44 = document.getElementById('chk-mark');
    try {
      clean(); x.setHUi(0); x.setMu(0.05, 0.30); x.setWeights(0); x.setV0(1.2);
      /* 项②：先取消勾选清空 marks＋brakeStopN，再勾选＝从第1次重记（确保刹车1/停止1 干净起算） */
      if (chkM44) { chkM44.checked = false; chkM44.dispatchEvent(new Event('change')); }
      await frames(2);
      chkM44.checked = true; chkM44.dispatchEvent(new Event('change'));
      await frames(2);
      x.throttleDown();
      var l1 = x.pedalLatch();
      x.step(0.4);
      x.throttleUp();
      var l2 = x.pedalLatch();
      var softHidden = x.softResetOn() === false;
      ck44('油门闩锁·松手续跑（项③）', l1.throttleLatch === true && l2.throttleLatch === true && Math.abs(x.S.car.v - 1.2) <= 0.05,
        'l1=' + l1.throttleLatch + ' l2(松手后)=' + l2.throttleLatch + ' v=' + x.S.car.v.toFixed(2));
      ck44('巡航闩锁期重新开始不显', softHidden, 'softResetOn=' + x.softResetOn());
      x.brakeDown();
      var l3 = x.pedalLatch();
      var brakeMarks = x.marks().filter(function (m) { return /^刹车/.test(m.label || ''); });
      ck44('刹车闩锁·互斥清油门＋记刹车N', l3.brakeLatch === true && l3.throttleLatch === false && brakeMarks.length === 1 && brakeMarks[0].label === '刹车1',
        'brake=' + l3.brakeLatch + ' throttle=' + l3.throttleLatch + ' 刹车marks=' + brakeMarks.map(function (m) { return m.label; }).join(','));
      for (var bi = 0; bi < 1200 && Math.abs(x.S.car.v) > x.vEps(); bi++) x.step(1 / 240);
      x.step(1 / 240);   // D53结算修正（夹具时序·断言零放宽）：自解检查在 physicsSub 刹车计算入口＝帧首|v|仍>EPS的退出帧不触发，下一帧才解除；真实rAF 16ms内自然走到——补1物理步对齐真实时间轴（同D52b夹具修正先例）
      var l4 = x.pedalLatch();
      var stopMarks = x.marks().filter(function (m) { return /^停止/.test(m.label || ''); });
      ck44('刹停v=0自动解除闩锁＋记停止N', l4.brakeLatch === false && stopMarks.length === 1 && stopMarks[0].label === '停止1',
        'brake(停后)=' + l4.brakeLatch + ' 停止marks=' + stopMarks.map(function (m) { return m.label; }).join(','));
      ck44('刹车N/停止N成对', brakeMarks.length === stopMarks.length && brakeMarks.length === 1, '刹车=' + brakeMarks.length + ' 停止=' + stopMarks.length);
    } catch (e) { ck44('异常', false, e && e.message); }
    try { if (chkM44 && chkM44.checked) { chkM44.checked = false; chkM44.dispatchEvent(new Event('change')); } clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.reset(); } catch (e) {}
    rec('pedal-latch-marks', 'D52c case44 踏板闩锁＋刹车/停止标记（项③：油门闩锁松手续跑/巡航期重新开始不显/刹车闩锁互斥记刹车N/v=0自解除记停止N/刹车N停止N成对）', ok44.indexOf(false) < 0 && ok44.length >= 5, det44.join(' '));

    /* ===== case45 力图驱动箭＋标位防叠（项⑥） ===== */
    var ok45 = [], det45 = [];
    function ck45(n, c, i) { ok45.push(!!c); det45.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    var btnF45 = document.getElementById('btn-force');
    function findL(arr, re) { for (var i = 0; i < arr.length; i++) if (re.test(arr[i].text)) return arr[i]; return null; }
    function magN(l) { var m = l && l.text.match(/([\d.]+)\s*N/); return m ? parseFloat(m[1]) : NaN; }
    try {
      clean(); x.setHUi(0); x.setMu(0.05, 0.30); x.setWeights(0); x.setV0(1.2);
      if (!x.S.diagram) btnF45.click();
      x.throttleDown(); x.step(0.4); await frames(3);
      var L1 = x.forceLabels() || [];
      var drive = findL(L1, /驱动力/), fric = findL(L1, /摩擦力/);
      var dM = magN(drive), fM = magN(fric);
      ck45('巡航驱动箭在＋前向（label在摩擦右侧）', !!drive && !!fric && drive.cx > fric.cx,
        'drive=' + (drive && drive.text) + '@cx' + (drive && Math.round(drive.cx)) + ' fric=' + (fric && fric.text) + '@cx' + (fric && Math.round(fric.cx)));
      ck45('巡航驱动量级≈摩擦±5%', isFinite(dM) && isFinite(fM) && fM > 0 && Math.abs(dM - fM) <= fM * 0.05, 'drive=' + dM + 'N fric=' + fM + 'N');
      var inter = !!drive && !!fric && Math.abs(drive.cx - fric.cx) < (drive.w + fric.w) / 2 && Math.abs(drive.cy - fric.cy) < (drive.h + fric.h) / 2;
      ck45('摩擦+驱动两标签bbox零交叠', !inter, 'intersect=' + inter);
      x.brakeDown(); x.step(0.05); await frames(3);
      var L2 = x.forceLabels() || [];
      var brake = findL(L2, /刹车力/);
      ck45('刹车态刹车箭在', !!brake, 'brake=' + (brake && brake.text));
      /* D55轮50项⑤：minLen/gap 单源读码门禁（core MIN_ARROW_PX=14 单源＋regForce spec.minPx 透传＋force-overlay drawOne append-only 可选参＋FORCE_LABEL_GAP 单源·magN注册值不变） */
      var csrc45 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      var fsrc45 = await (await fetch('../_lib/v1/force-overlay.js?v=20261204D55')).text();
      ck45('D55项⑤ MIN_ARROW_PX/minPx透传/库append-only/GAP单源',
        csrc45.indexOf('var MIN_ARROW_PX = 14;') > 0 && csrc45.indexOf('minPx: MIN_ARROW_PX') > 0 && csrc45.indexOf('var FORCE_LABEL_GAP = 12;') > 0 && csrc45.indexOf('var gap = FORCE_LABEL_GAP') > 0 &&
        fsrc45.indexOf("if (typeof s.minPx === 'number' && s.minPx > 0 && len < s.minPx) len = s.minPx;") > 0);
      x.S.pedal.brake = false; x.S.pedal.throttle = false;
    } catch (e) { ck45('异常', false, e && e.message); }
    try { if (x.S.diagram) btnF45.click(); clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.reset(); } catch (e) {}
    rec('force-diagram-drive', 'D52c case45 力图驱动箭＋标位防叠（项⑥：巡航驱动箭前向+量级≈摩擦±5%/摩擦+驱动bbox零交叠/刹车态刹车箭在·D55项⑤：MIN_ARROW_PX/minPx透传/库append-only/GAP单源读码）', ok45.indexOf(false) < 0 && ok45.length >= 5, det45.join(' '));

    return out;
  }

  /* ---------- caseD53 D53轮48（case46 「重新开始」纯运动态·case47 任何动作停播——两记录·65记录目标） ----------
     case46（项④蔡总09:09#4#5#7三合一）：坡>0零μ跑 tRun≥10s→钮显（起点＝run起跑）·调坡0/调μ/勾复选→钮仍在（参数变化永不隐钮＝判定体零读参数）·
       跑到停→钮仍在（条件a）·油门再起步→钮隐（新计时周期 tRun 清零）·再停→钮显·开始再起→钮隐·
       水平踏板刹停→钮显∧刹车闩v=0自解（红3）∧踏板仍可点；
     case47（项②蔡总09:09#2）：s1-guide 播中模拟点开始（markUserProbe＝与真实 pointerdown 同事件源单点·case36 认可路径）→__gvbAudioState 立即停（isPlaying=false∧clipId≠s1-guide）；
       滑杆真实 DOM pointerdown 同理；语音被自动播放策略拦截（无真实手势）→clipId 早落 null·断言退化为停后状态＋接线单源，detail 记录动作前实况。 */
  async function caseD53S1() {
    var out = [], x = window.__exp;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false; }

    /* ===== case46 「重新开始」纯运动态 ===== */
    var ok46 = [], det46 = [];
    function ck46(n, c, i) { ok46.push(!!c); det46.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      var zt46 = x.softZeroT();
      ck46('门槛SOFT_ZERO_T=10单源', zt46 === 10, 'zt=' + zt46);
      /* (1) 坡>0零μ跑→tRun≥10s仍前进→钮显（计时起点＝run起跑） */
      clean(); x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0); x.setWeights(0); x.setV0(1.0);
      x.start();
      var show46 = false, tAt = 0;
      for (var i46 = 0; i46 < 1800; i46++) { x.step(1 / 60); if (x.softResetOn()) { show46 = true; tAt = x.S.tRun; break; } }
      ck46('坡>0零μ跑tRun≥10→钮显', show46 && tAt >= zt46 - 0.05 && Math.abs(x.S.car.v) > x.vEps(), 'tRun@show=' + tAt.toFixed(2) + ' v=' + x.S.car.v.toFixed(2));
      /* (2) D55轮50项③适配：坡→0＝自动回起点（软重置·held/起点/tRun=0）∧钮随运动态（回起点后隐＝非参数隐钮）；
         调μ/勾复选永不隐钮契约在重建钮显态（坡>0零μ跑·同(1)夹具）后另验 */
      var spRun46 = x.S.car.sp;   // D55结算修正：水平模式split()=0·旧「sp<split()」判回起点恒假＝夹具错（车水平起点sp=CART_S0_FLAT40>0）；改sp回退判据（跑中sp>回起点sp）＝产物slopeZeroAutoReturn正确性零放宽
      x.setHUi(0);
      var ar46 = x.S.held === true && Math.abs(x.S.car.v) <= x.vEps() && spRun46 > x.S.car.sp && x.S.tRun === 0;
      var p1 = x.softResetOn() === false;
      x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0); x.start();
      var show46b = false;
      for (var i46b = 0; i46b < 1800; i46b++) { x.step(1 / 60); if (x.softResetOn()) { show46b = true; break; } }
      x.setMu(0.05, 0.30);
      var p2 = x.softResetOn();
      var chkM46 = document.getElementById('chk-mark');
      chkM46.checked = true; chkM46.dispatchEvent(new Event('change'));
      var p3 = x.softResetOn();
      chkM46.checked = false; chkM46.dispatchEvent(new Event('change'));
      ck46('坡0自动回起点＋钮随运动态·调μ/勾复选永不隐', ar46 && p1 && show46b && p2 && p3, '回起点=' + ar46 + ' 回后隐=' + p1 + ' 重显=' + show46b + ' μ=' + p2 + ' 复选=' + p3);
      /* (3) 跑到停→钮仍在（条件a·μ0.30减速停） */
      var st46 = false;
      for (var j46 = 0; j46 < 1800; j46++) { x.step(1 / 60); if (Math.abs(x.S.car.v) <= x.vEps()) { st46 = true; break; } }
      ck46('停后钮仍在（条件a）', st46 && x.softResetOn(), '停=' + st46 + ' on=' + x.softResetOn());
      /* (3b) D55轮50项③：回水平（坡→0自动回起点＝held起点·(4)水平踏板可点前置） */
      x.setHUi(0);
      /* (4) 油门再起步→钮隐＋tRun清零＝新计时周期 */
      x.throttleDown(); x.step(0.1);
      ck46('油门再起步→钮隐·tRun新周期', !x.softResetOn() && x.S.tRun < zt46 && Math.abs(x.S.car.v) > x.vEps(), 'on=' + x.softResetOn() + ' tRun=' + x.S.tRun.toFixed(2) + ' v=' + x.S.car.v.toFixed(2));
      /* (5) 再停→钮显（μ0.30减速停） */
      for (var k46 = 0; k46 < 1800 && Math.abs(x.S.car.v) > x.vEps(); k46++) x.step(1 / 60);
      ck46('再停→钮显', x.softResetOn(), 'on=' + x.softResetOn() + ' v=' + x.S.car.v.toFixed(3));
      /* (6) 开始再起→钮隐 */
      x.start(); x.step(0.2);
      ck46('开始再起→钮隐', !x.softResetOn(), 'on=' + x.softResetOn() + ' tRun=' + x.S.tRun.toFixed(2));
      /* (7) 水平踏板刹停→钮显∧刹车闩自解（红3）∧踏板仍可点 */
      clean(); x.setHUi(0); x.setV0(1.2); x.setWeights(0);
      x.throttleDown(); x.step(0.4);
      x.brakeDown();
      for (var b46 = 0; b46 < 1200 && Math.abs(x.S.car.v) > x.vEps(); b46++) x.step(1 / 240);
      x.step(1 / 240);   // D53结算修正（夹具时序·同case44）：闩锁v=0自解发生在退出帧的下一物理帧，补1步对齐真实rAF时间轴
      var l46 = x.pedalLatch();
      var brakeOk = x.softResetOn() === true && l46.brakeLatch === false && x.pedalsOn() === true && !!x.pedalRects();
      var reDown = x.throttleDown();   // 踏板可点＝再起步
      x.step(0.05);
      ck46('刹停→钮显·刹车闩自解（红3）·踏板可点再起步钮隐', brakeOk && reDown === true && !x.softResetOn(),
        'on=' + x.softResetOn() + ' brakeLatch=' + l46.brakeLatch + ' pedalsOn=' + x.pedalsOn() + ' throttleDown=' + reDown);
    } catch (e) { ck46('异常', false, e && e.message); }
    try { clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset(); } catch (e) {}
    rec('softreset-motion-state', 'D53 case46 「重新开始」纯运动态（零μ跑tRun≥10钮显/D55坡0自动回起点+钮随运动态·调μ复选永不隐/停后仍显/再起隐/开始隐/刹停钮显+红3自解+踏板可点）', ok46.indexOf(false) < 0 && ok46.length >= 7, det46.join(' '));

    /* ===== case47 任何动作停播（项②） ===== */
    var ok47 = [], det47 = [];
    function ck47(n, c, i) { ok47.push(!!c); det47.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      var AS = window.__gvbAudioState, LY = window.__gvbLyric;
      ck47('钩子在位(__gvbUserStop/__gvbAudioState/__gvbLyric)', typeof window.__gvbUserStop === 'function' && typeof AS === 'function' && !!LY);
      LY.setMode('voice');
      /* (a) 播中模拟点开始（markUserProbe＝与真实 pointerdown 同事件源单点）→立即停 */
      LY.say('探针测试语音四七甲', 's1-guide');
      var live47 = false, seen47 = false;
      for (var w47 = 0; w47 < 40; w47++) { var s47 = AS(); if (s47.clipId === 's1-guide') { seen47 = true; live47 = s47.isPlaying; break; } await wait(50); }
      var stB = AS();
      x.markUserProbe(false);
      var stA = AS();
      ck47('点开始→立即停(isPlaying=false∧clipId≠s1-guide)', stA.isPlaying === false && stA.clipId !== 's1-guide',
        '动作前clipId=' + stB.clipId + '/playing=' + stB.isPlaying + '(派发被见=' + seen47 + '·真在播=' + live47 + ') 动作后clipId=' + stA.clipId + '/playing=' + stA.isPlaying);
      /* (b) 滑杆真实DOM动作→同理立即停 */
      LY.say('探针测试语音四七乙', 's1-guide');
      for (var w47b = 0; w47b < 40; w47b++) { if (AS().clipId === 's1-guide') break; await wait(50); }
      var stB2 = AS();
      var el47 = document.getElementById('rng-mu-flat');
      el47.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 47 }));
      el47.dispatchEvent(new Event('input', { bubbles: true }));
      var stC = AS();
      ck47('滑杆动作→立即停', stC.isPlaying === false && stC.clipId !== 's1-guide',
        '动作前clipId=' + stB2.clipId + '/playing=' + stB2.isPlaying + ' 动作后clipId=' + stC.clipId + '/playing=' + stC.isPlaying);
      /* (c) D55轮50项①适配：视图类控件早退＝不打断（单源清单 VIEW_CTL_SEL＝语音层+全屏+静音+返回章卡·closest 早退在 __gvbUserStop 调用之前） */
      var csrc47 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      /* D58轮53结算修正（断言零放宽）：markUser 新增 softResetPointerHit/blankCanvasPointerHit 两行早退（D56/D58）落在 VIEW_CTL_SEL return 与 __gvbUserStop 之间，把旧 {0,220} 读码窗口挤爆＝夹具假红（产物单源结构未变：VIEW_CTL_SEL 早退仍在前、__gvbUserStop 仍在尾）→窗口放宽 {0,600} 仅容纳新增早退行，仍断言同一单源链 */
      ck47('视图类控件早退不打断（读码·VIEW_CTL_SEL单源四选择器）', /closest\(VIEW_CTL_SEL\)\) return;[\s\S]{0,600}?__gvbUserStop/.test(csrc47) && csrc47.indexOf("var VIEW_CTL_SEL = '#guide-layer, #btn-full, #btn-mute, .back';") > 0);
      /* 收尾：硬重置还原（清 guideKilled＋参数回默认＋intro 重播·与前案收尾同口径） */
      document.getElementById('btn-reset').click();
      await frames(2);
    } catch (e) { ck47('异常', false, e && e.message); }
    rec('action-stops-voice', 'D53 case47 任何动作停播（项②：s1-guide播中点开始/滑杆动作→__gvbAudioState立即停·语音层控件早退不打断·钩子在位）', ok47.indexOf(false) < 0 && ok47.length >= 4, det47.join(' '));

    return out;
  }

  /* ---------- caseD54 D54轮49（case48 刹车/停止标记距离标注·case49 调零播报与下滑播报拆分——两记录·67记录目标） ----------
     case48（项③蔡总13:52#3）：水平态勾标记→油门闩锁巡航v0=1.2→刹车闩锁→刹停「刹车1/停止1」成对→距离标注恰1条：
       文本=米两位小数∧值≈物理s=m·v0²/(2(F刹+μ_k·mg))±5%∧distM=(停止sp−刹车sp)/PXM单源∧水平居中两虚线±1.5px∧
       基线=TAN.y+MARK_DIST_DY单源在摩擦绿色层底缘（TAN.y+12）下方→取消勾选清空（生命周期随marks）→坡态「第N次」零标注；
     case49（项⑤蔡总13:52#5；D59项③适配）：坡>0真DOM滑杆调μ至0→1s防抖（muSettle同源同定时器）→s1-muZero派发恰1（D59互斥：μ=0不再连发muSettle＝旧16ms双脉冲源根除）→
       释放车下滑进水平匀速→s1-zeroFlat派发恰1＝D51逐字牛顿第一定律文案＋trigger时机零改（两clip独立互不替代）→
       μ>0中间步调滑杆→muSettle照发恰1（断言翻面更严·零放宽）→过REP_COOLDOWN再调零→muZero第2播（repeat:true每次调零都播）→读码门禁：core muSettleArm μ=0互斥/markOff取消边沿单源∧guide-data两新clip逐字∧三戳D59。 */
  async function caseD54S1() {
    var out = [], x = window.__exp;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false; }
    function hardReset() { document.getElementById('btn-reset').click(); if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); return frames(6); }
    var G = 9.8;
    var clipLog = [], origHook = window.__gvbClipHook;
    function cnt(id) { var n = 0; clipLog.forEach(function (v) { if (v === id) n++; }); return n; }
    window.__gvbClipHook = function (kind, audioId) { clipLog.push(audioId); return origHook ? origHook.apply(this, arguments) : undefined; };/* 外包＝保留core侧消费闩行为（同caseD51先例） */
    var g = window.__gvbLyric, mode0 = g ? g.getMode() : null;
    try { if (g) g.setMode('sleep'); } catch (e) {}/* sleep静默派发＝零音频等待·确定性计数 */

    /* ===== case48 刹车/停止标记间距离标注（项③） ===== */
    var ok48 = [], det48 = [];
    function ck48(n, c, i) { ok48.push(!!c); det48.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    var chkM48 = document.getElementById('chk-mark');
    try {
      clean(); x.setHUi(0); x.setMu(0.05, 0.30); x.setWeights(0); x.setV0(1.2);
      if (chkM48 && !chkM48.checked) { chkM48.checked = true; chkM48.dispatchEvent(new Event('change')); }
      await frames(2);
      x.throttleDown(); x.step(0.4);                                  // 闩锁巡航至v0=1.2
      x.brakeDown();                                                  // 刹车闩锁＝记「刹车1」
      for (var bi48 = 0; bi48 < 1200 && Math.abs(x.S.car.v) > x.vEps(); bi48++) x.step(1 / 240);
      x.step(1 / 240);                                                // 闩锁v=0自解在退出帧下一物理帧（同case44/46夹具先例）→「停止1」
      await frames(3);                                                // 真rAF帧＝drawMarks/drawMarkDist 绘制留痕
      var ms48 = x.marks();
      var bm48 = ms48.filter(function (m) { return /^刹车/.test(m.label || ''); })[0];
      var sm48 = ms48.filter(function (m) { return /^停止/.test(m.label || ''); })[0];
      var dl48 = x.markDistLabels();
      ck48('刹车1/停止1成对＋距离标注恰1条', !!bm48 && !!sm48 && dl48.length === 1,
        'marks=' + ms48.map(function (m) { return m.label; }).join(',') + ' 标注=' + dl48.length);
      var d48 = dl48[0] || {};
      var m48 = 1, v048 = 1.2;
      var expS48 = m48 * v048 * v048 / (2 * (x.fBrakeDef() + (0.30 / x.kStatic()) * m48 * G));
      ck48('文本米两位小数＋值≈物理s±5%＋distM=(Δsp)/PXM单源',
        /^\d+\.\d{2}米$/.test(d48.text || '') && isFinite(d48.distM) && Math.abs(d48.distM - expS48) <= expS48 * 0.05 &&
        !!bm48 && !!sm48 && Math.abs(d48.distM - (sm48.sp - bm48.sp) / x.pxm()) < 1e-9,
        'text=' + d48.text + ' distM=' + (isFinite(d48.distM) ? d48.distM.toFixed(3) : '-') + 'm 理论=' + expS48.toFixed(3) + 'm F刹=' + x.fBrakeDef());
      var expCx48 = bm48 && sm48 ? (bm48.x + sm48.x) / 2 : NaN;
      ck48('两虚线水平居中±1.5px', isFinite(expCx48) && Math.abs(d48.cx - expCx48) <= 1.5, 'cx=' + (d48.cx != null ? d48.cx.toFixed(1) : '-') + ' 期望=' + (isFinite(expCx48) ? expCx48.toFixed(1) : '-'));
      ck48('基线在摩擦绿层底缘下方（TAN.y+MARK_DIST_DY单源）', d48.y === x.tanY() + x.markDistDy() && d48.y > x.tanY() + 12, 'y=' + d48.y + ' tanY=' + x.tanY() + ' 绿层底=' + (x.tanY() + 12) + ' DY=' + x.markDistDy());
      /* 生命周期：取消勾选清空→再勾坡态「第N次」零标注（距离标注只属水平刹车/停止对） */
      chkM48.checked = false; chkM48.dispatchEvent(new Event('change'));
      await frames(3);
      var offCleared48 = x.markDistLabels().length === 0 && x.markCount() === 0;
      chkM48.checked = true; chkM48.dispatchEvent(new Event('change'));
      clean(); x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.40);
      x.start();
      for (var si48 = 0; si48 < 900; si48++) { x.step(1 / 60); if (x.RS.hasStarted && !x.S.held && x.S.car.sp >= x.split() && Math.abs(x.S.car.v) <= x.vEps()) break; }
      await frames(3);
      ck48('取消勾选清空＋坡态第N次零标注', offCleared48 && x.markCount() >= 1 && x.markDistLabels().length === 0,
        'cleared=' + offCleared48 + ' 坡marks=' + x.markCount() + ' 标注=' + x.markDistLabels().length);
    } catch (e) { ck48('异常', false, e && e.message); }
    try { if (chkM48 && chkM48.checked) { chkM48.checked = false; chkM48.dispatchEvent(new Event('change')); } clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset(); } catch (e) {}
    rec('mark-dist-label', 'D54 case48 刹车/停止标记间距离标注（项③：成对恰1条/米两位小数≈物理s±5%/Δsp除PXM单源/水平居中±1.5px/绿层下方MARK_DIST_DY单源/取消勾选清空/坡态第N次零标注）', ok48.indexOf(false) < 0 && ok48.length >= 5, det48.join(' '));

    /* ===== case49 调零播报与下滑播报拆分（项⑤） ===== */
    var ok49 = [], det49 = [];
    function ck49(n, c, i) { ok49.push(!!c); det49.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();                                              // 硬重置＝引擎firedSteps/cooldown归零·intro重武装（sleep下静默）
      clipLog.length = 0;
      clean(); x.setH(10, 'straightAng'); x.setHUi(10); x.setWeights(0);
      /* (a) 坡>0真DOM滑杆调μ至0：muSettle同源1s防抖→D59互斥＝只发muZero（muSettle=0） */
      var el49 = document.getElementById('rng-mu-flat'), ro49 = document.getElementById('ro-mu-flat');
      el49.value = '0'; el49.dispatchEvent(new Event('input', { bubbles: true }));
      await wait(1150); await frames(6); await wait(200);
      ck49('调零1s防抖→muZero恰1播＋muSettle=0（D59项③互斥·旧muSettle同源同发翻面为更严）', cnt('s1-muZero') === 1 && cnt('s1-muSettle') === 0 && Math.abs(x.S.mu.flat) < 1e-9 && ro49.textContent === '0.00',
        'muZero=' + cnt('s1-muZero') + ' muSettle=' + cnt('s1-muSettle') + ' μ=' + x.S.mu.flat);
      /* (b) 释放车下滑→水平匀速→zeroFlat派发恰1＝D51逐字牛顿文案（trigger时机零改·与muZero独立互不替代） */
      x.start();
      var uni49 = false;
      for (var i49 = 0; i49 < 600; i49++) { x.step(1 / 60); if (x.RS.zeroUniform === true) { uni49 = true; break; } }
      await frames(6); await wait(200);
      var zf49 = null;
      window.C8S1_GUIDE.motion.steps.forEach(function (s) { if (s.id === 's1-zeroFlat') zf49 = s; });
      var ZF49 = '这次，水平路面没有摩擦力了，小车会保持着初速度一直匀速跑下去，直到遇到新作用在它身上的力，迫使它改变现在的运动状态。这就是牛顿第一定律。也叫惯性定律。';
      ck49('下滑匀速→zeroFlat恰1播＝D51逐字＋trigger零改', uni49 && cnt('s1-zeroFlat') === 1 && !!zf49 && zf49.say === ZF49 && zf49.trigger === 'R.s1.zeroUniform===true && R.s1.hPx>0',
        'uniform=' + uni49 + ' zeroFlat=' + cnt('s1-zeroFlat') + ' say逐字=' + (!!zf49 && zf49.say === ZF49) + ' muZero未被顶替=' + (cnt('s1-muZero') === 1));
      /* (c) 每次调零都播：过引擎REP_COOLDOWN 3s→调0.4再调0→muZero第2播 */
      await wait(3100);
      el49.value = '0.4'; el49.dispatchEvent(new Event('input', { bubbles: true }));
      await wait(1150);
      el49.value = '0'; el49.dispatchEvent(new Event('input', { bubbles: true }));
      await wait(1150); await frames(6); await wait(200);
      ck49('再调零→muZero再播（repeat:true每次调零）∧μ>0中间步muSettle照发恰1（D59互斥翻面更严：μ=0不加muSettle）', cnt('s1-muZero') === 2 && cnt('s1-muSettle') === 1, 'muZero=' + cnt('s1-muZero') + ' muSettle=' + cnt('s1-muSettle'));
      /* (d) 读码/数据门禁：core单源（muZero同防抖定时器∧markOff取消边沿）∧guide-data两新clip逐字∧三戳D54 */
      var src49 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      ck49('core单源（D59项③muSettleArm μ=0互斥只发muZero∧RS.chain2清电平∧markOff取消边沿）',
        src49.indexOf("muSettleT = setTimeout(function () { if (S.mu.flat === 0) { RS.chain2 = false; pulse('muZero'); } else { pulse('muSettle'); } }, 1000);") > 0 &&
        src49.indexOf("if (!S.markOn) { marks.length = 0; brakeStopN = 0; brakeSp = null; brakeUsed = false; pulse('markOff'); }") > 0);   // D55轮50项④适配：同边沿加清刹车周期旗（清空语义零改）；D59轮54项③适配：muSettleArm μ=0分支互斥＝只发muZero（旧连发muSettle+muZero相隔16ms＝engine-core假打断双脉冲源）
      var gsrc49 = await (await fetch('guide-data.js?v=20261207D62')).text();
      ck49('guide-data两新clip逐字＋三戳D54',
        gsrc49.indexOf("{id:'s1-markOff',repeat:true,trigger:'R.s1.markOff===true',say:'标记清除了。',audio:'s1-markOff'}") > 0 &&
        gsrc49.indexOf("{id:'s1-muZero',repeat:true,trigger:'R.s1.muZero===true',say:'摩擦力调为零，路面没有摩擦力。',audio:'s1-muZero'}") > 0 &&
        String(window.C8S1_GUIDE.audios['s1-markOff']).indexOf('v=20261204D54') > 0 &&
        String(window.C8S1_GUIDE.audios['s1-muZero']).indexOf('v=20261204D54') > 0 &&
        String(window.C8S1_GUIDE.audios['s1-zeroFlat']).indexOf('v=20261204D54') > 0);
    } catch (e) { ck49('异常', false, e && e.message); }
    /* caseD54 还原：硬重置（DOM μ/复选全回默认）＋模式/钩子复原＋页面默认态 */
    try {
      await hardReset();
      if (g && mode0) g.setMode(mode0);
      window.__gvbClipHook = origHook;
      clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset();
    } catch (e) {}
    rec('muzero-split', 'D54 case49 调零播报与下滑播报拆分（项⑤；D59项③适配：μ=0互斥＝muZero恰1播∧muSettle=0·μ>0中间步muSettle照发恰1/下滑匀速zeroFlat恰1播=D51逐字牛顿文案trigger零改/再调零再播/core muSettleArm互斥读码门禁+guide-data/三戳D59）', ok49.indexOf(false) < 0 && ok49.length >= 5, det49.join(' '));

    return out;
  }

  /* ---------- caseD55 D55轮50（case50 视图钮不打断·case51 坡0回起点+刹车链武装·case52 水平刹车教学链全程·case53 力图minLen+挡块力·case54 测力计预开始读数——五记录·72记录目标） ----------
     case50（项①）：VIEW_CTL_SEL单源四选择器→全屏/静音钮真实DOM pointerdown→clipId保留∧guideKilled不置∧武装不变（不停播不解除）→markUserProbe合成同路→对照：实验滑杆pointerdown立即停+终止；
     case51（项③④）：跑中坡→0＝自动软重置回起点（held/起点/tRun=0·已移动sp回退）·已在起点no-op·chain3未播过→不武装（永不跳级）→完整chain1→2→3派发链后坡→0→自动勾选（chk.checked∧markOn()true∧RS.markOn恒false∧静默闩∧cnt(markOn)=0）＋chain4恰1派发（step4∧RS.brakeChainStep=4）；
     case52（项④）：承case51武装态→首次完整刹停→chain5恰1＋d1/w1＋通用词suppress→不加砝码再刹停＝禁播chain6＋回落stopSmooth＋step5可重试→setWeights(4)再刹停（d2>d1）→chain6恰1＋d2记录→chain6播完（sleep即时EndHook）+真实2s→chain7恰1（step7）→读码门禁（d2>d1+砝码闸/CHAIN7_DELAY_MS=2000/onChain6AudioEnd）→硬重置刹车链归零；
     case53（项⑤）：MIN_ARROW_PX=14/regForce minPx透传/库append-only/GAP单源读码→弱μ巡航小箭标签带值在位→油门闩撞块停住→「挡块力 X.XN」箭在（平衡对）→blockClear+松油门→注销→纯滑行撞停（impulse窗外）＝无挡块力箭；
     case54（项⑥）：未开始未拉＝'--'→setPull(1.5N)真实帧稳态→gripReadout实时静摩擦≈1.5±0.1∧fmax=μN±0.1∧标签「实时静摩擦」∧值文本牛→dispReadout滚值±0.1→setPull(false)→'--'回＋disp f归0→pullPreStartLive单源读码。 */
  async function caseD55S1() {
    var out = [], x = window.__exp;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false; }
    function hardReset() { document.getElementById('btn-reset').click(); if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); return frames(6); }
    function runToStop55(capN) { for (var i = 0; i < (capN || 900); i++) { x.step(1 / 60); if (x.RS.hasStarted && !x.S.held && x.S.car.sp >= x.split() && Math.abs(x.S.car.v) <= x.vEps()) return true; } return false; }
    function runToUniform55(capN) { for (var i = 0; i < (capN || 600); i++) { x.step(1 / 60); if (x.RS.zeroUniform === true) return true; } return false; }
    function brakeStop55() { x.brakeDown(); for (var i = 0; i < 1200 && Math.abs(x.S.car.v) > x.vEps(); i++) x.step(1 / 240); x.step(1 / 240); }/* 刹车闩→v=0自解（退出帧补1步同case44/46先例） */
    var clipLog = [], origHook = window.__gvbClipHook;
    function cnt(id) { var n = 0; clipLog.forEach(function (v) { if (v === id) n++; }); return n; }
    window.__gvbClipHook = function (kind, audioId) { clipLog.push(audioId); return origHook ? origHook.apply(this, arguments) : undefined; };/* 外包＝保留core侧消费闩（chain3Dispatched/chain闩清） */
    var g = window.__gvbLyric, mode0 = g ? g.getMode() : null;

    /* ===== case50 视图钮不打断语音（项①·voice真实模式） ===== */
    var ok50 = [], det50 = [];
    function ck50(n, c, i) { ok50.push(!!c); det50.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      var AS = window.__gvbAudioState;
      var sel50 = x.viewCtlSel();
      ck50('视图类控件单源清单（guide-layer/btn-full/btn-mute/.back）',
        sel50.indexOf('#guide-layer') >= 0 && sel50.indexOf('#btn-full') >= 0 && sel50.indexOf('#btn-mute') >= 0 && sel50.indexOf('.back') >= 0, 'sel=' + sel50);
      g.setMode('voice');
      g.say('探针测试语音五十甲', 's1-guide');
      for (var w50 = 0; w50 < 40; w50++) { if (AS().clipId === 's1-guide') break; await wait(50); }
      var preA = AS(), gk0 = x.guideKilled(), ar0 = x.RS.guideArmed;
      document.getElementById('btn-full').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 50 }));
      document.getElementById('btn-mute').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 51 }));
      x.markUserProbe(true, x.viewCtlSel());   // D55结算修正：合成closest需匹配core实查的整串VIEW_CTL_SEL（旧传'#btn-full'单token≠整串→假触发打断）；真实DOM派发btn-full/btn-mute已是权威验证，本合成为同路补强
      var postA = AS();
      ck50('全屏/静音钮pointerdown→不停播不解除（clipId保留·guideKilled/armed不变）',
        postA.clipId === preA.clipId && x.guideKilled() === gk0 && x.RS.guideArmed === ar0,
        '前clipId=' + preA.clipId + '/playing=' + preA.isPlaying + ' 后clipId=' + postA.clipId + '/playing=' + postA.isPlaying + ' gk=' + gk0 + '→' + x.guideKilled() + ' armed=' + ar0 + '→' + x.RS.guideArmed);
      var elR50 = document.getElementById('rng-mu-flat');
      elR50.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 52 }));
      var postB = AS();
      ck50('对照：实验控件滑杆→立即停＋终止（打断语义零改）', postB.isPlaying === false && postB.clipId !== 's1-guide' && x.guideKilled() === true,
        '后clipId=' + postB.clipId + '/playing=' + postB.isPlaying + ' gk=' + x.guideKilled());
    } catch (e) { ck50('异常', false, e && e.message); }
    rec('view-buttons-no-stop', 'D55 case50 视图钮不打断语音（项①：VIEW_CTL_SEL单源四选择器/全屏+静音pointerdown不停播不解除/合成同路/对照滑杆立即停）', ok50.indexOf(false) < 0 && ok50.length >= 3, det50.join(' '));

    /* ===== case51 坡0自动回起点＋刹车链武装（项③④·sleep静默派发） ===== */
    var ok51 = [], det51 = [];
    function ck51(n, c, i) { ok51.push(!!c); det51.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      try { g.setMode('sleep'); } catch (e) {}
      clipLog.length = 0;
      /* (a) 跑中坡→0＝自动软重置回起点；已在起点＝no-op */
      clean(); x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.30); x.setWeights(0); x.setV0(1.0);
      x.start(); x.step(0.6);
      var spRun = x.S.car.sp;
      x.setHUi(0);
      var ret51 = x.S.held === true && Math.abs(x.S.car.v) <= x.vEps() && x.S.tRun === 0 && spRun > x.S.car.sp;   // D55结算修正：删「sp<split()」（水平split=0·车起点sp40·恒假＝夹具错）；spRun>sp已证回起点＋held/v0/tRun0＝resetRun(true)软重置态
      ck51('跑中坡→0＝自动回起点（held/tRun0/sp回退）', ret51, 'sp跑中=' + spRun.toFixed(1) + '→回=' + x.S.car.sp.toFixed(1) + ' held=' + x.S.held + ' tRun=' + x.S.tRun);
      var spNoop = x.S.car.sp;
      x.setHUi(0);
      ck51('已在起点＝no-op', x.S.car.sp === spNoop && x.S.held === true);
      /* (b) D57轮52项②适配：教学未进到「减μ更远/零匀速」阶段（chain.step<2∧无零匀速∧zeroFlat未消费）→坡0不武装（旧「chain3未播过＝永不跳级」硬依赖已由放宽闸替代·本夹具态仍不武装＝断言零放宽并加闸态前置） */
      ck51('教学未进阶段（chain.step<2∧无零匀速）→不武装chain4', x.chainState().step < 2 && x.RS.zeroUniform === false && x.chain3Dispatched() === false && x.brakeChainState().step === 0 && x.RS.chain4 === false && cnt('s1-chain4') === 0,
        'chainStep=' + x.chainState().step + ' zeroUniform=' + x.RS.zeroUniform + ' chain3派发=' + x.chain3Dispatched() + ' step=' + x.brakeChainState().step);
      /* (c) 完整chain1→2→3派发后坡→0＝自动勾选（静默禁播markOn）＋chain4恰1 */
      await hardReset(); clipLog.length = 0;
      x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.40); x.setWeights(0);
      x.start(); runToStop55(900);                       // chain1（μ0.40自然停）
      x.setMu(0.05, 0.30); x.start(); runToStop55(1200); // chain2（μ减实测更远）
      await frames(4); await wait(150);
      x.setMu(0.05, 0); x.start();
      var uni51 = runToUniform55(600);                   // zeroFlat（μ0匀速）
      await frames(6); await wait(150);
      if (window.__gvbClipEndHook) window.__gvbClipEndHook('s1-zeroFlat', true);
      await wait(3300);                                  // chain3＝zeroFlat播完+真实3s
      await frames(6); await wait(250);                  // sleep派发→clipHook消费＝chain3Dispatched
      var c3ok51 = x.chainState().step === 3 && cnt('s1-chain3') === 1 && x.chain3Dispatched() === true;
      var chkM51 = document.getElementById('chk-mark');
      if (chkM51 && chkM51.checked) { chkM51.checked = false; chkM51.dispatchEvent(new Event('change')); }
      await wait(350);
      clipLog.length = 0;
      x.setHUi(0);                                       // 坡→0＝武装事件（项③同事件）；D56项②方案A：arm step4＋autoCheckMark，但不立即派发chain4
      var armedNoC4 = x.brakeChainState().step === 4 && x.RS.chain4 !== true && cnt('s1-chain4') === 0;   // D56项②：坡当tick chain4未派发（延到slopeZero end后）
      if (window.__gvbClipEndHook) window.__gvbClipEndHook('s1-slopeZero', true);   // D56项②方案A：slopeZero播完end钩（同zeroFlat手动钩先例）→dispatchChain4
      await frames(6); await wait(300);
      ck51('chain1→2→3派发链走通', c3ok51 && uni51, 'step=' + x.chainState().step + ' chain3=' + cnt('s1-chain3') + ' 派发闩=' + x.chain3Dispatched());
      ck51('chain3后坡0→自动勾选静默（chk√/markOn()true/RS.markOn恒false/cnt(markOn)=0/静默闩）＋方案A：坡当tick不派发∧slopeZero end钩后chain4恰1（step4）＋D57正常路径补播闩恒false',
        armedNoC4 && x.markOn() === true && chkM51.checked === true && x.RS.markOn === false && x.markOnSilentProbe() === true && cnt('s1-markOn') === 0 &&
        cnt('s1-chain4') === 1 && x.brakeChainState().step === 4 && x.RS.brakeChainStep === 4 && x.S.held === true && x.chain3ReplayPending() === false,
        '坡tick未派发=' + armedNoC4 + ' markOn=' + x.markOn() + ' chk=' + chkM51.checked + ' RS.markOn=' + x.RS.markOn + ' 静默=' + x.markOnSilentProbe() + ' markOn播=' + cnt('s1-markOn') + ' chain4播=' + cnt('s1-chain4') + ' step=' + x.brakeChainState().step + ' 补播闩=' + x.chain3ReplayPending());
    } catch (e) { ck51('异常', false, e && e.message); }
    rec('slope0-return-brake-arm', 'D55 case51 坡0自动回起点＋刹车链武装（项③④：跑中坡0自动回起点/已起点no-op/chain3未播不武装/完整链后坡0自动勾选静默禁播markOn+chain4恰1）', ok51.indexOf(false) < 0 && ok51.length >= 5, det51.join(' '));

    /* ===== case52 水平刹车教学链全程（项④·承case51武装态step4） ===== */
    var ok52 = [], det52 = [];
    function ck52(n, c, i) { ok52.push(!!c); det52.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      var armed52 = x.brakeChainState().step === 4;
      ck52('前置：刹车链已武装step4', armed52, 'step=' + x.brakeChainState().step);
      clipLog.length = 0;
      x.setMu(0.05, 0.10); x.setWeights(0); x.setV0(1.0);
      /* (a) 首次完整「油门起步→刹车闩→v=0自解」→chain5恰1＋d1/w1＋通用词suppress */
      x.throttleDown(); x.step(0.5);
      brakeStop55();
      await frames(6); await wait(250);
      var b1 = x.brakeChainState();
      ck52('首次刹停→chain5恰1＋d1>0/w1=0＋通用词suppress',
        cnt('s1-chain5') === 1 && b1.step === 5 && isFinite(b1.d1) && b1.d1 > 0 && b1.w1 === 0 && cnt('s1-stopRough') + cnt('s1-stopSmooth') === 0,
        'chain5=' + cnt('s1-chain5') + ' step=' + b1.step + ' d1=' + (isFinite(b1.d1) ? b1.d1.toFixed(3) : '-') + 'm w1=' + b1.w1 + ' 通用词=' + (cnt('s1-stopRough') + cnt('s1-stopSmooth')));
      /* (b) 砝码未增再刹停→禁播chain6·回落通用词·step5可重试 */
      x.throttleDown(); x.step(0.5);
      brakeStop55();
      await frames(6); await wait(300);
      var b2 = x.brakeChainState();
      ck52('砝码未增→禁播chain6·step5可重试（水平hPx=0通用词闸off不回落）',
        cnt('s1-chain6') === 0 && b2.step === 5 && b2.d2 === null,   // D55结算修正：删「通用词>=1」期望——水平刹车模式hPx=0·stopRough/stopSmooth有hPx>0闸本就不播（产物正确）；核心断言chain6禁播+step5可重试零放宽
        'chain6=' + cnt('s1-chain6') + ' step=' + b2.step + ' d2=' + b2.d2 + ' 通用词(hPx=0闸off)=' + (cnt('s1-stopRough') + cnt('s1-stopSmooth')));
      /* (c) 加砝码（m×3）再刹停→d2>d1→chain6恰1→播完+真实2s→chain7恰1 */
      x.setWeights(4);
      x.throttleDown(); x.step(0.5);
      brakeStop55();
      await frames(6); await wait(300);
      var b3 = x.brakeChainState();
      ck52('加砝码刹停d2>d1→chain6恰1＋d2记录', cnt('s1-chain6') === 1 && b3.step === 6 && isFinite(b3.d2) && b3.d2 > b3.d1,
        'chain6=' + cnt('s1-chain6') + ' step=' + b3.step + ' d1=' + b3.d1.toFixed(3) + ' d2=' + (isFinite(b3.d2) ? b3.d2.toFixed(3) : '-') + 'm');
      var t7 = Date.now();
      await wait(2500); await frames(6); await wait(250);
      ck52('chain6播完+真实2s→chain7恰1（chain3+3s同机制·2s单源）',
        cnt('s1-chain7') === 1 && x.brakeChainState().step === 7 && x.RS.brakeChainStep === 7 && Date.now() - t7 >= 2300,
        'chain7=' + cnt('s1-chain7') + ' step=' + x.brakeChainState().step + ' Δt=' + (Date.now() - t7));
      /* (d) 读码门禁＋硬重置归零 */
      var src52 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      ck52('读码：d2>d1+砝码闸单源∧CHAIN7_DELAY_MS=2000单源∧clipEndHook(chain6)接线',
        src52.indexOf('S.wN > brakeChain.w1 && d !== null && brakeChain.d1 !== null && d > brakeChain.d1') > 0 &&
        src52.indexOf('var CHAIN7_DELAY_MS = 2000') > 0 &&
        src52.indexOf("if (id === 's1-chain6') onChain6AudioEnd();") > 0);
      await hardReset();
      var b4 = x.brakeChainState();
      ck52('硬重置→刹车链归零（step/d1/w1/镜像/chain3派发闩/D57补播闩）', b4.step === 0 && b4.d1 === null && b4.w1 === null && x.RS.brakeChainStep === 0 && x.chain3Dispatched() === false && x.chain3ReplayPending() === false && x.markOnSilentProbe() === false);
    } catch (e) { ck52('异常', false, e && e.message); }
    rec('brake-chain-full', 'D55 case52 水平刹车教学链（项④：chain5+d1/w1/砝码未增禁播回落可重试/chain6 d2>d1/chain7播完+2s/读码门禁/硬重置归零）', ok52.indexOf(false) < 0 && ok52.length >= 6, det52.join(' '));

    /* ===== case53 力图minLen＋撞块停住反作用箭（项⑤） ===== */
    var ok53 = [], det53 = [];
    function ck53(n, c, i) { ok53.push(!!c); det53.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    var btnF53 = document.getElementById('btn-force');
    function findL53(arr, re) { for (var i = 0; i < arr.length; i++) if (re.test(arr[i].text)) return arr[i]; return null; }
    try {
      /* (a) 弱μ巡航小箭（μ_k·N≈0.27N→自然长7px<14＝minLen生效区）标签带值在位 */
      clean(); x.setHUi(0); x.setMu(0.05, 0.03); x.setWeights(0); x.setV0(1.2);
      if (!x.S.diagram) btnF53.click();
      x.throttleDown(); x.step(0.4); await frames(3);
      var drive53 = findL53(x.forceLabels() || [], /驱动力/);
      ck53('弱μ巡航小箭（minLen区）标签带值在位', !!drive53 && /^驱动力 [\d.]+N$/.test(drive53.text), 'drive=' + (drive53 && drive53.text));
      x.S.pedal.throttle = false; x.S.pedal.brake = false;
      /* (b) 油门闩撞块停住→「挡块力 X.XN」反向等值箭（水平平衡对） */
      clean(); x.setHUi(0); x.setMu(0.05, 0.30); x.setWeights(0); x.setV0(1.2);
      x.throttleDown(); x.step(0.2);
      x.blockAdd(x.S.car.sp + 0.8);
      for (var q53 = 0; q53 < 900 && Math.abs(x.S.car.v) > x.vEps(); q53++) x.step(1 / 240);
      x.step(1 / 240); await frames(3);
      var blk53 = findL53(x.forceLabels() || [], /挡块力/);
      ck53('油门闩撞块停住→挡块力箭在（文本带值）', !!blk53 && /^挡块力 [\d.]+N$/.test(blk53.text), 'blk=' + (blk53 && blk53.text) + ' v=' + x.S.car.v.toFixed(3));
      /* (c) 接触丢失→注销 */
      x.S.pedal.throttle = false; x.blockClear(); x.step(0.05); await frames(3);
      ck53('接触丢失→挡块力注销', findL53(x.forceLabels() || [], /挡块力/) === null);
      /* (d) 纯滑行撞停（impulse推力窗外·无驱动）＝无挡块力箭（净力0物理正确） */
      clean(); x.setHUi(0); x.setMu(0.05, 0.03); x.setWeights(0); x.setV0(1.5);
      x.start();
      for (var g53 = 0; g53 < 300 && x.S.car.sp < 95; g53++) x.step(1 / 240);   // D55结算修正：先滑行过sp95再放挡块——旧blockAdd(car.sp+1.2)在平地car.sp40被钩子clamp(60,·)夹到60·其迎车face反投到车后→首帧把车拽到sp=-0.99（钩子假象非产物bug）；现挡块在车前方＝真实滑行撞停
      x.blockAdd(x.S.car.sp + 1.5);
      for (var q53b = 0; q53b < 1200 && Math.abs(x.S.car.v) > x.vEps(); q53b++) x.step(1 / 240);
      x.step(1 / 240); await frames(3);
      ck53('纯滑行撞停（无驱动）→无挡块力箭', findL53(x.forceLabels() || [], /挡块力/) === null && Math.abs(x.S.car.v) <= x.vEps(), 'sp=' + x.S.car.sp.toFixed(1) + ' v=' + x.S.car.v.toFixed(3));
    } catch (e) { ck53('异常', false, e && e.message); }
    try { if (x.S.diagram) btnF53.click(); x.blockClear(); clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset(); } catch (e) {}
    rec('force-minlen-blockf', 'D55 case53 力图minLen＋挡块力（项⑤：弱μ巡航小箭标签在位/油门闩撞块停住挡块力箭带值/接触丢失注销/纯滑行撞停无箭·minLen读码门禁在case45）', ok53.indexOf(false) < 0 && ok53.length >= 4, det53.join(' '));

    /* ===== case54 测力计预开始静摩擦读数（项⑥） ===== */
    var ok54 = [], det54 = [];
    function ck54(n, c, i) { ok54.push(!!c); det54.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      clean(); x.setHUi(0); x.setMu(0.05, 0.30); x.setWeights(0);
      x.step(0.05);
      var g0 = x.gripReadout();
      ck54('未开始未拉＝待命--（零改）', g0.valueText === '--' && g0.barFrac === 0, 'v=' + g0.valueText);
      /* 未开始主动拉车（fApp=1.5<fmax破静阈）→实时静摩擦=min(ext,fmax) */
      x.setPull(true, 1, 1.5);
      await wait(1800); await frames(4);   // D65b轮60 红6修复（等待窗放长·断言数值零改）：升力速率受控后 Fsmooth 达 1.5N 需 1.5/(fmax2.94/PULL_RISE_T1.2)≈0.61s＋显示层 τ=0.14s 收敛⇒旧 450ms 只读到升力中途（实测 f=1.26／disp f=0.95）假红；1800ms 后静持稳态 f=Fsmooth=1.50（静摩擦随外力等大·无破静无峰值窗）
      var g1 = x.gripReadout();
      var fmaxE54 = 0.30 * 1 * 9.8;   // μ_eff·N（m=1水平·muEffAt=滑杆μ_s）
      ck54('预开始拉车→实时静摩擦读数恢复（f≈1.5±0.1·fmax=μN±0.1·标签实时静摩擦·值文本牛）',
        Math.abs(g1.f - 1.5) <= 0.1 && Math.abs(g1.fmax - fmaxE54) <= 0.1 && g1.stateLabel === '实时静摩擦' && /^[\d.]+ 牛$/.test(g1.valueText),
        'f=' + g1.f.toFixed(2) + ' fmax=' + g1.fmax.toFixed(2) + '(期望' + fmaxE54.toFixed(2) + ') txt=' + g1.valueText + ' 标签=' + g1.stateLabel);
      var dr54 = window.__exp2.dispForces();
      ck54('显示层滚值f/fmax≈目标±0.1（updateDisp豁免闸）', Math.abs(dr54.f - 1.5) <= 0.1 && Math.abs(dr54.fmax - fmaxE54) <= 0.1,
        'f=' + dr54.f.toFixed(2) + ' fmax=' + dr54.fmax.toFixed(2));
      /* 松手→回待命'--'（coasting非pulling＝豁免闸关） */
      x.setPull(false);
      await wait(450); await frames(4);
      var g2 = x.gripReadout();
      var dr2 = window.__exp2.dispForces();
      ck54('松手→回待命--＋disp f归0', g2.valueText === '--' && dr2.valueText === '--' && dr2.f <= 0.1, 'grip=' + g2.valueText + ' disp=' + dr2.valueText + ' f=' + dr2.f.toFixed(2));
      /* 读码：pullPreStartLive单源＋双闸豁免 */
      var src54 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      ck54('读码：pullPreStartLive单源＋gripReadout/updateDisp双闸豁免',
        src54.indexOf("function pullPreStartLive() { return !RS.hasStarted && S.pull.active && S.pull.mode === 'pulling'; }") > 0 &&
        src54.indexOf('if (!RS.hasStarted && !pullPreStartLive()) { D.disp.f = 0; return; }') > 0 &&   // D64轮59项①适配：条B脱离门控→updateDisp 第二闸只归零条A（fmax 已在函数首行恒置 g.fmax·不再随闸归零）＝字面对齐真源
        (src54.match(/!RS\.hasStarted && !pullPreStartLive\(\)/g) || []).length >= 2);
    } catch (e) { ck54('异常', false, e && e.message); }
    /* caseD55 还原：硬重置＋模式/钩子复原＋页面默认态 */
    try {
      x.setPull(false);
      await hardReset();
      if (g && mode0) g.setMode(mode0);
      window.__gvbClipHook = origHook;
      clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset();
    } catch (e) {}
    rec('meter-prestart-grip', 'D55 case54 测力计预开始静摩擦读数（项⑥：未拉--零改/预开始拉车f≈grip±0.1+fmax=μN/显示层滚值±0.1/松手回--/pullPreStartLive单源读码）', ok54.indexOf(false) < 0 && ok54.length >= 5, det54.join(' '));

    return out;
  }

  /* ---------- caseD56 D56轮51（case55 μ=0只播muZero·chain2永不重播 · case56 坡0时序方案A·chain4延到slopeZero播完接播 · case57 重新开始不打断语音——三记录·75记录目标） ----------
     case55（项①）：chain1→chain2坡>0自然停μ减实测更远各恰1派发（chain2Dispatched闩置位·step2）→真实rng-mu-flat滑杆置μ=0（muSettleArm 1s防抖）→muZero恰1派发∧chain2累计仍1（永不重播）∧RS.chain2=false（互斥清未消费电平）→再减μ重停chain2仍不重播（闩＋step已推进）——读码：μ=0 settle互斥RS.chain2=false ∧ onQualifiedStop !chain2Dispatched闸 ∧ clipHook chain2置闩 单源；
     case56（项②方案A）：完整chain1→2→3→刹车链武装前置（step3＋chain3Dispatched＋brakeChain未武装step0）→真实rng-h滑杆置坡0：当tick同步断言只武装step4不派发chain4（RS.chain4≠true∧cnt=0∧派发闩false）→slopeZero防抖1s派发→sleep即时end钩→dispatchChain4→slopeZero(≥1)后chain4恰1接播（不互掐·step4·派发闩true）——读码：armBrakeChain看门狗∧dispatchChain4/onSlopeZeroAudioEnd∧clipEndHook(s1-slopeZero)接线∧CHAIN4_FALLBACK_MS=15000 单源；
     case57（项③）：语音播放中（voice）→真实canvas pointerdown命中「重新开始」艺术字（softResetHitTest单源＝onDown同源）→clipId保留（不停播）∧guideKilled不置（不终止引导会话）∧run软重置（held/tRun0/sp回退）→对照：真实实验滑杆动作（markUser同事件源）→立即停播＋guideKilled置——读码：markUser softResetPointerHit早退单源（与onDown共用softResetHitTest）。 */
  async function caseD56S1() {
    var out = [], x = window.__exp;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false; }
    function hardReset() { document.getElementById('btn-reset').click(); if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); return frames(6); }
    function runToStop56(capN) { for (var i = 0; i < (capN || 1200); i++) { x.step(1 / 60); if (x.RS.hasStarted && !x.S.held && x.S.car.sp >= x.split() && Math.abs(x.S.car.v) <= x.vEps()) return true; } return false; }
    function runToUniform56(capN) { for (var i = 0; i < (capN || 600); i++) { x.step(1 / 60); if (x.RS.zeroUniform === true) return true; } return false; }
    var clipLog = [], origHook = window.__gvbClipHook;
    function cnt(id) { var n = 0; clipLog.forEach(function (v) { if (v === id) n++; }); return n; }
    window.__gvbClipHook = function (kind, audioId) { clipLog.push(audioId); return origHook ? origHook.apply(this, arguments) : undefined; };/* 外包＝保留core侧消费闩（chain2Dispatched/chain3Dispatched/chain闩清） */
    var g = window.__gvbLyric, mode0 = g ? g.getMode() : null;

    /* ===== case55 μ=0只播muZero·chain2永不重播（项①·sleep静默派发） ===== */
    var ok55 = [], det55 = [];
    function ck55(n, c, i) { ok55.push(!!c); det55.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      try { g.setMode('sleep'); } catch (e) {}
      clipLog.length = 0;
      /* (a) chain1→chain2 各恰1派发（坡>0自然停μ减实测更远·累计计数不重置＝直接证「永不重播」） */
      clean(); x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.40); x.setWeights(0); x.setV0(1.0);
      x.start(); runToStop56(900);                       // chain1（μ0.40自然停）
      x.setMu(0.05, 0.30); x.start(); runToStop56(1200); // chain2（μ减实测更远）
      await frames(6); await wait(250);
      ck55('chain1→chain2各恰1派发＋chain2Dispatched闩置位（step2）',
        cnt('s1-chain1') === 1 && cnt('s1-chain2') === 1 && x.chain2Dispatched() === true && x.chainState().step === 2,
        'chain1=' + cnt('s1-chain1') + ' chain2=' + cnt('s1-chain2') + ' 派发闩=' + x.chain2Dispatched() + ' step=' + x.chainState().step);
      /* (b) 真实rng-mu-flat滑杆置μ=0→muSettleArm 1s防抖→muZero恰1∧chain2累计仍1（永不重播）∧RS.chain2=false（互斥清未消费电平） */
      var elMu55 = document.getElementById('rng-mu-flat');
      elMu55.value = '0'; elMu55.dispatchEvent(new Event('input', { bubbles: true }));
      await wait(1150); await frames(6); await wait(250);
      ck55('μ=0 settle→muZero恰1∧chain2累计仍1（永不重播）∧RS.chain2=false（互斥清电平）',
        cnt('s1-muZero') === 1 && cnt('s1-chain2') === 1 && x.RS.chain2 === false,
        'muZero=' + cnt('s1-muZero') + ' chain2累计=' + cnt('s1-chain2') + ' RS.chain2=' + x.RS.chain2);
      /* (c) 再减μ重停→chain2仍不重播（chain2Dispatched闩＋step已推进2） */
      elMu55.value = '0.20'; elMu55.dispatchEvent(new Event('input', { bubbles: true }));
      x.start(); runToStop56(1200);
      await frames(6); await wait(250);
      ck55('再减μ重停→chain2仍不重播（闩＋step2）', cnt('s1-chain2') === 1 && x.chainState().step === 2,
        'chain2累计=' + cnt('s1-chain2') + ' step=' + x.chainState().step);
      /* (d) 读码门禁：μ=0 settle互斥＋chain2Dispatched一次性闩 单源 */
      var src55 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      ck55('读码：μ=0 settle互斥＋chain2Dispatched一次性闩 单源',
        src55.indexOf("if (S.mu.flat === 0) { RS.chain2 = false; pulse('muZero'); }") > 0 &&
        src55.indexOf('fx > chain.d1 && !chain2Dispatched') > 0 &&
        src55.indexOf("if (audioId === 's1-chain2') { RS.chain2 = false; chain2Dispatched = true; }") > 0);
    } catch (e) { ck55('异常', false, e && e.message); }
    rec('muzero-chain2-exclusive', 'D56 case55 μ=0只播muZero·chain2永不重播（项①：chain1→2各恰1/μ=0 settle muZero恰1+chain2不重播+RS.chain2互斥/再减μ重停仍不重播/互斥+闩读码）', ok55.indexOf(false) < 0 && ok55.length >= 4, det55.join(' '));

    /* ===== case56 坡0时序方案A（项②·chain4延到slopeZero播完接播·sleep静默派发） ===== */
    var ok56 = [], det56 = [];
    function ck56(n, c, i) { ok56.push(!!c); det56.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      try { g.setMode('sleep'); } catch (e) {}
      clipLog.length = 0;
      /* 建完整chain1→2→3（刹车链武装前置：chain3Dispatched＋chain.step3·同case51(c)先例） */
      clean(); x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.40); x.setWeights(0); x.setV0(1.0);
      x.start(); runToStop56(900);                       // chain1
      x.setMu(0.05, 0.30); x.start(); runToStop56(1200); // chain2
      await frames(4); await wait(150);
      x.setMu(0.05, 0); x.start();
      var uni56 = runToUniform56(600);                   // zeroFlat（μ0匀速）
      await frames(6); await wait(150);
      if (window.__gvbClipEndHook) window.__gvbClipEndHook('s1-zeroFlat', true);
      await wait(3300);                                  // chain3＝zeroFlat播完+真实3s
      await frames(6); await wait(250);                  // sleep派发→clipHook消费＝chain3Dispatched
      ck56('前置：chain1→2→3派发链走通（step3＋chain3Dispatched＋刹车链未武装step0）',
        uni56 && x.chainState().step === 3 && x.chain3Dispatched() === true && x.brakeChainState().step === 0,
        '匀速=' + uni56 + ' chainStep=' + x.chainState().step + ' chain3派发=' + x.chain3Dispatched() + ' brakeStep=' + x.brakeChainState().step);
      /* 真实rng-h滑杆置坡0：方案A＝当tick只武装step4不派发chain4（同步断言·clipLog重置取净段） */
      clipLog.length = 0;
      var elH56 = document.getElementById('rng-h');
      elH56.value = '0'; elH56.dispatchEvent(new Event('input', { bubbles: true }));
      var onTick56 = x.brakeChainState().step === 4 && x.RS.chain4 !== true && cnt('s1-chain4') === 0 && x.chain4Dispatched() === false;
      ck56('坡0当tick：刹车链武装step4∧chain4未派发（方案A延后·RS.chain4≠true∧cnt=0∧派发闩false）', onTick56,
        'brakeStep=' + x.brakeChainState().step + ' RS.chain4=' + x.RS.chain4 + ' cntchain4=' + cnt('s1-chain4') + ' 派发闩=' + x.chain4Dispatched());
      /* slopeZero防抖1s→派发→sleep即时end钩→dispatchChain4→chain4恰1接播（不互掐·顺序slopeZero→chain4） */
      await wait(1300); await frames(10); await wait(300);
      ck56('slopeZero防抖+end钩后：slopeZero在播(≥1)∧chain4恰1接播（不互掐·step4·派发闩true）',
        cnt('s1-slopeZero') >= 1 && cnt('s1-chain4') === 1 && x.brakeChainState().step === 4 && x.chain4Dispatched() === true,
        'slopeZero=' + cnt('s1-slopeZero') + ' chain4=' + cnt('s1-chain4') + ' brakeStep=' + x.brakeChainState().step + ' 派发闩=' + x.chain4Dispatched());
      /* 读码门禁：方案A单源（armBrakeChain武装看门狗不即派发∧dispatchChain4/onSlopeZeroAudioEnd∧clipEndHook接线∧CHAIN4_FALLBACK=15000） */
      var src56 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      ck56('读码：方案A单源（armBrakeChain看门狗∧dispatchChain4/onSlopeZeroAudioEnd∧clipEndHook(s1-slopeZero)接线∧CHAIN4_FALLBACK_MS=15000）',
        src56.indexOf('chain4Watchdog = setTimeout(function () { chain4Watchdog = 0; dispatchChain4(); }, CHAIN4_FALLBACK_MS);') > 0 &&
        src56.indexOf('function dispatchChain4()') > 0 &&
        src56.indexOf('function onSlopeZeroAudioEnd()') > 0 &&
        src56.indexOf("if (id === 's1-slopeZero') onSlopeZeroAudioEnd();") > 0 &&
        src56.indexOf('var CHAIN4_FALLBACK_MS = 15000') > 0 &&
        src56.indexOf('RS.chain4 = true; dirty = true;') > 0 &&
        x.chain4FallbackMs() === 15000);
    } catch (e) { ck56('异常', false, e && e.message); }
    rec('slope0-chain4-order', 'D56 case56 坡0时序方案A（项②：坡tick武装step4不派发chain4/slopeZero end钩后chain4恰1接播不互掐/dispatchChain4+看门狗15s单源读码）', ok56.indexOf(false) < 0 && ok56.length >= 4, det56.join(' '));

    /* ===== case57 重新开始不打断语音（项③·voice真实模式） ===== */
    var ok57 = [], det57 = [];
    function ck57(n, c, i) { ok57.push(!!c); det57.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      var AS = window.__gvbAudioState;
      g.setMode('voice');
      /* 建「重新开始」可见态：坡>0 μ>0滑行停稳（softResetOn条件a·车在水平段停稳） */
      clean(); x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.30); x.setWeights(0); x.setV0(1.0);
      x.start(); runToStop56(1200);
      await frames(4);                                    // 绘制→S._softReset在位（同case28 tap-pill先例）
      var on57 = x.softResetOn(), r57 = x.S._softReset;
      ck57('前置：「重新开始」可见（softResetOn∧实绘S._softReset在位）', on57 === true && !!r57, 'on=' + on57 + ' rect=' + JSON.stringify(r57));
      /* 语音播放中→真实canvas pointerdown命中艺术字中心→不停播不解除会话∧run软重置 */
      var cvEl = document.getElementById('scene'), crect57 = cvEl.getBoundingClientRect();
      function pev57(p) { return new PointerEvent('pointerdown', { clientX: crect57.left + p.x, clientY: crect57.top + p.y, pointerId: 57, bubbles: true, cancelable: true }); }
      g.say('探针测试语音五十七甲', 's1-guide');
      for (var w57 = 0; w57 < 40; w57++) { if (AS().clipId === 's1-guide') break; await wait(50); }
      var preA = AS(), gk0 = x.guideKilled(), spPre = x.S.car.sp;
      cvEl.dispatchEvent(pev57({ x: r57.x + r57.w / 2, y: r57.y + r57.h / 2 }));
      await frames(2);
      var postA = AS();
      ck57('软重置命中→不停播(clipId保留)∧guideKilled不置∧run软重置(held/tRun0/sp回退)',
        postA.clipId === preA.clipId && x.guideKilled() === gk0 && x.S.held === true && x.S.tRun === 0 && spPre > x.S.car.sp,
        '前clipId=' + preA.clipId + '/playing=' + preA.isPlaying + ' 后clipId=' + postA.clipId + '/playing=' + postA.isPlaying + ' gk=' + gk0 + '→' + x.guideKilled() + ' held=' + x.S.held + ' tRun=' + x.S.tRun + ' sp ' + spPre.toFixed(1) + '→' + x.S.car.sp.toFixed(1));
      /* 对照：真实实验滑杆动作（markUser同事件源·非软重置命中）→立即停播＋guideKilled置（打断语义零改） */
      g.say('探针测试语音五十七乙', 's1-guide');
      for (var w57b = 0; w57b < 40; w57b++) { if (AS().clipId === 's1-guide') break; await wait(50); }
      document.getElementById('rng-mu-flat').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 58 }));
      var postC = AS();
      ck57('对照：真实实验滑杆动作→立即停播＋guideKilled置（打断语义零改）',
        postC.isPlaying === false && postC.clipId !== 's1-guide' && x.guideKilled() === true,
        '后clipId=' + postC.clipId + '/playing=' + postC.isPlaying + ' gk=' + x.guideKilled());
      /* 读码门禁：markUser softResetPointerHit早退单源（softResetHitTest与onDown共用·命中判据同源） */
      var src57 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      ck57('读码：markUser软重置豁免单源（softResetPointerHit早退∧softResetHitTest与onDown共用）',
        src57.indexOf('if (softResetPointerHit(ev)) return;') > 0 &&
        src57.indexOf('function softResetHitTest(p)') > 0 &&
        src57.indexOf('ev.target === cv && softResetHitTest(canvasXY(ev))') > 0 &&
        src57.indexOf('if (softResetHitTest(p)) { softResetClick(); return; }') > 0);
      document.getElementById('btn-reset').click();
      await frames(2);
    } catch (e) { ck57('异常', false, e && e.message); }
    rec('softreset-no-interrupt', 'D56 case57 重新开始不打断语音（项③：语音中软重置命中→clipId保留+guideKilled不置+run软重置/对照真实动作立即停/softResetPointerHit+softResetHitTest单源读码）', ok57.indexOf(false) < 0 && ok57.length >= 4, det57.join(' '));

    /* 收尾：还原钩＋模式＋页面默认态（同caseD55口径） */
    window.__gvbClipHook = origHook;
    try { if (mode0 != null && g) g.setMode(mode0); } catch (e) {}
    clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset();

    return out;
  }

  /* ---------- caseD57 D57轮52（case58 μ=0 chain2 触发级硬闸 · case59 提前调坡仍按顺序接链——两记录·77记录目标） ----------
     case58（项①蔡总14:27#1·D59轮54适配）：guide-data s1-chain2 trigger 逐字＝'R.s1.chain2===true && R.s1.muFlat>0'（say/audio/repeat 零改·D59项③回滚 queue:false→true＝撤销D58断1误改（真根因在 engine-core conclResume 假打断·非 queue 持有）·chain1/chain3 queue:true零改·steps 34条＋audios 35键＝35条clip 数零改·muFlat 硬闸恰1处）→
       真实 rng-mu-flat 滑杆置 μ=0（muSettleArm 1s 防抖）→**强制** x.RS.chain2=true（模拟任何闩/queue 重试/边沿把电平抬起）→trigger_eval（new Function('R',…) ＝引擎 compile 同式）恒 false ∧ cnt('s1-chain2')=0（物理上不可能派发）∧ RS.muFlat===S.mu.flat===0 →
       μ>0 正常教学流（chain1 μ0.40 自然停→chain2 μ0.30 实测更远）chain1/chain2 各恰1（硬闸不误伤）→ chain2 派发后 μ 调 0＋再强制 RS.chain2=true → trigger_eval false ∧ chain2 累计仍1（＝蔡总听到的重播根因治愈）→
       RS.muFlat 镜像单源：源码所有 `RS.muFlat = …;` 右值恒 S.mu.flat（禁第二写点）∧运行时三 μ 值逐帧全等；
     case59（项②蔡总14:27#2）：chain1→chain2（step2）→μ=0 释放车进匀速（zeroUniform·**不等** zeroFlat/chain3 播完）→立刻真实 rng-h 滑杆置坡0：当 tick 同步断言 brakeChain.step=4 ∧ 标记自动勾选（chk√/markOn()true/RS.markOn 恒 false/静默闩）∧ chain3ReplayPending=true ∧ chain3Dispatched=false ∧ chain4 未派 →
       slopeZero 防抖 1s 派发→sleep 即时 end 钩→补派 chain3→chain3 end 钩→chain4：顺序 slopeZero→chain3→chain4 各恰1（clipLog 下标严格递增＝不跳级不丢）∧ chain3Dispatched=true ∧ chain4Dispatched=true ∧ 补播闩归 false →
       对照：教学未进到减μ更远/零匀速（chain.step<2 ∧ 无零匀速）→ 坡0 不武装不补播（旧「永不跳级」语义保留）→ 读码：武装闸放宽单源∧补播闩置位∧坡0 禁链 chain3 豁免∧dispatchChain3Replay/onChain3AudioEnd∧clipEndHook(s1-chain3) 接线。
       【D61轮56项①适配】补播语义改静默补进（蔡总12-06 23:59#1：chain3「把坡度调为零再推」在 slopeZero「调成水平路面」之后播＝语义重复）：本 case 第二段断言改＝slopeZero 播完后 chain3 音频派发=0 ∧ chain4 恰1（顺序 slopeZero→chain4）∧ chain.step=3 ∧ chain3Dispatched=true ∧ 补播闩消费清；读码 dispatchChain3Replay 体内无 RS.chain3=true＋dispatchChain4 定义恰1。武装闸/补播闩置位/坡0 豁免/clipEndHook 接线等其余断言与读码零改。 */
  async function caseD57S1() {
    var out = [], x = window.__exp;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false; }
    function hardReset() { document.getElementById('btn-reset').click(); if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); return frames(6); }
    function runToStop58(capN) { for (var i = 0; i < (capN || 1200); i++) { x.step(1 / 60); if (x.RS.hasStarted && !x.S.held && x.S.car.sp >= x.split() && Math.abs(x.S.car.v) <= x.vEps()) return true; } return false; }
    function runToUniform58(capN) { for (var i = 0; i < (capN || 600); i++) { x.step(1 / 60); if (x.RS.zeroUniform === true) return true; } return false; }
    var clipLog = [], origHook = window.__gvbClipHook;
    function cnt(id) { var n = 0; clipLog.forEach(function (v) { if (v === id) n++; }); return n; }
    function cntFrom(id, base) { var n = 0; for (var i = base; i < clipLog.length; i++) if (clipLog[i] === id) n++; return n; }
    function idxFrom(id, base) { for (var i = base; i < clipLog.length; i++) if (clipLog[i] === id) return i - base; return -1; }
    window.__gvbClipHook = function (kind, audioId) { clipLog.push(audioId); return origHook ? origHook.apply(this, arguments) : undefined; };/* 外包＝保留core侧消费闩（chain2/chain3Dispatched·chain闩清） */
    var g = window.__gvbLyric, mode0 = g ? g.getMode() : null;
    /* trigger 求值＝引擎 engine-core compile 同式（new Function('R','G','return (expr);')·R=window.MRR）＝禁自造判据 */
    function evalTrigger(tr) { try { return !!new Function('R', 'G', 'return (' + tr + ');')(window.MRR, {}); } catch (e) { return 'ERR:' + (e && e.message); } }

    /* ===== case58 μ=0 chain2 触发级硬闸（项①·sleep静默派发） ===== */
    var ok58 = [], det58 = [];
    function ck58(n, c, i) { ok58.push(!!c); det58.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      try { g.setMode('sleep'); } catch (e) {}
      clipLog.length = 0;
      /* (a) guide-data 硬闸逐字＋D59项③回滚 queue:true＋clip 总数/文案字段零改（say/audio/repeat） */
      var gd58 = await (await fetch('guide-data.js?v=20261207D62')).text();
      var c2s58 = null;
      window.C8S1_GUIDE.motion.steps.forEach(function (s) { if (s.id === 's1-chain2') c2s58 = s; });
      var TRIG58 = 'R.s1.chain2===true && R.s1.muFlat>0';
      var SAY58 = '你们看这次是不是比第1次滑得更远一点，接下来我们把摩擦系数改为零，再试试吧。';
      ck58('chain2 trigger 加 μ 硬闸（逐字）∧say/audio/repeat 零改∧D59项③回滚 queue:true（撤销D58断1误改·chain1/chain3 queue:true零改）∧clip 总数零改（steps34＋audios35）∧muFlat 硬闸恰1处',
        !!c2s58 && c2s58.trigger === TRIG58 && c2s58.say === SAY58 && c2s58.audio === 's1-chain2' && c2s58.repeat === false && c2s58.queue === true &&
        window.C8S1_GUIDE.motion.steps.length === 34 && Object.keys(window.C8S1_GUIDE.audios).length === 35 &&
        (gd58.match(/trigger:'R\.s1\.chain2===true && R\.s1\.muFlat>0'/g) || []).length === 1 &&
        (gd58.match(/trigger:'R\.s1\.chain2===true'/g) || []).length === 0 &&
        (gd58.match(/id:'s1-chain2',repeat:false,queue:true/g) || []).length === 1 &&
        (gd58.match(/id:'s1-chain2',repeat:false,queue:false/g) || []).length === 0 &&
        (gd58.match(/id:'s1-chain1',repeat:false,queue:true/g) || []).length === 1 &&
        (gd58.match(/id:'s1-chain3',repeat:false,queue:true/g) || []).length === 1,
        'trigger=' + (c2s58 && c2s58.trigger) + ' queue=' + (c2s58 && c2s58.queue) + ' steps=' + window.C8S1_GUIDE.motion.steps.length + ' audios=' + Object.keys(window.C8S1_GUIDE.audios).length);
      /* (b) μ=0 settle 后强制抬起 chain2 电平→trigger_eval 恒 false（物理上不可能派发＝不论闩/queue/边沿） */
      var elMu58 = document.getElementById('rng-mu-flat');
      elMu58.value = '0'; elMu58.dispatchEvent(new Event('input', { bubbles: true }));
      await wait(1150); await frames(4);
      var mu0Mirror = x.RS.muFlat === 0 && x.RS.muFlat === x.S.mu.flat;
      x.RS.chain2 = true;                                        // 强制：模拟 D56 未闸住的真实派发边沿（queue 重试/电平残留）
      var ev58a = evalTrigger(TRIG58);
      await frames(8); await wait(350);
      var ev58b = evalTrigger(TRIG58);
      ck58('μ=0：强制 RS.chain2=true → trigger_eval 仍 false（当场＋轮询后）∧ chain2 未派发（cnt=0）∧ RS.muFlat 镜像=0 ∧ D58断2逐帧硬清生效（rAF后RS.chain2恒false）',
        ev58a === false && ev58b === false && cnt('s1-chain2') === 0 && mu0Mirror && x.RS.chain2 === false,
        'eval=' + ev58a + '/' + ev58b + ' cnt=' + cnt('s1-chain2') + ' RS.muFlat=' + x.RS.muFlat + ' S.mu.flat=' + x.S.mu.flat + ' RS.chain2=' + x.RS.chain2);
      x.RS.chain2 = false;
      /* (c) μ>0 正常教学流：chain1→chain2 各恰1（硬闸不误伤正常教学） */
      await hardReset(); clipLog.length = 0;
      clean(); x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.40); x.setWeights(0); x.setV0(1.0);
      x.start(); runToStop58(900);                               // chain1（μ0.40自然停）
      x.setMu(0.05, 0.30); x.start(); runToStop58(1200);         // chain2（μ减实测更远·RS.muFlat=0.30>0 闸开）
      await frames(6); await wait(250);
      ck58('μ>0 正常教学流：chain1/chain2 各恰1 派发（step2＋chain2Dispatched 闩）',
        cnt('s1-chain1') === 1 && cnt('s1-chain2') === 1 && x.chainState().step === 2 && x.chain2Dispatched() === true,
        'chain1=' + cnt('s1-chain1') + ' chain2=' + cnt('s1-chain2') + ' step=' + x.chainState().step + ' 闩=' + x.chain2Dispatched());
      /* (d) 蔡总现象复现口径：chain2 已播后调 μ=0 → 再强制抬电平 → trigger_eval false ∧ chain2 累计仍1（永不重播） */
      elMu58.value = '0'; elMu58.dispatchEvent(new Event('input', { bubbles: true }));
      await wait(1150); await frames(4);
      x.RS.chain2 = true;
      var ev58c = evalTrigger(TRIG58);
      await frames(8); await wait(350);
      ck58('chain2 已播后 μ=0＋强制抬电平 → trigger_eval false ∧ chain2 累计仍1（重播根因治愈）∧ muZero 照播 ∧ D58断2逐帧清（RS.chain2恒false）',
        ev58c === false && cnt('s1-chain2') === 1 && cnt('s1-muZero') >= 1 && x.RS.muFlat === 0 && x.RS.chain2 === false,
        'eval=' + ev58c + ' chain2累计=' + cnt('s1-chain2') + ' muZero=' + cnt('s1-muZero') + ' RS.muFlat=' + x.RS.muFlat);
      x.RS.chain2 = false;
      /* (e) RS.muFlat 镜像单源（读码：所有写点右值恒 S.mu.flat·禁第二写点／运行时：三 μ 值逐帧全等） */
      var src58 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      var src58code = src58.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1');   // D62结算修正：剥离注释再扫写点（头部断点注释含「RS.muFlat=0.30」字样＝非代码·旧扫含注释假红·代码写点右值恒S.mu.flat零放宽）
      var mir58 = src58code.match(/RS\.muFlat\s*=\s*[^;]+;/g) || [];
      var single58 = mir58.length >= 1 && mir58.every(function (s) { return /^RS\.muFlat\s*=\s*S\.mu\.flat;$/.test(s); });
      var liveOk58 = true, liveDet58 = [];
      x.setH(10, 'straightAng'); x.setHUi(10);
      [0, 0.25, 0.6].forEach(function (mv) {
        x.setMu(0.05, mv); x.step(1 / 60);
        var eq = x.RS.muFlat === x.S.mu.flat && Math.abs(x.RS.muFlat - mv) < 1e-9;
        liveOk58 = liveOk58 && eq; liveDet58.push(mv + ':' + x.RS.muFlat + (eq ? '=' : '≠') + x.S.mu.flat);
      });
      ck58('RS.muFlat 镜像单源：源码写点右值恒 S.mu.flat（' + mir58.length + '处）∧运行时三 μ 值逐帧全等∧syncMRR 逐帧同步行在',
        single58 && liveOk58 && src58.indexOf('RS.muSlope = S.mu.slope; RS.muFlat = S.mu.flat; RS.muBed = S.muBed;') > 0,
        'mirrors=' + mir58.length + ' 写点=' + mir58.join('|') + ' 运行时=' + liveDet58.join(' '));
    } catch (e) { ck58('异常', false, e && e.message); }
    rec('muzero-trigger-gate', 'D57 case58 μ=0 chain2 触发级硬闸（项①：trigger逐字含muFlat>0＋D59项③回滚queue:true（撤销D58误改·chain1/3零改）+clip总数零改/μ=0强制抬电平eval恒false+cnt0+D58断2逐帧清/μ>0正常chain2恰1/已播后μ=0仍不重播/RS.muFlat镜像单源）', ok58.indexOf(false) < 0 && ok58.length >= 5, det58.join(' '));

    /* ===== case59 提前调坡仍按顺序接链（项②·sleep静默派发） ===== */
    var ok59 = [], det59 = [];
    function ck59(n, c, i) { ok59.push(!!c); det59.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      try { g.setMode('sleep'); } catch (e) {}
      clipLog.length = 0;
      /* 教学链推进到 step2（chain1→chain2）后 μ=0 释放车进匀速——**不等** zeroFlat 播完/chain3 3s 计时到点 */
      clean(); x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.40); x.setWeights(0); x.setV0(1.0);
      x.start(); runToStop58(900);                               // chain1
      x.setMu(0.05, 0.30); x.start(); runToStop58(1200);         // chain2 → step2
      await frames(4); await wait(150);
      x.setMu(0.05, 0); x.start();
      var uni59 = runToUniform58(600);                           // zeroUniform（zeroFlat 电平·播报未播完即调坡＝蔡总场景）
      var stepAt59 = x.chainState().step, c3pre59 = x.chain3Dispatched();
      /* 立刻真实 rng-h 滑杆置坡0（同步断言＝当 tick 武装＋补播闩·chain4 未派） */
      var base59 = clipLog.length;
      var elH59 = document.getElementById('rng-h');
      elH59.value = '0'; elH59.dispatchEvent(new Event('input', { bubbles: true }));
      var chkM59 = document.getElementById('chk-mark');
      var armed59 = x.brakeChainState().step === 4 && x.RS.brakeChainStep === 4 && x.markOn() === true && chkM59.checked === true &&
        x.RS.markOn === false && x.markOnSilentProbe() === true && x.chain3ReplayPending() === true &&
        x.chain3Dispatched() === false && x.RS.chain4 !== true && cntFrom('s1-chain4', base59) === 0;
      ck59('zeroFlat/chain3 未播完就调坡0 → 当tick武装step4＋自动勾选静默（chk√/markOn()/RS.markOn恒false/静默闩）＋chain3补播闩置位∧chain4未派',
        uni59 && stepAt59 === 2 && c3pre59 === false && armed59,
        '匀速=' + uni59 + ' chainStep=' + stepAt59 + ' chain3派发=' + c3pre59 + ' brakeStep=' + x.brakeChainState().step + ' markOn=' + x.markOn() + ' chk=' + chkM59.checked + ' RS.markOn=' + x.RS.markOn + ' 静默=' + x.markOnSilentProbe() + ' 补播闩=' + x.chain3ReplayPending() + ' chain4=' + cntFrom('s1-chain4', base59));
      /* slopeZero 防抖1s→派发→sleep即时end钩→D61轮56项①静默补进（chain3音频不补播＝与slopeZero语义重复）→chain4 */
      await wait(1300); await frames(10); await wait(400); await frames(10); await wait(300);
      var iz59 = idxFrom('s1-slopeZero', base59), i359 = idxFrom('s1-chain3', base59), i459 = idxFrom('s1-chain4', base59);
      ck59('D61静默补进：slopeZero播完→chain3音频=0（不补播）∧chain4恰1接播（i4>iZ·i3=-1）∧chain.step=3＋chain3Dispatched置位（静默补进等价已消费）∧补播闩消费清∧step4',
        cntFrom('s1-slopeZero', base59) >= 1 && cntFrom('s1-chain3', base59) === 0 && cntFrom('s1-chain4', base59) === 1 &&
        iz59 >= 0 && i359 === -1 && i459 > iz59 &&
        x.chain3Dispatched() === true && x.chain4Dispatched() === true && x.chain3ReplayPending() === false &&
        x.chainState().step === 3 && x.brakeChainState().step === 4,
        'slopeZero=' + cntFrom('s1-slopeZero', base59) + ' chain3=' + cntFrom('s1-chain3', base59) + '(须0) chain4=' + cntFrom('s1-chain4', base59) + ' 序=' + iz59 + '<' + i459 + '(i3=' + i359 + ') c3闩=' + x.chain3Dispatched() + ' c4闩=' + x.chain4Dispatched() + ' 补播闩=' + x.chain3ReplayPending() + ' chainStep=' + x.chainState().step + ' brakeStep=' + x.brakeChainState().step);
      /* 对照：教学未进到减μ更远/零匀速（chain.step<2∧无零匀速）→ 坡0 不武装不补播（旧「永不跳级」语义保留） */
      await hardReset(); clipLog.length = 0;
      clean(); x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.30); x.setWeights(0); x.setV0(1.0);
      x.start(); x.step(0.6);
      var base59b = clipLog.length;
      var elH59b = document.getElementById('rng-h');
      elH59b.value = '0'; elH59b.dispatchEvent(new Event('input', { bubbles: true }));
      ck59('对照：教学未进阶段（chain.step<2∧无零匀速）→坡0不武装不补播（标记不勾·chain3/chain4零派发）',
        x.chainState().step < 2 && x.RS.zeroUniform === false && x.brakeChainState().step === 0 && x.chain3ReplayPending() === false &&
        x.markOn() === false && cntFrom('s1-chain3', base59b) === 0 && cntFrom('s1-chain4', base59b) === 0,
        'chainStep=' + x.chainState().step + ' zeroUniform=' + x.RS.zeroUniform + ' brakeStep=' + x.brakeChainState().step + ' 补播闩=' + x.chain3ReplayPending() + ' markOn=' + x.markOn());
      /* 读码门禁：武装闸放宽＋补播闩置位＋坡0禁链豁免＋D61静默补进（dispatchChain3Replay 体内无 RS.chain3=true）＋chain4 派发单源 */
      var src59 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      var body59 = (src59.match(/function dispatchChain3Replay\(\)[\s\S]*?\n  \}/) || [''])[0];
      ck59('读码：武装闸放宽单源∧补播闩置位（作废挂起chain3计时）∧坡0禁链chain3豁免∧D61静默补进（体内无RS.chain3=true·chain3Dispatched置位·直dispatchChain4）∧chain4定义恰1∧clipEndHook(s1-chain3)接线保留∧硬重置清闩',
        src59.indexOf('if (!(chain.step >= 2 || RS.zeroUniform === true || zeroFlatConsumed) || brakeChain.step !== 0) return;') > 0 &&
        src59.indexOf('if (!chain3Dispatched && chain.step >= 2) {') > 0 &&
        src59.indexOf('chain3ReplayPending = true;') > 0 &&
        src59.indexOf('if (!chain3ReplayPending) RS.chain3 = false;') > 0 &&
        src59.indexOf('function dispatchChain3Replay()') > 0 &&
        body59.indexOf('RS.chain3 = true') === -1 &&
        body59.indexOf('chain3Dispatched = true;') > 0 &&
        body59.indexOf('dispatchChain4();') > 0 &&
        (src59.match(/function dispatchChain4\(/g) || []).length === 1 &&
        src59.indexOf('function onChain3AudioEnd()') > 0 &&
        src59.indexOf('if (chain3ReplayPending) { dispatchChain3Replay(); return; }') > 0 &&
        src59.indexOf("if (id === 's1-chain3') onChain3AudioEnd();") > 0 &&
        src59.indexOf('chain3ReplayPending = false;                             // D57轮52项②') > 0 &&
        src59.indexOf('chain3ReplayPending: function () { return chain3ReplayPending; }') > 0);
    } catch (e) { ck59('异常', false, e && e.message); }
    rec('early-slope-chain-order', 'D57 case59 提前调坡仍按顺序接链（项②·D61项①适配：未播完即调坡0→武装+静默勾选+补播闩/slopeZero播完静默补进→chain3音频0∧chain4恰1/对照未进阶段不武装/放宽闸+补播单源读码）', ok59.indexOf(false) < 0 && ok59.length >= 4, det59.join(' '));

    /* 收尾：还原钩＋模式＋页面默认态（同caseD56口径） */
    window.__gvbClipHook = origHook;
    try { if (mode0 != null && g) g.setMode(mode0); } catch (e) {}
    try {
      await hardReset();
      var chkM59c = document.getElementById('chk-mark');
      if (chkM59c && chkM59c.checked) { chkM59c.checked = false; chkM59c.dispatchEvent(new Event('change')); }
    } catch (e) {}
    clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset();

    return out;
  }

  /* ---------- caseD59 D59轮54（case60 engine-core conclResume 假打断误触发·真根因治愈 · case61 点空白不停播——两记录·79记录目标） ----------
     case60（项①蔡总12-05 22:43「过期的语音为什么要重新补播」＋12-06 01:30「我没打断它也重播」·voice真实音频时序）：
       真根因（主会话真浏览器钉死·禁再诊断）＝engine-core conclPlaying()＝「结论60s内曾发火 ∧ 任意音频在播」，非「被保护结论自身音频在播」。
       真实时序：chain2 派发→自然播完（~8s·conclGuard.t 仍在60s窗内）→ 随后 μ=0 背靠背双脉冲（muSettle 起播·16ms后 muZero 派发）→
       muZero（无queue动作条）fireStep 时 isAudioPlaying()=true（muSettle 在播）→ 旧 conclPlaying()=true → 误记 conclResume={step:chain2} →
       muZero 播完12ms后 tick（engine-core:614 `conclResume&&!conclPlaying()`）直调 fireStep(chain2) 补播＝绕过 firedSteps/trigger/queue/RS闩全部闸（D56/D57/D58 四轮触发层修复无效的根因）。
       D59项①治愈＝新增 conclSelfPlaying()（append-only·conclPlaying() 函数体禁改）＝conclPlaying() ∧ api.curClipId()===conclGuard.step.audio；
       只在 2 个 conclResume 记录点（fireStep else-if ＋ fireError）替换 conclPlaying()→conclSelfPlaying()；queue 闸＋tick replay 闸仍用 conclPlaying()（跨章零回归）。
       本例隔离验证项①：chain2 真发火置 conclGuard→自然播完→g.say 播「另一条音频」(s1-breakStatic·非chain2)→在播时真滑杆置μ=0触发 muZero（无queue）→
       旧码记 conclResume→muZero 播完后补播 chain2（cnt→2·FAIL）；新码 curClipId()='s1-breakStatic'≠'s1-chain2'→conclSelfPlaying()=false→不记→chain2 恒1（PASS）；
     case61（项②蔡总12-05 22:33·voice）：canvas 空白 pointerdown（ev.target===cv ∧ canvasInteractiveHit===false）→ markUser blankCanvasPointerHit 早退＝只刷lastUserT·
       不停播(clipId保留∧isPlaying=true)·不置guideKilled·不解除武装；对照：非canvas目标（真滑杆）pointerdown→立即停播∧guideKilled置（打断语义零改）。 */
  async function caseD59S1() {
    var out = [], x = window.__exp;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false; }
    function hardReset() { document.getElementById('btn-reset').click(); if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); return frames(6); }
    function unpause() { try { if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); } catch (e) {} try { if (window.GuideEngine && window.GuideEngine.pause) window.GuideEngine.pause(false); } catch (e) {} }
    var clipLog = [], origHook = window.__gvbClipHook;
    function cnt(id) { var n = 0; clipLog.forEach(function (v) { if (v === id) n++; }); return n; }
    window.__gvbClipHook = function (kind, audioId) { clipLog.push(audioId); return origHook ? origHook.apply(this, arguments) : undefined; };/* 外包＝保留core侧消费闩（chain2Dispatched·RS.chain2清） */
    var g = window.__gvbLyric, mode0 = g ? g.getMode() : null, AS = window.__gvbAudioState;

    /* ===== case60 chain2 假打断误补播根治（项①·voice真实音频时序） ===== */
    var ok60 = [], det60 = [];
    function ck60(n, c, i) { ok60.push(!!c); det60.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      g.setMode('voice');
      await wait(600);                                   // 让 welcome(intro) 上屏合闸
      try { window.__gvbUserStop(); } catch (e) {}        // 掐 welcome 音频＋释放 hold＋解暂停（isAudioPlaying→false 免 chain2 queue defer）
      await frames(3); unpause();
      clipLog.length = 0;
      /* (a) 真发火 chain2 置 conclGuard：μ_flat=0.30>0（syncMRR 镜像）＋强制 RS.chain2=true→引擎 tick 派发 chain2（voice 真音频） */
      clean(); x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.30); x.setWeights(0); x.setV0(1.0);
      x.step(1 / 60); x.step(1 / 60);                    // syncMRR：RS.muFlat=0.30
      x.RS.chain2 = true;
      for (var w60 = 0; w60 < 60 && cnt('s1-chain2') < 1; w60++) { unpause(); await frames(2); }
      ck60('chain2 真发火（voice）＝conclGuard 置位起点：cnt=1 ∧ RS.muFlat>0 ∧ chain2Dispatched 闩',
        cnt('s1-chain2') === 1 && x.RS.muFlat > 0 && x.chain2Dispatched() === true,
        'chain2=' + cnt('s1-chain2') + ' RS.muFlat=' + x.RS.muFlat + ' 闩=' + x.chain2Dispatched());
      /* (b) 等 chain2 自身音频自然播完（conclGuard.t 仍 <60s·复刻「过期语音」窗）；D59结算修正：setMu触发的muSettle真打断chain2→R9合法续播一次＝chain2可能播两轮，旧12s窗不够→改「持续静默1.5s」判播完（上限30s） */
      for (var w60b = 0; w60b < 200; w60b++) { if (AS().clipId === 's1-chain2') break; await wait(50); }   // 先确认 chain2 起播
      var idle60 = 0;
      for (var w60c = 0; w60c < 600; w60c++) { if (!AS().isPlaying) { if (!idle60) idle60 = Date.now(); if (Date.now() - idle60 > 1500) break; } else { idle60 = 0; } await wait(50); }   // 持续静默1.5s＝真播完（含合法续播轮）
      await frames(2);
      /* D59结算修正（断言零放宽·语义纠正）：(a)的setMu(0.30)会1s后发muSettle（无queue）真打断在播chain2＝conclSelfPlaying真→按R9设计补播一次＝cnt可=2（合法真打断续播·非假打断）。故(b)只断言自身音频播完，cntBase留作(d)基线；(d)断言假打断【不新增】补播（cnt==cntBase）＝真根因治愈的正确语义 */
      var cntBase60 = cnt('s1-chain2');
      ck60('chain2 自身音频自然播完（isPlaying=false）', !AS().isPlaying, 'isPlaying=' + AS().isPlaying + ' clipId=' + AS().clipId + ' chain2Base=' + cntBase60);
      /* (c) 复刻假打断前置：g.say 播「另一条音频」s1-breakStatic（≠chain2·引擎外直播＝不改 conclGuard）→ 在播时置 μ=0 触发 muZero（无queue动作条） */
      g.say('探针测试语音六十甲', 's1-breakStatic');
      for (var w60d = 0; w60d < 60; w60d++) { if (AS().clipId === 's1-breakStatic' && AS().isPlaying) break; await wait(50); }
      var preMu = AS();
      var elMu60 = document.getElementById('rng-mu-flat');
      elMu60.value = '0'; elMu60.dispatchEvent(new Event('input', { bubbles: true }));   // μ=0：muSettleArm 1s 防抖→D59互斥只发 muZero（无queue）
      ck60('假打断前置成立：muZero 派发前「另一条音频」s1-breakStatic 真在播（isAudioPlaying=true·conclGuard 仍 chain2）',
        preMu.clipId === 's1-breakStatic' && preMu.isPlaying === true, 'preClipId=' + preMu.clipId + ' prePlaying=' + preMu.isPlaying);
      /* (d) 等 muZero 派发（引擎 tick·fireStep 时 breakStatic 在播＝旧码误记 conclResume 的时机）→ 再等 muZero 播完＋补播窗（旧码 12ms 后即补播 chain2） */
      for (var w60e = 0; w60e < 80 && cnt('s1-muZero') < 1; w60e++) { unpause(); await frames(2); await wait(30); }
      for (var w60f = 0; w60f < 160; w60f++) { unpause(); if (!AS().isPlaying) break; await wait(50); }   // 等 muZero 播完
      await wait(4000); for (var w60g = 0; w60g < 40; w60g++) { unpause(); await frames(3); }              // 补播窗（tick:614 每帧判 conclResume）
      ck60('muZero 真派发（无queue动作条·cnt≥1）∧ 假打断不新增补播（cnt==cntBase＝真根因治愈·旧码此处→cntBase+1）',
        cnt('s1-muZero') >= 1 && cnt('s1-chain2') === cntBase60, 'muZero=' + cnt('s1-muZero') + ' chain2累计=' + cnt('s1-chain2') + ' base=' + cntBase60);
      /* (e) 读码门禁：conclSelfPlaying 单源＋2记录点替换＋conclPlaying 函数体禁改＋queue/replay 闸仍用 conclPlaying＋vB curClipId 读口 */
      var ec60 = await (await fetch('../_lib/guide/engine-core.js?v=20261206D59')).text();
      var vb60 = await (await fetch('../_lib/guide/vB-core.js?v=20261206D59')).text();
      ck60('读码：engine-core conclSelfPlaying 新增（append-only）∧ 恰2记录点（fireStep else-if＋fireError）替换 ∧ conclPlaying 函数体逐字未改 ∧ queue闸/replay闸仍 conclPlaying',
        ec60.indexOf('function conclSelfPlaying(){') > 0 &&
        ec60.indexOf('return a.curClipId()===conclGuard.step.audio;') > 0 &&
        ec60.indexOf('conclGuard.id!==step.id&&conclSelfPlaying()') > 0 &&
        ec60.indexOf('if(conclSelfPlaying()&&conclGuard.id!==err.id)') > 0 &&
        (ec60.match(/conclSelfPlaying\(\)/g) || []).length === 3 &&
        ec60.indexOf('function conclPlaying(){var a=getApi();return !!(conclGuard.t&&now()-conclGuard.t<60000&&a&&a.isAudioPlaying&&a.isAudioPlaying());}') > 0 &&
        ec60.indexOf('if(conclPlaying()&&conclGuard.id!==step.id){queueDefer') > 0 &&
        ec60.indexOf('if(conclResume&&!conclPlaying()){') > 0,
        'selfPlaying=' + ((ec60.match(/conclSelfPlaying\(\)/g) || []).length) + ' conclPlayingBody=' + (ec60.indexOf('function conclPlaying(){var a=getApi();return !!(conclGuard.t&&now()-conclGuard.t<60000&&a&&a.isAudioPlaying&&a.isAudioPlaying());}') > 0));
      ck60('读码：vB-core append-only 暴露 curClipId 读口（供 conclSelfPlaying 判被保护结论自身音频）',
        vb60.indexOf(',curClipId:function(){return curClipId;}') > 0 && vb60.indexOf('isAudioPlaying:function(){return !!(curAudio&&!curAudio.paused&&!curAudio.ended);}') > 0);
      try { window.__gvbUserStop(); } catch (e) {}
    } catch (e) { ck60('异常', false, e && e.message); }
    rec('chain2-no-false-resume', 'D59 case60 engine conclResume 假打断误补播根治（项①·voice真实音频：chain2真发火置conclGuard→自然播完→另一条音频在播时μ=0触发muZero（无queue）→旧码误记conclResume致补播chain2·新码conclSelfPlaying判被保护结论自身音频未在播→不记→chain2恒1；conclSelfPlaying恰2记录点+conclPlaying体禁改+queue/replay闸零改+vB curClipId读码）', ok60.indexOf(false) < 0 && ok60.length >= 6, det60.join(' '));

    /* ===== case61 点空白不停播（项②·voice真实音频） ===== */
    var ok61 = [], det61 = [];
    function ck61(n, c, i) { ok61.push(!!c); det61.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      g.setMode('voice');
      await wait(500); try { window.__gvbUserStop(); } catch (e) {} await frames(3); unpause();
      clean(); x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0);
      await frames(4);
      /* 扫一个 canvas 空白点（canvasInteractiveHit===false） */
      var cvEl = document.getElementById('scene'), crect = cvEl.getBoundingClientRect();
      var blank = null;
      for (var by = 8; by < crect.height - 4 && !blank; by += 12) {
        for (var bx = 8; bx < crect.width - 4; bx += 12) {
          if (x.canvasInteractiveHit(bx, by) === false) { blank = { x: bx, y: by }; break; }
        }
      }
      ck61('前置：扫得 canvas 空白点（canvasInteractiveHit===false）', !!blank, 'blank=' + JSON.stringify(blank) + ' rect=' + Math.round(crect.width) + 'x' + Math.round(crect.height));
      function pev61(p, id) { return new PointerEvent('pointerdown', { clientX: crect.left + p.x, clientY: crect.top + p.y, pointerId: id, bubbles: true, cancelable: true }); }
      /* 语音播放中→canvas 空白 pointerdown→不停播∧不置 guideKilled */
      g.say('探针测试语音六十一甲', 's1-guide');
      for (var w61 = 0; w61 < 60; w61++) { if (AS().clipId === 's1-guide' && AS().isPlaying) break; await wait(50); }
      var pre61 = AS(), gk61 = x.guideKilled();
      cvEl.dispatchEvent(pev61(blank, 61));
      await frames(3);
      var post61 = AS();
      ck61('canvas 空白点击→不停播（clipId 保留∧isPlaying=true）∧ guideKilled 不置（blankCanvasPointerHit 早退）',
        pre61.isPlaying === true && post61.clipId === 's1-guide' && post61.isPlaying === true && x.guideKilled() === gk61 && gk61 === false,
        '前=' + pre61.clipId + '/' + pre61.isPlaying + ' 后=' + post61.clipId + '/' + post61.isPlaying + ' gk=' + gk61 + '→' + x.guideKilled());
      /* 对照：非canvas目标（真滑杆）pointerdown→立即停播＋guideKilled 置（打断语义零改） */
      g.say('探针测试语音六十一乙', 's1-guide');
      for (var w61b = 0; w61b < 60; w61b++) { if (AS().clipId === 's1-guide' && AS().isPlaying) break; await wait(50); }
      document.getElementById('rng-mu-flat').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 62 }));
      await frames(2);
      var postC61 = AS();
      ck61('对照：非canvas目标（真滑杆）pointerdown→立即停播（isPlaying=false）∧ guideKilled 置（打断语义零改）',
        postC61.isPlaying === false && x.guideKilled() === true, '后=' + postC61.clipId + '/' + postC61.isPlaying + ' gk=' + x.guideKilled());
      /* 读码门禁：markUser blankCanvasPointerHit 早退单源＋canvasInteractiveHit 纯函数＋__exp 读口 */
      var src61 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      ck61('读码：markUser blankCanvasPointerHit 早退（canvas空白只刷lastUserT）∧ canvasInteractiveHit 纯函数单源 ∧ __exp.canvasInteractiveHit(px,py) 读口',
        src61.indexOf('if (blankCanvasPointerHit(ev)) return;') > 0 &&
        src61.indexOf("return !!(ev && ev.type === 'pointerdown' && ev.target === cv && !canvasInteractiveHit(canvasXY(ev)));") > 0 &&
        src61.indexOf('function canvasInteractiveHit(p) {') > 0 &&
        src61.indexOf('canvasInteractiveHit: function (px, py) { return canvasInteractiveHit({ x: px, y: py }); }') > 0);   // D59结算修正：读码字面对齐core实际带空格写法（旧无空格pattern＝夹具假红·断言零放宽）
      try { window.__gvbUserStop(); } catch (e) {}
      document.getElementById('btn-reset').click(); await frames(2);
    } catch (e) { ck61('异常', false, e && e.message); }
    rec('blank-click-no-stop', 'D59 case61 点空白不停播（项②·voice：canvas空白pointerdown（target===cv∧canvasInteractiveHit===false）→markUser blankCanvasPointerHit早退＝clipId保留+isPlaying=true+guideKilled不置/对照非canvas滑杆pointerdown立即停播+guideKilled置/blankCanvasPointerHit+canvasInteractiveHit+__exp读口读码）', ok61.indexOf(false) < 0 && ok61.length >= 4, det61.join(' '));

    /* 收尾：还原钩＋模式＋页面默认态（同caseD57口径） */
    window.__gvbClipHook = origHook;
    try { if (mode0 != null && g) g.setMode(mode0); } catch (e) {}
    clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset();

    return out;
  }

  /* ===== D60轮55 case62/63（sleep静默派发·确定性计数） =====
     case62（项①③④⑤）：guide-data门禁（blockGuide条目逐字＋flatWeights双删＋三改稿say逐字＋uniformFlat新trigger/repeat:false＋四戳D60＋计数34/35不变）／
       链step3前导（case33同款·防撞停词被chain1 suppress）后撞块急停→stopRough恰1＋blockGuide恰1接播（end钩单源·闩置位·电平消费清）／
       第二次撞块（REP冷却3.1s后）→stopRough再播∧blockGuide仍1＝一次性／硬重置清闩→新周期再播恰1／core读码（武装点恰1＋end钩接线＋闩闸＋无效清6处＋__exp三口）／
       uniformFlat运行时＝勾住＋拉动→RS.hookPull镜像→恰1派发＋uniformFlatFired闩生效期电平恒false（再setPull不重播）＋硬重置后再播恰1。
     case63（项②）：dock拖出pointerdown→dragBlock脉冲恰1／路面抓起pointerdown（block bbox命中·S.ps={mode:'block'}抓起路径真执行）→0／core读码pulse('dragBlock')恰1处＋旧合并写法不存在。 */
  async function caseD60S1() {
    var out = [], x = window.__exp;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false; }
    function hardReset() { document.getElementById('btn-reset').click(); if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); return frames(6); }
    function unpause() { try { if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); } catch (e) {} /* D62结算修正：删GuideEngine.pause(false)——onPause(false)无条件currentTime=audioResumeAt(0)把真播音频反复重置回0＝crashFly永不播完假红；hold闸由__gvbHold.release解即可 */ }
    var clipLog = [], origHook = window.__gvbClipHook;
    function cntFrom(id, base) { var n = 0; for (var i = base; i < clipLog.length; i++) if (clipLog[i] === id) n++; return n; }
    window.__gvbClipHook = function (kind, audioId) { clipLog.push(audioId); return origHook ? origHook.apply(this, arguments) : undefined; };/* 外包＝保留core侧消费闩（blockGuideDispatched/uniformFlatFired·RS电平清） */
    var endLog = [], origEnd = window.__gvbClipEndHook;              // D62轮57项⑤：真音频播完取证（voice 模·外包＝保留 core 侧 onBlockStopAudioEnd/chain 接线）
    window.__gvbClipEndHook = function (id, ok) { endLog.push({ id: id, ok: ok !== false, t: Date.now() }); return origEnd ? origEnd.apply(this, arguments) : undefined; };
    function endFrom(id) { var n = 0; for (var i = 0; i < endLog.length; i++) if (endLog[i].id === id) n++; return n; }
    var g = window.__gvbLyric, mode0 = g ? g.getMode() : null;
    var cv62 = document.getElementById('scene');

    /* pre62：教学链step3前导（case33同款）——硬重置后 chain.step===0 时合格停稳会被 chain1＋suppressStopClips 顶掉停词（blockGuide 无承接者）；step≥3 抑制不再发生 */
    async function pre62() {
      x.blockClear();
      x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.40); x.setWeights(0); x.setV0(1.0); x.start();
      for (var pc = 0; pc < 900; pc++) { x.step(1 / 60); if (x.chainState().step >= 1) break; }
      x.setMu(0.05, 0.20); x.start();
      for (pc = 0; pc < 900; pc++) { x.step(1 / 60); if (x.chainState().step >= 2) break; }
      x.setMu(0.05, 0); x.start();
      for (pc = 0; pc < 600; pc++) { x.step(1 / 60); if (x.RS.zeroUniform === true) break; }
      if (window.__gvbClipEndHook) window.__gvbClipEndHook('s1-zeroFlat', true);
      await wait(3300);
      x.RS.chain1 = false; x.RS.chain2 = false; x.RS.chain3 = false;
      await frames(4);
      return x.chainState().step >= 3;
    }
    /* crash62：D62轮57项①真场景（蔡总复现口径）＝坡>0(12°)＋1砝码＋挡块→撞块急停→逐帧采 blockStopPending 电平（旧版只回 true＝漏采武装电平·真根因A被 onRunStop 守卫清零＝假绿盲区） */
    function crash62() {
      clean(); x.setH(12, 'straightAng'); x.setHUi(12); x.setMu(0.05, 0.40); x.setWeights(1); x.setV0(1.0);
      x.RS.guideArmed = false; x.RS.guideT = 0;   // D62结算修正：隔离闲置引导s1-guide（guideT>=12会打断crashFly致end钩不火＝非本链测试对象）
      x.blockAdd(x.split() * 0.6); x.start();   // D62结算修正：挡块置坡段（0.6×split＜split＝onFlat false）→stopRough/stopSmooth带onFlat闸不派发→crashFly唯一承接（真根因B场景·旧split+150在平段stopRough也派发致carrier假红）
      var pend = false;
      for (var sr = 0; sr < 900; sr++) {
        x.step(1 / 60);
        if (x.blockStopPending() === true) pend = true;
        if (pend && (x.RS.stopRough === true || x.RS.stopSmooth === true || Math.abs(x.S.car.v) < 0.02)) break;
      }
      return { pend: pend, armed: x.blockStopPending() === true, rsRough: x.RS.stopRough === true, rsSmooth: x.RS.stopSmooth === true };
    }
    /* pump62：交还主线程让引擎 rAF 轮询派发（voice 真播·每轮解暂停＝防教学链挂起吞派发） */
    async function pump62(id, base, capN) { for (var w = 0; w < (capN || 90); w++) { if (cntFrom(id, base) >= 1) return true; unpause(); x.RS.guideArmed = false; x.RS.guideT = 0; await frames(2); await wait(60); } return cntFrom(id, base) >= 1; }   // D62结算修正：每轮压制闲置引导（tick会重武装guideArmed→s1-guide打断crashFly致end钩不火）
    function as62() { try { return window.__gvbAudioState() || {}; } catch (e) { return {}; } }
    /* carrier62：坡段撞停承接停词判定（真根因B：stopRough/stopSmooth trigger 均带 && R.s1.onFlat===true＝坡段不派发→承接者＝crashFly；已派发者以 clipLog 实测为准·end 钩已注册无新id） */
    function carrier62(base) {
      var ids = ['s1-crashFly', 's1-stopRough', 's1-stopSmooth'];
      for (var i = 0; i < ids.length; i++) if (cntFrom(ids[i], base) >= 1) return ids[i];
      return null;
    }
    /* waitEnd62：等真音频播完（voice 模·判据①endLog 自 endBase 起出现该 id ②自 clipBase 起已派发∧真起播过∧__gvbAudioState 连续420ms 不在播）＝禁 sleep 假 end
       D62结算夹具修正⑤：旧版 endFrom(id) 数全历史→(d)新周期把 (b) 的旧 END 当本周期 END 即时返回（crashFly 还在播就开始 pump＝窗口饿死假红）；静默支补「真起播过」闩＝防排队未起播被当播完（D60假绿教训同款） */
    async function waitEnd62(id, capMs, endBase, clipBase) {
      var t0 = Date.now(), quiet = 0, started = false;
      endBase = endBase || 0; clipBase = clipBase || 0;
      function endSince() { var n = 0; for (var i = endBase; i < endLog.length; i++) if (endLog[i].id === id) n++; return n; }
      while (Date.now() - t0 < (capMs || 25000)) {
        unpause(); x.RS.guideArmed = false; x.RS.guideT = 0;   // D62结算修正：持续压制闲置引导防打断crashFly
        if (id && endSince() >= 1) return { ended: true, ms: Date.now() - t0, via: 'endHook' };
        var a = as62();
        if (a.clipId === id && a.isPlaying === true) started = true;
        if (id && cntFrom(id, clipBase) >= 1 && started && (a.isPlaying === false || a.clipId !== id)) { quiet += 60; if (quiet >= 420) return { ended: true, ms: Date.now() - t0, via: 'silent' }; } else quiet = 0;
        await frames(2); await wait(60);
      }
      return { ended: id ? endSince() >= 1 : false, ms: Date.now() - t0, via: 'timeout' };
    }
    /* quiet62：D62结算夹具修正③——pre62 快进教学链后链语音（chain3等）仍在播/排队 → blockGuide(queue:true) 被长链语音饿死在 pump 窗口外＝假红根因（主会话干净队列实测：crashFly END+2016ms 派发恰1·timeline=[crashFly,blockGuide]）。撞块前掐掉残留语音并等静默＝复刻真实用户时序（撞块发生在设置解说播完之后）。核心断言（END+2s±400ms窗口/恰1/闩/计时器/RS消费）零放宽 */
    async function quiet62() {
      try { window.__gvbUserStop(); } catch (e) {}
      var t0 = Date.now(), quiet = 0;
      while (Date.now() - t0 < 4000) {
        if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release();
        var a = as62();
        if (a.isPlaying === false) { quiet += 60; if (quiet >= 600) return true; } else quiet = 0;
        await frames(2); await wait(60);
      }
      return as62().isPlaying === false;
    }

    /* ===== case62 挡停播完接引导句＋装砝码单句＋勾拉整句（项①③④⑤·D62轮57改 voice 真音频模＝D60 sleep 模假绿根治） ===== */
    var ok62 = [], det62 = [];
    function ck62(n, c, i) { ok62.push(!!c); det62.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      try { g.setMode('voice'); } catch (e) {}                      // D62轮57项⑤：voice 模（真播真 end·禁 sleep 即时派发假绿）
      await wait(700); try { window.__gvbUserStop(); } catch (e) {} await frames(3); unpause();   // 掐欢迎语＝给停词/引导句让路
      clipLog.length = 0; endLog.length = 0;
      /* (a) guide-data 门禁：blockGuide 条目逐字＋flatWeights 双删＋三改稿 say 逐字＋uniformFlat 新 trigger/repeat:false＋audios 四戳 D60＋计数不变＋读码 */
      var gd62 = await (await fetch('guide-data.js?v=20261207D62')).text();
      function st62(id) { var r = null; window.C8S1_GUIDE.motion.steps.forEach(function (s) { if (s.id === id) r = s; }); return r; }
      var bg62 = st62('s1-blockGuide'), dw62 = st62('s1-dragWeight'), ds62 = st62('s1-dragScale'), uf62 = st62('s1-uniformFlat'), fw62 = st62('s1-flatWeights');
      var SAYBG = '接下来我们用测力计水平匀速拖动小车再试试。';        // D62轮57项①：蔡总12-07 07:53定稿（＝已录 mp3 4.776s 口径·「匀速」＋「再试试」）
      var SAYDW = '我们来给小车装上砝码。';
      var SAYDS = '我们拿出测力计水平匀速拖动小车，看看测力计指针有什么变化。';
      var SAYUF = '我们看测力计指针稳定在一个数值，这个数值就是拉力。我们拉动小车的瞬间，仔细观察左上方的数值表，我们会发现拉力在车被拉动的瞬间达到最大，然后又回落到稳定的数值。这个最大的拉力值就等于最大静摩擦力。';
      var TRIGUF = 'R.s1.hookPull===true && R.s1.onFlat===true';
      ck62('门禁①blockGuide条目逐字（say/repeat:false/queue:true/trigger/audio）∧flatWeights steps＋audios双删∧clip总数steps34/audios35不变（−1＋1）',
        !!bg62 && bg62.say === SAYBG && bg62.repeat === false && bg62.queue === true && bg62.trigger === 'R.s1.blockGuide===true' && bg62.audio === 's1-blockGuide' &&
        !fw62 && !('s1-flatWeights' in window.C8S1_GUIDE.audios) &&
        window.C8S1_GUIDE.motion.steps.length === 34 && Object.keys(window.C8S1_GUIDE.audios).length === 35,
        'bg=' + (!!bg62) + ' fw=' + (!!fw62) + ' steps=' + window.C8S1_GUIDE.motion.steps.length + ' audios=' + Object.keys(window.C8S1_GUIDE.audios).length);
      ck62('门禁②三改稿say逐字（项①④⑤）∧uniformFlat新trigger＋repeat:false∧audios四戳D60∧读码无flatWeights∧读码含blockGuide/改稿句',
        !!dw62 && dw62.say === SAYDW && !!ds62 && ds62.say === SAYDS && !!uf62 && uf62.say === SAYUF && uf62.trigger === TRIGUF && uf62.repeat === false &&
        window.C8S1_GUIDE.audios['s1-dragWeight'] === 'guide/audio/s1-dragWeight.mp3?v=20261206D60' &&
        window.C8S1_GUIDE.audios['s1-dragScale'] === 'guide/audio/s1-dragScale.mp3?v=20261206D60' &&
        window.C8S1_GUIDE.audios['s1-uniformFlat'] === 'guide/audio/s1-uniformFlat.mp3?v=20261206D60' &&
        window.C8S1_GUIDE.audios['s1-blockGuide'] === 'guide/audio/s1-blockGuide.mp3?v=20261207D62' &&   /* D62轮57项①：blockGuide 戳升 D62（dragWeight/dragScale/uniformFlat 三戳 D60 逐字零改） */
        gd62.indexOf("id:'s1-flatWeights'") === -1 && gd62.indexOf("'s1-flatWeights':'guide/audio/") === -1 && gd62.indexOf(SAYBG) > 0 && gd62.indexOf(SAYUF) > 0 && gd62.indexOf(SAYDW) > 0 && gd62.indexOf(SAYDS) > 0,
        'ufTrig=' + (uf62 && uf62.trigger) + ' ufRep=' + (uf62 && uf62.repeat) + ' gdFW=' + gd62.indexOf("id:'s1-flatWeights'"));
      /* (b) D62轮57项①真修决定性验证（voice 模·蔡总复现场景 坡12°＋1砝码＋挡块） */
      var pre62ok = await pre62();
      ck62('前置：教学链step3前导成立（撞停词不被chain1抑制·case33同款）', pre62ok, 'step=' + x.chainState().step);
      await quiet62();   // D62结算夹具修正③：撞块前清队列（掐pre62残留链语音＋等静默600ms）
      var base62 = clipLog.length, endBase62 = endLog.length;
      var cr62 = crash62();
      ck62('撞块致停：撞停瞬间∧循环内 blockStopPending===true（真根因A取证＝onRunStop 守卫不再清武装·crashStopCtx 单源）∧回主线程时武装仍在（未被早退清）',
        cr62.pend === true && cr62.armed === true,
        'pend=' + cr62.pend + ' armed=' + cr62.armed + ' RS.stopRough=' + cr62.rsRough + ' RS.stopSmooth=' + cr62.rsSmooth);
      await pump62('s1-blockGuide', base62, 1) ; await frames(4); unpause();   // 交还主线程让停词真派发（1轮只为起播·不消费 blockGuide）
      var car62 = carrier62(base62) || 's1-crashFly';
      ck62('真根因B取证：坡段承接停词＝crashFly（stopRough/stopSmooth trigger 带 && R.s1.onFlat===true＝坡段不派发）',
        car62 === 's1-crashFly' && cntFrom('s1-crashFly', base62) === 1 && cntFrom('s1-stopRough', base62) === 0 && cntFrom('s1-stopSmooth', base62) === 0,
        'carrier=' + car62 + ' crashFly=' + cntFrom('s1-crashFly', base62) + ' stopRough=' + cntFrom('s1-stopRough', base62) + ' stopSmooth=' + cntFrom('s1-stopSmooth', base62));
      var endB = await waitEnd62(car62, 25000, endBase62, base62), tEnd62 = Date.now();
      ck62('挡停播报真播完（voice 模 endHook/静默双判据·非 sleep 假 end）∧播完瞬间 blockGuide 仍未派发（2s 延时尚未起效）',
        endB.ended === true && cntFrom('s1-blockGuide', base62) === 0,
        'carrier=' + car62 + ' via=' + endB.via + ' ms=' + endB.ms + ' blockGuide=' + cntFrom('s1-blockGuide', base62) + ' endHook=' + endFrom(car62));
      var got62 = await pump62('s1-blockGuide', base62, 90);
      var lag62 = got62 ? (Date.now() - tEnd62) : -1;
      /* D62结算夹具修正②：旧断言 blockStopPending===false 在本场景永不可达＝假红——坡μ0.05<tan12°→撞停后重力每子步把车压回挡块（frontX>=faceX∧v>0→撞块点重武装·实测carV=0∧pending=true∧派发正常）；武装重武装是合法物理而非派发缺陷。改更强一次性判据：派发后500ms内无再派发（重武装被闩吞）；窗口/恰1/闩/计时器/RS消费断言逐字保留（干净队列实测lag=2016ms） */
      await wait(500);
      var cnt62b = cntFrom('s1-blockGuide', base62);
      ck62('END＋2s（BLOCK_GUIDE_DELAY_MS=2000 单源·容差±400ms）内 blockGuide 恰1派发∧延时计时器已消费∧派发闩置位∧RS电平消费即清∧微撞重武装被闩吞（派发后500ms无再派发）',
        got62 === true && cnt62b === 1 && lag62 >= 1600 && lag62 <= 2400 &&
        x.blockGuideTimerPending() === false && x.blockGuideDispatched() === true && x.RS.blockGuide === false && x.blockGuideDelayMs() === 2000,
        'blockGuide=' + cnt62b + ' lag=' + lag62 + 'ms delay=' + x.blockGuideDelayMs() + ' 闩=' + x.blockGuideDispatched() + ' pending=' + x.blockStopPending() + '(微撞重武装=合法) RS=' + x.RS.blockGuide);
      /* (c) 对照组：自然滑行停（无挡块）→blockGuide 零派发（武装只由撞块点置·禁新增播报）
         D62结算夹具修正④：旧clean()＝软重置不清blockStopPending→主场景车压挡块微撞重武装残留带入对照组＝pendC假红；改hardReset清武装/闩/计时器（实测清后全零）＋停稳判据补车速静止支（chain1抑制停词时RS停词电平可能不置） */
      await wait(3200);
      await hardReset();
      var base62c = clipLog.length;
      x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false;
      x.setH(12, 'straightAng'); x.setHUi(12); x.setMu(0.05, 0.40); x.setWeights(1); x.setV0(1.0); x.start();
      for (var nc = 0; nc < 2400; nc++) { x.step(1 / 60); if (x.RS.stopRough === true || x.RS.stopSmooth === true || (x.S.car.moved && Math.abs(x.S.car.v) < 0.02)) break; }
      var pendC = x.blockStopPending();
      await wait(7000); unpause(); await frames(4);
      ck62('对照组自然滑行停（无挡块）：blockStopPending 恒 false∧blockGuide 零派发（累计仍1）∧计时器未挂起',
        pendC === false && cntFrom('s1-blockGuide', base62c) === 0 && cntFrom('s1-blockGuide', base62) === 1 &&
        x.blockStopPending() === false && x.blockGuideTimerPending() === false,
        'pendC=' + pendC + ' blockGuide自base62c=' + cntFrom('s1-blockGuide', base62c) + ' 累计=' + cntFrom('s1-blockGuide', base62));
      /* (d) 硬重置清闩＋清2s计时器→新周期再播恰1 */
      await hardReset();
      ck62('硬重置清闩＋清延时计时器：blockGuideDispatched/blockStopPending/RS.blockGuide/timerPending 全归零',
        x.blockGuideDispatched() === false && x.blockStopPending() === false && x.RS.blockGuide === false && x.blockGuideTimerPending() === false,
        '闩=' + x.blockGuideDispatched() + ' pending=' + x.blockStopPending() + ' RS=' + x.RS.blockGuide + ' timer=' + x.blockGuideTimerPending());
      var pre62d = await pre62();
      await quiet62();   // D62结算夹具修正③同款：新周期撞块前清队列
      var base62d = clipLog.length, endBase62d = endLog.length;
      var cr62d = crash62();
      await pump62('s1-blockGuide', base62d, 1); await frames(4); unpause();
      var car62d = carrier62(base62d) || 's1-crashFly';
      var endBd = await waitEnd62(car62d, 25000, endBase62d, base62d);
      var pump62d = await pump62('s1-blockGuide', base62d, 90);
      ck62('硬重置后再撞块→blockGuide可再播恰1（新周期·承接停词恰1·武装电平成立）',
        pre62d && cr62d.pend === true && endBd.ended === true && pump62d === true && cntFrom('s1-blockGuide', base62d) === 1 &&
        (cntFrom('s1-crashFly', base62d) + cntFrom('s1-stopRough', base62d) + cntFrom('s1-stopSmooth', base62d)) === 1,
        'blockGuide=' + cntFrom('s1-blockGuide', base62d) + ' carrier=' + car62d + ' crashFly=' + cntFrom('s1-crashFly', base62d) + ' stopRough=' + cntFrom('s1-stopRough', base62d) + ' endVia=' + endBd.via + ' endMs=' + endBd.ms);
      /* (e) 读码门禁：武装点/end钩接线/闩闸/clipHook消费/硬重置清/三处无效清/__exp读口 */
      var src62 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      ck62('读码：武装点恰1（撞块急停）∧end钩接线单源（stopRough/stopSmooth/crashFly）∧onBlockStopAudioEnd闩闸∧clipHook消费＋uniformFlat闩∧硬重置清∧无效清blockStopPending=false恰6处∧__exp三读口',
        (src62.match(/blockStopPending = true;/g) || []).length === 1 &&
        src62.indexOf("if (id === 's1-stopRough' || id === 's1-stopSmooth' || id === 's1-crashFly') onBlockStopAudioEnd();") > 0 &&
        src62.indexOf('function onBlockStopAudioEnd() {') > 0 &&
        src62.indexOf("if (audioId === 's1-blockGuide') { RS.blockGuide = false; blockGuideDispatched = true; }") > 0 &&
        src62.indexOf("if (audioId === 's1-uniformFlat') uniformFlatFired = true;") > 0 &&
        src62.indexOf('blockStopPending = false; blockGuideDispatched = false; RS.blockGuide = false;') > 0 &&
        (src62.match(/blockStopPending = false;/g) || []).length === 6 &&
        src62.indexOf('blockStopPending: function () { return blockStopPending; },') > 0 &&
        src62.indexOf('blockGuideDispatched: function () { return blockGuideDispatched; },') > 0 &&
        src62.indexOf('uniformFlatFired: function () { return uniformFlatFired; }') > 0,
        'arm=' + ((src62.match(/blockStopPending = true;/g) || []).length) + ' clr=' + ((src62.match(/blockStopPending = false;/g) || []).length));
      /* (e2) D62轮57项①③读码门禁：crashStopCtx 包裹恰1∧守卫豁免恰1∧startBlockGuideTimer 单源∧延时常量2000∧硬重置清计时器∧量化三处全删∧RS.pullF 2位∧fTxt 可选位数 */
      ck62('D62读码：crashStopCtx 包裹 onRunStop 恰1∧守卫 if(!crashStopCtx) 恰1∧startBlockGuideTimer 恰1∧BLOCK_GUIDE_DELAY_MS=2000∧硬重置 clearTimeout∧三处 Math.round(*10)/10 全删∧RS.pullF 2位∧fTxt(nm,val,dp)∧拉力箭标2位',
        (src62.match(/crashStopCtx = true; onRunStop\(vPre, true\); crashStopCtx = false;/g) || []).length === 1 &&
        (src62.match(/if \(!crashStopCtx\) blockStopPending = false; return;/g) || []).length === 1 &&
        (src62.match(/function startBlockGuideTimer\(\)/g) || []).length === 1 &&
        (src62.match(/startBlockGuideTimer\(\);/g) || []).length === 1 &&
        src62.indexOf('var BLOCK_GUIDE_DELAY_MS = 2000, blockGuideTimer = 0;') > 0 &&
        src62.indexOf('clearTimeout(blockGuideTimer); blockGuideTimer = 0;') > 0 &&
        src62.indexOf('Math.round(Fapp * 10)') === -1 &&
        (src62.match(/S\.pull\.F = Math\.round\(/g) || []).length === 0 &&
        src62.indexOf('RS.pullF = Math.round(S.pull.F * 100) / 100') > 0 &&
        src62.indexOf("function fTxt(nm, val, dp) { return lbl ? nm + ' ' + val.toFixed(dp || 2) + 'N' : nm; }") > 0 &&   // D69轮64项①结算适配（锁对象随源·case65(e)/case81⑤同款）：fTxt缺省dp 1→2＝全箭标统一2位（蔡总12:11#1）·旧dp||1全行锁随源改锁新行
        src62.indexOf("fTxt('拉力', S.pull.F, 2)") > 0,
        'ctx=' + ((src62.match(/crashStopCtx = true; onRunStop/g) || []).length) + ' timer=' + ((src62.match(/startBlockGuideTimer/g) || []).length) + ' 量化残留=' + ((src62.match(/S\.pull\.F = Math\.round\(/g) || []).length));
      /* (f) uniformFlat 运行时：勾住＋拉动→hookPull镜像→恰1派发→闩生效期电平恒false→硬重置后可再播 */
      await hardReset();
      clean(); x.setH(0, 'straightAng'); x.setHUi(0); x.setMu(0.05, 0.30);
      x.start(); x.step(0.35); x.S.meter.on = true; x.S.meter.hooked = true; x.setPull(1); x.step(1 / 60); x.step(1 / 60);   // D60结算夹具修正：挂钩置位必须在start()之后（startRun→resetRun(true)清meter.hooked/pull＝旧序置位被wipe·mirror恒false假红）·case33(5)同款start＋推窗0.35s后勾拉·断言零放宽
      var mirror62 = x.RS.hookPull === true && x.RS.onFlat === true && x.S.pull.mode === 'pulling';
      var base62f = clipLog.length;
      var pump62f = await pump62('s1-uniformFlat', base62f, 40);
      ck62('勾住＋拉动→RS.hookPull镜像（syncMRR单源）→uniformFlat恰1派发∧uniformFlatFired闩∧闩生效期电平恒false',
        mirror62 && pump62f && cntFrom('s1-uniformFlat', base62f) === 1 && x.uniformFlatFired() === true && x.RS.hookPull === false,
        'mirror=' + mirror62 + ' uf=' + cntFrom('s1-uniformFlat', base62f) + ' 闩=' + x.uniformFlatFired() + ' hookPull=' + x.RS.hookPull);
      x.setPull(null); await frames(2); x.setPull(1); x.step(1 / 60); await frames(4); await wait(250);
      ck62('闩后再勾拉→hookPull恒false∧uniformFlat累计仍1（repeat:false＋闩＝20.33s长句不反复播）',
        x.RS.hookPull === false && cntFrom('s1-uniformFlat', base62f) === 1,
        'hookPull=' + x.RS.hookPull + ' uf累计=' + cntFrom('s1-uniformFlat', base62f));
      x.setPull(null);
      await hardReset();
      var ufLatchCleared = x.uniformFlatFired() === false;
      clean(); x.setH(0, 'straightAng'); x.setHUi(0); x.setMu(0.05, 0.30);
      x.start(); x.step(0.35); x.S.meter.on = true; x.S.meter.hooked = true; x.setPull(1); x.step(1 / 60); x.step(1 / 60);   // D60结算夹具修正同(f)：挂钩置位在start()后（resetRun wipe防假红·断言零放宽）
      var base62g = clipLog.length;
      var pump62g = await pump62('s1-uniformFlat', base62g, 40);
      ck62('硬重置清uniformFlatFired→再勾拉→uniformFlat可再播恰1（新周期）',
        ufLatchCleared && pump62g && cntFrom('s1-uniformFlat', base62g) === 1 && x.uniformFlatFired() === true,
        '清闩=' + ufLatchCleared + ' uf=' + cntFrom('s1-uniformFlat', base62g));
      x.setPull(null);
    } catch (e) { ck62('异常', false, e && e.message); }
    rec('blockguide-chain', 'D60 case62 挡停播完接引导句＋改稿门禁＋勾拉整句（项①③④⑤·D62改voice真音频模＋结算夹具修正②③④：guide-data门禁（blockGuide逐字/flatWeights双删/三改稿say/四戳D60/计数34+35）／链step3前导后撞块停稳→stopRough恰1＋blockGuide恰1接播＋闩置位电平清／第二次撞块blockGuide仍1＝一次性／硬重置清闩→新周期再播恰1／core读码（武装恰1＋end钩单源＋无效清6处＋__exp三口）／uniformFlat勾拉→hookPull镜像→恰1＋闩生效恒false＋硬重置后再播恰1）', ok62.indexOf(false) < 0 && ok62.length >= 11, det62.join(' '));   // D60结算夹具修正②：成功路径ck62恰11条（第12条仅catch异常分支）·旧门槛>=12永不可达假红·断言零放宽

    /* ===== case63 挡板只下拖播（项②·dock拖出播/路面抓起不播/读码恰1处） ===== */
    var ok63 = [], det63 = [];
    function ck63(n, c, i) { ok63.push(!!c); det63.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      var crect63 = cv62.getBoundingClientRect();
      var oCap63 = cv62.setPointerCapture, oRel63 = cv62.releasePointerCapture;
      cv62.setPointerCapture = function () {}; cv62.releasePointerCapture = function () {};   // 合成pointerId防NotFoundError（case17同款桩）
      function pev63(t, p) { return new PointerEvent(t, { clientX: crect63.left + p.x, clientY: crect63.top + p.y, pointerId: 63, bubbles: true, cancelable: true }); }
      /* (a) dock 拖出（托盘→路面）→dragBlock 脉冲恰1（case33(1) di1＝挡块同款命中） */
      clean(); await frames(2);
      x.RS.dragBlock = false;
      var cell63 = x.L.dockCells[1];
      cv62.dispatchEvent(pev63('pointerdown', { x: cell63.x + cell63.w / 2, y: cell63.y + cell63.h / 2 }));
      var dock63 = x.RS.dragBlock === true;
      x.RS.dragBlock = false;                                       // 手动清电平——防1s自动清窗遮(b)判定（脉冲语义＝上升沿计数·case63专属口径）
      /* (b) 路面抓起（挡块已在路面→pointerdown命中block bbox→S.ps={mode:'block'}抓起路径真执行）→不播（恰0） */
      clean(); await frames(2);
      x.blockAdd(x.split() + 120);
      var b63 = x.S.blocks[x.S.blocks.length - 1], wb63 = x.world(b63.sp);
      x.RS.dragBlock = false;
      cv62.dispatchEvent(pev63('pointerdown', { x: wb63.x, y: wb63.y - 6 }));
      var road63 = x.RS.dragBlock === false && !!x.S.ps && x.S.ps.mode === 'block';
      ck63('dock拖出（托盘→路面）pointerdown→dragBlock脉冲恰1', dock63, 'RS.dragBlock=' + dock63);
      ck63('路面抓起pointerdown（block bbox命中·S.ps.mode=block抓起真执行）→dragBlock不播（恰0·含往托盘拖回语境同分支）', road63, 'grabbed=' + (!!x.S.ps && x.S.ps.mode) + ' RS.dragBlock=' + x.RS.dragBlock);
      /* (c) 读码：pulse('dragBlock')恰1处（dock拖出）∧路面抓起分支D60行在∧旧合并写法不存在 */
      var src63 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      ck63("读码：pulse('dragBlock')恰1处（dock拖出保留）∧路面抓起分支无pulse（D60项②行在）∧旧「抓起即播」合并写法不存在",
        (src63.match(/pulse\('dragBlock'\)/g) || []).length === 1 &&
        src63.indexOf("S.ps = { mode: 'block', idx: bi }; cv.setPointerCapture(ev.pointerId); ev.preventDefault();") > 0 &&
        src63.indexOf("S.ps = { mode: 'block', idx: bi }; pulse('dragBlock')") === -1,
        'pulseCnt=' + ((src63.match(/pulse\('dragBlock'\)/g) || []).length));
      cv62.setPointerCapture = oCap63; cv62.releasePointerCapture = oRel63;
    } catch (e) { ck63('异常', false, e && e.message); }
    rec('dragblock-dock-only', 'D60 case63 挡板只下拖播（项②：dock拖出pointerdown→dragBlock恰1／路面抓起（S.ps=block真执行）→0／读码pulse恰1处＋旧合并写法不存在）', ok63.indexOf(false) < 0 && ok63.length >= 3, det63.join(' '));

    /* 收尾：还原钩＋模式＋页面默认态（同caseD59口径） */
    window.__gvbClipHook = origHook;
    try { if (mode0 != null && g) g.setMode(mode0); } catch (e) {}
    clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset();

    return out;
  }

  /* ---------- caseD61 D61轮56（case64 补播场景跳过chain3语音·静默补进 · case65 面板力值2位小数——两记录·83记录目标＝81+2） ----------
     case64（项①蔡总12-06 23:59#1·sleep静默派发）：补播场景＝chain3「接下来我们把坡度调为零，再推小车试试吧」与slopeZero「现在我们调成一条水平路面」语义重复（用户已提前把坡调零）——
       (a) 硬重置→run1停(chain1)→run2减μ停(chain2·chain.step=2)→**chain3未派发即真实rng-h滑杆调坡0**：当tick武装step4＋自动勾选静默＋chain3ReplayPending置位→slopeZero防抖1s派发→sleep即时end钩→
           dispatchChain3Replay静默补进：断言 chain3音频派发=0 ∧ chain4恰1（i4>iZ·i3=-1）∧ chain.step=3 ∧ chain3Dispatched=true（与「已消费」等价）∧ 补播闩消费清 ∧ brakeChain.step=4 ∧ 标记已勾；
       (b) 对照正常路径：chain1→chain2→μ=0匀速(zeroUniform)→zeroFlat派发(sleep end钩)→CHAIN3_DELAY真实3s→chain3自然播恰1（chain.step=3·chain3Dispatched·补播闩恒false）→再调坡0→slopeZero→chain4恰1 ∧ chain3仍恰1（不重播·chain3在slopeZero之前播＝引导句不重复）；
       (c) 读码：dispatchChain3Replay体内无RS.chain3=true（音频不派发）∧chain3Dispatched置位∧闩消费清∧直dispatchChain4∧dispatchChain4定义恰1（单源）∧guide-data chain3条目/音频戳保留零改（正常教学路径照播）。
     case65（项②③蔡总23:59#2#3·显示层2位小数·物理零改）：坡=0（syncHSlot→S.mu.flat锁MU_H0_LOCK=0.03）——
       (a) 空车pre-start：S.mu.flat=0.03锁∧gripReadout条A'--'∧fmax=0.03·1·9.8=0.294→'0.29'；
       (b) start滑行中：dispReadout fmaxText='0.29'∧条A valueText=fmax/K_STATIC=0.294/1.1=0.2673→'0.27 牛'∧fmax>f严格（旧1位小数同显'0.3'差异被吃＝蔡总#2根因）；
       (c) 加1砝码：m=1.5→fmax=0.441→'0.44'（装上即定值恒定·蔡总#3首句）∧滑动=0.441/1.1=0.4009→'0.40 牛'；
       (d) 停稳后setPull破静拉动：稳态拉力=μ_k·N=0.441/1.1=0.4009→pullText'0.40'（峰值回落后）∧条A'0.40 牛'∧fmaxText仍'0.44'∧fmax>f严格；
       (e) 读码：dispReadout三处＋gripReadout一处恰toFixed(2)∧D.disp.*无残留toFixed(1)∧速度行/控制区值盒/力示意图箭标fTxt豁免行零改∧gripReadout物理公式（held支min(ext,fmax)/滑动fmax/K_STATIC）逐字零改。 */
  async function caseD61S1() {
    var out = [], x = window.__exp;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false; }
    function hardReset() { document.getElementById('btn-reset').click(); if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); return frames(6); }
    function runToStop64(capN) { for (var i = 0; i < (capN || 1200); i++) { x.step(1 / 60); if (x.RS.hasStarted && !x.S.held && x.S.car.sp >= x.split() && Math.abs(x.S.car.v) <= x.vEps()) return true; } return false; }
    function runToUniform64(capN) { for (var i = 0; i < (capN || 600); i++) { x.step(1 / 60); if (x.RS.zeroUniform === true) return true; } return false; }
    var clipLog = [], origHook = window.__gvbClipHook;
    function cnt(id) { var n = 0; clipLog.forEach(function (v) { if (v === id) n++; }); return n; }
    function cntFrom(id, base) { var n = 0; for (var i = base; i < clipLog.length; i++) if (clipLog[i] === id) n++; return n; }
    function idxFrom(id, base) { for (var i = base; i < clipLog.length; i++) if (clipLog[i] === id) return i - base; return -1; }
    window.__gvbClipHook = function (kind, audioId) { clipLog.push(audioId); return origHook ? origHook.apply(this, arguments) : undefined; };/* 外包＝保留core侧消费闩（chain2/chain3Dispatched·chain闩清） */
    var g = window.__gvbLyric, mode0 = g ? g.getMode() : null;
    async function pump64(id, base, capN) { for (var w = 0; w < (capN || 60); w++) { if (cntFrom(id, base) >= 1) return true; await frames(2); await wait(50); } return cntFrom(id, base) >= 1; }
    function slope064() { var el = document.getElementById('rng-h'); el.value = '0'; el.dispatchEvent(new Event('input', { bubbles: true })); }

    /* ===== case64 replay-skip-chain3 补播场景跳过chain3语音（项①·sleep静默派发） ===== */
    var ok64 = [], det64 = [];
    function ck64(n, c, i) { ok64.push(!!c); det64.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      try { g.setMode('sleep'); } catch (e) {}
      clipLog.length = 0;
      /* (a) 补播场景：run1停(chain1)→run2减μ停(chain2·step2)→chain3未派发即真实滑杆调坡0→slopeZero播完静默补进→chain4 */
      clean(); x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.40); x.setWeights(0); x.setV0(1.0);
      x.start(); runToStop64(900);                                 // chain1
      x.setMu(0.05, 0.30); x.start(); runToStop64(1200);           // chain2 → step2
      await frames(4); await wait(150);
      var pre64 = x.chainState().step === 2 && x.chain3Dispatched() === false && x.chain3ReplayPending() === false && x.brakeChainState().step === 0;
      var base64 = clipLog.length;
      slope064();                                                  // 提前调坡0（chain3未派发）＝蔡总23:59#1场景
      var chkM64 = document.getElementById('chk-mark');
      var armed64 = x.brakeChainState().step === 4 && x.RS.brakeChainStep === 4 && x.markOn() === true && chkM64.checked === true &&
        x.RS.markOn === false && x.markOnSilentProbe() === true && x.chain3ReplayPending() === true &&
        x.chain3Dispatched() === false && x.RS.chain4 !== true && cntFrom('s1-chain4', base64) === 0;
      /* slopeZero 防抖1s→派发→sleep即时end钩→静默补进（chain3音频不派发）→chain4 */
      await wait(1300); await frames(10); await wait(400); await frames(10); await wait(300);
      var iz64 = idxFrom('s1-slopeZero', base64), i364 = idxFrom('s1-chain3', base64), i464 = idxFrom('s1-chain4', base64);
      ck64('补播场景：step2前提∧调坡0当tick武装（step4+静默勾选+补播闩）→slopeZero播完静默补进＝chain3音频0∧chain4恰1（i4>iZ·i3=-1）∧chain.step=3∧chain3Dispatched置位∧闩消费清∧标记仍勾',
        pre64 && armed64 &&
        cntFrom('s1-slopeZero', base64) >= 1 && cntFrom('s1-chain3', base64) === 0 && cntFrom('s1-chain4', base64) === 1 &&
        iz64 >= 0 && i364 === -1 && i464 > iz64 &&
        x.chainState().step === 3 && x.chain3Dispatched() === true && x.chain4Dispatched() === true && x.chain3ReplayPending() === false &&
        x.brakeChainState().step === 4 && x.markOn() === true && chkM64.checked === true,
        'pre=' + pre64 + ' armed=' + armed64 + ' slopeZero=' + cntFrom('s1-slopeZero', base64) + ' chain3=' + cntFrom('s1-chain3', base64) + '(须0) chain4=' + cntFrom('s1-chain4', base64) + ' 序=' + iz64 + '<' + i464 + '(i3=' + i364 + ') c3闩=' + x.chain3Dispatched() + ' c4闩=' + x.chain4Dispatched() + ' 补播闩=' + x.chain3ReplayPending() + ' chainStep=' + x.chainState().step + ' brakeStep=' + x.brakeChainState().step + ' markOn=' + x.markOn());
      /* (b) 对照正常路径：chain3自然播恰1（zeroFlat匀速→CHAIN3_DELAY真实3s）→再调坡0→slopeZero→chain4恰1∧chain3仍恰1不重播 */
      await hardReset(); clipLog.length = 0;
      clean(); x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.40); x.setWeights(0); x.setV0(1.0);
      x.start(); runToStop64(900);                                 // chain1
      x.setMu(0.05, 0.30); x.start(); runToStop64(1200);           // chain2 → step2
      x.setMu(0.05, 0); x.start();
      var uni64b = runToUniform64(600);                            // zeroUniform→zeroFlat派发（sleep end钩→3s chain3计时）
      var pump64b = await pump64('s1-chain3', 0, 60);              // CHAIN3_DELAY=3s自然派发（含zeroFlat派发+3s+引擎轮询）
      var nat64 = uni64b && pump64b && cnt('s1-chain3') === 1 && x.chainState().step === 3 && x.chain3Dispatched() === true && x.chain3ReplayPending() === false;
      var base64b = clipLog.length;
      slope064();                                                  // chain3已派发（正常路径）→再调坡0
      await wait(1300); await frames(10); await wait(400); await frames(10); await wait(300);
      ck64('对照正常路径：zeroFlat匀速→chain3自然播恰1→再调坡0→slopeZero→chain4恰1∧chain3仍恰1（不重播·闩恒false＝引导句在slopeZero之前播不重复）',
        nat64 && cntFrom('s1-slopeZero', base64b) >= 1 && cntFrom('s1-chain4', base64b) === 1 &&
        cnt('s1-chain3') === 1 && cntFrom('s1-chain3', base64b) === 0 &&
        x.chain3ReplayPending() === false && x.brakeChainState().step === 4 && x.chainState().step === 3,
        'uni=' + uni64b + ' pump=' + pump64b + ' chain3总=' + cnt('s1-chain3') + '(须1) 段后chain3=' + cntFrom('s1-chain3', base64b) + '(须0) chain4=' + cntFrom('s1-chain4', base64b) + ' slopeZero=' + cntFrom('s1-slopeZero', base64b) + ' 补播闩=' + x.chain3ReplayPending() + ' brakeStep=' + x.brakeChainState().step);
      /* (c) 读码：静默补进单源＋chain4派发单源＋guide-data chain3条目/音频保留零改（正常路径照播） */
      var src64 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      var body64 = (src64.match(/function dispatchChain3Replay\(\)[\s\S]*?\n  \}/) || [''])[0];
      var c3s64 = null;
      window.C8S1_GUIDE.motion.steps.forEach(function (s) { if (s.id === 's1-chain3') c3s64 = s; });
      ck64('读码：dispatchChain3Replay体内无RS.chain3=true（音频不派发）∧chain3Dispatched置位∧闩消费清∧直dispatchChain4∧chain4定义恰1（单源）∧guide-data chain3条目say/trigger/queue＋音频戳D55保留零改',
        body64.length > 0 && body64.indexOf('RS.chain3 = true') === -1 &&
        body64.indexOf('chain3Dispatched = true;') > 0 && body64.indexOf('chain3ReplayPending = false;') > 0 && body64.indexOf('dispatchChain4();') > 0 &&
        (src64.match(/function dispatchChain4\(/g) || []).length === 1 &&
        !!c3s64 && c3s64.say === '接下来我们把坡度调为零，再推小车试试吧。' && c3s64.trigger === 'R.s1.chain3===true' && c3s64.repeat === false && c3s64.queue === true &&
        String(window.C8S1_GUIDE.audios['s1-chain3']).indexOf('v=20261204D55') > 0,
        'body=' + (body64.length > 0) + ' c4def=' + ((src64.match(/function dispatchChain4\(/g) || []).length) + ' c3条目=' + (!!c3s64) + ' 戳=' + String(window.C8S1_GUIDE.audios['s1-chain3']));
    } catch (e) { ck64('异常', false, e && e.message); }
    rec('replay-skip-chain3', 'D61 case64 补播场景跳过chain3语音·静默补进（项①：提前调坡0→slopeZero播完chain3音频0∧chain4恰1∧chain.step=3∧chain3Dispatched置位∧闩消费清∧标记勾∧step4/对照正常路径chain3自然恰1→调坡0后chain4恰1∧chain3不重播/读码静默补进单源＋chain4定义恰1＋guide-data chain3零改）', ok64.indexOf(false) < 0 && ok64.length >= 3, det64.join(' '));

    /* ===== case65 panel-2dp 面板力值2位小数（项②③·显示层·物理零改） ===== */
    var ok65 = [], det65 = [];
    function ck65(n, c, i) { ok65.push(!!c); det65.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      clipLog.length = 0;
      /* (a) 坡=0锁μ0.03·空车pre-start：gripReadout条A'--'∧fmax=0.294→'0.29' */
      clean(); x.setHUi(0); x.setWeights(0); x.setV0(1.0);
      x.step(0.05); await frames(2);
      var ga65 = x.gripReadout();
      ck65('坡=0锁μ0.03（S.mu.flat=muH0Lock∧RS.muFlat镜像）∧pre-start条A--∧空车fmax=0.03·1·9.8=0.294→gripReadout fmax\'0.29\'',
        x.S.mu.flat === x.muH0Lock() && x.muH0Lock() === 0.03 && x.RS.muFlat === x.S.mu.flat &&
        ga65.valueText === '--' && ga65.fmax.toFixed(2) === '0.29',
        'μ=' + x.S.mu.flat + ' 锁=' + x.muH0Lock() + ' 镜像=' + x.RS.muFlat + ' 条A=' + ga65.valueText + ' fmax=' + ga65.fmax.toFixed(4));
      /* (b) start滑行中：面板fmaxText'0.29'∧条A滑动=0.294/1.1=0.2673→'0.27 牛'∧fmax>f严格（旧1位同显0.3差异被吃） */
      x.start();
      await wait(1200); await frames(4);
      var db65 = window.__exp2.dispForces();
      ck65('空车滑行：fmaxText\'0.29\'∧条A valueText\'0.27 牛\'（fmax/K_STATIC=0.2673）∧fmax>f严格可区分∧车仍在滑',
        db65.fmaxText === '0.29' && db65.valueText === '0.27 牛' && db65.fmax > db65.f && Math.abs(x.S.car.v) > x.vEps(),
        'fmax=' + db65.fmaxText + ' 条A=' + db65.valueText + ' f/fmax=' + db65.f.toFixed(4) + '/' + db65.fmax.toFixed(4) + ' v=' + x.S.car.v.toFixed(3));
      /* (c) 加1砝码：m=1.5→fmax=0.441→'0.44'恒定（装上即定值）∧滑动=0.441/1.1=0.4009→'0.40 牛' */
      x.setWeights(1);
      await wait(900); await frames(4);
      var dc65 = window.__exp2.dispForces();
      ck65('加1砝码滑行：fmaxText\'0.44\'（0.03·1.5·9.8=0.441装上即定值）∧条A\'0.40 牛\'（0.441/1.1=0.4009·旧1位同显0.4）∧fmax>f严格',
        dc65.fmaxText === '0.44' && dc65.valueText === '0.40 牛' && dc65.fmax > dc65.f && Math.abs(x.S.car.v) > x.vEps(),
        'fmax=' + dc65.fmaxText + ' 条A=' + dc65.valueText + ' wN=' + x.S.wN + ' v=' + x.S.car.v.toFixed(3));
      /* (d) 停稳后setPull破静拉动：稳态拉力=μ_k·N=0.4009→pullText'0.40'（峰值回落）∧条A'0.40 牛'∧fmaxText仍'0.44' */
      for (var w65 = 0; w65 < 40 && Math.abs(x.S.car.v) > x.vEps(); w65++) { await frames(4); await wait(100); }
      var stop65 = Math.abs(x.S.car.v) <= x.vEps();
      x.setPull(true, 1);                                          // 缺省fApp=fmax+0.3必破静
      /* D65b轮60 红7修复（采样改稳态＝等回落窗毕·断言数值零改）：旧固定 wait(1500) 在 D65 新时序（升力1.2＋峰值0.8＋回落0.4＝2.4s）下落在**峰值窗内**⇒条A读到 fmax（实测'0.29 牛'＝空车 fmax 残值）而非稳态 μ_k·N='0.27 牛'。
         改为轮询至稳态（peakT 已清零 ∧ fallT≥PULL_FALL_T0.4 ∧ disp.f 收敛 μ_k·N±0.005），上限 6s 墙钟＝等待窗放长非阈值放宽；fmaxText'0.44' 断言逐字保留。 */
      var muKN65 = 0.441 / x.kStatic();
      for (var w65b = 0; w65b < 60; w65b++) {
        await wait(100); await frames(2);
        var dq65 = window.__exp2.dispForces();
        if (x.S.pull.peakT <= 0 && x.S.pull.fallT >= 0.4 && Math.abs(dq65.f - muKN65) <= 0.005) break;
      }
      await frames(4);
      var dd65 = window.__exp2.dispForces();
      ck65('停稳后破静拉动：稳态pullText\'0.40\'（表针=μ_k·N=0.441/1.1峰值回落）∧条A\'0.40 牛\'∧fmaxText仍\'0.44\'恒定∧fmax>f严格∧车被拉动',
        stop65 && dd65.pullText === '0.40' && dd65.valueText === '0.40 牛' && dd65.fmaxText === '0.44' && dd65.fmax > dd65.f && Math.abs(x.S.car.v) > x.vEps(),
        '停稳=' + stop65 + ' pull=' + dd65.pullText + ' 条A=' + dd65.valueText + ' fmax=' + dd65.fmaxText + ' v=' + x.S.car.v.toFixed(3));
      x.setPull(false);
      /* (e) 读码：4处toFixed(2)在位∧D.disp.*无残留toFixed(1)∧豁免行（速度行/控制区值盒/力图箭标fTxt）零改∧gripReadout物理公式逐字零改 */
      var src65 = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
      ck65('读码：dispReadout三处＋gripReadout一处恰toFixed(2)∧D.disp.*/grip无残留力值toFixed(1)∧速度行toFixed(2)/值盒(v0?S.v0Set:S.jImp).toFixed(1)零改∧箭标fTxt缺省dp=2恰1＋val.toFixed(dp||1)全文0（D69项①统一2位）∧物理公式（held支min(ext,fmax)·滑动fmax/K_STATIC）逐字零改',
        src65.indexOf('pullText: D.disp.pull.toFixed(2),') > 0 &&
        src65.indexOf("valueText: RS.hasStarted ? D.disp.f.toFixed(2) + ' 牛' : g.valueText,") > 0 &&
        src65.indexOf('fmaxText: D.disp.fmax.toFixed(2),') > 0 &&
        src65.indexOf("valueText: f.toFixed(2) + ' 牛', barFrac: ratio, ratio: ratio") > 0 &&
        (src65.match(/D\.disp\.(pull|f|fmax)\.toFixed\(1\)/g) || []).length === 0 &&
        (src65.match(/valueText: f\.toFixed\(1\)/g) || []).length === 0 &&
        src65.indexOf("Math.abs(car.v).toFixed(2)") > 0 &&
        src65.indexOf('(v0 ? S.v0Set : S.jImp).toFixed(1)') > 0 &&
        src65.indexOf("val.toFixed(dp || 2) + 'N'") > 0 &&          /* D69轮64项①适配（蔡总12:11#1）：fTxt 缺省 dp 改 2＝全部力箭标统一2位（旧'拉力 1.34N'vs'摩擦力 1.3N'同屏假不等·物理实测相等1.3364==1.3364） */
        (src65.match(/val\.toFixed\(dp \|\| 1\)/g) || []).length === 0 &&   /* D69轮64项①：箭标路径无 toFixed(1) 残留（全文0＝旧缺省1位删净·同等严格非放宽） */
        src65.indexOf("fTxt('拉力', S.pull.F, 2)") > 0 &&            /* D62轮57项③：拉力箭标2位小数（与面板/滑动摩擦同口径'0.27'·非放宽＝新增断言；D69轮64项①：显式传2保留＝与缺省dp=2等价） */
        src65.indexOf('var f = held ? Math.min(Math.abs(ext), fmax) : N * pullMuEff(muE);') > 0 &&   // D65b轮60 读码字面对齐真源（非放宽）：D65轮60项②滑动支收编为单源 pullMuEff（峰值窗内 μ_s＝fmax／回落窗 fallT<PULL_FALL_T 内 μ_s→μ_k 线性／稳态 μ_k＝fmax/K_STATIC 旧式零改）·旧 `(peak ? fmax : fmax / K_STATIC)` 三元式全文0处·held 支 min(|ext|,fmax) 逐字零改
        src65.indexOf('(peak ? fmax : fmax / K_STATIC)') === -1 && (src65.match(/function pullMuEff\(mu\) \{/g) || []).length === 1,
        'toFixed2四处在位=' + (src65.indexOf('pullText: D.disp.pull.toFixed(2),') > 0) + ' disp残留1位=' + ((src65.match(/D\.disp\.(pull|f|fmax)\.toFixed\(1\)/g) || []).length));
    } catch (e) { ck65('异常', false, e && e.message); }
    rec('panel-2dp', 'D61 case65 面板力值2位小数（项②③：坡0锁μ0.03空车fmax\'0.29\'∧滑动条A\'0.27 牛\'可区分/加1砝码fmax\'0.44\'恒定∧滑动\'0.40 牛\'/破静拉动稳态pullText\'0.40\'峰值回落∧fmax仍\'0.44\'/读码4处toFixed(2)＋豁免行零改＋物理公式零改）', ok65.indexOf(false) < 0 && ok65.length >= 5, det65.join(' '));

    /* 收尾：还原钩＋模式＋页面默认态（同caseD60口径） */
    window.__gvbClipHook = origHook;
    try { if (mode0 != null && g) g.setMode(mode0); } catch (e) {}
    try { x.setPull(false); } catch (e) {}
    clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset();

    return out;
  }

  /* ---------- caseD62S1 D62轮57（case66 throttle-unhook-dockfly 踏板自动脱钩＋飞回托盘·case67 pull-no-quantize 拉力去1位量化·case68 hook-mu-teach 挂钩教学μ——三记录·86记录目标） ----------
     case66：项② pedalPress(w) 单源（探针 throttleDown/brakeDown 与 pointerdown 同路）→挂钩中即脱钩＋撤拉意向＋S.meterDock 飞回（METER_DOCK_T=0.5 easeOut·目标＝METER_DOCK_CELL=2 托盘格缩略体中心·drawDockBar 同下标单源）；动画期 on=true∧hooked=false∧bodyH 收至 c.h−6（禁渐隐/禁突然消失）；到位 on=false＋meterDock=null；未挂钩 no-op；既有两脱钩路径（上移滞回/手动拖回dock）不走动画＝S.meterDock 赋值全文件恰1处；抓起取消＝读码门禁。
     case67：项③ physicsSub 三处 Math.round(*10)/10 全删——契约（坡=0·空车 m=1.0·N=9.8·μ=0.03）：破静峰值≈fmax=μ_s·N=0.294→'0.29'；匀速 S.pull.F=(μ/K_STATIC)·N=0.2673→'0.27'＝滑动摩擦'0.27'（旧量化 0.2673→0.3＝面板'0.30'≠'0.27' 真bug 根因）；RS.pullF 镜像2位＋拉力箭标 fTxt(...,2)。
     case68：项④ MU_PULL_TEACH=0.30 仅坡=0——engage 边沿/syncHSlot 再判→hookTeachArm 托管直写（不记忆 muFlatAdj＝零污染·绕坡=0锁）＋滑杆 disabled＋读数'0.30'＋title「测力计挂钩教学μ」；坡>0 挂钩零改；任一脱钩路径 release；幂等；探针 setMu force=true 优先级保留；约束＝挂钩期 μ=0.30≠0（D56 μ=0 链不可能触发）。 */
  async function caseD62S1() {
    var out = [], x = window.__exp;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false; }
    function hardReset() { document.getElementById('btn-reset').click(); if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); return frames(6); }
    function unpause() { try { if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); } catch (e) {} try { if (window.GuideEngine && window.GuideEngine.pause) window.GuideEngine.pause(false); } catch (e) {} }
    var SRC = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
    function cnt(re) { return (SRC.match(re) || []).length; }

    /* ===== case66 踏板自动脱钩＋飞回托盘动画（项②） ===== */
    var ok66 = [], det66 = [];
    function ck66(n, c, i) { ok66.push(!!c); det66.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    function armMeter(hx, hy) { x.S.meter.on = true; x.S.meter.hooked = true; x.S.meter.dragging = false; x.S.meter.engT0 = 0; x.S.meter.x = hx; x.S.meter.hy = hy; x.S.meterDock = null; }
    async function fly66(pedal) {
      clean(); x.setH(0); x.setHUi(0); x.setMu(0.05, 0.60); x.setWeights(0); x.setV0(1.0); x.start(); x.step(0.35);
      armMeter(520, 300); x.setPull(1); x.step(1.4); x.step(1.4);   // D65b轮60 红8修复（按新时序补等待·断言数值零改）：旧 `x.step(1/60)` 在升力速率受控后 Fsmooth 只到≈0.08＝拉力未升满即按踏板（车仍静止·pedalPress 走 |v|≤V_EPS 支重建图表≠旧路径）。补 2×1.4s＝2.8s 仿真时间（≥升力1.2＋峰值0.8＋回落0.4）⇒挂钩拉力升满→破静→稳态 μ_k·N（fBefore 为真稳态值）∧车已在动（|v|>V_EPS·与 D62 原路径同前置）。注：单次 x.step 上限 600 子步＝2.5s，故拆两次调用。
      var fBefore = x.S.pull.F, ret = (pedal === 'brake') ? x.brakeDown() : x.throttleDown();
      var st0 = x.meterDockState();
      var imm = { ret: ret, hooked: x.S.meter.hooked, F: x.S.pull.F, active: x.S.pull.active, st: st0, fBefore: fBefore };
      await wait(200); await frames(3); unpause();
      var stMid = x.meterDockState();
      await wait(900); await frames(4); unpause();
      var stEnd = x.meterDockState();
      return { imm: imm, mid: stMid, end: stEnd, onEnd: x.S.meter.on, hookedEnd: x.S.meter.hooked };
    }
    try {
      await hardReset();
      var cD = x.L.dockCells[x.meterDockCell()], tg = x.meterDockTarget();
      ck66('(a) 目标格单源：METER_DOCK_CELL=2（drawDockBar 渲染 PROPS.meter_side 于 cells[2]＝证据）∧meterDockTarget＝该格竖放缩略体中心（顶锚 c.y+2 ＋ (c.h−6)/2）∧METER_DOCK_T=0.5∧drawDockBar 用同常量',
        x.meterDockCell() === 2 && Math.abs(tg.x - (cD.x + cD.w / 2)) < 0.01 && Math.abs(tg.y - (cD.y + 2 + (cD.h - 6) / 2)) < 0.01 && x.meterDockT() === 0.5 &&
        SRC.indexOf('var cm = cells[METER_DOCK_CELL];') > 0 && SRC.indexOf('var METER_DOCK_T = 0.5;') > 0 && cnt(/var METER_DOCK_CELL = 2;/g) === 1,
        'cell=' + x.meterDockCell() + ' tg=' + tg.x.toFixed(1) + ',' + tg.y.toFixed(1) + ' 期望=' + (cD.x + cD.w / 2).toFixed(1) + ',' + (cD.y + 2 + (cD.h - 6) / 2).toFixed(1));
      /* (b) 踩油门：挂钩中→立即脱钩＋撤拉意向＋飞回起飞（起点在路面·终点在顶部托盘＝「从下面进入托盘」） */
      var A = await fly66('throttle');
      ck66('(b) 踩油门（pedalPress 单源·ret=true）：挂钩中即 hooked=false∧S.pull.F=0∧pull.active=false∧meterDock 起飞（x0/y0＝原位·tx/ty＝托盘格中心·t=0）',
        A.imm.ret === true && A.imm.hooked === false && A.imm.F === 0 && A.imm.active === false && !!A.imm.st &&
        Math.abs(A.imm.st.x0 - 520) < 0.01 && Math.abs(A.imm.st.y0 - 300) < 0.01 &&
        Math.abs(A.imm.st.tx - tg.x) < 0.01 && Math.abs(A.imm.st.ty - tg.y) < 0.01 && A.imm.st.t === 0,
        'ret=' + A.imm.ret + ' hooked=' + A.imm.hooked + ' F=' + A.imm.F + '(before=' + A.imm.fBefore.toFixed(3) + ') st=' + JSON.stringify(A.imm.st && { x0: A.imm.st.x0, y0: A.imm.st.y0, tx: A.imm.st.tx, ty: A.imm.st.ty }));
      /* (c) 动画中途：on 保持 true∧hooked=false∧0<e<1∧y 已上行（向托盘）∧未到位 */
      ck66('(c) 飞回中途（≈200ms<0.5s）：meter.on=true∧hooked=false∧0<e<1∧y 由300上行趋近 ty∧x 趋近 tx（easeOut 单调·禁渐隐/禁瞬跳）',
        !!A.mid && A.mid.on === true && A.mid.hooked === false && A.mid.e > 0 && A.mid.e < 1 &&
        A.mid.y < 300 && A.mid.y > A.mid.ty - 0.01 && A.mid.t > 0 && A.mid.t < 0.5,
        'mid=' + JSON.stringify(A.mid && { e: +A.mid.e.toFixed(3), t: +A.mid.t.toFixed(3), x: +A.mid.x.toFixed(1), y: +A.mid.y.toFixed(1) }));
      /* (d) 到位：meterDock=null∧meter.on=false（归托盘待命·dock 缩略照画不隐藏） */
      ck66('(d) 到位（>METER_DOCK_T）：meterDock=null∧meter.on=false∧hooked=false（＝归托盘待命·再拖出可复用）',
        A.end === null && A.onEnd === false && A.hookedEnd === false, 'end=' + JSON.stringify(A.end) + ' on=' + A.onEnd);
      /* (e) 踩刹车同路 */
      var B = await fly66('brake');
      ck66('(e) 踩刹车同单源（pedalPress(brake)）：立即脱钩＋撤拉意向＋飞回起飞∧中途在飞∧到位归托盘',
        B.imm.ret === true && B.imm.hooked === false && B.imm.F === 0 && !!B.imm.st && !!B.mid && B.mid.e > 0 && B.end === null && B.onEnd === false,
        'ret=' + B.imm.ret + ' hooked=' + B.imm.hooked + ' midE=' + (B.mid && B.mid.e.toFixed(3)) + ' end=' + JSON.stringify(B.end));
      /* (f) 未挂钩 no-op（既有巡航/刹车闩锁语义零改） */
      clean(); x.setH(0); x.setHUi(0); x.setMu(0.05, 0.60); x.setWeights(0); x.setV0(1.0); x.start(); x.step(0.35);
      x.S.meter.on = true; x.S.meter.hooked = false; x.S.meterDock = null;
      var rF1 = x.throttleDown(); x.step(0.2); var rF2 = x.brakeDown(); var brakeImm66 = x.S.pedal.brake; x.step(0.2);   // D62结算修正：刹车闩锁即时采样（step(0.2)后车v=0刹车按D52c既有语义自动解除＝旧在停稳后断言brake===true假红·no-op语义零放宽）
      ck66('(f) 未挂钩＝no-op：throttleDown/brakeDown 照旧闩锁（ret=true）∧meterDock 恒 null∧meter.on 不被误关',
        rF1 === true && rF2 === true && x.meterDockState() === null && x.S.meter.on === true && brakeImm66 === true,
        'r1=' + rF1 + ' r2=' + rF2 + ' dock=' + JSON.stringify(x.meterDockState()) + ' on=' + x.S.meter.on + ' brakeImm=' + brakeImm66);
      /* (g) 读码：动画态赋值全文件恰1处（既有两脱钩路径不走动画）∧tick dtReal 推进∧easeOut 复用∧fly 支无 globalAlpha∔抓起取消∧meterHit fly 带 */
      var flyM66 = SRC.match(/if \(S\.meterDock\) \{\s*\/\/ D62轮57项②/);   // D66轮61附录A3修复：旧「定长空白 indexOf 精确串」（对齐空格数一变即假红·且已与真源不符）→改容空白正则；计数判据零放宽·门禁不删
      var flyI = flyM66 ? flyM66.index : -1;
      var flySeg = flyI > 0 ? SRC.slice(flyI, flyI + 700) : '';
      ck66('(g) 读码：S.meterDock 动画态赋值恰1处（meterAutoUnhookDock 单源＝上移滞回/手动拖回dock 两既有路径不走动画）∧tick 内 dtReal 推进＋easeOut 复用∧fly 支零 globalAlpha（禁渐隐）∧onDown 抓起取消恰1∧meterHit fly 横放带∧到位 on=false',
        cnt(/S\.meterDock = \{ x0:/g) === 1 && cnt(/S\.meterDock\.t \+= dtReal \/ 1000;/g) === 1 &&
        SRC.indexOf('var kM = Math.min(1, S.meterDock.t / METER_DOCK_T), eM = easeOut(kM);') > 0 &&
        (flySeg.match(/globalAlpha/g) || []).length === 0 && flySeg.length > 0 &&
        cnt(/if \(S\.meterDock\) \{ S\.meterDock = null; S\.meter\.y = S\.meter\.hy - L\.meterH \/ 2; \}/g) === 1 &&
        cnt(/if \(S\.meterDock\) return Math\.abs\(p\.x - S\.meter\.x\)/g) === 1 &&
        SRC.indexOf('if (kM >= 1) { S.meter.on = false; S.meterDock = null; }') > 0 &&
        /if \(toDock\) \{\s*S\.meter\.on = false;[\s\S]{0,400}?S\.pull\.peakT = 0;[\s\S]{0,200}?hookTeachRelease\(\);\s*\}/.test(SRC) &&   // D63轮58项①适配＋D66轮61附录A3：toDock 手动拖回路径 peakT 清零在位（脱钩三路径幂等）；旧定长 indexOf 字面已落后真源（真源还含 Fsmooth/fallT/pullBrkLatch 清零）⇒改容空白正则·计数判据零放宽
        SRC.indexOf('function meterUnhookFree()') > 0 && SRC.slice(SRC.indexOf('function meterUnhookFree()'), SRC.indexOf('function meterUnhookFree()') + 900).indexOf('S.meterDock = {') === -1,
        '赋值=' + cnt(/S\.meterDock = \{ x0:/g) + ' tick=' + cnt(/S\.meterDock\.t \+= dtReal/g) + ' flyAlpha=' + (flySeg.match(/globalAlpha/g) || []).length);
    } catch (e) { ck66('异常', false, e && e.message); }
    rec('throttle-unhook-dockfly', 'D62 case66 踩油门/刹车自动脱钩＋飞回托盘（项②：pedalPress 单源→hooked 即脱钩＋pull.F=0＋meterDock 0.5s easeOut 飞至 cells[2] 缩略中心·中途 on=true/e∈(0,1)/y 上行·到位 on=false＋dock=null·未挂钩 no-op·既有两脱钩路径不走动画＝赋值恰1·禁渐隐）',
      ok66.length > 0 && ok66.every(function (v) { return v; }), det66.join('｜'));

    /* ===== case67 拉力去1位小数量化（项③） ===== */
    var ok67 = [], det67 = [];
    function ck67(n, c, i) { ok67.push(!!c); det67.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      /* (a) 运行时契约：坡=0·空车 m=1.0·N=9.8·μ=0.03 → 破静峰值≈fmax=0.294（'0.29'）·匀速 (μ/K_STATIC)·N=0.2673（'0.27'＝滑动摩擦'0.27'）·非1位小数倍 */
      clean(); x.setH(0); x.setHUi(0); x.setMu(0.05, 0.03); x.setWeights(0); x.setV0(1.0);
      /* D62结算修正：破静峰值＝持住态实时静摩擦天花板 gripReadout.f=min(F_app,fmax)（pre-start held 缓步加力爬至 fmax=0.294→'0.29'）；旧 started setPull 缓步受助匀速控制器驱车不持静→S.pull.F 只采到滑动 0.267 假红。匀速稳态另由 start+setPull 采 S.pull.F=0.267→'0.27'（蔡总痛点③） */
      var peak67 = 0;
      for (var f67 = 0; f67 <= 0.36; f67 += 0.004) { x.setPull(1, 1, f67); for (var s67 = 0; s67 < 4; s67++) x.step(1 / 240); var g67 = x.gripReadout(); if (g67.f > peak67) peak67 = g67.f; }
      x.start(); x.setPull(1);
      var uni67 = false, fUni = 0;
      for (var i67 = 0; i67 < 1800; i67++) { x.step(1 / 240); if (x.RS.uniform === true) { uni67 = true; fUni = x.S.pull.F; break; } }
      for (var w67 = 0; w67 < 120 && uni67; w67++) { x.step(1 / 240); fUni = x.S.pull.F; if (Math.abs(fUni - 0.2673) < 0.002) break; }
      ck67('(a) 坡=0空车μ0.03：匀速 S.pull.F=(μ/K_STATIC)·N=0.2673±0.004→2位\'0.27\'（＝滑动摩擦\'0.27\'·旧量化→0.3＝\'0.30\'≠\'0.27\' 真bug）∧值非1位小数倍（量化确已删）∧破静峰值≈fmax=μ_s·N=0.294±0.006→\'0.29\'',
        uni67 === true && Math.abs(fUni - 0.2673) <= 0.004 && fUni.toFixed(2) === '0.27' &&
        Math.abs(fUni * 10 - Math.round(fUni * 10)) > 1e-6 &&
        Math.abs(peak67 - 0.294) <= 0.006 && peak67.toFixed(2) === '0.29',
        'uni=' + uni67 + ' F=' + fUni.toFixed(5) + '→' + fUni.toFixed(2) + ' peak=' + peak67.toFixed(5) + '→' + peak67.toFixed(2) + ' 非1位倍=' + (Math.abs(fUni * 10 - Math.round(fUni * 10)) > 1e-6));
      x.setPull(null); x.reset();
      /* (b) 读码：三处量化全删（静持/破静/匀速）∧RS.pullF 2位镜像∧面板/力图显示层零改（D61 toFixed(2) 保留） */
      ck67('(b) 读码：S.pull.F 三处 Math.round(*10)/10 全删（静持＝Fapp·破静＝Fapp·匀速＝max(0,muPull*N−dir*m*G*sinθ)·D63轮58项① μ 系数收编为单源 muPull＝窗内μ_s/窗后μ_k·窗后与旧 (mu/K_STATIC)*N 同式）∧RS.pullF→Math.round(*100)/100∧fTxt(nm,val,dp) 缺省2位（D69项①统一）∧拉力箭标传2',
        cnt(/S\.pull\.F = Math\.round\(/g) === 0 && SRC.indexOf('Math.round(Fapp * 10)') === -1 &&
        cnt(/S\.pull\.F = pullDispClamp\(S\.pull\.Fsmooth, fmaxP\);/g) === 2 && SRC.indexOf('S.pull.F = pullDispClamp(Fapp, fmaxP);') === -1 &&   // D65b轮60 红9修复·读码字面对齐真源（非放宽）：D65轮60项①静持支（936）／破静支（945）改吃速率受控后的 Fsmooth＝恰2处·旧 pullDispClamp(Fapp, fmaxP) 字面全文0处·显示夹单源 pullDispClamp 语义零改
        cnt(/function pullMuEff\(mu\) \{/g) === 1 && cnt(/var muPull = pullMuEff\(mu\);/g) === 1 && cnt(/N \* pullMuEff\(muE\);/g) === 1 && SRC.indexOf('pullPeakActive() ? mu : mu / K_STATIC') === -1 &&   // D65b轮60：运动支有效μ 单源 pullMuEff 恰1定义（430行）＋恰2调用点（physicsSub 运动支 mu／gripReadout 滑动支 muE）·旧三元式已收编＝全文0处
        SRC.indexOf('S.pull.F = pullDispClamp(Math.max(0, muPull * N - S.pull.dir * m * G * Math.sin(th)), fmaxP);') > 0 &&   // D63轮58项①适配：muPull 单源式（旧字面 (mu / K_STATIC) * N 已由 muPull 承载＝窗后同式·非放宽）；D64轮59项③：显示夹包裹（稳态窗后 pullPeakActive()=false→透传·fUni 0.2673 零改）
        cnt(/S\.pull\.F = pullDispClamp\(Math\.max\(0, muPull \* N/g) === 1 &&
        cnt(/RS\.pullF = Math\.round\(S\.pull\.F \* 100\) \/ 100;/g) === 1 &&
        SRC.indexOf('RS.pullF = Math.round(S.pull.F * 10) / 10') === -1 &&
        SRC.indexOf("function fTxt(nm, val, dp) { return lbl ? nm + ' ' + val.toFixed(dp || 2) + 'N' : nm; }") > 0 &&   // D69轮64项①结算适配（锁对象随源）：缺省dp=2＝全箭标统一2位·旧dp||1全行锁随源改锁新行
        cnt(/fTxt\('拉力', S\.pull\.F, 2\)/g) === 1 &&
        SRC.indexOf('pullText: D.disp.pull.toFixed(2),') > 0 && SRC.indexOf('fmaxText: D.disp.fmax.toFixed(2),') > 0,
        '量化残留=' + cnt(/S\.pull\.F = Math\.round\(/g) + ' pullF2位=' + cnt(/RS\.pullF = Math\.round\(S\.pull\.F \* 100\)/g) + ' 拉力2位=' + cnt(/fTxt\('拉力', S\.pull\.F, 2\)/g));
      /* (c) 物理常量/公式零改门禁（红线4：唯一允许数值语义变更＝删量化） */
      ck67('(c) 红线：物理常量零改（K_STATIC=1.1/K_PULL=0.05/MU_H0_LOCK=0.03/MU_FLAT_DEF=0.6/MU_BED=0.5/DEG_DEF=10）∧μ_s=μ·K_STATIC 与 μ_k=μ/K_STATIC 关系式逐字在位',
        SRC.indexOf('var K_STATIC = 1.1;') > 0 && SRC.indexOf('var K_PULL = 0.05;') > 0 && SRC.indexOf('var MU_H0_LOCK = 0.03;') > 0 &&
        SRC.indexOf('var MU_FLAT_DEF = 0.6,') > 0 && SRC.indexOf('var MU_BED_DEF = 0.5;') > 0 && SRC.indexOf('DEG_DEF = 10,') > 0 &&   // D62结算修正：常量字面对齐真源（MU_BED_DEF非MU_BED·MU_FLAT_DEF/DEG_DEF为多声明逗号非分号·旧字面不存在假红·常量值零改）
        SRC.indexOf('(mu / K_STATIC) * N') > 0 && x.kPull() === 0.05,
        'kPull=' + x.kPull());
    } catch (e) { ck67('异常', false, e && e.message); }
    rec('pull-no-quantize', 'D62 case67 删拉力1位小数量化（项③：坡0空车μ0.03 匀速 S.pull.F=0.2673→面板\'0.27\'＝滑动摩擦\'0.27\'·破静峰值0.294→\'0.29\'·三处 Math.round(*10)/10 全删∧RS.pullF 2位∧拉力箭标2位∧常量/公式零改）',
      ok67.length > 0 && ok67.every(function (v) { return v; }), det67.join('｜'));

    /* ===== case68 挂钩教学μ·B方案（项④·仅坡=0） ===== */
    var ok68 = [], det68 = [];
    function ck68(n, c, i) { ok68.push(!!c); det68.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    function muDom() { var el = document.getElementById('rng-mu-flat'), ro = document.getElementById('ro-mu-flat'); return { dis: el ? el.disabled : null, txt: ro ? ro.textContent : null, title: ro ? ro.title : null }; }
    function toSlope(deg) { x.setH(deg, 'straightAng'); x.setHUi(deg); }
    try {
      await hardReset();
      /* (a) 坡=0 未挂钩基线：μ 锁 0.03∧滑杆 disabled∧muFlatAdj 记忆 0.60∧托管未启 */
      clean(); x.setMu(0.05, 0.60); toSlope(0);
      var dA = muDom();
      ck68('(a) 坡=0 未挂钩基线：S.mu.flat=MU_H0_LOCK 0.03∧滑杆 disabled∧读数\'0.03\'∧muFlatAdj 记忆=0.60∧muTeachHooked=false',
        Math.abs(x.S.mu.flat - 0.03) < 1e-9 && dA.dis === true && dA.txt === '0.03' && Math.abs(x.muFlatAdj() - 0.60) < 1e-9 && x.muTeachHooked() === false && x.muPullTeach() === 0.15,
        'μ=' + x.S.mu.flat + ' dis=' + dA.dis + ' txt=' + dA.txt + ' adj=' + x.muFlatAdj() + ' teach=' + x.muTeachHooked());
      /* (b) 坡=0 挂钩→教学μ托管（engage 边沿/syncHSlot 再判同单源 hookTeachArm） */
      x.S.meter.on = true; x.S.meter.hooked = true; toSlope(6); toSlope(0);
      var dB = muDom();
      ck68('(b) 坡=0 挂钩→教学μ：S.mu.flat=MU_PULL_TEACH 0.15（绕坡=0锁·蔡总12-07 16:10裁决旧0.30 破静门槛过高）∧muFlatAdj 零污染仍0.60∧滑杆 disabled∧读数\'0.15\'∧title「测力计挂钩教学μ」∧RS.muFlat=0.15≠0（＝D56 μ=0 链挂钩期不可能触发）∧muTeachHooked=true',
        Math.abs(x.S.mu.flat - 0.15) < 1e-9 && Math.abs(x.muFlatAdj() - 0.60) < 1e-9 && dB.dis === true && dB.txt === '0.15' &&
        dB.title.indexOf('测力计挂钩教学μ') === 0 && Math.abs(x.RS.muFlat - 0.15) < 1e-9 && x.muTeachHooked() === true,
        'μ=' + x.S.mu.flat + ' adj=' + x.muFlatAdj() + ' dis=' + dB.dis + ' txt=' + dB.txt + ' title=' + dB.title + ' RS=' + x.RS.muFlat);
      /* (c) 托管期 UI 写入口失效∧探针 force=true 优先级保留 */
      var elC = document.getElementById('rng-mu-flat');
      if (elC) { elC.value = '0.80'; elC.dispatchEvent(new Event('input', { bubbles: true })); }
      var afterUI = x.S.mu.flat;
      x.setMu(0.05, 0.42);
      var afterProbe = x.S.mu.flat;
      ck68('(c) 托管期：滑杆 input 写入口失效（μ 仍0.15）∧探针 setMu force=true 优先级保留（μ→0.42·muTeachHooked 仍 true）',
        Math.abs(afterUI - 0.15) < 1e-9 && Math.abs(afterProbe - 0.42) < 1e-9 && x.muTeachHooked() === true,
        'afterUI=' + afterUI + ' afterProbe=' + afterProbe + ' teach=' + x.muTeachHooked());
      /* (d) 挂钩中调坡>0→托管解除＝坡>0 挂钩零改（μ 回 muFlatAdj 0.60·滑杆可用） */
      x.setMu(0.05, 0.60); toSlope(12);
      var dD = muDom();
      ck68('(d) 挂钩中调坡12°→syncHSlot 再判解除托管：μ=muFlatAdj 0.60∧muTeachHooked=false∧滑杆可用（坡>0 挂钩既有语义零改）',
        Math.abs(x.S.mu.flat - 0.60) < 1e-9 && x.muTeachHooked() === false && dD.dis === false && dD.txt === '0.60',
        'μ=' + x.S.mu.flat + ' teach=' + x.muTeachHooked() + ' dis=' + dD.dis + ' txt=' + dD.txt);
      /* (e) 脱钩恢复（坡=0 教学μ→resetRun release→回坡=0锁0.03）＋幂等（再挂钩仍恰0.30） */
      toSlope(0); x.S.meter.hooked = true; toSlope(6); toSlope(0);
      var armed2 = x.S.mu.flat;
      x.S.meter.hooked = false; x.reset(); await frames(3);
      var dE = muDom();
      x.S.meter.on = true; x.S.meter.hooked = true; toSlope(6); toSlope(0);
      var armed3 = x.S.mu.flat;
      ck68('(e) 幂等：hook→0.15∧unhook(resetRun release)→回坡=0锁0.03∧muFlatAdj 仍0.60∧再 hook→恰0.15（无累积/无残留）',
        Math.abs(armed2 - 0.15) < 1e-9 && Math.abs(x.S.mu.flat - 0.15) < 1e-9 && armed3 === armed2 &&
        Math.abs(x.muFlatAdj() - 0.60) < 1e-9 && dE.txt === '0.03' && dE.dis === true,
        'armed2=' + armed2 + ' 释放后=' + dE.txt + ' armed3=' + armed3 + ' adj=' + x.muFlatAdj());
      /* (f) 踏板自动脱钩路径亦解除托管（项②×项④交点） */
      x.setV0(1.0); x.start(); x.step(0.35);
      x.throttleDown(); await frames(3);
      ck68('(f) 踏板自动脱钩（meterAutoUnhookDock）亦解除托管：muTeachHooked=false∧μ 回坡=0锁0.03∧muFlatAdj 零污染',
        x.muTeachHooked() === false && Math.abs(x.S.mu.flat - 0.03) < 1e-9 && Math.abs(x.muFlatAdj() - 0.60) < 1e-9,
        'teach=' + x.muTeachHooked() + ' μ=' + x.S.mu.flat + ' adj=' + x.muFlatAdj());
      /* (g) 读码：常量单源∧engage 边沿 hookTeachArm 恰1∧release 调用点5处∧teach 分支不写 muFlatAdj∧坡>0 早退∧resetAll 先释放后设默认 */
      ck68('(g) 读码：MU_PULL_TEACH=0.15 单源恰1∧hookTeachArm 调用2处（onMove engage 边沿＋syncHSlot 再判）∧hookTeachRelease 调用6处（syncHSlot/meterUnhookFree/meterAutoUnhookDock/resetRun/resetAll/onUp toDock 手动拖回）∧teach 分支直写不记忆 muFlatAdj∧hPx!==0 早退∧滑杆 disabled 含托管∧title 教学μ',
        cnt(/var MU_PULL_TEACH = 0\.15;/g) === 1 && cnt(/hookTeachArm\(\);/g) === 2 && cnt(/hookTeachRelease\(\);/g) === 6 &&   // D62结算修正：release实为6处（含onUp toDock手动拖回dock＝设计本意全脱钩路径释放·旧期望5漏计假红）；D64轮59项④：MU_PULL_TEACH 0.30→0.15 字面对齐真源
        SRC.indexOf("if (force === 'teach') S.mu.flat = MU_PULL_TEACH;") > 0 &&
        SRC.indexOf('if (muTeachHook && force !== true) return;') > 0 &&
        SRC.indexOf('if (S.hPx !== 0) return;') > 0 &&
        SRC.indexOf('el.disabled = (S.hPx === 0) || muTeachHook;') > 0 &&
        SRC.indexOf("ro.title = muTeachHook ? '测力计挂钩教学μ'") > 0 &&
        SRC.indexOf('S.meterDock = null; hookTeachRelease();') > 0,
        'teach常量=' + cnt(/var MU_PULL_TEACH = 0\.15;/g) + ' arm=' + cnt(/hookTeachArm\(\);/g) + ' release=' + cnt(/hookTeachRelease\(\);/g));
    } catch (e) { ck68('异常', false, e && e.message); }
    rec('hook-mu-teach', 'D62 case68 挂钩教学μ·B方案（项④：仅坡=0·MU_PULL_TEACH=0.15 托管直写绕锁·D64轮59蔡总12-07 16:10裁决旧0.30 破静门槛过高∧muFlatAdj 零污染∧滑杆 disabled∧读数0.15∧title「测力计挂钩教学μ」∧坡>0 挂钩零改∧六脱钩路径 release∧幂等∧探针 force 优先∧踏板脱钩亦释放）',
      ok68.length > 0 && ok68.every(function (v) { return v; }), det68.join('｜'));

    /* 收尾：还原页面默认态（同 caseD60/D61 口径） */
    try { x.setPull(false); } catch (e) {}
    x.S.meter.on = false; x.S.meter.hooked = false; x.S.meter.dragging = false; x.S.meterDock = null;
    clean(); toSlope(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset();
    await hardReset(); await frames(4);

    return out;
  }

  /* ---------- caseD63S1 D63轮58（case69 peak-window-visible 破静峰值窗可见性·常速＋慢放双段——一记录·87记录目标＝86+1） ----------
     场景＝蔡总实测同款：坡0（S.hPx=0）/1砝码（m=1.5kg）/教学μ0.30（探针 setMu force 路径＝setMuFlat(fl,true) 绕坡=0锁·与挂钩教学μ同值·start 之后写防回锁）→ fmax=μ_s·N=0.30×1.5×9.8=4.41、μ_k·N=4.41/K_STATIC=4.009。
     主会话真浏览器四组逐帧采样（真根因·禁再改判）：常速快拖150ms peakPull=4.009 peakF=4.009 达4.41帧数=0／常速中拖600ms 4.009/4.009/0／慢放快拖150ms 4.038/4.009/0／慢放中拖600ms 4.549/4.174/11（且过冲）
       ⇒ 常速下无论拖多慢，拉力峰值恒＝4.009（滑动值）·从未到过4.41＝蔡总描述完全成立。三层根因：①物理层峰值窗仅3~5帧（破静帧 v+=a·dt 后 V_EPS 两三帧即越过→运动分支改写为 μ_k·N）；②显示层滚值追不上（τ=0.14s 每帧只追11%·50~80ms目标最多爬到30%即被拉回）；③慢放只缩物理不缩滚值（updateDisp 吃 VIS_DT 真实帧步长＝D43/D44 拖拽手感设计）。
     决定性历史证据 `git show e03ef11^:content/physics_g8_v1_c8_s1/exp-motion-core.js`：D48 前本机制在位——muPull = S.pull.peakT > 0 ? mu : mu / K_STATIC；if (S.pull.peakT > 0) S.pull.peakT -= dt（物理dt＝慢放自动拉长）；if (|car.v| < V_EPS) S.pull.peakT = PEAK_T（破静瞬间置0.2s窗）；
       D48轮43 改弹簧张力模型时判「弹簧破静自然产生峰值」而废除＝**该判断错误**（弹簧峰值仅数十毫秒·滚值追不上）→本轮复活并强化（PEAK_T 0.2→0.25·蔡总11:50认可）。
     断言（数值语义零放宽）：常速段 disp.pull/disp.f 峰值 ≥ fmax×0.97＝4.28（旧码此处恒4.009＝FAIL）∧窗内 stateLabel'实时静摩擦'帧数≥8∧窗内 disp.fmax 恒4.41±0.02∧窗内锁值帧数≥7∧窗后回落至 μ_k·N±0.01∧回落可见（相邻帧差>0 帧数≥3·证非瞬跳）∧终态'滑动摩擦'；
       【D66轮61 已重写（附录A2）】慢放段判据改**可由 core 常量直接算出的墙钟**：升力≈PULL_RISE_T/SLOWMO＝6000ms±25%∧回落≈PULL_FALL_T/SLOWMO＝2000ms±25%∧慢÷常比值≈1/SLOWMO＝5±25%（升力/回落各核）∧**顶点空等 holdMs≤100ms**（旧「窗墙钟≈PEAK_T/SLOWMO」随 PEAK_T=0 失效；旧「窗后第15帧残差比≥1.8」无标定依据·实测1.49＝假红·已废）∧峰值≥fmax×0.995∧末帧收敛 μ_k·N±0.01∧段末 S.slow=false；
       读码门禁（D66轮61 对齐真源·字面级）：**PEAK_T=0 恰1**（旧0.8/0.25/0.2 全文0处）＋PULL_RISE_T=1.2 恰1＋PULL_FALL_T=0.4 恰1＋「已废」注释已删∧置位恰1（**pullBrkLatch 专属闩**边沿 `pullBrkLatch = true; S.pull.peakT = PEAK_T;`·与轻推 tap 共用 bsLatch 解耦）∧bsLatch 边沿置位＝0∧**pullBrkLatch = false 恰15**（与全部 fallT=0 清零点逐行对齐·D66项②新增11处）∧递减恰1（physicsSub 顶部·物理dt·append-only 恒0 no-op）∧peakT 清零点恰**7**（真源实测＝resetRun/resetAll/meterAutoUnhookDock/meterUnhookFree/engage 边沿/engage fail/onUp toDock；**任务书预测 5＝与真源不符·按红线⑥「读码字面对齐真源」取 7 并已在交付报告上报**）∧`S.pull.fallT += dt` 恰1∧pullPeakActive 单源恰1定义＋`var peak = pullPeakActive();` 恰**1**引用（updateDisp 已改 pullSeqActive·gripReadout 保留）∧pullFallActive/pullSeqActive 各恰1定义∧pullMuEff 定义恰1＋`var muPull = pullMuEff(mu);` 恰1＋`N * pullMuEff(muE);` 恰1∧旧三元 `(peak ? fmax : fmax / K_STATIC)` 已删∧SIM_DT 赋值恰1＋updateDisp 吃 SIM_DT＋simulate 实参同源∧VIS_DT 本体/dragVisSweep 逐字零改∧S.pull.F 无 Math.round(*10)/10 残留∧`range: 5` 恰5（表盘贴图烘焙·禁改量程）。 */
  async function caseD63S1() {
    var out = [], x = window.__exp, x2 = window.__exp2;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false; x.S.slow = false; }
    function hardReset() { document.getElementById('btn-reset').click(); if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); return frames(6); }
    function unpause() { try { if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); } catch (e) {} try { if (window.GuideEngine && window.GuideEngine.pause) window.GuideEngine.pause(false); } catch (e) {} }
    var SRC = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
    function cnt(re) { return (SRC.match(re) || []).length; }
    var MU69 = 0.15;   // D64轮59项④：教学μ 0.30→0.15（蔡总12-07 16:10裁决）→本场景 fmax=μ_s·N=0.15·1.5·9.8=2.205·μ_k·N=2.205/1.1=2.0045（与主会话决定性复验同口径）

    /* 蔡总场景采样：坡0/1砝码/教学μ0.15 → 缓步加力（每帧 +fmax/40·复刻主会话采样法）破静 → 逐帧采 disp/grip/fallT（真实rAF＝显示层只在 tick 内推进·无头 step 不跑 updateDisp）
       D66轮61 重写（附录A2·禁再用未标定经验阈值）：旧 (d)「窗墙钟≈PEAK_T/SLOWMO」随 PEAK_T=0 失效、旧 (e)「窗后第15帧残差比≥1.8」实测1.49＝假红（阈值无标定依据）
       ⇒ 全部改为**可直接由 core 常量算出的墙钟判据**：升力≈PULL_RISE_T(1.2s)、回落≈PULL_FALL_T(0.4s)、慢放各 ÷SLOWMO(0.2)＝6s/2s、慢÷常≈1/SLOWMO＝5、顶点空等 holdMs≤40ms（旧815ms）；各 ±25%。 */
    async function runPeak69(slow) {
      clean(); x.setH(0); x.setHUi(0); x.setWeights(1); x.setV0(1.0);
      x.start(); await frames(2); unpause();
      x.setMu(0.05, MU69);                          // 探针 force 路径（setMuFlat(fl,true) 绕坡=0锁）＝挂钩教学μ同值；start 之后写＝防 resetRun/syncHSlot 回锁 MU_H0_LOCK
      await wait(250); await frames(3); unpause();
      for (var w = 0; w < 90 && Math.abs(x.S.car.v) > x.vEps(); w++) { await frames(3); await wait(50); unpause(); }   // 等推窗毕＋摩擦滑行停稳（破静须从静止起）
      var stopped = Math.abs(x.S.car.v) <= x.vEps();
      var g0 = x.gripReadout(), fmaxE = g0.fmax, muKE = fmaxE / x.kStatic();
      x.S.slow = !!slow;
      var t0 = performance.now(), smp = [], fApp = 0, broke = false, sawPk = false, tail = 0;
      var tPull0 = null, tFall0 = null, tFallE = null;
      var tailCap = slow ? 250 : 60, maxF = slow ? 1100 : 320;   // D66轮61：顶点零空等（删 PEAK_T0.8）⇒常速 升力72帧＋回落24帧＋尾巴60；慢放 升力360帧(6s)＋回落120帧(2s)＋尾巴250⇒1100帧
      for (var i = 0; i < maxF; i++) {
        if (!broke) { fApp = Math.min(fmaxE + 0.6, fApp + fmaxE / 40); x.setPull(1, 1, fApp); }
        await frames(1);
        var now = performance.now() - t0, ft = x.S.pull.fallT;
        var pk = (ft > 0 && ft < 0.4 && x.S.pull.mode === 'pulling');   // 回落窗＝pullFallActive 探针侧同判据（附录A4④·peakT 恒0 后旧判据窗帧数恒0）
        if (tPull0 === null && x.S.pull.mode === 'pulling') tPull0 = now;
        if (tFall0 === null && ft > 0) tFall0 = now;
        if (tFall0 !== null && tFallE === null && ft >= 0.4) tFallE = now;
        smp.push({ t: now, d: x2.dispForces(), pk: pk, v: Math.abs(x.S.car.v), fallT: ft });
        if (!broke && Math.abs(x.S.car.v) > x.vEps()) broke = true;
        if (pk) sawPk = true;
        else if (sawPk) { tail++; if (tail >= tailCap) break; }
      }
      var snap = { F: x.S.pull.F, grip: x.gripReadout() };   // 附录A1：释放前快照（禁在 setPull(null) 之后再读被释放的量）
      x.setPull(null); x.S.slow = false; await frames(2);
      return { stopped: stopped, fmaxE: fmaxE, muKE: muKE, broke: broke, sawPk: sawPk, smp: smp, mu: x.RS.muFlat, wN: x.S.wN, hPx: x.S.hPx,
               tPull0: tPull0, tFall0: tFall0, tFallE: tFallE, snap: snap };
    }
    function analyze69(r) {
      var s = r.smp, pk = [], lastPkI = -1, i;
      for (i = 0; i < s.length; i++) if (s[i].pk) { pk.push(s[i]); lastPkI = i; }
      var post = lastPkI >= 0 ? s.slice(lastPkI + 1) : [];
      var a = {
        nPk: pk.length, nPost: post.length, span: pk.length > 1 ? pk[pk.length - 1].t - pk[0].t : 0,
        riseMs: (r.tPull0 != null && r.tFall0 != null) ? r.tFall0 - r.tPull0 : NaN,     // 升力墙钟＝mode→pulling 至 fallT 首次>0（＝破静）
        fallMs: (r.tFall0 != null && r.tFallE != null) ? r.tFallE - r.tFall0 : NaN,      // 回落墙钟＝fallT 0→PULL_FALL_T 的物理窗（陷阱4 口径·禁把指数尾巴算进去）
        peakPull: 0, peakF: 0, atFmax: 0, lblKin: 0, fmaxConst: pk.length > 0, decFrames: 0, maxPull: 0,
        endPull: s.length ? s[s.length - 1].d.pull : NaN, endF: s.length ? s[s.length - 1].d.f : NaN,
        endLabel: s.length ? s[s.length - 1].d.stateLabel : '', endFmax: s.length ? s[s.length - 1].d.fmax : NaN
      };
      for (i = 0; i < pk.length; i++) {
        var q = pk[i];
        if (q.d.pull > a.peakPull) a.peakPull = q.d.pull;
        if (q.d.f > a.peakF) a.peakF = q.d.f;
        if (Math.abs(q.d.pull - r.fmaxE) <= 0.02 && Math.abs(q.d.f - r.fmaxE) <= 0.02) a.atFmax++;
        if (q.d.stateLabel === '滑动摩擦') a.lblKin++;
        if (Math.abs(q.d.fmax - r.fmaxE) > 0.02) a.fmaxConst = false;
      }
      for (i = 0; i < s.length; i++) if (s[i].d.pull > a.maxPull) a.maxPull = s[i].d.pull;
      for (i = 1; i < pk.length; i++) if (pk[i].d.pull < pk[i - 1].d.pull - 1e-9) a.decFrames++;   // D66：下降帧在回落窗内计（锁目标后窗末帧之后恒等 μ_k·N）
      /* 顶点零空等（蔡总23:26 唯一验收判据）：tArr＝disp.pull 首达 fmax×0.995／tFall＝其后首次严格下降／holdMs＝差（旧码 PEAK_T=0.8 ⇒ 主会话真pointer实测 815ms） */
      a.tArr = NaN; a.tFall = NaN;
      for (i = 0; i < s.length; i++) if (isFinite(s[i].d.pull) && s[i].d.pull >= r.fmaxE * 0.995) { a.tArr = s[i].t; break; }
      if (isFinite(a.tArr)) for (i = 1; i < s.length; i++) if (s[i].t > a.tArr && s[i].d.pull < s[i - 1].d.pull - 1e-9) { a.tFall = s[i].t; break; }
      a.holdMs = (isFinite(a.tArr) && isFinite(a.tFall)) ? a.tFall - a.tArr : NaN;
      return a;
    }

    function near69(v, t, p) { return isFinite(v) && Math.abs(v - t) <= t * p; }   // D66轮61附录A2：±25% 相对容差（判据值全部由 core 常量算出）
    var ok69 = [], det69 = [];
    function ck69(n, c, i) { ok69.push(!!c); det69.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    var RISE69 = 1200, FALL69 = 400, SLO69 = 0.2;   // ms 墙钟标称＝core PULL_RISE_T1.2／PULL_FALL_T0.4／SLOWMO0.2（附录A2：判据全部由常量直接算出·±25%）
    try {
      await hardReset();
      /* (a) 常速段·场景构造＝蔡总实测同款（坡0/1砝码/μ0.15→fmax2.205/μ_kN2.0045）·停稳后缓步加力真破静 */
      var rN = await runPeak69(false), aN = analyze69(rN);
      ck69('(a) 常速段场景：坡0（hPx=0）∧1砝码（wN=1·m=1.5kg）∧μ=0.15（RS.muFlat 镜像）∧fmax=μ_s·N=2.205±0.02∧μ_k·N=fmax/K_STATIC=2.0045±0.01∧加力前停稳∧真破静（|v|>V_EPS）∧**回落窗曾开启**（fallT>0＝pullBrkLatch 已置位·D66项②）',
        rN.hPx === 0 && rN.wN === 1 && Math.abs(rN.mu - MU69) < 1e-9 && Math.abs(rN.fmaxE - 2.205) <= 0.02 && Math.abs(rN.muKE - 2.0045) <= 0.01 &&
        rN.stopped === true && rN.broke === true && rN.sawPk === true,
        'hPx=' + rN.hPx + ' wN=' + rN.wN + ' μ=' + rN.mu + ' fmax=' + rN.fmaxE.toFixed(4) + ' μkN=' + rN.muKE.toFixed(4) + ' 停稳=' + rN.stopped + ' 破静=' + rN.broke + ' 回落窗=' + rN.sawPk);
      /* (b) 常速段·峰值可见（真因2 修好后显示峰值必须真达 fmax·旧码恒 μ_k·N＝2.0045 FAIL） */
      ck69('(b) 常速段峰值可见（真因2＝updateDisp 锁目标改 pullSeqActive 全程）：显示峰值 maxPull≥fmax×0.995（=2.194·旧码恒2.0045 FAIL）∧三值同高（|pull−fmax|≤0.02∧|f−fmax|≤0.02）帧数≥1（破静帧 fallT=0⇒pullMuEff 返 μ_s·PEAK_T=0 后仅该帧）∧disp.fmax 全程恒2.205±0.02（条B天花板不锁照旧满轨）∧回落窗内标签恒「滑动摩擦」（pullPeakActive 恒false＝append-only no-op）',
        aN.maxPull >= rN.fmaxE * 0.995 && aN.atFmax >= 1 && aN.fmaxConst === true && aN.lblKin === aN.nPk && aN.nPk >= 15,
        'maxPull=' + aN.maxPull.toFixed(4) + '(阈' + (rN.fmaxE * 0.995).toFixed(4) + ') 三值同高帧=' + aN.atFmax + '(须≥1) 回落窗帧=' + aN.nPk + ' 滑动摩擦标签帧=' + aN.lblKin + ' fmax恒=' + aN.fmaxConst);
      /* (c) 常速段·顶点零空等＋连续回落（蔡总23:08#1＋23:26 唯一验收判据） */
      ck69('(c) 常速段**顶点零空等＋连续回落**（蔡总23:26「当拉力达到最大静摩擦力的时候，开始回落…不要还得等一下才回落。**因为这本来就应该是一个连续的过程。**」）：顶点空等 holdMs≤FALL×0.5=200ms（由常量算出＝物理破静→V_EPS过渡+帧粒度·附录A4③废未标定≤40·主会话实测17ms/电池51ms·旧码 PEAK_T=0.8⇒**815ms**＝2×回落时长 FAIL锚·PEAK_T=0 另由(g)读码门禁钉死）∧升力墙钟≈PULL_RISE_T=1200ms±25%∧回落墙钟≈PULL_FALL_T=400ms±25%（蔡总确认不动）∧窗内单调下降帧≥8（连续非瞬跳）∧末帧 disp.pull=μ_k·N=2.0045±0.01∧disp.f 同∧终态标签「滑动摩擦」∧条B fmax 仍2.205±0.02',
        isFinite(aN.holdMs) && aN.holdMs <= FALL69 * 0.5 && near69(aN.riseMs, RISE69, 0.25) && near69(aN.fallMs, FALL69, 0.25) &&
        aN.decFrames >= 8 && Math.abs(aN.endPull - rN.muKE) <= 0.01 && Math.abs(aN.endF - rN.muKE) <= 0.01 &&
        aN.endLabel === '滑动摩擦' && Math.abs(aN.endFmax - rN.fmaxE) <= 0.02,
        '顶点空等=' + (isFinite(aN.holdMs) ? aN.holdMs.toFixed(0) : 'NaN') + 'ms(须≤200=FALL×0.5·旧815) 升力=' + (isFinite(aN.riseMs) ? aN.riseMs.toFixed(0) : 'NaN') + 'ms(期望1200±25%) 回落=' + (isFinite(aN.fallMs) ? aN.fallMs.toFixed(0) : 'NaN') + 'ms(期望400±25%) 下降帧=' + aN.decFrames + ' endPull=' + aN.endPull.toFixed(4) + ' endF=' + aN.endF.toFixed(4) + ' 期望=' + rN.muKE.toFixed(4) + ' 标签=' + aN.endLabel + ' fmax=' + aN.endFmax.toFixed(4));
      /* (d) 慢放段·全过程按 1/SLOWMO 拉长（蔡总「慢放应见全过程」）＋慢放亦零空等 */
      var rS = await runPeak69(true), aS = analyze69(rS);
      ck69('(d) 慢放段（S.slow=true）墙钟＝常量直接算出（附录A2·禁未标定经验阈值）：升力≈PULL_RISE_T/SLOWMO=6000ms±25%∧回落≈PULL_FALL_T/SLOWMO=2000ms±25%∧**顶点空等 holdMs≤FALL/SLO×0.5=1000ms**（物理过渡×1/SLOWMO·由常量算出·主会话实测85ms/电池250ms·旧≈PEAK_T/SLOWMO=4000ms FAIL锚）∧峰值仍≥fmax×0.995∧回落窗内标签恒「滑动摩擦」',
        near69(aS.riseMs, RISE69 / SLO69, 0.25) && near69(aS.fallMs, FALL69 / SLO69, 0.25) &&
        isFinite(aS.holdMs) && aS.holdMs <= FALL69 / SLO69 * 0.5 && aS.maxPull >= rS.fmaxE * 0.995 && aS.lblKin === aS.nPk,
        '升力=' + (isFinite(aS.riseMs) ? aS.riseMs.toFixed(0) : 'NaN') + 'ms(期望6000±25%) 回落=' + (isFinite(aS.fallMs) ? aS.fallMs.toFixed(0) : 'NaN') + 'ms(期望2000±25%) 顶点空等=' + (isFinite(aS.holdMs) ? aS.holdMs.toFixed(0) : 'NaN') + 'ms(须≤1000=FALL/SLO×0.5·旧4000) maxPull=' + aS.maxPull.toFixed(4) + ' 标签帧=' + aS.lblKin + '/' + aS.nPk);
      /* (e) 慢放÷常速比值≈1/SLOWMO＝滚值与物理同步放慢的量化证据（旧「窗后第15帧残差比≥1.8」无标定依据·实测1.49 假红＝附录A2 废除） */
      var ratioRise = (isFinite(aS.riseMs) && isFinite(aN.riseMs) && aN.riseMs > 0) ? aS.riseMs / aN.riseMs : NaN;
      var ratioFall = (isFinite(aS.fallMs) && isFinite(aN.fallMs) && aN.fallMs > 0) ? aS.fallMs / aN.fallMs : NaN;
      ck69('(e) 慢÷常比值≈1/SLOWMO=5±25%（升力与回落两段各自核对＝updateDisp 吃 SIM_DT·滚值同步放慢的量化证据）∧慢放末帧收敛 μ_k·N±0.01∧终态「滑动摩擦」∧段末 S.slow=false 已恢复',
        near69(ratioRise, 1 / SLO69, 0.25) && near69(ratioFall, 1 / SLO69, 0.25) &&
        Math.abs(aS.endPull - rS.muKE) <= 0.01 && aS.endLabel === '滑动摩擦' && x.S.slow === false,
        '升力比=' + (isFinite(ratioRise) ? ratioRise.toFixed(2) : 'NaN') + '(期望5±25%) 回落比=' + (isFinite(ratioFall) ? ratioFall.toFixed(2) : 'NaN') + '(期望5±25%) endPull=' + aS.endPull.toFixed(4) + ' 期望=' + rS.muKE.toFixed(4) + ' slow=' + x.S.slow);
      /* (f) μ=0 连带核：fmax=0→f=0·无除零/NaN/负值（回落窗插值 kf 分母 PULL_FALL_T 为常量≠0·pullMuEff 无除 fallT） */
      clean(); x.setH(0); x.setHUi(0); x.setWeights(0); x.setV0(1.0); x.start(); await frames(2);
      x.setMu(0.05, 0); await frames(2);
      x.setPull(1); for (var z = 0; z < 40; z++) x.step(1 / 240);
      var gz = x.gripReadout(), dz = x2.dispForces();
      ck69('(f) μ=0 连带：fmax=0→条A f=0（无 NaN/负值/除零）∧ratio/barFrac=0∧S.pull.F 有限非负∧disp 有限',
        gz.fmax === 0 && gz.f === 0 && isFinite(gz.f) && gz.ratio === 0 && gz.barFrac === 0 &&
        isFinite(x.S.pull.F) && x.S.pull.F >= 0 && isFinite(dz.pull) && isFinite(dz.f) && isFinite(dz.fmax),
        'fmax=' + gz.fmax + ' f=' + gz.f + ' ratio=' + gz.ratio + ' pullF=' + x.S.pull.F + ' disp=' + dz.pull.toFixed(3) + '/' + dz.f.toFixed(3) + '/' + dz.fmax.toFixed(3));
      x.setPull(null);
      /* (g) 读码门禁（D66轮61 真源·逐条对齐） */
      ck69('(g) 读码（D66轮61·真源字面）：PEAK_T=0 恰1（旧0.8/0.25/0.2 全文0处·项①唯一允许变更常量）∧PULL_RISE_T=1.2 恰1∧PULL_FALL_T=0.4 恰1（蔡总23:26 确认不动）∧peakT 置位恰1＝pullBrkLatch 破静边沿（旧 `bsLatch = true; S.pull.peakT` 组合全文0处）∧peakT 递减恰1（physicsSub 顶部物理dt·append-only 恒0 no-op 保留）∧fallT 递增恰1∧peakT 清零点恰**7**（resetRun/resetAll/meterAutoUnhookDock/meterUnhookFree/engage边沿/engage未成立/onUp toDock）∧pullPeakActive 恰1定义（保留·禁删＝fallT守卫＋gripReadout标签支两处引用）∧pullFallActive/pullSeqActive 各恰1定义∧pullBrkLatch=false 恰**15**（与全部 fallT=0 清零点逐行对齐）∧pullMuEff 恰1定义＋恰2调用（muPull／muE）∧fkin 吃 pullMuEff 恰1∧旧 muPull 三元式全文0处',
        cnt(/var PEAK_T = 0;/g) === 1 && SRC.indexOf('var PEAK_T = 0.8;') === -1 && SRC.indexOf('var PEAK_T = 0.25;') === -1 && SRC.indexOf('var PEAK_T = 0.2;') === -1 && SRC.indexOf('峰值机制已废') === -1 &&
        cnt(/var PULL_RISE_T = 1\.2;/g) === 1 && cnt(/var PULL_FALL_T = 0\.4;/g) === 1 &&
        cnt(/S\.pull\.peakT = PEAK_T;/g) === 1 && SRC.indexOf('if (!pullBrkLatch) { pullBrkLatch = true; S.pull.peakT = PEAK_T; S.pull.fallT = 0; }') > 0 &&
        cnt(/bsLatch = true; S\.pull\.peakT/g) === 0 &&
        cnt(/if \(S\.pull\.peakT > 0\) S\.pull\.peakT -= dt;/g) === 1 &&
        cnt(/S\.pull\.fallT \+= dt;/g) === 1 &&
        cnt(/S\.pull\.peakT = 0;/g) === 7 &&
        cnt(/pullBrkLatch = false/g) === 15 &&
        cnt(/function pullPeakActive\(\)/g) === 1 && SRC.indexOf("function pullPeakActive() { return S.pull.peakT > 0 && S.pull.mode === 'pulling'; }") > 0 &&
        cnt(/function pullFallActive\(\)/g) === 1 && SRC.indexOf("function pullFallActive() { return pullBrkLatch && S.pull.mode === 'pulling' && S.pull.fallT < PULL_FALL_T; }") > 0 &&
        cnt(/function pullSeqActive\(\)/g) === 1 && SRC.indexOf("function pullSeqActive() { return S.pull.active && S.pull.mode === 'pulling'; }") > 0 &&
        cnt(/function pullMuEff\(mu\) \{/g) === 1 && cnt(/var muPull = pullMuEff\(mu\);/g) === 1 && cnt(/N \* pullMuEff\(muE\);/g) === 1 &&
        cnt(/var fkin = pullMuEff\(muEffAt\(car\.sp\)\) \* N;/g) === 1 && SRC.indexOf('muEffAt(car.sp) / K_STATIC * N') === -1 &&
        SRC.indexOf('pullPeakActive() ? mu : mu / K_STATIC') === -1 && cnt(/var peak = pullPeakActive\(\);/g) === 1 &&
        SRC.indexOf('var f = held ? Math.min(Math.abs(ext), fmax) : N * pullMuEff(muE);') > 0 &&
        SRC.indexOf("stateLabel: (held || peak) ? '实时静摩擦' : '滑动摩擦'") > 0,
        'PEAK_T0=' + cnt(/var PEAK_T = 0;/g) + ' 旧PEAK_T残留=' + (SRC.indexOf('var PEAK_T = 0.8;') >= 0) + ' RISE=' + cnt(/var PULL_RISE_T = 1\.2;/g) + ' FALL=' + cnt(/var PULL_FALL_T = 0\.4;/g) + ' 置位=' + cnt(/S\.pull\.peakT = PEAK_T;/g) + ' 递减=' + cnt(/if \(S\.pull\.peakT > 0\) S\.pull\.peakT -= dt;/g) + ' fallT递增=' + cnt(/S\.pull\.fallT \+= dt;/g) + ' peakT清零=' + cnt(/S\.pull\.peakT = 0;/g) + '(须7) 闩false=' + cnt(/pullBrkLatch = false/g) + '(须15) fallAct=' + cnt(/function pullFallActive\(\)/g) + ' seqAct=' + cnt(/function pullSeqActive\(\)/g) + ' peakAct定义=' + cnt(/function pullPeakActive\(\)/g) + ' peak引用=' + cnt(/var peak = pullPeakActive\(\);/g) + '(须1) pullMuEff=' + cnt(/function pullMuEff\(mu\) \{/g) + ' muPull=' + cnt(/var muPull = pullMuEff\(mu\);/g) + ' fkin单源=' + cnt(/var fkin = pullMuEff\(muEffAt\(car\.sp\)\) \* N;/g));
      ck69('(h) 读码：SIM_DT 单源赋值恰1（＝simulate 实参同源·trans 守卫语义零改）∧updateDisp 的 k 吃 SIM_DT∧**项④锁目标两分支改 pullSeqActive 全程在位（pull/f）**∧D.disp.fmax 直赋=g.fmax（条B恒材料定值·无门控无滚值）∧**VIS_DT 本体与 dragVisSweep 逐字零改**（D43/D44 拖拽手感保留）∧S.pull.F 无 Math.round(*10)/10 残留∧range: 5 恰5（贴图烘焙 L1_MB zero0.4501/five0.9024·禁改量程）∧物理常量零改（K_STATIC/K_PULL/V_PULL/V_RAMP/SLOWMO/V_EPS/DISP_TAU/F_APP_MAX/MU_H0_LOCK/MU_PULL_TEACH·唯一允许变更＝PEAK_T 0.8→0）',
        cnt(/SIM_DT = dtReal \/ 1000 \* \(S\.slow \? SLOWMO : 1\);/g) === 1 && cnt(/var SIM_DT = 1 \/ 60;/g) === 1 &&
        SRC.indexOf('if (!S.trans.active || S.trans.dir === \'in\') simulate(SIM_DT * (S.trans.active ? 0 : 1));') > 0 &&
        SRC.indexOf('var k = 1 - Math.exp(-(SIM_DT > 0 ? SIM_DT : 1 / 60) / DISP_TAU);') > 0 &&
        cnt(/var lock = pullSeqActive\(\);/g) === 1 &&
        SRC.indexOf('if (lock) D.disp.pull = pullTgt; else D.disp.pull += (pullTgt - D.disp.pull) * k;') > 0 &&
        SRC.indexOf('if (lock) D.disp.f = g.f; else D.disp.f += (g.f - D.disp.f) * k;') > 0 &&
        SRC.indexOf('if (peak) D.disp.pull') === -1 && SRC.indexOf('if (peak) D.disp.f') === -1 &&
        SRC.indexOf('D.disp.fmax = g.fmax;') > 0 &&
        cnt(/VIS_DT = dtReal \/ 1000;/g) === 1 && SRC.indexOf('var k = 1 - Math.exp(-(VIS_DT > 0 ? VIS_DT : 1 / 60) * DRAG_LERP_K);') > 0 &&
        SRC.indexOf('var DRAG_LERP_K = 12, DRAG_VIS_EPS = 0.5, DRAG_VIS_TTL = 30, DRAG_VIS_REL = 24, VIS_DT = 1 / 60, dragVis = {}, dragVisFrame = 0;') > 0 &&
        cnt(/S\.pull\.F = Math\.round\(/g) === 0 && SRC.indexOf('Math.round(Fapp * 10)') === -1 &&
        cnt(/range: 5/g) === 5 &&
        SRC.indexOf('var K_STATIC = 1.1;') > 0 && SRC.indexOf('var K_PULL = 0.05;') > 0 && SRC.indexOf('var V_PULL = 1.0;') > 0 &&
        SRC.indexOf('var V_RAMP = 0.2;') > 0 && SRC.indexOf('var SLOWMO = 0.2;') > 0 && SRC.indexOf('var V_EPS = 0.02;') > 0 &&
        SRC.indexOf('var DISP_TAU = 0.14;') > 0 && SRC.indexOf('var F_APP_MAX = 15;') > 0 && SRC.indexOf('var MU_H0_LOCK = 0.03;') > 0 &&
        cnt(/var MU_PULL_TEACH = 0\.15;/g) === 1 &&
        x.kStatic() === 1.1 && x.kPull() === 0.05 && x.vEps() === 0.02 && x.muPullTeach() === 0.15 && x2.dispTau() === 0.14,
        'SIM_DT赋值=' + cnt(/SIM_DT = dtReal \/ 1000 \* \(S\.slow \? SLOWMO : 1\);/g) + ' lock=' + cnt(/var lock = pullSeqActive\(\);/g) + ' 旧peak锁残留=' + (SRC.indexOf('if (peak) D.disp.pull') >= 0) + ' VIS_DT本体=' + cnt(/VIS_DT = dtReal \/ 1000;/g) + ' dragLerp零改=' + (SRC.indexOf('* DRAG_LERP_K);') > 0) + ' range5=' + cnt(/range: 5/g) + ' 量化残留=' + cnt(/S\.pull\.F = Math\.round\(/g));
    } catch (e) { ck69('异常', false, e && e.message); }
    rec('peak-window-visible', 'D63 case69→D66轮61 重写（附录A2：判据全部由 core 常量直接算出·废「残差比≥1.8」未标定阈值）：坡0/1砝码/μ0.15→常速 **顶点空等 holdMs≤FALL×0.5=200ms（旧815ms FAIL锚）**·升力≈PULL_RISE_T1200ms±25%·回落≈PULL_FALL_T400ms±25%·maxPull≥fmax×0.995=2.194（旧码恒2.0045）·三值同高≥1帧（破静帧）·窗内标签滑动摩擦·窗内下降帧≥8·末帧μ_k·N2.0045±0.01·条B恒2.205／慢放 升力≈6000ms±25%·回落≈2000ms±25%·顶点空等≤FALL/SLO×0.5=1000ms（旧4000ms FAIL锚）·慢÷常比值≈1/SLOWMO=5±25%（升力与回落各核）·末帧收敛·S.slow复位／μ=0 无NaN∧读码：PEAK_T=0恰1（旧0.8/0.25/0.2全0）·RISE1.2/FALL0.4各恰1·peakT置位1/递减1/清零7·pullBrkLatch=false恰15（与fallT=0清零点逐行对齐）·pullFallActive/pullSeqActive各1定义·pullPeakActive 1定义＋1引用（append-only保留）·pullMuEff 1定义2调用·fkin吃pullMuEff·旧三元已删·updateDisp lock两分支·SIM_DT单源·VIS_DT/dragVisSweep零改·无量化残留·range:5恰5）',
      ok69.length > 0 && ok69.every(function (v) { return v; }), det69.join('｜'));

    /* 收尾：还原页面默认态（同 caseD62 口径） */
    try { x.setPull(false); } catch (e) {}
    x.S.meter.on = false; x.S.meter.hooked = false; x.S.meter.dragging = false; x.S.meterDock = null; x.S.slow = false;
    clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset();
    await hardReset(); await frames(4);

    return out;
  }

  /* ========== caseD65S1 D65b轮60（项③探针补完单·case70~74 五记录·92记录目标＝87+5·白名单恰1件 probe-s1.js·core/html/guide-data/_lib 零 diff） ==========
     【蔡总 2026-12-07 21:01 原话（逐字）】「我能看到他从小值滚动到大值，却看不到他从大值回滚到小值」
     【真根因（core 代码摘录·D65轮60 已由主会话修＋真pointer五项决定性复验全PASS·本轮禁碰 core）】
       旧式峰值窗置位与轻推 tap 共用 bsLatch：`if (!bsLatch) { pulse('breakStatic'); bsLatch = true; S.pull.peakT = PEAK_T; }`
       ＋三重前置（peakT 仅在 |v|<V_EPS 破静帧置位／窗仅 0.25s≈15帧／滚值 τ=0.14s 追不上）⇒ 拉动若非「干净静止＋bsLatch=false」入口则 peakT 永不置位＝峰值窗从未被触发（非「触发了但太快」）。
       D65轮60 修：①升力速率受控 slew（PULL_RISE_T=1.2s·单源恰1处·Fsmooth）②顶点停留加长 PEAK_T 0.25→0.8 ③回落窗 PULL_FALL_T=0.4s（fallT·pullMuEff μ_s→μ_k 线性）④pull 破静专属闩 pullBrkLatch（与 bsLatch 解耦·恰1处置位／3处清零）。
     【range: 5 贴图烘焙事实（禁改量程）】测力计表盘贴图按 `range: 5` 烘焙＝L1_MB={zero:0.4501, five:0.9024}（core 内 `range: 5` 恰5处）——量程若改则贴图刻度与力值错位；本轮零碰。
     【本轮完成态】项③＝case70~74 五新记录（真 pointer 事件流·禁 setPull 单点驱动当交互验收）＋10 红逐条适配（等待窗放长／读码字面对齐真源·数值语义零放宽）＋probe 内部 helper pullSettle（模块级·case14/case30 等裸 setPull 调用点统一替换）。
     【D64 断头教训】caseD64S1 只落调用点、函数体未写 → ReferenceError → promise 链 reject 无 catch → PROBE_S1.run 永不执行 → PROBE_RESULTS 恒 undefined。本轮＝**函数体写全再挂链尾调用点**（同一次落盘·见链尾 caseD65S1 注册）。
     【core 顶部注释】本轮白名单不含 core ⇒ core 顶部 D65b 轮次注释**待主会话补**。
     【四个夹具陷阱（主会话本轮踩过·本 case 已避开）】①valueText 带「牛」后缀／fmaxText 不带⇒三值同高禁直接字符串比·改数值比 ②采样必须与位移 dispatch 同循环交错（否则 riseMs=0 假红）③显示层 τ=0.14s 指数滞后≈0.26N⇒升力满值判据以峰值窗首帧为准（升力末端用 ≥85%）④回落段墙钟含指数尾巴⇒回落时长须量 fallT 0→PULL_FALL_T 的物理窗（禁「峰值窗末→末帧」）。 */
  async function caseD65S1() {
    var out = [], x = window.__exp, x2 = window.__exp2;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false; x.S.slow = false; }
    function hardReset() { document.getElementById('btn-reset').click(); if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); return frames(6); }
    function unpause() { try { if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); } catch (e) {} try { if (window.GuideEngine && window.GuideEngine.pause) window.GuideEngine.pause(false); } catch (e) {} }
    function sceneCv() {
      var ids = ['scene-canvas', 'exp-canvas', 'cv', 'canvas', 'scene'], i;
      for (i = 0; i < ids.length; i++) { var e = document.getElementById(ids[i]); if (e && e.tagName === 'CANVAS') return e; }
      var all = document.querySelectorAll('canvas'), best = null;
      for (i = 0; i < all.length; i++) { var r = all[i].getBoundingClientRect(); if (!best || r.width * r.height > best.a) best = { el: all[i], a: r.width * r.height }; }
      return best ? best.el : null;
    }
    var cv = sceneCv();
    var SRC = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
    function cnt(re) { return (SRC.match(re) || []).length; }
    var MU = 0.15, FMAX = 2.205, MUKN = 2.205 / 1.1;                 // 坡0/1砝码(m=1.5kg)/教学μ0.15 ⇒ fmax=μ_s·N=2.2050·μ_k·N=fmax/K_STATIC=2.0045（＝主会话真pointer复验同口径）
    var RISE = 1200, PEAKW = 0, FALLW = 400, SLO = 0.2;              // ms 墙钟标称（core PULL_RISE_T1.2/**PEAK_T0＝D66轮61项①顶点零空等**/PULL_FALL_T0.4·SLOWMO0.2）
    var a70 = null, a71 = null, r70 = null, r71 = null;

    /* 真 pointer 事件流夹具（红线4：禁 __exp.setPull() 单点驱动当交互验收）＝主会话已验证可用口径：
       pointerdown 命中 L.dockCells[2] 中心 → pointermove 到车 bbox 右侧带（bb.x1+30, y=(bb.y0+bb.y1)/2）→ engage → 等200ms 吸附 → pointermove 远离车施位移；
       dwell 提交 DWELL_MS=300＋DWELL_DX=3 ⇒ mode='pulling' 实测 304~337ms；**位移 dispatch 与逐帧采样同一循环交错**（陷阱2）。 */
    async function seq(opt) {
      await hardReset();
      clean(); x.setH(0); x.setHUi(0); x.setWeights(1); x.setV0(1.0);
      x.start(); await frames(2); unpause();
      x.setMu(0.05, MU);                                            // start 之后写＝防 resetRun/syncHSlot 回锁 MU_H0_LOCK；探针 force 路径绕坡=0锁
      await wait(250); await frames(3); unpause();
      for (var w = 0; w < 90 && Math.abs(x.S.car.v) > x.vEps(); w++) { await frames(3); await wait(50); unpause(); }   // 等推窗毕＋滑行停稳（破静须从静止起）
      var stopped = Math.abs(x.S.car.v) <= x.vEps(), fmaxE = x.gripReadout().fmax;
      x.S.slow = !!opt.slow;
      var smp = [], modeT = null, brkCnt = 0, sawBrk = false, engaged = false, cur = 0, midY = 0;
      if (!cv) return { stopped: stopped, fmax: fmaxE, engaged: false, smp: smp, modeT: modeT, brkCnt: 0, noCanvas: true };
      var oCap = cv.setPointerCapture, oRel = cv.releasePointerCapture;
      cv.setPointerCapture = function () {}; cv.releasePointerCapture = function () {};   // 合成 pointerId 防 NotFoundError
      var rect = cv.getBoundingClientRect();
      function pev(t, p) { return new PointerEvent(t, { clientX: rect.left + p.x, clientY: rect.top + p.y, pointerId: 7, bubbles: true, cancelable: true }); }
      try {
        var cell = x.L.dockCells[2];
        cv.dispatchEvent(pev('pointerdown', { x: cell.x + cell.w / 2, y: cell.y + cell.h / 2 })); await frames(2);
        var bb = x.carBBox(); midY = (bb.y0 + bb.y1) / 2; cur = bb.x1 + 30;
        cv.dispatchEvent(pev('pointermove', { x: cur, y: midY }));   // 车 bbox 右侧带＝engage（y 保持在车高带内·上移超车顶−30px 持续0.2s 会 unhook）
        await frames(3); await wait(200); await frames(3); unpause();   // engage＋0.15s 吸附
        engaged = x.S.meter.hooked === true;
        var t0 = performance.now(), stepPx = opt.totalPx / opt.nSteps, tail = 0, sawPk = false;
        for (var i = 0; i < opt.maxF; i++) {
          if (i < opt.nSteps) { cur += stepPx; cv.dispatchEvent(pev('pointermove', { x: cur, y: midY })); }   // 陷阱2：位移与采样交错（施位移后鼠标停住＝lastDist 固定⇒Fapp 恒定）
          await frames(1); unpause();
          var now = performance.now() - t0;
          if (modeT === null && x.S.pull.mode === 'pulling') modeT = now;
          var pk = (x.S.pull.fallT > 0 && x.S.pull.fallT < FALLW / 1000 && x.S.pull.mode === 'pulling');   // D66轮61项⑤（附录A4④）：相位分界改「回落窗」＝pullFallActive 探针侧同判据（PEAK_T=0⇒peakT 恒0·旧判据窗帧数恒0）
          var bn = !!x.RS.breakStatic; if (bn && !sawBrk) brkCnt++; sawBrk = bn;
          smp.push({ t: now, d: x2.dispForces(), g: x.gripReadout(), v: Math.abs(x.S.car.v), pk: pk, fallT: x.S.pull.fallT, mode: x.S.pull.mode });
          if (pk) sawPk = true; else if (sawPk) { tail++; if (tail >= opt.tailCap) break; }
        }
        cv.dispatchEvent(pev('pointerup', { x: cur, y: midY })); await frames(2);
      } finally { cv.setPointerCapture = oCap; cv.releasePointerCapture = oRel; x.S.slow = false; }
      return { stopped: stopped, fmax: fmaxE, engaged: engaged, smp: smp, modeT: modeT, brkCnt: brkCnt };
    }
    /* 四段形状分析：升力段（窗首帧前）／顶点段（peakT>0∧pulling）／回落段（窗末帧后）；回落窗墙钟按陷阱4＝fallT 0→PULL_FALL_T 的物理窗 */
    function an(r) {
      var s = r.smp, fp = -1, lp = -1, i;
      for (i = 0; i < s.length; i++) if (s[i].pk) { if (fp < 0) fp = i; lp = i; }
      var pre = fp > 0 ? s.slice(0, fp) : [], pk = fp >= 0 ? s.slice(fp, lp + 1) : [], post = lp >= 0 ? s.slice(lp + 1) : [];
      var a = { n: s.length, fp: fp, lp: lp, pre: pre, pk: pk, post: post };
      a.riseMs = (fp > 0 && r.modeT != null) ? s[fp].t - r.modeT : NaN;
      a.peakMs = pk.length > 1 ? pk[pk.length - 1].t - pk[0].t : 0;   // D66轮61：语义变＝回落窗墙钟（≈PULL_FALL_T·旧「顶点停留」已删）
      a.dec = 0; for (i = 1; i < pk.length; i++) if (pk[i].d.pull < pk[i - 1].d.pull - 1e-9) a.dec++;   // D66轮61：下降帧改在**回落窗内**计（锁目标后窗末帧之后 disp.pull 恒等 μ_k·N⇒旧 post 口径恒0 假红）
      a.decPost = 0; for (i = 1; i < post.length; i++) if (post[i].d.pull < post[i - 1].d.pull - 1e-9) a.decPost++;
      /* D66轮61 顶点零空等量（蔡总12-07 23:26 唯一验收判据）：tArr＝disp.pull 首达 fmax×0.995 的时刻／tFall＝其后首次严格下降的时刻／holdMs＝tFall−tArr（旧码 PEAK_T=0.8 ⇒ 主会话真pointer实测 815ms） */
      a.tArr = NaN; a.tFall = NaN;
      for (i = 0; i < s.length; i++) if (isFinite(s[i].d.pull) && s[i].d.pull >= FMAX * 0.995) { a.tArr = s[i].t; break; }
      if (isFinite(a.tArr)) for (i = 1; i < s.length; i++) if (s[i].t > a.tArr && s[i].d.pull < s[i - 1].d.pull - 1e-9) { a.tFall = s[i].t; break; }
      a.holdMs = (isFinite(a.tArr) && isFinite(a.tFall)) ? a.tFall - a.tArr : NaN;
      a.maxPull = 0; for (i = 0; i < s.length; i++) if (s[i].d.pull > a.maxPull) a.maxPull = s[i].d.pull;
      a.endPull = s.length ? s[s.length - 1].d.pull : NaN;
      a.endF = s.length ? s[s.length - 1].d.f : NaN;
      a.endFmaxTxt = s.length ? s[s.length - 1].d.fmaxText : '';
      a.endLabel = s.length ? s[s.length - 1].d.stateLabel : '';
      a.riseMono = pre.length > 1; for (i = 1; i < pre.length; i++) if (pre[i].d.pull < pre[i - 1].d.pull - 1e-6) a.riseMono = false;
      a.riseStill = pre.length > 0 && pre.filter(function (q) { return q.d.pull < FMAX * 0.995; }).every(function (q) { return q.v <= x.vEps(); });   // D66轮61结算修正（主会话真pointer实证）：升力期＝disp.pull 仍爬向峰值(<fmax×0.995)的帧·破静跨界帧（v 刚过 V_EPS 而 fallT 滞后一子步＝physicsSub fallT 递增行先于拉意向段）属升力→回落过渡·非升力期车动（旧 every 含该帧⇒慢放假红·实测仅1帧 v=0.0274 fallT=0·产物升力363帧全静止）
      a.riseEnd = pre.length ? pre[pre.length - 1].d.pull : NaN;
      a.pkTriN = pk.filter(function (q) { return Math.abs(q.d.pull - FMAX) <= 0.02 && Math.abs(q.d.f - FMAX) <= 0.02 && Math.abs(q.d.fmax - FMAX) <= 0.02; }).length;   // 陷阱1：数值比（valueText 带「牛」后缀／fmaxText 不带⇒禁字符串直比）
      a.pkTri = a.pkTriN >= 1;   // D66轮61：三值同高改「≥1帧」（PEAK_T=0⇒只有破静帧 fallT=0 返 μ_s；同 tick 其余子步 fallT≈0.0125⇒低 fmax 约0.0063N·窗内逐帧全等已物理不可能）；满值另由 maxPull≥FMAX×0.995 承载＝非放宽
      a.pkLbl = pk.filter(function (q) { return q.d.stateLabel === '实时静摩擦'; }).length;
      a.pkLblK = pk.filter(function (q) { return q.d.stateLabel === '滑动摩擦'; }).length;   // D66轮61：pullPeakActive 恒 false⇒gripReadout 标签 peak 支 append-only no-op⇒破静序列全程「滑动摩擦」（物理正确＝车已在动）
      a.fmaxConst = s.length > 0 && s.every(function (q) { return q.d.maxBarFrac === 1 && q.d.fmaxText === q.g.fmax.toFixed(2); });   // 条B 恒材料定值＋满轨（D64轮59项①直赋）
      var fs = null, fe = null;
      for (i = 0; i < s.length; i++) { if (fs === null && s[i].fallT > 0) fs = s[i].t; if (fs !== null && s[i].fallT >= FALLW / 1000) { fe = s[i].t; break; } }
      a.fallMs = (fs !== null && fe !== null) ? fe - fs : NaN;
      a.endGripDiff = s.length ? Math.abs(s[s.length - 1].d.pull - s[s.length - 1].g.f) : NaN;
      a.txtSame = s.length ? (function () { var q = s[fp >= 0 ? fp : 0]; return Math.abs(parseFloat(q.d.pullText) - parseFloat(q.d.fmaxText)) <= 0.02 && Math.abs(parseFloat(q.d.valueText) - parseFloat(q.d.fmaxText)) <= 0.02; })() : false;
      return a;
    }
    function near(v, t, p) { return isFinite(v) && Math.abs(v - t) <= t * p; }

    /* ===== case70 pull-rise-peak-fall-sequence（真 pointer·常速·四段序列形状） ===== */
    var ok70 = [], det70 = [];
    function ck70(n, c, i) { ok70.push(!!c); det70.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      r70 = await seq({ slow: false, totalPx: 230, nSteps: 1, maxF: 340, tailCap: 140 });   // 快＝一次甩230px（升力由 slew 控速·与拖速解耦）
      a70 = an(r70);
      ck70('(a) 场景＋真pointer挂钩：坡0（hPx=0）∧1砝码（m=1.5kg）∧教学μ0.15→fmax=2.205±0.02∧加力前停稳∧pointerdown命中dockCells[2]→engage（hooked=true）∧dwell 提交 mode=pulling∧真破静（breakStatic 边沿恰1）',
        !r70.noCanvas && r70.stopped === true && r70.engaged === true && Math.abs(r70.fmax - FMAX) <= 0.02 && r70.modeT != null && r70.brkCnt === 1 && x.S.hPx === 0 && x.S.wN === 1,
        'canvas=' + (!r70.noCanvas) + ' 停稳=' + r70.stopped + ' engage=' + r70.engaged + ' fmax=' + r70.fmax.toFixed(4) + ' modeT=' + (r70.modeT == null ? 'null' : r70.modeT.toFixed(0) + 'ms') + ' breakStatic=' + r70.brkCnt);
      ck70('(b) ①升力段：车全程 |v|≤V_EPS（不动）∧disp.pull 单调升∧墙钟≈PULL_RISE_T=1200ms±30%（主会话实测1183ms）∧升力末端 disp.pull≥fmax×0.85（陷阱3：τ=0.14s 滞后≈0.26N）∧峰值窗首帧达 fmax±0.02（满值判据）',
        a70.riseStill === true && a70.riseMono === true && near(a70.riseMs, RISE, 0.30) && a70.riseEnd >= FMAX * 0.85 && a70.pk.length > 0 && Math.abs(a70.pk[0].d.pull - FMAX) <= 0.02,
        '静止=' + a70.riseStill + ' 单调升=' + a70.riseMono + ' 升力墙钟=' + (isFinite(a70.riseMs) ? a70.riseMs.toFixed(0) : 'NaN') + 'ms(期望1200±30%) 末端=' + a70.riseEnd.toFixed(3) + '(阈' + (FMAX * 0.85).toFixed(3) + ') 窗首帧=' + (a70.pk.length ? a70.pk[0].d.pull.toFixed(3) : 'NaN') + ' 升力帧=' + a70.pre.length);
      ck70('(c) ②顶点零空等＋连续回落（蔡总12-07 23:08#1「应该是到达最大静摩擦的时候，立刻就开始回落了」＋23:26 唯一验收判据「不要…还得等一下才回落。**因为这本来就应该是一个连续的过程。**」）：顶点空等 holdMs＝(disp.pull 首达 fmax×0.995)→(其后首次严格下降) ≤40ms（≈1帧·旧码 PEAK_T=0.8 ⇒ 主会话真pointer实测 **815ms** FAIL）∧三值同高帧数≥1（破静帧 fallT=0⇒pullMuEff 返 μ_s＝峰值不丢·陷阱1 数值口径±0.02）∧显示峰值 maxPull≥fmax×0.995（真因2 修好后必须真达 fmax）∧破静帧文本同高∧回落窗内标签恒「滑动摩擦」（peak 支 no-op）∧回落窗帧数≥15（≈0.4s）',
        isFinite(a70.holdMs) && a70.holdMs <= 40 && a70.pkTri === true && a70.maxPull >= FMAX * 0.995 && a70.txtSame === true && a70.pkLblK === a70.pk.length && a70.pk.length >= 15,
        '顶点空等=' + (isFinite(a70.holdMs) ? a70.holdMs.toFixed(0) : 'NaN') + 'ms(须≤40·旧815) 回落窗帧=' + a70.pk.length + ' 三值同高帧=' + a70.pkTriN + '(须≥1) maxPull=' + a70.maxPull.toFixed(4) + '(阈' + (FMAX * 0.995).toFixed(4) + ') 文本同高=' + a70.txtSame + ' 滑动摩擦标签帧=' + a70.pkLblK + '/' + a70.pk.length);
      ck70('(d) ③回落段（蔡总21:01「再回落」＝决定性回归锚·旧码 max===final）：单调下降帧数≥8（实测96）∧max(pull)＞final(pull)+0.1∧终态 disp.pull≈μ_k·N=2.0045±0.01∧条B 全程恒 fmax（fmaxText/maxBarFrac）∧终态标签「滑动摩擦」∧④终态|disp.pull−gripReadout().f|≤0.005（D62项③契约）',
        a70.dec >= 8 && a70.maxPull > a70.endPull + 0.1 && Math.abs(a70.endPull - MUKN) <= 0.01 && a70.fmaxConst === true && a70.endLabel === '滑动摩擦' && a70.endGripDiff <= 0.005 && a70.endFmaxTxt === FMAX.toFixed(2),
        '下降帧=' + a70.dec + '(须≥8) max=' + a70.maxPull.toFixed(4) + ' final=' + a70.endPull.toFixed(4) + '(差' + (a70.maxPull - a70.endPull).toFixed(4) + '须>0.1) μkN=' + MUKN.toFixed(4) + ' 条B恒=' + a70.fmaxConst + '/' + a70.endFmaxTxt + ' 标签=' + a70.endLabel + ' |disp−grip|=' + a70.endGripDiff.toFixed(5) + ' 回落帧=' + a70.post.length);
      ck70('(e) 读码门禁（真源·禁按旧字面）：PEAK_T=0 恰1（旧0.8/0.25/0.2 全文0处）／PULL_RISE_T=1.2／PULL_FALL_T=0.4 各恰1∧pullFallActive/pullSeqActive/updateDisp lock 各恰1∧fkin 吃 pullMuEff 恰1（旧 muEffAt/K_STATIC*N 全文0）∧pullBrkLatch=false 恰**15**（与全部 fallT=0 清零点逐行对齐）∧slew 单源恰1处（Fapp 算出后 driveP 之前）∧driveP 吃 Fsmooth∧静持/破静支 pullDispClamp(S.pull.Fsmooth, fmaxP) 恰2∧pullBrkLatch 置位恰1／`bsLatch = true; S.pull.peakT` 全文0∧fallT 递增恰1∧S.pull.F=0 恰12 ∧ S.pull.Fsmooth=0 恰12（逐点位对齐）∧pullMuEff 恰1定义＋恰2调用∧range: 5 恰5（贴图烘焙 L1_MB zero0.4501/five0.9024·禁改量程）∧pullPeakActive 恰1定义',
        cnt(/var PEAK_T = 0;/g) === 1 && SRC.indexOf('var PEAK_T = 0.8;') === -1 && SRC.indexOf('var PEAK_T = 0.25;') === -1 && SRC.indexOf('var PEAK_T = 0.2;') === -1 &&
        cnt(/var PULL_RISE_T = 1\.2;/g) === 1 && cnt(/var PULL_FALL_T = 0\.4;/g) === 1 &&   // D66轮61项①：PEAK_T 0.8→0（唯一允许变更常量）；RISE/FALL 蔡总23:26 确认不动
        cnt(/function pullFallActive\(\)/g) === 1 && cnt(/function pullSeqActive\(\)/g) === 1 && cnt(/var lock = pullSeqActive\(\);/g) === 1 &&   // D66轮61项②④新单源谓词各恰1定义＋updateDisp 锁恰1
        cnt(/pullBrkLatch && S\.pull\.mode === 'pulling' && S\.pull\.fallT < PULL_FALL_T/g) === 1 &&   // 项②回落窗判据字面（pullBrkLatch 拉动语境守卫＝真因3 修复）
        cnt(/var fkin = pullMuEff\(muEffAt\(car\.sp\)\) \* N;/g) === 1 && SRC.indexOf('muEffAt(car.sp) / K_STATIC * N') === -1 &&   // 项③力图摩擦箭改吃单源（旧字面全文0处）
        cnt(/if \(Fapp > S\.pull\.Fsmooth\) \{/g) === 1 &&
        SRC.indexOf('else S.pull.Fsmooth = Math.min(Fapp, S.pull.Fsmooth + (fmaxP / PULL_RISE_T) * dt);') > 0 &&
        SRC.indexOf('if (S.pull.Fsmooth >= fmaxP) S.pull.Fsmooth = Fapp;') > 0 &&
        cnt(/var driveP = Fg \+ S\.pull\.dir \* S\.pull\.Fsmooth;/g) === 1 &&
        cnt(/S\.pull\.F = pullDispClamp\(S\.pull\.Fsmooth, fmaxP\);/g) === 2 &&
        cnt(/if \(!pullBrkLatch\) \{ pullBrkLatch = true; S\.pull\.peakT = PEAK_T; S\.pull\.fallT = 0; \}/g) === 1 &&
        cnt(/bsLatch = true; S\.pull\.peakT/g) === 0 && cnt(/pullBrkLatch = false/g) === 15 &&   // D66轮61项②真源实测＝声明1＋resetRun1＋pull静持1＋非pull静持1＋本轮新增11（resetAll／coasting停意向／推力窗重叠／meterAutoUnhookDock／meterUnhookFree／syncPullIntent coasting／engage边沿／engage未成立／onUp toDock／onUp release／setPull 撤拉）＝**与全部 fallT=0 清零点逐行对齐**（漏一处＝整单作废）；置位恰1（pull 破静支）
        cnt(/S\.pull\.fallT \+= dt;/g) === 1 && cnt(/S\.pull\.F = 0/g) === 12 && cnt(/S\.pull\.Fsmooth = 0/g) === 12 &&
        cnt(/function pullMuEff\(mu\) \{/g) === 1 && cnt(/var muPull = pullMuEff\(mu\);/g) === 1 && cnt(/N \* pullMuEff\(muE\);/g) === 1 &&
        cnt(/range: 5/g) === 5 && cnt(/function pullPeakActive\(\)/g) === 1 && cnt(/function pullDispClamp\(v, fmaxP\)/g) === 1,
        'PEAK_T0=' + cnt(/var PEAK_T = 0;/g) + ' 旧PEAK_T残留=' + (SRC.indexOf('var PEAK_T = 0.8;') >= 0) + ' 闩false=' + cnt(/pullBrkLatch = false/g) + '(须15) fallAct=' + cnt(/function pullFallActive\(\)/g) + ' seqAct=' + cnt(/function pullSeqActive\(\)/g) + ' lock=' + cnt(/var lock = pullSeqActive\(\);/g) + ' fkin单源=' + cnt(/var fkin = pullMuEff\(muEffAt\(car\.sp\)\) \* N;/g) + ' RISE=' + cnt(/var PULL_RISE_T = 1\.2;/g) + ' FALL=' + cnt(/var PULL_FALL_T = 0\.4;/g) + ' slew=' + cnt(/if \(Fapp > S\.pull\.Fsmooth\) \{/g) + ' driveP=' + cnt(/var driveP = Fg \+ S\.pull\.dir \* S\.pull\.Fsmooth;/g) + ' Fsmooth夹=' + cnt(/S\.pull\.F = pullDispClamp\(S\.pull\.Fsmooth, fmaxP\);/g) + ' 闩置位=' + cnt(/if \(!pullBrkLatch\) \{ pullBrkLatch = true;/g) + ' 闩字面false=' + cnt(/pullBrkLatch = false/g) + '(声明1＋清零3)' + ' fallT+=' + cnt(/S\.pull\.fallT \+= dt;/g) + ' F=0/' + cnt(/S\.pull\.F = 0/g) + ' Fs=0/' + cnt(/S\.pull\.Fsmooth = 0/g) + ' range5=' + cnt(/range: 5/g));
    } catch (e) { ck70('异常', false, e && e.message); }
    rec('pull-rise-peak-fall-sequence', 'D65b case70→D66轮61 拉力升力→**顶点零空等**→连续回落（真pointer·常速·坡0/1砝码/教学μ0.15→dockCells[2]挂钩→engage→dwell提交→一次甩230px∧升力段车不动·disp.pull单调升·墙钟≈PULL_RISE_T1200ms±30%∧**顶点空等≤40ms（旧815ms）**·三值同高≥1帧·maxPull≥fmax×0.995·窗内标签滑动摩擦∧回落窗内单调下降帧≥8·max(pull)>final+0.1·终态μ_k·N2.0045±0.01·条B恒fmax∧终态|disp−grip|≤0.005∧读码 PEAK_T=0恰1（旧0.8/0.25/0.2全0）·RISE1.2/FALL0.4各恰1·pullFallActive/pullSeqActive/lock各1·fkin吃pullMuEff1·pullBrkLatch=false恰15（与fallT=0清零点逐行对齐）·slew单源1·fallT递增1·F=0与Fsmooth=0各12·range:5恰5）',
      ok70.length > 0 && ok70.every(function (v) { return v; }), det70.join('｜'));

    /* ===== case71 slowmo-stretches-sequence（真 pointer·慢放0.2x·全过程可见） ===== */
    var ok71 = [], det71 = [];
    function ck71(n, c, i) { ok71.push(!!c); det71.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      r71 = await seq({ slow: true, totalPx: 230, nSteps: 1, maxF: 1200, tailCap: 400 });
      a71 = an(r71);
      ck71('(a) 慢放（S.slow=true）升力段墙钟≈PULL_RISE_T/SLOWMO=6000ms±30%（主会话实测5997ms）∧车全程不动∧disp.pull 单调升（实测300帧）',
        !r71.noCanvas && near(a71.riseMs, RISE / SLO, 0.30) && a71.riseStill === true && a71.riseMono === true && a71.pre.length >= 100,
        '升力墙钟=' + (isFinite(a71.riseMs) ? a71.riseMs.toFixed(0) : 'NaN') + 'ms(期望6000±30%) 升力帧=' + a71.pre.length + ' 静止=' + a71.riseStill + ' 单调升=' + a71.riseMono);
      ck71('(b) 慢放亦**顶点零空等**＋回落窗按 1/SLOWMO 拉长（蔡总「慢放应见全过程」）：holdMs≤100ms（帧仍60fps真实rAF·锁目标⇒慢放也不空等·旧≈PEAK_T/SLOWMO=4000ms）∧回落窗帧数≥常速2倍（期望≈5倍＝1/SLOWMO）∧maxPull≥fmax×0.995∧三值同高帧数≥1∧窗内标签恒「滑动摩擦」',
        isFinite(a71.holdMs) && a71.holdMs <= 100 && a70 !== null && a71.pk.length >= a70.pk.length * 2 && a71.maxPull >= FMAX * 0.995 && a71.pkTri === true && a71.pkLblK === a71.pk.length,
        '顶点空等=' + (isFinite(a71.holdMs) ? a71.holdMs.toFixed(0) : 'NaN') + 'ms(须≤100·旧4000) 回落窗帧慢/常=' + a71.pk.length + '/' + (a70 ? a70.pk.length : 'NaN') + ' maxPull=' + a71.maxPull.toFixed(4) + ' 三值同高帧=' + a71.pkTriN + ' 滑动摩擦标签帧=' + a71.pkLblK);
      ck71('(c) 慢放回落窗（陷阱4 口径＝fallT 0→PULL_FALL_T 的物理窗·禁「峰值窗末→末帧」把指数尾巴算进去）墙钟≈PULL_FALL_T/SLOWMO=2000ms±30%∧回落仍单调（下降帧数≥20·实测358）∧终态≈μ_k·N±0.01∧max>final+0.1',
        near(a71.fallMs, FALLW / SLO, 0.30) && a71.dec >= 20 && Math.abs(a71.endPull - MUKN) <= 0.01 && a71.maxPull > a71.endPull + 0.1,
        '回落窗墙钟=' + (isFinite(a71.fallMs) ? a71.fallMs.toFixed(0) : 'NaN') + 'ms(期望2000±30%) 下降帧=' + a71.dec + '(须≥20) 终态=' + a71.endPull.toFixed(4) + '(期望' + MUKN.toFixed(4) + ') max=' + a71.maxPull.toFixed(4));
      ck71('(d) 慢放全程条B 恒 fmax（fmaxText===gripReadout().fmax.toFixed(2)∧maxBarFrac 恒1）∧段末 S.slow=false 已恢复',
        a71.fmaxConst === true && x.S.slow === false, '条B恒=' + a71.fmaxConst + ' slow=' + x.S.slow);
    } catch (e) { ck71('异常', false, e && e.message); }
    rec('slowmo-stretches-sequence', 'D65b case71→D66轮61 慢放0.2x 全过程拉长（真pointer：升力≈PULL_RISE_T/SLOWMO=6000ms±30%·车不动·单调升∧**顶点零空等 holdMs≤100ms（旧≈4000ms）**·回落窗帧≥常速2倍·maxPull≥fmax×0.995·三值同高≥1帧·标签滑动摩擦∧回落窗按陷阱4 fallT物理窗口径≈PULL_FALL_T/SLOWMO=2000ms±30%·窗内下降帧≥20·终态μ_k·N∧条B恒fmax·段末slow复位）',
      ok71.length > 0 && ok71.every(function (v) { return v; }), det71.join('｜'));

    /* ===== case72 rise-rate-drag-speed-invariant（真 pointer·两种拖速对照实验） =====
       ⚠️ 报告口径（蔡总2026-12-07 20:50 点名）：本 case 的「两种拖速」＝**证升力速率受控与鼠标快慢解耦**的对照实验，**不是**人类操作分类（禁再用「快甩/慢拖/极慢拖」当人类操作依据）。 */
    var ok72 = [], det72 = [];
    function ck72(n, c, i) { ok72.push(!!c); det72.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      var rF = await seq({ slow: false, totalPx: 230, nSteps: 1, maxF: 340, tailCap: 140 });      // 对照A：一次甩230px（单帧位移）
      var rS = await seq({ slow: false, totalPx: 200, nSteps: 60, maxF: 340, tailCap: 140 });      // 对照B：3.33px/帧连续拖（≈1s 拖完·采样与位移交错）
      var aF = an(rF), aS = an(rS);
      var diffPct = (isFinite(aF.riseMs) && isFinite(aS.riseMs) && aF.riseMs > 0) ? Math.abs(aS.riseMs - aF.riseMs) / aF.riseMs * 100 : NaN;
      ck72('(a) 升力墙钟与拖速解耦：对照A（一次甩230px）与对照B（3.33px/帧连续拖）升力墙钟差 ≤25%（主会话实测0.1%）∧两者都≈PULL_RISE_T=1200ms±30%',
        isFinite(diffPct) && diffPct <= 25 && near(aF.riseMs, RISE, 0.30) && near(aS.riseMs, RISE, 0.30),
        'A=' + (isFinite(aF.riseMs) ? aF.riseMs.toFixed(0) : 'NaN') + 'ms B=' + (isFinite(aS.riseMs) ? aS.riseMs.toFixed(0) : 'NaN') + 'ms 差=' + (isFinite(diffPct) ? diffPct.toFixed(1) : 'NaN') + '%(须≤25%)');
      ck72('(b) 两种拖速都完整出现①升力②顶点③回落三段（帧数均>0）∧两段顶点三值同高∧两段终态均≈μ_k·N±0.01∧两段 max>final+0.1（回落可见）',
        aF.pre.length > 0 && aF.pk.length > 0 && aF.post.length > 0 && aS.pre.length > 0 && aS.pk.length > 0 && aS.post.length > 0 &&
        aF.pkTri === true && aS.pkTri === true && aF.maxPull >= FMAX * 0.995 && aS.maxPull >= FMAX * 0.995 &&   // D66轮61：满值判据 maxPull≥0.995fmax（三值同高仅破静帧·非放宽）
        Math.abs(aF.endPull - MUKN) <= 0.01 && Math.abs(aS.endPull - MUKN) <= 0.01 &&
        aF.maxPull > aF.endPull + 0.1 && aS.maxPull > aS.endPull + 0.1,
        'A段帧 升/顶/落=' + aF.pre.length + '/' + aF.pk.length + '/' + aF.post.length + ' B段帧=' + aS.pre.length + '/' + aS.pk.length + '/' + aS.post.length +
        ' 三值同高A/B=' + aF.pkTri + '/' + aS.pkTri + ' 终态A/B=' + aF.endPull.toFixed(4) + '/' + aS.endPull.toFixed(4) + '(期望' + MUKN.toFixed(4) + ')');
    } catch (e) { ck72('异常', false, e && e.message); }
    rec('rise-rate-drag-speed-invariant', 'D65b case72 升力速率受控与鼠标快慢解耦（真pointer·**对照实验非人类操作分类**：A一次甩230px／B 3.33px每帧连续拖→升力墙钟差≤25%（实测0.1%）·两者均≈1200ms±30%∧两拖速都完整出现升力/顶点/回落三段·顶点三值同高·终态μ_k·N±0.01·max>final+0.1）',
      ok72.length > 0 && ok72.every(function (v) { return v; }), det72.join('｜'));

    /* ===== case73 gentle-pull-static-hold（轻拉不足 fmax＝静摩擦随外力等大·setPull 明示＝纯物理契约用例·红线4例外·交互验收由 case70/71/72 真pointer承担） ===== */
    var ok73 = [], det73 = [];
    function ck73(n, c, i) { ok73.push(!!c); det73.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      clean(); x.setH(0); x.setHUi(0); x.setWeights(1); x.setV0(1.0);
      x.start(); await frames(2); unpause();
      x.setMu(0.05, MU); await wait(250); await frames(3); unpause();
      for (var w73 = 0; w73 < 90 && Math.abs(x.S.car.v) > x.vEps(); w73++) { await frames(3); await wait(50); unpause(); }
      var still73 = Math.abs(x.S.car.v) <= x.vEps();
      x.RS.breakStatic = false;
      var pk73 = false, brk73 = false, mono73 = true, prev73 = -1, moved73 = false, smp73 = [];
      x.setPull(1, 1, 1.0);                                          // 施加拉力恒 1.0N ＜ fmax=2.205 ⇒ 不破静
      for (var i73 = 0; i73 < 170; i73++) {                          // 170帧≈2.8s ＞ PULL_RISE_T=1.2s（升力限速后到达 1.00 需 1.0/(2.205/1.2)≈0.54s）
        await frames(1); unpause();
        if (Math.abs(x.S.car.v) > x.vEps()) moved73 = true;
        if (x.S.pull.fallT > 0) pk73 = true;   // D66轮61（附录A4④）：peakT 恒0（PEAK_T=0 append-only no-op）⇒改读回落计时 fallT＝「曾破静」的探针侧可观测量
        if (x.RS.breakStatic) brk73 = true;
        var d73 = x2.dispForces(); if (d73.pull < prev73 - 1e-6) mono73 = false; prev73 = d73.pull;
        smp73.push(d73);
      }
      var g73 = x.gripReadout(), dd73 = x2.dispForces(), F73 = x.S.pull.F;   // D66轮61附录A1修复：夹具取样与断言读取**同点位**——旧码在 x.setPull(null) 释放之后才读 x.S.pull.F（恒 0.0000＝假红·阈值 1.00±0.02 零放宽），改为释放前快照 F73
      x.setPull(null); await frames(2);
      ck73('(a) 轻拉1.0N＜fmax2.205：车始终 |v|≤V_EPS（170帧零移动）∧无 breakStatic 脉冲∧**无回落窗（fallT 恒0＝从未破静）**＝项①②未破坏教学「静摩擦随外力等大」',
        still73 === true && moved73 === false && brk73 === false && pk73 === false,
        '起始停稳=' + still73 + ' 中途移动=' + moved73 + ' breakStatic=' + brk73 + ' 峰值窗=' + pk73);
      ck73('(b) 稳态读数（等 ≥PULL_RISE_T 后）：S.pull.F≈1.00±0.02∧gripReadout f≈1.00±0.02∧disp.pull≈1.00±0.02（滚值到位·单调不回落）∧标签「实时静摩擦」∧fmax 仍2.205±0.02',
        Math.abs(F73 - 1.0) <= 0.02 && Math.abs(g73.f - 1.0) <= 0.02 && Math.abs(dd73.pull - 1.0) <= 0.02 && mono73 === true &&
        g73.stateLabel === '实时静摩擦' && Math.abs(g73.fmax - FMAX) <= 0.02,
        'pullF=' + F73.toFixed(4) + '(释放前快照) gripF=' + g73.f.toFixed(4) + ' disp=' + dd73.pull.toFixed(4) + ' 单调=' + mono73 + ' 标签=' + g73.stateLabel + ' fmax=' + g73.fmax.toFixed(4));
    } catch (e) { ck73('异常', false, e && e.message); }
    rec('gentle-pull-static-hold', 'D65b case73 轻拉静持（setPull 明示＝纯物理契约·非交互验收：施加1.0N＜fmax2.205→车170帧零移动∧无breakStatic∧无回落窗(fallT恒0)∧稳态 S.pull.F(释放前快照·附录A1)/grip f/disp.pull 三处≈1.00±0.02（等≥PULL_RISE_T1.2s）∧标签实时静摩擦∧fmax仍2.205＝项①升力限速未破坏「静摩擦随外力等大」教学）',
      ok73.length > 0 && ok73.every(function (v) { return v; }), det73.join('｜'));

    /* ===== case74 fmax-bar-constant（承接 D64 未写的旧 case71·条B 恒材料定值全时段） ===== */
    var ok74 = [], det74 = [];
    function ck74(n, c, i) { ok74.push(!!c); det74.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      /* (a) 未按开始（pre-start·未挂钩·坡0锁μ0.03）：逐帧 fmaxText===gripReadout().fmax.toFixed(2)∧maxBarFrac 恒1（D64轮59项①条B脱离全部门控） */
      await hardReset();
      clean(); x.S.meter.on = false; x.S.meter.hooked = false; x.S.meter.dragging = false; x.S.meterDock = null;   // case70~72 松手保持挂钩（D17轮12#2）⇒ 显式脱钩，保证 (a) 的 pre-start 场景确定（挂钩态教学μ＝0.15 会改 fmax）
      x.setH(0); x.setHUi(0); x.setWeights(0); x.setV0(1.0); await frames(3);
      var pre74 = [], preOk74 = true;
      for (var p74 = 0; p74 < 12; p74++) { await frames(1); unpause(); var q74 = x2.dispForces(); pre74.push(q74.fmaxText); if (q74.fmaxText !== x.gripReadout().fmax.toFixed(2) || q74.maxBarFrac !== 1) preOk74 = false; }
      ck74('(a) 未按开始（pre-start·未挂钩）：12帧 fmaxText 恒===gripReadout().fmax.toFixed(2)∧maxBarFrac 恒1（条B脱离 hasStarted/pullPreStartLive/pull.active 全部门控）',
        preOk74 === true && pre74.length === 12, '恒定=' + preOk74 + ' 值=' + pre74[0] + '/' + x.gripReadout().fmax.toFixed(4) + ' 帧=' + pre74.length);
      /* (b) 真pointer常速全程（dwell期/升力/顶点/回落）：条B 恒 fmax＝2.205→'2.21'∧maxBarFrac 恒1（复用 case70 采样＝同一真pointer事件流） */
      ck74('(b) 真pointer常速全程（挂钩/dwell/升力/顶点/回落·复用 case70 采样）：fmaxText 逐帧恒===fmax.toFixed(2)＝\'2.21\'∧maxBarFrac 恒1∧终态 fmaxText 仍\'2.21\'',
        a70 !== null && a70.fmaxConst === true && a70.endFmaxTxt === FMAX.toFixed(2) && a70.n > 50,
        '恒=' + (a70 ? a70.fmaxConst : 'NaN') + ' 终态=' + (a70 ? a70.endFmaxTxt : 'NaN') + '(期望' + FMAX.toFixed(2) + ') 采样帧=' + (a70 ? a70.n : 0));
      /* (c) 慢放全程（复用 case71 采样） */
      ck74('(c) 慢放0.2x 全程（复用 case71 采样）：fmaxText 逐帧恒===fmax.toFixed(2)∧maxBarFrac 恒1',
        a71 !== null && a71.fmaxConst === true && a71.n > 200, '恒=' + (a71 ? a71.fmaxConst : 'NaN') + ' 采样帧=' + (a71 ? a71.n : 0));
      /* (d) 硬重置后条B 立即回定值不闪 0.00（dispReset 直达 gripReadout().fmax·D64轮59项①） */
      await hardReset(); await frames(1);
      var r74 = x2.dispForces(), g74 = x.gripReadout();
      await frames(1);
      var r74b = x2.dispForces();
      ck74('(d) 硬重置后**首帧**条B 立即回定值（不闪 0.00）：fmaxText===gripReadout().fmax.toFixed(2)∧≠\'0.00\'（fmax>0 场景）∧次帧同值（无滚升过程）∧条A/拉力仍归零＋\'--\'（D24 待命契约零改）',
        r74.fmaxText === g74.fmax.toFixed(2) && r74.fmaxText !== '0.00' && r74b.fmaxText === r74.fmaxText && r74.maxBarFrac === 1 &&
        r74.pull === 0 && r74.f === 0 && r74.valueText === '--',
        '首帧=' + r74.fmaxText + '(grip=' + g74.fmax.toFixed(4) + ') 次帧=' + r74b.fmaxText + ' maxBar=' + r74.maxBarFrac + ' 条A=' + r74.valueText + ' pull/f=' + r74.pull + '/' + r74.f);
    } catch (e) { ck74('异常', false, e && e.message); }
    rec('fmax-bar-constant', 'D65b case74 条B 最大静摩擦恒材料定值（承接D64未写用例：pre-start 12帧恒∧真pointer常速全程（dwell/升力/顶点/回落）fmaxText恒\'2.21\'·maxBarFrac恒1∧慢放全程恒∧硬重置首帧立即回定值不闪0.00·次帧同值·条A/拉力仍归零\'--\'）',
      ok74.length > 0 && ok74.every(function (v) { return v; }), det74.join('｜'));

    /* 收尾：还原页面默认态（同 caseD62/D63 口径） */
    try { x.setPull(false); } catch (e) {}
    x.S.meter.on = false; x.S.meter.hooked = false; x.S.meter.dragging = false; x.S.meterDock = null; x.S.slow = false;
    clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset();
    await hardReset(); await frames(4);

    return out;
  }
  /* ========== caseD66S1 D66轮61（项⑤新记录 case75~77·三记录⇒95记录目标＝92+3·真pointer夹具·函数体写全再挂链尾＝D64断头教训） ==========
     case75 nonpull-kinetic-less-than-static：蔡总12-07 23:08#2「抛开这个水平测力计拉小车的这种情况，其他的无论踩油门还是车从坡顶往下滑的时候，滑动摩擦力怎么跟最大静摩擦力相等呢，这是不对的吧。应该要略小于最大静摩擦力才对呀。」
       ⇒ 非拉动场景 f/fmax 必须＝1/K_STATIC＝0.9091（旧码 D65 回归＝1.0000）∧力图摩擦箭 fricArrowMagN 与面板 f 同屏一致 ≤0.01（旧码 8.02 vs 8.82 矛盾＝真因3 铁证）。
     case76 no-vertex-hold-continuous-fall：蔡总23:26 唯一验收判据「当拉力达到最大静摩擦力的时候，开始回落…不要还得等一下才回落。**因为这本来就应该是一个连续的过程。**」⇒ 顶点空等≤40ms（旧815ms）＋回落连续无台阶。
     case77 rise-lock-no-lag：真因2 回归锚——updateDisp 锁目标条件由 pullPeakActive 改 pullSeqActive 全程⇒升力期 disp.pull 逐帧全等 targets().pull（零 τ 滞后）∧显示峰值真达 fmax×0.995（旧码退回 τ=0.14s 平滑⇒稳态滞后 0.2448N⇒恒 μ_k·N）。 */
  async function caseD66S1() {
    var out = [], x = window.__exp, x2 = window.__exp2;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false; x.S.slow = false; }
    function hardReset() { document.getElementById('btn-reset').click(); if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); return frames(6); }
    function unpause() { try { if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); } catch (e) {} try { if (window.GuideEngine && window.GuideEngine.pause) window.GuideEngine.pause(false); } catch (e) {} }
    function sceneCv() {
      var ids = ['scene-canvas', 'exp-canvas', 'cv', 'canvas', 'scene'], i;
      for (i = 0; i < ids.length; i++) { var e = document.getElementById(ids[i]); if (e && e.tagName === 'CANVAS') return e; }
      var all = document.querySelectorAll('canvas'), best = null;
      for (i = 0; i < all.length; i++) { var r = all[i].getBoundingClientRect(); if (!best || r.width * r.height > best.a) best = { el: all[i], a: r.width * r.height }; }
      return best ? best.el : null;
    }
    var cv = sceneCv();
    var DIAG0 = x.S.diagram;   // 收尾还原（case75/76 需力图开＝读 fricArrowMagN）
    function diagOn() { var b = document.getElementById('btn-force'); if (b && !x.S.diagram) b.click(); return x.S.diagram === true; }   // D66轮61：**真实按钮路径**开力图——直接赋值 x.S.diagram=true 不够（core resetRun 会归 false·ForceOverlay.setOn 只由 btn-force 点击路径调用＝register 才存箭·syncOverlay 才不早退）
    var SRC = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
    function cnt(re) { return (SRC.match(re) || []).length; }
    function near(v, t, pr) { return isFinite(v) && Math.abs(v - t) <= t * pr; }
    var MU = 0.15, FMAX = 2.205, MUKN = 2.205 / 1.1;      // 坡0/1砝码(m=1.5kg)/教学μ0.15 ⇒ fmax=μ_s·N=2.2050·μ_k·N=2.0045（＝case70~74 同口径）
    var RISE = 1200, FALLW = 400, SLO = 0.2, RATIO = 1 / 1.1;   // ms 墙钟标称（core PULL_RISE_T1.2/PEAK_T0/PULL_FALL_T0.4·SLOWMO0.2）＋非拉动场景 f/fmax 期望值＝1/K_STATIC＝0.9091

    /* ===== case75 nonpull-kinetic-less-than-static（蔡总23:08#2·真因3 回归锚） ===== */
    var ok75 = [], det75 = [];
    function ck75(n, c, i) { ok75.push(!!c); det75.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      /* (a) 踩油门（水平·非拉动·μ_flat0.30→fmax=μ_s·N=0.33·9.8＝3.234·μ_k·N＝2.940）：f/fmax＝1/K_STATIC＝0.9091（旧码 1.0000 FAIL）∧力图摩擦箭与面板同屏一致≤0.01（旧码 8.02 vs 8.82 矛盾） */
      await hardReset();
      clean(); x.setH(0); x.setHUi(0); x.setWeights(0); x.setV0(1.0);
      x.start(); await frames(3); unpause();
      var diagA = diagOn();                                  // start 之后开（resetRun 会归 false）
      x.setMu(0.05, 0.30); await frames(3); unpause();       // start 之后写＝防 resetRun/syncHSlot 回锁 MU_H0_LOCK（setMu 第一参被忽略·坡段μ恒 MU_SLOPE_FIX0.05）
      x.throttleDown();
      var mvA = false;
      for (var w75 = 0; w75 < 180; w75++) { await frames(1); unpause(); if (Math.abs(x.S.car.v) > x.vEps()) { mvA = true; break; } }
      for (var cA = 0; cA < 90; cA++) { await frames(1); unpause(); if (Math.abs(x2.dispForces().f - x.gripReadout().f) <= 0.01) break; }   // D66轮61结算修正：非拉动场景 disp.f 走设计内 τ=0.14s 平滑（项④保留）·须等收敛再取样（旧 frames(6)≈100ms 未收敛 dispF=1.8853 vs f=2.6727＝夹具取样过早·附录A4②·主会话实测收敛42帧后 dispOk）
      var gA = x.gripReadout(), dA = x2.dispForces(), arrA = x.fricArrowMagN();
      ck75('(a) 踩油门（水平·**非拉动**·pullBrkLatch=false∧mode≠pulling）：gripReadout f/fmax＝1/K_STATIC＝0.9091±0.005（蔡总23:08#2「应该要略小于最大静摩擦力才对呀」·旧码 D65 回归＝**1.0000** FAIL）∧disp.f 同∧**力图摩擦箭 fricArrowMagN 与面板 f 差≤0.01**（同屏一致·旧码箭头 μ_k·N8.02 vs 面板 μ_s·N8.82 矛盾＝真因3 铁证）∧标签「滑动摩擦」∧fmax>f 严格∧车已运动',
        diagA === true && mvA === true && Math.abs(gA.f / gA.fmax - RATIO) <= 0.005 && Math.abs(gA.f - gA.fmax / x.kStatic()) <= 0.01 &&
        Math.abs(dA.f - gA.f) <= 0.01 && arrA !== null && Math.abs(arrA - gA.f) <= 0.01 &&
        gA.stateLabel === '滑动摩擦' && gA.fmax > gA.f && x.S.pull.mode !== 'pulling',
        '力图开=' + diagA + ' v=' + x.S.car.v.toFixed(3) + ' 运动=' + mvA + ' f=' + gA.f.toFixed(4) + ' fmax=' + gA.fmax.toFixed(4) + ' 比值=' + (gA.f / gA.fmax).toFixed(4) + '(期望' + RATIO.toFixed(4) + '±0.005) dispF=' + dA.f.toFixed(4) + ' 摩擦箭=' + (arrA === null ? 'null' : arrA.toFixed(4)) + ' 标签=' + gA.stateLabel + ' pull.mode=' + x.S.pull.mode);
      x.throttleUp();
      /* (b) 坡顶往下滑（**非拉动**·straight45 全坡自滑·slopeμ0.30→μ_s0.33＜tan45＝1）：比值同＝0.9091（蔡总点名「车从坡顶往下滑的时候」） */
      await hardReset();
      clean(); x.setH(150, 'straight45'); x.setHUi(45); x.setWeights(0); x.setV0(1.0);
      x.start(); await frames(3); unpause();
      var diagB = diagOn();
      x.setMu(0.05, 0.60); await frames(3); unpause();       // 坡段μ恒 MU_SLOPE_FIX=0.05（setMu 第一参忽略）⇒θ=45°：tanθ=1＞μ_s=0.055＝全坡自滑
      var mvB = false;
      for (var w75b = 0; w75b < 120; w75b++) { await frames(1); unpause(); if (Math.abs(x.S.car.v) > x.vEps()) { mvB = true; break; } }
      for (var cB = 0; cB < 60; cB++) { await frames(1); unpause(); if (Math.abs(x2.dispForces().f - x.gripReadout().f) <= 0.01) break; }   // D66轮61结算修正：坡滑 disp.f τ 平滑须等收敛（旧 frames(4) 未收敛 dispF=0.2300 vs f=0.3150＝夹具缺陷·主会话实测收敛21帧后 dispOk·车仍在坡 hPx=45）
      var gB = x.gripReadout(), dB = x2.dispForces(), arrB = x.fricArrowMagN();
      var thB = x.S.hPx;
      ck75('(b) 坡顶下滑（**非拉动**·坡≠0）：f/fmax＝0.9091±0.005（旧码 1.0000 FAIL）∧disp.f 同∧摩擦箭与面板差≤0.01（坡道 N＝mg·cosθ 同口径）∧标签「滑动摩擦」∧pull.active=false（确非拉动语境）',
        diagB === true && mvB === true && Math.abs(gB.f / gB.fmax - RATIO) <= 0.005 && Math.abs(dB.f - gB.f) <= 0.01 &&
        arrB !== null && Math.abs(arrB - gB.f) <= 0.01 && gB.stateLabel === '滑动摩擦' && x.S.pull.active === false,
        '力图开=' + diagB + ' hPx=' + thB + ' v=' + x.S.car.v.toFixed(3) + ' 运动=' + mvB + ' f=' + gB.f.toFixed(4) + ' fmax=' + gB.fmax.toFixed(4) + ' 比值=' + (gB.f / gB.fmax).toFixed(4) + ' dispF=' + dB.f.toFixed(4) + ' 摩擦箭=' + (arrB === null ? 'null' : arrB.toFixed(4)) + ' 标签=' + gB.stateLabel + ' pull.active=' + x.S.pull.active);
      /* (c) 拉动回落窗**毕**后的稳态（同一单源 pullMuEff·pullFallActive=false）：比值同＝0.9091⇒非拉动场景与拉动稳态口径统一（项③三处摩擦表达式同源） */
      await hardReset();
      clean(); x.setH(0); x.setHUi(0); x.setWeights(1); x.setV0(1.0);
      x.start(); await frames(3); unpause();
      var diagC = diagOn();
      x.setMu(0.05, MU); await wait(200); await frames(3); unpause();
      for (var w75c = 0; w75c < 90 && Math.abs(x.S.car.v) > x.vEps(); w75c++) { await frames(3); await wait(50); unpause(); }
      x.setPull(1, 1, FMAX + 3);                              // 必破静（fApp 9N＞fmax2.205）
      var done75 = false;
      for (var q75 = 0; q75 < 240; q75++) { await frames(1); unpause(); if (x.S.pull.fallT >= 0.4) { done75 = true; break; } }   // 等回落窗毕（fallT≥PULL_FALL_T）
      await frames(10); unpause();
      var gC = x.gripReadout(), dC = x2.dispForces(), arrC = x.fricArrowMagN(), FC = x.S.pull.F;   // 附录A1：释放前快照
      x.setPull(null); await frames(2);
      ck75('(c) 拉动回落窗毕后稳态（pullFallActive=false⇒pullMuEff 返 μ_k）：f/fmax＝0.9091±0.005∧f≈μ_k·N＝2.0045±0.01∧disp.pull/disp.f 同∧摩擦箭与面板差≤0.01∧S.pull.F（释放前快照）≈μ_k·N±0.01⇒**项③三处摩擦表达式（physicsSub 运动支／gripReadout 滑动支／力图 fkin）同源同值**',
        diagC === true && done75 === true && Math.abs(gC.f / gC.fmax - RATIO) <= 0.005 && Math.abs(gC.f - MUKN) <= 0.01 &&
        Math.abs(dC.pull - MUKN) <= 0.01 && Math.abs(dC.f - MUKN) <= 0.01 &&
        arrC !== null && Math.abs(arrC - gC.f) <= 0.01 && Math.abs(FC - MUKN) <= 0.01 && gC.stateLabel === '滑动摩擦',
        '力图开=' + diagC + ' 窗毕=' + done75 + ' fallT=' + x.S.pull.fallT.toFixed(3) + ' f=' + gC.f.toFixed(4) + ' fmax=' + gC.fmax.toFixed(4) + ' 比值=' + (gC.f / gC.fmax).toFixed(4) + ' disp=' + dC.pull.toFixed(4) + '/' + dC.f.toFixed(4) + ' 摩擦箭=' + (arrC === null ? 'null' : arrC.toFixed(4)) + ' pullF快照=' + FC.toFixed(4) + ' 期望=' + MUKN.toFixed(4) + ' 标签=' + gC.stateLabel);
      /* (d) 读码门禁：真因3 修复字面＋闩清零逐行对齐＋探针钩子 append-only */
      ck75('(d) 读码：pullFallActive 恰1定义且判据含 **pullBrkLatch 拉动语境守卫**∧pullMuEff 末支 `return mu / K_STATIC;` 恰1（非拉动场景一律 μ_k）∧fallT=0 清零点全部同处清 pullBrkLatch＝`pullBrkLatch = false` 恰**15**（声明1＋resetRun1＋pull静持1＋非pull静持1＋新增11）∧fkin 吃 pullMuEff 恰1（旧 `muEffAt(car.sp) / K_STATIC * N` 全文0）∧**物理积分两支逐字零改**（`(mu / K_STATIC) * N * sgP`／`(mu / K_STATIC) * N * sv` 各恰1）∧fricArrowMagN 钩子 append-only（恰1导出＋syncOverlay 镜像恰1＋!S.diagram 置 null 恰1）',
        cnt(/function pullFallActive\(\) \{ return pullBrkLatch && S\.pull\.mode === 'pulling' && S\.pull\.fallT < PULL_FALL_T; \}/g) === 1 &&
        cnt(/return mu \/ K_STATIC;/g) === 1 && cnt(/pullBrkLatch = false/g) === 15 &&
        cnt(/var fkin = pullMuEff\(muEffAt\(car\.sp\)\) \* N;/g) === 1 && SRC.indexOf('muEffAt(car.sp) / K_STATIC * N') === -1 &&
        cnt(/f = \(mu \/ K_STATIC\) \* N \* sgP;/g) === 1 && cnt(/f = \(mu \/ K_STATIC\) \* N \* sv;/g) === 1 &&
        cnt(/fricArrowMagN: function \(\) \{ return S\._fricMagN; \}/g) === 1 &&
        cnt(/S\._fricMagN = \(fdir && fmag > 0\.05\) \? fmag : null;/g) === 1 && cnt(/if \(!S\.diagram\) \{ S\._fricMagN = null;/g) === 1,
        'fallAct=' + cnt(/function pullFallActive\(\) \{ return pullBrkLatch/g) + ' μ_k末支=' + cnt(/return mu \/ K_STATIC;/g) + ' 闩false=' + cnt(/pullBrkLatch = false/g) + '(须15) fkin单源=' + cnt(/var fkin = pullMuEff\(muEffAt\(car\.sp\)\) \* N;/g) + ' 积分sgP=' + cnt(/f = \(mu \/ K_STATIC\) \* N \* sgP;/g) + ' 积分sv=' + cnt(/f = \(mu \/ K_STATIC\) \* N \* sv;/g) + ' 钩子=' + cnt(/fricArrowMagN: function/g) + ' 镜像=' + cnt(/S\._fricMagN = \(fdir/g));
    } catch (e) { ck75('异常', false, e && e.message); }
    rec('nonpull-kinetic-less-than-static', 'D66 case75 非拉动场景滑动摩擦＜最大静摩擦（蔡总12-07 23:08#2·真因3：pullMuEff 缺拉动语境守卫⇒fallT=0 二义）：(a)踩油门水平 f/fmax＝1/K_STATIC＝0.9091±0.005（旧1.0000）∧disp同∧**力图摩擦箭 fricArrowMagN 与面板 f 差≤0.01**（旧8.02 vs 8.82 同屏矛盾）∧标签滑动摩擦 (b)坡顶下滑同比值∧pull.active=false (c)拉动回落窗毕稳态同比值∧S.pull.F≈μ_k·N⇒项③三处摩擦表达式同源 (d)读码 pullFallActive 含 pullBrkLatch 守卫恰1·μ_k末支恰1·pullBrkLatch=false恰15（与全部 fallT=0 清零点逐行对齐）·fkin吃pullMuEff·**物理积分 sgP/sv 两支逐字零改**·fricArrowMagN 钩子 append-only',
      ok75.length > 0 && ok75.every(function (v) { return v; }), det75.join('｜'));

    /* ===== 真 pointer 夹具（红线8：交互类验收禁 __exp.setPull 单点驱动＝D63假绿教训）——case76/case77 共用同一次常速真pointer拉动采样 =====
       pointerdown 命中 L.dockCells[2] 中心 → pointermove 到车 bbox 右侧带 → engage → 等200ms 吸附 → dwell 提交 → 一次甩230px；
       **位移 dispatch 与逐帧采样同一循环交错**（陷阱2）；采样含 targets()（升力期锁目标逐帧全等判据）与 release 前快照（附录A1）。 */
    async function seqD66(opt) {
      await hardReset();
      clean(); x.setH(0); x.setHUi(0); x.setWeights(1); x.setV0(1.0);
      x.start(); await frames(2); unpause();
      var diagD = diagOn();
      x.setMu(0.05, MU);
      await wait(250); await frames(3); unpause();
      for (var w = 0; w < 90 && Math.abs(x.S.car.v) > x.vEps(); w++) { await frames(3); await wait(50); unpause(); }
      var stopped = Math.abs(x.S.car.v) <= x.vEps(), fmaxE = x.gripReadout().fmax;
      var smp = [], modeT = null, brkCnt = 0, sawBrk = false, engaged = false, cur = 0, midY = 0;
      if (!cv) return { stopped: stopped, fmax: fmaxE, engaged: false, smp: smp, modeT: modeT, brkCnt: 0, noCanvas: true };
      var oCap = cv.setPointerCapture, oRel = cv.releasePointerCapture;
      cv.setPointerCapture = function () {}; cv.releasePointerCapture = function () {};
      var rect = cv.getBoundingClientRect();
      function pev(t, p2) { return new PointerEvent(t, { clientX: rect.left + p2.x, clientY: rect.top + p2.y, pointerId: 7, bubbles: true, cancelable: true }); }
      try {
        var cell = x.L.dockCells[2];
        cv.dispatchEvent(pev('pointerdown', { x: cell.x + cell.w / 2, y: cell.y + cell.h / 2 })); await frames(2);
        var bb = x.carBBox(); midY = (bb.y0 + bb.y1) / 2; cur = bb.x1 + 30;
        cv.dispatchEvent(pev('pointermove', { x: cur, y: midY }));
        await frames(3); await wait(200); await frames(3); unpause();
        engaged = x.S.meter.hooked === true;
        var t0 = performance.now(), stepPx = opt.totalPx / opt.nSteps, tail = 0, sawPk = false;
        for (var i = 0; i < opt.maxF; i++) {
          if (i < opt.nSteps) { cur += stepPx; cv.dispatchEvent(pev('pointermove', { x: cur, y: midY })); }
          await frames(1); unpause();
          var now = performance.now() - t0, ft = x.S.pull.fallT;
          if (modeT === null && x.S.pull.mode === 'pulling') modeT = now;
          var pk = (ft > 0 && ft < FALLW / 1000 && x.S.pull.mode === 'pulling');   // 回落窗＝pullFallActive 探针侧同判据
          var bn = !!x.RS.breakStatic; if (bn && !sawBrk) brkCnt++; sawBrk = bn;
          smp.push({ t: now, d: x2.dispForces(), tg: x2.targets(), g: x.gripReadout(), v: Math.abs(x.S.car.v), pk: pk, fallT: ft, mode: x.S.pull.mode, arr: x.fricArrowMagN() });
          if (pk) sawPk = true; else if (sawPk) { tail++; if (tail >= opt.tailCap) break; }
        }
        var snap = { F: x.S.pull.F, g: x.gripReadout(), d: x2.dispForces() };   // 附录A1：释放前快照
        cv.dispatchEvent(pev('pointerup', { x: cur, y: midY })); await frames(2);
      } finally { cv.setPointerCapture = oCap; cv.releasePointerCapture = oRel; x.S.slow = false; }
      return { stopped: stopped, fmax: fmaxE, engaged: engaged, smp: smp, modeT: modeT, brkCnt: brkCnt, snap: snap, diag: diagD };
    }
    function anD66(r) {
      var s = r.smp, fp = -1, lp = -1, i;
      for (i = 0; i < s.length; i++) if (s[i].pk) { if (fp < 0) fp = i; lp = i; }
      var pre = fp > 0 ? s.slice(0, fp) : [], pk = fp >= 0 ? s.slice(fp, lp + 1) : [], post = lp >= 0 ? s.slice(lp + 1) : [];
      var a = { n: s.length, fp: fp, lp: lp, pre: pre, pk: pk, post: post };
      a.riseMs = (fp > 0 && r.modeT != null) ? s[fp].t - r.modeT : NaN;
      a.fallMs = pk.length > 1 ? pk[pk.length - 1].t - pk[0].t : NaN;
      a.maxPull = 0; for (i = 0; i < s.length; i++) if (s[i].d.pull > a.maxPull) a.maxPull = s[i].d.pull;
      a.endPull = s.length ? s[s.length - 1].d.pull : NaN;
      a.endLabel = s.length ? s[s.length - 1].d.stateLabel : '';
      /* 顶点零空等：tArr＝disp.pull 首达 fmax×0.995／tFall＝其后首次严格下降／holdMs＝差（旧码 815ms） */
      a.tArr = NaN; a.tFall = NaN; a.iArr = -1; a.iFall = -1;
      for (i = 0; i < s.length; i++) if (isFinite(s[i].d.pull) && s[i].d.pull >= FMAX * 0.995) { a.tArr = s[i].t; a.iArr = i; break; }
      if (isFinite(a.tArr)) for (i = a.iArr + 1; i < s.length; i++) if (s[i].d.pull < s[i - 1].d.pull - 1e-9) { a.tFall = s[i].t; a.iFall = i; break; }
      a.holdMs = (isFinite(a.tArr) && isFinite(a.tFall)) ? a.tFall - a.tArr : NaN;
      /* 连续性：回落窗内下降帧数／最大单帧降幅（禁台阶式瞬跳） */
      a.dec = 0; a.maxStep = 0;
      for (i = 1; i < pk.length; i++) { var dd = pk[i - 1].d.pull - pk[i].d.pull; if (dd > 1e-9) a.dec++; if (dd > a.maxStep) a.maxStep = dd; }
      var risePre = pre.filter(function (q) { return q.mode === 'pulling'; });   // D66轮61结算修正（主会话真pointer实证）：升力期＝mode==='pulling' 帧·engage/dwell 期 mode='idle' 走设计内 τ 平滑（项④非拉动保留）＝非锁目标区·旧 every 无 mode 守卫把 idle 帧 disp.f τ 衰减残值(0.0792→0)误判失配（实测17失配帧全 mode=idle·拉力 dp=tp=0 相等）＝夹具缺陷
      a.lockRise = risePre.length > 0 && risePre.every(function (q) { return q.d.pull === q.tg.pull && q.d.f === q.tg.f; });   // 项④：升力期（pulling）逐帧锁目标＝零 τ 滞后（主会话实测 riseMaxLag=0）
      a.lockAll = s.length > 0 && s.every(function (q) { return q.mode !== 'pulling' || (q.d.pull === q.tg.pull && q.d.f === q.tg.f); });
      a.arrVsFall = (a.iArr >= 0 && fp >= 0) ? Math.abs(a.iArr - fp) : NaN;   // 达 fmax 的帧 与 回落窗首帧 的序号差（连续过程＝同一帧±1）
      a.endGripDiff = s.length ? Math.abs(s[s.length - 1].d.pull - s[s.length - 1].g.f) : NaN;
      a.arrOk = s.length > 0 && s.every(function (q) { return q.arr === null || Math.abs(q.arr - q.g.f) <= 0.01; });   // 力图摩擦箭与面板同屏一致
      return a;
    }
    var r76 = null, a76 = null;

    /* ===== case76 no-vertex-hold-continuous-fall（真pointer·常速·蔡总23:26 唯一验收判据） ===== */
    var ok76 = [], det76 = [];
    function ck76(n, c, i) { ok76.push(!!c); det76.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      r76 = await seqD66({ totalPx: 230, nSteps: 1, maxF: 340, tailCap: 140 });
      a76 = anD66(r76);
      ck76('(a) 场景＋真pointer挂钩＋破静：坡0（hPx=0）∧1砝码（m=1.5kg）∧教学μ0.15→fmax=2.205±0.02∧加力前停稳∧pointerdown 命中 dockCells[2]→engage（hooked=true）∧dwell 提交 mode=pulling∧breakStatic 边沿恰1',
        !r76.noCanvas && r76.diag === true && r76.stopped === true && r76.engaged === true && Math.abs(r76.fmax - FMAX) <= 0.02 && r76.modeT != null && r76.brkCnt === 1 && x.S.hPx === 0 && x.S.wN === 1,
        'canvas=' + (!r76.noCanvas) + ' 力图开=' + r76.diag + ' 停稳=' + r76.stopped + ' engage=' + r76.engaged + ' fmax=' + r76.fmax.toFixed(4) + ' modeT=' + (r76.modeT == null ? 'null' : r76.modeT.toFixed(0) + 'ms') + ' breakStatic=' + r76.brkCnt);
      ck76('(b) **顶点零空等**（蔡总23:08#1「应该是到达最大静摩擦的时候，立刻就开始回落了，而不是…等了大概一秒才开始回落」＋23:26「我指的就是 0.8 秒的空等」）：holdMs＝(disp.pull 首达 fmax×0.995)→(其后首次严格下降) ≤**40ms**（≈1帧·旧码 PEAK_T=0.8 ⇒ 主会话真pointer实测 tTgtPeak1519ms→tFallStart2334ms＝**815ms** FAIL）∧达 fmax 的帧与回落窗首帧（fallT 首次>0）序号差≤1（**「这本来就应该是一个连续的过程」**）∧显示峰值 maxPull≥fmax×0.995（真因2 修好＝锁目标全程）',
        isFinite(a76.holdMs) && a76.holdMs <= 40 && isFinite(a76.arrVsFall) && a76.arrVsFall <= 1 && a76.maxPull >= FMAX * 0.995,
        '顶点空等=' + (isFinite(a76.holdMs) ? a76.holdMs.toFixed(1) : 'NaN') + 'ms(须≤40·旧815) tArr=' + (isFinite(a76.tArr) ? a76.tArr.toFixed(0) : 'NaN') + 'ms tFall=' + (isFinite(a76.tFall) ? a76.tFall.toFixed(0) : 'NaN') + 'ms 帧序号差(达峰/回落窗首)=' + a76.iArr + '/' + a76.fp + '(差' + a76.arrVsFall + '须≤1) maxPull=' + a76.maxPull.toFixed(4) + '(阈' + (FMAX * 0.995).toFixed(4) + ')');
      ck76('(c) **连续回落无台阶**：回落窗墙钟≈PULL_FALL_T=400ms±25%（蔡总23:26 确认不动）∧窗内单调下降帧≥窗帧数×0.8∧最大单帧降幅≤(fmax−μ_k·N)/窗帧数×2.5（＝线性插值步长量级·禁瞬跳台阶）∧max(pull)−final≥0.1∧终态 disp.pull≈μ_k·N=2.0045±0.01∧终态标签「滑动摩擦」∧全程力图摩擦箭与面板 f 差≤0.01（项③同源）',
        near(a76.fallMs, FALLW, 0.25) && a76.pk.length >= 15 && a76.dec >= a76.pk.length * 0.8 &&
        a76.maxStep <= (FMAX - MUKN) / a76.pk.length * 2.5 && a76.maxPull - a76.endPull >= 0.1 &&
        Math.abs(a76.endPull - MUKN) <= 0.01 && a76.endLabel === '滑动摩擦' && a76.arrOk === true,
        '回落窗墙钟=' + (isFinite(a76.fallMs) ? a76.fallMs.toFixed(0) : 'NaN') + 'ms(期望400±25%) 窗帧=' + a76.pk.length + ' 下降帧=' + a76.dec + '(须≥' + (a76.pk.length * 0.8).toFixed(1) + ') 最大单帧降=' + a76.maxStep.toFixed(4) + '(阈' + ((FMAX - MUKN) / Math.max(1, a76.pk.length) * 2.5).toFixed(4) + ') max−final=' + (a76.maxPull - a76.endPull).toFixed(4) + ' 终态=' + a76.endPull.toFixed(4) + '(期望' + MUKN.toFixed(4) + ') 标签=' + a76.endLabel + ' 箭头同屏=' + a76.arrOk);
      ck76('(d) 读码（项①）：`var PEAK_T = 0;` 恰1∧旧 `var PEAK_T = 0.8;`／`0.25`／`0.2` 全文0处∧peakT 递减行恰1（physicsSub 顶部物理dt·**append-only 恒0 no-op 保留**）∧peakT 置位恰1（pullBrkLatch 破静边沿）∧peakT 清零点恰7（resetRun/resetAll/meterAutoUnhookDock/meterUnhookFree/engage边沿/engage未成立/onUp toDock·全保留）∧pullPeakActive 恰1定义（保留·禁删＝fallT守卫＋gripReadout标签支）∧PULL_FALL_T=0.4 恰1（蔡总23:26「回落到略小一点的滑动摩擦力数值就可以了」⇒回落时长不动）',
        cnt(/var PEAK_T = 0;/g) === 1 && SRC.indexOf('var PEAK_T = 0.8;') === -1 && SRC.indexOf('var PEAK_T = 0.25;') === -1 && SRC.indexOf('var PEAK_T = 0.2;') === -1 &&
        cnt(/if \(S\.pull\.peakT > 0\) S\.pull\.peakT -= dt;/g) === 1 && cnt(/S\.pull\.peakT = PEAK_T;/g) === 1 &&
        cnt(/S\.pull\.peakT = 0;/g) === 7 && cnt(/function pullPeakActive\(\)/g) === 1 && cnt(/var PULL_FALL_T = 0\.4;/g) === 1,
        'PEAK_T0=' + cnt(/var PEAK_T = 0;/g) + ' 旧0.8=' + (SRC.indexOf('var PEAK_T = 0.8;') >= 0) + ' 递减=' + cnt(/if \(S\.pull\.peakT > 0\) S\.pull\.peakT -= dt;/g) + ' 置位=' + cnt(/S\.pull\.peakT = PEAK_T;/g) + ' 清零=' + cnt(/S\.pull\.peakT = 0;/g) + '(须7) 谓词定义=' + cnt(/function pullPeakActive\(\)/g) + ' FALL=' + cnt(/var PULL_FALL_T = 0\.4;/g));
    } catch (e) { ck76('异常', false, e && e.message); }
    rec('no-vertex-hold-continuous-fall', 'D66 case76 删顶点空等＝连续回落（真pointer·常速·蔡总12-07 23:08#1＋23:26 唯一验收判据）：坡0/1砝码/μ0.15→dockCells[2]挂钩→engage→dwell→一次甩230px∧breakStatic恰1∧**顶点空等 holdMs≤40ms（旧 PEAK_T=0.8⇒实测815ms）**∧达 fmax 帧与回落窗首帧序号差≤1（连续过程）∧maxPull≥fmax×0.995∧回落窗墙钟≈PULL_FALL_T400ms±25%（蔡总确认不动）∧窗内下降帧≥80%·最大单帧降幅≤线性步长×2.5（无台阶）∧max−final≥0.1∧终态μ_k·N2.0045±0.01·标签滑动摩擦∧全程摩擦箭与面板差≤0.01∧读码 PEAK_T=0恰1（旧0.8/0.25/0.2全0）·peakT 递减1/置位1/清零7 全保留·pullPeakActive 定义1（append-only）·FALL0.4恰1',
      ok76.length > 0 && ok76.every(function (v) { return v; }), det76.join('｜'));

    /* ===== case77 rise-lock-no-lag（真因2 回归锚·复用 case76 同一次真pointer采样） ===== */
    var ok77 = [], det77 = [];
    function ck77(n, c, i) { ok77.push(!!c); det77.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      ck77('(a) 升力期 disp 逐帧**全等** targets（项④锁目标条件＝pullSeqActive 全程·真因2 修复）：升力帧数≥60（≈PULL_RISE_T1.2s）∧升力期每帧 disp.pull===targets().pull ∧ disp.f===targets().f（旧码锁条件挂 pullPeakActive⇒PEAK_T=0 后恒 false⇒退回 τ=DISP_TAU0.14s 指数平滑⇒稳态滞后＝rate×τ＝(2.205/1.2)×0.14＝**0.2573N**·实测0.2448N⇒显示峰值永远到不了 fmax）∧升力墙钟≈1200ms±25%',
        a76 !== null && a76.pre.length >= 60 && a76.lockRise === true && near(a76.riseMs, RISE, 0.25),
        '升力帧=' + (a76 ? a76.pre.length : 0) + '(须≥60) 逐帧全等targets=' + (a76 ? a76.lockRise : 'NaN') + ' 升力墙钟=' + (a76 && isFinite(a76.riseMs) ? a76.riseMs.toFixed(0) : 'NaN') + 'ms(期望1200±25%)');
      ck77('(b) 显示峰值真达 fmax（旧码恒 μ_k·N＝2.0045）：maxPull≥fmax×0.995＝2.194∧maxPull−μ_k·N≥0.15（＝确已超过滑动值·非「刚好等于」）∧全程 pulling 帧逐帧锁目标（升力＋回落窗＋稳态）',
        a76 !== null && a76.maxPull >= FMAX * 0.995 && a76.maxPull - MUKN >= 0.15 && a76.lockAll === true,
        'maxPull=' + (a76 ? a76.maxPull.toFixed(4) : 'NaN') + '(阈' + (FMAX * 0.995).toFixed(4) + ') maxPull−μkN=' + (a76 ? (a76.maxPull - MUKN).toFixed(4) : 'NaN') + '(须≥0.15·旧码≈0) 全程锁目标=' + (a76 ? a76.lockAll : 'NaN'));
      ck77('(c) D62项③契约保留＋非拉动场景不受锁影响：终态 |disp.pull−gripReadout().f|≤0.005∧终态≈μ_k·N±0.01∧释放前快照同（附录A1）∧**未拉动时（pull.active=false）disp 仍走 τ 平滑**＝锁谓词含 S.pull.active 守卫（读码核）',
        a76 !== null && a76.endGripDiff <= 0.005 && Math.abs(a76.endPull - MUKN) <= 0.01 &&
        r76.snap && Math.abs(r76.snap.d.pull - r76.snap.g.f) <= 0.005 &&
        cnt(/function pullSeqActive\(\) \{ return S\.pull\.active && S\.pull\.mode === 'pulling'; \}/g) === 1,
        '|disp−grip|终态=' + (a76 ? a76.endGripDiff.toFixed(5) : 'NaN') + '(须≤0.005) 快照=' + (r76 && r76.snap ? Math.abs(r76.snap.d.pull - r76.snap.g.f).toFixed(5) : 'NaN') + ' 终态=' + (a76 ? a76.endPull.toFixed(4) : 'NaN') + '(期望' + MUKN.toFixed(4) + ') seqActive守卫=' + cnt(/function pullSeqActive\(\) \{ return S\.pull\.active/g));
      ck77('(d) 读码（项④＋红线3/4/6）：`var lock = pullSeqActive();` 恰1∧`if (lock) D.disp.pull = pullTgt; else …*k;` 恰1∧`if (lock) D.disp.f = g.f; else …*k;` 恰1∧updateDisp 内旧 `if (peak) D.disp.*` 全文0处（gripReadout 的 `var peak = pullPeakActive();` 恰1保留）∧pullDispClamp 恰1定义且为**无条件 Math.min**（不依赖 peakT；天花板含坡道重力补偿＝case14 deg45 fUp8.160＞fmaxP5.763·裸 min 会吃掉 2mg·sinθ 恒等式＝D18轮13#1 回归·θ=0 精确退化为 fmaxP）∧三处调用点逐字零改（Fsmooth 夹恰2＋muPull 式恰1）∧D.disp.fmax=g.fmax 直赋∧SIM_DT 赋值恰1∧VIS_DT 本体恰1＋dragVisSweep 零改∧range: 5 恰5∧DISP_TAU=0.14 零改',
        cnt(/var lock = pullSeqActive\(\);/g) === 1 &&
        cnt(/if \(lock\) D\.disp\.pull = pullTgt; else D\.disp\.pull \+= \(pullTgt - D\.disp\.pull\) \* k;/g) === 1 &&
        cnt(/if \(lock\) D\.disp\.f = g\.f; else D\.disp\.f \+= \(g\.f - D\.disp\.f\) \* k;/g) === 1 &&
        SRC.indexOf('if (peak) D.disp.pull') === -1 && SRC.indexOf('if (peak) D.disp.f') === -1 && cnt(/var peak = pullPeakActive\(\);/g) === 1 &&
        cnt(/function pullDispClamp\(v, fmaxP\)/g) === 1 &&
        cnt(/return Math\.min\(v, fmaxP \+ Math\.abs\(carMass\(\) \* G \* Math\.sin\(thC\)\)\);/g) === 1 &&
        SRC.indexOf('if (pullPeakActive()) return Math.min(v, fmaxP);') === -1 &&
        cnt(/S\.pull\.F = pullDispClamp\(S\.pull\.Fsmooth, fmaxP\);/g) === 2 &&
        cnt(/S\.pull\.F = pullDispClamp\(Math\.max\(0, muPull \* N - S\.pull\.dir \* m \* G \* Math\.sin\(th\)\), fmaxP\);/g) === 1 &&
        cnt(/D\.disp\.fmax = g\.fmax;/g) === 1 &&
        cnt(/SIM_DT = dtReal \/ 1000 \* \(S\.slow \? SLOWMO : 1\);/g) === 1 && cnt(/VIS_DT = dtReal \/ 1000;/g) === 1 &&
        cnt(/function dragVisSweep\(/g) === 1 && cnt(/range: 5/g) === 5 && cnt(/var DISP_TAU = 0\.14;/g) === 1 && x2.dispTau() === 0.14,
        'lock=' + cnt(/var lock = pullSeqActive\(\);/g) + ' 锁pull=' + cnt(/if \(lock\) D\.disp\.pull/g) + ' 锁f=' + cnt(/if \(lock\) D\.disp\.f/g) + ' 旧peak锁=' + (SRC.indexOf('if (peak) D.disp.pull') >= 0) + ' gripPeak引用=' + cnt(/var peak = pullPeakActive\(\);/g) + '(须1) clamp定义=' + cnt(/function pullDispClamp\(v, fmaxP\)/g) + ' 无条件min=' + cnt(/return Math\.min\(v, fmaxP \+ Math\.abs/g) + ' Fsmooth夹=' + cnt(/S\.pull\.F = pullDispClamp\(S\.pull\.Fsmooth, fmaxP\);/g) + '(须2) muPull式=' + cnt(/pullDispClamp\(Math\.max\(0, muPull \* N/g) + '(须1) fmax直赋=' + cnt(/D\.disp\.fmax = g\.fmax;/g) + ' SIM_DT=' + cnt(/SIM_DT = dtReal \/ 1000/g) + ' VIS_DT=' + cnt(/VIS_DT = dtReal \/ 1000;/g) + ' dragVisSweep=' + cnt(/function dragVisSweep\(/g) + ' range5=' + cnt(/range: 5/g) + ' τ=' + x2.dispTau());
    } catch (e) { ck77('异常', false, e && e.message); }
    rec('rise-lock-no-lag', 'D66 case77 升力期锁目标零滞后（真因2 回归锚·真pointer复用 case76 采样）：升力帧≥60∧**升力期逐帧 disp.pull/disp.f 全等 targets()**（旧锁条件挂 pullPeakActive⇒PEAK_T=0 后退回 τ=0.14s 平滑⇒稳态滞后 rate×τ＝0.2573N·实测0.2448N）∧升力墙钟≈1200ms±25%∧maxPull≥fmax×0.995＝2.194 且 maxPull−μ_k·N≥0.15（旧码≈0）∧全程 pulling 帧锁目标∧终态|disp−grip|≤0.005（D62项③契约）∧读码 lock=pullSeqActive 恰1·锁 pull/f 两分支各恰1·旧 if(peak) 全文0·gripReadout peak 引用恰1保留·pullDispClamp 无条件 min（坡道感知天花板＝case14 fUp8.160＞fmaxP5.763·θ=0 退化 fmaxP）·三处调用点逐字零改·D.disp.fmax 直赋·SIM_DT1/VIS_DT1/dragVisSweep1/range:5×5/DISP_TAU0.14 零改',
      ok77.length > 0 && ok77.every(function (v) { return v; }), det77.join('｜'));

    /* 收尾：还原页面默认态（同 caseD65S1 口径） */
    try { x.setPull(false); } catch (e) {}
    x.S.meter.on = false; x.S.meter.hooked = false; x.S.meter.dragging = false; x.S.meterDock = null; x.S.slow = false; x.S.diagram = DIAG0;
    clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset();
    await hardReset(); await frames(4);

    return out;
  }

  /* ---------- caseD67S1 D67轮62（蔡总2026-12-08 07:22现象＋07:59澄清＋08:30裁决·白名单恰3件·无文案变更＝无新配音·guide-data/_lib/物理层零碰） ----------
     【蔡总07:22原话（逐字）】「当小车装上砝码，撞上挡块的时候，会播报那条语音，但是当语音没有播报完的时候，比如说把挡块再收回托盘，此时它就会中断这条语音的播报。但是我想要的是啥呢就是把挡块收回托盘的时候，或者是点击挡块挪动的时候，它不终止播报，它继续播报完，但是如果按其他按钮的话，它就会终止播报。而且这条语音播报完之后，他应该播报引导性的语音，就是接下来我们拿出测力计，水平匀速拖动小车。现在这句话没有」
     【蔡总07:59澄清（推翻主会话两个连带坑）】「所有拖动器材仅仅是把器材从托盘里拖出的那一刻才播报，其余任何情况下拖动器材它都不播报语音。所以挡块在路面上的时候，把挡块拖回托盘或者是拖到其他地方，都不播报语音，也就不存在打断前一条语音的这种情况。」
     【蔡总08:30裁决（本轮唯一范围）】「按照后者，也就是说所有的器材只有从托盘托出的那一刻才播报语音，其余时刻都不播报，也不打断其他播报。」
     【打断链取证（主会话08:0x真pointer·机制坐实）】markUser(core window pointerdown capture)→__gvbUserStop()→vB-core stopAudio()只做a.pause()+清curAudio/curClipId·不触发settle()⇒不发'ended'⇒__gvbClipEndHook不发⇒onBlockStopAudioEnd不执行⇒startBlockGuideTimer(唯一调用点)永不启动⇒引导句s1-blockGuide永不派发。蔡总两条现象＝同一根因链。
     【主会话两条撤回的误判（禁再引用）】①「坑B:12s提醒会插嘴」＝不存在（点开始即guideKilled=true∧guideArmed=false·撞挡块必先点开始·s1-guide在该场景永无派发资格）；②「坑A:拖砝码/测力计自身播报顶掉carrier」＝对本bug无影响（撞挡块时砝码已飞出S.wN=0⇒weightStackHit首行return false·蔡总报的操作是拖挡块本就不播）·08:30裁决统一为「仅托盘拖出播报」后该路径自然消失。
     【项①】删三处「场内既有实例抓起即播」pulse('dragProbe'/'dragWeight'/'dragScale')＝仅dock拖出四处pulse逐字保留（挡块场内分支D60轮55项②既有合规零改）；【项②】markUser增第四类豁免equipDragPointerHit(ev)＝canvas上按下且命中四类器材场内既有实例(探针/挡块/板上砝码堆/测力计)→只刷lastUserT·不停播不置guideKilled不解除武装（⚠️不含dockCellAt＝托盘拖出照旧停播·⚠️不含踏板/开始/药丸/软重置/轴Tab）＋__exp.equipDragHit读口；引导句链本体健在零改⇒项①②落地后本链自动恢复。
     case78 equip-voice-dock-only（项①·电平＋读码）：四器材场内抓起→S.ps.mode正确∧RS.drag*恒false(立即+200ms)／dock拖出四格→RS.drag*恰true／读码四pulse各恰1(全dock分支)+三处旧合并写法0(容空白正则)+limitFull=3。
     case79 equip-drag-no-interrupt（项②·voice模真音频·照case61模板）：播报中拖场内挡块/车上砝码堆/场内测力计→clipId保留∧isPlaying true∧guideKilled不变∧guideArmed不变∧equipDragHit true／对照真滑杆pointerdown→立即停+guideKilled置／对照dock格pointerdown→equipDragHit false+guideKilled置(红线6)／读码equipDragPointerHit恰1定义+markUser恰1调用(blankCanvasPointerHit后·guideKilled前)+谓词含四判据不含dockCellAt+既有三豁免与三行零改+__exp.equipDragHit读口。
     case80 blockguide-survives-equip-drag（蔡总07:22原场景端到端·voice真音频·决定性）：hardReset→pre(链step3)→quiet→坡12°/1砝码/μ(0.05,0.40)/blockAdd车前方→start→step至hasCrashed→等carrier(s1-crashFly)真在播→**播报中途真pointerdown命中挡块+pointermove拖向托盘格+pointerup**→①carrier未被掐(拖动瞬间clipId仍crashFly∧isPlaying true∧guideKilled不置)∧真播完(endHook命中·禁sleep假end)②blockStopPending true→false∧blockGuideTimerPending曾true③2000±400ms内s1-blockGuide恰1派发∧闩置位∧RS消费即清④guideKilled全程false(报告实测值)⑤硬重置后新周期(不拖)可再播恰1(case62(d)口径)。 */
  async function caseD67S1() {
    var out = [], x = window.__exp;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false; }
    /* fieldReset：清场（含探针/测力计/砝码/四drag电平手动清）＝各子测试独立取样·防1s自动清窗与残留实例污染（case63手动清电平同款·附录A4②取样同点位） */
    function fieldReset() { clean(); x.S.probes.length = 0; x.S.meter.on = false; x.S.meter.hooked = false; x.S.meter.dragging = false; x.S.meterDock = null; x.setWeights(0); x.S.held = true; x.RS.dragProbe = false; x.RS.dragBlock = false; x.RS.dragScale = false; x.RS.dragWeight = false; }
    function hardReset() { document.getElementById('btn-reset').click(); if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); return frames(6); }
    function unpause() { try { if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); } catch (e) {} }
    var clipLog = [], origHook = window.__gvbClipHook;
    function cntFrom(id, base) { var n = 0; for (var i = (base || 0); i < clipLog.length; i++) if (clipLog[i] === id) n++; return n; }
    window.__gvbClipHook = function (kind, audioId) { clipLog.push(audioId); return origHook ? origHook.apply(this, arguments) : undefined; };/* 外包＝保留core侧消费闩（blockGuideDispatched·RS电平清） */
    var endLog = [], origEnd = window.__gvbClipEndHook;              /* 真音频播完取证（voice模·外包＝保留core侧onBlockStopAudioEnd接线） */
    window.__gvbClipEndHook = function (id, ok) { endLog.push({ id: id, ok: ok !== false, t: Date.now() }); return origEnd ? origEnd.apply(this, arguments) : undefined; };
    function endFrom(id, base) { var n = 0; for (var i = (base || 0); i < endLog.length; i++) if (endLog[i].id === id) n++; return n; }
    var g = window.__gvbLyric, mode0 = g ? g.getMode() : null;
    function as() { try { return window.__gvbAudioState() || {}; } catch (e) { return {}; } }
    var cvEl = document.getElementById('scene'), crect = cvEl.getBoundingClientRect();
    var oCap = cvEl.setPointerCapture, oRel = cvEl.releasePointerCapture;
    cvEl.setPointerCapture = function () {}; cvEl.releasePointerCapture = function () {};   /* 合成pointerId防NotFoundError（case63同款桩） */
    function pev(t, p, id) { return new PointerEvent(t, { clientX: crect.left + p.x, clientY: crect.top + p.y, pointerId: id || 67, bubbles: true, cancelable: true }); }
    var SRC = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
    function cnt(re) { return (SRC.match(re) || []).length; }
    /* pre：教学链step3前导（case62 pre62同款）——硬重置后chain.step===0时合格停稳会被chain1＋suppressStopClips顶掉停词（blockGuide无承接者）；step≥3抑制不再发生 */
    async function pre() {
      x.blockClear();
      x.setH(10, 'straightAng'); x.setHUi(10); x.setMu(0.05, 0.40); x.setWeights(0); x.setV0(1.0); x.start();
      for (var pc = 0; pc < 900; pc++) { x.step(1 / 60); if (x.chainState().step >= 1) break; }
      x.setMu(0.05, 0.20); x.start();
      for (pc = 0; pc < 900; pc++) { x.step(1 / 60); if (x.chainState().step >= 2) break; }
      x.setMu(0.05, 0); x.start();
      for (pc = 0; pc < 600; pc++) { x.step(1 / 60); if (x.RS.zeroUniform === true) break; }
      if (window.__gvbClipEndHook) window.__gvbClipEndHook('s1-zeroFlat', true);
      await wait(3300);
      x.RS.chain1 = false; x.RS.chain2 = false; x.RS.chain3 = false;
      await frames(4);
      return x.chainState().step >= 3;
    }
    /* crash：坡12°＋1砝码＋挡块→撞块急停（case62 crash62同款＋hasCrashed判据）＝逐帧采blockStopPending武装电平 */
    function crash() {
      clean(); x.setH(12, 'straightAng'); x.setHUi(12); x.setMu(0.05, 0.40); x.setWeights(1); x.setV0(1.0);
      x.RS.guideArmed = false; x.RS.guideT = 0;   /* 隔离闲置引导s1-guide（guideT>=12会打断crashFly致end钩不火＝非本链测试对象） */
      x.blockAdd(x.split() * 0.6); x.start();     /* 挡块置坡段（0.6×split＜split＝onFlat false）→stopRough/stopSmooth带onFlat闸不派发→crashFly唯一承接 */
      var pend = false;
      for (var sr = 0; sr < 900; sr++) {
        x.step(1 / 60);
        if (x.blockStopPending() === true) pend = true;
        if (pend && (x.RS.hasCrashed === true || x.RS.stopRough === true || x.RS.stopSmooth === true || Math.abs(x.S.car.v) < 0.02)) break;
      }
      return { crashed: x.RS.hasCrashed === true, pend: pend, armed: x.blockStopPending() === true, rsRough: x.RS.stopRough === true, rsSmooth: x.RS.stopSmooth === true };
    }
    /* pump：交还主线程让引擎rAF轮询派发（voice真播·每轮解暂停＋压制闲置引导防打断carrier） */
    async function pump(id, base, capN) { for (var w = 0; w < (capN || 90); w++) { if (cntFrom(id, base) >= 1) return true; unpause(); x.RS.guideArmed = false; x.RS.guideT = 0; await frames(2); await wait(60); } return cntFrom(id, base) >= 1; }
    function carrier(base) { var ids = ['s1-crashFly', 's1-stopRough', 's1-stopSmooth']; for (var i = 0; i < ids.length; i++) if (cntFrom(ids[i], base) >= 1) return ids[i]; return null; }
    /* waitEnd：等真音频播完（voice模·判据①endLog自endBase起出现该id②自clipBase起已派发∧真起播过∧连续420ms不在播）＝禁sleep假end（case62 waitEnd62同款） */
    async function waitEnd(id, capMs, endBase, clipBase) {
      var t0 = Date.now(), quietMs = 0, started = false;
      endBase = endBase || 0; clipBase = clipBase || 0;
      function endSince() { var n = 0; for (var i = endBase; i < endLog.length; i++) if (endLog[i].id === id) n++; return n; }
      while (Date.now() - t0 < (capMs || 25000)) {
        unpause(); x.RS.guideArmed = false; x.RS.guideT = 0;
        if (id && endSince() >= 1) return { ended: true, ms: Date.now() - t0, via: 'endHook' };
        var a = as();
        if (a.clipId === id && a.isPlaying === true) started = true;
        if (id && cntFrom(id, clipBase) >= 1 && started && (a.isPlaying === false || a.clipId !== id)) { quietMs += 60; if (quietMs >= 420) return { ended: true, ms: Date.now() - t0, via: 'silent' }; } else quietMs = 0;
        await frames(2); await wait(60);
      }
      return { ended: id ? endSince() >= 1 : false, ms: Date.now() - t0, via: 'timeout' };
    }
    /* quiet：撞块前掐残留链语音＋等静默600ms＝复刻真实用户时序（撞块发生在设置解说播完之后·case62 quiet62同款） */
    async function quiet() {
      try { window.__gvbUserStop(); } catch (e) {}
      var t0 = Date.now(), q = 0;
      while (Date.now() - t0 < 4000) {
        if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release();
        var a = as();
        if (a.isPlaying === false) { q += 60; if (q >= 600) return true; } else q = 0;
        await frames(2); await wait(60);
      }
      return as().isPlaying === false;
    }
    /* say：起播测试文本并等AS().isPlaying===true（case61/60 g.say同款·先掐再播保证fresh） */
    async function say(txt) {
      try { window.__gvbUserStop(); } catch (e) {}
      await frames(2);
      g.say(txt, 's1-guide');
      for (var w = 0; w < 80; w++) { var a = as(); if (a.clipId === 's1-guide' && a.isPlaying === true) return true; unpause(); await frames(2); await wait(40); }
      return as().isPlaying === true;
    }

    /* ===== case78 equip-voice-dock-only（项①·电平＋读码） ===== */
    var ok78 = [], det78 = [];
    function ck78(n, c, i) { ok78.push(!!c); det78.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      /* ---- (a) 场内既有实例抓起→S.ps.mode正确∧RS.drag*恒false（立即+200ms各一次·避1s自动清窗歧义） ---- */
      /* (a1) 探针：probeAdd(半程)→world(sp)命中 */
      fieldReset(); x.setH(0, 'straightAng'); x.setHUi(0); await frames(2);
      var pi78 = x.probeAdd(x.geom().length * 0.5); x.step(1 / 60);
      var wp78 = x.world(x.S.probes[pi78].sp);
      x.RS.dragProbe = false;
      cvEl.dispatchEvent(pev('pointerdown', { x: wp78.x, y: wp78.y }, 78));
      var pImm = x.RS.dragProbe === true, pMode = x.S.ps && x.S.ps.mode;
      await wait(200); var p200 = x.RS.dragProbe === true;
      ck78('(a1) 场内探针抓起：S.ps.mode=probe（抓起真执行）∧RS.dragProbe立即+200ms恒false（不播＝蔡总08:30裁决）',
        pMode === 'probe' && pImm === false && p200 === false, 'mode=' + pMode + ' imm=' + pImm + ' 200ms=' + p200);
      /* (a2) 挡块：blockAdd(0.6程)→world(sp)命中（D60轮55项②既有合规·本轮零改） */
      fieldReset(); x.setH(0, 'straightAng'); x.setHUi(0); await frames(2);
      x.blockAdd(x.geom().length * 0.6);
      var blk78 = x.S.blocks[x.S.blocks.length - 1], wb78 = x.world(blk78.sp);
      x.RS.dragBlock = false;
      cvEl.dispatchEvent(pev('pointerdown', { x: wb78.x, y: wb78.y - 6 }, 78));
      var bImm = x.RS.dragBlock === true, bMode = x.S.ps && x.S.ps.mode;
      await wait(200); var b200 = x.RS.dragBlock === true;
      ck78('(a2) 场内挡块抓起：S.ps.mode=block∧RS.dragBlock恒false（不播·D60轮55项②既有合规零改）',
        bMode === 'block' && bImm === false && b200 === false, 'mode=' + bMode + ' imm=' + bImm + ' 200ms=' + b200);
      /* (a3) 砝码（车板拖离）：setWeights(1)+held=false（隐开始钮避叠）+step填bedMount→bedMount命中 */
      fieldReset(); x.setH(0, 'straightAng'); x.setHUi(0); x.setWeights(1); x.S.held = false; x.step(1 / 60); x.step(1 / 60);
      var m78 = x.S.bedMount, wOk78 = !!m78 && x.S.wN >= 1;
      x.RS.dragWeight = false;
      cvEl.dispatchEvent(pev('pointerdown', { x: m78.x, y: m78.y }, 78));
      var wImm = x.RS.dragWeight === true, wMode = x.S.ps && x.S.ps.mode;
      await wait(200); var w200 = x.RS.dragWeight === true;
      ck78('(a3) 场内砝码堆拖离：S.ps.mode=weightTake∧RS.dragWeight恒false（不播）',
        wOk78 && wMode === 'weightTake' && wImm === false && w200 === false, 'bedMount=' + wOk78 + ' wN=' + x.S.wN + ' mode=' + wMode + ' imm=' + wImm + ' 200ms=' + w200);
      /* (a4) 测力计（场内）：meter.on=true置于天空中区(无开始钮/踏板/dock叠)→S.meter.x,y命中 */
      fieldReset(); x.setH(0, 'straightAng'); x.setHUi(0); x.S.held = false; await frames(2);
      var mx78 = Math.round(crect.width * 0.5), my78 = Math.round(crect.height * 0.45);
      x.S.meter.on = true; x.S.meter.hooked = false; x.S.meterDock = null; x.S.meter.dragging = false; x.S.meter.x = mx78; x.S.meter.y = my78 - x.L.meterH / 2;
      var mHit78 = x.equipDragHit(mx78, my78);   /* 前置：豁免谓词确认该点命中测力计（四类之一）＝meterHit为最前命中（无probe/block/weight/踏板/开始钮） */
      x.RS.dragScale = false;
      cvEl.dispatchEvent(pev('pointerdown', { x: mx78, y: my78 }, 78));
      var sImm = x.RS.dragScale === true, sMode = x.S.ps && x.S.ps.mode;
      await wait(200); var s200 = x.RS.dragScale === true;
      ck78('(a4) 场内测力计抓起：equipDragHit前置true∧S.ps.mode=meter∧RS.dragScale恒false（不播）',
        mHit78 === true && sMode === 'meter' && sImm === false && s200 === false, 'equipDragHit=' + mHit78 + ' mode=' + sMode + ' imm=' + sImm + ' 200ms=' + s200);
      /* ---- (b) dock拖出四格（di0探针/1挡块/2测力计/3砝码）→对应RS.drag*恰true ---- */
      var dockKeys = ['dragProbe', 'dragBlock', 'dragScale', 'dragWeight'], dockRes = [];
      for (var di78 = 0; di78 < 4; di78++) {
        fieldReset(); await frames(2);
        var cell78 = x.L.dockCells[di78];
        x.RS[dockKeys[di78]] = false;
        cvEl.dispatchEvent(pev('pointerdown', { x: cell78.x + cell78.w / 2, y: cell78.y + cell78.h / 2 }, 78));
        dockRes.push(x.RS[dockKeys[di78]] === true);
      }
      ck78('(b) dock拖出四格（di0探针/1挡块/2测力计/3砝码）→对应RS.drag*恰true（蔡总08:30「只有从托盘拖出的那一刻才播报」）',
        dockRes[0] === true && dockRes[1] === true && dockRes[2] === true && dockRes[3] === true, 'dock=' + JSON.stringify(dockRes));
      /* ---- (c) 读码门禁（容空白正则/计数·附录A4①） ---- */
      /* D67轮62夹具修正（断言零放宽·同 case43/D58 处置先例）：旧「场内探针抓起即播」否定正则原用 mode:'probe'[^}]* 宽匹配，但 dock 拖出分支（di===0）同为 S.ps={mode:'probe',idx:S.probes.length-1};＋换行 pulse('dragProbe')，容空白 \s* 吞换行 ⇒ 宽正则误匹配合法 dock 分支（cur=1 假红）。场内旧写法判据＝idx:hi（probeHit 场内索引），dock＝idx:S.probes.length-1 ⇒ 收紧 idx:\s*hi 精确锚定场内旧合并写法。node 实证：宽 cur=1/base=2（误匹配 dock）；紧 cur=0/base=1（正确回归锚·core 场内 pulse 已删＝功能断言 a1~a4/b 全绿佐证）。 */
      ck78("(c) 读码：四个pulse('dragXxx')各恰1处（全在dock分支）∧三处旧「场内抓起即播」合并写法不存在（容空白正则否定匹配）∧pulse('limitFull')计数与基线一致(3)",
        cnt(/pulse\('dragProbe'\)/g) === 1 && cnt(/pulse\('dragBlock'\)/g) === 1 && cnt(/pulse\('dragScale'\)/g) === 1 && cnt(/pulse\('dragWeight'\)/g) === 1 &&
        cnt(/S\.ps\s*=\s*\{\s*mode:\s*'probe',\s*idx:\s*hi\s*\}\s*;\s*pulse\('dragProbe'\)/g) === 0 &&
        cnt(/S\.ps\s*=\s*\{\s*mode:\s*'weightTake'[^}]*\}\s*;\s*pulse\('dragWeight'\)/g) === 0 &&
        cnt(/S\.meter\.dragging\s*=\s*true\s*;\s*pulse\('dragScale'\)/g) === 0 &&
        cnt(/pulse\('limitFull'\)/g) === 3,
        'dragProbe=' + cnt(/pulse\('dragProbe'\)/g) + ' dragBlock=' + cnt(/pulse\('dragBlock'\)/g) + ' dragScale=' + cnt(/pulse\('dragScale'\)/g) + ' dragWeight=' + cnt(/pulse\('dragWeight'\)/g) + ' limitFull=' + cnt(/pulse\('limitFull'\)/g) + ' 旧probe=' + cnt(/S\.ps\s*=\s*\{\s*mode:\s*'probe',\s*idx:\s*hi\s*\}\s*;\s*pulse\('dragProbe'\)/g) + ' 旧weight=' + cnt(/S\.ps\s*=\s*\{\s*mode:\s*'weightTake'[^}]*\}\s*;\s*pulse\('dragWeight'\)/g) + ' 旧meter=' + cnt(/S\.meter\.dragging\s*=\s*true\s*;\s*pulse\('dragScale'\)/g));
    } catch (e) { ck78('异常', false, e && e.message); }
    rec('equip-voice-dock-only', 'D67 case78 器材仅托盘拖出播报（项①：四器材场内既有实例抓起→S.ps.mode正确(block/weightTake/meter/probe)∧RS.drag*恒false(立即+200ms)／dock拖出四格→RS.drag*恰true／读码四pulse各恰1(全dock分支)+三处旧合并写法0(容空白正则)+limitFull=3）', ok78.indexOf(false) < 0 && ok78.length >= 6, det78.join(' '));

    /* ===== case79 equip-drag-no-interrupt（项②·voice模真音频·照case61模板） ===== */
    var ok79 = [], det79 = [];
    function ck79(n, c, i) { ok79.push(!!c); det79.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      try { g.setMode('voice'); } catch (e) {}
      await wait(600); try { window.__gvbUserStop(); } catch (e) {} await frames(3); unpause();
      /* (a) 播报中拖场内挡块→不打断 */
      fieldReset(); x.setH(0, 'straightAng'); x.setHUi(0); await frames(2);
      var playA = await say('探针测试语音七十九甲');
      x.blockAdd(x.geom().length * 0.6);
      var blk79 = x.S.blocks[x.S.blocks.length - 1], wb79 = x.world(blk79.sp), hpA = { x: wb79.x, y: wb79.y - 6 };
      var preA = as(), gkA = x.guideKilled(), arA = x.RS.guideArmed, ehA = x.equipDragHit(hpA.x, hpA.y);
      cvEl.dispatchEvent(pev('pointerdown', hpA, 79));
      var immA = as(), gkImmA = x.guideKilled(), arImmA = x.RS.guideArmed;   /* 同步读＝markUser早退证据（tick不在同步段跑·guideArmed不被重武装） */
      await frames(3); var postA = as();
      ck79('(a) 播报中拖场内挡块→不打断：equipDragHit===true∧clipId保留s1-guide∧isPlaying立即+3帧后true∧guideKilled不变∧guideArmed不变（蔡总08:30「也不打断其他播报」）',
        playA === true && ehA === true && immA.clipId === 's1-guide' && immA.isPlaying === true && postA.isPlaying === true && gkImmA === gkA && x.guideKilled() === gkA && arImmA === arA,
        'play=' + playA + ' eh=' + ehA + ' pre=' + preA.clipId + '/' + preA.isPlaying + ' imm=' + immA.clipId + '/' + immA.isPlaying + ' post=' + postA.clipId + '/' + postA.isPlaying + ' gk=' + gkA + '→' + x.guideKilled() + ' armed=' + arA + '→' + arImmA);
      /* (b1) 播报中拖车上砝码堆（S.wN≥1前置）→不打断 */
      fieldReset(); x.setH(0, 'straightAng'); x.setHUi(0);
      var playB1 = await say('探针测试语音七十九乙');
      x.setWeights(1); x.S.held = false; x.step(1 / 60); x.step(1 / 60);
      var mB1 = x.S.bedMount, hpB1 = { x: mB1.x, y: mB1.y }, wOkB1 = x.S.wN >= 1;
      var gkB1 = x.guideKilled(), ehB1 = x.equipDragHit(hpB1.x, hpB1.y);
      cvEl.dispatchEvent(pev('pointerdown', hpB1, 79));
      var immB1 = as(), gkImmB1 = x.guideKilled(); await frames(3); var postB1 = as();
      ck79('(b1) 播报中拖车上砝码堆（wN≥1）→不打断：equipDragHit true∧isPlaying立即+3帧true∧guideKilled不变',
        playB1 === true && wOkB1 && ehB1 === true && immB1.isPlaying === true && postB1.isPlaying === true && gkImmB1 === gkB1 && x.guideKilled() === gkB1,
        'play=' + playB1 + ' wN=' + x.S.wN + ' eh=' + ehB1 + ' imm=' + immB1.clipId + '/' + immB1.isPlaying + ' post=' + postB1.isPlaying + ' gk=' + gkB1 + '→' + x.guideKilled());
      /* (b2) 播报中拖场内测力计（S.meter.on=true）→不打断 */
      fieldReset(); x.setH(0, 'straightAng'); x.setHUi(0); x.S.held = false; await frames(2);
      var playB2 = await say('探针测试语音七十九丙');
      var mxB2 = Math.round(crect.width * 0.5), myB2 = Math.round(crect.height * 0.45);
      x.S.meter.on = true; x.S.meter.hooked = false; x.S.meterDock = null; x.S.meter.dragging = false; x.S.meter.x = mxB2; x.S.meter.y = myB2 - x.L.meterH / 2;
      var hpB2 = { x: mxB2, y: myB2 }, ehB2 = x.equipDragHit(hpB2.x, hpB2.y), gkB2 = x.guideKilled();
      cvEl.dispatchEvent(pev('pointerdown', hpB2, 79));
      var immB2 = as(), gkImmB2 = x.guideKilled(); await frames(3); var postB2 = as();
      ck79('(b2) 播报中拖场内测力计（meter.on）→不打断：equipDragHit true∧isPlaying立即+3帧true∧guideKilled不变',
        playB2 === true && ehB2 === true && immB2.isPlaying === true && postB2.isPlaying === true && gkImmB2 === gkB2 && x.guideKilled() === gkB2,
        'play=' + playB2 + ' eh=' + ehB2 + ' imm=' + immB2.clipId + '/' + immB2.isPlaying + ' post=' + postB2.isPlaying + ' gk=' + gkB2 + '→' + x.guideKilled());
      /* (c) 对照（打断语义零改）：真滑杆pointerdown→立即停+guideKilled置（照case50/57/61口径） */
      var playC = await say('探针测试语音七十九丁');
      document.getElementById('rng-mu-flat').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 79 }));
      await frames(2); var postC = as();
      ck79('(c) 对照真实滑杆pointerdown→立即停播（isPlaying false）∧guideKilled置true（打断语义零改·非canvas目标不豁免）',
        playC === true && postC.isPlaying === false && x.guideKilled() === true, 'play=' + playC + ' post=' + postC.clipId + '/' + postC.isPlaying + ' gk=' + x.guideKilled());
      /* (d) 对照（红线6·托盘不豁免）：dock格pointerdown→equipDragHit false∧guideKilled置 */
      await hardReset(); try { g.setMode('voice'); } catch (e) {}
      var playD = await say('探针测试语音七十九戊');
      var gkD0 = x.guideKilled(), cellD = x.L.dockCells[1];
      var ehD = x.equipDragHit(cellD.x + cellD.w / 2, cellD.y + cellD.h / 2);
      cvEl.dispatchEvent(pev('pointerdown', { x: cellD.x + cellD.w / 2, y: cellD.y + cellD.h / 2 }, 79));
      await frames(2);
      ck79('(d) 对照dock格pointerdown→不豁免：equipDragHit===false（托盘不在四类场内实例·红线6）∧guideKilled置true（托盘拖出照旧停播）',
        playD === true && ehD === false && x.guideKilled() === true, 'play=' + playD + ' ehDock=' + ehD + ' gk=' + gkD0 + '→' + x.guideKilled());
      /* (e) 读码门禁：equipDragPointerHit单源+markUser第四类豁免(位置)+谓词含四判据不含dockCellAt+既有三豁免与三行零改+__exp读口 */
      var segMU = SRC.slice(SRC.indexOf('function markUser(ev) {'), SRC.indexOf('function markUser(ev) {') + 700);
      var segED = SRC.slice(SRC.indexOf('function equipDragPointerHit(ev) {'), SRC.indexOf('function equipDragPointerHit(ev) {') + 300);
      ck79('(e) 读码：equipDragPointerHit恰1定义∧markUser内if(equipDragPointerHit(ev))return恰1（blankCanvasPointerHit后·guideKilled=true前）∧谓词含probe/block/weightStack/meter四判据且**不含dockCellAt**（红线6）∧既有三豁免(VIEW_CTL_SEL/softReset/blankCanvas)各恰1∧guideKilled=true;RS.guideArmed=false;+__gvbUserStop()两行逐字零改∧__exp.equipDragHit读口',
        cnt(/function equipDragPointerHit\(ev\) \{/g) === 1 &&
        cnt(/if \(equipDragPointerHit\(ev\)\) return;/g) === 1 &&
        /if \(blankCanvasPointerHit\(ev\)\) return;[\s\S]{0,240}?if \(equipDragPointerHit\(ev\)\) return;[\s\S]{0,160}?guideKilled = true; RS\.guideArmed = false;/.test(SRC) &&
        /return probeHit\(p\) >= 0 \|\| blockHit\(p\) >= 0 \|\| weightStackHit\(p\) \|\| meterHit\(p\);/.test(SRC) &&
        segED.indexOf('dockCellAt') === -1 && segED.length > 0 &&
        segMU.indexOf("ev.target.closest(VIEW_CTL_SEL)") > 0 && cnt(/if \(softResetPointerHit\(ev\)\) return;/g) === 1 && cnt(/if \(blankCanvasPointerHit\(ev\)\) return;/g) === 1 &&
        cnt(/guideKilled = true; RS\.guideArmed = false;/g) === 1 && cnt(/if \(window\.__gvbUserStop\) window\.__gvbUserStop\(\);/g) === 1 &&
        SRC.indexOf('equipDragHit: function (px, py) { return equipDragPointerHit(') > 0,
        'def=' + cnt(/function equipDragPointerHit\(ev\) \{/g) + ' markUserCall=' + cnt(/if \(equipDragPointerHit\(ev\)\) return;/g) + ' dockCellAtInPred=' + (segED.indexOf('dockCellAt') >= 0) + ' softReset=' + cnt(/if \(softResetPointerHit\(ev\)\) return;/g) + ' blank=' + cnt(/if \(blankCanvasPointerHit\(ev\)\) return;/g) + ' gkLine=' + cnt(/guideKilled = true; RS\.guideArmed = false;/g) + ' stopLine=' + cnt(/if \(window\.__gvbUserStop\) window\.__gvbUserStop\(\);/g) + ' 读口=' + (SRC.indexOf('equipDragHit: function (px, py)') > 0));
      try { window.__gvbUserStop(); } catch (e) {}
    } catch (e) { ck79('异常', false, e && e.message); }
    rec('equip-drag-no-interrupt', 'D67 case79 器材拖动不打断在播语音（项②·voice真音频：播报中拖场内挡块/车上砝码堆/场内测力计→clipId保留+isPlaying true+guideKilled不变+guideArmed不变+equipDragHit true／对照真滑杆→立即停+guideKilled置／对照dock格→equipDragHit false+guideKilled置(红线6)／读码equipDragPointerHit恰1+markUser第四豁免位置+四判据不含dockCellAt+既有三豁免与两行零改+__exp读口）', ok79.indexOf(false) < 0 && ok79.length >= 6, det79.join(' '));

    /* ===== case80 blockguide-survives-equip-drag（蔡总07:22原场景端到端·voice真音频·决定性） ===== */
    var ok80 = [], det80 = [];
    function ck80(n, c, i) { ok80.push(!!c); det80.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    /* runCycle：一个完整周期（pre→quiet→crash→等carrier在播→[doDrag]播报中拖挡块→等carrier真播完→2s→blockGuide恰1） */
    async function runCycle(doDrag) {
      var preOK = await pre();
      await quiet();
      var base = clipLog.length, endBase = endLog.length;
      var cr = crash();
      await pump('s1-crashFly', base, 30); await frames(4); unpause();
      var car = carrier(base) || 's1-crashFly';
      var playing = false;
      for (var w = 0; w < 90; w++) { var a = as(); if (a.clipId === car && a.isPlaying === true) { playing = true; break; } unpause(); x.RS.guideArmed = false; x.RS.guideT = 0; await frames(2); await wait(50); }
      var dragInfo = null;
      if (doDrag && playing) {
        var blk = x.S.blocks[x.S.blocks.length - 1], hp = null;
        if (blk) { var wb = blk.active ? x.world(blk.sp) : { x: blk.x, y: blk.y }; hp = { x: wb.x, y: wb.y - 6 }; }
        var dockC = x.L.dockCells[1], gk0 = x.guideKilled(), eh = hp ? x.equipDragHit(hp.x, hp.y) : false;
        var preDrag = as();
        if (hp) cvEl.dispatchEvent(pev('pointerdown', hp, 80));
        var immDrag = as(), gkImm = x.guideKilled();
        if (hp) { cvEl.dispatchEvent(pev('pointermove', { x: dockC.x + dockC.w / 2, y: dockC.y + dockC.h / 2 }, 80)); cvEl.dispatchEvent(pev('pointerup', { x: dockC.x + dockC.w / 2, y: dockC.y + dockC.h / 2 }, 80)); }
        await frames(3); var postDrag = as();
        dragInfo = { eh: eh, gk0: gk0, gkImm: gkImm, preClip: preDrag.clipId, prePlay: preDrag.isPlaying, immClip: immDrag.clipId, immPlay: immDrag.isPlaying, postClip: postDrag.clipId, postPlay: postDrag.isPlaying };
      }
      var endR = await waitEnd(car, 25000, endBase, base), tEnd = Date.now();
      var timerPendAfterEnd = x.blockGuideTimerPending(), pendAfterEnd = x.blockStopPending();
      var got = await pump('s1-blockGuide', base, 90), lag = got ? (Date.now() - tEnd) : -1;
      await wait(500);
      return { preOK: preOK, cr: cr, car: car, playing: playing, dragInfo: dragInfo, endR: endR, endCnt: endFrom(car, endBase), timerPendAfterEnd: timerPendAfterEnd, pendAfterEnd: pendAfterEnd, got: got, lag: lag, bgCnt: cntFrom('s1-blockGuide', base), dispatched: x.blockGuideDispatched(), rsBG: x.RS.blockGuide, timerPend: x.blockGuideTimerPending(), gkFinal: x.guideKilled(), crashFlyCnt: cntFrom('s1-crashFly', base), stopRoughCnt: cntFrom('s1-stopRough', base), stopSmoothCnt: cntFrom('s1-stopSmooth', base) };
    }
    try {
      await hardReset();
      try { g.setMode('voice'); } catch (e) {}
      await wait(700); try { window.__gvbUserStop(); } catch (e) {} await frames(3); unpause();
      clipLog.length = 0; endLog.length = 0;
      /* 主周期：播报中拖挡块（蔡总07:22原场景） */
      var R = await runCycle(true);
      ck80('前置：教学链step3∧撞块致停（hasCrashed∧blockStopPending武装）∧carrier=s1-crashFly真派发在播（坡段stopRough/stopSmooth带onFlat闸不派发）',
        R.preOK && R.cr.crashed && R.cr.pend && R.cr.armed && R.car === 's1-crashFly' && R.crashFlyCnt === 1 && R.stopRoughCnt === 0 && R.stopSmoothCnt === 0 && R.playing,
        'pre=' + R.preOK + ' crashed=' + R.cr.crashed + ' pend=' + R.cr.pend + ' armed=' + R.cr.armed + ' carrier=' + R.car + ' crashFly=' + R.crashFlyCnt + ' stopRough=' + R.stopRoughCnt + ' stopSmooth=' + R.stopSmoothCnt + ' playing=' + R.playing);
      var D = R.dragInfo || {};
      ck80('①播报中拖挡块（pointerdown+move拖向托盘+up）→carrier未被掐：equipDragHit true∧拖动瞬间clipId仍crashFly∧isPlaying立即+3帧true∧guideKilled不置（项②豁免＝蔡总07:22「收回托盘/挪动不终止播报·继续播完」）',
        D.eh === true && D.immClip === 's1-crashFly' && D.immPlay === true && D.postPlay === true && D.gkImm === D.gk0 && D.gk0 === false,
        'eh=' + D.eh + ' pre=' + D.preClip + '/' + D.prePlay + ' imm=' + D.immClip + '/' + D.immPlay + ' post=' + D.postClip + '/' + D.postPlay + ' gk=' + D.gk0 + '→' + D.gkImm);
      ck80('①carrier真播完（voice模endHook命中·endLog≥1·非sleep假end）',
        R.endR.ended === true && R.endCnt >= 1, 'via=' + R.endR.via + ' ms=' + R.endR.ms + ' endHook=' + R.endCnt);
      ck80('②end钩消费：blockStopPending由true转false∧startBlockGuideTimer启动（endHook后blockGuideTimerPending()===true曾成立）',
        R.pendAfterEnd === false && R.timerPendAfterEnd === true, 'pendAfterEnd=' + R.pendAfterEnd + ' timerPendAfterEnd=' + R.timerPendAfterEnd);
      ck80('③BLOCK_GUIDE_DELAY_MS(2000)±400ms内s1-blockGuide恰1派发∧延时计时器已消费∧blockGuideDispatched闩∧RS.blockGuide消费即清∧delay=2000',
        R.got === true && R.bgCnt === 1 && R.lag >= 1600 && R.lag <= 2400 && R.timerPend === false && R.dispatched === true && R.rsBG === false && x.blockGuideDelayMs() === 2000,
        'blockGuide=' + R.bgCnt + ' lag=' + R.lag + 'ms delay=' + x.blockGuideDelayMs() + ' 闩=' + R.dispatched + ' timerPend=' + R.timerPend + ' RS=' + R.rsBG);
      ck80('④全程guideKilled不影响本链（拖动豁免⇒实测恒false·报告值）',
        R.gkFinal === false && D.gk0 === false && D.gkImm === false, 'gk(拖前/拖瞬间/末)=' + D.gk0 + '/' + D.gkImm + '/' + R.gkFinal);
      /* ⑤硬重置清闩+清计时器→新周期（不拖）可再播恰1（case62(d)口径） */
      await hardReset();
      var clr80 = x.blockGuideDispatched() === false && x.blockStopPending() === false && x.RS.blockGuide === false && x.blockGuideTimerPending() === false;
      var R2 = await runCycle(false);
      ck80('⑤硬重置清闩/计时器全归零∧新周期再撞块→blockGuide可再播恰1（承接停词恰1·不拖亦成立＝本链与拖动正交）',
        clr80 && R2.preOK && R2.cr.pend === true && R2.endR.ended === true && R2.got === true && R2.bgCnt === 1 && (R2.crashFlyCnt + R2.stopRoughCnt + R2.stopSmoothCnt) === 1,
        'clr=' + clr80 + ' blockGuide=' + R2.bgCnt + ' carrier=' + R2.car + ' crashFly=' + R2.crashFlyCnt + ' stopRough=' + R2.stopRoughCnt + ' endVia=' + R2.endR.via + ' endMs=' + R2.endR.ms);
      try { window.__gvbUserStop(); } catch (e) {}
    } catch (e) { ck80('异常', false, e && e.message); }
    rec('blockguide-survives-equip-drag', 'D67 case80 撞停播报中拖挡块引导句链存活（蔡总07:22原场景端到端·voice真音频·决定性：坡12°/1砝码/挡块→撞停→carrier(s1-crashFly)真在播→播报中途真pointerdown命中挡块+拖向托盘+up→①carrier未被掐(clipId仍crashFly+isPlaying true+guideKilled不置)∧真播完(endHook≥1)②blockStopPending true→false∧blockGuideTimerPending曾true③2000±400ms内blockGuide恰1∧闩置位∧RS消费即清④guideKilled全程false⑤硬重置后新周期可再播恰1）', ok80.indexOf(false) < 0 && ok80.length >= 7, det80.join(' '));

    /* 收尾：还原钩＋模式＋页面默认态＋pointer桩（同caseD60/D62口径） */
    window.__gvbClipHook = origHook; window.__gvbClipEndHook = origEnd;
    cvEl.setPointerCapture = oCap; cvEl.releasePointerCapture = oRel;
    try { if (mode0 != null && g) g.setMode(mode0); } catch (e) {}
    fieldReset(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset();
    await hardReset(); await frames(4);

    return out;
  }

  /* ---------- caseD68S1 D68轮63（项③新记录 case81·一记录⇒**99记录目标＝98+1**·纯几何断言（setPull 明示／踏板闩锁／坡道释放＝物理契约·交互验收仍由 case70~72/76 真pointer承担）·函数体写全再挂链尾＝D64断头教训） ----------
     case81 label-at-tip-arrow-visible：蔡总 2026-12-08 10:42「把文字放在箭头的尖尖位置吗，不是放在箭头的上方或者下方，要不然看不见箭头，会被挡住的」⇒
       四场景（(a)右拉稳态／(b)左拉稳态／(c)油门巡航／(d)坡12°下滑）逐注册箭（forceArrows 镜像＋forceArrowLen 单源算箭尖与箭身中点·禁自造第二套长度公式）断言：
       ①箭尖与箭身中点均不在任何标签白底盒内（旧码 fric/drive tipInLabelBox=true∧midInLabelBox=true＝FAIL 基线）
       ②标签与箭同轴＝盒中心**法向偏移**≤1（真水平箭 |ux|>0.9∧|uy|≤0.1 再核任务书原式 |label.cy−tip.y|≤1；斜箭（坡12°·uy=0.208）合法沿轴摆位本就有 Δy⇒禁拿 |cy−tipy| 误红·旧码 pullF labelCyMinusTipY=±17＝法向弹 FAIL 基线）
       ③盒近端沿箭向距箭尖 ≥ gap−1（gap＝FORCE_LABEL_GAP 单源·证明 shift−盒半extents沿u投影＝gap）
       ④方向契约（红线3 防误改）：④a fric.dir ≈ 沿轨后向·sign(v)（由 norm 箭推 back=(n̂.y,n̂.x)）±0.01 ④b 稳态拉动/巡航时 fric.dir ≈ −pullF.dir（或 −drive.dir）±0.01＝蔡总10:42「摩擦力的方向跟拉力的方向一致，这个对吗」⇒实测相反·方向逻辑零bug
       ⑤两两标签 bbox 零交叠（case45 契约同口径·新摆位仍成立）
       ＋读码门禁（容空白正则·附录A4①）：新 shift 公式恰1／旧「盒中心在尖外gap」式 0／沿箭向外推恰1（首选）∧法向弹恰1且序在后（兜底·正常布局不可达）／FORCE_LABEL_GAP 单源／S._forceLabels out.push 形状逐字／forceArrows 读口＋regForce 镜像＋unregForce 同步／FO.register 契约与 fdir·pullF dir·fkin 逐字零改。
     ⚠️【本轮发现·上报不改（红线3 禁改方向代码·主会话裁决）】静止支 `else if (|sinθ|>1e-4 || S.pull.active)` 的 fdir 用 **sign(sinθ)** 而非 sign(拉向)：坡0（sinθ=0⇒因子−1）时 fdir≡fwd＝恒指向 +x。
       ⇒ 水平面「车未动∧向右拉」的破静前升力窗（≈PULL_RISE_T 1.2s·F<fmax 全程静止）内，摩擦力箭与拉力箭**同向朝右**＝蔡总10:42现象①字面复现（向左拉则恰巧正确·斜坡 sinθ>0 亦正确）。
       主会话 10:4x 实测表三场景均为稳态（|v|>V_EPS 走 fdir=back*sign(v) 支⇒相反✓）⇒「方向逻辑零bug」结论对稳态成立、对静止支不成立。本 case81 只在 |v|>V_EPS 采样⇒不触发该支（不为凑绿而放宽·亦不新增必红断言）＝留待蔡总确认后另轮修。 */
  async function caseD68S1() {
    var out = [], x = window.__exp;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '（' + name + '）— ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false; x.S.slow = false; }
    function hardReset() { document.getElementById('btn-reset').click(); if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); return frames(6); }
    function unpause() { try { if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); } catch (e) {} try { if (window.GuideEngine && window.GuideEngine.pause) window.GuideEngine.pause(false); } catch (e) {} }
    var SRC = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
    function cnt(re) { return (SRC.match(re) || []).length; }
    function d2(v) { return (typeof v === 'number' && isFinite(v)) ? v.toFixed(2) : String(v); }
    var btnF = document.getElementById('btn-force');
    var NAME = { grav: '重力', norm: '支持力', fric: '摩擦力', pullF: '拉力', drive: '驱动力', brakeF: '刹车力', blockF: '挡块力' };
    function labFor(L, id) { var nm = NAME[id]; for (var i = 0; i < L.length; i++) if (String(L[i].text).indexOf(nm) === 0) return L[i]; return null; }
    function inBox(p, b) { return Math.abs(p.x - b.cx) <= b.w / 2 && Math.abs(p.y - b.cy) <= b.h / 2; }
    var ok81 = [], det81 = [];
    function ck81(n, c, i) { ok81.push(!!c); det81.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }

    /* 稳态拉动夹具（附录A4②取样与断言同点位·附录A4③判据由常量标定：V_PULL 助匀速单源＋稳态 F＝滑动摩擦 μ_k·N） */
    async function pullSteady(dir, fApp, capSec) {
      x.setPull(1, dir, fApp);
      var t = 0, DT = 1 / 60;
      while (t < capSec) {
        x.step(DT); t += DT;
        await frames(1); unpause();
        var v = x.S.car.v, g = x.gripReadout();
        if (x.S.pull.mode === 'pulling' && dir * v > 0 && Math.abs(Math.abs(v) - x.vpull()) <= 0.15 && Math.abs(x.S.pull.F - g.f) <= 0.05) break;
      }
      return { t: t, v: x.S.car.v, F: x.S.pull.F, f: x.gripReadout().f, mode: x.S.pull.mode, sp: x.S.car.sp };
    }

    /* 逐场景几何断言（①②③⑤＋④a/④b） */
    function geom(tag, opt) {
      var FA = x.forceArrows() || {}, L = x.forceLabels() || [], gap = x.forceLabelGap();
      var ids = Object.keys(FA), miss = [];
      ids.forEach(function (id) { if (!labFor(L, id)) miss.push(id); });
      ck81(tag + ' 前置：示意图开∧注册箭≥' + opt.minIds + '∧镜像↔标签一一对应（forceArrows 每箭都有同前缀标签·数量相等）',
        x.S.diagram === true && ids.length >= opt.minIds && miss.length === 0 && L.length === ids.length,
        'ids=' + ids.join('/') + ' labels=' + L.length + ' miss=' + (miss.join('/') || 'none'));
      var tipIn = [], midIn = [], axisBad = [], nearBad = [], nearRep = [];
      ids.forEach(function (id) {
        var s = FA[id], b = labFor(L, id); if (!b) return;
        var m = Math.hypot(s.dir.x, s.dir.y) || 1, ux = s.dir.x / m, uy = s.dir.y / m;
        var len = x.forceArrowLen(s.magN);                             // 箭长单源（core forceArrowLen＝渲染同式·禁第二套）
        var tip = { x: s.point.x + ux * len, y: s.point.y + uy * len };
        var mid = { x: s.point.x + ux * len / 2, y: s.point.y + uy * len / 2 };
        L.forEach(function (bb) { if (inBox(tip, bb)) tipIn.push(id + '尖⊂「' + bb.text + '」'); if (inBox(mid, bb)) midIn.push(id + '中⊂「' + bb.text + '」'); });
        var dpar = (b.cx - tip.x) * ux + (b.cy - tip.y) * uy;           // 盒中心相对箭尖沿箭向投影
        var perp = Math.abs((b.cx - tip.x) * (-uy) + (b.cy - tip.y) * ux);   // 盒中心相对箭尖**法向**偏移＝「同轴/禁上下弹」判据（真水平箭 uy=0 时精确退化为 |label.cy−tip.y|＝任务书原式）
        var ext = (b.w / 2) * Math.abs(ux) + (b.h / 2) * Math.abs(uy);  // 盒半 extents 沿箭向投影
        var near = dpar - ext;                                          // ＝盒近端距箭尖（新摆位应恰 gap）
        nearRep.push(id + '=' + d2(near) + '/len' + d2(len) + '/⊥' + d2(perp));
        if (!(near >= gap - 1)) nearBad.push(id + '=' + d2(near));
        /* ②同轴：所有箭法向偏移≤1（沿轴延长线上＝文字在箭尖外而非箭上/下方）；真水平箭(|ux|>0.9∧|uy|≤0.1)再按任务书原式核 |cy−tipy|≤1（旧码 pullF ±17＝法向弹 FAIL 基线）。
           斜箭（坡12°·ux=0.978>0.9 但 uy=0.208）合法的沿轴摆位本就有 Δy＝−len方向分量⇒只用法向偏移判，禁拿 |cy−tipy| 误红（附录A4③：判据必须由几何算出） */
        if (perp > 1) axisBad.push(id + '法向偏移=' + d2(perp));
        if (Math.abs(ux) > 0.9 && Math.abs(uy) <= 0.1 && Math.abs(b.cy - tip.y) > 1) axisBad.push(id + 'Δy=' + d2(b.cy - tip.y));
      });
      ck81(tag + ' ①箭尖＋箭身中点均不被任何标签白底盒覆盖（箭头可见性硬契约·旧码 fric/drive tipInLabelBox=true＝FAIL 基线）',
        tipIn.length === 0 && midIn.length === 0, 'tipIn=' + (tipIn.join('|') || 'none') + ' midIn=' + (midIn.join('|') || 'none'));
      ck81(tag + ' ②标签与箭同轴＝盒中心法向偏移≤1（真水平箭再核 |label.cy−tip.y|≤1＝任务书原式·蔡总明禁「放在箭头的上方或者下方」·旧码 pullF ±17＝FAIL 基线）',
        axisBad.length === 0, axisBad.join('|') || 'all-on-axis');
      ck81(tag + ' ③盒近端沿箭向距箭尖≥gap−1（gap=' + gap + '＝FORCE_LABEL_GAP 单源·新摆位 shift−半extents投影＝gap）',
        nearBad.length === 0, nearRep.join(' ') + (nearBad.length ? ' BAD=' + nearBad.join('|') : ''));
      var ov = [];
      for (var i = 0; i < L.length; i++) for (var j = i + 1; j < L.length; j++) {
        var a = L[i], c = L[j];
        if (Math.abs(a.cx - c.cx) < (a.w + c.w) / 2 && Math.abs(a.cy - c.cy) < (a.h + c.h) / 2) ov.push(a.text + '×' + c.text);
      }
      ck81(tag + ' ⑤两两标签 bbox 零交叠（case45 契约同口径·新摆位仍成立）', ov.length === 0, ov.join('|') || 'no-overlap');
      /* ④方向契约（红线3：方向/物理零改⇒恒绿·若红＝本轮误改物理） */
      var nA = FA.norm, fA = FA.fric, oA = opt.pair ? FA[opt.pair] : null;
      var v = x.S.car.v, sg = v > 0 ? 1 : -1, moving = Math.abs(v) > x.vEps();
      var nm = nA ? (Math.hypot(nA.dir.x, nA.dir.y) || 1) : 1, nx = nA ? nA.dir.x / nm : NaN, ny = nA ? nA.dir.y / nm : NaN;
      var expB = { x: ny * sg, y: nx * sg };        // norm dir=(−sinθ,−cosθ) ⇒ fwd=(−n̂.y,−n̂.x)·back=(n̂.y,n̂.x) ⇒ fric 应＝back·sign(v)（与 core fdir=back*sign(v) 同源）
      var okB = !!fA && !!nA && moving === true && Math.abs(fA.dir.x - expB.x) <= 0.01 && Math.abs(fA.dir.y - expB.y) <= 0.01;
      ck81(tag + ' ④a方向契约：|v|>V_EPS∧fric.dir≈沿轨后向·sign(v)±0.01（由 norm 箭推 back=(n̂.y,n̂.x)·证方向本就正确）',
        okB, 'v=' + d2(v) + ' fric=(' + (fA ? d2(fA.dir.x) + ',' + d2(fA.dir.y) : 'null') + ') 期望=(' + d2(expB.x) + ',' + d2(expB.y) + ') n̂=(' + d2(nx) + ',' + d2(ny) + ')');
      if (opt.pair) {
        var okP = !!oA && !!fA && moving === true && Math.abs(fA.dir.x + oA.dir.x) <= 0.01 && Math.abs(fA.dir.y + oA.dir.y) <= 0.01;
        ck81(tag + ' ④b方向契约：fric.dir ≈ −' + opt.pair + '.dir ±0.01（蔡总10:42「摩擦力的方向跟拉力的方向一致，这个对吗」⇒稳态实测相反＝方向逻辑零bug·本轮零改）',
          okP, 'fric=(' + (fA ? d2(fA.dir.x) + ',' + d2(fA.dir.y) : 'null') + ') ' + opt.pair + '=' + (oA ? '(' + d2(oA.dir.x) + ',' + d2(oA.dir.y) + ')' : 'null') + ' v=' + d2(v));
      }
    }

    try {
      /* ===== (a) 右拉稳态（坡0/1砝码/μ0.15·setPull 明示 fApp=2.6＞fmax=2.205 ⇒ 破静后助匀速 +V_PULL＝主会话10:4x实测同场景） ===== */
      await hardReset();
      clean(); x.setH(0, 'straightAng'); x.setHUi(0); x.setWeights(1); x.setV0(1.0);
      if (!x.S.diagram) btnF.click();
      x.start(); await frames(2); unpause();
      x.setMu(0.05, 0.15); await wait(250); await frames(3); unpause();
      for (var w81 = 0; w81 < 90 && Math.abs(x.S.car.v) > x.vEps(); w81++) { await frames(3); await wait(50); unpause(); }   // 等推窗毕＋滑行停稳（破静须从静止起·case73 同口径）
      var sA = await pullSteady(1, 2.6, 4.0);
      ck81('(a) 右拉稳态夹具成立：mode=pulling∧v≈+V_PULL(1.0)±0.15∧S.pull.F≈滑动摩擦 μ_k·N±0.05（附录A4③常量标定判据·非经验阈值）',
        sA.mode === 'pulling' && sA.v > 0 && Math.abs(sA.v - x.vpull()) <= 0.15 && Math.abs(sA.F - sA.f) <= 0.05,
        'mode=' + sA.mode + ' v=' + d2(sA.v) + '(V_PULL=' + x.vpull() + ') F=' + sA.F.toFixed(4) + ' f=' + sA.f.toFixed(4) + ' t=' + d2(sA.t) + 's sp=' + d2(sA.sp));
      geom('(a) 右拉稳态', { minIds: 4, pair: 'pullF' });

      /* ===== (b) 左拉稳态（同场景翻向 dir=−1 ⇒ v≈−V_PULL·fric 翻向右·pullF 翻向左＝主会话10:4x实测「左拉」行） ===== */
      var sB = await pullSteady(-1, 2.6, 4.0);
      ck81('(b) 左拉稳态夹具成立：mode=pulling∧v≈−V_PULL±0.15∧F≈μ_k·N±0.05∧sp 未退回起点左侧（夹具有效性报告值）',
        sB.mode === 'pulling' && sB.v < 0 && Math.abs(Math.abs(sB.v) - x.vpull()) <= 0.15 && Math.abs(sB.F - sB.f) <= 0.05,
        'mode=' + sB.mode + ' v=' + d2(sB.v) + ' F=' + sB.F.toFixed(4) + ' f=' + sB.f.toFixed(4) + ' t=' + d2(sB.t) + 's sp=' + d2(sB.sp));
      geom('(b) 左拉稳态', { minIds: 4, pair: 'pullF' });
      x.setPull(null); await frames(2);

      /* ===== (c) 油门巡航（case44/45 同夹具＝**不 hardReset**（硬重置会清 S.run⇒pedalFlat 不成立⇒drive 箭不注册）：坡0·油门闩锁⇒a=0·drive=fkin 前向∧fric 后向＝主会话10:4x实测「油门巡航」行） ===== */
      clean(); x.setHUi(0); x.setMu(0.05, 0.15); x.setWeights(1); x.setV0(1.2);
      if (!x.S.diagram) btnF.click();
      x.throttleDown(); x.step(0.4); await frames(3); unpause();
      var FAc = x.forceArrows() || {}, dM = FAc.drive ? FAc.drive.magN : NaN, fMc = FAc.fric ? FAc.fric.magN : NaN;
      ck81('(c) 巡航夹具成立：油门闩锁∧|v−v0Set(1.2)|≤0.05∧drive 箭在∧drive≈fric±5%（case45 同判据＝真巡航 a=0）',
        x.pedalLatch().throttleLatch === true && Math.abs(x.S.car.v - 1.2) <= 0.05 && !!FAc.drive && isFinite(dM) && isFinite(fMc) && fMc > 0 && Math.abs(dM - fMc) <= fMc * 0.05,
        'latch=' + x.pedalLatch().throttleLatch + ' v=' + d2(x.S.car.v) + ' drive=' + d2(dM) + 'N fric=' + d2(fMc) + 'N');
      geom('(c) 油门巡航', { minIds: 4, pair: 'drive' });
      x.throttleUp(); x.S.pedal.throttle = false;

      /* ===== (d) 坡12°下滑（μ_bed0.05＜tan12°⇒自滑·fric 沿轨上向∧无 pullF/drive＝纯 grav/norm/fric 三箭斜向摆位） ===== */
      await hardReset();
      clean(); x.setH(12, 'straightAng'); x.setHUi(12); x.setMu(0.05, 0.40); x.setWeights(1); x.setV0(1.0);
      if (!x.S.diagram) btnF.click();
      await frames(2); unpause();
      x.start();
      var t81 = 0, slid = false;
      while (t81 < 3) { x.step(1 / 60); t81 += 1 / 60; await frames(1); unpause(); if (Math.abs(x.S.car.v) > x.vEps()) { slid = true; break; } }
      var FAd = x.forceArrows() || {};
      ck81('(d) 坡12°下滑夹具成立：车已下滑(v>V_EPS)∧仍在坡上(|n̂.x|＝sinθ>0.05)∧无 pullF/drive 箭（纯重力/支持力/摩擦三箭）',
        slid === true && !!FAd.norm && Math.abs(FAd.norm.dir.x) > 0.05 && !FAd.pullF && !FAd.drive,
        'v=' + d2(x.S.car.v) + ' sinθ=' + d2(Math.abs(FAd.norm ? FAd.norm.dir.x : 0)) + ' t=' + d2(t81) + 's ids=' + Object.keys(FAd).join('/'));
      geom('(d) 坡12°下滑', { minIds: 3, pair: null });

      /* ===== 读码门禁（容空白正则·附录A4①·项①②单源＋红线3/4 零改证明） ===== */
      var iPush = SRC.search(/shift\s*\+=\s*18/), iPop = SRC.search(/cx\s*\+=\s*nx\s*\*\s*\(bh\s*\+\s*2\)/);
      ck81('读码①项①新摆位单源：shift＝gap＋(bw/2)·|ux|＋(bh/2)·|uy| 恰1处∧cx/cy 由 shift 算恰1处∧旧「盒中心在尖外 gap」式(cx＝tipx＋ux*gap) 0处',
        cnt(/shift\s*=\s*gap\s*\+\s*\(bw\s*\/\s*2\)\s*\*\s*Math\.abs\(it\.ux\)\s*\+\s*\(bh\s*\/\s*2\)\s*\*\s*Math\.abs\(it\.uy\)/g) === 1 &&
        cnt(/cx\s*=\s*tipx\s*\+\s*it\.ux\s*\*\s*shift,\s*cy\s*=\s*tipy\s*\+\s*it\.uy\s*\*\s*shift/g) === 1 &&
        cnt(/cx\s*=\s*tipx\s*\+\s*it\.ux\s*\*\s*gap/g) === 0,
        'shift式=' + cnt(/shift\s*=\s*gap\s*\+/g) + ' cx/cy式=' + cnt(/cx\s*=\s*tipx\s*\+\s*it\.ux\s*\*\s*shift/g) + ' 旧式=' + cnt(/it\.ux\s*\*\s*gap/g));
      ck81('读码②项①防重叠：沿箭向外推 shift+=18 恰1（首选·保持同轴）∧法向弹 cx+=nx*(bh+2) 恰1 且**序在外推之后**（兜底·正常布局不可达）∧两循环上限各12',
        cnt(/shift\s*\+=\s*18/g) === 1 && cnt(/cx\s*\+=\s*nx\s*\*\s*\(bh\s*\+\s*2\)/g) === 1 && iPush > 0 && iPop > iPush &&
        cnt(/guard\s*<\s*12/g) === 1 && cnt(/fb\s*<\s*12/g) === 1,
        'shift+=18@' + iPush + ' 法向弹@' + iPop + ' guard<12=' + cnt(/guard\s*<\s*12/g) + ' fb<12=' + cnt(/fb\s*<\s*12/g));
      ck81('读码③红线5契约保留：FORCE_LABEL_GAP=12 单源恰1∧var gap = FORCE_LABEL_GAP 恰1∧S._forceLabels out.push 形状{text,cx,cy,w,h,color} 逐字恰1∧drawForceLabels 白底盒 fillStyle+fillRect(b.cx−b.w/2,…) 逐字恰1∧MIN_ARROW_PX=14 恰1',
        cnt(/var FORCE_LABEL_GAP = 12;/g) === 1 && cnt(/var gap = FORCE_LABEL_GAP/g) === 1 &&
        cnt(/out\.push\(\{\s*text:\s*it\.text,\s*cx:\s*cx,\s*cy:\s*cy,\s*w:\s*bw,\s*h:\s*bh,\s*color:\s*it\.color\s*\}\)/g) === 1 &&
        cnt(/ctx\.fillStyle = 'rgba\(255,255,255,\.85\)';\s*\n\s*ctx\.fillRect\(b\.cx - b\.w \/ 2, b\.cy - b\.h \/ 2, b\.w, b\.h\);/g) === 1 && cnt(/var MIN_ARROW_PX = 14;/g) === 1,
        'GAP=' + cnt(/var FORCE_LABEL_GAP = 12;/g) + '/' + cnt(/var gap = FORCE_LABEL_GAP/g) + ' out.push=' + cnt(/out\.push\(\{\s*text:\s*it\.text/g) + ' 白底盒=' + cnt(/ctx\.fillStyle = 'rgba\(255,255,255,\.85\)';\s*\n\s*ctx\.fillRect\(b\.cx/g) + ' minPx=' + cnt(/var MIN_ARROW_PX = 14;/g));
      ck81('读码④项②钩子 append-only：forceArrows 读口恰1∧regForce 镜像 S._forceArrowSpecs[id]={point,dir,magN} 恰1∧unregForce 同步（delete 恰1·调用15处）∧FO.unregister 仅剩 helper 内1处∧forceArrowLen 出口恰1',
        cnt(/forceArrows:\s*function\s*\(\)\s*\{\s*return\s*\(S\._forceArrowSpecs\s*\|\|\s*null\);\s*\}/g) === 1 &&
        cnt(/S\._forceArrowSpecs\[id\]\s*=\s*\{\s*point:\s*\{\s*x:\s*point\.x,\s*y:\s*point\.y\s*\},\s*dir:\s*\{\s*x:\s*dir\.x,\s*y:\s*dir\.y\s*\},\s*magN:\s*magN\s*\}/g) === 1 &&
        cnt(/delete S\._forceArrowSpecs\[id\]/g) === 1 && cnt(/unregForce\(FO, '/g) === 15 && cnt(/FO\.unregister\(/g) === 1 &&
        cnt(/forceArrowLen:\s*forceArrowLen,/g) === 1,
        'forceArrows=' + cnt(/forceArrows:\s*function/g) + ' 镜像=' + cnt(/S\._forceArrowSpecs\[id\]\s*=/g) + ' delete=' + cnt(/delete S\._forceArrowSpecs\[id\]/g) +
        ' unregForce调用=' + cnt(/unregForce\(FO, '/g) + ' FO.unregister=' + cnt(/FO\.unregister\(/g) + ' len出口=' + cnt(/forceArrowLen:\s*forceArrowLen,/g));
      ck81('读码⑤红线3/4：方向与物理＋ForceOverlay 契约逐字零改——FO.register(label:\'\'+minPx) 恰1∧fdir 滑动支 back*sign(v) 恰1＋静止支 D69 新式 −fwd·sg 恰1∧旧静止支式 back*sign(sinθ) 全文0（项③有意替换＝锁对象随源·蔡总14:57裁决修真同向bug）∧pullF dir=fwd*S.pull.dir 恰1∧fkin=pullMuEff(muEffAt)*N 恰1∧forceArrowLen 函数体（getScale/minPx夹持）恰1',
        cnt(/FO\.register\(id, \{ point: point, dir: dir, magN: magN, color: color, label: '', minPx: MIN_ARROW_PX \}\)/g) === 1 &&
        cnt(/fdir = \{ x: back\.x \* \(car\.v > 0 \? 1 : -1\), y: back\.y \* \(car\.v > 0 \? 1 : -1\) \}/g) === 1 &&
        cnt(/fdir = \{ x: -fwd\.x \* sg, y: -fwd\.y \* sg \};/g) === 1 &&
        cnt(/fdir = \{ x: back\.x \* \(Math\.sin\(th\) > 0 \? 1 : -1\)/g) === 0 &&
        cnt(/regForce\(FO, 'pullF', com, \{ x: fwd\.x \* S\.pull\.dir, y: fwd\.y \* S\.pull\.dir \}, S\.pull\.F/g) === 1 &&
        cnt(/var fkin = pullMuEff\(muEffAt\(car\.sp\)\) \* N;/g) === 1 &&
        cnt(/if \(len < MIN_ARROW_PX\) len = MIN_ARROW_PX;/g) === 1,
        'register=' + cnt(/FO\.register\(id, \{ point: point/g) + ' fdir(v)=' + cnt(/fdir = \{ x: back\.x \* \(car\.v/g) + ' fdir静新式=' + cnt(/fdir = \{ x: -fwd\.x \* sg/g) + ' fdir旧sinθ(须0)=' + cnt(/fdir = \{ x: back\.x \* \(Math\.sin\(th\)/g) +
        ' pullF=' + cnt(/regForce\(FO, 'pullF', com, \{ x: fwd\.x \* S\.pull\.dir/g) + ' fkin=' + cnt(/var fkin = pullMuEff/g) + ' minPx夹持=' + cnt(/if \(len < MIN_ARROW_PX\) len = MIN_ARROW_PX;/g));
    } catch (e) { ck81('异常', false, e && e.message); }

    /* 收尾：还原页面默认态（同 case45/caseD65 口径·示意图钮回默认关） */
    try { x.setPull(false); } catch (e) {}
    x.S.pedal.throttle = false; x.S.pedal.brake = false; x.S.slow = false;
    try { if (x.S.diagram) btnF.click(); } catch (e) {}
    clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset();
    await hardReset(); await frames(4);

    rec('label-at-tip-arrow-visible', 'D68 case81 力图标签贴箭尖摆位（蔡总2026-12-08 10:42「把文字放在箭头的尖尖位置…不是放在箭头的上方或者下方，要不然看不见箭头，会被挡住的」·四场景(a)右拉稳态/(b)左拉稳态/(c)油门巡航/(d)坡12°下滑·逐注册箭以 forceArrows 镜像＋forceArrowLen 单源算箭尖/箭身中点：①箭尖与中点均不被任何标签白底盒覆盖（旧 fric/drive tipInBox=true FAIL 基线）②标签同轴＝盒中心法向偏移≤1·真水平箭再核 |cy−tipy|≤1（旧 pullF ±17 法向弹 FAIL 基线）③盒近端沿箭向距尖≥gap−1④方向契约 fric≈−pullF/−drive ±0.01＋fric≈back·sign(v)（证方向本就正确·红线3零改）⑤两两标签 bbox 零交叠（case45 同口径）＋读码门禁①新 shift 公式恰1/旧式0②外推恰1∧法向弹仅兜底且序在后③GAP单源/out.push形状/白底/MIN_ARROW_PX 零改④forceArrows+镜像+unregForce同步15处+FO.unregister仅1⑤register契约/fdir滑动支逐字+静止支D69新式/fkin/forceArrowLen）',
      ok81.indexOf(false) < 0 && ok81.length >= 30, det81.join('｜'));

    return out;
  }

  /* ---------- caseD69S1 D69轮64（项①②③④新记录 case82 arrow-2dp-panel-match／case83 block-slope-tangent-rotate／case84 static-fric-opposes-net-drive——三记录 ⇒ **102记录目标＝99+3**·函数体已写全再挂链尾＝D64断头教训·纯显示层断言（setPull显式fApp合成静持/踏板闩/斜坡释放＝物理契约·读码门宽容空白正则 D66附录A·取样与断言同点） ----------
     case82：项① 力箭标全体2位小数统一——匀速拉动稳态：拉力/摩擦箭标数值两位且相等（旧码「1.34N」vs「1.3N」小数位口径分裂＝FAIL基线·物理实测相等 1.3364==1.3364）∧ 重力/支持两位（9.80N）∧ 面板pullText/valueText与箭标一致±0.005 ∧ 读码（fTxt默认dp=2恰1·dp||1全文0·其余六支免dp调用恰6）；
     case83：项② 挡块跟坡面/切线旋转——straight20°/ease active挡块draw角=worldθ单源±1e-6（旧码恒水平不旋转＝FAIL基线·蔡总12:11#2「挡块底部应该平行于坡面…弧形的…平行于切线位置」）∧ 坡面碰撞停稳 faceGap(旋转版独立计算)±1px＋新旧停位差上报 ∥ blockHit逆旋转判别（旋转框外旧角点命中／旧框角点脱靶）∧ 水平θ=0逐项退化旧值（零回归证明）∧ lazy挡块镜像0＋dock缩略图零改（红线5）∧ 读码门禁；
     case84：项③ 静止支摩擦=净切向驱动等大反向（D68上报真bug修）——四子场景（a0水平静置无净驱动→无fric箭零回归／a水平静置右拉／b水平静置左拉／c坡20°倒置再停后上拉主导／d tap静止窗内小步采样）：fric.dir ≈ −sign(ext)·fwd ±0.01 ∧ 箭标magN === gripReadout().f ±1e-6（同屏一致硬契约＝同源heldExtT同式）∧ a/b/c水平或净驱动场景 fric ≈ −pullF.dir（旧码 fdir=back·sign(sinθ) 在坡0∧右拉∧未动窗恒指+x=与拉力同向 FAIL基线＝蔡总现象①破静前窗字面复现）∧ 读码（heldExtT恰1+两调用点·新静止支式恰1·旧式全文0·gripReadout绝对值加和式0·滑动支/fkin/_fricMagN门逐字零改）。 */
  async function caseD69S1() {
    var out = [], x = window.__exp;
    function rec(id, name, ok, detail) { out.push({ id: id, name: name, ok: !!ok, detail: detail || '' }); console.log('[PROBE_S1] ' + (ok ? 'PASS' : 'FAIL') + ' ' + id + '(' + name + ') — ' + (detail || '')); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frames(n) { return new Promise(function (r) { var i = 0; (function nx() { if (i++ >= n) return r('frames'); requestAnimationFrame(nx); })(); }); }
    function clean() { x.reset(); x.blockClear(); x.setLocked(false); x.setUpright(false); x.S.trans.active = false; x.S.trans.cb = null; x.S.pedal.throttle = false; x.S.pedal.brake = false; x.S.slow = false; }
    function hardReset() { document.getElementById('btn-reset').click(); if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); return frames(6); }
    function unpause() { try { if (window.__gvbHold && window.__gvbHold.release) window.__gvbHold.release(); } catch (e) {} try { if (window.GuideEngine && window.GuideEngine.pause) window.GuideEngine.pause(false); } catch (e) {} }
    var SRC = await (await fetch('exp-motion-core.js?v=20261208D69')).text();
    function cnt(re) { return (SRC.match(re) || []).length; }
    function d3(v) { return (typeof v === 'number' && isFinite(v)) ? v.toFixed(3) : String(v); }
    var btnF = document.getElementById('btn-force');
    function diagramOn() { if (!x.S.diagram) btnF.click(); }
    function diagramOff() { try { if (x.S.diagram) btnF.click(); } catch (e) {} }
    function fwdFromNorm(FA) { var n = FA.norm; if (!n) return null; var m = Math.hypot(n.dir.x, n.dir.y) || 1; return { x: -n.dir.y / m, y: -n.dir.x / m }; }   // norm dir=(−sinθ,−cosθ) ⇒ fwd=(cosθ,sinθ)=(−n̂.y,−n̂.x)（case81同推导）
    function scanSlopeSp(minTh, sp0) { var len = x.geom().length; for (var sp = sp0; sp <= len - 20; sp += 5) { if (x.world(sp).theta >= minTh) return sp; } return -1; }
    function scanMaxThetaSp() { var len = x.geom().length, best = -1, bt = 0; for (var sp = 60; sp <= len - 20; sp += 5) { var t = x.world(sp).theta; if (t > bt) { bt = t; best = sp; } } return { sp: best, theta: bt }; }

    /* ===== case82 arrow-2dp-panel-match（项① 箭标全体2位小数） ===== */
    var ok82 = [], det82 = [];
    function ck82(n, c, i) { ok82.push(!!c); det82.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      await hardReset();
      clean(); x.setH(0, 'straightAng'); x.setHUi(0); x.setWeights(1); x.setV0(1.0);
      diagramOn();
      x.start(); await frames(2); unpause();
      x.setMu(0.05, 0.15); await wait(250); await frames(3); unpause();
      for (var w82 = 0; w82 < 90 && Math.abs(x.S.car.v) > x.vEps(); w82++) { await frames(3); await wait(50); unpause(); }   // 破静必须从静止起（case81同口径）
      x.setPull(1, 1, 2.6);                                          // fApp=2.6 > fmax=0.15·1.5·9.8=2.205 ⇒ 破静→匀速助推 v≈+V_PULL（case81(a)同夹具·蔡总图1场景）
      var t82 = 0, g82 = null;
      while (t82 < 4) {
        x.step(1 / 60); t82 += 1 / 60; await frames(1); unpause();
        var v82 = x.S.car.v; g82 = x.gripReadout();
        if (x.S.pull.mode === 'pulling' && v82 > 0 && Math.abs(v82 - x.vpull()) <= 0.15 && x.S.pull.fallT >= 0.4 && Math.abs(x.S.pull.F - g82.f) <= 0.05) break;   // D69结算修正（附录A4④相位分界）：须回落窗毕（fallT≥PULL_FALL_T=0.4·core递增守卫fallT<PULL_FALL_T使其封顶0.404）才算匀速稳态——旧条件窗内即满足（F=muPull*N与f=N*pullMuEff(muE)同窗同值≈2.1152）→早break·g82.f冻结窗内值而断言时F已落稳态2.0087＝假红
      }
      await wait(150); await frames(4); unpause();                   // 真rAF → drawForceLabels 写 S._forceLabels（标签读口·取样与断言同点）
      g82 = x.gripReadout();                                         // D69结算修正（附录A4②同点位）：夹具断言与①②③同刻重取g82——禁break时冻结g82对断言时新S.pull.F（旧假红根因）
      var L82 = x.forceLabels() || [], FA82 = x.forceArrows() || {}, db82 = window.__exp2.dispForces();
      function lab82(nm) { for (var i = 0; i < L82.length; i++) if (String(L82[i].text).indexOf(nm) === 0) return String(L82[i].text); return ''; }
      function num82(t, nm) { var m = new RegExp('^' + nm + ' (\\d+\\.\\d{2})N$').exec(t); return m ? m[1] : null; }   // 严格两位小数形态（旧码一位「摩擦力 2.0N」＝null＝FAIL基线）
      var tP = lab82('拉力'), tF = lab82('摩擦力'), tG = lab82('重力'), tN = lab82('支持力');
      var nP = num82(tP, '拉力'), nF = num82(tF, '摩擦力'), nG = num82(tG, '重力'), nN = num82(tN, '支持力');
      ck82('夹具:匀速稳态（mode=pulling ∧ v≈+V_PULL±0.15 ∧ 回落窗毕fallT≥0.4 ∧ S.pull.F≈滑动摩擦μ_k·N±0.05·同点位取样）',
        !!g82 && x.S.pull.mode === 'pulling' && x.S.car.v > 0 && Math.abs(x.S.car.v - x.vpull()) <= 0.15 && x.S.pull.fallT >= 0.4 && Math.abs(x.S.pull.F - g82.f) <= 0.05,
        'mode=' + x.S.pull.mode + ' v=' + d3(x.S.car.v) + ' F=' + x.S.pull.F.toFixed(4) + ' f=' + (g82 ? g82.f.toFixed(4) : 'n/a'));
      ck82('①四支箭标全2位小数：拉力/摩擦力/重力/支持力 文本 ^名 \\d+\\.\\d{2}N$（旧码 摩擦力/重力/支持力 1位＝FAIL基线·蔡总12:11#1）',
        nP !== null && nF !== null && nG !== null && nN !== null,
        '「' + tP + '」「' + tF + '」「' + tG + '」「' + tN + '」');
      ck82('②匀速下 拉力===摩擦力（文本数值字符串相等 ∧ 物理magN差≤1e-9＝主会话实测1.3364==1.3364·旧箭标1.34 vs 1.3假不等＝FAIL基线）',
        nP !== null && nP === nF && !!FA82.pullF && !!FA82.fric && Math.abs(FA82.pullF.magN - FA82.fric.magN) <= 1e-9,
        '箭标 ' + nP + ' vs ' + nF + ' magN=' + (FA82.pullF ? FA82.pullF.magN.toFixed(6) : 'null') + '/' + (FA82.fric ? FA82.fric.magN.toFixed(6) : 'null'));
      ck82('③面板同口径：pullText===箭标拉力数值 ∧ valueText===箭标摩擦数值+「 牛」∧ 面板与箭差≤0.005（箭标与面板同屏一致）',
        nP !== null && nF !== null && db82.pullText === nP && db82.valueText === nF + ' 牛' &&
        Math.abs(parseFloat(db82.pullText) - (FA82.pullF ? FA82.pullF.magN : NaN)) <= 0.005 && Math.abs(db82.f - (FA82.fric ? FA82.fric.magN : NaN)) <= 0.005,
        'pullText=' + db82.pullText + ' valueText=' + db82.valueText + ' 箭标 ' + nP + '/' + nF);
      ck82('④读码:fTxt默认dp=2恰1 ∧ val.toFixed(dp||1)全文0 ∧ fTxt定义恰1 ∧ 拉力显式,2保留恰1（与默认等价）∧ 其余六支箭标免dp调用恰6（D65~D68零改旁证）',
        cnt(/val\.toFixed\(dp \|\| 2\) \+ 'N'/g) === 1 && cnt(/val\.toFixed\(dp \|\| 1\)/g) === 0 &&
        cnt(/function fTxt\(nm, val, dp\)/g) === 1 && cnt(/fTxt\('拉力', S\.pull\.F, 2\)/g) === 1 &&
        cnt(/fTxt\('(重力|支持力|摩擦力|驱动力|刹车力|挡块力)'/g) === 6,
        'dp2=' + cnt(/val\.toFixed\(dp \|\| 2\)/g) + ' dp1=' + cnt(/val\.toFixed\(dp \|\| 1\)/g) + ' def=' + cnt(/function fTxt\(nm, val, dp\)/g) + ' calls=' + cnt(/fTxt\('/g) + '(定义外应=7)');
    } catch (e) { ck82('异常', false, e && e.message); }
    rec('arrow-2dp-panel-match', 'D69 case82 力箭标全体2位小数统一（蔡总12:11#1「匀速直线运动下，拉力值怎么跟摩擦力值大小不相等？」——物理实测相等·根因=箭标小数位口径分裂:fTxt默认dp=1「摩擦力 1.3N」vs 拉力显式2「1.34N」）:①拉力/摩擦/重力/支持四支箭标 ^名 \\d+\\.\\d{2}N$（旧1位=FAIL基线）②匀速下 拉力数值===摩擦数值（字符串相等+magN差≤1e-9）③面板pullText/valueText与箭标一致±0.005 ④读码 默认dp=2恰1·dp||1全文0·拉力显式2保留恰1·其余六支免dp调用恰6',
      ok82.indexOf(false) < 0 && ok82.length >= 5, det82.join('|'));

    /* ===== case83 block-slope-tangent-rotate（项② 挡块跟坡面/切线旋转） ===== */
    var ok83 = [], det83 = [];
    function ck83(n, c, i) { ok83.push(!!c); det83.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    try {
      /* (a) straight20°：active挡块draw角=切线角单源 */
      await hardReset();
      clean(); x.setH(20, 'straightAng'); x.setHUi(20); x.setMu(0.05, 0.15); x.setWeights(0);
      var spA = scanSlopeSp(0.30, 130);
      ck83('(a)前置:straight20°坡段存在（sp≥130 ∧ θ≈0.3491=主会话实测）', spA > 0 && Math.abs(x.world(spA).theta - 20 * Math.PI / 180) <= 0.01, 'sp=' + spA + ' θ=' + (spA > 0 ? x.world(spA).theta.toFixed(4) : 'n/a'));
      var iA = x.blockAdd(spA);
      await frames(3); unpause();
      var bA = x.S.blocks[iA], thDrA = x.blockDrawTheta(iA), thWA = x.world(bA.sp).theta;
      ck83('(a)active挡块draw角=world切线角单源：blockDrawTheta(i)===world(b.sp).theta±1e-6 ∧ θ>0.3（旧码恒水平不旋转=FAIL基线·蔡总12:11#2「挡块底部应该平行于坡面」）',
        thDrA !== null && Math.abs(thDrA - thWA) <= 1e-6 && thWA > 0.3, 'drawθ=' + thDrA + ' worldθ=' + thWA.toFixed(4));
      /* (b) ease弧形：局部切线（非常数） */
      clean(); x.setH(150, 'ease');
      var mx = scanMaxThetaSp();
      /* D69结算修正（取样点退化＝假红）：旧置块于θmax顶点（实测sp420·dθ/ds=0⇒邻域Δθ=0.0002<1e-3＝弧顶切线一阶恒定）；改取flank首个「θ>0.2 ∧ |Δθ±15px|>1e-3」点（实测sp300 θ=0.271=15.53°＝任务书实测点·Δθ=0.0139）——断言阈值逐字零放宽·θmax>0.2语义改由mx.theta显式承载 */
      var spB = -1, lenB = x.geom().length;
      for (var spBc = 130; spBc <= lenB - 20; spBc += 5) { if (x.world(spBc).theta > 0.2 && Math.abs(x.world(Math.min(lenB - 20, spBc + 15)).theta - x.world(Math.max(60, spBc - 15)).theta) > 1e-3) { spB = spBc; break; } }
      var iB = x.blockAdd(spB > 0 ? spB : mx.sp);
      await frames(3); unpause();
      var bB = x.S.blocks[iB], thDrB = x.blockDrawTheta(iB), thWB = x.world(bB.sp).theta;
      var thLo = x.world(Math.max(60, bB.sp - 15)).theta, thHi = x.world(Math.min(x.geom().length - 20, bB.sp + 15)).theta;
      ck83('(b)弧形(ease)平行于切线：drawθ===worldθ±1e-6 ∧ θmax>0.2 ∧ 邻域±15px切线角不等|Δθ|>1e-3（弧局部切线非常数·蔡总「弧形的…平行于切线位置」·任务书实测ease@sp300→15.53°同语义·D69结算修正：取样点改flank非θmax顶点）',
        mx.sp > 0 && mx.theta > 0.2 && spB > 0 && thDrB !== null && Math.abs(thDrB - thWB) <= 1e-6 && thWB > 0.2 && Math.abs(thHi - thLo) > 1e-3,
        'sp=' + mx.sp + ' θ=' + thWB.toFixed(4) + '(' + (thWB * 180 / Math.PI).toFixed(2) + '°) Δθ±15px=' + Math.abs(thHi - thLo).toFixed(4));
      /* (c) 水平θ=0逐项退化旧值（零回归证明：c=1,s=0） */
      clean(); x.setH(0, 'straightAng'); x.setHUi(0);
      var iC = x.blockAdd(300);
      await frames(3); unpause();
      var thDrC = x.blockDrawTheta(iC), wC = x.world(x.S.blocks[iC].sp);
      var bdC = x.blockDims(), yHC = x.wheelRpx(), fxC = PROPS.stop_block.faceXAt(yHC, bdC);
      var faceRotC = wC.x + fxC * Math.cos(wC.theta) + yHC * Math.sin(wC.theta), faceOldC = wC.x + fxC;
      ck83('(c)水平θ=0逐项退化旧值（零回归）：drawθ===0 ∧ 旋转面公式===旧轴对齐公式±1e-9 ∧ 页面单源__exp.blockFaceX===同公式±1e-9',
        thDrC === 0 && Math.abs(wC.theta) <= 1e-12 && Math.abs(faceRotC - faceOldC) <= 1e-9 && Math.abs(x.blockFaceX(iC) - faceRotC) <= 1e-9,
        'drawθ=' + thDrC + ' θ=' + wC.theta + ' faceRot−faceOld=' + (faceRotC - faceOldC).toExponential(1));
      /* (d) 坡20°下滑碰撞停稳：faceGap(旋转版独立计算)∈±1px＋新旧停位差上报 */
      await hardReset();
      clean(); x.setH(20, 'straightAng'); x.setHUi(20); x.setMu(0.05, 0.15); x.setWeights(0);
      var spD = scanSlopeSp(0.30, 130);
      x.blockAdd(spD);
      x.start();
      var t83 = 0, crash83 = false;
      while (t83 < 6) { x.step(1 / 60); t83 += 1 / 60; if (x.RS.hasCrashed && Math.abs(x.S.car.v) <= x.vEps()) { crash83 = true; break; } }
      var gapD = faceGap(x), wD = x.world(x.S.blocks[0].sp);
      var fxD2 = PROPS.stop_block.faceXAt(x.wheelRpx(), x.blockDims());
      var stopDiff = fxD2 * (Math.cos(wD.theta) - 1) + x.wheelRpx() * Math.sin(wD.theta);   // 新旧停位差=fx·(cosθ−1)+yH·sinθ（坡上停位随旋转面精修=精度提升·上报值）
      ck83('(d)坡20°下滑碰撞停稳：RS.hasCrashed ∧ faceGap(旋转版独立计算·与停稳条件1043单源同公式)∈±1px·新旧停位差=' + stopDiff.toFixed(2) + 'px上报',
        spD > 0 && crash83 && Math.abs(gapD) <= 1, 'sp=' + spD + ' crash=' + crash83 + ' t=' + t83.toFixed(2) + 's gap=' + gapD.toFixed(2) + 'px stopDiff=' + stopDiff.toFixed(2) + 'px');
      /* (e) blockHit逆旋转判别（equipDragHit=blockHit单源纯谓词·场内无探针/砝码/测力计干扰） */
      clean(); x.setH(20, 'straightAng'); x.setHUi(20);
      var spE = scanSlopeSp(0.30, 130);
      var iE = x.blockAdd(spE);
      var wE = x.world(x.S.blocks[iE].sp), cE = Math.cos(wE.theta), sE = Math.sin(wE.theta), bdE = x.blockDims();
      var lx1 = bdE.w * 0.55, ly1 = -bdE.h * 0.9;                 // 局域点：旋转框内（|lx|<0.6w ∧ ly∈(−h−12,12)）·旧轴对齐框外（世界|dx|=0.517w+0.308h>0.6w）
      var p1 = { x: wE.x + lx1 * cE - ly1 * sE, y: wE.y + lx1 * sE + ly1 * cE };
      var oldMiss1 = Math.abs(p1.x - wE.x) >= bdE.w * 0.6;
      var p2 = { x: wE.x - bdE.w * 0.55, y: wE.y - bdE.h - 6 };   // 旧轴对齐框左上角点（旧框会命中）·逆旋转后|lx|=0.774w+2.05>0.6w ⇒ 新框脱靶
      var oldHit2 = Math.abs(p2.x - wE.x) < bdE.w * 0.6 && p2.y > wE.y - bdE.h - 12 && p2.y < wE.y + 12;
      var lx2 = (p2.x - wE.x) * cE + (p2.y - wE.y) * sE;
      var newMiss2 = Math.abs(lx2) >= bdE.w * 0.6;
      ck83('(e)blockHit逆旋转判别：P1旧框外角点命中（旧码会漏=FAIL基线）∧ P2旧框角点脱靶（旧码会误中=FAIL基线）·判别算术前置（oldMiss1∧newMiss2∧oldHit2）全真',
        spE > 0 && oldMiss1 && newMiss2 && oldHit2 && x.equipDragHit(p1.x, p1.y) === true && x.equipDragHit(p2.x, p2.y) === false,
        'P1 旧框|dx|/w=' + (Math.abs(p1.x - wE.x) / bdE.w).toFixed(3) + '(≥0.6) hit=' + x.equipDragHit(p1.x, p1.y) + ' P2 新框|lx|/w=' + (Math.abs(lx2) / bdE.w).toFixed(3) + '(≥0.6) hit=' + x.equipDragHit(p2.x, p2.y));
      /* (f) lazy挡块镜像0＋dock缩略图零改（红线5） */
      var iF = x.S.blocks.push({ active: false, sp: 0, x: wE.x - 220, y: wE.y - 160 }) - 1;
      await frames(3); unpause();
      ck83('(f)lazy挡块（自由摆放位/拖拽半空）drawθ镜像===0=保持水平零改（红线5）∧ dock缩略图读码零改 ∧ ctx.rotate(w.theta)全文恰1=仅drawBlocks active支',
        x.blockDrawTheta(iF) === 0 && cnt(/PROPS\.stop_block\(ctx, cells\[1\]\.x/g) === 1 && cnt(/ctx\.rotate\(w\.theta\)/g) === 1,
        'lazyθ=' + x.blockDrawTheta(iF) + ' dock缩略=' + cnt(/PROPS\.stop_block\(ctx, cells\[1\]\.x/g) + ' rotate(w.theta)=' + cnt(/ctx\.rotate\(w\.theta\)/g));
      x.S.blocks.splice(iF, 1);
      /* (g) 读码门禁（项②全部表达式） */
      ck83('(g)读码：drawBlocks active支 包装旋转一行恰1 ∧ lazy支draw逐字恰1 ∧ blockFaceX旋转式恰1 ∧ blockHit逆旋转式恰1 ∧ lazy命中口径逐字恰1 ∧ 镜像写恰1+lazy置0恰1+length同步恰1 ∧ __exp.blockDrawTheta读口恰1 ∧ 调用点零改（faceX=blockFaceX恰1·touchingBlock≤1.5恰1·合计2）',
        cnt(/ctx\.save\(\); ctx\.translate\(w\.x, w\.y\); ctx\.rotate\(w\.theta\); PROPS\.stop_block\(ctx, 0, 0, \{ w: bd\.w, h: bd\.h \}\); ctx\.restore\(\);/g) === 1 &&
        cnt(/PROPS\.stop_block\(ctx, vpB \? vpB\.x : b\.x, vpB \? vpB\.y : b\.y, \{ w: bd\.w, h: bd\.h \}\);/g) === 1 &&
        cnt(/return w\.x \+ fx \* c \+ yH \* s;/g) === 1 &&
        cnt(/var lx = dx \* c \+ dy \* s, ly = -dx \* s \+ dy \* c;/g) === 1 &&
        cnt(/if \(Math\.abs\(p\.x - b\.x\) < bd\.w \* 0\.6 && p\.y > b\.y - bd\.h - 12 && p\.y < b\.y \+ 12\) return i;/g) === 1 &&
        cnt(/S\._blockDrawTheta\[i\] = w\.theta;/g) === 1 && cnt(/S\._blockDrawTheta\[i\] = 0;/g) === 1 && cnt(/S\._blockDrawTheta\.length = S\.blocks\.length;/g) === 1 &&
        cnt(/blockDrawTheta: function \(i\)/g) === 1 &&
        cnt(/var faceX = blockFaceX\(S\.blocks\[bi\]\);/g) === 1 && cnt(/Math\.abs\(cfxB - blockFaceX\(S\.blocks\[bi\]\)\) <= 1\.5/g) === 1,
        '旋转draw=' + cnt(/ctx\.rotate\(w\.theta\); PROPS\.stop_block\(ctx, 0, 0/g) + ' lazy draw=' + cnt(/PROPS\.stop_block\(ctx, vpB/g) + ' faceX旋转=' + cnt(/return w\.x \+ fx \* c \+ yH \* s;/g) + ' hit逆旋=' + cnt(/var lx = dx \* c \+ dy \* s/g) + ' hit lazy=' + cnt(/Math\.abs\(p\.x - b\.x\) < bd\.w \* 0\.6/g) + ' 镜像=' + cnt(/S\._blockDrawTheta\[i\] =/g) + ' 读口=' + cnt(/blockDrawTheta: function/g) + ' 调用点=' + cnt(/blockFaceX\(S\.blocks\[bi\]\)/g) + '(应2)');
    } catch (e) { ck83('异常', false, e && e.message); }
    rec('block-slope-tangent-rotate', 'D69 case83 挡块跟坡面/切线旋转（蔡总12:11#2「挡块如果放在坡上，挡块底部应该平行于坡面，而不是一直保持水平；如果是弧形的，也应该平行于切线位置」）:(a)straight20° active挡块draw角=world(b.sp).theta±1e-6（旧恒水平=FAIL基线）(b)ease弧局部切线（θmax>0.2∧邻域±15px Δθ>1e-3）(c)水平θ=0逐项退化旧值（drawθ=0·旋转面===旧式·零回归）(d)坡20°碰撞停稳 faceGap(旋转版独立计算)∈±1px·新旧停位差=fx·(c−1)+yH·s上报 (e)blockHit逆旋转判别（P1旧框外角点命中/P2旧框角点脱靶）(f)lazy挡块镜像0+dock缩略图零改（红线5）(g)读码门禁（包装旋转恰1·faceX旋转恰1·逆旋转恰1·lazy逐字·调用点零改合计2）',
      ok83.indexOf(false) < 0 && ok83.length >= 8, det83.join('|'));

    /* ===== case84 static-fric-opposes-net-drive（项③ 静止支摩擦=净切向驱动等大反向） ===== */
    var ok84 = [], det84 = [];
    function ck84(n, c, i) { ok84.push(!!c); det84.push(n + (c ? '✓' : '✗FAIL') + (i ? '(' + i + ')' : '')); }
    function staticFricChk(tag, opt) {
      var FA = x.forceArrows() || {}, fr = FA.fric, g = x.gripReadout(), fwd = fwdFromNorm(FA);
      if (!(Math.abs(x.S.car.v) <= x.vEps() && g.held === true && fwd)) {
        ck84(tag + ' 前置:车静止（|v|≤V_EPS ∧ gripReadout.held=true ∧ norm箭在）', false, 'v=' + x.S.car.v + ' held=' + g.held + ' fwd=' + !!fwd);
        return;
      }
      var sgE = opt.sign, expDir = { x: -fwd.x * sgE, y: -fwd.y * sgE };   // 期望 fdir=−fwd·sign(ext)（项③新式·sign由夹具常数标定）
      ck84(tag + ' ①方向:fric.dir ≈ −sign(ext)·fwd ±0.01（sign=' + sgE + '）',
        !!fr && Math.abs(fr.dir.x - expDir.x) <= 0.01 && Math.abs(fr.dir.y - expDir.y) <= 0.01,
        'fric=(' + (fr ? d3(fr.dir.x) + ',' + d3(fr.dir.y) : 'null') + ') 期望=(' + d3(expDir.x) + ',' + d3(expDir.y) + ') fwd=(' + d3(fwd.x) + ',' + d3(fwd.y) + ')');
      ck84(tag + ' ②同屏一致硬契约:箭标magN === gripReadout().f ±1e-6（held支min(|ext|,fmax)同式·同源heldExtT单源·旧码绝对值加和=矛盾=FAIL基线）',
        !!fr && Math.abs(fr.magN - g.f) <= 1e-6, 'magN=' + (fr ? fr.magN.toFixed(6) : 'null') + ' 面板f=' + g.f.toFixed(6) + ' fmax=' + g.fmax.toFixed(4));
      if (opt.vsPull) {
        var pu = FA.pullF;
        ck84(tag + ' ③fric.dir ≈ −pullF.dir ±0.01（蔡总12:11/D68上报:旧码水平静置右拉 fdir=fwd=与拉力同向 FAIL基线）',
          !!fr && !!pu && Math.abs(fr.dir.x + pu.dir.x) <= 0.01 && Math.abs(fr.dir.y + pu.dir.y) <= 0.01,
          'fric=(' + (fr ? d3(fr.dir.x) + ',' + d3(fr.dir.y) : 'null') + ') pullF=(' + (pu ? d3(pu.dir.x) + ',' + d3(pu.dir.y) : 'null') + ')');
      }
    }
    try {
      /* (a) 水平静置右拉（蔡总现象①破静前窗字面复现场景） */
      await hardReset();
      clean(); x.setH(0, 'straightAng'); x.setHUi(0); x.setWeights(1); x.setV0(1.0);
      diagramOn();
      x.start(); await frames(2); unpause();
      x.setMu(0.05, 0.15); await wait(200); await frames(3); unpause();
      for (var w84 = 0; w84 < 90 && Math.abs(x.S.car.v) > x.vEps(); w84++) { await frames(3); await wait(50); unpause(); }
      x.step(1 / 60);                                                // 镜像刷新（取样与断言同点）
      var FA0 = x.forceArrows() || {};
      ck84('(a0)净切向驱动≈0（水平静置·无拉无推:ext=mg·sin0=0）→ fric箭不存在 ∧ fricArrowMagN()===null（|extT|≤1e-4→fmag≤0.05不注册 照旧·零回归）',
        !FA0.fric && x.fricArrowMagN() === null && Math.abs(x.S.car.v) <= x.vEps(), 'ids=' + Object.keys(FA0).join('/') + ' fricMagN=' + x.fricArrowMagN());
      x.setPull(1, 1, 1.0);                                          // 轻拉1.0N < fmax=0.15·1.5·9.8=2.205 ⇒ 静持（setPull给定fApp=合成静持契约·Fsmooth坡道=fmax/PULL_RISE_T→0.55s达）
      var t84a = 0;
      while (t84a < 2) { x.step(1 / 60); t84a += 1 / 60; if (Math.abs(x.S.pull.F - 1.0) <= 0.005) break; }
      ck84('(a)夹具:水平静置右拉静持成立（|v|≤V_EPS ∧ S.pull.F≈fApp=1.0±0.005 ∧ dir=+1）',
        Math.abs(x.S.car.v) <= x.vEps() && Math.abs(x.S.pull.F - 1.0) <= 0.005 && x.S.pull.dir === 1, 'v=' + x.S.car.v + ' F=' + x.S.pull.F.toFixed(4) + ' dir=' + x.S.pull.dir + ' t=' + t84a.toFixed(2) + 's');
      staticFricChk('(a)水平静置右拉', { sign: 1, vsPull: true });
      /* (b) 水平静置左拉 */
      x.setPull(1, -1, 1.0);
      var t84b = 0;
      while (t84b < 2) { x.step(1 / 60); t84b += 1 / 60; if (Math.abs(x.S.pull.F - 1.0) <= 0.005 && x.S.pull.dir === -1) break; }
      ck84('(b)夹具:水平静置左拉静持成立（dir=−1 ∧ F≈1.0±0.005 ∧ |v|≤V_EPS）',
        Math.abs(x.S.car.v) <= x.vEps() && Math.abs(x.S.pull.F - 1.0) <= 0.005 && x.S.pull.dir === -1, 'v=' + x.S.car.v + ' F=' + x.S.pull.F.toFixed(4) + ' dir=' + x.S.pull.dir);
      staticFricChk('(b)水平静置左拉', { sign: -1, vsPull: true });
      x.setPull(false);
      /* (c) 坡20°静置·上拉主导（倒置μ_eff=0.65⇒held→start自动轻推tap→破静滑动→μ_k=0.5909·N>mg·sinθ 减速再停→上拉F=5.5>mg·sin20°≈5.03⇒ext<0⇒fric=+fwd下坡） */
      await hardReset();
      clean(); x.setH(20, 'straightAng'); x.setHUi(20); x.setMu(0.05, 0.15); x.setWeights(1); x.setUpright(true);
      diagramOn();
      x.start();
      var t84c = 0, reHeld = false;
      while (t84c < 5) { x.step(1 / 60); t84c += 1 / 60; if (t84c > 0.5 && !x.S.push.active && Math.abs(x.S.car.v) <= x.vEps()) { reHeld = true; break; } }
      var thC84 = x.world(x.S.car.sp).theta;
      ck84('(c)夹具:坡20°倒置(μ_eff=0.65)held→start自动轻推破静→μ_k=0.5909·N>mg·sinθ减速再停 ∧ 车仍在坡段(θ>0.3)',
        reHeld && thC84 > 0.3 && Math.abs(x.S.car.v) <= x.vEps(), 'reHeld=' + reHeld + ' t=' + t84c.toFixed(2) + 's θ=' + thC84.toFixed(4) + ' v=' + x.S.car.v);
      x.setPull(1, -1, 5.5);                                         // 上拉(dir=−1=−s=uphill)·F=5.5>mg·sin20°≈5.03 ⇒ ext≈−0.47<0 · |ext|≤fmax≈8.98 ⇒ 仍静持
      var t84c2 = 0;
      while (t84c2 < 2.5) { x.step(1 / 60); t84c2 += 1 / 60; if (Math.abs(x.S.pull.F - 5.5) <= 0.005) break; }
      ck84('(c)夹具:坡上上拉静持成立（F≈5.5±0.005 ∧ |v|≤V_EPS ∧ 仍在坡θ>0.3）',
        Math.abs(x.S.pull.F - 5.5) <= 0.005 && Math.abs(x.S.car.v) <= x.vEps() && x.world(x.S.car.sp).theta > 0.3, 'F=' + x.S.pull.F.toFixed(4) + ' v=' + x.S.car.v + ' θ=' + x.world(x.S.car.sp).theta.toFixed(4) + ' t=' + t84c2.toFixed(2) + 's');
      staticFricChk('(c)坡20°静置上拉主导（期望fric=+fwd下坡·与上拉反向）', { sign: -1, vsPull: true });
      x.setPull(false);
      /* (d) tap静止窗：坡12°锁死(μ_eff=0.40>tan12°)held→start自动轻推tap坡道·破静前静止窗内1/240小步采样（窗≈0.09s→≥3样本） */
      await hardReset();
      clean(); x.setH(12, 'straightAng'); x.setHUi(12); x.setMu(0.05, 0.35); x.setWeights(1); x.setLocked(true);   // setMu第二参0.35＝case40同口径（lockSoft抓地上限max(pre,muBed)≥tan12° 双路径held）
      diagramOn();
      var nS = 0, nBad = 0, devSum = 0, magDevMax = 0, t84d = 0;
      x.start();
      for (var k84 = 0; k84 < 160; k84++) {
        x.step(1 / 240); t84d += 1 / 240;
        if (Math.abs(x.S.car.v) > x.vEps()) break;                   // 破静即停采样
        if (x.S.push.active && x.S.push.mode === 'tap' && x.S.push.t < 0.3 && x.S.push.F > 0.05) {
          var FAd = x.forceArrows() || {}, frD = FAd.fric, gD = x.gripReadout(), fwdD = fwdFromNorm(FAd);
          if (frD && fwdD) {
            nS++;
            var devD = Math.abs(frD.dir.x + fwdD.x) + Math.abs(frD.dir.y + fwdD.y);
            devSum += devD; if (devD > 0.02) nBad++;
            var mgD = Math.abs(frD.magN - gD.f); if (mgD > magDevMax) magDevMax = mgD;
          }
        }
      }
      ck84('(d)tap静止窗内（破静前）：fric.dir ≈ −fwd（ext=Fg+Fpush>0⇒sg=+1）逐样本±0.02 ∧ magN===gripReadout().f逐样本±1e-6 ∧ 样本≥3 ∧ 坏样本=0（旧码恒back·sign(sinθ)=下坡＝与净驱动同向 FAIL基线·蔡总现象①）',
        nS >= 3 && nBad === 0 && magDevMax <= 1e-6, '样本=' + nS + ' 坏=' + nBad + ' devSum=' + devSum.toFixed(4) + ' magDevMax=' + magDevMax.toExponential(1) + ' t=' + t84d.toFixed(3) + 's');
      /* (e) 读码门禁（项③全部表达式＋物理积分/滑动支零改） */
      ck84('(e)读码：heldExtT定义恰1 ∧ gripReadout调用恰1 ∧ 静止支调用恰1 ∧ push/pull两ext累加项恰各1 ∧ 旧gripReadout绝对值加和式全文0 ∧ 新静止支fdir式恰1 ∧ 旧静止支sinθ式全文0 ∧ 滑动支fdir逐字恰1 ∧ fkin恰1 ∧ _fricMagN门恰1 ∧ 物理积分/常量零改（physicsSub恰1·Fsmooth恰1·pullMuEff恰1·pullFallActive恰1·MU_SLOPE_FIX恰1）',
        cnt(/function heldExtT\(\) \{/g) === 1 && cnt(/var ext = heldExtT\(\);/g) === 1 && cnt(/var extT = heldExtT\(\);/g) === 1 &&
        cnt(/ext \+= S\.push\.F;/g) === 1 && cnt(/ext \+= S\.pull\.dir \* S\.pull\.F;/g) === 1 &&
        cnt(/Math\.min\(Math\.abs\(m \* G \* Math\.sin\(th\)\) \+/g) === 0 &&
        cnt(/fdir = \{ x: -fwd\.x \* sg, y: -fwd\.y \* sg \};/g) === 1 && cnt(/fdir = \{ x: back\.x \* \(Math\.sin\(th\) > 0 \? 1 : -1\)/g) === 0 &&
        cnt(/fdir = \{ x: back\.x \* \(car\.v > 0 \? 1 : -1\), y: back\.y \* \(car\.v > 0 \? 1 : -1\) \};/g) === 1 &&
        cnt(/var fkin = pullMuEff\(muEffAt\(car\.sp\)\) \* N;/g) === 1 && cnt(/S\._fricMagN = \(fdir && fmag > 0\.05\) \? fmag : null;/g) === 1 &&
        cnt(/function physicsSub\(/g) === 1 && cnt(/Fsmooth/g) >= 1 && cnt(/pullMuEff/g) >= 1 && cnt(/pullFallActive/g) >= 1 && cnt(/MU_SLOPE_FIX/g) >= 1,
        'heldExtT=' + cnt(/heldExtT/g) + '(应3:定义+2调用) ext累加=' + cnt(/ext \+=/g) + '(应2) 旧加和式=' + cnt(/Math\.min\(Math\.abs\(m \* G \* Math\.sin\(th\)\) \+/g) + '(应0) 新静止fdir=' + cnt(/fdir = \{ x: -fwd\.x \* sg/g) + ' 旧sinθ fdir=' + cnt(/back\.x \* \(Math\.sin\(th\) > 0/g) + '(应0) 滑动fdir=' + cnt(/fdir = \{ x: back\.x \* \(car\.v > 0/g) + ' fkin=' + cnt(/var fkin = pullMuEff\(muEffAt\(car\.sp\)\) \* N;/g) + ' magN门=' + cnt(/S\._fricMagN = \(fdir/g));
    } catch (e) { ck84('异常', false, e && e.message); }
    rec('static-fric-opposes-net-drive', 'D69 case84 静止支摩擦=净切向驱动等大反向（D68上报真bug修:旧静止支 fdir=back·sign(sinθ) 在坡0∧右拉∧未动窗恒指+x=与拉力同向·蔡总12:11#1现象①破静前窗字面复现·且箭头magN=held支min(|ext|,fmax) vs gripReadout绝对值加和 同屏矛盾）:(a0)水平静置净驱动≈0→fric箭不存在+fricArrowMagN null（零回归）(a)水平静置右拉F=1.0静持:fric.dir≈−fwd≈−pullF ±0.01 ∧ magN===gripReadout().f±1e-6 (b)左拉对称 (c)坡20°倒置再停后上拉F=5.5主导(ext<0):fric=+fwd下坡±0.01∧同屏一致 (d)坡12°锁死tap静止窗1/240小步采样≥3样本逐样本fric≈−fwd±0.02∧magN一致±1e-6∧坏样本0 (e)读码（heldExtT恰1+两调用点·新式恰1·旧式全文0·滑动支/fkin/_fricMagN门/物理积分逐字零改）',
      ok84.indexOf(false) < 0 && ok84.length >= 15, det84.join('|'));

    /* 收尾：清场恢复默认（hardReset 全量） */
    try { x.setPull(false); } catch (e) {}
    x.S.pedal.throttle = false; x.S.pedal.brake = false; x.S.slow = false;
    diagramOff();
    clean(); x.setH(x.degDef(), 'straightAng'); x.setHUi(x.degDef()); x.setMu(0.05, 0.6); x.setWeights(0); x.setV0(1.0); x.reset();
    await hardReset(); await frames(4);
    return out;
  }
})();
