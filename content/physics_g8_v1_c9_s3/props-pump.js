/* ============================================================================
 * props-pump.js — C9 实验3「活塞抽水机」器件自绘库（R24a·2026-12-21·版本戳 20261221C9R24a）
 * 一件：piston_pump 逼真剖面（洗涤液瓶改圆筒／筷子活塞带手柄／塑料片阀A(活塞阀)／玻璃球阀B(底部进水阀)／出水管／下方水盆／右侧接水杯）
 * S3 v4 追加：支点压杆（leverGeom/leverEnd/fOfLever/thetaOfF/drawLever·纯追加零改既有签名）＋
 *       出水管-主体接口贯通修形（锁⑧：开口同高对齐/已连接侧不画端帽/内壁贯通）＋主体水平居中（3-3·cx=W*0.50）。
 * R4d 追加：8-14 压杆手柄加长（leverDH 系数 0.42→0.55·下限 G.H*0.06→0.085·其余运动学零改）。
 * R21a 追加：25-2 进水管齐平段渲染（suctionColTopY(G,intakeCol) 纯函数单源·intakeCol=1 满管=旧基线缺省·
 *       0=柱顶降至盆面齐平＝连通器终态·drawSuction 水柱顶挂 intakeCol·状态单源在 core）。
 * R22a 追加：26-1 一体成型出水口（drawPump 筒壁侧孔孔口单源＝右壁 portY±outR 缺口+暗腔色·孔深=壁厚；
 *       drawOutlet 管体左端收筒外壁 portX 齐平·零进内腔·原 xL 腔内段+接口贯通带 fillRect 全撤；
 *       孔口外圆角领圈与管体单一路径融合＝注塑一体凸台零接缝零端帽；wet 水柱三段衔接（内腔+壁孔+管腔）连续禁断口·flowPaths.outlet 零改）。
 * R23a 追加：27-1 孔口连通同色（壁孔暗腔近黑渐变整撤→孔口填充=管腔连续色 pipeBodyGrad 同单源·叠涂两遍压描边残影·
 *       湿态管水色由 drawOutlet 接口水 ig 单源一笔承担·深度感仅孔上下缘两道细内阴影 1px 级 alpha≤0.25）/
 *       27-2 接口水单一连续（wet 内腔段+壁孔段饱和蓝独立矩形整撤→单层单渐变 ig 全跨[iCx..肘]：左缘 alpha0 融入筒内水体（筒内水色）→
 *       壁孔段起=管水色 deep→管腔段 stop 逐位=wg 同色（与竖柱/肘部零层差·portX 处零换层缝）·断口=0 连续禁跳）。
 * 纯 canvas 矢量绘制、零状态、零像素缓存（红线17：几何 pumpGeom(W,H) 纯函数、阀态/活塞位置/水量全部由调用侧每次传入）；
 * gallery 一区卡与 exp-pump 页共用同一绘制函数（禁多朝向副本）。
 * 视觉原创（教材图仅意境参考·实验原创红线）；玻璃质感引 cylinder_grad 基线手法、材质谱引 MATS（wood/aluminum/pvc 色系）自绘。
 * 物理锁⑨：阀A/B 只向上开启（掀开角度/顶起位移只朝上画）。
 * ========================================================================== */
