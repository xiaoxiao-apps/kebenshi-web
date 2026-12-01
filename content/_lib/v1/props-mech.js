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
 * 返回 {w,h,hookTop}；变体白名单: mass/w/h/u/thumb（thumb=dock缩略态省挂环·D14轮9#1 append-only）
 */
PROPS.weight_cyl=function(ctx,x,y,opt){
  opt=opt||{};
  var mass=opt.mass||50;
  if(mass<=0)return null;
  /* D14轮9#1 append-only：opt.thumb=器材dock缩略态——省顶部挂环（坐板件不悬挂），体绘制同常规态；返回同构+thumb:true；常规路径零改 */
  if(opt.thumb){
    var tw=opt.w||30,th=opt.h||24;
    var ttry=tw*0.10,tyb=y+th;
    var tg=ctx.createLinearGradient(x-tw/2,0,x+tw/2,0);
    tg.addColorStop(0,'#e8edf1');tg.addColorStop(0.5,'#b9c2ca');tg.addColorStop(1,'#87929b');
    ctx.fillStyle=tg;ctx.beginPath();
    ctx.moveTo(x-tw/2,y);ctx.lineTo(x-tw/2,tyb);
    ctx.ellipse(x,tyb,tw/2,ttry,0,Math.PI,0,true);
    ctx.lineTo(x+tw/2,y);
    ctx.ellipse(x,y,tw/2,ttry,0,0,Math.PI,true);
    ctx.closePath();ctx.fill();
    ctx.fillStyle='#dfe6ec';ctx.beginPath();ctx.ellipse(x,y,tw/2,ttry,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#6f7b85';ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(x,tyb,tw/2,ttry,0,0,Math.PI);ctx.stroke();
    l1txt(ctx,mass+'g',x,y+th*0.5+1,'#333',Math.max(8,Math.min(11,Math.round(th*0.4))),'center');
    return {w:tw,h:th,hookTop:{x:x,y:y},thumb:true};
  }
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
 * D9轮5#8 append-only：opt.orient='h' 横放variant（刻度沿x·文字正立·opt.dir=±1随拉向翻转·(x,y)=本体中轴中心·opt.bodyH=本体长·程序绘制不贴图；默认无orient竖放sprite画法零diff保c7）；
 * 横放variant返回 {bodyW:厚,py:指针x,hookX,hookY,ready:true,orient:'h'}；变体白名单追加: orient/dir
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
  if(opt.orient==='h')return l1meterH(ctx,x,y,opt);   /* D9轮5#8 横放variant（append-only·以下竖放默认段零diff） */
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

/* D9轮5#8 append-only：meter_side 横放variant本体（D11轮7#7重写：竖放同一绘制函数 ctx.rotate(±90°) 真旋转——
 * 造型/刻度/环/钩与竖放sprite完全一致，数字随体转；D10轮6#9程序体横排造型已废）
 * (x,y)=本体中轴中心；opt.bodyH=本体长（横放语义）；opt.dir=+1 环左钩右（左拉·钩朝右）／-1 镜像（右拉·钩朝左）；opt.r/range/flash/blRef/img 同竖放；
 * 实现＝translate(x,y)→rotate(−dir·90°)→在局部(0,−len/2)调竖放默认段（竖放段零改）→钩点/指针局部y变换回世界x；
 * 返回 {bodyW:厚,py:指针世界x,hookX,hookY,ready,orient:'h'}；变体白名单追加: orient/dir
 */
function l1meterH(ctx,x,y,opt){
  var len=opt.bodyH||260,dir=opt.dir===-1?-1:1;
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(-dir*Math.PI/2);   /* dir=+1：竖放"下"转向世界"右"＝环左钩右；dir=-1 镜像 */
  var ret=PROPS.meter_side(ctx,0,-len/2,{r:opt.r,range:opt.range,flash:opt.flash,blRef:opt.blRef||len,img:opt.img,bodyH:len});
  ctx.restore();
  return {bodyW:ret.bodyW||Math.round(len*165/800),py:x+dir*ret.py,hookX:x+dir*ret.hookY,hookY:y,ready:!!ret.ready,orient:'h'};
}

/* ================================================================================
 * C8-E1 新增6件第八章「运动和力」实验绘制器材（2026-11-23 器材制作单·阶段3第二件；
 * 造型依据：C8新器材参考sheet-v1.jpg＋设计书块2三段表；v1 目录追加不升版）
 * 断点状态：门2轮3器材-only修订·件层全完成（变更单-C8-门2轮3·蔡总18:13拍板·场景过审只修器材禁重做场景）：①speedo_probe 去科技感改朴素(#e5e7eb盒+#94a3b8边1px+单色LCD #cbd5e1/#334155·ui.css读数token字体+同色实心三角尖·无渐变无高光无金属·opt{v,vmax,hold,thumb}签名不变)／②rope_marker 废三股sin绞纹主画法→纹理贴条sprite平铺(sprites/c8_rope_hemp_tile.png·seamless横向·透明底·源高24px=ROPE_D基准·逐段drawImage+rotate·缺失=不画+console.warn禁回退矢量绳·升级sprite件注册onSprite/SPRITE_IDS·taut/丝带/剪断/grips/毛边保留)／③人物手绳结合根治摆姿势感：手高标准化常量 GRIP_Y_FRAC_ADULT=0.52/GRIP_Y_FRAC_CHILD=0.78(常量区·×各自H绝对绳高相等)+返回 mounts.hands={x,y}局部坐标双手中心(pull/slip 手高=gripFrac×h·idle不变)；绘制序约定=绳先人后(手盖绳=握持感)；sprite pull/slip 姿由主会话按手高重生成(同名PNG覆盖)；gallery 4卡更新+新增握手结合演示卡；三预览页/场景页零碰(蔡总长期指令)——无进行中件
 * （历史·轮2断点：门2轮2修订九项件层全完成——项1 cart_bed mounts.bed.angle／项2 muSegs默认两组注释契约／项3 speedo_probe电子数显(轮3已朴素化)／项5 C8_ROPE_K单源+毛边／项6 person sprite管线／项8 丝带结+两飘尾）
 * ——cart_bed/track_slope/rope_marker/person_adult/person_child_c8/stop_block/speedo_probe 七器材件在本块；
 * confetti_burst/trace_chart 在 ui-c8.js；F2=门2轮2修订版（变更单九项：件签名扩展 speedo_probe thumb/rope_marker n·personH·personW、cart_bed bed.angle 追加，余接口不变）
 * 约定同 L1：(x,y)=底面中心锚点；确定性绘制（sin 伪随机，禁内建随机）；
 * 变体白名单=scale/角度/朝向/参数态；代码绘制件不注册 onSprite（例外=轮2项6 sprite 件 person_adult/person_child_c8 必须注册 fn.onSprite 就绪钩子）
 * ================================================================================ */

PROPS.MECH_C8_IDS=['cart_bed','track_slope','rope_marker','person_adult','person_child_c8','stop_block','speedo_probe'];
PROPS.MECH_IDS=PROPS.MECH_IDS.concat(PROPS.MECH_C8_IDS);

/* 轮2项5单源常量（C8新件常量区·唯一来源，页面/件禁自算比例）：绳径=人高×0.07、握节间距=人宽×1.2；
 * personH0/personW0=基准小孩尺寸（person_child_c8 缺省 h140，宽≈h×0.32）；绳长自适应人数 opt.n */
PROPS.C8_ROPE_K={dFrac:0.07,gripGapFrac:1.2,personH0:140,personW0:45};

/* D23轮18（蔡总11-26 14:06「人物要渲染不要绘制」）：人物握点单源＝sprite分数常量（主会话实测·禁改）——
 * gripX/gripY=拳心在PNG画布内的分数坐标（左上原点·sprite原生朝右＝红队朝绳结·蓝队页面传dir=-1镜像）；
 * D26轮21项③：成人握点常量重测入库（主会话23:30只取最右拳团重测·禁改）——adult red(0.879,0.538)/blue(0.877,0.533)；child 两队同(0.931,0.315)；
 * GRIP_Y_FRAC＝手上离地高度分数＝1−gripY（逐队由 C8_GRIP 单源派生；旧 GRIP_Y_FRAC_ADULT/CHILD 导出保留＝红队值·gallery旧卡兼容）；
 * 摆放契约（D23）＝人物站地面(x,y)，握点世界y＝y−(1−gripY)×h；页面把握点落绳锚；
 * D25项③儿童比例单源＝childH＝adultH×GRIP_Y_FRAC_ADULT/GRIP_Y_FRAC_CHILD≈0.7036×adultH（禁写死0.62）→儿童握高＝成人红握高→绳via水平共线 */
PROPS.C8_GRIP={
  adult:{red:{x:0.879,y:0.538},blue:{x:0.877,y:0.533}},
  child:{red:{x:0.931,y:0.315},blue:{x:0.931,y:0.315}}
};
PROPS.GRIP_Y_FRAC={
  adult:{red:1-PROPS.C8_GRIP.adult.red.y,blue:1-PROPS.C8_GRIP.adult.blue.y},
  child:{red:1-PROPS.C8_GRIP.child.red.y,blue:1-PROPS.C8_GRIP.child.blue.y}
};
PROPS.GRIP_Y_FRAC_ADULT=PROPS.GRIP_Y_FRAC.adult.red;
PROPS.GRIP_Y_FRAC_CHILD=PROPS.GRIP_Y_FRAC.child.red;
/* D23轮18：人物渲染sprite资产（Seedream生图＋主会话cutout·侧面握绳姿·服装队色烘焙·儿童比例sprite自带·PNG禁改）；
 * aspect＝PNG宽高比（运行时以 naturalWidth/Height 为准·常量＝sprite就绪前摆放计算兜底）；D25项③成人重渲：red=1406/2617·blue=1468/2767 */
PROPS.C8_PERSON_SPR={
  adult:{red:'person_adult_red',blue:'person_adult_blue',aspect:{red:1406/2617,blue:1468/2767}},
  child:{red:'person_child_red',blue:'person_child_blue',aspect:{red:0.51375,blue:0.4625}}
};
/* 人物sprite宽单源（页面定位/命中检测禁自算宽高比）：w＝h×PNG宽高比 */
PROPS.personSpriteW=function(kind,team,h){
  var s=PROPS.C8_PERSON_SPR[kind==='child'?'child':'adult'];
  var tm=(team==='blue')?'blue':'red';
  var img=PROPS.spriteReady(s[tm])?PROPS.img(s[tm]):null;
  return h*(img?(img.naturalWidth/img.naturalHeight):s.aspect[tm]);
};
/* rope_marker 纹理贴条sprite契约（主会话供给）：sprites/c8_rope_hemp_tile.png seamless横向麻绳条·透明底·源高=ROPE_D基准24px；
 * 沿绳路径逐段drawImage+rotate平铺；缺失=不画+console.warn（第27条纪律，禁静默回退旧矢量绳） */
PROPS.C8_ROPE_TILE={id:'c8_rope_hemp_tile',baseH:24};

/* cart_bed: 带斗小卡车（车头驾驶室+开放货斗；2.5D侧视+顶面开口投影；货斗可叠 weight_cyl；轮 roll/lock 两态）
 * (x,y)=轮地接触线中心（底面中心锚点）；opt.bed 是否画斗+车头(缺省true)；opt.wheels='roll'|'lock'（roll 轮辐随 opt.spin 弧度转=页面按 v/r 积分传入；lock 轮辐归零+红锁定杠）；
 * opt.angle 车姿态弧度(绕锚点,坡上贴切角)；opt.side='flat' 轮着地(接触宽=轮距跨)|'upright' 竖立端放(整体绕锚-90°,接触宽=车身进深)；opt.massKg 斗侧印质量字；opt.scale 倍率
 * 造型F1：驾驶室蓝#3b82c4(挡风玻璃斜切+侧窗+门缝+前大灯)+开放货斗钢灰#8d99ae(侧板+尾门+斗内木底#b08968)+底盘+轮毂两轮；
 * 返回 {w,h,wheelR,contactW,spin,mounts:{bed:{x,y,angle}:斗内底板中心世界坐标+车姿态角(叠砝码锚·轮2砝码随斗倾=页面绕bed旋转ctx按angle画,轴向垂直斗底;脱离态由页面判定后回世界竖直),
 *   plateCenter:{x,y,angle}:后拖板跨度中点(C8-D10轮6#11 append-only：排除驾驶室·底盘平板后段跨度[bx0+3sc,bx1]中点·砝码锚新契约；bed=全幅板中保留不改零diff)},wheels:[{x,y,r}世界]}；变体白名单: bed/wheels/spin/angle/side/massKg/scale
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
  var bx0=-W/2,bx1=W*0.04;                 /* 货斗外廓（后） */
  var cabX0=bx1+2*sc,cabX1=W*0.30;         /* 驾驶室 */
  var hoodX1=W/2;                          /* 车头前脸 */
  var roofY=rimY-bedH*0.42,hoodTop=rimY+bedH*0.30;
  ctx.save();
  ctx.translate(x,y);ctx.rotate(ang);
  function wheel(wx){
    ctx.fillStyle='#23272e';l1circ(ctx,wx,-wheelR,wheelR);ctx.fill();
    ctx.strokeStyle='#12151a';ctx.lineWidth=Math.max(1,wheelR*0.10);l1circ(ctx,wx,-wheelR,wheelR*0.82);ctx.stroke();
    var rg=ctx.createRadialGradient(wx-wheelR*0.25,-wheelR-wheelR*0.25,wheelR*0.1,wx,-wheelR,wheelR*0.55);
    rg.addColorStop(0,'#e6ebf0');rg.addColorStop(1,'#98a3ad');
    ctx.fillStyle=rg;l1circ(ctx,wx,-wheelR,wheelR*0.52);ctx.fill();
    ctx.save();ctx.translate(wx,-wheelR);ctx.rotate(lock?0:spin);
    ctx.strokeStyle='#6b7684';ctx.lineWidth=Math.max(1.2,wheelR*0.14);
    ctx.beginPath();
    for(var k=0;k<4;k++){var a=k*Math.PI/2;ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*wheelR*0.46,Math.sin(a)*wheelR*0.46);}
    ctx.stroke();ctx.restore();
    ctx.fillStyle='#5b6672';l1circ(ctx,wx,-wheelR,wheelR*0.15);ctx.fill();
    ctx.fillStyle='#c7ced6';l1circ(ctx,wx,-wheelR,wheelR*0.07);ctx.fill();
    if(lock){
      ctx.strokeStyle='#d92b2b';ctx.lineWidth=Math.max(1.6,wheelR*0.18);ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(wx-wheelR*0.72,-wheelR*1.55);ctx.lineTo(wx+wheelR*0.72,-wheelR*1.55);ctx.stroke();
    }
  }
  wheel(-wb);wheel(wb);
  ctx.fillStyle='#343a43';ctx.fillRect(bx0+3*sc,fy-6*sc,W-6*sc,6*sc);   /* 底盘大梁 */
  if(bedOn){
    var kg=wallT/depth;
    /* 斗内：后壁阴影→木底板（顶面开口投影） */
    var ig=ctx.createLinearGradient(0,rimY+dyo,0,rimY+dyo*kg);
    ig.addColorStop(0,'#5d6672');ig.addColorStop(0.42,'#7d6a55');ig.addColorStop(0.5,'#b08968');ig.addColorStop(1,'#9c7757');
    ctx.fillStyle=ig;
    ctx.beginPath();
    ctx.moveTo(bx0+wallT,rimY+dyo*kg);ctx.lineTo(bx1-wallT,rimY+dyo*kg);
    ctx.lineTo(bx1-wallT+dxo*(1-2*kg),rimY+dyo*(1-kg));ctx.lineTo(bx0+wallT+dxo*(1-2*kg),rimY+dyo*(1-kg));
    ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(80,52,26,.4)';ctx.lineWidth=1;
    for(var pl=1;pl<=2;pl++){
      var pyy=rimY+dyo*kg+(dyo*(1-2*kg))*pl/3;
      ctx.beginPath();ctx.moveTo(bx0+wallT+(dxo*(1-2*kg))*pl/3,pyy);ctx.lineTo(bx1-wallT+(dxo*(1-2*kg))*pl/3,pyy);ctx.stroke();
    }
    /* 斗壁顶面环（钢灰亮） */
    ctx.fillStyle='#b6c1cf';
    ctx.beginPath();
    ctx.moveTo(bx0,rimY);ctx.lineTo(bx1,rimY);ctx.lineTo(bx1+dxo,rimY+dyo);ctx.lineTo(bx0+dxo,rimY+dyo);
    ctx.closePath();
    ctx.moveTo(bx0+wallT,rimY+dyo*kg);ctx.lineTo(bx0+wallT+dxo*(1-2*kg),rimY+dyo*(1-kg));
    ctx.lineTo(bx1-wallT+dxo*(1-2*kg),rimY+dyo*(1-kg));ctx.lineTo(bx1-wallT,rimY+dyo*kg);
    ctx.closePath();ctx.fill('evenodd');
    /* 近侧斗壁（钢灰+竖筋+擦轨） */
    var ng=ctx.createLinearGradient(0,rimY,0,floorTop);
    ng.addColorStop(0,'#9aa6b8');ng.addColorStop(0.5,'#8d99ae');ng.addColorStop(1,'#75819a');
    ctx.fillStyle=ng;ctx.fillRect(bx0,rimY,bx1-bx0,floorTop-rimY);
    ctx.strokeStyle='rgba(255,255,255,.13)';ctx.lineWidth=Math.max(1.4,2.4*sc);
    for(var rb=bx0+10*sc;rb<bx1-6*sc;rb+=16*sc){ctx.beginPath();ctx.moveTo(rb,rimY+4*sc);ctx.lineTo(rb,floorTop-3*sc);ctx.stroke();}
    ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(bx0,rimY+(floorTop-rimY)*0.42,bx1-bx0,(floorTop-rimY)*0.14);
    ctx.strokeStyle='rgba(40,50,66,.5)';ctx.lineWidth=1.3;ctx.strokeRect(bx0,rimY,bx1-bx0,floorTop-rimY);
    ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=1.2;
    ctx.beginPath();ctx.moveTo(bx0,rimY);ctx.lineTo(bx1,rimY);ctx.stroke();
    /* 尾门（后端板+铰链） */
    ctx.fillStyle='#6f7b8d';ctx.fillRect(bx0,rimY,wallT*1.5,floorTop-rimY);
    ctx.fillStyle='#4b5563';
    l1circ(ctx,bx0+wallT*0.75,rimY+(floorTop-rimY)*0.3,Math.max(1.4,1.8*sc));ctx.fill();
    l1circ(ctx,bx0+wallT*0.75,rimY+(floorTop-rimY)*0.75,Math.max(1.4,1.8*sc));ctx.fill();
    if(opt.massKg!=null)l1txt(ctx,opt.massKg+'kg',(bx0+bx1)/2,(rimY+floorTop)/2+2*sc,'#fff',Math.max(9,11*sc),'center');
    /* 驾驶室+车头（蓝） */
    var cg=ctx.createLinearGradient(0,roofY,0,floorTop);
    cg.addColorStop(0,'#4a94d8');cg.addColorStop(0.45,'#3b82c4');cg.addColorStop(1,'#2e6aa4');
    ctx.fillStyle=cg;
    ctx.beginPath();
    ctx.moveTo(cabX0,floorTop);ctx.lineTo(cabX0,roofY+4*sc);
    ctx.quadraticCurveTo(cabX0,roofY,cabX0+4*sc,roofY);
    ctx.lineTo(cabX1,roofY);
    ctx.lineTo(cabX1+9*sc,hoodTop);                     /* 挡风玻璃斜切 */
    ctx.lineTo(hoodX1-3*sc,hoodTop);
    ctx.quadraticCurveTo(hoodX1,hoodTop,hoodX1,floorTop);
    ctx.closePath();ctx.fill();
    /* 顶面投影：车顶+机罩 */
    ctx.fillStyle='#6fb1e8';
    ctx.beginPath();ctx.moveTo(cabX0+2*sc,roofY);ctx.lineTo(cabX1,roofY);ctx.lineTo(cabX1+dxo*0.5,roofY+dyo*0.5);ctx.lineTo(cabX0+2*sc+dxo*0.5,roofY+dyo*0.5);ctx.closePath();ctx.fill();
    ctx.fillStyle='#5ea6e0';
    ctx.beginPath();ctx.moveTo(cabX1+10*sc,hoodTop);ctx.lineTo(hoodX1-2*sc,hoodTop);ctx.lineTo(hoodX1-2*sc+dxo*0.35,hoodTop+dyo*0.35);ctx.lineTo(cabX1+10*sc+dxo*0.35,hoodTop+dyo*0.35);ctx.closePath();ctx.fill();
    /* 挡风玻璃 */
    ctx.strokeStyle='#cfe6f5';ctx.lineWidth=Math.max(3,5.5*sc);ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(cabX1-1*sc,roofY+5*sc);ctx.lineTo(cabX1+7*sc,hoodTop+2*sc);ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=Math.max(1,1.4*sc);
    ctx.beginPath();ctx.moveTo(cabX1+0.5*sc,roofY+6*sc);ctx.lineTo(cabX1+6*sc,hoodTop+2*sc);ctx.stroke();
    /* 侧窗+门缝+把手 */
    var wx0=cabX0+5*sc,wy0=roofY+6*sc,ww=cabX1-cabX0-11*sc,wh=bedH*0.52;
    ctx.fillStyle='#cfe6f5';l1rr(ctx,wx0,wy0,ww,wh,3*sc);ctx.fill();
    ctx.strokeStyle='#2e6aa4';ctx.lineWidth=1.2;l1rr(ctx,wx0,wy0,ww,wh,3*sc);ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=Math.max(1,1.3*sc);
    ctx.beginPath();ctx.moveTo(wx0+ww*0.25,wy0+wh*0.85);ctx.lineTo(wx0+ww*0.6,wy0+wh*0.15);ctx.stroke();
    ctx.strokeStyle='rgba(18,40,70,.55)';ctx.lineWidth=Math.max(1,1.4*sc);
    ctx.beginPath();ctx.moveTo(cabX0+(cabX1-cabX0)*0.55,wy0+wh+3*sc);ctx.lineTo(cabX0+(cabX1-cabX0)*0.55,floorTop-2*sc);ctx.stroke();
    ctx.fillStyle='#dfe6ec';ctx.fillRect(cabX0+(cabX1-cabX0)*0.55+2*sc,wy0+wh+5*sc,6*sc,2.4*sc);
    /* 前大灯+保险杠 */
    ctx.fillStyle='#ffd76a';l1rr(ctx,hoodX1-7*sc,hoodTop+4*sc,5*sc,7*sc,2*sc);ctx.fill();
    ctx.strokeStyle='#b98a00';ctx.lineWidth=1;l1rr(ctx,hoodX1-7*sc,hoodTop+4*sc,5*sc,7*sc,2*sc);ctx.stroke();
    ctx.fillStyle='#4b5563';ctx.fillRect(hoodX1-1.5*sc,floorTop-9*sc,4*sc,9*sc);
    ctx.fillStyle='#4b5563';ctx.fillRect(bx0-2.5*sc,floorTop-8*sc,3.5*sc,8*sc);
    /* 轮拱 */
    ctx.strokeStyle='rgba(24,29,38,.6)';ctx.lineWidth=Math.max(2,2.6*sc);
    [-wb,wb].forEach(function(wx2){ctx.beginPath();ctx.arc(wx2,-wheelR,wheelR*1.22,Math.PI,Math.PI*2);ctx.stroke();});
  }
  ctx.restore();
  var bedLocal=bedOn?wp((bx0+bx1)/2+dxo*0.5,floorTop+dyo*0.5):wp(0,floorTop);
  bedLocal.angle=ang;   /* 轮2项1：砝码随斗倾=页面绕 bed 旋转 angle 后叠画（垂直斗底）；脱离后页面回世界竖直 */
  var plateLocal=wp((bx0+3*sc+bx1)/2,floorTop);   /* C8-D10轮6#11 append-only：mounts.plateCenter=后拖板跨度中点（排除驾驶室·底盘平板后段[bx0+3sc,bx1]中点=-33sc·bed零diff保留） */
  plateLocal.angle=ang;
  var contactW=upright?(bedH+floorT+2*wheelR):(2*wb+2*wheelR);
  return {w:W,h:bedOn?(fy-roofY):(2*wheelR),wheelR:wheelR,contactW:contactW,spin:spin,
    mounts:{bed:bedLocal,plateCenter:plateLocal},
    wheels:[wp(-wb,-wheelR),wp(wb,-wheelR)].map(function(p){p.r=wheelR;return p;})};
};

