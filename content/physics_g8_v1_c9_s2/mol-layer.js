/* ============================================================================
 * mol-layer.js — C9 实验2「两色分子约束模拟器」air_molecule_layer（R20a·2026-12-21·版本戳 20261221C9R20a·R19a(23-2/23-3)：drawArrow 单根脉冲→六根族整体下移锯齿循环（size 恒定·缩放调制撤·分子编制/布朗/越界逻辑零改）·R20a 零逻辑改动＝戳行跟版）
 * v4 C4 色语义（蔡总已认可·真空=零分子）：蓝=与大气连通 / 橙=封闭气。四编制（pop）：
 *   sb 盆内封闭气（橙·仅盖密封时盆内液面上方·数量恒=N0·气室随液柱挤压缩小→密度自然变密）；
 *   bb 盆内连通气（蓝·盖开时盆内全蓝·数量∝p_ext/p0 随海拔）；
 *   ba 大气侧（蓝·画布矩形−剔除矩形·数量∝p_ext/p0）；
 *   bt 管内气室（蓝·拔塞进气后自管顶口定向涌入→随后布朗化·终态受弯月面→管顶胶囊约束；
 *      塞住时编制=0——管顶真空段=零分子·真空定义禁放任何分子·物理锁⑦硬断言侧）。
 * 布朗运动：每帧速度小幅随机扰动＋位置约束在所属区域内、碰边弹性反弹、禁越界：
 *   盆内＝气室矩形−管身线段剔除；大气＝画布矩形−剔除矩形；管内＝胶囊（径向夹取+轴向端帽）。
 * 增删每编制每帧≤MAX_ADD·alpha淡入淡出渐变禁瞬闪（锁⑭）；盖开合归属切换＝橙/蓝编制交叉淡变。
 * 指示箭头两态（R19a 23-2/23-3 族版）：down＝大气下压盆面（蓝六根）/ up＝封闭气下压（橙六根小·气带内），随净压差切换。
 * 零状态：区域每帧由 core molRegions() 现算传入（红线17零像素缓存）；半径/速度/数量=画布H比例单源由 core 下发。
 * setTargets(t)：S2b 起 t={sb,bb,ba,bt} 目标编制数对象（原 (sealed,ext) 双位参废止·core 两处调用点同步改写）。
 * S2bF（锁⑦稀发挤压竞态修复）：step() 运动循环末追加终局投影 post-pass——与 checkOOB 共用同源谓词 oobBad，
 *   bad 粒子交替投影≤4轮，仍 bad 用 randPos/spawnTube 重定位（保 vx/vy/a/aTgt）→ step 返回后 checkOOB(R)=0 确定性成立。
 * 视觉原创矢量自绘：叠加可视层非自发光主体，随器材走亮底。
 * ========================================================================== */
