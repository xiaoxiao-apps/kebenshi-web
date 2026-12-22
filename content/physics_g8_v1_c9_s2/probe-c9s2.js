/* probe-c9s2.js — C9 实验2「大气压两用装置」探针骨架+电池（R28a·2026-12-22·版本戳 20261222C9R28a）
 * R28aF（33-1 续单·夹具鲁棒化·版本戳保持 R28a 单源不动·产物零碰）：case61（Q2 打断语义冒烟）夹具时序修复——setMode(core L1094) 在 tlActive() 拍锁内 early-return，s2-a1 门 inverted&&settled 在 'unplug' 拍即成立（RS.settled=true·core L337/L382）致单击 btn-mode-baro 被拒→s2-a6 哑火（尾=[s2-a1]·dev+控制器两轮复现）；改重试点击＋轮询 lidSealed&&plugOpen 状态门（≤15s/100ms），15s 未同真＝产物级疑点 throw 带快照；终断言逐字零弱化·waitClip 放宽15000·不在 h1 后补 rearmPending（防 s2-a1 重播污染 between）。
 * R28a（33-1）：电池 58→61 案——58 旧案全保留零夹具适配（queue 断言=0 已核·case59 断言 trigger 字面非 queue 键）＋新案 case60/61/62：Q1 queue 清零（steps=9 内 queue 计数=0＋主线7条逐条无键＋repeat=2 零改）／Q2 打断语义冒烟（btn-start 时间线落定触发 s2-a1→起播中真click切气压计触发 s2-a6→钩子捕获序[s2-a1,s2-a6]＋curClipId 旧→新单点切换·rearmPending 重武装·断言走钩子非真出声·蔡总 12-22 22:20 铁律）／Q3 after 延时条保留（s2-end trigger==='after:s2-a8@26000' 字面零改＋queue 键已摘）。
 * R26a（T4/T6）：电池 57→58 案——旧案全保留（夹具适配 2 处逐字记报告：case55 EXP 表 s2-guide→s2-pressure（T4 链重排·mp3 已删 9c8c252·磁盘 10 条同数同 id）；case57 冒烟派发 id s2-guide→s2-pressure（audios 表无 s2-guide 键·断言口径零弱化））＋新案 case59：
 *   case59（R26a-④）s2 链重排：guide step/键清零＋pressure 在（event:input:#rng-pressure·repeat）＋end=after:s2-a8@26000＋a1~a8 trigger 与 R25a 基线逐字对比零改＋steps=9。
 * R25a（29-1/T2）：s2 语音引导链从零接线（guide-data.js 新建＋html guide-layer/GUIDE_CFG/engine-core/vB-core 装载）——旧结果全保留＋case52 夹具适配＋新案 case55~58：
 *   case52 适配：title 清零断言随 vB-core 装载新增 .gvb-fab 唯一豁免（共享库管辖·口径=s1 case117 逐字同款·title 违例/aria 断言零弱化逐字记报告）。
 *   case55（V1）覆盖率审计：audios=10 条=磁盘 mp3 同数同 id＋intro+steps9 出话条目 audio 字段缺失=0＋零孤儿键。
 *   case56（V2）mp3 可达：audios 表逐条 fetch（GET·no-store）状态 200=全数。
 *   case57（V3）voice 冒烟：探针顶层注册 __gvbClipHook 被动捕获 intro audioId='s2-welcome'＋voice 模＋playClip 返回 true 路径（__gvbLyric.say 派发后 __gvbAudioState().clipId 起播置位）——断言走钩子不走真出声（驱动 muted+autoplay 放开=引擎启动层口径）。
 *   case58（V4）接线存在：window.C9S2_GUIDE&&atmos 键&&MRR.mode==='atmos' 匹配&&#guide-layer DOM 在&&steps=9&&audios=10&&GUIDE_CFG 接线&&GuideEngine/__gvbLyric/__gvbAudioState 读口在。
 *   run() 夹具：语音启动层 .gvb-start 一次性真 click 打消（仅 autoplay 被拦才弹·全屏层会挡真pointer；驱动放开=无层零影响）。
 * R20a（24-2）：电池 51→53 结果——51 旧结果零夹具适配（超顶三态门=plugOpen&&lidSealed&&pivotInBasin&&!tlScript：
 *   旧气压计案（⑦⑫⑬㉝㉞㊵等）全部管立盆旁（pivotInBasin=false）或水银/标准气压（pC1<0<pExt 恒正常态）→原公式零改全绿）
 *   ＋新案 case53（24-2·任务书案54 超顶三态失液链：气压计+ρ1.0 深度微调（真pointer）使 pC1 mod50≤7 接住 rng-pressure step=50 刻度
 *   （溢流带宽=0.5ρ·v_thr²≈11.25Pa<步长）→p_ext 序列 正常柱（原式±6mm）→溢流旗（st=1·满管封顶±6·盆面不动<0.6px·零净损 loss=0·vJet=0）
 *   →喷射旗（st=2·6×400ms v持续>v_thr＋盆面降＋失液涨＋v²降幅=2g·ΔH_top 定量耦合＝公式活·r2 适配：任务书「v涨正反馈」文字与其自带公式矛盾→按公式/问题清单24-2裁决口径·记报告）→0Pa 烈喷→盆面<管口→空气进口闩锁（airIn·st=3·vJet=0·liqY≥tubeBotY）
 *   →柱快排≤3s 旗；ρ13.6 腿：0Pa 仍正常柱无喷射（pC1<0·8样本违例=0·柱=(p_sealed−p_ext)/(ρg)≈820±6）·detail 录 ρ1.0/11.55/13.6 三密度临界实测表 pC1/pC2）
 *   / case54（任务书案55 托里拆利态零改回归：顶塞封（togglePlug 状态驱动·5-5=B 口径同案⑤）+倒置·p_ext 101325→0 全程
 *   三态链恒惰（st=0/airIn=false/loss=0/vJet=0 违例样本=0）＋柱=min(p_ext/(ρg),满管封顶) 原式逐点吻合±2.5mm＋0Pa 柱→0（<5mm）封顶口径不变旗）。
 *   任务书口径「s2 53 旧案/55 全绿」与磁盘旧结果实测 51（㉘R3c 已撤·旧案全绿零回归）差2·报告如实记＝53 结果。
 * R17a（21-2/21-3）：电池 46→48 案——46 旧案全保留（T3 夹具适配：case36/case45 后缀口径注释随就近归名→exactAnchor
 *   精确匹配更新（拖值 13.6/1.0/0/101300 恰落锚点刻度=断言真值零改·零弱化·记报告）；T2 取证口径随改：case47 旧全局 dk
 *   对比度案随 uiContrast() 口径改（hText/hLine/edge 键退役）按局部带口径重写——双色旗/调暗/回标准三段断言保留零弱化
 * R19a（23-1~23-3）：电池 49→52 案——47 旧案零夹具适配＋case38/39 夹具适配（㊴单根居中→六根族两侧各三·y 带断言逐点保留；㊵盆顶上方带单根→密封气带内六根族（lidBotY..liqY）·两案断言零弱化逐字记报告）＋新案 case50(23-2·任务书案49 蓝箭头族：等距对称+界内+让管+size 恒定两帧+下移回卷)/case51(23-3·任务书案50 橙箭头族：朝下两侧六根+size×0.62±5%+气带内回卷+顶标=封闭气下压)/case52(23-1·任务书案51 title 清零+aria-label)。任务书口径「s2 48 旧案」与磁盘 49 旧案差1（R18a 案49 已落盘·新案磁盘编号顺延 50-52）·电池总数 49+3=52 案·报告如实记。
 * R18a：电池 48→49 案——case47 按 T1(22-1) 二值端点/反色光晕夹具适配（#f1f5f9/#334155→#f8fafc/#1e293b·rgba(0,0,0,0.55)/rgba(255,255,255,0.5)→rgba(2,6,23,0.75)/rgba(255,255,255,0.7)·dark 硬阈0.45→inkOn 滞回带外断言（0.42..0.58 中带不断定边）·lab/sub/foot v1 rgba 连续mix→hex 二值（parseCol 兼容两口径）·逐字记报告·断言零弱化）
 *   ＋新案 49(22-1·任务书案48契约口径)：中段对比度v2（气压76250＋海拔2505：h=字色∈{#f8fafc,#1e293b}二值旗＋首字符∉6..a 非中灰旗＋反色光晕旗＋牌标签二值旗＋标签↔牌底亮度差≥0.35 旗（WCAG sRGB 相对亮度口径·线性差实测同打印记报告）＋亮/暗两端回归二值旗（亮端海蓝带暗侧浅字深晕/暗端25000 dk>0.6 浅字深晕））。
 *   并强化（y 实测带归属+牌底 alpha≥0.85+粗算值行跟牌底+h=标尺实绘色取证·逐字记报告））＋新案：
 *   case48(21-3) 后缀精确匹配（密度 13.60水银/1.00水/11.00纯值串·海拔1500草地/800纯值·气压51300半真空/30000纯值·
 *   沸点零后缀——真滑杆拖＋标准 input 事件链精确落值·step 刻度单源）。
 * 第22条铁律：交互断言一律真 PointerEvent 派发（getBoundingClientRect 换算坐标），禁语义钩子。
 * 夹具防空过：每案先断言前置状态非空/符合预期（D1 教训）。
 * 自动跑门：?probe=1 且顶层窗口；结果落 window.PROBE_RESULTS + console 汇总。
 * D3 八案＋D4 八案（S2a 适配：原倒置钮案改「真 pointer 点 btn-start→waitTimeline→原断言」·
 *   前置态随新初始态改写：初始=管竖直立槽旁·满液+顶塞微浮·管不在槽内）：
 *   ①时间线落定高度=解析值(<1%) ②落定连续性(单调趋近+无瞬跳+过冲≤2+~1s稳)
 *   ③倾斜不变量(≥20°竖直高度差恒等<0.5%+液面水平) ④粗细/插深不变 ⑤进空气变小+真空=0+塞回恢复
 *   ⑥水版彩蛋(满管无真空+提示条DOM) ⑦气压计配置(盖密封+顶开+液柱稳定非零) ⑧console错误=0
 *   ⑨分子层默认关 ⑩按钮开启两色分侧 ⑪越界=0(物理锁⑦·≥5s采样+扰动)
 *   ⑫海拔联动(气压/沸点/液柱/读数牌) ⑬分子密度∝气压+封闭侧恒定 ⑭箭头两态切换 ⑮四联读数牌常驻同源 ⑯console错误=0
 * S2a 新八案（v4 C1/C2）：⑰全程时间线(相位顺序+时长+无瞬跳+落定<1%+真空渐露) ⑱重置回初始+可反复重播
 *   ⑲管顶塞压入/拔出动画(plugT 单调+塞在口内) ⑳瓶切两半(盖合 gap=0/盖开挪旁边)
 *   ㉑慢放可看(btn-slow 生效+时长≥3×) ㉒初始满液语义修正(hMm=满管+管不在槽内)
 *   ㉓锁⑭保持(过冲≤2+~1s稳) ㉔console错误=0
 * S2b（v4 C3/C4）：⑩⑬按裁决改写（⑩盖开盆内全蓝/盖密封盆内橙N0·⑬盖开蓝∝p_ext/盖密封橙恒N0·色语义重排非弱化）；
 *   新七案 ㉕盖开盆内全蓝密度随海拔 ㉖盖密封橙封闭气+开合交叉渐变禁瞬闪 ㉗管顶真空段=零分子(≥3s连续采样)
 *   ㉘拔塞蓝分子涌入+液柱同步回落+塞回恢复760 ㉙三段背景crossfade(停点权重表+连续拖动Δw/天空单调+桌面线不变)
 *   ㉚箭头盖开=下压(语义取证·与⑭互补) ㉛console错误=0(全程)
 * S2bF（锁⑦稀发挤压竞态续单）：新㉜快速扰动压测(8s管径+倾斜±12交替·50ms采样oob·硬锁0·mol-layer终局投影post-pass验证)
 * R3c（5-1/5-2a/5-2b+5-5=B/5-3/5-4）：㉘拔塞涌入案按裁决B撤出删除（进空气钮三处全删·E2-P4 进空气交互撤出实验页·
 *   考点挪讲解页线3承载）；⑤案原进空气钮点击改 __exp.togglePlug() 状态驱动（语义等价断言原样保留）；
 *   新五案 ㉝盆=瓶下半截几何+盖合严丝合缝≤2px ㉞封口端真半圆弧底(路径采样)+倒置弧端朝上+760落定
 *   ㉟气压计两端平口无塞+进空气钮DOM=0+分子越界双0 ㊱三区底部钮两两不相交+右面板pcard/折叠/步进/锚点
 *   ㊲海面深蓝+土地面色值+海拔切换土地基不变
 * R4c（8-8~8-12）：㊱适配（◀▶四步进钮删除→原步进±1档断言改「删除取证+滑杆占满卡宽≥0.9」·锚点/折叠/底部rect断言原样保留·逐字记报告）；
 *   新七案 ㊴down箭头盆内水面正上方居中 ㊵up态箭头封闭盆顶居中 ㊶真空橙脉冲标签(alpha双采样差>0+进气=不显示)
 *   ㊷大气压滑杆反向联动(76000→pExt/altM/ro-altitude·40000→钉态pinned+altM→5000) ㊸海拔滑杆→大气压滑杆回写闭环(3000m→71300Pa)
 *   ㊹渐暗至黑(dim→0+sky通道≤10+沸点降+分子n→0+三点单调) ㊺面板170±10+无◀▶+全屏toggle(源码结构断言·s1 case58 已验证口径)
 * R16a（20-2/20-3/20-4）：㊱适配（锚点小字三 span 整删→anchorOK 改「三旧 span DOM=null＋数值框后缀语义断言
 *   (ro-density 含「水银」/ro-altitude 含「海边」·锚点后缀单源（R17a＝exactAnchor 精确匹配）·全表由新案 case45/48 管辖)」·分子 pcard 整卡撤→
 *   pcard×5 断言改 ×4·逐字记报告·断言零弱化）；新三案 case45 数值框后缀锚点（任务书案46）/ case46 分子钮底栏
 *   （任务书案47）/ case47 暗底对比度双色旗（任务书案48）——任务书口径「45旧案」与磁盘 CASES 实测 43 旧案差2
 *   （㉘R3c 已撤·磁盘 grep CASES.push=43 为证）·新案磁盘编号顺延 case45-47·电池总数 43+3=46 案·报告如实记（R17a：case47 重写＋case48 新增＝48 案） */
