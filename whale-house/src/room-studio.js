window.HouseStudio = (() => {
  const T=THREE;
  const prompts={bench:'查看鲸居沙盘与作品集',parts:'拉开零件柜看技术档案',corkboard:'翻看建屋日志',
    studioSeat:'坐上工坊椅',lightSwitch:'切换造物间灯光'};
  // Architectural print above the parts drawers. The stair study uses the model's tread layout.
  const treadAngles=Array.from({length:9},(_,i)=>i*.39);
  function drawStudioPlan(ctx,w,h){
    ctx.save();
    ctx.scale(w/1536,h/576);
    const ink='#e1efec',fine='#96c1cb',gold='#ffd08a',paper='#28516a';
    ctx.fillStyle=paper;ctx.fillRect(0,0,1536,576);
    ctx.lineJoin='round';ctx.lineCap='round';
    function line(points,color=ink,width=3,fill){
      ctx.beginPath();
      points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
    }
    function circle(x,y,r,color,width=2){
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    }
    for(let i=0;i<=1536;i+=32)line([[i,0],[i,576]],'#ffffff12',1);
    for(let j=0;j<=576;j+=32)line([[0,j],[1536,j]],'#ffffff12',1);
    ctx.strokeStyle=fine;ctx.lineWidth=2;ctx.strokeRect(24,24,1488,528);

    // Oblique cutaway of the bench model, including its glazed bay and open terrace.
    const project=(x,y,z)=>[512+304*x-210*z,368+75*x+112*z-285*(y-.15)];
    function slab(x,y,z,dx,dy,dz,color=ink,top='#558198'){
      const a=project(x,y,z),b=project(x+dx,y,z),c=project(x+dx,y,z+dz),d=project(x,y,z+dz);
      const lift=([u,v])=>[u,v-dy*285];
      const [A,B,C,D]=[a,b,c,d].map(lift);
      line([b,c,C,B],color,4,'#244458');
      line([c,d,D,C],color,4,'#36647c');
      line([A,B,C,D],color,4,top);
    }
    const at=(x,z)=>project(x,.15,z);
    for(const [x,z] of [[-.94,-.59],[.94,-.59],[.94,.59],[-.94,.59]]){
      const [u,v]=at(x,z);
      ctx.setLineDash([9,9]);line([[u,60],[u,v+20]],fine,1.5);ctx.setLineDash([]);
      line([[u-13,v],[u+13,v]],fine,2);
    }
    slab(-.94,.086,-.59,1.88,.064,1.18);
    for(let i=-5;i<=5;i++)line([at(i*.16,-.58),at(i*.16,.58)],'#8bafbe',1.5);
    slab(-.9,.15,-.54,1.64,.62,.06);
    slab(-.9,.15,-.48,.06,.62,.63);
    slab(.68,.15,-.48,.06,.62,.65);
    slab(.18,.15,-.215,.04,.57,.40);
    slab(-.79,.15,0,.55,.42,.028,fine,'#8dc6c9');
    for(const x of [-.79,-.515,-.24])line([project(x,.15,.03),project(x,.57,.03)],gold,4);
    for(const x of [-.74,-.69,-.47,-.42])line([project(x,.29,.03),project(x+.13,.49,.03)],fine,2);
    slab(-.72,.15,.205,.34,.14,.25,fine,'#94bfaf');
    slab(-.535,.73,-.505,1.39,.055,.47);
    for(const x of [-.58,-.21,.17,.58]){
      line([project(x,.78,-.42),project(x,.91,-.42)],ink,5);
      line([project(x-.14,.91,-.42),project(x+.14,.91,-.42)],gold,4);
    }
    for(const x of [-.70,-.48,-.26,-.04])line([at(x,.53),project(x,.38,.53)],ink,3);
    line([project(-.76,.38,.53),project(.04,.38,.53)],gold,5);
    line([at(.54,.215),project(.54,.83,.215)],gold,5);
    treadAngles.forEach((angle,i)=>{
      const step=(r,t)=>project(.54+r*Math.cos(angle)-t*Math.sin(angle),.207+i*.059,
        .215+r*Math.sin(angle)+t*Math.cos(angle));
      line([step(.05,-.034),step(.22,-.034),step(.22,.034),step(.05,.034)],gold,3.5,'#805f44');
    });

    // A leader from the staircase to its plan view.
    line([[663,349],[906,349],[995,260],[1082,260]],gold,3);
    circle(654,349,9,gold,3);
    ctx.save();ctx.translate(1242,260);
    circle(0,0,158,fine);circle(0,0,143,ink,3);
    ctx.setLineDash([8,10]);circle(0,0,87,fine);
    line([[-187,0],[187,0]],fine,1.5);line([[0,-187],[0,187]],fine,1.5);ctx.setLineDash([]);
    for(const angle of treadAngles){
      ctx.save();ctx.rotate(angle);
      line([[32,-7],[138,-24],[138,24],[32,7]],ink,3.5,'#507a8d');
      ctx.restore();
    }
    circle(0,0,12,gold,5);
    ctx.beginPath();ctx.arc(0,0,88,.03,3.37);ctx.strokeStyle=gold;ctx.lineWidth=4;ctx.stroke();
    line([[-98,-6],[-86,-23],[-77,-6]],gold,4);
    ctx.restore();

    // Whale-tail maker's mark.
    ctx.save();ctx.translate(1062,476);ctx.fillStyle=gold;
    ctx.beginPath();ctx.moveTo(-5,21);ctx.bezierCurveTo(-8,-3,-35,7,-39,-23);
    ctx.bezierCurveTo(-22,-16,-16,-25,0,-6);ctx.bezierCurveTo(16,-25,22,-16,39,-23);
    ctx.bezierCurveTo(35,7,8,-3,5,21);ctx.fill();ctx.restore();
    ctx.font='bold 30px Georgia, serif';ctx.fillStyle=ink;
    ctx.fillText('W H A L E   H O U S E',1124,486,338);
    ctx.restore();
  }

  function hangStudioPlan(c){
    const frame=c.group(c.root,2.30,2.04,-3.888);
    frame.name='studio:blueprint';
    c.round(frame,0,0,0,2.78,1.14,.074,.013,c.floorWood('#ad8056'));
    c.box(frame,0,0,.038,2.705,1.065,.009,'#efe5cf');
    const map=c.overview?c.canvasMap(512,192,drawStudioPlan):c.canvasMap(1536,576,drawStudioPlan);
    const print=c.mesh(frame,new T.PlaneGeometry(2.56,.96),new T.MeshStandardMaterial({map,roughness:.92}),0,0,.046);
    print.castShadow=false;
  }

  function build(c){
    const {root,HM,box,round,group,mesh,cyl,cushion,object,decor,cs,areaRug}=c;
    const graphite=HM.slateMetal('#3b4853'),blue=HM.slateMetal('#5b7890');
    const surface=HM.satinLacquer('#b9c5cf',.48),cream=HM.satinLacquer('#eceae3',.60);
    const brass=HM.champagneGold('#b99960');
    const shell=c.roomControls({x:-2.66,w:3.40,frameColor:'#5b6879',main:'#edf4ff',accent:'#a3c7ea'});
    hangStudioPlan(c);
    const drawers=group(root,2.30,0,-3.38),drawerParts=[];
    round(drawers,0,.55,0,3.72,1.03,.75,.045,graphite);
    round(drawers,0,1.092,0,3.86,.079,.83,.022,surface);
    const archivePicks=new Set([1,6,12]);
    for(let row=0;row<3;row++)for(let col=0;col<5;col++){
      const tray=group(drawers,(col-2)*.713,.263+row*.304,.372);
      round(tray,0,0,0,.683,.264,.080,.022,(row+col)%4?surface:cream);
      round(tray,0,.035,.054,.139,.029,.048,.012,brass);
      round(tray,0,-.055,.045,.18,.042,.012,.006,'#f1e7d1');
      if(archivePicks.has(row*5+col))drawerParts.push(tray);
    }
    drawers.userData.drawers=drawerParts;
    object('parts',drawers,2.3,-3.38,3.86,.90,[2.08,-2.34],[2.30,.86,-2.96]);
    cs(2.30,-3.36,3.86,.90,{opacity:.34});

    const cork=group(root,-4.82,1.99,.82);cork.rotation.y=Math.PI/2;
    round(cork,0,0,0,3.0,1.56,.11,.037,graphite);
    round(cork,0,0,.062,2.87,1.43,.045,.018,'#b68858');
    const notes=[[-1.0,.28,.14,'#ecd7ab','plan'],[-.36,.13,-.08,'#f0e6ce','house'],
      [.34,.33,.13,'#ecd7ab','note'],[.96,-.14,-.13,'#e1dfcc','land']];
    for(const [x,y,angle,color,art] of notes){
      const pin=group(cork,x,y,.102);pin.rotation.z=angle;
      round(pin,0,0,0,.53,.62,.018,.009,color);
      mesh(pin,new T.PlaneGeometry(.437,.405),new T.MeshBasicMaterial({map:c.texture(houseArt(art))}),0,.040,.014);
      cyl(pin,0,.261,.031,.021,.021,.024,brass,12).rotation.x=Math.PI/2;
    }
    c.target('corkboard',cork,[-3.87,.85],[-4.74,1.95,.82]);

    const table=group(root,-.47,0,-.34);
    for(const x of [-1.45,1.45])for(const z of [-.68,.68])round(table,x,.54,z,.17,1.08,.17,.035,graphite);
    for(const z of [-.68,.68])round(table,0,.82,z,3.03,.15,.105,.023,graphite);
    round(table,0,1.10,0,3.34,.15,1.65,.059,surface);
    object('bench',table,-.47,-.34,3.43,1.72,[1.86,.77],[-.47,1.60,-.34]);
    cs(-.47,-.34,3.47,1.69,{opacity:.35});
    const model=group(table,-.07,1.18,-.08);model.rotation.y=-.16;
    round(model,0,.047,0,1.95,.096,1.26,.061,graphite);
    const lit=new T.MeshStandardMaterial({color:'#d9ac79',emissive:'#ffc982',emissiveIntensity:1.24,roughness:.68});
    round(model,0,.102,0,1.93,.023,1.24,.035,lit);
    round(model,0,.144,0,1.87,.065,1.18,.02,'#d0b48c');
    const shellMat=HM.plasterWall('#eae2d3'),glass=HM.archGlass('#d2e9ea',.20,false);
    box(model,-.17,.48,-.506,1.48,.61,.06,shellMat);
    box(model,-.865,.48,-.21,.061,.61,.63,shellMat);
    box(model,.16,.765,-.27,1.39,.055,.47,cream);
    box(model,.70,.46,-.19,.041,.58,.65,shellMat);
    box(model,.20,.505,-.015,.034,.46,.40,shellMat);
    for(const x of [-.58,-.21,.17,.58]){
      box(model,x,.844,-.423,.055,.14,.045,blue);
      box(model,x,.89,-.49,.29,.011,.012,lit);
    }
    box(model,-.513,.384,.008,.55,.41,.034,glass);
    for(const x of [-.79,-.51,-.24])box(model,x,.366,.033,.014,.39,.02,brass);
    treadAngles.forEach((a,step)=>{
      round(model,.54+Math.cos(a)*.133,.207+step*.059,.215+Math.sin(a)*.133,.165,.021,.067,.006,surface).rotation.y=-a;
    });
    cyl(model,.54,.46,.215,.012,.012,.60,brass,14);
    for(const x of [-.70,-.48,-.26,-.04])box(model,x,.28,.532,.012,.20,.023,brass);
    box(model,-.36,.382,.534,.79,.019,.028,graphite);
    cushion(model,-.55,.269,.33,.34,.14,.25,'#95a78a');
    round(model,1.12,.025,.02,.25,.043,.43,.021,'#c6ae89');
    for(let i=0;i<5;i++)round(table,1.13+i*.074,1.199,.463,.011,.024,.30,.004,['#597874','#b77b59','#ba9b64'][i%3]).rotation.y=i*.09;
    areaRug(root,.18,1.26,4.34,2.82,'#627990','#99aebc');
    const chair=c.upholsteredSeat({key:'studioSeat',x:-.91,z:1.18,pad:cream,frame:graphite,back:'#7790a1',facing:Math.PI});
    decor(-.91,1.18,.86,.84);
    c.plant('cactus',4.12,2.16,1.36);
    let mode='on';
    return {...shell,prompts,chair,setLight(next){mode=next;shell.setLight(next);},update(time,dt,reduced){
      shell.update(time,dt,reduced);
      const gain=mode==='on'?1:mode==='ambient'?.47:0;
      const pulse=reduced?1:.88+.12*Math.sin(time*1.46);
      lit.emissiveIntensity=reduced?gain: T.MathUtils.damp(lit.emissiveIntensity,gain*pulse,7,dt);
    }};
  }
  return {build};
})();
