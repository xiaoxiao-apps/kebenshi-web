(function(global){
'use strict';
const PROPS = global.PROPS = global.PROPS || {};

/* ============================================================
 * props-fluid.js — 第九章「压强」流体器材件 v1（C9-R1a 器材层打磨·2026-12-14）
 * 设计依据：八下-第9章-设计书.md v4（物理锁⑬管件俄罗斯方块式变换＋⑧接口贯通/端帽零画＋⑭丝滑锁；实验原创红线：全部件原创矢量绘制，
 *   教材图只作意境参考；质感=渐变+高光多层模拟，验收线≥书本插画级）。
 * 件清单（基础形状各画一次，朝向由 ctx 90°步进旋转变换实现——禁多朝向 sprite 副本，物理锁⑬）：
 *   pipe_straight 直管·粗 / pipe_straight_thin 直管·细（R1a 新基础形状：RT_THIN 单画＋画布变换）/
 *   pipe_bend90 90°弯（弯曲半径可调 bendR 0=直角拐点~1=格内四分之一圆弧，v3①）/ pipe_tee 三通 /
 *   pipe_funnel 漏斗（宽口→窄管过渡件保留）/ faucet_valve 水龙头阀门（open 0..1 拧动两态）/
 *   pipe_plug 管塞（挂管口，塞入/拔出两态由页面驱动）/
 *   [R4b 退役] water_source 持续水源（R1a 替换 water_tank）——8-6 蔡总裁决「打开开关管道里面直接有水就行了，不用管水源问题」：
 *     件整体退役（geom/draw/TYPES/FLUID_IDS/薄包装全删），注水入口改页面右侧三档弹簧拨杆；历史行仅存此注记。/
 *   deep_tank 深水槽（R1a 新件：点击进入覆盖场景·巨大水槽+米深度标尺+3侧孔独立开关+一键回满·不参与管网拼接）
 * C9-R1a 退役删除（v4 变更单 B 组裁决）：pipe_u U形管（弯管+直管拼）/ pipe_venturi 变径管（粗+细自拼变径承载）/
 *   water_tank 高位水箱（拆 water_source＋deep_tank 两件）；fluid_water_tank 别名与 props.js 水槽守卫随之退役。
 * C9-R1a 自拼变径（问题1-6+裁决A）：直管粗细两档；FLUID.geom(type,bendR,ends) 第三参 ends（端半径·格单位）
 *   ——页面 rebuild 单源解算「对接自动匹配上一件管径」；粒子沿中心线过过渡段连续、窄段提速（area=(RT/r)² 流量守恒定性，锁⑧⑩）。
 * C9-R3a 直径无关件模型（7-6/T5）：ends 键改局部端口 side 大写 {W:{r},E:{r},N:{r},S:{r}}，全管件族（直管粗/细/弯管/三通/漏斗/阀体）通用——
 *   落位/邻接变化时每端半径=邻件端口半径（双向锥化·余弦过渡从直管扩到 bend90/tee·单端锥形画在基础半径较小一侧=接口阶跃恒0）；未连接端=RT；
 *   漏斗 N 口=RT 与管族等径（视觉喇叭收掉：外廓=端口半径+壁厚、内壁 RT→RT_THIN 全程余弦温和过渡）、S 口=RT_THIN 固定；FUNNEL_R0 仅存 gallery 变体展示下限。
 * C9-R3a 水源=水龙头（7-8/T6·历史注记）：water_source 曾重绘为墙接法兰+短管+手轮阀体+出水卡扣（手轮坐标单源常量）；
 *   R4b(8-6) 该件与手轮坐标常量一并退役删除，注水控制迁页面右侧三档弹簧拨杆（左档按住注水/中档关/右档卡住常开流水）。
 *   faucet_valve 托盘项退役（type 保留库内供存量件），deep_tank 外框金属支架+金属沿（T1）+真孔口红手轮阀（T4）。
 * C9-D2 保留段：pressure_probe 电子压强计（自由拖放件非网格件·R4b(8-4) 仿 PhET 表盘式×1.5：圆表盘刻度环+指针＋数显窗＋探杆橙膜测头＝全件唯一球体·朝向拨盘已删·朝向改页面右侧面板分段钮·空气读大气压亮「大气压」标签，多实例≤3，E1-P3~P7）/
 *   water_source_fan 风机（挂管口如管塞：三档风速 LED+叶轮 spin 可动层，气体模式风源，E1-P9）/
 *   vessel_wide/vessel_tall 异形对照容器（预设专用内部件：不进 TYPES/FLUID_IDS/托盘，E1-P6；代码矢量绘制不挂 onSprite）。
 * 水色随密度微变：opt.rhoK=ρ/(1×10³)（0.8酒精~1.06盐水）→ fillWater 水色在冷淡↔深青间线性微调（E1-P5；drawWaterSource 已随件退役）。
 * 网格契约（物理锁⑬）：1格=1×1局部单位，局部坐标原点=件bbox中心，y向下；接口统一在格边中点（ports）；
 *   cells=占格中心局部坐标（页面负责旋转/归一化到锚格）；paths=水流中心线（采样点含半径r与面积系数area，粒子贴中心线流）。
 * 锚点约定：网格件锚=bbox中心（旋转件圆心锚点先例，规则13例外；gallery 卡内自定 paint 不走底面中心基线）。
 * 接口贯通（物理锁⑧ v4·R4a-T1/T2 收口）：opt.openEnds={W,E,N,S}（页面单源解算：连通节点=已对接）——已连接端口不画端帽、不画法兰/接缝、内壁全空贯通；
 *   开放口收边=翻边（FLUID.END_CAP='flare' 单源·R8a-T6(12-7)：管壁末端向外翻小喇叭≈0.06格+端头圆润收尾·内腔开放贯通·平口封边线已删）。
 * 绘制契约：PROPS.FLUID.draw(ctx,type,x,y,opt) 主入口；opt={cell(px格尺寸),rot(0-3),mirror,bendR(0..1仅bend90),
 *   ends(自拼变径端半径),openEnds(端帽开关),waterLevel(世界px液面y·null=无水·水面恒水平=只认世界y，物理锁⑬),
 *   t(时间s·波纹相位),selected,open(faucet 0..1·R4b 后无使用者),plugIn(plug塞入进度0..1),
 *   holes(深水槽侧孔开关数组),ghost(0..1拖影透明度)}；各件薄包装同签名。
 * 确定性绘制：禁原生随机，纹理用 PROPS.rand(seed) sin 伪随机。代码矢量绘制件=不挂 onSprite（红线23）。
 * ============================================================ */

/* --- PROPS 基座守卫（c9 页不载 props.js：装载器/伪随机缺位时本库自足补齐，已有则零碰） --- */
if (!PROPS.rand) PROPS.rand = function(seed){ var s = Math.sin(seed*127.1)*43758.5453; return s - Math.floor(s); };
if (!PROPS.img) {
  PROPS.SPRITE_BASE = PROPS.SPRITE_BASE || 'sprites/';
  PROPS.SPRITE_VER = PROPS.SPRITE_VER || 1;
  PROPS._imgCache = PROPS._imgCache || {};
  PROPS.img = function(id){ var c=PROPS._imgCache; if(!c[id]){ var img=new Image(); img.src=PROPS.SPRITE_BASE+id+'.png?v='+(PROPS.SPRITE_VER||1); c[id]=img; } return c[id]; };
  PROPS.onSprite = function(id,cb){ var img=PROPS.img(id); if(img.complete&&img.naturalWidth>0){cb();return;} if(!img._cbs)img._cbs=[]; img._cbs.push(cb);
    if(!img._hooked){ img._hooked=true; img.onload=function(){ (img._cbs||[]).forEach(function(f){f();}); }; } };
  PROPS.spriteReady = function(id){ var img=PROPS.img(id); return img.complete&&img.naturalWidth>0; };
}
const rand = PROPS.rand;

const FLUID = PROPS.FLUID = PROPS.FLUID || {};
FLUID.RT = 0.16;      // 管内半径·粗档（格单位·卡扣同轴铁律）
FLUID.END_CAP = 'flare'; // R8a-T6(12-7) 开放口翻边单源（平口封边线已删·管壁末端向外翻小喇叭≈0.06格+端头圆润收尾·内腔开放贯通至内壁；探针45/76 __probe.endCapStyle()）
FLUID.connFlangeDrawn = 0; // R4a-T2① 已连接口法兰违例绘制计数（恒0·探针46 __probe.connectedFlangeCount()）
FLUID.flatCapDrawn = 0; // R8a-T6(12-7) 平口封边线绘制计数——capEnd 已删＝构造性恒0（探针76 __probe.flatCapCount()）
FLUID.RT_THIN = 0.09; // 管内半径·细档（R1a 自拼变径新基础形状 pipe_straight_thin·锁⑬单画）
FLUID.WALL = 0.052;   // 管壁厚度（格单位）
FLUID.FUNNEL_R0 = 0.40; // 漏斗宽口半径（R3a-T5 后仅 gallery 变体展示下限：端口契约 N口=RT 单源在 geom，视觉喇叭已收掉）
FLUID.VESSEL_RW = 0.78; // 矮宽盘内半宽（格）
FLUID.VESSEL_RT2 = 0.25;// 细高柱内半宽（格）
FLUID.DS = 0.035;     // 中心线采样步长（格单位）

/* --- 几何单源：type→{cells,ports,paths(pts含r/area),polys(内腔多边形)}，局部单位·y向下·原点=bbox中心 ---
 * bend90 的 paths/polys 随 bendR 变（d=0.5×bendR：d→0 直角拐点，d=0.5 格内四分之一圆弧，接口恒在格边中点） */
function arcPts(cx,cy,r,a0,a1,n){ var out=[]; for(var i=0;i<=n;i++){ var a=a0+(a1-a0)*i/n; out.push({x:cx+r*Math.cos(a),y:cy+r*Math.sin(a)}); } return out; }
function samplePath(pts){ /* 折线→等距采样（相邻点距离≥DS 一段内插值），返回 [{x,y,s}] */
  var out=[{x:pts[0].x,y:pts[0].y,s:0}], s=0;
  for(var i=1;i<pts.length;i++){
    var p0=pts[i-1],p1=pts[i],dx=p1.x-p0.x,dy=p1.y-p0.y,L=Math.sqrt(dx*dx+dy*dy);
    var n=Math.max(1,Math.ceil(L/FLUID.DS));
    for(var k=1;k<=n;k++){ s+=L/n; out.push({x:p0.x+dx*k/n,y:p0.y+dy*k/n,s:s}); }
  }
  return out;
}
function polyOf(samples){ /* 采样点+半径→内腔偏移多边形（左序+右逆序） */
  var L=[],R=[],n=samples.length;
  for(var i=0;i<n;i++){
    var p=samples[i], q=samples[Math.min(i+1,n-1)], w=samples[Math.max(i-1,0)];
    var tx=q.x-w.x, ty=q.y-w.y, tl=Math.sqrt(tx*tx+ty*ty)||1; tx/=tl; ty/=tl;
    var nx=-ty, ny=tx, r=p.r;
    L.push([p.x+nx*r,p.y+ny*r]); R.push([p.x-nx*r,p.y-ny*r]);
  }
  return L.concat(R.reverse());
}
function stampRadii(samples,rFn){ for(var i=0;i<samples.length;i++){ var r=rFn(samples[i]); samples[i].r=r; samples[i].area=(FLUID.RT*FLUID.RT)/(r*r); } return samples; }

var GEOM_CACHE={};
var PIPE_FAM={'pipe_straight':1,'pipe_straight_thin':1,'pipe_bend90':1,'pipe_tee':1,'pipe_funnel':1,'faucet_valve':1}; /* R3a-T5 直径无关件全族（ends 生效范围） */
FLUID.geom = function(type, bendR, ends){
  /* R3a-T5：ends={W:{r},E:{r},N:{r},S:{r}}（局部端口 side 键·格单位）全管件族通用（页面 rebuild 单源解算：每端半径=邻件端口半径·双向锥化） */
  var ek=ends?['W','E','N','S'].map(function(sd){return ((ends[sd]&&ends[sd].r)||0).toFixed(3);}).join('/'):'';
  var key = type+'|'+(type==='pipe_bend90'?(Math.round((bendR||0)*100)/100):'-')+'|'+(PIPE_FAM[type]?ek:'');
  if (GEOM_CACHE[key]) return GEOM_CACHE[key];
  var g={cells:[[0,0]],ports:[],paths:[],polys:[],type:type,bendR:bendR||0};
  var RT=FLUID.RT;
  function constR(){ return RT; }
  function mkPath(pts,rFn){ var s=stampRadii(samplePath(pts),rFn||constR); g.paths.push(s); g.polys.push(polyOf(s)); return s; }
  function endR(sd,base){ var e=ends&&ends[sd]; return (e&&e.r)?e.r:base; }
  function mkPathTaper(pts,rA,rB,r0){ /* 端部局域锥形过渡（R3a-T5 从直管扩到全族）：各端 35% 弧长内余弦渐变到接口半径，中段保持基础半径 r0
   *（细管夹在两粗件之间时中段仍是窄道——变径提速的物理窄段不被过渡段吞掉） */
    var s=samplePath(pts), total=s[s.length-1].s||1, TL=0.35;
    for(var i=0;i<s.length;i++){
      var t=s[i].s/total;
      var bl=t<TL?0.5*(1+Math.cos(Math.PI*t/TL)):0;
      var br=t>1-TL?0.5*(1+Math.cos(Math.PI*(1-t)/TL)):0;
      var r=r0+(rA-r0)*bl+(rB-r0)*br;
      s[i].r=r; s[i].area=(RT*RT)/(r*r);
    }
    g.paths.push(s); g.polys.push(polyOf(s));
    return s;
  }
  if(type==='pipe_straight'||type==='pipe_straight_thin'){
    /* 粗/细两档直管：细档=基础形状单画 RT_THIN（锁⑬）；直管/弯管/三通=纯形状（R3a-T5 直径无关件）：端口半径由邻接决定 */
    var r0=(type==='pipe_straight_thin')?FLUID.RT_THIN:RT;
    var rw=endR('W',r0), re=endR('E',r0);
    g.ports=[{x:-0.5,y:0,side:'W',r:rw},{x:0.5,y:0,side:'E',r:re}];
    mkPathTaper([{x:-0.5,y:0},{x:0.5,y:0}],rw,re,r0);
  }else if(type==='faucet_valve'){
    /* 存量件（R3a 托盘退役）：阀体宽=管径一体（R3a-T5 图二观感修：两端随邻件锥化·阀体绘制走管径） */
    var rwf=endR('W',RT), ref=endR('E',RT);
    g.ports=[{x:-0.5,y:0,side:'W',r:rwf},{x:0.5,y:0,side:'E',r:ref}];
    mkPathTaper([{x:-0.5,y:0},{x:0.5,y:0}],rwf,ref,RT);
  }else if(type==='pipe_bend90'){
    var b=Math.max(0,Math.min(1,bendR||0)), d=0.5*b;
    var rwb=endR('W',RT), rsb=endR('S',RT);
    g.ports=[{x:-0.5,y:0,side:'W',r:rwb},{x:0,y:0.5,side:'S',r:rsb}];
    var pts;
    if(d<0.02){ pts=[{x:-0.5,y:0},{x:0,y:0},{x:0,y:0.5}]; }
    else{ pts=[{x:-0.5,y:0},{x:-d,y:0}].concat(arcPts(-d,d,d,-Math.PI/2,0,Math.max(4,Math.round(d*40)))).concat([{x:0,y:d},{x:0,y:0.5}]); }
    mkPathTaper(pts,rwb,rsb,RT);
  }else if(type==='pipe_tee'){
    var rwt=endR('W',RT), ret=endR('E',RT), rst=endR('S',RT);
    g.ports=[{x:-0.5,y:0,side:'W',r:rwt},{x:0.5,y:0,side:'E',r:ret},{x:0,y:0.5,side:'S',r:rst}];
    mkPathTaper([{x:-0.5,y:0},{x:0.5,y:0}],rwt,ret,RT);
    mkPathTaper([{x:0,y:0},{x:0,y:0.5}],RT,rst,RT); /* 支路：交汇中心=主管基础半径（主管中段恒 r0），S 端随邻件锥化 */
  }else if(type==='pipe_funnel'){
    /* R3a-T5 直径无关件：N口=RT 与管族等径（视觉喇叭收掉：外廓=端口半径+壁厚）；内壁 N→S 全程余弦温和过渡 RT→RT_THIN（窄段提速承载）；S口=RT_THIN 固定 */
    var rn=endR('N',RT);
    g.ports=[{x:0,y:-0.5,side:'N',wide:true,r:rn},{x:0,y:0.5,side:'S',r:FLUID.RT_THIN}];
    var sf=samplePath([{x:0,y:-0.5},{x:0,y:0.5}]), totf=sf[sf.length-1].s||1;
    for(var fi=0;fi<sf.length;fi++){
      var ft=sf[fi].s/totf, ease=0.5*(1-Math.cos(Math.PI*ft)); /* 温和余弦过渡（非旧 FUNNEL_R0 大喇叭） */
      var fr=rn+(FLUID.RT_THIN-rn)*ease;
      sf[fi].r=fr; sf[fi].area=(RT*RT)/(fr*fr);
    }
    g.paths.push(sf); g.polys.push(polyOf(sf));
  }else if(type==='pressure_probe'){
    g.ports=[]; /* 自由拖放件：不入管网（页面直管位置/朝向/读数） */
  }else if(type==='water_source_fan'){
    g.ports=[]; /* 挂管口件（如管塞）：页面按口法向变换 */
  }else if(type==='vessel_wide'){
    /* 矮宽盘（2×1格·开口顶）：内宽 1.56 格 内高 0.84 格 */
    g.cells=[[-0.5,0],[0.5,0]];
    g.ports=[{x:0,y:-0.5,side:'N',wide:true}];
    mkPath([{x:0,y:-0.42},{x:0,y:0.42}],function(){return FLUID.VESSEL_RW;});
  }else if(type==='vessel_tall'){
    /* 细高柱（1×3格·开口顶）：内宽 0.50 格 内高 2.84 格 */
    g.cells=[[0,-1],[0,0],[0,1]];
    g.ports=[{x:0,y:-1.5,side:'N',wide:true}];
    mkPath([{x:0,y:-1.42},{x:0,y:1.42}],function(){return FLUID.VESSEL_RT2;});
  }else if(type==='deep_tank'){
    /* 深水槽（R1a 新件·E1-P11）：托盘图标+gallery 卡用；大场景由页面覆盖层现算绘制（不参与管网拼接，无格位无端口） */
    g.cells=[]; g.ports=[];
    mkPath([{x:0,y:-0.34},{x:0,y:0.34}],function(){return 0.30;});
  }else if(type==='pipe_plug'){
    g.ports=[];
  }
  GEOM_CACHE[key]=g;
  return g;
};
FLUID.TYPES=['pipe_straight','pipe_straight_thin','pipe_bend90','pipe_tee','pipe_funnel','faucet_valve','pipe_plug','deep_tank','pressure_probe','water_source_fan'];

/* --- 配色（工程图纸风+金属/玻璃质感基线） --- */
var C={
  wallOut:'#5d7186', wallMid:'#8ba1b6', wallHi:'#c3d2de',
  cavity:'#eef4f9', cavityShade:'rgba(93,113,134,0.18)',
  waterTop:'rgba(120,195,245,0.82)', waterBot:'rgba(38,110,195,0.86)',
  surface:'rgba(228,246,255,0.95)',
  flange:'#6e8296', flangeHi:'#aebfcd',
  metalA:'#b9c4ce', metalB:'#7e8b98', metalC:'#5c6874',
  tankBody:'#9fb0bf', tankIn:'#dfe9f0',
  plug:'#4a4038', plugHi:'#6d5f52', plugKnob:'#8a7a68',
  sel:'#f59e0b'
};

/* --- 主绘制入口 --- */
FLUID.draw = function(ctx,type,x,y,opt){
  opt=opt||{};
  var cell=opt.cell||80, rot=(opt.rot||0)&3, mirror=!!opt.mirror;
  ctx.save();
  ctx.translate(x,y);
  if(opt.ghost!==undefined&&opt.ghost!==null) ctx.globalAlpha=opt.ghost;
  ctx.rotate(rot*Math.PI/2);
  if(mirror) ctx.scale(-1,1);
  ctx.scale(cell,cell); /* 以下全部局部单位绘制 */
  if(type==='deep_tank') drawDeepTankDev(ctx,opt);
  else if(type==='pipe_plug') drawPlug(ctx,opt);
  else if(type==='pressure_probe') drawProbeDev(ctx,opt);
  else if(type==='water_source_fan') drawFanDev(ctx,opt);
  else if(type==='vessel_wide'||type==='vessel_tall') drawVesselDev(ctx,type,opt);
  else if(type==='pipe_funnel') drawFunnel(ctx,opt);
  else if(type==='faucet_valve') drawPipeBody(ctx,type,opt), drawValve(ctx,opt);
  else drawPipeBody(ctx,type,opt);
  ctx.restore();
  /* T4(4-4)：选中橙环调用已删（选中反馈=右侧面板跟随·selRing 函数体保留备用） */
};

function selRing(ctx,x,y,r){
  ctx.save(); ctx.strokeStyle=C.sel; ctx.lineWidth=2.5; ctx.setLineDash([6,4]);
  ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
}

/* 管体通用（R1a：粗细两档/锥形过渡变径/接口贯通端帽开关·R8a-T6(12-7) 开放口翻边）：
 * opt.openEnds={W,E,N,S}——true/缺省=开放口外翻小喇叭（封边线已删·内腔贯通），false=已对接端口零端帽、零法兰、零翻边、内壁全空贯通（物理锁⑧ v4）；
 * opt.ends 传入时几何含锥形过渡段（自拼变径）：半径变化路径改用变径轮廓绘制（tubeOutline），粒子沿中心线连续（页面路由层承载）。 */
function portEndSides(g,samples){
  function near(p){ var best=null,bd=1e9;
    g.ports.forEach(function(q){ var d=Math.hypot(q.x-p.x,q.y-p.y); if(d<bd){bd=d;best=q;} });
    return (best&&best.side)||null; }
  return {a:near(samples[0]),b:near(samples[samples.length-1])};
}
function strokeTubeEnds(ctx,samples,lw,color,sides,openEnds,thin,flare){
  ctx.save(); ctx.lineWidth=lw; ctx.strokeStyle=color; ctx.lineJoin='round'; ctx.lineCap='butt';
  if(thin) ctx.lineWidth=Math.max(0.012,lw*0.02);
  ctx.beginPath(); ctx.moveTo(samples[0].x,samples[0].y);
  for(var i=1;i<samples.length;i++) ctx.lineTo(samples[i].x,samples[i].y);
  ctx.stroke();
  /* R8a-T6(12-7) 翻边：开放口平口封边线已删（flatCapDrawn 构造性恒0）——只在外壁层（flare=true）沿端截面两侧向外翻小喇叭
   * （外翻≈0.06格+壁缘外扩·lineCap=round 端头圆润收尾）；内腔层不再封口＝开放贯通至内壁；已连接端口（openEnds[side]===false）零绘制保持（锁⑧ v4） */
  function flareEnd(p,side,q){
    if(openEnds&&side&&openEnds[side]===false) return;
    var dx=q.x-p.x, dy=q.y-p.y, dl=Math.hypot(dx,dy)||1;
    var ux=dx/dl, uy=dy/dl, nx=-uy, ny=ux; /* u=指向管内 · -u=外翻方向 · n=端截面方向 */
    var hw=lw/2, fL=0.06, fW=0.045, t=Math.max(0.018,lw*0.085);
    ctx.save(); ctx.strokeStyle=color; ctx.lineWidth=t; ctx.lineCap='round';
    [-1,1].forEach(function(s){
      var bx=p.x+nx*hw*s, by=p.y+ny*hw*s;                       /* 端截面壁缘点 */
      var ex=p.x-ux*fL+nx*(hw+fW)*s, ey=p.y-uy*fL+ny*(hw+fW)*s; /* 外翻喇叭尖端 */
      ctx.beginPath(); ctx.moveTo(bx,by);
      ctx.quadraticCurveTo(bx-ux*fL*0.55+nx*fW*0.5*s, by-uy*fL*0.55+ny*fW*0.5*s, ex,ey);
      ctx.stroke();
    });
    ctx.restore();
  }
  if(!thin&&flare){
    flareEnd(samples[0],sides.a,samples[1]||samples[0]);
    flareEnd(samples[samples.length-1],sides.b,samples[samples.length-2]||samples[samples.length-1]);
  }
  ctx.restore();
}
function drawPipeBody(ctx,type,opt){
  var g=FLUID.geom(type,opt.bendR,opt.ends), W=FLUID.WALL;
  var openEnds=opt.openEnds||null;
  g.paths.forEach(function(samples,pi){
    var rMin=1e9,rMax=0;
    samples.forEach(function(s){ if(s.r<rMin)rMin=s.r; if(s.r>rMax)rMax=s.r; });
    var sides=portEndSides(g,samples);
    if(rMax-rMin>1e-4){
      /* 锥形过渡段（自拼变径·余弦平滑）：变径轮廓外壁＋内腔＋水 */
      tubeOutline(ctx,samples,W);
      var wg=ctx.createLinearGradient(0,-rMax-W,0,rMax+W);
      wg.addColorStop(0,C.wallOut); wg.addColorStop(0.3,C.wallHi); wg.addColorStop(0.62,C.wallMid); wg.addColorStop(1,C.wallOut);
      ctx.fillStyle=wg; ctx.fill();
      ctx.strokeStyle='rgba(50,64,78,0.7)'; ctx.lineWidth=0.012; ctx.stroke();
      ctx.save(); clipPoly(ctx,g.polys[pi]);
      ctx.fillStyle=C.cavity; ctx.fillRect(-1.2,-1.2,2.4,2.4);
      var shv=ctx.createLinearGradient(0,-rMax,0,rMax);
      shv.addColorStop(0,C.cavityShade); shv.addColorStop(0.5,'rgba(93,113,134,0)');
      ctx.fillStyle=shv; ctx.fillRect(-1.2,-1.2,2.4,2.4);
      fillWater(ctx,g.polys[pi],opt);
      ctx.restore();
      tubeOutline(ctx,samples,0);
      ctx.strokeStyle='rgba(120,145,168,0.55)'; ctx.lineWidth=0.012; ctx.stroke();
    }else{
      var rw=rMax;
      strokeTubeEnds(ctx,samples,2*(rw+W),C.wallOut,sides,openEnds,false,true); /* R8a-T6：外壁层携翻边（唯一喇叭绘制层） */
      strokeTubeEnds(ctx,samples,2*(rw+W)*0.82,C.wallMid,sides,openEnds);
      strokeTubeEnds(ctx,samples,2*rw,C.cavity,sides,openEnds);
      /* 内腔顶部阴影（立体感） */
      ctx.save(); clipPoly(ctx,g.polys[pi]);
      var sh=ctx.createLinearGradient(0,-0.5,0,0.5);
      sh.addColorStop(0,C.cavityShade); sh.addColorStop(0.5,'rgba(93,113,134,0)');
      ctx.fillStyle=sh; ctx.fillRect(-1.2,-1.2,2.4,2.4);
      fillWater(ctx,g.polys[pi],opt);
      ctx.restore();
      strokeTubeEnds(ctx,samples,2*rw,'rgba(120,145,168,0.55)',sides,openEnds,true);
    }
  });
  g.ports.forEach(function(p){
    if(p.wide) return;
    flangeAt(ctx,p,(p.r||FLUID.RT)+W,openEnds&&openEnds[p.side]===false); /* R4a-T2①：已连接口不画法兰 */
  });
}
/* R4a-T2① 法兰统一闸：connected（openEnds[side]===false）口零法兰绘制；违例计数 connFlangeDrawn 恒0（探针46断言·与 cappedConn 同法结构恒等） */
function flangeAt(ctx,p,rOut,connected){
  if(connected) return; /* connected 口跳过=零绘制；FLUID.connFlangeDrawn 只计「connected 仍画法兰」违例=构造性恒0 */
  drawFlange(ctx,p,rOut);
}
function clipPoly(ctx,poly){
  ctx.beginPath(); ctx.moveTo(poly[0][0],poly[0][1]);
  for(var i=1;i<poly.length;i++) ctx.lineTo(poly[i][0],poly[i][1]);
  ctx.closePath(); ctx.clip();
}
/* 水：局部系内液面 y = opt.wlLocal（页面换算：世界液面y→件局部y；水面恒水平=局部系只随旋转，
   页面换算时把世界水平线逆变换回局部仍是水平线当且仅当 rot 为 90°步进——90°步进旋转把水平线映成水平/竖直线？
   不：水平线经 -rot 逆变换仍是水平线（90°步进把水平映成竖直？错——旋转90°把水平线映成竖直线）。
   故水面不能在局部系画：改为页面把 waterLevel 传世界y，本函数在 clip 后用「世界系水平矩形」填——
   实现：clip 在局部系生效，填充矩形用足够大的局部矩形按液面局部方程填。
   90°旋转下世界水平面 y=wy 在局部系是直线：rot0 → y=wl；rot1(CW90°) 世界(x,y)→局部(y,-x)?? 
   统一做法：opt.wlLine={a,b,c} 局部系直线 ax+by=c（页面单源换算），填充半平面 ax+by>c 侧（水在下侧）。 */
function fillWater(ctx,poly,opt){
  if(opt.wlLine===undefined||opt.wlLine===null) return;
  var ln=opt.wlLine, t=opt.t||0;
  /* 半平面填充：沿直线法向扩一个大矩形盖住水深一侧 */
  var a=ln.a,b=ln.b,c=ln.c, nl=Math.sqrt(a*a+b*b)||1;
  var px=a/nl, py=b/nl, BIG=4;
  /* 直线上取两点：找与 [-BIG,BIG]² 的横截 */
  var p1,p2;
  if(Math.abs(a)>=Math.abs(b)){ /* 近竖直线：y 取 ±BIG */
    p1={x:(c-b*(-BIG))/a,y:-BIG}; p2={x:(c-b*BIG)/a,y:BIG};
  }else{
    p1={x:-BIG,y:(c-a*(-BIG))/b}; p2={x:BIG,y:(c-a*BIG)/b};
  }
  var dx=p2.x-p1.x, dy=p2.y-p1.y, dl=Math.sqrt(dx*dx+dy*dy)||1; dx/=dl; dy/=dl;
  var grad=ctx.createLinearGradient(p1.x+py*0,p1.y+0,p1.x+px*BIG*1.4,p1.y+py*BIG*1.4);
  var wc=waterTint(opt.rhoK); /* E1-P5：水色随密度微变（0.8酒精淡↔1.06盐水深·单源插值） */
  grad.addColorStop(0,wc.top); grad.addColorStop(1,wc.bot);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(p1.x,p1.y); ctx.lineTo(p2.x,p2.y);
  ctx.lineTo(p2.x+px*BIG*2,p2.y+py*BIG*2); ctx.lineTo(p1.x+px*BIG*2,p1.y+py*BIG*2);
  ctx.closePath(); ctx.fillStyle=grad; ctx.fill();
  /* 液面高光波纹线（sin 确定性波动·R14a-T2②(18-2)：振幅系数 opt.ripple 数值化=水活动度 0..1 挂真实活动——false→0/缺省→1 旧调用兼容·静止液面平·流动留淡纹理） */
  ctx.beginPath();
  var N=26;
  var rpK=(opt.ripple===false)?0:(typeof opt.ripple==='number'?Math.max(0,Math.min(1,opt.ripple)):1);
  for(var i=0;i<=N;i++){
    var k=i/N, wx=p1.x+dx*dl*k, wy=p1.y+dy*dl*k;
    var rip=Math.sin(k*14+t*2.4)*(0.006+0.004*Math.sin(t*1.3+k*5))*rpK;
    var X=wx+px*rip, Y=wy+py*rip;
    if(i===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y);
  }
  ctx.strokeStyle=C.surface; ctx.lineWidth=0.028; ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=0.012;
  ctx.beginPath();
  for(var j=0;j<=N;j++){
    var k2=j/N, wx2=p1.x+dx*dl*k2, wy2=p1.y+dy*dl*k2;
    var rip2=Math.sin(k2*9-t*1.7)*0.008*rpK;
    var X2=wx2+px*(0.05+rip2), Y2=wy2+py*(0.05+rip2);
    if(j===0)ctx.moveTo(X2,Y2); else ctx.lineTo(X2,Y2);
  }
  ctx.stroke();
  ctx.restore();
}
function drawFlange(ctx,p,rOut){
  ctx.save(); ctx.translate(p.x,p.y);
  var ang = p.side==='E'?0 : p.side==='S'?Math.PI/2 : p.side==='W'?Math.PI : -Math.PI/2;
  ctx.rotate(ang);
  /* 卡扣法兰：垂直管轴的小圆角矩形+两螺栓点（统一卡扣制=管件族铁律） */
  var fw=0.055, fh=rOut*2+0.05;
  var gr=ctx.createLinearGradient(0,-fh/2,0,fh/2);
  gr.addColorStop(0,C.flangeHi); gr.addColorStop(0.5,C.flange); gr.addColorStop(1,C.flangeHi);
  ctx.fillStyle=gr;
  rr(ctx,-fw*0.4,-fh/2,fw,fh,0.018); ctx.fill();
  ctx.strokeStyle='rgba(50,64,78,0.6)'; ctx.lineWidth=0.008; ctx.stroke();
  ctx.fillStyle='rgba(40,52,64,0.75)';
  ctx.beginPath(); ctx.arc(fw*0.05,-fh*0.32,0.014,0,7); ctx.fill();
  ctx.beginPath(); ctx.arc(fw*0.05, fh*0.32,0.014,0,7); ctx.fill();
  ctx.restore();
}
function rr(ctx,x,y,w,h,r){
  r=Math.min(r,w/2,h/2);
  ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
}

/* 漏斗（R3a-T5 直径无关件）：N口=RT 与管族等径+S口=RT_THIN 固定；视觉喇叭收掉——外廓=端口半径+壁厚（tubeOutline 紧贴采样半径），
 * 内壁 RT→RT_THIN 全程余弦温和过渡（粒子窄处提速的承载不变）；两端卡扣法兰=统一卡扣制 */
function drawFunnel(ctx,opt){
  var g=FLUID.geom('pipe_funnel',0,opt.ends), s=g.paths[0], W=FLUID.WALL;
  var rN=g.ports[0].r, rS=g.ports[1].r;
  ctx.save();
  /* 锥形外壁：按采样点半径+WALL 描两侧轮廓（无大喇叭） */
  tubeOutline(ctx,s,W);
  var rMax=Math.max(rN,rS)+W;
  var wg=ctx.createLinearGradient(-rMax,0,rMax,0);
  wg.addColorStop(0,C.wallOut); wg.addColorStop(0.35,C.wallHi); wg.addColorStop(0.6,C.wallMid); wg.addColorStop(1,C.wallOut);
  ctx.fillStyle=wg; ctx.fill();
  ctx.strokeStyle='rgba(50,64,78,0.7)'; ctx.lineWidth=0.012; ctx.stroke();
  /* 内腔+水 */
  ctx.save(); clipPoly(ctx,g.polys[0]);
  ctx.fillStyle=C.cavity; ctx.fillRect(-0.6,-0.6,1.2,1.2);
  fillWater(ctx,g.polys[0],opt);
  ctx.restore();
  /* N 口沿高光＋两端法兰（R4a-T2①：已连接口零法兰零口沿环=内壁贯通水色连续） */
  var oe=opt.openEnds||null;
  if(!(oe&&oe.N===false)){
    ctx.beginPath(); ctx.ellipse(0,-0.5,rN+W,0.035,0,0,Math.PI*2);
    ctx.fillStyle=C.flangeHi; ctx.fill();
    ctx.strokeStyle='rgba(50,64,78,0.6)'; ctx.lineWidth=0.012; ctx.stroke();
  }
  flangeAt(ctx,{x:0,y:-0.5,side:'N'},rN+W,oe&&oe.N===false); /* R3a-T5：N口=管族等径法兰 */
  flangeAt(ctx,{x:0,y:0.5,side:'S'},rS+W,oe&&oe.S===false); /* S口=细档法兰 */
  ctx.restore();
}

/* 水龙头阀体（存量件·R3a 托盘退役）：阀体宽=管径一体（R3a-T5 图二观感修：随 ends 对接半径走）＋手轮（open 0..1 拧动：手轮转角+阀杆升降） */
function drawValve(ctx,opt){
  var open=Math.max(0,Math.min(1,opt.open||0));
  var g=FLUID.geom('faucet_valve',0,opt.ends);
  var rPipe=Math.max(g.ports[0].r,g.ports[1].r)+FLUID.WALL; /* 阀体半宽=管外径（一体） */
  ctx.save();
  /* 阀体 */
  var bg=ctx.createLinearGradient(-rPipe,0,rPipe,0);
  bg.addColorStop(0,C.metalC); bg.addColorStop(0.4,C.metalA); bg.addColorStop(0.75,C.metalB); bg.addColorStop(1,C.metalC);
  ctx.fillStyle=bg;
  rr(ctx,-rPipe*0.82,-0.30,rPipe*1.64,0.34,0.05); ctx.fill();
  ctx.strokeStyle='rgba(40,50,60,0.75)'; ctx.lineWidth=0.012; ctx.stroke();
  /* 阀杆（开度→升起） */
  var lift=0.06*open;
  ctx.fillStyle=C.metalB; rr(ctx,-0.028,-0.44-lift,0.056,0.16,0.02); ctx.fill();
  ctx.strokeStyle='rgba(40,50,60,0.6)'; ctx.lineWidth=0.008; ctx.stroke();
  /* 手轮：十字辐+圆环（拧动转角=open×270°） */
  ctx.save(); ctx.translate(0,-0.47-lift); ctx.rotate(open*Math.PI*1.5);
  ctx.strokeStyle='#b03a3a'; ctx.lineWidth=0.035; ctx.lineCap='round';
  ctx.beginPath(); ctx.arc(0,0,0.10,0,Math.PI*2); ctx.stroke();
  ctx.lineWidth=0.028;
  ctx.beginPath(); ctx.moveTo(-0.10,0); ctx.lineTo(0.10,0); ctx.moveTo(0,-0.10); ctx.lineTo(0,0.10); ctx.stroke();
  ctx.fillStyle='#d45b5b'; ctx.beginPath(); ctx.arc(0,0,0.032,0,7); ctx.fill();
  ctx.restore();
  /* 状态点：开=绿 关=灰 */
  ctx.fillStyle=open>0.02?'#39c06a':'#9aa7b2';
  ctx.beginPath(); ctx.arc(0,-0.22,0.026,0,7); ctx.fill();
  ctx.restore();
}

/* 管塞：橡胶塞（挂管口/塞入两态由 plugIn 0..1 驱动：0=挂在口外侧，1=压进口内） */
function drawPlug(ctx,opt){
  var inn=Math.max(0,Math.min(1,opt.plugIn===undefined?1:opt.plugIn));
  var RT=FLUID.RT;
  ctx.save();
  /* 局部系：口在 (0,0)，塞轴沿 +x（页面按管口法向 rotate）；plugIn→沿轴压进 */
  var dx=(1-inn)*0.16;
  var g1=ctx.createLinearGradient(0,-RT,0,RT);
  g1.addColorStop(0,C.plugHi); g1.addColorStop(0.5,C.plug); g1.addColorStop(1,'#33291f');
  ctx.fillStyle=g1;
  ctx.beginPath();
  ctx.moveTo(dx+0.02,-RT*0.86); ctx.lineTo(dx+0.17,-RT*1.02); ctx.lineTo(dx+0.17,RT*1.02); ctx.lineTo(dx+0.02,RT*0.86);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(30,22,14,0.8)'; ctx.lineWidth=0.012; ctx.stroke();
  /* 防滑纹 */
  ctx.strokeStyle='rgba(220,210,195,0.28)'; ctx.lineWidth=0.01;
  for(var i=0;i<3;i++){ var xx=dx+0.055+i*0.04;
    ctx.beginPath(); ctx.moveTo(xx,-RT*0.8); ctx.lineTo(xx,RT*0.8); ctx.stroke(); }
  /* 拔握钮 */
  var kg=ctx.createRadialGradient(dx+0.21,-0.02,0.01,dx+0.21,0,0.075);
  kg.addColorStop(0,'#b3a189'); kg.addColorStop(1,C.plugKnob);
  ctx.fillStyle=kg;
  ctx.beginPath(); ctx.arc(dx+0.21,0,0.062,0,7); ctx.fill();
  ctx.strokeStyle='rgba(30,22,14,0.7)'; ctx.lineWidth=0.01; ctx.stroke();
  ctx.restore();
}

/* [R4b 退役删除] drawWaterSource()——件整体退役（8-6 蔡总裁决：打开开关管道里面直接有水就行了，不用管水源问题）；
 * 注水入口改页面右侧三档弹簧拨杆（#lever-water·core 侧 leverSet 单源）。历史实现见 git 史 d6c21cd。 */

/* 深水槽（R3a 图标同步大场景语言：金属边框/托架＋真实孔口(暗洞+法兰圈)＋红色手轮阀·开=手轮拧90°+喷流）
 * opt={level(0..1 水位),holes([b,b,b] 三孔开关·深0.3/0.6/0.9),t} */
function drawDeepTankDev(ctx,opt){
  var lvl=Math.max(0,Math.min(1,opt.level===undefined?1:opt.level));
  var holes=opt.holes||[false,false,false];
  var t=opt.t||0;
  var HW=0.30, TOP=-0.40, BOT=0.34, W=0.035; /* 槽内半宽/顶/底/壁厚（局部1格图标系） */
  ctx.save();
  /* 金属托架（左右竖梁+底座·与水源同材质语言） */
  var mg=ctx.createLinearGradient(-HW-W-0.06,0,HW+W+0.06,0);
  mg.addColorStop(0,C.metalC); mg.addColorStop(0.5,C.metalA); mg.addColorStop(1,C.metalB);
  ctx.fillStyle=mg;
  [[-HW-W-0.055,TOP-W-0.03,0.055],[HW+W,TOP-W-0.03,0.055]].forEach(function(p){
    rr(ctx,p[0],p[1],p[2],BOT+W-p[1]+0.06,0.012); ctx.fill();
    ctx.strokeStyle='rgba(40,50,60,0.75)'; ctx.lineWidth=0.012; ctx.stroke(); });
  rr(ctx,-HW-W-0.06,BOT+W,2*(HW+W)+0.12,0.055,0.015); ctx.fill();
  ctx.strokeStyle='rgba(40,50,60,0.75)'; ctx.lineWidth=0.012; ctx.stroke();
  /* 玻璃槽体＋金属槽沿（顶口包边） */
  var gg=ctx.createLinearGradient(-HW-W,0,HW+W,0);
  gg.addColorStop(0,'rgba(148,175,196,0.8)'); gg.addColorStop(0.18,'rgba(226,238,246,0.55)');
  gg.addColorStop(0.5,'rgba(240,247,251,0.4)'); gg.addColorStop(0.85,'rgba(200,218,230,0.6)'); gg.addColorStop(1,'rgba(140,166,188,0.82)');
  ctx.fillStyle=gg;
  ctx.beginPath();
  ctx.moveTo(-HW-W,TOP-W); ctx.lineTo(-HW-W,BOT+W); ctx.lineTo(HW+W,BOT+W); ctx.lineTo(HW+W,TOP-W);
  ctx.lineTo(HW,TOP-W); ctx.lineTo(HW,BOT); ctx.lineTo(-HW,BOT); ctx.lineTo(-HW,TOP-W); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(90,115,140,0.85)'; ctx.lineWidth=0.014; ctx.stroke();
  ctx.fillStyle=mg; rr(ctx,-HW-W-0.03,TOP-W-0.035,2*(HW+W)+0.06,0.05,0.012); ctx.fill();
  ctx.strokeStyle='rgba(40,50,60,0.7)'; ctx.lineWidth=0.01; ctx.stroke();
  /* 水体 */
  var wy=TOP+(BOT-TOP)*(1-lvl);
  if(lvl>0.01){
    var wg=ctx.createLinearGradient(0,wy,0,BOT);
    var wc=waterTint(opt.rhoK);
    wg.addColorStop(0,wc.top); wg.addColorStop(1,wc.bot);
    ctx.fillStyle=wg; ctx.fillRect(-HW,wy,2*HW,BOT-wy);
    ctx.beginPath();
    for(var i=0;i<=20;i++){ var k=i/20, X=-HW+2*HW*k, Y=wy+Math.sin(k*10+t*2.2)*0.008;
      if(i===0)ctx.moveTo(X,Y);else ctx.lineTo(X,Y); }
    ctx.strokeStyle=C.surface; ctx.lineWidth=0.02; ctx.stroke();
  }
  /* 深度标尺（左壁·米刻度） */
  ctx.strokeStyle='rgba(90,115,140,0.55)'; ctx.lineWidth=0.007;
  for(var m=0;m<=4;m++){ var my=TOP+(BOT-TOP)*m/4, long=m%2===0;
    ctx.beginPath(); ctx.moveTo(-HW+(long?0.02:0.05),my); ctx.lineTo(-HW+0.10,my); ctx.stroke(); }
  /* 三孔（右壁·孔深比例 [0.3,0.6,0.9] 与 core DEEP_K 单源同口径）：暗洞+法兰圈+红色手轮·开=手轮拧90°+喷流 */
  for(var h=0;h<3;h++){
    var hy=TOP+(BOT-TOP)*[0.3,0.6,0.9][h];
    var openH=!!holes[h];
    /* 法兰圈+暗洞 */
    ctx.fillStyle=C.metalB; ctx.beginPath(); ctx.arc(HW+W*0.5,hy,0.048,0,7); ctx.fill();
    ctx.strokeStyle='rgba(40,55,70,0.8)'; ctx.lineWidth=0.009; ctx.stroke();
    ctx.fillStyle='#1d2833'; ctx.beginPath(); ctx.ellipse(HW+W*0.5,hy,0.026,0.032,0,0,7); ctx.fill();
    if(openH&&lvl>0.02&&hy>wy){
      ctx.strokeStyle='rgba(90,170,235,0.8)'; ctx.lineWidth=0.02; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(HW+W+0.05,hy);
      ctx.quadraticCurveTo(HW+W+0.15,hy-0.012*(1+2-h),HW+W+0.24,hy+0.05); ctx.stroke();
    }
    /* 手轮（外置红轮·拧动90°） */
    ctx.save(); ctx.translate(HW+W+0.10,hy); ctx.rotate(openH?Math.PI/2:0);
    ctx.strokeStyle='#b03a3a'; ctx.lineWidth=0.028; ctx.lineCap='round';
    ctx.beginPath(); ctx.arc(0,0,0.075,0,Math.PI*2); ctx.stroke();
    ctx.lineWidth=0.02;
    ctx.beginPath(); ctx.moveTo(-0.075,0); ctx.lineTo(0.075,0); ctx.moveTo(0,-0.075); ctx.lineTo(0,0.075); ctx.stroke();
    ctx.fillStyle='#d45b5b'; ctx.beginPath(); ctx.arc(0,0,0.02,0,7); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/* --- C9-D2 追加段（R1a 修订：pipe_venturi 退役删除，tubeOutline 转为自拼变径锥形过渡段/漏斗/容器通用轮廓笔）：
 * 密度水色插值＋电子压强计/风机/异形容器 --- */
function waterTint(rhoK){
  var k=(rhoK===undefined||rhoK===null)?1:rhoK;
  var t=Math.max(0,Math.min(1,(k-0.8)/(1.06-0.8)));
  function mix(a,b){ return 'rgba('+Math.round(a[0]+(b[0]-a[0])*t)+','+Math.round(a[1]+(b[1]-a[1])*t)+','+Math.round(a[2]+(b[2]-a[2])*t)+','+(a[3]+(b[3]-a[3])*t).toFixed(3)+')'; }
  return { top:mix([158,216,236,0.74],[104,188,242,0.86]), bot:mix([80,148,198,0.78],[28,100,180,0.90]) };
}
/* 变径/容器通用：沿采样半径描外轮廓（可变径版的管壁笔·R1a 锥形过渡段/漏斗/容器共用） */
function tubeOutline(ctx,s,roff){
  var i,n=s.length;
  ctx.beginPath();
  for(i=0;i<n;i++){ var p=s[i],q=s[Math.min(i+1,n-1)],w=s[Math.max(i-1,0)];
    var tx=q.x-w.x,ty=q.y-w.y,tl=Math.sqrt(tx*tx+ty*ty)||1; var nx=-ty/tl,ny=tx/tl,r=p.r+roff;
    var X=p.x+nx*r,Y=p.y+ny*r; if(i===0)ctx.moveTo(X,Y);else ctx.lineTo(X,Y); }
  for(i=n-1;i>=0;i--){ var p2=s[i],q2=s[Math.min(i+1,n-1)],w2=s[Math.max(i-1,0)];
    var tx2=q2.x-w2.x,ty2=q2.y-w2.y,tl2=Math.sqrt(tx2*tx2+ty2*ty2)||1; var nx2=-ty2/tl2,ny2=tx2/tl2,r2=p2.r+roff;
    ctx.lineTo(p2.x-nx2*r2,p2.y-ny2*r2); }
  ctx.closePath();
}
/* 异形对照容器（预设内部件·玻璃皿风）：敞口顶＋刻度线＋底座（E1-P6 矮宽盘/细高柱） */
function drawVesselDev(ctx,type,opt){
  var g=FLUID.geom(type), s=g.paths[0], W=0.035;
  ctx.save();
  /* 玻璃外壁 */
  tubeOutline(ctx,s,W);
  var gg=ctx.createLinearGradient(-s[0].r-W,0,s[0].r+W,0);
  gg.addColorStop(0,'rgba(148,175,196,0.75)'); gg.addColorStop(0.18,'rgba(226,238,246,0.55)');
  gg.addColorStop(0.5,'rgba(240,247,251,0.4)'); gg.addColorStop(0.85,'rgba(200,218,230,0.6)'); gg.addColorStop(1,'rgba(140,166,188,0.78)');
  ctx.fillStyle=gg; ctx.fill();
  ctx.strokeStyle='rgba(90,115,140,0.8)'; ctx.lineWidth=0.014; ctx.stroke();
  /* 内腔＋水 */
  ctx.save(); clipPoly(ctx,g.polys[0]);
  ctx.fillStyle='rgba(247,251,253,0.6)'; ctx.fillRect(-1.6,-1.6,3.2,3.2);
  fillWater(ctx,g.polys[0],opt);
  ctx.restore();
  /* 刻度线（右内壁·图纸风） */
  var r=s[0].r, top=s[0].y, bot=s[s.length-1].y;
  ctx.strokeStyle='rgba(90,115,140,0.5)'; ctx.lineWidth=0.008;
  for(var yy=top+0.25; yy<bot-0.05; yy+=0.25){
    var long=Math.abs(yy-Math.round(yy*2)/2)<0.01;
    ctx.beginPath(); ctx.moveTo(r-(long?0.14:0.08),yy); ctx.lineTo(r-0.02,yy); ctx.stroke();
  }
  /* 敞口顶沿高光 */
  ctx.strokeStyle='rgba(120,150,175,0.9)'; ctx.lineWidth=0.03;
  ctx.beginPath(); ctx.moveTo(-r-W,top-W*0.5); ctx.lineTo(r+W,top-W*0.5); ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,0.65)'; ctx.lineWidth=0.012;
  ctx.beginPath(); ctx.moveTo(-r-W+0.04,top-W*0.9); ctx.lineTo(r+W-0.04,top-W*0.9); ctx.stroke();
  /* 底座 */
  ctx.fillStyle='rgba(120,142,162,0.85)';
  rr(ctx,-r-W-0.04,bot+W*0.4,2*(r+W)+0.08,0.05,0.018); ctx.fill();
  ctx.strokeStyle='rgba(70,90,110,0.6)'; ctx.lineWidth=0.01; ctx.stroke();
  ctx.restore();
}
/* 电子压强计（自由拖放件）：R4b(8-4) 仿 PhET under-pressure「表盘式」重绘×1.5（零拷贝自绘·禁搬 PhET 代码/资源）——
 * 圆表盘（金属 bezel＋270° 刻度环＋红色指针随 press 摆动＋末段红区）＋数显窗（读数 Pa·字号 0.086→0.135 加大）。
 * R6a-T1(10-1)：橙膜测头球→针状探杆（细杆＋锥形针尖＋尖端小橙点）——采样点/读数/深度 h 全按针尖；
 * 针尖本地纵位 TIP_Y=PROBE_VIS.tipLen 末端单源（页面 probeTipXY 同源现算·红线17）；形变读数由表盘指针承载（膜球已删）。
 * opt 契约零改：opt={orient(0朝上/1朝下/2朝侧·仅语义保留),press(0..1 指针偏转·R8a 起页面传表压/量程上限),memDir{x,y}(参数保留·针状探头无膜向形变),readText(数显字符串),subText(介质标签·空气=「大气压」),t}
 * R8a-T8(12-9) 可选新增（旧调用缺省=档0/无标签·契约零改）：opt.rangeIdx(0=2kPa档/1=20kPa档·刻度数字 0/0.5/1/1.5/2 或 0/5/10/15/20 kPa)·opt.rangeLabel(量程标签小字·表盘中轴下方)
 * 尺寸单源=FLUID.PROBE_VIS（dialR 表盘外圆半径·tipLen 探杆长(针尖纵位)·tipR 针尖橙点半径·bodyW 数显窗宽）；secondR===0 语义保持＝针尖橙点=全件唯一球状小点（表盘/指针/刻度/锥形针尖均非球状）。 */
function drawProbeDev(ctx,opt){
  var press=Math.max(0,Math.min(1,opt.press||0));
  var PV=FLUID.PROBE_VIS;
  var DIAL_R=PV.dialR, DIAL_Y=-0.14, BODY_W=PV.bodyW, W2=BODY_W*0.5;
  var TIP_Y=PV.tipLen, TIP_R=PV.tipR; /* R6a-T1(10-1)：针尖纵位单源=tipLen 末端 */
  var DY=0.20, DH=0.22; /* 数显窗（表盘正下沿·与 bezel 下缘轻叠＝一体机身） */
  ctx.save();
  /* 表盘外壳（金属 bezel·线性渐变＝平面金属非球面高光） */
  var bg=ctx.createLinearGradient(-DIAL_R,DIAL_Y-DIAL_R,DIAL_R,DIAL_Y+DIAL_R);
  bg.addColorStop(0,C.metalC); bg.addColorStop(0.3,'#cfd8e0'); bg.addColorStop(0.62,C.metalA); bg.addColorStop(1,C.metalC);
  ctx.fillStyle=bg; ctx.beginPath(); ctx.arc(0,DIAL_Y,DIAL_R,0,7); ctx.fill();
  ctx.strokeStyle='rgba(38,48,58,0.85)'; ctx.lineWidth=0.018; ctx.stroke();
  /* 盘面 */
  ctx.fillStyle='#eef3f8'; ctx.beginPath(); ctx.arc(0,DIAL_Y,DIAL_R*0.86,0,7); ctx.fill();
  ctx.strokeStyle='rgba(90,108,124,0.5)'; ctx.lineWidth=0.008; ctx.stroke();
  /* 刻度环 270°（起 135°→过顶→终 45°·11 主刻度+副刻度·lineCap=butt 禁圆头＝禁球状端点） */
  var A0=Math.PI*0.75, SW2=Math.PI*1.5, i,a,r1,r2,major;
  ctx.save(); ctx.translate(0,DIAL_Y); ctx.lineCap='butt';
  for(i=0;i<=40;i++){
    a=A0+SW2*(i/40); major=(i%4===0);
    r1=DIAL_R*(major?0.60:0.68); r2=DIAL_R*0.80;
    ctx.strokeStyle=major?'rgba(40,54,68,0.9)':'rgba(110,128,144,0.55)';
    ctx.lineWidth=major?0.016:0.008;
    ctx.beginPath(); ctx.moveTo(Math.cos(a)*r1,Math.sin(a)*r1); ctx.lineTo(Math.cos(a)*r2,Math.sin(a)*r2); ctx.stroke();
  }
  /* 末段红区（超压警示·纯弧段非球） */
  ctx.strokeStyle='rgba(190,70,60,0.7)'; ctx.lineWidth=0.026;
  ctx.beginPath(); ctx.arc(0,0,DIAL_R*0.72,A0+SW2*0.8,A0+SW2); ctx.stroke();
  /* R8a-T8(12-9) 两档自动量程刻度数字：五主位（i=0/10/20/30/40）·档0=0/0.5/1/1.5/2 kPa·档1=0/5/10/15/20 kPa（横排小字·刻度环内侧）
   * R11a-T4(15-4) 气流档（rangeIdx===2）：opt.rangeMaxPa 单源（页面 RANGE_AIR=100Pa）→刻度 0/25/50/75/100 Pa（旧调用缺省=水路两档·契约零改） */
  var limK=(opt.rangeIdx===1)?20:2;
  ctx.font='600 0.05px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='rgba(40,54,68,0.85)';
  [0,10,20,30,40].forEach(function(k){
    var aa=A0+SW2*(k/40), rr2=DIAL_R*0.46;
    var v=(opt.rangeIdx===2&&opt.rangeMaxPa>0)?opt.rangeMaxPa*k/40:limK*k/40;
    var vs=(v%1===0?String(v):v.toFixed(1));
    ctx.fillText(vs,Math.cos(aa)*rr2,Math.sin(aa)*rr2);
  });
  /* R8a-T8 量程标签（opt.rangeLabel 可选·表盘中轴下方小字「2kPa」/「20kPa」） */
  if(opt.rangeLabel){ ctx.font='700 0.048px sans-serif'; ctx.fillStyle='rgba(90,110,128,0.95)'; ctx.fillText(String(opt.rangeLabel),0,DIAL_R*0.33); }
  /* 指针（press 0..1＝全行程·三角薄片＋轴心小圆环） */
  ctx.save(); ctx.rotate(A0+SW2*press);
  ctx.fillStyle='#c0392b';
  ctx.beginPath(); ctx.moveTo(-DIAL_R*0.17,-0.021); ctx.lineTo(DIAL_R*0.74,-0.006);
  ctx.lineTo(DIAL_R*0.74,0.006); ctx.lineTo(-DIAL_R*0.17,0.021); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle='#3d4b58'; ctx.beginPath(); ctx.arc(0,0,DIAL_R*0.085,0,7); ctx.fill();
  ctx.strokeStyle='rgba(20,28,36,0.7)'; ctx.lineWidth=0.010; ctx.stroke();
  ctx.restore();
  /* 数显窗（器材自身显示屏·非解说条·字号加大） */
  ctx.fillStyle='#0d1a24'; rr(ctx,-W2,DY,BODY_W,DH,0.05); ctx.fill();
  var sh2=ctx.createLinearGradient(0,DY,0,DY+DH*0.6);
  sh2.addColorStop(0,'rgba(150,200,230,0.20)'); sh2.addColorStop(1,'rgba(150,200,230,0)');
  ctx.fillStyle=sh2; rr(ctx,-W2,DY,BODY_W,DH,0.05); ctx.fill();
  ctx.strokeStyle='rgba(120,150,170,0.55)'; ctx.lineWidth=0.011; rr(ctx,-W2,DY,BODY_W,DH,0.05); ctx.stroke();
  var rt=String(opt.readText===undefined||opt.readText===null?'0':opt.readText);
  ctx.fillStyle='#57e38c'; ctx.font='700 '+(rt.length>5?0.098:0.135)+'px "Courier New",monospace';
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(rt,-0.03,DY+DH*0.44);
  ctx.font='600 0.066px sans-serif'; ctx.textAlign='right'; ctx.fillStyle='#3fae6c';
  ctx.fillText('Pa',W2-0.022,DY+DH*0.80);
  ctx.textAlign='left'; ctx.fillStyle='#4a90b0'; ctx.font='italic 0.072px serif'; ctx.fillText('p',-W2+0.022,DY+DH*0.80);
  /* 探杆（数显窗底→针尖·铭牌条为杆上轴环·R6a-T1(10-1)：细杆＋锥形针尖＋尖端小橙点） */
  ctx.fillStyle=C.metalB; rr(ctx,-0.038,DY+DH-0.02,0.076,TIP_Y-0.10-(DY+DH)+0.02,0.024); ctx.fill();
  ctx.strokeStyle='rgba(38,48,58,0.6)'; ctx.lineWidth=0.011; ctx.stroke();
  /* 铭牌条（R3b：subText=介质标签位·空气读大气压时亮「大气压」·设计书 v4.1 E1-P3） */
  if(opt.subText){
    ctx.fillStyle='rgba(60,74,88,0.88)'; rr(ctx,-0.16,DY+DH+0.010,0.32,0.050,0.017); ctx.fill();
    ctx.fillStyle='#f0a850'; ctx.font='700 0.044px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(String(opt.subText),0,DY+DH+0.036);
  }
  /* 锥形针尖（杆端→针尖收束·线性渐变金属＝非球状） */
  var ng2=ctx.createLinearGradient(-0.038,0,0.038,0);
  ng2.addColorStop(0,'#8fa1b0'); ng2.addColorStop(0.45,C.metalA); ng2.addColorStop(1,'#7d8d9c');
  ctx.fillStyle=ng2;
  ctx.beginPath(); ctx.moveTo(-0.038,TIP_Y-0.115); ctx.lineTo(0.038,TIP_Y-0.115);
  ctx.lineTo(0.007,TIP_Y-TIP_R*0.55); ctx.lineTo(-0.007,TIP_Y-TIP_R*0.55); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(38,48,58,0.6)'; ctx.lineWidth=0.010; ctx.stroke();
  /* 针尖小橙点＝全件唯一球状小点（采样点/读数锚点单源·球心恒 (0,TIP_Y)·页面 probeTipXY 同源；
   * 膜球已删＝形变读数由表盘指针承载·FLUID.probeMetalSphereDrawn 恒0） */
  var hg=ctx.createRadialGradient(-TIP_R*0.3,TIP_Y-TIP_R*0.3,TIP_R*0.1,0,TIP_Y,TIP_R);
  hg.addColorStop(0,'#f2c489'); hg.addColorStop(0.5,'#dd9448'); hg.addColorStop(1,'#96592a');
  ctx.fillStyle=hg; ctx.beginPath(); ctx.arc(0,TIP_Y,TIP_R,0,7); ctx.fill();
  ctx.strokeStyle='rgba(80,50,20,0.6)'; ctx.lineWidth=0.010; ctx.stroke();
  FLUID.probeTipDotDrawn=1;
  ctx.restore();
}
FLUID.PROBE_VIS={tipLen:0.55,tipR:0.045,bodyW:0.51,secondR:0,dialR:0.38}; /* R6a-T1(10-1)：换口径——头球参数（旧口径）已删；tipLen=探杆长（针尖本地纵位 TIP_Y 单源·页面 probeTipXY=原点+(0,tipLen·cell) 同源现算）·tipR=针尖橙点半径（全件唯一球状小点）·dialR/bodyW=R4b(8-4) 表盘口径不变·secondR=除针尖橙点外最大球状元素半径（表盘/指针/刻度环/锥形针尖均非球状＝0·探针㉛断言 secondR===0） */
FLUID.probeMetalSphereDrawn=0; /* R5a-T2(9-2)：金属球绘制旗——drawProbeDev 金属球绘制点已删＝恒0（探针案60断言·grep 辅证） */
FLUID.probeTipDotDrawn=0; /* R6a-T1(10-1)：针尖橙点绘制旗——drawProbeDev 每帧置1（探针案64断言·resetAll 归零） */
/* 风机（挂管口件·局部系：口在原点、轴沿+x，页面按口法向 rotate——同管塞范式）
 * opt={level(0..3),spin(叶轮角rad),ghost} */
function drawFanDev(ctx,opt){
  var lvl=Math.max(0,Math.min(3,opt.level||0)), spin=opt.spin||0, RT=FLUID.RT, W=FLUID.WALL;
  ctx.save();
  /* 插管嘴＋管口法兰 */
  var ng=ctx.createLinearGradient(0,-0.2,0,0.2);
  ng.addColorStop(0,C.metalC); ng.addColorStop(0.4,C.metalA); ng.addColorStop(1,C.metalB);
  ctx.fillStyle=ng; rr(ctx,0.02,-(RT+W)*1.2,0.30,2*(RT+W)*1.2,0.03); ctx.fill();
  ctx.strokeStyle='rgba(38,48,58,0.7)'; ctx.lineWidth=0.012; ctx.stroke();
  drawFlange(ctx,{x:0.05,y:0,side:'E'},RT+W);
  /* 支臂 */
  ctx.fillStyle=C.metalB; rr(ctx,0.24,-0.055,0.16,0.11,0.025); ctx.fill();
  ctx.strokeStyle='rgba(38,48,58,0.5)'; ctx.lineWidth=0.008; ctx.stroke();
  /* 蜗壳 */
  ctx.save(); ctx.translate(0.52,0);
  var hg2=ctx.createRadialGradient(-0.07,-0.09,0.02,0,0,0.32);
  hg2.addColorStop(0,'#dde4ea'); hg2.addColorStop(0.65,C.metalA); hg2.addColorStop(1,C.metalC);
  ctx.fillStyle=hg2; ctx.beginPath(); ctx.arc(0,0,0.30,0,7); ctx.fill();
  ctx.strokeStyle='rgba(38,48,58,0.8)'; ctx.lineWidth=0.016; ctx.stroke();
  ctx.fillStyle='#1d2730'; ctx.beginPath(); ctx.arc(0,0,0.235,0,7); ctx.fill();
  /* 叶轮（spin 驱动） */
  ctx.save(); ctx.rotate(spin);
  for(var b=0;b<5;b++){
    ctx.save(); ctx.rotate(b*Math.PI*2/5);
    var blg=ctx.createLinearGradient(0.03,0,0.20,0);
    blg.addColorStop(0,'#93a5b4'); blg.addColorStop(1,'#d8e0e7');
    ctx.fillStyle=blg;
    ctx.beginPath(); ctx.moveTo(0.035,-0.030); ctx.quadraticCurveTo(0.13,-0.062,0.205,-0.012);
    ctx.quadraticCurveTo(0.14,0.022,0.035,0.030); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='rgba(30,40,50,0.45)'; ctx.lineWidth=0.006; ctx.stroke();
    ctx.restore();
  }
  var hub=ctx.createRadialGradient(-0.012,-0.012,0.005,0,0,0.052);
  hub.addColorStop(0,'#f2ca74'); hub.addColorStop(1,'#a8783a');
  ctx.fillStyle=hub; ctx.beginPath(); ctx.arc(0,0,0.052,0,7); ctx.fill();
  ctx.strokeStyle='rgba(60,40,10,0.6)'; ctx.lineWidth=0.008; ctx.stroke();
  ctx.restore();
  /* 防护格栅 */
  ctx.strokeStyle='rgba(212,224,234,0.5)'; ctx.lineWidth=0.008;
  [0.095,0.16,0.222].forEach(function(rr2){ ctx.beginPath(); ctx.arc(0,0,rr2,0,7); ctx.stroke(); });
  for(var wi=0;wi<8;wi++){ var a2=wi*Math.PI/4;
    ctx.beginPath(); ctx.moveTo(Math.cos(a2)*0.055,Math.sin(a2)*0.055); ctx.lineTo(Math.cos(a2)*0.226,Math.sin(a2)*0.226); ctx.stroke(); }
  ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=0.022;
  ctx.beginPath(); ctx.arc(0,0,0.268,Math.PI*1.05,Math.PI*1.45); ctx.stroke();
  /* 三档风速 LED 牌 */
  ctx.fillStyle='rgba(52,64,76,0.9)'; rr(ctx,-0.17,0.30,0.34,0.085,0.025); ctx.fill();
  for(var li=0;li<3;li++){
    ctx.fillStyle=li<lvl?'#4ce07e':'#59646d';
    ctx.beginPath(); ctx.arc(-0.105+li*0.105,0.3425,0.024,0,7); ctx.fill();
    ctx.strokeStyle='rgba(20,28,36,0.7)'; ctx.lineWidth=0.006; ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

/* --- 薄包装（gallery/页面 PROPS 调用面·R1a：删 pipe_u/pipe_venturi/water_tank，增 deep_tank/pipe_straight_thin；R4b(8-6)：随件退役删除） --- */
['pipe_straight','pipe_straight_thin','pipe_bend90','pipe_tee','pipe_funnel','faucet_valve','pipe_plug','deep_tank','pressure_probe','water_source_fan'].forEach(function(tp){
  PROPS[tp] = function(ctx,x,y,opt){
    opt=opt||{}; FLUID.draw(ctx,tp,x,y,opt);
  };
});
PROPS.FLUID_IDS=['pipe_straight','pipe_straight_thin','pipe_bend90','pipe_tee','pipe_funnel','faucet_valve','pipe_plug','deep_tank','pressure_probe','water_source_fan'];

})(window);
