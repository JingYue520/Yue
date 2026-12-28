window.HouseBedroom = (() => {
  const T=THREE;
  const prompts={
    bed:'🛏️ 躺上云朵大床休息',window:'🍵 坐上飘窗看天色',curtain:'🪟 开合双层窗帘',
    phone:'📱 查看充电中的手机 · 个人动态',wardrobe:'打开衣柜 · 穿搭图鉴',
    mirror:'🪞 照照全身镜',portrait:'查看入住纪念照',lightSwitch:'切换卧室灯光'
  };
  const mix=T.MathUtils.lerp;
  const sleepForm={
    chibi:{x:-2.72,y:.91,pitch:-1.39,head:.155},
    'child-happy':{x:-2.81,y:.873,pitch:-1.388,pillowX:-3.77,pillowY:.756,pillowWidth:.56,hip:-.225,knee:.43,ankle:-.27,roll:.055,back:.014,cloth:-.059,head:.155},
    'teen-melancholy':{x:-2.79,y:.912,pitch:-1.39,pillowX:-3.79,pillowY:.8,hip:-.221,knee:.45,ankle:-.30,roll:.068,back:-.03,cloth:-.054,head:.155},
  };
  // The feet stay near the fold; the shoulders lead the turn towards the bedside tray.
  function bedPose(form,phase=0){
    const p=sleepForm[form]||sleepForm.chibi;
    const ease=T.MathUtils.smoothstep,reach=ease(phase,.04,.47),read=ease(phase,.56,.94);
    const lean=reach-.58*read,twist=(.32)*lean;
    const slide=(.53)*lean;
    return {...p,form,x:p.x-(.185)*lean,y:p.y+.033*lean+.018*read,
      z:.57+slide,yaw:Math.PI/2+twist,pitch:p.pitch+.024*lean+.057*read,
      roll:(p.roll||0)+.51*reach-.19*read,pillowZ:.57+slide+(.97)*Math.sin(twist),
      pillowX:p.pillowX-(.14)*lean,pillowY:p.pillowY+.044*lean+.079*read,phase};
  }
  function makeMirror(surface){
    const camera=new T.PerspectiveCamera(),projector=new T.Matrix4(),bias=new T.Matrix4().set(
      .5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
    const frustum=new T.Frustum(),matrix=new T.Matrix4(),world=new T.Vector3(),normal=new T.Vector3();
    const viewPlane=new T.Plane(),clip=new T.Vector4(),q=new T.Vector4(),look=new T.Vector3();
    const uniforms={mirrorMap:{value:null},projector:{value:projector},ready:{value:0}};
    surface.material.dispose();
    surface.material=new T.ShaderMaterial({
      uniforms,vertexShader:`
        uniform mat4 projector;
        varying vec4 reflectionUV;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position,1.);
          reflectionUV = projector * worldPosition;
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }`,
      fragmentShader:`
        uniform sampler2D mirrorMap;
        uniform float ready;
        varying vec4 reflectionUV;
        void main() {
          vec3 reflected = texture2DProj(mirrorMap,reflectionUV).rgb;
          gl_FragColor=vec4(mix(vec3(.19,.16,.14),reflected*vec3(.98,.97,.96),ready),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const drawSize=new T.Vector2(),actorPosition=new T.Vector3();
    let target=null,last=-Infinity;
    function release(){
      target?.dispose();target=null;uniforms.mirrorMap.value=null;uniforms.ready.value=0;last=-Infinity;
    }
    function render(renderer,scene,viewer,actor,time){
      surface.getWorldPosition(world);
      normal.set(0,0,1).transformDirection(surface.matrixWorld);
      const dist=normal.dot(camera.position.copy(viewer.position).sub(world));
      if(dist<=.025)return;
      frustum.setFromProjectionMatrix(matrix.multiplyMatrices(viewer.projectionMatrix,viewer.matrixWorldInverse));
      actor.getWorldPosition(actorPosition);
      const interval=actorPosition.distanceToSquared(world)<4.5**2?.016:.059;
      if(!frustum.intersectsObject(surface)||time-last<interval-1e-6)return;
      renderer.getDrawingBufferSize(drawSize);
      const width=T.MathUtils.clamp(drawSize.x,1280,2048),height=T.MathUtils.clamp(drawSize.y,900,2048);
      if(!target){
        const hdr=renderer.extensions.has('EXT_color_buffer_float');
        target=new T.WebGLRenderTarget(width,height,{
          type:hdr?T.HalfFloatType:T.UnsignedByteType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,
          samples:Math.min(4,renderer.capabilities.maxSamples||0)
        });
        uniforms.mirrorMap.value=target.texture;
      }else if(target.width!==width||target.height!==height)target.setSize(width,height);
      camera.position.copy(viewer.position).addScaledVector(normal,-2*dist);
      viewer.getWorldDirection(look).reflect(normal).add(camera.position);
      camera.up.copy(viewer.up).transformDirection(viewer.matrixWorld).reflect(normal);
      camera.far=viewer.far;
      camera.near=viewer.near;
      camera.lookAt(look);camera.updateMatrixWorld();
      camera.projectionMatrix.copy(viewer.projectionMatrix);
      viewPlane.setFromNormalAndCoplanarPoint(normal,world).applyMatrix4(camera.matrixWorldInverse);
      clip.set(viewPlane.normal.x,viewPlane.normal.y,viewPlane.normal.z,viewPlane.constant);
      const e=camera.projectionMatrix.elements;
      q.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
      const dot=clip.dot(q);
      if(Math.abs(dot)<1e-6)return;
      clip.multiplyScalar(2/dot);
      e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1-.003;e[14]=clip.w;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      projector.copy(bias).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse);
      const prev=renderer.getRenderTarget(),shadow=renderer.shadowMap.autoUpdate,visible=actor.visible;
      surface.visible=false;actor.visible=true;renderer.shadowMap.autoUpdate=false;
      try{
        renderer.setRenderTarget(target);
        renderer.clear();
        renderer.render(scene,camera);
        uniforms.ready.value=1;last=time;
      }finally{
        surface.visible=true;actor.visible=visible;renderer.shadowMap.autoUpdate=shadow;
        renderer.setRenderTarget(prev);
      }
    }
    return {render,release};
  }

  function build({root,HM,box,round,mesh,group,cushion,sphere,cyl,stem,floorWood,texture,artFrame,mat,object,decor,targets,lamps,shades,cs,portrait}){
    const oak=floorWood('#c9ae8a'),cream='#ede3d5',warm='#f3eee3',sage='#87967d';
    const linen=color=>HM?.boucle(color)||mat(color);
    const brass=HM?.champagneGold('#b59966')||mat('#b59966');
    const rug=round(root,-2.63,.049,.46,4.45,.034,4.32,.016,linen('#eee6d5'));
    rug.castShadow=false;
    (root.userData.rugs??=[]).push({x:-2.63,z:.46,w:4.45,d:4.32});
    function glow(color,base,role){
      const m=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:base,roughness:.56});
      m.userData={role,baseEmissive:base};shades.push(m);return m;
    }
    function lamp(parent,x,y,z,color,day,night,range,role){
      const light=new T.PointLight(color,day,range,2);
      light.position.set(x,y,z);light.userData={role,dayIntensity:day,nightIntensity:night};
      parent.add(light);lamps.push(light);return light;
    }
    const bed=group(root,-2.83,0,.40);
    round(bed,0,.24,0,3.75,.36,2.43,.13,linen(cream));
    round(bed,0,.478,0,3.71,.24,2.37,.102,linen(warm));
    const mattress=round(bed,0,.66,0,3.69,.23,2.36,.090,'#f6f0e4');
    round(bed,-1.95,.87,0,.18,1.65,2.71,.074,linen('#d8c9b4'));
    const wing=group(root,-4.80,0,.40);
    for(let i=0;i<15;i++){
      const z=(i-7)*.202,end=Math.abs(i-7)/7;
      round(wing,(1-end*end)*.05,.87,z,.11,1.78-.38*end**2,.224,.035,linen('#dacebc'));
    }
    const halo=glow('#ffd29a',.85,'bedroomMain');
    round(root,-4.72,1.59,.40,.058,.026,2.62,.008,halo);
    lamp(root,-4.48,1.62,.42,'#ffd59d',.32,1.24,3.4,'bedroomMain');
    const ceiling=glow('#ffe2b8',1.35,'bedroomMain');
    cyl(root,-.67,3.510,.53,.52,.48,.12,oak,48);
    const dome=sphere(root,-.67,3.419,.53,.44,.062,.44,ceiling);dome.castShadow=false;
    lamp(root,-.64,3.22,.54,'#ffe3bd',5,13,9,'bedroomMain');

    function fabric(parent,x,y,z,width,depth,color,{edge=.09,wave=.024,rotation=0,bedQuilt=false}={}){
      const geometry=new T.PlaneGeometry(width,depth,68,52);
      geometry.rotateX(-Math.PI/2);
      const attr=geometry.attributes.position;
      for(let i=0;i<attr.count;i++){
        const x=attr.getX(i),z=attr.getZ(i),u=x/(width*.5),v=z/(depth*.5);
        const crease=Math.sin(z*18+x*2.4+Math.sin(x*5)*.9)+.48*Math.sin(x*18+z*9)+.27*Math.sin(z*32-x*9);
        const drape=edge*(.71*Math.abs(v)**11+.48*Math.abs(u)**15);
        const contour=bedQuilt?Math.exp(-(z*z)/.25)*(
          .049*Math.exp(-(((x+.94)/.22)**2))
          -.054*Math.exp(-(((x+1.15)/.15)**2))
          -.006*Math.exp(-(((x+.68)/.14)**2))
          +.043*Math.exp(-(((x+.27)/.12)**2))):0;
        attr.setXYZ(i,x+.021*Math.sin(z*7)*Math.abs(u)**7,wave*crease-drape+contour,z+.022*Math.sin(x*10)*Math.abs(v)**6);
      }
      geometry.computeVertexNormals();
      const m=(linen(color)).clone();m.side=T.DoubleSide;m.userData={baseEnv:.32};
      const blank=mesh(parent,geometry,m,x,y,z);blank.rotation.y=rotation;return blank;
    }
    const quilt=fabric(bed,.24,.809,0,3.24,2.48,'#eae3d5',{wave:.025,edge:.16,bedQuilt:true});
    const throwFold=fabric(bed,1.23,.928,0,1.22,2.52,'#9ca78d',{edge:.12,wave:.018,rotation:.014});
    fabric(bed,.99,.972,.86,.80,.53,'#cfbb9f',{edge:.064,wave:.02,rotation:-.18});
    const pillow=cushion(bed,-1.20,.768,0,.55,.16,.68,linen('#f4ece1'));
    // Pull the sage throw over the knees, keeping the woven hem and the far edge on the mattress.
    const cover=throwFold.geometry.attributes.position,flat=cover.array.slice();
    const pad=fabric(bed,1.23,.939,0,1.22,2.52,'#ded4ba',{edge:.12,wave:.018,rotation:.014});
    pad.visible=false;
    const edge=pad.geometry.attributes.position;
    function tuck(pose,blend){
      const turn=pose?.phase||0;
      // The hand sweeps over the top corner. Let it fold away from the shoulder.
      const reach=T.MathUtils.smoothstep(turn,.04,.47),read=T.MathUtils.smoothstep(turn,.54,.95);
      const inner=-3.248+.068*reach+.047*read;
      const lead=mix(-2.21,inner,blend);
      const xc=bed.position.x+throwFold.position.x;
      for(let i=0;i<cover.count;i++){
        const u=flat[3*i]/1.22+.5,z=flat[3*i+2],x=mix(lead,-.99,u);
        const center=(pose?.z??.57)-bed.position.z+Math.max(0,(pose?.x??0)-x)*Math.sin((pose?.yaw??Math.PI/2)-Math.PI/2);
        const dz=(z-center)/(.42);
        const length=1-T.MathUtils.smoothstep(x,-2.85,-2.60);
        const drape=Math.exp(-Math.pow(dz,4))*(1-T.MathUtils.smoothstep(Math.abs(z),.99,1.25));
        const knee=Math.exp(-(((x+(2.98))/.165)**2));
        const hem=T.MathUtils.smoothstep(u,0,.065);
        const rise=(.31)
          +.044*knee+.043*turn-(1-hem)*(.035+.055*reach);
        const h=flat[3*i+1]+blend*(length*drape*rise+.022*Math.sin(15*z+2*x)*length+.028*Math.exp(-(((u-.042)/.04)**2)));
        cover.setXYZ(i,x-xc,h,z);
        edge.setXYZ(i,x-xc-.009,h-.034,z);
      }
      pad.visible=blend>0;
      for(const attr of [cover,edge])attr.needsUpdate=true;
      for(const m of [throwFold,pad]){m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere();}
    }
    const beddingProfile={
      'child-happy':[[-3.42,.075,.15,.32],[-3.195,-.039,.125,.27],[-2.86,.045,.16,.32]],
      'teen-melancholy':[[-3.40,.064,.14,.31],[-3.13,-.046,.12,.28],[-2.86,.046,.16,.32]],
    };
    const quiltVerts=quilt.geometry.attributes.position;
    const quiltRest=Float32Array.from(quiltVerts.array);
    let previousFit='',previousBlend=0;
    function fitBedding(pose,weight=0){
      const form=pose?.form||'',blend=weight;
      const frame=form+Math.round((pose?.phase||0)*90);
      if(frame===previousFit&&blend===previousBlend)return;
      previousFit=frame;
      tuck(pose,blend);previousBlend=blend;
      const profile=beddingProfile[form]||[];
      for(let i=0;i<quiltVerts.count;i++){
        const x=quiltRest[3*i]+bed.position.x+quilt.position.x,z=quiltRest[3*i+2]-((pose?.z??.57)-.4);
        let contour=0;
        for(const [center,rise,width,depth] of profile){
          contour+=rise*Math.exp(-(((x-center)/width)**2)-((z/depth)**2));
        }
        quiltVerts.setY(i,quiltRest[3*i+1]+contour*blend);
      }
      quiltVerts.needsUpdate=true;
      quilt.geometry.computeVertexNormals();
      quilt.geometry.computeBoundingSphere();
    }
    for(const [x,z,angle,color] of [[-1.24,-.75,.08,'#e5d5be'],[-1.58,.97,-.08,'#eee4d3'],[-1.49,-.78,-.10,'#b0b79f']]){
      const pad=cushion(bed,x,.864,z,.59,.23,.55,linen(color),angle);
      pad.rotation.y=angle*1.3;
    }
    const plush=window.HouseLivingLuxury?.buildWhalePillow();
    if(plush){plush.position.set(-1.01,.955,-.81);plush.scale.setScalar(.53);plush.rotation.y=1.38;bed.add(plush);}
    const bear=group(bed,-1.55,.965,1.02);
    cushion(bear,0,.08,0,.23,.25,.18,linen('#dec6a2'));
    sphere(bear,0,.242,.014,.137,.117,.108,linen('#e7d0ae'));
    for(const sign of [-1,1]){
      sphere(bear,sign*.095,.329,0,.046,.051,.038,'#d0b48f');
      sphere(bear,sign*.046,.252,.107,.013,.015,.012,'#67544a');
      sphere(bear,sign*.086,.013,.067,.058,.034,.062,'#e3cbab');
    }
    sphere(bear,0,.222,.114,.065,.049,.028,'#f1dfc2');
    sphere(bear,0,.234,.141,.020,.016,.014,'#6e5749');
    const bedding={mattress,quilt,throwFold,pillow,bed};
    bed.userData.sofaSeat={kind:'bed',facing:Math.PI/2};
    object('bed',bed,-2.83,.40,3.82,2.47,[-1.97,2.21],[-2.75,.89,.42]);
    cs(-2.83,.40,3.7,2.39,{onRug:true,y:.067,pad:1.12,opacity:.35});
    for(const [x,z,yaw] of [[-2.54,1.89,-.26],[-2.91,1.95,.08]]){
      const shoe=group(root,x,.068,z);shoe.rotation.y=yaw;
      cushion(shoe,0,.040,0,.21,.080,.42,linen('#bca88a'));
      cushion(shoe,0,.095,-.067,.219,.133,.26,linen('#efe0c7'));
      cushion(shoe,0,.085,.078,.138,.021,.118,'#a49076');
    }

    const side=group(root,-4.19,0,2.22);
    round(side,0,.39,0,.84,.63,.73,.09,oak);
    round(side,.015,.72,0,.91,.10,.79,.04,oak);
    round(side,.431,.43,0,.037,.41,.60,.015,cream);
    round(side,.461,.50,0,.031,.027,.18,.009,brass);
    const lightStand=group(side,-.10,.77,-.12);
    cyl(lightStand,0,.035,0,.134,.148,.067,brass,40);
    round(lightStand,0,.166,0,.105,.267,.105,.042,'#ddb78e');
    const shade=glow('#ffbd7f',1.65,'bedside');
    const cap=mesh(lightStand,new T.SphereGeometry(1,48,24,0,Math.PI*2,0,Math.PI*.57),shade,0,.278,0);
    cap.scale.set(.245,.16,.245);cap.castShadow=false;
    lamp(lightStand,.12,.22,.105,'#ffc288',2.0,4.6,4.0,'bedside');
    lightStand.userData.key='bedLamp';
    targets.push({key:'bedLamp',obj:lightStand,approach:[-3.16,2.66],origin:[-4.29,1.10,2.10]});
    const radio=group(side,-.19,.77,.24);radio.rotation.y=Math.PI/2;
    round(radio,0,.095,0,.235,.172,.144,.028,'#6d7d70');
    round(radio,-.03,.095,.074,.113,.116,.010,.004,'#302f2b');
    for(let i=0;i<5;i++)box(radio,-.068+i*.018,.095,.082,.004,.086,.004,'#a39783');
    cyl(radio,.064,.12,.077,.024,.024,.017,brass,20).rotation.x=Math.PI/2;
    // A slim charging shelf brings the dock within a child's arm span.
    round(side,.455,.876,-.462,.69,.064,.54,.028,oak);
    round(side,.307,.80,-.32,.052,.18,.12,.014,brass);
    round(side,.690,.92,-.614,.152,.025,.234,.012,'#605959');
    const phone=group(side,.690,.947,-.614);
    phone.scale.setScalar(.77);
    phone.rotation.y=0;
    const screen=document.createElement('canvas');screen.width=160;screen.height=320;
    const ink=screen.getContext('2d'),grad=ink.createLinearGradient(0,0,140,320);
    grad.addColorStop(0,'#384b48');grad.addColorStop(1,'#896956');
    ink.fillStyle=grad;ink.fillRect(0,0,160,320);ink.textAlign='center';ink.fillStyle='#fff0d8';
    ink.font='35px sans-serif';ink.fillText('23:14',80,108);ink.font='14px sans-serif';ink.fillText('98% · 充电中',80,139);
    round(phone,0,0,0,.158,.029,.283,.013,'#65584c');
    const display=mesh(phone,new T.PlaneGeometry(.143,.262),new T.MeshBasicMaterial({map:texture(screen),color:'#c4b6a2'}),0,.016,0);
    display.rotation.x=-Math.PI/2;display.castShadow=false;
    const cord=new T.CatmullRomCurve3([new T.Vector3(.69,.945,-.506),new T.Vector3(.65,.933,-.37),new T.Vector3(.44,.915,-.22),new T.Vector3(.34,.786,-.11),new T.Vector3(.22,.786,.342),
      new T.Vector3(.13,.776,.36),new T.Vector3(-.09,.760,.35),new T.Vector3(-.37,.755,.293),new T.Vector3(-.48,.54,.286)]);
    mesh(side,new T.TubeGeometry(cord,36,.008,8,false),'#d0c3ac',0,0,0);
    const looseCable=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:'#d0c3ac'}));
    looseCable.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(54),3));
    looseCable.visible=false;looseCable.frustumCulled=false;looseCable.raycast=()=>{};
    root.add(looseCable);
    const heldPhone=phone.clone();
    heldPhone.scale.copy(phone.scale);
    heldPhone.visible=false;
    heldPhone.traverse(part=>{part.raycast=()=>{};part.castShadow=false;});
    root.add(heldPhone);
    const screenLight=new T.PointLight('#ffe6bc',0,.52,2);
    screenLight.position.y=.045;
    heldPhone.add(screenLight);
    // A two-link arm solve in world space. The hand and phone share a contact point;
    // the phone never starts moving before the fingers have reached the tray.
    const V=T.Vector3,Q=T.Quaternion;
    const dock=new V(),palm=new V(),screenPoint=new V(),neck=new V(),read=new V(),hand=new V();
    const gripQ=new Q(),cableAt=new V(),usbAt=new V();
    const faceQ=new Q(),parentQ=new Q(),eyeAxis=new V(),aimEuler=new T.Euler(0,0,0,'YXZ');
    // The screen front is +Y, top is -Z. Face the reader instead of the room camera.
    const toScreen=new Q().setFromEuler(new T.Euler(Math.PI/2,0,Math.PI));
    function eyeMidpoint(rig){
      if(!rig.eyeMidpoint){
        const mid=new V();
        for(const lid of rig.blinkPatches){
          if(!lid.geometry.boundingBox)lid.geometry.computeBoundingBox();
          mid.add(lid.geometry.boundingBox.getCenter(new V()));
        }
        rig.eyeMidpoint=rig.blinkPatches.length?mid.multiplyScalar(1/rig.blinkPatches.length):mid.set(0,.10,.17);
      }
      return rig.eyeMidpoint;
    }
    function watchScreen(rig,target,weight){
      // Eyes are painted into the GLB. Solve the ray from the actual eye midpoint,
      // accounting for the offset between the eyes and the neck pivot.
      const {head}=rig,eye=eyeMidpoint(rig);
      const d=eyeAxis.copy(target).sub(neck).applyQuaternion(parentQ.invert()).divideScalar(rig.mesh.scale.x);
      const horizontal=Math.max(.001,Math.hypot(d.x,d.z));
      const yaw=Math.atan2(d.x,d.z)-Math.asin(T.MathUtils.clamp(eye.x/horizontal,-1,1));
      const forward=Math.sqrt(Math.max(.0001,horizontal*horizontal-eye.x*eye.x));
      const pitch=Math.asin(T.MathUtils.clamp(eye.y/Math.hypot(d.y,forward),-1,1))-Math.atan2(d.y,forward);
      aimEuler.set(T.MathUtils.clamp(pitch,-.12,.81),T.MathUtils.clamp(yaw,-.82,.54),0,'YXZ');
      head.quaternion.slerp(faceQ.setFromEuler(aimEuler),weight);
      HouseTripoChibiLoader.restHair(rig);
    }
    function armChain(rig,i){
      const a=rig.arms?.[i],upper=a?.shoulder||(i?rig.leftArm:rig.rightArm);
      const fore=a?.elbow||(i?rig.leftElbow:rig.rightElbow);
      if(!upper||!fore)return null;
      const end=a?a.wrist.position.clone():fore.position.clone().multiplyScalar(.42/.58);
      if(a){
        // Align the palm along the forearm before treating it as one link.
        const q=new Q().setFromUnitVectors(a.grip.clone().normalize(),end.clone().normalize());
        end.setLength(end.length()+a.grip.length());
        return {upper,fore,end,wrist:a.wrist,q};
      }
      return {upper,fore,end};
    }
    function reachHand(chain,target,strength,i){
      const {upper,fore,end,wrist,q}=chain;
      const origin=upper.getWorldPosition(new V()),delta=target.clone().sub(origin);
      const scale=upper.getWorldScale(new V()).x,a=fore.position.length()*scale,b=end.length()*scale;
      const dist=T.MathUtils.clamp(delta.length(),Math.abs(a-b)+.0001,a+b-.0001);
      delta.normalize();
      const pole=new V(1,-.33,i?-.65:.65);
      pole.addScaledVector(delta,-pole.dot(delta)).normalize();
      const along=(a*a+dist*dist-b*b)/(2*dist);
      const bend=delta.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)));
      function aim(bone,axis,dir){
        const local=dir.applyQuaternion(bone.parent.getWorldQuaternion(new Q()).invert()).normalize();
        const rot=new Q().setFromUnitVectors(axis.clone().normalize(),local);
        bone.quaternion.slerp(rot,strength);
      }
      aim(upper,fore.position,bend.clone());
      aim(fore,end,delta.multiplyScalar(dist).sub(bend));
      if(wrist)wrist.quaternion.slerp(q,strength);
      return fore.localToWorld(end);
    }
    function holdPhone(actor,phase,time=0){
      const rig=actor.userData.rig,child=actor.userData.form==='child-happy';
      const smooth=T.MathUtils.smoothstep,grab=smooth(phase,.19,.466),lift=smooth(phase,.48,.89);
      heldPhone.visible=looseCable.visible=phase>.48;
      if(!heldPhone.visible)screenLight.intensity=0;
      phone.visible=!heldPhone.visible;
      if(rig.mesh)window.HouseOutfits?.prepareReach(actor,phase>.18);
      if(!phase)return;
      rig.head.getWorldPosition(neck);
      rig.head.parent.getWorldQuaternion(parentQ);
      const look=smooth(phase,.025,.31);
      phone.getWorldPosition(dock);
      if(!heldPhone.visible)watchScreen(rig,phone.localToWorld(screenPoint.set(0,.016,0)),look);
      if(!grab)return;
      const right=armChain(rig,0),left=armChain(rig,1);
      if(!right||!left){phone.visible=true;heldPhone.visible=looseCable.visible=false;return;}
      // Hold the lower corners. The shorter child arms bring the book-like
      // screen a little closer. Aim from the same neck frame on every frame.
      faceQ.copy(parentQ).multiply(gripQ.setFromEuler(aimEuler.set(child?.69:.61,-.06,0,'YXZ')));
      gripQ.setFromEuler(aimEuler.set(child?.46:.20,0,0)).premultiply(faceQ).multiply(toScreen);
      read.copy(eyeMidpoint(rig)).multiplyScalar(rig.mesh.scale.x);
      read.z+=child?.114:.169;
      read.applyQuaternion(faceQ).add(neck);
      const half=.058,lower=.089;
      palm.copy(dock).add(hand.set(0,.009,-.038));
      palm.lerp(hand.set(half,0,lower).applyQuaternion(gripQ).add(read),lift);
      palm.y+=.061*Math.sin(Math.PI*lift);
      palm.x+=.065*Math.sin(Math.PI*lift);
      const grip=reachHand(right,palm,grab,0);
      if(!heldPhone.visible)return;
      phone.getWorldQuaternion(heldPhone.quaternion);
      heldPhone.quaternion.slerp(gripQ,lift);
      heldPhone.position.copy(grip).sub(hand.set(0,.009,-.038).lerp(palm.set(half,0,lower),lift).applyQuaternion(heldPhone.quaternion));
      const swipe=.012*Math.sin(time*3.8)*smooth(phase,.9,1);
      reachHand(left,hand.set(-half,0,lower+swipe).applyQuaternion(heldPhone.quaternion).add(heldPhone.position),smooth(phase,.63,.94),1);
      screenPoint.set(0,.016*heldPhone.scale.y,0).applyQuaternion(heldPhone.quaternion).add(heldPhone.position);
      watchScreen(rig,screenPoint,look);
      root.worldToLocal(heldPhone.position);
      screenLight.intensity=.26*lift;
      heldPhone.localToWorld(usbAt.set(0,0,.14));root.worldToLocal(usbAt);
      phone.localToWorld(cableAt.set(0,0,.14));root.worldToLocal(cableAt);
      const cable=looseCable.geometry.attributes.position;
      for(let i=0;i<cable.count;i++){
        const t=i/(cable.count-1),sag=Math.sin(Math.PI*t)*lift;
        cable.setXYZ(i,mix(cableAt.x,usbAt.x,t)+.12*sag,
          mix(cableAt.y,usbAt.y,t)-.088*sag,mix(cableAt.z,usbAt.z,t)+.07*sag);
      }
      cable.needsUpdate=true;
    }
    phone.userData.key='phone';
    decor(-4.19,2.22,.94,.83);cs(-4.19,2.22,.92,.85,{y:.068,opacity:.32});
    targets.push({key:'phone',obj:phone,approach:[-3.16,2.66],origin:[-3.50,.947,1.606]});

    const memory=artFrame(root,-4.76,2.20,.40,1.22,.86,portrait||'whale',Math.PI/2);
    memory.userData.key='portrait';
    targets.push({key:'portrait',obj:memory,approach:[-3.96,-1.46],origin:[-4.72,2.26,.40]});

    const view=window.HouseWeather.createLivingWindow(root,{x:-3.29,y:2.33,z:-3.78,w:2.68,h:1.48,frameColor:'#ad967b',curtain:false,sunDust:true});
    const curtain=group(view.group,0,0,.125);
    const rod=cyl(curtain,0,.86,0,.023,.023,3.02,brass,22);rod.rotation.z=Math.PI/2;
    for(const x of [-1.52,1.52])sphere(curtain,x,.86,0,.043,.037,.038,brass);
    const cloth=new T.MeshPhysicalMaterial({color:'#e5d5bf',side:T.DoubleSide,roughness:.90,sheen:.6,sheenColor:0xffffff});
    const sheer=new T.MeshStandardMaterial({color:'#fff6e9',side:T.DoubleSide,transparent:true,opacity:.36,roughness:.94,depthWrite:false});
    const drapes=[];
    for(const outer of [false,true])for(const side of [-1,1]){
      const geo=new T.PlaneGeometry(1,1,40,22);
      const panel=mesh(curtain,geo,outer?cloth:sheer,0,0,0);
      panel.castShadow=false;panel.receiveShadow=false;
      panel.renderOrder=outer?0:2;
      drapes.push({geo,outer,side});
    }
    curtain.userData.key='curtain';
    targets.push({key:'curtain',obj:curtain,approach:[-4.06,-2.26],origin:[-4.54,2.12,-3.64]});
    const sunPatch=lamp(root,-3.19,2.30,-2.94,'#ffe4bb',0,0,6.0,'windowDay');
    lamps.splice(lamps.indexOf(sunPatch),1);
    const bench=group(root,-3.28,0,-3.34);
    round(bench,0,.27,0,2.86,.43,.96,.09,oak);
    for(const x of [-.87,0,.87]){
      round(bench,x,.26,.489,.81,.31,.034,.012,cream);
      round(bench,x,.28,.516,.15,.024,.024,.009,brass);
    }
    const benchPad=cushion(bench,-.12,.552,.010,2.62,.16,.89,linen(sage));
    for(const [x,angle,color] of [[-.99,.15,'#eaddc7'],[.74,-.17,'#d1ba9e']]){
      const backrest=cushion(bench,x,.736,-.30,.53,.38,.32,linen(color),angle);
      backrest.rotation.x=-.26;
    }
    round(bench,1.035,.628,.06,.45,.034,.34,.014,oak);
    cyl(bench,1.035,.661,.088,.10,.093,.022,'#e6cdb0',24);
    cyl(bench,1.035,.723,.088,.063,.053,.102,'#c9ad8d',24);
    cyl(bench,1.035,.775,.088,.05,.050,.006,'#836547',24);
    mesh(bench,new T.TorusGeometry(.032,.008,8,20),'#c9ad8d',1.095,.722,.094);
    const benchFit={kind:'table',edgeSeat:true,cushion:benchPad,origin:[-3.40,.632,-3.32],facing:0,
      windowBench:true,depthByForm:{'child-happy':.374,'teen-melancholy':.371,chibi:.29},
      supportByForm:{'child-happy':.309,'teen-melancholy':.347}};
    bench.userData.sofaSeat=benchFit;
    object('window',bench,-3.28,-3.34,2.87,1.00,[-2.67,-2.13],[-3.26,1.04,-3.32]);
    cs(-3.28,-3.34,2.86,.98,{opacity:.34});

    const closet=group(root,.15,0,-3.37);
    const lacquer=HM?.satinLacquer('#e9dfd0',.39)||cream;
    round(closet,0,1.44,-.39,2.60,2.76,.099,.040,oak);
    for(const x of [-1.285,1.285])round(closet,x,1.44,0,.074,2.76,.82,.026,lacquer);
    for(const y of [.16,.69,2.72])round(closet,0,y,0,2.62,.11,.83,.025,lacquer);
    const rail=cyl(closet,0,2.40,.085,.021,.021,2.45,brass,24);rail.rotation.z=Math.PI/2;
    const closetLight=lamp(closet,0,2.56,.08,'#ffd59e',0,0,2.08,'wardrobe');
    lamps.splice(lamps.indexOf(closetLight),1);
    const sensor=new T.MeshStandardMaterial({color:'#ffd49e',emissive:'#ffc88e',emissiveIntensity:0});
    box(closet,0,2.63,.21,2.36,.022,.040,sensor);
    const textiles=['#9d9e83','#9f7755','#e8dfcf','#ece2cd','#e5daca'];
    const plaid=document.createElement('canvas');plaid.width=plaid.height=96;
    const pattern=plaid.getContext('2d');
    pattern.fillStyle='#283649';pattern.fillRect(0,0,96,96);
    pattern.fillStyle='rgba(128,47,63,.7)';pattern.fillRect(29,0,23,96);pattern.fillRect(0,29,96,23);
    pattern.fillStyle='#b49886';pattern.fillRect(9,0,2,96);pattern.fillRect(0,9,96,2);
    const tartan=new T.MeshStandardMaterial({map:texture(plaid),roughness:.89});
    textiles.forEach((color,i)=>{
      const hanger=group(closet,-.94+i*.465,2.40,.09);
      hanger.rotation.y=(i%2?.13:-.10);
      const hangerHook=mesh(hanger,new T.TorusGeometry(.034,.007,8,18,4.58),brass,0,-.006,0);
      hangerHook.rotation.y=Math.PI/2;
      for(const side of [-1,1])stem(hanger,new T.Vector3(0,-.077,0),new T.Vector3(side*.161,-.160,0),.012,oak);
      const length=[.66,.69,.66,.42,.46][i];
      cushion(hanger,0,-.160-length*.5,0,.355,length,.15,linen(color));
      for(const side of [-1,1]){
        cushion(hanger,side*.176,-.306,.008,.128,.34,.126,linen(color),side*.32);
        if(i===0||i===3)cushion(hanger,side*.079,-.176,.083,.11,.12,.032,linen(i===0?'#bcc4a9':'#b7ad98'),side*.34);
      }
      if(i===3){
        cushion(hanger,0,-.70,.022,.49,.35,.17,tartan);
        for(const sign of [-1,1]){
          cushion(hanger,sign*.091,-.229,.093,.13,.14,.026,linen('#303f58'),sign*.35);
          box(hanger,sign*.095,-.247,.111,.095,.013,.008,'#f3eddf').rotation.z=sign*.35;
        }
        cushion(hanger,0,-.281,.118,.126,.055,.034,linen('#762f43'));
      }else if(i===4){
        const denim=linen('#4d7391');
        cushion(hanger,0,-.53,.089,.29,.26,.12,denim);
        for(const sign of [-1,1]){
          round(hanger,sign*.096,-.304,.095,.042,.28,.029,.012,denim);
          cushion(hanger,sign*.101,-.813,.03,.184,.57,.16,denim,sign*.043);
          sphere(hanger,sign*.096,-.421,.119,.016,.016,.012,brass);
        }
        box(hanger,0,-.522,.154,.129,.100,.014,linen('#65869c'));
      }else if(i===2)cushion(hanger,0,-.15,-.055,.20,.19,.15,linen('#dacebc'));
      if(i<2)for(let j=0;j<3;j++)sphere(hanger,0,-.32-j*.107,.081,.016,.016,.009,brass);
    });
    for(const [x,color] of [[-.78,'#b8a487'],[.04,'#d5c5af'],[.78,'#9da393']]){
      round(closet,x,.44,0,.59,.25,.54,.041,linen(color));
      round(closet,x,.46,.285,.156,.024,.024,.008,brass);
    }
    for(let i=0;i<3;i++)cushion(closet,.58,.766+i*.077,.035,.62,.11,.56,linen(textiles[i]));
    const doors=[group(closet,-.636,1.441,.417),group(closet,.636,1.441,.466)];
    const glass=HM?.archGlass('#c5a78a',.24,true)||mat('#b09b80');
    doors.forEach((door,i)=>{
      for(const x of [-.602,.602])round(door,x,0,0,.055,2.50,.056,.013,oak);
      for(const y of [-1.22,0,1.22])round(door,0,y,0,1.24,.060,.056,.013,lacquer);
      for(const y of [-.61,.61]){
        const pane=box(door,0,y,0,1.18,1.15,.015,glass);
        pane.castShadow=false;pane.renderOrder=3+i;
      }
      if(i===0)for(let j=0;j<12;j++)box(door,-.55+j*.10,0,.036,.033,2.40,.025,oak);
      round(door,i===0?.49:-.49,.12,.071,.026,.28,.037,.010,brass);
    });
    object('wardrobe',closet,.15,-3.37,2.65,1.02,[.18,-2.20],[.15,1.66,-2.91]);
    cs(.15,-3.37,2.68,1.02,{opacity:.35});

    const mirrorGroup=group(root,1.91,0,-3.57);
    mirrorGroup.rotation.y=.24;
    round(mirrorGroup,0,.087,.014,.96,.11,.31,.046,oak);
    function arch(width,y0,y1){
      const shape=new T.Shape(),r=width*.5;
      shape.moveTo(-r,y0);shape.lineTo(r,y0);shape.lineTo(r,y1-r);
      shape.absarc(0,y1-r,r,0,Math.PI,false);
      shape.lineTo(-r,y0);return shape;
    }
    mesh(mirrorGroup,new T.ExtrudeGeometry(arch(.91,.142,2.43),{depth:.065,bevelEnabled:true,bevelSize:.028,bevelThickness:.021,bevelSegments:3,curveSegments:36}),oak,0,0,0);
    mesh(mirrorGroup,new T.ShapeGeometry(arch(.847,.171,2.393),36),brass,0,0,.098);
    const surface=mesh(mirrorGroup,new T.ShapeGeometry(arch(.791,.20,2.363),36),new T.MeshBasicMaterial(),0,0,.108);
    surface.castShadow=false;surface.receiveShadow=false;
    const reflection=makeMirror(surface);
    object('mirror',mirrorGroup,1.91,-3.57,.99,.40,[2.24,-2.37],[1.93,1.43,-3.43]);
    cs(1.91,-3.57,.91,.35);

    const wallSwitch=window.HouseLivingLuxury.buildWallSwitch(root,{x:3.08,y:1.30,z:3.88,angle:Math.PI,champagneMat:brass,slateMat:mat('#7c6b59'),lacquerMat:mat('#efe5d8')});
    targets.push({key:'lightSwitch',obj:wallSwitch.obj,isSwitch:true,approach:wallSwitch.approach,origin:wallSwitch.origin});
    const weatherLight={day:['#ffe6bc',3.9],sunset:['#ffaf69',3.45],starry:['#b0caff',.87],rain:['#bacde1',1.20]};
    let closed=Boolean(window.HouseState?.get('bedroomCurtain')),curtainAmount=closed?1:0;
    let closetGoal=0,closetAmount=0,mode='on',weather='day',windowGain=1;
    function update(time,dt,reduced){
      const k=reduced?1:1-Math.exp(-dt*6.8);
      curtainAmount=mix(curtainAmount,closed?1:0,k);
      closetAmount=mix(closetAmount,closetGoal,k);
      doors[0].position.x=-.636+1.23*closetAmount;
      const internal=mode==='on'?1.5+closetAmount*3.4:0;
      closetLight.intensity=mix(closetLight.intensity,internal,k);
      sensor.emissiveIntensity=mix(sensor.emissiveIntensity,(mode==='on'?.22+closetAmount*1.70:0),k);
      const [tint,strength]=weatherLight[weather];
      sunPatch.color.set(tint);sunPatch.intensity=strength*mix(1,.13,curtainAmount);
      windowGain=mix(1,.23,curtainAmount);
      view.update(time,dt,reduced);
      for(const {geo,outer,side} of drapes){
        const position=geo.attributes.position;
        const width=outer?mix(.34,1.43,curtainAmount):.56;
        for(let i=0;i<position.count;i++){
          const u=(i%41)/40,v=1-Math.floor(i/41)/22;
          const breeze=!outer&&!reduced?Math.sin(time*1.1+u*6+v*4)*.018*(1-v):0;
          position.setXYZ(i,side*(1.39-u*width),-.87+v*1.69,.029+(outer?.105:0)+Math.sin(u*35+v*.14)*.049+breeze);
        }
        position.needsUpdate=true;
        geo.computeVertexNormals();geo.computeBoundingSphere();
      }
    }
    function toggleCurtain(){
      closed=!closed;window.HouseState?.set('bedroomCurtain',closed);return closed;
    }
    update(0,0,true);
    function fitPillow(pose){
      pillow.position.x=(pose?.pillowX??-4.03)-bed.position.x;
      // Keep the lower face supported while the pillow expands under a raised head.
      const top=(pose?.pillowY??.768)+.08;
      const bottom=pose?Math.min(.788,top-.16):.688;
      pillow.position.y=(top+bottom)*.5;
      pillow.scale.y=(top-bottom)*.5;
      pillow.position.z=(pose?.pillowZ??.4)-bed.position.z;
      pillow.rotation.y=pose?pose.yaw-Math.PI/2:0;
      pillow.scale.x=(pose?.pillowWidth??.55)/2;
      if(!pose)fitBedding();
    }
    return {wallSwitch,bedding,benchFit,toggleCurtain,fitPillow,fitBedding,holdPhone,
      get curtainClosed(){return closed;},get windowGain(){return windowGain;},
      setWeather(next){weather=weatherLight[next]?next:'day';view.setWeather(weather);},
      setLight(next){mode=next;},
      openWardrobe(open){closetGoal=open?1:0;},
      update,reflect:reflection.render,release:reflection.release
    };
  }
  return {build,prompts,bedPose};
})();