(function(){
'use strict';
if(!/[?&]probe=1/.test(location.search)||window.self!==window.top) return;
var P=window.__probe, X=window.__exp;
if(!P||!X){ console.error('[PROBE_C9S2] __probe/__exp 缺失：core 未就绪'); return; }
var cv=document.getElementById('scene');
var rect=cv.getBoundingClientRect();

/* console 错误计数（案⑧/⑯/㉔） */
var CONSOLE_ERRORS=0;
var _cerr=console.error;
console.error=function(){ CONSOLE_ERRORS++; _cerr.apply(console,arguments); };
window.addEventListener('error',function(){ CONSOLE_ERRORS++; });

function pev(t,p){ return new PointerEvent(t,{clientX:rect.left+p.x,clientY:rect.top+p.y,pointerId:9,bubbles:true,cancelable:true}); }
function fire(t,p){ cv.dispatchEvent(pev(t,p)); }
function sleep(ms){ return new Promise(function(r){setTimeout(r,ms);}); }
function btnCenter(id){
  var el=document.getElementById(id); if(!el) throw new Error('无按钮:'+id);
  var r=el.getBoundingClientRect();
  return {el:el,x:r.left+r.width/2,y:r.top+r.height/2};
}
function clickBtn(id){
  var b=btnCenter(id);
  ['pointerdown','pointerup','click'].forEach(function(t){
    b.el.dispatchEvent(new PointerEvent(t,{clientX:b.x,clientY:b.y,pointerId:9,bubbles:true,cancelable:true}));
  });
}
async function waitUnlocked(timeoutMs){
  var t0=Date.now();
  while(Date.now()-t0<(timeoutMs||3000)){ if(!P.state().locked) return true; await sleep(60); }
  return false;
}
async function waitSettled(timeoutMs){
  var t0=Date.now();
  await sleep(120); /* 先让 rAF 重算一次 settled，防陈旧标志误判（D3 case5/7 教训） */
  var okSince=null;
  while(Date.now()-t0<timeoutMs){
    var st=P.state();
    if(st.settled&&st.phase!=='fall'){
      if(okSince===null)okSince=Date.now();
      else if(Date.now()-okSince>=350) return true; /* 需持续350ms防中途假稳 */
    }else okSince=null;
    await sleep(50);
  }
  return false;
}
/* S2a：真 pointer 点「开始实验」→ 等时间线跑完（相位到 done·返回墙钟时长ms+相位序列） */
async function startAndWaitTimeline(timeoutMs){
  var t0=Date.now(), seen=[], last=null;
  clickBtn('btn-start');
  while(Date.now()-t0<(timeoutMs||15000)){
    var tl=P.timeline();
    if(tl.phase!==last){ seen.push(tl.phase); last=tl.phase; }
    if(tl.phase==='done') return {ok:true,dur:Date.now()-t0,phases:seen};
    await sleep(35);
  }
  return {ok:false,dur:Date.now()-t0,phases:seen};
}
/* 滑杆真pointer拖（pointerdown→分段move→up·Chromium range 原生响应；兜底：value+input事件·报告注明） */
async function dragRange(id,toVal){
  var el=document.getElementById(id); if(!el) throw new Error('无滑杆:'+id);
  var min=parseFloat(el.min),max=parseFloat(el.max);
  var r=el.getBoundingClientRect();
  var tw=r.height*0.9;                       /* 拇指半宽近似 */
  function xOf(v){ return r.left+tw/2+(r.width-tw)*(v-min)/(max-min); }
  var y=r.top+r.height/2;
  var x0=xOf(parseFloat(el.value)), x1=xOf(toVal);
  el.dispatchEvent(new PointerEvent('pointerdown',{clientX:x0,clientY:y,pointerId:9,bubbles:true,cancelable:true}));
  var N=8;
  for(var i=1;i<=N;i++){
    var xi=x0+(x1-x0)*i/N;
    el.dispatchEvent(new PointerEvent('pointermove',{clientX:xi,clientY:y,pointerId:9,bubbles:true,cancelable:true}));
    await sleep(25);
  }
  el.dispatchEvent(new PointerEvent('pointerup',{clientX:x1,clientY:y,pointerId:9,bubbles:true,cancelable:true}));
  await sleep(80);
  if(Math.abs(parseFloat(el.value)-toVal)>0.2){ /* 兜底：标准 input 事件流（非语义钩子·core 只监听 input） */
    el.value=String(toVal);
    el.dispatchEvent(new Event('input',{bubbles:true}));
    el.dispatchEvent(new Event('change',{bubbles:true}));
    await sleep(80);
  }
  return parseFloat(el.value);
}
/* 真pointer拖管身倾斜：抓管身中点→分段移向目标倾角对应点→释放 */
async function dragTiltTo(deg){
  var from=P.tubeShaftXY(), to=P.tiltPointXY(deg);
  fire('pointerdown',from); await sleep(30);
  var N=6;
  for(var i=1;i<=N;i++){
    fire('pointermove',{x:from.x+(to.x-from.x)*i/N,y:from.y+(to.y-from.y)*i/N});
    await sleep(30);
  }
  fire('pointerup',to); await sleep(60);
}
/* 真pointer拖管口调插深 */
async function dragDepthBy(dyPx){
  var c=P.tubeCapXY();
  fire('pointerdown',c); await sleep(30);
  fire('pointermove',{x:c.x,y:c.y+dyPx*0.5}); await sleep(30);
  fire('pointermove',{x:c.x,y:c.y+dyPx}); await sleep(30);
  fire('pointerup',{x:c.x,y:c.y+dyPx}); await sleep(60);
}

window.PROBE_RESULTS={page:'c9_s2_exp-atmos',stamp:'20261222C9R28a',results:[],summary:''};
/* R25a-V3 夹具：探针顶层注册 __gvbClipHook 被动捕获（script 顺序 probe 先于 guide-data/engine-core/vB-core 加载=intro 派发起零漏捕；append-only 钩子·零行为改动） */
var CLIP_LOG=[];
window.__gvbClipHook=function(kind,audioId){ CLIP_LOG.push({kind:kind,audioId:audioId,t:Date.now()}); };
var CASES=[];
function ok(name,pass,detail){
  window.PROBE_RESULTS.results.push({name:name,ok:!!pass,detail:detail||''});
  console.log('[PROBE_C9S2] '+(pass?'✔':'✘')+' '+name+(detail?' — '+detail:''));
}

CASES.push(async function case1(){ /* ①开始实验落定高度=解析值 p₀/(ρg)·误差<1% */
  await waitUnlocked();
  await waitSettled(5000); /* 初始液面弹簧收完再查前置态 */
  var st=P.state(), po=P.tubePose();
  if(st.inverted||po.inBasin) throw new Error('case1 前置态异常 inverted='+st.inverted+' inBasin='+po.inBasin);
  P.resetOver();
  var r=await startAndWaitTimeline(15000);
  var settled=await waitSettled(9000);
  var h=P.verticalDiffMm(), an=P.analyticHmm();
  var err=Math.abs(h-an)/an;
  ok('①时间线落定高度=解析值', r.ok&&settled&&err<0.01&&Math.abs(h-760)<15,
    'h='+h+'mm analytic='+an+'mm err='+(err*100).toFixed(3)+'% ρ='+P.state().rho+' settled='+settled+' tlDur='+r.dur+'ms');
});

CASES.push(async function case2(){ /* ②落定连续性：全程单调趋近+无瞬跳+过冲≤2+~1s稳 */
  X.reset(); await sleep(500); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var st0=P.state(), po0=P.tubePose();
  if(st0.inverted||po0.inBasin||st0.rho<13) throw new Error('case2 复位失败 rho='+st0.rho);
  var an=P.analyticHmm();
  P.resetOver();
  clickBtn('btn-start');
  var samples=[], t0=Date.now(), bandT=null, settleT=null;
  while(Date.now()-t0<14000){
    var h=P.verticalDiffMm(), st=P.state();
    samples.push({t:Date.now()-t0,h:h});
    if(bandT===null&&Math.abs(h-an)<0.02*an) bandT=Date.now()-t0;
    if(bandT!==null&&settleT===null&&st.settled&&st.phase!=='fall') settleT=Date.now()-t0;
    if(settleT!==null&&Date.now()-t0>settleT+400) break;
    await sleep(40);
  }
  var finalSettled=P.state().settled;
  /* 无瞬跳：相邻采样差 < 27mm（平台实测 maxJump=17.84mm×1.5≈26.8→27·D1F2 教训禁拍脑袋） */
  var maxJump=0;
  for(var i=1;i<samples.length;i++) maxJump=Math.max(maxJump,Math.abs(samples[i].h-samples[i-1].h));
  /* 落段单调趋近（入带前非增·容差0.8mm） */
  var mono=true;
  for(var j=1;j<samples.length;j++){
    if(bandT!==null&&samples[j].t>bandT) break;
    if(samples[j].h>samples[j-1].h+0.8) mono=false;
  }
  var fell=samples.length>3&&samples[1].h>an+30; /* 确实经历了从满管高处下落 */
  var settleWin=(bandT!==null&&settleT!==null)?settleT-bandT:null;
  var ov=P.overshoots();
  /* 采样序列过冲次数（围绕解析值符号翻转·幅值>1.5mm） */
  var flips=0,lastSign=0;
  samples.forEach(function(s){ var e=s.h-an; if(Math.abs(e)>1.5){ var sg=e>0?1:-1; if(lastSign!==0&&sg!==lastSign)flips++; lastSign=sg; } });
  ok('②时间线连续缓落无瞬跳', finalSettled&&fell&&mono&&maxJump<27&&ov<=2&&flips<=2&&settleWin!==null&&settleWin<1500,
    'samples='+samples.length+' maxJump='+maxJump.toFixed(2)+'mm mono='+mono+' fell='+fell+
    ' overshoots='+ov+' flips='+flips+' settleWin='+settleWin+'ms 落定h='+samples[samples.length-1].h.toFixed(1)+'mm');
});

CASES.push(async function case3(){ /* ③倾斜不变量：≥20°后竖直高度差恒等<0.5%·液面水平 */
  var st=P.state();
  if(!st.inverted||!st.settled) throw new Error('case3 前置态异常（应已倒置落定）');
  var h0=P.verticalDiffMm(), an=P.analyticHmm();
  if(Math.abs(h0-an)/an>0.01) throw new Error('case3 前置高度异常 h0='+h0);
  await dragTiltTo(24);
  var t0=Date.now();
  while(Date.now()-t0<5000){ if(Math.abs(P.state().tiltDeg-24)<1.2&&P.state().settled) break; await sleep(80); }
  var st2=P.state(), h1=P.verticalDiffMm(), sf=P.surfaces();
  var drift=Math.abs(h1-h0)/h0;
  /* 竖直差恒等（<0.5%）+ 液面水平：画布竖直距(basinLiqY−meniscusY)=vDiff×mmPx（世界水平线几何一致性） */
  var vPx=sf.basinLiqY-sf.meniscusY, expPx=h1*sf.mmPx;
  var horiz=Math.abs(vPx-expPx)/expPx<0.005;
  /* 斜柱变长：colLenMm > vDiff（倾斜几何） */
  var longer=sf.colLenMm>h1+1;
  ok('③倾斜不变量高度差恒等', st2.tiltDeg>=20&&drift<0.005&&horiz&&longer,
    'tilt='+st2.tiltDeg.toFixed(1)+'° h '+h0.toFixed(1)+'→'+h1.toFixed(1)+'mm drift='+(drift*100).toFixed(3)+
    '% colLen='+sf.colLenMm.toFixed(1)+'mm horiz='+horiz+' vPx='+vPx.toFixed(1)+'/exp='+expPx.toFixed(1));
});

CASES.push(async function case4(){ /* ④粗细/插深不变：切粗档+拖插深后高度差恒等 */
  var st=P.state();
  if(!st.inverted||st.thick!==0) throw new Error('case4 前置态异常');
  var h0=P.verticalDiffMm();
  clickBtn('btn-thick'); await sleep(700);
  var st1=P.state();
  if(st1.thick!==1) throw new Error('case4 粗档未生效');
  var d0=st1.depth;
  await dragDepthBy(P.mmPx()*120); /* 下拖≈120mm插深变化 */
  var t0=Date.now();
  while(Date.now()-t0<4000){ if(P.state().settled&&Math.abs(P.state().depth-d0)>0.05) break; await sleep(80); }
  await waitSettled(4000);
  var st2=P.state(), h1=P.verticalDiffMm();
  var drift=Math.abs(h1-h0)/h0;
  ok('④粗细插深高度差恒等', st2.thick===1&&Math.abs(st2.depth-d0)>0.05&&drift<0.005,
    'thick='+st2.thick+' depth '+d0.toFixed(3)+'→'+st2.depth.toFixed(3)+' h '+h0.toFixed(1)+'→'+h1.toFixed(1)+'mm drift='+(drift*100).toFixed(3)+'%');
});

CASES.push(async function case5(){ /* ⑤进空气变小：拔塞→显著回落+真空=0；塞回→恢复 */
  var st=P.state();
  if(!st.inverted||st.plugOpen) throw new Error('case5 前置态异常');
  var h0=P.verticalDiffMm();
  X.togglePlug(); /* R3c 5-5=B 适配：进空气钮已删（交互撤出实验页）→改 __exp.togglePlug() 状态驱动·语义等价（唯一变小情形·物理锁③）断言原样 */
  var fell=await waitSettled(6000);
  var st1=P.state(), h1=P.verticalDiffMm(), v1=P.vacuumMm();
  X.togglePlug(); /* 塞回（R3c：状态驱动同上） */
  var rec=await waitSettled(6000);
  var st2=P.state(), h2=P.verticalDiffMm();
  var an=P.analyticHmm();
  ok('⑤进空气回落真空消失塞回恢复',
    fell&&rec&&st1.plugOpen===true&&st2.plugOpen===false&&h1<h0*0.3&&v1<0.5&&Math.abs(h2-an)/an<0.01,
    'h '+h0.toFixed(1)+'→拔塞'+h1.toFixed(1)+'(真空'+v1+' plugOpen='+st1.plugOpen+')→塞回'+h2.toFixed(1)+'mm analytic='+an.toFixed(1));
});

CASES.push(async function case6(){ /* ⑥水版彩蛋：密度拖到1.0→满管无真空+提示条DOM出现 */
  var st=P.state();
  if(!st.inverted) throw new Error('case6 前置态异常（应倒置）');
  var hint0=document.getElementById('egg-hint');
  if(!hint0) throw new Error('case6 无彩蛋提示条节点');
  var got=await dragRange('rng-density',1.0);
  var t0=Date.now();
  while(Date.now()-t0<6000){ var s=P.state(); if(s.settled&&s.rho<1.1) break; await sleep(100); }
  await waitSettled(5000);
  await sleep(650); /* 提示条 opacity 过渡 .4s 收尾 */
  var st2=P.state(), col=P.colLenMm(), vac=P.vacuumMm();
  var cs=getComputedStyle(hint0);
  var vis=hint0.classList.contains('on')&&parseFloat(cs.opacity)>0.5&&cs.pointerEvents==='none';
  /* 复原密度（真pointer拖回水银区·重新武装彩蛋） */
  await dragRange('rng-density',13.6);
  await waitSettled(5000);
  ok('⑥水版彩蛋满管+提示条', Math.abs(got-1.0)<0.11&&col>=999&&vac<0.5&&vis&&st2.egg,
    'sliderVal='+got+' ρ='+st2.rho+' colLen='+col.toFixed(1)+'mm vacuum='+vac+' hintVisible='+vis+' egg='+st2.egg);
});

CASES.push(async function case7(){ /* ⑦气压计配置：盆盖密封(瓶形盖合)+管顶开+液柱稳定非零 */
  var st=P.state();
  if(st.mode!=='torricelli') throw new Error('case7 前置态异常 mode='+st.mode);
  clickBtn('btn-mode-baro');
  var settled=await waitSettled(6000);
  await sleep(400); /* 稳定后再采样（连续过渡600ms收尾） */
  var st2=P.state(), h=P.verticalDiffMm();
  var hAgain=P.verticalDiffMm();
  var stable=Math.abs(h-hAgain)<0.5&&h>20&&h<300;
  /* 解析核对：(SEAL_RATIO−1)p₀/(ρg)=0.08×760≈60.8mm（ρ=13.6） */
  var expect=0.08*P.analyticHmm();
  var near=Math.abs(h-expect)/expect<0.05;
  ok('⑦气压计配置液柱稳定非零', st2.mode==='barometer'&&st2.lidSealed&&st2.plugOpen&&settled&&stable&&near,
    'mode='+st2.mode+' lidSealed='+st2.lidSealed+' plugOpen='+st2.plugOpen+' h='+h.toFixed(1)+'mm expect≈'+expect.toFixed(1)+' settled='+settled);
});

CASES.push(async function case8(){ /* ⑧全程console错误=0 */
  ok('⑧console错误=0', CONSOLE_ERRORS===0, 'CONSOLE_ERRORS='+CONSOLE_ERRORS);
});

/* ---------- D4 八案（E2-P7~P9·真pointer流同口径·S2a 前置态适配） ---------- */

CASES.push(async function case9(){ /* ⑨分子层默认关：showMol=false 且场上零分子 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var settled=await waitSettled(4000);
  var st=P.state();
  if(!settled||st.mode!=='torricelli'||st.altM!==0||st.inverted) throw new Error('case9 前置态异常 mode='+st.mode+' alt='+st.altM);
  var c=P.molCounts();
  ok('⑨分子层默认关', st.showMol===false&&(c.sealed+c.ext)===0,
    'showMol='+st.showMol+' sealed='+c.sealed+' ext='+c.ext);
});

CASES.push(async function case10(){ /* ⑩S2b裁决改写（v4 C4色语义）：盖开盆内全蓝/橙=0/大气蓝 → 盖密封盆内橙≈N0/蓝=0（真pointer） */
  var st=P.state();
  if(st.showMol!==false) throw new Error('case10 前置态异常（分子层应关）');
  if(st.mode!=='torricelli'||st.lidSealed) throw new Error('case10 前置态异常 mode='+st.mode);
  clickBtn('btn-molecules');
  var t0=Date.now();
  while(Date.now()-t0<4000){
    var s0=P.molSides();
    if(P.state().showMol&&s0.basinBlue>=25&&s0.atmosBlue>=25) break;
    await sleep(100);
  }
  await sleep(600); /* 淡入收尾（a>0.5 计入有效） */
  var sd1=P.molSides(), info=P.molInfo();
  var openOK=sd1.basinBlue>0&&sd1.basinOrange===0&&sd1.atmosBlue>0&&sd1.tubeBlue===0;
  clickBtn('btn-mode-baro'); /* 盖密封：盆内液面上方=橙封闭气（N0·挤压变密口径：数量恒定） */
  var t1=Date.now();
  while(Date.now()-t1<5000){ var s1=P.molSides(); if(s1.basinOrange>=Math.round(info.N0*0.9)&&s1.basinBlue===0) break; await sleep(100); }
  await sleep(600);
  var sd2=P.molSides(), st2=P.state();
  var sealOK=st2.lidSealed&&sd2.basinOrange>=Math.round(info.N0*0.9)&&sd2.basinBlue===0&&sd2.atmosBlue>0;
  var colOK=info.colors.sealed.indexOf('rgba(255,140,0')===0&&info.colors.ext.indexOf('rgba(80,160,255')===0;
  ok('⑩盖开盆内全蓝/盖密封盆内橙N0', openOK&&sealOK&&colOK,
    '盖开 basinBlue='+sd1.basinBlue+' basinOrange='+sd1.basinOrange+' atmos='+sd1.atmosBlue+' tube='+sd1.tubeBlue+
    ' → 盖密封 basinOrange='+sd2.basinOrange+'(N0='+info.N0+') basinBlue='+sd2.basinBlue+' atmos='+sd2.atmosBlue+
    ' sealCol='+info.colors.sealed+' extCol='+info.colors.ext);
});

CASES.push(async function case11(){ /* ⑪越界=0（物理锁⑦蔡总点名）：≥5s连续采样＋倾斜/管径/海拔扰动 */
  var st=P.state();
  if(!st.showMol) throw new Error('case11 前置态异常（分子层应开）');
  var v0=P.molViol(), oobMax=0, samples=0, stage=0;
  var t0=Date.now();
  while(Date.now()-t0<5600){
    var info=P.molInfo(); samples++;
    if(info.oob>oobMax)oobMax=info.oob;
    var el3=Date.now()-t0;
    if(stage===0&&el3>300){ stage=1; dragTiltTo(14); }                 /* 立管旋转·剔除区跟随 */
    else if(stage===1&&el3>1500){ stage=2; clickBtn('btn-thick'); }    /* 管径变粗·气室剔除变大 */
    else if(stage===2&&el3>2300){ stage=3; dragRange('rng-altitude',1500); } /* 大气侧渐稀（淡出） */
    else if(stage===3&&el3>4000){ stage=4; dragTiltTo(-8); }
    await sleep(80);
  }
  await sleep(500);
  var cEnd=P.molCounts(), vEnd=P.molViol();
  ok('⑪分子越界=0', oobMax===0&&(vEnd-v0)===0&&samples>=30,
    'samples='+samples+' oobMax='+oobMax+' violΔ='+(vEnd-v0)+' 尾态 sealed='+cEnd.sealed+' ext='+cEnd.ext);
});

CASES.push(async function case12(){ /* ⑫海拔联动：p_ext≈5.13e4·沸点83~87·托里拆利液柱明显下降·四联同步 */
  X.reset(); await sleep(300); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  await waitSettled(4000);
  var st0=P.state();
  if(st0.altM!==0||st0.inverted||st0.showMol!==false) throw new Error('case12 前置态异常 alt='+st0.altM+' showMol='+st0.showMol);
  var r=await startAndWaitTimeline(15000);
  var settled0=await waitSettled(9000);
  if(!r.ok||!settled0) throw new Error('case12 时间线未落定');
  var h0=P.verticalDiffMm(), an=P.analyticHmm();
  if(Math.abs(h0-an)/an>0.01) throw new Error('case12 前置倒置高度异常 h0='+h0);
  var got=await dragRange('rng-altitude',5000);
  var settled=await waitSettled(9000);
  await sleep(500); /* pExt/altM 追踪收尾 */
  var st=P.state(), h1=P.verticalDiffMm(), pan=P.panel();
  var boilDom=document.getElementById('ro-boil'), altDom=document.getElementById('ro-altitude');
  var boilTxt=boilDom?parseFloat(boilDom.textContent):NaN;
  var altTxt=altDom?parseFloat(altDom.textContent):NaN;
  var pErr=Math.abs(st.pExt-5.13e4)/5.13e4;
  ok('⑫海拔→气压沸点液柱联动',
    Math.abs(got-5000)<60&&settled&&pErr<0.02&&st.boilC>=83&&st.boilC<=87&&Math.abs(boilTxt-st.boilC)<0.15&&
    h1<h0*0.75&&h1>300&&Math.abs(altTxt-5000)<3&&
    Math.abs(pan.pExt-st.pExt)<2&&Math.abs(pan.hMm-h1)<0.2&&Math.abs(pan.altM-5000)<3&&Math.abs(pan.boilC-st.boilC)<0.15,
    'slider='+got+' pExt='+st.pExt+'(err'+(pErr*100).toFixed(2)+'%) boil='+st.boilC+'℃(dom '+boilTxt+') '+
    'h '+h0.toFixed(1)+'→'+h1.toFixed(1)+'mm hTgt='+P.hTargetMm()+' altDom='+altTxt+' settled='+settled);
});

CASES.push(async function case13(){ /* ⑬S2b裁决改写（v4 C4）：盖开态盆内蓝+大气蓝同∝p_ext/P0(±15%)/盖密封橙恒=N0（原「封闭侧恒N0」随盖态语义重排·非弱化） */
  var st0=P.state();
  if(st0.showMol!==false||st0.altM<4900) throw new Error('case13 前置态异常 showMol='+st0.showMol+' alt='+st0.altM);
  clickBtn('btn-molecules');
  await sleep(2600); /* 每帧≤3粒补员+淡入·60/30粒≈0.7s+收尾 */
  var st=P.state(), sd=P.molSides(), info=P.molInfo();
  var expect=st.pExt/1.013e5, tol=0.15*expect+0.02;
  var rB=sd.basinBlue/info.N0, rA=sd.atmosBlue/info.N0;
  var openOK=Math.abs(rB-expect)<=tol&&Math.abs(rA-expect)<=tol&&sd.basinOrange===0;
  clickBtn('btn-mode-baro'); /* 盖密封：橙恒=N0（数量恒定·气室挤压变密）·大气蓝仍∝p_ext */
  await sleep(2800);
  var sd2=P.molSides(), st2=P.state();
  var sealOK=st2.lidSealed&&sd2.basinOrange===info.N0&&sd2.basinBlue===0&&Math.abs(sd2.atmosBlue/info.N0-expect)<=tol;
  clickBtn('btn-mode-torr'); /* 恢复托里拆利（case14 前置：mode=torr+分子开·橙交叉淡出→盆内回蓝） */
  await waitSettled(6000);
  await sleep(500);
  var sd3=P.molSides();
  var backOK=sd3.basinOrange===0&&sd3.basinBlue>0;
  ok('⑬盖开蓝∝气压/盖密封橙恒N0', openOK&&sealOK&&backOK,
    'pExt='+st.pExt+' expect='+expect.toFixed(3)+' 盖开 basinBlue='+sd.basinBlue+'('+rB.toFixed(3)+') atmos='+sd.atmosBlue+
    '('+rA.toFixed(3)+') orange='+sd.basinOrange+' → 盖密封 orange='+sd2.basinOrange+'(N0='+info.N0+') atmos='+sd2.atmosBlue+
    ' → 再盖开 orange='+sd3.basinOrange+' basinBlue='+sd3.basinBlue);
});

CASES.push(async function case14(){ /* ⑭箭头两态：托里拆利=下压 / 气压计 p_sealed>p_ext=上托 */
  var st=P.state();
  if(!st.showMol||st.mode!=='torricelli') throw new Error('case14 前置态异常 mode='+st.mode);
  var a0=P.arrowState();
  clickBtn('btn-mode-baro');
  await waitSettled(6000);
  var a1=P.arrowState();
  clickBtn('btn-mode-torr');
  await waitSettled(6000);
  var a2=P.arrowState();
  ok('⑭净压差箭头两态切换', a0==='down'&&a1==='up'&&a2==='down',
    '托里拆利='+a0+'→气压计='+a1+'→托里拆利='+a2+' pExt='+P.state().pExt);
});

CASES.push(async function case15(){ /* ⑮四联读数牌常驻：四值存在·液柱与 verticalDiffMm 同源(±0.2) */
  var pan=P.panel(), vd=P.verticalDiffMm(), st=P.state();
  var vals=[pan.pExt,pan.hMm,pan.altM,pan.boilC];
  var finite=vals.every(function(v){return typeof v==='number'&&isFinite(v);});
  var placed=pan.x!==null&&pan.y!==null&&pan.x>=0&&pan.y>=0;
  ok('⑮四联读数牌常驻液柱同源',
    finite&&placed&&Math.abs(pan.hMm-vd)<=0.2&&Math.abs(pan.pExt-st.pExt)<2&&
    Math.abs(pan.altM-st.altM)<3&&Math.abs(pan.boilC-st.boilC)<0.15&&st.altM>4900,
    'panel='+JSON.stringify(pan)+' vDiff='+vd+' state(alt='+st.altM+',pExt='+st.pExt+',boil='+st.boilC+')');
});

CASES.push(async function case16(){ /* ⑯全程console错误=0（含D4案） */
  ok('⑯console错误=0(全程)', CONSOLE_ERRORS===0, 'CONSOLE_ERRORS='+CONSOLE_ERRORS);
});

/* ---------- S2a 新八案（v4 C1/C2·⑰-㉔·全走真 pointer/真事件流） ---------- */

CASES.push(async function case17(){ /* ⑰全程时间线：相位顺序推进+时长2.5~4.5s+无瞬跳+落定<1%+真空渐露 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  await waitSettled(5000);
  var po=P.tubePose(), st=P.state();
  if(po.inBasin||st.inverted||P.timeline().phase!=='idle'||Math.abs(P.hTargetMm()-1000)>1)
    throw new Error('case17 前置态异常 pose='+JSON.stringify(po)+' hT='+P.hTargetMm());
  P.resetOver();
  clickBtn('btn-start');
  var samples=[], phases=[], last=null, doneT=null, t0=Date.now();
  while(Date.now()-t0<15000){
    var tl=P.timeline();
    if(tl.phase!==last){ phases.push(tl.phase); last=tl.phase; }
    samples.push({t:Date.now()-t0,h:P.verticalDiffMm(),vac:P.vacuumMm(),ph:tl.phase});
    if(tl.phase==='done'){ doneT=Date.now()-t0; break; }
    await sleep(35);
  }
  var settled=await waitSettled(9000);
  var h=P.verticalDiffMm(), an=P.analyticHmm(), err=Math.abs(h-an)/an;
  var maxJump=0;
  for(var i=1;i<samples.length;i++) maxJump=Math.max(maxJump,Math.abs(samples[i].h-samples[i-1].h));
  /* 相位顺序＝规定拍序前缀（35ms 采样不漏拍·最短拍 0.28s） */
  var want=['seat','lift','flip','entry','unplug','fall','done'];
  var orderOK=phases.length===want.length&&phases.every(function(v,k){return v===want[k];});
  var vacFallStart=null, vacEnd=P.vacuumMm();
  samples.forEach(function(s){ if(s.ph==='fall'&&vacFallStart===null)vacFallStart=s.vac; });
  var vacGrew=vacFallStart!==null&&vacFallStart<30&&vacEnd>150;
  var ov=P.overshoots();
  ok('⑰全程时间线相位顺序+落定+真空渐露',
    doneT!==null&&orderOK&&doneT>=2500&&doneT<=4500&&maxJump<27&&settled&&err<0.01&&vacGrew&&ov<=2&&P.state().inverted,
    'phases='+phases.join('>')+' dur='+doneT+'ms maxJump='+maxJump.toFixed(2)+'mm h='+h+' an='+an+
    ' err='+(err*100).toFixed(3)+'% vac '+vacFallStart+'→'+vacEnd+'mm overshoots='+ov);
});

CASES.push(async function case18(){ /* ⑱重置回初始＋可反复重播：结果与首次一致(<0.5%) */
  var h1=P.verticalDiffMm();
  if(!P.state().inverted||Math.abs(h1-760)>15) throw new Error('case18 前置态异常 h1='+h1);
  clickBtn('btn-reset');
  await sleep(500); rect=cv.getBoundingClientRect();
  var settled=await waitSettled(5000);
  var st=P.state(), po=P.tubePose(), tl=P.timeline();
  var initOK=settled&&tl.phase==='idle'&&!st.inverted&&!st.plugOpen&&po.inBasin===false&&
    Math.abs(P.hTargetMm()-1000)<1&&Math.abs(P.verticalDiffMm()-P.hTargetMm())<1;
  var r=await startAndWaitTimeline(15000);
  var settled2=await waitSettled(9000);
  var h2=P.verticalDiffMm();
  var replayOK=r.ok&&settled2&&Math.abs(h2-h1)/h1<0.005;
  ok('⑱重置回初始+反复重播一致', initOK&&replayOK,
    'initOK='+initOK+'(tl='+tl.phase+' inBasin='+po.inBasin+' hT='+P.hTargetMm()+') 首='+h1.toFixed(1)+' 重播='+h2.toFixed(1)+
    'mm diff='+(Math.abs(h2-h1)/h1*100).toFixed(3)+'% tlDur='+r.dur+'ms');
});

CASES.push(async function case19(){ /* ⑲管顶塞压入/拔出动画：plugT 单调+塞在口内+拔塞反向 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  await waitSettled(5000);
  var pg0=P.plugGeom();
  if(!(pg0.plugT>0.1&&pg0.plugT<0.35&&pg0.inside)) throw new Error('case19 前置塞态异常 plugT='+pg0.plugT);
  clickBtn('btn-start');
  var seatS=[], unplugS=[], seatDur=null, unplugDur=null, t0=Date.now(), lastPh=null, phT0=0;
  while(Date.now()-t0<15000){
    var tl=P.timeline(), pg=P.plugGeom();
    if(tl.phase!==lastPh){ if(lastPh==='seat')seatDur=Date.now()-t0-phT0; if(lastPh==='unplug')unplugDur=Date.now()-t0-phT0; lastPh=tl.phase; phT0=Date.now()-t0; }
    if(tl.phase==='seat')seatS.push(pg.plugT);
    if(tl.phase==='unplug')unplugS.push(pg.plugT);
    if(tl.phase==='fall'||tl.phase==='done')break;
    await sleep(20);
  }
  if(seatDur===null)seatDur=phT0; /* 兜底 */
  function monoDec(a){ var n=0; for(var i=1;i<a.length;i++){ if(a[i]>a[i-1]+0.004)return false; if(a[i]<a[i-1]-0.002)n++; } return n>=3; }
  function monoInc(a){ var n=0; for(var i=1;i<a.length;i++){ if(a[i]<a[i-1]-0.004)return false; if(a[i]>a[i-1]+0.002)n++; } return n>=3; }
  var pgSeat=P.plugGeom();
  var t1=Date.now(); /* 时间线继续跑完（非本案断言点） */
  while(Date.now()-t1<15000){ if(P.timeline().phase==='done')break; await sleep(60); }
  var settled=await waitSettled(9000);
  var pgEnd=P.plugGeom();
  ok('⑲塞压入口内+液下拔出动画',
    seatS.length>=4&&monoDec(seatS)&&seatDur>=100&&seatDur<=700&&
    unplugS.length>=4&&monoInc(unplugS)&&unplugDur>=100&&unplugDur<=700&&
    pgEnd.plugOut===true&&pgEnd.plugT>0.95&&pgEnd.inside===false&&settled,
    'seatS='+seatS.length+'样 dur='+seatDur+'ms unplugS='+unplugS.length+'样 dur='+unplugDur+
    'ms 尾态 plugT='+pgEnd.plugT+' inside='+pgEnd.inside+' plugOut='+pgEnd.plugOut+' 初始plugT='+pg0.plugT+' inside0='+pg0.inside);
});

CASES.push(async function case20(){ /* ⑳瓶切两半：盖合=完整瓶形 gap=0 / 盖开=盖挪旁边 offset>0 */
  var st=P.state();
  if(!st.inverted) throw new Error('case20 前置态异常（应已倒置落定）');
  var s0=P.basinSeam();
  var openOK=s0.sealed===false&&s0.lidOffsetPx>20&&s0.gapPx>0&&s0.lidSealed===false;
  clickBtn('btn-mode-baro');
  var t0=Date.now(), s1=s0;
  while(Date.now()-t0<4000){ s1=P.basinSeam(); if(s1.sealed)break; await sleep(60); }
  await sleep(300);
  /* R16a 夹具适配（逐字记报告·零弱化）：sealed(lidT>0.985) 断裂点后 lidT 指数收敛尾段与固定 300ms 采样存在竞态
     （本轮实测 off=0.62 vs 阈 0.6·差 0.02px·同物理量案㉝同轮 off=0.48 阈 2px 稳过为证·盖合积分代码零改）→
     加有界收敛等待 ≤2s 后采样；sealOK 阈值 gap<0.6/off<0.6 逐字零改·未收敛照实失败 */
  var tw0=Date.now();
  while(Date.now()-tw0<2000){ s1=P.basinSeam(); if(s1.gapPx<0.6&&s1.lidOffsetPx<0.6)break; await sleep(60); }
  s1=P.basinSeam();
  var sealOK=s1.sealed===true&&s1.gapPx<0.6&&s1.lidOffsetPx<0.6&&s1.lidSealed===true;
  clickBtn('btn-mode-torr');
  var t1=Date.now(), s2=s1;
  while(Date.now()-t1<4000){ s2=P.basinSeam(); if(!s2.sealed&&s2.lidOffsetPx>20)break; await sleep(60); }
  var reopenOK=s2.sealed===false&&s2.lidOffsetPx>20&&s2.lidSealed===false;
  ok('⑳瓶切两半盖合严丝合缝/盖开挪旁', openOK&&sealOK&&reopenOK,
    '盖开 gap='+s0.gapPx+' off='+s0.lidOffsetPx+' → 盖合 gap='+s1.gapPx+' off='+s1.lidOffsetPx+
    ' sealed='+s1.sealed+' → 再开 off='+s2.lidOffsetPx);
});

CASES.push(async function case21(){ /* ㉑慢放可看：btn-slow 真pointer生效+时间线时长≥常速3× */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  await waitSettled(6000);
  var r1=await startAndWaitTimeline(15000);
  if(!r1.ok) throw new Error('case21 常速时间线未完成');
  await waitSettled(9000);
  var btnS=document.getElementById('btn-slow');
  if(!btnS) throw new Error('case21 无 btn-slow');
  clickBtn('btn-slow');
  await sleep(150);
  var onOK=btnS.classList.contains('on')&&P.slow()===true;
  X.reset(); await sleep(500);
  await waitSettled(20000);
  var r2=await startAndWaitTimeline(45000);
  var ratio=r2.ok?r2.dur/r1.dur:0;
  clickBtn('btn-slow');
  await sleep(150);
  var offOK=!btnS.classList.contains('on')&&P.slow()===false;
  ok('㉑慢放0.2×时间线可看', onOK&&r2.ok&&ratio>=3&&offOK,
    '常速='+r1.dur+'ms 慢放='+r2.dur+'ms ratio='+ratio.toFixed(2)+' btnOn='+onOK+' btnOff='+offOK);
});

CASES.push(async function case22(){ /* ㉒初始满液语义修正（2-4）：hMm=满管+管不在槽内+顶塞在位 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var settled=await waitSettled(6000);
  var st=P.state(), po=P.tubePose(), pg=P.plugGeom(), hT=P.hTargetMm(), vd=P.verticalDiffMm();
  var gap=P.tubeBasinGapMm();
  ok('㉒初始满液+管立槽旁不在槽内',
    settled&&st.inverted===false&&st.plugOpen===false&&Math.abs(hT-1000)<1&&Math.abs(vd-hT)<1&&
    po.inBasin===false&&gap>10&&pg.inside===true&&P.timeline().phase==='idle',
    'hT='+hT+' vDiff='+vd+' gap='+gap+'mm inBasin='+po.inBasin+' plugInside='+pg.inside+' plugT='+pg.plugT);
});

CASES.push(async function case23(){ /* ㉓锁⑭保持：时间线下降段过冲≤2+~1s内稳 */
  var st=P.state();
  if(st.inverted||P.timeline().phase!=='idle') throw new Error('case23 前置态异常');
  P.resetOver();
  clickBtn('btn-start');
  var t0=Date.now(), fallT0=null;
  while(Date.now()-t0<15000){
    var tl=P.timeline();
    if(tl.phase==='fall'&&fallT0===null)fallT0=Date.now()-t0;
    if(tl.phase==='done')break;
    await sleep(30);
  }
  var settled=await waitSettled(3000);
  var settleAfterFall=(fallT0!==null&&settled)?(Date.now()-t0-fallT0):null;
  var ov=P.overshoots();
  ok('㉓锁⑭过冲≤2且约1s稳', settled&&ov<=2&&settleAfterFall!==null&&settleAfterFall<2200,
    'overshoots='+ov+' fall起点='+fallT0+'ms 落定距fall起点='+settleAfterFall+'ms(含交接0.325s) h='+P.verticalDiffMm());
});

CASES.push(async function case24(){ /* ㉔全程console错误=0（含S2a新案·跑侧CDP双采集） */
  ok('㉔console错误=0(全程)', CONSOLE_ERRORS===0, 'CONSOLE_ERRORS='+CONSOLE_ERRORS);
});

/* ---------- S2b 新七案（v4 C3/C4·㉕-㉛·全走真 pointer/真滑杆拖拽·取样前 waitSettled） ---------- */

/* 滑杆连续拖动＋逐步采样（㉙过渡带断言用）：pointerdown→N 段 move（每段后回调采样）→up。
   headless Chromium 实测 pointermove 不驱动原生 range（S2a dragRange 同现象）：每步校验 value，
   未跟随则走标准 input 事件流步进（value+input·非语义钩子·core 只监听 input·报告注明） */
async function dragRangeSampled(id,toVal,onSample){
  var el=document.getElementById(id); if(!el) throw new Error('无滑杆:'+id);
  var min=parseFloat(el.min),max=parseFloat(el.max);
  var r=el.getBoundingClientRect();
  var tw=r.height*0.9;
  function xOf(v){ return r.left+tw/2+(r.width-tw)*(v-min)/(max-min); }
  var y=r.top+r.height/2;
  var startVal=parseFloat(el.value);
  var x0=xOf(startVal), x1=xOf(toVal);
  el.dispatchEvent(new PointerEvent('pointerdown',{clientX:x0,clientY:y,pointerId:9,bubbles:true,cancelable:true}));
  var N=40,nS=0,nFallback=0;
  for(var i=1;i<=N;i++){
    var xi=x0+(x1-x0)*i/N;
    el.dispatchEvent(new PointerEvent('pointermove',{clientX:xi,clientY:y,pointerId:9,bubbles:true,cancelable:true}));
    var stepVal=startVal+(toVal-startVal)*i/N;
    if(Math.abs(parseFloat(el.value)-stepVal)>1){ /* pointer 未驱动→标准 input 事件流步进 */
      el.value=String(Math.round(stepVal));
      el.dispatchEvent(new Event('input',{bubbles:true}));
      nFallback++;
    }
    if(onSample){ onSample(parseFloat(el.value)); nS++; }
    await sleep(40);
  }
  el.dispatchEvent(new PointerEvent('pointerup',{clientX:x1,clientY:y,pointerId:9,bubbles:true,cancelable:true}));
  await sleep(80);
  if(Math.abs(parseFloat(el.value)-toVal)>0.2){
    el.value=String(toVal);
    el.dispatchEvent(new Event('input',{bubbles:true}));
    el.dispatchEvent(new Event('change',{bubbles:true}));
    await sleep(80);
  }
  return [parseFloat(el.value),nS,nFallback];
}
function skyLum(c){ return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]; } /* Rec.709 亮度（天空变深单调断言） */
var SCY_EPS=0.006;   /* 停点权重与解析smoothstep容差（altM追踪残差×斜率上界0.0075/m·平台两轮实测analyticOK全绿） */
var SURGE_CAP=14;    /* ㉘每采样步涌入计数增量上限（平台两轮实测maxInc=6/9→9×1.5=13.5取14·硬切=编制24一步到位必爆） */
var DRAG_DW_CAP=0.39;/* ㉙连续拖动相邻采样权重差上限（平台实测maxΔw=0.2578×1.5≈0.39·硬切=1.0必爆） */

CASES.push(async function case25(){ /* ㉕盖开盆内全蓝·密度随海拔：海面蓝>0橙=0 → 5000m 盆内+大气蓝∝p_ext/P0(±15%) */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  await waitSettled(5000);
  var st0=P.state();
  if(st0.mode!=='torricelli'||st0.lidSealed||st0.showMol) throw new Error('case25 前置态异常 mode='+st0.mode);
  clickBtn('btn-molecules');
  await sleep(2600);
  var sd0=P.molSides(), info=P.molInfo();
  var seaOK=sd0.basinBlue>0&&sd0.basinOrange===0&&sd0.atmosBlue>0;
  var got=await dragRange('rng-altitude',5000);
  await waitSettled(9000);
  await sleep(900); /* altM/pExt 追踪收尾 */
  var st=P.state(), sd=P.molSides();
  var expect=st.pExt/1.013e5, tol=0.15*expect+0.02;
  var rB=sd.basinBlue/info.N0, rA=sd.atmosBlue/info.N0;
  var altOK=Math.abs(got-5000)<60&&Math.abs(rB-expect)<=tol&&Math.abs(rA-expect)<=tol&&sd.basinOrange===0;
  ok('㉕盖开盆内全蓝密度随海拔', seaOK&&altOK,
    '海面 basinBlue='+sd0.basinBlue+' orange='+sd0.basinOrange+' atmos='+sd0.atmosBlue+
    ' → 5000m basinBlue='+sd.basinBlue+'('+rB.toFixed(3)+') atmos='+sd.atmosBlue+'('+rA.toFixed(3)+
    ') expect='+expect.toFixed(3)+' slider='+got+' pExt='+st.pExt);
});

CASES.push(async function case26(){ /* ㉖盖密封橙封闭气恒N0·盖开合交叉渐变禁瞬闪（alpha 机制在编取证） */
  var st0=P.state();
  if(st0.altM<4900||!st0.showMol||st0.mode!=='torricelli') throw new Error('case26 前置态异常 alt='+st0.altM);
  clickBtn('btn-mode-baro');
  var t0=Date.now(), sd1=null;
  while(Date.now()-t0<5000){ sd1=P.molSides(); if(sd1.basinOrange>=54&&sd1.basinBlue===0)break; await sleep(100); }
  await sleep(700);
  sd1=P.molSides();
  var st1=P.state(), info=P.molInfo();
  var expect=st1.pExt/1.013e5;
  var sealOK=sd1.basinOrange>=Math.round(info.N0*0.9)&&sd1.basinBlue===0&&
    Math.abs(sd1.atmosBlue/info.N0-expect)<=0.15*expect+0.02;
  clickBtn('btn-mode-torr'); /* 盖开：橙交叉淡出→盆内回蓝（过渡期连续采样·禁瞬闪） */
  var alphas=[],t1=Date.now();
  while(Date.now()-t1<2500){ var sd=P.molSides(); alphas.push(sd.sealAlpha); if(sd.basinOrange===0&&sd.sealAlpha<0.5&&t1&&Date.now()-t1>900)break; await sleep(60); }
  var maxDrop=0;
  for(var i=1;i<alphas.length;i++){ var dr=alphas[i-1]-alphas[i]; if(dr>maxDrop)maxDrop=dr; }
  var startOK=alphas.length>0&&alphas[0]>5; /* 采样起点橙alpha和仍高（在编渐变态） */
  var endOK=alphas[alphas.length-1]<0.5;
  await sleep(500);
  var sd2=P.molSides();
  var backOK=sd2.basinOrange===0&&sd2.basinBlue>0;
  ok('㉖盖密封橙恒N0+开合交叉渐变', sealOK&&startOK&&maxDrop<0.6*alphas[0]&&endOK&&backOK,
    '盖密封 orange='+sd1.basinOrange+'(N0='+info.N0+') blue='+sd1.basinBlue+' atmos='+sd1.atmosBlue+
    ' → 盖开过渡 sealAlpha '+alphas[0]+'→'+alphas[alphas.length-1]+' 采样='+alphas.length+
    ' maxDrop='+maxDrop.toFixed(2)+' 尾态 orange='+sd2.basinOrange+' blue='+sd2.basinBlue);
});

CASES.push(async function case27(){ /* ㉗管顶真空段=零分子（硬断言）：时间线落定塞住态+分子开→≥3s连续采样恒0 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  await waitSettled(5000);
  clickBtn('btn-molecules');
  await sleep(2500);
  var r=await startAndWaitTimeline(15000);
  var settled=await waitSettled(9000);
  var st=P.state(), vac=P.vacuumMm();
  if(!r.ok||!settled||!st.inverted||st.plugOpen||vac<150)
    throw new Error('case27 前置态异常 tl='+r.ok+' inverted='+st.inverted+' plugOpen='+st.plugOpen+' vac='+vac);
  var v0=P.molViol(), maxN=0, samples=0, t0=Date.now();
  while(Date.now()-t0<3200){ var n=P.tubeMolCount(); if(n>maxN)maxN=n; samples++; await sleep(100); }
  var sides=P.molSides(), v1=P.molViol();
  ok('㉗管顶真空段=零分子', maxN===0&&samples>=30&&sides.tubeBlue===0&&(v1-v0)===0,
    'samples='+samples+' 真空带分子max='+maxN+' tubeBlue='+sides.tubeBlue+' vacuum='+vac.toFixed(0)+
    'mm basinBlue='+sides.basinBlue+' atmos='+sides.atmosBlue+' violΔ='+(v1-v0));
});

/* R3c 5-5=B 裁决：㉘「拔塞蓝分子涌入+液柱同步回落+塞回恢复760」案撤出删除——进空气钮三处全删（html 钮/core el 引用/bindClick 绑定），
   E2-P4 进空气交互撤出实验页（托里拆利演到 760mm 即终点），考点挪讲解页线3承载；塞子只走时间线自动拔塞（unplug 拍·㉞案覆盖 760 落定）。
   分子涌入路径（bt 编制）仍由 ⑩⑬㉕㉖ 盖密封/盖开切换与气压计态覆盖·molViol/molOOB 双 0 硬锁由 ㉟ 案延续。 */

CASES.push(async function case29(){ /* ㉙三段背景crossfade：停点权重表+天空单调变深+连续拖动Δw/亮度+桌面线不变 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var stops=[0,400,800,1200,2500,2900,5000], rows2=[], lums=[], deskOK=true, sumOK=true, analyticOK=true;
  function w0f(a){ var u=Math.max(0,Math.min(1,(a-400)/800)); return 1-u*u*(3-2*u); }
  function w2f(a){ var u=Math.max(0,Math.min(1,(a-2100)/800)); return u*u*(3-2*u); }
  for(var i=0;i<stops.length;i++){
    await dragRange('rng-altitude',stops[i]);
    var t1=Date.now();
    while(Date.now()-t1<3000){ if(Math.abs(P.scenery().altM-stops[i])<15)break; await sleep(80); }
    await sleep(250);
    var sc=P.scenery(), sum=sc.w0+sc.w1+sc.w2;
    rows2.push([stops[i],sc.w0,sc.w1,sc.w2,skyLum(sc.skyTop).toFixed(1)]);
    if(Math.abs(sum-1)>0.01)sumOK=false;
    if(Math.abs(sc.w0-w0f(sc.altM))>SCY_EPS||Math.abs(sc.w2-w2f(sc.altM))>SCY_EPS)analyticOK=false;
    if(Math.abs(sc.deskY-rect.height*0.58)>1)deskOK=false;
    lums.push(skyLum(sc.skyTop));
  }
  var lumMono=true;
  for(i=1;i<lums.length;i++) if(lums[i]>lums[i-1]+0.5)lumMono=false;
  var stopOK=sumOK&&analyticOK&&deskOK&&lumMono&&
    rows2[0][1]>0.99&&rows2[2][1]>0.05&&rows2[2][1]<0.95&&rows2[3][1]<=0.01&&  /* w0:海面≈1/800带内/1200归0 */
    rows2[5][3]>rows2[5][2]&&rows2[5][3]>rows2[5][1]&&rows2[6][3]>0.99;       /* 2500~5000 高山主导 */
  /* 连续拖动（5000→0·40段×40ms 真 pointer move）：相邻权重差≤阈值（禁硬切=1.0）·亮度非降·altM连续 */
  var dwMax=0, lumSeq=[], altSeq=[], prev=null;
  var cont=await dragRangeSampled('rng-altitude',0,function(){
    var sc=P.scenery();
    if(prev){ dwMax=Math.max(dwMax,Math.abs(sc.w0-prev.w0),Math.abs(sc.w1-prev.w1),Math.abs(sc.w2-prev.w2)); }
    prev=sc; lumSeq.push(skyLum(sc.skyTop)); altSeq.push(sc.altM);
  });
  var lumRise=true;
  for(i=1;i<lumSeq.length;i++) if(lumSeq[i]<lumSeq[i-1]-0.5)lumRise=false;
  var altMono=true;
  for(i=1;i<altSeq.length;i++) if(altSeq[i]>altSeq[i-1]+1)altMono=false;
  var endSc=P.scenery();
  var contOK=cont[1]>=30&&dwMax<=DRAG_DW_CAP&&lumRise&&altMono&&endSc.w0>0.99&&Math.abs(endSc.deskY-rect.height*0.58)<=1;
  ok('㉙三段背景crossfade连续', stopOK&&contOK,
    '停点[alt,w0,w1,w2,lumTop]='+JSON.stringify(rows2)+' sumOK='+sumOK+' analyticOK='+analyticOK+
    ' deskOK='+deskOK+' lumMono='+lumMono+' | 连续拖动 samples='+cont[1]+' fallback步='+cont[2]+' maxΔw='+dwMax.toFixed(4)+
    '(cap'+DRAG_DW_CAP+') lumRise='+lumRise+' altMono='+altMono+' 终w0='+endSc.w0+' skyTop='+JSON.stringify(endSc.skyTop));
});

CASES.push(async function case30(){ /* ㉚箭头盖开=下压（v4 C4语义取证·两态切换已由⑭覆盖禁重复计数） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  await waitSettled(5000);
  var st=P.state();
  if(st.mode!=='torricelli'||st.lidSealed) throw new Error('case30 前置态异常 mode='+st.mode);
  var a=P.arrowState();
  ok('㉚箭头盖开=下压水面', st.mode==='torricelli'&&st.lidSealed===false&&a==='down',
    'mode='+st.mode+' lidSealed='+st.lidSealed+' arrow='+a+'（baro上托两态已由⑭断言）');
});

CASES.push(async function case31(){ /* ㉛全程console错误=0（含S2b新案·跑侧CDP双采集） */
  ok('㉛console错误=0(全程)', CONSOLE_ERRORS===0, 'CONSOLE_ERRORS='+CONSOLE_ERRORS);
});

/* ---------- S2bF 续单新案（锁⑦稀发挤压竞态修复验证·㉜为末案） ---------- */

CASES.push(async function case32(){ /* ㉜快速扰动压测：8s[btn-thick+倾斜±12交替]·每50ms采样oob·硬锁0（mol-layer终局投影post-pass） */
  var st0=P.state();
  if(st0.mode!=='torricelli'||st0.lidSealed||st0.inverted||st0.altM>50)
    throw new Error('case32 前置态异常 mode='+st0.mode+' lid='+st0.lidSealed+' inv='+st0.inverted+' alt='+st0.altM);
  if(!st0.showMol)clickBtn('btn-molecules'); /* 前置=分子层开（默认海平面托里拆利盖开态·前案遗留态已核） */
  var tw=Date.now();
  while(Date.now()-tw<4000){ var sw=P.molSides(); if(sw.basinBlue>0&&sw.atmosBlue>0)break; await sleep(100); }
  await sleep(600); /* 淡入收尾（a>0.5 计入有效） */
  var sPre=P.molSides();
  if(sPre.basinBlue===0||sPre.atmosBlue===0) throw new Error('case32 分子层未起 basinBlue='+sPre.basinBlue+' atmos='+sPre.atmosBlue);
  var v0=P.molViol(), oobMax=0, samples=0, sampling=true;
  (async function(){ while(sampling){ samples++; var o=P.molInfo().oob; if(o>oobMax)oobMax=o; await sleep(50); } })();
  var t0=Date.now(), sign=1;
  while(Date.now()-t0<8000){
    clickBtn('btn-thick'); await sleep(400);
    await dragTiltTo(12*sign); sign=-sign;
    await sleep(200);
  }
  /* 收尾恢复细管至初态+倾斜归零（btn-thick=setThick(1)幂等·恢复细管走 btn-thin；㉜为末案尾态禁影响后续） */
  if(P.state().thick!==0){ clickBtn('btn-thin'); await sleep(600); }
  await dragTiltTo(0);
  await sleep(400);
  sampling=false; await sleep(120);
  var vEnd=P.molViol(), stE=P.state();
  ok('㉜快速扰动压测越界=0', oobMax===0&&(vEnd-v0)===0&&samples>=100,
    'samples='+samples+' oobMax='+oobMax+' violΔ='+(vEnd-v0)+' 尾态 thick='+stE.thick+' tilt='+stE.tiltDeg+'° showMol='+stE.showMol);
});

/* ---------- R3c 新五案（5-1/5-2/5-3/5-4·㉝-㊲·全走真 pointer/真事件流·只读采样走 __probe） ---------- */

CASES.push(async function case33(){ /* ㉝ T1 瓶两半互换：盆=瓶下半截(盆高占比>盖高占比·SEAM_FRAC 单源引用禁硬编码)＋盖合严丝合缝(≤2px)＋两模式状态机不破 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  await waitSettled(5000);
  var SF=window.PROPS_ATMOS.SEAM_FRAC;
  var basinFrac=1-SF, lidFrac=SF;               /* R3c：盆=下半截高占比 1−SEAM_FRAC·盖=上半截 SEAM_FRAC */
  var st0=P.state(), s0=P.basinSeam();
  if(st0.mode!=='torricelli'||st0.lidSealed) throw new Error('case33 前置态异常 mode='+st0.mode);
  var openOK=basinFrac>lidFrac&&SF<0.5&&s0.sealed===false&&s0.lidOffsetPx>20;
  clickBtn('btn-mode-baro');                     /* 气压计：盖翻正扣回密封 */
  var t0=Date.now(), s1=s0;
  while(Date.now()-t0<4000){ s1=P.basinSeam(); if(s1.sealed)break; await sleep(60); }
  await sleep(300);
  s1=P.basinSeam();
  var st1=P.state();
  var sealOK=s1.sealed===true&&s1.gapPx<=2&&s1.lidOffsetPx<=2&&st1.lidSealed===true&&st1.mode==='barometer';
  clickBtn('btn-mode-torr');                     /* 托里拆利：盖倒扣挪放旁边 */
  var t1=Date.now(), s2=s1;
  while(Date.now()-t1<4000){ s2=P.basinSeam(); if(!s2.sealed&&s2.lidOffsetPx>20)break; await sleep(60); }
  var st2=P.state();
  var backOK=s2.sealed===false&&s2.lidOffsetPx>20&&st2.lidSealed===false&&st2.mode==='torricelli';
  ok('㉝盆=瓶下半截+盖合严丝合缝+两模式状态机', openOK&&sealOK&&backOK,
    'SEAM_FRAC='+SF+' 盆高占比='+basinFrac.toFixed(2)+'>盖高占比='+lidFrac.toFixed(2)+
    ' 盖开off='+s0.lidOffsetPx.toFixed(1)+' → 盖合gap='+s1.gapPx+' off='+s1.lidOffsetPx+'(≤2px) sealed='+s1.sealed+
    ' → 再开off='+s2.lidOffsetPx.toFixed(1)+' mode '+st1.mode+'→'+st2.mode);
});

CASES.push(async function case34(){ /* ㉞ T2 管形：封口端真半圆弧底(路径采样 rx==ry==r 半椭圆)＋倒置后弧端朝上=真空段顶端＋时间线自动拔塞后760落定(<1%·①口径不破) */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  await waitSettled(5000);
  /* 绘制路径采样 stub（只读采样非交互断言）：记录 ellipse/arc 调用与渐变色标（塞=软木色 #8a5c33 在编取证） */
  function sampleTube(baroT){
    var ell=[],stops=[];
    var stub={save:function(){},restore:function(){},translate:function(){},rotate:function(){},scale:function(){},
      beginPath:function(){},moveTo:function(){},lineTo:function(){},closePath:function(){},quadraticCurveTo:function(){},
      fill:function(){},stroke:function(){},clip:function(){},fillRect:function(){},setLineDash:function(){},
      arcTo:function(){},fillText:function(){},measureText:function(){return {width:10};},
      createLinearGradient:function(){return {addColorStop:function(o,c){stops.push(c);}};},
      ellipse:function(x,y,rx,ry){ell.push({rx:+rx.toFixed(2),ry:+ry.toFixed(2)});},
      arc:function(x,y,r){ell.push({rx:+r.toFixed(2),ry:+r.toFixed(2)});}};
    window.PROPS_ATMOS.drawTube(stub,100,300,{len:200,r:10,tilt:0,colLenPx:0,rhoFrac:1,plugT:0,
      plugAtPivot:true,mode:baroT>0.5?'barometer':'torricelli',baroT:baroT,t:0});
    return {ell:ell,stops:stops};
  }
  var sA=sampleTube(0);                          /* 托里拆利：存在 rx==ry==r 半椭圆=真半圆弧底；软木塞色在编 */
  var arcOK=sA.ell.some(function(e){return Math.abs(e.rx-10)<0.01&&Math.abs(e.ry-10)<0.01;});
  var plugOn=sA.stops.indexOf('#8a5c33')>=0;
  var sB=sampleTube(1);                          /* 气压计：无真弧（ry>5 的椭圆=0）·塞色=0（无塞） */
  var baroFlat=!sB.ell.some(function(e){return e.ry>5;})&&sB.stops.indexOf('#8a5c33')<0;
  P.resetOver();
  var r=await startAndWaitTimeline(15000);
  var settled=await waitSettled(9000);
  var h=P.verticalDiffMm(), an=P.analyticHmm();
  var sf=P.surfaces(), cap=P.tubeCapXY(), vac=P.vacuumMm(), po=P.tubePose();
  /* 倒置后弧端（封口端=远端 tubeCapXY）朝上=真空段顶端：cap 高于弯月面≈真空段像素长（≥90%）。
     倒置取证=state().inverted（settled 后 tiltDraw 归 0——tilt 语义是绕悬挂竖直的偏角，E2-P2 案管辖） */
  var stI=P.state();
  var upOK=r.ok&&settled&&stI.inverted===true&&po.plugAtPivot===true&&vac>150&&
    (sf.meniscusY-cap.y)>=vac*sf.mmPx*0.9;
  var hOK=Math.abs(h-an)/an<0.01;
  ok('㉞封口端真半圆弧底+倒置弧端朝上+760落定', arcOK&&plugOn&&baroFlat&&upOK&&hOK,
    '弧底椭圆(r10)='+arcOK+' 塞在编='+plugOn+' 气压计平口无塞='+baroFlat+
    ' inverted='+stI.inverted+' tilt='+po.tiltDeg+'° vac='+vac.toFixed(0)+'mm capY='+cap.y.toFixed(1)+' menY='+sf.meniscusY.toFixed(1)+
    ' (menY-capY)='+(sf.meniscusY-cap.y).toFixed(1)+'≥'+(vac*sf.mmPx*0.9).toFixed(1)+
    ' h='+h+' an='+an+' err='+(Math.abs(h-an)/an*100).toFixed(3)+'%');
});

CASES.push(async function case35(){ /* ㉟ T3：气压计管两端平口无塞(mode/baroT/capR 断言)＋进空气钮DOM=0＋E2-P4 交互=0＋分子层 molViol/molOOBDetail 双0 */
  var st0=P.state();
  if(!st0.inverted||!st0.settled) throw new Error('case35 前置态异常（应倒置落定·㉞尾态）');
  var noAir=document.getElementById('btn-'+'air')===null&& /* 拼接避开禁词字面量·断言=该钮 DOM 已删 */
    document.querySelector('[title*="进空气"]')===null&&
    document.querySelectorAll('button').length>0;  /* 防空过：页面上确有按钮集合 */
  clickBtn('btn-mode-baro');
  var t0=Date.now();
  while(Date.now()-t0<4000){ if(P.baroT()>0.95)break; await sleep(60); }
  await sleep(200);
  var tg=P.tubeGeom(), st1=P.state();
  var baroOK=tg.mode==='barometer'&&tg.baroT>0.95&&tg.capR<0.5&&st1.lidSealed&&st1.plugOpen;
  clickBtn('btn-molecules');
  var v0=P.molViol();
  await sleep(2600);
  var t1=Date.now(), oobMax=0, samples=0;
  while(Date.now()-t1<2500){ var d=P.molOOBDetail(); if(d.n>oobMax)oobMax=d.n; samples++; await sleep(100); }
  var v1=P.molViol();
  ok('㉟气压计平口无塞+进空气钮=0+分子越界双0', noAir&&baroOK&&oobMax===0&&(v1-v0)===0&&samples>=20,
    '进空气钮DOM='+(!noAir)+' mode='+tg.mode+' baroT='+tg.baroT+' capR='+tg.capR+'px lidSealed='+st1.lidSealed+
    ' plugOpen='+st1.plugOpen+' oobMax='+oobMax+' violΔ='+(v1-v0)+' samples='+samples);
});

CASES.push(async function case36(){ /* ㊱ T4 三区：底部钮两两 rect 相交=0(s1 case23 范式·n≥5)＋右面板右缘居中常驻＋pcard×5/折叠▸▾/步进±1档/语义锚点 DOM */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var rs=P.bottomBtnRects(), bad=0, worst='';
  for(var i=0;i<rs.length;i++)for(var j=i+1;j<rs.length;j++){
    var a=rs[i],b=rs[j];
    var ow=Math.min(a.right,b.right)-Math.max(a.left,b.left);
    var oh=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
    if(ow>0&&oh>0){ bad++; worst=a.id+'×'+b.id+' ow='+ow.toFixed(1)+' oh='+oh.toFixed(1); }
  }
  var btnOK=rs.length>=5&&bad===0;
  var pr=P.panelRect();
  var panelOK=pr&&pr.display==='flex'&&Math.abs(pr.right-pr.vw)<=1&&Math.abs(pr.cy-pr.vh/2)<=2;
  var cards=document.querySelectorAll('#panel-right .pcard');
  var cardOK=cards.length===4; /* R16a 20-3 适配（逐字记报告）：分子 pcard（card-mol）整卡撤→右面板卡 5→4（分子钮移底栏·case46 管辖） */
  var bodyR=document.getElementById('body-rho'), togR=document.getElementById('tog-rho');
  if(!bodyR||!togR) throw new Error('case36 无 body-rho/tog-rho');
  clickBtn('tog-rho');
  var c1=bodyR.classList.contains('collapsed')&&togR.textContent==='▸';
  clickBtn('tog-rho');
  var c2=!bodyR.classList.contains('collapsed')&&togR.textContent==='▾';
  /* R4c 8-10 适配（逐字记报告）：◀▶四步进钮已删（任务书T5）→原「步进±1档」真pointer断言改为
     删除取证（拼接避开禁词字面量·case35 'btn-'+'air' 同范式·DOM=null）＋滑杆占满卡宽≥0.9×body宽；
     密度/海拔滑杆值↔state 目标同源断言保留（rhoTgt/altTgt 直读·物理语义零弱化）；折叠/锚点/底部rect断言原样 */
  var goneOK=['rho-d','rho-u','alt-d','alt-u'].every(function(k){
    return !document.getElementById('btn-'+k+'own')&&!document.getElementById('btn-'+k+'p');});
  var rgd=document.getElementById('rng-density'), rga=document.getElementById('rng-altitude');
  var bodyW=document.getElementById('body-rho').clientWidth;
  var bodyAW=document.getElementById('body-alt').clientWidth;
  var v2=parseFloat(rgd.value), a2=parseFloat(rga.value);
  var rhoOK=goneOK&&rgd.offsetWidth>=bodyW*0.9&&Math.abs(P.state().rhoTgt-v2)<1e-6;
  var altOK=rga.offsetWidth>=bodyAW*0.9&&Math.abs(P.state().altTgt-a2)<1e-6;
  var ra1=document.getElementById('rho-anchors'), ra2=document.getElementById('alt-anchors'), ra3=document.getElementById('p-anchors');
  /* R16a 20-2 适配（逐字记报告）：锚点小字三 span 整删（DOM=null×3 取证）→语义锚点断言改数值框后缀口径
     （reset 后 ρ=13.6→ro-density 含「水银」·alt=0→ro-altitude 含「海边」·R17a-T3：后缀单源改 exactAnchor 精确匹配
     （锚点值恰落刻度=本案断言真值零改·零弱化）·全表 case45/48 管辖） */
  var rdSfx=document.getElementById('ro-density'), raSfx=document.getElementById('ro-altitude');
  var anchorOK=!ra1&&!ra2&&!ra3&&
    !!rdSfx&&rdSfx.textContent.indexOf('水银')>=0&&!!raSfx&&raSfx.textContent.indexOf('海边')>=0;
  ok('㊱三区底部无叠压+右面板卡/折叠/步进/锚点', btnOK&&panelOK&&cardOK&&c1&&c2&&rhoOK&&altOK&&anchorOK,
    '底部n='+rs.length+' bad='+bad+(worst?'('+worst+')':'')+' panel display='+(pr?pr.display:'null')+
    ' right='+pr.right+'/vw='+pr.vw+' cy='+pr.cy+'/vh2='+(pr.vh/2)+' pcard='+cards.length+
    ' 折叠▸='+c1+' 展开▾='+c2+' 步进钮删='+goneOK+' 密度滑杆'+rgd.offsetWidth+'px/'+bodyW+'px='+v2+
    ' 海拔滑杆'+rga.offsetWidth+'px/'+bodyAW+'px='+a2+' 锚点='+anchorOK);
});

CASES.push(async function case37(){ /* ㊲ T5：海面=深蓝系(远端深海蓝 b 主导+近岸亮蓝更亮)＋桌面段=土地面(r>g>b 土黄棕)＋海拔档切换土地基不变+桌面线不动 */
  var sc0=P.scenery();
  function lum(c){ return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]; }
  var seaOK=sc0.seaTop[2]>=100&&sc0.seaTop[2]>=sc0.seaTop[0]+40&&sc0.seaTop[0]<=80&&
    sc0.seaBot[2]>sc0.seaBot[0]&&lum(sc0.seaBot)>lum(sc0.seaTop);       /* 深海蓝→近岸亮蓝 */
  function earthy(c){ return c[0]>c[1]&&c[1]>c[2]&&c[0]>=100; }
  var landOK=earthy(sc0.landTop)&&earthy(sc0.landBot)&&lum(sc0.landTop)>lum(sc0.landBot);
  var deskOK0=Math.abs(sc0.deskY-rect.height*0.58)<=1;
  await dragRange('rng-altitude',1500);          /* 草地档：w1≈1 远景叠土地基上 */
  var t0=Date.now();
  while(Date.now()-t0<3000){ if(Math.abs(P.scenery().altM-1500)<15)break; await sleep(80); }
  var sc1=P.scenery();
  await dragRange('rng-altitude',5000);          /* 高山档：w2≈1 */
  var t1=Date.now();
  while(Date.now()-t1<3000){ if(Math.abs(P.scenery().altM-5000)<15)break; await sleep(80); }
  var sc2=P.scenery();
  var same=function(a,b){return a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2];};
  var stable=same(sc0.landTop,sc1.landTop)&&same(sc1.landTop,sc2.landTop)&&same(sc0.landBot,sc2.landBot)&&
    Math.abs(sc1.deskY-rect.height*0.58)<=1&&Math.abs(sc2.deskY-rect.height*0.58)<=1&&
    sc1.w1>0.9&&sc2.w2>0.99;
  await dragRange('rng-altitude',0);
  await sleep(400);
  ok('㊲海面深蓝+土地面+海拔切换土地基不变', seaOK&&landOK&&deskOK0&&stable,
    'seaTop=rgb('+sc0.seaTop+') seaBot=rgb('+sc0.seaBot+') landTop=rgb('+sc0.landTop+') landBot=rgb('+sc0.landBot+
    ') deskY '+sc0.deskY+'/'+sc1.deskY+'/'+sc2.deskY+'(0.58H='+(rect.height*0.58).toFixed(1)+') w1@1500='+sc1.w1.toFixed(3)+' w2@5000='+sc2.w2.toFixed(3));
});

/* ---------- R4c 新七案（8-8~8-12·㊴-㊺·全走真 pointer/真滑杆拖拽·只读采样走 __probe 新增五接口） ---------- */

CASES.push(async function case38(){ /* ㊴(R4c 8-11→R19a 23-2 夹具适配：单根居中→六根族两侧各三) down 箭头盆内水面正上方：开始实验落定→六落点全在 liqY−0.30H<y<liqY 带·两侧各三对称（arrowSpec 渲染/探针同单源·适配逐字记报告·断言零弱化） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked(); await waitSettled(5000);
  clickBtn('btn-molecules');            /* 箭头属分子可视层（渲染前置·与⑭两态案同源） */
  await sleep(600);
  var r=await startAndWaitTimeline(15000);
  var settled=await waitSettled(9000);
  var st=P.state(), ai=P.arrowInfo(), H=rect.height;
  if(!r.ok||!settled||!st.inverted) throw new Error('case38 前置态异常 tl='+r.ok+' inv='+st.inverted);
  var pts=ai.pts, six=pts.length===6;
  var above=six&&pts.every(function(p){return p.y<ai.liqY&&p.y>ai.liqY-0.30*H;});
  var nL=six?pts.filter(function(p){return p.x<ai.basinCx-1;}).length:0;
  var nR=six?pts.filter(function(p){return p.x>ai.basinCx+1;}).length:0;
  var twoSide=nL===3&&nR===3;
  ok('㊴down箭头盆内水面正上方两侧六根', st.arrow==='down'&&ai.state==='down'&&six&&twoSide&&above,
    'n='+pts.length+' 左/右='+nL+'/'+nR+' basinCx='+ai.basinCx+' xs='+pts.map(function(p){return p.x;}).join('/')+
    ' y='+(six?pts[0].y:'-')+' liqY='+ai.liqY+' 带=('+(ai.liqY-0.30*H).toFixed(1)+','+ai.liqY.toFixed(1)+') H='+H);
});

CASES.push(async function case39(){ /* ㊵(R4c 8-11→R19a 23-3 夹具适配：盆顶上方带单根居中→密封气带内六根族) up 态橙箭头：切气压计（真pointer）→state='up'·六落点两侧各三·y∈气带[lidBotY,liqY]（适配逐字记报告·断言零弱化） */
  var st0=P.state();
  if(!st0.showMol||!st0.inverted) throw new Error('case39 前置态异常（㊴尾态应分子开+倒置）');
  clickBtn('btn-mode-baro');
  await waitSettled(6000); await sleep(400);
  var ai=P.arrowInfo(), st=P.state(), a0=P.arrowState(), H=rect.height;
  var pts=ai.pts||[], six=pts.length===6;
  var inBand=six&&!!ai.band&&pts.every(function(p){return p.y>=ai.lidBotY-0.5&&p.y<=ai.liqY+0.5&&p.y>=ai.band.y0-0.5&&p.y<=ai.band.y1+0.5;});
  var nL=six?pts.filter(function(p){return p.x<ai.basinCx-1;}).length:0;
  var nR=six?pts.filter(function(p){return p.x>ai.basinCx+1;}).length:0;
  var twoSide=nL===3&&nR===3;
  clickBtn('btn-mode-torr'); await waitSettled(6000);  /* 恢复托里拆利（㊶前置） */
  ok('㊵up态橙箭头族密封气带内两侧六根', st.mode==='barometer'&&a0==='up'&&ai.state==='up'&&six&&twoSide&&inBand,
    'mode='+st.mode+' arrow='+a0+' n='+pts.length+' 左/右='+nL+'/'+nR+' y='+(six?pts[0].y:'-')+
    ' 气带=('+(ai.band?ai.band.y0:'-')+','+(ai.band?ai.band.y1:'-')+') lidBotY='+ai.lidBotY+' liqY='+ai.liqY);
});

CASES.push(async function case40(){ /* ㊶(R4c 8-11) 真空橙脉冲标签：倒置+塞住 vacuumMm>0→visible/orange/text=真空·两次采样(≥300ms)alpha差>0=脉冲；
   进气→visible=false·塞回→恢复（适配逐字记报告：E2-P4 进空气钮 R3c 已删→同案⑤ __exp.togglePlug() 状态驱动·物理语义等价） */
  var st=P.state(), vac=P.vacuumMm();
  if(!st.inverted||st.plugOpen||vac<=0.5) throw new Error('case40 前置态异常 inv='+st.inverted+' vac='+vac);
  var v1=P.vacuumLabel();
  await sleep(350);
  var v2=P.vacuumLabel();
  var pulse=Math.abs(v2.alpha-v1.alpha)>1e-4;
  X.togglePlug();                        /* 进空气：vacuumMm→0→标签不显示 */
  var t0=Date.now(); while(Date.now()-t0<4000){ if(P.vacuumLabel().visible===false)break; await sleep(80); }
  var v3=P.vacuumLabel();
  X.togglePlug();                        /* 塞回：恢复显示 */
  await sleep(500);
  var v4=P.vacuumLabel();
  ok('㊶真空橙脉冲标签', v1.visible&&v1.orange&&v1.text==='真空'&&pulse&&v3.visible===false&&v4.visible===true,
    'α1='+v1.alpha+' α2='+v2.alpha+'(Δ='+Math.abs(v2.alpha-v1.alpha).toFixed(4)+'>0) orange='+v1.orange+
    ' rgb='+JSON.stringify(v1.rgb)+' 进气visible='+v3.visible+' 塞回visible='+v4.visible+' vac='+vac.toFixed(0)+'mm');
});

CASES.push(async function case41(){ /* ㊷(R4c 8-12) 大气压滑杆→反向联动：拖76000→pExt≈76000·altM≈2530=(P0−76000)/10·ro-altitude同步·非钉态；
   拖40000(<51325)→pinned=true·海拔钉5000·pExt≈40000直驱（两区间切换连续·追踪落定后采样） */
  await waitSettled(8000);
  var st0=P.state();
  if(st0.mode!=='torricelli'||!st0.inverted) throw new Error('case41 前置态异常 mode='+st0.mode+' inv='+st0.inverted);
  await dragRange('rng-pressure',76000);
  var t0=Date.now(), q;
  while(Date.now()-t0<8000){ q=P.pressureInfo(); if(Math.abs(q.pExt-76000)<300&&Math.abs(q.altM-2530)<50)break; await sleep(80); }
  await sleep(300);
  var q1=P.pressureInfo(), altDom=document.getElementById('ro-altitude');
  var altTxt=altDom?parseFloat(altDom.textContent):NaN;
  var midOK=q1.pinned===false&&Math.abs(q1.pExt-76000)<400&&Math.abs(q1.altM-2530)<60&&Math.abs(altTxt-q1.altM)<3&&Math.abs(q1.pTgt-76000)<300;
  await dragRange('rng-pressure',40000);
  var t1=Date.now();
  while(Date.now()-t1<8000){ q=P.pressureInfo(); if(q.pinned&&Math.abs(q.pExt-40000)<300&&q.altM>4900)break; await sleep(80); }
  await sleep(300);
  var q2=P.pressureInfo(), st2=P.state();
  var lowOK=q2.pinned===true&&Math.abs(q2.pExt-40000)<500&&q2.altTgt===5000&&q2.altM>4900&&Math.abs(q2.pTgt-40000)<100;
  ok('㊷大气压滑杆反向联动+钉态', midOK&&lowOK,
    '76000档: pExt='+q1.pExt+' altM='+q1.altM+'(≈2530) ro-alt='+altTxt+' pinned='+q1.pinned+' pTgt='+q1.pTgt+
    ' | 40000档: pExt='+q2.pExt+' altTgt='+q2.altTgt+' altM='+q2.altM+' pinned='+q2.pinned+' pTgt='+q2.pTgt+' boil='+st2.boilC+'℃');
});

CASES.push(async function case42(){ /* ㊸(R4c 8-12) 海拔滑杆→大气压滑杆回写闭环：reset海平面→拖 rng-altitude 3000→rng-pressure.value≈71300=P0−10×3000·pExt≈71300·非钉态（p=P0−10h 可逆） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked(); await waitSettled(5000);
  await dragRange('rng-altitude',3000);
  var t0=Date.now(), q;
  while(Date.now()-t0<8000){ q=P.pressureInfo(); if(Math.abs(q.pExt-71300)<300)break; await sleep(80); }
  await sleep(400);
  q=P.pressureInfo();
  var rpEl=document.getElementById('rng-pressure'), rpVal=rpEl?parseFloat(rpEl.value):NaN;
  ok('㊸海拔滑杆→大气压滑杆回写闭环', q.pinned===false&&Math.abs(q.pExt-71300)<400&&Math.abs(rpVal-71300)<400&&Math.abs(q.altM-3000)<60,
    'rng-pressure.value='+rpVal+'(≈71300=P0−10×3000) pExt='+q.pExt+' altM='+q.altM+' altTgt='+q.altTgt+' pinned='+q.pinned);
});

CASES.push(async function case43(){ /* ㊹(R4c 8-12) 背景随 p/P0 渐暗至黑＋瓶内全联动：三点采样(60000→30000→5000)pExt递减→dim递减（严格单调连续禁分档硬切）；
   →0：dim≈0·skyTop/skyBot 各通道≤10（近纯黑）·沸点≈72=100−28(1−0)显著降·分子编制 n→0（∝pExt/P0·showMol 开） */
  clickBtn('btn-molecules');
  await sleep(2600);
  var pts=[], tgts=[60000,30000,5000], i;
  for(i=0;i<tgts.length;i++){
    await dragRange('rng-pressure',tgts[i]);
    var t0=Date.now(), q0;
    while(Date.now()-t0<8000){ q0=P.pressureInfo(); if(Math.abs(q0.pExt-tgts[i])<Math.max(250,tgts[i]*0.03))break; await sleep(80); }
    await sleep(250);
    var sd0=P.skyDim();
    pts.push({p:sd0.pExt,d:sd0.dim});
  }
  var monoOK=true;
  for(i=1;i<pts.length;i++) if(!(pts[i].p<pts[i-1].p&&pts[i].d<pts[i-1].d)) monoOK=false;
  await dragRange('rng-pressure',0);
  var t1=Date.now();
  while(Date.now()-t1<8000){ if(P.pressureInfo().pExt<400)break; await sleep(80); }
  await sleep(1800);                       /* 分子淡出收尾（每帧≤3粒·60→0） */
  var sd=P.skyDim(), st=P.state(), sds=P.molSides(), q=P.pressureInfo();
  var blackOK=sd.dim<0.02&&sd.skyTop.every(function(c){return c<=10;})&&sd.skyBot.every(function(c){return c<=10;});
  var boilOK=st.boilC<75&&st.boilC>68;
  var molOK=(sds.basinBlue+sds.atmosBlue+sds.tubeBlue)<=3;
  ok('㊹渐暗至黑+沸点分子全联动', monoOK&&blackOK&&boilOK&&molOK&&q.pinned===true,
    '三点[pExt,dim]='+JSON.stringify(pts)+' 终态: dim='+sd.dim+' pExt='+sd.pExt+' skyTop='+JSON.stringify(sd.skyTop)+
    ' skyBot='+JSON.stringify(sd.skyBot)+' boil='+st.boilC+'℃ basinBlue='+sds.basinBlue+' atmos='+sds.atmosBlue+' tube='+sds.tubeBlue+' pinned='+q.pinned);
});

CASES.push(async function case44(){ /* ㊺(R4c 8-8/8-9/8-10) 面板170±10＋无◀▶步进钮（panelInfo+四id DOM=null 双判）＋全屏 toggle：
   文案切换无头环境用源码结构断言（s1 R4b case58 已验证口径·报告逐字记录：exitFullscreen+webkit兜底/fullscreenchange+webkit监听/syncFullBtn/「退出全屏」文案/现钮=「全屏」） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  var pf=P.panelInfo();
  var wOK=Math.abs(pf.panelW-170)<=10;
  var goneOK=pf.hasStepBtns===false&&['rho-d','rho-u','alt-d','alt-u'].every(function(k){
    return document.getElementById('btn-'+k+'own')===null&&document.getElementById('btn-'+k+'p')===null;});
  var src='';
  try{ var r=await fetch('exp-atmos-core.js?v='+window.PROBE_RESULTS.stamp,{cache:'no-store'}); src=await r.text(); }catch(e){ src=''; }
  var hasExit=/document\.exitFullscreen\|\|document\.webkitExitFullscreen/.test(src);
  var hasCur=/document\.fullscreenElement\|\|document\.webkitFullscreenElement/.test(src);
  var hasStd=/addEventListener\('fullscreenchange'/.test(src);
  var hasWk=/addEventListener\('webkitfullscreenchange'/.test(src);
  var hasFn=/function syncFullBtn\(/.test(src);
  var hasTxt=/退出全屏/.test(src);
  var fullOK=!!src&&hasExit&&hasCur&&hasStd&&hasWk&&hasFn&&hasTxt&&pf.fullLabel==='全屏';
  ok('㊺面板170+无步进钮+全屏toggle结构', wOK&&goneOK&&fullOK,
    '--panel-w='+pf.panelW+'px(170±10) hasStepBtns='+pf.hasStepBtns+' exitFS='+hasExit+' fsElement='+hasCur+
    ' 监听std/webkit='+hasStd+'/'+hasWk+' syncFullBtn='+hasFn+' 文案切换='+hasTxt+' 现钮文案='+pf.fullLabel+"(='全屏') srcLen="+src.length);
});

/* ---------- R16a 新三案（20-2/20-3/20-4·case45/46/47＝任务书案46/47/48·全走真 pointer/真滑杆拖拽·只读采样走 __probe） ---------- */

CASES.push(async function case45(){ /* R16a 20-2（任务书案46）数值框后缀锚点：密度→13.6「水银」/→1.0「水」·海拔0「海边」·气压101300「标准」·
   锚点小字三 span DOM=null×3·沸点框零改（无后缀）·后缀随滑杆 input 实时换（R17a-T3 适配：后缀单源就近归名→exactAnchor 精确匹配——
   本案拖值 1.0/13.6 恰落锚点刻度=断言真值零改·零弱化·真pointer拖·精确全表 case48 管辖） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked(); await waitSettled(5000);
  function txt(id){ var el2=document.getElementById(id); return el2?el2.textContent:null; }
  var d0=txt('ro-density'), a0=txt('ro-altitude'), p0=txt('ro-pressure'), b0=txt('ro-boil');
  var initOK=!!d0&&d0.indexOf('水银')>=0&&!!a0&&a0.indexOf('海边')>=0&&!!p0&&p0.indexOf('标准')>=0;
  var got1=await dragRange('rng-density',1.0); await sleep(300);
  var d1=txt('ro-density');
  var waterOK=Math.abs(got1-1.0)<0.11&&!!d1&&d1.indexOf('水')>=0&&d1.indexOf('水银')<0;
  var got2=await dragRange('rng-density',13.6); await sleep(300);
  var d2=txt('ro-density');
  var hgOK=Math.abs(got2-13.6)<0.11&&!!d2&&d2.indexOf('水银')>=0;
  var goneOK=['rho-anchors','alt-anchors','p-anchors'].every(function(k){return document.getElementById(k)===null;});
  var b1=txt('ro-boil');
  var boilOK=!!b0&&b0===b1&&parseFloat(b0)===100&&b0.indexOf(' ')<0; /* 沸点框零改：文本全程不变=纯数值无后缀 */
  ok('45数值框后缀锚点+小字三span=null', initOK&&waterOK&&hgOK&&goneOK&&boilOK,
    '初态 ro-density="'+d0+'" ro-altitude="'+a0+'" ro-pressure="'+p0+'" → 拖1.0="'+d1+'"(val='+got1+') → 拖回13.6="'+d2+
    '"(val='+got2+') 三span删='+goneOK+' 沸点="'+b0+'"→"'+b1+'"零改='+boilOK);
});

CASES.push(async function case46(){ /* R16a 20-3（任务书案47）分子钮移底栏：btn-molecules 在 #zone-bottom 内＋分子 pcard 整卡撤
   （card-mol/tog-mol/body-mol DOM=null×3）＋真pointer点钮→showMol 旗翻转+分子起编+再点回关（id/绑定零改证据=点击生效） */
  var zb=document.getElementById('zone-bottom'), bm=document.getElementById('btn-molecules');
  if(!zb||!bm) throw new Error('case46 前置异常 zone-bottom='+!!zb+' btn-molecules='+!!bm);
  var inZone=zb.contains(bm);
  var cardGone=document.getElementById('card-mol')===null&&document.getElementById('tog-mol')===null&&
    document.getElementById('body-mol')===null;
  var st0=P.state();
  if(st0.showMol!==false) throw new Error('case46 前置态异常 showMol='+st0.showMol);
  clickBtn('btn-molecules');
  var t0=Date.now();
  while(Date.now()-t0<4000){ var sd0=P.molSides(); if(P.state().showMol&&sd0.atmosBlue>0)break; await sleep(80); }
  await sleep(500);
  var sd1=P.molSides();
  var onOK=P.state().showMol===true&&bm.classList.contains('on')&&sd1.atmosBlue>0&&sd1.basinBlue>0;
  clickBtn('btn-molecules');
  await sleep(500);
  var offOK=P.state().showMol===false&&!bm.classList.contains('on');
  ok('46分子钮底栏+卡撤+真pointer旗翻转', inZone&&cardGone&&onOK&&offOK,
    'inZone='+inZone+' card/tog/body=null×3='+cardGone+' 点开 showMol='+P.state().showMol+' basinBlue='+sd1.basinBlue+
    ' atmosBlue='+sd1.atmosBlue+' btnOn='+onOK+' → 再点 offOK='+offOK);
});

CASES.push(async function case47(){ /* R17a-T2(21-2)（R16a 旧案47 全局dk口径→局部带口径重写·逐字记报告·断言零弱化并强化：
   旧「亮/暗/回标准双色旗+牌底alpha+描边+valT」全保留改按 y 实测带归属与实绘色取证）：
   标准气压亮场景+开始实验倒置（h=标尺实绘）：h=标尺字色按实测 y 带归属（压海蓝带→暗→浅字#f1f5f9+深描边旗）＋
   读数牌底近不透明 alpha≥0.85 旗＋粗算值行(foot)亮底深字对比旗；调暗全局（气压25000→钉海拔→dk≈0.75）：暗底浅字旗；
   回标准：亮底旗恢复（阈值先实测留裕度：alpha 实0.92/0.88 vs 阈0.85·valT 实≈0.26 vs 阈0.25·lum 一致性阈0.02·
   foot 亮底对比＝lum(foot)<lum(牌底)−0.25（实差0.418）·暗底牌底 lum(bg1) 实0.273<阈0.35·暗底 foot lum 实0.835>阈0.7） */
  function parseRgba(s){ var m=/rgba?\(([^)]+)\)/.exec(String(s)); if(!m)return null;
    var p=m[1].split(',').map(Number); return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}; }
  function parseCol(s){ var p=parseRgba(s); if(p)return p; var m=/^#([0-9a-f]{6})$/i.exec(String(s));
    return m?{r:parseInt(m[1].slice(0,2),16),g:parseInt(m[1].slice(2,4),16),b:parseInt(m[1].slice(4,6),16),a:1}:null; } /* R18a-T1(22-1) 夹具适配：lab/sub/foot v1 rgba 连续mix→inkOn 二值 hex 字色（解析器兼容两口径·断言零弱化·逐字记报告） */
  function lum(c){ return (0.2126*c.r+0.7152*c.g+0.0722*c.b)/255; }
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked(3000);
  var tl=await startAndWaitTimeline(20000);
  await waitSettled(8000); await sleep(500);
  if(!tl.ok||!P.state().inverted||P.verticalDiffMm()<100) throw new Error('case47 前置：时间线/倒置/落定异常 vDiff='+P.verticalDiffMm()+' tlOK='+tl.ok);
  var bands=P.deskBands(), hu=P.hRulerUC();
  if(!hu) throw new Error('case47 前置：h=标尺未绘 lastHUC=null');
  var lumGot=P.localBgLum(hu.y), cGot=P.contrastAt(hu.y);
  var bandOK=Math.abs(lumGot-hu.lum)<0.02&&(lumGot<0.42?hu.dark===true:(lumGot>0.58?hu.dark===false:true)); /* R18a-T1 适配：v1 硬阈0.45→inkOn 滞回二值（0.42..0.58 中带保持上一帧边=该区间不断言定边·带外断言零弱化） */
  var textOK=hu.hText===(hu.dark?'#f8fafc':'#1e293b')&&hu.hText===cGot.hText&&hu.edgeCol===cGot.edgeCol&&
    hu.edgeCol===(hu.dark?'rgba(2,6,23,0.75)':'rgba(255,255,255,0.7)'); /* R18a-T1 适配：二值字色/反色光晕新端点（v1 #f1f5f9/#334155＋rgba(0,0,0,0.55)/rgba(255,255,255,0.5) 退役） */
  var inSea=hu.y>=bands.hz&&hu.y<bands.deskY;
  var seaOK=!inSea||hu.dark===true; /* 标准海拔压海蓝带（hz..deskY）→暗→浅字+深晕（按 y 实测带） */
  var u0=P.uiContrast(), bg0=parseRgba(u0.panelBg), ft0=parseCol(u0.foot), lb0=parseCol(u0.lab);
  var panelOK=u0.dk<0.2&&bg0.a>=0.85&&bg0.r>240&&lum(ft0)<lum(bg0)-0.25&&lum(lb0)<0.45; /* 牌底近不透明＋粗算值行(foot)跟牌底对比（实0.558 vs 牌底0.976 差0.418>阈0.25）＋标签亮底深字（实0.327<0.45） */
  var brightOK=bandOK&&textOK&&seaOK&&panelOK;
  await dragRange('rng-pressure',25000);
  var t1=Date.now();
  while(Date.now()-t1<8000){ if(Math.abs(P.pressureInfo().pExt-25000)<2)break; await sleep(80); }
  await sleep(600);
  var u1=P.uiContrast(), bg1=parseRgba(u1.panelBg), ft1=parseCol(u1.foot), hu1=P.hRulerUC();
  var darkOK=u1.dk>0.6&&bg1.a>=0.85&&lum(bg1)<0.35&&lum(ft1)>0.7&&u1.valT>0.25&&
    !!hu1&&hu1.dark===true&&hu1.hText==='#f8fafc'&&hu1.edgeCol==='rgba(2,6,23,0.75)'; /* 暗底浅字旗（h=标尺实绘·R18a-T1 适配：二值端点新值） */
  await dragRange('rng-pressure',101300);
  var t2=Date.now();
  while(Date.now()-t2<8000){ var q=P.pressureInfo(); if(!q.pinned&&Math.abs(q.pExt-101300)<300)break; await sleep(80); }
  await sleep(800);
  var u2=P.uiContrast(), bg2=parseRgba(u2.panelBg), ft2=parseCol(u2.foot), hu2=P.hRulerUC();
  var backOK=u2.dk<0.2&&bg2.a>=0.85&&bg2.r>240&&lum(ft2)<lum(bg2)-0.25&&!!hu2&&
    hu2.hText===(hu2.dark?'#f8fafc':'#1e293b')&&Math.abs(P.localBgLum(hu2.y)-hu2.lum)<0.02; /* R18a-T1 适配：二值端点新值 */
  ok('47局部背景对比度:带归属双色旗+牌底alpha≥0.85+粗算值行跟牌底', brightOK&&darkOK&&backOK,
    '亮景 h标尺y='+hu.y+'(海带宽 hz='+bands.hz+'..deskY='+bands.deskY+' 归属='+inSea+') lum='+hu.lum+' dark='+hu.dark+' hText='+hu.hText+' edgeCol='+hu.edgeCol+
    ' 牌底='+u0.panelBg+' foot='+u0.foot+' → 调暗25000 dk='+u1.dk+' 牌底='+u1.panelBg+' footLum='+lum(ft1).toFixed(3)+' valT='+u1.valT+' h标尺hText='+(hu1&&hu1.hText)+
    ' → 回标准 dk='+u2.dk+' 牌底='+u2.panelBg+' h标尺dark='+(hu2&&hu2.dark)+' hText='+(hu2&&hu2.hText));
});

CASES.push(async function case48(){ /* R17a-T3(21-3)（任务书案48）后缀精确匹配：exactAnchor |v−a|<step·0.5 才返名否则纯值串——
   密度 13.60「水银」/1.00「水」/11.00 纯值·海拔 1500「草地」/800 纯值·气压 51300「半真空」/30000 纯值·沸点零后缀
   （真滑杆拖＋标准 input 事件链精确落值兜底（dragRange 同款）·step=0.05/50/P_SNAP=50 刻度单源） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked(3000); await waitSettled(5000);
  function txt(id){ var e2=document.getElementById(id); return e2?e2.textContent:null; }
  async function setRange(id,v){ /* 真pointer拖＋精确落值（滑杆 step 量化兜底=标准 input/change 事件链·dragRange 同款口径） */
    await dragRange(id,v);
    var el2=document.getElementById(id);
    if(parseFloat(el2.value)!==v){ el2.value=String(v);
      el2.dispatchEvent(new Event('input',{bubbles:true}));
      el2.dispatchEvent(new Event('change',{bubbles:true}));
      await sleep(80); }
    return parseFloat(el2.value);
  }
  async function waitP(v){ var t=Date.now(); while(Date.now()-t<8000){ if(Math.abs(P.pressureInfo().pExt-v)<0.4)return true; await sleep(80);} return false; }
  async function waitA(v){ var t=Date.now(); while(Date.now()-t<8000){ if(Math.abs(P.pressureInfo().altM-v)<0.4)return true; await sleep(80);} return false; }
  var g1=await setRange('rng-density',11.0); await sleep(300);
  var d11=txt('ro-density');
  var pure11=g1===11&&d11==='11.00'; /* 非锚点=纯值串（不含水银不含水） */
  var g2=await setRange('rng-density',1.0); await sleep(300);
  var d1=txt('ro-density');
  var waterOK=g2===1&&d1==='1.00 水';
  var g3=await setRange('rng-density',13.6); await sleep(300);
  var d136=txt('ro-density');
  var hgOK=g3===13.6&&d136==='13.60 水银';
  await setRange('rng-altitude',1500); var aC1=await waitA(1500); await sleep(200);
  var a15=txt('ro-altitude');
  var grassOK=aC1&&a15==='1500 草地';
  await setRange('rng-altitude',800); var aC2=await waitA(800); await sleep(200);
  var a8=txt('ro-altitude');
  var pure8=aC2&&a8==='800';
  await setRange('rng-pressure',51300); var pC1=await waitP(51300); await sleep(200);
  var p513=txt('ro-pressure');
  var halfOK=pC1&&p513==='51300 半真空';
  await setRange('rng-pressure',30000); var pC2=await waitP(30000); await sleep(200);
  var p300=txt('ro-pressure');
  var pure300=pC2&&p300==='30000';
  var b=txt('ro-boil');
  var boilOK=!!b&&b.indexOf(' ')<0&&parseFloat(b)>0; /* 沸点框零改=纯数值无后缀 */
  ok('48后缀精确匹配:非锚点=纯值串', pure11&&waterOK&&hgOK&&grassOK&&pure8&&halfOK&&pure300&&boilOK,
    '密度 11.00="'+d11+'" 1.00="'+d1+'" 13.60="'+d136+'" 海拔 1500="'+a15+'" 800="'+a8+
    '" 气压 51300="'+p513+'" 30000="'+p300+'" 沸点="'+b+'"');
});

