/* guide-data.js — C9 实验1「水管沙盒+压强计」语音引导数据（R17a·2026-12-20·版本戳 20261220C9R19a（R19a＝戳行仅升·引导内容零改动；R17a＝戳行仅升·引导内容零改动；上轮 R16b＝戳行仅升；R15a-T2(19-2)：全部 12 条 trigger 增 &&R.s1.deepOn!==true 闸＝deep.on 期间事件字幕抑制单源——不重发新句·隐条沿用 core hideCaptionBar（18-3）·exitDeep 后 deepOn=false 自动恢复·vB-core 零碰；文案/clip 结构零改动·音频仍待蔡总核（门3·禁合成））
 * 结构照 c8_s1/guide-data.js 契约：window.C9S1_GUIDE={fluid:{intro,steps}}；状态源=window.MRR（core 每 tick 原地 mutate）。
 * 只落文本（禁合成音频）：audios 空表 → vB-core 播放失败自动退化为字幕文本排期（4.2字/秒），零 404 零 console 错；音频待蔡总核定再配。
 * 实验1十步引导链（T9·queue:true 续条）：拼管→注水→塞口→探头方向→深度扫描→换密度→异形对照→液柱推导→变径通流→风机气体。
 * intro 文案=设计书 v3 clip 表 s1-welcome 逐字：「欢迎来到液体压强探究馆。」
 * ┌ clip 表（id / trigger 状态门 / 音频）——音频列全部=待蔡总核（禁合成）
 * │ s1-c1  R.s1.netPieces>=3&&waterIn===0        │ 待核
 * │ s1-c2  waterIn>0.3&&balanced                 │ 待核
 * │ s1-c3  plugged>=1                           │ 待核
 * │ s1-c4  probeSub                             │ 待核
 * │ s1-c5  probeDeep                            │ 待核
 * │ s1-c6  density!==1000&&probeSub             │ 待核
 * │ s1-c7  vesselPreset&&probeN>=2              │ 待核
 * │ s1-c8  deriveOn                             │ 待核
 * │ s1-c9  ventFlow（R1a-T3 改自拼变径口径：细直管在场＋流动中）│ 待核
 * │ s1-c10 gasMode&&fanRun（尾条折入工具玩法P10）│ 待核
 * │ E1-P11 深水槽（R1a-T7 登记）：语音复用 s1-c4/s1-c5 触发点（探头入水/深度扫描同文案），不新增 clip；水位电平=RS.deepOn/deepHoles/deepRefilling 已接 MRR 备用 │ 待核
 * │ s1-valve/s1-overflow repeat:true 补充条      │ 待核
 * └──────────────────────────────── */
window.C9S1_GUIDE={
  fluid:{
    intro:{text:'欢迎来到液体压强探究馆。'},
    steps:[
      {id:'s1-c1',queue:true,trigger:'R.s1.netPieces>=3&&R.s1.waterIn===0&&R.s1.deepOn!==true',
       say:'管道拼好了，管内还是空的。看屏幕右侧的注水拨杆：按住左边这一档，水就进管道，松手它会弹回中间停下；往右拨到底会卡住，水一直流。'},
      {id:'s1-c2',queue:true,trigger:'R.s1.waterIn>0.3&&R.s1.balanced===true&&R.s1.deepOn!==true',
       say:'注意看：连通的管子里，水面总是一样高，这就是连通器原理。现在从托盘拖一个管塞，把某个开放的管口塞住试试。'},
      {id:'s1-c3',queue:true,trigger:'R.s1.plugged>=1&&R.s1.deepOn!==true',
       say:'塞住的一侧，水面被封在塞入时的高度。接下来从左下角的坞里拖出压强计，放进有水的管子里测一测。'},
      {id:'s1-c4',queue:true,trigger:'R.s1.probeSub===true&&R.s1.deepOn!==true',
       say:'压强计屏上的数就是这里的水压强，单位帕斯卡。选中压强计，在右侧面板点朝上、朝下、朝侧按钮——同一深度，读数都一样。'},
      {id:'s1-c5',queue:true,trigger:'R.s1.probeDeep===true&&R.s1.deepOn!==true',
       say:'拖着探头往更深处走走看：越深，读数越大——液体压强随深度增加。'},
      {id:'s1-c6',queue:true,trigger:'R.s1.density!==1000&&R.s1.probeSub===true&&R.s1.deepOn!==true',
       say:'换成盐水或酒精，密度变了，同一深度的压强也跟着变。再点「对照容器」看看：矮宽盘和细高柱装同质量的水。'},
      {id:'s1-c7',queue:true,trigger:'R.s1.vesselPreset===true&&R.s1.probeN>=2&&R.s1.deepOn!==true',
       say:'两个形状不同的容器，同深度压强计读数相同——液体压强只跟深度和密度有关，跟容器形状无关。接着点「推导」，看 p=ρgh 是怎么一步步来的。'},
      {id:'s1-c8',queue:true,trigger:'R.s1.deriveOn===true&&R.s1.deepOn!==true',
       say:'取探头正上方的液柱：重力 G=ρShg，底面压力 F=G，除以底面积 S，得 p=F/S=ρgh——解析值和计读数完全一致。接下来，自己拼一个变窄通道。'},
      {id:'s1-c9',queue:true,trigger:'R.s1.ventFlow===true&&R.s1.deepOn!==true',
       say:'用粗管和细管自己拼出变窄通道，水流过窄的地方，粒子挤得更密跑得更快，而压强计在窄处读数反而更小。在液体中，流速越大的位置压强越小。最后点「气体模式」：抽掉水，装上风机，研究气体。'},
      {id:'s1-c10',queue:true,trigger:'R.s1.gasMode===true&&R.s1.fanRun===true&&R.s1.deepOn!==true',
       say:'风机把空气送进管道，风越大流速越快，风声音调也越高。你还可以用慢放0.2×看细节、开关色阶和粒子层、放最多三个压强计对比读数。实验1探究完成，随时可以重置再玩。'},
      {id:'s1-valve',repeat:true,trigger:'R.s1.valveOpen===true&&R.s1.deepOn!==true',
       say:'拨杆离开中间档位，水开始注入管道。开多久，进多少水。'},
      {id:'s1-overflow',repeat:true,trigger:"R.s1.stateMain==='OVERFLOW'&&R.s1.deepOn!==true",
       say:'水从低处开口溢出来了，沿管壁外侧流下，在地面汇成水洼。'}
    ],
    audios:{}
  }
};
