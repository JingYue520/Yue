window.HouseGallery = (() => {
  const T=THREE;
  // These stable IDs are also used by old bookmarks and the memory room's film reel.
  const exhibits=[
    {id:'atrium',image:'wave',ratio:1800/1210,title:['神奈川冲浪里','The Great Wave off Kanagawa'],
      voices:{
        'child-happy':['浪花伸出了好多小爪子，差一点就要挠到小船啦！','The wave has so many little claws. It’s about to tickle the boats!'],
        'teen-melancholy':['每次看这幅画，我都会替船上的人屏住一口气。等目光落到远山上，才慢慢呼出来。','I hold my breath for the boatmen every time I look at this print. Only when my eyes reach the mountain do I breathe out.']
      },
      credit:['葛饰北斋 · 约 1830–1832 年 · 纸本彩色木版画','Katsushika Hokusai · c. 1830–32 · Color woodblock print on paper'],
      museum:['纽约大都会艺术博物馆藏本 · JP1847','The Metropolitan Museum of Art, New York · JP1847'],
      url:'https://www.metmuseum.org/art/collection/search/45434',
      caption:['先在浪下找一找富士山。葛饰北斋把这座名山缩成一个小小的白三角，再让近处的浪尖也披上白色。两者轮廓相似，远山纹丝不动，巨浪却快要盖住三条船。','Look for Mount Fuji beneath the wave. Hokusai reduces the mountain to a small white triangle and repeats its shape in the crest below. The mountain stays still as the great wave curls over three boats.'],
      story:['这幅版画出自《富岳三十六景》。北斋从不同的地点描绘富士山。在这一张里，我们几乎和船上的人一样贴近水面，得仰起头看浪。','In Thirty-six Views of Mount Fuji, Hokusai pictured the mountain from many vantage points. Here he brings us down to the level of the boatmen, looking up at the water.']},
    {id:'balcony',image:'sunrise',ratio:1600/1245,title:['日出·印象','Impression, Sunrise'],
      voices:{
        'child-happy':['太阳把橘子糖撒进海里了。我想划着小船，一颗一颗捞起来。','The sun spilled orange candies into the sea. I’d like to row out and scoop them up one by one.'],
        'teen-melancholy':['我喜欢天刚亮的这几分钟。岸上还看不分明，水面已经有了暖意。','I love those first few minutes of daylight. The shore is still a blur, but the water already looks warm.']
      },
      credit:['克洛德·莫奈 · 1872 年 · 布面油画','Claude Monet · 1872 · Oil on canvas'],
      museum:['巴黎玛摩丹莫奈博物馆 · 4014','Musée Marmottan Monet, Paris · 4014'],
      url:'https://www.marmottan.fr/en/notice/4014/',
      caption:['莫奈从旅馆窗口望向勒阿弗尔港。桅杆、吊车和烟囱几乎融进蓝灰色的雾里。顺着橙红的太阳往下看，水面上几道短短的横笔，就让倒影颤动起来。','Monet looked out from a hotel window over the port of Le Havre. Masts, cranes and chimneys dissolve into blue-grey mist. Follow the orange sun down to the water, where a few short strokes make its reflection tremble.'],
      story:['1874 年，画作在巴黎展出。评论家路易·勒鲁瓦借画名写了一篇讽刺文章，“印象派”这个称呼也由此流传开来。','When the work went on view in Paris in 1874, critic Louis Leroy borrowed its title for a satirical review. The name Impressionism stuck.']},
    {id:'shell',image:'stars',ratio:1800/1425,title:['星月夜','The Starry Night'],
      voices:{
        'child-happy':['要是把耳朵贴在画边上，能不能听见星星转圈的声音？','If I put my ear up to the painting, could I hear the stars spinning?'],
        'teen-melancholy':['我总会多看一会儿山脚下那几扇亮着的窗。也许有人和我一样，还舍不得睡。','I always linger over the lit windows below the hills. Maybe someone there is just as reluctant to go to bed as I am.']
      },
      credit:['文森特·梵高 · 1889 年 6 月 · 布面油画','Vincent van Gogh · June 1889 · Oil on canvas'],
      museum:['纽约现代艺术博物馆（MoMA）','The Museum of Modern Art, New York'],
      url:'https://www.moma.org/collection/works/79802',
      caption:['沿着左侧那棵深色的柏树向上看，弯曲的笔触把视线带进星空。再往下看，村里的屋顶和教堂尖塔大多由直线勾出。上面的天空在流动，下面的小镇却睡着了。','Follow the dark cypress up the left edge and into the swirling brushstrokes of the sky. Below, straight lines pick out rooftops and a steeple. The sky seems to move while the village sleeps.'],
      story:['梵高在法国圣雷米疗养期间创作了这幅画。他把窗外看到的山脉与想象中的村庄画在一起。仔细看，星星周围的光圈是由一排排短笔触画成的。','Van Gogh painted this in Saint-Rémy, France, combining the hills outside his window with an imagined village. Look closely at the halos around the stars and you can see rows of short brushstrokes.']}
  ];

  // Load only when the gallery is visited. Data URLs keep WebGL origin-clean on file://.
  let bundle;
  function images(){
    if(window.WhaleGalleryImages)return Promise.resolve(window.WhaleGalleryImages);
    if(!bundle)bundle=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='assets/gallery/works.js';
      script.onload=()=>resolve(window.WhaleGalleryImages);
      script.onerror=()=>{bundle=null;reject(new Error('Gallery images unavailable'));};
      document.head.append(script);
    });
    return bundle;
  }
  function paintingMap(item){
    const map=new T.Texture();
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    // The miniature clones the texture, sharing its source, then disposes the original.
    if(document.head)images().then(sources=>{
      const image=new Image();
      image.onload=()=>{map.image=image;map.needsUpdate=true;};
      image.src=sources[item.image];
    }).catch(console.warn);
    return map;
  }
  function drawFilm(ctx,w,h,item,caption=false){
    const index=['atrium','balcony','shell'].indexOf(item?.id);
    const ground=ctx.createLinearGradient(0,0,w,h);
    ground.addColorStop(0,index===1?'#27354a':'#ebd8b1');
    ground.addColorStop(1,index===1?'#c98573':'#9f805d');
    ctx.fillStyle=ground;ctx.fillRect(0,0,w,h);
    const stroke=(points,color,width)=>{
      ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x*w,y*h):ctx.moveTo(x*w,y*h));
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    };
    if(index===1){
      const light=ctx.createRadialGradient(w*.65,h*.31,0,w*.65,h*.31,w*.40);
      light.addColorStop(0,'#ffdd98');light.addColorStop(1,'#fdcf8b00');
      ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
      for(let i=0;i<18;i++)stroke([[.05,.53+i*.02],[.99,.45+i*.016]],i%3?'#292a3b':'#ae7a72',3);
      for(let x=.09;x<.98;x+=.16)stroke([[x,.37],[x,.77]],'#242837',4);
    }else{
      for(let x=.06;x<.99;x+=.04)stroke([[x,.08],[x,.86]],'#54443830',1);
      for(let y=.09;y<.86;y+=.07)stroke([[.06,y],[.96,y]],'#54443830',1);
      stroke(index===0?[[.13,.79],[.13,.29],[.43,.12],[.79,.24],[.89,.38],[.89,.79],[.13,.79]]:
        [[.15,.77],[.15,.20],[.58,.20],[.58,.38],[.87,.38],[.87,.77],[.15,.77]],'#382e2a',4);
      stroke(index===0?[[.13,.52],[.43,.52],[.49,.47],[.68,.47],[.76,.53],[.89,.53]]:
        [[.23,.72],[.23,.31],[.48,.31],[.48,.65],[.77,.65],[.77,.42]],'#91544a',3);
    }
    if(caption){
      const label=[['挑空手稿','Atrium section'],['露台晚照','Terrace at dusk'],['走廊与门洞','Corridor plan']][Math.max(0,index)];
      ctx.fillStyle=index===1?'#fff1df':'#332221';
      ctx.font='600 '+Math.round(h*.056)+'px sans-serif';ctx.fillText(HouseI18n.pick(...label),w*.07,h*.96,w*.88);
    }
  }
  // A pop-up book on the corner stand, facing the open part of the gallery.
  function tideBook(c,stand){
    const {group,HM,mesh,round,box,glow,overview}=c;
    const book=group(stand,0,.855,0);
    book.rotation.y=2.28;
    const ink=HM.satinLacquer('#182e50'),paper=HM.satinLacquer('#ffedc4'),
      brass=HM.champagneGold('#edbd67'),blue=HM.satinLacquer('#164779'),
      teal=HM.satinLacquer('#377e90'),foam=HM.satinLacquer('#d7eee6'),
      clay=HM.satinLacquer('#ad5036'),warm=glow('#ffcf69',.54,'blogTask');
    function cut(parent,shape,x,y,z,depth,mat,r=.003){
      const geo=new T.ExtrudeGeometry(shape,{depth,curveSegments:overview?5:14,
        bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:2});
      return mesh(parent,geo,mat,x,y,z-depth/2);
    }
    round(book,0,.019,0,.86,.035,.55,.012,ink);
    round(book,0,.039,0,.84,.009,.53,.004,brass);
    for(const side of [-1,1]){
      const pages=group(book,0,.044,0);pages.scale.x=side;
      const leaf=new T.Shape();
      leaf.moveTo(.004,0);leaf.lineTo(.393,0);leaf.lineTo(.393,.042);
      leaf.bezierCurveTo(.28,.075,.12,.09,.004,.045);leaf.closePath();
      cut(pages,leaf,0,0,0,.508,paper);
      if(!overview)for(const h of [.013,.027])box(pages,.2,h,0,.382,.002,.515,'#c29462');
    }
    box(book,0,.069,0,.019,.051,.54,ink);
    box(book,-.094,.108,.243,.043,.006,.104,clay);
    box(book,-.094,.066,.293,.043,.09,.006,clay);
    // Golden disk, a small lit house, and a stepped headland between the pages.
    const sun=mesh(book,new T.CylinderGeometry(.094,.094,.017,48),glow('#ff8d41',.36,'blogTask'),-.216,.45,-.026);
    sun.rotation.x=Math.PI/2;
    box(book,-.216,.245,-.026,.008,.266,.008,brass);
    const shore=new T.Shape();
    shore.moveTo(-.19,0);shore.quadraticCurveTo(-.17,.056,-.11,.064);
    shore.lineTo(.111,.064);shore.lineTo(.177,0);shore.closePath();
    cut(book,shore,.104,.116,0,.226,blue,.007);
    round(book,.107,.188,0,.291,.033,.222,.014,brass);
    const hut=group(book,.101,.203,0);hut.rotation.y=-.28;
    const gable=new T.Shape();
    gable.moveTo(-.102,0);gable.lineTo(.102,0);gable.lineTo(.102,.145);
    gable.lineTo(0,.223);gable.lineTo(-.102,.145);gable.closePath();
    cut(hut,gable,0,0,0,.17,paper);
    for(const side of [-1,1]){
      round(hut,side*.06,.186,0,.162,.017,.215,.005,clay).rotation.z=-side*.657;
      box(hut,side*.102,.073,0,.008,.078,.1,ink);
      box(hut,side*.107,.073,0,.005,.064,.086,warm);
      box(hut,side*.11,.073,0,.004,.066,.006,ink);
    }
    box(hut,.072,.2,-.038,.034,.106,.036,clay);
    box(hut,.072,.253,-.038,.044,.013,.044,ink);
    box(hut,-.041,.058,.089,.054,.116,.008,ink);
    box(hut,-.041,.078,.095,.035,.046,.005,warm);
    box(hut,.043,.082,.089,.068,.074,.009,ink);
    box(hut,.043,.082,.095,.054,.06,.005,warm);
    box(hut,.043,.082,.098,.006,.06,.004,ink);
    box(hut,.043,.082,.098,.054,.005,.004,ink);
    // Layered cut-paper breakers echo the hooked crest in Hokusai's print.
    function breaker(x,z,size,mat,flip=false){
      const sheet=group(book,x,.113,z);
      sheet.scale.set(flip?-size:size,size,1);
      const s=new T.Shape();s.moveTo(0,0);
      s.bezierCurveTo(.118,.069,.053,.253,.247,.222);
      s.bezierCurveTo(.283,.216,.31,.195,.32,.153);
      s.bezierCurveTo(.236,.213,.196,.071,.405,.026);
      s.lineTo(.437,0);s.closePath();
      cut(sheet,s,0,0,0,.018,mat);
      const curl=new T.Shape();curl.moveTo(.067,.086);
      curl.bezierCurveTo(.112,.234,.208,.258,.287,.209);
      curl.quadraticCurveTo(.315,.19,.324,.149);
      curl.lineTo(.296,.171);curl.lineTo(.296,.15);curl.lineTo(.268,.176);
      curl.quadraticCurveTo(.244,.18,.221,.143);
      curl.bezierCurveTo(.23,.192,.15,.199,.067,.086);
      cut(sheet,curl,0,0,.011,.005,foam,.001);
    }
    breaker(-.38,.043,1,blue);
    if(!overview){
      for(const [x,y,r] of [[-.111,.297,.011],[-.09,.278,.006],[-.147,.286,.006],[-.16,.261,.008]]){
        mesh(book,new T.SphereGeometry(r,10,8),foam,x,y,.066);
      }
    }
    breaker(.373,.128,.565,teal,true);
    breaker(-.334,.176,.57,teal);
    const stars=group(book,0,0,-.12);
    for(const [x,y,size] of [[-.027,.506,.032],[.255,.487,.041],[.34,.397,.023]]){
      const shape=new T.Shape();
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4,r=i%2?size*.28:size;
        shape[i?'lineTo':'moveTo'](Math.cos(a)*r*.77,Math.sin(a)*r);
      }
      shape.closePath();cut(stars,shape,x,y,0,.008,warm,.001);
    }
    return stars;
  }
  function build(c){
    const {root,deck,overview,HM,box,round,group,mesh,cushion,floorWood,cs,decor,target,canvasMap,upholsteredSeat,light,glow}=c;
    const stage=group(root,0,deck,0),metal=HM.slateMetal('#383d45'),dark=floorWood('#675746');
    stage.name='gallery-exhibits';
    const display=group(stage,-9.85,0,2.91);display.rotation.y=Math.PI/2;
    const alabaster=HM.microcement('#f0ebe2');
    box(display,0,2.72,.21,6.44,.047,.077,metal);
    const lit=glow('#fff0d4',.68,'blogTask');
    const prompts={gallerySculpture:'查看鲸居立体书',gallerySeat:'坐下俯瞰客厅'};
    exhibits.forEach((item,i)=>{
      const x=(i-1)*2.02;
      const frame=group(display,x,1.48,.079);
      const key='galleryArt-'+item.id,z=2.91-x;
      frame.userData.painting=item.id;
      prompts[key]='看《'+item.title[0]+'》';
      target(key,frame,[-8.24,z],[-9.68,deck+1.89,z]);
      const h=1.012,w=h*item.ratio;
      round(frame,0,0,0,w+.22,h+.22,.085,.021,metal);
      box(frame,0,0,.046,w+.172,h+.172,.016,HM.champagneGold('#bd995b'));
      box(frame,0,0,.055,w+.157,h+.157,.01,alabaster);
      const art=mesh(frame,new T.PlaneGeometry(w,h),
        new T.MeshBasicMaterial({map:paintingMap(item),toneMapped:false}),0,0,.063);
      if(!overview){
        const plaque=canvasMap(720,136,(ctx,w,h)=>{
          ctx.fillStyle='#faf3de';ctx.fillRect(0,0,w,h);
          ctx.fillStyle='#292934';ctx.textAlign='center';ctx.font='bold 54px sans-serif';
          ctx.fillText(HouseI18n.pick(...item.title),360,60,675);
          ctx.font='35px sans-serif';
          ctx.fillText(HouseI18n.pick(...item.credit).split(' · ').slice(0,2).join(' · '),360,112,670);
        },true);
        mesh(frame,new T.PlaneGeometry(.68,.128),new T.MeshBasicMaterial({map:plaque,toneMapped:false}),0,-.74,.048);
      }
      art.userData.overviewArtwork=true;
      art.castShadow=false;
      round(display,x,2.61,.255,.145,.143,.18,.027,metal).rotation.x=-.32;
      box(display,x,2.54,.275,.091,.019,.118,lit);
      if(!overview)light(display,x,2.44,.40,'#ffebcd',1.2,2,2.6,'blogTask');
    });
    const plinth=group(stage,-8.96,0,6.47);
    round(plinth,0,.43,0,.83,.85,.81,.021,alabaster);
    round(plinth,0,.09,0,.85,.046,.84,.010,metal);
    const stars=tideBook(c,plinth);
    decor(-8.96,6.47,.88,.85);cs(-8.96,6.47,.88,.86,{y:deck+.019});
    target('gallerySculpture',plinth,[-7.90,6.43],[-8.96,deck+1.42,6.47]);

    // Face the atrium (+X). Leave a walkable aisle between the seat and the glass rail.
    const x=-1.38,z=4.05,pad=HM.boucle('#f4eee1');
    const chair=upholsteredSeat({key:'gallerySeat',x,z,pad,frame:dark,back:pad,facing:Math.PI/2,
      approach:[x+1.02,z],parent:stage,level:deck,benchWidth:2.36});
    // Clear the front edge while turning and bending, then slide onto the pad.
    const seat=chair.userData.sofaSeat;
    seat.transferDistance=.405;
    seat.depthByForm['teen-melancholy']=.29;
    seat.supportByForm['teen-melancholy']=.323;
    decor(x,z,.83,2.43);
    return {chair,prompts,
      update(time,dt,reduced){
        if(reduced||overview)return;
        stars.position.y=Math.sin(time*1.1)*.008;
      },setWeather(){},setLight(){}};
  }
  return {build,images,drawFilm,exhibits};
})();