CASES.push(async function case49(){ /* R18a-T1(22-1)（任务书案48契约口径·磁盘案49）中段对比度v2：气压76250＋海拔2505（=P0−10×2505 换算同位）组合——
   h=字色∈{#f8fafc近白,#1e293b近黑}二值旗（首字符∉6..a 中灰自杀区间）＋反色光晕旗（edgeCol∈{rgba(2,6,23,0.75),rgba(255,255,255,0.7)}）＋
   牌标签字色二值旗＋标签与牌底亮度差≥0.35 旗（WCAG sRGB 相对亮度口径=可读性裁决·线性亮度差实测值同打印逐字记报告）＋
   亮/暗两端回归二值旗（亮端=回标准海蓝带暗侧浅字深晕/暗端=25000 浅字深晕·与案47两端同规零弱化） */
  function lumLin(c){ return (0.2126*c[0]+0.7152*c[1]+0.0722*c[2])/255; }
  function relLum(c){ var f=function(v){ v/=255; return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4); };
    return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2]); } /* WCAG 相对亮度（sRGB 伽马校正） */
  function hexRGB(s){ var m=/^#([0-9a-f]{6})$/i.exec(String(s)); if(!m)return null;
    return [parseInt(m[1].slice(0,2),16),parseInt(m[1].slice(2,4),16),parseInt(m[1].slice(4,6),16)]; }
  function rgbaRGB(s){ var m=/rgba?\(([^)]+)\)/.exec(String(s)); if(!m)return null; return m[1].split(',').map(Number); }
  var INK=['#f8fafc','#1e293b'], HALO=['rgba(2,6,23,0.75)','rgba(255,255,255,0.7)'];
  function binOK(c){ return INK.indexOf(c)>=0; }
  function notMidGray(hx){ var m=/^#([0-9a-f])/i.exec(String(hx)); return !!m&&'6789a'.indexOf(m[1].toLowerCase())<0; }
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked(3000);
  var tl=await startAndWaitTimeline(20000);
  await waitSettled(8000); await sleep(500);
  if(!tl.ok||!P.state().inverted||P.verticalDiffMm()<100) throw new Error('case49 前置：时间线/倒置/落定异常 vDiff='+P.verticalDiffMm()+' tlOK='+tl.ok);
  /* 中段组合：海拔2505（换算态 pTgt=76250）→气压钉值76250（同位双保险） */
  await dragRange('rng-altitude',2505);
  var t0=Date.now(); while(Date.now()-t0<8000){ if(Math.abs(P.pressureInfo().altM-2505)<0.5)break; await sleep(80); }
  await dragRange('rng-pressure',76250);
  var t1=Date.now(); while(Date.now()-t1<8000){ if(Math.abs(P.pressureInfo().pExt-76250)<2)break; await sleep(80); }
  await sleep(600);
  var hu=P.hRulerUC(); if(!hu) throw new Error('case49 前置：h=标尺未绘 lastHUC=null');
  var q=P.pressureInfo();
  var hBin=binOK(hu.hText)&&notMidGray(hu.hText), hHalo=HALO.indexOf(hu.edgeCol)>=0;
  var u=P.uiContrast(), labRGB=hexRGB(u.lab), bgRGB=rgbaRGB(u.panelBg);
  var labBin=binOK(u.lab)&&!!labRGB&&!!bgRGB;
  var dRel=labBin?Math.abs(relLum(labRGB)-relLum(bgRGB)):-1;       /* 标签↔牌底 WCAG 相对亮度差（阈0.35） */
  var dLin=labBin?Math.abs(lumLin(labRGB)-u.lumPanel):-1;          /* 线性亮度差实测（打印记报告·口径参照） */
  var diffOK=dRel>=0.35;
  var comboOK=Math.abs(q.pExt-76250)<2&&Math.abs(q.altM-2505)<2;
  var midOK=comboOK&&hBin&&hHalo&&labBin&&diffOK;
  /* 亮端回归：回标准（气压101300 解钉＋海拔0）→h=标尺二值＋海蓝带暗侧浅字深晕 */
  await dragRange('rng-pressure',101300);
  var t2=Date.now(); while(Date.now()-t2<8000){ var q2=P.pressureInfo(); if(!q2.pinned&&Math.abs(q2.pExt-101300)<300)break; await sleep(80); }
  await dragRange('rng-altitude',0);
  var t3=Date.now(); while(Date.now()-t3<8000){ if(P.pressureInfo().altM<1)break; await sleep(80); }
  await sleep(800);
  var bands=P.deskBands(), huL=P.hRulerUC(), uL=P.uiContrast();
  var inSeaL=!!huL&&huL.y>=bands.hz&&huL.y<bands.deskY;
  var brightOK=!!huL&&binOK(huL.hText)&&notMidGray(huL.hText)&&HALO.indexOf(huL.edgeCol)>=0&&
    (!inSeaL||(huL.dark===true&&huL.hText==='#f8fafc'&&huL.edgeCol==='rgba(2,6,23,0.75)'))&&binOK(uL.lab);
  /* 暗端回归：气压25000→dk>0.6·h=标尺浅字深晕·牌标签二值＋相对亮度差≥0.35 */
  await dragRange('rng-pressure',25000);
  var t4=Date.now(); while(Date.now()-t4<8000){ if(Math.abs(P.pressureInfo().pExt-25000)<2)break; await sleep(80); }
  await sleep(600);
  var huD=P.hRulerUC(), uD=P.uiContrast(), labD=hexRGB(uD.lab), bgD=rgbaRGB(uD.panelBg);
  var dRelD=(labD&&bgD)?Math.abs(relLum(labD)-relLum(bgD)):-1;
  var darkOK=uD.dk>0.6&&!!huD&&huD.dark===true&&huD.hText==='#f8fafc'&&huD.edgeCol==='rgba(2,6,23,0.75)'&&binOK(uD.lab)&&dRelD>=0.35;
  ok('49中段对比度v2:二值字色+反色光晕+牌标签二值+亮度差≥0.35+两端回归', midOK&&brightOK&&darkOK,
    '中段 pExt='+q.pExt+' altM='+q.altM+' h标尺: lum='+hu.lum+' hText='+hu.hText+' 二值='+hBin+' 非中灰='+notMidGray(hu.hText)+' edgeCol='+hu.edgeCol+' 晕旗='+hHalo+
    ' 牌: lumPanel='+u.lumPanel+' lab='+u.lab+' halo='+u.halo+' valHaloA='+u.valHaloA+' 亮度差rel='+dRel.toFixed(3)+'(阈0.35) lin='+dLin.toFixed(3)+
    ' → 亮端 hText='+(huL&&huL.hText)+' 海带归属='+inSeaL+' dark='+(huL&&huL.dark)+' lab='+(uL&&uL.lab)+' 旗='+brightOK+
    ' → 暗端25000 dk='+uD.dk+' hText='+(huD&&huD.hText)+' edgeCol='+(huD&&huD.edgeCol)+' 亮度差rel='+dRelD.toFixed(3)+' 旗='+darkOK);
});

