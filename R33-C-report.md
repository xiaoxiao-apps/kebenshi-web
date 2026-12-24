# R33-C 完工报告（2026-12-24 · C9 讲解页返工轮）

改动范围严格限于任务书九文件；assets/ 下 png 一个未碰；未 commit/push/add；未跑浏览器截图。

## 任务1：l6-fig5 重画「真 U 型管三连」✅

explain-l6.html 中 id="l6-fig5" 整块 SVG 重画（旧 36 行 → 新 40 行），保持 id、class="fig-svg"、viewBox="0 0 660 240"、aria-label="U形管三连"。绘本水粉族：纸底 #FBFAF6 + 暖光渐变（wl6f5 沿用）、墨线 #3A3230 stroke-width 3、水色 #A8CBE0（暗部 #7FA9C6）、软落影椭圆。

三格均为真 U 型管：单条闭合路径画出双壁管身（左右竖直管臂各 20px 壁厚 + 底部内外圆弧连通，两臂开口向上），clipPath 裁水 + blot 晕染椭圆 + 玻璃白高光竖线。

- **格①竖直齐平**（x 45–155 正立）：两臂水面同在 y=96，水平虚线 M25 96 h150 贯穿两臂；标签「①竖直齐平·两臂同高」。
- **格②倾斜瞬间**（`<g transform="rotate(25 330 100)">` 整管顺时针倾 25°，左臂=高侧）：水面随管瞬间倾斜——局部坐标左臂水面 y=100、右臂（低侧）y=84（低臂水柱更长=水偏向低侧），旋转到世界坐标后左水面 y=85.2、右水面 y=100.3（高侧竖直高度暂时偏高）；红色弯箭头（#D95C4E）从左臂上方弧向右臂示「高侧流向低侧」；标签「②倾斜瞬间：高侧流向低侧」。
- **格③稳定后**（管保持 rotate(25 560 100) 倾斜，clipPath 内含同角度 transform，水用世界坐标水平 rect 裁剪）：两臂水面回到世界 y=96 水平线——**与格①虚线同 y 值**，虚线 M465 96 h190 贯穿；标签「③稳定后：仍同一水平面」+ 第二行「比竖直高度，不比长度」。

**物理核对点自查（python 旋转变换实算）**：
- 两臂开口向上：三格管身路径顶部均为开放双臂（闭合轮廓含两端顶口线）✅
- 格③两臂水面 y 相同：水面为世界水平线 y=96.0 = 96.0 ✅（左臂世界 y=96 交于管臂直段局部 y≈112–121，右臂交于局部 y≈70–79，均在直段内、未越过肘部）
- 格②两臂水面 y 不同：85.2 ≠ 100.3，且高侧（左）竖直高度更高，与页内正文「倾斜瞬间哪边液面的竖直高度暂时偏高，水就从高的一侧流向低的一侧」一致 ✅
- SVG XML 良构（ElementTree 解析通过）；三格标签 x 区间 40–160 / 246–414 / 494–626 互不相交，③第二行 y=232 与首行 y=212 bbox 不交（R30-txt 无虞）
- figcaption 现为「图 L6-fig5 U形管三连」（来源后缀按任务3删除）

## 任务2：顶部导航条真可左右滑动 ✅

- **CSS**：删掉旧的 `-webkit-mask-image` 容器遮罩与 `scrollbar-width:none`/`::-webkit-scrollbar{display:none}` 隐藏。`.tabs` 改 `flex-wrap:nowrap` + `overflow-x:auto` + `-webkit-overflow-scrolling:touch`；`.tab-btn` 保持 `flex:0 0 auto` 并加 `white-space:nowrap`（min-width 不压缩）。滚动条白名单化：`scrollbar-width:thin` + `scrollbar-color:rgba(58,125,68,.3)`（族内绿），webkit 5px 细条、hover/focus-within 加深显现。右端虚化渐变改为 `.tabs-wrap::after` 覆盖层（linear-gradient → #f5f2ec 页面底色，`pointer-events:none` 不挡点击，bottom:8px 不遮滚动条）。
- **HTML（六页）**：`<div class="tabs" id="tabs">…</div>` 外包 `<div class="tabs-wrap">`，六页各 1 处。
- **JS**：容器 `tabindex="0"`；←/→ 键 `scrollBy(±160, smooth)` + preventDefault；按钮点击末尾追加 `scrollIntoView({inline:'nearest',block:'nearest',behavior:'smooth'})` 保当前页按钮可见。
- **自查（读 css/js 推断）**：按钮不压缩 + nowrap ⇒ 六页各 6 按钮总宽 ≈ 6×(4字×14px+28px padding+2px border) ≈ 510–620px；窄屏（如 390px 视口 − 28px container padding ≈ 362px 容器）下 scrollWidth(~550+) > clientWidth(~362) ⇒ overflow-x:auto 真可滚；宽屏 720px 容器下 l1（约 512px）不溢出、不可滚也无虚化碍事（渐变覆盖层下无内容截断）。滚到最右时 ::after 仍在但 pointer-events:none 无碍。`node --check explain-shared.js` 通过。

## 任务3：删除所有图片下方来源小字 ✅

perl 全局删除六页 figcaption 尾部来源括注：`（AI 生成插图）`、`（绘本手绘插图）`、`（绘本手绘流程卡）`、`（绘本手绘插图·自组构图）`（l4-fig3），共 36 处。图号+图题主体、fg-note 物理信息行（如「1654年·两侧16匹马才拉开·球内气压≈0」）、格内①②③标签全部保留。无独立成行的来源尾注节点残留。

**自查**：`grep -c '（绘本手绘\|（AI 生成\|绘本手绘插图）\|AI 生成插图）\|绘本手绘流程卡）'` 六页全 0；`grep -c '手绘\|AI 生成'` 六页全 0。

## 任务4：升戳 R34 ✅

- 六页头注释 STAMP、`<html data-stamp>`、所有 `?v=`（css/js/probe/assets png 引用）：20261223C9R33 → 20261224C9R34
- explain-shared.css / explain-shared.js 头注释 STAMP 同改
- probe-explain.js：头注释 P1 行、`var STAMP='20261224C9R34'`、P1 断言字面量 `STAMP==='20261224C9R34'` 三处同改
- **自查**：九文件范围 `grep -rn '20261223C9R33'` = 0 残留；`data-stamp="20261224C9R34"` 六页各 1；`node --check probe-explain.js` 通过；`class="fig-svg"` 计数 l1:5 l2:6 l3:7 l4:4 l5:6 l6:5，与 probe EXPECT_SVG（≥5/6/7/4/6/5）全匹配。

## 偏差与待主会话裁决

1. **格②「低臂水位高、高臂水位低」的解读**：任务书该句与「红箭头示高侧流向低侧」若按世界竖直高度读会互相矛盾（低臂水位更高则应流向高臂）。本报告采页内正文口径（probe P5 verbatim 锁定的「倾斜瞬间哪边液面的竖直高度暂时偏高，水就从高的一侧流向低的一侧」）：画成**高侧臂水面竖直高度暂时偏高（世界 y 更小）、低侧臂水柱沿管更长（水偏向低侧）**，两语义同时满足，箭头高→低。如蔡总原意是别的画法，请裁决。
2. fig-c9l3f5.png 未碰，等主会话亲自替换。
3. 未跑浏览器渲染/probe（任务书禁截图，主会话统一普查）；上述几何/滚动结论为解析实算与读码推断。
