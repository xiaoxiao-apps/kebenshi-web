/* ============================================================
 * force-overlay.js — 门控式实时局部"力的示意图"（C7V5 共享，场景A/B复用）
 * 规格：设计书 §0/§1.7 —— 全局开关；on 时仅对"当前活跃交互/事件"画矢量：
 *   作用点正确、方向正确、长度∝力（比例尺 1cm=1N，标尺显示）、实时随力变、
 *   交互结束即移除；off 时全场景不画任何矢量。支持"一对"相互作用力
 *   （等大反向共线，作用在两物体）。重力矢量仅在翻落/悬挂等活跃事件注册时画。
 * API：setOn(bool)/isOn()/register(id,spec)/unregister(id)/clear()/setScale(pxPerCm)/setLegendN(n)/draw(ctx,view)
 * spec = {point:{x,y}, dir:{x,y}|angle, magN, color?, label?, dash?(bool|[段,隙]), maxLen?(px 箭长上限), pair?:{point,dir|angle,magN,color?,label?,dash?,maxLen?}}
 * x轮：spec.maxLen → len=min(magN*CM, maxLen)；setLegendN(n) → 标尺文案 '1cm = nN'（缺省 1，bench 不受影响）
 * D30轮25：spec.style='block' 块状箭（矩形杆宽10＋三角头宽22长18实心填色＋白halo描边·合力三箭组用）；
 *   spec.offset={x,y} 偏置位参数（箭头整体平移·标签随动·合力绿箭偏置上方44px用）；细箭/白halo/标签侧外/view钳边照旧
 * D32轮27项①：块状箭改输入框形态（杆宽10→14＋中间浅填同色35%＋重描边同色深色2.5px）；块状箭标签废白底盒——杆长≥文字宽+12→嵌杆内居中(深字)、
 *   短→spec.above?上方挂(绿合力·旧offset位):箭头前方挂(橙/红共线对)；细箭层标签照旧侧外白盒零改
 * D33轮28项①：导出 drawBlockArrow(内部直调 arrowBlock·opt.alpha/opt.label缺省不画字)/blockLen(与drawOne同一长度规则单源)——core 定格合并影子共用像素级同源
 * D37轮32项①②：块状箭标签位置模式一次定死＋幕布揭示——labelBlock 增 opt{mode,clipLen,finalC}（仅三箭组由 core 透传·opt 缺省保留旧逐帧判定兼容）：
 *   mode='in'→裁剪窗＝当前杆内腔 rect(0,-SW/2,clipLen,SW)（clipLen=core 单源 max(0,len−HL)）·文字以 finalC 世界坐标居中深字绘→杆短露0字/涨长从左往右露全（剧幕拉开·down-ramp 反向合拢）；
 *   mode='out'→现前挂/above 逻辑零改（用当前 e 尖）；块状几何 HL/HW/SW 提模块级单源·导出 blockHL（core clipLen 单源读取·禁第二套）
 * D40轮35项①：块状箭 spec.bodyAlpha（number·缺省1）＝只包箭体（浅填+深边+基点圆）的 globalAlpha·labelBlock 在包外恒不透明（闪的是箭不是字）；
 *   drawBlockArrow 导出增 opt.bodyAlpha 同语义（opt.alpha 旧义保留＝包箭体+字·交叉淡化影照旧用）；细箭路径零碰
 * ============================================================ */