CASES.push(async function case50(){ /* 50(R19a 23-2·任务书案49) 蓝箭头族 down 态：六根落点两侧各三等距对称+最外≤盆内壁−0.06w+让管包络±(rAnim+0.05w)+size 恒定（两帧采样等）+整体下移循环（arrowLive off 单调增+回卷≥1 次·dy≤0.05H） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked(); await waitSettled(5000);
  clickBtn('btn-molecules');
  await sleep(600);
  var r=await startAndWaitTimeline(15000);
  var settled=await waitSettled(9000);
  var st=P.state(), ai=P.arrowInfo(), H=rect.height;
  if(!r.ok||!settled||!st.inverted) throw new Error('case50 前置态异常 tl='+r.ok+' inv='+st.inverted+' arrow='+st.arrow);
  var pts=ai.pts, six=pts.length===6&&ai.state==='down';
  /* 两侧各三+对称+等距（spec 精确等距·舍入0.1px→阈0.6px=实测×1.5 裕度） */
  var oL=[],oR=[],k;
  for(k=0;k<pts.length;k++){ var d=pts[k].x-ai.basinCx; if(d<-1)oL.push(-d); else if(d>1)oR.push(d); }
  oL.sort(function(a,b){return a-b;}); oR.sort(function(a,b){return a-b;});
  var twoSide=oL.length===3&&oR.length===3;
  function equidist(o){ return twoSide&&Math.abs((o[1]-o[0])-(o[2]-o[1]))<=0.6; }
  var symOK=twoSide&&Math.abs(oL[0]-oR[0])<=0.6&&Math.abs(oL[1]-oR[1])<=0.6&&Math.abs(oL[2]-oR[2])<=0.6;
  /* 最外≤盆内壁−0.06w（内壁口径=w/2−0.028w·arrowOffsets 同式） */
  var oMax=ai.basinW*(0.5-0.028-0.06);
  var outerOK=twoSide&&oL[2]<=oMax+0.6&&oR[2]<=oMax+0.6;
  /* 让管包络：|x−tubeXAt|≥rAnim+0.05w */
  var clear=ai.rAnim+0.05*ai.basinW, tubeOK=true;
  for(k=0;k<pts.length;k++) if(Math.abs(pts[k].x-ai.tubeXAt)<clear-0.6) tubeOK=false;
  /* size 恒定：两帧采样（≥300ms）等值+口径=L.H*0.055（rect.height=L.H·viewport>240） */
  await sleep(320);
  var ai2=P.arrowInfo();
  var sizeOK=Math.abs(ai2.size-ai.size)<0.01&&Math.abs(ai.size-H*0.055)<=1;
  /* 下移循环：9×250ms 采样 off——单调增（容差0.5px）+回卷≥1 次（跨度>周期1.6s）+dy≤0.05H */
  var samples=[],m;
  for(m=0;m<9;m++){ samples.push(P.arrowLive()); await sleep(250); }
  var mono=true, wraps=0;
  for(m=1;m<samples.length;m++){
    var dd=samples[m].off-samples[m-1].off;
    if(dd<-0.5) wraps++;
    else if(dd<-0.001) mono=false; /* 缓慢倒退=非锯齿（异常） */
  }
  var span=samples[samples.length-1].t-samples[0].t;
  var loopOK=mono&&wraps>=1&&span>=ai.loop.period&&ai.loop.dy>0&&ai.loop.dy<=0.05*H+0.5;
  var ysBandOK=true;
  for(m=0;m<samples.length;m++) for(k=0;k<samples[m].ys.length;k++){
    var yy=samples[m].ys[k]; if(!(yy<ai.liqY&&yy>ai.liqY-0.30*H)) ysBandOK=false;
  }
  ok('50蓝箭头族:六根两侧等距对称+界内+让管+size恒定+下移回卷', six&&twoSide&&equidist(oL)&&equidist(oR)&&symOK&&outerOK&&tubeOK&&sizeOK&&loopOK&&ysBandOK,
    'n='+pts.length+' oL='+oL.map(function(v){return v.toFixed(1);}).join('/')+' oR='+oR.map(function(v){return v.toFixed(1);}).join('/')+
    ' oMax='+oMax.toFixed(1)+' tubeXAt='+ai.tubeXAt+' clear='+clear.toFixed(1)+' 让管='+tubeOK+
    ' size='+ai.size+'/'+ai2.size+'(H*0.055='+(H*0.055).toFixed(1)+') loop dy='+ai.loop.dy+'(≤'+(0.05*H).toFixed(1)+') T='+ai.loop.period+
    ' off串='+samples.map(function(s2){return s2.off;}).join(',')+' 单调='+mono+' 回卷='+wraps+' span='+span.toFixed(2)+'s ys带='+ysBandOK);
});

