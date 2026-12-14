'use strict';
/* 器材标准件库 v1 · 标准音效模块（蔡总 2026-10-11 R30 定：点燃/熄灭/移动蜡烛等操作音效入库，以后全项目相同操作用同一音效）
   标准操作音效挂 window（与历史调用名兼容）：playClick 点击 / playTick 移动棘轮 / playLight 点燃 / playSnuff 熄灭 / playPick 拖起 / playDrop 放下 / playMatch 判定成功
   页面专属音效用 SFX.tone(freq,type,dur,vol,delay) 合成，不再各自复制引擎
   静音按钮统一绑定 id=btn-mute（全项目同 id） */
(function(){
  if(window.SFX)return;
  var ctx=null,soundOn=true;
  function ensure(){
    if(!ctx){
      var AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return null;
      ctx=new AC();
    }
    if(ctx.state==='suspended')ctx.resume();
    return ctx;
  }
  document.addEventListener('pointerdown',function(){ensure();},{once:true});
  function tone(freq,type,dur,vol,delay){
    if(!soundOn)return;
    var c=ensure();if(!c)return;
    var t0=c.currentTime+(delay||0);
    var o=c.createOscillator(),g=c.createGain();
    o.type=type;o.frequency.value=freq;
    g.gain.setValueAtTime(vol,t0);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    o.connect(g);g.connect(c.destination);
    o.start(t0);o.stop(t0+dur+0.02);
  }
  window.SFX={tone:tone,isOn:function(){return soundOn;}};
  /* === 标准操作音效（全项目统一，改音色只改这里） === */
  window.playClick=function(){tone(800,'square',0.05,0.15);};
  /* 移动：拖拽棘轮短促滴答 */
  window.playTick=function(){tone(1200,'square',0.02,0.08);};
  /* 点燃：火苗窜起=低频到高频扫过 */
  window.playLight=function(){tone(220,'sawtooth',0.18,0.12);tone(660,'triangle',0.22,0.10,0.08);};
  /* 熄灭：气流吹灭=下行 */
  window.playSnuff=function(){tone(520,'sine',0.12,0.10);tone(180,'sine',0.16,0.08,0.06);};
  /* 拾放（拖起/放下器材） */
  window.playPick=function(){tone(440,'triangle',0.06,0.10);};
  window.playDrop=function(){tone(330,'triangle',0.08,0.10);};
  /* 重合判定成功：三音上行和弦 */
  window.playMatch=function(){tone(523,'triangle',0.12,0.14);tone(659,'triangle',0.12,0.14,0.10);tone(784,'triangle',0.25,0.14,0.20);};
  /* 静音按钮统一绑定 */
  var btn=document.getElementById('btn-mute');
  if(btn){
    btn.addEventListener('click',function(){
      soundOn=!soundOn;
      this.textContent=soundOn?'🔊':'🔇';
      if(soundOn)window.playClick();
    });
  }
})();

/* === C9-D1 水管沙盒操作音效追加段（2026-12-14·append-only·守卫防重入：既有 play* 名零覆盖） ===
   清单（设计书 v3 s1 交互音）：playSnap 吸附咔哒 / playRotateK 旋转咔哒 / playPlugIn 管塞盖上「咚」/ playPlugOut 管塞拔出「啵」
   / playValve 水龙头拧动 / SFX.flowNoise(on) 水流持续底噪（循环噪声+低通·音量克制·静音态自动哑） */
