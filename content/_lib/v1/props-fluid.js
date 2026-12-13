(function(global){
'use strict';
const PROPS = global.PROPS = global.PROPS || {};

/* ============================================================
 * props-fluid.js — 第九章「压强」流体器材件 v1（C9-D1 水管沙盒核心·2026-12-14）
 * 设计依据：八下-第9章-设计书.md v3（物理锁⑬管件俄罗斯方块式变换＋⑧水龙头五态＋⑭丝滑锁；实验原创红线：全部件原创矢量绘制，
 *   教材图只作意境参考；质感=渐变+高光多层模拟，验收线≥书本插画级）。
 * 件清单（8件，基础形状各画一次，朝向由 ctx 90°步进旋转变换实现——禁多朝向 sprite 副本，物理锁⑬）：
 *   pipe_straight 直管 / pipe_bend90 90°弯（弯曲半径可调 bendR 0=直角拐点~1=格内四分之一圆弧，v3①）/ pipe_u U形管（占2格）
 *   pipe_tee 三通 / pipe_funnel 漏斗（变径：宽口→窄管，粒子窄处提速的 D1 承载件）/ faucet_valve 水龙头阀门（open 0..1 拧动两态）
 *   pipe_plug 管塞（挂管口，塞入/拔出两态由页面驱动）/ water_tank 高位水箱（剖面矩形水箱，占2×2格，固定件非托盘件）
 * C9-D2 追加（2026-12-14·append-only 八件零改）：
 *   pipe_venturi 变径管（粗-窄-粗一体件，占3×1格，喉部 r=0.5RT→粒子窄处提速色阶转暖的 D2 承载件，E1-P8）
 *   pressure_probe 电子压强计（自由拖放件非网格件：数显屏/朝向旋钮/橡皮膜为 opt 驱动可动层，多实例≤3，E1-P3~P7）
 *   water_source_fan 风机（挂管口如管塞：三档风速 LED+叶轮 spin 可动层，气体模式风源，E1-P9）
 *   vessel_wide/vessel_tall 异形对照容器（矮宽盘/细高柱·预设专用内部件：不进 TYPES/FLUID_IDS/托盘，E1-P6；代码矢量绘制不挂 onSprite）
 * 水色随密度微变：opt.rhoK=ρ/(1×10³)（0.8酒精~1.06盐水）→ fillWater/drawTank 水色在冷淡↔深青间线性微调（E1-P5）。
 * 网格契约（物理锁⑬）：1格=1×1局部单位，局部坐标原点=件bbox中心，y向下；接口统一在格边中点（ports）；
 *   cells=占格中心局部坐标（页面负责旋转/归一化到锚格）；paths=水流中心线（采样点含半径r与面积系数area，粒子贴中心线流）。
 * 锚点约定：网格件锚=bbox中心（旋转件圆心锚点先例，规则13例外；gallery 卡内自定 paint 不走底面中心基线）。
 * 命名守卫：water_tank 与 props.js 第六章水槽 sprite 件同名——本库仅在 props.js 未先行定义时占用该名
 *   （c9 实验页 script 顺序 sfx→props-fluid→core 不载 props.js → 页内 water_tank=本库高位水箱）；
 *   同时恒导出别名 PROPS.fluid_water_tank（gallery 展示卡用，防与旧水槽卡互踩，他章资产零影响）。
 * 绘制契约：PROPS.FLUID.draw(ctx,type,x,y,opt) 主入口；opt={cell(px格尺寸),rot(0-3),mirror,bendR(0..1仅bend90),
 *   waterLevel(世界px液面y·null=无水·水面恒水平=只认世界y，物理锁⑬),t(时间s·波纹相位),selected,open(faucet 0..1),
 *   waterFrac(tank 0..1),plugIn(plug塞入进度0..1),ghost(0..1拖影透明度)}；各件薄包装同签名。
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
FLUID.RT = 0.16;      // 管内半径（格单位·全族同管径=同卡扣同管径铁律）
FLUID.WALL = 0.052;   // 管壁厚度（格单位）
FLUID.FUNNEL_R0 = 0.40; // 漏斗宽口半径
FLUID.VENT_K = 0.5;     // 变径管喉部半径比（r_throat = VENT_K·RT·E1-P8 窄处提速源）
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
FLUID.geom = function(type, bendR){
  var key = type+'|'+(type==='pipe_bend90'?(Math.round((bendR||0)*100)/100):'-');
  if (GEOM_CACHE[key]) return GEOM_CACHE[key];
  var g={cells:[[0,0]],ports:[],paths:[],polys:[],type:type,bendR:bendR||0};
  var RT=FLUID.RT;
  function constR(){ return RT; }
  function mkPath(pts,rFn){ var s=stampRadii(samplePath(pts),rFn||constR); g.paths.push(s); g.polys.push(polyOf(s)); return s; }
  if(type==='pipe_straight'||type==='faucet_valve'){
    g.ports=[{x:-0.5,y:0,side:'W'},{x:0.5,y:0,side:'E'}];
    mkPath([{x:-0.5,y:0},{x:0.5,y:0}]);
  }else if(type==='pipe_bend90'){
    var b=Math.max(0,Math.min(1,bendR||0)), d=0.5*b;
    g.ports=[{x:-0.5,y:0,side:'W'},{x:0,y:0.5,side:'S'}];
    var pts;
    if(d<0.02){ pts=[{x:-0.5,y:0},{x:0,y:0},{x:0,y:0.5}]; }
    else{ pts=[{x:-0.5,y:0},{x:-d,y:0}].concat(arcPts(-d,d,d,-Math.PI/2,0,Math.max(4,Math.round(d*40)))).concat([{x:0,y:d},{x:0,y:0.5}]); }
    mkPath(pts);
  }else if(type==='pipe_u'){
    g.cells=[[-0.5,0],[0.5,0]];
    g.ports=[{x:-0.5,y:-0.5,side:'N'},{x:0.5,y:-0.5,side:'N'}];
    var rf=0.16;
    var pu=[{x:-0.5,y:-0.5},{x:-0.5,y:0.25-rf}]
      .concat(arcPts(-0.5+rf,0.25-rf,rf,Math.PI,Math.PI/2,8))
      .concat([{x:0.5-rf,y:0.25}])
      .concat(arcPts(0.5-rf,0.25-rf,rf,Math.PI/2,0,8))
      .concat([{x:0.5,y:0.25-rf},{x:0.5,y:-0.5}]);
    mkPath(pu);
  }else if(type==='pipe_tee'){
    g.ports=[{x:-0.5,y:0,side:'W'},{x:0.5,y:0,side:'E'},{x:0,y:0.5,side:'S'}];
    mkPath([{x:-0.5,y:0},{x:0.5,y:0}]);
    mkPath([{x:0,y:0},{x:0,y:0.5}]);
  }else if(type==='pipe_funnel'){
    g.ports=[{x:0,y:-0.5,side:'N',wide:true},{x:0,y:0.5,side:'S'}];
    mkPath([{x:0,y:-0.5},{x:0,y:0.5}],function(p){
      if(p.y<-0.08) return FLUID.FUNNEL_R0+(RT-FLUID.FUNNEL_R0)*Math.min(1,(p.y+0.5)/0.42);
      return RT;
    });
  }else if(type==='pipe_venturi'){
    /* 粗-窄-粗一体件（3×1格）：喉部 r=VENT_K·RT 余弦平滑过渡，接口恒在格边中点（锁⑬） */
    g.cells=[[-1,0],[0,0],[1,0]];
    g.ports=[{x:-1.5,y:0,side:'W'},{x:1.5,y:0,side:'E'}];
    mkPath([{x:-1.5,y:0},{x:1.5,y:0}],function(p){
      var k=Math.max(0,1-Math.abs(p.x)/1.05);
      var t=0.5-0.5*Math.cos(Math.PI*k); /* 0→1 平滑收窄 */
      return RT*(1-(1-FLUID.VENT_K)*t);
    });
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
  }else if(type==='water_tank'){
    g.cells=[[-0.5,-0.5],[0.5,-0.5],[-0.5,0.5],[0.5,0.5]];
    g.ports=[{x:1,y:0.5,side:'E'}]; /* 出水口=右下格 E 边中点 */
  }else if(type==='pipe_plug'){
    g.ports=[];
  }
  GEOM_CACHE[key]=g;
  return g;
};
FLUID.TYPES=['pipe_straight','pipe_bend90','pipe_u','pipe_tee','pipe_funnel','faucet_valve','pipe_plug','water_tank','pipe_venturi','pressure_probe','water_source_fan'];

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
  if(type==='water_tank') drawTank(ctx,opt);
  else if(type==='pipe_plug') drawPlug(ctx,opt);
  else if(type==='pipe_venturi') drawVarTube(ctx,type,opt);
  else if(type==='pressure_probe') drawProbeDev(ctx,opt);
  else if(type==='water_source_fan') drawFanDev(ctx,opt);
  else if(type==='vessel_wide'||type==='vessel_tall') drawVesselDev(ctx,type,opt);
  else if(type==='pipe_funnel') drawFunnel(ctx,opt);
  else if(type==='faucet_valve') drawPipeBody(ctx,type,opt), drawValve(ctx,opt);
  else drawPipeBody(ctx,type,opt);
  ctx.restore();
  if(opt.selected) selRing(ctx,x,y,cell*(type==='pipe_u'?1.16:type==='water_tank'?1.5:type==='pressure_probe'?0.5:type==='water_source_fan'?0.5:type==='vessel_tall'?1.7:type==='vessel_wide'?1.2:0.62));
};

