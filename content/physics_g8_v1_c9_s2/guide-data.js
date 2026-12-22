/* guide-data.js — C9 实验2「大气压探究馆」语音引导数据（R28a·2026-12-22·版本戳 20261222C9R28a（R28a-T1：主线7条 queue 键全摘＝打断语义（蔡总 12-22 22:20 铁律「语音播报一定要有时效性，跟着动作流程来，上一条没播报完不要排队，直接结束播报当下的」）——引擎 playClip 开头 stopAudio()＝新事件派发即掐旧播新·引擎零碰；after: 延时条 s2-end trigger 字面零改（链尾收束衔接非排队·用户中途动作照样被新事件打断）·repeat 自由条零改（本就打断语义）·say/intro/text/audios 映射逐字零改。沿革 R26a-T4：10 条重排——intro 换 s2-welcome 新文案（含「点开始实验」指引）·s2-guide step 删除（并入 welcome·mp3 已删 9c8c252）·a1/a2/a3/a5/a6/a7/a8 trigger 零改＋say 换新文案（派单/R26a-语音文本.json screen 逐字·node 生成禁手抄）·s2-end 延时改 after:s2-a8@26000（a8 新实测 24.216s＋1.78s 余量·engine-core sched 锚点=firedReal 起播时刻口径）·新增 s2-pressure（event:input:#rng-pressure·repeat）·audios 10 条映射）
 * 结构照 c9_s1/guide-data.js 契约：window.C9S2_GUIDE={atmos:{intro,steps},audios}；audios 顶层（vB-core 契约）；状态源=window.MRR={mode:'atmos',s2:RS}（core 每 tick 原地 mutate）。
 * 音频：audios 10 条=guide/audio/*.mp3（9c8c252 落盘·afinfo 时长审计零截断）·?v= 保持 mp3 落盘时戳（mp3 零碰·R27a 豁免先例）；vB-core playClip(id)→new Audio(AUDIOS[id])。
 * R28a：打断语义（蔡总 22:20 铁律·语音不排队新播报掐旧）——型列「打断」=无 queue 键·playClip 前置 stopAudio 即掐旧播新；「repeat」=自由条本就同款语义。
 * ┌ clip 表（id / trigger 状态门 / 型）
 * │ s2-a1  R.s2.inverted&&settled（倒转动画完+液柱落定）                │ 打断
 * │ s2-a2  R.s2.inverted&&|tiltDeg|>10&&settled（倾斜过阈）             │ repeat
 * │ s2-a3  R.s2.inverted&&(thick>0.01|||depth-0.5|>0.01)&&settled       │ 打断
 * │ s2-a5  R.s2.inverted&&density<=1.05&&settled（密度滑到水档）        │ 打断
 * │ s2-a6  R.s2.lidSealed&&plugOpen（气压计配置）                       │ 打断
 * │ s2-a7  R.s2.lidSealed&&plugOpen&&altM>0&&settled（上高原）          │ 打断
 * │ s2-a8  R.s2.showMol&&inverted&&settled（分子层开）                  │ 打断
 * │ s2-end after:s2-a8@26000（链尾收束·锚点=a8 真起播·24.216s+余量）    │ 打断
 * │ s2-pressure event:input:#rng-pressure（气压滑杆直接拖·R26a 新增）    │ repeat
 * └──────────────────────────────── */
