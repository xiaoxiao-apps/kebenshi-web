/* ============================================================================
 * exp-fluid-core.js — C9 实验1「水管沙盒」核心（R2F·2026-12-15·版本戳 20261215C9R2F 单源）
 * ## 进行中（断点注释·实时更新）：
 *   [x] D1-1 页面骨架接线（网格布局/托盘/蓝图背景/resize全量重算·红线17）
 *   [x] D1-2 网格拼接引擎（物理锁⑬：拖放吸附偏差=0/拔出重摆/90°旋转变换/弯曲半径滑杆/连通flood-fill/管塞冻结臂）
 *   [x] D1-3 水龙头五态注水状态机（物理锁⑧：EMPTY→FILLING→FLOWING/HELD/OVERFLOW·拼好管道水量=0硬断言·溢出外壁下淌+落地水洼+波纹）
 *   [x] D1-4 水流粒子积分器（物理锁⑧⑩：贴中心线+壁面约束出界计数=0·重力驱动·窄处提速·禁跳帧）
 *   [x] D1-5 连通器液面平衡解算+丝滑锁（物理锁①⑥⑭：同连通分量自由液面等高·水面恒水平只认世界y·阻尼弹簧过冲≤2·禁直接赋值）
 *   [x] D1-6 探针骨架（?probe=1 六量+电池夹具接口·真pointer事件流由 probe-c9.js 驱动·第22条铁律）
 *   [x] D2-T1~T10 压强计多实例/密度/风机气体/异形对照/推导层/工具玩法/探针⑧-⑫（D2 轮存档·戳见 git 史）
 *   [x] R1a-T1 water_source 持续水源（替换 water_tank：预置位(0,tr)不变·faucet_valve 挂载不变·无限水 S.tank.frac 恒1）
 *   [x] R1a-T2 deep_tank 深水槽（点托盘进覆盖场景：米深度标尺+3侧孔(0.3/0.6/0.9满深)独立开关+一键回满(锁⑭连续回升)+退出保沙盒·喷射抛物线深孔更远·探头可入测 p=ρgh·E1-P11）
 *   [x] R1a-T3 pipe_straight_thin 细直管+自拼变径（对接自动匹配上一件管径：细接漏斗宽端自动变粗/粗接细锥形过渡段·粒子连续窄段提速·pipe_venturi 退役）
 *   [x] R1a-T4 pipe_u 退役（U形由弯管+直管拼）
 *   [x] R1a-T5 管网接口贯通（已连接端口端帽=0·内壁贯通·粒子跨接口连续·物理锁⑧ v4）
 *   [x] R1a-T6 托盘拖回回收（拖场上件到托盘区高亮→松手回收删除·回收轻响）
 *   [x] R1a-T8 探针电池（⑥⑩夹具重写+⑬~⑱新案·①-⑤⑦-⑨⑪⑫回归原样）
 *   [x] R1b-B1 格距放大（CELL_FRAC 0.108→0.16 单源·cols/rows 公式自动减数）＋蓝图网格线/图纸边框视觉弱化（工程图纸风保留）
 *   [x] R1b-B3 点击器材=旋转90°·按住拖动超过 dwell 阈值=移动（旋转⟳钮删·镜像⇋钮迁右面板随选中件出现）
 *   [x] R1b-B9 UI三区重构（底部=全局动作+全局视图开关·右侧=选中件专属面板 fixed 右缘垂直居中未选中收干净·
 *       底部叠压 bug 修复=zgroup 一律 flex:0 0 auto+zone 横向滚动·托盘 side-dock 纵向滚动+分组小标题水源/管件/测量·
 *       画布布局避让=cols 预留 --panel-w 条带）
 * 设计依据：八下-第9章-设计书.md v4；原创红线：视觉玩法不照搬教材插图。
 * 工程红线：18版本戳单源 / 19矢量绘制件不挂onSprite / 23页内声明SPRITE_BASE / 24禁废弃UI元素 / 25本地禁push / 27他章资产零碰
 * ========================================================================== */
