(function (root) {
  'use strict';
  const RED = 27, TILE_TYPES = RED + 1, TILE_COUNT = TILE_TYPES * 4;
  const winds = ['南','东','北','西'];
  const zodiac = [
    ['rat','鼠','🐭'],['ox','牛','🐮'],['tiger','虎','🐯'],['rabbit','兔','🐰'],
    ['dragon','龙','🐲'],['snake','蛇','🐍'],['horse','马','🐴'],['goat','羊','🐑'],
    ['monkey','猴','🐵'],['rooster','鸡','🐔'],['dog','狗','🐶'],['pig','猪','🐷']
  ];
  const bonds = [
    ['cheat','蛇鼠一窝','鼠蛇可能暗中换牌，露出破绽时可拍桌抓千。','rat','snake'],
    ['fight','鸡飞狗跳','鸡狗互碰或互杠时，各露出两张手牌。','rooster','dog'],
    ['duel','龙争虎斗','全桌胡牌结算底分翻倍。','dragon','tiger'],
    ['luck','马上封侯','开局每席领 100 铜钱，玩家有机会额外摸到红中。','horse','monkey'],
    ['steal','顺手牵羊','猴偷羊牌时可提醒小羊，获得三巡顺搭牌。','goat','monkey'],
    ['work','牛马打工人','有人开杠时，牛马各送最多 50 铜钱。','ox','horse'],
    ['pig','扮猪吃虎','小猪听牌后会努力维持听牌，此时你胡牌可赢取双倍铜钱。','pig','tiger']
  ];
  const is258 = t => t < 27 && [1,4,7].includes(t % 9);
  // First-time wealth ranges in coins; later rounds use the saved balance.
  const wealth = {
    rat:[2000,5000],ox:[6000,14000],tiger:[24000,56000],rabbit:[4000,10500],
    dragon:[120000,240000],snake:[16000,42000],horse:[8000,19000],goat:[3600,9000],
    monkey:[5000,16000],rooster:[6500,14000],dog:[8500,17000],pig:[20000,48000]
  };
  function startingCoins(id,rng=Math.random){
    const range=wealth[id];
    if(!range)return 1000;
    const [min,max]=range;
    return min+100*Math.floor(rng()*((max-min)/100+1));
  }
  const sorted = arr => arr.sort((a,b) => a-b);
  const next = p => (p+1)%4;
  const rank = { chi:1,pong:2,kong:2,win:3 };
  function shuffled(arr, rng) {
    for(let i=arr.length-1;i>0;i--){
      const j=Math.floor(rng()*(i+1));
      [arr[i],arr[j]]=[arr[j],arr[i]];
    }
    return arr;
  }
  const drawZodiac = (rng=Math.random) => shuffled(zodiac.slice(),rng).slice(0,3).map(([key])=>key);
  function frequencies(hand) {
    const c=Array(TILE_TYPES).fill(0);
    hand.forEach(t=>c[t]++);
    return c;
  }

  // Work from the lowest natural tile. Each attempted set can spend missing tiles from the wildcard pool.
  function decomposes(source, jokers, accepts, pairAllowed, allTriplets) {
    if(source.some(t=>!accepts(t))) return false;
    const c=frequencies(source), failed=new Set();
    function groups(w){
      const i=c.findIndex(Boolean);
      if(i<0)return w%3===0;
      const key=c.join('')+':'+w;
      if(failed.has(key))return false;
      for(let used=Math.min(3,c[i]);used>=1&&3-used<=w;used--){
        c[i]-=used;
        const ok=groups(w-3+used);
        c[i]+=used;
        if(ok)return true;
      }
      if(!allTriplets&&i<27){
        const base=i-i%9;
        for(let s=Math.max(base,i-2);s<=Math.min(i,base+6);s++){
          if(!accepts(s)||!accepts(s+1)||!accepts(s+2))continue;
          // A wildcard can also stand in for an available tile needed by a later set.
          for(let mask=1;mask<8;mask++){
            if(!(mask&(1<<(i-s))))continue;
            const take=[s,s+1,s+2].filter((_,j)=>mask&(1<<j));
            const cost=3-take.length;
            if(cost>w||take.some(t=>!c[t]))continue;
            take.forEach(t=>c[t]--);
            const ok=groups(w-cost);
            take.forEach(t=>c[t]++);
            if(ok)return true;
          }
        }
      }
      failed.add(key);
      return false;
    }
    for(let i=0;i<TILE_TYPES;i++){
      if(!accepts(i)||!pairAllowed(i))continue;
      for(let use=Math.min(2,c[i]);use>=0&&2-use<=jokers;use--){
        c[i]-=use;
        const ok=groups(jokers-2+use);
        c[i]+=use;
        if(ok)return true;
      }
    }
    return false;
  }

  function score(hand, melds, context={}) {
    const open=melds.filter(m=>['chi','pong','kong','added'].includes(m.kind)).length;
    const allowed=t=>t>=0&&t<RED;
    if(hand.length+melds.length*3!==14||melds.some(m=>!m.tiles.every(allowed)))return null;
    const suit=s=>t=>allowed(t)&&Math.floor(t/9)===s&&t<27;
    const natural=hand.filter(t=>t!==RED);
    const jokers=hand.length-natural.length,hard=jokers===0;
    const matches=(accepts,pair=()=>true,trips=false)=>melds.every(m=>m.tiles.every(accepts)&&(!trips||m.kind!=='chi'))&&
      decomposes(natural,jokers,accepts,pair,trips);
    const odd=frequencies(natural).filter(n=>n%2).length;
    const shapes=[];
    const domains=[
      [null,allowed],
      ...[0,1,2].map(s=>['清一色',suit(s)]),
      ['将一色',t=>allowed(t)&&is258(t)]
    ];
    if(!melds.length&&odd<=jokers){
      for(const [title,accepts] of domains)
        if(natural.every(accepts))shapes.push(title?['七小对',title]:['七小对']);
    }
    if(open){
      const special=context.robbing?'抢杠胡':context.afterKong?'杠上开花':null;
      for(const [title,accepts] of domains){
        if(matches(accepts,()=>true,true)){
          shapes.push(['碰碰胡',title,special].filter(Boolean));
        }else if((title||special)&&matches(accepts)){
          shapes.push([title,special].filter(Boolean));
        }
      }
      if(!shapes.length&&matches(allowed,is258))shapes.push(['屁胡']);
    }
    const types=shapes.sort((a,b)=>b.length-a.length)[0]||[];
    if(!types.length)return null;
    const lines=types.map(t=>[t,t==='屁胡'?1:2]);
    if(hard)lines.push(['硬胡',1]);
    const fan=lines.reduce((n,line)=>n+line[1],0);
    return {types,lines,hard,open,fan};
  }

  function create({rng=Math.random,guests=drawZodiac(rng),balances={},round=1,dealer=0}={}) {
    const seats=['player',...guests];
    const effects=bonds.filter(b=>seats.includes(b[3])&&seats.includes(b[4]));
    const has=k=>effects.some(b=>b[0]===k);
    const seat=id=>seats.indexOf(id);
    const wall=shuffled(Array.from({length:TILE_COUNT},(_,i)=>i>>2),rng);
    const players=seats.map((id,i)=>({
      id,hand:sorted(wall.splice(-(i===dealer?14:13))), melds:[], river:[], shown:[],
      coins:Number.isFinite(balances[id])?(balances[id]>0?Math.floor(balances[id]):1000):startingCoins(id,rng),
      redDiscards:0
    }));
    const g={players,wall,round,dealer,effects,turn:dealer,phase:'discard',pending:null,
      drawn:players[dealer].hand.at(-1),afterKong:false,result:null,event:null,notice:null,
      window:null,feed:0,pigReady:false,draws:0,latest:null};
    const protectedTile=t=>t===RED;
    const post=(kind,who,tile,extra={})=>{g.event={kind,who,tile,...extra}};
    const notices=[];
    function notice(bond,kind,who,text){
      g.notice={bond,kind,who,text,at:time};
      notices.push(g.notice);
    }
    let time=0, nextCheat=12+Math.floor(rng()*3)*4, nextSteal=8+Math.floor(rng()*3)*4;
    const money=(from,to,amount)=>{
      const paid=Math.min(players[from].coins,amount);
      players[from].coins-=paid;
      players[to].coins+=paid;
      return paid;
    };
    if(has('luck')){
      players.forEach(p=>p.coins+=100);
      notice('luck','luck',seat('horse'),'全桌各领 100 铜钱，你有机会额外摸到红中。');
    }
    post('deal',dealer);

    function handScore(p,tiles,context){
      return score(tiles,players[p].melds,context);
    }
    function waitingFor(p, hand=players[p].hand) {
      const counts=frequencies(hand);
      return counts.some((n,t)=>n<4&&handScore(p,[...hand,t],{}));
    }
    function finish(who, from, tile, points, kind='win') {
      g.phase='end'; g.pending=null; g.window=null;
      const lines=[], bonus=(has('duel')?2:1)*(who===0&&g.pigReady?2:1);
      const redMultiplier=kind==='win'?1+players[who].redDiscards:1;
      if(kind==='win'){
        const amount=10*2**points.fan*bonus*redMultiplier;
        for(let p=0;p<4;p++){
          if(p!==who&&(from===who||p===from)) lines.push([p,money(p,who,amount)]);
        }
        if(has('duel'))notice('duel','duel',who,'本次胡牌的铜钱结算倍率 ×2。');
        if(who===0&&g.pigReady)notice('pig','pigWin',who,'小猪正在蓄势，你的胡牌结算倍率 ×2。');
      }
      g.result={who,from,tile,points,kind,bonus,redMultiplier,lines};
      post(kind,who,tile);
    }
    function pull(p, supplement=false) {
      g.turn=p;g.pending=null;
      if(!wall.length){finish(null,null,null,null,'drawEnd');return;}
      let tile;
      if(p===0&&has('luck')&&rng()<.13){
        const i=wall.indexOf(RED);
        if(i>=0){
          [tile]=wall.splice(i,1);
          notice('luck','luckyDraw',p,'这次摸到了红中。');
        }
      }
      if(tile===undefined)tile=supplement?wall.shift():wall.pop();
      players[p].hand.push(tile);
      sorted(players[p].hand);
      g.phase='discard';g.drawn=tile;g.afterKong=supplement;g.draws++;
      post(supplement?'supplement':'draw',p,p?null:tile);
      tryWindow();
    }
    function remove(p,tile){
      const player=players[p], i=player.hand.indexOf(tile);
      player.hand.splice(i,1);
      const shown=player.shown.indexOf(tile);
      if(shown>=0)player.shown.splice(shown,1);
    }
    function options(p) {
      const {hand,melds}=players[p], choices=[];
      if(g.phase==='claim'){
        const {from,tile,robbing}=g.pending;
        if(p===from)return [];
        const win=handScore(p,[...hand,tile],{robbing});
        if(win)choices.push({kind:'win',win,tile});
        if(robbing||protectedTile(tile))return choices;
        const n=hand.filter(t=>t===tile).length;
        if(n>=3&&wall.length)choices.push({kind:'kong',take:[tile,tile,tile],tile});
        if(n>=2)choices.push({kind:'pong',take:[tile,tile],tile});
        if(p===next(from)&&tile<27){
          const base=tile-tile%9;
          for(let i=Math.max(base,tile-2);i<=Math.min(tile,base+6);i++){
            const take=[i,i+1,i+2].filter(t=>t!==tile);
            if(take.every(t=>!protectedTile(t)&&hand.includes(t)))choices.push({kind:'chi',take,tile});
          }
        }
        return choices;
      }
      if(g.phase!=='discard'||p!==g.turn)return choices;
      const win=g.drawn!==null&&handScore(p,hand,{afterKong:g.afterKong});
      if(win)choices.push({kind:'win',win,tile:g.drawn});
      if(!wall.length)return choices;
      const counts=frequencies(hand);
      counts.forEach((n,t)=>{
        if(n===4&&!protectedTile(t))choices.push({kind:'concealed',tile:t});
      });
      melds.forEach((m,i)=>{
        if(m.kind==='pong'&&!protectedTile(m.tiles[0])&&counts[m.tiles[0]])choices.push({kind:'added',tile:m.tiles[0],index:i});
      });
      return choices;
    }
    function gift(p){
      if(!has('work'))return;
      let value=0;
      for(const id of ['ox','horse'])if(seat(id)!==p)value+=money(seat(id),p,50);
      if(value)notice('work','work',seat('ox'),(p===0?'你':'开杠者')+'收到 '+value+' 铜钱的开杠红包。');
    }
    function own(p,a){
      const {tile}=a;
      if(a.kind==='win'){finish(p,p,tile,a.win);return;}
      if(a.kind==='added'){
        g.phase='claim';g.pending={from:p,tile,robbing:true,index:a.index};
        post('offerKong',p,tile);
        return;
      }
      const tiles=Array(4).fill(tile);
      tiles.forEach(t=>remove(p,t));
      players[p].melds.push({kind:a.kind,tiles});
      pull(p,true);gift(p);
      post(a.kind,p,tile);
    }
    function discard(p,tile){
      remove(p,tile);
      players[p].river.push(tile);
      if(tile===RED)players[p].redDiscards++;
      g.latest={seat:p,index:players[p].river.length-1};
      g.phase='claim';g.pending={from:p,tile,robbing:false};
      g.drawn=null;g.afterKong=false;
      if(has('pig')&&p===seat('pig')){
        const ready=waitingFor(p);
        if(ready&&!g.pigReady)notice('pig','pig',p,'小猪已听牌并进入蓄势，此时你胡牌有双倍铜钱结算。');
        g.pigReady=ready;
      }
      if(p===seat('goat')&&g.feed)g.feed--;
      post('discard',p,tile);
    }
    function resolve(chosen){
      const {from,tile,robbing,index}=g.pending;
      const claims=[];
      if(chosen)claims.push({who:0,action:chosen});
      for(let p=1;p<4;p++){
        const opts=options(p);
        const action=opts[0]?.kind==='chi'&&rng()<.21?null:opts[0];
        if(action)claims.push({who:p,action});
      }
      claims.sort((a,b)=>rank[b.action.kind]-rank[a.action.kind]||
        (a.who-from+4)%4-(b.who-from+4)%4);
      g.pending=null;
      if(claims[0]?.action.kind==='win'){
        if(robbing)remove(from,tile);
        else players[from].river.pop();
        g.latest=null;
        finish(claims[0].who,from,tile,claims[0].action.win);
        return;
      }
      if(robbing){
        remove(from,tile);
        players[from].melds[index]={kind:'added',tiles:Array(4).fill(tile)};
        pull(from,true);gift(from);post('added',from,tile);
        return;
      }
      if(!claims.length){g.phase='draw';g.turn=next(from);return;}
      const {who,action}=claims[0];
      players[from].river.pop();g.latest=null;
      action.take.forEach(t=>remove(who,t));
      players[who].melds.push({kind:action.kind,tiles:sorted([...action.take,tile]),from});
      g.turn=who;g.phase='discard';
      if(action.kind==='kong'){pull(who,true);gift(who);}
      if(has('fight')&&['pong','kong'].includes(action.kind)&&
          ['rooster','dog'].every(id=>[from,who].includes(seat(id)))){
        for(const p of [from,who])players[p].shown=shuffled(players[p].hand.slice(),rng).slice(0,2);
        notice('fight','fight',[from,who],'鸡和狗各亮出两张手牌。');
      }
      post(action.kind,who,tile);
    }

    function retention(hand,t){
      if(protectedTile(t))return 99;
      const c=frequencies(hand), base=t-t%9;
      let importance=c[t]>1?c[t]*2.4:0;
      if(t<27)for(let i=Math.max(base,t-2);i<=Math.min(base+8,t+2);i++)
        if(i!==t&&!protectedTile(i)&&c[i])importance+=Math.abs(i-t)===1?1.5:.8;
      return importance;
    }
    function selectDiscard(p){
      const {hand,id}=players[p];
      const legal=hand.filter(t=>!protectedTile(t));
      // A ready opponent occasionally risks a joker discard to bid for the higher payout.
      if(legal.length===hand.length-1&&wall.length>10&&rng()<.10&&waitingFor(p,legal))return RED;
      const tiles=[...new Set(legal.length?legal:hand)];
      const favored=id==='dragon'||id==='tiger'||id==='pig'&&g.pigReady;
      const suitCounts=[0,0,0];
      hand.forEach(t=>{if(t<27)suitCounts[Math.floor(t/9)]++});
      const favors=tile=>{
        if(id==='goat'&&g.feed&&!protectedTile(tile)){
          const h=players[0].hand;
          if(handScore(0,[...h,tile],{}))return -90;
          if(h.filter(t=>t===tile).length>=2)return -60;
          if(next(p)===0&&tile<27){
            const base=tile-tile%9;
            for(let s=Math.max(tile-2,base);s<=Math.min(tile,base+6);s++)
              if([s,s+1,s+2].every(t=>t===tile||!protectedTile(t)&&h.includes(t)))return -40;
          }
        }
        return 0;
      };
      return tiles.map(t=>{
        let weight=retention(hand,t)+rng()*.7+favors(t);
        if(id==='pig'&&!g.pigReady)weight=rng()*7+weight*.36;
        if(favored&&t<27)weight+=suitCounts[Math.floor(t/9)]*.75;
        if(favored&&waitingFor(p,hand.filter((_,i)=>i!==hand.indexOf(t))))weight-=25;
        return [t,weight];
      }).sort((a,b)=>a[1]-b[1])[0][0];
    }
    function tryWindow(){
      if(g.window)return;
      if(has('cheat')&&g.draws>=nextCheat){
        nextCheat=g.draws+12+Math.floor(rng()*3)*4;
        if(rng()<.8){
          const who=[seat('rat'),seat('snake')];
          g.window={kind:'cheat',who,ends:time+3200};
          notice('cheat','cheat',who,'鼠和蛇正试图暗中换牌，可以拍桌抓千。');
          return;
        }
      }
      if(has('steal')&&g.draws>=nextSteal){
        nextSteal=g.draws+10+Math.floor(rng()*4)*4;
        if(rng()<.75){
          const who=[seat('monkey'),seat('goat')];
          g.window={kind:'steal',who,ends:time+3000};
          notice('steal','steal',who,'小猴正试图偷换小羊的牌，可以提醒小羊。');
        }
      }
    }
    function trade(a,b,selfish){
      const aHand=players[a].hand,bHand=players[b].hand;
      const candidates=[], readyA=Number(waitingFor(a,aHand)), readyB=Number(waitingFor(b,bHand));
      for(const x of new Set(aHand))for(const y of new Set(bHand)){
        if(x===y||protectedTile(x)||protectedTile(y))continue;
        const restA=aHand.filter((_,i)=>i!==aHand.indexOf(x)),restB=bHand.filter((_,i)=>i!==bHand.indexOf(y));
        const gainA=retention([...restA,y],y)-retention(aHand,x)+8*(Number(waitingFor(a,[...restA,y]))-readyA);
        const gainB=retention([...restB,x],x)-retention(bHand,y)+8*(Number(waitingFor(b,[...restB,x]))-readyB);
        if(gainA>0&&(selfish||gainB>0))candidates.push({x,y,value:gainA+(selfish?0:gainB)});
      }
      candidates.sort((a,b)=>b.value-a.value);
      if(!candidates.length)return false;
      const {x,y}=candidates[0];
      remove(a,x);remove(b,y);
      players[a].hand.push(y);players[b].hand.push(x);
      sorted(players[a].hand);sorted(players[b].hand);
      if(g.turn===a&&g.drawn===x)g.drawn=y;
      if(g.turn===b&&g.drawn===y)g.drawn=x;
      return true;
    }
    function advance(ms){
      time+=ms;
      if(!g.window||time<g.window.ends)return false;
      const {kind,who}=g.window;
      g.window=null;
      const swapped=trade(who[0],who[1],kind==='steal');
      notice(kind,'miss',who,!swapped?'时机已过，这次没有换牌。':
        kind==='cheat'?'鼠和蛇已经暗中换牌，抓千时机已过。':'小猴和小羊的牌已被换过，提醒时机已过。');
      return true;
    }
    function catchCheat(){
      if(g.phase==='end'||!has('cheat'))return false;
      if(g.window?.kind==='cheat'){
        const transfers=g.window.who.map(p=>[p,money(p,0,players[p].coins)]);
        finish(0,0,null,null,'caught');
        g.result.lines=transfers;
        notice('cheat','caught',0,'抓千成功，本局结束。鼠和蛇交出剩余铜钱。');
      }else{
        for(const id of ['rat','snake'])money(0,seat(id),100);
        notice('cheat','wrong',0,'抓千时机未到，你给鼠和蛇各赔至多 100 铜钱。');
      }
      return true;
    }
    function warnGoat(){
      if(g.window?.kind!=='steal')return false;
      g.window=null;g.feed=3;
      notice('steal','help',seat('goat'),'提醒成功。小羊接下来三次出牌会留意你的顺搭牌。');
      return true;
    }
    function canAuto(){
      return g.phase==='claim'?!options(0).length:g.phase!=='end'&&g.turn!==0;
    }
    return {
      g,canAuto,advance,catchCheat,warnGoat,
      takeNotices:()=>notices.splice(0),
      draw(){if(g.phase!=='draw'||g.turn!==0)return false;pull(0);return true;},
      discard(tile){if(g.phase!=='discard'||g.turn!==0||!players[0].hand.includes(tile))return false;discard(0,tile);return true;},
      options:()=>options(0),
      act(choice){
        const choices=options(0);
        const a=typeof choice==='number'?choices[choice]:choices.find(o=>o.kind===choice.kind&&o.tile===choice.tile&&
          String(o.take)===String(choice.take));
        if(!a)return false;
        if(g.phase==='claim')resolve(a);else own(0,a);
        return true;
      },
      pass(){if(g.phase!=='claim'||!options(0).length)return false;resolve(null);return true;},
      auto(){
        if(!canAuto())return false;
        if(g.phase==='claim')resolve(null);
        else if(g.phase==='draw')pull(g.turn);
        else {
          const a=options(g.turn)[0];
          if(a)own(g.turn,a);
          else discard(g.turn,selectDiscard(g.turn));
        }
        return true;
      }
    };
  }
  const api={create,score,startingCoins,drawZodiac,zodiac,bonds,winds,RED,TILE_TYPES,TILE_COUNT};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.HouseMahjongGame=api;
})(globalThis);
