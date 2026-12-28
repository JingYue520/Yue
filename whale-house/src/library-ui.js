window.HouseLibrary = (() => {
  const { categories, entries } = HouseBooks;
  const tr = HouseI18n.pick;
  const catalog = new Map(categories.map(category => [category.id, category]));
  const key = book => book.category + '/' + book.id;
  const books = new Map(entries.map(book => [key(book), book]));
  const route = (category, id) => '#/study/books' + [category, id].filter(Boolean).map(part => '/' + encodeURIComponent(part)).join('');
  const categoryName = category => tr(category.name, category.nameEn);
  const title = book => tr(book.title, book.titleEn || book.title);
  const summary = book => tr(book.summary, book.summaryEn || book.summary);
  const label = (book, category = catalog.get(book.category)) => categoryName(category);
  const bookTitle = () => tr('鲸屿书馆', 'Whale Library');
  const reading = book => HouseState.get('bookReading')?.[key(book)] || {};
  const normalize = text => String(text || '').normalize('NFKC').toLocaleLowerCase();
  const terms = query => normalize(query).trim().split(/\s+/).filter(Boolean);
  // Keep the reveal out of cover previews, dialogue searches and Ctrl+K.
  const previewText = book => book.kind==='guide' ? book.body
    .replace(/^> \[!SPOILER\][^\n]*(?:\n>[^\n]*)*/gm,'')
    .replace(/^> (?:\[!\w+\] )?/gm,'') : book.body;
  const highlights = {
    'classics/sanguo': {chapter:94, title:'空城计', en:'Empty Fort Strategy'},
    'classics/xiyou': {chapter:26, title:'三打白骨精', en:'White Bone Demon'}
  };
  function sceneBlock(lines,parent,saveClip) {
    const marker=/^\[!(SCENE|SPOILER|MOMENT|FAN|LINE|VERSE)\]\s+(.+)$/.exec(lines[0]);
    if(!marker||lines.length<2)return false;
    const [,kind,title]=marker;
    const labels={
      SCENE:tr('名场面 · 导读','Scene notes'), SPOILER:tr('含剧透 · 展开阅读','Spoiler · Reveal'),
      MOMENT:tr('想象一下','Picture this'), FAN:tr('读者二创 · 诗','Fan verse'),
      LINE:tr('人物台词 · 读者整理','Dialogue · Reader selection'), VERSE:tr('卷中诗句 · 读者整理','Verse · Reader selection')
    };
    const reveal=kind==='SPOILER',poem=kind==='FAN'||kind==='VERSE';
    const box=element(reveal?'details':'section','','wh-scene');
    box.dataset.kind=kind;
    const cap=element(reveal?'summary':'header');
    cap.append(element('small',labels[kind]),element('strong',title));
    const text=lines.slice(1).join(poem?'\n':'\n\n');
    const keep=button(tr(poem?'摘录整首':kind==='LINE'?'摘录台词':'摘录本段','Save passage'),()=>{
      saveClip(text,Array.from(parent.children).indexOf(box));
      keep.textContent=tr('已摘录 ✓','Saved ✓');
    });
    box.append(cap,element('p',text),keep);parent.append(box);
    return true;
  }
  const sourceText = book => [book.title, book.titleEn, book.author, book.quote, book.lead, book.summary, book.summaryEn, previewText(book),
    book.category, book.kind, book.volume?window.HouseHanSearch?.(book.body):'', ...book.tags, ...book.originals.map(original=>original.kind),
    catalog.get(book.category).name, catalog.get(book.category).nameEn].join('\n');
  const index = new Map(entries.map(book => [book, normalize(sourceText(book))]));

  function rank(query, main, detail) {
    const words = terms(query);
    if (!words.length) return 1;
    const heading = normalize(main);
    const haystack = normalize(detail);
    let score = words.length > 1 && heading.includes(words.join(' ')) ? 12 : 0;
    for (const word of words) {
      if (heading === word) score += 28;
      else if (heading.startsWith(word)) score += 17;
      else if (heading.includes(word)) score += 11;
      else if (haystack.includes(word)) score += 2;
      else return 0;
    }
    return score;
  }

  function search(query, category) {
    return entries.filter(book => !category || book.category === category)
      .map(book => ({ book, score: rank(query, title(book), index.get(book)) }))
      .filter(hit => hit.score).sort((a, b) => b.score - a.score).map(hit => hit.book);
  }

  function element(tag, text, css) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (css) node.className = css;
    return node;
  }
  function link(text, href, css) {
    const node = element('a', text, css);
    node.href = href;
    return node;
  }
  function button(text, click, css = 'library-button') {
    const node = element('button', text, css);
    node.type = 'button';node.onclick = click;
    return node;
  }
  function highlight(parent, text, query) {
    const escape = word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const needles = [...new Set(terms(query))].sort((a, b) => b.length - a.length);
    if (!needles.length) { parent.append(text);return; }
    const expression = new RegExp(needles.map(escape).join('|'), 'giu');
    let from = 0;
    for (const match of text.matchAll(expression)) {
      parent.append(text.slice(from, match.index), element('mark', match[0]));
      from = match.index + match[0].length;
    }
    parent.append(text.slice(from));
  }
  function excerpt(text, query, fallback = '') {
    const needles = terms(query);
    const fallbackText = fallback || text;
    if (!needles.length) return fallbackText.slice(0, 150);
    const line = text.split('\n').find(line => needles.some(word => normalize(line).includes(word)));
    if (!line) return fallbackText.slice(0, 150);
    const clean = line.trim().replace(/^\s*#{1,3}\s+/, '');
    const first = Math.min(...needles.map(word => normalize(clean).indexOf(word)).filter(start => start >= 0));
    const start = Math.max(0, first - 32);
    return (start ? '…' : '') + clean.slice(start, start + 150) + (clean.length > start + 150 ? '…' : '');
  }

  async function copyCode(text, control) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    const field = element('textarea', '', 'library-copy-buffer');
    field.value = text;field.readOnly = true;
    (control.closest('dialog') || document.body).append(field);
    field.select();
    try { return document.execCommand('copy'); } catch (_) { return false; }
    finally { field.remove();control.focus({preventScroll:true}); }
  }
  function codeBlock(code, language) {
    const frame = element('figure', '', 'library-code');
    const header = element('figcaption');
    const caption = () => tr('复制代码', 'Copy code');
    const status = element('span', '', 'sr');
    status.setAttribute('role', 'status');
    const copy = button(caption(), async () => {
      const ok = await copyCode(code, copy);
      copy.textContent = ok ? tr('已复制', 'Copied') : tr('请选择代码复制', 'Select code to copy');
      status.textContent = copy.textContent;
      clearTimeout(reset);
      reset = setTimeout(() => { copy.textContent = caption();status.textContent = ''; }, 2200);
    });
    let reset;
    header.append(element('span', language || tr('纯文本', 'Plain text')), copy, status);
    const pre = element('pre');
    pre.append(element('code', code));
    frame.append(header, pre);
    return frame;
  }

  function inline(parent, source, base) {
    const expression = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^\s)]+)\)/g;
    let from = 0;
    for (const match of source.matchAll(expression)) {
      parent.append(source.slice(from, match.index));
      if (match[1]) parent.append(element('code', match[1]));
      else if (match[2]) parent.append(element('strong', match[2]));
      else {
        try {
          const url = new URL(match[4], base);
          if (!['http:', 'https:', 'file:', 'mailto:'].includes(url.protocol) || /^(?:file:|\/\/)/i.test(match[4])) throw Error();
          const a = link(match[3], url.href);
          a.target = '_blank';a.rel = 'noopener noreferrer';
          parent.append(a);
        } catch (_) { parent.append(match[3]); }
      }
      from = match.index + match[0].length;
    }
    parent.append(source.slice(from));
  }

  function markdown(parent, book, saveClip) {
    const lines = book.body.split('\n'), base = new URL(book.path, location.href);
    const headings = new Map(book.toc.map(section => [section.line, section]));
    const fence = /^ {0,3}(`{3}|~{3})\s*([^\s`~]*)?.*$/;
    const closing = /^ {0,3}(`{3}|~{3})\s*$/;
    const item = /^\s*(?:([-*+])|(\d+)\.)\s+(.*)$/;
    const rule = /^\s*\|?\s*:?-{3}:?\s*(?:\|\s*:?-{3}:?\s*)+\|?\s*$/;
    const cells = line => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(cell => cell.trim().replace(/\\\|/g, '|'));
    const block = i => fence.test(lines[i]) || headings.has(i) || /^\s*>/.test(lines[i]) || item.test(lines[i]) || rule.test(lines[i + 1] || '');

    for (let i = 0; i < lines.length;) {
      const line = lines[i];
      if (!line.trim()) { i++;continue; }
      const start = fence.exec(line), heading = headings.get(i);
      if (start) {
        const contents = [];
        for (i++; i < lines.length; i++) {
          const end = closing.exec(lines[i]);
          if (end && end[1][0] === start[1][0] && end[1].length >= start[1].length) { i++;break; }
          contents.push(lines[i]);
        }
        parent.append(codeBlock(contents.join('\n'), start[2]));
      } else if (heading) {
        const h = element('h'+heading.level);
        h.id = 'library-' + heading.id;
        inline(h, heading.title, base);parent.append(h);i++;
      } else if (rule.test(lines[i + 1] || '') && line.includes('|')) {
        const frame = element('div', '', 'library-table');
        const table = element('table'), head = table.createTHead().insertRow(), body = table.createTBody();
        const labels = cells(line), separators = cells(lines[i + 1]);
        function fillRow(row, fields, headingRow = false) {
          labels.forEach((_, column) => {
            const cell = element(headingRow ? 'th' : 'td');
            if (headingRow) cell.scope = 'col';
            const align = separators[column] || '';
            if (align.endsWith(':')) cell.style.textAlign = align.startsWith(':') ? 'center' : 'right';
            inline(cell, fields[column] || '', base);
            row.append(cell);
          });
        }
        fillRow(head, labels, true);
        for (i += 2; i < lines.length && lines[i].trim() && lines[i].includes('|') && !fence.test(lines[i]); i++)
          fillRow(body.insertRow(), cells(lines[i]));
        frame.append(table);parent.append(frame);
      } else if (/^\s*>/.test(line)) {
        const quote = [];
        for (; i < lines.length && /^\s*>/.test(lines[i]); i++) quote.push(lines[i].replace(/^\s*>\s?/, ''));
        if(book.kind==='guide'&&sceneBlock(quote,parent,saveClip))continue;
        const kind = /^\[!(NOTE|TIP|IMPORTANT)\]$/i.exec(quote[0])?.[1]?.toUpperCase();
        const box = element(kind ? 'aside' : 'blockquote', '', kind ? 'library-callout' : '');
        if (kind) {
          box.dataset.kind = kind.toLowerCase();
          const titles = {NOTE:tr('说明','Note'),TIP:tr('提示','Tip'),IMPORTANT:tr('重要','Important')};
          box.append(element('strong', titles[kind]));quote.shift();
        }
        inline(box, quote.join('\n'), base);parent.append(box);
      } else if (item.test(line)) {
        const open = item.exec(line), ordered = Boolean(open[2]), list = element(ordered ? 'ol' : 'ul');
        if (ordered && open[2] !== '1') list.start = Number(open[2]);
        for (let match; (match = item.exec(lines[i] || '')) && Boolean(match[2]) === ordered; i++) {
          const li = element('li');
          inline(li, match[3], base);list.append(li);
        }
        parent.append(list);
      } else {
        const paragraph = [line];i++;
        while (i < lines.length && lines[i].trim() && !block(i)) paragraph.push(lines[i++]);
        const p = element('p');inline(p, paragraph.join(' '), base);parent.append(p);
      }
    }
  }

  const format = book => ({
    md:'MD',txt:'TXT',pdf:'PDF',html:'HTML',reading:tr('深度笔记','Study notes'),
    volume:tr('全本 · '+book.toc.length+' 回','Full text · '+book.toc.length+' chapters'),
    guide:book.category==='fiction'?tr('名场面导读','Scene guide'):tr('思考导读','Reading guide'),essay:tr('实战手记','Workshop')
  })[book.kind];
  const minutes = value => value ? tr('约 '+value+' 分钟',value+' min') : '';
  const tags = book => book.tags.map(tag => '#'+tag).join('  ');
  const jumpTo = book => route(book.category,book.id);
  const clips = () => HouseState.get('bookClips') || [];
  const saved = book => (HouseState.get('bookShelf') || []).includes(key(book));
  function favorite(book, small=false, change) {
    const control=button('',()=>{
      const list=new Set(HouseState.get('bookShelf')||[]);
      if(saved(book)) list.delete(key(book)); else list.add(key(book));
      HouseState.set('bookShelf',[...list]);sync();change?.();
    },small?'wh-pin':'library-button');
    function sync(){
      const on=saved(book), label=on?tr('已收藏','Saved'):tr('加入书架','Save book');
      control.setAttribute('aria-pressed',String(on));
      control.title=label+' · '+title(book);control.setAttribute('aria-label',control.title);
      control.textContent=(on?'★':'☆')+(small?'':' '+label);
    }
    sync();return control;
  }
  function external(book){
    const text=book.provider==='catalog'?tr('查看作品资料 ↗','Book details ↗'):
      book.provider==='weread'?tr('微信读书 · 看原书 ↗','Read on WeRead ↗'):
      book.provider==='publisher'?tr('原书官网 ↗','Book website ↗'):
      book.provider==='code'?tr('配套源码 ↗','Source code ↗'):
      book.provider==='paper'?tr('阅读论文 ↗','Read paper ↗'):
      book.volume?tr('底本来源 ↗','Source edition ↗'):tr('官方文档 ↗','Documentation ↗');
    const a=link(text,book.url,'library-button wh-source');
    a.target='_blank';a.rel='noopener noreferrer';return a;
  }
  function segment(options,selected,label,select) {
    const wrap=element('div','','wh-segment');
    wrap.setAttribute('role','group');wrap.setAttribute('aria-label',label);
    for(const [id,name] of options){
      const b=button(name,()=>{selected=id;sync();select(id);},'');
      b.dataset.value=id;wrap.append(b);
    }
    function sync(){for(const b of wrap.children)b.setAttribute('aria-pressed',String(b.dataset.value===selected));}
    sync();return wrap;
  }
  const palettes=['#183751','#753d38','#2e5650','#49395f','#835631','#43536a','#394467','#41563c'];
  function jacket(book){
    const n=entries.indexOf(book), cover=element('div','','wh-cover');
    cover.style.setProperty('--binding',palettes[n%palettes.length]);
    cover.dataset.art=String(n%4);
    cover.setAttribute('aria-hidden','true');
    const short=title(book).replace(/[《》]/g,'').split(/[：:·]/)[0].trim();
    cover.append(element('span',String(n+1).padStart(2,'0')+'   /   WHALE'),element('b',short.slice(0,23)),element('i'));
    return cover;
  }
  let query='', collection='all', destination=null, lastCategory;
  function indexView(frame,category,missing){
    if(lastCategory!==category?.id){query='';collection='all';}
    lastCategory=category?.id;
    const panel=element('section','','wh-feature');
    const input=element('input','','library-search');
    input.type='search';input.placeholder=tr('搜索书名、作者、名句或正文','Title, author, quote or text');
    input.setAttribute('aria-label',input.placeholder);input.value=query;
    const bar=element('div','','wh-bar');
    const tabs=element('nav','','library-tabs');
    tabs.setAttribute('aria-label',tr('藏书分类','Library categories'));
    for(const entry of [{name:'全部',nameEn:'All',count:entries.length},...categories]){
      const tab=link(categoryName(entry),route(entry.id));
      tab.append(element('span',String(entry.count)));
      if(entry.id===category?.id)tab.setAttribute('aria-current','page');
      tabs.append(tab);
    }
    const grid=element('div','','library-grid'),notice=element('div','','library-results-status');
    notice.setAttribute('role','status');
    let display=HouseState.get('bookDisplay')||'cover';
    const views=segment([['cover',tr('封面','Covers')],['digest',tr('导览','Digest')],['list',tr('清单','List')]],display,tr('展示方式','View'),id=>{
      display=id;HouseState.set('bookDisplay',id);grid.dataset.view=id;
    });
    const shelves=segment([['all',tr('馆藏','All')],['saved',tr('我的书架','Saved')],['recent',tr('最近读过','Recent')],['clips',tr('摘录','Clips')]],
      collection,tr('我的阅读','Reading'),id=>{collection=id;fill();});
    bar.append(shelves,input,views);
    frame.append(panel,bar,tabs,notice,grid);
    if(missing)frame.append(element('p',tr('没有找到该条目，请从书库重新选择。','Choose a title from the library.')));
    const recent=()=>entries.filter(b=>reading(b).updatedAt).sort((a,b)=>reading(b).updatedAt.localeCompare(reading(a).updatedAt));
    const pool=category?entries.filter(b=>b.category===category.id):entries;
    const last=recent().find(b=>pool.includes(b)&&!reading(b).read);
    const picks=[...new Set([last,...['dragon','gu','xiyou','science','heap','three-body','sanguo'].map(id=>pool.find(b=>b.id===id)),...pool].filter(Boolean))];
    let cursor=0;
    function feature(){
      const book=picks[cursor];if(!book){panel.hidden=true;return;}
      const intro=element('div'),tools=element('div','','library-reader-tools');
      const status=book===last?tr('接着读','Continue'):book.id==='gu'?tr('读者二创','Fan verse'):book.category==='fiction'?tr('名场面','Scene notes'):tr('翻开一页','A first look');
      intro.append(element('span','WHALE  /  '+String(cursor+1).padStart(2,'0')+'     ·     '+status),
        element('h2',title(book)),element('p',HouseI18n.isEnglish()?summary(book):book.lead||summary(book)));
      const start=book===last?tr('继续阅读','Resume'):book.volume?tr('读全本','Read now'):book.kind==='guide'?tr('翻开导读','Open guide'):tr('开始阅读','Read');
      tools.append(link(start+'  →',jumpTo(book),'library-button'));
      const pick=highlights[key(book)];
      if(pick) {
        const jump=link(tr('直读 · '+pick.title,pick.en),jumpTo(book),'library-button');
        jump.onclick=()=>{destination={key:key(book),chapter:pick.chapter,block:0};};
        tools.append(jump);
      }
      if(book.url&&!book.volume)tools.append(external(book));
      if(picks.length>1)tools.append(button(tr('换一本 ↻','Next pick ↻'),()=>{cursor=(cursor+1)%picks.length;feature();}));
      intro.append(tools);
      const scenes=element('nav','','wh-bites');
      scenes.setAttribute('aria-label',tr('名场面直达','Featured scenes'));
      for(const [id,zh,en] of [['dragon','龙族 · 绘梨衣的箱子','Dragon Raja · The suitcase'],
          ['gu','蛊真人 · 逆流河','Reverend Insanity · The river'],['three-body','三体 · 暗房倒计时','Three-Body · Countdown']]){
        const b=pool.find(entry=>entry.category==='fiction'&&entry.id===id);
        if(b&&b!==book)scenes.append(link(tr(zh,en)+' ↗',jumpTo(b)));
      }
      if(scenes.childElementCount)intro.append(scenes);
      panel.replaceChildren(intro);
    }
    feature();
    function fill(){
      query=input.value;
      panel.hidden=!picks.length||!!query||collection!=='all';
      grid.replaceChildren();grid.dataset.view=display;
      let results=search(query,category?.id);
      if(collection==='saved')results=results.filter(saved);
      if(collection==='recent')results=recent().filter(b=>results.includes(b));
      const isClip=collection==='clips';
      grid.classList.toggle('wh-clips',isClip);
      if(isClip){
        for(const clip of clips()){
          const b=books.get(clip.key);
          if(!b||(category&&b.category!==category.id)||!rank(query,title(b),clip.text))continue;
          const card=element('div','','wh-clip'),jump=link(title(b)+'  →',jumpTo(b));
          jump.onclick=()=>{destination=clip;};
          if(clip.source)card.append(element('small',clip.source));
          card.append(element('p',clip.text),jump,button(tr('移除','Remove'),()=>{
            HouseState.set('bookClips',clips().filter(c=>c!==clip));fill();
          }));
          if(b.url&&!b.volume)card.append(external(b));
          grid.append(card);
        }
      } else for(const book of results){
        const tile=element('article','','wh-tile'),a=link('',jumpTo(book),'library-card');
        tile.style.setProperty('--discipline',catalog.get(book.category).color);
        const state=reading(book),text=element('div','','wh-blurb');
        const detail=[book.author||label(book),format(book),book.volume?'':minutes(book.minutes),
          state.read?tr('已读','Read'):state.updatedAt?state.progress+'%':''].filter(Boolean).join(' · ');
        const name=element('h3'),description=element('p'),meta=element('small');
        highlight(name,title(book),query);highlight(meta,detail,query);
        highlight(description,excerpt(previewText(book),query,summary(book)),query);
        text.append(name,meta,description);
        a.append(jacket(book),text);tile.append(a,favorite(book,true,()=>{if(collection==='saved')fill();}));grid.append(tile);
      }
      const count=grid.childElementCount;
      notice.textContent=(category?categoryName(category):bookTitle())+'   /   '+count+tr(isClip?' 条摘录':' 部作品',isClip?' clips':' titles');
      if(!count)grid.append(element('p',query?tr('没找到，试试更短的关键词。','Try a shorter query.'):
        isClip?tr('阅读时选中一段文字，点「摘录」就能保存在这里。','Select text while reading to save a clip.'):
        collection==='saved'?tr('点封面旁的 ☆，把喜欢的书放在这里。','Use ☆ to save a book.'):tr('这里还没有阅读记录。','Nothing to show yet.')));
    }
    input.addEventListener('input',fill);
    fill();
  }
  function renderReader(frame, book, sheet, form) {
    const header = element('header', '', 'library-reader-header');
    const heading = element('div');
    heading.append(element('h2', title(book)), element('p', summary(book)),
      element('small',[book.author,label(book),format(book),book.volume?tr('繁体原文','Traditional Chinese'):minutes(book.minutes)].filter(Boolean).join(' · ')));
    const actions = element('div', '', 'library-reader-tools');
    let font = Number(HouseState.get('bookFont')) || 17;
    font = Math.max(14, Math.min(24, font));
    const buttons = [-1,1].map(delta => {
      const size = button(delta<0?'A−':'A+', () => {
        font = Math.max(14, Math.min(24,font+delta));
        HouseState.set('bookFont',font);syncFont();
      });
      size.setAttribute('aria-label',delta<0?tr('缩小字号','Decrease font size'):tr('放大字号','Increase font size'));
      return size;
    });
    function syncFont() {
      frame.style.setProperty('--reading-size',font+'px');
      buttons[0].disabled = font <= 14;buttons[1].disabled = font >= 24;
    }
    const themes=[['paper',tr('暖纸','Paper')],['leaf',tr('青瓷','Jade')],['mist',tr('雾蓝','Mist')],['rose',tr('藕粉','Rose')],['night',tr('夜航','Night')]];
    const styles=[['classic',tr('书卷','Serif')],['clean',tr('清晰','Sans')],['wide',tr('宽屏','Wide')]];
    function paint(id){
      sheet.dataset.paper=id;sheet.classList.toggle('library-night',id==='night');
    }
    function typeset(id){frame.dataset.type=id;}
    const paper=HouseState.get('bookTheme')||'paper';
    const face=HouseState.get('bookStyle')||(book.volume||book.kind==='guide'?'classic':'clean');
    paint(paper);typeset(face);syncFont();
    const settings=element('details','','wh-settings');
    settings.open=true;
    const swatches=segment(themes,paper,tr('纸张颜色','Page color'),id=>{HouseState.set('bookTheme',id);paint(id);});
    swatches.classList.add('wh-colors');
    const spacing=segment([['1.65',tr('紧凑','Close')],['1.95',tr('标准','Normal')],['2.3',tr('舒展','Airy')]],
      HouseState.get('bookLeading')||'1.95',tr('行距','Line spacing'),val=>{
        HouseState.set('bookLeading',val);frame.style.setProperty('--leading',val);
      });
    frame.style.setProperty('--leading',HouseState.get('bookLeading')||'1.95');
    const styleTools=element('div','','library-reader-tools');
    styleTools.append(swatches,segment(styles,face,tr('排版','Text style'),id=>{HouseState.set('bookStyle',id);typeset(id);}),spacing,...buttons);
    settings.append(element('summary',tr('阅读设置','Reading settings')),styleTools);
    actions.append(favorite(book));
    const pick=highlights[key(book)];
    let readScene;
    if(pick){
      readScene=button(tr('第'+(pick.chapter+1)+'回 · '+pick.title,'Ch. '+(pick.chapter+1)+' · '+pick.en),()=>turn(pick.chapter,true));
      readScene.disabled=true;actions.append(readScene);
    }
    header.append(heading,actions);
    const originals=element('div','','library-originals');
    if(book.url){
      originals.append(external(book));
      if(book.kind==='guide') originals.append(element('small',book.provider==='catalog'?
        tr('平台当前提供作品资料，未确认可读全文。','Listing only. Full text unavailable here.'):
        tr('本站为原创导读，原书需联网，部分章节可能需登录或付费。','Original guide here. Reading online may require sign-in or purchase.')));
    }
    for (const original of book.originals) {
      const name = original.kind.toUpperCase();
      const a = link(tr('📖 打开原书 '+name,'📖 Open original '+name),original.path,'library-button');
      a.target = '_blank';a.rel = 'noopener noreferrer';originals.append(a);
    }
    const progress = element('progress', '', 'library-progress');
    progress.max = 100;progress.value = reading(book).progress || 0;
    progress.setAttribute('aria-label',tr('阅读进度','Reading progress'));
    const toolbar = sheet.querySelector('.sheet-top');
    const resize = new ResizeObserver(() => {
      frame.style.setProperty('--library-toolbar-height',toolbar.offsetHeight+'px');
    });
    resize.observe(toolbar);
    const layout = element('div', '', 'library-reader-layout'), article = element('article', '', 'library-prose');
    const prose=element('div','','wh-text'), pager=element('div','','wh-pager');
    const mark=destination?.key===key(book)?destination:null;destination=null;
    const start=reading(book);
    let chapter=Math.max(0,Math.min(book.toc.length-1,mark?.chapter??start.chapter??0));
    let chooser,pagesData,closed=false,ready=false;
    const toc=element('nav','','library-toc');
    toc.setAttribute('aria-label',tr('章节目录','Contents'));
    toc.append(element('strong',tr('章节目录','Contents')));
    function jump(node,offset=0){
      if(!node)return;
      const y=node.getBoundingClientRect().top-sheet.getBoundingClientRect().top+sheet.scrollTop;
      sheet.scrollTop=y-toolbar.offsetHeight-progress.offsetHeight-14+offset;
    }
    const navButtons=book.toc.map((section,i)=>{
      const b=button(section.title,()=>{
        if(book.volume){if(pagesData)turn(i,true);}
        else jump(document.getElementById('library-'+section.id));
      },'library-toc-link');
      b.dataset.level=section.level;toc.append(b);return b;
    });
    function turn(i,move){
      chapter=i;if(chooser)chooser.value=String(i);
      prose.replaceChildren(element('h2',book.toc[i].title));
      for(const p of pagesData[i].split(/\n\s*\n/))prose.append(element('p',p));
      const prev=button(tr('← 上一回','← Previous'),()=>turn(i-1,true));
      const next=button(tr('下一回 →','Next →'),()=>turn(i+1,true));
      prev.disabled=i===0;next.disabled=i===pagesData.length-1;
      pager.replaceChildren(prev,element('small',(i+1)+' / '+pagesData.length),next);
      navButtons.forEach((b,j)=>b.toggleAttribute('aria-current',i===j));
      toc.scrollTop=navButtons[i].offsetTop-toc.clientHeight/3;
      if(move){jump(prose);update();}
    }
    function mount(){
      if(closed)return;
      if(book.volume){
        pagesData=window.HouseVolumes[key(book)];turn(chapter,false);
        if(readScene&&pagesData[pick.chapter])readScene.disabled=false;
        const find=element('input','','library-search');
        const fold=window.HouseHanSearch||((s)=>s);
        let index;
        find.type='search';find.placeholder=tr('查全书原文（简繁皆可）','Search this book (simplified or traditional)');
        find.setAttribute('aria-label',find.placeholder);
        const hits=element('div','','wh-hits');
        find.oninput=()=>{
          hits.replaceChildren();
          const q=find.value.trim();if(!q)return;
          index ||= pagesData.map(fold);
          const needle=fold(q);
          index.forEach((body,i)=>{
            const pos=body.indexOf(needle);if(pos===-1)return;
            const original=pagesData[i], match=original.slice(pos,pos+q.length);
            const b=button('',()=>{
              turn(i,false);
              const node=Array.from(prose.children).find(p=>p.tagName==='P'&&p.textContent.includes(match));
              if(node){const text=node.textContent;node.replaceChildren();highlight(node,text,match);}
              jump(node?.querySelector('mark')||node||prose);update();
            },'library-toc-link');
            highlight(b,(i+1)+' · '+original.slice(Math.max(0,pos-12),pos+q.length+18),match);hits.append(b);
          });
          if(!hits.childElementCount)hits.textContent=tr('没找到，试试更短的词。','No matches. Try a shorter phrase.');
        };
        chooser=element('select','','library-button');
        chooser.setAttribute('aria-label',tr('跳至章节','Jump to chapter'));
        book.toc.forEach((section,i)=>chooser.add(new Option(section.title,String(i))));
        chooser.value=String(chapter);
        chooser.onchange=()=>turn(Number(chooser.value),true);
        const searchBar=element('div','','wh-find');
        searchBar.append(chooser,find,hits);layout.before(searchBar);
      }else markdown(prose,book,saveClip);
      ready=true;
      if(mark){
        const node=(mark.block===-1?article.querySelector('.wh-quotation'):prose.children[mark.block])||prose;
        if(node.matches('details.wh-scene'))node.open=true;
        jump(node);node.classList.add('wh-marked');
      }else if(start.block!=null&&prose.children[start.block]){
        const target=prose.children[start.block];jump(target,target.offsetHeight*(start.fraction||0));
      }else if(book.volume&&chapter)jump(prose);
      saveReading({chapter:book.volume?chapter:undefined,progress:start.progress||0});
    }
    if(book.toc.length)layout.append(toc);
    if(book.quote&&!book.volume){
      const quote=element('blockquote','','wh-quotation');
      const keep=button(tr('摘录原句','Save quote'),()=>{
        saveClip(book.quote,-1);keep.textContent=tr('已摘录 ✓','Saved ✓');
      });
      quote.append(element('span',book.quote),element('cite','— '+book.author+'  ·  '+book.title),keep);
      article.append(quote);
    }
    if(!book.volume)pager.hidden=true;
    article.prepend(prose,pager);
    layout.append(article);
    frame.append(progress,header,originals,settings,layout);
    function saveClip(text,block){
      const scene=prose.children[block];
      const source=scene?.matches('.wh-scene')?scene.querySelector('small').textContent:undefined;
      if(!clips().some(c=>c.key===key(book)&&c.text===text&&c.chapter===chapter))
        HouseState.set('bookClips',[{key:key(book),chapter,block,text,source},...clips()]);
      feedback(tr('已摘录 ✓','Saved ✓'));
    }
    const clipButton=button(tr('摘录','Clip'),()=>{
      const sel=window.getSelection();
      const quote=article.querySelector('.wh-quotation span');
      const isQuote=quote?.contains(sel.anchorNode)&&quote.contains(sel.focusNode);
      if(!sel.rangeCount||sel.isCollapsed||(!isQuote&&(!prose.contains(sel.anchorNode)||!prose.contains(sel.focusNode)))){
        feedback(tr('请先选中正文','Select text first'));return;
      }
      const range=sel.getRangeAt(0),text=sel.toString().trim();
      if(!text)return;
      if(text.length>600){feedback(tr('最多 600 字','Max 600'));return;}
      const block=Array.from(prose.children).findIndex(p=>p.contains(range.startContainer));
      saveClip(text,isQuote?-1:Math.max(0,block));
      sel.removeAllRanges();
    });
    clipButton.title=tr('选中正文后点此保存到摘录','Select text and click to save');
    clipButton.onmousedown=e=>e.preventDefault();
    let reset;
    function feedback(text){
      clipButton.textContent=text;clearTimeout(reset);
      reset=setTimeout(()=>clipButton.textContent=tr('摘录','Clip'),1700);
    }
    const home=button(tr('书库','Library'),()=>{location.hash=route();});
    // Move the existing controls into a floating palette without scrolling away from the passage.
    const palette=element('div','','wh-palette');
    palette.hidden=true;
    function closePalette(){
      if(palette.hidden)return;
      palette.hidden=true;settings.append(styleTools);settings.style.minHeight='';
      top.setAttribute('aria-expanded','false');
    }
    const top=button(tr('排版','Text'),()=>{
      if(!palette.hidden){closePalette();return;}
      settings.style.minHeight=settings.offsetHeight+'px';
      palette.append(styleTools);palette.hidden=false;top.setAttribute('aria-expanded','true');
    });
    top.setAttribute('aria-expanded','false');
    const outside=e=>{if(!palette.contains(e.target)&&!top.contains(e.target))closePalette();};
    const escape=e=>{if(e.key==='Escape'&&!palette.hidden){e.stopPropagation();closePalette();top.focus();}};
    sheet.addEventListener('pointerdown',outside,true);
    window.addEventListener('keydown',escape,true);
    toolbar.append(palette);
    const quick=element('div','','wh-quick');quick.append(home,clipButton,top);
    toolbar.insertBefore(quick,toolbar.querySelector('button'));
    const foot = element('footer', '', 'library-reading-footer');
    if(book.url&&book.kind==='guide')foot.append(external(book));
    const literary=book.volume||book.kind==='guide';
    const reactions = literary ? [
      tr('把最想讲给朋友听的那一句，留在摘录里吧。','Save one line to share with a friend.'),
      tr('过些日子再读一遍，也许会喜欢上不同的段落。','A different passage may find you next time.')
    ] : [
      tr('先试一个最小例子，再改一项输入。','Try the smallest example, then change one input.'),
      tr('把没验证的假设留在笔记里，下次还能接着读。','Write down the untested assumptions for next time.'),
    ];
    const names = [tr('幼年大肥鱼','Child'),tr('青少年大肥鱼','Teen')];
    const voices = element('details', '', 'library-voices');
    voices.append(element('summary',tr('大肥鱼读后感','Whale’s reading notes')));
    const list = element('dl');
    const selected = ['child-happy','teen-melancholy'].indexOf(form);
    [selected,0,1].filter((v,i,all)=>v>=0&&all.indexOf(v)===i).forEach(i => {
      list.append(element('dt',names[i]),element('dd',HouseI18n.isEnglish()?reactions[i]:(book.reactions[i]||reactions[i])));
    });
    voices.append(list);foot.append(voices);
    const read = button('', () => {
      const current = reading(book);
      saveReading({read:!current.read});
      showRead();
    });
    function showRead() {
      const active = Boolean(reading(book).read);
      read.textContent = active ? tr('✓ 已读 · 撤销','✓ Read · Undo') : tr('标记为已读','Mark as read');
      read.setAttribute('aria-pressed',String(active));
    }
    const pinned=literary?[
      {pinned:true,text:tr('哪一页让你停下来多读了一次？','Which page made you pause?')},
      {pinned:true,text:tr('留一句给下次翻开这本书的自己。','Write a line to your future self.')}
    ]:[
      {pinned:true,text:tr('屋主 · 先试着用一句自己的话复述本篇的结论。','Host · Restate the main result in your own words.')},
      {pinned:true,text:tr('屋主 · 记下一个适用条件，再给出一个条件失效的反例。','Host · Record one assumption and a counterexample when it fails.')},
    ];
    showRead();
    foot.append(read);
    const discussion=HouseMessages.mount(foot,'book/'+key(book),pinned);
    actions.append(button(tr('书友留言','Discuss'),()=>jump(discussion)));
    const siblings = entries.filter(item=>item.category===book.category);
    const position = siblings.indexOf(book), sequencer = element('nav','','library-sequence');
    sequencer.setAttribute('aria-label',tr('同分类连续阅读','Continue in this category'));
    const previous = siblings[position-1], next = siblings[position+1];
    if (previous) sequencer.append(link(tr('← 上一篇：','← Previous: ')+title(previous),route(previous.category,previous.id)));
    if (next) sequencer.append(link(tr('下一篇：','Next: ')+title(next)+' →',route(next.category,next.id)));
    foot.append(sequencer);article.append(foot);
    let timer,pending;
    function saveReading(patch){
      HouseState.set('bookReading',{...HouseState.get('bookReading'),[key(book)]:{...reading(book),...patch,updatedAt:new Date().toISOString()}});
    }
    function flush(){
      clearTimeout(timer);
      if(!pending)return;
      saveReading(pending);pending=null;
    }
    function update(){
      if(!ready)return;
      const line=sheet.getBoundingClientRect().top+toolbar.offsetHeight+progress.offsetHeight+14;
      const span=Math.max(prose.scrollHeight-sheet.clientHeight+toolbar.offsetHeight+24,1);
      const ratio=Math.min(1,Math.max(0,(line-prose.getBoundingClientRect().top)/span));
      const value=book.volume?Math.floor(100*(chapter+ratio)/pagesData.length):Math.round(100*ratio);
      progress.value=value;
      let block=null,fraction=0;
      if(line>=prose.getBoundingClientRect().top){
        const nodes=prose.children;
        let lo=0,hi=nodes.length-1;
        while(lo<hi){
          const mid=(lo+hi+1)>>1;
          if(nodes[mid].getBoundingClientRect().top<=line)lo=mid;else hi=mid-1;
        }
        if(nodes[lo]){
          const rect=nodes[lo].getBoundingClientRect();block=lo;
          fraction=Math.min(1,(line-rect.top)/Math.max(1,rect.height));
        }
      }
      pending={block,fraction,progress:Math.max(value,pending?.progress||0,reading(book).progress||0)};
      if(book.volume)pending.chapter=chapter;
      clearTimeout(timer);timer=setTimeout(flush,250);
    }
    let script;
    function load(){
      if(!book.volume||window.HouseVolumes?.[key(book)]){mount();return;}
      prose.textContent=tr('正在翻开书页…','Opening…');
      script=document.createElement('script');script.src=book.volume;
      script.onload=()=>{script.remove();mount();};
      script.onerror=()=>{
        script.remove();prose.replaceChildren(element('p',tr('正文未载入，请检查书库同步文件。','Volume missing. Check the synced files.')),button(tr('重试','Retry'),load));
      };
      document.head.append(script);
    }
    load();
    sheet.addEventListener('scroll',update,{passive:true});
    window.addEventListener('pagehide',flush);
    return ()=>{
      closed=true;resize.disconnect();quick.remove();clearTimeout(reset);
      palette.remove();sheet.removeEventListener('pointerdown',outside,true);
      window.removeEventListener('keydown',escape,true);
      if(script){script.onload=script.onerror=null;script.remove();}
      sheet.removeEventListener('scroll',update);
      window.removeEventListener('pagehide',flush);flush();
    };
  }
  function render(parent, sheet, {category, id, form, view='books', notes}) {
    const frame = element('section', '', 'library-frame');
    const rail = element('nav','','library-crumbs');
    rail.setAttribute('aria-label',tr('书房导航','Study navigation'));
    rail.append(link(tr('← 回到书房','← Back to study'),'#/study'));
    if(category==='fastapi'){category='distributed-systems';id=undefined;}
    if(category==='cs-books'&&id==='01-ddia')category='distributed-systems';
    const group = catalog.get(category), book = id ? books.get(category+'/'+id) : null;
    if (group) rail.append(link(categoryName(group),route(group.id)));
    const modes = element('nav','','library-modes');
    modes.setAttribute('aria-label',tr('书房内容','Study collections'));
    for(const [name,text,href] of [['books',bookTitle(),route()],['articles',tr('原创文章','Original articles'),'#/study/desk'],
      ['notes',tr('书摘与影评','Book & film notes'),'#/study/book-notes']]){
      const a=link(text,href);
      if(name===view)a.setAttribute('aria-current','page');
      modes.append(a);
    }
    frame.append(rail,modes);parent.append(frame);
    sheet.classList.add('library-sheet');
    let release;
    if (book) release = renderReader(frame, book, sheet, form);
    else if (view === 'articles') {
      frame.append(element('h2',tr('原创文章','Original articles')));
      HouseArticles.renderIndex(frame);
    } else if (view === 'notes') {
      frame.append(element('h2',tr('书摘与影评','Book & film notes')));
      notes(frame);
    } else indexView(frame,group,Boolean(id||category&&!group));
    return {book, cleanup() {release?.();delete sheet.dataset.paper;sheet.classList.remove('library-sheet','library-night');}};
  }
  return {categories, entries, books, route, title, summary, label, search, sourceText, rank, excerpt, highlight,
    element, link, button, codeBlock, reading, render, bookTitle};
})();