(function (global) {
  'use strict';

  var on = false;          // 全局门控开关
  var items = {};          // 活跃矢量注册表（id -> spec）
  var CM = 26;             // 比例尺：1cm = CM px（1cm=1N）
  var MINLEN = 10;         // D26轮21项④：矢量最小可见长度（px）＝0N短桩箭头长（勾了即见·物理0也可见）
  var legendN = 1;         // x轮：标尺每 1cm 代表的显示牛数（路页 DISP=50 → '1cm = 50N'）
  var HL = 18, HW = 22, SW = 14;   // D37轮32：块状箭几何常量提模块级单源（arrowBlock 杆/头·labelBlock 幕布裁剪窗高＝SW·导出 blockHL 供 core clipLen 单源）

  function setScale(pxPerCm) { if (pxPerCm > 0) CM = pxPerCm; }
  function getScale() { return CM; }
  function setLegendN(n) { if (n > 0) legendN = n; }
  function getLegendN() { return legendN; }
  function setOn(b) { on = !!b; if (!on) items = {}; }   // 关时清空注册表，杜绝残影
  function isOn() { return on; }

  function register(id, spec) { if (on && id) items[id] = spec; }
  function unregister(id) { delete items[id]; }
  function clear() { items = {}; }
  function count() { var n = 0; for (var k in items) n++; return n; }

  // dir 归一化：支持 {x,y} 或 angle(弧度，屏幕坐标：0=右，+y=下)
  function unit(d) {
    var x, y;
    if (d && typeof d.angle === 'number') { x = Math.cos(d.angle); y = Math.sin(d.angle); }
    else if (d && typeof d.x === 'number' && typeof d.y === 'number') { x = d.x; y = d.y; }
    else return { x: 1, y: 0 };
    var m = Math.hypot(x, y); if (m < 1e-6) return { x: 1, y: 0 };
    return { x: x / m, y: y / m };
  }

  function arrow(ctx, x0, y0, ux, uy, len, color, lw, dash) {
    if (len < MINLEN) len = MINLEN;
    lw = lw || 3.4;
    var x1 = x0 + ux * len, y1 = y0 + uy * len;
    var hd = Math.max(8, Math.min(16, len * 0.3));
    var dashArr = dash ? (dash === true ? [7, 5] : dash) : null;   // w轮：虚线矢量（如切向分力）
    function shaft(w, style) {
      ctx.strokeStyle = style; ctx.lineWidth = w;
      if (dashArr) ctx.setLineDash(dashArr); else ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - ux * hd * 0.82, y1 - uy * hd * 0.82); ctx.stroke();
    }
    function head(style, hds, r) {
      ctx.setLineDash([]); ctx.fillStyle = style;
      ctx.beginPath(); ctx.moveTo(x1, y1);
      ctx.lineTo(x1 - ux * hds - uy * hds * 0.5, y1 - uy * hds + ux * hds * 0.5);
      ctx.lineTo(x1 - ux * hds + uy * hds * 0.5, y1 - uy * hds - ux * hds * 0.5);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(x0, y0, r, 0, Math.PI * 2); ctx.fill();   // 作用点实心圆
    }
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    /* D26轮21项⑧：白描边 halo（先描白宽+3再描色·箭头/作用点同款白底·深色背景上可见） */
    shaft(lw + 3, '#ffffff'); head('#ffffff', hd + 2, 4.7);
    shaft(lw, color); head(color, hd, 3.2);
    ctx.restore();
    return { x1: x1, y1: y1 };
  }

  // D32轮27项①：颜色辅助——hex→rgb／mix(c1,c2,t) 线性插值（浅填=mix(color,white,.65)＝同色35%浅·深描边/深字=mix(color,black,·)）
  function hexToRgb(h) {
    if (typeof h !== 'string' || h.charAt(0) !== '#') return { r: 220, g: 38, b: 38 };
    var s = h.slice(1);
    if (s.length === 3) s = s.charAt(0) + s.charAt(0) + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2);
    var n = parseInt(s, 16);
    if (isNaN(n)) return { r: 220, g: 38, b: 38 };
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function mix(c1, c2, t) {
    var a = hexToRgb(c1), b = hexToRgb(c2);
    return 'rgb(' + Math.round(a.r + (b.r - a.r) * t) + ',' + Math.round(a.g + (b.g - a.g) * t) + ',' + Math.round(a.b + (b.b - a.b) * t) + ')';
  }

  // D30轮25／D32轮27项①：块状箭＝输入框形态——矩形杆宽14（旧10）＋三角头宽22长18；中间浅填（同色35%浅）＋重描边（同色深色边2.5px）＋作用点实心圆（合力三箭组用）
  function arrowBlock(ctx, x0, y0, ux, uy, len, color) {
    if (len < MINLEN) len = MINLEN;
    var x1 = x0 + ux * len, y1 = y0 + uy * len;   // D37轮32：HL/HW/SW 用模块级单源（旧局部声明删）
    var sh = Math.max(0, len - HL * 0.9);            // 杆止点（杆插到头底·防细缝）
    var bx = x0 + ux * sh, by = y0 + uy * sh;
    var px = -uy * SW / 2, py = ux * SW / 2;         // 杆半宽垂向
    var hx = -uy * HW / 2, hy = ux * HW / 2;         // 头半宽垂向
    var light = mix(color, '#ffffff', 0.65);         // 中间浅填＝同色35%浅
    var dark = mix(color, '#000000', 0.35);          // 重描边＝同色深色边
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x0 + px, y0 + py); ctx.lineTo(bx + px, by + py);
    ctx.lineTo(bx + hx, by + hy); ctx.lineTo(x1, y1);
    ctx.lineTo(bx - hx, by - hy); ctx.lineTo(bx - px, by - py);
    ctx.lineTo(x0 - px, y0 - py); ctx.closePath();
    ctx.fillStyle = light; ctx.fill();                   // 浅填先铺
    ctx.strokeStyle = dark; ctx.lineWidth = 2.5; ctx.stroke();   // 重描边2.5px
    ctx.beginPath(); ctx.arc(x0, y0, 3.2, 0, Math.PI * 2); ctx.fillStyle = dark; ctx.fill();   // 作用点实心圆
    ctx.restore();
    return { x1: x1, y1: y1, len: len, ux: ux, uy: uy };
  }

  // D32轮27项①：块状箭标签（废白底悬浮盒）——箭杆长≥文字宽+12→文字嵌杆内居中（深色字）；短→橙/红挂箭头前方·绿合力挂上方（spec.above）
  // D37轮32项①②：增 opt{mode,clipLen,finalC}（仅三箭组由 core 透传）——mode 一次定死（up用目标满值/down锁存/静态逐帧·禁随箭长瞬跳）；
  //   mode='in'→幕布揭示：裁剪窗＝当前杆内腔 rect(0,-SW/2,clipLen,SW)（rotate 对齐杆向·clipLen=core 单源 max(0,len−HL)）·文字以 finalC 世界坐标居中深字绘（杆短露0字→涨长左→右露全·down 反向合拢）；
  //   mode='out'→现前挂/above 逻辑零改（用当前 e 尖）；opt 缺省→保留旧逐帧判定（len≥tw+12）兼容（合并影子/其他块状箭调用方零改）
  function labelBlock(ctx, txt, x0, y0, e, color, above, opt) {
    if (!txt) return;
    var dark = mix(color, '#000000', 0.45);
    var x1 = e.x1, y1 = e.y1, ux = e.ux, uy = e.uy, len = e.len;
    ctx.save();
    ctx.font = '700 12px "PingFang SC","Microsoft YaHei",sans-serif';
    var mode;
    if (opt && opt.mode) {                                // D37：core 判定单源（三箭组）——禁在此逐帧重判
      mode = opt.mode;
    } else {                                              // opt 缺省→旧逐帧判定（仅存于此分支·兼容）
      mode = (len >= ctx.measureText(txt).width + 12) ? 'in' : 'out';
    }
    if (mode === 'in') {
      if (opt && opt.finalC) {                            // D37项②：幕布揭示（裁剪窗＝当前杆内腔·文字落 finalC 终态中心·剧幕拉开/合拢）
        var clipLen = Math.max(0, opt.clipLen || 0);
        var ang = Math.atan2(uy, ux);
        ctx.translate(x0, y0); ctx.rotate(ang);
        ctx.beginPath(); ctx.rect(0, -SW / 2, clipLen, SW); ctx.clip();
        ctx.rotate(-ang); ctx.translate(-x0, -y0);        // 复位基变换（裁剪区已落设备空间·文字保持水平不随杆翻转）
        ctx.fillStyle = dark; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(txt, opt.finalC.x, opt.finalC.y);
      } else {                                            // 旧嵌杆内居中（深色字·禁白盒·无裁剪）
        var mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
        ctx.fillStyle = dark; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(txt, mx, my);
      }
    } else if (above) {                                   // 绿合力短→挂上方（旧offset位·白halo描边字非盒）
      var ax = (x0 + x1) / 2, ay = (y0 + y1) / 2 - 9;
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.strokeText(txt, ax, ay);
      ctx.fillStyle = color; ctx.fillText(txt, ax, ay);
    } else {                                              // 橙/红短→挂箭头前方（共线对各自前挂·白halo描边字非盒）
      var tx = x1 + ux * 9, ty = y1 + uy * 9;
      ctx.textAlign = ux >= 0 ? 'left' : 'right'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.strokeText(txt, tx, ty);
      ctx.fillStyle = color; ctx.fillText(txt, tx, ty);
    }
    ctx.restore();
  }

  function label(ctx, txt, x, y, color) {
    if (!txt) return;
    ctx.save();
    ctx.font = '600 12px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    var w = ctx.measureText(txt).width + 8;
    ctx.fillRect(x - 2, y - 12, w, 15);
    ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, x + 2, y - 4.5);
    ctx.restore();
  }

  function drawOne(ctx, s, defColor, view) {
    if (!s || !s.point) return;
    var u = unit(s.dir), len = (s.magN || 0) * CM;
    if (typeof s.maxLen === 'number' && s.maxLen > 0) len = Math.min(len, s.maxLen);   // x轮：箭长上限（重力等大值力可见）
    if (typeof s.minPx === 'number' && s.minPx > 0 && len < s.minPx) len = s.minPx;   // D55轮50项⑤ append-only：最小可见箭长（可选参·magN语义不变·缺省章节零影响）
    var color = s.color || defColor || '#dc2626';
    var ox = (s.offset && s.offset.x) || 0, oy = (s.offset && s.offset.y) || 0;   // D30轮25：偏置位参数（整体平移·标签随动）
    var px = s.point.x + ox, py = s.point.y + oy;
    var isBlock = (s.style === 'block');
    var e;
    if (isBlock) {
      /* D40轮35项①：spec.bodyAlpha（缺省1）＝globalAlpha 只包箭体（浅填+深边+基点圆）·labelBlock 在包外恒不透明（闪的是箭不是字） */
      if (typeof s.bodyAlpha === 'number') { ctx.save(); ctx.globalAlpha = s.bodyAlpha; }
      e = arrowBlock(ctx, px, py, u.x, u.y, len, color);
      if (typeof s.bodyAlpha === 'number') ctx.restore();
    } else {
      e = arrow(ctx, px, py, u.x, u.y, len, color, 3.4, s.dash);
    }
    if (s.label) {
      if (isBlock) {                                      // D32轮27项①：块状箭＝输入框形态标签（嵌杆内/前挂/上挂·废白底悬浮盒）
        // D37轮32项①：三箭组 spec 带 labelMode/labelClipLen/labelFinalC→透传 opt（core 判定单源·位置模式一次定死＋幕布揭示）；缺省→null（旧逐帧·合并影子等）
        var lopt = (typeof s.labelMode === 'string')
          ? { mode: s.labelMode, clipLen: s.labelClipLen, finalC: s.labelFinalC }
          : null;
        labelBlock(ctx, s.label, px, py, e, color, !!s.above, lopt);
      } else {
      ctx.save();
      ctx.font = '600 12px "PingFang SC","Microsoft YaHei",sans-serif';
      var lw = ctx.measureText(s.label).width;
      ctx.restore();
      /* D26轮21项⑤：标签画箭杆中段侧面外侧（水平箭→杆上方·竖直箭→杆右侧·盒缘离杆≥6px·箭尖禁挂字） */
      var mx = (px + e.x1) / 2, my = (py + e.y1) / 2;
      var lx, ly;
      if (Math.abs(u.x) >= Math.abs(u.y)) {                 // 水平箭：杆上方，盒底缘离杆 6px（label盒底=y+3）·水平居中
        lx = mx - (lw + 4) / 2; ly = my - 9;
      } else {                                              // 竖直箭：杆右侧，盒左缘离杆 6px（label盒左=x-2）·垂直居中
        lx = mx + 8; ly = my + 4.5;
      }
      if (view) {                                   // 标签不出画布（翻落时箭头尖可能出界）
        lx = Math.max(4, Math.min((view.w || 300) - lw - 10, lx));
        ly = Math.max(18, Math.min((view.h || 300) - 10, ly));
      }
      label(ctx, s.label, lx, ly, color);
      }
    }
  }

  // D33轮28项①：块状箭单源画法导出（core 定格合并影子直接调用＝像素级同源·禁复制几何）
  // drawBlockArrow：opt.alpha（save/globalAlpha/restore·旧义＝包箭体+字·交叉淡化影用）·opt.bodyAlpha（D40轮35项①：只包箭体·字在包外恒不透明）·opt.label 缺省不画字（影子用）·返回 arrowBlock 几何
  function drawBlockArrow(ctx, x0, y0, ux, uy, len, color, opt) {
    opt = opt || {};
    var hasAlpha = typeof opt.alpha === 'number';
    if (hasAlpha) { ctx.save(); ctx.globalAlpha = opt.alpha; }
    var hasBody = typeof opt.bodyAlpha === 'number';
    if (hasBody) { ctx.save(); ctx.globalAlpha = (hasAlpha ? ctx.globalAlpha : 1) * opt.bodyAlpha; }
    var e = arrowBlock(ctx, x0, y0, ux, uy, len, color);
    if (hasBody) ctx.restore();
    if (opt.label) labelBlock(ctx, opt.label, x0, y0, e, color, !!opt.above);
    if (hasAlpha) ctx.restore();
    return e;
  }
  // blockLen：与 drawOne 完全同一长度规则单源（len=magN*CM → maxLen 上限 → MINLEN 短桩下限）
  function blockLen(magN, maxLen) {
    var len = (magN || 0) * CM;
    if (typeof maxLen === 'number' && maxLen > 0) len = Math.min(len, maxLen);
    if (len < MINLEN) len = MINLEN;
    return len;
  }

  // 比例尺标尺：1cm = 1N（overlay on 时常驻一角）
  function drawScale(ctx, view) {
    if (!view) return;
    var x = 16, y = (view.h || 300) - 22, len = CM;
    ctx.save();
    ctx.strokeStyle = '#334155'; ctx.fillStyle = '#334155'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + len, y - 5); ctx.lineTo(x + len, y + 5); ctx.stroke();
    ctx.font = '600 11px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    ctx.fillText('1cm = ' + legendN + 'N', x + len + 6, y + 5);
    ctx.restore();
  }

  function draw(ctx, view) {
    if (!on) return;                 // 门控：off 时不画任何矢量
    var any = false;
    for (var id in items) {
      var s = items[id]; any = true;
      drawOne(ctx, s, '#dc2626', view);
      if (s.pair) drawOne(ctx, s.pair, '#2563eb', view);   // 相互作用：另一物体上的等大反向力
    }
    if (any || true) drawScale(ctx, view);            // on 时始终显示比例尺标尺
  }

  global.ForceOverlay = {
    setOn: setOn, isOn: isOn, register: register, unregister: unregister,
    clear: clear, count: count, setScale: setScale, getScale: getScale,
    setLegendN: setLegendN, getLegendN: getLegendN, draw: draw,
    drawBlockArrow: drawBlockArrow, blockLen: blockLen,   // D33轮28项①：块状箭单源画法/长度规则导出（core 合并影子共用·现有11键零改）
    blockHL: HL                                            // D37轮32项②：块状箭头长 HL 单源导出（core clipLen=max(0,len−HL) 读取·禁第二套）
  };
})(typeof window !== 'undefined' ? window : globalThis);
