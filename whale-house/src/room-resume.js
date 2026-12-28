window.HouseResume = (() => {
  const T=THREE;
  const prompts={timeline:'查看个人履历与精选项目',contact:'打开屋主的联系名片',friends:'浏览友链名片墙',
    resumeSeat:'坐进会客单椅',lightSwitch:'切换会客馆灯光'};

  function build(c){
    const {root,HM,box,round,group,cyl,mesh,object,decor,cs,areaRug,floorWood}=c;
    const walnut=floorWood('#6c4c3a'),brass=HM.champagneGold('#c3a067'),dark=HM.slateMetal('#24262c');
    const cream=HM.boucle('#d7c7b2'),marble=HM.plasterWall('#e1d7c9');
    const shell=c.roomControls({x:2.84,w:2.82,frameColor:'#785d49',main:'#fff0dc',accent:'#f6d2a4'});
    const wallX=-2.10,wall=group(root,wallX,0,-3.75);
    round(wall,0,1.79,0,5.03,3.04,.19,.043,HM.plasterWall('#e5e0d7'));
    for(const x of [-2.24,2.24])box(wall,x,1.79,.105,.018,2.82,.022,brass);
    const backing=group(wall,0,1.77,.172);
    round(backing,0,0,0,4.40,1.90,.085,.033,brass);
    const profile=HOUSE.rooms.resume.profile;
    const atlas=c.canvasMap(1680,700,(ctx,w,h,en)=>{
      const tr=HouseI18n.pick;
      const ink='#143e3c',paper='#fff6df',gold='#edcd90';
      const sea=ctx.createLinearGradient(0,0,w,h);
      sea.addColorStop(0,'#102f33');sea.addColorStop(1,'#20574e');
      ctx.fillStyle=sea;ctx.fillRect(0,0,w,h);
      // A brass moon and a diving whale echo the house emblem.
      ctx.fillStyle=gold;ctx.beginPath();ctx.arc(1362,273,158,0,2*Math.PI);ctx.fill();
      ctx.strokeStyle='#dfbb798c';ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(1362,273,181,0,2*Math.PI);ctx.stroke();
      ctx.beginPath();ctx.moveTo(1320,480);
      ctx.bezierCurveTo(1340,307,1154,362,1105,185);
      ctx.bezierCurveTo(1196,245,1265,170,1356,285);
      ctx.bezierCurveTo(1404,162,1532,222,1580,127);
      ctx.bezierCurveTo(1577,322,1381,300,1407,474);
      ctx.closePath();ctx.fillStyle=ink;ctx.fill();ctx.strokeStyle=gold;ctx.lineWidth=5;ctx.stroke();
      const wave=ctx.createLinearGradient(900,0,1240,0);
      wave.addColorStop(0,'#77ac9800');wave.addColorStop(1,'#77ac98');
      for(let i=0;i<5;i++){
        const y=434+i*27;
        ctx.beginPath();ctx.moveTo(900,y+112);
        ctx.bezierCurveTo(1110,y+80,1150+i*28,y-57,1360,y);
        ctx.bezierCurveTo(1490,y+41,1580,y-54,1690,y-25);
        ctx.strokeStyle=i===0?gold:wave;ctx.lineWidth=4;ctx.stroke();
        ctx.lineTo(w,h);ctx.lineTo(900,h);ctx.fillStyle=ink;ctx.fill();
      }
      const write=(text,x,y,size,color,limit,serif=false)=>{
        ctx.fillStyle=color;
        ctx.font='bold '+size+'px '+(serif?'Georgia, "SimSun", serif':'"Microsoft YaHei", "Segoe UI", sans-serif');
        ctx.fillText(text,x,y,limit);
      };
      write('W H A L E   H O U S E    /    '+tr('个人履历','RÉSUMÉ'),95,105,38,gold,850);
      write(tr(profile.name,profile.nameEn),85,310,en?144:182,paper,945,true);
      write(tr(profile.role,profile.roleEn),94,454,en?64:91,paper,982);
      ctx.fillStyle=paper;ctx.fillRect(0,535,w,165);
      const facts=[tr(profile.school,profile.schoolEn),tr(profile.rank,profile.rankEn),tr(profile.certificate,profile.certificateEn)];
      ctx.textAlign='center';
      facts.forEach((value,i)=>write(value,280+560*i,640,en?48:65,ink,490));
      ctx.textAlign='left';ctx.fillStyle='#be985c';
      for(const x of [560,1120])ctx.fillRect(x,580,4,74);
    },true);
    mesh(backing,new T.PlaneGeometry(4.32,1.80),new T.MeshBasicMaterial({map:atlas,toneMapped:false}),0,0,.053);
    c.target('timeline',wall,[wallX,-1.98],[wallX,2.42,-3.50]);
    decor(-2.10,-3.74,5.02,.40);
    cs(-2.10,-3.73,5.03,.40,{opacity:.27});

    const track=group(root,-1.72,3.43,-2.52);
    round(track,0,0,0,5.72,.049,.065,.012,dark);
    const beam=c.glow('#ffe2b8',1.35,'blogMain');
    for(const x of [-2.14,-.79,.60,2.29]){
      round(track,x,-.063,0,.075,.119,.075,.017,dark);
      const spot=group(track,x,-.15,0);spot.rotation.x=-.49;
      cyl(spot,0,-.065,0,.063,.093,.186,dark,24);
      cyl(spot,0,-.162,0,.075,.073,.017,beam,24);
    }
    for(const x of [-3.08,-.68]){
      const spot=new T.SpotLight('#ffd7aa',10,5,Math.PI/5,.72,2);
      spot.position.set(x,3.24,-2.57);spot.target.position.set(x,1.43,-3.66);
      spot.userData={role:'blogMain',dayIntensity:8,nightIntensity:14};
      root.add(spot,spot.target);c.lamps.push(spot);
    }

    const mail=group(root,3.46,0,1.52);mail.rotation.y=-.36;
    round(mail,0,.094,0,.64,.16,.55,.073,dark);
    cyl(mail,0,.62,0,.093,.14,.98,walnut,30);
    round(mail,0,1.215,0,.65,.63,.42,.16,'#386859');
    round(mail,0,1.316,.204,.42,.058,.027,.013,dark);
    round(mail,0,1.365,.209,.45,.042,.035,.013,brass);
    round(mail,0,1.047,.218,.226,.113,.021,.012,brass);
    const plaque=c.canvasMap(256,128,(ctx,w,h)=>{
      ctx.fillStyle='#d3b482';ctx.fillRect(0,0,w,h);ctx.textAlign='center';ctx.fillStyle='#3e3328';
      ctx.font='30px sans-serif';ctx.fillText(HouseI18n.pick('来信与名片','Mail & Cards'),w/2,79);
    },true);
    mesh(mail,new T.PlaneGeometry(.20,.1),new T.MeshBasicMaterial({map:plaque}),0,1.047,.231);
    object('contact',mail,3.46,1.52,.76,.68,[2.82,2.36],[3.46,1.18,1.64]);
    cs(3.46,1.52,.73,.61,{shape:'round',opacity:.34});

    const links=group(root,4.81,1.92,-.18);links.rotation.y=-Math.PI/2;
    round(links,0,0,0,2.87,1.43,.16,.055,walnut);
    const cards=HOUSE.rooms.resume.profile.friends;
    for(const [i,card] of cards.entries()){
      const x=(i-1.5)*.67;
      round(links,x,-.047,.102,.61,.96,.054,.025,marble);
      const map=c.canvasMap(270,319,(ctx,w,h)=>{
        ctx.fillStyle=['#829380','#858f9d','#ab8e74','#6f8175'][i];ctx.fillRect(0,0,w,h);
        ctx.strokeStyle='#f5e8d4';ctx.strokeRect(19,19,w-38,h-38);
        ctx.fillStyle='#fbf3de';ctx.font='27px serif';ctx.textAlign='center';
        ctx.fillText(HouseI18n.pick(card.name,card.nameEn),w/2,h*.56,w-38);
      },true);
      mesh(links,new T.PlaneGeometry(.54,.81),new T.MeshBasicMaterial({map}),x,-.041,.134);
    }
    c.target('friends',links,[3.67,-.20],[4.69,1.92,-.18]);

    // 椅背朝入口，右前方留作落座和起身的通道。
    const seatZ=.76,tableX=wallX-1.10,tableZ=seatZ-.23;
    areaRug(root,wallX-.40,seatZ,3.98,2.60,'#c5beb1','#a6a297');
    const chair=c.upholsteredSeat({key:'resumeSeat',x:wallX,z:seatZ,pad:cream,frame:walnut,back:cream,
      facing:Math.PI,approach:[wallX+.46,seatZ-1.02]});
    decor(wallX,seatZ,.88,.84);
    const side=group(root,tableX,.01,tableZ);
    cyl(side,0,.26,0,.053,.182,.50,walnut,28);
    cyl(side,0,.54,0,.372,.355,.078,marble,52);
    round(side,-.106,.593,.021,.28,.026,.20,.01,'#c5ad83').rotation.y=.15;
    c.flora('magnolia',{parent:side,x:.16,y:.581,z:.046,scale:.89});
    decor(tableX,tableZ,.76,.76);cs(tableX,tableZ,.73,.73,{shape:'round',opacity:.25});
    c.plant('olive',-4.08,-1.84,1.43);
    return {...shell,prompts,chair};
  }
  return {build};
})();
