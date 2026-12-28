// Stage 6A · 时光与灵感馆 (Time & Lab · Dreamcore Film Darkroom & Twilight Memory Laboratory)
// Features 3-color-temperature glowing time capsules, spinning brass-horn vinyl gramophone,
// amber darkroom film line & interactive creative coding lab bench, and twilight velvet lounge chair.
window.HouseMemory = (() => {
  const T = THREE;
  const prompts = {
    projector: '🎞️ 打开鲸居创作编年史放映厅',
    capsules: '✨ 开启时间胶囊信件',
    gramophone: '🎵 播放复古黑胶留声机',
    lab: '🧪 体验前端与光影创意小实验',
    memorySeat: '🪑 坐进暮光丝绒单椅',
    lightSwitch: '💡 切换时光馆灯光',
  };

  function build(c) {
    const {
      root, HM, box, round, group, mesh, cyl, sphere, cushion,
      object, decor, cs, areaRug, floorWood, plant,
      canvasMap, glow, light, roomControls, upholsteredSeat, overview,
    } = c;

    const slate = HM.slateMetal('#2b2e3b');
    const darkWalnut = floorWood('#4e3932');
    const brass = HM.champagneGold('#cfa96e');
    const velvet = HM.boucle('#685e82');
    const cream = HM.plasterWall('#e8dfd1');

    const shell = roomControls({
      x: 0.35, w: 2.95, frameColor: '#504c63',
      main: '#ffd9b3', accent: '#f39c58',displayWindow:false,
    });

    const blind=group(root,-2.54,2.99,-3.83);
    const dusk=glow('#d89b77',.68,'blogWindow');
    round(blind,0,0,0,3.63,.73,.10,.034,slate);
    box(blind,0,0,.061,3.47,.55,.023,dusk);
    for(let i=0;i<10;i++){
      const slat=box(blind,0,(i-4.5)*.055,.106,3.51,.034,.082,darkWalnut);
      slat.rotation.x=-.32;
    }
    light(blind,0,-.18,.43,'#ffb37e',.86,.50,4.25,'blogWindow');
    const spill=mesh(blind,new T.PlaneGeometry(3.34,1.3),new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:'varying vec2 beam;void main(){beam=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 beam;void main(){
        float bars=pow(max(0.,cos(beam.x*33.)),9.);
        float fade=smoothstep(0.,.14,beam.x)*(1.-smoothstep(.87,1.,beam.x))*beam.y*beam.y;
        gl_FragColor=vec4(.96,.51,.28,.11*bars*fade);
      }`
    }),0,-.75,.41);
    spill.rotation.x=-.48;spill.castShadow=false;

    const screen=group(root,1.72,0,-3.70);
    const projector=group(root,1.24,0,1.17);
    for(const x of [-1.23,1.23])box(screen,x,3.19,0,.015,.63,.022,slate);
    round(screen,0,2.01,0,2.65,1.57,.082,.029,slate);
    const frameMaps=window.HouseGallery.exhibits.map(exhibit=>canvasMap(560,320,
      (ctx,w,h)=>window.HouseGallery.drawFilm(ctx,w,h,exhibit,!overview),!overview));
    const screenMaterials=frameMaps.map(map=>new T.MeshBasicMaterial({map,color:'#fff4de'}));
    const films=screenMaterials.map(material=>mesh(screen,new T.PlaneGeometry(2.51,1.43),material,0,2.01,.05));
    films.forEach((film,i)=>{film.visible=i===0;film.castShadow=false;film.userData.overviewArtwork=true;});
    screen.userData.key='projector';
    round(projector,0,.48,0,.82,.91,.69,.065,darkWalnut);
    round(projector,0,.95,0,.90,.087,.78,.030,slate);
    round(projector,0,1.15,0,.65,.39,.49,.046,slate);
    for(let i=0;i<6;i++)box(projector,-.24+i*.088,1.26,.252,.039,.019,.011,'#596073');
    cyl(projector,0,1.31,-.30,.091,.112,.24,brass,28).rotation.x=Math.PI/2;
    cyl(projector,0,1.31,-.435,.074,.074,.019,glow('#ffd08d',1.8,'blogTask'),27).rotation.x=Math.PI/2;
    const reels=[];
    for(const [i,z] of [[0,-.19],[1,.24]]){
      const reel=group(projector,0,1.58+(i?-.075:.04),z);
      const radius=i?.228:.271;
      const rim=mesh(reel,new T.TorusGeometry(radius,.024,10,42),brass,0,0,.015);
      rim.rotation.y=Math.PI/2;
      for(let s=0;s<6;s++){
        const arm=box(reel,0,0,0,.034,radius*1.87,.025,brass);arm.rotation.x=s*Math.PI/6;
      }
      cyl(reel,0,0,0,.069,.069,.10,slate,21).rotation.z=Math.PI/2;
      reels.push(reel);
    }
    const lens = new T.Vector3(1.24,1.31,.731),image = new T.Vector3(1.72,2.01,-3.61);
    const axis=image.clone().sub(lens),span=axis.length();
    const beamMat=new T.ShaderMaterial({
      uniforms:{brightness:{value:1},time:{value:0}},transparent:true,depthWrite:false,
      side:T.DoubleSide,blending:T.AdditiveBlending,
      vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 p;uniform float brightness,time;void main(){
        float edge=smoothstep(.01,.19,p.y)*(1.-smoothstep(.64,1.,p.y));
        float ray=.42+.20*sin(p.x*113.+p.y*16.)+.18*cos(p.x*72.-time*.8);
        gl_FragColor=vec4(1.,.62,.27,.17*edge*ray*brightness);
      }`
    });
    if(!overview){
      const middle=lens.clone().lerp(image,.5);
      const beam=mesh(root,new T.CylinderGeometry(1.22,.062,span,40,1,true),beamMat,middle.x,middle.y,middle.z);
      beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());beam.castShadow=false;
    }
    const dust=new T.InstancedMesh(new T.SphereGeometry(.010,5,4),new T.MeshBasicMaterial({color:'#ffd8a4'}),45);
    dust.frustumCulled=false;if(!overview)root.add(dust);else{dust.geometry.dispose();dust.material.dispose();}
    const dot=new T.Object3D();
    function expose(time){
      if(!overview){
        for(let i=0;i<dust.count;i++){
          const f=(i*.119+time*.047)%1,a=i*2.399+time*.24,d=f*(.07+(i%13)*.071);
          dot.position.copy(lens).lerp(image,f);dot.position.x+=d*Math.cos(a);dot.position.y+=d*Math.sin(a);
          dot.updateMatrix();dust.setMatrixAt(i,dot.matrix);
        }
        dust.instanceMatrix.needsUpdate=true;
      }
      const frame=Math.floor(time/7)%films.length;
      films.forEach((film,i)=>{film.visible=i===frame;});
    }
    expose(0);
    object('projector',projector,1.24,1.17,.92,.82,[2.30,1.27],[1.25,1.64,1.17]);
    cs(1.24,1.17,.91,.82,{opacity:.38});

    // =========================================================================
    // 1. THREE-STAGE LUMINOUS TIME CAPSULES PEDESTAL (West-North: -2.55, -2.55)
    // =========================================================================
    const capsuleBase = group(root, -2.55, 0, -2.55);
    round(capsuleBase, 0, 0.44, 0, 2.86, 0.84, 0.84, 0.045, slate);
    round(capsuleBase, 0, 0.89, 0, 2.96, 0.075, 0.92, 0.024, darkWalnut);
    box(capsuleBase, 0, 0.845, 0.435, 2.74, 0.014, 0.018, brass);

    const capsuleSpecs = [
      { x: -0.92, color: '#ffb868', core: '#ffe2a8', label: '第一阶段 · 幼年', labelEn: 'Stage One · Childhood', tagEn: 'Amber sunlight', tag: '琥珀暖阳' },
      { x:  0.00, color: '#7ea8ff', core: '#cfe0ff', label: '第二阶段 · 少年', labelEn: 'Stage Two · Adolescence', tagEn: 'Indigo starlight',  tag: '雾靛星夜' },
      { x:  0.92, color: '#f3DEC0', core: '#fff7ea', label: '寄往未来', labelEn: 'Into the future', tagEn: 'Pearl dawn', tag: '月白晨光' },
    ];
    const floatingCores = [];
    const domeGlass = new T.MeshPhysicalMaterial({
      color: '#dfe8ff', transparent: true, opacity: 0.24,
      roughness: 0.08, metalness: 0.08, depthWrite: false,
    });

    capsuleSpecs.forEach((spec, idx) => {
      const pod = group(capsuleBase, spec.x, 0.93, 0);
      cyl(pod, 0, 0.035, 0, 0.25, 0.28, 0.07, brass, 32);
      const ringGlow = glow(spec.color, 1.35, 'blogAccent');
      cyl(pod, 0, 0.076, 0, 0.21, 0.21, 0.016, ringGlow, 32);

      // Opaque inner memory relic so Dollhouse 360° overview also shows the three distinct colors
      const relicGroup = group(pod, 0, 0.34, 0);
      const relicMat = new T.MeshStandardMaterial({
        color: spec.color, emissive: spec.color, emissiveIntensity: 0.72, roughness: 0.32,
      });
      if (idx === 0) {
        // Childhood star-origami gem
        const gem = mesh(relicGroup, new T.OctahedronGeometry(0.105, 0), relicMat, 0, 0, 0);
        gem.rotation.z = 0.28;
      } else if (idx === 1) {
        // Teenager crescent / Saturn ring memory
        sphere(relicGroup, 0, 0, 0, 0.082, 0.082, 0.082, relicMat);
        const ring = mesh(relicGroup, new T.TorusGeometry(0.125, 0.014, 10, 32), brass, 0, 0, 0);
        ring.rotation.x = 1.12; ring.rotation.y = 0.35;
      } else {
        // Moonlit pearl compass-hourglass
        cyl(relicGroup, 0, 0.045, 0, 0.016, 0.078, 0.09, relicMat, 20);
        cyl(relicGroup, 0, -0.045, 0, 0.078, 0.016, 0.09, relicMat, 20);
        mesh(relicGroup, new T.TorusGeometry(0.105, 0.011, 10, 28), brass, 0, 0, 0);
      }

      // 3 orbiting micro-motes inside each capsule
      const motes = [];
      for (let m = 0; m < 3; m++) {
        const mote = sphere(pod, 0, 0.32, 0, 0.016, 0.016, 0.016,
          new T.MeshBasicMaterial({ color: spec.core, toneMapped: false }));
        motes.push(mote);
      }
      floatingCores.push({ relicGroup, motes, phase: idx * 2.1, mat: relicMat });

      // Glass cylinder + hemisphere cap + brass crown
      pod.scale.set(1.25,1.42,1.25);
      const glassCyl = cyl(pod, 0, 0.34, 0, 0.215, 0.215, 0.50, domeGlass, 28);
      glassCyl.castShadow = false;
      const cap = mesh(pod, new T.SphereGeometry(0.215, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), domeGlass, 0, 0.59, 0);
      cap.castShadow = false;
      cyl(pod, 0, 0.60, 0, 0.055, 0.07, 0.035, brass, 20);

      // Engraved brass nameplate
      const plateTex = canvasMap(256, 96, (ctx, w, h) => {
        ctx.fillStyle = '#252634'; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#cfa96e'; ctx.lineWidth = 4; ctx.strokeRect(4, 4, w - 8, h - 8);
        ctx.fillStyle = spec.core; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(HouseI18n.pick(spec.label,spec.labelEn), w / 2, 40, w-18);
        ctx.fillStyle = '#d9cbb8'; ctx.font = '20px "Microsoft YaHei", sans-serif';
        ctx.fillText(HouseI18n.pick(spec.tag,spec.tagEn), w / 2, 72);
      },true);
      const plate = mesh(pod, new T.PlaneGeometry(0.42, 0.15), new T.MeshBasicMaterial({ map: plateTex }), 0, -0.19, 0.432);
      plate.castShadow = false;
    });

    light(capsuleBase, 0, 1.72, 0.25, '#ffd4a6', 1.6, 3.6, 4.2, 'blogAccent');
    object('capsules', capsuleBase, -2.55, -2.55, 3.02, 0.98, [-2.35, -1.36], [-2.55, 1.52, -2.55]);
    cs(-2.55, -2.55, 2.98, 0.94, { opacity: 0.34 });

    // =========================================================================
    // 2. VINTAGE BRASS-HORN VINYL GRAMOPHONE & RECORD CABINET (East: 3.58, -1.45)
    // =========================================================================
    const gramophone = group(root, 3.58, 0, -1.45);
    gramophone.rotation.y = -Math.PI / 2 + 0.18;
    round(gramophone, 0, 0.46, 0, 1.18, 0.86, 0.78, 0.04, darkWalnut);
    round(gramophone, 0, 0.91, 0, 1.26, 0.07, 0.84, 0.022, slate);

    // Colorful vertical vinyl LP sleeves stored in the open shelf niche
    box(gramophone, 0, 0.42, 0.06, 0.98, 0.52, 0.68, '#1e1f29');
    const sleeveColors = ['#c96b55', '#547a8c', '#d4a359', '#6e5c85', '#4f7363', '#b88456', '#7d5260'];
    for (let i = 0; i < 11; i++) {
      round(gramophone, -0.38 + i * 0.076, 0.40, 0.12, 0.048, 0.44, 0.52, 0.008, sleeveColors[i % sleeveColors.length]);
    }

    // Turntable plinth + spinning black vinyl record + gold center label
    const plinth = group(gramophone, -0.06, 0.95, 0);
    round(plinth, 0, 0.055, 0, 0.64, 0.11, 0.58, 0.028, darkWalnut);
    cyl(plinth, 0, 0.12, 0, 0.245, 0.25, 0.022, brass, 36);
    const vinylDisc = group(plinth, 0, 0.136, 0);
    const vinylTex = canvasMap(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#15161c'; ctx.fillRect(0, 0, w, h);
      for (let r = 42; r < 122; r += 5) {
        ctx.strokeStyle = r % 10 === 0 ? 'rgba(255,255,255,0.11)' : 'rgba(255,255,255,0.04)';
        ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(128, 128, r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#d69e5c'; ctx.beginPath(); ctx.arc(128, 128, 36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#231f20'; ctx.beginPath(); ctx.arc(128, 128, 6, 0, Math.PI * 2); ctx.fill();
    });
    cyl(vinylDisc, 0, 0, 0, 0.23, 0.23, 0.010, new T.MeshStandardMaterial({ map: vinylTex, roughness: 0.28 }), 36);

    // Tonearm & classic flared brass morning-glory horn
    cyl(plinth, 0.23, 0.16, -0.18, 0.032, 0.040, 0.11, brass, 16);
    const arm = box(plinth, 0.13, 0.20, -0.07, 0.018, 0.016, 0.28, brass);
    arm.rotation.y = 0.54;

    const hornBracket = group(plinth, 0.02, 0.18, -0.24);
    cyl(hornBracket, 0, 0.16, 0, 0.024, 0.032, 0.34, brass, 16);
    const hornProfile = [
      [0.022, 0.00], [0.032, 0.10], [0.055, 0.22],
      [0.105, 0.34], [0.195, 0.46], [0.305, 0.55], [0.335, 0.57],
    ].map(([r, y]) => new T.Vector2(r, y));
    const hornGeo = new T.LatheGeometry(hornProfile, 28);
    const hornMesh = mesh(hornBracket, hornGeo, brass, 0, 0.31, 0.02);
    hornMesh.rotation.x = 1.18;
    hornMesh.rotation.z = -0.16;

    object('gramophone', gramophone, 3.58, -1.45, 1.05, 1.34, [2.36, -1.35], [3.48, 1.46, -1.45]);
    cs(3.58, -1.45, 1.02, 1.30, { opacity: 0.33 });

    // =========================================================================
    // 3. DARKROOM AMBER FILM LINE & CREATIVE CODING LAB BENCH (West: -4.08, 0.88)
    // =========================================================================
    const lab = group(root, -4.12, 0, 0.88);
    lab.rotation.y = Math.PI / 2;
    for (const lx of [-1.08, 1.08]) for (const lz of [-0.36, 0.36]) {
      round(lab, lx, 0.48, lz, 0.08, 0.96, 0.08, 0.02, slate);
    }
    round(lab, 0, 0.98, 0, 2.48, 0.09, 0.92, 0.03, darkWalnut);
    // Glowing interactive flow-field canvas monitor on the bench
    const screenStand = group(lab, -0.32, 1.03, -0.12);
    round(screenStand, 0, 0.02, 0, 0.36, 0.03, 0.24, 0.01, slate);
    box(screenStand, 0, 0.18, -0.05, 0.06, 0.32, 0.04, slate);
    const flowTex = canvasMap(320, 200, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#17192c'); grad.addColorStop(1, '#263859');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
      const colors = ['#7ce7ff', '#ffb86c', '#b592ff', '#7af0c6'];
      for (let s = 0; s < 26; s++) {
        ctx.strokeStyle = colors[s % colors.length];
        ctx.lineWidth = 2; ctx.globalAlpha = 0.78;
        ctx.beginPath();
        let px = (s * 37) % w, py = 22 + ((s * 53) % (h - 44));
        ctx.moveTo(px, py);
        for (let k = 0; k < 14; k++) {
          const ang = Math.sin(px * 0.018) * 0.9 + Math.cos(py * 0.022) * 0.7;
          px += Math.cos(ang) * 14; py += Math.sin(ang) * 11;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#eef4ff'; ctx.font = 'bold 16px sans-serif';
      ctx.fillText(HouseI18n.pick('鲸居暗房 · 流场与光影实验','Whale House Lab · Flow and Light'), 18, 28, w-33);
    },true);
    round(screenStand, 0, 0.38, 0, 0.96, 0.58, 0.045, 0.02, slate);
    mesh(screenStand, new T.PlaneGeometry(0.88, 0.50),
      new T.MeshBasicMaterial({ map: flowTex }), 0, 0.38, 0.026);
    const second=group(lab,.67,1.05,-.11);second.rotation.y=-.18;
    round(second,0,.018,0,.39,.028,.28,.012,slate);
    box(second,0,.18,0,.056,.31,.045,slate);
    round(second,0,.40,0,.91,.56,.055,.024,slate);
    const lightMap=canvasMap(400,238,(ctx,w,h)=>{
      ctx.fillStyle='#252638';ctx.fillRect(0,0,w,h);
      for(let i=0;i<3;i++){
        const x=87+i*114,y=125,r=37,g=ctx.createRadialGradient(x-13,y-19,2,x,y,r);
        g.addColorStop(0,['#ffc78d','#cfdeff','#cffff1'][i]);g.addColorStop(1,'#404353');
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,6.284);ctx.fill();
      }
      ctx.fillStyle='#f4edda';ctx.font='600 19px sans-serif';
      ctx.fillText(HouseI18n.pick('粗糙度 · 金属度 · 色温','Roughness · Metalness · Light'),36,50,w-67);
    },true);
    mesh(second,new T.PlaneGeometry(.84,.49),new T.MeshBasicMaterial({map:lightMap}),0,.40,.032).castShadow=false;

    // Darkroom developing tray + glowing amber safelight & hanging film prints above the bench
    round(lab, 0.68, 1.05, 0.06, 0.56, 0.055, 0.42, 0.016, cream);
    box(lab, 0.68, 1.072, 0.06, 0.48, 0.015, 0.34, '#4c6582');

    const safeLamp = glow('#ff8b3d', 1.45, 'blogAccent');
    box(lab, 0, 2.38, -0.32, 2.26, 0.032, 0.04, slate);
    cyl(lab, 0, 2.31, -0.26, 0.14, 0.19, 0.12, safeLamp, 20);
    light(lab, 0, 2.18, -0.10, '#ff9852', 1.2, 2.9, 3.8, 'blogAccent');

    // Suspended film clothesline with 4 softly swaying exposed film prints
    box(lab, 0, 1.96, -0.28, 2.20, 0.012, 0.012, brass);
    const filmFrames = [];
    const artIds = ['house', 'sun', 'land', 'whale'];
    for (let i = 0; i < 4; i++) {
      const fx = -0.78 + i * 0.52;
      const clip = group(lab, fx, 1.95, -0.26);
      box(clip, 0, -0.02, 0, 0.026, 0.06, 0.024, brass);
      round(clip, 0, -0.21, 0, 0.34, 0.38, 0.014, 0.006, '#f4ead8');
      if (typeof window.houseArt === 'function') {
        mesh(clip, new T.PlaneGeometry(0.28, 0.28),
          new T.MeshBasicMaterial({ map: c.texture(window.houseArt(artIds[i])) }), 0, -0.19, 0.010);
      }
      filmFrames.push(clip);
    }

    object('lab', lab, -4.12, 0.88, 1.04, 2.54, [-2.86, 0.88], [-4.02, 1.48, 0.88]);
    cs(-4.12, 0.88, 1.02, 2.50, { opacity: 0.34 });

    // =========================================================================
    // 4. TWILIGHT VELVET LOUNGE CHAIR & RUG (-0.82, 1.32)
    // =========================================================================
    areaRug(root, -0.95, 0.72, 3.85, 2.65, '#4b4860', '#70688c');
    const chair = upholsteredSeat({
      key: 'memorySeat', x: -0.82, z: 1.32,
      pad: velvet, frame: slate, back: '#574e70',
      facing: .27, approach: [.20, 1.96], exhibitSeat:true,
    });
    decor(-0.82, 1.32, 0.88, 0.86);
    plant('lunaria',3.95, -3.10, 1.24);

    function update(time, dt, reduced) {
      shell.update(time, dt, reduced);
      if (reduced) return;
      expose(time);beamMat.uniforms.time.value=time;
      reels.forEach((reel,i)=>{reel.rotation.x=time*(i?1.78:1.32);});
      // Gentle levitation & mote orbit inside the 3 time capsules
      for (const item of floatingCores) {
        const w = time * 1.35 + item.phase;
        item.relicGroup.position.y = 0.34 + Math.sin(w) * 0.028;
        item.relicGroup.rotation.y += dt * 0.55;
        item.mat.emissiveIntensity = 0.62 + 0.24 * Math.sin(w * 1.3);
        item.motes.forEach((mote, k) => {
          const a = time * (1.1 + k * 0.35) + k * 2.1 + item.phase;
          mote.position.set(Math.cos(a) * 0.13, 0.34 + Math.sin(a * 1.4) * 0.11, Math.sin(a) * 0.13);
        });
      }
      // Smooth continuous vinyl record spin (faster when vinyl melody is active!)
      const vinylOn = Boolean(window.HouseAudio?.vinylTrack);
      vinylDisc.rotation.y += dt * (vinylOn ? 2.4 : 0.45);
      // Subtle darkroom film print breeze
      filmFrames.forEach((f, i) => {
        f.rotation.z = Math.sin(time * 1.15 + i * 1.3) * 0.032;
        f.rotation.x = Math.cos(time * 0.92 + i * 0.9) * 0.024;
      });
    }

    return { ...shell, update, prompts, chair,setLight(mode){
      shell.setLight(mode);
      beamMat.uniforms.brightness.value=mode==='off'?.20:mode==='ambient'?1.14:.86;
    },setWeather(weather){
      shell.setWeather(weather);
      dusk.emissive.set(weather==='starry'?'#706080':weather==='rain'?'#b29da4':'#d89b77');
    } };
  }

  return { build, prompts };
})();
