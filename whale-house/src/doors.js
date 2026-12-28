window.HouseDoors = (() => {
  const T=THREE;
  const themes={
    aquarium:['#16314a','#242d37','#d1ad69','porthole'],
    memory:['#323146','#242333','#a27856','darkroom'],
    mahjong:['#754f34','#553825','#c9a462','lattice'],
    games:['#1d222e','#303644','#79828c','armor'],
    study:['#284237','#25382e','#c6a669','college'],
    studio:['#55728b','#a2acb5','#c5d2db','industrial'],
    resume:['#eae5dc','#2c3034','#ceb686','gallery'],
    bedroom:['#efe7da','#d7c8b6','#cdb581','arch'],
    bath:['#7d9686','#698475','#c1ad7d','reeded'],
    hallBath:['#7a8490','#68737f','#c3a97a','reeded'],
    kitchen:['#343b48','#343b48','#d4be8a','slider'],
    balcony:['#343b48','#343b48','#d4be8a','slider']
  };
  const roomTheme=id=>themes[id]||themes.bedroom;
  const style=(HM,color,finish)=>HM[finish](color);
  function mark(g,to,side,texture,theme,depth=.079){
    const canvas=document.createElement('canvas');canvas.width=384;canvas.height=92;
    const map=texture(canvas),p=canvas.getContext('2d');
    HouseI18n.bindTexture(map,()=>{
      p.fillStyle='#f1ede5';p.fillRect(0,0,384,92);
      p.strokeStyle=theme[2];p.lineWidth=5;p.strokeRect(4,4,376,84);
      p.fillStyle='#23232b';p.font='600 43px sans-serif';p.textAlign='center';
      p.fillText(HouseI18n.room(to),192,61,352);
    });
    const card=new T.Mesh(new T.PlaneGeometry(.47,.113),new T.MeshBasicMaterial({map,side:T.FrontSide}));
    card.position.set(0,2.43,side*depth);card.rotation.y=side<0?Math.PI:0;g.add(card);
  }
  function hingeDoor(ctx,o,to,id){
    const {HM,box,round,group,mesh,cyl,texture,floorWood}=ctx;
    const theme=roomTheme(id),[leaf,frame,gold,kind]=theme;
    const body=kind==='lattice'?floorWood(leaf):HM.satinLacquer(leaf,.51);
    const casing=kind==='lattice'?floorWood(frame):style(HM,frame,'slateMetal');
    const metal=kind==='armor'||kind==='industrial'?style(HM,gold,'slateMetal'):style(HM,gold,'champagneGold');
    const hinge=group(o,-.64,0,0),panel=group(hinge,.64,0,0);
    for(const x of [-.68,.68])box(o,x,1.32,0,.085,2.64,.19,casing);
    box(o,0,2.63,0,1.45,.10,.19,casing);
    box(o,0,.043,0,1.34,.028,.29,casing);
    const openings={
      porthole:{x:0,y:1.8,r:.265},
      darkroom:{x:-.22,y:1.72,w:.17,h:.84},
      lattice:{x:0,y:1.75,w:.91,h:1.02},
      armor:{x:-.25,y:1.9,w:.13,h:.53},
      college:{x:0,y:1.76,w:.83,h:.95},
      industrial:{x:-.18,y:1.7,w:.29,h:1.20},
      reeded:{x:0,y:1.34,w:1.09,h:2.23}
    };
    const aperture=openings[kind];
    const rect=(path,x,y,w,h,clockwise)=>{
      const q=w/2,r=h/2;
      path.moveTo(x-q,y-r);path.lineTo(x+(clockwise?-q:q),y+(clockwise?r:-r));
      path.lineTo(x+q,y+r);path.lineTo(x+(clockwise?q:-q),y+(clockwise?-r:r));path.closePath();
    };
    if(aperture){
      const outline=new T.Shape(),hole=new T.Path(),{x,y,r,w,h}=aperture;
      rect(outline,0,1.32,1.28,2.55,false);
      if(r)hole.absarc(x,y,r,0,Math.PI*2,true);else rect(hole,x,y,w,h,true);
      outline.holes.push(hole);
      mesh(panel,new T.ExtrudeGeometry(outline,{depth:.084,bevelEnabled:false,curveSegments:26}),body,0,0,-.042);
      if(r){
        const blue=new T.MeshStandardMaterial({color:'#217780',emissive:'#2eafc2',emissiveIntensity:.69,roughness:.2,metalness:.24,side:T.DoubleSide});
        mesh(panel,new T.CircleGeometry(r+.005,48),blue,x,y,0);
      }else{
        const tone={darkroom:'#c38b56',lattice:'#f2dbac',armor:'#354760',college:'#8fa58f',industrial:'#bddef0',reeded:'#c7d5ce'}[kind];
        const glass=['darkroom','lattice'].includes(kind)
          ?new T.MeshStandardMaterial({color:tone,roughness:.61,emissive:tone,emissiveIntensity:.20})
          :HM.archGlass(tone,kind==='reeded'?.76:kind==='armor'?.56:.34,false);
        box(panel,x,y,0,w+.012,h+.012,.027,glass).castShadow=false;
      }
    }else round(panel,0,1.32,0,1.28,2.55,.089,.025,body);
    function luminous(color,amount){
      return new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:amount,roughness:.4});
    }
    if(kind==='darkroom'){
      const lamp=luminous('#ef793c',.86);
      for(const s of [-1,1]){
        round(o,0,2.80,s*.115,.40,.128,.115,.025,casing);
        round(o,0,2.80,s*.175,.30,.063,.016,.014,lamp);
      }
    }
    let armorGlow;
    if(kind==='armor'){
      armorGlow=luminous('#56c9ff',.8);
      const tune=()=>{
        const color={ice:'#56c9ff',violet:'#a186ff',warm:'#ffe1ae'}[HouseState.get('gamesMood')]||'#56c9ff';
        armorGlow.color.set(color);armorGlow.emissive.set(color);
      };
      tune();
      armorGlow.addEventListener('dispose',HouseState.on('gamesMood',tune));
    }
    const brassDisc=(x,y,z,r,h,material)=>{const disk=cyl(panel,x,y,z,r,r,h,material,36);disk.rotation.x=Math.PI/2;return disk;};
    function pull(x,y,s,length,material=metal){
      for(const gap of [-length*.43,length*.43])box(panel,x,y+gap,s*.092,.033,.026,.106,material);
      round(panel,x,y,s*.142,.042,length,.041,.015,material);
    }
    for(const s of [-1,1]){
      mark(panel,to,s,texture,theme);
      if(aperture&&!aperture.r){
        const {x,y,w,h}=aperture,m=kind==='lattice'?body:kind==='reeded'?casing:metal;
        for(const edge of [-1,1]){
          box(panel,x+edge*w*.5,y,s*.057,.025,h+.037,.026,m);
          box(panel,x,y+edge*h*.5,s*.057,w,.027,.026,m);
        }
      }
      if(kind==='porthole'){
        const bezel=mesh(panel,new T.TorusGeometry(.278,.034,10,48),metal,0,1.8,s*.069);
        bezel.castShadow=false;
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6;
          brassDisc(.285*Math.cos(a),1.8+.285*Math.sin(a),s*.101,.012,.016,casing);
        }
        for(const x of [-.68,.68])for(const y of [.24,.63,1.05,1.45,1.86,2.27,2.54]){
          const rivet=cyl(o,x,y,s*.108,.014,.014,.014,metal,10);rivet.rotation.x=Math.PI/2;
        }
        pull(.47,1.14,s,.32);
      }else if(kind==='lattice'){
        for(const x of [-.31,-.16,0,.16,.31])box(panel,x,1.75,s*.065,.022,1.00,.027,body);
        for(const y of [1.32,1.46,1.85,2.04,2.17])box(panel,0,y,s*.068,.92,.023,.029,body);
        brassDisc(.45,1.08,s*.058,.105,.026,metal);
        mesh(panel,new T.TorusGeometry(.053,.010,8,24),metal,.45,1.04,s*.104);
      }else if(kind==='armor'){
        for(const x of [-.51,.19])box(panel,x,1.32,s*.051,.017,2.18,.016,armorGlow);
        round(panel,.39,1.22,s*.057,.22,.70,.028,.012,casing);
        pull(.39,1.19,s,.38);
      }else if(kind==='college'){
        box(panel,0,1.76,s*.061,.82,.028,.028,metal);box(panel,0,1.76,s*.061,.028,.94,.028,metal);
        round(panel,0,.276,s*.051,1.10,.27,.018,.007,metal);
        brassDisc(.45,1.11,s*.079,.052,.045,metal);
        round(panel,.395,1.11,s*.127,.16,.029,.040,.013,metal);
      }else if(kind==='industrial'){
        for(let j=0;j<13;j++)box(panel,-.34,1.16+j*.085,s*.068,j%4===0?.065:.035,.008,.014,metal);
        pull(.36,1.18,s,.66);
      }else if(kind==='gallery'){
        box(panel,.31,1.29,s*.049,.017,2.29,.012,luminous('#e5b775',.30));
        pull(.47,1.30,s,1.87);
      }else if(kind==='arch'){
        for(const [w,y,h] of [[.92,1.49,.87],[.78,1.49,.75],[.92,.57,.34],[.78,.57,.26]]){
          const points=[new T.Vector3(-w/2,y-h,s*.053),new T.Vector3(-w/2,y,s*.053)];
          for(let i=1;i<=20;i++){const a=Math.PI-i*Math.PI/20;points.push(new T.Vector3(w/2*Math.cos(a),y+w*.45*Math.sin(a),s*.053));}
          points.push(new T.Vector3(w/2,y-h,s*.053),points[0].clone());
          const path=new T.CurvePath();
          for(let i=1;i<points.length;i++)path.add(new T.LineCurve3(points[i-1],points[i]));
          mesh(panel,new T.TubeGeometry(path,32,.008,5,false),HM.satinLacquer('#cabcaa',.56),0,0,0);
        }
        brassDisc(.46,1.11,s*.077,.043,.042,metal);
        round(panel,.418,1.11,s*.119,.146,.038,.046,.017,metal);
      }else{
        if(kind==='reeded')for(let i=0;i<19;i++){
          const pale=HM.satinLacquer(id==='bath'?'#aebfb4':'#bfc8cd',.34);
          const rib=cyl(panel,(i-9)*.055,1.34,s*.026,.016,.016,2.20,pale,8);rib.castShadow=false;
        }
        pull(.46,1.16,s,kind==='darkroom'?.61:.27);
      }
    }
    o.userData.hinge=hinge;
    o.userData.doorTheme=id;
    return hinge;
  }
  function sliding(ctx,g,to,id,inside){
    const {HM,group,box,round,texture}=ctx;
    const theme=roomTheme(id),[,frame,gold]=theme;
    const casing=style(HM,frame,'slateMetal'),metal=style(HM,gold,'champagneGold');
    const glazing=HM.archGlass('#d8edf4',.14,false),movingSide=inside?1:-1;
    const trackOrientation=inside&&id!=='kitchen'?-1:1;
    for(const s of [-1,1]){
      const panel=group(g,s*.78,0,s*.05*trackOrientation);
      box(panel,0,1.34,0,1.48,2.53,.034,glazing).castShadow=false;
      for(const edge of [-1,1]){
        box(panel,edge*.77,1.34,0,.048,2.62,.075,casing);
        box(panel,0,1.34+edge*1.27,0,1.55,.048,.075,casing);
        round(panel,-s*.62,1.13,edge*.075,.027,.36,.039,.009,metal);
      }
      if(s===movingSide){g.userData.glass=panel;panel.userData.startX=panel.position.x;}
    }
    for(const s of [-1,1])box(g,s*1.64,1.36,0,.071,2.70,.19,casing);
    box(g,0,2.68,0,3.32,.09,.20,casing);
    box(g,0,.045,0,3.32,.026,.16,casing);
    for(const s of [-1,1]){
      // The travelling stile reaches 87.5 mm. Mount both signs clear of the track;
      // the lettering sits another 6 mm beyond the 120 mm face of its backing.
      box(g,0,2.59,s*.107,.066,.18,.022,casing);
      box(g,0,2.51,s*.108,.51,.14,.024,casing);
      const label=group(g,0,.08,0);mark(label,to,s,texture,theme,.126);
    }
    g.userData.doorTheme=id;
    return movingSide;
  }
  return {hingeDoor,sliding};
})();