/* track_slope: 弧长参数化折线轨道（坡形三预设 concave/deg45/ease＋水平段；H=0 全平；收编 exp-road groundY 内联坡画法入库）
 * (x,y)=轨道地面线中心（底面中心锚点）；F1好看路面=沥青面层8px#6b7280+sin细斑点+白路缘线2px+路肩草绿带；
 * 坡段 underside=混凝土护坡墙#9aa5b1+斜hatch；水平段路基=双层土色#b9c2cb/#a8b1bb实心；每1m淡tick(opt.tickPx 像素/米缺省80)；
 * 统一路面无材质色块/名字（μ仅 opt.muSegs 纯参数供页面物理，边界刻痕示分段；轮2项2：页面默认两组=坡段+水平段连续μ，muSegs 数组契约不变）；
 * 单源几何 PROPS.track_slope.geom(opt)→{pts:[{s,x,y,theta}]≥200采样,length,at(s)}（局部坐标,锚点相对；页面禁自算坡几何）；
 * geom 只存逻辑 H/shape/len（同参记忆化），像素现算；muSegs/H/shape 改即重算
 * 返回 {length,at(s)世界坐标版}；变体白名单: H/shape/muSegs/len/tickPx
 * C8-D11轮7#1 append-only：opt.extendLeft＝左端同坡度外推水平px（true＝len）——raw 前插沿首段切向的外推采样点，s=0 落在外推左端；
 * 缺省/0/false 零diff（记忆化 key 含 ext）；变体白名单追加: extendLeft
 * C8-D46轮41项④ append-only：shape 增 'straight45'＝恒45°直坡——水平跨度=H（SFs=clamp(H/len,0.02,0.95)·t=u/SFs·高=H(1-t)）→tanθ≡1＞μ滑杆上限0.8
 * ＝全量程释放即滑（消旧 deg45 固定跨0.62·len 致 tanθ=H/(0.62len)＜μ 的持住死区）；旧 deg45 分支逐字零改（他章/旧卡兼容·记忆化 key 已含 shape 自然隔离）
 * C8-D47轮42项① append-only：shape 增 'straightAng'＝变角直坡（坡度角滑杆页·c8_s1 D47）——opt.run＝坡水平跨度px（页面按两阶段算术单源
 * H(θ)=min(run0·tanθ,H_max)·run(θ)=θ>0?H/tanθ:trackLen 算好传入·库内禁另算角度）；SFa=clamp(run/len,0.02,0.95)·t=u/SFa·高=H(1-t)→tanθ≡H/run 恒角；
 * run 缺省/0 回退 SFa=0.62（非 straightAng 调用零diff）；旧 straight45/deg45 分支逐字保留；变体白名单追加: run（记忆化 key 追加 run）
 */
