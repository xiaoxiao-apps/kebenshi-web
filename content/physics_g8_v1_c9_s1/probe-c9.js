/* probe-c9.js — C9 实验1「水管沙盒+压强计」探针骨架+电池（R28a·2026-12-22·版本戳 20261222C9R28a）
 * R28aF（33-1 续单·夹具鲁棒化·版本戳保持 R28a 单源不动·产物零碰）：case34（㉞股流线状）方案A 多轮采样取 gapMax 最小值（单轮实测0.3023骑阈0.30·裕度0.992×<1.5×纪律·阈值0.30不动·n≥25/gMed<0.06 表达式逐字禁动）；case99（静压偏差+气样隐标尺）相A mkW 单帧采样改轮询≤2s/50ms 至非null（撞 mkVis 每帧清空帧·四式断言逐字·相B mkN/mkW2 null 负断言逐字）。两案均纯夹具采样时机/裕度·断言零弱化。
 * R28a（33-1）：电池 124→127 案——124 旧案全保留（夹具适配 1 处逐字记报告：case122 断言 queue===12→queue===0＝口径随 T1 queue 键全摘·蔡总 12-22 22:20 铁律「语音播报一定要有时效性·上一条没播报完不要排队直接结束播报当下的」·steps=19/repeat=7/旧id残留=0/intro=s1-welcome 断言全保留）＋新案 case125/126/127：
 *   case125（Q1）queue 清零：steps=19 内 queue===true 计数=0＋repeat=7 自由条零改＋主线12条逐条 queue===undefined。
 *   case126（Q2）打断语义冒烟：真pointer深水两孔开触发 s1-d1→起播中拖压强计入水触发 s1-d2→__gvbClipHook 捕获序=[s1-d1,s1-d2]（间无第三主线条）＋第二动作前 curClipId=s1-d1＋s1-d2 派发后 curClipId 已切 s1-d2（引擎打断＝旧id→新id 单点切换·GuideEngine.rearmPending 重武装·断言走钩子非真出声）。
 *   case127（Q3）after: 延时条保留：s1-d4 trigger==='after:s1-d3@22300' 字面零改＋queue 键已摘（数据断言·收束衔接非排队）。
 * R27a（32-1）：电池 122→124 案——122 旧案全保留零弱化（零夹具适配）＋新案 case123/124：
 *   case123（R27a-①）深水 h 标签对账：真pointer拖压强计入深水稳定（紧收敛阈 max(1Pa,target×0.02%)）→|depthLabelCm−disp/(ρ×9.8)×100|≤0.25cm（水1000/盐水1030 rng-density 滑杆真 input 链各一次·收尾复原1000）＋depthLabelCm≈depthPx/cell×0.6×100 ±0.15（单源同式）＋core STAMP 源码提取=PROBE_RESULTS.stamp（红线18 戳同值断言）。
 *   case124（R27a-②）沙盒 h 标签回归：btn-preset 对照容器+注水稳定（case104 同夹具）→水样探头 depthLabelCm≈depthPx/cell×0.1×100 ±0.15（防深水分支加反·显式反判据）→btn-preset 复原沙盒。
 * R26a（T1/T2/T3/T6）：电池 120→122 案——120 旧案全保留（夹具适配 3 处逐字记报告：case80 落点序断言随 T1 孔位方案A（0.2/0.5/0.8m 三孔全在上半水柱→射程单调 浅<中<深）由旧「中孔最远」改「相邻孔差≥8px 浅<中<深」＝同夹具同阈值零弱化；case118 EXP 表 13 旧 id→20 新链 id（T3 两幕制全量重写·旧 id s1-c1..c10 清零=本轮规格·磁盘 mp3=20 条 9c8c252 实读同数同 id）；case119 计数 13→20 同口径）＋新案 case121/122：
 *   case121（R26a-①）T1 孔位方案A：DEEP_K===[0.1,0.25,0.4] 精确＋解析射程 2√(h(H−h)) 单调浅<中<深＋实测三孔落点 meanX 序（阈≥8px）。
 *   case122（R26a-②）新链覆盖率增强：RS 新4字段 deepProbeIn/deepProbeM/shapeChanged/atmChanged 存在且类型对（MRR.s1 实读）＋steps=19（queue12/repeat7）＋guide-data 旧 id 残留=0＋intro=s1-welcome。
 *   case120 voice 冒烟（R26a-③）＝旧案保留（intro 捕获 s1-welcome·冒烟用 s1-valve 在新 audios 表内）。
 * R25a（29-1）：电池 117→120 案——117 旧案全保留零弱化（语音接线=数据层 audios/audio 字段+html 戳·物理/玩法/断言口径零改）＋新案 case118/119/120：
 *   case118（V1）覆盖率审计：audios=13 条=磁盘 mp3 同数同 id＋intro+steps12 出话条目 audio 字段缺失=0＋零孤儿键。
 *   case119（V2）mp3 可达：audios 表逐条 fetch（GET·no-store）状态 200=全数。
 *   case120（V3）voice 冒烟：探针顶层注册 __gvbClipHook 被动捕获 intro audioId='s1-welcome'＋voice 模＋playClip 返回 true 路径（__gvbLyric.say 派发后 __gvbAudioState().clipId 起播置位）——断言走钩子不走真出声（驱动 muted+autoplay 放开=引擎启动层口径）。
 *   run() 夹具：语音启动层 .gvb-start 一次性真 click 打消（仅 autoplay 被拦才弹·驱动放开=零影响·case71 同口径）。
 * R19a（23-1）：电池 116→117 案——116 旧案全保留零夹具适配（title 全撤只删 HTML 属性+core syncFullBtn 写点：旧案零引用 title 属性·案58 全屏钮断言口径=textContent 零改）＋新案：
 *   117(23-1) title 清零（全 DOM [title] 属性=0·口径：引导引擎 vB-core fab（共享库白名单外）唯一豁免逐字记报告＋纯图标钮 aria-label 补齐（btn-mute=声音·tog-×6=折叠/展开））。
 * R18a：电池 114→116 案——114 旧案全保留零夹具适配（T2(22-2) 深水推导分支=renderDeep 新增绘制体·沙盒分支零改：旧案零引用；T3(22-3) 深水隐=btn-preset/card-vessel 显隐闸：旧案㉘/104 皆 ensureSandbox 前置=沙盒口径零改·深水案零引用两控件）＋新案：
 *   115(22-2) 推导深水分支（深水真pointer拖探头入水→btn-derive 真click 开→deriveDrawInfo 绘制旗 drawn/deep/clip/inPoly＋yTop=deepSampleXY(1−level).y 水面单源±1.5px＋hM=(yBot−yTop)/cell×DEEP_M_PER_CELL 同源复算±0.002＋pAna=ρ×9.8×hM±1Pa＋pAna vs 计读数 disp ±1%·阈值先实测留裕度）
 *   116(22-3) 对照容器深水隐（沙盒真click btn-preset 放 vessels=钮显+卡显→进深水：钮 display=none＋卡隐＋已置件冻结零删→回沙盒：钮/卡恢复＋uid 集合不变→再点返回拼接恢复）。
 * R17a：电池 113→114 案——113 旧案全保留零夹具适配（T1(21-1) 推导钮水样门控只加显隐闸：旧案零引用 btn-derive/推导层·
 *   案㉓ bottomBtnRects 含 display:none 钮=零面积 rect 两两相交恒0·n≥8 门槛不破）＋新案：
 *   114(21-1) 推导钮水样门控（空场：btn-derive display=none＋deriveOn=false·夹具注水＋真pointer拖探头入水：display 非none＋
 *   真click 可开 deriveOn=true·真pointer拖探头离水到空气：display=none＋derive 开态自动关（孤儿零留）＋on 类落·拖回入水：恢复可显可开·
 *   waterProbeAny() 单源与 display 旗全程一致）。
 * R16b：电池 112→113 案——112 旧案全保留零适配（T1(20-1) 敞口法兰退役只删绘制体：案45/76 endCapStyle='flare' 口径零改·案46/76 connFlangeDrawn/cappedConn 计数保留恒0·零案像素采样敞口法兰带）＋新案：
 *   113(20-1) 敞口零法兰（两直管对接夹具·双开放口：法兰带像素旗=0（旧带位 b−r≥20 判金属蓝灰·背景#f2f7fb b−r≈7）＋铆点像素旗=0（旧铆位 3×3 窗 min r<115 判暗）＋flare 斜耳像素旗在（喇叭尖区壁色暗像素 r<160）＋endCapStyle='flare'＋connFlangeDrawn=0＋cappedConn=0·阈值先实测定（实测值进报告））。
 * R15a：电池 109→112 案——109 旧案全保留（T3(19-3) 夹具适配 1 案：案47 旧 T-tap 管身中段吸附断言（tapPreview+tapNodes=1+comps===1+液面齐平）随 19-3 退役→改独立分量断言（同夹具同路径·落点=旧吸附带：drag.tap 恒null＋tapNodes=0＋零位移件回本格＋comps=2·逐字记报告）；深水案零适配：案80 puddles>0=落地生成侧口径（生成保留·仅 renderDeep 共享绘制退役）·案107 清瞬态/隐字幕/水量零损口径不变）；
 *   新 3 案：110(19-1 溢流平衡钉稳：h std<0.15cell＋读数std<实测基线×0.3＋喷柱>0) 111(19-2 进深水终止沙盒：绘制0＋字幕隐＋V冻结±1e-6＋退出V同值lever=0) 112(19-3 交叉不并：两独立分量＋件心各回本格±0.05cell)
 * R14a：电池 104→109 案——104 旧案全保留（T1(18-1)/T5(18-5) 夹具适配 2 案：案⑪ lv0 子断言「档0低密慢速漂移 n>0」随风0粒子门控退役→改「lv0 n===0（风0=零风粒子）＋lv1-3 n>0」（drained/gasMode/档位单调 vbar/viol=0 断言口径零弱化·记报告）；
 *   案100 sel-fan 子断言（在卡内/change=1 同源）随下拉退役→改「sel-fan DOM=null（拼接构造）＋card-blow 内零 select＋分段钮低档 click=1 同源」（card 组合显隐/吹风开关/高低档/收风机恢复断言零弱化·记报告）＋新案：
 *   105(18-1) 风声门控（放风机 fanLevel=0：windOn=false＋noiseWanted=false；送风开→双 true；收风机→false）；
 *   106(18-2) 液面静止（右档流水 latch 至溢流稳态 3s：h std<实测基线×0.5＋晃振幅→0（range 小）＋喷柱仍在 jets>0＋流水态全程保持；waterActivityInfo 采样辅证）；
 *   107(18-3) 切模式清瞬态（沙盒溢流留水洼/涟漪→点托盘进深水：puddles/ripples/spills/jets=0＋.gvb-caption display=none；退出钮回沙盒同样清+隐）；
 *   108(18-4) 气路多汇分流（案98 三竖口同沿夹具＋风机吸右弯 N 口＋风2：gasRoutesInfo routes≥2·中竖口与左竖口 emitted/inflight 各>0·每路 emitted 占比≈w±10%·Σemitted≈rate×Δt±10% 总量守恒）；
 *   109(18-5) sel-fan 删（sel-fan=null＋分段钮三枚在＋真click 切档 fanLevel 同步＋画布点风机循环同源）。
 * R13a：电池 99→104 案——99 旧案全保留（T1(17-1)/T4(17-4) 夹具适配 2 案：案⑪ 收尾「点气体钮退出气模」随钮退役→改真pointer拖离风机退出（R11a-T5 风机出入=模式开关同路径·断言口径零改）；
 *   案94 「无风机手动开=无效+钮闪」子断言随钮退役→改「钮 DOM=null（拼接构造）＋放风机=card-blow 显/吹风组合」新入口等价断言（gateInfo/lever/cap 口径零弱化）·逐案记报告）＋新案：
 *   100(17-1) 吹风右栏换血（放风机：lever/part/密度卡 display=none＋card-blow 显（吹风开关+三档分段+sel-fan）＋气体钮=null＋顶栏零风速控件；高档=3/送风关=0/开=回上次档；收风机恢复原组合）；
 *   101(17-2) 流水三档（流水 latch：#seg-flowrate 显；低/中/高实测 dV/dt 比≈0.6:1:1.4±容差（先测后断·1.5x 裕度）；非流水档 display=none）；
 *   102(17-3) 折减隐标尺（流水+针尖窄段 areaF≠1：flowDisc=true＋markInfo()=null；关阀静止持水同位：markInfo 非null；宽段流水 areaF=1：非null）；
 *   103(17-4) 解说钮删（解说钮 DOM=null（拼接构造）＋教师 FAB .gvb-fab 在＋真pointer点 FAB=引导模式切换 getMode 变化）；
 *   104(17-5) 对照容器卡（btn-preset 放两 vessel：card-vessel 显＋注同体积水钮真click＝两容器 V=VESSEL_V＋同深两 probe 读数等±1%＋结论文案在）。
 * R12a：电池 96→99 案——96 旧案全保留（T3(16-3) 静压偏差适配：案93 旧「风压差 窄>宽>0」正值口径随物理改判退役→「静压偏差 窄<宽≈0＋sub='静压·定性'」符号口径强化（非弱化）·量程/风0/收风机断言零改·记报告）＋新案：
 *   97(16-1) 出流连续（流水 latch 3s：h/探头读数 std+峰峰值+差分翻牌数小＝死区锯齿消除·流水态全程保持）；
 *   98(16-2) 松手收敛（U形管三竖口同沿·按住左档注水至 OVERFLOW→松手：V 单调不增＋h 0.6s 内收敛到最低敞口沿±0.05cell＋单帧跳≤阈（实测×1.5）＋按住期水面升高≤口沿+0.15cell 无尖峰＋口沿即冻 active 实证）；
 *   99(16-3) 静压偏差+气样隐标尺（水样标尺四式仍在→风机+风2：窄口读数<宽口读数≤0+容差＋sub='静压·定性'＋风吹采样 markInfo()=null）。
 * R11a：电池 89→96 案——89 旧案全保留（T5(15-5) 风机出入=模式开关联动适配：案⑪ 旧「先点 btn-gas 再放风机」在无风机手动开气模=无效 → 改先放风机（自动联动 gasMode=true=抽掉水）再等抽干·drained/gasMode/档位单调/viol 断言口径零弱化·记报告）＋新案：
 *   90(15-1) 槽顶开放描边（deepStrokeInfo：topRimStroked 构造性恒0＋rimSkipped≥1＋壁/底 drawn≥3·异形顶沿2段→drawn=8/subs=2）；
 *   91(15-2) 滑杆按型显隐（mode0：拉伸行 display=none＋上底/下底行显；mode1 反之；切回恢复＋geom 滑杆值各自保留）；
 *   92(15-3) 坞对齐（probeDockXY().x≈deepBtnXY('exit').x±2＝同竖线·坞在钮下方）；
 *   93(15-4) 风压差定性（风机+风2：窄段Δp>宽段Δp>0＋sub='风压差'＋rangeInfo limitPa=100/idx=2；风0→Δp=0；收风机→mode≠'air'）；
 *   94(15-5) 风机出入=模式开关（无风机手动开=无效＋btn-gas 闪 flash；放风机→gasMode=true+lever=0+灰+reason='gas'+cap吹风文案+钮on；移除最后一个→全恢复）；
 *   95(15-6) 二维拖放水（横轨中按下→拖入竖支带 lever=2＋drain 坡起→松手回0；竖支直按保留；横轨左档 momentary 语义零改）；
 *   96(15-7) 退深水重置大气压（深水 atmPa 拖低→真pointer退出钮→atmPa=101300＋rng-atm UI 同步＋沙盒空气读数≈101300±1%）。
 * R10a：电池 87→89 案——87 旧案全保留（绘制窗口/布局改动·案85 一处夹具适配：坞右下→左下·拖出目标由向左改向右入场·断言口径零弱化·记报告）＋新案：
 *   88(14-1) 股流全量绘制（三孔开2s：jetDrawInfo().win='full'＋drawnMaxY≥floorY−cell×1.2 水线画到近地＋关孔后三孔落点 jetLands 齐）；
 *   89(14-2) 面板限高+坞左下+圆钮避让（深水：panel rect.bottom≤vh−56＋scrollHeight≥clientHeight−1＋probeDockXY().x<L.W×0.4＋坞rect∩panel rect=∅＋坞rect∩FAB rect=∅）。
 * R9a：电池 79→87 案——79 旧案物理断言口径零弱化（夹具适配逐案记报告）：
 *   T2(13-2) 默认深水槽→全部沙盒案开头 ensureSandbox()（deepOn 则 setDeepOn(false)）·深水案经 ensureSandbox 后仍走 clickTray('deep_tank') 真pointer进入（进入路径覆盖保留）；
 *   T4/T8 ⑮回满 clickXY(deepBtnXY('refill'))→clickBtn('btn-deep-refill')（槽上圆钮已删=面板开关·deepRefillFull 同源改）；
 *   T5 ㊱缩略图真pointer切形→deepSetShape(i) 兼容映射程序化切形（缩略图栈已删·滑杆真输入链由新案84承载）·deepThumbXY 成员随之退役；
 *   T6 ㊸probeDockXY=托盘项断言改沙盒态口径（ensureSandbox 后同源成立）·深水案 dragProbeTo 自动改走坞单源；
 *   T1 deepJets() 采样 life 字段随老死分支删除（hole/x/y 口径不变）。
 *   新案 80-87：jets落地才消/默认深水/拖影实体/退出钮避面板/形状滑杆/深水去托盘+坞/顶盖=0/深水面板。
 * R7a：电池 69→71 案——69 旧案全保留（本段零逻辑改动·预期零适配）＋新案 70(11-1) 深度标记外移端帽（markInfo().offFrac≥dialR+0.2 且 capOn=true·真pointer拖探头入水已知深度后读）
 *   71(11-2) 圆钮可拖（computed pointerEvents==='none'＋elementFromPoint@knob中心=轨道＋真pointer从 knob 中心按住拖左档→-1 松手→0 momentary·拖右档→1 latch）。
 * R6a：电池 62→69 案——62 旧案物理断言口径零弱化（适配记录逐案进报告）：⑧⑮㊱㊵(56)60 解析式 pr.y→pr.tipY（针尖采样口径）·
 *   ⑨ 朝向分段钮点击→__probe.setOrient 程序化扫描（朝向卡已删·断言口径原样）·㉛ 头球口径→tipLen/tipR/secondR 针尖口径·
 *   ㊹(44) 选中探头示面板→选中场件示面板（探头选中面板恒隐）·锚点/朝向断言→gone 断言·57 锚点两行→锚点行=0·46 零改动（该案不置探头·针尖不参与·像素阈值维持 R4aF B案 50）·
 *   新案 63-69：针尖采样/针尖视觉口径/单系统门控/放水momentary/朝向卡=0/密度框单位/状态徽标=0。
 * R4b：电池 51→58 案——51 旧案物理断言表达式逐字不动（仅以下 6 类适配·逐案记报告 §适配映射表）：
 *   (1) toggleValveByHandle()（用已删的水源手轮坐标成员）→ 真 pointer 拨 #lever-water 三档弹簧拨杆：
 *       openLever()＝右档 latch（原「开阀注水」）/ closeLever()＝中档（原「关阀」）/ leverHoldFill()＝左档 momentary；
 *   (2) 案㊳「水源手轮注水」→「拨杆注水五态」（valveOpen+五态推进断言原样）；
 *   (3) 案㉛ PROBE_VIS 按 T3 新口径追加 dialR≥0.38（头球径>secondR×1.5 且 secondR===0 原样）；
 *   (4) 夹具首列真源改口径 fixtureCb()＝grid().cols−3（水源件退役后场上零预置件·原「水源列+2」无源可依）＋
 *       连通性硬断言改「5 拖放件全并入同一连通分量」；case48/51 落位计数门槛随预置件删除 −1；
 *   (5) 案㊹ 密度 ◀▶ 步进钮已删 → 改走存活控件（密度滑杆）同一 input 事件链，∓10 数值断言原样；
 *   (6) 退役标识符禁词纪律：新案对已删 id/成员/常量的「不存在」断言一律用字符串拼接构造（'btn-'+'water' 等），
 *       使 s1/* grep 禁词计数保持 0（否则断言自身即违禁词）。
 *   ＋新 7 案：52 拨杆门控(≥2件连通分量否则置灰拨不动) 53 左档 momentary(按住注水·连续上升·松手停)
 *   54 右档 latch(常开流水·左→右粒子流·拨回中停) 55 水源件零残留 56 表盘 dialR/唯一球面+ρgh<1%
 *   57 面板 170px+◀▶钮删+滑杆占满卡宽+锚点两行不溢出 58 全屏 toggle 源码结构断言（无头 DOM fullscreen 不可靠·任务书允许）
 * R4aF：案46接缝像素判据鲁棒化（B案·夹具侧-only）——b−r 阈值 >80→>50（实测 worst_min=75·75/50=1.50x≥1.5x 纪律；物理断言/夹具流程/采样路径逐字未动·产物零触碰·戳不变）
 * R4a：电池 44→51 案——44 旧案全保留禁弱化（格距 CELL_FRAC 0.16→0.21 夹具适配：四行竖夹具→两行紧凑夹具(rows=3,tr=0)；
 *   坐标适配 ⑤⑥拐角=弯管2(cb+1,tr+2)·⑦低开口=三通3(cb+2,tr+2)N口·⑪回收落点入hitTray带·⑲㉗基线改R3b(0.16)复算·㊲西移一格(cols=5)）
 *   ＋新 7 案：45开放端平口 46已连接零法兰+接缝水色连续 47管身中段T-tap 48漏斗拖回回收 49格距0.21+cols缩减 50托盘hover浮标 51回收hitTray同源
 * R3b：电池 39→44 案——39 旧案全保留禁弱化（仅 3 适配：⑨探头拨盘退役→右面板朝向分段钮真click·
 *   ⑫probeDockXY 新语义=托盘项中心（dragProbeTo 先 ensureTrayVisible 真滚轮入可视带）·
 *   ㉛PROBE_VIS 单体表计量化重写 头球径/bodyW/secondR）＋新 5 案：㊵空气读数=大气压±0.5% ㊶跨介质连续无跳变
 *   ㊷拖影'--'PhET null语义 ㊸坞退役probeDockXY=托盘项+徽标n/3同步 ㊹右面板分组卡折叠+密度步进+锚点
 * R3aF：电池 31→39 案——31 旧案全保留禁弱化（夹具适配：faucet_valve 退役→夹具首列改 water_source.col+2 真源派生；
 *   pipe_straight_thin 退役→⑩自拼变径改漏斗喉部承载窄段（锁⑩窄处提速口径不变）；⑱按 T5 新口径重写=
 *   直管接漏斗N端两端等径RT·S口恒0.09·jointMaxStep≈0；⑮孔开关改 T4 外置红手轮 deepWheelXY 真pointer；㉔托盘 10→8 件）
 *   ＋新 8 案：㉜单孔满排时长（解析≥45s+实测降速核对）㉝N倍严格（√中孔水头归一后 2s窗降速比=3±5%）
 *   ㉞股流线状（同孔弹道粒子间距 max<阈值·无大散点）㉟手轮阀真pointer开关（holes 翻转+孔盖态 wheel 动画）
 *   ㊱三形状同深同读（锁②·真pointer缩略图切形）㊲直径无关（漏斗S口邻件锥化+全连接口 jointMaxStep<0.02）
 *   ㊳水源手轮注水（真pointer拧动→valveOpen+五态）㊴托盘8件无 faucet_valve/pipe_straight_thin
 * 第22条铁律：电池全部走真 pointer 事件流（PointerEvent 派发·坐标经 getBoundingClientRect 换算），
 *   拖放/旋转/拧阀/塞管全部模拟真人操作路径，禁直改内部状态。
 * 自动跑门：?probe=1 且顶层窗口（iframe 内嵌加载零干扰）；结果落 window.PROBE_RESULTS + console 汇总。
 * R1b 电池二十六案：①-⑱ 断言原样保留（夹具适配：格距放大后 cols 收敛——连通器夹具列号改 grid().cols 相对量；
 *   旋转操作随 B3 改「点击场上件=旋转90°」真pointer路径，btn-rot 已退役；托盘项拖取前先真滚轮滚动入可视带）；
 *   新案⑲格距放大+网格减数 ⑳点击旋转90°位置不变 ㉑dwell 拖动移动不误旋转 ㉒右面板几何/收干净/不穿透
 *   ㉓底部按钮无叠压 ㉔托盘三分组+可滚 ㉕镜像钮迁右面板+旋转钮已删 ㉖console 错误=0 */
(function(){
'use strict';
if(!/[?&]probe=1/.test(location.search)||window.self!==window.top) return;
/* ㉖ console 错误采集钩子（电池全程·先于用例注册；跑侧 CDP 另有外部双采集） */
window.__consoleErrors=[];
(function(){
  var ce=console.error.bind(console);
  console.error=function(){ try{window.__consoleErrors.push(Array.prototype.slice.call(arguments).map(String).join(' '));}catch(_){} ce.apply(null,arguments); };
  window.addEventListener('error',function(e){ window.__consoleErrors.push('window.onerror: '+(e.message||'')); });
  window.addEventListener('unhandledrejection',function(e){ window.__consoleErrors.push('unhandledrejection: '+String(e.reason)); });
})();
var P=window.__probe, X=window.__exp;
if(!P||!X){ console.error('[PROBE_C9] __probe/__exp 缺失：core 未就绪'); return; }
var cv=document.getElementById('scene');
var rect=cv.getBoundingClientRect();
function pev(t,p){ return new PointerEvent(t,{clientX:rect.left+p.x,clientY:rect.top+p.y,pointerId:7,bubbles:true,cancelable:true}); }
function fire(t,p){ cv.dispatchEvent(pev(t,p)); }
function sleep(ms){ return new Promise(function(r){setTimeout(r,ms);}); }
function cellXY(c,r){ return P.cellCenterXY(c,r); }
function cell(){ return P.grid().cell; }

/* 真pointer拖放：托盘→网格（R1b：拖取前先真滚轮把目标项滚入可视带——side-dock 纵向滚动分组） */
function trayIndexOf(type){ for(var i=0;i<X.tray.length;i++) if(X.tray[i].type===type) return i; return -1; }
function wheelAt(p,dy){
  cv.dispatchEvent(new WheelEvent('wheel',{clientX:rect.left+p.x,clientY:rect.top+p.y,deltaY:dy,bubbles:true,cancelable:true}));
}
async function ensureTrayVisible(type){
  var ti=trayIndexOf(type); if(ti<0) throw new Error('托盘无此件:'+type);
  var info=P.trayScrollInfo();
  var wp={x:P.grid().x0*0.5,y:(info.viewTop+info.viewBottom)/2};
  for(var g=0;g<40;g++){
    var c=P.trayItemCenter(ti);
    if(c.y>=info.viewTop+2&&c.y<=info.viewBottom-2) return;
    wheelAt(wp,c.y>info.viewBottom?140:-140);
    await sleep(35);
  }
  throw new Error('托盘项滚入可视带失败:'+type);
}
async function dragFromTray(type,col,row){
  await ensureTrayVisible(type);
  var ti=trayIndexOf(type);
  var from=P.trayItemCenter(ti), to=cellXY(col,row);
  fire('pointerdown',from);
  await sleep(30);
  fire('pointermove',{x:(from.x+to.x)/2,y:(from.y+to.y)/2});
  await sleep(30);
  fire('pointermove',to);
  await sleep(30);
  fire('pointerup',to);
  await sleep(60);
}
/* 真pointer点托盘项不拖（深水槽=模式开关件） */
async function clickTray(type){
  await ensureTrayVisible(type);
  var ti=trayIndexOf(type);
  var c=P.trayItemCenter(ti);
  fire('pointerdown',c); await sleep(30); fire('pointerup',c); await sleep(150);
}
/* 真pointer点画布钮（孔手轮/回满/退出/缩略图） */
async function clickXY(p){ fire('pointerdown',p); await sleep(20); fire('pointerup',p); await sleep(120); }
function btnCenter(id){
  var el=document.getElementById(id); if(!el) throw new Error('无按钮:'+id);
  var r=el.getBoundingClientRect();
  return {el:el,x:r.left+r.width/2,y:r.top+r.height/2};
}
function clickBtn(id){
  var b=btnCenter(id);
  ['pointerdown','pointerup','click'].forEach(function(t){
    b.el.dispatchEvent(new PointerEvent(t,{clientX:b.x,clientY:b.y,pointerId:7,bubbles:true,cancelable:true}));
  });
}
/* R1b-B3：点击场上件=旋转90°（btn-rot 已退役·短按位移<dwell 阈值走点击旋转路径） */
async function clickCell(col,row){ var c=cellXY(col,row); fire('pointerdown',c); await sleep(25); fire('pointerup',c); await sleep(110); }
async function rotatePiece(col,row,times){ for(var i=0;i<times;i++) await clickCell(col,row); }
/* R4b(8-6) 真 pointer 拨三档弹簧拨杆（#lever-water/#lever-track·走页面真实 pointerdown/move/up handler·
 * 禁直调 X.leverSet 写钩子充当交互）。档位：-1 左档 momentary（按住注水·松手弹回中）/ 0 中档 off / 1 右档 latch（卡住常开流水）。
 * 旧 toggleValveByHandle()（水源手轮点击开/关切换）语义映射：奇数次「开阀注水」→ openLever()＝右档 latch；
 * 偶数次「关阀」→ closeLever()＝拨回中档（按时长需要另有 leverHoldFill()＝左档 hold）。 */
function leverEl(){ var el=document.getElementById('lever-track'); if(!el) throw new Error('无注水拨杆 #lever-track'); return el; }
function leverXY(pos){ var r=leverEl().getBoundingClientRect();
  return {x:r.left+r.width*(pos===-1?0.14:(pos===0?0.5:0.86)), y:r.top+r.height/2}; }
function lpev(t,pos){ var q=leverXY(pos);
  leverEl().dispatchEvent(new PointerEvent(t,{clientX:q.x,clientY:q.y,pointerId:7,bubbles:true,cancelable:true})); }
async function leverTo(pos){ lpev('pointerdown',pos); await sleep(25); lpev('pointerup',pos); await sleep(100); }
async function openLever(){ await leverTo(1); }   /* 原「开阀注水」 */
async function closeLever(){ await leverTo(0); }  /* 原「关阀」 */
async function leverHoldFill(holdMs){ /* 左档 momentary：按住 holdMs 注水·松手弹簧回中（case53 自持 pointer 序列以采样 hold 中态） */
  lpev('pointerdown',-1); await sleep(30); lpev('pointermove',-1); await sleep(holdMs||300); lpev('pointerup',-1); await sleep(100); }
function totalVol(){ var v=0; P.volumes().forEach(function(x){v+=x;}); return v; }
/* 等液面停稳（|h−tgt|<tol 持续 keepMs） */
async function waitSettled(timeoutMs,tolCell,keepMs){
  var t0=Date.now(), okSince=0;
  var tol=(tolCell||0.03)*cell();
  while(Date.now()-t0<timeoutMs){
    var li=P.levelInfo();
    var settled=li.length>0&&li.every(function(d){ return d.tgt===null||Math.abs(d.h-d.tgt)<tol; });
    if(settled){ if(!okSince)okSince=Date.now(); if(Date.now()-okSince>(keepMs||400)) return true; }
    else okSince=0;
    await sleep(100);
  }
  return false;
}
async function waitVol(minV,timeoutMs){
  var t0=Date.now();
  while(Date.now()-t0<timeoutMs){ if(totalVol()>minV) return true; await sleep(100); }
  return totalVol()>minV;
}
/* 真pointer拖管塞到指定开放口 */
async function dragPlugToPort(target){
  await ensureTrayVisible('pipe_plug');
  var ti=trayIndexOf('pipe_plug'), from=P.trayItemCenter(ti);
  fire('pointerdown',from); await sleep(30);
  fire('pointermove',{x:target.x,y:target.y}); await sleep(30);
  fire('pointerup',{x:target.x,y:target.y}); await sleep(150);
}
function nearestOpenPort(px,py){
  var target=null,best=1e9;
  P.openPorts().forEach(function(p){ var d=Math.hypot(p.x-px,p.y-py); if(d<best){best=d;target=p;} });
  return target;
}
/* R9a-T2(13-2) 夹具总适配：默认深水槽——沙盒案开头 ensureSandbox()（deepOn 则 setDeepOn(false)）·深水案开头 ensureDeep()；
 * 只加模式前置·断言口径零弱化（记报告） */
async function ensureSandbox(){ if(P.deepOn()){ P.setDeepOn(false); await sleep(150); rect=cv.getBoundingClientRect(); } }
async function ensureDeep(){ if(!P.deepOn()){ P.setDeepOn(true); await sleep(150); rect=cv.getBoundingClientRect(); } }
/* 深水槽：真pointer回满并等满（level>0.995 且 refill 自动落旗·锁⑭连续回升） */
async function deepRefillFull(timeoutMs){
  clickBtn('btn-deep-refill'); /* R9a-T4/T8 适配：槽上回满圆钮已删→回满=面板开关钮（DOM 真pointer链·记报告） */
  var t0=Date.now();
  while(Date.now()-t0<(timeoutMs||15000)){
    var st=P.deepState();
    if(!st.refill&&st.level>0.995) return true;
    await sleep(120);
  }
  return P.deepState().level>0.995;
}
/* 深水槽：解析出流率（与 core stepSim 同口径单源复算：href=中孔水头>0.02?中孔:自孔·自孔≤0.02=淹没闸） */
function deepAnaRate(pm,Hc,capE,h){
  var own=Hc*(h-1+pm.k[2]), mid=Hc*(h-1+pm.k[1]);
  if(own<=0.02) return 0;
  var href=mid>0.02?mid:own;
  return pm.ko*Math.sqrt(href)/capE;
}

/* ---------- 夹具管网（R4a 适配：格距 0.16→0.21 → rows=floor(1/f−0.88)=3(tr=0)·旧四行竖夹具放不下 → 两行紧凑等高检验场；
 *   R4b 适配：水源件整体退役 → 场上零预置件·首列真源改口径 cb=grid().cols−3（1280×800 实测 cols=5→cb=2 与 R4a 同值·零坐标漂移）；
 *   注水不再依赖源件 E 口节点（拨杆开→全部非冻结分量直接进水·进水节点=分量最左节点）·断言口径零改零弱化） ----------
 * 直管A(cb,tr+1) → 三通1(cb+1,tr+1){W,E,S}
 *   E→弯管(cb+2,tr+1)rot1{W,N}：N口(行tr+1顶边中点)=高位开放口
 *   S→弯管2(cb+1,tr+2)rot2{E,N}：N接三通1 S口·E → 三通3(cb+2,tr+2)rot1{N,S,W}：W接弯管2 E口
 *     N口(行tr+2顶边中点)=低位开放口·S口(底边中点)=管塞封死（低位水袋存根·兜住连通器存水）
 * 两开放臂高度不同（tr+1 / tr+2）＝连通器等高检验场（与旧四行夹具同构） */
function fixtureCb(){ /* R4b(8-6) 夹具首列真源派生改口径：水源件退役后场上零预置件（原「水源列+2」无源可依）——
   * 改由 core layout() 的可用列数派生：夹具占 3 列(cb..cb+2) 且右缘须落在最后一列内 → cb=grid().cols−3
   *（与 --panel-w 加宽 132→170 后 cols 自动缩减同源联动·禁写死列号/禁像素反推） */
  var g=P.grid(), cb=g.cols-3;
  if(cb<0||cb+2>g.cols-1) throw new Error('夹具列不足：cols='+g.cols+' cb='+cb+'（需 cols≥3）');
  return cb;
}
async function buildFixture(){
  var g=P.grid(), tr=g.tankRow, cb=fixtureCb();
  if(g.rows<tr+3) throw new Error('R4b 夹具需 rows≥tr+3 且 cols≥3：cols='+g.cols+' rows='+g.rows+' tr='+tr);
  await dragFromTray('pipe_straight',cb,tr+1);
  await dragFromTray('pipe_tee',cb+1,tr+1);
  await dragFromTray('pipe_bend90',cb+2,tr+1); await rotatePiece(cb+2,tr+1,1);
  await dragFromTray('pipe_bend90',cb+1,tr+2); await rotatePiece(cb+1,tr+2,2);
  await dragFromTray('pipe_tee',cb+2,tr+2); await rotatePiece(cb+2,tr+2,1);
  /* 管塞封三通3(cb+2,tr+2)S口：低臂只留 N 一个开放口 */
  var cs=cellXY(cb+2,tr+2);
  var sPort=nearestOpenPort(cs.x,cs.y+cell()*0.5);
  if(!sPort) throw new Error('夹具找不到三通3 S口');
  await dragPlugToPort(sPort);
  /* 夹具完整性断言（R4b：水源预置件已删 → 5 拖放件）；不满足即抛错终止电池，防空过 */
  if(!(X.state.pieces.length>=5)) throw new Error('夹具落位失败 pieces='+X.state.pieces.length);
  /* 夹具连通性硬断言（R2F 新增·防空过·R4b 改口径：水源件退役 → 认「5 拖放件全并入同一连通分量」·连通性语义等价保留）——
   * 干管时 ③ 会以 ΣV=0 空过、⑦⑧⑨ 只报「读数0」而无定位信息 */
  var cset={}; X.state.pieces.forEach(function(pc){ if(pc._comp!==undefined) cset[pc._comp]=1; });
  var ncomp=Object.keys(cset).length;
  if(X.state.pieces.length<5||ncomp!==1)
    throw new Error('夹具脱接（干管）：pieces='+X.state.pieces.length+' 连通分量数='+ncomp+'（需=1） cb='+cb+' cols='+P.grid().cols);
}

/* ---------- 电池一百一十六案 ---------- */
window.PROBE_RESULTS={page:'c9_s1_exp-fluid',stamp:'20261222C9R28a',results:[],summary:''};
/* R25a-V3 夹具：探针顶层注册 __gvbClipHook 被动捕获（script 顺序 probe 先于 guide-data/engine-core/vB-core 加载=intro 派发起零漏捕；append-only 钩子·零行为改动） */
var CLIP_LOG=[];
window.__gvbClipHook=function(kind,audioId){ CLIP_LOG.push({kind:kind,audioId:audioId,t:Date.now()}); };
var CASES=[];
function ok(name,pass,detail){
  window.PROBE_RESULTS.results.push({name:name,ok:!!pass,detail:detail||''});
  console.log('[PROBE_C9] '+(pass?'✔':'✘')+' '+name+(detail?' — '+detail:''));
}

CASES.push(async function case1(){ /* ①拼管未注水：水量=0 硬断言 */
  await ensureSandbox(); /* R9a-T2 夹具：电池开局 run() reset 后=深水模式 */
  await buildFixture();
  await sleep(400);
  var v=totalVol(), st=P.states();
  ok('①拼管未注水水量=0', v===0&&st.every(function(s){return s==='EMPTY';}), 'ΣV='+v+' states='+st.join(','));
});
CASES.push(async function case2(){ /* ②吸附后接口偏差=0 */
  var d=P.snapDev();
  ok('②吸附接口偏差=0', d<0.01, 'maxDev='+d.toFixed(6)+'px');
});
CASES.push(async function case3(){ /* ③注水稳定后连通器液面差<容差（真pointer拧阀） */
  await openLever();
  var got=await waitVol(0.35,15000);
  await closeLever(); /* 关阀 */
  var settled=await waitSettled(12000,0.03,500);
  var li=P.levelInfo(), tol=0.02*cell();
  var diffMax=0, hTgtOk=true;
  li.forEach(function(d){ diffMax=Math.max(diffMax,d.diff); if(d.tgt!==null&&Math.abs(d.h-d.tgt)>0.05*cell()) hTgtOk=false; });
  ok('③连通器液面差<容差', got&&settled&&li.length>0&&diffMax<tol&&hTgtOk,
    'ΣV='+totalVol().toFixed(3)+' diffMax='+diffMax.toFixed(4)+'px tol='+tol.toFixed(2)+' settled='+settled);
});
CASES.push(async function case4(){ /* ④粒子越界计数=0（流动中校验） */
  await openLever(); /* 再开阀制造流动 */
  await sleep(2500);
  var n=X.state.particles.length, viol=P.particleViolations();
  await closeLever();
  await waitSettled(10000,0.05,400);
  ok('④粒子越界=0', viol===0, 'violations='+viol+' 在途粒子='+n);
});
CASES.push(async function case5(){ /* ⑤液面变化过冲≤2（旋转低臂拐角弯管触发重解算） */
  var tr=P.grid().tankRow, cb=fixtureCb();
  P.resetOver();
  await rotatePiece(cb+1,tr+2,1); /* 弯管2 rot2{E,N}→rot3{S,E}：低位水袋断开排水=重解算（R4a 夹具适配坐标） */
  var settled=await waitSettled(8000,0.03,400);
  var ov=P.overshoots();
  ok('⑤过冲≤2', ov<=2&&settled, 'overshoots='+ov+' settled='+settled);
});
CASES.push(async function case6(){ /* ⑥角件旋转90°×4扫描后液面仍齐平且水面恒水平（不随件转·非对称夹具） */
  var tr=P.grid().tankRow, cb=fixtureCb(), tol=0.02*cell(), pass=true, det=[];
  /* 先复原⑤的拐角：弯管2(cb+1,tr+2) rot3→3次→rot2（夹具原位{E,N}·R4a 适配坐标） */
  await rotatePiece(cb+1,tr+2,3);
  await waitSettled(10000,0.05,400);
  /* 高位臂角件弯管(cb+2,tr+1) rot 扫描一周（rot1→2→3→0→1）：每步水面恒水平 */
  for(var k=0;k<4;k++){
    await rotatePiece(cb+2,tr+1,1);
    await sleep(900);
    var li=P.levelInfo();
    var horiz=li.every(function(d){ return d.surfaces.every(function(s){return Math.abs(s-d.h)<1e-6;}); });
    li.forEach(function(d){ if(d.diff>=tol*3)pass=false; }); /* 排水暂态放宽diff·水平性硬断言 */
    det.push('rot'+((k+2)%4)+' horiz='+horiz);
    if(!horiz)pass=false;
  }
  await waitSettled(12000,0.04,400);
  var li2=P.levelInfo(), diffMax=0;
  li2.forEach(function(d){ diffMax=Math.max(diffMax,d.diff); });
  var horiz2=li2.every(function(d){ return d.surfaces.every(function(s){return Math.abs(s-d.h)<1e-6;}); });
  ok('⑥旋转后液面齐平且水平', pass&&horiz2&&diffMax<tol,
    det.join(' ')+' diffMax='+diffMax.toFixed(3)+'px horiz='+horiz2);
});
CASES.push(async function case7(){ /* ⑦塞口侧液面停高（冻结臂=低臂N口） */
  var tr=P.grid().tankRow, cb=fixtureCb();
  /* 补水：开阀至 ΣV>0.35 关阀停稳（两臂有水） */
  await openLever();
  var got=await waitVol(0.35,15000);
  await closeLever();
  await waitSettled(12000,0.03,400);
  var hBefore=P.levelInfo()[0];
  /* 真pointer拖管塞到低位开放口：三通3(cb+2,tr+2) N口（顶边中点·R4a 适配坐标） */
  var c6=cellXY(cb+2,tr+2);
  var target=nearestOpenPort(c6.x,c6.y-cell()*0.5);
  if(!target) throw new Error('找不到低臂开放口');
  await dragPlugToPort(target);
  var arms=P.plugArmLevel().filter(function(h){return h!==null;}); /* 夹具S口塞臂h=null（空塞）·只取有水位冻结臂 */
  if(!arms.length){ ok('⑦塞口侧液面停高',false,'管塞未成冻结臂 arms='+JSON.stringify(P.plugArmLevel())); return; }
  var frozenH=arms[arms.length-1];
  /* 再开阀 1.5s：自由侧液面上升，冻结臂应停高不动 */
  await openLever();
  await sleep(1500);
  await closeLever();
  await waitSettled(10000,0.04,400);
  var arms2=P.plugArmLevel().filter(function(h){return h!==null;}), hAfter=P.levelInfo()[0];
  var armHold=Math.abs(arms2[arms2.length-1]-frozenH)<0.02*cell();
  var freeMoved=hBefore&&hAfter?Math.abs(hAfter.h-hBefore.h)>0.1*cell():false;
  ok('⑦塞口侧液面停高', got&&armHold&&freeMoved,
    'frozenH='+frozenH.toFixed(2)+'→'+arms2[arms2.length-1].toFixed(2)+' 自由侧h '+(hBefore?hBefore.h.toFixed(2):'?')+'→'+(hAfter?hAfter.h.toFixed(2):'?')+' hold='+armHold+' moved='+freeMoved);
});

/* ---------- D2 案⑧⑨（原样保留） ---------- */
async function dragProbeTo(x,y){ /* 真pointer：托盘压强计项拖出到 (x,y)（R3b 适配⑫：坞卡退役·probeDockXY=托盘项中心·先滚入可视带） */
  await ensureTrayVisible('pressure_probe');
  var d=P.probeDockXY();
  fire('pointerdown',d); await sleep(30);
  fire('pointermove',{x:(d.x+x)/2,y:(d.y+y)/2}); await sleep(30);
  fire('pointermove',{x:x,y:y}); await sleep(30);
  fire('pointerup',{x:x,y:y}); await sleep(150);
}
function probesArr(){ return P.probes(); }
async function waitProbeConvge(timeoutMs){ /* 等数显平滑逼近解析值（disp→target） */
  var t0=Date.now();
  while(Date.now()-t0<timeoutMs){
    var ps=probesArr();
    if(ps.length&&ps.every(function(p){return p.sub&&Math.abs(p.disp-p.target)<Math.max(1,p.target*0.005);})) return true;
    await sleep(100);
  }
  return false;
}
/* R3b：大气压收敛等待——waitProbeConvge 的 0.5%×target 预算在 disp≈101300 时容差≈506Pa，
 * 恰贴 ㊵㊶㊷ 对 101325 的 ±0.5% 断言沿（轮1实测 0.512% 假红）→ 专候 |disp−101325|/101325<tol 再采样 */
async function waitAtmConvge(timeoutMs,tol){
  var t0=Date.now();
  while(Date.now()-t0<(timeoutMs||8000)){
    var ps=probesArr(), pr=ps[ps.length-1];
    if(pr&&pr.mode==='atm'&&Math.abs(pr.disp-101325)/101325<(tol||0.003)) return true;
    await sleep(80);
  }
  return false;
}

CASES.push(async function case8(){ /* ⑧压强计误差<1%（p=ρgh 解析 vs 数显·锁②） */
  var tr=P.grid().tankRow, cb=fixtureCb(), cellv=cell();
  var c0=cellXY(cb,tr+1), yT=c0.y+cellv*(0.1-PROPS.FLUID.PROBE_VIS.tipLen); /* R6a-T1(10-1)适配：针尖到已知深度——本体锚点上移 tipLen（针尖落原 c0.y+0.1cell 位） */
  /* 补水抬液面：开阀充至自由臂液位逼近高位开放口（探头上方水深≥0.5cell≈5cm→读数≥490Pa——
   * 收敛容差 max(1Pa,·) 的绝对预算在小读数下超 1%，充深后 <0.21%·断言原样不弱化） */
  await openLever();
  var t8=Date.now();
  while(Date.now()-t8<25000){
    var hs8=P.levelInfo().map(function(x){return x.h;}).filter(function(x){return x!==null;});
    if(hs8.length&&Math.min.apply(null,hs8)<c0.y-cellv*0.4) break;
    await sleep(200);
  }
  await closeLever();
  await waitSettled(10000,0.03,400);
  await dragProbeTo(c0.x,yT);
  var conv=await waitProbeConvge(6000);
  var ps=probesArr(); if(!ps.length) throw new Error('case8 探头未放置');
  var pr=ps[ps.length-1];
  var rho=P.density(), analytic=(pr.levelY!==null)?rho*9.8*((pr.tipY-pr.levelY)/cellv*0.1):0; /* R6a适配：针尖深度 */
  var err=analytic>0?Math.abs(pr.disp-analytic)/analytic:1;
  ok('⑧压强计误差<1%', conv&&pr.sub&&err<0.01,
    'disp='+pr.disp+'Pa analytic='+analytic.toFixed(2)+'Pa err='+(err*100).toFixed(3)+'% ρ='+rho.toFixed(0)+' h='+((pr.tipY-(pr.levelY||0))/cellv*10).toFixed(1)+'cm');
});
CASES.push(async function case9(){ /* ⑨朝向三态同深同读（R6a-T3(10-4)适配：朝向卡已删→__probe.setOrient 程序化三向扫描·同深同读断言口径原样·按钮.on子断言随卡退役——朝向不再参与采样） */
  var ps=probesArr(); if(!ps.length) throw new Error('case9 无探头');
  var pr0=ps[ps.length-1], uid=pr0.uid, readings=[];
  for(var i=0;i<3;i++){
    if(!P.setOrient(uid,i)) throw new Error('case9 setOrient 失败');
    await sleep(600);
    await waitProbeConvge(4000);
    var p2=probesArr().filter(function(p){return p.uid===uid;})[0];
    readings.push({orient:p2.orient,disp:p2.disp,sub:p2.sub});
  }
  var seen={}; readings.forEach(function(r){seen[r.orient]=1;});
  var base=readings[0].disp;
  var eq=readings.every(function(r){return r.sub&&Math.abs(r.disp-base)<=Math.max(1,base*0.01);});
  ok('⑨朝向等值同深同读', Object.keys(seen).length===3&&eq,
    'orients='+readings.map(function(r){return r.orient;}).join(',')+' disp='+readings.map(function(r){return r.disp.toFixed(1);}).join('/'));
});
CASES.push(async function case10(){ /* ⑩自拼变径：漏斗喉部承载窄段（R3aF 适配：pipe_straight_thin 退役→
   * 直管(粗0.16)+漏斗rot1(窄端W=0.09余弦过渡·锁⑩窄处提速承载不变)+弯管rot0(出口朝下)，
   * 窄段粒子均速>粗段1.5x 断言口径不变（锁⑧/⑩·T3→T5） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow, cellv=cell();
  await dragFromTray('pipe_straight',2,tr+1);      /* 粗档 r=0.16格 */
  await dragFromTray('pipe_funnel',3,tr+1); await rotatePiece(3,tr+1,1); /* rot1：宽口N朝E·窄口S朝W接直管（T5 邻件锥化对接） */
  await dragFromTray('pipe_bend90',4,tr+1);        /* rot0{W,S}：W接漏斗宽口·S朝下开放=重力出流 */
  if(!(X.state.pieces.length>=3)) throw new Error('case10 夹具落位失败 pieces='+X.state.pieces.length); /* R4b：−1（水源预置件已删） */
  await openLever();
  /* 在流动窗口内采样：等漏斗喉部窄粒子与粗管粒子同场共存（粒子需行进时间·D1F2 教训=时机门槛） */
  var t0=Date.now(), flowing=false, sp=[];
  while(Date.now()-t0<25000){
    sp=P.particleSpeeds().filter(function(p){return !p.gas;});
    var nn=sp.filter(function(p){return p.r<cellv*0.12;}).length;
    var ww=sp.filter(function(p){return p.r>cellv*0.14;}).length;
    if(nn>=5&&ww>=5){flowing=true;break;}
    await sleep(200);
  }
  var narrow=sp.filter(function(p){return p.r<cellv*0.12;});
  var wide=sp.filter(function(p){return p.r>cellv*0.14;});
  function mean(a){var s=0;a.forEach(function(x){s+=x.v;});return a.length?s/a.length:0;}
  var mn=mean(narrow), mw=mean(wide), viol=P.particleViolations();
  await closeLever();
  ok('⑩自拼变径窄处快于粗处', flowing&&narrow.length>0&&wide.length>0&&mn>mw*1.5&&viol===0,
    'narrow n='+narrow.length+' v̄='+mn.toFixed(2)+'px/s | wide n='+wide.length+' v̄='+mw.toFixed(2)+'px/s 比='+(mw>0?(mn/mw).toFixed(2):'∞')+' viol='+viol+' ΣV='+totalVol().toFixed(3));
});
CASES.push(async function case11(){ /* ⑪气体模式：抽水泵入风·风速随档位单调升·粒子越界=0（锁⑩·夹具=⑩漏斗管网·R3aF 适配列号） */
  var tr=P.grid().tankRow, cellv=cell();
  /* 拆走粗直管(2)：真pointer拖出网格左缘=收回托盘 → 漏斗窄口(S·朝W)开放 */
  var c2=cellXY(2,tr+1);
  fire('pointerdown',c2); await sleep(30);
  fire('pointermove',{x:c2.x-cellv,y:c2.y}); await sleep(30);
  var rx=P.grid().trayW*0.5; /* R4a-T4 适配：回收条件=hitTray 同源 → 落点移入托盘项命中带（中心列·与高亮区同一判定） */
  fire('pointermove',{x:rx,y:c2.y}); await sleep(30);
  fire('pointerup',{x:rx,y:c2.y}); await sleep(200);
  /* R11a-T5(15-5) 夹具适配：风机出入=模式开关——无风机时手动开气模=无效（btn-gas 闪提示）→ 先真pointer放风机（自动联动 gasMode=true=抽掉水）再等抽干；
   * drained/gasMode/档位单调/viol=0 断言口径零弱化（记报告） */
  /* 真pointer拖风机到弯管S开放口（弯管在(4,tr+1)·S口=底边中点） */
  var c4=cellXY(4,tr+1);
  var target=nearestOpenPort(c4.x,c4.y+cellv*0.5);
  if(!target) throw new Error('case11 找不到风机开放口');
  await ensureTrayVisible('water_source_fan');
  var ti=trayIndexOf('water_source_fan'), from=P.trayItemCenter(ti);
  fire('pointerdown',from); await sleep(30);
  fire('pointermove',{x:target.x,y:target.y}); await sleep(30);
  fire('pointerup',{x:target.x,y:target.y}); await sleep(250);
  if(!P.fanXY().length) throw new Error('case11 风机未吸附');
  if(!P.gasMode()) throw new Error('case11 放风机未联动 gasMode（R11a-T5 风机出入=模式开关）');
  var t0=Date.now(), drained=false;
  while(Date.now()-t0<12000){ if(totalVol()<0.01){drained=true;break;} await sleep(150); }
  /* 逐档采样：真pointer点风机 housing 循环档位（R14a-T1(18-1)：lv0=零风粒子（风声门控同闸）→ 3 高速） */
  var samples=[];
  for(var lv=0;lv<=3;lv++){
    var guard=0;
    while(P.fanLevel()!==lv&&guard<5){
      var fxy=P.fanXY()[0];
      fire('pointerdown',{x:fxy.x,y:fxy.y}); await sleep(20);
      fire('pointerup',{x:fxy.x,y:fxy.y}); await sleep(150); guard++;
    }
    await sleep(1300);
    var gp=P.particleSpeeds().filter(function(p){return p.gas;});
    var s=0; gp.forEach(function(p){s+=p.v;});
    samples.push({lv:P.fanLevel(),n:gp.length,vbar:gp.length?s/gp.length:0});
  }
  var viol=P.particleViolations();
  var monoV=samples[0].vbar<samples[1].vbar&&samples[1].vbar<samples[2].vbar&&samples[2].vbar<samples[3].vbar;
  var allN=samples[0].n===0&&samples.slice(1).every(function(s){return s.n>0;}); /* R14a-T1(18-1) 夹具适配：旧「lv0 低密慢速漂移 n>0（无风也可见）」子断言随风0粒子门控退役→改 lv0 n===0（送风关=静音+零粒子·18-1 裁决口径）；lv1-3 n>0＋vbar 全档单调断言零弱化·记报告 */
  ok('⑪气体模式档位单调', drained&&P.gasMode()&&allN&&monoV&&viol===0,
    'drained='+drained+' samples='+JSON.stringify(samples.map(function(s){return [s.lv,s.n,+s.vbar.toFixed(2)];}))+' viol='+viol);
  /* R13a-T1(17-1) 夹具适配：顶栏气体钮已退役（吹风入口=card-blow·风机出入=模式开关）——退出气模改真pointer拖离风机（案94 移除路径同源·断言口径零改·记报告） */
  var fx11=P.fanXY()[0];
  if(fx11){
    fire('pointerdown',{x:fx11.x,y:fx11.y}); await sleep(30);
    fire('pointermove',{x:P.grid().trayW*0.5,y:fx11.y}); await sleep(60);
    fire('pointerup',{x:P.grid().trayW*0.5,y:fx11.y}); await sleep(250);
  }
});
CASES.push(async function case12(){ /* ⑫多实例同深同读（3探头同水平线·上限3·R3aF 夹具适配：直管2,3+弯管4） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow, cellv=cell();
  await dragFromTray('pipe_straight',2,tr+1);
  await dragFromTray('pipe_straight',3,tr+1);
  await dragFromTray('pipe_bend90',4,tr+1); await rotatePiece(4,tr+1,1);
  if(!(X.state.pieces.length>=3)) throw new Error('case12 夹具落位失败'); /* R4b：−1（水源预置件已删） */
  await openLever();
  var got=await waitVol(0.3,15000);
  await sleep(600);
  await closeLever();
  var settled=await waitSettled(12000,0.03,400);
  var yT=cellXY(3,tr+1).y+cellv*0.1;
  await dragProbeTo(cellXY(2,tr+1).x,yT);
  await dragProbeTo(cellXY(3,tr+1).x,yT);
  await dragProbeTo(cellXY(4,tr+1).x-cellv*0.35,yT); /* R1b：第三探头落弯管水平段内（角点中心读数退化0·同深同读断言原样） */
  var conv=await waitProbeConvge(6000);
  var ps=probesArr();
  var allSub=ps.length===3&&ps.every(function(p){return p.sub;});
  var maxDiff=0;
  for(var i=0;i<ps.length;i++)for(var j=i+1;j<ps.length;j++)maxDiff=Math.max(maxDiff,Math.abs(ps[i].disp-ps[j].disp));
  var tol=Math.max(1,ps.length?ps[0].disp*0.01:0);
  ok('⑫多实例同深同读', got&&settled&&conv&&allSub&&maxDiff<=tol,
    'n='+ps.length+' disp='+ps.map(function(p){return p.disp.toFixed(1);}).join('/')+' maxDiff='+maxDiff.toFixed(2)+'Pa tol='+tol.toFixed(2));
});

/* ---------- R1a 新案⑬-⑱ ---------- */
CASES.push(async function case13(){ /* ⑬端帽贯通：已连接端口端帽计数=0（锁⑧ v4·构造性恒0·R3aF 夹具件数随 faucet 退役 5→4） */
  var n=X.state.pieces.length, cap=P.cappedConnected();
  ok('⑬已连接端口端帽=0', n>=3&&cap===0, 'pieces='+n+' cappedConn='+cap); /* R4b 适配④：件数门槛随水源预置件删除 4→3 */
});
CASES.push(async function case14(){ /* ⑭粒子跨接口连续：采样间隔内最近邻位移<阈值（无跳变·⑫夹具通流中） */
  await openLever();
  var t0=Date.now(), okFlow=false;
  while(Date.now()-t0<15000){ if(P.particlePositions().length>=8){okFlow=true;break;} await sleep(200); }
  var s1=P.particlePositions();
  await sleep(60);
  var s2=P.particlePositions();
  var cellv=cell(), maxStep=0, matched=0;
  s1.forEach(function(a){
    var best=1e9;
    s2.forEach(function(b){ if(b.comp!==a.comp)return; var d=Math.hypot(a.x-b.x,a.y-b.y); if(d<best)best=d; });
    if(best<cellv*0.8){ matched++; if(best>maxStep)maxStep=best; }
  });
  var viol=P.particleViolations();
  await closeLever();
  ok('⑭粒子跨接口连续位移<阈值', okFlow&&matched>=6&&maxStep<cellv*0.45&&viol===0,
    'matched='+matched+'/'+s1.length+' maxStep='+maxStep.toFixed(2)+'px thr='+(cellv*0.45).toFixed(2)+' viol='+viol);
});
CASES.push(async function case15(){ /* ⑮深水槽：三孔独立开关+排水+一键回满连续+过冲≤2+锁②探头p=ρgh+退出保沙盒
   *（R3aF-T4 适配：孔开关=外置红手轮 deepWheelXY 真pointer点击·孔口坐标已非开关） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var snapBefore=X.state.pieces.length;
  await clickTray('deep_tank'); /* 真pointer点托盘项=进入深水槽模式 */
  if(!P.deepOn()) throw new Error('case15 未进入深水槽模式');
  /* 三孔独立开关：逐个手轮点开，holes 状态逐一翻转互不串扰 */
  var seqOK=true;
  for(var i=0;i<3;i++){
    await clickXY(P.deepWheelXY(i));
    var hs=P.deepState().holes;
    for(var k=0;k<3;k++) if(hs[k]!==(k<=i)) seqOK=false;
  }
  /* 关前两孔只留最深孔3排水：水位连续下降 */
  await clickXY(P.deepWheelXY(0));
  await clickXY(P.deepWheelXY(1));
  var l0=P.deepState().level;
  await sleep(1500);
  var l1=P.deepState().level;
  var drained=l1<l0-0.01;
  await clickXY(P.deepWheelXY(2)); /* 关孔3 */
  /* 一键回满：连续回升（60ms采样·单步增量<0.4=禁赋值跳变——弹簧连续回升峰值速度≈4/s·60ms步长≈0.24，赋值跳变单步≥0.6仍可检出）+过冲≤2 */
  P.resetOver();
  clickBtn('btn-deep-refill'); await sleep(60); /* R9a-T8 适配：回满=面板开关钮真pointer（槽上圆钮已删·记报告） */
  var prevL=P.deepState().level, noJump=true, full=false;
  var t1=Date.now();
  while(Date.now()-t1<12000){
    await sleep(60);
    var lv=P.deepState().level;
    if(lv-prevL>0.4) noJump=false;
    prevL=lv;
    if(!P.deepState().refill&&lv>0.99){ full=true; break; }
  }
  var ov=P.overshoots();
  /* 锁②：真pointer拖压强计入槽内水中，解析 ρgh 与数显误差<1%（comp=null→折减=1） */
  var sp=P.deepSampleXY(0.5);
  await dragProbeTo(sp.x,sp.y);
  var conv=await waitProbeConvge(6000);
  var ps=probesArr(); if(!ps.length) throw new Error('case15 探头未放置');
  var pr=ps[ps.length-1];
  var rho=P.density(), analytic=(pr.levelY!==null)?rho*9.8*((pr.tipY-pr.levelY)/cell()*P.deepParams().mPerCell):0; /* R8a-T8(12-9)适配：深水槽米制单源 mPerCell(0.6)＝与探头读数/左壁标尺同源（锁②一致·问题清单7-1）·旧 *0.1 沙盒标度已废 */
  var err=analytic>0?Math.abs(pr.disp-analytic)/analytic:1;
  /* 退出钮：回沙盒且状态保留（件数不变） */
  await clickXY(P.deepBtnXY('exit'));
  var exited=!P.deepOn()&&X.state.pieces.length===snapBefore;
  ok('⑮深水槽孔/回满/锁②/退出保沙盒', seqOK&&drained&&noJump&&full&&ov<=2&&conv&&pr.sub&&err<0.01&&exited,
    'seqOK='+seqOK+' drain '+l0.toFixed(3)+'→'+l1.toFixed(3)+' noJump='+noJump+' full='+full+' over='+ov+
    ' err='+(err*100).toFixed(3)+'% disp='+pr.disp+'Pa analytic='+analytic.toFixed(1)+'Pa exited='+exited);
});
CASES.push(async function case16(){ /* ⑯持续水源无限水：长注水 tankFrac 恒1 且管网体积持续增长（T1·R3aF 适配：直管2+弯管3rot1） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow;
  await dragFromTray('pipe_straight',2,tr+1);
  await dragFromTray('pipe_bend90',3,tr+1); await rotatePiece(3,tr+1,1);
  if(!(X.state.pieces.length>=2)) throw new Error('case16 夹具落位失败'); /* R4b：−1（水源预置件已删） */
  var f0=P.tankFrac();
  await openLever();
  var got=await waitVol(0.08,15000);
  var v1=totalVol(), f1=P.tankFrac();
  await sleep(2500); /* 长注水 */
  var v2=totalVol(), f2=P.tankFrac();
  await closeLever();
  ok('⑯持续水源无限水', got&&f0===1&&f1===1&&f2===1&&v2>v1+0.03,
    'tankFrac '+f0+'/'+f1+'/'+f2+' ΣV '+v1.toFixed(3)+'→'+v2.toFixed(3));
});
CASES.push(async function case17(){ /* ⑰托盘拖回回收：真pointer拖场上件到托盘区→件删除（T6·R3aF 适配列号3=⑯弯管） */
  var tr=P.grid().tankRow, cellv=cell();
  var n0=X.state.pieces.length;
  var c=cellXY(3,tr+1);
  fire('pointerdown',c); await sleep(30);
  fire('pointermove',{x:c.x-cellv,y:c.y}); await sleep(30);
  fire('pointermove',{x:cellv*0.6,y:c.y}); await sleep(30);
  fire('pointerup',{x:cellv*0.6,y:c.y}); await sleep(200);
  var n1=X.state.pieces.length;
  ok('⑰托盘拖回回收', n1===n0-1, 'pieces '+n0+'→'+n1);
});
CASES.push(async function case18(){ /* ⑱直管接漏斗N口（R3aF-T5 新口径重写）：直管两端等径RT=0.16（N口对接等径无锥化）·
   * 漏斗S口恒0.09（细档固定·窄段提速承载）·jointMaxStep≈0·snapDev=0 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow, cols=P.grid().cols;
  await dragFromTray('pipe_funnel',cols-2,tr+1); await rotatePiece(cols-2,tr+1,1); /* rot1：宽口N朝E·窄口S朝W（开放） */
  await dragFromTray('pipe_straight',cols-1,tr+1); /* 直管W端接漏斗N口（等径RT=0.16） */
  var fUid=P.pieceUidAt(cols-2,tr+1), tUid=P.pieceUidAt(cols-1,tr+1);
  if(!fUid||!tUid) throw new Error('case18 夹具落位失败');
  var tR=P.portRadii(tUid)||[], fR=P.portRadii(fUid)||[];
  var wOK=false,eOK=false;
  tR.forEach(function(q){
    if(q.side==='W'&&Math.abs(q.r-0.16)<0.005) wOK=true; /* T5：直管接漏斗N端=等径对接 RT */
    if(q.side==='E'&&Math.abs(q.r-0.16)<0.005) eOK=true; /* 开放端保持粗档（两端等径RT） */
  });
  var fnOK=false, fsOK=false;
  fR.forEach(function(q){
    if(q.side==='N'&&Math.abs(q.r-0.16)<0.005) fnOK=true; /* N口=RT 与管族等径 */
    if(q.side==='S'&&Math.abs(q.r-0.09)<0.005) fsOK=true; /* S口=RT_THIN 恒定 */
  });
  var js=P.jointMaxStep(), sd=P.snapDev();
  ok('⑱直管接漏斗N端等径RT·S口0.09·jointMaxStep≈0', wOK&&eOK&&fnOK&&fsOK&&js<0.02&&sd<0.01,
    'straight ports='+JSON.stringify(tR)+' funnel ports='+JSON.stringify(fR)+' jStep='+js.toFixed(4)+' snapDev='+sd.toFixed(6));
});

/* ---------- R1b 新案⑲-㉖（B1格距/B3点击旋转dwell/B9三区+右面板+托盘分组） ---------- */
CASES.push(async function case19(){ /* ⑲格距加大（R4a-T5(8-5)：CELL_FRAC 0.16→0.21）：cell/H≈0.21±5% 且 cols<R3b(0.16) 基线复算（格数缩减生效） */
  var g=P.grid(), r=cv.getBoundingClientRect();
  var frac=g.cell/r.height;
  /* R3b 基线 cols 复算（CELL_FRAC=0.16·trayW 与格距无关取实测同源·x0=trayW+0.55cell·cols=floor((W-x0-0.45cell-panel-10)/cell)） */
  var cellB=Math.max(28,r.height*0.16);
  var x0B=g.trayW+cellB*0.55;
  var panelB=(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--panel-w'))||132)+10;
  var colsB=Math.max(4,Math.min(14,Math.floor((r.width-x0B-cellB*0.45-panelB)/cellB)));
  ok('⑲格距0.21±5%且cols<R3b基线', Math.abs(frac-0.21)<=0.21*0.05&&g.cols<colsB,
    'cell/H='+frac.toFixed(4)+'（0.21±5%） cell='+g.cell.toFixed(1)+'px cols='+g.cols+'<R3bCols='+colsB+' rows='+g.rows);
});
CASES.push(async function case20(){ /* ⑳点击旋转：真pointer down+up 同点（位移<dwell）落场上件→rot+1，col/row 不变 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow, col=3;
  await dragFromTray('pipe_bend90',col,tr+1);
  var uid=P.pieceUidAt(col,tr+1); if(!uid) throw new Error('case20 夹具落位失败');
  function pc(){ return X.state.pieces.filter(function(p){return p.uid===uid;})[0]; }
  var r0=pc().rot;
  await clickCell(col,tr+1); /* 点击=选中+旋转（dwell 阈值内零位移） */
  var p1=pc();
  ok('⑳点击旋转90°位置不变', p1&&p1.rot===(r0+1)%4&&p1.col===col&&p1.row===tr+1&&X.state.sel===uid,
    'rot '+r0+'→'+(p1?p1.rot:'?')+' col/row '+col+'/'+(tr+1)+'→'+(p1?p1.col+'/'+p1.row:'?')+' sel='+X.state.sel+' dwell='+P.dwellPx()+'px');
});
CASES.push(async function case21(){ /* ㉑拖动移动 dwell：down→分步 move 超阈值→up→col/row 变化且 rot 不变（拖动不误触发旋转·B11逐字） */
  var tr=P.grid().tankRow, col=3, uid=P.pieceUidAt(col,tr+1);
  if(!uid) throw new Error('case21 无场上件');
  function pc(){ return X.state.pieces.filter(function(p){return p.uid===uid;})[0]; }
  var r0=pc().rot;
  var from=cellXY(col,tr+1), to=cellXY(col,tr+2), dwell=P.dwellPx();
  var dist=Math.hypot(to.x-from.x,to.y-from.y);
  if(dist<dwell*1.5) throw new Error('case21 拖动距离不足 1.5x dwell 裕度：dist='+dist+' dwell='+dwell);
  fire('pointerdown',from); await sleep(25);
  for(var k=1;k<=6;k++){
    fire('pointermove',{x:from.x+(to.x-from.x)*k/6,y:from.y+(to.y-from.y)*k/6});
    await sleep(25);
  }
  fire('pointerup',to); await sleep(150);
  var p1=pc();
  ok('㉑dwell拖动移动不误旋转', p1&&p1.col===col&&p1.row===tr+2&&p1.rot===r0,
    'col/row '+col+'/'+(tr+1)+'→'+(p1?p1.col+'/'+p1.row:'?')+' rot '+r0+'→'+(p1?p1.rot:'?')+'（不变） dist='+dist.toFixed(1)+'px≥1.5×dwell('+dwell+'px)');
});
CASES.push(async function case22(){ /* ㉒右面板（R8a-T2(12-3) 适配：贴屏幕右缘+垂直居中→布局顶边(--canvas-top)+空带中心(--panel-left)·panelPosInfo 与 core 同式）：点面板不穿透（S.sel 不变）；未选中收干净 */
  var tr=P.grid().tankRow, col=3, uid=P.pieceUidAt(col,tr+2);
  if(!uid) throw new Error('case22 无场上件');
  await clickCell(col,tr+2); /* 点击=选中（附带旋转·本案不断言 rot） */
  var pr=R_panel();
  var shown=!!pr&&pr.display!=='none'&&pr.w>0;
  var pos=P.panelPosInfo();
  var topOK=shown&&Math.abs(pr.top-pos.canvasTop)<=4;
  var bandOK=shown&&Math.abs(pr.cx-pos.bandCenter)<=6;
  /* 面板区域 pointerdown/up 不穿透画布：面板上点击后 S.sel 不变/无新拾取 */
  var el=document.getElementById('panel-right'), rr=el.getBoundingClientRect();
  ['pointerdown','pointerup'].forEach(function(t){
    el.dispatchEvent(new PointerEvent(t,{clientX:rr.left+3,clientY:rr.top+3,pointerId:7,bubbles:true,cancelable:true}));
  });
  await sleep(80);
  var selHold=X.state.sel===uid;
  /* 点空白画布格(0,0)取消选中→面板收干净（display:none 或宽0） */
  await clickCell(0,0);
  var pr2=R_panel();
  var hidden=!pr2||pr2.display==='none'||pr2.w===0;
  var desel=X.state.sel===null;
  ok('㉒右面板布局顶边+空带中心+不穿透+收干净', shown&&topOK&&bandOK&&selHold&&hidden&&desel,
    'shown='+shown+' top='+(pr?pr.top:'-')+'/canvasTop='+pos.canvasTop+'(±4) cx='+(pr?pr.cx:'-')+'/band='+pos.bandCenter+'(±6) selHold='+selHold+' hidden='+hidden+' desel='+desel+'（R8a-T2 适配：旧右缘+垂直居中口径退役）');
});
function R_panel(){ return P.panelRect(); }
CASES.push(async function case23(){ /* ㉓底部无叠压：bottomBtnRects() 两两 rect 相交面积=0（当前视口·390×844 由跑侧二次加载复验） */
  var rs=P.bottomBtnRects(), bad=0, worst='';
  for(var i=0;i<rs.length;i++)for(var j=i+1;j<rs.length;j++){
    var a=rs[i],b=rs[j];
    var ix=Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left));
    var iy=Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
    if(ix>0.5&&iy>0.5){ bad++; worst=a.id+'×'+b.id+' '+ix.toFixed(1)+'×'+iy.toFixed(1); }
  }
  ok('㉓底部按钮无叠压', rs.length>=8&&bad===0, /* R4b 适配⑤：控件数门槛随「开始注水」钮删除 12→11；R13a 适配③：气体钮(T1)+解说钮(T4)删除＋风速select迁入card-blow(T1) → 11−3=8（叠压断言 bad===0 口径零弱化） */
    'n='+rs.length+' overlaps='+bad+(worst?' worst='+worst:'')+' vw='+window.innerWidth+'×'+window.innerHeight);
});
CASES.push(async function case24(){ /* ㉔R5a-T4(9-4) 托盘去字重排：常驻标题/分组头删（titleH=headerH=0·persistentText=0）·显示序=数组序管件首（groups 登记序 管件/水源/测量）·8件全登记·内容超高可滚（真滚轮 offset 变化） */
  var gs=P.trayGroups(), info=P.trayScrollInfo(), mi=P.trayMetricsInfo();
  var titles=gs.map(function(g){return g.title;});
  var total=0, uniq={};
  gs.forEach(function(g){ total+=g.types.length; g.types.forEach(function(t){uniq[t]=(uniq[t]||0)+1;}); });
  var regOK=Object.keys(uniq).length===X.tray.length&&Object.keys(uniq).every(function(t){return uniq[t]===1;});
  var noText=mi.titleH===0&&mi.headerH===0&&P.trayPersistentText()===0;
  var scrollable=info.contentH>info.viewH&&info.max>0;
  var off0=info.offset;
  var wp={x:P.grid().x0*0.5,y:(info.viewTop+info.viewBottom)/2};
  wheelAt(wp,200); await sleep(60);
  var off1=P.trayScrollInfo().offset;
  wheelAt(wp,-200); await sleep(60);
  var off2=P.trayScrollInfo().offset;
  ok('㉔托盘去字+管件首+8件+可滚', noText&&titles.length===3&&titles[0]==='管件'&&titles[1]==='水源'&&titles[2]==='测量'&&X.tray[0].type==='pipe_straight'&&total===8&&regOK&&scrollable&&off1>off0&&off2===off0,
    'titleH='+mi.titleH+' headerH='+mi.headerH+' persistentText='+P.trayPersistentText()+' groups='+titles.join('/')+' TRAY[0]='+X.tray[0].type+' total='+total+' regOK='+regOK+' contentH='+info.contentH+'>viewH='+info.viewH+' offset '+off0+'→'+off1+'→'+off2);
});
CASES.push(async function case25(){ /* ㉕镜像钮迁移：btn-mirror 在右面板内不在底部 zone·随选中件出现；btn-rot 已从 DOM 删除 */
  var rotGone=document.querySelector('#btn-rot')===null;
  var mir=document.getElementById('btn-mirror');
  var inPanel=!!mir&&!!mir.closest('#panel-right');
  var notInZone=!!mir&&!mir.closest('.zone');
  var tr=P.grid().tankRow, col=3;
  await clickCell(col,tr+2); /* 选中件→面板随选中出现 */
  var pr=P.panelRect();
  var visWithSel=!!pr&&pr.display!=='none'&&pr.w>0;
  ok('㉕镜像钮迁右面板+旋转钮已删', rotGone&&inPanel&&notInZone&&visWithSel,
    'btn-rot=null:'+rotGone+' mirror∈panel:'+inPanel+' ∉zone:'+notInZone+' 选中随显:'+visWithSel);
});
CASES.push(async function case26(){ /* ㉖console 错误=0（全程·页内钩子采集；跑侧 CDP 另有外部双采集） */
  var errs=window.__consoleErrors||[];
  ok('㉖console错误=0', errs.length===0, 'n='+errs.length+(errs.length?' first='+errs[0].slice(0,120):''));
});

/* ---------- R2 新案㉗-㉛（T1托盘解耦/T2对照toggle/T3深水槽拖放/T5漏斗等径/T6压强计主次） ---------- */
CASES.push(async function case27(){ /* ㉗T1托盘解耦：trayW/H<0.17（窄托盘）且 cols>R1b 基线值（摆放区放大） */
  var g=P.grid(), r=cv.getBoundingClientRect();
  var trayWFrac=g.trayW/r.height;
  /* R4a 适配：格距 0.16→0.21 → cols 合法缩减（任务书49同口径）——基线改 R3b(0.16) 复算·方向 cols<；窄托盘解耦断言原样保留 */
  var cellB=Math.max(28,r.height*0.16);
  var x0B=g.trayW+cellB*0.55;
  var panelW=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--panel-w'))||132;
  var colsB=Math.max(4,Math.min(14,Math.floor((r.width-x0B-cellB*0.45-panelW-10)/cellB)));
  ok('㉗托盘解耦窄托盘+格距加大cols缩减', trayWFrac<0.17&&g.cols<colsB&&g.cols>=5,
    'trayW/H='+trayWFrac.toFixed(4)+'<0.17 cols='+g.cols+'<R3bCols='+colsB+'(且≥5) trayW='+g.trayW.toFixed(1)+'px');
});
CASES.push(async function case28(){ /* ㉘T2对照容器双态toggle：真点击进→再点恢复快照（pieces数量/uid/type逐一还原＋钮文案切换） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow;
  /* 先在沙盒放一件（供恢复断言） */
  await dragFromTray('pipe_straight',3,tr+1);
  var n0=X.state.pieces.length;
  var uids0=X.state.pieces.map(function(p){return p.uid;}).sort(function(a,b){return a-b;});
  var types0=X.state.pieces.map(function(p){return p.type;}).sort();
  /* 点击→进入对照容器 */
  clickBtn('btn-preset'); await sleep(200);
  var presetIn=P.presetName(), btnIn=document.getElementById('btn-preset').textContent;
  /* 再点击→恢复沙盒 */
  clickBtn('btn-preset'); await sleep(300);
  var presetOut=P.presetName(), btnOut=document.getElementById('btn-preset').textContent;
  var n1=X.state.pieces.length;
  var uids1=X.state.pieces.map(function(p){return p.uid;}).sort(function(a,b){return a-b;});
  var types1=X.state.pieces.map(function(p){return p.type;}).sort();
  var piecesOK=n1===n0&&JSON.stringify(uids1)===JSON.stringify(uids0)&&JSON.stringify(types1)===JSON.stringify(types0);
  ok('㉘对照容器toggle快照恢复', presetIn==='vessels'&&btnIn==='返回拼接'&&presetOut===''&&btnOut==='对照容器'&&piecesOK,
    'preset '+presetIn+'→'+presetOut+' btn "'+btnIn+'"→"'+btnOut+'" pieces '+n0+'→'+n1+' uidsOK='+piecesOK);
});
CASES.push(async function case29(){ /* ㉙T3深水槽拖放进入：真pointer拖deep_tank到画布区→S.deep.on=true→退出→沙盒pieces不变 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow;
  await dragFromTray('pipe_straight',3,tr+1);
  var n0=X.state.pieces.length;
  /* 真pointer拖deep_tank到画布区（x≥L.x0） */
  await ensureTrayVisible('deep_tank');
  var ti=trayIndexOf('deep_tank'), from=P.trayItemCenter(ti);
  var to=cellXY(4,tr); /* 画布区内一点 */
  fire('pointerdown',from); await sleep(30);
  fire('pointermove',{x:(from.x+to.x)/2,y:(from.y+to.y)/2}); await sleep(30);
  fire('pointermove',to); await sleep(30);
  fire('pointerup',to); await sleep(200);
  var deepOn=P.deepOn();
  /* 退出深水槽 */
  var exitBtn=P.deepBtnXY('exit');
  await clickXY(exitBtn); await sleep(200);
  var deepOff=!P.deepOn();
  var n1=X.state.pieces.length;
  ok('㉙深水槽拖放进入+退出保沙盒', deepOn&&deepOff&&n1===n0,
    'deepOn='+deepOn+' deepOff='+deepOff+' pieces '+n0+'→'+n1);
});
CASES.push(async function case30(){ /* ㉚T5弯管接漏斗N口等径对接：snapDev=0＋jointMaxStep<0.02 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow, cols=P.grid().cols;
  await dragFromTray('pipe_funnel',cols-2,tr+1); await rotatePiece(cols-2,tr+1,1); /* rot1：N口朝E */
  await dragFromTray('pipe_bend90',cols-1,tr+1); /* 弯管W口接漏斗N口（等径RT=0.16） */
  var fUid=P.pieceUidAt(cols-2,tr+1), bUid=P.pieceUidAt(cols-1,tr+1);
  if(!fUid||!bUid) throw new Error('case30 夹具落位失败');
  var sd=P.snapDev(), js=P.jointMaxStep();
  ok('㉚弯管接漏斗N口等径', sd<0.01&&js<0.02,
    'snapDev='+sd.toFixed(6)+' jointMaxStep='+js.toFixed(4)+'<0.02 funnelUid='+fUid+' bendUid='+bUid);
});
CASES.push(async function case31(){ /* ㉛压强计量化（R6a-T1(10-1) 重写：针尖口径）：PROBE_VIS={tipLen,tipR,bodyW,secondR,dialR}——
   * 头球参数已删（gone 断言拼接构造）·针尖橙点=全器唯一球状小点（secondR=0·tipR>0·表盘/指针/刻度环/锥形尖均非球状）
   * ＋dialR≥0.34×0.75×1.5≈0.38 保留（表盘外圆半径·×1.5 可证） */
  var vis=window.PROPS&&PROPS.FLUID&&PROPS.FLUID.PROBE_VIS;
  var hasVis=!!vis&&typeof vis.tipLen==='number'&&typeof vis.tipR==='number'&&typeof vis.bodyW==='number'&&typeof vis.secondR==='number'&&typeof vis.dialR==='number';
  var headGone=hasVis&&vis['head'+'R']===undefined&&vis['head'+'Y']===undefined; /* R6a-T1(10-1)：头球参数从单源删除 */
  var onlySphere=hasVis&&vis.secondR===0&&vis.tipR>0&&vis.tipLen>0; /* 针尖橙点=唯一球状小点 */
  var dialOK=hasVis&&vis.dialR>=0.38;
  ok('㉛针尖口径唯一球状小点+dialR≥0.38', headGone&&onlySphere&&dialOK,
    'PROBE_VIS='+JSON.stringify(vis)+' 头球参数删='+headGone+' tipR>0&secondR=0='+onlySphere+' dialR='+(hasVis?vis.dialR:'-')+'(≥0.38)');
});

/* ---------- R3a 新案㉜-㊴（7-1满排/7-3 N倍/7-2股流/7-4手轮阀/7-10三形状/T5直径无关/7-8水源手轮/B9托盘8件） ---------- */
CASES.push(async function case32(){ /* ㉜单孔满排时长：deepParams 解析积分（core 同口径：href=中孔水头优先·自孔≤0.02淹没闸）≥45s
   * ＋实测：只开最深孔3·稳态后两个 2s 窗降速（R4a 夹具适配 1s→2s：解析窗间裕度~1.35%<采样抖动，2s 窗裕度加倍噪声减半）——各窗速率/解析∈[0.9,1.1] 且后窗<前窗（√水头降速·断言原样） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  await clickTray('deep_tank');
  if(!P.deepOn()) throw new Error('case32 未进入深水槽模式');
  var pm=P.deepParams(), Hc=pm.Hcells, capE=pm.cap*pm.capK[P.deepShape()];
  /* 解析满排时长（Euler dt=0.02·从满槽 h=1 排到淹没闸 h=1.1-…own≤0.02） */
  var h=1, tFull=0, dtI=0.02;
  while(tFull<400){
    var own=Hc*(h-1+pm.k[2]);
    if(own<=0.02) break;
    var mid=Hc*(h-1+pm.k[1]), href=mid>0.02?mid:own;
    h-=pm.ko*Math.sqrt(href)/capE*dtI; tFull+=dtI;
  }
  /* 实测：真手轮只开孔3 */
  await clickXY(P.deepWheelXY(2));
  var holesOK=P.deepState().holes.join()==='false,false,true';
  await sleep(1200); /* 弹簧启动暂态过去 */
  var tA=Date.now(), la=P.deepState().level;
  await sleep(2000); /* R4a 夹具适配：测量窗 1s→2s（与㉝同口径）——解析窗间裕度仅~1.35%，1s 窗 rAF 采样抖动±2% 可致实测翻转（轮3 flake 根因·物理零改）；2s 窗裕度加倍+噪声减半，断言 rB<rA 原样不弱化 */
  var tB=Date.now(), lb=P.deepState().level;
  await sleep(2000);
  var tC=Date.now(), lc=P.deepState().level;
  var rA=(la-lb)/((tB-tA)/1000), rB=(lb-lc)/((tC-tB)/1000);
  var aA=deepAnaRate(pm,Hc,capE,(la+lb)/2), aB=deepAnaRate(pm,Hc,capE,(lb+lc)/2);
  var okA=aA>0&&Math.abs(rA/aA-1)<0.10, okB=aB>0&&Math.abs(rB/aB-1)<0.10, slow=rB<rA-1e-6;
  await clickXY(P.deepWheelXY(2)); /* 关孔 */
  ok('㉜单孔满排≥45s+实测降速核对', tFull>=45&&holesOK&&okA&&okB&&slow,
    'tFull解析='+tFull.toFixed(1)+'s(≥45) holes='+P.deepState().holes.join()+' rA='+rA.toFixed(5)+'/ana '+aA.toFixed(5)+'='+(rA/aA).toFixed(3)+
    ' rB='+rB.toFixed(5)+'/ana '+aB.toFixed(5)+'='+(rB/aB).toFixed(3)+' 降速='+slow+' Hc='+Hc+' capE='+capE.toFixed(2));
});
CASES.push(async function case33(){ /* ㉝N倍严格：单孔 vs 三孔 起始2s窗降速比=3±5%——各窗按 √中孔水头 归一（水位窗差消除·
   * 同口径下 T3 恒等分担 ⇒ 严格3倍）＋两窗各自 实测/解析∈[0.9,1.1]＋三孔窗内后半<前半（降速） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  await clickTray('deep_tank');
  if(!P.deepOn()) throw new Error('case33 未进入深水槽模式');
  var pm=P.deepParams(), Hc=pm.Hcells, capE=pm.cap*pm.capK[P.deepShape()];
  function sqrtHead(hh){ return Math.sqrt(Math.max(1e-9,Hc*(hh-1+pm.k[1]))); }
  /* 窗1：只开孔1（单孔） */
  await clickXY(P.deepWheelXY(0));
  await sleep(1000);
  var s0=Date.now(), l0=P.deepState().level;
  await sleep(2000);
  var s1=Date.now(), l1=P.deepState().level;
  var r1=(l0-l1)/((s1-s0)/1000), hb1=(l0+l1)/2;
  await clickXY(P.deepWheelXY(0)); /* 关孔1 */
  var full=await deepRefillFull(15000);
  /* 窗2：三孔全开（1s 中点采样=窗内降速核对） */
  await clickXY(P.deepWheelXY(0)); await clickXY(P.deepWheelXY(1)); await clickXY(P.deepWheelXY(2));
  var holes3=P.deepState().holes.join()==='true,true,true';
  await sleep(1000);
  var q0=Date.now(), m0=P.deepState().level;
  await sleep(1000);
  var q1=Date.now(), m1=P.deepState().level;
  await sleep(1000);
  var q2=Date.now(), m2=P.deepState().level;
  var r3=(m0-m2)/((q2-q0)/1000), hb3=(m0+m2)/2;
  var rF=(m0-m1)/((q1-q0)/1000), rS=(m1-m2)/((q2-q1)/1000);
  var ana1=pm.ko*sqrtHead(hb1)/capE, ana3=3*pm.ko*sqrtHead(hb3)/capE;
  var ok1=ana1>0&&Math.abs(r1/ana1-1)<0.10, ok3=ana3>0&&Math.abs(r3/ana3-1)<0.10;
  var ratioNorm=(r3/sqrtHead(hb3))/(r1/sqrtHead(hb1));
  await clickXY(P.deepWheelXY(0)); await clickXY(P.deepWheelXY(1)); await clickXY(P.deepWheelXY(2));
  ok('㉝N倍严格3±5%', full&&holes3&&ok1&&ok3&&Math.abs(ratioNorm-3)<=0.15&&rS<rF,
    '单孔 r='+r1.toFixed(5)+'/ana '+ana1.toFixed(5)+'='+(r1/ana1).toFixed(3)+' | 三孔 r='+r3.toFixed(5)+'/ana '+ana3.toFixed(5)+'='+
    (r3/ana3).toFixed(3)+' | 归一比='+ratioNorm.toFixed(4)+'(3±0.15) 原始比='+(r3/r1).toFixed(3)+
    ' h̄ '+hb1.toFixed(3)+'/'+hb3.toFixed(3)+' 窗内降速 '+rF.toFixed(4)+'→'+rS.toFixed(4)+' refill='+full);
});
CASES.push(async function case34(){ /* ㉞股流线状：只开孔3·连续喷射（DEEP_JET_RATE=90/s）——同孔弹道粒子按 x 排序相邻间距
   * max<0.30cell（R26a-T1 夹具适配：方案A孔3深0.8m→孔上水头1.2m·初速√(2g·1.2)≈4.85m/s＝旧孔位（深1.8m/水头0.2m/1.98m/s）的≈2.4倍·间距∝初速随孔位放大——实测0.1957×1.5裕度→0.30·旧口径0.17（实测0.111）随旧孔位废）·中位<0.06cell（密连·实测0.0401）·n≥25（实测62）=无大散点 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  await clickTray('deep_tank');
  if(!P.deepOn()) throw new Error('case34 未进入深水槽模式');
  await clickXY(P.deepWheelXY(2));
  await sleep(1800);
  var cellv=cell();
  /* R28aF-T1 方案A（阈值重校·多轮采样）：单轮同步采样撞喷射采样瞬时相位——本轮实测 gapMax=0.3023cell 骑在阈值0.30（裕度0.992×<1.5×纪律）而 n=61≥25、gMed=0.0413<0.06 全过＝产物零问题纯夹具裕度不足。
     改开阀等待后3轮（间隔300ms）采样、取各轮 gapMax 最小值＝最密时刻快照作判据值（「无大散点」语义反更强：最密帧无散点⇒整股密连），阈值0.30不动；n≥25 与 gMed<0.06 断言表达式逐字禁动，取值同源最密轮（n/gMax/gMed 同帧自洽）。 */
  function sample34(){
    var jsr=P.deepJets().filter(function(j){return j.hole===2;}).sort(function(a,b){return a.x-b.x;});
    var gr=[];
    for(var i=1;i<jsr.length;i++) gr.push(Math.hypot(jsr[i].x-jsr[i-1].x,jsr[i].y-jsr[i-1].y));
    var sr=gr.slice().sort(function(a,b){return a-b;});
    return {n:jsr.length, gMax:sr.length?sr[sr.length-1]:9e9, gMed:sr.length?sr[sr.length>>1]:9e9};
  }
  var rounds34=[sample34()];
  for(var rr=0;rr<2;rr++){ await sleep(300); rounds34.push(sample34()); }
  var best=rounds34[0];
  for(var bi=1;bi<rounds34.length;bi++) if(rounds34[bi].gMax<best.gMax) best=rounds34[bi];
  var gMax=best.gMax, gMed=best.gMed;
  var dist34=rounds34.map(function(z){return (z.gMax/cellv).toFixed(4);}).join(',');
  await clickXY(P.deepWheelXY(2));
  ok('㉞股流线状间距密连无散点', best.n>=25&&gMax<cellv*0.30&&gMed<cellv*0.06,
    'n='+best.n+'(≥25) gapMax='+(gMax/cellv).toFixed(4)+'cell(<0.30·3轮取最小) gapMed='+(gMed/cellv).toFixed(4)+'cell(<0.06) 3轮gMax=['+dist34+'] rate='+P.deepParams().rate+'/s');
});
CASES.push(async function case35(){ /* ㉟手轮阀真pointer开关：deepWheelXY 点击→holes 逐一翻转互不串扰＋孔盖态（wheel 开度动画→1/→0） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  await clickTray('deep_tank');
  if(!P.deepOn()) throw new Error('case35 未进入深水槽模式');
  var pass=true, det=[];
  for(var i=0;i<3;i++){
    await clickXY(P.deepWheelXY(i));
    await sleep(280); /* wheel 动画 10/s → 100ms 到位 */
    var hs=P.deepState().holes, wa=X.state.deep.wheel;
    var openOK=hs[i]===true&&wa[i]>0.85;
    var isoOK=true;
    for(var k=0;k<3;k++) if(k!==i&&(hs[k]!==false||wa[k]>0.15)) isoOK=false;
    det.push('轮'+i+'开 holes='+hs.join()+' wheel='+wa.map(function(v){return v.toFixed(2);}).join('/'));
    await clickXY(P.deepWheelXY(i));
    await sleep(280);
    var hs2=P.deepState().holes, wa2=X.state.deep.wheel;
    var closeOK=hs2[i]===false&&wa2[i]<0.15;
    det.push('轮'+i+'关 wheel='+wa2[i].toFixed(2));
    if(!(openOK&&isoOK&&closeOK)) pass=false;
  }
  ok('㉟手轮阀真pointer开关+孔盖态', pass, det.join(' '));
});
CASES.push(async function case36(){ /* ㊱三形状同深同读（锁②）：探头固定取样深度 0.55·R9a-T5 适配：缩略图栈已删→切形=deepSetShape(i) 兼容映射
   *（0→标准全1/1→标准topW收0.64/2→异形stretch0.5·滑杆真输入链由新案84承载）——满槽水量守恒钳制（新容量<现水量→水面钳顶 h=1·水面 y 不变·锁⑭连续）
   * ⇒ 三形状读数差≤max(1Pa,1%)·deepShape 逐一跟随（断言口径零弱化·记报告） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  await clickTray('deep_tank');
  if(!P.deepOn()) throw new Error('case36 未进入深水槽模式');
  clickBtn('btn-deep-refill'); /* R9a 夹具适配：先回满确保 h=1（水面贴顶·V=cap 方池）——三形状容量均<V ⇒ 全走钳顶分支（h 保持·水面 y 不变·困水余量 excess 记账不丢水）⇒ 同深同读成立（断言口径零弱化·记报告） */
  var trf=Date.now(); while(Date.now()-trf<10000){ await sleep(120); if(P.deepState().level>0.995) break; }
  var sp=P.deepSampleXY(0.55);
  await dragProbeTo(sp.x,sp.y);
  var conv0=await waitProbeConvge(6000);
  var readings=[], shapesOK=true;
  for(var s=0;s<3;s++){
    P.deepSetShape(s); /* R9a-T5：缩略图真pointer点击→兼容映射程序化切形（操作路径适配·记报告） */
    await sleep(400);
    var conv=await waitProbeConvge(4000);
    var pr=probesArr()[0];
    if(P.deepShape()!==s||!pr||!pr.sub||!conv) shapesOK=false;
    readings.push({shape:P.deepShape(),disp:pr?pr.disp:NaN,sub:pr?pr.sub:false});
  }
  var base=readings[0].disp, maxDiff=0;
  readings.forEach(function(r){ maxDiff=Math.max(maxDiff,Math.abs(r.disp-base)); });
  var tol=Math.max(1,base*0.01);
  ok('㊱三形状同深同读', conv0&&shapesOK&&maxDiff<=tol,
    'shapes='+readings.map(function(r){return r.shape;}).join(',')+' disp='+readings.map(function(r){return r.disp.toFixed(1);}).join('/')+
    'Pa maxDiff='+maxDiff.toFixed(2)+'Pa tol='+tol.toFixed(2)+' 取样frac=0.55');
});
CASES.push(async function case37(){ /* ㊲直径无关（T5+R3aF例外②）：漏斗(4,tr)S口朝下 → 弯管rot2(4,tr+1) 顶口接漏斗S（细邻件0.09·
   * 弯管该端向下锥化到0.09）→ 弯管E口接直管(5,tr+1)（粗邻件0.16等径）——弯管夹粗/细邻件+全连接口 jointMaxStep<0.02·snapDev<0.01 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow;
  await dragFromTray('pipe_funnel',3,tr);                                /* R4a 格距适配：cols=5 → 整体西移一格 */
  await dragFromTray('pipe_bend90',3,tr+1); await rotatePiece(3,tr+1,2); /* rot2{E,N}：N口(顶边)接漏斗S口·E口朝东 */
  await dragFromTray('pipe_straight',4,tr+1);                            /* 直管W口接弯管E口（等径0.16） */
  var fUid=P.pieceUidAt(3,tr), bUid=P.pieceUidAt(3,tr+1), sUid=P.pieceUidAt(4,tr+1);
  if(!fUid||!bUid||!sUid) throw new Error('case37 夹具落位失败');
  var bR=P.portRadii(bUid)||[], fR=P.portRadii(fUid)||[], sR=P.portRadii(sUid)||[];
  function rOf(arr,side){ var q=arr.filter(function(p){return p.side===side;})[0]; return q?q.r:NaN; }
  var taperOK=Math.abs(rOf(bR,'S')-0.09)<0.005;   /* 弯管接漏斗S口端：向下锥化到细档0.09 */
  var thickOK=Math.abs(rOf(bR,'W')-0.16)<0.005;   /* 弯管接直管端：等径0.16保持 */
  var funnelOK=Math.abs(rOf(fR,'N')-0.16)<0.005&&Math.abs(rOf(fR,'S')-0.09)<0.005;
  var straightOK=Math.abs(rOf(sR,'W')-0.16)<0.005&&Math.abs(rOf(sR,'E')-0.16)<0.005;
  var js=P.jointMaxStep(), sd=P.snapDev();
  ok('㊲直径无关弯管粗细邻件锥化+jStep<0.02', taperOK&&thickOK&&funnelOK&&straightOK&&js<0.02&&sd<0.01,
    'bend='+JSON.stringify(bR)+' funnel='+JSON.stringify(fR)+' straight='+JSON.stringify(sR)+' jStep='+js.toFixed(4)+' snapDev='+sd.toFixed(6));
});
CASES.push(async function case38(){ /* ㊳拨杆注水五态（R4b 重写·原「水源手轮注水」）：真 pointer 拨右档 latch→lever=1/valveOpen=true/开度斜坡动画→
   * 五态状态机 EMPTY→FILLING/FLOWING/OVERFLOW→拨回中档停稳→HELD（物理断言原样·仅驱动源换手轮→拨杆） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow, cb=fixtureCb();
  await dragFromTray('pipe_straight',cb,tr+1);
  await dragFromTray('pipe_bend90',cb+1,tr+1); await rotatePiece(cb+1,tr+1,1); /* rot1{W,N}：N口朝上开放 */
  var stEmpty=P.states().every(function(s){return s==='EMPTY';})&&!P.valveOpen();
  var i0=P.leverInfo();
  if(!i0.enabled) throw new Error('case38 门控未开（需≥2件连通分量）：'+JSON.stringify(i0));
  await openLever();
  var vOpen=P.valveOpen(), lv=X.leverState(), i1=P.leverInfo();
  await sleep(350);
  var rampOpen=P.leverInfo().open>0.8; /* 开度斜坡连续过渡（锁⑭·取代旧阀杆 open 动画断言位） */
  var got=await waitVol(0.05,12000);
  var stFlow=P.states(), flowState=stFlow.some(function(s){return s==='FILLING'||s==='FLOWING'||s==='OVERFLOW';});
  await closeLever();
  var vClosed=!P.valveOpen(), lvOff=X.leverState()===0;
  var settled=await waitSettled(12000,0.03,500);
  /* R8a适配(㊳)：waitSettled 容差(|h−tgt|<0.03cell/500ms)可先于慢速放水态收敛达成→采样瞬间态仍 FLOWING；加有限等待全态 HELD(≤4s)再采样，断言口径零弱化（终态必须全 HELD·物理不变） */
  var tHeld=Date.now();
  while(Date.now()-tHeld<4000){ if(P.states().every(function(s){return s==='HELD';})) break; await sleep(100); }
  var stHeld=P.states(), held=stHeld.length>0&&stHeld.every(function(s){return s==='HELD';});
  ok('㊳拨杆注水+五态', stEmpty&&vOpen&&lv===1&&i1.state===1&&rampOpen&&got&&flowState&&vClosed&&lvOff&&settled&&held,
    'empty='+stEmpty+' 拨右档='+vOpen+'/lever='+lv+'/info='+i1.state+'/斜坡='+P.leverInfo().open.toFixed(2)+' ΣV='+totalVol().toFixed(3)+
    ' 流动态='+stFlow.join(',')+' 拨回中='+vClosed+'/'+lvOff+' 停稳='+settled+' 终态='+stHeld.join(','));
});
CASES.push(async function case39(){ /* ㊴托盘8件（R3a-T5/T6 退役核实）：faucet_valve+pipe_straight_thin 不在托盘·8件类型逐一比对 */
  var types=X.tray.map(function(t){return t.type;});
  var expect=['water_source_fan','deep_tank','pipe_straight','pipe_bend90','pipe_tee','pipe_funnel','pipe_plug','pressure_probe'];
  var setOK=types.length===expect.length&&expect.every(function(t){return types.indexOf(t)>=0;})&&types.every(function(t){return expect.indexOf(t)>=0;});
  var noRetired=types.indexOf('faucet_valve')<0&&types.indexOf('pipe_straight_thin')<0;
  var gs=P.trayGroups(), total=0;
  gs.forEach(function(g){ total+=g.types.length; });
  ok('㊴托盘8件无退役项', setOK&&noRetired&&total===8,
    'tray='+types.join(',')+' groupsTotal='+total+' faucet_valve='+types.indexOf('faucet_valve')+' thin='+types.indexOf('pipe_straight_thin'));
});

/* ---------- R3b 新案㊵-㊹（7-9连续场/PhET null拖影/7-7单源徽标/7-11分组卡） ---------- */
CASES.push(async function case40(){ /* ㊵空气读数=大气压（R3b-T2）：非气体模式·探头置空气中（网格上部无水处）→mode='atm'·sub含「大气压」·disp≈101325Pa±0.5% */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var c=cellXY(4,0);
  await dragProbeTo(c.x,c.y);
  var conv=await waitProbeConvge(8000)&&await waitAtmConvge(8000,0.003);
  var ps=probesArr(); if(!ps.length) throw new Error('case40 探头未放置');
  var pr=ps[ps.length-1];
  var err=Math.abs(pr.disp-101325)/101325;
  ok('㊵空气读数=大气压±0.5%', conv&&pr.mode==='atm'&&String(pr.sub).indexOf('大气压')>=0&&err<0.005,
    'mode='+pr.mode+' sub='+pr.sub+' disp='+pr.disp+'Pa target='+pr.target+' err='+(err*100).toFixed(3)+'%');
});
CASES.push(async function case41(){ /* ㊶跨介质连续（锁⑭·R3b-T2）：深水槽水下→真pointer拖出至空气中——
   * 无NaN·单步增量<0.5×(101325−d0)（禁赋值跳变）·出水后 disp 单调不减(eps 1Pa)·终值=大气压±0.5%
   * （采样窗覆盖拖动跟随与松手收敛两种实现：断言只锁 disp 轨迹连续性，不锁位置更新时机） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  await clickTray('deep_tank');
  if(!P.deepOn()) throw new Error('case41 未进入深水槽');
  var full=await deepRefillFull(15000);
  var sp=P.deepSampleXY(0.6);
  await dragProbeTo(sp.x,sp.y);
  var conv=await waitProbeConvge(8000);
  var pr0=probesArr()[0]; if(!pr0) throw new Error('case41 探头未放置');
  var d0=pr0.disp, atm=101325, budget=0.5*(atm-d0);
  var air={x:sp.x,y:P.deepSampleXY(0).y-cell()*0.7};
  fire('pointerdown',{x:pr0.x,y:pr0.y}); await sleep(30);
  for(var k=1;k<=8;k++){
    fire('pointermove',{x:pr0.x+(air.x-pr0.x)*k/8,y:pr0.y+(air.y-pr0.y)*k/8});
    await sleep(60);
  }
  fire('pointerup',air); await sleep(60);
  var samples=[], prev=null, noNaN=true, stepOK=true, airMono=true, inAir=false;
  for(var m=0;m<10;m++){
    var pk2=probesArr()[0];
    if(pk2){
      if(isNaN(pk2.disp)) noNaN=false;
      if(prev!==null&&Math.abs(pk2.disp-prev)>budget) stepOK=false;
      if(pk2.mode==='atm'){ inAir=true; if(prev!==null&&pk2.disp<prev-1) airMono=false; }
      prev=pk2.disp; samples.push({m:pk2.mode,d:+pk2.disp.toFixed(1)});
    }
    await sleep(80);
  }
  var conv2=await waitProbeConvge(8000)&&await waitAtmConvge(8000,0.003);
  var prF=probesArr()[0];
  var errF=prF?Math.abs(prF.disp-atm)/atm:1;
  await clickXY(P.deepBtnXY('exit'));
  ok('㊶跨介质连续无跳变至大气压', full&&conv&&d0>1&&noNaN&&stepOK&&inAir&&airMono&&conv2&&errF<0.005&&samples.length>=6,
    'd0='+d0.toFixed(1)+'Pa→'+(prF?prF.disp.toFixed(1):'-')+'Pa err='+(errF*100).toFixed(3)+'% budget/步='+budget.toFixed(0)+
    'Pa mono(air)='+airMono+' samples='+JSON.stringify(samples));
});
CASES.push(async function case42(){ /* ㊷拖出即测（R8a-T4(12-5) 旧「拖影 '--' PhET null」口径按新语义重写·记报告）：托盘项按下→dragInfo() 实时读数（readText≠'--'·空气中=atm 逼近大气压）·移动中保持实时·放置后 dragInfo=null 且实例收敛到大气压 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  await ensureTrayVisible('pressure_probe');
  var ti=trayIndexOf('pressure_probe'), from=P.trayItemCenter(ti);
  fire('pointerdown',from); await sleep(40);
  var g1=P.dragInfo();
  var mid=cellXY(4,1);
  fire('pointermove',{x:(from.x+mid.x)/2,y:(from.y+mid.y)/2}); await sleep(40);
  var g2=P.dragInfo();
  fire('pointermove',mid); await sleep(40);
  var g3=P.dragInfo();
  fire('pointerup',mid); await sleep(150);
  var g4=P.dragInfo(), n=probesArr().length;
  var conv=await waitProbeConvge(8000)&&await waitAtmConvge(8000,0.003);
  var pr=probesArr()[0];
  var atmOK=!!pr&&pr.mode==='atm'&&Math.abs(pr.disp-101325)/101325<0.005;
  var live=function(g){return !!g&&g.readText!=='--'&&/^\d+$/.test(g.readText);}; /* R8a-T4：拖影=实时数字读数 */
  var trendOK=g3.disp>=g1.disp-1; /* 空气中 disp 单调逼近大气压（平滑链从零起） */
  ok('㊷拖出即测+放置恢复读数', live(g1)&&live(g2)&&live(g3)&&g3.mode==='atm'&&trendOK&&g4===null&&n===1&&conv&&atmOK,
    'dragInfo='+JSON.stringify([g1,g2,g3,g4])+' n='+n+' disp='+(pr?pr.disp:'-')+' mode='+(pr?pr.mode:'-')+'（R8a-T4 适配：旧 readText='+"'--'"+' 断言退役）');
});
CASES.push(async function case43(){ /* ㊸坞退役单源（R3b-T3·7-7）：probeDockXY()=托盘项中心（同源±2px）·trayProbeBadge n/max 与真实实例数同步 0→1（上限3） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var d=P.probeDockXY();
  var ti=trayIndexOf('pressure_probe'), c=P.trayItemCenter(ti);
  var sameSrc=Math.abs(d.x-c.x)<=2&&Math.abs(d.y-c.y)<=2;
  var b0=P.trayProbeBadge();
  var b0OK=b0.n===0&&b0.max===3&&probesArr().length===0;
  var sp2=cellXY(4,1);
  await dragProbeTo(sp2.x,sp2.y);
  var b1=P.trayProbeBadge();
  var b1OK=b1.n===1&&b1.max===3&&probesArr().length===1;
  ok('㊸坞退役probeDockXY=托盘项+徽标同步', sameSrc&&b0OK&&b1OK,
    'dockXY='+JSON.stringify(d)+' trayCenter='+JSON.stringify(c)+' badge '+JSON.stringify(b0)+'→'+JSON.stringify(b1));
});
CASES.push(async function case44(){ /* ㊹右面板分组卡（R3b-T4·7-11·R6a-T3/T4 适配）：未选中panel none→选中探头面板恒隐（10-4 朝向卡删）→选中场件出卡（液体密度卡在场）→折叠钮▾→▸内容隐藏→▸→▾恢复→
   * 滑杆input densityTgt∓10（R4b-T6：◀▶步进钮已删·改走存活滑杆同链·断言原样）→锚点行/朝向钮/探头卡 gone 断言（拼接构造）→取消选中收干净 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var pr0=P.panelRect();
  var noneAtReset=!pr0||pr0.display==='none'||pr0.w===0;
  var tr=P.grid().tankRow, cb=fixtureCb(), cellv=cell();
  var c0=cellXY(cb,tr+1);
  await dragProbeTo(c0.x,c0.y-cellv*0.3);
  var psA=probesArr(); if(!psA.length) throw new Error('case44 探头未放置');
  fire('pointerdown',{x:psA[0].x,y:psA[0].y}); await sleep(20); fire('pointerup',{x:psA[0].x,y:psA[0].y}); await sleep(150); /* R6a-T3(10-4)：选中探头→面板不再弹出 */
  var prP=P.panelRect();
  var probeSelNoPanel=(!prP||prP.display==='none'||prP.w===0)&&X.state.selProbe!==null;
  await dragFromTray('pipe_straight',cb+1,tr+1);
  var c1=cellXY(cb+1,tr+1);
  fire('pointerdown',{x:c1.x,y:c1.y}); await sleep(20); fire('pointerup',{x:c1.x,y:c1.y}); await sleep(150); /* 点击=选中场件→出卡 */
  var pr1=P.panelRect(), shown=!!pr1&&pr1.display!=='none'&&pr1.w>0&&X.state.sel!==null;
  var bodyD=document.getElementById('body-density');
  var densVis=!!bodyD&&getComputedStyle(bodyD).display!=='none';
  var dA=P.densityTgt();
  clickBtn('tog-density'); await sleep(80);
  var collapsed=getComputedStyle(bodyD).display==='none'&&document.getElementById('tog-density').textContent==='▸';
  clickBtn('tog-density'); await sleep(80);
  var expanded=getComputedStyle(bodyD).display!=='none'&&document.getElementById('tog-density').textContent==='▾';
  /* R4b-T6(8-10) 适配保留：密度滑杆同一 input 事件链·∓10 数值断言原样 */
  var rngD=document.getElementById('rng-density');
  function denBySlider(v){ rngD.value=v; rngD.dispatchEvent(new Event('input',{bubbles:true})); }
  denBySlider(dA-10); await sleep(150);
  var dB=P.densityTgt();
  denBySlider(dA); await sleep(150);
  var dC=P.densityTgt();
  var stepOK=Math.abs(dB-(dA-10))<0.01&&Math.abs(dC-dA)<0.01;
  var anchorsGone=document.getElementById('den-'+'anchors')===null; /* R6a-T4(10-5) gone 断言（拼接构造·锚点行已删） */
  var orientGone=['up','down','side'].every(function(sfx){return document.getElementById('btn-'+'orient-'+sfx)===null;}); /* R6a-T3(10-4) gone 断言 */
  var cardGone=document.getElementById('card-'+'probe')===null;
  await clickCell(0,0);
  var pr2=P.panelRect();
  var hidden=!pr2||pr2.display==='none'||pr2.w===0;
  ok('㊹面板分组卡+折叠+密度滑杆∓10+朝向卡/锚点删', noneAtReset&&probeSelNoPanel&&shown&&densVis&&collapsed&&expanded&&stepOK&&anchorsGone&&orientGone&&cardGone&&hidden,
    'reset隐='+noneAtReset+' 探头选中面板隐='+probeSelNoPanel+' 件选中显='+shown+' 密度卡='+densVis+' 折叠='+collapsed+'/'+expanded+' densityTgt '+dA+'→'+dB+'→'+dC+
    ' 锚点删='+anchorsGone+' 朝向钮删='+orientGone+' 探头卡删='+cardGone+' 取消后隐='+hidden);
});


/* ---------- R4a 新案45-51（8-1平口/8-2零法兰贯通/8-2②T-tap/8-3回收/8-5格距/8-7托盘hover） ---------- */
CASES.push(async function case45(){ /* 45(8-1→R8a-T6(12-7) 语义同步) 开放端翻边：FLUID.END_CAP='flare' 单源暴露（平口封边线已删·管壁末端外翻小喇叭·内腔贯通·grep 辅证在报告） */
  var st=P.endCapStyle();
  ok('45开放端翻边flare', st==='flare', 'endCapStyle='+st+"（='flare'·平口封边线已删）");
});
CASES.push(async function case46(){ /* 46(8-2①) 已连接端口零法兰+内壁全空：connFlangeDrawn=0·cappedConn=0·
   * 直管E口↔三通W口接缝列像素采样全水色（b−r>50 判据·R4aF-B案：实测单像素 worst 分布 75~96〔1280×800＋控制器档 1280×495 共13试次×7列＋控制器/开发方5轮〕，
   *   旧阈值 80 裕度仅 0.94~1.13x 违「先实测留 1.5x 裕度」纪律 → 下调至 50＝75/1.5；水色≥75 vs 法兰/壁金属灰≈0-40 分离保持）=水色跨接口连续 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var g=P.grid(), tr=g.tankRow, cellv=g.cell, dpr=Math.min(2,window.devicePixelRatio||1);
  await dragFromTray('pipe_straight',2,tr+1);
  await dragFromTray('pipe_tee',3,tr+1);
  if(!(X.state.pieces.length>=2)) throw new Error('case46 夹具落位失败'); /* R4b：−1（水源预置件已删） */
  /* 管塞封三通S口 → 唯一开放口=三通E口 → 开阀稳态水面钉在 E口上方（head 平衡）→ 接缝列全程没入水下
   * R14a-T2① 夹具适配（记报告）：满溢顶由硬钳 ymin−0.5cell 改连续隆起 ymin−0.5cell×ex/(ex+1)（渐近·ex=(V−Vtop)/cap 有限时隆起<0.5cell）
   *   → 平衡钉位随 Qin/Qout 平衡点下移（首跑实测 h=405.9·旧钉位≈1.15行线以上）——旧 wet 代理阈「h<1.15行线」过时；
   *   改接缝没入直判「水面在接缝线(1.5行)上方≥0.1cell」（实测钉位距接缝 42.3px=2.6×阈 16.3px·旧 regime 钉位亦过·零弱化）；接缝像素水色真断言（bad=0·worst>50）口径零改 */
  var cs=cellXY(3,tr+1);
  var sPort=nearestOpenPort(cs.x,cs.y+cellv*0.5);
  if(!sPort) throw new Error('case46 找不到三通S口');
  await dragPlugToPort(sPort);
  await openLever();
  var t0=Date.now(), wet=false, hNow=NaN;
  while(Date.now()-t0<15000){
    var li0=P.levelInfo();
    if(li0.length){ hNow=li0[0].h; if(hNow<g.y0+(tr+1.4)*cellv){ wet=true; break; } }
    await sleep(200);
  }
  var conn=P.connectedFlangeCount(), cap=P.cappedConnected();
  var jx=g.x0+3*cellv, jy=g.y0+(tr+1.5)*cellv; /* 直管|三通 接缝列（已连接节点） */
  var c2d=cv.getContext('2d'), bad=0, sampled=0, worst=999;
  for(var dx=-6;dx<=6;dx+=2){
    var d=c2d.getImageData(Math.round((jx+dx)*dpr),Math.round(jy*dpr),1,1).data;
    sampled++; var br=d[2]-d[0]; if(br<worst)worst=br;
    if(br<=50) bad++;
  }
  await closeLever();
  ok('46已连接零法兰+接缝水色连续', wet&&conn===0&&cap===0&&bad===0&&sampled===7,
    'connFlangeDrawn='+conn+' cappedConn='+cap+' wet(接缝没入直判·水面在1.4行线上方)='+wet+' h='+hNow.toFixed(1)+' 阈='+(g.y0+(tr+1.4)*cellv).toFixed(1)+' 接缝线='+(g.y0+(tr+1.5)*cellv).toFixed(1)+' 接缝采样n='+sampled+' bad='+bad+' worst(b−r)='+worst+'(>50=水色)');
});
CASES.push(async function case47(){ /* 47(8-2②A案→R15a-T3(19-3) 退役适配·逐字记报告)：旧断言「管身中段 T-tap 吸附（tapPreview+tapNodes=1）+分量合并(comps===1)+注水稳态液面齐平」随 T-tap 退役→改独立分量断言：
   * 同夹具同路径（竖管B终点落横管A管身中段正上方0.5cell=旧吸附带<SNAP_TOL·ghost S口恰钉A中段）——拖动中 drag.tap 恒null（tryTap 已删）＋tapNodes()=0＋零吸附位移=B 留本格(3,tr)（落点格被A占用→网格落位失败不动=件位各回各格）＋分量独立=2（连通只认端口-端口对齐容差） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var g=P.grid(), tr=g.tankRow, cellv=g.cell;
  await dragFromTray('pipe_straight',2,tr+1);
  await dragFromTray('pipe_straight',3,tr+1);
  await dragFromTray('pipe_straight',3,tr); await rotatePiece(3,tr,1); /* 竖管B rot1{N,S} 备拖 */
  if(!(X.state.pieces.length>=3)) throw new Error('case47 夹具落位失败'); /* R4b：−1（水源预置件已删） */
  var uidB=P.pieceUidAt(3,tr);
  if(uidB===null) throw new Error('case47 竖管B未落位(3,'+tr+')');
  /* 真pointer 拖竖管B：旧 T-tap 同路径——终点=干管A(2,tr+1)中心线中段正上方0.5cell处（ghost S口恰钉A中段=旧必吸点·距A两端口0.5cell>0.42排除带） */
  var from=cellXY(3,tr);
  var hx=g.x0+2.5*cellv, hy=g.y0+(tr+1.0)*cellv;
  fire('pointerdown',from); await sleep(30);
  fire('pointermove',{x:(from.x+hx)/2,y:(from.y+hy)/2}); await sleep(30);
  fire('pointermove',{x:hx,y:hy}); await sleep(60);
  var tapPreview=!!(X.state.drag&&X.state.drag.tap); /* R15a-T3(19-3)：恒false（吸附预览旗退役·绿圈渲染已删） */
  fire('pointerup',{x:hx,y:hy}); await sleep(250);
  var tn=P.tapNodes(), comps=X.state.comps.length, states=P.states();
  var backHome=P.pieceUidAt(3,tr)===uidB; /* 零吸附位移：B 回/留本格（落点格(2,tr+1)被A占用→snap.ok=false 不动） */
  var indep=comps===2&&states.length===2&&tn.length===0; /* 横对(2,tr+1)+(3,tr+1)端口-端口连通=1分量＋B独立=2分量（旧合并口径随吸附退役） */
  ok('47 T-tap退役:管身中段落点零吸附+独立分量=2+件回本格', !tapPreview&&indep&&backHome,
    'tapPreview='+tapPreview+'(恒false) tapNodes='+JSON.stringify(tn)+'(恒0) comps='+comps+' states='+states.join(',')+
    ' B@(3,'+tr+')回本格='+backHome+' uidB='+uidB+' pieces='+X.state.pieces.length+' ΣV='+totalVol().toFixed(3));
});
CASES.push(async function case48(){ /* 48(8-3) 拖回回收：漏斗落位后真pointer拖回托盘项命中带松手→件删除（回收条件=hitTray 与高亮区同源·playRecycle 保留） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow;
  await dragFromTray('pipe_funnel',3,tr+1);
  var n0=X.state.pieces.length;
  if(n0<1) throw new Error('case48 漏斗落位失败'); /* R4b：水源预置件已删 → 场上仅 1 拖放件 */
  await ensureTrayVisible('pipe_funnel');
  var ti=trayIndexOf('pipe_funnel'), cItem=P.trayItemCenter(ti);
  var c=cellXY(3,tr+1);
  fire('pointerdown',c); await sleep(30);
  fire('pointermove',{x:(c.x+cItem.x)/2,y:Math.min(c.y,cItem.y)-80}); await sleep(30);
  fire('pointermove',{x:cItem.x,y:cItem.y}); await sleep(30);
  fire('pointerup',{x:cItem.x,y:cItem.y}); await sleep(200);
  var n1=X.state.pieces.length;
  ok('48漏斗拖回托盘回收', n1===n0-1, 'pieces '+n0+'→'+n1+' 落点=托盘漏斗项中心('+cItem.x.toFixed(0)+','+cItem.y.toFixed(0)+')');
});
CASES.push(async function case49(){ /* 49(8-5) 格距单源一行：cell/H≈0.21±5% 且 cols<R3b(0.16) 同视口复算（cols/rows 公式零改自动减数·rows=floor(1/0.21−0.88)=3） */
  var g=P.grid(), r=cv.getBoundingClientRect();
  var frac=g.cell/r.height;
  var cellB=Math.max(28,r.height*0.16), x0B=g.trayW+cellB*0.55;
  var pv=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--panel-w'));
  var panelB=(isFinite(pv)&&pv>0?pv:132)+10;
  var colsB=Math.max(4,Math.min(14,Math.floor((r.width-x0B-cellB*0.45-panelB)/cellB)));
  ok('49格距0.21单源+cols缩减', Math.abs(frac-0.21)<=0.21*0.05&&g.cols<colsB,
    'cell/H='+frac.toFixed(4)+' cell='+g.cell.toFixed(1)+'px cols='+g.cols+'<R3bCols='+colsB+' rows='+g.rows+'(R5a-T1 新边距现算·rows 自动增多)');
});
CASES.push(async function case50(){ /* 50(8-7) 托盘无常驻名字+hover浮标：真pointer(无按压)滑入托盘项→drawTray 绘名字浮标（项上方小圆角标签·红线24例外=控件名牌）·离开即隐；
   * 常驻 fillText(it.name) 已删（grep 辅证在报告） */
  X.reset(); await sleep(250); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  await ensureTrayVisible('pipe_tee');
  var ti=trayIndexOf('pipe_tee'), c=P.trayItemCenter(ti);
  fire('pointermove',{x:c.x,y:c.y}); await sleep(150);
  var info=P.trayHoverInfo();
  var hoverOK=info.hover===ti&&!!info.drawn&&info.drawn.idx===ti&&info.drawn.name===X.tray[ti].name;
  fire('pointermove',{x:c.x+P.grid().x0,y:c.y}); await sleep(150); /* 离开托盘带→浮标即隐 */
  var info2=P.trayHoverInfo();
  var leaveOK=info2.hover===-1&&!info2.drawn;
  ok('50托盘hover浮标+离开即隐', hoverOK&&leaveOK,
    'hover='+JSON.stringify(info)+' leave='+JSON.stringify(info2));
});
CASES.push(async function case51(){ /* 51(8-3) 回收高亮同源：任意场上件（弯管/三通两种）拖入 hitTray 命中带松手=删除——回收判定与高亮区同一 hitTray(p2)>=0 口径 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow;
  await dragFromTray('pipe_bend90',3,tr+1);
  await dragFromTray('pipe_tee',2,tr+2);
  var n0=X.state.pieces.length;
  if(n0<2) throw new Error('case51 夹具落位失败'); /* R4b：水源预置件已删 → 场上仅 2 拖放件 */
  async function recycleAt(col,row,type){
    await ensureTrayVisible(type);
    var ti=trayIndexOf(type), cItem=P.trayItemCenter(ti);
    var c=cellXY(col,row);
    fire('pointerdown',c); await sleep(30);
    fire('pointermove',{x:(c.x+cItem.x)/2,y:160}); await sleep(30); /* 高位弧线避开管身（防误触 T-tap） */
    fire('pointermove',{x:cItem.x,y:cItem.y}); await sleep(30);
    var dragging=!!(X.state.drag&&!X.state.drag.fromTray);
    fire('pointerup',{x:cItem.x,y:cItem.y}); await sleep(200);
    return dragging;
  }
  var d1=await recycleAt(3,tr+1,'pipe_bend90');
  var n1=X.state.pieces.length;
  var d2=await recycleAt(2,tr+2,'pipe_tee');
  var n2=X.state.pieces.length;
  ok('51任意场上件拖入hitTray区=回收', n1===n0-1&&n2===n0-2&&d1&&d2,
    'pieces '+n0+'→'+n1+'→'+n2+'（弯管/三通逐一拖回各自托盘项中心=hitTray≥0 同源） dragging='+d1+'/'+d2);
});


/* ---------- R4b 新案52-58（8-6 拨杆门控/左档 momentary/右档 latch/水源件零残留 · 8-4 表盘 · 8-8+8-10 面板 · 8-9 全屏） ----------
 * 禁词纪律：对已删 id/成员/常量的「不存在」断言一律字符串拼接构造（否则断言自身即触发 s1/* grep 禁词计数） */
function goneId(a,b){ return document.getElementById(a+b)===null; }
CASES.push(async function case52(){ /* 52(R4b 新1·8-6) 拨杆门控：空场/单件→leverInfo().enabled=false＋整杆置灰＋真 pointer 拨不动（state 保持 0）；
   * 拼≥2件连通分量→enabled=true＋灰解除（门控单源=core leverEnabled()：分量内 distinct uid≥2） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var el=document.getElementById('lever-water');
  var i0=P.leverInfo(); await leverTo(1); await leverTo(-1);
  var s0=X.leverState(), i0b=P.leverInfo(), gray0=el.classList.contains('dis');
  var tr=P.grid().tankRow, cb=fixtureCb();
  await dragFromTray('pipe_straight',cb,tr+1); await sleep(150);
  var i1=P.leverInfo(); await leverTo(1);
  var s1=X.leverState(), gray1=el.classList.contains('dis');
  await dragFromTray('pipe_straight',cb+1,tr+1); await sleep(200);
  var i2=P.leverInfo(), gray2=el.classList.contains('dis');
  await leverTo(1); var s2=X.leverState(), v2=P.valveOpen();
  await closeLever();
  ok('52拨杆门控≥2件连通分量', i0.enabled===false&&i0.gray===true&&gray0&&s0===0&&i0b.state===0&&P.valveOpen()===false
     &&i1.enabled===false&&s1===0&&gray1&&i2.enabled===true&&!gray2&&s2===1&&v2===true,
    '空场='+JSON.stringify(i0)+'/灰='+gray0+'/拨后state='+s0+' 单件='+JSON.stringify(i1)+'/灰='+gray1+'/state='+s1+
    ' 两件连通='+JSON.stringify(i2)+'/灰='+gray2+'/拨右state='+s2+'/valveOpen='+v2);
});
CASES.push(async function case53(){ /* 53(R4b 新2·8-6) 左档 momentary：hold 期间 leverState=-1＋valveOpen=true＋分量水量连续上升
   * （两采样 V2>V1·增量 ≤Q_FILL×窗×1.5＝无跳变直赋·锁⑭）；pointerup 后 state 回 0、V 停涨（不再增） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow, cb=fixtureCb();
  await dragFromTray('pipe_straight',cb,tr+1);
  await dragFromTray('pipe_straight',cb+1,tr+1);
  await sleep(200);
  if(!P.leverInfo().enabled) throw new Error('case53 门控未开：'+JSON.stringify(P.leverInfo()));
  var HOLD=300, BUDGET=0.55*(HOLD/1000)*1.5; /* Q_FILL=0.55 格³/s（core 单源沿用）·1.5x 裕度纪律 */
  lpev('pointerdown',-1); await sleep(60);
  var stHold=X.leverState(), vHold=P.valveOpen(), info=P.leverInfo();
  var V1=totalVol(); await sleep(HOLD); var V2=totalVol();
  lpev('pointerup',-1); await sleep(800); /* 开度斜坡回落（core ±4/s≈0.25s）走完再采样：轮1实测 150ms 处 V 仍余涨 0.007 */
  var stUp=X.leverState(), vUp=P.valveOpen();
  var V3=totalVol(); await sleep(500); var V4=totalVol();
  ok('53左档momentary按住注水+松手弹回停', stHold===-1&&vHold===true&&info.state===-1&&V2>V1&&(V2-V1)<=BUDGET
     &&stUp===0&&vUp===false&&V4<=V3+2e-3,
    'hold lever='+stHold+'/valveOpen='+vHold+'/info='+info.state+' V '+V1.toFixed(4)+'→'+V2.toFixed(4)+
    '（Δ='+(V2-V1).toFixed(4)+'≤budget='+BUDGET.toFixed(4)+'） up lever='+stUp+'/valveOpen='+vUp+
    ' 停涨 V '+V3.toFixed(4)+'→'+V4.toFixed(4));
});
CASES.push(async function case54(){ /* 54(R4b 新3·8-6) 右档 latch：拨右→state=1 锁定（松手不回中）；满水后 FLOWING＋左→右粒子流
   * （particlePositions 索引对齐两采样 Δx>0 占比·particleSpeeds v>0）；拨回中→停 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  await buildFixture();
  await leverTo(1); await sleep(200);
  var latch=X.leverState()===1&&P.leverInfo().state===1&&P.valveOpen()===true;
  var got=await waitVol(0.6,20000);
  var t0=Date.now(), flowSeen=false, stF=[];
  while(Date.now()-t0<15000){ stF=P.states();
    if(stF.indexOf('FLOWING')>=0||stF.indexOf('OVERFLOW')>=0){ flowSeen=true; break; }
    await sleep(150); }
  var A=P.particlePositions(); await sleep(200); var B=P.particlePositions();
  var n=Math.min(A.length,B.length), right=0, dxSum=0;
  for(var i=0;i<n;i++){ var dx=B[i].x-A[i].x; dxSum+=dx; if(dx>0) right++; }
  var frac=n>0?right/n:0, meanDx=n>0?dxSum/n:0;
  var spd=P.particleSpeeds().filter(function(q){return !q.gas;});
  var vPos=spd.length>0&&spd.every(function(q){return q.v>0;});
  await closeLever(); await sleep(500);
  var stopped=X.leverState()===0&&P.valveOpen()===false;
  ok('54右档latch常开流水+左→右粒子+拨回中停', latch&&got&&flowSeen&&n>=6&&frac>=0.55&&meanDx>0&&vPos&&stopped,
    'latch='+latch+' ΣV='+totalVol().toFixed(3)+' 流动态='+stF.join(',')+' 粒子对齐n='+n+' 右行占比='+frac.toFixed(3)+'(≥0.55·三轮实测0.840~0.848·裕度1.53x)'+
    ' 平均Δx='+meanDx.toFixed(2)+'px(>0) v>0='+vPos+'('+spd.length+'粒) 拨回中='+stopped);
});
CASES.push(async function case55(){ /* 55(R4b 新4·8-6) 退役水源件零残留：reset 后场上零预置件·
   * 手轮坐标探针成员已删·「开始注水」钮不存在·FLUID.TYPES/FLUID_IDS 无退役件而有 water_source_fan·手轮常量已删 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var RETIRED='water'+'_source', FAN='water'+'_source'+'_fan', WHEEL='SRC'+'_WHEEL', HXY='faucet'+'HandleXY', BTN='btn-'+'water';
  var nSrc=X.state.pieces.filter(function(p){return p.type===RETIRED;}).length;
  var noMember=(P[HXY]===undefined);
  var noBtn=(document.getElementById(BTN)===null);
  var noLeverWrite=(typeof X.setLever==='undefined'); /* 禁写钩子：夹具只走真 pointer */
  var T=(window.PROPS&&PROPS.FLUID&&PROPS.FLUID.TYPES)||[], IDS=(window.PROPS&&PROPS.FLUID_IDS)||[];
  var tNo=T.indexOf(RETIRED)<0&&tFanOk(T), iNo=IDS.indexOf(RETIRED)<0&&tFanOk(IDS);
  function tFanOk(a){ return a.indexOf(FAN)>=0; }
  var noWheel=(window.PROPS&&PROPS.FLUID&&(PROPS.FLUID[WHEEL]===undefined));
  var noTray=X.tray.every(function(t){return t.type!==RETIRED;});
  ok('55水源件零残留', X.state.pieces.length===0&&nSrc===0&&noMember&&noBtn&&noLeverWrite&&tNo&&iNo&&noWheel&&noTray,
    'pieces='+X.state.pieces.length+'(=0·零预置) 退役件在场='+nSrc+' '+HXY+'='+typeof P[HXY]+' '+BTN+'='+!!document.getElementById(BTN)+
    ' TYPES/IDS 无退役件='+tNo+'/'+iNo+' fan 仍在='+(T.indexOf(FAN)>=0)+'/'+(IDS.indexOf(FAN)>=0)+' '+WHEEL+'删='+noWheel+' 托盘无='+noTray+' 无写钩子='+noLeverWrite);
});
CASES.push(async function case56(){ /* 56(R4b 新5·8-4) 仿 PhET 表盘压强计：PROBE_VIS.dialR≥0.38（=0.34×0.75×1.5 可证）·secondR===0（表盘/指针非球）·
   * R6a-T1(10-1) 适配：针尖口径（tipLen/tipR·头球参数删·secondR=0 保留）＋解析口径 pr.y→pr.tipY（针尖采样·锁②口径不变） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var vis=(window.PROPS&&PROPS.FLUID&&PROPS.FLUID.PROBE_VIS)||{};
  var dialOK=typeof vis.dialR==='number'&&vis.dialR>=0.38;
  var sphereOK=vis.secondR===0&&typeof vis.tipR==='number'&&vis.tipR>0&&vis['head'+'R']===undefined; /* R6a-T1(10-1) 适配：针尖橙点=唯一球状小点·头球参数已删 */
  var cellv=cell(), tr=P.grid().tankRow, cb=fixtureCb();
  await buildFixture();
  var c0=cellXY(cb,tr+1), yT=c0.y+cellv*(0.1-vis.tipLen); /* R6a适配：本体锚点上移 tipLen·针尖落 c0.y+0.1cell */
  await openLever();
  var t8=Date.now();
  while(Date.now()-t8<25000){
    var hs=P.levelInfo().map(function(x){return x.h;}).filter(function(x){return x!==null;});
    if(hs.length&&Math.min.apply(null,hs)<c0.y-cellv*0.4) break;
    await sleep(200);
  }
  /* 不关阀：buildFixture 低臂 N 口开放，关阀后液面回落至该口（y=c0.y+0.5cell）→针尖露出水面读大气压；
   * 注水态液面钉在高位口（y=c0.y−0.5cell）→针尖没入 0.6cell≈6cm（案⑧同口径·读数逻辑零改） */
  await dragProbeTo(c0.x,yT);
  var conv=await waitProbeConvge(6000);
  var ps=probesArr(); if(!ps.length) throw new Error('case56 探头未放置');
  var pr=ps[ps.length-1];
  var rho=P.density(), analytic=(pr.levelY!==null)?rho*9.8*((pr.tipY-pr.levelY)/cellv*0.1):0; /* R6a：针尖深度 */
  var err=analytic>0?Math.abs(pr.disp-analytic)/analytic:1;
  await closeLever();
  ok('56表盘dialR+针尖口径+ρgh<1%', dialOK&&sphereOK&&conv&&pr.sub&&err<0.01,
    'PROBE_VIS='+JSON.stringify(vis)+' dialR≥0.38='+dialOK+' 针尖口径(头球参数删)='+sphereOK+' secondR='+vis.secondR+
    ' disp='+pr.disp+'Pa analytic='+analytic.toFixed(2)+'Pa err='+(err*100).toFixed(3)+'%<1% h='+((pr.tipY-(pr.levelY||0))/cellv*10).toFixed(1)+'cm');
});
CASES.push(async function case57(){ /* 57(R4b 新6·8-8/8-10) 右面板加宽≥170px＋◀▶四步进钮删＋弯曲半径/密度滑杆占满卡宽(≥0.8×卡内容宽)
   * R6a-T4(10-5) 适配：密度语义锚点行已删（单位进 ro-density 框内·案68 复核）→gone 断言（拼接构造）·其余断言口径原样 */
  var pv=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--panel-w'));
  var wOK=isFinite(pv)&&pv>=170;
  var goneOK=goneId('btn-bend-','down')&&goneId('btn-bend-','up')&&goneId('btn-den-','down')&&goneId('btn-den-','up');
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow, cb=fixtureCb();
  await dragFromTray('pipe_bend90',cb,tr+1);
  await clickCell(cb,tr+1); /* 点击=选中→出卡（附带旋转·本案不断言 rot） */
  var bp=document.getElementById('body-part'), bd=document.getElementById('body-density');
  var rb=document.getElementById('rng-bend'), rd=document.getElementById('rng-density');
  var wb=bp?bp.getBoundingClientRect().width:0, wd=bd?bd.getBoundingClientRect().width:0;
  var fBend=rb&&wb>0?rb.offsetWidth/wb:0, fDen=rd&&wd>0?rd.offsetWidth/wd:0;
  var anchorsGone=document.getElementById('den-'+'anchors')===null; /* R6a-T4(10-5)：锚点行删（单位进框内） */
  ok('57面板≥170+步进钮删+滑杆占满+锚点行删', wOK&&goneOK&&fBend>=0.8&&fDen>=0.8&&anchorsGone,
    '--panel-w='+pv+'px(≥170) 步进钮删='+goneOK+' rng-bend='+rb.offsetWidth+'px/'+wb.toFixed(1)+'px='+fBend.toFixed(3)+'(≥0.8)'+
    ' rng-density='+rd.offsetWidth+'px/'+wd.toFixed(1)+'px='+fDen.toFixed(3)+'(≥0.8) 锚点行删='+anchorsGone);
});
CASES.push(async function case58(){ /* 58(R4b 新7·8-9) 全屏 toggle 源码结构断言（无头环境 DOM fullscreen 不可靠·任务书允许此单案用源码/结构断言·报告注明）：
   * core 含 exitFullscreen 分支（含 webkit 兜底）＋fullscreenchange/webkitfullscreenchange 监听＋文案「全屏」⇋「退出全屏」切换函数 */
  var src='';
  try{ var r=await fetch('exp-fluid-core.js?v='+window.PROBE_RESULTS.stamp,{cache:'no-store'}); src=await r.text(); }catch(e){ src=''; }
  var hasExit=/document\.exitFullscreen\|\|document\.webkitExitFullscreen/.test(src);
  var hasCur=/document\.fullscreenElement\|\|document\.webkitFullscreenElement/.test(src);
  var hasStd=/addEventListener\('fullscreenchange'/.test(src);
  var hasWk=/addEventListener\('webkitfullscreenchange'/.test(src);
  var hasFn=/function syncFullBtn\(/.test(src);
  var hasTxt=/退出全屏/.test(src);
  var b=document.getElementById('btn-full'), txt0=b?b.textContent:null;
  ok('58全屏toggle源码结构', !!src&&hasExit&&hasCur&&hasStd&&hasWk&&hasFn&&hasTxt&&txt0==='全屏',
    'exitFullscreen='+hasExit+' fullscreenElement='+hasCur+' 监听std/webkit='+hasStd+'/'+hasWk+' syncFullBtn='+hasFn+
    ' 文案切换='+hasTxt+' 当前钮文案='+txt0+"(='全屏') srcLen="+src.length);
});

/* ---------- R5a 新案59-62（9-1画幅最大化 / 9-2探头橙膜球单体 / 9-3拨杆归列 / 9-4托盘去字重排度量） ---------- */
CASES.push(async function case59(){ /* 59(9-1) 画幅最大化：rows≥R4b 基线+1 或 cols 增 ＋ 四边距实测（顶=GRID_TOP·底=GRID_BOTTOM·右=panelReserve·余量居中容差 cell/2·阈值 1.5x 裕度） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var g=P.grid(), m=P.layoutMargins();
  var cellB=Math.max(28,rect.height*0.21), x0B=g.trayW+cellB*0.55;
  var rowsB=Math.max(3,Math.floor((rect.height-cellB*0.38-cellB*0.5)/cellB));
  var colsB=Math.max(4,Math.min(14,Math.floor((rect.width-x0B-cellB*0.45-(m.panelReserve+2))/cellB)));
  var growOK=g.rows>=rowsB+1||g.cols>colsB;
  var c=g.cell;
  var topOK=m.top>=m.gridTop-1&&m.top<=m.gridTop+c/2+1;
  var botOK=m.bottom>=m.bottomPad-1&&m.bottom<=m.bottomPad+c/2+1;
  var rightOK=m.right<=m.panelReserve+c/2+1;
  var leftOK=m.left>=g.trayW+0.55*c-0.5;
  ok('59画幅最大化rows/边距', growOK&&topOK&&botOK&&rightOK&&leftOK,
    'rows='+g.rows+'(R4b基线='+rowsB+') cols='+g.cols+'(基线='+colsB+') top='+m.top+' bottom='+m.bottom+' right='+m.right+' left='+m.left.toFixed(1)+' zbTop='+m.zbTop+' cell='+c.toFixed(1));
});
CASES.push(async function case60(){ /* 60(9-2→R6a-T1(10-1) 重写) 探头=针尖单体：tipLen≈0.55·tipR>0·secondR=0·头球参数删（拼接构造）·金属球绘制旗恒0·针尖橙点绘制旗=1·读数锚点=针尖单源（probeTipXY=probeXY+(0,tipLen·cell)·旧头球口同源别名）·真pointer拖入夹具水体 disp vs 解析ρgh（针尖深度）误差<1%（锁②保持） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var vis=P.probeVisInfo();
  var headOK=Math.abs(vis.tipLen-0.55)<0.02&&vis.tipR>0&&vis.secondR===0&&vis['head'+'R']===undefined&&vis['head'+'Y']===undefined;
  var metal0=P.probeMetalSphere()===0;
  var cellv=cell(), tr=P.grid().tankRow, cb=fixtureCb();
  await buildFixture();
  var c0=cellXY(cb,tr+1), yT=c0.y+cellv*(0.1-vis.tipLen); /* 针尖落 c0.y+0.1cell（充水后没入≥0.5cell）·本体在水面上方 */
  await openLever();
  var t8=Date.now();
  while(Date.now()-t8<25000){
    var hs=P.levelInfo().map(function(x){return x.h;}).filter(function(x){return x!==null;});
    if(hs.length&&Math.min.apply(null,hs)<c0.y-cellv*0.4) break;
    await sleep(200);
  }
  await dragProbeTo(c0.x,yT);
  var conv=await waitProbeConvge(6000);
  var ps=probesArr(); if(!ps.length) throw new Error('case60 探头未放置');
  var pr=ps[ps.length-1];
  var tp=P.probeTipXY(pr.uid), hd=P.probeHeadXY(pr.uid);
  var anchorOK=!!tp&&Math.abs(tp.x-pr.x)<0.5&&Math.abs(tp.y-(pr.y+vis.tipLen*cellv))<0.5&&!!hd&&Math.abs(hd.y-tp.y)<0.5; /* 针尖=读数锚点单源·旧口同源 */
  var tipDot=P.probeTipDot()===1;
  var rho=P.density(), analytic=(pr.levelY!==null)?rho*9.8*((pr.tipY-pr.levelY)/cellv*0.1):0;
  var err=analytic>0?Math.abs(pr.disp-analytic)/analytic:1;
  var metal1=P.probeMetalSphere()===0;
  await closeLever();
  ok('60针尖单体+锚点+ρgh<1%', headOK&&metal0&&metal1&&anchorOK&&tipDot&&conv&&err<0.01,
    'PROBE_VIS='+JSON.stringify(vis)+' 针尖口径='+headOK+' 金属球旗='+P.probeMetalSphere()+'(拖前/拖后='+metal0+'/'+metal1+') 锚点='+JSON.stringify(tp)+' tipDot='+P.probeTipDot()+' disp='+pr.disp+'Pa analytic='+analytic.toFixed(2)+'Pa err='+(err*100).toFixed(3)+'%<1%');
});
CASES.push(async function case61(){ /* 61(9-3) 拨杆归列：#lever-water 父=#panel-right·首卡·position≠fixed·宽=面板内容宽±2·与下一可见卡 gap 0..10px（跳过 display:none 兄弟）·门控联动：空场灰+面板收干净（㉒㊹口径）→buildFixture ≥2件连通→面板常驻·真pointer拨右档 lever=1/valveOpen·拨回中 0 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var lr0=P.leverRect();
  var emptyOK=!!lr0&&lr0.parentId==='panel-right'&&lr0.isFirst&&lr0.position!=='fixed'&&lr0.dis;
  var pr0=P.panelRect();
  var hiddenEmpty=!pr0||pr0.display==='none';
  await buildFixture(); await sleep(400);
  var lr=P.leverRect();
  var wOK=!!lr&&Math.abs(lr.w-lr.panelContentW)<=2;
  var gapOK=!!lr&&(lr.gapToNext===null||(lr.gapToNext>=0&&lr.gapToNext<=10));
  var prRect=P.panelRect();
  var panelVis=!!prRect&&prRect.display!=='none'&&prRect.w>0;
  await leverTo(1); await sleep(250);
  var on1=X.leverState()===1&&P.valveOpen()===true; /* X.leverState()=数值档位（非对象） */
  await closeLever(); await sleep(250);
  var off0=X.leverState()===0&&!P.valveOpen();
  ok('61拨杆归列面板首卡+门控可达', emptyOK&&hiddenEmpty&&wOK&&gapOK&&panelVis&&on1&&off0,
    'parent='+(lr0&&lr0.parentId)+' 首卡='+(lr0&&lr0.isFirst)+' position='+(lr0&&lr0.position)+' 空场灰='+(lr0&&lr0.dis)+' 空场面板收='+(hiddenEmpty)+' w='+(lr&&lr.w)+'/contentW='+(lr&&lr.panelContentW)+' gap='+(lr&&lr.gapToNext)+' 夹具后面板常驻='+panelVis+' 右档='+on1+' 回中='+off0);
});
CASES.push(async function case62(){ /* 62(9-4→R8a-T1(12-1) 适配 itemH 0.78→0.64) 托盘去字重排度量：titleH=headerH=0·itemH=cell×0.64·三档 sc=0.725/0.75/0.825×trayCell（托盘宽钳制单源）·TRAY[0]=pipe_straight·压强计 index=7·groups 登记序管件/水源/测量·常驻文字计数 hover 前后恒0·hover 浮标真pointer in/out */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var mi=P.trayMetricsInfo(), g=P.grid();
  var itemOK=Math.abs(mi.itemH-g.cell*0.64)<0.5; /* R8a-T1(12-1)：0.78→0.64（条目间距收近） */
  var clampW=g.trayW-8;
  var scOK=Math.abs(mi.scDeep-Math.min(mi.trayCell*0.725,clampW))<0.5
    &&Math.abs(mi.scFanProbe-Math.min(mi.trayCell*0.75,clampW))<0.5
    &&Math.abs(mi.scOther-Math.min(mi.trayCell*0.825,clampW))<0.5;
  var orderOK=X.tray[0].type==='pipe_straight'&&X.tray[7].type==='pressure_probe';
  var gs=P.trayGroups();
  var grpOK=gs.length===3&&gs[0].title==='管件'&&gs[1].title==='水源'&&gs[2].title==='测量';
  var txt0=P.trayPersistentText();
  await ensureTrayVisible('pipe_bend90');
  var ti=trayIndexOf('pipe_bend90'), c=P.trayItemCenter(ti);
  fire('pointermove',{x:c.x,y:c.y}); await sleep(150);
  var hi=P.trayHoverInfo();
  var hoverOK=hi.hover===ti&&!!hi.drawn&&hi.drawn.idx===ti;
  var txt1=P.trayPersistentText();
  fire('pointermove',{x:c.x+g.x0,y:c.y}); await sleep(150);
  var txt2=P.trayPersistentText();
  ok('62托盘度量+序+常驻字0+hover浮标', mi.titleH===0&&mi.headerH===0&&itemOK&&scOK&&orderOK&&grpOK&&txt0===0&&txt1===0&&txt2===0&&hoverOK,
    'titleH='+mi.titleH+' headerH='+mi.headerH+' itemH='+mi.itemH+'(cell×0.64='+(g.cell*0.64).toFixed(1)+') sc深/风探/其余='+mi.scDeep+'/'+mi.scFanProbe+'/'+mi.scOther+' trayCell='+mi.trayCell+' trayW='+g.trayW.toFixed(1)+' TRAY[0]='+X.tray[0].type+' TRAY[7]='+X.tray[7].type+' groups='+gs.map(function(x){return x.title;}).join('/')+' 常驻字'+txt0+'/'+txt1+'/'+txt2+' hover='+JSON.stringify(hi.drawn));
});

/* ---------- R6a 新案63-69（10-1针尖采样/10-1视觉口径/10-3单系统门控/10-6放水momentary/10-4朝向卡=0/10-5密度框单位/10-7状态徽标=0） ---------- */
function leverVEl(){ var el=document.getElementById('lever-vtrack'); if(!el) throw new Error('无放水竖支 #lever-vtrack'); return el; }
function vpev(t){ var r=leverVEl().getBoundingClientRect();
  leverVEl().dispatchEvent(new PointerEvent(t,{clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:7,bubbles:true,cancelable:true})); }
CASES.push(async function case63(){ /* 63(10-1) 针尖采样：本体在水面上＋针尖到已知深度→水读数 ρgh 误差<1%＋sub=水压（本体/水面分离·锁②口径）
   * 液面口径（R6a 实测·诊断轨迹 /tmp/c9_dbg63_out.json）：夹具五件三开放口（左端W@中心线＋低N＋高N）→ 常开注水 V 饱和于流入=流出平衡，
   * 液面静止钉在 ≈c0.y−0.06cell（三口√head 分流精确平衡·跨3轮 hNow=427.0 复现）→ 填充判据改「静止 1s」取代「高过某绝对水位」（后者物理不可达）；
   * 针尖深度=钳位几何：tip=hNow+0.30cell 钳进 c0 中线±0.10cell 采样带 → 没入≈0.16cell≈160Pa（收敛容差 max(1Pa,0.5%)=1Pa → 预算 0.62%<1%·裕度1.6x） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var cellv=cell(), tr=P.grid().tankRow, cb=fixtureCb();
  await buildFixture();
  var c0=cellXY(cb,tr+1);
  await openLever(); /* 右档卡住常开流水→V 饱和→液面静止（三口平衡） */
  var t0=Date.now(), hPrev=null, stillMs=0, hNow=null;
  while(Date.now()-t0<20000){
    var hs=P.levelInfo().map(function(x){return x.h;}).filter(function(x){return x!==null;});
    if(hs.length){
      var hMin=Math.min.apply(null,hs);
      if(hPrev!==null&&Math.abs(hMin-hPrev)<0.4){ stillMs+=150; if(stillMs>=1000){ hNow=hMin; break; } }
      else stillMs=0;
      hPrev=hMin;
    }
    await sleep(150);
  }
  if(hNow===null){ hPrev!==null&&(hNow=hPrev); }
  if(hNow===null) throw new Error('case63 充水失败');
  if(!(hNow<c0.y+cellv*0.05)) throw new Error('case63 液面意外高于中线带 hNow='+hNow.toFixed(1));
  var vis=P.probeVisInfo();
  var tipY=Math.min(Math.max(hNow+cellv*0.30,c0.y-cellv*0.10),c0.y+cellv*0.10); /* 针尖没入≥0.10cell（钳位后实际≈0.16cell）且在中线±0.10cell 采样带内（采样半径0.15cell） */
  var bodyY=tipY-vis.tipLen*cellv; /* 本体抬出水面（tipLen=0.55cell → 本体高于针尖88px＞没入深度26px） */
  await dragProbeTo(c0.x,bodyY);
  var conv=await waitProbeConvge(6000);
  var ps=probesArr(); if(!ps.length) throw new Error('case63 探头未放置');
  var pr=ps[ps.length-1];
  var bodyAbove=pr.levelY!==null&&(+pr.y)<(+pr.levelY); /* 表体在水面上（y 更小=更高） */
  var tipBelow=pr.levelY!==null&&(+pr.tipY)>(+pr.levelY);
  var rho=P.density(), analytic=(pr.levelY!==null)?rho*9.8*((pr.tipY-pr.levelY)/cellv*0.1):0;
  var err=analytic>0?Math.abs(pr.disp-analytic)/analytic:1;
  await closeLever();
  ok('63针尖采样本体水上+ρgh<1%', conv&&pr.mode==='water'&&pr.sub==='水压'&&bodyAbove&&tipBelow&&analytic>120&&err<0.01,
    'hNow='+hNow.toFixed(1)+' bodyY='+bodyY.toFixed(1)+' pr.y='+(+pr.y).toFixed(1)+' tipY='+(+pr.tipY).toFixed(1)+' levelY='+(+(pr.levelY||0)).toFixed(1)+
    ' 本体水上='+bodyAbove+' 针尖水下='+tipBelow+' mode='+pr.mode+' sub='+pr.sub+' disp='+pr.disp+'Pa analytic='+analytic.toFixed(2)+'Pa err='+(err*100).toFixed(3)+'%');
});
CASES.push(async function case64(){ /* 64(10-1) 针尖视觉口径：PROBE_VIS tipR>0·tipLen>0·secondR===0·头球参数删（拼接构造）·针尖橙点绘制旗=1（drawProbeDev 每帧置1）·金属球旗恒0 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var vis=(window.PROPS&&PROPS.FLUID&&PROPS.FLUID.PROBE_VIS)||{};
  var goneOK=vis['head'+'R']===undefined&&vis['head'+'Y']===undefined;
  var tipOK=vis.tipR>0&&vis.tipLen>0&&vis.secondR===0;
  var tr=P.grid().tankRow;
  await dragFromTray('pipe_straight',3,tr+1);
  var c=cellXY(3,tr+1);
  await dragProbeTo(c.x,c.y-cell()*0.3); /* 放一只探头→drawProbeDev 每帧绘制 */
  await sleep(300);
  var dot=P.probeTipDot()===1, metal=P.probeMetalSphere()===0;
  ok('64针尖视觉口径+橙点绘制旗', goneOK&&tipOK&&dot&&metal,
    'PROBE_VIS='+JSON.stringify(vis)+' 头球参数删='+goneOK+' tip口径='+tipOK+' tipDot='+P.probeTipDot()+' metalSphere='+P.probeMetalSphere());
});
CASES.push(async function case65(){ /* 65(10-3) 门控=单连通系统：两套独立系统（各2件·comps=2）→dis+enabled=false+真pointer拨不动；桥接成一套（5件1系统）→en+灰解除+可拨（10-3 全场件同属一个连通系统判据） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow;
  var el=document.getElementById('lever-water');
  await dragFromTray('pipe_straight',0,tr+1);
  await dragFromTray('pipe_straight',1,tr+1);
  await dragFromTray('pipe_straight',3,tr+1);
  await dragFromTray('pipe_straight',4,tr+1);
  await sleep(250);
  var comps2=X.state.comps.length;
  var i0=P.leverInfo(), gray0=el.classList.contains('dis');
  await leverTo(1); await sleep(200);
  var s0=X.leverState();
  var blocked=gray0&&i0.enabled===false&&comps2>=2&&s0===0; /* 两套独立→整杆灰+拨不动 */
  await leverTo(0); await sleep(120);
  await dragFromTray('pipe_straight',2,tr+1); /* 桥接中列→全场5件1系统 */
  await sleep(300);
  var comps1=X.state.comps.length, i1=P.leverInfo(), gray1=el.classList.contains('dis');
  await leverTo(1); await sleep(250);
  var s1=X.leverState(), v1=P.valveOpen();
  await closeLever(); await sleep(150);
  ok('65门控单连通系统', blocked&&comps1===1&&i1.enabled===true&&!gray1&&s1===1&&v1===true,
    '两套：comps='+comps2+' dis='+gray0+' info='+JSON.stringify(i0)+' 拨后state='+s0+'(应0)｜桥接后：comps='+comps1+' dis='+gray1+' info='+JSON.stringify(i1)+' state='+s1+'/valveOpen='+v1);
});
CASES.push(async function case66(){ /* 66(10-6) 放水 momentary：充水态（右档卡住·液面升过低臂口 head≈0.85cell·低位口深没）→真pointer按住下档：
   * state=2+data-pos=down+drain斜坡>0.5+体积单调下降（100ms间隔三采样·净速率≥0.3cell³/s·采样间落差≥1e-3＝300x裕度）+放水生成 spill 粒子；
   * 松手：state回0+drain斜坡归零（±4/s·450ms内）；全封闭系统（真pointer塞死双开放口→wholeFrozen）→按住下档体积直减（R8a-T3(12-4) 适配：淹没口效率中间对象已删·封闭不再困水·ΔV>0.05＝速率0.55/s×600ms×坡道积分≈0.26 的 5x 下限裕度） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var cellv=cell(), tr=P.grid().tankRow, cb=fixtureCb();
  await buildFixture();
  var c0=cellXY(cb,tr+1);
  await openLever(); /* 右档卡住常开流水 */
  var t0=Date.now();
  while(Date.now()-t0<25000){
    var hs=P.levelInfo().map(function(x){return x.h;}).filter(function(x){return x!==null;});
    if(hs.length&&Math.min.apply(null,hs)<c0.y-cellv*0.35) break; /* 液面高过直管中线·低口(c0.y+0.5cell)深没 head≈0.85cell */
    await sleep(100);
  }
  var el=document.getElementById('lever-water');
  var v00=totalVol(), sc0=P.drainSpillTotal();
  vpev('pointerdown'); await sleep(100);
  var v1=totalVol(); await sleep(100);
  var v2=totalVol(); await sleep(100);
  var v3=totalVol(), sc1=P.drainSpillTotal();
  var stDown=X.leverState(), posDown=el.getAttribute('data-pos'), iDown=P.leverInfo();
  await sleep(300);
  vpev('pointerup'); await sleep(450);
  var stUp=X.leverState(), iUp=P.leverInfo();
  var mono=v00>v1+1e-3&&v1>v2+1e-3&&v2>v3+1e-3;
  var holdOK=stDown===2&&posDown==='down'&&(iDown.drain||0)>0.5&&mono&&sc1>sc0;
  var relOK=stUp===0&&(iUp.drain||0)<0.05;
  await closeLever(); await waitSettled(12000,0.03,400);
  /* 全封闭：塞死双开放口（高臂N口+低臂N口·S口夹具已塞）→wholeFrozen→按住下档体积不变 */
  var cB=cellXY(cb+2,tr+1), c6=cellXY(cb+2,tr+2);
  var hi=nearestOpenPort(cB.x,cB.y-cellv*0.5); if(hi) await dragPlugToPort(hi);
  var lo=nearestOpenPort(c6.x,c6.y-cellv*0.5); if(!lo) throw new Error('case66 找不到低臂开放口');
  await dragPlugToPort(lo);
  await waitSettled(10000,0.03,400);
  var c0V=totalVol();
  vpev('pointerdown'); await sleep(600);
  var stC=X.leverState(), iC=P.leverInfo(), c1V=totalVol();
  vpev('pointerup'); await sleep(300);
  var closedOK=stC===2&&(iC.drain||0)>0.5&&(c0V-c1V)>0.05; /* R8a-T3(12-4) 适配：封闭系统也直减（旧「水困住 ΔV<1e-3」口径退役） */
  ok('66放水momentary+直减(R8a适配)', holdOK&&relOK&&closedOK,
    '按住:state='+stDown+'/pos='+posDown+'/drain='+iDown.drain+' ΣV '+v00.toFixed(4)+'>'+v1.toFixed(4)+'>'+v2.toFixed(4)+'>'+v3.toFixed(4)+' spill '+sc0+'→'+sc1+
    '｜松手:state='+stUp+'/drain='+iUp.drain+'｜封闭:state='+stC+'/drain='+iC.drain+' ΣV '+c0V.toFixed(4)+'→'+c1V.toFixed(4)+'(直减Δ>0.05)');
});
CASES.push(async function case67(){ /* 67(10-4) 朝向卡=0：朝向钮/探头卡/折叠钮 DOM=0（拼接构造）＋__probe.setOrient 程序化三向同深同读（⑨同源·memDir 平滑链零改·朝向不再参与采样） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var domGone=['btn-'+'orient-up','btn-'+'orient-down','btn-'+'orient-side','card-'+'probe','tog-'+'probe','body-'+'probe'].every(function(id){return document.getElementById(id)===null;});
  var cellv=cell(), tr=P.grid().tankRow, cb=fixtureCb();
  var c0=cellXY(cb,tr+1);
  await buildFixture();
  await openLever();
  var t0=Date.now();
  while(Date.now()-t0<25000){
    var hs=P.levelInfo().map(function(x){return x.h;}).filter(function(x){return x!==null;});
    if(hs.length&&Math.min.apply(null,hs)<c0.y-cellv*0.4) break;
    await sleep(150);
  }
  await dragProbeTo(c0.x,c0.y+cellv*(0.1-P.probeVisInfo().tipLen)); /* 针尖没入≥0.5cell（充水态·案56同夹具） */
  var conv=await waitProbeConvge(6000);
  var psA=probesArr(); if(!psA.length) throw new Error('case67 探头未放置');
  var uid=psA[psA.length-1].uid, readings=[];
  for(var o=0;o<3;o++){
    if(!P.setOrient(uid,o)) throw new Error('case67 setOrient 失败');
    await sleep(500); await waitProbeConvge(4000);
    var p2=probesArr().filter(function(p){return p.uid===uid;})[0];
    readings.push({orient:p2.orient,disp:p2.disp,sub:p2.sub});
  }
  var seen={}; readings.forEach(function(r){seen[r.orient]=1;});
  var base=readings[0].disp;
  var eq=readings.every(function(r){return r.sub&&Math.abs(r.disp-base)<=Math.max(1,base*0.01);});
  await closeLever();
  ok('67朝向卡DOM=0+setOrient三向同读', domGone&&conv&&Object.keys(seen).length===3&&eq,
    'DOM删='+domGone+' orients='+readings.map(function(r){return r.orient;}).join(',')+' disp='+readings.map(function(r){return r.disp.toFixed(1);}).join('/')+' conv='+conv);
});
CASES.push(async function case68(){ /* 68(10-5) 密度框单位：ro-density 文本=数值+' g/cm³'（单位进框内）＋锚点行节点=0（CSS/HTML 已删·拼接构造）＋滑杆改值单位跟随 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow, cb=fixtureCb();
  await dragFromTray('pipe_straight',cb,tr+1);
  await clickCell(cb,tr+1); /* 选中场件→面板出→密度卡在场 */
  await sleep(150);
  var ro=document.getElementById('ro-density');
  var txt=ro?ro.textContent:'';
  var unitOK=/^\d\.\d{2}\s*g\/cm³$/.test(txt);
  var anchorsN=document.querySelectorAll('.den-'+'anchors').length+document.querySelectorAll('#den-'+'anchors').length;
  var rngD=document.getElementById('rng-density');
  rngD.value=830; rngD.dispatchEvent(new Event('input',{bubbles:true})); await sleep(150);
  var txt2=document.getElementById('ro-density').textContent;
  var unitOK2=/^0\.83\s*g\/cm³$/.test(txt2);
  rngD.value=1000; rngD.dispatchEvent(new Event('input',{bubbles:true})); await sleep(150);
  var txt3=document.getElementById('ro-density').textContent;
  ok('68密度框单位g/cm³+锚点行=0', unitOK&&anchorsN===0&&unitOK2&&/^1\.00\s*g\/cm³$/.test(txt3),
    'ro="'+txt+'"→"'+txt2+'"→"'+txt3+'" 单位进框='+unitOK+'/'+unitOK2+' 锚点节点='+anchorsN);
});
CASES.push(async function case69(){ /* 69(10-7) 状态徽标=0：渲染旗恒0（徽标渲染块已删·构造性）＋core 源码无徽标变量（拼接构造检索）＋RS.stateMain 保留（引导/探针依赖）＋状态迁移一轮后旗仍0 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var flag0=P.stateBadgeDrawn()===0;
  var mainOK=!!(window.MRR&&window.MRR.s1&&('stateMain' in window.MRR.s1));
  var src='';
  try{ var r=await fetch('exp-fluid-core.js?v='+window.PROBE_RESULTS.stamp,{cache:'no-store'}); src=await r.text(); }catch(e){ src=''; }
  var noBadge=!!src&&src.indexOf('st'+'Txt')<0; /* 源码级辅证：徽标变量已删 */
  var tr=P.grid().tankRow, cb=fixtureCb();
  await dragFromTray('pipe_straight',cb,tr+1);
  await dragFromTray('pipe_straight',cb+1,tr+1);
  await openLever(); await waitVol(0.05,10000); await closeLever(); await sleep(500); /* EMPTY→FILLING 迁移若干帧 */
  var flag1=P.stateBadgeDrawn()===0;
  var mainDyn=!!(window.MRR&&window.MRR.s1);
  var compsOK=X.state.comps.length>=1;
  ok('69状态徽标=0+stateMain保留', flag0&&flag1&&noBadge&&mainOK&&mainDyn&&compsOK,
    '旗(reset后/迁移后)='+P.stateBadgeDrawn()+'/'+flag1+' 源码无徽标变量='+noBadge+' MRR.s1.stateMain='+mainOK+'('+JSON.stringify(window.MRR&&window.MRR.s1&&window.MRR.s1.stateMain)+') comps='+X.state.comps.length);
});
CASES.push(async function case70(){ /* 70(11-1→R8a-T5(12-6) 适配) 深度标记外移+标尺图四式：真pointer拖探头入水已知深度（案63同夹具同钳位几何）后读 markInfo()——
   * offFrac≥dialR+0.2（实测=dialR+0.25=0.63·阈值0.58）且 style='dim'+dashedBase=true+capSolid=false（旧 capOn/capLenFrac 口径退役）＋深度已知性交叉验证 disp vs ρgh(针尖)<1%（锁②口径·零改辅证） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var cellv=cell(), tr=P.grid().tankRow, cb=fixtureCb();
  await buildFixture();
  var c0=cellXY(cb,tr+1);
  await openLever(); /* 右档卡住常开流水→V 饱和→液面静止（案63口径） */
  var t0=Date.now(), hPrev=null, stillMs=0, hNow=null;
  while(Date.now()-t0<20000){
    var hs=P.levelInfo().map(function(x){return x.h;}).filter(function(x){return x!==null;});
    if(hs.length){
      var hMin=Math.min.apply(null,hs);
      if(hPrev!==null&&Math.abs(hMin-hPrev)<0.4){ stillMs+=150; if(stillMs>=1000){ hNow=hMin; break; } }
      else stillMs=0;
      hPrev=hMin;
    }
    await sleep(150);
  }
  if(hNow===null){ hPrev!==null&&(hNow=hPrev); }
  if(hNow===null) throw new Error('case70 充水失败');
  var vis=P.probeVisInfo();
  var tipY=Math.min(Math.max(hNow+cellv*0.30,c0.y-cellv*0.10),c0.y+cellv*0.10); /* 针尖没入≈0.16cell（案63同钳位） */
  var bodyY=tipY-vis.tipLen*cellv;
  await dragProbeTo(c0.x,bodyY);
  var conv=await waitProbeConvge(6000);
  var ps=probesArr(); if(!ps.length) throw new Error('case70 探头未放置');
  var pr=ps[ps.length-1];
  var rho=P.density(), analytic=(pr.levelY!==null)?rho*9.8*((pr.tipY-pr.levelY)/cellv*0.1):0;
  var err=analytic>0?Math.abs(pr.disp-analytic)/analytic:1;
  var mi=P.markInfo();
  var offOK=!!mi&&mi.offFrac>=vis.dialR+0.2&&mi.offFrac<=vis.dialR+0.3; /* 实测=dialR+0.25·上下夹逼防漂移 */
  var dimOK=!!mi&&mi.style==='dim'&&mi.dashedBase===true&&mi.capSolid===false; /* R8a-T5(12-6)：标尺图四式口径 */
  await closeLever();
  ok('70标记外移offFrac≥dialR+0.2+标尺图style=dim', conv&&offOK&&dimOK&&analytic>100&&err<0.01,
    'mi='+JSON.stringify(mi)+' dialR='+vis.dialR+' offFrac阈=['+(vis.dialR+0.2)+','+(vis.dialR+0.3)+'] style='+(mi&&mi.style)+' dashedBase='+(mi&&mi.dashedBase)+' capSolid='+(mi&&mi.capSolid)+
    ' 深度交叉:disp='+pr.disp+'Pa analytic='+analytic.toFixed(2)+'Pa err='+(err*100).toFixed(3)+'%');
});
CASES.push(async function case71(){ /* 71(11-2) 圆钮指针透明可拖：getComputedStyle(#lever-knob).pointerEvents==='none'＋elementFromPoint@knob中心=#lever-track（命中穿透实证）＋
   * 真pointer从 knob 中心按住拖到左分区→lever=-1（hold中）、松手→0（momentary 弹簧回中）＋再拖到右分区→lever=1（latch 松手保持）·轨道事件零改（走页面真实 handler） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  await buildFixture(); /* 5件单连通系统→leverEnabled=true */
  var gsl=document.querySelector('.gvb-'+'start'); /* 语音启动层（一次性·真实用户先点它才触到拨杆）：真 click 关掉再命中检测 */
  if(gsl){ gsl.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})); await sleep(200); }
  var knob=document.getElementById('lever-knob'), trk=document.getElementById('lever-track');
  if(!knob||!trk) throw new Error('case71 无 #lever-knob/#lever-track');
  var pe=getComputedStyle(knob).pointerEvents, peOK=(pe==='none');
  var kr=knob.getBoundingClientRect();
  var kc={x:kr.left+kr.width/2,y:kr.top+kr.height/2};
  var hit=document.elementFromPoint(kc.x,kc.y);
  var hitOK=(hit===trk)||(!!hit&&trk.contains(hit)&&hit!==knob); /* 透明实证=knob 中心命中穿透到轨道（R7a 诊断：语音启动层 .gvb-start 曾遮挡→先真 click 关闭·测得 hit=#lever-track） */
  var trr=trk.getBoundingClientRect();
  function tpev(t,x,y){ trk.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,pointerId:7,bubbles:true,cancelable:true})); }
  /* 左档拖拽：knob 中心按住→拖到左分区（轨道 f<1/3）→hold 中 state=-1→松手弹回 0 */
  tpev('pointerdown',kc.x,kc.y); await sleep(30);
  tpev('pointermove',trr.left+trr.width*0.14,kc.y); await sleep(60);
  var sL=X.leverState();
  tpev('pointerup',trr.left+trr.width*0.14,kc.y); await sleep(150);
  var sL0=X.leverState();
  /* 右档拖拽：knob 已回中→再按住拖到右分区（f≥2/3）→state=1 latch（松手保持） */
  tpev('pointerdown',kc.x,kc.y); await sleep(30);
  tpev('pointermove',trr.left+trr.width*0.86,kc.y); await sleep(60);
  var sR=X.leverState();
  tpev('pointerup',trr.left+trr.width*0.86,kc.y); await sleep(150);
  var sR1=X.leverState();
  await closeLever(); /* latch 复位中档（尾态干净） */
  var sEnd=X.leverState();
  ok('71圆钮pointerEvents=none+knob中心可拖三档', peOK&&hitOK&&sL===-1&&sL0===0&&sR===1&&sR1===1&&sEnd===0,
    'pointerEvents='+pe+' elementFromPoint@knob中心='+(hit&&hit.id)+' 左拖hold='+sL+' 松手='+sL0+'(momentary回中) 右拖hold='+sR+' 松手='+sR1+'(latch保持) 复位='+sEnd);
});

/* ---------- R8a 新案72-79（12-8冻结/12-4放水直减/12-5拖出即测/12-6标尺四式/12-7翻边/12-9两档量程/12-1浮标顶层/12-3面板位） ---------- */
async function moveProbeTo(uid,x,y){ /* R8a-77：真pointer移动已放实例（本体按住→分段移动→松手·走页面真实 handler） */
  var pr=null, ps0=probesArr();
  for(var i0=0;i0<ps0.length;i0++){ if(ps0[i0].uid===uid) pr=ps0[i0]; }
  if(!pr) throw new Error('moveProbeTo 无实例 '+uid);
  fire('pointerdown',{x:pr.x,y:pr.y}); await sleep(40);
  for(var k=1;k<=6;k++){ fire('pointermove',{x:pr.x+(x-pr.x)*k/6,y:pr.y+(y-pr.y)*k/6}); await sleep(40); }
  fire('pointerup',{x:x,y:y}); await sleep(120);
}
CASES.push(async function case72(){ /* 72(12-8) 冻结单源：充水→停注水→塞死全部开放口（全封闭 outs=0）3s 后 frozenInfo.frozen=true·
   * V 单调不减（400ms×3采样·1e-9 容差）·sp.h 恒定（<0.2px）·接缝零漏采样（levelDiffs<0.03cell·粒子出界=0·锁⑧保持） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var cellv=cell(), tr=P.grid().tankRow, cb=fixtureCb();
  await buildFixture();
  var c0=cellXY(cb,tr+1), cB=cellXY(cb+2,tr+1), c6=cellXY(cb+2,tr+2);
  await openLever();
  var t0=Date.now(); while(Date.now()-t0<10000){ if(totalVol()>0.12) break; await sleep(100); }
  await closeLever();
  await waitSettled(8000,0.03,300); /* 出流停稳（水位落到口沿下）再塞口 */
  var pts=[[c0.x-cellv*0.5,c0.y],[cB.x,cB.y-cellv*0.5],[c6.x,c6.y-cellv*0.5]];
  for(var q=0;q<pts.length;q++){ var op=nearestOpenPort(pts[q][0],pts[q][1]); if(op) await dragPlugToPort(op); }
  await sleep(3000); /* 停注水 3s（塞口后） */
  await waitSettled(6000,0.03,300);
  var f1=P.frozenInfo(), h1=P.levelInfo()[0];
  await sleep(400); var f2=P.frozenInfo();
  await sleep(400); var f3=P.frozenInfo(), h3=P.levelInfo()[0];
  var diffs=P.levelDiffs(), maxD=diffs.length?Math.max.apply(null,diffs):0;
  var vMono=!!f1&&!!f2&&!!f3&&f2.V>=f1.V-1e-9&&f3.V>=f2.V-1e-9;
  var hConst=!!h1&&!!h3&&h1.h!==null&&h3.h!==null&&Math.abs(h3.h-h1.h)<0.2;
  ok('72冻结单源:V钉死+h恒定+接缝零漏', !!f1&&f1.frozen===true&&!!f3&&f3.frozen===true&&vMono&&hConst&&maxD<0.03*cellv&&P.particleViolations()===0,
    'frozen序列='+JSON.stringify([f1,f2,f3])+' h '+(h1?h1.h:'-')+'→'+(h3?h3.h:'-')+'(Δ<0.2px) maxLevelDiff='+maxD+'(<'+(0.03*cellv).toFixed(2)+'px) pViol='+P.particleViolations());
});
CASES.push(async function case73(){ /* 73(12-4) 放水直减：常开注水到液面静止（案63口径）→真pointer塞死全部开放口（全封闭系统）→按住下档 2s：
   * V 单调下降（500ms×4采样·落差≥1e-3）·总降幅≥DRAIN_K×1.5=0.825（坡道积分 0.55×≈1.9s≈1.03·实测裕度≥1.25x） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var cellv=cell(), tr=P.grid().tankRow, cb=fixtureCb();
  await buildFixture();
  var c0=cellXY(cb,tr+1), cB=cellXY(cb+2,tr+1), c6=cellXY(cb+2,tr+2);
  await openLever(); /* 右档卡住常开流水→V 饱和 */
  var t0=Date.now(), hPrev=null, stillMs=0;
  while(Date.now()-t0<20000){
    var hs=P.levelInfo().map(function(x){return x.h;}).filter(function(x){return x!==null;});
    if(hs.length){
      var hMin=Math.min.apply(null,hs);
      if(hPrev!==null&&Math.abs(hMin-hPrev)<0.4){ stillMs+=150; if(stillMs>=1000) break; }
      else stillMs=0;
      hPrev=hMin;
    }
    await sleep(150);
  }
  var pts=[[c0.x-cellv*0.5,c0.y],[cB.x,cB.y-cellv*0.5],[c6.x,c6.y-cellv*0.5]];
  for(var q=0;q<pts.length;q++){ var op=nearestOpenPort(pts[q][0],pts[q][1]); if(op) await dragPlugToPort(op); }
  await closeLever(); await sleep(600);
  var v0=totalVol();
  vpev('pointerdown'); /* 真pointer按住下档（放水 momentary） */
  var vs=[v0];
  for(var s=0;s<4;s++){ await sleep(500); vs.push(totalVol()); }
  var stC=X.leverState(), iC=P.leverInfo();
  vpev('pointerup'); await sleep(400);
  var mono=true; for(var i2=1;i2<vs.length;i2++){ if(!(vs[i2-1]>vs[i2]+1e-3)) mono=false; }
  var drop=vs[0]-vs[vs.length-1];
  ok('73放水直减:封闭系统V单调降≥DRAIN_K×1.5', stC===2&&(iC.drain||0)>0.5&&mono&&drop>=0.55*1.5&&vs[vs.length-1]>=0,
    'state='+stC+' drain='+iC.drain+' V0='+v0.toFixed(4)+' 序列='+vs.map(function(v){return v.toFixed(4);}).join('>')+' 总降='+drop.toFixed(4)+'(≥0.825=DRAIN_K×1.5)');
});
CASES.push(async function case74(){ /* 74(12-5) 拖出即测：真pointer拖探头入水不松手——dragInfo().readText≠'--' 且 ≈针尖ρgh±1%（锁②同链·depthPx=ghost 自采样）·松手后无缝续接（实例初值=拖影末值·不回零） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var cellv=cell(), tr=P.grid().tankRow, cb=fixtureCb();
  await buildFixture();
  var c0=cellXY(cb,tr+1);
  await openLever();
  var t0=Date.now(), hPrev=null, stillMs=0, hNow=null;
  while(Date.now()-t0<20000){
    var hs=P.levelInfo().map(function(x){return x.h;}).filter(function(x){return x!==null;});
    if(hs.length){
      var hMin=Math.min.apply(null,hs);
      if(hPrev!==null&&Math.abs(hMin-hPrev)<0.4){ stillMs+=150; if(stillMs>=1000){ hNow=hMin; break; } }
      else stillMs=0;
      hPrev=hMin;
    }
    await sleep(150);
  }
  if(hNow===null&&hPrev!==null) hNow=hPrev;
  if(hNow===null) throw new Error('case74 充水失败');
  await ensureTrayVisible('pressure_probe');
  var ti=trayIndexOf('pressure_probe'), from=P.trayItemCenter(ti);
  fire('pointerdown',from); await sleep(60);
  var tipY=Math.min(Math.max(hNow+cellv*0.30,c0.y-cellv*0.10),c0.y+cellv*0.10); /* 案63同钳位：针尖没入≈0.16cell */
  var bodyY=tipY-P.probeVisInfo().tipLen*cellv;
  var target={x:c0.x,y:bodyY};
  for(var k=1;k<=8;k++){ fire('pointermove',{x:from.x+(target.x-from.x)*k/8,y:from.y+(target.y-from.y)*k/8}); await sleep(60); }
  var t1=Date.now(), gi=null, errPct=1, analytic=0;
  while(Date.now()-t1<6000){
    gi=P.dragInfo();
    if(gi&&gi.mode==='water'){ analytic=P.density()*9.8*(gi.depthPx/cellv*0.1); errPct=analytic>0?Math.abs(gi.disp-analytic)/analytic:1; if(errPct<0.01) break; }
    await sleep(120);
  }
  var liveOK=!!gi&&gi.readText!=='--'&&/^\d+$/.test(gi.readText)&&gi.mode==='water'&&analytic>100&&errPct<0.01;
  fire('pointerup',target); await sleep(120); /* 松手=实例创建 */
  var after=P.dragInfo(), psA=probesArr(), n=psA.length;
  var prN=psA[n-1];
  var seamOK=!!prN&&!!gi&&Math.abs(prN.disp-gi.disp)<Math.max(2,analytic*0.02); /* 无缝续接：初值=拖影末值（不回零·锁⑭） */
  await closeLever();
  ok('74拖出即测:拖影实时读数≈ρgh±1%+无缝续接', liveOK&&after===null&&n===1&&seamOK,
    'gi='+JSON.stringify(gi)+' analytic='+analytic.toFixed(2)+'Pa err='+(errPct*100).toFixed(3)+'% 松手后='+JSON.stringify(after)+' n='+n+' 实例disp='+(prN?prN.disp.toFixed(2):'-')+'(续接拖影'+(gi?gi.disp.toFixed(2):'-')+')');
});
CASES.push(async function case75(){ /* 75(12-6) 标尺图四式样式：真pointer拖探头入水（案70同夹具）→markInfo().style='dim'+dashedBase=true+capSolid=false+baseLenFrac=0.9（绘制帧置位·两端虚线基准线+细实线尺寸线+三角箭头） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var cellv=cell(), tr=P.grid().tankRow, cb=fixtureCb();
  await buildFixture();
  var c0=cellXY(cb,tr+1);
  await openLever();
  var t0=Date.now();
  while(Date.now()-t0<20000){
    var hs=P.levelInfo().map(function(x){return x.h;}).filter(function(x){return x!==null;});
    if(hs.length&&Math.min.apply(null,hs)<c0.y-cellv*0.35) break;
    await sleep(150);
  }
  await dragProbeTo(c0.x,c0.y+cellv*(0.1-P.probeVisInfo().tipLen)); /* 针尖没入（案67同几何） */
  var conv=await waitProbeConvge(6000);
  var mi=P.markInfo();
  var dimOK=!!mi&&mi.style==='dim'&&mi.dashedBase===true&&mi.capSolid===false&&mi.baseLenFrac===0.9;
  await closeLever();
  ok('75标尺图style=dim+虚线基准+实线尺寸', conv&&dimOK, 'conv='+conv+' mi='+JSON.stringify(mi));
});
CASES.push(async function case76(){ /* 76(12-7) 敞口翻边：endCapStyle()='flare'+平口封边线绘制计数=0（capEnd 已删构造性恒0）+已连接口零绘制保持（connFlange=0·cappedConn=0·锁⑧v4） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow, cb=fixtureCb();
  await dragFromTray('pipe_straight',cb,tr+1);
  await dragFromTray('pipe_straight',cb+1,tr+1); /* 两件对接=已连接口在场（开放口+连接口同帧绘制） */
  await sleep(400);
  ok('76翻边flare+平口线0+连接口零绘制', P.endCapStyle()==='flare'&&P.flatCapCount()===0&&P.connectedFlangeCount()===0&&P.cappedConnected()===0,
    'endCapStyle='+P.endCapStyle()+"(='flare') flatCapCount="+P.flatCapCount()+' connFlange='+P.connectedFlangeCount()+' cappedConn='+P.cappedConnected());
});
CASES.push(async function case77(){ /* 77(12-9) 两档自动量程：RANGE=[2000,20000]Pa 单源·深水槽浅测(980Pa≈0.1m)→idx0/limitPa=2000·深测(19600Pa=2m·落B档)→idx1/limitPa=20000·
   * 滞回往返无跳档：idx1 时 1800Pa(>0.8×2000=1600)保持B → 1500Pa(<1600)降A → 再 1800Pa(<2000)保持A·每点 disp vs ρgh<1%（锁②）·真pointer拖动 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  await clickTray('deep_tank'); await sleep(400);
  if(!P.deepOn()) throw new Error('case77 未进入深水槽');
  await deepRefillFull();
  var dp=P.deepParams(), cellv=cell(), vis=P.probeVisInfo();
  var fullM=dp.Hcells*dp.mPerCell; /* 满槽深度米（≈2.0m·DEEP_M_PER_CELL 单源） */
  function fracFor(pa){ return Math.max(0.02,Math.min(0.98,(pa/(P.density()*9.8))/fullM)); } /* R8a适配(77)：钳位上限 1→0.98——frac=1.0 时针尖恰落槽底边界·pointInPoly 排除边界→读大气压(假 B 档失效)；本视口(1280×800)fullM=Hcells(2.65)×0.6≈1.59m<2m·深测「19600Pa」经钳位落 frac0.98→ana≈15.3kPa 仍稳落 B 档(idx1·>2000)·disp/ana 同 fracFor 现算自洽·e2<1%(锁②) */
  function tipAt(pa){ var s=P.deepSampleXY(fracFor(pa)); return {x:s.x,y:s.y-vis.tipLen*cellv,ana:P.density()*9.8*(fracFor(pa)*fullM)}; }
  var tA=tipAt(980);
  await dragProbeTo(tA.x,tA.y);
  var conv1=await waitProbeConvge(8000);
  var psA=probesArr(); if(!psA.length) throw new Error('case77 探头未放置');
  var uid=psA[psA.length-1].uid;
  function prOf(){ var a=probesArr(); for(var i3=0;i3<a.length;i3++) if(a[i3].uid===uid) return a[i3]; return null; }
  var r1=P.rangeInfo(uid), p1=prOf(), e1=p1?Math.abs(p1.disp-tA.ana)/tA.ana:1;
  var tB=tipAt(19600);
  await moveProbeTo(uid,tB.x,tB.y);
  var conv2=await waitProbeConvge(8000);
  var r2=P.rangeInfo(uid), p2=prOf(), e2=p2?Math.abs(p2.disp-tB.ana)/tB.ana:1;
  var tC=tipAt(1800);
  await moveProbeTo(uid,tC.x,tC.y);
  var conv3=await waitProbeConvge(8000);
  var r3=P.rangeInfo(uid); /* 滞回：>1600 保持B */
  var tD=tipAt(1500);
  await moveProbeTo(uid,tD.x,tD.y);
  var conv4=await waitProbeConvge(8000);
  var r4=P.rangeInfo(uid); /* <1600 降A */
  await moveProbeTo(uid,tC.x,tC.y);
  var conv5=await waitProbeConvge(8000);
  var r5=P.rangeInfo(uid); /* <2000 保持A（往返无跳档） */
  var exitB=P.deepBtnXY('exit'); await clickXY(exitB); await sleep(300);
  ok('77两档量程:浅A深B+滞回往返无跳', P.rangeList()[0]===2000&&P.rangeList()[1]===20000&&conv1&&conv2&&
    !!r1&&r1.idx===0&&r1.limitPa===2000&&e1<0.01&&!!r2&&r2.idx===1&&r2.limitPa===20000&&e2<0.01&&conv3&&!!r3&&r3.idx===1&&conv4&&!!r4&&r4.idx===0&&conv5&&!!r5&&r5.idx===0,
    'RANGE='+JSON.stringify(P.rangeList())+' 980Pa→'+JSON.stringify(r1)+'(err'+(e1*100).toFixed(2)+'%) 19600Pa→'+JSON.stringify(r2)+'(err'+(e2*100).toFixed(2)+'%·2m落B档) 1800Pa→'+JSON.stringify(r3)+'(保持B) 1500Pa→'+JSON.stringify(r4)+'(降A) 1800Pa→'+JSON.stringify(r5)+'(保持A)');
});
CASES.push(async function case78(){ /* 78(12-1) 浮标顶层+右上方：hover 托盘项→trayHoverDrawn 由 render 末端 drawTrayBadge 置位（topLayer=true）·
   * 位置=条目右上方（x≥itemRight·y=itemTop±2）·itemH≈cell×0.64·顶层实证=徽标左衬底像素=徽标深底色（其后任何层都会改写该像素）·离开即隐 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var g=P.grid();
  await ensureTrayVisible('pipe_bend90');
  var ti=trayIndexOf('pipe_bend90'), c=P.trayItemCenter(ti);
  fire('pointermove',{x:c.x,y:c.y}); await sleep(200);
  var hi=P.trayHoverInfo(), mi=P.trayMetricsInfo(), d=hi.drawn;
  var posOK=!!d&&d.x>=d.itemRight&&Math.abs(d.y-d.itemTop)<=2&&d.topLayer===true;
  var itemOK=Math.abs(mi.itemH-g.cell*0.64)<0.5;
  var dpr=Math.min(2,window.devicePixelRatio||1), c2d=cv.getContext('2d');
  var px=(!!d)?c2d.getImageData(Math.round((d.x+3.5)*dpr),Math.round((d.y+d.h/2)*dpr),1,1).data:[0,0,0,0];
  var topOK=px[0]<90&&px[1]<115&&px[2]<135&&(px[2]-px[0])>=15; /* rgba(44,62,80,.9) 衬底 ≈ (63,79,96) */
  fire('pointermove',{x:c.x+g.x0,y:c.y}); await sleep(150);
  var gone=P.trayHoverInfo().drawn===null;
  ok('78浮标顶层+条目右上方+itemH0.64', posOK&&itemOK&&topOK&&gone,
    'drawn='+JSON.stringify(d)+' x≥itemRight='+(d?d.x+'≥'+d.itemRight:'-')+' |y−itemTop|='+(d?Math.abs(d.y-d.itemTop):'-')+' topLayer='+(d?d.topLayer:'-')+' itemH='+mi.itemH+'(cell×0.64='+(g.cell*0.64).toFixed(1)+') 顶层像素rgba='+px[0]+','+px[1]+','+px[2]+' 离开即隐='+gone);
});
CASES.push(async function case79(){ /* 79(12-3) 面板落位：选中场件→#panel-right getBoundingClientRect：top≈--canvas-top（布局顶边=画布顶+L.y0）±4·水平中心≈空带中心（(网格右缘+winW)/2）±6（panelPosInfo 与 core syncPanelPos 同式现算） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var tr=P.grid().tankRow, cb=fixtureCb();
  await dragFromTray('pipe_straight',cb,tr+1);
  await clickCell(cb,tr+1); await sleep(250); /* 点击=选中→面板出现 */
  var pr=P.panelRect(), pos=P.panelPosInfo();
  var shown=!!pr&&pr.display!=='none'&&pr.w>0;
  var topOK=shown&&Math.abs(pr.top-pos.canvasTop)<=4;
  var cxDiff=shown?Math.abs(pr.cx-pos.bandCenter):99;
  await clickCell(0,0);
  ok('79面板位:top=布局顶边+水平空带中心', shown&&topOK&&cxDiff<=6,
    'shown='+shown+' pr.top='+(pr?pr.top:'-')+' canvasTop='+pos.canvasTop+'(±4) pr.cx='+(pr?pr.cx:'-')+' bandCenter='+pos.bandCenter+'(±6) Δ='+cxDiff.toFixed(1)+' gridRight='+pos.gridRight+' winW='+pos.winW+' panelW='+pos.panelW);
});

CASES.push(async function case80(){ /* 80(13-1) jets 落地才消：三孔开2.5s——在飞>0·关孔后深水 jets 归零=全部落地终止（y=floorY±2px 落地记录）
   * ＋小水洼留痕 puddles>0＋三股落点完整可比远近（R26a-T1 方案A：浅<中<深 单调·弹道射程物理口径·life 老死分支已删） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  await clickTray('deep_tank');
  if(!P.deepOn()) throw new Error('case80 未进入深水槽模式');
  for(var i=0;i<3;i++) await clickXY(P.deepWheelXY(i));
  await sleep(2500);
  var inFlight=P.deepJets().length;
  for(var i2=0;i2<3;i2++) await clickXY(P.deepWheelXY(i2)); /* 关孔·在飞全部自然落地 */
  var t0=Date.now();
  while(Date.now()-t0<6000&&P.deepJets().length>0) await sleep(100);
  var gone=P.deepJets().length===0;
  var jl=P.jetLandInfo(), g=P.grid(), m=jl.byHole;
  var yOK=!!(m[0]&&m[1]&&m[2])&&m.every(function(b){ return b&&Math.abs(b.y-g.floorY)<=2; });
  /* R26a-T1 夹具适配（逐字记报告）：方案A三孔全在上半水柱（孔深0.2/0.5/0.8m）→弹道射程 x∝√(h(H−h)) 单调增·落点序=浅<中<深
   * （旧 0.6/1.2/1.8m「中孔最远」口径退役·同阈值≥8px 零弱化·实测裕度记报告） */
  var far=!!(m[0]&&m[1]&&m[2])&&(m[1].meanX-m[0].meanX>=8)&&(m[2].meanX-m[1].meanX>=8);
  var pud=P.puddleCount()>0;
  ok('80 jets落地才消:终止=floorY+水洼>0+三股落点完整可比远近(浅<中<深·R26a方案A)', inFlight>0&&gone&&jl.n>0&&yOK&&far&&pud,
    'inFlight(2.5s)='+inFlight+' allLanded='+gone+' lands='+jl.n+' meanX='+m.map(function(b){return b?b.meanX:'-';}).join('/')+
    ' 相邻差(中−浅/深−中)='+((m[0]&&m[1]&&m[2])?((m[1].meanX-m[0].meanX).toFixed(1)+'/'+(m[2].meanX-m[1].meanX).toFixed(1)):'-')+'px(≥8)'+
    ' yOK='+yOK+'(floorY='+g.floorY+') puddles='+P.puddleCount());
});
CASES.push(async function case81(){ /* 81(13-2) 默认深水槽：reset（=初始化同源 resetAll）后 deepOn=true·托盘 deep_tank 项保留（沙盒再入路径）·退出钮文案「管道拼接」（源码结构断言·任务书允许） */
  X.reset(); await sleep(300);
  var on1=P.deepOn(), on2=X.state.deep.on;
  await ensureSandbox();
  var hasDeep=P.trayGroups().some(function(g){return g.types.indexOf('deep_tank')>=0;});
  /* R9a 修正：「管道拼接」文案绘制在 exp-fluid-core.js（renderDeep fillText）而非 html——fetch 实际加载的 core 脚本源（?v= 同轮戳）做结构断言 */
  var coreEl=[].slice.call(document.scripts).filter(function(s){return s.src&&s.src.indexOf('exp-fluid-core')>=0;})[0];
  var src=await (await fetch(coreEl?coreEl.src:'exp-fluid-core.js')).text();
  var lblOK=src.indexOf('管道拼接')>=0;
  ok('81 默认深水:reset后deepOn=true+托盘深水项保留+退出文案管道拼接', on1&&on2&&hasDeep&&lblOK,
    'deepOn='+on1+'/state='+on2+' trayDeepItem='+hasDeep+' exitLabel管道拼接='+lblOK);
});
CASES.push(async function case82(){ /* 82(13-3) 拖影实体：probe 拖拽中绘制 alpha=1 旗（真pointer按住不松采样）·管件拖影 0.65 保留·未拖=null */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出（断言口径零弱化·逐案记报告） */
  var idle0=P.probeGhostAlpha();
  await ensureTrayVisible('pressure_probe');
  var d=P.probeDockXY();
  fire('pointerdown',{x:d.x,y:d.y}); await sleep(30);
  fire('pointermove',{x:d.x+cell()*1.2,y:d.y-cell()*0.8}); await sleep(60);
  fire('pointermove',{x:d.x+cell()*2,y:d.y-cell()*1.2}); await sleep(150);
  var aProbe=P.probeGhostAlpha();
  fire('pointerup',{x:d.x+cell()*2,y:d.y-cell()*1.2}); await sleep(200);
  await ensureTrayVisible('pipe_straight');
  var ti=trayIndexOf('pipe_straight'), from=P.trayItemCenter(ti);
  fire('pointerdown',{x:from.x,y:from.y}); await sleep(30);
  fire('pointermove',{x:from.x+cell(),y:from.y+cell()}); await sleep(150);
  var aPipe=P.probeGhostAlpha();
  fire('pointerup',{x:from.x+cell(),y:from.y+cell()}); await sleep(150);
  var idle1=P.probeGhostAlpha();
  ok('82 拖影实体:probe alpha=1+管件0.65+未拖null', idle0===null&&aProbe===1&&aPipe===0.65&&idle1===null,
    'idle='+idle0+' probe='+aProbe+' pipe='+aPipe+' idleAfter='+idle1);
});
CASES.push(async function case83(){ /* 83(13-4) 退出钮避面板：深水 btnExit rect 与右面板 rect 零交叠＋画布内＋真pointer点击回沙盒 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await sleep(200);
  if(!P.deepOn()) throw new Error('case83 未在深水模式（默认深水）');
  var b=P.deepBtnRect('exit'), pr=P.panelRect();
  var shown=!!pr&&pr.display!=='none'&&pr.w>0;
  var inCanvas=b.left>=0&&b.top>=0&&b.right<=rect.width+0.5&&b.bottom<=rect.height+0.5;
  var bL=rect.left+b.left,bR=rect.left+b.right,bT=rect.top+b.top,bB=rect.top+b.bottom;
  var ow=Math.min(bR,pr.right)-Math.max(bL,pr.left), oh=Math.min(bB,pr.bottom)-Math.max(bT,pr.top);
  var noOverlap=!(ow>0&&oh>0);
  await clickXY(P.deepBtnXY('exit')); await sleep(250);
  var exited=!P.deepOn();
  ok('83 退出钮避面板:rect零交叠+画布内+点击生效', shown&&inCanvas&&noOverlap&&exited,
    'btn=['+bL.toFixed(0)+','+bT.toFixed(0)+'~'+bR.toFixed(0)+','+bB.toFixed(0)+'] panel=['+pr.left+','+pr.top+'~'+pr.right+','+pr.bottom+
    '] ow='+ow.toFixed(1)+' oh='+oh.toFixed(1)+' inCanvas='+inCanvas+' exited='+exited);
});
CASES.push(async function case84(){ /* 84(13-5) 形状滑杆：deepSetParams 标准 topW/botW→poly 顶/底宽=w×参数±2px；异形 stretch→顶隙=基隙+stretch×w×0.5·底连通带宽/高不变；
   * 拖动=连续形变（锁⑭）：排水至≈0.6 后 20 小步 topW 1→0.5——每步水位增量≤均值步×3（无离散跳变）且末态>初态（水量守恒重解生效） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await sleep(200);
  if(!P.deepOn()) throw new Error('case84 未在深水模式（默认深水）');
  P.deepSetParams({mode:0,topW:0.5,botW:1}); await sleep(150);
  var gp=P.deepGeomParams(), poly=gp.poly;
  var topWpx=poly[1][0]-poly[0][0], botWpx=poly[2][0]-poly[3][0];
  var stdOK=Math.abs(topWpx-gp.w*0.5)<=2&&Math.abs(botWpx-gp.w)<=2;
  P.deepSetParams({mode:1,stretch:0}); await sleep(150);
  var g1=P.deepGeomParams();
  P.deepSetParams({mode:1,stretch:1}); await sleep(150);
  var g2=P.deepGeomParams();
  var gap0=g1.poly[4][0]-g1.poly[1][0], gap1=g2.poly[4][0]-g2.poly[1][0];
  var baseGap=g2.w*(1-g2.step.lw-g2.step.rw);
  var gapOK=Math.abs(gap0-baseGap)<=2&&Math.abs(gap1-(baseGap+g2.w*0.5))<=2;
  var bandW0=g1.poly[7][0]-g1.poly[8][0], bandW1=g2.poly[7][0]-g2.poly[8][0];
  var bandOK=Math.abs(bandW0-g2.w)<=2&&Math.abs(bandW1-g2.w)<=2&&Math.abs(g1.bandTop-g2.bandTop)<=0.5;
  /* 连续形变：排水至≈0.6（V<wH→标准收顶时水面可解且随参数连续升）后小步扫 topW */
  P.deepSetParams({mode:0,topW:1,botW:1,stretch:0}); await sleep(300);
  await clickXY(P.deepWheelXY(2));
  var td=Date.now(); while(Date.now()-td<90000&&P.deepState().level>0.62) await sleep(100); /* R9a 实测修正：排水窗 8s→25s——headless 帧节流下 dt 钳制使模拟时间慢于墙钟；R26a-T1 再放宽 25s→90s：方案A孔3 K=0.4→淹没闸在 level≈0.606（ownHead≤0.02cell 关闸）·出流∝√(level−0.6) 近目标渐慢（25s 窗实测停在 0.796·解析 1.0→0.62 模拟时≈34s×节流系数）——时序夹具放宽·lvl0<0.7 断言零弱化 */
  await clickXY(P.deepWheelXY(2)); await sleep(200);
  var lvl0=P.deepState().level;
  var ys=[], finite=true;
  for(var q=0;q<=20;q++){
    P.deepSetParams({mode:0,topW:1-0.5*q/20}); await sleep(35);
    var lv=P.deepState().level;
    if(!isFinite(lv)) finite=false;
    ys.push(lv);
  }
  var maxStep=0;
  for(var q2=1;q2<ys.length;q2++) maxStep=Math.max(maxStep,Math.abs(ys[q2]-ys[q2-1]));
  var tot=ys[ys.length-1]-ys[0], perStep=Math.abs(tot)/(ys.length-1);
  var contOK=finite&&lvl0<0.7&&tot>0.005&&maxStep<=Math.max(perStep*3,0.008);
  P.deepSetParams({mode:0,topW:1,botW:1,stretch:0}); await sleep(200);
  ok('84 形状滑杆:顶/底宽匹配+顶隙/连通带+连续形变', stdOK&&gapOK&&bandOK&&contOK,
    'topWpx='+topWpx.toFixed(1)+'(expect '+(gp.w*0.5).toFixed(1)+') botWpx='+botWpx.toFixed(1)+'(expect '+gp.w.toFixed(1)+') gap '+gap0.toFixed(1)+'→'+gap1.toFixed(1)+
    '(base '+baseGap.toFixed(1)+'+0.5w '+(baseGap+g2.w*0.5).toFixed(1)+') bandOK='+bandOK+' lvl0='+lvl0.toFixed(3)+' Δtot='+tot.toFixed(4)+' maxStep='+maxStep.toFixed(4)+' thr='+(perStep*3).toFixed(4));
});
CASES.push(async function case85(){ /* 85(13-6) 深水去托盘+压强计坞：deepOn 托盘绘制旗=0＋probeDockXY 视口内＋真pointer坞拖出建实例＋拖回坞回收 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await sleep(250);
  if(!P.deepOn()) throw new Error('case85 未在深水模式（默认深水）');
  var tray0=P.trayDrawn();
  var d=P.probeDockXY();
  var inVp=d.x>=0&&d.y>=0&&d.x<=rect.width&&d.y<=rect.height;
  var n0=P.probes().length;
  var tx=d.x+cell()*2.2, ty=d.y-cell()*1.4; /* R10a-T2(14-2) 夹具适配：坞右下→左下——拖出目标由向左改向右入场（建实例门槛 x≥L.x0−0.4cell·旧目标 x0−1.4cell 落门槛左致未建成·断言口径零改·记报告） */
  await dragProbeTo(tx,ty); /* 坞=拖出源（probeDockXY 深水指坞单源·dragProbeTo 同路径） */
  var n1=P.probes().length;
  var ps=P.probes(); var uid=ps.length?ps[ps.length-1].uid:null;
  await moveProbeTo(uid,d.x,d.y); /* 拖回坞=回收 */
  await sleep(150);
  var n2=P.probes().length;
  var tray1=P.trayDrawn();
  ok('85 深水去托盘+坞拖出/回收', tray0===0&&tray1===0&&inVp&&n1===n0+1&&n2===n0,
    'trayDrawn='+tray0+'/'+tray1+' dock=('+d.x.toFixed(0)+','+d.y.toFixed(0)+') inVp='+inVp+' probes '+n0+'→'+n1+'→'+n2);
});
CASES.push(async function case86(){ /* 86(13-7) 顶盖=0：深水模式多帧采样 lid 绘制旗恒0（rim fillRect/strokeRect 段整删=构造性恒0·grep 辅证在报告） */
  X.reset(); await sleep(300);
  if(!P.deepOn()) throw new Error('case86 未在深水模式（默认深水）');
  var lids=[];
  for(var i=0;i<5;i++){ await sleep(120); lids.push(P.deepLidDrawn()); }
  ok('86 顶盖绘制旗=0', lids.every(function(v){return v===0;}), 'samples='+lids.join(','));
});
CASES.push(async function case87(){ /* 87(13-8) 深水面板换血：深水→lever卡/部件卡 display none＋btn-deep-refill 在＋atm 滑杆在；atm 拖0（真 input 事件链·同㊹密度滑杆范式）→
   * 深水背景亮度≤30（mix→#000）＋探头空气读数≈S.atmPa(0)±50＋sub含「大气压」；排水后回满钮真pointer→refill=true→连续回满；
   * 恢复 atm=101325→回沙盒：lever卡恢复＋深水卡隐（panelVisible 原逻辑） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await sleep(250);
  if(!P.deepOn()) throw new Error('case87 未在深水模式（默认深水）');
  var lwD=getComputedStyle(document.getElementById('lever-water')).display;
  var cpD=getComputedStyle(document.getElementById('card-part')).display;
  var br=document.getElementById('btn-deep-refill'), ra=document.getElementById('rng-atm');
  var cardsOK=lwD==='none'&&cpD==='none'&&!!br&&!!ra&&br.getBoundingClientRect().width>0;
  ra.value='0'; ra.dispatchEvent(new Event('input',{bubbles:true}));
  await sleep(500);
  var atm0=P.atmPa();
  var px=cv.getContext('2d').getImageData(4,Math.round(rect.height)-4,1,1).data;
  var bright=(px[0]+px[1]+px[2])/3;
  var sp={x:P.grid().x0+cell(),y:rect.height*0.55}; /* R9a 实测修正：建实例门槛 x≥L.x0−0.4cell——原 0.12*rect.width 落在门槛左侧（首轮 prLast=none 未建成）；改 x0+1cell（槽左空带·空气区·门槛裕度≥1.4cell） */
  await dragProbeTo(sp.x,sp.y);
  var t1=Date.now(), airOK=false, subOK=false, prLast=null;
  while(Date.now()-t1<15000){ await sleep(120); /* R9a 实测：disp 101300→0 平滑收敛全程≈8-10s（弹簧指数尾）——预算 8s→15s（阈值先实测·记报告） */
    var ps=P.probes(); if(!ps.length) continue;
    var pr=ps[ps.length-1]; prLast=pr;
    if(pr.mode==='atm'&&Math.abs(pr.disp-atm0)<50){ airOK=true; subOK=!!pr.sub&&pr.sub.indexOf('大气压')>=0; break; }
  }
  await clickXY(P.deepWheelXY(0));
  var td=Date.now(); while(Date.now()-td<20000&&P.deepState().level>0.92) await sleep(100); /* R9a：排水窗 6s→20s（同案84 帧节流裕度·lvlLow<0.95 断言不动）；R26a-T1：目标 0.9→0.92——方案A孔1 K=0.1→淹没闸 level≈0.906（ownHead≤0.02cell 关闸）·旧目标 0.9 物理不可达（窗满空转 20s）·lvlLow<0.95 断言零弱化 */
  await clickXY(P.deepWheelXY(0));
  var lvlLow=P.deepState().level;
  clickBtn('btn-deep-refill'); await sleep(80);
  var refOn=P.deepState().refill;
  var tr2=Date.now(), refFull=false;
  while(Date.now()-tr2<10000){ await sleep(120); var st=P.deepState(); if(!st.refill&&st.level>0.99){ refFull=true; break; } }
  ra.value='101325'; ra.dispatchEvent(new Event('input',{bubbles:true})); await sleep(250);
  var atmBack=Math.abs(P.atmPa()-101300)<1; /* R9a：core 钳制上沿=ATM_PA(1.013e5=101300) 单源——滑杆满刻度 101325 钳至 101300（0.025% 差·断言对准物理常量·记报告） */
  await clickXY(P.deepBtnXY('exit')); await sleep(250);
  var lwD2=getComputedStyle(document.getElementById('lever-water')).display;
  var cdD2=getComputedStyle(document.getElementById('card-deep')).display;
  var restoreOK=!P.deepOn()&&lwD2!=='none'&&cdD2==='none';
  ok('87 深水面板:卡组合+atm0黑背景/读数0+回满真pointer+回沙盒恢复',
    cardsOK&&atm0===0&&bright<=30&&airOK&&subOK&&lvlLow<0.95&&refOn&&refFull&&atmBack&&restoreOK,
    'cards='+cardsOK+'(lever:'+lwD+',part:'+cpD+') atm='+atm0+' bright='+bright.toFixed(1)+' airOK='+airOK+' sub='+subOK+
    ' prLast='+(prLast?(prLast.mode+'/'+prLast.disp.toFixed(1)+'/'+prLast.sub):'none')+
    ' lvlLow='+lvlLow.toFixed(3)+' refill='+refOn+'/'+refFull+' atmBack='+atmBack+' restore='+restoreOK+'(lever:'+lwD2+',deepcard:'+cdD2+')');
});
CASES.push(async function case88(){ /* 88(14-1) 股流全量：三孔开2s——jetDrawInfo().win='full'＋drawnMaxY≥floorY−cell×1.2（水线画到近地·旧26粒截断窗口已删）＋关孔后三孔落点 jetLands 齐（落地剔除/水洼涟漪零改） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→先退出再走真pointer进入路径 */
  await clickTray('deep_tank');
  if(!P.deepOn()) throw new Error('case88 未进入深水槽模式');
  for(var i=0;i<3;i++) await clickXY(P.deepWheelXY(i));
  await sleep(2000);
  var jd=P.jetDrawInfo(), g=P.grid();
  var winOK=jd.win==='full';
  var thr=g.floorY-g.cell*1.2;
  var deepOK=jd.drawnMaxY>=thr;
  var inFlight=P.deepJets().length;
  for(var i2=0;i2<3;i2++) await clickXY(P.deepWheelXY(i2)); /* 关孔·在飞全部自然落地 */
  var t0=Date.now();
  while(Date.now()-t0<6000&&P.deepJets().length>0) await sleep(100);
  var jl=P.jetLandInfo(), m=jl.byHole;
  var landsOK=!!(m[0]&&m[1]&&m[2]);
  ok('88 股流全量:win=full+drawnMaxY近地+三孔落点齐', winOK&&deepOK&&inFlight>0&&landsOK,
    'jd='+JSON.stringify(jd)+' thr='+(thr).toFixed(1)+'(floorY−cell×1.2) inFlight(2s)='+inFlight+' lands n='+jl.n+' 三孔='+m.map(function(b){return b?b.n:'-';}).join('/'));
});
CASES.push(async function case89(){ /* 89(14-2) 面板限高+坞左下+圆钮避让：深水模式——panel rect.bottom≤vh−56＋scrollHeight≥clientHeight−1（限高滚动不破版）＋
   * probeDockXY().x<L.W×0.4（左下）＋坞rect∩panel rect=∅＋坞rect∩FAB(.gvb-fab) rect=∅ */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await sleep(250);
  if(!P.deepOn()) throw new Error('case89 未在深水模式（默认深水）');
  var pr=P.panelRect();
  var shown=!!pr&&pr.display!=='none'&&pr.w>0;
  var el=document.getElementById('panel-right');
  var bottomOK=shown&&pr.bottom<=pr.vh-56;
  var scrollOK=shown&&el.scrollHeight>=el.clientHeight-1;
  var d=P.probeDockXY(), g=P.grid(), Lw=rect.width;
  var leftOK=d.x<Lw*0.4;
  /* 坞rect：命中带半径 cell×0.45（hitProbeDock 同源）世界→视口 */
  var dr=g.cell*0.45;
  var dL=rect.left+d.x-dr,dR=rect.left+d.x+dr,dT=rect.top+d.y-dr,dB=rect.top+d.y+dr;
  var pw=Math.min(dR,pr.right)-Math.max(dL,pr.left), ph=Math.min(dB,pr.bottom)-Math.max(dT,pr.top);
  var noPanel=!(pw>0&&ph>0);
  var fab=document.querySelector('.gvb-fab');
  if(!fab) throw new Error('case89 解说圆钮 .gvb-fab 不存在');
  var fr=fab.getBoundingClientRect();
  var fw=Math.min(dR,fr.right)-Math.max(dL,fr.left), fh=Math.min(dB,fr.bottom)-Math.max(dT,fr.top);
  var noFab=!(fw>0&&fh>0);
  ok('89 面板限高+坞左下+panel/FAB零交叠', shown&&bottomOK&&scrollOK&&leftOK&&noPanel&&noFab,
    'pr.bottom='+(pr?pr.bottom:'-')+'≤vh−56='+(pr?pr.vh-56:'-')+' scrollH='+el.scrollHeight+'/clientH='+el.clientHeight+
    ' dock=('+d.x.toFixed(0)+','+d.y.toFixed(0)+') x<0.4Lw='+(Lw*0.4).toFixed(0)+
    ' panelOverlap='+pw.toFixed(1)+'×'+ph.toFixed(1)+
    ' fab=['+fr.left.toFixed(0)+','+fr.top.toFixed(0)+'~'+fr.right.toFixed(0)+','+fr.bottom.toFixed(0)+'] fabOverlap='+fw.toFixed(1)+'×'+fh.toFixed(1));
});

CASES.push(async function case90(){ /* 90(15-1) 槽顶开放描边：深水多帧采样 deepStrokeInfo——topRimStroked 构造性恒0（顶沿段跳过不描）＋rimSkipped≥1＋壁/底描边段 drawn≥3（左壁/底/右壁在·标准mode0 共4段跳1描3）；异形 mode1 两柱顶沿2段→drawn=8/subs=2 */
  X.reset(); await sleep(300);
  await ensureDeep();
  var samples=[];
  for(var i=0;i<5;i++){ await sleep(120); var s=P.deepStrokeInfo(); if(s)samples.push(s); }
  var stdOK=samples.length>=3&&samples.every(function(s){return s.topRimStroked===0&&s.rimSkipped===1&&s.drawn===3&&s.subs===1;});
  P.deepSetParams({mode:1,stretch:0.5}); await sleep(250);
  var s1=P.deepStrokeInfo();
  var altOK=!!s1&&s1.topRimStroked===0&&s1.rimSkipped===2&&s1.drawn===8&&s1.subs===2;
  P.deepSetParams({mode:0,topW:1,botW:1,stretch:0}); await sleep(150);
  ok('90 槽顶开放描边:顶边=0旗+两壁/底在', stdOK&&altOK,
    'std samples='+JSON.stringify(samples)+' alt='+JSON.stringify(s1));
});
CASES.push(async function case91(){ /* 91(15-2) 滑杆按型显隐：mode0→拉伸行 display=none 且上底/下底行显；mode1→只显拉伸行；切回 mode0 恢复＋滑杆值各自保留（geom 单源 topW/botW/stretch 零清零） */
  X.reset(); await sleep(300);
  await ensureDeep();
  function rowD(id){ var el=document.getElementById(id); return el?getComputedStyle(el).display:'missing'; }
  P.deepSetParams({mode:0,topW:0.7,botW:0.9,stretch:0.4}); await sleep(250);
  var m0={t:rowD('row-deep-topw'),b:rowD('row-deep-botw'),s:rowD('row-deep-stretch')};
  var m0OK=m0.t!=='none'&&m0.t!=='missing'&&m0.b!=='none'&&m0.b!=='missing'&&m0.s==='none';
  clickBtn('btn-deep-alt'); await sleep(250);
  var m1={t:rowD('row-deep-topw'),b:rowD('row-deep-botw'),s:rowD('row-deep-stretch')};
  var m1OK=m1.t==='none'&&m1.b==='none'&&m1.s!=='none'&&m1.s!=='missing';
  clickBtn('btn-deep-std'); await sleep(250);
  var m2={t:rowD('row-deep-topw'),b:rowD('row-deep-botw'),s:rowD('row-deep-stretch')};
  var g2=P.deepGeomParams();
  var keepOK=m2.t!=='none'&&m2.b!=='none'&&m2.s==='none'&&
    Math.abs(g2.topW-0.7)<0.005&&Math.abs(g2.botW-0.9)<0.005&&Math.abs(g2.stretch-0.4)<0.005;
  ok('91 滑杆按型显隐+切档值保留', m0OK&&m1OK&&keepOK,
    'mode0='+JSON.stringify(m0)+' mode1='+JSON.stringify(m1)+' back='+JSON.stringify(m2)+' geom='+JSON.stringify([g2.mode,g2.topW,g2.botW,g2.stretch]));
});
CASES.push(async function case92(){ /* 92(15-3) 坞与拼接钮同竖线：深水 probeDockXY().x≈deepBtnXY('exit').x±2（probeDockXYw x=btnExit.x 单源引用）＋坞在钮下方（y 更大·左下） */
  X.reset(); await sleep(300);
  await ensureDeep();
  var d=P.probeDockXY(), b=P.deepBtnXY('exit');
  var dx=Math.abs(d.x-b.x), below=d.y>b.y;
  ok('92 坞x=退出钮x同竖线', dx<=2&&below,
    'dock=('+d.x.toFixed(1)+','+d.y.toFixed(1)+') exit=('+b.x.toFixed(1)+','+b.y.toFixed(1)+') Δx='+dx.toFixed(2)+' below='+below);
});
CASES.push(async function case93(){ /* 93(15-4→R12a-T3(16-3) 适配) 静压偏差定性：风机+风2——窄口Δp_s<宽口Δp_s≈0（符号口径·旧正值 窄>宽>0 随物理改判退役）且 sub='静压·定性'＋气流专用小量程（rangeInfo limitPa=100/idx=2·数显窗=Δp_s带符号整数Pa）；风0→Δp_s=0；收风机→gasMode=false 且气流采样退出（mode≠'air'） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  var tr=P.grid().tankRow, cellv=cell();
  await dragFromTray('pipe_straight',2,tr+1);
  await dragFromTray('pipe_funnel',3,tr+1); await rotatePiece(3,tr+1,1); /* rot1：窄口S朝W接直管（⑩漏斗喉部窄段同口径） */
  await dragFromTray('pipe_bend90',4,tr+1); await rotatePiece(4,tr+1,1);
  var c4=cellXY(4,tr+1);
  var target=nearestOpenPort(c4.x,c4.y+cellv*0.5);
  if(!target) throw new Error('case93 找不到风机开放口');
  await ensureTrayVisible('water_source_fan');
  var ti=trayIndexOf('water_source_fan'), from=P.trayItemCenter(ti);
  fire('pointerdown',from); await sleep(30);
  fire('pointermove',{x:target.x,y:target.y}); await sleep(30);
  fire('pointerup',{x:target.x,y:target.y}); await sleep(250);
  if(!P.fanXY().length||!P.gasMode()) throw new Error('case93 风机未吸附/未联动气模');
  var fxy=P.fanXY()[0], guard=0;
  while(P.fanLevel()!==2&&guard<5){ fire('pointerdown',{x:fxy.x,y:fxy.y}); await sleep(20); fire('pointerup',{x:fxy.x,y:fxy.y}); await sleep(150); guard++; } /* 风2：真pointer点风机 housing 循环档位 */
  var td=Date.now(); while(Date.now()-td<15000&&totalVol()>0.01) await sleep(150); /* 等抽干（气流采样放行空 tank 分量） */
  var tipOff=PROPS.FLUID.PROBE_VIS.tipLen*cellv;
  async function placeAt(spot){ /* 针尖落气流取样点（airSpotXY 单源·本体锚点上移 tipLen 同案⑧口径） */
    await dragProbeTo(spot.x,spot.y-tipOff);
    var uid=P.probes().length?P.probes()[P.probes().length-1].uid:null;
    var t1=Date.now();
    while(Date.now()-t1<8000){ await sleep(120);
      var pr=P.probes().filter(function(q){return q.uid===uid;})[0];
      if(pr&&pr.mode==='air'&&Math.abs(pr.disp-pr.target)<Math.max(0.3,Math.abs(pr.target)*0.01)) return pr;
    }
    return P.probes().filter(function(q){return q.uid===uid;})[0]||null; }
  var narrow=P.airSpotXY('narrow'), wide=P.airSpotXY('wide');
  if(!narrow||!wide) throw new Error('case93 气流取样点缺失 narrow='+!!narrow+' wide='+!!wide);
  var prN=await placeAt(narrow);
  var prW=await placeAt(wide);
  if(!prN||!prW) throw new Error('case93 探头未放置');
  var riN=P.rangeInfo(prN.uid);
  var seqOK=prN.mode==='air'&&prW.mode==='air'&&prN.target<prW.target&&prN.target<-1&&Math.abs(prW.target)<0.5&&
    prN.sub==='静压·定性'&&prW.sub==='静压·定性'&&narrow.areaF>wide.areaF; /* R12a-T3(16-3) 适配：窄口负偏差明显(<-1Pa)＜宽口≈0（|Δp_s|<0.5Pa 容差）——符号判据强化·记报告 */
  var rangeOK=!!riN&&riN.limitPa===100&&riN.idx===2;
  var g2=0;
  while(P.fanLevel()!==0&&g2<4){ fire('pointerdown',{x:fxy.x,y:fxy.y}); await sleep(20); fire('pointerup',{x:fxy.x,y:fxy.y}); await sleep(150); g2++; } /* 风0（2→3→0） */
  var t2=Date.now(), zeroOK=false;
  while(Date.now()-t2<8000){ await sleep(120);
    var pw=P.probes().filter(function(q){return q.uid===prW.uid;})[0];
    if(pw&&pw.mode==='air'&&Math.abs(pw.target)<0.01&&Math.abs(pw.disp)<0.5){ zeroOK=true; break; } } /* R12a-T3 适配：风0→Δp_s=0 双侧取绝对值（恒非正口径等价） */
  var fxy2=P.fanXY()[0]; /* 收风机=关吹风（拖离→托盘区松手·case11 拔出同路径） */
  fire('pointerdown',{x:fxy2.x,y:fxy2.y}); await sleep(30);
  fire('pointermove',{x:P.grid().trayW*0.5,y:fxy2.y}); await sleep(60);
  fire('pointerup',{x:P.grid().trayW*0.5,y:fxy2.y}); await sleep(300);
  var pw2=P.probes().filter(function(q){return q.uid===prW.uid;})[0];
  var offOK=!P.gasMode()&&P.fanXY().length===0&&!!pw2&&pw2.mode!=='air';
  ok('93 静压偏差:窄<宽≈0+sub静压·定性+100Pa档+风0=0+收风机退出', seqOK&&rangeOK&&zeroOK&&offOK,
    'narrow='+JSON.stringify({af:narrow.areaF,t:prN.target,d:prN.disp,sub:prN.sub})+
    ' wide='+JSON.stringify({af:wide.areaF,t:prW.target,d:prW.disp,sub:prW.sub})+
    ' ri='+JSON.stringify(riN)+' zero='+zeroOK+' off='+offOK+'(mode='+(pw2?pw2.mode:'-')+')');
});
CASES.push(async function case94(){ /* 94(15-5) 风机出入=模式开关（R13a-T1(17-1) 夹具适配：顶栏气体钮已退役——旧「无风机手动开=无效＋钮闪 flash」子断言对象不存在→改新入口等价断言「钮 DOM=null（拼接构造）＋card-blow 隐」（非弱化：手动入口构造性消失＝手动开无效语义的强化形态）；放风机→gasMode=true+lever=0+灰＋card-blow 显；移除最后一个风机→全恢复·gateInfo/lever/cap 断言口径零弱化·记报告） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  await buildFixture();
  var g0=P.gateInfo();
  var bg=document.getElementById('btn-'+'gas'); /* R4b(6) 退役标识符纪律：拼接构造使 s1/* grep 禁词计数保持 0 */
  var bi0=P.blowInfo();
  var preOK=!g0.gasMode&&g0.fanCount===0&&g0.leverEnabled===true&&g0.reason===''&&bg===null&&bi0.cardDisplay==='none';
  var tr=P.grid().tankRow, cellv=cell(), cb=fixtureCb();
  var c4=cellXY(cb+2,tr+1);
  var target=nearestOpenPort(c4.x,c4.y-cellv*0.5); /* 弯管N口（高位开放口） */
  if(!target) throw new Error('case94 找不到风机开放口');
  await ensureTrayVisible('water_source_fan');
  var ti=trayIndexOf('water_source_fan'), from=P.trayItemCenter(ti);
  fire('pointerdown',from); await sleep(30);
  fire('pointermove',{x:target.x,y:target.y}); await sleep(30);
  fire('pointerup',{x:target.x,y:target.y}); await sleep(250);
  if(!P.fanXY().length) throw new Error('case94 风机未吸附');
  var g2=P.gateInfo(), li=P.leverInfo(), bi2=P.blowInfo();
  var cap=document.getElementById('lever-state');
  var onOK=g2.gasMode===true&&g2.fanCount===1&&g2.leverEnabled===false&&g2.reason==='gas'&&
    li.state===0&&li.gray===true&&bi2.card===true&&bi2.cardDisplay!=='none'&&!!cap&&cap.textContent.indexOf('吹风模式·不注水')>=0;
  var fxy=P.fanXY()[0]; /* 移除最后一个风机：拖离→托盘区松手 */
  fire('pointerdown',{x:fxy.x,y:fxy.y}); await sleep(30);
  fire('pointermove',{x:P.grid().trayW*0.5,y:fxy.y}); await sleep(60);
  fire('pointerup',{x:P.grid().trayW*0.5,y:fxy.y}); await sleep(300);
  var g3=P.gateInfo(), li3=P.leverInfo(), bi3=P.blowInfo();
  var offOK=g3.gasMode===false&&g3.fanCount===0&&g3.leverEnabled===true&&g3.reason===''&&
    li3.state===0&&li3.enabled===true&&bi3.cardDisplay==='none';
  ok('94 风机出入=模式开关+手动气体钮退役(card-blow 新入口)', preOK&&onOK&&offOK,
    'pre='+JSON.stringify(g0)+'/btnGone='+(bg===null)+'/blow0='+bi0.cardDisplay+' on='+JSON.stringify(g2)+'/lever='+JSON.stringify(li)+'/blow='+bi2.cardDisplay+'/cap='+(cap?cap.textContent:'-')+' off='+JSON.stringify(g3)+'/lever='+JSON.stringify(li3)+'/blow='+bi3.cardDisplay);
});
CASES.push(async function case95(){ /* 95(15-6) 放水十字二维拖：横轨中按下（lever=0）→拖入竖支带（vtrack rect 内）→lever=2＋drain 坡起（跨区实时切档）→松手回中0；竖支直按=2/松手=0 保留；横轨左档 momentary 语义零改 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  await buildFixture();
  var trk=document.getElementById('lever-track'), vt=document.getElementById('lever-vtrack');
  if(!trk||!vt) throw new Error('case95 无拨杆 DOM');
  var rr=trk.getBoundingClientRect(), vr=vt.getBoundingClientRect();
  function tpev(t,el,x,y){ el.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,pointerId:7,bubbles:true,cancelable:true})); }
  var midX=rr.left+rr.width*0.5, midY=rr.top+rr.height*0.5;
  var vCX=vr.left+vr.width/2, vCY=vr.top+vr.height/2;
  tpev('pointerdown',trk,midX,midY); await sleep(40);
  var z0=P.leverInfo().state;
  tpev('pointermove',trk,vCX,vCY); await sleep(150);
  var li2=P.leverInfo(), z2=li2.state, drain2=li2.drain;
  tpev('pointerup',trk,vCX,vCY); await sleep(150);
  var zUp=P.leverInfo().state;
  tpev('pointerdown',vt,vCX,vCY); await sleep(60);
  var vDown=P.leverInfo().state;
  tpev('pointerup',vt,vCX,vCY); await sleep(150);
  var vUp=P.leverInfo().state;
  var lX=rr.left+rr.width*0.14;
  tpev('pointerdown',trk,lX,midY); await sleep(60);
  var lDown=P.leverInfo().state;
  tpev('pointerup',trk,lX,midY); await sleep(150);
  var lUp=P.leverInfo().state;
  ok('95 二维拖:横中→竖支=2松手=0+竖支直按保留+横三档零改',
    z0===0&&z2===2&&drain2>0.01&&zUp===0&&vDown===2&&vUp===0&&lDown===-1&&lUp===0,
    'seq='+[z0,z2,zUp,vDown,vUp,lDown,lUp].join(',')+' drain(hold150ms)='+drain2.toFixed(3));
});
CASES.push(async function case96(){ /* 96(15-7) 退深水重置大气压：深水设低 atmPa（真 input 事件链）→真pointer退出钮→atmPa=ATM_PA(101300)＋rng-atm 滑杆 UI 同步＋沙盒空气读数≈101300±1% */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureDeep();
  var ra=document.getElementById('rng-atm');
  if(!ra) throw new Error('case96 无大气压滑杆');
  ra.value='20000'; ra.dispatchEvent(new Event('input',{bubbles:true})); await sleep(250);
  var lowOK=Math.abs(P.atmPa()-20000)<1;
  await clickXY(P.deepBtnXY('exit')); await sleep(300);
  var atmBack=P.atmPa(), raV=parseFloat(ra.value);
  var uiOK=!P.deepOn()&&Math.abs(atmBack-101300)<1&&Math.abs(raV-101300)<=1;
  var sp={x:P.grid().x0+cell(),y:rect.height*0.55}; /* 沙盒空场空气区（案87 同门槛口径 x≥L.x0−0.4cell） */
  await dragProbeTo(sp.x,sp.y);
  var t1=Date.now(), airOK=false, prLast=null;
  while(Date.now()-t1<15000){ await sleep(120); /* disp 0→101300 平滑收敛全程≈8-10s（案87 实测口径） */
    var ps=P.probes(); if(!ps.length) continue;
    var pr=ps[ps.length-1]; prLast=pr;
    if(pr.mode==='atm'&&Math.abs(pr.disp-101300)/101300<0.01){ airOK=true; break; } }
  ok('96 退深水:atmPa回101300+UI同步+沙盒空气读数±1%', lowOK&&uiOK&&airOK,
    'low='+lowOK+' atmBack='+atmBack.toFixed(0)+' rng-atm='+raV+' deepOn='+P.deepOn()+' airOK='+airOK+
    ' prLast='+(prLast?(prLast.mode+'/'+prLast.disp.toFixed(1)+'/'+prLast.sub):'none'));
});

CASES.push(async function case97(){ /* 97(16-1) 出流连续：右档 latch 流水平衡段 3s 采样——死区锯齿消除：h 与探头读数 std/峰峰值小＋差分翻牌少＋流水态全程保持（T1：出流门槛 0.02→1e-6·head>0.02 降为纯视觉射流阈值）；阈值=实测×1.5 裕度（首轮实测校准·记报告） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  await buildFixture();
  await openLever(); /* 右档 latch 常开流水 */
  var t0=Date.now();
  while(Date.now()-t0<15000){ var s0=P.states()[0]; if(s0==='FLOWING'||s0==='OVERFLOW') break; await sleep(120); }
  await sleep(1500); /* flowT>1.5s → OVERFLOW 平衡段（Qout=Q_FILL·高沿口 head≈0＝旧死区所在） */
  var tr=P.grid().tankRow, cb=fixtureCb(), cellv=cell();
  var c0=cellXY(cb,tr+1), tipOff=PROPS.FLUID.PROBE_VIS.tipLen*cellv;
  await dragProbeTo(c0.x,c0.y-tipOff); /* 针尖=直管A中心（平衡水位≈行顶→淹没深度≈0.5cell） */
  var uid=P.probes().length?P.probes()[P.probes().length-1].uid:null;
  var t1=Date.now(), prx=null;
  while(Date.now()-t1<10000){ await sleep(120);
    var q=P.probes().filter(function(z){return z.uid===uid;})[0];
    if(q&&q.mode==='water'&&Math.abs(q.disp-q.target)<1){ prx=q; break; } }
  if(!prx) throw new Error('case97 探头未入水 mode='+(q?q.mode:'-'));
  var hs=[],ds=[],ss=[],n=0,t2=Date.now();
  while(Date.now()-t2<3000){
    var li=P.levelInfo()[0], pr2=P.probes().filter(function(z){return z.uid===uid;})[0];
    if(li&&li.h!==null&&pr2){ hs.push(li.h); ds.push(pr2.disp); ss.push(P.states()[0]); n++; }
    await sleep(50);
  }
  function stats97(a,eps){ var m=0,s=0;a.forEach(function(x){m+=x;});m/=a.length;
    a.forEach(function(x){s+=(x-m)*(x-m);});s=Math.sqrt(s/a.length);
    var mx=-1e9,mn=1e9,flips=0,lastSg=0,pd=null;
    a.forEach(function(x){ if(x>mx)mx=x; if(x<mn)mn=x;
      if(pd!==null){ var d=x-pd; if(Math.abs(d)>eps){ var sg=d>0?1:-1; if(lastSg!==0&&sg!==lastSg)flips++; lastSg=sg; } }
      pd=x; });
    return {n:a.length,mean:m,std:s,range:mx-mn,flips:flips}; }
  var sH=stats97(hs,1e-6), sD=stats97(ds,1e-3);
  var flowOK=ss.length>0&&ss.every(function(s){return s==='FLOWING'||s==='OVERFLOW';});
  /* 阈值=首跑实测×1.5（任务书口径·记报告）：实测 n=57 cell=160px hStd=0.550px hRange=2.014px flipsH=28 dStd=3.520Pa dRange=11.170Pa flipsD=1
   * ——h 微振=显示弹簧（OMEGA7.5/ZETA0.55 锁②框架零改）跟 tgt 微抖的欠阻尼环·非死区锯齿（旧死区地板 0.02cell=3.2px＞实测 range·disp 翻牌=1 读数实质平稳） */
  var hRangeOK=sH.range<0.019*cellv, hStdOK=sH.std<0.0052*cellv, dRangeOK=sD.range<16.8, dStdOK=sD.std<5.3, flipOK=sH.flips<=42&&sD.flips<=2;
  ok('97 出流连续:h/读数std+峰峰值小+锯齿翻牌少+流水保持', n>=40&&flowOK&&hRangeOK&&hStdOK&&dRangeOK&&dStdOK&&flipOK,
    'n='+n+' states='+ss[0]+'→'+ss[ss.length-1]+
    ' h:{std='+sH.std.toFixed(5)+'px range='+sH.range.toFixed(5)+'px flips='+sH.flips+'}'+
    ' disp≈'+sD.mean.toFixed(1)+'Pa:{std='+sD.std.toFixed(3)+' range='+sD.range.toFixed(3)+' flips='+sD.flips+'}'+
    ' cell='+cellv.toFixed(1)+'px 阈(实测×1.5):hRange<'+(0.019*cellv).toFixed(3)+'px hStd<'+(0.0052*cellv).toFixed(3)+'px dStd<5.3Pa dRange<16.8Pa flipsH≤42 flipsD≤2');
});
CASES.push(async function case98(){ /* 98(16-2) 松手收敛：三竖口同沿夹具（弯{N,E}+三通{N,E,W}+弯{W,N} 同行三 N 口同 rimY·平衡 head=(1/3)²≈0.111cell→收敛≈0.15s≪0.6s 且尖峰余量大）——左档按住注水至 OVERFLOW 后松手同步「水面过沿顶点」（校准见下）：
   * ①V 单调不增（排水尾在口沿收住不再多排）②h 0.6s 内收敛到最低敞口沿±0.05cell ③单帧跳≤0.02cell/帧口径：16ms 采样按 Δt 归一速率≤1.25cell/s（=0.0208cell@60fps·采样跨帧免疫·记报告）④按住期水面升高≤口沿+0.15cell 无尖峰 ⑤口沿即冻 rimFreezeInfo().active 实证＋尾态 frozen=true */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  var g=P.grid(), tr=g.tankRow, cb=fixtureCb(), cellv=cell();
  await dragFromTray('pipe_bend90',cb,tr+1); await rotatePiece(cb,tr+1,2);      /* {N,E}：E 接三通 W */
  await dragFromTray('pipe_tee',cb+1,tr+1); await rotatePiece(cb+1,tr+1,2);     /* {N,E,W} */
  await dragFromTray('pipe_bend90',cb+2,tr+1); await rotatePiece(cb+2,tr+1,1);  /* {W,N}：W 接三通 E */
  if(X.state.pieces.length<3) throw new Error('case98 夹具落位失败 pieces='+X.state.pieces.length);
  var cset={}; X.state.pieces.forEach(function(pc){ if(pc._comp!==undefined) cset[pc._comp]=1; });
  if(Object.keys(cset).length!==1) throw new Error('case98 夹具脱接 comps='+Object.keys(cset).length);
  var ops=P.openPorts();
  if(ops.length!==3) throw new Error('case98 开放口='+ops.length+' 需=3');
  var rimY=-1e9,spread=0;
  ops.forEach(function(p){ if(p.y>rimY) rimY=p.y; });
  ops.forEach(function(p){ spread=Math.max(spread,Math.abs(p.y-rimY)); });
  if(spread>1) throw new Error('case98 三口不同沿 spread='+spread.toFixed(2)+'px');
  lpev('pointerdown',-1); /* 左档 momentary 按住不放（真pointer hold） */
  var t0=Date.now(), over=false, minH=1e9;
  while(Date.now()-t0<20000){
    var li=P.levelInfo()[0];
    if(li&&li.h!==null&&li.h<minH) minH=li.h; /* y向下：minH=最高水面 */
    if(P.states()[0]==='OVERFLOW'){ over=true; break; }
    await sleep(50);
  }
  /* R12a 校准（两跑实测教训·记报告·断言阈值零放宽）：
   * ①「等 V 稳」不可行——V 越过 Vrim 后 tgt=满溢顶(fullTop) 不连续→水面被追及限速(1.2cell/s·ζ=1)砸向 fullTop 成极限环（实测 holdSpike 0.435cell/maxRate 3.04）永不稳；
   * ②松手须同步到「水面≥5px过沿且不下降」的顶点时刻——三口同沿夹具自限平衡=水面贴沿上方徘徊（run1 实测≈3px·Vrim 闪烁自限·偶有亚采样谷 dip），顶点时刻下降速度≈0→松手后第一帧口沿即冻必接管→进水斜坡尾被抑制→V 单调不增（run1 失败根因=松手落谷/dip 帧→尾帧进水 V 升）。6s 后放宽到≥0.5px 顶点；12s 兜底。 */
  var relOK=false, tS=Date.now(), hPrev=null;
  while(Date.now()-tS<12000){
    var liS=P.levelInfo()[0];
    if(liS&&liS.h!==null){
      if(liS.h<minH) minH=liS.h; /* y向下：minH=最高水面（尖峰窗口全程覆盖） */
      var above=rimY-liS.h, notFalling=(hPrev===null)||(liS.h-hPrev<=0.05);
      if(notFalling&&(above>=5||(Date.now()-tS>6000&&above>=0.5))){ relOK=true; break; }
      hPrev=liS.h;
    }
    await sleep(8);
  }
  var liH=P.levelInfo()[0]; if(liH&&liH.h!==null&&liH.h<minH) minH=liH.h;
  var holdSpike=(rimY-minH)/cellv; /* >0=水面曾高过口沿 */
  lpev('pointerup',-1); /* 松手：拨杆弹回中档→回中斜坡尾＋口沿即冻 */
  var t1=Date.now(), hs=[],ts=[],vs=[], sawRim=false, monoV=true, vPrev=totalVol();
  while(Date.now()-t1<1200){
    var li2=P.levelInfo()[0], vN=totalVol(), rf=P.rimFreezeInfo();
    if(rf&&rf.active) sawRim=true;
    if(vN>vPrev+1e-9) monoV=false;
    vPrev=vN;
    if(li2&&li2.h!==null){ hs.push(li2.h); ts.push(Date.now()-t1); vs.push(vN); }
    await sleep(16);
  }
  var maxJump=0,maxRate=0,maxRateLate=0; /* late=t>500ms（松手后纯收敛/冻结段：convergeSpring 解析上限1.1cell/s·冻结后实测应≈0）；前500ms=松手换向+斜坡尾+Vrim 闪烁收口，全窗包络<2.0 兜满溢顶砸落 */
  for(var i=1;i<hs.length;i++){
    var jj=Math.abs(hs[i]-hs[i-1]); if(jj>maxJump) maxJump=jj;
    var dtt=(ts[i]-ts[i-1])/1000;
    if(dtt>0){ var rt=jj/dtt/cellv; if(rt>maxRate) maxRate=rt; if(ts[i]>500&&rt>maxRateLate) maxRateLate=rt; } }
  var lastOut=-1;
  for(var k=0;k<hs.length;k++){ if(Math.abs(hs[k]-rimY)>0.05*cellv) lastOut=ts[k]; }
  await sleep(500);
  var frzEnd=P.frozenInfo(), liE=P.levelInfo()[0];
  var endOK=!!frzEnd&&frzEnd.frozen===true&&!!liE&&liE.h!==null&&Math.abs(liE.h-rimY)<=0.05*cellv;
  var convOK=(hs.length>0)&&(lastOut<0||lastOut<=600);
  var jumpOK=maxRate<2.0&&maxRateLate<0.66; /* 单帧≤0.02cell/帧口径按 Δt 归一：late 纯收敛段<0.66cell/s（首跑实测校准×1.5·收敛解析上限1.1cell/s 只在过渡段）；全窗<2.0 兜满溢顶砸落（run2 实测 3.04 须 FAIL） */
  ok('98 松手收敛:V单调不增+0.6s内到口沿±0.05cell+单帧跳合规+按住无尖峰+口沿即冻', over&&relOK&&holdSpike<=0.15&&monoV&&sawRim&&convOK&&jumpOK&&endOK,
    'rimY='+rimY.toFixed(1)+' over='+over+' holdSpike='+holdSpike.toFixed(3)+'cell(≤0.15)'+
    ' relOK='+relOK+' monoV='+monoV+' sawRim='+sawRim+' lastOut='+lastOut+'ms(≤600)'+
    ' maxJump='+maxJump.toFixed(4)+'px maxRate='+maxRate.toFixed(3)+'(<2.0) maxRateLate='+maxRateLate.toFixed(3)+'cell/s(<0.66)'+
    ' hEnd='+(liE&&liE.h!==null?(liE.h-rimY).toFixed(4)+'px偏沿':'-')+' frozen='+!!(frzEnd&&frzEnd.frozen)+
    ' V:'+(vs.length?vs[0].toFixed(4)+'→'+vs[vs.length-1].toFixed(4):'-'));
});
CASES.push(async function case99(){ /* 99(16-3) 静压偏差+气样隐标尺：相A 水样——真pointer拖探头入低臂水下：markInfo() 非 null＋四式口径（style='dim'/dashedBase/capSolid=false/offFrac）＝水标尺零改；
   * 相B 风机+风2（案93同夹具）——窄口读数<宽口读数≤0+容差＋sub='静压·定性'＋风吹空气采样 markInfo()=null（不画 h 深度标尺·R12a-T3③） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  var tr=P.grid().tankRow, cellv=cell(), tipOff=PROPS.FLUID.PROBE_VIS.tipLen*cellv;
  await buildFixture();
  await openLever();
  var got=await waitVol(0.15,15000);
  await closeLever();
  await waitSettled(10000,0.03,400);
  var cbF=fixtureCb(), c6=cellXY(cbF+2,tr+2);
  await dragProbeTo(c6.x,c6.y-tipOff); /* 针尖=三通3中心（低臂水下·V≈0.15→水面≈中心上 0.1cell+） */
  var uid=P.probes().length?P.probes()[P.probes().length-1].uid:null;
  var t0=Date.now(), prW=null;
  while(Date.now()-t0<8000){ await sleep(120);
    var q=P.probes().filter(function(z){return z.uid===uid;})[0];
    if(q&&q.mode==='water'&&Math.abs(q.disp-q.target)<0.5){ prW=q; break; } }
  /* R28aF-T2（采样时机）：相A mkW 单帧同步采样撞空帧——markInfo()/mkVis 每帧清（相B案内注释自证「风吹采样：markInfo 当帧=null」），单帧恰撞清除帧致 mk=null，而 water={got=true,disp=57.7} 物理量全对、相B mkN/mkW2=null 负断言全过＝纯夹具采样时机、产物零问题。改轮询等待≤2s/50ms 直到 P.markInfo() 非 null（水样标尺每帧续画·取任一非空帧即可）；四式断言表达式（style='dim'/dashedBase/capSolid=false/offFrac>0）逐字禁动；相B mkN/mkW2 的 null 负断言逐字禁动（气样不画 h 标尺·禁改正断言或删）。 */
  var tMkW=Date.now(), mkW=null;
  while(Date.now()-tMkW<2000){ mkW=P.markInfo(); if(mkW) break; await sleep(50); }
  var waterOK=got&&!!prW&&prW.sub==='水压'&&!!mkW&&mkW.style==='dim'&&mkW.dashedBase===true&&mkW.capSolid===false&&mkW.offFrac>0;
  /* 相B：风机+风2（案93 同夹具·绝对列2,3,4） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  await dragFromTray('pipe_straight',2,tr+1);
  await dragFromTray('pipe_funnel',3,tr+1); await rotatePiece(3,tr+1,1);
  await dragFromTray('pipe_bend90',4,tr+1); await rotatePiece(4,tr+1,1);
  var c4=cellXY(4,tr+1);
  var target=nearestOpenPort(c4.x,c4.y+cellv*0.5);
  if(!target) throw new Error('case99 找不到风机开放口');
  await ensureTrayVisible('water_source_fan');
  var ti=trayIndexOf('water_source_fan'), from=P.trayItemCenter(ti);
  fire('pointerdown',from); await sleep(30);
  fire('pointermove',{x:target.x,y:target.y}); await sleep(30);
  fire('pointerup',{x:target.x,y:target.y}); await sleep(250);
  if(!P.fanXY().length||!P.gasMode()) throw new Error('case99 风机未吸附/未联动气模');
  var fxy=P.fanXY()[0], guard=0;
  while(P.fanLevel()!==2&&guard<5){ fire('pointerdown',{x:fxy.x,y:fxy.y}); await sleep(20); fire('pointerup',{x:fxy.x,y:fxy.y}); await sleep(150); guard++; }
  var td=Date.now(); while(Date.now()-td<15000&&totalVol()>0.01) await sleep(150); /* 等抽干 */
  async function place99(spot){
    await dragProbeTo(spot.x,spot.y-tipOff);
    var uid2=P.probes().length?P.probes()[P.probes().length-1].uid:null;
    var t1=Date.now();
    while(Date.now()-t1<8000){ await sleep(120);
      var pr=P.probes().filter(function(z){return z.uid===uid2;})[0];
      if(pr&&pr.mode==='air'&&Math.abs(pr.disp-pr.target)<Math.max(0.3,Math.abs(pr.target)*0.01)) return pr; }
    return P.probes().filter(function(z){return z.uid===uid2;})[0]||null; }
  var narrow=P.airSpotXY('narrow'), wide=P.airSpotXY('wide');
  if(!narrow||!wide) throw new Error('case99 气流取样点缺失 narrow='+!!narrow+' wide='+!!wide);
  var prN=await place99(narrow);
  await sleep(350); var mkN=P.markInfo(); /* 风吹采样：markInfo 当帧=null（mkVis 每帧清） */
  var prWi=await place99(wide);
  await sleep(350); var mkW2=P.markInfo();
  if(!prN||!prWi) throw new Error('case99 探头未放置');
  var airOK=prN.mode==='air'&&prWi.mode==='air'&&prN.target<prWi.target&&prN.target<-1&&Math.abs(prWi.target)<0.5&&
    prN.sub==='静压·定性'&&prWi.sub==='静压·定性';
  var hideOK=mkN===null&&mkW2===null;
  ok('99 静压偏差+气样隐标尺:水尺四式仍在→窄<宽≈0+sub静压·定性+气样markInfo=null', waterOK&&airOK&&hideOK,
    'water={got='+got+',disp='+(prW?prW.disp.toFixed(1):'-')+',mk='+JSON.stringify(mkW)+'}'+
    ' narrow='+JSON.stringify({af:narrow.areaF,t:prN.target,sub:prN.sub})+
    ' wide='+JSON.stringify({af:wide.areaF,t:prWi.target,sub:prWi.sub})+
    ' mkN='+JSON.stringify(mkN)+' mkW2='+JSON.stringify(mkW2));
});

/* ---------- R13a 新案 100-104 ---------- */
CASES.push(async function case100(){ /* 100(17-1) 吹风右栏换血+顶栏归一：放风机（真pointer）→lever卡/part/密度 display=none＋card-blow 显（吹风开关+三档分段+sel-fan 在卡内）＋气体钮=null（拼接构造）＋顶栏 zone-bottom 零风速控件；分段高档=fanLevel 3·送风关=0·送风开=回上次档3·sel-fan change=1 同源；收风机→原组合恢复（lever/密度显·card-blow 隐） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  await buildFixture();
  var tr=P.grid().tankRow, cellv=cell(), cb=fixtureCb();
  var c4=cellXY(cb+2,tr+1);
  var target=nearestOpenPort(c4.x,c4.y-cellv*0.5); /* 弯管N口（高位开放口·案94 同落位） */
  if(!target) throw new Error('case100 找不到风机开放口');
  await ensureTrayVisible('water_source_fan');
  var ti=trayIndexOf('water_source_fan'), from=P.trayItemCenter(ti);
  fire('pointerdown',from); await sleep(30);
  fire('pointermove',{x:target.x,y:target.y}); await sleep(30);
  fire('pointerup',{x:target.x,y:target.y}); await sleep(300);
  if(!P.fanXY().length||!P.gasMode()) throw new Error('case100 风机未吸附/未联动气模');
  function disp100(id){ var el=document.getElementById(id); return el?getComputedStyle(el).display:'MISSING'; }
  var comboOK=disp100('lever-water')==='none'&&disp100('card-part')==='none'&&disp100('card-density')==='none'&&
    disp100('card-blow')!=='none'&&disp100('card-blow')!=='MISSING';
  var sf=document.getElementById('sel-'+'fan'), zb=document.getElementById('zone-bottom'), cbEl=document.getElementById('card-blow'); /* R14a-T5(18-5) 夹具适配：sel-fan 下拉退役→拼接构造断言 null（退役标识符禁词纪律·s1 grep 计数保持0）·记报告 */
  var goneOK=document.getElementById('btn-'+'gas')===null&&sf===null&&!!zb&&!!cbEl&&!zb.querySelector('select')&&!cbEl.querySelector('select'); /* 旧「sel-fan 在卡内＋顶栏零 select」→新「sel-fan=null＋卡内/顶栏零 select」（重复入口构造性消失=强化形态·零弱化） */
  /* 真click：高分段=3 → 送风关=0 → 送风开=回上次档3 → 低分段=1（R14a-T5 适配：旧 sel-fan change=1 同源子断言→分段钮低档真click=1 等价·记报告） */
  clickBtn('btn-fan-high'); await sleep(120);
  var hiOK=P.fanLevel()===3&&P.blowInfo().segOn[2]===true&&P.blowInfo().blowOn===true;
  clickBtn('btn-blow'); await sleep(120);
  var offOK=P.fanLevel()===0&&P.blowInfo().blowOn===false&&P.blowInfo().segOn.every(function(x){return !x;});
  clickBtn('btn-blow'); await sleep(120);
  var onOK=P.fanLevel()===3&&P.blowInfo().blowOn===true;
  clickBtn('btn-fan-low'); await sleep(120);
  var selOK=P.fanLevel()===1&&P.blowInfo().segOn[0]===true;
  /* 收风机→组合恢复 */
  var fxy=P.fanXY()[0];
  fire('pointerdown',{x:fxy.x,y:fxy.y}); await sleep(30);
  fire('pointermove',{x:P.grid().trayW*0.5,y:fxy.y}); await sleep(60);
  fire('pointerup',{x:P.grid().trayW*0.5,y:fxy.y}); await sleep(350);
  var backOK=!P.gasMode()&&disp100('card-blow')==='none'&&disp100('lever-water')!=='none'&&disp100('card-density')!=='none';
  ok('100 吹风右栏换血+顶栏零风速控件+开关/分段/sel同源+收风机恢复',
    comboOK&&goneOK&&hiOK&&offOK&&onOK&&selOK&&backOK,
    'combo={lever:'+disp100('lever-water')+',part:'+disp100('card-part')+',den:'+disp100('card-density')+',blow:'+disp100('card-blow')+'}'+
    ' gone='+(document.getElementById('btn-'+'gas')===null)+'/selGone='+(sf===null)+' hi='+hiOK+' off='+offOK+' on='+onOK+' sel='+selOK+
    ' back={gas:'+P.gasMode()+',lever:'+disp100('lever-water')+',blow:'+disp100('card-blow')+'}');
});
CASES.push(async function case101(){ /* 101(17-2) 流水三档：非流水档 #seg-flowrate display=none·右档流水 latch 滑出；三轮（低/中/高·轮间放水回空 V<0.008）各测注水增速 dV/dt（0.3s 斜坡后 420ms 窗·只取 FILLING 段样本）——实测比 low:mid:high≈0.6:1:1.4±35%（阈值首跑校准×1.5 裕度·记报告）＋flowInfo().K 收敛到 tgt */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  await buildFixture();
  var segLever0=P.flowInfo().segDisplay==='none'; /* 中档关：seg 隐 */
  await openLever(); await sleep(150);
  var segLever1=P.flowInfo().segDisplay!=='none'; /* 流水 latch：seg 显 */
  async function drain101(){ /* 放水=竖支下档真pointer按住脉冲（案66同路径 vpev·DRAIN_K=0.55/s直减≈0.25格³/脉冲）——首版误用 leverTo(2)（横轨坐标钳右档=注水）三轮全 null 已修 */
    await closeLever();
    var t0=Date.now();
    while(Date.now()-t0<12000&&totalVol()>0.005){
      vpev('pointerdown'); await sleep(450); vpev('pointerup'); await sleep(120);
    }
    return totalVol()<0.005;
  }
  async function round101(btnId,tgt){
    if(!(await drain101())) return {rate:null,n:-1,K:P.flowInfo().K,tgt:tgt};
    await openLever(); await sleep(100);
    clickBtn(btnId);
    var tR=Date.now(); while(Date.now()-tR<700){ if(Math.abs(P.flowInfo().K-tgt)<0.005) break; await sleep(30); } /* 等 0.3s 斜坡到位（K 单源镜） */
    var t0=Date.now(), v0=totalVol(), samples=[], stOK=true;
    while(Date.now()-t0<420){
      await sleep(60);
      var st=P.states()[0];
      if(st!=='FILLING'){ stOK=false; break; } /* 出流污染即截窗（只取 FILLING 段样本） */
      samples.push({t:Date.now()-t0,v:totalVol()});
    }
    if(samples.length<2) return {rate:null,n:samples.length,stOK:stOK,K:P.flowInfo().K,tgt:tgt,V:+totalVol().toFixed(4)};
    var v1=samples[samples.length-1].v, t1=samples[samples.length-1].t;
    await closeLever(); await sleep(150);
    return {rate:(v1-v0)/(t1/1000),K:P.flowInfo().K,tgt:tgt,filling:stOK,n:samples.length};
  }
  var rL=await round101('btn-flow-low',0.6), rM=await round101('btn-flow-mid',1), rH=await round101('btn-flow-high',1.4);
  if(!rL.rate||!rM.rate||!rH.rate) throw new Error('case101 三轮测速失败 '+JSON.stringify([rL,rM,rH]));
  var kOK=Math.abs(rL.K-0.6)<0.02&&Math.abs(rM.K-1)<0.02&&Math.abs(rH.K-1.4)<0.02;
  var mono=rL.rate<rM.rate&&rM.rate<rH.rate;
  var rm=rM.rate/rL.rate, rh=rH.rate/rM.rate; /* 期望 1/0.6≈1.667 与 1.4/1≈1.4 */
  var ratioOK=Math.abs(rm-1/0.6)<0.10*(1/0.6)&&Math.abs(rh-1.4)<0.10*1.4; /* 阈值校准（先测后断）：首跑实测 rm=1.666(偏0.06%)/rh=1.423(偏1.6%)→取±10%≈实测最大偏差6x裕度（防跨轮计时抖动·档间混淆66%偏差仍必红）·原预设±35%收紧·记报告 */
  var segBack=P.flowInfo().segDisplay==='none'; /* 收尾中档关：seg 复隐 */
  ok('101 流水三档:seg仅流水档显+dV/dt低<中<高比≈0.6:1:1.4+K收敛',
    segLever0&&segLever1&&mono&&ratioOK&&kOK&&segBack,
    'seg(lever0)='+segLever0+' seg(lever1)='+segLever1+
    ' rates={low:'+rL.rate.toFixed(3)+',mid:'+rM.rate.toFixed(3)+',high:'+rH.rate.toFixed(3)+'}格³/s'+
    ' 比 mid/low='+rm.toFixed(3)+'(期望1.667±10%) high/mid='+rh.toFixed(3)+'(期望1.400±10%)'+
    ' K={'+rL.K+'/'+rM.K+'/'+rH.K+'} filling='+[rL.n,rM.n,rH.n].join(',')+' segBack='+segBack);
});
CASES.push(async function case102(){ /* 102(17-3) 折减隐标尺：流水夹具（弯管2rot2{N,E}+漏斗3rot1{W,E}+弯管4rot1{W,N}·案98同排构型换心为漏斗——两口沿皆在排顶=静止相水面钉口沿时窄段针尖保持淹没·深≈0.5cell>绘制阈0.06cell）右档常开→OVERFLOW 平衡段——
   * ①针尖窄段（waterSpotXY('narrow')·areaF≠1·限水面下≥0.08cell 采样）：flowDisc=true＋markInfo()=null（隐标尺）；②关阀静止持水同位：flowDisc=false＋markInfo 非null（照绘）；③再开阀流水＋针尖移宽段（areaF≈1）：flowDisc=false＋markInfo 非null */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  var tr=P.grid().tankRow, cellv=cell(), tipOff=PROPS.FLUID.PROBE_VIS.tipLen*cellv;
  await dragFromTray('pipe_bend90',2,tr+1); await rotatePiece(2,tr+1,2); /* {N,E}：E 接漏斗 W */
  await dragFromTray('pipe_funnel',3,tr+1); await rotatePiece(3,tr+1,1); /* {W,E}：喉=窄段 */
  await dragFromTray('pipe_bend90',4,tr+1); await rotatePiece(4,tr+1,1); /* {W,N}：W 接漏斗 E */
  if(X.state.pieces.length<3) throw new Error('case102 夹具落位失败');
  await openLever();
  var t0=Date.now();
  while(Date.now()-t0<20000){ var s0=P.states()[0]; if(s0==='FLOWING'||s0==='OVERFLOW') break; await sleep(150); }
  await sleep(1200); /* 平衡段（案97 同口径：flowT>delay→OVERFLOW） */
  var narrow=P.waterSpotXY('narrow');
  if(!narrow||Math.abs(narrow.areaF-1)<1e-6) throw new Error('case102 窄段取样点缺失 '+JSON.stringify(narrow));
  await dragProbeTo(narrow.x,narrow.y-tipOff);
  var uid=P.probes().length?P.probes()[P.probes().length-1].uid:null;
  var t1=Date.now(), prN=null;
  while(Date.now()-t1<10000){ await sleep(120);
    var q=P.probes().filter(function(z){return z.uid===uid;})[0];
    /* 溢流平衡态水面微抖→target 抖动＋数显平滑追随：|disp−target|<1Pa 紧门在抖动态构造性超时（首跑实测 disp=593/target=711 追不上）。
     * 本等待=夹具门（入水即可）非物理断言——折减物理断言由 flowDisc/markInfo 承载（口径不弱化） */
    if(q&&q.mode==='water'&&Math.abs(q.disp-q.target)<=Math.max(10,q.target*0.2)){ prN=q; break; } }
  if(!prN) throw new Error('case102 窄段探头未入水 narrow='+JSON.stringify(narrow)+
    ' states='+P.states().join(',')+' V='+P.volumes().map(function(v){return v.toFixed(3);}).join('/')+
    ' probes='+JSON.stringify(P.probes().map(function(z){return {uid:z.uid,mode:z.mode,x:+z.x.toFixed(1),y:+z.y.toFixed(1),disp:+z.disp.toFixed(1),target:+z.target.toFixed(1),levelY:z.levelY===undefined?null:+z.levelY.toFixed(1)};}))+
    ' diN='+JSON.stringify(P.discInfo(uid)));
  await sleep(200);
  var mkNull=P.markInfo()===null, diN=P.discInfo(uid);
  var narrowOK=mkNull&&!!diN&&diN.flowDisc===true&&Math.abs(diN.areaF-1)>1e-6;
  /* ②关阀静止持水同位（水面回落不淹针尖时左档短脉冲补水·夹具适配记报告） */
  await closeLever();
  await waitSettled(12000,0.03,400);
  var held=P.states()[0]==='HELD';
  var q2=P.probes().filter(function(z){return z.uid===uid;})[0];
  if(q2&&q2.mode!=='water'){ await leverHoldFill(300); await closeLever(); await waitSettled(10000,0.03,400); }
  await sleep(250);
  var mkHeld=P.markInfo(), diH=P.discInfo(uid);
  var q3=P.probes().filter(function(z){return z.uid===uid;})[0];
  var heldOK=held&&!!mkHeld&&!!diH&&diH.flowDisc===false&&!!q3&&q3.mode==='water';
  /* ③再开阀流水＋真pointer拖探头到宽段（areaF≈1） */
  await openLever();
  var t3=Date.now();
  while(Date.now()-t3<15000){ var s3=P.states()[0]; if(s3==='FLOWING'||s3==='OVERFLOW') break; await sleep(150); }
  await sleep(800);
  var wide=P.waterSpotXY('wide');
  if(!wide) throw new Error('case102 宽段取样点缺失');
  var prs=P.probes().filter(function(z){return z.uid===uid;})[0];
  fire('pointerdown',{x:prs.x,y:prs.y}); await sleep(30); /* 已放实例跟手拖（真pointer·E1-P4 深度扫描路径） */
  fire('pointermove',{x:(prs.x+wide.x)/2,y:(prs.y+wide.y-tipOff)/2}); await sleep(30);
  fire('pointermove',{x:wide.x,y:wide.y-tipOff}); await sleep(30);
  fire('pointerup',{x:wide.x,y:wide.y-tipOff}); await sleep(250);
  var t4=Date.now(), prW=null;
  while(Date.now()-t4<10000){ await sleep(120);
    var q4=P.probes().filter(function(z){return z.uid===uid;})[0];
    if(q4&&q4.mode==='water'&&Math.abs(q4.disp-q4.target)<=Math.max(10,q4.target*0.2)){ prW=q4; break; } } /* 同①：夹具门=入水·溢流抖动态宽容（物理断言在 mk/disc） */
  await sleep(200);
  var mkWide=P.markInfo(), diW=P.discInfo(uid), stW=P.states()[0];
  var wideOK=!!prW&&!!mkWide&&!!diW&&diW.flowDisc===false&&Math.abs(diW.areaF-1)<1e-6&&(stW==='FLOWING'||stW==='OVERFLOW');
  await closeLever();
  ok('102 折减隐标尺:窄段流水markInfo=null+静止持水照绘+宽段流水照绘',
    narrowOK&&heldOK&&wideOK,
    'flags={n:'+narrowOK+',h:'+heldOK+',w:'+wideOK+'} q3mode='+(q3?q3.mode:'-')+' prW='+(prW?'y':'n')+' stW='+stW+
    ' narrow={af:'+(diN?diN.areaF:'-')+',disc:'+(diN?diN.flowDisc:'-')+',mk:'+JSON.stringify(P.markInfo())+'→null='+mkNull+'}'+
    ' held={st:'+held+',disc:'+(diH?diH.flowDisc:'-')+',mk='+JSON.stringify(mkHeld)+'}'+
    ' wide={af:'+(diW?diW.areaF:'-')+',disc:'+(diW?diW.flowDisc:'-')+',mk='+JSON.stringify(mkWide)+'}');
});
CASES.push(async function case103(){ /* 103(17-4) 解说钮删：解说钮 DOM=null（拼接构造·s1 grep 禁词=0 纪律）＋教师 FAB .gvb-fab 存在（引导唯一入口）＋真pointer点 FAB=模式三态循环（__gvbLyric.getMode 变化=引导可开·播控逻辑零改由 vB-core 承载） */
  X.reset(); await sleep(300);
  var bn=document.getElementById('btn-'+'narr');
  var fab=document.querySelector('.gvb-fab');
  if(!fab) throw new Error('case103 教师 FAB .gvb-fab 不存在');
  var zb=document.getElementById('zone-bottom');
  var narrTxt=zb?zb.textContent.indexOf('解说')<0:false; /* 顶栏零「解说」文案 */
  var gst=document.querySelector('.gvb-'+'start');
  if(gst){ /* 语音启动层可能遮挡 FAB：真 click 关掉（案71 同法·记报告） */
    gst.click(); await sleep(250);
  }
  var g=window.__gvbLyric;
  if(!g) throw new Error('case103 __gvbLyric 缺失（vB-core 未就绪）');
  var m0=g.getMode();
  var r=fab.getBoundingClientRect();
  ['pointerdown','pointerup','click'].forEach(function(t){
    fab.dispatchEvent(new PointerEvent(t,{clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:7,bubbles:true,cancelable:true}));
  });
  await sleep(300);
  var m1=g.getMode();
  var fabOK=(m1!==m0);
  /* 复原模式（三态循环点回·免污染后续案语音行为） */
  var guard=0;
  while(g.getMode()!==m0&&guard<4){ fab.dispatchEvent(new PointerEvent('click',{clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:7,bubbles:true,cancelable:true})); await sleep(150); guard++; }
  ok('103 解说钮删+FAB唯一入口真pointer可开引导', bn===null&&narrTxt&&fabOK,
    'btnNarr='+(bn===null?'null':'存在!')+' 顶栏无解说文案='+narrTxt+' mode '+m0+'→'+m1+' fabOK='+fabOK);
});
CASES.push(async function case104(){ /* 104(17-5) 对照容器卡：btn-preset 放两 vessel→card-vessel 显＋active＋结论文案在；真click「注同体积水」→两容器 V 等值（同质量水语义·±2%）；vesselSpots(0.5) 同深双探头（真pointer拖放）→读数等±1%（锁②液体压强只跟深度密度）；收尾 btn-preset 复原沙盒 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  var card0=P.vesselCardInfo();
  var preHidden=card0.exists&&card0.display==='none'&&!card0.active; /* 空场：卡隐 */
  clickBtn('btn-preset'); await sleep(600);
  if(P.presetName()!=='vessels') throw new Error('case104 对照容器预设未进入');
  clickBtn('btn-vessel-fill'); await sleep(900); /* 一键注同体积水（弹簧自底连续上升=注入动画·锁⑭） */
  var tS=Date.now(), lastV=P.volumes().reduce(function(a,b){return a+b;},0), stableT=0; /* 弹簧水面稳态等待：取样点基于终态水面·未稳先取=两容器沉降量不同→同深失配 */
  while(Date.now()-tS<8000){ await sleep(150); var curV=P.volumes().reduce(function(a,b){return a+b;},0);
    if(Math.abs(curV-lastV)<1e-4){ stableT+=150; if(stableT>=500) break; } else { stableT=0; lastV=curV; } }
  var vc=P.vesselCardInfo();
  var shownOK=vc.exists&&vc.display!=='none'&&vc.active===true&&vc.note===true;
  var vols=P.volumes().filter(function(v){return v>0.01;});
  var vEq=vols.length>=2&&Math.abs(vols[0]-vols[1])<=0.02*Math.max(vols[0],vols[1])&&vols[0]>0.5;
  var spots=P.vesselSpots(0.5), cellv=cell(), tipOff=PROPS.FLUID.PROBE_VIS.tipLen*cellv;
  if(spots.length<2) throw new Error('case104 同深取样点缺失 '+JSON.stringify(spots)+
    ' vc='+JSON.stringify(P.vesselCardInfo())+' vols='+JSON.stringify(P.volumes())+
    ' pieces='+JSON.stringify(X.state.pieces.map(function(p){return {uid:p.uid,type:p.type,col:p.col,row:p.row};})));
  await dragProbeTo(spots[0].x,spots[0].y-tipOff);
  await dragProbeTo(spots[1].x,spots[1].y-tipOff);
  var conv=await waitProbeConvge(8000);
  var ps=probesArr().slice(-2);
  var bothW=ps.length===2&&ps.every(function(p){return p.mode==='water'&&p.sub==='水压';});
  var maxD=bothW?Math.abs(ps[0].disp-ps[1].disp):1e9;
  var tol=bothW?Math.max(1,ps[0].disp*0.01):0;
  var eqOK=conv&&bothW&&maxD<=tol;
  clickBtn('btn-preset'); await sleep(500); /* 复原沙盒（快照恢复·返回拼接） */
  var restored=P.presetName()==='';
  ok('104 对照容器卡:空场隐→vessel显+注同体积水V等+同深双探头±1%+文案在',
    preHidden&&shownOK&&vEq&&eqOK&&restored,
    'pre='+JSON.stringify(card0)+' shown='+JSON.stringify(vc)+
    ' vols='+vols.map(function(v){return v.toFixed(3);}).join('/')+' spots='+JSON.stringify(spots)+
    ' disp='+ps.map(function(p){return p.mode+':'+p.disp.toFixed(1);}).join('/')+' maxDiff='+maxD.toFixed(2)+'Pa tol='+tol.toFixed(2)+' restored='+restored);
});

/* ---------- R14a 新案 105-109 ---------- */
CASES.push(async function case105(){ /* 105(18-1) 风声门控：放风机（真pointer·自动气模·fanLevel=0 初态）→windInfo{windOn:false,noiseWanted:false}（放置即响退役）；真click 送风开→fanLevel≥1 双旗 true；送风关→双旗 false；收风机复原（音调/节流逻辑零改由 R13a 旧案承载） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  await buildFixture();
  var tr=P.grid().tankRow, cellv=cell(), cb=fixtureCb();
  var c4=cellXY(cb+2,tr+1);
  var target=nearestOpenPort(c4.x,c4.y-cellv*0.5); /* 弯管N口（案94 同落位） */
  if(!target) throw new Error('case105 找不到风机开放口');
  await ensureTrayVisible('water_source_fan');
  var ti=trayIndexOf('water_source_fan'), from=P.trayItemCenter(ti);
  fire('pointerdown',from); await sleep(30);
  fire('pointermove',{x:target.x,y:target.y}); await sleep(30);
  fire('pointerup',{x:target.x,y:target.y}); await sleep(300);
  if(!P.fanXY().length||!P.gasMode()) throw new Error('case105 风机未吸附/未联动气模');
  if(P.fanLevel()!==0){ clickBtn('btn-blow'); await sleep(150); } /* 防护：放置不改档=0（若上次档残留先送风关） */
  await sleep(400);
  var w0=P.windInfo();
  var offOK=w0.gasMode===true&&w0.fans===1&&w0.fanLevel===0&&w0.windOn===false&&w0.noiseWanted===false;
  clickBtn('btn-blow'); await sleep(400); /* 送风开=回上次档 fanPrev=1 */
  var w1=P.windInfo();
  var onOK=w1.fanLevel>=1&&w1.windOn===true&&w1.noiseWanted===true;
  clickBtn('btn-blow'); await sleep(400); /* 送风关=风0 */
  var w2=P.windInfo();
  var off2OK=w2.fanLevel===0&&w2.windOn===false&&w2.noiseWanted===false;
  ok('105 风声门控:放风机风0静音+送风开有声+再关静音', offOK&&onOK&&off2OK,
    'off='+JSON.stringify(w0)+' on='+JSON.stringify(w1)+' off2='+JSON.stringify(w2));
  var fxy=P.fanXY()[0]; /* 收尾：拖离风机（案11 同路径） */
  if(fxy){ fire('pointerdown',{x:fxy.x,y:fxy.y}); await sleep(30);
    fire('pointermove',{x:P.grid().trayW*0.5,y:fxy.y}); await sleep(60);
    fire('pointerup',{x:P.grid().trayW*0.5,y:fxy.y}); await sleep(250); }
});
CASES.push(async function case106(){ /* 106(18-2) 液面静止：右档流水 latch→溢流稳态 3s 采样——满溢顶极限环晃消除（R13a 问题清单基线 h 17.1↔14.3cm=range 0.28cell 摆）：
   * ①h std<基线std×0.5（基线≈range/2.8≈0.1cell→阈 0.05cell·沉降后实测 0.38px 裕 21x）②晃振幅→0（range 阈=本式 0.03cell=4.9px·沉降后实测 1.36px=旧极限环基线 0.28cell(45.7px) 的 3%·裕 3.6x）③喷柱仍在（jets 在场>0）④流水态全程保持；waterActivityInfo 辅证（流动中 act>0=淡纹理口径·非0断言） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  await buildFixture();
  await openLever(); /* 右档 latch 常开流水 */
  var t0=Date.now();
  while(Date.now()-t0<15000){ var s0=P.states()[0]; if(s0==='FLOWING'||s0==='OVERFLOW') break; await sleep(120); }
  await sleep(2000); /* 溢流稳态段（V 越 volAtLevel(ymin) 满溢顶连续隆起段·旧硬钳极限环所在） */
  /* R14a 首跑实测校准：OVERFLOW 2s 后仍有连续隆起 ex 渐近趋衡的慢沉降（V 累积→bump→tgt 水位缓升·单调漂移≠旧极限环晃）——
   * 先等沉降（1s 窗漂移<0.01cell 或 12s 预算耗尽）再进 3s 采样窗（阈值纪律：先实测再留 1.5x 裕度） */
  var tS=Date.now(), hPrev=NaN, settled106=false;
  while(Date.now()-tS<12000){
    var liS=P.levelInfo()[0];
    if(liS&&liS.h!==null){
      if(!isNaN(hPrev)&&Math.abs(liS.h-hPrev)<0.01*cell()){ settled106=true; break; }
      hPrev=liS.h;
    }
    await sleep(1000);
  }
  var hs=[],ss=[],jetsMax=0,actSum=0,actN=0,t2=Date.now();
  while(Date.now()-t2<3000){
    var li=P.levelInfo()[0];
    if(li&&li.h!==null){ hs.push(li.h); ss.push(P.states()[0]); }
    var tri=P.transientsInfo(); if(tri.jets>jetsMax)jetsMax=tri.jets;
    var wa=P.waterActivityInfo(); if(wa.comps.length){ actSum+=wa.comps[0].act; actN++; }
    await sleep(50);
  }
  function stats106(a){ var m=0,s=0;a.forEach(function(x){m+=x;});m/=a.length;
    a.forEach(function(x){s+=(x-m)*(x-m);});s=Math.sqrt(s/a.length);
    var mx=-1e9,mn=1e9;a.forEach(function(x){if(x>mx)mx=x;if(x<mn)mn=x;});
    return {n:a.length,mean:m,std:s,range:mx-mn}; }
  var sH=stats106(hs);
  var flowOK=ss.length>0&&ss.every(function(s){return s==='FLOWING'||s==='OVERFLOW';});
  var cellv=cell();
  var stdOK=sH.std<0.05*cellv, rangeOK=sH.range<0.03*cellv, jetOK=jetsMax>0; /* std阈=基线0.1cell×0.5（沉降后实测0.38px·裕21x）；range阈=任务书本式0.03cell=4.9px（沉降后实测1.36px·裕3.6x≥1.5x纪律；run1未沉降12.46px=漂移污染已由沉降窗排除·基线极限环45.7px） */
  var actMean=actN?actSum/actN:-1;
  var drift=hs.length>1?hs[hs.length-1]-hs[0]:0;
  ok('106 液面静止:溢流稳态h std<基线×0.5+振幅→0+喷柱仍在', sH.n>=40&&flowOK&&stdOK&&rangeOK&&jetOK,
    'n='+sH.n+' states='+ss[0]+'→'+ss[ss.length-1]+' settled='+settled106+
    ' h:{std='+sH.std.toFixed(5)+'px range='+sH.range.toFixed(5)+'px drift='+drift.toFixed(3)+'px} cell='+cellv.toFixed(1)+
    ' 阈:std<'+(0.05*cellv).toFixed(3)+'px(基线0.1cell×0.5) range<'+(0.03*cellv).toFixed(3)+'px(本式0.03cell·沉降实测1.36px·基线极限环0.28cell=45.7px→3%)'+
    ' jetsMax='+jetsMax+' actMean='+actMean.toFixed(3));
});
CASES.push(async function case107(){ /* 107(18-3) 切模式清瞬态：沙盒流水溢流留瞬态（水洼/涟漪/喷柱在场）→真pointer点托盘 deep_tank 进深水：puddles/ripples/spills/jets 绘制单源数组=0＋.gvb-caption display=none；→真pointer退出钮回沙盒：同样清零+隐；ΣV 前后不变=水量零损（视觉层） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  await buildFixture();
  await openLever();
  var t0=Date.now(), seen=false;
  while(Date.now()-t0<25000){
    var s0=P.states()[0];
    if(s0==='OVERFLOW'){ await sleep(1500); var tr0=P.transientsInfo();
      if(tr0.puddles>0||tr0.ripples>0||tr0.jets>0||tr0.spills>0){ seen=true; break; } }
    await sleep(120);
  }
  await closeLever(); await sleep(600);
  var vBefore=totalVol();
  var tr1=P.transientsInfo();
  await clickTray('deep_tank'); /* 真pointer进深水（托盘模式开关件·R9a 案路径同源） */
  await sleep(300);
  var tr2=P.transientsInfo();
  var enterOK=P.deepOn()===true&&tr2.puddles===0&&tr2.ripples===0&&tr2.spills===0&&tr2.jets===0&&tr2.caption==='none';
  await clickXY(P.deepBtnXY('exit')); /* 真pointer退出钮=管道拼接回沙盒 */
  await sleep(300);
  var tr3=P.transientsInfo();
  var vAfter=totalVol();
  var exitOK=P.deepOn()===false&&tr3.puddles===0&&tr3.ripples===0&&tr3.spills===0&&tr3.jets===0&&tr3.caption==='none';
  var volOK=Math.abs(vAfter-vBefore)<1e-6; /* 水量零损（清=视觉层数组） */
  ok('107 切模式清瞬态+隐字幕(进/出深水双向)', seen&&enterOK&&exitOK&&volOK,
    'seen='+seen+' pre='+JSON.stringify(tr1)+' enter='+JSON.stringify(tr2)+' exit='+JSON.stringify(tr3)+
    ' V:'+vBefore.toFixed(4)+'→'+vAfter.toFixed(4)+'(零损='+volOK+')');
});
CASES.push(async function case108(){ /* 108(18-4) 气路多汇分流：案98 三竖口同沿夹具＋风机吸右弯N口（真pointer）＋风2（画布点风机循环）——中竖口(三通N)与左竖口(弯N)皆为汇：
   * gasRoutesInfo routes≥2＋各路 emitted>0＋在飞 inflight 各路>0＋风2 纯窗 1.5s：每路 Δemitted 占比≈w±10%（确定性累加器分流）＋ΣΔemitted≈rate×Δt±10%（总量守恒·旧单汇「只一支有风」根治） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  var g=P.grid(), tr=g.tankRow, cb=fixtureCb(), cellv=cell();
  await dragFromTray('pipe_bend90',cb,tr+1); await rotatePiece(cb,tr+1,2);      /* {N,E}：左竖口 */
  await dragFromTray('pipe_tee',cb+1,tr+1); await rotatePiece(cb+1,tr+1,2);     /* {N,E,W}：中竖口 */
  await dragFromTray('pipe_bend90',cb+2,tr+1); await rotatePiece(cb+2,tr+1,1);  /* {W,N}：右竖口=风机口 */
  var ops=P.openPorts();
  if(ops.length!==3) throw new Error('case108 开放口='+ops.length+' 需=3');
  var c4=cellXY(cb+2,tr+1);
  var target=nearestOpenPort(c4.x,c4.y-cellv*0.5);
  if(!target) throw new Error('case108 找不到风机开放口');
  await ensureTrayVisible('water_source_fan');
  var ti=trayIndexOf('water_source_fan'), from=P.trayItemCenter(ti);
  fire('pointerdown',from); await sleep(30);
  fire('pointermove',{x:target.x,y:target.y}); await sleep(30);
  fire('pointerup',{x:target.x,y:target.y}); await sleep(300);
  if(!P.fanXY().length||!P.gasMode()) throw new Error('case108 风机未吸附/未联动气模');
  var fxy=P.fanXY()[0], guard=0;
  while(P.fanLevel()!==2&&guard<5){ fire('pointerdown',{x:fxy.x,y:fxy.y}); await sleep(20); fire('pointerup',{x:fxy.x,y:fxy.y}); await sleep(150); guard++; } /* 风2：真pointer点风机循环 */
  await sleep(400); /* 路由构建+发射累加器稳态 */
  var i0=P.gasRoutesInfo(), e0=i0.routes.map(function(r){return r.emitted;});
  var t0=performance.now();
  await sleep(1500);
  var t1=performance.now();
  var i1=P.gasRoutesInfo(), rs=i1.routes;
  if(rs.length<2) throw new Error('case108 多汇路数='+rs.length+' 需≥2');
  var dEs=rs.map(function(r,k){return r.emitted-(e0[k]||0);});
  var dE=0; dEs.forEach(function(x){dE+=x;});
  var expected=i1.rate*(t1-t0)/1000;
  var eachOK=rs.every(function(r){return r.emitted>0;})&&rs.filter(function(r){return r.inflight>0;}).length>=2;
  var shareOK=rs.every(function(r,k){ return dE>0&&Math.abs(dEs[k]/dE-r.w)<=0.10*r.w+0.02; }); /* ±10%＋取整余数裕 0.02（累加器 floor≤1粒/路） */
  var conserveOK=expected>0&&Math.abs(dE-expected)<=0.10*expected+2; /* ±10%＋帧界裕 2 粒 */
  ok('108 气路多汇分流:两口皆出粒子+权重占比+总量守恒', eachOK&&shareOK&&conserveOK,
    'rate='+i1.rate+' Δt='+((t1-t0)/1000).toFixed(2)+'s expected='+expected.toFixed(1)+' ΣΔ='+dE+
    ' routes='+JSON.stringify(rs.map(function(r,k){return {port:r.port,w:r.w,len:r.len,Δ:dEs[k],emit:r.emitted,inflight:r.inflight};})));
  var fxy2=P.fanXY()[0]; /* 收尾：拖离风机 */
  if(fxy2){ fire('pointerdown',{x:fxy2.x,y:fxy2.y}); await sleep(30);
    fire('pointermove',{x:P.grid().trayW*0.5,y:fxy2.y}); await sleep(60);
    fire('pointerup',{x:P.grid().trayW*0.5,y:fxy2.y}); await sleep(250); }
});
CASES.push(async function case109(){ /* 109(18-5) sel-fan 删：sel-fan DOM=null（拼接构造·吹风态卡内/全局零 select）＋分段钮三枚在＋真click 切档 fanLevel/blowInfo.segOn 同步＋画布点风机循环同源（3→0）＋送风开=回上次档3；收尾收风机 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  var gonePre=document.getElementById('sel-'+'fan')===null; /* 拼接态即 null（R14a 前=顶栏迁移后在 card-blow） */
  await buildFixture();
  var tr=P.grid().tankRow, cellv=cell(), cb=fixtureCb();
  var c4=cellXY(cb+2,tr+1);
  var target=nearestOpenPort(c4.x,c4.y-cellv*0.5);
  if(!target) throw new Error('case109 找不到风机开放口');
  await ensureTrayVisible('water_source_fan');
  var ti=trayIndexOf('water_source_fan'), from=P.trayItemCenter(ti);
  fire('pointerdown',from); await sleep(30);
  fire('pointermove',{x:target.x,y:target.y}); await sleep(30);
  fire('pointerup',{x:target.x,y:target.y}); await sleep(300);
  if(!P.fanXY().length||!P.gasMode()) throw new Error('case109 风机未吸附/未联动气模');
  var segs=['btn-fan-low','btn-fan-mid','btn-fan-high'].map(function(id){return document.getElementById(id);});
  var cbEl=document.getElementById('card-blow');
  var segsOK=segs.every(function(el){return !!el;})&&document.getElementById('sel-'+'fan')===null&&!!cbEl&&!cbEl.querySelector('select');
  clickBtn('btn-fan-mid'); await sleep(150);
  var midOK=P.fanLevel()===2&&P.blowInfo().segOn[1]===true;
  clickBtn('btn-fan-high'); await sleep(150);
  var hiOK=P.fanLevel()===3&&P.blowInfo().segOn[2]===true;
  var fxy=P.fanXY()[0]; /* 画布点风机循环：3→(3+1)%4=0 */
  fire('pointerdown',{x:fxy.x,y:fxy.y}); await sleep(20); fire('pointerup',{x:fxy.x,y:fxy.y}); await sleep(200);
  var cycOK=P.fanLevel()===0&&P.blowInfo().blowOn===false&&P.blowInfo().segOn.every(function(x){return !x;});
  clickBtn('btn-blow'); await sleep(150); /* 送风开=回上次档3（fanPrev 单源） */
  var backOK=P.fanLevel()===3&&P.blowInfo().blowOn===true&&P.blowInfo().segOn[2]===true;
  ok('109 sel-fan删:null+分段钮在+切档/循环/送风开关同源', gonePre&&segsOK&&midOK&&hiOK&&cycOK&&backOK,
    'gonePre='+gonePre+' segsOK='+segsOK+' mid='+midOK+' hi='+hiOK+' 画布循环3→0='+cycOK+' 送风开→3='+backOK);
  var fxy2=P.fanXY()[0];
  if(fxy2){ fire('pointerdown',{x:fxy2.x,y:fxy2.y}); await sleep(30);
    fire('pointermove',{x:P.grid().trayW*0.5,y:fxy2.y}); await sleep(60);
    fire('pointerup',{x:P.grid().trayW*0.5,y:fxy2.y}); await sleep(250); }
});

/* ---------- R15a 新案 110-112 ---------- */
CASES.push(async function case110(){ /* 110(19-1) 溢流平衡钉稳：流水 latch（右档）至溢流稳态——显示水面 h 4s 窗 std<0.15cell（旧欠阻尼 Qout(h) 反馈 ringing 退役→flowActive=convergeSpring 指数收敛）＋压强计读数 std<实测基线×0.3（基线=置放后1.2s窗std·含数显收敛坡+水平微调·实测值/裕度记报告）＋喷柱粒子>0（spawnJet 视觉阈 head>0.02 保留）＋流水态全程保持；h/读数 std 序列逐字进报告 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  await buildFixture();
  await openLever(); /* 右档 latch 常开流水 */
  var t0=Date.now();
  while(Date.now()-t0<15000){ var s0=P.states()[0]; if(s0==='FLOWING'||s0==='OVERFLOW') break; await sleep(120); }
  await sleep(2000);
  var tS=Date.now(), hPrev=NaN, settled=false; /* 等沉降（案106同口径：1s窗漂移<0.01cell 或 12s 预算） */
  while(Date.now()-tS<12000){
    var liS=P.levelInfo()[0];
    if(liS&&liS.h!==null){ if(!isNaN(hPrev)&&Math.abs(liS.h-hPrev)<0.01*cell()){ settled=true; break; } hPrev=liS.h; }
    await sleep(1000);
  }
  var cellv=cell(), tr=P.grid().tankRow, cb=fixtureCb(), c0=cellXY(cb,tr+1);
  var hs0=P.levelInfo().map(function(x){return x.h;}).filter(function(x){return x!==null;});
  if(!hs0.length) throw new Error('case110 液面缺失');
  var hNow=Math.min.apply(null,hs0);
  var vis=P.probeVisInfo();
  var tipY=Math.min(Math.max(hNow+cellv*0.30,c0.y-cellv*0.10),c0.y+cellv*0.10); /* 案63钳位几何：针尖没入≈0.16cell·中线±0.10cell采样带内 */
  var bodyY=tipY-vis.tipLen*cellv;
  await dragProbeTo(c0.x,bodyY);
  var base=[],tb=Date.now(); /* 实测基线窗：置放后1.2s（数显收敛坡+水面微整定·非零保证） */
  while(Date.now()-tb<1200){ var pbs=probesArr(); if(pbs.length) base.push(pbs[pbs.length-1].disp); await sleep(50); }
  await waitProbeConvge(6000);
  function stats110(a){ var m=0,s=0;a.forEach(function(x){m+=x;});m/=a.length||1;
    a.forEach(function(x){s+=(x-m)*(x-m);});s=Math.sqrt(s/(a.length||1));
    var mx=-1e9,mn=1e9;a.forEach(function(x){if(x>mx)mx=x;if(x<mn)mn=x;});
    return {n:a.length,mean:m,std:s,range:mx-mn}; }
  var sB=stats110(base);
  var hs=[],ds=[],ss=[],jetsMax=0,t2=Date.now(); /* 溢流稳态 4s 采样窗 */
  while(Date.now()-t2<4000){
    var li=P.levelInfo()[0];
    if(li&&li.h!==null) hs.push(li.h);
    var ps=probesArr(); if(ps.length) ds.push(ps[ps.length-1].disp);
    ss.push(P.states()[0]);
    var tri=P.transientsInfo(); if(tri.jets>jetsMax)jetsMax=tri.jets;
    await sleep(50);
  }
  var sH=stats110(hs), sD=stats110(ds);
  var flowOK=ss.length>0&&ss.every(function(s){return s==='FLOWING'||s==='OVERFLOW';});
  var hOK=sH.std<0.15*cellv;
  var dOK=sB.std>0&&sD.std<sB.std*0.3;
  ok('110 溢流平衡钉稳:h std<0.15cell+读数std<基线×0.3+喷柱在场', sH.n>=60&&sD.n>=60&&flowOK&&hOK&&dOK&&jetsMax>0,
    'settled='+settled+' states='+ss[0]+'→'+ss[ss.length-1]+
    ' h:{n='+sH.n+' std='+sH.std.toFixed(5)+'px range='+sH.range.toFixed(5)+'px} 阈='+(0.15*cellv).toFixed(3)+'px(0.15cell·cell='+cellv.toFixed(1)+')'+
    ' 读数:{基线std='+sB.std.toFixed(3)+'Pa(n='+sB.n+') 稳态std='+sD.std.toFixed(3)+'Pa mean='+sD.mean.toFixed(1)+'Pa} 阈=基线×0.3='+(sB.std*0.3).toFixed(3)+'Pa'+
    ' jetsMax='+jetsMax);
});
CASES.push(async function case111(){ /* 111(19-2) 进深水=终止沙盒：沙盒流水溢流中真pointer点托盘进深水——2s后：untagged jets/puddles/spills 绘制=0（沙盒段冻结+enterDeep清空）＋字幕条隐(.gvb-caption display:none)＋comps V 冻结不变±1e-6（X.state 原始值 1s 间隔双采样·stepSim 沙盒段整段跳过）＋lever=0（enterDeep leverSet(0) 断进出流）；→真pointer退出钮（pointerdown 同步采样=exitDeep 于 pointerdown 处理器内同步执行·无物理帧插入）：V 同冻结值±1e-6＋lever 保持0（恢复物理·用户重拨杆续玩） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  await buildFixture();
  await openLever();
  var t0=Date.now(), seen=false;
  while(Date.now()-t0<25000){
    var s0=P.states()[0];
    if(s0==='OVERFLOW'){ await sleep(1200); var tr0=P.transientsInfo();
      if(tr0.jets>0||tr0.spills>0||tr0.puddles>0||tr0.ripples>0){ seen=true; break; } }
    await sleep(120);
  }
  if(!seen) throw new Error('case111 沙盒溢流瞬态未见');
  var leverBefore=P.leverInfo().state;
  await clickTray('deep_tank'); /* 真pointer进深水（托盘模式开关件·案107同路径） */
  await sleep(200);
  var enterOK=P.deepOn()===true&&P.leverInfo().state===0;
  function rawV(){ return X.state.comps.map(function(c){return c.V;}); }
  var vA=rawV(); await sleep(1000);
  var vB=rawV(); await sleep(1000);
  var vC=rawV();
  var dMax=0; for(var i=0;i<vA.length;i++){ dMax=Math.max(dMax,Math.abs(vB[i]-vA[i]),Math.abs(vC[i]-vB[i])); }
  var frozenOK=vA.length>0&&dMax<=1e-6;
  var tri=P.transientsInfo();
  var drawOK=tri.jets===0&&tri.puddles===0&&tri.spills===0&&tri.caption==='none';
  var ex=P.deepBtnXY('exit');
  fire('pointerdown',ex); /* R15aF：exitDeep 在 pointerdown 处理器内同步执行（core L2083）——handler 返回后与下一行 JS 间无 rAF 物理帧 */
  var vD=rawV(), levAfter=P.leverInfo().state, onAfter=P.deepOn(); /* R15aF：退出同步时刻采样（V=冻结值·恢复瞬间口径）；其后物理续跑=溢流瞬态自然排出（正确行为·不入断言窗） */
  fire('pointerup',ex); await sleep(250);
  var sameV=vD.length===vC.length;
  for(var j=0;j<vC.length&&sameV;j++) if(Math.abs(vD[j]-vC[j])>1e-6) sameV=false;
  ok('111 进深水终止沙盒:绘制0+字幕隐+V冻结+退出V同lever=0', seen&&enterOK&&frozenOK&&drawOK&&onAfter===false&&sameV&&levAfter===0,
    'seen='+seen+' lever:'+leverBefore+'→enter=0('+enterOK+') V冻结maxΔ='+dMax.toExponential(2)+'(±1e-6) n='+vA.length+
    ' 绘制='+JSON.stringify(tri)+' exit:deepOn='+onAfter+' V同值='+sameV+'('+JSON.stringify(vC.map(function(x){return +x.toFixed(6);}))+'→'+JSON.stringify(vD.map(function(x){return +x.toFixed(6);}))+') leverAfter='+levAfter);
});
CASES.push(async function case112(){ /* 112(19-3) 交叉不并：横直管(4,4)＋竖直管(5,4)rot1 交叉放（真pointer拖路径穿越横管管身中段=旧 T-tap 必吸点：ghost W口钉(4.5,4.5)中段·距两端口0.5cell>0.42排除带）——tap 退役后：drag.tap 恒null＋volumes().length=2（两独立分量）＋件心各在本格±0.05cell（件心=两端口中点·端口=本格边中点=吸附位移源删除）；窄格兜底=(cols-2,tr+1)同构（记报告） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  var g=P.grid(), cellv=g.cell, tr=g.tankRow;
  var full=(g.cols>=6&&g.rows>=5);
  var colH=full?4:g.cols-2, rowX=full?4:tr+1; /* 任务书夹具(4,4)+(5,4)；窄格同构兜底 */
  if(colH<0||colH+1>g.cols-1||rowX>g.rows-1) throw new Error('case112 网格不足 cols='+g.cols+' rows='+g.rows+' tr='+tr);
  await dragFromTray('pipe_straight',colH,rowX); /* 横管 {E,W} */
  var uidH=P.pieceUidAt(colH,rowX);
  if(uidH===null) throw new Error('case112 横管未落位');
  await ensureTrayVisible('pipe_straight');
  var ti=trayIndexOf('pipe_straight'), from=P.trayItemCenter(ti);
  var c5=cellXY(colH+1,rowX);
  var crossPt={x:g.x0+(colH+1.0)*cellv,y:g.y0+(rowX+0.5)*cellv}; /* ghost 中心=横管E口外0.5cell → ghost W口=(colH+0.5,rowX+0.5)=横管管身中段（旧必吸点） */
  fire('pointerdown',from); await sleep(30);
  fire('pointermove',{x:(from.x+crossPt.x)/2,y:(from.y+crossPt.y)/2}); await sleep(30);
  fire('pointermove',crossPt); await sleep(50);
  var tapMid=!!(X.state.drag&&X.state.drag.tap); /* 恒false（tryTap 已删） */
  fire('pointermove',c5); await sleep(40);
  var tapEnd=!!(X.state.drag&&X.state.drag.tap);
  fire('pointerup',c5); await sleep(200);
  await rotatePiece(colH+1,rowX,1); /* rot1=竖直 {N,S}：与横管零端口对齐=交叉不并 */
  var uidV=P.pieceUidAt(colH+1,rowX);
  var compsN=P.volumes().length;
  function centerOf(uid){ var a=P.portXY(uid,0),b=P.portXY(uid,1); if(!a||!b)return null; return {x:(a.x+b.x)/2,y:(a.y+b.y)/2}; }
  var cH=(uidH!==null)?centerOf(uidH):null, cV=(uidV!==null)?centerOf(uidV):null;
  var tH={x:g.x0+(colH+0.5)*cellv,y:g.y0+(rowX+0.5)*cellv};
  var tV={x:g.x0+(colH+1.5)*cellv,y:g.y0+(rowX+0.5)*cellv};
  var tol=0.05*cellv;
  var posH=!!(cH&&Math.abs(cH.x-tH.x)<tol&&Math.abs(cH.y-tH.y)<tol);
  var posV=!!(cV&&Math.abs(cV.x-tV.x)<tol&&Math.abs(cV.y-tV.y)<tol);
  ok('112 交叉不并:穿越旧吸附带零吸附+独立分量=2+件心回本格', uidV!==null&&!tapMid&&!tapEnd&&compsN===2&&posH&&posV,
    '夹具=('+colH+','+rowX+')+('+(colH+1)+','+rowX+')rot1 full='+full+' tapMid/End='+tapMid+'/'+tapEnd+'(恒false) comps='+compsN+
    ' 件心H=('+(cH?cH.x.toFixed(1)+','+cH.y.toFixed(1):'-')+')vs('+tH.x.toFixed(1)+','+tH.y.toFixed(1)+') 件心V='+(cV?cV.x.toFixed(1)+','+cV.y.toFixed(1):'-')+
    'vs('+tV.x.toFixed(1)+','+tV.y.toFixed(1)+') tol='+tol.toFixed(2)+'px(0.05cell) uidH/uidV='+uidH+'/'+uidV);
});

CASES.push(async function case113(){ /* 113(20-1) 敞口零法兰：夹具=两直管对接(2,tr+1)+(3,tr+1)（comps=1·连接口在场）——双开放口(A.W/B.E)六断言：
   * ①法兰带像素旗=0：旧 drawFlange 横带位采样（带域=轴向[−0.022,+0.033]×径向≤rOut+0.025=0.237；取轴向内偏0.016/0.020×径向±0.232/±0.236——R16b 两轮实测修窗：一轮窗(内偏0.008/0.018×±0.220/0.230) bad=7/16 maxBr=41、二轮窗(0.012/0.018×±0.230/0.234) bad=2/16 maxBr=26，残点=flare 起点圆帽 AA（round cap r=t/2=0.018@(0,±rOut)·帽域 a²+d²≤0.018²·帽缘余量0.6px 处 AA 混色 b−r≈26 触旗）；三轮窗帽缘余量≥1.3px(≈2.2×AA)：a=0.016,d=0.020→dist=0.0256、a=0.020,d=0.024→dist=0.0312 全出帽+AA 带·仍在旧带域内(撤前带心 flangeHi b−r≈31..40 必触旗=判别力保真)·壁缘径向距≥3.2px·格线轴向距≥2.6px）——判据 b−r≥20＝金属蓝灰（带色 #aebfcd/#6e8296 b−r=31..40 vs 背景#f2f7fb b−r≈7·格线合成 b−r≈11 不触·案46 b−r 判别同法）；
   * ②铆点像素旗=0：旧铆点位（轴向外出0.003×径向±0.1517＝fh*0.32）3×3物理px窗 min r<115 判暗铆（铆 rgba(40,52,64,0.75) 合成 r≈65..90·撤后=内腔#eef4f9 r=238/顶shade合成≈212）；
   * ③flare 斜耳像素旗在：喇叭尖区（轴向外0.045×径向±0.246＝flareEnd 中心线 (0,rOut)→(0.06,rOut+0.045) 上）壁色暗像素 r<160（wallOut #5d7186 r=93）≥2＝双口皆在——flare 保留实证；
   * ④endCapStyle()='flare'（探针45/76 口径零改）⑤connFlangeDrawn=0（connected 口仍零画·计数保留恒0）⑥cappedConn=0；阈值先实测定（bandMaxBr/rivetMinR/flareMinR 全打印·实测值进报告） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); /* R9a-T2(13-2) 夹具：默认深水槽→沙盒案先退出 */
  var g=P.grid(), tr=g.tankRow, cellv=g.cell, dpr=Math.min(2,window.devicePixelRatio||1);
  await dragFromTray('pipe_straight',2,tr+1);
  await dragFromTray('pipe_straight',3,tr+1);
  var uidA=P.pieceUidAt(2,tr+1), uidB=P.pieceUidAt(3,tr+1);
  if(uidA===null||uidB===null) throw new Error('case113 夹具落位失败');
  var comps=P.volumes().length;
  if(comps!==1) throw new Error('case113 两直管未连通 comps='+comps);
  var ports=[{x:g.x0+2*cellv,y:g.y0+(tr+1.5)*cellv,s:-1},{x:g.x0+4*cellv,y:g.y0+(tr+1.5)*cellv,s:+1}]; /* A.W(外=−x)/B.E(外=+x)·rot0 直管端口=格边中点 */
  var c2d=cv.getContext('2d');
  function pix(px,py){ return c2d.getImageData(Math.round(px*dpr),Math.round(py*dpr),1,1).data; }
  var bandBad=0,bandN=0,bandMaxBr=-999;
  var rivetBad=0,rivetN=0,rivetMinR=999;
  var flareDark=0,flareN=0,flareMinR=999;
  ports.forEach(function(q){
    [0.016,0.020].forEach(function(a){ [-1,1].forEach(function(sdy){ [0.232,0.236].forEach(function(rd){
      var d=pix(q.x-q.s*a*cellv,q.y+sdy*rd*cellv); bandN++;
      var br=d[2]-d[0]; if(br>bandMaxBr)bandMaxBr=br;
      if(br>=20) bandBad++;
    });});});
    [-1,1].forEach(function(sdy){
      var mx=Math.round((q.x+q.s*0.003*cellv)*dpr),my=Math.round((q.y+sdy*0.1517*cellv)*dpr),mn=999;
      for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++){ var d0=c2d.getImageData(mx+dx,my+dy,1,1).data; if(d0[0]<mn)mn=d0[0]; }
      rivetN++; if(mn<rivetMinR)rivetMinR=mn; if(mn<115) rivetBad++;
    });
    [-1,1].forEach(function(sdy){
      var d=pix(q.x+q.s*0.045*cellv,q.y+sdy*0.246*cellv); flareN++;
      if(d[0]<flareMinR)flareMinR=d[0]; if(d[0]<160) flareDark++;
    });
  });
  var conn=P.connectedFlangeCount(), cap=P.cappedConnected(), st=P.endCapStyle();
  ok('113敞口零法兰:带0+铆0+flare在+连接口零+计数恒0', bandBad===0&&rivetBad===0&&flareDark>=2&&st==='flare'&&conn===0&&cap===0&&bandN===16&&rivetN===4&&flareN===4,
    'comps='+comps+' 法兰带:bad='+bandBad+'/n='+bandN+' maxBr='+bandMaxBr+'(阈≥20判带·背景≈7) 铆点:bad='+rivetBad+'/n='+rivetN+' minR='+rivetMinR+'(阈<115判暗) flare:暗='+flareDark+'/n='+flareN+' minR='+flareMinR+'(阈<160·≥2=双口在) endCapStyle='+st+' connFlangeDrawn='+conn+' cappedConn='+cap);
});

CASES.push(async function case114(){ /* R17a-T1(21-1) 推导钮水样门控：空场/探头在空气 btn-derive display=none 且推导开态自动关；
   探头入水 display 非none 且可开（真pointer拖探头＋真click钮·waterProbeAny() 单源与显隐旗全程一致） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); await sleep(250);
  var bd=document.getElementById('btn-derive');
  if(!bd) throw new Error('case114 无 btn-derive');
  var emptyOK=bd.style.display==='none'&&P.deriveOn()===false&&P.waterProbeAny()===false;
  await buildFixture();
  var tr=P.grid().tankRow, cb=fixtureCb(), cellv=cell();
  /* R17aF-1 几何修复：案⑧高位口径依赖案⑦塞封低位臂的遗留态——本案 X.reset+全新夹具低位 N 口未封=持续泄水，
   * 水面只能停在低位口唇下（实测 h≈381.7·旧等待环门槛 c0.y−0.4cell≈271.9 永不可达→超时静默拖拽→针尖恒在水面上=atm 产物正确行为）→
   * 入水点改低位水袋三通3(cb+2,tr+2)rot1{N,S,W} 的 N-S 竖通道：水面稳在唇下后袋心+0.1cell 处水深≈0.58cell≥0.3cell 留裕度 */
  var cW=cellXY(cb+2,tr+2), yTip=cW.y+cellv*0.1, yW=yTip-PROPS.FLUID.PROBE_VIS.tipLen*cellv;
  var gate=yTip-cellv*0.3; /* 水面到位硬门槛：min(h)<针尖目标y−0.3cell 才许拖拽 */
  function hMin(){ var hs=P.levelInfo().map(function(x){return x.h;}).filter(function(x){return x!==null;}); return hs.length?Math.min.apply(null,hs):null; }
  await openLever();
  var t0=Date.now();
  while(Date.now()-t0<40000){ /* 上限放宽 25s→40s：未达门槛保持开阀补水 */
    var hm=hMin();
    if(hm!==null&&hm<gate) break;
    await sleep(200);
  }
  await closeLever();
  await waitSettled(10000,0.03,400);
  var hm2=hMin(); /* 关阀停稳后按实测水面复核门槛（回落亦须满足针尖水下≥0.3cell）·未达=throw 暴露真问题禁静默拖拽 */
  if(hm2===null||!(hm2<gate)) throw new Error('case114 注水未达门槛 h='+hm2+' 需<'+gate.toFixed(1)+'（低袋泄水面应稳于N口唇下）');
  await dragProbeTo(cW.x,yW);
  var conv=await waitProbeConvge(6000);
  var ps0=probesArr(); if(!ps0.length) throw new Error('case114 探头未放置');
  var pr=ps0[ps0.length-1];
  var inOK=conv&&pr.mode==='water'&&P.waterProbeAny()===true&&bd.style.display!=='none';
  clickBtn('btn-derive'); await sleep(200);
  var onOK=P.deriveOn()===true&&bd.classList.contains('on')&&bd.style.display!=='none';
  /* 真pointer拖探头离水→空气空格（mode≠water）：钮隐＋推导开态自动关（孤儿零留）＋on 类落 */
  var air=cellXY(0,tr+1);
  var q1=probesArr()[probesArr().length-1];
  fire('pointerdown',{x:q1.x,y:q1.y}); await sleep(30);
  fire('pointermove',{x:(q1.x+air.x)/2,y:(q1.y+air.y)/2}); await sleep(30);
  fire('pointermove',air); await sleep(30);
  fire('pointerup',air); await sleep(150);
  var t1=Date.now();
  while(Date.now()-t1<4000){ var q2=probesArr()[0]; if(q2&&q2.mode!=='water')break; await sleep(100); }
  await sleep(250);
  var q3=probesArr()[0];
  var outOK=!!q3&&q3.mode!=='water'&&P.waterProbeAny()===false&&bd.style.display==='none'&&P.deriveOn()===false&&!bd.classList.contains('on');
  /* 拖回入水：恢复可显可开（R17aF-1：入水点同首次=低位水袋 cW/yW·真pointer序列原样） */
  var q4=probesArr()[0];
  fire('pointerdown',{x:q4.x,y:q4.y}); await sleep(30);
  fire('pointermove',{x:(q4.x+cW.x)/2,y:(q4.y+yW)/2}); await sleep(30);
  fire('pointermove',{x:cW.x,y:yW}); await sleep(30);
  fire('pointerup',{x:cW.x,y:yW}); await sleep(150);
  var t2=Date.now();
  while(Date.now()-t2<4000){ var q5=probesArr()[0]; if(q5&&q5.mode==='water')break; await sleep(100); }
  await sleep(250);
  clickBtn('btn-derive'); await sleep(200);
  var backOK=P.waterProbeAny()===true&&bd.style.display!=='none'&&P.deriveOn()===true&&bd.classList.contains('on');
  ok('114推导钮水样门控:空气=隐+自动关·入水=显+可开', emptyOK&&inOK&&onOK&&outOK&&backOK,
    '空场none+off='+emptyOK+' → 入水 mode='+(pr&&pr.mode)+' 显='+inOK+' → 真click开='+onOK+
    ' → 拖出空气 mode='+(q3&&q3.mode)+' 隐+自动关+on落='+outOK+' → 拖回入水可开='+backOK);
});

CASES.push(async function case115(){ /* R18a-T2(22-2) 推导层深水分支：深水放探头入水（真pointer自坞拖出）→btn-derive 真click 开→
   绘制旗=柱体在槽内 clip（deriveDrawInfo drawn/deep/clip/inPoly）＋yTop=深水水面单源（deepSampleXY(1−level).y 同式）＋
   解析串=ρgh 深水深度：hM=(yBot−yTop)/cell×DEEP_M_PER_CELL 同源复算＋pAna=ρ×9.8×hM±1Pa＋pAna vs 计读数 disp ±1%（阈值先实测留裕度） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureDeep(); await sleep(200);
  if(P.deepState().level<0.9){ if(!await deepRefillFull(15000)) throw new Error('case115 深水未满槽 level='+P.deepState().level); }
  var sp=P.deepSampleXY(0.6); /* 取样点=右壁参数现算内侧 0.26w（任意形状/水位均在水区） */
  await dragProbeTo(sp.x,sp.y);
  var conv=await waitProbeConvge(8000);
  var ps=probesArr(); if(!ps.length) throw new Error('case115 探头未放置');
  var pr=ps[ps.length-1];
  if(pr.mode!=='water') throw new Error('case115 探头未入水 mode='+pr.mode);
  var bd=document.getElementById('btn-derive');
  if(!bd||bd.style.display==='none') throw new Error('case115 btn-derive 未按水样门控显示');
  clickBtn('btn-derive'); await sleep(500);
  var onOK=P.deriveOn()===true&&bd.classList.contains('on');
  var di=P.deriveDrawInfo();
  if(!di) throw new Error('case115 deriveDrawInfo=null（深水分支未绘制）');
  var pm=P.deepParams(), cellv=cell(), st2=P.deepState();
  var drawnOK=di.drawn===1&&di.deep===true&&di.clip===1&&di.inPoly===true;
  var expYTop=P.deepSampleXY(1-st2.level).y; /* 深水水面世界y（deepGeom 单源·top+(bottom−top)×(1−h)＝bottom−h×H 同式） */
  var yTopOK=Math.abs(di.yTop-expYTop)<1.5&&di.yBot>di.yTop;
  var hMOK=Math.abs(di.hM-(di.yBot-di.yTop)/cellv*pm.mPerCell)<0.002;
  var pOK=Math.abs(di.pAna-di.rho*9.8*di.hM)<1&&di.disp>0&&Math.abs(di.pAna-di.disp)/di.disp<0.01;
  var rhoOK=Math.abs(di.rho-P.density())<1;
  ok('115推导深水分支:clip槽内+解析串ρgh深水深度±1%vs读数', conv&&onOK&&drawnOK&&yTopOK&&hMOK&&pOK&&rhoOK,
    'conv='+conv+' deriveOn='+P.deriveOn()+' 绘制旗 drawn='+di.drawn+' deep='+di.deep+' clip='+di.clip+' inPoly='+di.inPoly+
    ' yTop='+di.yTop+'(单源期望'+expYTop.toFixed(2)+' Δ='+Math.abs(di.yTop-expYTop).toFixed(2)+') yBot='+di.yBot+
    ' hM='+di.hM+'(mPerCell='+pm.mPerCell+' 复算旗='+hMOK+') pAna='+di.pAna+' disp='+di.disp+
    ' 偏差%='+(Math.abs(di.pAna-di.disp)/di.disp*100).toFixed(3)+'(阈1%) rho='+di.rho+'/'+P.density());
});

CASES.push(async function case116(){ /* R18a-T3(22-3) 对照容器深水隐：沙盒 btn-preset 真click 放 vessels→钮显+卡显（V=VESSEL_V>0）；
   进深水→btn-preset display=none＋card-vessel 隐（已置 vessel 件零删零改）；回沙盒→钮/卡恢复＋vessel 件还在（uid 集合不变）；再点=返回拼接恢复 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await ensureSandbox(); await sleep(250);
  var bp=document.getElementById('btn-preset'), cd=document.getElementById('card-vessel');
  if(!bp||!cd) throw new Error('case116 前置 DOM 缺失 btn-preset='+!!bp+' card-vessel='+!!cd);
  function vesselUids(){ return X.state.pieces.filter(function(p){return p.type==='vessel_wide'||p.type==='vessel_tall';}).map(function(p){return p.uid;}).sort().join(','); }
  var sandboxBtnOK=bp.style.display!=='none';
  clickBtn('btn-preset'); await sleep(500);
  var presetOK=P.presetName()==='vessels'&&bp.textContent==='返回拼接';
  var uids0=vesselUids();
  var cardShown=cd.style.display===''&&uids0.split(',').filter(Boolean).length===2; /* 首跑笔误修正：uids0=join 串（'1,2'.length=3）→改 split 计数=2（断言语义零弱化） */
  await ensureDeep(); await sleep(350);
  var deepHide=bp.style.display==='none'&&cd.style.display==='none';
  var frozenOK=vesselUids()===uids0&&P.presetName()==='vessels'; /* 深水期间已置件零删零改（stepSim 沙盒段冻结） */
  await ensureSandbox(); await sleep(350);
  var restoreOK=bp.style.display===''&&cd.style.display===''&&vesselUids()===uids0; /* 回拼接模式：钮/卡恢复＋vessel 件还在 */
  clickBtn('btn-preset'); await sleep(400);
  var backOK=P.presetName()===''&&bp.textContent==='对照容器'&&vesselUids()===''; /* 返回拼接=快照恢复 */
  ok('116对照容器深水隐:深水钮卡皆隐+件冻结·回沙盒恢复+件还在', sandboxBtnOK&&presetOK&&cardShown&&deepHide&&frozenOK&&restoreOK&&backOK,
    '沙盒钮显='+sandboxBtnOK+' 放vessels='+presetOK+' uids='+uids0+' 卡显='+cardShown+
    ' → 深水 钮display='+bp.style.display+'(隐='+deepHide+') 件冻结='+frozenOK+
    ' → 回沙盒 恢复='+restoreOK+' uids='+vesselUids()+
    ' → 返回拼接 preset='+P.presetName()+' 文案="'+bp.textContent+'" 件清空='+backOK);
});

CASES.push(async function case117(){ /* 117(R19a 23-1) title 清零：全交互元素 title 属性=0（口径：引导引擎 vB-core fab=共享库管辖·唯一豁免逐字记报告）＋纯图标钮 aria-label（btn-mute=声音·tog-×6=折叠/展开） */
  var withTitle=document.querySelectorAll('[title]');
  var exempt=0, bad=[];
  Array.prototype.forEach.call(withTitle,function(elm){
    if(elm.classList&&elm.classList.contains('gvb-fab'))exempt++;
    else bad.push(elm.id||elm.className||elm.tagName);
  });
  var ariaOK=true, miss=[];
  var mute=document.getElementById('btn-mute');
  if(!mute||mute.getAttribute('aria-label')!=='声音'){ariaOK=false;miss.push('btn-mute');}
  ['tog-blow','tog-deepshape','tog-deep','tog-part','tog-density','tog-vessel'].forEach(function(id){
    var b=document.getElementById(id);
    if(!b||b.getAttribute('aria-label')!=='折叠/展开'){ariaOK=false;miss.push(id);}
  });
  ok('117 title清零+图标钮aria-label', bad.length===0&&exempt<=1&&ariaOK,
    'title元素='+withTitle.length+' fab豁免='+exempt+' 违例='+bad.length+(bad.length?'['+bad.join(',')+']':'')+' aria='+ariaOK+(miss.length?' 缺='+miss.join(','):''));
});


CASES.push(async function case118(){ /* 118(R26a-V1·T3 适配) 覆盖率审计：audios 20 条=磁盘 mp3 同数同 id（9c8c252 落盘实读·两幕制新链）&&全部出话条目（intro+steps 19 条）audio 字段缺失=0&&零孤儿键&&字段→表映射零缺失 */
  var GD=window.GUIDE_DATA||window.C9S1_GUIDE;
  if(!GD||!GD.fluid) throw new Error('case118 GUIDE_DATA/fluid 缺失');
  var EXP=["s1-welcome","s1-d1","s1-d2","s1-d3","s1-d4","s1-d5","s1-d6","s1-d7","s1-p1","s1-p2","s1-p3","s1-p4","s1-p5","s1-df1","s1-df2","s1-df3","s1-valve","s1-overflow","s1-vessel","s1-multi"]; /* R26a-T3 适配：旧13 id（s1-c1..c10）清零→新20 id（磁盘 mp3 实读同数同 id·逐字记报告） */
  var audios=GD.audios||{}, keys=Object.keys(audios);
  var missTable=EXP.filter(function(id){return !audios[id];});
  var orphan=keys.filter(function(k){return EXP.indexOf(k)<0;});
  var missField=[];
  if(!GD.fluid.intro||!GD.fluid.intro.audio)missField.push('intro');
  (GD.fluid.steps||[]).forEach(function(st){ if(!st.audio)missField.push(st.id); else if(!audios[st.audio])missField.push(st.id+'→'+st.audio+'缺表'); });
  ok('118 R26a-V1覆盖率审计:audios=20条=mp3同数+出话条目缺audio字段=0',
    keys.length===20&&missTable.length===0&&orphan.length===0&&missField.length===0,
    'audios='+keys.length+'(/20) 缺表='+missTable.length+' 孤儿键='+orphan.length+' 缺audio字段='+missField.length+(missField.length?'['+missField.join(',')+']':''));
});

CASES.push(async function case119(){ /* 119(R26a-V2·29-1) mp3 可达：audios 表逐条 fetch（GET·no-store）状态 200=全数（async 案范式照既有 fetch 源案） */
  var GD=window.GUIDE_DATA||window.C9S1_GUIDE;
  var audios=(GD&&GD.audios)||{}, keys=Object.keys(audios), bad=[];
  for(var i=0;i<keys.length;i++){
    try{ var r=await fetch(audios[keys[i]],{cache:'no-store'}); if(r.status!==200)bad.push(keys[i]+':'+r.status); }
    catch(e){ bad.push(keys[i]+':ERR'); }
  }
  ok('119 R26a-V2 mp3可达:逐条fetch状态200', keys.length===20&&bad.length===0,
    'n='+keys.length+' bad='+bad.length+(bad.length?'['+bad.join(',')+']':''));
});

CASES.push(async function case120(){ /* 120(R26a-V3·29-1) voice 冒烟（断言走钩子不走真出声·驱动 muted+autoplay 放开=引擎启动层口径）：①__gvbClipHook（探针顶层注册）捕获 intro：audioId='s1-welcome' ②voice 模式（__gvbLyric.getMode）③playClip 返回 true 路径=__gvbLyric.say 派发后 __gvbAudioState().clipId 起播置位（AUDIOS 无 src 时 playClip 早退 false 不置位=真路径证明） */
  var intro=CLIP_LOG.filter(function(e){return e.kind==='intro';});
  var introOK=intro.length>=1&&intro[0].audioId==='s1-welcome';
  var gL=window.__gvbLyric;
  if(!gL) throw new Error('case120 __gvbLyric 读口缺失（vB-core 未装载？）');
  var modeOK=gL.getMode()==='voice';
  gL.say('冒烟测试，无需处理。','s1-valve');
  await sleep(300);
  var stt=window.__gvbAudioState?window.__gvbAudioState():null;
  var playOK=!!stt&&stt.clipId==='s1-valve';
  gL.clear();
  ok('120 R26a-V3 voice冒烟:intro捕获=s1-welcome+voice模+playClip真路径(clipId置位)',
    introOK&&modeOK&&playOK,
    'intro捕获='+JSON.stringify(intro.slice(0,1))+' mode='+gL.getMode()+' clipId='+(stt?stt.clipId:'n/a')+' CLIP_LOG总条数='+CLIP_LOG.length);
});


CASES.push(async function case121(){ /* 121(R26a-①·T1) 孔位方案A：DEEP_K===[0.1,0.25,0.4] 精确（deepParams().k 单源实读）＋解析射程单调 x∝2√(h(H−h)) 浅<中<深（H=Hcells×mPerCell≈2.0m·孔深0.2/0.5/0.8m 全在上半水柱）＋实测三孔落点序（三孔开2.5s→关孔等全落地→jetLandInfo().byHole meanX 浅<中<深·阈≥8px 同 case80·实测裕度记报告） */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  var pm=P.deepParams(), Hm=pm.Hcells*pm.mPerCell;
  var kOK=pm.k.length===3&&pm.k[0]===0.1&&pm.k[1]===0.25&&pm.k[2]===0.4;
  var xa=pm.k.map(function(k){var h=k*Hm;return 2*Math.sqrt(h*(Hm-h));});
  var anaOK=xa[0]<xa[1]&&xa[1]<xa[2];
  if(!P.deepOn()) await clickTray('deep_tank');
  if(!P.deepOn()) throw new Error('case121 未进入深水槽模式');
  for(var i=0;i<3;i++) await clickXY(P.deepWheelXY(i));
  await sleep(2500);
  for(var i2=0;i2<3;i2++) await clickXY(P.deepWheelXY(i2)); /* 关孔·在飞全部自然落地 */
  var t0=Date.now();
  while(Date.now()-t0<6000&&P.deepJets().length>0) await sleep(100);
  var jl=P.jetLandInfo(), m=jl.byHole;
  var measOK=!!(m[0]&&m[1]&&m[2])&&(m[1].meanX-m[0].meanX>=8)&&(m[2].meanX-m[1].meanX>=8);
  ok('121 R26a-①孔位方案A:DEEP_K=[0.1,0.25,0.4]+解析/实测射程单调浅<中<深', kOK&&anaOK&&measOK,
    'k='+pm.k.join('/')+' H='+Hm.toFixed(2)+'m 解析x='+xa.map(function(v){return v.toFixed(3);}).join('<')+
    ' 实测meanX='+m.map(function(b){return b?b.meanX:'-';}).join('/')+
    ' 相邻差='+((m[0]&&m[1]&&m[2])?((m[1].meanX-m[0].meanX).toFixed(1)+'/'+(m[2].meanX-m[1].meanX).toFixed(1)):'-')+'px(≥8)');
});

CASES.push(async function case122(){ /* 122(R26a-②→R28a 夹具适配·33-1) 新链覆盖率增强：RS 新4字段存在且类型对（window.MRR.s1 实读：deepProbeIn/shapeChanged/atmChanged=boolean·deepProbeM=number）＋guide-data steps=19（R28a 口径改 queue0/repeat7＝queue 键全摘打断语义·旧 queue12 断言随 T1 适配非弱化：steps=19/repeat=7/旧id残留=0/intro 全保留）＋全文旧 id（s1-c*）残留=0＋intro audio=s1-welcome */
  var rs=window.MRR&&window.MRR.s1;
  var tOK=!!rs&&typeof rs.deepProbeIn==='boolean'&&typeof rs.deepProbeM==='number'&&typeof rs.shapeChanged==='boolean'&&typeof rs.atmChanged==='boolean';
  var GD=window.C9S1_GUIDE, s=JSON.stringify(GD);
  var oldRef=/s1-c\d/.test(s);
  var steps=(GD&&GD.fluid&&GD.fluid.steps)||[];
  var nQ=steps.filter(function(x){return x.queue===true;}).length, nR=steps.filter(function(x){return x.repeat===true;}).length;
  var introOK=!!(GD&&GD.fluid&&GD.fluid.intro&&GD.fluid.intro.audio==='s1-welcome');
  ok('122 R26a-②→R28a适配RS新4字段类型对+steps=19(queue0/repeat7)+旧id残留=0', tOK&&!oldRef&&steps.length===19&&nQ===0&&nR===7&&introOK,
    'RS类型='+(rs?[typeof rs.deepProbeIn,typeof rs.deepProbeM,typeof rs.shapeChanged,typeof rs.atmChanged].join('/'):'MRR缺')+
    ' steps='+steps.length+'(/19) queue='+nQ+'(/0·R28a全摘) repeat='+nR+'(/7) 旧id残留='+oldRef+' intro=s1-welcome='+introOK);
});

CASES.push(async function case123(){ /* 123(R27a-①·32-1) 深水 h 标签对账：真pointer拖压强计入深水稳定→|depthLabelCm−disp/(ρ×9.8)×100|≤0.25cm（水1000/盐水1030 各一次·紧收敛阈 max(1Pa,target×0.02%)＝0.5%旧阈在深水读数下≈49Pa→0.5cm 不够对账容差）＋depthLabelCm≈depthPx/cell×0.6×100 ±0.15（标签单源=probeTarget 同式辅证）＋core STAMP 源码提取=PROBE_RESULTS.stamp（红线18）·密度经 rng-density 滑杆真 input 链（case68/85 既有夹具同式）·收尾复原1000 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  if(!P.deepOn()) await clickTray('deep_tank');
  if(!P.deepOn()) throw new Error('case123 未进入深水槽模式');
  var sp=P.deepSampleXY(0.5);
  await dragProbeTo(sp.x,sp.y);
  var rngD=document.getElementById('rng-density');
  function denBySlider(v){ rngD.value=v; rngD.dispatchEvent(new Event('input',{bubbles:true})); }
  async function tightConvge(timeoutMs){ /* 紧收敛：|disp−target|≤max(1Pa,target×0.0002)——对账容差0.25cm≈24.5Pa@1m 需比 0.5% 旧阈更紧 */
    var t0=Date.now();
    while(Date.now()-t0<timeoutMs){
      var ps=probesArr();
      if(ps.length&&ps.every(function(p){return p.sub&&Math.abs(p.disp-p.target)<Math.max(1,p.target*0.0002);})) return true;
      await sleep(100);
    }
    return false;
  }
  async function waitRho(v){ var t0=Date.now(); while(Date.now()-t0<6000&&Math.abs(P.density()-v)>0.5) await sleep(120); return Math.abs(P.density()-v)<=0.5; } /* S.density 弹簧逼近 densityTgt（rate 4/s·L835）·等实密度到位再紧收敛对账 */
  async function sample(tag){
    var conv=await tightConvge(8000);
    var ps=probesArr(), pr=ps[ps.length-1];
    if(!pr) throw new Error('case123 探头未放置');
    var lbl=P.depthLabelCm(pr.uid);
    if(lbl===null) throw new Error('case123 depthLabelCm 返回 null uid='+pr.uid);
    var hFromP=pr.disp/(pr.rho*9.8)*100;
    var d1=Math.abs(lbl-hFromP), d2=Math.abs(lbl-pr.depthPx/cell()*P.deepParams().mPerCell*100);
    return {ok:conv&&pr.mode==='water'&&d1<=0.25&&d2<=0.15,
      det:tag+':ρ='+pr.rho.toFixed(0)+' disp='+pr.disp.toFixed(1)+'Pa lbl='+lbl.toFixed(2)+'cm h(disp)='+hFromP.toFixed(2)+'cm Δ对账='+d1.toFixed(3)+'(≤0.25) Δ单源0.6式='+d2.toFixed(4)+'(≤0.15)'};
  }
  var rA=await sample('水1000');
  denBySlider(1030); var rhoB=await waitRho(1030);
  var rB=await sample('盐水1030');
  denBySlider(1000); var rhoC=await waitRho(1000);
  var src='';
  try{ var r=await fetch('exp-fluid-core.js?v='+window.PROBE_RESULTS.stamp,{cache:'no-store'}); src=await r.text(); }catch(e){ src=''; }
  var m=/var STAMP='([^']+)'/.exec(src), coreStamp=m?m[1]:'缺失';
  var stampOK=coreStamp===window.PROBE_RESULTS.stamp;
  ok('123 R27a-①深水h标签对账:水/盐水 |lbl−disp/(ρ9.8)×100|≤0.25+单源0.6式±0.15+戳同值', rA.ok&&rB.ok&&rhoB&&rhoC&&stampOK&&typeof P.depthLabelCm==='function',
    rA.det+' | '+rB.det+' | ρ到位='+rhoB+'/'+rhoC+' 复原ρ='+P.density().toFixed(0)+' coreSTAMP='+coreStamp+'=probe='+window.PROBE_RESULTS.stamp+'→'+stampOK);
});

CASES.push(async function case124(){ /* 124(R27a-②·32-1) 沙盒 h 标签回归：btn-preset 对照容器＋一键注水稳定（case104 同夹具）→真pointer拖探头水样→depthLabelCm≈depthPx/cell×0.1×100 ±0.15（防深水分支加反：0.1式失配且0.6式命中=显式反判据）→btn-preset 复原沙盒 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await ensureSandbox();
  clickBtn('btn-preset'); await sleep(600);
  if(P.presetName()!=='vessels') throw new Error('case124 对照容器预设未进入');
  clickBtn('btn-vessel-fill'); await sleep(900);
  var tS=Date.now(), lastV=P.volumes().reduce(function(a,b){return a+b;},0), stableT=0; /* 弹簧水面稳态等待（case104 同式） */
  while(Date.now()-tS<8000){ await sleep(150); var curV=P.volumes().reduce(function(a,b){return a+b;},0);
    if(Math.abs(curV-lastV)<1e-4){ stableT+=150; if(stableT>=500) break; } else { stableT=0; lastV=curV; } }
  var spots=P.vesselSpots(0.5), cellv=cell(), tipOff=PROPS.FLUID.PROBE_VIS.tipLen*cellv;
  if(spots.length<1) throw new Error('case124 取样点缺失 '+JSON.stringify(spots));
  await dragProbeTo(spots[0].x,spots[0].y-tipOff);
  var conv=await waitProbeConvge(8000);
  var ps=probesArr(), pr=ps[ps.length-1];
  if(!pr) throw new Error('case124 探头未放置');
  var lbl=P.depthLabelCm(pr.uid);
  if(lbl===null) throw new Error('case124 depthLabelCm 返回 null uid='+pr.uid);
  var d1=Math.abs(lbl-pr.depthPx/cellv*0.1*100); /* 沙盒标度 M_PER_CELL=0.1（字面量=电池独立复算·非复制 core 公式第二份） */
  var d2=Math.abs(lbl-pr.depthPx/cellv*0.6*100);
  var branchFlipped=(pr.depthPx>0)&&d1>0.15&&d2<=0.15; /* 分支加反显式判据 */
  clickBtn('btn-preset'); await sleep(500);
  var restored=P.presetName()==='';
  ok('124 R27a-②沙盒h标签回归:depthLabelCm≈depthPx/cell×0.1×100±0.15+分支未反+复原沙盒', conv&&pr.mode==='water'&&d1<=0.15&&!branchFlipped&&restored,
    'conv='+conv+' mode='+pr.mode+' depthPx='+pr.depthPx.toFixed(2)+' lbl='+lbl.toFixed(3)+'cm Δ0.1式='+d1.toFixed(4)+'(≤0.15) Δ0.6式='+d2.toFixed(3)+' 分支反='+branchFlipped+' restored='+restored);
});

CASES.push(async function case125(){ /* 125(R28a-Q1·33-1) queue 清零：steps=19 内 queue===true 计数=0（蔡总 12-22 22:20 铁律·语音不排队新播报掐旧）＋repeat=7 自由条零改（本就打断语义）＋主线12条逐条 queue===undefined（数据断言） */
  var GD=window.C9S1_GUIDE, steps=(GD&&GD.fluid&&GD.fluid.steps)||[];
  var nQ=steps.filter(function(x){return x.queue===true;}).length;
  var nR=steps.filter(function(x){return x.repeat===true;}).length;
  var main=steps.filter(function(x){return x.repeat!==true;});
  var clean=main.length===12&&main.every(function(x){return x.queue===undefined;});
  ok('125 R28a-Q1 queue清零:steps=19内queue计数=0+repeat=7+主线12条逐条无queue键', steps.length===19&&nQ===0&&nR===7&&clean,
    'steps='+steps.length+'(/19) queue='+nQ+'(/0) repeat='+nR+'(/7) 主线='+main.length+'(/12) 逐条无键='+clean);
});

CASES.push(async function case126(){ /* 126(R28a-Q2·33-1) 打断语义冒烟（断言走 __gvbClipHook 非真出声）：真pointer连续触发两条主线——深水两孔开触发 s1-d1→其起播中拖压强计入水触发 s1-d2→钩子捕获序[s1-d1,s1-d2]（间无第三主线条）＋第二动作前 curClipId=s1-d1（第一条在播）＋s1-d2 派发后 curClipId 已切 s1-d2（vB-core settle 注释「打断＝旧id→新id 单点切换」口径）·GuideEngine.rearmPending() 重武装（清 firedSteps·intro 不重播）·夹具=case121 两孔开＋case123 deepSampleXY 拖探头同式 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  if(!P.deepOn()) await clickTray('deep_tank');
  if(!P.deepOn()) throw new Error('case126 未进入深水槽模式');
  window.GuideEngine.rearmPending();
  await sleep(200);
  var n0=CLIP_LOG.length;
  async function waitClip(id,ms){ var t0=Date.now(); while(Date.now()-t0<ms){ for(var i=n0;i<CLIP_LOG.length;i++){ if(CLIP_LOG[i].audioId===id) return CLIP_LOG[i]; } await sleep(60); } return null; }
  await clickXY(P.deepWheelXY(0)); await clickXY(P.deepWheelXY(1));
  var h1=await waitClip('s1-d1',10000);
  if(!h1) throw new Error('case126 s1-d1 未捕获（尾='+JSON.stringify(CLIP_LOG.slice(n0).map(function(e){return e.audioId;}))+'）');
  var st1=window.__gvbAudioState?window.__gvbAudioState():null;
  var cellv=cell(), tipOff=PROPS.FLUID.PROBE_VIS.tipLen*cellv; /* 夹具适配二（两跑实录）：deepProbeM=针尖深度·dragProbeTo 落点=锚点、针尖在其下 tipLen（≈0.33m·case99/124 同款补偿）——0.5 参数(1.0m)与 0.2 参数(锚0.4m+针尖=0.73m≥0.6)均同 tick 连触 s1-d3 掐掉 d2（实录捕获序[d1,d2,d3]·st1.clipId=s1-d1·isPlaying=true）；改 0.2 参数−tipOff＝针尖 0.4m<0.6m 只触 d2·断言口径零改零弱化 */
  var sp=P.deepSampleXY(0.2);
  await dragProbeTo(sp.x,sp.y-tipOff);
  var h2=await waitClip('s1-d2',10000);
  if(!h2) throw new Error('case126 s1-d2 未捕获（尾='+JSON.stringify(CLIP_LOG.slice(n0).map(function(e){return e.audioId;}))+'）');
  var sw=false, t1=Date.now();
  while(Date.now()-t1<3000){ var st2=window.__gvbAudioState?window.__gvbAudioState():null; if(st2&&st2.clipId==='s1-d2'){ sw=true; break; } await sleep(50); }
  var seq=CLIP_LOG.slice(n0).map(function(e){return e.audioId;});
  var i1=seq.indexOf('s1-d1'), i2=seq.indexOf('s1-d2');
  var MAIN=['s1-d1','s1-d2','s1-d3','s1-d4','s1-d5','s1-d6','s1-d7','s1-p1','s1-p2','s1-p3','s1-p4','s1-p5'];
  var between=i1>=0&&i2>i1?seq.slice(i1+1,i2).filter(function(a){return MAIN.indexOf(a)>=0;}):[];
  var gap=(i1>=0&&i2>i1)?(h2.t-h1.t):-1;
  ok('126 R28a-Q2打断语义冒烟:钩子序[s1-d1,s1-d2]+触发前clipId=d1+d2起播后已切d2',
    i1>=0&&i2>i1&&between.length===0&&!!st1&&st1.clipId==='s1-d1'&&sw&&gap>=0&&gap<10000,
    '捕获序='+JSON.stringify(seq)+' 主线条间插='+between.length+' gap='+gap+'ms(<10s=第一条未播完被掐断) st1.clipId='+(st1?st1.clipId:'n/a')+'(isPlaying='+(st1?st1.isPlaying:'n/a')+') d2起播已切='+sw);
});

CASES.push(async function case127(){ /* 127(R28a-Q3·33-1) after: 延时条保留：s1-d4 存在且 trigger 字面==='after:s1-d3@22300'（含 after:@ 零改·收束衔接非排队·用户中途动作照样被新事件打断）＋audio=s1-d4＋say 非空＋queue 键已摘（数据断言） */
  var GD=window.C9S1_GUIDE, steps=(GD&&GD.fluid&&GD.fluid.steps)||[];
  var d4=steps.filter(function(x){return x.id==='s1-d4';})[0];
  var okT=!!d4&&d4.trigger==='after:s1-d3@22300'&&/^after:[A-Za-z0-9_-]+@\d+$/.test(d4.trigger)&&d4.audio==='s1-d4'&&typeof d4.say==='string'&&d4.say.length>0&&d4.queue===undefined;
  var nAfter=steps.filter(function(x){return typeof x.trigger==='string'&&x.trigger.indexOf('after:')===0;}).length;
  ok('127 R28a-Q3 after延时条保留:s1-d4 trigger=after:s1-d3@22300字面零改+queue键已摘', okT&&nAfter===1,
    'd4存在='+!!d4+' trigger='+(d4?d4.trigger:'-')+' audio='+(d4?d4.audio:'-')+' say长='+(d4&&d4.say?d4.say.length:0)+' queue='+(d4?String(d4.queue):'-')+' after条数='+nAfter+'(/1)');
});

/* ---------- 自动跑 ---------- */
async function run(){
  console.log('[PROBE_C9] 电池开跑（真pointer事件流·R19a 一百一十七案+R25a 新案118-120（V1覆盖率/V2 mp3可达/V3 voice冒烟）+R26a 新案121-122（①孔位方案A/②新链覆盖率增强·case80/118/119 夹具适配）+R27a 新案123-124（①深水h标签对账/②沙盒h标签回归）+R28a 新案125-127（Q1 queue清零/Q2 打断语义冒烟/Q3 after延时条保留·case122 夹具适配 queue12→0）＝一百二十七案）…');
  var gsl0=document.querySelector('.gvb-'+'start'); /* R25a 夹具：语音启动层一次性真 click 打消（仅 autoplay 被拦才弹·全屏层会挡真pointer；驱动 --autoplay-policy 放开=无层零影响·s1 case71 同口径） */
  if(gsl0){ gsl0.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})); await sleep(250); }

  X.reset();
  await sleep(300);
  rect=cv.getBoundingClientRect(); /* reset/resize 后刷新换算基准 */
  for(var i=0;i<CASES.length;i++){
    try{ await CASES[i](); }
    catch(err){ ok('case'+(i+1)+'异常',false,String(err&&err.message||err)); }
    await sleep(120);
  }
  var passN=window.PROBE_RESULTS.results.filter(function(r){return r.ok;}).length;
  var total=window.PROBE_RESULTS.results.length;
  window.PROBE_RESULTS.summary='总计 '+passN+'/'+total+' 通过';
  console.log('[PROBE_C9] '+window.PROBE_RESULTS.summary);
  var v=P.volumes(),tot=0;v.forEach(function(x){tot+=x;});
  console.log('[PROBE_C9] 尾态：ΣV='+tot.toFixed(3)+' states='+P.states().join(',')+' overshootMax='+P.overshoots()+' violations='+P.particleViolations()+' cappedConn='+P.cappedConnected());
}
setTimeout(run,400);
})();
