/* guide-data.js — C9 实验2「大气压探究馆」语音引导数据（R25a·2026-12-22·版本戳 20261222C9R25a·新建：门3解禁落地 29-1/T2——s2 引导链从零接线）
 * 结构照 c9_s1/guide-data.js 契约：window.C9S2_GUIDE={atmos:{intro,steps},audios}；状态源=window.MRR={mode:'atmos',s2:RS}（core 每 tick 原地 mutate）。
 * 音频（已合成落盘 c3a7f1a·afinfo 时长审计零截断）：audios 10 条=guide/audio/*.mp3·?v=20261222C9R25a；vB-core playClip(id)→new Audio(AUDIOS[id])。
 * say 文案逐字取自 /tmp/c9_voice_all.json say 字段（=前端字幕+mp3 同文·续条引导词已并·node 生成禁手抄）；intro 文案=s2-welcome 逐字。
 * ┌ clip 表（id / trigger 状态门 / 音频）——音频列全部=已合成 c3a7f1a
 * │ s2-guide event:click:#btn-start（点开始实验即播·c3s2 event 先例·repeat:true 再点再播）      │ 已合成 c3a7f1a
 * │ s2-a1  R.s2.inverted&&settled（倒转动画完+液柱落定·RS.settled=S.settled&&phase!=='fall'）   │ 已合成 c3a7f1a
 * │ s2-a2  R.s2.inverted&&|tiltDeg|>10&&settled（倾斜过阈·回正防重复=repeat 口径照 s1-valve）    │ 已合成 c3a7f1a
 * │ s2-a3  R.s2.inverted&&(thick>0.01|||depth-0.5|>0.01)&&settled（DEPTH_DEF=0.5 实读·粗管/插深动过）│ 已合成 c3a7f1a
 * │ s2-a5  R.s2.inverted&&density<=1.05&&settled（密度滑到水档·RHO_MIN=1.0 实读+容差防抖）        │ 已合成 c3a7f1a
 * │ s2-a6  R.s2.lidSealed&&plugOpen（气压计配置=盖密封+顶塞开）                                  │ 已合成 c3a7f1a
 * │ s2-a7  R.s2.lidSealed&&plugOpen&&altM>0&&settled（海拔滑杆上高原·气压计语境守卫）             │ 已合成 c3a7f1a
 * │ s2-a8  R.s2.showMol&&inverted&&settled（分子层开·倒置语境守卫）                              │ 已合成 c3a7f1a
 * │ s2-end after:s2-a8@24000（链尾收束·a8 mp3 实读 22.44s+1.56s 余量=24000ms·queue:true 在播再排）│ 已合成 c3a7f1a
 * └──────────────────────────────── */
window.C9S2_GUIDE={
  atmos:{
    intro:{text:"欢迎来到大气压探究馆。",audio:'s2-welcome'},
    steps:[
      {id:"s2-guide",audio:"s2-guide",repeat:true,trigger:"event:click:#btn-start",
       say:"默认是托里拆利配置，点底部的开始实验，看管子倒转、液柱慢慢落的全过程动画。"},
      {id:"s2-a1",audio:"s2-a1",queue:true,trigger:"R.s2.inverted===true&&R.s2.settled===true",
       say:"管子倒过来，液面降了一段就不动了，高度差正好七百六十毫米。管顶是真空，管外是大气，是大气压托住了这段液柱，大气压的数值就等于它产生的压强。接下来，把管子斜过来试试。"},
      {id:"s2-a2",audio:"s2-a2",repeat:true,trigger:"R.s2.inverted===true&&Math.abs(R.s2.tiltDeg)>10&&R.s2.settled===true",
       say:"把管子斜过来，液柱变长了，可竖直方向的高度差一点没变。托里拆利实验里，倾斜不影响高度差，它只跟当时的大气压有关。接下来，换粗管、调插入深度再试。"},
      {id:"s2-a3",audio:"s2-a3",queue:true,trigger:"R.s2.inverted===true&&(R.s2.thick>0.01||Math.abs(R.s2.depth-0.5)>0.01)&&R.s2.settled===true",
       say:"换粗一点的管子，或者插得深一点浅一点，高度差还是不变。大气压托的是竖直高度，跟管子粗细、插入深度都无关。接下来，把密度滑到水这一档看看彩蛋。"},
      {id:"s2-a5",audio:"s2-a5",queue:true,trigger:"R.s2.inverted===true&&R.s2.density<=1.05&&R.s2.settled===true",
       say:"密度滑到水这一档，液柱猛地升高，一米的管子整个被水充满，真空段都没了。原来托住大气压需要十米高的水柱，管子根本不够长，这就是实验里用水银不用水的原因。接下来，盖上盆盖、打开管顶，换成气压计配置。"},
      {id:"s2-a6",audio:"s2-a6",queue:true,trigger:"R.s2.lidSealed===true&&R.s2.plugOpen===true",
       say:"现在盖上盆盖、打开管顶，装置变成自制气压计。盆里封着一团空气，它和外面大气压不一样时，就把液柱顶高或压低，液柱高度成了气压的读数。接下来，拖海拔滑杆把装置搬上高原。"},
      {id:"s2-a7",audio:"s2-a7",queue:true,trigger:"R.s2.lidSealed===true&&R.s2.plugOpen===true&&R.s2.altM>0&&R.s2.settled===true",
       say:"把装置搬上高原，外面的空气分子变稀了，气压变小，气压计液柱升高；标牌显示水的沸点也降了，不到九十度就开，所以高原煮面要用压力锅。海拔三千米以内，每升高十米大气压大约减小一百帕。接下来，按下显示分子运动按钮，看看微观世界。"},
      {id:"s2-a8",audio:"s2-a8",queue:true,trigger:"R.s2.showMol===true&&R.s2.inverted===true&&R.s2.settled===true",
       say:"看这些小人儿一样的分子，橙色的是盆里封住的，蓝色的是外面的空气。它们一刻不停乱撞，撞在液面上就是气压；哪边分子密、撞得欢，哪边压强就大，箭头指出现在哪边占上风。管顶那段真空里一个分子都没有，真空就是这个空空的样子。"},
      {id:"s2-end",audio:"s2-end",queue:true,trigger:"after:s2-a8@24000",
       say:"总结一下，大气压确实存在而且很大，标准大气压约等于一点零一三乘十的五次方帕，能托起七百六十毫米水银柱；托里拆利实验里倾斜、粗细、深浅都不变，只有进空气才变小；海拔越高气压越小，沸点也跟着降低。实验2探究完成，随时可以重置再玩。"}
    ]
  },
  audios:{
    "s2-welcome":'guide/audio/s2-welcome.mp3?v=20261222C9R25a',
    "s2-guide":'guide/audio/s2-guide.mp3?v=20261222C9R25a',
    "s2-a1":'guide/audio/s2-a1.mp3?v=20261222C9R25a',
    "s2-a2":'guide/audio/s2-a2.mp3?v=20261222C9R25a',
    "s2-a3":'guide/audio/s2-a3.mp3?v=20261222C9R25a',
    "s2-a5":'guide/audio/s2-a5.mp3?v=20261222C9R25a',
    "s2-a6":'guide/audio/s2-a6.mp3?v=20261222C9R25a',
    "s2-a7":'guide/audio/s2-a7.mp3?v=20261222C9R25a',
    "s2-a8":'guide/audio/s2-a8.mp3?v=20261222C9R25a',
    "s2-end":'guide/audio/s2-end.mp3?v=20261222C9R25a'
  }
};
