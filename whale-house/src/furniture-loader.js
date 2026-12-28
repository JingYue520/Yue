// Lightweight multi-mesh glTF 2.0 (.glb) furniture loader for Whale House.
// Supports both http:// (fetch) and file:// (local base64 JS bundle) with zero extra dependencies.
window.HouseFurnitureLoader = (() => {
  const T = THREE;
  const cache = new Map();

  async function readBytes(name, glbUrl, localJsUrl) {
    if (location.protocol !== 'file:') {
      const res = await fetch(glbUrl);
      if (!res.ok) throw new Error(`${glbUrl}: HTTP ${res.status}`);
      return res.arrayBuffer();
    }
    if (!window.WHALE_LOCAL_GLB?.[name]) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.onload = resolve;
        script.onerror = () => reject(new Error('Missing ' + localJsUrl));
        script.src = localJsUrl;
        document.head.append(script);
      });
    }
    const b64 = window.WHALE_LOCAL_GLB?.[name];
    if (!b64) throw new Error('Empty local furniture GLB: ' + name);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  async function parseGlb(buffer) {
    const dv = new DataView(buffer);
    const jsonLen = dv.getUint32(12, true);
    const end = 20 + jsonLen;
    const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, jsonLen)));
    const base = end + 8;

    function getAccessor(index) {
      const a = gltf.accessors[index];
      const view = gltf.bufferViews[a.bufferView];
      const Ctor = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType];
      const itemSize = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
      const byteOffset = base + (view.byteOffset || 0) + (a.byteOffset || 0);
      if (view.byteStride && view.byteStride !== itemSize * Ctor.BYTES_PER_ELEMENT) {
        // De-interleave strided attribute cleanly
        const out = new Ctor(a.count * itemSize);
        const raw = new DataView(buffer);
        const compBytes = Ctor.BYTES_PER_ELEMENT;
        for (let i = 0; i < a.count; i++) {
          const off = byteOffset + i * view.byteStride;
          for (let k = 0; k < itemSize; k++) {
            const o = off + k * compBytes;
            out[i * itemSize + k] = a.componentType === 5126 ? raw.getFloat32(o, true)
              : a.componentType === 5123 ? raw.getUint16(o, true)
              : a.componentType === 5125 ? raw.getUint32(o, true)
              : raw.getUint8(o);
          }
        }
        return new T.BufferAttribute(out, itemSize);
      }
      return new T.BufferAttribute(new Ctor(buffer, byteOffset, a.count * itemSize), itemSize);
    }

    // Load embedded textures (if any)
    const textures = [];
    for (const texDef of gltf.textures || []) {
      const img = gltf.images[texDef.source];
      const view = gltf.bufferViews[img.bufferView];
      const blob = new Blob([new Uint8Array(buffer, base + (view.byteOffset || 0), view.byteLength)], { type: img.mimeType || 'image/jpeg' });
      const url = URL.createObjectURL(blob);
      try {
        const tx = await new T.TextureLoader().loadAsync(url);
        tx.flipY = false;
        tx.colorSpace = T.SRGBColorSpace;
        tx.anisotropy = 4;
        textures.push(tx);
      } finally {
        URL.revokeObjectURL(url);
      }
    }

    // Build PBR materials
    const materials = (gltf.materials || []).map(def => {
      const pbr = def.pbrMetallicRoughness || {};
      const col = pbr.baseColorFactor || [1, 1, 1, 1];
      const opts = {
        color: new T.Color(col[0], col[1], col[2]),
        roughness: pbr.roughnessFactor ?? 0.85,
        metalness: pbr.metallicFactor ?? 0.0,
        side: def.doubleSided ? T.DoubleSide : T.FrontSide,
      };
      if (col[3] !== undefined && col[3] < 0.99) {
        opts.transparent = true;
        opts.opacity = col[3];
      }
      if (pbr.baseColorTexture) {
        opts.map = textures[pbr.baseColorTexture.index];
      }
      if (def.emissiveFactor) {
        opts.emissive = new T.Color(...def.emissiveFactor);
      }
      return new T.MeshStandardMaterial(opts);
    });
    const defaultMat = new T.MeshStandardMaterial({ color: '#e8dcc8', roughness: 0.86 });

    // Build meshes
    const builtMeshes = (gltf.meshes || []).map(meshDef => {
      const g = new T.Group();
      g.name = meshDef.name || '';
      for (const prim of meshDef.primitives || []) {
        const geo = new T.BufferGeometry();
        if (prim.attributes.POSITION !== undefined) geo.setAttribute('position', getAccessor(prim.attributes.POSITION));
        if (prim.attributes.NORMAL !== undefined) geo.setAttribute('normal', getAccessor(prim.attributes.NORMAL));
        if (prim.attributes.TEXCOORD_0 !== undefined) geo.setAttribute('uv', getAccessor(prim.attributes.TEXCOORD_0));
        if (prim.attributes.COLOR_0 !== undefined) geo.setAttribute('color', getAccessor(prim.attributes.COLOR_0));
        if (prim.indices !== undefined) geo.setIndex(getAccessor(prim.indices));
        if (!geo.attributes.normal) geo.computeVertexNormals();
        const mat = prim.material !== undefined ? materials[prim.material] : defaultMat;
        if (geo.attributes.color) mat.vertexColors = true;
        const m = new T.Mesh(geo, mat);
        m.castShadow = true;
        m.receiveShadow = true;
        g.add(m);
      }
      return g;
    });

    function buildNode(idx) {
      const def = gltf.nodes[idx];
      const obj = new T.Group();
      obj.name = def.name || '';
      if (def.matrix) {
        const mat4 = new T.Matrix4().fromArray(def.matrix);
        mat4.decompose(obj.position, obj.quaternion, obj.scale);
      } else {
        if (def.translation) obj.position.fromArray(def.translation);
        if (def.rotation) obj.quaternion.fromArray(def.rotation);
        if (def.scale) obj.scale.fromArray(def.scale);
      }
      if (def.mesh !== undefined) {
        obj.add(builtMeshes[def.mesh].clone(true));
      }
      for (const childIdx of def.children || []) {
        obj.add(buildNode(childIdx));
      }
      return obj;
    }

    const sceneDef = (gltf.scenes || [])[gltf.scene ?? 0] || { nodes: [] };
    const root = new T.Group();
    for (const nIdx of sceneDef.nodes || []) root.add(buildNode(nIdx));
    root.updateMatrixWorld(true);
    return root;
  }

  async function load(name, { targetWidth, rotateY = 0 } = {}) {
    if (!cache.has(name)) {
      const glbUrl = `assets/models/furniture/${name}-opt.glb`;
      const localJsUrl = `assets/models/furniture/${name}-opt.local.js`;
      cache.set(name, readBytes(name, glbUrl, localJsUrl).then(parseGlb));
    }
    const baseModel = (await cache.get(name)).clone(true);
    const holder = new T.Group();
    if (rotateY) baseModel.rotation.y = rotateY;
    holder.add(baseModel);
    holder.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(holder);
    const size = box.getSize(new T.Vector3());
    const center = box.getCenter(new T.Vector3());
    baseModel.position.x -= center.x;
    baseModel.position.y -= box.min.y;
    baseModel.position.z -= center.z;
    if (targetWidth && size.x > 0.001) {
      const s = targetWidth / size.x;
      holder.scale.setScalar(s);
    }
    holder.updateMatrixWorld(true);
    return holder;
  }

  return { load };
})();
