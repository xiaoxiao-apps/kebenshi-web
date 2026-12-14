/* ============================================================================
 * props-atmos.js — C9 实验2「大气压两用装置」器件自绘库（S2a·2026-12-15·版本戳 20261214C9S2a）
 * 两件：mercury_basin 水银槽＝瓶子切两半（v4 C2：盆=瓶剖面上半截/盖=瓶剖面下半截·
 *       盖合=拼成完整瓶形+接口严丝合缝收口·盖开=盖挪放旁边立置）
 *       ＋ glass_tube_1m 1m玻璃管（管顶塞压进管口内·plugAtPivot 支持管口在轴端/远端两姿态·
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

/* ---------- mercury_basin 水银槽＝瓶子切两半（v4 C2） ----------
 * 瓶剖面：广口磨口沿→肩→直壁→圆底；切面在 SEAM_FRAC 高度处（单点）：
 * 盆=上半截（截口经磨平可自立·盖开时液体与管底全在盆内截口之上）；盖=下半截（瓶底裙座）。
 * 盖合(lidT=1)=拼成完整瓶形：接缝严丝合缝 gap=0＋发丝缝线＋两侧卡扣＋密封环线（收口效果）；
 * 盖开(lidT=0)=盖挪放旁边立置（微倾随意感）；lidT 连续插值姿态（锁⑭禁跳变）。
 * (cx,topY)=盆外框顶边中心；w,h=外框宽/高（px）
 * opt:{lidT 0=盖开 1=盖密封 · liqY 槽内液面世界y · rhoFrac · t 时间(波纹) · alpha}
 * 返回 {innerBot,liqY,rimY,seamY,lid:{gapPx,offsetPx,x,y,rot}} */