(function(){
'use strict';
var STAMP='20261215C9R2F'; /* 红线18：版本戳单源（HTML ?v= 与此同值） */
var cv=document.getElementById('scene'); if(!cv) return;
var ctx=cv.getContext('2d');
var FLUID=(window.PROPS&&PROPS.FLUID)||null; if(!FLUID){ console.error('[C9CORE] props-fluid 未加载'); return; }
var RT=FLUID.RT, RT_THIN=FLUID.RT_THIN, WALL=FLUID.WALL;

/* ---------- 物理/布局常量（单点定义） ---------- */
var CELL_FRAC=0.16;         /* 格尺寸=画布高×此单源常数（禁绝对px·R1b-B1 放大 0.108→0.16：cols/rows 由 layout() 公式自动减数） */
var TRAY_FRAC=0.108;        /* T1(4-1)：托盘格距基准=画布高×此单源（=R1b 前旧格距·器材图标回到原大小·摆放区自动放大） */
var Q_FILL=0.55;            /* 水龙头开度=1 注水流量（格³/s）：开多久进多少水（v3②） */
var KO=0.55;                /* 低处开口出流系数（格³/s per √格水深） */
var OMEGA=7.5, ZETA=0.55;   /* 液面阻尼弹簧：ζ<1 欠阻尼·过冲≤2次·~1s停稳（物理锁⑭） */
var SLOWMO=0.2;             /* 慢放倍率 */
var OVERFLOW_DELAY=1.5;     /* 持续进水+低开口出流 超此时长 → OVERFLOW 溢出态 */
var SUB_DT=1/120;           /* 仿真子步 */
var P_CAP=240, J_CAP=140, SP_CAP=140; /* 粒子/射流/外淌上限 */
var SNAP_TOL=0.45;          /* 管塞吸附到开口 距离容差（格） */
var TANK_ROW_OFF=1;         /* 水源锚行 = floor(rows/2)-1 */
/* ---- D2 常量（单点定义） ---- */
var M_PER_CELL=0.1;         /* 物理标度：1格=0.1m（p=ρgh 换算单源） */
var G_ACC=9.8;              /* g=9.8 N/kg */
var RHO_WATER=1000, RHO_SALT=1030, RHO_ALCOHOL=800, RHO_AIR=1.29; /* kg/m³（E1-P5 三预设＋气体模式空气） */
var RHO_MIN=800, RHO_MAX=1100; /* 密度旋钮行程 */
var PROBE_MAX=3;            /* 压强计多实例上限（E1-P10） */
var VENT_DISC=0.075;        /* 变径流速折减系数：窄处读数定性变小（禁超纲词·T2） */
var WIND_RATE=[5,13,27,45]; /* 风机档位0..3 粒子生成率（个/s·密度单调·T3/案⑪） */
var WIND_V=[0.10,0.34,0.55,0.78]; /* 风机档位0..3 基速（格/s·速度单调·无风也可见=档0慢速漂移） */
var VESSEL_V=0.9;           /* 异形对照预设注水体积（格³·两容器同值=同质量水·E1-P6） */
var DERIVE_STEP_T=2.4;      /* 推导层每步驻留（s·连续淡入禁跳帧·锁⑭） */
/* ---- R1a 常量（单点定义） ---- */
var DEEP_K=[0.3,0.6,0.9];   /* 深水槽三侧孔深度=满深比例（从满水位顶面往下量·E1-P11/裁决B） */
var DEEP_KO=0.42;           /* 深水槽侧孔出流系数（水位占比/s per √格水深·深孔喷得更远=初速随孔上水深单调增） */
var DEEP_KJ=1.5;            /* 深水槽喷射初速系数（格/s per √格水深·抛物线弹道） */
var DEEP_CAP=3.2;           /* 深水槽等效容积（格³·水位占比换算出流量） */
var DEEP_MIN_L=0.06;        /* 水位低于此占比=孔淹没线以下不再出流（见底） */
/* ---- R1b 常量（单点定义） ---- */
/* B3 dwell 阈值：实测平台基线=R1a 真pointer链 moved 判定 4px（探针①-⑱全绿稳定），取 2.0x（≥1.5x 裕度·D1F2教训）
 * 且随格距微放大（大格大指针位移噪声），下限 8px；点击（位移≤阈值）=旋转90°，按住拖过阈值=移动 */
function dwellPx(){ return Math.max(8,L.cell*0.07); }
var PANEL_RESERVE_PAD=10;   /* B9 布局避让：cols 计算预留右面板条带=--panel-w（CSS单源）+此边距 */

/* ---------- 布局（resize/全屏全量重算·红线17：件只存逻辑 col/row/rot/bendR，世界几何每次重建） ---------- */
var L={W:0,H:0,dpr:1,cell:80,x0:0,y0:0,cols:8,rows:8,trayW:0,floorY:0,tr:0};
function panelReserve(){ /* B9 布局避让：右面板条带宽度=--panel-w（页内CSS单源·媒体档变窄自动跟随）+边距 */
  var v=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--panel-w'));
  return (isFinite(v)&&v>0?v:132)+PANEL_RESERVE_PAD;
}
function layout(){
  var rect=cv.getBoundingClientRect();
  L.W=Math.max(320,rect.width); L.H=Math.max(240,rect.height);
  L.dpr=Math.min(2,window.devicePixelRatio||1);
  cv.width=Math.round(L.W*L.dpr); cv.height=Math.round(L.H*L.dpr);
  L.cell=Math.max(28,L.H*CELL_FRAC);
  L.trayW=Math.max(46,L.H*TRAY_FRAC*1.5); /* T1(4-1)：窄托盘=H×TRAY_FRAC×1.5（摆放区 cols 自动放大） */
  L.x0=L.trayW+L.cell*0.55;
  L.y0=L.cell*0.38;
  L.cols=Math.max(4,Math.min(14,Math.floor((L.W-L.x0-L.cell*0.45-panelReserve())/L.cell)));
  L.rows=Math.max(3,Math.floor((L.H-L.y0-L.cell*0.5)/L.cell));
  L.floorY=L.y0+L.rows*L.cell;
  L.tr=Math.max(0,Math.min(L.rows-2,Math.floor(L.rows/2)-TANK_ROW_OFF));
}

/* ---------- 状态 ---------- */
/* R1b-B9 托盘分组（水源/管件/测量·side-dock 纵向滚动+分组小标题·10件全登记） */
var TRAY=[
  {type:'faucet_valve',      name:'水龙头',  group:'水源'},
  {type:'water_source_fan',  name:'风机',    group:'水源'},
  {type:'deep_tank',         name:'深水槽',  group:'水源'},
  {type:'pipe_straight',     name:'直管·粗', group:'管件'},
  {type:'pipe_straight_thin',name:'直管·细', group:'管件'},
  {type:'pipe_bend90',       name:'90°弯',   group:'管件'},
  {type:'pipe_tee',          name:'三通',    group:'管件'},
  {type:'pipe_funnel',       name:'漏斗',    group:'管件'},
  {type:'pipe_plug',         name:'管塞',    group:'管件'},
  {type:'pressure_probe',    name:'压强计',  group:'测量'}
];
var S={
  pieces:[], plugs:[], uidSeq:1,
  sel:null, drag:null, hoverPort:null,
  pending:null,   /* B3 dwell 待定：pointerdown 落场上件→{uid,x,y}；move 超 dwell 阈值晋升为 drag，up 未晋升=点击旋转90° */
  trayScroll:0,   /* B9 托盘 side-dock 纵向滚动偏移（内容坐标px） */
  valveOpen:false,
  tank:{frac:1,target:1,h:1,v:0}, /* R1a-T1 持续水源=无限水：frac 恒1（tankFrac() 接口保留恒返1） */
  springs:{}, comps:[], arms:{}, pieceLvl:{},
  particles:[], jets:[], spills:[], puddles:[], ripples:[],
  pViol:0, snapDev:0, overMax:0, cappedConn:0, jointStepMax:0, /* R1a-T5：已连接端口端帽计数（恒0断言）+接口半径阶跃实测 */
  t:0, slow:false, flowNoise:false,
  net:[], edges:[], nodes:{}, faucetTank:false,
  /* ---- D2 状态 ---- */
  probes:[], probeSeq:1,          /* 电子压强计多实例（≤PROBE_MAX） */
  density:RHO_WATER, densityTgt:RHO_WATER, /* ρ 连续过渡（禁跳变·锁⑭同源） */
  gasMode:false, fanLevel:0, fans:[], windOn:false, windT:0, windPitch:0,
  derive:false, deriveT:0, deriveStep:0, deriveFade:1,
  velColor:true, partsOn:true,    /* 流速色阶/粒子层开关（E1-P10） */
  preset:'',                      /* ''=沙盒 / 'vessels'=异形对照（E1-P6） */
  vesselSnap:null,                /* T2(4-2)：进入对照容器前的沙盒快照（结构化深拷贝·恢复时还原） */
  /* ---- R1a-T2 深水槽覆盖场景（点托盘 deep_tank 进入·退出保沙盒状态不重置·不参与管网拼接） ---- */
  deep:{on:false, sp:{h:1,v:0,over:0,tPrev:1}, holes:[false,false,false], refill:false, jetOn:false, jetStr:0}
};
var RS={valveOpen:false,netPieces:0,waterIn:0,stateMain:'EMPTY',balanced:false,plugged:0,tankFrac:1,
  probeN:0,probeSub:false,probeDeep:false,density:RHO_WATER,vesselPreset:false,deriveOn:false,
  ventFlow:false,gasMode:false,fanLevel:0,fanRun:false,deepOn:false,deepHoles:0,deepRefilling:false};
window.MRR={mode:'fluid',s1:RS}; /* 原地mutate禁重赋值（engine-core契约） */

/* ---------- 几何工具 ---------- */
function rotMir(p,rot,mirror){
  var x=mirror?-p.x:p.x, y=p.y;
  var a=(rot&3)*Math.PI/2, ca=Math.cos(a), sa=Math.sin(a);
  return {x:x*ca-y*sa, y:x*sa+y*ca};
}
function cellsRel(type,rot,mirror,bendR){
  var g=FLUID.geom(type,bendR);
  var cs=g.cells.map(function(c){ var q=rotMir({x:c[0],y:c[1]},rot,mirror); return [Math.round(q.x+100)-100,Math.round(q.y+100)-100]; });
  var mnx=Math.min.apply(null,cs.map(function(c){return c[0];}));
  var mny=Math.min.apply(null,cs.map(function(c){return c[1];}));
  var rel=cs.map(function(c){return [c[0]-mnx,c[1]-mny];});
  var sx=Math.max.apply(null,rel.map(function(c){return c[0];}))+1;
  var sy=Math.max.apply(null,rel.map(function(c){return c[1];}))+1;
  return {rel:rel,sx:sx,sy:sy};
}
function originOf(piece){
  var ci=cellsRel(piece.type,piece.rot,piece.mirror,piece.bendR);
  return {x:L.x0+(piece.col+ci.sx/2)*L.cell, y:L.y0+(piece.row+ci.sy/2)*L.cell};
}
function toWorld(piece,p){
  var q=rotMir(p,piece.rot,piece.mirror);
  var o=piece._o;
  return {x:o.x+q.x*L.cell, y:o.y+q.y*L.cell};
}
function portNormal(side,rot,mirror){
  var n={W:{x:-1,y:0},E:{x:1,y:0},N:{x:0,y:-1},S:{x:0,y:1}}[side]||{x:0,y:0};
  return rotMir(n,rot,mirror);
}
function nodeKey(wx,wy){ return Math.round(wx*2/L.cell)+','+Math.round(wy*2/L.cell); }

/* ---------- 重建世界几何+拓扑+连通分量+水量重分配+弹簧 ---------- */
function pieceCap(p){ /* 容积（格³）= Σ 2r·ds（世界采样px→格单位·含锥形过渡段） */
  var c=0;
  p._paths.forEach(function(s){ for(var i=1;i<s.length;i++){
    var dx=s[i].x-s[i-1].x, dy=s[i].y-s[i-1].y;
    c+=2*s[i].r*Math.sqrt(dx*dx+dy*dy);
  }});
  return c/(L.cell*L.cell);
}
/* R1a-T3 自拼变径端口半径单源：细档=RT_THIN·漏斗宽口=FUNNEL_R0·其余族=RT（对接自动匹配上一件管径的判据） */
function portBaseR(type,pt){
  if(pt.r) return pt.r;
  if(pt.wide) return FLUID.FUNNEL_R0;
  return type==='pipe_straight_thin'?RT_THIN:RT;
}
function isStraightT(type){ return type==='pipe_straight'||type==='pipe_straight_thin'; }
function rebuild(){
  var i,j;
  /* 旧分量水量/容积（用于拓扑变化时按容积份额守恒重分配） */
  var oldVol={},oldCap={},oldPieceComp={},oldCompOf={};
  S.comps.forEach(function(c){ oldVol[c.id]=c.V; oldCap[c.id]=Math.max(1e-6,c.cap); oldCompOf[c.id]=c; });
  S.pieces.forEach(function(p){ if(p._comp!==undefined) oldPieceComp[p.uid]=p._comp; });

  /* 件世界几何·第一遍（基础几何建端口邻接表：位置恒在格边中点·ends 不改位置只改半径） */
  var basePorts={}, nodePortsA={};
  S.pieces.forEach(function(p){
    p._o=originOf(p);
    var g0=FLUID.geom(p.type,p.bendR);
    basePorts[p.uid]=g0.ports.map(function(pt){
      var w=toWorld(p,pt);
      return {key:nodeKey(w.x,w.y),side:pt.side,wide:!!pt.wide,r:portBaseR(p.type,pt),uid:p.uid};
    });
    basePorts[p.uid].forEach(function(bp){ (nodePortsA[bp.key]=nodePortsA[bp.key]||[]).push(bp); });
  });
  /* R1a-T3 对接自动匹配上一件管径：邻接口半径更大 → 本件（直管粗/细）该端锥形过渡变径到邻径
   *（细管接漏斗宽端自动变粗、粗接细处过渡段画在细管侧——粒子沿中心线连续、窄段提速） */
  var endsOf={}, jStep=0, cappedConn=0;
  Object.keys(nodePortsA).forEach(function(k){
    var arr=nodePortsA[k];
    if(arr.length<2) return;
    for(var a=0;a<arr.length;a++)for(var b=a+1;b<arr.length;b++){
      var d=Math.abs(arr[a].r-arr[b].r); if(d>jStep) jStep=d;
    }
    arr.forEach(function(bp){
      var pc=byUid(bp.uid); if(!pc||!isStraightT(pc.type)) return;
      var own=bp.wide?RT:(pc.type==='pipe_straight_thin'?RT_THIN:RT);
      var rn=0;
      arr.forEach(function(o){ if(o.uid!==bp.uid&&o.r>rn) rn=o.r; });
      if(rn>own+1e-9){
        var e=(endsOf[bp.uid]=endsOf[bp.uid]||{});
        e[bp.side==='W'?'w':'e']={r:rn}; /* 直管仅 W/E 两口·局部系（旋转由画布变换承载·锁⑬） */
      }
    });
  });
  S.jointStepMax=jStep;

  /* 件世界几何·第二遍（带 ends 的最终几何＋接口贯通端帽开关单源 p._open·锁⑧ v4） */
  S.pieces.forEach(function(p){
    var ends=endsOf[p.uid]||null;
    p._ends=ends;
    var g=FLUID.geom(p.type,p.bendR,ends);
    p._ports=g.ports.map(function(pt,idx){
      var w=toWorld(p,pt);
      var bp=basePorts[p.uid][idx];
      return {x:w.x,y:w.y,side:pt.side,wide:!!pt.wide,r:portBaseR(p.type,pt)*L.cell,key:bp.key,
              nx:portNormal(pt.side,p.rot,p.mirror).x,ny:portNormal(pt.side,p.rot,p.mirror).y,uid:p.uid};
    });
    p._paths=g.paths.map(function(s){
      return s.map(function(q){ var w=toWorld(p,q); return {x:w.x,y:w.y,r:q.r*L.cell,area:q.area}; });
    });
    p._cap=(p.type==='water_source')?0:pieceCap(p);
    /* 端帽开关（单源）：连通节点(≥2端口)=已对接→不画端帽弧面；孤立口→画端帽。渲染层按此执行，探针⑬断言违规计数=0 */
    p._open={};
    basePorts[p.uid].forEach(function(bp){
      var conn=(nodePortsA[bp.key]||[]).length>1;
      p._open[bp.side]=!conn;
      if(conn&&p._open[bp.side]!==false) cappedConn++;
    });
  });
  S.cappedConn=cappedConn;

  /* 节点表：每个 port 实例登记；conducting 边表（三通中心=虚拟节点：支路在 (0,0) 交汇非管口） */
  S.nodes={}; S.edges=[];
  function regPort(port){ (S.nodes[port.key]=S.nodes[port.key]||{x:port.x,y:port.y,ports:[],edges:[]}).ports.push(port); }
  S.pieces.forEach(function(p){
    if(p.type==='water_source'){ p._ports.forEach(regPort); return; } /* 持续水源=水源，不入管网分量 */
    p._ports.forEach(regPort);
    p._paths.forEach(function(samples,pi){
      var conduct=!(p.type==='faucet_valve'&&!S.valveOpen);
      if(p.type==='pipe_tee'){
        /* 三通拓扑=三半边：W↔中心、中心↔E、中心↔S（支路必须在中心节点汇入主管，否则分支孤立） */
        var cw=toWorld(p,{x:0,y:0}), ck=nodeKey(cw.x,cw.y);
        if(!S.nodes[ck]) S.nodes[ck]={x:cw.x,y:cw.y,ports:[{x:cw.x,y:cw.y,key:ck,virtual:true,uid:p.uid,nx:0,ny:0}],edges:[]};
        function mkEdge(ea,eb,smp){
          var e={uid:p.uid,pi:pi,samples:smp,a:ea,b:eb,len:p._cap/3,conduct:conduct};
          S.edges.push(e);
          S.nodes[ea].edges.push(S.edges.length-1);
          S.nodes[eb].edges.push(S.edges.length-1);
        }
        if(pi===0){
          var m=0,best=1e9;
          samples.forEach(function(s,i){ var d=Math.abs(s.x-cw.x)+Math.abs(s.y-cw.y); if(d<best){best=d;m=i;} });
          mkEdge(p._ports[0].key,ck,samples.slice(0,m+1));
          mkEdge(ck,p._ports[1].key,samples.slice(m));
        }else{
          mkEdge(ck,p._ports[2].key,samples);
        }
      }else{
        var e={uid:p.uid,pi:pi,samples:samples,a:p._ports[0].key,b:p._ports[p._ports.length-1].key,
               len:p._cap/Math.max(1,p._paths.length),conduct:conduct};
        S.edges.push(e);
        S.nodes[e.a].edges.push(S.edges.length-1);
        S.nodes[e.b].edges.push(S.edges.length-1);
      }
    });
  });
  /* 水源-水龙头对接检测 */
  var tank=S.pieces.filter(function(p){return p.type==='water_source';})[0];
  S.faucetTank=false;
  if(tank){ var tk=tank._ports[0].key;
    S.pieces.forEach(function(p){ if(p.type==='faucet_valve'&&p._ports.some(function(q){return q.key===tk;})) S.faucetTank=true; });
  }

  /* flood-fill 连通分量（沿 conducting 边；水箱不参与） */
  var seenN={},comps=[];
  S.edges.forEach(function(e,ei){
    if(!e.conduct||e._c!==undefined) return;
    var stack=[ei],nodes={},edges=[];
    e._c=comps.length;
    while(stack.length){
      var ci2=stack.pop(), ed=S.edges[ci2];
      if(ed._c!==undefined&&ed._c!==comps.length){ /* 已属他分量：合并（不应发生于BFS） */ }
      ed._c=comps.length; edges.push(ci2);
      [ed.a,ed.b].forEach(function(nk){
        if(nodes[nk])return; nodes[nk]=1;
        S.nodes[nk].edges.forEach(function(ei2){
          var e2=S.edges[ei2];
          if(e2.conduct&&e2._c===undefined) { e2._c=comps.length; stack.push(ei2); }
        });
      });
    }
    comps.push({nodes:nodes,edges:edges});
  });
  S.edges.forEach(function(e){ delete e._c; });

  /* 分量物化：id=最小uid（跨拓扑稳定→弹簧持久）；水量按容积份额守恒重分配 */
  var newComps=[];
  comps.forEach(function(c){
    var uids={},cap=0;
    c.edges.forEach(function(ei){ var p=byUid(S.edges[ei].uid); if(!uids[p.uid]){uids[p.uid]=1;cap+=p._cap;} });
    var id=Math.min.apply(null,Object.keys(uids).map(Number));
    /* 水量继承：Σ 旧分量V × 共享容积/旧分量容积 */
    var V=0, fromOld={};
    Object.keys(uids).forEach(function(u){ var oc=oldPieceComp[u]; if(oc!==undefined&&oldVol[oc]!==undefined){ fromOld[oc]=1; } });
    Object.keys(fromOld).forEach(function(oc){
      var shared=0; Object.keys(uids).forEach(function(u){ if(oldPieceComp[u]==oc) shared+=byUid(Number(u))._cap; });
      V+=oldVol[oc]*(shared/oldCap[oc]);
    });
    var comp={id:id,V:V,cap:cap,edges:c.edges.map(function(ei){return S.edges[ei];}),nodes:c.nodes,
              state:'EMPTY',flowT:0,openPorts:[],route:null,routeDirty:true,inflowNode:null};
    newComps.push(comp);
    Object.keys(uids).forEach(function(u){ byUid(Number(u))._comp=id; });
  });
  S.pieces.forEach(function(p){ if(p.type!=='water_source'&&newComps.every(function(c){return c.id!==p._comp;})) delete p._comp; });

  /* 管塞冻结臂（先于开口登记：臂上开口不参与出流/液面差）：BFS 至首个 deg>2 汇点；臂边退出解算，水量冻结 */
  var oldArms=S.arms;
  S.arms={};
  S.plugs.forEach(function(pl){
    var nk=pl.key, nd=S.nodes[nk]; if(!nd) return;
    /* 找含此节点的分量 */
    var comp=null;
    newComps.forEach(function(c){ if(c.nodes[nk]) comp=c; });
    var arm={key:pl.key,edges:[],nodes:{},whole:false,comp:comp?comp.id:null,h:oldArms[nk]?oldArms[nk].h:null};
    var deg={};
    comp&&comp.edges.forEach(function(e){ deg[e.a]=(deg[e.a]||0)+1; deg[e.b]=(deg[e.b]||0)+1; });
    var stack=nd.edges.filter(function(ei){ var e=S.edges[ei]; return e.conduct&&comp&&comp.edges.indexOf(e)>=0; }).slice();
    var seenE={};
    arm.nodes[nk]=1;
    while(stack.length){
      var ei=stack.pop(), e=S.edges[ei];
      if(seenE[ei])continue; seenE[ei]=1;
      if(e.conduct===false)continue;
      arm.edges.push(e);
      [e.a,e.b].forEach(function(k){
        arm.nodes[k]=1;
        if((deg[k]||0)>2){ return; } /* 汇点：停止扩展（臂边界） */
        S.nodes[k].edges.forEach(function(ei2){
          var e2=S.edges[ei2];
          if(e2.conduct&&!seenE[ei2]&&comp&&comp.edges.indexOf(e2)>=0) stack.push(ei2);
        });
      });
    }
    if(comp&&arm.edges.length===comp.edges.length) arm.whole=true; /* 无汇点：整分量封闭冻结 */
    S.arms[nk]=arm;
  });
  /* D2-T3 风机维护：节点消失即拆除；口坐标随件重建刷新；标记所属分量（气体模式风路源） */
  S.fans=S.fans.filter(function(f){ return !!S.nodes[f.key]; });
  S.fans.forEach(function(f){
    var nd=S.nodes[f.key];
    if(nd&&nd.ports.length){ var pr=nd.ports[0]; f.x=pr.x;f.y=pr.y;f.nx=pr.nx;f.ny=pr.ny; }
  });
  newComps.forEach(function(c){ c.fanKey=null; });
  S.fans.forEach(function(f){ newComps.forEach(function(c){ if(c.nodes[f.key]) c.fanKey=f.key; }); });
  /* 开口登记（节点上仅一个 port 实例且无管塞/风机；虚拟节点/冻结臂上的口除外） */
  newComps.forEach(function(comp){
    var armEdgeSet={};
    Object.keys(S.arms).forEach(function(k){ var a=S.arms[k]; if(a.comp===comp.id) a.edges.forEach(function(e){ armEdgeSet[e.a+'|'+e.b]=1; }); });
    Object.keys(comp.nodes).forEach(function(nk){
      var nd=S.nodes[nk];
      if(nd.ports.length===1){
        var pr=nd.ports[0];
        if(pr.virtual)return;
        var onArmEdge=comp.edges.some(function(e){ return (e.a===nk||e.b===nk)&&armEdgeSet[e.a+'|'+e.b]; });
        if(!onArmEdge&&!plugAt(nk)&&!fanAt(nk)&&comp.edges.some(function(e){return e.uid===pr.uid;})) comp.openPorts.push(pr);
      }
    });
  });
  /* 水箱出口若未接管：视为开放（射流用），不入分量 */
  /* 件→液面来源映射 */
  S.pieceLvl={};
  newComps.forEach(function(c){ c.edges.forEach(function(e){ if(S.pieceLvl[e.uid]===undefined) S.pieceLvl[e.uid]={k:'comp',id:c.id}; }); });
  Object.keys(S.arms).forEach(function(k){ var a=S.arms[k];
    a.edges.forEach(function(e){ if(a.h!==null) S.pieceLvl[e.uid]={k:'arm',key:k}; }); });

  /* 弹簧持久（同 id 复用；新分量以解算初值起振——构造初值非动画赋值） */
  var keep={};
  newComps.forEach(function(c){
    var sp=S.springs[c.id];
    if(!sp){ var h0=c.cap>1e-9?volSolve(c.V,c):null; sp=S.springs[c.id]={h:h0===null?0:h0,v:0,over:0}; }
    keep[c.id]=sp; c.sp=sp;
  });
  Object.keys(S.springs).forEach(function(k){ if(!keep[k]) delete S.springs[k]; });

  /* 吸附偏差实测（接口同节点=偏差恒0，实测连接点对距离供探针） */
  var dev=0;
  Object.keys(S.nodes).forEach(function(k){ var nd=S.nodes[k];
    for(var a=0;a<nd.ports.length;a++)for(var b=a+1;b<nd.ports.length;b++){
      var d=Math.hypot(nd.ports[a].x-nd.ports[b].x,nd.ports[a].y-nd.ports[b].y);
      if(d>dev)dev=d;
    }});
  S.snapDev=dev;
  S.comps=newComps;
  compById={}; newComps.forEach(function(c){compById[c.id]=c;});
}
var compById={};
function byUid(u){ for(var i=0;i<S.pieces.length;i++) if(S.pieces[i].uid===u) return S.pieces[i]; return null; }
function plugAt(nk){ for(var i=0;i<S.plugs.length;i++) if(S.plugs[i].key===nk) return S.plugs[i]; return null; }
function fanAt(nk){ for(var i=0;i<S.fans.length;i++) if(S.fans[i].key===nk) return S.fans[i]; return null; }
function probeByUid(u){ for(var i=0;i<S.probes.length;i++) if(S.probes[i].uid===u) return S.probes[i]; return null; }
function compOfUid(u){ var p=byUid(u); return p&&p._comp!==undefined?compById[p._comp]:null; }

/* ---------- 液面解算（体积守恒·二分）：V(h) 随 h（世界y·y向下）单调减 ---------- */
function edgesOf(comp,excludeArms){
  var ex={};
  if(excludeArms) Object.keys(S.arms).forEach(function(k){ var a=S.arms[k]; if(a.comp===comp.id) a.edges.forEach(function(e){ex[S.edges.indexOf(e)]=1;}); });
  return comp.edges.filter(function(e){return !ex[S.edges.indexOf(e)];});
}
function volAtLevel(h,edges){ /* 水面y=h 时 edges 内水体体积（格³） */
  var V=0;
  edges.forEach(function(e){
    var s=e.samples;
    for(var i=1;i<s.length;i++){
      var ys=(s[i].y+s[i-1].y)/2/L.cell, r=(s[i].r+s[i-1].r)/2/L.cell;
      var ds=Math.hypot(s[i].x-s[i-1].x,s[i].y-s[i-1].y)/L.cell;
      var f=Math.max(0,Math.min(1,(ys+r-h/L.cell)/(2*r))); /* y向下：ys+r>h 侧为水下 */
      V+=f*2*r*ds;
    }
  });
  return V;
}
function compBounds(edges){
  var ymin=1e9,ymax=-1e9;
  edges.forEach(function(e){e.samples.forEach(function(s){ ymin=Math.min(ymin,s.y-s.r); ymax=Math.max(ymax,s.y+s.r); });});
  return {ymin:ymin,ymax:ymax};
}
function volSolve(V,comp){
  var edges=edgesOf(comp,true);
  if(!edges.length||comp.cap<=1e-9) return null;
  var b=compBounds(edges);
  if(V<=1e-6) return b.ymax+0.5*L.cell; /* 空：水面悬在件底下方（不可见·y向下） */
  if(V>=volAtLevel(b.ymin,edges)) return b.ymin-0.5*L.cell; /* 满溢顶：水面高过件顶 */
  var lo=b.ymin-0.2*L.cell, hi=b.ymax+0.2*L.cell;
  for(var i=0;i<42;i++){
    var mid=(lo+hi)/2;
    if(volAtLevel(mid,edges)>V) lo=mid; else hi=mid; /* V(h)递减 */
  }
  return (lo+hi)/2;
}

/* ---------- 弹簧积分（丝滑锁⑭：一切液面变化经此·过冲计数） ---------- */
function stepSpring(sp,tgt,dt){
  if(tgt===null||!isFinite(tgt))return;
  /* 移动目标（持续进出水）＝新整定回合：过冲计数清零重计，只对静止目标收敛过程计过冲（≤2 断言口径） */
  if(sp.tPrev!==undefined&&Math.abs(tgt-sp.tPrev)>0.01*L.cell) sp.over=0;
  sp.tPrev=tgt;
  var a=OMEGA*OMEGA*(tgt-sp.h)-2*ZETA*OMEGA*sp.v;
  sp.v+=a*dt;
  var prev=sp.h;
  sp.h+=sp.v*dt;
  var e=sp.h-tgt, pe=prev-tgt;
  if(pe*e<0&&Math.abs(pe)>0.006*L.cell){ sp.over++; if(sp.over>S.overMax)S.overMax=sp.over; }
  if(Math.abs(e)<0.0015*L.cell&&Math.abs(sp.v)<0.02*L.cell){ sp.h=tgt; sp.v=0; }
}

/* ---------- 粒子路由（BFS 最短路·源=进水节点·汇=出水开口/最深点） ---------- */
function buildRoute(comp){
  comp.route=null;
  var gasSrc=(S.gasMode&&comp.fanKey)?comp.fanKey:null; /* D2-T3：气体模式风路 源=风机口 */
  var src=comp.inflowNode;
  var outs=comp.openPorts.filter(function(p){ var h=comp.sp?comp.sp.h:null; return h!==null&&p.y>h; });
  if(!gasSrc&&!src&&!outs.length) return;
  /* 邻接：conducting 边 */
  var adj={};
  comp.edges.forEach(function(e){ if(!e.conduct)return; (adj[e.a]=adj[e.a]||[]).push(e); (adj[e.b]=adj[e.b]||[]).push(e); });
  var start=src;
  if(gasSrc) start=gasSrc;
  if(!start){ /* 排水模式：从最深采样点出发 */
    var best=null; comp.edges.forEach(function(e){e.samples.forEach(function(s){ if(!best||s.y>best.y)best=s; });});
    if(!best)return;
    var bk=null,bd=1e9;
    Object.keys(comp.nodes).forEach(function(k){ var d=Math.hypot(S.nodes[k].x-best.x,S.nodes[k].y-best.y); if(d<bd){bd=d;bk=k;} });
    start=bk;
  }
  if(!start||!adj[start]) { comp.routeDirty=false; return; }
  /* 目标节点：气体=距风机最远开放口（封闭网兜底=最远端点）；液体=出水开口优先；否则最深端点 */
  var tgt=null;
  if(gasSrc){
    var nd0=S.nodes[start],bd0=-1;
    comp.openPorts.forEach(function(p){ if(p.key===start)return; var d=Math.hypot(p.x-nd0.x,p.y-nd0.y); if(d>bd0){bd0=d;tgt=p.key;} });
    if(!tgt){
      var far=null; comp.edges.forEach(function(e){e.samples.forEach(function(s){ var d2=Math.hypot(s.x-nd0.x,s.y-nd0.y); if(!far||d2>far.d)far={s:s,d:d2}; });});
      if(far){ var bk3=null,bd3=1e9;
        Object.keys(comp.nodes).forEach(function(k){ var d3=Math.hypot(S.nodes[k].x-far.s.x,S.nodes[k].y-far.s.y); if(d3<bd3){bd3=d3;bk3=k;} });
        tgt=bk3; }
    }
  }
  else if(outs.length){ var bo=null; outs.forEach(function(p){ if(!bo||p.y>bo.y)bo=p; }); tgt=bo.key; }
  else{
    var deep=null; comp.edges.forEach(function(e){e.samples.forEach(function(s){ if(!deep||s.y>deep.y)deep=s; });});
    if(deep){ var bk2=null,bd2=1e9;
      Object.keys(comp.nodes).forEach(function(k){ var d=Math.hypot(S.nodes[k].x-deep.x,S.nodes[k].y-deep.y); if(d<bd2){bd2=d;bk2=k;} });
      tgt=bk2; }
  }
  if(!tgt||tgt===start){ comp.routeDirty=false; return; }
  /* BFS */
  var prevE={},prevN={},q=[start]; prevN[start]=start;
  while(q.length){
    var nk=q.shift();
    if(nk===tgt)break;
    (adj[nk]||[]).forEach(function(e){
      var other=e.a===nk?e.b:e.a;
      if(prevN[other]===undefined){ prevN[other]=nk; prevE[other]=e; q.push(other); }
    });
  }
  if(prevN[tgt]===undefined){ comp.routeDirty=false; return; }
  /* 回溯拼接采样线（方向 src→tgt） */
  var chain=[],nk2=tgt;
  while(nk2!==start){ var e2=prevE[nk2]; chain.unshift({e:e2,from:nk2===e2.b?e2.a:e2.b,to:nk2}); nk2=prevN[nk2]; }
  var pts=[];
  chain.forEach(function(seg){
    var s=seg.e.samples.slice();
    var dA=Math.hypot(s[0].x-S.nodes[seg.from].x,s[0].y-S.nodes[seg.from].y);
    var dB=Math.hypot(s[0].x-S.nodes[seg.to].x,s[0].y-S.nodes[seg.to].y);
    if(dA>dB) s.reverse();
    s.forEach(function(p){ if(!pts.length||Math.hypot(p.x-pts[pts.length-1].x,p.y-pts[pts.length-1].y)>1e-6) pts.push(p); });
  });
  if(pts.length>1){
    var cum=[0];
    for(var i=1;i<pts.length;i++) cum.push(cum[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));
    comp.route={pts:pts,cum:cum,total:cum[cum.length-1]};
  }
  comp.routeDirty=false;
}
function routePos(route,s){
  var cum=route.cum,pts=route.pts;
  if(s<=0)return {p:pts[0],i:0};
  if(s>=route.total)return {p:pts[pts.length-1],i:pts.length-2};
  var lo=0,hi=cum.length-1;
  while(lo<hi-1){var m=(lo+hi)>>1; if(cum[m]<=s)lo=m;else hi=m;}
  var t=(s-cum[lo])/Math.max(1e-6,cum[hi]-cum[lo]);
  return {p:{x:pts[lo].x+(pts[hi].x-pts[lo].x)*t,y:pts[lo].y+(pts[hi].y-pts[lo].y)*t,r:pts[lo].r+(pts[hi].r-pts[lo].r)*t,area:pts[lo].area+(pts[hi].area-pts[lo].area)*t},i:lo,
          tx:pts[hi].x-pts[lo].x,ty:pts[hi].y-pts[lo].y};
}

/* ---------- 仿真步 ---------- */
function stepSim(dtRaw){
  var dt=dtRaw*(S.slow?SLOWMO:1);
  S.t+=dt;
  var cell=L.cell;
  /* D2：ρ 连续过渡（禁跳变·锁⑭同源）＋推导层步进钟＋风机叶轮转角 */
  S.density+=(S.densityTgt-S.density)*Math.min(1,dtRaw*4);
  if(S.derive){ S.deriveT+=dtRaw; S.deriveStep=Math.floor(S.deriveT/DERIVE_STEP_T)%4; }
  S.fans.forEach(function(f){ f.spin=(f.spin||0)+dt*(0.7+13*S.fanLevel/3)*(S.gasMode?1:0.3); });
  /* 水箱弹簧（frac 0..1 同参阻尼） */
  stepSpring2(S.tank,dt);
  S.tank.frac=Math.max(0,Math.min(1,S.tank.h));
  /* 水龙头开度动画 */
  var faucet=S.pieces.filter(function(p){return p.type==='faucet_valve';})[0];
  var openTarget=S.valveOpen?1:0;
  if(faucet){
    faucet.open=faucet.open===undefined?0:faucet.open;
    faucet.open+=Math.max(-dt*4,Math.min(dt*4,openTarget-faucet.open));
  }
  var openEff=faucet?faucet.open:0;

  /* 注水：持续水源（无限水·R1a-T1）→（对接的）水龙头→所属分量；开多久进多少水（v3②） */
  var inflowComp=null, Q=0;
  if(!S.gasMode&&faucet&&S.faucetTank&&openEff>0.02){
    Q=Q_FILL*openEff;
    var eNode=faucet._ports[1].key; /* E 口 */
    inflowComp=S.comps.filter(function(c){return c.nodes[eNode];})[0]||null;
    var dq=Q*dt;
    if(inflowComp&&inflowComp.wholeFrozen){ /* 封闭网：不再注入 */ }
    else{
      if(inflowComp) inflowComp.V+=dq;
      else if(faucet._ports[1]){ /* 龙头悬空：射流入空气 */
        var fp=faucet._ports[1];
        spawnJet(fp.x,fp.y,fp.nx,fp.ny,1.6,0.06);
      }
    }
    if(inflowComp) inflowComp.inflowNode=faucet._ports[0].key;
  }

  /* 每分量：解算+弹簧+出流+状态机 */
  var flowAny=false;
  S.comps.forEach(function(comp){
    var sp=comp.sp; if(!sp)return;
    var armKeys=Object.keys(S.arms).filter(function(k){return S.arms[k].comp===comp.id;});
    var frozenV=0, wholeFrozen=false;
    armKeys.forEach(function(k){ var a=S.arms[k]; if(a.h!==null){ frozenV+=volAtLevel(a.h,a.edges); } if(a.whole) wholeFrozen=true; });
    comp.frozenV=frozenV; comp.wholeFrozen=wholeFrozen;
    if(S.gasMode&&comp.V>0){ comp.V*=Math.max(0,1-dt*1.8); if(comp.V<1e-4)comp.V=0; } /* 抽掉水：V 指数衰减→液面经弹簧连续下沉（E1-P9·禁跳变） */
    var Vfree=Math.max(0,comp.V-frozenV);
    var tgt=wholeFrozen?null:volSolve(Vfree,comp);
    if(tgt!==null) stepSpring(sp,tgt,dt);
    var h=wholeFrozen?(armKeys.length&&S.arms[armKeys[0]].h!==null?S.arms[armKeys[0]].h:null):sp.h;
    comp.h=h;

    /* 出流：被淹没的开口（port.y>h ⇔ 开口低于水面·y向下） */
    var Qout=0;
    if(!wholeFrozen&&h!==null) comp.openPorts.forEach(function(p){
      var head=(p.y-h)/cell;
      if(head>0.02){
        var q=KO*Math.sqrt(head)*dt;
        Qout+=q;
        spawnJet(p.x,p.y,p.nx,p.ny,0.9+1.8*Math.sqrt(head),0.05);
      }
    });
    if(Qout>0){ comp.V=Math.max(0,comp.V-Qout); flowAny=true; }

    /* 状态机五态（EMPTY/FILLING/FLOWING/HELD/OVERFLOW·连续过渡禁跳变） */
    var isInflow=(comp===inflowComp&&Q>0);
    var hasOut=Qout>0;
    var prev=comp.state;
    if(comp.V<1e-4&&!isInflow){ comp.state=(h===null&&comp.V<1e-4)?'EMPTY':'EMPTY'; comp.flowT=0; }
    else if(isInflow){
      comp.flowT+=dt;
      if(hasOut&&comp.flowT>OVERFLOW_DELAY) comp.state='OVERFLOW';
      else if(hasOut) comp.state='FLOWING';
      else comp.state='FILLING';
    }else{
      comp.flowT=0;
      comp.state=hasOut?'FLOWING':(wholeFrozen?'HELD':'HELD');
    }
    if(comp.state!==prev) comp.routeDirty=true;
    if(isInflow||hasOut) flowAny=true;

    /* 溢出：外壁下淌→落地水洼+波纹 */
    if(comp.state==='OVERFLOW'){
      comp.openPorts.forEach(function(p){
        var head=(p.y-h)/cell;
        if(head>0.02&&S.spills.length<SP_CAP&&randi(S.t*997+p.x)<0.35){
          S.spills.push({x:p.x+p.nx*(RT+WALL)*cell,y:p.y,vy:0.4*cell,seed:p.x,life:1});
        }
      });
    }
    /* 流线粒子（物理锁⑩：贴中心线·窄处提速·出界=0） */
    if((isInflow||hasOut)&&comp.V>1e-3&&!wholeFrozen){
      if(comp.routeDirty||!comp.route) buildRoute(comp);
      if(comp.route){
        var rate=Math.min(90,26+50*Math.min(1,(isInflow?Q:Qout*10)/Q_FILL));
        comp._spawn=(comp._spawn||0)+rate*dt;
        while(comp._spawn>=1&&S.particles.length<P_CAP){
          comp._spawn-=1;
          S.particles.push({comp:comp.id,s:0,off:(randi(S.particles.length*7.7+S.t*13)-0.5)*1.2,seed:randi(S.t*31+S.particles.length),fade:1,v:0,rLast:RT*cell});
        }
      }
    }
    /* D2-T3 风粒子（气体模式：档0慢速低密漂移=无风也可见·三档密度/速度单调·风路源=风机口） */
    if(S.gasMode&&comp.fanKey){
      if(comp.routeDirty||!comp.route) buildRoute(comp);
      if(comp.route){
        var wRate=WIND_RATE[S.fanLevel]||WIND_RATE[0];
        comp._wspawn=(comp._wspawn||0)+wRate*dt;
        while(comp._wspawn>=1&&S.particles.length<P_CAP){
          comp._wspawn-=1;
          S.particles.push({comp:comp.id,gas:true,s:0,off:(randi(S.particles.length*5.3+S.t*17)-0.5)*1.3,seed:randi(S.t*29+S.particles.length),fade:1,v:0,rLast:RT*cell});
        }
      }
    }
  });

  /* 粒子推进（s 沿路由弧长·速度=基速×截面系数(窄处提速·流量守恒定性)·连续禁跳帧；gas=风速档位基速） */
  var vBase=cell*(0.45+0.9*Math.min(1,Q/Q_FILL+0.35));
  var vWind=cell*(WIND_V[S.fanLevel]||WIND_V[0]);
  for(var i=S.particles.length-1;i>=0;i--){
    var pt=S.particles[i], comp=compById[pt.comp];
    if(!comp||!comp.route){ S.particles.splice(i,1); continue; }
    var route=comp.route;
    var pos=routePos(route,pt.s);
    var areaF=Math.min(3.2,Math.max(0.35,(pos.p.area||1)));
    pt.v=(pt.gas?vWind:vBase)*areaF;
    pt.rLast=pos.p.r||RT*cell;
    pt.s+=pt.v*dt;
    /* 出界校验（壁面约束：|off|·r ≤0.7r <0.8r 恒成立，越界即计数——蔡总点名=0） */
    var offPx=pt.off*0.7*(pos.p.r||RT*cell);
    if(Math.abs(offPx)>0.8*(pos.p.r||RT*cell)) S.pViol++;
    pt.fade=pt.s>route.total-cell*0.12?Math.max(0,(route.total-pt.s)/(cell*0.12)):1;
    if(pt.s>=route.total) S.particles.splice(i,1);
  }
  /* 射流（空气弹道） */
  for(var j=S.jets.length-1;j>=0;j--){
    var jt=S.jets[j];
    jt.vy+=9.8*cell*dt*0.9; jt.x+=jt.vx*dt; jt.y+=jt.vy*dt; jt.life-=dt*0.8;
    if(jt.y>L.floorY){ addRipple(jt.x,L.floorY,0.5); S.jets.splice(j,1); continue; }
    if(jt.life<=0) S.jets.splice(j,1);
  }
  /* 外淌（贴壁下淌）→水洼 */
  for(var k=S.spills.length-1;k>=0;k--){
    var sp2=S.spills[k];
    sp2.vy+=3.2*cell*dt; sp2.y+=sp2.vy*dt;
    sp2.x+=Math.sin(sp2.y*0.05+sp2.seed)*cell*0.12*dt;
    if(sp2.y>=L.floorY-2){
      var pud=null;
      S.puddles.forEach(function(p){ if(Math.abs(p.x-sp2.x)<cell*0.9) pud=p; });
      if(!pud&&S.puddles.length<8){ pud={x:sp2.x,r:cell*0.1,t0:S.t}; S.puddles.push(pud); }
      if(pud) pud.r=Math.min(cell*0.85,pud.r+cell*0.012);
      addRipple(sp2.x,L.floorY,1);
      S.spills.splice(k,1);
    }
  }
  /* 波纹扩散 */
  for(var m=S.ripples.length-1;m>=0;m--){
    var rp=S.ripples[m]; rp.age+=dt;
    if(rp.age>rp.life) S.ripples.splice(m,1);
  }
  /* 水流底噪（流动时·静音联动·气体模式强制哑） */
  var wantNoise=!S.gasMode&&flowAny&&(!window.SFX||!SFX.isOn||SFX.isOn());
  if(wantNoise!==S.flowNoise){ S.flowNoise=wantNoise; if(SFX.flowNoise)SFX.flowNoise(wantNoise); }
  /* D2-T3 风声画联动（锁⑩：pitch=档位+在途风粒子平均截面系数→窄处挤密提速升调/粗处稀疏减速降调·0.15s节流平滑） */
  var wantWind=S.gasMode&&S.fans.length>0&&(!window.SFX||!SFX.isOn||SFX.isOn());
  S.windT-=dtRaw;
  if(wantWind&&S.windT<=0){
    S.windT=0.15;
    var gs=0,gn=0;
    S.particles.forEach(function(p){ if(p.gas&&p.v>0){ gs+=p.v; gn++; } });
    var vRef=cell*WIND_V[3];
    var pf=gn?Math.min(1.6,gs/gn/vRef):0;
    S.windPitch=Math.max(0,Math.min(1,0.14+0.42*(S.fanLevel/3)+0.44*pf));
  }
  S.windOn=wantWind;
  if(SFX.windNoise){ if(wantWind)SFX.windNoise(true,S.windPitch); else SFX.windNoise(false); }
  /* D2-T1 探头读数/形变/膜朝向平滑推进（实时钟·与慢放解耦） */
  updateProbes(dtRaw);

  /* R1a-T2 深水槽仿真步（排水/回满同参阻尼弹簧·禁赋值跳变·过冲计入 S.overMax·锁⑭） */
  var deepOut=0;
  if(S.deep.on){
    var dg=deepGeom(), H=dg.bottom-dg.top, dsp=S.deep.sp;
    var waterY=dg.bottom-Math.max(0,dsp.h)*H;
    /* 开放且淹没的侧孔出流：head=孔上水深（格）·深孔喷得更远=初速随√head单调增 */
    var jetHead=0;
    S.deep.holes.forEach(function(open,hi){
      if(!open) return;
      var holeY=dg.top+H*DEEP_K[hi]; /* 从顶面往下量·与图标/场景单源 */
      var head=(holeY-waterY)/L.cell;
      if(head>0.02){
        deepOut+=DEEP_KO*Math.sqrt(head);
        if(head>jetHead) jetHead=head;
        spawnJet(dg.right,holeY,1,0,DEEP_KJ*Math.sqrt(head),0.07);
      }
    });
    /* 目标连续追踪（排水=移动目标逐帧下移·回满=恒1·禁直赋 h） */
    var dtgt=dsp.tPrev===undefined?dsp.h:dsp.tPrev;
    if(S.deep.refill) dtgt=1;
    else if(deepOut>0){ dtgt=Math.max(0,dtgt-deepOut*dt/DEEP_CAP); if(dtgt<DEEP_MIN_L) dtgt=0; }
    if(Math.abs(dtgt-dsp.tPrev)>0.01) dsp.over=0; /* 移动目标＝新整定回合（同 stepSpring 口径） */
    dsp.tPrev=dtgt;
    var da=OMEGA*OMEGA*(dtgt-dsp.h)-2*ZETA*OMEGA*dsp.v; /* 同参阻尼（OMEGA/ZETA 单源） */
    dsp.v+=da*dt;
    var dprev=dsp.h; dsp.h+=dsp.v*dt;
    var de=dsp.h-dtgt, dpe=dprev-dtgt;
    if(dpe*de<0&&Math.abs(dpe)>0.008){ dsp.over++; if(dsp.over>S.overMax)S.overMax=dsp.over; }
    dsp.h=Math.max(0,Math.min(1.04,dsp.h));
    if(S.deep.refill&&Math.abs(dsp.h-1)<0.004&&Math.abs(dsp.v)<0.02) S.deep.refill=false;
    /* 喷射声画联动：strength=最大孔上水深归一（禁跳变·setTargetAtTime 在 sfx 内平滑） */
    var jstr=Math.min(1,jetHead/Math.max(0.2,H/L.cell));
    var wantJet=deepOut>0&&(!window.SFX||!SFX.isOn||SFX.isOn());
    if(wantJet!==S.deep.jetOn||wantJet){ S.deep.jetOn=wantJet; S.deep.jetStr=jstr;
      if(SFX.deepJet){ if(wantJet)SFX.deepJet(true,jstr); else SFX.deepJet(false); } }
  }

  /* MRR 同步（原地mutate） */
  var totalV=0; S.comps.forEach(function(c){totalV+=c.V;});
  RS.valveOpen=S.valveOpen;
  RS.netPieces=S.pieces.filter(function(p){return p.type!=='water_source'&&p.type!=='faucet_valve';}).length;
  RS.waterIn=+totalV.toFixed(4);
  RS.stateMain=S.comps.length?S.comps[0].state:'EMPTY';
  RS.plugged=S.plugs.length;
  RS.tankFrac=+S.tank.frac.toFixed(3);
  RS.balanced=levelDiffs().every(function(d){return d.diff<0.02*cell;});
  /* D2 引导链电平（T9） */
  var anySub=false,anyDeep=false;
  S.probes.forEach(function(pr){ if(pr.sub)anySub=true; if(pr.depthPx>2*L.cell)anyDeep=true; });
  RS.probeN=S.probes.length;
  RS.probeSub=anySub;
  RS.probeDeep=anyDeep;
  RS.density=Math.round(S.density);
  RS.vesselPreset=S.preset==='vessels';
  RS.deriveOn=S.derive&&anySub;
  RS.gasMode=S.gasMode;
  RS.fanLevel=S.fanLevel;
  RS.fanRun=S.gasMode&&S.fans.length>0&&S.particles.some(function(p){return p.gas;});
  /* R1a-T3：自拼变径在场（细直管）＋流动中＝「变窄通道」引导电平（替代已退役变径管检测） */
  RS.ventFlow=S.pieces.some(function(p){return p.type==='pipe_straight_thin';})&&
    S.comps.some(function(c){return c.V>0.05&&(c.state==='FLOWING'||c.state==='OVERFLOW');});
  /* R1a-T2：深水槽电平（E1-P11 引导触发·s1-a4 复用） */
  RS.deepOn=S.deep.on;
  RS.deepHoles=S.deep.holes.filter(function(o){return o;}).length;
  RS.deepRefilling=S.deep.refill;
}
function stepSpring2(o,dt){ /* 水箱 frac 弹簧（同参） */
  var a=OMEGA*OMEGA*(o.target-o.h)-2*ZETA*OMEGA*o.v;
  o.v+=a*dt; o.h+=o.v*dt;
  if(Math.abs(o.h-o.target)<0.002&&Math.abs(o.v)<0.02){o.h=o.target;o.v=0;}
}
function randi(x){ var s=Math.sin(x*127.1)*43758.5453; return s-Math.floor(s); }
function spawnJet(x,y,nx,ny,power,rate){
  if(S.jets.length>=J_CAP||randi(S.t*131+x)>rate*4) return;
  S.jets.push({x:x,y:y,vx:nx*power*L.cell*(0.7+0.5*randi(S.t*17+y)),vy:ny*power*L.cell*0.6,life:0.9+0.4*randi(x*S.t+3)});
}
function addRipple(x,y,strength){
  if(S.ripples.length>26||randi(S.t*57+x)>0.25*strength) return;
  S.ripples.push({x:x,y:y,age:0,life:1.1,r0:L.cell*0.05,r1:L.cell*(0.3+0.25*strength)});
}

/* ---------- 液面差读数（探针③⑥⑦口径） ---------- */
function levelDiffs(){
  var out=[];
  S.comps.forEach(function(comp){
    var sp=comp.sp; if(!sp||sp.h===null) return;
    var h=comp.h!==undefined?comp.h:sp.h;
    var surfaces=[];
    comp.openPorts.forEach(function(p){
      /* 该开口所在支臂是否触及水面：沿其边采样找 |ys-h|<r */
      comp.edges.forEach(function(e){
        if(e.a!==p.key&&e.b!==p.key)return;
        e.samples.forEach(function(s){ if(Math.abs(s.y-h)<s.r*1.5&&surfaces.indexOf(h)<0) surfaces.push(h); });
      });
    });
    var frozen=Object.keys(S.arms).filter(function(k){return S.arms[k].comp===comp.id&&S.arms[k].h!==null;})
      .map(function(k){return S.arms[k].h;});
    var frozenV=0;
    Object.keys(S.arms).forEach(function(k){var a=S.arms[k];if(a.comp===comp.id&&a.h!==null)frozenV+=volAtLevel(a.h,a.edges);});
    var tgt=volSolve(Math.max(0,comp.V-frozenV),comp);
    out.push({id:comp.id,h:h,surfaces:surfaces,frozen:frozen,tgt:tgt,
      diff:surfaces.length>1?Math.max.apply(null,surfaces)-Math.min.apply(null,surfaces):0});
  });
  return out;
}

/* ---------- D2-T1 电子压强计子系统（p=ρgh 实时·锁②误差<1%＝解析同式单源） ---------- */
function fmtPa(v){ return String(Math.max(0,Math.round(v))); }
function rrPath(ctx,x,y,w,h,r){
  r=Math.min(r,w/2,h/2);
  ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
}
function probeDockRect(){ /* 角落缩略坞（左下·多实例拖出/拖回删·E1-P10） */
  return {x:5,y:L.floorY+3,w:Math.max(60,L.trayW-12),h:Math.max(30,Math.min(52,L.H-L.floorY-7))};
}
function probeDockCenter(){ var r=probeDockRect(); return {x:r.x+r.w*0.34,y:r.y+r.h*0.46}; }
function addProbe(x,y){
  if(S.probes.length>=PROBE_MAX) return null; /* 上限3静默执行（照 c8 dock 范式·无横幅） */
  var pr={uid:S.probeSeq++,fx:x/L.W,fy:y/L.H,orient:1,disp:0,target:0,press:0,pressT:0,
    memX:0,memY:1,knobA:Math.PI/2,sub:false,depthPx:0,levelY:null,areaF:1,rPx:RT*L.cell,rho:S.density};
  S.probes.push(pr);
  if(window.playProbePlace)playProbePlace();
  return pr;
}
function removeProbe(uid){
  var n=S.probes.length;
  S.probes=S.probes.filter(function(p){return p.uid!==uid;});
  if(S.selProbe===uid)S.selProbe=null;
  if(S.probes.length<n&&window.playDrop)playDrop();
}
function compTopY(comp){
  var ymin=1e9;
  comp.edges.forEach(function(e){e.samples.forEach(function(s){ymin=Math.min(ymin,s.y-s.r);});});
  return ymin;
}
function edgeLevelOf(comp,e){ /* 边所属液面：冻结臂=臂停高；否则=分量全局水平面 */
  var ks=Object.keys(S.arms);
  for(var i=0;i<ks.length;i++){ var a=S.arms[ks[i]];
    if(a.comp===comp.id&&a.h!==null&&a.edges.indexOf(e)>=0) return a.h; }
  return comp.h!==undefined?comp.h:(comp.sp?comp.sp.h:null);
}
function probeSample(x,y){
  /* R1a-T2 深水槽模式：只采槽内水区（comp=null→折减系数=1·纯 ρgh 解析=计读数·锁② 误差<1%） */
  if(S.deep.on){
    var dgd=deepGeom();
    var wy=dgd.bottom-Math.max(0,S.deep.sp.h)*(dgd.bottom-dgd.top);
    if(x>=dgd.left&&x<=dgd.right&&y>wy&&y<=dgd.bottom)
      return {mode:'water',depthPx:y-wy,levelY:wy,areaF:1,rPx:0.2*L.cell,comp:null,d:0};
    return {mode:'none',depthPx:0,levelY:null,areaF:1,rPx:RT*L.cell,comp:null};
  }
  var best=null;
  S.comps.forEach(function(comp){
    if(comp.V<=1e-4) return;
    var topY=compTopY(comp);
    comp.edges.forEach(function(e){
      var lv=edgeLevelOf(comp,e); if(lv===null) return;
      for(var i=0;i<e.samples.length;i++){
        var s=e.samples[i];
        var d=Math.hypot(x-s.x,y-s.y);
        if(d<s.r*0.94){
          if(y>lv&&(!best||d<best.d)) best={d:d,mode:'water',depthPx:y-lv,levelY:lv,areaF:s.area||1,rPx:s.r,comp:comp};
          else if(S.gasMode&&y>topY&&(!best||d<best.d)) best={d:d,mode:'air',depthPx:y-topY,levelY:topY,areaF:s.area||1,rPx:s.r,comp:comp};
        }
      }
    });
  });
  if(best) return best;
  return {mode:'none',depthPx:0,levelY:null,areaF:1,rPx:RT*L.cell,comp:null};
}
function probeTarget(smp){
  if(smp.mode==='water'){
    /* 变径折减（T2 定性：静水 ρgh 上按局部流速系数简单折减·禁超纲词） */
    var flow=(smp.comp&&(smp.comp.state==='FLOWING'||smp.comp.state==='OVERFLOW'))?1:0;
    var disc=Math.max(0.55,1-VENT_DISC*(smp.areaF-1)*flow);
    return S.density*G_ACC*(smp.depthPx/L.cell*M_PER_CELL)*disc;
  }
  if(smp.mode==='air'){
    var flowG=S.fanLevel>0?1:0.3;
    var discG=Math.max(0.55,1-VENT_DISC*(smp.areaF-1)*flowG);
    return RHO_AIR*G_ACC*(smp.depthPx/L.cell*M_PER_CELL)*discG;
  }
  return 0;
}
function updateProbes(dtReal){
  S.probes.forEach(function(pr){
    var q=probeXY(pr);
    var smp=probeSample(q.x,q.y);
    pr.sub=smp.mode!=='none';
    pr.depthPx=smp.depthPx; pr.levelY=smp.levelY; pr.areaF=smp.areaF; pr.rPx=smp.rPx;
    pr.rho=smp.mode==='air'?RHO_AIR:S.density;
    pr.target=probeTarget(smp);
    /* 数显平滑逼近（锁⑭：指数趋近·无过冲·禁赋值跳变；snap 阈值取相对值——浅水深小读数下仍保锁② 1% 精度） */
    pr.disp+=(pr.target-pr.disp)*Math.min(1,dtReal*5.5);
    if(Math.abs(pr.target-pr.disp)<Math.min(0.4,Math.abs(pr.target)*0.002)) pr.disp=pr.target;
    pr.pressT=Math.min(1,pr.target/Math.max(1,S.density*G_ACC*0.055)); /* 满偏≈5.5cm液深 */
    pr.press+=(pr.pressT-pr.press)*Math.min(1,dtReal*5.5);
    /* 橡皮膜法向随朝向旋钮平滑转（朝上/朝下/朝侧三态） */
    var tgtA=[-Math.PI/2,Math.PI/2,0][pr.orient%3];
    var da=tgtA-pr.knobA;
    while(da>Math.PI)da-=2*Math.PI; while(da<-Math.PI)da+=2*Math.PI;
    pr.knobA+=da*Math.min(1,dtReal*7);
    pr.memX=Math.cos(pr.knobA); pr.memY=Math.sin(pr.knobA);
  });
}
function drawProbes(){
  S.probes.forEach(function(pr){
    if(S.drag&&S.drag.probeUid===pr.uid) return; /* 拖拽期跟手画在拖影支 */
    var q=probeXY(pr);
    FLUID.draw(ctx,'pressure_probe',q.x,q.y,{cell:L.cell,rot:0,orient:pr.orient,press:pr.press,
      memDir:{x:pr.memX,y:pr.memY},readText:fmtPa(pr.disp),t:S.t,selected:S.selProbe===pr.uid});
    drawDepthScale(pr,q.x,q.y);
  });
}
function drawDepthScale(pr,px,py){ /* E1-P4 深度标尺：液面→探头中心竖直虚线+cm刻度（深度≠高度·从液面向下量） */
  if(!pr.sub||pr.levelY===null||pr.depthPx<L.cell*0.06) return;
  var cell=L.cell;
  ctx.save();
  ctx.strokeStyle='rgba(230,120,60,0.7)'; ctx.lineWidth=1.3; ctx.setLineDash([4,3]);
  ctx.beginPath(); ctx.moveTo(px+cell*0.30,pr.levelY); ctx.lineTo(px+cell*0.30,py); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle='rgba(230,120,60,0.85)';
  [[pr.levelY,1],[py,-1]].forEach(function(e2){
    ctx.beginPath(); ctx.moveTo(px+cell*0.30,e2[0]);
    ctx.lineTo(px+cell*0.30-3.5,e2[0]+e2[1]*7); ctx.lineTo(px+cell*0.30+3.5,e2[0]+e2[1]*7);
    ctx.closePath(); ctx.fill();
  });
  var cm=pr.depthPx/cell*M_PER_CELL*100;
  ctx.font='600 11px sans-serif'; ctx.textAlign='left'; ctx.textBaseline='middle';
  ctx.fillStyle='rgba(180,80,30,0.95)';
  ctx.fillText('h='+cm.toFixed(1)+'cm',px+cell*0.36,(pr.levelY+py)/2);
  ctx.restore();
}
function drawProbeDock(){
  var r=probeDockRect();
  var hot=S.drag&&S.drag.type==='pressure_probe';
  ctx.save();
  ctx.fillStyle='rgba(255,255,255,0.82)'; rrPath(ctx,r.x,r.y,r.w,r.h,8); ctx.fill();
  ctx.strokeStyle=hot?'rgba(57,192,106,0.9)':'rgba(70,110,155,0.45)';
  ctx.lineWidth=1.4; ctx.stroke();
  FLUID.draw(ctx,'pressure_probe',r.x+r.w*0.30,r.y+r.h*0.44,{cell:Math.min(L.cell*0.46,r.h*0.8),rot:0,orient:1,press:0.15,memDir:{x:0,y:1},readText:'',t:0});
  ctx.font='600 10px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillStyle='#46688a'; ctx.fillText('压强计',r.x+r.w*0.72,r.y+r.h*0.34);
  ctx.fillStyle=S.probes.length>=PROBE_MAX?'#b06a2a':'#5a748c';
  ctx.fillText(S.probes.length+'/'+PROBE_MAX,r.x+r.w*0.72,r.y+r.h*0.62);
  ctx.restore();
}
function drawFans(){
  S.fans.forEach(function(f){
    if(S.drag&&S.drag.fromFan===f&&!S.drag.detached) return;
    ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(Math.atan2(f.ny,f.nx));
    FLUID.draw(ctx,'water_source_fan',0,0,{cell:L.cell,level:S.fanLevel,spin:f.spin||0,t:S.t});
    ctx.restore();
  });
}
/* ---------- D2-T6 液柱推导层（F=G=ρShg→p=F/S=ρgh·解析值=计读数同式单源·锁⑭连续淡入） ---------- */
function drawDerive(){
  if(!S.derive) return;
  var pr=null;
  S.probes.forEach(function(p){ if(!pr&&p.sub&&p.levelY!==null) pr=p; });
  if(!pr||pr.levelY===null) return;
  var cell=L.cell;
  var qD=probeXY(pr), prx=qD.x, pry=qD.y;
  var yTop=pr.levelY, yBot=pry;
  if(yBot-yTop<cell*0.08) return;
  var rPx=Math.max(pr.rPx*0.92,cell*0.05);
  ctx.save();
  var lg=ctx.createLinearGradient(0,yTop,0,yBot);
  lg.addColorStop(0,'rgba(255,190,80,0.26)'); lg.addColorStop(1,'rgba(255,140,50,0.40)');
  ctx.fillStyle=lg;
  rrPath(ctx,prx-rPx,yTop,2*rPx,yBot-yTop,3); ctx.fill();
  ctx.strokeStyle='rgba(220,120,40,0.8)'; ctx.lineWidth=1.5; ctx.setLineDash([5,3]); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle='rgba(220,120,40,0.9)'; ctx.lineWidth=2.4;
  ctx.beginPath(); ctx.moveTo(prx-rPx,yBot); ctx.lineTo(prx+rPx,yBot); ctx.stroke();
  ctx.font='italic 700 13px serif'; ctx.textAlign='center'; ctx.textBaseline='top'; ctx.fillStyle='#b45a18';
  ctx.fillText('S',prx,yBot+4);
  ctx.save(); ctx.translate(prx-rPx-7,(yTop+yBot)/2); ctx.rotate(-Math.PI/2);
  ctx.textBaseline='middle'; ctx.fillText('h',0,0); ctx.restore();
  /* 公式卡（4步循环·当前步淡入0.35s·数字实时联动 ρ/h/S） */
  var rho=Math.round(pr.rho), hM=(yBot-yTop)/cell*M_PER_CELL, S_m=2*rPx/cell*M_PER_CELL;
  var Gv=rho*S_m*hM*G_ACC, pAna=rho*G_ACC*hM;
  var lines=[
    '① 取探头正上方液柱：S='+S_m.toFixed(3)+'m²，h='+hM.toFixed(3)+'m',
    '② 液柱重 G=ρShg='+rho+'×'+S_m.toFixed(3)+'×'+hM.toFixed(3)+'×9.8='+Gv.toFixed(1)+'N',
    '③ 底面压力 F=G='+Gv.toFixed(1)+'N',
    '④ p=F/S=ρgh='+Math.round(pAna)+'Pa'
  ];
  var cw=Math.min(292,L.W*0.42), ch=94, cx0=prx+rPx+16, cy0=Math.max(46,Math.min(L.H-ch-10,(yTop+yBot)/2-ch/2));
  if(cx0+cw>L.W-8) cx0=Math.max(8,prx-rPx-16-cw);
  ctx.fillStyle='rgba(255,255,255,0.92)'; rrPath(ctx,cx0,cy0,cw,ch,8); ctx.fill();
  ctx.strokeStyle='rgba(220,120,40,0.55)'; ctx.lineWidth=1.2; ctx.stroke();
  ctx.textAlign='left'; ctx.textBaseline='top';
  ctx.font='700 11px sans-serif'; ctx.fillStyle='#b45a18';
  ctx.fillText('液柱推导 p=ρgh',cx0+10,cy0+7);
  ctx.font='500 10.5px sans-serif';
  for(var li=0;li<lines.length;li++){
    var a=li<S.deriveStep?1:(li===S.deriveStep?Math.min(1,(S.deriveT%DERIVE_STEP_T)/0.35):0);
    if(a<=0) continue;
    ctx.fillStyle='rgba(44,62,80,'+(0.92*a).toFixed(3)+')';
    ctx.fillText(lines[li],cx0+10,cy0+24+li*15);
  }
  if(S.deriveStep>=3){
    var a4=Math.min(1,(S.deriveT%DERIVE_STEP_T)/0.35);
    ctx.fillStyle='rgba(38,120,70,'+(0.95*a4).toFixed(3)+')'; ctx.font='600 10.5px sans-serif';
    ctx.fillText('解析值 '+Math.round(pAna)+' Pa ＝ 计读数 '+fmtPa(pr.disp)+' Pa ✓',cx0+10,cy0+ch-13);
  }
  ctx.restore();
}
/* ---------- D2-T5 异形对照预设（矮宽盘 vs 细高柱·同质量水=同ρ同V·E1-P6） ---------- */
function presetVessels(){
  S.pieces=[];S.plugs=[];S.fans=[];S.uidSeq=1;S.sel=null;S.drag=null;S.selProbe=null;
  S.springs={};S.comps=[];S.arms={};S.pieceLvl={};
  S.particles=[];S.jets=[];S.spills=[];S.puddles=[];S.ripples=[];
  S.pViol=0;S.snapDev=0;S.overMax=0;S.valveOpen=false;S.flowNoise=false;
  if(SFX.flowNoise)SFX.flowNoise(false);
  S.gasMode=false;S.fanLevel=0;S.windOn=false;
  if(SFX.windNoise)SFX.windNoise(false);
  S.preset='vessels';
  S.probes.forEach(function(pr){ /* 探头保留供同深对照（位置由用户重拖） */ });
  S.pieces.push({uid:S.uidSeq++,type:'vessel_wide',col:Math.max(0,Math.min(2,L.cols-2)),row:L.rows-1,rot:0,mirror:false,bendR:0});
  S.pieces.push({uid:S.uidSeq++,type:'vessel_tall',col:Math.max(1,Math.min(6,L.cols-1)),row:Math.max(0,L.rows-3),rot:0,mirror:false,bendR:0}); /* R1b：col 随 cols 收敛（布局避让=不入右面板条带） */
  rebuild();
  S.comps.forEach(function(c){ c.V=VESSEL_V; c.routeDirty=true; }); /* 同体积=同质量·弹簧自底连续上升=注入动画（锁⑭） */
  syncAllUi();
}

/* ---------- 渲染 ---------- */
function render(){
  var cell=L.cell;
  ctx.save(); ctx.scale(L.dpr,L.dpr);
  /* R1a-T2 深水槽覆盖场景（沙盒状态保留·渲染分支提前返回·共享 jets/ripples/探头） */
  if(S.deep.on){ renderDeep(); ctx.restore(); return; }
  /* 浅蓝白工程图纸风背景（R1b-B1 视觉弱化：格距放大后网格线/边框更淡更细·工程图纸风保留） */
  ctx.fillStyle='#f2f7fb'; ctx.fillRect(0,0,L.W,L.H);
  ctx.strokeStyle='rgba(110,150,190,0.09)'; ctx.lineWidth=1;
  for(var gx=0;gx<=L.cols;gx++){ var X=L.x0+gx*cell;
    ctx.beginPath();ctx.moveTo(X,L.y0);ctx.lineTo(X,L.floorY);ctx.stroke(); }
  for(var gy=0;gy<=L.rows;gy++){ var Y=L.y0+gy*cell;
    ctx.beginPath();ctx.moveTo(L.x0,Y);ctx.lineTo(L.x0+L.cols*cell,Y);ctx.stroke(); }
  /* 图纸边框+角标（弱化：更淡颜色/更细线宽） */
  ctx.strokeStyle='rgba(70,110,155,0.24)'; ctx.lineWidth=1;
  ctx.strokeRect(L.x0-2,L.y0-2,L.cols*cell+4,L.rows*cell+4);
  ctx.strokeStyle='rgba(70,110,155,0.32)'; ctx.lineWidth=1.5;
  [[L.x0-2,L.y0-2,1,1],[L.x0+L.cols*cell+2,L.y0-2,-1,1],[L.x0-2,L.floorY+2,1,-1],[L.x0+L.cols*cell+2,L.floorY+2,-1,-1]].forEach(function(c){
    ctx.beginPath();ctx.moveTo(c[0]+12*c[2],c[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(c[0],c[1]+12*c[3]);ctx.stroke();
  });
  /* 地面线 */
  ctx.strokeStyle='rgba(70,110,155,0.35)'; ctx.setLineDash([5,4]); ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(L.x0,L.floorY);ctx.lineTo(L.x0+L.cols*cell,L.floorY);ctx.stroke();ctx.setLineDash([]);

  /* 托盘侧坞 */
  drawTray();
  /* R1a-T6 拖回托盘回收高亮（场上件拖起＋指针入托盘区） */
  if(S.drag&&!S.drag.fromTray&&S.drag.uid!==undefined&&S.drag.x<L.x0-cell*0.4){
    ctx.fillStyle='rgba(224,140,60,0.20)';
    ctx.fillRect(4,L.y0-2,L.trayW-10,L.rows*cell+4);
    ctx.strokeStyle='rgba(224,140,60,0.9)';ctx.lineWidth=2;
    ctx.strokeRect(4,L.y0-2,L.trayW-10,L.rows*cell+4);
  }

  /* 水洼+波纹（件下层） */
  S.puddles.forEach(function(p){
    var g=ctx.createRadialGradient(p.x,L.floorY,0,p.x,L.floorY,p.r);
    g.addColorStop(0,'rgba(70,150,225,0.5)');g.addColorStop(0.75,'rgba(70,150,225,0.32)');g.addColorStop(1,'rgba(70,150,225,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(p.x,L.floorY,p.r,p.r*0.22,0,0,7);ctx.fill();
  });
  S.ripples.forEach(function(rp){
    var k=rp.age/rp.life, r=rp.r0+(rp.r1-rp.r0)*k;
    ctx.strokeStyle='rgba(90,170,235,'+(0.5*(1-k)).toFixed(3)+')';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.ellipse(rp.x,rp.y,r,r*0.24,0,0,7);ctx.stroke();
  });

  /* 拖放吸附预览 */
  if(S.drag&&S.drag.type!=='pipe_plug'&&S.drag.snap){
    var sp3=S.drag.snap;
    ctx.fillStyle=sp3.ok?'rgba(57,192,106,0.18)':'rgba(224,86,86,0.18)';
    ctx.strokeStyle=sp3.ok?'rgba(57,192,106,0.8)':'rgba(224,86,86,0.8)';ctx.lineWidth=2;
    for(var q=0;q<sp3.cells.length;q++){
      var cc=sp3.cells[q];
      ctx.fillRect(L.x0+cc[0]*cell+2,L.y0+cc[1]*cell+2,cell-4,cell-4);
      ctx.strokeRect(L.x0+cc[0]*cell+2,L.y0+cc[1]*cell+2,cell-4,cell-4);
    }
  }
  /* 管塞吸附口高亮 */
  if(S.drag&&S.drag.type==='pipe_plug'&&S.hoverPort){
    ctx.strokeStyle='rgba(57,192,106,0.9)';ctx.lineWidth=2.5;
    ctx.beginPath();ctx.arc(S.hoverPort.x,S.hoverPort.y,cell*0.2,0,7);ctx.stroke();
  }

  /* 管件（水面恒水平=只认世界y·物理锁⑬；水色随密度微变 E1-P5） */
  S.pieces.forEach(function(p){
    if(S.drag&&!S.drag.fromTray&&S.drag.uid===p.uid) return; /* 被拖起件原位不画 */
    var lvl=levelForPiece(p);
    var o=p._o;
    FLUID.draw(ctx,p.type,o.x,o.y,{cell:cell,rot:p.rot,mirror:p.mirror,bendR:p.bendR,
      wlLine:lvl?wlLineFor(p,lvl.h):null,t:S.t,selected:S.sel===p.uid,openEnds:p._open||null,
      open:p.open||0,waterFrac:S.tank.frac,rhoK:S.density/1000});
  });
  /* 管塞 */
  S.plugs.forEach(function(pl){
    ctx.save();ctx.translate(pl.x,pl.y);ctx.rotate(Math.atan2(pl.ny,pl.nx));
    FLUID.draw(ctx,'pipe_plug',0,0,{cell:cell,plugIn:pl.anim});
    ctx.restore();
    if(pl.anim<1)pl.anim=Math.min(1,pl.anim+0.08);
  });
  /* 流线粒子（半透明白高光短线·丝滑连续；D2：流速色阶蓝→红/窄处向心挤密/风纹线加长·粒子层开关 E1-P8/P9/P10） */
  if(S.partsOn) S.particles.forEach(function(pt){
    var comp=compById[pt.comp]; if(!comp||!comp.route)return;
    var pos=routePos(comp.route,pt.s); if(!pos.p)return;
    var tx=pos.tx||1,ty=pos.ty||0,tl=Math.hypot(tx,ty)||1;tx/=tl;ty/=tl;
    var nx=-ty,ny=tx;
    var areaF=Math.min(3.2,Math.max(0.35,(pos.p.area||1)));
    var pinch=1/(1+0.42*(areaF-1)); /* 窄处横向偏移压缩→粒子挤密可见（锁⑩） */
    var off=pt.off*0.7*(pos.p.r||RT*cell)*pinch;
    var X=pos.p.x+nx*off, Y=pos.p.y+ny*off;
    var len=cell*(pt.gas?0.15:0.09)*(0.6+0.8*Math.min(2,areaF));
    var col;
    if(S.velColor){
      var w=Math.max(0,Math.min(1,(areaF-1)/2.0)); /* 0粗冷→1窄暖 */
      var cr=Math.round((pt.gas?185:150)+(236-(pt.gas?185:150))*w);
      var cg=Math.round((pt.gas?218:205)+(100-(pt.gas?218:205))*w);
      var cb=Math.round((pt.gas?244:255)+(58-(pt.gas?244:255))*w);
      col='rgba('+cr+','+cg+','+cb+','+((pt.gas?0.52:0.62)*pt.fade*(0.8+0.3*w)).toFixed(3)+')';
    }else{
      col=pt.gas?'rgba(205,224,240,'+(0.45*pt.fade).toFixed(3)+')':'rgba(235,248,255,'+(0.55*pt.fade).toFixed(3)+')';
    }
    ctx.strokeStyle=col;
    ctx.lineWidth=Math.max(1.2,(pos.p.r||RT*cell)*(pt.gas?0.12:0.16));ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(X-tx*len/2,Y-ty*len/2);ctx.lineTo(X+tx*len/2,Y+ty*len/2);ctx.stroke();
  });
  /* 射流 */
  S.jets.forEach(function(j){
    ctx.fillStyle='rgba(80,160,235,'+Math.min(0.75,j.life).toFixed(3)+')';
    ctx.beginPath();ctx.arc(j.x,j.y,cell*0.028,0,7);ctx.fill();
  });
  /* 外壁下淌 */
  S.spills.forEach(function(s2){
    ctx.strokeStyle='rgba(80,160,235,0.6)';ctx.lineWidth=cell*0.05;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(s2.x,s2.y-cell*0.07);ctx.lineTo(s2.x+Math.sin(s2.y*0.05+s2.seed)*1.5,s2.y);ctx.stroke();
  });
  /* 风机（挂管口·D2-T3） */
  drawFans();
  /* 拖影件（探头/风机拖影带各自可动层参数） */
  if(S.drag&&S.drag.type){
    var d=S.drag;
    FLUID.draw(ctx,d.type,d.x,d.y,{cell:cell,rot:d.rot||0,mirror:d.mirror,bendR:d.bendR||0,ghost:0.65,t:S.t,open:0,waterFrac:0,level:1,holes:[false,false,false],
      orient:1,press:0.2,memDir:{x:0,y:1},readText:'',spin:S.t*7,rhoK:S.density/1000});
  }
  /* 压强计多实例＋角落缩略坞＋推导层（D2-T1/T6·顶层） */
  drawProbes();
  drawProbeDock();
  drawDerive();
  /* 状态签（右上·教学可见） */
  var st=S.comps.length?S.comps[0].state:'EMPTY';
  var stTxt={EMPTY:'管内无水',FILLING:'注水中',FLOWING:'流动中',HELD:'静止持水',OVERFLOW:'溢出'}[st]||st;
  ctx.font='600 12px sans-serif';ctx.textAlign='right';ctx.textBaseline='top';
  ctx.fillStyle='rgba(44,62,80,0.85)';
  var tw=ctx.measureText(stTxt).width;
  ctx.fillStyle='rgba(255,255,255,0.8)';
  ctx.fillRect(L.W-tw-26,8,tw+16,20);
  ctx.strokeStyle='rgba(70,110,155,0.4)';ctx.lineWidth=1;ctx.strokeRect(L.W-tw-26,8,tw+16,20);
  ctx.fillStyle='#2c4a68';ctx.fillText(stTxt,L.W-18,12);
  ctx.restore();
}
function levelForPiece(p){
  var src=S.pieceLvl[p.uid];
  if(!src) return null;
  if(src.k==='comp'){ var c=compById[src.id]; if(!c||c.V<=1e-4||c.wholeFrozen&&false) return null;
    var h=c.h!==undefined?c.h:(c.sp?c.sp.h:null);
    return h===null?null:{h:h}; }
  if(src.k==='arm'){ var a=S.arms[src.key]; return a&&a.h!==null?{h:a.h}:null; }
  return null;
}
/* 世界水平面 y=h → 件局部直线 ax+by=c（水侧=+n）：随件旋转水面恒水平（物理锁⑬核心换算） */
function wlLineFor(p,h){
  var cell=L.cell,o=p._o;
  function inv(wx,wy){ /* 世界→局部（含镜像/旋转逆变换） */
    var vx=(wx-o.x)/cell, vy=(wy-o.y)/cell;
    var a=-(p.rot&3)*Math.PI/2, ca=Math.cos(a), sa=Math.sin(a);
    var rx=vx*ca-vy*sa, ry=vx*sa+vy*ca;
    return p.mirror?{x:-rx,y:ry}:{x:rx,y:ry};
  }
  var p1=inv(o.x-cell*3,h), p2=inv(o.x+cell*3,h), p3=inv(o.x,h+cell*2);
  var dx=p2.x-p1.x, dy=p2.y-p1.y, dl=Math.hypot(dx,dy)||1;
  var n1={x:-dy/dl,y:dx/dl}, n2={x:dy/dl,y:-dx/dl};
  var v3={x:p3.x-p1.x,y:p3.y-p1.y};
  var n=(n1.x*v3.x+n1.y*v3.y>0)?n1:n2; /* 法向指向水侧（深侧） */
  return {a:n.x,b:n.y,c:n.x*p1.x+n.y*p1.y};
}
/* R1b-B9 托盘 side-dock：分组小标题（水源/管件/测量）+纵向滚动（滚轮·内容超高可滚）+裁剪绘制+滚动条指示 */
function trayMetrics(){
  var cell=L.cell, viewH=L.rows*cell;
  var titleH=Math.max(20,cell*0.35);
  var headerH=Math.max(16,cell*0.24);
  var itemH=cell*0.98;
  var order=[];
  TRAY.forEach(function(it){ if(order.indexOf(it.group)<0)order.push(it.group); });
  var entries=[], content=titleH;
  order.forEach(function(g){
    entries.push({kind:'header',title:g,y:content}); content+=headerH;
    TRAY.forEach(function(it,i){ if(it.group===g){ entries.push({kind:'item',idx:i,y:content}); content+=itemH; } });
  });
  var maxScroll=Math.max(0,content-viewH);
  return {viewH:viewH,titleH:titleH,headerH:headerH,itemH:itemH,entries:entries,contentH:content,maxScroll:maxScroll};
}
function drawTray(){
  var cell=L.cell,w=L.trayW,m=trayMetrics();
  ctx.fillStyle='rgba(255,255,255,0.72)';
  ctx.fillRect(4,L.y0-2,w-10,m.viewH+4);
  ctx.strokeStyle='rgba(70,110,155,0.35)';ctx.lineWidth=1;
  ctx.strokeRect(4,L.y0-2,w-10,m.viewH+4);
  ctx.font='600 11px sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle='#46688a';
  ctx.fillText('器材托盘',w/2,L.y0+8);
  ctx.save();
  ctx.beginPath();ctx.rect(4,L.y0+m.titleH-8,w-10,m.viewH-m.titleH+8);ctx.clip();
  m.entries.forEach(function(en){
    var sy=L.y0+en.y-S.trayScroll;
    if(en.kind==='header'){
      if(sy>L.y0-m.headerH&&sy<L.y0+m.viewH){
        ctx.font='700 10px sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';
        ctx.fillStyle='#8aa4bc';
        ctx.fillText('— '+en.title+' —',10,sy+m.headerH/2);
      }
      return;
    }
    var it=TRAY[en.idx];
    var c={x:w/2,y:sy+m.itemH/2};
    if(c.y<L.y0-cell||c.y>L.y0+m.viewH+cell) return;
    /* T1(4-1)：图标缩放基准从 cell 改 trayCell（=H×TRAY_FRAC·器材图标回到 R1a 原大小·三档比例不变） */
    var trayCell=L.H*TRAY_FRAC;
    var sc=it.type==='deep_tank'?trayCell*0.44:(it.type==='water_source_fan'||it.type==='pressure_probe')?trayCell*0.46:trayCell*0.52;
    var ox=it.type==='water_source_fan'?-cell*0.16:0;
    FLUID.draw(ctx,it.type,c.x+ox,c.y-4,{cell:sc,rot:0,bendR:0.5,t:S.t,open:0,waterFrac:0,level:1,holes:[false,false,false],spin:0,orient:1,press:0.15,memDir:{x:0,y:1},readText:'',rhoK:S.density/1000});
    /* T3(4-3)：深水槽「场景」小角标（静态标签·非toast·红线24） */
    if(it.type==='deep_tank'){
      var bw=22,bh=12,bx=w-bw-3,by=sy+2;
      ctx.fillStyle='rgba(70,110,155,0.78)';
      ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by,bw,bh,3):ctx.rect(bx,by,bw,bh);ctx.fill();
      ctx.font='600 9px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';
      ctx.fillText('场景',bx+bw/2,by+bh/2);
    }
    ctx.font='500 10px sans-serif';ctx.textAlign='center';ctx.textBaseline='top';
    ctx.fillStyle='#5a748c';
    ctx.fillText(it.name,c.x,c.y+cell*0.32);
  });
  ctx.restore();
  if(m.maxScroll>0){ /* 滚动条指示（细圆条·位置=offset/max） */
    var trackTop=L.y0+m.titleH, trackH=m.viewH-m.titleH;
    var barH=Math.max(24,trackH*m.viewH/m.contentH);
    var barY=trackTop+(trackH-barH)*(S.trayScroll/m.maxScroll);
    ctx.fillStyle='rgba(70,110,155,0.28)';
    ctx.beginPath();ctx.roundRect?ctx.roundRect(w-9,barY,4,barH,2):ctx.rect(w-9,barY,4,barH);ctx.fill();
  }
}
function trayItemCenter(i){
  var m=trayMetrics();
  var e=null;
  for(var k=0;k<m.entries.length;k++){ var q=m.entries[k]; if(q.kind==='item'&&q.idx===i){e=q;break;} }
  if(!e) return {x:L.trayW/2,y:-999,type:TRAY[i]?TRAY[i].type:''};
  return {x:L.trayW/2,y:L.y0+e.y-S.trayScroll+m.itemH/2,type:TRAY[i].type};
}

/* ---------- R1a-T2 深水槽覆盖场景（点托盘项进入·退出保沙盒状态·不参与管网拼接·E1-P11） ---------- */
function deepGeom(){ /* 每帧世界px现算（红线17 零像素缓存·渲染/仿真/探针单源） */
  var cell=L.cell;
  var top=L.y0+cell*0.9, bottom=L.floorY-cell*0.45;
  var w=Math.min(cell*4.0,(L.W-L.trayW)*0.40);
  var cx=L.trayW+(L.W-L.trayW)*0.46;
  return {top:top,bottom:bottom,left:cx-w/2,right:cx+w/2,cx:cx,w:w,
    btnRefill:{x:cx+w/2+cell*1.55,y:top+cell*0.5},
    btnExit:{x:L.W-cell*0.9,y:L.y0+cell*0.4}};
}
function deepHoleXYi(i){ var dg=deepGeom(); return {x:dg.right+cell1()*0.55,y:dg.top+(dg.bottom-dg.top)*DEEP_K[i]}; }
function hitDeepHole(p2){ for(var i=0;i<3;i++){ var h=deepHoleXYi(i); if(Math.hypot(p2.x-h.x,p2.y-h.y)<cell1()*0.3) return i; } return -1; }
function hitDeepBtn(p2){ var dg=deepGeom();
  if(Math.hypot(p2.x-dg.btnExit.x,p2.y-dg.btnExit.y)<cell1()*0.42) return 'exit';
  if(Math.hypot(p2.x-dg.btnRefill.x,p2.y-dg.btnRefill.y)<cell1()*0.42) return 'refill';
  return null; }
function enterDeep(){ S.deep.on=true; if(window.playClick)playClick(); }
function exitDeep(){ S.deep.on=false; S.deep.jetOn=false; if(SFX.deepJet)SFX.deepJet(false); if(window.playClick)playClick(); }
function toggleDeepHole(i){ S.deep.holes[i]=!S.deep.holes[i]; if(window.playDeepHole)playDeepHole(S.deep.holes[i]); }
function startDeepRefill(){ S.deep.refill=true; S.deep.sp.target=1; if(window.playDeepRefill)playDeepRefill(); }
function renderDeep(){ /* 已处于 render 的 dpr 变换内：不再 save/scale */
  var cell=L.cell, dg=deepGeom();
  var H=dg.bottom-dg.top, h=Math.max(0,Math.min(1,S.deep.sp.h));
  var waterY=dg.bottom-h*H, W2=cell*0.09;
  ctx.fillStyle='#eaf3f9'; ctx.fillRect(0,0,L.W,L.H);
  ctx.font='700 14px sans-serif';ctx.textAlign='left';ctx.textBaseline='top';ctx.fillStyle='#2c4a68';
  ctx.fillText('深水槽 · 液体压强随深度增加',dg.left-W2,L.y0-cell*0.1);
  /* 水体（面波连续·锁⑭：水位来自弹簧 sp.h 禁直赋） */
  if(h>0.002){
    ctx.fillStyle='rgba(74,152,224,0.5)';
    ctx.fillRect(dg.left,waterY,dg.w,dg.bottom-waterY);
    ctx.strokeStyle='rgba(255,255,255,0.75)';ctx.lineWidth=2;
    ctx.beginPath();
    for(var x=dg.left;x<=dg.right;x+=4){
      var yy=waterY+Math.sin(x*0.06+S.t*2.2)*1.6;
      if(x===dg.left)ctx.moveTo(x,yy);else ctx.lineTo(x,yy);
    }
    ctx.stroke();
  }
  /* 玻璃壁+底座 */
  ctx.fillStyle='rgba(190,214,232,0.55)';
  ctx.fillRect(dg.left-W2,dg.top-W2*0.5,W2,H+W2*0.5);
  ctx.fillRect(dg.right,dg.top-W2*0.5,W2,H+W2*0.5);
  ctx.fillRect(dg.left-W2,dg.bottom,dg.w+W2*2,W2*1.8);
  /* 左壁米深度标尺（1格=0.1m·从满水位顶面往下量·每0.5m长刻线+标注） */
  ctx.font='600 10px sans-serif';ctx.textAlign='right';ctx.textBaseline='middle';
  for(var m=0;m*cell<=H+1e-6;m++){
    var yy2=dg.top+m*cell, maj=(m%5===0);
    ctx.strokeStyle=maj?'rgba(44,74,104,0.8)':'rgba(44,74,104,0.38)';
    ctx.lineWidth=maj?1.6:1;
    ctx.beginPath();ctx.moveTo(dg.left-W2-(maj?10:6),yy2);ctx.lineTo(dg.left-W2,yy2);ctx.stroke();
    if(maj){ctx.fillStyle='#2c4a68';ctx.fillText((m*0.1).toFixed(1)+'m',dg.left-W2-12,yy2);}
  }
  /* 当前水深读数 */
  ctx.textAlign='left';ctx.font='700 12px sans-serif';ctx.fillStyle='#1f6fb2';
  ctx.fillText('水深 '+(h*H/cell*0.1).toFixed(2)+' m',dg.left-W2,dg.bottom+W2*1.8+8);
  /* 三侧孔：从顶面往下 0.3/0.6/0.9 满深（DEEP_K 单源）·开=绿阀 关=灰阀·喷射粒子由仿真步 spawnJet 生成 */
  for(var i2=0;i2<3;i2++){
    var hp2=deepHoleXYi(i2), open=S.deep.holes[i2];
    ctx.fillStyle='rgba(150,170,190,0.9)';
    ctx.fillRect(dg.right-W2,hp2.y-cell*0.05,W2+cell*0.35,cell*0.1); /* 喷嘴短管 */
    ctx.beginPath();ctx.arc(hp2.x,hp2.y,cell*0.16,0,7);
    ctx.fillStyle=open?'#39c06a':'#8b98a4';ctx.fill();
    ctx.strokeStyle='rgba(40,60,80,0.6)';ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle='#fff';ctx.font='700 9px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(open?'开':'关',hp2.x,hp2.y);
    ctx.fillStyle='#5a748c';ctx.font='500 10px sans-serif';ctx.textAlign='left';
    ctx.fillText('孔'+(i2+1)+'·满水下'+(DEEP_K[i2]*H/cell*0.1).toFixed(2)+'m',hp2.x+cell*0.28,hp2.y-cell*0.27);
  }
  /* 一键回满钮＋退出钮 */
  function pill(b,label,on2){
    ctx.beginPath();ctx.arc(b.x,b.y,cell*0.34,0,7);
    ctx.fillStyle=on2?'rgba(57,192,106,0.92)':'rgba(255,255,255,0.92)';ctx.fill();
    ctx.strokeStyle='rgba(70,110,155,0.55)';ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle=on2?'#fff':'#2c4a68';ctx.font='700 11px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(label,b.x,b.y);
  }
  pill(dg.btnRefill,'回满',S.deep.refill);
  pill(dg.btnExit,'退出',false);
  /* 射流/波纹（与沙盒共享状态数组·深孔喷得更远=初速随√孔上水深） */
  S.jets.forEach(function(j){
    ctx.fillStyle='rgba(80,160,235,'+Math.min(0.75,j.life).toFixed(3)+')';
    ctx.beginPath();ctx.arc(j.x,j.y,cell*0.03,0,7);ctx.fill();
  });
  S.ripples.forEach(function(rp){
    var k=rp.age/rp.life, r=rp.r0+(rp.r1-rp.r0)*k;
    ctx.strokeStyle='rgba(90,170,235,'+(0.5*(1-k)).toFixed(3)+')';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.ellipse(rp.x,rp.y,r,r*0.24,0,0,7);ctx.stroke();
  });
  /* 压强计多实例＋角落坞（可拖入测深·p=ρgh 复用锁②）＋拖影 */
  drawProbes();
  drawProbeDock();
  if(S.drag&&S.drag.type==='pressure_probe'){
    FLUID.draw(ctx,'pressure_probe',S.drag.x,S.drag.y,{cell:cell,rot:0,ghost:0.65,t:S.t,orient:1,press:0.2,memDir:{x:0,y:1},readText:''});
  }
}

/* ---------- 主循环 ---------- */
var lastT=0,booted=false;
function frame(ts){
  var dt=Math.min(0.05,(ts-lastT)/1000||0.016); lastT=ts;
  var n=Math.min(8,Math.ceil(dt/SUB_DT)), sub=dt/n;
  for(var i=0;i<n;i++) stepSim(sub);
  render();
  if(!booted){ booted=true;
    var bm=document.getElementById('boot-mask');
    if(bm){ bm.classList.add('off'); setTimeout(function(){ bm.parentNode&&bm.parentNode.removeChild(bm); },400); }
  }
  requestAnimationFrame(frame);
}

/* ---------- 交互（真 pointer 事件·第22条铁律） ---------- */
function evPos(e){
  var r=cv.getBoundingClientRect();
  return {x:e.clientX-r.left,y:e.clientY-r.top};
}
function hitPiece(p2){
  for(var i=S.pieces.length-1;i>=0;i--){
    var p=S.pieces[i]; if(p.type==='water_source')continue;
    var ci=cellsRel(p.type,p.rot,p.mirror,p.bendR);
    var x0=L.x0+p.col*cell1(),y0=L.y0+p.row*cell1();
    if(p2.x>=x0&&p2.x<=x0+ci.sx*cell1()&&p2.y>=y0&&p2.y<=y0+ci.sy*cell1()) return p;
  }
  return null;
}
function cell1(){return L.cell;}
function hitFaucetHandle(p2){
  var f=S.pieces.filter(function(x){return x.type==='faucet_valve';})[0];
  if(!f)return null;
  var hp=toWorld(f,{x:0,y:-0.47-(f.open||0)*0.06});
  return Math.hypot(p2.x-hp.x,p2.y-hp.y)<L.cell*0.26?f:null;
}
function hitPlug(p2){
  for(var i=0;i<S.plugs.length;i++){ var pl=S.plugs[i];
    if(Math.hypot(p2.x-pl.x,p2.y-pl.y)<L.cell*0.24) return pl; }
  return null;
}
/* D2 命中（探头/旋钮/坞/风机·世界坐标现算禁像素缓存·红线17） */
function probeXY(pr){ return {x:pr.fx*L.W,y:pr.fy*L.H}; }
function hitProbe(p2){
  for(var i=S.probes.length-1;i>=0;i--){ var pr=S.probes[i],q=probeXY(pr);
    if(Math.abs(p2.x-q.x)<L.cell*0.22&&p2.y>q.y-L.cell*0.38&&p2.y<q.y+L.cell*0.38) return pr; }
  return null;
}
function hitProbeKnob(p2){
  for(var i=0;i<S.probes.length;i++){ var pr=S.probes[i],q=probeXY(pr);
    var kx=q.x-L.cell*0.215, ky=q.y-L.cell*0.02;
    if(Math.hypot(p2.x-kx,p2.y-ky)<L.cell*0.13) return pr; }
  return null;
}
function hitProbeDock(p2){ var r=probeDockRect();
  return p2.x>=r.x&&p2.x<=r.x+r.w&&p2.y>=r.y&&p2.y<=r.y+r.h; }
function hitFan(p2){
  for(var i=0;i<S.fans.length;i++){ var f=S.fans[i];
    var cx=f.x+f.nx*L.cell*0.52, cy=f.y+f.ny*L.cell*0.52;
    if(Math.hypot(p2.x-cx,p2.y-cy)<L.cell*0.34) return f;
    if(Math.hypot(p2.x-f.x,p2.y-f.y)<L.cell*0.2) return f;
  }
  return null;
}
function clampProbeXY(p2){ return {x:Math.max(L.trayW+10,Math.min(L.W-16,p2.x)),y:Math.max(14,Math.min(L.H-16,p2.y))}; }
function hitTray(p2){
  var m=trayMetrics();
  var top=L.y0+m.titleH-8, bottom=L.y0+m.viewH;
  for(var i=0;i<TRAY.length;i++){ var c=trayItemCenter(i);
    if(c.y<top||c.y>bottom) continue; /* R1b：滚出可视带的项不命中 */
    if(Math.abs(p2.x-c.x)<L.trayW/2-4&&Math.abs(p2.y-c.y)<L.cell*0.45) return i; }
  return -1;
}
function occupied(col,row,sx,sy,skipUid){
  if(col<0||row<0||col+sx>L.cols||row+sy>L.rows) return true;
  for(var j=0;j<S.pieces.length;j++){
    var p2=S.pieces[j]; if(p2.uid===skipUid)continue;
    var ci2=cellsRel(p2.type,p2.rot,p2.mirror,p2.bendR);
    for(var k=0;k<ci2.rel.length;k++){
      var cc=p2.col+ci2.rel[k][0],cr=p2.row+ci2.rel[k][1];
      if(cc>=col&&cc<col+sx&&cr>=row&&cr<row+sy) return true;
    }
  }
  return false;
}
function trySnap(drag,px,py){
  var ci=cellsRel(drag.type,drag.rot,drag.mirror,drag.bendR||0);
  var col=Math.round((px-L.x0)/L.cell-ci.sx/2), row=Math.round((py-L.y0)/L.cell-ci.sy/2);
  col=Math.max(0,Math.min(L.cols-ci.sx,col)); row=Math.max(0,Math.min(L.rows-ci.sy,row));
  var ok=!occupied(col,row,ci.sx,ci.sy,drag.uid);
  drag.snap={col:col,row:row,cells:ci.rel.map(function(r2){return [col+r2[0],row+r2[1]];}),ok:ok};
  return drag.snap;
}
cv.addEventListener('pointerdown',function(e){
  var p2=evPos(e);
  try{ cv.setPointerCapture(e.pointerId); }catch(_){}
  /* R1a-T2 深水槽模式命中链：孔钮→回满→退出→探头旋钮→探头→坞（不进沙盒分支·沙盒状态保留） */
  if(S.deep.on){
    var dhi=hitDeepHole(p2);
    if(dhi>=0){ toggleDeepHole(dhi); S.pdown={x:p2.x,y:p2.y,moved:false}; return; }
    var dbn=hitDeepBtn(p2);
    if(dbn==='refill'){ startDeepRefill(); S.pdown={x:p2.x,y:p2.y,moved:false}; return; }
    if(dbn==='exit'){ exitDeep(); S.pdown={x:p2.x,y:p2.y,moved:false}; return; }
    var pkd=hitProbeKnob(p2);
    if(pkd){ pkd.orient=(pkd.orient+1)%3; S.selProbe=pkd.uid; if(window.playProbeKnob)playProbeKnob(); S.pdown={x:p2.x,y:p2.y,moved:false}; return; }
    var ppd=hitProbe(p2);
    if(ppd){ S.selProbe=ppd.uid;
      S.drag={type:'pressure_probe',probeUid:ppd.uid,fromTray:false,x:p2.x,y:p2.y};
      S.pdown={x:p2.x,y:p2.y,moved:false}; return; }
    if(hitProbeDock(p2)){
      S.drag={type:'pressure_probe',fromTray:true,x:p2.x,y:p2.y};
      if(window.playPick)playPick();
      S.pdown={x:p2.x,y:p2.y,moved:false}; return; }
    S.pdown={x:p2.x,y:p2.y,moved:false}; return;
  }
  /* 水龙头手轮：真pointer拧动（与「开始注水」钮同语义） */
  if(hitFaucetHandle(p2)){ toggleValve(); S.pdown={x:p2.x,y:p2.y,moved:false}; return; }
  /* D2 命中链：朝向旋钮→探头体→角落坞→风机→管塞→托盘→网格件 */
  var pk=hitProbeKnob(p2);
  if(pk){ pk.orient=(pk.orient+1)%3; S.selProbe=pk.uid; if(window.playProbeKnob)playProbeKnob(); S.pdown={x:p2.x,y:p2.y,moved:false}; return; }
  var pp=hitProbe(p2);
  if(pp){ S.selProbe=pp.uid;
    S.drag={type:'pressure_probe',probeUid:pp.uid,fromTray:false,x:p2.x,y:p2.y};
    S.pdown={x:p2.x,y:p2.y,moved:false}; return; }
  if(hitProbeDock(p2)){
    S.drag={type:'pressure_probe',fromTray:true,x:p2.x,y:p2.y};
    if(window.playPick)playPick();
    S.pdown={x:p2.x,y:p2.y,moved:false}; return; }
  var fh=hitFan(p2);
  if(fh){ S.drag={type:'water_source_fan',fromFan:fh,detached:false,x:p2.x,y:p2.y};
    S.pdown={x:p2.x,y:p2.y,moved:false}; return; }
  var pl=hitPlug(p2);
  if(pl){ /* 拔出管塞 */
    S.plugs=S.plugs.filter(function(x){return x!==pl;});
    if(window.playPlugOut)playPlugOut();
    rebuild();
    S.drag={type:'pipe_plug',fromTray:true,x:p2.x,y:p2.y,rot:0,mirror:false};
    S.pdown={x:p2.x,y:p2.y,moved:false};
    return;
  }
  var ti=hitTray(p2);
  if(ti>=0){
    S.drag={type:TRAY[ti].type,fromTray:true,x:p2.x,y:p2.y,rot:0,mirror:false,bendR:TRAY[ti].type==='pipe_bend90'?0.5:0};
    if(window.playPick)playPick();
    S.pdown={x:p2.x,y:p2.y,moved:false};
    return;
  }
  var hp=hitPiece(p2);
  if(hp){
    /* R1b-B3：选中＋dwell 待定（不立即建 drag）——up 时位移≤阈值=点击旋转90°；move 超阈值晋升为拖动=移动 */
    S.sel=hp.uid; syncEditUi();
    S.pending={uid:hp.uid,x:p2.x,y:p2.y};
    S.pdown={x:p2.x,y:p2.y,moved:false};
    return;
  }
  S.sel=null; S.selProbe=null; syncEditUi();
  S.pdown={x:p2.x,y:p2.y,moved:false};
});
cv.addEventListener('pointermove',function(e){
  var p2=evPos(e);
  if(S.pdown&&Math.hypot(p2.x-S.pdown.x,p2.y-S.pdown.y)>4) S.pdown.moved=true;
  if(S.pending&&Math.hypot(p2.x-S.pending.x,p2.y-S.pending.y)>dwellPx()){ /* B3 dwell 晋升：待定→拖动 */
    var pcp=byUid(S.pending.uid);
    if(pcp) S.drag={type:pcp.type,uid:pcp.uid,fromTray:false,x:p2.x,y:p2.y,rot:pcp.rot,mirror:pcp.mirror,bendR:pcp.bendR,snap:null};
    S.pending=null;
  }
  if(S.drag){
    S.drag.x=p2.x; S.drag.y=p2.y;
    if(S.drag.type==='pressure_probe'){
      if(S.drag.probeUid!==undefined){ /* 已放实例跟手（E1-P4 深度扫描＝拖动中读数实时变） */
        var pr=probeByUid(S.drag.probeUid);
        if(pr){ var cp=clampProbeXY(p2); pr.fx=cp.x/L.W; pr.fy=cp.y/L.H; }
      }
    }else if(S.drag.type==='pipe_plug'||S.drag.type==='water_source_fan'){
      if(S.drag.fromFan&&!S.drag.detached&&S.pdown&&S.pdown.moved){ /* 风机拔出（拖离＝拆回托盘） */
        S.fans=S.fans.filter(function(f){return f!==S.drag.fromFan;});
        S.drag.detached=true; rebuild();
        S.comps.forEach(function(c){c.routeDirty=true;});
        if(window.playPlugOut)playPlugOut();
      }
      S.hoverPort=null;
      var best=1e9;
      S.pieces.forEach(function(pc){
        pc._ports.forEach(function(pt){
          if(pc.type==='water_source')return;
          var nd=S.nodes[pt.key];
          if(nd&&nd.ports.length>1)return; /* 已对接 */
          if(plugAt(pt.key))return;
          if(fanAt(pt.key))return;
          var d=Math.hypot(p2.x-pt.x,p2.y-pt.y);
          if(d<L.cell*SNAP_TOL&&d<best){best=d;S.hoverPort=pt;}
        });
      });
    }else{
      if(S.drag.type!=='deep_tank') trySnap(S.drag,p2.x,p2.y); /* R1a-T2 深水槽=模式开关件：不进网格吸附（cells 空） */
    }
  }
});
cv.addEventListener('pointerup',function(e){
  var p2=evPos(e);
  if(S.pending){ /* B3：未晋升=短按——位移≤dwell 阈值→点击旋转90°；>阈值（无 move 事件的跳跃指针兜底）→现场晋升走拖动落位 */
    var pcp=byUid(S.pending.uid);
    if(pcp&&Math.hypot(p2.x-S.pending.x,p2.y-S.pending.y)<=dwellPx()){
      rotateSelected(pcp);
      S.pending=null; S.pdown=null; return;
    }
    if(pcp) S.drag={type:pcp.type,uid:pcp.uid,fromTray:false,x:p2.x,y:p2.y,rot:pcp.rot,mirror:pcp.mirror,bendR:pcp.bendR,snap:null};
    S.pending=null;
  }
  if(S.drag){
    var d=S.drag;
    /* T3(4-3)：点托盘「深水槽」不拖＝进入；拖到画布区(x≥L.x0)＝同语义进入；拖回托盘区＝取消无事发生 */
    if(d.type==='deep_tank'){
      if(!(S.pdown&&S.pdown.moved)) enterDeep();
      else if(p2.x>=L.x0) enterDeep();
      S.drag=null; S.pdown=null; return;
    }
    if(d.type==='pressure_probe'){
      var onDock=hitProbeDock(p2);
      var ti4=hitTray(p2), onTrayProbe=ti4>=0&&TRAY[ti4].type==='pressure_probe';
      if(d.probeUid!==undefined){
        if(onDock||onTrayProbe||p2.x<L.x0-L.cell*0.4) removeProbe(d.probeUid); /* 拖回坞/托盘＝删（E1-P10） */
      }else{
        if(!onDock&&!onTrayProbe&&p2.x>=L.x0-L.cell*0.4){ var cp2=clampProbeXY(p2); addProbe(cp2.x,cp2.y); } /* 上限3静默（addProbe内判） */
      }
    }else if(d.type==='pipe_plug'||d.type==='water_source_fan'){
      if(S.hoverPort){
        if(d.type==='pipe_plug'){
          var pk2=S.hoverPort.key, ph=null;
          /* 冻结臂液面=塞入时刻该分量液面：先于 rebuild 从旧分量捕获（旧拓扑此刻仍有效） */
          S.comps.forEach(function(c){ if(c.nodes[pk2]&&c.V>1e-4){ ph=(c.h!==undefined?c.h:(c.sp?c.sp.h:null)); } });
          S.plugs.push({key:pk2,x:S.hoverPort.x,y:S.hoverPort.y,
            nx:S.hoverPort.nx,ny:S.hoverPort.ny,anim:0});
          rebuild();
          if(S.arms[pk2]&&ph!==null) S.arms[pk2].h=ph;
          if(window.playPlugIn)playPlugIn();
          rebuild();
        }else{
          S.fans.push({key:S.hoverPort.key,x:S.hoverPort.x,y:S.hoverPort.y,nx:S.hoverPort.nx,ny:S.hoverPort.ny,spin:0});
          rebuild();
          S.comps.forEach(function(c){c.routeDirty=true;});
          if(window.playSnap)playSnap();
        }
      }else if(d.type==='water_source_fan'&&d.fromFan&&!d.detached&&!(S.pdown&&S.pdown.moved)){
        cycleFanLevel(); /* 点风机不拖＝档位循环 关→1→2→3 */
      }
      S.hoverPort=null;
    }else{
      var snap=trySnap(d,p2.x,p2.y);
      if(snap.ok){
        if(d.fromTray){
          S.pieces.push({uid:S.uidSeq++,type:d.type,col:snap.col,row:snap.row,rot:d.rot,mirror:d.mirror,bendR:d.type==='pipe_bend90'?(d.bendR||0):0,open:0});
        }else{
          var pc=byUid(d.uid);
          if(pc){pc.col=snap.col;pc.row=snap.row;}
        }
        if(window.playSnap)playSnap();
        rebuild();
      }else if(!d.fromTray&&d.uid!==undefined){
        /* R1a-T6 拖回托盘区：高亮松手回收（件删除·回收轻响） */
        if(p2.x<L.x0-L.cell*0.4){
          S.pieces=S.pieces.filter(function(x){return x.uid!==d.uid;});
          if(S.sel===d.uid)S.sel=null;
          syncEditUi();
          if(window.playRecycle)playRecycle(); else if(window.playDrop)playDrop();
          rebuild();
        }
      }
    }
    S.drag=null;
  }
  S.pdown=null;
});
cv.addEventListener('pointercancel',function(){ S.drag=null;S.pdown=null;S.pending=null;S.hoverPort=null; });
/* R1b-B9 滚轮：托盘区=side-dock 纵向滚动；底部控制栏带=横向滚动（zone pointer-events:none 滚轮落到画布·窄档可达性） */
cv.addEventListener('wheel',function(e){
  var p2=evPos(e);
  if(!S.deep.on&&p2.x<L.x0-L.cell*0.4){
    var m=trayMetrics();
    if(m.maxScroll>0){ S.trayScroll=Math.max(0,Math.min(m.maxScroll,S.trayScroll+e.deltaY)); e.preventDefault(); }
    return;
  }
  if(p2.y>L.H-60){
    var zb=document.getElementById('zone-bottom');
    if(zb&&zb.scrollWidth>zb.clientWidth){ zb.scrollLeft+=e.deltaY; e.preventDefault(); }
  }
},{passive:false});

function toggleValve(){
  S.valveOpen=!S.valveOpen;
  if(window.playValve)playValve();
  var f=S.pieces.filter(function(p){return p.type==='faucet_valve';})[0];
  if(f){ rebuild(); }
  syncWaterBtn();
}

/* ---------- DOM 控制栏 ---------- */
var $=function(id){return document.getElementById(id);};
function bind(id,fn){ var el=$(id); if(el)el.addEventListener('click',fn); }
bind('btn-water',function(){ toggleValve(); });
bind('btn-reset',function(){ resetAll(); if(window.playClick)playClick(); });
bind('btn-slow',function(){ S.slow=!S.slow; this.classList.toggle('on',S.slow); if(window.playClick)playClick(); });
bind('btn-narr',function(){ if(window.GUIDE_RESET&&GUIDE_RESET.all)GUIDE_RESET.all(); if(window.playClick)playClick(); });
bind('btn-full',function(){
  var el=document.documentElement;
  var req=el.requestFullscreen||el.webkitRequestFullscreen;
  if(req){ try{ var pr=req.call(el); if(pr&&pr.catch)pr.catch(function(err){console.warn('[C9] 全屏失败:',err&&err.message);}); }catch(err){ console.warn('[C9] 全屏失败:',err.message); } }
});
/* R1b-B3：点击场上件=旋转90°（旋转⟳钮已删·原钮逻辑单源提取·越界/重叠回退不变） */
function rotateSelected(p){
  if(!p)return;
  var oldRot=p.rot;
  p.rot=(p.rot+1)&3;
  var ci=cellsRel(p.type,p.rot,p.mirror,p.bendR);
  if(occupied(p.col,p.row,ci.sx,ci.sy,p.uid)){ /* 旋转后越界/重叠：尝试原位合法否则回退 */
    var ok2=false;
    for(var dr=0;dr<=Math.max(0,L.rows-p.row-ci.sy);dr++){
      if(!occupied(p.col,p.row+dr,ci.sx,ci.sy,p.uid)){p.row+=dr;ok2=true;break;}
    }
    if(!ok2){p.rot=oldRot;return;}
    if(window.playRotateK)playRotateK(); rebuild();
  }else{ if(window.playRotateK)playRotateK(); rebuild(); }
  S.comps.forEach(function(c){c.routeDirty=true;});
}
bind('btn-mirror',function(){ /* 现族全件旋转对称：按钮置灰（title 已释因）·保留结构位（R1b 迁入右侧面板） */ });
var rngBend=$('rng-bend'),roBend=$('ro-bend');
if(rngBend) rngBend.addEventListener('input',function(){
  var p=S.sel!==null?byUid(S.sel):null;
  if(p&&p.type==='pipe_bend90'){ p.bendR=parseFloat(this.value); if(roBend)roBend.textContent=p.bendR.toFixed(2); rebuild(); }
});
function syncEditUi(){
  var p=S.sel!==null?byUid(S.sel):null;
  var panel=$('panel-right'); if(panel)panel.style.display=p?'flex':'none'; /* R1b-B9：右侧面板随选中件出现·未选中收干净 */
  var wrapB=$('wrap-bend');
  if(wrapB)wrapB.style.display=(p&&p.type==='pipe_bend90')?'flex':'none';
  if(p&&p.type==='pipe_bend90'&&rngBend){rngBend.value=p.bendR||0;if(roBend)roBend.textContent=(p.bendR||0).toFixed(2);}
}
function syncWaterBtn(){
  var b=$('btn-water'); if(b)b.classList.toggle('on',S.valveOpen);
}
/* ---- D2 控制：气体模式/风速档/视图开关/密度/预设（T3/T4/T5/T7/T8） ---- */
function cycleFanLevel(){
  S.fanLevel=(S.fanLevel+1)%4;
  if(window.playFanCycle)playFanCycle();
  syncFanUi();
}
function toggleGas(){
  S.gasMode=!S.gasMode;
  if(S.gasMode){ if(SFX.flowNoise)SFX.flowNoise(false); S.flowNoise=false; S.valveOpen=false; syncWaterBtn(); }
  else if(SFX.windNoise)SFX.windNoise(false);
  S.comps.forEach(function(c){c.routeDirty=true;});
  S.particles=S.gasMode?S.particles.filter(function(p){return p.gas;}):S.particles.filter(function(p){return !p.gas;});
  var b=$('btn-gas'); if(b)b.classList.toggle('on',S.gasMode);
}
bind('btn-derive',function(){ S.derive=!S.derive; S.deriveT=0; S.deriveStep=0; this.classList.toggle('on',S.derive); if(window.playClick)playClick(); });
bind('btn-velcolor',function(){ S.velColor=!S.velColor; this.classList.toggle('on',S.velColor); if(window.playClick)playClick(); });
bind('btn-parts',function(){ S.partsOn=!S.partsOn; this.classList.toggle('on',S.partsOn); if(window.playClick)playClick(); });
bind('btn-gas',function(){ toggleGas(); });
/* T2(4-2)：对照容器双态 toggle——进入前快照沙盒·再点恢复（comps V 走既有弹簧连续动画·锁⑭） */
function snapshotSandbox(){
  return {
    pieces:S.pieces.map(function(p){return {uid:p.uid,type:p.type,col:p.col,row:p.row,rot:p.rot,mirror:p.mirror,bendR:p.bendR,fixed:!!p.fixed,open:p.open||0};}),
    plugs:JSON.parse(JSON.stringify(S.plugs)),
    fans:JSON.parse(JSON.stringify(S.fans)),
    uidSeq:S.uidSeq,
    valveOpen:S.valveOpen, gasMode:S.gasMode, fanLevel:S.fanLevel,
    density:S.density, densityTgt:S.densityTgt,
    deep:JSON.parse(JSON.stringify(S.deep)),
    velColor:S.velColor, partsOn:S.partsOn, derive:S.derive,
    compVols:S.comps.map(function(c){
      var uids=(c.pieces||[]).map(function(p){return p.uid;}).sort(function(a,b){return a-b;});
      return {key:uids.join(','),V:c.V};
    })
  };
}
function restoreVesselSnap(){
  var snap=S.vesselSnap; if(!snap) return;
  S.pieces=snap.pieces; S.plugs=snap.plugs; S.fans=snap.fans; S.uidSeq=snap.uidSeq;
  S.valveOpen=snap.valveOpen; S.gasMode=snap.gasMode; S.fanLevel=snap.fanLevel;
  S.density=snap.density; S.densityTgt=snap.densityTgt;
  S.deep=snap.deep; S.velColor=snap.velColor; S.partsOn=snap.partsOn; S.derive=snap.derive;
  S.particles=[]; S.jets=[]; S.spills=[]; S.puddles=[]; S.ripples=[];
  S.springs={}; S.comps=[]; S.arms={}; S.pieceLvl={};
  S.preset=''; S.vesselSnap=null; S.sel=null; S.drag=null; S.pending=null;
  if(SFX.flowNoise)SFX.flowNoise(false); S.flowNoise=false;
  if(SFX.windNoise)SFX.windNoise(false);
  rebuild();
  /* comps V 还原走既有弹簧（锁⑭：禁 setHeight 类直赋·按件 uid 集合匹配旧分量体积） */
  if(snap.compVols&&snap.compVols.length){
    S.comps.forEach(function(c){
      var uids=(c.pieces||[]).map(function(p){return p.uid;}).sort(function(a,b){return a-b;}).join(',');
      for(var i=0;i<snap.compVols.length;i++){
        if(snap.compVols[i].key===uids){ c.V=snap.compVols[i].V; c.routeDirty=true; break; }
      }
    });
  }
  syncAllUi();
}
bind('btn-preset',function(){
  if(S.preset===''){
    S.vesselSnap=snapshotSandbox();
    presetVessels();
  }else{
    restoreVesselSnap();
  }
  if(window.playClick)playClick();
});
var selDen=$('sel-density'),rngDen=$('rng-density'),roDen=$('ro-density');
function syncDenRo(){ if(roDen)roDen.textContent=(S.densityTgt/1000).toFixed(2); }
function syncDenSel(){
  if(!selDen)return;
  var hit=false;
  for(var i=0;i<selDen.options.length;i++) if(parseFloat(selDen.options[i].value)===S.densityTgt){selDen.selectedIndex=i;hit=true;}
  if(!hit)selDen.selectedIndex=-1;
}
if(selDen)selDen.addEventListener('change',function(){
  var v=parseFloat(this.value); if(!isNaN(v)){ S.densityTgt=v; if(rngDen)rngDen.value=v; syncDenRo(); }
});
if(rngDen)rngDen.addEventListener('input',function(){
  var v=parseFloat(this.value); if(!isNaN(v)){ S.densityTgt=v; syncDenSel(); syncDenRo(); }
});
var selFan=$('sel-fan');
function syncFanUi(){ if(selFan)selFan.value=String(S.fanLevel); }
if(selFan)selFan.addEventListener('change',function(){
  var v=parseInt(this.value,10); if(!isNaN(v)){ S.fanLevel=Math.max(0,Math.min(3,v)); if(window.playFanCycle)playFanCycle(); }
});
function syncAllUi(){
  syncWaterBtn(); syncEditUi(); syncFanUi(); syncDenRo(); syncDenSel();
  if(rngDen)rngDen.value=S.densityTgt;
  var b=$('btn-gas'); if(b)b.classList.toggle('on',S.gasMode);
  var d=$('btn-derive'); if(d)d.classList.toggle('on',S.derive);
  var v=$('btn-velcolor'); if(v)v.classList.toggle('on',S.velColor);
  var pp=$('btn-parts'); if(pp)pp.classList.toggle('on',S.partsOn);
  var bp=$('btn-preset'); if(bp)bp.textContent=S.preset==='vessels'?'返回拼接':'对照容器'; /* T2：钮文案随态切换 */
}

/* ---------- 重置（全量回初始单源） ---------- */
function resetAll(){
  S.pieces=[];S.plugs=[];S.sel=null;S.drag=null;S.pending=null;S.trayScroll=0;S.uidSeq=1;
  S.springs={};S.comps=[];S.arms={};S.pieceLvl={};
  S.particles=[];S.jets=[];S.spills=[];S.puddles=[];S.ripples=[];
  S.pViol=0;S.snapDev=0;S.overMax=0;S.valveOpen=false;S.flowNoise=false;
  S.tank={frac:1,target:1,h:1,v:0}; /* R1a-T1 持续水源=无限水 */
  S.cappedConn=0;S.jointStepMax=0;
  S.deep={on:false,sp:{h:1,v:0,over:0,tPrev:1},holes:[false,false,false],refill:false,jetOn:false,jetStr:0};
  /* D2 全量回初始（探头/密度/气体/风机/视图/预设） */
  S.probes=[];S.probeSeq=1;S.selProbe=null;
  S.density=RHO_WATER;S.densityTgt=RHO_WATER;
  S.gasMode=false;S.fanLevel=0;S.fans=[];S.windOn=false;S.windT=0;S.windPitch=0;
  S.derive=false;S.deriveT=0;S.deriveStep=0;
  S.velColor=true;S.partsOn=true;S.preset='';
  if(SFX.flowNoise)SFX.flowNoise(false);
  if(SFX.windNoise)SFX.windNoise(false);
  if(SFX.deepJet)SFX.deepJet(false);
  placeFixed();
  rebuild();
  syncAllUi();
}
function placeFixed(){
  /* 持续水源（固定件·col0·R1a-T1 替换高位水箱：金属支架+无限水）+ 出厂水龙头（对接水源出口·阀关=拼管时管内为空） */
  var tankP={uid:S.uidSeq++,type:'water_source',col:0,row:L.tr,rot:0,mirror:false,bendR:0,fixed:true};
  S.pieces.push(tankP);
  tankP._o=originOf(tankP);
  var fRow=L.tr+1;
  if(fRow<L.rows){
    S.pieces.push({uid:S.uidSeq++,type:'faucet_valve',col:2,row:fRow,rot:0,mirror:false,bendR:0,open:0,fixed:false});
  }
}

/* ---------- resize（红线17：全量重算） ---------- */
function onResize(){ layout(); S.pieces.forEach(function(p){ p._o=originOf(p); }); rebuild(); }
window.addEventListener('resize',onResize);
document.addEventListener('fullscreenchange',function(){setTimeout(onResize,120);});

/* ---------- 初始化 ---------- */
layout();
resetAll();
/* 拼好管道时管内必须为空（水量=0 硬断言） */
(function(){ var v=0; S.comps.forEach(function(c){v+=c.V;}); if(v!==0) console.error('[C9CORE] 初始水量非零！',v); })();
requestAnimationFrame(frame);

/* ---------- 探针/调试暴露（?probe=1|debug=1 且顶层窗口） ---------- */
if(/[?&](probe|debug)=1/.test(location.search)&&window.self===window.top){
  window.__exp={
    step:stepSim, reset:resetAll, state:S, layout:L, tray:TRAY,
    rebuild:rebuild, toggleValve:toggleValve
  };
  window.__probe={
    /* 布局/夹具坐标（battery 真pointer换算用·屏幕坐标=canvas内坐标+rect由调用侧补） */
    grid:function(){return {cols:L.cols,rows:L.rows,cell:L.cell,x0:L.x0,y0:L.y0,tankRow:L.tr,floorY:L.floorY,trayW:L.trayW};}, /* T1：trayW 追加暴露（㉗断言用） */
    trayItemCenter:function(i){var c=trayItemCenter(i);return {x:c.x,y:c.y,type:c.type};},
    cellCenterXY:function(c,r){return {x:L.x0+(c+0.5)*L.cell,y:L.y0+(r+0.5)*L.cell};},
    faucetHandleXY:function(){var f=S.pieces.filter(function(p){return p.type==='faucet_valve';})[0];
      return f?toWorld(f,{x:0,y:-0.47-(f.open||0)*0.06}):null;},
    portXY:function(uid,idx){var p=byUid(uid);return p&&p._ports[idx]?p._ports[idx]:null;},
    openPorts:function(){var out=[];S.comps.forEach(function(c){c.openPorts.forEach(function(p){out.push({key:p.key,x:p.x,y:p.y,uid:p.uid});});});return out;},
    /* 任务书六量 */
    snapDev:function(){return S.snapDev;},
    volumes:function(){return S.comps.map(function(c){return +c.V.toFixed(5);});},
    particleViolations:function(){return S.pViol;},
    levelDiffs:function(){return levelDiffs().map(function(d){return +d.diff.toFixed(4);});},
    levelInfo:function(){return levelDiffs();},
    overshoots:function(){return S.overMax;},
    resetOver:function(){S.overMax=0;Object.keys(S.springs).forEach(function(k){S.springs[k].over=0;});},
    states:function(){return S.comps.map(function(c){return c.state;});},
    plugArmLevel:function(){var out=[];Object.keys(S.arms).forEach(function(k){out.push(S.arms[k].h);});return out;},
    tankFrac:function(){return S.tank.frac;},
    valveOpen:function(){return S.valveOpen;},
    /* ---- D2 新增暴露（电池⑧-⑫只读采样·坐标现算） ---- */
    probes:function(){return S.probes.map(function(pr){var q=probeXY(pr);
      return {uid:pr.uid,x:+q.x.toFixed(2),y:+q.y.toFixed(2),orient:pr.orient,
        disp:+pr.disp.toFixed(2),target:+pr.target.toFixed(2),sub:pr.sub,
        depthPx:+pr.depthPx.toFixed(3),levelY:pr.levelY===null?null:+pr.levelY.toFixed(3),
        rho:+pr.rho.toFixed(1),areaF:+pr.areaF.toFixed(3)};});},
    probeDockXY:function(){var r=probeDockRect();return {x:r.x+r.w*0.34,y:r.y+r.h*0.46};},
    probeKnobXY:function(uid){var pr=probeByUid(uid);if(!pr)return null;var q=probeXY(pr);
      return {x:q.x-L.cell*0.19,y:q.y-L.cell*0.02};}, /* T6：拨盘新坐标（-0.215→-0.19·嵌机身侧面） */
    density:function(){return S.density;},
    densityTgt:function(){return S.densityTgt;},
    gasMode:function(){return S.gasMode;},
    fanLevel:function(){return S.fanLevel;},
    fanXY:function(){return S.fans.map(function(f){return {x:f.x+f.nx*L.cell*0.52,y:f.y+f.ny*L.cell*0.52,key:f.key};});},
    particleSpeeds:function(){return S.particles.map(function(p){return {v:+(p.v||0).toFixed(3),r:+(p.rLast||0).toFixed(4),gas:!!p.gas};});},
    deriveOn:function(){return S.derive;},
    presetName:function(){return S.preset;},
    windOn:function(){return S.windOn;},
    /* ---- R1a 新增暴露（电池⑬-⑱只读采样·坐标现算禁缓存·既有成员签名零改） ---- */
    cappedConnected:function(){return S.cappedConn;}, /* ⑬已连接端口画端帽计数（构造性恒0） */
    jointMaxStep:function(){return S.jointStepMax;}, /* ⑭/⑱接口两侧半径阶跃（格单位·变径对接后≈0） */
    particlePositions:function(){ /* ⑭跨接口连续性采样：非gas粒子世界坐标+局部管半径 */
      return S.particles.filter(function(p){return !p.gas;}).map(function(p){
        var comp=compById[p.comp]; if(!comp||!comp.route)return null;
        var pos=routePos(comp.route,p.s); if(!pos||!pos.p)return null;
        return {x:+pos.p.x.toFixed(2),y:+pos.p.y.toFixed(2),r:+(pos.p.r||0).toFixed(3),comp:p.comp};
      }).filter(Boolean);
    },
    portRadii:function(uid){var p=byUid(uid);return p?p._ports.map(function(q){return {side:q.side,r:+(q.r/L.cell).toFixed(4)};}):null;}, /* ⑱端口半径（格单位） */
    pieceUidAt:function(col,row){for(var i=0;i<S.pieces.length;i++){var p=S.pieces[i];if(p.col===col&&p.row===row)return p.uid;}return null;},
    deepOn:function(){return S.deep.on;},
    deepState:function(){return {on:S.deep.on,level:+S.deep.sp.h.toFixed(4),holes:S.deep.holes.slice(),refill:S.deep.refill};}, /* ⑮ */
    deepHoleXY:function(i){var dg=deepGeom();return {x:dg.right+L.cell*0.55,y:dg.top+(dg.bottom-dg.top)*DEEP_K[i]};}, /* ⑮真pointer孔钮 */
    deepBtnXY:function(which){var dg=deepGeom();return which==='exit'?dg.btnExit:dg.btnRefill;}, /* ⑮回满/退出钮 */
    deepSampleXY:function(frac){var dg=deepGeom();return {x:(dg.left+dg.right)/2,y:dg.top+(dg.bottom-dg.top)*Math.max(0,Math.min(1,frac))};}, /* ⑮槽内水区取样点（锁②探头拖入测深） */
    /* ---- R1b 新增暴露（电池⑲-㉖只读采样·既有成员签名零改·只追加） ---- */
    dwellPx:function(){return +dwellPx().toFixed(2);}, /* B3 点击/拖动区分阈值（px） */
    panelRect:function(){var el=document.getElementById('panel-right');if(!el)return null;
      var cs=getComputedStyle(el),r=el.getBoundingClientRect();
      return {display:cs.display,left:+r.left.toFixed(1),top:+r.top.toFixed(1),right:+r.right.toFixed(1),bottom:+r.bottom.toFixed(1),
        w:+r.width.toFixed(1),h:+r.height.toFixed(1),cx:+(r.left+r.width/2).toFixed(1),cy:+(r.top+r.height/2).toFixed(1),
        vw:window.innerWidth,vh:window.innerHeight};}, /* ㉒右侧面板几何（fixed 右缘垂直居中·未选中 display:none） */
    bottomBtnRects:function(){var zb=document.getElementById('zone-bottom');if(!zb)return [];
      var out=[];zb.querySelectorAll('button,select,input').forEach(function(el){
        var r=el.getBoundingClientRect();
        out.push({id:el.id||el.tagName,left:+r.left.toFixed(1),top:+r.top.toFixed(1),right:+r.right.toFixed(1),bottom:+r.bottom.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1)});});
      return out;}, /* ㉓底部全局动作/视图开关控件 rect（两两不相交断言用） */
    trayGroups:function(){var out=[];TRAY.forEach(function(it){
        var g=null;for(var i=0;i<out.length;i++)if(out[i].title===it.group)g=out[i];
        if(!g){g={title:it.group,types:[]};out.push(g);}
        g.types.push(it.type);});
      return out;}, /* ㉔托盘三分组小标题+成员登记 */
    trayScrollInfo:function(){var m=trayMetrics();
      return {contentH:+m.contentH.toFixed(1),viewH:+m.viewH.toFixed(1),offset:+S.trayScroll.toFixed(1),max:+m.maxScroll.toFixed(1),
        viewTop:+L.y0.toFixed(1),viewBottom:+(L.y0+m.viewH).toFixed(1)};} /* ㉔side-dock 可滚性（contentH>viewH）+真滚轮偏移采样 */
  };
}
})();