var L1_TRACK_SLAB=12,L1_TRACK_MEMO=null;
function l1trackH(u,H,shape,len,run){
  if(shape==='straightAng'){var SFa=(run>0&&len>0)?run/len:0.62;SFa=SFa<0.02?0.02:(SFa>0.95?0.95:SFa);return u>=SFa?0:H*(1-u/SFa);}/* D47轮42项①：rise=H·水平跨=SFa·len=run→tanθ≡H/run 恒角（θ由页面 H(θ)/run(θ) 两阶段单源决定） */
  if(shape==='straight45'){var SFs=len>0?H/len:0.62;SFs=SFs<0.02?0.02:(SFs>0.95?0.95:SFs);return u>=SFs?0:H*(1-u/SFs);}/* D46轮41项④：run=SFs·len=H→rise/run=H/H=1→θ恒45°（算术单源·禁另写角度） */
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
  var pts=g.pts,i,p;
  var N=pts.length-1;
  function nrm(pt){return {x:-Math.sin(pt.theta),y:Math.cos(pt.theta)};}
  ctx.save();ctx.translate(x,y);
  /* 坡/平分段：坡段=混凝土护坡墙+斜hatch；水平段=双层土色实心路基+路肩草绿带 */
  var runs=[],cur=null;
  for(i=0;i<=N;i++){
    var steep=Math.abs(pts[i].theta)>0.045;
    if(!cur||cur.steep!==steep){cur={steep:steep,i0:i,i1:i};runs.push(cur);}else cur.i1=i;
  }
  runs.forEach(function(r){
    var a=r.i0,b=r.i1,ax=pts[a].x,bx=pts[b].x;
    ctx.beginPath();ctx.moveTo(ax,pts[a].y);
    for(var k=a+1;k<=b;k++)ctx.lineTo(pts[k].x,pts[k].y);
    ctx.lineTo(bx,0);ctx.lineTo(ax,0);ctx.closePath();
    if(r.steep){
      ctx.fillStyle='#9aa5b1';ctx.fill();
      ctx.save();ctx.clip();
      ctx.strokeStyle='rgba(66,76,88,.30)';ctx.lineWidth=2;
      for(var hx=ax-160;hx<bx+160;hx+=26){ctx.beginPath();ctx.moveTo(hx,14);ctx.lineTo(hx+170,-260);ctx.stroke();}
      ctx.fillStyle='rgba(255,255,255,.10)';ctx.fillRect(ax-4,-40,bx-ax+8,6);
      ctx.restore();
      ctx.strokeStyle='rgba(52,60,70,.45)';ctx.lineWidth=1.2;
      ctx.beginPath();ctx.moveTo(ax,0);ctx.lineTo(ax,pts[a].y);ctx.moveTo(bx,0);ctx.lineTo(bx,pts[b].y);ctx.stroke();
    }else{
      ctx.fillStyle='#b9c2cb';ctx.fill();
      ctx.save();ctx.clip();
      ctx.fillStyle='#a8b1bb';ctx.fillRect(ax-6,-6,bx-ax+12,8);
      ctx.restore();
      if(bx-ax>26){
        ctx.beginPath();
        ctx.moveTo(ax+8,pts[a].y-4.5);ctx.lineTo(bx-8,pts[b].y-4.5);
        ctx.lineTo(bx-8,pts[b].y-10.5);ctx.lineTo(ax+8,pts[a].y-10.5);ctx.closePath();
        ctx.fillStyle='#9ec978';ctx.fill();
        ctx.strokeStyle='rgba(90,130,50,.5)';ctx.lineWidth=1;
        for(var gx=ax+14;gx<bx-10;gx+=13){
          var gh=2.5+(Math.sin(gx*0.7)*0.5+0.5)*2.5;
          ctx.beginPath();ctx.moveTo(gx,pts[a].y-10.5);ctx.lineTo(gx+1.5,pts[a].y-10.5-gh);ctx.stroke();
        }
      }
    }
  });
  /* 沥青面层8px＋sin伪随机细斑点 */
  ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);
  for(i=1;i<=N;i++)ctx.lineTo(pts[i].x,pts[i].y);
  ctx.strokeStyle='#6b7280';ctx.lineWidth=8;ctx.lineCap='round';ctx.stroke();
  for(i=0;i<=N;i+=2){
    p=pts[i];var n0=nrm(p);
    var wob=Math.sin(i*12.9898)*0.6+Math.sin(i*7.13+1.7)*0.4;
    var off=wob*2.6;
    ctx.fillStyle=(i%4<2)?'rgba(255,255,255,.15)':'rgba(18,22,28,.20)';
    ctx.fillRect(p.x+n0.x*off-0.9,p.y+n0.y*off-0.9,1.8,1.8);
  }
  /* 白色路缘线2px（面顶边） */
  ctx.beginPath();
  for(i=0;i<=N;i++){p=pts[i];var n1=nrm(p);var qx=p.x-n1.x*2.8,qy=p.y-n1.y*2.8;if(i===0)ctx.moveTo(qx,qy);else ctx.lineTo(qx,qy);}
  ctx.strokeStyle='#f4f7fa';ctx.lineWidth=2;ctx.lineCap='butt';ctx.stroke();
  /* 每1m淡刻度tick（opt.tickPx 像素/米 缺省80） */
  var tickPx=opt.tickPx||80;
  ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=1;
  for(var s=tickPx;s<g.length-4;s+=tickPx){
    p=g.at(s);var n2=nrm(p);
    ctx.beginPath();ctx.moveTo(p.x+n2.x*0.5,p.y+n2.y*0.5);ctx.lineTo(p.x+n2.x*4.5,p.y+n2.y*4.5);ctx.stroke();
  }
  /* muSegs 边界刻痕（下游契约保留） */
  var segs=opt.muSegs||[];
  ctx.strokeStyle='#6b7684';ctx.lineWidth=2;ctx.lineCap='butt';
  segs.forEach(function(sg){
    var q=g.at(sg.s0);
    var nx=-Math.sin(q.theta),ny=Math.cos(q.theta);
    ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(q.x+nx*9,q.y+ny*9);ctx.stroke();
  });
  ctx.restore();
  return {length:g.length,at:function(s){var p=g.at(s);return {x:x+p.x,y:y+p.y,theta:p.theta};}};
};
PROPS.track_slope.geom=function(opt){
  opt=opt||{};
  var H=opt.H||0,shape=opt.shape||'ease',len=opt.len||640;
  var ext=opt.extendLeft===true?len:(typeof opt.extendLeft==='number'&&opt.extendLeft>0?opt.extendLeft:0);   /* D11轮7#1：左端同坡度外推水平px */
  var run=(typeof opt.run==='number'&&opt.run>0)?opt.run:0;   /* D47轮42项①：straightAng 坡水平跨度px（缺省0＝非straightAng零diff） */
  var key=H+'|'+shape+'|'+len+'|'+ext+'|'+run;
  if(L1_TRACK_MEMO&&L1_TRACK_MEMO.key===key)return L1_TRACK_MEMO.g;
  var N=240,raw=[],i,u;
  for(i=0;i<=N;i++){u=i/N;raw.push({x:-len/2+len*u,y:-(L1_TRACK_SLAB+l1trackH(u,H,shape,len,run))});}/* D46轮41项④：第4参传len（straight45 SFs=H/len 依赖；旧形状签名兼容零diff）；D47轮42项①：第5参传run（straightAng SFa=run/len 依赖） */
  if(ext>0){   /* D11轮7#1 append-only：沿首段切向前插外推点（x线性ext·y同坡度）——s=0在外推左端，禁左端水平shelf */
    var k0=(raw[1].y-raw[0].y)/(raw[1].x-raw[0].x),M=Math.max(1,Math.ceil(ext/(len/N))),pre=[];
    for(i=M;i>=1;i--){var tx=ext*i/M;pre.push({x:raw[0].x-tx,y:raw[0].y-tx*k0});}
    raw=pre.concat(raw);
  }
  var pts=[],s=0,N2=raw.length-1;
  for(i=0;i<=N2;i++){
    if(i>0)s+=Math.hypot(raw[i].x-raw[i-1].x,raw[i].y-raw[i-1].y);
    var th=(i<N2)?Math.atan2(raw[i+1].y-raw[i].y,raw[i+1].x-raw[i].x)
                :Math.atan2(raw[i].y-raw[i-1].y,raw[i].x-raw[i-1].x);
    pts.push({s:s,x:raw[i].x,y:raw[i].y,theta:th});
  }
  var g={pts:pts,length:s,at:function(ss){
    ss=Math.max(0,Math.min(s,ss));
    var lo=0,hi=N2;
    while(lo<hi){var mid=(lo+hi)>>1;if(pts[mid].s<ss)lo=mid+1;else hi=mid;}
    var b=pts[lo],a=pts[Math.max(0,lo-1)];
    var f=(b.s>a.s)?(ss-a.s)/(b.s-a.s):0;
    return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,theta:a.theta+(b.theta-a.theta)*f};
  }};
  L1_TRACK_MEMO={key:key,g:g};
  return g;
};

