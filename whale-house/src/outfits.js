window.HouseOutfits = (() => {
  const T=THREE,{lerp,smoothstep}=T.MathUtils;
  const styles={
    default:{name:['经典鲸居女仆装','Classic Whale House maid'],detail:['原版围裙与荷叶边','Original apron and ruffles']},
    school:{name:['海风学院校服','Sea Breeze Academy'],detail:['白衬衫 · 藏青水手领与百褶裙 · 樱桃红领结','White sailor blouse · cherry bow · navy pleats']},
    denim:{name:['周末背带牛仔裤','Weekend overalls'],detail:['奶油棉衫 · 水洗蓝牛仔 · 黄铜扣','Cream cotton · washed denim · brass buttons']},
    winter:{name:['初雪绗缝棉袄','First snow'],detail:['杏桃绗缝棉袄 · 米白围巾 · 石墨蓝长裤','Apricot puffer · ivory scarf · slate trousers']}
  };
  const teenNeckDrop=.012;
  const lightOutfit=id=>id==='school'||id==='denim';
  const cache=new WeakMap(),has=id=>Object.hasOwn(styles,id);
  const navy='#1c3154',red='#c12f40',denim='#466d94',white='#fdfbf7',peach='#d37762',cream='#ffe9cc';
  const sleeveColor=(id,teen)=>id==='default'?'#25274c':id==='winter'?peach:
    id==='school'?(teen?'#293962':white):(teen?'#f9e6c9':'#fff3df');
  // Original vertices only. Morph displacements (especially walk panels) aren't body measurements.
  function measure(actor){
    const {rig,config:c,form}=actor.userData,child=form==='child-happy';
    const mesh=rig.mesh,{index,attributes:{position:p,skinIndex:j,skinWeight:w}}=mesh.geometry;
    const size=new T.Box3().setFromBufferAttribute(p).getSize(new T.Vector3());
    const keep=new Int8Array(p.count),lower=new Uint8Array(p.count),arm=new Uint8Array(p.count);
    const teen=form==='teen-melancholy',trim=teen?new Int8Array(p.count):keep;
    const sleeveWeights=teen?w.clone():w;
    for(let i=0;i<p.count;i++){
      const x=Math.abs(p.getX(i))/size.x,y=p.getY(i)/size.y,z=p.getZ(i)/size.z;
      let hair=0,hand=0,leg=0,sleeve=0;
      for(let k=4*i;k<4*i+4;k++){
        const b=j.array[k],weight=w.array[k];
        if(b===2)hair+=weight;
        if(b===4||b===5||b===8||b===9)sleeve+=weight;
        if(b===8||b===9)hand+=weight;
        if((b===6||b===7||b>=10))leg+=weight;
      }
      arm[i]=sleeve>.085;
      // Retain the chin and side curls but remove the scanned bib, collar and cuffs.
      const front=Math.abs(p.getX(i))<(.103)&&p.getZ(i)>-.009;
      const neckline=child?(front?.528:.515):(front?.605:.593);
      // Front locks are bound partly to the chest. Keep their tapered ends
      // outside the old bib without bringing the scanned sleeves back.
      const ax=Math.abs(p.getX(i)),h=p.getY(i),depth=p.getZ(i);
      const lock=!child && h>.536 && ax>.072 && ax<.132 && depth>.084;
      keep[i]=lock||y>neckline||hair>.38&&y>(.37)&&
        (z<-.04||x>.32&&y>(.46))||y<(child?.06:.069)&&leg>.5;
      // A negative vote removes the entire triangle at the cut edge under the teen's jaw.
      if(!child&&!keep[i]&&ax<.065&&h>.55&&depth>-.01)keep[i]=-1;
      if(teen){
        // These curls overlap the upper arms in front view, but lie behind the sleeves.
        const curls=h>.372&&depth<-.044||h>.438&&ax>.12&&depth<-.012||
          h>.506&&ax>.082&&depth<-.012||h>.522&&ax>.13&&depth<.004;
        // Keep the original hand below the cuff, excluding the old flared sleeve.
        const right=p.getX(i)>0;
        const wrist=hand>.15&&ax>.166&&h>Math.max(.31,.345-.72*(ax-.17))&&
          h<(right?.348:.359)+.575*(ax-.183)&&depth<.046;
        if(wrist){
          // Scanned hands also carry skirt and hair weights. Follow the cuff when dressed.
          const elbow=right?9:8;
          for(let k=4*i;k<4*i+4;k++)sleeveWeights.array[k]=j.array[k]===elbow?1:0;
        }
        // The left curl turns inward below the jaw, in front of the old collar.
        const temple=h>.563&&ax>.072&&depth>.061||h>.527&&ax>.081&&ax<.136&&depth>.092||
          p.getX(i)<-.052&&h>.533&&depth>.094;
        trim[i]=temple||curls||wrist||keep[i];
        if(!trim[i]&&ax>.15&&h<.395&&h>.28)trim[i]=-1;
      }
      lower[i]=leg>.52&&y<.22;
    }
    function mask(id,reach=false){
      const visible=lightOutfit(id)?trim:keep,original=id==='default',skirt=id==='school';
      const ids=[];
      for(let i=0;i<index.count;i+=3){
        const a=index.array[i],b=index.array[i+1],d=index.array[i+2];
        if(reach&&(arm[a]||arm[b]||arm[d]))continue;
        if(original||visible[a]+visible[b]+visible[d]>=2||skirt&&lower[a]+lower[b]+lower[d]>=2)ids.push(a,b,d);
      }
      return new T.BufferAttribute(new index.array.constructor(ids),1);
    }
    const pantsIndex=mask('denim');
    return {mesh,rig,child,teen,c,size,index,weights:w,sleeveWeights,skirtIndex:mask('school'),pantsIndex,
      winterIndex:teen?mask('winter'):pantsIndex,
      mask,reachMasks:new Map(),current:'default',lining:rig.skirt.getObjectByName('Safety Petticoat Cap'),sets:new Map()};
  }
  // Each ring stores its centre, radii and the two adjacent joints. Use the original bind matrix
  // even when the visitor changes clothes mid-stride or while seated.
  function tailor(data,id){
    const {mesh,rig,child,size,c}=data,parts=[],materials=new Map();
    const fitted=data.teen&&lightOutfit(id);
    const reaching=id==='reach',school=id==='school',winter=id==='winter',cloth=reaching?'#25274c':winter?peach:school?white:'#fff3df';
    // Bind-space shoulder, natural waist and hip.
    const [shoulder,waist,hip,rx,rz,cz]=child?[.494,.379,.245,.105,.085,.031]:
      fitted?[.556,.448,.294,.088,.091,.027]:[.546,.420,.275,.096,.075,.017];
    const collar=child?.508:fitted?.570:.582;
    const top=winter?collar-.014:collar;
    const chest=0,skin='#ffdfcb';
    function material(color){
      if(!materials.has(color)){
        const m=new T.MeshStandardMaterial({color,roughness:.84,side:T.DoubleSide,envMapIntensity:.06});
        m.userData.isCharacter=true;materials.set(color,m);
      }
      return materials.get(color);
    }
    function rings(color,rows,parent=mesh,pleat=0,shape=null){
      const n=pleat?80:32,pos=[],indices=[],bones=[],weights=[];
      rows.forEach(([y,x,z,w,d,b=0,b2=0,t=0],k)=>{
        for(let i=0;i<n;i++){
          const a=i*2*Math.PI/n;
          const flare=fitted?1-smoothstep(y,.191,waist):k/(rows.length-1);
          const r=1+pleat*Math.cos(a*20)*flare;
          const point=[x+w*r*Math.sin(a),y,z+d*r*Math.cos(a)];
          const blend=shape?.(point,a,k,t)??t;
          pos.push(...point);
          bones.push(b,b2,0,0);weights.push(1-blend,blend,0,0);
          const p=k*n+i,q=k*n+(i+1)%n;
          if(k)indices.push(p-n,q-n,p,p,q-n,q);
        }
      });
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));
      g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
      g.setIndex(indices);g.computeVertexNormals();
      const m=new T.SkinnedMesh(g,material(color));
      m.bind(parent.skeleton,parent.bindMatrix);m.frustumCulled=false;m.castShadow=true;
      parent.add(m);parts.push(m);
      return m;
    }
    // Accessories in the chest bone's bind coordinates.
    const anchor=rig.root,group=new T.Group();
    group.position.y=-anchor.position.y;anchor.add(group);parts.push(group);
    function soft(color,x,y,z,w,h,d,angle=0){
      const m=new T.Mesh(new T.SphereGeometry(1,20,12),material(color));
      m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=angle;
      group.add(m);return m;
    }
    function ribbon(color,points,width){
      const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
      const g=new T.TubeGeometry(curve,18,width,10);
      group.add(new T.Mesh(g,material(color)));
    }
    const torso=(y,r,d=r)=>[y,0,cz,rx*r,rz*d,0,chest,smoothstep(y,waist-.06,waist+.025)];
    // Fit the bodice independently of the lower garment and head.
    const bodiceX=fitted?.070:rx,bodiceZ=fitted?.078:rz;
    const level=t=>lerp(waist,shoulder,t)+(top-shoulder)*smoothstep(t,.74,1);
    const cut=fitted?[[0,.82,.83],[.12,.84,.86],[.28,.90,.92],[.45,.965,.99],[.58,1,1],
        [.72,1,.95],[.83,.965,.845],[.91,.87,.74],[.97,.685,.60],[1,.46,.46]]:
      [[0,.85,.82],[.22,.93,.90],[.53,.98,.96],[.74,.97,.87],[.88,.84,.71],[1,.38,.44]];
    // Sample the same cross-sections as the blouse. Trim lies on the cloth instead of
    // projecting cylinders in front of it. The y coordinate runs from waist to neckline.
    function surface(x,t,offset=0,back=false){
      const k=Math.max(1,cut.findIndex(row=>row[0]>=t));
      const a=cut[k-1],b=cut[k],u=T.MathUtils.clamp((t-a[0])/(b[0]-a[0]),0,1);
      const radius=lerp(a[1],b[1],u);
      const depth=bodiceZ*lerp(a[2],b[2],u)*Math.sqrt(Math.max(.012,1-(x/radius)**2));
      return [x*bodiceX,level(t),cz+(back?-1:1)*(depth+offset)];
    }
    function panel(color,points,offset,back=false){
      const pos=[],faces=[],n=16;
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i];
        for(let j=i===1?0:1;j<=8;j++){
          const [t,l,r]=a.map((v,k)=>lerp(v,b[k],j/8));
          for(let h=0;h<=n;h++){
            const p=pos.length/3;
            pos.push(...surface(lerp(l,r,h/n),t,offset,back));
            if(h&&p>n)faces.push(p-n-2,p-n-1,p,p-n-2,p,p-1);
          }
        }
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setIndex(faces);g.computeVertexNormals();group.add(new T.Mesh(g,material(color)));
    }
    if(!reaching){
      if(child&&winter){
        rings(skin,[torso(top-.028,.29,.31),torso(top+.011,.302,.33),torso(.545,.35,.40)]);
      }else {
        rings(skin,[torso(collar-.018,.34,.36),torso(collar+.002,.266,.30),
          torso(collar+.011,.265,.30),fitted?torso(.615-teenNeckDrop,.32,.30):torso(child?.545:.615,.38,.42)]);
      }
      if(winter){
        const rows=[],base=hip-(.002);
        for(let i=0;i<5;i++){
          const a=lerp(base,top-.03,i/5),b=lerp(base,top-.03,(i+1)/5);
          const r=([1.13,1.05,1.04,1.09,1.04])[i];
          rows.push(torso(a,r),torso(lerp(a,b,.23),r+.09),torso(lerp(a,b,.67),r+.09),torso(b-.001,r));
        }
        rings(peach,[torso(base-.01,.89),...rows,torso(top-.015,.88),torso(top+.008,.36)]);
        ribbon('#ffd8aa',rows.map(row=>[0,row[0],cz+row[4]+.002]),.003);
        rings(cream,[torso(top-.041,.71),torso(top-.033,1.01),torso(top-.014,1.04),
          torso(top-.008,.94),torso(top+.002,.98),torso(top+.014,.51),torso(top+.013,.27)]);
        ribbon(cream,[[-.045,top-.02,cz+rz*.90],[-.046,top-.065,cz+rz*1.15],[-.073,top-.131,cz+rz*1.01]],.016);
        for(const side of [-1,1]){
          ribbon('#af564c',[[side*rx*.89,base+.083,cz+rz*.81],[side*rx*.52,base+.025,cz+rz*1.11]],.004);
        }
      }else{
        rings(cloth,[torso(waist-.017,.69),...cut.map(([t,r,d])=>[level(t),0,cz,bodiceX*r,bodiceZ*d]),torso(top+.002,.26,.29)]);
        // A low folded binding closes the seam at the neck when the head turns.
        rings(school?white:'#efdec4',[torso(top-.003,.404,.455),torso(top+.002,.35,.39),
          torso(top+.004,.30,.335),torso(top+.001,.235,.263)]);
      }
      if(school){
        const hem=fitted?.191:.173;
        const belt=fitted?.70:.89;
        const folds=fitted?[[waist,belt,.80],[waist-.025,.94,.93],[.382,1.37,1.13],
          [.312,1.64,1.31],[hem+.035,1.94,1.53],[hem,2.03,1.59]]:[[waist, belt,.85],[lerp(waist,hip,.5),1.01,.99],[hip,1.16,1.12],
          [hem+.018,1.53,1.40],[hem,1.56,1.41]];
        const row=([y,w,d])=>[y,0,cz,rx*w,rz*d,3];
        rings(navy,folds.map(row),mesh,.085);
        if(fitted){
          rings('#172947',[torso(waist-.014,.85,.90),torso(waist,.735,.84),torso(waist+.008,.71,.82)]);

          for(const sign of [-1,1]){
            soft('#dfaf62',sign*.037,waist-.003,cz+.067,.004,.004,.003);
          }
          const stripe=(y,color,height)=>{
            const band=[y,y-height].map(h=>row([h,lerp(2.03,1.94,(h-hem)/.035)+.012,lerp(1.59,1.53,(h-hem)/.035)+.012]));
            rings(color,band,mesh,.085);
          };
          stripe(hem+.023,'#f3ecdc',.006);
          stripe(hem+.012,'#d6af68',.003);
        }else{
          rings('#142441',[torso(waist-.018,belt+.085,.955),torso(waist+.011,belt+.02,.9)]);
          rings('#b9ccdf',[row([hem+.017,1.557,1.432]),row([hem+.012,1.567,1.437])],mesh,.085,(p,a,k)=>{if(!k){const r=1+.065*Math.cos(20*a);p[0]*=r;p[2]=cz+(p[2]-cz)*r}});
        }
      }else{
        const color=winter?'#35445b':denim;
        // Split the bottom of the yoke into two rounded lobes over the inseam.
        const band=fitted?.716:.91;
        if(!fitted)rings(color,[torso(hip-.039,1.01,.89),torso(hip,1.04,.97),torso(lerp(hip,waist,.6),band+.06,.92),
          torso(waist+.011,band,.87)],mesh,0,(p,a,k)=>{
          if(k===0){
            const split=Math.abs(Math.sin(a*2));
            p[2]=cz+(p[2]-cz)*(.26+.84*split);
            p[1]+=.018*(1-split);
          }
        });
        if(!winter){
          rings('#385c82',[torso(waist-.01,band+.039,fitted?.84:.91),torso(waist+.01,band+.016,fitted?.795:.89)]);
          if(fitted){
            panel(denim,[[.02,-.77,.77],[.21,-.65,.65],[.4,-.59,.59],[.68,-.56,.56]],.005);
            panel('#84a4bc',[[.644,-.57,.57],[.666,-.57,.57]],.006);
            panel('#6389ac',[[.105,0,0],[.18,-.365,.365],[.487,-.365,.365]],.009);
            panel('#ebc68e',[[.445,-.36,.36],[.46,-.36,.36]],.011);
            const [,py,pz]=surface(0,.32,.013);
            soft('#f7f1da',-.004,py,pz,.016,.009,.003);
            soft('#f7f1da',.014,py+.005,pz-.001,.008,.004,.002,.74);
            soft(navy,-.010,py+.002,pz+.003,.0018,.0018,.001);
          }else{
            panel(denim,[[.01,-.74,.74],[.21,-.63,.63],[.53,-.59,.59]],.005);
            panel('#6389ac',[[.11,0,0],[.19,-.37,.37],[.405,-.37,.37]],.008);
            panel('#ebc68e',[[.369,-.36,.36],[.386,-.36,.36]],.009);
          }
        }
      }
    }
    for(const [i,sign] of [-1,1].entries()){
      const b=4+i,e=8+i;
      const arm=mesh.skeleton.bones[b],elbow=mesh.skeleton.bones[e];
      const start=arm.position.clone();start.y+=anchor.position.y;
      const end=elbow.position.clone().multiplyScalar(.42/.58);
      const sleeve=(t,r)=>{
        // The scan's two wrists sit at slightly different distances from their elbows.
        if(fitted)t+=(i?.068:.029)*smoothstep(t,.70,.86);
        const f=.58,pt=start.clone().addScaledVector(elbow.position,Math.min(1,t/f)).addScaledVector(end,Math.max(0,(t-f)/(1-f)));
        const radius=r*(child?.037:fitted?.030:.034)*(winter?1.31:1);
        if(fitted){
          // Set the shoulder inwards and follow the outside of the elbow to the wrist.
          pt.x-=sign*(.021*(1-smoothstep(t,0,.38))+.009*(1-smoothstep(t,.38,.77)));
          pt.x+=sign*(i?.005:0)*smoothstep(t,.56,.89);
          pt.z+=.009*(1-smoothstep(t,0,.68));
          pt.y+=.010*(1-smoothstep(t,0,.4));
        }else pt.x-=sign*.008*(1-smoothstep(t,0,.4));
        return [pt.y,pt.x,pt.z,radius,radius,b,e,smoothstep(t,f-.14,f+.14)];
      };
      if(reaching){
        // The scanned apron and sleeves share triangles. Separate shells across the two
        // rigid links let elbows flex freely without pulling the apron into the hand.
        const part=(parent,color,offset,radii,axis)=>{
          const m=new T.Mesh(new T.SphereGeometry(1,18,12),material(color));
          if(color===cloth)m.material.userData.reachCloth=true;
          m.position.copy(offset);m.scale.set(...radii);
          if(axis)m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.clone().normalize());
          parent.add(m);parts.push(m);return m;
        };
        const radius=.042;
        for(const [bone,axis,ratio] of [[arm,elbow.position,1.17],[elbow,end,.93]]){
          part(bone,cloth,axis.clone().multiplyScalar(.5),[radius*ratio,axis.length()*.58+radius*.45,radius*ratio],axis);
        }
        part(arm,cloth,new T.Vector3(),[radius*1.21,radius*1.12,radius*1.18]);
        part(elbow,cloth,new T.Vector3(),[radius*.92,radius*.92,radius*.92]);
        part(elbow,white,end.clone().multiplyScalar(.91),[radius,.012,radius],end);
        const base=elbow;
        const center=end;
        const palm=part(base,'#ffe0cd',center,[.026,.033,.022],center);
        const thumb=new T.Mesh(new T.SphereGeometry(1,12,8),palm.material);
        thumb.position.set(sign*.76,.08,.22);thumb.scale.set(.47,.56,.54);palm.add(thumb);
        continue;
      }
      const firstSleeve=parts.length;
      if(fitted){
        // Orient the sleeve sections across the sloping arms, including the cuffs.
        const tube=(color,profile,finish='')=>{
          const rows=profile.map(([t,r])=>sleeve(t,r));
          rings(color,rows,mesh,0,(p,a,k)=>{
            const [t]=profile[k],row=rows[k];
            // Gentle gathers where the cotton meets the fitted cuff.
            const scallop=finish==='edge'?smoothstep(t,.83,.87)*Math.cos(10*a):0;
            const wave=finish==='gather'?.045*smoothstep(t,.51,.747)*Math.cos(8*a+6*t):.054*scallop;
            p[1]+=.002*scallop;
            const r=(p[0]-row[1])*(1+wave);
            p[0]=row[1]+.866*r;p[1]+=sign*.5*r;
            p[2]+=(p[2]-row[2])*wave;
          });
        };
        const fabric=sleeveColor(id,data.teen);
        tube(fabric,[[-.139,.12],[-.121,.58],[-.093,.83],[-.048,.99],[.02,1.07],
          [.09,1.02],[.18,.94],[.32,.85],[.43,.83],[.51,.875],[.565,.96],[.63,1.055],
          [.69,1.095],[.725,1.064],[.752,.992],[.774,.88],[.79,.78]],'gather');
        tube(school?'#152747':'#f5d7a7',[[.751,.88],[.767,.99],[.826,1.015],[.844,.94],[.85,.68]]);
        tube(school?'#dfb863':'#be905e',[[.772,1.008],[.783,1.019]]);
        tube(white,[[.831,1.015],[.852,1.04],[.871,1.02],[.88,.97],[.88,.28]],'edge');
      }else{
        const rows=[sleeve(-.095,.06),sleeve(-.072,.67),sleeve(0,1.04),sleeve(.1,1.09)];
        for(let k=1;k<=12;k++)rows.push(sleeve(.10+.07*k,1.10-.022*k+(winter?.066*Math.cos(k*Math.PI):0)));
        const edge=1;
        rows.push(sleeve(edge-.035,.86));
        rings(cloth,rows);
        rings(school?navy:winter?cream:'#e2caaa',[sleeve(edge-.116,.92),sleeve(edge-.025,.94),sleeve(edge,.39)]);
        if(school)rings(white,[sleeve(edge-.075,.951),sleeve(edge-.059,.951)]);
        rings('#f7ceba',[sleeve(.96,.49),sleeve(1.06,.53),sleeve(1.13,.37),sleeve(1.16,.01)]);
      }
      for(let k=firstSleeve;k<parts.length;k++)parts[k].userData.sleeve=true;
      if(school){
        const tie=fitted?.882:.52;
        const edge=fitted?[[.49,0,0],[.68,0,.55],[.83,.23,.90],[.969,.30,.655]]:[[tie-.05,0,0],[tie+.12,0,.42],[.855,.37,.81],[.958,.32,.57]];
        const half=points=>points.map(([t,x,y])=>[t,x*sign,y*sign]);
        panel(navy,half(edge),.004);
        panel(white,half(edge.map(([t,x,y])=>[t,lerp(x,y,.70),lerp(x,y,.81)])),.0055);
        panel(navy,half([[.58,0,.71],[.85,0,.78],[.96,0,.53]]),.004,true);
        if(fitted){
          // Narrow pintucks give the ivory front a vertical grain.
          panel('#ded8ce',half([[.07,.09,.12],[.46,.09,.12],[.7,.09,.12]]),.0016);
          panel('#e1ddd5',half([[.08,.45,.49],[.37,.51,.55],[.67,.60,.64],[.8,.67,.71]]),.0015);
          panel('#f8f6f2',half([[.08,.395,.45],[.37,.455,.51],[.67,.545,.60],[.8,.615,.67]]),.0025);
          // A pinched loop and a folded tail, held together by the enamel stud.
          const [,y,z]=surface(0,tie,.017);
          const loop=soft(red,sign*.022,y,z,.020,.016,.010,sign*.16);
          const p=loop.geometry.attributes.position;
          for(let k=0;k<p.count;k++){
            const u=sign*p.getX(k),v=p.getY(k);
            p.setXYZ(k,p.getX(k),v*(.79+.42*u),p.getZ(k)-.26*Math.cos(v*6)*(1-u));
          }
          loop.geometry.computeVertexNormals();
          panel('#a9263a',half([[.455,.13,.37],[.51,.105,.36],[.705,.02,.235],[tie,0,.13]]),.007);
          if(!i){
            soft('#931c31',0,y,z+.004,.012,.013,.010);
            soft('#eebc64',0,y,z+.012,.009,.009,.004);
            soft('#ab1c32',0,y,z+.015,.006,.006,.003);
            for(const t of [.15,.30,.45])soft('#dbaf62',...surface(0,t,.004),.004,.004,.003);
          }
          continue;
        }
        const [,y,z]=surface(0,tie,.012),scale=.89;
        soft(red,sign*.019*scale,y+.002,z,.022*scale,.012*scale,.006,sign*.29);
        soft('#af2538',sign*.013*scale,y-.021*scale,z+.001,.007*scale,.024*scale,.004,sign*.42);
        if(i===0)soft('#da4050',0,y,z+.005,.009,.009,.006);
      }else{
        const parent=mesh;
        const x=sign*c.legX*size.x,z=c.legZ*size.z;
        const leg=6+i,knee=10+i;
        const trouser=(t,r)=>{
          const y=lerp(hip+.019,.062,t);
          const width=r*(child?.050:fitted?.045:.046);
          return [y,x,z+.011*(1-smoothstep(t,.15,.6)),width,width*(1.06+.19*(1-smoothstep(t,.1,.43))),leg,knee,smoothstep(t,.44,.67)];
        };
        const legs=fitted?[[.32,1.03],[.53,.96],[.58,1.00],[.63,.94],[.83,.92],[.89,.96],[1,.86]]:
          [[0,.75],[.075,1.075],[.26,.97],[.45,.89],[.5,.94],[.55,.90],[.69,.95],[.91,.87],[1,.82]];
        if(fitted){
          // Each leg widens into one half of the waistband. The two halves share
          // the centre seam, with joint weights fading out above the hip.
          const upper=[[waist+.007,.062,.067],[waist-.028,.079,.076],[.365,.095,.081],
            [.331,.098,.079],[.303,.097,.072],[.278,.096,.067],[.255,.095,.063]];
          const rows=upper.map(([y,w,d])=>[y,0,cz,w,d,0,leg,1-smoothstep(y,.257,.365)]);
          rings(denim,[...rows,...legs.map(a=>trouser(...a))],mesh,0,(p,a,k,t)=>{
            if(k>=upper.length)return;
            const [y,w,d]=upper[k],f=smoothstep(y,.25,.35);
            const u=(1+sign*Math.sin(a))/2;
            const v=Math.max(0,(u-.01)/.99);
            const outer=Math.sqrt(1-v*v)*(Math.cos(a)>0?1:-1);
            p[0]=sign*w*lerp(u,v,f);
            p[2]=lerp(z+.01+.058*Math.cos(a),cz+d*outer,f);
            // Keep the inseam together as the legs swing in opposite directions.
            return t*(1-smoothstep(y,.255,.315)*(1-smoothstep(u,0,.56)));
          });

          rings('#86a9c4',[trouser(.89,1),trouser(.91,1.035),trouser(.995,1.02),trouser(1.01,.80)],parent);
          rings('#d6b27a',[trouser(.912,1.044),trouser(.924,1.044)],parent);
        }else{
          rings(winter?'#35445b':denim,legs.map(a=>trouser(...a)),parent);
          rings(winter?'#2d3646':'#89acc9',[trouser(.905,.956),trouser(.99,.952),trouser(1,.76)],parent);
        }
        if(!winter){
          const strap=fitted?[[.56,.331,.557],[.79,.443,.672],[.90,.471,.69],[.969,.371,.59]]:[[.45,.318,.55],[.73,.416,.638],[.889,.406,.617],[.969,.321,.527]];
          const side=strap.map(([t,l,r])=>[t,sign*l,sign*r]);
          panel(denim,side,.008);
          if(fitted){
            for(const u of [.14,.86]){
              panel('#e9bf83',side.map(([t,l,r])=>[t,lerp(l,r,u-.032),lerp(l,r,u+.032)]),.009);
            }
          }
          panel(denim,[[0,sign*.16,sign*.38],...side],.006,true);
          const [,l,r]=side.at(-1);
          // Narrow bridge across the shoulder joins the front and back straps.
          const bridge=new T.PlaneGeometry(1,1),p=bridge.attributes.position;
          for(let k=0;k<4;k++)p.setXYZ(k,...surface(k%2?r:l,.969,.009,k>=2));
          bridge.computeVertexNormals();group.add(new T.Mesh(bridge,material(denim)));
          if(fitted){
            // A pair of rounded leaves tucked under the straps.
            const leaf=[[.75,.195,.222],[.766,.095,.337],[.815,.038,.428],[.88,.015,.465],[.947,.032,.462],[.983,.103,.370]];
            panel('#c19764',leaf.map(([t,l,r])=>[t-.022,sign*l,sign*r]),.011);
            panel('#fffbf3',leaf.map(([t,l,r])=>[t,sign*l,sign*r]),.013);
            if(!i)soft('#cb9652',...surface(0,.847,.016),.004,.004,.003);
            soft('#986035',...surface(sign*.45,.623,.011),.009,.009,.004);
            soft('#eec37c',...surface(sign*.45,.623,.014),.007,.007,.004);
          }else soft('#e3af62',...surface(sign*.445,.495,.012),.007,.007,.004);
          soft('#d5ab73',sign*bodiceX*.64,waist,cz+rz*(fitted?.628:.61),.004,.004,.004);
        }
      }
    }
    return parts;
  }
  function outfitIndex(data,id){
    if(id==='default')return data.index;
    if(id==='winter')return data.winterIndex;
    return id==='school'?data.skirtIndex:data.pantsIndex;
  }
  function apply(actor,id){
    if(!has(id))id='default';
    if(!cache.has(actor)){
      if(id==='default'||!actor.userData.rig?.skirt)return;
      cache.set(actor,measure(actor));
    }
    const data=cache.get(actor);
    if(data.current===id)return;
    const reaching=data.reaching;
    if(reaching)prepareReach(actor,false);
    if(id!=='default'&&!data.sets.has(id))data.sets.set(id,tailor(data,id));
    for(const [key,parts] of data.sets)for(const part of parts)part.visible=key===id;
    if(data.lining)data.lining.visible=id==='default'||id==='school';
    if(data.lining){
      const pad=data.lining;
      data.originalPad??={position:pad.position.clone(),scale:pad.scale.clone()};
      pad.position.copy(data.originalPad.position);pad.scale.copy(data.originalPad.scale);
      pad.material.color.set(id==='school'?navy:'#f3f1ec');
      if(id==='school'){
        pad.position.z=data.child?.031:.017;
        pad.scale.z*=.9;
        pad.scale.x*=.92;
      }
    }
    data.mesh.geometry.setIndex(outfitIndex(data,id));
    if(data.teen)data.mesh.geometry.setAttribute('skinWeight',lightOutfit(id)?data.sleeveWeights:data.weights);
    if(!data.child){
      const {head,hair}=data.rig;
      data.restNeck??={head:head.position.y,hair:hair.position.y};
      const drop=lightOutfit(id)?teenNeckDrop:0;
      head.position.y=data.restNeck.head-drop;
      hair.position.y=data.restNeck.hair-drop;
    }
    data.current=id;
    if(reaching)prepareReach(actor,true);
  }
  function prepareReach(actor,active){
    if(!active&&!cache.has(actor))return;
    if(!cache.has(actor))cache.set(actor,measure(actor));
    const data=cache.get(actor);
    if(!!data.reaching===active)return;
    const id=data.current;
    if(active){
      if(!data.reachMasks.has(id))data.reachMasks.set(id,data.mask(id,true));
      data.mesh.geometry.setIndex(data.reachMasks.get(id));
      if(!data.sets.has('reach'))data.sets.set('reach',tailor(data,'reach'));
    }else data.mesh.geometry.setIndex(outfitIndex(data,id));
    for(const m of data.sets.get(id)||[])if(m.userData.sleeve)m.visible=!active;
    for(const m of data.sets.get('reach')){
      if(m.material?.userData.reachCloth)m.material.color.set(sleeveColor(id,data.teen));
      m.visible=active;
    }
    data.reaching=active;
  }
  return {apply,has,styles,prepareReach,isReaching:actor=>!!cache.get(actor)?.reaching};
})();
