/* content/physics_g8_v1_c8_s2/guide-data.js — 第八章第2节「拔河竞技场」活页语音（C8-D3→D71轮66 s2拔河修复轮）
   状态源=window.MRR（core 每 tick 原地 mutate）；引擎轮询 R.mode='tug'。
   D71轮66项②：删 s2-guide（循环提示音掐断欢迎词·蔡总12-09 09:30项1）＋ s2n-d2/d3/r2/r3/b2/b3/c1（判定语+引导句/总结合并为 w1/w2 六条一口气念·mp3已供）；
   全表零排队（queue旗全删·蔡总12-09 10:08拍板：所有语音绝不排队·新播报直接终止上一条永远只播当下）；audios 全表版本戳统一 ?v=20261209D71（文件未换也bump防缓存）。
   保留14条 s2n-d1/r1/b1/f1/f2/f4/s1/s2/s3＋s2-e6/e7/e8/e9/grav＋intro 文本逐字零改（node脚本自旧文件自动提取回填·禁手抄）。
   D74轮69：s2n-s3/f2/s1 三条 say 换文（与176f3c7重录mp3逐字一致·长播报加句界拆短句＝歌词引擎逐句显示配套·引擎零改）＋该3条 audios 戳 bump ?v=20261209D74（余18条留D71）。 */