(function(){
  if(window.playSnap)return;
  var tone=window.SFX&&window.SFX.tone?window.SFX.tone:function(){};
  var isOn=window.SFX&&window.SFX.isOn?window.SFX.isOn:function(){return false;};
  /* 吸附咔哒：高频脆响+低频落座 */
  window.playSnap=function(){tone(1150,'square',0.03,0.10);tone(190,'sine',0.07,0.13,0.01);};
  /* 旋转咔哒：更轻的单响棘点 */
  window.playRotateK=function(){tone(950,'square',0.025,0.07);};
  /* 管塞盖上「咚」：低沉闷响 */
  window.playPlugIn=function(){tone(130,'sine',0.16,0.24);tone(88,'triangle',0.20,0.16,0.02);};
  /* 管塞拔出「啵」：快速上行pop */
  window.playPlugOut=function(){tone(300,'sine',0.05,0.13);tone(640,'sine',0.07,0.11,0.03);};
  /* 水龙头拧动：金属棘轮吱哒两声 */
  window.playValve=function(){tone(430,'sawtooth',0.05,0.07);tone(370,'sawtooth',0.06,0.07,0.07);};
  /* 水流持续底噪：白噪声buffer循环→低通700Hz→gain0.055·开关淡入淡出0.25s */
  var nctx=null,noiseSrc=null,noiseGain=null,noiseOn=false;
  function nensure(){
    if(!nctx){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;nctx=new AC();}
    if(nctx.state==='suspended')nctx.resume();
    return nctx;
  }
  window.SFX=window.SFX||{};
  window.SFX.flowNoise=function(on){    if(on===noiseOn)return;
    noiseOn=on;
    var c=nensure();if(!c)return;
    if(on&&!isOn())return; /* 静音态：不起噪；解除静音由页面重调 */
    if(on){
      if(!noiseSrc){
        var len=c.sampleRate*2,buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);
        for(var i=0;i<len;i++)d[i]=(Math.sin(i*127.1)*43758.5453%1)*2-1; /* sin伪随机噪声（确定性） */
        noiseSrc=c.createBufferSource();noiseSrc.buffer=buf;noiseSrc.loop=true;
        var lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;
        noiseGain=c.createGain();noiseGain.gain.value=0;
        noiseSrc.connect(lp);lp.connect(noiseGain);noiseGain.connect(c.destination);
        noiseSrc.start();
      }
      noiseGain.gain.cancelScheduledValues(c.currentTime);
      noiseGain.gain.linearRampToValueAtTime(0.055,c.currentTime+0.25);
    }else if(noiseGain){
      noiseGain.gain.cancelScheduledValues(c.currentTime);
      noiseGain.gain.linearRampToValueAtTime(0.0001,c.currentTime+0.25);
    }
  };
  /* gallery 二区试听：底噪起 2.2s 自动停（SFX_LIST 无参点击契约适配） */
  window.playFlowDemo=function(){
    if(!isOn())return;
    window.SFX.flowNoise(true);
    setTimeout(function(){window.SFX.flowNoise(false);},2200);
  };
})();

/* === C9-D2 压强计/风机音效追加段（2026-12-14·append-only·守卫防重入：既有 play* 名零覆盖） ===
   清单（任务书 T1/T3＋设计书 v3⑤「风声随流速变调」）：playProbePlace 探头放置轻响 / playProbeKnob 朝向旋钮轻响
   / playFanCycle 风机档位切换 / SFX.windNoise(on,pitch) 风声持续噪（pitch 0..1 随流速变调·窄处升调粗处降调·锁⑩声画联动） */
