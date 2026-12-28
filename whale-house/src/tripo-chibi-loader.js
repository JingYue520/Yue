// Real Tripo3D GLB loader + smooth skeletal deformation rig for the two Chibi life stages:
//   - 'child-happy'     (幼年 · 开心)  -> assets/models/child-happy-opt.glb
//   - 'teen-melancholy' (青少年 · 抑郁) -> assets/models/teen-melancholy-opt.glb
window.HouseTripoChibiLoader = (() => {
  const T = THREE;

  const PRESETS = {
    'child-happy': {
      glb: 'assets/models/child-happy-opt.glb',
      localJs: 'assets/models/child-happy-opt.local.js',
      targetHeight: 1.24,
      emissiveIntensity: 0.28,
      neckY: 0.54,
      headPivotY: 0.56,
      hairPivot: [0, 0.74, -0.14],
      waistY: 0.41,
      hipY: 0.25,
      legX: 0.076,
      legZ: 0.04,
      legRadius: 0.088,
      legTopY: 0.23,
      shoulder: [0.165, 0.48, 0.06],
      hand: [0.245, 0.31, 0.07],
      armRadius: 0.095,
      armMinZ: -0.05,
      mood: 'happy',
      walkSpeed: 1.92,
      eyeLevel: 0.86,
      seatHipHeight: 0.24,
      blinkRange: [1.8, 3.2], blinkDuration: 0.20,
    },
    'teen-melancholy': {
      glb: 'assets/models/teen-melancholy-opt.glb',
      localJs: 'assets/models/teen-melancholy-opt.local.js',
      targetHeight: 1.30,
      emissiveIntensity: 0.24,
      neckY: 0.58,
      headPivotY: 0.60,
      hairPivot: [0, 0.75, -0.15],
      waistY: 0.46,
      hipY: 0.28,
      legX: 0.095,
      legZ: 0.02,
      legRadius: 0.105,
      legTopY: 0.25,
      shoulder: [0.195, 0.53, 0.04],
      hand: [0.415, 0.34, 0.03],
      armRadius: 0.115,
      armMinZ: -0.06,
      mood: 'melancholy',
      walkSpeed: 1.28,
      eyeLevel: 0.90,
      seatHipHeight: 0.26,
      blinkRange: [4.5, 7.5], blinkDuration: 0.34,
    },
  };

  const reading=new Map();
  async function loadBytes(form) {
    const cfg = PRESETS[form];
    if (!cfg) throw new Error('Unknown Tripo chibi form: ' + form);
    if (location.protocol !== 'file:') {
      const response = await fetch(cfg.glb);
      if (!response.ok) throw new Error(`${cfg.glb}: HTTP ${response.status}`);
      return response.arrayBuffer();
    }
    if (!window.WHALE_LOCAL_GLB?.[form]) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.onload = resolve;
        script.onerror = () => reject(new Error('Missing ' + cfg.localJs));
        script.src = cfg.localJs;
        document.head.append(script);
      });
    }
    const b64 = window.WHALE_LOCAL_GLB?.[form];
    if (!b64) throw new Error('Empty local GLB payload for ' + form);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    delete window.WHALE_LOCAL_GLB[form];
    return bytes.buffer;
  }

  async function readAsset(form) {
    if(!reading.has(form)){
      const pending=loadBytes(form).finally(()=>reading.delete(form));
      reading.set(form,pending);
    }
    // Geometry preparation mutates its typed arrays; each caller owns its copy.
    return (await reading.get(form)).slice(0);
  }

  function skinChibiMesh(geometry, material, size, cfg) {
    const W = size.x, H = size.y, D = size.z;

    // Add forearm, knee and ankle pivots so the light chibi gait bends at joints.
    const root = new T.Bone();
    root.name = 'root';
    root.position.set(0, cfg.waistY * H, 0);

    const head = new T.Bone();
    head.name = 'head';
    head.position.set(0, (cfg.headPivotY - cfg.waistY) * H, 0.04 * D);

    const hair = new T.Bone();
    hair.name = 'hair';
    hair.position.set(
      cfg.hairPivot[0] * W,
      (cfg.hairPivot[1] - cfg.waistY) * H,
      cfg.hairPivot[2] * D
    );

    const skirt = new T.Bone();
    skirt.name = 'skirt';
    skirt.position.set(0, 0, 0);

    const rightArm = new T.Bone();
    rightArm.name = 'rightArm';
    rightArm.position.set(-cfg.shoulder[0] * W, (cfg.shoulder[1] - cfg.waistY) * H, cfg.shoulder[2] * D);

    const leftArm = new T.Bone();
    leftArm.name = 'leftArm';
    leftArm.position.set(cfg.shoulder[0] * W, (cfg.shoulder[1] - cfg.waistY) * H, cfg.shoulder[2] * D);

    const rightLeg = new T.Bone();
    rightLeg.name = 'rightLeg';
    rightLeg.position.set(-cfg.legX * W, (cfg.hipY - cfg.waistY) * H, cfg.legZ * D);

    const leftLeg = new T.Bone();
    leftLeg.name = 'leftLeg';
    leftLeg.position.set(cfg.legX * W, (cfg.hipY - cfg.waistY) * H, cfg.legZ * D);

    const armVector = new T.Vector3(
      (cfg.hand[0] - cfg.shoulder[0]) * W,
      (cfg.hand[1] - cfg.shoulder[1]) * H,
      (cfg.hand[2] - cfg.shoulder[2]) * D
    );
    const rightElbow = new T.Bone();
    rightElbow.name = 'rightElbow';
    rightElbow.position.set(-armVector.x * 0.58, armVector.y * 0.58, armVector.z * 0.58);
    const leftElbow = new T.Bone();
    leftElbow.name = 'leftElbow';
    leftElbow.position.copy(armVector).multiplyScalar(0.58);
    const rightKnee = new T.Bone();
    rightKnee.name = 'rightKnee';
    rightKnee.position.y = -0.13 * H;
    const leftKnee = new T.Bone();
    leftKnee.name = 'leftKnee';
    leftKnee.position.y = -0.13 * H;
    const rightAnkle = new T.Bone();
    rightAnkle.name = 'rightAnkle';
    rightAnkle.position.y = -0.11 * H;
    const leftAnkle = new T.Bone();
    leftAnkle.name = 'leftAnkle';
    leftAnkle.position.y = -0.11 * H;
    rightArm.add(rightElbow); leftArm.add(leftElbow);
    rightLeg.add(rightKnee); leftLeg.add(leftKnee);
    rightKnee.add(rightAnkle); leftKnee.add(leftAnkle);

    root.add(head, hair, skirt, rightArm, leftArm, rightLeg, leftLeg);

    const pos = geometry.getAttribute('position');
    const joints = new Uint16Array(pos.count * 4);
    const weights = new Float32Array(pos.count * 4);
    const smooth = T.MathUtils.smoothstep;

    const [shX, shY, shZ] = cfg.shoulder;
    const [haX, haY, haZ] = cfg.hand;

    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
      const nx = px / W, ax = Math.abs(nx);
      const ny = py / H;
      const nz = pz / D;

      // 1. Legs: 100% full weight on lower legs/shoes (ny < 0.14) so shoes never stay stuck on root or clip cushions!
      let rLegW = 0, lLegW = 0;
      if (ny < cfg.legTopY + 0.04) {
        const yMask = 1 - smooth(ny, cfg.legTopY - 0.05, cfg.legTopY + 0.03);
        const rSide = 1 - smooth(nx, -0.015, 0.015);
        const lSide = smooth(nx, -0.015, 0.015);
        const belowSkirt = 1 - smooth(ny, 0.12, 0.17);
        const rDist = Math.hypot((nx + cfg.legX) / (cfg.legRadius * 1.25), (nz - cfg.legZ - 0.06) / (cfg.legRadius * 2.2));
        const lDist = Math.hypot((nx - cfg.legX) / (cfg.legRadius * 1.25), (nz - cfg.legZ - 0.06) / (cfg.legRadius * 2.2));
        const rCol = 1 - smooth(rDist, 0.72, 1.18);
        const lCol = 1 - smooth(lDist, 0.72, 1.18);
        rLegW = yMask * Math.max(belowSkirt, rCol) * rSide;
        lLegW = yMask * Math.max(belowSkirt, lCol) * lSide;
      }
      const anyLegW = Math.min(1, rLegW + lLegW);
      const lowerProgress = 1 - ny;
      const ankleBlend = smooth(lowerProgress, 0.91, 0.985);
      const kneeBlend = smooth(lowerProgress, 0.76, 0.88) * (1 - ankleBlend);
      const rAnkleW = rLegW * ankleBlend, lAnkleW = lLegW * ankleBlend;
      const rKneeW = rLegW * kneeBlend, lKneeW = lLegW * kneeBlend;
      rLegW -= rKneeW + rAnkleW;
      lLegW -= lKneeW + lAnkleW;

      // 2. Back & outer cascading hair: behind torso/head or outer lower curls, never touching face/arms
      const backDepth = smooth(-nz, 0.04, 0.22);
      const outerCurls = smooth(ax, 0.26, 0.42) * (1 - smooth(nz, 0.05, 0.22));
      const hairBandY = smooth(ny, 0.26, 0.44) * (1 - smooth(ny, 0.68, 0.86));
      const hairW = Math.max(backDepth, outerCurls) * hairBandY * 0.78 * (1 - anyLegW);

      // 3. Arms: tapered corridor from shoulder to hand, strictly forward of back hair
      let rArmW = 0, lArmW = 0, armT = 0;
      if (ny > haY - 0.07 && ny < shY + 0.06 && nz > cfg.armMinZ - 0.05) {
        const sign = nx >= 0 ? 1 : -1;
        const dx = haX - shX, dy = haY - shY, dz = haZ - shZ;
        const len2 = dx * dx + dy * dy + dz * dz;
        const t = T.MathUtils.clamp(((ax - shX) * dx + (ny - shY) * dy + (nz - shZ) * dz) / len2, 0, 1);
        armT = t;
        const cx = shX + dx * t, cy = shY + dy * t, cz = shZ + dz * t;
        const radial = Math.hypot((ax - cx) / cfg.armRadius, (ny - cy) / (cfg.armRadius * 0.9), (nz - cz) / (cfg.armRadius * 1.45));
        const shoulderStart = smooth(ax, shX - 0.02, shX + 0.045);
        const frontMask = smooth(nz, cfg.armMinZ - 0.04, cfg.armMinZ + 0.05);
        const wArm = (1 - smooth(radial, 0.68, 1.12)) * shoulderStart * frontMask * (1 - hairW) * (1 - anyLegW);
        if (sign < 0) rArmW = wArm;
        else lArmW = wArm;
      }
      const anyArmW = Math.min(1, rArmW + lArmW);

      // 4. Head: above neck line (soft blend so chin/collar never creases)
      const headW = smooth(ny, cfg.neckY - 0.03, cfg.neckY + 0.06) * (1 - hairW * 0.85) * (1 - anyArmW);

      // 5. Skirt: lower dress bell outside the legs & below waist
      const skirtW = (1 - smooth(ny, cfg.waistY - 0.10, cfg.waistY + 0.02))
        * smooth(ny, 0.10, 0.20)
        * (1 - anyLegW) * (1 - hairW) * (1 - anyArmW) * 0.85;

      const rForearm = rArmW * smooth(armT, 0.48, 0.70);
      const lForearm = lArmW * smooth(armT, 0.48, 0.70);
      rArmW -= rForearm;
      lArmW -= lForearm;

      const used = headW + hairW + skirtW + rArmW + lArmW + rForearm + lForearm
        + rLegW + lLegW + rKneeW + lKneeW + rAnkleW + lAnkleW;
      const rootW = Math.max(0.0001, 1 - Math.min(0.9999, used));

      const influences = [
        [0, rootW],
        [1, headW],
        [2, hairW],
        [3, skirtW],
        [4, rArmW],
        [5, lArmW],
        [6, rLegW], [7, lLegW],
        [8, rForearm], [9, lForearm], [10, rKneeW], [11, lKneeW],
        [12, rAnkleW], [13, lAnkleW],
      ];
      influences.sort((a, b) => b[1] - a[1]);
      const sum = influences[0][1] + influences[1][1] + influences[2][1] + influences[3][1];
      const k = i * 4;
      for (let j = 0; j < 4; j++) {
        joints[k + j] = influences[j][0];
        weights[k + j] = influences[j][1] / sum;
      }
    }

    geometry.setAttribute('skinIndex', new T.BufferAttribute(joints, 4));
    geometry.setAttribute('skinWeight', new T.BufferAttribute(weights, 4));

    const mesh = new T.SkinnedMesh(geometry, material);
    mesh.add(root);
    mesh.updateMatrixWorld(true);
    mesh.bind(new T.Skeleton([root, head, hair, skirt, rightArm, leftArm, rightLeg, leftLeg,
      rightElbow, leftElbow, rightKnee, leftKnee, rightAnkle, leftAnkle]));
    mesh.computeBoundingSphere();
    mesh.boundingSphere.radius += H * 0.12;
    mesh.castShadow = true;
    mesh.receiveShadow = false;
    mesh.frustumCulled = false;

    return { mesh, root, head, hair, skirt, rightArm, leftArm, rightLeg, leftLeg,
      rightElbow, leftElbow, rightKnee, leftKnee, rightAnkle, leftAnkle };
  }

  async function create(form) {
    const cfg = PRESETS[form];
    const buffer = await readAsset(form);
    const dv = new DataView(buffer);
    const end = 20 + dv.getUint32(12, true);
    const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, end - 20)));
    const base = end + 8;
    const primitive = gltf.meshes[0].primitives[0];

    function attribute(index) {
      const a = gltf.accessors[index], view = gltf.bufferViews[a.bufferView];
      const Type = { 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType];
      const size = { SCALAR: 1, VEC2: 2, VEC3: 3 }[a.type];
      return new T.BufferAttribute(
        new Type(buffer, base + (view.byteOffset || 0) + (a.byteOffset || 0), a.count * size),
        size
      );
    }

    const geometry = new T.BufferGeometry();
    for (const [key, name] of Object.entries({ POSITION: 'position', NORMAL: 'normal', TEXCOORD_0: 'uv' })) {
      if (primitive.attributes[key] !== undefined) geometry.setAttribute(name, attribute(primitive.attributes[key]));
    }
    geometry.setIndex(attribute(primitive.indices));

    const pbr = gltf.materials[primitive.material].pbrMetallicRoughness;
    const image = gltf.images[gltf.textures[pbr.baseColorTexture.index].source];
    const view = gltf.bufferViews[image.bufferView];
    const url = URL.createObjectURL(
      new Blob([new Uint8Array(buffer, base + (view.byteOffset || 0), view.byteLength)], { type: image.mimeType })
    );
    let map;
    try {
      map = await new T.TextureLoader().loadAsync(url);
    } finally {
      URL.revokeObjectURL(url);
    }
    map.flipY = false;
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;

    let blinkTexture = null;
    const blinkInfo = gltf.extras?.whaleBlink;
    if (blinkInfo) {
      const eyeImage = gltf.images[blinkInfo.image];
      const eyeView = gltf.bufferViews[eyeImage.bufferView];
      const eyeUrl = URL.createObjectURL(new Blob([
        new Uint8Array(buffer, base + (eyeView.byteOffset || 0), eyeView.byteLength),
      ], { type: eyeImage.mimeType }));
      try {
        blinkTexture = await new T.TextureLoader().loadAsync(eyeUrl);
      } finally {
        URL.revokeObjectURL(eyeUrl);
      }
      blinkTexture.flipY = false;
      blinkTexture.colorSpace = T.SRGBColorSpace;
      blinkTexture.anisotropy = 4;
    }

    const material = new T.MeshStandardMaterial({
      map,
      metalness: 0.02,
      roughness: Math.min(0.88, (pbr.roughnessFactor ?? 0.9) * 0.92),
      emissive: 0xffffff,
      emissiveMap: map,
      emissiveIntensity: cfg.emissiveIntensity,
      envMapIntensity: 0.06,
    });
    material.userData = { isCharacter: true, characterEnvIntensity: 0.06 };

    // Tripo exports facing +X; rotate -90° around Y so character faces +Z
    geometry.rotateY(-Math.PI / 2);
    geometry.computeBoundingBox();
    const bb = geometry.boundingBox;
    const center = bb.getCenter(new T.Vector3());
    const size = bb.getSize(new T.Vector3());
    geometry.translate(-center.x, -bb.min.y, -center.z);

    const rigParts = skinChibiMesh(geometry, material, size, cfg);
    const blink = blinkTexture && blinkInfo
      ? createBlinkPatches(rigParts.head, blinkTexture, blinkInfo, size, cfg)
      : null;
    const scaleFactor = cfg.targetHeight / size.y;
    rigParts.mesh.scale.setScalar(scaleFactor);
    const {position,skinIndex,skinWeight}=geometry.attributes;
    const cloth=new Float32Array(position.count*3);
    const rearDrape=new Float32Array(position.count*3);
    const lining=new T.Mesh(new T.SphereGeometry(1,32,16),
      new T.MeshStandardMaterial({color:0xf3f1ec,roughness:.96}));
    lining.name='Safety Petticoat Cap';
    lining.position.set(0,(cfg.hipY-cfg.waistY+.029)*size.y,.035*size.z);
    lining.scale.set(size.x*.183,size.y*.047,size.z*.174);
    rigParts.skirt.add(lining);
    for(let i=0;i<position.count;i++){
      let skirtWeight=0;
      for(let j=0;j<4;j++)if(skinIndex.array[i*4+j]===3)skirtWeight+=skinWeight.array[i*4+j];
      const y=position.getY(i)/size.y,z=position.getZ(i)/size.y;
      const lift=Math.max(0,.33-y)*(cfg.mood==='happy'?1.96:1.38)*skirtWeight;
      const rear=cfg.mood==='happy'?.124*(1-T.MathUtils.smoothstep(z,-.16,.015))*(1-T.MathUtils.smoothstep(y,.28,.42))*skirtWeight:0;
      const behind=1-T.MathUtils.smoothstep(z,-.025,.10);
      rearDrape[i*3+1]=Math.max(0,.295-y)*size.y*behind*skirtWeight;
      cloth[i*3+1]=(lift+rear)*size.y;
      cloth[i*3+2]=lift*size.y*(.35-.50*T.MathUtils.smoothstep(z,-.28,.20));
    }
    geometry.morphTargetsRelative=true;
    geometry.morphAttributes.position=[new T.BufferAttribute(cloth,3),new T.BufferAttribute(rearDrape,3)];
    rigParts.mesh.updateMorphTargets();

    const actor = new T.Group();
    const body = new T.Group();
    actor.add(body);
    body.add(rigParts.mesh);

    // Lightweight virtual foot anchors so scene.js contact shadows track both shoes accurately
    const footRadius = cfg.legX * size.x * scaleFactor;
    const footZ = cfg.legZ * size.z * scaleFactor;
    const rightFoot = new T.Group();
    rightFoot.position.set(-footRadius, 0, footZ);
    const leftFoot = new T.Group();
    leftFoot.position.set(footRadius, 0, footZ);
    body.add(rightFoot, leftFoot);

    actor.userData = {
      form,
      isRealTripoChibi: true,
      asset: cfg.glb,
      config: cfg,
      rig: {
        body,
        ...rigParts,
        // Head and hair are sibling bones with different pivots on one continuous mesh.
        hairOffset: rigParts.hair.position.clone().sub(rigParts.head.position),
        blinkPatches: blink?.patches ?? [],
        blinkMaterial: blink?.material ?? null,
        legs: [rightFoot, leftFoot],
        motion: { last: null, weight: 0, follow: 0, phase: 0 },
      },
      happySince: -Infinity,
      happyUntil: 0,
      blink: { time: 0, activeAt: -Infinity, forced: 0, double: false, seed: form === 'child-happy' ? 17 : 43, next: 2.2 },
    };
    actor.userData.blink.next = nextBlinkInterval(cfg, actor.userData.blink);
    window.HouseEnvironment?.protectCharacter(actor, 0.06);
    return actor;
  }

  function createBlinkPatches(head, texture, info, size, cfg) {
    // Match the face's MeshStandardMaterial & ACES tonemapping so eyelids NEVER flash bright!
    const material = new T.MeshStandardMaterial({
      map: texture,
      metalness: 0.02,
      roughness: 0.88,
      emissive: 0xffffff,
      emissiveMap: texture,
      emissiveIntensity: cfg.emissiveIntensity,
      envMapIntensity: 0.06,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      opacity: 0,
      alphaTest: 0.012,
    });
    material.userData = { isCharacter: true, characterEnvIntensity: 0.06 };
    const patches = [];
    for (let eye = 0; eye < info.eyes.length; eye++) {
      const { bounds, depthGrid } = info.eyes[eye];
      const [x1, y1, x2, y2] = bounds;
      const columns = depthGrid[0].length, rows = depthGrid.length;
      const scale = 820 / size.y;
      const positions = [], uvs = [], indices = [];
      for (let row = 0; row < rows; row++) {
        const v = row / (rows - 1);
        const py = T.MathUtils.lerp(y1, y2, v);
        for (let column = 0; column < columns; column++) {
          const u = column / (columns - 1);
          const px = T.MathUtils.lerp(x1, x2, u);
          positions.push(
            (px - 480) / scale,
            (870 - py) / scale - cfg.headPivotY * size.y,
            depthGrid[row][column] - 0.04 * size.z + 0.004
          );
          uvs.push((eye + u) / info.eyes.length, v);
          if (row === 0 || column === 0) continue;
          const current = row * columns + column, left = current - 1;
          const above = current - columns, diagonal = above - 1;
          indices.push(diagonal, above, left, above, current, left);
        }
      }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      const patch = new T.Mesh(geometry, material);
      patch.name = eye ? 'rightBlinkLid' : 'leftBlinkLid';
      patch.renderOrder = 2;
      head.add(patch);
      patches.push(patch);
    }
    return { patches, material };
  }

  function nextBlinkInterval(cfg, blink) {
    blink.seed = (blink.seed * 1664525 + 1013904223) >>> 0;
    const amount = blink.seed / 0x100000000;
    return cfg.blinkRange[0] + amount * (cfg.blinkRange[1] - cfg.blinkRange[0]);
  }

  function blinkAmount(actor, cfg, dt) {
    const blink = actor.userData.blink;
    blink.time += dt;
    if (blink.activeAt === -Infinity && blink.time >= blink.next) {
      blink.activeAt = blink.time;
      blink.double = cfg.mood === 'happy' && (blink.seed % 5 === 0);
    }
    if (blink.activeAt !== -Infinity && blink.time - blink.activeAt > (blink.double ? 0.52 : cfg.blinkDuration)) {
      blink.activeAt = -Infinity;
      blink.next = blink.time + nextBlinkInterval(cfg, blink);
    }
    const pulse = (age, duration) => {
      const t = T.MathUtils.clamp(age / duration, 0, 1);
      return Math.pow(Math.sin(Math.PI * t), 0.8);
    };
    let amount = blink.activeAt === -Infinity ? 0 : pulse(blink.time - blink.activeAt, cfg.blinkDuration);
    if (blink.double && blink.activeAt !== -Infinity) {
      amount = Math.max(amount, pulse(blink.time - blink.activeAt - 0.30, cfg.blinkDuration * 0.82));
    }
    blink.forced = Math.max(0, blink.forced - dt);
    return Math.max(amount, T.MathUtils.clamp(blink.forced / (cfg.mood === 'melancholy' ? 0.32 : 0.20), 0, 1));
  }

  function setExpression(actor, name, ms = Infinity) {
    const now = performance.now();
    actor.userData.happySince = name === 'happy' ? now : -Infinity;
    actor.userData.happyUntil = name === 'happy' ? now + ms : 0;
    if (name === 'happy') actor.userData.blink.forced = actor.userData.config.mood === 'melancholy' ? 0.32 : 0.20;
  }

  function restHair(rig, weight=1){
    const {head,hair,hairOffset}=rig;
    hair.position.copy(hairOffset).applyQuaternion(head.quaternion).lerp(hairOffset,1-weight).add(head.position);
    hair.quaternion.slerp(head.quaternion,weight);
  }

  function animate(actor, time, moving, seated = 0, { dt: extDt = 0, distance = 0, turnDelta = 0, turnError = 0, angularVelocity = 0, angularAcceleration = 0, turnStarted = false, stairDir = 0, reclining = 0, seatKind, massage, bed, seatLean=0 } = {}) {
    const { config: cfg, rig } = actor.userData;
    const { body, root, head, hair, skirt, rightArm, leftArm, rightLeg, leftLeg,
      rightElbow, leftElbow, rightKnee, leftKnee, rightAnkle, leftAnkle, legs, motion } = rig;

    // Restore the relative bind pivot even on an interrupted get-up or outfit change.
    hair.position.copy(head.position).add(rig.hairOffset);
    hair.rotation.y=0;
    const dt = extDt > 0
      ? Math.min(extDt, 0.10)
      : (motion.last === null || time < motion.last ? 1 / 30 : Math.min(time - motion.last, 0.10));
    motion.last = time;

    const target = moving ? 1 - seated : 0;
    motion.weight = T.MathUtils.lerp(motion.weight, target, 1 - Math.exp(-dt * (moving ? 14 : 9)));
    motion.follow = T.MathUtils.lerp(motion.follow, motion.weight, 1 - Math.exp(-dt * 6.5));

    const isHappyMood = cfg.mood === 'happy';
    const onStairs = Math.abs(stairDir) > 0.01;
    if (distance > 0) {
      motion.phase += distance * (isHappyMood ? 8.6 : 6.0);
    } else if (moving) {
      motion.phase += dt * (isHappyMood ? 9.2 : 5.8) * (0.45 + 0.55 * motion.weight);
    } else {
      motion.phase += dt * (isHappyMood ? 4.0 : 2.2) * motion.weight;
    }

    const w = motion.weight;
    const phase = motion.phase;
    const step = w * Math.sin(phase);
    const stepLag = w * Math.sin(phase - 0.55);
    const doubleWave = 0.5 - 0.5 * Math.cos(2 * phase); // 0 at contact, 1 at mid-stride lift
    const idle = (1 - w) * (1 - seated);
    const breath = Math.sin(time * (isHappyMood ? 2.4 : 1.35));
    const sway = Math.sin(time * (isHappyMood ? 1.15 : 0.58));

    const now = performance.now();
    const reactActive = now < actor.userData.happyUntil;
    const age = reactActive ? (now - actor.userData.happySince) / 1000 : 0;
    const react = reactActive ? Math.sin(Math.PI * Math.min(age / 0.95, 1)) ** 2 * (1 - seated) : 0;
    if (turnStarted && Math.abs(turnError) > Math.PI / 4) {
      if (isHappyMood) actor.userData.blink.forced = Math.max(actor.userData.blink.forced, 0.18);
      else if (cfg.mood === 'melancholy') actor.userData.lookUntil = now + 900;
    }
    const blink = blinkAmount(actor, cfg, dt);
    if (rig.blinkMaterial) rig.blinkMaterial.opacity = blink;
    motion.turnFollow = T.MathUtils.damp(motion.turnFollow ?? 0, angularVelocity, 7, dt);
    const onChair = seatKind === 'table' ? seated : 0;
    const onSofa = seatKind === 'sofa' ? seated : 0;
    const turnLead = T.MathUtils.clamp(turnError * (isHappyMood ? 0.22 : 0.08), -0.26, 0.26);

    if (isHappyMood) {
      // === CHILDHOOD HAPPY: unmistakably lively, buoyant, animated stride (never looks like sliding!) ===
      if (turnStarted && Math.abs(turnError) > T.MathUtils.degToRad(60)) motion.pivotHop = 0.34;
      motion.pivotHop = Math.max(0, (motion.pivotHop ?? 0) - dt);
      const hop = Math.max(reactActive ? Math.abs(Math.sin(age * 7.6)) * Math.exp(-age * 2.3) : 0,
        motion.pivotHop ? Math.sin(Math.PI * (1 - motion.pivotHop / 0.34)) * 0.40 : 0) * (1 - seated);
      const idleSkip = idle * Math.pow(Math.max(0, Math.sin(time * 0.62)), 8) * Math.sin(time * 5.0);

      // Clear energetic side-to-side weight transfer + buoyant double-beat step lift
      body.position.x = 0.022 * sway * idle + 0.044 * step;
      body.position.y = (0.009 * breath * idle + 0.046 * w * doubleWave + 0.016 * Math.abs(idleSkip) + 0.075 * hop) * (1 - seated);
      body.rotation.z = 0.028 * sway * idle - 0.088 * step + 0.032 * idleSkip;
      body.rotation.y = -0.135 * step + 0.035 * idle * Math.sin(time * 0.78) + 0.068 * motion.turnFollow;
      body.rotation.x = 0.055 * w - 0.16 * seated + (onStairs ? (stairDir > 0 ? 0.11 : -0.05) * w : 0);

      // Cheerful rhythmic head bob, curious idle glances & look-ahead into turns
      head.rotation.x = -0.035 + 0.020 * breath - 0.032 * w + 0.036 * w * Math.cos(2 * phase - 0.3) + 0.085 * hop + 0.12 * seated - (onStairs && stairDir > 0 ? 0.07 : 0);
      head.rotation.y = turnLead + idle * (0.12 * Math.sin(time * 0.88)) - 0.075 * step;
      head.rotation.z = 0.048 * sway * idle + 0.082 * step + 0.042 * idleSkip;

      // Expressive overlapping follow-through on long hair & ruffled skirt
      hair.rotation.x = 0.024 * breath + 0.145 * motion.follow + 0.068 * motion.follow * Math.cos(2 * phase - 0.85) + 0.12 * seated + -.10 * onChair - .32 * onSofa;
      hair.rotation.z = 0.026 * sway * idle + 0.115 * motion.follow * Math.sin(phase - 0.75) - 0.068 * motion.turnFollow;
      skirt.rotation.z = 0.018 * idle * Math.sin(time * 2.2 - 0.4) + 0.088 * w * Math.sin(phase - 0.4);
      skirt.rotation.y = 0.085 * w * Math.sin(phase - 0.55);
      skirt.rotation.x = 0.036 * w * Math.cos(2 * phase - 0.5) - 0.28 * seated;

      // Energetic opposite-phase swinging arms with delayed natural elbow bend (relaxed on lap when seated)
      const armSwing = 0.62 * step;
      rightArm.rotation.x = -0.48 * seated + armSwing - 0.05 * idle - 0.18 * react;
      leftArm.rotation.x  = -0.48 * seated - armSwing - 0.05 * idle - 0.28 * react;
      rightArm.rotation.z = -(0.035 * breath * idle + 0.115 * w + 0.20 * react + 0.05 * Math.abs(idleSkip)) + 0.12 * seated;
      leftArm.rotation.z  =  (0.035 * breath * idle + 0.115 * w + 0.30 * react + 0.05 * Math.abs(idleSkip)) - 0.12 * seated;
      rightElbow.rotation.x = -0.14 - 0.32 * Math.max(0, stepLag) - 0.14 * react - 0.18 * seated;
      leftElbow.rotation.x  = -0.14 - 0.32 * Math.max(0, -stepLag) - 0.14 * react - 0.18 * seated;

      // High-readability alternating steps; on sofa legs stretch forward, on reclined lounger legs relax along footrest!
      const stairBoost = onStairs ? 1.32 : 1.0;
      const legSwing = 0.62 * stairBoost * step;
      const hipSeat = T.MathUtils.lerp(-1.48, -1.00, reclining);
      const kneeSeat = T.MathUtils.lerp(0.06, 0.08, reclining);
      rightLeg.rotation.x = hipSeat * seated - legSwing;
      leftLeg.rotation.x  = hipSeat * seated + legSwing;
      rightLeg.rotation.z = T.MathUtils.lerp(-0.18, -0.09, reclining) * seated;
      leftLeg.rotation.z  = T.MathUtils.lerp(0.18, 0.09, reclining) * seated;
      rightKnee.rotation.x = 0.56 * stairBoost * Math.max(0, Math.sin(phase)) * w + kneeSeat * seated;
      leftKnee.rotation.x  = 0.56 * stairBoost * Math.max(0, -Math.sin(phase)) * w + kneeSeat * seated;
      rightAnkle.rotation.x = -rightKnee.rotation.x * 0.52 + 0.18 * seated;
      leftAnkle.rotation.x  = -leftKnee.rotation.x * 0.52 + 0.18 * seated;

      const strideShift = 0.135 * step;
      legs[0].position.z = cfg.legZ * (cfg.targetHeight * 0.45) + strideShift;
      legs[1].position.z = cfg.legZ * (cfg.targetHeight * 0.45) - strideShift;
    } else {
      // === TEEN MELANCHOLY: clearly visible heavy-footed slow stepping & tired weight shift (zero gliding!) ===
      const sigh = idle * Math.pow(Math.max(0, Math.sin(time * 0.36)), 8);

      // Pronounced heavy downward settle on each step + slow weary lateral weight shift
      body.position.x = 0.012 * sway * idle + 0.028 * step;
      body.position.y = (0.005 * breath * idle - 0.032 * w * (1 - doubleWave) - 0.012 * sigh) * (1 - seated);
      body.rotation.z = 0.014 * sway * idle - 0.048 * step;
      body.rotation.y = -0.058 * step + 0.018 * idle * Math.sin(time * 0.42);
      body.rotation.x = 0.068 * (1 - seated) + 0.045 * w - 0.14 * seated + 0.028 * sigh - 0.035 * react + (onStairs && stairDir > 0 ? 0.08 * w : 0);

      // Downcast gaze with subtle weary head nod on each footfall; lifts softly when clicked
      head.rotation.x = 0.148 + 0.020 * breath + 0.030 * w + 0.028 * w * Math.cos(2 * phase - 0.4) + 0.040 * sigh - 0.16 * react;
      const lookUp = now < (actor.userData.lookUntil ?? -Infinity) ? 1 : 0;
      head.rotation.y = turnLead * 0.45 + idle * (0.042 * Math.sin(time * 0.38)) - 0.025 * step;
      head.rotation.x -= 0.10 * lookUp;
      head.rotation.z = 0.018 * sway * idle + 0.028 * step + 0.024 * sigh;

      // Heavy trailing hair & gentle skirt sway synced to slow stride
      hair.rotation.x = 0.014 * breath + 0.072 * motion.follow + 0.028 * motion.follow * Math.cos(2 * phase - 0.9) + 0.10 * seated + -.09 * onChair - .28 * onSofa;
      hair.rotation.z = 0.014 * sway * idle + 0.048 * motion.follow * Math.sin(phase - 0.8) - 0.028 * motion.turnFollow;
      skirt.rotation.z = 0.009 * idle * Math.sin(time * 1.4) + 0.044 * w * Math.sin(phase - 0.45);
      skirt.rotation.y = 0.038 * w * Math.sin(phase - 0.55);
      skirt.rotation.x = 0.018 * w * Math.cos(2 * phase - 0.5) - 0.28 * seated;

      // Guarded, weary pendulum arms with clearly readable slow swing
      const armSwing = 0.28 * step;
      rightArm.rotation.x = -0.46 * seated + armSwing + 0.05 * idle - 0.05 * react;
      leftArm.rotation.x  = -0.46 * seated - armSwing + 0.05 * idle - 0.05 * react;
      rightArm.rotation.z = 0.048 + 0.016 * breath * idle + 0.018 * sigh + 0.10 * seated;
      leftArm.rotation.z  = -(0.048 + 0.016 * breath * idle + 0.018 * sigh + 0.10 * seated);
      rightElbow.rotation.x = -0.10 - 0.12 * w * Math.max(0, stepLag) - 0.16 * seated;
      leftElbow.rotation.x  = -0.10 - 0.12 * w * Math.max(0, -stepLag) - 0.16 * seated;

      // Clearly readable heavy dragging steps; on lounger gentler hip bend prevents mesh stretch & rests cleanly on cushion
      const stairBoost = onStairs ? 1.35 : 1.0;
      const legSwing = 0.45 * stairBoost * step;
      const hipSeat = T.MathUtils.lerp(-1.48, -1.08, reclining);
      const kneeSeat = T.MathUtils.lerp(0.06, 0.08, reclining);
      rightLeg.rotation.x = hipSeat * seated - legSwing;
      leftLeg.rotation.x  = hipSeat * seated + legSwing;
      rightLeg.rotation.z = T.MathUtils.lerp(-0.14, -0.08, reclining) * seated;
      leftLeg.rotation.z  = T.MathUtils.lerp(0.14, 0.08, reclining) * seated;
      rightKnee.rotation.x = 0.36 * stairBoost * Math.max(0, Math.sin(phase)) * w + kneeSeat * seated;
      leftKnee.rotation.x  = 0.36 * stairBoost * Math.max(0, -Math.sin(phase)) * w + kneeSeat * seated;
      rightAnkle.rotation.x = -rightKnee.rotation.x * 0.42 + 0.16 * seated;
      leftAnkle.rotation.x  = -leftKnee.rotation.x * 0.42 + 0.16 * seated;

      const strideShift = 0.102 * step;
      legs[0].position.z = cfg.legZ * (cfg.targetHeight * 0.45) + strideShift;
      legs[1].position.z = cfg.legZ * (cfg.targetHeight * 0.45) - strideShift;
    }
    rig.mesh.morphTargetInfluences.fill(0);
    rightArm.rotation.y = leftArm.rotation.y = 0;
    rightElbow.rotation.y = rightElbow.rotation.z = leftElbow.rotation.y = leftElbow.rotation.z = 0;
    body.position.z=0;
    if(bed?.amount){
      const {amount, hip, knee, ankle}=bed;
      const phone=T.MathUtils.smoothstep(bed.phone||0,.03,.45);
      if(rig.blinkMaterial)rig.blinkMaterial.opacity=Math.max(blink,amount*(1-phone));
      const mix=(a,b)=>T.MathUtils.lerp(a,b,amount);
      body.position.x*=1-amount;
      body.position.y=mix(body.position.y,(isHappyMood?.006:.003)*breath);
      body.rotation.z*=1-amount;
      body.rotation.y*=1-amount;
      head.rotation.z*=1-amount;
      body.rotation.x=mix(body.rotation.x,(bed.back||0)+.025*phone);
      head.rotation.x=mix(head.rotation.x,bed.head+.012*breath);
      head.rotation.y=mix(head.rotation.y,-.09);
      restHair(rig,amount);
      skirt.rotation.x=mix(skirt.rotation.x,bed.cloth);
      // Keep the original hem at rest. The seated lift folds the skirt back onto the waist.
      const limbs=[[rightLeg,rightKnee,rightAnkle,rightArm,rightElbow,-1],[leftLeg,leftKnee,leftAnkle,leftArm,leftElbow,1]];
      for(const [leg,shin,foot,arm,elbow,sign] of limbs){
        const bend=sign>0?.078:-.045;
        leg.rotation.x=mix(leg.rotation.x,hip-bend-.05*phone);
        leg.rotation.z=mix(leg.rotation.z,sign*.065);
        shin.rotation.x=mix(shin.rotation.x,knee+1.65*bend+.095*phone);
        foot.rotation.x=mix(foot.rotation.x,ankle+.025*breath*sign);
        arm.rotation.x=mix(arm.rotation.x,sign<0?-.055:-.08);
        arm.rotation.y=mix(arm.rotation.y,0);
        arm.rotation.z=mix(arm.rotation.z,sign*.035);
        elbow.rotation.x=mix(elbow.rotation.x,sign>0?-.14:-.11);
        elbow.rotation.z=mix(elbow.rotation.z,-sign*.08);
      }
    }else if(massage){
      const lean=massage.lean+.08;
      const correction=lean*seated-body.rotation.x;
      // Counter-rotate the leg chain and keep the pelvis at the contact point.
      const hipY=cfg.hipY*cfg.targetHeight, hipZ=rightLeg.position.z*rig.mesh.scale.z;
      body.rotation.x+=correction;
      body.position.y+=(hipY*(1-Math.cos(lean))+hipZ*Math.sin(lean))*seated;
      body.position.z+=(hipZ*(1-Math.cos(lean))-hipY*Math.sin(lean))*seated;
      body.rotation.y*=1-seated;
      body.rotation.z*=1-seated;
      const hip=massage.hip-body.rotation.x;
      const knee=massage.knee;
      for(const [leg,shin,shoe] of [[rightLeg,rightKnee,rightAnkle],[leftLeg,leftKnee,leftAnkle]]){
        leg.rotation.x=T.MathUtils.lerp(leg.rotation.x,hip,seated);
        leg.rotation.z*=1-seated;
        shin.rotation.x=T.MathUtils.lerp(shin.rotation.x,knee,seated);
        shoe.rotation.x=T.MathUtils.lerp(shoe.rotation.x,massage.shoePitch-massage.hip-knee,seated);
      }
      head.rotation.x-=correction*.42;
      hair.rotation.x-=.23*seated;
      skirt.rotation.x=-.095*seated;
      rig.mesh.morphTargetInfluences[1]=seated;
    }else if(seatKind==='edge'){
      const hip=(isHappyMood?-1.22:-1.17)-body.rotation.x;
      const swing=.045*Math.sin(time*2.2);
      for(const [leg,shin,foot,sign] of [[rightLeg,rightKnee,rightAnkle,1],[leftLeg,leftKnee,leftAnkle,-1]]){
        leg.rotation.x=T.MathUtils.lerp(leg.rotation.x,hip,seated);
        leg.rotation.z*=1-seated;
        shin.rotation.x=T.MathUtils.lerp(shin.rotation.x,.86+sign*swing,seated);
        foot.rotation.x=T.MathUtils.lerp(foot.rotation.x,-.10-sign*swing*.5,seated);
      }
      skirt.rotation.x=-.085*seated;
      rig.mesh.morphTargetInfluences[1]=seated;
    }else if(seatKind){
      // Keep the shoes flat when seated, with bent knees over the chair edge.
      const hip=seatKind==='table'?-1.51:isHappyMood?-1.81:-1.74;
      const knee=(1.20*onChair+(isHappyMood?.48:.199)*onSofa);
      const upright=hip+knee+body.rotation.x;
      rightLeg.rotation.x=T.MathUtils.lerp(rightLeg.rotation.x,hip,seated);
      leftLeg.rotation.x=T.MathUtils.lerp(leftLeg.rotation.x,hip,seated);
      rightLeg.rotation.z*=1-seated;
      leftLeg.rotation.z*=1-seated;
      rightKnee.rotation.x=T.MathUtils.lerp(rightKnee.rotation.x,knee,seated);
      leftKnee.rotation.x=T.MathUtils.lerp(leftKnee.rotation.x,knee,seated);
      rightAnkle.rotation.x=T.MathUtils.lerp(rightAnkle.rotation.x,-upright,seated);
      leftAnkle.rotation.x=T.MathUtils.lerp(leftAnkle.rotation.x,-upright,seated);
      skirt.rotation.x-=.20*seated;
      rig.mesh.morphTargetInfluences[0]=seated;
    }
    body.rotation.x+=seatLean;
  }

  function preset(form) {
    return PRESETS[form];
  }

  return { create, animate, restHair, setExpression, preset };
})();
