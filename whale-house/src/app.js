(() => {
  const tr=HouseI18n.pick;
  const gameName=()=>tr('鲸居游戏系统','WhaleOS');
  const tabs={atlas:['🛣️ 公路气象图鉴 (GitHub)','🛣️ Highway Weather Atlas'],online:['🐋 深海星航（实机街机）','🐋 Starlight Cruise'],memory:['🃏 深海记忆翻牌','🃏 Deep Sea Memory'],collection:['🏆 游戏爱好与成就','🏆 Games & Achievements'],stories:['💾 游戏存档故事','💾 Save Stories']};
  const forms={'child-happy':['幼年','Child'],'teen-melancholy':['青少年','Teen']};
  function node(tag,text,cls){
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    if(cls)el.className=cls;
    return el;
  }
  function button(text,click){
    const b=node('button',text);b.type='button';b.onclick=click;return b;
  }
  function card(parent,title,detail,copy,cls=''){
    const article=node('article',null,'whale-card '+cls);
    article.append(node('h3',title),node('small',detail),node('p',copy));
    parent.append(article);
    return article;
  }
  function voices(parent,notes){
    const list=node('dl',null,'whale-voices');
    for(const [form,note] of Object.entries(notes))if(forms[form])list.append(node('dt',tr(...forms[form])),node('dd',note));
    parent.append(list);
  }
  function grid(parent){
    const el=node('div',null,'whale-grid');parent.append(el);return el;
  }
  function collection(parent,data){
    const {player,favorites,achievements}=data;
    parent.append(node('p',tr('示例生涯 · 可在屋主资料中替换','Sample gaming profile'),'whale-kicker'),node('h2',tr(player.name,player.nameEn)));
    const stats=node('div',null,'whale-stats');
    stats.append(node('span',player.year+tr(' 年 · ',' · ')+player.hours+tr(' 小时',' hours')),node('span',player.platinum+tr(' 项白金或全成就',' platinum trophies or completions')));
    parent.append(stats,node('p',tr(player.tags,player.tagsEn).join('  /  '),'whale-muted'),node('h3',tr('偏爱游戏殿堂','Favorite games')));
    const games=grid(parent);
    for(const game of favorites)card(games,tr(game.name,game.nameEn),tr(game.genre,game.genreEn)+' · '+game.hours+tr(' 小时 · ',' hours · ')+ '★'.repeat(game.rating),tr(game.note,game.noteEn));
    parent.append(node('h3',tr('高光成就陈列墙','Achievement showcase')));
    const wall=grid(parent);
    for(const item of achievements){
      const entry=card(wall,tr(item.title,item.titleEn),tr(item.rank,item.rankEn)+' · '+tr(item.game,item.gameEn),tr(item.story,item.storyEn),'rank-'+item.tier);
      voices(entry,tr(item.voices,item.voicesEn));
    }
  }
  function snacks(parent,data){
    const panel=node('section',null,'whale-panel whale-snacks');
    parent.append(panel);
    panel.append(node('p',tr('示例补给单','Sample snack list'),'whale-kicker'),node('h2',tr('深夜开黑能量补给单','Late-night snacks')));
    for(const [heading,items] of [[['常备快乐水','Stocked drinks'],data.drinks],[['零食红榜','Favorite snacks'],data.food]]){
      panel.append(node('h3',tr(...heading)));
      const row=grid(panel);
      for(const item of items)card(row,tr(item.name,item.nameEn),tr(item.tag,item.tagEn),tr(item.note,item.noteEn));
    }
    panel.append(node('h3',tr('大肥鱼的嘴馋评语','Tasting notes from Whale')));
    voices(panel,tr(data.voices,data.voicesEn));
  }
  function atlas(parent,sheet){
    const url='https://appery1.github.io/highway-weather-atlas/';
    const hero=node('div',null,'whale-hero');
    hero.append(node('h2','Highway Weather Atlas'),node('p',tr('公路气象图鉴 · 在线实机','Explore the Highway Weather Atlas online.')));
    const toolbar=node('div',null,'whale-toolbar'),status=node('p',null,'whale-muted'),view=node('div');
    status.setAttribute('role','status');
    let timer;
    function connection(){
      status.textContent=navigator.onLine===false?tr('当前离线。可以切换至深海星航，恢复网络后重试。','You are offline. Try Starlight Cruise while disconnected.'):
        tr('若内嵌画面无法使用，可在新标签页独立打开。','If the embedded view is unavailable, open it in a new tab.');
    }
    function start(){
      clearTimeout(timer);
      connection();
      if(navigator.onLine===false)return;
      const frame=node('iframe');
      frame.title='Highway Weather Atlas';
      frame.allow='fullscreen; gamepad';
      frame.allowFullscreen=true;
      frame.style.cssText='display:block;width:100%;height:min(68vh,750px);min-height:320px;border:1px solid #41627b;border-radius:12px;background:#0b1525';
      status.textContent=tr('正在连接公路气象图鉴…','Connecting to Highway Weather Atlas…');
      frame.onload=frame.onerror=()=>{clearTimeout(timer);connection();};
      frame.src=url;
      view.replaceChildren(frame);
      timer=setTimeout(connection,9000);
    }
    const ext=node('a',tr('↗ 新标签页打开','↗ Open in new tab'),'blog-action');
    ext.href=url;ext.target='_blank';ext.rel='noopener';
    const expand=button(tr('⛶ 沉浸放大','⛶ Enlarge'),()=>{
      const large=sheet.classList.toggle('whale-max');
      expand.textContent=large?tr('还原窗口','Restore window'):tr('⛶ 沉浸放大','⛶ Enlarge');
      expand.setAttribute('aria-pressed',String(large));
    });
    expand.setAttribute('aria-pressed','false');
    toolbar.append(button(tr('▶ 立即在显示器游玩','▶ Play in WhaleOS'),start),button(tr('↻ 重新加载','↻ Reload'),start),expand,ext);
    parent.append(hero,toolbar,status,view);
    connection();
    window.addEventListener('online',connection);window.addEventListener('offline',connection);
    return ()=>{clearTimeout(timer);view.replaceChildren();window.removeEventListener('online',connection);window.removeEventListener('offline',connection);};
  }
  function cruiseBoard(){
    const panel=node('section',null,'whale-card cruise-board');
    const heading=node('h3',tr('游客排行榜 · 前十名','Visitor leaderboard · Top 10'));
    const line=node('div',null,'whale-toolbar');
    const name=node('input');
    name.type='text';name.maxLength=16;name.autocomplete='off';
    name.setAttribute('aria-label',tr('上榜昵称','Leaderboard name'));
    let player=HouseState.get('cruisePlayer');
    if(!/^[0-9a-f]{32}$/.test(player)){
      player=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
      HouseState.set('cruisePlayer',player);
    }
    const guest=tr('游客','Guest')+'-'+player.slice(0,5).toUpperCase();
    name.placeholder=guest;name.value=HouseState.get('cruiseName')||'';
    name.oninput=()=>HouseState.set('cruiseName',name.value);
    const caption=node('p',null,'whale-muted');
    const list=node('ol');
    const notice=node('span',null,'whale-muted');
    notice.setAttribute('role','status');
    line.append(node('span',tr('上榜昵称','Display name')),name,button(tr('刷新榜单','Refresh'),()=>refresh()));
    panel.append(heading,line,caption,list);
    panel.hidden=true;
    let version=0,pending=null;
    const online=/^https?:$/.test(location.protocol) && window.HouseMessageAPI==='/api/messages';
    const local=()=>HouseState.get('cruiseLocalRuns')||[];
    function render(entries,shared){
      caption.textContent=shared
        ?tr('共享榜 · 每个浏览器保留最高分，同分先到优先。昵称会随下一次上榜公开。','Shared · One best per browser. Earlier ties win. Your name is public on your next qualifying score.')
        :tr('本机记录 · 仅显示此浏览器的前十局。连接鲸居排行榜服务即可查看共享榜。','Local · Top ten runs on this browser. Connect to the Whale House server for shared results.');
      list.replaceChildren();
      if(!entries.length)list.append(node('li',tr('暂无成绩，来拿下第一名吧！','No scores yet. Set the first record!')));
      entries.forEach(({name,score,at},i)=>{
        const row=node('li');
        row.append(node('strong',['🥇','🥈','🥉'][i]||String(i+1)),node('bdi',name),
          node('small',new Date(at).toLocaleDateString(tr('zh-CN','en-US'))),node('strong',String(score)));
        list.append(row);
      });
    }
    async function sync(entry){
      const id=++version;
      if(online){
        caption.textContent=tr('正在更新共享榜…','Updating shared scores…');
        const controller=new AbortController();
        const timer=setTimeout(()=>controller.abort(),5000);
        try{
          const res=await fetch('/api/cruise/leaderboard',{
            signal:controller.signal,cache:'no-store',
            ...(entry?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(entry),keepalive:true}:{})
          });
          if(!res.ok)throw Error();
          const data=await res.json();
          if(!Array.isArray(data.entries))throw Error();
          if(id===version)render(data.entries.slice(0,10),true);
          if(entry&&id===version)notice.textContent=tr('已提交共享榜','Score submitted');
          return;
        }catch{
          if(id!==version)return;
        }finally{clearTimeout(timer);}
      }
      render(local(),false);
      if(entry)notice.textContent=tr('本局仅保存在本机','Saved locally only');
    }
    function record(score){
      if(score<=0)return;
      const nick=name.value.replace(/[\p{Cc}\p{Cf}\p{Cs}]/gu,'').trim()||guest;
      const run={name:nick,score,at:new Date().toISOString()};
      HouseState.set('cruiseLocalRuns',[...local(),run].sort((a,b)=>b.score-a.score).slice(0,10));
      pending=sync({player,name:nick,score});
    }
    async function refresh(){
      if(pending)await pending;
      return sync();
    }
    function clearNotice(){version++;notice.textContent='';}
    return {panel,notice,record,refresh,clearNotice};
  }

  function online(parent,sheet,onWin){
    const hero=node('div',null,'whale-hero');
    hero.append(node('p',tr('鲸居游戏厅 · 离线也可游玩','WhaleOS Arcade · Playable offline'),'whale-kicker'),
      node('h2',tr('🐋 深海星航 · 星光巡游','🐋 Whale Starlight Cruise')),
      node('p',tr('四条航道，暗礁最多占两条。W / A 上移，S / D 下移，每按一次换一条。每颗得分 = 基础分（1、3、5、10）× 拾取时的速度倍率。黄金八芒星可抵挡一次撞击（3 秒内）。','Four lanes, at most two blocked. W/A up, S/D down. One lane per press. Each star earns its base points (1, 3, 5 or 10) times your speed multiplier at pickup. Golden stars shield one impact for three seconds.')));
    const toolbar=node('div',null,'whale-toolbar');
    const scoreBadge=node('span',tr('当前得分：0','Score: 0'),'whale-muted');
    let best=Number(window.HouseState?.get('gamesCruiseBest')||0);
    const bestBadge=node('span',tr('最高纪录：','Best: ')+best,'whale-muted');
    const restartBtn=button(tr('▶ 重新启航','▶ Restart'),()=>resetGame());
    const expand=button(tr('⛶ 沉浸放大','⛶ Enlarge'),()=>{
      const large=sheet.classList.toggle('whale-max');
      expand.textContent=large?tr('还原窗口','Restore window'):tr('⛶ 沉浸放大','⛶ Enlarge');
      expand.setAttribute('aria-pressed',String(large));
    });
    expand.setAttribute('aria-pressed','false');
    const board=cruiseBoard();
    const pauseBtn=button('',()=>setPaused(!paused));
    const boardBtn=button('',toggleBoard);
    toolbar.append(restartBtn,pauseBtn,expand,boardBtn,scoreBadge,bestBadge,board.notice);
    const rates=[
      [1,'🐋 巡航','🐋 Cruise'],[1.75,'🌊 逐浪','🌊 Surf'],[2.5,'⚡ 破浪','⚡ Breaker'],
      [3.5,'🔥 极速','🔥 Rush'],[4.5,'🚀 超速','🚀 Hyper']
    ];
    const savedSpeed=Number(HouseState.get('gamesCruiseSpeed'));
    let speed=rates.some(([rate])=>rate===savedSpeed)?savedSpeed:1;
    const rateButtons=rates.map(([rate,zh,en])=>button(tr(zh,en)+' '+rate+'×',()=>{
      speed=rate;HouseState.set('gamesCruiseSpeed',rate);syncRates();
    }));
    function syncRates(){
      rateButtons.forEach((b,i)=>{
        const selected=rates[i][0]===speed;
        b.setAttribute('aria-pressed',String(selected));
        b.style.boxShadow=selected?'inset 0 0 0 2px #82e8ff':'';
      });
    }
    toolbar.append(...rateButtons);syncRates();

    const canvas=document.createElement('canvas');
    canvas.width=720;canvas.height=340;
    canvas.style.cssText='width:100%;height:auto;border-radius:14px;background:#091526;display:block;touch-action:none;cursor:ns-resize;border:1px solid rgba(133,201,230,.28)';
    const g=canvas.getContext('2d');
    const hint=node('p',tr('方向键也可换道，鼠标或触屏可自由移动。按 P 或空格暂停和继续。结束后自动提交成绩，可在游客榜设置公开昵称。','Arrow keys also switch lanes. Move freely with a pointer or touch. Press P or Space to pause or resume. Scores post automatically on game over. Set a public name in Top 10.'),'whale-muted');
    parent.append(hero,toolbar,board.panel,canvas,hint);

    const lanes=4,laneHeight=canvas.height/lanes;
    const center=i=>(i+.5)*laneHeight;
    const clampLane=i=>Math.max(0,Math.min(lanes-1,i));
    const laneAt=y=>clampLane(Math.floor(y/laneHeight));
    let lane=1,whaleY=center(lane),targetY=whaleY,vy=0;
    let score=0,baseScore=0,alive=true,paused=false,celebrated=false,raf=0,tick=0,last=null,shield=0,starClock=0,reefClock=0;
    const pearls=[],reefs=[],popups=[],stars=Array.from({length:38},(_,i)=>({x:(i*97)%720,y:(i*61)%340,r:1+(i%3)*.6,s:.5+(i%4)*.35}));

    function syncControls(){
      pauseBtn.disabled=!alive;
      pauseBtn.textContent=paused?tr('▶ 继续','▶ Resume'):tr('⏸ 暂停','⏸ Pause');
      pauseBtn.setAttribute('aria-pressed',String(paused));
      boardBtn.setAttribute('aria-expanded',String(!board.panel.hidden));
      boardBtn.textContent=board.panel.hidden?tr('🏆 游客榜','🏆 Top 10'):tr('收起榜单','Hide scores');
    }
    function setPaused(value){
      if(!alive||paused===value)return;
      paused=value;last=null;
      if(!paused)board.panel.hidden=true;
      syncControls();
      if(!raf)raf=requestAnimationFrame(loop);
    }
    function toggleBoard(){
      board.panel.hidden=!board.panel.hidden;
      if(!board.panel.hidden){setPaused(true);board.refresh();}
      syncControls();
    }
    function resetGame(){
      lane=1;whaleY=targetY=center(lane);vy=0;score=0;baseScore=0;alive=true;paused=false;celebrated=false;tick=0;last=null;
      pearls.length=0;reefs.length=0;popups.length=0;shield=0;starClock=reefClock=0;
      scoreBadge.textContent=tr('当前得分：0','Score: 0');
      board.panel.hidden=true;board.clearNotice();syncControls();
      if(!raf)raf=requestAnimationFrame(loop);
      window.HouseAudio?.play('sky');
    }

    const directions={w:-1,a:-1,arrowup:-1,arrowleft:-1,s:1,d:1,arrowdown:1,arrowright:1};
    function onKey(e){
      if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.target?.isContentEditable||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName))return;
      const key=e.key.toLowerCase(),dir=directions[key];
      if(!dir&&key!=='p'&&key!==' ')return;
      e.preventDefault();
      if(e.repeat)return;
      if(!alive){if(key===' ')resetGame();return;}
      if(!dir){setPaused(!paused);return;}
      if(paused)return;
      lane=clampLane((lane??laneAt(whaleY))+dir);
      targetY=center(lane);
    }
    function onVisibility(){if(document.hidden)setPaused(true);}
    window.addEventListener('keydown',onKey);
    document.addEventListener('visibilitychange',onVisibility);
    function point(e){
      if(!alive||paused)return;
      const r=canvas.getBoundingClientRect();
      lane=null;
      targetY=Math.max(32,Math.min(308,(e.clientY-r.top)/(r.height||1)*canvas.height));
    }
    canvas.addEventListener('pointermove',point);
    canvas.addEventListener('pointerdown',e=>{
      if(!alive)resetGame();
      else if(paused)setPaused(false);
      else point(e);
    });

    function spawnReefs(){
      // Reserve at least two clear lanes across all waves currently on screen.
      const used=new Set(reefs.map(r=>r.lane));
      const available=[0,1,2,3].filter(i=>!used.has(i));
      function add(i){
        reefs.push({lane:i,x:750,y:center(i),r:17+Math.random()*11,speed:3.3+Math.min(2.6,baseScore*.09)});
      }
      if(used.size===2){
        // Reuse the newest lane so the older one can clear and rotate out.
        add(reefs[reefs.length-1].lane);
      }else{
        add(available.splice(Math.floor(Math.random()*available.length),1)[0]);
        if(!used.size&&Math.random()<.35)add(available[Math.floor(Math.random()*available.length)]);
      }
    }

    // Keep the reef difficulty curve independent of bonus points.
    function advance(step){
      const delta=targetY-whaleY;
      vy=lane===null?delta*(1-Math.pow(.84,step)):Math.sign(delta)*Math.min(Math.abs(delta),11*step);
      whaleY+=vy;

      starClock+=step;reefClock+=step;
      if(starClock>=46){
        starClock-=46;
        const chance=Math.random();
        const type=chance<.035?3:chance<.14?2:chance<.43?1:0;
        pearls.push({x:740,y:center(Math.floor(Math.random()*lanes)),type,born:tick});
      }
      if(reefClock>=68){
        reefClock-=68;
        spawnReefs();
      }
      for(let i=pearls.length-1;i>=0;i--){
        const p=pearls[i];p.x-=[3.4,3.8,5.3,4.0][p.type]*step;
        p.drawY=p.y+Math.sin((tick-p.born)*.10)*[0,12,16,6][p.type];
        if(Math.hypot(p.x-138,p.drawY-whaleY)<28){
          const base=[1,3,5,10][p.type],value=base*speed;
          pearls.splice(i,1);baseScore+=base;score+=value;
          if(p.type===3)shield=3;
          popups.push({x:p.x,y:p.drawY,value,life:.85});
          scoreBadge.textContent=tr('当前得分：','Score: ')+score;
          window.HouseAudio?.play('sticker');
          if(score>best){
            best=score;bestBadge.textContent=tr('最高纪录：','Best: ')+best;
            window.HouseState?.set('gamesCruiseBest',best);
          }
          if(score>=10&&!celebrated){celebrated=true;onWin?.();}
          continue;
        }
        if(p.x<-20)pearls.splice(i,1);
      }
      for(let i=reefs.length-1;i>=0;i--){
        const rf=reefs[i];rf.x-=rf.speed*step;
        if(Math.hypot(rf.x-138,rf.y-whaleY)<rf.r+13){
          if(shield>0){shield=0;reefs.splice(i,1);window.HouseAudio?.play('switch');continue;}
          alive=false;syncControls();board.record(score);window.HouseAudio?.play('drawer');break;
        }
        if(rf.x<-40)reefs.splice(i,1);
      }
    }

    function loop(now){
      raf=0;
      if(!canvas.isConnected)return;
      const dt=paused||last===null?0:Math.min(.05,(now-last)/1000);
      last=now;
      // Check collisions at most one normal-speed frame apart, even at 4.5×.
      const step=dt*60*speed;
      const slices=Math.max(1,Math.ceil(step-1e-9));
      for(let i=0;i<slices;i++){
        tick+=dt*60/slices;
        shield=Math.max(0,shield-dt/slices);
        if(alive&&step>0)advance(step/slices);
      }
      const grad=g.createLinearGradient(0,0,0,340);
      grad.addColorStop(0,'#0b1d36');grad.addColorStop(1,'#06101e');
      g.fillStyle=grad;g.fillRect(0,0,720,340);

      g.save();
      const active=lane??laneAt(whaleY);
      g.fillStyle='rgba(68,194,238,.09)';
      g.fillRect(0,active*laneHeight,canvas.width,laneHeight);
      g.setLineDash([6,9]);g.strokeStyle='rgba(145,214,244,.28)';g.lineWidth=1;
      g.textAlign='center';g.font='bold 13px system-ui';
      for(let i=0;i<lanes;i++){
        if(i){g.beginPath();g.moveTo(0,i*laneHeight+.5);g.lineTo(canvas.width,i*laneHeight+.5);g.stroke();}
        g.fillStyle=i===active?'#99ebff':'#6585a8';
        g.fillText(String(i+1),20,center(i)+5);
      }
      g.restore();

      // Drifting background starlight currents
      g.fillStyle='rgba(180,232,255,0.48)';
      for(const st of stars){
        if(alive)st.x-=st.s*step;
        if(st.x<0)st.x=720;
        g.beginPath();g.arc(st.x,st.y,st.r,0,Math.PI*2);g.fill();
      }

      for(const p of pearls){
        g.save();g.translate(p.x,p.drawY??p.y);
        g.fillStyle=g.strokeStyle=['#ffe082','#82e8ff','#d59afa','#fff4ba'][p.type];
        g.shadowColor=g.fillStyle;g.shadowBlur=15;
        if(p.type===0){g.beginPath();g.arc(0,0,7.5,0,Math.PI*2);g.fill();}
        else if(p.type===2){
          g.rotate(tick*.035);g.beginPath();g.ellipse(0,0,16,6,0,0,Math.PI*2);g.stroke();
          g.strokeStyle='#ffcb74';g.beginPath();g.ellipse(0,0,15,5,Math.PI/2,0,Math.PI*2);g.stroke();
          g.beginPath();g.arc(0,0,4,0,Math.PI*2);g.fill();
        }else{
          const tips=p.type===3?8:4;g.beginPath();
          for(let j=0;j<tips*2;j++){
            const angle=j*Math.PI/tips-Math.PI/2;
            const radius=j%2?(p.type===3?5:6):15;
            g.lineTo(Math.cos(angle)*radius,Math.sin(angle)*radius);
          }
          g.closePath();g.fill();
        }
        g.restore();
      }
      for(let i=popups.length-1;i>=0;i--){
        const p=popups[i];p.life-=dt;p.y-=dt*37;
        if(p.life<=0){popups.splice(i,1);continue;}
        g.save();g.globalAlpha=Math.min(1,p.life*3);g.font='bold 18px system-ui';g.fillStyle='#ffebae';
        g.fillText('+'+p.value,p.x,p.y);g.restore();
      }
      // Draw obsidian coral reefs
      for(const rf of reefs){
        g.fillStyle='#243b55';g.strokeStyle='#53789e';g.lineWidth=2;
        g.beginPath();g.arc(rf.x,rf.y,rf.r,0,Math.PI*2);g.fill();g.stroke();
      }
      // Draw bioluminescent blue whale avatar
      g.save();
      g.translate(138,whaleY);
      if(shield>0){
        g.strokeStyle='#ffd47c';g.lineWidth=2;g.shadowColor='#ffbf4d';g.shadowBlur=14;
        g.beginPath();g.ellipse(0,0,40,25,0,0,Math.PI*2);g.stroke();g.shadowBlur=0;
      }
      g.rotate(Math.max(-.32,Math.min(.32,vy*.04)));
      const tailWag=Math.sin(tick*.22)*7;
      g.fillStyle='#56c7f5';
      g.beginPath();g.ellipse(0,0,26,14,0,0,Math.PI*2);g.fill();
      g.fillStyle='#c4f0ff';
      g.beginPath();g.ellipse(4,5,17,6,0,0,Math.PI*2);g.fill();
      g.fillStyle='#3da9db';
      g.beginPath();g.moveTo(-22,0);g.lineTo(-37,-10+tailWag);g.lineTo(-33,0);g.lineTo(-37,10+tailWag);g.closePath();g.fill();
      g.fillStyle='#09192b';g.beginPath();g.arc(15,-3,2.3,0,Math.PI*2);g.fill();
      g.restore();

      if(paused||!alive){
        g.save();
        g.fillStyle='rgba(6,14,26,0.68)';g.fillRect(0,0,720,340);
        g.fillStyle='#eef7ff';g.textAlign='center';g.font='bold 24px "Microsoft YaHei",sans-serif';
        g.fillText(paused?tr('已暂停','Paused'):tr('触碰暗礁 · 本次收集 '+score+' 分','Reef hit · '+score+' points'),360,152);
        g.fillStyle='#9ad8f5';g.font='16px "Microsoft YaHei",sans-serif';
        g.fillText(paused?tr('点击画面或按 P / 空格继续','Click or press P / Space to resume'):tr('点击画面、按空格键或点上方「重新启航」再来一局','Click the game or press Space to restart.'),360,192);
        g.restore();
        return;
      }
      raf=requestAnimationFrame(loop);
    }
    syncControls();
    raf=requestAnimationFrame(loop);
    return ()=>{
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown',onKey);
      document.removeEventListener('visibilitychange',onVisibility);
    };
  }
  function render(parent,{sheet,data,stories,page='online',story,renderMemory,onWin,onView}){
    sheet.classList.add('whale-sheet');
    const shell=node('section',null,'whale-panel');
    const top=node('header',null,'whale-status'),dock=node('nav',null,'whale-dock'),main=node('div',null,'whale-main');
    top.append(node('strong',gameName()),node('span',tr('鲸居 · 电竞房','Whale House · Gaming Room')));
    dock.setAttribute('aria-label',tr('鲸居游戏系统功能','WhaleOS apps'));
    const workspace=node('div',null,'whale-workspace');
    workspace.append(dock,main);shell.append(top,workspace);parent.append(shell);
    let cleanup=null;
    const links=new Map();
    function show(id,entry){
      onView(id,entry);
      cleanup?.();cleanup=null;
      sheet.classList.remove('whale-max');
      main.replaceChildren();
      for(const [key,b] of links)b.setAttribute('aria-current',key===id?'page':'false');
      if(id==='online')cleanup=online(main,sheet,onWin);
      if(id==='atlas')cleanup=atlas(main,sheet);
      if(id==='collection')collection(main,data);
      if(id==='memory')cleanup=renderMemory(main);
      if(id==='stories'){
        main.append(node('h2',tr('游戏存档故事','Save Stories')));
        if(entry){
          main.append(node('h3',tr(entry.title,entry.titleEn)),...tr(entry.body,entry.bodyEn).map(p=>node('p',p)),button(tr('返回存档故事','Back to Save Stories'),()=>show('stories')));
        }else{
          const list=grid(main);
          for(const item of stories){
            const tile=card(list,tr(item.title,item.titleEn),tr('示例存档','Sample save'),tr(item.body,item.bodyEn)[0]);
            tile.append(button(tr('读取存档','Load save'),()=>show('stories',item)));
          }
        }
      }
    }
    for(const [id,label] of Object.entries(tabs)){
      const tab=button(tr(...label),()=>show(id));links.set(id,tab);dock.append(tab);
    }
    show(page,story);
    return ()=>{cleanup?.();sheet.classList.remove('whale-sheet','whale-max');};
  }
  window.HouseWhaleOS={render,snacks};
})();

