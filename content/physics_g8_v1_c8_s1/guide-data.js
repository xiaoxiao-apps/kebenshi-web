/* content/physics_g8_v1_c8_s1/guide-data.js — 第八章第1节场景1「运动与惯性实验室」clip 表结构接线（C8-D1·2026-11-23；D7·2026-11-24轮3增2条）
   设计书 v4 块4 s1-* 表17条全接线；音频文件 D4 供（edge-tts 晓晓·门3文本冻结后合成）——文件缺失暂静音不报错（vB-core play catch 兜底）。
   D7 轮3新增：s1-tap＝坡≠0静持时start自动轻推v0≈0.3（变更单轮3#9钦定文本）；s1-full＝器材满员（上限6/2/1）静默拒绝时语音一句（轮3#2）——
   两条mp3主会话结算供，暂静音不报错。
   D11 轮7新增：s1-inertia＝多载（≥2枚）弱推不甩（inertiaHold脉冲＝推毕时wN≥2且未脱离·轮7#5「砝码越多越难甩出去，因为惯性越大」）；
   s1-flip＝倒置勾上瞬间（flipGrip脉冲·轮7#6 μ_eff=μ路+0.6「翻车以后车顶蹭地，摩擦大增，车很快就被拦住了」）——两条mp3主会话结算供，暂静音不报错。
   D13 轮8新增：s1-v0＝双模下拉v0模推毕（v0Run脉冲·轮8#6「同初始速度时，甩不甩只看加速度，与砝码多少无关。」）——mp3主会话结算供，暂静音不报错。
   D20 轮15新增：s1-grip＝持住态μ滑杆变动（grip脉冲·轮15#2「静摩擦会自己调节大小，μ只决定它的上限。」配抓力储备双色条）——mp3主会话结算供，暂静音不报错。
   状态源=window.MRR（core 每 tick 原地 mutate）；引擎轮询 R.mode='motion'。
   触发映射：s1-a1/a2=车停对应μ段脉冲；a3=μ零匀速建立；tap=坡≠0静持轻推；b1=脱离留原地/b2=急停前飞；c1=推毕/c2=刹车停稳/c3=第三次过探针；
   d1=匀速拉建立/d2=加砝码后首匀速/d3=倒置切换(D7⑦ chk-upright→sideFlip)/d4=滚动分离(chk-lock→rollSwitch)/d5=μ改后首匀速/d6=力示意图首开；
   full=器材满员；end=完成度聚合queue。
   P2外推=μ滑杆到0即达(zeroUniform→s1-a3)；P5-P7对比序列=手工三跑(clip c1/c2/c3 均可达)。既有17条文本/触发键位零改（门3冻结·音频已供）。
   D46轮41项①（蔡总 12-01 16:36 定稿文案）：intro.text 换新欢迎词（逐字·文本不含停顿符——停顿由 mp3 自带）；audios['s1-welcome'] 戳 bump ?v=20261201D46（新mp3已入库：蔡总12-01 16:36定稿文案·晓晓两段+2s静音拼接16.39s·48kbps 24kHz mono·禁再动音频文件）；其余22条 clip/trigger/戳 零改。 */
