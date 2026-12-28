window.HouseChatPet = (() => {
  const width=120,height=156,columns=8;
  const patterns={idle:[24,3],walk:[12,.72],sit:[12,1.7],wave:[12,1.05],jump:[10,.84]};
  const encodeLinear=Uint8Array.from({length:256},(_,i)=>{
    const linear=i/255;
    return Math.round(255*(linear<=.0031308?linear*12.92:1.055*linear**(1/2.4)-.055));
  });
  function disposeActor(actor){
    const materials=new Set(),geometry=new Set(),textures=new Set();
    actor.traverse(node=>{
      if(node.geometry)geometry.add(node.geometry);
      if(node.isSkinnedMesh)node.skeleton.dispose();
      if(node.material)materials.add(node.material);
    });
    materials.forEach(mat=>{if(mat.map)textures.add(mat.map);mat.dispose();});
    geometry.forEach(item=>item.dispose());textures.forEach(item=>item.dispose());
  }
  async function bake(renderer,signal,minimal=false){
    const T=THREE,loader=HouseTripoChibiLoader;
    const model=await loader.create('child-happy');
    let target;
    try{
      signal.throwIfAborted();
      const scene=new T.Scene(),pivot=new T.Group();
      pivot.add(model);scene.add(pivot);
      const fill=new T.HemisphereLight('#eff5ff','#d8cddd',1.65);
      const key=new T.DirectionalLight('#fff4e9',.9),rim=new T.DirectionalLight('#9cc7ff',.44);
      key.position.set(-2,3,4);rim.position.set(3,1,-4);scene.add(fill,key,rim);
      const h=model.userData.config.targetHeight,halfH=h*.61,halfW=halfH*width/height;
      const camera=new T.OrthographicCamera(-halfW,halfW,halfH,-halfH,.1,12);
      camera.position.set(0,h*.65,4);camera.lookAt(0,h*.57,0);
      target=new T.WebGLRenderTarget(width,height,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
      const sheet=document.createElement('canvas'),frames={};
      const selected=minimal?[['idle',[1,3]]]:Object.entries(patterns);
      sheet.width=width*columns;
      sheet.height=height*Math.ceil(selected.reduce((sum,[,[count]])=>sum+count,0)/columns);
      const ctx=sheet.getContext('2d');
      const image=ctx.createImageData(width,height),raw=new Uint8Array(width*height*4),color=new T.Color();
      const rig=model.userData.rig,clock=1/30;
      let index=0,time=0;
      function draw(){
        const previous=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),mip=renderer.getActiveMipmapLevel();
        renderer.getClearColor(color);
        const alpha=renderer.getClearAlpha();
        try {
          renderer.setRenderTarget(target);
          renderer.setClearColor(0,0);
          renderer.clear();
          renderer.render(scene,camera);
          renderer.readRenderTargetPixels(target,0,0,width,height,raw);
        }finally{
          renderer.setRenderTarget(previous,face,mip);
          renderer.setClearColor(color,alpha);
        }
        for(let y=0;y<height;y++){
          for(let x=0;x<width;x++){
            const from=((height-1-y)*width+x)*4,to=(y*width+x)*4,a=raw[from+3];
            for(let channel=0;channel<3;channel++){
              image.data[to+channel]=a?encodeLinear[Math.min(255,Math.round(raw[from+channel]*255/a))]:0;
            }
            image.data[to+3]=a;
          }
        }
        ctx.putImageData(image,index%columns*width,Math.floor(index/columns)*height);
      }
      function yieldFrame(){
        return new Promise((resolve,reject)=>{
          if(signal.aborted){reject(signal.reason);return;}
          const frame=requestAnimationFrame(()=>{
            signal.removeEventListener('abort',aborted);resolve();
          });
          function aborted(){cancelAnimationFrame(frame);reject(signal.reason);}
          signal.addEventListener('abort',aborted,{once:true});
        });
      }
      for(const [pose,[count,period]] of selected){
        frames[pose]={start:index,count,period};
        const moving=pose==='walk',seated=pose==='sit'?.82:0;
        pivot.rotation.y=moving?.57:-.10;
        for(let i=0;i<12;i++)loader.animate(model,time+=clock,moving,seated,{dt:clock,seatKind:seated?'edge':undefined});
        for(let i=0;i<count;i++){
          await yieldFrame();
          const phase=i/count;
          if(moving)rig.motion.phase=phase*2*Math.PI;
          loader.animate(model,time+=period/count,moving,seated,{dt:period/count,seatKind:seated?'edge':undefined});
          pivot.position.y=pose==='jump'?Math.sin(Math.PI*phase)*.145:0;
          if(pose==='sit'){
            rig.rightKnee.rotation.x+=.14*Math.sin(phase*2*Math.PI);
            rig.leftKnee.rotation.x-=.14*Math.sin(phase*2*Math.PI);
          }else if(pose==='wave'){
            const raise=.45+.45*Math.sin(Math.PI*phase);
            rig.leftArm.rotation.z+=raise;
            rig.leftElbow.rotation.x-=.44;
            rig.leftElbow.rotation.z=.34*Math.sin(phase*4*Math.PI);
          }
          if(pose==='idle'&&rig.blinkMaterial)rig.blinkMaterial.opacity=i===18?1:i===17||i===19?.46:0;
          draw();index++;
        }
      }
      return function paint(ctx,x,time,pose,face){
        const clip=frames[pose]||frames.idle;
        const i=clip.start+Math.floor((time%clip.period)/clip.period*clip.count);
        ctx.save();ctx.translate(x,0);ctx.scale(face,1);
        ctx.drawImage(sheet,(i%columns)*width,Math.floor(i/columns)*height,width,height,-30,0,60,78);
        ctx.restore();
      };
    }finally{
      target?.dispose();disposeActor(model);
    }
  }
  return {bake};
})();