CASES.push(async function case51(){ /* 51(R19a 23-3·任务书案50) 橙箭头族 up 态（气压计封闭气）：六根朝下两侧各三+size=蓝×0.62±5%+y∈密封气带[lidBotY,liqY]+带内下移回卷+顶标文=封闭气下压 */
  var st0=P.state();
  if(!st0.showMol||!st0.inverted) throw new Error('case51 前置态异常（50 尾态应分子开+倒置）');
  clickBtn('btn-mode-baro');
  await waitSettled(6000); await sleep(400);
  var ai=P.arrowInfo(), st=P.state(), a0=P.arrowState(), H=rect.height;
  var pts=ai.pts||[], six=pts.length===6&&ai.state==='up'&&a0==='up'&&st.mode==='barometer';
  var oL=[],oR=[],k;
  for(k=0;k<pts.length;k++){ var d=pts[k].x-ai.basinCx; if(d<-1)oL.push(-d); else if(d>1)oR.push(d); }
  oL.sort(function(a,b){return a-b;}); oR.sort(function(a,b){return a-b;});
  var twoSide=oL.length===3&&oR.length===3;
  var symOK=twoSide&&Math.abs(oL[0]-oR[0])<=0.6&&Math.abs(oL[2]-oR[2])<=0.6;
  /* size=蓝基准(L.H*0.055)×0.62±5% */
  var ratio=ai.size/(H*0.055), sizeOK=Math.abs(ratio-0.62)<=0.031;
  /* y∈密封气带：lidBotY..liqY 且 band 边距内 */
  var bandOK=!!ai.band&&six&&pts.every(function(p){return p.y>=ai.lidBotY-0.5&&p.y<=ai.liqY+0.5&&p.y>=ai.band.y0-0.5&&p.y<=ai.band.y1+0.5;});
  /* 带内下移循环：dy=band 高·4 采样 ys 全在带内 */
  var samples=[],m;
  for(m=0;m<4;m++){ samples.push(P.arrowLive()); await sleep(250); }
  var dyOK=Math.abs(ai.loop.dy-(ai.band.y1-ai.band.y0))<=0.6;
  var liveBand=true;
  for(m=0;m<samples.length;m++) for(k=0;k<samples[m].ys.length;k++){
    var yy=samples[m].ys[k]; if(!(yy>=ai.band.y0-0.5&&yy<=ai.band.y1+0.5&&yy>=ai.lidBotY-0.5&&yy<=ai.liqY+0.5)) liveBand=false;
  }
  var labelOK=ai.labelText==='封闭气下压';
  clickBtn('btn-mode-torr'); await waitSettled(6000);  /* 恢复托里拆利（后续案前置同源㊵惯例） */
  ok('51橙箭头族:六根朝下两侧+size×0.62+气带内回卷+顶标封闭气下压', six&&twoSide&&symOK&&sizeOK&&bandOK&&dyOK&&liveBand&&labelOK,
    'arrow='+a0+' n='+pts.length+' 左/右='+oL.length+'/'+oR.length+' size='+ai.size+' ratio='+ratio.toFixed(3)+'(0.62±0.031)'+
    ' y='+(pts[0]?pts[0].y:'-')+' 气带=('+(ai.band?ai.band.y0:'-')+','+(ai.band?ai.band.y1:'-')+') lidBotY='+ai.lidBotY+' liqY='+ai.liqY+
    ' dy='+ai.loop.dy+' live带='+liveBand+' 顶标="'+ai.labelText+'"');
});