var SEAM_FRAC=0.68;                            /* 瓶切面高度分数（单点） */
var NECK_FRAC=0.74, NECK_H_FRAC=0.12, SHOULDER_H_FRAC=0.18; /* 磨口沿宽/高＋肩过渡（分数） */
var LID_PARK_DX=0.66, LID_PARK_DY=0.02, LID_PARK_ROT=0.12;  /* 盖挪放位：右移w×/微沉h×/倾角rad */
function lidPose(cx,topY,w,h,lidT){ /* 盖姿态单源（drawBasin 与探针 basinSeam 同源共用） */
  var lt=Math.max(0,Math.min(1,lidT||0));
  var ph=h*(1-SEAM_FRAC);
  var joinX=cx, joinY=topY+h*SEAM_FRAC;
  var parkX=cx+w*LID_PARK_DX, parkY=joinY+h*LID_PARK_DY;
  return {x:lerp(parkX,joinX,lt),y:lerp(parkY,joinY,lt),rot:lerp(LID_PARK_ROT,0,lt),
    w:w,h:ph,joinX:joinX,joinY:joinY,seamY:joinY,
    gapPx:Math.abs(lerp(parkY,joinY,lt)-joinY),offsetPx:Math.abs(lerp(parkX,joinX,lt)-joinX)};
}
function basinPath(ctx,x0,x1,topY,seamY,w,h){ /* 盆件（瓶上半截）剖面：磨口沿→肩→直壁→截口 */
  var nx0=x0+w*(1-NECK_FRAC)/2, nx1=x1-w*(1-NECK_FRAC)/2;
  var neckB=topY+h*NECK_H_FRAC, shB=topY+h*(NECK_H_FRAC+SHOULDER_H_FRAC);
  ctx.beginPath();
  ctx.moveTo(nx0,topY);
  ctx.lineTo(nx0,neckB);
  ctx.quadraticCurveTo(x0,neckB,x0,shB);
  ctx.lineTo(x0,seamY);
  ctx.lineTo(x1,seamY);
  ctx.lineTo(x1,shB);
  ctx.quadraticCurveTo(x1,neckB,nx1,neckB);
  ctx.lineTo(nx1,topY);
  ctx.closePath();
}
function lidPath(ctx,w,ph,r){ /* 盖件（瓶下半截）本地坐标：顶边=切口 y=0，圆底 y=ph */
  ctx.beginPath();
  ctx.moveTo(-w/2,0);
  ctx.lineTo(-w/2,ph-r);
  ctx.quadraticCurveTo(-w/2,ph,-w/2+r,ph);
  ctx.lineTo(w/2-r,ph);
  ctx.quadraticCurveTo(w/2,ph,w/2,ph-r);
  ctx.lineTo(w/2,0);
  ctx.closePath();
}
function drawBasin(ctx,cx,topY,w,h,opt){
  opt=opt||{};
  var lidT=Math.max(0,Math.min(1,opt.lidT||0));
  var liqY=opt.liqY!==undefined?opt.liqY:topY+h*0.34;
  var t=opt.t||0, rf=Math.max(0,Math.min(1,opt.rhoFrac===undefined?1:opt.rhoFrac));
  var col=rhoColor(rf);
  var wth=Math.max(2,w*0.028);                 /* 玻璃壁厚=槽宽比例（单点） */
  var innerBot=topY+h-wth*1.4;
  var x0=cx-w/2, x1=cx+w/2;
  var seamY=topY+h*SEAM_FRAC;
  var lp=lidPose(cx,topY,w,h,lidT);
  var liqBot=lerp(seamY-wth*0.6,innerBot,lidT); /* 盖开液体止于盆磨平截口·盖合达瓶底（连续） */
  ctx.save();
  if(opt.alpha!==undefined)ctx.globalAlpha=(ctx.globalAlpha===undefined?1:1)*opt.alpha;
  var gg=ctx.createLinearGradient(x0,0,x1,0);
  gg.addColorStop(0,'rgba(196,212,226,0.50)');
  gg.addColorStop(0.18,'rgba(232,241,248,0.34)');
  gg.addColorStop(0.5,'rgba(214,228,239,0.24)');
  gg.addColorStop(0.85,'rgba(232,241,248,0.34)');
  gg.addColorStop(1,'rgba(178,196,212,0.52)');

  /* 盆件后壁玻璃 */
  basinPath(ctx,x0,x1,topY,seamY,w,h);
  ctx.fillStyle=gg; ctx.fill();

  /* 盆内液体（液面渐变+高光波纹·clip 盆件内） */
  ctx.save();
  basinPath(ctx,x0,x1,topY,seamY,w,h);
  ctx.clip();
  var lg=ctx.createLinearGradient(0,liqY,0,liqBot);
  lg.addColorStop(0,col.light);
  lg.addColorStop(0.25,col.base);
  lg.addColorStop(1,col.dark);
  ctx.beginPath();
  var amp=Math.max(1,h*0.012), wl=w*0.16;
  ctx.moveTo(x0+wth,liqBot+h);
  ctx.lineTo(x0+wth,liqY);
  for(var px=x0+wth;px<=x1-wth;px+=Math.max(2,w*0.01)){
    ctx.lineTo(px,liqY+Math.sin(px/wl*2.1+t*1.3)*amp*0.6+Math.sin(px/wl*4.7-t*0.9)*amp*0.25);
  }
  ctx.lineTo(x1-wth,liqY);
  ctx.lineTo(x1-wth,liqBot+h);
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
  /* 盆件左高光条（clip 内） */
  ctx.fillStyle='rgba(255,255,255,0.38)';
  ctx.fillRect(x0+w*0.055,topY+h*0.30,w*0.020,seamY-topY-h*0.34);
  ctx.fillStyle='rgba(255,255,255,0.16)';
  ctx.fillRect(x1-w*0.10,topY+h*0.32,w*0.012,seamY-topY-h*0.38);
  ctx.restore();

  /* 磨平截口厚边（盖开态可见=盆自立基座·随盖合淡出） */
  if(lidT<0.98){
    var ra=(1-lidT)*0.9;
    ctx.fillStyle='rgba(214,228,238,'+ra.toFixed(2)+')';
    ctx.fillRect(x0,seamY-wth*0.45,w,wth*0.62);
    ctx.strokeStyle='rgba(140,162,182,'+(ra*0.9).toFixed(2)+')';
    ctx.lineWidth=Math.max(1,w*0.004);
    ctx.beginPath(); ctx.moveTo(x0,seamY+wth*0.17); ctx.lineTo(x1,seamY+wth*0.17); ctx.stroke();
  }

  /* 盆件前壁描边＋磨口沿 */
  basinPath(ctx,x0,x1,topY,seamY,w,h);
  ctx.strokeStyle='rgba(148,170,190,0.75)'; ctx.lineWidth=Math.max(1.2,w*0.006); ctx.stroke();
  ctx.fillStyle='rgba(200,216,228,0.85)';
  roundRect(ctx,x0-w*0.012,topY-h*0.018,w*1.024,h*0.036,Math.max(2,h*0.014));
  ctx.fill();
  ctx.strokeStyle='rgba(140,162,182,0.8)'; ctx.lineWidth=Math.max(0.8,w*0.004); ctx.stroke();

  /* 盖件（瓶下半截·挪放↔盖合连续姿态） */
  ctx.save();
  ctx.translate(lp.x,lp.y); ctx.rotate(lp.rot);
  lidPath(ctx,w,lp.h,w*0.045);
  ctx.fillStyle=gg; ctx.fill();
  if(lidT>0.02){ /* 盖合过程液体延入瓶底段（alpha 随 lidT·与盆内液柱连续衔接） */
    ctx.save();
    lidPath(ctx,w,lp.h,w*0.045); ctx.clip();
    ctx.globalAlpha=(ctx.globalAlpha===undefined?1:ctx.globalAlpha)*lidT;
    var lg2=ctx.createLinearGradient(0,0,0,lp.h);
    lg2.addColorStop(0,col.base);
    lg2.addColorStop(1,col.dark);
    ctx.fillStyle=lg2;
    ctx.fillRect(-w,Math.max(0,liqY-lp.y),w*2,lp.h);
    ctx.restore();
  }
  lidPath(ctx,w,lp.h,w*0.045);
  ctx.strokeStyle='rgba(148,170,190,0.75)'; ctx.lineWidth=Math.max(1.2,w*0.006); ctx.stroke();
  ctx.save();
  lidPath(ctx,w,lp.h,w*0.045); ctx.clip();
  ctx.fillStyle='rgba(255,255,255,0.34)';
  ctx.fillRect(-w/2+w*0.055,lp.h*0.10,w*0.020,lp.h*0.72);
  ctx.restore();
  ctx.restore();

  /* 盖合接缝收口细节（lidT 淡入）：发丝缝线＋两侧卡扣＋密封环线（严丝合缝） */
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
    /* 颈部密封圈（管穿孔处封闭气语义） */
    ctx.strokeStyle='rgba(90,160,120,'+(0.6*lidT).toFixed(2)+')';
    ctx.lineWidth=Math.max(1,h*0.012);
    ctx.beginPath();
    ctx.ellipse(cx,topY,w*NECK_FRAC/2*0.92,h*0.022,0,0,Math.PI*2);
    ctx.stroke();
  }
  ctx.restore();
  return {innerBot:innerBot,liqY:liqY,rimY:topY,seamY:seamY,
    lid:{gapPx:+lp.gapPx.toFixed(2),offsetPx:+lp.offsetPx.toFixed(2),
      x:+lp.x.toFixed(1),y:+lp.y.toFixed(1),rot:+lp.rot.toFixed(3)}};
}