(function(){
  if(window.playProbePlace)return;
  var tone=window.SFX&&window.SFX.tone?window.SFX.tone:function(){};
  var isOn=window.SFX&&window.SFX.isOn?window.SFX.isOn:function(){return false;};
  /* 探头放置轻响：柔和双音（区别于金属咔哒） */
  window.playProbePlace=function(){tone(660,'sine',0.06,0.10);tone(990,'sine',0.08,0.07,0.03);};
  /* 朝向旋钮轻响：细棘点 */
  window.playProbeKnob=function(){tone(1350,'square',0.02,0.06);tone(520,'sine',0.04,0.06,0.015);};
  /* 风机档位切换：拨档咔＋短促风哨 */
  window.playFanCycle=function(){tone(760,'square',0.025,0.08);tone(280,'triangle',0.09,0.09,0.02);};
  /* 风声持续噪：白噪buffer循环→带通（中心频率=pitch 映射 320..1500Hz）→gain·on/off 淡入淡出0.3s·
     pitch 更新=setTargetAtTime 平滑追踪（禁跳变·锁⑭同源理念）；静音态不起噪 */
  var wctx=null,wSrc=null,wGain=null,wFilter=null,wOn=false,wPitch=-1;
  function wensure(){
    if(!wctx){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;wctx=new AC();}
    if(wctx.state==='suspended')wctx.resume();
    return wctx;
  }
  window.SFX=window.SFX||{};
  window.SFX.windNoise=function(on,pitch){
    if(on){
      if(!isOn()){ if(wOn){ /* 静音中：保持逻辑开但哑音 */ } else return; }
      var c=wensure(); if(!c)return;
      if(!wSrc){
        var len=c.sampleRate*2,buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);
        for(var i=0;i<len;i++)d[i]=(Math.sin(i*91.7)*31517.31%1)*2-1; /* sin伪随机噪声（确定性·与flowNoise错相） */
        wSrc=c.createBufferSource();wSrc.buffer=buf;wSrc.loop=true;
        wFilter=c.createBiquadFilter();wFilter.type='bandpass';wFilter.frequency.value=500;wFilter.Q.value=0.7;
        wGain=c.createGain();wGain.gain.value=0;
        wSrc.connect(wFilter);wFilter.connect(wGain);wGain.connect(c.destination);
        wSrc.start();
      }
      if(!wOn){
        wOn=true;
        wGain.gain.cancelScheduledValues(c.currentTime);
        wGain.gain.linearRampToValueAtTime(0.05,c.currentTime+0.3);
      }
      var p=Math.max(0,Math.min(1,pitch===undefined?0.3:pitch));
      if(Math.abs(p-wPitch)>0.01){ /* 音调随流速平滑追踪（窄处挤密提速→升调·粗处→降调） */
        wPitch=p;
        wFilter.frequency.setTargetAtTime(320+p*1180,c.currentTime,0.18);
        wGain.gain.setTargetAtTime(isOn()?0.035+p*0.035:0.0001,c.currentTime,0.18);
      }
    }else if(wOn){
      wOn=false; wPitch=-1;
      var c2=wensure(); if(!c2||!wGain)return;
      wGain.gain.cancelScheduledValues(c2.currentTime);
      wGain.gain.linearRampToValueAtTime(0.0001,c2.currentTime+0.3);
    }
  };
  /* gallery 二区试听：风声起→升调→降调 2.6s 自动停（SFX_LIST 无参点击契约适配） */
  window.playWindDemo=function(){
    if(!isOn())return;
    window.SFX.windNoise(true,0.25);
    setTimeout(function(){window.SFX.windNoise(true,0.85);},700);
    setTimeout(function(){window.SFX.windNoise(true,0.4);},1500);
    setTimeout(function(){window.SFX.windNoise(false);},2600);
  };
})();

/* === C9-D3 大气压两用装置音效追加段（2026-12-14·append-only·守卫防重入：既有 play* 名零覆盖） ===
   清单（任务书 T9）：playBasinLid(open) 水银槽盖开合 / playTubeInvert() 玻璃管倒置启动 /
   playEasterEgg() 水版教学彩蛋；全部先判 SFX.isOn() */
(function(){
  if(window.playBasinLid)return;
  var tone=window.SFX&&window.SFX.tone?window.SFX.tone:function(){};
  var isOn=window.SFX&&window.SFX.isOn?window.SFX.isOn:function(){return false;};
  /* 槽盖开合：open=true 拿掉盖（玻璃板滑移轻刮+提起）/ open=false 盖密封（落座闷响+卡扣咔） */
  window.playBasinLid=function(open){
    if(!isOn())return;
    if(open){ tone(540,'triangle',0.07,0.09); tone(880,'sine',0.09,0.07,0.05); }
    else{ tone(320,'triangle',0.06,0.10); tone(150,'sine',0.13,0.17,0.04); tone(1150,'square',0.025,0.07,0.13); }
  };
  /* 玻璃管倒置启动：下行 whoosh（仪式感）＋液柱起步轻咕嘟 */
  window.playTubeInvert=function(){
    if(!isOn())return;
    tone(700,'sine',0.22,0.10); tone(420,'sine',0.26,0.10,0.10); tone(220,'triangle',0.30,0.09,0.24);
    tone(160,'sine',0.10,0.12,0.34);
  };
  /* 水版教学彩蛋：明亮四音上行＋尾音微光 */
  window.playEasterEgg=function(){
    if(!isOn())return;
    tone(659,'triangle',0.12,0.13); tone(784,'triangle',0.12,0.13,0.10);
    tone(988,'triangle',0.14,0.13,0.20); tone(1319,'sine',0.32,0.11,0.32);
  };
  /* gallery 二区试听：盖合→盖开 两声连放（SFX_LIST 无参点击契约适配） */
  window.playBasinLidDemo=function(){
    if(!isOn())return;
    window.playBasinLid(false);
    setTimeout(function(){window.playBasinLid(true);},500);
  };
})();

