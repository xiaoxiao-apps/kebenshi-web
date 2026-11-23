/* content/physics_g8_v1_c8_s1/guide-data.js — 第八章第1节场景1「运动与惯性实验室」clip 表结构接线（C8-D1·2026-11-23）
   设计书 v4 块4 s1-* 表17条全接线；音频文件 D4 供（edge-tts 晓晓·门3文本冻结后合成）——文件缺失暂静音不报错（vB-core play catch 兜底）。
   状态源=window.MRR（core 每 tick 原地 mutate）；引擎轮询 R.mode='motion'。
   触发映射：s1-a1/a2=车停对应μ段脉冲；a3=μ零匀速建立；b1=脱离留原地/b2=急停前飞；c1=推毕/c2=刹车停稳/c3=第三次过探针；
   d1=匀速拉建立/d2=加砝码后首匀速/d3=侧立切换(D2已接电 chk-upright→sideFlip)/d4=滚动分离(D2已接电 chk-lock·btn-film→rollSwitch)/d5=μ改后首匀速/d6=力示意图首开；end=完成度聚合queue。
   P2外推=μ滑杆到0即达(zeroUniform→s1-a3)；P5-P7对比序列=手工三跑(clip c1/c2/c3 均可达)。本表 D2 零改（触发键位 D1 已全接线）。 */
window.C8S1_GUIDE={
  motion:{
    intro:{text:'欢迎来到运动与惯性实验室。这里有一条可以调摩擦的路面和一辆能装砝码的小车，咱们看看运动到底要不要力来维持。',audio:'s1-welcome'},
    steps:[
      {id:'s1-guide',repeat:true,trigger:'R.s1.idle>12 && R.s1.hasStarted!==true',say:'拖下面的分段条改路面摩擦，点开始放车；车跑起来后可以把测速仪拖到任意一点读速度。',audio:'s1-guide'},
      {id:'s1-a1',repeat:true,trigger:'R.s1.stopRough===true',say:'小车在棉布上没滑多远就停了。路面越粗糙，阻力越大，车的运动状态改变得越快。',audio:'s1-a1'},
      {id:'s1-a2',repeat:true,trigger:'R.s1.stopSmooth===true',say:'换到木板上，小车滑得远多了。阻力变小，速度减小得就慢。',audio:'s1-a2'},
      {id:'s1-a3',repeat:false,queue:true,trigger:'R.s1.zeroUniform===true',say:'把阻力一路调到零，小车就一直匀速跑下去，不停了。阻力若真为零，速度就不会减小——牛顿第一定律就是这样实验加推理得来的。',audio:'s1-a3'},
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
      {id:'s1-end',repeat:false,queue:true,trigger:'R.s1.hasStarted===true && R.s1.hasUniformZero===true && R.s1.hasDetached===true && R.s1.hasBraked===true && R.s1.hasProbed===true && R.s1.hasDiagramOn===true && R.s1.hasUniformPull===true',say:'总结一下：阻力越小滑越远，零阻力就永远匀速；力是改变运动状态的原因；惯性人人都有，质量量它的大小；摩擦看压力、粗糙和材料。',audio:'s1-end'}
    ],
    errors:[],free:[],tasks:[]
  },

  audios:{
    's1-welcome':'guide/audio/s1-welcome.mp3?v=20261123D1','s1-guide':'guide/audio/s1-guide.mp3?v=20261123D1',
    's1-a1':'guide/audio/s1-a1.mp3?v=20261123D1','s1-a2':'guide/audio/s1-a2.mp3?v=20261123D1','s1-a3':'guide/audio/s1-a3.mp3?v=20261123D1',
    's1-b1':'guide/audio/s1-b1.mp3?v=20261123D1','s1-b2':'guide/audio/s1-b2.mp3?v=20261123D1',
    's1-c1':'guide/audio/s1-c1.mp3?v=20261123D1','s1-c2':'guide/audio/s1-c2.mp3?v=20261123D1','s1-c3':'guide/audio/s1-c3.mp3?v=20261123D1',
    's1-d1':'guide/audio/s1-d1.mp3?v=20261123D1','s1-d2':'guide/audio/s1-d2.mp3?v=20261123D1','s1-d3':'guide/audio/s1-d3.mp3?v=20261123D1',
    's1-d4':'guide/audio/s1-d4.mp3?v=20261123D1','s1-d5':'guide/audio/s1-d5.mp3?v=20261123D1','s1-d6':'guide/audio/s1-d6.mp3?v=20261123D1',
    's1-end':'guide/audio/s1-end.mp3?v=20261123D1'
  }
};
