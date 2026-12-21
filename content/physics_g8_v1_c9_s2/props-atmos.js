/* ============================================================================
 * props-atmos.js — C9 实验2「大气压两用装置」器件自绘库（R20a·2026-12-21·版本戳 20261221C9R20a·R17a-T2(21-2)：drawTube 毫米刻度增 opt.markUCAt(世界y)→{lineRGB,textRGB} 局部背景对比度注入接口（缺省不传=原色值零变·gallery 零涉·其余器件绘制零改）·R20a 零逻辑改动＝戳行跟版）
 * 两件：mercury_basin 水银槽＝瓶子切两半（R3c 5-1 口径：盆=瓶下半截（直壁→圆底·更大更稳·装水银）/
 *       盖=瓶上半截（肩→磨口沿→瓶口·小）·盖开=倒扣挪放旁边立置（口沿着地）·盖合=翻正扣回拼成完整瓶形+
 *       截口对截口严丝合缝收口·SEAM_FRAC=0.30 切面恰在肩/直壁交界=NECK_H_FRAC+SHOULDER_H_FRAC）
 *       ＋ glass_tube_1m 1m玻璃管（R3c 5-2a/5-2b 口径：托里拆利=封口端真半圆弧玻璃底（封死无口）+
 *       敞口端平口翻边+软木塞；气压计=两端平口敞开·无塞无翻边帽（opt.mode/opt.baroT 连续形变·锁⑭禁瞬跳）·
 *       倾斜/粗细/密度色变）
 * 纯 canvas 矢量绘制、零状态、零像素缓存（红线17：所有几何由调用侧每次传入）；
 * gallery 一区卡与 exp-atmos 页共用同一绘制函数（禁多朝向 sprite 副本：倾斜=画布旋转变换）。
 * 视觉原创（教材图仅意境参考）；玻璃质感引 cylinder_grad 基线手法自绘。
 * ========================================================================== */
