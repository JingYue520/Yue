// Offline-first, context-aware conversational companion system for 大肥鱼 (3 life stages).
// Feels alive & natural WITHOUT requiring any cloud LLM by fusing:
// 1) Live world-state awareness (Beijing hour, active room, weather, lights, collected stickers, books, menu)
// 2) Weighted semantic intent & emotion matcher + visitor nickname memory + anti-repeat deck
// 3) Embodied actions (she can actually change weather, spin vinyl music, toggle lights, search books & give hints!)
// 4) Optional local Ollama / OpenAI-compatible BYOK endpoint with automatic offline fallback.
window.HouseChat = (() => {
  const tr = (zh, en) => window.HouseI18n?.pick(zh, en) || zh;
  const isEn = () => Boolean(window.HouseI18n?.isEnglish?.());

  const STAGE_META = {
    'child-happy': {
      zh: '幼年大肥鱼', en: 'Little Whale', badgeZh: '好奇雀跃 · 寻宝小向导', badgeEn: 'Curious & Cheerful',
    },
    'teen-melancholy': {
      zh: '少年大肥鱼', en: 'Teen Whale', badgeZh: '安静细腻 · 深夜倾听者', badgeEn: 'Quiet & Empathetic',
    },
  };

  function pickFresh(bagKey, list) {
    if (!Array.isArray(list) || !list.length) return '';
    if (list.length === 1) return list[0];
    const last = seenBags.get(bagKey);
    const pool = list.filter(x => x !== last);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    seenBags.set(bagKey, chosen);
    return chosen;
  }

  function beijingHour() {
    try {
      const str = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Shanghai', hour: 'numeric', hourCycle: 'h23',
      }).format(new Date());
      return Number(str);
    } catch (_) {
      return new Date().getHours();
    }
  }

  function timePeriodGreeting(form) {
    const h = beijingHour();
    if (isEn()) {
      if (h < 5) return 'Up so late past midnight? ';
      if (h < 10) return 'Good morning! ';
      if (h < 14) return 'Happy midday! ';
      if (h < 18) return 'Good afternoon! ';
      if (h < 23) return 'Good evening! ';
      return 'Getting late into the night— ';
    }
    if (h < 5) {
      return form === 'child-happy' ? '哇，这么晚还不睡是在偷偷数星星吗？' :
             form === 'teen-melancholy' ? '凌晨的屋子最安静了……你也还没睡呀。' :
             '夜已经很深了呢，要注意别熬太晚哦。';
    }
    if (h < 10) return form === 'child-happy' ? '早上好呀！今天也是元气满满的一天！' : '早安，清晨的阳光和热茶最配了。';
    if (h < 14) return '中午好呀，忙了一上午记得好好吃顿午饭～';
    if (h < 18) return '下午好～犯困的话随时在屋里找把椅子坐坐。';
    if (h < 22) return '晚上好呀，忙完一天欢迎来鲸居松口气。';
    return form === 'teen-melancholy' ? '夜深了，留一盏暖灯陪你待会儿吧。' : '夜深啦，逛完记得早点休息哦。';
  }

  function nextUnfoundSticker() {
    const all = window.HouseStickers?.ITEMS || [];
    const collected = window.HouseState?.get('stickers') || [];
    return all.find(it => !collected.includes(it.id)) || null;
  }

  function randomDishName() {
    const bar = window.HOUSE?.rooms?.kitchen?.shelves?.find(s => s.id === 'bar')?.items?.[0];
    const pool = bar?.pool || [];
    if (!pool.length) return { name: '慢炖番茄牛腩饭', tip: '酸甜浓郁、热气腾腾最治愈' };
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // Core offline natural dialogue generator
  function readingList(parent){
    const pane=document.createElement('section');pane.className='wchat-books';
    const catalog=window.HouseBooks;
    if(!catalog)return;
    for(const category of catalog.categories||[]){
      const books=(catalog.entries||[]).filter(book=>book.category===category.id);
      if(!books.length)continue;
      const details=document.createElement('details'),title=document.createElement('summary');
      title.textContent=tr(category.name,category.nameEn)+' · '+books.length;details.append(title);
      for(const book of books){
        const a=document.createElement('a'),summary=document.createElement('small');
        a.className='wchat-jump';a.href='#/study/books/'+encodeURIComponent(book.category)+'/'+encodeURIComponent(book.id);
        a.textContent=tr(book.title,book.titleEn||book.title);
        summary.textContent=tr(book.summary,book.summaryEn||book.summary);
        a.append(summary);details.append(a);
      }
      pane.append(details);
    }
    parent.append(pane);
  }
  function generateLocalReply(rawText, ctx) {
    const text = rawText.trim();
    const low = text.toLowerCase();
    const { form, roomId } = ctx;
    let visitorName = window.HouseState?.get('visitorNickname') || '';

    // 0. Check if visitor introduced their name ("我叫xxx" / "你可以叫我xxx" / "call me xxx")
    const nameMatch = text.match(/^(?:我叫|叫我|我的名字是|call me|my name is)\s*([\p{L}\p{N}_-]{1,14})(?:[。！？.!?]|$)/iu);
    if (nameMatch && !/谁|什么|大肥鱼|屋主|累|难过|开心/.test(nameMatch[1])) {
      visitorName = nameMatch[1];
      window.HouseState?.set('visitorNickname', visitorName);
      return {
        emote: 'wave',
        topic: 'greeting',
        reply: isEn()
          ? `Nice to meet you, ${visitorName}! I’ll remember your name while you explore Whale House.`
          : form === 'child-happy'
            ? `哇，记住啦！${visitorName}你好呀！以后你来鲸居玩我一眼就能认出你啦！`
            : form === 'teen-melancholy'
              ? `嗯，记在心里了，${visitorName}。很高兴今天能在这间小屋里遇到你。`
              : `很高兴认识你，${visitorName}。请把鲸居当成随时可以来歇脚的朋友家吧。`,
      };
    }

    const callPrefix = visitorName ? (isEn() ? `${visitorName}, ` : `${visitorName}，`) : '';

    // 4. Emotional Empathy: Tired / Stressed / Overworked / Insomnia
    if (/累|疲惫|加班|熬夜|写不动|烦|压力|焦虑|头秃|崩溃|好难|睡不着|失眠|tired|exhausted|stressed|burnout/.test(low)) {
      const pools = {
        'child-happy': [
          `${callPrefix}抱抱你！累了就不要硬撑啦，我把沙发上的大蓝鲸抱枕分你一半，或者我们去厨房热一碗番茄鸡蛋面吃吧！`,
          `摸摸头～写不出来或者太累的时候，躺到卧室软软的大床上听会儿雨声，睡一觉起来就满血复活啦！`,
        ],
        'teen-melancholy': [
          `${callPrefix}我懂那种明明已经很努力、却还是觉得心里沉甸甸的感觉……在这里不用假装精神百倍，哪怕只是靠着窗发十分钟呆也没关系的。`,
          `辛苦了。先把紧绷的肩膀放下来深呼吸一口气吧——天塌不下来，这间小屋永远给你留着一盏不催你的夜灯。`,
        ],
      };
      return {
        emote: 'listen',
        topic: 'comfort',
        actionLink: { label: tr('🛏️ 去奶油卧室躺会儿休息', '🛏️ Rest in the cozy bedroom'), href: '#/bedroom' },
        reply: isEn()
          ? `${callPrefix}You have worked hard today. Take a deep breath and let your shoulders drop—Whale House is always a calm harbor whenever you need a break.`
          : pickFresh('tired:' + form, pools[form] || pools['child-happy']),
      };
    }

    // 5. Emotional Empathy: Sad / Lonely / Melancholy
    if (/难过|伤心|委屈|孤独|不开心|郁闷|迷茫|抑郁|想哭|sad|lonely|down|lost/.test(low)) {
      return {
        emote: 'listen',
        topic: 'comfort',
        actionLink: { label: tr('🐋 去星空水族馆看蓝鲸游过', '🐋 Watch blue whales in the Aquarium'), href: '#/aquarium' },
        reply: isEn()
          ? `I am right here with you. Even the 52-Hz whale swimming through the deep ocean finds quiet company here.`
          : form === 'teen-melancholy'
            ? `${callPrefix}不用勉强自己马上开心起来……不开心的时候，我就安安静静坐在你旁边陪着你。去星空水族馆看一会儿慢慢游动的蓝鲸好不好？`
            : form === 'child-happy'
              ? `${callPrefix}不哭不哭，小肥鱼陪着你呢！把不开心的事装进漂流瓶丢进大海里，我一直都在这儿陪你玩！`
              : `${callPrefix}过来坐一会儿吧。人生总有像阴雨天一样的低潮期，没关系，等雨停之前，这栋屋子会一直稳稳接住你的情绪。`,
      };
    }

    // 6. Compliments / Flattery / Affection ("可爱", "好看", "漂亮", "喜欢你", "真棒", "摸摸")
    if (/可爱|漂亮|好看|美|喜欢你|真棒|厉害|聪明|摸摸|贴贴|真乖|cute|pretty|lovely|awesome|love you/.test(low)) {
      const pools = {
        'child-happy': [
          '嘿嘿嘿，真的吗！被你夸得我的呆毛都要翘到天上去啦！我也最喜欢和你一起逛屋子了！',
          '哇～谢谢夸奖！（开心地原地转半圈）那我带你去找屋里藏起来的亮晶晶小鲸鱼贴纸吧！',
        ],
        'teen-melancholy': [
          '……突、突然这么直白地夸我，会有点不好意思啦。不过……谢谢你愿意来这里陪我说话。',
          '（轻轻抿嘴笑了一下）能听你这么说，今天原本灰蒙蒙的心情好像一下亮了不少。',
        ],
      };
      return {
        emote: 'wave',
        topic: 'compliment',
        reply: isEn()
          ? 'Thank you so much! Making Whale House feel warm and welcoming for you makes my whole day.'
          : pickFresh('comp:' + form, pools[form] || pools['child-happy']),
      };
    }

    // 7. Whale Stickers & Secret Easter Egg Hints!
    if (/贴纸|小鲸鱼|彩蛋|极光|贴纸线索|寻宝|sticker|easter egg|aurora|hint/.test(low)) {
      const foundCount = window.HouseStickers?.count?.() || 0;
      const missing = nextUnfoundSticker();
      if (!missing || foundCount >= 5) {
        return {
          emote: 'cheer',
          topic: 'stickers',
          actionLink: { label: tr('🌟 去水族馆欣赏黄金极光星环', '🌟 See Golden Aurora in Aquarium'), href: '#/aquarium' },
          reply: tr(
            `太厉害啦！你已经集齐全部 5/5 枚小鲸鱼贴纸了！快去一楼北走廊尽头的「星空水族馆」抬头看，深海水幕上方已经为你点亮黄金极光星环啦！`,
            `Amazing! You already found all 5/5 Whale Stickers! Head to the Starlit Aquarium to witness the Golden Aurora Halo!`
          ),
        };
      }
      return {
        emote: 'think',
        topic: 'stickers',
        actionLink: { label: tr(`🧭 带我去${window.HouseI18n?.room(missing.room) || '那个房间'}找找`, `🧭 Go check ${missing.room}`), href: '#/' + missing.room },
        reply: isEn()
          ? `You’ve found ${foundCount}/5 whale stickers so far! Psst—for [${missing.nameEn}], ${missing.hintEn}`
          : form === 'child-happy'
            ? `嘘——我悄悄告诉你哦！你现在找到了 ${foundCount}/5 枚，下一枚【${missing.name}】线索是：${missing.hint}`
            : `目前已经收集了 ${foundCount}/5 枚小鲸鱼徽章啦。偷偷给你透个小线索——【${missing.name}】：${missing.hint}`,
      };
    }

    // 9. Food / What to Eat Today (Live draw from Kitchen recipe pool!)
    if (/吃什么|饿了|美食|做饭|菜谱|哪道菜|晚饭|午饭|早饭|夜宵|好吃|hungry|food|dinner|lunch|breakfast/.test(low)) {
      const dish = randomDishName();
      return {
        emote: 'happy',
        topic: 'food',
        actionLink: { label: tr('🍲 去烟火厨房揭锅盖看菜谱', '🍲 Visit Kitchen food collection'), href: '#/kitchen/stove/favorites' },
        reply: isEn()
          ? `How about "${dish.name}" today? (${dish.tip}) You can also lift the terracotta Dutch oven lid in the kitchen!`
          : form === 'child-happy'
            ? `咕噜噜～我刚才帮你去厨房摇了一支签！今天吃【${dish.name}】（${dish.tip}）好不好？听着就流口水啦！`
            : `${callPrefix}拿不定主意的话，我刚从厨房菜单里帮你挑了一道：【${dish.name}】——${dish.tip}。要不要去厨房揭开陶土炖锅看看屋主的私房菜谱？`,
      };
    }

    // 10. About Owner / Resume / Skills / Tech Stack / Projects / Contact
    if (/屋主.*(是谁|平时|方向|做什么|擅长)|作者介绍|博主是谁|交换友链|怎么造(这栋|鲸居)|about the owner|who is the author/.test(low)) {
      const isContact = /联系|邮箱|github|友链|留言|contact|email|link/.test(low);
      const isProject = /项目|作品|造物|怎么造|架构|project|portfolio|built/.test(low);
      return {
        emote: 'bow',
        topic: 'owner',
        actionLink: isContact
          ? { label: tr('✉️ 打开履历馆联系名片', '✉️ Open Contact Card'), href: '#/resume/contact/identity' }
          : isProject
            ? { label: tr('🛠️ 去造物间查看作品集', '🛠️ View Project Portfolio'), href: '#/studio/bench/house' }
            : { label: tr('📮 查看屋主履历与项目', '📮 View Owner Résumé'), href: '#/resume/timeline/profile' },
        reply: isContact?tr('可以在鲸居的 GitHub 仓库给 JingYue520 公开留言。请勿填写私人信息。','Leave a public message for JingYue520 on GitHub. Keep personal details private.'):isProject
          ? tr('这栋「鲸居」用 Three.js 搭建。二楼「造物间」的沙盘工作台上有项目介绍和技术细节。','Whale House was built with Three.js. Visit the workshop upstairs to explore the projects.')
          : tr('我是'+HOUSE.rooms.resume.profile.name+'，关注'+HOUSE.rooms.resume.profile.role+'。会客馆的展墙上有我的履历和项目。','I’m '+HOUSE.rooms.resume.profile.nameEn+'. Visit the lounge wall for my résumé and projects.'),
      };
    }

    // 11. Games / Mahjong / Boredom
    if (/无聊|有什么好玩|打牌|麻将|玩什么|mahjong|bored/.test(low)) {
      return {
        emote: 'wave',
        topic: 'games',
        actionLink: /麻将|牌|茶|mahjong/.test(low)
          ? { label: tr('🀄 去麻将房开一局通城麻将', '🀄 Play Tongcheng Mahjong'), href: '#/mahjong' }
          : { label: tr('🎮 去电竞房玩《深海星航》', '🎮 Play Whale Starlight Cruise'), href: '#/games/pc' },
        reply: tr(
          '想找点乐子可来对地方啦！一楼新中式胡桃木茶室能搓正宗的 112 张通城麻将（带十二生肖牌友羁绊），二楼赛博电竞房还能玩内置街机《深海星航》和《深海翻牌》！',
          'You can play 112-tile Tongcheng Mahjong with zodiac companions on 1F, or launch Whale Starlight Cruise in the 2F gaming cabin!'
        ),
      };
    }

    // 12. Who are you
    if (/你是谁|你叫什么|你的名字|你.*几岁|(?:两|三)(个)?阶段|who are you|your name|(?:two|three) stages/.test(low)) {
      return {
        emote: 'wave',
        topic: 'identity',
        reply: isEn()
          ? `I’m Big Chubby Fish (大肥鱼), the resident spirit of Whale House! You can switch between my child and teen avatars anytime in the top toolbar.`
          : form === 'child-happy'
            ? '我是住在这栋房子里的小主人「大肥鱼」呀！从顶栏切换到青少年时期的我，就能听听长大一点的我在想什么啦！'
            : '我叫大肥鱼。这栋「鲸居」就像一本立体日记，收着幼年的雀跃和现在的心事。顶栏可以切换到小时候的我。',
      };
    }

    // 13. Greetings / Goodnight / What are you doing
    if (/晚安|睡了|睡觉|再见|拜拜|下次见|good night|bye|see you/.test(low)) {
      return {
        emote: 'bow',
        topic: 'goodnight',
        reply: isEn()
          ? `Good night, ${visitorName || 'friend'}! Sweet dreams, and come back to Whale House anytime.`
          : form === 'child-happy'
            ? `晚安晚安${visitorName ? '，' + visitorName : ''}！祝你梦里也能骑着发光大蓝鲸去银河旅行，下次再来找我玩哦！`
            : `${callPrefix}晚安，做个好梦。鲸居的暖灯一直都在，随时欢迎你再推门回来坐坐。`,
      };
    }
    if (/你好|嗨|哈喽|早安|早上好|下午好|晚上好|在吗|在干嘛|干什么|hello|hi\b|hey\b/.test(low)) {
      return {
        emote: 'wave',
        topic: 'greeting',
        reply: timePeriodGreeting(form)+" "+HouseDialogue.greeting(roomId),
      };
    }

    return null;
  }

  // Optional OpenAI-compatible provider configured by the visitor.
  async function tryOptionalLLM(userText, ctx, cfg, recent) {
    if(!cfg.endpoint||!cfg.model)return null;
    const url=new URL(cfg.endpoint);
    if(!['http:','https:'].includes(url.protocol))return null;
    const roomName=HouseI18n.room(ctx.roomId);
    const stage=STAGE_META[ctx.form]||STAGE_META['child-happy'];
    const headers={'Content-Type':'application/json'};
    if(cfg.apiKey)headers.Authorization='Bearer '+cfg.apiKey;
    const prompt=tr('你是个人博客鲸居里的'+stage.zh+'，当前在'+roomName+'。请针对访客的问题自然简短回答。不确定的事实请明说。'+
      '只回复文字，不执行网站操作，也不要猜测屋主的个人资料。使用访客提问的语言。',
      'You are '+stage.en+' in the Whale House blog, currently in '+roomName+'. Reply briefly in the visitor’s language. '+
      'Be honest about uncertain facts. Answer in text. Do not claim that you have performed site actions or speculate about the host.');
    const res=await fetch(url.href,{method:'POST',headers,signal:AbortSignal.timeout(4500),credentials:'omit',
      body:JSON.stringify({model:cfg.model,messages:[{role:'system',content:prompt},...recent,{role:'user',content:userText}],max_tokens:240,temperature:.65})});
    if(!res.ok)return null;
    const result=await res.json();
    const content=result.choices?.[0]?.message?.content;
    return typeof content==='string'?content.trim().slice(0,2000)||null:null;
  }

  function injectStyles() {
    if (document.getElementById('whale-chat-styles')) return;
    const style = document.createElement('style');
    style.id = 'whale-chat-styles';
    style.textContent = `
      #chat-toggle { background: #f7efe0; border-color: #d6bc8b; color: #563e1b; font-weight: 650; }
      #chat-toggle[aria-pressed="true"] { background: #264e58; border-color: #264e58; color: #fff; }
      #stage.dollhouse-active #whale-head-bubble, #stage.dollhouse-active #whale-chat-panel { display: none !important; }
      #whale-head-bubble {
        position: absolute; z-index: 6; pointer-events: none;
        max-width: min(280px, 68vw); padding: 8px 13px; border-radius: 16px;
        background: rgba(252, 249, 242, 0.95); color: #1f2a36;
        border: 1px solid rgba(212, 190, 138, 0.65);
        box-shadow: 0 8px 24px rgba(15, 23, 36, 0.22);
        font: 500 0.82rem/1.45 "Microsoft YaHei", system-ui, sans-serif;
        transform: translate(-50%, -100%); transition: opacity 0.22s ease;
      }
      #chat-pet {position:absolute;right:18px;bottom:60px;z-index:8;padding:0;border:0;background:transparent;line-height:0;cursor:pointer}
      #chat-pet canvas {width:86px;height:78px;display:block;filter:drop-shadow(0 4px 4px #14213b53)}
      #chat-pet.wchat-pet-docked {position:relative;inset:auto;z-index:auto;flex:none}
      #chat-pet.wchat-pet-docked canvas {width:60px;height:54px}
      #chat-pet.wchat-pet-docked span {display:none}
      #chat-pet span {position:absolute;right:0;bottom:70px;width:max-content;max-width:228px;padding:.45rem .64rem;border-radius:12px;
        background:#fff3de;color:#202e42;font:600 .75rem/1.35 system-ui;pointer-events:none}
      .wchat-progress {padding:4px 12px;color:#c6e7f8}
      .wchat-actions {display:flex;flex-wrap:wrap;gap:4px 8px}
      .wchat-msg.whale button.wchat-jump {background:#16425b;color:#fff;border:0;border-radius:8px;cursor:pointer}
      .wchat-books details {margin:.35rem 0}
      .wchat-books summary {cursor:pointer;color:#dcf6ff}
      .wchat-books a {display:block;margin:.2rem 0 .5rem}
      .wchat-books small {display:block;color:#c2d7e7;font-weight:400}
      #stage.dollhouse-active #chat-pet {display:none}
      #whale-head-bubble::after {
        content: ""; position: absolute; left: 50%; bottom: -6px;
        width: 11px; height: 11px; background: rgba(252, 249, 242, 0.95);
        border-right: 1px solid rgba(212, 190, 138, 0.65);
        border-bottom: 1px solid rgba(212, 190, 138, 0.65);
        transform: translateX(-50%) rotate(45deg);
      }
      #whale-head-bubble[hidden] { display: none; }
      #whale-chat-panel {
        position: absolute; right: 14px; bottom: 72px; z-index: 7;
        width: min(356px, calc(100% - 28px)); max-height: min(440px, calc(100% - 92px));
        display: flex; flex-direction: column; border-radius: 18px;
        background: rgba(24, 31, 44, 0.86); color: #f3f6fb;
        border: 1px solid rgba(255, 236, 200, 0.26);
        backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
        box-shadow: 0 16px 42px rgba(8, 13, 22, 0.38); overflow: hidden;
      }
      #whale-chat-panel[hidden] { display: none; }
      .wchat-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 10px 13px; border-bottom: 1px solid rgba(255,255,255,0.10);
        background: rgba(255,255,255,0.04);
      }
      .wchat-persona { display: flex; flex: 1; flex-direction: column; min-width: 0; }
      .wchat-persona strong { font-size: 0.9rem; color: #fff6e3; }
      .wchat-persona small { font-size: 0.73rem; color: #a9bfd6; }
      .wchat-head-btns { display: flex; gap: 4px; }
      .wchat-icon-btn {
        border: 0; border-radius: 8px; padding: 3px 8px; cursor: pointer;
        background: rgba(255,255,255,0.10); color: #eef4fb; font-size: 0.82rem;
      }
      .wchat-icon-btn:hover { background: rgba(255,255,255,0.22); }
      .wchat-log {
        flex: 1; overflow-y: auto; padding: 11px 12px; display: flex;
        flex-direction: column; gap: 8px; scrollbar-width: thin;
      }
      .wchat-msg {
        max-width: 89%; padding: 8px 11px; border-radius: 13px;
        font-size: 0.82rem; line-height: 1.5; word-break: break-word;
      }
      .wchat-msg.whale {
        align-self: flex-start; background: rgba(255, 247, 232, 0.94); color: #1d2835;
        border-bottom-left-radius: 4px;
      }
      .wchat-msg.visitor {
        align-self: flex-end; background: #2d6a8e; color: #f6fbff;
        border-bottom-right-radius: 4px;
      }
      .wchat-jump {
        display: inline-block; margin-top: 6px; padding: 4px 9px; border-radius: 999px;
        background: #1f4d6b; color: #fff !important; text-decoration: none;
        font-size: 0.75rem; font-weight: 600;
      }
      .wchat-jump:hover { background: #29658c; }
      .wchat-chips {
        display: flex; gap: 5px; overflow-x: auto; padding: 6px 11px;
        border-top: 1px solid rgba(255,255,255,0.08); scrollbar-width: none;
      }
      .wchat-chip {
        flex: none; border: 1px solid rgba(186, 222, 250, 0.28); border-radius: 999px;
        padding: 4px 10px; background: rgba(255,255,255,0.07); color: #e5f1fc;
        font-size: 0.74rem; cursor: pointer; white-space: nowrap;
      }
      .wchat-chip:hover { background: rgba(120, 198, 245, 0.24); border-color: #8ad4ff; }
      .wchat-form {
        display: flex; gap: 6px; padding: 8px 10px;
        border-top: 1px solid rgba(255,255,255,0.10); background: rgba(12, 17, 26, 0.45);
      }
      .wchat-form input {
        flex: 1; min-width: 0; padding: 7px 10px; border-radius: 10px;
        border: 1px solid rgba(255,255,255,0.18); background: rgba(255,255,255,0.09);
        color: #fff; font: inherit; font-size: 0.82rem;
      }
      .wchat-form input::placeholder { color: rgba(226, 236, 248, 0.58); }
      .wchat-form button {
        border: 0; border-radius: 10px; padding: 7px 12px; cursor: pointer;
        background: #d8b475; color: #241c12; font-weight: 650; font-size: 0.8rem;
      }
      .wchat-form button:hover { background: #e6c68a; }
      .wchat-cfg {
        padding: 9px 12px; background: rgba(12, 17, 26, 0.88);
        border-bottom: 1px solid rgba(255,255,255,0.12); display: grid; gap: 6px; font-size: 0.74rem;
      }
      .wchat-cfg[hidden] { display: none; }
      .wchat-cfg input {
        width: 100%; padding: 5px 8px; border-radius: 7px;
        border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.08); color: #fff;
      }
    `;
    document.head.append(style);
  }

  function mount({ stageEl, getForm, getRoom, getScene, onEmote, onFocusCharacter, onOpenChange, onShowMap }) {
    injectStyles();
    if (!stageEl) return null;

    const headBubble = document.createElement('div');
    headBubble.id = 'whale-head-bubble';
    headBubble.hidden = true;

    const panel = document.createElement('section');
    panel.id = 'whale-chat-panel';
    panel.hidden = true;
    panel.setAttribute('aria-label', '与大肥鱼对话');

    const head = document.createElement('header');
    head.className = 'wchat-head';
    const persona = document.createElement('div');
    persona.className = 'wchat-persona';
    const nameNode = document.createElement('strong');
    const badgeNode = document.createElement('small');
    persona.append(nameNode, badgeNode);

    const headBtns = document.createElement('div');
    headBtns.className = 'wchat-head-btns';
    const cfgBtn = document.createElement('button');
    cfgBtn.type = 'button'; cfgBtn.className = 'wchat-icon-btn'; cfgBtn.textContent = '⚙️';
    cfgBtn.title = '可选：连接本地 Ollama 或自定义大模型 API（默认纯离线智能对话）';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button'; closeBtn.className = 'wchat-icon-btn'; closeBtn.textContent = '×';
    headBtns.append(cfgBtn, closeBtn);
    head.append(persona, headBtns);

    // Optional BYOK AI config drawer
    const cfgBox = document.createElement('div');
    cfgBox.className = 'wchat-cfg';
    cfgBox.hidden = true;
    const savedCfg = (() => {
      try { return JSON.parse(localStorage.getItem('whale_house_ai_cfg') || '{}'); } catch (_) { return {}; }
    })();
    const epInput = document.createElement('input');
    epInput.placeholder = 'API 地址（如 http://localhost:11434/v1/chat/completions，留空纯离线）';
    epInput.value = savedCfg.endpoint || '';
    const modelInput = document.createElement('input');
    modelInput.placeholder = '模型名（如 qwen2.5:7b / deepseek-chat）';
    modelInput.value = savedCfg.model || '';
    const keyInput = document.createElement('input');
    keyInput.type = 'password';
    keyInput.placeholder = 'API Key（本地 Ollama 可留空，仅保存在本机浏览器）';
    keyInput.value = savedCfg.apiKey || '';
    const saveCfgBtn = document.createElement('button');
    saveCfgBtn.type = 'button'; saveCfgBtn.className = 'wchat-icon-btn';
    saveCfgBtn.textContent = '保存设置（留空即使用内置离线情境对话）';
    saveCfgBtn.onclick = () => {
      const next = { endpoint: epInput.value.trim(), model: modelInput.value.trim(), apiKey: keyInput.value.trim() };
      try { localStorage.setItem('whale_house_ai_cfg', JSON.stringify(next)); } catch (_) {}
      Object.assign(savedCfg, next);
      cfgBox.hidden = true;
    };
    cfgBox.append(epInput, modelInput, keyInput, saveCfgBtn);
    cfgBtn.onclick = () => { cfgBox.hidden = !cfgBox.hidden; };

    const log = document.createElement('div');
    log.className = 'wchat-log';
    log.setAttribute('role','log');log.setAttribute('aria-label',tr('聊天记录','Conversation'));
    const progress=document.createElement('small');progress.className='wchat-progress';progress.setAttribute('role','status');progress.hidden=true;
    const chips = document.createElement('div');
    chips.className = 'wchat-chips';
    const formEl = document.createElement('form');
    formEl.className = 'wchat-form';
    const input = document.createElement('input');
    input.type = 'text'; input.maxLength = 420;
    const sendBtn = document.createElement('button');
    sendBtn.type = 'submit';
    formEl.append(input, sendBtn);

    panel.append(head, cfgBox, log, progress, chips, formEl);
    const pet=document.createElement('button'),petCanvas=document.createElement('canvas'),petBubble=document.createElement('span');
    pet.id='chat-pet';pet.type='button';pet.setAttribute('aria-label',tr('和大肥鱼聊天','Chat with Little Whale'));
    const petWidth=86;
    petCanvas.width=petWidth*2;petCanvas.height=156;petBubble.hidden=true;
    pet.append(petCanvas,petBubble);stageEl.append(headBubble,panel,pet);
    pet.onclick=()=>{if(!openState)open(true);else petCue('reply',tr('我在听呀～','I’m listening!'),'wave');};
    const petContext=petCanvas.getContext('2d'),calm=matchMedia('(prefers-reduced-motion: reduce)');
    let paintPet=null,petRequest=null;
    function loadPet(){
      const scene=getScene();
      if(!petContext||paintPet||petRequest||!scene?.makeChatPet)return;
      const request=new AbortController();petRequest=request;
      scene.makeChatPet(request.signal,calm.matches)
        .then(paint=>{if(!request.signal.aborted)paintPet=paint;})
        .catch(()=>{})
        .finally(()=>{if(petRequest===request)petRequest=null;});
    }
    loadPet();
    let petUntil=0,petPose='',petMessageUntil=0,nextLine=performance.now()+18000,petFrame=0,lastPetFrame=0;
    function petCue(cue,line,pose,speak=true){
      petUntil=performance.now()+1350;petMessageUntil=petUntil+1150;petPose=pose;
      petBubble.textContent=line;petBubble.hidden=false;
      if(speak)HouseAudio.speakChibiVoice(cue,line);
    }
    const petLines=[
      ['戳我陪你逛屋子呀！','Tap me for a tour!'],
      ['想听歌还是找好书？','Music or a good book?'],
      ['屋里藏了五只小鲸鱼哦！','Five little whales are hiding here!']
    ];
    function animatePet(ms){
      petFrame=requestAnimationFrame(animatePet);
      if(!petContext||document.hidden||stageEl.classList.contains('dollhouse-active')||ms-lastPetFrame<32)return;
      lastPetFrame=ms;
      if(!openState&&ms>nextLine){
        nextLine=ms+18000+Math.random()*10000;
        petCue('',tr(...petLines[Math.floor(Math.random()*petLines.length)]),'sit',false);
      }
      if(ms>petMessageUntil)petBubble.hidden=true;
      const time=ms/1000,pace=time*1.3,still=calm.matches;
      const roaming=!still&&!openState;
      const x=petWidth/2+(roaming?Math.sin(pace)*12:0);
      const pose=ms<petUntil?petPose:time%18>15.5?'sit':roaming?'walk':'idle';
      petContext.setTransform(2,0,0,2,0,0);
      petContext.clearRect(0,0,petWidth,78);
      if(paintPet)paintPet(petContext,x,still?0:time,still?'idle':pose,roaming&&Math.cos(pace)<0?-1:1);
      else {
        petContext.fillStyle='#153754';petContext.font='600 13px system-ui';petContext.textAlign='center';
        petContext.fillText('● ● ●',x,51);
      }
    }
    petFrame=requestAnimationFrame(animatePet);
    window.addEventListener('pagehide',()=>{cancelAnimationFrame(petFrame);petRequest?.abort();petRequest=null;});
    window.addEventListener('pageshow',event=>{if(event.persisted){petFrame=requestAnimationFrame(animatePet);loadPet();}});

    let openState=false,talkingUntil=0,bubbleTimer=null,typeTimer=null,previous=null,submitting=false;
    const greetedRooms=new Set(),recent=[];
    let finishTyping=null;

    function syncHeaderAndChips() {
      const form = getForm() || 'child-happy';
      const roomId = getRoom() || 'living';
      const meta = STAGE_META[form] || STAGE_META['child-happy'];
      nameNode.textContent = '🐟 ' + tr(meta.zh, meta.en);
      badgeNode.textContent = tr(meta.badgeZh, meta.badgeEn) + ' · ' + (window.HouseI18n?.room(roomId) || roomId);
      input.placeholder = tr('试试：带我逛逛、这幅画是什么、找一本 RAG 的书','Try: give me a tour, describe the paintings, or find a book on RAG');
      sendBtn.textContent = tr('发送', 'Send');
      closeBtn.setAttribute('aria-label', tr('收起对话', 'Close chat'));

      chips.replaceChildren();
      for(const {label,query} of HouseDialogue.destinations(roomId)){
        const button=document.createElement('button');
        button.type='button';button.className='wchat-chip';button.textContent=label;
        button.onclick=()=>submitMessage(query);
        chips.append(button);
      }
    }

    function navigate(path){
      if(path.split('/').filter(Boolean).length>2)close();
      if(location.hash!==path)location.hash=path;
    }
    function showOverheadBubble(text, duration = 5600) {
      clearTimeout(bubbleTimer);
      headBubble.textContent = text.length > 66 ? text.slice(0, 65) + '…' : text;
      headBubble.hidden = false;
      bubbleTimer = setTimeout(() => { headBubble.hidden = true; }, duration);
    }

    function appendWhaleMessage({reply,options=[],actionLink,widget}, animateType=true,cue=false) {
      finishTyping?.();
      const msg = document.createElement('div');
      msg.className = 'wchat-msg whale';
      const textSpan = document.createElement('div');
      msg.append(textSpan);
      log.append(msg);

      talkingUntil = performance.now() + Math.min(3600, Math.max(1400, reply.length * 42));
      if(!openState)showOverheadBubble(reply);

      const attachLink = () => {
        const actions=document.createElement('div');actions.className='wchat-actions';
        for(const [index,option] of [...options,...(actionLink?[actionLink]:[])].entries()){
          const control=document.createElement(option.href?'a':'button');
          control.className='wchat-jump';control.textContent=(options.length>1&&option.href?(index+1)+'. ':'')+option.label;
          if(option.href){
            control.href=option.href;
            control.onclick=event=>{if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){event.preventDefault();navigate(option.href);}};
          }else{
            control.type='button';control.onclick=()=>submitMessage(option.query);
          }
          actions.append(control);
        }
        if(actions.children.length)msg.append(actions);
        if(widget==='playlist'||widget==='books'){
          if(widget==='playlist')HouseLivingUI.musicPanel(msg,true);else readingList(msg);
          petCue(widget,widget==='playlist'?tr('歌单来咯♪','Here’s the playlist!'):tr('书单拿来啦！','Here’s the book list!'),'jump');
        }
        log.scrollTop = log.scrollHeight;
      };

      if (!animateType || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        textSpan.textContent = reply;
        attachLink();
        return;
      }
      let idx=0,spoken=false;
      finishTyping=()=>{
        clearInterval(typeTimer);finishTyping=null;textSpan.textContent=reply;attachLink();
      };
      typeTimer=setInterval(()=>{
        idx+=2;textSpan.textContent=reply.slice(0,idx);log.scrollTop=log.scrollHeight;
        if(cue&&!spoken&&idx>=Math.min(26,Math.floor(reply.length*.6))){
          spoken=true;petCue('reply',tr('呐呐，听我说～','Here’s what I found!'),'wave');
        }
        if(idx>=reply.length)finishTyping();
      },28);
    }

    function applyEffect(result,scene){
      const sound=window.HouseAudio;
      switch(result.effect){
        case 'pause':
          if(!sound?.getMusicState().track)return tr('还没有播放曲目。说「展示歌单」就能挑一首。','Nothing has played yet. Ask for the playlist to choose a track.');
          sound.pauseMusic();break;
        case 'resume':
          if(!sound?.getMusicState().track)return tr('还没有可继续的曲目。要先看看歌单吗？','There’s no track to resume yet. Would you like the playlist?');
          sound.resumeMusic();break;
        case 'play':
          if(!sound?.playTrack(result.value))return tr('这首暂时播不了。你可以从歌单里选另一首。','That track is unavailable. Try another one from the playlist.');
          break;
        case 'weather':
          if(!scene?.setWeather)return tr('当前没有打开 3D 场景，暂时无法切换天气。','The 3D view is unavailable, so I can’t switch the weather.');
          scene.setWeather(result.value);break;
        case 'light':
          if(!scene?.setIndoorLight)return tr('当前没有打开 3D 场景，暂时无法调灯。','The 3D view is unavailable, so I can’t change its lights.');
          if(result.value)scene.setIndoorLight(result.value);else scene.cycleIndoorLight();
          break;
      }
      return result.reply;
    }
    async function submitMessage(userText) {
      const clean=String(userText||'').trim();
      if(!clean||submitting)return;
      submitting=true;sendBtn.disabled=true;panel.setAttribute('aria-busy','true');
      input.value='';
      const uNode=document.createElement('div');
      uNode.className='wchat-msg visitor';uNode.textContent=clean;log.append(uNode);log.scrollTop=log.scrollHeight;
      const ctx={form:getForm()||'child-happy',roomId:getRoom()||'living',previous,scene:getScene()};
      let result;
      try{
        result=HouseDialogue.answer(clean,ctx)||generateLocalReply(clean,ctx);
        if(!result&&savedCfg.endpoint&&savedCfg.model){
          progress.hidden=false;progress.textContent=tr('大肥鱼在想怎么回答…','Little Whale is thinking…');
          petCue('thinking',tr('让我想想～','Let me think…'),'sit');
          const text=await tryOptionalLLM(clean,ctx,savedCfg,recent).catch(()=>null);
          if(text)result={topic:'conversation',reply:text};
        }
        if(!result){
          result={topic:'clarify',reply:tr('我还没听明白你想了解什么。可以再具体一点吗？比如问「这间房有什么」「有没有 RAG 的书」，或从下面选一项。',
            'Could you be more specific? Try “what’s in this room?” or “find a book on RAG”, or choose a starting point below.'),
            options:HouseDialogue.destinations(ctx.roomId).slice(0,4)};
        }
        result.reply=applyEffect(result,ctx.scene);
        if(result.map&&!ctx.scene){
          result.reply=tr('3D 沙盘暂时无法打开，先从这些房间入口看看吧。','The 3D map is unavailable. Try these room links instead.');
          result.options=HouseDialogue.roomTour(ctx.roomId).options;
        }
        if(result.topic!=='ack'&&result.topic!=='clarify')previous=result;
        recent.push({role:'user',content:clean},{role:'assistant',content:result.reply});
        if(recent.length>8)recent.splice(0,recent.length-8);
        onEmote?.(result.emote||'wave',1.45);
        appendWhaleMessage(result,!result.navigate&&!result.map,true);
        if(result.navigate)navigate(result.navigate);
        if(result.map&&ctx.scene)onShowMap?.();
      }catch(error){
        console.warn('Whale House chat:',error);
        appendWhaleMessage({reply:tr('刚才那步没能完成。试试直接打开房间的导览，或者换个问题。','That didn’t go through. Try opening the room guide or asking another question.'),
          options:HouseDialogue.destinations(ctx.roomId).slice(0,3)},false);
      }finally{
        submitting=false;sendBtn.disabled=false;panel.removeAttribute('aria-busy');progress.hidden=true;
      }
    }
    formEl.onsubmit=event=>{
      event.preventDefault();
      submitMessage(input.value);
    };
    input.addEventListener('keydown',event=>{
      if(event.key==='Enter'&&(event.isComposing||event.keyCode===229))event.preventDefault();
    });

    function open(withFocus = true) {
      openState = true;
      pet.classList.add('wchat-pet-docked');head.prepend(pet);
      panel.hidden = false;headBubble.hidden=true;
      if(!paintPet)loadPet();
      onOpenChange?.(true);
      syncHeaderAndChips();
      const form = getForm() || 'child-happy';
      const roomId = getRoom() || 'living';
      if (withFocus) onFocusCharacter?.();
      onEmote?.('wave', 1.6);
      const key = `${form}:${roomId}`;
      if (!log.children.length || !greetedRooms.has(key)) {
        greetedRooms.add(key);
        appendWhaleMessage({reply:HouseDialogue.greeting(roomId)},false);
      }
      setTimeout(() => input.focus(), 80);
    }

    function close() {
      if (!openState) return;
      openState = false;
      pet.classList.remove('wchat-pet-docked');stageEl.append(pet);
      panel.hidden = true;headBubble.hidden=true;finishTyping?.();
      onOpenChange?.(false);
    }

    function toggle() {
      if (openState) close();
      else open(true);
      return openState;
    }

    closeBtn.onclick = close;

    return {
      open,
      close,
      toggle,
      refreshContext: syncHeaderAndChips,
      get isOpen() { return openState; },
      get isTalking() { return openState || performance.now() < talkingUntil; },
      updateBubblePosition(screenX, screenY, visible) {
        if (headBubble.hidden) return;
        if (!visible) { headBubble.style.opacity = '0'; return; }
        headBubble.style.opacity = '1';
        headBubble.style.left = `${Math.round(screenX)}px`;
        headBubble.style.top = `${Math.round(Math.max(46, screenY))}px`;
      },
    };
  }

  return { mount };
})();
