/* guide-data.js — C9 实验3「活塞抽水机」语音引导数据（R28a·2026-12-22·版本戳 20261222C9R28a（R28a-T1：主线7条 queue 键全摘＝打断语义（蔡总 12-22 22:20 铁律「语音播报一定要有时效性，跟着动作流程来，上一条没播报完不要排队，直接结束播报当下的」）——引擎 playClip 开头 stopAudio()＝新事件派发即掐旧播新·引擎零碰·trigger/say/intro/text/audios 映射逐字零改。沿革 R26a-T5：intro＋7 steps say 全换新文案（派单/R26a-语音文本.json screen 逐字·node 生成禁手抄·mp3 已重录 9c8c252）·trigger 全部零改·audios 8 条）
 * 结构照 c9_s1/guide-data.js 契约：window.C9S3_GUIDE={pump:{intro,steps},audios}；audios 顶层（vB-core 契约）；状态源=window.MRR（core 每 tick 原地 mutate）。
 * 音频：audios 8 条=guide/audio/*.mp3（9c8c252 落盘·afinfo 时长审计零截断）·?v= 保持 mp3 落盘时戳（mp3 零碰·R27a 豁免先例）；vB-core playClip(id)→new Audio(AUDIOS[id])。
 * 实验3引导链（三态循环→提升上限→故障归因→部件标注→压杆手驱＋闲置回落灌引水·R28a：打断语义（蔡总 22:20 铁律·语音不排队新播报掐旧）＝全链无 queue 键·playClip 前置 stopAudio 即掐旧播新）。
 * ┌ clip 表（id / trigger 状态门·R26a 零改 / 型）
 * │ s3-c1  R.s3.raiseDone>=1                       │ 打断
 * │ s3-c2  R.s3.pressDone>=1                       │ 打断
 * │ s3-c3  R.s3.cycles>=1&&R.s3.outVol>0           │ 打断
 * │ s3-c4  R.s3.overFail===true                    │ 打断
 * │ s3-c5  R.s3.leakOn||R.s3.bidirOn               │ 打断
 * │ s3-c6  R.s3.labelsOn===true                    │ 打断
 * │ s3-c7  R.s3.idleEcho>=1（链尾）                │ 打断
 * └──────────────────────────────── */
window.C9S3_GUIDE={
  pump:{
    intro:{text:"欢迎来到活塞抽水机工坊。不用一度电，怎么把井水抽到高处？这台抽水机全是身边的东西做的，装洗涤液的瓶子当圆筒，筷子当活塞杆，一片塑料和一颗玻璃球就是两个只朝上开的阀门。它靠什么力气把水提上来？咱们一步步揭开。点自动演示，先看它抽一个来回，特别注意两个阀门什么时候开什么时候关。手痒的话也可以直接握住左边红色手柄球自己一提一压。",audio:'s3-welcome'},
    steps:[
      {id:"s3-c1",audio:"s3-c1",trigger:"R.s3.raiseDone>=1",
       say:"提起活塞，下面空间变大空气变稀，阀门B被水推开，水进了圆筒下腔。上面的阀门A被大气压压得死死的，开不了。注意，水升上来不是被活塞吸上来的，是被大气压推上来的。"},
      {id:"s3-c2",audio:"s3-c2",trigger:"R.s3.pressDone>=1",
       say:"压下活塞，下腔的水总得有个去处。阀门B被上面来的水顶住关了，水下不去，只好冲开阀门A挤到活塞上面。一提一压，两个阀门一开一关轮着来。"},
      {id:"s3-c3",audio:"s3-c3",trigger:"R.s3.cycles>=1&&R.s3.outVol>0",
       say:"再提活塞，活塞上面的水被带着从出水管流出去，同时下面的水又推开阀门B进来补位。一上一下循环，水就源源不断抽上来了。来试个大胆的，把右边的目标高度调到十五米，看看能不能抽上去。"},
      {id:"s3-c4",audio:"s3-c4",trigger:"R.s3.overFail===true",
       say:"怎么抽都上不去了吧，目标超过了十米。问题出在力气上。把水推上来的是大气压，一个标准大气压最多托起约十米水柱。实验2里咱们量过的那个十米，就是这台抽水机的天花板。想超过十米就得换思路，不从下往上吸，改成从下往上推。现实的深水井是把泵放进井水里，比如潜水泵、长杆井底泵筒或者链泵，从下往上推就不受十米限制。接下来咱们故意把这台泵弄坏，看它最怕哪儿出毛病。"},
      {id:"s3-c5",audio:"s3-c5",trigger:"R.s3.leakOn===true||R.s3.bidirOn===true",
       say:"打开活塞漏气，活塞跟筒壁有了缝，上面漏气下来，水就抽不动了。打开阀门双向，阀门能朝下开，水直接倒流回去。记住两个命门，密封要好，阀门只能朝上开。接下来点部件标注，把这台泵的结构看个清楚。"},
      {id:"s3-c6",audio:"s3-c6",trigger:"R.s3.labelsOn===true",
       say:"看标注。装洗涤液的瓶子是圆筒，筷子是活塞杆，塑料片是阀门A，玻璃球是阀门B，再加一盆水和一个接水杯，全是身边的东西。现在关掉自动演示，握住左边红色手柄球，自己一提一压抽抽看，抽多快看你的手速。"},
      {id:"s3-c7",audio:"s3-c7",trigger:"R.s3.idleEcho>=1",
       say:"你停手了。看出水管里的水柱很快退了回去，进水管里的水面慢慢降，一直降到跟盆里的水面齐平，连通器嘛，最终总要一样平。真实的抽水机阀片有磨损，轻微漏气回水属于正常现象。往泵筒里灌满水重新引水，把里面的空气赶出去，它就又能干活了。实验3完成。回头看这一章，三个实验其实是一件事。实验1认识了水往下压，实验2量出了空气往上托，实验3让大气压替我们干活。水往下压、空气往上托、人借力气，一章就串成了一个完整的环。"}
    ]
  },
  audios:{
    "s3-welcome":'guide/audio/s3-welcome.mp3?v=20261222C9R26a',
    "s3-c1":'guide/audio/s3-c1.mp3?v=20261222C9R26a',
    "s3-c2":'guide/audio/s3-c2.mp3?v=20261222C9R26a',
    "s3-c3":'guide/audio/s3-c3.mp3?v=20261222C9R26a',
    "s3-c4":'guide/audio/s3-c4.mp3?v=20261222C9R26a',
    "s3-c5":'guide/audio/s3-c5.mp3?v=20261222C9R26a',
    "s3-c6":'guide/audio/s3-c6.mp3?v=20261222C9R26a',
    "s3-c7":'guide/audio/s3-c7.mp3?v=20261222C9R26a'
  }
};
