// Whole-house 5 Hidden Whale Stickers Collectible System & Aurora Finale Easter Egg.
// Persists progress via window.HouseState ('stickers' array) and works offline (file:// & http://).
window.HouseStickers = (() => {
  const T = THREE;
  const tr = (zh, en) => window.HouseI18n?.pick(zh, en) || zh;

  const ITEMS = [
    {
      id: 'living',
      room: 'living',
      icon: '🐋',
      color: '#5ab9ea',
      name: '初遇之鲸',
      nameEn: 'First-Met Whale',
      place: '客厅 · 卡拉拉大理石电视柜',
      placeEn: 'Living Room · Marble TV Console',
      hint: '推开鲸居大门，在客厅大理石电视柜左端那只安静看海的陶瓷小鲸鱼身旁。',
      hintEn: 'Resting beside the ceramic whale figurine on the left end of the living room marble TV console.',
      whispers: {
        'child-happy': '哇！在电视柜上找到第一枚亮晶晶的小鲸鱼徽章啦！',
        'teen-melancholy': '原来它一直安安静静待在客厅角落陪着我们看海。',
      },
    },
    {
      id: 'balcony',
      room: 'balcony',
      icon: '🌠',
      color: '#8e9bff',
      name: '星夜之鲸',
      nameEn: 'Starlit Whale',
      place: '观星阳台 · 绣球花盆木台畔',
      placeEn: 'Balcony · Beside the Hydrangea Planter',
      hint: '推开客厅东侧玻璃移门走上露台，在角落那盆来客常浇水的绣球花旁边闪着微光。',
      hintEn: 'Step onto the stargazing balcony and look right beside the potted hydrangea in the corner.',
      whispers: {
        'child-happy': '是吃星星长大的小鲸鱼！晚上还会一闪一闪发光呢！',
        'teen-melancholy': '吹着晚风看银河的时候，连小鲸鱼也偷偷跑出来乘凉了。',
      },
    },
    {
      id: 'kitchen',
      room: 'kitchen',
      icon: '🍲',
      color: '#f29f67',
      name: '烟火之鲸',
      nameEn: 'Hearth Whale',
      place: '厨房 · 原木早餐吧台台面',
      placeEn: 'Kitchen · Carrara Breakfast Bar',
      hint: '顺着炖锅与手冲咖啡的香气走进厨房，它正停在西侧窗下早餐吧台的南端偷闻香味。',
      hintEn: 'Follow the aroma of coffee into the kitchen — perched at the south end of the window breakfast bar.',
      whispers: {
        'child-happy': '哈哈，抓到一只来厨房偷闻牛腩和吐司香味的小馋鲸！',
        'teen-melancholy': '热腾腾的烟火气，真的能把所有坏心情都慢慢烘暖。',
      },
    },
    {
      id: 'study',
      room: 'study',
      icon: '📚',
      color: '#5ec9a5',
      name: '求知之鲸',
      nameEn: 'Scholar Whale',
      place: '二楼书房 · 绿皮书桌地球仪旁',
      placeEn: 'Study · Beside the Brass Globe',
      hint: '沿螺旋梯上二楼走进学院墨绿书房，它就停在皮面书桌的复古地球仪旁边读笔记。',
      hintEn: 'Upstairs in the Oxford-green study, resting right beside the brass globe on the leather desk.',
      whispers: {
        'child-happy': '这只小鲸鱼戴着看不见的博士帽，把整墙的书都背下来啦！',
        'teen-melancholy': '在安静的纸页和代码之间，总能找到属于自己的航线。',
      },
    },
    {
      id: 'aquarium',
      room: 'aquarium',
      icon: '🫧',
      color: '#4ad8ff',
      name: '深海之鲸',
      nameEn: 'Abyssal Whale',
      place: '星空水族馆 · 荧光许愿漂流瓶池畔',
      placeEn: 'Starlit Aquarium · Drift-Bottle Tide Pool',
      hint: '穿过一楼北走廊尽头推开星空水族馆的门，在发光的许愿漂流瓶水池石沿上等待重逢。',
      hintEn: 'At the far end of the 1F north corridor inside the Starlit Aquarium, on the rim of the glowing wish pool.',
      whispers: {
        'child-happy': '找到深海小鲸鱼啦！大蓝鲸在玻璃后面朝我们挥尾巴呢！',
        'teen-melancholy': '所有的心愿和漂流瓶，最后都在这片安静的深海里汇合了。',
      },
    },
  ];

  function collectedIds() {
    const raw = window.HouseState?.get('stickers');
    return Array.isArray(raw) ? raw.filter(id => ITEMS.some(it => it.id === id)) : [];
  }

  function count() {
    return collectedIds().length;
  }

  function isCollected(id) {
    return collectedIds().includes(id);
  }

  function byId(id) {
    return ITEMS.find(it => it.id === id) || null;
  }

  function collect(id, form = 'child-happy') {
    const item = byId(id);
    if (!item) return '';
    const fresh = window.HouseState?.collectSticker(id);
    const total = count();
    if (fresh) {
      window.HouseAudio?.play(total >= 5 ? 'aurora' : 'sticker');
      if (total >= 5) {
        window.HouseState?.unlockAchievement('allWhaleStickers',new Date().toISOString());
        window.dispatchEvent(new Event('whale-finale-request'));
        return tr(
          `🌟 集齐全部 5/5 枚小鲸鱼贴纸！「星空水族馆」已点亮深海极光黄金鲸歌彩蛋！`,
          `🌟 All 5/5 Whale Stickers found! The Golden Aurora Finale is now glowing in the Starlit Aquarium!`
        );
      }
      const voice = item.whispers[form] || item.whispers['child-happy'];
      return tr(
        `🐋 获得贴纸【${item.name}】（${total}/5）· ${voice}`,
        `🐋 Collected [${item.nameEn}] (${total}/5)`
      );
    }
    window.HouseAudio?.play('sky');
    return tr(
      `🐋 已收集【${item.name}】（当前进度 ${total}/5）`,
      `🐋 Already collected [${item.nameEn}] (${total}/5)`
    );
  }

  function attach3D({ root, id, x, y, z, approach, target, targets, object }) {
    const item = byId(id);
    if (!item || !root) return null;
    const badge = new T.Group();
    badge.position.set(x, y, z);
    badge.name = 'whale-sticker-' + id;

    const goldMat = new T.MeshStandardMaterial({
      color: '#dec082', metalness: 0.72, roughness: 0.25,
    });
    const base = new T.Mesh(new T.CylinderGeometry(0.105, 0.12, 0.026, 24), goldMat);
    base.position.y = 0.013;
    badge.add(base);

    const done = isCollected(id);
    const bodyMat = new T.MeshStandardMaterial({
      color: item.color,
      emissive: item.color,
      emissiveIntensity: done ? 0.95 : 0.65,
      roughness: 0.24,
      metalness: 0.15,
    });
    const haloMat = new T.MeshBasicMaterial({
      color: done ? '#ffe082' : item.color,
      transparent: true,
      opacity: done ? 0.62 : 0.44,
      side: T.DoubleSide,
      toneMapped: false,
    });
    const halo = new T.Mesh(new T.RingGeometry(0.125, 0.162, 32), haloMat);
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.018;
    badge.add(halo);

    const floatPivot = new T.Group();
    floatPivot.position.y = 0.105;
    badge.add(floatPivot);

    const whaleBody = new T.Mesh(new T.SphereGeometry(0.062, 18, 14), bodyMat);
    whaleBody.scale.set(1.45, 0.88, 0.95);
    floatPivot.add(whaleBody);

    const tail = new T.Mesh(new T.ConeGeometry(0.042, 0.075, 10), bodyMat);
    tail.rotation.z = -Math.PI / 2;
    tail.position.set(-0.088, 0.012, 0);
    floatPivot.add(tail);

    const crownStar = new T.Mesh(
      new T.OctahedronGeometry(0.022, 0),
      new T.MeshBasicMaterial({ color: '#fff3b8', toneMapped: false })
    );
    crownStar.position.set(0.02, 0.076, 0);
    floatPivot.add(crownStar);

    const key = 'sticker-' + id;
    badge.userData.key = key;
    badge.userData.isSticker = true;
    badge.userData.stickerId = id;
    badge.userData.floatPivot = floatPivot;
    badge.userData.haloMat = haloMat;
    badge.userData.bodyMat = bodyMat;
    badge.userData.onActivate = (form) => {
      const msg = collect(id, form);
      bodyMat.emissiveIntensity = 1.15;
      haloMat.color.set('#ffe082');
      haloMat.opacity = 0.75;
      return msg;
    };

    root.add(badge);
    (root.userData.stickerNodes ??= []).push(badge);

    const origin = [x, y + 0.22, z];
    if (typeof target === 'function') {
      target(key, badge, approach, origin);
    } else if (Array.isArray(targets)) {
      targets.push({ key, obj: badge, approach, origin });
    } else if (typeof object === 'function') {
      object(key, badge, x, z, 0.24, 0.24, approach, origin);
    }
    return badge;
  }

  function update3D(root, time, reduced) {
    const list = root?.userData?.stickerNodes;
    if (!list || reduced) return;
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      const fp = b.userData.floatPivot;
      if (!fp) continue;
      fp.position.y = 0.105 + Math.sin(time * 2.2 + i) * 0.018;
      fp.rotation.y = time * 1.15 + i * 0.9;
    }
  }

  function playFinale(stage,close){
    const create=(tag,label)=>{const n=document.createElement(tag);if(label)n.textContent=label;return n;};
    const overlay=create('section');overlay.className='finale-overlay';overlay.setAttribute('aria-label',tr('黄金鲸跃星河','Golden Whale Aurora'));
    const controls=create('div');controls.className='finale-controls';
    const title=create('strong',tr('黄金鲸跃星河','Golden Whale Aurora'));
    const exit=create('button',tr('× 退出演出','× Exit finale'));exit.type='button';exit.onclick=close;
    controls.append(title,exit);
    const outro=create('div');outro.className='finale-outro';outro.hidden=true;
    const card=create('article');card.className='finale-ticket';
    const unlock=HouseState.get('achievements')?.allWhaleStickers;
    const unlockedAt=typeof unlock==='string'?new Date(unlock):new Date();
    const date=new Intl.DateTimeFormat(HouseI18n.isEnglish()?'en':'zh-CN',{dateStyle:'long'}).format(unlockedAt);
    const guest=HouseState.get('visitorNickname')||tr('鲸居来客','Guest of Whale House');
    card.append(create('small',tr('鲸居五鲸巡礼 · 纪念船票','Five Whales · Commemorative Ticket')),create('h2',guest),create('p',tr('解锁于 ','Unlocked ')+date+' · 5 / 5'));
    const thanks=create('p',tr('感谢你把一路的星光带到这里。愿你下次回来，仍有一片海可以慢慢看。','Thank you for carrying the starlight here. May you always have an ocean to return to.'));
    const media=create('div');media.className='finale-media';
    const video=create('video');video.controls=true;video.playsInline=true;video.preload='none';video.hidden=true;
    const good=el=>{el.type='button';return el;};
    const play=good(create('button',tr('▶ 放映自制短片','▶ Play house film')));
    play.hidden=!window.HouseMusicLibrary?.easterEggVideo;
    const local=good(create('button',tr('🎞️ 载入本地彩蛋视频','🎞️ Choose local finale film')));
    const full=good(create('button',tr('⛶ 全屏短片','⛶ Full-screen film')));full.hidden=true;
    const feedback=create('p');feedback.setAttribute('role','status');
    const picker=create('input');picker.type='file';picker.accept='video/mp4,video/webm,.mp4,.webm';picker.hidden=true;
    let blobUrl=null;
    function loadVideo(url){
      video.pause();
      if(blobUrl)URL.revokeObjectURL(blobUrl);
      blobUrl=url.startsWith('blob:')?url:null;
      video.src=url;video.hidden=full.hidden=false;feedback.textContent='';
      video.play().catch(()=>{});
    }
    video.onerror=()=>{feedback.textContent=tr('无法加载短片，可另选本地 MP4 或 WebM。','Could not play this film. You can choose a local MP4 or WebM.');};
    play.onclick=()=>loadVideo('media/easter-egg.mp4');
    local.onclick=()=>picker.click();
    picker.onchange=()=>{if(picker.files[0])loadVideo(URL.createObjectURL(picker.files[0]));picker.value='';};
    full.onclick=()=>{if(video.requestFullscreen)video.requestFullscreen().catch(()=>{});else video.webkitEnterFullscreen?.();};
    media.append(play,local,full,picker,video,feedback);
    outro.append(thanks,card,media);overlay.append(controls,outro);stage.append(overlay);exit.focus();
    const audio=window.HouseAudio;
    const previous=audio?.getMusicState();
    const stopAudio=audio?.playFinale();
    const timer=setTimeout(()=>{outro.hidden=false;},matchMedia('(prefers-reduced-motion: reduce)').matches?300:13500);
    function escape(event){if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();close();}}
    window.addEventListener('keydown',escape,true);
    return ()=>{
      clearTimeout(timer);stopAudio?.();
      if(previous?.track&&!previous.paused&&audio?.getMusicState().track?.id===previous.track.id)audio.resumeMusic();
      window.removeEventListener('keydown',escape,true);
      video.pause();video.removeAttribute('src');video.load();
      if(blobUrl)URL.revokeObjectURL(blobUrl);
      overlay.remove();
    };
  }
  function renderAlbum(container, form = 'child-happy') {
    const el = (tag, cls, text) => {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text !== undefined && text !== null) n.textContent = text;
      return n;
    };
    const found = collectedIds();
    const allDone = found.length >= ITEMS.length;

    const wrap = el('section', 'sticker-album');
    const summary = el('div', 'blog-card');
    summary.style.borderLeft = `4px solid ${allDone ? '#eab308' : '#38bdf8'}`;
    summary.append(
      el('small', 'blog-caption', tr(`当前收集进度 · ${found.length} / ${ITEMS.length}`, `Collection Progress · ${found.length} / ${ITEMS.length}`)),
      el('h3', null, allDone
        ? tr('🌟 深海极光鲸歌彩蛋已解锁！', '🌟 Golden Aurora Whale Finale Unlocked!')
        : tr('寻访散落在鲸居 5 个角落的小鲸鱼徽章', 'Find the 5 Hidden Whale Stickers Across Whale House')),
      el('p', null, allDone
        ? tr('谢谢你走遍了这栋复式小屋的烟火、星夜、书页与深海。现在前往一楼北走廊尽头的「星空水族馆」，巨幅水幕上方已为你点亮黄金极光星环！',
             'Thank you for exploring every corner of Whale House — from kitchen steam and balcony stars to study notes and the deep sea. Visit the Starlit Aquarium to witness the Golden Aurora Halo!')
        : tr('每间代表屋主一段重要日常的房间里，都藏着一枚会呼吸发光的 3D 小鲸鱼徽章。集齐 5 枚即可在星空水族馆唤醒终极深海极光庆典。',
             'Five glowing 3D whale medallions are tucked inside iconic corners of the house. Collect all 5 to awaken the Golden Aurora celebration in the Starlit Aquarium.'))
    );
    if (allDone) {
      const letter = el('blockquote');
      letter.textContent = tr(
        '「致走完这栋小屋的你：把博客做成一间房子，是因为我相信技术与生活从来不是割裂的两件事——书房里写下的架构与代码，和厨房里慢炖的一锅热汤、阳台上等来的一颗流星一样，都是我们认真热爱这个世界的证据。常回来坐坐！」—— 鲸居屋主',
        '“To the guest who walked through every room: code in the study, soup simmering in the kitchen, and a shooting star over the balcony are all proof of loving this world well. Come visit anytime!” — Whale House Creator'
      );
      summary.append(letter);
      const goAqua = el('a', 'blog-action', tr('🐋 前往星空水族馆欣赏极光星环', '🐋 View Golden Aurora in Starlit Aquarium'));
      goAqua.href='#/aquarium';
      const replay=el('button','blog-control',tr('🎬 开启终极彩蛋演出 · 黄金鲸跃星河','🎬 Play the Golden Whale Aurora finale'));
      replay.type='button';replay.onclick=()=>window.dispatchEvent(new Event('whale-finale-request'));
      summary.append(replay,goAqua);
    }
    wrap.append(summary);

    const grid = el('div', 'blog-grid');
    for (const item of ITEMS) {
      const got = found.includes(item.id);
      const card = el('article', 'blog-card');
      card.style.borderLeft = `4px solid ${got ? item.color : '#94a3b8'}`;
      card.append(
        el('small', 'blog-caption', `${item.icon} ${tr(item.place, item.placeEn)} · ${got ? tr('已收集 ✓', 'Collected ✓') : tr('待寻访', 'Unfound')}`),
        el('h3', null, got ? tr(item.name, item.nameEn) : `🔒 ${tr(item.name, item.nameEn)}`),
        el('p', null, got
          ? (item.whispers[form] || item.whispers['child-happy'])
          : tr(`寻宝线索：${item.hint}`, `Hint: ${item.hintEn}`))
      );
      const actions = el('div', 'blog-actions');
      const jump = el('a', 'blog-action', got
        ? tr('回到发现地', 'Visit room')
        : tr('前往该房间寻宝', 'Go search room'));
      jump.href = '#/' + item.room;
      actions.append(jump);
      card.append(actions);
      grid.append(card);
    }
    wrap.append(grid);
    container.append(wrap);
    return true;
  }

  return { ITEMS, count, isCollected, byId, collect, attach3D, update3D, renderAlbum,playFinale };
})();
