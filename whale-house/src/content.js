// Replace the example entries with personal material. image may be a local asset path.
window.HOUSE = (() => {
  const entry = (id,title,art,body,sample=true) => ({id,title,art,body,sample});
  const shelf = (id,label,items) => ({id,label,items});
  const photo = name => 'assets/photos/' + name + '.webp';
  const instant = (name,title,year,place,note,child,teen) => ({
    title,year,place,note,image:photo(name),art:'album',
    whispers:{'child-happy':child,'teen-melancholy':teen}
  });
  const rooms = {
    living:{name:'客厅',en:'Living room',icon:'sofa',lead:'从沙发旁的第一格抽屉，开始逛逛。',shelves:[
      shelf('drawers','电视柜 · 三格抽屉',[
        {
          id:'childhood',title:'第一格 · 成长拍立得相册',art:'album',sample:false,ui:'polaroid',
          body:['2025 年 · 《洛克王国》异色娃娃成长记。从初遇到长大，三张拍立得留住了它一路的变化。'],
          photos:[
            instant('lop','终于等到这双长耳朵','2025','洛克王国',
              '为了抓到这只异色娃娃，找了好久，试了好多回。好不容易遇见它，又怕一眨眼就错过了。直到捕捉成功，悬着的心才落下来。再看那双红眼睛，连它站着发呆的样子都格外可爱。',
              '抓到啦！这回可以慢慢看它了。','等了那么久，最舍不得翻过去的，还是这第一张。'),
            instant('hood','一转眼，长高了','2025','洛克王国',
              '白帽檐下冒出几缕蓝色的刘海，小手也能伸得老远了。天天陪着它，倒没察觉它长得有多快。把两张照片并排一放，才发现从前那对比身子还长的耳朵，如今刚好垂到手边。',
              '长高了呀，兔耳帽还戴得下！','盼着它快点长大，又有点舍不得那团小小的白。'),
            instant('pink','轮到它抱小兔子了','2025','洛克王国',
              '粉色的长发垂到裙边，它低着头，把一只小白兔稳稳地搂在怀里。那两只软软的长耳朵，和初见时多像啊。一路看着它长大，到了这一刻，才忽然有点明白，第一张照片为什么一直留着。',
              '小兔子靠得好近，快要睡着了。','从前小得让人想捧在手心里，如今也会照顾更小的家伙了。')
          ]
        },
        {
          id:'landscape',title:'第二格 · 风景明信片盒',art:'land',sample:false,ui:'postcard',
          body:['恩施的竹林深处，露出一弯清亮的碧水。'],
          cards:[{title:'竹影间的一弯碧水',city:'湖北 · 恩施',date:'竹林深处',stamp:'ENSHI',art:'land',image:photo('enshi'),
            note:'近处的竹叶垂得很低，把岸边的一只小船遮去了大半。透过枝叶的空隙，一弯碧水亮得出奇。水色到了对岸渐渐深下来，贴着竹林，收成一道细细的青边。'}]
        },
        {
          id:'tickets',title:'第三格 · 旧物宝藏匣',art:'ticket',sample:false,ui:'tickets',
          body:['一件校服，两张旅途中的照片。'],
          stubs:[
            {kind:'SCHOOL',title:'衣角上的「大力」',date:'高三',meta:'誓师大会 · 校服',code:'WH-01',image:photo('courage'),
              note:'高三誓师大会那天，红校服上只留下了一个签名。背后的白色大字远远就能看见，衣角那只弯起来、使劲鼓着肌肉的小胳膊，却要凑近了才看得清。后来，这只小胳膊有了个响亮的名字，叫「大力」。'},
            {kind:'TOGETHER',title:'湖对岸的一角亭檐',date:'深圳',meta:'植物园 · 湖边',code:'WH-02',image:photo('lakeside'),
              note:'深圳植物园的湖边，阳光把近处的叶子照得透亮。隔着一片深绿的湖水，树木顺着山坡一层层往上长，快到山顶，才从浓密的枝叶间露出一角亭檐。沿湖的小路拐进树荫里，正适合慢慢走。'},
            {kind:'TRAVEL',title:'明华轮旁的一小片阳光',date:'深圳',meta:'明华轮旁',code:'WH-03',image:photo('minghua'),
              note:'路过这里，先看见桌面上的一小片阳光。顺着几把空椅子朝外望，青绿色的水面上，白色的明华轮静静停在岸边。临水的座位还空着，坐下来，正好能看见船头的倒影被水纹轻轻揉开。'}
          ]
        }
      ]),
      shelf('sofa','沙发 · 茶几来客留言簿',[
        {
          id:'welcome',title:'茶几 · 来客留言簿',art:'note',sample:false,ui:'guestbook',
          body:['欢迎来鲸居做客。窗边和沙发都给你留了位置，电视柜里的相册也可以随便翻。','挑一种喜欢的颜色，给下一位来客留张小纸条吧。'],
          defaultNotes:[
            {pinned:true,author:'屋主 · 大肥鱼',color:'#fff3c4',date:'入住首日',text:'欢迎来鲸居玩！阳台晚上切「银河星空」躺摇椅特别舒服，记得去试试看～'},
            {pinned:true,author:'屋主 · 大肥鱼',color:'#d8f0e6',date:'2026.12',text:'客厅的吊灯和木地板好暖和，电视柜第一格的拍立得还可以翻面看故事！'}
          ]
        }
      ]),
      shelf('television','电视 · 近况小频道',[
        {
          id:'broadcast',title:'鲸居近况小频道',art:'whale',sample:false,ui:'tv',
          body:['按右侧遥控器切换频道，看看屋主最近在做什么、听什么歌。'],
          channels:[
            {
              id:'channel-01',no:'一频道',noEn:'CH 01',name:'屋主近况播报',nameEn:'Studio updates',tag:'直播',tagEn:'LIVE',headlineEn:'Building and furnishing Whale House',
              headline:'鲸居立体个人博客持续精装中！',linesEn:['The balcony has a rocking chair, four skies, and a planter that grows when watered.','The living room has photo drawers, a channel-changing TV, a drinks cabinet and a sofa.','The mahjong room has its own playable table.'],
              lines:['① 阳台观星摇椅、透明玻璃雨棚和 4 种天色已经全部落成，浇水小盆栽也能长大了。','② 正在升级客厅的拍立得抽屉、遥控电视、暖灯酒柜和可落座沙发！','③ 下一站预告：麻将房坐下触发真正的休闲麻将小游戏，敬请期待。']
            },
            {
              id:'channel-02',no:'二频道',noEn:'CH 02',name:'近期单曲循环',nameEn:'On repeat',tag:'音乐',tagEn:'BGM',headlineEn:'Late-night coding and balcony playlist',
              headline:'深夜写代码 & 阳台吹风歌单',
              tracks:[
                {title:'夏夜微风与蓝鲸',artist:'自习磁带',artistEn:'Lo-Fi Study Tape',titleEn:'Summer Breeze and Blue Whale',mood:'专注写代码',moodEn:'Focus'},
                {title:'橘子海日落电台',artist:'都市流行之夜',artistEn:'City Pop Night',titleEn:'Tangerine Sunset Radio',mood:'黄昏发呆',moodEn:'Sunset daydream'},
                {title:'雨落木檐声',artist:'阳台白噪音',artistEn:'Ambient Balcony',titleEn:'Rain on the Eaves',mood:'睡前放空',moodEn:'Wind down'}
              ]
            },
            {
              id:'channel-03',no:'三频道',noEn:'CH 03',name:'鲸居小剧场',nameEn:'Whale House shorts',tag:'小剧场',tagEn:'WHALE',headlineEn:'Around the house today',
              headline:'今日小屋观察日记',linesEn:['The youngest whale counted seven shooting stars from the rocking chair.','Look for a tiny flexed arm in the third drawer.','Turn the framed artwork over to find a note from the host.'],
              lines:['• 幼年大肥鱼今天在阳台摇椅上数了 7 颗流星。','• 客厅第三格抽屉里，藏着一只名叫「大力」的小胳膊。','• 偷偷告诉你：墙上的装饰画翻到背面藏着屋主的小纸条哦！']
            }
          ]
        }
      ]),
      shelf('wine','玄关酒柜 · 饮品图鉴',[{
        id:'drinks',title:'玄关酒柜 · 今天喝什么？',art:'bottle',sample:false,ui:'drinks',
        body:['从黑糖珍珠鲜奶到柠檬冰红茶，翻一翻饮品实拍和一杯份的调饮配方。'],
        drinks:window.HouseMenu?.drinks||[]
      }]),
      shelf('wall','墙画 · 装饰与背面秘密',[
        {
          id:'print',title:'一张海岸版画',art:'land',image:photo('coast'),sample:false,ui:'wallflip',
          body:['深圳海边，蓝天下的一小片草地。'],
          frontCaption:'深圳海边 · 草地上的看海席',frontCaptionEn:'Shenzhen · A seat by the sea',
          backTitle:'草地上的看海席',backTitleEn:'The best seats on the lawn',
          backDate:'深圳 · 海边',backDateEn:'Shenzhen · By the sea',
          backNote:['深圳海边的这张照片里，蓝天占去了大半个画面。远山和海面挨得很近，中间只隔着一层薄薄的雾气。','草地上，有人坐着望向海面，有人举起手机。沿着岸边走上几步，随处都能找到一个看海的好位置。'],
          backNoteEn:['A wide blue sky fills most of this photograph of the Shenzhen coast. A fine veil of haze separates the hills from the water.','On the lawn, some visitors sit facing the sea while others raise their phones for a picture. Almost any spot along this shore comes with a view.']
        }
      ]),
      shelf('portraitWall','南墙 · 大肥鱼纪念照',[
        {
          id:'mascot-wall',title:'客厅纪念照 · 大肥鱼',art:'portrait',sample:false,ui:'wallflip',
          body:['挂在客厅暖木墙上的大肥鱼纪念照，陪着这栋屋子从草图一步步搭起来。'],
          frontCaption:'南墙 · 鲸居屋主纪念照',
          backTitle:'相框背面的建屋备忘',
          backDate:'鲸居日志 · 001',
          backNote:['“从幼年的开心，到青少年的安静沉思——这栋房子装下的不只是文章，更是慢慢长大的自己。”']
        }
      ]),
      shelf('dining','餐桌 · 餐桌小记',[
        {
          id:'meal-note',title:'餐桌小记 · 一锅热闹',art:'food',image:photo('dinner'),sample:false,
          body:['深圳一家铁锅炖小店里，锅盖还没揭开，一盘蘸酱菜已经摆上了桌。薄薄的豆皮卷成一排，旁边挨着翠绿的黄瓜条和蓬松的生菜，碗边浮着一圈红油。','摊开一张豆皮，裹进两根黄瓜条和一小片生菜，往酱里蘸一蘸。咬下去，先是一声脆响，接着是酱香。等锅里的热气漫上来，清清爽爽的一口又刚好解腻。'],
          bodyEn:['At a little iron-pot stew restaurant in Shenzhen, a platter of vegetables arrives while the pot is still covered. Thin rolls of tofu skin sit beside cucumber and ruffled lettuce. A ring of chili oil glistens in the dipping bowl.','A cucumber stick and a leaf of lettuce, wrapped in tofu skin and dipped in sauce, give a satisfying crunch. A cool, crisp bite goes beautifully with the steaming stew.']
        }
      ])
    ]},
    bedroom:{name:'卧室',en:'Bedroom',icon:'bed-double',lead:'落日暖光照进来，窗边还留着一杯茶。',mirrorNotes:{
      'child-happy':'呆毛还在！给镜子里的我笑一个。',
      'teen-melancholy':'镜子里的眼神好像松了一点。',
    },shelves:[
      shelf('bed','🛏️ 躺上云朵大床',[entry('rest','云朵大床','sun',['在柔软的被面上歇一会儿。'],false)]),
      shelf('window','🍵 坐上飘窗',[{...entry('quiet','窗边十分钟 · 随笔小记','sun',['茶放在右手边。天色从米白变成杏色，影子又越过了一块木板。'],false),ui:'bedroomNote',whispers:{
        'child-happy':'云朵看久了会变成小鲸鱼。','teen-melancholy':'十分钟里，没有什么非做不可。',
      },bodyEn:['The tea sits to my right. The sky turns from cream to apricot, and the shadow crosses one more floorboard.'],
      whispersEn:{'child-happy':'If you watch long enough, the clouds turn into little whales.','teen-melancholy':'For ten minutes, nothing has to get done.'}}]),
      shelf('curtain','🪟 开合双层窗帘',[entry('drapes','双层窗帘','sun',['合拢亚麻帘，留一圈床头暖光。'],false)]),
      shelf('phone','📱 查看床头手机',[{id:'timeline',title:'屋主的深夜动态',ui:'bedroomPhone',battery:98,signature:'把日子过慢一点，给天气留个位子。',track:'第一号吉姆诺佩迪舞曲 · 埃里克·萨蒂',trackEn:'Gymnopédie No. 1 · Erik Satie',signatureEn:'Take the day a little slower and leave room for the weather.',posts:[
        {date:'23:14',art:'sun',title:'今天的最后一格天光',titleEn:'The last light of the day',textEn:'I found a little orange light left in the window after work and sat until it faded.',text:'忙完才发现窗框里还有一点橘色，坐着看完了。'},
        {date:'昨天',dateEn:'Yesterday',art:'food',title:'睡前只泡了半杯茶',titleEn:'Half a cup of tea before bed',textEn:'The new cup feels warm in my hands. Two extra bits of orange peel next time.',text:'新杯子握起来很暖。下次多留两片橙皮。'},
        {date:'周日',dateEn:'Sunday',art:'sand',title:'把蓝色雨伞晾到了窗边',titleEn:'The blue umbrella by the window',textEn:'I walked home listening to the rain. Damp shoes, but a lighter mood.',text:'一路听雨回来，鞋尖湿了一点，心情倒是很松。'}
      ],whispers:{'child-happy':'剩下那两格电是不是被我吃掉啦？','teen-melancholy':'有些碎碎念，写出来就可以放下。'},
      whispersEn:{'child-happy':'Did I eat the last two percent?','teen-melancholy':'Some thoughts are easier to let go of once you write them down.'}}]),
      shelf('wardrobe','👚 打开衣橱',[{id:'lookbook',title:'衣橱穿搭图鉴',ui:'bedroomWardrobe',outfits:[
        {name:'鼠尾草绿亚麻衬衫',nameEn:'Sage linen shirt',kind:'shirt',color:'#9d9e83',palette:'鼠尾草绿 · 原麻白',paletteEn:'Sage · Natural linen',fabric:'水洗亚麻',fabricEn:'Washed linen',occasion:'晴天散步',occasionEn:'A walk on a clear day',story:'袖口收着一小段第一次养花时绑苗用的麻绳。',storyEn:'There’s a piece of twine tucked in the cuff from the first seedlings I tied up.'},
        {name:'焦糖灯芯绒外套',nameEn:'Caramel corduroy jacket',kind:'coat',color:'#9f7755',palette:'焦糖 · 黄铜',paletteEn:'Caramel · Brass',fabric:'细条灯芯绒',fabricEn:'Fine-wale corduroy',occasion:'秋夜去买热饮',occasionEn:'A hot drink on an autumn night',story:'在旧书摊捡到一张电影票，把它放在里袋。',storyEn:'The inside pocket holds a cinema ticket I found at a used-book stall.'},
        {name:'奶油连帽卫衣',nameEn:'Cream hoodie',kind:'hoodie',color:'#e8dfcf',palette:'奶油白 · 燕麦',paletteEn:'Cream · Oat',fabric:'磨毛棉',fabricEn:'Brushed cotton',occasion:'周末慢起',occasionEn:'A slow weekend morning',story:'一场雨把远行推迟，最后穿着它在家画了一整天。',storyEn:'Rain delayed a trip, so I wore this at home and drew all day.'},
        {name:'轻薄燕麦风衣',nameEn:'Lightweight oat trench',kind:'trench',color:'#a09783',palette:'燕麦灰 · 棕色',paletteEn:'Oat grey · Brown',fabric:'棉斜纹',fabricEn:'Cotton twill',occasion:'春雨初歇',occasionEn:'After a spring shower',story:'上一次穿它去海边，回来拍掉了兜里的一小把沙。',storyEn:'The last time I wore it to the coast, I came home with a little sand in the pocket.'},
        {name:'大肥鱼主题睡衣',nameEn:'Whale pajamas',kind:'pajamas',color:'#829b9b',palette:'雾蓝 · 海盐白',paletteEn:'Misty blue · Sea salt',fabric:'双层棉纱',fabricEn:'Double cotton gauze',occasion:'睡前阅读',occasionEn:'Reading before bed',story:'口袋上的小鲸尾是慢慢缝上去的。',storyEn:'I stitched the little whale tail onto the pocket by hand.'}
      ],whispers:{'child-happy':'今天轮到鲸鱼口袋值班！','teen-melancholy':'喜欢那件不用费劲打理的衬衫。'},
      whispersEn:{'child-happy':'The whale pocket is on duty today!','teen-melancholy':'I like the shirt that’s easy to care for.'}}]),
      shelf('mirror','🪞 照照全身镜',[entry('reflection','镜子里的我','whale',['在镜前看看今天的穿搭。'],false)]),
      shelf('portrait','🖼️ 床头 · 入住纪念照',[{...entry('first-day','搬进来的第一天','portrait',['相框背面留着入住当天写的便签。'],false),ui:'wallflip',backDate:'入住第一天',backDateEn:'Move-in day',backTitle:'留给往后的自己',backTitleEn:'To my future self',backNote:['照片里的大肥鱼朝窗边侧过身，尾巴还翘着。','等把第一壶水烧好，这里就算家了。'],backNoteEn:['In the photo, the whale turns toward the window with its tail still in the air.','Once the first kettle boils, this place will feel like home.']}])
    ]},
    study:{name:'书房',en:'Study',icon:'book-open',lead:'顺着书脊找一本书，或翻开桌上的手稿。',shelves:[
      shelf('books','书墙 · 分类藏书',[{...entry('reading','书签停留的地方','books',[],false),ui:'readingNotes',cards:[
        {kind:'书摘批注',title:'把日子留给眼前的事',source:'《日日是好日》 · 森下典子',summary:'重读茶道片段，最喜欢的是那些一做再做的小事。季节从一只茶碗里经过，练习本身也成了日历。',whispers:{
          'child-happy':'今天练的是能喝掉的功课！','teen-melancholy':'有些事重复了很多遍，才看得出原来每天都不一样。'}},
        {kind:'影评',title:'跑去海边之前',source:'《海街日记》 · 是枝裕和',summary:'真正记住的是四姐妹坐下吃饭的时刻。电影让共同生活的琐碎习惯一点点替她们表达关心。',whispers:{
          'child-happy':'看完想骑车去海边！','teen-melancholy':'一张餐桌能留下比说出口更多的话。'}},
        {kind:'书摘批注',title:'在地图空白处散步',source:'《看不见的城市》 · 伊塔洛·卡尔维诺',summary:'把城市当成一组关于欲望、记忆和符号的练习。每读一章就为鲸居记下一条房间设计草图。',whispers:{
          'child-happy':'再造一座可以走到屋顶的城市吧。','teen-melancholy':'记忆里的城市从来没有固定比例。'}}
      ]}]),
      shelf('desk','书桌 · 鲸屿书馆',window.HouseArticles.list().map(article=>({...article,id:article.slug,ui:'article'})))
    ]},
    games:{name:'电竞房',en:'Game room',icon:'gamepad-2',lead:'拉开椅子，点亮屏幕，或者到窗边喝点东西。',shelves:[
      shelf('pc','🎮 启动鲸居游戏系统',[
        {...entry('farm','甲号存档 · 春天的农场','game',['示例游戏：星露谷物语。','存档里留着一块还没种满的田，和一把总忘在箱子里的浇水壶。']),titleEn:'Save A · Spring on the farm',bodyEn:['Sample game: Stardew Valley.','A half-planted field is waiting, along with the watering can I keep leaving in the chest.']},
        {...entry('journey','乙号存档 · 沙丘上的旅人','sand',['示例游戏：风之旅人。','走过一道沙脊后，远处的旅伴突然发出了一声回应。']),titleEn:'Save B · A traveler on the dunes',bodyEn:['Sample game: Journey.','After I crossed the ridge, my distant companion suddenly called back.']}
      ]),
      shelf('trophyCase','🏆 游戏爱好与成就',[entry('collection','游戏生涯典藏','game',[])]),
      shelf('snackFridge','🥤 打开冰箱拿零食',[entry('supply','深夜开黑能量补给单','food',[])])
    ],collection:{
      player:{name:'大肥鱼 · 海岸线收藏家',nameEn:'The Whale · Coastline collector',year:2026,hours:286,platinum:7,tags:['独立创意','模拟探索','开放世界','深海与星图控','剧情党'],tagsEn:['Independent games','Simulations','Open worlds','Ocean and star charts','Story-driven games']},
      favorites:[
        {name:'星露谷物语',nameEn:'Stardew Valley',genre:'农场模拟',genreEn:'Farming simulation',hours:118,rating:5,note:'第一年冬天把温室修好。下雪那天回家，窗里的蓝莓还在结果。',noteEn:'I repaired the greenhouse in my first winter. On a snowy day I got home to find the blueberries still bearing fruit.'},
        {name:'风之旅人',nameEn:'Journey',genre:'叙事探索',genreEn:'Narrative exploration',hours:14,rating:5,note:'在雪里走不动时，同行的人折回来，把最后一点围巾亮光留给了我。',noteEn:'When I could barely move in the snow, my companion turned back and shared the last glow of their scarf.'},
        {name:'外部荒野',nameEn:'Outer Wilds',genre:'太空探索',genreEn:'Space exploration',hours:42,rating:5,note:'第一次读懂沙漏双星的潮汐，发现地图上少掉的一块原来一直在移动。',noteEn:'I finally understood the Hourglass Twins and realized a missing piece of the map had been moving all along.'}
      ],
      achievements:[
        {title:'群星之间',titleEn:'Among the stars',tier:'platinum',rank:'白金',rankEn:'Platinum',game:'外部荒野',gameEn:'Outer Wilds',story:'把船上日志最后一个问号补齐后，又开回出生地听了一遍篝火边的班卓琴。',storyEn:'After filling the last blank in the ship log, I flew home to hear the banjo by the campfire again.',voices:{'child-happy':'我还想再坐一次飞船！','teen-melancholy':'有些地方第二次回去，才知道它意味着什么。'},voicesEn:{'child-happy':'Can we fly the ship again?','teen-melancholy':'Some places only make sense when you go back.'}},
        {title:'第一场冬雪',titleEn:'The first snow',tier:'gold',rank:'黄金',rankEn:'Gold',game:'星露谷物语',gameEn:'Stardew Valley',story:'错过秋天的最后一场雨，靠交易车补齐材料，在冬至前把温室钥匙拿到手。',storyEn:'I missed the last autumn rain, but the traveling cart had what I needed to unlock the greenhouse before the solstice.',voices:{'child-happy':'雪天也可以吃草莓！','teen-melancholy':'冬天也有东西慢慢长大。'},voicesEn:{'child-happy':'Strawberries in the snow!','teen-melancholy':'Things grow slowly in winter, too.'}},
        {title:'陌生人的脚印',titleEn:'A stranger’s footprints',tier:'rare',rank:'稀有',rankEn:'Rare',game:'风之旅人',gameEn:'Journey',story:'有人陪我从断桥走到山顶。结尾名单滚过时，才知道我们只用过几个音符交流。',storyEn:'Someone walked with me from the broken bridge to the summit. The credits made me realize we had only exchanged a few notes.',voices:{'child-happy':'叮一下就是我在这里！','teen-melancholy':'那段路有人一起走。'},voicesEn:{'child-happy':'One chime means I’m here!','teen-melancholy':'I had someone to walk with.'}}
      ]
    },snacks:{
      drinks:[
        {name:'冰镇可乐',nameEn:'Ice-cold cola',tag:'冷藏层 · 气泡',tagEn:'Chilled · Fizzy',note:'开罐前冰到杯壁起雾，长局结束奖励自己一口。',noteEn:'Serve it cold enough to fog the glass. A sip is a fitting reward after a long match.'},
        {name:'青柠能量气泡饮',nameEn:'Sparkling lime energy drink',tag:'冷藏层 · 果香',tagEn:'Chilled · Fruity',note:'青柠微酸，适合配重口味薯片。',noteEn:'Tart lime goes well with heavily seasoned chips.'},
        {name:'无糖冷萃乌龙',nameEn:'Unsweetened cold-brew oolong',tag:'冷藏层 · 茶饮',tagEn:'Chilled · Tea',note:'清淡回甘，凌晨写存档时慢慢喝。',noteEn:'Light, with a sweet finish. Sip it slowly while saving after midnight.'},
        {name:'白桃果汁',nameEn:'White peach juice',tag:'冷藏层 · 果汁',tagEn:'Chilled · Juice',note:'打完最后一局，留给明早。',noteEn:'After the last match, leave this one for breakfast.'}
      ],food:[
        {name:'海盐薯片',nameEn:'Sea-salt chips',tag:'脆口',tagEn:'Crunchy',note:'只倒一小碗，免得摸键盘时满手盐。',noteEn:'Pour a small bowl so the keyboard doesn’t end up covered in salt.'},
        {name:'可可黑巧',nameEn:'Dark chocolate',tag:'微苦',tagEn:'Bittersweet',note:'重试之前掰一块，先歇十秒。',noteEn:'Break off a square and take ten seconds before retrying.'},
        {name:'烤杏仁与燕麦棒',nameEn:'Roasted almonds and oat bars',tag:'随手补给',tagEn:'Grab and go',note:'备用在桌边格架，配杯热茶。',noteEn:'Keep some on the shelf by the desk to go with hot tea.'}
      ],voices:{'child-happy':'可乐开罐的声音像小烟花。薯片给我留一块！','teen-melancholy':'冷萃乌龙很好，打完安静地喝半杯。'},
      voicesEn:{'child-happy':'Opening a cola sounds like tiny fireworks. Save me a chip!','teen-melancholy':'Cold-brew oolong is perfect after the match, with a little quiet.'}
    }},
    studio:{name:'造物间',en:'Workshop',icon:'hammer',lead:'从一张草图开始，把点子做成可以走进去的东西。',shelves:[
      shelf('bench','沙盘工作台 · 作品集',[{...entry('house','个人作品集','house',[],false),ui:'portfolio',projects:[
        {id:'whale-house',language:'JavaScript',name:'鲸居 · Whale House 3D 个人博客',nameEn:'Whale House · 3D Walkable Personal Blog',
          summaryEn:'A walkable 14-space duplex personal blog combining Three.js PBR interiors, child and teen avatars, 360° dollhouse overview, and an offline-searchable technical library.',
          architectureEn:'Zero-build classic script modules with file:// & HTTP dual-path GLB loading, room-level WebGL LRU memory reclamation, global weather synchronization, and folder-driven Markdown book indexing.',
          art:'house',tags:['空间交互','个人博客','实时 3D'],stack:['Three.js','JavaScript','GLB','Web Audio'],
          summary:'集 14 个差异化微缩空间、双阶段角色生命力、360° 掀顶沙盘与离线专业文档图书馆于一体的可探索 3D 个人博客。',
          architecture:'零构建全局模块化架构，支持 file:// 与 HTTP 双路径 GLB 解析、房间级 WebGL 显存 LRU 回收、全屋天气联动及文件夹驱动的本地全文检索书库。',
          demo:'#/living',source:'https://github.com/JingYue520/Yue'},
        {id:'shiye-blog',language:'JavaScript',name:'拾页 · 全栈知识管理博客',nameEn:'Shiye · Full-Stack Knowledge Blog',
          summaryEn:'A Markdown personal knowledge base with draft/trash workflow, tag filtering, session auth, and one-click JSON backup across Docker and Cloudflare Workers + D1.',
          architectureEn:'Dual deployment targets: Node.js + Docker persistent volume or serverless Cloudflare Workers + D1 SQLite, with strict XSS-safe Markdown rendering and portable JSON snapshots.',
          art:'note',tags:['个人博客','全栈架构','静态部署'],stack:['JavaScript','Cloudflare Workers','D1','Docker'],
          summary:'支持公开阅读、作者鉴权、草稿与回收站管理、JSON 迁移备份的双部署形态 Markdown 知识库博客。',
          architecture:'同时支持 Node.js + Docker 持久化卷与 Cloudflare Workers + D1 无服务器架构，内置安全 Markdown 渲染与一键全量 JSON 导入导出。',
          demo:'#/study/books',source:''},
        {id:'rag-book-indexer',language:'Python',name:'专业文档图书馆与 Agent 知识引擎',nameEn:'Document Library & Agent RAG Pipeline',
          summaryEn:'Folder-as-category technical book & study note pipeline bridging local Markdown/PDF libraries with structured TOC extraction, full-text ranking, and Agent tool-calling.',
          architectureEn:'Combines zero-dependency directory scanning (sync-books) with FastAPI + Pydantic v2 structured endpoints and LangChain hybrid retrieval notes.',
          art:'plan',tags:['AI 与 Agent','全栈架构'],stack:['Python','FastAPI','LangChain','Node.js'],
          summary:'“文件夹即学科分类”的本地技术书库与智能检索管线，打通 Markdown/PDF 章节提取、代码高亮搜索与 Agent 知识整理。',
          architecture:'由零依赖目录索引器（sync-books.mjs）自动提取章节 TOC 与全文权重，结合 FastAPI + LangChain 结构化输出与混合检索实践沉淀。',
          demo:'#/study/books/langchain-agent',source:''},
        {id:'tongcheng-mahjong-cruise',language:'JavaScript',name:'通城麻将十二生肖 & 深海星航小游戏',nameEn:'Tongcheng Mahjong & Whale Starlight Cruise',
          summaryEn:'Playable 112-tile Tongcheng mahjong engine with zodiac bond multipliers plus an offline 60fps HTML5 Canvas deep-sea starlight arcade game inside WhaleOS.',
          architectureEn:'Decoupled rule/scoring state machine synced to 3D InstancedMesh tile walls, paired with a zero-asset Canvas 2D arcade loop and Web Audio procedural SFX.',
          art:'game',tags:['规则系统','小游戏','实时 3D'],stack:['JavaScript','Three.js','HTML5 Canvas'],
          summary:'内置于茶室与电竞房的两款纯离线原创游戏：112 张牌通城麻将（含红中赖子与生肖羁绊）及鲸居游戏系统的《深海星航》街机挑战。',
          architecture:'规则判定状态机与 Three.js InstancedMesh 立体牌墙实时同步；鲸居游戏系统内置零外部依赖 Canvas 60fps 帧循环与 Web Audio 程序化音效。',
          demo:'#/games/pc',source:''}
      ],whispers:{'child-happy':'小房子里还有一张更小的发光沙盘桌子！','teen-melancholy':'先把一个点子踏踏实实做完，再想下一个。'}}]),
      shelf('parts','零件抽屉柜 · 技术档案',[{...entry('sketch','鲸居建屋与踩坑档案','plan',[],false),ui:'workshopNotes',cards:[
        {kind:'资源加载',title:'GLB 的两条入口',source:'离线兼容',summary:'HTTP 读取 GLB，file:// 读取同源目录里的经典脚本。两条入口使用同一份模型数据与解析器。'},
        {kind:'性能',title:'房间有自己的显存账本',source:'房间缓存',summary:'淘汰房间时遍历房间资源，保留标为共享的材质与贴图，独立释放房间私有资产。'},
        {kind:'交互',title:'从门位走到交互点',source:'寻路与家具',summary:'建筑门位、家具占位和交互靠近点使用同一套坐标，并用实际房间构建数据验算路线。'}
      ],whispers:{'child-happy':'我想拉开最下面那个抽屉。','teen-melancholy':'把卡住的地方记下来，下次能接着往前。'}}]),
      shelf('corkboard','软木墙 · 建屋日志',[{...entry('log','从草图到可以走进去的屋子','plan',[],false),ui:'workshopNotes',cards:[
        {kind:'初稿',title:'给每个内容栏目留一间房',source:'平面图',summary:'先画一个客厅和几间小房，再把文章、项目、联系卡分别放到最自然的物件上。'},
        {kind:'阶段记录',title:'先点亮有生活气息的样板间',source:'厨房与卧室',summary:'用窗光、座椅、伸手和阅读等日常动作定下全屋的尺度与节奏。'},
        {kind:'当前',title:'把工作台连到做过的作品',source:'造物间',summary:'让沙盘、零件柜和墙上草图分别成为项目集、技术档案与建屋日志的入口。'}
      ],whispers:{'child-happy':'这张草图上的小门我走过！','teen-melancholy':'旧草图留着，能看见当时怎么想。'}}])
    ]},
    kitchen:{name:'厨房',en:'Kitchen',icon:'cooking-pot',lead:'揭开陶土炖锅学一道家常菜，去吧台抽一份三餐或饮品，再翻翻冰箱上的城市记忆。',shelves:[
      shelf('stove','陶土炖锅 · 家常菜与地方风味',[{
        id:'favorites',title:'陶土炖锅 · 今天做点什么？',art:'food',sample:false,ui:'food',
        body:['青椒炒肉、酸辣白菜、糖醋里脊，还有一碗热腾腾的红糖糍粑。'],
        whispers:{'child-happy':'糖醋里脊要趁热夹，外面咔嚓一声，里面还是软的。','teen-melancholy':'忙了一天，热饭上浇两勺番茄牛腩的汤，刚好够慢慢吃一碗。'},
        dishes:window.HouseMenu?.recipes||[]
      }]),
      shelf('fridge','复古冰箱 · 城市冰箱贴地图',[
        {
          id:'magnets',title:'复古冰箱 · 城市冰箱贴收藏墙',art:'land',sample:true,ui:'fridge',
          body:['拉开冰箱门，门上贴满走过与向往的城市。每一枚冰箱贴背面，都压着一段当天的天气与心情。'],
          whispers:{
            'child-happy':'五颜六色的冰箱贴像小宝藏地图，我们下次还要收集更多！',
            'teen-melancholy':'每次站在冰箱前发呆，看着这些地名就会想起远方的风。',
          },
          magnets:[
            {city:'青岛 · 橘子海晚风',status:'visited',year:'2024 · 夏',color:'#5d8ca8',tag:'海滨',note:'傍晚坐在石阶上吹海风，远处灯塔一闪一闪，买了一枚蓝白小帆船冰箱贴。'},
            {city:'成都 · 慢悠悠茶馆',status:'visited',year:'2024 · 秋',color:'#7ba88b',tag:'美食',note:'巷子里的红油抄手和盖碗茶让人彻底忘了赶时间，带回一只捧茶杯的小熊猫。'},
            {city:'杭州 · 烟雨西湖',status:'visited',year:'2025 · 春',color:'#89b59f',tag:'江南',note:'微雨里沿着苏堤走了一大圈，空气里全是湿润的草木香和龙井茶香。'},
            {city:'京都 · 鸭川夕阳',status:'wishlist',year:'心愿清单',color:'#e67e66',tag:'想去',note:'想在秋天黄昏去鸭川边发呆，看河水把晚霞折成一条发光的带子。'},
            {city:'冰岛 · 极光玻璃屋',status:'wishlist',year:'心愿清单',color:'#6d7fa8',tag:'想去',note:'想亲眼看一次绿色极光在头顶缓缓流动，回来画进鲸居的阳台星空里。'},
            {city:'大理 · 洱海骑行',status:'wishlist',year:'心愿清单',color:'#e8c468',tag:'想去',note:'租一辆小车沿着环海路追云朵，找一家靠水的小咖啡馆坐一下午。'}
          ]
        }
      ]),
      shelf('bar','吧台 · 今天吃什么？',[{
        id:'mealdraw',title:'吧台 · 今天吃什么？',art:'sun',sample:false,ui:'mealdraw',
        body:['早午晚餐、夜宵、甜品和饮品都能抽。选个地区或门店，或者只从自己的菜单里选。'],
        whispers:{'child-happy':'要是抽到红糖糍粑，就挑那块黄豆粉最多的！','teen-melancholy':'看到结果的一瞬间，忽然想吃另一道菜了？那也算挑好了。'},
        pool:window.HouseMenu?.pool||[]
      }])]},
    balcony:{name:'阳台',en:'Balcony',icon:'sprout',lead:'躺进木质摇椅，吹吹晚风，等一颗流星划过。',shelves:[
      shelf('chair','木质摇椅 · 荆州秋色',[{
        id:'breeze',title:'荆州 · 银杏树上的约定',art:'sun',image:photo('jingzhou'),sample:false,
        body:['荆州人民路上，一棵银杏把大半条人行道都拢在树荫里。靠近树干的叶子还青着，伸到阳光里的那几枝已经金黄。抬头望去，一片片小扇子叠在一起，缝隙里漏出细碎的蓝天。','枝头挂着几块小牌子。顺着树干往下看，左边那块棕色的牌子上写着「荆州人民路，等风也等你」。树下的电动车一辆接一辆驶过，等风吹来，枝头的字也跟着轻轻晃了晃。'],
        bodyEn:['A ginkgo shades the pavement on Renmin Road in Jingzhou. The leaves near the trunk are still green, while the branches reaching into the sun have turned gold. Slivers of blue sky show between the overlapping fans.','Little signs hang among the branches. A brown one reads, “Here on Renmin Road, waiting for the wind and for you.” Scooters pass below. A breeze catches the sign and the words gently sway.']
      }]),
      shelf('line','照片绳 · 天空日记',[{
        id:'sky',title:'晾在阳台的三片天空',art:'sun',sample:false,ui:'polaroid',
        body:['阳台上，一根细绳晾着三片天空。从树梢的晚云，到旅途中的车窗，再到白船停靠的码头，天色一张比一张明亮。'],
        photos:[
          instant('clouds','树梢之上的晚云','暮色','树梢上方',
            '天还没黑透。近处的树冠已经连成一片深色，树丛里露出一点暖橙。再往上，云底浸着淡淡的灰紫，几朵高高耸起的云却还晒着太阳。中间那一朵伸长了脖子，像是想越过前面的云，看看太阳落到了哪里。',
            '那朵小云踮起脚，差一点就看见啦。','天边还亮着，树下已经入夜了。'),
          instant('train','把天空装进车窗','途中','靠窗座位',
            '车窗下沿，一条窄路从几座红褐色的屋顶间穿过去，转眼就被树影遮住了。远处的云倒走得慢，沿着天边陪了好长一段路。玻璃上映着车厢里暖黄的灯带，灯带上方，还浮着一弯小小的月牙。',
            '白天的小月亮，也搭上了这趟车。','近处的树一闪而过，远处的云还在原来的位置。'),
          instant('marina','桅杆托着一朵云','晴天','码头',
            '晴天的码头，白船一艘挨着一艘，细细的桅杆从船舱顶上伸出来。隔着一湾水，山脊的颜色由深蓝渐渐淡成了浅青。天那么宽，偏有一朵小白云停在桅杆尖上，像是也跟着船，在码头歇了一会儿。',
            '小船靠了岸，小云也靠了岸。','目光越过热闹的岸边，落在了一片安静的蓝里。')
        ]
      }]),
      shelf('plant','角落绿植 · 阳台小花',[entry('sprout','来客帮忙照看过的小绿植','land',['每次来阳台的客人顺手浇一点水，它就会悄悄多长高一点、花苞也会更亮一些。'],false)])]},
    resume:{name:'履历与会客馆',en:'Resume & Lounge',icon:'sofa',lead:'从做过的项目认识鲸居屋主，也欢迎在会客区坐一会儿。',shelves:[
      shelf('timeline','展墙 · 个人履历',[{...entry('profile','个人履历','note',[],false),ui:'resumeProfile'}]),
      shelf('contact','邮筒 · 联系名片',[{...entry('identity','联系名片','postcard',[],false),ui:'resumeContact',whispers:{
        'child-happy':'信是寄到这个小邮筒吗？','teen-melancholy':'有想交换的故事，写几句就好。'}}]),
      shelf('friends','友链名片墙',[{...entry('links','友链名片墙','postcard',[],false),ui:'resumeFriends',whispers:{
        'child-happy':'跟着这些小门去别人家看看！','teen-melancholy':'能遇见也在认真记录生活的人，很好。'}}])
    ],profile:{
      // 会客馆展墙、履历详情和联系名片共用这份资料。项目按展示优先级排列。
      name:'JingYue520',nameEn:'JingYue520',
      role:'后端开发与 AI 应用',roleEn:'Backend & AI Applications',
      school:'教育经历',schoolEn:'Education',
      degree:'计算机科学与技术 · 本科在读',degreeEn:'Computer Science and Technology · Undergraduate',
      rank:'专业前 20%',rankEn:'Top 20% in major',
      certificate:'英语六级',certificateEn:'CET-6',
      intro:'我用 Cursor、Codex 等 AI 编程工具拆解需求、起草接口和补充测试用例。开发个人博客时，我把文章发布流程拆成小步，逐次审查 AI 生成的代码，重点核对字段校验、管理令牌和请求体大小限制。',
      introEn:'I use AI coding tools such as Cursor and Codex to break down requirements, draft APIs and suggest test cases. For my blog, I reviewed each AI-generated change to the publishing flow and verified field validation, admin token checks and request size limits.',
      projects:[
        {title:'原生个人博客',titleEn:'Personal blog',date:'2026.04 – 06',
          summary:'实现文章创建、搜索、详情和本地存储。为写入接口增加令牌校验和请求体大小限制，防范路径穿越与跨站脚本攻击，并编写了 4 项单元测试。',
          summaryEn:'Built post creation, search, detail pages and local storage. Added token checks, request size limits, safeguards against path traversal and XSS, and four unit tests.'},
        {title:'智慧桌 · AI 健康守护系统',titleEn:'Smart desk for healthy study habits',date:'2026.11 – 至今',dateEn:'Nov 2026 – present',
          summary:'毕业设计进行中。计划用 OpenCV 和 MediaPipe 提取人体关键点，结合光照与距离传感器数据，识别阅读、书写场景中的坐姿异常并发出提醒。',
          summaryEn:'Final-year project in progress. I plan to combine pose landmarks from OpenCV and MediaPipe with light and distance readings to flag poor posture during reading and writing.'}
      ],
      skills:'了解 C、C++、Java、Python 和 TypeScript，掌握 REST API 与 Git 的基础用法。熟悉 MySQL 表结构设计、事务和索引。了解大模型的结构化输出、工具调用和检索增强生成（RAG）。',
      skillsEn:'Foundational knowledge of C, C++, Java, Python, TypeScript, REST APIs and Git. Familiar with MySQL schema design, transactions and indexing. Basic knowledge of structured model outputs, tool calling and retrieval-augmented generation (RAG).',
      contacts:[
        {label:'鲸居书房 · 文档图书馆',labelEn:'Whale House Library',value:'打开站内专业笔记',valueEn:'Open technical notes',href:'#/study/books'},
        {label:'鲸居源码',labelEn:'Source code',value:'https://github.com/JingYue520/Yue',href:'https://github.com/JingYue520/Yue'},
        {label:'公开留言',labelEn:'Public message',value:'https://github.com/JingYue520/Yue/issues/new',href:'https://github.com/JingYue520/Yue/issues/new'}
      ],
      friends:[
        {name:'网页标准开发者文档',nameEn:'MDN Web Docs',categoryEn:'Web Standards',noteEn:'Authoritative browser APIs, CSS, and JavaScript reference.',category:'网页标准文档',note:'最权威的浏览器标准、Web Audio 与现代 JavaScript 参考手册。',url:'https://developer.mozilla.org/zh-CN/'},
        {name:'三维引擎官方文档',nameEn:'Three.js Documentation',categoryEn:'3D Graphics',noteEn:'PBR materials, PMREM lighting, and WebGL scene graph docs.',category:'三维图形引擎',note:'实时 3D 场景图、PBR 材质、光照与 GLB 模型加载核心参考。',url:'https://threejs.org/'},
        {name:'异步后端框架文档',nameEn:'FastAPI & Pydantic',categoryEn:'Python Backend',noteEn:'Modern high-performance async Python API engineering.',category:'后端工程生态',note:'现代高性能异步 Python Web 框架与类型安全数据校验实践。',url:'https://fastapi.tiangolo.com/'},
        {name:'交换友链 · 预留席位',nameEn:'Friend Link Slot',categoryEn:'Open Invitation',noteEn:'Leave a note in the living-room guestbook to exchange links!',category:'欢迎做客互链',note:'欢迎在客厅茶几留言簿留下你的博客名字与地址，一起做邻居！',url:'#/living/sofa/welcome'}
      ]
    }},
    memory:{name:'时光与灵感馆',en:'Time & Lab',icon:'book-open',lead:'暮光暗房里收着三色温时间胶囊、旋转的黑胶留声机，还有随手把玩的光影流场实验台。',leadEn:'The darkroom holds three time capsules, a gramophone and an interactive flow-field lab.',shelves:[
      shelf('projector','35 毫米放映机 · 创作编年史',[{
        ...entry('chronicle','鲸居创作编年史胶片放映厅','plan',[],false),ui:'filmChronicle',
        frames:[
          {title:['从气象图鉴开始','The weather atlas'],art:'balcony',href:'#/games/pc',
            caption:['《公路气象图鉴》把天气放进可操作的地图。鲸居沿用了同一种浏览方法：先看到空间线索，再由自己决定去哪里。','Highway Weather Atlas makes weather explorable on a map. Whale House carries that idea indoors: look around, then choose where to go.']},
          {title:['房间成为目录','Rooms as navigation'],art:'atrium',href:'#/studio/bench/house',
            caption:['用门与楼层组织访问路径，把物件坐标、行走目标和可分享的内容地址接在一起。沙盘让访客看清结构，也能绕过漫游直达。','Doors and floors organize the visit. Objects connect world coordinates and walking targets to shareable routes. The dollhouse gives visitors a shortcut through that layout.']},
          {title:['书架不依赖服务器','The bookshelf works offline'],art:'shell',href:'#/study/books/frontend-threejs/02-software-architecture',
            caption:['在维护时从磁盘生成图书索引，浏览时通过经典脚本加载。角色资源则按协议读取数据，统一交给模型解析器。','The book index is generated from disk during maintenance and loaded as a classic script. Character data takes a protocol-specific loading path into the same parser.']}
        ],
        voices:{'child-happy':['原来最早是一张可以玩的地图！','It started with a map you could play with!'],
          'teen-melancholy':['拍下来，才发觉每次试验都留下了一点东西。','Put the frames together and every experiment leaves something behind.'],
          }
      }]),
      shelf('capsules','时间胶囊台 · 跨时空对话信件',[{
        ...entry('letters','写给过去与未来的自己 · 跨时空信匣','note',[],false),
        ui:'timeCapsules',
        capsules:[
          {stage:'child-happy',badge:'琥珀暖阳 · 幼年胶囊',badgeEn:'Amber Capsule · Childhood',color:'#f59e0b',
            title:'给总爱蹲在地上看蚂蚁和小鱼的小不点',titleEn:'To the little kid watching clouds and paper boats',
            letter:'那时候快乐真的好简单：口袋里有一颗水果糖、下雨天能踩水坑、画纸上涂满歪歪扭扭的大蓝鲸就能开心一整天。别担心长大，你最珍贵的好奇心，后来帮我们造出了整栋会发光的房子。',
            letterEn:'Back then joy was effortless: a fruit candy in your pocket, puddles after rain, and blue whales crayoned across paper. Never worry about growing up — your curiosity built this entire glowing house.',
            reply:'「真的吗！未来的我们已经拥有一栋能看大蓝鲸和星星的房子了吗？太酷啦！」'},
          {stage:'teen-melancholy',badge:'雾靛星夜 · 少年胶囊',badgeEn:'Indigo Capsule · Youth',color:'#6366f1',
            title:'给曾在深夜台灯下安静怀疑自己的少年',titleEn:'To the quiet teen up late beneath a desk lamp',
            letter:'我知道有好些个晚上，你觉得路很长、风很冷，不知道写下的那些笔记和熬过的夜会不会有回响。谢谢你当时没有把灯关掉——那些安静独处的时刻，后来都沉淀成了我们最稳的内核。',
            letterEn:'There were nights when the road felt endless and quiet. Thank you for keeping the desk lamp lit — every solitary evening became the steady core we stand on today.',
            reply:'「原来那些说不出口的心事，真的有人在未来稳稳接住了。那我再往前走一步试试。」'},
          {stage:'future',badge:'月白晨光 · 寄往未来',badgeEn:'Pearl Capsule · Into the future',color:'#d6b88d',
            title:'给正在认真生活、持续建造的现在与未来',titleEn:'To the builder living calmly in the present',
            letter:'不必急着赶完所有的路。认真炖一锅番茄牛腩、读透一本硬核专业书、写好每一个不留遗憾的模块，闲下来就去露台看流星。技术让我们走得更远，而热爱日常让我们无论走到哪都有家可回。',
            letterEn:'No need to rush every mile. Simmer a pot of warm stew, master one tough book at a time, craft clean modules, and watch shooting stars from the balcony.',
            reply:'「收到。愿无论过多少年推开这扇门，心里依然清澈松弛。」'}
        ],
        whispers:{
          'child-happy':'三个玻璃罩子里的宝石都在发光，像装着三个秘密星球！',
          'teen-melancholy':'读完中间那封雾蓝色的信，心里像被温水轻轻泡过一样。',
        }
      }]),
      shelf('gramophone','黑胶留声机 · 胶片旋律馆',[{
        ...entry('records','黄铜喇叭留声机 · 私藏歌单与黑胶','sun',[],false),
        ui:'gramophone',
        tracks:[
          {id:'jazz',title:'第一面 · 雨夜胶片慢爵士',titleEn:'Side A · Rainy Darkroom Slow Jazz',bpm:'每分钟 88 拍 · 琥珀暗房',bpmEn:'88 BPM · Amber darkroom',
            story:'适合在窗外下着微雨的夜晚播放，看晾片绳上的相纸轻轻晃动，把思绪调回柔和的慢快门。',
            storyEn:'Best played while light rain streaks the windowpane and darkroom prints sway gently overhead.'},
          {id:'sunset',title:'第二面 · 橘子海日落弦音',titleEn:'Side B · Tangerine Sea Sunset Chords',bpm:'每分钟 96 拍 · 晚风暖调',bpmEn:'96 BPM · Warm evening breeze',
            story:'记下某次傍晚海边看到的橙粉色晚霞，温暖的分解和弦像海浪一层层漫过脚背。',
            storyEn:'Warm arpeggios inspired by an orange-pink coastal sunset washing gently over the shore.'},
          {id:'whale',title:'第三面 · 深海蓝鲸摇篮曲',titleEn:'Side C · Deep-Sea Blue Whale Lullaby',bpm:'每分钟 72 拍 · 静谧空灵',bpmEn:'72 BPM · Quiet and airy',
            story:'空灵舒缓的低频泛音与清透钟琴交织，适合读完长文后闭上眼睛放空三分钟。',
            storyEn:'Serene low overtones and crystalline chimes for unwinding after a deep reading session.'}
        ],
        whispers:{
          'child-happy':'大喇叭转起来就会飘出好听的音符耶！',
          'teen-melancholy':'唱针落下去那一秒的沙沙声，比任何耳机都更有安全感。',
        }
      }]),
      shelf('lab','暗房实验台 · 光影流场创意沙盒',[{
        ...entry('experiments','前端与图形创意小实验 · 深海流场沙盒','plan',[],false),
        ui:'creativeLab',
        whispers:{
          'child-happy':'鼠标滑过去的时候，发光的小粒子全都跟着我的手指跳舞啦！',
          'teen-melancholy':'看着几行数学向量变成流动的星河，这就是写代码最迷人的瞬间吧。',
        }
      }])
    ]},
    aquarium:{name:'星空水族馆',en:'Starlit Aquarium',icon:'sprout',lead:'深海弧形水幕里游弋着发光的蓝鲸母子，水波焦散落在黑曜石地面与许愿漂流瓶池上。',leadEn:'A blue whale and calf swim behind the curved tank, casting ripples of light across the obsidian floor and the pool of wish bottles.',shelves:[
      ...[['tank','深海蓝鲸水幕 · 知识星图','whales'],['jellyColumn','海月水母柱 · 知识星图','knowledge']].map(([key,label,slug])=>shelf(key,label,[{
        ...entry(slug,'深海知识星图与鲸居命名志','whale',[
          '研究人员曾在北太平洋追踪到以约 52 赫兹为特征的鲸类声学信号。它来自哪种鲸、那条鲸是否独居，至今没有从录音中得到确证。',
          '「鲸居」借的是这个故事里的频率。无论是在书房跟着一篇笔记往深处读，还是在造物间把想法做成小项目，都可以按自己的节奏停留。'
        ],false),ui:'constellation',bodyEn:[
          'Researchers tracked a distinctive whale call near 52 Hz in the North Pacific. The recordings alone do not establish the whale’s species or whether it lived alone.',
          'Whale House borrows the idea of a frequency of your own. Follow a note into the library or make something in the studio at your own pace.'
        ]
      }])),
      shelf('bottlesPool','荧光漂流瓶池 · 人生心愿清单',[{
        ...entry('wishes','人生心愿清单 & 投入你的许愿漂流瓶','land',[],false),
        ui:'driftWishes',
        bucketList:[
          {title:'亲手搭建一座可自由探索、纯离线也能永久保存的 3D 个人博客小屋',titleEn:'Build a walkable, offline-capable 3D personal blog house from scratch',done:true,tag:'创造 · 已达成'},
          {title:'系统精读完 10 本计算机与分布式/AI 工程经典著作并沉淀完整开源笔记库',titleEn:'Finish deep-dive notes on 10 classic CS & AI engineering books',done:false,tag:'求知 · 进行中'},
          {title:'去一次冬季的冰岛或北欧，在极光下面喝一杯自己冲的热咖啡',titleEn:'Watch the northern lights in Iceland with a mug of hot pour-over coffee',done:false,tag:'远方 · 心愿'},
          {title:'出海亲眼看一次野生蓝鲸或座头鲸跃出海面换气',titleEn:'Witness a wild whale breaching in the open ocean',done:false,tag:'深海 · 心愿'},
          {title:'做出一款真正帮到上千名开发者提高效率的开源 AI Agent 工具',titleEn:'Ship an open-source AI Agent tool loved by thousands of developers',done:false,tag:'开源 · 目标'}
        ],
        whispers:{
          'child-happy':'我要把“每天都能吃到好吃的、见到大蓝鲸”写进漂流瓶里！',
          'teen-melancholy':'把暂时还没实现的愿望封进发光的玻璃瓶，总有一天会漂到对岸。',
        }
      }]),
      shelf('telescope','观鲸望远镜 · 五鲸贴纸星盘',[{
        ...entry('stickers','全屋 5 枚隐藏小鲸鱼贴纸收集图鉴','whale',[],false),
        ui:'stickerAlbum',
        whispers:{
          'child-happy':'快看看我们还差哪一只小鲸鱼没找到，集齐五只会有金色极光哦！',
          'teen-melancholy':'每一枚贴纸都对应着这栋屋子里最温暖的一个角落。',
        }
      }])
    ]},
    bath:{name:'主卫',en:'Ensuite Bath',icon:'bath',lead:'木百叶下是一池暖意，圆镜把一圈柔光留在鼠尾草绿的砖面上。',shelves:[
      shelf('bottles','木搁架 · 洗浴香氛',[
        {...entry('citrus','白茶与橘皮','tea',['像刚剥开的一瓣橘子，清冽里有一点白茶的回甘。']),ui:'bathNote',family:'清透柑橘',kind:'沐浴露'},
        {...entry('cedar','雪松与青草','tea',['沾过细雨的木头留下一点凉意，适合睡前洗去一日的疲倦。']),ui:'bathNote',family:'湿润木质',kind:'洗发露'}
      ]),
      shelf('bathMirror','背光圆镜 · 镜面起雾心情签',[{
        ...entry('mist-note','热气蒙上圆镜时留下的三句心情签','note',[],false),
        ui:'mirrorMood',
        moods:[
          {stage:'child-happy',label:'幼年 · 雾气涂鸦',quote:'用手指在雾蒙蒙的镜子上画了一只圆滚滚的大肥鱼，还加上了大大的笑脸！'},
          {stage:'teen-melancholy',label:'青少年 · 睡前独白',quote:'洗个热水澡把水雾擦开，镜子里的人好像也没有白天想的那么糟糕。明天重新开始吧。'},
          {stage:'reminder',label:'温柔提醒',quote:'把一天的疲惫留在温热的水汽里，睡个好觉，比什么都重要。'}
        ],
        whispers:{
          'child-happy':'嘿嘿，镜子上有我刚刚画的小鲸鱼涂鸦！',
          'teen-melancholy':'温热的灯光照在鼠尾草绿瓷砖上，让人一下子松快下来。',
        }
      }])]},
    mahjong:{name:'麻将房',en:'Mahjong room',icon:'sofa',lead:'胡桃木格栅与竹编暖灯下摆着通城麻将桌、功夫乌龙茶席与零重力按摩椅。',shelves:[
      shelf('honors','雀神荣誉架 · 通城麻将与茶席记',[
        entry('house-rules','一桌好牌、一壶乌龙与十二生肖牌友','tea',[
          '麻将房保留了整栋房子里最醇厚的新中式胡桃木与暖竹肌理——入座牌桌即可开局体验地道的 112 张通城麻将（红中赖子、打红中加倍率、二五八将与十二生肖牌友羁绊）。',
          '打牌累了可以在东侧干泡茶台亲手温杯斟一壶乌龙，或者躺进西侧的胡桃木零重力按摩椅歇一会儿。首次胡牌还会永久点亮墙上的「雀神」金章！'
        ],false)
      ])
    ]},
    hallBath:{name:'公卫',en:'Guest Bath',icon:'bath',lead:'浮在冷雾灰微水泥上的洗手台旁，鹅卵石镜映着琥珀色香氛壁龛。',leadEn:'A pebble-shaped mirror overlooks the floating basin and the amber-lit fragrance niche.',shelves:[
      shelf('bottles','香氛壁龛 · 气味与心流',[{
        ...entry('rain-moss','气味与心流 · 编码与阅读日常好物志','tea',[],false),ui:'scentGuide',
        notes:[
          {title:['海盐与鼠尾草藤条扩香','Sea salt and sage reed diffuser'],profile:['海盐 / 佛手柑 / 鼠尾草','Sea salt / bergamot / sage'],tint:'#63857c',track:'sunset',category:'langchain-agent',
            context:['晨间写作时的清淡草本气息。','A light herbal scent for morning writing.'],
            habit:['动笔前先写下这一段想回答的一个问题，再关掉消息提示。','Write down one question for the session, then mute notifications.']},
          {title:['雪松粗陶扩香石','Cedar on porous ceramic'],profile:['干雪松 / 温暖木屑','Dry cedar / warm wood shavings'],tint:'#ad7351',track:'jazz',category:'cs-books',
            context:['适合翻纸质书的短暂休息。','For a short break with a paper book.'],
            habit:['读完一个小节合上书，在纸上凭记忆画一张概念图。','After a section, close the book and sketch the concept from memory.']},
          {title:['无香海盐洗手露','Unscented sea salt hand wash'],profile:['无香 / 温水','Fragrance-free / warm water'],tint:'#647d92',track:'whale',category:'frontend-threejs',
            context:['连续调试后离开屏幕洗手，给下一轮留一点空白。','Step away from the screen to wash your hands between debugging sessions.'],
            habit:['离开前留下一条可直接重跑的复现命令。回来先从这一条开始。','Leave a command that reproduces the bug. Start there when you return.']}
        ],
        voices:{'child-happy':['像把海边的一阵风装进小瓶里。','It smells like a little bottle of sea breeze.'],
          'teen-melancholy':['读慢一点，纸页才会记得我停在哪儿。','Read slowly enough to remember where you paused.'],
          }
      }]),
      shelf('hallShower','雾化淋浴房 · 淋浴间顿悟时刻',[{
        ...entry('shower-thoughts','淋浴间顿悟时刻','note',[],false),titleEn:'Shower thoughts & debugging notes',ui:'showerThoughts',
        notes:[
          ['重试意味着这段逻辑可能再走一遍。先找出唯一能确认写入已经发生的地方。','Retries may replay the whole path. Identify where you can verify that the write already happened.'],
          ['环状依赖常常藏着两个模块都想决定的状态。先给状态定下唯一的写入者。','A dependency cycle often hides state that two modules both want to own. Give it one writer.'],
          ['队列最快的优化有时是停止接单。记下排队时间和执行时间，再决定限流放在哪。','Sometimes the fastest queue optimization is refusing new work. Measure queue time and execution time separately before placing a limit.'],
          ['给搜索结果记一句为什么命中。调召回时，能马上分出索引缺词和排序失误。','Keep a one-line reason for each search hit so you can distinguish missing index terms from ranking errors.'],
          ['镜面看着模糊的时候，用投影在屏幕上的像素算预算。纹理尺寸只是其中一项。','When a reflection looks blurry, budget for the pixels it actually occupies on screen. Texture size is only one part of that budget.'],
          ['暂时想不出怎么修，就写一份能重现问题的例子。洗完澡还记得它怎么跑。','If the fix is elusive, write a reproducer you can still run after stepping away.']
        ],
        voices:{'child-happy':['花洒一开，点子也跟着冒泡！','The ideas bubble up with the shower!'],
          'teen-melancholy':['离开屏幕一会儿，问题终于有了轮廓。','A few minutes away from the screen gives the problem a shape.'],
          }
      }]),
      shelf('hallMirror','鹅卵石背光镜 · 镜前签',[{
        ...entry('guest-mirror','镜前松弛感微语录','note',[],false),ui:'hallMirrorNotes',
        notes:[
          ['把问题缩到能复现，再决定该改哪一行。','Shrink the problem to a reproducible case before deciding what to change.'],
          ['停一会儿，等呼吸追上脑子。','Pause long enough for your breathing to catch up with your thoughts.'],
          ['一段清楚的错误消息，可以替下一个人省去半小时。','A clear error message can save the next person half an hour.'],
          ['想不出来的时候，先把已经知道的写下来。','When you get stuck, write down what you already know.'],
           ['给明天留一句从哪里接着做。','Leave tomorrow a note on where to begin.'],
           ['先让一个小例子跑通，再把视野拉远。','Get one small example working before you zoom out.']
        ]
      }])
    ]},
    gallery:{name:'二楼空中艺廊',en:'Upper gallery',icon:'sofa',lead:'沿西墙看北斋的海浪、莫奈的日出和梵高的星空。走到展墙尽头，翻开鲸居立体书。',leadEn:'Follow the west wall from Hokusai’s wave to Monet’s sunrise and Van Gogh’s night sky. A Whale House pop-up book awaits at the end.',shelves:[
      shelf('galleryArt','名画展 · 浪、日出与星夜',[{
        ...entry('light-studies','从海浪到星空 · 三幅名画','plan',[],false),titleEn:'From Sea to Sky · Three Masterpieces',ui:'galleryExhibit'
      }]),
      shelf('gallerySculpture','鲸居立体书 · 海上的家',[
        {...entry('negative-space','海上的家 · 鲸居立体书','plan',[
          '夜里偶尔抬头，看见对面楼里还有一扇窗亮着，心里就会觉得很亲切。原来，还有人和我一样没睡呀。',
          '所以，我也给书里的小屋留了一盏灯。也许过了好多年，你才在某个晚上翻到这一页。那就隔着这片海，和我做一会儿邻居吧。'
        ],false),ui:'tideBook',
          greeting:['给翻到这一页的你','To you, on the other side of this page'],
          bodyEn:[
            'Sometimes, late at night, I look up and see a light in a window across the street. It always makes me smile. Oh, someone else is still awake, too.',
            'So I left a light on in the little house in this book. It might be years before you turn to this page one evening. For a little while, we can be neighbours across the water.'
          ],
          signature:['—— 鲸居的屋主','— Your host at Whale House']}
      ])
    ]}
  };
  return {rooms,main:['living','study','studio','resume','bedroom','games'],
    annex:['kitchen','balcony','mahjong','bath','hallBath','memory','aquarium'],
    aliases:Object.freeze({guestWest:'resume',guestEast:'memory',guestEnd:'aquarium'})};
})();
