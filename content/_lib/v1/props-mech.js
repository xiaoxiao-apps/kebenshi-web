(function(global){
'use strict';
const PROPS = global.PROPS = global.PROPS || {};
const rand = PROPS.rand || function(seed){
  const s = Math.sin(seed * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

/* ============================================================
 * props-mech.js — 第七章「力」力学器材标准件 v1（2026-11-20 C7V6-L1 增补第七章实验绘制器材9件；2026-11-22 C7V6-D1 删21件未用件；C7V6-D2 删16件仅死页(exp-force-lab/exp-gravity-hall)引用件+DAMP/weightGeom，活页引用件 person_side/stand_side 等零改动；C7V6-D4 删活页从不渲染的旧样式回退体：person_side贝塞尔矢量人分支+meter_side mode=spring程序体分支，sprite缺失=不画+console.warn；sprite基址支持 PROPS.MECH_SPRITE_BASE 覆写（gallery指向c7_s1/assets，活页缺省assets/不变））
 * 约定同 props-optics/props-density：IIFE 挂 global.PROPS；(x,y)=底面中心锚点
 * （吊挂件=底钩锚点向上画；旋转件=中心锚点）；有挂载点的件返回几何含 mounts:{锚名:{x,y}}（世界坐标）。
 * 件清单：L1九件(见 MECH_L1_IDS)
 * ============================================================ */

// MECH_IDS: 本文件件名清单（gallery 与下游 B 单索引用）
PROPS.MECH_IDS = [];  // C7V6-D2：原单A16件全部仅死页引用已删；清单=下方 L1 九件 concat


/* ================================================================================
 * C7V6-L1 新增9件第七章实验绘制器材（来源: physics_g8_v1_c7_s1/exp-road-core.js、
 * exp-bench-core.js 打磨版内联绘制代码逐字提取；2026-11-20 入册 v1，不升版）
 * 变体白名单=尺寸/角度/朝向/挡位/挂载参数；确定性绘制（无 Math.random，正弦伪随机）
 * ================================================================================ */

// 共享小工具（l1 前缀防与旧37件冲突）
function l1rr(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function l1circ(ctx,x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);}
function l1txt(ctx,t,x,y,color,size,align){ctx.save();ctx.fillStyle=color||'#28323d';ctx.font='600 '+(size||11)+'px "PingFang SC","Microsoft YaHei",sans-serif';ctx.textAlign=align||'left';ctx.textBaseline='middle';ctx.fillText(t,x,y);ctx.restore();}
function l1shade(hex,amt){var n=parseInt(hex.slice(1),16);var c=function(v){return Math.max(0,Math.min(255,v))};return 'rgb('+c((n>>16)+amt)+','+c(((n>>8)&255)+amt)+','+c((n&255)+amt)+')';}
function l1clamp(v,a,b){return Math.max(a,Math.min(b,v));}

PROPS.MECH_L1_IDS=['dial_side','car_side','person_side','sponge_pad','brake_pedal','stand_side','weight_cyl','spring_helix','meter_side'];
PROPS.MECH_IDS=PROPS.MECH_IDS.concat(PROPS.MECH_L1_IDS);

/* dial_side: 方向盘（来源 C7V6 exp-road-core.drawWheel：圆环+水平直径杠+中心竖直半辐条；车内小盘与弹窗大盘同一件）
 * (x,y)=轮盘圆心（旋转件圆心锚点，规则13例外）；opt.r 半径 / opt.scale 倍率 / opt.angle 弧度 / opt.color 默认'#2b2f36'
 * 变体白名单: r/scale/angle/color
 */
PROPS.dial_side=function(ctx,x,y,opt){
  opt=opt||{};
  var r=(opt.r||40)*(opt.scale||1);
  ctx.save();
  ctx.translate(x,y);ctx.rotate(opt.angle||0);
  ctx.strokeStyle=opt.color||'#2b2f36';ctx.lineWidth=Math.max(3,r*0.14);
  l1circ(ctx,0,0,r);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-r,0);ctx.lineTo(r,0);ctx.moveTo(0,0);ctx.lineTo(0,r);ctx.stroke();
  ctx.restore();
  return {r:r,center:{x:x,y:y}};
};

/* car_side: 侧视轿车+车轮（来源 C7V6 exp-road-core.drawCar/drawOneWheel；车头朝右，渐变车体+座舱+车窗+灯+保险杠+车内方向盘）
 * (x,y)=轮地接触线中心（底面中心锚点）；opt.w/h 车尺寸；opt.angle 车姿态弧度（绕锚点旋转，斜面物理由页面驱动）；opt.wheelR 轮半径；
 * opt.wheels=[{x,y,sx,sy}] 世界坐标悬架轮(x,y=轮心,sx,sy=支柱顶；缺省=±0.32w 两轮静态)；opt.dialAngle 方向盘角；
 * opt.com={x,y}|null 重心标记(车身旋转坐标系内绘制)；opt.comLabel 是否绘制'重心'白字(不随车旋转)
 * 返回 {sw:{x,y,r} 方向盘命中圆, com}；变体白名单: w/h/angle/wheelR/wheels/dialAngle/com/comLabel
 */
PROPS.car_side=function(ctx,x,y,opt){
  opt=opt||{};
  var w=opt.w,h=opt.h,gy=y,x0=x-w/2;
  function oneWheel(cx0,cy0,r){ctx.fillStyle='#2b2f36';l1circ(ctx,cx0,cy0,r);ctx.fill();ctx.fillStyle='#c7ced6';l1circ(ctx,cx0,cy0,r*0.52);ctx.fill();ctx.fillStyle='#6b7684';l1circ(ctx,cx0,cy0,r*0.16);ctx.fill();}
  ctx.save();
  if(opt.angle){ctx.translate(x,gy);ctx.rotate(opt.angle);ctx.translate(-x,-gy);}
  ctx.fillStyle='rgba(20,30,45,.20)';
  ctx.beginPath();ctx.ellipse(x,gy+3,w*0.5,5,0,0,Math.PI*2);ctx.fill();
  var bodyY=gy-h*0.80,bodyH=h*0.72;
  var bg=ctx.createLinearGradient(0,bodyY-h*0.62,0,gy);
  bg.addColorStop(0,'#e05555');bg.addColorStop(1,'#b03030');
  ctx.fillStyle=bg;
  ctx.beginPath();
  ctx.moveTo(x0+w*0.16,bodyY+4);
  ctx.quadraticCurveTo(x0+w*0.22,bodyY-h*0.60,x0+w*0.36,bodyY-h*0.62);
  ctx.lineTo(x0+w*0.60,bodyY-h*0.62);
  ctx.quadraticCurveTo(x0+w*0.73,bodyY-h*0.56,x0+w*0.80,bodyY+4);
  ctx.closePath();ctx.fill();
  ctx.fillStyle='#bfe3f2';
  l1rr(ctx,x0+w*0.26,bodyY-h*0.50,w*0.19,h*0.42,5);ctx.fill();
  l1rr(ctx,x0+w*0.48,bodyY-h*0.50,w*0.15,h*0.42,5);ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x0+w*0.655,bodyY-h*0.48);ctx.lineTo(x0+w*0.735,bodyY-h*0.02);
  ctx.lineTo(x0+w*0.665,bodyY-h*0.02);ctx.closePath();ctx.fill();
  ctx.fillStyle=bg;l1rr(ctx,x0,bodyY,w,bodyH,h*0.20);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.16)';l1rr(ctx,x0+w*0.05,bodyY+bodyH*0.12,w*0.9,bodyH*0.16,h*0.08);ctx.fill();
  ctx.strokeStyle='rgba(60,20,20,.45)';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(x0+w*0.46,bodyY+4);ctx.lineTo(x0+w*0.46,bodyY+bodyH-6);ctx.stroke();
  ctx.fillStyle='rgba(60,20,20,.5)';l1rr(ctx,x0+w*0.36,bodyY+bodyH*0.30,w*0.06,3,1.5);ctx.fill();
  ctx.fillStyle='#ffe08a';l1rr(ctx,x0+w-9,bodyY+bodyH*0.22,9,bodyH*0.26,4);ctx.fill();
  ctx.fillStyle='#f43f5e';l1rr(ctx,x0,bodyY+bodyH*0.22,6,bodyH*0.26,3);ctx.fill();
  ctx.fillStyle='#3f4650';l1rr(ctx,x0+w-6,gy-h*0.20,8,h*0.10,3);ctx.fill();l1rr(ctx,x0-2,gy-h*0.20,8,h*0.10,3);ctx.fill();
  var swx=x0+w*0.62,swy=bodyY-h*0.16,swr=Math.max(8,h*0.14);
  PROPS.dial_side(ctx,swx,swy,{r:swr,angle:opt.dialAngle||0});
  var sw={x:swx,y:swy,r:swr};
  if(opt.com){
    var c=opt.com;
    ctx.fillStyle='#fff';l1circ(ctx,c.x,c.y,5);ctx.fill();
    ctx.strokeStyle='#28323d';ctx.lineWidth=2;l1circ(ctx,c.x,c.y,5);ctx.stroke();
    ctx.beginPath();ctx.moveTo(c.x-8,c.y);ctx.lineTo(c.x+8,c.y);ctx.moveTo(c.x,c.y-8);ctx.lineTo(c.x,c.y+8);ctx.stroke();
  }
  ctx.restore();
  var wr=opt.wheelR||20;
  var wheels=opt.wheels||[
    {x:x-w*0.32,y:gy-wr,sx:x-w*0.32,sy:gy-2*wr},
    {x:x+w*0.32,y:gy-wr,sx:x+w*0.32,sy:gy-2*wr}];
  wheels.forEach(function(wt){
    ctx.strokeStyle='#555';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(wt.sx,wt.sy);ctx.lineTo(wt.x,wt.y);ctx.stroke();
    oneWheel(wt.x,wt.y,wr);
  });
  if(opt.comLabel&&opt.com){
    ctx.save();ctx.fillStyle='#fff';ctx.font='600 11px sans-serif';ctx.textAlign='center';
    ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=3;
    ctx.fillText('重心',opt.com.x,opt.com.y-12);ctx.restore();
  }
  return {sw:sw,com:opt.com||null};
};

/* person_side: 侧视推手人（来源 C7V6 exp-road-core.drawPersonSpr；有机体sprite唯一渲染路径，C7V6-D4 删贝塞尔矢量回退体（旧样式11-12否决11-14舍弃，活页从不渲染），sprite缺失=不画+console.warn）
 * (x,y)=双足地面中心（底面中心锚点，站立于y线）；opt.h 人高；opt.dir 1朝右/-1朝左；opt.ice 轮滑变体（鞋↔轮滑靴sprite交叉淡变）；
 * opt.eng 0..1 站立↔推手过渡；opt.hand={x,y} 世界坐标手目标（肩轴定长手臂IK）；
 * opt.handOff={dx,dy} 相对锚点目标（展柜用）；opt.armLen 上臂长；opt.spriteBase 默认 PROPS.MECH_SPRITE_BASE||'assets/'
 * onLoad(cb)：sprite加载完成钩子（页面置dirty）；变体白名单: h/dir/ice/eng/hand(Off)/armLen/spriteBase
 */
var L1_SPR_CACHE={},L1_PERSON_CBS=[],L1_PERSON_WARNED=false;
var L1_SPR_BASE=PROPS.MECH_SPRITE_BASE||'assets/';   // C7V6-D4：gallery 覆写指向 c7_s1/assets；活页无覆写='assets/' 与旧行为逐字一致
function l1mkSpr(base,file,nw,nh,v){
  var key=base+'|'+file;
  if(!L1_SPR_CACHE[key]){
    var img=new Image();
    img.onload=function(){L1_PERSON_CBS.forEach(function(f){try{f()}catch(e){}});};
    img.src=base+file+'?v='+(v||'20261117');
    L1_SPR_CACHE[key]={img:img,nw:nw,nh:nh};
  }
  return L1_SPR_CACHE[key];
}
/* 脚本初始化即建 person sprite（与旧 core mkSpr 脚本初始化时机一致，消首帧/探针时序差）；cache key=base|file，页面同 base 引用复用 */
l1mkSpr(L1_SPR_BASE,'boy_stand.png',154,800);l1mkSpr(L1_SPR_BASE,'boy_skate.png',172,820);
l1mkSpr(L1_SPR_BASE,'boy_push_body.png',418,652,'20261117g');l1mkSpr(L1_SPR_BASE,'boy_skatepush_body.png',403,657,'20261117v');
l1mkSpr(L1_SPR_BASE,'boy_arm.png',231,61,'20261117g');l1mkSpr(L1_SPR_BASE,'boy_arm_far.png',234,54,'20261117h');
PROPS.person_side=function(ctx,x,y,opt){
  opt=opt||{};
  var base=opt.spriteBase||L1_SPR_BASE;
  var SPR={
    stand:l1mkSpr(base,'boy_stand.png',154,800),
    skate:l1mkSpr(base,'boy_skate.png',172,820),
    push:l1mkSpr(base,'boy_push_body.png',418,652,'20261117g'),
    skatepush:l1mkSpr(base,'boy_skatepush_body.png',403,657,'20261117v'),
    arm:l1mkSpr(base,'boy_arm.png',231,61,'20261117g'),
    armFar:l1mkSpr(base,'boy_arm_far.png',234,54,'20261117h')
  };
  SPR.arm.rig={pivX:0,pivY:30,tipX:230,tipY:13};
  SPR.armFar.rig={pivX:0,pivY:26.5,tipX:233,tipY:24.5};
  var SPR_K_BODY=800,PUSH_FOOT_F=0.4498,SKATEPUSH_FOOT_F=0.6234;
  var ph=opt.h||160,d=opt.dir===-1?-1:1,ice=!!opt.ice;
  function sstep(t){return t*t*(3-2*t);}
  var e=sstep(opt.eng||0);
  function sprOK(s){return s.img.complete&&s.img.naturalWidth>0;}
  function personSprOK(){return sprOK(SPR.stand)&&sprOK(SPR.skate)&&sprOK(SPR.push)&&sprOK(SPR.skatepush)&&sprOK(SPR.arm)&&sprOK(SPR.armFar);}
  function sprW(s,k){return (s.img.naturalWidth||s.nw)*k;}
  function sprH(s,k){return (s.img.naturalHeight||s.nh)*k;}
  function drawArmSpr(s,sx,sy,tx,ty,k,alpha){
    var r=s.rig,dist=Math.hypot(tx-sx,ty-sy),targetAng=Math.atan2(ty-sy,tx-sx);
    var spanWorld=(r.tipX-r.pivX)*k,kx=dist/spanWorld,kxu=k*kx;
    var iAng=Math.atan2((r.tipY-r.pivY)*k,dist);
    var nw=s.img.naturalWidth||s.nw,nh=s.img.naturalHeight||s.nh;
    ctx.save();
    ctx.globalAlpha=alpha;
    ctx.translate(sx,sy);ctx.rotate(targetAng-iAng);
    ctx.drawImage(s.img,-r.pivX*kxu,-r.pivY*k,nw*kxu,nh*k);
    ctx.restore();
  }
  function drawBodySpr(s,kb,alpha,footF){
    var bw=sprW(s,kb),bh=sprH(s,kb);
    ctx.globalAlpha=alpha;
    ctx.drawImage(s.img,-bw*(footF||0.5),y-bh,bw,bh);
    ctx.globalAlpha=1;
  }
  var hand=opt.hand||(opt.handOff?{x:x+opt.handOff.dx,y:y+opt.handOff.dy}:null);
  if(personSprOK()){
    var kb=ph/SPR_K_BODY;
    ctx.save();
    ctx.translate(x,0);ctx.scale(d,1);
    var armOn=e>=0.02,shxL=0,shY=0,tipX=0,tipY=0;
    if(armOn){
      shxL=ph*(ice?0.0406+(0.1641-0.0406)*e:0.055);
      shY=y-ph*(ice?0.789+(0.5588-0.789)*e:0.66+(0.575-0.66)*e);
      var sp=hand||{x:x+d*ph*0.5,y:y-ph*0.5};
      var tx=(sp.x-x)*d,ty=sp.y;
      var ikAng=Math.atan2(ty-shY,tx-shxL),ikDist=Math.hypot(tx-shxL,ty-shY);
      var armLen0=opt.armLen||ph*0.36;
      var ang=Math.PI/2+(ikAng-Math.PI/2)*e;
      var len=armLen0+(ikDist-armLen0)*e;
      tipX=shxL+Math.cos(ang)*len;tipY=shY+Math.sin(ang)*len;
      drawArmSpr(SPR.armFar,shxL+2,shY+3,tipX,tipY,kb,0.9*e);
    }
    ctx.save();ctx.scale(-1,1);
    if(ice){
      if(e<0.02)drawBodySpr(SPR.skate,kb,1);
      else if(e>0.98)drawBodySpr(SPR.skatepush,kb,1,SKATEPUSH_FOOT_F);
      else{drawBodySpr(SPR.skate,kb,1-e);drawBodySpr(SPR.skatepush,kb,e,SKATEPUSH_FOOT_F);}
    }else if(e<0.02)drawBodySpr(SPR.stand,kb,1);
    else if(e>0.98)drawBodySpr(SPR.push,kb,1,PUSH_FOOT_F);
    else{drawBodySpr(SPR.stand,kb,1-e);drawBodySpr(SPR.push,kb,e,PUSH_FOOT_F);}
    ctx.restore();
    if(armOn){
      var tSl=sprH(SPR.arm,kb);
      var pw=tSl*1.6,phh=tSl*1.25;
      ctx.save();ctx.globalAlpha=e;ctx.fillStyle='#f9d624';
      l1rr(ctx,shxL-pw/2,shY-phh/2,pw,phh,phh*0.45);ctx.fill();
      ctx.restore();
      drawArmSpr(SPR.arm,shxL,shY,tipX,tipY,kb,e);
    }
    ctx.restore();
    return {sprite:true,hand:hand};
  }
  /* C7V6-D4：sprite 缺失=不画+console.warn（旧贝塞尔回退体=11-12否决/11-14 v5重做舍弃的旧样式，活页sprite恒在从不渲染，已整段删除；禁静默画旧体） */
  if(!L1_PERSON_WARNED){L1_PERSON_WARNED=true;console.warn('[props-mech] person_side: sprite 未就绪('+base+')，本帧不绘制（C7V6-D4 已删旧贝塞尔回退体）');}
  return {sprite:false};
};
PROPS.person_side.onLoad=function(cb){L1_PERSON_CBS.push(cb);};

/* sponge_pad: 小车接触海绵（来源 C7V6 exp-road-core.drawSponge；米黄多孔+按压凹陷+标签）
 * (x,y)=车身接触面点（侧挂锚点，海绵中心=锚点+(dir*2-宽半)）；opt.def 0..1 压缩量（物理由页面驱动）；opt.s 车高标度(w0=s*0.17,h0=s*0.32)；opt.dir ±1；opt.label!==false 绘制'海绵'白字
 * 变体白名单: def/s/dir/label
 */
PROPS.sponge_pad=function(ctx,x,y,opt){
  opt=opt||{};
  var d=opt.dir||1,def=opt.def||0,s=opt.s||100;
  var w0=s*0.17,h0=s*0.32;
  var w=w0*(1+def*0.45),h=h0*(1-def*0.55);
  var px=x-w*0.5+d*2,py=y-h/2;
  ctx.save();
  var sg=ctx.createLinearGradient(px,py,px,py+h);
  sg.addColorStop(0,'#fbf0cc');sg.addColorStop(1,'#f6e3a8');
  ctx.fillStyle=sg;l1rr(ctx,px,py,w,h,4);ctx.fill();
  ctx.strokeStyle='#d3b063';ctx.lineWidth=1.5;l1rr(ctx,px,py,w,h,4);ctx.stroke();
  ctx.fillStyle='#e2c988';
  for(var i=0;i<7;i++){
    var hx=px+w*(0.14+((i*37)%72)/100),hy=py+h*(0.14+((i*53)%68)/100);
    ctx.beginPath();ctx.ellipse(hx,hy,1.1+(i%3)*0.55,0.9+(i%2)*0.5,0,0,Math.PI*2);ctx.fill();
  }
  if(def>0.08){
    ctx.strokeStyle='rgba(160,120,50,.5)';ctx.lineWidth=1.4;
    ctx.beginPath();
    ctx.moveTo(px+(d>0?1:w-1),py+h*0.18);
    ctx.quadraticCurveTo(px+(d>0?1:w-1)+d*def*w*0.3,py+h*0.5,px+(d>0?1:w-1),py+h*0.82);
    ctx.stroke();
  }
  if(opt.label!==false){
    ctx.font='600 10px sans-serif';ctx.textAlign='center';ctx.textBaseline='top';
    ctx.shadowColor='rgba(255,255,255,.9)';ctx.shadowBlur=3;ctx.fillStyle='#8a6a20';
    ctx.fillText('海绵',px+w/2,py+h+3);
  }
  ctx.restore();
  return {w:w,h:h,x:px,y:py};
};

/* brake_pedal: 刹车竖直滑轨+踏板滑块（来源 C7V6 exp-road-core.drawBrake；面板+滑槽+刻度松紧+梯形防滑踏板）
 * (x,y)=滑槽顶左（侧挂锚点）；opt.w/h 滑槽面板尺寸；opt.frac 0..1 滑块位置（刹车量物理由页面驱动）；opt.dis 轮滑锁定置灰；opt.valTxt 底部'刹车力 N'行文本；opt.hintTxt 提示行（缺省按dis自动）
 * 变体白名单: w/h/frac/dis/valTxt/hintTxt
 */
PROPS.brake_pedal=function(ctx,x,y,opt){
  opt=opt||{};
  var w=opt.w||68,h=opt.h||160,dis=!!opt.dis;
  var frac=l1clamp(opt.frac||0,0,1);
  var ty0=y+10,th=h-20;
  var ky=ty0+frac*th;
  ctx.save();
  ctx.fillStyle='rgba(255,255,255,.88)';l1rr(ctx,x-10,y-28,w+20,h+66,12);ctx.fill();
  ctx.strokeStyle='rgba(100,116,139,.4)';ctx.lineWidth=1;l1rr(ctx,x-10,y-28,w+20,h+66,12);ctx.stroke();
  ctx.fillStyle='#28323d';ctx.font='700 13px sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';
  ctx.fillText('刹车踏板',x+w/2,y-10);
  if(dis)ctx.globalAlpha=0.35;
  var cx0=x+w/2;
  ctx.fillStyle='#b6c2cf';l1rr(ctx,cx0-8,ty0-4,16,th+8,8);ctx.fill();
  ctx.fillStyle='#8c9bab';l1rr(ctx,cx0-4,ty0,8,th,4);ctx.fill();
  ctx.strokeStyle='rgba(40,50,61,.35)';ctx.lineWidth=1.2;
  ctx.beginPath();ctx.moveTo(cx0-12,ty0);ctx.lineTo(cx0-20,ty0);ctx.moveTo(cx0-12,ty0+th);ctx.lineTo(cx0-20,ty0+th);ctx.stroke();
  ctx.font='600 9px sans-serif';ctx.fillStyle='#6b7885';ctx.textAlign='right';
  ctx.fillText('松',cx0-22,ty0+3);ctx.fillText('紧',cx0-22,ty0+th+3);
  ctx.save();ctx.translate(cx0,ky);
  var scale=w/68;
  var padW=46*scale,padH=34*scale,ins=padW*0.06,pr=padH*0.16;
  var px0=-padW/2,py0=-padH/2;
  var padGrad=ctx.createLinearGradient(0,py0,0,py0+padH);
  padGrad.addColorStop(0,'#f8f9fa');padGrad.addColorStop(0.5,'#e8ebec');padGrad.addColorStop(1,'#c9ced2');
  ctx.beginPath();
  ctx.moveTo(px0+pr,py0);
  ctx.arcTo(px0+padW,py0,px0+padW-ins,py0+padH,pr);
  ctx.arcTo(px0+padW-ins,py0+padH,px0+ins,py0+padH,pr);
  ctx.arcTo(px0+ins,py0+padH,px0,py0,pr);
  ctx.arcTo(px0,py0,px0+padW,py0,pr);
  ctx.closePath();
  ctx.fillStyle=padGrad;ctx.fill();
  ctx.strokeStyle='#3f4650';ctx.lineWidth=2;ctx.stroke();
  var rowH=padH*0.09,vpad=padH*0.15,step=(padH-2*vpad)/5;
  var lcolW=padW*0.42,rcolW=padW*0.30,gap=padW*0.06,lm=(padW-(lcolW+gap+rcolW))/2;
  var lx0=px0+lm,rx0=px0+lm+lcolW+gap;
  ctx.fillStyle='#17181a';
  for(var i=0;i<5;i++){
    var cy=py0+vpad+step*(i+0.5);
    l1rr(ctx,lx0,cy-rowH/2,lcolW,rowH,rowH/2);ctx.fill();
    l1rr(ctx,rx0,cy-rowH/2,rcolW,rowH,rowH/2);ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha=1;
  ctx.fillStyle='#28323d';ctx.font='700 13px sans-serif';ctx.textAlign='center';
  ctx.fillText(opt.valTxt||'',cx0,y+h+16);
  ctx.font='600 9px sans-serif';ctx.fillStyle=dis?'#dc2626':'#6b7885';
  ctx.fillText(opt.hintTxt||(dis?'轮滑锁定=最大':'拖动滑钮=刹车力'),cx0,y+h+30);
  ctx.restore();
  return {x:x,y:y,w:w,h:h,knob:{x:cx0,y:ky}};
};

/* stand_side: 侧视铁架台（来源 C7V6 exp-bench-core.drawStand；底座+立杆+左挑横杆+端环，整体随斜面倾斜）
 * (x,y)=底座底面中心（底面中心锚点）；opt.rh 立杆高 / opt.aw 横杆长 / opt.baseW 底座宽 / opt.tilt 倾斜弧度（内部rotate(-tilt)）
 * 返回 {top立杆顶,hang横杆挂点}；变体白名单: rh/aw/baseW/tilt
 */
PROPS.stand_side=function(ctx,x,y,opt){
  opt=opt||{};
  var rh=opt.rh||260,aw=opt.aw||90,baseW=opt.baseW||180,a=opt.tilt||0;
  ctx.save();ctx.translate(x,y);ctx.rotate(-a);
  ctx.fillStyle='#3f4954';l1rr(ctx,-baseW/2,-9,baseW,18,5);ctx.fill();
  ctx.fillStyle='#5b6672';l1rr(ctx,-baseW/2+10,-14,baseW-20,7,3);ctx.fill();
  ctx.strokeStyle='#5b6672';ctx.lineWidth=14;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(0,-rh);ctx.stroke();
  ctx.strokeStyle='#828d99';ctx.lineWidth=4;
  ctx.beginPath();ctx.moveTo(-3.5,-14);ctx.lineTo(-3.5,-rh+5);ctx.stroke();
  ctx.strokeStyle='#5b6672';ctx.lineWidth=11;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(3,-rh+5);ctx.lineTo(-aw,-rh+5);ctx.stroke();
  ctx.fillStyle='#3f4954';l1circ(ctx,-aw,-rh+5,9);ctx.fill();
  ctx.fillStyle='#828d99';l1circ(ctx,-aw,-rh+5,4);ctx.fill();
  ctx.restore();
  return {top:{x:x-rh*Math.sin(a),y:y-rh*Math.cos(a)},hang:{x:x-rh*Math.sin(a)-aw*Math.cos(a),y:y-rh*Math.cos(a)+aw*Math.sin(a)}};
};

/* weight_cyl: 圆柱钩码（来源 C7V6 exp-bench-core.drawWeights；顶部挂环衔接簧底钩+身印克重；同规格视觉相同）
 * (x,y)=圆柱顶面中心（悬挂件顶锚点，向下绘制）；opt.mass 克重（50/100/150/200/250）；opt.w/h 显式尺寸（页面布局挤压优先，质量比仍由克重定）；缺省按 opt.u 50g基准{w,h}以(mass/50)^(1/3)派生
 * 返回 {w,h,hookTop}；变体白名单: mass/w/h/u
 */
PROPS.weight_cyl=function(ctx,x,y,opt){
  opt=opt||{};
  var mass=opt.mass||50;
  if(mass<=0)return null;
  var w=opt.w,h=opt.h;
  if(w==null||h==null){var u=opt.u||{w:41,h:30},s=Math.pow(mass/50,1/3);w=u.w*s;h=u.h*s;}
  var hr=5,stub=6,ry=w*0.10,yb=y+h;
  var g=ctx.createLinearGradient(x-w/2,0,x+w/2,0);
  g.addColorStop(0,'#e8edf1');g.addColorStop(0.5,'#b9c2ca');g.addColorStop(1,'#87929b');
  var x0=x-w/2,x1=x+w/2;
  ctx.fillStyle=g;ctx.beginPath();
  ctx.moveTo(x0,y);ctx.lineTo(x0,yb);
  ctx.ellipse(x,yb,w/2,ry,0,Math.PI,0,true);
  ctx.lineTo(x1,y);
  ctx.ellipse(x,y,w/2,ry,0,0,Math.PI,true);
  ctx.closePath();ctx.fill();
  ctx.fillStyle='#dfe6ec';ctx.beginPath();ctx.ellipse(x,y,w/2,ry,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#6f7b85';ctx.lineWidth=1;
  ctx.beginPath();ctx.ellipse(x,yb,w/2,ry,0,0,Math.PI);ctx.stroke();
  var cy=y-stub-hr+2;
  ctx.strokeStyle='#5f6b75';ctx.lineWidth=Math.max(1.4,w*0.03);
  ctx.beginPath();ctx.moveTo(x,y+2);ctx.lineTo(x,cy+hr);ctx.stroke();
  ctx.beginPath();ctx.arc(x,cy,hr,0,Math.PI*2);ctx.stroke();
  l1txt(ctx,mass+'g',x,y+h*0.5+1,'#333',Math.max(8,Math.min(13,Math.round(h*0.37))),'center');
  return {w:w,h:h,hookTop:{x:x,y:y-stub}};
};

/* spring_helix: 参数化螺旋弹簧（来源 C7V6 exp-bench-core.helix；P(θ)=(x+sw·sinθ, ya+pitch·θ/2π+e·cosθ)，前后股深度排序：后股压暗+前股高光芯）
 * (x,y)=顶端锚点（悬挂件向下绘制）；opt.ext 伸长量px（底端=y+ext；弹性/塑性弯曲态由页面物理经ext驱动，件本体无状态）；opt.sw 旋半径；opt.color 材质色；opt.k 材质刚度（线宽光泽随k）；opt.turns 匝数默认12
 * 返回 {top,bottom}；变体白名单: ext/sw/color/k/turns
 */
PROPS.spring_helix=function(ctx,x,y,opt){
  opt=opt||{};
  var y0=y,y1=y+(opt.ext==null?120:opt.ext);
  var sw=opt.sw||36,color=opt.color||'#b9c5d1';
  var k=opt.k==null?1:opt.k,turns=opt.turns||12;
  var lead=6;
  var lw=sw*0.07*(0.9+k*0.06),gl=Math.round(10+k*16);
  var ya=y0+lead,yb=y1-lead,span=Math.max(0,yb-ya);
  var e=sw*0.32,pitch=span/turns;
  if(pitch<lw*0.75)pitch=lw*0.75;
  var tt=Math.max(1,span/pitch),thEnd=tt*2*Math.PI;
  var step=Math.min(0.12,1.8/Math.max(sw,1)),N=Math.ceil(thEnd/step);
  function PX(th){return x+sw*Math.sin(th);}
  function PY(th){return ya+pitch*th/(2*Math.PI)+e*Math.cos(th);}
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  ctx.strokeStyle=color;ctx.lineWidth=lw;
  ctx.beginPath();ctx.moveTo(x,y0);ctx.lineTo(PX(0),PY(0));
  ctx.moveTo(PX(thEnd),PY(thEnd));ctx.lineTo(x,y1);ctx.stroke();
  var pts=[],j,th;
  for(j=0;j<=N;j++){th=Math.min(j*step,thEnd);pts.push([PX(th),PY(th),Math.cos(th)>=0]);}
  function strokeRun(run,front){
    if(run.length<2)return;
    ctx.beginPath();ctx.moveTo(run[0][0],run[0][1]);
    for(var z=1;z<run.length;z++)ctx.lineTo(run[z][0],run[z][1]);
    ctx.stroke();
    if(front){
      ctx.strokeStyle=l1shade(color,gl+10);ctx.lineWidth=lw*0.35;
      ctx.beginPath();ctx.moveTo(run[0][0],run[0][1]);
      for(var z2=1;z2<run.length;z2++)ctx.lineTo(run[z2][0],run[z2][1]);
      ctx.stroke();
      ctx.strokeStyle=color;ctx.lineWidth=lw;
    }
  }
  function pass(front){
    var run=[],q;
    ctx.strokeStyle=front?color:l1shade(color,-gl-24);
    ctx.lineWidth=front?lw:lw*0.9;
    for(q=0;q<pts.length;q++){
      if(pts[q][2]===front)run.push(pts[q]);
      else{strokeRun(run,front);run=[];}
    }
    strokeRun(run,front);
  }
  pass(false);pass(true);
  ctx.restore();
  return {top:{x:x,y:y0},bottom:{x:x,y:y1}};
};

/* meter_side: 侧视教材测力计（来源 C7V6 exp-bench-core 参照图sprite本体+参数化覆盖件；全要素：刻度/指针/调零螺丝/吊环/拉杆/挂钩）
 * (x,y)=本体顶面中心（悬挂件顶锚点，向下绘制）；opt.mode='balance' 参照图sprite本体（唯一渲染路径；C7V6-D4 删 mode=spring 程序体整件分支——旧样式11-12否决/11-14舍弃，活页仅balance贴图体在用；img未加载=不画+console.warn，禁静默画旧程序体）；
 * opt.bodyH 本体高；opt.r 读数N；opt.range 量程默认5；opt.flash 超限红闪秒；opt.img 页面已加载Image（可选，避免双图竞态）；opt.blRef 弹簧ext参考高（zoom用，=场景L.BL）
 * 返回 {bodyW,py,hookY,tabTop,ext,ready}；变体白名单: bodyH/r/range/flash/img/blRef
 */
var L1_METER_CBS=[],L1_METER_WARNED=false;
var L1_METER_IMG=new Image();
L1_METER_IMG.onload=function(){L1_METER_CBS.forEach(function(f){try{f()}catch(e){}});};
L1_METER_IMG.src=L1_SPR_BASE+'meter_body.png?v=20261117';
var L1_MB={spring_top:0.3750,strip_top:0.4406,zero:0.4501,five:0.9024,slot_x0:0.4561,slot_x1:0.5501,face_cx:0.4992};
var L1_TAB_WF=0.4777,L1_TAB_HF=0.376,L1_HOLE_YF=0.1418,L1_HOLE_RF=0.074,L1_WIRE_U=649;
function l1meterSlot(hx,bodyW){return {l:hx+(L1_MB.slot_x0-0.5)*bodyW,r:hx+(L1_MB.slot_x1-0.5)*bodyW};}
function l1meterSpring(ctx,hx,top,bodyW,bodyH,py){
  var y0=top+L1_MB.spring_top*bodyH,y1=py-2,sl=l1meterSlot(hx,bodyW);
  var lw=Math.max(1,bodyW*0.012),l=sl.l+lw,r=sl.r-lw,c=(sl.l+sl.r)/2;
  ctx.save();
  ctx.strokeStyle='#4a4a4a';ctx.lineWidth=lw;ctx.lineJoin='round';ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(c,y0);
  if(y1-y0<4)ctx.lineTo(c,Math.max(y0+1,y1));
  else{
    var seg=(y1-y0)/14;
    for(var i=0;i<14;i++)ctx.lineTo(i%2===0?r:l,y0+seg*(i+1));
    ctx.lineTo(c,y1);
  }
  ctx.stroke();ctx.restore();
}
function l1meterRod(ctx,hx,top,bodyW,bodyH,py,ext){
  var tabTop=top+bodyH-0.02*bodyH+ext;
  ctx.save();
  ctx.strokeStyle='#8595a8';ctx.lineWidth=Math.max(1.4,bodyW*0.022);ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(hx,py);ctx.lineTo(hx,tabTop+1);ctx.stroke();
  ctx.restore();
}
function l1meterPointer(ctx,hx,top,bodyW,bodyH,py){
  var sl=l1meterSlot(hx,bodyW),e=0.06*bodyW,th=Math.max(2,bodyH*0.006);
  ctx.save();
  ctx.fillStyle='#d92b2b';ctx.fillRect(sl.l-e,py-th/2,(sl.r-sl.l)+e*2,th);
  ctx.fillStyle='#20242a';ctx.fillRect(hx-0.025*bodyW,py+th/2,0.05*bodyW,0.012*bodyH);
  ctx.restore();
}
function l1meterTabHook(ctx,hx,top,bodyW,bodyH,ext){
  var tabW=L1_TAB_WF*bodyW,tabH=L1_TAB_HF*bodyW;
  var tabTop=top+bodyH-0.02*bodyH+ext,tabX=hx-tabW/2;
  var rb=Math.min(tabW/2,tabH),by=tabTop+tabH,u=bodyW/L1_WIRE_U;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(tabX,tabTop);ctx.lineTo(tabX+tabW,tabTop);
  ctx.lineTo(tabX+tabW,by-rb);
  ctx.arcTo(tabX+tabW,by,tabX+tabW-rb,by,rb);
  ctx.lineTo(tabX+rb,by);
  ctx.arcTo(tabX,by,tabX,by-rb,rb);
  ctx.closePath();
  ctx.fillStyle='rgb(220,218,221)';ctx.fill();
  ctx.fillStyle='rgb(202,200,203)';ctx.fillRect(tabX,tabTop,tabW,tabH*0.12);
  ctx.fillStyle='#fff';l1circ(ctx,hx,tabTop+L1_HOLE_YF*bodyW,L1_HOLE_RF*bodyW);ctx.fill();
  function wire(){
    ctx.beginPath();
    ctx.moveTo(hx,by+4*u);
    ctx.bezierCurveTo(hx-60*u,by+40*u,hx-151*u,by+120*u,hx-151*u,by+178*u);
    ctx.bezierCurveTo(hx-151*u,by+260*u,hx-90*u,by+331*u,hx-32*u,by+331*u);
    ctx.bezierCurveTo(hx+40*u,by+331*u,hx+128*u,by+270*u,hx+128*u,by+208*u);
  }
  ctx.lineCap='round';
  ctx.strokeStyle='#3f3f3f';ctx.lineWidth=0.0123*bodyW;wire();ctx.stroke();
  ctx.strokeStyle='#fff';ctx.lineWidth=0.0062*bodyW;wire();ctx.stroke();
  ctx.restore();
  return by+0.51*bodyW;
}
function l1meterFlash(ctx,hx,top,bodyW,bodyH,flash){
  if(!(flash>0)||Math.floor(flash*10)%2!==0)return;
  ctx.save();ctx.fillStyle='rgba(220,38,38,.28)';
  l1rr(ctx,hx-bodyW/2,top,bodyW,bodyH,8);ctx.fill();ctx.restore();
}
PROPS.meter_side=function(ctx,x,y,opt){
  opt=opt||{};
  var img=opt.img||L1_METER_IMG;
  var ready=img.complete&&img.naturalWidth>0;
  var bodyH=opt.bodyH||260,range=opt.range||5,r=opt.r||0,flash=opt.flash||0;
  var blRef=opt.blRef||bodyH;
  function bwF(bh){return bh*(img.naturalWidth||165)/(img.naturalHeight||800);}
  function extF(bh){return bh*(1-86/blRef)*l1clamp(r,0,range)/range;}
  /* C7V6-D4：sprite 未就绪=不画+console.warn（旧 mode=spring 程序体=舍弃旧样式已整件删除，活页 bench 仅 balance 贴图体在用） */
  if(!ready){
    if(!L1_METER_WARNED){L1_METER_WARNED=true;console.warn('[props-mech] meter_side: meter_body.png 未就绪('+img.src+')，本帧不绘制（C7V6-D4 已删旧spring程序体回退）');}
    return {bodyW:0,py:y,hookY:y,tabTop:null,ext:0,ready:false};
  }
  var bw=bwF(bodyH),e=extF(bodyH);
  ctx.drawImage(img,x-bw/2,y,bw,bodyH);
  var z=y+L1_MB.zero*bodyH,f=y+L1_MB.five*bodyH;
  var py=z+(f-z)*l1clamp(r,0,range)/range;
  l1meterSpring(ctx,x,y,bw,bodyH,py);
  l1meterRod(ctx,x,y,bw,bodyH,py,e);
  l1meterPointer(ctx,x,y,bw,bodyH,py);
  var hookY=l1meterTabHook(ctx,x,y,bw,bodyH,e);
  l1meterFlash(ctx,x,y,bw,bodyH,flash);
  return {bodyW:bw,py:py,hookY:hookY,tabTop:y+bodyH-0.02*bodyH+e,ext:e,ready:true};
};
PROPS.meter_side.IMG=L1_METER_IMG;
PROPS.meter_side.G={MB:L1_MB,TAB_WF:L1_TAB_WF,TAB_HF:L1_TAB_HF,HOLE_YF:L1_HOLE_YF,HOLE_RF:L1_HOLE_RF,WIRE_U:L1_WIRE_U,slot:l1meterSlot};
PROPS.meter_side.onLoad=function(cb){L1_METER_CBS.push(cb);};

/* ================================================================================
 * C8-E1 新增6件第八章「运动和力」实验绘制器材（2026-11-23 器材制作单·阶段3第二件；
 * 造型依据：C8新器材参考sheet-v1.jpg＋设计书块2三段表；v1 目录追加不升版）
 * 断点状态：8/8 全完成（cart_bed/track_slope/rope_marker/person_adult/stop_block/
 * speedo_probe 六器材件在本块；confetti_burst/trace_chart 在 ui-c8.js）——无进行中件
 * 约定同 L1：(x,y)=底面中心锚点；确定性绘制（sin 伪随机，禁内建随机）；
 * 变体白名单=scale/角度/朝向/参数态；代码绘制件不注册 onSprite
 * ================================================================================ */

PROPS.MECH_C8_IDS=['cart_bed','track_slope','rope_marker','person_adult','stop_block','speedo_probe'];
PROPS.MECH_IDS=PROPS.MECH_IDS.concat(PROPS.MECH_C8_IDS);

/* cart_bed: 带开口车斗小车（2.5D侧视+顶面开口投影；车斗可叠 weight_cyl；轮 roll/lock 两态）
 * (x,y)=轮地接触线中心（底面中心锚点）；opt.bed 是否画斗壁(缺省true)；opt.wheels='roll'|'lock'（roll 轮辐随 opt.spin 弧度转=页面按 v/r 积分传入；lock 轮辐归零+红锁定杠）；
 * opt.angle 车姿态弧度(绕锚点,坡上贴切角)；opt.side='flat' 轮着地(接触宽=轮距跨)|'upright' 竖立端放(整体绕锚-90°,接触宽=车身进深)；opt.massKg 斗侧印质量字；opt.scale 倍率
 * 返回 {w,h,wheelR,contactW,spin,mounts:{bed:斗底面中心世界坐标(叠砝码锚)},wheels:[{x,y,r}世界]}；变体白名单: bed/wheels/spin/angle/side/massKg/scale
 */
PROPS.cart_bed=function(ctx,x,y,opt){
  opt=opt||{};
  var sc=opt.scale||1;
  var W=150*sc,wheelR=17*sc,wb=W*0.32;
  var floorT=8*sc,bedH=44*sc,wallT=7*sc,depth=26*sc;
  var upright=opt.side==='upright';
  var ang=(opt.angle||0)+(upright?-Math.PI/2:0);
  var spin=opt.spin||0,lock=opt.wheels==='lock';
  var bedOn=opt.bed!==false;
  var cA=Math.cos(ang),sA=Math.sin(ang);
  function wp(lx,ly){return {x:x+lx*cA-ly*sA,y:y+lx*sA+ly*cA};}
  var fy=-2*wheelR,floorTop=fy-floorT,rimY=floorTop-bedH;
  var dxo=PROPS.P25.dx*depth,dyo=PROPS.P25.dy*depth;
  ctx.save();
  ctx.translate(x,y);ctx.rotate(ang);
  function wheel(wx){
    ctx.fillStyle='#2b2f36';l1circ(ctx,wx,-wheelR,wheelR);ctx.fill();
    ctx.fillStyle='#c7ced6';l1circ(ctx,wx,-wheelR,wheelR*0.5);ctx.fill();
    ctx.save();ctx.translate(wx,-wheelR);ctx.rotate(lock?0:spin);
    ctx.strokeStyle='#6b7684';ctx.lineWidth=Math.max(1.2,wheelR*0.14);
    ctx.beginPath();
    for(var k=0;k<4;k++){var a=k*Math.PI/2;ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*wheelR*0.46,Math.sin(a)*wheelR*0.46);}
    ctx.stroke();ctx.restore();
    ctx.fillStyle='#6b7684';l1circ(ctx,wx,-wheelR,wheelR*0.14);ctx.fill();
    if(lock){
      ctx.strokeStyle='#d92b2b';ctx.lineWidth=Math.max(1.6,wheelR*0.18);ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(wx-wheelR*0.72,-wheelR*1.55);ctx.lineTo(wx+wheelR*0.72,-wheelR*1.55);ctx.stroke();
    }
  }
  wheel(-wb);wheel(wb);
  if(bedOn){
    var kg=wallT/depth;
    ctx.fillStyle='#c9ced6';
    ctx.beginPath();ctx.moveTo(-W/2,rimY);ctx.lineTo(W/2,rimY);ctx.lineTo(W/2+dxo,rimY+dyo);ctx.lineTo(-W/2+dxo,rimY+dyo);ctx.closePath();ctx.fill();
    var hg=ctx.createLinearGradient(0,rimY+dyo,0,rimY);
    hg.addColorStop(0,'#6b211c');hg.addColorStop(1,'#9aa4ae');
    ctx.fillStyle=hg;
    ctx.beginPath();
    ctx.moveTo(-W/2+wallT,rimY+dyo*kg);ctx.lineTo(W/2-wallT,rimY+dyo*kg);
    ctx.lineTo(W/2-wallT+dxo*(1-2*kg),rimY+dyo*(1-kg));ctx.lineTo(-W/2+wallT+dxo*(1-2*kg),rimY+dyo*(1-kg));
    ctx.closePath();ctx.fill();
    var ng=ctx.createLinearGradient(0,rimY,0,fy);
    ng.addColorStop(0,'#d5544a');ng.addColorStop(1,'#a8322c');
    ctx.fillStyle=ng;ctx.fillRect(-W/2,rimY,W,fy-rimY);
    ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(-W/2,rimY+(fy-rimY)*0.14,W,(fy-rimY)*0.14);
    ctx.strokeStyle='rgba(60,20,20,.45)';ctx.lineWidth=1.4;
    ctx.strokeRect(-W/2,rimY,W,fy-rimY);
    ctx.strokeStyle='#8792a0';ctx.lineWidth=1.2;
    ctx.beginPath();ctx.moveTo(-W/2,rimY);ctx.lineTo(-W/2+dxo,rimY+dyo);ctx.lineTo(W/2+dxo,rimY+dyo);ctx.lineTo(W/2,rimY);ctx.stroke();
    if(opt.massKg!=null)l1txt(ctx,opt.massKg+'kg',0,(rimY+fy)/2,'#fff',Math.max(9,11*sc),'center');
  }
  ctx.restore();
  var bedLocal=bedOn?wp(dxo*0.5,floorTop+dyo*0.5):wp(0,floorTop);
  var contactW=upright?(bedH+floorT+2*wheelR):(2*wb+2*wheelR);
  return {w:W,h:bedOn?(fy-rimY):(2*wheelR),wheelR:wheelR,contactW:contactW,spin:spin,
    mounts:{bed:bedLocal},
    wheels:[wp(-wb,-wheelR),wp(wb,-wheelR)].map(function(p){p.r=wheelR;return p;})};
};

/* track_slope: 弧长参数化折线轨道（坡形三预设 concave/deg45/ease＋水平段；H=0 全平；收编 exp-road groundY 内联坡画法入库）
 * (x,y)=轨道地面线中心（底面中心锚点）；表面=实心路基+面线（禁材质色块/名字，材质谱=opt.muSegs 纯参数供页面物理）；
 * 单源几何 PROPS.track_slope.geom(opt)→{pts:[{s,x,y,theta}]≥200采样,length,at(s)}（局部坐标,锚点相对；页面禁自算坡几何）；
 * geom 只存逻辑 H/shape/len（同参记忆化），像素现算；muSegs/H/shape 改即重算
 * 返回 {length,at(s)世界坐标版}；变体白名单: H/shape/muSegs/len
 */
var L1_TRACK_SLAB=12,L1_TRACK_MEMO=null;
function l1trackH(u,H,shape){
  var SF=0.62;
  if(u>=SF)return 0;
  var t=u/SF;
  if(shape==='deg45')return H*(1-t);
  if(shape==='concave')return H*(1-t)*(1-t);
  return H*(1-(t*t*(3-2*t)));
}
PROPS.track_slope=function(ctx,x,y,opt){
  opt=opt||{};
  var g=PROPS.track_slope.geom(opt);
  var pts=g.pts,i;
  ctx.save();ctx.translate(x,y);
  ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);
  for(i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y);
  ctx.lineTo(pts[pts.length-1].x,0);ctx.lineTo(pts[0].x,0);ctx.closePath();
  ctx.fillStyle='#a8b0ba';ctx.fill();
  ctx.strokeStyle='#6b7684';ctx.lineWidth=1;ctx.stroke();
  ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);
  for(i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y);
  ctx.strokeStyle='#3f4650';ctx.lineWidth=4;ctx.lineCap='round';ctx.stroke();
  var segs=opt.muSegs||[];
  ctx.strokeStyle='#6b7684';ctx.lineWidth=2;ctx.lineCap='butt';
  segs.forEach(function(sg){
    var p=g.at(sg.s0);
    var nx=-Math.sin(p.theta),ny=Math.cos(p.theta);
    ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+nx*9,p.y+ny*9);ctx.stroke();
  });
  ctx.restore();
  return {length:g.length,at:function(s){var p=g.at(s);return {x:x+p.x,y:y+p.y,theta:p.theta};}};
};
PROPS.track_slope.geom=function(opt){
  opt=opt||{};
  var H=opt.H||0,shape=opt.shape||'ease',len=opt.len||640;
  var key=H+'|'+shape+'|'+len;
  if(L1_TRACK_MEMO&&L1_TRACK_MEMO.key===key)return L1_TRACK_MEMO.g;
  var N=240,raw=[],i,u;
  for(i=0;i<=N;i++){u=i/N;raw.push({x:-len/2+len*u,y:-(L1_TRACK_SLAB+l1trackH(u,H,shape))});}
  var pts=[],s=0;
  for(i=0;i<=N;i++){
    if(i>0)s+=Math.hypot(raw[i].x-raw[i-1].x,raw[i].y-raw[i-1].y);
    var th=(i<N)?Math.atan2(raw[i+1].y-raw[i].y,raw[i+1].x-raw[i].x)
                :Math.atan2(raw[i].y-raw[i-1].y,raw[i].x-raw[i-1].x);
    pts.push({s:s,x:raw[i].x,y:raw[i].y,theta:th});
  }
  var g={pts:pts,length:s,at:function(ss){
    ss=Math.max(0,Math.min(s,ss));
    var lo=0,hi=N;
    while(lo<hi){var mid=(lo+hi)>>1;if(pts[mid].s<ss)lo=mid+1;else hi=mid;}
    var b=pts[lo],a=pts[Math.max(0,lo-1)];
    var f=(b.s>a.s)?(ss-a.s)/(b.s-a.s):0;
    return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,theta:a.theta+(b.theta-a.theta)*f};
  }};
  L1_TRACK_MEMO={key:key,g:g};
  return g;
};

