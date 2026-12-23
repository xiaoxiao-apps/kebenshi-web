# R33-B1 报告：L1-L2 讲解页插图换装绘本水粉族（13 图）

## 逐图改动
### explain-l1.html
- 图1 [GEN]：img 引用未动，仅 figcaption 后缀改「（AI 生成插图）」以清零「原创矢量剪影」。
- l1-fig2 压力方向三联：纸底+暖光渐变重画；水平面木块竖直向下红箭头 F、斜面木块箭头随 rotate(-26.57°) 垂直斜面、竖直墙前木块水平指墙箭头，三场景各带落影与场景短语。
- l1-fig3 海绵小桌三对比：三组黄海绵（blot 晕染+气孔）配小桌；①空桌腿陷 6px ②加砝码陷 14px ③桌面朝下放同砝码仅陷 3px，陷深梯度②>①>③肉眼可辨，标「同 S 比 F / 同 F 比 S」与甲乙丙。
- l1-fig4 比值定义三卡片：三张米色圆角卡（跑步小人 / 水粉方块 / 手掌压桌+红箭头），手写体公式 v=s/t、ρ=m/V、p=F/S，底部「老朋友：比值定义法」。
- l1-fig5 1 Pa 标尺：两张叠纸、一杯水（clipPath 裁水+白高光）、站立小人配双鞋印三小图，底部标尺线从左到右 ≈2 Pa → ≈1000 Pa → ≈1.5×10⁴ Pa 递增。
- l1-fig6 一刀一履带四象限：2×2 格——菜刀切菜（薄刃红刃线）、图钉按墙（尖头）、铁轨枕木（宽基）、推土机履带（宽履带），上下横幅「减小 S 增大 p / 增大 S 减小 p」。
- 图7 [GEN]：img 引用未动，仅 figcaption 后缀改「（AI 生成插图）」。

### explain-l2.html
- l2-fig1 冰与水两只袋：同杆吊两袋；左袋直壁装斜放冰块（白高光）、右袋鼓壁装水（clipPath 裁水+blot），四周四支红箭头示四面八方都压。
- l2-fig2：整块 <svg> 替换为任务书指定的 fig-gen img（fig-c9l2f2.png?v=20261223C9R33）+ fg-note。
- l2-fig3：整块 <svg> 替换为任务书指定的 fig-gen img（fig-c9l2f3.png?v=20261223C9R33）+ fg-note。
- l2-fig4 液柱演绎：圆柱杯 clipPath 裁水，内画虚线液柱+红 G 箭头，右侧 h 双箭头、柱底 S 粗线；右边三张米色推导卡 F=G=ρShg → p=F/S → p=ρgh，文字全在空白区。
- l2-fig5 异形容器对照：左矮宽盘（clipPath，水面 y=186 浅水）、右细高圆柱（clipPath，水面 y=86），顶部「同种液体·质量相同」，底部 p左 < p右。
- l2-fig6 深度≠高度：阶梯容器（clipPath 裁水，左深右浅台阶），P 红点；h 竖直双箭头从液面到 P、H 虚线双箭头从 P 到深区底，左上两行图例分开释义，底部「深度从液面竖直往下量·h 与 H 别混」。
- l2-fig7 液片法：U 形连通器（双臂+底部连通带 clipPath），底部中央深色薄液片描边，F₁ F₂ 等长红箭头水平对向，两液面同高画水平虚线贯通并标「液面同高」，底部推导链 F₁=F₂ → ρgh₁S=ρgh₂S → h₁=h₂。
- l2-fig8 生活连通器三联：茶壶（clipPath 壶内水+壶嘴齐平虚线）、存水弯剖面（环形 clipPath 弯内水封+通池子/通下水道）、船闸（上下游+闸室水位、双闸门、小船、红升箭+齐平虚线），三小图并排各带短语。

## 验收自查结果
1. grep -c '原创矢量剪影'：explain-l1.html=0，explain-l2.html=0 ✓
2. grep -c '绘本手绘插图'：l1=5，l2=8（含图2/图3 两个换装 figcap）✓
3. grep -o 'id="l[12]-fig[0-9]"'：11 个全在——l1-fig2..6（5 个）+ l2-fig1,4,5,6,7,8（6 个）✓
4. grep -c 'fig-c9l2f2.png?v=20261223C9R33'=1；'fig-c9l2f3.png?v=20261223C9R33'=1 ✓
5. 液体裁剪：l2 六个重画 svg 全部含 clipPath（共 8 处）；l1-fig5 水杯含 clipPath；l1 其余图无液体或坐标严格内收（l1-fig6 无液体、l2-fig8 船闸水域坐标内收在池壁内）✓
6. git status --short：仅 explain-l1.html、explain-l2.html 两个白名单文件 modified（assets/fig-c9l2f2.png modified 与 fig-c9l2f3.png untracked 为主会话预落盘的并行产物，未动）✓

另：全部 11 个重画 <svg> 经 XML 解析验证 well-formed；id/viewBox/role/aria-label 均保持原值；线稿统一 #3A3230、文字统一 #282422、水色 #96C8E4/blot #6CA0C6、纸底 #FBFAF6+暖光渐变，未改任何白名单外文件，未 commit。

=== DONE ===
