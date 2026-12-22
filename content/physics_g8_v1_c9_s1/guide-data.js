/* guide-data.js — C9 实验1「深水槽+管道拼接」语音引导数据（R28a·2026-12-22·版本戳 20261222C9R28a（R28a-T1：主线12条 queue 键全摘＝打断语义（蔡总 12-22 22:20 铁律「语音播报一定要有时效性，跟着动作流程来，上一条没播报完不要排队，直接结束播报当下的」）——引擎 playClip 开头 stopAudio()＝新事件派发即掐旧播新·引擎零碰；after: 延时条 s1-d4 trigger 字面零改（收束衔接非排队·用户中途动作照样被新事件打断）·repeat 自由条零改（本就打断语义）·say/intro/text/audios 映射逐字零改。沿革 R26a-T3：引导链全量重写＝路线B两幕制 20 条——幕1深水（d1~d7 主线＋df1~df3 自由 repeat）＋幕2管道拼接（p1~p5 主线＋valve/overflow/vessel/multi 自由 repeat）·trigger 状态门全走 RS（R26a-T2 新4字段 deepProbeIn/deepProbeM/shapeChanged/atmChanged 单源现算）·say 逐字=派单/R26a-语音文本.json screen 字段（node 生成禁手抄）·旧链 s1-c1..s1-c10 全删清零（mp3 已删 9c8c252）·intro=s1-welcome 全文）
 * 结构照 c8_s1/guide-data.js 契约：window.C9S1_GUIDE={fluid:{intro,steps},audios}；audios 顶层（vB-core 契约：AUDIOS=window.GUIDE_DATA.audios 顶层读口）；状态源=window.MRR（core 每 tick 原地 mutate）。
 * 音频：audios 20 条=guide/audio/*.mp3（9c8c252 落盘·afinfo 时长审计零截断）·?v= 保持 mp3 落盘时戳（mp3 零碰·R27a 豁免先例）；vB-core playClip(id)→new Audio(AUDIOS[id])。
 * after 口径（engine-core 实读）：sched 锚点=firedReal（依赖条音频真起播时刻）→ @值=依赖条实测时长+追加延时；s1-d4=after:s1-d3@22300（d3 实测 20.256s＋2s 追加≈22.26s·R28a 起无排队兜底＝到点即派发·在播条目被掐断＝打断语义）。
 * R28a：打断语义（蔡总 22:20 铁律·语音不排队新播报掐旧）——型列「打断」=无 queue 键·playClip 前置 stopAudio 即掐旧播新；「repeat」=自由条本就同款语义。
 * ┌ clip 表（id / trigger 状态门 / 型）
 * │ s1-d1   deepOn&&deepHoles>=2（≥2孔开·喷射对比）                    │ 打断
 * │ s1-d2   deepOn&&deepProbeIn（深水水样探头在场·RS 新字段）           │ 打断
 * │ s1-d3   deepOn&&deepProbeM>=0.6（针尖≥0.6m·越深读数越大）           │ 打断
 * │ s1-d4   after:s1-d3@22300（同深不同位·d3 播完+2s）                  │ 打断
 * │ s1-d5   deepOn&&shapeChanged&&deepProbeIn（异形对照·RS 新字段）     │ 打断
 * │ s1-d6   deepOn&&density!==1000&&deepProbeIn（换液体）               │ 打断
 * │ s1-d7   deepOn&&deriveOn（液柱推导）                                │ 打断
 * │ s1-p1   deepOn===false（进管道拼接场）                              │ 打断
 * │ s1-p2   deepOn===false&&waterIn>0.3&&balanced（U形管连通器）        │ 打断
 * │ s1-p3   deepOn===false&&plugged>=1（管塞破连通）                    │ 打断
 * │ s1-p4   deepOn===false&&ventFlow（变窄通道·细直管+流动）            │ 打断
 * │ s1-p5   deepOn===false&&gasMode&&fanRun（风机气体）                 │ 打断
 * │ s1-df1  deepOn&&deepRefilling（回满中）                             │ repeat
 * │ s1-df2  deepOn&&atmChanged（大气压滑杆离标准值·RS 新字段）          │ repeat
 * │ s1-df3  deepOn&&probeN>=3（深水三表）                               │ repeat
 * │ s1-valve    deepOn===false&&valveOpen（拨杆注水）                   │ repeat
 * │ s1-overflow deepOn===false&&stateMain==='OVERFLOW'（溢流）          │ repeat
 * │ s1-vessel   deepOn===false&&vesselPreset（对照容器）                │ repeat
 * │ s1-multi    deepOn===false&&probeN>=3（沙盒三表）                   │ repeat
 * └──────────────────────────────── */
