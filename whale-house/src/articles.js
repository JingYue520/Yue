// Early structured blog article registry & lightweight Markdown renderer for Whale House.
// Supports shareable #/study/desk/<slug> links, tags, reading time, code blocks, and 3-stage whispers.
window.HouseArticles = (() => {
  const articles = [
    {
      slug: 'design',
      title: '为什么做一间可以走进去的小屋',
      titleEn: 'Why build a house you can walk into?',
      summaryEn: 'How the sections of a blog became rooms, with articles and memories tucked into the objects inside.' ,
      categoryEn: 'Building journal',
      date: '2026-12-13',
      category: '建屋手记',
      summary: '把个人博客的栏目变成一栋房子，让文章和记忆住进可以触摸的物件。',
      tags: ['Three.js', '个人博客', '空间叙事'],
      readMinutes: 3,
      art: 'note',
      whispers: {
        'child-happy': '把文章藏进抽屉和房间里，就像玩寻宝游戏一样好玩！',
        'teen-melancholy': '比起冷冰冰的列表，还是有一盏暖灯的小屋更让人愿意多待一会儿。',
      },
      markdown: [
        '想认识一个人，可以看看他把什么放在伸手就能拿到的地方。',
        '这间小屋从一个很小的想法开始：把个人博客的栏目抽象成一座可以走进去的复式房屋，让每一段记忆和每一篇文章都住进对应的物件里。',
        '## 一房一风格，但住着像同一个家',
        '- **客厅与玄关**：云白微水泥与卡拉拉大理石轻奢 Loft，抽屉里收着成长拍立得、明信片与旧票根。',
        '- **半露天阳台**：可以躺进木质摇椅切换晴昼、黄昏、银河星空与微雨。',
        '- **烟火厨房**：从客厅透过玻璃移门望见的陶土炖锅，推门进来就是完全一致的 1:1 实景，掀开锅盖就能看最爱的美食图鉴。',
        '> “房子有生活气息，大肥鱼有自己的性格，每件值得探索的物品都藏着你的故事。”',
        '## 纯离线也能跑的 3D 小宇宙',
        '```js\n// 双击 index.html 直接在浏览器里推门逛屋\nconst house = createHouseScene(canvas, pins, onVisit, onState);\n```',
        '书房用来读长文，造物间摆放做过的项目，走廊西侧的履历馆让初次见面的客人更快找到联系名片。',
      ].join('\n\n'),
    },
    {
      slug:'offline-house',title:'双击也能开门：鲸居的离线路径',date:'2026-12-14',category:'工程笔记',
      titleEn:'Double-click to come in',summaryEn:'Two routes into the same GLB parser, and how the rooms share resources.',categoryEn:'Engineering notes',
      summary:'从 GLB 的两条读取路径，到模型解析和房间资源共用的边界。',
      tags:['JavaScript','离线运行','Three.js'],art:'plan',readMinutes:2,
      whispers:{'child-happy':'坐火车没信号也可以开门了！','teen-melancholy':'随时能回去的地方，访问起来也应该简单。'},
      markdown:[
        '鲸居的目标之一是把整个网站保存成一个文件夹，双击入口就能看。浏览器对本地文件的限制意味着这一模式需要一条专门的资源入口。',
        '## 模型进入场景之前','1. HTTP 下读取本地服务提供的 GLB。\n2. 直接打开时使用随模型发布的经典脚本。\n3. 汇入同一个解析器，按角色配置创建渲染对象。',
        '> 离线验收从干净的浏览器配置开始，避免把浏览器缓存当成项目依赖。',
        '## 共享资产与房间缓存','- 全局保留可复用的材质与贴图。\n- 房间淘汰时释放该房间专属的资源。\n- 首次打开和重返房间都需检查。',
        '```js\nconst local = location.protocol === "file:";\nconst bytes = local ? readEmbeddedModel() : fetchModel();\n\n// 两条路径都交给同一个解析器\nreturn parseModel(await bytes);\n```'
      ].join('\n\n')
    },
    {
      slug:'weather-window',title:'给窗户一个共同的天气',date:'2026-12-15',category:'工程笔记',
      titleEn:'Giving every window the same weather',summaryEn:'The same rain falls outside the study, workshop and north corridor, while each room keeps its own lighting.',categoryEn:'Engineering notes',
      summary:'让书房、工作台和北走廊尽头共享同一场雨，同时保留每间房自己的室内开关。',
      tags:['Three.js','光照','空间叙事'],art:'land',readMinutes:2,
      whispers:{'child-happy':'从不同房间数玻璃上的雨珠！','teen-melancholy':'换一扇窗，窗外还是刚才的雨。'},
      markdown:[
        '同一场雨应该能从不同窗户看见。把天气提炼为全屋状态之后，窗玻璃、窗口漫射光和背景色都可以从同一个值取样。',
        '## 一扇窗的四种时间','- 晴昼显示浅云与窗边微尘。\n- 黄昏用暖色改变入射光。\n- 夜景让远处城市灯光留在窗外。\n- 微雨显示玻璃雨痕并减弱直射光。',
        '> 三档灯光控制室内灯具，窗户仍然保留当时的天色。',
        '书房的灯带和造物间的工作灯由各自的面板保存状态，回房时恢复上次离开时的光线。'
      ].join('\n\n')
    }
  ];

  const tr = (zh,en) => window.HouseI18n?.pick(zh,en) || zh;
  const tagName = tag => tr(tag, {'个人博客':'Personal blog','空间叙事':'Spatial storytelling','离线运行':'Offline','光照':'Lighting'}[tag]);
  const categoryName = value => tr(value,articles.find(a=>a.category===value)?.categoryEn);
  function list() { return articles; }
  function bySlug(slug) { return articles.find(a => a.slug === slug) || null; }

  function renderInline(text) {
    const frag = document.createDocumentFragment();
    const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
    for (const part of parts) {
      if (!part) continue;
      if (part.startsWith('`') && part.endsWith('`')) {
        const c = document.createElement('code');
        c.textContent = part.slice(1, -1);
        frag.append(c);
      } else if (part.startsWith('**') && part.endsWith('**')) {
        const b = document.createElement('strong');
        b.textContent = part.slice(2, -2);
        frag.append(b);
      } else {
        frag.append(document.createTextNode(part));
      }
    }
    return frag;
  }

  function renderArticle(container, slug, form = 'child-happy') {
    const art = bySlug(slug);
    if (!art) return false;

    const wrap = document.createElement('article');
    wrap.className = 'wh-article';

    const meta = document.createElement('div');
    meta.className = 'wh-article-meta';
    meta.innerHTML = `<span>${categoryName(art.category)}</span><span>${art.date}</span><span>${tr('约 '+art.readMinutes+' 分钟阅读',art.readMinutes+' min read')}</span>`;
    wrap.append(meta);

    if (art.tags?.length) {
      const tags = document.createElement('div');
      tags.className = 'wh-article-tags';
      for (const t of art.tags) {
        const s = document.createElement('span');
        s.textContent = '#' + t;
        tags.append(s);
      }
      wrap.append(tags);
    }

    const blocks = art.markdown.match(/^```[^\n]*\n[\s\S]*?^```[ \t]*$|(?:(?!^```)[^\n]+(?:\n(?!\n|^```)|$))+/gm) || [];
    for (const block of blocks) {
      if (block.startsWith('```')) {
        const pre = document.createElement('pre');
        const code = document.createElement('code');
        code.textContent = block.replace(/^```[^\n]*\n?/, '').replace(/\n?```$/, '');
        pre.append(code);
        wrap.append(pre);
      } else if (block.startsWith('## ')) {
        const h = document.createElement('h3');
        h.textContent = block.slice(3);
        wrap.append(h);
      } else if (block.startsWith('> ')) {
        const q = document.createElement('blockquote');
        q.append(renderInline(block.slice(2)));
        wrap.append(q);
      } else if (/^(?:- |\d+\. )/.test(block)) {
        const ul = document.createElement(block.startsWith('- ')?'ul':'ol');
        for (const line of block.trimEnd().split('\n')) {
          const match=line.match(/^(?:- |\d+\. )(.+)$/);
          if (!match) continue;
          const li = document.createElement('li');
          li.append(renderInline(match[1]));
          ul.append(li);
        }
        wrap.append(ul);
      } else {
        const p = document.createElement('p');
        p.append(renderInline(block));
        wrap.append(p);
      }
    }

    const whisper = art.whispers?.[form] || art.whispers?.['child-happy'];
    if (whisper) {
      const w = document.createElement('div');
      w.className = 'wh-stage-whisper';
      const stageLabel = form === 'child-happy' ? '幼年大肥鱼' : '青少年大肥鱼';
      w.innerHTML = `<strong>🐟 ${stageLabel}读后感：</strong><span>${whisper}</span>`;
      wrap.append(w);
    }

    const state=window.HouseState;
    state.set('articleReading',{...state.get('articleReading'),[slug]:state.get('articleReading')?.[slug]||'opened'});
    const mark=document.createElement('button');mark.type='button';mark.className='blog-control';
    function refresh(){
      const read=state.get('articleReading')?.[slug]==='read';
      mark.textContent=read?tr('已读 · 取消标记','Read · Undo'):tr('标记为已读','Mark as read');
      mark.setAttribute('aria-pressed',String(read));
    }
    mark.onclick=()=>{
      const progress=state.get('articleReading');
      state.set('articleReading',{...progress,[slug]:progress?.[slug]==='read'?'opened':'read'});refresh();
    };
    refresh();wrap.append(mark);
    HouseMessages.mount(wrap, "article/" + art.slug);
    container.append(wrap);
    return true;
  }

  const filters={query:'',category:'',tag:''};
  function renderIndex(container){
    const make=(tag,text)=>{const el=document.createElement(tag);el.textContent=text||'';return el;};
    const tools=make('div'),results=make('div'),count=make('p');
    tools.className='blog-filters';results.className='blog-grid';count.className='blog-caption';count.setAttribute('role','status');
    const query=make('input');query.type='search';query.placeholder=tr('搜索标题、摘要或正文','Search titles, summaries or text');query.value=filters.query;
    const category=make('select'),tag=make('select');
    for(const [select,all,items,key] of [[category,tr('全部分类','All categories'),articles.map(a=>a.category),'category'],[tag,tr('全部标签','All tags'),articles.flatMap(a=>a.tags),'tag']]){
      for(const value of ['',...new Set(items)]){const option=make('option',value?(key==='tag'?tagName(value):categoryName(value)):all);option.value=value;select.append(option);}
      select.value=filters[key];
    }
    for(const [text,input] of [[tr('搜索文章','Search articles'),query],[tr('分类','Category'),category],[tr('标签','Tag'),tag]]){
      const label=make('label',text);label.append(input);tools.append(label);
    }
    function apply(){
      Object.assign(filters,{query:query.value,category:category.value,tag:tag.value});
      const text=filters.query.trim().toLocaleLowerCase();
      const matches=articles.filter(a=>(!filters.category||a.category===filters.category)&&(!filters.tag||a.tags.includes(filters.tag))&&
        (!text||[a.title,a.titleEn,a.summary,a.summaryEn,a.markdown,...a.tags,...a.tags.map(tagName)].join(' ').toLocaleLowerCase().includes(text)));
      count.textContent=matches.length+tr(' 篇文章',matches.length===1?' article':' articles');
      results.replaceChildren();
      for(const a of matches){
        const card=make('article'),link=make('a',tr(a.title,a.titleEn));
        card.className='blog-card';
        link.href='#/study/desk/'+encodeURIComponent(a.slug);
        const heading=make('h3');heading.append(link);
        const status=window.HouseState?.get('articleReading')?.[a.slug];
        card.append(make('small',[categoryName(a.category),a.date,status==='read'?tr('已读','Read'):status==='opened'?tr('读过一部分','In progress'):null].filter(Boolean).join(' · ')),
          heading,make('p',tr(a.summary,a.summaryEn)),make('small',a.tags.map(v=>'#'+tagName(v)).join(' · ')));
        results.append(card);
      }
      if(!matches.length)results.append(make('p',tr('没有找到匹配的文章。','No matching articles.')));
    }
    tools.addEventListener('input',apply);tools.addEventListener('change',apply);
    container.append(tools,count,results);apply();
  }

  return { list, bySlug, renderArticle,renderIndex };
})();
