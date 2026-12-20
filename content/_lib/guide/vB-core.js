'use strict';
/* c4s3 变体B语音版（修复轮 r5 / g6，蔡总反馈①：要做哪步播哪步）
   即时打断制：新解说到达 → 无条件停掉当前音频、清驻留计时、立即上屏渲染；
   r2 的解说队列机制整体删除，防刷屏交给 engine 的 3s 步骤冷却 / 5s 纠错节流。
   audio ended → 字幕 +400ms 后隐藏、🔁 重播、启动层、三态、collapsed/sleep 判断全部保持现状。 */
(function(){
/* 单7：LS 键 gvb-mode→gvb-mode2，旧键弃读不迁移=一次性救回被半藏角标静默切走的设备（默认回 voice） */
var LS_MODE='gvb-mode2';
var MAX_DUR=15000;      /* 配音同步兜底上限 */
var END_TAIL=400;       /* audio ended 后字幕再驻留 */

function start(){
  if(!window.GuideEngine||!window.GUIDE_DATA)return;
  var LAYER=document.getElementById('guide-layer')||document.body;
  var AUDIOS=(window.GUIDE_DATA&&window.GUIDE_DATA.audios)||{};
  var loadT=now();
  /* D42轮37项①：歌词式单行字幕开关——仅 GUIDE_CFG.lyric===true 的页面（c8两页）走新分支；
     缺省 false＝下方既有渲染/驻留/定位代码逐字不变（他章零碰） */
  var LYRIC=!!(window.GUIDE_CFG&&window.GUIDE_CFG.lyric===true);

  function lsGet(k,def){try{var v=window.localStorage.getItem(k);return v==null?def:v;}catch(e){return def;}}
  function lsSet(k,v){try{window.localStorage.setItem(k,v);}catch(e){}}
  function now(){return (window.performance&&performance.now)?performance.now():Date.now();}

  /* EG2-2：删除左上角变体小标签 badge（改由总站/节卡片「语音讲解」角标标注，见 card-voice-badge.css） */

  /* ---------- 老师浮标：三态循环 voice→text→sleep（r3：voice 态纯净无叠加） ---------- */
  var mode=lsGet(LS_MODE,'voice');
  if(mode!=='voice'&&mode!=='text'&&mode!=='sleep')mode='voice';
  var fab=document.createElement('button');
  fab.className='gvb-fab';
  fab.type='button';
  fab.innerHTML='<span class="gvb-fab-face">🧑‍🏫</span>';
  fab.setAttribute('aria-label','老师解说模式切换');
  LAYER.appendChild(fab);
  /* 叠加图标：voice 态传 null = 从 DOM 摘掉（头像上不留任何角标）；text/sleep 态叠在圆面右下 */
  function setBadge(glyph){
    var b=fab.querySelector('.gvb-fab-badge');
    if(!glyph){if(b&&b.parentNode)b.parentNode.removeChild(b);return;}
    if(!b){b=document.createElement('span');b.className='gvb-fab-badge';fab.appendChild(b);}
    b.textContent=glyph;
  }

  /* ---------- 字幕条（自建，复用 .guide-caption 基础视觉） ---------- */
  var bar=document.createElement('div');
  bar.className='guide-caption gvb-caption';
  bar.innerHTML='<span class="guide-caption-avatar">🎓</span>'+
                '<span class="gvb-speaking"><i></i><i></i><i></i></span>'+
                '<span class="guide-caption-text"></span>'+
                '<button class="gvb-replay" type="button" aria-label="重播这条">🔁</button>';
  bar.style.display='none';
  LAYER.appendChild(bar);
  var txtEl=bar.querySelector('.guide-caption-text');
  var spkEl=bar.querySelector('.gvb-speaking');
  var replayEl=bar.querySelector('.gvb-replay');

  function bottomOff(){
    var cb=document.querySelector('.ctrlbar');
    return cb?Math.round(cb.getBoundingClientRect().height)+8:104;
  }
  /* C 右缘垂直预算（蔡总 2026-11-02 移动端全量铺·单1）：触摸门 = (pointer:coarse) and (hover:none)，
     金球 fab 固定 bottom=110+安全区，压在 📈 浮钮（bottom:56+44高=100）上方互不交叠；桌面走原 ctrlbar 自适应。 */
  var mqTouch=(window.matchMedia&&window.matchMedia('(pointer:coarse) and (hover:none)'))||null;
  function touchGate(){return !!(mqTouch&&mqTouch.matches);}
  function fabBottom(){
    if(touchGate())return 110+((typeof safe==='object'&&safe)?safe.bottom:0);
    var cb=document.querySelector('.ctrlbar');
    return cb?Math.round(cb.getBoundingClientRect().height)+14:110;
  }
  function place(){
    if(LYRIC)placeLyric();/* D42轮37项①：歌词模式位置单源＝.zone顶缘−8（else分支＝既有代码逐字不变） */
    else bar.style.bottom=bottomOff()+'px';
    if(!fabDocked)fab.style.bottom=fabBottom()+'px';
  }
  window.addEventListener('resize',function(){
    refreshSafe();
    hideHint();                                 /* 单7：尺寸变了浮提示定位失效，直接收掉 */
    if(!hideFab()){if(fabDocked||popped)undock();}  /* 宽屏（非触摸门）恢复 right:14px 原定位 */
    else if(!fabDocked&&!popped&&curPos){fabDocked=true;} /* 旋转到窄屏/触摸门且有记忆位 → 重新吸边半藏（单9：弹出态豁免） */
    if(fabDocked)reapplyDock();
    else if(touchGate())reapplyPop();    /* 单9：弹出态随当前边重新定位（curPos 记忆不动） */
    else if(cur)place();
    else fab.style.bottom=fabBottom()+'px';
  });

  /* ---------- P1a 金球拖动吸边（蔡总 2026-10-30）：位移<5px=点击（三态循环零变化）；≥5px=跟手拖动，
     松手吸附最近左/右缘并半藏(露60%)，位置写 localStorage('gvb-fab-pos') 跨页记忆；
     单6b：半藏在触摸门内全宽度生效（原仅 (max-width:900px)），宽屏桌面仍保持 right:14px 原定位；
     拖动避开 iOS 安全区 env(safe-area-inset-*)。 ---------- */
  var LS_POS='gvb-fab-pos';
  var fabDocked=false,curPos=null,justDragged=false,popped=false;/* 单9：popped=点弹出态（resize 不得强制重 dock） */
  var mqNarrow=(window.matchMedia&&window.matchMedia('(max-width:900px)'))||null;
  function narrow(){return !!(mqNarrow&&mqNarrow.matches);}
  /* 单6b：半藏判定 = 触摸门（全宽度）或窄屏（桌面窄窗保留原行为） */
  function hideFab(){return touchGate()||narrow();}
  var safe={top:0,right:0,bottom:0,left:0};
  function refreshSafe(){
    try{
      var p=document.createElement('div');
      p.style.cssText='position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;opacity:0;'+
        'padding-top:env(safe-area-inset-top);padding-right:env(safe-area-inset-right);'+
        'padding-bottom:env(safe-area-inset-bottom);padding-left:env(safe-area-inset-left);';
      document.body.appendChild(p);
      var cs=window.getComputedStyle(p);
      safe={top:parseFloat(cs.paddingTop)||0,right:parseFloat(cs.paddingRight)||0,
            bottom:parseFloat(cs.paddingBottom)||0,left:parseFloat(cs.paddingLeft)||0};
      if(p.parentNode)p.parentNode.removeChild(p);
    }catch(e){safe={top:0,right:0,bottom:0,left:0};}
  }
  function fabW(){return fab.offsetWidth||52;}
  function clampTop(t){
    var w=fabW(),mn=safe.top+4,mx=Math.max(mn,window.innerHeight-w-safe.bottom-4);
    return Math.min(Math.max(t,mn),mx);
  }
  function reapplyDock(){
    if(!curPos)return;
    popped=false;                       /* 单9：一切重吸边路径统一清弹出标记 */
    var w=fabW(),hide=hideFab();
    fab.style.bottom='auto';
    fab.style.top=clampTop(curPos.top)+'px';
    if(curPos.edge==='left'){
      fab.style.left=(hide?safe.left-0.4*w:8+safe.left)+'px';fab.style.right='auto';
    }else{
      fab.style.right=(hide?safe.right-0.4*w:8+safe.right)+'px';fab.style.left='auto';
    }
    fab.classList.add('gvb-docked');
  }
  /* 单9：docked 轻点=完整弹出（保留 curPos 记忆，点空白可原位缩回）；仅触摸门走到这里 */
  function reapplyPop(){
    if(!curPos){fab.style.left='auto';fab.style.right='';fab.style.top='auto';place();return;}
    fab.style.bottom='auto';
    fab.style.top=clampTop(curPos.top)+'px';
    if(curPos.edge==='left'){fab.style.left=(14+safe.left)+'px';fab.style.right='auto';}
    else{fab.style.left='auto';fab.style.right=(14+safe.right)+'px';}
  }
  function popOut(){
    fabDocked=false;popped=true;
    fab.classList.remove('gvb-docked');
    fab.style.transition='';
    reapplyPop();
  }
  function undock(){
    fabDocked=false;curPos=null;popped=false;
    fab.classList.remove('gvb-docked');
    fab.style.left='auto';fab.style.right='';fab.style.top='auto';fab.style.bottom='';fab.style.transition='';
    place();
  }
  function persistPos(){if(curPos)lsSet(LS_POS,JSON.stringify({edge:curPos.edge,top:Math.round(curPos.top)}));}
  var dragState=null;
  fab.addEventListener('pointerdown',function(e){
    if(e.pointerType==='mouse'&&e.button!==0)return;
    justDragged=false;
    var r=fab.getBoundingClientRect();
    dragState={sx:e.clientX,sy:e.clientY,ox:r.left,oy:r.top,w:r.width,moved:false,id:e.pointerId};
    try{fab.setPointerCapture(e.pointerId);}catch(_){}
  });
  fab.addEventListener('pointermove',function(e){
    if(!dragState)return;
    var dx=e.clientX-dragState.sx,dy=e.clientY-dragState.sy;
    if(!dragState.moved){
      if(Math.sqrt(dx*dx+dy*dy)<5)return;
      dragState.moved=true;fabDocked=true;fab.style.transition='none';refreshSafe();
    }
    if(e.cancelable)e.preventDefault();
    var w=dragState.w,left=dragState.ox+dx,top=dragState.oy+dy;
    left=Math.min(Math.max(left,safe.left-w*0.4),Math.max(safe.left-w*0.4,window.innerWidth-safe.right-w*0.6));
    fab.style.left=left+'px';fab.style.top=clampTop(top)+'px';fab.style.right='auto';fab.style.bottom='auto';
    curPos={edge:(left+w/2<window.innerWidth/2)?'left':'right',top:clampTop(top)};
  });
  function endDrag(e){
    if(!dragState)return;
    var moved=dragState.moved;dragState=null;
    try{fab.releasePointerCapture(e.pointerId);}catch(_){}
    if(!moved)return;                 /* <5px：当点击，交给 click 循环三态 */
    justDragged=true;
    fab.style.transition='';
    reapplyDock();                    /* 吸附最近缘并半藏 */
    persistPos();
  }
  fab.addEventListener('pointerup',endDrag);
  fab.addEventListener('pointercancel',function(){dragState=null;fab.style.transition='';});
  /* 载入记忆位：窄屏/触摸门应用吸边半藏；宽屏桌面保持 right:14px 原定位不动 */
  refreshSafe();
  try{
    var rawPos=lsGet(LS_POS,null);
    if(rawPos){
      var pp=JSON.parse(rawPos);
      if(pp&&(pp.edge==='left'||pp.edge==='right')&&typeof pp.top==='number'){
        curPos={edge:pp.edge,top:pp.top};
        if(hideFab()){fabDocked=true;reapplyDock();}
      }
    }
  }catch(e){}
  /* 单6b：触摸门内无拖拽记忆 → 初始即右缘半藏，中心 y=73%vh（蔡总触摸截图值）；桌面不执行 */
  if(!curPos&&touchGate()){
    var fh=fab.offsetHeight||fabW(),vh=window.innerHeight||360;
    curPos={edge:'right',top:clampTop(vh*0.73-fh/2)};
    fabDocked=true;
    reapplyDock();
  }

  /* ---------- 单9：触摸门内点空白（位移<6px、非fab/非hint卡）=缩回半藏；
     capture 纯监听不 preventDefault，canvas 物件点击/拖动原语义照旧；docked 态点空白无动作；
     缩回不写 LS（拖拽记忆 gvb-fab-pos 逻辑逐字节不变） ---------- */
  var blankTap=null;
  document.addEventListener('pointerdown',function(e){
    blankTap=null;
    if(!touchGate()||fabDocked)return;
    if(fab.contains(e.target))return;
    blankTap={x:e.clientX,y:e.clientY};
  },{capture:true});
  document.addEventListener('pointerup',function(e){
    if(!blankTap)return;
    var dx=e.clientX-blankTap.x,dy=e.clientY-blankTap.y;blankTap=null;
    if(dx*dx+dy*dy>=36)return;
    if(fabDocked||fab.contains(e.target))return;
    var t=e.target;
    if(t&&t.closest&&t.closest('.gvb-mode-hint'))return;
    fabDocked=true;reapplyDock();
  },{capture:true});
  document.addEventListener('pointercancel',function(){blankTap=null;},{capture:true});

  /* ---------- 配音播放 ---------- */
  var curAudio=null;
  var curClipId=null;/* D52c轮47项①：当前在播 clip id 单源（playClip 起播置位·stopAudio/settle 清空）＝__gvbAudioState 读口·语音打断验收（case43）：新clip派发即stopAudio掐旧Audio→本id随换新 */
  var audioResumeAt=0,pauseT=0;/* EG3-2 暂停联动：音频续播断点 / 暂停起点（字幕驻留时间冻结用） */
  function setSpeaking(on){spkEl.classList.toggle('on',!!on);}
  function stopAudio(){
    if(curAudio){
      var a=curAudio;curAudio=null;
      try{a.pause();}catch(e){}
    }
    curClipId=null;/* D52c轮47项①：停播即清在播id（打断/收尾/切换统一口径） */
    setSpeaking(false);
  }
  /* 返回 true = 已成功起播（字幕驻留改由 ended 驱动）；false = 走纯文字时长 */
  function playClip(id,onSettled){
    stopAudio();
    if(mode!=='voice'||!id)return false;
    var src=AUDIOS[id];
    if(!src)return false;
    var a=new Audio(src);
    curAudio=a;
    curClipId=id;/* D52c轮47项①：起播即在播id（stopAudio 已先清旧·打断＝旧id→新id 单点切换） */
    var settled=false;
    function settle(failed,blocked){
      if(settled)return;settled=true;
      if(curAudio===a){curAudio=null;curClipId=null;}/* D52c轮47项①：本clip自然结束/失败＝清在播id（仅当未被新clip顶替时清·防误清新id） */
      setSpeaking(false);
      if(!blocked&&window.__gvbClipEndHook){try{window.__gvbClipEndHook(id,failed);}catch(e){}}/* D51轮45 append-only：clip 音频结束(ended)/加载失败(error)单源→页面侧 __gvbClipEndHook（c8_s1 core 据此做 s1-zeroFlat 音频完+真实3s→chain3；blocked=启动层拦截未起播不算完；未注册钩＝零影响他章） */
      /* 反馈①：autoplay 被拦 → 显式启动层（一次生命周期只弹一次）；其余失败/已弹过 → 隐形手势兜底 */
      if(blocked&&!startUsed)showStartLayer();
      else if(failed)armUnlock();
      if(onSettled)onSettled(failed,blocked);
    }
    a.addEventListener('playing',function(){if(curAudio===a){setSpeaking(true);disarmUnlock();}});
    a.addEventListener('pause',function(){if(curAudio===a)setSpeaking(false);});
    a.addEventListener('ended',function(){settle(false,false);});
    a.addEventListener('error',function(){settle(true,false);});
    var p=a.play();
    if(p&&p.catch)p.catch(function(e){settle(true,!!(e&&e.name==='NotAllowedError'));});
    return true;
  }

  /* ---------- r3 反馈①：全屏语音启动层 ---------- */
  function showStartLayer(){
    if(mode!=='voice'||startUsed||startEl)return;
    startUsed=true;
    var el=document.createElement('div');
    el.className='gvb-start';
    el.setAttribute('role','button');
    el.setAttribute('aria-label','点击开启语音讲解');
    el.innerHTML='<div class="gvb-start-card"><span class="gvb-start-icon">🔊</span>'+
                 '<span class="gvb-start-title">点击开启语音讲解</span></div>';/* EG1：删小字 .gvb-start-sub */
    el.addEventListener('click',function(){
      startAck=true;                         /* EG2-1：先确认，之后 say() 一律放行 */
      if(window.GuideEngine&&window.GuideEngine.rearmPending)window.GuideEngine.rearmPending();/* R9主会话热修：认可=引导时钟归零+重武装未播条目（晚认可不丢首条引导） */
      removeStartLayer();
      disarmUnlock();
      if(pendingEntry){                      /* 优先正式开播被闸门拦下的第一条（通常是欢迎词） */
        var pe=pendingEntry;pendingEntry=null;
        say(pe.text,pe.kind,pe.audioId);
      }
      else if(cur){cur.at=now();render();}   /* 兜底：立刻补播当前条 */
      else if(lastIntro)showEntry(lastIntro);/* 兜底：当前条已过期则补播 intro */
    });
    LAYER.appendChild(el);
    startEl=el;
  }
  function removeStartLayer(){
    if(!startEl)return;
    var el=startEl;startEl=null;
    if(el.parentNode)el.parentNode.removeChild(el);
  }

  /* ---------- r2 隐形手势解锁补播（r3 降级为兜底，voice 态才挂） ---------- */
  var unlockArmed=false;
  var startEl=null,startUsed=false;/* r3 启动层元素 / 本次页面生命周期是否已弹过 */
  var startAck=false,pendingEntry=null;/* EG2-1 欢迎词闸门：用户是否已确认播音 / 被闸门拦下的第一条（first-wins） */
  function unlockHandler(){
    if(mode!=='voice'){disarmUnlock();return;}
    disarmUnlock();
    if(window.GuideEngine&&window.GuideEngine.rearmPending)window.GuideEngine.rearmPending();/* R9主会话热修：手势解锁认可同款重武装 */
    if(cur){/* 当前条仍在驻留窗口内：重播 */
      cur.at=now();render();
    }else if(lastIntro&&(now()-loadT)<8000){/* 已过期但页面加载 <8s：补播 intro */
      showEntry({text:lastIntro.text,kind:'intro',audioId:lastIntro.audioId,at:now()});
    }
  }
  function armUnlock(){
    if(mode!=='voice'||unlockArmed)return;
    unlockArmed=true;
    document.addEventListener('pointerdown',unlockHandler,{once:true,capture:true});
    document.addEventListener('keydown',unlockHandler,{once:true,capture:true});
  }
  function disarmUnlock(){
    if(!unlockArmed)return;
    unlockArmed=false;
    document.removeEventListener('pointerdown',unlockHandler,{capture:true});
    document.removeEventListener('keydown',unlockHandler,{capture:true});
  }

  /* ---------- 字幕驻留调度（r5：即时打断，无队列） ---------- */
  var cur=null,hideTimer=null,lastIntro=null;
  function textDur(t){return Math.max(4000,(t||'').length*280);}
  function clearHide(){if(hideTimer){clearTimeout(hideTimer);hideTimer=null;}}
  function scheduleHide(ms){clearHide();hideTimer=setTimeout(hide,ms);}
  function hide(){
    /* 【R9 蔡总 10-29】兜底驻留定时器不得掐灭仍在播的音频：旧 MAX_DUR=15s 到点 hide()→stopAudio() 连带掐音频
       （结论 c6s2-s5a 21.7s 总在开播+15s 被掐=「结论没播完就停掉」终极根因，全库仅它超15s故只结论中招）；
       音频仍在播则自递5s复查，ended/settle 会正常接管收尾 */
    if(curAudio&&!curAudio.paused&&!curAudio.ended){ scheduleHide(5000); return; }
    clearHide();
    stopAudio();
    cur=null;
    bar.classList.remove('show');
    setTimeout(function(){if(!cur)bar.style.display='none';},260);
  }
  function showEntry(entry){
    entry.at=now();
    cur=entry;
    clearHide();
    if(window.__gvbClipHook){try{window.__gvbClipHook(entry.kind||'step',entry.audioId||null);}catch(e){}}/* D49轮44项②：clip 实际播出钩子（append-only·未注册＝零影响）——
      页面 core 侧据此把周期计时归零（s1-guide 的 12s 重计＝消费闩·不依赖引擎 repeat/cooldown 机制）；置 sleep 早退之前＝静默派发同样算一次消费 */
    if(mode==='sleep'){/* 休眠：只记内部状态，不显示不发声 */
      bar.style.display='none';
      bar.classList.remove('show');
      if(window.__gvbClipEndHook&&entry.audioId){try{window.__gvbClipEndHook(entry.audioId,true);}catch(e){}}/* D51轮45 append-only：sleep 静默派发＝音频完同钩即刻走（failed=true·与 __gvbClipHook 置早退前同口径） */
      return;
    }
    if(HOLD_INTRO&&entry.kind==='intro')holdArm();/* D46轮41项②：欢迎词上屏即合闲置闸（sleep 态不 arm·text 模由 render 文本调度路开闸） */
    render();
  }
  function say(text,kind,audioId){
    if(!text)return;
    var entry={text:text,kind:kind||'step',audioId:audioId||null,at:now()};
    if(entry.kind==='intro')lastIntro=entry;
    /* EG2-1 欢迎词闸门：voice 模式未经用户确认前，一律不出声、不显字幕 */
    if(mode==='voice'&&!startAck){
      /* 防死锁b：本生命周期启动层已弹过且已移除 = 用户已确认过，直接放行 */
      if(startUsed&&startEl===null){startAck=true;}
      else{
        if(!startEl)showStartLayer();        /* 首次 say 必弹启动卡（不再依赖 blocked） */
        if(!pendingEntry)pendingEntry=entry; /* first-wins：保住欢迎词不被后续条目顶掉 */
        return;
      }
    }
    /* r5：要做哪步播哪步——无条件打断在播音频，新条立即上屏 */
    clearHide();stopAudio();
    showEntry(entry);
  }
  function render(){
    if(!cur)return;
    bar.classList.remove('err','shake','show');
    void bar.offsetWidth;/* 强制 reflow，重放入场动画与抖动 */
    txtEl.textContent=cur.text;
    bar.style.display='flex';
    place();
    if(cur.kind==='error')bar.classList.add('err','shake');
    bar.classList.add('show');
    replayEl.style.display=(cur.audioId&&mode==='voice')?'':'none';
    var entry=cur;
    var playing=playClip(entry.audioId,function(failed,blocked){
      if(cur!==entry)return;
      if(HOLD_INTRO&&entry.kind==='intro'&&!blocked)holdScheduleRelease(failed?Math.max(600,textDur(entry.text)-(now()-entry.at)):0);/* D46轮41项②：intro 音频 ended→0ms 开闸；failed=文本余量兜底；blocked=启动层在屏保持合闸待点击后 render 接管 */
      setSpeaking(false);
      if(blocked&&startEl){clearHide();return;}/* 启动层在屏：字幕留住，点击解锁后由 render() 接管 */
      /* 音频正常结束：字幕再驻留 400ms；加载失败/被拦截：回退纯文字时长 */
      scheduleHide(failed?Math.max(600,textDur(entry.text)-(now()-entry.at)):END_TAIL);
    });
    if(!playing){setSpeaking(false);scheduleHide(textDur(entry.text));if(HOLD_INTRO&&entry.kind==='intro')holdScheduleRelease(textDur(entry.text));if(window.__gvbClipEndHook&&entry.audioId){try{window.__gvbClipEndHook(entry.audioId,true);}catch(e){}}}/* D46轮41项②：无音频/text 模＝intro 文本调度完同口径开闸；D51轮45 append-only：text 模/无音频源＝无 ended 事件→同钩即刻走 failed=true */
    else scheduleHide(MAX_DUR);/* 兜底上限，ended 会更早接管 */
    if(LYRIC)lyricBegin(entry,playing);/* D42轮37项①：歌词式行调度（append-only·flag off 不进） */
  }

  /* ---------- D46轮41项②：欢迎词闲置闸（仅 GUIDE_CFG.holdUntilIntro===true 启用·append-only·缺省 off 分支逐字不变·全库仅 c8_s1 页接线）
     语义：intro 音频 ended（无音频/text 模＝intro 文本调度完 textDur）之前冻结 steps 触发轮询——复用引擎 setPause（GuideEngine.pause），
     core RS.idle 计时零改·闸在引擎侧＝「闲置>12s」从欢迎词播完起算：开闸瞬间若 idle 已>12，由引擎解冻首帧上升沿立即触发
     （start-layer 点击本就自带 rearmPending；活跃用户＝最后交互+12s）；
     onPause 守卫吞掉 hold 自致的暂停回调（防暂停 intro 音频自身·防 doReset「暂停中重施暂停」路径掐欢迎词字幕）；
     HOLD_CAP=45s 看门狗兜底防音频异常永久冻结；holdArm/holdRelease 幂等（doReset 重放 intro 时重入只刷看门狗）。 ---------- */
  var HOLD_INTRO=!!(window.GUIDE_CFG&&window.GUIDE_CFG.holdUntilIntro===true);
  var HOLD_CAP=45000;
  var introHoldOn=false,holdSelfPause=false,introHoldWatch=null;
  function holdArm(){
    if(introHoldWatch)clearTimeout(introHoldWatch);
    introHoldWatch=setTimeout(holdRelease,HOLD_CAP);/* 看门狗先刷再判重入 */
    if(introHoldOn)return;
    introHoldOn=true;
    if(window.GuideEngine&&GuideEngine.pause)GuideEngine.pause(true);
  }
  function holdRelease(){
    if(introHoldWatch){clearTimeout(introHoldWatch);introHoldWatch=null;}
    if(!introHoldOn)return;
    introHoldOn=false;
    window.__gvbIntroEndN=(window.__gvbIntroEndN||0)+1;/* D49轮44项②：intro 结束事件计数（append-only·holdRelease 单点＝音频ended/文本调度完/45s看门狗/切text·sleep模 四路同口径）——
      页面 core 侧 tick 消费此计数＝引导提醒计时武装点（未消费＝零影响·缺省无副作用） */
    if(window.GuideEngine&&GuideEngine.pause){holdSelfPause=true;GuideEngine.pause(false);holdSelfPause=false;}
  }
  function holdScheduleRelease(ms){setTimeout(holdRelease,Math.max(0,ms||0));}
  if(HOLD_INTRO)window.__gvbHold={armed:function(){return introHoldOn;},release:holdRelease};/* 探针钩子：仅 holdUntilIntro 页暴露（同 __gvbLyric 纪律） */
  /* D52c轮47项①（append-only·缺省无副作用·他章零碰）：语音在播状态读口——当前在播 clipId＋isPlaying 布尔；
     页面/探针据此验收「语音打断」：新clip派发瞬间 stopAudio 掐旧Audio→clipId 即换新、isPlaying 不出现两条并存（无队列/无叠播） */
  window.__gvbAudioState=function(){return {clipId:curClipId,isPlaying:!!(curAudio&&!curAudio.paused&&!curAudio.ended)};};
  /* D53轮48项②（append-only·缺省无副作用·他章零碰——钩子 vB 单源暴露，页面 core markUser 单点调用）：
     任何用户动作（与 core lastUserT/guideKilled 同事件源：开始/轻推/重新开始/重置/滑杆/复选/拖器材/踏板点击）→立即停播当前语音＋收字幕（静默停·不等播完·不排队）；
     动作若触发新 clip→playClip 既有 stopAudio 前置＝旧停后立即播新（D52c 打断语义保留）；guideKilled/12s周期/武装语义在 core 侧零改；
     intro 在播被动作打断→holdRelease 立即开闸（防引擎 45s 看门狗冻结；core 侧 guideKilled 已置＝引导永久解除，不武装） */
  window.__gvbUserStop=function(){
    if(introHoldOn)holdRelease();
    if(LYRIC)lyricStop();/* 歌词行调度器/监听清理（模式不切·仅停当前条） */
    clearHide();stopAudio();
    cur=null;
    bar.classList.remove('show');
    setTimeout(function(){if(!cur)bar.style.display='none';},260);/* 与 EG4a onStop/hide() 同收尾口径 */
  };

  /* ---------- D42轮37项①：歌词式单行字幕（仅 GUIDE_CFG.lyric===true 启用·append-only·缺省 off 分支逐字不变）
     断行（D48轮43项⑤改）：say 文本只按句边界 。！？； 断行·每行完整一句（标点保留·禁逗号贪心拆句·禁硬切/碎片并句）·超宽句由 lyricFit 缩字号适配单行（禁截断）·行数组一次算好缓存于 entry._ly；
     随播报速度：有 audio 且在播→行时间窗＝该行字数/总字数×audio.duration·由 timeupdate/currentTime 驱动换行（真实语速✔）；
     无 audio/静音→兜底调度 4.2字/秒 同口径推进；entry 结束→.2s 淡出（沿用 hide() 收尾·bar transition 覆盖为 .2s）；
     换行微过渡 .15s opacity+translateY(4px)（禁瞬跳）；任何时刻只渲染当前行（禁多行堆叠）；
     单行显示：white-space:nowrap·固定高 1.5em·font 13px（≤640档 12px·D48轮43项⑤超宽句lyricFit缩字号下限7px）·max-width:92vw·居中（D48轮43项④：placeLyric自写left:50%单源）·pointer-events:none；
     位置单源：caption 底缘＝.zone rect 顶−8（resize/fitZone 后重测·换行时亦重测）→恒在控制栏上方、永不压面板。 ---------- */
  var LYRIC_CPS=4.2;        /* 兜底调度：字/秒 */
  var LYRIC_MAX=20;         /* 单行上限（字） */
  var LYRIC_FRAG=6;         /* 短于此的碎片并入邻行 */
  var LYRIC_SWAP=150;       /* 换行微过渡 ms（.15s） */
  var lyricTimer=null,lyricStyleEl=null,lyricActive=null,lyricZoneRO=null;
  function lyricIsBreak(ch){return '。！？；'.indexOf(ch)>=0;}/* D48轮43项⑤：只认句边界（逗号/顿号不再断行·禁贪心拆句） */
  function splitLyricLines(text){
    /* D48轮43项⑤：整句断行＝只按 。！？； 句边界切·每行完整一句（标点保留在行尾）·末尾无标点余串自成一行·
       禁逗号贪心拆句/禁LYRIC_MAX硬切/禁碎片并句——超宽句由 lyricFit 缩字号适配单行（禁截断） */
    var lines=[],buf='',i,ch;
    for(i=0;i<(text||'').length;i++){
      ch=text.charAt(i);buf+=ch;
      if(lyricIsBreak(ch)){lines.push(buf);buf='';}
    }
    if(buf)lines.push(buf);
    return lines.length?lines:[text];
  }
  function lyricInit(){
    if(!lyricStyleEl){
      lyricStyleEl=document.createElement('style');
      lyricStyleEl.textContent=
        '.gvb-caption.lyric{height:1.5em;padding:0;max-width:92vw;white-space:nowrap;overflow:hidden;'+
          'justify-content:center;text-align:center;pointer-events:none;line-height:1.5;'+
          /* lyric 态入场位移废止＝transform 恒 translate(-50%,0)：结束只走 opacity .2s 淡出（规格口径）；
             rect 不再吃 transition 相位（无头环境过渡不走帧会卡在 translate(-50%,14px)＝D41 同类伪影，定位随之漂移14px） */
          'transform:translate(-50%,0);transition:opacity .2s ease}'+
        '.gvb-caption.lyric .gvb-speaking,.gvb-caption.lyric .gvb-replay,.gvb-caption.lyric .guide-caption-avatar{display:none!important}'+
        '.gvb-caption.lyric .guide-caption-text{white-space:nowrap;line-height:1.5;transition:opacity .15s ease,transform .15s ease}'+
        '.gvb-caption.lyric .guide-caption-text.lyric-out{opacity:0;transform:translateY(4px)}';
      (document.head||document.documentElement).appendChild(lyricStyleEl);
    }
    bar.classList.add('lyric');
    /* D42轮37项①位置单源加固：.zone 尺寸变化（fitZone梯队/剪绳钮出现等控制栏增高）→ResizeObserver 即时重测，
       不依赖行调度 tick（暂停冻结/entry 间隙也跟随） */
    if(window.ResizeObserver){
      var zObs=document.querySelector('.zone');
      if(zObs){
        lyricZoneRO=new ResizeObserver(function(){if(cur)placeLyric();});
        lyricZoneRO.observe(zObs);
      }
    }
    /* 探针/调试钩子（仅 lyric 页暴露·append-only） */
    window.__gvbLyric={
      say:function(text,audioId){startAck=true;say(text,'step',audioId||null);},
      setMode:function(m){if(m==='voice')startAck=true;mode=m;applyMode(true);},
      getMode:function(){return mode;},
      place:function(){placeLyric();},/* 探针核位用：即时按 .zone 现值重放位置单源 */
      state:function(){
        if(!cur)return null;
        var ly=cur._ly||null;
        return {text:cur.text,at:cur.at,mode:mode,
          lines:ly?ly.lines:null,idx:ly?ly.idx:-1,clock:ly?ly.clock:null,total:ly?ly.total:0,
          audioT:(ly&&ly.audio)?ly.audio.currentTime:null,
          audioD:(ly&&ly.audio&&isFinite(ly.audio.duration))?ly.audio.duration:null};
      },
      clear:function(){
        clearHide();stopAudio();cur=null;lyricStop();
        bar.classList.remove('show');
        setTimeout(function(){if(!cur)bar.style.display='none';},260);
      }
    };
  }
  function lyricZoneTop(){
    var z=document.querySelector('.zone');
    if(z){var r=z.getBoundingClientRect();if(r.width>0||r.height>0)return r.top;}
    return window.innerHeight-bottomOff();/* 无 .zone 页兜底＝ctrlbar 口径 */
  }
  function placeLyric(){
    /* 位置单源：caption 底缘＝.zone rect 顶−8 → CSS bottom＝innerHeight−zoneTop+8（resize/fitZone/换行后重测） */
    bar.style.left='50%';/* D48轮43项④：水平居中单源＝自写left:50%（lyric CSS translate(-50%,0)照旧·base .gvb-caption 的 translate(calc(-50% − 36px),14px) 偏移规则不叠加） */
    lyricFit();
    bar.style.height='1.5em';
    bar.style.bottom=Math.max(0,Math.round(window.innerHeight-lyricZoneTop()+8))+'px';
  }
  function lyricFit(){
    /* D48轮43项⑤：超宽整句缩字号适配单行（禁截断）——基准13px（≤640档12px）先复位再量 scrollWidth·
       超可用宽（bar.clientWidth·兜底92vw）按比例缩·下限7px；文本设置后由 lyricShowLine 再调一次（placeLyric时机文本可能未换） */
    var base=(window.innerWidth<=640?12:13);
    bar.style.fontSize=base+'px';
    if(txtEl&&txtEl.textContent){
      var avail=bar.clientWidth>0?bar.clientWidth:Math.round(window.innerWidth*0.92);
      var w=txtEl.scrollWidth;
      if(avail>0&&w>avail)bar.style.fontSize=Math.max(7,Math.floor(base*avail/w*10)/10)+'px';
    }
  }
  function lyricBegin(entry,playing){
    lyricStop();
    if(!entry._ly){/* 行数组一次算好缓存于 entry（render 重入复用） */
      var lines=splitLyricLines(entry.text||'');
      var cum=[],acc2=0,total=0,i;
      for(i=0;i<lines.length;i++)total+=lines[i].length;
      for(i=0;i<lines.length;i++){acc2+=lines[i].length;cum.push(total?acc2/total:1);}
      entry._ly={lines:lines,cum:cum,total:total||1,idx:-1,clock:null,swapT:null,audio:null,onTime:null};
    }
    var ly=entry._ly;
    ly.idx=-1;ly.clock=null;ly.audio=(playing&&curAudio)?curAudio:null;
    lyricActive=entry;
    lyricShowLine(entry,0);
    if(ly.audio){
      ly.onTime=function(){lyricTick(entry);};
      ly.audio.addEventListener('timeupdate',ly.onTime);/* 真实语速：timeupdate/currentTime 驱动换行 */
      ly.audio.addEventListener('playing',ly.onTime);
    }
    lyricTimer=setInterval(function(){lyricTick(entry);},150);/* audio 未起播/静音间隙同口径兜底推进 */
  }
  function lyricTick(entry){
    if(cur!==entry||!entry._ly||mode==='sleep'){lyricStop();return;}
    placeLyric();/* 每拍重测 .zone 顶＝resize/fitZone/控制栏增钮（如剪绳出现）后位置单源持续跟随（暂停冻结只管行不管位置） */
    if(pauseT)return;/* EG3-2 暂停期间行推进冻结（恢复由 onPause(false) 补 at 后继续） */
    var ly=entry._ly,a=ly.audio,f;
    if(a&&a===curAudio&&!a.paused&&isFinite(a.duration)&&a.duration>0){
      f=a.currentTime/a.duration;ly.clock='audio';/* 行时间窗＝该行字数/总字数×duration */
    }else{
      f=(now()-entry.at)/1000*LYRIC_CPS/ly.total;ly.clock='fallback';/* 无audio/静音兜底 4.2字/秒 */
    }
    if(f>1)f=1;if(f<0)f=0;
    var idx=ly.cum.length-1;
    for(var i=0;i<ly.cum.length;i++){if(f<ly.cum[i]){idx=i;break;}}
    if(idx<ly.idx)idx=ly.idx;/* 时钟源切换（audio→兜底）禁回跳＝行索引单调 */
    if(idx!==ly.idx)lyricShowLine(entry,idx);
  }
  function lyricShowLine(entry,idx){
    var ly=entry._ly;
    if(!ly||idx<0||idx>=ly.lines.length)return;
    var first=(ly.idx<0);
    ly.idx=idx;
    placeLyric();/* 换行时重测 .zone 顶（fitZone 后单源跟随） */
    if(ly.swapT){clearTimeout(ly.swapT);ly.swapT=null;}
    if(first){txtEl.classList.remove('lyric-out');txtEl.textContent=ly.lines[idx];lyricFit();return;}/* D48轮43项⑤：文本落位后缩字号适配 */
    txtEl.classList.add('lyric-out');/* 换行微过渡 .15s opacity+translateY(4px)·禁瞬跳 */
    ly.swapT=setTimeout(function(){
      ly.swapT=null;
      txtEl.textContent=ly.lines[idx];/* 任何时刻只渲染当前行 */
      void txtEl.offsetWidth;
      txtEl.classList.remove('lyric-out');
      lyricFit();/* D48轮43项⑤：换行后缩字号适配 */
    },LYRIC_SWAP);
  }
  function lyricStop(){
    if(lyricTimer){clearInterval(lyricTimer);lyricTimer=null;}
    var e=lyricActive;lyricActive=null;
    if(e&&e._ly){
      var ly=e._ly;
      if(ly.swapT){clearTimeout(ly.swapT);ly.swapT=null;}
      if(ly.audio&&ly.onTime){
        try{ly.audio.removeEventListener('timeupdate',ly.onTime);ly.audio.removeEventListener('playing',ly.onTime);}catch(_){}
      }
      ly.onTime=null;
    }
  }

  /* ---------- 🔁 重播当前条 ---------- */
  replayEl.addEventListener('click',function(e){
    e.stopPropagation();
    if(!cur||!cur.audioId||mode!=='voice')return;
    cur.at=now();
    render();
  });

  /* ---------- 单7：切态浮提示（角标半藏后唯一可见的状态反馈，2.5s 自隐） ---------- */
  var HINT_TXT={text:'已切字幕-only·轻点金球回语音',sleep:'老师休眠中·轻点金球唤醒',voice:'语音已恢复'};
  /* 单9：docked 轻点弹出时报当前状态（与三态切换文案区分），复用同卡同 2.5s 自隐 */
  var POP_HINT={voice:'当前：语音+字幕·再点切换·点空白缩回',text:'当前：只字幕·再点切换·点空白缩回',sleep:'当前：休眠·再点切换·点空白缩回'};
  var hintEl=null,hintT=null;
  function hideHint(){
    if(hintT){clearTimeout(hintT);hintT=null;}
    if(!hintEl)return;
    var e=hintEl;hintEl=null;
    e.classList.remove('show');
    setTimeout(function(){if(e.parentNode)e.parentNode.removeChild(e);},220);
  }
  function showHint(msg){
    hideHint();
    var txt=msg||HINT_TXT[mode];
    if(!txt)return;
    var el=document.createElement('div');
    el.className='gvb-mode-hint';
    el.textContent=txt;
    LAYER.appendChild(el);
    var r=fab.getBoundingClientRect(),h=el.offsetHeight||0,w=el.offsetWidth||0;
    var vh=window.innerHeight||360,vw=window.innerWidth||360;
    var top=Math.min(Math.max(r.top+r.height/2,h/2+8+safe.top),Math.max(h/2+8+safe.top,vh-h/2-8-safe.bottom));
    el.style.top=Math.round(top)+'px';
    /* 贴 fab 外侧：右缘吸边→卡在左；左缘吸边→翻到右，避免出视口 */
    if(r.left+r.width/2<vw/2){el.style.left=Math.round(r.right+8)+'px';el.style.right='auto';}
    else{el.style.right=Math.round(vw-r.left+8)+'px';el.style.left='auto';}
    hintEl=el;
    void el.offsetWidth;
    el.classList.add('show');
    hintT=setTimeout(hideHint,2500);
  }

  /* ---------- 三态循环 ---------- */
  function missedWindow(){
    if(!cur)return 0;
    var span=cur.audioId?MAX_DUR:textDur(cur.text);
    var left=span-(now()-cur.at);
    return left>0?left:0;
  }
  function applyMode(persist){
    fab.classList.remove('mode-voice','mode-text','mode-sleep');
    fab.classList.add('mode-'+mode);
    setBadge(mode==='voice'?(touchGate()?'🔊':null):mode==='text'?'🔇':'💤');/* 单9：触摸门内 voice 补🔊角标，桌面 voice 仍无角标 */
    fab.setAttribute('aria-label',mode==='voice'?'语音+字幕':mode==='text'?'只字幕':'老师休眠中，点击唤醒');
    if(mode==='sleep'){
      removeStartLayer();
      disarmUnlock();
      clearHide();stopAudio();
      bar.style.display='none';
      bar.classList.remove('show');
    }else if(mode==='text'){
      removeStartLayer();
      disarmUnlock();
      stopAudio();
      if(cur){
        replayEl.style.display='none';
        scheduleHide(Math.max(800,textDur(cur.text)-(now()-cur.at)));
      }
    }else{/* voice：切回时若当前条仍在窗口内则重播（覆盖「先关声音后开」场景） */
      if(cur&&missedWindow()>0){cur.at=now();render();}
    }
    if(HOLD_INTRO&&introHoldOn&&mode!=='voice')holdRelease();/* D46轮41项②：切 text/sleep 即开闸（闸语义仅 voice 模有效） */
    if(persist!==false)lsSet(LS_MODE,mode);
  }
  fab.addEventListener('click',function(){
    if(justDragged){justDragged=false;return;}/* P1a：拖动松手误触发的 click 不切三态 */
    /* 单9：触摸门内 docked 轻点 = 完整弹出 + 报当前状态（不进三态循环） */
    if(fabDocked&&touchGate()){
      popOut();
      showHint(POP_HINT[mode]);
      return;
    }
    mode=mode==='voice'?'text':mode==='text'?'sleep':'voice';
    if(mode==='voice')startAck=true;/* EG2-1 防死锁a：用户显式手势切到语音=同意播音 */
    applyMode(true);
    showHint();
  });

  /* ---------- 初始化 + 接入引擎 ---------- */
  applyMode(false);
  place();
  if(LYRIC)lyricInit();/* D42轮37项①：样式注入＋探针钩子（仅 lyric 页执行·off 页零碰） */

  GuideEngine.init({
    onIntro:function(m,intro){
      if(intro&&intro.text)say(intro.text,'intro',intro.audio);
    },
    onStep:function(step){
      say(step.say,'step',step.audio);
    },
    onError:function(err){
      say(err.fix,'error',err.audio);
    },
    onFree:function(free){
      say(free.note,'free',free.audio||null);
    },
    /* EG4a：引擎/页面调用的即时静音——停当前音频+清隐藏定时器+字幕条移除 show 态+当前条目引用置空 */
    onStop:function(){
      clearHide();
      stopAudio();
      cur=null;
      bar.classList.remove('show');
      setTimeout(function(){if(!cur)bar.style.display='none';},260);
    },
    /* EG3-1【接口契约3】引擎重置配合：被欢迎词闸门拦下的旧条目不带进新周期；
       startAck/startUsed/startEl 一律不碰（用户已确认过播音，禁重新弹启动卡） */
    onReset:function(){
      pendingEntry=null;
    },
    /* EG3-2【接口契约4】暂停联动：音频续播不重播、字幕冻结显示（DOM 与 cur 保留）、驻留倒计时停摆 */
    onPause:function(paused){
      if(introHoldOn||holdSelfPause)return;/* D46轮41项②：hold 自致暂停回调吞掉（防暂停 intro 音频自身/防 doReset 暂停中重施暂停掐欢迎词；s1 页不调 GUIDE_PAUSE·外部零冲突） */
      if(paused){
        pauseT=now();
        if(curAudio){
          try{audioResumeAt=curAudio.currentTime;curAudio.pause();}catch(e){}
        }
        clearHide();
        return;
      }
      if(curAudio){
        try{
          curAudio.currentTime=audioResumeAt;
          var pr=curAudio.play();
          if(pr&&pr.catch)pr.catch(function(){});
        }catch(e){}
      }
      if(cur){
        /* 暂停期间驻留倒计时冻结：把暂停时长补回 at，再按剩余窗口重挂（至少留 END_TAIL，防恢复瞬间字幕消失） */
        if(pauseT)cur.at+=now()-pauseT;
        scheduleHide(Math.max(END_TAIL,missedWindow()));
      }
      pauseT=0;
    },
    /* 【接口契约6·R5】queue:true 条目排队判定：当前是否有语音真在播 */
    isAudioPlaying:function(){return !!(curAudio&&!curAudio.paused&&!curAudio.ended);}
    /* D59轮54：当前在播clip id 读口（append-only·供 engine-core conclSelfPlaying 判"被保护结论自身音频是否在播"＝假打断绝迹） */
    ,curClipId:function(){return curClipId;}
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);
else start();
})();
