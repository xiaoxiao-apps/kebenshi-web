/* ============================================================================
 * mol-layer.js — C9 实验2「两色分子约束模拟器」air_molecule_layer（D4·2026-12-14·版本戳 20261214C9D4）
 * E2-P8：封闭侧橙 rgba(255,140,0,·)＝盆内液面上方封闭气 / 大气侧蓝 rgba(80,160,255,·)＝外部大气。
 * 布朗运动：每帧速度小幅随机扰动＋位置约束在所属区域内、碰边弹性反弹、禁越界（物理锁⑦蔡总点名）：
 *   封闭侧＝盆内气室矩形−管身线段剔除；大气侧＝画布矩形−装置/控制栏/读数面板剔除矩形（任务书口径：矩形碰撞反弹即可）。
 * 数密度∝该侧气压：大气侧 N=round(N0·p_ext/p0)（增删每帧≤3粒·alpha淡入淡出渐变禁瞬闪·锁⑭）；
 *   封闭侧 N 恒=N0（气室随液柱挤压缩小→密度自然变密）。
 * 指示箭头两态：down＝大气下压盆面（蓝）/ up＝封闭气上托（橙），随净压差切换。
 * 零状态：区域每帧由 core molRegions() 现算传入（红线17零像素缓存）；半径/速度/数量=画布H比例单源由 core 下发。
 * 视觉原创矢量自绘：叠加可视层非自发光主体，随器材走亮底。
 * ========================================================================== */
