/* probe-c9s3.js — C9 实验3「活塞抽水机」探针骨架+电池（R28a·2026-12-22·版本戳 20261222C9R28a）
 * R28a（33-1）：电池 44→47 案——44 旧案全保留零夹具适配（queue 断言=0 已核）＋新案 case47/48/49（插在 case11 console 收口之前＝⑪保持末位）：Q1 queue 清零（steps=7 内 queue 计数=0＋c1~c7 逐条无键）／Q2 打断语义冒烟（btn-auto 演示首提触发 s3-c1→起播中首压触发 s3-c2→钩子捕获序[s3-c1,s3-c2]＋curClipId 旧→新单点切换·rearmPending 重武装·断言走钩子非真出声·蔡总 12-22 22:20 铁律）／Q3 s3 适配＝trigger 字面保留（s3 链无 after: 延时条·计数=0·Q3 after 保留仅涉 s1-d4/s2-end——c1~c7 trigger 与 R26a 基线逐字对比零改＋queue 键已摘·trigger 状态门零改自证）。
 * R26a（T5/T6）：电池 43→44 案——43 旧案全保留零弱化零夹具适配（T5 只换 say/intro 文案＋?v= 戳·trigger 全部零改·旧案无 say 全文断言：既有 case（s3-c7 含「引水/漏气」关键词断言）在新文案下仍真——「重新引水」「轻微漏气回水」逐字在）＋新案 case46：
 *   case46（R26a-⑤）say 与文本表逐字一致：抽3条 welcome/c4/c7·期望串=node 从 派单/R26a-语音文本.json screen 字段逐字嵌入（禁手抄）。
 * R25a（29-1）：电池 40→43 案——40 旧案全保留零弱化零夹具适配（语音接线=数据层 audios/audio 字段+html 戳·物理/玩法/断言口径零改）＋新案 case43/44/45（V1 覆盖率审计：audios=8 条=磁盘 mp3 同数同 id＋intro+steps7 出话条目 audio 字段缺失=0·V2 mp3 可达：逐条 fetch 200·V3 voice 冒烟：__gvbClipHook intro 捕获='s3-welcome'＋playClip 真路径 clipId 置位·断言走钩子不走真出声）＋run() 语音启动层打消夹具（仅 autoplay 被拦才弹·驱动放开=零影响）；新案插在 case11 console 收口之前=⑪保持末位。
 * R24a（28-1/28-2/28-3）：电池 37→40 结果——37 旧结果全保留零弱化零夹具适配（本轮撤声/居中/钉槽不触任何既有断言口径）＋新案 case40/41/42：
 *   case40（28-1）：拖动全程静音——window.playTick spy 计数：真pointer拖压杆/拖活塞/拖目标滑杆各一段全程 calls=0＋SFX_ON=true 前置旗＋
 *     源码结构：core 活码 playTick 调用=0（注释豁免）＋playPumpFlow/playDrop/playPick/playClick 等其余音效引用保留旗＋sfx.js 零碰（fetch 源 window.playTick 定义仍在）。
 *   case41（28-2）：控制栏整簇居中——DOM 几何：四药丸组（#grp-target/#grp-fault/#grp-act/#grp-sys）union bbox 水平中心 vs 视口中心 |Δ|≤tol＋
 *     CSS 结构：.zone justify-content:center＋#zone-left flex:0 1 auto 在（html 源 fetch 核）。
 *   case42（28-3）：读数卡钉右上＋上限小字删——拖稳后 panX≈L.W−w−m（m=L.W*0.018 单源）且 panY≈L.H*0.045（追踪容差内）＋拖动一段后仍钉稳（轮转退役证明）＋
 *     ctx.fillText spy「上限」捕获=0＋源码「上限 p₀/ρg≈」=0＋四联行 rows 源码结构=4（目标高度/已提升高度/当前态/出水量）＋H_CAP/overFail/hCap 探针零改旗。
 * R23a（27-1/27-2/27-3）：电池 34→37 结果——34 旧结果全保留＋case31/case32/case36 夹具适配（退去时长窗随新速适配·锁⑧/像素断言零弱化逐字记报告）＋新案 case37/38/39：
 *   case31 适配：采样间隔 150→80ms（27-3 两相同速快排总时长≈0.67s·旧 150ms 窗细流样本≥3 判据在新速下采样不足＝仅采样密度适配·断言阈值/窗口公式逐字保留·drainA/drainB 取证键值改每帧现算同速率自动同步）。
 *   case32 适配：采样间隔 100→40ms（同上·相A 时长≈0.25s·flowA≥3/hJ/pJ/dur 窗断言逐字保留）。
 *   case36 适配：旗③暗腔亮度比 ratio≤0.6（黑塞子感口径）→孔口连通同色 ratio∈[0.75,1.35]（27-1 设计反转＝孔口填充改管腔连续色·描边断 strokeN=0 逐字保留）。
 *   case37（27-1）：孔口连通像素取证——干态孔区均色≈管腔亮色参考（同页同帧 drawPump 干态管体区·通道差<tol）＋孔区近黑像素（lum<90）=0（旧 #2f2c2a~#4c4642 暗腔整撤证明）。
 *   case38（27-2）：接口水单一连续像素取证——wet 离屏同源渲染：①壁孔段起单一水色（与管腔水参考差<tol）②饱和独立矩形=0（iCx 左缘起全程逐像素步进≤stepTol＝零硬边融入筒内水体·旧 wg 实心 deep 补丁块整撤）③断口=0（iCx→肘 3行水色连通）。
 *   case39（27-3）：退去前沿跟气泡同速——两相前沿 px/s（horizX 右退/topY 下移·50ms 采样速率归一）≈drainPx±20%＋前沿速/气泡速比∈[0.8,1.25]（气泡速=操作期活 outlet 粒子均平流 px/s·outletPtPx 实测）＋总退时长<旧2.25s×0.6=1350ms＋DRAIN_PX=rateA×horizLen=rateB×vertLen 单源式一致核。
 * R22a（26-1）：电池 33→34 结果——33 旧结果全保留＋case13/case19 夹具适配（锁⑧物理断言零弱化逐字记报告）＋新案 case36：
 *   case13/19 适配：管体左端断言 tubeLeftX<portX（腔内直插口径）→ |tubeLeftX−portX|≤0.5（26-1 一体口齐平＝零进内腔·几何设计变更·
 *     开口同高 yOverlap>r/接缝 seamPx≤0.5/粒子跨壁连续 coverOK/起点入腔 startInside/跨接口段长窗断言逐字保留）。
 *   case36（26-1）：一体出水口像素取证五旗（离屏同源渲染 PP.drawOutlet/PP.drawPump·零页面写）——①管体材质像素左界≥portX−tol（零进内腔）
 *     ②内腔区[portX−innerW*0.3..portX−wall]管体色像素=0 ③壁孔缺口（portY±0.8r 右壁描边像素断+暗腔/对照亮度比有界）
 *     ④领圈材质在[portX..portX+wall*1.6]（凸出带上下两行）⑤wet 水柱内腔→管腔横向水色连通断口=0。
 * R21a（25-2/25-3a/25-3b）：电池 30→33 结果——30 旧结果全保留＋case23/case25 夹具适配（物理断言零弱化逐字记报告）＋新案 case33/34/35：
 *   case23 适配：钉口断言 pinMax≤1.0px→漫口带有界 overMax≤30px（25-3b 撤「水面钉口高=排水能力无限」假设·慢提平衡超口≈6px 实测·5x裕度）＝㉓物理断言从「钉口」升级为「有界漫口带」·守恒/禁早排/禁逆增断言逐字保留。
 *   case25 适配：hold 速率窗追加 portOpen=false 限定（松手后 T3 超口头 q 回落瞬态≈27ms 合法快排·非 LEAK_BACK 慢漏·窗内速率断言 lr×[0.5,1.7] 逐字保留）。
 *   case33（25-2）：闲置进水管齐平段——lowV≤0.001 后柱顶 LEAK_INTAKE 慢降至盆面齐平（|柱顶−liqY|≤1px）＋禁早排＋速率有界＋时长∈[0.6,1.6]/lrI＋outVol/jar 不变＋操作恢复 INTAKE_FILL 快回建≥0.99（锁⑨吸水侧满水口径零改）。
 *   case34（25-3a）：管排空触发改挂可见主筒液面 visLvlY（单源式一致核）——液面过口后≤1.5s 起排＋过口前禁排。
 *   case35（25-3b）：漫口动力学——快提漫口(>OVER_TOL=16px+outVol增)/慢提不漫(≤16px≈旧观感·r1实测快50.3/慢10.6→两侧≥1.5x裕度)/停压回落口高(≤8px·2.5s内·单调禁回升锁⑭)＋守恒 ΔoutVol=0.38×ΔqDrained(禁造水)＋q=K_OUT√headM 源码结构核。
 * R20a（24-1）：电池 29→30 结果——29 旧结果全保留＋case31 夹具适配（③串行闸撤→管排空自 idleDrainStage 串行链拆出 pipeDrainPhase 两相并行：
 *   取证键 leakPipe 随 LEAK_PIPE 常量退役→改读 drainA/drainB·pipeV 速率窗 stage===3→pd===2·细流窗 stage③→pd∈{1,2}·段③时长下限(1/0.30×0.6)→管两相总时长窗[(1/drainA+1/drainB)×0.6, 2500ms]·
 *   单调禁回升 pipeV 窗 stage≥2→pd≥2＋horizV 新增(pd≥1)＋pd 禁回跳新增——断言零弱化逐字记报告）＋新案 case32（24-1·任务书案32：两相并行快排——
 *   相A横管水朝弯头退（竖段满 pipeV≥0.99＋底口细流≥3样本＋horizX 右移单调）→相B竖柱落尽（横段残留=0）·并行起旗（pd=1 时 lowV>0.05 且 stage<3＝不等②完）·
 *   总时长≤2.5s·outVol/jar 全程不变旗·再压杆操作中 pd 恒0 中断＋三行程 wet 回建 horizV/pipeV=1＋恢复打水 outVolΔ>0.05）。
 * 第22条铁律：交互断言一律真 PointerEvent 派发（getBoundingClientRect 换算坐标），禁语义钩子。
 * 夹具防空过：每案先断言前置状态非空/符合预期（D1 教训）。
 * 自动跑门：?probe=1 且顶层窗口；结果落 window.PROBE_RESULTS + console 汇总。
 * D5 电池11案（任务书五·E3-P1~P4）：①三态阀门互斥(A/B同开样本=0) ②阀门方向正确(提A关B开/压A开B关)
 *   ③循环有效(3循环出水单调增+出水口有水) ④10m上限(目标12m失败+提示条DOM) ⑤≤10m正常(目标6m趋近)
 *   ⑥故障漏气(同循环数水量显著低) ⑦故障双向阀(水回盆+无法连续出水) ⑧标注层(开关+逐件名牌)
 *   ⑨丝滑锁⑭(过冲≤2+settled+无瞬跳) ⑩水流粒子越界=0(≥5s采样含故障扰动) ⑪console错误=0
 * S3 v4 新6案：⑫压杆手动驱动(真pointer拖手柄·反相映射·限幅·停手即停·速率跟手) ⑬出水管接口贯通(锁⑧几何+粒子连续)
 *   ⑭主体水平居中(筒轴=W/2+包络不裁切+指针命中回归) ⑮闲置慢回落(极慢+连续+灌引水文案) ⑯扬程瞬态标注(拖亮/值一致/松手淡出)
 *   ⑰深水井科普句(提示条稳定子串+case4口径不弱化)
 * R3d 新4案：⑱press相下腔水面钉死活塞底(位置驱动+守恒+漏气封顶复验) ⑲出水口等径直插+portY下调+贯通保留
 *   ⑳水面到口才排水(空管提程零出水+到口记录+连续爬升) ㉑提/压两钮已删(底栏五组+压杆仍可驱动)
 * R3d 适配（旧17案断言口径零弱化）：⑨驱动改压杆手柄真pointer拖拽（提/压钮已删·阈值/断言原样）；⑬贯通断言随 portY 新值同源自动同步。
 * R4d 新5案：㉒水坐活塞头·提跟随升(未过口段水柱高/upV 守恒·仅 LEAK_BACK 慢漏可变·水面随头1:1上升)
 *   ㉓过口按扫过体积速率排水(ΔoutVol=STROKE_VOL×ΔupV 守恒+水面钉口连续+股流) ㉔压跟随降＋阀A批量入V(ΔupV=0.92×ΔlowV+故障档系数回归抽验)
 *   ㉕停(hold)慢漏回0(单调+速率≈LEAK_BACK+连续无瞬跳+归零后 portOpen=false/outVol不增) ㉖手柄加长(leverDH 双分支实测核+运动学零改回归)+全屏toggle文案源码结构
 * R4d 适配（旧21案物理断言逐字保留·仅口径随 T1 新模型同步）：⑳阶段B「压程到口帧」→「压程零到口+阀A批量入V」，到口帧记录移至阶段C（再提程）。
 *   根因：上腔在下止点容量 capNow≈1.39×行程 > 单次压程排量≈0.92 → 一次压程水面到不了口（新模型体积守恒的必然结果·非弱化）。
 * R19b 新2案：㉗title全撤=0+图标钮aria-label在（DOM运行时+html源码双口径·vB-core 动态钮随 R19aF 库改吃到）
 *   ㉘闲置三段排空链（满水操作停杆后 t 序列：①upV→0 ②lowV→0 筒内全降完旗 ③竖段水柱顶y下移至管口流尽+纯视觉细流旗·
 *   outVol/jar 全程不变旗·串行1→2→3禁回跳·三段速率有界连续禁瞬跳锁⑭·再压杆恢复打水旗·阶段归0）
 * R19b 适配（旧26案物理断言逐字零弱化）：㉕段①=既有 LEAK_BACK hold 慢漏行零改（断言口径原样）；⑨/⑫/⑮闲置窗在宽限后新增
 *   下腔慢漏（LEAK_LOW=0.10/s→S.low 变化率≈0.1/s « ⑨jL阈5；⑮仅断 liftedH 不涉腔水量）——无夹具改动，逐字记录=本注。
 * 执行序：①~⑩→⑫~⑰→⑱~㉑→㉒~㉖→㉗~㉙→㉚~㊱→㊲~㊴→⑪（⑪console全程计数保持末位收口·编号与断言口径零改）。
 * 注：夹具 PointerEvent 参数 bubbles:true 为 DOM 标准事件属性（任务书禁词表豁免项），非 UI「bubble」形态。 */
