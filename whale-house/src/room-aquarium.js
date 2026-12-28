// Stage 6B · 星空水族馆 (Starlit Aquarium · Deep-Sea Blue Whale Panorama & Wish Drift-Bottle Pool)
// Features animated 3D mother & calf bioluminescent blue whales, drifting jellyfish, rising bubbles,
// floor caustic light projection, wish drift-bottle tide pool, brass telescope + 5-sticker constellation pedestal.
window.HouseAquarium = (() => {
  const T = THREE;
  const prompts = {
    tank: '🐋 观赏深海蓝鲸水幕与命名手记',
    jellyColumn: '🪼 观赏水母柱与深海知识星图',
    bottlesPool: '🍾 许愿漂流瓶池与心愿清单',
    telescope: '🔭 观鲸望远镜与五鲸贴纸星盘',
    aquariumSeat: '🪑 坐下来静静看蓝鲸游过',
    'sticker-aquarium': '✨ 拾取隐藏小鲸鱼贴纸 · 深海之鲸',
    lightSwitch: '💡 切换水族馆灯光',
  };

  function buildSculptedWhale(groupFn, sphereFn, cylFn, meshFn, scale = 1, aurora = false) {
    const root = new T.Group();
    const bodyMat = new T.MeshStandardMaterial({
      color: aurora ? '#5ec8f8' : '#2d7fb8',
      emissive: aurora ? '#38a8e8' : '#154b78',
      emissiveIntensity: 0.52,
      roughness: 0.36,
      metalness: 0.12,
    });
    const bellyMat = new T.MeshStandardMaterial({
      color: '#bfeaff',
      emissive: '#7ad8ff',
      emissiveIntensity: 0.45,
      roughness: 0.42,
    });
    const eyeMat = new T.MeshBasicMaterial({ color: '#fff6d6', toneMapped: false });

    // Torso & sleek rostrum head
    const torso = new T.Mesh(new T.SphereGeometry(0.42, 24, 18), bodyMat);
    torso.scale.set(1.85, 0.78, 0.82);
    root.add(torso);

    const belly = new T.Mesh(new T.SphereGeometry(0.36, 20, 14), bellyMat);
    belly.scale.set(1.62, 0.52, 0.68);
    belly.position.set(0.08, -0.11, 0);
    root.add(belly);

    // Eyes
    for (const side of [-1, 1]) {
      const eye = new T.Mesh(new T.SphereGeometry(0.026, 10, 8), eyeMat);
      eye.position.set(0.46, 0.02, side * 0.27);
      root.add(eye);
      // Graceful pectoral flippers
      const fin = new T.Mesh(new T.SphereGeometry(0.18, 14, 10), bodyMat);
      fin.scale.set(0.65, 0.14, 1.55);
      fin.position.set(0.06, -0.14, side * 0.36);
      fin.rotation.y = -side * 0.38;
      fin.rotation.x = side * 0.24;
      root.add(fin);
    }

    // Articulated tail peduncle + twin flukes
    const tailPivot = new T.Group();
    tailPivot.position.set(-0.62, 0.01, 0);
    root.add(tailPivot);

    const peduncle = new T.Mesh(new T.SphereGeometry(0.24, 16, 12), bodyMat);
    peduncle.scale.set(1.75, 0.55, 0.52);
    peduncle.position.set(-0.22, 0, 0);
    tailPivot.add(peduncle);

    const flukePivot = new T.Group();
    flukePivot.position.set(-0.54, 0, 0);
    tailPivot.add(flukePivot);
    for (const side of [-1, 1]) {
      const fluke = new T.Mesh(new T.SphereGeometry(0.19, 14, 10), bellyMat);
      fluke.scale.set(0.85, 0.12, 1.45);
      fluke.position.set(-0.08, 0, side * 0.19);
      fluke.rotation.y = side * 0.42;
      flukePivot.add(fluke);
    }

    root.scale.setScalar(scale);
    root.userData = { tailPivot, flukePivot, bodyMat, bellyMat };
    return root;
  }

  function build(c) {
    const {
      root, HM, box, round, group, mesh, cyl, sphere, cushion,
      object, decor, cs, areaRug,
      canvasMap, glow, light, roomControls, upholsteredSeat, target, overview,
    } = c;

    const deepSlate = HM.slateMetal('#182a3a');
    const abyssWall = HM.plasterWall('#0d2740');
    const brass = HM.champagneGold('#d2b074');
    const oceanPad = HM.boucle('#2a5574');

    const shell = roomControls({
      x: 3.18, w: 2.25, frameColor: '#1f3e56',
      main: '#8ad8ff', accent: '#3cc2f2',displayWindow:false,
    });

    // =========================================================================
    // 1. PANORAMIC DEEP-SEA BLUE WHALE AQUARIUM WALL (North-West: -1.30, -3.36)
    // =========================================================================
    const tank = group(root, -1.30, 0, -3.19);
    // Outer architectural frame & opaque abyss backdrop (visible in Dollhouse 360°!)
    round(tank, 0, 1.62, -0.34, 5.76, 3.08, 0.16, 0.04, deepSlate);
    box(tank, 0, 1.62, -0.24, 5.52, 2.82, 0.08, abyssWall);
    for(const y of [.15,3.10])round(tank,0,y,.29,5.82,y<1?.30:.18,1.60,.034,deepSlate);
    for (const sx of [-2.82, 2.82]) box(tank, sx, 1.62, .29, 0.16, 2.84, 1.56, deepSlate);

    // Painted deep-ocean volumetric light-ray backdrop
    const oceanTex = canvasMap(768, 384, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#16527c');
      g.addColorStop(0.45, '#0e3658');
      g.addColorStop(1, '#071b2e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 7; i++) {
        const rx = 60 + i * 105;
        const ray = ctx.createLinearGradient(rx, 0, rx + 55, h * 0.88);
        ray.addColorStop(0, 'rgba(148, 232, 255, 0.24)');
        ray.addColorStop(1, 'rgba(148, 232, 255, 0)');
        ctx.fillStyle = ray;
        ctx.beginPath();
        ctx.moveTo(rx, 0); ctx.lineTo(rx + 46, 0);
        ctx.lineTo(rx + 125, h); ctx.lineTo(rx + 36, h);
        ctx.closePath(); ctx.fill();
      }
    });
    mesh(tank, new T.PlaneGeometry(5.46, 2.74), new T.MeshBasicMaterial({ map: oceanTex }), 0, 1.62, -0.19);
    const oceanColor=new T.MeshBasicMaterial({map:oceanTex});
    const returnTank=group(root,-4.69,0,-2.22);
    returnTank.rotation.y=Math.PI/2;
    box(returnTank,0,1.63,-.22,2.31,2.76,.105,deepSlate);
    mesh(returnTank,new T.PlaneGeometry(2.25,2.68),oceanColor,0,1.63,-.161);
    for(const y of [.16,3.10])round(returnTank,0,y,.12,2.42,.24,.76,.031,deepSlate);
    decor(-4.59,-2.22,.66,2.46);

    const viewShader=new T.ShaderMaterial({
      uniforms:{clock:{value:0}},
      vertexShader:'varying vec2 p; void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`
        varying vec2 p;
        uniform float clock;
        void main(){
          vec2 q=p-vec2(.5);
          float ribbons=pow(max(0.,sin(22.*p.y+4.*sin(p.x*8.+clock*.5)+clock)),14.);
          float sparkle=pow(max(0.,sin(p.x*183.+p.y*78.)*sin(p.y*146.-p.x*67.)),23.);
          vec2 fish=vec2(fract(p.x+clock*.09)-.50,p.y-.43-.09*sin(clock*.4));
          float silhouette=1.-smoothstep(.63,1.,length(fish*vec2(29.,74.)));
          silhouette=max(silhouette,(1.-smoothstep(.045,.065,abs(fish.x+.037)))*(1.-smoothstep(.008,.014,abs(fish.y))));
          vec3 deep=mix(vec3(.015,.047,.11),vec3(.045,.39,.50),max(0.,1.-length(q)*1.55));
          vec3 col=(deep+vec3(.05,.35,.43)*ribbons+vec3(.32,.56,.70)*sparkle)*(1.-.82*silhouette);
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }`,side:T.DoubleSide
    });
    if(!overview){
      const arc=mesh(root,new T.CylinderGeometry(3.9,3.9,3.24,52,1,true,-.62,1.24),viewShader,0,-.55,-.68);
      arc.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(
        new T.Vector3(0,0,1),new T.Vector3(1,0,0),new T.Vector3(0,1,0)));
      arc.castShadow=false;
    }
    for(const [z,y] of [[-.25,2.18],[1.40,2.19]]){
      const port=group(root,4.87,y,z);port.rotation.y=-Math.PI/2;
      mesh(port,new T.CircleGeometry(.43,48),viewShader,0,0,0);
      mesh(port,new T.TorusGeometry(.435,.067,12,48),brass,0,0,.025);
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5;sphere(port,Math.cos(a)*.451,Math.sin(a)*.451,.081,.019,.019,.013,deepSlate);
      }
    }

    // Glowing cyan water strips top & bottom + reef rocks & swaying sea kelp
    const cyanGlow = glow('#4ad4ff', 1.45, 'blogAccent');
    box(tank, 0, 2.98, 0.12, 5.44, 0.025, 0.04, cyanGlow);
    box(tank, 0, 0.31, 0.22, 5.44, 0.022, 0.03, cyanGlow);

    const reefColors = ['#1f4f6e', '#286485', '#3b7d9c', '#2a5a75'];
    for (const [rx, rz, rw, rh] of [[-2.15, -0.04, 0.62, 0.28], [-1.55, 0.06, 0.42, 0.22], [1.75, -0.02, 0.68, 0.31], [2.28, 0.08, 0.44, 0.20]]) {
      sphere(tank, rx, 0.32 + rh * 0.35, rz, rw * 0.5, rh, 0.26, reefColors[Math.abs(Math.round(rx * 3)) % 4]);
    }
    const kelps = [];
    for (let k = 0; k < 8; k++) {
      const kx = -2.35 + k * 0.66 + (k % 2) * 0.15;
      const h = 0.62 + (k % 3) * 0.28;
      const strand = group(tank, kx, 0.30, -0.08 + (k % 2) * 0.12);
      const blade = round(strand, 0, h / 2, 0, 0.07, h, 0.025, 0.01, k % 2 ? '#2b8a7e' : '#356f88');
      kelps.push({ strand, blade, phase: k * 0.9 });
    }

    // Mother Blue Whale + Baby Calf swimming inside the panoramic tank
    const motherWhale = buildSculptedWhale(group, sphere, cyl, mesh, 0.88, false);
    motherWhale.position.set(-0.45, 1.78, 0.04);
    tank.add(motherWhale);

    const babyWhale = buildSculptedWhale(group, sphere, cyl, mesh, 0.46, true);
    babyWhale.position.set(-1.15, 1.38, 0.12);
    tank.add(babyWhale);

    const fishForm=new T.Shape();
    fishForm.moveTo(.16,0);fishForm.quadraticCurveTo(.04,.075,-.105,.012);
    fishForm.lineTo(-.17,.050);fishForm.lineTo(-.16,-.058);fishForm.lineTo(-.10,-.01);
    fishForm.quadraticCurveTo(.04,-.066,.16,0);
    const school=new T.InstancedMesh(new T.ShapeGeometry(fishForm),new T.MeshBasicMaterial({
      color:'#b4edff',side:T.DoubleSide
    }),56);
    school.name='silver-blue fish school';school.frustumCulled=false;tank.add(school);
    const dummy=new T.Object3D();
    function fishSchool(time){
      for(let i=0;i<school.count;i++){
        const a=time*(.58+(i%4)*.019)+i*.61;
        const band=Math.floor(i/14);
        dummy.position.set(Math.cos(a)*(1.95+band*.10),.91+band*.31+Math.sin(a*1.3+i)*.13,.45+Math.sin(a)*.32);
        dummy.scale.setScalar(.23+(i%6)*.040);
        dummy.rotation.set(0,Math.atan2(-Math.cos(a)*.36,-Math.sin(a)*2),Math.sin(a)*.08);
        dummy.updateMatrix();school.setMatrixAt(i,dummy.matrix);
      }
      school.instanceMatrix.needsUpdate=true;
    }
    fishSchool(0);
    for(let i=0;i<17;i++){
      const x=(i<8?-2.32:1.55)+(i%8)*.14,y=.39+(i%4)*.048,z=.32+(i%3)*.14;
      const coral=group(tank,x,y,z);
      const tone=['#ad677e','#8198cc','#3a9a9b','#bd896f'][i%4];
      for(const side of [-1,0,1]){
        const twig=cyl(coral,side*.033,.13,0,.012,.025,.23+(i%3)*.045,tone,7);
        twig.rotation.z=side*.43;
        sphere(coral,side*.075,.255+(i%3)*.015,0,.027,.033,.026,tone);
      }
    }

    // 3 Bioluminescent Jellyfish pulsing gently
    const jellies = [];
    const jellyColors = ['#8ae8ff', '#c29eff', '#7cf5d4'];
    const tower=group(root,4.05,0,-2.65);
    for(const y of [.14,3.14]){
      cyl(tower,0,y,0,.58,.61,.22,deepSlate,40);
      cyl(tower,0,y+.115,0,.53,.53,.017,glow(y<1?'#6e9aff':'#b49bff',1.08,'blogAccent'),40);
    }
    const tubeMat=HM.archGlass('#95b1ff',.20,false);
    cyl(tower,0,1.65,0,.54,.54,2.90,tubeMat,48).castShadow=false;
    cyl(tower,0,1.64,-.12,.32,.32,2.82,new T.MeshStandardMaterial({
      color:'#162543',emissive:'#3c2b75',emissiveIntensity:.50,roughness:.6
    }),32);
    object('jellyColumn',tower,4.05,-2.65,1.23,1.23,[4.19,-1.48],[4.05,1.75,-2.65]);
    cs(4.05,-2.65,1.24,1.24,{shape:'round'});
    light(tower,0,1.82,.32,'#ae9cff',1.5,2.8,4,'blogAccent');
    for (let j = 0; j < 12; j++) {
      const inTower=j>=6;
      const jg = inTower?group(tower,((j%3)-1)*.21,.43+(j-6)*.43,.31):group(tank,-2.10+j*.79,1.31+(j%3)*.44,.25);
      if(inTower)jg.scale.setScalar(.88+(j%3)*.18);
      const jMat = new T.MeshStandardMaterial({
        color: jellyColors[j%3], emissive: jellyColors[j%3], emissiveIntensity: 0.85,
        transparent: true, opacity: 0.74, roughness: 0.2,depthWrite:false,side:T.DoubleSide
      });
      const bell = mesh(jg, new T.SphereGeometry(0.11, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), jMat, 0, 0, 0);
      for (let t = 0; t < 4; t++) {
        const ta = (t / 4) * Math.PI * 2;
        cyl(jg, Math.cos(ta) * 0.045, -0.11, Math.sin(ta) * 0.045, 0.005, 0.003, 0.20, jMat, 6);
      }
      jellies.push({ jg, bell, baseY: jg.position.y, baseX: jg.position.x, phase: j * 2.2 });
    }

    // One instanced mesh for the rising streams.
    const bubbleMat = new T.MeshBasicMaterial({ color: '#c8f4ff', transparent: true, opacity: 0.62 });
    const bubbleGeo = new T.SphereGeometry(0.022, 8, 6);
    const bubbles = new T.InstancedMesh(bubbleGeo,bubbleMat,84);
    bubbles.frustumCulled=false;tank.add(bubbles);
    function rise(time){
      for(let i=0;i<bubbles.count;i++){
        const y=.36+(i*.47+time*(.29+(i%5)*.084))%2.50;
        dummy.position.set(-2.43+(i%11)*.48+Math.sin(time*1.8+i)*.075,y,.24+(i%4)*.13);
        dummy.scale.setScalar(.31+(i%7)*.118);dummy.rotation.set(0,0,0);
        dummy.updateMatrix();bubbles.setMatrixAt(i,dummy.matrix);
      }
      bubbles.instanceMatrix.needsUpdate=true;
    }
    rise(0);

    // Front panoramic curved-feel crystal glass pane
    const tankGlass = new T.MeshPhysicalMaterial({
      color: '#a8e6ff', transparent: true, opacity: 0.16,
      roughness: 0.06, metalness: 0.10, depthWrite: false,
    });
    const curved=new T.PlaneGeometry(5.48,2.74,40,1),curveVerts=curved.attributes.position;
    for(let i=0;i<curveVerts.count;i++)curveVerts.setZ(i,.20*(1-(curveVerts.getX(i)/2.74)**2));
    curved.computeVertexNormals();
    const glassPane = mesh(tank,curved,tankGlass,0,1.62,.92);
    glassPane.castShadow = false;
    box(returnTank,0,1.63,.49,2.24,2.68,.026,tankGlass).castShadow=false;

    // 5/5 Sticker Finale Golden-Cyan Aurora Halo above the whale tank
    const auroraHalo = group(tank, 0, 2.68, 0.08);
    const auroraMat = new T.MeshBasicMaterial({
      color: '#ffe082', transparent: true, opacity: 0.0, toneMapped: false,
    });
    const auroraRing = mesh(auroraHalo, new T.TorusGeometry(1.15, 0.022, 10, 64), auroraMat, 0, 0, 0);
    auroraRing.rotation.x = Math.PI / 2 - 0.22;
    const roomAurora=group(root,0,2.98,.06);
    for(let n=0;n<3;n++){
      const hoop=mesh(roomAurora,new T.TorusGeometry(2.13+n*.36,.009,6,82),auroraMat,0,n*.11,0);
      hoop.rotation.set(Math.PI/2,.10*n,.17*n);
    }

    const finale=group(root,0,0,0);
    finale.visible=false;
    const guardian=buildSculptedWhale(group,sphere,cyl,mesh,1.42,true);
    guardian.userData.bodyMat.color.set('#66bcef');
    guardian.userData.bellyMat.color.set('#ffda86');
    guardian.userData.bellyMat.emissive.set('#cc9e42');
    finale.add(guardian);
    const ribbons=[];
    for(const [i,tone] of ['#69ebff','#ffdb87'].entries()){
      const cloth=new T.PlaneGeometry(8.7,1.48,48,7);
      const mat=new T.ShaderMaterial({
        uniforms:{clock:{value:0},tint:{value:new T.Color(tone)},layer:{value:i},fade:{value:0}},
        side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
        vertexShader:
          'uniform float clock,layer;varying vec2 v;void main(){v=uv;vec3 p=position;p.z+=sin(p.x*1.6+clock*.7+layer)*.59+cos(p.x*.9-clock*.31)*.37;p.y+=sin(p.x*.94+clock*.83)*.22;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
        fragmentShader:
          'uniform float clock,fade;uniform vec3 tint;varying vec2 v;void main(){float h=.17+sin(v.x*13.+clock*.8)*.075;float band=exp(-6.*abs(v.y-h));float curtain=(.59+.41*sin(v.x*150.+sin(v.x*12.+clock)*4.))*(1.-smoothstep(.38,1.,v.y));float edge=smoothstep(.0,.11,v.x)*(1.-smoothstep(.89,1.,v.x));gl_FragColor=vec4(tint,edge*fade*(band*.56+curtain*.22));}'
      });
      const curtain=mesh(finale,cloth,mat,.05,2.77-i*.24,-2.16+i*.78);
      curtain.frustumCulled=false;ribbons.push(mat);
    }
    const trails=window.HouseStickers.ITEMS.map((item,i)=>{
      const points=new T.BufferGeometry(),positions=new Float32Array(69*3);
      points.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
      const mat=new T.LineBasicMaterial({color:item.color,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
      const line=new T.Line(points,mat);line.frustumCulled=false;finale.add(line);
      const heart=sphere(finale,0,0,0,.048,.048,.048,new T.MeshBasicMaterial({color:item.color,toneMapped:false}));
      return {points,positions,mat,heart,i};
    });
    const starsGeo=new T.BufferGeometry(),starPos=new Float32Array(212*3);
    starsGeo.setAttribute('position',new T.BufferAttribute(starPos,3).setUsage(T.DynamicDrawUsage));
    const starMat=new T.ShaderMaterial({
      uniforms:{fade:{value:0}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
      vertexShader:'varying float f;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(23./(-p.z),1.,10.);f=clamp(position.y*.59,.1,1.);}',
      fragmentShader:'uniform float fade;varying float f;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.72,.29,(1.-smoothstep(.03,.5,r))*f*fade);}'
    });
    const goldenDust=new T.Points(starsGeo,starMat);goldenDust.frustumCulled=false;finale.add(goldenDust);
    const finaleJellies=Array.from({length:13},(_,i)=>{
      const jelly=group(finale,0,0,0),glow=new T.MeshBasicMaterial({color:i%3===0?'#84e1ff':'#ffce70',transparent:true,opacity:.67,depthWrite:false});
      const dome=mesh(jelly,new T.SphereGeometry(.082,13,9,0,Math.PI*2,0,Math.PI/2),glow,0,0,0);
      for(let j=0;j<5;j++){
        const a=j*Math.PI*.4;
        const tentacle=cyl(jelly,Math.sin(a)*.044,-.066,Math.cos(a)*.044,.004,.001,.131,glow,5);
        tentacle.rotation.x=Math.cos(a)*.22;tentacle.rotation.z=Math.sin(a)*.22;
      }
      return {jelly,dome,i};
    });
    let finaleStart=0,finaleRunning=false;
    function runFinale(flag,time=0){
      finaleStart=time;finaleRunning=finale.visible=flag;
    }
    function updateFinale(time,reduced){
      if(!finaleRunning)return;
      const elapsed=Math.max(0,time-finaleStart),motion=reduced?3:elapsed;
      const ease=T.MathUtils.smoothstep(elapsed,.5,2.8),a=motion*.63;
      guardian.position.set(Math.sin(a)*2.5,1.43+.75*Math.max(0,Math.sin(a-1)),Math.cos(a)*.65-.67);
      guardian.rotation.y=Math.atan2(Math.sin(a)*.65,Math.cos(a)*2.5);
      guardian.rotation.z=Math.sin(a-1.6)*.18;
      guardian.userData.tailPivot.rotation.z=Math.sin(motion*3.1)*.28;
      guardian.userData.flukePivot.rotation.z=Math.cos(motion*3.1)*.22;
      ribbons.forEach(mat=>{mat.uniforms.clock.value=motion;mat.uniforms.fade.value=ease;});
      for(const {points,positions,mat,heart,i} of trails){
        const turn=i*Math.PI*.4+motion*.23;
        for(let j=0;j<69;j++){
          const u=j/68,angle=turn+u*3.9;
          const radius=(1-u)*3.1+.08;
          positions.set([Math.cos(angle)*radius,2.55-u*.56+Math.sin(angle)*.29,Math.sin(angle)*radius-.7],j*3);
        }
        points.attributes.position.needsUpdate=true;
        mat.opacity=ease*(.33+.27*Math.sin(motion*1.6+i)**2);
        heart.position.fromArray(positions,Math.round((.03+.94*((motion*.48+i*.199)%1))*68)*3);
      }
      for(let i=0;i<212;i++){
        const phase=(i*.382+motion*.24)%1;
        starPos.set([Math.sin(i*12.32+phase*1.76)*(1+(i%21)*.17),.16+phase*3.15,-.7+Math.cos(i*2.39+phase)*1.8],i*3);
      }
      starsGeo.attributes.position.needsUpdate=true;starMat.uniforms.fade.value=ease;
      for(const {jelly,dome,i} of finaleJellies){
        const angle=i*2.399+motion*.31;
        jelly.position.set(Math.cos(angle)*(1.3+i*.14),.74+((i*.31+motion*.12)%1)*2.12,-.79+Math.sin(angle)*(1.18+i*.033));
        dome.scale.y=.74+.25*Math.sin(motion*2+i);
      }
    }

    light(tank, -1.2, 1.9, 0.85, '#4cc9f0', 2.4, 4.8, 6.8, 'blogMain');
    light(tank, 1.2, 1.7, 0.85, '#38a3d8', 1.8, 3.8, 6.0, 'blogAccent');
    object('tank', tank, -1.30, -2.91, 5.84, 1.72, [-1.20, -1.47], [-1.30, 1.65, -2.14]);
    cs(-1.30, -2.91, 5.80, 1.70, { opacity: 0.38 });

    // Animated floor water-caustic light projection
    const causticMat = new T.ShaderMaterial({
      uniforms:{clock:{value:0},level:{value:1}},
      transparent:true,blending:T.AdditiveBlending,depthWrite:false,
      vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`
        varying vec2 p;
        uniform float clock,level;
        void main(){
          vec2 q=p*vec2(40.,29.);
          q+=vec2(1.2*sin(q.y*.52+clock*.43),1.4*sin(q.x*.37-clock*.35));
          float a=abs(sin(q.x+sin(q.y*.67))*sin(q.y-cos(q.x*.32)));
          float b=abs(sin(dot(q,vec2(.68,.79))-clock*.46)*cos(q.y*.84+q.x*.27));
          float network=pow(1.-a,21.)*.36+pow(1.-b,25.)*.24;
          float edge=1.-smoothstep(.20,.65,length((p-.5)*vec2(1.37,1.18)));
          gl_FragColor=vec4(.13,.68,.86,network*edge*level);
        }`
    });
    const causticPlane = mesh(root,new T.PlaneGeometry(9.6,6.9),causticMat,0,.039,-.29);
    causticPlane.rotation.x = -Math.PI / 2;
    causticPlane.castShadow = false;

    // =========================================================================
    // 2. BIOLUMINESCENT WISH DRIFT-BOTTLE TIDE POOL (West-South: -3.35, 1.25)
    // =========================================================================
    const pool = group(root, -3.35, 0, 1.25);
    cyl(pool, 0, 0.19, 0, 1.12, 1.20, 0.38, deepSlate, 40);
    cyl(pool, 0, 0.385, 0, 1.14, 1.14, 0.035, '#274963', 40);
    const poolWaterMat = new T.MeshStandardMaterial({
      color: '#134e6f', emissive: '#1e7ca6', emissiveIntensity: 0.58, roughness: 0.16,
    });
    cyl(pool, 0, 0.36, 0, 0.98, 0.98, 0.04, poolWaterMat, 36);

    // Floating glowing drift bottles inside the pool
    const driftBottles = [];
    const bottleColors=['#7ce8ff','#ffd480','#9cf6d4','#a7a6ff','#ffb87a','#ffe699'];
    const bottleGroups=overview?5:18;
    for(let idx=0;idx<bottleGroups;idx++){
      const theta=idx*2.39996,radius=.17+.15*Math.sqrt(idx),bx=Math.cos(theta)*radius,bz=Math.sin(theta)*radius;
      const scrollCol=bottleColors[idx%bottleColors.length];
      const bWrap = group(pool, bx, 0.39, bz);
      bWrap.rotation.set(0.32, idx * 1.1, Math.PI / 2 - 0.28);
      const bGlass = new T.MeshStandardMaterial({
        color: '#bfefff', emissive: scrollCol, emissiveIntensity: 0.42,
        transparent: true, opacity: 0.72, roughness: 0.15,
      });
      cyl(bWrap, 0, 0, 0, 0.048, 0.048, 0.18, bGlass, 14);
      cyl(bWrap, 0, 0.11, 0, 0.022, 0.038, 0.055, bGlass, 12);
      cyl(bWrap, 0, 0.145, 0, 0.024, 0.022, 0.025, '#a87c4f', 10);
      // Glowing wish scroll rolled inside
      cyl(bWrap, 0, 0, 0, 0.024, 0.024, 0.12,
        new T.MeshBasicMaterial({ color: scrollCol, toneMapped: false }), 10);
      driftBottles.push({ bWrap, baseY: 0.39, phase: idx * 1.05 });
    }
    function syncBottles(){
      const count=(HouseState.get('driftWishes')?.length||0)+(window.HouseMessages?.bottleCount||0);
      driftBottles.forEach((b,i)=>{b.bWrap.visible=i<Math.min(driftBottles.length,3+count);});
    }
    syncBottles();
    if(!overview) {
      const stop=HouseState.on('driftWishes',syncBottles);
      window.addEventListener('whale-bottles',syncBottles);
      poolWaterMat.addEventListener('dispose',()=>{
        stop();window.removeEventListener('whale-bottles',syncBottles);
      });
    }
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9;
      const rock=mesh(pool,new T.DodecahedronGeometry(.108+(i%3)*.023,0),
        i%4===0?cyanGlow:deepSlate,Math.cos(a)*1.05,.43,Math.sin(a)*1.05);
      rock.scale.set(1.3,.63,.9);rock.rotation.y=a;
    }

    light(pool, 0, 0.85, 0, '#5cd6ff', 1.1, 2.5, 3.4, 'blogAccent');
    object('bottlesPool', pool, -3.35, 1.25, 2.38, 2.38, [-1.61, 1.25], [-3.35, 0.62, 1.25]);
    cs(-3.35, 1.25, 2.36, 2.36, { shape: 'round', opacity: 0.34 });

    // Hidden Whale Sticker #5 ("深海之鲸") perched on the tide-pool rim!
    if (window.HouseStickers?.attach3D) {
      window.HouseStickers.attach3D({
        root, id: 'aquarium', x: -2.28, y: 0.43, z: 1.56,
        approach: [-1.57, 1.56], target,
      });
    }

    // =========================================================================
    // 3. BRASS TELESCOPE & 5-STICKER CONSTELLATION PEDESTAL (East: 2.75, -1.35)
    // =========================================================================
    const tele = group(root, 2.75, 0, -1.35);
    // Tripod brass legs
    for (let i = 0; i < 3; i++) {
      const a = i * (Math.PI * 2 / 3) + 0.35;
      const leg = cyl(tele, Math.cos(a) * 0.24, 0.54, Math.sin(a) * 0.24, 0.018, 0.014, 1.12, brass, 12);
      leg.rotation.z = -Math.cos(a) * 0.24;
      leg.rotation.x = Math.sin(a) * 0.24;
    }
    cyl(tele, 0, 1.08, 0, 0.045, 0.055, 0.14, deepSlate, 18);
    const barrel = group(tele, 0, 1.20, 0);
    barrel.rotation.y = 0.72; // aimed toward the panoramic whale tank
    barrel.rotation.x = -0.14;
    cyl(barrel, 0, 0, -0.18, 0.068, 0.052, 0.52, brass, 24).rotation.x = Math.PI / 2;
    cyl(barrel, 0, 0, 0.14, 0.046, 0.036, 0.26, deepSlate, 20).rotation.x = Math.PI / 2;
    cyl(barrel, 0, 0, -0.45, 0.074, 0.072, 0.04, deepSlate, 24).rotation.x = Math.PI / 2;

    // 5-Whale Sticker Constellation Ring right beside the telescope base
    const starDisk = group(tele, -0.52, 0, 0.38);
    cyl(starDisk, 0, 0.44, 0, 0.32, 0.36, 0.88, deepSlate, 28);
    cyl(starDisk, 0, 0.89, 0, 0.35, 0.35, 0.03, brass, 32);
    const stickerGems = [];
    for (let s = 0; s < 5; s++) {
      const sa = (s / 5) * Math.PI * 2 - Math.PI / 2;
      const gMat = new T.MeshStandardMaterial({
        color: '#2b4358', emissive: '#5ce1ff', emissiveIntensity: 0.08, roughness: 0.25,
      });
      const gem = mesh(starDisk, new T.OctahedronGeometry(0.046, 0), gMat,
        Math.cos(sa) * 0.20, 0.94, Math.sin(sa) * 0.20);
      stickerGems.push(gem);
    }

    object('telescope', tele, 2.75, -1.35, 1.35, 1.18, [1.46, -1.18], [2.62, 1.30, -1.35]);
    cs(2.75, -1.35, 1.26, 1.12, { shape: 'round', opacity: 0.30 });

    // =========================================================================
    // 4. DEEP-SEA VIEWING BENCH (-0.75, -0.35) FACING THE WHALE TANK
    // =========================================================================
    areaRug(root, -0.85, -0.75, 4.10, 2.40, '#16324a', '#2c6288');
    const seatX=-1.07,seatZ=-.25;
    const chair = upholsteredSeat({
      key: 'aquariumSeat', x: seatX, z: seatZ,
      pad: oceanPad, frame: deepSlate, back: '#214866',
      facing: Math.PI, approach: [1.33, -0.27],benchWidth:2.35,
    });
    for(const side of [-1,1]){
      const wing=group(chair,side*1.16,0,.09);wing.rotation.y=-side*.28;
      round(wing,side*.25,.26,0,.53,.39,.75,.050,deepSlate);
      cushion(wing,side*.25,.551,.015,.54,.154,.72,oceanPad);
      box(wing,side*.25,.118,.37,.49,.021,.028,cyanGlow);
    }
    decor(seatX,seatZ,3.38,1.04);
    cs(seatX,seatZ,3.45,.93,{opacity:.38});

    c.plant('coral',-4.28,1.65,1.4);

    // Live world-space whale position tracker for character gaze following!
    const whaleWorldPos = [-1.30, 1.78, -3.32];
    let lastStickerCount = -1;

    function syncStickerConstellation() {
      const list = window.HouseState?.get('stickers') || [];
      if (list.length === lastStickerCount) return;
      lastStickerCount = list.length;
      stickerGems.forEach((gem, idx) => {
        const lit = idx < list.length;
        gem.material.color.set(lit ? (list.length >= 5 ? '#ffd978' : '#74e8ff') : '#294054');
        gem.material.emissive.set(lit ? (list.length >= 5 ? '#ffbe42' : '#40c9ff') : '#102436');
        gem.material.emissiveIntensity = lit ? 1.15 : 0.08;
      });
      auroraMat.opacity = list.length >= 5 ? 0.72 : 0.0;
      roomAurora.visible=list.length>=5;
    }
    syncStickerConstellation();

    function update(time, dt, reduced) {
      shell.update(time, dt, reduced);
      syncStickerConstellation();
      window.HouseStickers?.update3D(root, time, reduced);
      updateFinale(time,reduced);
      if (reduced) return;
      fishSchool(time);rise(time);
      viewShader.uniforms.clock.value=time;
      causticMat.uniforms.clock.value=time;

      // Graceful figure-arc swimming motion for Mother & Baby Blue Whales
      const cycle = time * 0.34;
      const mx = Math.sin(cycle) * 1.65;
      const my = 1.74 + Math.sin(time * 0.72) * 0.16;
      const dir = Math.cos(cycle) >= 0 ? 1 : -1;
      // Smooth heading flip near the edges of the panoramic tank
      const targetYaw = dir > 0 ? 0.08 : Math.PI - 0.08;
      motherWhale.position.set(mx, my, .53 + Math.cos(cycle) * .09);
      motherWhale.rotation.y = T.MathUtils.damp(motherWhale.rotation.y, targetYaw, 3.2, dt);
      motherWhale.rotation.z = Math.sin(time * 0.72) * 0.06;
      motherWhale.userData.tailPivot.rotation.y = Math.sin(time * 2.4) * 0.22;
      motherWhale.userData.flukePivot.rotation.y = Math.sin(time * 2.4 - 0.6) * 0.28;

      // Baby whale follows closely behind & slightly below mother
      const bx = T.MathUtils.clamp(mx - dir * 0.72, -2.05, 2.05);
      const by = my - 0.38 + Math.sin(time * 1.1 + 0.8) * 0.09;
      babyWhale.position.set(bx, by, .64);
      babyWhale.rotation.y = motherWhale.rotation.y;
      babyWhale.userData.tailPivot.rotation.y = Math.sin(time * 3.2 + 0.5) * 0.26;
      babyWhale.userData.flukePivot.rotation.y = Math.sin(time * 3.2 - 0.2) * 0.32;

      whaleWorldPos[0] = -1.30 + mx;
      whaleWorldPos[1] = my;
      whaleWorldPos[2] = -2.66;

      // Jellyfish pulse, rising bubbles, swaying kelp, caustic drift & bobbing wish bottles
      for (const j of jellies) {
        const p = time * 1.5 + j.phase;
        j.jg.position.x=j.baseX+Math.sin(p*.55)*.047;
        j.jg.position.y = j.baseY + Math.sin(p) * 0.14;
        j.bell.scale.set(1 + Math.sin(p * 2) * 0.08, 1 - Math.sin(p * 2) * 0.09, 1 + Math.sin(p * 2) * 0.08);
      }
      for (const k of kelps) {
        k.strand.rotation.z = Math.sin(time * 1.2 + k.phase) * 0.08;
      }

      for (const db of driftBottles) {
        db.bWrap.position.y = db.baseY + Math.sin(time * 1.6 + db.phase) * 0.015;
        db.bWrap.rotation.z = Math.PI / 2 - 0.28 + Math.sin(time * 1.1 + db.phase) * 0.05;
      }
      stickerGems.forEach((gem, idx) => {
        gem.rotation.y = time * 1.2 + idx * 0.8;
      });
      if (lastStickerCount >= 5) {
        auroraRing.rotation.z = time * 0.45;
        roomAurora.rotation.y=time*.19;
        auroraMat.opacity = 0.58 + 0.22 * Math.sin(time * 1.8);
      }
    }

    return { ...shell, update, prompts, chair,runFinale, whalePos: whaleWorldPos,setLight(mode){
      shell.setLight(mode);causticMat.uniforms.level.value=mode==='off'?.37:mode==='ambient'?.76:1;
    } };
  }

  return { build, prompts };
})();