/* rope_marker: 麻绳+握节+红丝带标（轻绳假设；锚点=丝带结中心）
 * 门2轮3器材修订（蔡总18:13）：废三股sin矢量绞纹主画法→纹理贴条sprite平铺真麻绳质感（sprites/c8_rope_hemp_tile.png·seamless横向麻绳条·透明底·源高=ROPE_D基准24px·主会话供给）；沿绳路径逐段drawImage+rotate平铺；sprite缺失=不画+console.warn（第27条纪律·禁静默回退旧矢量绳·占位也不画）；fn.onSprite就绪钩子+fn.SPRITE_IDS（sprite件必须）
 * 保留：松弛微垂/张紧直(opt.taut)／毛边纤维毛刺／末端卷翘／握节球+吸附点(mounts.grips)／红丝带结+蝴蝶耳+单飘尾(opt.flutter·D25轮20项①)／剪断态(opt.cut/cutGap)；绳径=人高×0.07、握节间距=人宽×1.2 单源=PROPS.C8_ROPE_K(块顶常量区)；opt.n 人数→绳长自适应(缺 len/ends 时)
 * (x,y)=丝带结中心（缺省绳水平居中）；opt.len 绳长(缺省320·给 opt.n 则 n×握距+余量自适应)；opt.ends=[{x,y},{x,y}] 世界坐标两端(给则覆盖len水平缺省)；
 * opt.markerS 0..1 丝带结弧长位(缺省0.5)；opt.taut 0..1 松↔绷直(静止=1绳直,张力ramp微绷动画页面传)；opt.cut 剪断态=两半各留缺口(两半被拉走由页面积分ends)；opt.cutGap 缺口px；
 * opt.flutter 丝带飘尾相位(缺省0·静态预览给常数)；opt.personH/personW 基准人尺寸(缺省 C8_ROPE_K.personH0/personW0)
 * D23轮18 append-only：opt.via=[{x,y}...] 世界坐标途经点列表（人物握点·页面排好x升序）——给则绳路径＝Catmull-Rom平滑polyline
 *   穿过 A→via…→B（taut垂坠旁路）；缺省零diff旧直线+sag路径
 * D25轮20项① append-only：opt.anchors=[{x,y}...] 世界坐标锚位列表（页面传两队每边4锚·绳锚同语言）——给则握节球同款shaded小球只画在anchors位
 *   （等间距旧grips球/via球全删·中段清场零球）、mounts.grips＝anchors；缺省零diff旧行为（gallery/preview不受影响）
 * D26轮21项② anchors 优先级高于 via：给 anchors 则绳路径＝分段（最外红锚x↔最外蓝锚x 锚区恒水平直线 ropeY·永不垂＋绳端↔最外锚x 两尾段 quadratic sag 照旧幅）；
 *   握节球位＝锚 x 处沿绳路径投影（锚区水平→y=ropeY·球永远在绳上·页面 anchors 只传 x 或 {x,y} 皆可）；via 仅在无 anchors 时生效（旧 Catmull-Rom 路径保留零diff）
 * 返回 {mounts:{grips:握节世界坐标数组(人物吸附点·anchors给则=anchors)},marker:{x,y}丝带结,ends:[A,B],pts:采样polyline(D23·探针对齐断言用)}（sprite缺失时几何照返、仅不绘制）；变体白名单: len/n/ends/markerS/taut/cut/cutGap/flutter/personH/personW/via/anchors
 */
