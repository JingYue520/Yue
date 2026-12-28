#!/usr/bin/env node
/**
 * Export the reconstructed Tripo-style Chibi Blue-Haired Maid ("大肥鱼 · 第三形态")
 * to a standard glTF 2.0 binary (.glb) file with embedded face, bodice, and apron PNG textures.
 *
 * Usage:
 *   node tools/tripo-tools/export-chibi-maid.cjs [output.glb]
 */
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const projectRoot = path.resolve(__dirname, '../..');
const whaleHouseDir = path.join(projectRoot, 'whale-house');

const THREE = (global.THREE = require(path.join(whaleHouseDir, 'vendor/three.min.js')));
global.window = global;
global.performance = global.performance || { now: () => Date.now() };

// Capture raw RGBA pixel buffers from chibi-tripo-maid.js so sharp can encode PNGs in Node.js
const rawTextures = [];
global.window.WHALE_MAKE_TEXTURE = function makeNodeTexture({ width, height, data }) {
  const tex = new THREE.DataTexture(new Uint8Array(data), width, height, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  tex.userData = { width, height, rawRGBA: Buffer.from(data.buffer, data.byteOffset, data.byteLength) };
  rawTextures.push(tex);
  return tex;
};

require(path.join(whaleHouseDir, 'src/chibi-tripo-art.js'));
require(path.join(whaleHouseDir, 'src/chibi-tripo-maid.js'));

async function main() {
  const avatar = global.HouseTripoChibiMaid.create();
  global.HouseTripoChibiMaid.animate(avatar, 0.35, false, 0);
  avatar.scale.setScalar(0.78);
  avatar.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(avatar);
  avatar.position.y -= box.min.y;
  avatar.updateMatrixWorld(true);
  avatar.name = 'WhaleHouseTripoChibiMaid';

  // Pre-encode all textures to PNG via sharp
  const pngByTexture = new Map();
  for (const tex of rawTextures) {
    const { width, height, rawRGBA } = tex.userData;
    const pngBuf = await sharp(rawRGBA, { raw: { width, height, channels: 4 } })
      .png({ compressionLevel: 9 })
      .toBuffer();
    pngByTexture.set(tex, pngBuf);
  }

  const gltf = {
    asset: { version: '2.0', generator: 'Whale House Tripo Chibi Maid GLB Exporter' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [],
    meshes: [],
    materials: [],
    textures: [],
    images: [],
    buffers: [],
    bufferViews: [],
    accessors: [],
  };

  const chunks = [];
  let byteLength = 0;

  function append(data, target) {
    const view = { buffer: 0, byteOffset: byteLength, byteLength: data.byteLength };
    if (target) view.target = target;
    const pad = (4 - (data.byteLength % 4)) % 4;
    chunks.push(data);
    if (pad) chunks.push(Buffer.alloc(pad));
    byteLength += data.byteLength + pad;
    return gltf.bufferViews.push(view) - 1;
  }

  function accessor(typedArray, type, count, componentType, target, bounds) {
    const bytes = Buffer.from(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength);
    return gltf.accessors.push({
      bufferView: append(bytes, target),
      componentType,
      count,
      type,
      ...bounds,
    }) - 1;
  }

  const textureCache = new Map();
  function textureIndex(texture) {
    if (textureCache.has(texture)) return textureCache.get(texture);
    const pngBuf = pngByTexture.get(texture);
    if (!pngBuf) throw new Error('Encountered texture without encoded PNG buffer');
    const bufferView = append(pngBuf);
    const source = gltf.images.push({ bufferView, mimeType: 'image/png' }) - 1;
    const index = gltf.textures.push({ source }) - 1;
    textureCache.set(texture, index);
    return index;
  }

  const materialCache = new Map();
  function materialIndex(material) {
    if (materialCache.has(material)) return materialCache.get(material);
    const baseColor = material.color ? material.color.toArray() : [1, 1, 1];
    const pbrMetallicRoughness = {
      baseColorFactor: [...baseColor, material.opacity ?? 1],
      metallicFactor: material.metalness ?? 0,
      roughnessFactor: material.roughness ?? 0.85,
    };
    const entry = {
      pbrMetallicRoughness,
      doubleSided: material.side === THREE.DoubleSide,
    };
    if (material.map) {
      pbrMetallicRoughness.baseColorTexture = { index: textureIndex(material.map) };
    }
    if (material.isMeshBasicMaterial) {
      if (!gltf.extensionsUsed) gltf.extensionsUsed = ['KHR_materials_unlit'];
      entry.extensions = { KHR_materials_unlit: {} };
    } else if (material.emissiveIntensity > 0 && material.emissive) {
      entry.emissiveFactor = material.emissive.toArray().map(c => c * material.emissiveIntensity);
      if (material.emissiveMap) {
        entry.emissiveTexture = { index: textureIndex(material.emissiveMap) };
      }
    }
    const index = gltf.materials.push(entry) - 1;
    materialCache.set(material, index);
    return index;
  }

  const geometryCache = new Map();
  const v3 = new THREE.Vector3();

  function primitiveGeometry(mesh) {
    const { geometry, material } = mesh;
    const reverse = material.side === THREE.BackSide;
    const cacheKey = `${geometry.uuid}:${reverse}:${Boolean(material.vertexColors)}`;
    if (geometryCache.has(cacheKey)) return geometryCache.get(cacheKey);

    const posAttr = geometry.attributes.position;
    const normAttr = geometry.attributes.normal;
    const uvAttr = geometry.attributes.uv;
    const colAttr = geometry.attributes.color;
    const count = posAttr.count;

    const positions = new Float32Array(count * 3);
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < count; i++) {
      v3.fromBufferAttribute(posAttr, i).toArray(positions, 3 * i);
      for (let k = 0; k < 3; k++) {
        const val = positions[3 * i + k];
        if (val < min[k]) min[k] = val;
        if (val > max[k]) max[k] = val;
      }
    }

    const IndexArray = count > 65535 ? Uint32Array : Uint16Array;
    const indices = geometry.index
      ? new IndexArray(geometry.index.array)
      : IndexArray.from({ length: count }, (_, idx) => idx);
    if (reverse) {
      for (let i = 0; i < indices.length; i += 3) {
        const tmp = indices[i + 1];
        indices[i + 1] = indices[i + 2];
        indices[i + 2] = tmp;
      }
    }

    const normals = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      if (normAttr) v3.fromBufferAttribute(normAttr, i);
      else v3.set(0, 1, 0);
      if (v3.lengthSq() < 1e-12) v3.set(0, 1, 0);
      v3.normalize();
      if (reverse) v3.negate();
      v3.toArray(normals, 3 * i);
    }

    const attributes = {
      POSITION: accessor(positions, 'VEC3', count, 5126, 34962, { min, max }),
      NORMAL: accessor(normals, 'VEC3', count, 5126, 34962),
    };

    if (uvAttr) {
      const uvs = new Float32Array(count * 2);
      for (let i = 0; i < count; i++) {
        uvs[2 * i] = uvAttr.getX(i);
        uvs[2 * i + 1] = 1 - uvAttr.getY(i);
      }
      attributes.TEXCOORD_0 = accessor(uvs, 'VEC2', count, 5126, 34962);
    }

    if (material.vertexColors && colAttr) {
      const colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        colors[3 * i] = colAttr.getX(i);
        colors[3 * i + 1] = colAttr.getY(i);
        colors[3 * i + 2] = colAttr.getZ(i);
      }
      attributes.COLOR_0 = accessor(colors, 'VEC3', count, 5126, 34962);
    }

    const result = {
      attributes,
      indices: accessor(indices, 'SCALAR', indices.length, indices instanceof Uint16Array ? 5123 : 5125, 34963),
    };
    geometryCache.set(cacheKey, result);
    return result;
  }

  const meshCache = new Map();
  let totalTriangles = 0;

  function addNode(object) {
    const entry = {
      translation: object.position.toArray(),
      rotation: object.quaternion.toArray(),
      scale: object.scale.toArray(),
    };
    if (object.name) entry.name = object.name;
    const index = gltf.nodes.push(entry) - 1;
    if (object.isMesh) {
      const primitive = primitiveGeometry(object);
      const material = materialIndex(object.material);
      const key = `${primitive.indices}:${material}`;
      if (!meshCache.has(key)) {
        meshCache.set(key, gltf.meshes.push({ primitives: [{ ...primitive, material }] }) - 1);
      }
      entry.mesh = meshCache.get(key);
      totalTriangles += gltf.accessors[primitive.indices].count / 3;
    }
    const children = object.children.filter(c => c.visible).map(addNode);
    if (children.length) entry.children = children;
    return index;
  }

  addNode(avatar);
  gltf.buffers.push({ byteLength });

  const jsonBuf = Buffer.from(JSON.stringify(gltf));
  const jsonPad = Buffer.alloc((4 - (jsonBuf.length % 4)) % 4, 0x20);
  const header = Buffer.alloc(20);
  header.write('glTF', 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + jsonBuf.length + jsonPad.length + byteLength, 8);
  header.writeUInt32LE(jsonBuf.length + jsonPad.length, 12);
  header.write('JSON', 16);

  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(byteLength, 0);
  binHeader.write('BIN\0', 4);

  const outPath = process.argv[2]
    ? path.resolve(process.argv[2])
    : path.join(whaleHouseDir, 'assets/models/chibi-tripo-maid.glb');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const glb = Buffer.concat([header, jsonBuf, jsonPad, binHeader, ...chunks]);
  fs.writeFileSync(outPath, glb);

  const finalBox = new THREE.Box3().setFromObject(avatar);
  const size = finalBox.getSize(new THREE.Vector3());
  console.log(JSON.stringify({
    output: outPath,
    sizeMB: +(glb.length / 1024 / 1024).toFixed(2),
    nodes: gltf.nodes.length,
    meshes: gltf.meshes.length,
    materials: gltf.materials.length,
    textures: gltf.textures.length,
    triangles: Math.round(totalTriangles),
    boundsMeters: {
      width: +size.x.toFixed(3),
      height: +size.y.toFixed(3),
      depth: +size.z.toFixed(3),
    },
  }, null, 2));
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
