// 360° Balcony Sky Dome + Realistic Soft-Glow Circular Stars + Milky Way + Meteors
// + Cinematic Volumetric Day/Sunset Clouds, Golden Motes, Distant Gliding Birds & Sheltered Rain.
window.HouseBalconySky = (() => {
  const T = THREE;
  const skyCache = new Map();
  let starSpriteTex = null, cloudSpriteTex = null, moteSpriteTex = null;

  function seeded(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function getStarSprite() {
    if (starSpriteTex) return starSpriteTex;
    const S = 64, c = document.createElement('canvas');
    c.width = S; c.height = S;
    const g = c.getContext('2d'), mid = S / 2;
    const rg = g.createRadialGradient(mid, mid, 0, mid, mid, mid);
    rg.addColorStop(0.00, 'rgba(255,255,255,1.0)');
    rg.addColorStop(0.16, 'rgba(255,255,255,0.92)');
    rg.addColorStop(0.38, 'rgba(215,232,255,0.34)');
    rg.addColorStop(0.72, 'rgba(180,210,255,0.06)');
    rg.addColorStop(1.00, 'rgba(180,210,255,0.0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, S, S);
    const tx = new T.CanvasTexture(c);
    tx.needsUpdate = true;
    tx.userData.shared = true;
    starSpriteTex = tx;
    return tx;
  }

  // Soft fluffy cumulus cloud puff sprite for drifting 3D cloud layers
  function getCloudSprite() {
    if (cloudSpriteTex) return cloudSpriteTex;
    const W = 256, H = 128, c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    const puffs = [
      [74, 78, 52], [116, 56, 62], [164, 66, 54], [198, 82, 42], [46, 86, 36], [134, 82, 58],
    ];
    for (const [x, y, r] of puffs) {
      const rg = g.createRadialGradient(x, y - r * 0.25, r * 0.1, x, y, r);
      rg.addColorStop(0.0, 'rgba(255,255,255,0.88)');
      rg.addColorStop(0.55, 'rgba(246,250,255,0.45)');
      rg.addColorStop(1.0, 'rgba(240,248,255,0.0)');
      g.fillStyle = rg;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    const tx = new T.CanvasTexture(c);
    tx.colorSpace = T.SRGBColorSpace;
    tx.needsUpdate = true;
    tx.userData.shared = true;
    cloudSpriteTex = tx;
    return tx;
  }

  function getMoteSprite() {
    if (moteSpriteTex) return moteSpriteTex;
    const S = 48, c = document.createElement('canvas');
    c.width = S; c.height = S;
    const g = c.getContext('2d'), mid = S / 2;
    const rg = g.createRadialGradient(mid, mid, 0, mid, mid, mid);
    rg.addColorStop(0.0, 'rgba(255,252,235,0.95)');
    rg.addColorStop(0.35, 'rgba(255,235,180,0.45)');
    rg.addColorStop(1.0, 'rgba(255,220,150,0.0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, S, S);
    const tx = new T.CanvasTexture(c);
    tx.needsUpdate = true;
    tx.userData.shared = true;
    moteSpriteTex = tx;
    return tx;
  }

  // Paint rich multi-puff sculpted cumulus clouds (lit tops + shaded bottoms!) on the 2048x1024 sky canvas
  function paintCumulus(g, cx, cy, scale, mode, rand) {
    const puffs = 7 + Math.floor(rand() * 5);
    // Shaded undersides first
    for (let i = 0; i < puffs; i++) {
      const t = i / (puffs - 1) - 0.5;
      const px = cx + t * 185 * scale + (rand() - 0.5) * 28 * scale;
      const py = cy + (12 + Math.abs(t) * 16) * scale;
      const r = (32 + (1 - Math.abs(t) * 1.1) * 34 + rand() * 14) * scale;
      const sg = g.createRadialGradient(px, py, r * 0.1, px, py, r);
      if (mode === 'day') {
        sg.addColorStop(0, 'rgba(148,184,218,0.52)');
        sg.addColorStop(0.65, 'rgba(164,198,228,0.22)');
        sg.addColorStop(1, 'rgba(164,198,228,0)');
      } else {
        // Dramatic sunset lavender-plum cloud belly with fiery rim glow underneath!
        sg.addColorStop(0, 'rgba(98,58,108,0.58)');
        sg.addColorStop(0.55, 'rgba(186,86,104,0.34)');
        sg.addColorStop(1, 'rgba(186,86,104,0)');
      }
      g.fillStyle = sg;
      g.beginPath();
      g.arc(px, py, r, 0, Math.PI * 2);
      g.fill();
    }
    // Bright sunlit billowing domes on top
    for (let i = 0; i < puffs; i++) {
      const t = i / (puffs - 1) - 0.5;
      const arch = Math.cos(t * Math.PI * 0.92);
      const px = cx + t * 175 * scale + (rand() - 0.5) * 22 * scale;
      const py = cy - arch * 36 * scale + (rand() - 0.5) * 10 * scale;
      const r = (26 + arch * 36 + rand() * 14) * scale;
      const lg = g.createRadialGradient(px - r * 0.15, py - r * 0.25, r * 0.08, px, py, r);
      if (mode === 'day') {
        lg.addColorStop(0, 'rgba(255,255,255,0.92)');
        lg.addColorStop(0.52, 'rgba(244,250,255,0.56)');
        lg.addColorStop(1, 'rgba(230,244,255,0)');
      } else {
        // Golden-peach sunlit rim on sunset clouds
        lg.addColorStop(0, 'rgba(255,232,175,0.78)');
        lg.addColorStop(0.42, 'rgba(252,158,106,0.48)');
        lg.addColorStop(0.75, 'rgba(218,102,116,0.22)');
        lg.addColorStop(1, 'rgba(160,76,118,0)');
      }
      g.fillStyle = lg;
      g.beginPath();
      g.arc(px, py, r, 0, Math.PI * 2);
      g.fill();
    }
  }

  const W = 2048, H = 1024, domeRadius = 46;
  const nightRidges = [['#111a38', .496, 44, .012], ['#0a1026', .506, 28, .021]];
  // Equirectangular canvas coordinates, shared by the paint, village lights and star field.
  function ridgeY(x, [, base, amp, freq]) {
    const u = x / W, a = u * 2 * Math.PI;
    const bay = 1 - .88 * Math.exp(-(((u - .42) / .11) ** 2));
    const h = .45 + .35 * Math.sin(3*a + freq*90) + .20 * Math.cos(7*a - freq*40);
    return H * base - amp * bay * Math.max(0, h);
  }

  function paintVillages(g) {
    const rand = seeded(5217);
    // Small, staggered groups of windows tucked into slopes. Leave the open bay dark.
    for (const u of [.038, .127, .214, .302, .541, .638, .738, .813, .895, .974]) {
      const x = u * W, far = ridgeY(x, nightRidges[0]), near = ridgeY(x, nightRidges[1]);
      const terrace = near - far > 11 && rand() < .55 ? far + (near - far)*.64 : near + 4;
      const houses = 2 + Math.floor(rand()*3);
      for (let i=0; i<houses; i++) {
        const px = Math.floor(x + i*6 + rand()*4);
        const py = Math.floor(Math.max(ridgeY(px, nightRidges[0])+4, terrace + rand()*3 - i*.55));
        if (py > H*.522) continue;
        const glow = g.createRadialGradient(px+1,py,0,px+1,py,4.5);
        glow.addColorStop(0,'rgba(255,164,75,.36)');
        glow.addColorStop(1,'rgba(249,124,50,0)');
        g.fillStyle=glow;
        g.fillRect(px-4,py-5,10,10);
        g.fillStyle = rand()<.4 ? '#ed9955' : '#ffdc9b';
        g.fillRect(px,py,1+rand()*.62,1);
        if (rand()<.53) g.fillRect(px+3,py,1,.78);
      }
    }
  }

  function makeSkyTexture(mode) {
    if (skyCache.has(mode)) return skyCache.get(mode);
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    const rand = seeded(mode === 'sunset' ? 1988 : mode === 'rain' ? 7711 : 3017);

    // 1. Rich Anime-Film Sky Gradient (zenith -> horizon -> ocean)
    const grad = g.createLinearGradient(0, 0, 0, H);
    if (mode === 'day') {
      grad.addColorStop(0.00, '#1e68c4'); // Makoto Shinkai deep summer cobalt zenith
      grad.addColorStop(0.18, '#3f8ee0');
      grad.addColorStop(0.35, '#7cc3f2');
      grad.addColorStop(0.46, '#c7ecfa');
      grad.addColorStop(0.50, '#eff9f8'); // luminous horizon mist
      grad.addColorStop(0.515, '#59a4c6'); // sparkling summer sea
      grad.addColorStop(0.62, '#3c83ad');
      grad.addColorStop(1.00, '#27597e');
    } else if (mode === 'sunset') {
      grad.addColorStop(0.00, '#151b4b'); // deep twilight indigo zenith
      grad.addColorStop(0.15, '#3b2e6e');
      grad.addColorStop(0.28, '#8a437c');
      grad.addColorStop(0.39, '#d9626e');
      grad.addColorStop(0.46, '#fa9d5c'); // glowing tangerine horizon
      grad.addColorStop(0.50, '#ffdf92'); // molten gold horizon seam
      grad.addColorStop(0.515, '#c46368'); // tangerine-sea reflection
      grad.addColorStop(0.62, '#6c3b5a');
      grad.addColorStop(1.00, '#1e1934');
    } else if (mode === 'starry') {
      grad.addColorStop(0.00, '#040715');
      grad.addColorStop(0.18, '#080f28');
      grad.addColorStop(0.36, '#101c42');
      grad.addColorStop(0.47, '#1b2b58');
      grad.addColorStop(0.51, '#22335e');
      grad.addColorStop(0.56, '#101833');
      grad.addColorStop(1.00, '#060916');
    } else {
      grad.addColorStop(0.00, '#101829');
      grad.addColorStop(0.26, '#1b2840');
      grad.addColorStop(0.47, '#2d3f59');
      grad.addColorStop(0.53, '#1e2b3e');
      grad.addColorStop(1.00, '#0c121e');
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);

    // 2. Mode-specific celestial brilliance & painterly clouds
    if (mode === 'day') {
      // Radiant summer sun glow & subtle lens ring in upper North-West sky
      const sx = W * 0.36, sy = H * 0.25;
      const sunHalo = g.createRadialGradient(sx, sy, 8, sx, sy, 360);
      sunHalo.addColorStop(0.00, 'rgba(255,254,238,0.98)');
      sunHalo.addColorStop(0.12, 'rgba(255,248,214,0.68)');
      sunHalo.addColorStop(0.38, 'rgba(218,242,255,0.22)');
      sunHalo.addColorStop(1.00, 'rgba(200,235,255,0.0)');
      g.fillStyle = sunHalo;
      g.fillRect(0, 0, W, H);

      // Soft sunbeams radiating gently across the sky
      g.save();
      g.translate(sx, sy);
      for (let r = 0; r < 8; r++) {
        g.rotate(Math.PI / 4 + 0.12);
        const ray = g.createLinearGradient(0, 0, 0, 520);
        ray.addColorStop(0, 'rgba(255,252,232,0.12)');
        ray.addColorStop(1, 'rgba(255,252,232,0)');
        g.fillStyle = ray;
        g.beginPath();
        g.moveTo(-18, 0); g.lineTo(18, 0); g.lineTo(75, 520); g.lineTo(-75, 520);
        g.closePath();
        g.fill();
      }
      g.restore();

      // High wispy cirrus streaks
      for (let i = 0; i < 24; i++) {
        const cx = rand() * W, cy = H * (0.10 + rand() * 0.22);
        const rw = 120 + rand() * 240, rh = 6 + rand() * 14;
        const cg = g.createRadialGradient(cx, cy, 4, cx, cy, rw);
        cg.addColorStop(0, 'rgba(255,255,255,0.42)');
        cg.addColorStop(1, 'rgba(255,255,255,0)');
        g.save();
        g.translate(cx, cy);
        g.rotate((rand() - 0.5) * 0.16);
        g.scale(1, rh / rw);
        g.fillStyle = cg;
        g.beginPath();
        g.arc(0, 0, rw, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }

      // Sculpted heroic summer cumulus clouds ringing the horizon
      for (let i = 0; i < 18; i++) {
        const cx = (i / 18) * W + (rand() - 0.5) * 110;
        const cy = H * (0.37 + rand() * 0.10);
        const sc = 0.72 + rand() * 0.85;
        paintCumulus(g, cx, cy, sc, 'day', rand);
      }

      // Sparkling turquoise sea glitter path beneath the sun
      for (let i = 0; i < 260; i++) {
        const t = rand();
        const gx = sx + (rand() - 0.5) * (90 + t * 280);
        const gy = H * (0.515 + t * 0.16);
        const gw = 4 + rand() * 18;
        g.fillStyle = `rgba(255,254,236,${(0.18 + (1 - t) * 0.55).toFixed(2)})`;
        g.fillRect(gx - gw / 2, gy, gw, 1.5);
      }
    } else if (mode === 'sunset') {
      // Dramatic glowing setting sun right over the tangerine sea!
      const sx = W * 0.42, sy = H * 0.468;
      const sunGlow = g.createRadialGradient(sx, sy, 14, sx, sy, 480);
      sunGlow.addColorStop(0.00, 'rgba(255,252,232,1.0)');
      sunGlow.addColorStop(0.08, 'rgba(255,224,142,0.92)');
      sunGlow.addColorStop(0.24, 'rgba(255,156,92,0.52)');
      sunGlow.addColorStop(0.55, 'rgba(222,92,108,0.18)');
      sunGlow.addColorStop(1.00, 'rgba(130,52,102,0)');
      g.fillStyle = sunGlow;
      g.fillRect(0, 0, W, H);

      // Crisp luminous sun disc
      g.fillStyle = '#fff9de';
      g.beginPath();
      g.arc(sx, sy, 34, 0, Math.PI * 2);
      g.fill();

      // Dramatic glowing sunset streaks (火烧云带) across the mid-sky
      for (let i = 0; i < 28; i++) {
        const cx = rand() * W, cy = H * (0.20 + rand() * 0.25);
        const rw = 160 + rand() * 320, rh = 12 + rand() * 24;
        const cg = g.createRadialGradient(cx, cy + rh * 0.3, 6, cx, cy, rw);
        cg.addColorStop(0, 'rgba(255,212,138,0.52)');
        cg.addColorStop(0.45, 'rgba(242,118,108,0.32)');
        cg.addColorStop(0.8, 'rgba(132,68,118,0.14)');
        cg.addColorStop(1, 'rgba(80,45,96,0)');
        g.save();
        g.translate(cx, cy);
        g.rotate((rand() - 0.5) * 0.08);
        g.scale(1, rh / rw);
        g.fillStyle = cg;
        g.beginPath();
        g.arc(0, 0, rw, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }

      // Sculpted rim-lit cumulus clouds catching the golden-orange rays
      for (let i = 0; i < 16; i++) {
        const cx = (i / 16) * W + (rand() - 0.5) * 110;
        const cy = H * (0.36 + rand() * 0.10);
        const sc = 0.7 + rand() * 0.78;
        paintCumulus(g, cx, cy, sc, 'sunset', rand);
      }

      // Shimmering molten-gold sun path rippling across the tangerine sea!
      for (let i = 0; i < 340; i++) {
        const t = rand();
        const gx = sx + (rand() - 0.5) * (60 + t * 340);
        const gy = H * (0.512 + t * 0.18);
        const gw = 6 + rand() * 24;
        g.fillStyle = `rgba(255,228,146,${(0.20 + (1 - t) * 0.68).toFixed(2)})`;
        g.fillRect(gx - gw / 2, gy, gw, 2.0);
      }
    } else if (mode === 'starry') {
      const airglow = g.createLinearGradient(0, H * 0.38, 0, H * 0.51);
      airglow.addColorStop(0, 'rgba(65,105,180,0)');
      airglow.addColorStop(1, 'rgba(92,135,205,0.16)');
      g.fillStyle = airglow;
      g.fillRect(0, H * 0.38, W, H * 0.13);

      g.save();
      g.translate(W * 0.50, H * 0.24);
      g.rotate(-0.30);
      const bands = [
        [0, 0, 740, 1.95, 0.26, 'rgba(105,146,238,0.09)', 'rgba(72,96,195,0.025)'],
        [40, -10, 560, 1.85, 0.20, 'rgba(165,188,255,0.075)', 'rgba(116,120,218,0.02)'],
        [-60, 8, 420, 1.75, 0.14, 'rgba(218,228,255,0.055)', 'rgba(145,165,240,0.012)'],
        [10, 4, 290, 1.90, 0.055, 'rgba(8,13,34,0.28)', 'rgba(8,13,34,0.0)'],
      ];
      for (const [ox, oy, rad, sx, sy, c0, c1] of bands) {
        const mw = g.createRadialGradient(ox, oy, 16, ox, oy, rad);
        mw.addColorStop(0, c0);
        mw.addColorStop(0.55, c1);
        mw.addColorStop(1, 'rgba(8,14,38,0)');
        g.save();
        g.scale(sx, sy);
        g.fillStyle = mw;
        g.beginPath();
        g.arc(ox, oy, rad, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      g.restore();

      const mx = W * 0.35, my = H * 0.24;
      const moonHalo = g.createRadialGradient(mx, my, 12, mx, my, 145);
      moonHalo.addColorStop(0, 'rgba(255,248,220,0.42)');
      moonHalo.addColorStop(0.35, 'rgba(170,202,255,0.12)');
      moonHalo.addColorStop(1, 'rgba(170,202,255,0)');
      g.fillStyle = moonHalo;
      g.beginPath();
      g.arc(mx, my, 145, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = '#fff9e2';
      g.beginPath();
      g.arc(mx, my, 24, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#0c1534';
      g.beginPath();
      g.arc(mx + 10.5, my - 5.5, 21.5, 0, Math.PI * 2);
      g.fill();
    } else {
      for (let i = 0; i < 40; i++) {
        const cx = rand() * W, cy = H * (0.08 + rand() * 0.38);
        const rw = 110 + rand() * 220, rh = 26 + rand() * 50;
        const cg = g.createRadialGradient(cx, cy, 8, cx, cy, rw);
        cg.addColorStop(0, 'rgba(78,100,134,0.34)');
        cg.addColorStop(1, 'rgba(28,40,64,0)');
        g.save();
        g.translate(cx, cy);
        g.scale(1, rh / rw);
        g.fillStyle = cg;
        g.beginPath();
        g.arc(0, 0, rw, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    }

    // 3. Layered atmospheric distant islands/mountains along horizon (leaving open sea bay in center-left!)
    const layers = mode === 'day'
      ? [['#8ab8d2', 0.498, 44, 0.012], ['#5e8fae', 0.508, 26, 0.021]]
      : mode === 'sunset'
      ? [['#8c4a6b', 0.498, 44, 0.012], ['#4a294d', 0.508, 28, 0.021]]
      : mode === 'starry'
      ? nightRidges
      : [['#19253a', 0.496, 44, 0.012], ['#121b2d', 0.506, 28, 0.021]];

    for (const layer of layers) {
      g.fillStyle = layer[0];
      g.beginPath();
      g.moveTo(0, H * .525);
      // W is not divisible by six. Close both ends at precisely the same height.
      for (let x = 0; x < W; x += 4) g.lineTo(x, ridgeY(x, layer));
      g.lineTo(W, ridgeY(0, layer));
      g.lineTo(W, H * .525);
      g.closePath();
      g.fill();
    }
    if (mode === 'starry') paintVillages(g);

    if (mode === 'sunset' || mode === 'rain') {
      for (let i = 0; i < 120; i++) {
        const lx = rand() * W;
        const bay = Math.abs(lx / W - 0.42) < 0.08;
        if (bay) continue; // no lights floating in the middle of the open bay
        const ly = H * (0.498 + rand() * 0.010);
        const r = 0.8 + rand() * 1.1;
        g.fillStyle = rand() > 0.22 ? 'rgba(255,218,150,0.74)' : 'rgba(176,220,255,0.58)';
        g.beginPath();
        g.arc(lx, ly, r, 0, Math.PI * 2);
        g.fill();
      }
    }

    const tx = new T.CanvasTexture(c);
    tx.colorSpace = T.SRGBColorSpace;
    tx.anisotropy = 8;
    tx.needsUpdate = true;
    tx.userData.shared = true;
    skyCache.set(mode, tx);
    return tx;
  }

  function makeStarLayer(count, size, seed) {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const rand = seeded(seed);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const offset = rand() * Math.PI * 2;
    let visible = 0;
    const palette = [
      new T.Color('#ffffff'), new T.Color('#d2e4ff'), new T.Color('#ffecc9'),
      new T.Color('#b8d4ff'), new T.Color('#ffdff2'),
    ];
    for (let i = 0; i < count; i++) {
      // Stratified equal-area hemisphere bands with natural organic jitter (uniform 360° density, never grid-like!).
      const h = (i + .15 + rand()*.70) / count;
      const theta = (i * goldenAngle + offset + (rand() - .5) * .48) % (2 * Math.PI);
      // Match SphereGeometry UVs and radius. No parallax between stars and the skyline
      // as the camera moves. Reserve the entire sprite footprint plus filtering margin.
      const x = theta * W / (2*Math.PI), y = H * Math.acos(h) / Math.PI;
      const margin = 2 + H * size / (Math.PI * domeRadius);
      if (nightRidges.some(layer => y + margin >= ridgeY(x, layer))) continue;
      const horizontal = domeRadius * Math.sqrt(1 - h*h);
      const k = 3 * visible++;
      pos[k] = -horizontal * Math.cos(theta);
      pos[k+1] = domeRadius * h;
      pos[k+2] = horizontal * Math.sin(theta);
      const brightness = 0.56 + Math.pow(rand(), 1.25) * 0.44;
      const base = palette[Math.floor(rand() * palette.length)];
      col[k] = base.r * brightness; col[k+1] = base.g * brightness; col[k+2] = base.b * brightness;
    }
    const geo = new T.BufferGeometry();
    geo.setDrawRange(0, visible);
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    const mat = new T.PointsMaterial({
      size, map: getStarSprite(), vertexColors: true, transparent: true, opacity: 0,
      alphaTest: 0.01, blending: T.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    });
    const pts = new T.Points(geo, mat);
    pts.raycast = () => {};
    return { pts, mat };
  }

  function makeShower(root, quiet) {
    // One shared tapered trail and nine pooled flashes. The radiant is fixed in the
    // world at the start of each shower, so turning the camera cannot drag the sky.
    const c = document.createElement('canvas');
    c.width=512; c.height=64;
    const g=c.getContext('2d');
    const trail=g.createLinearGradient(0,0,480,0);
    trail.addColorStop(0,'rgba(88,142,255,0)');
    trail.addColorStop(.64,'rgba(126,190,255,.52)');
    trail.addColorStop(1,'#fffde9');
    g.fillStyle=trail;
    g.beginPath();g.moveTo(0,32);g.lineTo(480,28);g.lineTo(480,36);g.fill();
    const halo=g.createRadialGradient(480,32,0,480,32,32);
    halo.addColorStop(0,'white');
    halo.addColorStop(.13,'#fffbe7');
    halo.addColorStop(.35,'rgba(152,207,255,.46)');
    halo.addColorStop(1,'rgba(95,162,255,0)');
    g.fillStyle=halo;g.fillRect(448,0,64,64);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    const geo = new T.PlaneGeometry(1,1).translate(-.4375,0,0);
    const group = new T.Group();
    group.name='Balcony meteor shower';
    root.add(group);
    const streaks = Array.from({length:9}, () => {
      const mat = new T.MeshBasicMaterial({map, transparent:true, blending:T.AdditiveBlending,
        depthWrite:false, fog:false, toneMapped:false, side:T.DoubleSide});
      const mesh = new T.Mesh(geo,mat);
      mesh.raycast=()=>{};
      group.add(mesh);
      return {mesh};
    });
    const forward = new T.Vector3(), world = new T.Quaternion();
    let timer;
    function reset() {
      timer=2.2;
      group.visible=false;
      for (const {mesh} of streaks) mesh.visible=false;
    }
    reset();
    function start(camera) {
      if (camera) {
        camera.getWorldDirection(forward);
        forward.applyQuaternion(root.getWorldQuaternion(world).invert());
        group.rotation.y = Math.atan2(-forward.x,-forward.z);
      }
      group.visible=true;
      // Keep the cluster within the visible strip of sky when looking down from the deck.
      const lift = T.MathUtils.smoothstep(forward.y,-.25,.24);
      const slope=.245+lift*.19+Math.random()*.055;
      streaks.forEach((s,i)=>{
        const lane = (i*5)%9 - 4;
        s.age = -i*.112 - Math.random()*.09;
        s.duration = 1.22 + Math.random()*.45;
        s.dx = 13 + Math.random()*7;
        s.dy = -s.dx*(slope + lane*.015);
        s.x = lane*3.2 - s.dx*.52 + Math.random()*2;
        // Even the trailing head ends above the highest peak (elevation < 9°).
        s.y = 6.45 + 1.6*lift + (i%3)*(.78+lift*2) + Math.random()*1.2 - s.dy;
        s.length = i===4 ? 8.8 : 4 + Math.random()*3;
        s.mesh.rotation.z = Math.atan2(s.dy,s.dx);
      });
      if(!quiet)window.HouseAudio?.play('meteor');
    }
    function update(dt,camera) {
      if (!group.visible) {
        timer-=dt;
        if(timer>0)return;
        start(camera);
      }
      let alive=false;
      for(const s of streaks) {
        s.age+=dt;
        const p=s.age/s.duration, m=s.mesh;
        if(p<1)alive=true;
        m.visible=p>0 && p<1;
        if(!m.visible)continue;
        m.position.set(s.x+s.dx*p,s.y+s.dy*p,-34);
        const fade = T.MathUtils.smoothstep(p,0,.22)*(1-T.MathUtils.smoothstep(p,.74,1));
        m.material.opacity=fade;
        m.scale.set(s.length*(.42+.58*fade),s.length/8,1);
      }
      if(!alive){group.visible=false;timer=5.5+Math.random()*5;}
    }
    return {reset,update};
  }

  function attach(root, fairyBulbs, fairyLights, houseGlowMat, {quiet=false}={}) {
    // 1. High-res 360° Sky Dome
    const domeMat = new T.MeshBasicMaterial({
      map: makeSkyTexture('day'), side: T.BackSide, depthWrite: false, fog: false, toneMapped: false,
    });
    const dome = new T.Mesh(new T.SphereGeometry(domeRadius, 96, 64), domeMat);
    dome.renderOrder = -10;
    dome.raycast = () => {};
    root.add(dome);

    // 2. Drifting 3D Soft Volumetric Cloud Sprites for Day & Sunset!
    const cloudGroup = new T.Group();
    const cloudSprites = [];
    const cloudRand = seeded(3311);
    const cloudMatDay = new T.SpriteMaterial({ map: getCloudSprite(), color: '#ffffff', transparent: true, opacity: 0.72, depthWrite: false });
    const cloudMatSunset = new T.SpriteMaterial({ map: getCloudSprite(), color: '#ffb982', transparent: true, opacity: 0.66, depthWrite: false });
    for (let i = 0; i < 20; i++) {
      const ang = (i / 20) * Math.PI * 2 + (cloudRand() - 0.5) * 0.25;
      const dist = 24 + cloudRand() * 14;
      const elev = 5.5 + cloudRand() * 10.5;
      const sp = new T.Sprite(cloudMatDay);
      sp.position.set(Math.sin(ang) * dist, elev, Math.cos(ang) * dist);
      const w = 8 + cloudRand() * 9;
      sp.scale.set(w, w * 0.45, 1);
      sp.raycast = () => {};
      sp.userData = { ang, dist, elev, speed: 0.008 + cloudRand() * 0.010 };
      cloudGroup.add(sp);
      cloudSprites.push(sp);
    }
    root.add(cloudGroup);

    // 3. Distant Gliding Sea/Sunset Birds (subtle V-wing silhouettes soaring slowly across the open sky!)
    const birdGroup = new T.Group();
    const birdMat = new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide });
    const wingGeo = new T.PlaneGeometry(0.42, 0.12);
    const birds = [];
    for (let i = 0; i < 4; i++) {
      const b = new T.Group();
      const lWing = new T.Mesh(wingGeo, birdMat); lWing.position.x = -0.20;
      const rWing = new T.Mesh(wingGeo, birdMat); rWing.position.x = 0.20;
      lWing.raycast = () => {}; rWing.raycast = () => {};
      b.add(lWing, rWing);
      b.userData = { lWing, rWing, phase: i * 1.4, x: -24 + i * 11, y: 7.5 + (i % 2) * 2.4, z: -22 - i * 3.5, speed: 1.5 + i * 0.2 };
      b.position.set(b.userData.x, b.userData.y, b.userData.z);
      birdGroup.add(b);
      birds.push(b);
    }
    root.add(birdGroup);

    // 4. Floating Sunlit Dust / Golden Sunset Firefly Motes drifting gently around the terrace
    const moteCount = 65;
    const motePos = new Float32Array(moteCount * 3);
    const moteMeta = [];
    for (let i = 0; i < moteCount; i++) {
      const mx = -6 + Math.random() * 12, my = 0.6 + Math.random() * 3.2, mz = -5.5 + Math.random() * 8.5;
      moteMeta.push({ bx: mx, by: my, bz: mz, phase: Math.random() * Math.PI * 2, spd: 0.5 + Math.random() * 0.7 });
      motePos[i * 3] = mx; motePos[i * 3 + 1] = my; motePos[i * 3 + 2] = mz;
    }
    const moteGeo = new T.BufferGeometry();
    moteGeo.setAttribute('position', new T.BufferAttribute(motePos, 3));
    const moteMat = new T.PointsMaterial({
      size: 0.14, map: getMoteSprite(), color: '#fff3c4', transparent: true, opacity: 0.65,
      blending: T.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    });
    const motes = new T.Points(moteGeo, moteMat);
    motes.raycast = () => {};
    root.add(motes);

    // 5. Two soft star layers share the dome transform with the painted moon (matches NW sparse crisp density 360°!).
    const fineStars = makeStarLayer(1350, .29, 9907);
    const brightStars = makeStarLayer(85, .50, 2243);
    dome.add(fineStars.pts, brightStars.pts);

    const shower = makeShower(root, quiet);

    // 6. Sheltered 3D Rain Streaks (ONLY outside the glass canopy!)
    const dropCount = 300;
    const rainPositions = new Float32Array(dropCount * 6);
    const rainMeta = [];
    function randomOutsideRainPos() {
      if (Math.random() < 0.72) return { x: -10 + Math.random() * 20, z: -11 + Math.random() * 8.65 };
      const side = Math.random() < 0.5 ? -1 : 1;
      return { x: side * (5.15 + Math.random() * 4.5), z: -4 + Math.random() * 8.5 };
    }
    for (let i = 0; i < dropCount; i++) {
      const p = randomOutsideRainPos();
      rainMeta.push({ x: p.x, y: Math.random() * 10.5, z: p.z, speed: 9.5 + Math.random() * 4.5, len: 0.38 + Math.random() * 0.24 });
    }
    const rainGeo = new T.BufferGeometry();
    rainGeo.setAttribute('position', new T.BufferAttribute(rainPositions, 3));
    const rainMat = new T.LineBasicMaterial({ color: '#a9c7e8', transparent: true, opacity: 0.38, depthWrite: false });
    const rainLines = new T.LineSegments(rainGeo, rainMat);
    rainLines.visible = false;
    rainLines.raycast = () => {};
    root.add(rainLines);

    let activeMode = 'day';

    function setMode(mode) {
      activeMode = mode;
      domeMat.map = makeSkyTexture(mode);
      domeMat.needsUpdate = true;
      const isNight = mode === 'starry' || mode === 'rain';
      const isSunset = mode === 'sunset';
      const isDay = mode === 'day';
      const showStars = mode === 'starry';

      // Clouds & Birds for Day & Sunset
      cloudGroup.visible = isDay || isSunset;
      for (const sp of cloudSprites) sp.material = isSunset ? cloudMatSunset : cloudMatDay;
      birdGroup.visible = isDay || isSunset;
      birdMat.color.set(isSunset ? '#42223c' : '#f4f9ff');

      // Drifting sunlit dust (day) / glowing golden twilight motes (sunset) only — keep starry night pure!
      motes.visible = isDay || isSunset;
      moteMat.color.set(isDay ? '#fffbe6' : '#ffcb74');
      moteMat.opacity = isSunset ? 0.85 : 0.55;
      moteMat.size = isSunset ? 0.17 : 0.13;

      fineStars.pts.visible = showStars;
      brightStars.pts.visible = showStars;
      fineStars.mat.opacity = showStars ? 0.88 : 0;
      brightStars.mat.opacity = showStars ? 0.94 : 0;
      rainLines.visible = mode === 'rain';
      if (!showStars) shower.reset();

      const bulbColor = isNight ? '#ffdf9a' : isSunset ? '#ffe6ad' : '#f4ece0';
      const lightPower = isNight ? 1.85 : isSunset ? 1.15 : 0.0;
      for (const b of fairyBulbs) b.material.color.set(bulbColor);
      for (const l of fairyLights) l.intensity = lightPower;
      if (houseGlowMat) {
        houseGlowMat.color.set(isNight ? '#ffcf86' : isSunset ? '#ffd89c' : '#d8e4df');
        houseGlowMat.opacity = isNight ? 0.46 : isSunset ? 0.36 : 0.18;
      }
    }

    function update(dt, seconds, camera, reduced = false) {
      dome.rotation.y = seconds * (activeMode === 'starry' ? 0.0004 : 0.0018);

      // Drift 3D clouds & soar distant birds in Day & Sunset
      if (activeMode === 'day' || activeMode === 'sunset') {
        for (const sp of cloudSprites) {
          sp.userData.ang += sp.userData.speed * dt;
          sp.position.x = Math.sin(sp.userData.ang) * sp.userData.dist;
          sp.position.z = Math.cos(sp.userData.ang) * sp.userData.dist;
        }
        for (const b of birds) {
          const d = b.userData;
          d.x += d.speed * dt;
          if (d.x > 26) d.x = -26;
          b.position.set(d.x, d.y + Math.sin(seconds * 1.4 + d.phase) * 0.45, d.z);
          const flap = Math.sin(seconds * 5.2 + d.phase) * 0.55;
          d.lWing.rotation.z = flap;
          d.rWing.rotation.z = -flap;
        }
      }

      // Gently float luminous motes in the breeze
      if (motes.visible) {
        const attr = moteGeo.getAttribute('position');
        for (let i = 0; i < moteCount; i++) {
          const m = moteMeta[i];
          attr.array[i * 3] = m.bx + Math.sin(seconds * m.spd + m.phase) * 0.55;
          attr.array[i * 3 + 1] = m.by + Math.cos(seconds * m.spd * 0.8 + m.phase) * 0.28;
          attr.array[i * 3 + 2] = m.bz + Math.sin(seconds * m.spd * 0.6 - m.phase) * 0.45;
        }
        attr.needsUpdate = true;
      }

      if (activeMode === 'starry') {
        brightStars.mat.opacity = 0.88 + 0.10 * Math.sin(seconds * 2.2);
        fineStars.mat.opacity = 0.84 + 0.08 * Math.cos(seconds * 1.3);

        if (reduced) shower.reset();
        else shower.update(dt, camera);
      }

      if (activeMode === 'rain') {
        const attr = rainGeo.getAttribute('position');
        for (let i = 0; i < dropCount; i++) {
          const d = rainMeta[i];
          d.y -= d.speed * dt;
          d.x -= 0.55 * dt;
          if (d.y < -0.5) {
            const np = randomOutsideRainPos();
            d.x = np.x; d.z = np.z; d.y = 9.5 + Math.random() * 2;
          }
          const o = i * 6;
          attr.array[o] = d.x; attr.array[o + 1] = d.y; attr.array[o + 2] = d.z;
          attr.array[o + 3] = d.x - 0.04; attr.array[o + 4] = d.y - d.len; attr.array[o + 5] = d.z;
        }
        attr.needsUpdate = true;
      }

      if (activeMode === 'starry' || activeMode === 'rain' || activeMode === 'sunset') {
        const base = activeMode === 'sunset' ? 1.15 : 1.85;
        fairyLights.forEach((l, i) => {
          l.intensity = base + 0.12 * Math.sin(seconds * 1.9 + i * 1.7);
        });
      }
    }

    return { setMode, update, get mode() { return activeMode; } };
  }

  return { attach };
})();
