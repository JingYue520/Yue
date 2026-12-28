window.HouseI18n = (() => {
  const state = window.HouseState;
  const isEnglish = () => state.get('language') === 'en';
  const pick = (zh, en) => isEnglish() ? (en || zh) : zh;
  const room = id => pick(HOUSE.rooms[id]?.name || id, HOUSE.rooms[id]?.en);
  const objects = {
    drawers:'TV cabinet drawers', 'drawer-0':'Growth album', 'drawer-1':'Landscape postcards', 'drawer-2':'Keepsake box',
    sofa:'Sofa & guestbook', television:'TV updates', wine:'Drinks cabinet', wall:'Coastal print', portraitWall:'Whale portrait',
    dining:'Dining table notes', lightSwitch:'Room lights', bottles:'Bath fragrances', bed:'Cloud bed', bedLamp:'Bedside lamp',
    window:'Window seat', curtain:'Curtains', phone:'Bedside phone', wardrobe:'Wardrobe', mirror:'Full-length mirror', portrait:'Move-in portrait',
    books:'Books by genre', desk:'Library & Notes', studySeat:'Reading chair', studyLamp:'Banker’s lamp', globe:'Globe',
    ladder:'Library ladder', pc:'Launch WhaleOS', trophyCase:'Games & achievements', snackFridge:'Snack fridge',
    bench:'Project portfolio', parts:'Technical archives', corkboard:'Workshop journal', studioSeat:'Workshop chair',
    stove:'Food collection', fridge:'Fridge magnet map', bar:'Menu bar',
    chair:'Rocking chair · Autumn in Jingzhou', line:'Sky photo diary', plant:'Water the plant',
    timeline:'Résumé timeline', contact:'Contact card', friends:'Friends & links', resumeSeat:'Lounge chair',
    projector:'35 mm film projector', capsules:'Time capsules', gramophone:'Vinyl gramophone', lab:'Graphics experiments', memorySeat:'Velvet lounge chair',
    tank:'Blue whale panorama', jellyColumn:'Moon jelly column', bottlesPool:'Wish drift-bottle pool', telescope:'Telescope & 5-whale stars', aquariumSeat:'Whale-watching bench',
    bathMirror:'Misty mirror notes', bathCandle:'Scented candle', hallShower:'Privacy-glass rainfall shower', hallMirror:'Backlit pebble mirror', honors:'Mahjong honors & tea',
    galleryArt:'From Sea to Sky', gallerySculpture:'Whale House pop-up book', gallerySeat:'Atrium viewing bench',
    'sticker-living':'Whale Sticker · First-Met', 'sticker-balcony':'Whale Sticker · Starlit',
    'sticker-kitchen':'Whale Sticker · Hearth', 'sticker-study':'Whale Sticker · Scholar', 'sticker-aquarium':'Whale Sticker · Abyssal',
    mahjongSeat:'Mahjong table', mahjongTea:'Tea table', mahjongMassage:'Massage chair'
  };
  const chinese = {
    lightSwitch:'室内灯光', bottles:'洗浴香氛', bedLamp:'床头灯', 'drawer-0':'成长拍立得', 'drawer-1':'风景明信片',
    'drawer-2':'旧物宝藏匣', studySeat:'阅读椅', studyLamp:'银行家台灯', globe:'地球仪', ladder:'滑轨书梯',
    studioSeat:'工坊椅', resumeSeat:'会客单椅', memorySeat:'暮光丝绒单椅', aquariumSeat:'深海观景椅',
    bathCandle:'香薰蜡烛', bathMirror:'起雾圆镜心情签', hallShower:'雾化淋浴房', hallMirror:'鹅卵石背光镜', gallerySeat:'中庭观景长凳',
    'sticker-living':'小鲸鱼贴纸 · 初遇', 'sticker-balcony':'小鲸鱼贴纸 · 星夜',
    'sticker-kitchen':'小鲸鱼贴纸 · 烟火', 'sticker-study':'小鲸鱼贴纸 · 求知', 'sticker-aquarium':'小鲸鱼贴纸 · 深海',
    mahjongSeat:'麻将牌桌', mahjongTea:'功夫茶台', mahjongMassage:'按摩椅'
  };
  const titles = {
    childhood:'Instant photo album', landscape:'Landscape postcards', tickets:'Keepsake box', welcome:'Visitors’ guestbook',
    broadcast:'Whale House updates', drinks:'What to drink today?', print:'A coastal print', 'mascot-wall':'Whale House portrait',
    'meal-note':'A shared pot of stew in Shenzhen', rest:'Cloud bed', quiet:'Ten minutes by the window', drapes:'Double-layer curtains',
    timeline:'Late-night updates', lookbook:'Wardrobe lookbook', reflection:'In the mirror', 'first-day':'Move-in day',
    reading:'Where the bookmark rests', collection:'Gaming collection', supply:'Late-night snacks',
    house:'Project portfolio', sketch:'Whale House engineering notes', log:'From sketch to a house you can walk through',
    favorites:'Everyday recipes', magnets:'City magnet collection', mealdraw:'What should we eat?',
    breeze:'Under the ginkgo tree in Jingzhou', sky:'Three skies on the balcony', sprout:'A plant cared for by visitors',
    profile:'Résumé', identity:'Contact card', links:'Friends & links',
    chronicle:'Whale House on film', letters:'Letters across three life stages', records:'Brass-horn vinyl records', experiments:'Flow field & material lab',
    whales:'Deep sea knowledge constellation', knowledge:'Deep sea knowledge constellation', wishes:'Bucket list & wish drift bottles', stickers:'5 Hidden Whale Stickers album',
    'mist-note':'Notes written on a misty mirror', 'house-rules':'Tongcheng mahjong & oolong tea',
    'rain-moss':'Scent and focus', 'guest-mirror':'A quiet note from the mirror',
    'light-studies':'From Sea to Sky · Three Masterpieces', 'negative-space':'A Home at Sea · Whale House Pop-Up Book'
  };
  function showerLabel(key,active){
    if(key==='hallGlassDoor')return active?pick('关上玻璃门','Close glass door'):pick('打开玻璃门','Open glass door');
    return active?pick('关闭雾化','Turn mist off'):pick('开启雾化','Turn mist on');
  }
  function label(id, key, fallback) {
    if(id==='hallBath'&&key==='hallGlassDoor')return showerLabel(key,false);
    if(id==='gallery'&&key.startsWith('galleryArt-')){
      const work=window.HouseGallery?.exhibits.find(item=>'galleryArt-'+item.id===key);
      if(work)return pick(...work.title);
    }
    const local = HOUSE.rooms[id]?.shelves.find(s => s.id === key)?.label || chinese[key] || fallback || key;
    if (key.startsWith('door-')) return pick('前往' + room(key.slice(5)), 'Go to ' + room(key.slice(5)));
    if (id==='hallBath'&&key==='bottles')return pick('香氛壁龛','Fragrance niche');
    if (id==='study'&&key.startsWith('book-')) {
      const category=window.HouseBooks?.categories.find(category=>category.id===key.slice(5));
      if(category)return pick(category.name,category.nameEn);
    }
    return pick(local, objects[key]);
  }
  const title = item => pick(item.title, item.titleEn || titles[item.id]);
  function bindTexture(texture,paint){
    const redraw=()=>{paint(isEnglish());texture.needsUpdate=true;};
    const unsubscribe=state.on('language',redraw);
    texture.addEventListener('dispose',unsubscribe);
    redraw();
    return texture;
  }
  const staticText = {
    directory:['全屋目录','Directory'], markers:['房门','Doors'], 'chat-toggle':['💬 对话','💬 Chat'],
    'floor-btn':['🪜 去二楼','🪜 Go upstairs'], 'near-prompt':null,
    'lounge-note':['📖 荆州秋色','📖 Autumn in Jingzhou'], 'lounge-stand':['🚶 起身','🚶 Stand up'],
    'bed-night':['🌙 仅亮床头灯','🌙 Bedside lamp only'], 'bed-noise':['🎵 助眠白噪音','🎵 Sleep sounds'],
    'bed-phone':['📱 看床头手机','📱 Check phone'], 'bed-stand':['🛏️ 下床','🛏️ Get out of bed'],
    'window-note':['📖 窗边十分钟','📖 Window journal'], 'window-stand':['🚶 离开飘窗','🚶 Leave window seat'],
    'games-open':['打开游戏系统','Open WhaleOS'], 'games-stand':['起身','Stand up'],
    'mahjong-play':['打开牌桌','Open table'], 'mahjong-stand':['离开牌桌','Leave table'],
    'massage-stand':['结束按摩 · 起身','End massage'], 'study-desk-open':['打开鲸屿书馆','Open library'],
    'mj-title':['通城麻将','Tongcheng Mahjong'],'mj-bond-rules-title':['本桌生肖规则','Zodiac rules for this table'],
    'mj-start':['开局发牌','Deal tiles'],'mj-shuffle':['换一桌牌友','New opponents'],
    'blog-stand':['起身','Stand up'], 'sofa-tv':['📺 打开电视换台','📺 Turn on TV'],
    'sofa-guest':['📝 来客留言簿','📝 Guestbook'], 'sofa-album':['🗄️ 成长相册','🗄️ Growth album'],
    'sofa-stand':['🚶 起身','🚶 Stand up'],
    'guide-intro-text':['拖动镜头探索，或打开全屋沙盘直接选房。点物件旁的 ⚡ 可直接阅读。',
      'Drag to look around, or choose a room on the house map. Tap ⚡ by an object to read it now.'],
    'mj-rules-summary':['本桌规则与铜钱','Table rules and coins'],
    'mj-rules-tiles':["共 112 张，万、筒、条各 36 张，红中 4 张。红中是唯一赖子，可以替任意数牌胡牌，不能吃、碰或杠。打出的红中也能被其他牌友当赖子胡。普通胡要二五八将，七小对可门清胡。","The 112 tiles comprise 36 each of characters, dots and bamboo, plus four red dragons. Red dragons are the only jokers: they can complete a winning hand but cannot be used in a chow, pung or kong. Other players may claim a discarded red dragon as a joker to win. An ordinary win needs a pair of twos, fives or eights; seven pairs may win with a closed hand."],
    'mj-rules-scoring':["每种可同时成立的大胡加 2 番，屁胡 1 番。硬胡加 1 番。每打出一张红中，自己的本局胡牌倍率加 1，从 ×1 起累加。","Compatible special hands score two fan each, an ordinary win scores one, and a natural win adds one. Each red dragon you discard adds 1 to your own win multiplier for that round, starting at ×1."],
    'mj-rules-coins':["大肥鱼起始 1,000 铜钱。生肖牌友首次上桌按各自身家随机起资，余额会延续。每席付款为 10 × 2 的番数次方 × 羁绊倍率 × 红中倍率。点炮由出牌者付，自摸由其余三家付。铜钱见底的牌友下局补给 1,000。","Whale starts with 1,000 coins. Each animal first receives a random bankroll based on its background and keeps its balance across rounds. Payment per seat is 10 × 2 to the power of fan × bond multiplier × red-dragon multiplier. The discarder pays on a discard win and the other three pay on a self-draw. Empty balances receive 1,000 next round."],
    fallback:['当前设备使用阅读视图，可从下方物件和全屋目录阅读。','Reading view is active. Open an item below or browse the directory.']
  };
  const staticAttributes = {
    'mj-close':['收起牌桌','Close the table'],'mj-bonds':['本桌羁绊','Zodiac bonds'],
    light:['场景光照','Daylight'],weather:['全屋天气','House weather'],form:['角色阶段','Character'],
    'games-mood':['电竞房氛围灯','Gaming room mood'],close:['关闭','Close'],
    scene:['鲸居 3D 场景','Whale House 3D scene'], 'dollhouse-controls':['沙盘楼层','House map floors']
  };
  const sky = {
    auto:['🌤️ 自动天气','🌤️ Auto weather'],day:['☀️ 晴昼','☀️ Clear day'],sunset:['🌅 黄昏','🌅 Sunset'],
    starry:['🌌 银河星空','🌌 Starry night'],rain:['🌧️ 微雨','🌧️ Light rain']
  };
  const selections = {
    light:{live:['北京实时','Beijing time'],day:['白天预览','Preview day'],night:['夜间预览','Preview night']},
    weather:sky,
    form:{'child-happy':['幼年 · 开心','Child · Happy'],'teen-melancholy':['青少年 · 抑郁','Teen · Melancholy']},
    'games-mood':{ice:['冰海蓝','Glacier blue'],violet:['赛博紫','Cyber violet'],warm:['暖白','Warm white']}
  };
  const byId = id => document.getElementById(id);

  function translateUI() {
    document.documentElement.lang = isEnglish() ? 'en' : 'zh-CN';
    for (const [id, words] of Object.entries(staticText)) {
      const node = byId(id);
      if (!node || !words) continue;
      if (id === 'directory') node.querySelector('span').textContent = pick(...words);
      else if (id === 'markers') node.lastChild.textContent = pick(...words);
      else node.textContent = pick(...words);
    }
    for (const [id, words] of Object.entries(staticAttributes)) byId(id)?.setAttribute('aria-label',pick(...words));
    for (const [id, options] of Object.entries(selections)) {
      for (const option of byId(id)?.options || []) if (options[option.value]) option.textContent = pick(...options[option.value]);
    }
    document.querySelectorAll('[data-sky]').forEach(b => {b.textContent=pick(...sky[b.dataset.sky]);});
    document.querySelectorAll('[data-doll-floor]').forEach(b => {
      const words = {all:['全部展开','Both floors'],1:['一楼','Ground floor'],2:['二楼','Upper floor']};
      b.textContent = pick(...words[b.dataset.dollFloor]);
    });
    for (const id of ['language','sheet-language']) {
      const button = byId(id);
      if (!button) continue;
      button.textContent = isEnglish() ? 'EN / 中' : '中 / EN';
      button.setAttribute('aria-label',pick('切换到英文','Switch to Chinese'));
      button.title = button.getAttribute('aria-label');
    }
    for (const [query, zh, en] of [
      ['.rail-head:not(.extra)','房间','Rooms'],['.rail-head.extra','生活角落','Living spaces'],
      ['.inventory h2','屋内物件','In this room'],['.brand-title','鲸居','Whale House'],['.brand small','微缩小屋','WHALE HOUSE']
    ]) {
      const node = document.querySelector(query);
      if (node) node.textContent = pick(zh,en);
    }
    const brand=document.querySelector('.brand');
    brand?.setAttribute('aria-label',pick('鲸居客厅','Whale House living room'));
    for (const [id, zh, en] of [
      ['rooms','主要房间','Main rooms'],['annex','附属空间','Other rooms'],
      ['guide-intro-close','关闭导览提示','Dismiss tour tip'],
      ['view','切换视角','Change camera angle'],['markers','显示或收起房门标记','Show or hide door labels'],
      ['chat-toggle','与大肥鱼对话（也可直接点击角色）','Chat with Whale (or click the character)'],
      ['sound','切换声音','Toggle sound'],['floor-btn','一键上下楼','Go to the other floor']
    ]) {
      byId(id)?.setAttribute('aria-label',pick(zh,en));
      byId(id)?.setAttribute('title',pick(zh,en));
    }
  }
  const toggle = () => state.set('language',isEnglish() ? 'zh' : 'en');
  return {pick, room, label, showerLabel, title, isEnglish, translateUI, toggle, bindTexture};
})();