PROPS.rope_marker=function(ctx,x,y,opt){
  opt=opt||{};
  var K=PROPS.C8_ROPE_K;
  var pH=opt.personH||K.personH0,pW=opt.personW||K.personW0;
  var gap=pW*K.gripGapFrac;                        /* 握节间距=人宽×1.2 单源 */
  var len=opt.len||(opt.n?opt.n*gap+gap*1.2:320);  /* 绳长自适应人数 */
  var A=opt.ends?opt.ends[0]:{x:x-len/2,y:y};
  var B=opt.ends?opt.ends[1]:{x:x+len/2,y:y};
  var taut=opt.taut==null?1:l1clamp(opt.taut,0,1);
  var m=opt.markerS==null?0.5:l1clamp(opt.markerS,0,1);
  var L=Math.hypot(B.x-A.x,B.y-A.y)||1;
  var ux=(B.x-A.x)/L,uy=(B.y-A.y)/L;
  var nx=-uy,ny=ux;if(ny<0){nx=-nx;ny=-ny;}
  var amp=(1-taut)*L*0.07;
  var lw0=Math.max(2.6,pH*K.dFrac);               /* 绳径=人高×0.07 单源 */
  var fl=opt.flutter||0;
  /* D23轮18：路径几何（与绘制无关·sprite缺失时也须返回）——
   * via 给则 Catmull-Rom 平滑穿过 [A,…via,B]（精确过每个握点）·grips=via；缺省走旧直线+sag·grips=人宽×1.2 间距自适应 */
  var via=(opt.via&&opt.via.length)?opt.via:null;
  var anchors=(opt.anchors&&opt.anchors.length)?opt.anchors:null;
  var pts=[],grips=[],cum=[0],i,j;
  if(anchors){
    /* D26轮21项②：绳路径分段（anchors 优先级高于 via）——
     * 锚区（最外红锚x↔最外蓝锚x）恒水平直线 ropeY（有人无人同·永不垂）＋下垂只留两尾段（绳端↔最外锚x·quadratic sag 照旧幅 amp）；
     * 握节球位＝锚 x 处沿绳自身路径取点（锚 x 皆落在水平锚区→投影 y=ropeY·球永远在绳上·页面 anchors 只传 x 或 {x,y} 件内投影单源） */
    var ropeY=A.y;                                   /* 两端同高（页面 ends 皆 ropeY） */
    var axs=anchors.map(function(a){return a.x;});
    var xMin=Math.min.apply(null,axs),xMax=Math.max.apply(null,axs);
    var c1x=(A.x+xMin)/2,c1y=ropeY+2*amp;            /* 左尾段二次贝塞尔控制点（中点垂下 amp） */
    var c2x=(xMax+B.x)/2,c2y=ropeY+2*amp;            /* 右尾段控制点 */
    var n1=Math.max(8,Math.ceil(Math.abs(xMin-A.x)/6));
    for(i=0;i<=n1;i++){var ta=i/n1,ma=1-ta;pts.push({x:ma*ma*A.x+2*ma*ta*c1x+ta*ta*xMin,y:ma*ma*ropeY+2*ma*ta*c1y+ta*ta*ropeY});}
    var n2=Math.max(8,Math.ceil(Math.abs(xMax-xMin)/6));
    for(i=1;i<=n2;i++){var tb=i/n2;pts.push({x:xMin+(xMax-xMin)*tb,y:ropeY});}
    var n3=Math.max(8,Math.ceil(Math.abs(B.x-xMax)/6));
    for(i=1;i<=n3;i++){var tc=i/n3,mc=1-tc;pts.push({x:mc*mc*xMax+2*mc*tc*c2x+tc*tc*B.x,y:mc*mc*ropeY+2*mc*tc*c2y+tc*tc*ropeY});}
    grips=anchors.map(function(a){return {x:a.x,y:ropeY};});   /* 锚 x∈[xMin,xMax] 水平区→投影 y=ropeY（球永远在绳上） */
  }else if(via){
    var C=[A].concat(via,[B]),J=20;
    for(i=0;i<C.length-1;i++){
      var p0=C[Math.max(0,i-1)],p1=C[i],p2=C[i+1],p3=C[Math.min(C.length-1,i+2)];
      for(j=0;j<J;j++){
        var u=j/J,u2=u*u,u3=u2*u;
        pts.push({
          x:0.5*(2*p1.x+(-p0.x+p2.x)*u+(2*p0.x-5*p1.x+4*p2.x-p3.x)*u2+(-p0.x+3*p1.x-3*p2.x+p3.x)*u3),
          y:0.5*(2*p1.y+(-p0.y+p2.y)*u+(2*p0.y-5*p1.y+4*p2.y-p3.y)*u2+(-p0.y+3*p1.y-3*p2.y+p3.y)*u3)
        });
      }
    }
    pts.push({x:B.x,y:B.y});
    grips=via.map(function(v){return {x:v.x,y:v.y};});
  }else{
    var NS=Math.max(32,Math.ceil(L/6));
    function ptSag(tt){
      var sag=Math.sin(Math.PI*l1clamp(tt,0,1))*amp;
      return {x:A.x+(B.x-A.x)*tt+nx*sag,y:A.y+(B.y-A.y)*tt+ny*sag};
    }
    for(i=0;i<=NS;i++)pts.push(ptSag(i/NS));
    var nG=Math.max(2,Math.round(L/gap)+1);
    for(i=0;i<nG;i++)grips.push(ptSag(i/(nG-1)));
  }
  for(i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));
  var total=cum[cum.length-1]||1;
  function pt(t){                                  /* 弧长分数参数化（tile平铺/毛边/丝带结/握节共用单源） */
    var s=l1clamp(t,0,1)*total;
    var lo=0,hi=cum.length-1;
    while(lo<hi){var mid=(lo+hi)>>1;if(cum[mid]<s)lo=mid+1;else hi=mid;}
    var b=pts[lo],a=pts[Math.max(0,lo-1)];
    var f=(cum[lo]>cum[Math.max(0,lo-1)])?(s-cum[Math.max(0,lo-1)])/(cum[lo]-cum[Math.max(0,lo-1)]):0;
    return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
  }
  function curl(p,dirOut){
    ctx.beginPath();ctx.moveTo(p.x,p.y);
    ctx.quadraticCurveTo(p.x+ux*6*dirOut+nx*lw0,p.y+ny*lw0+lw0*0.7,p.x-ux*3*dirOut+nx*lw0*1.8,p.y+ny*lw0*1.8+lw0*1.5);
    ctx.stroke();
  }
  var cut=!!opt.cut,gt=(opt.cutGap||16)/L;
  var segList=cut?[[0,Math.max(0,m-gt)],[Math.min(1,m+gt),1]]:[[0,1]];
  var M=pt(m);
  ctx.save();
  ctx.lineCap='round';
  /* 轮3主体画法：纹理贴条sprite逐段平铺（drawImage+rotate 沿路径弦段；缺失=不画+warn·禁静默回退矢量绳） */
  var TILE=PROPS.C8_ROPE_TILE;
  var tileImg=PROPS.spriteReady(TILE.id)?PROPS.img(TILE.id):null;
  if(!tileImg){
    if(!C8_ROPE_WARNED){C8_ROPE_WARNED=true;console.warn('[props-mech] rope_marker(门2轮3): 纹理贴条sprite未就绪('+TILE.id+'.png)，本帧绳体不绘制（sprite 唯一绳体画法，矢量绞纹回退已废·禁占位）');}
    ctx.restore();
    return {mounts:{grips:grips},marker:M,ends:[A,B],pts:pts};
  }
  var tH=lw0;                                        /* 绘制绳径=人高×0.07 单源；源高24px等比缩放到位 */
  var tNatH=tileImg.naturalHeight||TILE.baseH;
  var stampW=Math.max(4,tileImg.naturalWidth*(tH/tNatH));
  segList.forEach(function(sg){
    if(sg[1]<=sg[0])return;
    var ns=Math.max(1,Math.ceil((sg[1]-sg[0])*L/stampW));
    for(var i=0;i<ns;i++){
      var t0=sg[0]+(sg[1]-sg[0])*i/ns,t1=sg[0]+(sg[1]-sg[0])*(i+1)/ns;
      var p0=pt(t0),p1=pt(t1);
      var d=Math.hypot(p1.x-p0.x,p1.y-p0.y);
      if(d<0.5)continue;
      ctx.save();
      ctx.translate(p0.x,p0.y);ctx.rotate(Math.atan2(p1.y-p0.y,p1.x-p0.x));
      ctx.drawImage(tileImg,0,-tH/2,d+0.6,tH);       /* +0.6 搭接防段间缝隙 */
      ctx.restore();
    }
  });
  /* 轮2项5毛边：两侧短纤维毛刺（sin伪随机确定性·禁内建随机） */
  segList.forEach(function(sg){
    if(sg[1]<=sg[0])return;
    var nf=Math.max(10,Math.ceil((sg[1]-sg[0])*L/9));
    ctx.strokeStyle='rgba(201,168,106,.5)';ctx.lineWidth=Math.max(0.7,lw0*0.13);
    ctx.beginPath();
    for(var i=0;i<=nf;i++){
      var tf=sg[0]+(sg[1]-sg[0])*i/nf;
      var hsh=Math.sin(i*12.9898+L*0.13)*0.5+Math.sin(i*7.13+2.3)*0.5;
      var side=(i%2===0)?1:-1;
      var pf=pt(tf);
      var hl=lw0*(0.5+0.55*Math.abs(hsh));
      ctx.moveTo(pf.x+nx*side*lw0*0.38,pf.y+ny*side*lw0*0.38);
      ctx.lineTo(pf.x+nx*side*(lw0*0.38+hl)+ux*hsh*2.2,pf.y+ny*side*(lw0*0.38+hl)+uy*hsh*2.2);
    }
    ctx.stroke();
  });
  ctx.strokeStyle='#8a6a3a';ctx.lineWidth=Math.max(2,lw0*0.7);
  curl(pt(0),-1);curl(pt(1),1);
  /* 握节球 shaded（D25项①：anchors给则只画锚位·grips=anchors单源；无anchors＝旧行为：等间距/via逐点） */
  var gr0=Math.max(2.8,lw0*0.42);
  grips.forEach(function(gp){
    var rg=ctx.createRadialGradient(gp.x-gr0*0.35,gp.y-gr0*0.4,gr0*0.15,gp.x,gp.y,gr0);
    rg.addColorStop(0,'#e8c877');rg.addColorStop(0.6,'#c9a23f');rg.addColorStop(1,'#7d5f28');
    ctx.fillStyle=rg;l1circ(ctx,gp.x,gp.y,gr0);ctx.fill();
    ctx.strokeStyle='rgba(60,40,10,.55)';ctx.lineWidth=1;l1circ(ctx,gp.x,gp.y,gr0);ctx.stroke();
  });
  /* 轮2项8红丝带：结+蝴蝶耳+单飘尾（D25轮20项①改单尾·结下方一个尖；判胜=丝带结；M 几何已在绘制前算好） */
  if(!cut){
    var ms=Math.max(8,L*0.038);
    function tail(dx0,phase){
      var tl=ms*1.8,w0=ms*0.44,w1=ms*0.13;
      var wv=Math.sin(fl*2.1+phase)*ms*0.30,wv2=Math.sin(fl*2.6+phase+1.3)*ms*0.36;
      var tg=ctx.createLinearGradient(M.x,M.y,M.x+wv2,M.y+tl);
      tg.addColorStop(0,'#e8443a');tg.addColorStop(1,'#a51d18');
      ctx.fillStyle=tg;
      ctx.beginPath();
      ctx.moveTo(M.x+dx0-w0/2,M.y+ms*0.16);
      ctx.quadraticCurveTo(M.x+dx0+wv*0.6-w0*0.45,M.y+ms*0.95,M.x+dx0+wv2-w1/2,M.y+ms*0.16+tl);
      ctx.lineTo(M.x+dx0+wv2+w1/2,M.y+ms*0.16+tl);
      ctx.quadraticCurveTo(M.x+dx0+wv*0.6+w0*0.45,M.y+ms*0.95,M.x+dx0+w0/2,M.y+ms*0.16);
      ctx.closePath();ctx.fill();
      ctx.strokeStyle='rgba(120,20,16,.45)';ctx.lineWidth=0.8;ctx.stroke();
    }
    tail(0,0);                                    /* D25项①单飘尾（居中一个尖） */
    ctx.strokeStyle='rgba(120,20,16,.5)';ctx.lineWidth=0.9;
    ctx.save();ctx.translate(M.x-ms*0.46,M.y-ms*0.14);ctx.rotate(-0.42);
    ctx.fillStyle='#d92f27';
    ctx.beginPath();ctx.ellipse(0,0,ms*0.40,ms*0.20,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();
    ctx.save();ctx.translate(M.x+ms*0.46,M.y-ms*0.14);ctx.rotate(0.42);
    ctx.fillStyle='#d92f27';
    ctx.beginPath();ctx.ellipse(0,0,ms*0.40,ms*0.20,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();
    var kg2=ctx.createRadialGradient(M.x-ms*0.10,M.y-ms*0.12,ms*0.06,M.x,M.y,ms*0.32);
    kg2.addColorStop(0,'#f0564c');kg2.addColorStop(0.6,'#d92f27');kg2.addColorStop(1,'#8f1a15');
    ctx.fillStyle=kg2;l1circ(ctx,M.x,M.y,ms*0.30);ctx.fill();
    ctx.strokeStyle='rgba(100,14,10,.6)';ctx.lineWidth=1;l1circ(ctx,M.x,M.y,ms*0.30);ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.4)';l1circ(ctx,M.x-ms*0.09,M.y-ms*0.11,ms*0.08);ctx.fill();
  }
  ctx.restore();
  return {mounts:{grips:grips},marker:M,ends:[A,B],pts:pts};
};
/* 轮3：rope_marker 升级为 sprite 件——就绪钩子必须注册（页面/卡置 dirty 重绘）；warn 一次纪律照 person */
var C8_ROPE_WARNED=false;
PROPS.rope_marker.SPRITE_IDS=[PROPS.C8_ROPE_TILE.id];
PROPS.rope_marker.onSprite=function(cb){PROPS.onSprite(PROPS.C8_ROPE_TILE.id,cb);};