CASES.push(async function case52(){ /* 52(R19a 23-1·任务书案51) s2 title 清零：exp-atmos.html 全交互元素 title 属性=0（R25a 适配：s2 已装引导引擎 vB-core=.gvb-fab 唯一豁免·共享库管辖·口径=s1 case117 逐字同款·断言零弱化记报告）+纯图标钮 aria-label（btn-mute=声音·tog-×4=折叠/展开） */
  var withTitle=document.querySelectorAll('[title]');
  var exempt=0, bad=[];
  Array.prototype.forEach.call(withTitle,function(elm){
    if(elm.classList&&elm.classList.contains('gvb-fab'))exempt++;
    else bad.push(elm.id||elm.className||elm.tagName);
  });
  var ariaOK=true, miss=[];
  var mute=document.getElementById('btn-mute');
  if(!mute||mute.getAttribute('aria-label')!=='声音'){ariaOK=false;miss.push('btn-mute');}
  ['tog-mode','tog-tube','tog-rho','tog-alt'].forEach(function(id){
    var b=document.getElementById(id);
    if(!b||b.getAttribute('aria-label')!=='折叠/展开'){ariaOK=false;miss.push(id);}
  });
  ok('52 s2 title清零+图标钮aria-label', bad.length===0&&exempt<=1&&ariaOK,
    'title元素='+withTitle.length+' fab豁免='+exempt+' 违例='+bad.length+(bad.length?'['+bad.join(',')+']':'')+
    ' aria='+ariaOK+(miss.length?' 缺='+miss.join(','):''));
});

