/* guide-data.js — C9 实验1「水管沙盒」语音引导数据（D1 文本骨架·2026-12-14·版本戳 20261214C9D1）
 * 结构照 c8_s1/guide-data.js 契约：window.C9S1_GUIDE={fluid:{intro,steps}}；状态源=window.MRR（core 每 tick 原地 mutate）。
 * D1 无音频：audios 空表 → vB-core 播放失败自动退化为字幕文本排期（4.2字/秒），零 404 零 console 错；D6 派单再配音。
 * intro 文案=设计书 v3 clip 表 s1-welcome 逐字：「欢迎来到液体压强探究馆。」 */
window.C9S1_GUIDE={
  fluid:{
    intro:{text:'欢迎来到液体压强探究馆。'},
    steps:[
      {id:'s1-build',repeat:true,trigger:'R.s1.netPieces>=3&&R.s1.waterIn===0',
       say:'管道拼好了，管内还是空的。从左侧托盘拖管件到网格上，接口会自动吸附对齐。'},
      {id:'s1-valve',repeat:true,trigger:'R.s1.valveOpen===true',
       say:'拧开水龙头，水开始注入管道。开多久，进多少水。'},
      {id:'s1-balance',repeat:true,trigger:'R.s1.waterIn>0.3&&R.s1.balanced===true',
       say:'注意看：连通的管子里，水面总是保持一样高，这就是连通器原理。'},
      {id:'s1-plug',repeat:true,trigger:'R.s1.plugged>=1',
       say:'塞住管口后，这一侧的水面就被封在塞入时的高度，不再跟着变了。'},
      {id:'s1-overflow',repeat:true,trigger:"R.s1.stateMain==='OVERFLOW'",
       say:'水从低处开口溢出来了，沿管壁外侧流下，在地面汇成水洼。'}
    ],
    audios:{}
  }
};
