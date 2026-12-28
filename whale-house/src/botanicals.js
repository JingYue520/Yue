window.HouseBotanicals = (() => {
  const T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z);
  const profiles={
    aspidistra:[.25,.38,'#cbd0cd','tall'],fig:[.32,.67,'#e4e4dc','tall'], calla:[.13,.24,'#f4f1e9','narrow'],
    palm:[.29,.46,'#aa825d','basket'], hydrangea:[.33,.50,'#b47455','bowl'],
    rosemary:[.092,.133,'#f0e8d8','narrow'], basil:[.092,.133,'#f0e8d8','narrow'],
    bamboo:[.34,.46,'#94ac9e','bowl'], acorus:[.106,.078,'#8da9a1','bowl'],
    fern:[.145,.084,'#818991','bowl'], olive:[.29,.61,'#e3d7c3','tall'],
    magnolia:[.079,.172,'#e3d7c3','narrow'], lunaria:[.25,.55,'#393756','narrow'],
    pampas:[.28,.47,'#ddcbaf','bowl'], moss:[.112,.076,'#403c36','bowl'],
    monstera:[.28,.47,'#355444','bowl'], sansevieria:[.24,.32,'#292f39','facet'],
    cactus:[.26,.28,'#a0a5ac','square'], coral:[.28,.74,'#152737','tank'],
  };
  const leafMaps=new Map();
  function blade(shape){
    if(leafMaps.has(shape))return leafMaps.get(shape);
    const g=new T.PlaneGeometry(2,1,8,22),a=g.attributes.position,face=g.index;
    const outline=(t)=>{
      if(shape==='sword')return .48+.52*Math.sin(Math.PI*t**1.22);
      if(shape==='round')return Math.sin(Math.PI*t)**.5;
      if(shape==='violin')return Math.sin(Math.PI*t)**.42*(.85+.14*Math.cos((t-.25)*Math.PI*4));
      return Math.sin(Math.PI*t)**.79;
    };
    for(let i=0;i<a.count;i++){
      const u=a.getX(i),t=a.getY(i)+.5;
      a.setXYZ(i,u*outline(t),t,.13*(1-u*u)*Math.sin(Math.PI*t)-.38*t*t);
    }
    if(shape==='split'){
      const indices=[];
      for(let i=0;i<face.count;i+=3){
        const ids=[face.getX(i),face.getX(i+1),face.getX(i+2)];
        const t=ids.reduce((sum,id)=>sum+a.getY(id),0)/3;
        const u=ids.reduce((sum,id)=>sum+a.getX(id),0)/3;
        if(t>.18&&t<.85&&(Math.floor(t*19)%3===0&&Math.abs(u)>.24))continue;
        indices.push(...ids);
      }
      g.setIndex(indices);
    }
    g.computeVertexNormals();g.userData.shared=true;leafMaps.set(shape,g);return g;
  }
  // Local +Z faces the aisle. A fluted porcelain planter with a recessed foot.
  function strelitzia(root,overview,{mesh,geometry,cyl,HM}){
    const gold=HM.champagneGold('#d5ad66');
    const pot=geometry('strelitzia:porcelain:'+overview,()=>{
      const profile=[[0,0],[.225,0],[.245,.009],[.267,.052],[.301,.318],
        [.305,.448],[.302,.483],[.295,.498],[.277,.498],[.27,.485],[.27,.428],[0,.428]];
      const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),overview?40:240);
      if(!overview){
        const p=g.attributes.position;
        for(let i=0;i<p.count;i++){
          const x=p.getX(i),z=p.getZ(i),row=i%profile.length;
          if(row<3||row>5)continue;
          const f=1+.012*Math.cos(40*Math.atan2(x,z));
          p.setXYZ(i,x*f,p.getY(i),z*f);
        }
        g.computeVertexNormals();
      }
      return g;
    });
    mesh(root,pot,new T.MeshStandardMaterial({color:'#fff3da',roughness:.43}),0,.042,0);
    cyl(root,0,.027,0,.24,.229,.054,'#255353',48);
    cyl(root,0,.051,0,.249,.245,.016,gold,48);
    const rim=geometry('strelitzia:rim',()=>new T.TorusGeometry(.3025,.0045,6,64));
    mesh(root,rim,gold,0,.518,0).rotation.x=Math.PI/2;
    cyl(root,0,.495,0,.272,.272,.016,'#524032',40);

    if(!overview){
      const stone=geometry('strelitzia:gravel',()=>new T.IcosahedronGeometry(1,0));
      const gravel=new T.InstancedMesh(stone,new T.MeshStandardMaterial({roughness:.93}),68);
      const pebble=new T.Object3D();
      for(let i=0;i<gravel.count;i++){
        const a=i*2.40,d=.241*Math.sqrt((i+1)/gravel.count);
        pebble.position.set(d*Math.cos(a),.506,d*Math.sin(a));
        pebble.rotation.set(.2,a*2,.12);
        pebble.scale.set(.028+.009*Math.sin(i),.016,.025);
        pebble.updateMatrix();
        gravel.setMatrixAt(i,pebble.matrix);
        gravel.setColorAt(i,new T.Color(['#aa9177','#837669','#deccb4','#bfa987'][i%4]));
      }
      root.add(gravel);
    }

    // Batch the stalks, folded blades and flowers into one vertex-coloured mesh.
    const foliage=geometry('strelitzia:foliage:'+overview,()=>{
      const xyz=[],rgb=[],faces=[];
      function point(p,color){
        xyz.push(p.x,p.y,p.z);
        rgb.push(color.r,color.g,color.b);
      }
      function join(n){
        const start=xyz.length/3-n;
        for(let j=start;j<start+n-1;j++)faces.push(j-n,j-n+1,j,j,j-n+1,j+1);
      }
      const up=V(0,1,0),front=V(0,0,1);
      function stalk(end,r){
        const base=V(end.x*.25,.483,end.z*.31);
        const path=new T.QuadraticBezierCurve3(base,base.clone().lerp(end,.3).addScaledVector(up,.19),end);
        const sides=overview?5:8,steps=overview?3:7;
        for(let i=0;i<=steps;i++){
          const t=i/steps,p=path.getPoint(t),axis=path.getTangent(t);
          const side=V(0,0,0).crossVectors(axis,front).normalize();
          for(let j=0;j<=sides;j++){
            const a=2*Math.PI*j/sides;
            const offset=side.clone().applyAxisAngle(axis,a).multiplyScalar(r*(1.55-.55*t));
            point(p.clone().add(offset),new T.Color('#497653').lerp(new T.Color('#a1b861'),t*.75+.12*Math.sin(a)));
          }
          if(i)join(sides+1);
        }
      }
      // Bow the midrib, then curl and twist each side towards its edge.
      function blade(base,end,width,bow,roll,tint,petal=false){
        const middle=base.clone().lerp(end,.5).addScaledVector(up,bow*2);
        const curve=new T.QuadraticBezierCurve3(base,middle,end);
        const rows=overview?9:petal?10:26;
        const cols=overview||petal?[-1,-.55,0,.55,1]:[-1,-.85,-.58,-.28,-.035,0,.035,.28,.58,.85,1];
        const green=new T.Color(tint);
        // Downward ends of forward-facing leaves pass through the front axis.
        const reference=Math.abs(end.z-base.z)>.4?up.clone().negate():front;
        for(let i=0;i<=rows;i++){
          const t=i/rows,p=curve.getPoint(t),axis=curve.getTangent(t);
          const side=axis.clone().cross(reference).normalize().applyAxisAngle(axis,roll+.48*(t-.5));
          const normal=side.clone().cross(axis);
          const w=width*Math.pow(Math.sin(Math.PI*t),petal ? .86 : .57)*(1.13-.29*t);
          for(const u of cols){
            const edge=Math.abs(u),ripple=Math.sin(t*15+roll*3+u)*edge*edge;
            const v=p.clone().addScaledVector(side,u*w*(1+.042*ripple))
              .addScaledVector(normal,w*(-.34*edge-.13*edge*edge+.085*ripple))
              .addScaledVector(axis,w*.23*edge);
            const color=green.clone().multiplyScalar((.64+.54*t)*(u<0 ? .88 : 1.08));
            if(!petal){
              if(!u)color.lerp(new T.Color('#cfda81'),.65-.35*t);
              else if(edge===1)color.lerp(new T.Color('#b4ce79'),.16);
              else color.multiplyScalar(1+.043*Math.sin(2.4*i));
            }
            point(v,color);
          }
          if(i)join(cols.length);
        }
      }
      // Petiole tip, leaf tip, half-width, arch, twist and colour, back to front.
      for(const [x,y,z,tx,ty,tz,w,bow,roll,tint] of [
        [-.09,1.52,-.14,-.23,2.41,-.24,.155,.045,-.31,'#619b61'],
        [.16,1.47,-.19,.61,2.15,-.36,.168,.11,.58,'#347963'],
        [-.24,1.32,-.16,-.81,1.91,-.34,.174,.12,-.46,'#387f69'],
        [.01,1.19,-.28,.12,1.78,-.65,.17,.13,1.22,'#588f5d'],
        [.26,1.26,-.03,.92,1.62,.02,.154,.14,-.38,'#498e62'],
        [-.23,1.18,.04,-.93,1.37,-.04,.168,.17,.44,'#276957'],
        [.06,1.34,.01,.30,2.08,.20,.143,.04,-.5,'#75aa63'],
        [-.12,1.20,.11,-.46,1.81,.35,.14,.065,.72,'#508c52'],
        [.22,1.01,.14,.84,1.02,.38,.147,.205,-.77,'#2d7558'],
        [-.18,.91,.16,-.69,.86,.42,.136,.20,.62,'#428b66'],
        [.06,1.04,.18,.32,1.4,.56,.145,.098,-.48,'#3f875b'],
        [-.06,.91,.17,-.14,.80,.65,.164,.16,.18,'#65a35d']
      ]){
        const base=V(x,y,z);
        stalk(base,.014);
        blade(base,V(tx,ty,tz),w,bow,roll,tint);
      }
      function flower(x,y,z,s){
        const base=V(x,y,z),p=(a,b,c)=>V(x+a*s,y+b*Math.abs(s),z+c);
        stalk(base,.012);
        blade(p(-.055,.03,0),p(.28,.086,.025),.039,-.032,.1,'#453c67',true);
        blade(p(-.048,.018,.004),p(.25,.06,.033),.026,-.029,-.2,'#527660',true);
        for(const [a,b,color,d] of [[-.075,.23,'#ff8521',0],[.033,.27,'#ffb129',.009],[.125,.20,'#fb6817',.016]]){
          blade(p(.035,.032,d),p(a,b,d+.01),.029,.022,.18,color,true);
        }
        blade(p(.075,.038,.029),p(.195,.126,.047),.016,.005,.05,'#5369c9',true);
      }
      flower(-.35,1.69,.39,-1);
      flower(.48,1.40,.45,.90);
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      g.setIndex(faces);g.computeVertexNormals();
      return g;
    });
    mesh(root,foliage,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.58}),0,0,0);
  }
  function build(type,{parent,x=0,y=0,z=0,scale=1,shade,overview=false},kit){
    const {group,mesh,cyl,box,sphere,stem,geometry,mat,HM}=kit;
    const root=group(parent,x,y,z);
    root.name='botanical:'+type;root.scale.setScalar(scale);
    if(type==='strelitzia'){
      root.userData.footprint=.62*scale;
      strelitzia(root,overview,kit);
      return root;
    }
    const [r,h,color,form]=profiles[type];
    root.userData.footprint=2*r*scale;
    const ground='#463d32',greens=['#3f6842','#678753','#8da271'];
    let finish;
    if(type==='calla')finish=HM.carrara(color);
    else if(['fig','cactus','olive','magnolia'].includes(type))finish=HM?.microcement(color)||mat(color);
    else if(['bamboo','acorus','monstera','rosemary','basil'].includes(type))
      finish=new T.MeshPhysicalMaterial({color,roughness:.32,clearcoat:.46});
    else if(type==='lunaria')finish=new T.MeshPhysicalMaterial({color,roughness:.41,clearcoat:.23});
    else finish=mat(color);
    if(form==='square'){
      box(root,0,h/2,0,2*r,h,2*r,finish);
      box(root,0,h+.008,0,1.76*r,.015,1.76*r,ground);
      box(root,0,h*.65,r+.002,.18,.058,.008,'#587489');
    }else if(form==='tank'){
      cyl(root,0,.078,0,r,r*.98,.156,finish,32);
      cyl(root,0,h,0,r,r,.029,finish,32);
      const glass=new T.MeshPhysicalMaterial({color:'#7bc0d7',transparent:true,opacity:.23,roughness:.19,depthWrite:false,side:T.DoubleSide});
      const wall=mesh(root,new T.CylinderGeometry(r*.95,r*.95,h-.145,28,1,true),glass,0,(h+.145)/2,0);
      wall.castShadow=false;wall.renderOrder=2;wall.userData.overviewGlass=true;
      cyl(root,0,.167,0,r*.91,r*.91,.022,'#587685',24);
    }else{
      const outline=form==='bowl'?[[.60,0],[.86,.16],[1,.61],[.91,.93]]:
        form==='narrow'?[[.62,0],[.84,.09],[1,.47],[.58,.81],[.48,.94]]:
        [[.76,0],[.88,.07],[1,.63],[.97,.87],[.84,.96]];
      const rim=outline.at(-1)[0]*r;
      const geo=geometry('botanical-pot:'+type,()=>new T.LatheGeometry([
        [0,0],...outline.map(([x,y])=>[x*r,y*h]),[rim,h],[rim*.88,h],[rim*.86,h-.052],[0,h-.052]
      ].map(([x,y])=>new T.Vector2(x,y)),form==='facet'?6:32));
      mesh(root,geo,finish,0,0,0);
      cyl(root,0,h-.027,0,rim*.86,rim*.86,.012,ground,24);
      if(type==='fig'||type==='monstera')cyl(root,0,.025,0,.88*r,.86*r,.038,HM.champagneGold('#b29a6c'),28);
      if(type==='sansevieria')cyl(root,0,.035,0,r*.86,r*.86,.025,shade||'#54788a',6);
    }
    const palette=new Map();
    function leaf(base,tip,w,tint,shape='point',turn=0,p= root){
      if(!palette.has(tint))palette.set(tint,new T.MeshStandardMaterial({color:tint,side:T.DoubleSide,roughness:.68}));
      const d=tip.clone().sub(base), length=d.length();
      const m=mesh(p,blade(shape),palette.get(tint),base.x,base.y,base.z);
      m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());
      m.rotateY(turn);m.scale.set(w,length,w);m.castShadow=!overview;
    }
    const radial=(a,l,height)=>V(Math.sin(a)*l,height,Math.cos(a)*l);
    const bottom=V(0,h-.03,0);
    const twig=(a,b,r=.006,tint='#728457',p=root)=>stem(p,a,b,r,tint);
    function bloom(p,point,spread,tints,petals=5){
      const piece=group(p,point.x,point.y,point.z);
      for(let j=0;j<petals;j++){
        const a=j*Math.PI*2/petals;
        const petal=sphere(piece,Math.cos(a)*spread,.004,Math.sin(a)*spread,spread*.74,spread*.29,spread*.61,tints[j%tints.length]);
        petal.rotation.y=-a;
      }
      sphere(piece,0,.009,0,spread*.43,spread*.28,spread*.43,'#e4c295');
      return piece;
    }
    function ferns(h0,extent,count,tints){
      for(let i=0;i<count;i++){
        const a=i*2.40,base=V(0,h0,0);
        let prev=base;
        for(let j=1;j<=7;j++){
          const t=j/7,p=radial(a,extent*t,h0+extent*(1.05*Math.sin(t*2.4)+.10));
          twig(prev,p,extent*.019*(1-.65*t),'#7587a0');
          for(const sign of [-1,1]){
            const d=radial(a+sign*1.04,extent*(.38+.18*Math.sin(t*Math.PI))*(1-.65*t),extent*.08);
            leaf(p,p.clone().add(d),extent*.13*(1-.55*t),tints[(i+j)%tints.length],'round',sign*.7);
          }
          prev=p;
        }
      }
    }
    if(type==='fig'||type==='olive'){
      const bark=type==='fig'?'#7a6451':'#746a55';
      const fork=V(.06,h+.84,-.035);twig(bottom,fork,.036,bark);
      for(let i=0;i<9;i++){
        const a=i*2.40,p=radial(a,.075,h+.34+i*.078);
        const tip=radial(a,.28+.049*(i%3),h+.78+i*.073);
        twig(p,tip,.012,bark);
        if(type==='fig'){
          for(const side of [-1,1]){
            const base=p.clone().lerp(tip,side===1?.78:.54);
            leaf(base,base.clone().add(radial(a+side*.57,.35,.16)),.127,greens[(i+2)%3],'violin',side*.71);
          }
        }else{
          for(let j=1;j<=4;j++)for(const side of [-1,1]){
            const base=p.clone().lerp(tip,j/4);
            leaf(base,base.clone().add(radial(a+side*.72,.166,.067)),.023,['#61795a','#8a9b7d','#aab39b'][i%3],'point',side*.65);
          }
        }
      }
    }else if(type==='monstera'||type==='sansevieria'||type==='acorus'||type==='moss'||type==='aspidistra'){
      const n=type==='monstera'?10:13;
      for(let i=0;i<n;i++){
        const a=i*2.4,base=type==='monstera'?radial(a,.26,h+.28+i*.063):radial(a,r*.34,h-.015);
        const tip=radial(a,type==='monstera'?.62:type==='moss'?.19:r*.94,h+(type==='monstera'?.47+i*.067:type==='sansevieria'?.48+i*.045:.07+i*.011));
        if(type==='monstera')twig(bottom,base,.012);
        if(type==='aspidistra'){
          const stemEnd=radial(a,.17,h+.30+i*.030);
          twig(bottom,stemEnd,.007);
          leaf(stemEnd,radial(a,.34,h+.64+i*.030),.075,greens[i%3],'point',a);
          continue;
        }
        if(type==='sansevieria')leaf(base,tip,.053,'#bcb368','sword',a);
        leaf(base.clone().add(V(0,0,type==='sansevieria'?.005:0)),tip,type==='monstera'?.159:type==='sansevieria'?.041:.018,greens[i%3],
          type==='monstera'?'split':type==='sansevieria'?'sword':'point',a);
      }
      if(type==='moss')for(let i=0;i<9;i++)sphere(root,Math.cos(i)*r*.64,h-.01,Math.sin(i)*r*.58,.031,.025,.034,greens[i%3]);
    }else if(type==='palm'){
      const strand=new T.InstancedMesh(geometry('basket-knit',()=>new T.SphereGeometry(1,7,5)),mat('#b89a74'),9*25);
      const bead=new T.Object3D();bead.scale.set(.038,.015,.011);
      for(let row=0;row<9;row++)for(let i=0;i<25;i++){
        const a=(i+row*.5)*Math.PI*2/25,rr=r*(.88+.105*Math.min(1,row/6));
        bead.position.copy(radial(a,rr,.04+row*.042));bead.rotation.set(0,a,row%2?.29:-.29);
        bead.updateMatrix();strand.setMatrixAt(row*25+i,bead.matrix);
      }
      root.add(strand);
      ferns(h,.62,7,['#507c4d','#688e53','#7d9d60']);
    }else if(type==='fern'){
      ferns(h,.18,7,['#507548','#7a995b','#668751']);
      for(let i=0;i<7;i++)sphere(root,Math.cos(i)*.112,h-.015,Math.sin(i)*.105,.021,.016,.016,'#d6d7d0');
    }else if(type==='hydrangea'||type==='magnolia'||type==='calla'){
      const clusters=group(root);
      if(type==='hydrangea')root.userData.blossom=clusters;
      const count=type==='hydrangea'?7:type==='calla'?8:1;
      for(let i=0;i<count;i++){
        const a=i*2.4,tip=radial(a,type==='hydrangea'?.21:type==='calla'?.13:.035,h+.19+(i%4)*.046);
        twig(bottom,tip,.006);
        for(let j=1;j<4;j++){
          const b=bottom.clone().lerp(tip,j/4);
          leaf(b,b.clone().add(radial(a+j*1.6,type==='hydrangea'?.16:.086,.056)),type==='hydrangea'?.054:.024,
            type==='calla'&&i>=4?'#8a9f93':greens[(i+j)%3],i>=4?'round':'point',j*.7);
        }
        if(type==='hydrangea'){
          const dome=group(clusters,tip.x,tip.y,tip.z);
          for(let j=0;j<12;j++){
            const distance=.092*Math.sqrt(j/12);
            const point=radial(j*2.40,distance,.095*Math.sqrt(1-(distance/.095)**2));
            bloom(dome,point,.017,['#a49ee2','#788bcd','#b5afe6','#676aa8']);
          }
        }else if(type==='magnolia')bloom(root,tip,.045,['#fffaf2','#e7d3bc'],7);
        else if(i<4){
          const cup=group(root,tip.x,tip.y,tip.z);cup.rotation.z=(i-1.5)*.27;
          for(const off of [-1,1])leaf(V(0,0,0),V(off*.026,.112,.032),.046,'#fffaee','round',off*.62,cup);
          cyl(cup,0,.051,.017,.008,.010,.067,'#d7ac4e',12);
        }
      }
    }else if(type==='bamboo'){
      for(let i=0;i<5;i++){
        const a=i*2.4,base=radial(a,.12,h-.01),end=radial(a,.28,h+1.08+i*.16);
        twig(base,end,.022,'#7f985d');
        for(let j=1;j<=6;j++){
          const p=base.clone().lerp(end,j/6);
          cyl(root,p.x,p.y,p.z,.024,.024,.016,'#697f50',12);
          if(j<3)continue;
          const shoot=p.clone().add(radial(a+j*1.12,.26,.15));
          twig(p,shoot,.006);
          for(let k=1;k<=4;k++){
            const b=p.clone().lerp(shoot,k/4);
            leaf(b,b.clone().add(radial(a+k*1.3,.19,.045)),.025,greens[(i+j)%3],'point',a);
          }
        }
      }
      for(let i=0;i<9;i++)sphere(root,Math.cos(i*2.4)*.21,h-.01,Math.sin(i*2.4)*.20,.063,.037,.055,i%4===0?'#9c9d88':greens[i%3]);
    }else if(type==='rosemary'||type==='basil'||type==='pampas'||type==='lunaria'){
      const count=type==='basil'?7:6;
      for(let i=0;i<count;i++){
        const a=i*2.4,reeds=type==='pampas'||type==='lunaria';
        const tip=radial(a,reeds?.23:.095,h+(reeds?.48:.15)+i*(reeds?.074:.022));
        twig(bottom,tip,reeds?.006:.003,i%3===0?'#a38d71':'#709057');
        if(type==='pampas'&&i<4){
          const plume=sphere(root,tip.x,tip.y-.034,tip.z,.064,.18,.063,i%2?'#e2d2b8':'#eee2cb');
          plume.rotation.z=.25*Math.sin(a);
          for(let j=0;j<9;j++){
            const b=tip.clone().add(radial(j*2.4,.043,-.13+j*.022));
            leaf(b,b.clone().add(radial(j*2.4,.04,.11)),.019,'#f0e2c7','point',a);
          }
        }else for(let j=1;j<=6;j++){
          const point=bottom.clone().lerp(tip,j/6);
          if(type==='lunaria')sphere(root,point.x+.028,point.y,point.z,.055,.073,.011,j%2?'#c3c3d5':'#e3e0e5').rotation.y=a;
          else for(const side of [-1,1])leaf(point,point.clone().add(radial(a+side, type==='pampas'?.10:type==='basil'?.069:.077,.030)),
            type==='rosemary'?.005:type==='basil'?.027:.035,type==='pampas'?'#91a398':greens[(i+j)%3],type==='basil'||type==='pampas'?'round':'point',a);
        }
      }
      if(type==='lunaria')ferns(h,.25,4,['#7f8b9d','#617c80','#a1a6b2']);
    }else if(type==='cactus'){
      for(const [dx,dz,height] of [[-.09,.035,.54],[.08,-.09,.82],[.11,.07,.40]]){
        cyl(root,dx,h+height/2,dz,.069,.081,height,'#4e7761',9);
        sphere(root,dx,h+height,dz,.068,.060,.068,'#648d72');
        for(let j=0;j<7;j++){
          const a=j*Math.PI*2/7,p=radial(a,.062,h+height*.50);
          cyl(root,p.x+dx,p.y,p.z+dz,.009,.012,height*.94,'#6d997c',6);
        }
      }
      for(let i=0;i<10;i++){
        const a=i*2.4,point=radial(a,.14,h+.013);
        leaf(point,point.clone().add(radial(a,.087,.048)),.034,i%2?'#95aca0':'#5c8480','round',a);
      }
    }else if(type==='coral'){
      for(let i=0;i<5;i++){
        const a=i*2.4,base=radial(a,.14,.18),tip=radial(a,.185,.35+i*.047);
        twig(base,tip,.025,['#f2a483','#d5879b','#a38fb1'][i%3]);
        for(let j=1;j<=4;j++){
          const b=base.clone().lerp(tip,j*.20);
          twig(b,b.clone().add(radial(a+j*1.1,.073,.092)),.012,['#de8b88','#d09ab2'][i%2]);
          leaf(b,b.clone().add(radial(a,.10,.17)),.034,'#60a89a','point',j);
        }
      }
      bloom(root,V(-.074,.262,.073),.056,['#efabac','#d78fac','#ddc0b8'],9);
      for(let i=0;i<9;i++)sphere(root,Math.sin(i*5)*.173,.265+i*.046,Math.cos(i*3)*.18,.009,.011,.009,'#a5dade');
    }
    return root;
  }
  return {build};
})();