/* rope_marker: 麻绳+握节+红标（轻绳假设；sheet-v1 左上造型；锚点=红标中心）
 * (x,y)=红标中心（缺省绳水平居中）；opt.len 绳长(缺省320)；opt.ends=[{x,y},{x,y}] 世界坐标两端(给则覆盖len水平缺省)；
 * opt.markerS 0..1 红标弧长位(缺省0.5)；opt.taut 0..1 松↔绷直(静止=1绳直,张力ramp微绷动画页面传)；opt.cut 剪断态=两半各留缺口(两半被拉走由页面积分ends)；opt.cutGap 缺口px
 * 返回 {mounts:{grips:握节世界坐标数组(人物吸附点)},marker:{x,y},ends:[A,B]}；变体白名单: len/ends/markerS/taut/cut/cutGap
 */
PROPS.rope_marker=function(ctx,x,y,opt){
  opt=opt||{};
  var len=opt.len||320;
  var A=opt.ends?opt.ends[0]:{x:x-len/2,y:y};
  var B=opt.ends?opt.ends[1]:{x:x+len/2,y:y};
  var taut=opt.taut==null?1:l1clamp(opt.taut,0,1);
  var m=opt.markerS==null?0.5:l1clamp(opt.markerS,0,1);
  var L=Math.hypot(B.x-A.x,B.y-A.y)||1;
  var ux=(B.x-A.x)/L,uy=(B.y-A.y)/L;
  var nx=-uy,ny=ux;if(ny<0){nx=-nx;ny=-ny;}
  var amp=(1-taut)*L*0.07;
  function pt(t){
    var sag=Math.sin(Math.PI*l1clamp(t,0,1))*amp;
    return {x:A.x+(B.x-A.x)*t+nx*sag,y:A.y+(B.y-A.y)*t+ny*sag};
  }
  function curl(p,dirOut){
    ctx.beginPath();ctx.moveTo(p.x,p.y);
    ctx.quadraticCurveTo(p.x+ux*6*dirOut+nx*14,p.y+ny*14+10,p.x-ux*4*dirOut+nx*26,p.y+ny*26+22);
    ctx.stroke();
  }
  function run(t0,t1){
    var n=Math.max(10,Math.ceil(Math.abs(t1-t0)*28));
    ctx.beginPath();
    for(var i=0;i<=n;i++){var p=pt(t0+(t1-t0)*i/n);if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}
    ctx.stroke();
  }
  ctx.save();
  ctx.strokeStyle='#8a6a3a';ctx.lineWidth=Math.max(3,L*0.013);ctx.lineCap='round';
  var cut=!!opt.cut,gt=(opt.cutGap||16)/L;
  if(!cut){run(0,1);curl(pt(0),-1);curl(pt(1),1);}
  else{run(0,Math.max(0,m-gt));curl(pt(0),-1);run(Math.min(1,m+gt),1);curl(pt(1),1);}
  var grips=[];
  for(var k=0;k<=8;k++)grips.push(pt(k/8));
  ctx.fillStyle='#c9a23f';ctx.strokeStyle='#8a6a3a';ctx.lineWidth=1.4;
  grips.forEach(function(gp){l1circ(ctx,gp.x,gp.y,Math.max(4,L*0.017));ctx.fill();ctx.stroke();});
  var M=pt(m);
  if(!cut){
    var ms=Math.max(9,L*0.045);
    ctx.fillStyle='#d92b2b';
    ctx.beginPath();ctx.moveTo(M.x,M.y-ms);ctx.lineTo(M.x+ms*0.72,M.y);ctx.lineTo(M.x,M.y+ms);ctx.lineTo(M.x-ms*0.72,M.y);ctx.closePath();ctx.fill();
  }
  ctx.restore();
  return {mounts:{grips:grips},marker:M,ends:[A,B]};
};

