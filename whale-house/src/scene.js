window.createHouseScene = function createHouseScene(canvas, pinLayer, onVisit, onStateChange, {roomJump, quickRoute, initialActor}) {
  const T=THREE, renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=0.95;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.setClearColor(0,0);
  window.HouseEnvironment?.init(renderer);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.035,65);
  const dollhouse=HouseDollhouse.create(canvas,document.getElementById('dollhouse-labels'),roomJump);
  const roomGuide=HouseRoomGuide.create(document.getElementById('room-guide'),select,quickRoute);
  let overview=false, guideVisible=HouseState.get('guideLabels')!==false;
  const light=new T.DirectionalLight('#ffe7bd',2.08),ambient=new T.HemisphereLight('#fff3df','#c3b398',2.15);
  light.position.set(-2,12,8);light.castShadow=true;light.shadow.mapSize.set(2048,2048);
  Object.assign(light.shadow.camera,{left:-10.5,right:10.5,top:10.5,bottom:-10.5,far:35});light.shadow.normalBias=.020;light.shadow.bias=-.00015;
  scene.add(light,ambient);
  const floorShadow=new T.Mesh(new T.PlaneGeometry(100,100),new T.ShadowMaterial({opacity:.13}));floorShadow.rotation.x=-Math.PI/2;floorShadow.position.y=-.46;floorShadow.receiveShadow=true;scene.add(floorShadow);
  let character=initialActor;
  scene.add(character);
  let requestedForm=character.userData.form;
  const avatars=new Map([[requestedForm,character]]);
  const pendingLoads=new Map();
  function isRealChibi(form){return form==='child-happy'||form==='teen-melancholy'}
  const wrapAngle=value=>Math.atan2(Math.sin(value),Math.cos(value));
  function prepareActor(actor){
    actor.scale.setScalar(1);
    window.HouseEnvironment?.protectCharacter(actor,.06);
    HouseTripoChibiLoader.setExpression(actor,'normal');
    HouseTripoChibiLoader.animate(actor,0,false,0);
    HouseOutfits.apply(actor,HouseState.get('outfit'));
    photograph(actor);
  }
  async function switchForm(form){
    // Old links and cached selections may refer to a retired avatar.
    if(!isRealChibi(form))form='child-happy';
    requestedForm=form;
    if(form===character.userData.form)return;
    if(!avatars.has(form)){
      try {
        if(!pendingLoads.has(form)){
          const loader=HouseTripoChibiLoader.create(form);
          pendingLoads.set(form,loader);
        }
        avatars.set(form,await pendingLoads.get(form));
      } catch(error) {
        pendingLoads.delete(form);
        if(requestedForm===form)throw error;
        return;
      }
    }
    if(requestedForm!==form||form===character.userData.form)return;
    const next=avatars.get(form);
    next.position.copy(character.position);next.rotation.copy(character.rotation);
    if(action?.sofaSeat?.kind==='bed'){stop();next.position.copy(character.position);next.rotation.copy(character.rotation);}
    turnTargetYaw=next.rotation.y;angularVelocity=0;largeTurnActive=false;
    next.visible=character.visible;
    next.userData.rig.body.rotation.x=0;
    HouseOutfits.prepareReach(character,false);
    scene.remove(character);character=next;scene.add(next);
    resetWalkSpeed();
    prepareActor(next);
    if(sofaSitting){
      const sp=seatPose(form,sofaSitting.sofaSeat);
      next.position.set(sp.x,sp.y,sp.z);
      next.rotation.y=sofaSitting.sofaSeat.facing;
      turnTargetYaw=next.rotation.y;
      if(sofaSitting.sofaSeat.kind==='bed')placeBed(next,sp,sofaSitting.phoneRoll||0);
      if(sofaSitting.sofaSeat.kind==='massage')updateMassage(sofaSitting,sofaSitting.massageStrength,1);
    }
    if(lounging){
      const pos=placeOnLounger(lounging.lounger,1,lounging.lounger.rockPivot.rotation.x);
      next.position.set(pos.x,pos.y,pos.z);
      next.rotation.y=lounging.lounger.facing;
      turnTargetYaw=next.rotation.y;
      next.userData.rig.body.rotation.x=pos.recline;
    }
    HouseTripoChibiLoader.animate(next,reduced?0:seconds,false,seated,{reclining:lounging?1:0,...seatAnimation(next)});
    if(lounging)next.userData.rig.body.rotation.x=placeOnLounger(lounging.lounger,1,lounging.lounger.rockPivot.rotation.x).recline;
    updateSeatAccessories();
    if(!sofaSitting&&!lounging&&!action?.sofaSeat)plantFeet();
    cameraView(0,true);
  }
  const windowFill=new T.PointLight('#ffdaaa',1,13,1);
  windowFill.position.set(6.8,2.7,3.2);scene.add(windowFill);
  const pixels=new Uint8Array(64*64*4);
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const r=Math.hypot((x-31.5)/31.5,(y-31.5)/31.5);
    pixels.set([255,255,255,Math.round(255*Math.max(0,1-r*r)**3)],4*(64*y+x));
  }
  const shadowMap=new T.DataTexture(pixels,64,64);shadowMap.magFilter=T.LinearFilter;shadowMap.needsUpdate=true;
  const sole=new T.Vector3(),footPlane=new T.PlaneGeometry(.28,.34);
  const contacts=character.userData.rig.legs.map(()=>{
    const patch=new T.Mesh(footPlane,new T.MeshBasicMaterial({map:shadowMap,color:'#453124',transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
    patch.rotation.x=-Math.PI/2;patch.renderOrder=2;scene.add(patch);return patch;
  });
  function ground(x,z){
    const level=model.level||0;
    const rug=level===0&&model.root.userData.rugs?.some(r=>Math.abs(x-r.x)<r.w/2&&Math.abs(z-r.z)<r.d/2);
    return level+(rug ? .066 : model.floorHeight??.032);
  }
  function plantFeet(){
    const rig=character.userData.rig;
    if(!resting&&!action&&!sofaSitting){
      character.position.y=ground(character.position.x,character.position.z);
    }
    contacts.forEach((patch,i)=>{
      const leg=rig.legs[i];
      leg.localToWorld(sole.set(0,0,0));
      const y=ground(sole.x,sole.z);
      patch.position.set(sole.x,y+.002,sole.z);patch.rotation.z=character.rotation.y;
      patch.visible=character.visible&&seated<.1&&Math.abs(sole.y-y)<.14;
      patch.material.opacity=.42*(1-T.MathUtils.smoothstep(sole.y-y,.015,.14));
    });
  }
  let seated=0;
  const marker=new T.Mesh(new T.RingGeometry(.12,.18,28),new T.MeshBasicMaterial({color:'#698878',transparent:true,opacity:.82,side:T.DoubleSide}));
  marker.rotation.x=-Math.PI/2;marker.visible=false;scene.add(marker);
  const pivot=new T.Vector3(),desired=new T.Vector3(),aim=new T.Vector3(),direction=new T.Vector3(),cameraHit=new T.Vector3();
  const obstruction=new T.Raycaster(),keys=new Set();
  obstruction.camera=camera;
  let yaw=0,pitch=.17,preset=0,drag=null,boom=4.2,crossing=false,doorGuard=null;
  let facingExit=null,exitDwell=0;
  function resetPointer(){
    const id=drag?.id;
    drag=null;crossing=false;
    if(id!==undefined&&canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id);
  }
  const offsets=[Math.PI,Math.PI/2,0];
  let finaleView=null;
  const director=window.HouseCameraDirector?.create()||null;
  const charActions=window.HouseCharacterActions?.create()||null;
  function cameraView(dt,snap=false){
    if(finaleView){
      const mix=reduced||snap?1:1-Math.exp(-dt*2.25);
      camera.position.lerp(finaleView.camera,mix);finaleView.look.lerp(finaleView.aim,mix);
      camera.lookAt(finaleView.look);camera.updateMatrixWorld();character.visible=false;return;
    }
    const eyeLevel=(character.userData.config?.eyeLevel??.84);
    const viewState={yaw,pitch};
    const shot=!drag&&director?director.step(dt,viewState):null;
    if(shot){yaw=viewState.yaw;pitch=viewState.pitch}
    const lying=(sofaSitting||action)?.sofaSeat?.kind==='bed';
    pivot.copy(character.position);pivot.y+=lying?.28:eyeLevel;
    if(shot?.pivotOffset)pivot.add(shot.pivotOffset);
    // Raise the seated view above the avatar so the wall stays readable after closing the résumé.
    const wallView=activeRoom==='resume'&&(!shot||shot.returning)&&(sofaSitting||action)?.sofaSeat?seated:0;
    pivot.y+=wallView*.95;
    // One continuous bedside shot. Track the turn before making space for the feed.
    const phonePhase=lying&&shot&&!shot.returning?(sofaSitting?.phoneRoll||0):0;
    const follow=T.MathUtils.smoothstep(phonePhase,0,.65);
    const reading=T.MathUtils.smoothstep(phonePhase,.72,1);
    const narrow=window.innerWidth<=760;
    // Orbit into profile as the handset rises. Keep the director's angles
    // untouched so releasing the phone follows exactly the same arc back.
    const profile=T.MathUtils.smoothstep(phonePhase,.26,.93);
    const viewYaw=yaw-.43*profile,viewPitch=pitch-.27*profile;
    const bedsideBoom=1.74;
    if(follow){
      pivot.y+=follow*(.17);
      pivot.z+=follow*.12;
      pivot.x-=follow*(.09);
      const halfHeight=bedsideBoom*Math.tan(T.MathUtils.degToRad(camera.fov/2));
      const offset=narrow?0:reading*Math.max(0,halfHeight*camera.aspect*Math.min(.36,396/window.innerWidth)-.21);
      pivot.x+=offset*Math.cos(viewYaw);
      pivot.z-=offset*Math.sin(viewYaw);
      if(narrow)pivot.y-=reading*.23*halfHeight;
    }
    const shoulder=(camera.aspect<.85?.16:.28)*(1-wallView);
    pivot.x+=shoulder*Math.cos(viewYaw);pivot.z-=shoulder*Math.sin(viewYaw);
    direction.set(Math.sin(viewYaw)*Math.cos(viewPitch),Math.sin(viewPitch),Math.cos(viewYaw)*Math.cos(viewPitch));
    let distance=shot&&!shot.returning?shot.boom:(camera.aspect<.85?4.85:4.55);
    if(follow)distance=T.MathUtils.lerp(distance,bedsideBoom,follow);
    if(wallView)distance=T.MathUtils.lerp(distance,camera.aspect<.85?4.55:2.85,wallView);
    obstruction.set(pivot,direction);obstruction.far=distance+.16;
    // The bedside framing target can lie inside a fold of the duvet. Only ignore
    // the first part of this elevated, directed ray; keep distant walls solid.
    obstruction.near=lying&&shot&&!shot.returning&&pitch>.38?.74:0;
    const nearest=obstruction.intersectObject(model.root,true)[0];
    obstruction.near=0;
    if(nearest)distance=Math.max(.18,Math.min(distance,nearest.distance-.17));
    const kitchenVolume=model.living?.kitchenCameraVolume;
    if(kitchenVolume&&!kitchenVolume.containsPoint(pivot)&&obstruction.ray.intersectBox(kitchenVolume,cameraHit)){
      distance=Math.max(.035,Math.min(distance,pivot.distanceTo(cameraHit)-.17));
    }
    boom=snap||distance<boom?distance:T.MathUtils.lerp(boom,distance,1-Math.exp(-dt*3));
    desired.copy(pivot).addScaledVector(direction,boom);
    camera.position.copy(desired);
    aim.copy(pivot).addScaledVector(direction,-.80);
    // Keep the near edge of the contact shadow inside the lower 84% of the
    // frame even when furniture forces the camera closer to the character.
    const reach=.30,footDepth=boom+eyeLevel*Math.sin(pitch)-reach*Math.cos(pitch);
    const footDrop=eyeLevel*Math.cos(pitch)+reach*Math.sin(pitch);
    const limit=Math.atan((.76)*Math.tan(T.MathUtils.degToRad(camera.fov/2)));
    const correction=lying?0:Math.max(0,Math.atan2(footDrop,footDepth)-limit);
    aim.y-=(boom+.80)*Math.cos(pitch)*(Math.tan(pitch+correction)-Math.tan(pitch));
    camera.lookAt(aim);camera.updateMatrixWorld();
    character.visible=distance>.69;
    drawPins();
  }
  function cycleView(){
    preset=(preset+1)%offsets.length;yaw=character.rotation.y+offsets[preset];return ['背后','侧面','正面'][preset];
  }
  const ray=new T.Raycaster(),pointer=new T.Vector2(),floorPlane=new T.Plane(new T.Vector3(0,1,0),-.055),hit=new T.Vector3();
  const roomCache=window.HouseResourceManager?.create(3)||null;
  const rooms=new Map(),positions=new Map(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let model,activeRoom='',nav,path=[],pending=null,action=null,lightMode='live',sparkleGain=1,sparkleTarget=1,balconySkyMode=window.HouseState?.get('weather')||'auto',activeWeather='day',showDoors=false,frame=0,previous=0,lastDraw=0,seconds=0;
  const indoorLightModes=['on','ambient','off'];
  const independentLightKeys={mahjong:'mahjongLight',games:'gamesLight',bedroom:'bedroomLight',bath:'bathLight',
    hallBath:'hallBathLight',study:'studyLight',studio:'studioLight',resume:'resumeLight',memory:'memoryLight',aquarium:'aquariumLight'};
  const lightSettings=Object.fromEntries(['indoorLight',...Object.values(independentLightKeys)].map(key=>{
    const saved=window.HouseState?.get(key);
    return [key,indoorLightModes.includes(saved)?saved:'on'];
  }));
  const roomLightKey=()=>independentLightKeys[activeRoom]||'indoorLight';
  const roomLightMode=()=>lightSettings[roomLightKey()];
  const indoorLightMeta={on:{label:'全开',icon:'💡',toast:'💡 室内灯光：全开（主灯 + 壁灯 + 灯带）'},ambient:{label:'氛围光',icon:'🕯️',toast:'🕯️ 室内灯光：氛围光（水晶微光 + 壁灯 + 柔光灯带）'},off:{label:'关灯',icon:'🌙',toast:'🌙 室内灯光：已关灯（仅留自然光与夜色）'}};
  function roleScale(role,mode){
    if(role==='bathWindow'||role==='blogWindow'||role==='kitchenWindow')return 1;
    if(mode==='on')return 1;
    if(role==='bathMain')return 0;
    if(role==='bathAccent')return mode==='ambient'?.72:0;
    if(role==='blogMain')return 0;
    if(role==='blogAccent'||role==='blogTask')return mode==='ambient'?.78:0;
    if(role==='bedside')return mode==='ambient'?.82:0;
    if(role==='bedroomMain')return 0;
    if(mode==='ambient')return role==='main'?.22:role==='chandelier'?.35:role==='dining'?.42:role==='sconce'?.62:role==='tv'?.75:.82;
    return role==='tv'?.15:0;
  }
  let resting=null,lounging=null,sofaSitting=null,cameraGoal=null,appearance='',portraitData='',portraitTexture=null;
  let chatBridge=null;
  const headProj=new T.Vector3();
  let pathSpeed=0,pathRemaining=0,turnTargetYaw=0,angularVelocity=0,lastAngularAcceleration=0,largeTurnActive=false;
  const keyVelocity=new T.Vector2(),keyTarget=new T.Vector2(),keyDelta=new T.Vector2();
  function resetWalkSpeed(){pathSpeed=0;keyVelocity.set(0,0);keyTarget.set(0,0)}
  function setTurnTarget(x,z){if(Math.hypot(x,z)>.0001)turnTargetYaw=Math.atan2(x,z)}
  function turnTuning(form){
    if(form==='child-happy')return {speed:4.6,accel:10,response:10};
    if(form==='teen-melancholy')return {speed:1.35,accel:2.4,response:3.2};
    return {speed:3.2,accel:7,response:7};
  }
  function updateFacing(dt,form){
    const tuning=turnTuning(form),error=wrapAngle(turnTargetYaw-character.rotation.y);
    // Keep gentle tracking for small corrections, but pivot promptly on reversal.
    if(form==='teen-melancholy'&&Math.abs(error)>.7){
      tuning.speed=3.25;tuning.accel=9;tuning.response=7;
    }
    const started=Math.abs(error)>.20&&!largeTurnActive;
    if(Math.abs(error)<.10)largeTurnActive=false;
    else if(Math.abs(error)>.20)largeTurnActive=true;
    // Critically-damped braking cap guarantees crisp turns with mathematically zero overshoot/drift!
    const stopCap=Math.sqrt(2*tuning.accel*Math.abs(error));
    const speedCap=Math.min(tuning.speed,stopCap);
    const desired=Math.sign(error)*Math.min(Math.abs(error)*tuning.response,speedCap);
    const acceleration=T.MathUtils.clamp((desired-angularVelocity)*tuning.response,-tuning.accel,tuning.accel);
    angularVelocity+=acceleration*dt;
    let delta=angularVelocity*dt;
    if(Math.sign(error)===Math.sign(delta)&&Math.abs(delta)>Math.abs(error)){
      delta=error;angularVelocity=0;
    }
    character.rotation.y+=delta;
    lastAngularAcceleration=acceleration;
    return {turnDelta:delta,turnError:error,angularVelocity,angularAcceleration:acceleration,turnStarted:started};
  }

  // Persistent shared gallery portrait canvas so living-room & bedroom wall frames live-sync with the active character!
  const portraitCanvas=document.createElement('canvas');portraitCanvas.width=560;portraitCanvas.height=360;
  portraitTexture=HouseModels.texture(portraitCanvas);
  portraitTexture.userData={shared:true};
  // Save the first standing pose per rig, independent of wardrobe visibility. Replaying
  // these transforms for one render avoids capturing a seated pose, a blink or a turn.
  const standingPoses=new WeakMap();
  const fittingCanvas=document.createElement('canvas');
  fittingCanvas.width=512;fittingCanvas.height=720;
  const photoScene=new T.Scene(),keyLight=new T.DirectionalLight('#fff5e6',2.1);
  keyLight.position.set(-1.6,3.2,3.5);
  photoScene.add(new T.HemisphereLight('#fbfcff','#e4d9dc',1.95),keyLight);
  function recordPose(subject){
    const records=[];
    subject.traverse(node=>{
      // The lining is resized by outfit selection, independent of the standing pose.
      if(node.name==='Safety Petticoat Cap')return;
      // Walking reads root yaw directly. Quaternion -> XYZ can replace a turn
      // past 90 degrees with an equivalent pose carrying half-turns on X and Z.
      const rotation=node===subject?node.rotation:node.quaternion;
      records.push([node,node.position.clone(),rotation.clone(),node.scale.clone(),
        node.morphTargetInfluences?.slice()]);
    });
    return ()=>{
      for(const [node,pos,rot,scale,morph] of records){
        node.position.copy(pos);node.scale.copy(scale);
        if(node===subject)node.rotation.copy(rot);
        else node.quaternion.copy(rot);
        if(morph)morph.forEach((weight,i)=>node.morphTargetInfluences[i]=weight);
      }
    };
  }
  // Bake only the visible skin for a still. The renderer may reuse the mirror's
  // bone texture within one frame. A static mesh can't inherit its world pose.
  function makeStill(subject,still,owned){
    const v=new T.Vector3();
    subject.updateMatrixWorld(true);
    subject.traverseVisible(node=>{
      if(!node.isMesh||node.material===subject.userData.rig?.blinkMaterial)return;
      const src=node.geometry;
      let geometry=src;
      if(node.isSkinnedMesh){
        geometry=new T.BufferGeometry();
        owned.push(geometry);
        const position=new T.Float32BufferAttribute(new Float32Array(src.attributes.position.count*3),3);
        for(let i=0;i<position.count;i++){
          node.getVertexPosition(i,v);
          position.setXYZ(i,v.x,v.y,v.z);
        }
        geometry.setAttribute('position',position);
        if(src.index)geometry.setIndex(src.index.clone());
        for(const key of ['uv','color'])if(src.attributes[key])geometry.setAttribute(key,src.attributes[key].clone());
        geometry.groups=src.groups.slice();
        geometry.computeVertexNormals();
      }
      const copy=new T.Mesh(geometry,node.material);
      copy.matrixAutoUpdate=false;copy.matrix.copy(node.matrixWorld);
      copy.renderOrder=node.renderOrder;copy.frustumCulled=false;
      still.add(copy);
    });
  }
  function photograph(subject=character){
    const still=new T.Group(),owned=[],visible=subject.visible,restore=recordPose(subject);
    const {config}=subject.userData;
    const prior=renderer.getSize(new T.Vector2()),reaching=HouseOutfits.isReaching(subject);
    try{
      if(reaching)HouseOutfits.prepareReach(subject,false);
      if(!standingPoses.has(subject))standingPoses.set(subject,restore);
      standingPoses.get(subject)();
      subject.position.set(0,0,0);subject.quaternion.identity();subject.visible=true;
      makeStill(subject,still,owned);photoScene.add(still);
      // Height comes from the original rig. Bounds also contain hidden outfits and
      // corrective morphs, and change when a new garment is first constructed.
      const h=config?.targetHeight||1.32;
      const halfH=h*.552,halfW=halfH*fittingCanvas.width/fittingCanvas.height;
      const cam=new T.OrthographicCamera(-halfW,halfW,halfH,-halfH,.1,20);
      cam.position.set(0,h*.5,4);cam.lookAt(0,h*.5,0);
      renderer.setSize(fittingCanvas.width,fittingCanvas.height,false);
      renderer.render(photoScene,cam);
      const fit=fittingCanvas.getContext('2d'),ctx=portraitCanvas.getContext('2d');
      function backdrop(c,w,h){
        const wash=c.createLinearGradient(0,0,w,h);
        wash.addColorStop(0,'#ede2d1');wash.addColorStop(.56,'#f9f6ee');wash.addColorStop(1,'#cddfe0');
        c.fillStyle=wash;c.fillRect(0,0,w,h);
      }
      backdrop(fit,512,720);
      fit.drawImage(canvas,0,0,512,720);
      backdrop(ctx,560,360);
      const height=441,width=height*512/720;
      ctx.drawImage(canvas,(560-width)/2,-5,width,height);
      portraitTexture.needsUpdate=true;
      portraitData=portraitCanvas.toDataURL('image/png');
      document.querySelectorAll('img[data-house-portrait]').forEach(img=>{img.src=portraitData});
    }finally{
      photoScene.remove(still);owned.forEach(geometry=>geometry.dispose());
      restore();subject.visible=visible;
      if(reaching)HouseOutfits.prepareReach(subject,true);
      subject.updateMatrixWorld(true);
      renderer.setSize(prior.x,prior.y,false);
    }
  }
  prepareActor(character);
  function resolveBalconySky(sunHeight){
    if(balconySkyMode!=='auto')return balconySkyMode;
    if(lightMode==='day')return 'day';
    if(lightMode==='night')return 'starry';
    return sunHeight>10?'day':sunHeight>=-4?'sunset':'starry';
  }
  function illumination(mode){
    lightMode=mode;const sun=HouseNavigation.sun(new Date());const h=mode==='day'?38:mode==='night'?-22:sun.height;
    const s=T.MathUtils.smoothstep(h,-7,12),mix=(a,b)=>new T.Color(a).lerp(new T.Color(b),s);
    const resolvedWeather=window.HouseWeather
      ?window.HouseWeather.resolve(balconySkyMode,sun.height,mode)
      :resolveBalconySky(sun.height);
    activeWeather=resolvedWeather;
    if(activeRoom==='balcony'&&model?.balcony?.sky){
      const sky=resolvedWeather;
      model.balcony.sky.setMode(sky);
      const isNight=sky==='starry'||sky==='rain',isSunset=sky==='sunset';
      const stageColor=sky==='starry'?'#0e1738':sky==='rain'?'#1a263c':isSunset?'#5c3d68':'#8bbde2';
      document.querySelector('.space').style.setProperty('--stage',stageColor);
      document.querySelector('.space').classList.toggle('night',isNight||isSunset);
      if(sky==='day'){
        light.color.set('#ffe7bf');light.intensity=2.15;ambient.color.set('#f4f7ff');ambient.groundColor.set('#c4ab8c');ambient.intensity=2.0;
        light.position.set(-4,12,6);
      }else if(sky==='sunset'){
        light.color.set('#ffa96e');light.intensity=1.85;ambient.color.set('#f0b6a6');ambient.groundColor.set('#8f695b');ambient.intensity=1.65;
        light.position.set(-7,4.2,-8);
      }else if(sky==='starry'){
        light.color.set('#8db2f0');light.intensity=.85;ambient.color.set('#7c98cf');ambient.groundColor.set('#5a4f5e');ambient.intensity=1.22;
        light.position.set(-5,10,-8);
      }else{
        light.color.set('#7f9bc2');light.intensity=.72;ambient.color.set('#7a90b0');ambient.groundColor.set('#50545e');ambient.intensity=1.28;
        light.position.set(-3,11,-4);
      }
      windowFill.visible=false;
      scene.background=new T.Color(stageColor);
      model.lamps.forEach(l=>l.intensity=isNight?2.2:isSunset?1.4:.15);
      window.HouseEnvironment?.apply(scene,renderer,model?.root,{roomId:'balcony',sunFactor:s,balconySky:sky});
      appearance=sky==='day'?'晴昼':sky==='sunset'?'橘子海黄昏':sky==='starry'?'银河星空':'微雨静夜';
      window.HouseAudio?.setEnvironment('balcony',sky);
      return;
    }
    const isModernLoft=activeRoom==='living'||activeRoom==='gallery'||activeRoom==='kitchen';
    const useGlobalWeather=(model?.blog||activeRoom==='bedroom'||activeRoom==='bath'||balconySkyMode&&balconySkyMode!=='auto')&&window.HouseWeather;
    const wp=useGlobalWeather?window.HouseWeather.getInteriorPalette(resolvedWeather,isModernLoft):null;
    const effS=wp?wp.sunFactor:s;
    const roomLight=roomLightMode();
    const backdrop=wp?new T.Color(wp.backdrop):mix(isModernLoft?'#2b3342':'#414a54',isModernLoft?'#eaeef2':'#e5e7d9');
    document.querySelector('.space').style.setProperty('--stage','#'+backdrop.getHexString());
    document.querySelector('.space').classList.toggle('night',wp?wp.isNight:(effS<.45));
    if(wp){
      light.color.set(wp.lightColor);
      ambient.color.set(wp.ambientSky);
      ambient.groundColor.set(wp.ambientGround);
      light.intensity=wp.lightIntensity;
      ambient.intensity=wp.ambientIntensity;
      windowFill.visible=activeRoom==='living';
      windowFill.color.set(wp.windowFillColor);
      windowFill.intensity=wp.windowFillIntensity;
      light.position.set(...wp.sunPos);
    }else if(isModernLoft){
      // Balanced HDR-IBL + directional studio lighting: lowered hemisphere fill lets PMREM reflections & contact AO shine
      light.color.copy(mix('#b7c9e6','#fff8ee'));
      ambient.color.copy(mix('#b2c2db','#f4f7fb'));
      ambient.groundColor.copy(mix('#747d8c','#c5cbd4'));
      light.intensity=.46+1.34*effS;
      ambient.intensity=.46+.46*effS;
      windowFill.visible=activeRoom==='living';
      windowFill.color.set(effS<.45?'#c8d8f0':'#fff6e8');
      windowFill.intensity=.36+.56*effS;
      light.position.set(mode==='live'?(sun.hour-12)*.79:-3,7+effS*7,6.8);
    }else{
      light.color.copy(mix('#98b0da','#ffdfaa'));ambient.color.copy(mix('#becbde','#fff1d9'));ambient.groundColor.copy(mix('#aa8c7d','#b8a18a'));
      light.intensity=.52+1.45*effS;ambient.intensity=.68+.62*effS;
      windowFill.visible=false;
      light.position.set(mode==='live'?(sun.hour-12)*.79:-3,7+effS*7,6.8);
    }
    scene.background=backdrop;if(model?.sunlight){model.sunlight.material.opacity=.18*effS;model.sunlight.visible=effS>.02&&resolvedWeather!=='rain'}
    if(model){
      model.skies.forEach(m=>m.color.copy(wp?new T.Color(wp.skyHex):mix('#334467','#abd0cd')));
      const immediate=Boolean(optsInstant);
      if(model.blog){
        model.blog.setWeather(resolvedWeather);
        model.blog.setLight(roomLight,immediate);
        light.intensity*=.72;
        ambient.intensity*=.84;
        if(immediate)model.blog.update(seconds,0,true);
      }
      if(model.bath){
        model.bath.setWeather(resolvedWeather);
        model.bath.wallSwitch.setMode(roomLight);
        light.intensity*=.56;
        ambient.intensity*=.70;
      }
      const kitchen=model.kitchen||model.living?.kitchenVista;
      if(kitchen){
        kitchen.wallSwitch?.setMode(roomLight);
        kitchen.setWeather(resolvedWeather);
        if(immediate)kitchen.update(seconds,0,reduced);
      }
      // Only the duplex has extra night lighting. Fade it in after sunset, using
      // the same dimmer as the fixtures so switches and room changes stay in sync.
      const nightBoost=model.living&&roomLight==='on'?1-T.MathUtils.smoothstep(effS,.08,.72):0;
      model.lamps.forEach(l=>{
        const lo=l.userData.dayIntensity??.12;
        const hi=l.userData.nightIntensity??3.6;
        const base=T.MathUtils.lerp(hi,lo,effS);
        const target=base*roleScale(l.userData.role||'sconce',roomLight)+nightBoost*(l.userData.nightBoost??0);
        l.userData.targetIntensity=target;
        if(immediate)l.intensity=target;
      });
      const allShades=[...(model.living?.shades||[]),...(model.shades||[])];
      for(const sh of allShades){
        const base=sh.userData?.baseEmissive??.30;
        const target=base*roleScale(sh.userData?.role||'sconce',roomLight)+nightBoost*(sh.userData?.nightBoost??0);
        sh.userData.targetEmissive=target;
        if(immediate)sh.emissiveIntensity=target;
      }
      const allStrips=[...(model.living?.ledStrips||[]),...(model.ledStrips||[])];
      for(const strip of allStrips){
        const hex=roomLight==='on'?strip.userData.onColor:roomLight==='ambient'?strip.userData.ambientColor:strip.userData.offColor;
        if(!strip.userData.targetColor)strip.userData.targetColor=new T.Color(hex);
        else strip.userData.targetColor.set(hex);
        if(immediate)strip.color.set(hex);
      }
      if(model.living){
        model.living.wallSwitch?.setMode(roomLight);
        model.living.fireplace?.setLight(roomLight,immediate);
        model.living.balconyVista?.sky?.setMode(resolvedWeather);
        sparkleTarget=roomLight==='on'?1:roomLight==='ambient'?.52:0;
        if(immediate)sparkleGain=sparkleTarget;
      }
      model.mahjong?.wallSwitch?.setMode(roomLight);
      if(model.bedroom){
        model.bedroom.wallSwitch.setMode(roomLight);
        model.bedroom.setWeather(resolvedWeather);
        model.bedroom.setLight(roomLight);
        if(immediate)model.bedroom.update(seconds,0,true);
        if(roomLight==='ambient'){ambient.intensity=.42;light.intensity*=.31;}
        model.bedroom.baseSun=light.intensity;
        light.intensity*=model.bedroom.windowGain;
      }
      if(model.games){
        model.games.wallSwitch?.setMode(roomLight);
        model.games.setWeather(resolvedWeather);
        model.games.setLight(roomLight,immediate);
      }
    }
    window.HouseEnvironment?.apply(scene,renderer,model?.root,{roomId:activeRoom,sunFactor:effS,lightSwitch:roomLight});
    appearance=wp?wp.label:(effS<.22?'夜间':effS<.82?'晨昏':'白天');
    window.HouseAudio?.setEnvironment(activeRoom,resolvedWeather==='rain'?'rain':(effS<.45?'night':'day'));
  }
  let optsInstant=false;
  function setIndoorLight(mode,announce=true){
    if(!indoorLightModes.includes(mode))return roomLightMode();
    const key=roomLightKey();
    lightSettings[key]=mode;
    window.HouseState?.set(key,mode);
    window.HouseAudio?.play('switch');
    optsInstant=false;
    illumination(lightMode);
    const meta=indoorLightMeta[mode];
    const label=activeRoom==='bedroom'&&mode==='ambient'?'仅亮床头灯':meta.label;
    const toast=key==='indoorLight'?meta.toast:`${meta.icon} ${HOUSE.rooms[activeRoom].name}灯光 · ${label}`;
    onStateChange?.({indoorLight:mode,toast:announce?toast:null});
    return mode;
  }
  function cycleIndoorLight(){
    const next=indoorLightModes[(indoorLightModes.indexOf(roomLightMode())+1)%indoorLightModes.length];
    return setIndoorLight(next,true);
  }
  function setBalconySky(mode){
    balconySkyMode=mode||'auto';
    window.HouseState?.set('weather',balconySkyMode);
    illumination(lightMode);
    onStateChange?.({weather:balconySkyMode});
    window.HouseAudio?.play('sky');
  }
  function applyPlantGrowth(plant){
    if(!plant)return 0;
    const count=Number(localStorage.getItem('whale_plant_waters')||0);
    const boost=Math.min(.22,count*.03);
    plant.scale.setScalar(1.15+boost);
    if(plant.userData.blossom){
      plant.userData.blossom.children.forEach(cluster=>cluster.scale.setScalar(.85+Math.min(.50,count*.08)));
    }
    return count;
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();renderer.setSize(w,h,false);dollhouse.invalidate();drawPins();
  }
  const livingPromptLabels={
    'drawer-0':'🗄️ 第一格 · 成长拍立得',
    'drawer-1':'📮 第二格 · 风景明信片',
    'drawer-2':'🎟️ 第三格 · 旧物匣',
    television:'📺 打开电视换台',
    sofa:'🛋️ 坐上沙发休息',
    wine:'🥂 打开酒柜看饮品',
    wall:'🖼️ 赏画与背面秘密',
    portraitWall:'🖼️ 纪念照与背面故事',
    dining:'🍽️ 餐桌小记',
    'sticker-living':'✨ 拾取小鲸鱼贴纸 · 初遇之鲸',
    lightSwitch:'💡 切换客厅灯光',
  };
  const kitchenPromptLabels={
    stove:'🍲 揭开陶土炖锅看美食',
    fridge:'🧲 打开复古冰箱看冰箱贴',
    bar:'☕ 吧台 · 今天吃什么？',
    'sticker-kitchen':'✨ 拾取小鲸鱼贴纸 · 烟火之鲸',
    lightSwitch:'💡 切换厨房灯光',
  };
  function nearStair(stair){
    const x=character.position.x-stair.approach[0],z=character.position.z-stair.approach[1];
    const [fx,fz]=stair.entryDirection;
    // Include the upper landing's approach from the corridor, short of the studio door.
    const halfWidth=stair.stairDir>0 ? .76 : 1.10;
    return Math.hypot(x,z)<1.45&&Math.abs(x*fz-z*fx)<halfWidth;
  }
  function drawPins(){
    if(!model||overview)return;
    roomGuide.draw(camera,character,canvas.clientWidth,canvas.clientHeight,guideVisible&&!crossing&&!action&&!lounging&&!sofaSitting);
    const nearBtn=document.getElementById('near-prompt');
    if(nearBtn){
      let nearTarget=null, nearLabel='';
      if(!lounging&&!sofaSitting&&!action&&!crossing){
        // The upper landing also has gallery exhibits. Check the stairs before room prompts.
        const stair=(activeRoom==='living'||activeRoom==='gallery')&&model.portals.find(t=>t.isStair);
        if(stair&&nearStair(stair)){
          nearTarget=stair;
          nearLabel=stair.stairDir>0?HouseI18n.pick('🪜 上二楼','🪜 Go upstairs'):HouseI18n.pick('🪜 下楼梯','🪜 Go downstairs');
        }else if(activeRoom==='balcony'){
          const chairT=model.targets.find(x=>x.key==='chair');
          const plantT=model.targets.find(x=>x.key==='plant');
          const stickerT=model.targets.find(x=>x.key==='sticker-balcony');
          const dChair=chairT?Math.hypot(character.position.x-chairT.origin[0],character.position.z-chairT.origin[2]):Infinity;
          const dPlant=plantT?Math.hypot(character.position.x-plantT.origin[0],character.position.z-plantT.origin[2]):Infinity;
          const dSticker=stickerT?Math.hypot(character.position.x-stickerT.origin[0],character.position.z-stickerT.origin[2]):Infinity;
          if(dSticker<1.75){nearTarget=stickerT;nearLabel='✨ 拾取小鲸鱼贴纸 · 星夜之鲸'}
          else if(dChair<2.95){nearTarget=chairT;nearLabel='🪑 躺下休息'}
          else if(dPlant<2.25){nearTarget=plantT;nearLabel='💧 给小绿植浇水'}
        }else if(activeRoom==='bedroom'){
          let closest=2.10;
          for(const t of model.targets){
            const label=window.HouseBedroom.prompts[t.key];
            if(!label)continue;
            const d=Math.hypot(character.position.x-t.origin[0],character.position.z-t.origin[2]);
            if(d<closest){closest=d;nearTarget=t;nearLabel=t.key==='curtain'?(model.bedroom.curtainClosed?'🪟 拉开窗帘':'🪟 合上窗帘'):label;}
          }
        }else if(model.blog){
          let closest=1.90;
          for(const t of model.targets){
            if(guideVisible&&activeRoom==='hallBath'&&['hallGlassDoor','hallShower'].includes(t.key))continue;
            const label=model.blog.prompts[t.key];
            if(!label)continue;
            const d=Math.hypot(character.position.x-t.approach[0],character.position.z-t.approach[1]);
            if(d<closest){closest=d;nearTarget=t;nearLabel=label;}
          }
        }else if(activeRoom==='bath'){
          let closest=1.95;
          const labels={lightSwitch:'切换主卫灯光',bottles:'查看洗浴香氛',bathMirror:'🪞 擦拭起雾圆镜看心情签',bathCandle:'🕯️ 点燃/吹灭香薰蜡烛'};
          for(const t of model.targets){
            if(!labels[t.key])continue;
            const d=Math.hypot(character.position.x-t.approach[0],character.position.z-t.approach[1]);
            if(d<closest){closest=d;nearTarget=t;nearLabel=labels[t.key];}
          }
        }else if(activeRoom==='hallBath'){
          let closest=2.05;
          const labels={lightSwitch:'💡 切换客卫灯光',bottles:'🌿 查看香氛与客用洗护',hallMirror:'🪞 照照无框圆镜'};
          for(const t of model.targets){
            if(!labels[t.key])continue;
            const d=Math.hypot(character.position.x-t.approach[0],character.position.z-t.approach[1]);
            if(d<closest){closest=d;nearTarget=t;nearLabel=labels[t.key];}
          }
        }else if(activeRoom==='games'){
          const labels={pc:'🎮 落座启动鲸居游戏系统',trophyCase:'🏆 查看我的游戏爱好与成就柜',
            snackFridge:'🥤 打开小冰箱拿零食饮料',lightSwitch:'💡 切换电竞房灯光'};
          let closest=2.5;
          for(const t of model.targets){
            if(!labels[t.key])continue;
            const d=Math.hypot(character.position.x-t.approach[0],character.position.z-t.approach[1]);
            if(d<closest){closest=d;nearTarget=t;nearLabel=labels[t.key];}
          }
        }else if(activeRoom==='mahjong'){
          const labels={mahjongSeat:'在牌桌旁坐下',mahjongTea:'泡一杯茶',mahjongMassage:'💆 坐进按摩椅放松一下',lightSwitch:'💡 切换麻将房灯光'};
          let closest=2.6;
          for(const t of model.targets){
            if(!labels[t.key])continue;
            const d=Math.hypot(character.position.x-t.origin[0],character.position.z-t.origin[2]);
            if(d<closest){closest=d;nearTarget=t;nearLabel=labels[t.key]}
          }
        }else if(activeRoom==='kitchen'){
          let bestDist=2.60;
          for(const t of model.targets){
            if(!kitchenPromptLabels[t.key])continue;
            const d=Math.hypot(character.position.x-t.origin[0],character.position.z-t.origin[2]);
            if(d<bestDist){bestDist=d;nearTarget=t;nearLabel=kitchenPromptLabels[t.key]}
          }
        }else if(activeRoom==='living'){
          let bestDist=2.65;
          for(const t of model.targets){
            if(!livingPromptLabels[t.key])continue;
            const d=Math.hypot(character.position.x-t.origin[0],character.position.z-t.origin[2]);
            if(d<bestDist){bestDist=d;nearTarget=t;nearLabel=livingPromptLabels[t.key]}
          }
        }
      }
      if(nearTarget){
        const pt=new T.Vector3(nearTarget.origin[0],nearTarget.origin[1]+.35,nearTarget.origin[2]).project(camera);
        const onScreen=pt.z>=-1&&pt.z<=1&&Math.abs(pt.x)<.92&&Math.abs(pt.y)<.90;
        // Keep the button reachable when the camera faces away or crops the landing.
        if(nearTarget.isStair&&(!onScreen||Math.abs(pt.x)>.68||Math.abs(pt.y)>.66))pt.set(0,-.40,0);
        nearBtn.hidden=!nearTarget.isStair&&!onScreen;
        if(!nearBtn.hidden){
          nearBtn.textContent=!nearTarget.isStair&&!['hallGlassDoor','hallShower'].includes(nearTarget.key)&&HouseI18n.isEnglish()?HouseI18n.label(activeRoom,nearTarget.key,nearLabel):nearLabel;
          nearBtn.dataset.key=nearTarget.key;
          nearBtn.style.left=(50+50*pt.x)+'%';
          nearBtn.style.top=(50-50*pt.y)+'%';
        }
      }else{
        nearBtn.hidden=true;
      }
    }
    if(chatBridge?.onHeadProject){
      if(overview||!character.visible){
        chatBridge.onHeadProject(0,0,false);
      }else{
        const headH=(sofaSitting?.sofaSeat?.kind==='bed')?.62:(sofaSitting||lounging)?(.84):(1.02);
        headProj.set(character.position.x,character.position.y+headH,character.position.z).project(camera);
        const vis=headProj.z>=-1&&headProj.z<=1&&Math.abs(headProj.x)<.96&&Math.abs(headProj.y)<.96;
        chatBridge.onHeadProject((.5+.5*headProj.x)*canvas.clientWidth,(.5-.5*headProj.y)*canvas.clientHeight,vis);
      }
    }
    pinLayer.hidden=!showDoors;if(!showDoors)return;
    const center=character.position.clone();center.y+=.68;
    const subject=center.project(camera);
    const halfWidth=.58/Math.max(.25,boom)/camera.aspect;
    const halfHeight=1.35/Math.max(.25,boom);
    for(const b of pinLayer.children){const t=model.targets.find(x=>x.key===b.dataset.key);if(!t)continue;
      const v=new T.Vector3(...t.origin).project(camera);
      const overActor=character.visible&&Math.abs(v.x-subject.x)<halfWidth+75/canvas.clientWidth&&Math.abs(v.y-subject.y)<halfHeight+35/canvas.clientHeight;
      b.hidden=overActor||v.z < -1 || v.z > 1 || Math.abs(v.x)>.97 || Math.abs(v.y)>.96;
      b.style.left=(50+50*v.x)+'%';b.style.top=(50-50*v.y)+'%'}
  }
  // Root-to-support distances for the same edge pose used by the reception chairs.
  const seatSupport={'child-happy':.309,'teen-melancholy':.347,chibi:.32};
  const seatProbe=new T.Raycaster();
  function seatAnimation(actor){
    const session=sofaSitting||action;
    const seat=session?.sofaSeat,seatKind=seat?.kind;
    if(seatKind==='bed'){
      const pose=HouseBedroom.bedPose(actor.userData.form);
      return {seatKind:sofaSitting?undefined:'edge',seatFloor:ground(actor.position.x,actor.position.z),
        seatLean:session.seatLean||0,bed:{...pose,amount:sofaSitting?1:(session.bedBlend||0),
          phone:session.phoneRoll||0}};
    }
    // Furniture controls placement and accessories, never the seated skeleton.
    return {seatKind:seat?'edge':undefined,
      seatFloor:seatKind?ground(actor.position.x,actor.position.z):undefined,
      windowBench:seat?.windowBench,seatLean:session?.seatLean||0};
  }
  function updateMassage(session,strength,occupied){
    session.massageStrength=strength;
    session.target.obj.userData.massage(reduced?null:seconds-session.started,strength,character.userData.form,occupied);
  }
  function updateSeatAccessories(){
    const targets=model.blog?.chair?[model.blog.chair.userData.key]:activeRoom==='mahjong'?['mahjongSeat','mahjongMassage']:
      activeRoom==='bedroom'?['window']:activeRoom==='games'?['pc']:(activeRoom==='living'||activeRoom==='gallery')?['sofa']:[];
    const current=sofaSitting?.sofaSeat||action?.sofaSeat;
    const form=character.userData.form;
    for(const key of targets){
      const data=model?.targets.find(t=>t.key===key)?.obj.userData;
      const seat=data?.tableSeat||data?.sofaSeat;
      if(!seat)continue;
      const occupied=current===seat&&seated>.85;
      if(seat.footrest){
        seat.footrest.visible=occupied&&isRealChibi(form);
        if(seat.footrest.visible)seat.footrest.scale.y=seat.footrestScaleByForm[form];
      }
      }
  }
  function seatPose(form,seat){
    if(seat.kind==='bed')return window.HouseBedroom.bedPose(form);
    const depth=seat.depthByForm?.[form]??0;
    const x=seat.origin[0]+Math.sin(seat.facing)*depth;
    const z=seat.origin[2]+Math.cos(seat.facing)*depth;
    let top=seat.origin[1];
    if(seat.cushion){
      if(seat.sampledCushion!==seat.cushion){
        seat.sampledCushion=seat.cushion;
        seat.sampledHeights=new Map();
      }
      const sampleKey=depth;
      if(seat.sampledHeights.has(sampleKey))top=seat.sampledHeights.get(sampleKey);
      else{
        seat.cushion.updateWorldMatrix(true,true);
        seatProbe.ray.origin.set(x,(seat.level||0)+1.6,z);
        seatProbe.ray.direction.set(0,-1,0);
        const hit=seatProbe.intersectObject(seat.cushion,true)[0];
        if(hit)seat.sampledHeights.set(sampleKey,top=hit.point.y);
      }
    }
    return {x,y:top-(seat.supportByForm?.[form]??seatSupport[form]??seatSupport.chibi),z,top};
  }

  function placeBed(actor,pose,roll=0){
    const p=roll?HouseBedroom.bedPose(actor.userData.form,roll):pose;
    model.bedroom.fitPillow(p);
    model.bedroom.fitBedding(p,1);
    actor.position.set(p.x,p.y,p.z);
    actor.rotation.set(p.pitch,p.yaw,0,'YXZ');
    actor.rotateY(-(p.roll||0));
    turnTargetYaw=p.yaw;angularVelocity=0;lastAngularAcceleration=0;largeTurnActive=false;
  }
  function bedTransfer(f,home,homeYaw,pose){
    const {lerp,smoothstep}=T.MathUtils;
    const turn=smoothstep(f,0,.21),sit=smoothstep(f,.12,.34);
    const climb=smoothstep(f,.34,.76),settle=smoothstep(f,.70,1);
    const edgeZ=1.65;
    const sittingBase=.89-(.31);
    const pitch=.14*Math.sin(Math.PI*sit)*(1-climb)+pose.pitch*climb;
    character.rotation.set(pitch,homeYaw+wrapAngle(-homeYaw)*turn+pose.yaw*climb,0,'YXZ');
    character.rotateY(-(pose.roll||0)*settle);
    turnTargetYaw=character.rotation.y;
    character.position.set(lerp(home.x,pose.x,climb),
      lerp(lerp(home.y,sittingBase,sit),pose.y,1-Math.cos(climb*Math.PI/2))+.105*Math.sin(Math.PI*climb),
      lerp(lerp(home.z,edgeZ,sit),pose.z,climb));
    seated=.85*sit*(1-climb);
    if(action){action.seatLean=.14*Math.sin(Math.PI*sit)*(1-climb);action.bedBlend=climb;}
    model.bedroom.fitBedding(pose,settle);
  }
  function focusBed(){
    director?.focus({yaw:.47,pitch:.83,boom:2.24,pivotOffset:[-.93,-.065,.09]},{yaw,pitch,boom});
  }
  function rollToPhone(rest,target,done){
    const from=rest.phoneRoll||0;
    if(reduced||Math.abs(target-from)<.001){rest.phoneRoll=target;done?.();return;}
    action={elapsed:0,duration:(target?3.94:2.85)*Math.abs(target-from),phoneRollAction:true,returningPhone:target===0,
      update(f){rest.phoneRoll=T.MathUtils.lerp(from,target,target?Math.min(1,f/.88):f);},
      cancel(){rest.phoneRoll=0;model.bedroom?.holdPhone(character,0);},
      finish(){action=null;done?.();}
    };
  }
  function setBedroomPanel(panel){
    if(!model?.bedroom||activeRoom!=='bedroom')return;
    model.bedroom.openWardrobe(panel==='wardrobe');
    const rest=sofaSitting;
    if(panel!=='phone'&&rest?.sofaSeat.kind==='bed'&&rest.phoneRoll>0&&!rest.puttingPhoneBack&&!action?.returningPhone){
      rollToPhone(rest,0);
    }
  }
  function setOutfit(id){
    if(!HouseOutfits.has(id))return false;
    HouseState.set('outfit',id);
    HouseOutfits.apply(character,id);
    HouseTripoChibiLoader.setExpression(character,'happy',1400);
    charActions?.trigger('apronSmooth',1.45);
    photograph(character);
    if(model){
      model.bedroom?.reflect(renderer,scene,camera,character,seconds);
      renderer.render(scene,camera);
    }
    return true;
  }
  function bedroomSeatExit(key){
    if(activeRoom!=='bedroom'||key!=='bed'&&key!=='window')return false;
    director?.restore();
    window.HouseAudio?.setSleepNoise(false);
    onStateChange?.({bedroomRest:null,sleepNoise:false});
    return true;
  }
  function sofaTransfer(f,home,homeYaw,seat,sp){
    const {lerp,smoothstep}=T.MathUtils;
    const turn=smoothstep(f,0,.28),step=smoothstep(f,.06,.36);
    const lower=smoothstep(f,.28,.72),settle=smoothstep(f,.72,1);
    const distance=Math.min(seat.transferDistance??.22,Math.hypot(home.x-sp.x,home.z-sp.z));
    const frontX=sp.x+Math.sin(seat.facing)*distance,frontZ=sp.z+Math.cos(seat.facing)*distance;
    const chairInset=smoothstep(f,.48,.98);
    const clearance=.056;
    character.rotation.y=homeYaw+wrapAngle(seat.facing-homeYaw)*turn;
    turnTargetYaw=character.rotation.y;
    character.position.set(lerp(lerp(home.x,frontX,step),sp.x,chairInset),
      lerp(home.y,sp.y+clearance,lower)-clearance*settle,lerp(lerp(home.z,frontZ,step),sp.z,chairInset));
    seated=lower;
    if(action)action.seatLean=.16*Math.sin(Math.PI*lower);
  }
  function placeOnLounger(lounger,f,rockAngle=0){
    const [ox,oy,oz]=lounger.origin, ang=lounger.facing;
    const sin=Math.sin(ang), cos=Math.cos(ang);
    const form=character.userData.form, teen=form==='teen-melancholy';
    // Numerically solved via SkinnedMesh vertex-vs-cushion raycast for 0-clipping & ergonomic curved posture on all 3 models:
    const localZ=teen?.12:.16;
    const localY=teen?.28:.32;
    const reclineBase=teen?-.48:-.36;
    const cr=Math.cos(rockAngle), sr=Math.sin(rockAngle);
    const ry=oy+.03+(localY*cr-localZ*sr);
    const rz=localY*sr+localZ*cr;
    const wx=ox+rz*sin, wz=oz+rz*cos;
    return {x:wx,y:ry,z:wz,recline:reclineBase*f+rockAngle};
  }
  function standUp(after){
    if(sofaSitting?.sofaSeat.kind==='bed'&&sofaSitting.phoneRoll>0){
      const rest=sofaSitting;
      if(rest.puttingPhoneBack)return;
      rest.puttingPhoneBack=true;
      rollToPhone(rest,0,()=>{rest.puttingPhoneBack=false;model.bedroom.holdPhone(character,0);standUp(after);});
      return;
    }
    if(sofaSitting){
      const prev=sofaSitting;sofaSitting=null;cameraGoal=null;
      if(action?.phoneRollAction){action.cancel?.();action=null;}
      const finish=(next=after)=>{
        action=null;seated=0;character.position.copy(prev.home);
        const yaw=prev.sofaSeat.kind==='bed'?prev.homeYaw:character.rotation.y;
        character.rotation.set(0,yaw,0,'XYZ');
        turnTargetYaw=yaw;angularVelocity=0;lastAngularAcceleration=0;
        if(prev.sofaSeat.kind==='bed')model.bedroom.fitPillow();
        next?.();
      };
      window.HouseAudio?.play('stand');
      if(prev.target.key==='mahjongSeat')model.mahjong?.leave();
      if(prev.target.key==='pc')prev.target.obj.userData.setPower(false);
      const massage=prev.sofaSeat.kind==='massage';
      const strength=prev.massageStrength||0;
      if(prev.sofaSeat===model.blog?.chair?.userData.sofaSeat)onStateChange?.({blogSeat:null});
      else if(!bedroomSeatExit(prev.target.key))onStateChange?.(prev.target.key==='mahjongSeat'?{mahjongSitting:false}:
        prev.target.key==='mahjongMassage'?{massageSitting:false}:prev.target.key==='pc'?{gamesSitting:false}:{sofaSitting:false});
      if(reduced){
        if(massage)prev.target.obj.userData.massage(0,0,null,0);
        finish();
        return;
      }
      action={
        elapsed:0,duration:massage?1.65:prev.sofaSeat.kind==='bed'?1.70:1.10,sofaSeat:prev.sofaSeat,
        target:prev.target,started:prev.started,massageStrength:strength,leavingSeat:true,afterSeat:after,
        cancel(){
          if(massage)prev.target.obj.userData.massage(0,0,null,0);
          seated=0;character.rotation.set(0,prev.homeYaw,0,'XYZ');character.position.copy(prev.home);
          if(prev.sofaSeat.kind==='bed')model.bedroom.fitPillow();
        },
        update(f){
          if(prev.sofaSeat.kind==='bed'){bedTransfer(1-f,prev.home,prev.homeYaw,seatPose(character.userData.form,prev.sofaSeat));return;}
          if(massage){
            const transfer=T.MathUtils.smoothstep(f,.38,1);
            updateMassage(this,strength*(1-T.MathUtils.smoothstep(f,0,.40)),1-T.MathUtils.smoothstep(transfer,.4,1));
            sofaTransfer(1-transfer,prev.home,prev.homeYaw,prev.sofaSeat,seatPose(character.userData.form,prev.sofaSeat));
            return;
          }
          sofaTransfer(1-f,prev.home,prev.homeYaw,prev.sofaSeat,seatPose(character.userData.form,prev.sofaSeat));
        },
        finish(){
          const next=this.afterSeat;
          this.afterSeat=null;
          finish(next);
        }
      };
      return;
    }
    if(!lounging){stop();after?.();return}
    const prev=lounging;lounging=null;cameraGoal=null;
    const startPos=character.position.clone(), startYaw=character.rotation.y;
    const startRecline=character.userData.rig.body.rotation.x, startRock=prev.lounger.rockPivot.rotation.x;
    window.HouseAudio?.play('stand');
    onStateChange?.({lounging:false});
    if(reduced){
      prev.lounger.rockPivot.rotation.x=0;seated=0;character.userData.rig.body.rotation.x=0;
      character.position.copy(prev.home);
      after?.();
      return;
    }
    action={
      elapsed:0,duration:.62,isLounger:true,leavingSeat:true,afterSeat:after,
      update(f){
        const sitUp=T.MathUtils.smoothstep(f,0,.45);
        const stepOff=T.MathUtils.smoothstep(f,.35,1);
        prev.lounger.rockPivot.rotation.x=startRock*(1-sitUp);
        seated=1-sitUp;
        action.reclineWeight=1-sitUp;
        character.userData.rig.body.rotation.x=startRecline*(1-sitUp);
        const arcY=.14*Math.sin(Math.PI*stepOff);
        character.position.set(
          T.MathUtils.lerp(startPos.x,prev.home.x,stepOff),
          T.MathUtils.lerp(startPos.y,prev.home.y,stepOff)+arcY,
          T.MathUtils.lerp(startPos.z,prev.home.z,stepOff)
        );
        character.rotation.y=startYaw+wrapAngle(Math.atan2(prev.home.x-startPos.x,prev.home.z-startPos.z)-startYaw)*stepOff;
        turnTargetYaw=character.rotation.y;
      },
      finish(){
        action=null;seated=0;prev.lounger.rockPivot.rotation.x=0;character.userData.rig.body.rotation.x=0;
        character.position.copy(prev.home);
        this.afterSeat?.();
      }
    };
  }
  function stop(){
    if(crossing)onStateChange?.({passage:null});
    facingExit=null;exitDwell=0;
    keys.clear();crossing=false;resetWalkSpeed();pathRemaining=0;cameraGoal=null;director?.restore();charActions?.resetIdle();
    path=[];pending=null;marker.visible=false;
    if(sofaSitting){
      const prev=sofaSitting;sofaSitting=null;
      seated=0;character.position.copy(prev.home);
      if(prev.sofaSeat.kind==='bed'){
        character.rotation.set(0,prev.homeYaw,0,'XYZ');
        model.bedroom.fitPillow();
        model.bedroom.holdPhone(character,0);
      }
      window.HouseAudio?.play('stand');
      if(prev.target.key==='mahjongSeat')model.mahjong?.leave();
      if(prev.target.key==='pc')prev.target.obj.userData.setPower(false);
      prev.target.obj.userData.massage?.(0,0,null,0);
      if(prev.sofaSeat===model.blog?.chair?.userData.sofaSeat)onStateChange?.({blogSeat:null});
      else if(!bedroomSeatExit(prev.target.key))onStateChange?.(prev.target.key==='mahjongSeat'?{mahjongSitting:false}:
        prev.target.key==='mahjongMassage'?{massageSitting:false}:prev.target.key==='pc'?{gamesSitting:false}:{sofaSitting:false});
    }
    if(lounging){
      const prev=lounging;lounging=null;
      prev.lounger.rockPivot.rotation.x=0;
      seated=0;
      character.userData.rig.body.rotation.x=0;
      character.position.copy(prev.home);
      window.HouseAudio?.play('stand');
      onStateChange?.({lounging:false});
    }
    if(action||resting){
      if(action){if(action.cancel)action.cancel();else action.update(0);action=null}
      if(resting){if(resting.undo)resting.undo();character.position.copy(resting.position);resting=null}
    }
  }
  const cachedRoom=id=>roomCache?roomCache.get(id):rooms.get(id);
  function buildRoom(id){
    const next=HouseModels.rooms(id,portraitTexture);
    // During a crossing the previous room is still mounted. Protect both entries.
    if(roomCache)roomCache.set(id,next,activeRoom||id);
    else rooms.set(id,next);
    return next;
  }
  function prepareRoom(id){
    if(cachedRoom(id))return false;
    buildRoom(id);
    return true;
  }
  function load(id,from){
    if(finaleView)setAquariumFinale(false);
    resetPointer();
    if(model){stop();if(roomCache)roomCache.deactivate(model);else model.deactivate?.();model.mahjong?.clear();director?.cancel();positions.set(activeRoom,[character.position.x,character.position.z]);scene.remove(model.root)}
    model=cachedRoom(id)||buildRoom(id);scene.add(model.root);activeRoom=id;nav=HouseNavigation.map(model.blocks,model.bounds,model.walkable);
    // The balcony sky is a 46 m sphere centred at x=13.95 in the loft.
    // From the west side the far horizon exceeds 70 m, even before the camera boom.
    const far = model.living?.balconyVista ? 90 : 65;
    if (camera.far !== far) {
      camera.far = far;
      camera.updateProjectionMatrix();
    }
    window.HouseState?.markRoomVisited(id);
    // Tighten shadow frustum on compact rooms to maximize 2048px shadow sharpness
    const sc=(id==='living'||id==='gallery')?10.5:6.2;
    Object.assign(light.shadow.camera,{left:-sc,right:sc,top:sc,bottom:-sc});
    light.shadow.camera.updateProjectionMatrix();
    let at=positions.get(id)||model.spawn||[1.05,.78];
    doorGuard=null;
    if(from){
      const door=model.portals.find(p=>p.to===from);
      if(door){
        doorGuard=door;
        at=door.isStair?door.approach:[door.approach[0]+.68*Math.sin(door.obj.rotation.y),door.approach[1]+.68*Math.cos(door.obj.rotation.y)];
      }
    }
    const safe=(doorGuard?.isStair||doorGuard?.preciseArrival)&&nav.legal(at)?at:nav.spawn(at);
    character.position.set(safe[0],(model.level||0)+.06,safe[1]);
    const entryYaw=doorGuard?.isStair?Math.atan2(-doorGuard.entryDirection[0],-doorGuard.entryDirection[1]):doorGuard?.obj.rotation.y??Math.PI-.16;
    character.rotation.set(0,entryYaw,0,'XYZ');
    turnTargetYaw=character.rotation.y;angularVelocity=0;largeTurnActive=false;
    yaw=character.rotation.y+offsets[preset];
    if(doorGuard?.isStair){
      const [fx,fz]=doorGuard.entryDirection;
      // Look across the landing so the rear camera clears the treads and wall.
      yaw=Math.atan2(fx,fz)-Math.PI/2;
      pitch=.17;
    }
    model.root.updateMatrixWorld(true);
    pinLayer.replaceChildren();for(const p of model.portals){const b=document.createElement('button');b.textContent=HouseI18n.label(id,p.key);b.className='pin';b.dataset.key=p.key;b.addEventListener('click',()=>select(p.key));pinLayer.append(b)}
    roomGuide.setRoom(id,model);
    applyPlantGrowth((model.balcony||model.living?.balconyVista)?.waterPlant);
    const gamesMood=id==='games'?setGamesMood(window.HouseState?.get('gamesMood'),true):undefined;
    onStateChange?.({room:id,blogSeat:null,bedroomRest:null,sleepNoise:false,lounging:false,mahjongSitting:false,massageSitting:false,gamesSitting:false,sofaSitting:false,indoorLight:roomLightMode(),gamesMood});
    optsInstant=true;illumination(lightMode);optsInstant=false;resize();plantFeet();cameraView(0,true);renderer.render(scene,camera);
  }
  function move(dest,t=null,keepKeys=false){
    if(crossing)return false;
    if(sofaSitting||lounging){
      standUp(()=>move(dest,t,true));
      return true;
    }
    if(action?.leavingSeat){
      action.afterSeat=()=>move(dest,t,true);
      return true;
    }
    if(!keepKeys)stop();
    const start=[character.position.x,character.position.z];path=nav.walk(start,dest);if(!path.length)return false;
    let previousPoint=start;
    for(const point of path){
      pathRemaining+=Math.hypot(point[0]-previousPoint[0],point[1]-previousPoint[1]);
      previousPoint=point;
    }
    const last=path.at(-1);marker.position.set(last[0],character.position.y+.02,last[1]);marker.visible=true;pending=t;
    if(reduced){character.position.set(last[0],character.position.y,last[1]);path=[];arrive()}
    return true;
  }
  function select(key){
    if(overview)return false;
    const t=model?.targets.find(item=>item.key===key);
    if(!t)return false;
    // The two shower controls are remote. Never enqueue a walk or open a modal here.
    if(activeRoom==='hallBath'&&(key==='hallShower'||key==='hallGlassDoor')){
      if(key==='hallShower')toggleHallShower();else toggleHallDoor();
      return true;
    }
    if(sofaSitting?.target===t||sofaSitting?.target.readPhone&&key==='bed'){
      if(key==='pc'||key==='window')onVisit(t);
      return true;
    }
    if((sofaSitting?.target.key==='studySeat'&&key==='desk')||
       (sofaSitting?.target.key==='resumeSeat'&&key==='timeline')){onVisit(t);return true;}
    if(sofaSitting?.target.key==='bed'&&key==='phone'){
      const rest=sofaSitting;
      if(rest.puttingPhoneBack||action?.phoneRollAction)return true;
      if(!reduced)focusBed();
      rollToPhone(rest,1,()=>{if(sofaSitting===rest)onVisit(t);});
      return true;
    }
    if(model.bedroom&&key==='phone'){
      const bed=model.targets.find(item=>item.key==='bed');
      if(bed)return move(bed.approach,{...bed,readPhone:true});
    }
    if(sofaSitting?.target.key==='window'&&key==='curtain'){toggleBedroomCurtain();return true;}
    return move(t.approach,t);
  }
  function toggleBedroomCurtain(){
    const bedroom=model?.bedroom;
    if(!bedroom)return;
    const closed=bedroom.toggleCurtain();
    window.HouseAudio?.play('drawer');
    onStateChange?.({toast:closed?'遮光帘已合上':'遮光帘已拉开',curtainClosed:closed});
  }
  function toggleHallShower(){
    if(activeRoom!=='hallBath'||!model.blog?.setShower)return false;
    const running=model.blog.setShower(!model.blog.showerOn);
    syncShowerControls();
    return running;
  }
  function toggleHallDoor(){
    if(activeRoom!=='hallBath'||!model.blog?.setDoor)return false;
    const open=model.blog.setDoor(!model.blog.doorOpen);
    syncShowerControls();
    return open;
  }
  function syncShowerControls(){
    roomGuide.translate();
    onStateChange?.({hallControls:{hallGlassDoor:model.blog.doorOpen,hallShower:model.blog.showerOn}});
  }
  function toggleSleepNoise(){
    if(sofaSitting?.target.key!=='bed')return;
    const sound=window.HouseAudio;
    const active=sound?.setSleepNoise(!sound.sleepNoise);
    onStateChange?.({sleepNoise:Boolean(active),soundEnabled:sound?.enabled});
  }
  function arrive(){
    marker.visible=false;const t=pending;pending=null;if(!t)return;
    const home=character.position.clone(),homeYaw=character.rotation.y;
    if(model.bedroom)home.y=ground(home.x,home.z);
    setTurnTarget(t.origin[0]-home.x,t.origin[2]-home.z);
    if(typeof t.obj?.userData?.onActivate==='function'){
      const done=()=>{
        action=null;
        HouseTripoChibiLoader.setExpression(character,'happy',1650);
        const msg=t.obj.userData.onActivate(character.userData.form);
        if(msg)onStateChange?.({toast:msg,stickers:window.HouseStickers?.count()});
      };
      if(reduced)done();
      else action={elapsed:0,duration:.34,update(){},finish:done};
      return;
    }
    if(model.blog&&t.obj.userData.activate){
      if(t.key==='ladder'){
        const message=t.obj.userData.activate();
        const openCategory=()=>{
          action=null;
          if(message)onVisit(t);
        };
        if(reduced)openCategory();
        else action={elapsed:0,duration:.72,update(){},finish:openCategory};
        return;
      }
      function finish(){
        action=null;
        const message=t.obj.userData.activate();
        if(t.key==='studyLamp')illumination(lightMode);
        onStateChange?.({toast:message});
      }
      if(reduced)finish();
      else action={elapsed:0,duration:.31,update(){},finish};
      return;
    }
    const bedroom=model.bedroom;
    if(bedroom&&['curtain','bedLamp','mirror','wardrobe','phone'].includes(t.key)){
      const run=(duration,finish,cancel)=>{
        if(reduced){finish();return;}
        action={elapsed:0,duration,update(){},finish(){action=null;finish();},cancel};
      };
      if(t.key==='curtain'){run(.28,toggleBedroomCurtain);return;}
      if(t.key==='bedLamp'){run(.28,()=>setIndoorLight(roomLightMode()==='ambient'?'off':'ambient'));return;}
      if(t.key==='mirror'){
        run(.65,()=>{
          HouseTripoChibiLoader.setExpression(character,'happy',1500);
          const notes=HOUSE.rooms.bedroom.mirrorNotes;
          onStateChange?.({toast:notes[character.userData.form]||notes['child-happy']});
        });
        if(!reduced)director?.focus({yaw:.47,pitch:.05,boom:2.10,pivotOffset:[-.35,.08,0]},{yaw,pitch,boom});
        return;
      }
      if(t.key==='wardrobe'){
        bedroom.openWardrobe(true);window.HouseAudio?.play('drawer');
        run(.71,()=>{resting={position:home,undo:()=>bedroom.openWardrobe(false)};onVisit(t);},()=>bedroom.openWardrobe(false));
        return;
      }
      if(!reduced)director?.focus({yaw:1.01,pitch:.24,boom:2.40,pivotOffset:[-.28,.02,-.02]},{yaw,pitch,boom});
      run(.62,()=>onVisit(t));
      return;
    }
    const snack=t.obj.userData.openSnack;
    if(snack){
      snack(true,reduced);
      charActions?.trigger('openFridge',1.1);
      window.HouseAudio?.play('fridge');
      function finish(){
        action=null;
        window.HouseAudio?.play('soda');
        resting={position:home,undo:()=>snack(false,reduced)};
        onVisit(t);
      }
      if(reduced)finish();
      else action={elapsed:0,duration:.49,update(){},finish,cancel:()=>snack(false)};
      return;
    }
    const tea=t.obj.userData.teaService;
    if(tea){
      const data=t.obj.userData, yawAtTable=turnTargetYaw;
      const smooth=T.MathUtils.smoothstep;
      let soundIndex=0;
      const pourCues=[.43,.59,.75];
      function finish(){
        action=null;
        data.teaServed=true;
        tea(1,true);
        director?.restore();
        HouseTripoChibiLoader.setExpression(character,'happy',1500);
        onStateChange?.({toast:'乌龙茶已斟好。'});
      }
      if(reduced){
        character.rotation.y=yawAtTable;
        window.HouseAudio?.play('teaPour');
        finish();
        return;
      }
      director?.focus({yaw:yawAtTable+Math.PI-.49,pitch:.23,boom:2.62,pivotOffset:[0,.22,0]},{yaw,pitch,boom});
      onStateChange?.({toast:'正在泡茶…'});
      action={elapsed:0,duration:4.7,teaReach:0,
        update(f){
          tea(f);
          this.teaReach=smooth(f,.06,.30)*(1-smooth(f,.85,.99));
          if(f>=pourCues[soundIndex]){
            window.HouseAudio?.play('teaPour');
            soundIndex++;
          }
        },
        cancel(){tea(0,data.teaServed);},
        finish
      };
      return;
    }
    if(t.isSwitch||t.obj?.userData?.isSwitch){
      let flipped=false;
      action={
        elapsed:0,duration:.28,
        update(f){
          if(f>=.45&&!flipped){
            flipped=true;
            cycleIndoorLight();
            HouseTripoChibiLoader.setExpression(character,'happy',1600);
          }
        },
        finish(){action=null;}
      };
      return;
    }
    const data=t.obj.userData,drawers=data.drawers,sliding=data.sliding,lid=data.lid,potSteam=data.potSteam,fridgeDoor=data.fridgeDoor,fridgeLight=data.fridgeLight,fridgeLedBar=data.fridgeLedBar,lounger=data.lounger,sofaSeat=data.tableSeat||data.sofaSeat,wineDoors=data.wineDoors;
    const isWatering=activeRoom==='balcony'&&t.key==='plant'&&data.wateringCan;
    if(t.item)window.HouseAudio?.play('drawer');
    if(t.to)window.HouseAudio?.play('door');
    if(lounger)window.HouseAudio?.play('recline');
    if(sofaSeat)window.HouseAudio?.play('sit');
    if(wineDoors)window.HouseAudio?.play('drawer');
    if(isWatering)window.HouseAudio?.play('water');
    if(lid){
      window.HouseAudio?.play('pot');
      charActions?.trigger('liftLid',1.1);
      if(!reduced)director?.focus({yaw:Math.atan2(t.origin[0]-home.x,t.origin[2]-home.z)+Math.PI-.42,pitch:.28,boom:2.45,pivotOffset:[0,.12,0]},{yaw,pitch,boom});
    }
    if(fridgeDoor){
      window.HouseAudio?.play('fridge');
      charActions?.trigger('openFridge',1.1);
      if(!reduced)director?.focus({yaw:Math.atan2(t.origin[0]-home.x,t.origin[2]-home.z)+Math.PI+.38,pitch:.18,boom:2.55,pivotOffset:[0,.18,0]},{yaw,pitch,boom});
    }
    if(activeRoom==='kitchen'&&t.key==='bar'){
      window.HouseAudio?.play('page');
      if(!reduced)director?.focus({yaw:Math.atan2(t.origin[0]-home.x,t.origin[2]-home.z)+Math.PI-.32,pitch:.24,boom:2.45,pivotOffset:[0,.08,0]},{yaw,pitch,boom});
    }
    let passageShown=false;
    const plantBaseScale=isWatering?t.obj.scale.x:1;
    function pose(f){
      if(t.item)t.obj.position.z=.42+.53*f;
      if(t.to){
        if(data.hinge)data.hinge.rotation.y=(t.hingeDirection??1)*1.42*Math.min(1,f/.53);
        if(data.glass)data.glass.position.x=data.glass.userData.startX*(1-2*Math.min(1,f/.55));
        if(t.stairPose){
          const sp=t.stairPose(f);
          character.position.set(sp.pos.x,sp.pos.y+.02,sp.pos.z);
          character.rotation.y=sp.yaw;
          turnTargetYaw=sp.yaw;
          cameraGoal={yaw:sp.yaw+Math.PI,pitch:.22};
        }else{
          const step=T.MathUtils.smoothstep(f,.32,.93);
          character.position.x=T.MathUtils.lerp(home.x,t.origin[0],step);
          character.position.z=T.MathUtils.lerp(home.z,t.origin[2],step);
          if(t.stair){const p=t.stair(f);character.position.copy(p);character.position.y+=.06}
        }
        // Keep the actual walk visible until the old fade-to-black cue.
        if(!passageShown&&f>=(t.stairPose?.84:.77)){
          passageShown=true;
          onStateChange?.({passage:t});
        }
      }
      if(t.key==='parts'&&model.blog&&drawers)drawers.forEach((drawer,i)=>drawer.position.z=.372+f*(.093+i*.044));
      if(sliding)sliding.position.x=.75+.41*f;
      if(wineDoors)wineDoors.forEach(p=>{p.position.x=T.MathUtils.lerp(p.userData.closedX,p.userData.openX,f)});
      if(lid){
        const baseY=lid.userData?.restY??1.55;
        lid.position.y=baseY+.34*f;
        lid.rotation.z=-.20*f;
        potSteam?.setBoost(f);
      }
      if(fridgeDoor){
        fridgeDoor.rotation.y=1.18*f;
        if(fridgeLight)fridgeLight.intensity=1.85*f;
        if(fridgeLedBar)fridgeLedBar.material.opacity=.05+.90*f;
      }
      if(sofaSeat){
        const sp=seatPose(character.userData.form,sofaSeat);
        if(sofaSeat.kind==='bed'){model.bedroom.fitPillow(sp);bedTransfer(f,home,homeYaw,sp);return;}
        if(sofaSeat.kind==='massage'){
          sofaTransfer(f,home,homeYaw,sofaSeat,sp);
          data.massage(reduced?null:0,reduced?1:0,character.userData.form,T.MathUtils.smoothstep(f,.24,.72));
          return;
        }
        sofaTransfer(f,home,homeYaw,sofaSeat,sp);
      }
      if(lounger){
        // Two-step natural side entry: Phase A steps UP & OVER onto open front seat cushion; Phase B reclines gently back!
        const stepIn=T.MathUtils.smoothstep(f,0,.56);
        const reclineP=T.MathUtils.smoothstep(f,.46,1);
        const targetPos=placeOnLounger(lounger,reclineP,0);
        // Step-over vertical arc so shoes lift cleanly above the low side rail (zero wood clipping!)
        const arcY=.16*Math.sin(Math.PI*stepIn);
        character.position.set(
          T.MathUtils.lerp(home.x,targetPos.x,stepIn),
          T.MathUtils.lerp(home.y,targetPos.y,stepIn)+arcY,
          T.MathUtils.lerp(home.z,targetPos.z,stepIn)
        );
        character.rotation.y=homeYaw+wrapAngle(lounger.facing-homeYaw)*stepIn;
        turnTargetYaw=character.rotation.y;
        seated=reclineP;
        if(action)action.reclineWeight=reclineP;
        character.userData.rig.body.rotation.x=targetPos.recline;
      }
      if(isWatering){
        // Animated watering can lift -> tilt & splash glistening 3D droplets -> gentle return!
        const can=data.wateringCan, [rx,ry,rz]=can.userData.restPos;
        const lift=f<.22?T.MathUtils.smoothstep(f,0,.22):f>.82?1-T.MathUtils.smoothstep(f,.82,1):1;
        const pour=f>=.18&&f<=.84?Math.sin(Math.PI*T.MathUtils.clamp((f-.18)/.66,0,1)):0;
        can.position.set(T.MathUtils.lerp(rx,-.30,lift),T.MathUtils.lerp(ry,.82,lift),T.MathUtils.lerp(rz,.12,lift));
        can.rotation.z=-.72*pour;
        character.userData.rig.body.rotation.x=.11*lift;
        // Animate 14 glistening water droplets arcing from the tilted spout down onto the foliage!
        if(data.droplets){
          data.droplets.visible=pour>.12;
          if(data.droplets.visible){
            for(const d of data.dropMeshes){
              const cyc=(f*3.2+d.userData.offset)%1;
              d.position.set(
                -.08+cyc*.16+d.userData.spreadX*cyc,
                .96-.42*cyc*cyc,
                .08+d.userData.spreadZ*cyc
              );
              d.visible=cyc<.94;
            }
          }
        }
        // Subtle joyful leaf rustle while watered
        t.obj.scale.setScalar(plantBaseScale*(1+.035*Math.sin(f*Math.PI*4)*pour));
      }
      if(t.key==='portrait')character.userData.rig.body.rotation.x=-.16*f;
    }
    function open(){
      action=null;
      if(sofaSeat){
        sofaSitting={sofaSeat,home,homeYaw,target:t,started:seconds,massageStrength:0};
        if(data.massage)updateMassage(sofaSitting,reduced?1:0,1);
        contacts.forEach(p=>p.visible=false);
        cameraGoal=t.key==='sofa'
          ? {yaw:sofaSeat.facing-.42,pitch:.29}
          : {yaw:sofaSeat.facing+Math.PI-.36,pitch:.14};
        if(t.key==='resumeSeat')cameraGoal={yaw:0,pitch:.05};
        if((t.key==='sofa'||t.key==='resumeSeat')&&reduced){yaw=cameraGoal.yaw;pitch=cameraGoal.pitch;cameraGoal=null;}
        if(sofaSeat===model.blog?.chair?.userData.sofaSeat){
          onStateChange?.({blogSeat:activeRoom});
        }else if(t.key==='bed'){
          cameraGoal=null;
          const sp=seatPose(character.userData.form,sofaSeat);
          placeBed(character,sp);seated=0;
          if(!reduced)focusBed();
          onStateChange?.({bedroomRest:'bed',curtainClosed:model.bedroom.curtainClosed});
          if(t.readPhone)select('phone');
        }else if(t.key==='window'){
          cameraGoal=null;
          if(!reduced)director?.focus({yaw:.30,pitch:.12,boom:2.65,pivotOffset:[.12,.11,-.17]},{yaw,pitch,boom});
          onStateChange?.({bedroomRest:'window',curtainClosed:model.bedroom.curtainClosed});
        }else if(sofaSeat.kind==='massage'){
          cameraGoal={yaw:sofaSeat.facing-.70,pitch:.36};
          if(reduced){yaw=cameraGoal.yaw;pitch=cameraGoal.pitch;cameraGoal=null;}
          onStateChange?.({massageSitting:true});
        }else if(t.key==='pc'){
          data.setPower(true);
          if(reduced){
            HouseTripoChibiLoader.animate(character,0,false,seated,seatAnimation(character));
            updateSeatAccessories();
            cameraView(0,true);
            renderer.render(scene,camera);
          }
          onStateChange?.({gamesSitting:true});
          onVisit(t);
        }else onStateChange?.(data.tableSeat?{mahjongSitting:true}:{sofaSitting:true});
        return;
      }
      if(lounger){
        lounging={lounger,home,target:t,started:seconds};
        contacts.forEach(p=>p.visible=false);
        cameraGoal={yaw:lounger.facing+Math.PI+.42,pitch:-.18};
        onStateChange?.({lounging:true});
        return;
      }
      if(isWatering){
        const can=data.wateringCan, [rx,ry,rz]=can.userData.restPos;
        can.position.set(rx,ry,rz);can.rotation.z=0;
        if(data.droplets)data.droplets.visible=false;
        character.userData.rig.body.rotation.x=0;
        const nextCount=Number(localStorage.getItem('whale_plant_waters')||0)+1;
        localStorage.setItem('whale_plant_waters',String(nextCount));
        applyPlantGrowth(model.balcony?.waterPlant);
        HouseTripoChibiLoader.setExpression(character,'happy',2200);
        onStateChange?.({toast:`💧 浇水完成！阳台小绿植已被照看 ${nextCount} 次，小花苞更精神啦`});
        return;
      }
      resting={position:home,undo:()=>pose(0)};onVisit(t);
    }
    crossing=Boolean(t.to);
    if(reduced){pose(1);open()}else action={elapsed:0,sofaSeat,portal:Boolean(t.to),duration:t.stair?2.65:isWatering?1.45:lounger?1.15:sofaSeat?(sofaSeat.kind==='bed'?1.70:sofaSeat.kind==='massage'?1.28:1.10):t.to?.94:.62,stairDir:t.stairDir||0,isLounger:Boolean(lounger),reclineWeight:0,update:pose,finish:open,
      ...(sofaSeat?.kind==='bed'?{cancel(){character.position.copy(home);character.rotation.set(0,homeYaw,0,'XYZ');turnTargetYaw=homeYaw;seated=0;model.bedroom.fitPillow();}}:data.massage&&{cancel(){data.massage(0,0,null,0);seated=0;character.position.copy(home);character.rotation.y=homeYaw;}})};
  }
  function handlePointer(e){
    if(!model||e.button!==0)return;
    const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height);ray.setFromCamera(pointer,camera);
    const found=ray.intersectObject(model.root,true)[0];
    const hit=character.visible&&ray.intersectObject(character,true)[0];
    if(hit&&(!found||hit.distance<found.distance)){
      // Chat.open owns the greeting, including clicks on the character and chat button.
      onStateChange?.({characterClick:true});
      return;
    }
    if(!found)return;
    let o=found.object;while(o&&o!==model.root&&!o.userData.key)o=o.parent;
    if(o?.userData.key){select(o.userData.key);return}
    if(Math.abs(found.point.y-(model.level||0))>.17)return;
    const {x,z}=found.point;
    const door=model.portals.find(d=>Math.hypot(x-d.origin[0],z-d.origin[2])<.28);
    if(door)select(door.key);else if(nav.legal([x,z]))move([x,z]);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(finaleView||overview||e.button!==0||drag||crossing)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)<5&&!drag.moved)return;
    drag.moved=true;cameraGoal=null;director?.cancel();yaw=drag.yaw-dx*.007;
    pitch=T.MathUtils.clamp(drag.pitch+dy*.005,activeRoom==='balcony'?-.42:-.12,.70);
  });
  canvas.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const click=!drag.moved;drag=null;if(click)handlePointer(e);
  });
  function releaseDrag(e){if(drag?.id===e.pointerId)drag=null;}
  canvas.addEventListener('pointercancel',releaseDrag);
  canvas.addEventListener('lostpointercapture',releaseDrag);
  const movement=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  window.addEventListener('keydown',e=>{
    if(finaleView||overview||!model||crossing||document.querySelector('dialog[open]')||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.target.isContentEditable||!movement.includes(e.code))return;
    e.preventDefault();
    if(sofaSitting||lounging)standUp();
    else if(!action?.leavingSeat&&!keys.size&&(path.length||action||resting))stop();
    if(!action?.leavingSeat)director?.cancel();
    keys.add(e.code);
  });
  window.addEventListener('keyup',e=>{keys.delete(e.code);});
  window.addEventListener('blur',()=>{keys.clear();drag=null});
  // Ease into forward travel as the body finishes its pivot. Use the actual
  // velocity for keys since inertia can briefly oppose a new input direction.
  function forwardWeight(error){
    return 1-T.MathUtils.smoothstep(Math.abs(error),.55,Math.PI/2);
  }
  function walkKeys(dt){
    if(action?.leavingSeat)return false;
    const down=(a,b)=>Number(keys.has(a)||keys.has(b));
    const forward=down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),side=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
    const norm=Math.hypot(forward,side);
    const form=character.userData.form;
    const speed=(character.userData.config?.walkSpeed??2.25);
    const vx=norm?(side*Math.cos(yaw)-forward*Math.sin(yaw))*speed/norm:0;
    const vz=norm?(-side*Math.sin(yaw)-forward*Math.cos(yaw))*speed/norm:0;
    keyTarget.set(vx,vz);
    const child=form==='child-happy',teen=form==='teen-melancholy';
    const acceleration=child?8.5:teen?2.6:9;
    keyDelta.subVectors(keyTarget,keyVelocity).clampLength(0,acceleration*dt);
    keyVelocity.add(keyDelta);
    if(norm)setTurnTarget(keyVelocity.x,keyVelocity.y);
    const travelAngle=Math.atan2(keyVelocity.x,keyVelocity.y);
    const keyAlign=forwardWeight(wrapAngle(travelAngle-character.rotation.y));
    const dx=keyVelocity.x*dt*keyAlign,dz=keyVelocity.y*dt*keyAlign;
    if(Math.abs(dx)<1e-8&&Math.abs(dz)<1e-8)return norm>0;
    const p=character.position, startX=p.x, startZ=p.z;
    if(nav.legal([p.x+dx,p.z+dz])){
      p.x+=dx;p.z+=dz;
    }else{
      if(nav.legal([p.x+dx,p.z]))p.x+=dx;
      if(nav.legal([p.x,p.z+dz]))p.z+=dz;
    }
    for(const door of model.portals){
      const distance=Math.hypot(p.x-door.approach[0],p.z-door.approach[1]);
      const guardDist=door.isStair?.78:.52;
      if(door===doorGuard){if(distance>guardDist)doorGuard=null;else continue}
      if(!norm)continue;
      if(door.isStair){
        if(HouseNavigation.entersStair(door,p.x,p.z,p.x-startX,p.z-startZ)
          && HouseNavigation.entersStair(door,p.x,p.z,vx,vz)){
          select(door.key);break;
        }
      }else if(HouseNavigation.facesDoor(door,p.x,p.z,character.rotation.y)){
        const nx=-Math.sin(door.obj.rotation.y),nz=-Math.cos(door.obj.rotation.y);
        const direction=(vx*nx+vz*nz)/Math.hypot(vx,vz);
        if(direction>=.72&&dx*nx+dz*nz>0){select(door.key);break;}
      }
    }
    return norm>0||keyVelocity.lengthSq()>.0001;
  }
  // At an interior exit a brief, deliberate look is enough, including after
  // click-to-walk. Never pull a passer-by into a corridor door or a staircase.
  function checkFacingExit(dt){
    let next=null;
    // Point-and-click paths don't run the keyboard guard release.
    if(doorGuard&&!doorGuard.isStair&&
      Math.hypot(character.position.x-doorGuard.approach[0],character.position.z-doorGuard.approach[1])>.52){
      doorGuard=null;
    }
    if(activeRoom!=='living'&&activeRoom!=='gallery'&&!action&&!crossing&&!pending&&!path.length
      &&!keys.size&&keyVelocity.lengthSq()<.01&&!sofaSitting&&!lounging&&!resting&&!finaleView
      &&Math.abs(angularVelocity)<.35&&!document.querySelector('dialog[open]')){
      const p=character.position;
      next=model.portals.find(door=>door!==doorGuard&&
        HouseNavigation.facesDoor(door,p.x,p.z,character.rotation.y,true))||null;
    }
    if(next!==facingExit){facingExit=next;exitDwell=0;}
    if(next&&(exitDwell+=dt)>=.20)select(next.key);
  }
  function tick(t){
    frame=requestAnimationFrame(tick);
    if(document.hidden||!model||(crossing&&!action))return;
    if(overview){dollhouse.render(renderer,t,activeWeather,roomLightMode());return;}
    if(t-lastDraw<14)return;
    if(document.querySelector('dialog[open]:not(#mahjong-dialog)')&&!action&&!['bedroom','hallBath'].includes(activeRoom))return;
    const dt=Math.min(.10,(t-(previous||t))/1000);previous=t;lastDraw=t;seconds+=dt;
    const actor=character,room=activeRoom,fromX=actor.position.x,fromY=actor.position.y,fromZ=actor.position.z;
    const form=actor.userData.form;
    if(path.length){const [x,z]=path[0];setTurnTarget(x-character.position.x,z-character.position.z)}
    const bedMotion=(sofaSitting||action)?.sofaSeat?.kind==='bed';
    const walking=walkKeys(dt);
    const turn=bedMotion||action?.leavingSeat
      ?{turnError:0,turnDelta:0,angularVelocity:0,angularAcceleration:0,turnStarted:false}
      :updateFacing(dt,form);
    const baseWalk=(character.userData.config?.walkSpeed??2.45);
    const brake=form==='child-happy'?7:form==='teen-melancholy'?2.2:6;
    const accel=form==='child-happy'?9.5:form==='teen-melancholy'?3.2:7;
    const maxSpeed=path.length?Math.min(baseWalk,Math.sqrt(2*brake*pathRemaining)):0;
    const speedChange=(maxSpeed>pathSpeed?accel:brake)*dt;
    pathSpeed+=Math.sign(maxSpeed-pathSpeed)*Math.min(Math.abs(maxSpeed-pathSpeed),speedChange);
    let distance=dt*pathSpeed;
    distance*=forwardWeight(turn.turnError);
    while(path.length){const [x,z]=path[0],dx=x-character.position.x,dz=z-character.position.z,d=Math.hypot(dx,dz);
      if(distance<=0&&d>1e-8)break;
      if(d>.003)setTurnTarget(dx,dz);
      if(d<=Math.max(distance,1e-8)){character.position.x=x;character.position.z=z;path.shift();distance=Math.max(0,distance-d);pathRemaining=Math.max(0,pathRemaining-d);if(!path.length)arrive()}
      else{character.position.x+=dx/d*distance;character.position.z+=dz/d*distance;pathRemaining=Math.max(0,pathRemaining-distance);distance=0}}
    checkFacingExit(dt);
    const activeStairDir=action?.stairDir||0;
    if(action){const a=action;a.elapsed+=dt;const k=Math.min(1,a.elapsed/a.duration);const eased=a.stairDir||a.sofaSeat||a.phoneRollAction?k:k*k*(3-2*k);a.update(eased);if(k===1)a.finish()}
    const traveled=!reduced&&actor===character&&room===activeRoom
      ?Math.hypot(actor.position.x-fromX,activeStairDir?(actor.position.y-fromY)*.65:0,actor.position.z-fromZ):0;
    if(!bedMotion&&traveled>.018&&seated<.1)window.HouseAudio?.play('step');
    const activeRecline=lounging?1:(action?.reclineWeight||0);
    if(sofaSitting){
      const sp=seatPose(form,sofaSitting.sofaSeat);
      character.position.set(sp.x,sp.y,sp.z);
      if(sofaSitting.sofaSeat.kind==='bed')placeBed(character,sp,sofaSitting.phoneRoll||0);
      if(sofaSitting.sofaSeat.kind==='massage'){
        updateMassage(sofaSitting,reduced?1:T.MathUtils.smoothstep(seconds-sofaSitting.started,0,1.35),1);
      }
    }
    const talking=Boolean(chatBridge?.isTalking?.());
    // A chat pivot should not start a full walk cycle and swing the sleeves through the apron.
    HouseTripoChibiLoader.animate(character,reduced?0:seconds,
      !reduced&&!bedMotion&&(traveled>0||(!talking&&Math.abs(turn.angularVelocity)>.08)||walking||path.length>0||crossing),seated,
      {dt,distance:bedMotion?0:traveled,stairDir:activeStairDir,reclining:activeRecline,...seatAnimation(character),...turn});
    if(sofaSitting?.sofaSeat.kind==='bed')model.bedroom.holdPhone(character,sofaSitting.phoneRoll||0,reduced?0:seconds);
    if(sofaSitting?.gameWon){
      sofaSitting.gameWon=false;
      sofaSitting.celebrationAt=seconds;
      HouseTripoChibiLoader.setExpression(character,'happy',1800);
    }
    if(!reduced&&sofaSitting?.celebrationAt!==undefined){
      const age=seconds-sofaSitting.celebrationAt;
      const nod=Math.sin(Math.PI*Math.min(age/.72,1))**2;
      const form=character.userData.form;
      character.userData.rig.head.rotation.x+=(form==='child-happy'?.13:form==='teen-melancholy'?.065:.09)*nod;
    }
    if(action?.teaReach){
      const rig=character.userData.rig, reach=action.teaReach;
      rig.head.rotation.x+=.13*reach;
      const arm=rig.rightArm||rig.arms?.[0];
      arm?.shoulder?.rotateX(-.68*reach);
      if(arm?.isObject3D)arm.rotateX(-.68*reach);
      (rig.rightElbow||arm?.elbow)?.rotateX(-.58*reach);
    }
    if(action?.isLounger&&action.reclineWeight>0){
      const lObj=lounging?.lounger||model.targets.find(x=>x.key==='chair')?.obj.userData.lounger;
      if(lObj)character.userData.rig.body.rotation.x=placeOnLounger(lObj,action.reclineWeight,0).recline;
    }
    if(lounging&&!action){
      const rockSpeed=form==='child-happy'?1.65:form==='teen-melancholy'?.85:1.15;
      const rockAmp=form==='child-happy'?.082:form==='teen-melancholy'?.042:.060;
      const rockAngle=reduced?0:Math.sin((seconds-lounging.started)*rockSpeed)*rockAmp;
      lounging.lounger.rockPivot.rotation.x=rockAngle;
      const pos=placeOnLounger(lounging.lounger,1,rockAngle);
      character.position.set(pos.x,pos.y,pos.z);
      character.userData.rig.body.rotation.x=pos.recline;
    }
    if(cameraGoal&&!drag){
      const k=1-Math.exp(-dt*2.8);
      yaw+=wrapAngle(cameraGoal.yaw-yaw)*k;
      pitch=T.MathUtils.lerp(pitch,cameraGoal.pitch,k);
      if(Math.abs(wrapAngle(cameraGoal.yaw-yaw))<.005&&Math.abs(cameraGoal.pitch-pitch)<.005)cameraGoal=null;
    }
    model.mahjong?.update(dt,seconds);
    model.blog?.update(seconds,dt,reduced);
    model.games?.update(seconds,dt,reduced);
    model.bath?.update(seconds,dt,reduced);
    if(model.bedroom){
      model.bedroom.update(seconds,dt,reduced);
      light.intensity=(model.bedroom.baseSun??light.intensity)*model.bedroom.windowGain;
    }
    const balcony=model.balcony||model.living?.balconyVista;
    if(balcony){
      balcony.sky?.update(dt,seconds,camera,reduced);
      if(!reduced){
        balcony.photoFrames.forEach((pf,i)=>{
          pf.rotation.z=pf.userData.baseRotZ+.035*Math.sin(seconds*1.45+i*1.1);
          pf.rotation.x=.047*Math.sin(seconds*1.11+i*1.73);
        });
      }
    }
    const kitchen=activeRoom==='living'?model.living?.kitchenVista:model.kitchen;
    kitchen?.update(seconds,dt,reduced);
    if(activeRoom==='living'||activeRoom==='balcony'){
      window.HouseStickers?.update3D(model.root,seconds,reduced);
    }
    // Bed poses own the face and arms through pickup, reading and put-down.
    if(!reduced&&!bedMotion)charActions?.update({
      dt,time:seconds,character,roomId:activeRoom,weather:activeWeather,lightMode:roomLightMode(),
      moving:traveled>.001||walking||path.length>0,
      seated,lounging:Boolean(lounging),sofaSitting:Boolean(sofaSitting),
      actionBusy:Boolean(action||crossing),
      cameraPos:camera.position,talking,
      hotspots:model?.kitchen?{stovePos:model.kitchen.stovePos}:model?.blog?{deskPos:model.blog.deskPosition,readingSeat:sofaSitting?.target.key==='studySeat',whalePos:model.blog.whalePos}:null,
      onWhisper(msg){onStateChange?.({toast:msg});},
    });
    // Smooth architectural dimming interpolation for lamps, shades, LED strips & chandelier sparkles
    const dimK=reduced?1:(1-Math.exp(-dt*9.5));
    if(model?.lamps){
      for(let i=0;i<model.lamps.length;i++){
        const l=model.lamps[i];
        if(typeof l.userData.targetIntensity==='number'){
          l.intensity=T.MathUtils.lerp(l.intensity,l.userData.targetIntensity,dimK);
        }
      }
    }
    const dimShades=[...(model.living?.shades||[]),...(model.shades||[])];
    for(const sh of dimShades){
      if(typeof sh.userData.targetEmissive==='number'){
        sh.emissiveIntensity=T.MathUtils.lerp(sh.emissiveIntensity,sh.userData.targetEmissive,dimK);
      }
    }
    const dimStrips=[...(model.living?.ledStrips||[]),...(model.ledStrips||[])];
    for(const strip of dimStrips){
      if(strip.userData.targetColor)strip.color.lerp(strip.userData.targetColor,dimK);
    }
    if((activeRoom==='living'||activeRoom==='gallery')&&model.living){
      sparkleGain=T.MathUtils.lerp(sparkleGain,sparkleTarget,dimK);
      if(model.living.chandelier)model.living.chandelier.update(reduced?0:seconds,sparkleGain);
      model.living.fireplace?.update(reduced?0:seconds,dt);
      if(activeRoom==='living'&&model.living.updateTv&&!reduced)model.living.updateTv(seconds);
    }
    updateSeatAccessories();
    cameraView(dt);if(!lounging)plantFeet();
    model.bedroom?.reflect(renderer,scene,camera,character,seconds);
    renderer.render(scene,camera);
  }
  new ResizeObserver(resize).observe(canvas);frame=requestAnimationFrame(tick);
  window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);model?.deactivate?.();});window.addEventListener('pageshow',e=>{if(e.persisted)frame=requestAnimationFrame(tick)});
  function updateMahjong({guests,activity}){
    if(activeRoom!=='mahjong'||!model?.mahjong||sofaSitting?.target.key!=='mahjongSeat')return;
    if(guests)model.mahjong.seat(guests);
    if(activity!==undefined)model.mahjong.activity(activity);
  }
  function setGamesMood(mode,immediate=false){
    const next=['ice','violet','warm'].includes(mode)?mode:'ice';
    if(activeRoom==='games'){
      model.targets.find(t=>t.key==='pc')?.obj.userData.setMood(next,immediate||reduced);
      window.HouseState?.set('gamesMood',next);
    }
    return next;
  }
  function celebrateGame(){
    if(activeRoom==='games'&&sofaSitting?.target.key==='pc')sofaSitting.gameWon=true;
    charActions?.trigger('cheer',1.65);
    HouseTripoChibiLoader?.setExpression(character,'happy',1800);
  }
  function showDollhouse(enabled){
    if(crossing)stop();
    resetPointer();
    if(overview===enabled)return;
    overview=enabled;
    previous=lastDraw=0;
    keys.clear();drag=null;
    dollhouse.setActive(enabled);
    if(enabled){
      document.getElementById('room-guide').hidden=true;
      document.getElementById('near-prompt').hidden=true;
      pinLayer.hidden=true;
    }else drawPins();
  }
  function updateGuideLocale(){
    dollhouse.translate();roomGuide.translate();
    for(const pin of pinLayer.children)pin.textContent=HouseI18n.label(activeRoom,pin.dataset.key);
    drawPins();
  }
  function showGuide(enabled){guideVisible=enabled;drawPins();}
  function triggerEmote(name,duration=1.6){
    charActions?.trigger(name,duration);
    if(name==='wave'||name==='bow'||name==='cheer'||name==='happy'){
      // The loader's happy reaction also swings both arms and hops. Chat has its own
      // pose, so only request a blink here, without starting a second body animation.
      if(character.userData.blink)character.userData.blink.forced=character.userData.form==='child-happy'?.19:.28;
    }
  }
  function setAquariumFinale(flag){
    if(activeRoom!=='aquarium'||!model?.blog?.runFinale)return false;
    if(flag){
      stop();resetPointer();keys.clear();camera.getWorldDirection(direction);
      finaleView={camera:new T.Vector3(.13,2.17,3.54),aim:new T.Vector3(-.25,1.90,-1.47),
        look:camera.position.clone().addScaledVector(direction,4.2)};
      document.getElementById('stage').classList.add('aquarium-finale');
    }else{
      finaleView=null;character.visible=true;
      document.getElementById('stage').classList.remove('aquarium-finale');
    }
    model.blog.runFinale(Boolean(flag),seconds);return true;
  }
  function focusCharacter(){
    if(overview||!model)return;
    const chatBoom=2.05;
    if(!sofaSitting&&!lounging&&!action&&!crossing){
      const dx=camera.position.x-character.position.x,dz=camera.position.z-character.position.z;
      setTurnTarget(dx,dz);
      const faceYaw=Math.atan2(dx,dz);
      director?.focus({yaw:faceYaw,pitch:.13,boom:chatBoom,speed:3.2},{yaw,pitch,boom});
    }else if(sofaSitting||lounging){
      director?.focus({yaw:character.rotation.y+.18,pitch:.15,boom:chatBoom,speed:3.0},{yaw,pitch,boom});
    }
  }
  return {get currentForm(){return character.userData.form},load,prepareRoom,select,cycleView,setAquariumFinale,toggleHallDoor,get hallDoorOpen(){return activeRoom==='hallBath'&&Boolean(model?.blog?.doorOpen)},toggleHallShower,get hallShowerOn(){return activeRoom==='hallBath'&&Boolean(model?.blog?.showerOn)},showDollhouse,showGuide,updateGuideLocale,updateMahjong,setGamesMood,celebrateGame,toggleBedroomCurtain,toggleSleepNoise,switchForm,setOutfit,setBedroomPanel,stop,illumination,setBalconySky,setWeather:setBalconySky,setIndoorLight,cycleIndoorLight,standUp,triggerEmote,focusCharacter,makeChatPet(signal,still){return HouseChatPet.bake(renderer,signal,still)},setChatBridge(b){chatBridge=b},restoreCamera(){if(!sofaSitting?.phoneRoll)director?.restore()},cancelCamera(){director?.cancel()},resourceStats(){return roomCache?.stats()||null},portrait:()=>portraitData,outfitPreview:()=>fittingCanvas,showDoors(flag){showDoors=flag;drawPins()},get lightDescription(){return appearance},get indoorLight(){return roomLightMode()},get weather(){return balconySkyMode},get isLounging(){return Boolean(lounging)},get isSeatedMode(){return Boolean(lounging||sofaSitting)}};
};