/* === C9-D4 分子层音效追加段（2026-12-14·append-only·守卫防重入：既有 play* 名零覆盖） ===
   清单（任务书 T4）：playMolLayer(on) 分子层开关提示音（E2-P8 设计书音效清单）；先判 SFX.isOn() */
(function(){
  if(window.playMolLayer)return;
  var tone=window.SFX&&window.SFX.tone?window.SFX.tone:function(){};
  var isOn=window.SFX&&window.SFX.isOn?window.SFX.isOn:function(){return false;};
  /* 分子层开关：on=轻灵三音上行（微观世界点亮）/ off=下行两音收敛 */
  window.playMolLayer=function(on){
    if(!isOn())return;
    if(on){ tone(440,'sine',0.07,0.09); tone(660,'sine',0.08,0.09,0.06); tone(990,'triangle',0.12,0.08,0.13); }
    else{ tone(620,'sine',0.08,0.09); tone(390,'sine',0.10,0.10,0.07); tone(240,'triangle',0.12,0.08,0.15); }
  };
  /* gallery 二区试听：开→关 两拍连放（SFX_LIST 无参点击契约适配） */
  window.playMolLayerDemo=function(){
    if(!isOn())return;
    window.playMolLayer(true);
    setTimeout(function(){window.playMolLayer(false);},900);
  };
})();

/* === C9-D5 活塞抽水机音效追加段（2026-12-14·append-only·守卫防重入：既有 play* 名零覆盖） ===
   清单（任务书 T4）：playPumpStroke(dir) 活塞提/压、playValveFlap(open) 阀门开闭轻响、
   playPumpFlow() 出水声、playPumpFail() 超高失败提示音、playPumpDemo() gallery 试听；先判 SFX.isOn() */
(function(){
  if(window.playPumpStroke)return;
  var tone=window.SFX&&window.SFX.tone?window.SFX.tone:function(){};
  var isOn=window.SFX&&window.SFX.isOn?window.SFX.isOn:function(){return false;};
  /* 活塞行程：up=咕咚（水下闷响+吸入轻哨）/ down=哗（挤压水声+筒壁摩擦） */
  window.playPumpStroke=function(dir){
    if(!isOn())return;
    if(dir==='up'){ tone(180,'sine',0.12,0.14); tone(300,'triangle',0.09,0.08,0.05); tone(520,'sine',0.10,0.05,0.10); }
    else{ tone(240,'triangle',0.10,0.11); tone(140,'sine',0.16,0.13,0.04); tone(620,'sine',0.08,0.06,0.09); }
  };
  /* 阀门开闭轻响：open=塑料片掀开轻哒 / close=落座闷咔 */
  window.playValveFlap=function(open){
    if(!isOn())return;
    if(open){ tone(880,'square',0.022,0.05); tone(1250,'sine',0.03,0.04,0.02); }
    else{ tone(420,'square',0.025,0.06); tone(210,'sine',0.05,0.07,0.02); }
  };
  /* 出水声：股流哗啦（三音错拍如水滴连串） */
  window.playPumpFlow=function(){
    if(!isOn())return;
    tone(700,'sine',0.10,0.07); tone(930,'sine',0.10,0.06,0.09);
    tone(760,'sine',0.12,0.07,0.18); tone(1050,'sine',0.09,0.05,0.27);
  };
  /* 超高失败提示音：低沉两音下行（撞天花板） */
  window.playPumpFail=function(){
    if(!isOn())return;
    tone(392,'triangle',0.16,0.11); tone(294,'triangle',0.20,0.11,0.16); tone(196,'sine',0.26,0.10,0.34);
  };
  /* gallery 二区试听：提→压 两拍连放（SFX_LIST 无参点击契约适配） */
  window.playPumpDemo=function(){
    if(!isOn())return;
    window.playPumpStroke('up');
    setTimeout(function(){window.playPumpStroke('down');},900);
  };
})();

/* === C9-R1a 深水槽/持续水源打磨音效追加段（2026-12-14·append-only·守卫防重入：既有 play* 名零覆盖） ===
   清单（任务书 T2/T6＋设计书 v4 音效清单「深水槽喷射水声」）：playDeepHole(open) 侧孔开关轻响 /
   playDeepRefill() 一键回满启动 / SFX.deepJet(on,strength) 喷射持续水声（strength 0..1 随孔上水深变调变响）/
   playRecycle() 托盘回收轻响 / playDeepDemo() gallery 二区试听；全部先判 SFX.isOn() */
