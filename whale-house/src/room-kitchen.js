// Stage 1 Luxury Kitchen Module ("奶油轻奢 × 暖木烟火厨房")
// Exports:
//  1) buildSharedCabinetBlock(opts) — shared 1:1 between living-room vista AND kitchen interior (exact same pot/cabinets/pendants!)
//  2) buildRoom(ctx) — full walkable kitchen interior with retro fridge (auto interior light + magnets),
//     living weather window, real-time Beijing wall clock, warm oak breakfast bar + steam, and wall rocker switch.
window.HouseKitchen = (() => {
  const T = THREE;

  // Shared 3D rising steam puff emitter (for Dutch oven simmer & hot breakfast coffee/tea)
  function createSteamEmitter(parent, x, y, z, count = 8, radius = 0.14) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);

    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,250,244,0.68)');
    grad.addColorStop(0.55, 'rgba(255,248,240,0.22)');
    grad.addColorStop(1, 'rgba(255,248,240,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;

    const puffs = [];
    for (let i = 0; i < count; i++) {
      const m = new T.SpriteMaterial({
        map: tex, transparent: true, opacity: 0, depthWrite: false,
      });
      const s = new T.Sprite(m);
      s.raycast = () => {};
      s.userData = {
        phase: i / count,
        driftX: (Math.sin(i * 2.3) * 0.5) * radius,
        driftZ: (Math.cos(i * 1.9) * 0.5) * radius,
        speed: 0.28 + (i % 3) * 0.06,
      };
      g.add(s);
      puffs.push(s);
    }

    let boost = 0; // 0 = gentle simmer, 1 = full billowing steam when lid is lifted
    function setBoost(v) { boost = T.MathUtils.clamp(v, 0, 1); }

    function update(time, reduced = false) {
      if (reduced) { puffs.forEach(p => { p.material.opacity = 0; }); return; }
      const rise = 0.42 + boost * 0.44;
      const baseAlpha = 0.24 + boost * 0.42;
      const baseScale = 0.14 + boost * 0.14;
      for (const s of puffs) {
        const u = s.userData;
        const t = (time * u.speed + u.phase) % 1;
        const env = Math.sin(t * Math.PI);
        s.position.set(
          u.driftX * (0.4 + t * 1.1) + Math.sin(time * 1.5 + u.phase * 6) * 0.03,
          t * rise,
          u.driftZ * (0.4 + t * 1.1)
        );
        const sc = baseScale * (0.65 + t * 1.25);
        s.scale.set(sc, sc, 1);
        s.material.opacity = env * env * baseAlpha;
      }
    }

    return { group: g, setBoost, update };
  }

  // =========================================================================
  // 1. SHARED 1:1 KITCHEN CABINET + DUTCH OVEN + PENDANT MODULE
  // Used identically by Living Room's Kitchen Vista AND the Kitchen Interior!
  // =========================================================================
  function buildSharedCabinetBlock(opts = {}) {
    const HM = window.HouseMaterials;
    const {
      carraraMat = HM ? HM.carrara(2, 2) : new T.MeshStandardMaterial({ color: '#f3f3f1', roughness: 0.25 }),
      slateMat = HM ? HM.slateMetal('#2f3542') : new T.MeshStandardMaterial({ color: '#2f3542', roughness: 0.42, metalness: 0.6 }),
      champagneMat = HM ? HM.champagneGold() : new T.MeshStandardMaterial({ color: '#d4b483', roughness: 0.3, metalness: 0.8 }),
      lacquerMat = HM ? HM.satinLacquer('#f1f2f5') : new T.MeshStandardMaterial({ color: '#f1f2f5', roughness: 0.42 }),
      includePendants = true,
      includeHood = true,
      includeSteam = false,
      lightIntensityScale = 1.0,
    } = opts;

    const g = new T.Group();
    g.name = 'SharedKitchenCabinetBlock';

    const warmOak = new T.MeshStandardMaterial({ color: '#c49d74', roughness: 0.66 });
    const oakDark = new T.MeshStandardMaterial({ color: '#a57f59', roughness: 0.72 });
    const ledMat = new T.MeshBasicMaterial({ color: '#ffe6b3', toneMapped: false });
    ledMat.userData = { onColor: '#ffe6b3', ambientColor: '#ffd48a', offColor: '#484a50' };

    // Lower cloud-white satin lacquer cabinets + recessed toe-kick + vertical door seams
    const toeKick = new T.Mesh(new T.BoxGeometry(3.80, 0.10, 0.66), slateMat);
    toeKick.position.set(0, 0.05, -1.29);
    const baseCab = new T.Mesh(new T.BoxGeometry(3.85, 0.78, 0.76), lacquerMat);
    baseCab.position.set(0, 0.49, -1.25);
    baseCab.castShadow = true; baseCab.receiveShadow = true;
    g.add(toeKick, baseCab);

    // Subtle door panel seams + champagne-gold cabinet pulls
    for (let i = -2; i <= 2; i++) {
      const pull = new T.Mesh(new T.BoxGeometry(0.18, 0.022, 0.03), champagneMat);
      pull.position.set(i * 0.72, 0.74, -0.855);
      g.add(pull);
      if (i < 2) {
        const seam = new T.Mesh(new T.BoxGeometry(0.008, 0.74, 0.01), slateMat);
        seam.position.set(i * 0.72 + 0.36, 0.49, -0.868);
        g.add(seam);
      }
    }

    // Carrara white marble countertop & seamless backsplash
    const counter = new T.Mesh(new T.BoxGeometry(3.92, 0.065, 0.82), carraraMat);
    counter.position.set(0, 0.905, -1.24);
    counter.castShadow = true; counter.receiveShadow = true;
    const backsplash = new T.Mesh(new T.BoxGeometry(3.90, 1.05, 0.04), carraraMat);
    backsplash.position.set(0, 1.46, -1.62);
    backsplash.receiveShadow = true;
    g.add(counter, backsplash);

    // Warm oak upper wall cabinets + glowing 2700K under-cabinet LED strip
    const upperCab = new T.Mesh(new T.BoxGeometry(3.85, 0.92, 0.44), warmOak);
    upperCab.position.set(0, 2.44, -1.42);
    upperCab.castShadow = true; upperCab.receiveShadow = true;
    for (let i = -1; i <= 1; i++) {
      const uSeam = new T.Mesh(new T.BoxGeometry(0.01, 0.88, 0.012), oakDark);
      uSeam.position.set(i * 0.96, 2.44, -1.196);
      g.add(uSeam);
    }
    const underLed = new T.Mesh(new T.BoxGeometry(3.62, 0.022, 0.032), ledMat);
    underLed.position.set(0, 1.965, -1.32);
    g.add(upperCab, underLed);

    // Sleek matte-slate range hood recessed neatly under upper cabinet over stove
    if (includeHood) {
      const hood = new T.Mesh(new T.BoxGeometry(1.06, 0.10, 0.56), slateMat);
      hood.position.set(0.35, 1.93, -1.34);
      const hoodGlow = new T.Mesh(new T.BoxGeometry(0.76, 0.015, 0.08), ledMat);
      hoodGlow.position.set(0.35, 1.875, -1.28);
      g.add(hood, hoodGlow);
    }

    // Recessed induction stove with subtle warm burner glow ring
    const stove = new T.Mesh(new T.BoxGeometry(0.95, 0.022, 0.56), slateMat);
    stove.position.set(0.35, 0.948, -1.22);
    stove.receiveShadow = true;
    const burnerRing = new T.Mesh(
      new T.RingGeometry(0.145, 0.175, 24),
      new T.MeshBasicMaterial({ color: '#ff7a45', transparent: true, opacity: 0.45, side: T.DoubleSide })
    );
    burnerRing.rotation.x = -Math.PI / 2;
    burnerRing.position.set(0.35, 0.962, -1.22);
    g.add(stove, burnerRing);

    // === SIGNATURE TERRACOTTA-RED DUTCH OVEN POT (EXACT 0.21m RADIUS IN BOTH VISTA & INTERIOR!) ===
    const potGroup = new T.Group();
    potGroup.position.set(0.35, 0.96, -1.22);
    g.add(potGroup);

    const potMat = new T.MeshStandardMaterial({ color: '#c46f52', roughness: 0.38, metalness: 0.08 });
    const lidMat = new T.MeshStandardMaterial({ color: '#d47f62', roughness: 0.34, metalness: 0.08 });
    const potBody = new T.Mesh(new T.CylinderGeometry(0.21, 0.185, 0.22, 24), potMat);
    potBody.position.y = 0.11;
    potBody.castShadow = true; potBody.receiveShadow = true;
    // Rich simmering tomato-stew surface visible when lid lifts!
    const soupSurface = new T.Mesh(
      new T.CircleGeometry(0.192, 22),
      new T.MeshStandardMaterial({ color: '#cf5a38', roughness: 0.24, emissive: '#5a1e0c', emissiveIntensity: 0.22 })
    );
    soupSurface.rotation.x = -Math.PI / 2;
    soupSurface.position.y = 0.195;
    // Side cast-iron loop handles
    for (const s of [-1, 1]) {
      const h = new T.Mesh(new T.TorusGeometry(0.036, 0.012, 8, 14, Math.PI), potMat);
      h.position.set(s * 0.215, 0.17, 0);
      h.rotation.z = -s * Math.PI / 2;
      potGroup.add(h);
    }
    potGroup.add(potBody, soupSurface);

    // Liftable lid assembly (restY = 0.225)
    const lidGroup = new T.Group();
    lidGroup.position.set(0, 0.225, 0);
    lidGroup.userData.restY = 0.225;
    const lidDisc = new T.Mesh(new T.CylinderGeometry(0.215, 0.215, 0.032, 24), lidMat);
    const lidDome = new T.Mesh(new T.SphereGeometry(0.18, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.35), lidMat);
    lidDome.scale.set(1.12, 0.35, 1.12);
    lidDome.position.y = 0.008;
    const knob = new T.Mesh(new T.SphereGeometry(0.028, 12, 10), champagneMat);
    knob.position.y = 0.056;
    lidGroup.add(lidDisc, lidDome, knob);
    potGroup.add(lidGroup);

    let potSteam = null;
    if (includeSteam) {
      potSteam = createSteamEmitter(potGroup, 0, 0.24, 0, 9, 0.14);
    }

    // Left counter styling: warm oak cutting board + white & sage ceramic canisters + brass utensil bar
    const board = new T.Mesh(new T.BoxGeometry(0.42, 0.026, 0.28), warmOak);
    board.position.set(-0.95, 0.952, -1.16);
    board.castShadow = true; board.receiveShadow = true;
    const jar1 = new T.Mesh(new T.CylinderGeometry(0.07, 0.075, 0.20, 18), lacquerMat);
    jar1.position.set(-1.42, 1.038, -1.28);
    jar1.castShadow = true;
    const jar1Lid = new T.Mesh(new T.CylinderGeometry(0.072, 0.072, 0.025, 18), warmOak);
    jar1Lid.position.set(-1.42, 1.148, -1.28);
    const jar2 = new T.Mesh(new T.CylinderGeometry(0.06, 0.065, 0.16, 18), new T.MeshStandardMaterial({ color: '#7ea19d', roughness: 0.36 }));
    jar2.position.set(-1.24, 1.018, -1.32);
    jar2.castShadow = true;
    const jar2Lid = new T.Mesh(new T.CylinderGeometry(0.062, 0.062, 0.022, 18), warmOak);
    jar2Lid.position.set(-1.24, 1.106, -1.32);
    // Champagne-gold wall utensil rail
    const rail = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, 0.88, 10), champagneMat);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(-0.95, 1.56, -1.56);
    g.add(board, jar1, jar1Lid, jar2, jar2Lid, rail);

    // Pair of warm opal-white glass globe pendant lights (exact match in vista & interior!)
    const shades = [];
    if (includePendants) {
      const globeMat = new T.MeshStandardMaterial({
        color: '#fff8ec', emissive: '#ffdf9e', emissiveIntensity: 0.56, roughness: 0.26,
      });
      globeMat.userData = { role: 'main', baseEmissive: 0.58 };
      shades.push(globeMat);
      for (const px of [-0.75, 0.75]) {
        const canopy = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 0.03, 14), champagneMat);
        canopy.position.set(px, 3.50, -0.35);
        const cord = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.92, 8), slateMat);
        cord.position.set(px, 3.05, -0.35);
        const collar = new T.Mesh(new T.CylinderGeometry(0.036, 0.044, 0.055, 12), champagneMat);
        collar.position.set(px, 2.66, -0.35);
        const globe = new T.Mesh(new T.SphereGeometry(0.135, 18, 14), globeMat);
        globe.position.set(px, 2.54, -0.35);
        g.add(canopy, cord, collar, globe);
      }
    }

    // Soft warm culinary glow under cabinets
    const kLight = new T.PointLight('#ffe0a8', 0.45 * lightIntensityScale, 5.6, 1.65);
    kLight.position.set(0, 2.18, -0.65);
    kLight.userData = {
      role: 'strip',
      dayIntensity: 0.26 * lightIntensityScale,
      nightIntensity: 0.95 * lightIntensityScale,
    };
    g.add(kLight);

    return {
      group: g,
      light: kLight,
      ledStrip: ledMat,
      shades,
      potGroup,
      lidGroup,
      potSteam,
      burnerRing,
    };
  }

  // Real-time Beijing wall clock (Asia/Shanghai hands move accurately!)
  function createBeijingWallClock(parent, x, y, z, rotY = 0, champagneMat, slateMat) {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    parent.add(g);

    const oakRing = new T.Mesh(new T.CylinderGeometry(0.24, 0.24, 0.055, 32), new T.MeshStandardMaterial({ color: '#b78d62', roughness: 0.62 }));
    oakRing.rotation.x = Math.PI / 2;
    const dial = new T.Mesh(new T.CylinderGeometry(0.21, 0.21, 0.06, 32), new T.MeshStandardMaterial({ color: '#f7f4ec', roughness: 0.72 }));
    dial.rotation.x = Math.PI / 2;
    g.add(oakRing, dial);

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const major = i % 3 === 0;
      const tick = new T.Mesh(new T.BoxGeometry(major ? 0.014 : 0.008, major ? 0.036 : 0.022, 0.008), major ? champagneMat : slateMat);
      tick.position.set(Math.sin(a) * 0.17, Math.cos(a) * 0.17, 0.033);
      tick.rotation.z = -a;
      g.add(tick);
    }

    const hourPivot = new T.Group(); hourPivot.position.z = 0.038;
    const hourHand = new T.Mesh(new T.BoxGeometry(0.015, 0.11, 0.006), slateMat);
    hourHand.position.y = 0.045;
    hourPivot.add(hourHand);

    const minPivot = new T.Group(); minPivot.position.z = 0.043;
    const minHand = new T.Mesh(new T.BoxGeometry(0.010, 0.155, 0.006), slateMat);
    minHand.position.y = 0.068;
    minPivot.add(minHand);

    const secPivot = new T.Group(); secPivot.position.z = 0.048;
    const secHand = new T.Mesh(new T.BoxGeometry(0.005, 0.175, 0.004), new T.MeshStandardMaterial({ color: '#c46f52', roughness: 0.4 }));
    secHand.position.y = 0.072;
    secPivot.add(secHand);

    const cap = new T.Mesh(new T.SphereGeometry(0.014, 10, 8), champagneMat);
    cap.position.z = 0.051;
    g.add(hourPivot, minPivot, secPivot, cap);

    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    });
    let lastSec = -1;

    function update() {
      const now = new Date();
      const s = now.getSeconds();
      if (s === lastSec) return;
      lastSec = s;
      const parts = fmt.format(now).split(':').map(Number);
      const [hh, mm, ss] = parts;
      secPivot.rotation.z = -(ss / 60) * Math.PI * 2;
      minPivot.rotation.z = -((mm + ss / 60) / 60) * Math.PI * 2;
      hourPivot.rotation.z = -(((hh % 12) + mm / 60) / 12) * Math.PI * 2;
    }

    update();
    return { group: g, update };
  }



  // =========================================================================
  // 2. FULL STAGE 1 LUXURY KITCHEN INTERIOR
  // =========================================================================
  function buildRoom(ctx) {
    const { root, object, decor, cs, lamps, ledStrips, shades, kitchenPreview, eastFace } = ctx;
    const HM = window.HouseMaterials;
    const carrara = HM ? HM.carrara(2, 2) : new T.MeshStandardMaterial({ color: '#f3f3f1', roughness: 0.25 });
    const slate = HM ? HM.slateMetal('#2f3542') : new T.MeshStandardMaterial({ color: '#2f3542', roughness: 0.42, metalness: 0.6 });
    const champagne = HM ? HM.champagneGold() : new T.MeshStandardMaterial({ color: '#d4b483', roughness: 0.3, metalness: 0.8 });
    const lacquer = HM ? HM.satinLacquer('#f1f2f5') : new T.MeshStandardMaterial({ color: '#f1f2f5', roughness: 0.42 });
    const warmOak = new T.MeshStandardMaterial({ color: '#c49d74', roughness: 0.66 });
    const plaster = HM ? HM.plasterWall('#f3f1ec') : new T.MeshStandardMaterial({ color: '#f3f1ec', roughness: 0.86 });



    // Warm cream & muted terracotta woven kitchen runner mat right in front of the main counter
    const rugMat = HM ? HM.boucle('#ebe3d6') : new T.MeshStandardMaterial({ color: '#ebe3d6', roughness: 0.92 });
    const runner = new T.Mesh(new T.BoxGeometry(3.2, 0.022, 1.02), rugMat);
    runner.position.set(-0.25, 0.036, -1.86);
    runner.receiveShadow = true;
    const stripeMat = new T.MeshStandardMaterial({ color: '#c47b60', roughness: 0.90 });
    for (const sx of [-1.32, 1.32]) {
      const st = new T.Mesh(new T.BoxGeometry(0.14, 0.025, 0.96), stripeMat);
      st.position.set(-0.25 + sx, 0.038, -1.86);
      root.add(st);
    }
    root.add(runner);

    // 2. NORTH MAIN COUNTER: EXACT 1:1 SHARED CABINET BLOCK (matches what you see through the living-room glass door!)
    // Placed against north wall z = -3.92 (shared block's backsplash sits at local z = -1.62 -> z = -2.26 puts backsplash flush at -3.88!)
    const shared = buildSharedCabinetBlock({
      carraraMat: carrara,
      slateMat: slate,
      champagneMat: champagne,
      lacquerMat: lacquer,
      includePendants: true,
      includeHood: true,
      includeSteam: true,
      lightIntensityScale: 1.35,
    });
    shared.group.position.set(-0.25, 0, -2.26);
    root.add(shared.group);
    lamps.push(shared.light);
    ledStrips.push(shared.ledStrip);
    shades.push(...shared.shades);

    // Sink extension on the far left of the north wall (seamlessly continuing the same white/Carrara/oak counter!)
    const sinkExt = new T.Group();
    sinkExt.position.set(-3.12, 0, -3.50);
    root.add(sinkExt);
    const extBase = new T.Mesh(new T.BoxGeometry(1.88, 0.78, 0.76), lacquer);
    extBase.position.set(0, 0.49, 0);
    extBase.castShadow = true; extBase.receiveShadow = true;
    const extToe = new T.Mesh(new T.BoxGeometry(1.86, 0.10, 0.66), slate);
    extToe.position.set(0, 0.05, -0.04);
    const extTop = new T.Mesh(new T.BoxGeometry(1.90, 0.065, 0.82), carrara);
    extTop.position.set(0, 0.905, 0.01);
    const extBack = new T.Mesh(new T.BoxGeometry(1.88, 1.05, 0.04), carrara);
    extBack.position.set(0, 1.46, -0.37);
    // Stainless recessed sink basin + arched champagne-gold faucet
    const sinkBasin = new T.Mesh(new T.BoxGeometry(0.74, 0.03, 0.46), new T.MeshStandardMaterial({ color: '#bcc4cc', metalness: 0.75, roughness: 0.25 }));
    sinkBasin.position.set(0.08, 0.935, 0.02);
    const faucetStem = new T.Mesh(new T.CylinderGeometry(0.016, 0.018, 0.26, 12), champagne);
    faucetStem.position.set(0.08, 1.07, -0.22);
    const faucetArch = new T.Mesh(new T.TorusGeometry(0.095, 0.014, 10, 18, Math.PI), champagne);
    faucetArch.position.set(0.08, 1.20, -0.125);
    faucetArch.rotation.y = Math.PI / 2;
    // Open oak spice shelf above sink
    const spiceShelf = new T.Mesh(new T.BoxGeometry(1.56, 0.045, 0.24), warmOak);
    spiceShelf.position.set(0.02, 2.02, -0.26);
    spiceShelf.castShadow = true;
    for (let i = 0; i < 4; i++) {
      const spice = new T.Mesh(
        new T.CylinderGeometry(0.042, 0.044, 0.13 + (i % 2) * 0.03, 14),
        new T.MeshStandardMaterial({ color: ['#e8d4b0', '#c77a58', '#7d9b85', '#f2efe8'][i], roughness: 0.42 })
      );
      spice.position.set(-0.48 + i * 0.26, 2.11, -0.25);
      sinkExt.add(spice);
    }
    sinkExt.add(extBase, extToe, extTop, extBack, sinkBasin, faucetStem, faucetArch, spiceShelf);

    // Register interactive stove / Dutch oven target (`stove`)
    const potWorldPos = [-0.25 + 0.35, 1.15, -2.26 - 1.22]; // [0.10, 1.15, -3.48]
    shared.group.userData.lid = shared.lidGroup;
    shared.group.userData.potSteam = shared.potSteam;
    shared.group.userData.kitchenStove = true;
    object('stove', shared.group, -0.25, -3.50, 3.95, 0.88, [0.10, -2.08], potWorldPos);
    decor(-3.12, -3.50, 1.92, 0.88);
    cs(-1.20, -3.50, 5.95, 0.92, { opacity: 0.34, y: 0.032 });

    // 3. EAST WALL: RETRO CREAM-MIST DOUBLE-DOOR FRIDGE (opens door + auto interior LED + 12 colorful city magnets!)
    const fridgeWrap = new T.Group();
    fridgeWrap.position.set(3.45, 0, -2.70);
    fridgeWrap.rotation.y = -0.28; // angled subtly inward so magnets & open interior look super inviting
    root.add(fridgeWrap);

    const fridgeBodyMat = HM ? HM.satinLacquer('#dfe8e6') : new T.MeshStandardMaterial({ color: '#dfe8e6', roughness: 0.28, metalness: 0.06 });
    const fridgeInteriorMat = new T.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.55 });
    // Outer shell (hollowed upper cavity so opening the door reveals lit stocked shelves!)
    const fBack = new T.Mesh(new T.BoxGeometry(1.16, 2.18, 0.14), fridgeBodyMat);
    fBack.position.set(0, 1.09, -0.34);
    const fLeft = new T.Mesh(new T.BoxGeometry(0.10, 2.18, 0.82), fridgeBodyMat);
    fLeft.position.set(-0.53, 1.09, 0);
    const fRight = new T.Mesh(new T.BoxGeometry(0.10, 2.18, 0.82), fridgeBodyMat);
    fRight.position.set(0.53, 1.09, 0);
    const fTop = new T.Mesh(new T.BoxGeometry(1.16, 0.12, 0.82), fridgeBodyMat);
    fTop.position.set(0, 2.12, 0);
    const fFreezer = new T.Mesh(new T.BoxGeometry(1.14, 0.78, 0.80), fridgeBodyMat);
    fFreezer.position.set(0, 0.39, 0.01);
    fFreezer.castShadow = true; fFreezer.receiveShadow = true;
    const fBackWall = new T.Mesh(new T.BoxGeometry(0.98, 1.24, 0.04), fridgeInteriorMat);
    fBackWall.position.set(0, 1.44, -0.26);
    const fFreezerHandle = new T.Mesh(new T.BoxGeometry(0.42, 0.036, 0.055), champagne);
    fFreezerHandle.position.set(0, 0.66, 0.44);
    fridgeWrap.add(fBack, fLeft, fRight, fTop, fFreezer, fBackWall, fFreezerHandle);

    // Interior glass shelves + stocked treats (visible when fridge opens!)
    const shelfGlass = HM ? HM.archGlass('#e2f3ff', 0.26) : new T.MeshStandardMaterial({ color: '#dff0ff', transparent: true, opacity: 0.35 });
    for (const sy of [1.08, 1.46, 1.80]) {
      const sh = new T.Mesh(new T.BoxGeometry(0.94, 0.025, 0.56), shelfGlass);
      sh.position.set(0, sy, 0.02);
      fridgeWrap.add(sh);
    }
    // Stocked interior props: milk carton, cold-brew bottles, fresh citrus bowl, yogurt cups
    const milk = new T.Mesh(new T.BoxGeometry(0.13, 0.26, 0.13), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 }));
    milk.position.set(-0.28, 1.22, 0.02);
    const milkStripe = new T.Mesh(new T.BoxGeometry(0.134, 0.08, 0.134), new T.MeshStandardMaterial({ color: '#5b8ec2', roughness: 0.5 }));
    milkStripe.position.set(-0.28, 1.25, 0.02);
    const brew1 = new T.Mesh(new T.CylinderGeometry(0.045, 0.048, 0.24, 14), new T.MeshStandardMaterial({ color: '#6b4228', roughness: 0.22 }));
    brew1.position.set(0.24, 1.21, -0.02);
    const brew2 = new T.Mesh(new T.CylinderGeometry(0.042, 0.045, 0.22, 14), new T.MeshStandardMaterial({ color: '#8ab89f', roughness: 0.24 }));
    brew2.position.set(0.36, 1.20, 0.05);
    const fruitBowl = new T.Mesh(new T.CylinderGeometry(0.17, 0.11, 0.09, 18), lacquer);
    fruitBowl.position.set(-0.02, 1.52, 0.02);
    for (let i = 0; i < 4; i++) {
      const f = new T.Mesh(new T.SphereGeometry(0.048, 12, 10), new T.MeshStandardMaterial({ color: ['#ef8a4c', '#e65a52', '#f2c95c', '#88b35d'][i], roughness: 0.45 }));
      f.position.set(-0.08 + i * 0.055, 1.59, 0.02 + (i % 2) * 0.04);
      fridgeWrap.add(f);
    }
    const yogurt = new T.Mesh(new T.CylinderGeometry(0.06, 0.05, 0.11, 14), new T.MeshStandardMaterial({ color: '#f7dce0', roughness: 0.35 }));
    yogurt.position.set(-0.26, 1.87, 0.05);
    fridgeWrap.add(milk, milkStripe, brew1, brew2, fruitBowl, yogurt);

    // Automatic interior fridge light (turns ON smoothly when door opens!)
    const fridgeLight = new T.PointLight('#eef8ff', 0.0, 2.8, 1.6);
    fridgeLight.position.set(0, 1.94, 0.05);
    const fridgeLedBar = new T.Mesh(
      new T.BoxGeometry(0.68, 0.022, 0.05),
      new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.05 })
    );
    fridgeLedBar.position.set(0, 2.04, 0.04);
    fridgeWrap.add(fridgeLight, fridgeLedBar);

    // Hinged upper fridge door (pivots on right hinge x = +0.57 so it swings open smoothly toward the right wall)
    const fridgeDoorPivot = new T.Group();
    fridgeDoorPivot.position.set(0.56, 1.44, 0.41);
    fridgeWrap.add(fridgeDoorPivot);
    const doorSlab = new T.Mesh(new T.BoxGeometry(1.14, 1.28, 0.08), fridgeBodyMat);
    doorSlab.position.set(-0.56, 0, 0);
    doorSlab.castShadow = true; doorSlab.receiveShadow = true;
    const doorHandle = new T.Mesh(new T.BoxGeometry(0.04, 0.38, 0.055), champagne);
    doorHandle.position.set(-1.02, -0.18, 0.065);
    fridgeDoorPivot.add(doorSlab, doorHandle);

    // 12 colorful 3D city magnets & polaroid notes across the fridge door!
    const magnetColors = ['#e67e66', '#6da4c4', '#e8c468', '#7ba88b', '#b789b8', '#f5efe2', '#d96b6b', '#5d8ca8', '#e3a668', '#89b59f', '#f4d984', '#6d7fa8'];
    for (let i = 0; i < 12; i++) {
      const col = i % 3, row = Math.floor(i / 3);
      const mx = -0.86 + col * 0.28 + ((i * 17) % 7 - 3) * 0.015;
      const my = 0.42 - row * 0.25 + ((i * 11) % 5 - 2) * 0.012;
      const isNote = i % 4 === 1;
      const mag = new T.Mesh(
        isNote ? new T.BoxGeometry(0.14, 0.16, 0.014) : new T.CylinderGeometry(0.042, 0.042, 0.018, 14),
        new T.MeshStandardMaterial({ color: magnetColors[i], roughness: 0.45 })
      );
      if (!isNote) mag.rotation.x = Math.PI / 2;
      else mag.rotation.z = ((i % 3) - 1) * 0.12;
      mag.position.set(mx, my, 0.048);
      fridgeDoorPivot.add(mag);
    }

    fridgeWrap.userData.fridgeDoor = fridgeDoorPivot;
    fridgeWrap.userData.fridgeLight = fridgeLight;
    fridgeWrap.userData.fridgeLedBar = fridgeLedBar;
    object('fridge', fridgeWrap, 3.45, -2.70, 1.38, 1.15, [2.42, -1.60], [3.45, 1.48, -2.70]);
    cs(3.45, -2.70, 1.28, 0.96, { opacity: 0.34, rotationY: -0.28 });

    // 4. WEST WALL: LIVING WEATHER WINDOW + REAL-TIME BEIJING WALL CLOCK + WARM OAK BREAKFAST BAR (`bar`)
    const livingWindow = window.HouseWeather
      ? window.HouseWeather.createLivingWindow(root, {
          x: -4.90, y: 2.08, z: 0.45,
          w: 2.25, h: 1.48,
          rotY: Math.PI / 2,
          frameColor: '#2f3542',
          curtain: true,
          curtainColor: '#f6f2e9',
          sunDust: true,
        })
      : null;
    const windowLight = new T.PointLight('#fff0d6', 0, 5.2, 2);
    windowLight.position.set(-4.53, 2.04, 0.45);
    windowLight.userData = { role: 'kitchenWindow' };
    if (livingWindow) {
      root.add(windowLight);
      lamps.push(windowLight);
    }

    // Real-time Beijing wall clock mounted cleanly on the east wall above the walkway
    const wallClock = createBeijingWallClock(root, eastFace - 0.04, 2.38, 0.55, -Math.PI / 2, champagne, slate);

    // Warm Oak & Carrara Breakfast Bar + Coffee Steam + "今日吃什么" Stand
    const barWrap = new T.Group();
    barWrap.position.set(-3.72, 0, 0.45);
    root.add(barWrap);

    const barTop = new T.Mesh(new T.BoxGeometry(0.86, 0.06, 2.08), carrara);
    barTop.position.set(0, 0.96, 0);
    barTop.castShadow = true; barTop.receiveShadow = true;
    const barApron = new T.Mesh(new T.BoxGeometry(0.76, 0.10, 1.96), warmOak);
    barApron.position.set(0, 0.88, 0);
    barWrap.add(barTop, barApron);
    for (const lx of [-0.34, 0.34]) {
      for (const lz of [-0.90, 0.90]) {
        const leg = new T.Mesh(new T.CylinderGeometry(0.026, 0.022, 0.88, 12), warmOak);
        leg.position.set(lx, 0.44, lz);
        leg.castShadow = true;
        barWrap.add(leg);
      }
    }
    for(const [x,z,type] of [[-.22,.62,'rosemary'],[.06,.72,'basil'],[.22,.51,'basil']]){
      ctx.flora(type,{parent:barWrap,x,y:.99,z,scale:1.12});
    }
    // Pour-over copper coffee kettle + steaming ceramic mug + toast plate + wooden menu stand
    const kettle = new T.Mesh(new T.CylinderGeometry(0.065, 0.088, 0.18, 18), champagne);
    kettle.position.set(-0.08, 1.08, -0.45);
    kettle.castShadow = true;
    const mug = new T.Mesh(new T.CylinderGeometry(0.052, 0.048, 0.105, 16), new T.MeshStandardMaterial({ color: '#f7f4ec', roughness: 0.32 }));
    mug.position.set(0.14, 1.045, -0.22);
    const coffeeTop = new T.Mesh(new T.CircleGeometry(0.044, 14), new T.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.25 }));
    coffeeTop.rotation.x = -Math.PI / 2;
    coffeeTop.position.set(0.14, 1.095, -0.22);
    const toastPlate = new T.Mesh(new T.CylinderGeometry(0.145, 0.12, 0.022, 20), lacquer);
    toastPlate.position.set(0.06, 1.00, 0.24);
    const toast = new T.Mesh(new T.BoxGeometry(0.13, 0.032, 0.13), new T.MeshStandardMaterial({ color: '#d7a15d', roughness: 0.78 }));
    toast.position.set(0.06, 1.028, 0.24);
    toast.rotation.y = 0.22;
    const butter = new T.Mesh(new T.BoxGeometry(0.04, 0.016, 0.04), new T.MeshStandardMaterial({ color: '#f7e188', roughness: 0.4 }));
    butter.position.set(0.06, 1.05, 0.24);
    // Cute wooden "今日吃什么" menu easel
    const menuStand = new T.Mesh(new T.BoxGeometry(0.025, 0.24, 0.18), warmOak);
    menuStand.position.set(-0.14, 1.10, 0.64);
    menuStand.rotation.z = -0.18;
    const menuCard = new T.Mesh(new T.BoxGeometry(0.008, 0.20, 0.15), new T.MeshStandardMaterial({ color: '#fff9ed', roughness: 0.75 }));
    menuCard.position.set(-0.125, 1.10, 0.64);
    menuCard.rotation.z = -0.18;
    barWrap.add(kettle, mug, coffeeTop, toastPlate, toast, butter, menuStand, menuCard);

    // Rising gentle steam above the hot morning coffee mug!
    const coffeeSteam = createSteamEmitter(barWrap, 0.14, 1.11, -0.22, 5, 0.06);

    // Pair of warm oak & bouclé bar stools tucked neatly beside the breakfast bar
    for (const sz of [-0.46, 0.46]) {
      const stool = new T.Group();
      stool.position.set(-2.96, 0, 0.45 + sz);
      const seat = new T.Mesh(new T.CylinderGeometry(0.19, 0.18, 0.08, 20), rugMat);
      seat.position.y = 0.64;
      seat.castShadow = true;
      stool.add(seat);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const sl = new T.Mesh(new T.CylinderGeometry(0.016, 0.014, 0.64, 8), warmOak);
        sl.position.set(Math.cos(a) * 0.13, 0.31, Math.sin(a) * 0.13);
        stool.add(sl);
      }
      root.add(stool);
      cs(-2.96, 0.45 + sz, 0.42, 0.42, { shape: 'round', opacity: 0.22 });
    }

    object('bar', barWrap, -3.50, 0.45, 1.38, 2.25, [-2.05, 0.45], [-3.50, 1.12, 0.45]);
    cs(-3.72, 0.45, 0.94, 2.15, { opacity: 0.30 });

    // 5. UNIFIED ARCHITECTURAL WALL ROCKER LIGHT SWITCH right beside the living-room sliding door!
    let wallSwitch = null;
    if (!kitchenPreview && window.HouseLivingLuxury?.buildWallSwitch) {
      wallSwitch = window.HouseLivingLuxury.buildWallSwitch(root, {
        x: 4.72, y: 1.36, z: 3.88, angle: Math.PI,
      });
      wallSwitch.obj.userData.isSwitch = true;
      object('lightSwitch', wallSwitch.obj, 4.72, 3.82, 0.42, 0.24, [4.12, 2.90], [4.72, 1.38, 3.82]);
    }
    if (!kitchenPreview && window.HouseStickers?.attach3D) {
      window.HouseStickers.attach3D({
        root, id: 'kitchen', x: -3.52, y: 0.99, z: 1.25,
        approach: [-2.24, 1.25], object,
      });
    }

    // Main warm ceiling fill light + pendant pool light
    const mainLamp = new T.PointLight('#fff0d6', 2.4, 14, 1.45);
    mainLamp.position.set(-0.25, 3.35, -0.80);
    mainLamp.userData = { role: 'main', dayIntensity: 0.65, nightIntensity: 2.95 };
    lamps.push(mainLamp);
    root.add(mainLamp);

    const barLamp = new T.PointLight('#ffe2b4', 1.1, 8, 1.6);
    barLamp.position.set(-3.15, 2.65, 0.45);
    barLamp.userData = { role: 'sconce', dayIntensity: 0.25, nightIntensity: 1.55 };
    lamps.push(barLamp);
    root.add(barLamp);

    // Controller returned for scene.js per-frame life & weather updates
    const kitchenCtrl = {
      shared,
      wallSwitch,
      livingWindow,
      wallClock,
      potSteam: shared.potSteam,
      coffeeSteam,
      stovePos: potWorldPos,
      setWeather(weather) {
        if (!livingWindow) return;
        livingWindow.setWeather(weather);
        const palette = window.HouseWeather.getInteriorPalette(weather, true);
        windowLight.color.set(palette.windowFillColor);
        windowLight.userData.dayIntensity = windowLight.userData.nightIntensity = palette.windowFillIntensity * 2.4;
      },
      update(time, dt, reduced = false) {
        wallClock?.update();
        livingWindow?.update(time, dt, reduced);
        shared.potSteam?.update(time, reduced);
        coffeeSteam?.update(time, reduced);
        if (!kitchenPreview) window.HouseStickers?.update3D(root, time, reduced);
      },
    };

    return kitchenCtrl;
  }

  return { buildSharedCabinetBlock, buildRoom, createSteamEmitter };
})();
