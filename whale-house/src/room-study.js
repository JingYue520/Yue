window.HouseStudy = (() => {
  const T=THREE;
  const prompts={desk:'打开鲸屿书馆',books:'浏览分类藏书',studySeat:'坐下来读书',studyLamp:'开关银行家台灯',
    ladder:'移动黄铜书梯',globe:'拨动地球仪','sticker-study':'✨ 拾取小鲸鱼贴纸 · 求知之鲸',lightSwitch:'切换书房灯光'};
  const beijing=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hourCycle:'h23',hour:'numeric',minute:'numeric',second:'numeric'});
  const shelfCategories=()=>window.HouseBooks?.categories.filter(category=>category.count).slice(0,4)||[];

  function build(c){
    const {root,HM,box,round,group,mesh,cyl,sphere,cushion,object,decor,cs,areaRug,floorWood}=c;
    const wood=floorWood('#3b2a25'),frame=floorWood('#4f3b31'),brass=HM.champagneGold('#bc995f');
    const green=HM.satinLacquer('#3e5141',.67),leather=HM.satinLacquer('#a36a44',.62);
    const shell=c.roomControls({frameColor:'#68513c',x:-2.57,w:3.44,main:'#ffdfa7',accent:'#ffc67d'});
    const wall=group(root,2.25,0,-3.53);
    const categories=shelfCategories();
    const labels={...prompts};
    const bays=Array.from({length:4},(_,i)=>group(wall,(i-1.5)*1.09,0,0));
    box(wall,0,1.71,-.28,4.45,3.34,.14,wood);
    for(let i=0;i<5;i++)box(wall,(i-2)*1.09,1.70,0,.10,3.37,.57,frame);
    const strip=c.glow('#ffd197',.76,'blogAccent');
    const bindings=['#4c5c4b','#864738','#a18b5b','#333f4c','#b9a388','#685660','#445653'];
    for(let row=0;row<6;row++){
      const y=.24+row*.50;
      round(wall,0,y,.018,4.46,.072,.63,.012,frame);
      box(wall,0,y+.463,.274,4.29,.012,.022,strip);
      for(let bay=0;bay<4;bay++)for(let i=0;i<8;i++){
        if((row+bay*2)%4===0&&i>5)continue;
        const h=.21+((bay*19+i*17+row*13)%13)*.013;
        const x=(i-3.5)*.104+.02;
        const tone=categories[bay]?.color;
        round(bays[bay],x,y+.036+h*.5,.024,.086,h,.31,.012,tone&&(i+row)%3===0?tone:bindings[(i+row*3+bay)%bindings.length]);
        for(const band of [.20,.84])box(bays[bay],x,y+.039+h*band,.182,.067,.008,.006,brass);
      }
    }
    round(wall,0,3.30,.025,4.65,.16,.72,.023,frame);
    cyl(wall,0,2.98,.39,.018,.018,4.33,brass,16).rotation.z=Math.PI/2;
    object('books',wall,2.25,-3.53,4.55,.80,[2.65,-2.42],[2.18,1.87,-3.22]);
    categories.forEach((category,i)=>{
      const bay=bays[i], x=2.25+bay.position.x;
      const map=c.canvasMap(320,76,(ctx,w,h)=>{
        ctx.fillStyle=category.color;ctx.fillRect(0,0,w,h);
        ctx.strokeStyle='#e8ca85';ctx.lineWidth=3;ctx.strokeRect(5,5,w-10,h-10);
        ctx.fillStyle='#fff4d8';ctx.textAlign='center';ctx.font='600 35px serif';
        ctx.fillText(HouseI18n.pick(category.name,category.nameEn)+'  ·  '+category.count,w/2,50,w-35);
      },true);
      round(bay,0,1.74,.34,.92,.217,.044,.014,brass);
      mesh(bay,new T.PlaneGeometry(.90,.20),new T.MeshBasicMaterial({map}),0,1.74,.365);
      bay.userData.libraryCategory=category.id;
      const key='book-'+category.id;
      labels[key]=category.name;
      c.target(key,bay,[x,-2.42],[x,1.74,-3.13]);
    });
    cs(2.25,-3.53,4.55,.74,{opacity:.38});
    const ladder=group(root,3.78,0,-3.05),rails=group(ladder,0,.29,.43);
    rails.rotation.x=-.15;
    for(const x of [-.20,.20]){
      round(rails,x,1.37,0,.056,2.80,.075,.015,frame);
      round(rails,x,1.37,.044,.019,2.65,.016,.006,brass);
      cyl(rails,x,2.72,.022,.045,.045,.079,brass,18).rotation.z=Math.PI/2;
    }
    for(let i=0;i<10;i++)round(rails,0,i*.26,.023,.39,.045,.114,.013,wood);
    const stops=bays.map(bay=>2.25+bay.position.x);
    let ladderStop=stops.length-1,ladderX=stops[ladderStop];
    ladder.position.x=ladderX;
    const approach=[ladderX,-2.19],origin=[ladderX,1.92,-2.73];
    c.target('ladder',ladder,approach,origin);
    ladder.userData.libraryCategory=categories[ladderStop]?.id;
    ladder.userData.activate=()=>{
      ladderStop=(ladderStop+1)%stops.length;
      const category=categories[ladderStop];
      ladder.userData.libraryCategory=category?.id;
      return category?HouseI18n.pick(category.name,category.nameEn):null;
    };

    const desk=group(root,-2.65,0,-1.64);
    for(const x of [-1.17,1.17])for(const z of [-.43,.43]){
      round(desk,x,.53,z,.12,1.06,.13,.026,wood);
      round(desk,x,.075,z,.132,.078,.143,.015,brass);
    }
    round(desk,0,.965,0,2.62,.14,1.13,.045,frame);
    round(desk,0,1.07,0,2.78,.10,1.30,.033,wood);
    round(desk,0,1.123,.075,1.59,.016,.75,.008,green);
    for(const x of [-.89,.89]){
      round(desk,x,.958,.567,.47,.077,.045,.012,frame);
      round(desk,x,.972,.599,.115,.032,.033,.01,brass);
    }
    const ledger=group(desk,.13,1.143,.11);ledger.rotation.y=-.13;
    round(ledger,0,.013,0,.62,.027,.44,.012,'#614334');
    for(const side of [-1,1]){
      const page=cushion(ledger,side*.153,.034,0,.310,.034,.417,'#ede0ba');
      page.rotation.z=side*.05;
      for(let i=0;i<7;i++)box(ledger,side*.148,.052,-.134+i*.045,.173+(i%3)*.017,.001,.003,'#a79b79');
    }
    object('desk',desk,-2.65,-1.64,2.80,1.30,[-.67,-1.43],[-2.28,1.18,-1.23]);
    cs(-2.65,-1.64,2.76,1.27,{opacity:.31});
    const lamp=group(desk,-.94,1.12,-.22);
    cyl(lamp,0,.025,0,.145,.17,.05,brass,36);
    for(const x of [-.15,.15])round(lamp,x,.24,0,.026,.42,.026,.01,brass);
    const shade=cushion(lamp,0,.44,0,.46,.17,.28,HM.satinLacquer('#305e42',.23));shade.rotation.x=.12;
    const lampGlow=c.glow('#ffd08a',1.22,'blogTask');
    round(lamp,0,.398,.021,.35,.017,.15,.008,lampGlow);
    const workLight=c.light(lamp,0,.37,.091,'#ffd397',1.95,3.7,3.0,'blogTask');
    let lampOn=window.HouseState.get('studyLamp');
    function updateLamp(){
      workLight.userData.dayIntensity=lampOn?1.95:0;
      workLight.userData.nightIntensity=lampOn?3.7:0;
      lampGlow.userData.baseEmissive=lampOn?1.22:0;
    }
    updateLamp();
    c.target('studyLamp',lamp,[-3.78,-.42],[-3.59,1.50,-1.86]);
    lamp.userData.activate=()=>{lampOn=!lampOn;window.HouseState.set('studyLamp',lampOn);updateLamp();return lampOn?'台灯已开':'台灯已关';};

    const globe=group(desk,.98,1.135,-.23);
    cyl(globe,0,.033,0,.125,.16,.058,brass,26);
    cyl(globe,0,.108,0,.022,.035,.11,brass,16);
    const axis=group(globe,0,.31,0);axis.rotation.z=-.37;
    mesh(axis,new T.TorusGeometry(.212,.009,8,64),brass,0,0,0);
    const earthMap=c.canvasMap(384,192,(ctx,w,h)=>{
      ctx.fillStyle='#365c60';ctx.fillRect(0,0,w,h);
      ctx.strokeStyle='#a5a88b';ctx.lineWidth=.6;
      for(let i=1;i<12;i++){ctx.beginPath();ctx.moveTo(w*i/12,0);ctx.lineTo(w*i/12,h);ctx.stroke();}
      for(let i=1;i<6;i++){ctx.beginPath();ctx.moveTo(0,h*i/6);ctx.lineTo(w,h*i/6);ctx.stroke();}
      ctx.fillStyle='#c3ab73';
      for(const land of [[[10,52],[53,27],[114,40],[97,57],[67,79],[77,94],[46,90],[34,70]],
        [[64,96],[99,96],[124,116],[109,149],[92,172],[85,143],[72,127]],
        [[153,56],[186,34],[237,42],[285,28],[334,52],[306,83],[268,76],[247,99],[226,88],[197,91],[186,72]],
        [[168,83],[195,78],[220,91],[206,126],[188,149],[171,119]],[[285,128],[322,116],[347,137],[326,151],[293,146]]]){
        ctx.beginPath();land.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
      }
    });
    const earth=sphere(axis,0,0,0,.184,.184,.184,new T.MeshStandardMaterial({map:earthMap,roughness:.72}));
    c.target('globe',globe,[-.70,-.54],[-1.67,1.47,-1.87]);
    let spin=.2;
    globe.userData.activate=()=>{spin=2.8;return '地球仪轻轻转过一圈';};
    if(window.HouseStickers?.attach3D){
      window.HouseStickers.attach3D({root,id:'study',x:-1.42,y:1.13,z:-1.24,approach:[-.68,-.82],target:c.target});
    }

    const clock=group(root,-.31,2.54,-3.82);
    cyl(clock,0,0,0,.41,.41,.13,wood,48).rotation.x=Math.PI/2;
    cyl(clock,0,0,.074,.357,.357,.025,'#ece0b9',48).rotation.x=Math.PI/2;
    for(let i=0;i<60;i++){
      const a=i*Math.PI/30,major=i%5===0;
      box(clock,Math.sin(a)*.307,Math.cos(a)*.307,.090,major?.017:.005,major?.046:.021,.006,major?wood:frame).rotation.z=-a;
    }
    const hands=[.149,.225,.251].map((len,i)=>{
      const pivot=group(clock,0,0,.104+i*.008);
      round(pivot,0,len*.44,0,i===2?.009:.022,len,.008,.003,i===2?'#a64e3a':wood);return pivot;
    });
    sphere(clock,0,0,.134,.027,.027,.015,brass);
    const chair=c.upholsteredSeat({key:'studySeat',x:-2.55,z:-.12,pad:leather,frame:wood,back:'#9b5d3c',facing:Math.PI});
    decor(-2.55,-.12,.88,.84);
    areaRug(root,-2.32,1.02,4.95,2.77,'#2c4237','#79816a');
    c.plant('monstera',4.08,2.35,1.18);
    function update(time,dt,reduced){
      shell.update(time,dt,reduced);
      window.HouseStickers?.update3D(root,time,reduced);
      ladderX=reduced?stops[ladderStop]:T.MathUtils.damp(ladderX,stops[ladderStop],4,dt);
      ladder.position.x=ladderX;
      approach[0]=ladderX;origin[0]=ladderX;
      if(!reduced){earth.rotation.y+=spin*dt;spin=T.MathUtils.damp(spin,.20,1.1,dt);}
      const now=new Date(),values=beijing.formatToParts(now).filter(p=>p.type!=='literal').map(p=>+p.value);
      const [h,m,s]=values,sec=s+(reduced?0:now.getMilliseconds()/1000);
      hands[0].rotation.z=-(h+m/60)*Math.PI/6;
      hands[1].rotation.z=-(m+sec/60)*Math.PI/30;
      hands[2].rotation.z=-sec*Math.PI/30;
    }
    return {...shell,update,prompts:labels,deskPosition:[-2.65,0,-1.64],chair};
  }
  return {build,shelfCategories};
})();
