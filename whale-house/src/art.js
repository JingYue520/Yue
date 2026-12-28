// Original print illustrations, generated locally for gallery leaves and wall frames.
window.houseArt = (() => {
  const cache = new Map();
  return function art(id) {
    if (cache.has(id)) return cache.get(id);
    const c=document.createElement('canvas'); c.width=600;c.height=380;
    const g=c.getContext('2d');
    const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
    const ellipse=(x,y,w,h,color,angle=0)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,angle,0,Math.PI*2);g.fill()};
    const poly=(pts,color)=>{g.fillStyle=color;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
    const stripe=(x,y,w,h)=>{for(let i=0;i<6;i++)rect(x,y+i*h/7,w*(i===5?.6:1),3,'#9f8065')};
    const isSky=['land','sun','sand','album','whale'].includes(id);
    if(id.startsWith('balcony-sky-')){
      const gradient=(y0,y1,stops)=>{
        const paint=g.createLinearGradient(0,y0,0,y1);
        stops.forEach(([at,color])=>paint.addColorStop(at,color));
        return paint;
      };
      let weatherSeed=731;
      const sample=()=>((weatherSeed=(Math.imul(weatherSeed,1664525)+1013904223)>>>0)/4294967296);
      const halo=(x,y,w,h,color)=>{
        const paint=g.createRadialGradient(0,0,0,0,0,1);
        paint.addColorStop(0,color);paint.addColorStop(1,'transparent');
        g.save();g.translate(x,y);g.scale(w,h);ellipse(0,0,1,1,paint);g.restore();
      };
      const horizon=242;
      if(id==='balcony-sky-sunset'){
        rect(0,0,600,380,gradient(0,horizon,[[0,'#625180'],[.43,'#c47c91'],[.82,'#f6ad89'],[1,'#ffd693']]));
        for(let i=0;i<20;i++){
          const y=40+sample()*177;
          halo(sample()*600,y,60+sample()*206,4+sample()*9,i%2?'#f8b8a67a':'#74547768');
        }
        halo(222,199,89,67,'#ffdd92');ellipse(222,199,28,28,'#ffe8b4');
        rect(0,horizon,600,138,gradient(horizon,380,[[0,'#b57990'],[.42,'#796179'],[1,'#344256']]));
        for(let i=0;i<210;i++){
          const t=sample(),y=horizon+t*138,x=sample()*600,w=3+sample()*(2+t*33);
          const glow=Math.abs(x-222)<10+t*101;
          rect(x,y,w,.45+t*1.6,glow?'#ffd49b91':i%2?'#c5959b44':'#2e355c45');
        }
        poly([[389,244],[447,238],[493,228],[546,224],[600,215],[600,257]],'#514758');
        poly([[510,228],[514,193],[523,193],[527,227]],'#3d3548');
        rect(513,193,11,5,'#fff5ba');poly([[510,193],[518,186],[527,193]],'#47384b');
        halo(519,195,39,10,'#ffe2a79c');
      }else if(id==='balcony-sky-night'){
        rect(0,0,600,380,gradient(0,380,[[0,'#080f2a'],[.5,'#1d2851'],[.82,'#43426b'],[1,'#222945']]));
        g.save();g.translate(320,146);g.rotate(-.52);
        for(const [x,y,w,h,col] of [[0,0,392,48,'#8190d872'],[48,-8,290,24,'#a996d364'],[-34,16,208,16,'#d9aed05b']])halo(x,y,w,h,col);
        for(let i=0;i<870;i++){
          const x=sample()*740-370,y=(sample()+sample()+sample()-1.5)*72;
          ellipse(x,y,.25+sample(),.35,i%3?'#e0e4ff46':'#ffdbdf82');
        }
        g.restore();
        for(let i=0;i<155;i++){
          const x=sample()*600,y=sample()*283,r=.35+sample()*1.2;
          ellipse(x,y,r,r,i%9?'#c7d7fa82':'#fff2df');
        }
        const trail=g.createLinearGradient(414,77,503,122);
        trail.addColorStop(0,'transparent');trail.addColorStop(1,'#fff1d3');
        poly([[414,77],[505,120],[502,123]],trail);halo(502,121,10,9,'#ecebff');
        poly([[0,302],[70,288],[143,314],[235,300],[343,322],[460,297],[600,283],[600,380],[0,380]],'#161e37');
        for(let i=0;i<38;i++){const x=259+sample()*341,y=325+sample()*19;rect(x,y,1+sample()*3,1,'#ffb965');}
      }else{
        rect(0,0,600,380,gradient(0,380,[[0,'#579acc'],[.41,'#97cbee'],[.7,'#d6edf3'],[1,'#92c2d7']]));
        halo(431,87,147,88,'#fff8d58f');
        function bank(y,offset,size,palette){
          g.save();g.translate(offset,y);g.scale(size,size);
          const p=gradient(-94,37,[[0,palette[0]],[.60,palette[1]],[1,palette[2]]]);
          g.fillStyle=p;g.beginPath();g.moveTo(-40,26);
          g.bezierCurveTo(-23,-10,31,-30,62,-14);g.bezierCurveTo(72,-53,112,-77,146,-47);
          g.bezierCurveTo(168,-114,252,-114,271,-51);g.bezierCurveTo(319,-61,353,-38,365,-13);
          g.bezierCurveTo(413,-28,460,0,484,23);g.bezierCurveTo(340,43,173,28,47,41);g.closePath();g.fill();
          g.restore();
        }
        bank(172,312,.52,['#fffdf5','#e7f6fd','#95c0df']);
        bank(232,-62,.92,['#fffdf4','#f0f7fa','#91b9d8']);
        bank(281,242,.83,['#fffef9','#e6f3fa','#8db5d0']);
        rect(0,308,600,72,gradient(308,380,[[0,'#b6dae8'],[1,'#6b9dbb']]));
        for(let i=0;i<92;i++){const y=309+sample()*71;rect(sample()*600,y,3+sample()*37,.7,'#e0f5f687');}
        halo(471,308,132,8,'#fff5d9bc');
      }
    }else if(id==='gallery-tide'||id==='gallery-whale'||id==='gallery-horizon'){
      // High-aesthetic gallery abstract impasto paintings for the modern cloud-white loft
      if(id==='gallery-tide'){
        const bg=g.createLinearGradient(0,0,600,380);
        bg.addColorStop(0,'#f5f3ee');bg.addColorStop(.52,'#e4e8ee');bg.addColorStop(1,'#c6d2de');
        g.fillStyle=bg;g.fillRect(0,0,600,380);
        // Layered serene coastal abstract washes
        const w1=g.createLinearGradient(0,160,600,380);
        w1.addColorStop(0,'rgba(116,144,168,0.52)');w1.addColorStop(1,'rgba(52,78,104,0.82)');
        g.fillStyle=w1;g.beginPath();g.moveTo(0,225);g.bezierCurveTo(170,188,360,255,600,195);g.lineTo(600,380);g.lineTo(0,380);g.closePath();g.fill();
        g.fillStyle='rgba(246,244,238,0.72)';
        g.beginPath();g.moveTo(0,268);g.bezierCurveTo(190,235,410,290,600,248);g.lineTo(600,310);g.bezierCurveTo(380,335,180,295,0,322);g.closePath();g.fill();
        // Delicate champagne gold-leaf horizon vein
        g.strokeStyle='rgba(208,180,116,0.82)';g.lineWidth=3.2;
        g.beginPath();g.moveTo(42,218);g.bezierCurveTo(210,194,395,238,558,196);g.stroke();
        g.strokeStyle='rgba(226,204,148,0.50)';g.lineWidth=1.5;
        g.beginPath();g.moveTo(80,228);g.bezierCurveTo(240,210,420,246,540,210);g.stroke();
        // Soft sunlit mist orb
        const sun=g.createRadialGradient(435,112,8,435,112,88);
        sun.addColorStop(0,'rgba(255,248,230,0.92)');sun.addColorStop(.5,'rgba(232,214,178,0.34)');sun.addColorStop(1,'rgba(232,214,178,0)');
        g.fillStyle=sun;g.beginPath();g.arc(435,112,88,0,Math.PI*2);g.fill();
      }else if(id==='gallery-whale'){
        const bg=g.createLinearGradient(0,0,0,380);
        bg.addColorStop(0,'#1b2e47');bg.addColorStop(.48,'#2a4a6b');bg.addColorStop(1,'#142438');
        g.fillStyle=bg;g.fillRect(0,0,600,380);
        // Ethereal underwater god-rays from upper left
        for(let i=0;i<5;i++){
          const rg=g.createLinearGradient(120+i*65,0,220+i*75,320);
          rg.addColorStop(0,'rgba(206,232,248,0.16)');rg.addColorStop(1,'rgba(206,232,248,0)');
          g.fillStyle=rg;g.beginPath();g.moveTo(90+i*72,0);g.lineTo(155+i*72,0);g.lineTo(260+i*80,380);g.lineTo(175+i*80,380);g.closePath();g.fill();
        }
        // Minimalist golden lunar halo & elegant silver-blue whale silhouette
        g.strokeStyle='rgba(222,198,144,0.68)';g.lineWidth=2.4;
        g.beginPath();g.arc(300,185,118,0,Math.PI*2);g.stroke();
        g.fillStyle='rgba(225,238,248,0.86)';
        g.beginPath();
        g.moveTo(190,192);g.bezierCurveTo(235,138,342,136,412,176);
        g.bezierCurveTo(378,205,305,222,232,212);
        g.bezierCurveTo(212,218,196,236,166,244);
        g.bezierCurveTo(182,222,182,208,162,196);
        g.bezierCurveTo(178,198,185,196,190,192);g.closePath();g.fill();
        // Delicate silver stardust flecks
        g.fillStyle='rgba(255,248,228,0.65)';
        for(let i=0;i<28;i++){g.beginPath();g.arc((i*97+40)%560+20,(i*53+25)%330+20,1.2+(i%3)*.6,0,Math.PI*2);g.fill();}
      }else{
        // gallery-horizon: serene minimalist warm mist & silver-slate mountain silhouette (for dining gallery wall)
        const bg=g.createLinearGradient(0,0,0,380);
        bg.addColorStop(0,'#f4f2ec');bg.addColorStop(.55,'#e3e7ec');bg.addColorStop(1,'#c9d1dc');
        g.fillStyle=bg;g.fillRect(0,0,600,380);
        const moon=g.createRadialGradient(380,115,6,380,115,72);
        moon.addColorStop(0,'rgba(255,244,218,0.95)');moon.addColorStop(.55,'rgba(224,200,154,0.30)');moon.addColorStop(1,'rgba(224,200,154,0)');
        g.fillStyle=moon;g.beginPath();g.arc(380,115,72,0,Math.PI*2);g.fill();
        const layers=[['rgba(154,168,184,0.38)',215,32],['rgba(104,124,146,0.48)',252,26],['rgba(58,76,98,0.65)',296,20]];
        for(const [col,baseY,amp] of layers){
          g.fillStyle=col;g.beginPath();g.moveTo(0,380);
          for(let x=0;x<=600;x+=15)g.lineTo(x,baseY+Math.sin(x*.012+baseY)*amp+Math.cos(x*.029)*amp*.45);
          g.lineTo(600,380);g.closePath();g.fill();
        }
        g.strokeStyle='rgba(208,182,124,0.72)';g.lineWidth=2.5;
        g.beginPath();g.moveTo(45,274);g.lineTo(555,274);g.stroke();
      }
      // Fine gallery canvas weave grain
      g.fillStyle='rgba(60,64,72,0.035)';
      for(let y=0;y<380;y+=4)g.fillRect(0,y,600,1);
      for(let x=0;x<600;x+=5)g.fillRect(x,0,1,380);
    }else if(isSky){
      rect(0,0,600,380,id==='sun'?'#e9ad87':'#d8ded0');ellipse(416,99,47,47,'#efbd67');
      poly([[0,175],[91,118],[159,160],[260,80],[374,167],[473,106],[600,172],[600,380],[0,380]],'#9fa99b');
      poly([[0,214],[118,161],[239,210],[344,142],[444,187],[546,133],[600,159],[600,380],[0,380]],'#6c8c80');
      poly([[0,264],[151,204],[280,237],[407,185],[600,218],[600,380],[0,380]],'#426e64');
      poly([[0,300],[180,257],[359,265],[600,212],[600,380],[0,380]],id==='sand'?'#d7ae79':'#8cb5b0');
      for(let i=0;i<20;i++){const x=(i*103)%540,y=286+(i*19)%85;rect(x,y,13+(i%5)*9,2,'#cdd7bc')}
      if(id==='album'){rect(74,170,74,58,'#efd2a7');poly([[62,170],[110,131],[159,170]],'#a65e48');rect(104,196,16,32,'#71574b')}
    } else {
      const colors={food:'#dfb89b',game:'#91aaa1',shirt:'#c5cdb8',coat:'#dfbaa3',books:'#c9bd9c',bottle:'#b6c7b5',tea:'#bbcabd',ticket:'#d3aa83',plan:'#94aba0',house:'#d7c5a7'};
      rect(0,0,600,380,colors[id]||'#cfbb9a');
      const ink='#474f46',paper='#f2e4bc',terra='#b86b4e',sage='#6f8872';
      if(id==='food'){
        ellipse(302,222,134,49,'#b39179');ellipse(300,199,121,73,paper);ellipse(300,198,105,58,'#b76f41');
        for(let i=0;i<8;i++){g.strokeStyle='#efc674';g.lineWidth=5;g.beginPath();g.ellipse(285+i*3,198,58-i*3,29-i, i*.12,0,Math.PI*1.65);g.stroke()}
        ellipse(336,192,30,22,'#f7ecc8',-.4);ellipse(336,192,12,10,'#e5aa52');for(let i=0;i<8;i++)rect(232+i*7,172+(i*11)%29,9,4,sage);
      }else if(id==='bottle'||id==='tea'){
        rect(242,131,112,164,ink);rect(259,109,78,30,ink);rect(279,82,39,34,terra);rect(279,74,62,10,ink);rect(249,180,98,68,paper);ellipse(299,204,16,16,id==='tea'?sage:terra);rect(271,232,55,3,ink);
      }else if(id==='shirt'||id==='coat'){
        rect(296,49,6,43,ink);poly([[300,73],[192,129],[408,129]],ink);poly([[243,106],[275,96],[300,117],[325,96],[357,106],[428,153],[397,209],[361,184],[366,305],[234,305],[239,184],[203,209],[172,153]],id==='shirt'?sage:terra);for(let y=132;y<291;y+=24)ellipse(300,y,3,3,paper);
      }else if(id==='books'){
        for(let i=0;i<6;i++){const h=[116,149,126,166,134,146][i],x=154+i*48;rect(x,284-h,41,h,[ink,sage,terra][i%3]);rect(x+7,300-h,26,3,paper);rect(x+7,261,26,2,paper)}rect(131,284,338,10,'#835d47');
      }else if(id==='game'){
        rect(167,84,266,180,ink);rect(179,96,242,152,'#b9cfaa');rect(288,261,24,28,ink);rect(252,287,96,7,ink);
        for(let i=0;i<7;i++){rect(189+i*32,196+(i%2)*9,28,36,'#8f9d69');rect(195+i*32,186+(i%2)*9,15,19,'#6f8e62')}rect(330,132,36,29,'#f0d58a');
      }else if(id==='plan'||id==='house'){
        rect(153,62,293,254,paper);g.strokeStyle=ink;g.lineWidth=4;g.strokeRect(188,98,218,176);for(const [x,y,w,h] of [[188,98,66,69],[328,98,78,80],[188,200,66,74],[328,202,78,72]])g.strokeRect(x,y,w,h);rect(264,159,45,18,sage);rect(272,195,31,12,terra);
      }else if(id==='ticket'){
        g.save();g.translate(300,188);g.rotate(-.12);rect(-159,-65,318,130,paper);rect(-148,-52,17,104,terra);stripe(-111,-26,110,65);for(let i=0;i<17;i++)rect(56+i*4,-40,i%3===0?3:1,76,ink);g.restore();
      }else{g.save();g.translate(300,194);g.rotate(-.075);rect(-110,-126,220,252,paper);rect(-86,-94,45,7,terra);stripe(-86,-52,161,150);g.restore()}
    }
    let seed=1381;
    for(let i=0;i<6200;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed%600;seed=(Math.imul(seed,1664525)+1013904223)>>>0;rect(x,seed%380,1.3,1.3,i%2?'rgba(255,251,217,.16)':'rgba(45,38,30,.08)')}
    cache.set(id,c);return c;
  };
})();
