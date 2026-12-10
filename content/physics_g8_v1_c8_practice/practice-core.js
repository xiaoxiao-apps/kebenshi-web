/* 练习本 · 第8章 运动和力 —— 25 题原创题库 + 判分引擎
 * 题型：选择10／判断5／解释(自答)3／作图2／探究5；计分题 22（解释 3 题自评不计分）。
 * kp 映射 tag=覆盖矩阵行号：8.1-1~3 / 8.2-1~4,6 / 8.3-1~4 / 8.4-1~3。
 * 情景全部自创改写，数值题 g=9.8N/kg。共享打磨：滚动条/移动端/加载遮罩见 index.html。 */
(function () {
  'use strict';

  var PAL = { text: '#28323d', sub: '#6b7885', accent: '#2563eb', ok: '#16a34a', wrong: '#dc2626',
    lamp: '#f5c542', lampDark: '#c99a1e', ceil: '#8a6d4a', box: '#d64545', boxDark: '#a83232',
    rope: '#94a3b8', arrowA: '#2563eb', arrowB: '#7c3aed', arrowR: '#dc2626' };

  var QS = [
    { t: 'choice', tag: '8.1-1', scene: '冰壶在冰面上逐渐减速停下',
      q: '冰壶离开运动员的手后，在冰面上逐渐变慢最终停下。下列说法正确的是？',
      opts: ['冰壶会停下，说明运动需要力来维持',
             '冰壶能继续滑行是因为惯性，变慢是因为受到阻碍它运动的阻力',
             '冰壶滑得越慢，它的惯性越小',
             '冰壶若不受任何力，会立刻停下来'], ans: 1,
      ex: '力不是维持运动的原因，而是改变运动状态的原因：冰壶靠惯性保持原来的运动继续滑行，冰面阻力使它的运动状态改变（越来越慢）。惯性只跟质量有关，与速度大小无关；若不受力（合力为0），冰壶将保持匀速直线运动，不会停下。' },
    { t: 'choice', tag: '8.1-1', scene: '科学兴趣小组讨论牛顿第一定律的来源与检验',
      q: '关于牛顿第一定律，下列说法正确的是？',
      opts: ['它能用实验直接验证，是纯实验得到的规律',
             '它在大量经验事实基础上通过进一步推理概括得出，不可能用实验直接验证',
             '它只是一种猜想，推出的结论都不可靠',
             '它说明不受力的物体一定处于静止状态'], ans: 1,
      ex: '周围物体都受力，无法制造完全不受力的环境，所以定律不能用实验直接验证；它是在「阻力越小、物体滑行越远」等经验事实基础上，经过科学推理概括得出的，由它推出的一切结论都经受住了实践检验。不受力时，原来运动的物体将保持匀速直线运动，不一定静止。' },
    { t: 'judge', tag: '8.1-1', scene: '班级辩论赛上判断力与运动的关系',
      q: '判断：物体必须受到力的作用才能运动；一旦不受力，运动的物体就会立即静止。',
      opts: ['正确', '错误'], ans: 1,
      ex: '错误。牛顿第一定律表明：不受力（或合力为0）时，原来静止的物体保持静止，原来运动的物体保持匀速直线运动。维持运动不需要力，力是改变物体运动状态的原因。' },
    { t: 'choice', tag: '8.1-2', scene: '满载货轮与空载货轮的惯性比较',
      q: '同一艘货轮，满载时与空载时相比，下列关于惯性的判断正确的是？',
      opts: ['满载时惯性大，因为它的质量大',
             '空载时惯性大，因为它容易开得更快',
             '两次惯性一样大，因为是同一艘船',
             '惯性跟速度有关，无法比较'], ans: 0,
      ex: '质量是惯性大小的量度：质量越大，惯性越大，运动状态越难改变。惯性是物体的固有属性，只跟质量有关，跟受力情况、运动状态、速度大小都无关——满载货轮质量大，惯性大，所以更难启动也更难刹住。' },
    { t: 'judge', tag: '8.1-2', scene: '军事科普视频弹幕里的说法',
      q: '判断：高速飞行的子弹惯性很大，缓慢行驶的卡车惯性很小。',
      opts: ['正确', '错误'], ans: 1,
      ex: '错误。惯性只由质量决定，与速度无关：子弹质量只有几克，卡车质量有几吨，卡车的惯性远大于子弹。「速度大就惯性大」是把惯性和动能混淆了的常见误区。' },
    { t: 'inquiry', tag: '8.1-2', scene: '小明用同一斜面探究加装砝码对小车滑行距离的影响',
      q: '同一辆小车从同一斜面顶端由静止滑下，先空车滑一次，再在车上加两个砝码滑一次，都滑上同一块水平木板。两次小车在木板上滑行的距离相比，下列判断和分析正确的是？',
      opts: ['加砝码那次滑得更远，因为质量越大惯性越大',
             '加砝码那次滑得更近，因为质量越大阻力越小',
             '两次滑行距离相同：质量变大惯性虽变大，但对木板的压力变大、受到的阻力也同比例变大',
             '无法比较，因为两次到斜面底端的速度不同'], ans: 2,
      ex: '陷阱辨析：直觉上「质量大惯性大，应滑得更远」，但滑动摩擦力随压力增大而同比例增大——加砝码后阻力与质量同比增加，速度减小的快慢不变；又因为同坡同高由静止滑下，两次到底端速度相同，所以滑行距离相同。「惯性大」并不等于「滑得远」。' },
    { t: 'reveal', tag: '8.1-3', scene: '雨天进门前甩掉湿伞上的水珠',
      q: '下雨天进门前，手握伞柄用力甩几下湿伞，伞面上的水珠就被甩掉了。先想一想这是怎样利用惯性的，再展开参考答案对照自评。',
      ex: '参考答案：甩伞时，伞和水珠一起运动；手让伞突然停下（或突然改变方向）时，水珠由于惯性要保持原来的运动状态，继续向前运动，于是脱离伞面被甩出去。这就是利用惯性把水珠「留」在原来的运动里。' },
    { t: 'reveal', tag: '8.1-3', scene: '地铁站台上列车突然起动时站立的乘客',
      q: '地铁站台上，列车从静止突然加速起动的瞬间，车厢里站立的乘客身体会向后仰。先想一想原因，再展开参考答案对照自评。',
      ex: '参考答案：列车突然起动时，乘客的脚（及下半身）随车厢地板一起向前运动，而上半身由于惯性仍要保持原来的静止状态，相对脚下落后，所以身体向后仰。防范办法是抓稳扶手，让上身也被带动。' },
    { t: 'judge', tag: '8.2-1', scene: '工地塔吊匀速吊起一捆建材',
      q: '判断：塔吊把一捆建材沿竖直方向匀速吊起时，钢丝绳对建材的拉力大于建材所受的重力。',
      opts: ['正确', '错误'], ans: 1,
      ex: '错误。陷阱辨析：匀速直线运动属于平衡状态，建材竖直方向只受拉力和重力，二力彼此平衡——大小相等、方向相反、在同一直线上。「向上运动」不代表拉力大于重力；只有加速上升时拉力才大于重力。' },
    { t: 'choice', tag: '8.2-2', scene: '轻质纸片被左右两根细线水平拉住悬在空中',
      q: '轻质纸片悬在空中，被左右两根细线沿水平方向拉住而静止。下列分析正确的是？',
      opts: ['在左端细线下多挂一个钩码后纸片仍静止，此时两拉力依然彼此平衡',
             '把纸片扭转一个角度使两细线不在同一直线上，松手后纸片仍能保持静止',
             '纸片静止时，两个拉力必定大小相等、方向相反，并且作用在同一直线上、同一个纸片上',
             '两个拉力作用在细线两端，跟纸片是否平衡没有关系'], ans: 2,
      ex: '二力平衡四个条件缺一不可：同体、等值、反向、共线。A 中多挂钩码后两力不等值，纸片会向左运动；B 中扭转后两力不共线，松手纸片会转动回到两力共线的位置；D 错——两拉力通过细线最终都作用在纸片上，必须「同体」才谈得上平衡。' },
    { t: 'inquiry', tag: '8.2-2', scene: '小组用小车、滑轮和托盘设计二力平衡探究方案',
      q: '探究二力平衡的条件：小车放在光滑水平桌面上，两端细线跨过滑轮各挂一个托盘。下列实验设计与对应研究目的搭配正确的是？',
      opts: ['在两托盘里放质量不相等的钩码——研究二力是否必须大小相等',
             '把小车扭转一个角度后释放——研究二力是否必须大小相等',
             '用带轮的小车代替木块——是为了增大摩擦让现象更明显',
             '只在一端托盘加钩码——研究二力是否必须在同一直线上'], ans: 0,
      ex: '探究时每次只改变一个条件：钩码质量不等→改变力的大小，看小车能否平衡，A 搭配正确；扭转角度→改变两力是否共线，B 目的写错；用小车是用滚动代替滑动来减小摩擦的干扰，C 说反；D 中只加一端钩码研究的是「不受两个力时不能平衡」，与共线无关。' },
    { t: 'choice', tag: '8.2-3', scene: '教室天花板上的吊灯用电线悬挂静止',
      q: '教室里的吊灯质量为 2kg，用电线悬挂着静止不动。取 g=9.8N/kg，电线对吊灯的拉力大小和方向是？',
      opts: ['19.6N，竖直向上', '19.6N，竖直向下', '2N，竖直向上', '无法确定，还要知道电线的长度'], ans: 0,
      ex: '吊灯静止处于平衡状态，竖直方向拉力与重力彼此平衡：大小 F = G = mg = 2kg × 9.8N/kg = 19.6N，方向与重力相反——竖直向上。弹簧测力计测重力正是利用了这一二力平衡原理。' },
    { t: 'judge', tag: '8.2-3', scene: '小强水平推仓库里沉重的木箱没推动',
      q: '判断：小强沿水平方向用力推一只沉重的木箱，木箱纹丝不动，说明此时推力小于地面对木箱的摩擦力。',
      opts: ['正确', '错误'], ans: 1,
      ex: '错误。陷阱辨析：木箱没推动＝保持静止＝平衡状态，水平方向推力与摩擦力彼此平衡，大小相等、方向相反。「推不动」不是因为推力小于摩擦力，恰恰是因为二力相等抵消；推力增大，摩擦力也同步增大到相等为止。' },
    { t: 'choice', tag: '8.2-4', scene: '屋檐挂钩下用麻绳吊着一只花篮静止',
      q: '一只花篮用麻绳挂在屋檐的挂钩下静止。下列各对力中，属于相互作用力（作用力与反作用力）的是？',
      opts: ['花篮受到的重力 与 麻绳对花篮的拉力',
             '花篮对麻绳的拉力 与 麻绳对花篮的拉力',
             '花篮受到的重力 与 花篮对麻绳的拉力',
             '麻绳受到的重力 与 花篮对麻绳的拉力'], ans: 1,
      ex: '相互作用力作用在两个相互作用的物体上：花篮拉绳、绳拉花篮，正是花篮与麻绳间的一对相互作用，等大反向同性质。A 是一对平衡力——都作用在花篮上；C 两力性质不同、也不是互为施力受力对象；D 两力大小一般不等，不构成相互作用。' },
    { t: 'sketch', tag: '8.2-6', ans: 0, scene: '教室里悬挂静止的吊灯受力示意图四选一',
      q: '教室里的吊灯用一根电线悬挂着，静止不动。图中 F 表示电线对吊灯的拉力、G 表示吊灯的重力。点击 A/B/C/D 一个图框，选出受力示意图画得完全正确的一项。',
      svg: function (pick) {
        function vArrow(x, y0, y1, color, lab) {
          var dir = y1 > y0 ? 1 : -1, hy = y1 - dir * 9;
          return '<line x1="' + x + '" y1="' + y0 + '" x2="' + x + '" y2="' + hy + '" stroke="' + color + '" stroke-width="3"/>' +
            '<polygon points="' + x + ',' + y1 + ' ' + (x - 5.5) + ',' + hy + ' ' + (x + 5.5) + ',' + hy + '" fill="' + color + '"/>' +
            '<text x="' + (x + 9) + '" y="' + (y1 + dir * 4 + 4) + '" font-size="13" font-weight="700" fill="' + color + '">' + lab + '</text>';
        }
        function cell(i, ox, oy, arrows, lab) {
          var border = '#d7dee6';
          if (pick !== undefined) {
            if (i === 0) border = PAL.ok;
            else if (i === pick) border = PAL.wrong;
          }
          var s = '<g transform="translate(' + ox + ',' + oy + ')">';
          s += '<rect x="0" y="0" width="200" height="170" rx="10" fill="#f8fafc" stroke="' + border + '" stroke-width="' + (border === '#d7dee6' ? 2 : 3.5) + '"/>';
          s += '<rect x="30" y="10" width="140" height="8" fill="' + PAL.ceil + '"/>';
          s += '<line x1="100" y1="18" x2="100" y2="62" stroke="' + PAL.rope + '" stroke-width="3"/>';
          s += '<path d="M76,62 L124,62 L113,92 L87,92 Z" fill="' + PAL.lamp + '" stroke="' + PAL.lampDark + '" stroke-width="2"/>';
          s += '<circle cx="100" cy="77" r="3" fill="' + PAL.text + '"/>';
          s += arrows;
          s += '<text x="100" y="160" font-size="16" font-weight="800" fill="' + PAL.sub + '" text-anchor="middle">' + lab + '</text>';
          s += '<rect x="0" y="0" width="200" height="170" rx="10" fill="transparent" data-i="' + i + '" style="cursor:pointer"/>';
          return s + '</g>';
        }
        var s = '<svg class="fig" viewBox="0 0 420 360" xmlns="http://www.w3.org/2000/svg">';
        s += cell(0, 5, 5, vArrow(100, 77, 127, PAL.arrowA, 'G') + vArrow(100, 77, 27, PAL.arrowR, 'F'), 'A');
        s += cell(1, 215, 5, vArrow(100, 77, 113, PAL.arrowA, 'G') + vArrow(100, 77, 13, PAL.arrowR, 'F'), 'B');
        s += cell(2, 5, 185, vArrow(100, 77, 127, PAL.arrowA, 'G') + vArrow(74, 77, 27, PAL.arrowR, 'F'), 'C');
        s += cell(3, 215, 185, vArrow(100, 77, 27, PAL.arrowA, 'G') + vArrow(100, 77, 127, PAL.arrowR, 'F'), 'D');
        s += '</svg>';
        return s;
      },
      ex: '正确示意图是 A：吊灯静止（平衡状态），拉力 F 与重力 G 满足二力平衡四条件——同体（都画在吊灯重心上）、等值（箭头一样长）、反向（一个竖直向下一个竖直向上）、共线（在同一条竖直线上）。B 两箭头长短不等；C 两力错开不共线；D 把重力方向画反了。' },
    { t: 'judge', tag: '8.3-1', scene: '校运动会拔河比赛甲队战胜乙队',
      q: '判断：运动会拔河比赛，甲队战胜乙队，说明比赛中甲队对绳子的拉力大于乙队对绳子的拉力。',
      opts: ['正确', '错误'], ans: 1,
      ex: '错误。陷阱辨析：比赛相持或移动时，同一根绳两端张力处处相等——两队对绳子的拉力总是大小相等的。胜负取决于各队受到的地面摩擦力：赢方受到的地面摩擦力更大，且该摩擦力方向指向赢方的运动方向，是赢方前进的动力。' },
    { t: 'inquiry', tag: '8.3-2', scene: '用弹簧测力计匀速拉动木块测滑动摩擦力',
      q: '用弹簧测力计沿水平方向匀速直线拉动长木板上的木块，测木块与木板间的滑动摩擦力。示数稳定在 2.6N 时，滑动摩擦力的大小及分析正确的是？',
      opts: ['2.6N：匀速直线运动时拉力与滑动摩擦力是一对平衡力，大小相等',
             '大于 2.6N：拉力要先「压过」摩擦力才拉得动木块',
             '小于 2.6N：测力计示数总比实际摩擦力偏大',
             '无法确定：必须让木块加速运动，示数才等于摩擦力'], ans: 0,
      ex: '测量原理是二力平衡的转换：木块做匀速直线运动时处于平衡状态，水平方向拉力与滑动摩擦力大小相等、方向相反，所以示数 2.6N 就是摩擦力大小。这也是必须「水平匀速拉动」的原因——加速或减速时拉力不等于摩擦力，示数不能直接当摩擦力读。' },
    { t: 'inquiry', tag: '8.3-3', scene: '小雨探究滑动摩擦力与压力关系的方案设计',
      q: '要探究「滑动摩擦力的大小与接触面所受压力的关系」，下列实验设计符合控制变量法的是？',
      opts: ['同一木块，先在木板上测摩擦力，再在毛巾上测摩擦力',
             '同一木块放在同一木板上，先平放测摩擦力，再在木块上加钩码后测摩擦力',
             '木块和铁块分别放在同一木板上滑动，测各自的摩擦力',
             '同一木块在同一木板上，先慢速滑动测一次，再快速滑动测一次'], ans: 1,
      ex: '研究摩擦力与压力的关系，只能改变压力，控制接触面粗糙程度和材料相同：B 在同一木板上加钩码，只改变了压力，符合要求。A 改变的是粗糙程度；C 同时改变了材料和压力，无法比较；D 改变的是滑动快慢，而速度本来就不是要研究的因素。' },
    { t: 'inquiry', tag: '8.3-3', scene: '小芳检验「接触面积越大滑动摩擦力越大」的猜想',
      q: '小芳猜想「物体与接触面的接触面积越大，滑动摩擦力越大」。她用同一木块（各面粗糙程度相同、面积不同）在同一长木板上，分别平放和侧放匀速拉动测摩擦力。下列判断正确的是？',
      opts: ['实验会支持猜想：平放时接触面积大，摩擦力更大',
             '两次摩擦力几乎相等：滑动摩擦力与接触面积大小无关，猜想被证伪',
             '侧放时摩擦力更大，因为面积小压强就大',
             '该实验无法检验猜想，因为没有使用控制变量法'], ans: 1,
      ex: '平放和侧放时，压力（都等于木块重力）和接触面粗糙程度都不变，只改变了接触面积——这正是控制变量法。实验结果是两次示数几乎相等：滑动摩擦力的大小只与压力、接触面粗糙程度（及材料）有关，与接触面积大小、滑动速度都无关，猜想被证伪。' },
    { t: 'reveal', tag: '8.3-4', scene: '冬天爷爷骑三轮车经过冰雪小巷',
      q: '冬天小巷结了冰雪，骑三轮车容易打滑。先想一想：可以采取哪些措施增大摩擦、哪些措施减小摩擦？各写出两条并说明依据的物理道理，再展开参考答案对照自评。',
      ex: '参考答案——增大摩擦：①在结冰路面撒煤渣或细沙（增大接触面粗糙程度）；②给车轮增加配重、刹车时用力捏闸（增大压力）。减小摩擦：①给车轴加润滑油或改装滚动轴承（使接触面分离／用滚动代替滑动）；②把相互滑动的零件表面打磨光滑（减小接触面粗糙程度）。其他合理答案也可，关键是把「增大压力／增大粗糙程度」与「减小压力／减小粗糙程度／滚动代滑动／接触面分离」对应正确。' },
    { t: 'choice', tag: '8.4-1', scene: '两位同学合抬书箱与一位老师单独抬同一箱书',
      q: '两位同学合作用竖直向上的力把一箱书匀速抬上楼；一位老师单独用竖直向上的力也能把同一箱书匀速抬上楼。关于合力，下列说法正确的是？',
      opts: ['老师的力与两位同学的力是一对平衡力',
             '老师单独用的力可以看作两位同学那两个力的合力，因为作用效果相同',
             '合力一定比分力中的每一个都大',
             '只有两个力方向相反时才谈得上合力'], ans: 1,
      ex: '如果一个力单独作用的效果与几个力共同作用的效果相同（都能把同一箱书匀速抬上楼），这个力就叫那几个力的合力——这是等效替代的思想。合力与分力是「等效替代」关系，不是同时作用在同一物体上，谈不上平衡，A 错；C 是常见误区——合力可能比分力小，甚至为零；同向、反向的二力都能合成，D 错。' },
    { t: 'choice', tag: '8.4-2', scene: '仓库木箱被两根绳沿同一直线向东向西拉',
      q: '一只木箱在水平地面上被两根绳沿同一直线拉动：甲绳向东用 25N 的力拉，乙绳向西用 15N 的力拉。两力的合力大小和方向是？',
      opts: ['10N，方向向东', '40N，方向向东', '10N，方向向西', '40N，方向向西'], ans: 0,
      ex: '同一直线上方向相反的两个力，合力大小等于两力大小之差、方向与较大的力一致：F = 25N − 15N = 10N，较大的 25N 向东，所以合力 10N 方向向东。若两力同向，合力才等于两力之和 40N。' },
    { t: 'choice', tag: '8.4-2', scene: '两个小孩沿同一直线拉同一辆玩具车讨论合力范围',
      q: '沿同一直线作用在同一物体上的两个力，F1=6N、F2=4N。关于它们合力 F 的大小，下列说法正确的是？',
      opts: ['F 一定等于 10N',
             'F 一定大于 4N',
             '两力反向时 F=2N，比分力 F1 还小；若两力等值反向，合力还可能为 0',
             '合力不可能为 0，因为两个力都存在'], ans: 2,
      ex: '陷阱辨析：「合力一定大于分力」是错的。两力同向时 F=F1+F2=10N；反向时 F=F1−F2=2N，比分力 F1=6N 小；若两力大小相等、方向相反，合力为 0（此时二力平衡）。同一直线上二力的合力范围是 |F1−F2| ≤ F ≤ F1+F2。' },
    { t: 'choice', tag: '8.4-3', scene: '羽毛球被击出后竖直上升瞬间的受力分析',
      q: '一只羽毛球重约 0.05N，被击出后竖直上升。上升过程中的某一时刻，它受到的空气阻力约 0.02N。此时羽毛球所受合力的大小和方向是？',
      opts: ['0.07N，竖直向下', '0.03N，竖直向下', '0.07N，竖直向上', '0.02N，竖直向上'], ans: 0,
      ex: '空气阻力的方向总与运动方向相反：上升时阻力竖直向下，与重力同向——同一直线同向二力合力等于两力之和：F = 0.05N + 0.02N = 0.07N，方向竖直向下。（对比：下落时阻力竖直向上、与重力反向，若阻力仍约 0.02N，合力 = 0.05N − 0.02N = 0.03N，方向仍竖直向下。）' },
    { t: 'sketch', tag: '8.4-3', ans: 1, scene: '搬家时两名工人同向水平推同一只纸箱',
      q: '两名工人沿同一直线、同一方向（水平向右）推一只纸箱：F1=30N、F2=20N。每个图框里蓝色、紫色箭头分别表示 F1 和 F2，下方红色箭头是某位同学画出的候选合力。点击 A/B/C/D 一个图框，选出合力画得正确的一项。',
      svg: function (pick) {
        var okI = 1;
        function hArrow(x0, y, x1, color, lab) {
          var dir = x1 > x0 ? 1 : -1, hx = x1 - dir * 9;
          var s = '<line x1="' + x0 + '" y1="' + y + '" x2="' + hx + '" y2="' + y + '" stroke="' + color + '" stroke-width="3"/>' +
            '<polygon points="' + x1 + ',' + y + ' ' + hx + ',' + (y - 5.5) + ' ' + hx + ',' + (y + 5.5) + '" fill="' + color + '"/>';
          if (lab) s += '<text x="' + x1 + '" y="' + (y - 8) + '" font-size="12" font-weight="700" fill="' + color + '" text-anchor="end">' + lab + '</text>';
          return s;
        }
        function cell(i, ox, oy, cand, lab) {
          var border = '#d7dee6';
          if (pick !== undefined) {
            if (i === okI) border = PAL.ok;
            else if (i === pick) border = PAL.wrong;
          }
          var s = '<g transform="translate(' + ox + ',' + oy + ')">';
          s += '<rect x="0" y="0" width="200" height="170" rx="10" fill="#f8fafc" stroke="' + border + '" stroke-width="' + (border === '#d7dee6' ? 2 : 3.5) + '"/>';
          s += '<line x1="14" y1="112" x2="186" y2="112" stroke="' + PAL.sub + '" stroke-width="2"/>';
          s += '<rect x="44" y="76" width="52" height="36" rx="4" fill="' + PAL.box + '" stroke="' + PAL.boxDark + '" stroke-width="2"/>';
          s += hArrow(96, 84, 156, PAL.arrowA, 'F1=30N') + hArrow(96, 104, 136, PAL.arrowB, 'F2=20N');
          s += cand;
          s += '<text x="100" y="162" font-size="16" font-weight="800" fill="' + PAL.sub + '" text-anchor="middle">' + lab + '</text>';
          s += '<rect x="0" y="0" width="200" height="170" rx="10" fill="transparent" data-i="' + i + '" style="cursor:pointer"/>';
          return s + '</g>';
        }
        var s = '<svg class="fig" viewBox="0 0 420 360" xmlns="http://www.w3.org/2000/svg">';
        s += cell(0, 5, 5, hArrow(140, 136, 40, PAL.arrowR), 'A');
        s += cell(1, 215, 5, hArrow(40, 136, 140, PAL.arrowR), 'B');
        s += cell(2, 5, 185, hArrow(40, 136, 60, PAL.arrowR), 'C');
        s += cell(3, 215, 185, hArrow(40, 136, 80, PAL.arrowR), 'D');
        return s + '</svg>';
      },
      ex: '同一直线上方向相同的两个力：合力大小等于两力之和 F = 30N + 20N = 50N，方向与两力相同（向右）——B 的红色箭头方向向右、长度按同一标度对应 50N，正确。A 把合力方向画反了；C 的长度对应两力之差 10N（那是反向合成的结果）；D 只画出了一个分力 20N。' }
  ];

  /* ---- 判分引擎：计分题 = 非 reveal 题（22 道）；reveal 3 道自评不计分 ---- */
  var SCORING = QS.filter(function (q) { return q.t !== 'reveal'; }).length;
  var state = { answered: [], right: 0 };

  function el(id) { return document.getElementById(id); }
  function updScore() {
    el('score').textContent = '答对 ' + state.right + ' / ' + SCORING;
    var n = state.answered.filter(function (v) { return v; }).length;
    if (n === QS.length) {
      el('done-text').textContent = '完成！计分题答对 ' + state.right + ' / ' + SCORING +
        '（另有 ' + (QS.length - SCORING) + ' 道解释题已自评）' + (state.right === SCORING ? ' 🎉 计分题全对' : '');
      el('done').classList.add('show');
    }
  }

  function feedback(card, ok) {
    var fb = card.querySelector('.fb');
    fb.className = 'fb ' + (ok ? 'ok' : 'bad');
    fb.innerHTML = (ok ? '✅ 答对了！' : '❌ 答错了。') + '<br>' + card._ex;
  }

  /* ---- 选择/判断/探究（choice 承载）渲染 ---- */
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

  /* ---- 解释题（自答·不计分）渲染 ---- */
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

  /* ---- 作图题（内联 SVG 点选）渲染 ---- */
  function renderSketch(card, qi) {
    var q = QS[qi], box = document.createElement('div');
    function paint(pick) { box.innerHTML = q.svg(pick); }
    box.addEventListener('pointerdown', function (e) {
      if (state.answered[qi]) return;
      var t = e.target.closest ? e.target.closest('[data-i]') : null;
      if (!t) return;
      var pick = parseInt(t.getAttribute('data-i'), 10);
      state.answered[qi] = true;
      var ok = pick === q.ans; if (ok) state.right++;
      paint(pick); feedback(card, ok); updScore();
    });
    paint(undefined);
    card.appendChild(box);
  }

  /* ---- 总渲染 ---- */
  function render() {
    state = { answered: [], right: 0 };
    el('done').classList.remove('show');
    var quiz = el('quiz'); quiz.innerHTML = '';
    QS.forEach(function (q, qi) {
      var card = document.createElement('div'); card.className = 'qcard'; card._ex = q.ex;
      var head = document.createElement('div'); head.className = 'qhead';
      head.innerHTML = '<span class="qnum">' + (qi + 1) + ' · ' + q.tag + '</span><span class="qtext">' + q.q + '</span>';
      card.appendChild(head);
      if (q.t === 'reveal') renderReveal(card, qi);
      else if (q.t === 'sketch') renderSketch(card, qi);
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
})();
