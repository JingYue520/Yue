// Procedural HDR indoor environment maps (PMREM) + material env-intensity registry.
// 100% offline / file:// safe: uses PMREMGenerator.fromScene with HDR linear panels,
// zero external HDRI/WASM fetches, zero per-frame allocations, and strict character IBL isolation.
window.HouseEnvironment = (() => {
  const T = THREE;
  const presets = new Map();
  let initialized = false;
  let currentKey = '';

  function addPanel(scene, x, y, z, w, h, d, r, g, b, geos, mats) {
    const geo = new T.BoxGeometry(w, h, d);
    const mat = new T.MeshBasicMaterial();
    mat.color.setRGB(r, g, b);
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    scene.add(m);
    geos.push(geo);
    mats.push(mat);
    return m;
  }

  function addBackSideShell(scene, w, h, d, r, g, b, geos, mats) {
    const geo = new T.BoxGeometry(w, h, d);
    const mat = new T.MeshBasicMaterial({ side: T.BackSide });
    mat.color.setRGB(r, g, b);
    const m = new T.Mesh(geo, mat);
    scene.add(m);
    geos.push(geo);
    mats.push(mat);
    return m;
  }

  function bakePreset(pmrem, buildFn) {
    const envScene = new T.Scene();
    const geos = [], mats = [];
    buildFn(envScene, geos, mats);
    const rt = pmrem.fromScene(envScene, 0.04);
    geos.forEach(g => g.dispose());
    mats.forEach(m => m.dispose());
    return rt.texture;
  }

  function init(renderer) {
    if (initialized || !renderer || typeof renderer.compile !== 'function' || !T.PMREMGenerator) return;
    initialized = true;
    const pmrem = new T.PMREMGenerator(renderer);
    pmrem.compileCubemapShader();

    // 1. Modern Cloud-White Loft — Crisp Daylight (architectural east balcony window + soft skylight bounce)
    presets.set('loft-day', bakePreset(pmrem, (s, g, m) => {
      addBackSideShell(s, 18, 10, 14, 0.72, 0.75, 0.80, g, m);
      // Soft bright ceiling & microcement floor bounce
      addPanel(s, 0, 4.9, 0, 17, 0.1, 13, 1.18, 1.22, 1.30, g, m);
      addPanel(s, 0, -4.9, 0, 17, 0.1, 13, 0.56, 0.58, 0.62, g, m);
      // Tall HDR East balcony glass window (casts crisp rectangular highlights on marble & metal)
      addPanel(s, 8.8, 0.4, 0.5, 0.15, 5.2, 6.2, 5.6, 5.5, 5.3, g, m);
      // Secondary soft skylight strip & mezzanine cove reflection
      addPanel(s, -2.5, 4.7, 0.0, 4.5, 0.12, 8.0, 2.2, 2.28, 2.40, g, m);
      addPanel(s, 0.5, 1.8, -6.7, 5.2, 0.18, 0.15, 2.1, 1.95, 1.68, g, m);
      // Subtle warm interior fill from South gallery wall
      addPanel(s, 2.0, 0.8, 6.8, 6.0, 3.0, 0.15, 1.35, 1.32, 1.28, g, m);
    }));

    // 2. Modern Loft — Golden Hour / Dusk (warm amber east window + warm interior glow)
    presets.set('loft-dusk', bakePreset(pmrem, (s, g, m) => {
      addBackSideShell(s, 18, 10, 14, 0.42, 0.44, 0.52, g, m);
      addPanel(s, 0, 4.9, 0, 17, 0.1, 13, 0.62, 0.66, 0.84, g, m);
      addPanel(s, 0, -4.9, 0, 17, 0.1, 13, 0.34, 0.33, 0.36, g, m);
      // Golden sunset balcony window
      addPanel(s, 8.8, 0.2, 0.5, 0.15, 4.8, 5.8, 6.2, 3.7, 2.0, g, m);
      // Warm overhead chandelier & cove light reflections
      addPanel(s, 2.8, 4.6, 1.0, 2.6, 0.18, 2.6, 4.4, 3.4, 2.2, g, m);
      addPanel(s, -4.2, 3.8, 0.6, 2.0, 0.16, 2.0, 3.8, 2.9, 1.8, g, m);
      addPanel(s, 0.5, 1.6, -6.7, 5.0, 0.18, 0.15, 3.0, 2.3, 1.5, g, m);
    }));

    // 3. Modern Loft — Cozy Night (deep indigo night window + crisp warm specular HDR lightboxes for metal/crystal)
    presets.set('loft-night', bakePreset(pmrem, (s, g, m) => {
      addBackSideShell(s, 18, 10, 14, 0.16, 0.19, 0.25, g, m);
      addPanel(s, 0, 4.9, 0, 17, 0.1, 13, 0.22, 0.24, 0.32, g, m);
      addPanel(s, 0, -4.9, 0, 17, 0.1, 13, 0.15, 0.16, 0.20, g, m);
      // Cool moonlit night window
      addPanel(s, 8.8, 0.4, 0.5, 0.15, 4.8, 5.8, 0.32, 0.52, 1.15, g, m);
      // Crisp warm HDR specular clusters (gives champagne gold, marble & crystal facets sparkling night reflections)
      addPanel(s, 2.8, 4.5, 1.0, 2.0, 0.16, 2.0, 8.2, 6.8, 4.6, g, m);
      addPanel(s, -4.5, 3.4, 0.5, 1.6, 0.16, 1.6, 5.4, 4.3, 2.8, g, m);
      addPanel(s, 0.0, 2.2, 0.5, 0.16, 0.18, 8.0, 4.6, 3.7, 2.5, g, m);
      addPanel(s, 3.2, 1.2, 6.7, 0.9, 0.9, 0.15, 4.2, 3.3, 2.1, g, m);
      addPanel(s, -3.5, 1.2, 6.7, 0.9, 0.9, 0.15, 4.0, 3.1, 2.0, g, m);
      addPanel(s, 2.5, 0.8, -6.7, 4.2, 0.18, 0.15, 3.4, 2.8, 2.0, g, m);
    }));

    // 4. Warm Timber & Cozy Rooms (bedroom, study, mahjong, kitchen, bath, balcony)
    presets.set('warm-room', bakePreset(pmrem, (s, g, m) => {
      addBackSideShell(s, 16, 9, 12, 0.64, 0.58, 0.50, g, m);
      addPanel(s, 0, 4.4, 0, 15, 0.1, 11, 1.05, 0.98, 0.88, g, m);
      addPanel(s, 0, -4.4, 0, 15, 0.1, 11, 0.52, 0.44, 0.36, g, m);
      addPanel(s, 0, 0.6, -5.8, 5.0, 3.2, 0.15, 3.8, 3.5, 3.0, g, m);
      addPanel(s, -3.0, 2.4, 3.0, 2.4, 0.18, 2.4, 2.6, 2.1, 1.5, g, m);
    }));

    pmrem.dispose();
  }

  function inferBaseEnv(mat) {
    if (mat.userData && typeof mat.userData.baseEnv === 'number') return mat.userData.baseEnv;
    const metal = mat.metalness ?? 0;
    const rough = mat.roughness ?? 0.84;
    if (mat.transparent && rough < 0.25) return 1.45;
    if (metal >= 0.5) return 1.05;
    if (rough <= 0.35) return 0.92;
    if (rough <= 0.65) return 0.58;
    return 0.34;
  }

  function collectInto(targetArr, seen, node) {
    if (!node) return;
    node.traverse(child => {
      if (!child.isMesh || !child.material) return;
      const list = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of list) {
        if (!mat || seen.has(mat)) continue;
        if (!mat.isMeshStandardMaterial && !mat.isMeshPhysicalMaterial) continue;
        if (mat.userData?.isCharacter) continue;
        seen.add(mat);
        mat.userData = mat.userData || {};
        if (typeof mat.userData.baseEnv !== 'number') {
          mat.userData.baseEnv = inferBaseEnv(mat);
        }
        targetArr.push(mat);
      }
    });
  }

  function collectMaterials(roomRoot) {
    if (!roomRoot) return [];
    const seen = new Set();
    const list = [];
    collectInto(list, seen, roomRoot);
    roomRoot.userData = roomRoot.userData || {};
    roomRoot.userData.pbrMaterials = list;
    roomRoot.userData._pbrMatSet = seen;
    return list;
  }

  // Call this when an async GLB furniture model mounts into an already-built room!
  function registerFurniture(roomRoot, furnitureObj, envScale = 1) {
    if (!roomRoot || !furnitureObj) return;
    roomRoot.userData = roomRoot.userData || {};
    const list = roomRoot.userData.pbrMaterials || (roomRoot.userData.pbrMaterials = []);
    const seen = roomRoot.userData._pbrMatSet || (roomRoot.userData._pbrMatSet = new Set(list));
    const before = list.length;
    collectInto(list, seen, furnitureObj);
    for (let i = before; i < list.length; i++) {
      const mat = list[i];
      mat.envMapIntensity = mat.userData.baseEnv * envScale;
    }
  }

  // Airtight IBL isolation for Tripo anime characters (preserves exact anime skin tone & cobalt hair!)
  function protectCharacter(actor, defaultEnv = 0.06) {
    if (!actor) return;
    actor.traverse(child => {
      if (!child.isMesh || !child.material) return;
      const list = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of list) {
        if (!mat) continue;
        mat.userData = mat.userData || {};
        mat.userData.isCharacter = true;
        if (mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial) {
          const target = typeof mat.userData.characterEnvIntensity === 'number'
            ? mat.userData.characterEnvIntensity
            : defaultEnv;
          mat.envMapIntensity = target;
        }
      }
    });
  }

  function apply(scene, renderer, roomRoot, opts = {}) {
    if (!initialized && renderer) init(renderer);
    const {
      roomId = 'living',
      sunFactor = 1,       // 0 (night) .. 1 (day)
      balconySky = null,   // 'day' | 'sunset' | 'starry' | 'rain'
      lightSwitch = 'on',  // 'on' | 'ambient' | 'off' (hook for Phase 2 light controller)
    } = opts;

    const isLoft = roomId === 'living' || roomId === 'gallery';
    let presetKey = 'warm-room';
    if (isLoft) {
      presetKey = sunFactor > 0.62 ? 'loft-day' : sunFactor > 0.22 ? 'loft-dusk' : 'loft-night';
    } else if (roomId === 'balcony' && balconySky) {
      presetKey = balconySky === 'day' ? 'loft-day' : balconySky === 'sunset' ? 'loft-dusk' : 'loft-night';
    }

    const envTex = presets.get(presetKey) || null;
    if (scene && currentKey !== presetKey) {
      scene.environment = envTex;
      currentKey = presetKey;
    }

    // Calibrated reflection intensity scale for smooth day/night & light-switch transitions
    const switchMult = lightSwitch === 'off' ? 0.36 : lightSwitch === 'ambient' ? 0.68 : 1.0;
    let envScale;
    if (roomId === 'balcony' && balconySky) {
      envScale = balconySky === 'day' ? 0.95 : balconySky === 'sunset' ? 0.78 : 0.42;
    } else if (isLoft) {
      envScale = T.MathUtils.lerp(0.58, 1.0, sunFactor) * switchMult;
    } else {
      envScale = T.MathUtils.lerp(0.45, 0.85, sunFactor) * switchMult;
    }

    if (roomRoot) {
      if (!roomRoot.userData?.pbrMaterials) collectMaterials(roomRoot);
      const mats = roomRoot.userData.pbrMaterials;
      for (let i = 0; i < mats.length; i++) {
        const m = mats[i];
        m.envMapIntensity = m.userData.baseEnv * envScale;
      }
      roomRoot.userData.lastEnvScale = envScale;

      // Gently modulate furniture contact shadow opacity so dark rooms never leave harsh black stamps
      const shadows = roomRoot.userData.contactShadows;
      if (shadows && shadows.length) {
        const shadowMult = roomId === 'balcony' && (balconySky === 'starry' || balconySky === 'rain')
          ? 0.58
          : T.MathUtils.lerp(0.62, 1.0, sunFactor) * (lightSwitch === 'off' ? 0.65 : 1.0);
        for (let i = 0; i < shadows.length; i++) {
          const sm = shadows[i];
          sm.opacity = (sm.userData.baseOpacity ?? 0.30) * shadowMult;
        }
      }
    }

    if (renderer) {
      let exposure = 0.94;
      if (isLoft) {
        exposure = T.MathUtils.lerp(0.88, 0.95, sunFactor);
        if (lightSwitch === 'ambient') exposure -= 0.04;
        else if (lightSwitch === 'off') exposure -= 0.10;
      } else if (roomId === 'balcony' && balconySky) {
        exposure = balconySky === 'day' ? 0.96 : balconySky === 'sunset' ? 0.92 : 0.88;
      } else {
        exposure = T.MathUtils.lerp(0.86, 0.94, sunFactor);
      }
      renderer.toneMappingExposure = exposure;
    }

    return { presetKey, envScale };
  }

  return { init, collectMaterials, registerFurniture, protectCharacter, apply };
})();