window.C9S1_GUIDE={
  fluid:{
    intro:{text:"欢迎来到液体压强探究馆。你现在面对的是一个两米深的探究池，左边有深度标尺，每半米一格。池壁右侧有三个孔，深度分别是零点二米、零点五米、零点八米，每个孔上有一个红色手轮阀门。先猜猜看，三个孔同时打开，哪个孔的水喷得最远？动手拧开手轮试试。",audio:'s1-welcome'},
    steps:[
      {id:"s1-d1",audio:"s1-d1",trigger:"R.s1.deepOn===true&&R.s1.deepHoles>=2",
       say:"看清楚了吧，越深的孔，水喷得越远、射得越猛，最下面那个孔的水流最急、落点也最远。水越深，压强越大，这就是液体压强的第一条规律。但光看喷射不够精确，咱们来量一量。看左下角那个压强计图标，把它拖到水里去。"},
      {id:"s1-d2",audio:"s1-d2",trigger:"R.s1.deepOn===true&&R.s1.deepProbeIn===true",
       say:"好，表盘上的数就是这里的压强，单位帕斯卡。现在拖着它往更深处走，盯着指针看。"},
      {id:"s1-d3",audio:"s1-d3",trigger:"R.s1.deepOn===true&&R.s1.deepProbeM>=0.6",
       say:"越深读数越大，跟刚才喷得越远完全对应。再试试，把压强计拖到同一深度的不同位置，左边的、右边的、靠近孔的、远离孔的，读数变不变？不变。同一深度，不管在池子里哪个位置，压强都一样大。"},
      {id:"s1-d4",audio:"s1-d4",trigger:"after:s1-d3@22300",
       say:"那池子的形状影不影响呢？看右边面板，点异形，或者拖上底、下底、拉伸滑杆，把池子捏成别的形状。"},
      {id:"s1-d5",audio:"s1-d5",trigger:"R.s1.deepOn===true&&R.s1.shapeChanged===true&&R.s1.deepProbeIn===true",
       say:"池子形状变了，可同一深度的压强读数纹丝不动。液体压强跟容器长什么样没关系，只跟深度和液体密度有关。那密度呢？在右边把液体换成盐水或者酒精，探头放回同一深度看看。"},
      {id:"s1-d6",audio:"s1-d6",trigger:"R.s1.deepOn===true&&R.s1.density!==1000&&R.s1.deepProbeIn===true",
       say:"同一深度，盐水读数比水大，酒精比水小。液体越密，压强越大。到这两条规律都齐了，压强只看深度和密度。那公式怎么来的？点底部的推导按钮，咱们一步步推出来。"},
      {id:"s1-d7",audio:"s1-d7",trigger:"R.s1.deepOn===true&&R.s1.deriveOn===true",
       say:"取探头正上方那段水柱，重力等于密度乘底面积乘高度乘g，除以底面积，剩下密度乘g乘高度，就是p等于ρ乘g乘h，跟你量出来的完全一致。到这，液体压强的规律你全探究完了，只看深度和密度。不过液体还有一个神奇的本领——水流动起来的时候，压强会怎么变？点左上角的管道拼接，咱们去拼管子接着探。"},
      {id:"s1-p1",audio:"s1-p1",trigger:"R.s1.deepOn===false",
       say:"现在到了管道拼接场。左边托盘里有直管、九十度弯管、三通、漏斗、管塞，还有压强计和风机。先拼一个U形管：两根竖管、一根横管，用九十度弯管连起来，拖到格子上会咔哒吸附。拼好后，按住右边面板注水拨杆的左档，水就进管道；松手弹回停下；往右拨到底卡住，水一直流。"},
      {id:"s1-p2",audio:"s1-p2",trigger:"R.s1.deepOn===false&&R.s1.waterIn>0.3&&R.s1.balanced===true",
       say:"看，U形管两根竖管里的水面总是一样高，不管注多少水都一样，这就叫连通器。家里水壶的壶嘴跟壶身水面总是平的，船闸、锅炉水位计用的都是这个道理。现在从托盘拖一个管塞，把某个敞开的管口塞住试试。"},
      {id:"s1-p3",audio:"s1-p3",trigger:"R.s1.deepOn===false&&R.s1.plugged>=1",
       say:"塞住的那一侧水面被封住了，不再跟另一边齐平。连通器的条件是上端开口、底部连通，堵住一个口，条件就破坏了。拔开管塞，水面又齐平了。接下来玩个更高级的：从托盘拖出漏斗，在漏斗的细口那头接上一根直管，这根管会自动变成细管，一条变窄通道就拼好了。再把拨杆往右拨到卡住，让水一直流，然后把压强计分别放在粗管和细管里，比比读数。"},
      {id:"s1-p4",audio:"s1-p4",trigger:"R.s1.deepOn===false&&R.s1.ventFlow===true",
       say:"看仔细了：水流过窄的地方，粒子挤得更密、跑得更快；可压强计放在窄处，读数反而更小。记住这个反直觉的结论——流体中，流速越大的位置，压强越小。飞机的机翼能飞上天、火车站台的安全线，靠的都是这个道理。接下来，把风机装到管道上，打开吹风，看看气体是不是也这样。"},
      {id:"s1-p5",audio:"s1-p5",trigger:"R.s1.deepOn===false&&R.s1.gasMode===true&&R.s1.fanRun===true",
       say:"风机把管道里的水推走了，现在管子里流动的是气体。看，风粒子沿着管跑，风越大流速越快，风声音调也越高；管子窄的地方，气体照样挤密提速、压强更小。气体跟液体守同一条道理——流速越大，压强越小。你还可以用慢放零点二倍看细节、开关色阶和粒子层、最多拖三个压强计对比读数；想回深水槽，点托盘里的深水槽图标就行。"},
      {id:"s1-df1",audio:"s1-df1",repeat:true,trigger:"R.s1.deepOn===true&&R.s1.deepRefilling===true",
       say:"水位在连续回升，恢复到满池。"},
      {id:"s1-df2",audio:"s1-df2",repeat:true,trigger:"R.s1.deepOn===true&&R.s1.atmChanged===true",
       say:"大气压调小了，你看背景在变暗，压强计拿到水面上方会读到这个值。不过水里的压强是表压，不受大气压影响。"},
      {id:"s1-df3",audio:"s1-df3",repeat:true,trigger:"R.s1.deepOn===true&&R.s1.probeN>=3",
       say:"最多能放三个压强计，放在不同深度，一眼对比读数。"},
      {id:"s1-valve",audio:"s1-valve",repeat:true,trigger:"R.s1.deepOn===false&&R.s1.valveOpen===true",
       say:"拨杆离开中间档位，水开始注入管道。开多久，进多少水。"},
      {id:"s1-overflow",audio:"s1-overflow",repeat:true,trigger:"R.s1.deepOn===false&&R.s1.stateMain==='OVERFLOW'",
       say:"水从低处开口溢出来了，沿管壁外侧流下，在地面汇成水洼。"},
      {id:"s1-vessel",audio:"s1-vessel",repeat:true,trigger:"R.s1.deepOn===false&&R.s1.vesselPreset===true",
       say:"两个形状不同的容器，矮宽盘和细高柱，装了同样多的水。拖两个压强计分别放到同一深度，读数一样大。液体压强跟容器形状无关，跟水多水少无关。"},
      {id:"s1-multi",audio:"s1-multi",repeat:true,trigger:"R.s1.deepOn===false&&R.s1.probeN>=3",
       say:"场上最多三个压强计，放在不同位置对比读数。"}
    ]
  },
  audios:{
    "s1-welcome":'guide/audio/s1-welcome.mp3?v=20261222C9R26a',
    "s1-d1":'guide/audio/s1-d1.mp3?v=20261222C9R26a',
    "s1-d2":'guide/audio/s1-d2.mp3?v=20261222C9R26a',
    "s1-d3":'guide/audio/s1-d3.mp3?v=20261222C9R26a',
    "s1-d4":'guide/audio/s1-d4.mp3?v=20261222C9R26a',
    "s1-d5":'guide/audio/s1-d5.mp3?v=20261222C9R26a',
    "s1-d6":'guide/audio/s1-d6.mp3?v=20261222C9R26a',
    "s1-d7":'guide/audio/s1-d7.mp3?v=20261222C9R26a',
    "s1-p1":'guide/audio/s1-p1.mp3?v=20261222C9R26a',
    "s1-p2":'guide/audio/s1-p2.mp3?v=20261222C9R26a',
    "s1-p3":'guide/audio/s1-p3.mp3?v=20261222C9R26a',
    "s1-p4":'guide/audio/s1-p4.mp3?v=20261222C9R26a',
    "s1-p5":'guide/audio/s1-p5.mp3?v=20261222C9R26a',
    "s1-df1":'guide/audio/s1-df1.mp3?v=20261222C9R26a',
    "s1-df2":'guide/audio/s1-df2.mp3?v=20261222C9R26a',
    "s1-df3":'guide/audio/s1-df3.mp3?v=20261222C9R26a',
    "s1-valve":'guide/audio/s1-valve.mp3?v=20261222C9R26a',
    "s1-overflow":'guide/audio/s1-overflow.mp3?v=20261222C9R26a',
    "s1-vessel":'guide/audio/s1-vessel.mp3?v=20261222C9R26a',
    "s1-multi":'guide/audio/s1-multi.mp3?v=20261222C9R26a'
  }
};