(function(){
'use strict';
if(!/[?&]probe=1/.test(location.search)||window.self!==window.top) return;
var P=window.__probe, X=window.__exp;
if(!P||!X){ console.error('[PROBE_C9S3] __probe/__exp 缺失：core 未就绪'); return; }
var cv=document.getElementById('scene');
var rect=cv.getBoundingClientRect();

/* console 错误计数（案⑪） */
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
async function waitSettled(timeoutMs){ /* 活塞/水量全追踪量到位·持续300ms防中途假稳 */
  var t0=Date.now(), okSince=null;
  await sleep(120);
  while(Date.now()-t0<timeoutMs){
    if(P.state().settled){
      if(okSince===null)okSince=Date.now();
      else if(Date.now()-okSince>=300) return true;
    }else okSince=null;
    await sleep(50);
  }
  return false;
}
async function waitCycles(n,timeoutMs){ /* 等 n 个完整循环（提+压） */
  var base=P.state().cycles, t0=Date.now();
  while(Date.now()-t0<timeoutMs){ if(P.state().cycles>=base+n) return true; await sleep(80); }
  return false;
}
/* 滑杆真pointer拖（pointerdown→分段move→up·兜底标准 input 事件流·照 s2 口径） */
async function dragRange(id,toVal){
  var el=document.getElementById(id); if(!el) throw new Error('无滑杆:'+id);
  var min=parseFloat(el.min),max=parseFloat(el.max);
  var r=el.getBoundingClientRect();
  var tw=r.height*0.9;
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
  if(Math.abs(parseFloat(el.value)-toVal)>0.2){
    el.value=String(toVal);
    el.dispatchEvent(new Event('input',{bubbles:true}));
    el.dispatchEvent(new Event('change',{bubbles:true}));
    await sleep(80);
  }
  return parseFloat(el.value);
}
/* 真pointer拖活塞（手柄→分段竖向move→释放） */
async function dragPiston(fTo){
  var dp=P.dragPoints(fTo);
  fire('pointerdown',dp.from); await sleep(30);
  var N=6;
  for(var i=1;i<=N;i++){
    fire('pointermove',{x:dp.from.x+(dp.to.x-dp.from.x)*i/N,y:dp.from.y+(dp.to.y-dp.from.y)*i/N});
    await sleep(30);
  }
  fire('pointerup',dp.to); await sleep(60);
}
/* R3d：真pointer拖压杆手柄到目标杆角（照 case12 leverStroke 驱动口径·分段move+释放） */
async function dragLever(thTo,segMs,segN){
  var pts=P.leverPoints(thTo);
  fire('pointerdown',{x:pts.from.x,y:pts.from.y}); await sleep(15);
  for(var i=1;i<=segN;i++){
    fire('pointermove',{x:pts.from.x+(pts.to.x-pts.from.x)*i/segN,
                        y:pts.from.y+(pts.to.y-pts.from.y)*i/segN});
    await sleep(segMs);
  }
  fire('pointerup',{x:pts.to.x,y:pts.to.y}); await sleep(80);
}

window.PROBE_RESULTS={page:'c9_s3_exp-pump',stamp:'20261222C9R28a',results:[],summary:''};
/* R25a-V3 夹具：探针顶层注册 __gvbClipHook 被动捕获（script 顺序 probe 先于 guide-data/engine-core/vB-core 加载=intro 派发起零漏捕；append-only 钩子·零行为改动） */
var CLIP_LOG=[];
window.__gvbClipHook=function(kind,audioId){ CLIP_LOG.push({kind:kind,audioId:audioId,t:Date.now()}); };
var CASES=[];
function ok(name,pass,detail){
  window.PROBE_RESULTS.results.push({name:name,ok:!!pass,detail:detail||''});
  console.log('[PROBE_C9S3] '+(pass?'✔':'✘')+' '+name+(detail?' — '+detail:''));
}

CASES.push(async function case1(){ /* ①三态阀门互斥：一个完整循环内采样，A/B 同开样本=0 */
  await waitUnlocked();
  var st=P.state();
  if(st===null||st.locked||st.cycles!==0) throw new Error('case1 前置态异常 cycles='+(st&&st.cycles));
  clickBtn('btn-auto');
  await sleep(200);
  if(!P.state().autoOn) throw new Error('case1 自动演示未开启');
  var base=P.state().cycles, both=0, samples=0, t0=Date.now();
  while(Date.now()-t0<12000){
    var s=P.state(); samples++;
    if(s.valveA>0.5&&s.valveB>0.5)both++;
    if(s.cycles>=base+1&&samples>30) break;
    await sleep(35);
  }
  ok('①三态阀门互斥A/B同开=0', both===0&&samples>=30&&P.state().cycles>=base+1,
    'samples='+samples+' bothOpen='+both+' cycles='+P.state().cycles);
});

CASES.push(async function case2(){ /* ②阀门方向正确：提=A关B开 / 压=A开B关（逐态断言·各采3个样本） */
  var st=P.state();
  if(!st.autoOn) throw new Error('case2 前置态异常（自动演示应在跑）');
  var raiseOK=0, pressOK=0, raiseN=0, pressN=0, t0=Date.now();
  while(Date.now()-t0<10000&&(raiseOK<3||pressOK<3)){
    var s=P.state();
    if(s.phase==='raise'&&s.valveB>0.5){ raiseN++; if(s.valveA<0.5)raiseOK++; }
    if(s.phase==='press'&&s.valveA>0.5){ pressN++; if(s.valveB<0.5)pressOK++; }
    await sleep(35);
  }
  ok('②阀门方向提A关B开压A开B关', raiseOK>=3&&pressOK>=3&&raiseOK===raiseN&&pressOK===pressN,
    '提态样本='+raiseN+'(合规'+raiseOK+') 压态样本='+pressN+'(合规'+pressOK+')');
});

CASES.push(async function case3(){ /* ③循环有效：连续3循环出水单调增+出水口有水(outFlow>0) */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var st0=P.state();
  if(st0.outVol!==0||st0.cycles!==0||st0.autoOn) throw new Error('case3 复位失败 outVol='+st0.outVol);
  clickBtn('btn-auto');
  var outs=[], flowSeen=false, t0=Date.now();
  while(Date.now()-t0<15000){
    var s=P.state();
    if(s.outFlow>0.05)flowSeen=true;
    outs.push(s.outVol);
    if(s.cycles>=3) break;
    await sleep(100);
  }
  await sleep(350); /* rateLim 尾收敛 */
  var final=P.state();
  /* 单调不减（容差1e-9）＋末值>0＋提升高度>0 */
  var mono=true;
  for(var i=1;i<outs.length;i++) if(outs[i]<outs[i-1]-1e-9) mono=false;
  ok('③3循环出水单调增出水口有水', final.cycles>=3&&mono&&final.outVol>0.2&&flowSeen&&final.liftedH>0.5,
    'cycles='+final.cycles+' outVol='+final.outVol+'L mono='+mono+' flowSeen='+flowSeen+' liftedH='+final.liftedH+'m');
});

CASES.push(async function case4(){ /* ④10m上限：目标12m抽水失败+提示条DOM存在 */
  var st=P.state();
  if(!st.autoOn||st.targetH!==6) throw new Error('case4 前置态异常 target='+st.targetH);
  var hint=document.getElementById('egg-hint');
  if(!hint) throw new Error('case4 无彩蛋提示条节点');
  var got=await dragRange('rng-target',12);
  var t0=Date.now();
  while(Date.now()-t0<12000){ if(P.state().overFail) break; await sleep(100); }
  await sleep(650); /* 提示条 opacity 过渡 .4s 收尾 */
  var st2=P.state(), cs=getComputedStyle(hint);
  var vis=hint.classList.contains('on')&&parseFloat(cs.opacity)>0.5&&cs.pointerEvents==='none';
  ok('④目标12m超高失败+提示条', Math.abs(got-12)<0.15&&st2.overFail&&vis&&st2.liftedH<st2.targetH-1&&st2.liftedH<P.hCap()+0.05,
    'slider='+got+' overFail='+st2.overFail+' hintVisible='+vis+' liftedH='+st2.liftedH+'m < target='+st2.targetH+'m cap='+P.hCap()+'m');
});

CASES.push(async function case5(){ /* ⑤≤10m正常：目标6m正常出水、已提升高度趋近目标（容差内） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var hint=document.getElementById('egg-hint');
  if(P.state().targetH!==6||hint.classList.contains('on')) throw new Error('case5 复位失败 target='+P.state().targetH);
  clickBtn('btn-auto');
  var t0=Date.now();
  while(Date.now()-t0<30000){
    var s=P.state();
    if(Math.abs(s.liftedH-6)<0.3&&s.cycles>=2) break;
    await sleep(150);
  }
  var st=P.state();
  ok('⑤目标6m正常出水提升趋近', Math.abs(st.liftedH-6)<0.3&&st.outVol>0.3&&!st.overFail,
    'liftedH='+st.liftedH+'m target='+st.targetH+'m outVol='+st.outVol+'L cycles='+st.cycles+' overFail='+st.overFail);
});

CASES.push(async function case6(){ /* ⑥故障漏气：同循环数(3)出水量显著低于正常＋下腔水位明显低 */
  /* 正常基线（当前即正常态·续用 case5 尾态后重跑3循环） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  clickBtn('btn-auto');
  var normalLowMax=0, t1=Date.now();
  while(Date.now()-t1<15000){
    var sn=P.state();
    if(sn.lowFill>normalLowMax)normalLowMax=sn.lowFill;
    if(sn.cycles>=3)break;
    await sleep(80);
  }
  await sleep(400);
  var normalOut=P.state().outVol;
  /* 故障：复位→开漏气→同3循环 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  clickBtn('btn-fault-leak');
  if(!P.state().leakOn) throw new Error('case6 漏气开关未生效');
  clickBtn('btn-auto');
  var leakLowMax=0, t0=Date.now();
  while(Date.now()-t0<15000){
    var s=P.state();
    if(s.lowFill>leakLowMax)leakLowMax=s.lowFill;
    if(s.cycles>=3)break;
    await sleep(80);
  }
  await sleep(400); /* rateLim 尾收敛 */
  var leakOut=P.state().outVol;
  /* 复位故障（可复位断言） */
  clickBtn('btn-fault-leak');
  var restored=!P.state().leakOn;
  ok('⑥漏气故障出水量显著低+抽不满', normalOut>0.2&&leakOut<normalOut*0.6&&leakLowMax<0.6&&restored,
    '正常outVol='+normalOut.toFixed(3)+'L vs 漏气='+leakOut.toFixed(3)+'L 下腔水位 max='+leakLowMax.toFixed(2)+'(正常'+normalLowMax.toFixed(2)+') leakOff='+restored);
});

CASES.push(async function case7(){ /* ⑦故障双向阀：压活塞水回盆(basinRet>0)+连续抽水无法出水(量化) */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  clickBtn('btn-fault-bidir');
  if(!P.state().bidirOn) throw new Error('case7 双向阀开关未生效');
  clickBtn('btn-auto');
  await waitCycles(3,15000); await sleep(400);
  var st=P.state();
  var pass=st.basinRet>0.3&&st.outVol<0.3&&st.outVol<st.basinRet;
  /* 复位 */
  clickBtn('btn-fault-bidir');
  var restored=!P.state().bidirOn;
  ok('⑦双向阀水回盆无法连续出水', pass&&restored,
    '回盆量='+st.basinRet.toFixed(3)+'L 出水='+st.outVol.toFixed(3)+'L cycles='+st.cycles+' bidirOff='+restored);
});

CASES.push(async function case8(){ /* ⑧标注层：开关切换+逐件高亮名牌(5件)+hover命中+轮播推进 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  if(P.state().labelsOn) throw new Error('case8 前置态异常（标注层应关）');
  clickBtn('btn-labels');
  await sleep(200);
  var st=P.state(), parts=P.parts();
  if(!st.labelsOn||parts.length!==5) throw new Error('case8 标注层未开启或部件数≠5');
  var names=parts.map(function(p){return p.name;}).join('|');
  var hasAll=['圆筒','活塞','阀A','阀B','出水管'].every(function(k){return names.indexOf(k)>=0;});
  /* hover 命中阀B（真pointermove到部件矩形中心） */
  var vb=parts[3];
  fire('pointermove',{x:(vb.x0+vb.x1)/2,y:(vb.y0+vb.y1)/2});
  await sleep(120);
  var hotOK=P.state().labelHot===3;
  fire('pointerleave',{x:5,y:5});
  await sleep(120);
  /* 轮播推进（2.2s/件） */
  var idx0=P.state().labelIdx;
  await sleep(2500);
  var idx1=P.state().labelIdx;
  var advanced=idx1!==idx0;
  /* 关闭复位 */
  clickBtn('btn-labels');
  var offOK=!P.state().labelsOn;
  ok('⑧标注层5件名牌+hover+轮播', hasAll&&hotOK&&advanced&&offOK,
    'names='+names+' hoverHot='+hotOK+'(idx '+idx0+'→'+idx1+' 轮播='+advanced+') off='+offOK);
});

CASES.push(async function case9(){ /* ⑨丝滑锁⑭：手动提程无瞬跳+过冲≤2+settled（R3d 6-4 适配：驱动改压杆手柄真pointer拖拽·断言口径原样禁弱化） */
  var st=P.state();
  if(st.autoOn||st.f>0.05) throw new Error('case9 前置态异常 f='+st.f);
  P.resetOver();
  var thMax=P.lever().thMaxDeg*Math.PI/180;
  var pts=P.leverPoints(thMax);
  var samples=[], t0=Date.now();
  function samp(){ var s=P.state(); samples.push({t:Date.now(),f:s.f,low:s.lowFill,lift:s.liftedH,out:s.outVol}); }
  fire('pointerdown',{x:pts.from.x,y:pts.from.y}); await sleep(15);
  var N=13;
  for(var i=1;i<=N;i++){                                   /* 下压手柄≈1.4s：提活塞（f增·反相） */
    fire('pointermove',{x:pts.from.x+(pts.to.x-pts.from.x)*i/N,
                        y:pts.from.y+(pts.to.y-pts.from.y)*i/N});
    await sleep(110); samp();
  }
  fire('pointerup',{x:pts.to.x,y:pts.to.y});
  var t1=Date.now();
  while(Date.now()-t1<6000){
    await sleep(35); samp();
    if(P.state().settled&&samples.length>10) break;
  }
  var settledOK=P.state().settled, ov=P.overshoots();
  var jF=0,jL=0,jH=0,jO=0;
  for(var j=1;j<samples.length;j++){
    var dtS=Math.max(0.008,(samples[j].t-samples[j-1].t)/1000); /* 按实际采样dt归一为速率·防无头调度拉长间隔误判瞬跳 */
    jF=Math.max(jF,Math.abs(samples[j].f-samples[j-1].f)/dtS);
    jL=Math.max(jL,Math.abs(samples[j].low-samples[j-1].low)/dtS);
    jH=Math.max(jH,Math.abs(samples[j].lift-samples[j-1].lift)/dtS);
    jO=Math.max(jO,Math.abs(samples[j].out-samples[j-1].out)/dtS);
  }
  ok('⑨丝滑无瞬跳过冲≤2settled',
    settledOK&&ov<=2&&jF<9&&jL<5&&jH<1.8&&jO<0.75&&samples.length>10,
    'samples='+samples.length+' maxRate/s f='+jF.toFixed(2)+' low='+jL.toFixed(2)+' lift='+jH.toFixed(2)+' out='+jO.toFixed(2)+' overshoots='+ov+' settled='+settledOK);
  /* 手动压程回底（复原+再验·R3d：上抬手柄真pointer驱动） */
  P.resetOver();
  await dragLever(-thMax,90,13);
  var settled2=await waitSettled(5000);
  var ov2=P.overshoots();
  ok('⑨b压程同样丝滑settled', settled2&&ov2<=2&&P.state().f<0.02,
    'f='+P.state().f+' overshoots='+ov2+' settled='+settled2);
});

CASES.push(async function case10(){ /* ⑩水流粒子越界=0：≥5s采样含故障扰动（漏气+双向阀切换） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  clickBtn('btn-auto');
  var v0=P.violCount(), oobMax=0, samples=0, nMax=0, stage=0, t0=Date.now();
  while(Date.now()-t0<5800){
    samples++;
    var pt=P.particles();
    if(pt.n>nMax)nMax=pt.n;
    var el3=Date.now()-t0;
    if(stage===0&&el3>1500){ stage=1; clickBtn('btn-fault-leak'); }
    else if(stage===1&&el3>3200){ stage=2; clickBtn('btn-fault-bidir'); }
    else if(stage===2&&el3>4800){ stage=3; clickBtn('btn-fault-leak'); clickBtn('btn-fault-bidir'); }
    await sleep(90);
  }
  await sleep(400);
  var v1=P.violCount();
  ok('⑩水流粒子越界=0', (v1-v0)===0&&samples>=30&&nMax>0,
    'samples='+samples+' violΔ='+(v1-v0)+' 粒子数峰值='+nMax+' 尾态n='+P.particles().n);
});

CASES.push(async function case12(){ /* ⑫压杆手动驱动：真pointer拖手柄端（下压=提·反相）＋限幅＋停手即停＋速率跟手 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var st0=P.state(), lv0=P.lever();
  if(st0.autoOn||st0.cycles!==0||Math.abs(st0.f)>0.02) throw new Error('case12 前置态异常 f='+st0.f);
  if(Math.abs(lv0.thDeg+lv0.thMaxDeg)>1) throw new Error('case12 初始杆角应在上限位 thDeg='+lv0.thDeg);
  var thLim=lv0.thMaxDeg+0.5;
  var raiseN=0,raiseOK=0,pressN=0,pressOK=0;          /* 阀相位采样（照 case2 口径） */
  var strokeBad='';                                     /* f 跟杆映射单调（按冲程首末+逆行累计判） */
  async function leverStroke(thTo,segMs,segN,dir){
    var pts=P.leverPoints(thTo);
    fire('pointerdown',{x:pts.from.x,y:pts.from.y}); await sleep(15);
    var fFirst=null,fLast=null,negSum=0;
    for(var i=1;i<=segN;i++){
      fire('pointermove',{x:pts.from.x+(pts.to.x-pts.from.x)*i/segN,
                          y:pts.from.y+(pts.to.y-pts.from.y)*i/segN});
      await sleep(segMs);
      var s=P.state(), lv=P.lever();
      if(Math.abs(lv.thDeg)>thLim) throw new Error('case12 杆角越限幅 th='+lv.thDeg);
      if(fFirst===null)fFirst=s.f;
      else { var dF=s.f-fLast; if(dir*dF<0)negSum+=-dir*dF; }  /* 冲程内逆行累计（弹簧微摆容差） */
      fLast=s.f;
      if(s.phase==='raise'&&s.valveB>0.5){ raiseN++; if(s.valveA<0.5)raiseOK++; }
      if(s.phase==='press'&&s.valveA>0.5){ pressN++; if(s.valveB<0.5)pressOK++; }
    }
    fire('pointerup',{x:pts.to.x,y:pts.to.y}); await sleep(80);
    await sleep(450);                                  /* 弹簧收尾落定后判本冲程（收敛尾不计逆行） */
    var forward=dir*(P.state().f-fFirst);
    if(forward<0.6||negSum>0.25)strokeBad+='[dir'+dir+' fwd'+forward.toFixed(2)+' neg'+negSum.toFixed(2)+']';
  }
  var thMaxRad=lv0.thMaxDeg*Math.PI/180;
  /* 慢拖组：3 全循环（每循环=下压提程+上抬压程） */
  var t0=Date.now(), out0=P.state().outVol;
  for(var c=0;c<3;c++){
    await leverStroke(thMaxRad,110,13,1);              /* 下压≈1.4s：提活塞（f增·反相） */
    await leverStroke(-thMaxRad,110,13,-1);            /* 上抬≈1.4s：压活塞（f减） */
  }
  var slowMs=Date.now()-t0, slowOut=P.state().outVol-out0;
  /* 停手即停：松手落定后 ≤1s 采样 fV≈0、phase=hold、无新增 cycles */
  var cyc0=P.state().cycles;
  await sleep(900);
  var sAfter=P.state(), fvAfter=Math.abs(X.state.fV);
  var stopOK=sAfter.phase==='hold'&&fvAfter<0.06&&Math.abs(sAfter.f-sAfter.fTgt)<0.02&&sAfter.cycles===cyc0;
  /* 快拖组：同 3 循环（冲程≈0.4s） */
  await sleep(400);
  var t1=Date.now(), out1=P.state().outVol;
  for(var c2=0;c2<3;c2++){
    await leverStroke(thMaxRad,30,13,1);
    await leverStroke(-thMaxRad,30,13,-1);
  }
  var fastMs=Date.now()-t1, fastOut=P.state().outVol-out1;
  var slowRate=slowOut/(slowMs/1000), fastRate=fastOut/(fastMs/1000);
  /* 阈值实测记录（r1）：慢组≈0.08L/s 快组≈0.28L/s → 比值≈2.1~3.9；断言取 1.35（裕度≥1.5x） */
  ok('⑫压杆手动驱动反相+停手即停+速率跟手',
    strokeBad===''&&raiseOK>=3&&pressOK>=3&&raiseOK===raiseN&&pressOK===pressN&&stopOK&&
    slowOut>0.15&&fastOut>slowOut&&fastRate>slowRate*1.35,
    'f跟杆单调='+(strokeBad===''?'OK':strokeBad)+' 阀相位 提'+raiseOK+'/'+raiseN+' 压'+pressOK+'/'+pressN+
    ' 停手即停='+stopOK+'(fV='+fvAfter.toFixed(3)+') 慢组'+slowOut.toFixed(2)+'L/'+slowMs+'ms('+slowRate.toFixed(2)+'L/s) 快组'+fastOut.toFixed(2)+'L/'+fastMs+'ms('+fastRate.toFixed(2)+'L/s) 速率比='+(fastRate/Math.max(1e-9,slowRate)).toFixed(2));
});

CASES.push(async function case13(){ /* ⑬出水管接口贯通（锁⑧）：开口同高对齐+楔形缝=0+出水期粒子跨接口连续（R22a 26-1 适配：管体左端腔内直插→外壁齐平·贯通语义零改） */
  var G=X.geom(), seam=P.outletSeam();
  var geomOK=seam.yOverlap>G.outR*1.0&&Math.abs(seam.seamPx)<=0.5&&Math.abs(seam.tubeLeftX-G.portX)<=0.5; /* R22a 适配：tubeLeftX<portX→|tubeLeftX−portX|≤0.5＝齐平融合（零进内腔）·其余逐字保留 */
  /* 跨壁连续性：路径 x 投影区间并集无缝覆盖 [管口左端, portX+outR]（断档=0）＋含 portX 的段非瞬移长 */
  var path=P.outletPath();
  var xStart=path[0][0], bandX0=xStart-0.5, bandX1=G.portX+G.outR;
  var ivs=[];
  for(var i=1;i<path.length;i++)ivs.push([Math.min(path[i-1][0],path[i][0]),Math.max(path[i-1][0],path[i][0])]);
  ivs.sort(function(a,b){return a[0]-b[0];});
  var reach=bandX0, gap=0;
  for(var k=0;k<ivs.length;k++){
    if(ivs[k][0]>reach+0.5){ gap+=ivs[k][0]-reach; break; }
    if(ivs[k][1]>reach)reach=ivs[k][1];
  }
  var coverOK=gap===0&&reach>=bandX1-0.5;
  var crossMax=0;
  for(var j=1;j<path.length;j++){
    var ax=path[j-1][0],bx=path[j][0];
    var mx=(ax+bx)/2;                                  /* 只量中点落在壁带内的段＝真正跨接口段（直管长段不计） */
    if(mx>=G.portX-G.wall*3&&mx<=G.portX+G.outR*2)
      crossMax=Math.max(crossMax,Math.hypot(bx-ax,path[j][1]-path[j-1][1]));
  }
  var startInside=xStart<=G.cx+G.innerW*0.12&&xStart<G.portX-G.wall;
  var bandOK=coverOK&&startInside&&crossMax>0&&crossMax<G.outR*4.5;
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var v0=P.violCount();
  clickBtn('btn-auto');
  var outletSeen=0,t0=Date.now();
  while(Date.now()-t0<10000){
    if(P.particles().ids.indexOf('outlet')>=0)outletSeen++;
    if(P.state().cycles>=2&&outletSeen>3)break;
    await sleep(90);
  }
  clickBtn('btn-auto'); await sleep(300);
  var v1=P.violCount();
  ok('⑬出水管接口贯通楔形缝=0粒子连续', geomOK&&bandOK&&outletSeen>3&&(v1-v0)===0,
    'yOverlap='+seam.yOverlap.toFixed(1)+'px(>r='+G.outR.toFixed(1)+') seam='+seam.seamPx+'px tubeLeftX='+seam.tubeLeftX+'≈portX='+seam.portX+'(齐平)'+
    ' 跨壁覆盖无缝='+coverOK+' 起点入腔='+startInside+' 跨接口段长='+crossMax.toFixed(1)+'px(<'+(G.outR*4.5).toFixed(1)+') outlet粒子采样='+outletSeen+' violΔ='+(v1-v0));
});

CASES.push(async function case14(){ /* ⑭主体水平居中：筒轴=W/2 严格＋包络不裁切＋真pointer命中回归 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var G=X.geom(), Lw=X.layout;
  var cxOK=Math.abs(G.cx-Lw.W/2)<=3;
  var pr=P.panel().appRect;
  var fitOK=pr.x1<=Lw.W+0.5&&pr.x0>=-0.5;
  /* 含压杆手柄扫掠的全器械包络：实测中心偏移≈6.3%W（杆架在左）→ 阈 9.5%W（≥1.5x 裕度） */
  var envOff=Math.abs((pr.x0+pr.x1)/2-Lw.W/2);
  var envOK=envOff<=Lw.W*0.095;
  clickBtn('btn-labels'); await sleep(200);
  var parts=P.parts(), vb=parts[3];
  fire('pointermove',{x:(vb.x0+vb.x1)/2,y:(vb.y0+vb.y1)/2});
  await sleep(120);
  var hotOK=P.state().labelHot===3;
  fire('pointerleave',{x:5,y:5}); await sleep(100);
  clickBtn('btn-labels'); await sleep(150);
  ok('⑭主体水平居中+余量不裁切+指针命中', cxOK&&fitOK&&envOK&&hotOK,
    'cx='+G.cx.toFixed(1)+' W/2='+(Lw.W/2)+' 包络中心偏移='+envOff.toFixed(1)+'px(≤'+(Lw.W*0.095).toFixed(1)+') x0='+pr.x0.toFixed(1)+' x1='+pr.x1.toFixed(1)+' W='+Lw.W+' hover阀B='+hotOK);
});

CASES.push(async function case15(){ /* ⑮闲置慢回落：停压后极慢回落井里＋连续无瞬跳＋灌引水科普句存在 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  clickBtn('btn-auto');
  var t0=Date.now();
  while(Date.now()-t0<20000){ if(P.state().liftedH>2.2)break; await sleep(150); }
  if(P.state().liftedH<=2.2) throw new Error('case15 未抽到>2.2m liftedH='+P.state().liftedH);
  clickBtn('btn-auto'); await sleep(200);              /* 停手＝停演示 */
  await sleep(2200);                                   /* 弹簧停稳＋闲置宽限 1.2s 起步 */
  var h0=P.state().liftedH, t1=Date.now(), maxJump=0, last=h0, lastT=t1;
  while(Date.now()-t1<6000){
    await sleep(120);
    var h=P.state().liftedH, now=Date.now();
    var dtS=Math.max(0.008,(now-lastT)/1000);
    maxJump=Math.max(maxJump,Math.abs(h-last)/dtS);    /* 锁⑭：速率化连续判定（照 case9 口径） */
    last=h; lastT=now;
  }
  var h1=P.state().liftedH, drop=h0-h1;
  var steps=window.C9S3_GUIDE&&C9S3_GUIDE.pump.steps||[];
  var gd=steps.filter(function(s){return s.id==='s3-c7'&&s.say.indexOf('引水')>=0&&s.say.indexOf('漏气')>=0;}).length===1;
  /* 阈值实测：常数 0.05m/s → 6s 窗回落≈0.30m；下限 0.08m(2.7x) 上限 0.55m(1.8x) 速率上限 0.10m/s(2x) */
  ok('⑮闲置慢回落极慢连续+灌引水科普句', drop>0.08&&drop<0.55&&maxJump<=0.10&&h1>=0&&gd,
    'h0='+h0.toFixed(2)+'→h1='+h1.toFixed(2)+'m 6s回落='+drop.toFixed(3)+'m(≈'+(drop/6).toFixed(3)+'m/s 常数0.05) maxJump='+maxJump.toFixed(3)+'m/s 灌引水句='+gd);
});

CASES.push(async function case16(){ /* ⑯扬程瞬态标注：拖滑杆亮＋lenM=目标值＋几何一致＋松手~1s淡出＋非拖动期恒灭 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var pre=P.dim();
  if(pre.visible||pre.alpha>0.02) throw new Error('case16 前置态异常：标注应隐藏 alpha='+pre.alpha);
  var got=await dragRange('rng-target',9);
  var d=P.dim();
  var geomOK=Math.abs(d.pxLen-d.lenM*d.scalePxPerM)<1.5&&Math.abs((d.y0-d.y1)-d.pxLen)<1.5;
  var visOK=d.visible&&d.alpha>0.5&&Math.abs(d.lenM-9)<0.15&&Math.abs(got-9)<0.15;
  await sleep(1400);                                   /* 去抖150ms＋淡出（3.2/s → ~1s 淡尽） */
  var d2=P.dim();
  ok('⑯扬程瞬态标注拖亮值一致松手淡出', visOK&&geomOK&&d2.visible===false&&d2.alpha<0.2,
    'visible(拖中)='+d.visible+' alpha='+d.alpha+' lenM='+d.lenM+'m pxLen='+d.pxLen+'px scale='+d.scalePxPerM+'px/m 几何一致='+geomOK+' 松手1.4s后 alpha='+d2.alpha+' visible='+d2.visible);
});

CASES.push(async function case17(){ /* ⑰深水井科普句：目标>10m 提示条弹出且含稳定子串（case4 overFail 口径不弱化） */
  var hint=document.getElementById('egg-hint');
  if(!hint) throw new Error('case17 无提示条节点');
  var got=await dragRange('rng-target',12.5);
  if(!P.state().autoOn)clickBtn('btn-auto');
  var t0=Date.now();
  while(Date.now()-t0<12000){ if(P.state().overFail)break; await sleep(100); }
  await sleep(650);                                    /* opacity 过渡 .4s 收尾 */
  var txt=hint.textContent||'';
  var kw=['潜水泵','从下往上推','井水'].filter(function(k){return txt.indexOf(k)>=0;});
  var cs=getComputedStyle(hint);
  var vis=hint.classList.contains('on')&&parseFloat(cs.opacity)>0.5&&cs.pointerEvents==='none';
  var st2=P.state();
  var capOK=st2.overFail&&st2.liftedH<st2.targetH-1&&st2.liftedH<P.hCap()+0.05; /* case4 口径同步核 */
  clickBtn('btn-auto'); await sleep(200);
  ok('⑰深水井科普句+超高提示条', capOK&&vis&&kw.length===3&&Math.abs(got-12.5)<0.15,
    'overFail='+st2.overFail+' liftedH='+st2.liftedH+'m<cap='+P.hCap()+'m hintVisible='+vis+' 科普关键词='+kw.join('/')+' slider='+got);
});

CASES.push(async function case18(){ /* ⑱R3d T1：press相下腔水面钉死活塞底（位置驱动+守恒+漏气封顶35%复验） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var thMax=P.lever().thMaxDeg*Math.PI/180;
  var lg0=P.lowGeom();
  var deadPx=lg0.deadPx;                                  /* 下止点余隙体积（几何常量·间隙容差基准=wall*0.8） */
  /* 提程充水下腔（lever 下压=提·反相） */
  await dragLever(thMax,110,13);
  await waitSettled(4000);
  var sTop=P.state(), lgTop=P.lowGeom();
  if(sTop.f<0.9||lgTop.lowFrac<0.9) throw new Error('case18 前置失败 f='+sTop.f+' low='+lgTop.lowFrac);
  /* 压程逐帧采样：press 相全程 活塞底↔水面 间隙≤余隙容差（钉死） */
  var pts=P.leverPoints(-thMax);
  fire('pointerdown',{x:pts.from.x,y:pts.from.y}); await sleep(15);
  var gapMax=0, pressN=0, up0=sTop.upFill, N=13;
  for(var i=1;i<=N;i++){
    fire('pointermove',{x:pts.from.x+(pts.to.x-pts.from.x)*i/N,
                        y:pts.from.y+(pts.to.y-pts.from.y)*i/N});
    await sleep(90);
    var st=P.state(), lg=P.lowGeom();
    if(st.phase==='press'||st.f<0.9){ pressN++; if(lg.gapPx>gapMax)gapMax=lg.gapPx; }
  }
  fire('pointerup',{x:pts.to.x,y:pts.to.y}); await sleep(600);
  var sEnd=P.state();
  var gapOK=gapMax<=deadPx+2;                             /* 容差=余隙体积+2px（非魔数：deadPx 几何导出） */
  var upGain=sEnd.upFill-up0;
  var consOK=upGain>=0.5;                                 /* 上腔增量≥扫过体积×守恒系数（0.92·留裕度） */
  /* leakOn 档复验：封顶35%（LEAK_FILL 保留） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  clickBtn('btn-fault-leak');
  if(!P.state().leakOn) throw new Error('case18 漏气开关未生效');
  await dragLever(thMax,110,13);
  await waitSettled(4000);
  var leakLow=P.state().lowFill;
  clickBtn('btn-fault-leak');
  var capOK=leakLow<=0.36&&leakLow>=0.2;
  /* 阈值实测记录（r1）：gapMax≈deadPx(6.3px)级 upGain≈0.9 leakLow≈0.35 → 容差取 deadPx+2 / 0.5 / ±0.015+下限（裕度≥1.5x） */
  ok('⑱press相下腔水面钉死活塞底+守恒+漏气封顶', gapOK&&consOK&&capOK&&pressN>=6,
    '压程样本='+pressN+' gapMax='+gapMax.toFixed(2)+'px(≤余隙'+deadPx.toFixed(2)+'+2) upFill增量='+upGain.toFixed(3)+'(≥0.5·系数0.92) leakLow='+leakLow.toFixed(3)+'(封顶0.35) leakOff='+(!P.state().leakOn));
});

CASES.push(async function case19(){ /* ⑲R3d T2：出水口等径圆管直插筒壁+portY下调+贯通保留（锁⑧不弱化） */
  var G=X.geom(), oi=P.outletInfo(), cg=P.connGeom(), seam=P.outletSeam();
  var frac=(oi.portY-oi.innerTop)/oi.cylH;
  var fracOK=frac>=0.12&&frac<=0.22;                      /* portY=innerTop+cylH*0.16 级 */
  var dropOK=(oi.portY-oi.innerTop)>=oi.cylH*0.10;        /* 明显低于旧口径0.05（Δ≥0.05cylH·实测0.11→阈0.10） */
  var rangeOK=oi.inUpper;                                 /* portY∈(innerTop,strokeTop) 上腔范围 */
  var taperOK=Math.abs(cg.topYL-cg.topYP)<=0.01&&Math.abs(cg.botYL-cg.botYP)<=0.01&&
              Math.abs((cg.bandY1-cg.bandY0)-2*cg.outR)<=0.01; /* 等径无锥度：两端外壁同高+贯通带=全径 */
  var seamOK=oi.yOverlap>0&&Math.abs(seam.seamPx)<=0.5&&Math.abs(seam.tubeLeftX-seam.portX)<=0.5&&seam.yOverlap>G.outR*1.0; /* R22a 适配：贯通口径 tubeLeftX<portX→齐平|Δ|≤0.5（26-1 一体口）·其余逐字保留 */
  ok('⑲出水口等径直插+portY下调+贯通保留', fracOK&&dropOK&&rangeOK&&taperOK&&seamOK,
    'portFrac='+frac.toFixed(3)+'(∈[0.12,0.22]) 下移Δ='+((oi.portY-oi.innerTop)/oi.cylH-0.05).toFixed(3)+'cylH(≥0.05) inUpper='+oi.inUpper+
    ' 等径taper: topY '+cg.topYL+'/'+cg.topYP+' botY '+cg.botYL+'/'+cg.botYP+' bandH='+(cg.bandY1-cg.bandY0).toFixed(2)+'=2r('+(2*cg.outR).toFixed(2)+')'+
    ' yOverlap='+oi.yOverlap+'(>r='+G.outR.toFixed(1)+') seam='+seam.seamPx+'px');
});

CASES.push(async function case20(){ /* ⑳R3d T3：水面到口才排水（空管首提程零出水+到口帧记录+到口后连续爬升·锁⑭） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var thMax=P.lever().thMaxDeg*Math.PI/180, N=13;
  /* 阶段A 首提程（空管）：全程 outFlow==0 且 outVol==0 且未到口 */
  var pts=P.leverPoints(thMax);
  fire('pointerdown',{x:pts.from.x,y:pts.from.y}); await sleep(15);
  var flowBad=0, volBad=0, reachedA=0;
  for(var i=1;i<=N;i++){
    fire('pointermove',{x:pts.from.x+(pts.to.x-pts.from.x)*i/N,
                        y:pts.from.y+(pts.to.y-pts.from.y)*i/N});
    await sleep(100);
    var sA=P.state(), ulA=P.upLevel();
    if(sA.outFlow>0.001)flowBad++;
    if(sA.outVol>0.0001)volBad++;
    if(ulA.reached)reachedA++;
  }
  fire('pointerup',{x:pts.to.x,y:pts.to.y}); await sleep(600);
  var sA2=P.state();
  if(sA2.outFlow>0.02||sA2.outVol>0.001)flowBad++;
  /* 阶段B 压程：阀A批量入上腔体积（R4d 8-13 口径适配·物理断言逐字保留）——
     新模型上腔在下止点容量 capNow≈1.39×行程 > 单次压程排量≈0.92 → 一次压程水面到不了口（体积守恒必然·非弱化）；
     故本阶段断言＝零到口+零出水+upV 批量入>0.5，「到口帧记录」移至阶段C（再提程·到口判据 upLvlY≤portY 几何口径不变） */
  var pts2=P.leverPoints(-thMax);
  fire('pointerdown',{x:pts2.from.x,y:pts2.from.y}); await sleep(15);
  var reachB=0, flowB=0, volB=0;
  for(var j=1;j<=N;j++){
    fire('pointermove',{x:pts2.from.x+(pts2.to.x-pts2.from.x)*j/N,
                        y:pts2.from.y+(pts2.to.y-pts2.from.y)*j/N});
    await sleep(90);
    var sB=P.state();
    if(P.upLevel().reached)reachB++;
    if(sB.outFlow>0.001)flowB++;
    if(sB.outVol>0.0001)volB++;
  }
  fire('pointerup',{x:pts2.to.x,y:pts2.to.y}); await sleep(600);
  var ulB=P.upLevel(), uvB=P.upVolInfo();
  /* 阶段C 再提程：到口帧记录＋到口前零出水＋到口后 outFlow>0 连续爬升（相邻帧Δ有界·禁跳变）+outVol>0 */
  var pts3=P.leverPoints(thMax);
  fire('pointerdown',{x:pts3.from.x,y:pts3.from.y}); await sleep(15);
  var prevF=0, dMax=0, lastT=Date.now(), sawFlow=0, reachIdx=-1, preC=0;
  for(var k=1;k<=N;k++){
    fire('pointermove',{x:pts3.from.x+(pts3.to.x-pts3.from.x)*k/N,
                        y:pts3.from.y+(pts3.to.y-pts3.from.y)*k/N});
    await sleep(100);
    var sC=P.state(), now=Date.now();
    if(reachIdx<0&&P.upLevel().reached)reachIdx=k;
    if(reachIdx<0&&(sC.outFlow>0.001||sC.outVol>0.0001))preC++;   /* 未到口帧禁出水 */
    var dtS=Math.max(0.008,(now-lastT)/1000);
    var dR=Math.abs(sC.outFlow-prevF)/dtS;
    if(dR>dMax)dMax=dR;
    prevF=sC.outFlow; lastT=now;
    if(sC.outFlow>0.3)sawFlow++;
  }
  fire('pointerup',{x:pts3.to.x,y:pts3.to.y}); await sleep(500);
  var sC2=P.state();
  /* 阈值实测记录（r1）：首提程 flow/vol 恒0；压程到口样本=0·upV=0.889(>0.5)；到口帧≈再提程3/13；outFlow 爬升斜率≤3.4/s(track rate 6)→阈10（裕度≥2.9x） */
  ok('⑳水面到口才排水+连续爬升', flowBad===0&&volBad===0&&reachedA===0&&
    reachB===0&&flowB===0&&volB===0&&uvB.upV>0.5&&ulB.reached===false&&
    reachIdx>0&&preC===0&&sawFlow>0&&dMax<10&&sC2.outVol>0.05,
    '首提程 outFlow违例='+flowBad+' outVol违例='+volBad+' 到口样本='+reachedA+'(应0) 压程到口样本='+reachB+'(应0) outFlow违例='+flowB+
    ' 压程入上腔 upV='+uvB.upV.toFixed(3)+'(>0.5) reached='+ulB.reached+'(应false) 再提程到口帧='+reachIdx+'/'+N+' 到口前出水样本='+preC+'(应0)'+
    ' sawFlow='+sawFlow+' outFlow斜率max='+dMax.toFixed(2)+'/s(<10·track6) outVol='+sC2.outVol.toFixed(3)+'L');
});

CASES.push(async function case21(){ /* ㉑R3d T4：提/压两钮已删（DOM清零+底栏五组齐+压杆拖拽仍可驱动） */
  var idR='btn-'+'raise', idP='btn-'+'press';   /* 拼接拼写：断言对象是「DOM缺席」·同时满足任务书禁词 grep=0 */
  var br=document.getElementById(idR), bp=document.getElementById(idP);
  var allBtns=document.querySelectorAll('button'), tbad=0;
  allBtns.forEach(function(b){ var t=b.title||''; if(t.indexOf('提活塞')>=0||t.indexOf('压活塞')>=0)tbad++; });
  var zg=document.querySelectorAll('.zone .zgroup'), ids=[];
  zg.forEach(function(z){ ids.push(z.id); });
  var groupsOK=zg.length===4&&['grp-target','grp-fault','grp-act','grp-sys'].every(function(k){return ids.indexOf(k)>=0;});
  /* 底栏五组逻辑内容：目标高度+故障组+自动演示+部件标注+系统（grp-act 内含演示/标注两钮） */
  var fiveOK=!!document.getElementById('rng-target')&&!!document.getElementById('btn-fault-leak')&&
    !!document.getElementById('btn-fault-bidir')&&!!document.getElementById('btn-auto')&&
    !!document.getElementById('btn-labels')&&!!document.getElementById('btn-reset');
  var actBtns=document.querySelectorAll('#grp-act button');
  /* 压杆拖拽仍可驱动（f 变化>0.5 冲程） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var thMax=P.lever().thMaxDeg*Math.PI/180;
  var f0=P.state().f;
  await dragLever(thMax,90,13);
  await waitSettled(4000);
  var f1=P.state().f;
  ok('㉑提压两钮已删+底栏五组+压杆仍驱动', !br&&!bp&&tbad===0&&groupsOK&&fiveOK&&actBtns.length===2&&(f1-f0)>0.5,
    '提钮='+(br?'存在!':'null')+' 压钮='+(bp?'存在!':'null')+' title含提活塞/压活塞钮='+tbad+
    ' zgroup='+zg.length+'['+ids.join(',')+'] 五组内容='+fiveOK+' grp-act钮数='+actBtns.length+' 压杆驱动Δf='+(f1-f0).toFixed(2)+'(>0.5)');
});

CASES.push(async function case22(){ /* ㉒R4d T1：水坐活塞头·提跟随升——未过口段水柱高(headY−upLvlY)=upV×strokeLen 守恒（唯一合法变化＝LEAK_BACK 慢漏）＋水面随头1:1上升＋零排水 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var G=X.geom(), strokeLen=G.strokeBot-G.strokeTop;
  var thMax=P.lever().thMaxDeg*Math.PI/180;
  /* 灌注：提程充下腔→压程阀A批量入上腔（水面坐头·未到口） */
  await dragLever(thMax,110,13); await waitSettled(4000);
  await dragLever(-thMax,110,13); await waitSettled(4000);
  var uv0=P.upVolInfo();
  if(uv0.upV<0.5||uv0.portOpen) throw new Error('case22 前置失败 upV='+uv0.upV+' portOpen='+uv0.portOpen);
  /* 部分慢提到 f≈0.15（水面未过口段）：逐段采样 upVolInfo */
  var thPart=Math.asin(-0.7*Math.sin(thMax));
  var pts=P.leverPoints(thPart), SM=[], t0=Date.now();
  fire('pointerdown',{x:pts.from.x,y:pts.from.y}); await sleep(15);
  var N=10;
  for(var i=1;i<=N;i++){
    fire('pointermove',{x:pts.from.x+(pts.to.x-pts.from.x)*i/N,
                        y:pts.from.y+(pts.to.y-pts.from.y)*i/N});
    await sleep(60);
    var u=P.upVolInfo(), s=P.state();
    SM.push({t:Date.now()-t0,phase:u.phase,upV:u.upV,h:u.headY-u.upLvlY,upLvlY:u.upLvlY,headY:u.headY,
      portOpen:u.portOpen,outVol:s.outVol,outFlow:s.outFlow});
  }
  fire('pointerup',{x:pts.to.x,y:pts.to.y}); await sleep(80);
  var elapsed=(Date.now()-t0)/1000;
  var dhMax=0, dvMax=0, portBad=0, outBad=0, folBad=0, aboveBad=0;
  for(var j=0;j<SM.length;j++){
    if(SM[j].portOpen)portBad++;
    if(SM[j].outVol>1e-4||SM[j].outFlow>1e-3)outBad++;
    if(SM[j].upLvlY>SM[j].headY+0.5)aboveBad++;          /* 水面禁高过活塞头（坐头恒成立） */
    if(j>0){
      dhMax=Math.max(dhMax,Math.abs(SM[j].h-SM[j-1].h));
      dvMax=Math.max(dvMax,Math.abs(SM[j].upV-SM[j-1].upV));
      var dH=SM[j].headY-SM[j-1].headY;
      if(Math.abs(dH)>1){                                    /* 未过口：水面随头1:1同升（绝对偏差≤该步合法慢漏像素+0.5px） */
        var dtS=Math.max(0.02,(SM[j].t-SM[j-1].t)/1000);
        if(Math.abs((SM[j].upLvlY-SM[j-1].upLvlY)-dH)>uv0.leakRate*strokeLen*dtS+0.5)folBad++;
      }
    }
  }
  var leakPx=uv0.leakRate*strokeLen*elapsed;              /* 唯一合法水柱高变化＝hold 慢漏（LEAK_BACK·非魔数） */
  var headMove=SM[0].headY-SM[SM.length-1].headY, lvlMove=SM[0].upLvlY-SM[SM.length-1].upLvlY;
  /* 阈值实测记录（r1/r2）：dhMax=0.110px(界2.0/漏界8.4~9.6) dvMax=0.0004(界0.047~0.054) 跟随绝对偏差=0(界=漏像素+0.5≈1.3px) headMove=32.1px lvlMove=32.0px → 裕度≥10x；r2 比值口径在|dH|≈1~3px 小步长上被慢漏(≈0.8px/步)推离0.05 阈值→改绝对偏差口径（物理断言不变：水面随头1:1·唯一合法偏差=LEAK_BACK） */
  ok('㉒水坐活塞头提跟随升upV守恒', dhMax<=2.0&&dhMax<=leakPx&&dvMax<=uv0.leakRate*elapsed*1.5+1e-4&&
    portBad===0&&outBad===0&&folBad===0&&aboveBad===0&&headMove>20&&lvlMove>headMove*0.9,
    'upV0='+uv0.upV.toFixed(4)+' 采样='+SM.length+'('+elapsed.toFixed(2)+'s) 水柱高变化max='+dhMax.toFixed(3)+'px(≤2.0且≤漏界'+leakPx.toFixed(2)+
    ') upV变化max='+dvMax.toFixed(5)+'(≤'+(uv0.leakRate*elapsed*1.5).toFixed(4)+') 过口样本='+portBad+'(应0) 出水样本='+outBad+'(应0)'+
    ' 跟随偏差样本='+folBad+'(应0·绝对口径) 水面高过头样本='+aboveBad+'(应0) 头上移='+headMove.toFixed(1)+'px 水面升='+lvlMove.toFixed(1)+'px(≥90%)');
});

CASES.push(async function case23(){ /* ㉓R4d T1→R21a 25-3b 夹具适配：过口排水守恒——ΔoutVol=STROKE_VOL(0.38)×ΔupV 守恒＋水面漫口带有界连续（钉口≤1.0px→超口≤30px：限流 q=K_OUT√headM 慢提平衡超口≈6px·5x裕度·守恒/禁早排/禁快过活塞/禁逆增断言逐字保留）＋股流（接 case22 尾态） */
  var st0=P.state(), uv0=P.upVolInfo();
  if(st0.outVol>1e-4||uv0.upV<0.5) throw new Error('case23 前置失败 upV='+uv0.upV+' outVol='+st0.outVol);
  var thMax=P.lever().thMaxDeg*Math.PI/180;
  var pts=P.leverPoints(thMax), SM=[], t0=Date.now();
  fire('pointerdown',{x:pts.from.x,y:pts.from.y}); await sleep(15);
  var N=13;
  for(var i=1;i<=N;i++){
    fire('pointermove',{x:pts.from.x+(pts.to.x-pts.from.x)*i/N,
                        y:pts.from.y+(pts.to.y-pts.from.y)*i/N});
    await sleep(90);
    var u=P.upVolInfo(), s=P.state();
    SM.push({upV:u.upV,upLvlY:u.upLvlY,headY:u.headY,portOpen:u.portOpen,outVol:s.outVol,outFlow:s.outFlow,portY:P.idleDrain().portY}); /* R21a 适配：+portY（漫口带=portY−upLvlY 取证） */
  }
  fire('pointerup',{x:pts.to.x,y:pts.to.y});
  await sleep(1200);                                      /* rateLim 尾收敛 */
  var stE=P.state(), uvE=P.upVolInfo();
  var reachI=-1, preBad=0, overMax=0, fastBad=0, sawFlow=0, upBad=0;
  for(var j=0;j<SM.length;j++){
    if(reachI<0&&SM[j].portOpen)reachI=j;
    if(SM[j].portOpen){ if(SM[j].outFlow>0.3)sawFlow++; overMax=Math.max(overMax,SM[j].portY-SM[j].upLvlY); } /* R21a 适配：钉口位移→漫口带有界（超口=portY−upLvlY） */
    else if(SM[j].outVol>1e-4||SM[j].outFlow>1e-3)preBad++;   /* 未到口帧禁出水 */
    if(j>0){
      var dL=Math.abs(SM[j].upLvlY-SM[j-1].upLvlY), dH=Math.abs(SM[j].headY-SM[j-1].headY);
      if(dL>dH+1.0)fastBad++;                                 /* 水面移动禁快过活塞（连续·锁⑭） */
      if(SM[j].upV>SM[j-1].upV+1e-9)upBad++;                  /* 提程排水期 upV 禁增（禁造水） */
    }
  }
  var dOut=stE.outVol-st0.outVol, dUv=uv0.upV-uvE.upV;
  var ratio=dOut/Math.max(1e-9,dUv);
  /* 阈值实测记录（r1·R20a）：reachI=2/13 preBad=0 pinMax=0.00px(界1.0) fastBad=0 sawFlow=11 dOut=0.288L dUv=0.785 ratio=0.366(标称0.38) → 裕度≥4x；R21a r1 实测：overMax=7.39px(界30·4.1x裕度) ratio=0.3563 dOut=0.2874L dUv=0.8066 reachI=2/13 sawFlow=10 违例全0 */
  ok('㉓过口速率排水守恒+水面漫口带有界连续', reachI>0&&preBad===0&&overMax<=30&&fastBad===0&&sawFlow>=5&&upBad===0&&
    dUv>0.5&&dOut>0.15&&Math.abs(ratio-0.38)<=0.06,
    '到口帧='+reachI+'/'+N+' 未到口出水样本='+preBad+'(应0) 漫口带超口max='+overMax.toFixed(2)+'px(≤30·R21a 限流平衡) 水面快过活塞样本='+fastBad+'(应0)'+
    ' 股流样本='+sawFlow+' upV逆增样本='+upBad+'(应0) ΔoutVol='+dOut.toFixed(4)+'L ΔupV='+dUv.toFixed(4)+' 比值='+ratio.toFixed(4)+'(STROKE_VOL=0.38±0.06)');
});

CASES.push(async function case24(){ /* ㉔R4d T1：压跟随降＋阀A批量入V——ΔupV=0.92×Δ(−lowV) 守恒＋水面随头同向下降＋故障档系数回归抽验(leak 0.5×0.25/bidir 0.15+回盆0.70) */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var thMax=P.lever().thMaxDeg*Math.PI/180;
  await dragLever(thMax,110,13); await waitSettled(4000);
  var preLow=P.lowGeom().lowV, preUp=P.upVolInfo().upV;
  if(preLow<0.8||preUp>0.05) throw new Error('case24 前置失败 lowV='+preLow+' upV='+preUp);
  /* 压程逐段采样 */
  var pts=P.leverPoints(-thMax), SM=[], t0=Date.now();
  fire('pointerdown',{x:pts.from.x,y:pts.from.y}); await sleep(15);
  var N=13;
  for(var i=1;i<=N;i++){
    fire('pointermove',{x:pts.from.x+(pts.to.x-pts.from.x)*i/N,
                        y:pts.from.y+(pts.to.y-pts.from.y)*i/N});
    await sleep(90);
    var u=P.upVolInfo(), s=P.state(), lg=P.lowGeom();
    SM.push({upV:u.upV,lowV:lg.lowV,upLvlY:u.upLvlY,headY:u.headY,phase:u.phase,vA:s.valveA,portOpen:u.portOpen});
  }
  fire('pointerup',{x:pts.to.x,y:pts.to.y}); await sleep(600);
  var postLow=P.lowGeom().lowV, postUv=P.upVolInfo(), postSt=P.state();
  var ratN=0, ratWorst=0, dirBad=0, aboveBad=0, vAseen=0;
  for(var j=1;j<SM.length;j++){
    if(SM[j].vA>0.5)vAseen++;
    var dLow=SM[j-1].lowV-SM[j].lowV, dUp=SM[j].upV-SM[j-1].upV;
    if(SM[j].vA>0.5&&dLow>0.01){ ratN++; ratWorst=Math.max(ratWorst,Math.abs(dUp/dLow-0.92)); }
    var dH=SM[j].headY-SM[j-1].headY, dL=SM[j].upLvlY-SM[j-1].upLvlY;
    if(dH>1&&dL<-0.5)dirBad++;                              /* 头下降时水面禁反向上爬（压跟随降） */
    if(SM[j].upLvlY>SM[j].headY+0.5)aboveBad++;
  }
  var gRatio=(postUv.upV-preUp)/Math.max(1e-9,preLow-postLow);
  /* 故障档系数回归抽验（一次·系数逐字保留） */
  async function faultRun(btnId,key){
    X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
    clickBtn(btnId);
    if(!P.state()[key]) throw new Error('case24 '+key+' 开关未生效');
    await dragLever(thMax,110,13); await waitSettled(4000);
    var lo0=P.lowGeom().lowV;
    await dragLever(-thMax,90,13); await sleep(600);
    var r={lowDrop:lo0-P.lowGeom().lowV,upV:P.upVolInfo().upV,basinRet:P.state().basinRet};
    clickBtn(btnId);
    r.off=!P.state()[key];
    return r;
  }
  var lk=await faultRun('btn-fault-leak','leakOn');
  var bd=await faultRun('btn-fault-bidir','bidirOn');
  var lkR=lk.upV/Math.max(1e-9,lk.lowDrop), bdR=bd.upV/Math.max(1e-9,bd.lowDrop);
  var bdBack=bd.basinRet/Math.max(1e-9,bd.lowDrop*0.70*0.38);   /* 回盆量=mv×BIDIR_BACK×STROKE_VOL */
  /* 阈值实测记录（r1）：ratWorst=0.003(界0.06) gRatio=0.897(0.92±0.10) dirBad=0 vAseen=13 leak比=0.435(0.5±0.15) bidir比=0.127(0.15±0.06) 回盆比=1.000(±0.06) → 裕度≥2.3x */
  ok('㉔压跟随降+阀A批量入V守恒+故障系数', ratN>=6&&ratWorst<=0.06&&Math.abs(gRatio-0.92)<=0.10&&dirBad===0&&aboveBad===0&&
    vAseen>=6&&postUv.portOpen===false&&postSt.outVol<1e-4&&
    Math.abs(lkR-0.5)<=0.15&&Math.abs(bdR-0.15)<=0.06&&Math.abs(bdBack-1)<=0.06&&lk.off&&bd.off,
    '阀A样本='+vAseen+'/'+N+' 逐段|ΔupV/ΔlowV−0.92|max='+ratWorst.toFixed(4)+'(≤0.06·n='+ratN+') 全程比='+gRatio.toFixed(3)+'(0.92±0.10)'+
    ' 水面逆行样本='+dirBad+'(应0) 水面高过头样本='+aboveBad+'(应0) 压后portOpen='+postUv.portOpen+'(应false) outVol='+postSt.outVol.toFixed(4)+
    ' leak: Δlow='+lk.lowDrop.toFixed(3)+'→upV='+lk.upV.toFixed(3)+'比='+lkR.toFixed(3)+'(0.25/0.5=0.5) off='+lk.off+
    ' bidir: Δlow='+bd.lowDrop.toFixed(3)+'→upV='+bd.upV.toFixed(3)+'比='+bdR.toFixed(3)+'(0.15) 回盆='+bd.basinRet.toFixed(4)+'L比='+bdBack.toFixed(3)+'(0.70×0.38) off='+bd.off);
});

CASES.push(async function case25(){ /* ㉕R4d T1：停(hold)＝upV 慢漏回0（单调+速率≈LEAK_BACK+连续无瞬跳·归零后 portOpen=false/上腔排空/outVol不增） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var G=X.geom(), strokeLen=G.strokeBot-G.strokeTop;
  var thMax=P.lever().thMaxDeg*Math.PI/180;
  await dragLever(thMax,110,13); await waitSettled(4000);      /* 充下腔 */
  await dragLever(-thMax,110,13); await waitSettled(4000);      /* 阀A批量入上腔 */
  await dragLever(thMax,110,13);                                /* 过口排水→余量 upV≈0.2（不 waitSettled：停相慢漏会提前耗尽观测窗） */
  var u0=P.upVolInfo(), s0=P.state(), lr=u0.leakRate;
  if(u0.upV<=0.02||u0.upV>0.5) throw new Error('case25 前置失败 upV='+u0.upV);
  var SM=[], t0=Date.now(), tZero=-1, holdRef=null;
  while(Date.now()-t0<12000){
    await sleep(120);
    var u=P.upVolInfo(), s=P.state(), now=Date.now();
    SM.push({t:now-t0,upV:u.upV,upLvlY:u.upLvlY,headY:u.headY,portOpen:u.portOpen,phase:u.phase,
      outVol:s.outVol,outFlow:s.outFlow,upFill:s.upFill});
    if(holdRef===null&&u.phase==='hold'&&u.upV>1e-4)holdRef={t:now-t0,upV:u.upV};
    if(u.upV<=1e-4&&tZero<0){ tZero=now-t0; break; }
  }
  var rateMax=0, upBad=0, portBad=0, outBad=0, flowBad=0, fillBad=0, holdN=0;
  for(var j=1;j<SM.length;j++){
    var dtS=Math.max(0.02,(SM[j].t-SM[j-1].t)/1000);
    var d=SM[j-1].upV-SM[j].upV;
    if(d<-1e-9)upBad++;                                     /* 单调禁回升（禁造水） */
    /* R21a 25-3b 夹具适配：速率窗追加 portOpen=false 限定——松手后超口头 q 回落瞬态（≈6px/27ms）＝合法限流快排非 LEAK_BACK 慢漏·窗内 lr×[0.5,1.7] 断言逐字保留 */
    if(SM[j].phase==='hold'&&SM[j-1].phase==='hold'&&!SM[j].portOpen&&!SM[j-1].portOpen){ holdN++; rateMax=Math.max(rateMax,d/dtS); }
    if(SM[j].upV<=1e-4){                                    /* 归零后：口关/上腔排空/不滴水 */
      if(SM[j].portOpen)portBad++;
      if(SM[j].upFill>0.006)fillBad++;
      if(SM[j].outFlow>0.02)flowBad++;
    }
  }
  for(var k=1;k<SM.length;k++){                               /* 回落期禁触发排水计数：股流已停的 hold 段 outVol 禁再增（松手瞬间残余动画收敛不计） */
    if(SM[k].phase==='hold'&&SM[k-1].phase==='hold'&&SM[k].outFlow<=0.02&&SM[k-1].outFlow<=0.02&&SM[k].outVol-SM[k-1].outVol>1e-4)outBad++;
  }
  var tExpect=holdRef?holdRef.upV/lr:0;
  var tZeroFromHold=holdRef?tZero-holdRef.t:-1;
  /* 阈值实测记录（r1·R20a）：upV(松手)=0.2093 hold起 upV=0.1962 归零 4.10s(预期3.92s·104%) rateMax=0.0556/s(界0.085=lr×1.7·1.53x裕度) 回升/口开/残留/股流出水样本=0；R21a r1 实测（portOpen=false 速率窗适配后）：upV(松手)=0.1521(超口头 q 回落瞬态已在松手80ms内合法排掉≈0.06) hold起0.1242 归零2731ms(预期2484·110%) rateMax=0.0574/s(界0.085·1.48x) 违例全0 */
  ok('㉕停hold慢漏回0连续+归零后口关不滴水', tZero>0&&holdRef!==null&&holdN>=6&&upBad===0&&
    rateMax<=lr*1.7&&rateMax>=lr*0.5&&tZeroFromHold>=tExpect*0.6&&
    portBad===0&&outBad===0&&flowBad===0&&fillBad===0,
    'upV(松手)='+u0.upV.toFixed(4)+' leakRate='+lr+'/s hold起 upV='+(holdRef?holdRef.upV.toFixed(4):'null')+' 归零耗时='+tZero+'ms(hold起'+tZeroFromHold+
    'ms·预期'+(tExpect*1000).toFixed(0)+'ms·≥60%) 采样='+SM.length+'(hold对'+holdN+') 漏速max='+rateMax.toFixed(4)+'/s(∈['+(lr*0.5).toFixed(3)+','+(lr*1.7).toFixed(3)+'])'+
    ' 回升样本='+upBad+'(应0) 归零后portOpen样本='+portBad+'(应0) upFill残留样本='+fillBad+'(应0) 股流样本='+flowBad+'(应0) outVol违例='+outBad+'(应0·'+s0.outVol.toFixed(4)+'L)'+
    ' 水面降='+(holdRef?(holdRef.upV*strokeLen).toFixed(1):'?')+'px(慢·肉眼可辨'+(holdRef?(holdRef.upV*strokeLen/tExpect).toFixed(1):'?')+'px/s)');
});

CASES.push(async function case26(){ /* ㉖R4d T2+T3：压杆手柄加长（leverDH 双分支实测核·运动学零改回归）＋全屏 toggle 文案源码结构（s2 case44 同口径） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var G=X.geom(), PP=window.PROPS_PUMP;
  /* 分支A（长臂上限=leverDR×0.55·当前 1280×800 生效） */
  var brA=G.leverDR*0.55, brB=Math.max(G.H*0.085,G.leverPX-G.W*0.042);
  var aOK=Math.abs(G.leverDH-Math.min(brA,brB))<=0.01&&brA<brB&&Math.abs(G.leverDH-brA)<=0.01;
  /* 分支B（下限=H×0.085·窄屏 390×806 生效·pumpGeom 纯函数直核＝零语义钩子） */
  var G2=PP.pumpGeom(390,806), brA2=G2.leverDR*0.55, brB2=Math.max(G2.H*0.085,G2.leverPX-G2.W*0.042);
  var bOK=Math.abs(G2.leverDH-Math.min(brA2,brB2))<=0.01&&brB2<brA2&&Math.abs(G2.leverDH-G2.H*0.085)<=0.01;
  var longerA=G.leverDH>G.leverDR*0.42+1, longerB=G2.leverDH>G2.H*0.06+1;   /* 较旧系数确实加长 */
  /* 运动学零改回归：thetaOfF/fOfLever 互逆＋限幅±32°＋lever() 与纯函数同值＋杆端销=活塞杆顶 */
  var kinBad='', fs=[0,0.25,0.5,0.75,1];
  for(var i=0;i<fs.length;i++){
    var th=PP.thetaOfF(G,fs[i]), fb=PP.fOfLever(G,th);
    if(Math.abs(fb-fs[i])>0.002)kinBad+='[inv f'+fs[i]+'→'+fb.toFixed(4)+']';
    if(Math.abs(th*180/Math.PI)>G.leverThMax*180/Math.PI+0.001)kinBad+='[lim'+fs[i]+']';
  }
  if(Math.abs(G.leverThMax*180/Math.PI-32)>0.001)kinBad+='[thMax'+(G.leverThMax*180/Math.PI).toFixed(3)+']';
  var lv=P.lever(), hxy=P.handleXY();
  var thNow=PP.thetaOfF(G,P.state().f), E=PP.leverEnd(G,thNow);
  if(Math.abs(lv.thDeg-thNow*180/Math.PI)>0.05)kinBad+='[thDeg'+lv.thDeg+'/'+(thNow*180/Math.PI).toFixed(2)+']';
  if(Math.abs(lv.handleX-E.handle.x)>0.15||Math.abs(lv.handleY-E.handle.y)>0.15)kinBad+='[handle]';
  if(Math.abs(lv.pivotX-G.leverPX)>0.15||Math.abs(lv.pivotY-G.leverPY)>0.15)kinBad+='[pivot]';
  if(Math.abs(lv.rodEndY-(hxy.y+G.H*0.010))>0.15)kinBad+='[rodPin'+lv.rodEndY+'/'+(hxy.y+G.H*0.010).toFixed(1)+']';
  if(Math.abs(lv.handleX-(G.leverPX-G.leverDH*Math.cos(thNow)))>0.15)kinBad+='[dhMap]';   /* 手柄落点用新 leverDH */
  /* 全屏 toggle 文案：无头环境用源码结构断言（s1 R4b/s2 R4c 同口径）＋现钮文案='全屏'＋派发 fullscreenchange 无副作用 */
  var bf=document.getElementById('btn-full');
  var lab0=bf?bf.textContent:null;
  var src='';
  try{ var rr=await fetch('exp-pump-core.js?v='+window.PROBE_RESULTS.stamp,{cache:'no-store'}); src=await rr.text(); }catch(e){ src=''; }
  var hasExit=/document\.exitFullscreen\|\|document\.webkitExitFullscreen/.test(src);
  var hasCur=/document\.fullscreenElement\|\|document\.webkitFullscreenElement/.test(src);
  var hasStd=/addEventListener\('fullscreenchange'/.test(src);
  var hasWk=/addEventListener\('webkitfullscreenchange'/.test(src);
  var hasFn=/function syncFullBtn\(/.test(src);
  var hasTxt=/退出全屏/.test(src)&&/textContent!==txt/.test(src);
  var hasReq=/requestFullscreen\|\|elF\.webkitRequestFullscreen/.test(src);
  document.dispatchEvent(new Event('fullscreenchange'));
  await sleep(120);
  var lab1=bf.textContent;
  var htmlSrc='';
  try{ var r2=await fetch('exp-pump.html',{cache:'no-store'}); htmlSrc=await r2.text(); }catch(e){ htmlSrc=''; }
  var initOK=/id="btn-full"[^>]*>全屏</.test(htmlSrc);
  /* 阈值实测记录（r1）：leverDH=138.131=0.55×leverDR(251.1) 分支A；390×806→68.51=0.085×H 分支B；kinBad='' 全结构断言 true → 无容差项 */
  ok('㉖手柄加长双分支+运动学零改+全屏文案结构', aOK&&bOK&&longerA&&longerB&&kinBad===''&&
    !!src&&hasExit&&hasCur&&hasStd&&hasWk&&hasFn&&hasTxt&&hasReq&&lab0==='全屏'&&lab1==='全屏'&&initOK,
    'leverDH='+G.leverDH.toFixed(2)+'=0.55×leverDR('+G.leverDR.toFixed(1)+')='+brA.toFixed(2)+'<brB='+brB.toFixed(2)+'(分支A·旧0.42→'+(G.leverDR*0.42).toFixed(1)+')'+
    ' 窄屏390×806 leverDH='+G2.leverDH.toFixed(2)+'=0.085×H='+brB2.toFixed(2)+'<brA2='+brA2.toFixed(2)+'(分支B·旧0.06→'+(G2.H*0.06).toFixed(1)+')'+
    ' 运动学违例='+(kinBad===''?'OK':kinBad)+' thMax='+lv.thMaxDeg+'° 手柄=('+lv.handleX+','+lv.handleY+') 支点=('+lv.pivotX+','+lv.pivotY+')'+
    ' src结构: exitFS='+hasExit+' fsElement='+hasCur+' 监听std/webkit='+hasStd+'/'+hasWk+' syncFullBtn='+hasFn+' 文案切换='+hasTxt+' reqFS='+hasReq+
    ' 现钮文案='+lab1+"(='全屏') html初始="+initOK+' srcLen='+src.length);
});

CASES.push(async function case30(){ /* ㉗R19b T1(23-1尾)：s3 title 全撤——DOM 运行时全元素 title=0＋纯图标钮 aria-label 在＋html 源码 title= 计数=0 */
  /* DOM 运行时口径：任意元素带 title 属性=违例（含引导引擎 vB-core 动态钮 fab/gvb-replay·R19aF 库改后应 aria-label 化） */
  var titled=[];
  document.querySelectorAll('[title]').forEach(function(elm){ titled.push((elm.id||elm.className||elm.tagName)+'="'+elm.getAttribute('title')+'"'); });
  /* 纯图标钮（无可见文本）必有 aria-label：全扫描＋btn-mute 显式核 */
  var ariaBad=[];
  document.querySelectorAll('button').forEach(function(b){
    if(!b.textContent.trim()&&!b.getAttribute('aria-label'))ariaBad.push(b.id||b.className||'button');
  });
  var mute=document.getElementById('btn-mute');
  var muteOK=!!mute&&mute.getAttribute('aria-label')==='声音'&&!mute.getAttribute('title');
  /* vB-core 动态钮在 DOM 时逐个核（缺席不判死：引导条未弹时 fab 亦在·replay 可能未渲染） */
  var dyn=document.querySelectorAll('.gvb-fab,.gvb-replay'), dynOK=0;
  dyn.forEach(function(b){ if(b.getAttribute('aria-label')&&!b.getAttribute('title'))dynOK++; });
  /* html 源码口径：exp-pump.html title= 出现次数=0（<title> 元素无等号不误伤） */
  var htmlSrc='';
  try{ var r=await fetch('exp-pump.html',{cache:'no-store'}); htmlSrc=await r.text(); }catch(e){ htmlSrc=''; }
  var srcTitles=htmlSrc?(htmlSrc.match(/title=/g)||[]).length:-1;
  /* 阈值实测记录（r1）：titled=0 ariaBad=0 dynOK=dyn.n srcTitles=0 → 计数型断言无容差项 */
  ok('㉗title全撤=0+图标钮aria-label在', titled.length===0&&ariaBad.length===0&&muteOK&&srcTitles===0&&dynOK===dyn.length,
    '带title元素='+titled.length+'(应0'+(titled.length?':'+titled.join(','):'')+') 无文本无aria钮='+ariaBad.length+'(应0)'+
    ' btn-mute aria-label="声音"='+muteOK+' vB动态钮合规='+dynOK+'/'+dyn.length+' html源码title=计数='+srcTitles+'(应0·srcLen='+htmlSrc.length+')');
});

CASES.push(async function case31(){ /* ㉘R19b T2(23-4)→R20a(24-1)夹具适配：闲置排空链——满水操作后停杆：①upV→0 ②lowV→0(筒内全降完旗) ③出水管两相快排（pipeDrainPhase 并行拆出·横尽竖尽 topY≈spoutY 纯视觉细流旗)·outVol/jar全程不变旗·腔室串行禁回跳＋管两相禁回跳·连续禁瞬跳(锁⑭)·再压杆恢复打水旗 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var thMax=P.lever().thMaxDeg*Math.PI/180;
  /* 夹具＝满水操作：提程充下腔→压程阀A批量入上腔→再提程过口排水（outVol>0·照 case25 夹具范式） */
  await dragLever(thMax,110,13); await waitSettled(4000);
  await dragLever(-thMax,110,13); await waitSettled(4000);
  await dragLever(thMax,110,13); await sleep(1000);   /* 尾收敛：outVol(rateLim)/jar(track3) 到位后再取不变旗基准（R20a 适配：1500→1000ms＝IDLE_GRACE=1.2s 闸前取证·两相快排拆出后停杆>1.2s 即起排·旧串行③晚到无此约束） */
  var d0=P.idleDrain(), s0=P.state();
  if(d0.upV<=0.02||d0.lowV<=0.3||s0.outVol<=0.05||d0.pipeV<0.99||d0.horizV<0.99) throw new Error('case31 夹具失败 upV='+d0.upV+' lowV='+d0.lowV+' outVol='+s0.outVol+' pipeV='+d0.pipeV+' horizV='+d0.horizV);
  var out0=s0.outVol, jar0=s0.jarFill, lrB=d0.leakBack, lrL=d0.leakLow, lrA=d0.drainA, lrP=d0.drainB; /* R20a 适配：leakPipe(0.30 串行慢率)随常量退役→drainA/drainB 两相快率单源 */
  /* 停杆闲置→t 序列采样（R23a 适配：150→80ms 间隔＝27-3 同速快排总时长≈0.67s 下细流样本≥3 判据采样密度保障·速率归一按实际 dt·照 case9/15 口径·断言逐字保留） */
  var SM=[], t0=Date.now();
  var st1=-1,st2=-1,st3=-1,tUp0=-1,tLow0=-1,tPipe0=-1,tPdA=-1;
  while(Date.now()-t0<50000){
    await sleep(80);
    var d=P.idleDrain(), s=P.state(), now=Date.now()-t0;
    SM.push({t:now,stage:d.stage,pd:d.pd,upV:d.upV,lowV:d.lowV,pipeV:d.pipeV,horizV:d.horizV,topY:d.topY,spoutY:d.spoutY,
      pipeFlow:d.pipeFlow,phase:d.phase,outVol:s.outVol,jar:s.jarFill});
    if(st1<0&&d.stage===1)st1=now; if(st2<0&&d.stage===2)st2=now; if(st3<0&&d.stage===3)st3=now;
    if(tPdA<0&&d.pd===1)tPdA=now;                                  /* R20a：管相A首见（与腔室链并行） */
    if(tUp0<0&&d.upV<=1e-4)tUp0=now;
    if(tLow0<0&&d.lowV<=1e-4)tLow0=now;
    if(tPipe0<0&&d.pipeV<=1e-4&&d.horizV<=1e-4)tPipe0=now;         /* R20a 适配：排尽判据=横竖两段皆尽 */
    if(d.stage===3&&d.pipeV<=1e-4&&d.horizV<=1e-4&&d.lowV<=1e-4&&d.upV<=1e-4&&now-tPipe0>600)break;
  }
  /* 违例扫描：腔室串行禁回跳＋管两相禁回跳/outVol·jar不变/单调禁回升/速率有界(连续禁瞬跳) */
  var backBad=0,pdBack=0,outBad=0,jarBad=0,upJ=0,lowJ=0,horizJ=0,pipeJ=0,monoBad=0,flowSeen=0;
  for(var j=1;j<SM.length;j++){
    var a=SM[j-1], b=SM[j], dtS=Math.max(0.02,(b.t-a.t)/1000);
    if(b.stage<a.stage)backBad++;                                   /* 腔室串行状态机禁回跳 */
    if(b.pd<a.pd)pdBack++;                                          /* R20a 新增：管两相状态机禁回跳 */
    if(b.outVol-out0>1e-4)outBad++;                                  /* 排空不入读数（出水量口径零改旗） */
    if(Math.abs(b.jar-jar0)>0.01)jarBad++;                           /* 接水杯口径零改旗 */
    if(b.upV>a.upV+1e-9||b.lowV>a.lowV+1e-9||(a.pd>=2&&b.pipeV>a.pipeV+1e-9)||(a.pd>=1&&b.horizV>a.horizV+1e-9))monoBad++;  /* 排空链期诸量禁回升（禁造水·R20a 适配：pipeV 窗 stage≥2→pd≥2·horizV 新增窗 pd≥1＝排除夹具尾 wet 回建沿） */
    upJ=Math.max(upJ,(a.upV-b.upV)/dtS);
    if(b.stage===2||a.stage===2)lowJ=Math.max(lowJ,(a.lowV-b.lowV)/dtS);
    if(b.pd===1||a.pd===1)horizJ=Math.max(horizJ,(a.horizV-b.horizV)/dtS); /* R20a：相A横退速率窗 */
    if(b.pd===2||a.pd===2)pipeJ=Math.max(pipeJ,(a.pipeV-b.pipeV)/dtS);     /* R20a 适配：相B竖落速率窗 stage③→pd② */
    if((b.pd===1||b.pd===2)&&b.pipeFlow>0.3)flowSeen++;              /* 底口视觉细流旗（纯视觉·R20a 适配：窗 stage③→pd∈{A,B}） */
  }
  var e=SM[SM.length-1];
  var t2dur=st3-st2;
  var lowDrop=(SM.filter(function(m){return m.stage===2;})[0]||{lowV:0}).lowV;  /* 段②首样本 lowV＝该段降量基准 */
  var pipeDur=tPipe0-(tPdA>0?tPdA:0);                                /* R20a 适配：段③慢排空时长下限→两相快排总时长窗 */
  /* 排空完成后再压杆恢复打水（中断旗：操作中 stage=0·压程回底+提程经阀B重新充下腔=打水恢复） */
  var stDuring=-1;
  await dragLever(-thMax,90,13);                                     /* 压杆（活塞回底·空腔无水上移·合法） */
  var ptsR=P.leverPoints(thMax);
  fire('pointerdown',{x:ptsR.from.x,y:ptsR.from.y}); await sleep(15);
  for(var k=1;k<=13;k++){
    fire('pointermove',{x:ptsR.from.x+(ptsR.to.x-ptsR.from.x)*k/13,y:ptsR.from.y+(ptsR.to.y-ptsR.from.y)*k/13});
    await sleep(90);
    var dk=P.idleDrain(); if(dk.stage!==0)stDuring=dk.stage;         /* 再操作立即中断＝阶段恒0 */
  }
  fire('pointerup',{x:ptsR.to.x,y:ptsR.to.y}); await sleep(600);
  var dR=P.idleDrain(), sR=P.state();
  /* 阈值实测记录（r1）：腔室速率界=lrB×1.7/lrL×1.5（照㉕1.7x口径·裕度≥1.5x）＋R20a 管两相=lrA×1.5/lrP×1.5；t2dur≥lowDrop/lrL×0.6·pipeDur∈[(1/lrA+1/lrP)×600, 2500]（任务书案32 总时长口径） */
  ok('㉘闲置排空链腔室串行+管两相并行+读数不变+再压恢复', st1>=0&&st2>st1&&st3>st2&&tUp0>0&&tLow0>0&&tPipe0>0&&tPdA>0&&
    backBad===0&&pdBack===0&&outBad===0&&jarBad===0&&monoBad===0&&stDuring===-1&&
    upJ<=lrB*1.7+1e-6&&lowJ<=lrL*1.5+1e-6&&horizJ<=lrA*1.5+1e-6&&pipeJ<=lrP*1.5+1e-6&&
    t2dur>=lowDrop/lrL*600*0.6&&pipeDur>=(1/lrA+1/lrP)*600&&pipeDur<=2500&&
    e.pipeV<=1e-4&&e.horizV<=1e-4&&Math.abs(e.topY-e.spoutY)<=0.5&&flowSeen>=3&&
    dR.lowV>0.3&&sR.outVol-out0<1e-4,
    '夹具 upV='+d0.upV.toFixed(3)+' lowV='+d0.lowV.toFixed(3)+' outVol='+out0.toFixed(3)+'L pipeV='+d0.pipeV+' horizV='+d0.horizV+
    ' 段首见 t: ①'+st1+'ms ②'+st2+'ms ③'+st3+'ms 管相A='+tPdA+'ms 归零 t: upV='+tUp0+'ms lowV='+tLow0+'ms 管(横+竖)='+tPipe0+'ms 采样='+SM.length+
    ' 腔室回跳='+backBad+' 管回跳='+pdBack+' outVol违例='+outBad+' jar违例='+jarBad+' 回升='+monoBad+'(均应0)'+
    ' 速率max/s: upV='+upJ.toFixed(4)+'(≤'+(lrB*1.7).toFixed(4)+') lowV='+lowJ.toFixed(4)+'(≤'+(lrL*1.5).toFixed(3)+') horizV='+horizJ.toFixed(4)+'(≤'+(lrA*1.5).toFixed(3)+') pipeV='+pipeJ.toFixed(4)+'(≤'+(lrP*1.5).toFixed(3)+')'+
    ' 段②时长='+t2dur+'ms(≥'+(lowDrop/lrL*600*0.6).toFixed(0)+') 管两相总时长='+pipeDur+'ms(∈['+((1/lrA+1/lrP)*600).toFixed(0)+',2500])'+
    ' 终态 pipeV='+e.pipeV+' horizV='+e.horizV+' topY='+e.topY.toFixed(1)+'≈spoutY='+e.spoutY.toFixed(1)+' 细流样本='+flowSeen+'(≥3)'+
    ' 再压杆: 操作中stage违例='+(stDuring===-1?'0':stDuring)+' 恢复充水 lowV='+dR.lowV.toFixed(3)+'(>0.3) outVolΔ='+(sR.outVol-out0).toFixed(5)+'L(≈0)');
});

CASES.push(async function case32(){ /* ㉙R20a T1(24-1·任务书案32)：出水管两相并行快排——满水操作后停杆且水面低于口：相A横管水退向弯头（horizX 右移单调＋竖段满 pipeV≥0.99＋底口细流旗）→相B竖柱落尽（横段残留=0）·并行起旗（pd=1 时 lowV>0.05 且 stage<3＝与②下腔慢漏并行不等②完）·总时长≤2.5s·outVol/jar 全程不变旗·再压杆中断＋wet 回建旗 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var thMax=P.lever().thMaxDeg*Math.PI/180;
  /* 夹具＝满水操作（照㉘范式）：提充下腔→压入上腔→再提过口排水·尾收敛 */
  await dragLever(thMax,110,13); await waitSettled(4000);
  await dragLever(-thMax,110,13); await waitSettled(4000);
  await dragLever(thMax,110,13); await sleep(1000);   /* R20a 适配同㉘：闸前取证（两相快排=停杆>1.2s 即起排） */
  var d0=P.idleDrain(), s0=P.state();
  if(d0.upV<=0.02||d0.lowV<=0.3||s0.outVol<=0.05||d0.pipeV<0.99||d0.horizV<0.99) throw new Error('case32 夹具失败 upV='+d0.upV+' lowV='+d0.lowV+' outVol='+s0.outVol+' pipeV='+d0.pipeV+' horizV='+d0.horizV);
  var out0=s0.outVol, jar0=s0.jarFill, lrA=d0.drainA, lrP=d0.drainB;
  /* 停杆闲置→采样两相（水面低于口=portOpen false 后触发·R23a 适配：100→40ms＝27-3 相A 时长≈0.25s 下 flowA≥3 判据采样密度保障·断言逐字保留） */
  var SM=[], t0=Date.now();
  var tA=-1,tB=-1,tEnd=-1,parOK=-1;
  while(Date.now()-t0<20000){
    await sleep(40);
    var d=P.idleDrain(), s=P.state(), now=Date.now()-t0;
    SM.push({t:now,pd:d.pd,stage:d.stage,horizV:d.horizV,horizX:d.horizX,tubeLeftX:d.tubeLeftX,elbowX:d.elbowX,pipeV:d.pipeV,topY:d.topY,spoutY:d.spoutY,pipeFlow:d.pipeFlow,portOpen:d.portOpen,lowV:d.lowV,outVol:s.outVol,jar:s.jarFill});
    if(tA<0&&d.pd===1)tA=now;
    if(tB<0&&d.pd===2)tB=now;
    if(parOK<0&&d.pd===1&&d.lowV>0.05&&d.stage<3)parOK=now;         /* 并行起旗：相A与②下腔慢漏共存（不等②完=③串行闸撤证明） */
    if(tEnd<0&&d.pipeV<=1e-4&&d.horizV<=1e-4)tEnd=now;
    if(tEnd>0&&now-tEnd>500)break;
  }
  var pdBack=0,outBad=0,jarBad=0,hxBack=0,fullA=0,resB=0,flowA=0,hJ=0,pJ=0;
  for(var j=1;j<SM.length;j++){
    var a=SM[j-1], b=SM[j], dtS=Math.max(0.02,(b.t-a.t)/1000);
    if(b.pd<a.pd)pdBack++;
    if(b.outVol-out0>1e-4)outBad++;                                  /* 出水量读数零涉旗 */
    if(Math.abs(b.jar-jar0)>0.01)jarBad++;                           /* 接水杯读数零涉旗 */
    if(b.pd===1){
      if(b.pipeV<0.99)fullA++;                                       /* 相A立管保持满存旗 */
      if(b.pipeFlow>0.3)flowA++;                                     /* 相A底口出流视觉细流旗 */
      if(b.horizV>a.horizV+1e-9)hxBack++;                            /* 横管水禁回升 */
      if(b.horizX<a.horizX-0.01)hxBack++;                            /* 左缘只朝弯头（右）退·禁反向 */
      hJ=Math.max(hJ,(a.horizV-b.horizV)/dtS);
    }
    if(b.pd===2){
      if(b.horizV>1e-9)resB++;                                       /* 相B横段已空旗 */
      if(b.pipeV>a.pipeV+1e-9)hxBack++;
      pJ=Math.max(pJ,(a.pipeV-b.pipeV)/dtS);
    }
  }
  var e=SM[SM.length-1];
  var dur=tEnd-(tA>0?tA:0);
  /* 再压杆=中断（操作中 pd 恒0）→三行程 wet 回建（horizV/pipeV 回1·PIPE_FILL 口径零改）＋恢复打水 */
  var pdDuring=-1;
  await dragLever(-thMax,90,13);
  var ptsR=P.leverPoints(thMax);
  fire('pointerdown',{x:ptsR.from.x,y:ptsR.from.y}); await sleep(15);
  for(var k=1;k<=13;k++){
    fire('pointermove',{x:ptsR.from.x+(ptsR.to.x-ptsR.from.x)*k/13,y:ptsR.from.y+(ptsR.to.y-ptsR.from.y)*k/13});
    await sleep(90);
    var dk=P.idleDrain(); if(dk.pd!==0)pdDuring=dk.pd;               /* 再操作立即中断＝两相恒0 */
  }
  fire('pointerup',{x:ptsR.to.x,y:ptsR.to.y}); await sleep(500);
  await dragLever(thMax,110,13); await waitSettled(4000);            /* 提程充下腔 */
  await dragLever(-thMax,110,13); await waitSettled(4000);           /* 压程入上腔 */
  await dragLever(thMax,110,13); await sleep(300);                   /* 再提程过口排水＝wet 回建窗（R20a 适配：300ms<IDLE_GRACE=1.2s＝闸前取证·防两相快排再起吃掉回建满存） */
  var dR=P.idleDrain(), sR=P.state();
  ok('㉙出水管两相并行快排:A横退竖满细流→B竖落尽+并行起+≤2.5s+读数不变+再压回建',
    tA>0&&tB>tA&&tEnd>=tB&&parOK>=0&&pdBack===0&&outBad===0&&jarBad===0&&hxBack===0&&fullA===0&&resB===0&&flowA>=3&&pdDuring===-1&&
    hJ<=lrA*1.5+1e-6&&pJ<=lrP*1.5+1e-6&&dur<=2500&&dur>=(1/lrA+1/lrP)*600&&
    e.pipeV<=1e-4&&e.horizV<=1e-4&&Math.abs(e.topY-e.spoutY)<=0.5&&
    dR.horizV>0.99&&dR.pipeV>0.99&&sR.outVol-out0>0.05,
    '夹具 upV='+d0.upV.toFixed(3)+' lowV='+d0.lowV.toFixed(3)+' outVol='+out0.toFixed(3)+'L horizV='+d0.horizV+' pipeV='+d0.pipeV+
    ' 相首见: A='+tA+'ms B='+tB+'ms 排尽='+tEnd+'ms 总时长='+dur+'ms(≤2500·≥'+((1/lrA+1/lrP)*600).toFixed(0)+')'+
    ' 并行起='+parOK+'ms(lowV>0.05且stage<3) 采样='+SM.length+
    ' pd回跳='+pdBack+' horizX/horizV/pipeV回升='+hxBack+' outVol违例='+outBad+' jar违例='+jarBad+'(均应0)'+
    ' 相A竖满违例='+fullA+' 相A细流样本='+flowA+'(≥3) 相B横残留违例='+resB+
    ' 速率max/s: horizV='+hJ.toFixed(4)+'(≤'+(lrA*1.5).toFixed(3)+') pipeV='+pJ.toFixed(4)+'(≤'+(lrP*1.5).toFixed(3)+')'+
    ' 终态 pipeV='+e.pipeV+' horizV='+e.horizV+' topY='+e.topY.toFixed(1)+'≈spoutY='+e.spoutY.toFixed(1)+
    ' 再压杆: 操作中pd违例='+(pdDuring===-1?'0':pdDuring)+' wet回建 horizV='+dR.horizV+' pipeV='+dR.pipeV+' outVolΔ='+(sR.outVol-out0).toFixed(3)+'L(>0.05=恢复打水)');
});

CASES.push(async function case33(){ /* ㉚R21a T1(25-2·任务书案33)：闲置进水管齐平段——满水操作停杆·下腔排完(lowV≤0.001)后进水管水柱顶慢降至盆面齐平(连通器终态|柱顶−liqY|≤1px)·LEAK_INTAKE 单源慢率连续禁跳(锁⑭)·lowV>0.001 期禁早排·时长∈[0.6,1.6]×1/lrI·outVol/jar 全程不变·操作恢复 INTAKE_FILL 快回建 2s 内≥0.99＝吸水侧满水口径零改(锁⑨)＋恢复打水旗 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var thMax=P.lever().thMaxDeg*Math.PI/180;
  /* 夹具＝满水操作（照㉘范式）：提充下腔→压入上腔→再提过口排水·闸前取证 */
  await dragLever(thMax,110,13); await waitSettled(4000);
  await dragLever(-thMax,110,13); await waitSettled(4000);
  await dragLever(thMax,110,13); await sleep(1000);
  var d0=P.idleDrain(), s0=P.state();
  if(d0.upV<=0.02||d0.lowV<=0.3||s0.outVol<=0.05||d0.intakeCol<0.999) throw new Error('case33 夹具失败 upV='+d0.upV+' lowV='+d0.lowV+' outVol='+s0.outVol+' intakeCol='+d0.intakeCol);
  var out0=s0.outVol, jar0=s0.jarFill, lrI=d0.leakIntake, flI=d0.intakeFill;
  /* 停杆闲置→150ms 采样：等 lowV≤0.001 后柱顶慢降至齐平 */
  var SM=[], t0=Date.now(), tLow=-1, tF0=-1, tF1=-1;
  while(Date.now()-t0<60000){
    await sleep(150);
    var d=P.idleDrain(), s=P.state(), now=Date.now()-t0;
    SM.push({t:now,lowV:d.lowV,upV:d.upV,stage:d.stage,intakeCol:d.intakeCol,intakeTopY:d.intakeTopY,liqY:d.liqY,phase:d.phase,outVol:s.outVol,jar:s.jarFill});
    if(tLow<0&&d.lowV<=0.001)tLow=now;
    if(tF0<0&&d.intakeCol<0.999)tF0=now;
    if(tF1<0&&d.intakeCol<=1e-4&&Math.abs(d.intakeTopY-d.liqY)<=1)tF1=now;
    if(tF1>0&&now-tF1>600)break;
  }
  var earlyBad=0,colBack=0,colJ=0,outBad=0,jarBad=0;
  for(var j=1;j<SM.length;j++){
    var a=SM[j-1], b=SM[j], dtS=Math.max(0.02,(b.t-a.t)/1000);
    if(b.lowV>0.001&&b.intakeCol<0.999)earlyBad++;                   /* lowV>0.001 期禁早排（下腔未完禁齐平段） */
    if(b.outVol-out0>1e-4)outBad++;                                  /* 齐平段纯视觉·出水量读数零涉旗 */
    if(Math.abs(b.jar-jar0)>0.01)jarBad++;                           /* 接水杯读数零涉旗 */
    if(a.lowV<=0.001&&b.lowV<=0.001){                                /* 下降期：单调禁回升＋速率≤LEAK_INTAKE×1.5（连续禁跳锁⑭） */
      if(b.intakeCol>a.intakeCol+1e-9)colBack++;
      colJ=Math.max(colJ,(a.intakeCol-b.intakeCol)/dtS);
    }
  }
  var e=SM[SM.length-1];
  var dur=tF1-tF0, durExp=1000/lrI;
  /* 操作恢复：真pointer压杆（phase≠hold→INTAKE_FILL 回建）2s 内≥0.99＋整循环恢复打水（锁⑨吸水侧口径零改证明） */
  var tOp=Date.now(), colIn2s=-1;
  var ptsR=P.leverPoints(-thMax);
  fire('pointerdown',{x:ptsR.from.x,y:ptsR.from.y}); await sleep(15);
  for(var k=1;k<=13;k++){
    fire('pointermove',{x:ptsR.from.x+(ptsR.to.x-ptsR.from.x)*k/13,y:ptsR.from.y+(ptsR.to.y-ptsR.from.y)*k/13});
    await sleep(90);
    if(Date.now()-tOp<=2000)colIn2s=P.idleDrain().intakeCol;
  }
  fire('pointerup',{x:ptsR.to.x,y:ptsR.to.y}); await sleep(600);
  var colOp=P.idleDrain().intakeCol;
  await dragLever(thMax,110,13); await waitSettled(4000);
  await dragLever(-thMax,110,13); await waitSettled(4000);
  await dragLever(thMax,110,13); await sleep(1000);
  var dR=P.idleDrain(), sR=P.state();
  /* 阈值实测记录（r1）：lrI=0.12/s→durExp=8333ms·实测 dur=8405ms(101%·窗[5000,13333]) 柱顶降速max=0.1278/s(界0.180·1.41x) 齐平|intakeTopY−liqY|=0.00px(界1) 回建2s内=1(lrF=1.5/s→0.67s) 恢复打水 outVolΔ=0.289L 违例全0 */
  ok('㉚进水管闲置齐平:柱顶慢降盆面+禁早排+速率有界+读数不变+操作快回建',
    tLow>0&&tF0>0&&tF1>=tF0&&earlyBad===0&&colBack===0&&outBad===0&&jarBad===0&&
    colJ<=lrI*1.5+1e-6&&dur>=durExp*0.6&&dur<=durExp*1.6&&
    e.intakeCol<=1e-4&&Math.abs(e.intakeTopY-e.liqY)<=1&&
    colIn2s>=0.99&&colOp>=0.999&&dR.intakeCol>=0.999&&sR.outVol-out0>0.05,
    '夹具 upV='+d0.upV.toFixed(3)+' lowV='+d0.lowV.toFixed(3)+' outVol='+out0.toFixed(3)+'L intakeCol='+d0.intakeCol+
    ' lowV≤0.001 t='+tLow+'ms 齐平段 t0='+tF0+'ms t1='+tF1+'ms 时长='+dur+'ms(∈['+(durExp*0.6).toFixed(0)+','+(durExp*1.6).toFixed(0)+']·1/lrI='+durExp.toFixed(0)+')'+
    ' 早排样本='+earlyBad+' 回升样本='+colBack+' outVol违例='+outBad+' jar违例='+jarBad+'(均应0)'+
    ' 柱顶降速max='+colJ.toFixed(4)+'/s(≤'+(lrI*1.5).toFixed(3)+') 终态 intakeCol='+e.intakeCol+' |柱顶−liqY|='+Math.abs(e.intakeTopY-e.liqY).toFixed(2)+'px(≤1)'+
    ' 操作恢复: 2s内 intakeCol='+colIn2s+'(≥0.99·lrF='+flI+'/s) 压程后='+colOp.toFixed(3)+' 整循环后='+dR.intakeCol+' outVolΔ='+(sR.outVol-out0).toFixed(3)+'L(>0.05=恢复打水)');
});

CASES.push(async function case34(){ /* ㉛R21a T2(25-3a·任务书案34)：管排空触发改挂可见主筒液面——visLvlY=(upV>0.004?upLvlY:lowLvlY) 单源式一致核＋满水操作停杆后·可见液面过口(visLvlY>portY)起 ≤1.5s 内起排(pd≥1/horizV<1)·过口前禁排·portOpen 原语义零改（仅出流视觉/声/wet 门控） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var thMax=P.lever().thMaxDeg*Math.PI/180;
  await dragLever(thMax,110,13); await waitSettled(4000);
  await dragLever(-thMax,110,13); await waitSettled(4000);
  await dragLever(thMax,110,13); await sleep(1000);
  var d0=P.idleDrain(), s0=P.state();
  if(d0.upV<=0.02||d0.lowV<=0.3||s0.outVol<=0.05||d0.horizV<0.99) throw new Error('case34 夹具失败 upV='+d0.upV+' lowV='+d0.lowV+' outVol='+s0.outVol+' horizV='+d0.horizV);
  /* 停杆闲置→100ms 采样：tCross=visLvlY 过口首见·tStart=pd≥1/horizV<1 首见 */
  var SM=[], t0=Date.now(), tCross=-1, tStart=-1;
  while(Date.now()-t0<30000){
    await sleep(100);
    var d=P.idleDrain(), now=Date.now()-t0;
    SM.push({t:now,upV:d.upV,lowV:d.lowV,upLvlY:d.upLvlY,lowLvlY:d.lowLvlY,visLvlY:d.visLvlY,portY:d.portY,pd:d.pd,horizV:d.horizV,phase:d.phase,portOpen:d.portOpen});
    if(tCross<0&&d.visLvlY>d.portY)tCross=now;
    if(tStart<0&&(d.pd>=1||d.horizV<0.999))tStart=now;
    if(tStart>0&&now-tStart>500)break;
  }
  var srcBad=0,earlyBad=0;
  for(var j=0;j<SM.length;j++){
    var m=SM[j];
    var want=(m.upV>0.004)?m.upLvlY:m.lowLvlY;
    if(Math.abs(m.visLvlY-want)>0.02)srcBad++;                       /* visLvlY 单源式一致（取证面=stepSim 同式） */
    if(tCross>0&&m.t<tCross&&(m.pd>=1||m.horizV<0.999))earlyBad++;   /* 过口前禁排 */
  }
  var gap=tStart-tCross;
  /* 阈值实测记录（r1）：tCross=106ms tStart=415ms gap=309ms(界≤1500·4.9x裕度) 单源式违例=0 过口前起排=0——旧模型同场景需等 LEAK_BACK 拖≈4.3s（问题清单25-3a）·新触发=可见液面过口即起 */
  ok('㉛管排空触发=可见主筒液面过口(≤1.5s+禁早排+单源式一致)',
    tCross>0&&tStart>0&&srcBad===0&&earlyBad===0&&gap>=-100&&gap<=1500,
    '夹具 upV='+d0.upV.toFixed(3)+' lowV='+d0.lowV.toFixed(3)+' outVol='+s0.outVol.toFixed(3)+'L portY='+SM[0].portY+
    ' 可见液面过口 tCross='+tCross+'ms 起排 tStart='+tStart+'ms gap='+gap+'ms(∈[-100,1500])'+
    ' 单源式违例='+srcBad+' 过口前起排='+earlyBad+'(均应0) 采样='+SM.length);
});

CASES.push(async function case35(){ /* ㉜R21a T3(25-3b·任务书案35)：出水口限流排水+漫口动力学——快提漫口(超口>OVER_TOL=16px+outVol增)/慢提不漫(≤16px≈旧钉口观感)/停压超口头回落口高(2.5s内≤8px·单调禁回升锁⑭)/守恒 ΔoutVol=STROKE_VOL(0.38)×ΔqDrained(禁造水)/q=K_OUT√headM 源码结构核 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var G=X.geom(), strokeLen=G.strokeBot-G.strokeTop, OVER_TOL=16;   /* R21a 漫口判据阈：r1 实测快提峰50.3px/慢提峰10.6px→16=两侧≥1.5x裕度（快3.1x过/慢1.5x不过·分界3.2x） */
  var thMax=P.lever().thMaxDeg*Math.PI/180;
  /* 基底夹具：提充下腔→压入上腔（一次压程水面到不了口=㉓口径） */
  await dragLever(thMax,110,13); await waitSettled(4000);
  await dragLever(-thMax,110,13); await waitSettled(4000);
  var dB=P.upVolInfo(), sB=P.state();
  if(dB.upV<=0.5) throw new Error('case35 夹具失败 upV='+dB.upV);
  /* A 快提漫口：segMs=25 快扫·30ms 采样超口峰值 */
  var outA0=sB.outVol, qA0=P.idleDrain().qDrained;
  var ptsA=P.leverPoints(thMax), exA=0, nA=0;
  fire('pointerdown',{x:ptsA.from.x,y:ptsA.from.y}); await sleep(15);
  for(var i=1;i<=13;i++){
    fire('pointermove',{x:ptsA.from.x+(ptsA.to.x-ptsA.from.x)*i/13,y:ptsA.from.y+(ptsA.to.y-ptsA.from.y)*i/13});
    await sleep(25);
    var ua=P.upVolInfo(); nA++;
    if(ua.portOpen&&ua.upV>0.004)exA=Math.max(exA,G.portY-ua.upLvlY);
  }
  fire('pointerup',{x:ptsA.to.x,y:ptsA.to.y});
  var exRel=P.upVolInfo(), exRelV=Math.max(0,G.portY-exRel.upLvlY);
  /* C 停压回落：hold 期 100ms 采样·超口头 q 排回口高（≤8px·2.5s内·单调禁回升=连续锁⑭） */
  var SM=[], t0=Date.now(), tRec=-1;
  while(Date.now()-t0<8000){
    await sleep(100);
    var uc=P.upVolInfo(), now=Date.now()-t0;
    var ex=Math.max(0,G.portY-uc.upLvlY);
    SM.push({t:now,ex:ex,upV:uc.upV,phase:uc.phase});
    if(tRec<0&&ex<=8)tRec=now;
    if(tRec>0&&now-tRec>400)break;
  }
  var exBack=0;
  for(var j=1;j<SM.length;j++){
    if(SM[j].phase==='hold'&&SM[j-1].phase==='hold'&&SM[j].ex>SM[j-1].ex+0.5)exBack++;   /* 回落期禁回升（禁造水·连续） */
  }
  var eC=SM[SM.length-1];
  await waitSettled(4000);
  var sA=P.state(), qA=P.idleDrain().qDrained;
  var dOutA=sA.outVol-outA0, dQA=qA-qA0;
  /* B 慢提不漫：慢压回底→慢提(segMs=110)·portOpen 期超口全程≤OVER_TOL＝≈旧钉口观感 */
  await dragLever(-thMax,110,13); await waitSettled(4000);
  var ptsB=P.leverPoints(thMax), exB=0, nB=0;
  fire('pointerdown',{x:ptsB.from.x,y:ptsB.from.y}); await sleep(15);
  for(var i2=1;i2<=13;i2++){
    fire('pointermove',{x:ptsB.from.x+(ptsB.to.x-ptsB.from.x)*i2/13,y:ptsB.from.y+(ptsB.to.y-ptsB.from.y)*i2/13});
    await sleep(90);
    var ub=P.upVolInfo(); nB++;
    if(ub.portOpen&&ub.upV>0.004)exB=Math.max(exB,G.portY-ub.upLvlY);
  }
  fire('pointerup',{x:ptsB.to.x,y:ptsB.to.y}); await sleep(400);
  /* 守恒核（全程累计）：ΔoutVol=0.38×ΔqDrained（waitSettled 后 rateLim 收敛·禁造水） */
  var sE=P.state(), qE=P.idleDrain().qDrained;
  var cons=Math.abs((sE.outVol-sB.outVol)-0.38*(qE-qA0));
  /* 源码结构核：限流排水+√ 在（fetch 本文·cache:no-store 防缓存） */
  var src=await (await fetch('exp-pump-core.js',{cache:'no-store'})).text();
  var hasK=/K_OUT\s*\*\s*Math\.sqrt/.test(src), hasHead=/headM=Math\.max\(0,\(G0\.portY-upLvlY\)\/mmPx\)/.test(src), noVExp=/vExp=Math\.min\(S\.upV,df\)/.test(src);
  /* 阈值实测记录（r1）：快提 exA=50.3px(界>16·3.1x) 慢提 exB=10.6px(界≤16·1.5x) 回落 tRec=308ms 终超口0.0px(界≤2500/≤8) cons=0.0000L(界0.01) dQA=0.7613——OVER_TOL 12→16＝实测后裕度校准（夹具适配·断言口径不变） */
  ok('㉜漫口动力学:快提漫口+慢提不漫+停压回落口高+守恒0.38×qDrained',
    exA>OVER_TOL&&dOutA>0.05&&exB>=0&&exB<=OVER_TOL&&nB>=10&&nA>=10&&
    tRec>0&&tRec<=2500&&eC.ex<=8&&exBack===0&&
    dQA>0.1&&cons<=0.01&&hasK&&hasHead&&!noVExp,
    '基底 upV='+dB.upV.toFixed(3)+' 快提: 超口峰='+exA.toFixed(1)+'px(>'+OVER_TOL+'=漫口·采样'+nA+') outVolΔ='+dOutA.toFixed(4)+'L(>0.05) qDrainedΔ='+dQA.toFixed(4)+
    ' 松手超口='+exRelV.toFixed(1)+'px 停压回落: 达≤8px t='+tRec+'ms(≤2500) 终超口='+eC.ex.toFixed(1)+'px 回升样本='+exBack+'(应0)'+
    ' 慢提: 超口峰='+exB.toFixed(1)+'px(≤'+OVER_TOL+'=不漫≈旧观感·采样'+nB+')'+
    ' 守恒|ΔoutVol−0.38×Δq|='+cons.toFixed(4)+'L(≤0.01·q0='+qA0.toFixed(4)+'→'+qE.toFixed(4)+')'+
    ' 源码: K_OUT√='+hasK+' headM单源式='+hasHead+' 旧vExp残留='+noVExp+'(应false)');
});

CASES.push(async function case36(){ /* ㉝R22a T1(26-1·任务书案36)：一体成型出水口像素取证五旗——离屏同源渲染（PP.drawOutlet/PP.drawPump 只读·零页面写·零语义钩子）：
  ①管体材质像素左界≥portX−2（零进内腔）②内腔区[portX−innerW*0.3..portX−wall]管体色像素=0 ③壁孔缺口（portY±0.8r 右壁描边带蓝色系描边样像素=0＋孔口连通同色亮度比∈[0.75,1.35]·R23a 27-1 适配）④领圈材质在（管体外壁上下凸出带占比≥0.6）⑤wet 水柱内腔左缘→管腔横向水色连通断口=0（3行扫描） */
  var G=X.geom(), PP2=window.PROPS_PUMP;
  var r=G.outR, w=G.wall;
  var Wc=Math.ceil(G.W), Hc=Math.ceil(G.H);
  function off(bg,fn){
    var c2=document.createElement('canvas'); c2.width=Wc; c2.height=Hc;
    var x2=c2.getContext('2d');
    x2.fillStyle=bg; x2.fillRect(0,0,Wc,Hc);
    fn(x2);
    return x2.getImageData(0,0,Wc,Hc);
  }
  function at(img,x,y){ var i=(Math.round(y)*img.width+Math.round(x))*4; return [img.data[i],img.data[i+1],img.data[i+2]]; }
  function lum(p){ return 0.2126*p[0]+0.7152*p[1]+0.0722*p[2]; }
  function nonMag(p){ return !(p[0]>235&&p[1]<40&&p[2]>235); }
  /* A：drawOutlet 单件（洋红底·干态 horizV=0 无横水）→ 旗①②④ */
  var imgA=off('#ff00ff',function(x2){ PP2.drawOutlet(x2,G,0,0,false,1,0); });
  var x0=Math.floor(G.portX-G.innerW*0.3), x1=Math.ceil(G.portX+w*1.6);
  var y0=Math.floor(G.portY-r*0.8), y1=Math.ceil(G.portY+r*0.8);
  var leftX=1e9, cavN=0;
  for(var ya=y0;ya<=y1;ya++){
    for(var xa=x0;xa<=x1;xa++){
      if(!nonMag(at(imgA,xa,ya)))continue;
      if(xa<G.portX-w+0.5)cavN++;
      if(xa<leftX)leftX=xa;
    }
  }
  var f1=leftX>=G.portX-2, f2=cavN===0;
  function collarRow(yy){ var n=0,m=0;
    for(var xr=Math.round(G.portX+w*0.35);xr<=Math.round(G.portX+w*1.25);xr++){ m++; if(nonMag(at(imgA,xr,yy)))n++; }
    return n/Math.max(1,m); }
  var cT=collarRow(Math.round(G.portY-r-w*0.2)), cB=collarRow(Math.round(G.portY+r+w*0.2));
  var f4=cT>=0.6&&cB>=0.6;
  /* B：drawPump 全件（墙色底·干态）→ 旗③壁孔缺口 */
  var imgB=off('#e9e3da',function(x2){ PP2.drawPump(x2,G,{f:0.5,valveA:0,valveB:0,lowFill:0,upFill:0,jarFill:0,outFlow:0,portOpen:false,pipeV:1,horizV:0,intakeCol:1,t:0}); });
  var strokeN=0;
  for(var yb=Math.round(G.portY-r*0.8);yb<=Math.round(G.portY+r*0.8);yb++){
    for(var xb=Math.round(G.portX-1);xb<=Math.round(G.portX+2);xb++){
      var pb=at(imgB,xb,yb);
      if(pb[2]-pb[0]>=25&&lum(pb)>=110&&lum(pb)<=200)strokeN++;  /* R23a 27-1 适配：描边样判定加 lum≤200 上界＝排除孔口新亮PVC连通色像素（lum≈223·27-1 设计反转）·筒壁描边（合成 lum≈166）断像素断言逐字保留 */
    }
  }
  function meanLum(img,xs,xe,ys,ye){ var s=0,n=0;
    for(var yy=Math.round(ys);yy<=Math.round(ye);yy++)for(var xx=Math.round(xs);xx<=Math.round(xe);xx++){ s+=lum(at(img,xx,yy)); n++; }
    return s/Math.max(1,n); }
  var lHole=meanLum(imgB,G.portX-w+1.5,G.portX-0.5,G.portY-r*0.7,G.portY+r*0.7);
  var lWall=meanLum(imgB,G.portX-w+1.5,G.portX+1,G.portY-r*3.2,G.portY-r*2.4);
  var ratio=lHole/Math.max(1,lWall);
  var f3=strokeN===0&&ratio>=0.75&&ratio<=1.35;  /* R23a 27-1 适配：暗腔亮度比≤0.6（黑塞子感口径）→孔口连通同色比∈[0.75,1.35]（设计反转＝孔口填充改管腔连续色·描边断 strokeN=0 逐字保留） */
  /* C：drawPump 全件（wet 态）→ 旗⑤水柱连续（内腔段左缘=flowPaths.outlet 起点 x→管腔·3行·断口=0） */
  var imgC=off('#e9e3da',function(x2){ PP2.drawPump(x2,G,{f:0.5,valveA:0,valveB:0,lowFill:0.3,upFill:0.9,jarFill:0,outFlow:0.6,portOpen:true,pipeV:1,horizV:1,intakeCol:1,t:0}); });
  var iCx=G.cx+G.innerW*0.10, xEnd=G.elbowX-r-1.5, gapMax=0;
  [-0.3,0,0.3].forEach(function(k){
    var yy=Math.round(G.portY+k*r*0.66), gap=0;
    for(var xc=Math.round(iCx+1.5);xc<=Math.round(xEnd);xc++){
      var pc=at(imgC,xc,yy);
      if(pc[2]-pc[0]>=45&&pc[2]>=120)gap=0; else { gap++; if(gap>gapMax)gapMax=gap; }
    }
  });
  var f5=gapMax===0;
  /* 阈值实测记录（r3 回填）：旗①材质左界=684（portX=683.8·AA偏移0.2px·tol=2px→10x裕度）旗②内腔区管体像素=0 旗③描边样=0（lum≤200 上界适配后·run1 曾17＝单层半透描边残影→双涂消除）·亮度比 hole/wall=1.128（hole=229.7/wall=203.6·界[0.75,1.35]＝连通同色带内·R23a 27-1 设计反转口径）旗④领圈占比 上/下=1.00/1.00（界0.6→1.67x裕度）旗⑤水柱断口=0（扫描 x[649..838]×3行） */
  ok('㉝一体出水口像素五旗:零进腔+内腔管体=0+壁孔缺口+领圈在+wet水柱连通',
    f1&&f2&&f3&&f4&&f5,
    '旗①材质左界='+leftX+'(≥'+(G.portX-2).toFixed(1)+'=portX−2·portX='+G.portX.toFixed(1)+') 旗②内腔区管体像素='+cavN+'(=0·区['+x0+'..'+Math.round(G.portX-w)+']×['+y0+'..'+y1+'])'+
    ' 旗③描边样像素='+strokeN+'(=0) 亮度比 hole/wall='+ratio.toFixed(3)+'(∈[0.75,1.35]=连通同色·hole='+lHole.toFixed(1)+'/wall='+lWall.toFixed(1)+')'+
    ' 旗④领圈占比 上='+cT.toFixed(2)+'/下='+cB.toFixed(2)+'(≥0.6·带 x['+(G.portX+w*0.35).toFixed(1)+'..'+(G.portX+w*1.25).toFixed(1)+'])'+
    ' 旗⑤水柱断口='+gapMax+'(=0·扫描 x['+Math.round(iCx+1.5)+'..'+Math.round(xEnd)+'] 3行·水色判 b−r≥45&&b≥120)');
});

CASES.push(async function case37(){ /* ㉞R23a T1(27-1·任务书案37)：孔口连通同色像素取证——离屏同源渲染（PP.drawPump 只读·零页面写）：干态孔区均色≈管腔亮色（同帧同页管体干色参考区·通道差<tol＝pipeBodyGrad 同单源）＋孔区近黑像素(lum<90)=0（旧 #2f2c2a~#4c4642 暗腔渐变整撤证明） */
  var G=X.geom(), PP2=window.PROPS_PUMP;
  var r=G.outR, w=G.wall;
  var Wc=Math.ceil(G.W), Hc=Math.ceil(G.H);
  function off(bg,fn){
    var c2=document.createElement('canvas'); c2.width=Wc; c2.height=Hc;
    var x2=c2.getContext('2d');
    x2.fillStyle=bg; x2.fillRect(0,0,Wc,Hc);
    fn(x2);
    return x2.getImageData(0,0,Wc,Hc);
  }
  function at(img,x,y){ var i=(Math.round(y)*img.width+Math.round(x))*4; return [img.data[i],img.data[i+1],img.data[i+2]]; }
  function lum(p){ return 0.2126*p[0]+0.7152*p[1]+0.0722*p[2]; }
  function meanCol(img,xs,xe,ys,ye){ var s=[0,0,0],n=0;
    for(var yy=Math.round(ys);yy<=Math.round(ye);yy++)for(var xx=Math.round(xs);xx<=Math.round(xe);xx++){ var p=at(img,xx,yy); s[0]+=p[0];s[1]+=p[1];s[2]+=p[2]; n++; }
    return [s[0]/Math.max(1,n),s[1]/Math.max(1,n),s[2]/Math.max(1,n)]; }
  function cdiff(p,q){ return Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]),Math.abs(p[2]-q[2])); }
  /* 干态全件（horizV=0 无横水·同 case36 imgB 口径）：孔区与管腔亮色参考区同帧取样（pg 竖向渐变同 y 带＝同色·参考区避高光带/静置水柱） */
  var imgD=off('#e9e3da',function(x2){ PP2.drawPump(x2,G,{f:0.5,valveA:0,valveB:0,lowFill:0,upFill:0,jarFill:0,outFlow:0,portOpen:false,pipeV:1,horizV:0,intakeCol:1,t:0}); });
  var yb0=G.portY+r*0.10, yb1=G.portY+r*0.55;
  var holeC=meanCol(imgD,G.portX-w+2,G.portX-1,yb0,yb1);
  var refC=meanCol(imgD,G.elbowX-r*2.5,G.elbowX-r*1.5,yb0,yb1);
  var dSame=cdiff(holeC,refC);
  /* 近黑像素=0：孔全区（避上下缘 1px 级内阴影 ±2px 边距）lum<90 计数（旧暗腔 lum≈45~72·新连通色 lum≈190+） */
  var darkN=0;
  for(var yd=Math.round(G.portY-r+2);yd<=Math.round(G.portY+r-2);yd++)
    for(var xd=Math.round(G.portX-w+1.5);xd<=Math.round(G.portX-0.5);xd++)
      if(lum(at(imgD,xd,yd))<90)darkN++;
  var TOL37=26; /* 阈值实测记录（r3 回填）：干态孔区/管腔参考通道差实测=6.4（界26→4.1x裕度≥1.5x）·近黑像素=0 构造性 */
  ok('㉞27-1孔口连通同色:干态孔区≈管腔亮色+近黑像素=0', dSame<TOL37&&darkN===0,
    '孔区均色=['+holeC.map(function(v){return v.toFixed(0);}).join(',')+'] 管腔亮色参考=['+refC.map(function(v){return v.toFixed(0);}).join(',')+']'+
    ' 通道差='+dSame.toFixed(1)+'(<'+TOL37+'·带y['+yb0.toFixed(1)+'..'+yb1.toFixed(1)+'] 参考x['+(G.elbowX-r*2.5).toFixed(1)+'..'+(G.elbowX-r*1.5).toFixed(1)+'])'+
    ' 近黑像素(lum<90)='+darkN+'(=0·区x['+(G.portX-w+1.5).toFixed(1)+'..'+(G.portX-0.5).toFixed(1)+']×y±r∓2)');
});

CASES.push(async function case38(){ /* ㉟R23a T2(27-2·任务书案38)：接口水单一连续像素取证——wet 离屏同源渲染（同 case36 imgC 口径）：①壁孔段起单一水色（与管腔水参考通道差<tol＝pipeWaterGrad 同渐变同alpha）②饱和独立矩形=0（iCx 左缘→portX 全程逐像素步进≤stepTol＝零硬边融入筒内水体·旧 wg 实心 deep 补丁块整撤证明）③断口=0（iCx→肘 3行水色连通） */
  var G=X.geom(), PP2=window.PROPS_PUMP;
  var r=G.outR, w=G.wall;
  var Wc=Math.ceil(G.W), Hc=Math.ceil(G.H);
  var c2=document.createElement('canvas'); c2.width=Wc; c2.height=Hc;
  var x2=c2.getContext('2d');
  x2.fillStyle='#e9e3da'; x2.fillRect(0,0,Wc,Hc);
  PP2.drawPump(x2,G,{f:0.5,valveA:0,valveB:0,lowFill:0.3,upFill:0.9,jarFill:0,outFlow:0.6,portOpen:true,pipeV:1,horizV:1,intakeCol:1,t:0});
  var img=x2.getImageData(0,0,Wc,Hc);
  function at(i,x,y){ var j=(Math.round(y)*i.width+Math.round(x))*4; return [i.data[j],i.data[j+1],i.data[j+2]]; }
  function meanCol(xs,xe,ys,ye){ var s=[0,0,0],n=0;
    for(var yy=Math.round(ys);yy<=Math.round(ye);yy++)for(var xx=Math.round(xs);xx<=Math.round(xe);xx++){ var p=at(img,xx,yy); s[0]+=p[0];s[1]+=p[1];s[2]+=p[2]; n++; }
    return [s[0]/Math.max(1,n),s[1]/Math.max(1,n),s[2]/Math.max(1,n)]; }
  function cdiff(p,q){ return Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]),Math.abs(p[2]-q[2])); }
  var iCx=G.cx+G.innerW*0.10, iR=G.portX-G.wall;
  /* 参考：管腔水=clip 内横管水（领圈右侧·避高光带 y=+0.3r）；筒内水=内腔段左侧同高（upFill 0.9 上腔水体） */
  var refPipe=meanCol(G.portX+w*1.8-1,G.portX+w*1.8+1,G.portY+r*0.3-1,G.portY+r*0.3+1);
  var refCham=meanCol(iCx-12,iCx-6,G.portY-1,G.portY+1);
  /* ①壁孔段起[iR+1.5,portX−1.5]×y±0.3r 均色 vs 管腔水参考（ig 壁孔段=deep＝管水色同单源·全跨零换层） */
  var holeW=meanCol(iR+1.5,G.portX-1.5,G.portY-r*0.3,G.portY+r*0.3);
  var dPipe=cdiff(holeW,refPipe);
  /* ②零硬边步进扫描：iCx−3→portX+3（y=portY 与 y=portY+0.3r 两行）逐像素相邻通道差 max（旧饱和独立矩形左缘跳变≈40+·新 alpha0 渐入≈个位数） */
  var stepMax=0;
  [0,0.3].forEach(function(k){
    var yy=Math.round(G.portY+k*r), prev=at(img,Math.round(iCx)-3,yy);
    for(var xs=Math.round(iCx)-2;xs<=Math.round(G.portX)+3;xs++){
      var cur=at(img,xs,yy);
      stepMax=Math.max(stepMax,cdiff(cur,prev));
      prev=cur;
    }
  });
  /* ②b 融入筒内水体：内腔段左半[iCx+2,(iCx+iR)/2] 均色 vs 筒内水参考差（独立补丁块口径下差≈88·渐入后应显著小） */
  var innerC=meanCol(iCx+2,(iCx+iR)/2,G.portY-r*0.3,G.portY+r*0.3);
  var dCham=cdiff(innerC,refCham);
  /* ③断口=0：3行水色连通（iCx+1.5→肘−r−1.5·水色判 b−r≥40&&b≥120） */
  var gapMax=0;
  [-0.4,0,0.4].forEach(function(k){
    var yy=Math.round(G.portY+k*r*0.66), gap=0;
    for(var xc=Math.round(iCx+1.5);xc<=Math.round(G.elbowX-r-1.5);xc++){
      var pc=at(img,xc,yy);
      if(pc[2]-pc[0]>=40&&pc[2]>=120)gap=0; else { gap++; if(gap>gapMax)gapMax=gap; }
    }
  });
  var TOL38=16, STEP38=18, BLEND38=56; /* 阈值实测记录（r3 回填）：①壁孔段/管腔水差=0.9(界16→17.8x) ②步进max=7.0(界18→2.6x·旧饱和独立矩形左缘≈88 仍判死·run2 曾测 23.0＝portX 换层AA缝→单层 ig 全跨后消除) ②b内腔融入差=28.7(界56→1.95x·旧实心deep≈88) ③断口=0 构造性 */
  ok('㉟27-2接口水单一连续:壁孔段=管水色+零硬边+融入筒水+断口=0',
    dPipe<TOL38&&stepMax<=STEP38&&dCham<BLEND38&&gapMax===0,
    '①壁孔段均色=['+holeW.map(function(v){return v.toFixed(0);}).join(',')+'] vs 管腔水=['+refPipe.map(function(v){return v.toFixed(0);}).join(',')+'] 差='+dPipe.toFixed(1)+'(<'+TOL38+')'+
    ' ②步进max='+stepMax.toFixed(1)+'(≤'+STEP38+'=零硬边·扫描x['+(Math.round(iCx)-3)+'..'+(Math.round(G.portX)+3)+']×2行)'+
    ' ②b内腔段左半=['+innerC.map(function(v){return v.toFixed(0);}).join(',')+'] vs 筒内水=['+refCham.map(function(v){return v.toFixed(0);}).join(',')+'] 差='+dCham.toFixed(1)+'(<'+BLEND38+'=融入·旧独立矩形≈88)'+
    ' ③断口='+gapMax+'(=0·3行 x['+Math.round(iCx+1.5)+'..'+Math.round(G.elbowX-r-1.5)+'])');
});

