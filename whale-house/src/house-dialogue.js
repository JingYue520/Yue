window.HouseDialogue = (() => {
  const tr=HouseI18n.pick;
  const words=value=>String(value||'').normalize('NFKC').toLowerCase().trim();
  const fold=value=>words(value).replace(/[\p{P}\p{S}\s]/gu,'');
  const rooms=()=>HOUSE.rooms;
  const roomTitle=id=>HouseI18n.room(id);
  const roomLink=id=>({room:id,href:'#/'+id,label:roomTitle(id)});
  const link=(label,href)=>({label,href});
  const tourOrder=['living','kitchen','balcony','study','studio','gallery','bedroom','bath','games','resume','hallBath','mahjong','memory','aquarium'];
  const features={
    living:['sofa','drawers','television'],kitchen:['stove','bar','fridge'],balcony:['chair','line','plant'],
    study:['desk','books'],studio:['bench','parts','corkboard'],gallery:['galleryArt','gallerySculpture'],
    bedroom:['window','phone','wardrobe'],bath:['bottles','bathMirror'],games:['pc','trophyCase','snackFridge'],
    resume:['timeline','contact','friends'],hallBath:['hallShower','bottles','hallMirror'],mahjong:['honors','mahjongSeat','mahjongTea'],
    memory:['projector','gramophone','lab'],aquarium:['tank','bottlesPool','telescope']
  };
  const roomAliases={
    living:['客厅','一楼大厅','living room'],kitchen:['厨房','餐厨','kitchen'],balcony:['阳台','露台','balcony','terrace'],
    study:['书房','书库','文档图书馆','study','library'],studio:['造物间','工作室','工坊','studio','workshop'],
    gallery:['二楼空中艺廊','空中艺廊','艺廊','艺术长廊','展厅','upper gallery','gallery'],bedroom:['卧室','主卧','bedroom'],
    bath:['主卫','套内浴室','ensuite'],hallBath:['公卫','客卫','guest bath'],games:['电竞房','游戏房','gaming room'],
    resume:['履历与会客馆','会客馆','履历馆','resume lounge'],mahjong:['麻将房','棋牌室','mahjong room'],
    memory:['时光与灵感馆','时光馆','灵感馆','暗房','time lab','darkroom'],aquarium:['星空水族馆','水族馆','aquarium']
  };
  const featureInfo=[
    ['gallery','galleryArt',/名画|画作|那[幅张]画|那[些几]幅|三联展|[三几][幅副]画|墙上.*画|画展|paintings?|art exhibition|masterpieces/i,
      ['西墙从左到右是葛饰北斋的《神奈川冲浪里》、莫奈的《日出·印象》和梵高的《星月夜》。挑一幅吧，我给你讲讲画里的故事。','From left to right, the west wall shows Hokusai’s Great Wave, Monet’s Impression, Sunrise and Van Gogh’s The Starry Night. Pick one and I’ll tell you its story.']],
    ['gallery','gallerySculpture',/立体书|海上的家|艺廊展台|雕塑|pop.up book|home at sea|sculpture/i,
      ['展台上是《海上的家》。北斋的浪、莫奈的太阳和梵高的星星，都藏在这本鲸居立体书里。','The pop-up book A Home at Sea brings Hokusai’s wave, Monet’s sun and Van Gogh’s stars together around Whale House.']],
    ['aquarium','tank',/知识星图|星群|蓝鲸母子|鲸鱼水幕|constellation|whale calf/i,
      ['深海巨幕里住着蓝鲸母子。点水幕打开知识星图，每个星团是一个学科，每颗星都能进入书房的一篇笔记。','A blue whale and calf swim behind the panoramic tank. Open its constellation to jump from a star straight to a study note.']],
    ['aquarium','bottlesPool',/许愿|漂流瓶|心愿清单|bucket list|wish bottle/i,
      ['去水族馆的漂流瓶池写下心愿。选「公开留言」可以收到回信，想留给自己就选「仅自己可见」。离线时只存本机。','At the aquarium you can post a wish for everyone or keep it private. Offline wishes stay in this browser.']],
    ['memory','projector',/放映机|建屋编年|projector|chronicle/i,
      ['时光馆的胶片放映机收着鲸居的建屋编年史。打开可以看挑空、露台和走廊的设计手稿。','The darkroom projector holds the building chronicle, including studies for the atrium, terrace and corridor.']],
    ['memory','lab',/流场|材质实验|图形学实验|flow field|material lab/i,
      ['暗房实验台有发光流场和材质对照。你可以拖动鼠标牵引粒子，或调节粗糙度和金属度看球体的区别。','At the darkroom lab you can steer a glowing flow field or compare spheres while adjusting roughness and metalness.']],
    ['hallBath','hallShower',/花洒|雾化淋浴|淋浴间|rainfall shower|shower thoughts/i,
      ['一楼公卫有雾化玻璃花洒。点面板里的切换按钮，会同时启动出水和隐私雾化。','The guest bath has a privacy glass rainfall shower. Its control switches the water and frosted glass together.']],
    ['living','sofa',/留言|留言簿|guest\s?book|leave a note/i,
      ['客厅茶几上有来客留言簿。联网留言区可以匿名发布、回复和撤回，离线小记只会留在本机。','Use the living-room guestbook to post, reply or retract a message. Offline notes stay in this browser.']],
    ['living','drawers',/拍立得|相册|照片在哪|photo album|polaroids?/i,
      ['成长相册在客厅电视柜的抽屉里，打开拍立得还可以翻看背面。','The growth album is inside a living-room TV cabinet drawer. Flip over the instant photos to read the backs.']],
    ['resume','contact',/邮箱|怎么联系|联系.*屋主|contact|e-?mail|github.*(链接|账号|主页|profile)/i,null],
    ['resume','timeline',/简历|履历|屋主.*谁|技术栈|\brésumé\b|\bresume\b(?!\s+(?:music|playback)\b)|about the owner|who (built|owns)/i,
      ['履历馆展墙收着屋主简介、技能和项目经历，旁边的邮筒里有联系方式。','The résumé wall contains the host’s profile, skills and project history. The nearby post box has contact details.']],
    ['studio','bench',/作品集|什么项目|项目.*(看|推荐|源码)|有哪些项目|portfolio|projects/i,
      ['造物间工作台中央的发光沙盘是作品集入口，可以看架构、技术栈和演示。','The illuminated model on the workshop bench opens the portfolio with architecture, stacks and demos.']],
    ['bedroom','phone',/床头手机|手机动态|最近在忙|有.*近况|bedside phone|recent updates/i,
      ['卧室床头手机收着屋主的近况。打开手机也能进入思考与代码片段。','The bedside phone holds the host’s updates, with a shortcut to thoughts and code snippets.']],
    ['games','pc',/有什么游戏|电脑.*(游戏|小游)|深海星航|公路气象图鉴|highway weather atlas|starlight cruise|play.*games|what games/i,
      ['电竞房的 WhaleOS 有离线的《深海星航》和《深海翻牌》。有网络时，还可以从标签页打开《公路气象图鉴》。','WhaleOS in the gaming room has two offline games. Highway Weather Atlas is available in its own tab when you’re online.']],
    ['living','wine',/饮品图鉴|饮料混搭|调饮配方|drink recipes/i,
      ['玄关酒柜里有奶茶、果茶、咖啡和气泡饮的实拍与配方。想在附近点一杯，可以去厨房吧台选门店。','The drinks cabinet has photos and recipes. For shop suggestions, try the kitchen counter.']],
    ['kitchen','stove',/家常菜|做什么菜|菜谱|食谱|home cooking/i,
      ['点开厨房的陶土炖锅，能按口味挑家常菜、地方菜和甜点，展开就有用量和做法。','Open the kitchen pot for home recipes, regional dishes and sweets.']],
    ['kitchen','bar',/吧台|抽签|吃什么|吃啥|喝什么|喝啥|奶茶|breakfast draw|what to (eat|drink)/i,
      ['厨房吧台可以抽三餐、夜宵、甜品和饮品。先选饭点，再选口味、地区或门店。附近只有几家店？把它们加到「我的菜单」里单独抽。','The kitchen counter draws meals and drinks by taste, region or shop. You can also save a shortlist of nearby options.']]
  ];

  function featureLink(room,key,label){
    const shelf=rooms()[room]?.shelves.find(entry=>entry.id===key);
    if(!shelf||['chair','window','plant','mahjongSeat','mahjongTea'].includes(key)){
      const route=key==='mahjongTea'?'#/mahjong/tea':'#/'+room+'/visit/'+key;
      return link(label||HouseI18n.label(room,key),route);
    }
    const entry=shelf.items[0];
    const route=room==='study'?'#/study/books':'#/'+room+'/'+key+(entry?'/' + encodeURIComponent(entry.id):'');
    return link(label||HouseI18n.label(room,key).replace(/\s+·\s+.*/u,''),route);
  }
  function namedRoom(query,exact=false){
    const raw=words(query),compact=fold(query);
    const matches=[];
    for(const [id,aliases] of Object.entries(roomAliases)){
      if(!rooms()[id])continue;
      for(const name of [...aliases,rooms()[id].name,rooms()[id].en]){
        if(!name)continue;
        const lowered=words(name);
        const found=exact?compact===fold(lowered):/^[a-z]/.test(lowered)?raw.split(/[\s,.;!?]+/).join(' ').includes(lowered)&&
          new RegExp('(?:^|[^a-z])'+lowered.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&')+'(?:$|[^a-z])').test(raw):
          compact.includes(fold(lowered));
        if(found)matches.push({id,size:lowered.length});
      }
    }
    return matches.sort((a,b)=>b.size-a.size)[0]?.id;
  }
  function roomTour(id){
    const room=rooms()[id]||rooms().living;
    const foundId=rooms()[id]?id:'living';
    const options=(features[foundId]||[]).map(key=>featureLink(foundId,key));
    const next=tourOrder[(tourOrder.indexOf(foundId)+1)%tourOrder.length];
    return {topic:'tour',context:{room:foundId,next},emote:'lookAround',options,
      reply:tr('我们从'+roomTitle(foundId)+'逛起。'+room.lead+' 你想先看哪一处？也可以说「下一站」，我推荐'+roomTitle(next)+'。',
        'Let’s start in '+roomTitle(foundId)+'. '+(room.leadEn||'Pick a stop below.')+' Say “next stop” for '+roomTitle(next)+'.')};
  }
  function greeting(id){
    return tr('你好呀，我们在'+roomTitle(id)+'。说「带我逛逛」，我就从这里带路。也可以找书、点歌或问屋主的项目。',
      'Hi, we’re in '+roomTitle(id)+'. Ask for a tour, a book, music, or one of the host’s projects.');
  }
  function where(id){
    return {reply:tr('这里是'+roomTitle(id)+'。'+rooms()[id].lead,'This is '+roomTitle(id)+'. '+(rooms()[id].leadEn||'')),
      topic:'room',context:{room:id},options:(features[id]||[]).slice(0,3).map(key=>featureLink(id,key))};
  }
  function destinations(id){
    return [
      ['🧭 带我逛逛','🧭 Give me a tour','带我逛逛','give me a tour'],
      ['📍 这里有什么','📍 What’s here?','这里有什么','what is here'],
      ...(id==='gallery'?[['🖼️ 看三幅画','🖼️ Show the paintings','看三幅画','show the paintings']]:[]),
      ['📚 找一本书','📚 Find a book','推荐一本书','recommend a book'],
      ['🎵 展示歌单','🎵 Show playlist','展示歌单','show playlist'],
      ['🗺️ 打开沙盘','🗺️ Open house map','打开沙盘','open house map']
    ].map(([zh,en,askZh,askEn])=>({label:tr(zh,en),query:tr(askZh,askEn)}));
  }
  const paintings=()=>window.HouseGallery?.exhibits||[];
  function paintingLink(item){
    return link(tr(...item.title),featureLink('gallery','galleryArt').href+'/'+item.id);
  }
  function paintingMatch(text,room){
    const ordinal=text.match(/(?:第\s*([123一二三])\s*(?:幅|副|张)|\b(first|second|third)\s+(?:painting|artwork)\b)/iu);
    if(ordinal&&room==='gallery'){
      return paintings()[['1 一 first','2 二 second','3 三 third'].findIndex(row=>row.split(' ').includes(ordinal[1]||ordinal[2]))];
    }
    // Continue to resolve the original gallery titles for returning visitors.
    const names=[/神奈川|冲浪里|葛饰北斋|北斋|hokusai|great wave|kanagawa|潮汐的静默|tidal silence/i,
      /日出[·，,、 ]?印象|印象[·，,、 ]?日出|莫奈|monet|impression,? sunrise|黄昏折线|dusk line/i,
      /星月夜|梵高|梵谷|梵髙|van gogh|starry night|未命名的群岛|unnamed islands/i];
    return paintings()[names.findIndex(pattern=>pattern.test(text))];
  }
  function paintingReply(painting){
    return {topic:'exhibit',context:{room:'gallery',key:'galleryArt'},
      reply:painting?[tr(...painting.title),tr(...painting.credit),tr(...painting.caption)].join('\n'):tr(...featureInfo[0][3]),
      options:painting?[paintingLink(painting)]:paintings().map(paintingLink)};
  }
  function featureReply(match){
    const [room,key,,copy]=match;
    if(key==='galleryArt')return paintingReply();
    return {topic:'exhibit',context:{room,key},options:[featureLink(room,key)],
      reply:copy?tr(...copy):tr('联系名片里可以查看鲸居源码，也可以在 GitHub 公开留言。请勿填写私人信息。','Use the contact card to view the source or leave a public GitHub issue. Keep personal details private.')};
  }
  const techTopics=[
    [/\btransformer\b|自注意力|注意力矩阵/iu,'Transformer',['Transformer 的自注意力用 Q 和 K 算每个位置对其他位置的权重，再按权重汇总 V。想看矩阵形状和显存推导，可以从这篇精读的前两节开始。','Self-attention compares Q with K to compute weights, then uses those weights to combine the values V. Start with the sections on matrix shapes and memory.']],
    [/\brag\b|检索增强/iu,'RAG',['RAG 先检索和重排相关资料，再把证据交给模型组织答案。它能补充模型没见过的内容，效果仍取决于召回和证据质量。','RAG retrieves and reranks evidence before handing it to a model to compose the answer. The result still depends on recall and evidence quality.']],
    [/\bkv[\s-]?cache\b|键值缓存/iu,'KV Cache',['KV Cache 保存先前 token 在各层的 K 和 V，生成下一词时就不用从头算一遍。代价是显存随上下文长度和并发数增长。','A KV cache stores earlier tokens’ keys and values at each layer. It avoids recomputation but uses more memory as context length and concurrency grow.']],
    [/\bpbr\b|基于物理的渲染|微表面/iu,'PBR',['PBR 把材质和光照放在同一套物理模型里。对于微表面高光，粗糙度影响高光的宽度，金属度影响反射的来源和颜色。','PBR uses a consistent model for light and materials. In a microfacet model, roughness shapes the specular lobe and metalness changes the source and tint of reflection.']],
    [/\bmvcc\b|多版本并发/iu,'MVCC',['MVCC 为数据保留多个版本，让不同事务按自己的可见性规则读取。隔离级别决定何时取快照，以及哪些并发现象仍可能发生。','MVCC keeps multiple versions of a record so transactions can read according to visibility rules. Isolation levels determine when snapshots are taken and what anomalies remain.']]
  ];
  const readingTerms=/小说|找书|推荐.*书|推荐.*读|读什么|看什么书|有什么书|学点|想了解|想读|想学|找.*资料|笔记|入门|文档|论文|书库|书房藏书|原著|notes?\b|reading|learn|recommend.*book|find.*book|\bbooks?\b|what to read/iu;
  function readReply(text,last,roomHint){
    const library=window.HouseLibrary;
    const exactTech=techTopics.find(([rx])=>rx.test(text));
    const tech=exactTech||techTopics.find(([,key])=>last?.query===key);
    const detail=/是什么|怎么(做|工作|用|实现)|原理|为什么|解释|how|what is|what’s|why|explain/iu.test(text);
    let query=exactTech?.[1]||last?.query||'';
    if(!exactTech&&!last?.query){
      query=words(text);
      if(roomHint==='study'){
        for(const name of roomAliases.study)query=query.replace(name,' ');
        query=query.replace(/\b(?:in|at|the|from)\b/giu,' ').replace(/^(.+?)(?:的\s*)+/u,'$1 ').trim();
      }
      query=query.replace(/^(请问|请|你能|可以|能不能|帮我|我想|有没有)+/u,'')
        .replace(/^(找(一[本份篇])?|推荐(一[本份篇])?|看看|读读?|想(学|读|看|了解)|学点)\s*(的\s*)?/u,'')
        .replace(/\b(recommend|find|show|any|some|a|me|about|on|book|books|notes|reading|learn|please)\b/giu,' ')
        .replace(/(相关的?|有关的?|方面的?|的?资料|的?笔记|的?书籍|的?文档|的?文章|的?书|吗|呢|\?|？|。)+$/gu,'').trim();
      if(/^(一本|书|啥|什么|读什么|看什么|想读|找书|推荐)$/.test(query))query='';
      if(/小说/.test(query)){
        const genre=['科幻','悬疑','奇幻','历史','青春','武侠','玄幻'].find(tag=>query.includes(tag));
        query=genre&&library?.search(genre,'fiction').length?genre:'人气小说';
      }
      if(/^(经典|全本|整本|古典|原著|名著|古典名著|四大名著)$/.test(query))query='经典原著';
    }
    const catalog=library?.entries||[];
    const matches=query?(library?.search(query)||[]):catalog;
    const relevant=matches.filter(book=>book.id&&(!tech||tech[0].test(library.sourceText(book))));
    if(tech&&detail){
      const primary=relevant[0];
      return {topic:'books',context:{query,shown:[...new Set([...(last?.shown||[]),...(primary?[primary.id]:[])])]},
        reply:tr(...tech[2]),options:[primary?link(library.title(primary),library.route(primary.category,primary.id)):
          link(tr('查看鲸屿书馆','Browse the library'),'#/study/books')]};
    }
    const books=relevant.filter(book=>!last?.shown?.includes(book.id)).slice(0,3);
    if(!books.length){
      return {topic:'books',context:{query,shown:last?.shown||[]},
        reply:last?.shown?.length?tr('这一类已经介绍完啦。换个方向，看看「经典原著」或「计算机实践」？','That covers the matching notes. Try a new topic such as operating systems or Three.js.'):
          tr('书房暂时没找到「'+query+'」相关的读物。你可以试试更短的关键词，或打开全部书单。','I couldn’t find a note for “'+query+'”. Try a shorter keyword or browse the full library.'),
        options:[link(tr('查看鲸屿书馆','Browse the library'),'#/study/books')]};
    }
    const first=books[0];
    return {topic:'books',context:{query,shown:[...(last?.shown||[]),...books.map(b=>b.id)]},
      reply:tr((last?.shown?.length?'再看这几篇。':query?'书房里有「'+query+'」相关的读物。':'可以先从这几篇读起。')+' '+library.summary(first),
        (last?.shown?.length?'Here are a few more.':query?'I found these titles for “'+query+'”.':'Here are a few good starting points.')+' '+library.summary(first)),
      options:books.map(book=>link(library.title(book),library.route(book.category,book.id)))};
  }
  function nextTour(context){
    const id=context.next;
    const result=roomTour(id);
    return {...result,reply:tr('下一站是'+roomTitle(id)+'。'+rooms()[id].lead+' 点击下面的房间名就能过去。',
      'Next stop: '+roomTitle(id)+'. '+(rooms()[id].leadEn||'')+' Select the room to go there.'),
      options:[roomLink(id),...result.options]};
  }
  function followUp(text,previous,room){
    if(!previous)return null;
    const input=words(text);
    if(/^(为什么|为啥|怎么回事|why)([?？。！!]|呢)*$/iu.test(input)){
      if(previous.topic==='books'&&techTopics.some(([,key])=>key===previous.context?.query))return readReply(input,previous.context);
      return {reply:tr('你想问刚才哪一处？把名字告诉我，我可以具体说说。','Which part of the last answer would you like me to explain?'),topic:'clarify',options:previous.options};
    }
    if(/^(还有(吗|呢|没有)?|下一个|下一站|接着逛|再推荐(一[本篇])?|再来(一[本篇])?|然后呢|继续(逛|说)?|what else|tell me more|another (book|one)|next( stop)?)([?？。！!]|呀)*$/iu.test(input)){
      if((previous.topic==='tour'||/逛|站|stop/i.test(input))&&previous.context?.next)return nextTour(previous.context);
      if(previous.topic==='books')return readReply(text,previous.context);
      if(previous.topic==='exhibit')return roomTour(previous.context?.room||room);
      return {reply:tr('想接着逛屋子，还是再找一本书？','Would you like another stop or another book?'),topic:'clarify',
        options:[{label:tr('继续逛','Keep touring'),query:tr('带我逛逛','Give me a tour')},{label:tr('推荐书籍','Recommend a book'),query:tr('推荐一本书','Recommend a book')}]};
    }
    const choice=input.match(/^(?:我想看|看|选|去|打开|就|open |show me |option )?\s*(?:第\s*)?([1234一二三四]|first|second|third|fourth)\s*(?:个|幅|项|处|本|篇|one)?[。！？?!]?$/iu);
    if(choice&&previous.options){
      const index=['一 first 1','二 second 2','三 third 3','四 fourth 4'].findIndex(row=>row.split(' ').includes(choice[1]));
      const selected=previous.options[index];
      if(selected?.href)return {topic:previous.topic,context:previous.context,options:previous.options,
        reply:tr('好，打开「'+selected.label+'」。','Opening “'+selected.label+'”.'),navigate:selected.href};
    }
    if(/^(好(的|啊|呀)?|行|走吧|就去那|去那里|sure|let.s go|yes)[。！？?!]?$/iu.test(input)&&previous.topic==='tour'){
      return nextTour(previous.context);
    }
    return null;
  }
  function musicRequest(text){
    const list=window.HouseAudio?.getPlaylist?.()||[];
    const command=text.match(/^(?:请|麻烦|能不能|可以)?\s*(?:(?:帮我|给我|我想)\s*)?(介绍(?:一下)?|讲讲|播放|放|点播|点歌|点|听|来|play\b|listen to\b|tell me about\b)\s*[:：]?\s*(?:一首|首|一下)?\s*(.+?)(?:吧|谢谢|\s+please)?[。！？.!?]*$/iu);
    const request=fold(command?.[2]||text);
    if(!request)return null;
    const track=list.find(item=>{
      const artists=[fold(item.artist),fold(item.artist?.replace(/^G\.E\.M\./i,''))].filter(Boolean);
      const title=item.title.replace(/\s*\([^()]+\)\s*$/u,'');
      return [title,item.title,item.titleEn].some(name=>{
        const key=fold(name);
        return key&&(request===key||artists.some(a=>request===a+key||request===a+'的'+key||request===key+'by'+a));
      });
    });
    if(track){
      const name=(track.artist?track.artist+' · ':'')+tr(track.title,track.titleEn||track.title);
      const story=tr(track.story,track.storyEn||track.story);
      if(!command||/介绍|讲讲|tell me about/i.test(command[1])){
        return {topic:'music',reply:name+' · '+(story||tr('这首暂时没有介绍。','No notes yet.')),
          options:[{label:tr('▶ 播放','▶ Play'),query:tr('播放','play ')+track.title}]};
      }
      return {topic:'music',effect:'play',value:track.id,reply:tr('好，播放《'+name+'》。','Playing “'+name+'”.')};
    }
    if(/歌单|有什么歌|音乐列表|点歌|playlist/iu.test(text)){
      const count=list.length;
      return {topic:'playlist',widget:'playlist',reply:tr('留声机里有 '+count+' 首曲目。点歌名看介绍，也可以对我说「播放侧脸」。',
        'There are '+count+' tracks. Tap a title for its notes or say “play 侧脸”.')};
    }
    return null;
  }
  function answer(query,ctx){
    const text=words(query);
    const music=musicRequest(text);
    if(music)return music;
    const room=rooms()[ctx.roomId]?ctx.roomId:'living';
    const markedRoom=namedRoom(text);
    const painting=paintingMatch(text,markedRoom||ctx.previous?.context?.room||room)||paintingMatch(text,room);
    if(painting){
      const result=paintingReply(painting);
      if(/第\s*[123一二三]\s*(幅|张)|想看|打开|给我看|^(看|open|show me)|\b(first|second|third)\s+(painting|artwork)\b/iu.test(text))result.navigate=result.options[0].href;
      return result;
    }
    const previous=followUp(text,ctx.previous,room);
    if(previous)return previous;
    if(/打开.*沙盘|看.*沙盘|全屋地图|全屋导览|open.*(?:house map|dollhouse)|show.*(?:house map|dollhouse)/iu.test(text))
      return {topic:'map',emote:'wave',map:true,reply:tr('好，我们把屋顶掀开，从楼上看整栋鲸居。','Let’s lift the roof and look at the whole house.')};
    const direct=text.replace(/^(?:能不能|可以|麻烦|请)\s*/u,'')
      .match(/^(带我去|领我去|领我到|带我到|我想去|去|前往|回到|返回|打开|take me to|go to|head to|show me)\s*(?:the\s+)?(.+?)(?:吧|一下|看看|逛逛|please)?[。！!？?]*$/iu);
    const directRoom=direct&&namedRoom(direct[2],true);
    if(directRoom)return {...roomTour(directRoom),navigate:'#/'+directRoom};
    if(markedRoom&&/怎么(去|到)|如何(去|到)|在哪|从哪.*进|\bwhere\b|\bhow (?:do i|to) get\b/iu.test(text)){
      const tour=roomTour(markedRoom);
      return {...tour,options:[roomLink(markedRoom),...tour.options]};
    }
    const asksForTour=/带我(随便)?(逛|转|看看|参观|走走)|领我逛|逛逛|参观(一下|鲸居|这间|这里)?|怎么逛|从哪(里)?开始|导览|介绍.*(房间|这间|这里)|第一次来|give me a tour|show me around|tour\b|first time here/iu.test(text);
    if(/(展示|打开|完整|看|所有|全部).*书单|^书单$|book list|list (the )?books|所有书籍/iu.test(text))
      return {topic:'catalog',widget:'books',reply:tr('书单按类别分好了，展开任意一栏就能直接读。','Open a subject to see its reading list and jump to a note.')};
    const namedBook=window.HouseLibrary?.entries.find(book=>
      (book.kind==='guide'||book.volume)&&book.title.split(' · ').some(name=>text.includes(name)&&
        (name!=='活着'||text==='活着'||/余华|《活着》|小说|书|阅读|导读|想看|找活着/.test(text))));
    if(namedBook){
      const lib=window.HouseLibrary;
      return {topic:'books',context:{query:namedBook.title,shown:[namedBook.id]},reply:lib.summary(namedBook),
        options:[link(lib.title(namedBook),lib.route(namedBook.category,namedBook.id))]};
    }
    if(techTopics.some(([rx])=>rx.test(text)))return readReply(text);
    const exhibit=featureInfo.find(([, ,pattern])=>pattern.test(text));
    if(exhibit)return featureReply(exhibit);
    if(asksForTour){
      const tour=roomTour(markedRoom||room);
      if(markedRoom&&markedRoom!==room)tour.options.unshift(roomLink(markedRoom));
      return tour;
    }
    if(readingTerms.test(text))return readReply(text,null,markedRoom);
    if(/^(这是哪|我在哪)|这(里|间房|个房间)有|看看这里|where am i|what[’']s here|what is here|this room/iu.test(text)||markedRoom&&(namedRoom(text,true)||/有(什么|哪些|啥)|里能|能干什么|what.*in/iu.test(text)))
      return where(markedRoom||room);
    if(/暂停|停一下|别唱|停(下|止|掉|了)?(音乐|歌)|关(掉|了)?音乐|\bpause\b|stop (the )?(music|song)/iu.test(text))
      return {topic:'music',effect:'pause',reply:tr('好，音乐先暂停。','The music is paused.')};
    if(/继续播|继续放|接着放|接着播|恢复播放|^resume[.!]?$|resume (?:music|playback)|continue playing/iu.test(text))
      return {topic:'music',effect:'resume',reply:tr('接着播刚才那首。','Continuing the last track.')};
    const destination=/下场?雨|听雨|微雨|make it rain|rainy/.test(text)?'rain':/看星|星空|银河|流星|starry|milky way/.test(text)?'starry':
      /黄昏|日落|橘子海|晚霞|sunset/.test(text)?'sunset':/晴天|白天|sunny|daylight/.test(text)?'day':'';
    if(destination&&/^(下雨|微雨|天晴|白天|晴天|看星星|看流星|切星空|下场雨)$|想看|让|切|调|换|听雨|看星|看流星|switch|change|make it|show me/iu.test(text)){
      const named={rain:['微雨','light rain'],starry:['银河星空','a starry sky'],sunset:['橘子海黄昏','tangerine dusk'],day:['晴昼','daylight']}[destination];
      return {topic:'weather',effect:'weather',value:destination,reply:tr('窗外换成'+named[0]+'啦。','The view outside has switched to '+named[1]+'.')};
    }
    if(/开灯|关灯|调.*灯|灯.*亮|灯.*暗|氛围光|太暗|太亮|暗一点|亮一点|lights? (on|off)|dim (the )?lights|lighting/iu.test(text)){
      const mode=/关灯|lights? off/.test(text)?'off':/氛围|柔和|暗一点|太亮|dim/.test(text)?'ambient':/开灯|亮一点|太暗|lights? on/.test(text)?'on':'';
      return {topic:'light',effect:'light',value:mode,reply:tr('好，调好了'+roomTitle(room)+'的灯。','I’ve adjusted the lights in '+roomTitle(room)+'.')};
    }
    if(/放.*(歌|音乐|曲)|听(首|一首|歌|点音乐|点爵士)|来(首|一首)|唱首|放张黑胶|spin.*(jazz|vinyl)|play.*(song|music|vinyl|jazz|lullaby)|listen to/iu.test(text)){
      const value=/鲸|摇篮|海|lullaby|whale/.test(text)?'whale':/日落|黄昏|晚风|sunset/.test(text)?'sunset':'jazz';
      return {topic:'music',effect:'play',value,reply:tr('唱针落下啦。想停的时候可以说「暂停」。','The record is spinning. Say “pause” whenever you like.')};
    }
    if(/(为什么|为啥|名字怎么|起名|命名|why).*(叫.*鲸居|鲸居|52\s*赫兹|52.hz)|52\s*赫兹|52.hz whale/iu.test(text))
      return {topic:'identity',options:[featureLink('aquarium','tank')],reply:tr('「鲸居」借了 52 赫兹鲸的意象。它用独特的频率歌唱，屋主也想给技术与日常留一个按自己节奏表达的地方。','Whale House takes its name from the 52-hertz whale. Its unusual call inspired a place for the host to write about technology and daily life at their own pace.')};
    if(/^(你好|您好|哈[啰喽]|嗨|hello|hi|hey)[。！!～~]*$/iu.test(text))return {topic:'ack',reply:greeting(room),options:destinations(room).slice(0,3)};
    if(/能做什么|怎么用|可以问|会什么|帮助|\bhelp\b|what can you/iu.test(text))return {topic:'help',reply:greeting(room),options:destinations(room).slice(0,4)};
    if(/^(谢谢|多谢|谢啦|辛苦了|感谢|thanks|thank you)[。！!～~]*$/iu.test(text))
      return {topic:'ack',reply:tr('不客气！想继续的时候，叫我一声就行。','You’re welcome! Give me a shout whenever you’re ready.')};
    return null;
  }
  return {answer,greeting,destinations,roomTour};
})();