(function(){
'use strict';
if(window.MOL_LAYER)return;

var SEAL_COL='rgba(255,140,0,', EXT_COL='rgba(80,160,255,'; /* 两色单源（v4：橙=封闭气/蓝=连通大气） */
var SEAL_A=0.72, EXT_A=0.66;      /* 基alpha（叠加层克制·禁盖住读数） */
var REST=0.85;                    /* 碰边弹性反弹恢复系数 */
var MAX_ADD=3;                    /* 每编制每帧增/删粒子上限（滑杆拖动/涌入时渐变禁瞬闪） */
var OOB_TOL=1.0;                  /* 越界判定容差 px（浮点毛刺） */
var POPS=['sb','bb','ba','bt'];   /* 编制键单源（盆内橙/盆内蓝/大气蓝/管内蓝） */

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
  this.tgt={sb:0,bb:0,ba:0,bt:0};
  this.colors={sealed:SEAL_COL+SEAL_A+')',ext:EXT_COL+EXT_A+')'};
}
MolSys.prototype.setTargets=function(t){ /* S2b：t={sb,bb,ba,bt}（core molTargets() 单源下发） */
  t=t||{};
  for(var i=0;i<POPS.length;i++){ var k=POPS[i]; this.tgt[k]=Math.max(0,t[k]||0); }
};
MolSys.prototype.alive=function(){ return this.mols.length>0; };
MolSys.prototype.reset=function(){ this.mols.length=0; };
MolSys.prototype.counts=function(){ /* 有效粒子＝目标在编且淡入过半（探针⑬口径·按颜色计：sealed=橙/ext=蓝） */
  var s=0,e=0;
  for(var i=0;i<this.mols.length;i++){ var m=this.mols[i];
    if(m.aTgt===1&&m.a>0.5){ if(m.col==='seal')s++;else e++; } }
  return {sealed:s,ext:e};
};
MolSys.prototype.sideCounts=function(){ /* S2b 探针取证：按编制细分计数＋橙侧alpha和（过渡渐变禁瞬闪断言用） */
  var o={basinOrange:0,basinBlue:0,atmosBlue:0,tubeBlue:0,sealAlpha:0};
  for(var i=0;i<this.mols.length;i++){ var m=this.mols[i];
    if(m.col==='seal')o.sealAlpha+=m.a;
    if(m.aTgt!==1||m.a<=0.5)continue;
    if(m.pop==='sb')o.basinOrange++;
    else if(m.pop==='bb')o.basinBlue++;
    else if(m.pop==='ba')o.atmosBlue++;
    else o.tubeBlue++; }
  o.sealAlpha=+o.sealAlpha.toFixed(2);
  return o;
};
function pendingOf(sys,pop){
  var n=0;
  for(var i=0;i<sys.mols.length;i++){ var m=sys.mols[i]; if(m.pop===pop&&m.aTgt===1)n++; }
  return n;
}
function regionOf(pop){ return pop==='ba'?'ext':(pop==='bt'?'tube':'sealed'); }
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
/* bt 涌入出生点（v4 C4）：管顶口内侧·初速=轴向指向弯月面（定向涌入感·随后布朗化接管）·胶囊过短返回null */
function spawnTube(R,r,speed){
  var C=R.tube; if(!C)return null;
  var dx=C.ax-C.bx, dy=C.ay-C.by, ll=Math.hypot(dx,dy);
  if(ll<3*r)return null;
  var ux=dx/ll, uy=dy/ll;                  /* 管顶口→弯月面 单位向量 */
  var rr=Math.max(C.r-r,1);
  var along=r*0.6+Math.random()*rr*0.8;
  var perp=(Math.random()-0.5)*rr*0.9;
  var v0=speed*(0.9+Math.random()*0.5);
  return {x:C.bx+ux*along-uy*perp, y:C.by+uy*along+ux*perp,
    vx:ux*v0+(Math.random()-0.5)*speed*0.25, vy:uy*v0+(Math.random()-0.5)*speed*0.25};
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
/* 管内胶囊约束（S2b bt）：到轴线段距离≤C.r−m.r（含两端球帽）·径向外推+法向速度反弹（液柱回落时区域连续扩张） */
function clampCapsule(m,C){
  var dx=C.bx-C.ax, dy=C.by-C.ay, ll=dx*dx+dy*dy;
  var t=ll<1e-6?0:Math.max(0,Math.min(1,((m.x-C.ax)*dx+(m.y-C.ay)*dy)/ll));
  var px=C.ax+dx*t, py=C.ay+dy*t;
  var ox=m.x-px, oy=m.y-py, d=Math.hypot(ox,oy);
  var need=Math.max(C.r-m.r,0.5);
  if(d<=need)return;
  if(d<1e-6){ ox=1; oy=0; d=1; }
  var nx=ox/d, ny=oy/d;
  m.x=px+nx*need; m.y=py+ny*need;
  var vn=m.vx*nx+m.vy*ny;
  if(vn>0){ m.vx-=(1+REST)*vn*nx; m.vy-=(1+REST)*vn*ny; }
}

MolSys.prototype.step=function(dt,R,opt){
  opt=opt||{};
  if(opt.r)this.r=opt.r;
  if(opt.speed)this.speed=opt.speed;
  var i,m,k;
  /* 编制调整（每编制每帧≤MAX_ADD·淡入淡出渐变禁瞬闪） */
  for(k=0;k<POPS.length;k++){
    var pop=POPS[k], tp=this.tgt[pop], pp=pendingOf(this,pop);
    for(i=0;i<MAX_ADD&&pp<tp;i++,pp++){
      if(pop==='bt'){
        var sp=spawnTube(R,this.r,this.speed); if(!sp)break;
        this.mols.push({pop:pop,col:'ext',x:sp.x,y:sp.y,vx:sp.vx,vy:sp.vy,a:0,aTgt:1});
      }else{
        var reg=regionOf(pop);
        var p=randPos(R[reg],reg,this.r); if(!p)break;
        this.mols.push({pop:pop,col:pop==='sb'?'seal':'ext',x:p.x,y:p.y,
          vx:(Math.random()-0.5)*this.speed,vy:(Math.random()-0.5)*this.speed,a:0,aTgt:1});
      }
    }
    var over=pp-tp;
    if(over>0){
      for(i=this.mols.length-1;i>=0&&over>0;i--){
        m=this.mols[i];
        if(m.pop===pop&&m.aTgt===1){ m.aTgt=0; over--; }
      }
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
    var sp2=Math.hypot(m.vx,m.vy);
    if(sp2>hi){ m.vx*=hi/sp2; m.vy*=hi/sp2; }
    else if(sp2<lo&&sp2>1e-6){ m.vx*=lo/sp2; m.vy*=lo/sp2; }
    m.x+=m.vx*dt; m.y+=m.vy*dt;
    if(m.pop==='ba'){
      clampRect(m,R.ext);
      for(var j=0;j<R.ext.holes.length;j++)avoidRect(m,R.ext.holes[j]);
      clampRect(m,R.ext);
    }else if(m.pop==='bt'){
      if(R.tube)clampCapsule(m,R.tube);
    }else{
      clampRect(m,R.sealed);
      if(R.sealed.tube)avoidSeg(m,R.sealed.tube);
      clampRect(m,R.sealed); /* 管身推出后再夹回气室（顺序保证终态在区域内） */
    }
  }
  /* S2bF 终局投影 post-pass（锁⑦稀发挤压竞态修复）：区域快速移动/收缩时上述两约束可同帧暂无公共解或
     单遍投影不收敛（avoidSeg/avoidRect 推出矩形/推进另一剔除区，第二次 clampRect 又拉回）→
     用与 checkOOB 同源谓词 oobBad 判 bad，交替投影≤4轮；仍 bad 用 randPos/spawnTube 重定位
     （只取位置·保 vx/vy/a/aTgt）→ step 返回后对同一 R checkOOB(R)=0 确定性成立。
     既有运动循环调用顺序/checkOOB 计数口径/OOB_TOL/REST/MAX_ADD/POPS 零改。 */
  for(i=0;i<this.mols.length;i++){
    m=this.mols[i];
    if(!oobBad(m,R))continue;
    for(k=0;k<4&&oobBad(m,R);k++){
      if(m.pop==='ba'){
        clampRect(m,R.ext);
        for(var j=0;j<R.ext.holes.length;j++)avoidRect(m,R.ext.holes[j]);
      }else if(m.pop==='bt'){
        if(R.tube)clampCapsule(m,R.tube); /* 无胶囊＝oobBad 恒 false·与 checkOOB 口径一致 */
      }else{
        clampRect(m,R.sealed);
        if(R.sealed.tube)avoidSeg(m,R.sealed.tube);
      }
    }
    if(oobBad(m,R)){ /* 投影不收敛（约束集近空）→ 既有有效位置采样器重placement */
      if(m.pop==='bt'){
        var sp2=spawnTube(R,m.r,this.speed);
        if(sp2){ m.x=sp2.x; m.y=sp2.y; }
        else{ var C2=R.tube; m.x=(C2.ax+C2.bx)/2; m.y=(C2.ay+C2.by)/2; } /* 胶囊过短→轴线中点（distSeg=0 恒有效） */
      }else{
        var reg2=regionOf(m.pop), p2=null;
        for(var t2=0;t2<3&&!p2;t2++)p2=randPos(R[reg2],reg2,m.r); /* randPos 内建36次拒绝采样×3 */
        if(p2){ m.x=p2.x; m.y=p2.y; }
      }
    }
  }
};

/* 单粒子越界几何谓词（探针⑪口径：中心点出所属区域/入剔除区/贴管身/出胶囊＝越界）
   S2bF：checkOOB 与 step 终局投影 post-pass 共用单源（禁另抄一份容差） */
function oobBad(m,R){
  if(m.pop==='ba'){
    var E=R.ext;
    if(m.x<E.x0-OOB_TOL||m.x>E.x1+OOB_TOL||m.y<E.y0-OOB_TOL||m.y>E.y1+OOB_TOL)return true;
    for(var j=0;j<E.holes.length;j++){ var h=E.holes[j];
      if(m.x>h.x0+OOB_TOL&&m.x<h.x1-OOB_TOL&&m.y>h.y0+OOB_TOL&&m.y<h.y1-OOB_TOL)return true; }
    return false;
  }
  if(m.pop==='bt'){
    var C=R.tube;
    return !!(C&&distSeg(m.x,m.y,C)>C.r+OOB_TOL); /* 无胶囊＝过渡帧（编制已归零淡出中）不计 */
  }
  var S2=R.sealed;
  if(m.x<S2.x0-OOB_TOL||m.x>S2.x1+OOB_TOL||m.y<S2.y0-OOB_TOL||m.y>S2.y1+OOB_TOL)return true;
  return !!(S2.tube&&distSeg(m.x,m.y,S2.tube)<S2.tube.r-OOB_TOL);
}
/* 越界独立几何复检（S2bF：计数口径＝原 checkOOB 本体逐项等价·谓词抽 oobBad 共用） */
MolSys.prototype.checkOOB=function(R){
  var n=0;
  for(var i=0;i<this.mols.length;i++){ if(oobBad(this.mols[i],R))n++; }
  return n;
};

MolSys.prototype.draw=function(ctx){
  for(var i=0;i<this.mols.length;i++){
    var m=this.mols[i];
    if(m.a<=0.01)continue;
    var base=m.col==='seal'?SEAL_A:EXT_A;
    ctx.fillStyle=(m.col==='seal'?SEAL_COL:EXT_COL)+(base*m.a).toFixed(3)+')';
    ctx.beginPath(); ctx.arc(m.x,m.y,m.r,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,'+(0.45*m.a).toFixed(3)+')';
    ctx.beginPath(); ctx.arc(m.x-m.r*0.32,m.y-m.r*0.34,m.r*0.32,0,Math.PI*2); ctx.fill();
  }
};

/* 净压差指示箭头族（R19a 23-2/23-3）：down＝大气下压盆面·蓝六根（两侧各三）/ up＝封闭气下压·橙六根小（×0.62）锁气带内。
   size 恒定（禁 t 缩放调制）；动画＝整体 y 下移锯齿循环（相位=sp.t/period 单源·off=phase×dy·位移≤0.05H）；
   alpha 包络 sin(πphase) 两端淡出淡入→到底回顶连续无跳（顶标文案不参与下移·常显）。 */
MolSys.prototype.drawArrow=function(ctx,sp){
  if(!sp||!sp.pts||!sp.pts.length)return;
  var s=sp.size;                       /* R19a(23-2)：size 恒定·原 (1+sin(t*3.2)*0.07) 缩放脉冲整撤 */
  var col=(sp.state==='up'?SEAL_COL:EXT_COL)+'0.85)';
  var ph=sp.loop?((sp.t/sp.loop.period)%1+1)%1:0;
  var off=sp.loop?ph*sp.loop.dy:0;
  var env=sp.loop?Math.sin(Math.PI*ph):1;
  var baseA=parseFloat(ctx.globalAlpha); if(!(baseA>=0))baseA=1;
  ctx.save();
  ctx.strokeStyle=col; ctx.fillStyle=col;
  ctx.lineWidth=Math.max(2,s*0.13); ctx.lineCap='round';
  ctx.globalAlpha=baseA*Math.max(0,env);
  for(var i=0;i<sp.pts.length;i++){
    var x=sp.pts[i].x, y=sp.pts[i].y+off;
    ctx.beginPath(); ctx.moveTo(x,y-s*0.9); ctx.lineTo(x,y+s*0.42); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x,y+s*0.78);
    ctx.lineTo(x-s*0.30,y+s*0.30);
    ctx.lineTo(x+s*0.30,y+s*0.30);
    ctx.closePath(); ctx.fill();
  }
  if(sp.label&&sp.label.text){
    ctx.globalAlpha=baseA;             /* 顶标文案不随下移淡出·常显 */
    ctx.font='600 '+Math.max(10,s*0.36).toFixed(0)+'px sans-serif';
    ctx.textAlign='center'; ctx.textBaseline='bottom';
    ctx.fillStyle='rgba(71,85,105,0.85)';
    ctx.fillText(sp.label.text,sp.label.x,sp.label.y);
  }
  ctx.restore();
};

window.MOL_LAYER={create:function(cfg){return new MolSys(cfg);}};
})();
