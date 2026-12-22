/* guide-data.js — C9 实验3「活塞抽水机」语音引导数据（R25a·2026-12-22·版本戳 20261222C9R25a（R25a-T1(29-1)：门3解禁落地——audios 表填全 8 条（mp3 已合成落盘 c3a7f1a）＋intro/steps 全条目挂 audio 字段＋audios 表移至顶层（vB-core 契约：AUDIOS=window.GUIDE_DATA.audios 顶层读口·c8_s1 先例同构）＝语音真播；say/text 文案逐字零改；上轮 S3·2026-12-14·版本戳 20261214C9S3）
 * 结构照 c9_s1/guide-data.js 契约：window.C9S3_GUIDE={pump:{intro,steps},audios}；状态源=window.MRR（core 每 tick 原地 mutate）。
 * 音频（R25a 已接线）：audios 8 条=guide/audio/*.mp3（c3a7f1a 落盘·afinfo 时长审计零截断）·?v=20261222C9R25a；vB-core playClip(id)→new Audio(AUDIOS[id])。
 * 实验3引导链（设计书 v4 ⑩：三态循环→提升上限→故障归因→部件标注→压杆手驱＋闲置回落灌引水·queue:true 续条）。
 * intro 文案=设计书 v3 clip 表 s3-welcome 逐字：「欢迎来到活塞抽水机工坊。」
 * ┌ clip 表（id / trigger 状态门 / 音频）——文本逐字取自设计书 s3-a1~a6＋续条引导词并入 say（照 s1 口径）
 * │ s3-c1  R.s3.raiseDone>=1                       │ 已合成 c3a7f1a（s3-a1）
 * │ s3-c2  R.s3.pressDone>=1                       │ 已合成 c3a7f1a（s3-a2）
 * │ s3-c3  R.s3.cycles>=1&&R.s3.outVol>0           │ 已合成 c3a7f1a（s3-a3·续条→目标15m）
 * │ s3-c4  R.s3.overFail===true                    │ 已合成 c3a7f1a（s3-a4·v4 深水井科普句并入·续条→故障开关）
 * │ s3-c5  R.s3.leakOn||R.s3.bidirOn               │ 已合成 c3a7f1a（s3-a5·续条→部件标注）
 * │ s3-c6  R.s3.labelsOn===true                    │ 已合成 c3a7f1a（s3-a6·续条→压杆抽水）
 * │ s3-c7  R.s3.idleEcho>=1（链尾·v4 3-4）          │ 已合成 c3a7f1a（灌引水科普点：闲置慢回落归零触发）
 * └──────────────────────────────── */
window.C9S3_GUIDE={
  pump:{
    intro:{text:'欢迎来到活塞抽水机工坊。',audio:'s3-welcome'},
    steps:[
      {id:'s3-c1',audio:'s3-c1',queue:true,trigger:'R.s3.raiseDone>=1',
       say:'提起活塞，下面的阀门 B 被水压开，水进了圆筒下腔；上面的阀门 A 被大气压压得死死的。活塞下面空气变稀，是大气压把水压上来的。'},
      {id:'s3-c2',audio:'s3-c2',queue:true,trigger:'R.s3.pressDone>=1',
       say:'压下活塞，阀门 B 被水顶住关了，水下不去，只好冲开阀门 A 挤到活塞上面。'},
      {id:'s3-c3',audio:'s3-c3',queue:true,trigger:'R.s3.cycles>=1&&R.s3.outVol>0',
       say:'再提活塞，活塞上面的水从出水管流出去，同时下面的水又推开阀门 B 进来补位。一上一下循环，水就连续不断地抽上来了。接下来，把目标高度调到十五米再抽。'},
      {id:'s3-c4',audio:'s3-c4',queue:true,trigger:'R.s3.overFail===true',
       say:'目标高度超过十米，怎么抽都抽不上来了。把水推上来靠的是大气压，一个标准大气压最多托起约十米水柱，这是抽水机的天花板。吸上来受大气压限制约十米，从下往上推可就不受这个限制了——现实的深水井，是把泵放到井水里，比如潜水泵、长杆井底泵筒或者链泵，从下往上推。接下来，打开故障开关找找它罢工的原因。'},
      {id:'s3-c5',audio:'s3-c5',queue:true,trigger:'R.s3.leakOn===true||R.s3.bidirOn===true',
       say:'活塞跟筒壁有缝隙漏了气，或者阀门能朝下开，抽水机就罢工了。密封和阀门只能朝上开，是它正常工作的两个命门。接下来，点部件标注看看它用什么做的。'},
      {id:'s3-c6',audio:'s3-c6',queue:true,trigger:'R.s3.labelsOn===true',
       say:'这台抽水机是用身边的东西做的，装洗涤液的瓶子当圆筒，筷子当活塞杆，塑料片和玻璃球就是两个只朝上开的阀门。接下来，握住左边红色手柄球，一提一压压杆亲手抽水，抽多快全看你手速。'},
      {id:'s3-c7',audio:'s3-c7',queue:true,trigger:'R.s3.idleEcho>=1',
       say:'停手之后，管里的水柱慢慢地渗回井里去了。真实的抽水机阀片有磨损，轻微漏气回水属于正常现象；往泵筒里灌满水重新引水，它就又能干活了。实验3制作完成，随时可以重置再玩。'}
    ],
  },
  audios:{
    's3-welcome':'guide/audio/s3-welcome.mp3?v=20261222C9R25a',
    's3-c1':'guide/audio/s3-c1.mp3?v=20261222C9R25a',
    's3-c2':'guide/audio/s3-c2.mp3?v=20261222C9R25a',
    's3-c3':'guide/audio/s3-c3.mp3?v=20261222C9R25a',
    's3-c4':'guide/audio/s3-c4.mp3?v=20261222C9R25a',
    's3-c5':'guide/audio/s3-c5.mp3?v=20261222C9R25a',
    's3-c6':'guide/audio/s3-c6.mp3?v=20261222C9R25a',
    's3-c7':'guide/audio/s3-c7.mp3?v=20261222C9R25a'
  }
};
