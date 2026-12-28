window.HouseMahjongTiles = (() => {
  const numbers='一二三四五六七八九', suits=['萬','筒','條'];
  const {RED,TILE_TYPES}=window.HouseMahjongGame;
  const black='#292b24', red='#aa302a', green='#28765a', blue='#254d82';
  const label=t=>HouseI18n.pick(
    t===RED?'红中':numbers[t%9]+suits[Math.floor(t/9)],
    t===RED?'Red dragon':(t%9+1)+' '+['characters','dots','bamboo'][Math.floor(t/9)]
  );
  const grids=[
    [[0,0]],[[0,-1],[0,1]],[[-1,-1],[0,0],[1,1]],
    [[-1,-1],[1,-1],[-1,1],[1,1]],
    [[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],
    [[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]],
    [[-1,-1],[0,-.66],[1,-.32],[-1,.29],[1,.29],[-1,1],[1,1]],
    [[-1,-1],[1,-1],[-1,-.33],[1,-.33],[-1,.33],[1,.33],[-1,1],[1,1]],
    [[-1,-1],[0,-1],[1,-1],[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1]]
  ];
  const bamboo=[
    [],[[0,-1],[0,1]],[[0,-1],[-1,1],[1,1]],grids[3],grids[4],
    [[-1,-1],[0,-1],[1,-1],[-1,1],[0,1],[1,1]],
    [[0,-1.16],[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1]],
    [],grids[8]
  ];
  const dotsPal=[
    [green],[blue,green],[blue,red,green],[blue,green,green,blue],[blue,green,red,green,blue],
    [blue,blue,red,red,red,red],[green,green,green,red,red,red,red],Array(8).fill(blue),
    Array.from({length:9},(_,i)=>[blue,red,green][i%3])
  ];
  const circle=(x,y,r,fill,stroke='none',sw=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
  const line=(d,color,w=1)=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
  function dot(x,y,r,c,special=false){
    let out=circle(x,y,r,'#fcf7e7',c,1.2)+circle(x,y,r*.71,c)+circle(x,y,r*.48,'#fbf1da');
    if(special)for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      out+=circle(x+Math.cos(a)*r*.77,y+Math.sin(a)*r*.77,r*.09,i%3===0?red:'#fcdfad');
    }
    out+=circle(x,y,r*.29,special?blue:c)+
      '<rect x="'+(x-r*.126)+'" y="'+(y-r*.126)+'" width="'+r*.252+'" height="'+r*.252+'" rx=".18" fill="#fbecd6"/>';
    return out;
  }
  function bambooPiece(x,y,width,height,color,angle){
    const edge=color===red?'#78251f':'#174e33';
    return '<g transform="translate('+x+' '+y+') rotate('+angle+')">'+
      '<rect x="'+-width/2+'" y="'+-height/2+'" width="'+width+'" height="'+height+'" rx="'+width*.35+'" fill="'+color+'" stroke="'+edge+'" stroke-width=".5"/>'+
      line('M '+(-width*.22)+' '+(-height*.30)+' v '+height*.60,'#ffffff62',.62)+
      line('M '+(-width*.42)+' '+(-height*.17)+' h '+width*.84+' m '+(-width*.84)+' '+height*.34+' h '+width*.84,edge,.62)+'</g>';
  }
  // Eight bamboo uses two linked zigzags, with the lower stamp turned 180 degrees.
  const eightBambooPath='M10 7.5 Q9 8 9.3 12 L9.3 21.6 Q9.3 25 12.3 22.2 L22.6 10.8 Q24 9.2 25.4 10.8 L35.7 22.2 Q38.7 25 38.7 21.6 L38.7 12 Q39 8 38 7.5';
  const eightBambooStamp=line(eightBambooPath,'#092d1c',5.9)+line(eightBambooPath,'#1a4a2b',3.8)+
    line('M8.6 8.2v12.7 M12.3 21.2l10.1-11 M26 11l10 11 M38 8v12','#719164',.78)+
    line('M7.4 15h3.8 M36.8 15h3.8 M16 15l2.8 2.5 M29.2 17.5L32 15','#0b301e',1.45);
  const eightBamboo=eightBambooStamp+'<g transform="rotate(180 24 27)">'+eightBambooStamp+'</g>';
  const bird='<path fill="#b08029" d="M11 37c-5 0-6-5-7-8 4 3 6 3 8 3-4-4-6-8-4-12 3 6 9 9 13 10z"/>'+
    '<path fill="#277b5a" stroke="#195640" stroke-width=".65" d="M10 35c6-6 14-4 15-12 1-6 4-10 9-9 4 1 5 5 4 8l5 2-5 2c-2 10-9 15-17 15-5 0-9-2-11-6z"/>'+
    '<path fill="#bd392b" d="M30 15c-2-3-1-5 0-6l3 3 2-5 2 7 3-2-1 6z"/>'+
    '<path fill="#dfa943" d="m38 21 6 3-6 2z"/>'+
    '<path fill="#49a276" d="M13 35c7 2 15-4 19-10-1 8-7 13-15 13z"/>'+
    line('M15 34c6 0 12-5 16-8 M18 37c4 0 7-2 10-4','#c3cf85',.65)+
    circle(35,19,2,'#ffffec')+circle(35.3,18.9,.9,black)+line('M24 40l-2 4m7-5 1 5m-11 0h6m2 0h6','#a77522',.9);
  const text=(str,y,size,color)=>'<text x="24" y="'+y+'" font-size="'+size+'" font-weight="700" fill="'+color+'" text-anchor="middle" font-family="KaiTi,STKaiti,SimSun,serif">'+str+'</text>';
  const faces=Array.from({length:TILE_TYPES},(_,t)=>{
    const n=t%9, row=Math.floor(t/9);
    let art;
    if(row===0) art=text(numbers[n],24,22,black)+text('萬',46,23,red);
    else if(row===1) art=grids[n].map(([x,y],i)=>{
      const cx=24+x*12,cy=27+y*14;
      if(n===4&&i===2)return Array.from({length:5},(_,j)=>dot(cx+Math.sin(j*Math.PI*.4)*3,cy+Math.cos(j*Math.PI*.4)*3,1.54,red)).join('');
      return dot(cx,cy,n===0?15:n===1?8:n===2?6:4.65,dotsPal[n][i],n===0);
    }).join('');
    else if(row===2){
      if(n===0) art=bird;
      else if(n===7) art=eightBamboo;
      else art=bamboo[n].map(([x,y],i)=>bambooPiece(24+x*11,27+y*(n===1?11:13),n<5?6:4.8,n<5?13:9,
        n===4&&i===2||n===6&&i===0||n===8&&i%3===1?red:green,0)).join('');
    }
    else art=text('中',40,34,red);
    return '<svg aria-hidden="true" viewBox="0 0 48 54" focusable="false">'+art+'</svg>';
  });
  function element(t,{onClick,back=false}={}){
    const tr=HouseI18n.pick;
    const tag=document.createElement(onClick?'button':'span');
    tag.className='mj-tile'+(back?' mj-back':'');
    if(onClick){tag.type='button';tag.onclick=onClick;}
    if(back){tag.setAttribute('aria-label',tr('背面朝上','Face down'));return tag;}
    tag.innerHTML=faces[t];
    const mark=t===RED?tr('赖','J'):'';
    if(mark){
      const stamp=document.createElement('small');
      stamp.className='mj-stamp';
      stamp.textContent=mark;
      tag.dataset.stamp=mark;
      tag.append(stamp);
    }
    const name=label(t)+(mark?' · '+mark:'');
    tag.title=name;
    tag.setAttribute('aria-label',name);
    return tag;
  }
  return {label,element};
})();
