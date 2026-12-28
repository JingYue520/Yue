window.HouseRoomGuide = (() => {
  const T = THREE;

  function create(layer, select, quickRoute) {
    const entries = [], occupied = [], blockers = [];
    const ray = new T.Raycaster(), world = new T.Vector3(), projected = new T.Vector3();
    const direction = new T.Vector3(), subject = new T.Vector3();
    const bounds = new T.Box3(), size = new T.Vector3();
    let model, room, lastProbe = -Infinity;

    function translate() {
      for (const entry of entries) {
        const label = HouseI18n.label(room, entry.target.key);
        entry.main.textContent = room==='hallBath' && ['hallGlassDoor','hallShower'].includes(entry.target.key)
          ? model.blog.prompts[entry.target.key] : label;
        if (entry.quick) {
          entry.quick.title = HouseI18n.pick('直接打开：','Open now: ') + label;
          entry.quick.setAttribute('aria-label', entry.quick.title);
        }
      }
      lastProbe = -Infinity;
    }

    function setRoom(id, nextModel) {
      model = nextModel;
      room = id;
      entries.length = blockers.length = 0;
      layer.replaceChildren();
      const keys = new Set();
      for (const target of model.targets) {
        if (target.to || target.key === 'drawers' || keys.has(target.key)) continue;
        keys.add(target.key);
        const chip = document.createElement('div'), main = document.createElement('button');
        chip.className = 'guide-object';
        chip.dataset.guideKey = target.key;
        chip.hidden = true;
        main.type = 'button';
        main.onclick = () => select(target.key);
        chip.append(main);
        let quick;
        if (quickRoute(target, room)) {
          quick = document.createElement('button');
          quick.type = 'button';
          quick.className = 'guide-quick';
          quick.textContent = '⚡';
          quick.onclick = () => quickRoute(target, room, true);
          chip.append(quick);
        }
        layer.append(chip);
        entries.push({target, chip, main, quick, blocked:false, offset:target.key==='mahjongSeat' ? .56 : .34});
      }
      model.root.traverseVisible(mesh => {
        const mat = mesh.material;
        if (!mesh.isMesh || mesh.isSkinnedMesh || mesh.isInstancedMesh || !mat ||
          (Array.isArray(mat) ? mat.some(m=>m.transparent) : mat.transparent)) return;
        for (let node=mesh; node && node!==model.root; node=node.parent) {
          if (node.userData.ignoreRay || node.userData.isCharacter) return;
        }
        bounds.setFromObject(mesh).getSize(size);
        if (Math.max(size.x,size.y,size.z) > .36 && size.y > .105) blockers.push(mesh);
      });
      translate();
    }

    function collision(camera, entry) {
      direction.copy(world).sub(camera.position);
      const distance = direction.length();
      ray.set(camera.position,direction.normalize());
      ray.far = distance - .14;
      return ray.intersectObjects(blockers,false).some(hit => {
        for (let node=hit.object; node; node=node.parent) {
          if (!node.visible || node===entry.target.obj) return false;
          if (node===model.root) break;
        }
        return true;
      });
    }

    function draw(camera, character, width, height, active) {
      layer.hidden = !active;
      if (!model || !active || !width || !height) {
        lastProbe = -Infinity;
        return;
      }
      const time = performance.now(), probe = time - lastProbe >= 160;
      if (probe) lastProbe = time;
      subject.copy(character.position);
      subject.y += .78;
      subject.project(camera);
      occupied.length = 0;
      if (character.visible && subject.z > -1 && subject.z < 1) {
        const x = (subject.x+1)*width/2, y = (1-subject.y)*height/2;
        occupied.push([x-46, y-45, x+46, y+58]);
      }
      for (const entry of entries) {
        const {target,chip,offset} = entry;
        world.fromArray(target.origin);
        world.y += offset;
        projected.copy(world).project(camera);
        if (projected.z <= -1 || projected.z >= 1 || Math.abs(projected.x) > .98 || Math.abs(projected.y) > .98) {
          entry.blocked = false;
          chip.hidden = true;
          continue;
        }
        if (probe || !entry.sampled) {
          entry.sampled = true;
          entry.blocked = collision(camera,entry);
        }
        if (entry.blocked) {chip.hidden = true;continue;}
        chip.hidden = false;
        const w = chip.offsetWidth, h = chip.offsetHeight;
        const x = Math.min(width-w-5,Math.max(5,(projected.x+1)*width/2-w/2));
        const y = (1-projected.y)*height/2-h;
        const overlaps = (a,b) => occupied.some(([l,t,r,d]) => a+w+5>l&&a-5<r&&b+h+4>t&&b-4<d);
        const options = [[x,y],[x,y-h-6],[x+30,y],[x-30,y]];
        const position = options.find(([a,b]) => a>=5 && a+w<=width-5 && b>=7 && b+h <= height-62 && !overlaps(a,b));
        if (!position) {chip.hidden = true;continue;}
        const [a,b] = position;
        occupied.push([a,b,a+w,b+h]);
        chip.style.transform = 'translate(' + Math.round(a) + 'px,' + Math.round(b) + 'px)';
      }
    }

    return {setRoom, translate, draw};
  }
  return {create};
})();