/* person_adult / person_child_c8: C8 人物件（D23轮18：程序化canvas绘制废→渲染sprite资产接入·蔡总11-26 14:06「人物要渲染不要绘制」）
 * 资产＝Seedream生图＋主会话cutout（sprites/person_adult_red/blue.png·person_child_red/blue.png·侧面握绳姿·服装队色烘焙·儿童比例sprite自带·PNG禁改）；
 * opt.team='red'|'blue' 选PNG（缺省red·中性灰程序化身体已废）；sprite原生朝右＝红队朝绳结(dir=1)·蓝队页面传 dir=-1 → scaleX(-1)镜像（手脸朝绳结身体后仰）；
 * 握点单源＝PROPS.C8_GRIP sprite分数（D26项③逐队：成人red(0.879,0.538)/blue(0.877,0.533)·儿童(0.931,0.315)两队同·主会话实测禁改）；mounts.hands＝局部坐标(含dir翻转)＝{dir×(gripX−0.5)×w, −(1−gripY)×h}；
 * 摆放契约（D23）＝人物站地面(x,y)、握点世界y＝y−(1−gripY)×h；页面把握点落绳锚、绳走 rope_marker opt.via 平滑polyline穿过每人握点（成人/儿童握高不同→绳自然起伏）；
 * sprite未就绪＝不画＋console.warn一次（sprite唯一人物画法·程序化绘制回退已废·禁占位·几何照返）；fn.SPRITE_IDS＝两队PNG·fn.onSprite(cb)真实sprite就绪钩子（页面/gallery置dirty重绘）；
 * (x,y)=双足地面中心；opt.pose='idle'微呼吸(opt.t相位)|'pull'|'slip'（单一姿渲染资产·pose保留入返回契约·外观无差异）；opt.h 人高(成人缺省250/孩缺省140·页面单源=画布高×0.34/×0.62)；opt.scale 倍率(与h二选一)；opt.ropeD 已废(忽略)；
 * 返回 {sprite:true,h,dir,w,hand世界握点,mounts:{hands},team,pose}；变体白名单: pose/team/dir/h/scale/t
 */
