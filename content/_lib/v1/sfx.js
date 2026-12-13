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
