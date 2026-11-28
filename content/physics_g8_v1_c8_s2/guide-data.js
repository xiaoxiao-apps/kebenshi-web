/* content/physics_g8_v1_c8_s2/guide-data.js — 第八章第2节「拔河竞技场」活页语音（C8-D3）
   状态源=window.MRR（core 每 tick 原地 mutate）；引擎轮询 R.mode='tug'。
   clip 文本=设计书v4 块4 clip表 s2-* 逐字（门3冻结前文本先行；mp3 晨供暂静音——audios 路径预挂 guide/audio/）。
   触发口径：电平=stalemate（相持定格）；脉冲=dragged/win/cut/mergeDone/swapDone/realign/layer3/cutRematch/driveCard/grav/over；
   needGuide=无人组队且闲置>5s（s2-guide 并入动作条尾·循环提示）。 */
window.C8S2_GUIDE={
  tug:{
    intro:{text:'欢迎来到拔河竞技场。拖大人小孩组队、调两边地面摩擦，看看拔河到底比的是什么。',audio:'s2-welcome'},
    steps:[
      {id:'s2-guide',repeat:true,trigger:'R.tug.needGuide===true',say:'把人物拖到绳两端，每边最多四个小孩三个大人；调好两边摩擦点开始。',audio:'s2-guide'},
      {id:'s2-e1',repeat:true,trigger:'R.tug.stalemate===true',say:'两边都使劲，红标却不动。绳两端拉力等大反向共线，是一对平衡力；每队的拉力和地面摩擦也各自平衡。',audio:'s2-e1'},
      {id:'s2-e2',repeat:true,trigger:'R.tug.dragged===true',say:'红标移向这边、那边脚下滑了。胜负不是谁拉绳更用力——绳两端拉力始终相等——而是哪边地面摩擦大；被拖那队拉力超过了它的地面摩擦，合力不为零。',audio:'s2-e2'},
      {id:'s2-e3',repeat:true,trigger:'R.tug.mergeDone===true',say:'看这一边几个人的箭头合成一个大箭头，读数正好是各人拉力之和。同方向的几个力，合力等于相加，方向不变。',audio:'s2-e3'},
      {id:'s2-e4',repeat:true,trigger:'R.tug.swapDone===true',say:'三个小孩换成一个大人，赛果不变。效果相同就能互相替代，这就是合力。',audio:'s2-e4'},
      {id:'s2-e5',repeat:true,trigger:'R.tug.layer3===true',say:'被拖这队受绳拉力和地面摩擦，方向相反，合力等于两者之差、跟着较大的力。合力不为零，运动状态就改变。',audio:'s2-e5'},
      {id:'s2-e6',repeat:true,trigger:'R.tug.cut===true',say:'绳一剪断，两半各被拉走。平衡的两个力必须作用在同一个物体上，剪开就不是同体了。',audio:'s2-e6'},
      {id:'s2-e7',repeat:true,trigger:'R.tug.driveCard===true',say:'赢方脚下的摩擦指向赢方运动的方向——摩擦阻碍的是相对运动，不一定阻碍运动，这里它就是动力。',audio:'s2-e7'},
      {id:'s2-e8',repeat:true,trigger:'R.tug.cutRematch===true',say:'书压桌子和桌子支持书，作用在两个物体上，是相互作用力；书受的重力和支持力作用在同一物体上，才是平衡力。',audio:'s2-e8'},
      {id:'s2-e9',repeat:true,trigger:'R.tug.realign===true',say:'人上下挪一点，绳不共线，红标就横移归线。不在同一直线上的两个力平衡不了。',audio:'s2-e9'},
      {id:'s2-grav',repeat:true,trigger:'R.tug.grav===true',say:'这是重力，作用在人的重心。当前人竖直方向平衡，所以压力数值跟重力相等；但压力作用在地面，受力物体和作用点都跟重力不同，它们不是同一个力。',audio:'s2-grav'},
      {id:'s2-end',repeat:false,queue:true,trigger:'R.tug.over===true',say:'总结一下：同向合力相加、反向合力相减跟大力；合力是等效替代、可为零；拔河比的是地面摩擦，不是谁拉得更用力。',audio:'s2-end'}
    ],
    errors:[],free:[],tasks:[]
  },

  audios:{
    's2-welcome':'guide/audio/s2-welcome.mp3?v=20261123D3','s2-guide':'guide/audio/s2-guide.mp3?v=20261123D3',
    's2-e1':'guide/audio/s2-e1.mp3?v=20261123D3','s2-e2':'guide/audio/s2-e2.mp3?v=20261123D3',
    's2-e3':'guide/audio/s2-e3.mp3?v=20261123D3','s2-e4':'guide/audio/s2-e4.mp3?v=20261123D3',
    's2-e5':'guide/audio/s2-e5.mp3?v=20261123D3','s2-e6':'guide/audio/s2-e6.mp3?v=20261123D3',
    's2-e7':'guide/audio/s2-e7.mp3?v=20261123D3','s2-e8':'guide/audio/s2-e8.mp3?v=20261123D3',
    's2-e9':'guide/audio/s2-e9.mp3?v=20261123D3','s2-end':'guide/audio/s2-end.mp3?v=20261123D3',
    's2-grav':'guide/audio/s2-grav.mp3?v=20261127D30'
  }
};
