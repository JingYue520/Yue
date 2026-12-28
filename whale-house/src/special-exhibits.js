window.HouseSpecialExhibits = (() => {
  const tr=HouseI18n.pick;
  const html=(tag,label,cls)=>{
    const node=document.createElement(tag);
    if(label)node.textContent=label;
    if(cls)node.className=cls;
    return node;
  };
  const svg=(tag,attrs={})=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
    return node;
  };
  function link(label,href){
    const a=html('a',label,'blog-action');a.href=href;return a;
  }
  function button(label,activate,cls='blog-control'){
    const b=html('button',label,cls);b.type='button';b.onclick=activate;return b;
  }
  function constellation(body,item){
    const L=window.HouseLibrary,section=html('section',null,'constellation');
    const graphic=svg('svg',{viewBox:'0 0 960 520',role:'group','aria-label':tr('深海知识星图','Deep sea knowledge constellation')});
    const summary=html('p',tr('悬停或聚焦星点可查看摘要，打开星点即可继续读原文。','Hover or focus a star to preview a note. Open the star to read it.'),'constellation-summary');
    summary.setAttribute('aria-live','polite');
    const fallback=html('details',null,'constellation-list');
    fallback.append(html('summary',tr('按学科浏览','Browse by subject')));
    for(let i=0;i<158;i++){
      graphic.append(svg('circle',{cx:(17+i*117.31)%960,cy:(23+i*149.51)%520,
        r:i%11===0?1.25:.6,fill:'#bde8ff',opacity:.20+(i%7)*.051,'aria-hidden':'true'}));
    }
    const colors=['#6af0d3','#b6a1ff','#7ecbff','#ffc483','#a7e3b0','#f3aed7'];
    const categories=L.categories,rows=Math.max(1,Math.ceil(categories.length/3));
    graphic.setAttribute('viewBox','0 0 960 '+Math.max(352,rows*224));
    categories.forEach((category,i)=>{
      const x=160+i%3*320,y=119+Math.floor(i/3)*224,tone=colors[i%colors.length];
      const books=L.entries.filter(book=>book.category===category.id);
      const name=tr(category.name,category.nameEn);
      const cluster=svg('g',{class:'constellation-cluster'});
      cluster.append(svg('ellipse',{cx:x,cy:y,rx:132,ry:91,stroke:tone,'stroke-opacity':.23,fill:tone,'fill-opacity':.036}));
      const area=html('section'),heading=html('h4');heading.append(link(name,L.route(category.id)));area.append(heading);
      const caption=svg('text',{x,y:y+59,fill:'#e2f5ff','text-anchor':'middle',class:'constellation-name'});
      caption.textContent=name;
      const categoryLink=svg('a',{href:L.route(category.id),tabindex:0,'aria-label':name});
      categoryLink.append(svg('circle',{cx:x,cy:y,r:10,fill:tone,class:'constellation-star'}),caption);
      cluster.append(categoryLink);
      books.forEach((book,j)=>{
        const angle=j*2.399963+i*.31,distance=Math.min(115,40+Math.sqrt(j)*15);
        const sx=x+Math.cos(angle)*distance,sy=y+Math.sin(angle)*distance*.64;
        const href=L.route(category.id,book.id),label=L.title(book);
        cluster.prepend(svg('line',{x1:x,y1:y,x2:sx,y2:sy,stroke:tone,opacity:.31}));
        const a=svg('a',{href,tabindex:0,'aria-label':label});
        a.append(svg('circle',{cx:sx,cy:sy,r:14,fill:'transparent'}),
          svg('circle',{cx:sx,cy:sy,r:4+(j%3)*.66,fill:tone,class:'constellation-star'}));
        const tooltip=svg('title');tooltip.textContent=label;a.append(tooltip);
        const show=()=>{summary.textContent=label+' · '+L.summary(book);};
        a.addEventListener('focus',show);a.addEventListener('pointerenter',show);
        cluster.append(a);
        const row=html('p');row.append(link(label,href));area.append(row);
      });
      graphic.append(cluster);fallback.append(area);
    });
    section.append(graphic,summary,fallback);
    body.append(section,html('h3',tr('五十二赫兹与鲸居命名故事','52 hertz and the story behind Whale House')));
    tr(item.body,item.bodyEn).forEach(p=>body.append(html('p',p)));
    return true;
  }
  function frames(body,item,ctx){
    const film=item.ui==='filmChronicle';
    const list=film?item.frames:window.HouseGallery.exhibits;
    const wrap=html('section',null,film?'exhibit-frame film-chronicle':'exhibit-frame');
    const rail=html('div',null,'exhibit-rail'),figure=html('figure'),caption=html('figcaption');
    const media=html(film?'canvas':'img');
    if(film){
      media.width=1000;media.height=560;media.setAttribute('role','img');
    }
    figure.append(media,caption);
    const controls=html('div',null,'exhibit-controls');
    let active=0;
    const voice=film?null:html('blockquote',null,'exhibit-voice');
    const step=amount=>show((active+list.length+amount)%list.length);
    const back=button(tr('← 上一幅','← Previous'),()=>step(-1));
    const next=button(tr('下一幅 →','Next →'),()=>step(1));
    const count=html('output');count.setAttribute('aria-live','polite');
    controls.append(back,count,next);
    const tabs=list.map((entry,i)=>button(tr(...entry.title),()=>show(i)));
    rail.append(...tabs);
    function show(i){
      active=i;const entry=list[i],label=tr(...entry.title);
      if(film){
        media.setAttribute('aria-label',label);
        const art=HouseGallery.exhibits.find(exhibit=>exhibit.id===entry.art);
        HouseGallery.drawFilm(media.getContext('2d'),media.width,media.height,art);
        caption.replaceChildren(html('h3',label),html('p',tr(...entry.caption)));
      }else{
        const route='#/gallery/galleryArt/light-studies/'+entry.id;
        if(location.hash!==route&&location.hash.startsWith('#/gallery/galleryArt/')){
          history.replaceState(history.state,'',route);
        }
        const quote=entry.voices?.[ctx.form]||entry.voices?.['child-happy'];
        voice.hidden=!quote;
        voice.textContent=quote?tr(...quote):'';
        media.alt=label;media.style.aspectRatio=String(entry.ratio);
        media.removeAttribute('src');
        HouseGallery.images().then(sources=>{
          if(active===i)media.src=sources[entry.image];
        }).catch(()=>{media.alt=tr('暂时无法载入画作，请查看馆藏资料。','Image unavailable. See the museum record.');});
        const record=link(tr(...entry.museum)+' ↗',entry.url);
        record.target='_blank';record.rel='noopener noreferrer';
        caption.replaceChildren(html('h3',label),html('strong',tr(...entry.credit)),
          html('p',tr(...entry.caption)),html('p',tr(...entry.story)),record);
      }
      if(entry.href)caption.append(link(tr('查看相关项目或技术笔记','Open the related project or technical note'),entry.href));
      count.textContent=(i+1)+' / '+list.length;
      tabs.forEach((tab,j)=>tab.setAttribute('aria-pressed',String(i===j)));
    }
    wrap.addEventListener('keydown',event=>{
      if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();step(event.key==='ArrowLeft'?-1:1);}
    });
    if(film)wrap.append(rail,figure,controls);
    else wrap.append(rail,controls,figure,voice);
    body.append(wrap);
    show(film?0:Math.max(0,list.findIndex(entry=>entry.id===ctx.projectId)));
    if(film)whisper(wrap,item,ctx.form);
    return true;
  }
  function whisper(parent,item,form){
    const quote=item.voices?.[form];
    if(quote)parent.append(html('blockquote',tr(...quote),'exhibit-voice'));
  }
  function scents(body,item,ctx){
    const grid=html('section',null,'blog-grid scent-guide');
    for(const record of item.notes){
      const card=html('article',null,'blog-card');
      card.style.setProperty('--scent',record.tint);
      card.append(html('h3',tr(...record.title)),html('p',tr(...record.profile),'blog-caption'),
        html('p',tr(...record.context)),html('p',tr(...record.habit)));
      const book=window.HouseLibrary?.entries.find(entry=>entry.category===record.category);
      const actions=html('div',null,'blog-actions');
      if(record.track)actions.append(button(tr('♫ 播放氛围音乐','♫ Play ambience'),()=>HouseAudio.playTrack(record.track)));
      if(book)actions.append(link(tr('📚 慢读推荐','📚 Suggested reading'),'#/study/books/'+book.category+'/'+book.slug));
      card.append(actions);grid.append(card);
    }
    body.append(grid);whisper(body,item,ctx.form);return true;
  }
  function showerThoughts(body,item,ctx){
    const status=html('p',null,'blog-caption');
    const door=button('',()=>{ctx.scene.toggleHallDoor();sync();});
    const control=button('',()=>{ctx.scene.toggleHallShower();sync();});
    function sync(){
      if(!ctx.scene){door.hidden=control.hidden=status.hidden=true;return;}
      const mist=ctx.scene.hallShowerOn,open=ctx.scene.hallDoorOpen;
      door.textContent=HouseI18n.showerLabel('hallGlassDoor',open);
      control.textContent=HouseI18n.showerLabel('hallShower',mist);
      status.textContent=(open?tr('门已打开','Door open'):tr('门已关上','Door closed'))+
        (mist?tr(' · 花洒运行中 · 玻璃雾化',' · Shower on · Mist on'):tr(' · 花洒已关闭 · 玻璃清透',' · Shower off · Clear glass'));
    }
    const grid=html('div',null,'blog-grid');
    item.notes.forEach(note=>grid.append(html('p',tr(...note),'blog-card')));
    body.append(door,control,status,grid);whisper(body,item,ctx.form);sync();return true;
  }
  function mirror(body,item){
    const frame=html('section',null,'mirror-motto'),note=html('blockquote');
    note.setAttribute('aria-live','polite');
    let previous=-1;
    function draw(){
      const next=(previous+1+Math.floor(Math.random()*(item.notes.length-1)))%item.notes.length;
      previous=next;note.textContent=tr(...item.notes[next]);
    }
    frame.append(note,button(tr('换一张镜前签','Draw another note'),draw));
    body.append(frame);draw();return true;
  }
  function materialLab(parent){
    const T=window.THREE,section=html('section',null,'material-experiment');
    section.append(html('h3',tr('材质对照台','Material comparison')),
      html('p',tr('两颗球共享灯光。左侧保留参考材质，右侧随滑杆变化。','Both spheres share the same lighting. The left sphere is a reference. The right sphere follows the sliders.')));
    parent.append(section);
    const canvas=html('canvas');canvas.width=680;canvas.height=290;section.append(canvas);
    canvas.setAttribute('aria-label',tr('两颗球的实时材质对照','Live comparison of two sphere materials'));
    let renderer;
    try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});}
    catch{canvas.remove();section.append(html('p',tr('当前设备无法启动材质预览。','Material preview is unavailable on this device.')));return;}
    renderer.setSize(680,290,false);renderer.toneMapping=T.ACESFilmicToneMapping;
    const world=new T.Scene();world.background=new T.Color('#222b39');
    const camera=new T.PerspectiveCamera(36,680/290,.1,35);camera.position.set(0,1.4,6);camera.lookAt(0,.3,0);
    const studio=new T.Scene();studio.background=new T.Color('#465062');
    const envCreator=new T.PMREMGenerator(renderer);
    const panels=new T.PlaneGeometry(4,4),panelTone=new T.MeshBasicMaterial({color:new T.Color(3.6,3.1,2.65),side:T.DoubleSide});
    const highlight=new T.Mesh(panels,panelTone);highlight.position.set(-2,3,2);highlight.lookAt(0,0,0);studio.add(highlight);
    const environment=envCreator.fromScene(studio,.055);world.environment=environment.texture;
    envCreator.dispose();panels.dispose();panelTone.dispose();
    const ambient=new T.HemisphereLight('#d6e6ff','#86684d',1.14);world.add(ambient);
    const key=new T.DirectionalLight('#ffe2b5',3.1);key.position.set(-3,4,5);world.add(key);
    const edge=new T.DirectionalLight('#96c7ff',1.7);edge.position.set(3,2,-3);world.add(edge);
    const geo=new T.SphereGeometry(.83,40,28),base=new T.MeshStandardMaterial({color:'#d7aa7d',roughness:.55,metalness:.12});
    const sample=base.clone();
    for(const [x,mat] of [[-1.25,base],[1.25,sample]]){
      const sphere=new T.Mesh(geo,mat);sphere.position.set(x,.52,0);world.add(sphere);
    }
    const controls=html('div',null,'material-controls');section.append(controls);
    const render=()=>renderer.render(world,camera);
    for(const spec of [
      {labels:['粗糙度','Roughness'],min:0,max:1,step:.01,start:.55,set:x=>{sample.roughness=x;}},
      {labels:['金属度','Metalness'],min:0,max:1,step:.01,start:.12,set:x=>{sample.metalness=x;}},
      {labels:['主灯色温','Key light temperature'],min:2200,max:9000,step:100,start:3900,suffix:' K',set:x=>{
        const k=T.MathUtils.clamp((x-2200)/6800,0,1);
        key.color.setRGB(1-.50*k,.46+.36*k,.17+.83*k);
      }}
    ]){
      const label=html('label',tr(...spec.labels)),input=html('input'),value=html('output');
      input.type='range';input.min=spec.min;input.max=spec.max;input.step=spec.step;input.value=spec.start;
      const changed=()=>{const n=Number(input.value);spec.set(n);value.textContent=n+(spec.suffix||'');render();};
      input.oninput=changed;label.append(input,value);controls.append(label);changed();
    }
    const panel=parent.closest('#sheet-body');
    if(panel){
      const dialog=panel.closest('dialog');
      const observer=new MutationObserver(()=>{
        if(section.isConnected&&(!dialog||dialog.open))return;
        observer.disconnect();environment.dispose();geo.dispose();base.dispose();sample.dispose();renderer.dispose();renderer.forceContextLoss();
      });
      observer.observe(panel,{childList:true,subtree:true});
      if(dialog)observer.observe(dialog,{attributes:true,attributeFilter:['open']});
    }
  }
  function render(body,item,ctx){
    switch(item.ui){
      case 'constellation':return constellation(body,item);
      case 'tideBook':{
        const rail=html('div',null,'exhibit-rail');
        const letter=html('article',null,'blog-card tide-letter');
        letter.append(html('h3',tr(...item.greeting)));
        for(const paragraph of tr(item.body,item.bodyEn))letter.append(html('p',paragraph));
        letter.append(html('footer',tr(...item.signature),'blog-caption'));
        for(const art of HouseGallery.exhibits){
          rail.append(link(tr(...art.title),'#/gallery/galleryArt/light-studies/'+art.id));
        }
        body.append(letter,rail);
        return true;
      }
      case 'galleryExhibit':
      case 'filmChronicle':return frames(body,item,ctx);
      case 'showerThoughts':return showerThoughts(body,item,ctx);
      case 'scentGuide':return scents(body,item,ctx);
      case 'hallMirrorNotes':return mirror(body,item);
      default:return false;
    }
  }
  return {render,materialLab};
})();