window.C8S1_GUIDE={
  motion:{
    intro:{text:'欢迎来到运动与惯性实验室，在这里，我们将和大家一起揭秘运动与惯性的奥秘，跟我来吧！首先，我们调节两段路面的摩擦力系数，然后点击开始',audio:'s1-welcome'},
    steps:[
      {id:'s1-guide',repeat:true,trigger:'R.s1.idle>12 && R.s1.hasStarted!==true',say:'拖下面的分段条改路面摩擦，点开始放车；车跑起来后可以把测速仪拖到任意一点读速度。',audio:'s1-guide'},
      {id:'s1-a1',repeat:true,trigger:'R.s1.stopRough===true',say:'小车在棉布上没滑多远就停了。路面越粗糙，阻力越大，车的运动状态改变得越快。',audio:'s1-a1'},
      {id:'s1-a2',repeat:true,trigger:'R.s1.stopSmooth===true',say:'换到木板上，小车滑得远多了。阻力变小，速度减小得就慢。',audio:'s1-a2'},
      {id:'s1-a3',repeat:false,queue:true,trigger:'R.s1.zeroUniform===true',say:'把阻力一路调到零，小车就一直匀速跑下去，不停了。阻力若真为零，速度就不会减小——牛顿第一定律就是这样实验加推理得来的。',audio:'s1-a3'},
      {id:'s1-tap',repeat:true,trigger:'R.s1.tap===true',say:'轻推一下，克服最大静摩擦，车就动了。',audio:'s1-tap'},
      {id:'s1-b1',repeat:true,trigger:'R.s1.detachStay===true',say:'车被推走了，砝码却留在原地。砝码原来静止，由于惯性要保持静止，所以不跟车走。',audio:'s1-b1'},
      {id:'s1-b2',repeat:true,trigger:'R.s1.crashFly===true',say:'车突然停住，砝码反而向前飞。砝码原来跟着车运动，车停了它由于惯性还要往前。',audio:'s1-b2'},
      {id:'s1-c1',repeat:true,trigger:'R.s1.pushDone===true',say:'同样的推力，装砝码越多的车速度长得越慢、最后匀速越小。质量越大惯性越大，运动状态越难改变。',audio:'s1-c1'},
      {id:'s1-c2',repeat:true,trigger:'R.s1.brakeStop===true',say:'同样的速度、同样的刹车力，越重的车滑得越远才停。质量大惯性大，想让它停下来更难。',audio:'s1-c2'},
      {id:'s1-c3',repeat:true,trigger:'R.s1.probeThird===true',say:'注意坡底测速仪：不同砝码数读数一样。重力和摩擦都随质量变大，效果抵消；质量的影响要在同推力或同刹车力下才看得出来。',audio:'s1-c3'},
      {id:'s1-d1',repeat:true,trigger:'R.s1.uniformPull===true',say:'只有拉着车匀速走，测力计读数才稳定，而且正好等于摩擦力。匀速就是平衡状态，拉力和摩擦二力平衡。',audio:'s1-d1'},
      {id:'s1-d2',repeat:true,trigger:'R.s1.weightPullUniform===true',say:'加了砝码摩擦力读数变大，可速度减小的快慢没变。摩擦随压力变大，但摩擦与质量的比值不变。',audio:'s1-d2'},
      {id:'s1-d3',repeat:true,trigger:'R.s1.sideFlip===true',say:'侧放立放读数一样，快拉慢拉减速度也一样。滑动摩擦不看接触面积，也不看速度。',audio:'s1-d3'},
      {id:'s1-d4',repeat:true,trigger:'R.s1.rollSwitch===true',say:'轮子抱死改成滚动，阻力读数骤减；换成油膜气垫几乎为零。变滑动为滚动、让接触面分离，都能减摩擦。',audio:'s1-d4'},
      {id:'s1-d5',repeat:true,trigger:'R.s1.muUniform===true',say:'压力相同，把μ拖得越粗糙读数越大。粗糙程度是摩擦的因素；材料也影响摩擦，比如冰面就比橡胶面滑得多。',audio:'s1-d5'},
      {id:'s1-d6',repeat:false,trigger:'R.s1.diagram===true',say:'打开力示意图：重力向下、支持力垂直接触面、摩擦力逆着相对滑动方向。坡上支持力不做功但一直在。',audio:'s1-d6'},
      {id:'s1-grip',repeat:true,trigger:'R.s1.grip===true',say:'静摩擦会自己调节大小，μ只决定它的上限。',audio:'s1-grip'},
      {id:'s1-full',repeat:true,trigger:'R.s1.limitFull===true',say:'这类器材放满啦，拖回顶部器材条删掉一些再放。',audio:'s1-full'},
      {id:'s1-inertia',repeat:true,trigger:'R.s1.inertiaHold===true',say:'砝码越多越难甩出去，因为惯性越大。',audio:'s1-inertia'},
      {id:'s1-flip',repeat:true,trigger:'R.s1.flipGrip===true',say:'翻车以后车顶蹭地，摩擦大增，车很快就被拦住了。',audio:'s1-flip'},
      {id:'s1-v0',repeat:true,trigger:'R.s1.v0Run===true',say:'同初始速度时，甩不甩只看加速度，与砝码多少无关。',audio:'s1-v0'},
      {id:'s1-end',repeat:false,queue:true,trigger:'R.s1.hasStarted===true && R.s1.hasUniformZero===true && R.s1.hasDetached===true && R.s1.hasBraked===true && R.s1.hasProbed===true && R.s1.hasDiagramOn===true && R.s1.hasUniformPull===true',say:'总结一下：阻力越小滑越远，零阻力就永远匀速；力是改变运动状态的原因；惯性人人都有，质量量它的大小；摩擦看压力、粗糙和材料。',audio:'s1-end'}
    ],
    errors:[],free:[],tasks:[]
  },

  audios:{
    's1-welcome':'guide/audio/s1-welcome.mp3?v=20261201D46','s1-guide':'guide/audio/s1-guide.mp3?v=20261123D1',
    's1-a1':'guide/audio/s1-a1.mp3?v=20261123D1','s1-a2':'guide/audio/s1-a2.mp3?v=20261123D1','s1-a3':'guide/audio/s1-a3.mp3?v=20261123D1',
    's1-b1':'guide/audio/s1-b1.mp3?v=20261123D1','s1-b2':'guide/audio/s1-b2.mp3?v=20261123D1',
    's1-c1':'guide/audio/s1-c1.mp3?v=20261123D1','s1-c2':'guide/audio/s1-c2.mp3?v=20261123D1','s1-c3':'guide/audio/s1-c3.mp3?v=20261123D1',
    's1-d1':'guide/audio/s1-d1.mp3?v=20261123D1','s1-d2':'guide/audio/s1-d2.mp3?v=20261123D1','s1-d3':'guide/audio/s1-d3.mp3?v=20261123D1',
    's1-d4':'guide/audio/s1-d4.mp3?v=20261123D1','s1-d5':'guide/audio/s1-d5.mp3?v=20261123D1','s1-d6':'guide/audio/s1-d6.mp3?v=20261123D1',
    's1-tap':'guide/audio/s1-tap.mp3?v=20261124D7','s1-full':'guide/audio/s1-full.mp3?v=20261124D7',
    's1-inertia':'guide/audio/s1-inertia.mp3?v=20261125D11','s1-flip':'guide/audio/s1-flip.mp3?v=20261125D11',
    's1-v0':'guide/audio/s1-v0.mp3?v=20261125D13',
    's1-grip':'guide/audio/s1-grip.mp3?v=20261126D20',
    's1-end':'guide/audio/s1-end.mp3?v=20261123D1'
  }
};
