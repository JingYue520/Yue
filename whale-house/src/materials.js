// Procedural PBR multi-channel material library (Albedo + Normal + Roughness + Sheen)
// + Full-house Contact Shadow Decal factory. 100% offline / file:// safe.
window.HouseMaterials = (() => {
  const T = THREE;
  const matCache = new Map();
  const texCache = new Map();

  function makeRand(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function toTexture(canvas, isColor = true, repeatX = 1, repeatY = 1) {
    const tx = new T.CanvasTexture(canvas);
    tx.colorSpace = isColor ? T.SRGBColorSpace : T.NoColorSpace;
    tx.wrapS = tx.wrapT = T.RepeatWrapping;
    if (repeatX !== 1 || repeatY !== 1) tx.repeat.set(repeatX, repeatY);
    tx.anisotropy = 4;
    tx.needsUpdate = true;
    return tx;
  }

  // Seamless 3x3 Sobel height-field -> tangent-space NormalMap DataTexture (works in browser & Node tests)
  function heightToNormal(heightArr, size, strength = 1.6, repeatX = 1, repeatY = 1) {
    const out = new Uint8Array(size * size * 4);
    const at = (x, y) => heightArr[((y + size) % size) * size + ((x + size) % size)];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const tl = at(x - 1, y - 1), tc = at(x, y - 1), tr = at(x + 1, y - 1);
        const ml = at(x - 1, y),                       mr = at(x + 1, y);
        const bl = at(x - 1, y + 1), bc = at(x, y + 1), br = at(x + 1, y + 1);
        const dx = (tr + 2 * mr + br) - (tl + 2 * ml + bl);
        const dy = (bl + 2 * bc + br) - (tl + 2 * tc + tr);
        let nx = -dx * strength;
        let ny = -dy * strength;
        let nz = 1.0;
        const inv = 1 / Math.hypot(nx, ny, nz);
        nx *= inv; ny *= inv; nz *= inv;
        const idx = (y * size + x) * 4;
        out[idx] = Math.round((nx * 0.5 + 0.5) * 255);
        out[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        out[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        out[idx + 3] = 255;
      }
    }
    const tx = new T.DataTexture(out, size, size, T.RGBAFormat);
    tx.colorSpace = T.NoColorSpace;
    tx.wrapS = tx.wrapT = T.RepeatWrapping;
    if (repeatX !== 1 || repeatY !== 1) tx.repeat.set(repeatX, repeatY);
    tx.anisotropy = 4;
    tx.needsUpdate = true;
    return tx;
  }

  function arrayToGrayTexture(arr, size, repeatX = 1, repeatY = 1) {
    const out = new Uint8Array(size * size * 4);
    for (let i = 0; i < size * size; i++) {
      const v = Math.max(0, Math.min(255, Math.round(arr[i] * 255)));
      const idx = i * 4;
      out[idx] = out[idx + 1] = out[idx + 2] = v;
      out[idx + 3] = 255;
    }
    const tx = new T.DataTexture(out, size, size, T.RGBAFormat);
    tx.colorSpace = T.NoColorSpace;
    tx.wrapS = tx.wrapT = T.RepeatWrapping;
    if (repeatX !== 1 || repeatY !== 1) tx.repeat.set(repeatX, repeatY);
    tx.anisotropy = 4;
    tx.needsUpdate = true;
    return tx;
  }

  // 1. Cloud-White Microcement Floor (Albedo + NormalMap + RoughnessMap with recessed 2x2 slab joints)
  function microcement() {
    if (matCache.has('microcement')) return matCache.get('microcement');
    const S = 512, rand = makeRand(101);
    const c = makeCanvas(S, S), g = c.getContext('2d');
    g.fillStyle = '#eceef1';
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < 110; i++) {
      const x = rand() * S, y = rand() * S, r = 28 + rand() * 88;
      const rg = g.createRadialGradient(x, y, 4, x, y, r);
      rg.addColorStop(0, i % 2 ? 'rgba(214,219,226,0.22)' : 'rgba(255,255,255,0.28)');
      rg.addColorStop(1, 'rgba(236,238,241,0)');
      g.fillStyle = rg;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = 'rgba(166,173,184,0.46)';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(0, 256); g.lineTo(S, 256);
    g.moveTo(256, 0); g.lineTo(256, S);
    g.strokeRect(1, 1, S - 2, S - 2);
    g.stroke();

    // Seamless 256x256 height + roughness maps for micro-mineral texture & subtle recessed slab seams
    const N = 256, hArr = new Float32Array(N * N), rArr = new Float32Array(N * N);
    const randN = makeRand(102);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const wave = 0.5
          + 0.16 * Math.sin(x * Math.PI * 2 / N * 2 + Math.cos(y * Math.PI * 2 / N * 3))
          + 0.10 * Math.cos(y * Math.PI * 2 / N * 4 - x * Math.PI * 2 / N * 2)
          + (randN() - 0.5) * 0.08;
        const seamDist = Math.min(
          Math.min(x, N - x, Math.abs(x - N / 2)),
          Math.min(y, N - y, Math.abs(y - N / 2))
        );
        const isSeam = seamDist < 1.6;
        hArr[y * N + x] = isSeam ? 0.16 : wave;
        rArr[y * N + x] = isSeam ? 0.90 : T.MathUtils.clamp(0.50 + (wave - 0.5) * 0.28, 0.44, 0.66);
      }
    }
    const map = toTexture(c, true, 4, 3);
    const normalMap = heightToNormal(hArr, N, 1.35, 4, 3);
    const roughnessMap = arrayToGrayTexture(rArr, N, 4, 3);
    const m = new T.MeshStandardMaterial({
      map,
      normalMap,
      normalScale: new T.Vector2(0.28, 0.28),
      roughnessMap,
      roughness: 1.0,
      metalness: 0.02,
      color: '#f5f6f8',
    });
    m.userData = { baseEnv: 0.58 };
    matCache.set('microcement', m);
    return m;
  }

  // 2. Honed / Semi-Polished Carrara Marble (MeshPhysicalMaterial + Clearcoat + Vein Roughness)
  function carrara(tint = '#fafbfc') {
    const key = 'carrara-' + tint;
    if (matCache.has(key)) return matCache.get(key);
    if (!texCache.has('carrara-albedo')) {
      const S = 512, rand = makeRand(203);
      const c = makeCanvas(S, S), g = c.getContext('2d');
      g.fillStyle = '#f6f7f9';
      g.fillRect(0, 0, S, S);
      // Soft misty mineral patches
      for (let i = 0; i < 40; i++) {
        const x = rand() * S, y = rand() * S, r = 40 + rand() * 110;
        const rg = g.createRadialGradient(x, y, 5, x, y, r);
        rg.addColorStop(0, i % 3 ? 'rgba(218,223,230,0.22)' : 'rgba(255,255,255,0.32)');
        rg.addColorStop(1, 'rgba(246,247,249,0)');
        g.fillStyle = rg;
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      }
      // Feathered primary & secondary diagonal Carrara veins
      for (let v = 0; v < 22; v++) {
        const warm = v % 5 === 0;
        g.beginPath();
        g.strokeStyle = warm ? 'rgba(186,174,158,0.22)' : (v % 3 ? 'rgba(164,174,188,0.20)' : 'rgba(130,142,158,0.30)');
        g.lineWidth = 0.9 + (v % 4) * 1.15;
        const startY = (v * 31) % S;
        for (let x = 0; x <= S; x += 10) {
          const py = (startY + Math.sin(x * 0.017 + v * 1.3) * 28 + Math.cos(x * 0.045 - v) * 8 + x * 0.24) % S;
          if (x === 0) g.moveTo(x, py); else g.lineTo(x, py);
        }
        g.stroke();
      }
      texCache.set('carrara-albedo', toTexture(c, true, 1, 1));

      // Matching subtle stone micro-roughness & normal
      const N = 256, hArr = new Float32Array(N * N), rArr = new Float32Array(N * N);
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          const u = x / N, v = y / N;
          const vein = Math.abs(Math.sin((u * 2.2 + v * 0.85) * Math.PI * 2 + Math.sin(u * 12) * 0.6));
          const isVein = vein < 0.09 ? (0.09 - vein) / 0.09 : 0;
          hArr[y * N + x] = 0.5 + 0.06 * Math.sin(u * 18) * Math.cos(v * 14) - isVein * 0.08;
          rArr[y * N + x] = 0.20 + isVein * 0.16 + 0.03 * Math.sin(u * 24 + v * 16);
        }
      }
      texCache.set('carrara-normal', heightToNormal(hArr, N, 0.75, 1, 1));
      texCache.set('carrara-rough', arrayToGrayTexture(rArr, N, 1, 1));
    }
    const m = new T.MeshPhysicalMaterial({
      map: texCache.get('carrara-albedo'),
      normalMap: texCache.get('carrara-normal'),
      normalScale: new T.Vector2(0.10, 0.10),
      roughnessMap: texCache.get('carrara-rough'),
      roughness: 1.0,
      metalness: 0.03,
      clearcoat: 0.36,
      clearcoatRoughness: 0.13,
      color: tint,
    });
    m.userData = { baseEnv: 1.08 };
    matCache.set(key, m);
    return m;
  }

  // 3. Brushed Champagne Gold Metal (for hardware, sconces, chandelier rings, picture lights)
  function champagneGold(color = '#d4be8a') {
    const key = 'champagne-' + color;
    if (matCache.has(key)) return matCache.get(key);
    if (!texCache.has('brushed-rough')) {
      const N = 128, rand = makeRand(307);
      const hArr = new Float32Array(N * N), rArr = new Float32Array(N * N);
      for (let y = 0; y < N; y++) {
        const streak = (rand() - 0.5) * 0.14;
        for (let x = 0; x < N; x++) {
          const micro = (rand() - 0.5) * 0.04;
          hArr[y * N + x] = 0.5 + streak * 0.45 + micro * 0.25;
          rArr[y * N + x] = T.MathUtils.clamp(0.24 + streak * 0.55 + micro, 0.16, 0.36);
        }
      }
      texCache.set('brushed-normal', heightToNormal(hArr, N, 0.9, 2, 2));
      texCache.set('brushed-rough', arrayToGrayTexture(rArr, N, 2, 2));
    }
    const m = new T.MeshStandardMaterial({
      color,
      metalness: 0.88,
      roughness: 1.0,
      roughnessMap: texCache.get('brushed-rough'),
      normalMap: texCache.get('brushed-normal'),
      normalScale: new T.Vector2(0.14, 0.14),
    });
    m.userData = { baseEnv: 1.32 };
    matCache.set(key, m);
    return m;
  }

  // 4. Anodized Satin Slate / Charcoal Metal (replaces flat matte black frames, legs & handrails)
  function slateMetal(color = '#343b48') {
    const key = 'slate-metal-' + color;
    if (matCache.has(key)) return matCache.get(key);
    if (!texCache.has('anodized-rough')) {
      const N = 128, rand = makeRand(409);
      const rArr = new Float32Array(N * N);
      for (let i = 0; i < N * N; i++) rArr[i] = 0.34 + (rand() - 0.5) * 0.08;
      texCache.set('anodized-rough', arrayToGrayTexture(rArr, N, 3, 3));
    }
    const m = new T.MeshStandardMaterial({
      color,
      metalness: 0.72,
      roughness: 1.0,
      roughnessMap: texCache.get('anodized-rough'),
    });
    m.userData = { baseEnv: 0.96 };
    matCache.set(key, m);
    return m;
  }

  // 5. Bouclé / Woven Soft Fabric (MeshPhysicalMaterial + Sheen for plush velvet/bouclé edges)
  function boucle(color = '#f2efe9') {
    const key = 'boucle-' + color;
    if (matCache.has(key)) return matCache.get(key);
    if (!texCache.has('boucle-normal')) {
      const N = 128, rand = makeRand(521);
      const hArr = new Float32Array(N * N);
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          const weave = 0.5
            + 0.20 * Math.sin(x * Math.PI * 2 / 8) * Math.cos(y * Math.PI * 2 / 8)
            + 0.14 * Math.sin((x + y) * Math.PI * 2 / 16)
            + (rand() - 0.5) * 0.18;
          hArr[y * N + x] = weave;
        }
      }
      texCache.set('boucle-normal', heightToNormal(hArr, N, 1.25, 4, 4));
    }
    const m = new T.MeshPhysicalMaterial({
      color,
      roughness: 0.90,
      metalness: 0.0,
      sheen: 0.72,
      sheenRoughness: 0.68,
      sheenColor: new T.Color('#ffffff'),
      normalMap: texCache.get('boucle-normal'),
      normalScale: new T.Vector2(0.24, 0.24),
    });
    m.userData = { baseEnv: 0.28 };
    matCache.set(key, m);
    return m;
  }

  // 6. Crystal-Clear Architectural Glass (replaces foggy solid-tinted panes)
  function archGlass(color = '#e0eef8', opacity = 0.13, doubleSide = false) {
    const key = ['glass', color, opacity, doubleSide].join('-');
    if (matCache.has(key)) return matCache.get(key);
    const m = new T.MeshPhysicalMaterial({
      color,
      transparent: true,
      opacity,
      roughness: 0.05,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      depthWrite: false,
      side: doubleSide ? T.DoubleSide : T.FrontSide,
    });
    m.userData = { baseEnv: 1.60 };
    matCache.set(key, m);
    return m;
  }

  // 7. Gallery Matte Eggshell Plaster Wall
  function plasterWall(color = '#f2f4f7') {
    const key = 'plaster-' + color;
    if (matCache.has(key)) return matCache.get(key);
    if (!texCache.has('plaster-normal')) {
      const N = 128, rand = makeRand(613);
      const hArr = new Float32Array(N * N);
      for (let i = 0; i < N * N; i++) hArr[i] = 0.5 + (rand() - 0.5) * 0.16;
      texCache.set('plaster-normal', heightToNormal(hArr, N, 0.55, 6, 4));
    }
    const m = new T.MeshStandardMaterial({
      color,
      roughness: 0.86,
      metalness: 0.0,
      normalMap: texCache.get('plaster-normal'),
      normalScale: new T.Vector2(0.07, 0.07),
    });
    m.userData = { baseEnv: 0.32 };
    matCache.set(key, m);
    return m;
  }

  // 8. Satin Architectural Lacquer (matte-white doors, floating cabinet fronts, staircase steps, ceramics)
  function satinLacquer(color = '#f0f2f6', roughness = 0.42) {
    const key = 'lacquer-' + color + '-' + roughness;
    if (matCache.has(key)) return matCache.get(key);
    const m = new T.MeshStandardMaterial({
      color,
      roughness,
      metalness: 0.04,
    });
    m.userData = { baseEnv: 0.62 };
    matCache.set(key, m);
    return m;
  }

  const origMatSet = matCache.set.bind(matCache);
  matCache.set = (k, m) => { if (m) { m.userData = { ...(m.userData || {}), shared: true }; } return origMatSet(k, m); };
  const origTexSet = texCache.set.bind(texCache);
  texCache.set = (k, t) => { if (t) { t.userData = { ...(t.userData || {}), shared: true }; } return origTexSet(k, t); };

  // === FULL-HOUSE CONTACT SHADOW DECAL SYSTEM ===
  let sharedShadowGeo = null;
  function shadowPlaneGeo() {
    if (!sharedShadowGeo) {
      sharedShadowGeo = new T.PlaneGeometry(1, 1);
      sharedShadowGeo.rotateX(-Math.PI / 2);
      sharedShadowGeo.userData = { shared: true };
    }
    return sharedShadowGeo;
  }

  function getShadowTexture(shape = 'rect') {
    const key = 'contact-shadow-' + shape;
    if (texCache.has(key)) return texCache.get(key);
    const S = 128, data = new Uint8Array(S * S * 4);
    for (let y = 0; y < S; y++) {
      const ny = (y / (S - 1)) * 2 - 1;
      for (let x = 0; x < S; x++) {
        const nx = (x / (S - 1)) * 2 - 1;
        let alpha = 0;
        if (shape === 'round') {
          const d = Math.hypot(nx, ny);
          alpha = Math.pow(Math.max(0, 1 - d), 2.15);
        } else {
          // Soft feathered rounded-rectangle SDF (rich core under base, gentle feather outward)
          const bx = Math.max(0, Math.abs(nx) - 0.56);
          const by = Math.max(0, Math.abs(ny) - 0.56);
          const dist = Math.hypot(bx, by) / 0.44;
          alpha = Math.pow(Math.max(0, 1 - dist), 1.85);
        }
        const idx = (y * S + x) * 4;
        data[idx] = data[idx + 1] = data[idx + 2] = 255;
        data[idx + 3] = Math.round(alpha * 255);
      }
    }
    const tx = new T.DataTexture(data, S, S, T.RGBAFormat);
    tx.magFilter = T.LinearFilter;
    tx.minFilter = T.LinearFilter;
    tx.needsUpdate = true;
    tx.userData = { shared: true };
    texCache.set(key, tx);
    return tx;
  }

  // Places a soft, Z-fighting-free ambient occlusion contact shadow beneath any furniture piece.
  // renderOrder = 1 stays strictly beneath character foot shadows (renderOrder = 2).
  function contactShadow(roomRoot, x, z, w, d, opts = {}) {
    if (!roomRoot) return null;
    const {
      shape = 'rect',
      y = 0.020,
      opacity = 0.30,
      color = '#1b2230',
      pad = 1.24,
      rotationY = 0,
    } = opts;
    const mat = new T.MeshBasicMaterial({
      map: getShadowTexture(shape),
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    mat.userData = { baseOpacity: opacity };
    const m = new T.Mesh(shadowPlaneGeo(), mat);
    m.position.set(x, y, z);
    m.scale.set(w * pad, 1, d * pad);
    if (rotationY) m.rotation.y = rotationY;
    m.castShadow = false;
    m.receiveShadow = false;
    m.renderOrder = 1;
    m.raycast = () => {};
    roomRoot.add(m);
    roomRoot.userData = roomRoot.userData || {};
    (roomRoot.userData.contactShadows ||= []).push(mat);
    return m;
  }

  return {
    microcement,
    carrara,
    champagneGold,
    slateMetal,
    boucle,
    archGlass,
    plasterWall,
    satinLacquer,
    contactShadow,
  };
})();
