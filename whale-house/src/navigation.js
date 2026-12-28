window.HouseNavigation = (() => {
  function map(blocks,bounds=[-4.4,-3.4,4.4,3.4],walkable=()=>true){
    const step=.20,[ox,oz,maxX,maxZ]=bounds;
    const cols=Math.round((maxX-ox)/step)+1,rows=Math.round((maxZ-oz)/step)+1;
    const point=i=>[ox+(i%cols)*step,oz+Math.floor(i/cols)*step];
    function hitsBlock(x,z,[a,b,c,d,shape]){
      if(!shape)return x>a-.49&&x<c+.49&&z>b-.49&&z<d+.49;
      const dx=Math.abs(x-(a+c)/2),dz=Math.abs(z-(b+d)/2);
      const w=(c-a)/2,h=(d-b)/2,r=shape.clearance;
      if(shape.ellipse)return (dx/(w+r))**2+(dz/(h+r))**2<1;
      const corner=shape.corner;
      return Math.hypot(Math.max(0,dx-w+corner),Math.max(0,dz-h+corner))<corner+r;
    }
    const legal=([x,z])=>x>=ox-.001&&x<=maxX+.001&&z>=oz-.001&&z<=maxZ+.001&&walkable(x,z)&&
      !blocks.some(block=>hitsBlock(x,z,block));
    const cells=Array.from({length:cols*rows},(_,i)=>legal(point(i)));
    function nearest(p){let best=-1,distance=Infinity;for(let i=0;i<cells.length;i++){if(!cells[i])continue;const [x,z]=point(i),d=(x-p[0])**2+(z-p[1])**2;if(d<distance){best=i;distance=d}}return best}
    function clear(a,b){const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.055);for(let i=0;i<=count;i++){const t=count?i/count:0;if(!legal([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]))return false}return true}
    function walk(start,end){
      const s=nearest(start),e=nearest(end);if(s<0||e<0)return [];
      const prev=new Int32Array(cells.length).fill(-1),queue=[s];prev[s]=s;
      const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[-1,1],[1,-1]];
      for(let j=0;j<queue.length&&prev[e]===-1;j++){const i=queue[j],x=i%cols,z=Math.floor(i/cols);
        for(const [dx,dz] of dirs){const nx=x+dx,nz=z+dz,n=nz*cols+nx;if(nx<0||nz<0||nx>=cols||nz>=rows||!cells[n]||prev[n]!==-1)continue;
          if(dx&&dz&&(!cells[i+dx]||!cells[i+dz*cols]))continue;prev[n]=i;queue.push(n)}}
      if(prev[e]===-1)return [];
      const items=[];for(let i=e;i!==s;i=prev[i])items.push(point(i));items.push(point(s));items.reverse();
      if(legal(end)&&clear(point(e),end))items.push(end);
      const path=[];let cur=start,j=0;
      while(j<items.length){let k=j;while(k+1<items.length&&clear(cur,items[k+1]))k++;
        if(!clear(cur,items[k]))return [];cur=items[k];path.push(cur);j=k+1}
      return path;
    }
    return {walk,legal,spawn(p){return point(nearest(p))}};
  }
  // Measure in doorway space. A slider's interaction origin is on the moving
  // leaf, so use the frame centre for entry and the original path for opening.
  function facesDoor(door,x,z,yaw,stationary=false){
    if(door.isStair)return false;
    const frame=door.obj,nx=Math.sin(frame.rotation.y),nz=Math.cos(frame.rotation.y);
    const ox=x-frame.position.x,oz=z-frame.position.z;
    const depth=ox*nx+oz*nz,side=Math.abs(ox*nz-oz*nx);
    const reach=(door.approach[0]-frame.position.x)*nx+(door.approach[1]-frame.position.z)*nz;
    const halfWidth=door.width?door.width/2-.24:.47;
    const facing=-Math.sin(yaw)*nx-Math.cos(yaw)*nz;
    return depth>=.10 && depth<=reach+(stationary?.44:.32)
      && side<=halfWidth && facing>=(stationary?.94:.78);
  }
  function entersStair(door,x,z,dx,dz){
    const [fx,fz]=door.entryDirection;
    const ox=x-door.approach[0],oz=z-door.approach[1];
    const ahead=ox*fx+oz*fz, lateral=ox*fz-oz*fx;
    const length=Math.hypot(dx,dz);
    return Math.hypot(ox,oz)<=.45 && ahead<=.18 && Math.abs(lateral)<=.25
      && length>1e-6 && (dx*fx+dz*fz)/length>=.72;
  }
  function sun(date){
    const cn=new Date(date.getTime()+28800000),year=cn.getUTCFullYear();
    const day=1+(Date.UTC(year,cn.getUTCMonth(),cn.getUTCDate())-Date.UTC(year,0,1))/86400000;
    const hour=cn.getUTCHours()+cn.getUTCMinutes()/60,rad=Math.PI/180;
    const g=2*Math.PI/365*(day-1+(hour-12)/24);
    const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
    const dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
    const h=(hour*60+eq+4*(116.4-120))/4-180;
    return {height:Math.asin(Math.sin(39.9*rad)*Math.sin(dec)+Math.cos(39.9*rad)*Math.cos(dec)*Math.cos(h*rad))/rad,hour};
  }
  return {map,sun,entersStair,facesDoor};
})();