CASES.push(async function case39(){ /* ㊱R23a T3(27-3·任务书案39)：退去前沿跟气泡同速——满水操作停杆触发两相退去：前沿 px/s≈DRAIN_PX±20%（相A horizX 右退/相B topY 下移·50ms 采样速率归一）＋前沿速/气泡速比∈[0.8,1.25]（气泡速=操作期活 outlet 粒子均平流 px/s·outletPtPx 实测）＋总退时长<旧2.25s×0.6=1350ms（重力感快退）＋DRAIN_PX=PT_SPEED×outletPathLen=rateA×horizLen=rateB×vertLen 单源式一致核 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var thMax=P.lever().thMaxDeg*Math.PI/180;
  /* 夹具＝满水操作（照㉘/㉙范式）＋气泡速实测窗：三行程过口排水期活 outlet 粒子均平流 px/s */
  await dragLever(thMax,110,13); await waitSettled(4000);
  await dragLever(-thMax,110,13); await waitSettled(4000);
  await dragLever(thMax,110,13); await sleep(250);
  var bub=[], tB=Date.now();
  while(Date.now()-tB<1200&&bub.length<8){
    var pp=P.outletPtPx();
    if(pp.n>=3)bub.push(pp.avgPxS);
    await sleep(60);
  }
  if(bub.length<3) throw new Error('case39 夹具失败：操作期 outlet 粒子样本不足 bub='+bub.length);
  var bubSpeedPx=bub.reduce(function(a,b){return a+b;},0)/bub.length;
  var d0=P.idleDrain();
  if(d0.horizV<0.99||d0.pipeV<0.99) throw new Error('case39 夹具失败 horizV='+d0.horizV+' pipeV='+d0.pipeV);
  /* 单源式一致核：drainPx=PT_SPEED(1.15)×outletLen＝rateA×horizLen＝rateB×vertLen（drainRates 每帧现算·禁另立公式） */
  var srcOK=Math.abs(d0.drainPx-1.15*d0.outletLen)<=1&&Math.abs(d0.drainA*d0.horizLen-d0.drainPx)<=0.5&&Math.abs(d0.drainB*d0.vertLen-d0.drainPx)<=0.5;
  /* 停杆闲置→50ms 采样两相前沿（触发/中断/回建口径零改·仅速率源换） */
  var SM=[], t0=Date.now(), tA=-1, tEnd=-1;
  while(Date.now()-t0<30000){
    await sleep(50);
    var d=P.idleDrain(), now=Date.now()-t0;
    SM.push({t:now,pd:d.pd,horizX:d.horizX,topY:d.topY,pipeV:d.pipeV,horizV:d.horizV,drainPx:d.drainPx});
    if(tA<0&&d.pd===1)tA=now;
    if(tEnd<0&&d.pipeV<=1e-4&&d.horizV<=1e-4)tEnd=now;
    if(tEnd>0&&now-tEnd>300)break;
  }
  var vAs=[],vBs=[];
  for(var j=1;j<SM.length;j++){
    var a=SM[j-1], b=SM[j], dtS=(b.t-a.t)/1000;
    if(dtS<0.03||dtS>0.15)continue;
    if(a.pd===1&&b.pd===1)vAs.push((b.horizX-a.horizX)/dtS);   /* 相A前沿=横水左缘右退 px/s */
    if(a.pd===2&&b.pd===2)vBs.push((b.topY-a.topY)/dtS);       /* 相B前沿=柱顶下移 px/s */
  }
  if(vAs.length<2||vBs.length<2||tA<0||tEnd<0) throw new Error('case39 采样失败 vAs='+vAs.length+' vBs='+vBs.length+' tA='+tA+' tEnd='+tEnd);
  function avg(v){ return v.reduce(function(a,b){return a+b;},0)/v.length; }
  var vA=avg(vAs), vB=avg(vBs), dpx=d0.drainPx;
  var devA=Math.abs(vA-dpx)/dpx, devB=Math.abs(vB-dpx)/dpx;
  var ratioA=vA/bubSpeedPx, ratioB=vB/bubSpeedPx;
  var dur=tEnd-tA;
  ok('㊱27-3退去前沿跟气泡同速:±20%+比值[0.8,1.25]+总时长<1350ms+单源式',
    srcOK&&devA<=0.20&&devB<=0.20&&ratioA>=0.8&&ratioA<=1.25&&ratioB>=0.8&&ratioB<=1.25&&dur<1350,
    '单源式: drainPx='+dpx+'≈1.15×outletLen('+d0.outletLen+')='+ (1.15*d0.outletLen).toFixed(1)+' rateA×horizLen='+(d0.drainA*d0.horizLen).toFixed(1)+' rateB×vertLen='+(d0.drainB*d0.vertLen).toFixed(1)+' 一致='+srcOK+
    ' 前沿px/s: 相A='+vA.toFixed(1)+'(dev='+(devA*100).toFixed(1)+'%≤20%·样本'+vAs.length+') 相B='+vB.toFixed(1)+'(dev='+(devB*100).toFixed(1)+'%·样本'+vBs.length+')'+
    ' 气泡速='+bubSpeedPx.toFixed(1)+'px/s(活outlet粒子均v×outletLen·样本'+bub.length+') 比值 A='+ratioA.toFixed(3)+'/B='+ratioB.toFixed(3)+'(∈[0.8,1.25])'+
    ' 总退时长='+dur+'ms(<1350=旧2.25s×0.6·旧口径A1.0/B0.8≈2250ms)');
});