(async () => {
  const {rooms,main,annex,aliases}=HOUSE;
  const I=HouseI18n,tr=I.pick;
  const houseName=()=>tr('鲸居','Whale House');
  const bedroomActions=['bed','curtain','mirror','bedLamp'];
  const blogRooms=['study','studio','resume','memory','aquarium'];
  const exhibitRooms=[...blogRooms,'hallBath','gallery'];
  const el=id=>document.getElementById(id), sheet=el('sheet'),body=el('sheet-body');
  const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
  function icon(name){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
    for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
    for(const [tag,attrs] of HouseIcons[name]||[]){const child=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))if(k!=='key')child.setAttribute(k,v);svg.append(child)}
    return svg;
  }
  document.querySelectorAll('[data-icon]').forEach(n=>n.replaceWith(icon(n.dataset.icon)));
  const href=(...parts)=>'#/'+parts.filter(Boolean).join('/');
  const shortcuts=HouseBlog.dock(()=>setMap(!mapOpen));
  const search=HouseBlog.palette();
  function anchor(text,url,cls='row'){const a=make('a',text,cls);a.href=url;a.append(icon('chevron-right'));return a}
  for(const [ids,parent] of [[main,el('rooms')],[annex,el('annex')]])for(const id of ids){
    const a=make('a');a.href=href(id);a.dataset.room=id;a.append(icon(rooms[id].icon),make('span',I.room(id)));parent.append(a)}
  let scene=null,current='',pins=false,toastTimer=null,mapOpen=false,viewName='背后';
  let guideLabels=HouseState.get('guideLabels')!==false;
  function syncGuide(){
    const mode=el('dollhouse-toggle'), guide=el('guide-toggle');
    mode.textContent=mapOpen?tr('🐟 大肥鱼自由漫游','🐟 Free roam'):tr('🗺️ 全屋沙盘导览','🗺️ House map');
    mode.setAttribute('aria-pressed',String(mapOpen));
    guide.textContent=guideLabels?tr('🧭 隐藏导览标签','🧭 Hide guides'):tr('🧭 显示导览标签','🧭 Show guides');
    guide.setAttribute('aria-pressed',String(guideLabels));
  }
  function dismissIntro(){
    el('guide-intro').hidden=true;
    HouseState.set('guideIntroSeen',true);
  }
  function setMap(enabled){
    if(!scene||mapOpen===enabled)return;
    if(enabled)endFinale();
    mapOpen=enabled;
    if(enabled){dismissIntro();chat?.close();}
    document.body.classList.toggle('guide-map',enabled);
    syncGuide();scene.showDollhouse(enabled);
    shortcuts.update(current,location.hash,mapOpen);
  }
  function roomJump(id){
    setMap(false);
    if(id!==current||location.hash.split('/')[2])location.hash=href(id);
    else scene?.showDollhouse(false);
  }
  function syncView(){
    const names={背后:'Follow',侧面:'Side',正面:'Front'};
    el('view').textContent=tr('视角 · '+viewName,'Camera · '+names[viewName]);
  }
  function showToast(msg){
    const n=el('toast');if(!n||!msg)return;
    n.textContent=msg;n.hidden=false;clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>{n.hidden=true},3400);
  }
  function syncLightBtn(mode,room=current){
    const b=el('room-light');if(!b||!mode)return;
    b.dataset.mode=mode;
    const label=mode==='on'?tr('全开','Lights on'):mode==='ambient'?(room==='bedroom'?tr('仅床头灯','Bedside only'):tr('氛围光','Ambient')):tr('关灯','Lights off');
    const icon=mode==='on'?'💡':mode==='ambient'?'🕯️':'🌙';
    const name=['mahjong','games','bedroom',...blogRooms].includes(room)?I.room(room):'';
    b.textContent=name?`${icon} ${name} · ${label}`:`${icon} ${label}`;
    b.title=tr('切换室内灯光','Cycle indoor lighting');
  }
  function syncWeatherUI(mode){
    const w=mode||window.HouseState?.get('weather')||'auto';
    if(el('weather'))el('weather').value=w;
    document.querySelectorAll('#balcony-hud [data-sky]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sky===w)));
  }
  function onSceneState(state){
    if(state.passage!==undefined){
      if(state.passage)beginPassage(state.passage);
      else endPassage();
    }
    if(state.hallControls)for(const [key,active] of Object.entries(state.hallControls)){
      const button=el('objects').querySelector('[data-remote="'+key+'"]');
      if(button)button.textContent=I.showerLabel(key,active);
    }
    if(state.bedroomRest!==undefined){
      el('bed-hud').hidden=state.bedroomRest!=='bed';
      el('window-hud').hidden=state.bedroomRest!=='window';
    }
    if(state.indoorLight!==undefined)el('bed-night').setAttribute('aria-pressed',String(state.indoorLight==='ambient'));
    if(state.sleepNoise!==undefined)el('bed-noise').setAttribute('aria-pressed',String(state.sleepNoise));
    if(state.curtainClosed!==undefined)el('window-curtain').textContent=state.curtainClosed?tr('🪟 拉开窗帘','🪟 Open curtains'):tr('🪟 合上窗帘','🪟 Close curtains');
    if(state.soundEnabled!==undefined)syncSoundBtn(state.soundEnabled);
    if(state.massageSitting!==undefined)el('massage-hud').hidden=!state.massageSitting;
    if(state.gamesSitting!==undefined)el('games-hud').hidden=!state.gamesSitting;
    if(state.gamesMood)el('games-mood').value=state.gamesMood;
    if(state.room!==undefined){
      el('games-mood').hidden=state.room!=='games';
      el('balcony-hud').hidden=state.room!=='balcony';
      if(el('sofa-hud'))el('sofa-hud').hidden=true;
      const fb=el('floor-btn');
      if(fb){
        const isDuplex=state.room==='living'||state.room==='gallery';
        fb.hidden=!isDuplex;
        if(isDuplex)fb.textContent=state.room==='living'?tr('🪜 去二楼','🪜 Go upstairs'):tr('🪜 回一楼','🪜 Go downstairs');
      }
    }
    if(state.mahjongSitting!==undefined){
      el('mahjong-hud').hidden=!state.mahjongSitting;
      if(state.mahjongSitting)window.HouseMahjong.join(update=>scene?.updateMahjong(update));
      else window.HouseMahjong.close();
    }
    if(state.lounging!==undefined){
      el('lounge-actions').hidden=!state.lounging;
    }
    if(state.sofaSitting!==undefined&&el('sofa-hud')){
      el('sofa-hud').hidden=!state.sofaSitting;
    }
    if(state.blogSeat!==undefined){
      el('blog-seat-hud').hidden=!state.blogSeat;
      el('study-desk-open').hidden=state.blogSeat!=='study';
    }
    if(state.indoorLight!==undefined)syncLightBtn(state.indoorLight,state.room);
    if(state.weather!==undefined)syncWeatherUI(state.weather);
    if(state.characterClick)chat?.open(true);
    if(state.toast)showToast(state.toast);
  }
  function contentRoute(t,id){
    if(t.to)return href(t.to);
    if(id==='bedroom'&&bedroomActions.includes(t.key))return '';
    if(id==='study'){
      if(t.key==='desk'||t.key==='books')return HouseLibrary.route();
      if(t.obj?.userData.libraryCategory)return HouseLibrary.route(t.obj.userData.libraryCategory);
    }
    if(id==='gallery'&&t.obj?.userData.painting)return href(id,'galleryArt','light-studies',t.obj.userData.painting);
    if(t.item)return href(id,t.shelf,t.item);
    if(id==='mahjong'&&t.key==='mahjongTea')return href(id,'tea');
    const shelf=rooms[id].shelves.find(s=>s.id===t.key);
    if(!shelf)return '';
    return href(id,shelf.id,shelf.items.length===1&&shelf.id!=='desk'?shelf.items[0].id:null);
  }
  function quickRoute(target,id,open=false){
    const url=contentRoute(target,id);
    if(open&&url)location.hash=url;
    return Boolean(url);
  }
  function visit(t){
    if(t.to){crossPortal(t);return;}
    const url=contentRoute(t,current);
    if(url)location.hash=url;
  }
  let chat=null;
  // Both nodes leave the document after first paint. Retain the child as well:
  // getElementById cannot find descendants of a detached loading screen.
  const arrival=el('whale-arrival'),caption=el('arrival-caption');
  const quietTravel=matchMedia('(prefers-reduced-motion: reduce)');
  const holdUntil=deadline=>new Promise(resolve=>setTimeout(resolve,Math.max(0,deadline-Date.now())));
  let passage=null,removeArrival;
  function dismissArrival(ms){
    arrival.classList.add('landed');
    clearTimeout(removeArrival);
    removeArrival=setTimeout(()=>arrival.remove(),ms);
  }
  function describePassage(){
    const {to,stairDir}=passage.portal;
    const verb=stairDir>0?tr('正在上楼','Going upstairs'):
      stairDir<0?tr('正在下楼','Going downstairs'):tr('正在进入','Entering');
    caption.textContent=verb+' · '+I.room(to);
  }
  function beginPassage(portal){
    clearTimeout(removeArrival);
    passage={portal,from:location.hash,started:Date.now()};
    el('stage').append(arrival);
    arrival.classList.remove('landed');
    arrival.classList.add('passage');
    arrival.dataset.step='1';
    describePassage();
  }
  function endPassage(){
    if(!passage)return;
    passage=null;
    dismissArrival(230);
  }
  async function crossPortal(portal){
    if(passage?.portal!==portal)beginPassage(portal);
    const trip=passage;
    try{
      // Yield before synchronous Three.js work. On a cold visit, separate geometry
      // creation from the shader compilation and first render in scene.load().
      await paint();
      if(!quietTravel.matches)await holdUntil(trip.started+190);
      if(trip!==passage||location.hash!==trip.from)return;
      arrival.dataset.step='2';
      if(scene.prepareRoom(portal.to))await paint();
      if(trip!==passage||location.hash!==trip.from)return;
      location.hash=href(portal.to);
    }catch(error){
      if(trip===passage){
        scene.stop();
        endPassage();
        showToast(tr('房间加载失败，请重试。','Could not load the room. Please try again.'));
      }
      console.error('Room preparation failed',error);
    }
  }
  async function onRoomHashChange(event){
    // Plain room links and browser history can skip the 3D door action.
    const target=location.hash.match(/^#\/([a-zA-Z]+)$/)?.[1];
    const direct=scene&&current&&!passage&&target!==current&&Object.hasOwn(rooms,target);
    if(direct)beginPassage({to:target});
    const trip=passage;
    try{
      if(direct){
        await paint();
        if(!quietTravel.matches)await holdUntil(trip.started+190);
        if(trip!==passage||location.hash!==trip.from)return;
        arrival.dataset.step='2';
      }
      route(event);
      if(trip&&trip===passage&&trip.portal.to===current){
        arrival.dataset.step='3';
        caption.textContent=I.room(current);
        // Let the new frame and completion bar reach the compositor even on
        // cache hits. Slow builds count towards the minimum visible time.
        await paint();
        if(!quietTravel.matches)await holdUntil(Math.max(trip.started+680,Date.now()+170));
      }
    }finally{
      if(trip&&trip===passage)endPassage();
    }
  }
  function phase(step,cn,en){
    arrival.dataset.step=step;
    caption.textContent=tr(cn,en);
  }
  const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
  try{
    phase(1,'小鲸正在游来','The little whale is on its way');
    const firstPaint=paint();
    const form=el('form').value==='teen-melancholy'?'teen-melancholy':'child-happy';
    el('form').value=form;
    let timeout;
    const initialActor=await Promise.race([
      HouseTripoChibiLoader.create(form),
      new Promise((_,reject)=>{timeout=setTimeout(()=>reject(new Error('Avatar load timed out')),30000);})
    ]).finally(()=>clearTimeout(timeout));
    await firstPaint;
    phase(2,'正在点亮小屋','Lighting the windows');
    await paint();
    scene=createHouseScene(el('scene'),el('pins'),visit,onSceneState,{roomJump,quickRoute,initialActor});
    document.body.classList.add('exploring');
    await paint();
  }catch(err){
    console.warn('3D view unavailable',err);el('fallback').hidden=false;el('scene').hidden=true;el('markers').hidden=true;el('dollhouse-toggle').hidden=true;el('guide-toggle').hidden=true;if(el('chat-toggle'))el('chat-toggle').hidden=true;
  }
  if(window.HouseChat&&el('stage')){
    chat=window.HouseChat.mount({
      stageEl:el('stage'),
      getForm:()=>el('form')?.value||'child-happy',
      getRoom:()=>current||'living',
      getScene:()=>scene,
      onEmote:(name,dur)=>scene?.triggerEmote?.(name,dur),
      onFocusCharacter:()=>scene?.focusCharacter?.(),
      onShowMap:()=>setMap(true),
      onOpenChange:(opened)=>{
        el('chat-toggle')?.setAttribute('aria-pressed',String(opened));
        if(!opened)scene?.restoreCamera?.();
      },
    });
    scene?.setChatBridge?.({
      isTalking:()=>Boolean(chat?.isTalking),
      onHeadProject:(x,y,vis)=>chat?.updateBubblePosition(x,y,vis),
    });
    if(el('chat-toggle'))el('chat-toggle').onclick=()=>{if(mapOpen)setMap(false);chat?.toggle();};
  }
  window.HouseLivingUI?.mountMusic();
  let releaseFinale=null,finalePending=false;
  function endFinale(){
    if(!releaseFinale)return;
    const release=releaseFinale;releaseFinale=null;
    release();scene?.setAquariumFinale(false);
  }
  function beginFinale(){
    finalePending=false;
    if(releaseFinale||!scene?.setAquariumFinale(true))return;
    if(sheet.open){clearGames();sheet.close();}
    chat?.close();releaseFinale=HouseStickers.playFinale(el('stage'),endFinale);
  }
  window.addEventListener('whale-finale-request',()=>{
    if(HouseStickers.count()<5)return;
    finalePending=true;
    if(location.hash==='#/aquarium'){beginFinale();return;}
    location.hash='#/aquarium';
  });
  window.addEventListener('pagehide',endFinale);
  let releaseGames=null,gameView=null;
  function clearGames(){releaseGames?.();releaseGames=null;gameView=null;}
  function openSheet(title){clearGames();el('crumb').textContent=title;body.replaceChildren();if(!sheet.open)sheet.showModal();sheet.scrollTop=0}
  function playMemory(parent){
    let cleanup;
    function deal(){
      parent.replaceChildren();
      cleanup=renderMemory(parent,()=>{cleanup();deal();parent.querySelector('.memory-restart').focus();});
    }
    deal();
    return ()=>cleanup();
  }
  function renderMemory(parent,restartGame){
    const header=make('div',null,'memory-header'),title=make('h2',tr('深海翻牌','Deep Sea Memory'));
    const restart=make('button',tr('重新洗牌','Shuffle'),'memory-restart');
    restart.type='button';
    const status=make('p',null,'memory-status'),grid=make('div',null,'memory-grid');
    status.setAttribute('role','status');
    header.append(title,restart);
    parent.append(header,status,grid);
    const symbols=[['🌙','月亮'],['🐚','贝壳'],['🫧','气泡'],['⭐','星星'],['🌊','海浪'],['🪸','珊瑚']];
    let best=window.HouseState?.get('gamesMemoryBest');
    let turns=0,pairs=0,first=null,locked=false,resetTimer;
    const deck=[...symbols,...symbols];
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [deck[i],deck[j]]=[deck[j],deck[i]];
    }
    function updateStatus(text){
      status.textContent=[text,'已配对 '+pairs+' / '+symbols.length,'翻牌 '+turns+' 轮',best?'最佳 '+best+' 轮':null].filter(Boolean).join(' · ');
    }
    restart.onclick=restartGame;
    deck.forEach(([symbol,label],i)=>{
      const card=make('button','◆');
      card.type='button';
      const back='第 '+(i+1)+' 张盖牌';
      const flip=up=>{
        card.textContent=up?symbol:'◆';
        card.dataset.up=String(up);
        card.setAttribute('aria-label',up?label:back);
      };
      flip(false);
      card.onclick=()=>{
        if(locked||card.dataset.up==='true')return;
        flip(true);
        if(!first){first={symbol,card,flip};return;}
        turns++;
        const previous=first;
        first=null;
        if(previous.symbol===symbol){
          pairs++;
          previous.card.disabled=card.disabled=true;
          if(pairs===symbols.length){
            const record=!best||turns<best;
            if(record){
              best=turns;
              window.HouseState?.set('gamesMemoryBest',turns);
            }
            scene?.celebrateGame();
            restart.focus();
            updateStatus(record?'全部配对 · 新纪录':'全部配对');
          }else{
            grid.querySelector('button:not(:disabled)')?.focus();
            updateStatus('配对成功');
          }
        }else{
          locked=true;
          updateStatus('未配对');
          resetTimer=setTimeout(()=>{if(grid.isConnected){previous.flip(false);flip(false);}locked=false;},650);
        }
      };
      grid.append(card);
    });
    updateStatus();
    return ()=>clearTimeout(resetTimer);
  }
  function roomInterface(id){
    const r=rooms[id];el('title').textContent=I.room(id);el('english').textContent=tr('',r.en);el('english').hidden=!I.isEnglish();el('objects').replaceChildren();
    document.body.classList.toggle('blog-room',blogRooms.includes(id));
    document.body.classList.toggle('bedroom-room',id==='bedroom');
    document.querySelectorAll('[data-room]').forEach(a=>{if(a.dataset.room===id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    for(const shelf of r.shelves){const b=make('button',I.label(id,shelf.id));b.dataset.object=shelf.id;b.append(icon('arrow-up-right'));b.onclick=()=>{if(!scene||shelf.id==='hallShower'||!scene.select(shelf.id))visit({key:shelf.id})};el('objects').append(b)}
    if(['games','bedroom','bath','hallBath',...blogRooms].includes(id)&&scene){
      const b=make('button','💡 '+I.label(id,'lightSwitch'));b.dataset.object='lightSwitch';
      b.onclick=()=>scene.select('lightSwitch');el('objects').append(b);
    }
    if(id==='hallBath'&&scene){
      for(const [key,active] of [['hallGlassDoor',scene.hallDoorOpen],['hallShower',scene.hallShowerOn]]){
        const b=make('button',I.showerLabel(key,active));
        b.dataset.remote=key;b.onclick=()=>scene.select(key);el('objects').append(b);
      }
    }
    if(id==='bath'&&scene){
      const cBtn=make('button','🕯️ '+I.label(id,'bathCandle','香薰蜡烛'));cBtn.dataset.object='bathCandle';
      cBtn.onclick=()=>scene.select('bathCandle');el('objects').append(cBtn);
    }
    if(scene&&[...blogRooms,'gallery'].includes(id)){
      const add=(key,label)=>{const b=make('button',I.label(id,key,label));b.dataset.object=key;b.onclick=()=>scene.select(key);el('objects').append(b);};
      if(id==='study'){
        add('studySeat','坐下来读书');add('studyLamp','银行家台灯');add('ladder','移动书梯');add('globe','转动地球仪');
        for(const category of HouseStudy.shelfCategories())
          add('book-'+category.id,category.name);
      }else if(id==='memory')add('memorySeat','坐进暮光丝绒单椅');
      else if(id==='aquarium')add('aquariumSeat','坐下观赏蓝鲸');
      else if(id==='gallery')add('gallerySeat','坐下俯瞰客厅');
      else add(id+'Seat',id==='studio'?'坐上工坊椅':'坐进会客单椅');
    }
    if(id==='mahjong'&&!scene){
      const b=make('button',tr('打开牌桌','Open table'));b.onclick=()=>window.HouseMahjong.open();el('objects').append(b);
    }
  }
  function roomPanel(id){
    roomInterface(id);
    scene?.load(id,current);
    if(scene&&current&&!passage){
      el('stage').animate([{opacity:.05},{opacity:1}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:240});
    }
    current=id;
    chat?.refreshContext?.();
  }
  function route(event){
    const translating=event==='language';
    const decode=part=>{try{return decodeURIComponent(part);}catch(_){return part;}};
    const [,raw,sub,itemId,detailId]=location.hash.slice(1).split('/').map(decode);
    const canonical=Object.hasOwn(aliases,raw||'')?aliases[raw]:raw;
    if(canonical!==raw)history.replaceState(history.state,'',href(canonical,sub,itemId));
    const id=Object.hasOwn(rooms,canonical||'')?canonical:'living',r=rooms[id];
    if(!translating&&(current!==id||sub))window.HouseMahjong.close();
    if(mapOpen&&!translating&&(current!==id||sub))setMap(false);
    if(releaseFinale&&(id!=='aquarium'||sub))endFinale();
    if(current!==id)roomPanel(id);
    if(id==='aquarium'&&!sub&&finalePending){beginFinale();return;}
    if(finalePending&&id!=='aquarium')finalePending=false;
    document.title=I.room(id)+' · '+houseName();
    shortcuts.update(id,location.hash,mapOpen);
    if(id==='bedroom'&&scene&&bedroomActions.includes(sub)){
      if(sheet.open)sheet.close();
      history.replaceState(history.state,'',href(id));
      scene.select(sub);
      return;
    }
    if(!sub){scene?.setBedroomPanel(null);clearGames();if(sheet.open)sheet.close();if(!translating&&!scene?.isSeatedMode)scene?.stop();return}
    if(id==='mahjong'&&sub==='tea'){
      openSheet(I.room(id)+' / '+I.label(id,'mahjongTea'));
      body.append(make('h2',tr('泡一杯乌龙','Brew a cup of oolong')));
      window.HouseMahjong.renderTea(body);
      return;
    }
    if(sub==='visit'){
      clearGames();if(sheet.open)sheet.close();
      history.replaceState(history.state,'',href(id));
      shortcuts.update(id,location.hash,mapOpen);
      if(!scene?.select(itemId))showToast(tr('这个物件需要在 3D 场景中互动。','This item is available in the 3D scene.'));
      return;
    }
    if(sub==='now'){
      openSheet(houseName()+' / '+HouseBlog.title());sheet.classList.add('blog-sheet');
      releaseGames=()=>sheet.classList.remove('blog-sheet');
      document.title=HouseBlog.title()+' · '+houseName();
      HouseBlog.renderNow(body);
      return;
    }
    if(id==='study'&&['books','desk','book-notes'].includes(sub)){
      const article=sub==='desk'&&window.HouseArticles.bySlug(itemId);
      if(!article){
        const view=sub==='book-notes'||sub==='books'&&itemId==='reading'&&!detailId?'notes':
          sub==='desk'?'articles':'books';
        openSheet(I.room(id)+' / '+HouseLibrary.bookTitle());
        const {book,cleanup}=HouseLibrary.render(body,sheet,{
          view,category:view==='books'?itemId:null,id:view==='books'?detailId:null,form:el('form').value,
          notes:parent=>window.HouseLivingUI.render(parent,r.shelves.find(s=>s.id==='books').items[0],{scene,form:el('form').value})
        });
        releaseGames=cleanup;
        document.title=(book?HouseLibrary.title(book):HouseLibrary.bookTitle())+' · '+houseName();
        if(sub==='desk'&&itemId)body.prepend(make('p',tr('这篇文章找不到了，可以从下方继续浏览。','Article not found. Browse the list below.'),'blog-caption'));
        return;
      }
      openSheet(I.room(id)+' / '+tr('原创文章','Original articles'));sheet.classList.add('blog-sheet');
      releaseGames=()=>sheet.classList.remove('blog-sheet');
      document.title=I.title(article)+' · '+houseName();
      body.append(make('h2',I.title(article)));
      window.HouseArticles.renderArticle(body,article.slug,el('form').value);
      body.append(anchor(tr('返回原创文章馆','Back to articles'),href(id,sub),'back'));
      return;
    }
    if(id==='games'&&(sub==='pc'||sub==='trophyCase')){
      const previous=translating?gameView:null;
      openSheet(I.room(id)+' / '+(sub==='pc'?tr('鲸居游戏系统','WhaleOS'):I.label(id,sub)));
      const stories=r.shelves.find(s=>s.id==='pc').items;
      const page=previous?.page||(sub==='trophyCase'?'collection':itemId==='memory'?'memory':itemId?'stories':'online');
      const story=previous?previous.story:stories.find(s=>s.id===itemId);
      releaseGames=window.HouseWhaleOS.render(body,{sheet,data:r.collection,stories,page,story,renderMemory:playMemory,
        onWin:()=>scene?.celebrateGame(),onView:(page,story)=>{gameView={page,story};}});
      return;
    }
    if(id==='games'&&sub==='snackFridge'){
      openSheet(I.room(id)+' / '+tr('小冰箱','Snack fridge'));sheet.classList.add('whale-sheet');
      releaseGames=()=>sheet.classList.remove('whale-sheet');
      window.HouseWhaleOS.snacks(body,r.snacks);
      return;
    }
    if(id==='bedroom'&&sub!=='directory'){
      scene?.setBedroomPanel(sub);
      const shelf=r.shelves.find(s=>s.id===sub);
      const item=shelf?.items.find(it=>it.id===itemId)||shelf?.items[0];
      if(!shelf){location.replace(href(id));return;}
      openSheet(I.room(id)+' / '+I.label(id,shelf.id).split(' · ')[0]);
      body.append(make('h2',item?I.title(item):I.label(id,sub)));
      if(item){
        const rendered=window.HouseLivingUI?.render(body,item,{scene,form:el('form')?.value});
        if(!rendered)tr(item.body,item.bodyEn)?.forEach(p=>body.append(make('p',p)));
      }
      return;
    }
    if(sub==='directory'){
      if(!translating)scene?.stop();openSheet(houseName()+' / '+tr('全屋目录','Directory'));body.append(make('h2',tr('全屋目录','Directory')));
      for(const [key,room] of Object.entries(rooms)){
        const heading=make('h3');heading.append(anchor(I.room(key),href(key),'directory-room'));body.append(heading);
        if(['memory','aquarium'].includes(key))body.append(make('p',tr(room.lead,room.leadEn),'blog-caption'));
        if(key==='study')body.append(anchor(HouseLibrary.bookTitle(),HouseLibrary.route()));
        for(const s of room.shelves)for(const it of s.items)body.append(anchor(I.title(it),href(key,s.id,it.id)));
      }
      return;
    }
    const shelf=r.shelves.find(s=>s.id===sub);if(!shelf){location.replace(href(id));return}
    const item=shelf.items.find(it=>it.id===itemId);
    openSheet(I.room(id)+' / '+I.label(id,sub).split(' · ')[0]);document.title=(item?I.title(item):I.label(id,sub))+' · '+houseName();
    if(exhibitRooms.includes(id)){sheet.classList.add('blog-sheet');releaseGames=()=>sheet.classList.remove('blog-sheet');}
    body.append(make('h2',item?I.title(item):I.label(id,sub)));
    if(item){
      const rendered=window.HouseLivingUI?.render(body,item,{scene,form:el('form')?.value,projectId:detailId});
      if(!rendered){
        const img=make('img',null,'cover');img.alt=I.title(item);
        img.src=item.image||(item.art==='portrait'&&scene?.portrait())||houseArt(item.art==='portrait'?'whale':item.art).toDataURL();
        body.append(img);if(item.sample)body.append(make('p',tr('示例馆藏','Sample collection'), 'sample'));tr(item.body,item.bodyEn).forEach(p=>body.append(make('p',p)));
      }
      if(shelf.items.length>1)body.append(anchor(id==='games'&&sub==='pc'?'返回游戏库':tr('返回','Back to ')+I.label(id,sub).split(' · ')[0],href(id,sub),'back'))
    }else{
      const list=make('div',null,sub==='pc'?'gaming':'');for(const it of shelf.items)list.append(anchor(I.title(it),href(id,sub,it.id)));body.append(list)
    }
  }
  function closeSheet(){if(sheet.open){clearGames();sheet.close();scene?.restoreCamera();location.hash=href(current)}}
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))scene?.cancelCamera()});
  sheet.addEventListener('close',()=>{if(!sheet.open)scene?.setBedroomPanel(null)});
  el('close').onclick=closeSheet;sheet.addEventListener('cancel',e=>{e.preventDefault();closeSheet()});
  sheet.addEventListener('click',e=>{if(e.target!==sheet)return;const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet()});
  el('directory').onclick=()=>{location.hash=href(current,'directory')};
  el('view').onclick=()=>{if(scene)viewName=scene.cycleView();syncView()};
  async function changeForm(){
    if(!scene)return;
    try{await scene.switchForm(el('form').value)}
    catch(error){
      console.error(error);
      el('form').value=scene.currentForm==='teen-melancholy'?'teen-melancholy':'child-happy';
      const status=el('status');status.classList.remove('sr');
      status.textContent='所选角色加载失败，已保留当前造型，请重试。';
      return;
    }
    el('status').classList.add('sr');el('status').textContent='';
    chat?.refreshContext?.();
  }
  el('form').onchange=changeForm;
  el('markers').onclick=()=>{pins=!pins;el('markers').setAttribute('aria-pressed',String(pins));scene?.showDoors(pins)};
  const roomLightBtn=el('room-light');
  if(roomLightBtn){
    roomLightBtn.onclick=()=>scene?.cycleIndoorLight();
  }
  const soundBtn=el('sound');
  function syncSoundBtn(on){
    soundBtn?.setAttribute('aria-pressed',String(Boolean(on)));
    if(soundBtn)soundBtn.textContent=(on?'🔊 ':'🔇 ')+tr('声音','Sound');
  }
  if(soundBtn)soundBtn.onclick=()=>{const on=window.HouseAudio?.toggle();syncSoundBtn(on);if(!on)el('bed-noise').setAttribute('aria-pressed','false');};
  el('bed-night').onclick=()=>scene?.setIndoorLight(scene.indoorLight==='ambient'?'on':'ambient');
  el('bed-noise').onclick=()=>scene?.toggleSleepNoise();
  el('bed-phone').onclick=()=>scene?.select('phone');
  el('bed-stand').onclick=el('window-stand').onclick=()=>scene?.standUp();
  el('window-curtain').onclick=()=>scene?.toggleBedroomCurtain();
  el('window-note').onclick=()=>scene?.select('window');
  const weatherSel=el('weather');
  if(weatherSel){
    syncWeatherUI(window.HouseState?.get('weather')||'auto');
    weatherSel.onchange=()=>{
      const next=weatherSel.value;
      syncWeatherUI(next);
      scene?.setWeather(next);
    };
  }
  document.querySelectorAll('#balcony-hud [data-sky]').forEach(btn=>{
    btn.onclick=()=>{
      const sky=btn.dataset.sky;
      syncWeatherUI(sky);
      scene?.setBalconySky(sky);
    };
  });
  if(el('lounge-stand'))el('lounge-stand').onclick=()=>scene?.standUp();
  if(el('lounge-note'))el('lounge-note').onclick=()=>{location.hash=href('balcony','chair','breeze')};
  if(el('floor-btn'))el('floor-btn').onclick=()=>{
    const key=current==='living'?'door-gallery':current==='gallery'?'door-living':null;
    if(key)scene?.select(key);
  };
  if(el('near-prompt'))el('near-prompt').onclick=()=>{const k=el('near-prompt').dataset.key;if(k)scene?.select(k)};
  if(el('sofa-tv'))el('sofa-tv').onclick=()=>{location.hash=href('living','television','broadcast')};
  if(el('sofa-guest'))el('sofa-guest').onclick=()=>{location.hash=href('living','sofa','welcome')};
  if(el('sofa-album'))el('sofa-album').onclick=()=>{location.hash=href('living','drawers','childhood')};
  el('mahjong-play').onclick=()=>window.HouseMahjong.open();
  el('mahjong-stand').onclick=()=>scene?.standUp();
  el('massage-stand').onclick=()=>scene?.standUp();
  el('games-open').onclick=()=>{location.hash=href('games','pc')};
  el('games-stand').onclick=()=>scene?.standUp();
  el('games-mood').onchange=e=>scene?.setGamesMood(e.target.value);
  if(el('sofa-stand'))el('sofa-stand').onclick=()=>scene?.standUp();
  el('blog-stand').onclick=()=>scene?.standUp();
  el('study-desk-open').onclick=()=>{location.hash=HouseLibrary.route();};
  const clock=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function tick(){el('clock').textContent=clock.format(new Date());scene?.illumination(el('light').value)}
  function translate(){
    I.translateUI();syncGuide();syncView();
    if(passage)describePassage();
    shortcuts.translate();search.translate();
    syncSoundBtn(el('sound').getAttribute('aria-pressed')==='true');
    syncLightBtn(scene?.indoorLight||el('room-light').dataset.mode);
    if(current==='living'||current==='gallery')el('floor-btn').textContent=current==='living'?tr('🪜 去二楼','🪜 Go upstairs'):tr('🪜 回一楼','🪜 Go downstairs');
    el('window-curtain').textContent=HouseState.get('bedroomCurtain')?tr('🪟 拉开窗帘','🪟 Open curtains'):tr('🪟 合上窗帘','🪟 Close curtains');
    for(const link of document.querySelectorAll('[data-room]'))link.querySelector('span').textContent=I.room(link.dataset.room);
    scene?.updateGuideLocale();
    chat?.refreshContext?.();
    if(current){
      roomInterface(current);
      if(sheet.open){
        const [,,sub,itemId]=location.hash.split('/');
        if(exhibitRooms.includes(current)||sub==='directory'||sub==='now'||current==='bedroom'||current==='games'||
          current==='mahjong'&&sub==='tea'||current==='living'&&sub==='television'){
          const scroll=sheet.scrollTop;
          route('language');sheet.scrollTop=scroll;
        }else{
          const shelf=rooms[current].shelves.find(s=>s.id===sub);
          const item=shelf?.items.find(it=>it.id===itemId)||(current==='bedroom'?shelf?.items[0]:null);
          const label=I.label(current,sub||'');
          el('crumb').textContent=I.room(current)+' / '+label.split(' · ')[0];
          const heading=body.querySelector(':scope > h2');
          if(heading&&shelf)heading.textContent=item?I.title(item):label;
          document.title=(item?I.title(item):I.room(current))+' · '+houseName();
        }
      }else document.title=I.room(current)+' · '+houseName();
    }
  }
  el('dollhouse-toggle').onclick=()=>setMap(!mapOpen);
  el('guide-toggle').onclick=()=>{
    guideLabels=!guideLabels;HouseState.set('guideLabels',guideLabels);scene?.showGuide(guideLabels);syncGuide();
    dismissIntro();
  };
  el('guide-intro-close').onclick=dismissIntro;
  el('language').onclick=el('sheet-language').onclick=I.toggle;
  HouseState.on('language',translate);
  translate();
  el('guide-intro').hidden=!scene||!!HouseState.get('guideIntroSeen');
  el('light').onchange=tick;window.addEventListener('hashchange',onRoomHashChange);route();tick();setInterval(tick,30000);
  phase(3,'欢迎来到鲸居','Welcome to Whale House');
  await paint();
  if(!passage)dismissArrival(520);
})().catch(error=>{
  document.getElementById('whale-arrival')?.remove();
  console.error('Whale House startup failed',error);
});
