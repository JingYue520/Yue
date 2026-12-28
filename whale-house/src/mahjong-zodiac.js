window.HouseMahjongZodiac = (() => {
  const T=THREE;
  const palette={
    rat:['#9ea9ad','#dcd8cc','#366266'],ox:['#86624d','#dec0a2','#496e54'],
    tiger:['#d39340','#ffe2ad','#8d443b'],rabbit:['#efe0c8','#fff1db','#567867'],
    dragon:['#699889','#ddd593','#775252'],snake:['#78a066','#e1d78f','#335f54'],
    horse:['#b57250','#e3b288','#41566f'],goat:['#d1c3a8','#f6e9d2','#587d77'],
    monkey:['#a07051','#ebbc99','#926256'],rooster:['#ebdbbd','#fff0c9','#4d747d'],
    dog:['#bf976c','#f3dbaf','#5e6a57'],pig:['#daa69d','#f0c2b0','#656b8d']
  };
  const gold='#d6aa63', eye='#282b27';
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
  }
  function actor(parent,id){
    const [fur,cream,jacket]=palette[id], root=group(parent);
    root.name='Mahjong zodiac '+id;
    const ball=new T.SphereGeometry(1,18,12), mats=new Map();
    function material(color){
      if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.77}));
      return mats.get(color);
    }
    function mesh(p,geometry,color,x,y,z){
      const m=new T.Mesh(geometry,material(color));
      m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m;
    }
    function oval(p,x,y,z,a,b,c,color){
      const m=mesh(p,ball,color,x,y,z);m.scale.set(a,b,c);return m;
    }
    function thread(p,points,r,color){
      const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
      return mesh(p,new T.TubeGeometry(path,16,r,7,false),color,0,0,0);
    }
    const body=group(root,0,.16,0);
    oval(body,0,.042,0,.238,.202,.161,jacket);
    oval(body,0,.157,-.044,.112,.075,.098,cream);
    thread(body,[[-.108,.166,-.109],[0,.081,-.153],[.02,-.13,-.147]],.018,gold);
    for(const y of [.05,-.024,-.101])
      thread(body,[[-.057,y,-.158],[.003,y+.008,-.173],[.055,y,-.16]],.010,gold);
    for(const x of [-.127,.127]){
      oval(root,x,.095,-.143,.095,.097,.221,jacket);
      oval(root,x,.058,-.322,.078,.056,.095,fur);
    }
    const arms=[-1,1].map(s=>{
      const a=group(body,s*.197,.107,-.018);
      oval(a,s*.026,-.07,-.032,.069,.117,.074,jacket);
      oval(a,s*.026,-.134,-.098,.068,.062,.093,jacket);
      oval(a,s*.023,-.135,-.169,.054,.05,.055,fur);return a;
    });
    const head=group(body,0,.216,-.055);
    const muzzle=id==='horse'?.183:id==='pig'?.105:.075;
    oval(head,0,.13,0,.226,.213,.181,fur);
    oval(head,0,.065,-.132,.151,id==='horse'?.118:.091,muzzle,cream);
    if(id==='monkey'){
      for(const s of [-1,1])oval(head,s*.077,.156,-.136,.101,.112,.062,cream);
      thread(head,[[-.211,.236,-.06],[-.13,.258,-.145],[0,.261,-.17],[.13,.258,-.145],[.211,.236,-.06]],.018,gold);
    }
    for(const s of [-1,1]){
      oval(head,s*.09,.153,-.164,.028,.034,.021,eye);
      oval(head,s*.096,.164,-.184,.009,.009,.005,'#fff3d0');
      if(id==='rat'||id==='monkey'){
        oval(head,s*.185,.246,.003,.106,.108,.04,fur);
        oval(head,s*.189,.249,-.034,.069,.073,.012,'#d9a496');
      }
      if(id==='rabbit'){
        oval(head,s*.103,.387,.024,.055,.172,.046,fur).rotation.z=-s*.19;
        oval(head,s*.111,.411,-.015,.025,.125,.017,'#dba39c').rotation.z=-s*.19;
      }
      if(id==='rat'||id==='dragon'){
        for(let i=0;i<(id==='rat'?3:2);i++)thread(head,[[s*.107,.071-i*.021,-.186],[s*.18,.08-i*.029,-.206],[s*(id==='dragon'?.275:.24),.11-i*.047,-.183]],id==='dragon'?.011:.0035,id==='dragon'?gold:'#675652');
      }
      if(id==='ox'||id==='dragon'){
        thread(head,[[s*.14,.258,.034],[s*.213,.302,.018],[s*.24,.383,-.012],[s*.223,.426,-.029]],.024,id==='dragon'?gold:'#ede2b7');
        if(id==='dragon')thread(head,[[s*.209,.316,.02],[s*.276,.354,.023],[s*.29,.408,.015]],.014,gold);
      }
      if(id==='goat'){
        const points=Array.from({length:23},(_,i)=>{
          const a=i*.29,r=.091-i*.0027;return [s*(.194+Math.cos(a)*r),.245+Math.sin(a)*r,.058-i*.002];
        });
        thread(head,points,.017,'#8a7057');
      }
      if(id==='horse'||id==='tiger'||id==='pig'){
        oval(head,s*.165,.259,.032,id==='pig'?.074:.058,id==='horse'?.108:.073,.038,fur).rotation.z=-s*.38;
        oval(head,s*.17,.271,-.001,.029,.041,.009,'#c98e7f').rotation.z=-s*.38;
      }
      if(id==='dog')oval(head,s*.204,.106,.008,.062,.157,.064,'#754d36').rotation.z=s*.28;
      if(id==='tiger')for(let i=0;i<3;i++)thread(head,[[s*.202,.174-i*.043,-.073],[s*.167,.155-i*.042,-.113],[s*.145,.146-i*.043,-.119]],.008,'#664334');
      if(id==='snake'){
        oval(head,s*.09,.153,-.182,.015,.022,.009,'#dfe883');
        oval(head,s*.09,.153,-.19,.004,.017,.004,eye);
      }
    }
    if(id==='tiger'){
      for(const [y,w] of [[.263,.083],[.238,.059],[.211,.089]])thread(head,[[-w/2,y,-.16],[0,y+.008,-.174],[w/2,y,-.16]],.006,'#5d3c30');
      thread(head,[[0,.266,-.177],[0,.233,-.181],[0,.209,-.18]],.006,'#5d3c30');
    }
    if(id==='horse')for(let i=0;i<5;i++){
      oval(head,0,.301-i*.058,.068+i*.026,.088-i*.006,.049,.085,'#633b36').rotation.x=.32;
    }
    if(id==='goat')for(let i=0;i<9;i++){
      const a=i/9*Math.PI*2;
      oval(head,Math.cos(a)*.142,.266+Math.sin(a)*.05,.006+Math.sin(a)*.054,.067,.063,.057,'#f2e6cc');
    }
    if(id==='rooster'){
      for(let i=0;i<4;i++)oval(head,0,.298+i%2*.037,-.09+i*.065,.045,.065,.058,'#b94639');
      const beak=mesh(head,new T.ConeGeometry(.058,.105,10),'#dea140',0,.079,-.219);
      beak.rotation.x=-Math.PI/2;
      oval(head,0,.029,-.161,.037,.062,.034,'#b94639');
    }else if(id==='pig'){
      oval(head,0,.076,-.224,.11,.061,.043,'#d78983');
      for(const x of [-.035,.035])oval(head,x,.077,-.26,.013,.022,.009,'#975b57');
    }else if(id==='snake'){
      thread(head,[[0,.041,-.185],[0,.034,-.238],[0,.04,-.261]],.009,'#ca6258');
      for(const s of [-1,1])thread(head,[[0,.04,-.25],[s*.025,.043,-.279]],.005,'#ca6258');
    }else{
      oval(head,0,.084,-.132-muzzle,.047,.03,.029,id==='rabbit'?'#ce8b82':eye);
      if(id==='ox'){
        const ring=mesh(head,new T.TorusGeometry(.031,.008,8,24),gold,0,.045,-.224);ring.rotation.y=.12;
      }
    }
    return {root,body,head,arms,dispose(){
      const seen=new Set();
      root.traverse(o=>{if(o.geometry)seen.add(o.geometry)});
      for(const geo of seen)geo.dispose();
      for(const mat of mats.values())mat.dispose();
      root.removeFromParent();
    }};
  }
  function attach(chairs){
    let actors=[], exiting=[], activity=null;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clear=list=>list.forEach(a=>a.dispose());
    function seat(ids){
      clear(exiting);
      exiting=actors;
      for(const a of exiting)a.exit=0;
      actors=ids.map((id,i)=>{
        const anchor=chairs[i], a=actor(anchor,id);
        const pad=anchor.getObjectByName('Chair seat');
        pad.geometry.computeBoundingBox();
        const surface=pad.position.y+pad.geometry.boundingBox.max.y*pad.scale.y;
        a.root.position.set(0,surface,-.075);
        a.in=reduce?1:0;
        a.root.scale.setScalar(reduce?1:.55);
        return a;
      });
    }
    function update(dt,time){
      for(const [i,a] of actors.entries()){
        a.in=Math.min(1,a.in+dt*3);
        const q=a.in*a.in*(3-2*a.in);
        a.root.scale.setScalar(.55+.45*q);
        const sneak=!reduce&&activity?.sneak?.includes(i+1), active=activity?.who===i+1;
        a.head.rotation.y=sneak?Math.sin(time*11+i)*.27:reduce?0:Math.sin(time*1.3+i)*.044;
        a.head.rotation.x=active?-.17+Math.sin(time*5+i)*.03:0;
        a.head.rotation.z=sneak?Math.sin(time*9)*.11:0;
        a.body.position.y=.16+Math.sin(time*2.1+i)*.007;
        a.arms[0].rotation.x=sneak?.44:0;
        a.arms[1].rotation.x=sneak?.51:active?.29+Math.sin(time*6)*.13:0;
        a.arms[1].rotation.z=sneak?.36:0;
      }
      for(const a of exiting){
        a.exit+=reduce?1:dt*1.9;
        a.arms[1].rotation.z=.7+Math.sin(a.exit*26)*.26;
        a.arms[1].rotation.x=-.71;
        a.root.scale.setScalar(a.exit<.53?1:Math.max(.02,(1-a.exit)/.47));
        if(a.exit>=1)a.dispose();
      }
      exiting=exiting.filter(a=>a.exit<1);
    }
    return {
      seat,update,
      activity(state){activity=state;},
      leave(){clear(exiting);exiting=actors;actors=[];activity=null;for(const a of exiting)a.exit=0;},
      clear(){clear(actors);clear(exiting);actors=[];exiting=[];activity=null;}
    };
  }
  return {attach};
})();
