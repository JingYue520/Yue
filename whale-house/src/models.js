// Scene coordinates are in metres, with positive Z facing the open edge.
window.HouseModels = (() => {
  const T=THREE, materials=new Map(), geometries=new Map(), textures=new Map();
  const palette=['#a2624c','#637a64','#d3b179','#889c99','#b38571','#c9bb9d'];
  function geometry(key,create){if(!geometries.has(key)){const g=create();g.userData={...(g.userData||{}),shared:true};geometries.set(key,g)}return geometries.get(key)}
  function mat(color){if(!materials.has(color)){const m=new T.MeshStandardMaterial({color,roughness:.84});m.userData={shared:true};materials.set(color,m)}return materials.get(color)}
  function mesh(parent,geo,color,x,y,z){const m=new T.Mesh(geo,typeof color==='string'?mat(color):color);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
  function group(p,x=0,y=0,z=0){const o=new T.Group();o.position.set(x,y,z);p.add(o);return o}
  function box(p,x,y,z,w,h,d,c){const m=mesh(p,geometry('box',()=>new T.BoxGeometry(1,1,1)),c,x,y,z);m.scale.set(w,h,d);return m}
  function sphere(p,x,y,z,w,h,d,c){const m=mesh(p,geometry('sphere',()=>new T.SphereGeometry(1,28,18)),c,x,y,z);m.scale.set(w,h,d);return m}
  function cyl(p,x,y,z,rt,rb,h,c,n=32){return mesh(p,geometry(['c',rt,rb,h,n].join(),()=>new T.CylinderGeometry(rt,rb,h,n)),c,x,y,z)}
  function round(p,x,y,z,w,h,d,r,c){
    const key=['r',w,h,d,r].join();
    const geo=geometry(key,()=>{const a=w/2-r,b=h/2-r,s=new T.Shape();
      s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();
      const g=new T.ExtrudeGeometry(s,{depth:Math.max(.002,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:4});
      g.center();return g});
    return mesh(p,geo,c,x,y,z);
  }
  function texture(canvas){const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
  function print(id){if(!textures.has(id)){const tx=texture(houseArt(id));tx.userData={shared:true};textures.set(id,tx)}return textures.get(id)}
  // Shared embedded previews keep WebGL uploads origin-clean on file://.
  function photoPrint(name, fallback){
    const src = window.HouseFramePreviews?.[name];
    if (!src) return print(fallback);
    const key = 'photo:' + name;
    if (!textures.has(key)){
      const tx = new T.TextureLoader().load(src);
      tx.colorSpace = T.SRGBColorSpace;
      tx.anisotropy = 4;
      tx.userData.shared = true;
      textures.set(key, tx);
    }
    return textures.get(key);
  }
  function artFrame(p,x,y,z,w,h,id,angle=0){
    const o=group(p,x,y,z);o.rotation.y=angle;
    box(o,0,0,0,w,h,.10,'#906849');box(o,0,0,.065,w-.085,h-.085,.032,'#f3e8ce');
    const image=new T.Mesh(new T.PlaneGeometry(w*.82,h*.78),new T.MeshBasicMaterial({map:typeof id==='string'?print(id):id,toneMapped:false}));
    image.position.z=.09;o.add(image);return o;
  }
  function stem(parent,a,b,r,color,tip=r*.62){
    const direction=new T.Vector3().subVectors(b,a),mid=a.clone().lerp(b,.5);
    const twig=cyl(parent,mid.x,mid.y,mid.z,tip,r,direction.length(),color,8);
    twig.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());
  }
  function botanical(type,options){
    return HouseBotanicals.build(type,options,{group,mesh,cyl,box,sphere,stem,geometry,mat,HM:window.HouseMaterials});
  }
  function balconyPhotoRack(parent,x,z,cedar){
    const line=group(parent,x,.0315,z);line.name='balconyPhotoRack';
    line.rotation.y = -Math.PI / 2;
    for(const sx of [-1.95, 1.95]) box(line, sx, 1.26, 0, .08, 2.52, .08, cedar);
    box(line, 0, 2.38, 0, 3.90, .024, .024, '#837a64');
    const photoFrames = [];
    for(let i = 0; i < 3; i++){
      const photo=group(line,(i-1)*1.22,2.38,0);
      photo.rotation.z=[-.075,.04,-.042][i];
      photo.userData.baseRotZ=photo.rotation.z;
      round(photo,0,-.363,0,.80,.73,.012,.004,'#f5f1e7');
      const image=new T.Mesh(new T.PlaneGeometry(.709,.532),new T.MeshBasicMaterial({
        map:photoPrint(['clouds','train','marina'][i],['balcony-sky-sunset','balcony-sky-night','balcony-sky-day'][i]),toneMapped:false
      }));
      image.position.set(0,-.327,.008);photo.add(image);
      round(photo,0,-.017,.021,.053,.123,.034,.008,'#b38d63');
      box(photo,0,.003,.040,.055,.013,.006,'#ccbc99');
      photoFrames.push(photo);
    }
    return {line,photoFrames};
  }
  function balconyHydrangea(parent,x,z,y=0){
    const waterPlant=botanical('hydrangea',{parent,x,y,z,scale:1.15});
    // Little mint watering can beside the pot (lifts & tilts during watering animation!)
    const can = group(waterPlant, -.48, 0, .28);
    cyl(can, 0, .14, 0, .11, .13, .26, '#7a9e95');
    // Handle loop on the back of the watering can
    const handle = cyl(can, -.12, .16, 0, .016, .016, .18, '#668980');
    handle.rotation.z = .35;
    const spout = cyl(can, .14, .20, 0, .02, .035, .24, '#7a9e95');
    spout.rotation.z = -.85;
    can.userData.restPos = [-.48, 0, .28];
    waterPlant.userData.wateringCan = can;
    return waterPlant;
  }
  function whale(){
    const o=new T.Group(), body=group(o);o.userData.body=body;
    sphere(body,0,.53,0,.62,.49,.79,'#5b9ba8');
    sphere(body,0,.435,.18,.576,.36,.66,'#d5e5d7');
    const tail=group(body,0,.57,-.63);o.userData.tail=tail;
    sphere(tail,0,.07,-.12,.23,.16,.34,'#659fac');
    for(const s of [-1,1]){
      const t=sphere(tail,s*.19,.17,-.33,.28,.075,.16,'#669da7');t.rotation.z=s*.3;t.rotation.y=s*.35;
      const fin=sphere(body,s*.52,.42,.05,.17,.095,.30,'#548b9a');fin.rotation.z=-s*.5;fin.rotation.x=-.34;
      sphere(body,s*.38,.61,.55,.072,.085,.052,'#243d43');sphere(body,s*.39,.634,.591,.022,.022,.018,'#fff7df');
      sphere(body,s*.43,.47,.49,.085,.036,.035,'#d59a8b');
    }
    sphere(body,0,.986,-.03,.075,.02,.06,'#437c8b');return o;
  }
  function lamp(p,x,z,y=0){const o=group(p,x,y,z);cyl(o,0,.045,0,.23,.25,.09,'#b08859');cyl(o,0,.44,0,.04,.05,.8,'#8b714f');cyl(o,0,.90,0,.23,.41,.38,'#ffe4ab');return o}
  function legs(p,w,d,h){for(const x of [-1,1])for(const z of [-1,1])box(p,x*(w*.5-.14),h/2,z*(d*.5-.12),.11,h,.12,'#8e694c')}
  function table(p,x,z,w=2.4,d=1,h=.93){const o=group(p,x,0,z);legs(o,w,d,h);round(o,0,h,0,w,.14,d,.045,'#c49669');return o}
  function chair(p,x,z,c='#9caa86'){
    const o=group(p,x,0,z);
    // Slender tapered Scandinavian oak legs
    for(const sx of [-.34,.34])for(const sz of [-.32,.32]){
      const leg=cyl(o,sx,.26,sz,.028,.020,.52,'#8d6647',12);
      leg.rotation.z=-sx*.14;leg.rotation.x=sz*.14;
    }
    // Rounded oak seat frame + plush sage upholstered seat pad
    round(o,0,.51,0,.84,.065,.82,.025,'#b5865a');
    const seatPad=cushion(o,0,.57,-.02,.80,.13,.76,c);seatPad.name='Chair seat';
    // Graceful curved wrap-around oak backrest + vertical spindles
    const backArc=[];
    for(let i=0;i<=12;i++){
      const t=i/12*Math.PI;
      backArc.push(new T.Vector3(Math.cos(t)*.42,.98+.04*Math.sin(t),.08+Math.sin(t)*.34));
    }
    const arcMesh=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(backArc),20,.032,8,false),mat('#a87950'));
    arcMesh.castShadow=true;o.add(arcMesh);
    for(let i=-2;i<=2;i++){
      const ang=i*.42;
      cyl(o,Math.sin(ang)*.39,.76,.08+Math.cos(ang)*.32,.016,.016,.46,'#9b6f49',10);
    }
    return o;
  }
  function cushion(p,x,y,z,w,h,d,color,tilt=0){
    const geo=geometry('upholstery',()=>{
      const g=new T.SphereGeometry(1,48,32),v=g.attributes.position;
      const soft=n=>Math.sign(n)*Math.pow(Math.abs(n),.53);
      for(let i=0;i<v.count;i++)v.setXYZ(i,soft(v.getX(i)),soft(v.getY(i)),soft(v.getZ(i)));
      g.computeVertexNormals();return g;
    });
    const m=mesh(p,geo,color,x,y,z);m.scale.set(w/2,h/2,d/2);m.rotation.z=tilt;return m;
  }
  function sofa(p,x,z){
    const o=group(p,x,0,z);o.rotation.y=Math.PI/2;
    legs(o,3.28,1.38,.3);round(o,0,.43,0,3.49,.55,1.48,.18,'#e4e8ed');
    for(const i of [-1,0,1]){
      const pad=cushion(o,i*.99,.75,.12,1.08,.43,1.29,'#f0f2f5');
      if(i===0)pad.name='Seat 2';
      cushion(o,i*.99,1.13,-.49,1.12,.95,.50,'#edf0f4',i*.025).rotation.x=-.13;
    }
    for(const s of [-1,1])cushion(o,s*1.67,.85,-.01,.49,.75,1.5,'#eaedf2');
    const loft=window.HouseLivingLuxury;
    cushion(o,-1.03,1.10,-.16,.59,.62,.33,loft.saddleLeather('#a2643e'),.20);
    const pillow=loft.buildWhalePillow();
    pillow.position.set(.94,1.08,.07);pillow.scale.setScalar(.66);o.add(pillow);
    round(o,1.48,.96,.36,.33,.034,.76,.013,loft.linen('#354f66')).rotation.y=-.10;
    return o;
  }
  function screen(p,x,y,z,w,h,tv=false){const o=group(p,x,y,z);box(o,0,.09,0,w*.42,.07,.35,'#413e38');box(o,0,.22,0,.12,.3,.10,'#423f39');
    round(o,0,h/2+.29,0,w,h,.13,.05,'#39403c');const m=new T.Mesh(new T.PlaneGeometry(w-.11,h-.10),new T.MeshBasicMaterial({map:print(tv?'land':'game'),color:tv?'#f0e9da':'#809791'}));
    m.position.set(0,h/2+.29,.074);o.add(m);return o}
  function cabinet(p,x,z,w=3.4){const o=group(p,x,0,z);legs(o,w,.85,.28);round(o,0,.56,0,w,.66,.84,.04,'#ac7c54');
    const drawers=[];for(let i=0;i<3;i++){const xx=(i-1)*w/3;const d=group(o,xx,.56,.42);box(d,0,0,0,w/3-.075,.48,.10,'#c69769');box(d,0,.10,.065,.30,.036,.052,'#846243');drawers.push(d)}o.userData.drawers=drawers;return o}
  function shelves(p,x,z,w=2.3,variant='books'){const o=group(p,x,0,z);box(o,0,1.3,-.35,w,2.6,.11,'#b18460');
    for(const s of [-1,1])box(o,s*(w/2-.05),1.31,0,.10,2.62,.78,'#a57d59');
    for(let k=0;k<4;k++)box(o,0,.12+k*.81,0,w,.10,.80,'#c59c71');
    for(let j=0;j<3;j++){for(let i=0;i<(variant==='books'?7:4);i++){const n=variant==='books'?7:4,xx=(i-(n-1)/2)*(w-.26)/n,y=.18+j*.81;
      if(variant==='books'){const h=.44+((j*3+i*7)%5)*.047;box(o,xx,y+h/2,.08,(w-.43)/n,h,.41,palette[(j+i*3)%6]);box(o,xx,y+h*.75,.293,(w-.65)/n,.022,.012,'#dfcba5')}
      else bottle(o,xx,y,.08,(i+j)%4,.8)}}return o}
  function bottle(p,x,y,z,i=0,s=1){const o=group(p,x,y,z);o.scale.setScalar(s);const color=['#667c65','#a1684e','#608b85','#b59861'][i%4];cyl(o,0,.24,0,.135,.145,.43,color);sphere(o,0,.45,0,.134,.09,.134,color);cyl(o,0,.53,0,.06,.074,.18,color);cyl(o,0,.63,0,.068,.068,.064,'#a88b62');cyl(o,0,.25,0,.146,.147,.17,'#e3d3a8');return o}
  function rug(p,x,z,w,d){
    // High-res woven diamond linen rug texture (matching concept art) + fringe tassels
    if(!textures.has('woven-rug')){
      const c=document.createElement('canvas');c.width=512;c.height=384;
      const g=c.getContext('2d');
      g.fillStyle='#dfcea9';g.fillRect(0,0,512,384);
      // Fine woven linen cross-grain
      g.fillStyle='rgba(155,126,88,0.06)';
      for(let y=0;y<384;y+=4)g.fillRect(0,y,512,1);
      for(let x=0;x<512;x+=6)g.fillRect(x,0,1,384);
      // Warm caramel outer border + sage inner accent line
      g.strokeStyle='#b4865a';g.lineWidth=22;g.strokeRect(11,11,490,362);
      g.strokeStyle='#6d836b';g.lineWidth=7;g.strokeRect(32,32,448,320);
      g.strokeStyle='#c2996d';g.lineWidth=3;g.strokeRect(44,44,424,296);
      // Subtle geometric diamond motifs across the field
      g.fillStyle='rgba(162,124,82,0.42)';
      for(let gy=78;gy<=306;gy+=38)for(let gx=78;gx<=434;gx+=44){
        g.save();g.translate(gx,gy);g.rotate(Math.PI/4);g.fillRect(-4,-4,8,8);g.restore();
      }
      const yarn=texture(c);yarn.userData.shared=true;textures.set('woven-rug',yarn);
    }
    const rugMat=new T.MeshStandardMaterial({map:textures.get('woven-rug'),roughness:.94});
    const base=box(p,x,.028,z,w,.042,d,rugMat);
    base.castShadow=false;
    (p.userData.rugs??=[]).push({x,z,w,d});
    // Cute woven fringe tassels along both long ends
    for(const s of [-1,1]){
      const count=Math.min(28,Math.floor(w*5));
      for(let i=0;i<count;i++){
        const fx=x-w/2+.12+i*(w-.24)/Math.max(1,count-1);
        box(p,fx,.015,z+s*(d/2+.08),.022,.008,.16,'#dfd1b4').castShadow=false;
      }
    }
  }
  function areaRug(root,x,z,w,d,color,trim){
    const HM=window.HouseMaterials;
    const rim=box(root,x,.041,z,w,.018,d,HM.boucle(trim));
    const pile=box(root,x,.048,z,w-.12,.031,d-.12,HM.boucle(color));
    rim.castShadow=pile.castShadow=false;
    (root.userData.rugs??=[]).push({x,z,w,d});
  }
  function windowUnit(p,x,z,w=3.25){const o=group(p,x,2.18,z);box(o,0,0,0,w,1.9,.14,'#b08a63');const sky=new T.MeshBasicMaterial({color:'#d7e6e1',map:print('land')});
    box(o,0,0,.08,w-.18,1.69,.03,sky);
    box(o,0,.13,.12,w-.14,.04,.06,'#e7d5b8');
    const rod=cyl(o,0,1.07,.24,.035,.035,w+.57,'#9b7952');rod.rotation.z=Math.PI/2;
    for(const s of [-1,1]){
      box(o,s*w/6,0,.13,.055,1.76,.10,'#e0c7a1');
      const folds=new T.PlaneGeometry(.63,2.34,24,16),v=folds.attributes.position;
      for(let i=0;i<v.count;i++){
        const u=v.getX(i),y=v.getY(i),gather=Math.exp(-((y+.34)**2)/.14);
        v.setXYZ(i,u*(1-.36*gather)+s*.07*gather,y,.075*Math.cos(u*42));
      }
      folds.computeVertexNormals();
      const cloth=mesh(o,folds,'#819eaf',s*(w/2-.10),-.10,.27);cloth.material.side=T.DoubleSide;
    }
    box(o,0,-.92,.19,w+.22,.13,.43,'#b7936e');o.userData.sky=sky;return o}
  function floorWood(color){
    const key='oak-'+color;
    if(materials.has(key))return materials.get(key);
    if(!textures.has('oak-grain')){
      const c=document.createElement('canvas');c.width=512;c.height=96;
      const g=c.getContext('2d');g.fillStyle='#faf6ee';g.fillRect(0,0,c.width,c.height);
      for(let i=0;i<115;i++){
        g.beginPath();g.strokeStyle=i%6?'rgba(98,72,51,.095)':'rgba(125,87,54,.19)';
        for(let x=0;x<=512;x+=4){
          const y=(i*.89)+1.7*Math.sin(x*.019+i*.31)+.75*Math.cos(x*.051+i);
          if(x===0)g.moveTo(x,y);else g.lineTo(x,y);
        }
        g.stroke();
      }
      textures.set('oak-grain',texture(c));
    }
    const material=new T.MeshStandardMaterial({color,map:textures.get('oak-grain'),roughness:.74});
    material.userData.shared=true;
    materials.set(key,material);return material;
  }
  const finishes={
    living:  {floor:'#ddd6cb', wall:'#f4efe6', trim:'#5d6470'},
    gallery: {floor:'#ddd6cb', wall:'#f4efe6', trim:'#5d6470'},
    mahjong: {floor:'#8d5b3c', wall:'#e4d6bc', trim:'#754f37', ceiling:'#ece0c7', pattern:'herringbone'},
    balcony: {floor:'#62514a', wall:'#f4f6f9', trim:'#54443d'},
    kitchen: {floor:'#dfe2e6', wall:'#f3f2ee', trim:'#414750', pattern:'terrazzo'},
    study:   {floor:'#d8dce0', wall:'#eee8da', trim:'#22362d', dado:'#2c4237', pattern:'quartz'},
    studio:  {floor:'#cfd6de', wall:'#f6f7f8', trim:'#5b6981', pattern:'epoxy'},
    games:   {floor:'#1c212b', wall:'#232938', trim:'#373e50', ceiling:'#303744', pattern:'epoxy'},
    resume:  {floor:'#e6e2da', wall:'#f5f3ef', trim:'#c3bdb2', pattern:'travertine'},
    bedroom: {floor:'#ebe3d7', wall:'#f5efe6', trim:'#d8cbb9', pattern:'boucle'},
    bath:    {floor:'#d4d2cb', wall:'#dfdad0', trim:'#a6a59a', pattern:'gripStone'},
    hallBath:{floor:'#cfd5dc', wall:'#e3e7ec', trim:'#9ba6b3'},
    memory:  {floor:'#383b48', wall:'#4a4e63', trim:'#292b37'},
    aquarium:{floor:'#1a2b3c', wall:'#133654', trim:'#162638', pattern:'obsidian'}
  };

  function floorPattern(pattern){
    const canvas=document.createElement('canvas'),n=512;
    canvas.width=canvas.height=n;
    const ctx=canvas.getContext('2d');
    let seed=4513;
    function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
    ctx.fillStyle='#fff';ctx.fillRect(0,0,n,n);
    const tiled={terrazzo:3,travertine:2,gripStone:4,quartz:3}[pattern];
    if(pattern==='herringbone'){
      const cell=n/8;
      ctx.fillStyle='#4a2d22';ctx.fillRect(0,0,n,n);
      for(let y=-4;y<8;y++)for(let x=-4;x<8;x++){
        const rem=(x-y+16)%8;
        if(rem!==0&&rem!==7)continue;
        const horizontal=rem===0;
        const colors=['#8d5b3c','#a6714d','#946444','#986343','#825439','#a17050'];
        ctx.save();ctx.translate(x*cell,y*cell);
        if(!horizontal){ctx.translate(cell,0);ctx.rotate(Math.PI/2);}
        ctx.fillStyle=colors[(((x+8)%8)*13+((y+8)%8)*29)%colors.length];
        ctx.fillRect(1,1,4*cell-2,cell-2);
        ctx.strokeStyle='#412a201a';ctx.lineWidth=1;
        for(let i=7;i<cell-3;i+=4){
          ctx.beginPath();ctx.moveTo(4,i);ctx.bezierCurveTo(92,i+Math.sin(i)*3,167,i-2,4*cell-4,i+Math.cos(i)*4);ctx.stroke();
        }
        ctx.restore();
      }
    }else if(pattern==='obsidian'){
      ctx.fillStyle='#8e9aa9';ctx.fillRect(0,0,n,n);
      for(let i=0;i<8;i++){
        const line=i*64;
        for(const [width,tint] of [[11,'rgba(165,230,246,.09)'],[3,'rgba(161,227,246,.18)']]){
          ctx.lineWidth=width;ctx.strokeStyle=tint;ctx.beginPath();
          for(let x=0;x<=n;x+=4){
            const y=line+13*Math.sin(x*Math.PI/128+i*.95)+7*Math.sin(x*Math.PI/64+i*.42);
            if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
          }
          ctx.stroke();
        }
      }

    }else{
      if(tiled){
        const width=n/tiled;
        ctx.fillStyle=pattern==='travertine'?'#d4d1ca':'#c6c7c9';ctx.fillRect(0,0,n,n);
        for(let x=0;x<tiled;x++)for(let y=0;y<tiled;y++){
          const tint=242+Math.floor(random()*13);
          ctx.fillStyle='rgb('+tint+','+tint+','+tint+')';
          ctx.fillRect(x*width+1,y*width+1,width-2,width-2);
        }
      }
      const grains=pattern==='boucle'?11000:pattern==='terrazzo'?4500:2800;
      for(let i=0;i<grains;i++){
        const x=random()*n,y=random()*n, chip=random();
        if(pattern==='terrazzo'&&chip>.59){
          const size=1+random()*4;
          ctx.fillStyle=['#78869c70','#a4907d70','#eef4feb0','#41495149'][i%4];
          ctx.beginPath();ctx.moveTo(x-size,y);ctx.lineTo(x,y-size*.7);
          ctx.lineTo(x+size*.75,y+.5);ctx.lineTo(x+1,y+size);ctx.closePath();ctx.fill();
        }else{
          ctx.fillStyle=pattern==='boucle'?(i%3?'#766b5d28':'#eddec8a0'):(i%3?'#41414a20':'#ffffff72');
          ctx.fillRect(x,y,pattern==='travertine'?2+random()*6:1+random()*2,1+chip);
        }
      }
    }
    const map=texture(canvas);
    map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
    return map;
  }

  function roomFloor(id,HM){
    const {floor,pattern}=finishes[id];
    const key='room-floor-'+id;
    if(materials.has(key))return materials.get(key);
    let material;
    if(pattern==='boucle'){
      material=HM.boucle(floor).clone();
      material.map=floorPattern(pattern);material.map.repeat.set(5,4);
    }else if(!pattern){
      material=HM.microcement().clone();
      material.color.set(floor);
    }else{
      const map=floorPattern(pattern);
      if(pattern==='herringbone'){
        map.repeat.set(6.25,5);map.center.set(.5,.5);map.rotation=Math.PI/4;
      }else if(pattern==='epoxy')map.repeat.set(6,5);
      else map.repeat.set(pattern==='obsidian'?1:3,pattern==='obsidian'?1:2.5);
      const roughness={herringbone:.69,quartz:.68,epoxy:id==='games'?.82:.38,terrazzo:.57,
        travertine:.73,gripStone:.86,obsidian:.31}[pattern]??.62;
      material=new T.MeshStandardMaterial({color:pattern==='herringbone'?'#ffffff':floor,map,roughness,
        bumpMap:['quartz','travertine','gripStone'].includes(pattern)?map:null,bumpScale:.015});
    }
    material.userData={...material.userData,shared:true};
    materials.set(key,material);return material;
  }

  function marbleMat(tint='#f8f9fb'){
    if(window.HouseMaterials)return window.HouseMaterials.carrara(tint);
    const key='marble-'+tint;
    if(materials.has(key))return materials.get(key);
    const m=new T.MeshStandardMaterial({color:tint,roughness:.36,metalness:.04});
    materials.set(key,m);return m;
  }
  function boucleRug(p,x,z,w,d){
    const rug=box(p,x,.026,z,w,.040,d,window.HouseLivingLuxury.coastalRug());
    rug.name='coastal-woven-rug';
    rug.castShadow=false;
    rug.userData.overviewFloor=true;
    (p.userData.rugs??=[]).push({x,z,w,d});
  }
  function windowLight(root){
    const c=document.createElement('canvas');c.width=384;c.height=256;
    const g=c.getContext('2d');g.fillStyle='#ffedbb';g.shadowColor='#ffe9b8';g.shadowBlur=9;
    for(let col=0;col<3;col++)for(let row=0;row<2;row++)g.fillRect(19+col*119,21+row*110,108,96);
    const m=new T.MeshBasicMaterial({map:texture(c),transparent:true,depthWrite:false,opacity:.18});
    const patch=new T.Mesh(new T.PlaneGeometry(3.05,1.54),m);
    patch.position.set(-2.74,.077,-2.31);patch.rotation.set(-Math.PI/2,0,-.29);root.add(patch);
    return patch;
  }
  const balconyEntry={x:1.89,z:3.96};
  const livingBalconyEntry={x:9.99,z:.30};
  const kitchenEntry={x:2.80,z:3.96};
  const livingKitchenEntry={x:-3.90,z:-2.00};
  const kitchenOffset={x:livingKitchenEntry.x-kitchenEntry.x,z:livingKitchenEntry.z-kitchenEntry.z};
  const galleryWest=-10, galleryNorth=-5.70;
  const kitchenEastWallThickness=.22;
  function rooms(id,portrait,{balconyPreview=false,kitchenPreview=false,overview=false}={}){
    const root=new T.Group(),targets=[],blocks=[],skies=[],lamps=[], portals=[], roomLedStrips=[], roomShades=[];
    let balconyCtrl=null, kitchenCtrl=null, mahjongCtrl=null, gamesCtrl=null, bedroomCtrl=null, bathCtrl=null, blogCtrl=null;
    const isBal=id==='balcony', isKitchen=id==='kitchen';
    const duplex=id==='living'||id==='gallery';
    const gaming=id==='games';
    const bedroom=id==='bedroom',bath=id==='bath';
    const HM=window.HouseMaterials,finish=finishes[id];
    const blogRoom=['study','studio','resume','memory','aquarium'].includes(id);
    const wood=id==='mahjong'?'#a6714d':isBal?'#8d6b52':'#a5a3a0';
    const plaster=HM.plasterWall(finish.wall);
    const floorHeight=.032;
    if(!duplex){
      if(kitchenPreview){
        const depth=kitchenEntry.z+4;
        box(root,0,-.205,(kitchenEntry.z-4)/2,10,.468,depth,finish.trim).name='kitchen-preview-subfloor';
      }else box(root,0,-.205,0,10.25,.468,8.16,isBal?'#413631':finish.trim);
      if(isBal){
        box(root,0,-.01,0,10.03,.078,8.02,'#3c322e');
        const boards=['#5f5049','#66564d','#584b46','#6d5b50'];
        for(let i=0;i<28;i++){
          const plank=box(root,-4.82+i*.357,.015,0,.346,.034,8.02,floorWood(boards[(i*3+Math.floor(i/4))%4]));
          plank.castShadow=false;
        }
      }else{
        const front=kitchenPreview?kitchenEntry.z:4;
        const floor=mesh(root,new T.PlaneGeometry(10,4+front),roomFloor(id,HM),0,floorHeight,(front-4)/2);
        floor.name='room-floor';floor.rotation.x=-Math.PI/2;floor.castShadow=false;
        floor.userData.overviewFloor=true;
      }
    }
    const wallH=3.58;
    function enclosure(){
      const trimMat=HM.satinLacquer(finish.trim,.61), crownColor=finish.wall;
      const ceilColor=finish.ceiling||finish.wall;
      for(const [x,z,angle,length] of [[0,-4,0,10],[5,0,-Math.PI/2,8],[0,4,Math.PI,10],[-5,0,Math.PI/2,8]]){
        // The living-room door wall closes the south side of the preview.
        if(kitchenPreview&&z===4)continue;
        const depth=isKitchen&&x===5?kitchenEastWallThickness:.15;
        const wall=group(root,isKitchen&&x===5?x-depth/2:x,0,z);wall.rotation.y=angle;
        if(overview)wall.userData.overviewWall=wallH;
        const holes=portals.filter(p=>p.obj.rotation.y===angle).map(p=>({
          center:(p.obj.position.x-x)*Math.cos(angle)-(p.obj.position.z-z)*Math.sin(angle),
          width:p.width||1.4
        })).sort((a,b)=>a.center-b.center);
        let start=-length/2;
        function panel(end){
          if(end<=start)return;
          const width=end-start,mid=(start+end)/2;
          box(wall,mid,wallH/2,0,width,wallH,depth,plaster);
          if(finish.dado){
            const dado=HM.satinLacquer(finish.dado,.66);
            box(wall,mid,.68,.086,width,1.36,.038,dado);
            box(wall,mid,1.36,.112,width,.046,.05,trimMat);
            const divisions=Math.max(1,Math.round(width/.75));
            for(let i=1;i<divisions;i++)box(wall,start+i*width/divisions,.73,.113,.021,1.09,.018,trimMat);
          }
          if(bath)bathCtrl.tilePanel(wall,mid,width);
          else box(wall,mid,.076,depth/2+.015,width,.134,.045,trimMat);
          box(wall,mid,wallH-.07,depth/2+.005,width,.12,.09,crownColor);
        }
        for(const {center,width} of holes){
          panel(center-width/2);
          if(wallH>2.68)box(wall,center,(wallH+2.68)/2,0,width,wallH-2.68,.15,plaster);
          start=center+width/2;
        }
        panel(length/2);
      }
      if(kitchenPreview){
        const deckEdgeZ=galleryNorth-kitchenOffset.z,deckEdgeX=galleryWest-kitchenOffset.x;
        function roof(left,right,back,front){
          const ceiling=box(root,(left+right)/2,wallH+.05,(back+front)/2,right-left,.10,front-back,ceilColor);
          ceiling.name='kitchen-preview-ceiling';
          ceiling.castShadow=false;
        }
        // The gallery slab covers the rest of the kitchen and must stay clear above.
        roof(-5,5,-4,deckEdgeZ);
        roof(-5,deckEdgeX,deckEdgeZ,kitchenEntry.z);
      }else if(!isBal&&!overview){
        const ceiling=box(root,0,wallH+.05,0,10.1,.1,8.1,ceilColor);ceiling.castShadow=false;
      }
    }
    const cs=(x,z,w,d,opts={})=>{
      if(!HM)return;
      const y=opts.y!==undefined?opts.y:(opts.onRug?.052:(duplex?.020:.036));
      const color=opts.color||(duplex?'#1b2230':'#2d2219');
      HM.contactShadow(root,x,z,w,d,{shape:opts.shape||'rect',y,opacity:opts.opacity??.28,color,pad:opts.pad??1.24,rotationY:opts.rotationY||0});
    };
    function object(key,obj,x,z,w,d,approach,origin,footprint){if(balconyPreview||kitchenPreview)return obj;obj.userData.key=key;decor(x,z,w,d,footprint);targets.push({key,obj,approach,origin:origin||[x,1.2,z]});return obj}
    function decor(x,z,w,d,footprint){if(!kitchenPreview)blocks.push(footprint?[x-w/2,z-d/2,x+w/2,z+d/2,footprint]:[x-w/2,z-d/2,x+w/2,z+d/2])}
    const doorContext={HM,box,round,group,mesh,cyl,floorWood,texture};
    function slidingDoor(to,x,z,a,approach,inside=false){
      const themeRoom=duplex?to:id;
      const g=group(root,x,0,z);g.rotation.y=a;
      const movingSide=window.HouseDoors.sliding(doorContext,g,to,themeRoom,inside);
      g.userData.key='door-'+to;
      const dx=movingSide*.78*Math.cos(a),dz=-movingSide*.78*Math.sin(a);
      const t={key:g.userData.key,to,obj:g,width:3.3,approach:[approach[0]+dx,approach[1]+dz],origin:[x+dx,1.25,z+dz]};
      portals.push(t);targets.push(t);return t;
    }
    function door(to,x,z,angle,approach){
      const themeRoom=duplex?to:id;
      const o=group(root,x,0,z);o.rotation.y=angle;
      // The bedroom’s secondary doorway belongs to the ensuite on both sides.
      window.HouseDoors.hingeDoor(doorContext,o,to,themeRoom==='bedroom'&&to==='bath'?'bath':themeRoom);
      o.userData.key='door-'+to;
      const item={key:o.userData.key,obj:o,approach,origin:[x,1.65,z],to};targets.push(item);portals.push(item);return item;
    }
    const w=(x,z,size)=>{const win=windowUnit(root,x,z,size);skies.push(win.userData.sky);return win};
    function greenery(type,x,z,scale=1,y=0,options={}){
      const plant=botanical(type,{parent:root,x,y,z,scale,overview,...options});
      const size=plant.userData.footprint;
      if(y<.1){decor(x,z,size,size);cs(x,z,size*1.12,size*1.12,{shape:'round',opacity:.25});}
      return plant;
    }
    const flora=(type,options)=>botanical(type,{overview,...options});
    const framed=(key,x,y,z,id,ang,stop)=>{const o=artFrame(root,x,y,z,1.48,1.03,id,ang);if(duplex){if(o.children[0])o.children[0].material=HM?HM.slateMetal('#343b48'):mat('#323844');if(o.children[1])o.children[1].material=mat('#f6f7fa');}o.userData.key=key;targets.push({key,obj:o,approach:stop,origin:[x,y+.62,z]})};
    const shades=[], ledStrips=[];
    const lampAt=(x,z,y)=>{const o=lamp(root,x,z,y);if(duplex){if(o.children[0])o.children[0].material=HM?HM.slateMetal('#343b48'):mat('#323844');if(o.children[1])o.children[1].material=HM?HM.slateMetal('#3c4350'):mat('#3c4350');if(o.children[2]){const sm=new T.MeshStandardMaterial({color:'#f7f6f2',emissive:'#ffeed0',emissiveIntensity:.28,roughness:.88});sm.userData={baseEmissive:.28,role:'sconce'};o.children[2].material=sm;shades.push(sm);}}if(y<.05)cs(x,z,.62,.62,{shape:'round',opacity:.24});const l=new T.PointLight('#ffebd0',.10,5.2,1.8);l.position.set(x,y+1.04,z);l.userData={role:'sconce',dayIntensity:.08,nightIntensity:1.15};root.add(l);lamps.push(l)};
    function target(key,obj,approach,origin){
      obj.userData.key=key;
      targets.push({key,obj,approach,origin});
    }
    function canvasMap(w,h,draw,localized=false){
      const paper=document.createElement('canvas');paper.width=w;paper.height=h;
      const map=texture(paper);
      if(localized)return HouseI18n.bindTexture(map,english=>draw(paper.getContext('2d'),w,h,english));
      draw(paper.getContext('2d'),w,h);
      return map;
    }
    function glow(color,baseEmissive,role){
      const m=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:baseEmissive,roughness:.68});
      m.userData={baseEmissive,role};
      roomShades.push(m);return m;
    }
    function light(parent,x,y,z,color,dayIntensity,nightIntensity,range,role){
      const lamp=new T.PointLight(color,dayIntensity,range,2);
      lamp.position.set(x,y,z);lamp.userData={dayIntensity,nightIntensity,role};parent.add(lamp);lamps.push(lamp);
      return lamp;
    }
    function roomControls({x,w,frameColor,main,accent,displayWindow=true}){
      const view=displayWindow?window.HouseWeather.createLivingWindow(root,{x,y:2.13,z:-3.77,w,h:1.78,frameColor,sunDust:true}):null;
      const windowLight=view?light(root,x,2.10,-3.46,'#ffe4bf',1.18,1.18,7.3,'blogWindow'):null;
      const brass=HM.champagneGold('#c1a078');
      const wallSwitch=window.HouseLivingLuxury.buildWallSwitch(root,{x:3.12,y:1.30,z:3.88,angle:Math.PI,
        champagneMat:brass,slateMat:HM.slateMetal('#514a44'),lacquerMat:HM.satinLacquer('#e8ddcb',.44)});
      targets.push({key:'lightSwitch',obj:wallSwitch.obj,approach:wallSwitch.approach,origin:wallSwitch.origin,isSwitch:true});
      const shade=glow(main,1.18,'blogMain');
      cyl(root,.10,3.504,.60,.28,.31,.085,brass,32);
      cushion(root,.10,3.422,.60,.68,.14,.68,shade).castShadow=false;
      light(root,.1,3.29,.60,main,displayWindow?6:2.1,displayWindow?9:3.5,8.8,'blogMain');
      light(root,-.85,2.02,-2.13,accent,.58,2.8,5.0,'blogAccent');
      return {targets,update:view?.update||(()=>{}),setLight(mode){wallSwitch.setMode(mode);},setWeather(next){
        if(!view)return; view.setWeather(next);
        const palette=window.HouseWeather.getInteriorPalette(next,false);
        windowLight.color.set(palette.windowFillColor);
        const level=palette.windowFillIntensity*2.4;
        windowLight.userData.dayIntensity=windowLight.userData.nightIntensity=level;
      }};
    }
    function upholsteredSeat({key,x,z,pad,frame,back,facing,parent=root,level=0,benchWidth=0,approach=[x+(x<0?1.06:-1.06),z+.14]}){
      const o=group(parent,x,0,z);o.rotation.y=facing;
      for(const cx of (benchWidth?[-benchWidth*.39,0,benchWidth*.39]:[-.315,.315]))for(const cz of [-.25,.27]){
        const leg=round(o,cx,.25,cz,.060,.49,.063,.014,frame);
        leg.rotation.z=-cx*.22;
      }
      round(o,0,.482,0,benchWidth||.79,.089,.73,.031,frame);
      const cushionMesh=cushion(o,0,.564,0,benchWidth||.77,.132,.74,pad);
      const rest=cushion(o,0,benchWidth?.75:.866,-.325,benchWidth||.744,benchWidth?.31:.55,.157,back);
      rest.rotation.x=-.23;
      round(o,0,.70,-.364,benchWidth||.69,.056,.054,.017,frame);
      o.userData.sofaSeat={kind:'table',edgeSeat:true,facing,cushion:cushionMesh,origin:[x,level+.629,z],level,
        depthByForm:{'child-happy':.268,'teen-melancholy':.263,chibi:.245},
        supportByForm:{'child-happy':.309,'teen-melancholy':.347,chibi:.32}};
      target(key,o,approach,[x,level+.72,z]);
      if(!benchWidth)cs(x,z,.88,.87,{opacity:.30,y:level+.037});
      return o;
    }
    if(duplex){
      const upper=id==='gallery',deck=3.55,activeLevel=upper?deck:0;
      const stairX=3.08, stairZ=-3.94, corridorEdge=1.90, northWall=-5.70;
      const topStop=[2.41,-4.67], bottomStop=[1.23,stairZ];
      const hideInOverview=(obj,show)=>{if(overview)obj.visible=show;return obj};
      const loft=window.HouseLivingLuxury;
      const stoneFloor=loft.travertine(finish.floor),carrara=marbleMat('#fafbfc');
      const trim=HM.satinLacquer(finish.trim,.72),slabEdge='#cfc7ba';
      const slateFrame=HM?HM.slateMetal('#343b48'):'#323844';
      const champagne=HM?HM.champagneGold('#d4be8a'):'#c9b078';
      const wallMat=plaster;
      const lacquerWhite=HM?HM.satinLacquer('#f4f6fa',.40):'#f4f6fa';
      const lacquerCabinet=HM?HM.satinLacquer('#eceff4',.44):'#eceff4';
      const stairStone=loft.travertine('#3d4552',false);
      const boucleMist=HM?HM.boucle('#d2dae3'):'#d2dae3';
      function slab(x,z,width,depth,y,surface=stoneFloor){
        hideInOverview(box(root,x,y-.10,z,width,.20,depth,slabEdge),upper===Boolean(y));
        const geo=new T.BoxGeometry(width,.016,depth);
        if(surface===stoneFloor){
          const {position,normal,uv}=geo.attributes;
          for(let i=0;i<position.count;i++){
            if(normal.getY(i)>0)uv.setXY(i,(x+position.getX(i))/2.8,-(z+position.getZ(i))/3.4);
          }
        }
        const floor=mesh(root,geo,surface,x,y+.008,z);
        floor.castShadow=false;floor.userData.overviewFloor=true;hideInOverview(floor,upper===Boolean(y));
        return floor;
      }
      slab(0,3,20,10,0);slab(0,-7,3.4,10,0);
      slab(3.1,-3.9,2.8,3.8,0);slab(-4.85,3,10.3,10,deck);
      slab(-4.05,-3.85,11.9,3.7,deck);
      const landingDepth=stairZ-northWall;
      slab((corridorEdge+stairX)/2,(stairZ+northWall)/2,stairX-corridorEdge,landingDepth,deck,stairStone).name='stair-landing';
      hideInOverview(box(root,stairX-.025,deck-.11,(stairZ+northWall)/2,.05,.18,landingDepth,stairStone),upper);
      const inlay=box(root,-4.10,.017,2.12,.018,.002,7.48,champagne);
      inlay.castShadow=false;inlay.raycast=()=>{};hideInOverview(inlay,!upper);
      function wall(x,z,len,angle,h,holes=[],base=0){
        const g=group(root,x,base,z);g.rotation.y=angle;
        if(overview){g.userData.overviewWall=base?h:Math.min(h,3.55);g.visible=upper===Boolean(base);if(!base)h=Math.min(h,3.55);}
        let start=-len/2;
        function section(end){
          if(end<=start)return;
          const w=end-start,c=(start+end)/2;
          box(g,c,h/2,0,w,h,.16,wallMat);
          box(g,c,.08,.09,w,.16,.035,trim);
          box(g,c,h-.09,.08,w,.10,.06,'#e0d6c7');
        }
        for(const [center,width] of holes){section(center-width/2);box(g,center,(h+2.70)/2,0,width,h-2.70,.16,wallMat);start=center+width/2}
        section(len/2);
      }
      wall(0,8,20,Math.PI,7.1,[[0,1.6]]);const entrance=group(root,0,0,7.98);entrance.rotation.y=Math.PI;
      // Sleek architectural slate-gray entrance door with champagne reveal & pull (never pitch black!)
      box(entrance,0,1.34,0,1.57,2.68,.16,HM?HM.satinLacquer('#566172',.38):'#566172');
      box(entrance,-.30,1.34,.09,.022,2.40,.016,champagne);
      for(const side of [-1,1])box(entrance,side*.79,1.36,.08,.065,2.73,.16,lacquerCabinet);
      box(entrance,0,2.69,.08,1.66,.08,.16,lacquerCabinet);box(entrance,.53,1.06,.16,.035,.38,.05,champagne);wall(-10,3,10,Math.PI/2,7.1);
      wall(10,3,10,-Math.PI/2,7.1,[[-2.7,3.3]]);
      wall(-5.85,-2,8.3,0,deck,[[-2.15,1.46],[livingKitchenEntry.x+5.85,3.3]]);
      wall(7.25,-2,5.5,0,7.1);
      wall(-1.7,-7,10,Math.PI/2,deck,[[-2.9,1.46],[1.2,1.46]]);
      wall(1.7,-8.9,6.2,-Math.PI/2,deck,[[-1.75,1.46],[1.50,1.46]]);
      wall(0,-12,3.4,0,deck);wall(4.5,-3.9,3.8,-Math.PI/2,deck);wall(3.1,-5.8,2.8,0,deck);
      wall(-3.35,galleryNorth,13.3,0,3.55,[[-4.7,1.46],[-1.8,1.46],[1.3,1.46],[4.35,1.46]],deck);
      wall(galleryWest,-3.85,3.7,Math.PI/2,deck,[],deck);
      wall(4.5,-3.9,3.8,-Math.PI/2,deck,[],deck);
      wall(3.92,-5.70,1.24,0,deck,[],deck);
      if(!overview)box(root,0,deck+.02,-8.85,3.55,.14,6.3,slabEdge);
      else if(upper)slab(4.58,-5.93,11.75,.46,deck);
      else slab(0,-12.51,3.45,1.05,0);
      if(!overview){
        box(root,0,7.18,3,20.15,.16,10.16,'#eee7dc').castShadow=false;
        box(root,-2.75,7.18,-3.86,14.60,.16,3.82,'#eee7dc').castShadow=false;
      }
      for(const [x,y,z,w,d] of [[0,deck,-5.72,3.45,.20],[.30,deck,3,.14,10]]){
        hideInOverview(box(root,x,y-.09,z,w,.18,d,slabEdge),upper);
      }
      door('mahjong',-8,-2,0,[-8,-.9]);
      slidingDoor('kitchen',livingKitchenEntry.x,livingKitchenEntry.z,0,[livingKitchenEntry.x,-.9]).preciseArrival=true;
      slidingDoor('balcony',livingBalconyEntry.x,livingBalconyEntry.z,-Math.PI/2,[8.8,.40]);
      // Align the real balcony layout to the matching living-room doorway at full scale.
      const exterior=overview?null:rooms('balcony',undefined,{balconyPreview:true});
      if(exterior){
      exterior.root.rotation.y=-Math.PI/2;
      exterior.root.position.set(livingBalconyEntry.x+balconyEntry.z,0,livingBalconyEntry.z-balconyEntry.x);
      exterior.root.traverse(node=>{if(node.isMesh||node.isPoints||node.isLine||node.isSprite)node.raycast=()=>{};});
      root.add(exterior.root);
      }
      const balconyVista=exterior?.balcony;
      const kitchenExterior=!upper&&!overview?rooms('kitchen',undefined,{kitchenPreview:true}):null;
      if(kitchenExterior){
        kitchenExterior.root.name='kitchen-preview';
        kitchenExterior.root.position.set(kitchenOffset.x,0,kitchenOffset.z);
        kitchenExterior.root.traverse(node=>{node.raycast=()=>{};});
        root.add(kitchenExterior.root);
        lamps.push(...kitchenExterior.lamps);
        roomShades.push(...kitchenExterior.shades);
        roomLedStrips.push(...kitchenExterior.ledStrips);
      }
      // Separate the mahjong doorway's recess from the adjoining kitchen volume.
      if(!overview){
        for(const x of [-8.77,-7.23])box(root,x,1.35,-2.73,.08,2.70,1.42,wallMat);
        box(root,-8,1.35,-3.44,1.62,2.70,.08,wallMat);
        box(root,-8,2.73,-2.73,1.62,.08,1.42,wallMat);
      }
      const kitchenVista=kitchenExterior?.kitchen;
      // Keep the camera outside the preview even at the corridor's open doorways.
      const kitchenCameraVolume=kitchenExterior?new T.Box3(
        new T.Vector3(kitchenOffset.x-5,0,kitchenOffset.z-4),
        new T.Vector3(kitchenOffset.x+5,wallH+.10,livingKitchenEntry.z)
      ):null;
      door('hallBath',-1.7,-4.1,Math.PI/2,[-.68,-4.1]).hingeDirection=-1;
      door('resume',-1.7,-8.2,Math.PI/2,[-.68,-8.2]).hingeDirection=-1;
      door('memory',1.7,-7.4,-Math.PI/2,[.68,-7.4]);
      door('aquarium',1.7,-10.65,-Math.PI/2,[.68,-10.65]);

      // === MODERN CHARCOAL & CARRARA MARBLE DRINK / WINE VITRINE ===
      const cabinetWidth=4.2,entry=group(root,-3.25,0,6.95);entry.rotation.y=Math.PI;
      box(entry,0,.51,0,cabinetWidth,1.02,.64,slateFrame);
      box(entry,0,1.05,0,4.31,.10,.76,carrara);
      for(let i=0;i<5;i++){
        const x=(i-2)*.82;
        box(entry,x,.52,.33,.795,.90,.065,'#ebeef2');
        box(entry,x+.29,.77,.39,.030,.18,.04,champagne);
      }
      for(const s of [-1,1])box(entry,s*2.04,1.89,-.03,.10,1.69,.63,slateFrame);
      box(entry,0,1.92,-.28,4.12,1.70,.11,'#e2e6ed');
      // Subtle neutral-warm LED strips under display shelves (controlled by indoor light switch)
      const ledMat=new T.MeshBasicMaterial({color:'#fff2d8',toneMapped:false});
      ledMat.userData={onColor:'#fff2d8',ambientColor:'#ffe2ad',offColor:'#6c727e',role:'strip'};
      ledStrips.push(ledMat);
      for(let j=0;j<2;j++){
        box(entry,0,1.89+j*.81,0,4.15,.065,.63,slateFrame);
        box(entry,0,1.84+j*.81,.12,3.92,.016,.026,ledMat);
      }
      // Curated parametric Lathe glassware, opaque jewel-tone liquids, hanging crystal stems & ice bucket (zero bookPile!)
      if(window.HouseLivingLuxury){
        window.HouseLivingLuxury.populateWineVitrine(entry,{champagneMat:champagne,slateMat:slateFrame,carraraMat:carrara});
      }
      // Sliding slim-frame crystal glass doors on the wine vitrine
      const wineGlassMat=HM?HM.archGlass('#e0eef8',.11,false):new T.MeshStandardMaterial({color:'#d6e6f0',transparent:true,opacity:.12,roughness:.06,metalness:.12,depthWrite:false});
      const wineDoors=[];
      for(const s of [-1,1]){
        const pane=group(entry,s*1.01,1.92,.30);
        const gp=box(pane,0,0,0,1.98,1.62,.024,wineGlassMat);gp.renderOrder=3;
        for(const edge of [-1,1]){
          box(pane,edge*.98,0,0,.042,1.66,.048,slateFrame);
          box(pane,0,edge*.81,0,2.0,.042,.048,slateFrame);
        }
        box(pane,-s*.84,-.05,.04,.024,.24,.032,champagne);
        pane.userData.closedX=s*1.01;
        pane.userData.openX=s*1.82;
        wineDoors.push(pane);
      }
      entry.userData.wineDoors=wineDoors;
      const wineGlow=new T.PointLight('#ffefd6',.06,4.8,1.8);
      wineGlow.position.set(-3.25,2.15,6.45);
      wineGlow.userData={role:'strip',dayIntensity:.06,nightIntensity:.85};
      root.add(wineGlow);lamps.push(wineGlow);
      object('wine',entry,-3.25,6.95,4.3,.8,[-3.25,5.65],[-3.25,1.85,6.95]);
      cs(-3.25,6.95,4.35,.82,{opacity:.36});
      // Modern mist-blue & cream entry slippers
      for(let i=0;i<4;i++)cushion(root,-1.72+(i%2)*.21,.10,6.25+Math.floor(i/2)*.34,.15,.16,.31,i<2?'#e6e4de':'#7f98ab');

      // === CARRARA MARBLE DINING TABLE & MODERN MINIMALIST CHAIRS ===
      const dining=group(root,-7.15,0,3.0);
      for(const sx of [-1.20,1.20])for(const sz of [-.52,.52]){
        const dl=cyl(dining,sx,.41,sz,.040,.028,.82,slateFrame,14);
        dl.rotation.z=-sx*.06;dl.rotation.x=sz*.08;
      }
      box(dining,0,.78,0,2.44,.06,.98,slateFrame);
      round(dining,0,.85,0,3.05,.10,1.45,.038,carrara);
      object('dining',dining,-7.15,3.0,3.12,3.36,[-4.80,3.0],[-7.15,1.35,3.0]);
      cs(-7.15,3.0,2.90,1.38,{opacity:.24,pad:1.18});
      const diningLeather=loft.saddleLeather('#9c613d');
      const diningSeat=HM.boucle('#b87c54');
      const diningFrame=HM.satinLacquer('#303033',.64);
      const shellPosition=(theta,rise)=>new T.Vector3(
        Math.cos(theta)*(.375+rise*.026),.66+rise*(.30+.034*Math.sin(theta)),
        .08+Math.sin(theta)*(.30+rise*.028)
      );
      function modernChair(px,pz,rotY){
        const ch=group(root,px,0,pz);ch.rotation.y=rotY;
        for(const sx of [-.33,.33])for(const sz of [-.31,.31]){
          const cl=group(ch,sx,.26,sz);
          cl.rotation.z=-sx*.12;cl.rotation.x=sz*.12;
          cyl(cl,0,.023,0,.024,.018,.474,diningFrame,12);
          cyl(cl,0,-.237,0,.018,.017,.046,champagne,12);
        }
        round(ch,0,.51,0,.82,.055,.80,.022,diningLeather);
        cushion(ch,0,.57,-.02,.78,.13,.74,diningSeat);
        const shell=new T.PlaneGeometry(1,1,24,8),vertices=shell.attributes.position,uv=shell.attributes.uv;
        for(let i=0;i<vertices.count;i++){
          const point=shellPosition(uv.getX(i)*Math.PI,uv.getY(i));
          vertices.setXYZ(i,point.x,point.y,point.z);
        }
        shell.computeVertexNormals();
        mesh(ch,shell,diningLeather,0,0,0);
        const arc=[];
        for(let k=0;k<=12;k++)arc.push(shellPosition(k/12*Math.PI,1));
        mesh(ch,new T.TubeGeometry(new T.CatmullRomCurve3(arc),20,.018,8,false),diningLeather,0,0,0);
        for(const sign of [-1,1]){
          const support=cyl(ch,sign*.28,.64,.29,.019,.019,.25,diningFrame,12);
          support.rotation.z=-sign*.15;
        }
        cs(px,pz,.78,.78,{shape:'round',opacity:.19,pad:1.18});
        return ch;
      }
      for(let i=-1;i<=1;i++)for(const s of [-1,1]){
        modernChair(-7.15+i,3+s*1.13,s<0?Math.PI:0);
        cyl(dining,i,.908,s*.44,.19,.16,.024,'#f7f8fa');
      }
      flora('calla',{parent:dining,y:.912});
      round(dining,0,.903,0,2.80,.014,.40,.005,loft.linen('#486073'));
      const candleFlame=glow('#ffc581',1.55,'dining');
      for(const [x,height] of [[-.70,.17],[.73,.22]]){
        cyl(dining,x,.924,0,.055,.072,.026,champagne,20);
        cyl(dining,x,.957+height*.5,0,.012,.017,height,champagne,12);
        cyl(dining,x,.955+height,0,.025,.023,.023,champagne,16);
        cyl(dining,x,1.012+height,0,.013,.015,.104,'#f0dfc3',16);
        sphere(dining,x,1.076+height,0,.012,.024,.012,candleFlame).castShadow=false;
      }
      const diningShadeMat=glow('#ffdbad',1.35,'dining');
      const amberGlass=new T.MeshPhysicalMaterial({color:'#d48c46',transparent:true,opacity:.49,roughness:.18,
        clearcoat:.7,clearcoatRoughness:.14,depthWrite:false});
      for(const offset of [-.97,.97]){
        const pendant=group(root,-7.15+offset,0,3);
        cyl(pendant,0,3.14,0,.009,.009,.64,slateFrame,10);
        cyl(pendant,0,2.78,0,.065,.085,.08,champagne,16);
        sphere(pendant,0,2.62,0,.088,.115,.088,diningShadeMat).castShadow=false;
        sphere(pendant,0,2.60,0,.235,.208,.235,amberGlass).castShadow=false;
      }
      const diningGlow=new T.PointLight('#ffc18a',.18,6.5,1.8);
      diningGlow.position.set(-7.15,2.52,3);
      diningGlow.userData={role:'dining',dayIntensity:.18,nightIntensity:1.72};
      root.add(diningGlow);lamps.push(diningGlow);

      // Plaster panel mouldings and champagne wall lights.
      function wallMolding(wx,wz,angle,panels,span,yMid=1.78,h=2.15){
        const mg=group(root,wx,0,wz);mg.rotation.y=angle;
        const step=span/panels;
        for(let i=0;i<panels;i++){
          const cx=-span/2+(i+.5)*step, pw=step-.34;
          box(mg,cx,yMid+h/2,.09,pw,.047,.037,'#e0d6c7');
          box(mg,cx,yMid-h/2,.09,pw,.047,.037,'#e0d6c7');
          box(mg,cx-pw/2,yMid,.09,.047,h,.037,'#e0d6c7');
          box(mg,cx+pw/2,yMid,.09,.047,h,.037,'#e0d6c7');
        }
      }
      wallMolding(5.6,7.92,Math.PI,3,7.8,1.85,2.25);
      wallMolding(-9.92,3.1,Math.PI/2,3,7.4,1.85,2.15);

      const sconceShadeMat=new T.MeshStandardMaterial({color:'#faf8f3',emissive:'#ffedd0',emissiveIntensity:.38,roughness:.28});
      sconceShadeMat.userData={baseEmissive:.38,role:'sconce'};shades.push(sconceShadeMat);
      function brassSconce(sx,sy,sz,angle){
        const sc=group(root,sx,sy,sz);sc.rotation.y=angle;
        cyl(sc,0,0,.04,.062,.062,.036,champagne,14);
        box(sc,0,.04,.10,.022,.022,.13,champagne);
        sphere(sc,0,.14,.14,.088,.105,.088,sconceShadeMat);
        const sl=new T.PointLight('#ffecd0',.06,4.2,1.9);
        sl.position.set(0,.14,.26);
        sl.userData={role:'sconce',dayIntensity:.06,nightIntensity:.85};
        sc.add(sl);lamps.push(sl);
      }
      brassSconce(3.35,2.35,7.86,Math.PI);
      brassSconce(8.05,2.35,7.86,Math.PI);
      brassSconce(-9.86,2.25,1.2,Math.PI/2);
      brassSconce(-9.86,2.25,6.4,Math.PI/2);

      const arch=group(root,0,0,-2.02);
      const archStone=loft.travertine('#d2c7b7',false),archShape=new T.Shape();
      archShape.moveTo(1.72,2.78);
      archShape.absellipse(0,2.78,1.72,.61,0,Math.PI);
      archShape.lineTo(-1.58,2.78);
      archShape.absellipse(0,2.78,1.58,.48,Math.PI,0,true);
      archShape.closePath();
      mesh(arch,new T.ExtrudeGeometry(archShape,{depth:.22,curveSegments:30,bevelEnabled:false}),archStone,0,0,-.11);
      const archLine=new T.EllipseCurve(0,2.78,1.595,.496,0,Math.PI).getPoints(34);
      const liner=new T.CatmullRomCurve3(archLine.map(p=>new T.Vector3(p.x,p.y,.115)));
      mesh(arch,new T.TubeGeometry(liner,40,.009,8,false),champagne,0,0,0).castShadow=false;
      // Share the jamb dimensions with navigation. Only the avatar's radius
      // rounds the corners; the arch span above head height stays walkable.
      const archContact={corner:0,clearance:.22};
      for(const s of [-1,1]){
        const width=.14,depth=.22;
        const jamb=box(arch,s*1.65,1.39,0,width,2.78,depth,archStone);
        if(!upper&&!overview)decor(arch.position.x+jamb.position.x,arch.position.z+jamb.position.z,width,depth,archContact);
        box(arch,s*1.595,1.39,.112,.016,2.78,.012,champagne).castShadow=false;
      }

      const curtainHeight=overview?3.42:6.73;
      const curtainRod=cyl(root,9.74,curtainHeight+.10,.30,.024,.024,4.60,slateFrame,14);
      curtainRod.rotation.x=Math.PI/2;
      const outerLinen=loft.linen('#455d72');
      const voile=new T.MeshPhysicalMaterial({color:'#ead9bd',roughness:.92,side:T.DoubleSide,transparent:true,
        opacity:.29,depthWrite:false,sheen:.45,sheenColor:new T.Color('#f9e6cf')});
      for(const s of [-1,1]){
        for(const sheer of [true,false]){
          const folds=new T.PlaneGeometry(sheer?.52:.79,curtainHeight,28,24),v=folds.attributes.position;
          for(let i=0;i<v.count;i++){
            const u=v.getX(i),y=v.getY(i),tie=Math.exp(-((y+curtainHeight/2-1.42)**2)/.47);
            v.setXYZ(i,u*(1-(sheer?.23:.48)*tie)-s*.08*tie,y,
              (sheer?.039:.088)*Math.cos(u*(sheer?48:39))*(1-.35*tie));
          }
          folds.computeVertexNormals();
          const panel=mesh(root,folds,sheer?voile:outerLinen,sheer?9.83:9.66,curtainHeight/2+.045,.30+s*(sheer?1.67:1.89));
          panel.rotation.y=-Math.PI/2;
          panel.raycast=()=>{};
          panel.castShadow=!sheer;
        }
        const band=round(root,9.65,1.465,.30+s*1.97,.19,.039,.43,.017,champagne);
        band.castShadow=false;band.raycast=()=>{};
      }

      // === PLUSH REAL GLB SOFA (restyled to Glacier Cloud-White Bouclé + 3D Whale Plush Pillow!) ===
      const sofaSlot=group(root,5.65,0,5.45);
      const fallbackCouch=sofa(sofaSlot,0,0);fallbackCouch.rotation.y=Math.PI;fallbackCouch.scale.set(1.10,.70,.81);fallbackCouch.position.z=-.19;
      if(window.HouseFurnitureLoader&&!overview){
        window.HouseFurnitureLoader.load('plush-sofa',{targetWidth:4.22,rotateY:0}).then(realSofa=>{
          window.HouseLivingLuxury?.restyleSofa(realSofa);
          const widthScale=4.22/4.45;
          realSofa.scale.y*=.70/widthScale;
          realSofa.scale.z*=.81/widthScale;
          // Keep the back close to the seated torso after reducing the seat depth.
          for(let i=1;i<=3;i++){
            const back=realSofa.getObjectByName('Back cushion '+i);
            if(back)back.position.z-=.15/realSofa.scale.z;
          }
          sofaSlot.remove(fallbackCouch);
          sofaSlot.add(realSofa);
          fitSofa(realSofa.getObjectByName('Seat 2'));
          realSofa.traverse(n=>{n.userData.key='sofa'});
          window.HouseEnvironment?.registerFurniture(root,realSofa,root.userData.lastEnvScale??1);
        }).catch(err=>console.warn('plush-sofa fallback active:',err));
      }
      // Both sofa assets face -Z, but their seat fronts are at different depths.
      function fitSofa(cushionMesh){
        if(!cushionMesh)return;
        cushionMesh.updateWorldMatrix(true,true);
        const front=new T.Box3().setFromObject(cushionMesh,true).min.z;
        Object.assign(sofaSlot.userData.sofaSeat,{cushion:cushionMesh,origin:[5.65,.66,front]});
      }
      sofaSlot.userData.sofaSeat={kind:'sofa',facing:Math.PI,
        depthByForm:{'child-happy':-.098,'teen-melancholy':-.080}};
      fitSofa(fallbackCouch.getObjectByName('Seat 2'));
      object('sofa',sofaSlot,5.65,5.42,4.22,1.54,[5.65,3.96],[5.65,1.25,5.25],{corner:.25,clearance:.23});
      cs(5.65,5.45,4.22,1.55,{opacity:.34,pad:1.16});
      for(const x of [2.85,8.45]){
        round(root,x,.24,4.18,.83,.24,1.46,.06,slateFrame);
        cushion(root,x,.62,4.18,.88,.46,1.52,x<5?loft.saddleLeather('#a2643e'):HM.boucle('#607d92'));
        decor(x,4.18,.88,1.52,{corner:.25,clearance:.22});
        cs(x,4.18,.88,1.52,{onRug:true,opacity:.28,pad:1.22});
      }
      boucleRug(root,5.65,3.38,6.25,4.15);

      // === OVAL CARRARA MARBLE COFFEE TABLE + DAISY BUD VASE + GUESTBOOK ===
      const coffee=group(root,5.65,0,2.62);
      coffee.scale.set(.89,1,.84);
      for(const [lx,lz] of [[-.56,-.22],[.56,-.22],[-.56,.22],[.56,.22]]){
        const leg=cyl(coffee,lx,.22,lz,.036,.024,.44,slateFrame,14);
        leg.rotation.z=-lx*.14;leg.rotation.x=lz*.18;
      }
      const ovalTop=cyl(coffee,0,.46,0,.95,.93,.080,carrara,36);
      ovalTop.scale.set(1.0,1,.52);
      decor(5.65,2.62,1.69,.83,{ellipse:true,clearance:.23});
      cs(5.65,2.62,1.69,.83,{shape:'round',onRug:true,opacity:.24,pad:1.22});
      // Modern gallery coffee-table art books (deep ocean blue, ivory & mist gray)
      const artBookCols=['#3b5673','#f2f4f7','#95a8bc'];
      for(let bi=0;bi<3;bi++){
        const bk=box(coffee,-.46,.502+bi*.068+.036,-.04,.48-bi*.028,.062,.33,artBookCols[bi]);
        bk.rotation.y=.08*bi;
      }
      flora('calla',{parent:coffee,x:-.10,y:.502,z:-.18,scale:.62});
      // Open guestbook with slate-blue cover & pastel sticky notes
      const notebook=group(coffee,.16,.512,.08);notebook.rotation.y=.12;
      box(notebook,0,0,0,.42,.022,.28,'#4d6278');
      box(notebook,-.095,.016,0,.19,.014,.25,'#faf8f2');
      box(notebook,.095,.016,0,.19,.014,.25,'#f4f5f7');
      box(notebook,-.085,.026,-.04,.085,.005,.085,'#fff3c4');
      box(notebook,.10,.026,.04,.085,.005,.085,'#d4eaf2');
      // Stone coaster + porcelain mug + TV remote
      cyl(coffee,.56,.508,.05,.10,.10,.014,'#d9dde4',18);
      cyl(coffee,.56,.588,.05,.076,.068,.15,'#f7f8fa',18);
      cyl(coffee,.56,.658,.05,.062,.062,.012,'#7c563c',18);
      const remote=box(coffee,.38,.518,-.20,.075,.022,.22,'#343a44');remote.rotation.y=-.25;
      box(coffee,.38,.532,-.24,.036,.008,.036,'#5c92b8');

      // Dark lacquer console with a recessed vapor fireplace below the three drawers.
      const tvCabinet=group(root,6.75,0,-1.42);
      const fireplace=loft.buildVaporFireplace(tvCabinet,{box,lamps,shades,overview});
      round(tvCabinet,0,.56,0,3.82,.62,.84,.035,HM.satinLacquer('#2f3744',.67));
      box(tvCabinet,0,.885,0,3.86,.05,.86,loft.travertine('#d5cabc',false));
      const drawerFace=HM.satinLacquer('#f0e6d8',.53);
      const tvDrawers=[];
      for(let i=0;i<3;i++){
        const xx=(i-1)*3.8/3;
        const d=group(tvCabinet,xx,.56,.42);
        box(d,0,0,0,3.8/3-.075,.48,.085,drawerFace);
        tvDrawers.push(d);
      }
      tvCabinet.userData.drawers=tvDrawers;
      const tvBase=object('drawers',tvCabinet,6.75,-1.42,3.8,.9,[6.75,-.2]);
      cs(6.75,-1.42,3.82,.88,{opacity:.36,pad:1.18});
      for(const [i,item] of ['childhood','landscape','tickets'].entries()){
        const d=tvBase.userData.drawers[i],x=6.75+d.position.x,key='drawer-'+i;d.userData.key=key;
        box(d,0,.10,.060,.32,.028,.042,champagne);
        box(d,0,-.18,-.29,1.07,.055,.55,'#cfd5de');
        if(i===0){
          box(d,-.10,-.11,-.28,.46,.07,.34,'#537388');
          box(d,-.10,-.11,-.10,.46,.07,.02,champagne);
          const pol1=box(d,.24,-.13,-.26,.22,.015,.26,'#fcfbf8');pol1.rotation.y=.22;
          box(d,.24,-.12,-.28,.18,.006,.17,'#7da9b8');
          const pol2=box(d,.18,-.14,-.34,.22,.015,.26,'#f6f7f9');pol2.rotation.y=-.18;
        }else if(i===1){
          for(let c=0;c<3;c++){
            const pc=group(d,(c-1)*.18,-.14+c*.014,-.28+(c%2)*.05);
            pc.rotation.y=(c-1)*.26;
            box(pc,0,0,0,.34,.014,.23,'#faf9f5');
            box(pc,-.04,.010,0,.21,.005,.18,c===1?'#e59a6e':'#6d9ea8');
            box(pc,.12,.010,-.06,.05,.005,.06,'#c95c4e');
          }
        }else{
          box(d,0,-.13,-.28,.025,.08,.48,'#9aa4b2');
          const tk1=box(d,-.24,-.14,-.28,.34,.012,.14,'#e8c98a');tk1.rotation.y=.18;
          const tk2=box(d,.22,-.14,-.22,.32,.012,.13,'#8bb0b5');tk2.rotation.y=-.24;
          cyl(d,.20,-.13,-.38,.075,.075,.022,champagne,18);
        }
        targets.push({key,obj:d,item,shelf:'drawers',approach:[x,-.2],origin:[x,.6,-.97]});
      }
      const featureHeight=overview?3.55:7.08;
      const feature=group(root,6.78,0,-1.89);
      feature.name='ocean-nocturne-tv-wall';
      if(overview)feature.userData.overviewWall=featureHeight;
      hideInOverview(feature,!upper);
      box(feature,0,featureHeight/2,0,4.62,featureHeight,.14,loft.oceanStone());
      const flutes=HM.satinLacquer('#283442',.65);
      box(feature,2.54,featureHeight/2,.006,.75,featureHeight,.13,flutes);
      for(let i=0;i<10;i++)box(feature,2.22+i*.073,featureHeight/2,.090,.042,featureHeight,.058,flutes);
      for(const y of [2.88,5.30]){
        if(y>=featureHeight)continue;
        box(feature,-.03,y,.073,4.48,.009,.007,'#162634').castShadow=false;
      }
      const tvStripMat=new T.MeshBasicMaterial({color:'#ffd7a0',toneMapped:false});
      tvStripMat.userData={onColor:'#ffd7a0',ambientColor:'#ffc079',offColor:'#353b44',role:'strip'};
      ledStrips.push(tvStripMat);
      for(const side of [-2.30,2.91]){
        box(feature,side,featureHeight/2,.085,.045,featureHeight-.18,.048,champagne).castShadow=false;
        box(feature,side,featureHeight/2,.113,.015,featureHeight-.26,.013,tvStripMat).castShadow=false;
        if(!overview)for(const y of [1.92,5.16])light(feature,side,y,.46,'#ffbf81',.16,.46,2.65,'sconce');
      }
      const miniWhale=whale();miniWhale.scale.setScalar(.22);miniWhale.position.set(5.12,.91,-1.35);miniWhale.rotation.y=.55;root.add(miniWhale);
      if(!upper&&!overview&&window.HouseStickers?.attach3D){
        window.HouseStickers.attach3D({root,id:'living',x:5.46,y:.89,z:-1.30,approach:[5.46,-.22],targets});
      }
      cyl(root,8.32,1.00,-1.35,.075,.08,.18,'#f7f8fa',16);
      sphere(root,8.32,1.11,-1.35,.022,.034,.022,new T.MeshBasicMaterial({color:'#ffe5a8',toneMapped:false}));
      const tv=screen(root,6.55,.91,-1.59,3.05,1.54,true);tv.userData.key='television';
      const tvCanvas=document.createElement('canvas');tvCanvas.width=512;tvCanvas.height=260;
      const tvCtx=tvCanvas.getContext('2d');
      const tvTex=texture(tvCanvas);
      const tvPlane=tv.children.at(-1);
      if(tvPlane&&tvPlane.material){tvPlane.material.map=tvTex;tvPlane.material.color.set('#ffffff');tvPlane.material.needsUpdate=true;}
      const tvGlow=new T.PointLight('#cfe4f2',.06,5.2,1.8);
      tvGlow.position.set(6.55,1.85,-1.1);
      tvGlow.userData={role:'tv',dayIntensity:.06,nightIntensity:.60};
      root.add(tvGlow);lamps.push(tvGlow);
      let tvLastDraw=-1;
      function updateTv(sec){
        if(sec-tvLastDraw<.12)return;
        tvLastDraw=sec;
        const g=tvCtx;
        // "The Frame" gallery art TV: serene deep-sea gradient + atmospheric light shafts + graceful whale silhouette
        const bg=g.createLinearGradient(0,0,0,260);
        bg.addColorStop(0,'#112034');bg.addColorStop(.52,'#1e3954');bg.addColorStop(1,'#0d1929');
        g.fillStyle=bg;g.fillRect(0,0,512,260);
        // Subtle volumetric sunlight/moonlight rays drifting down from the surface
        for(let i=0;i<5;i++){
          const rx=55+i*98+Math.sin(sec*.45+i)*14;
          const rg=g.createLinearGradient(rx,0,rx+35,230);
          rg.addColorStop(0,'rgba(196,228,248,0.14)');rg.addColorStop(1,'rgba(196,228,248,0)');
          g.fillStyle=rg;g.beginPath();g.moveTo(rx,0);g.lineTo(rx+42,0);g.lineTo(rx+95,260);g.lineTo(rx+28,260);g.closePath();g.fill();
        }
        // Soft luminous surface ripple layers
        g.fillStyle='rgba(170,218,242,0.10)';
        g.beginPath();g.moveTo(0,260);
        for(let x=0;x<=512;x+=16)g.lineTo(x,198+Math.sin(x*.020+sec*1.3)*7+Math.cos(x*.042-sec*.9)*3);
        g.lineTo(512,260);g.closePath();g.fill();
        // Graceful translucent anatomical whale silhouette gliding slowly across the deep ocean
        const wx=((sec*24)%660)-90, wy=132+Math.sin(sec*1.4)*10;
        g.save();g.translate(wx,wy);g.rotate(Math.cos(sec*1.4)*.05);
        g.fillStyle='rgba(205,232,248,0.82)';
        g.beginPath();
        g.moveTo(-64,6);g.bezierCurveTo(-30,-28,36,-30,78,-6);
        g.bezierCurveTo(54,14,10,24,-34,16);
        g.bezierCurveTo(-50,22,-64,34,-84,38);
        g.bezierCurveTo(-72,22,-72,12,-86,4);
        g.bezierCurveTo(-74,6,-68,6,-64,6);g.closePath();g.fill();
        // Subtle belly gleam
        g.fillStyle='rgba(240,248,255,0.45)';
        g.beginPath();g.ellipse(16,6,34,7,.08,0,Math.PI*2);g.fill();
        g.restore();
        // Delicate drifting bioluminescent micro-bubbles
        g.fillStyle='rgba(225,244,255,0.42)';
        for(let i=0;i<14;i++){
          const bx=(i*73+sec*12)%512, by=250-((sec*18+i*37)%240);
          g.beginPath();g.arc(bx,by,1.2+(i%3)*.6,0,Math.PI*2);g.fill();
        }
        // Ultra-clean frosted gallery badge (top-right only — zero noisy bottom text!)
        g.fillStyle='rgba(255,255,255,0.12)';
        g.fillRect(392,18,100,24);
        g.strokeStyle='rgba(255,255,255,0.24)';g.lineWidth=1;g.strokeRect(392,18,100,24);
        g.fillStyle='rgba(244,248,252,0.88)';g.font='12px "Microsoft YaHei",sans-serif';
        g.fillText(HouseI18n.pick('一频道 · 鲸居','CH 01 · WHALE'),401,34);
        tvTex.needsUpdate=true;
      }
      HouseI18n.bindTexture(tvTex,()=>{
        const time=Math.max(0,tvLastDraw);
        tvLastDraw=-Infinity;
        updateTv(time);
      });
      targets.push({key:'television',obj:tv,approach:[6.55,-.20],origin:[6.55,2.3,-1.59]});
      framed('wall',-9.86,2.16,4.0,photoPrint('coast','gallery-horizon'),Math.PI/2,[-9.40,4.0]);
      // Curated 3-frame Gallery Wall behind the sofa (modern impasto side art + live synced character center!)
      framed('portraitWall',5.65,2.42,7.85,portrait||'whale',Math.PI,[5.65,6.92]);
      for(const [fx,fy,artId] of [[4.10,2.50,'gallery-tide'],[7.20,2.34,'gallery-whale']]){
        const f=artFrame(root,fx,fy,7.85,.92,.72,artId,Math.PI);
        if(f.children[0])f.children[0].material=typeof slateFrame==='string'?mat(slateFrame):slateFrame;
        if(f.children[1])f.children[1].material=mat('#f6f7fa');
      }
      box(root,5.65,3.12,7.78,.86,.032,.055,champagne);
      // Modern charcoal-and-linen standing floor lamp beside the sofa
      const floorLamp=group(root,8.98,0,5.55);
      cyl(floorLamp,0,.04,0,.24,.26,.055,slateFrame,18);
      cyl(floorLamp,0,.95,0,.024,.028,1.82,slateFrame,12);
      const flShadeMat=new T.MeshStandardMaterial({color:'#f7f6f2',emissive:'#ffeed0',emissiveIntensity:.30,roughness:.88});
      flShadeMat.userData={baseEmissive:.30,role:'sconce'};shades.push(flShadeMat);
      cyl(floorLamp,0,1.98,0,.22,.34,.46,flShadeMat,24);
      const flLight=new T.PointLight('#ffedd0',.08,5.8,1.8);
      flLight.position.set(8.98,1.88,5.55);
      flLight.userData={role:'sconce',dayIntensity:.08,nightIntensity:1.20};
      root.add(flLight);lamps.push(flLight);
      decor(8.98,5.55,.55,.55);
      cs(8.98,5.55,.64,.64,{shape:'round',opacity:.24});
      greenery('fig',8.97,6.75,1.08);
      const railPlant=greenery('strelitzia',-9.13,-3.02,1,deck+.016);
      railPlant.rotation.y=Math.PI/2;
      railPlant.visible=!overview||upper;
      const plantSize=railPlant.userData.footprint;
      if(!overview)cs(railPlant.position.x,railPlant.position.z,plantSize*1.26,plantSize*1.26,
        {y:deck+.019,shape:'round',opacity:.38});
      lampAt(-8.96,.12,0);

      if(!overview){
        // Warm reflected light on both floors, plus two broad pools of light
        // over the gallery. Build them in both views of the shared atrium.
        const bounce=new T.AmbientLight('#ffead1',0);
        bounce.name='loft-bounce';
        bounce.userData={role:'main',dayIntensity:0,nightIntensity:0,nightBoost:.34};
        root.add(bounce);lamps.push(bounce);
        for(const [x,z,power] of [[-4.75,4.58,2.25],[-3.45,-2.08,2.0]]){
          const fill=light(root,x,deck+2.42,z,'#ffebd2',0,0,7.8,'main');
          fill.name='gallery-fill';
          fill.decay=1.25;
          fill.userData.nightBoost=power;
        }
      }

      // === 3-TIER SPIRAL CASCADING CRYSTAL CHANDELIER (InstancedMesh faceted prisms + sparkles) ===
      let chandelierCtrl=null;
      if(window.HouseLivingLuxury&&(!overview||!upper)){
        chandelierCtrl=window.HouseLivingLuxury.buildChandelier(root,{x:5.60,ceilingY:7.10,z:3.80,champagneMat:champagne,slateMat:slateFrame});
        lamps.push(chandelierCtrl.light);
        shades.push(chandelierCtrl.crystalMat);
        ledStrips.push(chandelierCtrl.ringLedMat);
      }

      // === 3D ARCHITECTURAL WALL ROCKER LIGHT SWITCH (beside entrance door) ===
      let wallSwitchCtrl=null;
      if(window.HouseLivingLuxury){
        wallSwitchCtrl=window.HouseLivingLuxury.buildWallSwitch(root,{x:1.48,y:1.32,z:7.90,angle:Math.PI,champagneMat:champagne,slateMat:slateFrame,lacquerMat:lacquerWhite});
        targets.push({key:'lightSwitch',obj:wallSwitchCtrl.obj,approach:wallSwitchCtrl.approach,origin:wallSwitchCtrl.origin,isSwitch:true});
      }

      // Spiral, level approach and clear landing share the same measured coordinates.
      const stair=group(root,stairX,0,stairZ),radius=1.17;
      cs(stairX,stairZ,1.65,1.65,{shape:'round',opacity:.26});
      function stairPoint(t){
        const a=Math.PI+t*2*Math.PI;
        const walkRadius=T.MathUtils.lerp(radius,stairX-topStop[0],T.MathUtils.smoothstep(t,.86,1));
        return new T.Vector3(stairX+walkRadius*Math.cos(a),deck*t,stairZ+walkRadius*Math.sin(a));
      }
      cyl(stair,0,deck/2,0,.095,.095,deck,slateFrame);
      hideInOverview(cyl(root,stairX,deck+.50,stairZ,.068,.095,1.00,slateFrame),upper);
      const railPoints=[];
      for(let i=0;i<=23;i++){
        const t=i/23,a=Math.PI+t*2*Math.PI;
        if(i===23){
          const lip=box(root,(corridorEdge+stairX-.03)/2,deck-.052,stairZ+.115,stairX-.03-corridorEdge,.14,.23,stairStone);
          lip.name='top-tread';lip.userData.key=upper?'door-living':'door-gallery';
          hideInOverview(lip,upper);
          const strip=box(root,lip.position.x,deck+.0195,stairZ+.213,stairX-.15-corridorEdge,.003,.024,champagne);
          strip.raycast=()=>{};strip.castShadow=false;hideInOverview(strip,upper);
        }else if(i>0){
          const step=group(stair,.81*Math.cos(a),deck*t-.054,.81*Math.sin(a));
          step.rotation.y=-a;
          box(step,0,0,0,1.56,.14,.46,stairStone);
          const strip=box(step,0,.0715,.197,1.47,.003,.024,champagne);
          strip.raycast=()=>{};strip.castShadow=false;
        }
        const x=1.48*Math.cos(a),z=1.48*Math.sin(a);
        if(i&&i<23)cyl(stair,x,deck*t+.44,z,.018,.018,.90,champagne);
        railPoints.push(new T.Vector3(x,deck*t+.91,z));
      }
      mesh(stair,new T.TubeGeometry(new T.CatmullRomCurve3(railPoints),90,.036,8,false),slateFrame,0,0,0);

      const railGlass=HM.archGlass('#e0eef8',.14,true);
      const coveLed=new T.MeshBasicMaterial({color:'#fff2d8',toneMapped:false});
      coveLed.userData={onColor:'#fff2d8',ambientColor:'#ffe2ad',offColor:'#6c727e',role:'strip'};
      ledStrips.push(coveLed);
      function rail(x,z,len,angle,{cove=true}={}){
        const g=group(root,x,deck,z);g.rotation.y=angle;hideInOverview(g,upper);
        round(g,0,1.03,0,len,.065,.095,.018,slateFrame);
        box(g,0,.53,0,len-.06,.86,.024,railGlass).userData.overviewGlass=true;
        box(g,0,.08,0,len,.045,.065,slabEdge);
        if(cove)box(g,0,-.18,.04,len-.2,.022,.036,coveLed);
        const bays=Math.max(1,Math.ceil(len/1.6));
        for(let i=0;i<=bays;i++)box(g,-len/2+i*len/bays,.52,0,.034,1.02,.034,slateFrame);
        return g;
      }
      rail(.30,3,10,Math.PI/2);
      rail(1.10,-2,1.60,0);
      const westEnd=-3.82;
      rail(stairX,(northWall+stairZ)/2,landingDepth,Math.PI/2,{cove:false}).name='landing-east-guard';
      rail(corridorEdge,(-2+westEnd)/2,-2-westEnd,Math.PI/2,{cove:false}).name='stair-west-guard';
      const transition=new T.LineCurve3(new T.Vector3(corridorEdge,1.03,westEnd),
        railPoints.at(-1).clone().add(new T.Vector3(stairX,-deck,stairZ)));
      hideInOverview(mesh(root,new T.TubeGeometry(transition,8,.035,8,false),slateFrame,0,deck,0),upper);

      for(const [i,to] of ['bedroom','study','games','studio'].entries()){
        const x=[-8.05,-5.15,-2.05,1][i],t=door(to,x,-5.70,0,[x,-4.58]);t.obj.position.y=deck;t.origin[1]+=deck;hideInOverview(t.obj,upper);
      }
      const to=upper?'living':'gallery',key='door-'+to;
      const low=stairPoint(0),high=stairPoint(1),end=upper?high:low;
      stair.traverse(n=>{n.userData.key=key});
      const bottomEntry=new T.CubicBezierCurve3(new T.Vector3(bottomStop[0],0,bottomStop[1]),
        new T.Vector3(bottomStop[0]+.36,0,bottomStop[1]),new T.Vector3(low.x,0,low.z+.23),low);
      function evalStair(f){
        const u=T.MathUtils.clamp(upper?1-f:f,0,1);
        const lowerBlend=.11, upperBlend=.89;
        if(u<lowerBlend)return bottomEntry.getPointAt(u/lowerBlend);
        if(u>upperBlend){
          const z=T.MathUtils.lerp(high.z,topStop[1],(u-upperBlend)/(1-upperBlend));
          return new T.Vector3(high.x,deck,z);
        }
        return stairPoint((u-lowerBlend)/(upperBlend-lowerBlend));
      }
      const stairDoor={
        key,to,obj:stair,isStair:true,stairDir:upper?-1:1,
        origin:[end.x,end.y+.95,end.z],
        approach:upper?topStop:bottomStop,entryDirection:upper?[0,1]:[1,0],
        stair(f){return evalStair(f);},
        stairPose(f){
          const p=evalStair(f);
          const pNext=evalStair(Math.min(1,f+.02));
          const pPrev=evalStair(Math.max(0,f-.02));
          const dx=pNext.x-pPrev.x,dz=pNext.z-pPrev.z;
          return {pos:p,yaw:Math.atan2(dx,dz),dir:upper?-1:1};
        }
      };
      const galleryBlocks=blocks.length;
      if(upper)decor(railPlant.position.x,railPlant.position.z,plantSize,plantSize);
      if(upper)blogCtrl=window.HouseGallery.build({root,deck,overview,HM,box,round,group,mesh,cushion,floorWood,cs,decor,target,canvasMap,upholsteredSeat,light,glow});
      const accessible=upper?portals.filter(p=>p.obj.position.y===deck):portals.filter(p=>p.obj.position.y===0);
      accessible.push(stairDoor);
      const furnishings=targets.filter(t=>!t.to&&(!upper||t.key.startsWith('gallery')));
      const barriers=upper?blocks.slice(galleryBlocks):blocks;
      const walkable=upper?(x,z)=>x<=.12||(z<=-2.18&&(x<=1.72||(z<=-4.08&&x<=2.88))):undefined;
      if(!upper){
        barriers.push([-10,-12,-1.62,-1.92,archContact],[1.7,-12,10,-5.8],[4.5,-5.8,10,-2],[2.10,-5.37,4.5,-2.52]);
      }
      if(overview){
        for(const child of root.children){
          if(child.userData.overviewWall || child===stair)continue;
          if(upper&&child.position.y<deck-.22&&child.visible)child.visible=false;
        }
        hideInOverview(stair,!upper);
        if(upper)root.children.forEach(child=>{child.position.y-=deck;});
      }
      const sunlight=overview?null:windowLight(root);sunlight?.position.set(8.65,.075,1.2);
      if(!overview)window.HouseEnvironment?.collectMaterials(root);
      return {root,targets:[...furnishings,...accessible],portals:accessible,blocks:barriers,skies,lamps,sunlight,blog:blogCtrl,shades:roomShades,ledStrips:roomLedStrips,
        living:{updateTv,fireplace,chandelier:chandelierCtrl,wallSwitch:wallSwitchCtrl,balconyVista,kitchenVista,kitchenCameraVolume,shades,ledStrips},
        bounds:upper?[-9.6,-5.3,2.88,7.6]:[-9.6,-11.6,9.6,7.6],walkable,level:activeLevel,floorHeight:.016,spawn:upper?[-1.0,1]:[.55,4.20]};
    }else if(bedroom){
      bedroomCtrl=window.HouseBedroom.build({root,HM,box,round,mesh,group,cushion,sphere,cyl,stem,floorWood,texture,artFrame,mat,object,decor,targets,lamps,shades:roomShades,cs,portrait});
      door('bath',3.24,-3.86,0,[3.20,-2.91]);greenery('pampas',4.49,-1.82,1.02);
    }else if(gaming){
      const metal=new T.MeshStandardMaterial({color:'#29343a',metalness:.48,roughness:.48});
      const textile=new T.MeshPhysicalMaterial({color:'#536974',roughness:.86,sheen:.40,sheenColor:'#b9d1da'});
      const oak=floorWood('#9e7957');
      const acoustic='#232938', slatFinish=HM.slateMetal('#4a5364');
      const deskX=-1.52, deskZ=-2.98, seatZ=-1.35;
      const desk=group(root,deskX,0,deskZ);
      round(desk,0,.99,0,3.98,.11,1.30,.035,oak);
      for(const x of [-1.76,1.76]){
        round(desk,x,.49,-.04,.09,.93,.92,.026,metal);
        round(desk,x,.065,-.04,.23,.06,1.06,.02,metal);
      }
      round(desk,0,.89,-.53,3.58,.12,.17,.029,metal);
      const controls=group(desk,-.20,1.057,.30);
      round(controls,0,0,0,1.62,.023,.47,.008,'#35424a');
      round(controls,-.22,.026,0,.84,.041,.29,.014,metal);
      for(let row=0;row<4;row++)for(let col=0;col<13;col++){
        box(controls,-.583+col*.059,.052,-.092+row*.055,.045,.009,.040,row===3||col===0?'#84a4ac':'#bccbd0');
      }
      cushion(controls,.47,.040,.01,.14,.064,.23,'#d7e1df').rotation.y=-.12;
      box(controls,.47,.070,.041,.018,.006,.040,metal);

      function desktop(secondary){
        const canvas=document.createElement('canvas');
        canvas.width=secondary?320:768;canvas.height=300;
        const g=canvas.getContext('2d'), w=canvas.width;
        return HouseI18n.bindTexture(texture(canvas),()=>{
        const palette=g.createLinearGradient(0,0,w,300);
        palette.addColorStop(0,'#274c58');palette.addColorStop(.63,'#182a3d');palette.addColorStop(1,'#302d46');
        g.fillStyle=palette;g.fillRect(0,0,w,300);
        for(let band=0;band<3;band++){
          g.beginPath();g.moveTo(0,200+band*30);
          g.bezierCurveTo(w*.37,114+band*36,w*.54,306+band*10,w,169+band*34);
          g.lineTo(w,300);g.lineTo(0,300);g.closePath();
          g.fillStyle=['#427482','#32536b','#253e56'][band];g.fill();
        }
        g.fillStyle='#badcdd';g.font='600 15px sans-serif';g.fillText(HouseI18n.pick('鲸居游戏舱','WhaleOS'),24,31);
        g.fillRect(24,49,secondary?272:720,1);
        g.font=secondary?'600 27px sans-serif':'600 43px sans-serif';
        g.fillText(secondary?HouseI18n.pick('游戏库','Game library'):HouseI18n.pick('深海星航 · 星光巡游','Whale Starlight Cruise'),24,113);
        g.font='16px sans-serif';g.fillStyle='#d5e0dc';
        g.fillText(secondary?HouseI18n.pick('成就 · 存档 · 深海翻牌','Achievements · Saves · Deep Sea Memory'):HouseI18n.pick('沿洋流收集星珠','Follow the current and collect pearls'),25,153);
        if(!secondary)g.fillText(HouseI18n.pick('洋流 · 珍珠 · 暗礁','Currents · Pearls · Reefs'),25,184);
        });
      }
      function monitor(x,y,z,width,height,angle,secondary=false){
        const display=group(desk,x,y,z);
        display.rotation.y=angle;
        const frame=round(display,0,0,0,width+.07,height+.08,.065,.028,metal);
        const panel=new T.MeshBasicMaterial({map:desktop(secondary),color:'#151c23'});
        const curve=new T.PlaneGeometry(width,height,24,1);
        const pos=curve.attributes.position;
        for(let i=0;i<pos.count;i++)pos.setZ(i,.036+.032*(pos.getX(i)/(width*.5))**2);
        curve.computeVertexNormals();
        mesh(display,curve,panel,0,0,0).castShadow=false;
        round(display,0,-height*.5-.024,.046,.16,.011,.014,.005,'#a8c9c7');
        frame.receiveShadow=false;
        round(desk,x,(1.05+y-height*.47)*.5,z-.11,.10,y-height*.47-1.05,.14,.025,metal);
        round(desk,x,1.07,z-.06,.64,.035,.23,.014,metal);
        return panel;
      }
      const displays=[
        monitor(-.45,1.70,-.31,1.94,.76,.06),
        monitor(.87,1.67,-.23,.57,.72,-.18,true)
      ];

      const accents=[];
      const moodTarget=new T.Color('#85c9e6');
      function accent(parent,x,y,z,w,h,d,{managed=true}={}){
        const material=new T.MeshStandardMaterial({color:'#85c9e6',emissive:'#85c9e6',emissiveIntensity:.55,roughness:.42});
        material.userData={role:'strip',baseEmissive:1.55};
        if(managed)roomShades.push(material);
        accents.push(material);
        round(parent,x,y,z,w,h,d,.004,material).castShadow=false;
        return material;
      }
      const tower=group(desk,1.49,1.055,-.07);
      round(tower,0,.39,0,.58,.75,.66,.036,metal);
      box(tower,-.293,.41,0,.015,.64,.57,'#222e38');
      box(tower,0,.41,.335,.50,.64,.014,'#1b303a');
      for(const y of [.23,.47]){
        const fan=mesh(tower,new T.TorusGeometry(.088,.012,9,36),accent(tower,.21,y,.346,.014,.138,.014),-.10,y,.351);
        fan.castShadow=false;
        const hub=cyl(tower,-.10,y,.355,.043,.043,.011,metal,24);
        hub.rotation.x=Math.PI/2;
        for(let i=0;i<5;i++){
          const blade=box(tower,-.10,y,.36,.026,.13,.01,'#566973');
          blade.rotation.z=i*Math.PI/5;
        }
      }
      accent(desk,0,.96,-.641,3.44,.015,.014);
      const wall=group(root,deskX,0,-3.865);
      round(wall,0,1.85,0,4.52,2.38,.075,.025,acoustic);
      for(let row=0;row<5;row++)for(let col=0;col<12;col++){
        const tile=box(wall,(col-5.5)*.354,1.85+(row-2)*.425,.058,
          .317,.379,.054,(row+col)%3===0?slatFinish:acoustic);
        tile.rotation.z=(row+col)%2?.075:-.075;
      }
      accent(wall,0,3.04,.09,4.13,.027,.039);
      const wash=new T.PointLight('#85c9e6',2.2,5.5,2);
      wash.position.set(deskX,2.5,-3.38);
      wash.userData={role:'strip',dayIntensity:1.7,nightIntensity:4.7};
      root.add(wash);lamps.push(wash);
      const keyLight=new T.PointLight('#ffe3bf',3,8,2);
      keyLight.position.set(.35,2.95,.5);
      keyLight.userData={role:'sconce',dayIntensity:1.45,nightIntensity:5.2};
      root.add(keyLight);lamps.push(keyLight);

      const chairX=deskX-.24;
      const seat=group(root,chairX,0,seatZ);
      seat.rotation.y=Math.PI;
      cyl(seat,0,.16,0,.075,.10,.27,metal,24);
      for(let i=0;i<5;i++){
        const radial=group(seat);
        radial.rotation.y=i*Math.PI*2/5;
        round(radial,0,.083,.192,.075,.046,.36,.018,metal);
        cushion(radial,0,.047,.35,.092,.084,.085,'#293036');
      }
      const pad=cushion(seat,0,.552,-.022,.82,.162,.82,textile);
      const back=group(seat,0,.65,-.415);
      back.rotation.x=-.13;
      cushion(back,0,.39,0,.81,.94,.18,metal);
      cushion(back,0,.39,.09,.64,.82,.15,textile);
      cushion(back,0,.70,.14,.49,.19,.15,'#879ca4');
      for(const side of [-1,1]){
        cushion(back,side*.32,.34,.075,.13,.75,.17,textile,side*.12);
        round(seat,side*.48,.73,-.03,.076,.24,.085,.023,metal);
        cushion(seat,side*.48,.845,.035,.14,.073,.40,textile);
      }
      const depthByForm={'child-happy':.292,'teen-melancholy':.287,chibi:.241};
      const supportByForm={'child-happy':.309,'teen-melancholy':.347};
      desk.userData.sofaSeat={kind:'table',edgeSeat:true,cushion:pad,origin:[chairX,.633,seatZ-.02],
        facing:Math.PI,depthByForm,supportByForm};
      desk.userData.setPower=on=>displays.forEach(m=>m.color.set(on?'#ffffff':'#151c23'));
      seat.userData.key='pc';
      decor(chairX,seatZ,1.09,1.05);
      object('pc',desk,deskX,deskZ,4.04,1.32,[-.57,-1.34],[chairX,1.58,-2.45]);
      cs(chairX,seatZ,.92,.92,{shape:'round',onRug:true,y:.067,opacity:.28});
      cs(deskX,deskZ,3.98,1.28,{opacity:.32});

      const rugMat=(HM?.boucle('#424d60')||textile).clone();
      rugMat.userData={baseEnv:.31};
      const weave=document.createElement('canvas');weave.width=512;weave.height=384;
      const pattern=weave.getContext('2d');pattern.fillStyle='#aeb3ba';pattern.fillRect(0,0,512,384);
      pattern.strokeStyle='#98a4af';pattern.lineWidth=3;
      for(let j=-384;j<512;j+=27){
        pattern.beginPath();pattern.moveTo(j,0);pattern.lineTo(j+384,384);pattern.stroke();
      }
      pattern.strokeStyle='#c4c8cd';pattern.lineWidth=4;pattern.strokeRect(13,13,486,358);
      rugMat.map=texture(weave);
      const rug=round(root,-.80,.049,.31,7.78,.034,5.28,.016,rugMat);
      rug.castShadow=false;
      (root.userData.rugs??=[]).push({x:-.80,z:.31,w:7.78,d:5.28});
      for(const [x,z,a,length] of [[0,-3.875,0,9.7],[4.875,0,-Math.PI/2,7.7],[-4.875,0,Math.PI/2,7.7],[-2.05,3.875,Math.PI,5.53],[3.77,3.875,Math.PI,2.21]]){
        const cove=group(root,x,0,z);cove.rotation.y=a;
        for(const y of [.115,3.42]){
          round(cove,0,y,0,length,.057,.064,.009,metal);
          accent(cove,0,y-.016,.037,length-.044,.014,.015);
        }
      }
      const peg=group(wall,-1.57,2.33,.112);
      round(peg,0,0,0,1.04,1.13,.049,.028,metal);
      const holes=new T.InstancedMesh(new T.CircleGeometry(.011,8),mat('#131b24'),120);
      const hole=new T.Matrix4();
      for(let i=0;i<120;i++)holes.setMatrixAt(i,hole.makeTranslation((i%10-4.5)*.096,(Math.floor(i/10)-5.5)*.087,.026));
      peg.add(holes);
      accent(peg,0,.54,.035,.94,.021,.024);
      for(const [index,x] of [-.28,.24].entries()){
        const pad=group(peg,x,.28,.072);
        cushion(pad,0,0,0,.34,.14,.077,index?'#8390a8':'#bcc6c9');
        for(const s of [-1,1])cushion(pad,s*.126,-.035,.005,.105,.146,.08,index?'#8390a8':'#bcc6c9',s*.24);
        box(pad,-.079,.012,.043,.067,.018,.014,metal);
        box(pad,-.079,.012,.045,.018,.067,.014,metal);
        for(const [dx,dy] of [[-.02,0],[.02,0],[0,-.02],[0,.02]])sphere(pad,.078+dx,.013+dy,.048,.011,.011,.006,'#2a476a');
      }
      const headphones=group(peg,-.23,-.025,.075);
      mesh(headphones,new T.TorusGeometry(.135,.018,9,26,Math.PI),metal,0,-.058,0);
      for(const side of [-1,1])cushion(headphones,side*.126,-.088,.016,.075,.13,.083,'#686c83',side*.10);
      round(peg,.21,-.236,.075,.48,.23,.042,.015,'#8293a7');
      for(let i=0;i<30;i++)box(peg,.016+(i%10)*.043,-.30+Math.floor(i/10)*.060,.101,.034,.041,.014,i%10===0?'#a38cc3':'#c6cfdb');
      for(const x of [-1.60,.45]){
        const speaker=group(desk,x,1.065,-.33);
        round(speaker,0,.166,0,.231,.332,.217,.031,metal);
        for(const [y,r] of [[.106,.067],[.235,.042]]){
          cyl(speaker,0,y,.114,r,r,.014,'#788898',24).rotation.x=Math.PI/2;
          cyl(speaker,0,y,.124,r*.62,r*.62,.013,'#222c39',24).rotation.x=Math.PI/2;
        }
        const bars=group(desk,x+.15,1.065,-.26);
        round(bars,0,.119,0,.055,.237,.065,.018,metal);
        for(let i=0;i<7;i++)accent(bars,0,.021+i*.031,.035,.019,.013,.009);
      }
      for(const r of [.039,.063]){
        const ring=mesh(controls,new T.TorusGeometry(r,.003,6,34),metal,.66,.014,.035);
        ring.rotation.x=-Math.PI/2;ring.castShadow=false;
      }
      const glass=HM?.archGlass('#c7e0f8',.16,true)||new T.MeshStandardMaterial({color:'#c7e0f8',transparent:true,opacity:.16,depthWrite:false});
      const fridge=group(root,-4.15,0,-2.96);
      const cold='#202b37', trim='#637287';
      const coldLight=new T.PointLight('#bfe8ff',.2,1.75,2);
      coldLight.position.set(0,.69,.18);fridge.add(coldLight);
      round(fridge,0,.64,-.31,.99,1.24,.09,.021,cold);
      for(const x of [-.48,.48])round(fridge,x,.64,0,.072,1.25,.70,.02,cold);
      for(const y of [.10,.48,.88,1.25])round(fridge,0,y,0,.99,.049,.70,.01,metal);
      const chill=accent(fridge,0,1.18,-.14,.77,.026,.078,{managed:false});
      for(const [i,x] of [-.31,-.10,.11,.31].entries()){
        const tint=['#a6404b','#42867d','#567144','#ddad79'][i];
        for(const y of [.13,.51]){
          if(i<2){
            cyl(fridge,x,y+.115,.05,.072,.072,.23,tint,20);
            cyl(fridge,x,y+.235,.05,.069,.069,.012,trim,20);
            box(fridge,x,y+.12,.123,.072,.036,.01,'#e1dcd1');
          }else if(i===2){
            cyl(fridge,x,y+.12,.035,.067,.077,.24,tint,20);
            cyl(fridge,x,y+.263,.035,.038,.044,.066,'#e9d4a2',20);
            box(fridge,x,y+.119,.112,.09,.09,.01,'#e3d3af');
          }else{
            round(fridge,x,y+.116,.043,.135,.23,.13,.011,tint);
            cyl(fridge,x,y+.241,.046,.023,.026,.025,'#efe3d7',12);
            box(fridge,x,y+.126,.112,.088,.082,.015,'#efe0c8');
          }
        }
      }
      const hinge=group(fridge,-.49,.66,.358);
      for(const x of [.03,.95])box(hinge,x,0,0,.049,1.18,.045,metal);
      for(const y of [-.57,.57])box(hinge,.49,y,0,.97,.051,.045,metal);
      const fridgePane=box(hinge,.49,0,0,.91,1.09,.019,glass);
      fridgePane.castShadow=false;fridgePane.renderOrder=3;
      round(hinge,.88,.07,.047,.027,.32,.031,.008,trim);
      for(const y of [1.29,1.74,2.12])round(fridge,0,y,0,.99,.06,.70,.015,oak);
      for(const x of [-.47,.47])round(fridge,x,1.71,-.025,.053,.86,.66,.014,oak);
      cyl(fridge,-.29,1.45,.02,.082,.082,.26,'#8768a6',24);
      cyl(fridge,-.29,1.585,.02,.086,.086,.022,'#e6c8a1',24);
      round(fridge,.03,1.41,.06,.24,.17,.13,.016,'#80584a');
      round(fridge,.34,1.38,.10,.16,.055,.15,.012,'#c2924e').rotation.y=.14;
      cyl(fridge,-.20,1.88,.02,.083,.076,.22,'#946f53',20);
      cyl(fridge,-.20,2,.02,.087,.087,.028,metal,20);
      cyl(fridge,.20,1.88,.07,.071,.062,.22,'#aba28c',24);
      cyl(fridge,.20,2,.07,.074,.074,.025,metal,24);
      mesh(fridge,new T.TorusGeometry(.044,.010,8,20),'#aba28c',.275,1.88,.07);
      const haze=document.createElement('canvas');haze.width=haze.height=64;
      const vapor=haze.getContext('2d'),soft=vapor.createRadialGradient(32,32,1,32,32,31);
      soft.addColorStop(0,'#ffffffb0');soft.addColorStop(1,'#ffffff00');
      vapor.fillStyle=soft;vapor.fillRect(0,0,64,64);
      const steamMap=texture(haze);
      const steam=Array.from({length:4},()=>{
        const puff=new T.Sprite(new T.SpriteMaterial({map:steamMap,transparent:true,depthWrite:false,opacity:0}));
        puff.position.set(.20,2.05,.07);fridge.add(puff);return puff;
      });
      const coolWhite=new T.Color('#e0f2ff');
      let doorGoal=0,doorAmount=0,lightGain=1,lightGoal=1;
      fridge.userData.openSnack=(open,instant=false)=>{
        doorGoal=open?1:0;
        if(instant)doorAmount=doorGoal;
        hinge.rotation.y=-1.13*doorAmount;
      };
      object('snackFridge',fridge,-4.15,-2.96,1.00,.77,[-4.06,-1.83],[-4.15,1.10,-2.58]);
      cs(-4.15,-2.96,1,.77);

      const trophy=group(root,2.73,0,-3.43);
      for(const y of [.10,.77,1.47,2.19,2.89,3.49])round(trophy,0,y,0,2.12,.075,.67,.019,cold);
      box(trophy,0,1.8,-.31,2.12,3.48,.063,'#313b4c');
      for(const x of [-1.035,1.035]){
        for(const z of [-.30,.31])round(trophy,x,1.79,z,.063,3.49,.059,.009,metal);
        const side=box(trophy,x,1.79,0,.014,3.38,.58,glass);
        side.castShadow=false;side.renderOrder=3;
      }
      for(const x of [-.51,.51]){
        const pane=box(trophy,x,1.79,.328,.99,3.38,.015,glass);
        pane.castShadow=false;pane.renderOrder=4;
        box(trophy,2*x+.01,1.79,.338,.029,3.40,.033,metal);
        round(trophy,Math.sign(x)*.065,1.57,.366,.031,.22,.034,.009,trim);
      }
      for(const y of [.715,1.415,2.135,2.835,3.435])accent(trophy,0,y,.23,1.91,.019,.046);
      const gold=HM?.champagneGold('#dfba75')||'#c6a46b';
      const quartz=new T.MeshPhysicalMaterial({color:'#cfebfa',metalness:.44,roughness:.095,clearcoat:1});
      const prize=group(trophy,-.33,2.23,.02);
      round(prize,0,.036,0,.49,.071,.25,.02,metal);
      cyl(prize,0,.112,0,.108,.16,.082,gold,16);
      mesh(prize,new T.OctahedronGeometry(.19),quartz,0,.366,0).scale.set(1,1.49,.57);
      for(const side of [-1,1]){
        const fin=mesh(prize,new T.TorusGeometry(.142,.015,8,24,Math.PI*1.36),gold,side*.107,.30,.006);
        fin.rotation.z=side*.72;
      }
      const plaque=document.createElement('canvas');plaque.width=256;plaque.height=84;
      const plaqueTexture=HouseI18n.bindTexture(texture(plaque),()=>{
      const print=plaque.getContext('2d');print.fillStyle='#25334a';print.fillRect(0,0,256,84);
      print.fillStyle='#d8ecfc';print.textAlign='center';print.font='bold 20px sans-serif';print.fillText(HouseI18n.pick('白金全成就','PLATINUM'),128,36);
      print.font='14px sans-serif';print.fillText(HouseI18n.pick('群星之间','Among the Stars'),128,61);
      });
      round(trophy,.45,2.36,.084,.42,.17,.046,.013,gold);
      mesh(trophy,new T.PlaneGeometry(.39,.143),new T.MeshBasicMaterial({map:plaqueTexture,color:'#b5c6d5'}),.45,2.36,.11).castShadow=false;
      const figurine=group(trophy,-.41,1.535,.035);
      cyl(figurine,0,.033,0,.191,.205,.065,metal,24);
      sphere(figurine,0,.22,.01,.146,.146,.126,'#527fa6');
      sphere(figurine,0,.20,.083,.111,.087,.074,'#badcdf');
      for(const x of [-.074,.074])sphere(figurine,x,.237,.122,.021,.027,.019,'#25374e');
      for(const x of [-.13,.13])sphere(figurine,x,.15,-.01,.07,.021,.07,'#638eb1').rotation.z=x*3;
      sphere(figurine,0,.19,-.139,.047,.033,.079,'#527fa6');
      for(const x of [-.046,.046])sphere(figurine,x,.222,-.194,.064,.022,.039,'#659bc4').rotation.y=x*10;
      const relic=group(trophy,.28,2.93,.035);
      round(relic,0,.022,0,.54,.043,.32,.016,metal);
      for(const [x,h] of [[-.15,.18],[.02,.32],[.16,.23]]){
        mesh(relic,new T.OctahedronGeometry(.103),quartz,x,.06+h*.50,0).scale.set(.77,h/.18,.61);
      }
      const handheld=group(trophy,.44,1.73,.038);
      handheld.rotation.set(-.12,-.15,0);
      round(handheld,0,0,0,.30,.35,.051,.035,'#bfb4c8');
      round(handheld,0,.069,.028,.239,.136,.016,.012,metal);
      box(handheld,0,.074,.039,.17,.087,.005,'#567e7d');
      box(handheld,-.078,-.059,.034,.081,.022,.014,cold);
      box(handheld,-.078,-.059,.035,.022,.081,.014,cold);
      for(const x of [.056,.101])cyl(handheld,x,-.070+(x-.055)*.51,.034,.018,.018,.014,'#795566',14).rotation.x=Math.PI/2;
      for(const [i,color] of ['#4a767e','#42658d','#9c7481','#c09667','#796687','#549180','#555e7b','#9e5a61'].entries()){
        const x=-.86+i*.128;
        round(trophy,x,1.015,-.017,.098,.40,.36,.013,color);
        box(trophy,x,1.08,.166,.067,.029,.008,'#dedbd1');
        box(trophy,x,.88,.166,.065,.012,.008,'#a4b5bb');
      }
      for(const [i,tint] of ['#6d8fa5','#746783','#bda287'].entries()){
        round(trophy,.60,.84+i*.061,-.025,.57,.059,.38,.011,tint);
        box(trophy,.60,.841+i*.061,.169,.50,.038,.008,'#d8d0bf');
      }
      round(trophy,0,.38,.006,1.84,.42,.51,.022,oak);
      for(const x of [-.45,.45])round(trophy,x,.45,.272,.16,.022,.019,.005,trim);
      object('trophyCase',trophy,2.73,-3.43,2.13,.72,[2.76,-2.34],[2.73,1.85,-3.10]);
      cs(2.73,-3.43,2.13,.72);

      const view=window.HouseWeather?.createLivingWindow(root,{x:-4.83,y:2.26,z:.63,w:2.71,h:1.38,rotY:Math.PI/2,frameColor:'#303a49',curtain:false,sunDust:false});
      if(view){
        const blinds=group(view.group,0,0,.112);
        for(let i=0;i<13;i++)box(blinds,0,.61-.102*i,0,2.65,.022,.081,metal).rotation.x=-.33;
        for(const x of [-.86,.86])box(blinds,x,0,.049,.013,1.30,.013,trim);
      }
      const bag=group(root,-3.99,0,.74);
      bag.rotation.y=.92;
      const wool=HM?.boucle('#496174')||textile;
      cushion(bag,0,.29,0,1.26,.50,1.25,wool);
      cushion(bag,0,.55,-.34,1.12,.73,.69,wool).rotation.x=-.26;
      cushion(bag,0,.38,.22,.83,.23,.69,HM?.boucle('#617487')||textile);
      const plush=group(bag,.22,.60,-.15);plush.rotation.set(-.26,-.34,-.21);
      cushion(plush,0,0,0,.38,.19,.15,'#aab6c2');
      for(const x of [-.15,.15])cushion(plush,x,-.043,0,.16,.19,.15,'#aab6c2',x*1.9);
      box(plush,-.09,.022,.078,.083,.026,.01,metal);box(plush,-.09,.022,.08,.026,.078,.01,metal);
      for(const x of [.064,.101])sphere(plush,x,.032,.079,.017,.017,.01,'#7595ab');
      decor(-3.99,.74,1.30,1.27);cs(-3.99,.74,1.29,1.24,{shape:'round',onRug:true});
      const floorLamp=group(root,-4.65,0,1.82);
      cyl(floorLamp,0,.053,0,.185,.205,.068,metal,32);
      round(floorLamp,0,.80,0,.057,1.51,.051,.012,metal);
      accent(floorLamp,.037,.92,0,.022,1.17,.025);
      const readingLight=new T.PointLight('#85c9e6',0,2.55,2);
      readingLight.position.set(-4.50,1.33,1.80);
      readingLight.userData={role:'strip',dayIntensity:.25,nightIntensity:1.25};
      root.add(readingLight);lamps.push(readingLight);
      decor(-4.65,1.82,.43,.43);
      const potLight=new T.MeshStandardMaterial({color:'#7ab4d5',emissive:'#7ab4d5',emissiveIntensity:.14});
      potLight.userData={role:'strip',baseEmissive:.14};roomShades.push(potLight);accents.push(potLight);
      greenery('sansevieria',-4.35,2.73,1.20,0,{shade:potLight});
      const switchCtrl=window.HouseLivingLuxury?.buildWallSwitch(root,{
        x:3.02,y:1.32,z:3.89,angle:Math.PI,champagneMat:gold,slateMat:metal,lacquerMat:mat('#8a96a3')
      });
      if(switchCtrl)targets.push({key:'lightSwitch',obj:switchCtrl.obj,approach:switchCtrl.approach,origin:switchCtrl.origin,isSwitch:true});
      gamesCtrl={
        wallSwitch:switchCtrl,
        setWeather:mode=>view?.setWeather(mode),
        setLight(mode,instant){
          lightGoal=mode==='off'?0:mode==='ambient'?.54:1;
          if(instant){lightGain=lightGoal;coldLight.intensity=lightGain*(.10+doorAmount*1.25);}
        },
        update(time,dt,reduced){
          view?.update(time,dt,reduced);
          const moodBlend=reduced?1:1-Math.exp(-dt*10);
          for(const strip of accents){
            strip.color.lerp(moodTarget,moodBlend);
            strip.emissive.copy(strip.color);
          }
          wash.color.lerp(moodTarget,moodBlend);
          readingLight.color.copy(wash.color);
          doorAmount=reduced?doorGoal:T.MathUtils.lerp(doorAmount,doorGoal,1-Math.exp(-dt*10));
          hinge.rotation.y=-1.13*doorAmount;
          lightGain=reduced?lightGoal:T.MathUtils.lerp(lightGain,lightGoal,1-Math.exp(-dt*9));
          coldLight.color.copy(chill.color).lerp(coolWhite,.68);
          coldLight.intensity=lightGain*(.10+doorAmount*1.25);
          chill.emissiveIntensity=lightGain*1.55*(.57+doorAmount*.67);
          for(let i=0;i<steam.length;i++){
            const t=(time*.57+i/steam.length)%1;
            steam[i].visible=!reduced;
            steam[i].position.set(.20+Math.sin(t*5+i)*.036*t,2.045+t*.102,.077);
            steam[i].scale.setScalar(.03+t*.088);
            steam[i].material.opacity=Math.sin(t*Math.PI)*.23;
          }
        }
      };
      const colors={ice:'#85c9e6',violet:'#ad8cee',warm:'#ffd4a2'};
      desk.userData.setMood=(mode,immediate=false)=>{
        const color=colors[mode]||colors.ice;
        moodTarget.set(color);
        if(immediate){
          for(const strip of accents){strip.color.copy(moodTarget);strip.emissive.copy(moodTarget);}
          wash.color.copy(moodTarget);
          readingLight.color.copy(moodTarget);
        }
      };
    }else if(blogRoom){
      const modules={study:window.HouseStudy,studio:window.HouseStudio,resume:window.HouseResume,
        memory:window.HouseMemory,aquarium:window.HouseAquarium};
      if(modules[id]){
        blogCtrl=modules[id].build({root,HM,box,round,group,mesh,cyl,sphere,cushion,object,decor,cs,areaRug,
          floorWood,texture,plant:greenery,flora,lamps,target,canvasMap,glow,light,roomControls,upholsteredSeat,whale,artFrame,overview});
      }
    }else if(id==='mahjong'){
      const walnut=floorWood('#795637'), felt='#496b5d';
      const windowFrame=group(root,-1,2.12,-3.83);
      const paper=new T.MeshStandardMaterial({color:'#e7d8b6',roughness:.96,emissive:'#e8d7b2',emissiveIntensity:.10});
      skies.push(paper);
      box(windowFrame,0,0,0,3.56,1.77,.048,paper);
      for(const x of [-1.8,-.6,.6,1.8])box(windowFrame,x,0,.053,.061,1.88,.085,walnut);
      for(const y of [-.91,-.61,.61,.91])box(windowFrame,0,y,.055,3.65,.051,.084,walnut);
      for(const y of [-.76,.76])for(let i=-4;i<=4;i++)box(windowFrame,i*.39,y,.066,.024,.26,.05,walnut);
      round(windowFrame,0,-.984,.09,3.84,.105,.29,.025,walnut);
      const game=group(root);
      round(game,0,.09,0,.94,.13,.94,.035,walnut);
      round(game,0,.42,0,.55,.64,.55,.045,walnut);
      round(game,0,.78,0,1.84,.21,1.84,.055,walnut);
      round(game,0,.89,0,1.71,.038,1.71,.015,felt);
      cyl(game,0,.913,0,.135,.135,.009,'#ad966a');
      cyl(game,0,.92,0,.118,.118,.009,'#414e48');
      for(const x of [-.042,.042])box(game,x,.928,0,.05,.008,.05,'#ede4cc');
      // Four double-tier walls share two draw calls, including the jade backs.
      const guestChairs=[];
      const count=window.HouseMahjongGame.TILE_COUNT, stacks=count/8;
      const tiles=new T.InstancedMesh(geometry('tile-body',()=>new T.BoxGeometry(.074,.038,.101)),mat('#f4ead2'),count);
      const backs=new T.InstancedMesh(geometry('tile-back',()=>new T.BoxGeometry(.072,.009,.099)),mat('#72978a'),count);
      const tile=new T.Object3D();
      let index=0;
      for(let side=0;side<4;side++){
        const a=side*Math.PI/2;
        for(let level=0;level<2;level++)for(let j=0;j<stacks;j++){
          const x=(j-(stacks-1)/2)*.078, z=.728;
          tile.rotation.y=a;
          tile.position.set(x*Math.cos(a)+z*Math.sin(a),.929+level*.049,-x*Math.sin(a)+z*Math.cos(a));
          tile.updateMatrix();tiles.setMatrixAt(index,tile.matrix);
          tile.position.y+=.0235;tile.updateMatrix();backs.setMatrixAt(index++,tile.matrix);
        }
        const cx=1.66*Math.sin(a),cz=1.66*Math.cos(a);
        const ch=chair(root,cx,cz,side===0?'#bfa87e':'#98a48b');
        ch.rotation.y=a;
        if(side===0){
          ch.userData.tableSeat={kind:'table',cushion:ch.getObjectByName('Chair seat'),origin:[cx,.635,cz-.02],facing:Math.PI,
            depthByForm:{'child-happy':.285,'teen-melancholy':.302},
            footrestScaleByForm:{'child-happy':.94,'teen-melancholy':.79}};
          object('mahjongSeat',ch,cx,cz,.84,.86,[1.12,cz+.12],[cx,.96,cz]);
          game.userData.key='mahjongSeat';
          const footrest=group(ch,0,0,-.598);
          // Low-profile raised foot support for the two smaller Tripo avatars.
          round(footrest,0,.442,0,.43,.036,.32,.013,walnut);
          for(const x of [-.17,.17])for(const z of [-.105,.105]){
            const leg=round(footrest,x,.228,z,.035,.414,.037,.009,walnut);
            leg.rotation.z=-x*.3;
          }
          footrest.visible=false;ch.userData.tableSeat.footrest=footrest;
        }else {guestChairs.push(ch);decor(cx,cz,.86,.86);}
        cs(cx,cz,.84,.84,{shape:'round',opacity:.22});
      }
      mahjongCtrl=window.HouseMahjongZodiac.attach(guestChairs);
      if(window.HouseLivingLuxury){
        const wallSwitch=window.HouseLivingLuxury.buildWallSwitch(root,{
          x:3.05,y:1.32,z:3.92,angle:Math.PI,
          champagneMat:HM?.champagneGold('#b79a67')||mat('#b79a67'),
          slateMat:HM?.slateMetal('#4e5b50')||mat('#4e5b50'),
          lacquerMat:mat('#ede0c5')
        });
        mahjongCtrl.wallSwitch=wallSwitch;
        targets.push({key:'lightSwitch',obj:wallSwitch.obj,approach:wallSwitch.approach,origin:wallSwitch.origin,isSwitch:true});
      }
      game.add(tiles,backs);decor(0,0,1.84,1.84);cs(0,0,1.84,1.84,{opacity:.28});
      // Walnut lattice and a paper lantern with split-bamboo ribs frame the table.
      for(let i=0;i<12;i++)box(root,1.12+i*.285,1.82,-3.84,.045,3.36,.07,walnut);
      for(const y of [.63,2.67])box(root,2.68,y,-3.78,3.31,.05,.06,walnut);
      cyl(root,0,3.36,0,.015,.015,.43,'#66523d');
      const lanternShade=new T.MeshStandardMaterial({color:'#f2d49e',roughness:.88,
        emissive:'#ffd596',emissiveIntensity:.32});
      lanternShade.userData={role:'main',baseEmissive:.32};
      cyl(root,0,2.97,0,.36,.39,.35,lanternShade);
      roomShades.push(lanternShade);
      for(const y of [2.79,3.15])cyl(root,0,y,0,.402,.402,.035,walnut);
      for(let i=0;i<20;i++){const a=i*Math.PI/10;cyl(root,.378*Math.sin(a),2.97,.378*Math.cos(a),.01,.014,.35,walnut,8)}
      const glow=new T.PointLight('#ffe3b3',1,5,2);
      glow.position.set(0,2.72,0);glow.userData={role:'main',dayIntensity:.55,nightIntensity:1.6};
      root.add(glow);lamps.push(glow);
      // A dry tea tray and a wall badge keep the table's circulation clear.
      const tea=group(root,3.05,0,-2.9);
      round(tea,0,.47,0,1.54,.87,.63,.045,walnut);
      round(tea,0,.94,0,1.61,.105,.71,.024,walnut);
      round(tea,0,1.005,.026,1.12,.05,.48,.016,'#514233');
      for(let i=0;i<12;i++)box(tea,(i-5.5)*.084,1.034,.026,.049,.011,.398,'#af8960');
      const teaClay=new T.MeshStandardMaterial({color:'#a76d50',roughness:.49});
      const teaCup=new T.MeshStandardMaterial({color:'#b4c9ac',roughness:.25});
      const pot=group(tea,-.22,1.042,-.02);
      sphere(pot,0,.104,0,.131,.102,.127,teaClay);
      const lid=group(pot,0,.182,0);
      cyl(lid,0,0,0,.082,.087,.021,teaClay);
      sphere(lid,0,.020,0,.021,.020,.021,teaClay);
      const spout=cyl(pot,-.142,.119,0,.021,.042,.151,teaClay,16);
      spout.rotation.z=1.01;
      const handle=mesh(pot,geometry('gongfu-handle',()=>new T.TorusGeometry(.060,.012,10,22)),teaClay,.121,.115,0);
      handle.rotation.y=.14;
      const cupXs=[.08,.241,.402];
      const fills=cupXs.map(x=>{
        const bowl=mesh(tea,geometry('gongfu-cup',()=>new T.LatheGeometry(
          [[0,0],[.034,0],[.045,.014],[.059,.054],[.060,.060],[.053,.060],[.046,.037],[.033,.013],[0,.013]]
            .map(([r,y])=>new T.Vector2(r,y)),24)),teaCup,x,1.042,.12);
        bowl.name='青瓷茶盏';
        const liquid=cyl(tea,x,1.072,.12,.046,.040,.005,'#a76827',24);
        liquid.visible=false;
        return liquid;
      });
      const streamMat=new T.MeshPhysicalMaterial({color:'#be8039',transparent:true,opacity:.86,roughness:.21,depthWrite:false});
      const stream=cyl(tea,0,0,0,.005,.004,1,streamMat,10);
      stream.castShadow=false;stream.receiveShadow=false;stream.visible=false;
      const vaporMat=new T.MeshBasicMaterial({color:'#f7eee4',transparent:true,opacity:.14,depthWrite:false});
      const vapor=Array.from({length:3},()=>sphere(tea,0,0,0,.025,.036,.022,vaporMat));
      vapor.forEach(m=>{m.visible=false;m.castShadow=false;m.receiveShadow=false});
      const tip=new T.Vector3(0,.075,0).applyEuler(spout.rotation).add(spout.position);
      const source=new T.Vector3(),end=new T.Vector3(),direction=new T.Vector3(),vertical=new T.Vector3(0,1,0);
      const smooth=T.MathUtils.smoothstep;
      tea.userData.teaService=(progress,completed=false)=>{
        const brew=smooth(progress,.02,.16)*(1-smooth(progress,.19,.29));
        const carry=smooth(progress,.27,.36)*(1-smooth(progress,.89,1));
        const cupTime=T.MathUtils.clamp((progress-.39)/.48*3,0,3);
        const cupIndex=Math.min(2,Math.floor(cupTime)), phase=cupTime-cupIndex;
        const tipOver=smooth(phase,.08,.29)*(1-smooth(phase,.73,.93));
        const traverse=smooth(phase,.87,1);
        const cupX=T.MathUtils.lerp(cupXs[cupIndex],cupXs[Math.min(2,cupIndex+1)],traverse);
        lid.position.set(.07*brew,.182+.14*brew,0);
        lid.rotation.z=-.25*brew;
        pot.rotation.set(0,Math.PI*carry,.58*tipOver,'YXZ');
        source.copy(tip).applyEuler(pot.rotation);
        pot.position.set(T.MathUtils.lerp(-.22,cupX-source.x,carry),1.042+.24*carry,
          T.MathUtils.lerp(-.02,.12-source.z,carry));
        source.add(pot.position);
        stream.visible=tipOver>.35&&carry>.99;
        if(stream.visible){
          end.set(cupX,1.087,.12);
          direction.subVectors(source,end);
          stream.scale.y=direction.length();
          stream.quaternion.setFromUnitVectors(vertical,direction.normalize());
          stream.position.copy(source).lerp(end,.5);
        }
        fills.forEach((fill,i)=>{
          const level=completed?1:smooth(cupTime-i,.22,.78);
          fill.visible=level>0;
          fill.position.y=1.070+.025*level;
          fill.scale.x=fill.scale.z=.80+.20*level;
        });
        vapor.forEach((w,i)=>{
          const t=(progress*4+i*.32)%1;
          w.visible=brew>.15;
          w.position.set(-.22+(i-1)*.035,1.25+t*.18,-.02-i*.02);
          w.scale.set(.022+t*.022,.032+t*.027,.020+t*.022);
        });
      };
      tea.name='功夫茶台';
      object('mahjongTea',tea,3.05,-2.9,1.61,.71,[3.05,-2.03],[3.05,1.08,-2.9]);
      cs(3.05,-2.9,1.61,.71,{opacity:.26});

      const loungeX=-4.18, loungeZ=-.69;
      const lounge=group(root,loungeX,0,loungeZ);
      lounge.rotation.y=Math.PI/2;
      lounge.name='胡桃木零重力按摩椅';
      const shell=floorWood('#53341f');
      const gold=window.HouseMaterials?.champagneGold('#c4a774')||
        new T.MeshStandardMaterial({color:'#bfa373',metalness:.76,roughness:.31});
      const leather=new T.MeshPhysicalMaterial({color:'#eee3cf',roughness:.45,
        clearcoat:.16,clearcoatRoughness:.42,sheen:.22,sheenColor:'#fff0d9'});
      const jade=new T.MeshPhysicalMaterial({color:'#4e6b5d',roughness:.55,sheen:.22});
      const shadowLeather='#373a34';
      const baseGlow=new T.MeshBasicMaterial({color:'#e89a50',transparent:true,opacity:0,
        blending:T.AdditiveBlending,depthWrite:false});
      const strip=new T.MeshStandardMaterial({color:'#8a613b',emissive:'#ff9c46',emissiveIntensity:0});
      const groundGlow=mesh(lounge,new T.PlaneGeometry(1.46,1.17),baseGlow,0,.012,-.04);
      groundGlow.castShadow=false;groundGlow.receiveShadow=false;
      groundGlow.rotation.x=-Math.PI/2;
      const aura=document.createElement('canvas');
      aura.width=aura.height=128;
      const brush=aura.getContext('2d'), halo=brush.createRadialGradient(64,64,16,64,64,64);
      halo.addColorStop(0,'rgba(255,224,183,0)');
      halo.addColorStop(.54,'rgba(255,217,153,0.34)');
      halo.addColorStop(1,'rgba(255,201,127,0)');
      brush.fillStyle=halo;brush.fillRect(0,0,128,128);
      baseGlow.map=texture(aura);
      function pedestal(y,top,bottom,height,material){
        const m=cyl(lounge,0,y,-.065,top,bottom,height,material,72);
        m.scale.set(1,1,1.13);
      }
      pedestal(.063,.435,.414,.038,strip);
      pedestal(.097,.483,.429,.052,gold);
      pedestal(.169,.463,.493,.102,shell);
      cushion(lounge,0,.314,-.067,.79,.33,.83,shell);
      cushion(lounge,0,.453,-.035,.94,.22,.71,shadowLeather);
      const pad=cushion(lounge,0,.548,-.015,.93,.164,.68,leather);
      pad.name='米杏真皮坐垫';

      // The extrusion's X axis becomes the chair's longitudinal axis.
      const outline=new T.Shape();
      outline.moveTo(.425,.53);
      outline.bezierCurveTo(.33,.39,-.03,.35,-.34,.44);
      outline.bezierCurveTo(-.57,.49,-.597,.78,-.595,1.19);
      outline.bezierCurveTo(-.60,1.41,-.57,1.53,-.449,1.55);
      outline.bezierCurveTo(-.326,1.54,-.335,1.37,-.295,1.24);
      outline.bezierCurveTo(-.242,1.025,-.13,.858,.057,.835);
      outline.bezierCurveTo(.18,.820,.39,.839,.468,.716);
      outline.bezierCurveTo(.500,.65,.473,.570,.425,.53);
      outline.closePath();
      const hullGeo=new T.ExtrudeGeometry(outline,{depth:.065,bevelEnabled:true,
        bevelSegments:7,bevelSize:.028,bevelThickness:.044,curveSegments:20});
      hullGeo.translate(0,0,-.0325);hullGeo.rotateY(-Math.PI/2);
      const trimGeo=new T.TubeGeometry(new T.CatmullRomCurve3(
        outline.getSpacedPoints(98).slice(0,-1).map(v=>new T.Vector3(0,v.y,v.x)),true),128,.006,7,true);
      const airbags=[];
      for(const s of [-1,1]){
        mesh(lounge,hullGeo,shell,s*.561,0,0);
        mesh(lounge,trimGeo,gold,s*.642,0,0);
        const arm=cushion(lounge,s*.515,.771,.145,.196,.152,.68,leather);
        arm.rotation.x=.048;
        cushion(lounge,s*.513,.829,.177,.070,.024,.51,jade);
        airbags.push(cushion(lounge,s*.468,.755,.095,.079,.09,.50,jade));
      }

      const back=group(lounge,0,.617,-.232);
      const backSupport=group(back);
      const backShell=cushion(back,0,.345,-.074,.81,.77,.07,shell);
      const rollers=[];
      for(const [y,z,w,h] of [[.13,-.045,.70,.31],[.37,-.062,.73,.32],[.61,-.082,.77,.29]]){
        rollers.push(cushion(backSupport,0,y,z,w,h,.145,leather));
      }
      for(const s of [-1,1]){
        cushion(backSupport,s*.33,.54,-.041,.185,.54,.148,leather,s*.13);
      }
      const headrest=group(backSupport,0,.86,-.074);
      cushion(headrest,0,0,0,.67,.204,.16,leather);
      for(const s of [-1,1]){
        cushion(headrest,s*.27,.004,.071,.15,.235,.196,jade,s*-.14);
        cushion(headrest,s*.251,.007,.103,.104,.193,.155,leather,s*-.14);
      }

      const legRest=group(lounge);
      const track=group(legRest);
      for(const s of [-1,1]){
        const channel=group(track);
        cushion(channel,0,-.086,.50,.295,.17,1,shell);
        cushion(channel,0,-.041,.50,.247,.082,1,leather);
        for(const edge of [-1,1]){
          cushion(channel,edge*.173,-.035,.50,.047,.085,.98,jade);
        }
      }
      const footDeck=group(legRest);
      const footChannels=[];
      for(const s of [-1,1]){
        const foot=group(footDeck);
        footChannels.push(foot);
        cushion(foot,0,-.039,.105,.252,.078,.28,leather);
        for(const edge of [-1,1])cushion(foot,edge*.171,-.037,.102,.047,.065,.244,jade);
      }

      const consoleArm=cyl(lounge,.573,.866,.344,.011,.013,.18,gold,16);
      consoleArm.rotation.z=.24;
      const display=group(lounge,.545,.957,.344);
      display.rotation.x=-.94;display.rotation.y=-.25;
      round(display,0,0,0,.137,.209,.034,.018,gold);
      round(display,0,0,.015,.123,.194,.017,.011,'#303331');
      const ui=document.createElement('canvas');
      ui.width=128;ui.height=192;
      const screenInk=ui.getContext('2d');
      screenInk.fillStyle='#233531';screenInk.fillRect(0,0,128,192);
      screenInk.strokeStyle='#b1d1b4';screenInk.lineWidth=3;
      screenInk.beginPath();screenInk.arc(64,64,30,.3,5.4);screenInk.stroke();
      screenInk.fillStyle='#e8be83';screenInk.fillRect(46,61,36,4);
      screenInk.fillStyle='#b1d1b4';screenInk.fillRect(42,124,44,3);screenInk.fillRect(34,140,60,2);
      const displayMat=new T.MeshBasicMaterial({map:texture(ui),color:'#26332c'});
      mesh(display,new T.PlaneGeometry(.107,.17),displayMat,0,0,.024);
      const displayColor=new T.Color();
      const blend=T.MathUtils.lerp;
      // Keep the pad fixed under the reception pose and lower the leg supports under the swinging feet.
      lounge.userData.sofaSeat={
        kind:'massage',cushion:pad,origin:[loungeX,.630,loungeZ],facing:Math.PI/2,
        depthByForm:{'child-happy':.23,'teen-melancholy':.245},
        backSupport,legRest,track,footDeck,headrest
      };
      const knit=HM?.boucle('#b2b6a1')?.clone()||new T.MeshStandardMaterial({color:'#b2b6a1',roughness:.92});
      knit.side=T.DoubleSide;knit.transparent=true;knit.depthWrite=false;
      // Fold the throw over the free armrest so it stays clear of all four outfits.
      const throwSurface=new T.PlaneGeometry(1,1,24,28);
      const throwPoints=throwSurface.attributes.position;
      for(let i=0;i<throwPoints.count;i++){
        const u=throwPoints.getX(i)*2, t=throwPoints.getY(i);
        const y=.861-.16*Math.pow(u,6)-.017*t+.004*Math.cos(25*t);
        throwPoints.setXYZ(i,-.525+.165*Math.sin(u*1.48),y,.2+.31*t);
      }
      throwSurface.computeVertexNormals();
      const foldedThrow=mesh(lounge,throwSurface,knit,0,0,0);
      foldedThrow.name='Folded armrest throw';
      foldedThrow.castShadow=false;
      lounge.userData.massage=(elapsed,strength,form,occupied=1)=>{
        const fitWeight=form?occupied:0;
        const teen=form==='teen-melancholy';
        knit.opacity=T.MathUtils.smoothstep(strength*fitWeight,.04,.81);
        foldedThrow.visible=knit.opacity>.001;
        back.rotation.x=blend(-.32,-.14,fitWeight);
        backShell.position.z=-.074+.012*strength;
        backSupport.position.z=.066*fitWeight;
        headrest.position.y=blend(.82,teen?.67:.64,fitWeight);
        headrest.position.z=blend(-.074,.008,fitWeight);
        const angle=blend(.45,1.27,fitWeight);
        legRest.rotation.x=angle;
        legRest.position.set(0,blend(.534,.581,fitWeight),blend(.332,.318,fitWeight));
        track.scale.z=blend(.43,teen?.228:.163,fitWeight);
        for(let i=0;i<track.children.length;i++){
          const s=i?1:-1;
          track.children[i].position.x=s*blend(.146,.068,fitWeight);
          track.children[i].scale.x=blend(1,.48,fitWeight);
          footChannels[i].position.x=s*blend(.146,.068,fitWeight);
          footChannels[i].scale.x=blend(1,.52,fitWeight);
        }
        footDeck.position.set(0,0,track.scale.z);
        footDeck.rotation.x=blend(-angle*.58,-angle,fitWeight);
        const motion=elapsed===null?0:strength;
        rollers.forEach((m,i)=>{m.scale.z=.0725+.003*motion*Math.sin(elapsed*3.5-i*1.1)});
        airbags.forEach((m,i)=>{m.scale.x=.0395+.004*motion*Math.sin(elapsed*2.3-i*.8)});
        const pulse=.86*strength+.14*motion*Math.sin(elapsed*2.2);
        strip.emissiveIntensity=pulse*.92;
        baseGlow.opacity=.26*pulse;
        groundGlow.visible=strength>.002;
        displayMat.color.copy(displayColor.setRGB(.055+.73*strength,.083+.77*strength,.067+.64*strength));
      };
      lounge.userData.massage(0,0,null,0);
      // Leave the route in front of the seat clear in its retracted state.
      object('mahjongMassage',lounge,loungeX+.10,loungeZ,1.40,1.29,[-2.86,loungeZ],[loungeX,1.11,loungeZ]);
      cs(loungeX,loungeZ,1.28,1.20,{opacity:.31});

      const honors=group(root,2.03,2.02,-3.67);
      honors.name='雀神荣誉徽章';
      round(honors,0,0,0,.62,.67,.099,.042,walnut);
      const badgeMat=new T.MeshStandardMaterial({roughness:.32,metalness:.62});
      const badge=cyl(honors,0,.03,.081,.213,.213,.042,badgeMat,48);
      badge.rotation.x=Math.PI/2;
      const badgeCanvas=document.createElement('canvas');
      badgeCanvas.width=badgeCanvas.height=128;
      const ink=badgeCanvas.getContext('2d');
      ink.strokeStyle='#f0d28f';ink.lineWidth=3;
      ink.beginPath();ink.arc(64,64,54,0,Math.PI*2);ink.stroke();
      ink.fillStyle='#f0d28f';ink.font='bold 32px "Microsoft YaHei",sans-serif';
      ink.textAlign='center';ink.textBaseline='middle';ink.fillText('雀神',64,64);
      const crest=mesh(honors,new T.PlaneGeometry(.38,.38),new T.MeshBasicMaterial({
        map:texture(badgeCanvas),transparent:true,depthWrite:false,opacity:.45
      }),0,.03,.104);
      let wonBefore;
      badge.onBeforeRender=()=>{
        const won=Boolean(window.HouseState?.get('achievements')?.mahjongWin);
        if(won===wonBefore)return;
        badgeMat.color.set(won?'#b48a40':'#646051');
        badgeMat.emissive.set(won?'#7a5118':'#000000');
        badgeMat.emissiveIntensity=won?.38:0;
        crest.material.opacity=won?1:.45;
        wonBefore=won;
      };

      greenery('bamboo',-3.85,-2.74,1,.032);
      flora('acorus',{parent:tea,x:.59,y:.994,z:-.13,scale:.78});
    }else if(id==='kitchen'){
      if(window.HouseKitchen?.buildRoom){
        kitchenCtrl=window.HouseKitchen.buildRoom({
          root,object,decor,cs,lamps,flora,ledStrips:roomLedStrips,shades:roomShades,kitchenPreview,
          eastFace:5-kitchenEastWallThickness
        });
      }
    }else if(id==='balcony'){
      // === REDESIGNED OPEN-AIR STARGAZING BALCONY ===
      let houseGlowMat=null;
      if(!balconyPreview){
        houseGlowMat=new T.MeshBasicMaterial({color:'#ffd89c',transparent:true,opacity:.22});
        const southWall = group(root, 0, 0, 4.0);
        if(overview){southWall.userData.overviewWall=3.68;southWall.userData.overviewInward=-1;}
        // Left solid wall section (x: -5.0 .. +0.24)
        box(southWall, -2.38, 1.84, 0, 5.24, 3.68, .22, plaster);
        box(southWall, -2.38, .12, -.12, 5.24, .22, .06, '#c2c4c8');
        // Header above sliding door (x: +0.24 .. +3.54, y: 2.68 .. 3.68)
        box(southWall, 1.89, 3.18, 0, 3.30, 1.00, .22, plaster);
        // Right solid wall section (x: +3.54 .. +5.0)
        box(southWall, 4.27, 1.84, 0, 1.46, 3.68, .22, plaster);
        box(southWall, 4.27, .12, -.12, 1.46, .22, .06, '#c2c4c8');
        // Warm interior glow behind the sliding door so the living room feels cozy inside
        box(southWall, 1.89, 1.34, .16, 3.22, 2.58, .04, houseGlowMat);
        // Warm living-room exterior window on the left half of the house wall
        const extWin = group(southWall, -2.45, 2.02, -.11);
        box(extWin, 0, 0, 0, 2.45, 1.42, .12, '#8b6444');
        box(extWin, 0, 0, -.04, 2.26, 1.24, .03, houseGlowMat);
        box(extWin, 0, 0, -.06, .06, 1.26, .06, '#a37955');
        box(extWin, 0, .06, -.06, 2.28, .05, .06, '#a37955');
        box(extWin, 0, -.76, -.10, 2.62, .10, .24, '#9b724f');
      }
      // Wooden pergola + clear tempered-glass rain canopy extending over doorway & wooden lounger (z: +4.0 .. -2.25)
      const cedar = '#9d6e48', cedarDark = '#7d5638';
      box(root, 0, 3.64, 3.55, 10.4, .16, 1.15, cedarDark);
      for(const px of [-4.82, 4.82]){
        box(root, px, 1.78, -2.15, .14, 3.56, .14, cedarDark);
        box(root, px, 1.78, 3.78, .14, 3.56, .14, cedarDark);
        box(root, px, 3.50, .82, .14, .16, 6.22, cedarDark);
      }
      box(root, 0, 3.50, -2.15, 9.85, .16, .16, cedarDark);
      for(let i = 0; i < 9; i++){
        const rx = -4.2 + i * 1.05;
        const rafter = box(root, rx, 3.58, .85, .075, .11, 6.20, cedar);
        rafter.rotation.x = .028; // gentle forward rainwater slope
      }
      // Clear tinted tempered-glass rain canopy resting cleanly atop the rafters (keeps balcony dry while letting you stargaze!)
      const canopyGlass = new T.MeshStandardMaterial({
        color: '#b8d4e4',
        roughness: .12,
        metalness: .16,
        transparent: true,
        opacity: .20,
        depthWrite: false,
        side: T.DoubleSide,
      });
      const canopy = new T.Mesh(new T.BoxGeometry(10.1, .04, 6.35), canopyGlass);
      canopy.position.set(0, 3.68, .85);
      canopy.rotation.x = .028;
      canopy.raycast = () => {};
      root.add(canopy);
      // Sleek front rain gutter & warm cedar fascia trim
      box(root, 0, 3.57, -2.28, 10.18, .09, .09, '#5e4634');

      // 2. Open scenic wooden railings on North (z=-4), West (x=-5), and East (x=+5) — ZERO solid white walls!
      function openRail(x, z, len, angle){
        const r = group(root, x, 0, z);
        r.rotation.y = angle;
        box(r, 0, .12, 0, len + .12, .24, .18, '#b58d67');
        const posts = Math.max(2, Math.round(len / 2.5));
        for(let i = 0; i <= posts; i++){
          box(r, -len / 2 + i * len / posts, .60, 0, .10, .96, .10, cedarDark);
        }
        const count = Math.floor(len / .34);
        for(let i = 1; i < count; i++){
          box(r, -len / 2 + i * len / count, .62, 0, .036, .82, .036, cedar);
        }
        round(r, 0, 1.07, 0, len + .18, .085, .16, .022, '#b9885c');
      }
      openRail(0, -3.96, 9.9, 0);
      openRail(-4.96, 0, 7.9, Math.PI / 2);
      openRail(4.96, 0, 7.9, -Math.PI / 2);

      // 3. Hanging Warm Edison Fairy String Lights under the sheltered glass pergola
      const fairyBulbs = [], fairyLights = [];
      for(const lz of [-1.75, 1.35]){
        const wirePts = [];
        for(let i = 0; i <= 24; i++){
          const t = i / 24, wx = -4.7 + t * 9.4;
          const sag = .44 * Math.sin(t * Math.PI);
          wirePts.push(new T.Vector3(wx, 3.40 - sag, lz));
        }
        const wire = new T.Mesh(
          new T.TubeGeometry(new T.CatmullRomCurve3(wirePts), 32, .012, 6, false),
          mat('#463a30')
        );
        root.add(wire);
        for(let i = 1; i <= 9; i++){
          const t = i / 10, wx = -4.7 + t * 9.4, sag = .44 * Math.sin(t * Math.PI);
          const bulbMat = new T.MeshBasicMaterial({color:'#ffe4a8', toneMapped:false});
          const bulb = new T.Mesh(geometry('sphere', () => new T.SphereGeometry(1, 16, 12)), bulbMat);
          bulb.scale.set(.048, .064, .048);
          bulb.position.set(wx, 3.30 - sag, lz);
          root.add(bulb);
          fairyBulbs.push(bulb);
        }
        const glow = new T.PointLight('#ffcf84', 0, 11, 1.5);
        glow.position.set(0, 2.75, lz);
        root.add(glow);
        fairyLights.push(glow);
      }

      // 4. Sculpted Nordic Bentwood Rocking Lounger (北欧曲木实木躺椅 — 流畅圆润，彻底告别笨重木架!)
      const loungeWrap = group(root, -1.45, 0, -.95);
      loungeWrap.rotation.y = Math.PI + 0.28; // faces outward toward open North-West sky & Milky Way
      const rockPivot = group(loungeWrap, 0, .03, 0);
      const teak = '#a67449', teakDark = '#7f5332';

      function woodTube(points, radius, color){
        const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
        const m = new T.Mesh(new T.TubeGeometry(curve, 28, radius, 10, false), mat(color));
        m.castShadow = true; m.receiveShadow = true;
        rockPivot.add(m);
        return m;
      }

      // Smooth continuous curved bentwood rocking runners + flowing ergonomic armrests on both sides
      for(const sx of [-.52, .52]){
        // Lower curved rocking arc resting gracefully on the wooden deck
        woodTube([
          [sx, .18, -.92], [sx, .05, -.48], [sx, .02, 0], [sx, .05, .48], [sx, .17, .94]
        ], .032, teakDark);
        // Sweeping Nordic bentwood side frame: rises from front runner -> graceful armrest -> rounded upper back curve
        woodTube([
          [sx, .07, .54], [sx, .40, .58], [sx, .66, .42], [sx, .70, .05], [sx, .72, -.34], [sx, .98, -.54]
        ], .030, teak);
        // Rear support strut smoothly joining runner to backrest base
        woodTube([
          [sx, .07, -.56], [sx, .36, -.44], [sx, .72, -.34]
        ], .026, teakDark);
        // Inner seat rail cleanly supporting the curved slatted cradle
        woodTube([
          [sx * .92, .34, .88], [sx * .92, .44, .42], [sx * .92, .42, -.16], [sx * .92, .74, -.44], [sx * .92, 1.06, -.60]
        ], .024, teak);
      }
      // Smooth rounded top crest bar & decorative vertical wooden backrest spindles (looks refined from behind!)
      woodTube([
        [-.52, .98, -.54], [-.44, 1.09, -.60], [0, 1.13, -.62], [.44, 1.09, -.60], [.52, .98, -.54]
      ], .030, teak);
      woodTube([
        [-.50, .42, -.24], [0, .41, -.26], [.50, .42, -.24]
      ], .024, teakDark);
      for(let i = -3; i <= 3; i++){
        const x = i * .13;
        woodTube([[x, .43, -.26], [x, .78, -.46], [x, 1.09, -.60]], .015, teak);
      }
      // Subtle lower cross stretchers between the two runners
      for(const cz of [-.42, .44]){
        const bar = cyl(rockPivot, 0, .06, cz, .020, .020, 1.02, teakDark);
        bar.rotation.z = Math.PI / 2;
      }

      // Plush, seamless tufted cream-linen lounge cushion (soft rounded pillow segments following the ergonomic curve!)
      const seatCushion = cushion(rockPivot, 0, .49, .14, .92, .16, .76, '#f2e8d5');
      seatCushion.rotation.x = .06;
      const lowerBackCushion = cushion(rockPivot, 0, .68, -.28, .90, .18, .46, '#f0e6d2');
      lowerBackCushion.rotation.x = -.50;
      const upperBackCushion = cushion(rockPivot, 0, .94, -.44, .88, .18, .44, '#f2e8d5');
      upperBackCushion.rotation.x = -.48;
      // Soft cylindrical slate-blue headrest bolster tucked neatly at top of cushion
      const bolster = cyl(rockPivot, 0, 1.06, -.46, .10, .10, .66, '#7a96a8');
      bolster.rotation.z = Math.PI / 2;
      // Extended padded calf/foot rest + neatly folded cozy sage knit throw blanket
      const calfCushion = cushion(rockPivot, 0, .40, .66, .88, .13, .44, '#ede2cd');
      calfCushion.rotation.x = .32;
      const blanket = cushion(rockPivot, .06, .46, .72, .84, .09, .34, '#849f94', -.03);
      blanket.rotation.x = .32;

      loungeWrap.userData.lounger = {
        rockPivot,
        origin: [-1.45, 0, -.95],
        facing: Math.PI + 0.28,
      };
      // Approach cleanly on the OPEN front-right side beside the low footrest/seat (never behind the backrest!)
      object('chair', loungeWrap, -1.45, -.95, 1.38, 2.05, [-.24, -1.55], [-1.45, 1.15, -.95]);
      cs(-1.45, -.95, 1.25, 1.95, { opacity: .28, rotationY: .28 });

      // Small round wooden side table with warm tea & brass lantern right beside the lounger
      const sideTbl = group(root, -2.90, 0, -1.20);
      cyl(sideTbl, 0, .56, 0, .38, .38, .055, teak);
      for(let i = 0; i < 3; i++){
        const a = i * Math.PI * 2 / 3;
        const l = cyl(sideTbl, Math.cos(a) * .22, .28, Math.sin(a) * .22, .028, .024, .56, teakDark);
        l.rotation.z = -Math.cos(a) * .12;
        l.rotation.x = Math.sin(a) * .12;
      }
      // Steaming mug
      cyl(sideTbl, .12, .65, .08, .068, .060, .13, '#f3ebd8');
      cyl(sideTbl, .12, .71, .08, .056, .056, .015, '#c4864b');
      // Brass tabletop lantern with warm night light
      cyl(sideTbl, -.11, .60, -.06, .09, .10, .03, '#b08b57');
      cyl(sideTbl, -.11, .73, -.06, .075, .075, .22, new T.MeshBasicMaterial({color:'#ffe4a6', toneMapped:false}));
      cyl(sideTbl, -.11, .86, -.06, .095, .08, .04, '#b08b57');
      const lanternLight = new T.PointLight('#ffca7a', 1.4, 7, 1.6);
      lanternLight.position.set(-2.90, .92, -1.20);
      root.add(lanternLight);
      lamps.push(lanternLight);
      decor(-2.90, -1.20, .85, .85);
      cs(-2.90, -1.20, .82, .82, { shape: 'round', opacity: .24 });

      const rackX=4.06,rackZ=-1.84;
      const {line,photoFrames}=balconyPhotoRack(root,rackX,rackZ,cedarDark);
      object('line',line,rackX,rackZ,.36,3.95,[3.25,rackZ],[rackX,2.15,rackZ]);

      // 6. Interactive waterable potted plant with delicate small blossoms (never giant spheres!) + watering can
      const waterPlant=balconyHydrangea(root,3.25,-3.05);
      // 14 glistening 3D water droplets that arc from the spout onto the leaves when watering
      const dropGroup = group(waterPlant, 0, 0, 0);
      dropGroup.visible = false;
      const dropMat = new T.MeshBasicMaterial({color: '#9ce0ff', transparent: true, opacity: .88});
      const dropGeo = geometry('water-drop', () => new T.SphereGeometry(.018, 8, 6));
      const drops = [];
      for(let i = 0; i < 14; i++){
        const d = new T.Mesh(dropGeo, dropMat);
        d.scale.set(.8, 1.5, .8);
        d.userData = { offset: i / 14, spreadX: ((i * 37 % 10) / 10 - .5) * .18, spreadZ: ((i * 53 % 10) / 10 - .5) * .18 };
        dropGroup.add(d);
        drops.push(d);
      }
      waterPlant.userData.droplets = dropGroup;
      waterPlant.userData.dropMeshes = drops;
      object('plant', waterPlant, 3.25, -3.05, 1.10, 1.05, [2.16, -2.36], [3.25, 1.10, -3.05]);
      cs(3.25, -3.05, .86, .86, { shape: 'round', opacity: .26 });
      if(!balconyPreview&&!overview){
        cyl(root,2.28,.12,-3.14,.16,.18,.24,cedarDark,18);
        window.HouseStickers?.attach3D({root,id:'balcony',x:2.28,y:.24,z:-3.14,approach:[2.08,-2.32],targets});
      }

      for(const [x,z,scale] of [[-4.15,-3.15,1.30],[-4.20,2.35,1.12]]){
        greenery('palm',x,z,scale);
        cs(x,z,.64*scale,.64*scale,{shape:'round',opacity:.23});
      }

      // Attach 360° Sky Dome, Stars, Shooting Stars & Rain
      const skyCtrl = !overview&&window.HouseBalconySky?.attach(root,fairyBulbs,fairyLights,houseGlowMat,{quiet:balconyPreview}) || null;
      balconyCtrl = { sky: skyCtrl, rockPivot, photoFrames, waterPlant };
    }else if(bath){
      bathCtrl=window.HouseBath.build({root,HM,box,round,mesh,group,cushion,cyl,floorWood,texture,mat,object,decor,targets,lamps,shades:roomShades,cs,flora});
    }else if(id==='hallBath'){
      blogCtrl=window.HouseHallBath.build({root,HM,box,round,group,mesh,cyl,sphere,cushion,object,decor,cs,target,glow,light,flora});
    }
    if(id==='balcony'){
      if(!balconyPreview)slidingDoor('living',balconyEntry.x,balconyEntry.z,Math.PI,[balconyEntry.x,3.14],true);
    }else if(isKitchen){
      if(!kitchenPreview)slidingDoor('living',kitchenEntry.x,kitchenEntry.z,Math.PI,[kitchenEntry.x,3.14],true).preciseArrival=true;
    }
    else if(id!=='living')door(id==='bath'?'bedroom':['bedroom','study','games','studio'].includes(id)?'gallery':'living',1.89,3.80,Math.PI,[1.88,3.14]);
    const sunlight=null;
    if(id!=='balcony')enclosure();
    if(!balconyPreview&&!kitchenPreview&&!overview)window.HouseEnvironment?.collectMaterials(root);
    return {sunlight,root,targets,blocks,skies,lamps,portals,floorHeight,balcony:balconyCtrl,kitchen:kitchenCtrl,mahjong:mahjongCtrl,games:gamesCtrl,bedroom:bedroomCtrl,bath:bathCtrl,blog:blogCtrl,deactivate:bedroomCtrl?.release||blogCtrl?.deactivate,ledStrips:roomLedStrips,shades:roomShades};
  }
  function tankToilet(p,x,z){const o=group(p,x,0,z);box(o,0,.78,-.4,.69,.77,.26,'#e8e4d3');sphere(o,0,.46,.08,.42,.24,.55,'#e6e5d5');cyl(o,0,.22,.00,.26,.32,.41,'#e0ddcc')}
  return {rooms,whale,texture};
})();