(function(){
'use strict';
if(window.PROPS_PUMP)return;

function lerp(a,b,t){return a+(b-a)*t;}
function clamp01(v){return Math.max(0,Math.min(1,v));}
function roundRect(ctx,x,y,w,h,r){
  r=Math.min(r,Math.abs(w)/2,Math.abs(h)/2);
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
}

/* 水色族（设计书块3：水填充=半透明蓝·与深度蓝同族更浅） */
var WATER={
  top:'rgba(150,200,240,0.72)',
  mid:'rgba(96,160,224,0.78)',
  deep:'rgba(58,116,190,0.84)',
  line:'rgba(225,242,255,0.75)'
};

/* R23a 27-1/27-2：管腔渲染单源渐变——管体干色（亮PVC·drawOutlet 管体+领圈）/管水色（横贯肘部 deep→mid→deep·drawOutlet 管水）
 * drawPump 壁孔孔口（干=管体色/湿=管水色带）与 wet 接口水壁孔段起同源引用＝孔口连通同色/接口水单一连续（禁另配色） */
function pipeBodyGrad(ctx,G){
  var pg=ctx.createLinearGradient(0,G.portY-G.outR,0,G.spoutY);
  pg.addColorStop(0,'rgba(226,236,244,0.66)');
  pg.addColorStop(0.5,'rgba(204,218,230,0.52)');
  pg.addColorStop(1,'rgba(186,202,216,0.66)');
  return pg;
}
function pipeWaterGrad(ctx,G){
  var wg=ctx.createLinearGradient(G.elbowX-G.outR,0,G.elbowX+G.outR,0);
  wg.addColorStop(0,WATER.deep); wg.addColorStop(0.5,WATER.mid); wg.addColorStop(1,WATER.deep);
  return wg;
}

/* ---------- 几何纯函数（零状态·每次现算·页面与 gallery 同源） ----------
 * 返回 G：全部锚点/尺寸；调用侧再叠活塞位置 f(0..1) → pistonHeadY(G,f) */
function pumpGeom(W,H){
  var G={W:W,H:H};
  G.deskY=H*0.58;
  G.cx=W*0.50;                               /* 3-3 主体水平居中（原 W*0.40 偏左） */
  G.groundY=H*0.845;                       /* 器材落地线（盆底/杯底） */
  /* 水盆 */
  G.basinW=Math.min(W*0.42,H*0.36);
  G.basinH=H*0.105;
  G.basinBot=G.groundY; G.basinTop=G.basinBot-G.basinH;
  G.liqY=G.basinTop+G.basinH*0.30;         /* 盆内静水面 */
  G.basinWall=Math.max(2,G.basinW*0.022);
  /* 圆筒（洗涤液瓶改） */
  G.cylW=Math.max(26,H*0.115);
  G.wall=Math.max(2.4,G.cylW*0.085);
  G.cylTop=H*0.145;
  G.cylBot=G.basinTop-H*0.02;              /* 筒底高于盆沿·吸水管下插入水 */
  G.cylH=G.cylBot-G.cylTop;
  G.innerW=G.cylW-2*G.wall;
  G.neckH=G.cylW*0.30;                     /* 瓶颈/肩段高 */
  G.innerTop=G.cylTop+G.neckH;             /* 顶板（杆密封处）下缘 */
  G.portY=G.innerTop+G.cylH*0.16;          /* 出水口侧孔中心 y（R3d 6-2：0.05→0.16 明显下移·仍在上腔 innerTop..strokeTop 内） */
  G.seatY=G.cylBot-G.wall*1.7;             /* 阀B 阀座 y */
  G.headH=G.cylW*0.26;                     /* 活塞盘厚 */
  G.rB=G.cylW*0.155;                       /* 玻璃球半径 */
  G.strokeBot=G.seatY-G.headH-G.wall*0.8;  /* 活塞顶面最低位 */
  G.strokeTop=G.portY+G.headH*1.5;         /* 活塞顶面最高位（上腔容积=innerTop..strokeTop） */
  G.rodLen=(G.strokeTop-G.cylTop)+H*0.072; /* 筷子杆长（f=1 时手柄露出筒顶 H*0.072） */
  /* 出水管（右侧：侧孔→水平→圆肘→竖直下水口→接水杯；肘位=盆右沿之外·杯不压盆） */
  G.portX=G.cx+G.cylW/2;
  G.outR=G.cylW*0.115;                     /* 出水管半径 */
  /* 接水杯（先算杯宽再定肘位·保证杯在盆沿右侧空位） */
  G.jarW=Math.min(H*0.085,W*0.085);
  G.jarH=H*0.088;
  G.elbowX=Math.min(G.cx+G.basinW*0.5+Math.min(W*0.07,H*0.095),W-G.jarW*0.78);
  G.jarCX=G.elbowX;
  G.jarBot=G.groundY; G.jarTop=G.jarBot-G.jarH;
  G.spoutY=G.deskY+H*0.072;                /* 下水口 y */
  /* 木支架（两立柱+两横箍臂·盆外两侧） */
  G.postX=G.basinW*0.44;
  G.postW=Math.max(4,H*0.014);
  G.clampY1=G.cylTop+G.cylH*0.30;
  G.clampY2=G.cylTop+G.cylH*0.68;
  /* ---- 支点压杆（v4 3-2·纯追加）：支点高木架立于盆左侧，短臂右接活塞杆顶、长臂端手柄球 ----
   * 运动学（同井边手动压水泵跷跷板·反相）：压下手柄(θ>0)→杆顶上移→f 增；
   * f=(1+sinθ/sinθmax)/2，臂比=半行程/短臂长，±θmax 满摆覆盖全行程。 */
  var rt0=G.strokeBot-G.rodLen, rt1=G.strokeTop-G.rodLen;   /* f=0 / f=1 杆顶 y */
  G.rtMid=(rt0+rt1)/2; G.rtHalf=(rt0-rt1)/2;
  G.leverThMax=32*Math.PI/180;                              /* 角度限幅 ±32°（25~35°档内自定） */
  G.leverDR=G.rtHalf/Math.sin(G.leverThMax);                /* 短臂（杆端侧） */
  G.leverPX=Math.max(G.cx-G.leverDR,W*0.05);                /* 支点 x */
  G.leverPY=G.rtMid;                                        /* 支点 y（θ=0 → f=0.5） */
  G.leverDH=Math.min(G.leverDR*0.55,Math.max(G.H*0.085,G.leverPX-W*0.042)); /* 长臂（手柄侧·R4d 8-14 加长：0.42→0.55/下限0.06→0.085·运动学零改） */
  G.leverBallR=Math.max(7,G.H*0.018);                       /* 手柄球半径 */
  G.leverBeamW=Math.max(6,G.H*0.020);                       /* 杆身梁宽 */
  return G;
}
function pistonHeadY(G,f){ return lerp(G.strokeBot,G.strokeTop,clamp01(f)); } /* 活塞顶面 y */
function rodTopY(G,f){ return pistonHeadY(G,f)-G.rodLen; }
/* R21a 25-2：进水管水柱顶面世界 y（intakeCol=1→管顶=阀B座侧旧基线满管·0→盆面 liqY 齐平＝连通器终态·缺省1 向后兼容 gallery 静卡） */
function suctionColTopY(G,intakeCol){
  var col=(intakeCol===undefined||intakeCol===null)?1:clamp01(intakeCol);
  return lerp(G.cylBot,G.liqY,1-col);
}

/* ---------- 水流路径（零状态·每帧由调用侧传入水位重算） ----------
 * st:{lowFill,upFill,f} → 四条折线路径（intake 盆→下腔 / transfer 下腔→上腔 / outlet 上腔→杯 / backflow 下腔→盆·故障回水）
 * 粒子沿路径参数化流动＝天然被管壁约束（物理锁⑧手法同族） */
function flowPaths(G,st){
  var headY=pistonHeadY(G,st.f||0), headBot=headY+G.headH;
  var lowTop=lerp(G.seatY,headBot,clamp01(st.lowFill||0));   /* 下腔水面 */
  var upTop=lerp(pistonHeadY(G,st.f||0)-0,G.innerTop,1);     /* 上腔顶=顶板 */
  var upLvl=lerp(headY,G.innerTop,clamp01(st.upFill||0));    /* 上腔水面（未满时低于顶板） */
  var cx=G.cx;
  return {
    intake:[[cx-basinInnerW(G)*0.18,G.liqY+G.basinH*0.18],[cx,G.liqY+4],[cx,G.cylBot-2],[cx,G.seatY-2],[cx,lowTop+2]],
    transfer:[[cx-G.innerW*0.22,Math.min(lowTop-2,G.seatY-4)],[cx-G.innerW*0.22,headY+G.headH*0.5],[cx+G.innerW*0.16,headY-G.headH*0.4],[cx+G.innerW*0.16,upLvl+2]],
    outlet:[[cx+G.innerW*0.10,G.portY+4],[G.portX,G.portY],[G.elbowX-G.outR,G.portY],[G.elbowX,G.portY+G.outR],[G.elbowX,G.spoutY],[G.elbowX,G.jarTop+G.jarH*0.25]],
    backflow:[[cx+G.innerW*0.1,Math.min(lowTop,G.seatY-2)],[cx,G.seatY+2],[cx,G.cylBot+2],[cx,G.liqY+6]]
  };
}
function basinInnerW(G){ return G.basinW-2*G.basinWall; }
function pathLen(pts){
  var L=0;
  for(var i=1;i<pts.length;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
  return L;
}
function samplePath(pts,t){
  t=clamp01(t);
  var total=pathLen(pts), d=t*total;
  for(var i=1;i<pts.length;i++){
    var seg=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
    if(d<=seg||i===pts.length-1){
      var u=seg<1e-6?0:Math.min(1,d/seg);
      return {x:lerp(pts[i-1][0],pts[i][0],u),y:lerp(pts[i-1][1],pts[i][1],u),
        ang:Math.atan2(pts[i][1]-pts[i-1][1],pts[i][0]-pts[i-1][0])};
    }
    d-=seg;
  }
  return {x:pts[pts.length-1][0],y:pts[pts.length-1][1],ang:0};
}
/* 路径走廊半径（粒子越界断言用：粒子横向偏移恒 < corridor → 违例=0） */
function corridorR(G,id){
  if(id==='intake'||id==='backflow')return G.outR*1.05;
  if(id==='transfer')return G.innerW*0.30;
  return G.outR*0.92;
}

/* ---------- 部件矩形（标注层/命中共用·逐件：圆筒/活塞/阀A/阀B/出水管） ---------- */
function partRects(G,f){
  var headY=pistonHeadY(G,f), headBot=headY+G.headH, rt=rodTopY(G,f);
  return [
    {id:'cylinder',name:'圆筒（洗涤液瓶改）',x0:G.cx-G.cylW/2-G.wall*0.4,y0:G.cylTop-G.neckH*0.35,x1:G.cx+G.cylW/2+G.wall*0.4,y1:G.cylBot},
    {id:'piston',name:'活塞（筷子杆+密封盘）',x0:G.cx-G.innerW*0.34,y0:rt-G.H*0.030,x1:G.cx+G.innerW*0.34,y1:headBot},
    {id:'valveA',name:'阀A（塑料片·活塞阀）',x0:G.cx-G.innerW*0.52,y0:headY-G.headH*0.55,x1:G.cx+G.innerW*0.52,y1:headBot+G.headH*0.35},
    {id:'valveB',name:'阀B（玻璃球·进水阀）',x0:G.cx-G.rB*2.3,y0:G.seatY-G.rB*2.6,x1:G.cx+G.rB*2.3,y1:G.seatY+G.rB*1.4},
    {id:'outlet',name:'出水管',x0:G.portX-G.wall,y0:G.portY-G.outR*1.5,x1:G.elbowX+G.outR*1.5,y1:G.spoutY+G.outR}
  ];
}

/* ==========================================================================
 * drawPump(ctx,G,opt) — 全件绘制（书页插画级：多层渐变+高光+厚度边+材质区分）
 * opt:{f 活塞位置0..1 · valveA 0..1(掀开度·只向上) · valveB 0..1(球顶起·只向上) ·
 *      lowFill 0..1 下腔充水 · upFill 0..1 上腔水位 · jarFill 0..1 接水杯水位 ·
 *      outFlow 0..1 出水强度(股流+粒子由页面画) · portOpen 上腔水面是否已到出水口(R3d·缺省true) · leakOn/bidirOn 故障视觉提示 ·
 *      pipeV 0..1 出水管竖段存水柱剩余分数(R19b 23-4③·缺省1=静置满存水=旧基线·core 闲置排空链单源) ·
 *      horizV 0..1 出水管横段存水分数(R20a 24-1·缺省1=满存·非 wet 期横管水左缘=elbowX−horizV×(elbowX−(portX−wall)) 朝弯头退·R22a 26-1 左端锚=筒内壁) ·
 *      pipeFlow 0..1 闲置排空管口视觉细流强度(R19b·纯视觉·与 outFlow 股流无关) ·
 *      intakeCol 0..1 进水管存水柱分数(R21a 25-2·缺省1=满管旧基线·core 闲置齐平段单源·柱顶=suctionColTopY) ·
 *      label:{on,idx,hot} 标注层 · t 时间(波纹/股流动画) · alpha}
 * ========================================================================== */
function drawPump(ctx,G,opt){
  opt=opt||{};
  var f=clamp01(opt.f||0);
  var vA=clamp01(opt.valveA||0), vB=clamp01(opt.valveB||0);
  var lowFill=clamp01(opt.lowFill||0), upFill=clamp01(opt.upFill||0);
  var jarFill=clamp01(opt.jarFill||0), outFlow=clamp01(opt.outFlow||0);
  var t=opt.t||0;
  var headY=pistonHeadY(G,f), headBot=headY+G.headH;
  var cx=G.cx, iW=G.innerW, iL=cx-iW/2, iR=cx+iW/2;
  var lowTop=lerp(G.seatY,headBot,lowFill);
  var upLvl=lerp(headY,G.innerTop,upFill);
  ctx.save();
  if(opt.alpha!==undefined)ctx.globalAlpha=opt.alpha;

  /* ---- 落地软影 ---- */
  ctx.save(); ctx.globalAlpha*=0.16; ctx.fillStyle='#3a4654';
  ctx.beginPath(); ctx.ellipse(cx,G.basinBot+G.basinH*0.06,G.basinW*0.55,G.basinH*0.10,0,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(G.jarCX,G.jarBot+G.jarH*0.05,G.jarW*0.62,G.jarH*0.07,0,0,Math.PI*2); ctx.fill();
  ctx.restore();

  /* ---- 木支架（后层：两立柱+横箍臂·wood 色系引 MATS.wood） ---- */
  drawStand(ctx,G);

  /* ---- 水盆（玻璃盆·cylinder_grad 手法：透明+左高光条+厚度边） ---- */
  drawWaterBasin(ctx,G,opt,t);

  /* ---- 吸水管（筒底→盆水·PVC 半透+管内水柱·R21a 25-2 柱顶挂 intakeCol） ---- */
  drawSuction(ctx,G,t,opt.intakeCol);

  /* ---- 圆筒后壁（瓶体半透塑料·肩颈过渡） ---- */
  var bodyPath=bottlePath(ctx,G);
  ctx.save();
  var bg=ctx.createLinearGradient(cx-G.cylW/2,0,cx+G.cylW/2,0);
  bg.addColorStop(0,'rgba(176,196,214,0.50)');
  bg.addColorStop(0.16,'rgba(233,242,249,0.30)');
  bg.addColorStop(0.5,'rgba(216,230,240,0.16)');
  bg.addColorStop(0.86,'rgba(233,242,249,0.26)');
  bg.addColorStop(1,'rgba(160,182,202,0.54)');
  bodyPath(); ctx.fillStyle=bg; ctx.fill();
  ctx.restore();

  /* ---- 筒内（剖面可见区：clip 到内腔） ---- */
  ctx.save();
  roundRect(ctx,iL,G.innerTop-G.neckH*0.30,iW,G.cylBot-G.innerTop+G.neckH*0.30-G.wall*0.6,iW*0.10);
  ctx.clip();
  /* 内腔底光 */
  ctx.fillStyle='rgba(245,249,252,0.35)';
  ctx.fillRect(iL,G.innerTop,iW,G.cylBot-G.innerTop);

  /* 下腔水（渐变+弯月面高光波纹） */
  if(lowFill>0.005){
    var lg=ctx.createLinearGradient(0,lowTop,0,G.cylBot);
    lg.addColorStop(0,WATER.top); lg.addColorStop(0.4,WATER.mid); lg.addColorStop(1,WATER.deep);
    ctx.fillStyle=lg;
    ctx.beginPath();
    ctx.moveTo(iL,G.cylBot);
    ctx.lineTo(iL,lowTop);
    var amp=Math.max(0.8,G.cylW*0.012);
    for(var px=iL;px<=iR;px+=Math.max(2,G.cylW*0.05))
      ctx.lineTo(px,lowTop+Math.sin(px/(G.cylW*0.30)*2.1+t*2.2)*amp*(0.5+0.5*lowFill));
    ctx.lineTo(iR,lowTop); ctx.lineTo(iR,G.cylBot); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    for(var px2=iL;px2<=iR;px2+=Math.max(2,G.cylW*0.05)){
      var yy=lowTop+Math.sin(px2/(G.cylW*0.30)*2.1+t*2.2)*amp*(0.5+0.5*lowFill);
      if(px2===iL)ctx.moveTo(px2,yy);else ctx.lineTo(px2,yy);
    }
    ctx.strokeStyle=WATER.line; ctx.lineWidth=Math.max(1,G.cylW*0.022); ctx.stroke();
  }
  /* 上腔水 */
  if(upFill>0.005){
    var ug=ctx.createLinearGradient(0,upLvl,0,headY);
    ug.addColorStop(0,WATER.top); ug.addColorStop(1,WATER.mid);
    ctx.fillStyle=ug;
    ctx.fillRect(iL,upLvl,iW,Math.max(0.5,headY-upLvl));
    ctx.beginPath(); ctx.moveTo(iL,upLvl); ctx.lineTo(iR,upLvl);
    ctx.strokeStyle=WATER.line; ctx.lineWidth=Math.max(1,G.cylW*0.02); ctx.stroke();
  }

  /* 阀B 玻璃球（座圈+球体·顶起位移只向上·透明高光） */
  drawValveB(ctx,G,vB,t);

  /* 活塞（密封盘+阀A塑料片+密封圈槽） */
  drawPistonHead(ctx,G,f,headY,vA,t,opt);

  ctx.restore(); /* 内腔 clip 结束 */

  /* ---- 圆筒前壁（半透塑料罩·让剖面内容透出：高光条+瓶身环纹+描边） ---- */
  ctx.save();
  bodyPath();
  ctx.clip();
  ctx.fillStyle='rgba(255,255,255,0.30)';
  ctx.fillRect(cx-G.cylW*0.34,G.cylTop,G.cylW*0.10,G.cylH);          /* 左高光条 */
  ctx.fillStyle='rgba(255,255,255,0.13)';
  ctx.fillRect(cx+G.cylW*0.30,G.cylTop+G.cylH*0.06,G.cylW*0.05,G.cylH*0.86);
  /* 瓶身环形加强筋（洗涤液瓶意境·三道横纹） */
  ctx.strokeStyle='rgba(150,172,192,0.30)'; ctx.lineWidth=Math.max(1,G.cylW*0.018);
  [0.42,0.56,0.70].forEach(function(k){
    ctx.beginPath(); ctx.moveTo(cx-G.cylW/2,G.cylTop+G.cylH*k); ctx.lineTo(cx+G.cylW/2,G.cylTop+G.cylH*k); ctx.stroke();
  });
  ctx.restore();
  bodyPath();
  ctx.strokeStyle='rgba(138,160,182,0.85)'; ctx.lineWidth=Math.max(1.2,G.cylW*0.022); ctx.stroke();
  /* R22a 26-1→R23a 27-1：筒壁侧孔孔口（右壁 portY±outR 缺口＝描边/填充断开·孔深=壁厚 G.wall·
   * 覆盖外壁描边半宽＝描边像素断·drawOutlet 壁孔水段/领圈/管体接此孔口·壁孔单源在此）——
   * 孔口连通同色：填充=管腔连续色（pipeBodyGrad 与 drawOutlet 管体干色同单源·同渐变叠涂两遍＝综合不透明度≈0.88·
   * 压住其下被断开的外壁描边残影＝「描边像素断」语义保留）；近黑暗腔渐变整撤（黑塞子感消除）；
   * 湿态管水色带由 drawOutlet 接口水 ig 单源一笔承担（27-2·同 pipeWaterGrad 色=deep·此处不叠涂＝防双层过饱和色差）；
   * 深度感仅留孔上下缘两道细内阴影（1px 级·alpha≤0.25） */
  var holeLw=Math.max(1.2,G.cylW*0.022);
  var holeW=G.wall+holeLw*0.6+0.5, holeX0=G.portX-G.wall, sh=Math.max(1,G.outR*0.09);
  ctx.fillStyle=pipeBodyGrad(ctx,G);
  ctx.fillRect(holeX0,G.portY-G.outR,holeW,G.outR*2);
  ctx.fillRect(holeX0,G.portY-G.outR,holeW,G.outR*2);
  ctx.fillStyle='rgba(70,58,48,0.22)';
  ctx.fillRect(holeX0,G.portY-G.outR,holeW,sh);
  ctx.fillStyle='rgba(70,58,48,0.16)';
  ctx.fillRect(holeX0,G.portY+G.outR-sh,holeW,sh);
  /* 瓶口翻边+杆密封盖 */
  ctx.fillStyle='rgba(206,220,232,0.92)';
  roundRect(ctx,cx-G.cylW*0.30,G.cylTop-G.neckH*0.34,G.cylW*0.60,G.neckH*0.40,G.cylW*0.06); ctx.fill();
  ctx.strokeStyle='rgba(138,160,182,0.85)'; ctx.lineWidth=Math.max(1,G.cylW*0.016); ctx.stroke();
  /* 金属卡箍×2（aluminum 色系引 MATS·带螺栓） */
  drawClamp(ctx,G,G.clampY1); drawClamp(ctx,G,G.clampY2);

  /* ---- 筷子活塞杆+手柄（筒外段·木纹） ---- */
  drawRod(ctx,G,f,t);

  /* ---- 出水管（透明软管+肘弯+下水口·管内存水随 outFlow×portOpen·R3d 6-3 到口才充管） ---- */
  drawOutlet(ctx,G,outFlow,t,opt.portOpen,opt.pipeV,opt.horizV);

  /* ---- 接水杯（玻璃杯+水位 jarFill） ---- */
  drawJar(ctx,G,jarFill,t);
  /* 出水股流（spout→杯·outFlow>0 时连续水柱+入水溅花） */
  if(outFlow>0.02)drawStream(ctx,G,outFlow,t);
  /* R19b 23-4③：闲置排空管口视觉细流（纯视觉·不入 outVol/jar/读数） */
  if(opt.pipeFlow>0.02)drawDrainStream(ctx,G,clamp01(opt.pipeFlow),t);

  /* ---- 故障视觉提示（漏气=活塞盘缝隙红色虚线微光 / 双向阀=阀B座圈红色虚线） ---- */
  if(opt.leakOn){
    ctx.save(); ctx.setLineDash([3,3]);
    ctx.strokeStyle='rgba(220,38,38,'+(0.5+0.3*Math.sin(t*5)).toFixed(2)+')';
    ctx.lineWidth=Math.max(1,G.cylW*0.02);
    ctx.beginPath(); ctx.moveTo(iL+1,headY+G.headH*0.5); ctx.lineTo(iL+G.wall*0.9,headY+G.headH*0.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(iR-1,headY+G.headH*0.5); ctx.lineTo(iR-G.wall*0.9,headY+G.headH*0.5); ctx.stroke();
    ctx.restore();
  }
  if(opt.bidirOn){
    ctx.save(); ctx.setLineDash([3,3]);
    ctx.strokeStyle='rgba(220,38,38,'+(0.5+0.3*Math.sin(t*5)).toFixed(2)+')';
    ctx.lineWidth=Math.max(1,G.cylW*0.02);
    ctx.beginPath(); ctx.arc(cx,G.seatY+G.rB*0.9,G.rB*1.5,0.15*Math.PI,0.85*Math.PI); ctx.stroke();
    ctx.restore();
  }

  /* ---- 部件标注层（逐件高亮+中文名牌·轮播 idx / hover hot） ---- */
  if(opt.label&&opt.label.on)drawLabels(ctx,G,f,opt.label,t);

  ctx.restore();
  return {headY:headY,lowTop:lowTop,upLvl:upLvl};
}

/* 瓶体轮廓（肩颈过渡·单路径复用 fill/clip/stroke） */
function bottlePath(ctx,G){
  var cx=G.cx, hw=G.cylW/2, nW=G.cylW*0.30;
  var y0=G.cylTop-G.neckH*0.34, yN=G.cylTop+G.neckH*0.55, yB=G.cylBot;
  return function(){
    ctx.beginPath();
    ctx.moveTo(cx-nW,y0);
    ctx.lineTo(cx-nW,yN-G.neckH*0.30);
    ctx.quadraticCurveTo(cx-nW,yN,cx-hw,yN+G.neckH*0.42);   /* 左肩 */
    ctx.lineTo(cx-hw,yB-G.wall*1.2);
    ctx.quadraticCurveTo(cx-hw,yB,cx-hw+G.wall*1.2,yB);      /* 左底圆角 */
    ctx.lineTo(cx+hw-G.wall*1.2,yB);
    ctx.quadraticCurveTo(cx+hw,yB,cx+hw,yB-G.wall*1.2);      /* 右底圆角 */
    ctx.lineTo(cx+hw,yN+G.neckH*0.42);
    ctx.quadraticCurveTo(cx+nW,yN,cx+nW,yN-G.neckH*0.30);    /* 右肩 */
    ctx.lineTo(cx+nW,y0);
    ctx.closePath();
  };
}

/* 木支架：两立柱（盆外）+两横箍臂抱筒·wood 色系 */
function drawStand(ctx,G){
  var pw=G.postW, groundY=G.basinBot+G.basinH*0.10;
  [-1,1].forEach(function(s){
    var x=G.cx+s*G.postX;
    var pg=ctx.createLinearGradient(x-pw/2,0,x+pw/2,0);
    pg.addColorStop(0,'#a87f49'); pg.addColorStop(0.4,'#d9b379'); pg.addColorStop(1,'#8a6739');
    ctx.fillStyle=pg;
    roundRect(ctx,x-pw/2,G.clampY1-pw*0.6,pw,groundY-(G.clampY1-pw*0.6),pw*0.25); ctx.fill();
    ctx.strokeStyle='rgba(120,88,48,0.75)'; ctx.lineWidth=Math.max(1,pw*0.12); ctx.stroke();
    /* 木纹 */
    ctx.strokeStyle='rgba(140,100,55,0.35)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(x-pw*0.15,G.clampY1); ctx.lineTo(x-pw*0.15,groundY-pw); ctx.stroke();
    /* 横箍臂（立柱→筒身卡箍） */
    [G.clampY1,G.clampY2].forEach(function(y){
      var x0=s<0?x+pw/2:x-pw/2, x1=G.cx+s*(G.cylW/2+G.wall*0.4);
      ctx.fillStyle='#c89b5f';
      roundRect(ctx,Math.min(x0,x1),y-pw*0.28,Math.abs(x1-x0),pw*0.56,pw*0.18); ctx.fill();
      ctx.strokeStyle='rgba(120,88,48,0.7)'; ctx.lineWidth=Math.max(0.8,pw*0.1); ctx.stroke();
    });
  });
}

/* 金属卡箍（aluminum 色系·带螺栓头） */
function drawClamp(ctx,G,y){
  var hw=G.cylW/2+G.wall*0.5, bh=Math.max(3,G.cylW*0.075);
  var mg=ctx.createLinearGradient(0,y-bh,0,y+bh);
  mg.addColorStop(0,'#e8ebef'); mg.addColorStop(0.5,'#c9ced5'); mg.addColorStop(1,'#8a9099');
  ctx.fillStyle=mg;
  roundRect(ctx,G.cx-hw,y-bh/2,hw*2,bh,bh*0.35); ctx.fill();
  ctx.strokeStyle='rgba(110,118,128,0.8)'; ctx.lineWidth=Math.max(0.8,bh*0.12); ctx.stroke();
  /* 螺栓 */
  ctx.fillStyle='#a7adb6';
  ctx.beginPath(); ctx.arc(G.cx+hw-bh*0.7,y,bh*0.42,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='rgba(80,88,98,0.8)'; ctx.lineWidth=Math.max(0.7,bh*0.1); ctx.stroke();
}

/* 水盆（玻璃盆+水） */
function drawWaterBasin(ctx,G,opt,t){
  var x0=G.cx-G.basinW/2, w=G.basinW, h=G.basinH, wth=G.basinWall;
  var liqY=G.liqY+Math.sin(t*1.1)*h*0.008;
  ctx.save();
  /* 盆体玻璃后壁 */
  var gg=ctx.createLinearGradient(x0,0,x0+w,0);
  gg.addColorStop(0,'rgba(188,206,222,0.52)');
  gg.addColorStop(0.18,'rgba(230,240,248,0.32)');
  gg.addColorStop(0.5,'rgba(212,227,239,0.20)');
  gg.addColorStop(0.85,'rgba(230,240,248,0.32)');
  gg.addColorStop(1,'rgba(172,192,210,0.54)');
  roundRect(ctx,x0,G.basinTop,w,h,w*0.05); ctx.fillStyle=gg; ctx.fill();
  /* 盆内水 */
  var innerBot=G.basinBot-wth*1.3;
  var lg=ctx.createLinearGradient(0,liqY,0,innerBot);
  lg.addColorStop(0,WATER.top); lg.addColorStop(0.5,WATER.mid); lg.addColorStop(1,WATER.deep);
  ctx.save();
  roundRect(ctx,x0+wth,G.basinTop+wth,w-wth*2,h-wth*1.3,w*0.035); ctx.clip();
  ctx.beginPath();
  var amp=Math.max(0.8,h*0.02), wl=w*0.17;
  ctx.moveTo(x0+wth,innerBot+h);
  ctx.lineTo(x0+wth,liqY);
  for(var px=x0+wth;px<=x0+w-wth;px+=Math.max(2,w*0.012))
    ctx.lineTo(px,liqY+Math.sin(px/wl*2.1+t*1.4)*amp*0.6+Math.sin(px/wl*4.6-t)*amp*0.25);
  ctx.lineTo(x0+w-wth,liqY); ctx.lineTo(x0+w-wth,innerBot+h); ctx.closePath();
  ctx.fillStyle=lg; ctx.fill();
  ctx.beginPath();
  for(var px2=x0+wth*1.4;px2<=x0+w-wth*1.4;px2+=Math.max(2,w*0.012)){
    var yy=liqY+Math.sin(px2/wl*2.1+t*1.4)*amp*0.6+Math.sin(px2/wl*4.6-t)*amp*0.25;
    if(px2===x0+wth*1.4)ctx.moveTo(px2,yy);else ctx.lineTo(px2,yy);
  }
  ctx.strokeStyle=WATER.line; ctx.lineWidth=Math.max(1,h*0.03); ctx.stroke();
  ctx.restore();
  /* 盆体前壁描边+高光 */
  roundRect(ctx,x0,G.basinTop,w,h,w*0.05);
  ctx.strokeStyle='rgba(146,168,188,0.78)'; ctx.lineWidth=Math.max(1.2,w*0.006); ctx.stroke();
  ctx.save(); roundRect(ctx,x0,G.basinTop,w,h,w*0.05); ctx.clip();
  ctx.fillStyle='rgba(255,255,255,0.36)';
  ctx.fillRect(x0+w*0.05,G.basinTop+h*0.10,w*0.018,h*0.78);
  ctx.fillStyle='rgba(255,255,255,0.14)';
  ctx.fillRect(x0+w*0.90,G.basinTop+h*0.14,w*0.012,h*0.70);
  ctx.restore();
  /* 盆沿翻边 */
  ctx.fillStyle='rgba(206,220,232,0.9)';
  roundRect(ctx,x0-w*0.012,G.basinTop-h*0.045,w*1.024,h*0.075,h*0.03); ctx.fill();
  ctx.strokeStyle='rgba(146,168,188,0.7)'; ctx.lineWidth=Math.max(0.8,w*0.004); ctx.stroke();
  ctx.restore();
}

/* 吸水管（筒底→盆水·PVC 半透灰白+管内水柱·R21a 25-2：水柱顶=intakeCol 分数（1=满管旧基线·闲置齐平段慢降至盆面） */
function drawSuction(ctx,G,t,intakeCol){
  var r=G.outR*1.05, y0=G.cylBot-2, y1=G.basinBot-G.basinWall*1.6;
  var pg=ctx.createLinearGradient(G.cx-r,0,G.cx+r,0);
  pg.addColorStop(0,'rgba(168,182,196,0.62)');
  pg.addColorStop(0.3,'rgba(238,244,249,0.40)');
  pg.addColorStop(0.7,'rgba(222,232,240,0.30)');
  pg.addColorStop(1,'rgba(156,172,188,0.64)');
  ctx.fillStyle=pg;
  ctx.fillRect(G.cx-r,y0,r*2,y1-y0);
  /* 管内水柱（R21a 25-2：柱顶=intakeCol 分数·1=满管旧基线逐像素不变·闲置齐平段慢降至盆面＝连通器终态） */
  var colTop=suctionColTopY(G,intakeCol), wTop=Math.max(y0+2,colTop);
  var wg=ctx.createLinearGradient(G.cx-r*0.62,0,G.cx+r*0.62,0);
  wg.addColorStop(0,WATER.deep); wg.addColorStop(0.45,WATER.mid); wg.addColorStop(1,WATER.deep);
  ctx.fillStyle=wg;
  ctx.fillRect(G.cx-r*0.62,wTop,r*1.24,Math.max(0,y1-wTop));
  if(wTop>y0+3){ /* 柱顶水面微光线（降位期可见·满管期与旧基线一致不画） */
    ctx.strokeStyle=WATER.line; ctx.lineWidth=Math.max(1,r*0.16);
    ctx.beginPath(); ctx.moveTo(G.cx-r*0.62,wTop); ctx.lineTo(G.cx+r*0.62,wTop); ctx.stroke();
  }
  ctx.strokeStyle='rgba(140,158,176,0.8)'; ctx.lineWidth=Math.max(0.9,r*0.14);
  ctx.strokeRect(G.cx-r,y0,r*2,y1-y0);
  /* 管口倒角 */
  ctx.fillStyle='rgba(206,218,228,0.9)';
  roundRect(ctx,G.cx-r*1.25,y0-r*0.4,r*2.5,r*0.55,r*0.2); ctx.fill();
}

/* 阀B：玻璃球+座圈（顶起位移只向上·透明球高光） */
function drawValveB(ctx,G,vB,t){
  var r=G.rB, seatY=G.seatY+r*0.95, ballY=seatY-r*0.95-vB*r*1.15; /* 开=球被水顶起（向上） */
  /* 座圈（黄铜色环·MATS.copper 色系） */
  ctx.fillStyle='#b0683a';
  roundRect(ctx,G.cx-r*1.5,seatY,r*3,r*0.5,r*0.2); ctx.fill();
  ctx.fillStyle='#c98a5e';
  roundRect(ctx,G.cx-r*1.5,seatY,r*3,r*0.22,r*0.1); ctx.fill();
  /* 球体（径向渐变透明玻璃+镜面高光） */
  var sg=ctx.createRadialGradient(G.cx-r*0.35,ballY-r*0.35,r*0.1,G.cx,ballY,r);
  sg.addColorStop(0,'rgba(255,255,255,0.92)');
  sg.addColorStop(0.28,'rgba(214,234,246,0.60)');
  sg.addColorStop(0.72,'rgba(168,202,226,0.48)');
  sg.addColorStop(1,'rgba(126,164,196,0.66)');
  ctx.beginPath(); ctx.arc(G.cx,ballY,r,0,Math.PI*2);
  ctx.fillStyle=sg; ctx.fill();
  ctx.strokeStyle='rgba(120,156,186,0.8)'; ctx.lineWidth=Math.max(0.9,r*0.10); ctx.stroke();
  /* 高光点+底缘反光 */
  ctx.fillStyle='rgba(255,255,255,0.95)';
  ctx.beginPath(); ctx.ellipse(G.cx-r*0.34,ballY-r*0.38,r*0.20,r*0.13,-0.6,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.45)'; ctx.lineWidth=Math.max(0.8,r*0.09);
  ctx.beginPath(); ctx.arc(G.cx,ballY,r*0.78,0.35*Math.PI,0.85*Math.PI); ctx.stroke();
}

/* 活塞盘+阀A塑料片（掀开只向上） */
function drawPistonHead(ctx,G,f,headY,vA,t,opt){
  var cx=G.cx, iW=G.innerW, hh=G.headH;
  /* 盘体（深灰塑料·倒角+两圈密封环槽） */
  var pg=ctx.createLinearGradient(0,headY,0,headY+hh);
  pg.addColorStop(0,'#8b93a0'); pg.addColorStop(0.5,'#6b7280'); pg.addColorStop(1,'#525864');
  ctx.fillStyle=pg;
  roundRect(ctx,cx-iW/2+0.5,headY,iW-1,hh,hh*0.22); ctx.fill();
  ctx.strokeStyle='rgba(60,66,76,0.85)'; ctx.lineWidth=Math.max(1,hh*0.05); ctx.stroke();
  /* 密封环（两道橡胶圈·漏气故障时缝隙红纹在 drawPump 尾部叠加） */
  ctx.fillStyle='#3f4650';
  roundRect(ctx,cx-iW/2+0.5,headY+hh*0.16,iW-1,hh*0.16,hh*0.07); ctx.fill();
  roundRect(ctx,cx-iW/2+0.5,headY+hh*0.62,iW-1,hh*0.16,hh*0.07); ctx.fill();
  /* 盘面高光 */
  ctx.fillStyle='rgba(255,255,255,0.22)';
  roundRect(ctx,cx-iW*0.42,headY+hh*0.04,iW*0.84,hh*0.10,hh*0.05); ctx.fill();
  /* 阀A 塑料片（半透磨砂·左端铰链、右端掀开角=vA*38°·只向上） */
  var holeW=iW*0.52, hx=cx-holeW/2;                 /* 铰链 x */
  var ang=-vA*38*Math.PI/180;                       /* 负角=右端向上掀 */
  ctx.save();
  ctx.translate(hx,headY+hh*0.06);
  ctx.rotate(ang);
  var fg=ctx.createLinearGradient(0,-hh*0.10,0,hh*0.16);
  fg.addColorStop(0,'rgba(246,248,250,0.94)');
  fg.addColorStop(0.5,'rgba(224,232,240,0.86)');
  fg.addColorStop(1,'rgba(198,210,222,0.90)');
  ctx.fillStyle=fg;
  roundRect(ctx,-holeW*0.06,-hh*0.09,holeW*1.12,hh*0.24,hh*0.09); ctx.fill();
  ctx.strokeStyle='rgba(148,164,180,0.9)'; ctx.lineWidth=Math.max(0.9,hh*0.045); ctx.stroke();
  /* 磨砂颗粒纹（sin 伪随机·确定性） */
  ctx.strokeStyle='rgba(170,184,198,0.4)'; ctx.lineWidth=0.8;
  for(var i=1;i<=3;i++){
    ctx.beginPath();
    ctx.moveTo(holeW*0.10*i/1,-hh*0.02+Math.sin(i*2.3)*hh*0.02);
    ctx.lineTo(holeW*(0.10*i/1+0.18),hh*0.06+Math.sin(i*1.7)*hh*0.02);
    ctx.stroke();
  }
  ctx.restore();
  /* 铰链销 */
  ctx.fillStyle='#9aa2ad';
  ctx.beginPath(); ctx.arc(hx,headY+hh*0.06,hh*0.10,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='rgba(70,76,86,0.8)'; ctx.lineWidth=Math.max(0.8,hh*0.035); ctx.stroke();
}

/* 筷子杆+手柄（木纹·筒外段） */
function drawRod(ctx,G,f,t){
  var cx=G.cx, rt=rodTopY(G,f), headY=pistonHeadY(G,f);
  var rw=Math.max(3,G.cylW*0.052);
  var y0=G.cylTop-G.neckH*0.30, y1=headY+G.headH*0.5;   /* 可见段：筒顶以上 + 剖面内到盘心 */
  /* 筒外段 */
  var kg=ctx.createLinearGradient(cx-rw,0,cx+rw,0);
  kg.addColorStop(0,'#a87f49'); kg.addColorStop(0.35,'#e2c08a'); kg.addColorStop(0.55,'#d9b379'); kg.addColorStop(1,'#8a6739');
  ctx.fillStyle=kg;
  roundRect(ctx,cx-rw,rt-G.H*0.020,rw*2,(y0)-(rt-G.H*0.020),rw*0.4); ctx.fill();
  ctx.strokeStyle='rgba(122,90,50,0.8)'; ctx.lineWidth=Math.max(0.8,rw*0.14); ctx.stroke();
  /* 木纹线 */
  ctx.strokeStyle='rgba(140,100,55,0.4)'; ctx.lineWidth=Math.max(0.6,rw*0.08);
  ctx.beginPath(); ctx.moveTo(cx-rw*0.4,rt); ctx.lineTo(cx-rw*0.4,y0-2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx+rw*0.3,rt+4); ctx.lineTo(cx+rw*0.3,y0-4); ctx.stroke();
  /* 手柄（竹节鼓形握把·盘于杆顶） */
  var hy=rt-G.H*0.020, hw2=rw*2.6, hh2=Math.max(6,G.H*0.021);
  var hg=ctx.createLinearGradient(0,hy-hh2,0,hy+hh2*0.4);
  hg.addColorStop(0,'#e2c08a'); hg.addColorStop(0.6,'#c89b5f'); hg.addColorStop(1,'#96703e');
  ctx.fillStyle=hg;
  roundRect(ctx,cx-hw2/2,hy-hh2*0.9,hw2,hh2,hh2*0.45); ctx.fill();
  ctx.strokeStyle='rgba(122,90,50,0.85)'; ctx.lineWidth=Math.max(1,hh2*0.09); ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,0.28)';
  roundRect(ctx,cx-hw2*0.36,hy-hh2*0.74,hw2*0.72,hh2*0.22,hh2*0.11); ctx.fill();
}

/* ---------- 支点压杆（v4 3-2·纯追加：运动学纯函数+书本插画级绘制） ---------- */
/* θ>0=手柄下压 → f 增（反相·跷跷板）；f=(1+sinθ/sinθmax)/2 */
function fOfLever(G,th){
  return clamp01(0.5*(1+Math.sin(th)/Math.sin(G.leverThMax)));
}
function thetaOfF(G,f){
  var s=Math.max(-1,Math.min(1,clamp01(f)*2-1))*Math.sin(G.leverThMax);
  return Math.asin(s);
}
/* 杆身端点（零状态纯函数）：handle=手柄球心 / rod=杆端销接点（恒在 cx 竖直线·与 rodTopY(f) 同高） */
function leverEnd(G,th){
  var c=Math.cos(th), s=Math.sin(th);
  return {px:G.leverPX,py:G.leverPY,
    handle:{x:G.leverPX-G.leverDH*c,y:G.leverPY+G.leverDH*s},
    rod:{x:G.cx,y:G.rtMid-G.rtHalf*(s/Math.sin(G.leverThMax))}};
}
/* drawLever(ctx,G,opt) opt:{f 活塞分数 · th 驱动角(拖动中=指针角·否则由 f 导出) · t · alpha}
 * 层序：高木架立柱(落地) → 斜撑 → 杆身(手柄→支点直线＋支点→杆顶弯臂·锻造曲臂意境) → 支点轴座 → 手柄球 → 杆端销。
 * 调用侧在 drawPump 之前画：杆身中段从木支架左立柱之后穿过（深度关系自然）。 */
function drawLever(ctx,G,opt){
  opt=opt||{};
  var f=clamp01(opt.f||0);
  var th=(opt.th!==undefined&&opt.th!==null)?opt.th:thetaOfF(G,f);
  var E=leverEnd(G,th);
  var rt=rodTopY(G,f);                      /* 杆端销真实落点（弹簧跟随期与名义点微差=弯臂柔性吸收） */
  var bw=G.leverBeamW, br=G.leverBallR;
  var groundY=G.basinBot+G.basinH*0.10;
  ctx.save();
  if(opt.alpha!==undefined)ctx.globalAlpha=opt.alpha;
  /* 落地软影 */
  ctx.save(); ctx.globalAlpha*=0.16; ctx.fillStyle='#3a4654';
  ctx.beginPath(); ctx.ellipse(G.leverPX,groundY+G.basinH*0.05,G.postW*2.6,G.basinH*0.07,0,0,Math.PI*2); ctx.fill();
  ctx.restore();
  /* 支点高木架立柱（wood 色系同 drawStand） */
  var pw=G.postW*1.15, px=G.leverPX, py=G.leverPY;
  var pg=ctx.createLinearGradient(px-pw/2,0,px+pw/2,0);
  pg.addColorStop(0,'#a87f49'); pg.addColorStop(0.4,'#d9b379'); pg.addColorStop(1,'#8a6739');
  ctx.fillStyle=pg;
  roundRect(ctx,px-pw/2,py-pw*0.4,pw,groundY-(py-pw*0.4),pw*0.25); ctx.fill();
  ctx.strokeStyle='rgba(120,88,48,0.75)'; ctx.lineWidth=Math.max(1,pw*0.12); ctx.stroke();
  ctx.strokeStyle='rgba(140,100,55,0.35)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(px-pw*0.15,py+pw); ctx.lineTo(px-pw*0.15,groundY-pw); ctx.stroke();
  /* 斜撑（立柱左下→45°内短撑·禁词表无关纯矢量） */
  ctx.strokeStyle='#b98d55'; ctx.lineWidth=Math.max(3,pw*0.5); ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(px-pw*0.3,py+G.H*0.10); ctx.lineTo(px-G.postW*2.4,groundY-G.basinH*0.12); ctx.stroke();
  ctx.strokeStyle='rgba(120,88,48,0.6)'; ctx.lineWidth=Math.max(0.8,pw*0.1);
  ctx.beginPath(); ctx.moveTo(px-pw*0.3,py+G.H*0.10); ctx.lineTo(px-G.postW*2.4,groundY-G.basinH*0.12); ctx.stroke();
  /* 杆身：暗描边打底→木纹主梁→高光线（手柄→支点→杆顶销 一段直线+一段弯臂） */
  function beamPath(){
    ctx.beginPath();
    ctx.moveTo(E.handle.x,E.handle.y);
    ctx.lineTo(px,py);
    var ctrlX=px+G.leverDR*0.62*Math.cos(th), ctrlY=py-G.leverDR*0.62*Math.sin(th);
    ctx.quadraticCurveTo(ctrlX,ctrlY,G.cx,rt);
  }
  ctx.lineCap='round'; ctx.lineJoin='round';
  beamPath(); ctx.strokeStyle='rgba(96,68,36,0.85)'; ctx.lineWidth=bw+bw*0.22; ctx.stroke();
  var bg=ctx.createLinearGradient(E.handle.x,E.handle.y,G.cx,rt);
  bg.addColorStop(0,'#a87f49'); bg.addColorStop(0.35,'#e2c08a'); bg.addColorStop(0.6,'#d9b379'); bg.addColorStop(1,'#8a6739');
  beamPath(); ctx.strokeStyle=bg; ctx.lineWidth=bw; ctx.stroke();
  beamPath(); ctx.strokeStyle='rgba(255,240,210,0.30)'; ctx.lineWidth=Math.max(1,bw*0.18); ctx.stroke();
  /* 支点轴座（aluminum 双夹板+轴销高光） */
  var ar=Math.max(6,G.H*0.014);
  ctx.fillStyle='#9aa2ad';
  roundRect(ctx,px-ar*1.5,py-ar*0.9,ar*3,ar*1.8,ar*0.4); ctx.fill();
  ctx.strokeStyle='rgba(70,76,86,0.8)'; ctx.lineWidth=Math.max(0.9,ar*0.14); ctx.stroke();
  var ag=ctx.createRadialGradient(px-ar*0.3,py-ar*0.3,ar*0.1,px,py,ar*0.72);
  ag.addColorStop(0,'#f4f6f8'); ag.addColorStop(0.55,'#c9ced5'); ag.addColorStop(1,'#7d848e');
  ctx.beginPath(); ctx.arc(px,py,ar*0.72,0,Math.PI*2); ctx.fillStyle=ag; ctx.fill();
  ctx.strokeStyle='rgba(60,66,76,0.85)'; ctx.lineWidth=Math.max(0.8,ar*0.1); ctx.stroke();
  /* 手柄球（红漆木球·径向渐变+镜面高光·井泵经典红柄） */
  var hg=ctx.createRadialGradient(E.handle.x-br*0.35,E.handle.y-br*0.4,br*0.12,E.handle.x,E.handle.y,br);
  hg.addColorStop(0,'#e8836a'); hg.addColorStop(0.4,'#c2523c'); hg.addColorStop(0.85,'#93362a'); hg.addColorStop(1,'#6e251e');
  ctx.beginPath(); ctx.arc(E.handle.x,E.handle.y,br,0,Math.PI*2); ctx.fillStyle=hg; ctx.fill();
  ctx.strokeStyle='rgba(90,32,24,0.8)'; ctx.lineWidth=Math.max(0.9,br*0.1); ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.ellipse(E.handle.x-br*0.32,E.handle.y-br*0.38,br*0.24,br*0.15,-0.6,0,Math.PI*2); ctx.fill();
  /* 杆端销（铰接活塞杆顶手柄·金属销+高光） */
  var pr=Math.max(4.5,G.H*0.0085);
  var rg2=ctx.createRadialGradient(G.cx-pr*0.3,rt-pr*0.3,pr*0.1,G.cx,rt,pr);
  rg2.addColorStop(0,'#eef1f4'); rg2.addColorStop(0.6,'#b7bec7'); rg2.addColorStop(1,'#787f8a');
  ctx.beginPath(); ctx.arc(G.cx,rt,pr,0,Math.PI*2); ctx.fillStyle=rg2; ctx.fill();
  ctx.strokeStyle='rgba(60,66,76,0.85)'; ctx.lineWidth=Math.max(0.8,pr*0.14); ctx.stroke();
  ctx.restore();
}

/* 出水管（透明软管：侧孔→水平→圆肘→竖直→下水口）
 * R22a 26-1 一体成型出水口：管体左端收筒外壁齐平（G.portX·零进内腔·原 xL=cx+innerW*0.10 腔内段与接口贯通带 fillRect 全撤）；
 * 筒壁侧孔孔口单源在 drawPump 壁孔块（暗腔色·孔深=壁厚·缺口高=2r=管外径＝开口同高）；
 * 孔口外圆角领圈（宽=wall*1.4·高=2r+wall*0.8·圆角=wall*0.35）与管体单一路径融合：一次 fill、
 * 描边走开放路径跳过左端边（＝注塑一体凸台观感·零接缝·锁⑧零端帽）。
 * 锁⑧贯通语义零改：开口同高/零端帽/水连续——wet 水柱三段衔接（内腔段[flowPaths.outlet 起点x..内壁]＋
 * 壁孔段[壁厚]＋管腔段[外壁..肘]·连续禁断口·flowPaths.outlet 零改）——R23a 27-2 接口水单一连续：
 * 单层单渐变 ig 全跨[iCx..肘]（左缘 alpha0 融入筒内水体·内腔段=筒内水色 WATER.mid→壁孔段起=管水色 WATER.deep·
 * 管腔段 stop 逐位=wg 同色与竖柱/肘部零层差·portX 处零换层缝·饱和蓝独立矩形整撤）。
 * R3d 6-3 portOpen 门控／R19b 23-4③ pipeV／R20a 24-1 horizV 状态语义零改
 * （横水左端锚随 26-1 由腔内 xL 改内壁 G.portX−G.wall·drawOutlet/core idleDrain 同式单源）。 */
function drawOutlet(ctx,G,outFlow,t,portOpen,pipeV,horizV){
  var r=G.outR, w=G.wall;
  var xB=G.portX+w*1.4;                       /* 领圈右缘（宽≈wall*1.4） */
  var bh=r+w*0.4;                             /* 领圈半高（全高=2r+wall*0.8） */
  var rc=w*0.35;                              /* 领圈圆角（≈wall*0.5 档内·受凸出量 0.4w 几何约束取 0.35） */
  function fusionPath(closed){
    ctx.beginPath();
    ctx.moveTo(G.portX,G.portY-bh);
    ctx.lineTo(xB-rc,G.portY-bh);
    ctx.arcTo(xB,G.portY-bh,xB,G.portY-bh+rc,rc);
    ctx.lineTo(xB,G.portY-r);                 /* 领圈→管体凹角（注塑融合·单一路径零接缝） */
    ctx.lineTo(G.elbowX-r,G.portY-r);
    ctx.arcTo(G.elbowX+r,G.portY-r,G.elbowX+r,G.portY+r,r);
    ctx.lineTo(G.elbowX+r,G.spoutY);
    ctx.lineTo(G.elbowX-r,G.spoutY);
    ctx.lineTo(G.elbowX-r,G.portY+r);
    ctx.lineTo(xB,G.portY+r);                 /* 管体→领圈凹角（镜像） */
    ctx.lineTo(xB,G.portY+bh-rc);
    ctx.arcTo(xB,G.portY+bh,xB-rc,G.portY+bh,rc);
    ctx.lineTo(G.portX,G.portY+bh);
    if(closed)ctx.closePath();                /* 闭合边＝portX 左端竖直边（贴筒外壁·描边恒不画此边＝零端帽） */
  }
  /* 管体+领圈（半透 PVC·单一轮廓一次填充·R23a 27-1：渐变单源 pipeBodyGrad＝壁孔孔口干态同色） */
  var pg=pipeBodyGrad(ctx,G);
  fusionPath(true); ctx.fillStyle=pg; ctx.fill();
  /* 管内存水（R3d 6-3：portOpen 且出水时满管·水面未到口=管内无水·平时只存肘弯低位一段·R23a 27-1：渐变单源 pipeWaterGrad＝壁孔孔口湿态/接口水壁孔段起同色） */
  var wg=pipeWaterGrad(ctx,G);
  var wet=portOpen!==false&&outFlow>0.02;
  /* R19b 23-4③：竖段存水柱顶 y=静置顶+(1−pipeV)×(管口−静置顶)（pipeV 状态单源在 core·闲置排空下移至管口流尽·pipeV=1 恒等旧基线） */
  var pv=(pipeV===undefined||pipeV===null)?1:clamp01(pipeV);
  /* R20a 24-1：横段存水分数 horizV（缺省1=满存·非 wet 期左缘朝弯头退·26-1：左端锚=内壁 iR＝静置满存含壁孔段） */
  var hv=(horizV===undefined||horizV===null)?1:clamp01(horizV);
  var restTop=G.portY+r*0.6;
  var wTop=wet?G.portY-r*0.8:restTop+(1-pv)*(G.spoutY-restTop);
  var iR=G.portX-w;                           /* 筒内壁（右）＝内腔段右缘/横水左端锚（core idleDrain 同式单源） */
  var iCx=G.cx+G.innerW*0.10;                 /* 内腔段左缘＝flowPaths.outlet 起点同 x（水粒子路径与视觉水柱同源·flowPaths 零改） */
  ctx.save(); fusionPath(true); ctx.clip();
  ctx.fillStyle=wg;
  ctx.fillRect(G.elbowX-r*0.66,wTop,r*1.32,G.spoutY-wTop);          /* 竖段存水柱（pipeV） */
  if(!wet&&hv>0.01){
    var xR=Math.max(G.portX,G.elbowX-hv*(G.elbowX-iR));             /* R20a 24-1：横水左缘朝弯头退（管腔段·壁孔残段在 clip 外下绘） */
    ctx.fillRect(xR,G.portY-r*0.66,G.elbowX-xR,r*1.32);
  }
  ctx.restore();
  if(wet){
    /* R23a 27-2 接口水单一连续（单层单渐变 ig 全跨 iCx→肘＝零换层缝）：左缘 alpha0 融入筒内水体（零硬边）→内腔段=筒内水色
       WATER.mid→壁孔段起（uR＝内壁 iR）=管水色 WATER.deep→管腔段[肘−r..肘] stop 逐位=wg 同色（deep→mid·同渐变同alpha＝
       与竖柱/肘部零层差·portX 处零接缝）；旧饱和蓝独立矩形（wg 全跨实心 deep 补丁块）整撤·断口=0 连续禁跳 */
    var ig=ctx.createLinearGradient(iCx,0,G.elbowX,0);
    var span=Math.max(1e-6,G.elbowX-iCx);
    var uR=clamp01((iR-iCx)/span), uE=clamp01((G.elbowX-r-iCx)/span);
    ig.addColorStop(0,'rgba(150,200,240,0)');
    ig.addColorStop(Math.min(0.35,uR*0.45),WATER.mid);
    ig.addColorStop(uR,WATER.deep);
    ig.addColorStop(uE,WATER.deep);
    ig.addColorStop(1,WATER.mid);
    ctx.fillStyle=ig;
    ctx.fillRect(iCx,G.portY-r*0.66,G.elbowX-iCx,r*1.32);
  } else if(hv>0.01){
    var xR2=G.elbowX-hv*(G.elbowX-iR);
    if(xR2<G.portX){ ctx.fillStyle=wg; ctx.fillRect(xR2,G.portY-r*0.66,G.portX-xR2,r*1.32); } /* 壁孔残段（暗腔上·与管腔段连续） */
  }
  fusionPath(false);
  ctx.strokeStyle='rgba(146,164,180,0.85)'; ctx.lineWidth=Math.max(1,r*0.16); ctx.stroke();
  /* 高光（领圈内起笔→横管·一体件同束高光） */
  ctx.strokeStyle='rgba(255,255,255,0.5)'; ctx.lineWidth=Math.max(0.9,r*0.22);
  ctx.beginPath(); ctx.moveTo(G.portX+w*0.7,G.portY-r*0.55); ctx.lineTo(G.elbowX-r*0.9,G.portY-r*0.55); ctx.stroke();
  /* 下水口翻边 */
  ctx.fillStyle='rgba(206,218,228,0.92)';
  roundRect(ctx,G.elbowX-r*1.3,G.spoutY-r*0.1,r*2.6,r*0.5,r*0.2); ctx.fill();
  ctx.strokeStyle='rgba(146,164,180,0.8)'; ctx.lineWidth=Math.max(0.8,r*0.1); ctx.stroke();
}

/* 出水股流（连续水柱·sin 摆动+入水溅花·outFlow 控粗细透明度） */
function drawStream(ctx,G,outFlow,t){
  var x=G.elbowX, y0=G.spoutY+G.outR*0.3, y1=G.jarTop+G.jarH*(1-0.78*(G.__jarFill||0))-G.jarH*0.06;
  var w=Math.max(1.6,G.outR*0.5*outFlow);
  ctx.save();
  var sg=ctx.createLinearGradient(0,y0,0,y1);
  sg.addColorStop(0,'rgba(120,180,235,'+(0.85*outFlow).toFixed(2)+')');
  sg.addColorStop(1,'rgba(90,155,220,'+(0.6*outFlow).toFixed(2)+')');
  ctx.strokeStyle=sg; ctx.lineWidth=w; ctx.lineCap='round';
  ctx.beginPath();
  for(var y=y0;y<=y1;y+=Math.max(2,(y1-y0)/14)){
    var u=(y-y0)/Math.max(1,(y1-y0));
    var wob=Math.sin(y*0.09+t*9)*G.outR*0.16*u;
    if(y===y0)ctx.moveTo(x+wob*0.3,y);else ctx.lineTo(x+wob,y);
  }
  ctx.stroke();
  /* 入水溅花（三小弧） */
  ctx.strokeStyle='rgba(190,225,250,'+(0.7*outFlow).toFixed(2)+')'; ctx.lineWidth=Math.max(0.8,w*0.4);
  for(var k=-1;k<=1;k++){
    ctx.beginPath();
    ctx.arc(x+k*G.jarW*0.14,y1+2,G.jarW*0.07*(0.6+0.4*Math.sin(t*11+k*2)),Math.PI*1.1,Math.PI*1.9);
    ctx.stroke();
  }
  ctx.restore();
}

/* R19b 23-4③：闲置排空管口视觉细流（spout→杯·比操作股流细且淡·无溅花·纯视觉不入读数） */
function drawDrainStream(ctx,G,pipeFlow,t){
  var x=G.elbowX, y0=G.spoutY+G.outR*0.3, y1=G.jarTop+G.jarH*(1-0.78*(G.__jarFill||0))-G.jarH*0.06;
  var w=Math.max(1,G.outR*0.16*pipeFlow);
  ctx.save();
  ctx.strokeStyle='rgba(110,170,228,'+(0.5*pipeFlow).toFixed(2)+')';
  ctx.lineWidth=w; ctx.lineCap='round';
  ctx.beginPath();
  for(var y=y0;y<=y1;y+=Math.max(2,(y1-y0)/10)){
    var u=(y-y0)/Math.max(1,(y1-y0));
    var wob=Math.sin(y*0.11+t*7)*G.outR*0.08*u;
    if(y===y0)ctx.moveTo(x+wob*0.3,y);else ctx.lineTo(x+wob,y);
  }
  ctx.stroke();
  ctx.restore();
}

/* 接水杯（玻璃杯+水位） */
function drawJar(ctx,G,jarFill,t){
  G.__jarFill=jarFill; /* 同帧临时传递（drawStream 紧随其后·零跨帧状态） */
  var w=G.jarW,h=G.jarH,x0=G.jarCX-w/2,y0=G.jarTop,wth=Math.max(1.6,w*0.05);
  var gg=ctx.createLinearGradient(x0,0,x0+w,0);
  gg.addColorStop(0,'rgba(190,208,224,0.55)');
  gg.addColorStop(0.2,'rgba(234,243,250,0.34)');
  gg.addColorStop(0.6,'rgba(216,230,241,0.22)');
  gg.addColorStop(1,'rgba(176,196,212,0.56)');
  ctx.save();
  roundRect(ctx,x0,y0,w,h,w*0.10); ctx.fillStyle=gg; ctx.fill();
  /* 杯中水 */
  var lvl=y0+h*(1-0.78*jarFill)-wth*0.5;
  if(jarFill>0.01){
    ctx.save(); roundRect(ctx,x0+wth,y0+wth,w-wth*2,h-wth*1.4,w*0.07); ctx.clip();
    var lg=ctx.createLinearGradient(0,lvl,0,y0+h);
    lg.addColorStop(0,WATER.top); lg.addColorStop(1,WATER.deep);
    ctx.fillStyle=lg;
    ctx.beginPath();
    ctx.moveTo(x0+wth,y0+h); ctx.lineTo(x0+wth,lvl);
    for(var px=x0+wth;px<=x0+w-wth;px+=Math.max(2,w*0.06))
      ctx.lineTo(px,lvl+Math.sin(px/(w*0.2)*2.2+t*3)*Math.max(0.6,h*0.012));
    ctx.lineTo(x0+w-wth,lvl); ctx.lineTo(x0+w-wth,y0+h); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  roundRect(ctx,x0,y0,w,h,w*0.10);
  ctx.strokeStyle='rgba(146,168,188,0.8)'; ctx.lineWidth=Math.max(1,w*0.028); ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,0.4)';
  ctx.fillRect(x0+w*0.12,y0+h*0.10,w*0.07,h*0.74);
  /* 杯口翻边 */
  ctx.fillStyle='rgba(210,224,234,0.9)';
  roundRect(ctx,x0-w*0.04,y0-h*0.035,w*1.08,h*0.06,h*0.03); ctx.fill();
  ctx.restore();
}

/* 标注层：全件幽灵虚框+当前件高亮琥珀罩+名牌（轮播 idx / hover hot） */
function drawLabels(ctx,G,f,label,t){
  var parts=partRects(G,f);
  var act=(label.hot!==undefined&&label.hot!==null&&label.hot>=0)?label.hot:label.idx;
  parts.forEach(function(p,i){
    var isAct=(i===act);
    ctx.save();
    if(isAct){
      ctx.fillStyle='rgba(245,158,11,0.18)';
      ctx.fillRect(p.x0,p.y0,p.x1-p.x0,p.y1-p.y0);
      ctx.setLineDash([6,4]); ctx.lineDashOffset=-t*14;
      ctx.strokeStyle='rgba(217,119,6,0.9)'; ctx.lineWidth=Math.max(1.4,G.H*0.003);
      ctx.strokeRect(p.x0,p.y0,p.x1-p.x0,p.y1-p.y0);
      /* 名牌（引线+白底圆角牌·中文件名） */
      var tx=(p.x0+p.x1)/2, ty=(p.y0+p.y1)/2;
      var side=(tx>G.W*0.5)?-1:1;
      var tagX=tx+side*Math.max(G.W*0.10,G.cylW*1.6), tagY=Math.max(G.H*0.06,Math.min(p.y0,G.H*0.80));
      ctx.setLineDash([]);
      ctx.strokeStyle='rgba(146,110,20,0.75)'; ctx.lineWidth=Math.max(1,G.H*0.0022);
      ctx.beginPath(); ctx.moveTo(tx,p.y0+(p.y1-p.y0)*0.3); ctx.lineTo(tagX,tagY); ctx.stroke();
      ctx.font='600 '+Math.max(11,G.H*0.019).toFixed(0)+'px sans-serif';
      var tw=ctx.measureText(p.name).width;
      var padX=G.H*0.012, boxW=tw+padX*2, boxH=Math.max(18,G.H*0.030);
      var bx=side<0?tagX-boxW:tagX;
      ctx.fillStyle='rgba(255,252,245,0.96)';
      roundRect(ctx,bx,tagY-boxH*0.5,boxW,boxH,boxH*0.3); ctx.fill();
      ctx.strokeStyle='rgba(217,119,6,0.85)'; ctx.lineWidth=Math.max(1,G.H*0.002); ctx.stroke();
      ctx.fillStyle='#92400e'; ctx.textAlign='left'; ctx.textBaseline='middle';
      ctx.fillText(p.name,bx+padX,tagY+boxH*0.02);
      /* 序号徽点 */
      ctx.beginPath(); ctx.arc(bx+(side<0?boxW+G.H*0.008:-G.H*0.008),tagY,G.H*0.010,0,Math.PI*2);
      ctx.fillStyle='#d97706'; ctx.fill();
      ctx.fillStyle='#fff'; ctx.font='700 '+Math.max(9,G.H*0.012).toFixed(0)+'px sans-serif';
      ctx.textAlign='center';
      ctx.fillText(String(i+1),bx+(side<0?boxW+G.H*0.008:-G.H*0.008),tagY+G.H*0.0005);
    }else{
      /* 非当前件：幽灵虚框+序号点（轮播可预期） */
      ctx.setLineDash([3,5]);
      ctx.strokeStyle='rgba(120,134,150,0.40)'; ctx.lineWidth=Math.max(1,G.H*0.0018);
      ctx.strokeRect(p.x0,p.y0,p.x1-p.x0,p.y1-p.y0);
      ctx.beginPath(); ctx.arc(p.x0+G.H*0.012,p.y0+G.H*0.012,G.H*0.0085,0,Math.PI*2);
      ctx.fillStyle='rgba(120,134,150,0.55)'; ctx.fill();
      ctx.fillStyle='#fff'; ctx.font='700 '+Math.max(8,G.H*0.011).toFixed(0)+'px sans-serif';
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText(String(i+1),p.x0+G.H*0.012,p.y0+G.H*0.0125);
    }
    ctx.restore();
  });
}

window.PROPS_PUMP={
  pumpGeom:pumpGeom,pistonHeadY:pistonHeadY,rodTopY:rodTopY,suctionColTopY:suctionColTopY,
  drawPump:drawPump,partRects:partRects,drawOutlet:drawOutlet,
  flowPaths:flowPaths,samplePath:samplePath,pathLen:pathLen,corridorR:corridorR,
  roundRect:roundRect,WATER:WATER,
  /* S3 v4 追加（既有成员签名/语义零改）：支点压杆运动学+绘制 */
  leverEnd:leverEnd,fOfLever:fOfLever,thetaOfF:thetaOfF,drawLever:drawLever
};
})();
