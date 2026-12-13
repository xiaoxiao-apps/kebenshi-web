/* ============================================================================
 * props-atmos.js — C9 实验2「大气压两用装置」器件自绘库（D3·2026-12-14·版本戳 20261214C9D3）
 * 两件：mercury_basin 水银槽（盖开/盖密封两态）＋ glass_tube_1m 1m玻璃管（顶塞两态/倾斜/粗细/密度色变）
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

/* ---------- mercury_basin 水银槽 ----------
 * (cx,topY)=槽外框顶边中心；w,h=外框宽/高（px）
 * opt:{lidT 0=盖开(挪放右沿) 1=盖密封(盖合+卡扣) · liqY 槽内液面世界y · rhoFrac · t 时间(波纹) · alpha}
 * 返回 {innerBot,liqY,rimY} */
function drawBasin(ctx,cx,topY,w,h,opt){
  opt=opt||{};
  var lidT=Math.max(0,Math.min(1,opt.lidT||0));
  var liqY=opt.liqY!==undefined?opt.liqY:topY+h*0.34;
  var t=opt.t||0, rf=Math.max(0,Math.min(1,opt.rhoFrac===undefined?1:opt.rhoFrac));
  var col=rhoColor(rf);
  var wth=Math.max(2,w*0.028);                 /* 玻璃壁厚=槽宽比例（单点） */
  var innerBot=topY+h-wth*1.4;
  var x0=cx-w/2, x1=cx+w/2;
  ctx.save();
  if(opt.alpha!==undefined)ctx.globalAlpha=(ctx.globalAlpha===undefined?1:1)*opt.alpha;

  /* 槽体玻璃（后壁） */
  var gg=ctx.createLinearGradient(x0,0,x1,0);
  gg.addColorStop(0,'rgba(196,212,226,0.50)');
  gg.addColorStop(0.18,'rgba(232,241,248,0.34)');
  gg.addColorStop(0.5,'rgba(214,228,239,0.24)');
  gg.addColorStop(0.85,'rgba(232,241,248,0.34)');
  gg.addColorStop(1,'rgba(178,196,212,0.52)');
  roundRect(ctx,x0,topY,w,h,w*0.045);
  ctx.fillStyle=gg; ctx.fill();

  /* 槽内液体（液面渐变+高光波纹） */
  var lg=ctx.createLinearGradient(0,liqY,0,innerBot);
  lg.addColorStop(0,col.light);
  lg.addColorStop(0.25,col.base);
  lg.addColorStop(1,col.dark);
  ctx.save();
  roundRect(ctx,x0+wth,topY+wth,w-wth*2,h-wth*1.4-wth,w*0.03);
  ctx.clip();
  ctx.beginPath();
  var amp=Math.max(1,h*0.012), wl=w*0.16;
  ctx.moveTo(x0+wth,innerBot+h);
  ctx.lineTo(x0+wth,liqY);
  for(var px=x0+wth;px<=x1-wth;px+=Math.max(2,w*0.01)){
    ctx.lineTo(px,liqY+Math.sin(px/wl*2.1+t*1.3)*amp*0.6+Math.sin(px/wl*4.7-t*0.9)*amp*0.25);
  }
  ctx.lineTo(x1-wth,liqY);
  ctx.lineTo(x1-wth,innerBot+h);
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
  ctx.restore();

  /* 槽体玻璃（前壁描边+左高光条） */
  roundRect(ctx,x0,topY,w,h,w*0.045);
  ctx.strokeStyle='rgba(148,170,190,0.75)'; ctx.lineWidth=Math.max(1.2,w*0.006); ctx.stroke();
  ctx.save();
  roundRect(ctx,x0,topY,w,h,w*0.045); ctx.clip();
  ctx.fillStyle='rgba(255,255,255,0.38)';
  ctx.fillRect(x0+w*0.055,topY+h*0.06,w*0.020,h*0.88);
  ctx.fillStyle='rgba(255,255,255,0.16)';
  ctx.fillRect(x1-w*0.10,topY+h*0.10,w*0.012,h*0.80);
  ctx.restore();

  /* 槽盖（两态连续过渡：lidT 0=挪放右沿斜倚 1=盖合密封） */
  var lw=w*1.10, lh=Math.max(5,h*0.10);
  var ox=lerp(cx+w*0.60,cx,lidT), oy=lerp(topY-h*0.02,topY-lh*0.85,lidT);
  var oa=lerp(0.36,0,lidT);
  ctx.save();
  ctx.translate(ox,oy); ctx.rotate(oa);
  var lidG=ctx.createLinearGradient(0,-lh,0,lh);
  lidG.addColorStop(0,'rgba(238,245,250,0.95)');
  lidG.addColorStop(1,'rgba(190,206,220,0.92)');
  roundRect(ctx,-lw/2,-lh/2,lw,lh,lh*0.4);
  ctx.fillStyle=lidG; ctx.fill();
  ctx.strokeStyle='rgba(140,160,178,0.9)'; ctx.lineWidth=Math.max(1,lh*0.09); ctx.stroke();
  /* 密封态卡扣（随 lidT 淡入） */
  if(lidT>0.02){
    ctx.globalAlpha=(ctx.globalAlpha||1)*1; /* keep */
    ctx.fillStyle='rgba(120,136,152,'+(0.9*lidT).toFixed(2)+')';
    [-lw*0.34,lw*0.34].forEach(function(kx){
      roundRect(ctx,kx-lw*0.035,lh*0.25,lw*0.07,lh*0.85,lh*0.2); ctx.fill();
    });
    /* 密封垫圈线 */
    ctx.strokeStyle='rgba(90,160,120,'+(0.75*lidT).toFixed(2)+')';
    ctx.lineWidth=Math.max(1,lh*0.14);
    ctx.beginPath(); ctx.moveTo(-lw*0.46,lh*0.42); ctx.lineTo(lw*0.46,lh*0.42); ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
  return {innerBot:innerBot,liqY:liqY,rimY:topY};
}

/* ---------- glass_tube_1m 1m玻璃管 ----------
 * (botX,botY)=管底端（槽内支点）世界坐标；管沿本地 -y 轴向上画，tilt 由画布旋转变换实现
 * opt:{len 管长px · r 管外半径px · tilt 弧度(+=顶向右) · colLenPx 液柱沿管长度px · rhoFrac ·
 *      plugT 0=塞住 1=拔出(挪挂管口侧) · t · mmPx 每mm像素 · marks 刻度 · alpha}
 * 返回 {topX,topY,menX,menY}（世界坐标） */
function drawTube(ctx,botX,botY,opt){
  opt=opt||{};
  var len=opt.len, r=opt.r, tilt=opt.tilt||0;
  var colLen=Math.max(0,Math.min(len,opt.colLenPx||0));
  var rf=Math.max(0,Math.min(1,opt.rhoFrac===undefined?1:opt.rhoFrac));
  var plugT=Math.max(0,Math.min(1,opt.plugT||0));
  var col=rhoColor(rf);
  var ri=r*0.80;                                /* 内径=外径比例（单点） */
  ctx.save();
  if(opt.alpha!==undefined)ctx.globalAlpha=opt.alpha;
  ctx.translate(botX,botY);
  ctx.rotate(tilt);

  /* 管内液柱（底部起·真空段留白不填·顶面=世界水平线：倾斜时本地坐标中呈斜线 y(x)=−colLen−x·tan(tilt)·液面始终水平） */
  if(colLen>0.5){
    var tanA=Math.tan(tilt);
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
  /* 管口翻边 */
  ctx.fillStyle='rgba(200,216,228,0.9)';
  roundRect(ctx,-r*1.14,-len-r*0.18,r*2.28,r*0.42,r*0.18); ctx.fill();
  ctx.strokeStyle='rgba(140,162,182,0.8)'; ctx.lineWidth=Math.max(0.8,r*0.08); ctx.stroke();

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

  /* 管顶塞（软木塞两态：plugT 0=塞入 1=拔出挪挂管口侧） */
  var ckH=r*2.3, ckW=r*1.12;
  var px=lerp(0,r*4.6,plugT), py=lerp(-len-ckH*0.72,-len-ckH*0.15,plugT);
  var pa=lerp(0,0.42,plugT);
  ctx.save();
  ctx.translate(px,py); ctx.rotate(pa);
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

window.PROPS_ATMOS={rhoColor:rhoColor,drawBasin:drawBasin,drawTube:drawTube,roundRect:roundRect};
})();