window.C9S2_GUIDE={
  atmos:{
    intro:{text:"欢迎来到大气压探究馆。先想一个魔术，一杯水灌满，盖张纸按住倒过来，松手，水不洒。谁托住了水？就是我们周围的空气。这股力气叫大气压，它到底有多大？今天量给你看。桌上这根一米长的玻璃管灌满了水银，倒插在水银盆里，这就是托里拆利装置。点底部的开始实验。播之前先猜一猜，管子倒过来以后，水银会全部落光吗，还是落到哪儿就停住？",audio:'s2-welcome'},
    steps:[
      {id:"s2-a1",audio:"s2-a1",trigger:"R.s2.inverted===true&&R.s2.settled===true",
       say:"落了一段就停住了。管里水银面跟盆里液面的竖直高度差正好七百六十毫米。水银柱上方是真空，什么都没有，管外是大气压着盆里的水银面，是大气压托住了这段水银柱。所以大气压就等于七百六十毫米水银柱产生的压强。这个七百六十会变吗？自己动手试，抓住管身慢慢往一边斜，盯着水银柱看。"},
      {id:"s2-a2",audio:"s2-a2",repeat:true,trigger:"R.s2.inverted===true&&Math.abs(R.s2.tiltDeg)>10&&R.s2.settled===true",
       say:"管里的水银柱变长了，可竖直方向的高度差一点没变。大气压托住的是竖直高度，倾斜不影响它。接着试，在右边面板点粗管按钮换根粗的，再抓住管顶塞子那头上下拖一拖，改改插入深度，看高度差变不变。"},
      {id:"s2-a3",audio:"s2-a3",trigger:"R.s2.inverted===true&&(R.s2.thick>0.01||Math.abs(R.s2.depth-0.5)>0.01)&&R.s2.settled===true",
       say:"粗管细管、插深插浅，高度差纹丝不动。总结一下，高度差只跟当时的大气压有关，别的都不看。那换种液体呢？来干件大胆的事，把密度滑杆一路滑到水这一档，看仔细了。"},
      {id:"s2-a5",audio:"s2-a5",trigger:"R.s2.inverted===true&&R.s2.density<=1.05&&R.s2.settled===true",
       say:"液柱猛地升高，一米管子整个被灌满了，真空段都没了。别奇怪，托住同样的大气压，水银只要七百六十毫米，水得要十米多高，一米的管子根本不够。这就是托里拆利实验用水银不用水的原因。记住这个数，一个标准大气压约等于十米水柱，后面有大用。接下来把这套装置变成能测气压的气压计，点右边的自制气压计按钮。"},
      {id:"s2-a6",audio:"s2-a6",trigger:"R.s2.lidSealed===true&&R.s2.plugOpen===true",
       say:"看，盆盖自动盖上密封了，管顶塞子自动拔开了。盆里封住了一团空气，它跟外面的大气压互相顶。外面气压高就把液柱压低，外面低封住的空气就把液柱顶高，液柱高度就成了气压的读数。带它出趟远门，拖动海拔滑杆，把整个装置搬上三千米的高原。"},
      {id:"s2-a7",audio:"s2-a7",trigger:"R.s2.lidSealed===true&&R.s2.plugOpen===true&&R.s2.altM>0&&R.s2.settled===true",
       say:"到了高原，空气变稀，气压变小。你看气压计液柱升高了，因为外面顶的力气小了，盆里封住的空气就把液柱往上推。旁边的沸点标牌也降了，水不到九十度就开，所以高原上煮面条得用压力锅。规律是海拔三千米以内，每升高十米大气压约减小一百帕。想亲眼看看气压长什么样吗？按下显示分子运动按钮。"},
      {id:"s2-a8",audio:"s2-a8",trigger:"R.s2.showMol===true&&R.s2.inverted===true&&R.s2.settled===true",
       say:"看这些小人儿一样的分子。橙色的是盆里封住的，蓝色的是外面的空气。它们一刻不停到处乱撞，撞在液面上就是气压。哪边分子密、撞得欢，哪边压强就大，箭头指的就是现在哪边占上风。管顶那段是真空，一个分子都没有，真空就是这个空空的样子。"},
      {id:"s2-end",audio:"s2-end",trigger:"after:s2-a8@26000",
       say:"总结一下。大气压确实存在而且很大，标准大气压约等于一点零一三乘十的五次方帕，能托起七百六十毫米水银柱，换成水约是十米高。倾斜、粗细、深浅都不影响高度差，只有进了空气才会变小。海拔越高气压越小，沸点越低。那问题来了，这个十米水柱的力气能不能帮人干活？实验3，咱们不用一度电，就用它把井水抽上高处。你猜最多能抽多高？"},
      {id:"s2-pressure",audio:"s2-pressure",repeat:true,trigger:"event:input:#rng-pressure",
       say:"直接拖动气压滑杆，大气压调大水银柱就升高，调小就降低。七百六十毫米正好对应标准大气压。"}
    ]
  },
  audios:{
    "s2-welcome":'guide/audio/s2-welcome.mp3?v=20261222C9R26a',
    "s2-a1":'guide/audio/s2-a1.mp3?v=20261222C9R26a',
    "s2-a2":'guide/audio/s2-a2.mp3?v=20261222C9R26a',
    "s2-a3":'guide/audio/s2-a3.mp3?v=20261222C9R26a',
    "s2-a5":'guide/audio/s2-a5.mp3?v=20261222C9R26a',
    "s2-a6":'guide/audio/s2-a6.mp3?v=20261222C9R26a',
    "s2-a7":'guide/audio/s2-a7.mp3?v=20261222C9R26a',
    "s2-a8":'guide/audio/s2-a8.mp3?v=20261222C9R26a',
    "s2-end":'guide/audio/s2-end.mp3?v=20261222C9R26a',
    "s2-pressure":'guide/audio/s2-pressure.mp3?v=20261222C9R26a'
  }
};