/* person_adult: 成人矢量人偶（sheet-v1 右上造型·非写实几何·禁搬PhET；体型质量参数=3×person_side男孩）
 * (x,y)=双足地面中心（底面中心锚点）；opt.pose='idle'微呼吸(opt.t相位)|'pull'后倾蹬地|'slip'碎步打滑；opt.team='red'|'blue' 队色；opt.dir 1朝右/-1朝左；opt.scale 倍率(基准高250)
 * 返回 {h,hand:{x,y}世界坐标握手点(绳端吸附),dir}；变体白名单: pose/team/dir/scale/t
 */
PROPS.person_adult=function(ctx,x,y,opt){
  opt=opt||{};
  var sc=opt.scale||1,h=250*sc;
  var dir=opt.dir===-1?-1:1;
  var pose=opt.pose||'idle';
  var col=opt.team==='blue'?'#2f6fd0':'#d43a2f';
  var t=opt.t||0;
  var breath=(pose==='idle')?Math.sin(t*2.2)*h*0.006:0;
  var hipY=-h*0.46,neckY=-h*0.80+breath,headR=h*0.085;
  var lean=0,handX=h*0.06,handY=-h*0.42,hand2X=-h*0.05,hand2Y=-h*0.40;
  var fFoot={x:h*0.10,y:0},bFoot={x:-h*0.12,y:0};
  if(pose==='pull'){lean=0.30;handX=h*0.34;handY=-h*0.62;hand2X=h*0.30;hand2Y=-h*0.58;fFoot={x:h*0.16,y:0};bFoot={x:-h*0.20,y:0};}
  else if(pose==='slip'){lean=0.42;hipY=-h*0.40;neckY=-h*0.74+breath;handX=h*0.30;handY=-h*0.58;hand2X=h*0.26;hand2Y=-h*0.54;fFoot={x:h*0.30,y:0};bFoot={x:-h*0.10,y:0};}
  var neckX=-lean*h*0.22;
  var headC={x:neckX-lean*h*0.06,y:neckY-headR*1.15};
  var kneeF,kneeB;
  if(pose==='slip'){kneeF={x:(fFoot.x)*0.5+h*0.02,y:hipY*0.5};kneeB={x:bFoot.x-h*0.03,y:hipY*0.42};}
  else{kneeF={x:(fFoot.x)/2+h*0.05,y:hipY*0.5};kneeB={x:(bFoot.x)/2-h*0.04,y:hipY*0.5};}
  var lw=h*0.055;
  ctx.save();
  ctx.translate(x,y);ctx.scale(dir,1);
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.strokeStyle=col;ctx.lineWidth=lw;
  ctx.beginPath();ctx.moveTo(0,hipY);ctx.lineTo(kneeB.x,kneeB.y);ctx.lineTo(bFoot.x,bFoot.y);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,hipY);ctx.lineTo(kneeF.x,kneeF.y);ctx.lineTo(fFoot.x,fFoot.y);ctx.stroke();
  ctx.fillStyle=l1shade(col,-70);
  [fFoot,bFoot].forEach(function(ft){ctx.fillRect(ft.x-h*0.03,ft.y-h*0.045,h*0.15,h*0.045);});
  ctx.lineWidth=lw*1.3;
  ctx.beginPath();ctx.moveTo(0,hipY);ctx.lineTo(neckX,neckY);ctx.stroke();
  var shX=neckX*0.9,shY=neckY+h*0.03;
  ctx.globalAlpha=0.8;ctx.lineWidth=lw;
  ctx.beginPath();ctx.moveTo(shX,shY);ctx.lineTo(hand2X,hand2Y);ctx.stroke();
  ctx.globalAlpha=1;
  ctx.beginPath();ctx.moveTo(shX,shY);ctx.lineTo(handX,handY);ctx.stroke();
  ctx.fillStyle=col;l1circ(ctx,headC.x,headC.y,headR);ctx.fill();
  ctx.restore();
  return {h:h,dir:dir,hand:{x:x+dir*handX,y:y+handY}};
};

