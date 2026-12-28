// Reusable room resource lifecycle manager (LRU cache + safe GPU disposal).
// Prevents GPU memory growth when exploring many rooms while protecting shared global materials/textures.
window.HouseResourceManager = (() => {
  function create(maxCached = 3) {
    const cache = new Map(); // id -> { model, lastUsed }
    let seq = 0;

    function isShared(obj) {
      return Boolean(obj?.userData?.shared || obj?.userData?.isCharacter);
    }

    function disposeRoom(roomModel) {
      if (!roomModel?.root) return;
      deactivate(roomModel);
      const disposedGeo = new Set();
      const disposedMat = new Set();
      const disposedTex = new Set();
      roomModel.root.traverse(node => {
        if (!node.isMesh && !node.isPoints && !node.isSprite && !node.isLine) return;
        if (node.geometry && !isShared(node.geometry) && !disposedGeo.has(node.geometry)) {
          disposedGeo.add(node.geometry);
          node.geometry.dispose();
        }
        const mats = Array.isArray(node.material) ? node.material : node.material ? [node.material] : [];
        for (const m of mats) {
          if (!m || isShared(m) || disposedMat.has(m)) continue;
          disposedMat.add(m);
          for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'bumpMap', 'alphaMap']) {
            const tex = m[key];
            if (tex && tex.isTexture && !isShared(tex) && !disposedTex.has(tex)) {
              disposedTex.add(tex);
              tex.dispose();
            }
          }
          m.dispose();
        }
      });
    }

    function deactivate(roomModel) {
      roomModel?.deactivate?.();
    }

    function get(id) {
      const entry = cache.get(id);
      if (!entry) return null;
      entry.lastUsed = ++seq;
      return entry.model;
    }

    function set(id, model, activeId) {
      cache.set(id, { model, lastUsed: ++seq });
      if (cache.size <= maxCached) return;
      // Evict least-recently-used non-active room
      let oldestKey = null, oldestSeq = Infinity;
      for (const [key, entry] of cache.entries()) {
        if (key === id || key === activeId) continue;
        if (entry.lastUsed < oldestSeq) {
          oldestSeq = entry.lastUsed;
          oldestKey = key;
        }
      }
      if (oldestKey) {
        const evicted = cache.get(oldestKey);
        cache.delete(oldestKey);
        disposeRoom(evicted.model);
      }
    }

    function clearExcept(keepId) {
      for (const [key, entry] of Array.from(cache.entries())) {
        if (key === keepId) continue;
        cache.delete(key);
        disposeRoom(entry.model);
      }
    }

    function stats() {
      return { cachedRooms: Array.from(cache.keys()), count: cache.size, maxCached };
    }

    return { get, set, clearExcept, deactivate, disposeRoom, stats };
  }

  return { create };
})();