window.C8S2_GUIDE={
  tug:{
    intro:{text:'欢迎来到拔河竞技场，在这里我们一起来探索胜利的秘诀吧。首先我们让双方参赛选手就位，然后点击开始。',audio:'s2-welcome'},
    steps:[
      {id:'s2n-d1',repeat:false,trigger:'R.tug.stalemate===true&&R.tug.stage===1',say:'红蓝双方势均力敌，谁也不能拉动对方！',audio:'s2n-d1'},
      {id:'s2n-w1-draw',repeat:false,trigger:'R.tug.over===true&&R.tug.winner===\'draw\'&&R.tug.stage===1',say:'双方平局！接下来我们改变一方脚下的摩擦力再试试！',audio:'s2n-w1-draw'},
      {id:'s2n-r1',repeat:false,trigger:'R.tug.dragged===true&&R.tug.netForce<0&&R.tug.stage===1',say:'蓝队脚下滑了，绳子开始向红队移动！',audio:'s2n-r1'},
      {id:'s2n-w1-red',repeat:false,trigger:'R.tug.over===true&&R.tug.winner===\'red\'&&R.tug.stage===1',say:'红队胜！接下来我们减小红队脚下的摩擦力再试试！',audio:'s2n-w1-red'},
      {id:'s2n-b1',repeat:false,trigger:'R.tug.dragged===true&&R.tug.netForce>0&&R.tug.stage===1',say:'红队脚下滑了，绳子开始向蓝队移动！',audio:'s2n-b1'},
      {id:'s2n-w1-blue',repeat:false,trigger:'R.tug.over===true&&R.tug.winner===\'blue\'&&R.tug.stage===1',say:'蓝队胜！接下来我们减小蓝队脚下的摩擦力再试试！',audio:'s2n-w1-blue'},
      {id:'s2n-w2-draw',repeat:false,trigger:'R.tug.over===true&&R.tug.winner===\'draw\'&&R.tug.stage===2',say:'双方平局！因此我们可以知道，脚下的摩擦力是决定拔河胜负的关键！那么它们跟两边的拉力有关系吗？我们打开合力和横向力按钮，再比一次！',audio:'s2n-w2-draw'},
      {id:'s2n-w2-red',repeat:false,trigger:'R.tug.over===true&&R.tug.winner===\'red\'&&R.tug.stage===2',say:'红队胜！因此我们可以知道，脚下的摩擦力是决定拔河胜负的关键！那么它们跟两边的拉力有关系吗？我们打开合力和横向力按钮，再比一次！',audio:'s2n-w2-red'},
      {id:'s2n-w2-blue',repeat:false,trigger:'R.tug.over===true&&R.tug.winner===\'blue\'&&R.tug.stage===2',say:'蓝队胜！因此我们可以知道，脚下的摩擦力是决定拔河胜负的关键！那么它们跟两边的拉力有关系吗？我们打开合力和横向力按钮，再比一次！',audio:'s2n-w2-blue'},
      {id:'s2n-f1',repeat:false,trigger:'R.tug.started3===true',say:'比赛开始了，我们点击暂停按钮。',audio:'s2n-f1'},
      {id:'s2n-f2',repeat:false,trigger:'R.tug.paused3===true',say:'我们看下方的小箭头到上方合成了一个大箭头，这就是合力。我们看到红蓝两队双方的总拉力是相等的。因此决定拔河输赢的关键在于脚下的摩擦力，而并非拉力。摩擦力大的一方就会赢得比赛。我们继续比赛，看看结果吧！',audio:'s2n-f2'},
      {id:'s2n-f4',repeat:false,trigger:'R.tug.over3===true&&(performance.now()-R.tug.over3At)>=1000',say:'接下来我们点击再赛，更换替补队员，再来试试吧！',audio:'s2n-f4'},
      {id:'s2n-s1',repeat:false,trigger:'R.tug.enter4===true',say:'接下来我们把红方派三个小孩和一个成人上场。蓝方派两个成年人上场。选手上场后点击开始。',audio:'s2n-s1'},
      {id:'s2n-s2',repeat:false,trigger:'R.tug.stalemate===true&&R.tug.stage===4',say:'双方选手僵持不下，我们点击下方的等效互换按钮试试！',audio:'s2n-s2'},
      {id:'s2n-s3',repeat:false,trigger:'R.tug.swapDone===true&&R.tug.stage===4',say:'现在，我们把三个小孩换成一个成人了，两边依然僵持不下。三个小孩的总摩擦力变成了一个大人的摩擦力。它们方向相同，数值正好是三个小孩摩擦力数值的和。这就是合力，拉力也是如此！',audio:'s2n-s3'},
      {id:'s2-e6',repeat:true,trigger:'R.tug.cut===true',say:'绳一剪断，两半各被拉走。平衡的两个力必须作用在同一个物体上，剪开就不是同体了。',audio:'s2-e6'},
      {id:'s2-e7',repeat:true,trigger:'R.tug.driveCard===true',say:'赢方脚下的摩擦指向赢方运动的方向——摩擦阻碍的是相对运动，不一定阻碍运动，这里它就是动力。',audio:'s2-e7'},
      {id:'s2-e8',repeat:true,trigger:'R.tug.cutRematch===true',say:'书压桌子和桌子支持书，作用在两个物体上，是相互作用力；书受的重力和支持力作用在同一物体上，才是平衡力。',audio:'s2-e8'},
      {id:'s2-e9',repeat:true,trigger:'R.tug.realign===true',say:'人上下挪一点，绳不共线，红标就横移归线。不在同一直线上的两个力平衡不了。',audio:'s2-e9'},
      {id:'s2-grav',repeat:true,trigger:'R.tug.grav===true',say:'这是重力，作用在人的重心。当前人竖直方向平衡，所以压力数值跟重力相等；但压力作用在地面，受力物体和作用点都跟重力不同，它们不是同一个力。',audio:'s2-grav'}
    ],
    errors:[],free:[],tasks:[]
  },

  audios:{
    's2-welcome':'guide/audio/s2-welcome.mp3?v=20261209D71',
    's2-e6':'guide/audio/s2-e6.mp3?v=20261209D71',
    's2-e7':'guide/audio/s2-e7.mp3?v=20261209D71',
    's2-e8':'guide/audio/s2-e8.mp3?v=20261209D71',
    's2-e9':'guide/audio/s2-e9.mp3?v=20261209D71',
    's2-grav':'guide/audio/s2-grav.mp3?v=20261209D71',
    's2n-d1':'guide/audio/s2n-d1.mp3?v=20261209D71',
    's2n-w1-draw':'guide/audio/s2n-w1-draw.mp3?v=20261209D71',
    's2n-r1':'guide/audio/s2n-r1.mp3?v=20261209D71',
    's2n-w1-red':'guide/audio/s2n-w1-red.mp3?v=20261209D71',
    's2n-b1':'guide/audio/s2n-b1.mp3?v=20261209D71',
    's2n-w1-blue':'guide/audio/s2n-w1-blue.mp3?v=20261209D71',
    's2n-w2-draw':'guide/audio/s2n-w2-draw.mp3?v=20261209D71',
    's2n-w2-red':'guide/audio/s2n-w2-red.mp3?v=20261209D71',
    's2n-w2-blue':'guide/audio/s2n-w2-blue.mp3?v=20261209D71',
    's2n-f1':'guide/audio/s2n-f1.mp3?v=20261209D71',
    's2n-f2':'guide/audio/s2n-f2.mp3?v=20261209D74',
    's2n-f4':'guide/audio/s2n-f4.mp3?v=20261209D71',
    's2n-s1':'guide/audio/s2n-s1.mp3?v=20261209D74',
    's2n-s2':'guide/audio/s2n-s2.mp3?v=20261209D71',
    's2n-s3':'guide/audio/s2n-s3.mp3?v=20261209D74'
  }
};
