// Same catalogue for the kitchen counter, the recipe pot and the drinks cabinet.
window.HouseMenu = (() => {
  'use strict';
  const recipes = [], drinks = [], pool = [];
  const meals = ['早餐','午餐','晚餐','夜宵','甜品','饮品'];
  const times = {早:['早餐'],正:['午餐','晚餐'],常:['早餐','午餐','晚餐','夜宵'],宵:['午餐','晚餐','夜宵'],甜:['甜品'],饮:['饮品']};
  function add(name, time, taste, group, extra={}) {
    const item = {name, meals:times[time], taste, group, ...extra};
    pool.push(item);
    return item;
  }
  // 口味为常见做法的主要风味，地方口味及可选蘸料另计。
  function recipe(name,taste,minutes,ingredients,how,tip,group='家常菜',time='正') {
    recipes.push(add(name,time,taste,group,{minutes,ingredients,how,tip}));
  }
  recipe('青椒炒肉','香辣',18,'青椒 3 个、猪前腿肉 180 克、蒜 2 瓣','肉切薄片，加一勺生抽、半勺淀粉抓匀。青椒切条干煸至起泡，盛出。热油滑炒肉片至熟，加蒜片和青椒大火翻匀。','想吃温和些，换成厚肉的甜椒。青椒先煸，才有那一口锅气。');
  recipe('酸辣白菜','酸辣',10,'白菜 350 克、干辣椒 2 个、香醋 2 勺','菜帮斜切薄片，菜叶撕开。小火炒香蒜末和辣椒，转大火先下菜帮，再放叶子。加盐，沿锅边淋醋翻匀。','洗完沥干再炒，筷子夹起来，菜帮还带一点脆响。');
  recipe('番茄炒蛋','酸甜',12,'番茄 2 个、鸡蛋 3 枚、小葱 1 根','蛋液加一勺水打散，热油炒成嫩块盛出。番茄切丁炒出沙，加盐，倒回鸡蛋炒熟，撒葱花。','留一半番茄切大块，汤汁裹着蛋，拌饭刚刚好。');
  recipe('糖醋里脊','酸甜',30,'猪里脊 250 克、淀粉 3 勺、番茄酱 2 勺','肉切条薄裹湿淀粉，分批煎至全熟，盛出。番茄酱加糖、醋各一勺和两勺水熬至冒大泡，倒回肉条快速裹匀。','最后十几秒再裹汁，外壳更酥。');
  recipe('鱼香肉丝','酸辣',22,'肉丝 180 克、木耳 50 克、胡萝卜半根、泡椒 2 个','肉丝抓淀粉滑炒至熟盛出。炒香泡椒姜蒜，下切丝的配菜炒熟。回锅肉丝，淋入两勺醋、一勺糖、一勺生抽和少许淀粉水。','先调碗汁，留住泡椒的酸香。','地方菜');
  recipe('麻婆豆腐','麻辣',18,'豆腐 300 克、牛肉末 80 克、豆瓣酱 1 勺','豆腐切块焯水。肉末煸至酥香，加豆瓣酱炒出红油，兑半碗水煮开，下豆腐煨 5 分钟，分两次勾薄芡。','出锅撒现磨花椒粉，用勺背推豆腐不容易碎。','地方菜');
  recipe('蒜蓉粉丝金针菇','清淡',16,'金针菇 200 克、粉丝 1 小把、蒜 5 瓣','泡软粉丝垫底，金针菇去根洗净撕开铺上。蒜末用油煸香，加一勺生抽和三勺水浇上，水开后蒸约 10 分钟至熟。','蒸盘留一点汁水，粉丝会吸得饱饱的。','快手菜');
  recipe('地三鲜','咸香',25,'茄子 1 根、土豆 1 个、甜椒 1 个','土豆切薄滚刀块煎熟，茄子拍粉煎软。加蒜片和甜椒翻炒，调入生抽、蚝油各一勺与半碗淀粉水，收至挂汁。','土豆先煎到边缘金黄，更能挂住浓汁。','地方菜');
  recipe('可乐鸡翅','甜咸',35,'鸡中翅 8 只、可乐 250 毫升、姜 3 片','鸡翅划刀焯水，擦干煎黄。放姜、两勺生抽和可乐，盖盖小火焖约 20 分钟至全熟，开盖收汁。','见到细密小泡就勤翻，别让糖浆烧焦。');
  recipe('黄焖鸡','咸香',35,'鸡腿块 350 克、香菇 5 朵、土豆 1 个','姜片煸香，鸡块煎黄，加一勺黄豆酱炒匀。添热水没过，放香菇炖 10 分钟，加土豆再焖约 15 分钟至鸡肉全熟。','别把汤汁收尽，留两勺浇在热米饭上。');
  recipe('葱油拌面','咸香',15,'细面 180 克、小葱 1 把、生抽 2 勺','葱白葱绿分开，凉油先下葱白再下葱绿，小火熬至焦黄。关火稍凉，拌入生抽和半勺糖，浇在煮好的面上。','葱叶变脆就捞出，留到最后撒。','快手菜','常');
  recipe('番茄肥牛锅','酸甜',20,'肥牛卷 180 克、番茄 2 个、娃娃菜 1 棵','番茄切碎加盐煸出浓汁，加两碗水煮开，下娃娃菜煮软。分批下肥牛卷，彻底煮熟后调味。','锅底加一小勺番茄膏，汤更浓。','快手菜','宵');
  recipe('辣椒油泼面','香辣',15,'宽面 200 克、小油菜 4 棵、辣椒面 1 勺','宽面与油菜煮熟沥干。碗里放生抽、香醋各一勺，铺面和菜，堆上蒜末、辣椒面和芝麻，淋一勺热油拌开。','先把面抖松，趁辣椒香气刚起来就拌。','地方菜','宵');
  recipe('凉拌手撕鸡','酸辣',35,'鸡腿 2 只、黄瓜 1 根、柠檬半个','鸡腿加葱姜煮至中心全熟，稍凉后去骨撕丝。黄瓜切丝，加两勺生抽、柠檬汁、一勺辣椒油和熟芝麻拌匀。','鸡肉趁温拌入调味汁，黄瓜上桌前再放。','快手菜');
  recipe('虾仁蒸蛋','清淡',18,'鸡蛋 2 枚、虾仁 6 只、温水约 150 毫升','鸡蛋与约 1.5 倍蛋液体积的温水搅匀过筛，盖小碟蒸 8 分钟。放虾仁再蒸约 5 分钟至蛋和虾全熟，淋香油。','用浅盘小火蒸，蛋面会像一池平静的水。','家常菜','常');
  recipe('红糖糍粑','香甜',12,'糍粑 6 条、红糖 25 克、熟黄豆粉 2 勺','糍粑少油小火煎至两面微脆，夹出摆盘。红糖加三勺水慢熬至浓稠，淋在糍粑上，撒熟黄豆粉。','热糍粑蘸一层豆粉，咬开还有软糯的心。','甜点','甜');
  recipe('双皮奶','香甜',40,'全脂牛奶 300 毫升、蛋清 2 个、糖 15 克','牛奶加热近沸，分碗晾出奶皮。挑开边缘倒出温牛奶，和蛋清、糖拌匀过筛，沿碗壁倒回。盖碟小火蒸约 15 分钟至熟。','放凉再添蜜红豆，奶皮会更明显。','甜点','甜');
  recipe('芒果椰奶西米露','香甜',35,'小西米 40 克、椰奶 250 毫升、芒果 1 个','足量水烧滚再放西米，中火煮至只剩一点白心，关火盖盖焖至透明。过凉开水，拌入椰奶和芒果丁。','芒果分一半压成泥，每一口都有果香。','甜点','甜');


  recipe('番茄牛腩','酸甜',105,'牛腩 350 克、番茄 3 个、洋葱半个','牛腩切块焯水洗净。锅中炒软洋葱和两个番茄，下牛腩翻匀，添热水没过，小火炖约 80 分钟至软。放入最后一个番茄再炖 10 分钟，加盐调味。','第一批番茄炖进汤里，最后那一个还留着果肉。');
  recipe('蒜香黄油口蘑','咸香',12,'口蘑 10 朵、黄油 12 克、蒜 2 瓣','口蘑洗净去蒂擦干，少油煎至微黄，翻到凹面朝上，小火加热至熟。锅边融化黄油、炒香蒜末，用勺浇在蘑菇上。','盛出来别急着翻面，小小一汪汤汁留在蘑菇里。','快手菜','宵');
  function staples(time,taste,names,group='家常菜') {
    for(const name of names.split(' ')) add(name,time,taste,group);
  }
  staples('早','咸香','豆浆油条 鲜肉包 煎饼果子 鸡蛋灌饼 肉松饭团 火腿鸡蛋三明治 葱油饼 茶叶蛋 手抓饼 酱香饼 鲜肉烧卖 生煎包 萝卜丝饼 鸡蛋汉堡 牛肉馅饼','早餐铺');
  staples('早','清淡','白粥配馒头 小米粥配鸡蛋 玉米红薯拼盘 花卷配豆浆 菜包配豆腐脑 全麦吐司煎蛋 山药小米粥 清汤小馄饨','早餐铺');
  staples('早','香甜','豆沙包 奶黄包 红糖馒头 香蕉燕麦杯 椰蓉面包 黑芝麻汤圆 紫米饭团 酒酿圆子','早餐铺');
  staples('正','咸香','土豆炖牛腩 红烧肉 香菇油菜 木须肉 肉末茄子 蒜薹炒肉 豆角焖肉 排骨炖豆角 土豆烧鸡 红烧排骨 蒜蓉空心菜 小葱煎豆腐 肉末蒸蛋 红烧鲫鱼 腊肠炒荷兰豆 洋葱炒牛肉 芹菜炒肉 梅菜扣肉 香煎带鱼 茄子豆角 腐竹烧肉 蚝油生菜 蒜香鸡腿 茶树菇炒肉');
  staples('正','清淡','清蒸鲈鱼 西蓝花炒虾仁 冬瓜排骨汤 清炒时蔬 丝瓜炒蛋 白灼虾 山药炒木耳 莲藕排骨汤 冬瓜虾皮汤 白菜炖豆腐 紫菜蛋花汤 西葫芦炒蛋 清炒菜心 黄瓜炒蛋 清炒莴笋 玉米胡萝卜排骨汤');
  staples('正','酸甜','糖醋排骨 菠萝咕咾肉 糖醋荷包蛋 茄汁虾仁 锅包肉 糖醋鱼 糖醋藕丁');
  staples('正','香辣','辣子鸡 农家小炒肉 回锅肉 宫保鸡丁 干锅花菜 虎皮青椒 香辣虾 辣椒炒蛋 孜然牛肉 香辣花甲 干煸四季豆 辣炒年糕 小炒黄牛肉 蒜香辣子排骨');
  staples('正','酸辣','酸辣土豆丝 酸菜鱼 酸汤肥牛 泡椒牛肉 剁椒鱼头 酸豆角炒肉末 酸辣藕片 柠檬虾');
  staples('正','麻辣','水煮肉片 麻辣香锅 毛血旺 水煮鱼 麻辣烤鱼 麻辣鸡丝');
  staples('正','甜咸','照烧鸡腿 蜜汁叉烧 红烧鸡翅 京酱肉丝 蜜汁烤排骨');
  staples('常','咸香','鸡蛋炒饭 鲜肉馄饨 牛肉面 鲜肉水饺 鸡蛋炒粉 馄饨面 猪肉白菜饺子 香菇鸡肉粥 韭菜盒子','饭面小吃');
  staples('宵','咸香','黄焖鸡米饭 红烧牛肉面 咖喱鸡饭 烤肉拌饭 猪脚饭 排骨煲仔饭 鸡排饭 牛肉盖饭 烧鸭饭 炒河粉 香煎锅贴 香菇滑鸡饭 烤冷面 鸡蛋炒面 肉酱拌面 卤肉饭 照烧鸡腿饭 烤串配饼','饭面小吃');
  staples('常','清淡','皮蛋瘦肉粥 青菜鸡蛋面 鸡汤米线 菌菇汤面 三鲜水饺 鲜虾粥','饭面小吃');
  staples('宵','酸辣','酸辣粉 螺蛳粉 酸汤水饺 凉皮 酸菜牛肉面','饭面小吃');
  staples('宵','香辣','炸鸡 烧烤 烤面筋 铁板鱿鱼 香辣鸡腿堡 香辣拌面 炒米粉','饭面小吃');
  staples('宵','麻辣','麻辣烫 麻辣拌 串串香 冒菜 麻辣小龙虾','饭面小吃');
  staples('甜','香甜','仙草芋圆 奶茶冰粉 桂花酒酿圆子 芋泥麻薯 绿豆沙 红豆小圆子 烤红薯 蛋挞 红枣银耳羹 抹茶千层 奶油泡芙 黑芝麻糊 椰汁糕 芋泥盒子 黄油年糕','甜点');
  staples('甜','酸甜','酸奶水果捞 冰糖葫芦 柠檬芝士蛋糕 草莓酸奶碗 杨梅冰粉 百香果布丁','甜点');

  // 每个地区第一项为早点，后两项为午晚餐。按名称选口味，避免用籍贯推断辣度。
  const regions = [
    '北京 焦圈配豆汁 老北京炸酱面 北京烤鸭','天津 嘎巴菜 天津锅贴 独面筋',
    '河北 驴肉火烧 保定牛肉罩饼 正定八大碗','山西 太原头脑 大同刀削面 过油肉',
    '内蒙古 咸奶茶配烧卖 手把肉 莜面窝窝','辽宁 老边饺子 锦州烧烤 猪肉炖粉条',
    '吉林 延边打糕 延吉冷面 小鸡炖蘑菇','黑龙江 大列巴配红肠 铁锅炖大鹅 哈尔滨锅包肉',
    '上海 上海粢饭团 本帮红烧肉 上海生煎','江苏 蟹黄汤包 扬州炒饭 南京盐水鸭',
    '浙江 咸豆浆配油条 杭州片儿川 东坡肉','安徽 淮南牛肉汤 臭鳜鱼 黄山毛豆腐',
    '福建 福州锅边糊 厦门沙茶面 泉州姜母鸭','江西 南昌拌粉 余干辣椒炒肉 瓦罐汤',
    '山东 甜沫配油旋 济南把子肉 鲅鱼饺子','河南 胡辣汤 河南烩面 洛阳水席小酥肉',
    '湖北 武汉热干面 沔阳三蒸 排骨藕汤','湖南 长沙肉丝粉 剁椒鱼头配面 湘西小炒黄牛肉',
    '广东 鲜虾肠粉 广式烧鹅 干炒牛河','广西 桂林米粉 柳州螺蛳粉 南宁老友粉',
    '海南 海南粉 海南鸡饭 椰子鸡','重庆 重庆小面 重庆辣子鸡 毛肚火锅',
    '四川 绵阳米粉 川味回锅肉 夫妻肺片','贵州 贵阳肠旺面 凯里酸汤鱼 贵阳丝娃娃',
    '云南 腾冲饵丝 过桥米线 汽锅鸡','西藏 酥油茶配糌粑 藏面 牦牛肉火锅',
    '陕西 豆腐脑配油饼 肉夹馍 岐山臊子面','甘肃 兰州牛肉面 天水麻辣烫 河州手抓羊肉',
    '青海 甜醅配馍 青海尕面片 青海土火锅','宁夏 羊杂碎 盐池滩羊手抓 宁夏羊肉臊子面',
    '新疆 馕配奶茶 新疆大盘鸡 过油肉拌面','香港 菠萝油 港式叉烧饭 云吞面',
    '澳门 猪扒包 澳门葡国鸡 竹升面','台湾 蛋饼 台湾牛肉面 嘉义鸡肉饭'
  ];
  for (const row of regions) {
    const [region,...names] = row.split(' ');
    names.forEach((name,i)=>{
      const taste = /锅包肉|冷面/.test(name)?'酸甜':/螺蛳|酸汤|老友|岐山/.test(name)?'酸辣':
        /毛肚|麻辣|肺片|重庆小面/.test(name)?'麻辣':/辣|黄牛|回锅|大盘鸡|肠旺|拌粉|臭鳜/.test(name)?'香辣':
        /菠萝油|甜醅|打糕/.test(name)?'香甜':/东坡|叉烧|本帮/.test(name)?'甜咸':
        /藕汤|汽锅|瓦罐|椰子鸡|过桥|手把|肠粉|三蒸|糌粑/.test(name)?'清淡':'咸香';
      add(name,i?'正':'早',taste,'地方特色',{region});
    });
  }


  function cup(photo,name,kind,taste,how,tip,adult=false) {
    const item = {photo:'assets/drinks/'+photo+'.webp',name,kind,taste,how,tip,group:'自己做'};
    drinks.push(item);
    if (!adult) add(name,'饮',taste,item.group,item);
  }
  cup('boba','黑糖珍珠鲜奶','奶茶','香甜','熟珍珠 40 克加一勺黑糖和少量水熬至挂勺，稍凉后沿杯壁转一圈，倒入 200 毫升冰牛奶。','珍珠还软糯的时候最好喝，配一片烤吐司。');
  cup('blacktea','柠檬冰红茶','果茶','酸甜','红茶 4 克用 200 毫升热水泡 3 分钟，滤出晾凉。黄柠檬两片去籽轻压，加冰和一勺蜂蜜，倒入茶汤。','柠檬皮轻拍就好，冰凉茶香特别配烤串。');
  cup('latte','生椰拿铁','咖啡','奶香','杯中放冰，倒入 160 毫升冷藏厚椰乳，沿冰块缓缓浇入 30 毫升浓缩咖啡。','先看一会儿咖啡落下的纹路，再搅开喝。');
  cup('berry','草莓青柠苏打','混搭','酸甜','草莓 4 颗切碎压汁，挤入半颗青柠，铺冰，沿杯壁添 180 毫升气泡水。','配咸口小吃，杯底还能吃到草莓果肉。');
  cup('milk','波霸奶茶','奶茶','奶香','红茶 5 克加 120 毫升热水焖 4 分钟，滤出后兑 120 毫升鲜奶，加熟波霸 30 克。','换成茉莉绿茶，就是一杯清爽的奶绿。');
  cup('mango','芒果椰椰冰沙','果饮','香甜','冻芒果块 140 克加椰奶 120 毫升，用料理机打细，留几颗新鲜芒果丁在顶上。','用勺子慢慢吃，像一杯会融化的夏天。');
  cup('lemon','冰鲜柠檬水','果饮','酸甜','黄柠檬半个挤汁，兑凉水 250 毫升，加一勺糖浆和冰块，留两片柠檬贴在杯壁。','吃完炸鸡来一口，酸味清清爽爽。');
  cup('mint','青柠薄荷气泡水','混搭','清爽','薄荷 5 片放掌心轻拍，青柠切角挤汁，放冰再倒入 250 毫升无糖苏打水。','搭一盘小炒，薄荷只留一缕清香。');
  cup('strawberry','草莓鲜奶','果饮','奶香','草莓 6 颗加一小勺糖压成果酱状，铺在杯底，倒入 180 毫升冷牛奶，现做现喝。','留一颗切片贴在杯壁，搅开是淡淡的粉色。');
  cup('melon','西瓜青柠冰','果饮','清爽','冰西瓜 250 克去籽打汁，加一角青柠汁和两块冰，放几颗西瓜丁。','配一碟毛豆，适合傍晚吹着风喝。');
  cup('coffee','冰牛乳拿铁','咖啡','醇苦','冰牛奶 160 毫升加冰块，沿杯壁倒入双份浓缩咖啡，轻搅两圈。','配黄油面包，咖啡的烘烤香会更明显。');
  cup('orange','满杯橙子绿茶','果茶','酸甜','橙子一个取汁，留两片果肉，兑入 150 毫升冷却的茉莉绿茶和冰块。','茶底泡淡一点，橙子的清甜才透得出来。');
  cup('cola','青柠可乐','混搭','清爽','一角青柠挤汁，杯中放冰，倒入 250 毫升冰可乐。喜欢咸甜口可以换一枚咸话梅。','可乐最后倒，别摇，细密的小气泡才留得住。');
  cup('smoothie','莓果酸奶昔','果饮','酸甜','洗净的蓝莓、草莓共 100 克，加原味酸奶 160 克打匀，表面撒一小撮燕麦。','配早餐三明治，浓稠到能挂在勺背上。');
  cup('grapefruit','西柚气泡酒','小瓶酒','酸甜','小瓶低度果酒 60 毫升，添西柚汁 40 毫升和苏打水 100 毫升，加冰轻搅。','配烤鸡翅。无酒精版把果酒换成白葡萄汁。',true);
  cup('spritz','橙香小麦啤','小瓶酒','清爽','橙汁 60 毫升打底，沿杯壁慢慢注入小瓶小麦啤酒 120 毫升，点缀一片鲜橙。','配椒盐薯角。无酒精版用气泡水替代啤酒。',true);
  const homemade = [
    ['牛奶豆花','奶香','嫩豆花 150 克用勺舀成薄片，沿碗边注入鲜奶 120 毫升，淋一小勺红糖浆，撒熟黄豆粉。','冷藏过的即食豆花更嫩，加蜜红豆也合适。'],
    ['手打柠檬茶','酸甜','香水柠檬半颗切片加冰轻捣，兑入鸭屎香茶汤 200 毫升和糖浆 10 毫升。','冰块捣出裂纹就停，避免苦涩。'],
    ['厚椰绿豆沙','香甜','煮软的绿豆 100 克加厚椰乳 150 毫升打匀。','留一勺整豆，口感更丰富。'],
    ['橙汁美式','醇苦','杯中加冰和橙汁 150 毫升，沿冰块注入浓缩咖啡 30 毫升。','选甜橙配中度烘焙。'],
    ['茉莉鲜奶茶','奶香','浓茉莉茶汤 150 毫升兑鲜奶 100 毫升，按喜好加糖。','茶叶别久泡，留住花香。'],
    ['桃桃乌龙','清爽','半颗水蜜桃切丁压汁，加 200 毫升冰乌龙。','杯口留两片桃子。'],
    ['柠檬养乐多','酸甜','乳酸菌饮料 100 毫升加冰水 100 毫升，挤入一角柠檬汁。','现调现喝。']
  ];
  for (const [name,taste,how,tip] of homemade) add(name,'饮',taste,'自己做',{how,tip});
  const shops = {
    古茗:['超A芝士葡萄','杨枝甘露','云岭茉莉白','古茗奶茶','布蕾脆脆奶芙'],
    瑞幸:['生椰拿铁','丝绒拿铁','橙C美式','厚乳拿铁','冰美式','陨石拿铁'],
    茶百道:['豆乳玉麒麟','杨枝甘露','超级杯水果茶','招牌芋圆奶茶','西瓜啵啵'],
    一点点:['四季奶青','波霸奶茶','冰淇淋红茶','红茶玛奇朵','珍珠奶绿'],
    蜜雪冰城:['冰鲜柠檬水','珍珠奶茶','满杯百香果','棒打鲜橙','芋圆葡萄','蜜桃四季春'],
    沪上阿姨:['血糯米奶茶','仙仙玫瑰青提','杨枝甘露','多肉葡萄金砖','鲜炖整颗梨'],
    喜茶:['多肉葡萄','芝芝绿妍','多肉青提','烤黑糖波波牛乳'],
    奈雪的茶:['霸气橙子','霸气芝士葡萄','霸气草莓','茉莉初雪'],
    霸王茶姬:['伯牙绝弦','桂馥兰香','白雾红尘','花田乌龙']
  };
  for (const [shop,menu] of Object.entries(shops)) for(const name of menu) {
    const taste = /美式/.test(name)?'醇苦':/葡萄|柠檬|百香|橙|青提|草莓|水果/.test(name)?'酸甜':
      /西瓜|梨|蜜桃/.test(name)?'清爽':/甘露|冰淇淋|圣代|黑糖|糯米|陨石/.test(name)?'香甜':'奶香';
    const tip = {醇苦:'想喝清爽些就少加糖，晚上注意咖啡因。',酸甜:'先试试少糖正常冰，果香更清楚。',清爽:'少糖少冰，慢慢喝到果肉。',香甜:'配料本身带甜味，糖度可以往下调一档。',奶香:'喜欢茶味浓一点，可以试试三分糖，不额外加料。'}[taste];
    add(name,'饮',taste,'门店',{shop,tip});
  }


  const label = item => item.shop ? item.shop+' · '+item.name : item.name;
  const unique = values => [...new Set(values.filter(Boolean))];
  const provinces = unique(pool.map(x=>x.region));
  const options = {早餐:['日常','地方特色'],午餐:['日常','家常菜','饭面小吃','地方特色','有菜谱'],晚餐:['日常','家常菜','饭面小吃','地方特色','有菜谱'],夜宵:['日常','饭面小吃'],甜品:['日常','有菜谱'],饮品:['全部','门店','自己做']};
  function candidates({meal,scope,taste,area,shop,query=''}, prefs) {
    const mine=scope==='我的菜单';
    const list=mine ? (prefs.saved[meal] || []).map(name=>pool.find(x=>label(x)===name && x.meals.includes(meal)) || {name,group:'自选',meals:[meal]}) : pool;
    const tokens = query.trim().toLowerCase().split(/\s+/);
    return list.filter(x=>{
      if(!x.meals.includes(meal) || prefs.hidden.includes(label(x))) return false;
      if(scope==='日常' && x.region) return false;
      if(scope==='有菜谱' && !x.ingredients) return false;
      if(!['我的菜单','日常','全部','有菜谱'].includes(scope) && x.group!==scope) return false;
      if(scope==='地方特色' && area && x.region!==area) return false;
      if(scope==='门店' && shop && x.shop!==shop) return false;
      if(taste==='不辣' ? /辣/.test(x.taste) || !x.taste : taste && x.taste!==taste) return false;
      return tokens.every(t=>[label(x),x.region,x.group,x.taste,x.ingredients].join(' ').toLowerCase().includes(t));
    });
  }
  function draw(list,previous) {
    const eligible=list.length>1 ? list.filter(x=>label(x)!==previous) : list;
    return eligible[Math.floor(Math.random()*eligible.length)];
  }
  function loadPrefs() {
    const raw=window.HouseState?.get('menuPrefs') || {};
    const names=a=>Array.isArray(a)?unique(a.filter(x=>typeof x==='string')):[];
    return {hidden:names(raw.hidden),saved:Object.fromEntries(meals.map(m=>[m,names(raw.saved?.[m])]))};
  }
  const save=p=>window.HouseState?.set('menuPrefs',{hidden:[...p.hidden],saved:{...p.saved}});
  function node(tag,cls,text) {
    const el=document.createElement(tag);
    if(cls) el.className='wm-'+cls;
    if(text!=null) el.textContent=text;
    return el;
  }
  function button(text,click,cls='chip') {
    const b=node('button',cls,text);
    b.type='button'; b.onclick=click; return b;
  }
  function field(title,values,value,change,all) {
    const field=node('label','field',title),select=node('select');
    if(all) select.append(Object.assign(node('option',null,all),{value:''}));
    values.forEach(v=>select.append(Object.assign(node('option',null,v),{value:v})));
    select.value=value || '';
    select.onchange=()=>change(select.value);
    field.append(select);
    return field;
  }
  function tabs(values,active,change) {
    const row=node('div','row');
    for(const v of values) {
      const b=button(v,()=>change(v));
      b.setAttribute('aria-pressed',String(active===v)); row.append(b);
    }
    return row;
  }
  function fold(title) {
    const section=node('details','fold');
    section.append(node('summary',null,title)); return section;
  }
  const notice='门店款供点单参考，名称、配料及供应以当地门店为准。';
  function steps(x) {
    const box=node('div','steps');
    if(x.ingredients) box.append(node('b',null,'约 2 人份 · '+x.ingredients));
    box.append(node('div',null,x.how));
    if(x.tip) box.append(node('div','tip',x.tip));
    return box;
  }
  function catalogue(root,food) {
    const source=food?recipes:drinks;
    const filters=food?['全部','家常菜','快手菜','地方菜','甜点']:['全部',...unique(drinks.map(x=>x.kind)),'更多自制','门店点单'];
    let mode='全部', taste='';
    const nav=node('div'), grid=node('div','grid'), intro=node('div','sub');
    root.append(nav,intro,grid);
    function show(){
      nav.replaceChildren(tabs(filters,mode,v=>{mode=v;show();}));
      if(mode==='门店点单') {
        intro.textContent=notice+' 点店名就能去吧台抽一杯。';
        grid.replaceChildren();
        for(const [shop,menu] of Object.entries(shops)) {
          const card=node('article','card'), pad=node('div','pad'), link=node('a','shop',shop+'  ↗');
          link.href='#/kitchen/bar/mealdraw/'+encodeURIComponent(shop);
          pad.append(link,node('div','note',menu.join(' · ')));
          card.append(pad);grid.append(card);
        }
        return;
      }
      if(food) nav.append(field('口味',unique(source.map(x=>x.taste)),taste,v=>{taste=v;show();},'全部口味'));
      intro.textContent=food?'家常做法约两人份，点开卡片看用量和火候。':
        mode==='小瓶酒'?'仅限成年人 · 未成年人请勿饮酒，开车不喝酒。照片为同类风味参考。':
        mode==='更多自制'?'从一碗牛奶豆花开始，试试厨房里就能做的小甜饮。':'饮品实拍为同类风味参考。点开配方，在家也能调一杯。';
      grid.replaceChildren();
      const list=mode==='更多自制'?pool.filter(x=>x.group==='自己做'&&!x.photo):source.filter(x=>
        (mode==='全部'?x.kind!=='小瓶酒':(food?x.group:x.kind)===mode)&&(!taste||x.taste===taste));
      if(!list.length) grid.append(button('这个分类没有该口味，查看全部',()=>{mode='全部';taste='';show();}));
      for(const x of list) {
        const card=node('article','card');
        if(x.photo){
          const img=node('img','photo'); img.src=x.photo; img.alt=x.name+' · 同类风味实拍';
          img.loading='lazy'; img.width=640; img.height=446;
          card.append(img);
        }
        const pad=node('div','pad');
        pad.append(node('div','meta',[x.kind||x.group,x.taste,x.minutes&&x.minutes+' 分钟'].filter(Boolean).join('  ·  ')),
          node('h3',null,x.name),node('div','note',x.tip));
        const method=fold(food?'食材与做法':'一杯配方');
        method.append(steps({...x,tip:''}));
        pad.append(method); card.append(pad); grid.append(card);
      }
    }
    show();
  }
  function bar(root,initialShop) {
    const hour=new Date().getHours();
    const f={meal:hour<5||hour>=22?'夜宵':hour<10?'早餐':hour<16?'午餐':'晚餐'};
    const prefs=loadPrefs();
    const header=node('div'), controls=node('div','controls'), hint=node('div','sub'), stage=node('div','stage');
    const result=node('div','result'), count=node('div','count'), actions=node('div','row');
    const browse=fold('浏览候选'), manage=fold('我的菜单'), history=node('div','history');
    const go=button('',roll,'primary');
    result.setAttribute('aria-live','polite');
    stage.append(count,result,go,actions);
    const search=node('input','search'); search.type='search'; search.placeholder='找菜名、地区、门店或食材';search.setAttribute('aria-label',search.placeholder);
    const matches=node('div','matches');
    browse.append(search,matches);
    root.append(header,controls,stage,hint,manage,browse,history);
    let list=[], current, last=window.HouseState?.get('mealHistory')?.[0];
    const saved=()=>prefs.saved[f.meal];
    const store=()=>save(prefs);
    function selectMeal(m,scope=options[m][0]) {
      Object.assign(f,{meal:m,scope,area:'',shop:'',taste:'',query:''});
      search.value=''; current=null;
      header.replaceChildren(tabs(meals,m,v=>selectMeal(v)));
      browse.open=false; manage.open=scope==='我的菜单'&&!saved().length;
      filters(); editor();
    }
    function filters(){
      const shopMode=f.scope==='门店', local=f.scope==='地方特色';
      controls.replaceChildren(field('想从哪儿挑',[...options[f.meal],'我的菜单'],f.scope,v=>selectMeal(f.meal,v)));
      if(local) controls.append(field('地区',provinces,f.area,v=>{f.area=v;f.taste='';filters();},'全国'));
      if(shopMode) controls.append(field('门店',Object.keys(shops),f.shop,v=>{f.shop=v;f.taste='';filters();},'所有门店'));
      const tastes=unique(candidates({...f,taste:'',query:''},prefs).map(x=>x.taste));
      if(f.meal!=='饮品' && tastes.some(v=>/辣/.test(v))) tastes.unshift('不辣');
      if(f.taste && !tastes.includes(f.taste)) tastes.push(f.taste);
      if(tastes.length) controls.append(field('口味',tastes,f.taste,v=>{f.taste=v;refresh();},'不限口味'));
      hint.textContent=f.meal==='饮品'?'照片为同类风味参考。'+notice:'“日常”优先常见吃食。选“地方特色”可按地区挑三餐。忌口请向店家确认。';
      refresh();
    }
    function favorite(name) {
      if(!saved().includes(name)) prefs.saved[f.meal]=[...saved(),name];
      prefs.hidden=prefs.hidden.filter(v=>v!==name);
      store();editor();renderList();display();
    }
    function hide(name) {
      prefs.hidden=unique([...prefs.hidden,name]);store();editor();filters();
    }
    function editor() {
      const box=node('div','editor'), names=node('div','row');
      manage.replaceChildren(node('summary',null,'我的菜单 · '+f.meal+' '+saved().length+' 项  /  已排除 '+prefs.hidden.length+' 项'),box);
      const input=node('input','search');
      input.placeholder=f.meal==='饮品'?'如：楼下奶茶店、便利店乌龙茶':'如：食堂一楼、街口炒粉、青椒炒肉';
      input.setAttribute('aria-label','添加附近能买到的选项');input.maxLength=1200;
      const submit=()=>{
        const items=unique(input.value.split(/[,，、；;\n]/).map(s=>s.trim()));
        if(!items.length){input.focus();return;}
        prefs.saved[f.meal]=unique([...saved(),...items]);
        prefs.hidden=prefs.hidden.filter(v=>!items.includes(v));
        store(); selectMeal(f.meal,'我的菜单');
      };
      input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit();}};
      const row=node('div','entry');
      row.append(input,button('加入并抽选',()=>{if(input.value.trim()){submit();roll();}else input.focus();}));
      box.append(node('div','note','只抽附近能买到的？按饭点存一份自己的清单，多个选项用逗号分开。仅保存在本机，不读取位置。'),row,names);
      for(const name of saved()) names.append(button(name+' ×',()=>{
        prefs.saved[f.meal]=saved().filter(v=>v!==name);store();editor();filters();
      }));
      if(saved().length) box.append(button('只从这份菜单抽',()=>{selectMeal(f.meal,'我的菜单');roll();}));
      if(prefs.hidden.length){
        const hidden=node('div','row');
        box.append(node('div','sub','所有饭点均排除，点击恢复'),hidden);
        for(const name of prefs.hidden) hidden.append(button('恢复 '+name,()=>{
          prefs.hidden=prefs.hidden.filter(v=>v!==name);store();editor();filters();
        }));
        hidden.append(button('全部恢复',()=>{prefs.hidden=[];store();editor();filters();}));
      }
    }
    function renderList() {
      browse.firstElementChild.textContent='浏览候选 · '+list.length+' 项'+(f.query?' · 搜索中':'');
      matches.replaceChildren();
      if(!browse.open) return;
      for(const item of list) {
        const line=node('div','entry'), name=label(item);
        const b=button(saved().includes(name)?'已加入':'+ 我的菜单',()=>favorite(name));
        b.disabled=saved().includes(name);
        line.append(node('span',null,(item.region?item.region+' · ':'')+name),b,button('排除',()=>hide(name)));
        matches.append(line);
      }
    }
    browse.ontoggle=renderList;
    search.oninput=()=>{f.query=search.value;refresh();};
    function display() {
      const name=current && label(current);
      count.textContent='鲸居吧台   /   '+f.meal+'   ·   '+list.length+' 个选择'+(f.query?'   ·   搜索 “'+f.query+'”':'');
      go.textContent=!list.length?'暂无候选':current?(list.length===1?'只有这一项':'换一个'):(f.meal==='饮品'?'抽一杯':'帮我选一份');
      go.disabled=!list.length || !!current && list.length===1;
      actions.replaceChildren();
      result.replaceChildren(node('strong',null,name || (!list.length?'没有符合条件的选项':f.meal==='饮品'?'今天喝点什么？':'这顿吃什么好？')));
      if(current){
        if(current.photo) {
          const pic=node('img','mini');pic.src=current.photo;pic.alt='同类饮品实拍 · 风味参考';
          result.append(pic);
        }
        result.append(node('div','desc',[current.region,current.group,current.taste,current.minutes&&current.minutes+' 分钟'].filter(Boolean).join('  ·  ')));
        if(current.how){
          const method=fold(current.ingredients?'看看怎么做':'查看自制配方');
          method.append(steps(current)); result.append(method);
        }else if(current.tip) result.append(node('div','desc',current.tip));
        const b=button(saved().includes(name)?'已在我的菜单':'+ 我的菜单',()=>favorite(name));
        b.disabled=saved().includes(name);
        actions.append(b,button('排除这一项',()=>hide(name)));
      }
      if(!list.length) actions.append(button('编辑我的菜单',()=>{manage.open=true;manage.scrollIntoView({block:'nearest'});}));
      if(f.query) actions.append(button('清除搜索',()=>{search.value=f.query='';refresh();}));
      if(f.scope!==options[f.meal][0]||f.taste||!list.length) actions.append(button('重置筛选',()=>selectMeal(f.meal)));
      const recent=window.HouseState?.get('mealHistory')||[];
      history.textContent=recent.length?'最近抽到  ·  '+recent.join('  /  '):'';
    }
    function refresh(){current=null;list=candidates(f,prefs);display();renderList();}
    function roll() {
      current=draw(list,last);
      if(!current) return;
      last=label(current);window.HouseState?.recordMealDraw(last);
      window.HouseAudio?.play('draw');display();
    }
    if(Object.hasOwn(shops,initialShop)) {
      selectMeal('饮品','门店');
      f.shop=initialShop;filters();
    }else selectMeal(f.meal);
  }
  function render(body,item,ctx={}) {
    const root=node('section','menu');
    body.append(root);
    if(item.ui==='mealdraw') bar(root,ctx.projectId);
    else {
      window.HouseAudio?.play(item.ui==='food'?'pot':'soda');
      catalogue(root,item.ui==='food');
    }
    return true;
  }
  return {render,recipes,drinks,pool,meals,provinces,shops,candidates,draw,label};
})();

