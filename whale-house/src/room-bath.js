window.HouseBath = (() => {
  const T=THREE;
  const northWindow={x:-3.12,y:2.65,w:2.56,h:.94};

  function sageTile(texture){
    const tile=document.createElement('canvas'),relief=document.createElement('canvas');
    tile.width=relief.width=512;tile.height=relief.height=512;
    const color=tile.getContext('2d'),depth=relief.getContext('2d');
    color.fillStyle='#a4a99b';color.fillRect(0,0,512,512);
    depth.fillStyle='#555';depth.fillRect(0,0,512,512);
    const width=64,height=128;
    const palette=['#849a8a','#8fa696','#95a99a','#889e91'];
    for(let y=0;y<512;y+=height)for(let x=0;x<512;x+=width){
      const glaze=color.createLinearGradient(x,y,x+width,y+height);
      const tint=palette[(x/width*13+y/height*7+Math.floor(x*y/7911))%palette.length];
      glaze.addColorStop(0,'#a0b2a3');glaze.addColorStop(.35,tint);glaze.addColorStop(1,tint);
      color.fillStyle=glaze;color.fillRect(x+2,y+2,width-4,height-4);
      depth.fillStyle='#969696';depth.fillRect(x+2,y+2,width-4,height-4);
      depth.fillStyle='#aaa';depth.fillRect(x+4,y+4,width-8,height-8);
    }
    for(let i=0;i<3600;i++){
      const x=(i*173)%512,y=(i*311+Math.floor(i/11)*13)%512;
      if(x%width<5||x%width>width-5||y%height<5||y%height>height-5)continue;
      color.fillStyle=i%3?'#fbf1d329':'#34433924';color.fillRect(x,y,1+i%3,1);
    }
    const map=texture(tile),bumpMap=new T.CanvasTexture(relief);
    map.wrapS=map.wrapT=bumpMap.wrapS=bumpMap.wrapT=T.RepeatWrapping;
    bumpMap.anisotropy=4;
    return new T.MeshStandardMaterial({map,bumpMap,bumpScale:.014,roughness:.55,
      userData:{overviewColor:'#8fa696'}});
  }

  function build({root,HM,box,round,mesh,group,cushion,cyl,floorWood,texture,mat,object,decor,targets,lamps,shades,cs,flora}){
    const walnut=floorWood('#82634e'),brass=HM.champagneGold('#b49968'),graphite=mat('#424944');
    const porcelain=new T.MeshStandardMaterial({color:'#ebe5da',roughness:.29,envMapIntensity:.65});
    const tiles=sageTile(texture);
    function tilePanel(wall,center,span){
      const geo=new T.PlaneGeometry(span,1.43),uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setX(i,(center-span/2+uv.getX(i)*span)/1.12);
      mesh(wall,geo,tiles,center,.718,.091).castShadow=false;
      box(wall,center,1.45,.099,span,.018,.018,brass);
    }
    function glow(color,intensity,role){
      const material=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:intensity,roughness:.62});
      material.userData={role,baseEmissive:intensity};shades.push(material);return material;
    }
    function light(x,y,z,color,day,night,range,role){
      const lamp=new T.PointLight(color,day,range,2);
      lamp.position.set(x,y,z);lamp.userData={role,dayIntensity:day,nightIntensity:night};
      lamps.push(lamp);root.add(lamp);
    }
    for(const x of [-2.45,2.02]){
      cyl(root,x,3.53,.03,.27,.27,.065,graphite,48);
      cyl(root,x,3.484,.03,.233,.233,.028,glow('#fff0d9',1.6,'bathMain'),48);
      light(x,3.25,.03,'#fff0dd',8,14,7.5,'bathMain');
    }
    const view=window.HouseWeather.createLivingWindow(root,{...northWindow,z:-3.83,frameColor:'#8b7055',curtain:false,sunDust:false});
    const frost=new T.MeshBasicMaterial({color:'#eee9d7',transparent:true,opacity:.20,depthWrite:false});
    const pane=mesh(view.group,new T.PlaneGeometry(northWindow.w-.04,northWindow.h-.04),frost,0,0,.018);
    pane.castShadow=false;pane.raycast=()=>{};
    for(let i=0;i<8;i++){
      const slat=box(view.group,0,(i-3.5)*.112,.11,2.52,.042,.085,walnut);slat.rotation.x=.34;
    }
    for(const x of [-.83,.83])box(view.group,x,0,.157,.009,.89,.008,'#c2b49a');
    light(-3.07,2.55,-3.47,'#fff0dc',2.8,.25,4.8,'bathWindow');
    const windowLight=lamps.at(-1);
    const windowTints={day:['#fff0dc',2.8],sunset:['#ffb382',2.15],starry:['#b6caff',.45],rain:['#c4d3de',.76]};

    const vanity=group(root,.10,0,-3.25);
    round(vanity,0,.57,0,2.58,.59,.91,.062,walnut);
    for(const x of [-.62,.62]){
      round(vanity,x,.60,.453,1.19,.46,.036,.017,walnut);
      for(let i=0;i<14;i++)box(vanity,x+(i-6.5)*.076,.565,.477,.014,.33,.014,'#715847');
      box(vanity,x,.79,.491,.38,.026,.027,brass);
    }
    round(vanity,0,.924,0,2.66,.11,1.00,.045,'#dfd5c5');
    function vessel(parent,profile,x,y,z){
      return mesh(parent,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),64),porcelain,x,y,z);
    }
    const basin=vessel(vanity,[[0,0],[.28,0],[.40,.055],[.48,.15],[.48,.174],[.45,.184],[.43,.17],[.37,.088],[.26,.038],[0,.031]],0,.978,.04);
    basin.scale.z=.68;
    cyl(vanity,0,1.013,.04,.035,.035,.006,graphite,24);
    const tube=(parent,points,r)=>mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),24,r,10,false),brass,0,0,0);
    tube(vanity,[[0,.976,-.36],[0,1.26,-.36],[0,1.32,-.27],[0,1.32,-.14],[0,1.267,-.09]],.025);
    cyl(vanity,.17,1.016,-.35,.035,.035,.07,brass,24);
    box(vanity,.17,1.055,-.316,.024,.018,.10,brass);
    decor(.10,-3.25,2.67,1.0);cs(.10,-3.25,2.62,1.0);
    const mirror=group(root,.10,2.05,-3.84);
    mesh(mirror,new T.RingGeometry(.655,.702,80),glow('#ffcf9f',1.45,'bathAccent'),0,0,.005).castShadow=false;
    mesh(mirror,new T.TorusGeometry(.647,.019,12,80),brass,0,0,.025);
    mesh(mirror,new T.CircleGeometry(.636,80),new T.MeshStandardMaterial({color:'#a9b3b0',metalness:.93,roughness:.10}),0,0,.023).castShadow=false;
    const mistCanvas=document.createElement('canvas');mistCanvas.width=mistCanvas.height=256;
    const mctx=mistCanvas.getContext('2d');
    const rg=mctx.createRadialGradient(128,128,18,128,128,122);
    rg.addColorStop(0,'rgba(244,248,250,0.46)');rg.addColorStop(1,'rgba(244,248,250,0)');
    mctx.fillStyle=rg;mctx.fillRect(0,0,256,256);
    mctx.strokeStyle='rgba(92,118,108,0.68)';mctx.lineWidth=5;mctx.lineCap='round';
    mctx.beginPath();mctx.arc(118,126,28,Math.PI*.95,Math.PI*2.05);mctx.stroke();
    mctx.beginPath();mctx.moveTo(146,126);mctx.quadraticCurveTo(168,112,174,98);mctx.moveTo(146,126);mctx.quadraticCurveTo(168,136,176,146);mctx.stroke();
    const mistOverlay=mesh(mirror,new T.CircleGeometry(.54,48),new T.MeshBasicMaterial({map:texture(mistCanvas),transparent:true,opacity:.82,depthWrite:false}),0,0,.029);
    mistOverlay.castShadow=false;
    mirror.userData.key='bathMirror';
    targets.push({key:'bathMirror',obj:mirror,approach:[.10,-2.12],origin:[.10,2.05,-3.62]});
    light(.10,2.01,-3.49,'#ffcb9d',1.5,3.5,3.2,'bathAccent');

    const tub=vessel(root,[[0,0],[.61,0],[.74,.075],[.86,.24],[.95,.56],[.99,.68],[.979,.712],[.915,.727],[.868,.713],[.836,.65],[.76,.37],[.65,.18],[.56,.136],[0,.136]],-3.12,.034,-.48);
    tub.scale.set(1.49,1,.84);
    const tray=group(root,-3.85,.765,-.48);
    round(tray,0,0,0,.42,.044,1.64,.02,walnut);
    const cloth=HM.boucle('#eae1d0');
    for(let i=0;i<3;i++)cushion(tray,0,.045+i*.047,.34,.29,.064,.43,i===1?'#a7ae95':cloth);
    const candleJar=cyl(tray,0,.085,-.39,.064,.057,.122,'#9daa8e',32);
    let candleLit=window.HouseState?.get('bathCandle')!==false;
    const flameMat=new T.MeshBasicMaterial({color:'#ffd27d',toneMapped:false});
    const flame=mesh(tray,new T.SphereGeometry(.019,10,8),flameMat,0,.168,-.39);
    flame.scale.set(.8,1.5,.8);
    const candleLight=new T.PointLight('#ffb86b',candleLit?1.15:0,2.4,2);
    candleLight.position.set(-3.85,.98,-.87);root.add(candleLight);
    function syncCandle(){flame.visible=candleLit;candleLight.intensity=candleLit?1.15:0;}
    syncCandle();
    const candleTarget=group(tray,0,.085,-.39);
    candleTarget.userData.key='bathCandle';
    candleTarget.userData.onActivate=()=>{
      candleLit=!candleLit;window.HouseState?.set('bathCandle',candleLit);syncCandle();
      window.HouseAudio?.play('switch');
      return candleLit?'🕯️ 已点燃温泉香薰蜡烛（白茶与雪松）':'🕯️ 已吹灭香薰蜡烛';
    };
    targets.push({key:'bathCandle',obj:candleTarget,approach:[-1.07,-.48],origin:[-3.85,.96,-.87]});
    tube(root,[[-4.73,.035,-.52],[-4.73,.89,-.52],[-4.66,.99,-.52],[-4.48,.99,-.52],[-4.42,.93,-.52]],.038);
    decor(-3.12,-.48,3.00,1.70);cs(-3.12,-.48,2.92,1.68,{opacity:.36});
    round(root,-4.22,.31,1.28,1.22,.10,.50,.033,walnut);
    for(const x of [-4.68,-3.79])box(root,x,.17,1.28,.085,.27,.39,walnut);
    box(root,-4.22,.246,1.17,1.02,.014,.020,glow('#ffbc80',.9,'bathAccent'));
    light(-4.22,.43,1.10,'#ffbd89',.64,1.9,2.65,'bathAccent');
    decor(-4.22,1.28,1.22,.50);
    flora('moss',{parent:root,x:-4.48,y:.363,z:1.27,scale:1.3});

    const bottles=group(root,3.43,0,-3.45);
    for(const y of [1.05,1.79]){
      round(bottles,0,y,0,1.83,.062,.51,.027,walnut);
      box(bottles,0,y-.024,.258,1.82,.019,.012,brass);
    }
    for(const [x,y,r,h,tint] of [[-.56,1.082,.105,.29,'#8f6644'],[-.17,1.082,.091,.37,'#849765'],[.38,1.082,.114,.24,'#d7c49d'],[-.37,1.822,.12,.18,'#8a9b83'],[.09,1.822,.11,.27,'#b88e5f'],[.52,1.822,.094,.20,'#e6d9c2']]){
      const bottle=group(bottles,x,y,.042);
      round(bottle,0,h*.49,0,r*2,h,r*1.36,.036,tint);
      cyl(bottle,0,h+.025,0,r*.43,r*.44,.071,graphite,24);
      box(bottle,0,h*.54,r*.696,r*1.36,h*.30,.004,'#eedec1');
      box(bottle,0,h*.54,r*.724,r*.72,.006,.003,'#827865');
    }
    object('bottles',bottles,3.43,-3.45,1.83,.56,[3.42,-2.29],[3.43,1.43,-3.25]);
    const toilet=group(root,4.10,0,.52);toilet.rotation.y=-Math.PI/2;
    round(toilet,0,.30,0,.60,.50,.79,.20,porcelain);
    round(toilet,0,.55,-.22,.66,.68,.32,.12,porcelain);
    round(toilet,0,.545,.145,.63,.082,.67,.038,'#f2eee6');
    decor(4.10,.52,1.0,.76);cs(4.10,.52,1.0,.72);
    for(let i=0;i<13;i++)round(root,-1.84,.049,-2.27+i*.075,1.21,.033,.061,.014,walnut);
    (root.userData.rugs??=[]).push({x:-1.84,z:-1.82,w:1.21,d:.97},{x:.10,z:-2.01,w:1.60,d:.84});
    round(root,.10,.046,-2.01,1.60,.028,.84,.013,cloth);
    for(let i=0;i<10;i++)for(let j=0;j<5;j++)cushion(root,.10+(i-4.5)*.148,.057,-2.01+(j-2)*.145,.132,.020,.131,cloth);
    const wallSwitch=window.HouseLivingLuxury.buildWallSwitch(root,{x:3.05,y:1.28,z:3.88,angle:Math.PI,champagneMat:brass,slateMat:graphite,lacquerMat:mat('#e5ded0')});
    targets.push({key:'lightSwitch',obj:wallSwitch.obj,approach:wallSwitch.approach,origin:wallSwitch.origin,isSwitch:true});
    return {wallSwitch,tilePanel,update:view.update,setWeather(weather){
      view.setWeather(weather);
      const [color,strength]=windowTints[weather]||windowTints.day;
      windowLight.color.set(color);windowLight.userData.dayIntensity=windowLight.userData.nightIntensity=strength;
    }};
  }
  return {build,northWindow};
})();
