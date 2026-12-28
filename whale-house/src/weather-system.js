// Whole-house unified weather & Beijing solar linkage system.
// Ensures balcony, living room, kitchen, and all future rooms share one consistent sky,
// window lighting, raindrop glass streaks, daytime sun-motes, and distant night lights.
window.HouseWeather = (() => {
  const T = THREE;
  const MODES = ['auto', 'day', 'sunset', 'starry', 'rain'];
  const LABELS = {
    auto: '实时',
    day: '☀️ 晴昼',
    sunset: '🌅 黄昏',
    starry: '🌌 星空',
    rain: '🌧️ 微雨',
  };

  function resolve(weatherPref, sunHeight, lightMode = 'live') {
    const pref = weatherPref || window.HouseState?.get('weather') || 'auto';
    if (pref && pref !== 'auto' && MODES.includes(pref)) return pref;
    if (lightMode === 'day') return 'day';
    if (lightMode === 'night') return 'starry';
    if (sunHeight < 0.04) return 'starry';
    if (sunHeight < 0.28) return 'sunset';
    return 'day';
  }

  function getInteriorPalette(weather, isModernLoft = false) {
    if (weather === 'sunset') {
      return {
        sunFactor: 0.48,
        backdrop: isModernLoft ? '#4a3d4e' : '#58444d',
        skyHex: '#e39a78',
        lightColor: '#ffb078',
        ambientSky: '#f2c1ad',
        ambientGround: '#8c6d63',
        lightIntensity: isModernLoft ? 1.38 : 1.48,
        ambientIntensity: isModernLoft ? 0.68 : 0.88,
        windowFillColor: '#ffba84',
        windowFillIntensity: 0.72,
        sunPos: [-6.5, 5.2, 6.4],
        isNight: false,
        dustActive: true,
        rainActive: false,
        label: '橘子海黄昏',
      };
    }
    if (weather === 'starry') {
      return {
        sunFactor: 0.06,
        backdrop: isModernLoft ? '#20293b' : '#263042',
        skyHex: '#182545',
        lightColor: '#9ab6e4',
        ambientSky: '#90a7ce',
        ambientGround: '#60697a',
        lightIntensity: isModernLoft ? 0.46 : 0.52,
        ambientIntensity: isModernLoft ? 0.46 : 0.62,
        windowFillColor: '#9db9e8',
        windowFillIntensity: 0.34,
        sunPos: [-4.2, 8.8, 6.2],
        isNight: true,
        dustActive: false,
        rainActive: false,
        label: '银河星夜',
      };
    }
    if (weather === 'rain') {
      return {
        sunFactor: 0.24,
        backdrop: isModernLoft ? '#2e3847' : '#353e4a',
        skyHex: '#506176',
        lightColor: '#a6bad4',
        ambientSky: '#98adc4',
        ambientGround: '#646b75',
        lightIntensity: isModernLoft ? 0.64 : 0.72,
        ambientIntensity: isModernLoft ? 0.62 : 0.78,
        windowFillColor: '#9db4cc',
        windowFillIntensity: 0.42,
        sunPos: [-2.8, 10.5, 5.5],
        isNight: true,
        dustActive: false,
        rainActive: true,
        label: '微雨静谧',
      };
    }
    // 'day'
    return {
      sunFactor: 0.96,
      backdrop: isModernLoft ? '#eaeef2' : '#e7e5da',
      skyHex: '#a9d0dc',
      lightColor: isModernLoft ? '#fff8ee' : '#ffe6be',
      ambientSky: isModernLoft ? '#f4f7fb' : '#fff3de',
      ambientGround: isModernLoft ? '#c5cbd4' : '#baa38c',
      lightIntensity: isModernLoft ? 1.78 : 1.92,
      ambientIntensity: isModernLoft ? 0.90 : 1.24,
      windowFillColor: '#fff6e8',
      windowFillIntensity: 0.92,
      sunPos: [-2.4, 13.4, 6.8],
      isNight: false,
      dustActive: true,
      rainActive: false,
      label: '晴昼微风',
    };
  }

  // Reusable animated weather window panel (outside sky + distant city night lights + animated raindrop streaks + optional sheer curtain)
  function createLivingWindow(parent, opts = {}) {
    const {
      x = 0, y = 2.0, z = 0,
      w = 2.1, h = 1.45,
      rotY = 0,
      frameColor = '#2e3540',
      curtain = true,
      curtainColor = '#f4f1ea',
      sunDust = true,
    } = opts;

    const g = new T.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    parent.add(g);

    const frameMat = new T.MeshStandardMaterial({ color: frameColor, roughness: 0.42, metalness: 0.35 });
    const sillMat = new T.MeshStandardMaterial({ color: '#edeae4', roughness: 0.48 });

    // Slim architectural window frame + sill
    const topBar = new T.Mesh(new T.BoxGeometry(w + 0.14, 0.08, 0.14), frameMat);
    topBar.position.set(0, h / 2 + 0.03, 0);
    const botSill = new T.Mesh(new T.BoxGeometry(w + 0.22, 0.075, 0.24), sillMat);
    botSill.position.set(0, -h / 2 - 0.03, 0.05);
    const leftBar = new T.Mesh(new T.BoxGeometry(0.08, h + 0.08, 0.14), frameMat);
    leftBar.position.set(-w / 2 - 0.03, 0, 0);
    const rightBar = new T.Mesh(new T.BoxGeometry(0.08, h + 0.08, 0.14), frameMat);
    rightBar.position.set(w / 2 + 0.03, 0, 0);
    const mullion = new T.Mesh(new T.BoxGeometry(0.04, h, 0.07), frameMat);
    mullion.position.set(0, 0, 0.01);
    g.add(topBar, botSill, leftBar, rightBar, mullion);

    // Dynamic exterior sky + distant night city glow canvas
    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 256; skyCanvas.height = 192;
    const sctx = skyCanvas.getContext('2d');
    const skyTex = new T.CanvasTexture(skyCanvas);
    skyTex.colorSpace = T.SRGBColorSpace;
    const skyMat = new T.MeshBasicMaterial({ map: skyTex });
    const skyPlane = new T.Mesh(new T.PlaneGeometry(w - 0.02, h - 0.02), skyMat);
    skyPlane.position.set(0, 0, -0.05);
    g.add(skyPlane);

    // Animated raindrop & streak glass overlay (only visible during rain!)
    const rainCanvas = document.createElement('canvas');
    rainCanvas.width = 256; rainCanvas.height = 192;
    const rctx = rainCanvas.getContext('2d');
    const rainTex = new T.CanvasTexture(rainCanvas);
    const rainMat = new T.MeshBasicMaterial({
      map: rainTex, transparent: true, opacity: 0.72, depthWrite: false,
    });
    const rainPlane = new T.Mesh(new T.PlaneGeometry(w - 0.03, h - 0.03), rainMat);
    rainPlane.position.set(0, 0, 0.035);
    rainPlane.visible = false;
    rainPlane.raycast = () => {};
    g.add(rainPlane);

    // Pre-seeded droplets for smooth zero-allocation rain animation
    const drops = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 73) % 240) + 8,
      y: ((i * 47) % 180) + 6,
      r: 1.4 + (i % 3) * 0.85,
      speed: 14 + (i % 5) * 9,
      streak: 10 + (i % 4) * 8,
    }));

    // Optional soft linen cafe curtain that gently sways in breeze
    let curtainMesh = null;
    if (curtain) {
      const cGeo = new T.PlaneGeometry(w * 0.46, h * 0.96, 10, 12);
      const cMat = new T.MeshStandardMaterial({
        color: curtainColor, roughness: 0.92, transparent: true, opacity: 0.82, side: T.DoubleSide,
      });
      curtainMesh = new T.Mesh(cGeo, cMat);
      curtainMesh.position.set(-w * 0.27, 0.01, 0.095);
      curtainMesh.userData.basePos = new Float32Array(cGeo.attributes.position.array);
      curtainMesh.raycast = () => {};
      g.add(curtainMesh);
    }

    // Optional daytime sunlit dust motes (strictly hidden on starry/rain!)
    let dustPoints = null;
    if (sunDust) {
      const count = 24;
      const arr = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        arr[i * 3] = (Math.random() - 0.5) * w * 0.85;
        arr[i * 3 + 1] = (Math.random() - 0.5) * h * 0.85 - 0.15;
        arr[i * 3 + 2] = 0.25 + Math.random() * 1.15;
      }
      const dGeo = new T.BufferGeometry();
      dGeo.setAttribute('position', new T.BufferAttribute(arr, 3));
      const dMat = new T.PointsMaterial({
        color: '#fff6de', size: 0.026, transparent: true, opacity: 0.42, depthWrite: false,
      });
      dustPoints = new T.Points(dGeo, dMat);
      dustPoints.userData.base = new Float32Array(arr);
      dustPoints.raycast = () => {};
      g.add(dustPoints);
    }

    let lastWeather = '';
    let lastRainTick = 0;

    function drawSky(weather) {
      const grad = sctx.createLinearGradient(0, 0, 0, 192);
      if (weather === 'day') {
        grad.addColorStop(0, '#7db7df');
        grad.addColorStop(0.62, '#c8e4f0');
        grad.addColorStop(1, '#eef3eb');
      } else if (weather === 'sunset') {
        grad.addColorStop(0, '#4d4474');
        grad.addColorStop(0.48, '#cc7766');
        grad.addColorStop(0.84, '#f6b377');
        grad.addColorStop(1, '#ffe2b0');
      } else if (weather === 'starry') {
        grad.addColorStop(0, '#0a1430');
        grad.addColorStop(0.6, '#182b52');
        grad.addColorStop(1, '#263a5c');
      } else {
        grad.addColorStop(0, '#3a4a5e');
        grad.addColorStop(0.65, '#596b7e');
        grad.addColorStop(1, '#718190');
      }
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 256, 192);

      // Soft distant hills silhouette
      sctx.fillStyle = weather === 'day' ? 'rgba(130,164,158,0.42)'
        : weather === 'sunset' ? 'rgba(92,58,74,0.58)'
        : 'rgba(15,24,42,0.72)';
      sctx.beginPath();
      sctx.moveTo(0, 192);
      sctx.lineTo(0, 148);
      sctx.quadraticCurveTo(68, 128, 138, 144);
      sctx.quadraticCurveTo(205, 132, 256, 146);
      sctx.lineTo(256, 192);
      sctx.closePath();
      sctx.fill();

      // Starlight + distant warm city lights at night / sunset / rain
      if (weather === 'starry') {
        sctx.fillStyle = 'rgba(235,244,255,0.85)';
        for (let i = 0; i < 28; i++) {
          const sx = (i * 53 + 19) % 246 + 5;
          const sy = (i * 29 + 11) % 108 + 8;
          sctx.beginPath();
          sctx.arc(sx, sy, i % 4 === 0 ? 1.5 : 0.9, 0, Math.PI * 2);
          sctx.fill();
        }
      }
      if (weather === 'starry' || weather === 'sunset' || weather === 'rain') {
        const glowAlpha = weather === 'starry' ? 0.9 : 0.55;
        for (let i = 0; i < 18; i++) {
          const cx = (i * 37 + 14) % 240 + 8;
          const cy = 154 + (i * 19) % 28;
          sctx.fillStyle = i % 3 === 0 ? `rgba(255,222,158,${glowAlpha})` : `rgba(255,192,126,${glowAlpha * 0.78})`;
          sctx.fillRect(cx, cy, 3.2, 2.2);
        }
      } else {
        // Soft daytime cumulus wisps
        sctx.fillStyle = 'rgba(255,255,255,0.52)';
        for (const [cx, cy, rx, ry] of [[64, 52, 42, 13], [176, 72, 48, 14], [126, 36, 30, 10]]) {
          sctx.beginPath();
          sctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          sctx.fill();
        }
      }
      skyTex.needsUpdate = true;
    }

    function setWeather(weather) {
      if (weather === lastWeather) return;
      lastWeather = weather;
      drawSky(weather);
      rainPlane.visible = weather === 'rain';
      if (dustPoints) {
        dustPoints.visible = weather === 'day' || weather === 'sunset';
        dustPoints.material.color.set(weather === 'sunset' ? '#ffd2a1' : '#fff7e0');
      }
    }

    function update(time, dt, reduced = false) {
      if (reduced) return;
      if (curtainMesh) {
        const pos = curtainMesh.geometry.attributes.position;
        const base = curtainMesh.userData.basePos;
        const amp = lastWeather === 'rain' ? 0.032 : 0.018;
        for (let i = 0; i < pos.count; i++) {
          const bx = base[i * 3], by = base[i * 3 + 1];
          const hang = T.MathUtils.clamp((h * 0.48 - by) / h, 0, 1);
          const wave = Math.sin(time * 1.45 + bx * 3.8 + by * 2.1) * amp * hang;
          pos.setZ(i, wave);
        }
        pos.needsUpdate = true;
      }
      if (dustPoints && dustPoints.visible) {
        const pos = dustPoints.geometry.attributes.position;
        const base = dustPoints.userData.base;
        for (let i = 0; i < pos.count; i++) {
          pos.setXYZ(
            i,
            base[i * 3] + Math.sin(time * 0.35 + i * 1.7) * 0.06,
            base[i * 3 + 1] + Math.cos(time * 0.28 + i * 1.3) * 0.05,
            base[i * 3 + 2] + Math.sin(time * 0.22 + i) * 0.04
          );
        }
        pos.needsUpdate = true;
      }
      if (rainPlane.visible && time - lastRainTick > 0.055) {
        const step = Math.min(0.12, time - lastRainTick || 0.055);
        lastRainTick = time;
        rctx.clearRect(0, 0, 256, 192);
        for (const d of drops) {
          d.y += d.speed * step;
          if (d.y > 198) { d.y = -6; d.x = (d.x + 37) % 244 + 6; }
          rctx.strokeStyle = 'rgba(218,234,250,0.34)';
          rctx.lineWidth = d.r * 0.75;
          rctx.beginPath();
          rctx.moveTo(d.x, d.y - d.streak);
          rctx.lineTo(d.x, d.y);
          rctx.stroke();
          rctx.fillStyle = 'rgba(235,246,255,0.68)';
          rctx.beginPath();
          rctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          rctx.fill();
        }
        rainTex.needsUpdate = true;
      }
    }

    setWeather('day');
    return { group: g, setWeather, update };
  }

  return { MODES, LABELS, resolve, getInteriorPalette, createLivingWindow };
})();
