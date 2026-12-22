/* 练习本 · 第9章 压强 —— 25 题原创题库 + 判分引擎（STAMP 20261223C9R29b）
 * 题型：选择10／判断5／解释(自答自评)3／作图(自画自评计分)2／探究5；计分题 22（explain 3 题 score=0 自评不计分）。
 * QS 数组由 node /tmp/c9_r29b_gen.js 从 R29素材/练习-题库25.json 逐字生成，禁手改；
 * 源 JSON sha256=5142e7a2332c7576c831c6f50728a91d05b14ebbc8a1afb459f7674ba9a8762c（probe 暴露 __probe.qsSha256，harness 与源文件对账）。
 * tag=覆盖矩阵行号：9.1-1~6 / 9.2-7~13 / 9.3-14~20 / 9.4-21~23 / 9.5-24~26 / 综合-27~29。
 * 数值题 g=9.8N/kg。共享打磨：滚动条/移动端/加载遮罩见 index.html。 */
(function () {
  'use strict';

  var STAMP = '20261223C9R29b';
  var QS_SHA256 = '5142e7a2332c7576c831c6f50728a91d05b14ebbc8a1afb459f7674ba9a8762c';

  var QS = [
    {
        "n": 1,
        "t": "draw",
        "tag": "9.1-1",
        "scene": "斜面上静止木块对斜面的压力方向",
        "q": "一个木块静止放在斜面上。请画出木块对斜面压力的示意图：用带箭头的线段表示压力，作用点画在受力面（斜面）上，并标上字母 F。",
        "opts": [],
        "ans": null,
        "ex": "作图要点：压力的作用点画在受力面（斜面）上，方向垂直于受力面（斜面）并指向斜面。注意——只有当接触面是水平面时压力方向才竖直向下；接触面是斜面时，压力方向垂直于斜面向下，而不是竖直向下。线段长短可粗略表示压力大小，末端标受力物体（斜面），并标上字母 F。",
        "score": 1
    },
    {
        "n": 2,
        "t": "judge",
        "tag": "9.1-1",
        "scene": "水平桌面上的木箱压力与重力辨析",
        "q": "判断：物体放在水平桌面上时，它对桌面的压力大小一定等于它受到的重力，方向也一定相同。",
        "opts": [
            "正确",
            "错误"
        ],
        "ans": 1,
        "ex": "错误。压力与重力是性质不同的两个力。只有物体静止放在水平面上、且不受其他竖直方向的外力时，压力大小才恰好等于重力大小；但即使这时二者方向也不同（重力竖直向下，压力垂直指向接触面），施力物体、受力物体也都不同。若物体放在斜面上或还受其他力，压力大小一般就不等于重力，所以「压力就是重力」是错误概念。",
        "score": 1
    },
    {
        "n": 3,
        "t": "probe",
        "tag": "9.1-2",
        "scene": "海绵上小桌与砝码的控制变量探究",
        "q": "把同一张小桌子和若干砝码放在海绵上，观察海绵的凹陷深度（凹陷越深说明压强越大）。要探究「受力面积一定时，压强与压力大小的关系」，下列做法正确的是？",
        "opts": [
            "把桌子桌面朝下放在海绵上，只在桌上放一个砝码，观察一次凹陷深度",
            "比较桌子「桌面朝下」和「桌腿朝下」两次的凹陷深度",
            "保持桌子桌腿（小面积）朝下不变，在桌上分别不放、放一个、放两个砝码，比较三次凹陷深度",
            "保持砝码数量不变，比较「桌面朝下」和「桌腿朝下」两次的凹陷深度"
        ],
        "ans": 2,
        "ex": "探究某个量时要控制变量：研究压强与压力的关系，必须保持受力面积不变、只改变压力大小。C 保持桌腿朝下（受力面积固定），依次减增砝码数量（改变压力），比较凹陷深度，探究正确。A 只有一次观察、无法对比；B、D 都同时改变了受力面积，变量没控制住，不能单独说明压强与压力的关系。",
        "score": 1
    },
    {
        "n": 4,
        "t": "choice",
        "tag": "9.1-3/4",
        "scene": "水平桌面上木箱对桌面的压强（cm² 换算）",
        "q": "一个质量为 2kg 的小木箱放在水平桌面上，箱底与桌面的接触面积为 40cm²。取 g=9.8N/kg，木箱对桌面的压强约为多少？",
        "opts": [
            "4.9×10⁵ Pa",
            "4.9×10³ Pa",
            "4.9×10² Pa",
            "4.9×10⁴ Pa"
        ],
        "ans": 1,
        "ex": "压力 F=G=mg=2kg×9.8N/kg=19.6N。先把面积换成国际单位：S=40cm²=40×10⁻⁴m²=4.0×10⁻³m²。p=F/S=19.6N÷(4.0×10⁻³m²)=4.9×10³Pa。最典型的错误是忘了 cm²→m² 要乘 10⁻⁴（1cm²=1×10⁻⁴m²），错把 40cm² 当 40m² 用，会得到放大 10⁴ 的 4.9×10⁵Pa；多乘或少乘一位则会得到 4.9×10⁴ 或 4.9×10²。",
        "score": 1
    },
    {
        "n": 5,
        "t": "choice",
        "tag": "9.1-4/综合-27",
        "scene": "中学生双脚站立对地面的压强估算",
        "q": "一名质量为 50kg 的中学生双脚站立在水平地面上，每只脚与地面的接触面积约为 0.025m²。取 g=9.8N/kg，他站立时对地面的压强约为？",
        "opts": [
            "约 1×10⁴ Pa",
            "约 2×10⁴ Pa",
            "约 1×10⁵ Pa",
            "约 490 Pa"
        ],
        "ans": 0,
        "ex": "固体压强的思路是「先求压力、再求压强」：F=G=mg=50kg×9.8N/kg=490N。双脚总接触面积 S=2×0.025m²=0.05m²。p=F/S=490N÷0.05m²=9800Pa≈1×10⁴Pa。易错点：站立是两只脚触地，别只用一只脚的面积（会算成 2×10⁴Pa）；也别把重力数值 490N 直接当成压强值 490Pa。固体先 F 后 p，与液体先 p 后 F 思路不同。",
        "score": 1
    },
    {
        "n": 6,
        "t": "choice",
        "tag": "9.1-5",
        "scene": "生活里增减压强的做法归类",
        "q": "下列做法中，属于增大压强的是？",
        "opts": [
            "书包带做得很宽",
            "铁轨铺在枕木上",
            "菜刀用久了要磨一磨，让刀刃更薄",
            "坦克装有宽大的履带"
        ],
        "ans": 2,
        "ex": "要增大压强，要么增大压力，要么减小受力面积。「磨刀」使刀刃变薄、受力面积减小，在压力一定时压强增大，容易切进物体，属于增大压强。A 宽书包带、B 枕木铺铁轨、D 宽履带，都是增大受力面积来减小压强的做法，归类相反。",
        "score": 1
    },
    {
        "n": 7,
        "t": "judge",
        "tag": "9.1-6",
        "scene": "重型平板车多轮子与压强限度",
        "q": "判断：重型平板运输车装很多个轮子，是为了增大对地面的压强，从而防止路面被压坏。",
        "opts": [
            "正确",
            "错误"
        ],
        "ans": 1,
        "ex": "错误。路面能承受的压强是有限度的，超载车辆对地面压强过大会压坏路面，所以卡车上常标「轴重 10t」等限载标志。装很多个轮子是为了增大受力面积，在压力（重力）一定时减小对地面的压强，起到保护路面的作用——它是减小压强，不是增大压强。",
        "score": 1
    },
    {
        "n": 8,
        "t": "draw",
        "tag": "9.2-7",
        "scene": "装满水的塑料袋四处被撑起",
        "q": "用手握住一个装满水的塑料袋（封口朝上），水会把袋子四周都撑得鼓起来。请在塑料袋的内壁各处画几个带箭头的线段，表示水对袋壁的压强方向。",
        "opts": [],
        "ans": null,
        "ex": "作图要点：因为液体具有流动性，对浸在其中的物体（或容器壁）向各个方向都有压强。箭头应画在袋子各处内壁上，方向垂直于内壁并指向袋外——上、下、左、右各处都要画，表示水向各个方向都产生压强。若在袋子侧面靠下的位置把箭头画得更长，还可额外体现「越深处压强越大」。",
        "score": 1
    },
    {
        "n": 9,
        "t": "probe",
        "tag": "9.2-8",
        "scene": "U形管压强计探究液体内部压强",
        "q": "用 U 形管压强计（带橡皮膜的探头）探究液体内部的压强：把探头放入水中，依次探究「同一深度、不同方向」「不同深度」和「不同液体」。下列结论或说法正确的是？",
        "opts": [
            "同一深度，转动探头改变朝向，两侧液面高度差基本不变，说明同深度向各方向压强相等",
            "同一深度，转动探头改变朝向，高度差明显变化，说明不同方向压强不同",
            "探头放得越深，高度差越小，说明越深压强越小",
            "换用密度更大的盐水，同一深度高度差变小，说明盐水压强比水小"
        ],
        "ans": 0,
        "ex": "压强计的 U 形管液面高度差反映了橡皮膜所受压强的大小（转换法）。三探究结论：①同一深度向各方向压强相等，所以转动探头朝向高度差不变，A 正确、B 错误；②深度越深压强越大，C 把方向说反了；③同一深度液体密度越大压强越大，盐水压强大、高度差应变大，D 说反了。",
        "score": 1
    },
    {
        "n": 10,
        "t": "choice",
        "tag": "9.2-8/10",
        "scene": "水塔底部液体压强只由深度决定",
        "q": "一个圆柱形水塔，塔内水面到塔底的距离为 2m（即塔内水深 2m），塔底到地面的高度为 8m。则塔底受到水的压强约为（ρ水=1.0×10³kg/m³，g=9.8N/kg）？",
        "opts": [
            "约 2×10⁴ Pa",
            "约 8×10⁴ Pa",
            "约 1×10⁵ Pa",
            "约 2×10³ Pa"
        ],
        "ans": 0,
        "ex": "液体压强公式中的「深度 h」是指所求点到自由液面（水面）的竖直距离，从液面向下量，与容器离地面的高度无关。本题 h=2m：p=ρgh=1.0×10³kg/m³×9.8N/kg×2m≈2×10⁴Pa。陷阱在「深度≠高度」——8m 是塔底离地面的高度，不是液体深度，用 8m 会错算成 8×10⁴Pa；把 2m 与 8m 相加、误把总高当深度，会错算成 1×10⁵Pa；少算一位则是 2×10³Pa。",
        "score": 1
    },
    {
        "n": 11,
        "t": "choice",
        "tag": "9.2-9/综合-27",
        "scene": "推导 p=ρgh 并计算水面下压强",
        "q": "推导液体压强公式时，在液面下 h 处取一截底面积为 S 的竖直液柱，该液柱对底面的压力等于它的重力，再除以面积即得 p=ρgh。已知水的密度为 1.0×10³kg/m³，g=9.8N/kg，则水面下 5m 处的压强约为？",
        "opts": [
            "4.9×10⁴ Pa",
            "4.9×10³ Pa",
            "4.9×10⁵ Pa",
            "9.8×10³ Pa"
        ],
        "ans": 0,
        "ex": "液体内部压强直接套 p=ρgh：p=1.0×10³kg/m³×9.8N/kg×5m=4.9×10⁴Pa。推导思路：p=F/S=G/S=ρVg/S=ρShg/S=ρgh，说明液体压强只跟液体的密度和深度有关，跟液柱底面积、容器形状、液体总量都无关——这是液体内部压强直接走「先 p 后 F」的 ρgh 路径，区别于固体「先 F 后 p」。",
        "score": 1
    },
    {
        "n": 12,
        "t": "probe",
        "tag": "9.2-11/综合-28",
        "scene": "三种形状容器的同深压强辨析",
        "q": "甲（直筒）、乙（上宽下窄）、丙（上窄下宽）三个容器的底面积相同，分别盛有相同深度的水。关于水对容器底部的压强，下列说法正确的是？",
        "opts": [
            "乙容器（上宽下窄）装的水最多，底部压强最大",
            "三个容器底部压强相同，因为液体压强只跟液体的密度和深度有关，与容器形状和水量多少无关",
            "丙容器（上窄下宽）装的水最少，底部压强最小",
            "压强大小要看水的总重量，无法只靠深度判断"
        ],
        "ans": 1,
        "ex": "液体压强 p=ρgh，只认密度和深度。三个容器同装水（密度相同）、同深（h 相同），所以底部压强相同，与容器形状、水的多少、水的总重量都无关。即使乙水量多、丙水量少，底部压强仍然一样——这正体现了「压强只跟深度、密度有关」。分析液面升降或加压等 Δp 问题时，也只看 Δp=ρgΔh，与水量多少无关。",
        "score": 1
    },
    {
        "n": 13,
        "t": "choice",
        "tag": "9.2-12",
        "scene": "U形管堵住右管口后倒水的陷阱",
        "q": "一个 U 形管里先装入一些水，两管液面相平。现在用手指把右管的管口牢牢堵住（右管不再与大气相通），然后向左管中继续倒水。此时会发生什么？",
        "opts": [
            "左管液面升高，右管液面几乎不动，两管液面不再相平",
            "左管液面升高，右管液面也同步升高，两管依然相平",
            "左、右两管的液面都保持不变",
            "右管的水会立刻从左管上方溢出"
        ],
        "ans": 0,
        "ex": "连通器里「各支管液面相平」的前提是各支管都开口、与大气相通。堵住右管管口后，右管上方被密封、不再与大气相通，就不再满足连通器的条件：向左管倒水时，右管受密封空气挤压、水面几乎不再上升，两管液面不再相平——封住管口使连通器失效。这也是茶壶盖小孔一旦被堵、茶水就倒不出来的原因。",
        "score": 1
    },
    {
        "n": 14,
        "t": "explain",
        "tag": "9.2-13",
        "scene": "茶壶盖小孔的作用",
        "q": "茶壶盖上通常留着一个小孔。请你解释：这个小孔起什么作用？如果把小孔堵住，倒茶时会出现什么现象？先自己作答，再展开参考答案对照自评。",
        "opts": [],
        "ans": null,
        "ex": "参考答案：茶壶的壶嘴与壶身构成一个连通器，倒茶时壶嘴和壶身内的水面应保持相平，水才能顺畅地从壶嘴流出。壶盖上的小孔使壶身内的水面始终与外界大气相通——茶水流出时，空气能从小孔进入壶内补充，壶内气压与外界基本一致，茶水流得顺畅。若把小孔堵住，倒水时壶内密闭空气体积变大、气压减小，外界大气压会「托」住壶嘴里的水，茶水就倒不出来（或断断续续）。",
        "score": 0
    },
    {
        "n": 15,
        "t": "judge",
        "tag": "9.3-14",
        "scene": "吸盘挂钩吸力的辨析",
        "q": "判断：吸盘钩子能牢牢吸在光滑的墙壁上挂厨具，是因为吸盘里面有「吸力」把墙壁吸住了。",
        "opts": [
            "正确",
            "错误"
        ],
        "ans": 1,
        "ex": "错误。吸盘能吸住不是因为有「吸力」，而是大气压的作用：把吸盘内的空气挤出后，盘内气压很小，外面的大气压把吸盘紧紧压在墙上。马德堡半球实验（十几匹马都拉不开）证明大气压很大；覆杯、铁桶被大气压压扁也都是大气压存在的证据。若吸盘边缘漏气、内外气压相同，吸盘就会掉落——这正说明是外面的大气压在「压」，而不是里面有什么「吸力」。",
        "score": 1
    },
    {
        "n": 16,
        "t": "choice",
        "tag": "9.3-15",
        "scene": "托里拆利实验水银柱不降的原因",
        "q": "托里拆利实验中，把约 1m 长、一端封闭的玻璃管装满水银，倒立在水银槽里，管中水银柱下降到某个高度后不再下降，管顶出现一段真空。水银柱能维持不再下降，说明？",
        "opts": [
            "是管外水银槽上面的大气压支撑住了这段水银柱（水银柱产生的压强与大气压相平衡）",
            "是管顶这段真空产生的「吸力」把水银柱吸住了",
            "水银柱下降是因为水银有流动性，与大气压无关",
            "管内的真空部分有一股向上的托力在支撑水银柱"
        ],
        "ans": 0,
        "ex": "真空里既没有空气、也没有「吸力」或「托力」。水银柱不再下降，是因为管外水银槽液面处的大气压，恰好等于管内这段水银柱产生的压强，二者平衡：p₀=p水银柱=ρ水银gh。所以大气压的大小就等于这段水银柱的压强，这就是托里拆利测大气压的原理。",
        "score": 1
    },
    {
        "n": 17,
        "t": "choice",
        "tag": "9.3-16",
        "scene": "用水代替水银做托里拆利的高度",
        "q": "一个标准大气压约能支持 760mm 高的水银柱。若改用水做同样的实验（ρ水=1.0×10³kg/m³，ρ水银=13.6×10³kg/m³），一个标准大气压约能支持多高的水柱？",
        "opts": [
            "约 760mm",
            "约 10m",
            "约 1.03m",
            "约 103m"
        ],
        "ans": 1,
        "ex": "同一大气压能支持的液柱高度与液体密度成反比：ρ水gh水=ρ水银gh水银，h水=h水银×(ρ水银/ρ水)=760mm×13.6≈10336mm≈10.3m（约 10m）。这正是托里拆利选用水银而不用水的原因——用水做，玻璃管要超过 10m 长，极不方便。若忘了水银密度是水的 13.6 倍，会错答 760mm；小数点移错会得到 1.03m 或 103m。也可用 p₀=1.013×10⁵Pa 验算：p₀=ρ水gh水=1.0×10³×9.8×10.3≈1.01×10⁵Pa，与标准大气压一致。",
        "score": 1
    },
    {
        "n": 18,
        "t": "judge",
        "tag": "9.3-17",
        "scene": "托里拆利实验管子倾斜的陷阱",
        "q": "判断：托里拆利实验中，把竖直的玻璃管倾斜一些，管中水银柱的竖直高度会减小，所以测出的大气压会偏小。",
        "opts": [
            "正确",
            "错误"
        ],
        "ans": 1,
        "ex": "错误。陷阱辨析：管子倾斜时，水银柱沿管方向的「长度」确实变长，但它从槽内水银面到管内液柱顶端的「竖直高度」保持不变，仍是约 760mm。托里拆利测量的是竖直高度差，所以倾斜、换成更粗的管子、把管子插得更深，读数都不变；只有混入空气（管顶不再是真空）时，水银柱才会下降、读数偏小。",
        "score": 1
    },
    {
        "n": 19,
        "t": "judge",
        "tag": "9.3-18",
        "scene": "海拔越高大气压的变化判断",
        "q": "判断：海拔越高，空气越稀薄，大气压越大。",
        "opts": [
            "正确",
            "错误"
        ],
        "ans": 1,
        "ex": "错误。海拔越高、空气越稀薄，大气压越小——在海拔 3000m 以内，大约每升高 10m，大气压减小约 100Pa。所以高原上气压低，水的沸点也低，登山运动员到高海拔处常需携带氧气。",
        "score": 1
    },
    {
        "n": 20,
        "t": "explain",
        "tag": "9.3-19",
        "scene": "高原压力锅煮饭的原理",
        "q": "在海拔较高的高原上，用普通锅很难把饭煮熟，而改用高压锅（压力锅）就能把饭煮熟。请你解释原因。先自己作答，再展开参考答案对照自评。",
        "opts": [],
        "ans": null,
        "ex": "参考答案：液体的沸点随气压的降低而降低、随气压的升高而升高。高原上大气压低，水的沸点低于 100℃（可能只有 80℃ 左右），达不到把饭煮熟所需的高温，所以普通锅煮不熟饭。高压锅密封，加热时锅内气压升高，水的沸点也随之升高（可超过 100℃），锅内温度更高，所以能把饭煮熟。",
        "score": 0
    },
    {
        "n": 21,
        "t": "probe",
        "tag": "9.3-20/综合-29",
        "scene": "自制气压计乘电梯的液面变化",
        "q": "把装水的瓶子倒插入水槽，瓶内水面上方留一段空气柱，做成一个简易气压计。乘电梯从 2 楼升到 12 楼时，观察到伸入瓶内的细管中液柱（或瓶内水面）上升。这一现象说明？",
        "opts": [
            "高楼层大气压较高，把更多水压进瓶里",
            "高楼层大气压较低，瓶内密闭气体压强相对更大，把水「顶」上去使液柱上升",
            "高楼层温度较低，水受冷收缩导致液面上升",
            "这是重力随高度变化造成的"
        ],
        "ans": 1,
        "ex": "自制气压计原理：瓶内密闭空气的压强基本保持不变，而外界大气压随海拔升高而减小。到了高楼层，外界气压降低、小于瓶内气压，瓶内空气就把水推入细管（或使瓶内水面上升），从而读出外界气压的变化。因此本实验是通过液面升降来「操作」读数，原理上近似一个与大气相通的 U 形液柱装置。2 楼升到 12 楼高度增大、气压降低，所以液柱上升。",
        "score": 1
    },
    {
        "n": 22,
        "t": "probe",
        "tag": "9.4-21/综合-29",
        "scene": "抽水机两个阀门单向开启的作用",
        "q": "自制活塞式抽水机里有两个阀门（单向活门）。关于这两个阀门的作用，下列说法正确的是？",
        "opts": [
            "两个阀门都只能向同一个方向（向上）打开，这是保证能连续把水抽上来的关键",
            "两个阀门可以双向开启，并不影响抽水",
            "阀门只是起装饰作用，抽水靠的是活塞本身",
            "阀门只能向下打开，水靠重力自己流进去"
        ],
        "ans": 0,
        "ex": "抽水机的两个阀门都只能向同一个方向（向上）打开，用来控制水流方向：提活塞时下方阀门开、上方关，水进入下方空间；压活塞时下方阀门关、上方开，水被推到活塞上方；再提活塞时上方阀门关闭「托」住已提起的水，同时下方阀门又打开进水。只向上开的单向阀门让水只能往上走、不能回流，是抽水机连续抽水的关键。若阀门双向可开（或活塞漏气），水就会回盆、抽不上来——正如 U 形管封口失效液面不再齐平，单向密封是这类装置成立的前提。",
        "score": 1
    },
    {
        "n": 23,
        "t": "explain",
        "tag": "9.4-22",
        "scene": "抽水机一提一压的连续抽水原理",
        "q": "用手上下抽动活塞式抽水机的活塞（一提一压），水就被连续不断地从井里抽上来。请你解释「提—压—再提」这个过程中，水是怎样一步一步被送上来的？先自己作答，再展开参考答案对照自评。",
        "opts": [],
        "ans": null,
        "ex": "参考答案：这是「提、压、再提」的三态循环。①提活塞：活塞下方空间变大、气压减小，下方阀门 A 打开（上方阀门 B 关闭），井里的水在大气压作用下被压进活塞下方；②压活塞：下方空间变小，阀门 A 关闭，活塞下方的水顶开上方阀门 B，流到活塞上方；③再提活塞：阀门 B 关闭，把已到上方的水「托」住不再回落，同时阀门 A 又打开、井水再次进入下方。这样一提一压反复循环，水就被一级一级送到高处。两个阀门都只能向上开，是循环成立的关键。",
        "score": 0
    },
    {
        "n": 24,
        "t": "choice",
        "tag": "9.4-23",
        "scene": "抽水机吸水扬程上限计算",
        "q": "大气压约为 1.0×10⁵Pa（本题计算取此近似值），水的密度为 1.0×10³kg/m³，g=9.8N/kg。把活塞式抽水机放在井口上方抽水时，最多能把水抽到约多高的地方（指井水面到抽水机吸水口的竖直高度）？",
        "opts": [
            "约 10m",
            "约 1.0m",
            "约 100m",
            "只要力气够大，想抽多高都行（不受大气压限制）"
        ],
        "ans": 0,
        "ex": "靠大气压「吸」水的抽水机，能支持的水柱有上限，该极限高度 h=p₀/(ρg)=1.0×10⁵Pa÷(1.0×10³kg/m³×9.8N/kg)≈10.2m（约 10m）。超过约 10m，大气压托不起更高的水柱，就抽不上来了。现实中的深水井是把泵放到井水里、从下往上推水，才不受这个约 10m 吸水扬程的限制。（注：本题用 p₀=1.0×10⁵Pa 的近似值计算；取标准大气压 1.013×10⁵Pa 时极限约为 10.3m。）",
        "score": 1
    },
    {
        "n": 25,
        "t": "choice",
        "tag": "9.5-24/25/26",
        "scene": "变径管细处流速大压强小的陷阱",
        "q": "一段水平放置的水管，左边较粗、右边较细（变径管），水从粗管流向细管，细管处水流得更快。关于细管处水的情况，下列说法正确的是？",
        "opts": [
            "细管处水流流速大，压强也大",
            "细管处水流流速大，压强小",
            "细管处水流流速小，压强大",
            "细管处和粗管处的压强一样大"
        ],
        "ans": 1,
        "ex": "在流体中，流速越大的位置，压强越小（对液体和气体都成立）。水从粗管进入细管，单位时间通过的水量相同，细管横截面积小、流速就大，所以细管处压强反而比粗管处小。这与「流速大＝冲击力大＝压强大」的直觉相反，是本章最常见的迷思。火车站安全线（人若越线会被推向疾驰的车）、两船并行时的「船吸」、喷雾器吸管吹水，以及飞机机翼上凸下平产生升力，都源于同一条「流速大压强小」的规律。",
        "score": 1
    }
];

  /* ---- 判分引擎：计分题 = score 求和（22）；explain 3 道 score=0 自评不计分；draw 2 道自画自评计分 ---- */
  var SCORING = QS.reduce(function (s, q) { return s + q.score; }, 0);
  var state = { answered: [], right: 0 };

  window.__probe = { stamp: STAMP, qsSha256: QS_SHA256, qCount: QS.length, scoring: SCORING,
    typeCounts: QS.reduce(function (m, q) { m[q.t] = (m[q.t] || 0) + 1; return m; }, {}) };

  function el(id) { return document.getElementById(id); }
  function updScore() {
    el('score').textContent = '答对 ' + state.right + ' / ' + SCORING;
    var n = state.answered.filter(function (v) { return v; }).length;
    if (n === QS.length) {
      el('done-text').textContent = '完成！计分题答对 ' + state.right + ' / ' + SCORING +
        '（另有 ' + QS.filter(function (q) { return q.score === 0; }).length + ' 道解释题已自评）' +
        (state.right === SCORING ? ' 🎉 计分题全对' : '');
      el('done').classList.add('show');
    }
  }

  function feedback(card, ok) {
    var fb = card.querySelector('.fb');
    fb.className = 'fb ' + (ok ? 'ok' : 'bad');
    fb.innerHTML = (ok ? '✅ 答对了！' : '❌ 答错了。') + '<br>' + card._ex;
  }

  /* ---- 选择/判断/探究（choice/judge/probe 承载）渲染 ---- */
  function renderChoice(card, qi) {
    var q = QS[qi], box = document.createElement('div'); box.className = 'opts';
    q.opts.forEach(function (txt, i) {
      var b = document.createElement('button'); b.className = 'opt';
      b.textContent = (q.t === 'judge' ? '' : 'ABCD'.charAt(i) + '. ') + txt;
      b.onclick = function () {
        if (state.answered[qi]) return;
        state.answered[qi] = true;
        var ok = i === q.ans; if (ok) state.right++;
        box.querySelectorAll('.opt').forEach(function (btn, j) {
          btn.disabled = true;
          if (j === q.ans) btn.classList.add('right');
          else if (j === i) btn.classList.add('wrong');
        });
        feedback(card, ok); updScore();
      };
      box.appendChild(b);
    });
    card.appendChild(box);
  }

  /* ---- 解释题（自答·score=0 不计分）渲染 ---- */
  function renderReveal(card, qi) {
    var think = document.createElement('div'); think.className = 'think';
    think.textContent = '💭 想一想：先在心里或纸上写出自己的答案，再展开参考答案对照。';
    card.appendChild(think);
    var ref = document.createElement('div'); ref.className = 'refans';
    ref.textContent = card._ex;
    card.appendChild(ref);
    var row = document.createElement('div'); row.className = 'opts';
    var b1 = document.createElement('button'); b1.textContent = '展开参考答案';
    b1.onclick = function () { ref.classList.add('show'); b1.disabled = true; b2.disabled = false; };
    var b2 = document.createElement('button'); b2.className = 'selfbtn'; b2.textContent = '我已自评';
    b2.disabled = true;
    b2.onclick = function () {
      if (state.answered[qi]) return;
      state.answered[qi] = true;
      b2.classList.add('done'); b2.textContent = '已自评 ✓';
      updScore();
    };
    row.appendChild(b1); row.appendChild(b2);
    card.appendChild(row);
  }

  /* ---- 作图题（纸上自画 → 对照作图要点自评·score=1 计分）渲染 ---- */
  function renderDraw(card, qi) {
    var think = document.createElement('div'); think.className = 'think';
    think.textContent = '✏️ 画一画：先在纸上按题目要求画出示意图，再展开作图要点对照自评。';
    card.appendChild(think);
    var ref = document.createElement('div'); ref.className = 'refans';
    ref.textContent = card._ex;
    card.appendChild(ref);
    var row = document.createElement('div'); row.className = 'opts';
    var b1 = document.createElement('button'); b1.textContent = '展开作图要点';
    var b2 = document.createElement('button'); b2.className = 'selfbtn'; b2.textContent = '✓ 我画对了';
    var b3 = document.createElement('button'); b3.className = 'missbtn'; b3.textContent = '✗ 还需练习';
    b2.disabled = true; b3.disabled = true;
    b1.onclick = function () { ref.classList.add('show'); b1.disabled = true; b2.disabled = false; b3.disabled = false; };
    function grade(ok) {
      if (state.answered[qi]) return;
      state.answered[qi] = true;
      if (ok) state.right++;
      b2.disabled = true; b3.disabled = true;
      if (ok) { b2.classList.add('done'); b2.textContent = '已自评 ✓ 画对了'; }
      else { b3.classList.add('done'); b3.textContent = '已自评 ✗ 还需练习'; }
      updScore();
    }
    b2.onclick = function () { grade(true); };
    b3.onclick = function () { grade(false); };
    row.appendChild(b1); row.appendChild(b2); row.appendChild(b3);
    card.appendChild(row);
  }

  /* ---- 总渲染 ---- */
  function render() {
    state = { answered: [], right: 0 };
    el('done').classList.remove('show');
    var quiz = el('quiz'); quiz.innerHTML = '';
    QS.forEach(function (q, qi) {
      var card = document.createElement('div'); card.className = 'qcard'; card._ex = q.ex;
      var head = document.createElement('div'); head.className = 'qhead';
      head.innerHTML = '<span class="qnum">' + q.n + ' · ' + q.tag + '</span><span class="qtext"></span>';
      head.querySelector('.qtext').textContent = q.q;
      card.appendChild(head);
      if (q.t === 'explain') renderReveal(card, qi);
      else if (q.t === 'draw') renderDraw(card, qi);
      else renderChoice(card, qi);
      var fb = document.createElement('div'); fb.className = 'fb'; card.appendChild(fb);
      quiz.appendChild(card);
    });
    updScore();
  }

  el('btn-retry').onclick = render;
  render();
  var ld = el('loading'); ld.classList.add('fade');
  setTimeout(function () { ld.style.display = 'none'; }, 500);

  /* ---- 探针（?probe=1 → window.PROBE_RESULTS，格式同 R29a：summary 'DONE pass=N fail=M'） ---- */
  if (location.search.indexOf('probe=1') >= 0) {
    var results = [];
    function add(name, ok, detail) { results.push({ name: name, ok: !!ok, detail: detail === undefined ? '' : String(detail) }); }
    function strip(s) { return String(s).replace(/\s+/g, ''); }
    add('P1.stamp', document.documentElement.getAttribute('data-stamp') === STAMP, 'html=' + document.documentElement.getAttribute('data-stamp'));
    var cerr = window.__consoleErrors || [];
    add('P2.console0', cerr.length === 0, JSON.stringify(cerr));
    add('P3.qCount25', QS.length === 25, 'n=' + QS.length);
    var tc = window.__probe.typeCounts;
    add('P4.types10-5-3-2-5', tc.choice === 10 && tc.judge === 5 && tc.explain === 3 && tc.draw === 2 && tc.probe === 5, JSON.stringify(tc));
    add('P5.scoring22', SCORING === 22, 'scoring=' + SCORING);
    add('P6.sha256', /^[0-9a-f]{64}$/.test(QS_SHA256), QS_SHA256);
    var BANNED = ['帕斯卡定律', '伯努利', '连续性方程', '波义耳'];
    var body = strip(document.body.textContent || '');
    var hits = BANNED.filter(function (w) { return body.indexOf(strip(w)) >= 0; });
    add('P7.banned0', hits.length === 0, hits.join(','));
    var cards = document.querySelectorAll('#quiz .qcard').length;
    add('P8.domCards25', cards === 25 && el('score').textContent === '答对 0 / 22', 'cards=' + cards + ' score=' + el('score').textContent);
    var failed = results.filter(function (r) { return !r.ok; }).map(function (r) { return r.name + (r.detail ? '(' + r.detail + ')' : ''); });
    window.PROBE_RESULTS = { stamp: STAMP, page: 'practice', results: results, failed: failed,
      summary: 'DONE pass=' + results.filter(function (r) { return r.ok; }).length + ' fail=' + failed.length };
  }
})();
