(function(global){
'use strict';
/* ============================================================
 * ui-c8.js — 第八章「运动和力」UI 共享件 v1（2026-11-23 C8-E1 器材制作单·阶段3第二件）
 * 2件：ConfettiBurst 确定性喝彩粒子 / TraceChart 增量笔迹连续渲染器
 * 断点状态：门2轮2修订（变更单九项·项7 ConfettiBurst 加 opt.region 半屏区域参数已完成；旧点起爆行为不变）
 * 纪律：禁内建随机（sin 伪随机确定性）；TraceChart 禁标记点/禁样条/禁跑后补画整条折线；
 *       坐标域 create 时预置不中途跳轴；代码绘制件不注册 onSprite；v1 追加不升版
 * ============================================================ */

function c8rand(seed){
  var s=Math.sin(seed*127.1)*43758.5453;
  return s-Math.floor(s);
}
var C8_CONF_COLORS=['#e03131','#f08c00','#ffd43b','#37b24d','#4dabf7','#9440c9'];

/* ConfettiBurst: 确定性 sin 伪随机粒子喝彩（同 t0+seed+now 同画面，可重放）
 * burst(ctx,x,y,t0,seed,opt)：t0=起爆时刻秒（与 opt.now 同时基）；opt.now 缺省 performance.now()/1000；
 * opt.palette='gray'|opt.gray=true 尘土灰模式（slip 碎步尘土）；opt.life 寿命秒(缺省1.2·region态缺省2.5)/opt.count 粒数(42·region态120)/opt.g 重力(520)/opt.scale 倍率
 * 轮2项7：opt.region={x,y,w,h} 半屏矩形区域（赢方半屏浮出彩带≈2.5s淡出；粒子在区域内伪随机分布上浮+下落；页面 overlay 语义 pointer-events:none 由页面承载）；无 region=点起爆旧行为不变
 * 返回 {t,alive}；t>life 不画任何东西 */
global.ConfettiBurst={
  burst:function(ctx,x,y,t0,seed,opt){
    opt=opt||{};
    var now=(opt.now!=null)?opt.now:((global.performance&&global.performance.now)?global.performance.now()/1000:Date.now()/1000);
    var reg=opt.region;
    var life=opt.life||(reg?2.5:1.2),t=now-t0;
    if(t<0||t>life)return {t:t,alive:false};
    var gray=!!(opt.gray||opt.palette==='gray');
    var N=opt.count||(reg?120:42),G=reg?(opt.g||160):(opt.g||520),sc=opt.scale||1;
    for(var i=0;i<N;i++){
      var r1=c8rand(seed*57.31+i*1.7),r2=c8rand(seed*13.77+i*2.3),r3=c8rand(seed*91.13+i*3.9);
      var px,py;
      if(reg){
        /* 半屏区域：出发点区域内伪随机分布（横向铺满·纵向偏下2/3），初速上浮+缓落≈淡出 */
        var r4=c8rand(seed*37.19+i*5.1);
        px=reg.x+r1*reg.w;
        py=reg.y+reg.h*(0.30+r2*0.70);
        var lift=(120+r4*220)*sc;
        px+=(r4-0.5)*90*sc*t;
        py+=Math.sin(t*2.4+r3*6.283)*14*sc-lift*t+0.5*G*t*t;
      }else{
        var ang=-Math.PI/2+(r1-0.5)*Math.PI*1.5;
        var spd=(160+r2*280)*sc;
        px=x+Math.cos(ang)*spd*t;
        py=y+Math.sin(ang)*spd*t+0.5*G*t*t;
      }
      var rot=r3*6.283+t*(r1-0.5)*14;
      var sz=(4+r2*6)*sc*(reg?1.25:1);
      ctx.save();
      ctx.globalAlpha=Math.max(0,1-t/life);
      ctx.translate(px,py);ctx.rotate(rot);
      if(gray){
        var gv=112+Math.round(r3*90);
        ctx.fillStyle='rgb('+gv+','+(gv-4)+','+(gv-10)+')';
      }else{
        ctx.fillStyle=C8_CONF_COLORS[Math.floor(r3*C8_CONF_COLORS.length)%C8_CONF_COLORS.length];
      }
      ctx.fillRect(-sz/2,-sz*0.3,sz,sz*0.6);
      ctx.restore();
    }
    return {t:t,alive:true};
  }
};

/* TraceChart: 增量笔迹连续渲染器（离屏 canvas 层；push 追加子步段、draw 只 blit 层）
 * create(opt{vmax,smax,tmax,w,h,pad,color})：坐标域预置不中途跳轴；双离屏层(x=t 与 x=s)各存笔迹
 * push(t,s,v)：把新子步与上一子步直线段画进两层离屏（连续笔迹，无标记点、无样条、无补画）
 * draw(ctx,rect,axis)：rect 区画框+网格+轴字（底图层）后 blit 所选轴笔迹层；axis 缺省=setAxis 当前
 * setAxis('t'|'s') / reset() 清两层与末点
 */
global.TraceChart={
  create:function(opt){
    opt=opt||{};
    var w=opt.w||320,h=opt.h||220,pad=opt.pad||30;
    var vmax=opt.vmax||1,smax=opt.smax||1,tmax=opt.tmax||10;
    var color=opt.color||'#e03131';
    function mk(){var c=document.createElement('canvas');c.width=w;c.height=h;return c;}
    function mx(kind,val){return pad+(val/(kind==='t'?tmax:smax))*(w-2*pad);}
    function my(v){return h-pad-(v/vmax)*(h-2*pad);}
    function baseLayer(xLabel,xMax){
      var c=mk(),g=c.getContext('2d');
      g.fillStyle='#ffffff';g.fillRect(0,0,w,h);
      g.strokeStyle='#e2e8f0';g.lineWidth=1;
      for(var i=1;i<4;i++){
        var gx=pad+(w-2*pad)*i/4,gy=pad+(h-2*pad)*i/4;
        g.beginPath();g.moveTo(gx,pad);g.lineTo(gx,h-pad);g.stroke();
        g.beginPath();g.moveTo(pad,gy);g.lineTo(w-pad,gy);g.stroke();
      }
      g.strokeStyle='#64748b';g.lineWidth=1.5;
      g.beginPath();g.moveTo(pad,pad);g.lineTo(pad,h-pad);g.lineTo(w-pad,h-pad);g.stroke();
      g.fillStyle='#475569';g.font='10px sans-serif';
      g.textAlign='center';g.textBaseline='top';
      g.fillText('0',pad,h-pad+4);g.fillText(String(xMax),w-pad,h-pad+4);
      g.fillText(xLabel,(pad+w-pad)/2,h-pad+14);
      g.textAlign='right';g.textBaseline='middle';
      g.fillText(String(vmax),pad-4,pad);g.fillText('v',pad-4,pad-12);
      return c;
    }
    var baseT=baseLayer('t',tmax),baseS=baseLayer('s',smax);
    var layT=mk(),layS=mk();
    var cur='t';
    var last=null;
    function strokeLayer(layer,kind,x0,y0,x1,y1){
      var g=layer.getContext('2d');
      g.strokeStyle=color;g.lineWidth=2;g.lineJoin='round';g.lineCap='round';
      g.beginPath();g.moveTo(mx(kind,x0),my(y0));g.lineTo(mx(kind,x1),my(y1));g.stroke();
    }
    return {
      push:function(t,s,v){
        var vt=Math.max(0,Math.min(vmax,v));
        if(last){
          strokeLayer(layT,'t',last.t,last.v,t,vt);
          strokeLayer(layS,'s',last.s,last.v,s,vt);
        }
        last={t:t,s:s,v:vt};
      },
      draw:function(ctx,rect,axis){
        var a=axis||cur;
        ctx.drawImage(a==='t'?baseT:baseS,rect.x,rect.y,rect.w,rect.h);
        ctx.drawImage(a==='t'?layT:layS,rect.x,rect.y,rect.w,rect.h);
      },
      setAxis:function(a){if(a==='t'||a==='s')cur=a;},
      reset:function(){
        layT.getContext('2d').clearRect(0,0,w,h);
        layS.getContext('2d').clearRect(0,0,w,h);
        last=null;
      }
    };
  }
};

})(typeof window !== 'undefined' ? window : globalThis);
