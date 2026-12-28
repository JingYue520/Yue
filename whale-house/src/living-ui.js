// Bespoke interactive UI renderers for the upgraded Living Room facilities:
// polaroid (成长拍立得相册), postcard (风景明信片), tickets (旧物票根匣),
// tv (遥控换台小电视), drinks (酒柜饮品图鉴), wallflip (画框3D翻背), guestbook (茶几便利贴留言簿).
window.HouseLivingUI = (() => {
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function makeImg(src, fallbackArt, alt, scene) {
    const img = el('img');
    img.alt = alt || '';
    if(fallbackArt==='portrait'&&!src)img.dataset.housePortrait='';
    const fallback = () => {
      img.onerror = null;
      img.src = (fallbackArt === 'portrait' && scene?.portrait?.()) || houseArt(fallbackArt === 'portrait' ? 'whale' : (fallbackArt || 'album')).toDataURL();
    };
    if (src) {
      img.onerror = fallback;
      img.src = src;
    } else {
      fallback();
    }
    return img;
  }

  const stageLabel = {
    'child-happy': '幼年 · 开心的大肥鱼悄悄说',
    'teen-melancholy': '青少年 · 安静的大肥鱼低声说',
  };
  const stageLabelEn={'child-happy':'The young whale','teen-melancholy':'The teenage whale'};

  function renderPolaroid(body, item, ctx) {
    const photos = item.photos || [];
    if (!photos.length) return false;
    let index = 0, flipped = false;

    const wrap = el('div', 'lv-polaroid-wrap');
    const stage = el('div', 'lv-flip-stage');
    const card = el('div', 'lv-flip-card');
    const front = el('div', 'lv-flip-face lv-polaroid-front');
    const back = el('div', 'lv-flip-face lv-polaroid-back');
    card.append(front, back);
    stage.append(card);

    const nav = el('div', 'lv-bar');
    const prevBtn = el('button', 'lv-btn', '← 上一张');
    const flipBtn = el('button', 'lv-btn lv-btn-accent', '🔄 翻看背面回忆');
    const nextBtn = el('button', 'lv-btn', '下一张 →');
    const counter = el('span', 'lv-counter');
    nav.append(prevBtn, flipBtn, nextBtn, counter);

    const thumbs = el('div', 'lv-thumbs');
    const sameYear = photos.every(photo => photo.year === photos[0].year);
    wrap.append(stage, nav, thumbs);
    if (item.body?.length) wrap.append(el('p', 'lv-tip', item.body[0]));
    body.append(wrap);

    function draw() {
      const p = photos[index];
      card.classList.toggle('flipped', flipped);
      flipBtn.textContent = flipped ? '🔄 翻回正面照片' : '🔄 翻看背面回忆';
      counter.textContent = `${index + 1} / ${photos.length}`;

      front.replaceChildren();
      const frame = el('div', 'lv-photo-frame');
      frame.append(makeImg(p.image, p.art, p.title, ctx.scene));
      const cap = el('div', 'lv-polaroid-cap');
      cap.append(el('strong', null, p.title), el('span', null, `${p.year} · ${p.place}`));
      front.append(frame, cap);

      back.replaceChildren();
      back.append(
        el('div', 'lv-back-stamp', `${p.year} · ${p.place}`),
        el('h3', 'lv-back-title', p.title),
        el('p', 'lv-back-note', p.note)
      );
      const form = ctx.form || 'child-happy';
      const whisper = p.whispers?.[form] || p.whispers?.['child-happy'];
      if (whisper) {
        const wb = el('div', 'lv-whisper');
        wb.append(el('span', 'lv-whisper-tag', stageLabel[form] || '大肥鱼悄悄说'), el('p', null, `“${whisper}”`));
        back.append(wb);
      }

      thumbs.replaceChildren();
      photos.forEach((ph, i) => {
        const tb = el('button', 'lv-thumb' + (i === index ? ' active' : ''));
        tb.append(makeImg(ph.image, ph.art, ph.title, ctx.scene), el('span', null, sameYear ? ph.title : ph.year));
        tb.onclick = () => {
          index = i; flipped = false;
          window.HouseAudio?.play('page');
          draw();
        };
        thumbs.append(tb);
      });
    }

    const toggleFlip = () => {
      flipped = !flipped;
      window.HouseAudio?.play('page');
      draw();
    };
    card.onclick = toggleFlip;
    flipBtn.onclick = toggleFlip;
    prevBtn.onclick = () => { index = (index - 1 + photos.length) % photos.length; flipped = false; window.HouseAudio?.play('page'); draw(); };
    nextBtn.onclick = () => { index = (index + 1) % photos.length; flipped = false; window.HouseAudio?.play('page'); draw(); };
    draw();
    return true;
  }

  function renderPostcards(body, item, ctx) {
    const cards = item.cards || [];
    if (!cards.length) return false;
    let index = 0;

    const wrap = el('div', 'lv-postcard-wrap');
    const cardBox = el('div', 'lv-postcard');
    const nav = el('div', 'lv-bar');
    const prevBtn = el('button', 'lv-btn', '← 上一张明信片');
    const nextBtn = el('button', 'lv-btn', '下一张明信片 →');
    const counter = el('span', 'lv-counter');
    nav.append(prevBtn, nextBtn, counter);
    wrap.append(cardBox);
    if (cards.length > 1) wrap.append(nav);
    body.append(wrap);

    function draw() {
      const c = cards[index];
      counter.textContent = `${index + 1} / ${cards.length}`;
      cardBox.replaceChildren();
      const left = el('div', 'lv-pc-art');
      left.append(makeImg(c.image, c.art, c.title, ctx.scene));
      const right = el('div', 'lv-pc-info');
      const stamp = el('div', 'lv-postmark');
      stamp.append(el('span', 'lv-pm-top', c.stamp || 'WHALE POST'), el('span', 'lv-pm-date', c.date || ''));
      right.append(
        stamp,
        el('div', 'lv-pc-city', `📍 ${c.city}`),
        el('h3', null, c.title),
        el('p', null, c.note)
      );
      cardBox.append(left, right);
    }

    prevBtn.onclick = () => { index = (index - 1 + cards.length) % cards.length; window.HouseAudio?.play('page'); draw(); };
    nextBtn.onclick = () => { index = (index + 1) % cards.length; window.HouseAudio?.play('page'); draw(); };
    draw();
    return true;
  }

  function renderTickets(body, item) {
    const stubs = item.stubs || [];
    if (!stubs.length) return false;
    const list = el('div', 'lv-ticket-list');
    for (const s of stubs) {
      const card = el('div', 'lv-ticket');
      const left = el('div', 'lv-tk-main');
      if (s.image) {
        const link = el('a', 'lv-tk-photo');
        link.href = s.image;
        link.target = '_blank';
        link.rel = 'noopener';
        link.title = HouseI18n.pick('打开大图', 'Open full photo');
        link.append(makeImg(s.image, 'album', s.title));
        left.append(link);
      }
      left.append(
        el('span', 'lv-tk-kind', s.kind),
        el('h3', null, s.title),
        el('div', 'lv-tk-meta', `${s.date}  ·  ${s.meta}`),
        el('p', null, s.note)
      );
      const stub = el('div', 'lv-tk-stub');
      stub.append(el('span', 'lv-tk-code', s.code), el('div', 'lv-tk-bars'));
      card.append(left, stub);
      list.append(card);
    }
    body.append(list);
    return true;
  }

  function renderTV(body, item) {
    const channels = item.channels || [];
    if (!channels.length) return false;
    let chIdx = 0;

    const wrap = el('div', 'lv-tv-wrap');
    const screen = el('div', 'lv-tv-screen');
    const bezelTop = el('div', 'lv-tv-top');
    const screenBody = el('div', 'lv-tv-content');
    const staticOverlay = el('div', 'lv-tv-static');
    screen.append(bezelTop, screenBody, staticOverlay);

    const translate=HouseI18n.pick;
    const remote = el('div', 'lv-remote');
    remote.append(el('div', 'lv-remote-head', translate('📺 遥控器','📺 Remote')));
    const btnGroup = el('div', 'lv-remote-btns');
    remote.append(btnGroup);

    wrap.append(screen, remote);
    body.append(wrap);

    function drawChannel(flash = false) {
      const ch = channels[chIdx];
      if (flash) {
        staticOverlay.classList.add('on');
        setTimeout(() => staticOverlay.classList.remove('on'), 180);
      }
      bezelTop.replaceChildren(
        el('span', 'lv-tv-ch', `${translate(ch.no,ch.noEn)} · ${translate(ch.name,ch.nameEn)}`),
        el('span', 'lv-tv-tag', translate(ch.tag||'播报中',ch.tagEn||'ON AIR'))
      );
      screenBody.replaceChildren();
      screenBody.append(el('h3', 'lv-tv-headline', translate(ch.headline,ch.headlineEn)));
      if(chIdx===0){
        const more=el('a','blog-action',HouseI18n.pick('查看思考与代码片段','Open Moments & Snippets'));
        more.href='#/living/now';screenBody.append(more);
      }

      if (ch.tracks) {
        const list = el('div', 'lv-tracks');
        ch.tracks.forEach((tr, i) => {
          const row = el('div', 'lv-track');
          row.append(
            el('span', 'lv-track-no', `0${i + 1}`),
            (() => {
              const info = el('div', 'lv-track-info');
              info.append(el('strong', null, translate(tr.title,tr.titleEn)), el('span', null, translate(tr.artist,tr.artistEn)));
              return info;
            })(),
            el('span', 'lv-track-mood', translate(tr.mood,tr.moodEn))
          );
          list.append(row);
        });
        screenBody.append(list);
      } else {
        if (ch.id === 'channel-03') {
          const stage = el('div', 'lv-whale-banner', translate('🐋 大肥鱼正在鲸居巡逻中','🐋 The little whale is making the rounds'));
          screenBody.append(stage);
        }
        (translate(ch.lines,ch.linesEn) || []).forEach(line => screenBody.append(el('p', 'lv-tv-line', line)));
      }

      btnGroup.replaceChildren();
      channels.forEach((c, i) => {
        const b = el('button', 'lv-remote-btn' + (i === chIdx ? ' active' : ''));
        b.append(el('strong', null, translate(c.no,c.noEn)), el('span', null, translate(c.name,c.nameEn)));
        b.onclick = () => {
          if (i === chIdx) return;
          chIdx = i;
          window.HouseAudio?.play('tv');
          drawChannel(true);
        };
        btnGroup.append(b);
      });
    }

    drawChannel(false);
    return true;
  }

  function renderWallFlip(body, item, ctx) {
    const tr=HouseI18n.pick;
    let flipped = false;
    const wrap = el('div', 'lv-wall-wrap');
    const stage = el('div', 'lv-flip-stage lv-wall-stage');
    const card = el('div', 'lv-flip-card');
    const front = el('div', 'lv-flip-face lv-wall-front');
    const back = el('div', 'lv-flip-face lv-wall-back');

    front.append(
      makeImg(item.image, item.art, HouseI18n.title(item), ctx.scene),
      el('p', 'lv-wall-cap', tr(item.frontCaption,item.frontCaptionEn) || HouseI18n.title(item))
    );
    const tape = el('div', 'lv-tape');
    const notePaper = el('div', 'lv-secret-paper');
    notePaper.append(
      el('div', 'lv-back-stamp', tr(item.backDate,item.backDateEn) || tr('画框背面','Behind the frame')),
      el('h3', null, tr(item.backTitle,item.backTitleEn) || tr('藏在画框背面的纸条','The note behind the frame'))
    );
    (tr(item.backNote,item.backNoteEn) || tr(item.body,item.bodyEn) || []).forEach(p => notePaper.append(el('p', null, p)));
    back.append(tape, notePaper);

    card.append(front, back);
    stage.append(card);

    const bar = el('div', 'lv-bar');
    const flipLabel=()=>flipped?tr('🔄 翻回画作正面','🔄 Back to the picture'):tr('🔄 翻到画框背面看秘密','🔄 Read the note behind the frame');
    const flipBtn = el('button', 'lv-btn lv-btn-accent', flipLabel());
    bar.append(flipBtn);
    wrap.append(stage, bar);
    body.append(wrap);

    const toggle = () => {
      flipped = !flipped;
      card.classList.toggle('flipped', flipped);
      flipBtn.textContent = flipLabel();
      window.HouseAudio?.play('page');
    };
    card.onclick = toggle;
    flipBtn.onclick = toggle;
    return true;
  }

  function renderGuestbook(body, item) {
    HouseMessages.mount(body, 'guestbook', item.defaultNotes);
    return true;
  }

  function appendStageWhisper(parent, whispers, form) {
    if (!whispers) return;
    const key = form || 'child-happy';
    const text = whispers[key] || whispers['child-happy'];
    if (!text) return;
    const wb = el('div', 'lv-whisper');
    wb.append(el('span', 'lv-whisper-tag', HouseI18n.pick(stageLabel[key] || '大肥鱼悄悄说',stageLabelEn[key] || 'The whale')), el('p', null, `“${text}”`));
    parent.append(wb);
  }

  function renderFridge(body, item, ctx) {
    const magnets = item.magnets || [];
    if (!magnets.length) return false;
    window.HouseAudio?.play('fridge');
    let filter = 'all';

    const wrap = el('div', 'kt-wrap');
    appendStageWhisper(wrap, item.whispers, ctx.form);

    const tabs = el('div', 'kt-tabs');
    const grid = el('div', 'kt-magnet-grid');
    wrap.append(tabs, grid);
    body.append(wrap);

    const filters = [
      ['all', `全部收藏 (${magnets.length})`],
      ['visited', `已打卡 (${magnets.filter(m => m.status === 'visited').length})`],
      ['wishlist', `想去清单 (${magnets.filter(m => m.status === 'wishlist').length})`],
    ];

    function draw() {
      tabs.replaceChildren();
      for (const [k, label] of filters) {
        const b = el('button', 'lv-btn' + (k === filter ? ' lv-btn-accent' : ''), label);
        b.onclick = () => { filter = k; window.HouseAudio?.play('page'); draw(); };
        tabs.append(b);
      }
      grid.replaceChildren();
      const list = filter === 'all' ? magnets : magnets.filter(m => m.status === filter);
      for (const m of list) {
        const card = el('div', 'kt-magnet-card');
        card.style.setProperty('--mag-color', m.color || '#6da4c4');
        const pin = el('span', 'kt-magnet-pin');
        const badge = el('span', 'kt-magnet-badge', m.status === 'visited' ? `📍 ${m.year}` : '✨ 心愿清单');
        card.append(pin, badge, el('h3', null, m.city), el('p', null, m.note));
        grid.append(card);
      }
    }
    draw();
    return true;
  }

  function renderBedroomPhone(body,item,ctx){
    const tr=HouseI18n.pick;
    const phone=el('article','bedroom-phone');
    phone.append(el('div','bedroom-phone-status',item.battery+tr('% · 充电中','% · Charging')),el('p','bedroom-signature',tr(item.signature,item.signatureEn)));
    const moments=el('a','blog-action',HouseI18n.pick('🧪 思考与代码片段','🧪 Moments & Snippets'));
    moments.href='#/bedroom/now';phone.append(moments);
    for(const post of item.posts){
      const card=el('article','bedroom-post');
      card.append(el('small',null,tr(post.date,post.dateEn)),el('h3',null,tr(post.title,post.titleEn)),makeImg(null,post.art,tr(post.title,post.titleEn),ctx.scene),el('p',null,tr(post.text,post.textEn)));
      phone.append(card);
    }
    phone.append(el('p','bedroom-track',tr('♫ 睡前单曲 · ','♫ Bedtime track · ')+tr(item.track,item.trackEn)));
    appendStageWhisper(phone,tr(item.whispers,item.whispersEn),ctx.form);
    body.append(phone);return true;
  }

  function renderBedroomWardrobe(body,item,ctx){
    const tr=HouseI18n.pick;
    const choices=el('div','bedroom-outfit-tabs');
    choices.setAttribute('role','group');
    choices.setAttribute('aria-label',tr('实时换装','Live outfit changes'));
    const selectors={};
    for(const [id,style] of Object.entries(HouseOutfits.styles)){
      const card=el('article','blog-card');
      card.append(el('h3',null,tr(...style.name)),el('p',null,tr(...style.detail)));
      const wear=el('button','lv-btn');wear.type='button';wear.disabled=!ctx.scene;
      wear.onclick=()=>{
        if(ctx.scene?.setOutfit(id))sync();
      };
      selectors[id]=wear;
      card.append(wear);choices.append(card);
    }
    function sync(){
      const outfit=HouseState.get('outfit');
      for(const [id,wear] of Object.entries(selectors)){
        const selected=outfit===id;
        wear.setAttribute('aria-pressed',String(selected));
        wear.textContent=selected?tr('✓ 当前穿着','✓ Wearing now'):tr('👕 立即换上','👕 Wear now');
      }
    }
    sync();
    const mirror=el('a','lv-btn',tr('🪞 去照全身镜','🪞 Visit the mirror'));
    mirror.href='#/bedroom/visit/mirror';
    if(ctx.scene){
      const fitting=el('section','wardrobe-fitting');
      const view=ctx.scene.outfitPreview();
      view.setAttribute('role','img');
      view.setAttribute('aria-label',tr('当前穿搭全身照','Full-length outfit preview'));
      fitting.append(view,choices);
      body.append(fitting,mirror);
    }
    const tabs=el('div','bedroom-outfit-tabs'),panel=el('article','bedroom-outfit');
    tabs.setAttribute('aria-label',tr('衣橱里的衣服','Clothes in the wardrobe'));
    const buttons=item.outfits.map((outfit,i)=>{
      const button=el('button','lv-btn',tr(outfit.name,outfit.nameEn));
      button.type='button';button.onclick=()=>show(i);tabs.append(button);return button;
    });
    function show(index){
      const outfit=item.outfits[index];
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
      const figure=el('div','bedroom-garment');
      figure.dataset.kind=outfit.kind;
      figure.style.setProperty('--fabric',outfit.color);
      figure.setAttribute('role','img');figure.setAttribute('aria-label',tr(outfit.name+'材质插画',outfit.nameEn+' fabric illustration'));
      const fold=el('span');figure.append(fold);
      panel.replaceChildren(figure,el('h3',null,tr(outfit.name,outfit.nameEn)),el('small',null,tr(outfit.palette,outfit.paletteEn)+' · '+tr(outfit.fabric,outfit.fabricEn)),
        el('p',null,tr(outfit.occasion,outfit.occasionEn)),el('p',null,tr(outfit.story,outfit.storyEn)));
    }
    body.append(tabs,panel);
    appendStageWhisper(body,tr(item.whispers,item.whispersEn),ctx.form);
    show(0);return true;
  }

  function renderBlog(body,item,ctx){
    const tr=HouseI18n.pick;
    const projectTag=tag=>tr(tag,{'空间交互':'Spatial interaction','个人博客':'Personal blog','地图':'Maps','气象':'Weather','规则系统':'Game rules','小游戏':'Mini-game','静态部署':'Static hosting','实时 3D':'Real-time 3D','全栈架构':'Full-stack','AI 与 Agent':'AI & Agent'}[tag]||tag);
    const makeCard=(parent,title,detail,text)=>{
      const card=el('article','blog-card');
      if(detail)card.append(el('small','blog-caption',detail));
      card.append(el('h3',null,title));
      if(text)card.append(el('p',null,text));
      parent.append(card);return card;
    };
    function badges(parent,items){
      const list=el('div','blog-tags');
      for(const value of items)list.append(el('span',null,value));
      parent.append(list);
    }
    function link(label,url){
      const a=el('a','blog-action',label);a.href=url;
      if(url.startsWith('https://')){a.target='_blank';a.rel='noopener noreferrer';}
      return a;
    }
    const grid=el('div','blog-grid');
    const readings=item.ui==='readingNotes'||item.ui==='workshopNotes';
    if(readings){
      body.append(grid);
      for(const card of item.cards){
        const node=makeCard(grid,card.title,card.kind+' · '+card.source,card.summary);
        appendStageWhisper(node,card.whispers,ctx.form);
      }
    }else if(item.ui==='portfolio'){
      const controls=el('div','blog-filters'),label=el('label',null,tr('项目标签','Project tag')),filter=el('select');
      for(const name of ['',...new Set(item.projects.flatMap(project=>project.tags))]){
        const option=el('option',null,name?projectTag(name):tr('全部','All'));
        option.value=name;filter.append(option);
      }
      label.append(filter);controls.append(label);body.append(controls,grid);
      function show(){
        grid.replaceChildren();
        for(const project of item.projects){
          if(filter.value&&!project.tags.includes(filter.value))continue;
          const card=makeCard(grid,tr(project.name,project.nameEn),project.tags.map(projectTag).join(' · '),tr(project.summary,project.summaryEn));
          const focused=HouseBlog.projectId(project)===ctx.projectId;
          if(focused)card.dataset.focused='true';
          const snapshot=HouseBlog.repository(project), language=snapshot?.language||project.language;
          const meta=el('div','project-meta');
          if(language){
            const name=el('span','project-language',language);
            const colors={JavaScript:'#78630a',TypeScript:'#3071ac',Python:'#3572a5',HTML:'#b14d36',CSS:'#65558f'};
            name.style.setProperty('--language-color',colors[language]||'#566d76');meta.append(name);
          }
          if(Number.isInteger(snapshot?.stars))meta.append(el('span',null,'★ '+snapshot.stars));
          if(snapshot?.updatedAt){
            const time=el('time',null,new Intl.DateTimeFormat(HouseI18n.isEnglish()?'en':'zh-CN',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(snapshot.updatedAt)));
            time.dateTime=snapshot.updatedAt;
            meta.append(el('span',null,tr('仓库更新','Repository updated')),time);
          }else if(project.source)meta.append(el('span',null,tr('仓库更新时间待同步','Repository date pending sync')));
          const heading=card.querySelector('h3');
          heading.replaceChildren(link(tr(project.name,project.nameEn),HouseBlog.projectHref(project)));
          heading.after(meta);
          const img=el('img','blog-preview');img.src=houseArt(project.art).toDataURL();img.alt=tr(project.name+'插画',(project.nameEn||project.name)+' illustration');
          card.prepend(img);badges(card,project.stack.map(projectTag));
          card.append(el('h4',null,tr('架构','Architecture')),el('p',null,tr(project.architecture,project.architectureEn)));
          const actions=el('div','blog-actions');
          const demo=project.demo||snapshot?.homepage;
          if(demo&&/^https?:\/\/|^#\//.test(demo))actions.append(link(tr('在线演示','Live demo'),demo));
          if(project.source)actions.append(link(tr('代码仓库','GitHub repository'),snapshot?.url||project.source));
          card.append(actions);
          if(focused)requestAnimationFrame(()=>{if(card.isConnected)card.scrollIntoView({block:'nearest'});});
        }
      }
      filter.onchange=show;show();
    }else{
      const profile=HOUSE.rooms.resume.profile;
      if(item.ui==='resumeProfile'){
        const page=el('article','resume-page'),hero=el('header','resume-hero');
        const actions=el('div','blog-actions');
        actions.append(link(tr('联系我','Contact me'),'#/resume/contact/identity'),
          link(tr('查看作品集','View portfolio'),'#/studio/bench/house'));
        hero.append(el('span',null,tr(profile.role,profile.roleEn)),
          el('h3',null,tr(profile.name,profile.nameEn)),
          el('p',null,tr(profile.school,profile.schoolEn)+' · '+tr(profile.degree,profile.degreeEn)),
          el('p',null,tr(profile.rank,profile.rankEn)+'   /   '+tr(profile.certificate,profile.certificateEn)),actions);
        page.append(hero,el('p','resume-intro',tr(profile.intro,profile.introEn)),
          el('h3','resume-heading',tr('精选项目','Selected projects')));
        for(const [index,entry] of profile.projects.entries()){
          const project=el('section','resume-project');
          const title=el('header');
          title.append(el('h4',null,tr(entry.title,entry.titleEn)),el('small',null,tr(entry.date,entry.dateEn)));
          project.append(el('span',null,String(index+1).padStart(2,'0')),title,
            el('p',null,tr(entry.summary,entry.summaryEn)));
          page.append(project);
        }
        page.append(el('h3','resume-heading',tr('技术基础','Technical skills')),
          el('p',null,tr(profile.skills,profile.skillsEn)));
        body.append(page);
      }else if(item.ui==='resumeContact'){
        body.append(el('p','blog-caption',tr(profile.name,profile.nameEn)),grid);
        const status=el('p','blog-copy-toast');status.setAttribute('role','status');status.hidden=true;body.append(status);
        let timer;
        function flash(text){
          status.hidden=false;status.textContent=text;clearTimeout(timer);timer=setTimeout(()=>status.hidden=true,2600);
        }
        for(const contact of profile.contacts){
          const card=makeCard(grid,tr(contact.label,contact.labelEn),null,contact.value||tr('待屋主补充','To be added'));
          if(!contact.value)continue;
          const actions=el('div','blog-actions'),copy=el('button','blog-control',tr('复制','Copy'));copy.type='button';
          copy.onclick=async()=>{
            let done=false;
            try{if(navigator.clipboard){await navigator.clipboard.writeText(contact.value);done=true;}}catch(_){}
            if(!done){
              const field=el('textarea');field.value=contact.value;field.readOnly=true;field.style.position='absolute';field.style.opacity='0';
              actions.append(field);field.select();
              try{done=document.execCommand('copy');}catch(_){}
              field.remove();copy.focus();
            }
            flash(done?tr('已复制 ','Copied ')+tr(contact.label,contact.labelEn):tr('复制不可用，请手动选择地址。','Select the address to copy it manually.'));
          };
          actions.append(copy);
          if(contact.href)actions.append(link(tr('打开','Open'),contact.href));
          card.append(actions);
        }
      }else if(item.ui==='resumeFriends'){
        body.append(grid);
        for(const friend of profile.friends){
          const card=makeCard(grid,tr(friend.name,friend.nameEn),tr(friend.category,friend.categoryEn),tr(friend.note,friend.noteEn));
          if(friend.url)card.append(link(tr('访问主页','Visit site'),friend.url));
        }
      }else return false;
    }
    appendStageWhisper(body,item.whispers,ctx.form);
    return true;
  }

  function renderTimeCapsules(body, item, ctx) {
    const tr = HouseI18n.pick;
    const tabs = el('div', 'blog-actions');
    const stageCard = el('article', 'blog-card');
    let activeIdx = item.capsules.findIndex(c => c.stage === ctx.form);
    if (activeIdx < 0) activeIdx = 0;

    function draw() {
      tabs.replaceChildren();
      item.capsules.forEach((cap, idx) => {
        const b = el('button', 'lv-btn' + (idx === activeIdx ? ' lv-btn-accent' : ''), tr(cap.badge, cap.badgeEn));
        b.type = 'button';
        b.onclick = () => { activeIdx = idx; window.HouseAudio?.play('sky'); draw(); };
        tabs.append(b);
      });
      const cap = item.capsules[activeIdx];
      stageCard.style.borderLeft = `4px solid ${cap.color}`;
      const replyQuote = el('blockquote', null, cap.reply);
      stageCard.replaceChildren(
        el('small', 'blog-caption', tr(cap.badge, cap.badgeEn)),
        el('h3', null, tr(cap.title, cap.titleEn)),
        el('p', null, tr(cap.letter, cap.letterEn)),
        replyQuote
      );
    }
    body.append(tabs, stageCard);
    appendStageWhisper(body, item.whispers, ctx.form);
    draw();
    return true;
  }

  const musicTr=(zh,en)=>HouseI18n.pick(zh,en);
  function musicButton(zh,en,fn){
    const b=el('button','blog-control',musicTr(zh,en));b.type='button';b.onclick=fn;return b;
  }
  function trackTitle(t){return musicTr(t.title,t.titleEn||t.title);}
  function musicPanel(parent,compact=false){
    const sound=window.HouseAudio;
    const section=el('section','house-music'),list=el('div','house-music-list');
    const status=el('p','blog-caption'),bar=el('progress'),extras=el('div','blog-actions');
    bar.max=1;
    const rows=new Map();
    let listKey='';
    const search=el('input','house-track-search'),empty=el('p','blog-caption');
    search.type='search';
    const normalize=s=>s.normalize('NFKC').replace(/[\p{P}\s]/gu,'').toLowerCase();
    function filterTracks(){
      const query=normalize(search.value);
      let visible=0;
      for(const {row,keywords} of rows.values()){
        row.hidden=!keywords.includes(query);
        if(!row.hidden)visible++;
      }
      empty.hidden=visible>0;
      list.scrollTop=0;
    }
    search.oninput=filterTracks;
    const picker=el('input');picker.type='file';picker.accept='audio/*,.flac,.m4a,.ogg,.wav,.mp3';picker.multiple=true;picker.hidden=true;
    const load=musicButton('💿 选本地歌播放','💿 Choose local audio',()=>picker.click());
    picker.onchange=()=>{if(!sound.importVisitorFiles(picker.files))status.textContent=musicTr('没有找到可播放的音频。','No supported audio was selected.');picker.value='';};
    extras.append(load,picker);
    const next=musicButton('⏭ 下一首','⏭ Next track',()=>sound.nextTrack());
    if(compact){
      extras.append(musicButton('🎵 打开完整歌单','☁️ Full playlist',openMusic));
    }else extras.append(next);
    const heading=el('h3');
    if(!compact)section.append(heading);
    section.append(status,bar,search,list,empty,extras);
    parent.append(section);
    function sync({track,paused,error,current,duration}){
      const all=sound.getPlaylist(),key=all.map(item=>item.id).join('|')+'|'+document.documentElement.lang;
      if(key!==listKey){
        listKey=key;list.replaceChildren();rows.clear();
        heading.textContent=musicTr('屋主私藏与黑胶','Collection & vinyl')+' · '+all.length;
        search.placeholder=musicTr('搜索歌名或歌手 · 点歌名看介绍','Search songs or artists · Tap titles for notes');
        search.setAttribute('aria-label',search.placeholder);
        empty.textContent=musicTr('没有找到这首歌，换个关键词试试。','No matches. Try a different keyword.');
        for(const item of all){
          const row=el('div','house-music-row'),title=trackTitle(item);
          const name=el(item.story?'details':'div','house-track-note');
          const summary=el(item.story?'summary':'div',null,title);
          const time=item.duration?Math.floor(item.duration/60)+':'+String(item.duration%60).padStart(2,'0'):'';
          const byline=item.artist||musicTr(item.bpm,item.bpmEn);
          if(byline)summary.append(el('small',null,byline+(time?' · '+time:'')));
          name.append(summary);
          if(item.story)name.append(el('p',null,musicTr(item.story,item.storyEn||item.story)));
          const control=musicButton('▶','▶',()=>{
            if(sound.getMusicState().track?.id===item.id)sound.togglePause();else sound.playTrack(item.id);
          });
          rows.set(item.id,{row,control,title,keywords:normalize([item.artist,item.title,item.titleEn].join(' '))});
          row.append(name,control);list.append(row);
        }
        filterTracks();
      }
      status.textContent=error?musicTr('浏览器无法播放该音源，请检查格式或连接。','This audio source could not be played. Check the format or connection.'):
        track?(paused?musicTr('已暂停 · ','Paused · '):musicTr('正在播放 · ','Playing · '))+trackTitle(track):musicTr('选择一首曲目播放。','Choose a track to play.');
      bar.value=Number.isFinite(duration)&&duration>0?Math.min(1,current/duration):0;
      bar.setAttribute('aria-label',musicTr('播放进度','Playback progress'));
      for(const [id,{control,row,title}] of rows){
        const playing=track?.id===id&&!paused;
        if(control.getAttribute('aria-pressed')===String(playing))continue;
        row.classList.toggle('is-playing',playing);
        control.textContent=playing?'⏸':'▶';
        control.setAttribute('aria-label',(playing?musicTr('暂停','Pause'):musicTr('播放','Play'))+' '+title);
        control.setAttribute('aria-pressed',String(playing));
      }
    }
    const off=sound.subscribeMusic(sync);
    const offLang=HouseState.on('language',()=>{listKey='';sync(sound.getMusicState());});
    const lifecycle=new MutationObserver(()=>{
      if(!section.isConnected){off();offLang();lifecycle.disconnect();}
    });
    lifecycle.observe(document.body,{childList:true,subtree:true});
    const details=el('details','house-music-cloud');
    if(!compact){
      details.append(el('summary',null,musicTr('☁️ 网易云 / 酷狗云歌单直连','☁️ NetEase / KuGou cloud music')));
      const sources=el('div','blog-actions'),input=el('input'),feedback=el('p','blog-caption');
      input.type='text';input.placeholder=musicTr('网易云 / 酷狗链接、网易云 ID 或音频直链','NetEase or KuGou URL, NetEase ID, or audio URL');
      const type=el('select');for(const [value,zh,en] of [['playlist','歌单','Playlist'],['song','单曲','Track']]){
        const o=el('option',null,musicTr(zh,en));o.value=value;type.append(o);
      }
      const configured=window.HouseMusicLibrary?.neteasePlaylistId;
      if(configured)input.value=configured;
      const link=el('a','blog-action',musicTr('↗ 在酷狗打开','↗ Open KuGou'));
      const kugouHome='https://www.kugou.com/';
      link.href=kugouHome;link.target='_blank';link.rel='noopener';
      const netease=el('a','blog-action',musicTr('↗ 在网易云打开','↗ Open NetEase'));
      netease.href='https://music.163.com/';netease.target='_blank';netease.rel='noopener';
      function decodeSongTitle(url){
        const name=url.pathname.split('/').at(-1);
        try{return decodeURIComponent(name);}catch{return name;}
      }
      function webSource(value){
        try{
          const url=new URL(value);
          if(/^https?:$/.test(url.protocol)&&!url.username&&!url.password)return url;
        }catch{}
        return null;
      }
      const isKugou=url=>url&&(url.hostname==='kugou.com'||url.hostname.endsWith('.kugou.com'));
      input.addEventListener('input',()=>{
        const url=webSource(input.value.trim());
        link.href=isKugou(url)?url.href:kugouHome;
        feedback.textContent='';
      });
      function openSource(){
        const value=input.value.trim(),url=webSource(value);
        let id=/^[0-9]+$/.test(value)?value:'',kind=type.value;
        if(url&&['music.163.com','www.music.163.com'].includes(url.hostname)){
          const match=(url.pathname+url.search+url.hash).match(/(?:^|[\\/#])(playlist|song)(?:[/?]|$)/);
          id=(url.search+url.hash).match(/[?&]id=([0-9]+)/)?.[1]||'';
          if(match)kind=match[1];
        }
        if(id){
          netease.href='https://music.163.com/#/'+kind+'?id='+id;
          window.open(netease.href,'_blank','noopener');
          feedback.textContent=musicTr('请在新标签页的网易云页面播放。','Play this on NetEase in the new tab.');
        }else if(isKugou(url)){
          link.href=url.href;
          window.open(link.href,'_blank','noopener');
          feedback.textContent=musicTr('请在新标签页的酷狗页面播放。若未打开，请点「在酷狗打开」。','Play this on KuGou in the new tab. If it did not open, select “Open KuGou”.');
        }else if(url&&/\.(mp3|flac|ogg|wav|m4a)$/i.test(url.pathname)){
          sound.playTrack({id:'direct:'+url.href,title:decodeSongTitle(url),src:url.href});
        }else{
          feedback.textContent=musicTr('请输入网易云或酷狗播放页链接、网易云 ID，或公开授权的音频直链。','Enter a NetEase or KuGou playback page, a NetEase ID, or an authorized audio URL.');
        }
      }
      sources.append(input,type,musicButton('打开 / 播放','Open / play',openSource),netease,link);
      details.append(sources,feedback);section.append(details);
    }
    return section;
  }
  let musicDialog,mini;
  function openMusic(){
    if(!musicDialog){
      musicDialog=el('dialog','house-music-dialog');
      musicDialog.addEventListener('close',()=>musicDialog.replaceChildren());
      document.body.append(musicDialog);
    }
    if(musicDialog.open)return;
    const head=el('header','blog-actions');
    head.append(el('h2',null,musicTr('鲸居歌单','Whale House playlist')),musicButton('× 关闭','× Close',()=>musicDialog.close()));
    musicDialog.append(head);musicPanel(musicDialog);musicDialog.showModal();
  }
  // Save a fraction of the available travel so a smaller screen never loses the player.
  function makePlayerMovable(player,handle){
    const key='musicMiniPosition',stage=document.getElementById('stage');
    const saved=HouseState.get(key);
    let location=saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)?saved:null;
    let drag=null;
    const clamp=n=>Math.max(0,Math.min(1,n));
    function bounds(){
      const {clientWidth:w,clientHeight:h}=document.documentElement;
      const x=Math.max(0,w-player.offsetWidth),y=Math.max(0,h-player.offsetHeight);
      const margin=Math.min(12,x/2,y/2);
      return {margin,w:x-2*margin,h:y-2*margin};
    }
    function place({margin,w,h}=bounds()){
      if(player.hidden)return;
      const u=location?clamp(location.x):1;
      const v=location?clamp(location.y):clamp((stage?.getBoundingClientRect().top||0)/(h||1));
      player.style.left=Math.round(margin+w*u)+'px';
      player.style.top=Math.round(margin+h*v)+'px';
    }
    function move(x,y,area){
      const {margin,w,h}=area;
      location={x:clamp((x-margin)/(w||1)),y:clamp((y-margin)/(h||1))};
      place(area);
    }
    function reset(){
      location=null;HouseState.set(key,null);place();
    }
    player.addEventListener('pointerdown',e=>{
      if(drag||!e.isPrimary||e.button!==0||e.target.closest('button'))return;
      const rect=player.getBoundingClientRect();
      player.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,dx:e.clientX-rect.left,dy:e.clientY-rect.top,area:bounds(),start:location};
      player.classList.add('moving');
    });
    player.addEventListener('pointermove',e=>{
      if(drag?.id===e.pointerId)move(e.clientX-drag.dx,e.clientY-drag.dy,drag.area);
    });
    function finish(e){
      if(!drag||e.pointerId!==undefined&&e.pointerId!==drag.id)return;
      if(e.type==='pointercancel')location=drag.start;
      drag=null;player.classList.remove('moving');
      HouseState.set(key,location);
      place();
    }
    for(const event of ['pointerup','pointercancel','lostpointercapture'])player.addEventListener(event,finish);
    window.addEventListener('blur',finish);
    // Pointer capture can retarget the double-click from the grip to the player.
    player.addEventListener('dblclick',e=>{
      if(!e.target.closest('button'))reset();
    });
    handle.addEventListener('keydown',e=>{
      const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(!delta&&e.key!=='Home')return;
      e.preventDefault();e.stopPropagation();
      if(!delta)return reset();
      const rect=player.getBoundingClientRect(),step=e.shiftKey?40:10;
      move(rect.left+delta[0]*step,rect.top+delta[1]*step,bounds());
      HouseState.set(key,location);
    });
    const fit=()=>{if(!drag&&!player.hidden)place();};
    window.addEventListener('resize',fit);
    if(window.ResizeObserver){
      const observer=new ResizeObserver(fit);
      observer.observe(player);
      if(stage)observer.observe(stage);
    }
    return fit;
  }

  function mountMusic(){
    if(mini)return;
    mini=el('aside','house-music-mini');mini.hidden=true;
    const handle=el('div','music-grip'),record=el('i','music-disc'),caption=el('div','music-caption');
    const title=el('strong'),artist=el('small');
    handle.tabIndex=0;
    record.setAttribute('aria-hidden','true');
    caption.append(title,artist);handle.append(record,caption);
    const toggle=musicButton('','',()=>HouseAudio.togglePause());
    const next=musicButton('','',()=>HouseAudio.nextTrack()),playlist=musicButton('','',openMusic);
    const icons={
      play:'M7 4 20 12 7 20Z',pause:'M8 5V19 M16 5V19',
      next:'M5 5 15 12 5 19Z M19 5V19',list:'M3 6H20 M3 12H12 M3 18H9 M20 10V17 A3 2.5 0 1 1 17 14.5H20',
      retry:'M20 11a8 8 0 1 0-2 6 M20 5v6h-6'
    };
    function label(button,icon,text){
      const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
      svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
      path.setAttribute('d',icons[icon]);svg.append(path);
      button.setAttribute('aria-label',text);button.title=text;
      button.replaceChildren(svg,el('span',null,text));
    }
    mini.append(handle,toggle,next,playlist);
    document.body.append(mini);
    const fit=makePlayerMovable(mini,handle);
    let last;
    function sync({track,paused,error}){
      if(last&&last.track===track&&last.paused===paused&&last.error===error)return;
      last={track,paused,error};
      mini.hidden=!track;
      if(!track)return;
      const hint=musicTr('拖动或按方向键移动，双击或按 Home 复位','Drag or use arrow keys to move. Double-click or press Home to reset.');
      mini.setAttribute('aria-label',musicTr('迷你播放器','Mini player'));
      handle.title=trackTitle(track)+' · '+hint;
      handle.setAttribute('aria-label',handle.title);
      title.textContent=trackTitle(track);
      artist.textContent=error?musicTr('播放失败','Playback failed'):track.artist||
        (track.kind==='vinyl'?musicTr('鲸居黑胶','Whale House Vinyl'):musicTr('正在收听','Now playing'));
      mini.classList.toggle('playing',!paused&&!error);
      label(toggle,error?'retry':paused?'play':'pause',error?musicTr('重试','Retry'):paused?musicTr('继续','Resume'):musicTr('暂停','Pause'));
      label(next,'next',musicTr('下一首','Next'));
      label(playlist,'list',musicTr('歌单','Playlist'));
      fit();
    }
    HouseAudio.subscribeMusic(sync);
    HouseState.on('language',()=>{last=null;sync(HouseAudio.getMusicState());});
  }
  function renderGramophone(body,item,ctx){
    musicPanel(body);
    appendStageWhisper(body,item.whispers,ctx.form);
    return true;
  }

  function renderCreativeLab(body, item, ctx) {
    const tr = HouseI18n.pick;
    const wrap = el('section', 'creative-lab');
    const intro = el('p', null, tr(
      '在下方画布上移动鼠标或手指即可牵引深海生物荧光流场，切换算法模式观察向量场轨迹变化：',
      'Move your cursor or finger across the canvas to steer the bioluminescent vector flow-field:'
    ));
    const bar = el('div', 'blog-actions');
    const modes = [
      { id: 'vortex', zh: '🌊 深海双涡旋', en: '🌊 Ocean Vortex' },
      { id: 'aurora', zh: '🌌 极光正弦带', en: '🌌 Aurora Ribbon' },
      { id: 'orbit',  zh: '🪐 星尘向心力', en: '🪐 Starlight Orbit' },
    ];
    let mode = 'vortex', seed = 1;
    const canvas = document.createElement('canvas');
    canvas.width = 640; canvas.height = 300;
    canvas.style.cssText = 'width:100%;max-width:680px;height:auto;border-radius:14px;background:#0d1626;display:block;margin:10px 0;cursor:crosshair;touch-action:none;box-shadow:0 8px 24px rgba(0,0,0,.22)';
    const g = canvas.getContext('2d');
    const particles = Array.from({ length: 160 }, (_, i) => ({
      x: (i * 79) % 640, y: (i * 53) % 300,
      hue: 185 + (i % 5) * 24, speed: 1.2 + (i % 4) * 0.45,
    }));
    const pointer = { x: 320, y: 150, active: false };

    function renderToolbar() {
      bar.replaceChildren();
      for (const m of modes) {
        const b = el('button', 'lv-btn' + (mode === m.id ? ' lv-btn-accent' : ''), tr(m.zh, m.en));
        b.type = 'button';
        b.onclick = () => { mode = m.id; g.fillStyle = '#0d1626'; g.fillRect(0, 0, 640, 300); renderToolbar(); };
        bar.append(b);
      }
      const clearBtn = el('button', 'lv-btn', tr('↻ 刷新粒子种子', '↻ Reseed'));
      clearBtn.type = 'button';
      clearBtn.onclick = () => {
        seed += 1.7;
        g.fillStyle = '#0d1626'; g.fillRect(0, 0, 640, 300);
      };
      bar.append(clearBtn);
    }

    canvas.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / (r.width || 1)) * 640;
      pointer.y = ((e.clientY - r.top) / (r.height || 1)) * 300;
      pointer.active = true;
    });
    canvas.addEventListener('pointerleave', () => { pointer.active = false; });

    g.fillStyle = '#0d1626'; g.fillRect(0, 0, 640, 300);
    let raf = 0;
    function step() {
      if (!canvas.isConnected || canvas.closest('dialog')?.open === false) return;
      g.fillStyle = 'rgba(13, 22, 38, 0.09)';
      g.fillRect(0, 0, 640, 300);
      for (const p of particles) {
        const ox = p.x, oy = p.y;
        let angle = 0;
        if (mode === 'vortex') {
          angle = Math.sin(p.x * 0.012 + seed) * 1.6 + Math.cos(p.y * 0.015 - seed) * 1.6;
        } else if (mode === 'aurora') {
          angle = Math.sin(p.x * 0.009 + seed) * 0.75 + Math.sin(p.y * 0.025) * 0.35;
        } else {
          angle = Math.atan2(150 - p.y, 320 - p.x) + 1.42;
        }
        if (pointer.active) {
          const dx = pointer.x - p.x, dy = pointer.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 170) angle = Math.atan2(dy, dx) + 0.45;
        }
        p.x += Math.cos(angle) * p.speed * 1.6;
        p.y += Math.sin(angle) * p.speed * 1.6;
        if (p.x < 0 || p.x > 640 || p.y < 0 || p.y > 300) {
          p.x = Math.random() * 640; p.y = Math.random() * 300;
        } else {
          g.strokeStyle = `hsla(${p.hue}, 88%, 72%, 0.78)`;
          g.lineWidth = 1.6;
          g.beginPath(); g.moveTo(ox, oy); g.lineTo(p.x, p.y); g.stroke();
        }
      }
      raf = requestAnimationFrame(step);
    }
    renderToolbar();
    wrap.append(intro, bar, canvas);
    body.append(wrap);
    window.HouseSpecialExhibits?.materialLab(wrap);
    appendStageWhisper(body, item.whispers, ctx.form);
    raf = requestAnimationFrame(step);
    return true;
  }

  function renderDriftWishes(body, item, ctx) {
    const tr = HouseI18n.pick;
    body.append(el('h3', null, tr('🐋 屋主的人生心愿清单 (Bucket List)', '🐋 Owner’s Bucket List')));
    const grid = el('div', 'blog-grid');
    for (const w of item.bucketList) {
      const card = el('article', 'blog-card');
      card.style.borderLeft = `4px solid ${w.done ? '#10b981' : '#38bdf8'}`;
      card.append(
        el('small', 'blog-caption', `${w.done ? '✅ ' : '🌠 '}${w.tag}`),
        el('p', null, tr(w.title, w.titleEn))
      );
      grid.append(card);
    }
    body.append(grid);

    const pinned=[
      {pinned:true,date:'2026-12-24',text:tr('愿每一个认真写代码、认真生活的人，都能建成属于自己的理想小屋。','May everyone who codes and lives with care build a home of their own.')},
      {pinned:true,date:'2026-12-25',text:tr('把大心愿拆成今天能走的一小步。','Make one small move toward a big wish today.')},
    ];
    HouseMessages.mount(body, 'driftWishes', pinned);
    appendStageWhisper(body, item.whispers, ctx.form);
    return true;
  }

  function renderMirrorMood(body, item, ctx) {
    const tr = HouseI18n.pick;
    const grid = el('div', 'blog-grid');
    for (const m of item.moods) {
      const active = m.stage === ctx.form;
      const card = el('article', 'blog-card');
      card.style.borderLeft = `4px solid ${active ? '#8fa696' : '#cbd5e1'}`;
      card.append(
        el('small', 'blog-caption', m.label + (active ? tr(' · 当前角色心声', ' · Current Stage') : '')),
        el('p', null, m.quote)
      );
      grid.append(card);
    }
    body.append(grid);
    appendStageWhisper(body, item.whispers, ctx.form);
    return true;
  }
  function render(body, item, ctx) {
    if (!item || !item.ui) return false;
    if (window.HouseSpecialExhibits?.render(body, item, ctx)) return true;
    if (item.ui === 'timeCapsules') return renderTimeCapsules(body, item, ctx);
    if (item.ui === 'gramophone') return renderGramophone(body, item, ctx);
    if (item.ui === 'creativeLab') return renderCreativeLab(body, item, ctx);
    if (item.ui === 'driftWishes') return renderDriftWishes(body, item, ctx);
    if (item.ui === 'stickerAlbum') return Boolean(window.HouseStickers?.renderAlbum(body, ctx.form));
    if (item.ui === 'mirrorMood') return renderMirrorMood(body, item, ctx);
    if (item.ui === 'bathNote') {
      body.append(el('p','sample',item.kind+' · '+item.family));
      item.body.forEach(p=>body.append(el('p',null,p)));
      return true;
    }
    if (item.ui === 'polaroid') return renderPolaroid(body, item, ctx);
    if (item.ui === 'postcard') return renderPostcards(body, item, ctx);
    if (item.ui === 'tickets') return renderTickets(body, item, ctx);
    if (item.ui === 'tv') return renderTV(body, item, ctx);
    if (['drinks','food','mealdraw'].includes(item.ui)) {
      const rendered = window.HouseMenu.render(body,item,ctx);
      appendStageWhisper(body,item.whispers,ctx.form);
      return rendered;
    }
    if (item.ui === 'wallflip') return renderWallFlip(body, item, ctx);
    if (item.ui === 'bedroomPhone') return renderBedroomPhone(body,item,ctx);
    if (item.ui === 'bedroomWardrobe') return renderBedroomWardrobe(body,item,ctx);
    if (item.ui === 'bedroomNote') {
      const tr=HouseI18n.pick;
      tr(item.body,item.bodyEn).forEach(p=>body.append(el('p',null,p)));
      appendStageWhisper(body,tr(item.whispers,item.whispersEn),ctx.form);
      return true;
    }
    if (item.ui === 'guestbook') return renderGuestbook(body, item, ctx);
    if (item.ui === 'fridge') return renderFridge(body, item, ctx);
    if (item.ui === 'article') return Boolean(window.HouseArticles?.renderArticle(body, item.slug || item.id, ctx.form));
    if (['readingNotes','workshopNotes','portfolio','resumeProfile','resumeContact','resumeFriends'].includes(item.ui))
      return renderBlog(body,item,ctx);
    return false;
  }

  return { openMusic,musicPanel,mountMusic,render };
})();
