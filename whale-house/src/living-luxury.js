// Bespoke luxury living-room architectural fixtures:
// 1. 3-Tier Cascading Crystal Chandelier (InstancedMesh flat-shaded Lathe prisms + sparkle sprites)
// 2. Parametric Lathe Glassware Wine Vitrine (opaque liquid + renderOrder-layered clear glass, zero alpha bugs)
// 3. 3D Architectural Wall Rocker Light Switch
window.HouseLivingLuxury = (() => {
  const T = THREE;
  const cache = new Map();

  function getGeo(key, create) {
    if (!cache.has(key)) cache.set(key, create());
    return cache.get(key);
  }

  function loftTexture(key, width, height, paint, color = true) {
    return getGeo(key, () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      let seed = 241;
      const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
      paint(canvas.getContext('2d'), width, height, random);
      const texture = new T.CanvasTexture(canvas);
      texture.colorSpace = color ? T.SRGBColorSpace : T.NoColorSpace;
      texture.anisotropy = 8;
      texture.userData.shared = true;
      return texture;
    });
  }

  function travertine(color, tiled = true) {
    const map = loftTexture('loft-travertine-' + tiled, 1024, 640, (g, w, h, random) => {
      g.fillStyle = '#faf8f4';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 230; i++) {
        const x = random() * w, y = random() * h, width = 30 + random() * 175;
        g.strokeStyle = i % 4 ? 'rgba(117,97,74,.055)' : 'rgba(255,255,255,.40)';
        g.lineWidth = 1 + random() * 5.5;
        g.beginPath();
        g.moveTo(x - width, y);
        g.bezierCurveTo(x - width * .55, y - 2, x + width * .20, y + 8, x + width, y + 2);
        g.stroke();
      }
      for (let i = 0; i < 2400; i++) {
        const x = random() * w, y = random() * h, length = 1 + random() ** 3 * 9;
        g.fillStyle = i % 3 ? 'rgba(108,86,64,.13)' : 'rgba(255,255,255,.60)';
        g.fillRect(x, y, length, .55 + random());
      }
      if (tiled) {
        g.fillStyle = '#c9bfb2';
        g.fillRect(0, 0, w, 2);
        g.fillRect(0, h / 2, w, 2);
        g.fillRect(0, 0, 2, h / 2);
        g.fillRect(w / 2, h / 2, 2, h / 2);
      }
    });
    map.wrapS = map.wrapT = T.RepeatWrapping;
    return getGeo('loft-stone-' + color + tiled, () => {
      const material = new T.MeshStandardMaterial({color, map, bumpMap:map, bumpScale:.009, roughness:.68});
      material.userData = {shared:true, baseEnv:.38};
      return material;
    });
  }

  function oceanStone() {
    return getGeo('loft-ocean-stone', () => {
      const map = loftTexture('loft-ocean-veins', 1024, 1536, (g, w, h, random) => {
        const tint = g.createLinearGradient(0, h, w, 0);
        ['#1f3040', '#2b4156', '#213548', '#263c50', '#1e2e3d'].forEach((color, i) => tint.addColorStop(i / 4, color));
        g.fillStyle = tint;
        g.fillRect(0, 0, w, h);
        const veins = [-290, -40, 216, 522, 774, 1040, 1310, 1565].map((offset, i) => ({
          offset, slope: .70 + random() * .31, phase: random() * 6, width: 17 + random() * 44, small: i % 3 === 1,
        }));
        function veinPath(vein, offset, from, to, branch = 0) {
          g.beginPath();
          for (let x = from; x <= to; x += 4) {
            const y = vein.offset + offset + x * vein.slope + Math.sin(x * .006 + vein.phase) * 29 +
              Math.sin(x * .017 + vein.phase) * 13 + Math.sin(x * .046) * 2.1 + (x - from) * branch;
            if (x === from) g.moveTo(x, y);
            else g.lineTo(x, y);
          }
        }
        for (const vein of veins) {
          for (let j = 0; j < 16; j++) {
            veinPath(vein, (random() - .5) * vein.width * 2, -20, w + 20);
            g.lineWidth = 3 + random() * 9;
            g.strokeStyle = j % 3 ? 'rgba(10,25,40,.11)' : 'rgba(154,180,202,.09)';
            g.stroke();
          }
          for (let j = 0; j < 8; j++) {
            const from = -28 + random() * 540;
            const end = from + 135 + random() * 645;
            veinPath(vein, (random() - .5) * vein.width, from, end, (random() - .5) * .25);
            g.lineWidth = .55 + random() * (vein.small ? 1.7 : 3.6);
            g.strokeStyle = j % 5 ? 'rgba(205,221,232,.35)' : 'rgba(216,178,119,.38)';
            g.stroke();
          }
        }
        for (let i = 0; i < 6200; i++) {
          const x = random() * w, y = random() * h;
          g.fillStyle = i % 4 ? 'rgba(173,195,211,.09)' : 'rgba(7,16,29,.17)';
          g.fillRect(x, y, .6 + random() * 2.3, .6 + random());
        }
      });
      const material = new T.MeshPhysicalMaterial({map, roughness:.30, clearcoat:.22, clearcoatRoughness:.42});
      material.userData = {shared:true, overviewColor:'#263b50', baseEnv:.55};
      return material;
    });
  }

  function linen(color) {
    return getGeo('loft-linen-' + color, () => {
      const weave = loftTexture('loft-linen-weave', 96, 96, (g, w, h, random) => {
        g.fillStyle = '#737373';
        g.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 3) {
          for (let x = 0; x < w; x += 3) {
            g.globalAlpha = .40 + random() * .50;
            g.fillStyle = '#cecece';
            const warp = (x + y) % 2 === 0;
            g.fillRect(x, y, warp ? 2 : 3, warp ? 3 : 2);
          }
        }
      }, false);
      weave.wrapS = weave.wrapT = T.RepeatWrapping;
      weave.repeat.set(9, 10);
      const material = new T.MeshPhysicalMaterial({color, roughness:.92, sheen:.35, sheenColor:new T.Color('#b5bac2'),
        bumpMap:weave, bumpScale:.005, side:T.DoubleSide});
      material.userData = {shared:true, baseEnv:.25};
      return material;
    });
  }

  function saddleLeather(color) {
    return getGeo('loft-leather-' + color, () => {
      const grain = loftTexture('loft-leather-grain', 128, 128, (g, w, h, random) => {
        g.fillStyle = '#989898';
        g.fillRect(0, 0, w, h);
        g.fillStyle = '#6a6a6a';
        for (let i = 0; i < 2800; i++) g.fillRect(random() * w, random() * h, .45 + random() * 1.5, .6);
      }, false);
      grain.wrapS = grain.wrapT = T.RepeatWrapping;
      grain.repeat.set(3, 3);
      const material = new T.MeshPhysicalMaterial({color, roughness:.46, bumpMap:grain, bumpScale:.004,
        clearcoat:.16, clearcoatRoughness:.54, side:T.DoubleSide});
      material.userData = {shared:true, baseEnv:.35};
      return material;
    });
  }

  function coastalRug() {
    return getGeo('loft-coastal-rug', () => {
      const map = loftTexture('loft-rug-weave', 960, 640, (g, w, h, random) => {
        g.fillStyle = '#cec3b2';
        g.fillRect(0, 0, w, h);
        const blue = g.createLinearGradient(68, 0, w - 68, h);
        blue.addColorStop(0, '#6d869a');
        blue.addColorStop(.54, '#4e687d');
        blue.addColorStop(1, '#6d869a');
        g.fillStyle = blue;
        g.fillRect(42, 40, w - 84, h - 80);
        for (const [color, points] of [
          ['#8498a5', [[42,40],[225,40],[540,600],[442,600]]],
          ['#405b72', [[296,40],[512,40],[818,600],[610,600]]],
          ['#607d90', [[627,40],[918,40],[918,330],[830,444]]],
          ['#9da8ac', [[42,502],[216,600],[42,600]]],
        ]) {
          g.beginPath();
          points.forEach(([x, y], i) => { if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); });
          g.closePath();
          g.fillStyle = color;
          g.fill();
        }
        for (const [inset, color, width] of [[12,'#a59b8c',1.5],[27,'#f2eadc',2],[42,'#3b4e5e',3]]) {
          g.strokeStyle = color;
          g.lineWidth = width;
          g.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
        }
        for (let y = 0; y < h; y += 3) {
          g.fillStyle = y % 2 ? 'rgba(20,31,42,.14)' : 'rgba(255,247,223,.14)';
          g.fillRect(0, y, w, 1);
        }
        for (let x = 0; x < w; x += 3) {
          g.fillStyle = x % 2 ? 'rgba(20,31,42,.11)' : 'rgba(255,247,223,.11)';
          g.fillRect(x, 0, 1, h);
        }
        for (let i = 0; i < 6400; i++) {
          g.fillStyle = i % 3 ? 'rgba(227,222,207,.16)' : 'rgba(24,40,52,.16)';
          g.fillRect(random() * w, random() * h, 1 + random() * 4, 1);
        }
      });
      const material = new T.MeshPhysicalMaterial({map, bumpMap:map, bumpScale:.012, roughness:.94,
        sheen:.32, sheenRoughness:.81, sheenColor:new T.Color('#bdc7cf')});
      material.userData = {shared:true, baseEnv:.26, overviewColor:'#577386'};
      return material;
    });
  }

  function buildVaporFireplace(cabinet, {box, lamps, shades, overview}) {
    const charcoal = '#202631';
    box(cabinet, 0, .14, -.23, 3.42, .26, .30, charcoal);
    box(cabinet, 0, .044, .055, 3.42, .065, .49, charcoal);
    box(cabinet, 0, .245, .055, 3.42, .050, .49, charcoal);
    for (const side of [-1, 1]) box(cabinet, side * 1.625, .144, .055, .17, .14, .49, charcoal);
    box(cabinet, 0, .081, .24, 3.05, .022, .034, '#45352e');
    const crystal = new T.MeshStandardMaterial({color:'#713d20', emissive:'#f58a31', emissiveIntensity:1.25,
      flatShading:true, roughness:.42, metalness:.08});
    crystal.userData = {role:'fireplace', baseEmissive:1.25};
    shades.push(crystal);
    const rocks = new T.InstancedMesh(new T.DodecahedronGeometry(1), crystal, 64);
    rocks.name = 'fireplace-crystal-bed';
    const chip = new T.Object3D();
    for (let i = 0; i < rocks.count; i++) {
      const size = .016 + (i * 13 % 11) * .0019;
      chip.position.set(-1.47 + i * .047, .089, .195 + Math.sin(i * 2.14) * .035);
      chip.scale.set(size * 1.4, size * .56, size);
      chip.rotation.set(i * .74, i * .92, i * .64);
      chip.updateMatrix();
      rocks.setMatrixAt(i, chip.matrix);
    }
    rocks.raycast = () => {};
    cabinet.add(rocks);
    if (overview) return null;

    const light = new T.PointLight('#ffa150', .28, 2.20, 2);
    light.position.set(0, .17, .38);
    light.userData = {role:'fireplace', dayIntensity:.23, nightIntensity:.54};
    lamps.push(light);
    cabinet.add(light);

    const puff = loftTexture('loft-vapor', 64, 64, (g) => {
      const mist = g.createRadialGradient(32, 32, 1, 32, 32, 31);
      mist.addColorStop(0, 'rgba(255,255,255,.72)');
      mist.addColorStop(.34, 'rgba(255,255,255,.37)');
      mist.addColorStop(.72, 'rgba(255,255,255,.12)');
      mist.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = mist;
      g.fillRect(0, 0, 64, 64);
    });
    const count = 92;
    const geometry = new T.BufferGeometry();
    const position = new T.BufferAttribute(new Float32Array(count * 3), 3).setUsage(T.DynamicDrawUsage);
    const color = new T.BufferAttribute(new Float32Array(count * 3), 3).setUsage(T.DynamicDrawUsage);
    geometry.setAttribute('position', position);
    geometry.setAttribute('color', color);
    geometry.boundingSphere = new T.Sphere(new T.Vector3(0, .17, .20), 1.6);
    const material = new T.PointsMaterial({map:puff, transparent:true, blending:T.AdditiveBlending, depthWrite:false,
      vertexColors:true, size:.145, opacity:.66, toneMapped:false});
    const vapor = new T.Points(geometry, material);
    vapor.name = 'fireplace-vapor';
    vapor.raycast = () => {};
    cabinet.add(vapor);
    let gain = 1, target = 1, lastTime = -1;

    function update(time, dt) {
      gain = T.MathUtils.damp(gain, target, 6, dt);
      vapor.visible = gain > .01;
      material.opacity = gain * .66;
      if (!vapor.visible || time === lastTime) return;
      lastTime = time;
      for (let i = 0; i < count; i++) {
        const age = (time * (.27 + i % 7 * .039) + i * .618) % 1;
        const sway = Math.sin(time * 1.18 + i * .49 + age * 3.8);
        const warmth = Math.sin(age * Math.PI) * (1 - age * .44) * (.70 + .30 * sway);
        position.setXYZ(i, -1.47 + 2.94 * i / (count - 1) + sway * age * .048,
          .098 + age * .132, .19 + age * .045 + Math.cos(i * 1.48) * .024);
        color.setXYZ(i, warmth, warmth * (.24 + age * .23), warmth * (.040 + age * .09));
      }
      position.needsUpdate = color.needsUpdate = true;
    }

    return {
      update,
      setLight(mode, immediate) {
        target = mode === 'off' ? 0 : mode === 'ambient' ? .78 : 1;
        if (immediate) {
          gain = target;
          update(Math.max(0, lastTime), 0);
        }
      },
    };
  }

  function makeSparkleTexture() {
    if (cache.has('sparkle-tex')) return cache.get('sparkle-tex');
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 30);
    rg.addColorStop(0, 'rgba(255,253,245,1)');
    rg.addColorStop(0.22, 'rgba(255,244,218,0.85)');
    rg.addColorStop(0.55, 'rgba(230,242,255,0.22)');
    rg.addColorStop(1, 'rgba(230,242,255,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
    // Crisp 4-point star flare
    g.strokeStyle = 'rgba(255,252,240,0.88)';
    g.lineWidth = 2.0;
    g.beginPath();
    g.moveTo(32, 4); g.lineTo(32, 60);
    g.moveTo(4, 32); g.lineTo(60, 32);
    g.stroke();
    const tx = new T.CanvasTexture(c);
    tx.colorSpace = T.SRGBColorSpace;
    tx.needsUpdate = true;
    cache.set('sparkle-tex', tx);
    return tx;
  }

  function makeWineLabelTex(title, subtitle, accent = '#c9ae72', bg = '#f8f5ec') {
    const key = 'wlabel-' + title + '-' + accent + '-' + bg;
    if (cache.has(key)) return cache.get(key);
    const c = document.createElement('canvas');
    c.width = 256; c.height = 160;
    const g = c.getContext('2d');
    g.fillStyle = bg;
    g.fillRect(0, 0, 256, 160);
    g.strokeStyle = accent;
    g.lineWidth = 5;
    g.strokeRect(10, 10, 236, 140);
    g.lineWidth = 1.5;
    g.strokeRect(18, 18, 220, 124);
    g.fillStyle = '#2d3440';
    g.font = 'bold 26px Georgia, serif';
    g.textAlign = 'center';
    g.fillText(title, 128, 76);
    g.fillStyle = accent;
    g.fillRect(88, 92, 80, 2.5);
    g.fillStyle = '#5c6674';
    g.font = '16px Georgia, serif';
    g.fillText(subtitle, 128, 120);
    const tx = new T.CanvasTexture(c);
    tx.colorSpace = T.SRGBColorSpace;
    tx.anisotropy = 4;
    tx.needsUpdate = true;
    cache.set(key, tx);
    return tx;
  }

  // =========================================================================
  // 1. THREE-TIER SPIRAL CASCADING CRYSTAL CHANDELIER
  // =========================================================================
  function buildChandelier(root, opts = {}) {
    const {
      x = 5.60,
      ceilingY = 7.10,
      z = 3.80,
      champagneMat,
      slateMat,
    } = opts;
    const HM = window.HouseMaterials;
    const gold = champagneMat || (HM ? HM.champagneGold('#d8c18c') : new T.MeshStandardMaterial({ color: '#d8c18c', metalness: 0.88, roughness: 0.24 }));
    const dark = slateMat || (HM ? HM.slateMetal('#343b48') : new T.MeshStandardMaterial({ color: '#343b48', metalness: 0.72, roughness: 0.36 }));

    const holder = new T.Group();
    holder.position.set(x, 0, z);
    root.add(holder);

    // Architectural stepped ceiling canopy (y = 7.06)
    const canopyOuter = new T.Mesh(new T.CylinderGeometry(0.46, 0.48, 0.045, 32), dark);
    canopyOuter.position.y = ceilingY - 0.025;
    const canopyRing = new T.Mesh(new T.CylinderGeometry(0.36, 0.38, 0.035, 32), gold);
    canopyRing.position.y = ceilingY - 0.055;
    holder.add(canopyOuter, canopyRing);

    // Warm recessed LED ring material (controlled by indoor light switch)
    const ringLedMat = new T.MeshBasicMaterial({ color: '#fff3d6', toneMapped: false });
    ringLedMat.userData = { onColor: '#fff3d6', ambientColor: '#ffe0a6', offColor: '#6b717d', role: 'chandelier' };

    // 3 concentric cascading champagne-gold rings (1.30m / 0.90m / 0.50m)
    const tiers = [
      { r: 1.30, y: 5.88, tube: 0.026, wires: 6, count: 44, dropMin: 0.34, dropMax: 0.86, phase: 0.0 },
      { r: 0.90, y: 5.44, tube: 0.024, wires: 4, count: 32, dropMin: 0.40, dropMax: 0.94, phase: 1.1 },
      { r: 0.50, y: 5.04, tube: 0.022, wires: 3, count: 20, dropMin: 0.46, dropMax: 1.02, phase: 2.2 },
    ];

    const wireGeo = getGeo('chand-wire', () => new T.CylinderGeometry(0.0042, 0.0042, 1, 6));
    const ledMeshes = [];

    for (const tier of tiers) {
      // Main brushed champagne-gold torus ring
      const torus = new T.Mesh(new T.TorusGeometry(tier.r, tier.tube, 14, 64), gold);
      torus.rotation.x = Math.PI / 2;
      torus.position.y = tier.y;
      torus.castShadow = false;
      holder.add(torus);

      // Inner warm glowing diffuser strip tucked along underside of ring
      const ledRing = new T.Mesh(new T.TorusGeometry(tier.r - tier.tube * 0.55, 0.015, 8, 56), ringLedMat);
      ledRing.rotation.x = Math.PI / 2;
      ledRing.position.y = tier.y - tier.tube * 0.82;
      holder.add(ledRing);
      ledMeshes.push(ledRing);

      // Fine suspension cables rising from ring up to ceiling canopy
      for (let w = 0; w < tier.wires; w++) {
        const a = (w / tier.wires) * Math.PI * 2 + tier.phase * 0.5;
        const rx = Math.cos(a) * tier.r, rz = Math.sin(a) * tier.r;
        const cx = Math.cos(a) * 0.32, cz = Math.sin(a) * 0.32;
        const start = new T.Vector3(rx, tier.y + tier.tube * 0.6, rz);
        const end = new T.Vector3(cx, ceilingY - 0.05, cz);
        const dir = end.clone().sub(start);
        const len = dir.length();
        const cable = new T.Mesh(wireGeo, gold);
        cable.position.copy(start).addScaledVector(dir, 0.5);
        cable.scale.set(1, len, 1);
        cable.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
        holder.add(cable);
      }
    }

    // Faceted diamond-prism crystal geometry (flat-shaded via toNonIndexed for crisp specular flashes!)
    const crystalGeo = getGeo('chand-crystal-prism', () => {
      const pts = [
        new T.Vector2(0.0001, -0.145), // sharp lower diamond tip
        new T.Vector2(0.036, -0.075),
        new T.Vector2(0.052, 0.005),   // widest faceted girdle
        new T.Vector2(0.044, 0.068),
        new T.Vector2(0.020, 0.115),   // tapered crown
        new T.Vector2(0.0001, 0.125),
      ];
      const lathe = new T.LatheGeometry(pts, 8);
      const flat = lathe.toNonIndexed();
      flat.computeVertexNormals();
      lathe.dispose();
      return flat;
    });

    // High-reflectivity clearcoat crystal material (NO transmission -> 60fps & zero alpha-sorting artifacts!)
    const crystalMat = new T.MeshPhysicalMaterial({
      color: '#f2f7ff',
      metalness: 0.16,
      roughness: 0.035,
      ior: 2.35,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.025,
      emissive: new T.Color('#ffefd2'),
      emissiveIntensity: 0.14,
    });
    crystalMat.userData = { baseEnv: 2.65, baseEmissive: 0.14, nightBoost: 0.48, role: 'chandelier' };

    const totalDrops = tiers.reduce((acc, t) => acc + t.count, 0); // 96 crystals
    const crystalInst = new T.InstancedMesh(crystalGeo, crystalMat, totalDrops);
    const dropWireInst = new T.InstancedMesh(wireGeo, gold, totalDrops);
    crystalInst.castShadow = false;
    crystalInst.receiveShadow = false;
    dropWireInst.castShadow = false;

    const dummy = new T.Object3D();
    const sparklePositions = [];
    let idx = 0;

    for (const tier of tiers) {
      for (let i = 0; i < tier.count; i++) {
        const u = i / tier.count;
        const angle = u * Math.PI * 2 + tier.phase;
        // Sweeping spiral waterfall drop profile
        const wave = 0.5 + 0.5 * Math.sin(angle * 2.0 + tier.phase) * 0.65 + 0.35 * Math.cos(angle * 3.0 - tier.phase);
        const drop = T.MathUtils.lerp(tier.dropMin, tier.dropMax, T.MathUtils.clamp(wave, 0, 1));
        const px = Math.cos(angle) * tier.r;
        const pz = Math.sin(angle) * tier.r;
        const crystalY = Math.max(3.92, tier.y - drop);
        const wireLen = Math.max(0.12, tier.y - crystalY - 0.10);

        // Crystal prism instance
        const scaleY = 0.88 + (i % 3) * 0.16;
        const scaleXZ = 0.86 + ((i * 7) % 3) * 0.12;
        dummy.position.set(px, crystalY, pz);
        dummy.rotation.set(0, angle + i * 0.45, 0);
        dummy.scale.set(scaleXZ, scaleY, scaleXZ);
        dummy.updateMatrix();
        crystalInst.setMatrixAt(idx, dummy.matrix);

        // Hanging gold wire instance
        dummy.position.set(px, tier.y - wireLen * 0.5, pz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.85, wireLen, 0.85);
        dummy.updateMatrix();
        dropWireInst.setMatrixAt(idx, dummy.matrix);

        if (i % 5 === 0) {
          sparklePositions.push({ x: px, y: crystalY + 0.02, z: pz, phase: idx * 0.73, size: 0.20 + (idx % 3) * 0.05 });
        }
        idx++;
      }
    }
    crystalInst.instanceMatrix.needsUpdate = true;
    dropWireInst.instanceMatrix.needsUpdate = true;
    holder.add(crystalInst, dropWireInst);

    // Subtle twinkling starlight sparkle sprites (AdditiveBlending, smoothly modulated by light mode)
    const sparkleTex = makeSparkleTexture();
    const sparkles = sparklePositions.slice(0, 18).map(sp => {
      const sm = new T.SpriteMaterial({
        map: sparkleTex,
        color: '#fff6e0',
        transparent: true,
        opacity: 0.42,
        blending: T.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new T.Sprite(sm);
      sprite.position.set(sp.x, sp.y, sp.z);
      sprite.scale.set(sp.size, sp.size, 1);
      sprite.raycast = () => {};
      sprite.userData = { phase: sp.phase, baseSize: sp.size };
      holder.add(sprite);
      return sprite;
    });

    // Dedicated main chandelier PointLight (calibrated soft warm radiance)
    const mainLight = new T.PointLight('#fff0d6', 0.14, 12.0, 1.6);
    mainLight.position.set(x, 4.95, z);
    mainLight.userData = { role: 'main', dayIntensity: 0.14, nightIntensity: 1.55, nightBoost: 5.85 };
    root.add(mainLight);

    // A single transparent falloff gives the lit crystals a soft core without
    // applying bloom to paintings or adding a light for every pendant.
    const hazeMap = loftTexture('chandelier-halo', 128, 128, g => {
      const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      fade.addColorStop(0, '#fff7e6');
      fade.addColorStop(.38, 'rgba(255,233,193,.55)');
      fade.addColorStop(.72, 'rgba(255,216,159,.14)');
      fade.addColorStop(1, 'rgba(255,206,146,0)');
      g.fillStyle = fade;
      g.fillRect(0, 0, 128, 128);
    });
    const halo = new T.Sprite(new T.SpriteMaterial({
      map: hazeMap, blending: T.AdditiveBlending, transparent: true, opacity: 0,
      depthWrite: false, toneMapped: false
    }));
    halo.position.set(0, 5.22, 0);
    halo.scale.set(3.55, 2.42, 1);
    halo.raycast = () => {};
    halo.visible = false;
    holder.add(halo);

    function update(sec, gain = 1) {
      const glow = T.MathUtils.clamp((crystalMat.emissiveIntensity - crystalMat.userData.baseEmissive)
        / crystalMat.userData.nightBoost, 0, 1);
      halo.visible = glow > .01;
      halo.material.opacity = .20 * glow;
      const show = gain > 0.03;
      for (let i = 0; i < sparkles.length; i++) {
        const sp = sparkles[i];
        sp.visible = show;
        if (!show) continue;
        const pulse = 0.52 + 0.48 * Math.sin(sec * 2.4 + sp.userData.phase);
        sp.material.opacity = (0.18 + 0.36 * pulse) * gain;
        const sc = sp.userData.baseSize * (0.85 + 0.30 * pulse);
        sp.scale.set(sc, sc, 1);
      }
    }

    return {
      group: holder,
      light: mainLight,
      crystalMat,
      ringLedMat,
      sparkles,
      update,
    };
  }

  // =========================================================================
  // 2. PARAMETRIC LATHE GLASSWARE WINE VITRINE (ZERO ALPHA-SORTING ARTIFACTS)
  // =========================================================================
  function getGlassMat(color = '#e6f2f6', opacity = 0.28) {
    const key = 'glassware-' + color + '-' + opacity;
    if (cache.has(key)) return cache.get(key);
    const m = new T.MeshPhysicalMaterial({
      color,
      transparent: true,
      opacity,
      roughness: 0.05,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      depthWrite: false,
    });
    m.userData = { baseEnv: 1.95 };
    cache.set(key, m);
    return m;
  }

  function getLiquidMat(color, emissiveTint) {
    const key = 'liquid-' + color;
    if (cache.has(key)) return cache.get(key);
    // OPAQUE liquid core prevents 3-layer transparency sorting bugs behind glass cabinet doors!
    const m = new T.MeshStandardMaterial({
      color,
      roughness: 0.18,
      metalness: 0.05,
      emissive: new T.Color(emissiveTint || color),
      emissiveIntensity: 0.08,
    });
    m.userData = { baseEnv: 0.72 };
    cache.set(key, m);
    return m;
  }

  function addBordeauxBottle(parent, x, y, z, opts = {}) {
    const {
      scale = 1,
      glassColor = '#284a38',
      liquidColor = '#58111e',
      foilColor = '#d4be8a',
      labelTitle = 'CHÂTEAU',
      labelSub = 'WHALE 2024',
      labelAccent = '#c9ae72',
      rotY = 0,
    } = opts;
    const g = new T.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    g.rotation.y = rotY;

    const outerGeo = getGeo('lathe-bordeaux-outer', () => new T.LatheGeometry([
      new T.Vector2(0.0, 0.0),
      new T.Vector2(0.068, 0.0),
      new T.Vector2(0.072, 0.02),
      new T.Vector2(0.072, 0.34),
      new T.Vector2(0.064, 0.39),
      new T.Vector2(0.030, 0.44),
      new T.Vector2(0.025, 0.56),
      new T.Vector2(0.028, 0.575),
      new T.Vector2(0.022, 0.58),
    ], 22));

    const innerGeo = getGeo('lathe-bordeaux-inner', () => new T.LatheGeometry([
      new T.Vector2(0.0, 0.015),
      new T.Vector2(0.062, 0.015),
      new T.Vector2(0.062, 0.33),
      new T.Vector2(0.052, 0.375),
      new T.Vector2(0.022, 0.415),
      new T.Vector2(0.0, 0.415),
    ], 18));

    const liquid = new T.Mesh(innerGeo, getLiquidMat(liquidColor));
    const glass = new T.Mesh(outerGeo, getGlassMat(glassColor, 0.34));
    glass.renderOrder = 2;

    const foil = new T.Mesh(
      getGeo('bordeaux-foil', () => new T.CylinderGeometry(0.0265, 0.0275, 0.085, 16)),
      new T.MeshStandardMaterial({ color: foilColor, metalness: 0.85, roughness: 0.25 })
    );
    foil.position.y = 0.54;

    const label = new T.Mesh(
      getGeo('bordeaux-label', () => new T.CylinderGeometry(0.0735, 0.0735, 0.16, 20, 1, true, -0.85, 1.7)),
      new T.MeshStandardMaterial({ map: makeWineLabelTex(labelTitle, labelSub, labelAccent), roughness: 0.72 })
    );
    label.position.y = 0.20;
    label.renderOrder = 2;

    g.add(liquid, glass, foil, label);
    parent.add(g);
    return g;
  }

  function addChampagneBottle(parent, x, y, z, opts = {}) {
    const { scale = 1, tiltZ = 0, rotY = 0 } = opts;
    const g = new T.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    g.rotation.set(0, rotY, tiltZ);

    const outerGeo = getGeo('lathe-champagne-outer', () => new T.LatheGeometry([
      new T.Vector2(0.0, 0.0),
      new T.Vector2(0.076, 0.0),
      new T.Vector2(0.080, 0.02),
      new T.Vector2(0.080, 0.24),
      new T.Vector2(0.066, 0.35),
      new T.Vector2(0.036, 0.46),
      new T.Vector2(0.026, 0.56),
      new T.Vector2(0.030, 0.585),
      new T.Vector2(0.022, 0.59),
    ], 22));

    const innerGeo = getGeo('lathe-champagne-inner', () => new T.LatheGeometry([
      new T.Vector2(0.0, 0.015),
      new T.Vector2(0.068, 0.015),
      new T.Vector2(0.068, 0.24),
      new T.Vector2(0.056, 0.34),
      new T.Vector2(0.028, 0.42),
      new T.Vector2(0.0, 0.42),
    ], 18));

    const liquid = new T.Mesh(innerGeo, getLiquidMat('#c9aa5c', '#e6c878'));
    const glass = new T.Mesh(outerGeo, getGlassMat('#3b5a3c', 0.36));
    glass.renderOrder = 2;

    const foil = new T.Mesh(
      getGeo('champagne-foil', () => new T.CylinderGeometry(0.027, 0.038, 0.15, 18)),
      new T.MeshStandardMaterial({ color: '#dec483', metalness: 0.90, roughness: 0.20 })
    );
    foil.position.y = 0.51;

    const label = new T.Mesh(
      getGeo('champagne-label', () => new T.CylinderGeometry(0.0815, 0.0815, 0.13, 20, 1, true, -0.8, 1.6)),
      new T.MeshStandardMaterial({ map: makeWineLabelTex('BRUT', 'RESERVE', '#d4b26a', '#fcfaf2'), roughness: 0.65 })
    );
    label.position.y = 0.16;
    label.renderOrder = 2;

    g.add(liquid, glass, foil, label);
    parent.add(g);
    return g;
  }

  function addWhiskeyDecanterSet(parent, x, y, z, slateMat) {
    const g = new T.Group();
    g.position.set(x, y, z);

    // Slate stone tray beneath the decanter & 2 crystal tumblers
    const tray = new T.Mesh(new T.BoxGeometry(0.76, 0.022, 0.34), slateMat);
    tray.position.y = 0.011;
    g.add(tray);

    // Square faceted crystal decanter
    const dec = new T.Group();
    dec.position.set(-0.10, 0.022, 0);
    const crystal = getGlassMat('#f2f8fc', 0.26);
    const body = new T.Mesh(new T.BoxGeometry(0.21, 0.26, 0.16), crystal);
    body.position.y = 0.15; body.renderOrder = 2;
    const baseThick = new T.Mesh(new T.BoxGeometry(0.21, 0.04, 0.16), getGlassMat('#ffffff', 0.36));
    baseThick.position.y = 0.02; baseThick.renderOrder = 2;
    const neck = new T.Mesh(new T.CylinderGeometry(0.036, 0.044, 0.09, 16), crystal);
    neck.position.y = 0.32; neck.renderOrder = 2;
    const stopper = new T.Mesh(new T.OctahedronGeometry(0.052, 0), getGlassMat('#ffffff', 0.42));
    stopper.position.y = 0.40; stopper.renderOrder = 2;
    // Rich glowing opaque amber whiskey inside
    const amber = new T.Mesh(new T.BoxGeometry(0.178, 0.165, 0.132), getLiquidMat('#b5631c', '#d9842c'));
    amber.position.y = 0.125;
    dec.add(amber, baseThick, body, neck, stopper);
    g.add(dec);

    // Two lowball crystal tumblers beside the decanter
    for (const [tx, tz] of [[0.14, 0.04], [0.27, -0.05]]) {
      const cup = new T.Group();
      cup.position.set(tx, 0.022, tz);
      const wall = new T.Mesh(new T.CylinderGeometry(0.046, 0.042, 0.11, 16, 1, true), crystal);
      wall.position.y = 0.065; wall.renderOrder = 2;
      const bottom = new T.Mesh(new T.CylinderGeometry(0.042, 0.042, 0.02, 16), getGlassMat('#ffffff', 0.38));
      bottom.position.y = 0.01; bottom.renderOrder = 2;
      const pour = new T.Mesh(new T.CylinderGeometry(0.038, 0.036, 0.042, 14), getLiquidMat('#bd6c24', '#de8b33'));
      pour.position.y = 0.042;
      cup.add(pour, bottom, wall);
      g.add(cup);
    }

    parent.add(g);
    return g;
  }

  function addHangingWineGlasses(parent, x, topY, z, slateMat, count = 6) {
    const rack = new T.Group();
    rack.position.set(x, topY, z);

    const span = count * 0.19;
    // Slim under-shelf metal rail frame
    const railBack = new T.Mesh(new T.BoxGeometry(span + 0.14, 0.018, 0.03), slateMat);
    railBack.position.set(0, -0.012, -0.10);
    const railFront = new T.Mesh(new T.BoxGeometry(span + 0.14, 0.018, 0.03), slateMat);
    railFront.position.set(0, -0.012, 0.10);
    rack.add(railBack, railFront);

    // Lathe profile for an inverted crystal wine glass (foot at y=0, stem down, bowl hanging at bottom)
    const glassGeo = getGeo('lathe-wineglass-inv', () => new T.LatheGeometry([
      new T.Vector2(0.0, 0.0),
      new T.Vector2(0.052, 0.0),
      new T.Vector2(0.052, -0.008),
      new T.Vector2(0.008, -0.016),
      new T.Vector2(0.007, -0.125),
      new T.Vector2(0.028, -0.155),
      new T.Vector2(0.064, -0.215),
      new T.Vector2(0.068, -0.275),
      new T.Vector2(0.056, -0.325),
      new T.Vector2(0.052, -0.325),
    ], 18));
    const crystal = getGlassMat('#eff7fc', 0.25);

    for (let i = 0; i < count; i++) {
      const gx = (i - (count - 1) / 2) * 0.19;
      for (const side of [-1, 1]) {
        const slot = new T.Mesh(new T.BoxGeometry(0.010, 0.012, 0.22), slateMat);
        slot.position.set(gx + side * 0.048, -0.022, 0);
        rack.add(slot);
      }
      const wineGlass = new T.Mesh(glassGeo, crystal);
      wineGlass.position.set(gx, -0.024, 0);
      wineGlass.renderOrder = 2;
      rack.add(wineGlass);
    }

    parent.add(rack);
    return rack;
  }

  function addIceBucketSet(parent, x, y, z, champagneMat) {
    const g = new T.Group();
    g.position.set(x, y, z);

    // Round brushed champagne serving tray
    const tray = new T.Mesh(new T.CylinderGeometry(0.28, 0.29, 0.018, 28), champagneMat);
    tray.position.y = 0.009;
    g.add(tray);

    // Tapered brushed champagne-gold ice bucket
    const bucket = new T.Mesh(new T.CylinderGeometry(0.155, 0.115, 0.28, 24), champagneMat);
    bucket.position.set(-0.04, 0.155, 0);
    g.add(bucket);
    for (const s of [-1, 1]) {
      const ring = new T.Mesh(new T.TorusGeometry(0.032, 0.007, 8, 16), champagneMat);
      ring.position.set(-0.04 + s * 0.148, 0.20, 0);
      ring.rotation.y = Math.PI / 2;
      g.add(ring);
    }
    // Glistening faceted ice cubes peeking over the rim
    const iceMat = getGlassMat('#e6f5ff', 0.52);
    for (const [ix, iy, iz] of [[-0.08, 0.295, 0.04], [0.02, 0.30, -0.04], [-0.02, 0.29, 0.06], [-0.10, 0.285, -0.05]]) {
      const cube = new T.Mesh(new T.BoxGeometry(0.052, 0.046, 0.052), iceMat);
      cube.position.set(ix, iy, iz);
      cube.rotation.set(ix * 7, iy * 5, iz * 9);
      cube.renderOrder = 2;
      g.add(cube);
    }
    // Chilled champagne bottle tilted jauntily inside the ice bucket
    addChampagneBottle(g, -0.02, 0.11, -0.01, { scale: 0.92, tiltZ: -0.26, rotY: 0.3 });

    // Tall crystal champagne flute beside the bucket
    const fluteGeo = getGeo('lathe-flute', () => new T.LatheGeometry([
      new T.Vector2(0.0, 0.0),
      new T.Vector2(0.042, 0.0),
      new T.Vector2(0.007, 0.012),
      new T.Vector2(0.006, 0.11),
      new T.Vector2(0.036, 0.15),
      new T.Vector2(0.038, 0.28),
      new T.Vector2(0.035, 0.28),
    ], 16));
    const flute = new T.Mesh(fluteGeo, getGlassMat('#f2f8ff', 0.28));
    flute.position.set(0.17, 0.018, 0.05);
    flute.renderOrder = 2;
    g.add(flute);

    parent.add(g);
    return g;
  }

  function addCraftSodaBottle(parent, x, y, z, liquidColor, labelTitle, labelAccent) {
    const g = new T.Group();
    g.position.set(x, y, z);

    const outerGeo = getGeo('lathe-soda-outer', () => new T.LatheGeometry([
      new T.Vector2(0.0, 0.0),
      new T.Vector2(0.056, 0.0),
      new T.Vector2(0.058, 0.21),
      new T.Vector2(0.042, 0.29),
      new T.Vector2(0.022, 0.37),
      new T.Vector2(0.025, 0.39),
      new T.Vector2(0.019, 0.395),
    ], 18));
    const innerGeo = getGeo('lathe-soda-inner', () => new T.LatheGeometry([
      new T.Vector2(0.0, 0.012),
      new T.Vector2(0.049, 0.012),
      new T.Vector2(0.050, 0.205),
      new T.Vector2(0.034, 0.275),
      new T.Vector2(0.0, 0.275),
    ], 16));

    const liq = new T.Mesh(innerGeo, getLiquidMat(liquidColor));
    const glass = new T.Mesh(outerGeo, getGlassMat('#f0f8fc', 0.24));
    glass.renderOrder = 2;
    const cap = new T.Mesh(
      new T.CylinderGeometry(0.024, 0.024, 0.024, 14),
      new T.MeshStandardMaterial({ color: '#e4e8ee', metalness: 0.82, roughness: 0.22 })
    );
    cap.position.y = 0.395;
    const label = new T.Mesh(
      getGeo('soda-label', () => new T.CylinderGeometry(0.0595, 0.0595, 0.11, 18, 1, true, -0.85, 1.7)),
      new T.MeshStandardMaterial({ map: makeWineLabelTex(labelTitle, 'SPARKLING', labelAccent, '#fafbfc'), roughness: 0.65 })
    );
    label.position.y = 0.13;
    label.renderOrder = 2;

    g.add(liq, glass, cap, label);
    parent.add(g);
    return g;
  }

  function addColdBrewCarafe(parent, x, y, z, slateMat) {
    const g = new T.Group();
    g.position.set(x, y, z);

    const outerGeo = getGeo('lathe-carafe-outer', () => new T.LatheGeometry([
      new T.Vector2(0.0, 0.0),
      new T.Vector2(0.095, 0.0),
      new T.Vector2(0.112, 0.08),
      new T.Vector2(0.082, 0.22),
      new T.Vector2(0.056, 0.32),
      new T.Vector2(0.070, 0.42),
      new T.Vector2(0.066, 0.425),
    ], 22));
    const innerGeo = getGeo('lathe-carafe-inner', () => new T.LatheGeometry([
      new T.Vector2(0.0, 0.015),
      new T.Vector2(0.086, 0.015),
      new T.Vector2(0.099, 0.085),
      new T.Vector2(0.072, 0.21),
      new T.Vector2(0.054, 0.265),
      new T.Vector2(0.0, 0.265),
    ], 18));

    const liq = new T.Mesh(innerGeo, getLiquidMat('#9e642b', '#c4833e'));
    const glass = new T.Mesh(outerGeo, getGlassMat('#eef6fa', 0.25));
    glass.renderOrder = 2;
    const lid = new T.Mesh(new T.CylinderGeometry(0.060, 0.054, 0.055, 18), slateMat);
    lid.position.y = 0.43;

    g.add(liq, glass, lid);
    parent.add(g);
    return g;
  }

  function populateWineVitrine(entry, opts = {}) {
    const { champagneMat, slateMat, carraraMat } = opts;
    const lowerY = 1.102;
    const upperY = 1.925;
    const upperCeilY = 2.665;

    // --- UPPER SHELF (Asymmetrical Curated Composition) ---
    // Left group: staggered collector Bordeaux & Champagne trio
    addBordeauxBottle(entry, -1.66, upperY, -0.02, { scale: 1.02, labelTitle: 'MARGAUX', labelSub: '2019', rotY: 0.12 });
    addChampagneBottle(entry, -1.40, upperY, 0.06, { scale: 0.98, rotY: -0.18 });
    addBordeauxBottle(entry, -1.14, upperY, -0.04, { scale: 0.92, glassColor: '#3d3024', liquidColor: '#781d2b', labelTitle: 'PINOT', labelSub: '2022', rotY: 0.22 });

    // Center focal piece: 6 inverted crystal wine glasses hanging over square whiskey decanter + tumblers
    addHangingWineGlasses(entry, 0.0, upperCeilY, 0.0, slateMat, 6);
    addWhiskeyDecanterSet(entry, -0.02, upperY, 0.02, slateMat);

    // Right group: hourglass cold-brew carafe + slender rosé & citrus apéritif duo
    addColdBrewCarafe(entry, 1.18, upperY, 0.0, slateMat);
    addBordeauxBottle(entry, 1.54, upperY, -0.03, { scale: 0.94, glassColor: '#e8edf2', liquidColor: '#d4828a', foilColor: '#e8c4c8', labelTitle: 'ROSÉ', labelSub: 'PROVENCE', labelAccent: '#c4848e', rotY: -0.15 });

    // --- LOWER SHELF (Countertop Showcase, ZERO bookPile!) ---
    // Left focal piece: brushed champagne ice bucket with chilled champagne + flute on round tray
    addIceBucketSet(entry, -1.44, lowerY, 0.02, champagneMat);

    // Center casual grouping: 3 artisanal pastel sparkling soda bottles
    addCraftSodaBottle(entry, -0.46, lowerY, 0.05, '#5da9b8', 'OCEAN', '#4f93a3');
    addCraftSodaBottle(entry, -0.24, lowerY, -0.05, '#dfb04e', 'YUZU', '#c99738');
    addCraftSodaBottle(entry, -0.02, lowerY, 0.04, '#dd8e99', 'PEACH', '#c77481');
    addColdBrewCarafe(entry, 0.42, lowerY, -0.02, slateMat);

    // Right elevated marble riser with collector bottle duo
    const riser = new T.Mesh(new T.BoxGeometry(0.76, 0.05, 0.34), carraraMat);
    riser.position.set(1.36, lowerY + 0.025, -0.01);
    entry.add(riser);
    addChampagneBottle(entry, 1.20, lowerY + 0.05, 0.02, { scale: 0.96, rotY: 0.14 });
    addBordeauxBottle(entry, 1.50, lowerY + 0.05, -0.03, { scale: 1.00, labelTitle: 'WHALE', labelSub: 'CUVÉE', rotY: -0.12 });
  }

  // =========================================================================
  // 3. 3D ARCHITECTURAL WALL ROCKER LIGHT SWITCH
  // =========================================================================
  function buildWallSwitch(root, opts = {}) {
    const {
      x = 1.48,
      y = 1.32,
      z = 7.90,
      angle = Math.PI,
      champagneMat,
      slateMat,
      lacquerMat,
    } = opts;
    const g = new T.Group();
    g.position.set(x, y, z);
    g.rotation.y = angle;

    // Brushed champagne-gold architectural surround frame
    const bezel = new T.Mesh(new T.BoxGeometry(0.18, 0.18, 0.018), champagneMat);
    bezel.position.z = 0.009;
    // Matte white inner faceplate
    const plate = new T.Mesh(new T.BoxGeometry(0.146, 0.146, 0.016), lacquerMat || new T.MeshStandardMaterial({ color: '#f4f6fa', roughness: 0.4 }));
    plate.position.z = 0.016;
    // Tilting anodized slate rocker paddle
    const rockerPivot = new T.Group();
    rockerPivot.position.set(0, 0.006, 0.026);
    const rocker = new T.Mesh(new T.BoxGeometry(0.082, 0.098, 0.018), slateMat);
    rockerPivot.add(rocker);
    rockerPivot.rotation.x = -0.16; // tilted ON by default

    // Subtle glowing status LED bar at bottom of faceplate
    const ledMat = new T.MeshBasicMaterial({ color: '#ffe5a3', toneMapped: false });
    const ledBar = new T.Mesh(new T.BoxGeometry(0.056, 0.009, 0.006), ledMat);
    ledBar.position.set(0, -0.055, 0.027);

    // Generous invisible raycast hit pad so clicking the switch is effortless
    const hitPad = new T.Mesh(
      new T.BoxGeometry(0.46, 0.46, 0.10),
      new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitPad.position.z = 0.04;

    g.add(bezel, plate, rockerPivot, ledBar, hitPad);
    g.traverse(n => { n.userData.key = 'lightSwitch'; });
    root.add(g);

    function setMode(mode) {
      if (mode === 'on') {
        rockerPivot.rotation.x = -0.16;
        ledMat.color.set('#ffe5a3');
      } else if (mode === 'ambient') {
        rockerPivot.rotation.x = 0.0;
        ledMat.color.set('#f2b463');
      } else {
        rockerPivot.rotation.x = 0.16;
        ledMat.color.set('#6d8cb8');
      }
    }

    return {
      obj: g,
      rockerPivot,
      ledMat,
      setMode,
      approach: [x, z - 1.15],
      origin: [x, y, z],
    };
  }

  // =========================================================================
  // 6. SCULPTED 3D WHALE PLUSH PILLOW ("大肥鱼毛绒抱枕") + SOFA LUXURY RESTYLE
  // =========================================================================
  function buildWhalePillow() {
    const HM = window.HouseMaterials;
    const plushBlue = HM ? HM.boucle('#5784b3') : new T.MeshStandardMaterial({ color: '#5784b3', roughness: 0.90 });
    const plushDeep = HM ? HM.boucle('#46719e') : new T.MeshStandardMaterial({ color: '#46719e', roughness: 0.90 });
    const plushCream = HM ? HM.boucle('#f4f6fa') : new T.MeshStandardMaterial({ color: '#f4f6fa', roughness: 0.90 });
    const plushBlush = HM ? HM.boucle('#eba6b0') : new T.MeshStandardMaterial({ color: '#eba6b0', roughness: 0.92 });
    const plushSpout = HM ? HM.boucle('#a8d0ee') : new T.MeshStandardMaterial({ color: '#a8d0ee', roughness: 0.88 });
    const eyeMat = new T.MeshStandardMaterial({ color: '#1b2638', roughness: 0.22, metalness: 0.08 });
    const gleamMat = new T.MeshBasicMaterial({ color: '#ffffff' });
    const pleatMat = HM ? HM.boucle('#d9e2ec') : new T.MeshStandardMaterial({ color: '#d9e2ec', roughness: 0.92 });

    const g = new T.Group();
    g.name = 'WhalePlushPillow';

    // Chubby huggable teardrop-oval whale body (faces local +Z, bottom rests at y = 0)
    const body = new T.Mesh(new T.SphereGeometry(1, 32, 24), plushBlue);
    body.scale.set(0.34, 0.27, 0.40);
    body.position.set(0, 0.255, 0.02);
    body.castShadow = true; body.receiveShadow = true;
    g.add(body);

    // Soft rounded cloud-cream plush belly tucked under the front/lower half
    const belly = new T.Mesh(new T.SphereGeometry(1, 28, 20), plushCream);
    belly.scale.set(0.305, 0.165, 0.355);
    belly.position.set(0, 0.155, 0.065);
    belly.receiveShadow = true;
    g.add(belly);

    // Subtle stitched whale belly pleats along the front underside
    for (let i = -2; i <= 2; i++) {
      const pleat = new T.Mesh(new T.CapsuleGeometry ? new T.CylinderGeometry(0.008, 0.008, 0.14, 8) : new T.CylinderGeometry(0.008, 0.008, 0.14, 8), pleatMat);
      pleat.position.set(i * 0.052, 0.135, 0.365 - Math.abs(i) * 0.022);
      pleat.rotation.x = 0.55;
      g.add(pleat);
    }

    // Plump upturned plush whale tail + twin scalloped flukes
    const tailBase = new T.Mesh(new T.SphereGeometry(1, 20, 14), plushDeep);
    tailBase.scale.set(0.14, 0.11, 0.20);
    tailBase.position.set(0, 0.27, -0.34);
    tailBase.rotation.x = 0.28;
    tailBase.castShadow = true;
    g.add(tailBase);

    for (const s of [-1, 1]) {
      const fluke = new T.Mesh(new T.SphereGeometry(1, 20, 14), plushDeep);
      fluke.scale.set(0.18, 0.048, 0.11);
      fluke.position.set(s * 0.14, 0.34, -0.49);
      fluke.rotation.set(0.25, s * 0.38, s * 0.28);
      fluke.castShadow = true;
      g.add(fluke);

      // Stubby huggable side flippers
      const flipper = new T.Mesh(new T.SphereGeometry(1, 18, 12), plushDeep);
      flipper.scale.set(0.13, 0.052, 0.16);
      flipper.position.set(s * 0.33, 0.17, 0.06);
      flipper.rotation.set(-0.18, -s * 0.36, -s * 0.38);
      flipper.castShadow = true;
      g.add(flipper);

      // Big glossy kawaii embroidered eyes + double white catchlights
      const eye = new T.Mesh(new T.SphereGeometry(0.036, 16, 12), eyeMat);
      eye.scale.set(1.0, 1.12, 0.72);
      eye.position.set(s * 0.195, 0.29, 0.335);
      eye.rotation.y = s * 0.42;
      g.add(eye);

      const dot1 = new T.Mesh(new T.SphereGeometry(0.012, 10, 8), gleamMat);
      dot1.position.set(s * 0.195 + s * 0.008, 0.305, 0.362);
      const dot2 = new T.Mesh(new T.SphereGeometry(0.006, 8, 6), gleamMat);
      dot2.position.set(s * 0.195 - s * 0.006, 0.280, 0.360);
      g.add(dot1, dot2);

      // Soft rosy plush blush cheeks
      const blush = new T.Mesh(new T.SphereGeometry(1, 14, 10), plushBlush);
      blush.scale.set(0.048, 0.026, 0.020);
      blush.position.set(s * 0.235, 0.228, 0.328);
      blush.rotation.y = s * 0.50;
      g.add(blush);
    }

    // Sweet tiny curved stitched smile
    const smile = new T.Mesh(new T.TorusGeometry(0.048, 0.0075, 8, 18, Math.PI * 0.85), eyeMat);
    smile.position.set(0, 0.238, 0.405);
    smile.rotation.z = Math.PI * 1.075;
    g.add(smile);

    // Cute miniature 2-puff plush water spout crown on top of the whale's head!
    const spoutStem = new T.Mesh(new T.CylinderGeometry(0.018, 0.026, 0.065, 12), plushSpout);
    spoutStem.position.set(0, 0.545, 0.04);
    g.add(spoutStem);
    for (const s of [-1, 1]) {
      const puff = new T.Mesh(new T.SphereGeometry(0.042, 14, 10), plushSpout);
      puff.scale.set(1.25, 0.82, 0.9);
      puff.position.set(s * 0.048, 0.585, 0.04);
      puff.rotation.z = -s * 0.35;
      g.add(puff);
    }

    return g;
  }

  function restyleSofa(realSofa) {
    if (!realSofa) return;
    const HM = window.HouseMaterials;
    const matBodyBase = HM ? HM.boucle('#e3e7ed') : new T.MeshStandardMaterial({ color: '#e3e7ed', roughness: 0.90 });
    const matSeat     = HM ? HM.boucle('#f1f3f6') : new T.MeshStandardMaterial({ color: '#f1f3f6', roughness: 0.90 });
    const matBack     = HM ? HM.boucle('#edf0f4') : new T.MeshStandardMaterial({ color: '#edf0f4', roughness: 0.90 });
    const matArm      = HM ? HM.boucle('#eaeef3') : new T.MeshStandardMaterial({ color: '#eaeef3', roughness: 0.90 });
    const matWelt     = HM ? HM.boucle('#d5dbe4') : new T.MeshStandardMaterial({ color: '#d5dbe4', roughness: 0.88 });
    const matFeet     = HM ? HM.slateMetal('#2f3643') : new T.MeshStandardMaterial({ color: '#2f3643', metalness: 0.72, roughness: 0.38 });
    const matBolster  = HM ? HM.boucle('#e5dfd3') : new T.MeshStandardMaterial({ color: '#e5dfd3', roughness: 0.90 });

    function applyMat(nodeName, m) {
      const node = realSofa.getObjectByName(nodeName);
      if (!node) return null;
      node.traverse(c => { if (c.isMesh) c.material = m; });
      return node;
    }

    applyMat('Upholstered base', matBodyBase);
    for (let i = 1; i <= 4; i++) applyMat('Oak foot ' + i, matFeet);
    for (let i = 1; i <= 3; i++) {
      applyMat('Seat ' + i, matSeat);
      applyMat('Back cushion ' + i, matBack);
      applyMat('Welt ' + i, matWelt);
    }
    applyMat('Armrest 1', matArm);
    applyMat('Armrest 2', matArm);
    applyMat('Accent pillow 2', saddleLeather('#a2643e'));
    applyMat('Woven throw', linen('#354f66'));
    applyMat('Throw stripes', linen('#7e98ac'));
    applyMat('Throw fringe', linen('#4d687e'));

    // Replace old green right pillow ('Accent pillow 1') with our signature 3D Whale Plush Pillow!
    const oldRightPillow = realSofa.getObjectByName('Accent pillow 1');
    if (oldRightPillow) oldRightPillow.visible = false;

    const invS = 1 / (realSofa.scale.x || 1);

    const whalePillow = buildWhalePillow();
    // Placed strictly in the throw-free inner zone of Seat 1 (Woven throw ends at x = -1.134!)
    whalePillow.position.set(-0.70 * invS, 0.92 * invS, 0.04 * invS);
    whalePillow.rotation.set(-0.08, Math.PI + 0.32, 0.03);
    whalePillow.scale.setScalar(0.76 * invS);
    realSofa.add(whalePillow);

    // The small lumbar cushion stays beside the saddle-leather pillow, outside the centre seat.
    const lumbar = new T.Mesh(new T.SphereGeometry(1, 24, 16), matBolster);
    lumbar.scale.set(0.28 * invS, 0.145 * invS, 0.125 * invS);
    lumbar.position.set(1.16 * invS, 1.07 * invS, -0.16 * invS);
    lumbar.rotation.set(-0.12, -0.26, -0.06);
    lumbar.castShadow = true; lumbar.receiveShadow = true;
    realSofa.add(lumbar);

    return { whalePillow, lumbar };
  }

  return {
    travertine,
    oceanStone,
    linen,
    saddleLeather,
    coastalRug,
    buildVaporFireplace,
    buildChandelier,
    populateWineVitrine,
    buildWallSwitch,
    buildWhalePillow,
    restyleSofa,
  };
})();
