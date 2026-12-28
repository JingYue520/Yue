window.HouseDollhouse = (() => {
  const T = THREE;
  const layout = {
    living: [1, 0, 0, 1, 0, [3.9, 1.05, 4.8]],
    mahjong: [1, -8.20, -3.56, .38],
    kitchen: [1, -3.99, -3.79, .43],
    hallBath: [1, -3.13, -7.58, .34, Math.PI / 2],
    resume: [1, -3.43, -11.40, .41, Math.PI / 2],
    memory: [1, 3.31, -7.87, .38, -Math.PI / 2],
    aquarium: [1, 3.36, -11.85, .39, -Math.PI / 2],
    balcony: [1, 13.94, 2.19, 1, -Math.PI / 2, [0, .80, -.2]],
    gallery: [2, 0, 0, 1, 0, [-4, 1.0, 2.4]],
    bedroom: [2, -9.20, -8.18, .60],
    study: [2, -3.60, -7.74, .49],
    games: [2, 1.43, -7.78, .50],
    studio: [2, 6.59, -7.86, .52],
    bath: [2, -8.26, -12.79, .53]
  };
  const icons = {
    living:'🛋️', gallery:'🪜', kitchen:'🍳', balcony:'🌿', mahjong:'🀄', hallBath:'🚪',
    resume:'📮', memory:'💭', aquarium:'🐋', bedroom:'🛏️', bath:'🛁', study:'📚', games:'🎮', studio:'🛠️'
  };
  const core = new Set(['study', 'studio', 'resume']);
  const V = T.Vector3;
  const halfPi = Math.PI / 2;
  const tr = (zh, en) => HouseI18n.pick(zh, en);

  function simplify(geo) {
    const p = geo.parameters;
    if (!p || !geo.index) return geo;
    let rows, cols, maxRows, maxCols;
    if (geo.type==='SphereGeometry') {
      rows=p.heightSegments;cols=p.widthSegments;maxRows=8;maxCols=12;
    } else if (geo.type==='PlaneGeometry') {
      rows=p.heightSegments;cols=p.widthSegments;maxRows=16;maxCols=22;
    } else if (geo.type==='TubeGeometry') {
      rows=p.tubularSegments;cols=p.radialSegments;maxRows=24;maxCols=6;
    } else return geo;
    if (rows<=maxRows&&cols<=maxCols) return geo;
    const width=Math.min(maxCols,cols), height=Math.min(maxRows,rows);
    const source=geo.attributes.position, normal=geo.attributes.normal;
    const out=[], directions=[], faces=[];
    const reverse=geo.type==='PlaneGeometry'||geo.type==='TubeGeometry';
    for(let row=0;row<=height;row++){
      for(let col=0;col<=width;col++){
        const i=Math.round(row*rows/height)*(cols+1)+Math.round(col*cols/width);
        out.push(source.getX(i),source.getY(i),source.getZ(i));
        directions.push(normal.getX(i),normal.getY(i),normal.getZ(i));
        if(!row||!col)continue;
        const a=(row-1)*(width+1)+col-1,b=a+1,c=a+width+1,d=c+1;
        if(reverse)faces.push(a,c,b,c,d,b);
        else faces.push(b,a,d,a,c,d);
      }
    }
    const simplified = new T.BufferGeometry();
    simplified.setAttribute('position', new T.Float32BufferAttribute(out,3));
    simplified.setAttribute('normal', new T.Float32BufferAttribute(directions,3));
    simplified.setIndex(faces);
    return simplified;
  }

  function miniature(source, material) {
    const root = new T.Group();
    const transform = new T.Matrix4(), inverse = new T.Matrix4(), instance = new T.Matrix4();
    const simplified = new Map(), instanceColor = new T.Color(), color = new T.Color();
    const normalMatrix = new T.Matrix3(), vertex = new V(), shade = new T.Color();
    source.updateMatrixWorld(true);

    function merge(branch, relativeTo, skipWalls) {
      const parts = [];
      let verts = 0, indices = 0;
      branch.traverseVisible(mesh => {
        if (!mesh.isMesh || mesh.userData.overviewFloor || mesh.userData.overviewGlass || mesh.userData.overviewArtwork ||
          (skipWalls && mesh.parent?.userData.overviewWall)) return;
        const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
        if (!mat || (mat.transparent && mat.opacity < .50)) return;
        if (!simplified.has(mesh.geometry)) simplified.set(mesh.geometry,simplify(mesh.geometry));
        const geo = simplified.get(mesh.geometry), p = geo.attributes.position;
        if (!p) return;
        const copies = mesh.isInstancedMesh ? mesh.count : 1;
        parts.push({mesh, mat, geo, p, copies});
        verts += copies * p.count;
        indices += copies * (geo.index?.count || p.count);
      });
      if (!verts) return null;
      const position = new Float32Array(verts * 3), normals = new Float32Array(verts * 3);
      const colors = new Uint8Array(verts * 3), faces = new Uint32Array(indices);
      let base = 0, face = 0;
      inverse.copy(relativeTo.matrixWorld).invert();
      for (const {mesh, mat, geo, p, copies} of parts) {
        const n = geo.attributes.normal, idx = geo.index;
        shade.set(mat.userData.overviewColor || mat.color || '#d9c8aa');
        if (mat.emissive && mat.emissiveIntensity > .1) shade.lerp(mat.emissive,.14);
        for (let copy = 0; copy < copies; copy++) {
          transform.multiplyMatrices(inverse, mesh.matrixWorld);
          color.copy(shade);
          if (mesh.isInstancedMesh) {
            mesh.getMatrixAt(copy,instance);
            transform.multiply(instance);
            if(mesh.instanceColor){mesh.getColorAt(copy,instanceColor);color.multiply(instanceColor);}
          }
          normalMatrix.getNormalMatrix(transform);
          const reversed = transform.determinant() < 0;
          for (let i=0; i<p.count; i++) {
            vertex.fromBufferAttribute(p,i).applyMatrix4(transform).toArray(position,(base+i)*3);
            if (n) vertex.fromBufferAttribute(n,i).applyNormalMatrix(normalMatrix);
            else vertex.set(0,1,0);
            vertex.toArray(normals,(base+i)*3);
            const colorIndex = (base+i)*3;
            colors[colorIndex] = Math.round(T.MathUtils.clamp(color.r,0,1)*255);
            colors[colorIndex+1] = Math.round(T.MathUtils.clamp(color.g,0,1)*255);
            colors[colorIndex+2] = Math.round(T.MathUtils.clamp(color.b,0,1)*255);
          }
          const length = idx?.count || p.count;
          for (let i=0; i<length; i+=3) {
            const a = idx ? idx.getX(i) : i, b = idx ? idx.getX(i+1) : i+1, c = idx ? idx.getX(i+2) : i+2;
            faces[face++] = base+a;
            faces[face++] = base+(reversed?c:b);
            faces[face++] = base+(reversed?b:c);
          }
          base += p.count;
        }
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position',new T.BufferAttribute(position,3));
      geo.setAttribute('normal',new T.BufferAttribute(normals,3));
      geo.setAttribute('color',new T.BufferAttribute(colors,3,true));
      geo.setIndex(new T.BufferAttribute(faces,1));
      geo.computeBoundingSphere();
      return new T.Mesh(geo,material);
    }

    source.traverseVisible(node=>{
      if(node.userData.overviewArtwork&&node.material.map){
        const map=node.material.map.clone();
        const detail=new T.Mesh(node.geometry.clone(),new T.MeshBasicMaterial({map,color:node.material.color}));
        inverse.copy(source.matrixWorld).invert();
        transform.multiplyMatrices(inverse,node.matrixWorld).decompose(detail.position,detail.quaternion,detail.scale);
        root.add(detail);
        return;
      }
      if(!node.userData.overviewFloor&&!node.userData.overviewGlass)return;
      const original=node.material, glass=Boolean(node.userData.overviewGlass);
      const material=new T.MeshLambertMaterial({
        color:original.color,map:original.map?.clone()||null,
        transparent:glass,opacity:glass?.23:1,depthWrite:!glass
      });
      const detail=new T.Mesh(node.geometry.clone(),material);
      detail.name=node.name;
      inverse.copy(source.matrixWorld).invert();
      transform.multiplyMatrices(inverse,node.matrixWorld).decompose(detail.position,detail.quaternion,detail.scale);
      root.add(detail);
    });
    const furnishings = merge(source,source,true);
    if (furnishings) root.add(furnishings);
    for (const wall of source.children) {
      if (!wall.visible || !wall.userData.overviewWall) continue;
      const mesh = merge(wall,wall,false);
      if (!mesh) continue;
      mesh.position.copy(wall.position);
      mesh.quaternion.copy(wall.quaternion);
      mesh.userData.overviewWall = wall.userData.overviewWall;
      mesh.userData.overviewInward = wall.userData.overviewInward || 1;
      root.add(mesh);
    }
    return root;
  }

  function create(canvas, layer, openRoom) {
    const scene = new T.Scene();
    scene.background = new T.Color('#303744');
    // A separate scene rendered by the existing WebGL context.
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, .1, 180);
    const ambient = new T.HemisphereLight('#ffecd6', '#a8b6cc', 2.15);
    const key = new T.DirectionalLight('#fff0d6', 2.6);
    key.position.set(-14, 30, 18);
    const fill = new T.DirectionalLight('#cfe5ff', 1.05);
    fill.position.set(16, 13, -20);
    scene.add(ambient, key, fill);
    const floors = [null, new T.Group(), new T.Group()];
    scene.add(floors[1], floors[2]);

    const entries = [], walls = [], remaining = Object.keys(layout);
    const controls = document.getElementById('dollhouse-controls');
    const loading = document.getElementById('dollhouse-loading');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const target = new V(), focus = new V(), point = new V(), normal = new V(), wallCenter = new V();
    const planCenter = new V(1.05, .25, -1.70);
    const details = new Map();
    const resources = HouseResourceManager.create(1);
    const modelMaterial = new T.MeshLambertMaterial({vertexColors:true, side:T.DoubleSide});
    modelMaterial.userData.shared = true;
    let yaw = .54, yawGoal = yaw, pitch = .79, pitchGoal = pitch, view = 24, viewGoal = view;
    let floor = 'all', active = false, previous = 0, dirty = true;
    let pinch = 0, dragTimer = 0, background = '';
    const pointers = new Map(), seen = [];
    const ray = new T.Raycaster(), cursor = new T.Vector2();

    function count(id) {
      if (id === 'study') return HouseArticles.list().length + ' ' + tr('篇', 'articles');
      if (id === 'studio') return HOUSE.rooms.studio.shelves.find(s => s.id === 'bench').items[0].projects.length + ' ' + tr('项', 'projects');
      return tr('履历', 'CV');
    }

    function translate() {
      if (loading) loading.textContent = tr('正在展开房间…', 'Unfolding the rooms…');
      for (const entry of entries) {
        entry.name.textContent = HouseI18n.room(entry.id);
        if (entry.badge) entry.badge.textContent = count(entry.id);
      }
      dirty = true;
    }

    function addRoom(id) {
      const [level, x, z, scale, angle = 0, center = [0, .85, 0]] = layout[id];
      const original = HouseModels.rooms(id, null, {overview: true});
      const room = {root:miniature(original.root,modelMaterial)};
      resources.disposeRoom(original);
      room.root.scale.setScalar(scale);
      room.root.position.set(x, 0, z);
      room.root.rotation.y = angle;
      floors[level].add(room.root);
      room.root.traverse(obj => {
        if (obj.userData.overviewWall) {
          walls.push({obj, height: obj.userData.overviewWall});
        }
      });
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'guide-room' + (core.has(id) ? ' guide-core' : '');
      button.dataset.roomLabel = id;
      button.dataset.floor = level;
      const symbol = document.createElement('span');
      symbol.textContent = icons[id];
      symbol.setAttribute('aria-hidden','true');
      const name = document.createElement('span');
      name.textContent = HouseI18n.room(id);
      button.append(symbol, name);
      const badge = core.has(id) ? document.createElement('small') : null;
      if (badge) {
        badge.textContent = count(id);
        button.append(badge);
      }
      button.onclick = () => openRoom(id);
      button.hidden = true;
      layer.append(button);
      entries.push({id, level, root: room.root, center: new V(...center), button, name, badge});
      details.set(room.root, room);
    }

    function setFloor(value) {
      if (!['all', '1', '2'].includes(value)) return;
      floor = value;
      viewGoal = value === 'all' ? 24 : value === '1' ? 17 : 14.2;
      for (const b of controls.querySelectorAll('[data-doll-floor]')) b.setAttribute('aria-pressed', String(b.dataset.dollFloor === value));
      dirty = true;
    }

    function setActive(value) {
      if (active === value) return;
      active = value;
      controls.hidden = layer.hidden = !value;
      loading.hidden = !value || !remaining.length;
      document.getElementById('stage').classList.toggle('dollhouse-active', value);
      if (!value) {
        for (const id of [...pointers.keys()]) {
          if (canvas.hasPointerCapture?.(id)) canvas.releasePointerCapture(id);
        }
        pointers.clear();
        pinch = 0;
        dragTimer = 0;
      }
      previous = 0;
      dirty = true;
    }

    function placeLabels(width, height) {
      seen.length = 0;
      const margin = 5, top = 54;
      const step = 31;
      const columns = Math.max(1, Math.floor(width / 188));
      for (const entry of entries) {
        const {button, root, center, level} = entry;
        button.hidden = !floors[level].visible;
        if (button.hidden) continue;
        point.copy(center);
        root.localToWorld(point).project(camera);
        const rawX = (point.x + 1) * width / 2, rawY = (1 - point.y) * height / 2;
        const w = button.offsetWidth, h = button.offsetHeight, maxX = Math.max(margin, width - w - margin);
        const pinX = T.MathUtils.clamp(rawX, margin + w / 2, maxX + w / 2);
        const x = pinX - w / 2;
        const y = T.MathUtils.clamp(rawY - h / 2, top, height - h - margin);
        const candidates = [[x, y]];
        for (let k = 1; k <= 5; k++) {
          candidates.push([x, y - k * step], [x, y + k * step]);
          if (columns > 1) candidates.push([x - k * 34, y], [x + k * 34, y]);
        }
        for (let row = 0; row <= Math.floor((height - top - h) / step); row++) {
          for (let col = 0; col < columns; col++) candidates.push([T.MathUtils.clamp((col + .5) * width / columns - w / 2, margin, maxX), top + row * step]);
        }
        const placed = candidates.find(([a,b]) => a >= margin && b >= top && a <= maxX && b + h <= height - margin
          && !seen.some(r => a < r[0] + r[2] + 4 && a + w + 4 > r[0] && b < r[1] + r[3] + 2 && b + h + 2 > r[1]));
        const [left, upper] = placed || [x, y];
        seen.push([left, upper, w, h]);
        button.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(upper) + 'px)';
      }
    }

    function lighting(mode, indoor) {
      const stateKey = mode + ':' + indoor;
      if (background === stateKey) return;
      background = stateKey;
      const night = mode === 'starry', sunset = mode === 'sunset', rain = mode === 'rain';
      scene.background.set(night ? '#212940' : sunset ? '#534555' : rain ? '#374652' : '#3d4857');
      key.color.set(night ? '#bccdf9' : sunset ? '#ffd5ae' : '#fff0d6');
      const gain = indoor === 'off' ? .74 : indoor === 'ambient' ? .87 : 1;
      key.intensity = gain * (night ? 1.51 : rain ? 1.95 : 2.6);
      ambient.intensity = gain * (night ? 1.54 : 2.15);
      dirty = true;
    }

    function render(renderer, time, weather, indoor) {
      lighting(weather, indoor);
      if (remaining.length) {
        addRoom(remaining.shift());
        loading.hidden = !remaining.length;
        dirty = true;
      }
      const dt = Math.min(.06, (time - (previous || time)) / 1000);
      previous = time;
      const ease = reduce.matches ? 1 : 1 - Math.exp(-10 * dt);
      const all = floor === 'all';
      const settled = Math.abs(yaw - yawGoal) + Math.abs(pitch - pitchGoal) + Math.abs(view - viewGoal) < .0002;
      floors[1].visible = all || floor === '1';
      floors[2].visible = all || floor === '2';
      // The exploded floor rises and slides along a screen-right vector as the camera orbits.
      target.set(all ? Math.cos(yaw) * 29 : 0, all ? 4.6 : 0, all ? -Math.sin(yaw) * 29 : 0);
      const moving = floors[2].position.distanceToSquared(target) > .0001;
      if (!dirty && settled && !moving && !walls.some(w => w.moving)) return;
      dirty = false;
      yaw = T.MathUtils.lerp(yaw, yawGoal, ease);
      pitch = T.MathUtils.lerp(pitch, pitchGoal, ease);
      view = T.MathUtils.lerp(view, viewGoal, ease);
      floors[2].position.lerp(target, ease);
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!width || !height) return;
      const aspect = width / height, v = view * (all ? Math.max(1, 1.68 / aspect) : Math.max(1, 1.13 / aspect));
      camera.left = -v * aspect; camera.right = v * aspect;
      camera.bottom = -v; camera.top = v;
      focus.copy(planCenter).addScaledVector(floors[2].position, all ? .50 : floor === '2' ? 1 : 0);
      if (floor === '2') focus.z -= 2.6;
      camera.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
        .multiplyScalar(71).add(focus);
      camera.lookAt(focus);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      scene.updateMatrixWorld(true);
      for (const wall of walls) {
        const {obj, height: h} = wall;
        wallCenter.setFromMatrixPosition(obj.matrixWorld);
        normal.set(0,0,obj.userData.overviewInward).transformDirection(obj.matrixWorld);
        point.copy(camera.position).sub(wallCenter).normalize();
        const behind = T.MathUtils.smoothstep(point.dot(normal), -.22, -.035);
        const targetHeight = T.MathUtils.lerp(.4 / h, 1, behind);
        obj.scale.y = T.MathUtils.lerp(obj.scale.y, targetHeight, ease);
        wall.moving = Math.abs(obj.scale.y - targetHeight) > .0003;
      }
      renderer.render(scene, camera);
      placeLabels(width, height);
    }

    function moveZoom(delta) {
      viewGoal = T.MathUtils.clamp(viewGoal * Math.exp(delta), 5.5, 44);
      dirty = true;
    }

    controls.addEventListener('click', e => {
      const floorButton = e.target.closest('[data-doll-floor]');
      if (floorButton) setFloor(floorButton.dataset.dollFloor);
    });
    canvas.addEventListener('pointerdown', e => {
      if (!active || e.button !== 0) return;
      pointers.set(e.pointerId, {x:e.clientX, y:e.clientY, startX:e.clientX, startY:e.clientY, moved:false});
      canvas.setPointerCapture(e.pointerId);
      if (pointers.size === 2) {
        const [a,b] = [...pointers.values()];
        pinch = Math.hypot(a.x-b.x,a.y-b.y);
        a.moved = b.moved = true;
      }
    });
    canvas.addEventListener('pointermove', e => {
      const last = pointers.get(e.pointerId);
      if (!active || !last) return;
      const x = e.clientX, y = e.clientY, dx = x-last.x, dy = y-last.y;
      const moved = last.moved || Math.hypot(x-last.startX,y-last.startY)>5;
      pointers.set(e.pointerId, {...last,x,y,moved});
      if (pointers.size === 1 && moved) {
        yawGoal -= (last.moved?dx:x-last.startX) * .007;
        pitchGoal = T.MathUtils.clamp(pitchGoal + (last.moved?dy:y-last.startY) * .005, .34, halfPi - .08);
        dirty = true;
      } else if (pointers.size === 2) {
        const [a,b] = [...pointers.values()];
        const distance = Math.hypot(a.x-b.x,a.y-b.y);
        if (pinch > 1 && distance > 1) moveZoom(Math.log(pinch/distance));
        pinch = distance;
      }
    });
    function lift(e) {
      const last = pointers.get(e.pointerId);
      pointers.delete(e.pointerId);
      pinch = 0;
      if (e.type !== 'pointerup' || !active || !last || last.moved || (dragTimer && e.timeStamp - dragTimer < 260)) return;
      dragTimer = e.timeStamp;
      // Listen on physical house as well as the overlapping DOM labels.
      const rect = canvas.getBoundingClientRect();
      cursor.set((e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height);
      ray.setFromCamera(cursor,camera);
      const result = ray.intersectObjects(entries.filter(r => floors[r.level].visible).map(r => r.root),true)
        .find(h => h.object.visible && !h.object.material?.transparent);
      if (!result) return;
      let root = result.object;
      while (root && !details.has(root)) root = root.parent;
      const entry = entries.find(room => room.root === root);
      if (entry) openRoom(entry.id);
    }
    canvas.addEventListener('pointerup', lift);
    canvas.addEventListener('pointercancel', lift);
    canvas.addEventListener('lostpointercapture', lift);
    canvas.addEventListener('wheel', e => {
      if (!active) return;
      e.preventDefault();
      const units = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? canvas.clientHeight : 1;
      moveZoom(T.MathUtils.clamp(e.deltaY * units * .0011, -.28, .28));
    }, {passive:false});
    canvas.addEventListener('keydown', e => {
      if (!active) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') yawGoal += e.key === 'ArrowLeft' ? .22 : -.22;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') pitchGoal = T.MathUtils.clamp(pitchGoal + (e.key === 'ArrowUp' ? .11 : -.11), .34, halfPi - .08);
      else if (e.key === '+' || e.key === '-') moveZoom(e.key === '+' ? -.18 : .18);
      else return;
      e.preventDefault();
      dirty = true;
    });
    window.addEventListener('pagehide', e => {
      if (e.persisted) return;
      for (const room of details.values()) resources.disposeRoom(room);
      modelMaterial.dispose();
    });
    return {setActive, setFloor, translate, render, invalidate(){dirty = true;}};
  }
  return {create};
})();
