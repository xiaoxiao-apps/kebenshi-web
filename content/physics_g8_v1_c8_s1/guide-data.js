/* content/physics_g8_v1_c8_s1/guide-data.js — 第八章第1节场景1「运动与惯性实验室」clip 表（D48·2026-12-02轮43全量重写25条）
   蔡总 12-02 21:32改稿docx＋21:47八裁决＋22:13/22:31定稿：id/文案逐字＝D48任务书表（禁改字）·音频＝主会话重合成25条mp3（晓晓同规格）已入库·audios全戳?v=20261202D48。
   删除旧clip：a1/a2/a3/b1/b2/c1/c2/c3/d1/d2/d3/d4/d5/d6/grip/tap（mp3孤儿留盘不引用·禁删文件）。
   触发映射（新25条）：welcome=intro（音频已烘焙2s停顿·holdUntilIntro闸照旧）；guide=idle>12且未开始；
   stopRough/stopSmooth=车自坡滑到水平停住（hPx>0∧onFlat·水平μ≥0.35粗糙/0<μ<0.35光滑·onRunStop脉冲照旧）；
   zeroFlat=水平μ=0匀速（zeroUniform∧hPx>0）；slopeHold=坡≠0坡道段停驻（边沿脉冲·D48 core新增）；
   dragWeight/dragScale/dragBlock/dragProbe=各器材pointerdown抓起（每次抓起一次·D48 core新增）；
   detachStay/crashFly=现脉冲照旧；flatWeights=坡0且车上有砝码（每session一次·D48 core新增）；
   muSettle=任一摩擦滑杆调完停1s防抖；slopeZero/slopeNonZero=坡度滑杆调完停1s按=0/≠0分支（D48 core新增）；
   slowOn=放慢0.2×开启；diagram=力示意图开（repeat:false照旧d6形态）；uniformFlat=测力计挂钩＋水平＋匀速（uniformPull∧onFlat）；
   full/inertia/flip/v0=现脉冲照旧（limitFull/inertiaHold/flipGrip/v0Run）；end=七成就聚合queue照旧；
   breakStatic=破静瞬间（tap或pull·边沿一次·D48 core新增）。
   D51轮45 B批新增4条＋zeroFlat改稿（蔡总12-03裁决·其余24条id/文案/音频戳逐字零改）：
   markOn=标记选框电平上升沿（repeat:true引擎边沿＝每次勾选都播·取消勾选不播）；
   chain1/chain2/chain3=三步教学播报链（repeat:false+queue:true·core RS闩电平触发·vB __gvbClipHook 派发即清＝排队重判不掉链）；
   chain1=首次μ_flat>0水平停稳（替代该次 stopRough/stopSmooth·防双播suppress在core单点）；chain2=μ减且实测更远（d2≤d1禁播·回落通用词）；
   chain3=s1-zeroFlat 音频完+真实3s（core setTimeout·vB __gvbClipEndHook 单源）；zeroFlat触发时机现状保留（zeroUniform∧hPx>0）仅文案改稿＋音频重合成戳D51。
   D52b轮46续（蔡总12-03 22:31拍板）：s1-guide 措辞改稿（「调节两段路面的摩擦系数…」→「调节路面的摩擦系数…」·trigger/其余字段零改）＋音频主会话重合成戳 v=20261203D52b；其余28条 id/文案/戳逐字零改。
   D53轮48（蔡总12-04 09:09#1#3拍板）：项① s1-welcome 音频主会话重剪（句间停顿1s·intro 文案逐字零改）戳→v=20261204D53；项③ s1-zeroFlat 文案改稿「摩擦力系数为零，路面上的摩擦力消失。」＋音频重合成戳→v=20261204D53（触发时机/chain3+3s机制零改）；其余27条 id/文案/戳逐字零改。
   D54轮49（蔡总12-04 13:52#4#5拍板）：项⑤a s1-zeroFlat 回退D51逐字（纠正D53项③误实现·trigger时机/chain3「zeroFlat播完+3s」机制零改）＋音频主会话重合成戳→v=20261204D54；
   项④ 新clip s1-markOff＝标记复选取消勾选边沿（pulse·repeat:true每次取消都播「标记清除了。」）；项⑤b 新clip s1-muZero＝水平μ滑杆调至0（muSettle同源1s防抖∧μ==0·repeat:true每次调零都播）——与 zeroFlat（下滑进匀速＝牛顿第一定律）两条独立互不替代；两条音频主会话已合成戳v=20261204D54；其余28条 id/文案/戳逐字零改。
   D55轮50（蔡总12-04 16:13#2#4拍板）：项② s1-chain3 文案改稿「接下来我们把坡度调为零，再推小车试试吧。」＋音频主会话重合成4.536s戳→v=20261204D55（trigger时机/chain3「zeroFlat播完+3s」机制零改）；
   项④ 新clip s1-chain4~7＝水平刹车教学链（repeat:false+queue:true·core brakeChain闩电平触发同chain1-3机制：chain4=chain3播完后坡调0武装·chain5=首次完整油门起步→刹车闩→v=0自解刹停（记d1/w1）·chain6=再刹停∧砝码增多∧d2>d1（d2≤d1禁播回落通用词可重试）·chain7=chain6播完+2s（同chain3+3s机制·2s单源））；四条音频主会话已合成（chain4 6.936s/chain5 4.152s/chain6 11.184s/chain7 7.368s）戳v=20261204D55；其余28条 id/文案/戳逐字零改。
   D57轮52（蔡总12-05 14:27#1拍板·μ=0 chain2重播触发级硬闸）：s1-chain2 trigger 由 'R.s1.chain2===true' 改为 'R.s1.chain2===true && R.s1.muFlat>0'（RS.muFlat＝S.mu.flat 逐帧镜像·core syncMRR 单源已存在·禁第二写点）＝μ=0 场景 trigger 恒 false·chain2 物理上不可能派发（不论 D56 chain2Dispatched 闩/queue 重判/边沿如何·与 core 侧双保险叠加）；本行以外 34 条 id/文案/trigger/audios 戳逐字零改。
   D58轮53（蔡总12-05 22:33#2拍板·chain2过期排队补播根因修·根1）：s1-chain2 `queue:true`→`queue:false`（vB接口契约6：queue:true条目在「当前有语音真在播」时排队持有、待不播时排空补播——chain2停稳置闩派发若恰逢有语音在播→进队列持有，随后μ=0→muZero播完排空→过期chain2补播＝三修未愈根因；改false＝停稳置闩即打断式立即派发·不存在过期排队条目·chain1/chain3及其余条目queue字段零改）；本行以外34条 id/say/trigger/queue/audios戳逐字零改。
   D59轮54（engine conclResume假打断真根因修·项③回滚）：s1-chain2 `queue:false`→回滚`queue:true`（撤销D58断1误改·真根因在engine-core非queue持有·chain1/chain3 queue:true零改）；其余34条逐字零改。
   D60轮55（蔡总12-06 21:24逐字2–6＋21:46「就按照我刚才说的语音播报内容来做」拍板）：
   项① s1-dragWeight 改稿「我们来给小车装上砝码。」＋戳D60（mp3主会话已录2.54s·repeat/trigger零改）；s1-flatWeights clip 删除（steps行＋audios行·「不同推力下…」不再播·core pulse写点保留无listener·mp3孤儿留盘禁删）；
   项③ 新clip s1-blockGuide＝挡停播报（stopRough/stopSmooth·带砝码撞块被crashFly顶掉时由crashFly）播完接引导句（repeat:false+queue:true·core blockStopPending武装＋blockGuideDispatched一次性闩·硬重置清·mp3已录4.58s戳D60）；
   项④ s1-dragScale 改稿「我们拿出测力计水平匀速拖动小车，看看测力计指针有什么变化。」＋戳D60（mp3重录6.31s·trigger/repeat零改）；
   项⑤ s1-uniformFlat 改稿（整句＝最大静摩擦力·mp3重录20.33s戳D60）＋trigger 改 'R.s1.hookPull===true && R.s1.onFlat===true'（RS.hookPull＝core syncMRR单源镜像 勾住＋拉动＝勾住并且拉动就播·不再仅匀速·旧「只有匀速读数稳定」语义被新句涵盖）＋repeat:true→false（core uniformFlatFired一次性闩·每硬重置周期一次·防20s长句反复播）；
   项② 挡板只下拖播＝core onDown路面抓起点pulse删（数据文件零涉·dragBlock say/trigger/repeat逐字零改）；其余clip id/文案/戳逐字零改·clip总数35零改（steps34＋audios35＝删flatWeights增blockGuide）。
   状态源=window.MRR（core 每 tick 原地 mutate）；引擎轮询 R.mode='motion'。 */
