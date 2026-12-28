// The mascot faces local +Z. Facial artwork follows the curved head surface.
window.HouseCharacter = (() => {
  const T = THREE, tau = Math.PI * 2;
  const sphere = new T.SphereGeometry(1, 32, 24), materials = new Map();
  const blue = '#344478', deep = '#202740', white = '#fff8f3', skin = '#ffe4d9';
  const silhouette=new T.MeshBasicMaterial({color:'#302738',side:T.BackSide,toneMapped:false});
  function material(color) {
    if (!materials.has(color)) {
      const m = new T.MeshStandardMaterial({color, roughness:.88, emissive:color, emissiveIntensity:.23, envMapIntensity:.06});
      m.userData = { isCharacter: true, characterEnvIntensity: color === deep ? .16 : .06 };
      materials.set(color, m);
    }
    return materials.get(color);
  }
  function group(parent,x=0,y=0,z=0) {
    const node = new T.Group(); node.position.set(x,y,z); parent.add(node); return node;
  }
  function mesh(parent,geometry,color) {
    const node = new T.Mesh(geometry,typeof color==='string'?material(color):color);
    node.castShadow=true;node.receiveShadow=false;parent.add(node);return node;
  }
  function oval(parent,x,y,z,w,h,d,color,tilt=0) {
    const node=mesh(parent,sphere,color);node.position.set(x,y,z);node.scale.set(w,h,d);node.rotation.z=tilt;
    if(w>.055&&h>.045){
      const outline=new T.Mesh(sphere,silhouette);
      outline.scale.set(1+.0028/w,1+.0028/h,1+.0028/d);
      node.add(outline);
    }
    return node;
  }
  function surface(rows,cols,at) {
    const xyz=[],uv=[],faces=[],colors=[];const shade=new T.Color();
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows,[x,y,z,color]=at(u,v);
      xyz.push(x,y,z);uv.push(u,1-v);
      if(color){shade.set(color);colors.push(shade.r,shade.g,shade.b)}
      if(j<rows&&i<cols){const a=j*(cols+1)+i,b=a+cols+1;faces.push(a,b,a+1,b,b+1,a+1)}
    }
    const geo=new T.BufferGeometry();geo.setIndex(faces);geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    if(colors.length)geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();return geo;
  }
  const paintedMaterials=new Map();
  function swatchFor(art) {
    const palette=atob(art.palette), runs=atob(art.runs);
    const swatch=document.createElement('canvas');swatch.width=art.width;swatch.height=art.height;
    const paint=swatch.getContext('2d'),pixels=paint.createImageData(art.width,art.height);
    let at=0;
    for(let i=0;i<runs.length;i+=2){
      const count=runs.charCodeAt(i),k=runs.charCodeAt(i+1)*3;
      for(let j=0;j<count;j++){
        pixels.data[at++]=palette.charCodeAt(k);pixels.data[at++]=palette.charCodeAt(k+1);
        pixels.data[at++]=palette.charCodeAt(k+2);pixels.data[at++]=255;
      }
    }
    paint.putImageData(pixels,0,0);
    return swatch;
  }
  function painted(art,patch) {
    const key=patch||art;
    if(paintedMaterials.has(key))return paintedMaterials.get(key);
    const swatch=swatchFor(art);
    if(patch)swatch.getContext('2d').drawImage(swatchFor(patch),...(patch.origin||art.lidOrigin));
    const tx=new T.CanvasTexture(swatch);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
    const artSet=window.HouseFaceArt;
    const paintMaterial=art===artSet
      ? new T.MeshBasicMaterial({map:tx,toneMapped:false})
      : new T.MeshLambertMaterial({map:tx,color:0xc3c3c3,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.32});
    if(art===artSet.rear||artSet.curls.some(curl=>curl.texture===art)){
      paintMaterial.color.set('#cfcac7');
      paintMaterial.emissiveIntensity=.36;
    }
    paintMaterial.side=T.DoubleSide;
    paintedMaterials.set(key,paintMaterial);return paintMaterial;
  }
  const strandMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,side:T.DoubleSide,envMapIntensity:.06});
  strandMaterial.userData={isCharacter:true,characterEnvIntensity:.06};
  function lock(parent,coords,width,depth,base,end) {
    const curve=new T.CatmullRomCurve3(coords.map(p=>new T.Vector3(...p)));
    const first=new T.Color(base),last=new T.Color(end);
    const geo=surface(24,14,(u,v)=>{
      const p=curve.getPoint(v),dir=curve.getTangent(v),normal=new T.Vector3(dir.y,-dir.x,0).normalize();
      if(normal.lengthSq()<.5)normal.set(1,0,0);
      const cross=new T.Vector3().crossVectors(dir,normal).normalize();
      const taper=Math.pow(Math.max(.0002,Math.sin(Math.PI*v)),.66)*(1.27-.47*v);
      p.addScaledVector(normal,width*taper*Math.cos(u*tau)).addScaledVector(cross,depth*taper*Math.sin(u*tau));
      return [p.x,p.y,p.z,first.clone().lerp(last,v*v)];
    });
    return mesh(parent,geo,strandMaterial);
  }
  function bow(parent,x,y,z,s,color) {
    const b=group(parent,x,y,z);b.scale.setScalar(s);
    for(const sign of [-1,1]){
      mesh(b,surface(18,18,(u,v)=>{
        const a=u*tau,h=.022+.065*Math.sin(v*2.2);
        return [sign*(.012+.185*v),.036*v+h*Math.cos(a),.009*v+.039*Math.sin(a)*Math.sin(Math.PI*v)];
      }),new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.20,roughness:.85,side:T.DoubleSide}));
      lock(b,[[sign*.014,0,-.012],[sign*.043,-.062,-.014],[sign*.087,-.133,-.020],[sign*.106,-.183,-.025]],.036,.009,color,color);
    }
    oval(b,0,0,.035,.057,.06,.035,color);return b;
  }
  // Ease into the reduction above eye level, keeping the jaw and cheeks fixed.
  function crown(x,y,z) {
    const upper=T.MathUtils.smoothstep(y,-.08,.39);
    return [x*(1-.075*upper),y-.040*upper,z*(1-.09*upper)];
  }
  // One rounded silhouette keeps the fingers joined naturally at this scale.
  function makeHandGeometry(){
    const hand=new T.Shape();
    hand.moveTo(-.031,.046);
    hand.bezierCurveTo(-.044,.034,-.048,.018,-.058,.002);
    hand.bezierCurveTo(-.067,-.014,-.055,-.025,-.044,-.015);
    hand.quadraticCurveTo(-.037,-.009,-.034,-.005);
    hand.bezierCurveTo(-.036,-.022,-.037,-.050,-.028,-.055);
    hand.quadraticCurveTo(-.017,-.061,-.013,-.042);
    hand.bezierCurveTo(-.011,-.067,.004,-.068,.009,-.044);
    hand.bezierCurveTo(.012,-.062,.027,-.061,.029,-.038);
    hand.bezierCurveTo(.039,-.050,.048,-.041,.045,-.025);
    hand.bezierCurveTo(.045,.002,.037,.028,.029,.046);
    hand.closePath();
    const geometry=new T.ExtrudeGeometry(hand,{depth:.022,bevelThickness:.010,bevelSize:.0035,bevelSegments:4,curveSegments:10});
    geometry.translate(0,0,-.011);
    return geometry;
  }
  const handGeometry=makeHandGeometry();
  function create(){
    const faceArt=window.HouseFaceArt;
    const actor=new T.Group(),body=group(group(actor,0,-.177,0)),arms=[],legs=[],locks=[];
    actor.userData.form='chibi';
    for(const sign of [-1,1]){
      const leg=group(body,.112*sign,.52,.012);legs.push(leg);
      leg.scale.set(.91,.66,.94);
      oval(leg,0,-.15,0,.081,.20,.087,skin);
      oval(leg,0,-.295,0,.084,.105,.092,white);
      oval(leg,0,-.425,.032,.083,.055,.104,'#262838');
      oval(leg,-sign*.026,-.421,.122,.015,.004,.006,'#66687c');
      oval(leg,0,-.379,.022,.070,.030,.066,white);
      mesh(leg,surface(18,5,(u,v)=>{
        const a=(u-.5)*Math.PI;
        return [.073*Math.sin(a),-.389+.034*Math.cos(a),.043+.016*v];
      }),material('#303048'));
      oval(leg,sign*.071,-.385,.051,.008,.008,.009,'#bf9b69');
      const arm=group(body,sign*.207,.982,.036);arms.push(arm);
      oval(arm,sign*.037,-.071,0,.109,.133,.11,'#293969',sign*.20);
      oval(arm,sign*.092,-.178,.02,.074,.114,.077,deep,sign*.25);
      oval(arm,sign*.112,-.247,.035,.087,.048,.086,white,sign*.25);
      const hand=mesh(arm,handGeometry,skin);
      hand.position.set(sign*.12,-.303,.038);
      hand.scale.x=sign;
      hand.rotation.set(-.12,sign*.40,sign*.16);
      const handInk=new T.Mesh(handGeometry,silhouette);
      handInk.scale.set(1.075,1.055,1.14);
      hand.add(handInk);
    }
    const bodiceStart=body.children.length;
    oval(body,0,.877,0,.238,.246,.166,deep);
    oval(body,0,.924,.139,.15,.174,.042,white);
    for(const s of [-1,1])mesh(body,surface(32,8,(u,v)=>{
      const h=.824+.225*v,x=s*(.113+.045*v+.044*u),pleat=Math.cos(v*tau*5);
      return [x,h+.006*u*pleat,.173-.023*v-.015*u+.016*u*pleat];
    }),material(white).clone());
    bow(body,0,.835,.175,.28,'#d4a862');
    bow(body,0,1.025,.191,.46,'#1c2a52');
    for(let i=0;i<3;i++)oval(body,0,.938-i*.047,.184,.013,.013,.009,'#be985e');
    const skirtStart=body.children.length;
    function skirtPoint(a,t,offset=0){
      const fold=Math.cos(10*a+.42*Math.sin(3*a)+.62*t);
      const radius=.18+.270*Math.sin(t*1.93)+.031*t**1.4*fold+offset;
      const hem=.023*fold-.014*Math.cos(2*a)+.006*Math.sin(3*a);
      return [Math.sin(a)*radius,.792-.410*t+t*t*hem,Math.cos(a)*radius*.82];
    }
    const dressPaint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
    mesh(body,surface(44,160,(u,v)=>{
      const a=(u-.5)*tau;
      const pleat=.5+.5*Math.cos(10*a+.42*Math.sin(3*a)+.62*v);
      const tint=new T.Color('#161a32').lerp(new T.Color('#364362'),pleat*(.38+.62*v));
      return [...skirtPoint(a,v),v>.98?'#1c192b':tint];
    }),dressPaint);
    mesh(body,surface(3,60,(u,v)=>{
      const a=u*tau,r=.207+.015*v;
      return [Math.sin(a)*r,.772-.042*v,Math.cos(a)*r*.86];
    }),white);
    const cloth=new T.MeshStandardMaterial({color:white,side:T.DoubleSide});
    for(const side of [-1,1])mesh(body,surface(16,3,(u,v)=>{
      const x=side*(v-.5)*.33+(u-.5)*.055,y=.767+v*.28;
      const depth=.167*Math.sqrt(Math.max(.03,1-(x/.238)**2-((y-.877)/.246)**2));
      return [x,y,-depth-.009-(side+1)*.002];
    }),cloth);
    const waistBow=bow(body,0,.746,-.212,.92,white);
    waistBow.rotation.y=Math.PI;
    mesh(body,surface(24,192,(u,v)=>{
      const a=u*tau,pleat=Math.cos(32*a);
      const p=skirtPoint(a,.96+.04*v,-.021+.024*v+.009*v*pleat);
      p[1]-=v*(.043-.011*pleat);
      const tint=new T.Color('#c9b7bf').lerp(new T.Color('#fff1e5'),.50+.43*pleat);
      return [...p,v>.94?'#514250':tint];
    }),dressPaint);
    for(const band of ([.78,.93]))mesh(body,surface(2,120,(u,v)=>{
      return skirtPoint((u-.5)*tau,band+.011*v,.0025);
    }),'#d5ab72');
    for(let i=0;i<20;i++){
      const a=tau*i/20;
      const star=group(body,...skirtPoint(a,.855,.005));
      star.rotation.y=a;
      for(const tilt of [0,Math.PI/3,-Math.PI/3])oval(star,0,0,0,.0026,.014,.0022,'#d9b77f',tilt);
    }
    mesh(body,surface(28,64,(u,v)=>{
      const side=u*2-1,a=side*(.83+.18*v);
      const t=v*(.53+.275*Math.cos(side*Math.PI/2)-.015*Math.cos(5*Math.PI*side));
      return skirtPoint(a,t,.018+v*v*(.009+.006*Math.cos(5*Math.PI*side)));
    }),painted(window.HouseFaceArt.apron));
    for(const s of ([-1,1])){
      const ornament=bow(body,...skirtPoint(s*.82,.70,.019),.34,'#dba954');
      ornament.rotation.y=s*.71;
    }
    const layers=body.children.slice(skirtStart);
    const skirt=group(body,0,.792,0);
    for(const layer of layers){skirt.add(layer);layer.position.y-=.792}
    const tail=group(body,0,.58,-.14);
    mesh(tail,surface(48,28,(u,v)=>{
      const a=u*tau,r=.10*(1-.73*v),z=-.90*v;
      return [.054*Math.sin(2.2*v)+r*Math.cos(a),-.17*Math.sin(Math.PI*v)-.049*v+r*.83*Math.sin(a),z];
    }),material('#344780'));
    // Bank the broad flukes so their fork reads in profile as well as from behind.
    const fan=group(tail,.044,-.049,-.886);fan.rotation.z=.86;
    for(const s of [-1,1])mesh(fan,surface(28,24,(u,v)=>{
      const a=u*tau,thickness=Math.sin(Math.PI*v)**.82;
      const x=s*(.002+.319*v),y=.042*v+.075*v*v;
      const z=-.20*v-.068*Math.sin(v*Math.PI)+.117*thickness*Math.cos(a);
      return [x,y+.027*thickness*Math.sin(a),z,new T.Color('#31447d').lerp(new T.Color('#6177ac'),.32*v+.18*Math.max(0,Math.sin(a)))];
    }),strandMaterial);
    oval(body,0,1.074,.043,.065,.096,.064,skin);
    const head=group(body,0,1.435,.049);
    head.scale.set(.97,1,.97).multiplyScalar(.91);
    // The profile and artwork share the same horizontal slices of the frontal reference.
    const profile=faceArt.profile;
    const face=mesh(head,surface(profile.length-1,96,(u,v)=>{
      const [radius,offset]=profile[Math.round(v*(profile.length-1))];
      const a=(u-.5)*tau, ca=Math.cos(a), x=(offset+Math.sin(a)*radius)*.00257;
      const dome=Math.pow(Math.sin(Math.PI*v),.54);
      const nose=.045*Math.exp(-((v-.77)**2)/.004-x*x/.002);
      const cheek=.008*Math.exp(-((v-.78)**2)/.012);
      const profileDepth=T.MathUtils.lerp(.353*dome,.298,T.MathUtils.smoothstep(v,.46,.68))
        * (1-.55*T.MathUtils.smoothstep(v,.87,1));
      const z=ca*profileDepth+.032*v+Math.max(0,ca)*(nose+cheek);
      const jaw=1-.14*T.MathUtils.smoothstep(v,.64,.93);
      return crown(x*jaw,.424-v*.81+.014*T.MathUtils.smoothstep(v,.89,1),z);
    }),painted(faceArt));
    const tuft=group(head,0,-.040,0);
    lock(tuft,[[.002,.409,.015],[.052,.491,.017],[.025,.586,.019],
      [-.068,.608,.021],[-.160,.571,.027],[-.199,.505,.035]],.032,.017,blue,'#263356');
    for(const s of [-1,1]){
      const hair=group(head,s*.34,-.10,.035);locks.push(hair);
      window.HouseFaceArt.curls.forEach(({profile,texture},index)=>{
        mesh(hair,surface(profile.length-1,40,(u,v)=>{
          const [py,left,right]=profile[Math.round(v*(profile.length-1))];
          const a=(u-.5)*tau;
          const x=(283-(left+right)*.5-(right-left)*.5*Math.sin(a))*.00257;
          const y=.424-(py-54)*.00257;
          const z=.078+.043*Math.sin(2*Math.PI*v+.6)-.065*index+.044*Math.cos(a)*Math.sin(Math.PI*v)**.48;
          return [s*(x-.34),y+.10,z];
        }),painted(texture));
      });
      // Fin ears droop at the root and turn up slightly at their tapered tips.
      mesh(head,surface(32,24,(u,v)=>{
        const a=u*tau,span=Math.sin(Math.PI*v)**.78;
        const edge=Math.cos(a);
          const scallop=.020*Math.cos(5*Math.PI*v)*Math.max(0,-edge)*span;
          const y=.077-.25*v+.143*v*v+.062*span*edge+.76*scallop;
          const tint=edge<-.95||edge>.97?'#201d38':edge<-.42?'#f5edf6':edge<-.25?'#a5a6cb':'#34497c';
          return [s*(.326+.250*v),y,.030+.042*span*Math.sin(a)-.055*v,tint];
        }),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}));
    }
    const linen=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
    mesh(head,surface(32,144,(u,v)=>{
      const a=(u-.5)*2.82,fold=Math.cos(u*tau*12),height=-.017+v*(.060+.009*fold);
      const p=crown(Math.sin(a)*(.444+height),.012+Math.cos(a)*(.426+height),.077-.078*v+.012*v*fold);
      const ink=v>.93||v<.065?'#322a3d':fold<-.78?'#d9cbd2':'#f7ede9';
      return [...p,ink];
    }),linen);
    for(const side of [-1,1]){
      const ribbon=group(head,side*.417,.083,.127);
      ribbon.scale.setScalar(.81);
      ribbon.rotation.z=side*.18;
      ribbon.rotation.y=side*.46;
      const cloth=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
      for(const wing of [-1,1]){
        // The ribbon opens out from a pinched knot, then rolls back at its lip.
        mesh(ribbon,surface(32,40,(u,v)=>{
          const a=u*tau, phase=Math.PI*v, spread=Math.sin(phase);
          const along=(1-Math.cos(phase))*.5;
          const lip=.040*spread*(.48+.72*along);
          const w=wing*(.006+.052*along);
          const h=.026*along*along-.005*spread*spread+lip*Math.cos(a);
          const z=.003+.018*spread*Math.sin(a)-.010*v*v;
          const fold=Math.max(0,Math.sin(a))**3;
          const tint=new T.Color('#79acca').lerp(new T.Color('#375c80'),.60*fold*(1-v)+.38*v*v);
          return [w,h,z,tint];
        }),cloth);
        lock(ribbon,[[wing*.002,-.005,-.002],[wing*.012,-.024,0],
          [wing*.018,-.042,-.007],[wing*.027,-.047,-.014]],
          .010,.006,'#6894b8','#405c87');
      }
      oval(ribbon,0,0,.009,.014,.018,.014,'#5d8dac',side*.15);
    }
    const backHair=mesh(head,surface(68,128,(u,v)=>{
      const a=1.26+u*(tau-2.52),s=Math.sin(a);
      const end=(-.55)-.096*s*s-.044*Math.cos(13*a+.4)-.028*Math.cos(7*a);
      const y=.431+(end-.431)*v;
      const cap=Math.sqrt(Math.max(.0001,1-((Math.max(.01,y)-.01)/.422)**2));
      const wave=Math.sin(8*a+1.4*Math.sin(6*v+s));
      const drape=1+.13*v+.045*v*Math.sin(11*v+2*s);
      const radius=cap*drape*(1+.024*v*wave);
      return crown(s*(.443*radius+.022*v*Math.sin(12*v+3*a)),y,Math.cos(a)*.404*radius-.014-.038*v+.046*v*Math.sin(9*v+3*a));
    }),painted(window.HouseFaceArt.rear));
    for(const side of ([-1,1])){
      const ribbon=lock(body,[[side*.07,.73,-.24],[side*.11,.63,-.28],[side*.14,.49,-.35],[side*.12,.40,-.37]],.04,.012,white,'#e5def0');
      ribbon.rotation.z=side*.035;
    }
    const eyelids=[face.material,...faceArt.lids.map(lid=>painted(faceArt,lid))];
    const happy=painted(faceArt,faceArt.happy);
    const motion={last:null,weight:0,follow:0,phase:0};
    actor.userData.rig={body,tail,fan,legs,arms,locks,head,face,eyelids,happy,motion,skirt,backHair};
    setExpression(actor,'normal');
    return actor;
  }
  function blinkDelay(){return 3000+Math.random()*2000}
  function setExpression(actor,name,durationMs=Infinity){
    if(name!=='normal'&&name!=='happy')throw new RangeError('Unknown eye expression: '+name);
    const now=performance.now(),rig=actor.userData.rig;
    const started=rig.motion.last??0;
    actor.userData.expression={name,started,until:now+durationMs,blinkAt:now+blinkDelay()};
    rig.face.material=name==='happy'?rig.happy:rig.eyelids[0];
  }
  function animate(actor,time,moving,seated=0){
    const {body,tail,fan,legs,arms,locks,head,face,eyelids,motion}=actor.userData.rig;
    const dt=motion.last===null||time<motion.last?1/30:Math.min(time-motion.last,.10);
    motion.last=time;
    const target=moving?1-seated:0;
    motion.weight=T.MathUtils.lerp(motion.weight,target,1-Math.exp(-dt*(moving?12:8)));
    motion.follow=T.MathUtils.lerp(motion.follow,motion.weight,1-Math.exp(-dt*6));
    motion.phase+=dt*9.5*(.45+.55*motion.weight);
    const w=motion.weight,phase=motion.phase,step=w*Math.sin(phase);
    const eyes=actor.userData.expression,now=performance.now();
    if(eyes.name==='happy'&&now>=eyes.until)setExpression(actor,'normal');
    const age=Math.max(0,time-eyes.started);
    const nod=actor.userData.expression.name==='happy'?Math.sin(age*9)*Math.exp(-age*3.7):0;
    const breath=Math.sin(time*2.1+.22*Math.sin(time*.65)),idle=(1-w)*(1-seated),shift=Math.sin(time*.83+.75);
    actor.userData.rig.skirt.rotation.z=.009*idle*Math.sin(time*2.1-.45)+.019*w*Math.sin(phase-.35);
    body.position.x=.018*shift*idle+.021*step;
    body.position.y=(.004*breath*idle+.021*w*Math.sin(phase)**2)*(1-seated);
    body.rotation.z=.013*shift*idle-.022*step+.035*nod;
    head.rotation.y=idle*(.055*Math.sin(time*.74)+.024*Math.sin(time*1.37))-.035*step;
    head.rotation.z=.034*shift*idle+.017*step;
    head.rotation.x=.012*breath+.018*w*Math.cos(2*phase-.4)+.13*nod;
    const lift=actor.userData.expression.name==='happy'
      ? Math.sin(Math.PI*Math.min(age/.82,1))**2*(1-seated) : 0;
    for(let i=0;i<2;i++){
      const sign=i?1:-1;
      legs[i].rotation.x=-1.1*seated+sign*(.52*step+.042*idle);
      legs[i].rotation.y=sign*.073*idle;
      legs[i].rotation.z=0;
      arms[i].rotation.x=-.48*seated-sign*.40*step-.09*idle-(i?.11:.16)*lift;
      arms[i].rotation.z=sign*(.29+.035*i+.016*breath+(i?.36:.04)*lift);
      locks[i].rotation.z=sign*(.016*breath+.042*motion.follow*Math.sin(phase-.68+i*.18));
      locks[i].rotation.x=.070*motion.follow+.041*motion.follow*Math.sin(phase-1);
    }
    tail.rotation.y=.080*Math.sin(time*1.62)+.17*motion.follow*Math.sin(phase-.72);
    fan.rotation.x=.055*Math.sin(time*1.62-.44)+.085*motion.follow*Math.sin(phase-1.12);
    if(eyes.name==='happy'){
      return;
    }
    const elapsed=now-eyes.blinkAt;
    if(elapsed>=230)eyes.blinkAt=now+blinkDelay();
    face.material=eyelids[elapsed<0||elapsed>=230?0:elapsed<55||elapsed>137?1:2];
  }
  return {create,animate,setExpression};
})();