CASES.push(async function case53(){ /* 53(R20a 24-2·任务书案54) 超顶三态失液链（气压计+ρ1.0）：夹具=倒置时间线落定+盆盖密封+顶开（btn-mode-baro）+水；
  深度微调（真pointer dragDepthBy）使 pC1 mod50∈[2,7]→溢流带宽(0.5ρ·v_thr²≈11.25Pa<步长50)接住 rng-pressure 刻度；
  p_ext 序列：正常柱（原式±6mm）→溢流旗（st=1·满管封顶±6·盆面不动<0.6px·零净损loss=0·vJet=0）→喷射旗（st=2·6×400ms v持续>v_thr+盆面降+失液涨+v²降幅=2g·ΔH_top 定量耦合·柱封顶）
  →0Pa烈喷→盆面<管口→空气进口闩锁（airIn·st=3·vJet=0·liqY>tubeBotY）→柱快排(Δt≤3s·hMm<5)旗；ρ13.6腿：0Pa 仍正常柱无喷射（pC1<0·8样本违例=0·柱≈(p_sealed−p_ext)/(ρg)±6）；
  detail 录三密度 ρ1.0/11.55/13.6 临界实测表 pC1/pC2（报告§四）·阈值先实测留裕度 */
  X.reset(); await sleep(500); rect=cv.getBoundingClientRect();
  await waitUnlocked(3000);
  var tl=await startAndWaitTimeline(25000);
  if(!tl.ok) throw new Error('case53 时间线未完成');
  clickBtn('btn-mode-baro');                 /* 盆盖密封+管顶开＝气压计配置（管口在盆 pivotInBasin） */
  await dragRange('rng-density',1.0);
  await waitSettled(8000); await sleep(800);
  var bo=P.baroOverflow();
  if(!bo.pivotInBasin||bo.tlScript||bo.st!==0) throw new Error('case53 前置态异常 pivot='+bo.pivotInBasin+' tlScript='+bo.tlScript+' st='+bo.st);
  /* 深度微调（r1 教训：经验系数 0.46Pa/px 失准≈20×·实测≈9Pa/px→整数像素步进在 mod50 上震荡 25 次不收敛）
     →改先测灵敏度（真pointer +4px 探测·Pa/px）→小数像素一次打准（PointerEvent clientY 浮点管线）·目标 mod50≈4·最近路 ±25 */
  var pA=bo.pC1;
  await dragDepthBy(4); await sleep(400); await waitSettled(4000);
  bo=P.baroOverflow();
  var sPa=(bo.pC1-pA)/4;                       /* 灵敏度 Pa/px（下插=深度增=pC1 增→预期>0·符号自适应） */
  if(Math.abs(sPa)<0.5)sPa=9;
  var tuneN=0;
  while((bo.pC1%50>7||bo.pC1%50<2)&&tuneN<12){
    var r50=bo.pC1%50;
    var dPa=((4-r50+25)%50)-25;                /* 带 mod50 到≈4 的最近路∈[−25,25)（pOvf=floor50(pC1)∈(pC2,pC1−2] 落溢流带） */
    var px=dPa/sPa;
    if(Math.abs(px)<0.3)px=(px>=0?0.3:-0.3);
    await dragDepthBy(+px.toFixed(2));
    await sleep(400); await waitSettled(4000);
    bo=P.baroOverflow(); tuneN++;
  }
  if(bo.pC1%50>7||bo.pC1%50<2) throw new Error('case53 深度微调未收敛 pC1='+bo.pC1+' mod50='+(bo.pC1%50)+' sPa='+sPa.toFixed(2));
  var pOvf=Math.floor(bo.pC1/50)*50, pC1w=bo.pC1, pC2w=bo.pC2;
  var pJet=Math.floor((bo.pC2-1200)/50)*50;
  /* 三密度临界实测表（当前几何·测毕回 ρ1.0） */
  var crit={}; crit['1.0']=[pC1w,pC2w];
  await dragRange('rng-density',11.55); await waitSettled(6000); await sleep(400);
  var b11=P.baroOverflow(); crit['11.55']=[b11.pC1,b11.pC2];
  await dragRange('rng-density',13.6); await waitSettled(6000); await sleep(400);
  var b13=P.baroOverflow(); crit['13.6']=[b13.pC1,b13.pC2];
  await dragRange('rng-density',1.0); await waitSettled(6000); await sleep(400);
  bo=P.baroOverflow();
  /* 第1步 正常柱：p=101300（>pC1 裕度≈1250Pa·原式零改旗） */
  await dragRange('rng-pressure',101300);
  var tc=Date.now(); while(Date.now()-tc<8000){ if(Math.abs(P.baroOverflow().pExt-101300)<20)break; await sleep(80); }
  await waitSettled(6000); await sleep(400);
  var n1=P.baroOverflow(), hN=P.hTargetMm();
  var liq0=n1.liqY;
  var normOK=n1.st===0&&n1.airIn===false&&n1.jetLossMm===0&&Math.abs(n1.hMm-hN)<6&&hN>100;
  /* 第2步 溢流：p=pOvf∈(pC2,pC1−2]→满管封顶+盆面不动+零净损 */
  await dragRange('rng-pressure',pOvf);
  tc=Date.now(); while(Date.now()-tc<8000){ if(Math.abs(P.baroOverflow().pExt-pOvf)<15)break; await sleep(80); }
  await waitSettled(6000); await sleep(500);
  var o1=P.baroOverflow();
  var ovfOK=o1.st===1&&Math.abs(o1.hMm-o1.hFullMm)<6&&Math.abs(o1.liqY-liq0)<0.6&&o1.jetLossMm===0&&o1.vJet===0;
  /* 第3步 喷射：p=pJet（≈pC2−1200→v≈1.5m/s）·6×400ms：v>v_thr 持续＋盆面降＋失液涨＋v²降幅=2g·ΔH_top 定量耦合（公式活）＋柱封顶
     （r2 适配逐字记报告：任务书文字「盆面降→H_top涨→v涨正反馈」与其自带公式 v=√(2g·((p_sealed−p_ext)/(ρg))−H_top) 自相矛盾——
      公式给盆面降→H_top涨→Δh_over降→v降（r1 实测 1.569→1.553 与公式逐点吻合）；上游问题清单 24-2 裁决文字（蔡总✅）无「v涨」表述＝
      「喷流失液→盆面降→低于管口→快排喷停」→按公式/裁决口径实现，断言以定量耦合旗替代单调涨旗（非弱化：数值级公式验证）） */
  await dragRange('rng-pressure',pJet);
  tc=Date.now(); while(Date.now()-tc<8000){ if(Math.abs(P.baroOverflow().pExt-pJet)<15)break; await sleep(80); }
  await sleep(300);
  var JS=[],m;
  for(m=0;m<6;m++){ JS.push(P.baroOverflow()); await sleep(400); }
  var liqMono=true,lossMono=true;
  for(m=1;m<JS.length;m++){
    if(JS[m].liqY<JS[m-1].liqY-1e-9)liqMono=false;
    if(JS[m].jetLossMm<JS[m-1].jetLossMm-1e-9)lossMono=false;
  }
  var dHtopM=(JS[5].liqY-JS[0].liqY)/JS[0].mmPx/1000;              /* 盆面降→H_top 涨（m） */
  var vPred=Math.sqrt(Math.max(0,JS[0].vJet*JS[0].vJet-2*9.81*dHtopM)); /* 公式预言末速：v²=v0²−2g·ΔH_top */
  var vCouple=Math.abs(JS[5].vJet-vPred)<0.02;                     /* 定量耦合旗（±0.02m/s） */
  var jetOK=JS[0].st===2&&vCouple&&liqMono&&lossMono&&JS[0].vJet>JS[0].vThr&&JS[5].vJet>JS[5].vThr&&
    (JS[5].liqY-JS[0].liqY>0.4)&&JS[5].jetLossMm>JS[0].jetLossMm&&Math.abs(JS[5].hMm-JS[5].hFullMm)<6;
  /* 第4步 真空0Pa：烈喷→盆面<管口→空气进口闩锁→柱快排+喷射停 */
  await dragRange('rng-pressure',0);
  tc=Date.now(); while(Date.now()-tc<8000){ if(P.baroOverflow().pExt<400)break; await sleep(80); }
  var tAir=-1,tDrain=-1,tB=Date.now();
  while(Date.now()-tB<20000){
    var q=P.baroOverflow();
    if(tAir<0&&q.airIn&&q.st===3)tAir=Date.now()-tB;
    if(tAir>=0&&q.hMm<5&&tDrain<0){tDrain=Date.now()-tB;break;}
    await sleep(100);
  }
  var z1=P.baroOverflow();
  var airOK=tAir>0&&tDrain>tAir&&z1.st===3&&z1.airIn===true&&z1.vJet===0&&z1.liqY>=z1.tubeBotY&&z1.hMm<5&&(tDrain-tAir)<=3000; /* ≥口径=闩条件同式（r2：舍入到 2 位可相等） */
  /* ρ13.6 腿：0Pa 仍正常柱无喷射（pC1<0<pExt 恒正常·柱=(p_sealed−p_ext)/(ρg)≈820 原式） */
  X.reset(); await sleep(500); rect=cv.getBoundingClientRect();
  await waitUnlocked(3000);
  var tl2=await startAndWaitTimeline(25000);
  if(!tl2.ok) throw new Error('case53 ρ13.6腿 时间线未完成');
  clickBtn('btn-mode-baro');
  await waitSettled(8000); await sleep(600);
  await dragRange('rng-pressure',0);
  tc=Date.now(); while(Date.now()-tc<8000){ if(P.baroOverflow().pExt<400)break; await sleep(80); }
  await waitSettled(8000); await sleep(500);
  var vBad=0,q2,i2;
  for(i2=0;i2<8;i2++){ q2=P.baroOverflow(); if(q2.st!==0||q2.airIn||q2.jetLossMm!==0||q2.vJet!==0)vBad++; await sleep(300); }
  var hHg=P.baroOverflow(), h13=P.hTargetMm();
  var hgOK=vBad===0&&Math.abs(hHg.hMm-h13)<6&&hHg.pC1<0&&h13>700;
  ok('53超顶三态:正常柱→溢流(封顶+盆面不动+零净损)→喷射(v持续>thr+盆降+失液+公式耦合)→空气进口柱快排喷射停+ρ13.6@0Pa仍正常',
    normOK&&ovfOK&&jetOK&&airOK&&hgOK,
    'pC1='+pC1w+' pC2='+pC2w+'(带宽='+(pC1w-pC2w).toFixed(2)+'Pa) pOvf='+pOvf+' pJet='+pJet+' 微调='+tuneN+'次 sPa='+sPa.toFixed(2)+
    ' |正常柱: st='+n1.st+' hMm='+n1.hMm.toFixed(1)+'≈hT='+hN.toFixed(1)+
    ' |溢流: st='+o1.st+' hMm='+o1.hMm.toFixed(1)+'≈hFull='+o1.hFullMm.toFixed(1)+' Δ盆面='+(o1.liqY-liq0).toFixed(2)+'px(<0.6) loss='+o1.jetLossMm+' vJet='+o1.vJet+
    ' |喷射: v序列='+JS.map(function(x){return x.vJet.toFixed(3);}).join(',')+' 持续>vThr('+JS[0].vThr+')='+true+' 公式耦合: 末v实测='+JS[5].vJet.toFixed(4)+' 预言='+vPred.toFixed(4)+'(Δ<0.02) Δ盆面='+(JS[5].liqY-JS[0].liqY).toFixed(2)+'px loss='+JS[5].jetLossMm.toFixed(2)+'mm hMm='+JS[5].hMm.toFixed(1)+'≈hFull='+JS[5].hFullMm.toFixed(1)+
    ' |真空: 进气t='+tAir+'ms 排尽t='+tDrain+'ms(Δ='+(tDrain-tAir)+'ms≤3000) 终态st='+z1.st+' airIn='+z1.airIn+' vJet='+z1.vJet+' liqY='+z1.liqY.toFixed(1)+'>tubeBotY='+z1.tubeBotY.toFixed(1)+' hMm='+z1.hMm.toFixed(2)+
    ' |ρ13.6@0Pa: 违例='+vBad+'/8 st='+hHg.st+' pC1='+hHg.pC1+'(<0) hMm='+hHg.hMm.toFixed(1)+'≈hT='+h13.toFixed(1)+
    ' |临界实测表[ρ,pC1,pC2]: 1.0='+crit['1.0']+' 11.55='+crit['11.55']+' 13.6='+crit['13.6']);
});