/* ---------- glass_tube_1m 1m玻璃管 ----------
 * (botX,botY)=管轴端（支点端）世界坐标；管沿本地 -y 轴画向远端，tilt 由画布旋转变换实现
 * opt:{len 管长px · r 管外半径px · tilt 弧度(+=远端向右) · colLenPx 液柱沿管长度px(轴端起) · rhoFrac ·
 *      plugT 0=塞住(压进管口内) 1=拔出(挪挂管口侧) · plugAtPivot 管口端：false=远端(-len·立管/翻转中)
 *      true=轴端(0·倒置浸入态) · t · mmPx 每mm像素 · marks 刻度 · alpha}
 * 返回 {topX,topY,menX,menY}（远端/液面世界坐标） */
function drawTube(ctx,botX,botY,opt){
  opt=opt||{};
  var len=opt.len, r=opt.r, tilt=opt.tilt||0;
  var colLen=Math.max(0,Math.min(len,opt.colLenPx||0));
  var rf=Math.max(0,Math.min(1,opt.rhoFrac===undefined?1:opt.rhoFrac));
  var plugT=Math.max(0,Math.min(1,opt.plugT||0));
  var plugAtPivot=!!opt.plugAtPivot;
  var col=rhoColor(rf);
  var ri=r*0.80;                                /* 内径=外径比例（单点） */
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

  /* 玻璃管壁（筒身渐变·cylinder_grad 手法：左高光带+右暗缘） */
  var wg=ctx.createLinearGradient(-r,0,r,0);
  wg.addColorStop(0,'rgba(178,198,214,0.55)');
  wg.addColorStop(0.16,'rgba(238,246,251,0.30)');
  wg.addColorStop(0.5,'rgba(222,234,243,0.14)');
  wg.addColorStop(0.86,'rgba(238,246,251,0.26)');
  wg.addColorStop(1,'rgba(164,186,203,0.58)');
  ctx.fillStyle=wg;
  roundRect(ctx,-r,-len,r*2,len,r*0.5);
  ctx.fill();
  /* 内外轮廓线 */
  ctx.strokeStyle='rgba(140,162,182,0.85)';
  ctx.lineWidth=Math.max(1,r*0.13);
  ctx.beginPath(); ctx.moveTo(-r,-len*0.02); ctx.lineTo(-r,-len+r*0.4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r,-len*0.02); ctx.lineTo(r,-len+r*0.4); ctx.stroke();
  /* 左高光条 */
  ctx.fillStyle='rgba(255,255,255,0.42)';
  ctx.fillRect(-r*0.58,-len+r*0.6,r*0.20,len-r*1.0);
  /* 管口翻边（随 plugAtPivot 画在管口端）＋封闭端玻璃圆底（另一端） */
  var mouthY=plugAtPivot?0:-len, sealY=plugAtPivot?-len:0;
  ctx.fillStyle='rgba(200,216,228,0.9)';
  roundRect(ctx,-r*1.14,mouthY-r*0.21,r*2.28,r*0.42,r*0.18); ctx.fill();
  ctx.strokeStyle='rgba(140,162,182,0.8)'; ctx.lineWidth=Math.max(0.8,r*0.08); ctx.stroke();
  ctx.fillStyle='rgba(206,221,233,0.75)';
  roundRect(ctx,-r,sealY+(plugAtPivot?-r*0.14:-r*0.20),r*2,r*0.34,r*0.16); ctx.fill();
  ctx.strokeStyle='rgba(140,162,182,0.55)'; ctx.lineWidth=Math.max(0.7,r*0.07); ctx.stroke();

  /* 毫米刻度（50mm短刻/100mm长刻/200mm数字·随管旋转=附着管身） */
  if(opt.marks&&opt.mmPx){
    var fs=Math.max(7,r*0.62);
    ctx.font='500 '+fs.toFixed(1)+'px sans-serif';
    ctx.textAlign='left'; ctx.textBaseline='middle';
    for(var mm=0;mm<=1000;mm+=50){
      var y=-mm*opt.mmPx;
      if(y<-len+r*0.3)break;
      var major=mm%100===0;
      ctx.strokeStyle='rgba(110,130,150,'+(major?0.5:0.28)+')';
      ctx.lineWidth=Math.max(0.7,r*0.07);
      ctx.beginPath();
      ctx.moveTo(ri*0.98,y); ctx.lineTo(ri*0.98-(major?r*0.55:r*0.3),y);
      ctx.stroke();
      if(mm%200===0&&mm>0){
        ctx.fillStyle='rgba(90,108,126,0.75)';
        ctx.fillText(String(mm),r*1.3,y);
      }
    }
  }

  /* 管口塞（软木塞·v4 C2 压进管口内：塞住=塞身在口内顶微露·拔出=挪挂管口侧；随 plugAtPivot 跟管口端） */
  var ckH=r*2.3, ckW=r*1.12;
  var inDir=plugAtPivot?-1:1;                   /* 本地y指向管内方向 */
  var seatY=mouthY+inDir*ckH*0.30;              /* 塞住：中心入口内 0.30ckH */
  var outY=mouthY-inDir*ckH*0.55;               /* 拔出：中心移出口外 */
  var px=lerp(0,r*4.6,plugT), py=lerp(seatY,outY,plugT);
  var pa=lerp(0,0.42,plugT);
  ctx.save();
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