var C8_PERSON_WARNED={adult:false,child:false};
/* 件工厂（D23轮18渲染sprite版）：drawImage 保API签名(ctx,x,y,h,opt)；宽w＝h×PNG宽高比（就绪后natural单源·未就绪兜底aspect常量）；
 * 呼吸=idle 态 y 微平移照旧；mounts.hands＝sprite握点分数×w/h（含dir翻转）；成人3×孩=体重参数（视觉基准高250/140） */
function c8MakePerson(kind,baseH){
  var fn=function(ctx,x,y,opt){
    opt=opt||{};
    var pose=(opt.pose==='pull'||opt.pose==='slip')?opt.pose:'idle';
    var h=opt.h||(baseH*(opt.scale||1));
    var dir=opt.dir===-1?-1:1;
    var team=(opt.team==='blue')?'blue':'red';
    var t=opt.t||0;
    var breath=(pose==='idle')?Math.sin(t*2.2)*h*0.006:0;
    var G=PROPS.C8_GRIP[kind][team];               /* D25项③：握点分数逐队（重渲成人sprite红/蓝微差） */
    var id=PROPS.C8_PERSON_SPR[kind][team];
    var img=PROPS.spriteReady(id)?PROPS.img(id):null;
    var w=PROPS.personSpriteW(kind,team,h);
    if(img){
      ctx.save();
      ctx.translate(x,y-breath);
      ctx.scale(dir,1);                            /* 蓝队 dir=-1 → scaleX镜像（sprite原生朝右＝红队朝绳结） */
      ctx.drawImage(img,-w/2,-h,w,h);
      ctx.restore();
    }else if(!C8_PERSON_WARNED[kind]){
      C8_PERSON_WARNED[kind]=true;
      console.warn('[props-mech] person(D23轮18): 渲染sprite未就绪('+id+'.png)，本帧人物本体不绘制（sprite 唯一人物画法·程序化绘制回退已废·禁占位）');
    }
    var hands={x:dir*(G.x-0.5)*w,y:-(1-G.y)*h};
    return {sprite:true,h:h,dir:dir,w:w,hand:{x:x+hands.x,y:y-breath+hands.y},mounts:{hands:hands},team:team,pose:pose};
  };
  fn.SPRITE_IDS=[PROPS.C8_PERSON_SPR[kind].red,PROPS.C8_PERSON_SPR[kind].blue];
  fn.onSprite=function(cb){fn.SPRITE_IDS.forEach(function(sid){PROPS.onSprite(sid,cb);});};
  return fn;
}
PROPS.person_adult=c8MakePerson('adult',250);
PROPS.person_child_c8=c8MakePerson('child',140);
/* 脚本初始化即预热：轮3麻绳纹理贴条＋D23轮18四张人物渲染sprite（就绪走 fn.onSprite 重绘） */
(function(){
  PROPS.img(PROPS.C8_ROPE_TILE.id);
  ['adult','child'].forEach(function(kd){
    ['red','blue'].forEach(function(tm){PROPS.img(PROPS.C8_PERSON_SPR[kd][tm]);});
  });
})();

/* stop_block: 梯形挡块（sheet-v1 左下造型F1提样；顶面斜面迎车2.5D；碰撞=页面事件脉冲,件只画本体不变形）
 * (x,y)=底面中心；opt.w 底宽(缺省120)/opt.h 高(缺省90)；F1=迎车斜面黄黑hazard条纹+顶面橡胶垫+螺栓shaded
 * 返回 {w,h,faceX:迎车斜面底端x}；变体白名单: w/h
 */
