window.HouseHallBath = (() => {
  const T=THREE;
  function build(c){
    const {root,HM,box,round,group,mesh,cyl,sphere,cushion,decor,cs,target,object,glow,light,flora}=c;
    const stone=HM.microcement('#c9c8c1'),quartz=HM.plasterWall('#e3ded3');
    const brass=HM.champagneGold('#ccb085'),dark=HM.slateMetal('#464c51');
    const glaze=HM.satinLacquer('#e6e6e1',.25),towel=HM.boucle('#d4ccc0');
    const vanity=group(root,-.97,0,-3.33);
    round(vanity,0,.64,-.02,3.38,.35,.72,.088,stone);
    round(vanity,0,.85,0,3.52,.13,.86,.051,stone);
    box(vanity,0,.66,.352,2.80,.012,.025,quartz);
    const basin=new T.LatheGeometry([[0,.025],[.12,.030],[.28,.089],[.35,.165],[.355,.191],
      [.338,.202],[.318,.183],[.252,.092],[.120,.051],[0,.049]].map(v=>new T.Vector2(...v)),54);
    const bowl=mesh(vanity,basin,quartz,-.52,.91,.051);bowl.scale.z=.78;
    cyl(vanity,-.52,.968,.051,.049,.049,.012,brass,24);
    const faucet=group(vanity,-.52,1.221,-.575);
    cyl(faucet,0,0,0,.061,.061,.028,brass,25).rotation.x=Math.PI/2;
    box(faucet,0,-.01,.157,.031,.035,.318,brass);
    cyl(faucet,0,-.047,.302,.024,.023,.070,brass,22);
    cyl(faucet,.28,-.015,.008,.042,.042,.065,brass,24).rotation.x=Math.PI/2;
    box(faucet,.279,.022,.043,.073,.021,.028,brass);
    for(let i=0;i<3;i++)cushion(vanity,1.09,.945+i*.048,.063,.43,.063,.275,i===2?HM.boucle('#eee7dc'):towel).rotation.y=.07-i*.044;
    flora('fern',{parent:vanity,x:-1.29,y:.91,z:-.13,scale:1.07});
    const toe=glow('#ffe0ae',.53,'blogAccent');
    box(vanity,0,.464,.29,2.88,.016,.025,toe);
    decor(-.97,-3.33,3.57,.87);cs(-.97,-3.33,3.59,.93,{opacity:.33});

    const mirror=group(root,-1.01,2.02,-3.82),outline=new T.Shape();
    outline.moveTo(-.69,-.19);
    outline.bezierCurveTo(-.74,-.61,-.23,-.68,.25,-.58);
    outline.bezierCurveTo(.58,-.51,.78,-.27,.70,.16);
    outline.bezierCurveTo(.63,.65,.18,.75,-.19,.64);
    outline.bezierCurveTo(-.54,.56,-.66,.17,-.69,-.19);
    const mirrorRim=mesh(mirror,new T.ExtrudeGeometry(outline,{depth:.044,bevelSize:.024,bevelThickness:.018,bevelSegments:3,curveSegments:26}),
      glow('#ffe2b7',.98,'blogAccent'),0,0,-.021);
    mirrorRim.scale.set(1.044,1.055,1);
    const silver=mesh(mirror,new T.ShapeGeometry(outline,32),new T.MeshPhysicalMaterial({
      color:'#cdd6dc',roughness:.12,metalness:.77,clearcoat:.7,envMapIntensity:.88
    }),0,0,.046);
    silver.castShadow=false;
    target('hallMirror',mirror,[-1.10,-2.25],[-1.01,2.02,-3.74]);
    light(mirror,0,-.207,.27,'#ffe5b9',2.4,3.9,4.6,'blogAccent');

    const niche=group(root,2.33,0,-3.66);
    box(niche,0,1.71,-.17,1.83,2.09,.17,stone);
    for(const x of [-.90,.90])round(niche,x,1.70,.025,.125,2.15,.44,.022,stone);
    for(const y of [.67,1.35,2.57])round(niche,0,y,.03,1.87,.093,.45,.020,stone);
    for(const y of [1.28,2.50]){
      box(niche,0,y,.14,1.62,.017,.032,toe);
      box(niche,0,y+.031,.221,1.71,.048,.040,quartz);
    }
    const amber=new T.MeshPhysicalMaterial({color:'#845027',roughness:.18,metalness:.23,clearcoat:.6});
    round(niche,-.47,1.58,.03,.24,.38,.24,.035,amber);
    cyl(niche,-.47,1.807,.03,.063,.070,.084,brass,23);
    for(let i=0;i<7;i++){
      const reed=cyl(niche,-.47+(i-3)*.025,2.004,.033,.005,.005,.45,'#ae8a67',6);
      reed.rotation.z=(i-3)*.11;reed.rotation.x=((i%3)-1)*.21;
    }
    for(const [x,h,color] of [[.25,.34,'#929589'],[.57,.43,'#d7c8b2']]){
      const bottle=HM.satinLacquer(color,.36);
      round(niche,x,1.40+h/2,.055,.212,h,.202,.033,bottle);
      cyl(niche,x,1.421+h,.055,.048,.052,.048,dark,17);
      box(niche,x,1.46+h*.35,.163,.115,.081,.014,'#e7decf');
    }
    for(let i=0;i<6;i++)sphere(niche,-.59+i*.229,.765+(i%3)*.045,.02,.115,.052,.083,i%2?quartz:'#a79d8e');
    object('bottles',niche,2.33,-3.61,1.96,.56,[2.37,-2.49],[2.33,1.64,-3.40]);

    // Keep the service wall fixed. Dimensions drive the track, tray and navigation.
    const wetW=2.90,wetD=3.20,hx=wetW/2,hz=wetD/2;
    const wetX=-4.92+hx,wetZ=.52,east=wetX+hx,railZ=hz-.023;
    const wet=group(root,wetX,0,wetZ);
    const wood=HM.boucle('#9f8268');
    round(wet,0,.076,0,wetW,.10,wetD,.032,stone);
    const slats=Math.round((wetW-.16)/.146),pitch=(wetW-.16)/slats;
    for(let i=0;i<slats;i++)round(wet,(i+.5-slats/2)*pitch,.132,-.09,pitch-.018,.024,wetD-.33,.009,wood);
    const panes=new T.MeshPhysicalMaterial({
      color:'#c8dcd5',roughness:.13,transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide
    });
    // The west wall carries the plumbing. Both returns are fixed, the room-facing
    // east leaf slides south along its own track without sweeping into the aisle.
    box(wet,-hx+.025,1.23,0,.049,2.18,wetD-.06,stone);
    const span=railZ-.031,overlap=.046,panelWidth=span+overlap/2;
    const slide=(span-overlap/2)/2;
    const leaf=group(wet,hx-.017,0,-slide);
    leaf.name='hallBath-slide';
    function glass(parent,x,z,width,side=false){
      const frame=group(parent,x,0,z);
      if(side)frame.rotation.y=-Math.PI/2;
      box(frame,0,1.235,0,width,2.18,.016,panes).castShadow=false;
      const ribs=Math.floor(width/.085);
      for(let i=0;i<ribs;i++){
        cyl(frame,((i+.5)/ribs-.5)*width,1.235,.009,.004,.004,2.17,panes,7).castShadow=false;
      }
      for(const end of [-1,1])box(frame,end*width/2,1.235,0,.022,2.18,.025,dark);
    }
    for(const sign of [-1,1]){
      glass(wet,0,sign*railZ,wetW-.064);
      for(const x of [-hx+.023,hx-.029])box(wet,x,1.238,sign*railZ,.046,2.224,.042,dark);
      for(const y of [.136,2.345])box(wet,0,y,sign*railZ,wetW,.044,.044,dark);
    }
    for(const y of [.136,2.345])box(wet,hx-.041,y,0,.082,.044,wetD-.077,dark);
    glass(wet,hx-.065,slide,panelWidth,true);
    glass(leaf,0,0,panelWidth,true);
    const pullZ=-panelWidth/2+.09;
    round(leaf,.065,1.195,pullZ,.029,.42,.029,.01,brass);
    for(const y of [1.025,1.365])box(leaf,.035,y,pullZ,.075,.022,.024,brass);
    const control=group(wet,hx+.014,1.37,railZ-.019);
    round(control,0,0,0,.055,.194,.123,.016,dark);
    cyl(control,.032,0,0,.036,.036,.015,brass,28).rotation.z=Math.PI/2;
    let open=false,travel=0;
    function setDoor(flag){open=Boolean(flag);return open;}
    // The jets, hose and animated water share the same wall-relative origin.
    const plumbing=group(wet,1.05-hx,0,-.13);
    const head=cyl(plumbing,-.48,2.317,-.34,.234,.234,.036,brass,48);
    box(plumbing,-.76,2.34,-.34,.57,.031,.028,brass);
    for(const [ring,r] of [[8,.065],[14,.13],[20,.199]]){
      for(let i=0;i<ring;i++){
        const a=i*Math.PI*2/ring;
        cyl(plumbing,head.position.x+Math.cos(a)*r,2.295,head.position.z+Math.sin(a)*r,.009,.009,.010,dark,7);
      }
    }
    cyl(plumbing,-.96,1.72,-.34,.018,.018,1.28,brass,21);
    for(const [y,z,r] of [[1.14,-.34,.067],[1.29,-.34,.039],[1.51,.07,.031]]){
      cyl(plumbing,-.95,y,z,r,r,.083,brass,24).rotation.z=Math.PI/2;
    }
    cyl(plumbing,-.86,1.76,.08,.063,.055,.057,brass,26).rotation.z=.34;
    cyl(plumbing,-.89,1.65,.08,.018,.028,.21,brass,16).rotation.z=.21;
    const hose=new T.CatmullRomCurve3([[-.906,1.59,.08],[-.91,.73,.11],[-.91,.66,-.24],[-.945,1.102,-.34]].map(p=>new T.Vector3(...p)));
    mesh(plumbing,new T.TubeGeometry(hose,28,.013,8,false),brass,0,0,0);
    const drainZ=hz-.151,stones=Math.floor((wetW-.23)/.128);
    box(wet,0,.152,drainZ,wetW-.19,.018,.17,dark);
    for(let i=0;i<stones*2;i++){
      const x=(i%stones-(stones-1)/2)*.128,z=drainZ+(i<stones?-.036:.036);
      sphere(wet,x,.165,z,.05+(i%3)*.007,.020,.034,i%3===2?'#9d9e92':quartz);
    }
    // Two short glass mounts sit flush with the inside of the fixed north pane.
    const ledge=group(wet,-.28,0,-railZ+.013);
    ledge.name='hallBath-glass-shelf';
    for(const x of [-.354,.354]){
      box(ledge,x,1.138,.014,.064,.135,.028,brass);
      box(ledge,x,1.116,.092,.038,.032,.158,brass);
      cyl(ledge,x,1.195,.185,.007,.007,.066,brass,12);
    }
    round(ledge,0,1.148,.11,.824,.034,.20,.009,stone);
    round(ledge,0,1.229,.185,.724,.014,.014,.006,brass);
    for(let i=0;i<3;i++){
      const x=(i-1)*.23;
      round(ledge,x,1.28,.104,.119,.23,.112,.027,i===1?amber:glaze);
      cyl(ledge,x,1.405,.104,.033,.036,.047,brass,14);
      round(ledge,x,1.296,.162,.081,.061,.006,.002,i===1?quartz:dark);
      if(i!==2)box(ledge,x+.025,1.436,.104,.092,.016,.021,brass);
    }
    const showerFx=group(plumbing,0,0,0);
    const streams=new T.BufferGeometry(),lines=new Float32Array(86*6);
    streams.setAttribute('position',new T.BufferAttribute(lines,3).setUsage(T.DynamicDrawUsage));
    const rainMat=new T.LineBasicMaterial({color:'#e4ffff',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});
    const showerLines=new T.LineSegments(streams,rainMat);showerLines.frustumCulled=false;showerFx.add(showerLines);
    const mistGeo=new T.BufferGeometry(),mistPos=new Float32Array(68*3);
    mistGeo.setAttribute('position',new T.BufferAttribute(mistPos,3).setUsage(T.DynamicDrawUsage));
    const mistMat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms:{amount:{value:0}},
      vertexShader:'void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(115./(-p.z),8.,52.);}',
      fragmentShader:'uniform float amount;void main(){float a=1.-smoothstep(.0,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(.79,.91,.89,a*amount*.10);}'
    });
    const mist=new T.Points(mistGeo,mistMat);mist.frustumCulled=false;showerFx.add(mist);
    showerFx.visible=false;
    let running=false,level=0;
    function setShower(flag){
      running=Boolean(flag);window.HouseAudio?.setShower(running);return running;
    }
    function update(time,dt,reduced){
      travel=T.MathUtils.lerp(travel,open?1:0,reduced||!dt?1:1-Math.exp(-dt*8));
      leaf.position.z=slide*(2*travel-1);
      level=T.MathUtils.lerp(level,running?1:0,reduced||!dt?1:1-Math.exp(-dt*5.2));
      panes.opacity=.13+.72*level;panes.roughness=.13+.63*level;
      panes.color.setRGB(.58+.33*level,.72+.20*level,.67+.25*level);
      showerFx.visible=level>.014;
      if(!showerFx.visible)return;
      const t=reduced?.7:time;
      for(let i=0;i<86;i++){
        const a=i*2.39996,u=(t*(.86+(i%7)*.036)+i*.371)%1,r=Math.sqrt(i%69/69)*.19;
        const handheld=i>=69,drop=u*(handheld?1.52:2.08);
        const x=handheld?-.86+.52*u+Math.cos(a)*.10*u:-.48+Math.cos(a)*r*(1+u*.36);
        const z=handheld?.08+Math.sin(a)*.165*u:-.34+Math.sin(a)*r*(1+u*.36);
        const y=(handheld?1.73:2.29)-drop;
        lines.set([x,y,z,x+(handheld?.03:0),y-.07-u*.055,z],i*6);
      }
      for(let i=0;i<68;i++){
        const cycle=(i*.382+t*.24)%1;
        mistPos.set([-.40+Math.sin(i*3.04+t*.51)*(.43+cycle*.18),.17+cycle*.69,-.27+Math.cos(i*1.52+t*.53)*(.34+cycle*.13)],i*3);
      }
      streams.attributes.position.needsUpdate=true;mistGeo.attributes.position.needsUpdate=true;
      rainMat.opacity=.49*level;mistMat.uniforms.amount.value=level;
    }
    object('hallGlassDoor',wet,wetX,wetZ,wetW+.02,wetD+.02,
      [east+.72,wetZ-slide],[east+.03,1.07,wetZ-slide]);
    target('hallShower',control,[east+.70,wetZ+railZ-.14],[east+.03,1.76,wetZ+railZ-.019]);
    cs(wetX,wetZ,wetW+.02,wetD+.02,{opacity:.31});

    const toilet=group(root,3.90,0,1.27);toilet.rotation.y=-Math.PI/2;
    round(toilet,0,1.12,-.33,.86,2.21,.18,.033,stone);
    round(toilet,0,1.04,-.218,.30,.17,.022,.016,brass);
    for(const x of [-.061,.05])cyl(toilet,x,1.04,-.197,.033,.033,.013,dark,18).rotation.x=Math.PI/2;
    cushion(toilet,0,.39,.15,.63,.34,.83,glaze);
    round(toilet,0,.584,.19,.65,.077,.86,.039,glaze);
    decor(3.90,1.27,1.22,.87);cs(3.90,1.27,1.14,.83,{shape:'round',opacity:.31});
    const storage=group(root,4.29,0,2.29);storage.rotation.y=-Math.PI/2;
    round(storage,0,.50,0,.59,.92,.43,.042,stone);
    round(storage,0,.62,.22,.52,.64,.029,.012,'#8e7359');
    box(storage,.124,.72,.24,.14,.014,.025,brass);
    for(let i=0;i<8;i++)box(storage,-.226+i*.066,.61,.243,.007,.55,.009,'#b69777');
    for(let i=0;i<2;i++)cyl(storage,-.14+i*.20,1.023,.01,.085,.085,.124,glaze,26);
    const roll=group(toilet,.54,.73,-.19);
    cyl(roll,0,0,0,.078,.078,.126,glaze,30).rotation.z=Math.PI/2;
    cyl(roll,.07,0,0,.025,.025,.013,'#9b7954',20).rotation.z=Math.PI/2;
    box(roll,0,-.065,.063,.13,.14,.008,glaze).rotation.x=.20;
    box(roll,-.076,.029,-.039,.028,.067,.105,brass);
    const bin=group(root,4.12,0,2.95);
    cyl(bin,0,.163,0,.123,.119,.30,dark,28);cyl(bin,0,.316,0,.125,.125,.026,brass,28);
    box(bin,-.079,.036,0,.102,.017,.07,brass);
    cyl(bin,0,.15,-.34,.079,.077,.27,stone,24);cyl(bin,0,.36,-.34,.012,.012,.23,brass,16);
    const towelRing=mesh(storage,new T.TorusGeometry(.102,.012,10,32),brass,.29,1.46,-.20);
    towelRing.rotation.y=.35;
    cushion(storage,.29,1.285,-.177,.138,.25,.043,towel);
    box(storage,0,1.54,-.26,.49,.017,.025,toe);
    flora('fern',{parent:storage,x:-.13,y:.98,z:-.03,scale:.54});
    const plant=group(storage,.14,.98,-.015);
    cyl(plant,0,.062,0,.071,.052,.124,quartz,18);
    for(let i=0;i<7;i++){
      const leaf=sphere(plant,Math.sin(i*2.4)*.042,.17+(i%3)*.028,Math.cos(i*2.4)*.035,.018,.117+(i%3)*.033,.013,i%2?'#508174':'#6d8d62');
      leaf.rotation.z=Math.sin(i*2.4)*.35;leaf.rotation.x=Math.cos(i*2.4)*.26;
    }
    decor(4.26,2.41,.63,1.12);
    round(root,-.97,.045,-1.67,2.06,.022,.76,.007,towel);
    const switcher=window.HouseLivingLuxury.buildWallSwitch(root,{x:3.05,y:1.30,z:3.88,angle:Math.PI,
      champagneMat:brass,slateMat:dark,lacquerMat:glaze});
    switcher.obj.userData.isSwitch=true;
    target('lightSwitch',switcher.obj,switcher.approach,switcher.origin);
    light(root,0,3.17,.0,'#f6e7d7',5.6,6.6,8.4,'blogMain');
    round(root,0,3.52,.05,.82,.065,.82,.015,glow('#fff3df',.74,'blogMain')).castShadow=false;
    return {prompts:{hallMirror:'🪞 抽取镜前签',bottles:'🌿 阅读气味与心流',get hallShower(){return HouseI18n.showerLabel('hallShower',running);},
      get hallGlassDoor(){return HouseI18n.showerLabel('hallGlassDoor',open);},lightSwitch:'切换客卫灯光'},
      setLight(mode){switcher.setMode(mode);},setWeather(){},update,setShower,setDoor,get doorOpen(){return open;},get showerOn(){return running;},
      deactivate(){setShower(false);setDoor(false);update(0,0,true);}};
  }
  return {build};
})();
