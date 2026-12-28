window.HouseBlog = (() => {
  const I = HouseI18n, tr = I.pick, L = HouseLibrary;
  const {element, link, button} = L;
  const goto = path => { location.hash = path; };
  const destinations = {
    about: '#/resume/timeline/profile', projects: '#/studio/bench/house', library: '#/study/books',
    now: '#/bedroom/now', album: '#/living/drawers/childhood', stickers: '#/aquarium/telescope/stickers',
    contact: '#/resume/contact/identity'
  };
  const projectItem = HOUSE.rooms.studio.shelves.find(shelf => shelf.id === 'bench').items[0];
  const projectId = project => project.id;
  function repository(project) {
    const name = /^https:\/\/github\.com\/([^/]+\/[^/#?]+)\/?$/i.exec(project.source || '')?.[1]?.toLowerCase();
    return name && Object.hasOwn(HouseGitHub.repos,name) ? HouseGitHub.repos[name] : null;
  }
  const projectHref = project => destinations.projects + '/' + encodeURIComponent(projectId(project));
  const physical = {
    study: ['ladder','studySeat','studyLamp','globe','sticker-study'], studio: ['studioSeat'], resume: ['resumeSeat'],
    memory: ['memorySeat'], aquarium: ['aquariumSeat','sticker-aquarium'], gallery: ['gallerySeat'],
    living: ['sticker-living'], balcony: ['sticker-balcony'], kitchen: ['sticker-kitchen'], bath: ['bathCandle'],
    mahjong: ['mahjongSeat','mahjongTea','mahjongMassage']
  };
  const physicalLink = (room, key) => key === 'mahjongTea' ? '#/mahjong/tea' : '#/'+room+'/visit/'+key;
  const title = () => tr('思考与代码片段','Moments & Snippets');
  const notes = [
    {
      title:['让楼梯入口读得懂移动方向','Make stair entry respect movement direction'],
      body:['造物间靠近楼梯。在碰撞解析后同时核对角色真正移动的方向和键盘方向，避免斜擦护栏时被判成主动下楼。','The studio is next to the stairs. Check the player’s actual movement and keyboard direction after collision resolution so brushing against the railing cannot trigger a descent.'],
      book:'frontend-threejs/03-offline-glb'
    },
    {
      title:['让离线书库只读取本地索引','Keep the offline library on a local index'],
      body:['目录扫描和 Markdown 摘要只在维护时生成。双击打开网页时，浏览器读取经典脚本即可搜索正文和代码。','Directory scanning and Markdown indexing happen during maintenance. The classic script provides full-text and code search under file URLs.'],
      book:'frontend-threejs/02-resource-lru'
    }
  ];
  const snippets = [
    {
      name:['按浏览器协议统一模型入口','Use one model parser for both protocols'], language:'js',
      text:`async function loadModel(path, readLocalBytes, parse) {
  const bytes = location.protocol === "file:"
    ? await readLocalBytes()
    : await fetch(path).then(response => {
        if (!response.ok) throw new Error("GLB HTTP " + response.status);
        return response.arrayBuffer();
      });
  return parse(bytes);
}`
    },
    {
      name:['用 Map 维护最近访问顺序','Keep recency order with Map'], language:'js',
      text:`function remember(cache, key, value, dispose, limit = 3) {
  const existing = cache.get(key);
  if (existing && existing !== value) dispose(existing);
  cache.delete(key);
  cache.set(key, value);
  while (cache.size > limit) {
    const oldest = cache.keys().next().value;
    const victim = cache.get(oldest);
    cache.delete(oldest);
    dispose(victim);
  }
}`
    }
  ];
  function renderNow(body) {
    const page = element('section','','now-page');
    page.append(element('h2',title()),element('p',tr('阅读进度、工程随记和常用片段。','Reading progress, engineering notes and reusable snippets.')));
    const backup = button(tr('导出阅读与便签 JSON','Export reading & notes JSON'), () => {
      const data = {
        version:1, exportedAt:new Date().toISOString(),
        bookReading:HouseState.get('bookReading'), articleReading:HouseState.get('articleReading'),
        bookNotes:HouseState.get('bookNotes'),bookClips:HouseState.get('bookClips'),bookShelf:HouseState.get('bookShelf')
      };
      const url = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)], {type:'application/json'}));
      const download = link('',url);
      download.download = 'whale-house-reading-' + data.exportedAt.slice(0,10) + '.json';
      page.append(download);download.click();download.remove();
      setTimeout(() => URL.revokeObjectURL(url),1000);
    });
    page.append(backup,element('h3',tr('最近在读','Recently opened')));
    const progress = element('ul','','now-progress');
    const readings = L.entries.filter(book => L.reading(book).updatedAt)
      .sort((a,b)=>String(L.reading(b).updatedAt).localeCompare(L.reading(a).updatedAt)).slice(0,6);
    for (const book of readings) {
      const state = L.reading(book), row = element('li');
      const bar = element('progress');bar.max=100;bar.value=state.read?100:state.progress||0;
      bar.setAttribute('aria-label',L.title(book));
      row.append(link(L.title(book),L.route(book.category,book.id)),bar,
        element('span',state.read?tr('已读','Read'):bar.value+'%'));progress.append(row);
    }
    if (readings.length) page.append(progress);
    else page.append(element('p',tr('打开一本书后，阅读进度会出现在这里。','Open a book to start tracking your reading.')));
    page.append(link(tr('去鲸屿书馆','Browse the library'),L.route(),'library-button'));
    page.append(element('h3',tr('工程随记','Engineering notes')));
    const feed = element('div','','now-notes');
    for (const item of notes) {
      const card = element('article');
      card.append(element('h4',tr(...item.title)),element('p',tr(...item.body)));
      const book = L.books.get(item.book);
      if (book) card.append(link(L.title(book),L.route(book.category,book.id)));
      feed.append(card);
    }
    page.append(feed,element('h3',tr('常用代码片段','Reusable code snippets')));
    for (const snippet of snippets) page.append(element('h4',tr(...snippet.name)),L.codeBlock(snippet.text,snippet.language));
    body.append(page);
  }

  const dockNames = {
    map:['🗺️','沙盘','Map'], about:['📮','关于我','About'], projects:['🛠️','项目','Projects'],
    library:['📚','鲸屿书馆','Library'], now:['🧪','思考 / 近况','Now'], album:['🖼️','相册','Album'],
    stickers:['🐋','鲸贴纸','Stickers'], contact:['✉️','联系','Contact']
  };
  function dock(toggleMap) {
    const nav = document.getElementById('blog-dock');
    const tray = element('div','','blog-dock-items');
    tray.id = 'blog-dock-items';
    const mapButton = button('',toggleMap,'blog-dock-link');
    const links = {map:mapButton};
    tray.append(mapButton);
    for (const [name,path] of Object.entries(destinations)) {
      const a = link('',path,'blog-dock-link');links[name]=a;tray.append(a);
    }
    const fold = button('', () => {
      HouseState.set('blogDockCollapsed',!HouseState.get('blogDockCollapsed'));
      translate();
    }, 'blog-dock-fold');
    fold.setAttribute('aria-controls',tray.id);
    nav.append(tray,fold);
    function translate() {
      nav.setAttribute('aria-label',tr('鲸居快捷导览','Whale House shortcuts'));
      const foundCount = window.HouseStickers?.count() ?? 0;
      for (const [name,[icon,zh,en]] of Object.entries(dockNames)) {
        if (name === 'stickers') {
          const mark = foundCount >= 5 ? '🌟' : icon;
          links[name].textContent = `${mark} ${tr(zh,en)} ${foundCount}/5`;
        } else {
          links[name].textContent = icon+' '+tr(zh,en);
        }
      }
      const folded = Boolean(HouseState.get('blogDockCollapsed'));
      tray.hidden=folded;
      fold.textContent=folded?'⌃':'⌄';
      fold.setAttribute('aria-expanded', String(!folded));
      fold.setAttribute('aria-label',folded?tr('展开快捷栏','Expand shortcuts'):tr('收起快捷栏','Collapse shortcuts'));
      fold.title=fold.getAttribute('aria-label');
    }
    function update(room,path,map) {
      const active = map?'map':path.includes('/now')?'now':path.includes('/contact')?'contact':
        path.includes('/telescope/stickers')?'stickers':
        path.includes('/drawers/childhood')?'album':{study:'library',studio:'projects',resume:'about',aquarium:'stickers'}[room];
      for (const [name,a] of Object.entries(links)) {
        if (name === active) a.setAttribute('aria-current','page');
        else a.removeAttribute('aria-current');
      }
      mapButton.hidden=document.getElementById('dollhouse-toggle').hidden;
      mapButton.setAttribute('aria-pressed',String(map));
    }
    HouseState.on('stickers', translate);
    translate();
    return {translate,update};
  }

  function commands() {
    const results = [];
    const add = (icon, title, meta, text, route) => results.push({icon,title,meta,text,route});
    for (const book of L.entries) {
      add('📚',L.title(book),tr('书馆','Library')+' · '+L.label(book),L.sourceText(book),L.route(book.category,book.id));
    }
    for (const article of HouseArticles.list()) {
      add('📝',I.title(article),tr('原创文章','Original article'),
        [article.title,article.titleEn,article.category,article.categoryEn,article.summary,article.summaryEn,...article.tags,article.markdown].join('\n'),
        '#/study/desk/'+encodeURIComponent(article.slug));
    }
    for (const item of projectItem.projects) {
      const snapshot=repository(item);
      add('🛠️',tr(item.name,item.nameEn),tr('作品集','Portfolio'),
        [item.name,item.nameEn,item.language,item.source,item.summary,item.summaryEn,item.architecture,item.architectureEn,
          snapshot?.language,snapshot?.description,...item.stack,...item.tags].join('\n'),projectHref(item));
    }
    for (const [id,room] of Object.entries(HOUSE.rooms)) {
      add('🏠',I.room(id),tr('房间','Room'),[room.name,room.en,room.lead,id].join('\n'),'#/'+id);
      for (const shelf of room.shelves) {
        if (id==='study'&&shelf.id==='desk') continue;
        for (const entry of shelf.items) add('◇',I.title(entry),I.room(id)+' · '+I.label(id,shelf.id),
          [room.name,room.en,shelf.label,entry.title,entry.titleEn,shelf.id,...(entry.body||[])].join('\n'),
          id==='bedroom'&&['bed','curtain','mirror','bedLamp'].includes(shelf.id)
            ?physicalLink(id,shelf.id):'#/'+id+'/'+shelf.id+'/'+encodeURIComponent(entry.id));
      }
      for (const key of physical[id]||[]) add('◇',I.label(id,key),I.room(id),[room.name,room.en,key].join(' '),physicalLink(id,key));
    }
    for (const [name,path] of Object.entries(destinations)) {
      const [icon,zh,en]=dockNames[name];
      add(icon,tr(zh,en),tr('快捷入口','Shortcut'),zh+' '+en+(name==='library'?' 文档图书馆 Library & Notes':''),path);
    }
    return results;
  }

  function palette() {
    const dialog = document.getElementById('blog-search');
    const trigger = document.getElementById('blog-search-toggle');
    const input = dialog.querySelector('input'), list = dialog.querySelector('[role=listbox]');
    const status = dialog.querySelector('[role=status]'), dismiss = dialog.querySelector('button');
    const heading = dialog.querySelector('h2'), keys = dialog.querySelector('footer');
    let index = [], matches = [], current = -1;
    function select(i) {
      current = matches.length ? (i + matches.length) % matches.length : -1;
      for (const [j,row] of Array.from(list.children).entries()) row.setAttribute('aria-selected',String(j===current));
      if (current < 0) input.removeAttribute('aria-activedescendant');
      else {
        input.setAttribute('aria-activedescendant',list.children[current].id);
        list.children[current].scrollIntoView({block:'nearest'});
      }
    }
    function search() {
      const value = input.value.trim();
      const best = value
        ? index.map(entry=>({entry, score:L.rank(value,entry.title,entry.meta+'\n'+entry.text)})).filter(hit=>hit.score)
          .sort((a,b)=>b.score-a.score).map(hit=>hit.entry)
        : index.filter(entry=>Object.values(destinations).includes(entry.route)).filter((entry,i,all)=>all.findLastIndex(item=>item.route===entry.route)===i);
      matches = best.slice(0,40);
      list.replaceChildren();
      status.textContent = best.length
        ? (best.length > matches.length ? tr('显示前 '+matches.length+' 条，共 '+best.length+' 条','Showing '+matches.length+' of '+best.length) : best.length+tr(' 条结果',best.length===1?' result':' results'))
        : tr('没有找到匹配结果。','No matches found.');
      for (const [i,entry] of matches.entries()) {
        const row = element('div','','command-result');
        row.id='command-result-'+i;row.setAttribute('role','option');
        const name=element('strong'),details=element('small');
        L.highlight(name,entry.title,value);
        L.highlight(details,entry.meta,value);
        const desc=element('small','','command-excerpt');
        if(value) L.highlight(desc,L.excerpt(entry.text,value,''),value);
        const icon=element('span',entry.icon);icon.setAttribute('aria-hidden','true');
        const text=element('div');text.append(name,details);
        if(value&&desc.textContent)text.append(desc);
        row.append(icon,text);
        row.addEventListener('click',()=>launch(i));list.append(row);
      }
      select(0);
    }
    function launch(i) {
      if (!matches[i]) return;
      const target = matches[i].route;
      dialog.close();goto(target);
    }
    function show() {
      if (dialog.open) {input.focus();return;}
      index=commands();input.value='';
      dialog.showModal();search();input.focus();
    }
    function translate() {
      trigger.textContent=tr('🔍 搜索','🔍 Search');
      trigger.title=tr('全局搜索','Search the house')+' (Ctrl+K / ⌘K)';
      trigger.setAttribute('aria-keyshortcuts','Control+k Meta+k /');
      heading.textContent=tr('搜索鲸居','Search Whale House');
      input.placeholder=tr('搜索文档、文章、项目或房间','Search documents, posts, projects or rooms');
      input.setAttribute('aria-label',input.placeholder);
      dismiss.setAttribute('aria-label',tr('关闭搜索','Close search'));
      keys.textContent=tr('↑ ↓ 选择　↵ 打开　Esc 关闭','↑ ↓ Select   ↵ Open   Esc Close');
      if(dialog.open){index=commands();search();}
    }
    input.addEventListener('input',search);
    input.addEventListener('keydown',e=>{
      if(e.isComposing)return;
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();select(current+(e.key==='ArrowDown'?1:-1));
      }else if(e.key==='Enter'){
        e.preventDefault();launch(current);
      }
    });
    trigger.onclick=show;dismiss.onclick=()=>dialog.close();
    dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
    window.addEventListener('keydown',event=>{
      if(event.defaultPrevented||event.isComposing)return;
      const accel=(event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'&&!event.altKey;
      const editing=event.target.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false])');
      if(!accel&&(event.key!=='/'||event.ctrlKey||event.altKey||event.metaKey||editing))return;
      event.preventDefault();show();
    });
    translate();
    return {translate};
  }
  return {dock,palette,renderNow,title,projectHref,projectId,repository};
})();
