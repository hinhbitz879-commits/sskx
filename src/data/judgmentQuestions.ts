import { QuestionItem } from "./types";

// ==================== 全册 24 课判断题库（每课 5 道判断题，共 120 题） ====================

export const JUDGMENT_QUESTIONS: Record<number, QuestionItem[]> = {
  // 第1课 感受身边的空气 (5道判断题)
  1: [
    {
      id: 151,
      type: "judgment",
      question: "空气看不见、摸不到，所以空气不属于物质，也没有任何质量。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "空气和水、石头一样都属于物质，真实存在，占据空间并且具有一定的质量。",
      relatedKnowledge: "空气是具有质量的物质"
    },
    {
      id: 152,
      type: "judgment",
      question: "把注射器吸入空气并堵住出气口，用力推压活塞能推入一段距离，说明空气容易被压缩。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "气体分子之间的间隙比较大，在外力推压下分子间距变小，容易被压缩，松手后还会回弹。",
      relatedKnowledge: "空气容易被压缩"
    },
    {
      id: 153,
      type: "judgment",
      question: "将干燥的纸团紧塞在杯底，将杯子竖直倒扣完全浸没入水中，纸团不会被水打湿。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "杯内的空气占据了杯底的空间，阻止水进入杯底，所以纸团依然保持干燥。",
      relatedKnowledge: "空气占据空间实验"
    },
    {
      id: 154,
      type: "judgment",
      question: "篮球充满空气后弹性变好，这是利用了压缩空气具有弹性的性质。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "被压缩的空气具有恢复原状的弹性，常用于篮球、自行车轮胎、气垫等。",
      relatedKnowledge: "压缩空气在生活中的应用"
    },
    {
      id: 155,
      type: "judgment",
      question: "把漏斗插进饮料瓶口，只要瓶口用橡皮泥密封严实，水也能顺畅快速地全部流入瓶中。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "橡皮泥密封后，瓶内的空气占据空间且无法排出，外部的水很难流进瓶内。",
      relatedKnowledge: "漏斗倒水实验"
    }
  ],

  // 第2课 热空气上升 (5道判断题)
  2: [
    {
      id: 251,
      type: "judgment",
      question: "相同体积的热空气比冷空气轻，所以热空气会向上升起。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "空气受热膨胀，密度变小，单位体积内的热空气质量比冷空气轻，产生向上的浮力并上升。",
      relatedKnowledge: "热空气上升的本质原因"
    },
    {
      id: 252,
      type: "judgment",
      question: "节日燃放的孔明灯和观光的热气球，它们的升空原理都是利用了热空气上升。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "孔明灯和热气球内部被火焰加热后，内部热空气比外界冷空气轻，从而升向空中。",
      relatedKnowledge: "孔明灯与热气球原理"
    },
    {
      id: 253,
      type: "judgment",
      question: "冷空气受热膨胀变轻上升，而上方的冷空气会下沉补充，形成空气对流。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "热空气上升后周围冷空气流过来补充，形成了空气对流循环。",
      relatedKnowledge: "空气对流现象"
    },
    {
      id: 254,
      type: "judgment",
      question: "为了使整个房间更快暖和，暖气片（取暖器）通常应该安装在靠近天花板的高处。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "暖气片应安装在靠近地面的低处。低处热空气上升，上方冷空气下沉再次被加热，才能形成全屋对流循环。",
      relatedKnowledge: "取暖器安装位置"
    },
    {
      id: 255,
      type: "judgment",
      question: "抽油烟机通常安装在燃气灶上方，是因为做饭产生的油烟和热气受热上升。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "油烟和受热空气温度高、密度小，会迅速上升，安装在正上方能高效抽吸油烟。",
      relatedKnowledge: "抽油烟机与热空气上升"
    }
  ],

  // 第3课 风的形成 (5道判断题)
  3: [
    {
      id: 351,
      type: "judgment",
      question: "大自然中的“风”本质上是由空气流动形成的。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "由于地面各处受热不均匀引起空气温度差异，热空气上升、冷空气补充，空气水平流动形成了风。",
      relatedKnowledge: "风形成的本质"
    },
    {
      id: 352,
      type: "judgment",
      question: "在“风的形成”模拟实验箱中，不点燃箱内蜡烛时，箱外蚊香的烟雾也会快速钻进箱内。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "不点燃蜡烛时箱内外无温差，空气不发生对流，蚊香烟雾只能垂直向上自然飘散，不会大量流入箱内。",
      relatedKnowledge: "风的成因模拟实验箱"
    },
    {
      id: 353,
      type: "judgment",
      question: "海滨地区白天陆地升温比海水快，陆地热空气上升，海面较冷的空气吹向陆地，形成海风。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "白天气温升高，陆地吸热升温更快，热空气上升，海面冷空气吹向陆地补充，形成海风。",
      relatedKnowledge: "海风的形成机制"
    },
    {
      id: 354,
      type: "judgment",
      question: "风向标的箭头指向东方，说明此时正刮着西风。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "风向是指风吹来的方向。风向标箭头指向风吹来的方向，箭头指向东方代表正吹东风。",
      relatedKnowledge: "风向标的读数规则"
    },
    {
      id: 355,
      type: "judgment",
      question: "蒲福风力等级表中，风力通常划分为0级到12级，共13个等级。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "国际气象通用蒲福风级从0级（无风）至12级（飓风/台风），共13级。",
      relatedKnowledge: "风力等级划分"
    }
  ],

  // 第4课 空气与我们的生活 (5道判断题)
  4: [
    {
      id: 451,
      type: "judgment",
      question: "动植物和人类呼吸时主要消耗空气中的氧气，释放二氧化碳。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "氧气能支持人和生物的呼吸作用，释放生命活动所需的能量。",
      relatedKnowledge: "氧气支持呼吸"
    },
    {
      id: 452,
      type: "judgment",
      question: "绿色植物在阳光下进行光合作用，吸收二氧化碳并释放出氧气。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "植物光合作用吸收二氧化碳和水，合成养分并释放氧气，净化大气。",
      relatedKnowledge: "光合作用吸收二氧化碳释放氧气"
    },
    {
      id: 453,
      type: "judgment",
      question: "在研究降落伞下降速度的对比实验中，伞面越大，受到的空气阻力越大，降落越慢。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "伞面面积增大，接触空气受阻表面积变大，空气阻力显著增强，下落更加平稳缓慢。",
      relatedKnowledge: "降落伞伞面大小与空气阻力"
    },
    {
      id: 454,
      type: "judgment",
      question: "空气质量指数（AQI）数值越大，说明当天的空气质量越优良、越清新。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "AQI数值越小说明空气质量越好（0~50为优）；数值越大表示污染越严重。",
      relatedKnowledge: "空气质量指数AQI含义"
    },
    {
      id: 455,
      type: "judgment",
      question: "高铁列车前端设计成流线型的“子弹头”形状，主要是为了减小高速行驶时的空气阻力。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "流线型能使空气顺畅滑过车体表面，减少涡流与空气阻力，提高车速并节能。",
      relatedKnowledge: "流线型设计减小阻力"
    }
  ],

  // 第5课 番茄的一生 (5道判断题)
  5: [
    {
      id: 551,
      type: "judgment",
      question: "番茄种子萌发必不可少的外界条件是水分、空气和适宜的温度。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "适量的水分、充足的空气（氧气）和适宜的温度是绝大多数种子萌发的三大基本条件。",
      relatedKnowledge: "种子萌发基本条件"
    },
    {
      id: 552,
      type: "judgment",
      question: "一株成熟的番茄植物由根、茎、叶、花、果实、种子六大器官组成。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "绿色开花植物由营养器官（根、茎、叶）和生殖器官（花、果实、种子）共六大器官构成。",
      relatedKnowledge: "绿色开花植物六大器官"
    },
    {
      id: 553,
      type: "judgment",
      question: "植物的根只要负责开花结果，不需要吸收土壤里的水分和无机盐。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "根的主要功能是固定植株并吸收土壤中的水分与矿质养分，花和果实才是繁殖器官。",
      relatedKnowledge: "根的功能"
    },
    {
      id: 554,
      type: "judgment",
      question: "番茄花朵经过传粉受精后，子房会逐渐发育成果实（红番茄）。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "受精完成后，子房发育成果实，胚珠发育成种子。",
      relatedKnowledge: "子房发育成果实"
    },
    {
      id: 555,
      type: "judgment",
      question: "花盆里如果天天积水，土壤缺少空气，会导致番茄幼苗根部缺氧窒息而腐烂死亡。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "植物根部也需要进行呼吸作用。水淹隔绝空气会导致根系缺氧烂根。",
      relatedKnowledge: "根部呼吸与合理浇水"
    }
  ],

  // 第6课 植物的繁殖 (5道判断题)
  6: [
    {
      id: 651,
      type: "judgment",
      question: "植物除了可以用种子繁殖外，还能用根、茎、叶等营养器官进行繁殖。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "利用根、茎、叶繁殖后代的方式叫做营养繁殖，属于无性繁殖。",
      relatedKnowledge: "植物的营养繁殖"
    },
    {
      id: 652,
      type: "judgment",
      question: "甘薯（红薯）在农业生产中常常利用它的“地下块根”来进行繁殖育苗。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "红薯膨大的部分是地下块根，可以萌发新芽培育秧苗，属于用根繁殖。",
      relatedKnowledge: "红薯用根繁殖"
    },
    {
      id: 653,
      type: "judgment",
      question: "马铃薯（土豆）表面有芽眼，切块后能发芽长成新植株，土豆属于植物的根。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "土豆具有芽眼和节，是膨大的地下块茎，属于用茎繁殖，而不是用根繁殖。",
      relatedKnowledge: "土豆属于地下块茎"
    },
    {
      id: 654,
      type: "judgment",
      question: "折取柳树的枝条插入湿润泥土能生根成活，这种繁殖方法叫做扦插。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "剪取植物茎段插入基质促其生根发芽长成新植株的技术称为扦插。",
      relatedKnowledge: "扦插繁殖技术"
    },
    {
      id: 655,
      type: "judgment",
      question: "落地生根的叶片边缘能直接长出带有须根的小植株，属于典型的用叶繁殖。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "落地生根叶片边缘具有再生芽，落入土壤就能长成独立新植株。",
      relatedKnowledge: "落地生根用叶繁殖"
    }
  ],

  // 第7课 种子的传播 (5道判断题)
  7: [
    {
      id: 751,
      type: "judgment",
      question: "蒲公英的种子顶部有一束轻柔白毛，像小降落伞一样随风飘散，属于风力传播。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "蒲公英冠毛借微风飞翔，结构与风力传播高度适应。",
      relatedKnowledge: "蒲公英风力传播"
    },
    {
      id: 752,
      type: "judgment",
      question: "苍耳的果实表面带有倒钩，能够挂在动物毛发或人的衣服上带到远方。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "苍耳果实具硬倒刺，能钩挂在皮毛衣物上进行动物携带传播。",
      relatedKnowledge: "苍耳动物皮毛传播"
    },
    {
      id: 753,
      type: "judgment",
      question: "椰子果实外壳坚硬、中果皮纤维疏松能浮在海面上，主要是借助水流传播。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "椰子具有耐海水浸泡且浮水性好的纤维层，借海水漂流到沿岸岛屿扎根。",
      relatedKnowledge: "椰子水力传播"
    },
    {
      id: 754,
      type: "judgment",
      question: "凤仙花和成熟的豌豆豆荚在干燥后能自行爆裂，将种子弹射出去，属于弹力传播。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "果皮干燥扭曲产生张力爆裂，机械弹射种子到周围地面。",
      relatedKnowledge: "豌豆凤仙花弹力传播"
    },
    {
      id: 755,
      type: "judgment",
      question: "种子如果不向外传播，全部密集掉落在母树正下方，能让所有幼苗生长得更加健壮。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "种子不传播会过度拥挤，争夺阳光养分引发恶性竞争，大批枯死；传播才能开拓新生存空间。",
      relatedKnowledge: "种子传播的生态学意义"
    }
  ],

  // 第8课 蚕的一生 (5道判断题)
  8: [
    {
      id: 851,
      type: "judgment",
      question: "蚕的一生经历了卵、幼虫、蛹、成虫（蚕蛾）四个截然不同的发育阶段。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "蚕是完全变态昆虫，一生顺序经过卵、幼虫、蛹、成虫四个阶段。",
      relatedKnowledge: "蚕一生四大阶段"
    },
    {
      id: 852,
      type: "judgment",
      question: "刚从卵里孵化出的小蚕身体细小、黑褐色、长满细毛，被称为“蚁蚕”。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "初孵化幼虫长约2~3毫米，黑褐色形似小蚂蚁，故称蚁蚕。",
      relatedKnowledge: "蚁蚕的特征"
    },
    {
      id: 853,
      type: "judgment",
      question: "蚕宝宝幼虫期身体长大，表皮缺乏弹性，一生总共要蜕皮 4 次。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "蚕幼虫经历1至5龄，中间经过4次“眠”与蜕皮。",
      relatedKnowledge: "蚕幼虫蜕皮次数"
    },
    {
      id: 854,
      type: "judgment",
      question: "蚕茧剪开后，里面躺着的黄褐色纺锤形物体是蚕的成虫蚕蛾。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "茧内黄褐色形态是蚕的“蛹”，蛹破茧羽化后才是成虫“蚕蛾”。",
      relatedKnowledge: "蚕的蛹期形态"
    },
    {
      id: 855,
      type: "judgment",
      question: "成虫蚕蛾口器退化不吃食物，也不善于飞行，交配产卵后不久自然死亡。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "家蚕被人工驯化数千年，成虫口器退化不进食，依靠体内养分完成繁衍使命。",
      relatedKnowledge: "蚕蛾的生命特征"
    }
  ],

  // 第9课 动物的繁殖 (5道判断题)
  9: [
    {
      id: 951,
      type: "judgment",
      question: "动物的繁殖方式主要可以分为卵生和胎生两大类。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "动物胚胎发育主要分为母体外卵内孵化（卵生）和母体内孕育哺乳（胎生）。",
      relatedKnowledge: "卵生与胎生分类"
    },
    {
      id: 952,
      type: "judgment",
      question: "生活在水中的鲸鱼和海豚属于胎生哺乳动物，并不是真正的鱼类。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "鲸鱼用肺呼吸、胎生、母乳喂养幼崽，是水生哺乳动物。",
      relatedKnowledge: "鲸鱼海豚哺乳特征"
    },
    {
      id: 953,
      type: "judgment",
      question: "鸡卵（鸡蛋）中的蛋黄表面中央的小白点是胚盘，受精后能发育成小鸡雏。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "胚盘含有细胞核与遗传物质，受精后在适宜温度下分化发育成胚胎。",
      relatedKnowledge: "鸡蛋胚盘发育成小鸡"
    },
    {
      id: 954,
      type: "judgment",
      question: "青蛙是卵生动物，由母蛙在陆地上直接生出长有四条腿的小青蛙。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "青蛙产卵于水中，孵化出来的是用鳃呼吸、有尾巴的蝌蚪，变态发育后才成为青蛙。",
      relatedKnowledge: "青蛙两栖变态发育"
    },
    {
      id: 955,
      type: "judgment",
      question: "相较于卵生动物，胎生哺乳动物幼体在母体内发育并获得哺乳抚育，成活率更高。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "母体子宫保护与出生后母乳抚养，极大降低了幼崽死亡率，具有显著生存优势。",
      relatedKnowledge: "胎生哺乳成活率优势"
    }
  ],

  // 第10课 磁铁有两极 (5道判断题)
  10: [
    {
      id: 1051,
      type: "judgment",
      question: "条形磁铁的磁力在两端最强（称为磁极），在中间部位磁力最弱。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "磁铁两极是磁场最集中的部位，吸附铁钉数量最多，中间磁力微弱。",
      relatedKnowledge: "磁极磁力最强特性"
    },
    {
      id: 1052,
      type: "judgment",
      question: "两块磁铁相互靠近时，磁极之间的相互作用规律是“同极相斥，异极相吸”。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "同名磁极（N与N、S与S）互相排斥推开；异名磁极（N与S）互相吸引。",
      relatedKnowledge: "同极相斥异极相吸规律"
    },
    {
      id: 1053,
      type: "judgment",
      question: "磁铁能够吸引大自然中的所有金属，比如纯金戒指、纯银勺子和铜导线。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "磁铁只能吸引铁、钴、镍等铁磁性金属及其合金，不能吸引金、银、铜、铝等非铁磁性金属。",
      relatedKnowledge: "磁铁吸引金属范围"
    },
    {
      id: 1054,
      type: "judgment",
      question: "如果把一块条形磁铁从中间截断成两截，每一截小磁铁仍然各自具有一个N极和一个S极。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "断口处会立即感应产生新的异名磁极，分成两个独立的两极小磁铁。",
      relatedKnowledge: "磁铁折断后的磁极"
    },
    {
      id: 1055,
      type: "judgment",
      question: "磁铁的磁力可以穿透纸张、薄木板、塑料薄膜等非铁质物体起作用。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "磁场可以穿透非铁磁性介质，隔空对铁制物体施加吸引力。",
      relatedKnowledge: "磁力的穿透性"
    }
  ],

  // 第11课 指南针 (5道判断题)
  11: [
    {
      id: 1151,
      type: "judgment",
      question: "指南针能够指示南北方向，是因为地球本身是一个巨大的磁体，存在地磁场。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "自由转动的磁针受地磁场作用，静止时一端指南（S极）、一端指北（N极）。",
      relatedKnowledge: "地磁场与指南针原理"
    },
    {
      id: 1152,
      type: "judgment",
      question: "中国古代四大发明之一的“司南”，其勺柄在静止时通常指向北方。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "司南的勺柄经过磁化指向南方（“司南”即司指南方之意）。",
      relatedKnowledge: "司南勺柄指向南方"
    },
    {
      id: 1153,
      type: "judgment",
      question: "用磁铁的一个磁极沿着钢针单向反复摩擦多次，可以把钢针磁化成小磁针。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "单向摩擦能使钢针内部磁畴整齐顺向排列，从而制作成小磁针。",
      relatedKnowledge: "摩擦磁化钢针"
    },
    {
      id: 1154,
      type: "judgment",
      question: "使用指南针测定方向时，周围如果有大块铁器或强磁铁，会导致磁针偏转不准确。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "周围铁磁性物体或电器电流产生的局部磁场会干扰地磁场，造成指南针失准。",
      relatedKnowledge: "铁器对指南针的干扰"
    },
    {
      id: 1155,
      type: "judgment",
      question: "宋代科学家沈括在《梦溪笔谈》中记载了指南针常微偏东的“磁偏角”现象。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "沈括世界上最早观察并记录了磁北极与地理正北极不完全重合的磁偏角现象。",
      relatedKnowledge: "沈括与磁偏角"
    }
  ],

  // 第12课 认识电路 (5道判断题)
  12: [
    {
      id: 1251,
      type: "judgment",
      question: "一个基本完整的简单闭合电路，必须具备电源、导线、用电器和开关。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "简单电路四要素缺一不可，共同构成控制和输送电能工作的闭合回路。",
      relatedKnowledge: "电路四基本要素"
    },
    {
      id: 1252,
      type: "judgment",
      question: "用一根导线直接将一节干电池的正极和负极连接起来，这种现象叫做短路，非常危险。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "短路没有接入用电器，电流极大引起导线和电池急剧发烫损坏甚至引发火灾，严禁短路！",
      relatedKnowledge: "短路的危害"
    },
    {
      id: 1253,
      type: "judgment",
      question: "在电池外部的导线中，电流流动的方向是从电池负极流向正极。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "在电源外电路中，电流方向规定为从正极出发，流经用电器回到负极。",
      relatedKnowledge: "外电路电流流动方向"
    },
    {
      id: 1254,
      type: "judgment",
      question: "小灯泡发光的核心发光部件是内部细细的钨丝（灯丝）。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "电流通过钨丝时产生高温而发白炽光，玻璃泡起保护作用。",
      relatedKnowledge: "小灯泡灯丝发光"
    },
    {
      id: 1255,
      type: "judgment",
      question: "电路连接实验中，在接线和调整元件过程中，开关应该保持闭合状态。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "连线时开关应处于断开状态，全部检查确认无短路后才能闭合开关，这是安全规范。",
      relatedKnowledge: "接线操作安全规范"
    }
  ],

  // 第13课 导体和绝缘体 (5道判断题)
  13: [
    {
      id: 1351,
      type: "judgment",
      question: "像铁钉、铜丝、铝片这样容易让电流通过的物体，叫做导体。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "金属材料电阻极小容易导电，属于典型导体。",
      relatedKnowledge: "导体的科学定义"
    },
    {
      id: 1352,
      type: "judgment",
      question: "铅笔芯的主要成分是石墨，石墨属于非金属导体，能够导电。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "石墨是碳单质，含有自由移动电子，容易导电，属于导体。",
      relatedKnowledge: "铅笔芯石墨导电"
    },
    {
      id: 1353,
      type: "judgment",
      question: "人体体内含有大量水分和电解质，所以人体是能够导电的导体。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "人体含有大量水和无机盐离子，是良导体，触电会有生命危险。",
      relatedKnowledge: "人体是导体"
    },
    {
      id: 1354,
      type: "judgment",
      question: "干燥的木头是绝缘体，即使被水彻底淋湿透了，也绝不可能变成导体。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "绝缘体和导体无绝对界限，湿木头吸收水和无机盐后电阻骤降，会转化为导体导电。",
      relatedKnowledge: "湿木头导电转化"
    },
    {
      id: 1355,
      type: "judgment",
      question: "可以用学生自制的干电池“电路检测器”直接插入家里的220V交流电源插座进行检测。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "绝对禁止！自制检测器仅限1.5V弱电实验；家用220V属于强电致死电压，插入会导致严重触电身亡事故！",
      relatedKnowledge: "电路检测器严禁测强电"
    }
  ],

  // 第14课 解密电路暗箱 (5道判断题)
  14: [
    {
      id: 1451,
      type: "judgment",
      question: "解密电路暗箱时，我们无需暴力砸开暗箱，可以通过外部检测小灯泡反应来推理内部结构。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "根据输入与输出反应逻辑推理内部结构的科学方法称为黑箱方法。",
      relatedKnowledge: "科学黑箱方法"
    },
    {
      id: 1452,
      type: "judgment",
      question: "用电路检测器检测暗箱两接线柱，若小灯泡比自检时更亮，说明内部串联了同向电池。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "暗箱内同向电池与检测器电池电压叠加使总电压升高，灯泡电流增大显著变亮。",
      relatedKnowledge: "暗箱串联电池现象"
    },
    {
      id: 1453,
      type: "judgment",
      question: "检测暗箱两触点时小灯泡变暗，说明暗箱内部两触点之间可能串联了另一个用电器或电阻。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "回路总电阻增大分担了电压，流过灯泡的电流减小，导致发光变暗。",
      relatedKnowledge: "暗箱串联电阻/灯泡"
    },
    {
      id: 1454,
      type: "judgment",
      question: "检测暗箱两触点时小灯泡完全不亮，一定说明暗箱内部发生了剧烈的核爆炸。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "灯泡不亮说明两触点之间不存在导电闭合通路，属于正常的断路状态。",
      relatedKnowledge: "暗箱断路判定"
    },
    {
      id: 1455,
      type: "judgment",
      question: "为了防止假性接触不良造成误判，在检测暗箱触点时通常需要重复检测2到3次。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "重复检测排除偶然虚接与人为操作误差，是科学探究严谨求实的基本准则。",
      relatedKnowledge: "严谨复核排除虚接"
    }
  ],

  // 第15课 电与我们的生活 (5道判断题)
  15: [
    {
      id: 1551,
      type: "judgment",
      question: "我国普通家庭墙壁插座提供的交流电标准电压是220伏特（220V）。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "我国民用照明与家电标准电压为交流220V，具有高压触电危险。",
      relatedKnowledge: "家庭生活用电标准电压"
    },
    {
      id: 1552,
      type: "judgment",
      question: "在正常干燥环境下，一般情况下对人体安全的电压通常不超过36伏特（36V）。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "36V是干燥环境人体安全电压的普遍标准阈值。",
      relatedKnowledge: "人体安全电压阈值"
    },
    {
      id: 1553,
      type: "judgment",
      question: "遇到有人不幸触电时，应该立即直接用双手去拉拽触电者的衣服和手臂。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "人体导电！徒手拉拽会导致施救者同时触电；必须先切断电源闸刀或用干燥绝缘木棍挑开电线！",
      relatedKnowledge: "触电急救安全法则"
    },
    {
      id: 1554,
      type: "judgment",
      question: "雷雨大风天气时，跑到孤立高大的大树底下或高压变电架下避雨是非常安全的行为。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "孤立高大树木极易遭受雷击，树下会产生极高的跨步电压致命，绝不能在树下避雨！",
      relatedKnowledge: "雷雨天避雷安全"
    },
    {
      id: 1555,
      type: "judgment",
      question: "水力发电、风力发电和太阳能光伏发电属于清洁能源发电方式。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "水能、风能、太阳能属于可再生清洁能源，发电过程不排放废气温室气体。",
      relatedKnowledge: "清洁能源发电"
    }
  ],

  // 第16课 声音的产生 (5道判断题)
  16: [
    {
      id: 1651,
      type: "judgment",
      question: "科学研究证实：一切发声的物体都在振动，声音是由物体振动产生的。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "振动是物体发声的根本原因。振动停止，声音立即停止。",
      relatedKnowledge: "声音是由振动产生的"
    },
    {
      id: 1652,
      type: "judgment",
      question: "敲响铜锣后，用双手用力按住锣面阻止其振动，锣声会立刻戛然而止。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "双手按压迫使锣面停止物理振动，声源不再振动发声立即停止。",
      relatedKnowledge: "振动停止发声停止"
    },
    {
      id: 1653,
      type: "judgment",
      question: "敲响音叉轻轻触碰水面溅起水花，敲大鼓鼓面黄豆跳动，都证明了发声物体在振动。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "溅水花和黄豆跳动都是利用“转换放大法”直观呈现肉眼不易察觉的微小发声振动。",
      relatedKnowledge: "振动现象的转换放大法"
    },
    {
      id: 1654,
      type: "judgment",
      question: "吹竖笛时发出悦耳笛声，本质上是由于笛管内部封闭的空气柱发生振动产生的。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "管乐器发声的核心振动体是管内的空气柱，而非乐器管壳外壳。",
      relatedKnowledge: "管乐器空气柱振动"
    },
    {
      id: 1655,
      type: "judgment",
      question: "蚊子和蜜蜂飞行时发出“嗡嗡”声，是由它们飞行时翅膀高速振动产生的。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "昆虫翅膀每秒振动数百次带动周围空气剧烈振动，发出嗡嗡声。",
      relatedKnowledge: "昆虫翅膀振动发声"
    }
  ],

  // 第17课 声音的传播 (5道判断题)
  17: [
    {
      id: 1751,
      type: "judgment",
      question: "声音在介质中是以“声波”的形式向四面八方传播出去的。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "声源振动通过挤压周围介质形成疏密交替的机械声波向全向传播。",
      relatedKnowledge: "声波四面八方传播"
    },
    {
      id: 1752,
      type: "judgment",
      question: "声音可以在固体、液体和气体中传播，但声音绝对不能在真空中传播。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "机械声波需要物质微粒作为介质来传递；真空缺乏介质，因此真空不能传声。",
      relatedKnowledge: "真空不能传声"
    },
    {
      id: 1753,
      type: "judgment",
      question: "宇航员在空间站舱外进行太空行走时，面对面大声喊叫对方就能听得清清楚楚。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "太空是真空环境不能传声，宇航员面对面也必须借助无线电通讯设备对话。",
      relatedKnowledge: "太空无线电通信"
    },
    {
      id: 1754,
      type: "judgment",
      question: "在常温（15℃）干燥的空气中，声音的传播速度大约是每秒340米（340 m/s）。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "15℃空气中声速约为340m/s，远慢于光速（30万千米/秒）。",
      relatedKnowledge: "空气中声音传播速度"
    },
    {
      id: 1755,
      type: "judgment",
      question: "玩棉线“土电话”时，只要棉线越松松垮垮耷拉在地上，传声效果就会变得越清晰大声。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "土电话必须将棉线拉紧拉直，固体振动才能有效传导；松弛弯折会导致声能快速衰减而听不清。",
      relatedKnowledge: "土电话拉紧棉线的重要性"
    }
  ],

  // 第18课 声音的强弱 (5道判断题)
  18: [
    {
      id: 1851,
      type: "judgment",
      question: "声音的强弱（音量大小）是由物体振动的幅度（振幅）决定的。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "振幅越大声音越强（越响）；振幅越小声音越弱（越小声）。",
      relatedKnowledge: "振幅决定声音强弱"
    },
    {
      id: 1852,
      type: "judgment",
      question: "重重敲击鼓面与轻轻敲击鼓面相比，重敲时鼓面振幅大，发出的声音更强更响。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "重敲赋予更多机械能，鼓面上下形变位移（振幅）更大，声音更响亮。",
      relatedKnowledge: "敲鼓振幅与声音强弱"
    },
    {
      id: 1853,
      type: "judgment",
      question: "计量声音强弱（声级大小）的物理单位通常是分贝，用符号“dB”表示。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "分贝（dB）是声强级的国际通用计量单位。",
      relatedKnowledge: "声音强弱单位分贝"
    },
    {
      id: 1854,
      type: "judgment",
      question: "当我们距离发声的物体越来越远时，听到的声音会感觉越来越微弱。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "声波以球面波扩散，距离越远单位面积声波能量衰减越显著，听到的音量变小。",
      relatedKnowledge: "距离对声音强弱的影响"
    },
    {
      id: 1855,
      type: "judgment",
      question: "长期处于90分贝以上的强噪声环境中，不会对人耳的听觉系统产生任何损害。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "长期处于85~90分贝以上噪声环境会造成耳蜗毛细胞损伤，导致听力下降甚至永久性耳聋。",
      relatedKnowledge: "高分贝噪声危害听力"
    }
  ],

  // 第19课 声音的高低 (5道判断题)
  19: [
    {
      id: 1951,
      type: "judgment",
      question: "声音的高低（音调）是由物体振动的快慢（振动频率）决定的。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "物体振动越快，音调越高；物体振动越慢，音调越低。",
      relatedKnowledge: "频率决定声音高低"
    },
    {
      id: 1952,
      type: "judgment",
      question: "拨动压在桌边的钢尺，伸出桌面越短，尺子振动越快，发出的声音音调越高。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "伸出越短质量小、刚度大，振动频率快，发出清脆高音；伸出长振动慢发出低音。",
      relatedKnowledge: "钢尺伸出长短与音高"
    },
    {
      id: 1953,
      type: "judgment",
      question: "弹拨吉他琴弦时，又细、又短、绷得又紧的琴弦，振动最快，发出的声音音调最高。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "细（轻）、短（小）、紧（拉力大）的弦振动频率最高，音调最尖锐高亢。",
      relatedKnowledge: "弦乐器音高三要素"
    },
    {
      id: 1954,
      type: "judgment",
      question: "用木棍敲击注入不同水量的玻璃杯，盛水最多的杯子振动最快，音调最高。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "敲击水杯时杯与水整体振动，水越多总质量越大振动越慢，音调最低；水最少振动最快音调最高。",
      relatedKnowledge: "敲击水杯琴音高规律"
    },
    {
      id: 1955,
      type: "judgment",
      question: "往暖水瓶里灌开水时，随着瓶内水面升高、空气柱变短，发出的声音音调越来越高。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "水面升高使瓶内空气柱变短，空气柱振动频率加快，发出越来越清脆的高音。",
      relatedKnowledge: "灌水听音高判断水位"
    }
  ],

  // 第20课 生活中的噪声 (5道判断题)
  20: [
    {
      id: 2051,
      type: "judgment",
      question: "凡是影响人们正常休息、学习和工作，对人们产生干扰的声音都属于噪声。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "环境保护角度将一切干扰正常生活的声响都定义为环境噪声。",
      relatedKnowledge: "噪声的环保定义"
    },
    {
      id: 2052,
      type: "judgment",
      question: "控制和减弱噪声的三大途径包括：在声源处减弱、在传播过程中减弱、在人耳处减弱。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "源头消除、路径阻隔、末端防护是声学降噪的三大基本科学防线。",
      relatedKnowledge: "减弱噪声的三大科学途径"
    },
    {
      id: 2053,
      type: "judgment",
      question: "摩托车和汽车排气管上安装的消音器，属于在“传播过程中”减弱噪声。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "消音器直接装在排气声源处降低声功率，属于在“声源处”减弱噪声。",
      relatedKnowledge: "消音器属于声源处降噪"
    },
    {
      id: 2054,
      type: "judgment",
      question: "高架桥两侧的隔音屏障和道路两旁的绿化带，属于在“传播过程中”减弱噪声。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "隔音板和绿化带阻断和吸收声波在空气中的传播路径，属于传播过程中降噪。",
      relatedKnowledge: "隔音屏障属于路径降噪"
    },
    {
      id: 2055,
      type: "judgment",
      question: "在飞机场引导飞机起降的地勤人员佩戴防噪声耳罩，属于在“人耳处”减弱噪声。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "耳罩在声波进入耳道前最后一道防线阻断声波，属于受音人耳处防护。",
      relatedKnowledge: "防噪耳罩属于人耳处降噪"
    }
  ],

  // 第21课 制作简单小乐器 (5道判断题)
  21: [
    {
      id: 2151,
      type: "judgment",
      question: "乐器按照发声方式和结构通常可以分为弦乐器、管乐器和打击乐器三大类。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "靠弦振动的为弦乐器、靠管内气柱振动的为管乐器、靠敲击振动的为打击乐器。",
      relatedKnowledge: "乐器三大经典分类"
    },
    {
      id: 2152,
      type: "judgment",
      question: "制作吸管排箫时，必须把长短不同的吸管依次排列，吸管越短吹出的音调越高。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "短吸管内部空气柱短，吹奏时空气柱高频振动发出清脆高音。",
      relatedKnowledge: "吸管排箫长短与音高"
    },
    {
      id: 2153,
      type: "judgment",
      question: "制作皮筋吉他时，把粗细相同的皮筋调成完全一样松紧，能弹奏出丰富的高低音阶。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "皮筋粗细和松紧完全一样时振动频率相同，音调没有差异；必须配置不同粗细与松紧才能弹奏音阶。",
      relatedKnowledge: "自制皮筋吉他琴弦配置"
    },
    {
      id: 2154,
      type: "judgment",
      question: "制作小乐器时挖设纸盒共鸣箱，其核心科学作用是产生共鸣以放大音量。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "单根琴弦振动推动空气能力弱，共鸣箱空腔受迫共振能大幅增强声音辐射效率和音量。",
      relatedKnowledge: "乐器共鸣箱的声学作用"
    },
    {
      id: 2155,
      type: "judgment",
      question: "制作吸管排箫时，吸管下端必须密封堵严，做成闭管乐器才能更容易稳定吹响。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "底端封闭形成闭管驻波反射，大幅降低吹响门槛并使发声音质更醇厚稳定。",
      relatedKnowledge: "排箫底端密封原理"
    }
  ],

  // 第22课 改进简单小乐器 (5道判断题)
  22: [
    {
      id: 2251,
      type: "judgment",
      question: "给自制吸管排箫校音时，若某个音管显示的音调偏低，可以用剪刀剪短吸管使音调升高。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "剪短吸管缩短了管内空气柱长度，加快空气柱振动频率，有效提高音调。",
      relatedKnowledge: "吸管排箫剪短升音"
    },
    {
      id: 2252,
      type: "judgment",
      question: "给自制皮筋吉他调弦时，将橡皮筋进一步拉紧或缩短发声长度，可以使声音音调变高。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "增大张力或缩短有效振动长度都能加快琴弦振动频率，使音调升高。",
      relatedKnowledge: "皮筋吉他调高音调"
    },
    {
      id: 2253,
      type: "judgment",
      question: "评价一件自制小乐器的好坏，只需要看它外表画画好不好看，音准是否准确完全无所谓。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "乐器核心功能是音准准确与声音悦耳，评价必须兼顾功能性、结构牢固性与外观审美。",
      relatedKnowledge: "自制乐器多元评价标准"
    },
    {
      id: 2254,
      type: "judgment",
      question: "吉他演奏家在演出前拧动琴头上的金属旋钮，是为了微调琴弦松紧度以校准音高。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "调音旋钮拉紧或放松琴弦改变张力，精确调整各弦基准音高。",
      relatedKnowledge: "吉他旋钮调弦作用"
    },
    {
      id: 2255,
      type: "judgment",
      question: "传统中国竹笛上贴有一层薄薄的芦苇内膜（笛膜），笛膜振动能使竹笛声音更加嘹亮清脆。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "笛膜与空气柱共振激发出丰富明亮的高次泛音，赋予竹笛独具魅力的悠扬音色。",
      relatedKnowledge: "笛膜振动增强音色"
    }
  ],

  // 第23课 “乐器制作材料的发展”科普剧创作 (5道判断题)
  23: [
    {
      id: 2351,
      type: "judgment",
      question: "乐器制作材料的发展经历了天然材料（骨、石、土）到金属合金，再到现代高科技合成材料的演变。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "乐器材料史映射人类科技史，从远古骨笛石磬到青铜编钟，再到现代碳纤维与电声乐器。",
      relatedKnowledge: "乐器材料演进历史"
    },
    {
      id: 2352,
      type: "judgment",
      question: "河南舞阳贾湖遗址出土的距今8000多年前的“贾湖骨笛”，是用大型禽鸟的翅骨钻孔制成的。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "贾湖骨笛选用丹顶鹤等飞禽中空坚韧的肢骨制成，是我国迄今发现最早的管乐器国宝。",
      relatedKnowledge: "贾湖骨笛选材"
    },
    {
      id: 2353,
      type: "judgment",
      question: "中国古代乐器“八音”分类法，是按照乐器制作材料（金石土革丝木匏竹）来划分的。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "周代“八音”分类法完全依据制作材料性质分类，金为钟、石为磬、土为埙等。",
      relatedKnowledge: "古代八音分类法"
    },
    {
      id: 2354,
      type: "judgment",
      question: "现代许多乐器采用碳纤维复合材料制造，具有质轻高强、耐温耐湿不易变形开裂的优点。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "碳纤维声学性能稳定耐候性强，解决了木质乐器受潮干裂变形跑调的痛点。",
      relatedKnowledge: "现代碳纤维乐器优势"
    },
    {
      id: 2355,
      type: "judgment",
      question: "科普剧剧本为了吸引观众眼球，可以随意编造“真空中大声喊叫声如巨雷”等虚假科学错误。",
      options: ["正确", "错误"],
      answer: "错误",
      explanation: "科普剧首要底线是“科学性”，真空中不能传声是客观铁律，严禁传播伪科学概念。",
      relatedKnowledge: "科普剧坚守科学真实性"
    }
  ],

  // 第24课 “乐器制作材料的发展”科普剧展演 (5道判断题)
  24: [
    {
      id: 2451,
      type: "judgment",
      question: "向公众系统介绍一种乐器的科学发展史，可以从制作材料、外形结构、发声方式、声音特点、使用变化五个维度展开。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "五维框架全面涵盖材料介质、机械构造、物理振动、声学表现与社会文化用途。",
      relatedKnowledge: "介绍乐器发展的五大维度"
    },
    {
      id: 2452,
      type: "judgment",
      question: "在全校舞台上展演科普剧，是整理科学成果、向公众生动表达与交流分享的重要途径。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "学术表达与科学传播是科学素养的重要组成部分，科普剧展演促进科学成果共享。",
      relatedKnowledge: "科普展演的科学普及价值"
    },
    {
      id: 2453,
      type: "judgment",
      question: "竹笛取材竹子声音清脆高亢，铜锣取材青铜声音宏亮震颤，说明不同材料决定了乐器的声音特性。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "材料的微观结构与力学物理属性直接决定乐器的固有振动特性与声学品质。",
      relatedKnowledge: "材料决定乐器声学品质"
    },
    {
      id: 2454,
      type: "judgment",
      question: "在合奏演出中，各乐器必须严格统一校准基准音高，演奏者节奏稳定默契，才能演奏出和谐动听的乐章。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "基准音高统一是合奏不跑调的前提，严谨的节拍协同是和谐交响乐的声学基石。",
      relatedKnowledge: "多乐器合奏声学协同"
    },
    {
      id: 2455,
      type: "judgment",
      question: "科学探究不仅要善于提出问题和开展实验搜集证据，还要学会客观总结并与他人合作交流。",
      options: ["正确", "错误"],
      answer: "正确",
      explanation: "提出问题、假设、实验、证据、结论与交流表达构成完整科学探究闭环，是科学核心素养。",
      relatedKnowledge: "科学探究闭环与协作精神"
    }
  ]
};
