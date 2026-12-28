// Public boards and private notes deliberately have separate storage and drafts.
window.HouseMessages = (() => {
  const capacity = HouseState.messageCapacity, size = 16;
  const colors = ['#fff3c4','#d8f0e6','#fce0e6','#dce9f9'];
  const endpoint = location.protocol === 'file:' ? '' : window.HouseMessageAPI;
  const prefix = 'whale.board.v1.';
  const memory = new Map();
  let publicBottles = 0;
  function read(key, fallback) {
    if (memory.has(key)) return memory.get(key);
    try { return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback; }
    catch { return fallback; }
  }
  function store(key, value) {
    try {
      if (value === null) localStorage.removeItem(prefix + key);
      else localStorage.setItem(prefix + key, JSON.stringify(value));
      memory.delete(key);
      return true;
    } catch { memory.set(key, value); return false; }
  }
  function token(bytes = 24) {
    return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), n => n.toString(16).padStart(2,'0')).join('');
  }
  function node(tag, name, text) {
    const n = document.createElement(tag);
    if (name) n.className = name;
    if (text != null) n.textContent = text;
    return n;
  }
  function button(label, fn, name = '') {
    const b = node('button', name, label);
    b.type = 'button'; b.onclick = fn;
    return b;
  }
  async function request(thread, data, since) {
    const url = new URL(endpoint, location.href);
    url.searchParams.set('thread',thread);
    if (since != null) url.searchParams.set('since',since);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const res = await fetch(url, {
        credentials:'omit', cache:'no-store', signal:controller.signal,
        ...(data ? {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)} : {})
      });
      if (!res.ok) throw new Error(String(res.status));
      const result = await res.json();
      if (!result.unchanged && !Array.isArray(result.entries)) throw Error('unavailable');
      return result;
    } finally { clearTimeout(timer); }
  }
  function poolCount(count) {
    publicBottles = count;
    window.dispatchEvent(new Event('whale-bottles'));
  }
  function mount(parent, thread, pinned = []) {
    const tr = HouseI18n.pick;
    const wishes = thread === 'driftWishes', guest = thread === 'guestbook';
    const book = thread.startsWith('book/'), noteKey = thread.slice(5);
    const localKey = book ? 'bookNotes' : guest || wishes ? thread : 'articleNotes';
    const local = () => {
      const value = HouseState.get(localKey);
      const entries = book ? value?.[noteKey] : guest || wishes ? value : value?.[thread];
      return (entries || []).filter(item => !item.pinned);
    };
    function persist(entries) {
      return HouseState.saveMessages(localKey, guest || wishes ? entries :
        {...HouseState.get(localKey), [book ? noteKey : thread]: entries});
    }
    const root = node('section','wh-board');
    root.dataset.kind = wishes ? 'water' : guest ? 'paper' : 'ink';
    const heading = node('div','wb-row');
    const title = wishes ? tr('许愿漂流瓶','Wish bottles') : guest ? tr('来客留言簿','Guestbook') :
      book ? tr('书友留言','Reader discussion') : tr('文章评论','Discussion');
    root.setAttribute('aria-label',title);
    const tabs = node('div','wb-tabs');
    const shared = button(tr('公开留言','Public'),()=>switchTo(true));
    const mine = button(tr('仅自己可见','Private'),()=>switchTo(false));
    if (endpoint) tabs.append(shared);
    tabs.append(mine);
    heading.append(node('strong','wb-title',title),tabs);
    const hint = node('div','wb-hint');
    const form = node('form','wb-editor');
    const who = node('div','wb-row');
    const nick = node('input');
    nick.maxLength = 20; nick.autocomplete = 'off';
    nick.placeholder = tr('昵称选填 · 留空匿名','Nickname · optional');
    nick.setAttribute('aria-label',nick.placeholder);
    nick.onkeydown=e=>{if(e.key==='Enter' && !e.isComposing){e.preventDefault();field.focus();}};
    const swatches = node('div','wb-colors');
    const names = [tr('杏黄','Honey'),tr('薄荷','Mint'),tr('樱粉','Blush'),tr('雾蓝','Mist')];
    const colorsUI = colors.map((color,i) => {
      const b = button('',()=>{ picked = color; updateColors(); saveDraft(); });
      b.title = names[i]; b.setAttribute('aria-label',names[i]); b.style.backgroundColor = color;
      swatches.append(b);return b;
    });
    function updateColors() {
      colorsUI.forEach((b,i)=>b.setAttribute('aria-pressed',String(colors[i] === picked)));
    }
    who.append(nick,swatches);
    const quote = node('div','wb-context');
    const field = node('textarea');
    field.rows = 3; field.maxLength = 600;
    field.setAttribute('aria-label',title);
    const actions = node('div','wb-row');
    const amount = node('small');
    const submit = node('button','wb-send'); submit.type = 'submit';
    actions.append(amount,submit);
    form.append(who,quote,field,actions);
    const notice = node('div','wb-notice');notice.setAttribute('role','status');
    const line = node('div','wb-row wb-summary');
    const count = node('small');
    const refresh = button(tr('刷新留言','Refresh'),()=>sync(true));
    line.append(count,refresh);
    const list = node('div','wb-list');
    const nav = node('nav','wb-pages');
    const prev = button(tr('上一页','Previous'),()=>turn(page-1));
    const next = button(tr('下一页','Next'),()=>turn(page+1));
    const position = node('span');nav.append(prev,position,next);
    root.append(heading,hint,form,notice,line,list,nav);
    parent.append(root);
    let isPublic = Boolean(endpoint), entries = [], revision, page = 0, pending = false;
    let replying = null, picked = colors[0], draftToken, generation = 0;
    const author = entry => entry.author || tr('路过的来客','Guest');
    const key = () => (isPublic ? endpoint : 'private') + ':' + thread;
    const nicknameKey = () => isPublic ? 'publicName' : 'privateName';
    const draftKey = () => 'draft.' + key();
    const ownership = () => 'mine.' + key();
    const feedback = (msg,bad = false) => {
      notice.textContent = msg;
      notice.classList.toggle('wb-error',bad);
    };
    function saveDraft() {
      const data = field.value || replying ? {text:field.value,reply:replying,color:picked,token:draftToken,nick:nick.value} : null;
      if (!store(draftKey(),data)) feedback(tr('存储不可用，草稿仅在当前页面保留。','Draft available on this page only.'),true);
      amount.textContent = field.value.length + ' / 600';
      submit.disabled = pending || !field.value.trim();
    }
    function showReply() {
      quote.hidden = !replying;
      quote.replaceChildren();
      if (!replying) return;
      const target = entries.find(e=>e.id===replying);
      quote.append(node('span','',target ? tr('回复 ','Replying to ') + author(target) + ' · ' + target.text.slice(0,42) :
        tr('回复的留言暂不可见','Original message unavailable')),
        button(tr('取消回复','Cancel reply'),()=>{replying=null;showReply();saveDraft();}));
    }
    function controls(value) {
      pending = value;
      form.setAttribute('aria-busy',String(value));
      field.readOnly = nick.readOnly = value;
      root.querySelectorAll('button').forEach(b=>b.disabled=value);
      submit.disabled = value || !field.value.trim();
      prev.disabled = value || !page;
      next.disabled = value || (page+1)*size>=entries.length;
    }
    function turn(index) {
      page = index; draw();
      line.scrollIntoView({block:'start'});
    }
    function card(entry, index) {
      const el = node('article','wb-card');
      const top = node('div','wb-row wb-meta');
      const name = node('bdi','',entry.pinned ? '📌 ' + (entry.author || tr('屋主','Host')) : author(entry));
      const when = entry.created ? new Date(entry.created).toLocaleString(tr('zh-CN','en'),{dateStyle:'short',timeStyle:'short'}) : entry.date;
      top.append(name,node('small','',when || ''));
      el.append(top);
      el.style.setProperty('--paper',colors.includes(entry.color) ? entry.color : colors[index%4]);
      if (entry.reply) {
        const to = entries.find(e=>e.id===entry.reply);
        el.append(node('div','wb-quote',to ? '↳ ' + author(to) + ' · ' + to.text.slice(0,70) :
          tr('原留言已不在此处','Original message no longer available')));
      }
      el.append(node('div','wb-text',entry.text));
      if (!entry.pinned) {
        const bar = node('div','wb-tools');
        if (isPublic) bar.append(button(tr('回复','Reply'),()=>{
          replying=entry.id;showReply();saveDraft();field.focus();
        }));
        if (!isPublic || read(ownership(),{})[entry.id]) {
          const remove = button(isPublic ? tr('撤回','Retract') : tr('删除','Delete'),()=>{
            bar.replaceChildren(button(tr('确认移除','Confirm removal'),()=>erase(entry)),
              button(tr('取消','Cancel'),draw));
          });
          bar.append(remove);
        }
        el.append(bar);
      }
      return el;
    }
    function draw() {
      const total = Math.max(1,Math.ceil(entries.length/size));
      page = Math.min(page,total-1);
      count.textContent = tr('已收录 ','') + entries.length + ' / ' + capacity +
        tr(' 条 · 满额自动移除最早一条',' entries · Oldest removed at capacity');
      const welcome = !page && (isPublic || !endpoint) ? pinned : [];
      const current = entries.slice().reverse().slice(page*size,(page+1)*size);
      list.replaceChildren(...[...welcome,...current].map(card));
      if (!welcome.length && !current.length) list.append(node('div','wb-empty',isPublic ?
        tr('还没有留言，来写第一条吧。','Start the conversation.') : tr('自己的小记会留在这里。','Your private notes will appear here.')));
      nav.hidden = total<=1;
      position.textContent=(page+1)+' / '+total;
      prev.disabled=!page;next.disabled=page+1>=total;
      showReply();
    }
    function accept(result) {
      entries=result.entries;revision=result.rev;
      if (wishes) poolCount(entries.length);
      draw();
    }
    function failed(error) {
      const msg = {
        400:tr('请检查昵称和正文，去掉不可见控制字符。','Check the nickname and text for control characters.'),
        403:tr('没有权限，请刷新留言后重试。','Permission denied. Refresh and retry.'),
        409:tr('原留言已移除，请取消回复后再发布。','Original removed. Cancel the reply and try again.'),
        429:tr('发得有点快，请稍后再试。','Please wait a minute before posting again.')
      }[error.message];
      feedback(msg || tr('连接中断，请刷新确认。草稿仍在，可重试。','Connection lost. Refresh to check. Your draft is retained.'),true);
    }
    async function sync(manual) {
      if (!isPublic || pending) return;
      const seq = ++generation;
      refresh.disabled=true;
      try {
        const result = await request(thread,null,revision);
        if (seq!==generation) return;
        if (!result.unchanged) accept(result);
        if (manual) feedback(tr('已更新留言','Up to date'));
      } catch (e) {
        if(seq===generation) {
          if (revision===undefined) count.textContent=tr('暂时无法读取留言','Messages unavailable');
          failed(e);
        }
      } finally { if(seq===generation)refresh.disabled=false; }
    }
    function switchTo(pub) {
      generation++;
      isPublic = pub; page = 0; entries = pub ? [] : local(); revision = undefined;
      shared.setAttribute('aria-pressed',String(pub));
      mine.setAttribute('aria-pressed',String(!pub));
      hint.textContent = pub ? tr('无需登录 · 所有人可见，请勿填写个人隐私。昵称未经认证。','Visible to all. No sign-in. Keep personal details private. Names are unverified.') :
        (endpoint ? tr('保存在这个浏览器，不会公开。','Only in this browser. Never published.') :
          tr('本地模式 · 仅保存在当前浏览器，未连接共享留言。','Local mode · Only saved in this browser. No shared service.'));
      refresh.hidden=!pub;
      submit.textContent=pub ? (wishes ? tr('公开投瓶','Post wish') : tr('公开发布','Post publicly')) :
        tr('保存到本机','Save privately');
      field.placeholder=wishes ? tr('写下一个小小的心愿，等潮水捎来回音…','What are you wishing for?') :
        guest ? tr('在鲸居逛到了哪一间？留张小纸条吧…','Which room did you like best?') :
        tr('哪一段让你停下来，又读了一遍？','What made you pause and read it again?');
      const draft=read(draftKey(),{});
      picked=draft.color||colors[0];updateColors();
      replying=draft.reply||null;draftToken=draft.token||token();
      field.value=draft.text||'';nick.value=draft.nick??read(nicknameKey(),'');
      amount.textContent=field.value.length+' / 600';
      feedback(draft.text ? tr('已恢复草稿','Draft restored') : '');
      draw();controls(false);
      if(pub) {
        count.textContent=tr('正在读取公开留言…','Loading public messages…');
        list.replaceChildren(...pinned.map(card));
        sync(false);
      }
    }
    async function erase(entry) {
      if(pending)return;
      if(!isPublic) {
        const updated=entries.filter(item=>item!==entry);
        if(!persist(updated))return feedback(tr('未能删除，请检查本机存储。','Could not update local storage.'),true);
        entries=updated;draw();feedback(tr('已删除','Deleted'));return;
      }
      generation++;controls(true);
      try {
        const owned=read(ownership(),{});
        const result=await request(thread,{action:'remove',id:entry.id,token:owned[entry.id]});
        delete owned[entry.id];store(ownership(),owned);
        if(replying===entry.id){replying=null;saveDraft();}
        accept(result);feedback(tr('已撤回','Retracted'));
      } catch(e) {failed(e);}
      finally {controls(false);}
    }
    form.onsubmit=async event=>{
      event.preventDefault();
      const text=field.value.trim();
      if(pending || !text)return;
      const entry={text,author:nick.value.trim(),color:picked};
      generation++;controls(true);
      feedback(tr('正在保存…','Saving…'));
      let retained=true;
      try {
        if(isPublic) {
          const result=await request(thread,{...entry,action:'post',token:draftToken,reply:replying});
          const owned=read(ownership(),{});
          owned[result.saved]=draftToken;
          retained=store(ownership(),Object.fromEntries(result.entries.filter(e=>owned[e.id]).map(e=>[e.id,owned[e.id]])));
          accept(result);
          // A previous response may have been lost. Never discard newer edits on retry.
          const saved=entries.find(item=>item.id===result.saved);
          if(!saved || saved.text!==entry.text || saved.author!==entry.author || saved.color!==entry.color || saved.reply!==replying){
            draftToken=token();saveDraft();
            feedback(tr('上一版已发布，本次修改仍在草稿中。','Earlier version posted. Your edits are still a draft.'),true);
            return;
          }
        } else {
          const updated=HouseState.appendFifoMessage(local(),{...entry,created:new Date().toISOString()});
          if(!persist(updated))return feedback(tr('本机空间不足或存储已禁用，内容尚未保存。','Storage is full or unavailable. Not saved.'),true);
          entries=updated;
        }
        store(nicknameKey(),entry.author);
        store(draftKey(),null);
        field.value='';amount.textContent='0 / 600';replying=null;draftToken=token();page=0;draw();
        feedback(!isPublic ? tr('已仅存到本机','Saved on this device only') : retained ?
          tr('已发布，其他访客现在可以看到。','Published for everyone.') :
          tr('已发布，本机无法保存撤回凭据。','Posted. This browser could not save the retraction key.'));
        window.HouseAudio?.play(wishes?'water':'page');
      } catch(e) {failed(e);}
      finally {controls(false);}
    };
    field.oninput=nick.oninput=saveDraft;
    field.onkeydown=e=>{
      if(!e.isComposing && e.key==='Enter' && (e.ctrlKey||e.metaKey)){
        e.preventDefault();form.requestSubmit();
      }
    };
    switchTo(isPublic);
    if(endpoint) {
      // Only poll while the board is mounted and the sheet is open.
      const sheet=parent.closest('dialog') || document.getElementById('sheet');
      const timer=setInterval(()=>{
        if(!root.isConnected || (sheet && !sheet.open)) {clearInterval(timer);return;}
        if(!document.hidden && !page && !refresh.disabled && !list.contains(document.activeElement))sync(false);
      },25000);
    }
    return root;
  }
  return {mount, get bottleCount(){return publicBottles;}};
})();
