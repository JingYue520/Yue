window.HouseMahjong = (() => {
  const tr=HouseI18n.pick,english=HouseI18n.isEnglish;
  const windsEn=['South','East','North','West'];
  const titlesEn={cheat:'Partners in Mischief',fight:'Feathers and Fur',duel:'Dragon–Tiger Duel',luck:'Lucky Riders',steal:'A Stolen Tile',work:'Overtime Bonus',pig:'The Quiet Contender'};
  const rulesEn={
    cheat:'Rat and Snake may swap tiles. Catch them while the swap is happening.',
    fight:'When Rooster and Dog claim a pung or kong from one another, both reveal two tiles.',
    duel:'Double coin payouts on winning hands.',
    luck:'Every seat receives 100 coins at the start. You have a chance to draw a red dragon.',
    steal:'Warn Goat while Monkey tries to swap its tile. Goat will help for the next three turns.',
    work:'Ox and Horse each contribute up to 50 coins when someone declares a kong.',
    pig:'Pig tries to stay ready after entering tenpai. Your win pays double while Pig stays ready.'
  };
  const noticeEn={luckyDraw:'You drew a red dragon.',pigWin:'Your payout is doubled while Pig is ready.',miss:'The chance to intervene has passed.',
    caught:'You caught the swap. Rat and Snake surrender their remaining coins.',wrong:'Too early. Pay Rat and Snake up to 100 coins each.',
    help:'Goat will look for tiles to help you on the next three turns.'};
  const actEn={chi:'Chow',pong:'Pung',kong:'Exposed kong',added:'Added kong',concealed:'Concealed kong',win:'Win'};
  const wind=i=>tr(Game.winds[i],windsEn[i]);
  const actionName=kind=>tr(actionLabels[kind],actEn[kind]);
  const Game=window.HouseMahjongGame, Tiles=window.HouseMahjongTiles;
  const animals=Object.fromEntries(Game.zodiac.map(([id,name,icon])=>[id,{name:'小'+name,icon}]));
  const bondTitles=Object.fromEntries(Game.bonds.map(([id,title])=>[id,title]));
  const actionLabels={chi:'吃',pong:'碰',kong:'明杠',added:'补杠',concealed:'暗杠',win:'胡'};
  const sounds={draw:'mahjongDraw',supplement:'mahjongDraw',discard:'mahjongTile',chi:'mahjongChi',pong:'mahjongPong',
    kong:'mahjongKong',added:'mahjongKong',concealed:'mahjongKong',win:'mahjongWin',caught:'mahjongCatch'};
  const dialog=document.getElementById('mahjong-dialog');
  const el=id=>document.getElementById('mj-'+id);
  const name=id=>tr(animals[id]?.name||'大肥鱼',id==='player'||!id?'Whale':id[0].toUpperCase()+id.slice(1));
  const icon=id=>animals[id]?.icon||'🐋';
  const node=(tag,text,cls)=>{
    const n=document.createElement(tag);
    n.textContent=text||'';
    if(cls)n.className=cls;
    return n;
  };
  function button(text,click,cls){
    const b=node('button',text,cls);
    b.type='button';b.onclick=click;return b;
  }
  const play=type=>window.HouseAudio?.play(type);
  let guests=[], match=null, notify=null, lastEvent=null, timer=null, clock=null, noticeTimer=null, lastTick=0, round=0;
  let balances={...(window.HouseState?.get('mahjongCoins')||{})};
  function persist(g){
    let changed=false;
    for(const p of g.players)if(balances[p.id]!==p.coins){balances[p.id]=p.coins;changed=true;}
    if(changed)window.HouseState?.set('mahjongCoins',{...balances});
  }
  function roster(){
    const ids=['player',...guests];
    let seeded=false;
    for(const id of ids){
      if(Number.isFinite(balances[id]))continue;
      balances[id]=Game.startingCoins(id);
      seeded=true;
    }
    if(seeded)window.HouseState?.set('mahjongCoins',{...balances});
    el('roster').replaceChildren(...ids.map((id,p)=>{
      const card=node('div','','mj-roster-card');
      card.append(node('span',icon(id)),node('strong',wind(p)+tr('位 · ',' · ')+name(id)),node('small',(balances[id]>0?balances[id]:1000).toLocaleString()+tr(' 铜钱',' coins')));
      return card;
    }));
    const bonds=Game.bonds.filter(([, , ,first,second])=>guests.includes(first)&&guests.includes(second));
    el('bonds').replaceChildren(...bonds.map(([id,title,text])=>{
      const badge=node('span',tr(title,titlesEn[id]),'mj-bond');badge.title=tr(text,rulesEn[id]);return badge;
    }));
    el('bond-rules').hidden=!bonds.length;
    el('bond-list').replaceChildren(...bonds.flatMap(([id,title,text])=>[
      node('dt',tr(title,titlesEn[id])),node('dd',tr(text,rulesEn[id]))
    ]));
  }
  function shuffle(){
    if(match&&match.g.phase!=='end')return;
    let newGuests;
    do{newGuests=Game.drawZodiac();}while(guests.length&&newGuests.every(id=>guests.includes(id)));
    guests=newGuests;
    notify?.({guests});
    roster();
  }
  function join(send){
    notify=send;round=0;shuffle();
  }
  function message(event,g){
    const who=name(g.players[event.who]?.id);
    const tile=event.tile===null||event.tile===undefined?'':Tiles.label(event.tile);
    if(event.kind==='discard'&&event.tile===Game.RED)
      return who+tr('打出红中：其他人可当赖子胡；出牌者本局胡牌倍率 +1。',' discarded a red dragon. Others may win using it as a joker. The discarder gains +1 to their own win multiplier this round.');
    if(english()){
      const label={deal:' is the dealer.',draw:' drew a tile.',supplement:' drew a replacement tile.',discard:' discarded ',
        offerKong:' announced an added kong. You can claim the tile.',drawEnd:'The wall is empty. Drawn game.',
        win:' wins!',caught:'Rat and Snake were caught swapping tiles.'};
      if(event.kind==='drawEnd'||event.kind==='caught')return label[event.kind];
      return who+(label[event.kind]||(' called '+actionName(event.kind)))+(event.kind==='discard'?tile:tile&&event.kind!=='win'?' · '+tile:'');
    }
    if(event.kind==='deal')return who+'坐庄，牌已理好。';
    if(event.kind==='draw'||event.kind==='supplement')return who+(event.kind==='supplement'?'补牌':'摸牌')+(tile?' · '+tile:'');
    if(event.kind==='discard')return who+'打出'+tile+'。';
    if(event.kind==='offerKong')return who+'要补杠'+tile+'，可抢杠胡。';
    if(event.kind==='drawEnd')return '牌墙摸完，本局流局。';
    if(event.kind==='win')return who+'胡牌！';
    if(event.kind==='caught')return '蛇鼠一窝 · 当场人赃并获！';
    return who+actionLabels[event.kind]+tile+'。';
  }
  function board(g,changed){
    const seatMap=el('table');
    const tile=(t,opts={})=>Tiles.element(t,opts);
    const panels=g.players.map((p,i)=>{
      const panel=node('section','','mj-seat mj-seat-'+i);
      const active=g.phase!=='end'&&g.turn===i;
      panel.classList.toggle('mj-current',active);
      const title=node('div','','mj-seat-title');
      const portrait=node('span',icon(p.id),'mj-avatar');
      portrait.classList.toggle('mj-sneak',Boolean(g.window?.who.includes(i)));
      const id=node('div','','mj-seat-id');
      id.append(node('strong',wind(i)+tr('位 · ',' · ')+name(p.id)),
        node('small',p.coins.toLocaleString()+tr(' 铜钱 · ',' coins · ')+(p.melds.some(m=>['chi','pong','kong','added'].includes(m.kind))?tr('已开口','Open'):tr('未开口','Closed'))));
      if(p.redDiscards)id.append(node('small',tr('打红中 · 胡牌倍率 ×','Red discards · Win multiplier ×')+(1+p.redDiscards)));
      title.append(portrait,id);
      panel.append(title);
      if(i){
        panel.append(node('small',tr('手牌 '+p.hand.length+' 张',p.hand.length+' concealed tiles'),'mj-count'));
        if((p.id==='ox'||p.id==='horse')&&g.effects.some(b=>b[0]==='work')&&g.event.who===i&&g.event.kind==='discard')panel.append(node('p',tr('打完这圈，明天还得早起。','One more round. I have an early start.'),'mj-speech'));
      if(g.pigReady&&p.id==='pig')panel.append(node('span',tr('蓄势','Ready'),'mj-bond'));
        if(g.event.who===i||g.window?.who.includes(i)){
          const text=g.window?.who.includes(i)?p.id==='rat'?tr('吱……这张给你。','Squeak… this one is yours.'):p.id==='snake'?tr('嘶……小声点。','Hiss… keep it down.'):p.id==='monkey'?tr('顺一张应该没人发现。','Nobody will miss one tile.'):tr('咦？','Huh?'):
            message(g.event,g);
          panel.append(node('p',text,'mj-speech'));
        }
      }
      const melds=node('div','','mj-melds');
      for(const m of p.melds){
        const row=node('span','','mj-meld');
        row.setAttribute('aria-label',actionName(m.kind));
        m.tiles.forEach((t,j)=>row.append(tile(t,{back:m.kind==='concealed'&&Boolean(i)&&g.phase!=='end'&&(j===0||j===3)})));
        melds.append(row);
      }
      if(p.shown.length){
        const row=node('span','','mj-meld mj-shown');
        row.append(node('small',tr('露牌','Revealed tiles')));
        p.shown.forEach(t=>row.append(tile(t)));melds.append(row);
      }
      panel.append(melds);
      return panel;
    });
    const center=node('div','','mj-felt');
    const meta=node('div','','mj-felt-meta');
    const turn=(g.turn-g.dealer+4)%4;
    const seatWind=tr(['东','南','西','北'][turn],['East','South','West','North'][turn]);
    meta.append(node('span',tr('第 '+g.round+' 局 · '+name(g.players[g.dealer].id)+'坐庄 · '+seatWind+'风行牌','Round '+g.round+' · '+name(g.players[g.dealer].id)+' deals · '+seatWind+' to play')),node('span',tr('牌墙 '+g.wall.length+' 张',g.wall.length+' tiles left')));
    const markers=node('div','','mj-markers');
    const marker=node('div','','mj-indicator');
    marker.append(tile(Game.RED),node('small',tr('红中 · 赖子','Red dragon · Joker')));
    markers.append(marker);
    const rivers=node('div','','mj-rivers');
    g.players.forEach((p,i)=>{
      const river=node('div','','mj-river mj-river-'+i);
      river.setAttribute('aria-label',wind(i)+tr('位牌河',' discard river'));
      river.append(node('small',wind(i)));
      p.river.forEach((t,j)=>{
        const view=tile(t);
        if(g.latest?.seat===i&&g.latest.index===j){
          view.classList.add('mj-latest');
          if(changed&&g.event.kind==='discard')view.classList.add('mj-dropped');
        }
        river.append(view);
      });
      rivers.append(river);
    });
    if(g.window?.kind==='cheat'){
      const flight=node('div','','mj-flight');
      flight.setAttribute('aria-hidden','true');
      flight.append(Tiles.element(0,{back:true}));
      const slots=[[50,94],[88,52],[50,13],[12,52]];
      const [a,b]=g.window.who.map(s=>slots[s]);
      flight.style.setProperty('--from-x',a[0]+'%');flight.style.setProperty('--from-y',a[1]+'%');
      flight.style.setProperty('--to-x',b[0]+'%');flight.style.setProperty('--to-y',b[1]+'%');
      center.append(flight);
    }
    center.append(meta,markers,rivers);
    seatMap.replaceChildren(...panels,center);
  }
  const scoreLabels={'清一色':'Pure one suit','将一色':'All twos, fives and eights','七小对':'Seven pairs',
    '抢杠胡':'Robbing a kong','杠上开花':'Win after a kong','碰碰胡':'All pungs','屁胡':'Ordinary win',
    '硬胡':'Natural win'};
  function scoreLabel(label){
    const [kind,count]=label.split(' × ');
    return tr(kind,scoreLabels[kind])+(count?' × '+count:'');
  }
  function settle(g){
    const result=el('result');
    result.replaceChildren();result.classList.toggle('mj-caught',g.result?.kind==='caught');
    if(!g.result)return;
    const r=g.result, points=r.points;
    if(r.kind==='drawEnd'){result.textContent=tr('流局 · 牌墙摸完','Draw · The wall is empty');return;}
    const who=name(g.players[r.who].id);
    result.append(node('strong',r.kind==='caught'?tr('蛇鼠一窝 · 当场人赃并获！','Rat and Snake were caught swapping tiles!'):who+(r.from===r.who?tr('自摸',' · Self-draw'):tr('胡牌 · ',' wins · ')+name(g.players[r.from].id)+tr('点炮',' discards the winning tile'))));
    if(points){
      result.append(node('p',points.types.map(scoreLabel).join(tr('、',', '))+' · '+(points.hard?tr('硬胡','Natural win'):tr('软胡','Joker-assisted win'))+tr(' · 开口 ',' · Declared sets: ')+points.open+tr(' 次',' ')),
        node('p',points.lines.map(([label,fan])=>scoreLabel(label)+' +'+fan+tr(' 番',' fan')).join(' · ')+tr(' · 合计 ',' · Total: ')+points.fan+tr(' 番 · 羁绊 ×',' fan · Bond ×')+r.bonus));
      if(r.redMultiplier>1)result.append(node('p',tr('打出红中 ','Red dragons discarded: ')+(r.redMultiplier-1)+tr(' 张 · 额外胡牌倍率 ×',' · Win multiplier ×')+r.redMultiplier));
      const hand=node('div','','mj-winning-hand');
      const tiles=[...g.players[r.who].hand];
      if(r.from!==r.who)tiles.push(r.tile);
      tiles.sort((a,b)=>a-b).forEach(t=>hand.append(Tiles.element(t)));
      result.append(hand);
    }
    const total=r.lines.reduce((n,[,v])=>n+v,0);
    result.append(node('p',tr('赢取 ','Won ')+total+tr(' 铜钱 · ',' coins · ')+r.lines.map(([p,v])=>name(g.players[p].id)+' −'+v).join(' · ')));
    if(g.players.some(p=>!p.coins))result.append(node('p',tr('铜钱见底的牌友下局会领到 1000 铜钱补给。','Players with no coins receive 1,000 for the next round.')));
  }
  function pulse(){
    const time=performance.now(), dt=time-lastTick;lastTick=time;
    if(match?.advance(dt))refresh();
  }
  function stopTimers(){
    clearTimeout(timer);clearInterval(clock);timer=null;clock=null;
  }
  function clearNotices(){
    clearTimeout(noticeTimer);noticeTimer=null;
    el('notice').replaceChildren();
  }
  function showNotices(notices){
    const cards=notices.map(({bond,kind,text})=>{
      const card=node('div','','mj-rule-notice');
      card.append(node('strong',tr(bondTitles[bond],titlesEn[bond])),node('span',tr(text,noticeEn[kind]||rulesEn[bond])));
      return card;
    });
    const stack=el('notice');
    stack.append(...cards);
    while(stack.childElementCount>3)stack.firstElementChild.remove();
    clearTimeout(noticeTimer);
    noticeTimer=setTimeout(clearNotices,4800);
  }
  function refresh(){
    clearTimeout(timer);
    if(!match||!dialog.open)return;
    const {g}=match, event=g.event, notices=match.takeNotices();
    const active=document.activeElement;
    const focus=active?.closest('#mj-hand,#mj-actions,#mj-bond-actions');
    const focusIndex=focus?[...focus.querySelectorAll('button')].indexOf(active):-1;
    const changed=event!==lastEvent;
    if(changed){
      if(sounds[event.kind])play(sounds[event.kind]);
      if(event.kind==='win'&&event.who===0)
        window.HouseState?.unlockAchievement('mahjongWin',{fan:g.result.points.fan,date:new Date().toISOString()});
      lastEvent=event;
    }
    if(notices.length){
      showNotices(notices);
      if(event.kind!=='caught'&&notices.some(n=>['fight','wrong','caught'].includes(n.kind)))play('mahjongCatch');
    }
    persist(g);
    notify?.({activity:{who:g.phase==='end'?null:g.turn,sneak:g.window?.who||[]}});
    board(g,changed);
    settle(g);
    const options=match.options();
    el('message').textContent=g.phase==='draw'&&!g.turn?tr('轮到你摸牌。','Draw a tile.'):
      message(event,g)+(g.phase==='claim'&&options.length?tr(' 你可以响应。',' You may respond.'):'');
    const hand=el('hand'),actions=el('actions'),bondActions=el('bond-actions');
    hand.replaceChildren();actions.replaceChildren();bondActions.replaceChildren();
    const canDiscard=g.phase==='discard'&&g.turn===0;
    const tiles=g.players[0].hand.slice().sort((a,b)=>a-b);
    if(canDiscard&&g.drawn!==null)tiles.splice(tiles.lastIndexOf(g.drawn),1);
    const show=(t,drawn=false)=>{
      const view=Tiles.element(t,{onClick:canDiscard?()=>act(()=>match.discard(t)):null});
      if(drawn)view.classList.add('mj-drawn');
      hand.append(view);
    };
    tiles.forEach(t=>show(t));
    if(canDiscard&&g.drawn!==null)show(g.drawn,true);
    if(g.phase==='draw'&&!g.turn)actions.append(button(tr('摸牌','Draw'),()=>act(match.draw),'mj-primary'));
    options.forEach(o=>{
      const detail=o.kind==='win'?'':o.kind==='chi'?' '+[...o.take,o.tile].sort((a,b)=>a-b).map(Tiles.label).join(' '):' '+Tiles.label(o.tile);
      const text=o.kind==='win'&&g.phase!=='claim'?tr('自摸','Self-draw'):actionName(o.kind)+detail;
      actions.append(button(text,()=>act(()=>match.act(o)),'mj-primary'));
    });
    if(g.phase==='claim'&&options.length)actions.append(button(tr('过','Pass'),()=>act(match.pass)));
    if(g.phase!=='end'){
      const catchButton=button(tr('拍桌抓千！','Catch the swap!'),()=>act(match.catchCheat),'mj-catch');
      catchButton.disabled=!g.effects.some(b=>b[0]==='cheat');
      if(catchButton.disabled)catchButton.title=tr('鼠和蛇同桌时可抓千','Available when Rat and Snake sit together');
      catchButton.classList.toggle('mj-window',g.window?.kind==='cheat');
      bondActions.append(catchButton);
    }
    if(g.window?.kind==='steal')bondActions.append(button(tr('提醒小羊','Warn Goat'),()=>act(match.warnGoat),'mj-window'));
    if(g.phase==='end'){
      actions.append(button(tr('再来一局','Play again'),start,'mj-primary'),button(tr('换一桌牌友','New opponents'),()=>{match=null;shuffle();setup();}));
      clearInterval(clock);clock=null;
    }
    if(focus){
      const buttons=focus.querySelectorAll('button');
      (buttons[Math.min(Math.max(focusIndex,0),buttons.length-1)]||actions.querySelector('button')||el('message')).focus();
    }
    if(match.canAuto())timer=setTimeout(()=>act(match.auto),g.phase==='claim'?410:g.phase==='draw'?325:650);
  }
  function act(action){
    if(!dialog.open||!match)return;
    pulse();
    if(action())refresh();
  }
  function ticker(){
    clearInterval(clock);
    lastTick=performance.now();
    if(match&&match.g.phase!=='end')clock=setInterval(pulse,110);
  }
  function start(){
    match=Game.create({guests,balances,round:++round,dealer:(round-1)%4});
    lastEvent=null;
    clearNotices();
    el('setup').hidden=true;el('board').hidden=false;
    ticker();refresh();
    (el('actions').querySelector('button')||el('message')).focus();
  }
  function setup(){
    stopTimers();
    clearNotices();
    el('setup').hidden=false;el('board').hidden=true;
    roster();el('start').focus();
  }
  function pause(){
    stopTimers();
    clearNotices();
    notify?.({activity:null});
    if(dialog.open)dialog.close();
  }
  function close(){
    pause();match=null;guests=[];notify=null;round=0;
  }
  el('close').onclick=pause;
  el('start').onclick=start;
  el('shuffle').onclick=shuffle;
  dialog.addEventListener('cancel',e=>{e.preventDefault();pause();});
  function renderTea(parent){
    const steps=[tr('温杯','Warm the cups'),tr('注水泡茶','Steep the tea'),tr('分茶入盏','Pour into cups')];
    const notes=[tr('用热水温一温盖碗和茶杯。','Rinse the gaiwan and cups with hot water.'),tr('盖碗中放入乌龙茶，沿杯壁注入热水。','Add oolong and pour hot water down the side of the gaiwan.'),tr('把茶汤分进小杯，闻香再慢慢喝。','Pour into the small cups and sip slowly.')];
    const tray=node('div','','mj-tea'),cup=node('div','','mj-tea-cup'),note=node('p',notes[0]);
    cup.setAttribute('aria-hidden','true');note.setAttribute('role','status');
    let step=0;
    const control=button(steps[0],()=>{
      if(step<3)play('teaPour');
      step=(step+1)%4;cup.dataset.step=step;
      note.textContent=notes[step]||tr('乌龙茶泡好了，趁温热喝一杯。','The oolong is ready. Enjoy it warm.');
      control.textContent=steps[step]||tr('再泡一壶','Brew another pot');
    },'mj-primary');
    tray.append(cup,note,control);parent.append(tray);
  }
  return {join,close,renderTea,open(){
    if(dialog.open)return;
    if(!guests.length)shuffle();
    dialog.showModal();
    if(match){ticker();refresh();}else setup();
  }};
})();