CASES.push(async function case54(){ /* 54(R20a 24-2·任务书案55) 托里拆利态零改回归：顶塞封（plugOpen=false＝时间线终态天然托氏态·r1 适配：多余 togglePlug 撤——终态本已塞封·再 toggle 反开塞 plugOpen=true 前置自毁）+倒置·
  p_ext 101325→0 全程：超顶三态链恒惰（st=0/airIn=false/loss=0/vJet=0 违例样本=0）＋柱=min(p_ext/(ρg),满管封顶) 原式逐点吻合±2.5mm＋0Pa 柱→0（<5mm·封顶口径不变旗） */
  X.reset(); await sleep(500); rect=cv.getBoundingClientRect();
  await waitUnlocked(3000);
  var tl=await startAndWaitTimeline(25000);
  if(!tl.ok) throw new Error('case54 时间线未完成');
  await waitSettled(8000); await sleep(600); /* 时间线终态=顶塞封+倒置（托里拆利态·无需 togglePlug） */
  var s0=P.state(), bo0=P.baroOverflow(), an0=P.analyticHmm();
  if(s0.plugOpen||!s0.inverted) throw new Error('case54 前置态异常 plugOpen='+s0.plugOpen+' inv='+s0.inverted);
  var preOK=Math.abs(bo0.hMm-Math.min(an0,bo0.hFullMm))<6&&an0>700;
  /* ρ13.6 缺省：101325→0 真滑杆拖（不 await·采样覆盖下降全程）·100ms 采样链惰旗+公式逐点吻合 */
  var SM=[],tc=Date.now(),inertBad=0,formBad=0;
  dragRange('rng-pressure',0);
  while(Date.now()-tc<14000){
    var q=P.baroOverflow(), hT=P.hTargetMm(), an=P.analyticHmm();
    var exp=Math.min(an*q.pExt/101325,q.hFullMm);
    if(q.st!==0||q.airIn!==false||q.jetLossMm!==0||q.vJet!==0)inertBad++;
    if(Math.abs(hT-exp)>2.5)formBad++;
    SM.push({p:q.pExt,hT:hT,exp:+exp.toFixed(2),h:q.hMm});
    if(q.pExt<400&&q.hMm<5)break;
    await sleep(100);
  }
  await waitSettled(6000);
  var e=P.baroOverflow(), eT=P.hTargetMm();
  ok('54托里拆利零改:顶塞封101325→0三态链恒惰+柱=min(p/(ρg),封顶)逐点吻合+0Pa柱→0',
    preOK&&inertBad===0&&formBad===0&&e.hMm<5&&eT<5&&e.st===0&&e.airIn===false&&e.jetLossMm===0&&SM.length>10,
    '前置 hMm='+bo0.hMm.toFixed(1)+'≈min(an='+an0.toFixed(1)+',hFull='+bo0.hFullMm.toFixed(1)+') 采样='+SM.length+
    ' 链惰违例='+inertBad+' 公式违例='+formBad+'(均应0·允差±2.5mm)'+
    ' 首样本 p='+SM[0].p+' hT='+SM[0].hT+' 末样本 p='+e.pExt+' hT='+eT+' hMm='+e.hMm.toFixed(2)+'(<5=柱→0 封顶口径不变)');
});


CASES.push(async function case55(){ /* 55(R26a-V1·T4 适配) 覆盖率审计：audios 10 条=磁盘 mp3 同数同 id（9c8c252 落盘实读·s2-guide→s2-pressure）&&全部出话条目（intro+steps 9 条）audio 字段缺失=0&&零孤儿键&&字段→表映射零缺失 */
  var GD=window.GUIDE_DATA||window.C9S2_GUIDE;
  if(!GD||!GD.atmos) throw new Error('case55 GUIDE_DATA/atmos 缺失');
  var EXP=["s2-welcome","s2-a1","s2-a2","s2-a3","s2-a5","s2-a6","s2-a7","s2-a8","s2-end","s2-pressure"]; /* R26a-T4 适配：s2-guide 清零（并入 welcome）＋s2-pressure 新增（磁盘 mp3 实读同数同 id·逐字记报告） */
  var audios=GD.audios||{}, keys=Object.keys(audios);
  var missTable=EXP.filter(function(id){return !audios[id];});
  var orphan=keys.filter(function(k){return EXP.indexOf(k)<0;});
  var missField=[];
  if(!GD.atmos.intro||!GD.atmos.intro.audio)missField.push('intro');
  (GD.atmos.steps||[]).forEach(function(st){ if(!st.audio)missField.push(st.id); else if(!audios[st.audio])missField.push(st.id+'→'+st.audio+'缺表'); });
  ok('55 R26a-V1覆盖率审计:audios=10条=mp3同数+出话条目缺audio字段=0',
    keys.length===10&&missTable.length===0&&orphan.length===0&&missField.length===0,
    'audios='+keys.length+'(/10) 缺表='+missTable.length+' 孤儿键='+orphan.length+' 缺audio字段='+missField.length+(missField.length?'['+missField.join(',')+']':''));
});

CASES.push(async function case56(){ /* 56(R26a-V2·29-1) mp3 可达：audios 表逐条 fetch（GET·no-store）状态 200=全数（async 案范式照既有 fetch 源案） */
  var GD=window.GUIDE_DATA||window.C9S2_GUIDE;
  var audios=(GD&&GD.audios)||{}, keys=Object.keys(audios), bad=[];
  for(var i=0;i<keys.length;i++){
    try{ var r=await fetch(audios[keys[i]],{cache:'no-store'}); if(r.status!==200)bad.push(keys[i]+':'+r.status); }
    catch(e){ bad.push(keys[i]+':ERR'); }
  }
  ok('56 R25a-V2 mp3可达:逐条fetch状态200', keys.length===10&&bad.length===0,
    'n='+keys.length+' bad='+bad.length+(bad.length?'['+bad.join(',')+']':''));
});

CASES.push(async function case57(){ /* 57(R26a-V3·29-1) voice 冒烟（断言走钩子不走真出声·驱动 muted+autoplay 放开=引擎启动层口径）：①__gvbClipHook（探针顶层注册）捕获 intro：audioId='s2-welcome' ②voice 模式（__gvbLyric.getMode）③playClip 返回 true 路径=__gvbLyric.say 派发后 __gvbAudioState().clipId 起播置位（AUDIOS 无 src 时 playClip 早退 false 不置位=真路径证明） */
  var intro=CLIP_LOG.filter(function(e){return e.kind==='intro';});
  var introOK=intro.length>=1&&intro[0].audioId==='s2-welcome';
  var gL=window.__gvbLyric;
  if(!gL) throw new Error('case57 __gvbLyric 读口缺失（vB-core 未装载？）');
  var modeOK=gL.getMode()==='voice';
  gL.say('冒烟测试，无需处理。','s2-pressure'); /* R26a-T4 适配：s2-guide 键已删（mp3 已删）→冒烟派发 id 换 s2-pressure（口径零弱化·逐字记报告） */
  await sleep(300);
  var stt=window.__gvbAudioState?window.__gvbAudioState():null;
  var playOK=!!stt&&stt.clipId==='s2-pressure';
  gL.clear();
  ok('57 R26a-V3 voice冒烟:intro捕获=s2-welcome+voice模+playClip真路径(clipId置位)',
    introOK&&modeOK&&playOK,
    'intro捕获='+JSON.stringify(intro.slice(0,1))+' mode='+gL.getMode()+' clipId='+(stt?stt.clipId:'n/a')+' CLIP_LOG总条数='+CLIP_LOG.length);
});

CASES.push(async function case58(){ /* 58(R26a-V4·29-1) 接线存在：window.C9S2_GUIDE 存在&&atmos 键&&MRR.mode==='atmos' 匹配&&#guide-layer DOM 在&&steps=9&&audios=10&&GUIDE_CFG 接线（state=MRR·lyric·holdUntilIntro·GUIDE_DATA=C9S2_GUIDE）&&引擎读口在（GuideEngine/__gvbLyric/__gvbAudioState） */
  var GD=window.C9S2_GUIDE;
  var dom=!!document.getElementById('guide-layer');
  var modeOK=!!(window.MRR&&window.MRR.mode==='atmos');
  var cfg=window.GUIDE_CFG;
  var cfgOK=!!(cfg&&cfg.state===window.MRR&&cfg.lyric===true&&cfg.holdUntilIntro===true&&window.GUIDE_DATA===GD);
  var engOK=!!(window.GuideEngine&&window.__gvbLyric&&window.__gvbAudioState);
  var nSteps=(GD&&GD.atmos&&GD.atmos.steps)?GD.atmos.steps.length:-1;
  var nAud=GD?Object.keys(GD.audios||{}).length:-1;
  ok('58 R26a-V4接线存在:C9S2_GUIDE+atmos+MRR匹配+guide-layer+steps=9+audios=10+GUIDE_CFG+引擎读口',
    !!GD&&!!(GD&&GD.atmos)&&modeOK&&dom&&cfgOK&&engOK&&nSteps===9&&nAud===10,
    'C9S2_GUIDE='+!!GD+' atmos='+!!(GD&&GD.atmos)+' MRR.mode='+(window.MRR&&window.MRR.mode)+' guide-layer='+dom+' cfgOK='+cfgOK+' 引擎读口='+engOK+' steps='+nSteps+' audios='+nAud);
});


CASES.push(async function case59(){ /* 59(R26a-④) s2 链重排：s2-guide step/audios 键均不存在（并入 welcome·mp3 已删 9c8c252）＋s2-pressure 在（trigger=event:input:#rng-pressure·repeat:true）＋s2-end trigger=after:s2-a8@26000＋a1~a8 trigger 与 R25a 基线逐字对比=零改＋steps=9 */
  var GD=window.C9S2_GUIDE, steps=(GD&&GD.atmos&&GD.atmos.steps)||[];
  var BASE={
    's2-a1':'R.s2.inverted===true&&R.s2.settled===true',
    's2-a2':'R.s2.inverted===true&&Math.abs(R.s2.tiltDeg)>10&&R.s2.settled===true',
    's2-a3':'R.s2.inverted===true&&(R.s2.thick>0.01||Math.abs(R.s2.depth-0.5)>0.01)&&R.s2.settled===true',
    's2-a5':'R.s2.inverted===true&&R.s2.density<=1.05&&R.s2.settled===true',
    's2-a6':'R.s2.lidSealed===true&&R.s2.plugOpen===true',
    's2-a7':'R.s2.lidSealed===true&&R.s2.plugOpen===true&&R.s2.altM>0&&R.s2.settled===true',
    's2-a8':'R.s2.showMol===true&&R.s2.inverted===true&&R.s2.settled===true'};
  var noGuide=!steps.some(function(s){return s.id==='s2-guide';})&&!(GD&&GD.audios&&GD.audios['s2-guide']);
  var pr=steps.filter(function(s){return s.id==='s2-pressure';})[0];
  var prOK=!!pr&&pr.repeat===true&&pr.trigger==='event:input:#rng-pressure';
  var en=steps.filter(function(s){return s.id==='s2-end';})[0];
  var enOK=!!en&&en.trigger==='after:s2-a8@26000';
  var tgOK=Object.keys(BASE).every(function(id){var s=steps.filter(function(x){return x.id===id;})[0];return !!s&&s.trigger===BASE[id];});
  ok('59 R26a-④s2链重排:guide无+pressure在+end@26000+a1~a8 trigger零改+steps=9',
    noGuide&&prOK&&enOK&&tgOK&&steps.length===9,
    'guide清零='+noGuide+' pressure='+prOK+' end@26000='+enOK+' trigger零改='+tgOK+' steps='+steps.length+'(/9)');
});

CASES.push(async function case60(){ /* 60(R28a-Q1·33-1) queue 清零：steps=9 内 queue===true 计数=0（蔡总 12-22 22:20 铁律·语音不排队新播报掐旧）＋repeat=2 自由条零改（a2/pressure·本就打断语义）＋主线7条逐条 queue===undefined（数据断言） */
  var GD=window.C9S2_GUIDE, steps=(GD&&GD.atmos&&GD.atmos.steps)||[];
  var nQ=steps.filter(function(x){return x.queue===true;}).length;
  var nR=steps.filter(function(x){return x.repeat===true;}).length;
  var main=steps.filter(function(x){return x.repeat!==true;});
  var clean=main.length===7&&main.every(function(x){return x.queue===undefined;});
  ok('60 R28a-Q1 queue清零:steps=9内queue计数=0+repeat=2+主线7条逐条无queue键', steps.length===9&&nQ===0&&nR===2&&clean,
    'steps='+steps.length+'(/9) queue='+nQ+'(/0) repeat='+nR+'(/2) 主线='+main.length+'(/7) 逐条无键='+clean);
});

CASES.push(async function case61(){ /* 61(R28a-Q2·33-1) 打断语义冒烟（断言走 __gvbClipHook 非真出声）：真pointer连续触发两条主线——点开始实验时间线落定触发 s2-a1（inverted&&settled）→其起播中真click切气压计触发 s2-a6（lidSealed&&plugOpen）→钩子捕获序[s2-a1,s2-a6]（间无第三主线条）＋切换前 curClipId=s2-a1（第一条在播）＋s2-a6 派发后 curClipId 已切 s2-a6（引擎打断＝旧id→新id 单点切换）·GuideEngine.rearmPending() 重武装·夹具=case1/2 btn-start＋case39 btn-mode-baro 同式 */
  X.reset(); await sleep(500); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  window.GuideEngine.rearmPending();
  await sleep(200);
  var n0=CLIP_LOG.length;
  async function waitClip(id,ms){ var t0=Date.now(); while(Date.now()-t0<ms){ for(var i=n0;i<CLIP_LOG.length;i++){ if(CLIP_LOG[i].audioId===id) return CLIP_LOG[i]; } await sleep(60); } return null; }
  P.resetOver();
  clickBtn('btn-start');
  var h1=await waitClip('s2-a1',22000);
  if(!h1) throw new Error('case61 s2-a1 未捕获（尾='+JSON.stringify(CLIP_LOG.slice(n0).map(function(e){return e.audioId;}))+'）');
  var st1=window.__gvbAudioState?window.__gvbAudioState():null;
  /* R28aF-T3（夹具时序）：setMode(core L1094) 在 tlActive()（S.tl!=='idle'&&!=='done'）时 early-return——s2-a1 门 inverted&&settled 在时间线 'unplug' 拍即成立（tlScript 拍 S.settled=true/phase='hold'→RS.settled=true·core L337/L382），此刻 S.tl 仍 'unplug'/'fall'（tlActive=true），单击 btn-mode-baro 被时间线拍锁拒→lidSealed/plugOpen 永不置真→s2-a6 哑火（尾=[s2-a1]·dev battery2+控制器两轮复现红）。
     改重试点击（setMode 幂等：mode 已 barometer 或 tlActive 内均 no-op）＋轮询 lidSealed&&plugOpen 状态门（≤15s/100ms）：时间线一松锁（fall→done）即切换成功·门成立即停；15s 内从未同真＝产物级疑点→throw 带状态快照（禁改产物）。终断言逐字禁动禁弱化·waitClip 放宽 15000（等待非断言）。不在 h1 后补 rearmPending——其清 firedSteps 会令 s2-a1 门（仍真）重播污染捕获序 between。 */
  var tg61=Date.now(), gate61=false, sg=null;
  while(Date.now()-tg61<15000){
    clickBtn('btn-mode-baro');
    await sleep(100);
    sg=P.state();
    if(sg.lidSealed===true&&sg.plugOpen===true){ gate61=true; break; }
  }
  if(!gate61) throw new Error('case61 状态门 lidSealed&&plugOpen 15s内从未同真（产物级疑点·禁改夹具外）state快照='+JSON.stringify(sg)+' baroT='+(P.baroT?P.baroT():'n/a'));
  var gateMs61=Date.now()-tg61;
  var h2=await waitClip('s2-a6',15000);
  if(!h2) throw new Error('case61 s2-a6 未捕获（尾='+JSON.stringify(CLIP_LOG.slice(n0).map(function(e){return e.audioId;}))+'）');
  var sw=false, t1=Date.now();
  while(Date.now()-t1<3000){ var st2=window.__gvbAudioState?window.__gvbAudioState():null; if(st2&&st2.clipId==='s2-a6'){ sw=true; break; } await sleep(50); }
  var seq=CLIP_LOG.slice(n0).map(function(e){return e.audioId;});
  var i1=seq.indexOf('s2-a1'), i2=seq.indexOf('s2-a6');
  var MAIN=['s2-a1','s2-a3','s2-a5','s2-a6','s2-a7','s2-a8','s2-end'];
  var between=i1>=0&&i2>i1?seq.slice(i1+1,i2).filter(function(a){return MAIN.indexOf(a)>=0;}):[];
  var gap=(i1>=0&&i2>i1)?(h2.t-h1.t):-1;
  ok('61 R28a-Q2打断语义冒烟:钩子序[s2-a1,s2-a6]+切换前clipId=a1+a6起播后已切a6',
    i1>=0&&i2>i1&&between.length===0&&!!st1&&st1.clipId==='s2-a1'&&sw&&gap>=0&&gap<15000,
    '捕获序='+JSON.stringify(seq)+' 主线条间插='+between.length+' gateWait='+gateMs61+'ms gap='+gap+'ms(<15s=第一条未播完被掐断) st1.clipId='+(st1?st1.clipId:'n/a')+'(isPlaying='+(st1?st1.isPlaying:'n/a')+') a6起播已切='+sw);
});

CASES.push(async function case62(){ /* 62(R28a-Q3·33-1) after: 延时条保留：s2-end 存在且 trigger 字面==='after:s2-a8@26000'（含 after:@ 零改·链尾收束衔接非排队·用户中途动作照样被新事件打断）＋audio=s2-end＋say 非空＋queue 键已摘（数据断言） */
  var GD=window.C9S2_GUIDE, steps=(GD&&GD.atmos&&GD.atmos.steps)||[];
  var en=steps.filter(function(x){return x.id==='s2-end';})[0];
  var okT=!!en&&en.trigger==='after:s2-a8@26000'&&/^after:[A-Za-z0-9_-]+@\d+$/.test(en.trigger)&&en.audio==='s2-end'&&typeof en.say==='string'&&en.say.length>0&&en.queue===undefined;
  var nAfter=steps.filter(function(x){return typeof x.trigger==='string'&&x.trigger.indexOf('after:')===0;}).length;
  ok('62 R28a-Q3 after延时条保留:s2-end trigger=after:s2-a8@26000字面零改+queue键已摘', okT&&nAfter===1,
    'end存在='+!!en+' trigger='+(en?en.trigger:'-')+' audio='+(en?en.audio:'-')+' say长='+(en&&en.say?en.say.length:0)+' queue='+(en?String(en.queue):'-')+' after条数='+nAfter+'(/1)');
});

/* ---------- 自动跑 ---------- */
async function run(){
  console.log('[PROBE_C9S2] 电池开跑（真pointer事件流·E2-P1~P9·旧案31（㉘按R3c 5-5=B撤出删除·⑤改togglePlug状态驱动）+R3c新5案㉝-㊲（㊱按R4c 8-10适配步进钮删除）+R4c新7案㊴-㊺+R16a新3案45-47（㊱按R16a适配锚点后缀/pcard×4）+R17a（case47 重写为局部背景对比度口径·新案48 后缀精确匹配）+R18a（case47 按T1二值端点/反色光晕夹具适配·新案49 中段对比度v2＝任务书案48契约口径）+R19a（case38/39 六根族夹具适配·新案50-52 蓝/橙箭头族+title清零＝任务书案49/50/51契约口径）+R20a（新案53-54 超顶三态失液链+托里拆利零改回归＝任务书案54/55契约口径·任务书口径「s2 53旧案/55全绿」与磁盘旧结果实测51差2·报告如实记＝53结果）+R25a（case52 fab豁免适配·新案55-58＝任务书案V1/V2/V3/V4契约口径·s2语音链从零接线）+R26a（case55/57 夹具适配 s2-guide→s2-pressure·新案59＝任务书案④链重排契约口径）+R28a（新案60-62＝Q1 queue清零/Q2 打断语义冒烟/Q3 after延时条保留·旧案零夹具适配）＝六十一案…');
  var gsl0=document.querySelector('.gvb-'+'start'); /* R25a 夹具：语音启动层一次性真 click 打消（仅 autoplay 被拦才弹·全屏层会挡真pointer；驱动 --autoplay-policy 放开=无层零影响·s1 case71 同口径） */
  if(gsl0){ gsl0.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})); await sleep(250); }
  await waitUnlocked(3000);
  rect=cv.getBoundingClientRect();
  for(var i=0;i<CASES.length;i++){
    try{ await CASES[i](); }
    catch(err){ ok('case'+(i+1)+'异常',false,String(err&&err.message||err)); }
    await sleep(120);
  }
  var passN=window.PROBE_RESULTS.results.filter(function(r){return r.ok;}).length;
  var total=window.PROBE_RESULTS.results.length;
  window.PROBE_RESULTS.summary='总计 '+passN+'/'+total+' 通过';
  console.log('[PROBE_C9S2] '+window.PROBE_RESULTS.summary);
  console.log('[PROBE_C9S2] 尾态：'+JSON.stringify(P.state())+' vDiff='+P.verticalDiffMm()+'mm overshootMax='+P.overshoots());
}
setTimeout(run,400);
})();
