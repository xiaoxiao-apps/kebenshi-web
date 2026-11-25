(function(global){
'use strict';
/* ============================================================
 * ui-c8.js — 第八章「运动和力」UI 共享件 v1（2026-11-23 C8-E1 器材制作单·阶段3第二件）
 * 2件：ConfettiBurst 确定性喝彩粒子 / TraceChart 增量笔迹连续渲染器
 * 断点状态：门2轮2修订（变更单九项·项7 ConfettiBurst 加 opt.region 半屏区域参数已完成；旧点起爆行为不变）
 * 纪律：禁内建随机（sin 伪随机确定性）；TraceChart 禁标记点/禁样条/禁shadow半透明叠笔（D15轮10#5③：实时push数据点列＋每像素列decimation单条1.5px实线polyline）；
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

/* TraceChart: 增量笔迹连续渲染器（数据点列实时push＋每像素列decimation单条实线渲染）
 * create(opt{vmax,smax,tmax,w,h,pad,color})：坐标域 create 时预置不中途跳轴；双轴(x=t 与 x=s)共用同一数据点列（原始坐标存储）
 * push(t,s,v)：实时追加数据点（增量语义·车动即画）；x域生长在此处理
 * draw(ctx,rect,axis)：rect 区画框+网格+轴字（底图层）后把数据点列按每像素列decimation成单条1.5px实线polyline描出
 * polyline(kind)：当前域decimation后笔迹 [{col,t,s,v}]（col=像素列序·严格递增＝每列≤1点·min/max取一）——probe连续性断言用
 * setAxis('t'|'s') / reset() 清点列
 * D9轮5#9：nice-step 刻度——步长 1/2/5×10ⁿ（候选中取格数最接近6者·目标每轴5-7格）；v/t/s 三轴标刻度值＋淡网格＋轴端单位
 * （y顶 v/(m/s)·x末端 t/s 或 s/m）；坐标域仍 create 预置不跳轴（x-max生长除外）
 * D13轮8#3：x域生长——push 时 x-max=max(预置域, ceil(值)) 动态扩（t/s 两轴各自·纵轴v域预置不跳）＋nice-tick底图重算；车出画布笔迹续长
 * D15轮10#5③：防晕重造——数据点列原始坐标存储（域生长只重建底图·旧笔迹层drawImage横比重采样已删＝无重采样糊）；
 * 渲染＝单条1.5px实线polyline（禁shadow/禁半透明叠笔·旧2px圆帽子步逐段叠笔晕带根因已删）；每像素列≤1点（同列min/max取一：取距上一列选值更远者·包络不失真）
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
    /* D9轮5#9 nice-step：1/2/5×10ⁿ 候选中格数(2..12)最接近6者（目标每轴5-7格） */
    function niceStep(range){
      if(!(range>0))return 1;
      var mag=Math.pow(10,Math.floor(Math.log(range)/Math.LN10));
      var best=range/6,bd=1e9;
      for(var k=-1;k<=1;k++){
        var m=mag*Math.pow(10,k),cands=[1,2,5];
        for(var ci=0;ci<3;ci++){
          var st=cands[ci]*m,n=Math.round(range/st);
          if(n<2||n>12)continue;
          var d=Math.abs(n-6);
          if(d<bd||(d===bd&&st<best)){bd=d;best=st;}
        }
      }
      return best;
    }
    function fmtN(v){return String(Math.round(v*1000)/1000);}
    function baseLayer(xLabel,xMax){
      var c=mk(),g=c.getContext('2d');
      g.fillStyle='#ffffff';g.fillRect(0,0,w,h);
      var xs=niceStep(xMax),ys=niceStep(vmax),i,vv,gx,gy;
      /* 淡网格＋刻度值（y轴左对齐·x轴居中） */
      g.font='9px sans-serif';
      for(i=1;(vv=ys*i)<=vmax+1e-9;i++){
        gy=my(vv);
        g.strokeStyle='#e2e8f0';g.lineWidth=1;
        g.beginPath();g.moveTo(pad,gy);g.lineTo(w-pad,gy);g.stroke();
        g.fillStyle='#475569';g.textAlign='right';g.textBaseline='middle';
        g.fillText(fmtN(vv),pad-4,gy);
      }
      for(i=1;(vv=xs*i)<=xMax+1e-9;i++){
        gx=mx(xLabel,vv);
        g.strokeStyle='#e2e8f0';g.lineWidth=1;
        g.beginPath();g.moveTo(gx,pad);g.lineTo(gx,h-pad);g.stroke();
        g.fillStyle='#475569';g.textAlign='center';g.textBaseline='top';
        g.fillText(fmtN(vv),gx,h-pad+4);
      }
      g.strokeStyle='#64748b';g.lineWidth=1.5;
      g.beginPath();g.moveTo(pad,pad);g.lineTo(pad,h-pad);g.lineTo(w-pad,h-pad);g.stroke();
      /* 原点0＋轴端单位（y顶 v/(m/s)·x末端 t/s|s/m） */
      g.fillStyle='#475569';g.font='9px sans-serif';
      g.textAlign='right';g.textBaseline='top';g.fillText('0',pad-4,h-pad+4);
      g.textAlign='left';g.textBaseline='alphabetic';g.fillText('v/(m/s)',pad+2,pad-4);
      g.textAlign='right';g.textBaseline='bottom';g.fillText(xLabel==='t'?'t/s':'s/m',w-pad,h-pad-4);
      return c;
    }
    var baseT=baseLayer('t',tmax),baseS=baseLayer('s',smax);
    var tmaxP=tmax,smaxP=smax;   /* D13轮8#3：预置域存档（生长下限=max(预置,ceil值)·缩不回） */
    var cur='t';
    var pts=[];                  /* D15轮10#5③：数据点列（原始坐标·域生长免重采样） */
    function growX(kind,val){   /* x域生长：越域才扩——底图nice-tick重建（数据点列原始坐标存储·零重采样） */
      var need=Math.ceil(val);
      if(!(need>0))return;
      if(kind==='t'){
        if(need<=tmax)return;
        tmax=Math.max(tmaxP,need);
        baseT=baseLayer('t',tmax);
      }else{
        if(need<=smax)return;
        smax=Math.max(smaxP,need);
        baseS=baseLayer('s',smax);
      }
    }
    /* D15轮10#5③：每像素列decimation——col=round(px)每列只留1点（同列min/max取一：取距上一列选值更远者·首列取max）；返回[{col,t,s,v}] col严格递增 */
    var dcK='',dcN=-1,dcT=0,dcS=0,dcOut=null;
    function decimate(kind){
      if(dcOut&&dcK===kind&&dcN===pts.length&&dcT===tmax&&dcS===smax)return dcOut;
      var cols=[],i,p,c,e;
      for(i=0;i<pts.length;i++){
        p=pts[i];
        c=Math.round(mx(kind,kind==='t'?p.t:p.s));
        if(c<0)c=0;if(c>w)c=w;
        e=cols[c];
        if(!e)cols[c]={col:c,t:p.t,s:p.s,vmin:p.v,vmax:p.v,tmin:p.t,tmax:p.t,smin:p.s,smax:p.s};
        else{
          if(p.v<e.vmin){e.vmin=p.v;e.tmin=p.t;e.smin=p.s;}
          if(p.v>e.vmax){e.vmax=p.v;e.tmax=p.t;e.smax=p.s;}
        }
      }
      var out=[],lastV=null;
      for(i=0;i<cols.length;i++){
        e=cols[i];if(!e)continue;
        var hi=(lastV===null)||Math.abs(e.vmax-lastV)>=Math.abs(e.vmin-lastV);
        out.push({col:e.col,t:hi?e.tmax:e.tmin,s:hi?e.smax:e.smin,v:hi?e.vmax:e.vmin});
        lastV=hi?e.vmax:e.vmin;
      }
      dcK=kind;dcN=pts.length;dcT=tmax;dcS=smax;dcOut=out;
      return out;
    }
    return {
      push:function(t,s,v){
        growX('t',t);growX('s',s);   /* D13轮8#3：先扩域再落点（纵轴v域预置不跳） */
        pts.push({t:t,s:s,v:Math.max(0,Math.min(vmax,v))});
      },
      polyline:function(kind){return decimate(kind==='s'?'s':'t');},
      draw:function(ctx,rect,axis){
        var a=(axis==='t'||axis==='s')?axis:cur;
        ctx.drawImage(a==='t'?baseT:baseS,rect.x,rect.y,rect.w,rect.h);
        var pl=decimate(a);
        if(pl.length<2)return;
        /* D15轮10#5③：单条1.5px实线polyline（禁shadow/禁半透明叠笔；rect≠create尺寸时按比例映射） */
        var sx=rect.w/w,sy=rect.h/h,i,q;
        ctx.save();
        ctx.globalAlpha=1;ctx.shadowBlur=0;ctx.shadowColor='rgba(0,0,0,0)';
        ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.lineJoin='round';ctx.lineCap='round';
        ctx.beginPath();
        for(i=0;i<pl.length;i++){
          q=pl[i];
          var X=rect.x+mx(a,a==='t'?q.t:q.s)*sx,Y=rect.y+my(q.v)*sy;
          if(i===0)ctx.moveTo(X,Y);else ctx.lineTo(X,Y);
        }
        ctx.stroke();
        ctx.restore();
      },
      setAxis:function(a){if(a==='t'||a==='s')cur=a;},
      reset:function(){pts=[];}
    };
  }
};

})(typeof window !== 'undefined' ? window : globalThis);