(function(){
'use strict';
if(window.MOL_LAYER)return;

var SEAL_COL='rgba(255,140,0,', EXT_COL='rgba(80,160,255,'; /* 两色单源（设计书：封闭侧橙/大气侧蓝） */
var SEAL_A=0.72, EXT_A=0.66;      /* 基alpha（叠加层克制·禁盖住读数） */
var REST=0.85;                    /* 碰边弹性反弹恢复系数 */
var MAX_ADD=3;                    /* 每帧增/删粒子上限（滑杆拖动时渐变禁瞬闪） */
var OOB_TOL=1.0;                  /* 越界判定容差 px（浮点毛刺） */

function distSeg(px,py,s){
  var dx=s.bx-s.ax, dy=s.by-s.ay, ll=dx*dx+dy*dy;
  var t=ll<1e-6?0:Math.max(0,Math.min(1,((px-s.ax)*dx+(py-s.ay)*dy)/ll));
  return Math.hypot(px-(s.ax+dx*t),py-(s.ay+dy*t));
}

function MolSys(cfg){
  cfg=cfg||{};
  this.N0=cfg.N0||60;
  this.fade=cfg.fade||6;           /* alpha 追踪速率 1/s */
  this.mols=[];
  this.r=4; this.speed=60;         /* 每帧由 core 按画布H比例下发 */
  this.colors={sealed:SEAL_COL+SEAL_A+')',ext:EXT_COL+EXT_A+')'};
}
MolSys.prototype.setTargets=function(sealed,ext){ this.tgtSeal=sealed; this.tgtExt=ext; };
MolSys.prototype.alive=function(){ return this.mols.length>0; };
MolSys.prototype.reset=function(){ this.mols.length=0; };
MolSys.prototype.counts=function(){ /* 有效粒子＝目标在编且淡入过半（探针⑬口径） */
  var s=0,e=0;
  for(var i=0;i<this.mols.length;i++){ var m=this.mols[i];
    if(m.aTgt===1&&m.a>0.5){ if(m.side==='sealed')s++;else e++; } }
  return {sealed:s,ext:e};
};
function pendingOf(sys,side){
  var n=0;
  for(var i=0;i<sys.mols.length;i++){ var m=sys.mols[i]; if(m.side===side&&m.aTgt===1)n++; }
  return n;
}
/* 出生点：所属区域内拒绝采样（避开管身/剔除矩形）·区域过小返回null下帧再试 */
function randPos(R,side,r){
  if(R.x1-R.x0<2.2*r||R.y1-R.y0<2.2*r)return null;
  for(var k=0;k<36;k++){
    var x=R.x0+r+Math.random()*(R.x1-R.x0-2*r);
    var y=R.y0+r+Math.random()*(R.y1-R.y0-2*r);
    if(side==='sealed'){
      if(R.tube&&distSeg(x,y,R.tube)<R.tube.r+r+1)continue;
      return {x:x,y:y};
    }
    var bad=false;
    for(var j=0;j<R.holes.length;j++){ var h=R.holes[j];
      if(x>h.x0-r-1&&x<h.x1+r+1&&y>h.y0-r-1&&y<h.y1+r+1){bad=true;break;} }
    if(!bad)return {x:x,y:y};
  }
  return null;
}
/* 区域约束：矩形内含（碰边弹性反弹+位置夹取）/ 剔除矩形推出 / 管身线段推出（物理锁⑦） */
function clampRect(m,R){
  if(R.x1-R.x0<2*m.r){ m.x=(R.x0+R.x1)/2; m.vx=Math.abs(m.vx)*REST*(m.vx<0?1:-1); }
  else{
    if(m.x-m.r<R.x0){ m.x=R.x0+m.r; if(m.vx<0)m.vx*=-REST; }
    else if(m.x+m.r>R.x1){ m.x=R.x1-m.r; if(m.vx>0)m.vx*=-REST; }
  }
  if(R.y1-R.y0<2*m.r){ m.y=(R.y0+R.y1)/2; m.vy=Math.abs(m.vy)*REST*(m.vy<0?1:-1); }
  else{
    if(m.y-m.r<R.y0){ m.y=R.y0+m.r; if(m.vy<0)m.vy*=-REST; }
    else if(m.y+m.r>R.y1){ m.y=R.y1-m.r; if(m.vy>0)m.vy*=-REST; }
  }
}
function avoidRect(m,H){
  var l=m.x-(H.x0-m.r), rr=(H.x1+m.r)-m.x, t=m.y-(H.y0-m.r), b=(H.y1+m.r)-m.y;
  if(l>0&&rr>0&&t>0&&b>0){
    var mn=Math.min(l,rr,t,b);
    if(mn===l){ m.x=H.x0-m.r; if(m.vx>0)m.vx*=-REST; }
    else if(mn===rr){ m.x=H.x1+m.r; if(m.vx<0)m.vx*=-REST; }
    else if(mn===t){ m.y=H.y0-m.r; if(m.vy>0)m.vy*=-REST; }
    else{ m.y=H.y1+m.r; if(m.vy<0)m.vy*=-REST; }
  }
}
function avoidSeg(m,s){
  var d=distSeg(m.x,m.y,s);
  var need=s.r+m.r;
  if(d>=need)return;
  var dx=s.bx-s.ax, dy=s.by-s.ay, ll=dx*dx+dy*dy;
  var t=ll<1e-6?0:Math.max(0,Math.min(1,((m.x-s.ax)*dx+(m.y-s.ay)*dy)/ll));
  var px=s.ax+dx*t, py=s.ay+dy*t;
  var ox=m.x-px, oy=m.y-py;
  if(d<1e-6){ ox=1; oy=0; d=1; }
  var nx=ox/d, ny=oy/d;
  m.x=px+nx*need; m.y=py+ny*need;
  var vn=m.vx*nx+m.vy*ny;
  if(vn<0){ m.vx-=(1+REST)*vn*nx; m.vy-=(1+REST)*vn*ny; }
}

MolSys.prototype.step=function(dt,R,opt){
  opt=opt||{};
  if(opt.r)this.r=opt.r;
  if(opt.speed)this.speed=opt.speed;
  var i,m;
  /* 编制调整（每帧≤MAX_ADD·淡入淡出渐变） */
  var ps=pendingOf(this,'sealed'), pe=pendingOf(this,'ext');
  var ts=Math.max(0,this.tgtSeal||0), te=Math.max(0,this.tgtExt||0);
  for(i=0;i<MAX_ADD&&ps<ts;i++,ps++){
    var p=randPos(R.sealed,'sealed',this.r); if(!p)break;
    this.mols.push({side:'sealed',x:p.x,y:p.y,vx:(Math.random()-0.5)*this.speed,vy:(Math.random()-0.5)*this.speed,a:0,aTgt:1});
  }
  for(i=0;i<MAX_ADD&&pe<te;i++,pe++){
    var p2=randPos(R.ext,'ext',this.r); if(!p2)break;
    this.mols.push({side:'ext',x:p2.x,y:p2.y,vx:(Math.random()-0.5)*this.speed,vy:(Math.random()-0.5)*this.speed,a:0,aTgt:1});
  }
  var over=(ps-ts)+(pe-te);
  for(i=this.mols.length-1;i>=0&&over>0&&i>=0;i--){
    m=this.mols[i];
    if(m.aTgt===1&&((m.side==='sealed'&&ps>ts)||(m.side==='ext'&&pe>te))){
      m.aTgt=0; over--;
      if(m.side==='sealed')ps--;else pe--;
    }
  }
  /* 淡出完毕移除 */
  for(i=this.mols.length-1;i>=0;i--){ if(this.mols[i].aTgt===0&&this.mols[i].a<0.02)this.mols.splice(i,1); }
  /* 布朗运动＋区域约束 */
  var lo=this.speed*0.35, hi=this.speed*1.6, jit=this.speed*7*dt;
  for(i=0;i<this.mols.length;i++){
    m=this.mols[i];
    m.r=this.r;   /* 半径单源（core 按画布H下发·约束函数与复检共用） */
    m.a+=(m.aTgt-m.a)*Math.min(1,dt*this.fade);
    m.vx+=(Math.random()-0.5)*jit;
    m.vy+=(Math.random()-0.5)*jit;
    var sp=Math.hypot(m.vx,m.vy);
    if(sp>hi){ m.vx*=hi/sp; m.vy*=hi/sp; }
    else if(sp<lo&&sp>1e-6){ m.vx*=lo/sp; m.vy*=lo/sp; }
    m.x+=m.vx*dt; m.y+=m.vy*dt;
    if(m.side==='sealed'){
      clampRect(m,R.sealed);
      if(R.sealed.tube)avoidSeg(m,R.sealed.tube);
      clampRect(m,R.sealed); /* 管身推出后再夹回气室（顺序保证终态在区域内） */
    }else{
      clampRect(m,R.ext);
      for(var j=0;j<R.ext.holes.length;j++)avoidRect(m,R.ext.holes[j]);
      clampRect(m,R.ext);
    }
  }
};

/* 越界独立几何复检（探针⑪口径：中心点出所属区域/入剔除区/贴管身＝越界） */
MolSys.prototype.checkOOB=function(R){
  var n=0;
  for(var i=0;i<this.mols.length;i++){
    var m=this.mols[i], bad=false;
    if(m.side==='sealed'){
      var S2=R.sealed;
      if(m.x<S2.x0-OOB_TOL||m.x>S2.x1+OOB_TOL||m.y<S2.y0-OOB_TOL||m.y>S2.y1+OOB_TOL)bad=true;
      else if(S2.tube&&distSeg(m.x,m.y,S2.tube)<S2.tube.r-OOB_TOL)bad=true;
    }else{
      var E=R.ext;
      if(m.x<E.x0-OOB_TOL||m.x>E.x1+OOB_TOL||m.y<E.y0-OOB_TOL||m.y>E.y1+OOB_TOL)bad=true;
      else for(var j=0;j<E.holes.length;j++){ var h=E.holes[j];
        if(m.x>h.x0+OOB_TOL&&m.x<h.x1-OOB_TOL&&m.y>h.y0+OOB_TOL&&m.y<h.y1-OOB_TOL){bad=true;break;} }
    }
    if(bad)n++;
  }
  return n;
};

MolSys.prototype.draw=function(ctx){
  for(var i=0;i<this.mols.length;i++){
    var m=this.mols[i];
    if(m.a<=0.01)continue;
    var base=m.side==='sealed'?SEAL_A:EXT_A;
    ctx.fillStyle=(m.side==='sealed'?SEAL_COL:EXT_COL)+(base*m.a).toFixed(3)+')';
    ctx.beginPath(); ctx.arc(m.x,m.y,m.r,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,'+(0.45*m.a).toFixed(3)+')';
    ctx.beginPath(); ctx.arc(m.x-m.r*0.32,m.y-m.r*0.34,m.r*0.32,0,Math.PI*2); ctx.fill();
  }
};

/* 净压差指示箭头（两态：down 大气下压盆面·蓝 / up 封闭气上托·橙·轻脉冲） */
MolSys.prototype.drawArrow=function(ctx,sp){
  var dir=sp.state==='up'?-1:1;
  var s=sp.size*(1+Math.sin(sp.t*3.2)*0.07);
  var col=(sp.state==='up'?SEAL_COL:EXT_COL)+'0.85)';
  var x=sp.x, y=sp.y;
  ctx.save();
  ctx.strokeStyle=col; ctx.fillStyle=col;
  ctx.lineWidth=Math.max(2,s*0.13); ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(x,y-dir*s*0.9); ctx.lineTo(x,y+dir*s*0.42); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x,y+dir*s*0.78);
  ctx.lineTo(x-s*0.30,y+dir*s*0.30);
  ctx.lineTo(x+s*0.30,y+dir*s*0.30);
  ctx.closePath(); ctx.fill();
  ctx.font='600 '+Math.max(10,s*0.36).toFixed(0)+'px sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline=sp.state==='up'?'bottom':'top';
  ctx.fillStyle='rgba(71,85,105,'+(0.85).toFixed(2)+')';
  ctx.fillText(sp.state==='up'?'封闭气上托':'大气下压',x,sp.state==='up'?y-s*1.02:y+s*0.92);
  ctx.restore();
};

window.MOL_LAYER={create:function(cfg){return new MolSys(cfg);}};
})();