PROPS.stop_block=function(ctx,x,y,opt){
  opt=opt||{};
  var w=opt.w||120,h=opt.h||90;
  var dxo=PROPS.P25.dx*h*0.5,dyo=PROPS.P25.dy*h*0.5;
  var tx=-w/2+w*0.45;
  ctx.save();
  ctx.translate(x,y);
  /* 顶面橡胶垫 */
  ctx.fillStyle='#343b43';
  ctx.beginPath();ctx.moveTo(tx,-h);ctx.lineTo(w/2,-h);ctx.lineTo(w/2+dxo,-h+dyo);ctx.lineTo(tx+dxo,-h+dyo);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=1.4;
  ctx.beginPath();ctx.moveTo(tx,-h);ctx.lineTo(w/2,-h);ctx.stroke();
  ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(tx+dxo,-h+dyo);ctx.lineTo(w/2+dxo,-h+dyo);ctx.stroke();
  /* 正面钢体渐变 */
  var fg=ctx.createLinearGradient(-w/2,0,w/2,-h);
  fg.addColorStop(0,'#5f6b78');fg.addColorStop(0.5,'#7b8794');fg.addColorStop(1,'#697582');
  ctx.fillStyle=fg;
  ctx.beginPath();ctx.moveTo(-w/2,0);ctx.lineTo(tx,-h);ctx.lineTo(w/2,-h);ctx.lineTo(w/2,0);ctx.closePath();ctx.fill();
  /* 迎车斜面黄黑hazard条纹（斜面斜带内竖条纹） */
  ctx.save();
  ctx.beginPath();ctx.moveTo(-w/2,0);ctx.lineTo(tx,-h);ctx.lineTo(w/2,-h);ctx.lineTo(w/2,0);ctx.closePath();ctx.clip();
  var ex=tx-(-w/2),ey=-h-0,el=Math.hypot(ex,ey)||1;
  var eU={x:ex/el,y:ey/el};
  var mV={x:-eU.y,y:eU.x};
  if(mV.x<0){mV.x=-mV.x;mV.y=-mV.y;}
  ctx.beginPath();
  ctx.moveTo(-w/2,0);ctx.lineTo(tx,-h);
  ctx.lineTo(tx+mV.x*h*0.5,-h+mV.y*h*0.5);ctx.lineTo(-w/2+mV.x*h*0.5,mV.y*h*0.5);
  ctx.closePath();ctx.clip();
  var band=w*0.14;
  for(var xx=-w/2,ki=0;xx<w/2;xx+=band*2,ki++){
    ctx.fillStyle='#f2c200';ctx.fillRect(xx,-h-4,band,h+8);
    ctx.fillStyle='#262b33';ctx.fillRect(xx+band,-h-4,band,h+8);
  }
  ctx.fillStyle='rgba(255,255,255,.10)';ctx.fillRect(-w/2,-h,w,h*0.5);
  ctx.restore();
  ctx.strokeStyle='#3d4550';ctx.lineWidth=1.4;
  ctx.beginPath();ctx.moveTo(-w/2,0);ctx.lineTo(tx,-h);ctx.lineTo(w/2,-h);ctx.lineTo(w/2,0);ctx.closePath();ctx.stroke();
  /* 螺栓shaded */
  for(var i=0;i<3;i++){
    var bx2=w*0.06+i*w*0.14,by2=-h*0.42,br=Math.max(2.5,w*0.028);
    var bg=ctx.createRadialGradient(bx2-br*0.35,by2-br*0.4,br*0.15,bx2,by2,br);
    bg.addColorStop(0,'#e6ebf0');bg.addColorStop(0.55,'#9aa5b1');bg.addColorStop(1,'#3f4650');
    ctx.fillStyle=bg;l1circ(ctx,bx2,by2,br);ctx.fill();
    ctx.strokeStyle='rgba(20,25,32,.6)';ctx.lineWidth=1;l1circ(ctx,bx2,by2,br);ctx.stroke();
  }
  ctx.restore();
  return {w:w,h:h,faceX:x-w/2};
};
/* D13轮8#2 append-only：stop_block.faceXAt(y,opt)＝迎车斜面几何单源（绘制段零改）——
 * 返回离底面高度 y(px) 处斜面的局部x偏移（相对底面中心·负＝迎车侧左）；斜面线 (-w/2,0)→(-0.05w,-h) 线性插值；
 * y≤0 clamp 底端 -w/2、y≥h clamp 顶 -0.05w；opt.w/h 缺省同本体 120/90。页面碰撞停止条件＝轮前缘x==faceXAt(轮心高)。 */
PROPS.stop_block.faceXAt=function(y,opt){
  opt=opt||{};
  var w=opt.w||120,h=opt.h||90;
  var f=(h>0)?Math.max(0,Math.min(1,y/h)):0;
  return -w/2+w*0.45*f;
};

/* speedo_probe: 测速徽章（D9轮5#7重设计·蔡总22:03：废枪形/灰盒三竖线——改关于竖直中轴镜像对称徽章：
 * 镜像圆角盒身＋顶中提环(轮廓圆·中轴)＋中央LCD活数字+m/s居中直显(thumb缩略态也显数字·缺省0.0)＋中轴尖底三角定位针；
 * 朴素浅灰语言不变(#e5e7eb体+#94a3b8边1px+#cbd5e1 LCD+#334155墨·字体照ui.css .readout token·无渐变无高光无金属)；
 * 10Hz语义=页面按10Hz喂 opt.v 件直显；opt.hold=橙HOLD字+橙LCD边；超量程OL红字；多实例管理逻辑在页面（thumb源图标→拖出新增·上限6·拖回删除）
 * (x,y)=针尖定位点（吸附轨道 s 的锚）；opt.v 读数直显(缺省0)；opt.vmax 满量程(缺省2)；opt.thumb 缩略源图标态；opt.w 壳宽(缺省92·thumb缺省38)
 * 返回 {w,h,screen:{x,y}LCD中心,tip:{x,y}针尖=锚点,hold,thumb}；变体白名单: v/vmax/hold/thumb/w
 */
PROPS.speedo_probe=function(ctx,x,y,opt){
  opt=opt||{};
  var thumb=!!opt.thumb;
  var w=opt.w||(thumb?38:92);
  var bw=w,bodyH=thumb?w*0.72:w*0.56;
  var vmax=opt.vmax||2,v=opt.v||0,over=v>vmax;
  var ringR=w*0.075,ringCY,r0=ringR*0.66;
  var tipSeg=w*0.30;                              /* 中轴尖底段（针尖→盒底） */
  var boxB=-tipSeg,boxT=boxB-bodyH;               /* 盒底/盒顶（关于中轴对称） */
  ringCY=boxT-r0+1;                               /* 顶中提环（环底缘切盒顶） */
  var scrW=bw*0.78,scrH=bodyH*0.54,scrY=boxT+bodyH*0.16;
  var BODY='#e5e7eb',EDGE='#94a3b8',LCD='#cbd5e1',INK='#334155',HOLD='#f08c00',OVER='#b91c1c';
  var FONT='-apple-system,"PingFang SC",sans-serif'; /* ui.css .readout 读数 token 字体 */
  ctx.save();
  ctx.translate(x,y);
  /* 中轴尖底定位针（同色实心对称三角·吸附轨道 s） */
  ctx.fillStyle=EDGE;
  ctx.beginPath();
  ctx.moveTo(-bw*0.12,boxB);ctx.lineTo(bw*0.12,boxB);ctx.lineTo(0,0);ctx.closePath();ctx.fill();
  /* 镜像盒身（圆角矩形·左右对称·1px边·无渐变无高光无金属） */
  ctx.fillStyle=BODY;l1rr(ctx,-bw/2,boxT,bw,bodyH,bw*0.12);ctx.fill();
  ctx.strokeStyle=EDGE;ctx.lineWidth=1;l1rr(ctx,-bw/2,boxT,bw,bodyH,bw*0.12);ctx.stroke();
  /* 顶中提环（中轴轮廓圆） */
  ctx.strokeStyle=EDGE;ctx.lineWidth=Math.max(1.3,w*0.024);
  l1circ(ctx,0,ringCY,r0);ctx.stroke();
  /* 中央LCD（hold=橙边；数字+m/s 中轴居中直显·thumb态也显数字） */
  ctx.fillStyle=LCD;l1rr(ctx,-scrW/2,scrY,scrW,scrH,2);ctx.fill();
  ctx.strokeStyle=opt.hold?HOLD:EDGE;ctx.lineWidth=1;l1rr(ctx,-scrW/2,scrY,scrW,scrH,2);ctx.stroke();
  var holdTag=!!opt.hold&&!over&&!thumb;
  var dgt=over?'OL':(Math.round(v*10)/10).toFixed(1);
  ctx.textAlign='center';ctx.textBaseline='middle';
  if(holdTag){
    ctx.font='700 '+Math.max(6,Math.round(scrH*0.20))+'px '+FONT;
    ctx.fillStyle=HOLD;
    ctx.fillText('HOLD',0,scrY+scrH*0.17);
  }
  ctx.font='700 '+Math.round(scrH*(thumb?0.52:(holdTag?0.44:0.48)))+'px '+FONT;
  ctx.fillStyle=over?OVER:INK;
  ctx.fillText(dgt,0,scrY+scrH*(holdTag?0.55:0.44));
  ctx.font=Math.max(5,Math.round(scrH*0.21))+'px '+FONT;
  ctx.fillStyle=INK;
  ctx.fillText('m/s',0,scrY+scrH*0.82);
  /* 量程条（框居中对称·thumb省） */
  if(!thumb){
    var barW=scrW,barY=scrY+scrH+bw*0.05;
    ctx.fillStyle=EDGE;l1rr(ctx,-barW/2,barY,barW,bw*0.05,2);ctx.fill();
    ctx.fillStyle=over?OVER:INK;
    l1rr(ctx,-barW/2,barY,barW*l1clamp(v/vmax,0,1),bw*0.05,2);ctx.fill();
  }
  ctx.restore();
  return {w:bw,h:-ringCY+r0+1,screen:{x:x,y:scrY+scrH/2},tip:{x:x,y:y},hold:!!opt.hold,thumb:thumb};
};

})(typeof window !== 'undefined' ? window : globalThis);