(function(){
  if(window.playDeepHole)return;
  var tone=window.SFX&&window.SFX.tone?window.SFX.tone:function(){};
  var isOn=window.SFX&&window.SFX.isOn?window.SFX.isOn:function(){return false;};
  /* 侧孔开关：open=阀门掀开轻哒+起喷哨 / close=落座闷咔 */
  window.playDeepHole=function(open){
    if(!isOn())return;
    if(open){ tone(760,'square',0.025,0.07); tone(1150,'sine',0.06,0.05,0.02); }
    else{ tone(380,'square',0.03,0.07); tone(190,'sine',0.06,0.09,0.02); }
  };
  /* 一键回满：上行水泡咕嘟三声（水位连续回升启动提示） */
  window.playDeepRefill=function(){
    if(!isOn())return;
    tone(300,'sine',0.09,0.10); tone(420,'sine',0.09,0.10,0.12); tone(560,'triangle',0.12,0.09,0.24);
  };
  /* 托盘回收轻响：短促下行双音（区别于 playDrop 放下） */
  window.playRecycle=function(){
    if(!isOn())return;
    tone(520,'triangle',0.05,0.08); tone(330,'sine',0.07,0.09,0.04);
  };
  /* 喷射持续水声：白噪buffer循环→带通（中心频率=strength 映射 420..1600Hz·深孔高压更亮更响）→gain·
     on/off 淡入淡出0.3s·strength 更新=setTargetAtTime 平滑追踪（禁跳变·锁⑭同源理念）；静音态不起噪 */
  var jctx=null,jSrc=null,jGain=null,jFilter=null,jOn=false,jStr=-1;
  function jensure(){
    if(!jctx){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;jctx=new AC();}
    if(jctx.state==='suspended')jctx.resume();
    return jctx;
  }
  window.SFX=window.SFX||{};
  window.SFX.deepJet=function(on,strength){
    if(on){
      if(!isOn()&&!jOn)return;
      var c=jensure(); if(!c)return;
      if(!jSrc){
        var len=c.sampleRate*2,buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);
        for(var i=0;i<len;i++)d[i]=(Math.sin(i*57.3)*23511.73%1)*2-1; /* sin伪随机噪声（确定性·与flowNoise/windNoise错相） */
        jSrc=c.createBufferSource();jSrc.buffer=buf;jSrc.loop=true;
        jFilter=c.createBiquadFilter();jFilter.type='bandpass';jFilter.frequency.value=700;jFilter.Q.value=0.6;
        jGain=c.createGain();jGain.gain.value=0;
        jSrc.connect(jFilter);jFilter.connect(jGain);jGain.connect(c.destination);
        jSrc.start();
      }
      if(!jOn){
        jOn=true;
        jGain.gain.cancelScheduledValues(c.currentTime);
        jGain.gain.linearRampToValueAtTime(0.04,c.currentTime+0.3);
      }
      var st=Math.max(0,Math.min(1,strength===undefined?0.5:strength));
      if(Math.abs(st-jStr)>0.01){ /* 音调/响度随孔上水深平滑追踪（深孔喷得更远=更亮更响） */
        jStr=st;
        jFilter.frequency.setTargetAtTime(420+st*1180,c.currentTime,0.2);
        jGain.gain.setTargetAtTime(isOn()?0.03+st*0.04:0.0001,c.currentTime,0.2);
      }
    }else if(jOn){
      jOn=false; jStr=-1;
      var c2=jensure(); if(!c2||!jGain)return;
      jGain.gain.cancelScheduledValues(c2.currentTime);
      jGain.gain.linearRampToValueAtTime(0.0001,c2.currentTime+0.3);
    }
  };
  /* gallery 二区试听：喷射起（弱→强→弱）3s 自动停（SFX_LIST 无参点击契约适配） */
  window.playDeepDemo=function(){
    if(!isOn())return;
    window.playDeepHole(true);
    window.SFX.deepJet(true,0.3);
    setTimeout(function(){window.SFX.deepJet(true,0.9);},800);
    setTimeout(function(){window.SFX.deepJet(true,0.45);},1700);
    setTimeout(function(){window.SFX.deepJet(false);},3000);
  };
})();