window.C8S1_GUIDE={
  motion:{
    intro:{text:'欢迎来到运动与惯性实验室。在这里我们将和大家一起揭秘运动与惯性的奥秘，跟我来吧！首先，我们点击开始按钮释放小车，看看小车的运动状态。',audio:'s1-welcome'},
    steps:[
      {id:'s1-guide',repeat:true,trigger:'R.s1.guideArmed===true && R.s1.guideT>=12',say:'调节路面的摩擦系数，点开始释放小车；我们来看看车在不同摩擦系数路面下的运动状态。',audio:'s1-guide'},
      {id:'s1-markOn',repeat:true,trigger:'R.s1.markOn===true',say:'标记打开了。每次小车停住，都会用虚线标出位置，记上第几次。',audio:'s1-markOn'},
      {id:'s1-markOff',repeat:true,trigger:'R.s1.markOff===true',say:'标记清除了。',audio:'s1-markOff'},
      {id:'s1-stopRough',repeat:true,trigger:'R.s1.stopRough===true && R.s1.hPx>0 && R.s1.onFlat===true',say:'小车没滑多远就停了。路面粗糙，阻力大，小车受阻力影响停得越快。',audio:'s1-stopRough'},
      {id:'s1-stopSmooth',repeat:true,trigger:'R.s1.stopSmooth===true && R.s1.hPx>0 && R.s1.onFlat===true',say:'小车滑得远多了。路面光滑，阻力小，小车停得越慢。',audio:'s1-stopSmooth'},
      {id:'s1-chain1',repeat:false,queue:true,trigger:'R.s1.chain1===true',say:'小车从坡顶滑落，到水平路面继续往前滑行一段距离停下。接下来我们减小一点摩擦系数再试试吧。',audio:'s1-chain1'},
      {id:'s1-chain2',repeat:false,queue:true,trigger:'R.s1.chain2===true && R.s1.muFlat>0',say:'你们看这次是不是比第1次滑得更远一点，接下来我们把摩擦系数改为零，再试试吧。',audio:'s1-chain2'},
      {id:'s1-zeroFlat',repeat:false,queue:true,trigger:'R.s1.zeroUniform===true && R.s1.hPx>0',say:'这次，水平路面没有摩擦力了，小车会保持着初速度一直匀速跑下去，直到遇到新作用在它身上的力，迫使它改变现在的运动状态。这就是牛顿第一定律。也叫惯性定律。',audio:'s1-zeroFlat'},
      {id:'s1-chain3',repeat:false,queue:true,trigger:'R.s1.chain3===true',say:'接下来我们把坡度调为零，再推小车试试吧。',audio:'s1-chain3'},
      {id:'s1-chain4',repeat:false,queue:true,trigger:'R.s1.chain4===true',say:'我们来踩下油门，然后再踩下刹车，观察小车从开始刹车到停止的距离。',audio:'s1-chain4'},
      {id:'s1-chain5',repeat:false,queue:true,trigger:'R.s1.chain5===true',say:'接下来我们给小车装上砝码，再试一次吧。',audio:'s1-chain5'},
      {id:'s1-chain6',repeat:false,queue:true,trigger:'R.s1.chain6===true',say:'你们看，这次刹车的距离明显比第1次要长。这是因为小车装上砝码，质量变大了，惯性也变大了，就更难刹停了。',audio:'s1-chain6'},
      {id:'s1-chain7',repeat:false,queue:true,trigger:'R.s1.chain7===true',say:'接下来我们在车前进的路上放置挡块，让车直接撞上挡板，看看会发生什么。',audio:'s1-chain7'},
      {id:'s1-slopeHold',repeat:true,trigger:'R.s1.slopeHold===true',say:'摩擦系数太大了，最大静摩擦顶住了重力，车下不去。轻推一下，克服最大静摩擦，车就动了。',audio:'s1-slopeHold'},
      {id:'s1-dragWeight',repeat:true,trigger:'R.s1.dragWeight===true',say:'我们来给小车装上砝码。',audio:'s1-dragWeight'},
      {id:'s1-dragScale',repeat:true,trigger:'R.s1.dragScale===true',say:'我们拿出测力计水平匀速拖动小车，看看测力计指针有什么变化。',audio:'s1-dragScale'},
      {id:'s1-dragBlock',repeat:true,trigger:'R.s1.dragBlock===true',say:'把挡块放在车的前进方向来阻挡小车的前进',audio:'s1-dragBlock'},
      {id:'s1-dragProbe',repeat:true,trigger:'R.s1.dragProbe===true',say:'拖动测速仪放在任意位置，用来测量小车的瞬时速度',audio:'s1-dragProbe'},
      {id:'s1-detachStay',repeat:true,trigger:'R.s1.detachStay===true',say:'车被快速推走，砝码却留在原地。砝码有惯性，要保持原来的静止状态，所以不跟车走，掉落地面。',audio:'s1-detachStay'},
      {id:'s1-crashFly',repeat:true,trigger:'R.s1.crashFly===true',say:'车突然停住，砝码却停不住，往前滑出小车。砝码具有惯性，保持原来的运动状态，虽然车停了，但它却停不住，滑出小车。',audio:'s1-crashFly'},
      {id:'s1-blockGuide',repeat:false,queue:true,trigger:'R.s1.blockGuide===true',say:'接下来我们用测力计水平匀速拖动小车再试试。',audio:'s1-blockGuide'},
      {id:'s1-muSettle',repeat:true,trigger:'R.s1.muSettle===true',say:'摩擦力系数越大，路面越粗糙。',audio:'s1-muSettle'},
      {id:'s1-muZero',repeat:true,trigger:'R.s1.muZero===true',say:'摩擦力调为零，路面没有摩擦力。',audio:'s1-muZero'},
      {id:'s1-slopeZero',repeat:true,trigger:'R.s1.slopeZero===true',say:'现在我们调成一条水平路面',audio:'s1-slopeZero'},
      {id:'s1-slopeNonZero',repeat:true,trigger:'R.s1.slopeNonZero===true',say:'高度越高，滑得越快越远',audio:'s1-slopeNonZero'},
      {id:'s1-slowOn',repeat:true,trigger:'R.s1.slowOn===true',say:'放慢速度，更好观察',audio:'s1-slowOn'},
      {id:'s1-diagram',repeat:false,trigger:'R.s1.diagram===true',say:'我们来分析一下小车的受力情况吧！',audio:'s1-diagram'},
      {id:'s1-uniformFlat',repeat:false,trigger:'R.s1.hookPull===true && R.s1.onFlat===true',say:'我们看测力计指针稳定在一个数值，这个数值就是拉力。我们拉动小车的瞬间，仔细观察左上方的数值表，我们会发现拉力在车被拉动的瞬间达到最大，然后又回落到稳定的数值。这个最大的拉力值就等于最大静摩擦力。',audio:'s1-uniformFlat'},
      {id:'s1-full',repeat:true,trigger:'R.s1.limitFull===true',say:'这类器材放满啦，拖回顶部器材条删掉一些再放。',audio:'s1-full'},
      {id:'s1-inertia',repeat:true,trigger:'R.s1.inertiaHold===true',say:'推力小，而砝码越多越难甩出去，因为惯性越大。',audio:'s1-inertia'},
      {id:'s1-flip',repeat:true,trigger:'R.s1.flipGrip===true',say:'翻车以后车顶蹭地，摩擦大增。',audio:'s1-flip'},
      {id:'s1-v0',repeat:true,trigger:'R.s1.v0Run===true',say:'同初始速度时，甩不甩只看加速度，与砝码多少无关。',audio:'s1-v0'},
      {id:'s1-breakStatic',repeat:true,trigger:'R.s1.breakStatic===true',say:'物体没运动之前，推力和摩擦力等大，方向相反；当推力超过最大静摩擦力时，物体开始运动，并且此时静摩擦力变为滑动摩擦力，方向不变，数值略小于最大静摩擦力。',audio:'s1-breakStatic'},
      {id:'s1-end',repeat:false,queue:true,trigger:'R.s1.hasStarted===true && R.s1.hasUniformZero===true && R.s1.hasDetached===true && R.s1.hasBraked===true && R.s1.hasProbed===true && R.s1.hasDiagramOn===true && R.s1.hasUniformPull===true',say:'总结一下：阻力越小滑越远，零阻力就永远匀速啦；力是改变运动状态的原因；惯性人人都有，质量衡量它的大小；摩擦力大小看的是压力、接触面的粗糙度。',audio:'s1-end'}
    ],
    errors:[],free:[],tasks:[]
  },

  audios:{
    's1-welcome':'guide/audio/s1-welcome.mp3?v=20261204D53','s1-guide':'guide/audio/s1-guide.mp3?v=20261203D52b',
    's1-stopRough':'guide/audio/s1-stopRough.mp3?v=20261202D48','s1-stopSmooth':'guide/audio/s1-stopSmooth.mp3?v=20261202D48',
    's1-zeroFlat':'guide/audio/s1-zeroFlat.mp3?v=20261204D54','s1-slopeHold':'guide/audio/s1-slopeHold.mp3?v=20261202D48',
    's1-dragWeight':'guide/audio/s1-dragWeight.mp3?v=20261206D60','s1-dragScale':'guide/audio/s1-dragScale.mp3?v=20261206D60',
    's1-dragBlock':'guide/audio/s1-dragBlock.mp3?v=20261202D48','s1-dragProbe':'guide/audio/s1-dragProbe.mp3?v=20261202D48',
    's1-detachStay':'guide/audio/s1-detachStay.mp3?v=20261202D48','s1-crashFly':'guide/audio/s1-crashFly.mp3?v=20261202D48',
    's1-muSettle':'guide/audio/s1-muSettle.mp3?v=20261202D48',
    's1-slopeZero':'guide/audio/s1-slopeZero.mp3?v=20261202D48','s1-slopeNonZero':'guide/audio/s1-slopeNonZero.mp3?v=20261202D48',
    's1-slowOn':'guide/audio/s1-slowOn.mp3?v=20261202D48','s1-diagram':'guide/audio/s1-diagram.mp3?v=20261202D48',
    's1-uniformFlat':'guide/audio/s1-uniformFlat.mp3?v=20261206D60','s1-full':'guide/audio/s1-full.mp3?v=20261202D48',
    's1-inertia':'guide/audio/s1-inertia.mp3?v=20261202D48','s1-flip':'guide/audio/s1-flip.mp3?v=20261202D48',
    's1-v0':'guide/audio/s1-v0.mp3?v=20261202D48','s1-end':'guide/audio/s1-end.mp3?v=20261202D48',
    's1-breakStatic':'guide/audio/s1-breakStatic.mp3?v=20261202D48',
    's1-markOn':'guide/audio/s1-markOn.mp3?v=20261203D51',
    's1-markOff':'guide/audio/s1-markOff.mp3?v=20261204D54','s1-muZero':'guide/audio/s1-muZero.mp3?v=20261204D54',
    's1-chain1':'guide/audio/s1-chain1.mp3?v=20261203D51','s1-chain2':'guide/audio/s1-chain2.mp3?v=20261203D51','s1-chain3':'guide/audio/s1-chain3.mp3?v=20261204D55',
    's1-chain4':'guide/audio/s1-chain4.mp3?v=20261204D55','s1-chain5':'guide/audio/s1-chain5.mp3?v=20261204D55','s1-chain6':'guide/audio/s1-chain6.mp3?v=20261204D55','s1-chain7':'guide/audio/s1-chain7.mp3?v=20261204D55',
    's1-blockGuide':'guide/audio/s1-blockGuide.mp3?v=20261207D62'
  }
};