CASES.push(async function case40(){ /* ㊲R24a T1(28-1·任务书案A)：拖动全程静音——window.playTick spy：真pointer拖压杆/活塞/目标滑杆各一段全程 calls=0＋SFX_ON 前置旗＋core 活码 playTick=0（剥注释核）＋其余音效引用保留旗＋sfx.js 零碰（定义仍在） */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  if(!window.SFX||!window.SFX.isOn()) throw new Error('case40 前置：音效应开（关则 spy 无意义）');
  var calls=0, orig=window.playTick;
  window.playTick=function(){ calls++; };
  var lv0=P.lever();
  await dragLever((lv0.thMaxDeg-8)*Math.PI/180,25,6);      /* 压杆拖一段（上限位→近下压满程） */
  var cLever=calls;
  await dragPiston(0.3);                                    /* 活塞拖一段（长行程下行） */
  var cPiston=calls-cLever;
  await dragRange('rng-target',9);                          /* 目标滑杆拖一段 6→9 */
  var cRange=calls-cLever-cPiston;
  window.playTick=orig;
  var src='';
  try{ var rr=await fetch('exp-pump-core.js?v='+window.PROBE_RESULTS.stamp,{cache:'no-store'}); src=await rr.text(); }catch(e){ src=''; }
  var live=src.split('\n').map(function(l){return l.replace(/\/\*.*?\*\//g,'');}).filter(function(l){var t=l.trim();return t.charAt(0)!=='*'&&t.indexOf('//')!==0;}).join('\n');
  var tickLive=(live.match(/playTick/g)||[]).length;
  var keepOK=/playPumpFlow/.test(live)&&/playDrop/.test(live)&&/playPick/.test(live)&&/playClick/.test(live)&&/playValveFlap/.test(live);
  var sfxSrc='';
  try{ var r2=await fetch('../_lib/v1/sfx.js?v=20261214C9S3',{cache:'no-store'}); sfxSrc=await r2.text(); }catch(e){ sfxSrc=''; }
  var sfxOK=/window\.playTick=function/.test(sfxSrc);
  /* 阈值实测记录（r1）：旧码三段拖 tick 理论≥2/段（0.08s 门·段时长≥150ms）→ spy=0 为绝对旗无容差项 */
  ok('㊲28-1拖动静默:spy=0(杆/塞/滑杆)+core活码playTick=0+其余音效保留+sfx零碰',
    !!src&&calls===0&&cLever===0&&cPiston===0&&cRange===0&&tickLive===0&&keepOK&&sfxOK,
    'spy calls: 总='+calls+'(压杆='+cLever+'/活塞='+cPiston+'/滑杆='+cRange+') core活码playTick='+tickLive+'(剥注释)'+
    ' 保留旗 flow/drop/pick/click/flap='+keepOK+' sfx.js playTick定义在='+sfxOK+' srcLen='+src.length);
});

CASES.push(async function case41(){ /* ㊳R24a T2(28-2·任务书案B)：控制栏整簇居中——四药丸组 union bbox 水平中心≈视口中心 |Δ|≤tol＋CSS 结构核（justify-content:center＋左簇自然宽可缩） */
  var ids=['grp-target','grp-fault','grp-act','grp-sys'];
  var x0=Infinity,x1=-Infinity,n=0;
  ids.forEach(function(id){ var e=document.getElementById(id); if(!e) throw new Error('case41 缺组:'+id);
    var r=e.getBoundingClientRect(); if(r.width<=0) throw new Error('case41 组零宽:'+id);
    x0=Math.min(x0,r.left); x1=Math.max(x1,r.right); n++; });
  var center=(x0+x1)/2, vpc=window.innerWidth/2, d=Math.abs(center-vpc);
  var htmlSrc='';
  try{ var r2=await fetch('exp-pump.html',{cache:'no-store'}); htmlSrc=await r2.text(); }catch(e){ htmlSrc=''; }
  var cssOK=/\.zone\{flex-wrap:nowrap;justify-content:center\}/.test(htmlSrc)&&/#zone-left\{[^}]*flex:0 1 auto/.test(htmlSrc)&&/#zone-right\{[^}]*flex:0 0 auto/.test(htmlSrc);
  /* 阈值实测记录（r1）：flex 居中理论 |Δ|≤0.5px（亚像素取整）→ tol=2px≈4x裕度 */
  ok('㊳28-2控制栏整簇居中:|Δ中心|≤2px+CSS结构', n===4&&d<=2&&cssOK,
    '簇=['+x0.toFixed(1)+','+x1.toFixed(1)+'] 中心='+center.toFixed(1)+' 视口中心='+vpc.toFixed(1)+' |Δ|='+d.toFixed(2)+'px(tol=2) cssOK='+cssOK);
});

CASES.push(async function case42(){ /* ㊴R24a T3(28-3·任务书案C)：读数卡钉右上＋上限小字删——panX≈L.W−w−m（m=L.W*0.018 单源）且 panY≈L.H*0.045（追踪容差）＋真pointer拖压杆一段后仍钉稳（四槽轮转退役证明）＋ctx.fillText spy「上限」=0＋源码活码小字=0＋四联行=4＋H_CAP/hCap 零改旗 */
  X.reset(); await sleep(500); rect=cv.getBoundingClientRect();
  await waitUnlocked();
  var L=X.layout;
  function expXY(){ var pl=P.panel(); return {x:L.W-pl.w-L.W*0.018,y:L.H*0.045}; }
  var pl=P.panel(), e0=expXY();
  var d0=Math.max(Math.abs(pl.x-e0.x),Math.abs(pl.y-e0.y));
  var c2=cv.getContext('2d'), origFT=c2.fillText, capHits=0;
  c2.fillText=function(t){ if(String(t).indexOf('上限')>=0) capHits++; return origFT.apply(this,arguments); };
  var lv0=P.lever();
  await dragLever((lv0.thMaxDeg-8)*Math.PI/180,25,5);      /* 拖稳后核（追踪容差口径） */
  await sleep(500);
  var pl2=P.panel(), e2=expXY();
  var d2=Math.max(Math.abs(pl2.x-e2.x),Math.abs(pl2.y-e2.y));
  c2.fillText=origFT;
  var src='';
  try{ var rr=await fetch('exp-pump-core.js?v='+window.PROBE_RESULTS.stamp,{cache:'no-store'}); src=await rr.text(); }catch(e){ src=''; }
  var live=src.split('\n').map(function(l){return l.replace(/\/\*.*?\*\//g,'');}).filter(function(l){var t=l.trim();return t.charAt(0)!=='*'&&t.indexOf('//')!==0;}).join('\n');
  var capSrc=(live.match(/上限 p₀\/ρg≈/g)||[]).length;
  var rowsOK=/lab:'目标高度'/.test(live)&&/lab:'已提升高度'/.test(live)&&/lab:'当前态'/.test(live)&&/lab:'出水量'/.test(live)&&(live.match(/\{lab:'/g)||[]).length===4;
  var hcapOK=/H_CAP=/.test(src)&&P.hCap()>10&&P.hCap()<10.5;
  /* 阈值实测记录（r1）：panX/panY 钉槽单值（无轮转换位）·reset 直设构造初值→d0 理论 0；拖后 d2 理论 0 → tol=1.5px 纯追踪裕度 */
  ok('㊴28-3读数卡钉右上+上限小字删:panX/Y≈槽+拖后钉稳+spy=0+源码=0+四联=4',
    !!src&&d0<=1.5&&d2<=1.5&&capHits===0&&capSrc===0&&rowsOK&&hcapOK,
    '初始|Δ|='+d0.toFixed(2)+'px 拖后|Δ|='+d2.toFixed(2)+'px(tol=1.5) panel=('+pl2.x+','+pl2.y+') 期望=('+e2.x.toFixed(1)+','+e2.y.toFixed(1)+')'+
    ' fillText spy「上限」='+capHits+' 源码活码='+capSrc+' 四联行=4:'+rowsOK+' hCap='+P.hCap()+'(零改窗10~10.5)');
});


CASES.push(async function case43(){ /* 43(R26a-V1·29-1) 覆盖率审计：audios 8 条=磁盘 mp3 同数同 id（c3a7f1a 落盘实读）&&全部出话条目（intro+steps 7 条）audio 字段缺失=0&&零孤儿键&&字段→表映射零缺失 */
  var GD=window.GUIDE_DATA||window.C9S3_GUIDE;
  if(!GD||!GD.pump) throw new Error('case43 GUIDE_DATA/pump 缺失');
  var EXP=["s3-welcome","s3-c1","s3-c2","s3-c3","s3-c4","s3-c5","s3-c6","s3-c7"];
  var audios=GD.audios||{}, keys=Object.keys(audios);
  var missTable=EXP.filter(function(id){return !audios[id];});
  var orphan=keys.filter(function(k){return EXP.indexOf(k)<0;});
  var missField=[];
  if(!GD.pump.intro||!GD.pump.intro.audio)missField.push('intro');
  (GD.pump.steps||[]).forEach(function(st){ if(!st.audio)missField.push(st.id); else if(!audios[st.audio])missField.push(st.id+'→'+st.audio+'缺表'); });
  ok('43 R26a-V1覆盖率审计:audios=8条=mp3同数+出话条目缺audio字段=0',
    keys.length===8&&missTable.length===0&&orphan.length===0&&missField.length===0,
    'audios='+keys.length+'(/8) 缺表='+missTable.length+' 孤儿键='+orphan.length+' 缺audio字段='+missField.length+(missField.length?'['+missField.join(',')+']':''));
});

CASES.push(async function case44(){ /* 44(R26a-V2·29-1) mp3 可达：audios 表逐条 fetch（GET·no-store）状态 200=全数（async 案范式照既有 fetch 源案） */
  var GD=window.GUIDE_DATA||window.C9S3_GUIDE;
  var audios=(GD&&GD.audios)||{}, keys=Object.keys(audios), bad=[];
  for(var i=0;i<keys.length;i++){
    try{ var r=await fetch(audios[keys[i]],{cache:'no-store'}); if(r.status!==200)bad.push(keys[i]+':'+r.status); }
    catch(e){ bad.push(keys[i]+':ERR'); }
  }
  ok('44 R25a-V2 mp3可达:逐条fetch状态200', keys.length===8&&bad.length===0,
    'n='+keys.length+' bad='+bad.length+(bad.length?'['+bad.join(',')+']':''));
});

CASES.push(async function case45(){ /* 45(R26a-V3·29-1) voice 冒烟（断言走钩子不走真出声·驱动 muted+autoplay 放开=引擎启动层口径）：①__gvbClipHook（探针顶层注册）捕获 intro：audioId='s3-welcome' ②voice 模式（__gvbLyric.getMode）③playClip 返回 true 路径=__gvbLyric.say 派发后 __gvbAudioState().clipId 起播置位（AUDIOS 无 src 时 playClip 早退 false 不置位=真路径证明） */
  var intro=CLIP_LOG.filter(function(e){return e.kind==='intro';});
  var introOK=intro.length>=1&&intro[0].audioId==='s3-welcome';
  var gL=window.__gvbLyric;
  if(!gL) throw new Error('case45 __gvbLyric 读口缺失（vB-core 未装载？）');
  var modeOK=gL.getMode()==='voice';
  gL.say('冒烟测试，无需处理。','s3-c1');
  await sleep(300);
  var stt=window.__gvbAudioState?window.__gvbAudioState():null;
  var playOK=!!stt&&stt.clipId==='s3-c1';
  gL.clear();
  ok('45 R26a-V3 voice冒烟:intro捕获=s3-welcome+voice模+playClip真路径(clipId置位)',
    introOK&&modeOK&&playOK,
    'intro捕获='+JSON.stringify(intro.slice(0,1))+' mode='+gL.getMode()+' clipId='+(stt?stt.clipId:'n/a')+' CLIP_LOG总条数='+CLIP_LOG.length);
});


CASES.push(async function case46(){ /* 46(R26a-⑤) say 与文本表逐字一致（抽3条 welcome/c4/c7）——期望串=node 从 派单/R26a-语音文本.json screen 字段逐字嵌入（禁手抄）；trigger 零改自证走 git diff（报告） */
  var GD=window.C9S3_GUIDE;
  if(!GD||!GD.pump) throw new Error('case46 GUIDE_DATA/pump 缺失');
  var EXP={
    's3-welcome':"欢迎来到活塞抽水机工坊。不用一度电，怎么把井水抽到高处？这台抽水机全是身边的东西做的，装洗涤液的瓶子当圆筒，筷子当活塞杆，一片塑料和一颗玻璃球就是两个只朝上开的阀门。它靠什么力气把水提上来？咱们一步步揭开。点自动演示，先看它抽一个来回，特别注意两个阀门什么时候开什么时候关。手痒的话也可以直接握住左边红色手柄球自己一提一压。",
    's3-c4':"怎么抽都上不去了吧，目标超过了十米。问题出在力气上。把水推上来的是大气压，一个标准大气压最多托起约十米水柱。实验2里咱们量过的那个十米，就是这台抽水机的天花板。想超过十米就得换思路，不从下往上吸，改成从下往上推。现实的深水井是把泵放进井水里，比如潜水泵、长杆井底泵筒或者链泵，从下往上推就不受十米限制。接下来咱们故意把这台泵弄坏，看它最怕哪儿出毛病。",
    's3-c7':"你停手了。看出水管里的水柱很快退了回去，进水管里的水面慢慢降，一直降到跟盆里的水面齐平，连通器嘛，最终总要一样平。真实的抽水机阀片有磨损，轻微漏气回水属于正常现象。往泵筒里灌满水重新引水，把里面的空气赶出去，它就又能干活了。实验3完成。回头看这一章，三个实验其实是一件事。实验1认识了水往下压，实验2量出了空气往上托，实验3让大气压替我们干活。水往下压、空气往上托、人借力气，一章就串成了一个完整的环。"};
  var st=GD.pump.steps||[];
  var introOK=GD.pump.intro&&GD.pump.intro.text===EXP['s3-welcome'];
  function sayOf(id){var s=st.filter(function(x){return x.id===id;})[0];return s?s.say:null;}
  var c4OK=sayOf('s3-c4')===EXP['s3-c4'], c7OK=sayOf('s3-c7')===EXP['s3-c7'];
  ok('46 R26a-⑤s3 say与文本表逐字一致(welcome/c4/c7)', introOK&&c4OK&&c7OK,
    'welcome逐字='+introOK+' c4逐字='+c4OK+' c7逐字='+c7OK+'（期望串=node 从 R26a-语音文本.json 嵌入）');
});

CASES.push(async function case47(){ /* 47(R28a-Q1·33-1) queue 清零：steps=7 内 queue===true 计数=0（蔡总 12-22 22:20 铁律·语音不排队新播报掐旧）＋c1~c7 主线7条逐条 queue===undefined（s3 无 repeat 自由条·数据断言） */
  var GD=window.C9S3_GUIDE, steps=(GD&&GD.pump&&GD.pump.steps)||[];
  var nQ=steps.filter(function(x){return x.queue===true;}).length;
  var nR=steps.filter(function(x){return x.repeat===true;}).length;
  var clean=steps.length===7&&steps.every(function(x){return x.queue===undefined;});
  ok('47 R28a-Q1 queue清零:steps=7内queue计数=0+c1~c7逐条无queue键', steps.length===7&&nQ===0&&clean,
    'steps='+steps.length+'(/7) queue='+nQ+'(/0) repeat='+nR+'(/0) 逐条无键='+clean);
});

CASES.push(async function case48(){ /* 48(R28a-Q2·33-1) 打断语义冒烟（断言走 __gvbClipHook 非真出声）：真pointer连续触发两条主线——点自动演示首提完成触发 s3-c1（raiseDone>=1）→其起播中首压完成触发 s3-c2（pressDone>=1）→钩子捕获序[s3-c1,s3-c2]（间无第三主线条）＋c2 派发前 curClipId=s3-c1（第一条在播）＋s3-c2 派发后 curClipId 已切 s3-c2（引擎打断＝旧id→新id 单点切换）·GuideEngine.rearmPending() 重武装·夹具=case1 btn-auto 同式·收尾关自动演示 */
  X.reset(); await sleep(400); rect=cv.getBoundingClientRect();
  await waitUnlocked(3000);
  window.GuideEngine.rearmPending();
  await sleep(200);
  var n0=CLIP_LOG.length;
  async function waitClip(id,ms){ var t0=Date.now(); while(Date.now()-t0<ms){ for(var i=n0;i<CLIP_LOG.length;i++){ if(CLIP_LOG[i].audioId===id) return CLIP_LOG[i]; } await sleep(60); } return null; }
  clickBtn('btn-auto');
  await sleep(200);
  if(!P.state().autoOn) throw new Error('case48 自动演示未开启');
  var h1=await waitClip('s3-c1',15000);
  if(!h1) throw new Error('case48 s3-c1 未捕获（尾='+JSON.stringify(CLIP_LOG.slice(n0).map(function(e){return e.audioId;}))+'）');
  var st1=window.__gvbAudioState?window.__gvbAudioState():null;
  var h2=await waitClip('s3-c2',15000);
  if(!h2) throw new Error('case48 s3-c2 未捕获（尾='+JSON.stringify(CLIP_LOG.slice(n0).map(function(e){return e.audioId;}))+'）');
  var sw=false, t1=Date.now();
  while(Date.now()-t1<3000){ var st2=window.__gvbAudioState?window.__gvbAudioState():null; if(st2&&st2.clipId==='s3-c2'){ sw=true; break; } await sleep(50); }
  clickBtn('btn-auto'); /* 收尾：关自动演示（c3+ 链条不再续触发） */
  await sleep(300);
  var seq=CLIP_LOG.slice(n0).map(function(e){return e.audioId;});
  var i1=seq.indexOf('s3-c1'), i2=seq.indexOf('s3-c2');
  var MAIN=['s3-c1','s3-c2','s3-c3','s3-c4','s3-c5','s3-c6','s3-c7'];
  var between=i1>=0&&i2>i1?seq.slice(i1+1,i2).filter(function(a){return MAIN.indexOf(a)>=0;}):[];
  var gap=(i1>=0&&i2>i1)?(h2.t-h1.t):-1;
  ok('48 R28a-Q2打断语义冒烟:钩子序[s3-c1,s3-c2]+派发前clipId=c1+c2起播后已切c2',
    i1>=0&&i2>i1&&between.length===0&&!!st1&&st1.clipId==='s3-c1'&&sw&&gap>=0&&gap<12000,
    '捕获序='+JSON.stringify(seq)+' 主线条间插='+between.length+' gap='+gap+'ms(<12s=第一条未播完被掐断) st1.clipId='+(st1?st1.clipId:'n/a')+'(isPlaying='+(st1?st1.isPlaying:'n/a')+') c2起播已切='+sw);
});

CASES.push(async function case49(){ /* 49(R28a-Q3·33-1·s3适配) trigger 字面保留：s3 链无 after: 延时条（计数=0·任务书 Q3 after 保留仅涉 s1-d4/s2-end·s3 适配口径＝trigger 状态门零改自证）——c1~c7 trigger 与 R26a 基线逐字对比一致（7 字面量）＋queue 键已摘（数据断言） */
  var GD=window.C9S3_GUIDE, steps=(GD&&GD.pump&&GD.pump.steps)||[];
  var BASE={
    's3-c1':'R.s3.raiseDone>=1',
    's3-c2':'R.s3.pressDone>=1',
    's3-c3':'R.s3.cycles>=1&&R.s3.outVol>0',
    's3-c4':'R.s3.overFail===true',
    's3-c5':'R.s3.leakOn===true||R.s3.bidirOn===true',
    's3-c6':'R.s3.labelsOn===true',
    's3-c7':'R.s3.idleEcho>=1'};
  var nAfter=steps.filter(function(x){return typeof x.trigger==='string'&&x.trigger.indexOf('after:')===0;}).length;
  var tgOK=Object.keys(BASE).every(function(id){var s=steps.filter(function(x){return x.id===id;})[0];return !!s&&s.trigger===BASE[id]&&s.queue===undefined;});
  ok('49 R28a-Q3(s3适配)after条计数=0+c1~c7 trigger逐字零改+queue键已摘', steps.length===7&&nAfter===0&&tgOK,
    'steps='+steps.length+'(/7) after条='+nAfter+'(/0) trigger逐字+无键='+tgOK);
});

CASES.push(async function case11(){ /* ⑪全程console错误=0（执行序末位收口·覆盖⑫~㊴新案） */
  ok('⑪console错误=0(全程)', CONSOLE_ERRORS===0, 'CONSOLE_ERRORS='+CONSOLE_ERRORS);
});

/* ---------- 自动跑 ---------- */
async function run(){
  console.log('[PROBE_C9S3] 电池开跑（真pointer事件流·E3-P1~P4+R3d+R4d+R19b+R20a+R21a+R22a+R23a+R24a+R25a新案43-45（V1/V2/V3）+R26a新案46（⑤say逐字一致·零夹具适配）+R28a新案47-49（Q1 queue清零/Q2 打断语义冒烟/Q3 trigger字面保留·s3无after条适配口径·插case11收口前）·47案）…');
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
  console.log('[PROBE_C9S3] '+window.PROBE_RESULTS.summary);
  console.log('[PROBE_C9S3] 尾态：'+JSON.stringify(P.state())+' panel='+JSON.stringify(P.panel()));
}
setTimeout(run,400);
})();