/* stop_block: 梯形挡块（sheet-v1 左下造型；顶面斜面迎车2.5D；碰撞=页面事件脉冲,件只画本体不变形）
 * (x,y)=底面中心；opt.w 底宽(缺省120)/opt.h 高(缺省90)
 * 返回 {w,h,faceX:迎车斜面底端x}；变体白名单: w/h
 */
PROPS.stop_block=function(ctx,x,y,opt){
  opt=opt||{};
  var w=opt.w||120,h=opt.h||90;
  var dxo=PROPS.P25.dx*h*0.5,dyo=PROPS.P25.dy*h*0.5;
  var tx=-w/2+w*0.45;
  ctx.save();
  ctx.fillStyle='#9aa6b4';
  ctx.beginPath();ctx.moveTo(tx,-h);ctx.lineTo(w/2,-h);ctx.lineTo(w/2+dxo,-h+dyo);ctx.lineTo(tx+dxo,-h+dyo);ctx.closePath();ctx.fill();
  ctx.fillStyle='#6b7684';
  ctx.beginPath();ctx.moveTo(-w/2,0);ctx.lineTo(tx,-h);ctx.lineTo(w/2,-h);ctx.lineTo(w/2,0);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#4b5563';ctx.lineWidth=1.2;ctx.stroke();
  ctx.fillStyle='#3f4650';
  for(var i=0;i<3;i++)l1circ(ctx,w*0.06+i*w*0.14,-h*0.42,Math.max(2.5,w*0.028));ctx.fill();
  ctx.restore();
  return {w:w,h:h,faceX:x-w/2};
};