function selRing(ctx,x,y,r){
  ctx.save(); ctx.strokeStyle=C.sel; ctx.lineWidth=2.5; ctx.setLineDash([6,4]);
  ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
}

/* 管体通用：外壁→管壁→内腔→水（世界液面只认 worldY=waterLevel，随件旋转水面恒水平·物理锁⑬）→内壁描边→卡扣法兰 */
function drawPipeBody(ctx,type,opt){
  var g=FLUID.geom(type,opt.bendR), RT=FLUID.RT, W=FLUID.WALL;
  /* 水填充需要世界坐标液面→换算到局部：调用方在 ctx 已 rotate+scale；
     waterLevel(世界px) 与件原点世界坐标由 opt 传入：opt.wl={x,y}=液面点在局部未变换系的世界坐标 */
  g.paths.forEach(function(samples,pi){
    strokeTube(ctx,samples,2*(RT+W),C.wallOut);
    strokeTube(ctx,samples,2*(RT+W)*0.82,C.wallMid);
    strokeTube(ctx,samples,2*RT,C.cavity);
    /* 内腔顶部阴影（立体感） */
    ctx.save(); clipPoly(ctx,g.polys[pi]);
    var sh=ctx.createLinearGradient(0,-0.5,0,0.5);
    sh.addColorStop(0,C.cavityShade); sh.addColorStop(0.5,'rgba(93,113,134,0)');
    ctx.fillStyle=sh; ctx.fillRect(-1.2,-1.2,2.4,2.4);
    fillWater(ctx,g.polys[pi],opt);
    ctx.restore();
    strokeTube(ctx,samples,2*RT,'rgba(120,145,168,0.55)',true);
  });
  g.ports.forEach(function(p){ if(!p.wide) drawFlange(ctx,p,RT+W); });
}
function strokeTube(ctx,samples,lw,color,thin){
  ctx.save(); ctx.lineWidth=lw; ctx.strokeStyle=color; ctx.lineJoin='round'; ctx.lineCap='round';
  if(thin) ctx.lineWidth=Math.max(0.012,lw*0.02);
  ctx.beginPath(); ctx.moveTo(samples[0].x,samples[0].y);
  for(var i=1;i<samples.length;i++) ctx.lineTo(samples[i].x,samples[i].y);
  ctx.stroke(); ctx.restore();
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
  /* 液面高光波纹线（sin 确定性波动=静止轻微晃动承载） */
  ctx.beginPath();
  var N=26;
  for(var i=0;i<=N;i++){
    var k=i/N, wx=p1.x+dx*dl*k, wy=p1.y+dy*dl*k;
    var rip=Math.sin(k*14+t*2.4)*(0.006+0.004*Math.sin(t*1.3+k*5))*(opt.ripple===false?0:1);
    var X=wx+px*rip, Y=wy+py*rip;
    if(i===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y);
  }
  ctx.strokeStyle=C.surface; ctx.lineWidth=0.028; ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=0.012;
  ctx.beginPath();
  for(var j=0;j<=N;j++){
    var k2=j/N, wx2=p1.x+dx*dl*k2, wy2=p1.y+dy*dl*k2;
    var rip2=Math.sin(k2*9-t*1.7)*0.008*(opt.ripple===false?0:1);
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

/* 漏斗：宽口喇叭+窄管（变径件：粒子窄处提速的 D1 承载），口沿高光 */
function drawFunnel(ctx,opt){
  var g=FLUID.geom('pipe_funnel'), s=g.paths[0], RT=FLUID.RT, W=FLUID.WALL;
  /* 锥形外壁：按采样点半径+WALL 描两侧轮廓 */
  ctx.save();
  ctx.beginPath();
  var i,n=s.length;
  for(i=0;i<n;i++){ var p=s[i], q=s[Math.min(i+1,n-1)], w2=s[Math.max(i-1,0)];
    var tx=q.x-w2.x,ty=q.y-w2.y,tl=Math.sqrt(tx*tx+ty*ty)||1; var nx=-ty/tl,ny=tx/tl, r=p.r+W;
    var X=p.x+nx*r,Y=p.y+ny*r; if(i===0)ctx.moveTo(X,Y);else ctx.lineTo(X,Y); }
  for(i=n-1;i>=0;i--){ var p2=s[i], q2=s[Math.min(i+1,n-1)], w3=s[Math.max(i-1,0)];
    var tx2=q2.x-w3.x,ty2=q2.y-w3.y,tl2=Math.sqrt(tx2*tx2+ty2*ty2)||1; var nx2=-ty2/tl2,ny2=tx2/tl2, r2=p2.r+W;
    ctx.lineTo(p2.x-nx2*r2,p2.y-ny2*r2); }
  ctx.closePath();
  var wg=ctx.createLinearGradient(-0.45,0,0.45,0);
  wg.addColorStop(0,C.wallOut); wg.addColorStop(0.35,C.wallHi); wg.addColorStop(0.6,C.wallMid); wg.addColorStop(1,C.wallOut);
  ctx.fillStyle=wg; ctx.fill();
  ctx.strokeStyle='rgba(50,64,78,0.7)'; ctx.lineWidth=0.012; ctx.stroke();
  /* 内腔+水 */
  ctx.save(); clipPoly(ctx,g.polys[0]);
  ctx.fillStyle=C.cavity; ctx.fillRect(-0.6,-0.6,1.2,1.2);
  fillWater(ctx,g.polys[0],opt);
  ctx.restore();
  /* 口沿：宽口椭圆缘高光 */
  ctx.beginPath(); ctx.ellipse(0,-0.5,FLUID.FUNNEL_R0+W,0.05,0,0,Math.PI*2);
  ctx.fillStyle=C.flangeHi; ctx.fill();
  ctx.strokeStyle='rgba(50,64,78,0.6)'; ctx.lineWidth=0.012; ctx.stroke();
  drawFlange(ctx,{x:0,y:0.5,side:'S'},RT+W);
  ctx.restore();
}

/* 水龙头：直管体+中央阀体（金属渐变）+手轮（open 0..1 拧动：手轮转角+阀杆升降） */
function drawValve(ctx,opt){
  var open=Math.max(0,Math.min(1,opt.open||0));
  ctx.save();
  /* 阀体 */
  var bg=ctx.createLinearGradient(-0.14,0,0.14,0);
  bg.addColorStop(0,C.metalC); bg.addColorStop(0.4,C.metalA); bg.addColorStop(0.75,C.metalB); bg.addColorStop(1,C.metalC);
  ctx.fillStyle=bg;
  rr(ctx,-0.13,-0.30,0.26,0.34,0.05); ctx.fill();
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

/* 高位水箱：金属支架+剖面矩形箱体（内壁可见）+水位（waterFrac）+出水口卡扣喷嘴+溢流口 */
function drawTank(ctx,opt){
  var frac=Math.max(0,Math.min(1,opt.waterFrac===undefined?0.72:opt.waterFrac)), t=opt.t||0;
  /* 局部系：bbox 2×2，原点中心；箱体 (-0.86,-0.92)~(0.86,0.62)，支架腿到 y=1 */
  ctx.save();
  /* 支架腿（金属） */
  var lg=ctx.createLinearGradient(0,0,0.12,0);
  lg.addColorStop(0,C.metalC); lg.addColorStop(0.5,C.metalA); lg.addColorStop(1,C.metalB);
  [[-0.72,0.55],[0.60,0.55]].forEach(function(p){
    ctx.fillStyle=lg; rr(ctx,p[0],p[1],0.12,0.45,0.02); ctx.fill();
    ctx.strokeStyle='rgba(40,50,60,0.6)'; ctx.lineWidth=0.012; ctx.stroke();
  });
  ctx.fillStyle=lg; rr(ctx,-0.86,0.94,1.72,0.07,0.02); ctx.fill();
  /* 箱体外壁 */
  var bg=ctx.createLinearGradient(-0.9,0,0.9,0);
  bg.addColorStop(0,C.metalC); bg.addColorStop(0.18,C.tankBody); bg.addColorStop(0.55,'#c6d2dc'); bg.addColorStop(0.85,C.metalB); bg.addColorStop(1,C.metalC);
  ctx.fillStyle=bg;
  rr(ctx,-0.9,-0.95,1.8,1.6,0.07); ctx.fill();
  ctx.strokeStyle='rgba(40,50,60,0.8)'; ctx.lineWidth=0.02; ctx.stroke();
  /* 内腔（剖面开口） */
  var ix=-0.76,iy=-0.82,iw=1.52,ih=1.34;
  ctx.save();
  rr(ctx,ix,iy,iw,ih,0.04); ctx.clip();
  ctx.fillStyle=C.tankIn; ctx.fillRect(ix,iy,iw,ih);
  /* 水体（水位 frac：内腔底起） */
  if(frac>0.005){
    var wy=iy+ih*(1-frac);
    var wg=ctx.createLinearGradient(0,wy,0,iy+ih);
    var wc2=waterTint(opt.rhoK);
    wg.addColorStop(0,wc2.top); wg.addColorStop(1,wc2.bot);
    ctx.fillStyle=wg; ctx.fillRect(ix,wy,iw,iy+ih-wy);
    /* 水面高光波纹（世界水平：水箱不旋转，局部=世界） */
    ctx.beginPath();
    for(var i=0;i<=30;i++){ var k=i/30, X=ix+iw*k, Y=wy+Math.sin(k*12+t*2.1)*0.012+Math.sin(k*5-t*1.1)*0.008;
      if(i===0)ctx.moveTo(X,Y);else ctx.lineTo(X,Y); }
    ctx.strokeStyle=C.surface; ctx.lineWidth=0.03; ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,0.45)'; ctx.lineWidth=0.014;
    ctx.beginPath();
    for(var j=0;j<=30;j++){ var k2=j/30, X2=ix+iw*k2, Y2=wy+0.05+Math.sin(k2*9-t*1.6)*0.01;
      if(j===0)ctx.moveTo(X2,Y2);else ctx.lineTo(X2,Y2); }
    ctx.stroke();
  }
  /* 内壁厚度阴影 */
  var sh=ctx.createLinearGradient(ix,0,ix+0.14,0);
  sh.addColorStop(0,'rgba(70,88,104,0.35)'); sh.addColorStop(1,'rgba(70,88,104,0)');
  ctx.fillStyle=sh; ctx.fillRect(ix,iy,0.14,ih);
  var sh2=ctx.createLinearGradient(ix+iw,0,ix+iw-0.14,0);
  sh2.addColorStop(0,'rgba(70,88,104,0.3)'); sh2.addColorStop(1,'rgba(70,88,104,0)');
  ctx.fillStyle=sh2; ctx.fillRect(ix+iw-0.14,iy,0.14,ih);
  ctx.restore();
  ctx.strokeStyle='rgba(50,64,78,0.85)'; ctx.lineWidth=0.022; rr(ctx,ix,iy,iw,ih,0.04); ctx.stroke();
  /* 水位刻度线（图纸风） */
  ctx.strokeStyle='rgba(90,110,130,0.5)'; ctx.lineWidth=0.008;
  for(var m=1;m<4;m++){ var my=iy+ih*m/4;
    ctx.beginPath(); ctx.moveTo(ix+iw-0.16,my); ctx.lineTo(ix+iw-0.02,my); ctx.stroke(); }
  /* 出水口喷嘴（右下 E 边中点 (1,0.5)）+卡扣法兰 */
  var ng=ctx.createLinearGradient(0,0.38,0,0.62);
  ng.addColorStop(0,C.metalC); ng.addColorStop(0.5,C.metalA); ng.addColorStop(1,C.metalB);
  ctx.fillStyle=ng; rr(ctx,0.86,0.38,0.14,0.24,0.03); ctx.fill();
  ctx.strokeStyle='rgba(40,50,60,0.7)'; ctx.lineWidth=0.012; ctx.stroke();
  drawFlange(ctx,{x:1,y:0.5,side:'E'},FLUID.RT+FLUID.WALL);
  /* 顶部溢流口小唇 */
  ctx.fillStyle=C.metalB; rr(ctx,-0.9,-0.99,1.8,0.06,0.02); ctx.fill();
  ctx.strokeStyle='rgba(40,50,60,0.6)'; ctx.lineWidth=0.01; ctx.stroke();
  /* 铭牌 */
  ctx.fillStyle='rgba(255,255,255,0.75)'; rr(ctx,-0.34,-0.72,0.68,0.2,0.03); ctx.fill();
  ctx.strokeStyle='rgba(70,88,104,0.6)'; ctx.lineWidth=0.008; ctx.stroke();
  ctx.fillStyle='#46586a'; ctx.font='0.11px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText('高位水箱',0,-0.617);
  ctx.restore();
}

/* --- C9-D2 追加段：密度水色插值＋变径管/电子压强计/风机/异形容器（append-only·既有件绘制零改） --- */
function waterTint(rhoK){
  var k=(rhoK===undefined||rhoK===null)?1:rhoK;
  var t=Math.max(0,Math.min(1,(k-0.8)/(1.06-0.8)));
  function mix(a,b){ return 'rgba('+Math.round(a[0]+(b[0]-a[0])*t)+','+Math.round(a[1]+(b[1]-a[1])*t)+','+Math.round(a[2]+(b[2]-a[2])*t)+','+(a[3]+(b[3]-a[3])*t).toFixed(3)+')'; }
  return { top:mix([158,216,236,0.74],[104,188,242,0.86]), bot:mix([80,148,198,0.78],[28,100,180,0.90]) };
}
/* 变径管/容器通用：沿采样半径描外轮廓（可变径版的 strokeTube） */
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
/* 变径管（粗-窄-粗）：外壁渐变＋内腔＋水＋喉部标识环＋两端卡扣法兰（锁⑬：单画＋旋转变换） */
function drawVarTube(ctx,type,opt){
  var g=FLUID.geom(type,opt.bendR), s=g.paths[0], W=FLUID.WALL;
  ctx.save();
  tubeOutline(ctx,s,W);
  var wg=ctx.createLinearGradient(0,-0.30,0,0.30);
  wg.addColorStop(0,C.wallOut); wg.addColorStop(0.3,C.wallHi); wg.addColorStop(0.62,C.wallMid); wg.addColorStop(1,C.wallOut);
  ctx.fillStyle=wg; ctx.fill();
  ctx.strokeStyle='rgba(50,64,78,0.7)'; ctx.lineWidth=0.012; ctx.stroke();
  ctx.save(); clipPoly(ctx,g.polys[0]);
  ctx.fillStyle=C.cavity; ctx.fillRect(-1.6,-0.6,3.2,1.2);
  var sh=ctx.createLinearGradient(0,-0.3,0,0.3);
  sh.addColorStop(0,C.cavityShade); sh.addColorStop(0.5,'rgba(93,113,134,0)');
  ctx.fillStyle=sh; ctx.fillRect(-1.6,-0.6,3.2,1.2);
  fillWater(ctx,g.polys[0],opt);
  /* 喉部标识：窄段两圈细环（教学可见「窄处」） */
  ctx.strokeStyle='rgba(90,120,150,0.4)'; ctx.lineWidth=0.01;
  [-0.22,0.22].forEach(function(xx){ ctx.beginPath(); ctx.moveTo(xx,-FLUID.RT*FLUID.VENT_K); ctx.lineTo(xx,FLUID.RT*FLUID.VENT_K); ctx.stroke(); });
  ctx.restore();
  tubeOutline(ctx,s,0);
  ctx.strokeStyle='rgba(120,145,168,0.4)'; ctx.lineWidth=0.008; ctx.stroke();
  drawFlange(ctx,{x:-1.5,y:0,side:'W'},FLUID.RT+W);
  drawFlange(ctx,{x:1.5,y:0,side:'E'},FLUID.RT+W);
  ctx.restore();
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
/* 电子压强计（自由拖放件）：数显屏/朝向旋钮/橡皮膜＝opt 驱动可动层（E1-P3~P7·红线19 代码绘制不挂 onSprite）
 * opt={orient(0朝上/1朝下/2朝侧),press(0..1膜鼓包),memDir{x,y}(页面平滑插值的膜法向),readText(数显字符串),t} */
function drawProbeDev(ctx,opt){
  var t=opt.t||0, press=Math.max(0,Math.min(1,opt.press||0));
  var md=opt.memDir||{x:0,y:1};
  var ml=Math.sqrt(md.x*md.x+md.y*md.y)||1; md={x:md.x/ml,y:md.y/ml};
  ctx.save();
  /* 信号线（确定性波动曲线） */
  ctx.strokeStyle='#3a444e'; ctx.lineWidth=0.026; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(0.04,-0.32);
  ctx.bezierCurveTo(0.18,-0.50+Math.sin(t*1.7)*0.012,-0.20,-0.58+Math.sin(t*1.3+1)*0.014,-0.32,-0.44+Math.sin(t*1.1)*0.016);
  ctx.stroke();
  /* 机身 */
  var bg=ctx.createLinearGradient(-0.17,0,0.17,0);
  bg.addColorStop(0,C.metalC); bg.addColorStop(0.22,'#cfd8e0'); bg.addColorStop(0.55,C.metalA); bg.addColorStop(0.8,C.metalB); bg.addColorStop(1,C.metalC);
  ctx.fillStyle=bg; rr(ctx,-0.17,-0.32,0.34,0.44,0.07); ctx.fill();
  ctx.strokeStyle='rgba(38,48,58,0.8)'; ctx.lineWidth=0.014; ctx.stroke();
  /* 数显屏（器材自身显示屏·非解说条） */
  ctx.fillStyle='#0d1a24'; rr(ctx,-0.135,-0.265,0.27,0.185,0.035); ctx.fill();
  var sh2=ctx.createLinearGradient(0,-0.265,0,-0.14);
  sh2.addColorStop(0,'rgba(150,200,230,0.18)'); sh2.addColorStop(1,'rgba(150,200,230,0)');
  ctx.fillStyle=sh2; rr(ctx,-0.135,-0.265,0.27,0.185,0.035); ctx.fill();
  ctx.strokeStyle='rgba(120,150,170,0.5)'; ctx.lineWidth=0.008; rr(ctx,-0.135,-0.265,0.27,0.185,0.035); ctx.stroke();
  ctx.fillStyle='#57e38c'; ctx.font='700 0.086px "Courier New",monospace'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(opt.readText||'0',-0.015,-0.19);
  ctx.font='600 0.042px sans-serif'; ctx.textAlign='right'; ctx.fillStyle='#3fae6c';
  ctx.fillText('Pa',0.122,-0.115);
  ctx.textAlign='left'; ctx.fillStyle='#4a90b0'; ctx.font='italic 0.046px serif'; ctx.fillText('p',-0.124,-0.113);
  /* 铭牌条 */
  ctx.fillStyle='rgba(60,74,88,0.7)'; rr(ctx,-0.095,0.048,0.19,0.034,0.012); ctx.fill();
  /* 朝向旋钮（左侧·三态刻度点＋指针） */
  ctx.save(); ctx.translate(-0.215,-0.02);
  var kg=ctx.createRadialGradient(-0.015,-0.02,0.005,0,0,0.062);
  kg.addColorStop(0,'#d7dee5'); kg.addColorStop(1,C.metalB);
  ctx.fillStyle=kg; ctx.beginPath(); ctx.arc(0,0,0.062,0,7); ctx.fill();
  ctx.strokeStyle='rgba(38,48,58,0.7)'; ctx.lineWidth=0.01; ctx.stroke();
  var ka=[-Math.PI/2,Math.PI/2,0][opt.orient===undefined?1:(opt.orient&3)%3];
  ctx.strokeStyle='#b03a3a'; ctx.lineWidth=0.018; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(ka)*0.045,Math.sin(ka)*0.045); ctx.stroke();
  ctx.fillStyle='rgba(70,88,104,0.85)';
  [-Math.PI/2,Math.PI/2,0].forEach(function(a){ ctx.beginPath(); ctx.arc(Math.cos(a)*0.085,Math.sin(a)*0.085,0.009,0,7); ctx.fill(); });
  ctx.restore();
  /* 探杆＋测头 */
  ctx.fillStyle=C.metalB; rr(ctx,-0.032,0.115,0.064,0.10,0.02); ctx.fill();
  ctx.strokeStyle='rgba(38,48,58,0.6)'; ctx.lineWidth=0.008; ctx.stroke();
  var hg=ctx.createRadialGradient(-0.025,0.215,0.012,0,0.245,0.10);
  hg.addColorStop(0,'#e6ebf0'); hg.addColorStop(0.6,C.metalA); hg.addColorStop(1,C.metalC);
  ctx.fillStyle=hg; ctx.beginPath(); ctx.arc(0,0.245,0.088,0,7); ctx.fill();
  ctx.strokeStyle='rgba(38,48,58,0.75)'; ctx.lineWidth=0.012; ctx.stroke();
  /* 橡皮膜（法向=memDir·鼓包=press·可见形变 E1-P3） */
  var bulge=0.016+press*0.05;
  ctx.save(); ctx.translate(md.x*(0.088+bulge*0.5),md.y*(0.088+bulge*0.5)); ctx.rotate(Math.atan2(md.y,md.x));
  var mg=ctx.createLinearGradient(0,-0.062,0,0.062);
  mg.addColorStop(0,'#e2ac70'); mg.addColorStop(0.5,'#c98a4b'); mg.addColorStop(1,'#8f5f31');
  ctx.fillStyle=mg;
  ctx.beginPath(); ctx.ellipse(bulge*0.3,0,bulge*0.8+0.016,0.062,0,0,7); ctx.fill();
  ctx.strokeStyle='rgba(80,50,20,0.6)'; ctx.lineWidth=0.009; ctx.stroke();
  ctx.strokeStyle='rgba(255,236,206,0.5)'; ctx.lineWidth=0.008;
  ctx.beginPath(); ctx.ellipse(bulge*0.15,-0.022,bulge*0.4+0.01,0.019,0,Math.PI*1.08,Math.PI*1.82); ctx.stroke();
  ctx.restore();
  ctx.restore();
}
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

/* --- 薄包装（gallery/页面 PROPS 调用面） --- */
['pipe_straight','pipe_bend90','pipe_u','pipe_tee','pipe_funnel','faucet_valve','pipe_plug','water_tank','pipe_venturi','pressure_probe','water_source_fan'].forEach(function(tp){
  PROPS[tp==='water_tank'&&!PROPS.water_tank?'water_tank':(tp==='water_tank'?'fluid_water_tank':tp)] = function(ctx,x,y,opt){
    opt=opt||{}; FLUID.draw(ctx,tp,x,y,opt);
  };
});
if(!PROPS.water_tank) PROPS.water_tank=PROPS.fluid_water_tank; /* props.js 未载时占用标准名 */
PROPS.FLUID_IDS=['pipe_straight','pipe_bend90','pipe_u','pipe_tee','pipe_funnel','faucet_valve','pipe_plug','fluid_water_tank','pipe_venturi','pressure_probe','water_source_fan'];

})(window);