(function(){
'use strict';
if(window.PROPS_ATMOS)return;

/* 密度色插值：frac 0=水(1.0) 1=水银(13.6) → {base,dark,light,alpha}
   水透明蓝 ↔ 水银银灰，逐分量线性插值（连续可导·禁色相跳变） */
function lerp(a,b,t){return a+(b-a)*t;}
function rhoColor(frac){
  var f=Math.max(0,Math.min(1,frac));
  return {
    base:'rgba('+Math.round(lerp(105,167,f))+','+Math.round(lerp(170,178,f))+','+Math.round(lerp(225,186,f))+','+(0.55+0.40*f).toFixed(3)+')',
    dark:'rgba('+Math.round(lerp(60,120,f))+','+Math.round(lerp(120,131,f))+','+Math.round(lerp(180,141,f))+','+(0.60+0.38*f).toFixed(3)+')',
    light:'rgba('+Math.round(lerp(190,215,f))+','+Math.round(lerp(225,221,f))+','+Math.round(lerp(250,226,f))+','+(0.55+0.35*f).toFixed(3)+')',
    alpha:0.55+0.40*f
  };
}

/* ---------- mercury_basin 水银槽＝瓶子切两半（R3c 5-1：盆=瓶下半截/盖=瓶上半截） ----------
 * 瓶剖面：广口磨口沿→肩→直壁→圆底；切面在 SEAM_FRAC=0.30 高度处（单点·恰=肩底/直壁交界）：
 * 盆=下半截（直壁→圆底·截口经磨平·更大更稳·装水银·液体恒在盆内）；盖=上半截（肩→磨口沿→瓶口·小）。
 * 盖合(lidT=1)=盖翻正扣回拼成完整瓶形：截口对截口严丝合缝 gap=0＋发丝缝线＋两侧卡扣＋密封环线（收口效果）·
 *   管自瓶口穿入（颈部密封圈封闭气语义）；
 * 盖开(lidT=0)=盖倒扣挪放旁边立置（瓶口磨口沿着地·微倾随意感）；lidT 连续插值姿态含 π→0 翻转（锁⑭禁跳变）。
 * (cx,topY)=完整瓶外框顶边中心；w,h=外框宽/高（px）
 * opt:{lidT 0=盖开 1=盖密封 · liqY 槽内液面世界y · rhoFrac · t 时间(波纹) · alpha}
 * 返回 {innerBot,liqY,rimY(=盆截口y),seamY,lid:{gapPx,offsetPx,x,y,rot}} */
var SEAM_FRAC=0.30;                            /* 瓶切面高度分数（单点·R3c 调小=盆高占比 1−SEAM_FRAC=0.70 变大） */
var NECK_FRAC=0.74, NECK_H_FRAC=0.12, SHOULDER_H_FRAC=0.18; /* 磨口沿宽/高＋肩过渡（分数·和=SEAM_FRAC=盖件全高） */
var LID_PARK_DX=0.66, LID_PARK_TILT=0.12;      /* 盖倒扣挪放位：右移w×·微倾rad（π−tilt=倒扣随意感） */
function lidPose(cx,topY,w,h,lidT){ /* 盖姿态单源（drawBasin 与探针 basinSeam 同源共用）
   本地坐标原点=盖件截口中心（y=0）·盖体沿本地 −y 延伸 ph=h·SEAM_FRAC（磨口沿在 −ph）；
   盖开=倒扣（rot≈π·截口朝上·瓶口沿着地 parkY=botY−ph）；盖合=翻正（rot=0·截口对盆截口 joinY） */
  var lt=Math.max(0,Math.min(1,lidT||0));
  var ph=h*SEAM_FRAC;
  var joinX=cx, joinY=topY+h*SEAM_FRAC;
  var parkX=cx+w*LID_PARK_DX, parkY=topY+h-ph;
  var rot0=Math.PI-LID_PARK_TILT;
  var x=lerp(parkX,joinX,lt), y=lerp(parkY,joinY,lt), rot=lerp(rot0,0,lt);
  /* 世界包围盒（旋转四角取 min/max·mol 剔除区/装置矩形用） */
  var cs=Math.cos(rot), sn=Math.sin(rot), bx0=Infinity,by0=Infinity,bx1=-Infinity,by1=-Infinity;
  [[-w/2,0],[w/2,0],[-w/2,-ph],[w/2,-ph]].forEach(function(p){
    var wx=x+p[0]*cs-p[1]*sn, wy=y+p[0]*sn+p[1]*cs;
    if(wx<bx0)bx0=wx; if(wx>bx1)bx1=wx; if(wy<by0)by0=wy; if(wy>by1)by1=wy;
  });
  return {x:x,y:y,rot:rot,w:w,h:ph,joinX:joinX,joinY:joinY,seamY:joinY,
    gapPx:Math.abs(y-joinY),offsetPx:Math.abs(x-joinX),
    bb:{x0:bx0,y0:by0,x1:bx1,y1:by1}};
}
function basinPath(ctx,x0,x1,seamY,botY,rb){ /* 盆件（瓶下半截）剖面：截口(开)→直壁→圆底 */
  rb=Math.min(rb,(botY-seamY)/2,(x1-x0)/2);
  ctx.beginPath();
  ctx.moveTo(x0,seamY);
  ctx.lineTo(x0,botY-rb);
  ctx.quadraticCurveTo(x0,botY,x0+rb,botY);
  ctx.lineTo(x1-rb,botY);
  ctx.quadraticCurveTo(x1,botY,x1,botY-rb);
  ctx.lineTo(x1,seamY);
  ctx.closePath();
}
function lidPath(ctx,w,ph,shH,nw){ /* 盖件（瓶上半截）本地坐标：截口 y=0（宽w）→肩内收→颈（宽nw）→瓶口 y=−ph */
  ctx.beginPath();
  ctx.moveTo(-w/2,0);
  ctx.quadraticCurveTo(-w/2,-shH,-nw/2,-shH);
  ctx.lineTo(-nw/2,-ph);
  ctx.lineTo(nw/2,-ph);
  ctx.lineTo(nw/2,-shH);
  ctx.quadraticCurveTo(w/2,-shH,w/2,0);
  ctx.closePath();
}
function drawBasin(ctx,cx,topY,w,h,opt){
  opt=opt||{};
  var lidT=Math.max(0,Math.min(1,opt.lidT||0));
  var t=opt.t||0, rf=Math.max(0,Math.min(1,opt.rhoFrac===undefined?1:opt.rhoFrac));
  var col=rhoColor(rf);
  var wth=Math.max(2,w*0.028);                 /* 玻璃壁厚=槽宽比例（单点） */
  var x0=cx-w/2, x1=cx+w/2;
  var seamY=topY+h*SEAM_FRAC, botY=topY+h;
  var innerBot=botY-wth*1.4;
  var rb=w*0.10;                               /* 盆圆底角半径（单点） */
  var liqY=opt.liqY!==undefined?opt.liqY:seamY+(innerBot-seamY)*0.30;
  var lp=lidPose(cx,topY,w,h,lidT);
  var ph=h*SEAM_FRAC, shH=h*SHOULDER_H_FRAC, nw=w*NECK_FRAC;
  ctx.save();
  if(opt.alpha!==undefined)ctx.globalAlpha=(ctx.globalAlpha===undefined?1:1)*opt.alpha;
  var gg=ctx.createLinearGradient(x0,0,x1,0);
  gg.addColorStop(0,'rgba(196,212,226,0.50)');
  gg.addColorStop(0.18,'rgba(232,241,248,0.34)');
  gg.addColorStop(0.5,'rgba(214,228,239,0.24)');
  gg.addColorStop(0.85,'rgba(232,241,248,0.34)');
  gg.addColorStop(1,'rgba(178,196,212,0.52)');

  /* 盆件后壁玻璃（直壁→圆底） */
  basinPath(ctx,x0,x1,seamY,botY,rb);
  ctx.fillStyle=gg; ctx.fill();

  /* 盆内液体（液面渐变+高光波纹·clip 盆件内·液体恒在盆内=R3c 口径：盆带真实圆底） */
  ctx.save();
  basinPath(ctx,x0,x1,seamY,botY,rb);
  ctx.clip();
  var lg=ctx.createLinearGradient(0,liqY,0,innerBot);
  lg.addColorStop(0,col.light);
  lg.addColorStop(0.25,col.base);
  lg.addColorStop(1,col.dark);
  ctx.beginPath();
  var amp=Math.max(1,h*0.012), wl=w*0.16;
  ctx.moveTo(x0+wth,botY+2);
  ctx.lineTo(x0+wth,liqY);
  for(var px=x0+wth;px<=x1-wth;px+=Math.max(2,w*0.01)){
    ctx.lineTo(px,liqY+Math.sin(px/wl*2.1+t*1.3)*amp*0.6+Math.sin(px/wl*4.7-t*0.9)*amp*0.25);
  }
  ctx.lineTo(x1-wth,liqY);
  ctx.lineTo(x1-wth,botY+2);
  ctx.closePath();
  ctx.fillStyle=lg; ctx.fill();
  /* 液面高光线 */
  ctx.beginPath();
  for(var px2=x0+wth*1.5;px2<=x1-wth*1.5;px2+=Math.max(2,w*0.01)){
    var yy=liqY+Math.sin(px2/wl*2.1+t*1.3)*amp*0.6+Math.sin(px2/wl*4.7-t*0.9)*amp*0.25;
    if(px2===x0+wth*1.5)ctx.moveTo(px2,yy);else ctx.lineTo(px2,yy);
  }
  ctx.strokeStyle='rgba(255,255,255,'+(0.30+0.35*rf).toFixed(2)+')';
  ctx.lineWidth=Math.max(1,h*0.014); ctx.stroke();
  /* 盆件左高光条（clip 内·直壁段） */
  ctx.fillStyle='rgba(255,255,255,0.38)';
  ctx.fillRect(x0+w*0.055,seamY+h*0.045,w*0.020,innerBot-seamY-h*0.09);
  ctx.fillStyle='rgba(255,255,255,0.16)';
  ctx.fillRect(x1-w*0.10,seamY+h*0.06,w*0.012,innerBot-seamY-h*0.11);
  ctx.restore();

  /* 磨平截口厚边（盖开态可见=盆截口磨平沿·随盖合淡出） */
  if(lidT<0.98){
    var ra=(1-lidT)*0.9;
    ctx.fillStyle='rgba(214,228,238,'+ra.toFixed(2)+')';
    ctx.fillRect(x0,seamY-wth*0.45,w,wth*0.62);
    ctx.strokeStyle='rgba(140,162,182,'+(ra*0.9).toFixed(2)+')';
    ctx.lineWidth=Math.max(1,w*0.004);
    ctx.beginPath(); ctx.moveTo(x0,seamY+wth*0.17); ctx.lineTo(x1,seamY+wth*0.17); ctx.stroke();
  }

  /* 盆件前壁描边 */
  basinPath(ctx,x0,x1,seamY,botY,rb);
  ctx.strokeStyle='rgba(148,170,190,0.75)'; ctx.lineWidth=Math.max(1.2,w*0.006); ctx.stroke();

  /* 盖件（瓶上半截·倒扣挪放↔翻正盖合 连续姿态·锁⑭） */
  ctx.save();
  ctx.translate(lp.x,lp.y); ctx.rotate(lp.rot);
  lidPath(ctx,w,ph,shH,nw);
  ctx.fillStyle=gg; ctx.fill();
  lidPath(ctx,w,ph,shH,nw);
  ctx.strokeStyle='rgba(148,170,190,0.75)'; ctx.lineWidth=Math.max(1.2,w*0.006); ctx.stroke();
  ctx.save();
  lidPath(ctx,w,ph,shH,nw); ctx.clip();
  ctx.fillStyle='rgba(255,255,255,0.34)';
  ctx.fillRect(-w/2+w*0.055,-ph*0.88,w*0.020,ph*0.72);
  ctx.restore();
  /* 广口磨口沿（盖件顶=瓶口翻边环） */
  ctx.fillStyle='rgba(200,216,228,0.85)';
  roundRect(ctx,-nw/2-nw*0.012,-ph-ph*0.055,nw*1.024,ph*0.11,Math.max(2,ph*0.04));
  ctx.fill();
  ctx.strokeStyle='rgba(140,162,182,0.8)'; ctx.lineWidth=Math.max(0.8,w*0.004); ctx.stroke();
  ctx.restore();

  /* 盖合接缝收口细节（lidT 淡入）：发丝缝线＋两侧卡扣＋密封环线（截口对截口严丝合缝） */
  if(lidT>0.02){
    ctx.strokeStyle='rgba(255,255,255,'+(0.55*lidT).toFixed(2)+')';
    ctx.lineWidth=Math.max(1,h*0.010);
    ctx.beginPath(); ctx.moveTo(x0+w*0.02,seamY); ctx.lineTo(x1-w*0.02,seamY); ctx.stroke();
    ctx.strokeStyle='rgba(120,138,156,'+(0.55*lidT).toFixed(2)+')';
    ctx.lineWidth=Math.max(0.8,h*0.006);
    ctx.beginPath(); ctx.moveTo(x0+w*0.02,seamY+h*0.014); ctx.lineTo(x1-w*0.02,seamY+h*0.014); ctx.stroke();
    /* 两侧金属卡扣（跨缝抱紧） */
    ctx.fillStyle='rgba(120,136,152,'+(0.9*lidT).toFixed(2)+')';
    [x0+w*0.10,x1-w*0.10].forEach(function(kx){
      roundRect(ctx,kx-w*0.022,seamY-h*0.055,w*0.044,h*0.125,Math.max(2,w*0.012)); ctx.fill();
    });
    /* 密封环线（绿色垫圈语义·沿切口） */
    ctx.strokeStyle='rgba(90,160,120,'+(0.7*lidT).toFixed(2)+')';
    ctx.lineWidth=Math.max(1,h*0.012);
    ctx.beginPath(); ctx.moveTo(x0+w*0.06,seamY-h*0.008); ctx.lineTo(x1-w*0.06,seamY-h*0.008); ctx.stroke();
    /* 颈部密封圈（管穿孔处封闭气语义·瓶口在盖件顶=完整瓶形 topY） */
    ctx.strokeStyle='rgba(90,160,120,'+(0.6*lidT).toFixed(2)+')';
    ctx.lineWidth=Math.max(1,h*0.012);
    ctx.beginPath();
    ctx.ellipse(cx,topY,w*NECK_FRAC/2*0.92,h*0.022,0,0,Math.PI*2);
    ctx.stroke();
  }
  ctx.restore();
  return {innerBot:innerBot,liqY:liqY,rimY:seamY,seamY:seamY,
    lid:{gapPx:+lp.gapPx.toFixed(2),offsetPx:+lp.offsetPx.toFixed(2),
      x:+lp.x.toFixed(1),y:+lp.y.toFixed(1),rot:+lp.rot.toFixed(3)}};
}

/* ---------- glass_tube_1m 1m玻璃管（R3c 5-2a/5-2b：托里拆利=封口端真半圆弧玻璃底+敞口端平口翻边+软木塞；
 * 气压计=两端平口敞开·无塞无翻边帽） ----------
 * (botX,botY)=管轴端（支点端）世界坐标；管沿本地 −y 轴画向远端，tilt 由画布旋转变换实现
 * opt:{len 管长px · r 管外半径px · tilt 弧度(+=远端向右) · colLenPx 液柱沿管长度px(轴端起) · rhoFrac ·
 *      plugT 0=塞住(压进管口内) 1=拔出(挪挂管口侧) · plugAtPivot 管口端：false=远端(-len·立管/翻转中)
 *      true=轴端(0·倒置浸入态) · mode 'torricelli'|'barometer' · baroT 0=托里拆利管形 1=气压计管形
 *      （连续形变量·锁⑭：圆弧底半径 r·(1−baroT) 收平·翻边/塞子 alpha 随 (1−baroT) 淡出·两端平口敞开淡入）·
 *      t · mmPx 每mm像素 · marks 刻度 · alpha}
 * 返回 {topX,topY,menX,menY}（远端/液面世界坐标） */
function drawTube(ctx,botX,botY,opt){
  opt=opt||{};
  var len=opt.len, r=opt.r, tilt=opt.tilt||0;
  var colLen=Math.max(0,Math.min(len,opt.colLenPx||0));
  var rf=Math.max(0,Math.min(1,opt.rhoFrac===undefined?1:opt.rhoFrac));
  var plugT=Math.max(0,Math.min(1,opt.plugT||0));
  var plugAtPivot=!!opt.plugAtPivot;
  var mode=opt.mode||'torricelli';
  var baroT=opt.baroT!==undefined?Math.max(0,Math.min(1,opt.baroT)):(mode==='barometer'?1:0);
  var col=rhoColor(rf);
  var ri=r*0.80;                                /* 内径=外径比例（单点） */
  /* 端点单源：封口端（真半圆弧底·R3c）与敞口端（平口+翻边）随 plugAtPivot 换位 */
  var mouthY=plugAtPivot?0:-len, sealY=plugAtPivot?-len:0;
  var sDir=sealY===0?-1:1;                      /* 封口端→管内方向系数 */
  var rCap=r*(1-baroT);                         /* 弧底半径连续形变：托里拆利=r 真半圆·气压计=0 平口 */
  var springY=sealY+sDir*rCap;                  /* 弧底起拱线（筒身直段终点） */
  ctx.save();
  if(opt.alpha!==undefined)ctx.globalAlpha=opt.alpha;
  ctx.translate(botX,botY);
  ctx.rotate(tilt);

  /* 管内液柱（轴端起·真空段留白不填·顶面=世界水平线：倾斜时本地坐标中呈斜线 y(x)=−colLen−x·tan(tilt)·液面始终水平） */
  if(colLen>0.5){
    var tanA=Math.max(-3,Math.min(3,Math.tan(tilt))); /* 限幅：翻转横卧段满管时弯月面修正防发散 */
    var yL=-colLen+ri*tanA, yR=-colLen-ri*tanA;   /* 左/右壁液面端点（本地坐标） */
    var cg=ctx.createLinearGradient(-ri,0,ri,0);
    cg.addColorStop(0,col.dark);
    cg.addColorStop(0.32,col.light);
    cg.addColorStop(0.55,col.base);
    cg.addColorStop(1,col.dark);
    ctx.fillStyle=cg;
    ctx.beginPath();
    var yBL=ri*0.35*Math.abs(tanA)+ri*0.3;        /* 底缘微延（管底开口没入槽液·衔接无缝） */
    ctx.moveTo(-ri,yBL+ri*tanA);
    ctx.lineTo(-ri,yL);
    /* 弯月面（水银凸面/水面微凹·随密度插值凸度·沿水平液面线鼓起） */
    ctx.quadraticCurveTo(0,(yL+yR)/2-(ri*0.55*rf-ri*0.18*(1-rf)),ri,yR);
    ctx.lineTo(ri,yBL-ri*tanA);
    ctx.closePath();
    ctx.fill();
    /* 液面高光线（沿水平液面） */
    ctx.beginPath();
    ctx.moveTo(-ri*0.92,yL+ri*0.05*tanA);
    ctx.quadraticCurveTo(0,(yL+yR)/2-(ri*0.5*rf-ri*0.15*(1-rf)),ri*0.92,yR-ri*0.05*tanA);
    ctx.strokeStyle='rgba(255,255,255,'+(0.30+0.35*rf).toFixed(2)+')';
    ctx.lineWidth=Math.max(0.8,ri*0.16); ctx.stroke();
  }

  /* 玻璃管壁（筒身渐变·cylinder_grad 手法：左高光带+右暗缘）·筒身路径=直壁＋封口端弧底（baroT 连续收平） */
  var wg=ctx.createLinearGradient(-r,0,r,0);
  wg.addColorStop(0,'rgba(178,198,214,0.55)');
  wg.addColorStop(0.16,'rgba(238,246,251,0.30)');
  wg.addColorStop(0.5,'rgba(222,234,243,0.14)');
  wg.addColorStop(0.86,'rgba(238,246,251,0.26)');
  wg.addColorStop(1,'rgba(164,186,203,0.58)');
  ctx.beginPath();
  ctx.moveTo(-r,mouthY);
  ctx.lineTo(-r,springY);
  if(rCap>0.01){ /* 真半圆弧玻璃底（封死无口）：半椭圆自 (−r,springY) 经弧尖 sealY 到 (r,springY) */
    if(sDir===-1)ctx.ellipse(0,springY,r,rCap,0,Math.PI,0,true);
    else ctx.ellipse(0,springY,r,rCap,0,Math.PI,Math.PI*2,false);
  }else ctx.lineTo(r,springY);
  ctx.lineTo(r,mouthY);
  ctx.closePath();
  ctx.fillStyle=wg; ctx.fill();
  /* 内外轮廓线 */
  ctx.strokeStyle='rgba(140,162,182,0.85)';
  ctx.lineWidth=Math.max(1,r*0.13);
  ctx.stroke();
  /* 左高光条 */
  var yT=Math.min(mouthY,springY), yB=Math.max(mouthY,springY);
  ctx.fillStyle='rgba(255,255,255,0.42)';
  ctx.fillRect(-r*0.58,yT+r*0.5,r*0.20,Math.max(0,(yB-yT)-r*0.9));

  /* 敞口端平口翻边（托里拆利管形·alpha 随 baroT 淡出=气压计无翻边帽） */
  if(baroT<0.98){
    ctx.save();
    ctx.globalAlpha=(ctx.globalAlpha===undefined?1:ctx.globalAlpha)*(1-baroT);
    ctx.fillStyle='rgba(200,216,228,0.9)';
    roundRect(ctx,-r*1.14,mouthY-r*0.21,r*2.28,r*0.42,r*0.18); ctx.fill();
    ctx.strokeStyle='rgba(140,162,182,0.8)'; ctx.lineWidth=Math.max(0.8,r*0.08); ctx.stroke();
    ctx.restore();
  }
  /* 气压计两端平口敞开（管口暗色内 bore 语义·alpha 随 baroT 淡入） */
  if(baroT>0.02){
    ctx.save();
    ctx.globalAlpha=(ctx.globalAlpha===undefined?1:ctx.globalAlpha)*baroT;
    ctx.fillStyle='rgba(110,132,152,0.45)';
    ctx.beginPath(); ctx.ellipse(0,mouthY,ri*0.98,r*0.16,0,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0,sealY,ri*0.98,r*0.16,0,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }

  /* 毫米刻度（50mm短刻/100mm长刻/200mm数字·随管旋转=附着管身） */
  if(opt.marks&&opt.mmPx){
    var fs=Math.max(7,r*0.62);
    ctx.font='500 '+fs.toFixed(1)+'px sans-serif';
    ctx.textAlign='left'; ctx.textBaseline='middle';
    for(var mm=0;mm<=1000;mm+=50){
      var y=-mm*opt.mmPx;
      if(y<-len+r*0.3)break;
      var major=mm%100===0;
      /* R17a-T2(21-2)：opt.markUCAt 在场时按刻度世界 y 取局部背景对比色（core contrastAt 单源注入·世界y=translate(bot)+rotate(tilt) 正解 botY+x·sinθ+y·cosθ·缺省=原色值零变） */
      var muc=opt.markUCAt?opt.markUCAt(botY+ri*0.98*Math.sin(tilt)+y*Math.cos(tilt)):null;
      ctx.strokeStyle=muc?('rgba('+muc.lineRGB.join(',')+','+(major?0.5:0.28)+')'):('rgba(110,130,150,'+(major?0.5:0.28)+')');
      ctx.lineWidth=Math.max(0.7,r*0.07);
      ctx.beginPath();
      ctx.moveTo(ri*0.98,y); ctx.lineTo(ri*0.98-(major?r*0.55:r*0.3),y);
      ctx.stroke();
      if(mm%200===0&&mm>0){
        /* R18a-T1(22-1)：注入局部对比度时数字刻度常挂反色描边光晕（strokeText 先晕后字·缺省无 muc/haloRGB=原色值零变·gallery 零涉） */
        if(muc&&muc.haloRGB){ ctx.lineJoin='round'; ctx.lineWidth=Math.max(1.2,r*0.16); ctx.strokeStyle='rgba('+muc.haloRGB.join(',')+','+(muc.haloA||0.7)+')'; ctx.strokeText(String(mm),r*1.3,y); }
        ctx.fillStyle=muc?('rgba('+muc.textRGB.join(',')+',0.85)'):'rgba(90,108,126,0.75)';
        ctx.fillText(String(mm),r*1.3,y);
      }
    }
  }

  /* 管口塞（软木塞·托里拆利管形专属：塞住=塞身在口内顶微露·拔出=挪挂管口侧；气压计无塞=alpha 随 baroT 淡出·
     R3c 5-5=B：手动拔塞入口退役·塞子只走时间线自动拔塞（unplug 拍）） */
  if(baroT<0.98){
    var ckH=r*2.3, ckW=r*1.12;
    var inDir=plugAtPivot?-1:1;                   /* 本地y指向管内方向 */
    var seatY=mouthY+inDir*ckH*0.30;              /* 塞住：中心入口内 0.30ckH */
    var outY=mouthY-inDir*ckH*0.55;               /* 拔出：中心移出口外 */
    var px=lerp(0,r*4.6,plugT), py=lerp(seatY,outY,plugT);
    var pa=lerp(0,0.42,plugT);
    ctx.save();
    ctx.globalAlpha=(ctx.globalAlpha===undefined?1:ctx.globalAlpha)*(1-baroT);
    ctx.translate(px,py); ctx.rotate(pa);
    if(plugAtPivot)ctx.scale(1,-1);               /* 底部管口：塞身窄端朝管内（锥度镜像） */
    var kg=ctx.createLinearGradient(-ckW,0,ckW,0);
    kg.addColorStop(0,'#8a5c33');
    kg.addColorStop(0.4,'#c08d55');
    kg.addColorStop(1,'#7d5230');
    ctx.fillStyle=kg;
    ctx.beginPath();
    ctx.moveTo(-ckW,-ckH*0.5);
    ctx.lineTo(ckW,-ckH*0.5);
    ctx.lineTo(ckW*0.86,ckH*0.5);
    ctx.lineTo(-ckW*0.86,ckH*0.5);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle='rgba(90,60,32,0.8)'; ctx.lineWidth=Math.max(0.8,r*0.09); ctx.stroke();
    /* 塞身纹路线 */
    ctx.strokeStyle='rgba(120,84,48,0.55)';
    ctx.beginPath(); ctx.moveTo(-ckW*0.5,-ckH*0.18); ctx.lineTo(ckW*0.5,-ckH*0.18); ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
  var st=Math.sin(tilt), ct=Math.cos(tilt);
  return {topX:botX+st*len,topY:botY-ct*len,menX:botX+st*colLen,menY:botY-ct*colLen};
}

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

window.PROPS_ATMOS={rhoColor:rhoColor,drawBasin:drawBasin,drawTube:drawTube,roundRect:roundRect,
  lidPose:lidPose,SEAM_FRAC:SEAM_FRAC};
})();