/* speedo_probe: 测速仪探针（sheet-v1 右下造型；表盘指针∝v＋吸盘座＋探针杆；拖拽吸附轨道s由页面）
 * (x,y)=吸盘底面中心；opt.v 读数(缺省0)；opt.vmax 满量程(缺省2)；opt.hold=true 保留末次读数态=橙环标记；opt.r 表盘半径(缺省46)
 * 指针一阶滞后平滑由页面驱动(件按传入v直画)；返回 {r,frac,needle:{x,y},dial:{x,y}}；变体白名单: v/vmax/hold/r
 */
PROPS.speedo_probe=function(ctx,x,y,opt){
  opt=opt||{};
  var r=opt.r||46;
  var vmax=opt.vmax||2;
  var frac=l1clamp((opt.v||0)/vmax,0,1);
  var cy=-(r*1.75);
  function tickX(sn,rr){return sn*rr;}
  var na=(-120+240*frac)*Math.PI/180;
  var nxp=Math.sin(na),nyp=-Math.cos(na);
  var axp=Math.sin(Math.PI/4),ayp=-Math.cos(Math.PI/4);
  ctx.save();
  ctx.fillStyle='#8fa0b3';
  ctx.fillRect(-r*0.42,-r*0.75,r*0.84,r*0.30);
  ctx.beginPath();ctx.arc(0,-r*0.45,r*0.42,0,Math.PI);ctx.fill();
  ctx.fillStyle='#e8ebef';l1circ(ctx,0,cy,r);ctx.fill();
  ctx.strokeStyle='#3f4650';ctx.lineWidth=Math.max(3,r*0.09);l1circ(ctx,0,cy,r);ctx.stroke();
  ctx.strokeStyle='#5b6672';ctx.lineWidth=Math.max(1.4,r*0.045);
  ctx.beginPath();
  for(var i=0;i<=12;i++){
    var a=(-120+240*i/12)*Math.PI/180;
    var sx=Math.sin(a),cyv=-Math.cos(a);
    ctx.moveTo(tickX(sx,r*0.78),cy+cyv*r*0.78);ctx.lineTo(tickX(sx,r*0.92),cy+cyv*r*0.92);
  }
  ctx.stroke();
  if(opt.hold){
    ctx.strokeStyle='#f08c00';ctx.lineWidth=Math.max(2,r*0.07);
    ctx.beginPath();ctx.arc(0,cy,r*1.10,na-Math.PI/2-0.10,na-Math.PI/2+0.10);ctx.stroke();
  }
  ctx.strokeStyle='#d92b2b';ctx.lineWidth=Math.max(2.4,r*0.07);ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(0,cy);ctx.lineTo(nxp*r*0.74,cy+nyp*r*0.74);ctx.stroke();
  ctx.fillStyle='#3f4650';l1circ(ctx,0,cy,r*0.10);ctx.fill();
  ctx.strokeStyle='#3f4650';ctx.lineWidth=Math.max(2,r*0.05);
  ctx.beginPath();ctx.moveTo(axp*r*0.98,cy+ayp*r*0.98);ctx.lineTo(axp*r*1.5,cy+ayp*r*1.5);ctx.stroke();
  ctx.fillStyle='#e8ebef';l1circ(ctx,axp*r*1.58,cy+ayp*r*1.58,r*0.10);ctx.fill();
  ctx.strokeStyle='#3f4650';ctx.lineWidth=Math.max(1.6,r*0.04);l1circ(ctx,axp*r*1.58,cy+ayp*r*1.58,r*0.10);ctx.stroke();
  ctx.restore();
  return {r:r,frac:frac,needle:{x:x+nxp*r*0.74,y:y+cy+nyp*r*0.74},dial:{x:x,y:y+cy}};
};

})(typeof window !== 'undefined' ? window : globalThis);
