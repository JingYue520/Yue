#!/usr/bin/env node
/**
 * Generalized Tripo3D GLB optimizer for Whale House.
 *
 * Usage:
 *   node optimize-model.mjs <input.glb> [modelName] [--tris 70000] [--tex 2048] [--quality 88]
 *
 * Example:
 *   node optimize-model.mjs ../../whale-house/assets/models/raw/chibi-maid-raw.glb chibi-maid --tris 75000
 */
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO, VertexLayout } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { compactPrimitive, dequantize, prune } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

function parseArgs(argv) {
  const positional = [];
  const flags = { tris: 75000, tex: 2048, quality: 88 };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--tris' && argv[i + 1]) flags.tris = Math.max(2000, Number(argv[++i]));
    else if (arg === '--tex' && argv[i + 1]) flags.tex = Math.max(256, Number(argv[++i]));
    else if (arg === '--quality' && argv[i + 1]) flags.quality = Math.min(98, Math.max(50, Number(argv[++i])));
    else if (!arg.startsWith('--')) positional.push(arg);
  }
  return { input: positional[0], name: positional[1], ...flags };
}

const args = parseArgs(process.argv.slice(2));
if (!args.input) {
  console.error('Usage: node optimize-model.mjs <input.glb> [modelName] [--tris 75000] [--tex 2048] [--quality 88]');
  process.exit(1);
}

const projectModelsDir = fileURLToPath(new URL('../../whale-house/assets/models/', import.meta.url));
const rawModelsDir = path.join(projectModelsDir, 'raw');
await mkdir(rawModelsDir, { recursive: true });

const inputPath = path.resolve(args.input);
const modelName = (args.name || path.basename(inputPath, path.extname(inputPath)))
  .replace(/[^a-zA-Z0-9_-]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .toLowerCase();

// Back up external raw GLB into assets/models/raw/ if it isn't already there
const rawBackupPath = path.join(rawModelsDir, `${modelName}-raw.glb`);
if (path.resolve(inputPath).toLowerCase() !== path.resolve(rawBackupPath).toLowerCase() &&
    !path.resolve(inputPath).toLowerCase().startsWith(path.resolve(rawModelsDir).toLowerCase())) {
  await copyFile(inputPath, rawBackupPath);
  console.log(`Backed up raw GLB -> ${rawBackupPath}`);
}

await Promise.all([MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder })
  .setVertexLayout(VertexLayout.SEPARATE);

console.log(`Reading ${inputPath} ...`);
const doc = await io.read(inputPath);
const root = doc.getRoot();
const meshes = root.listMeshes();
const skins = root.listSkins();
const animations = root.listAnimations();

if (meshes.length === 0) {
  throw new Error('No meshes found in input GLB.');
}

// Compute total triangle count across all primitives
const allPrimitives = [];
let totalTrisBefore = 0;
for (const mesh of meshes) {
  for (const prim of mesh.listPrimitives()) {
    const idx = prim.getIndices();
    const pos = prim.getAttribute('POSITION');
    if (!pos) continue;
    const tris = idx ? idx.getCount() / 3 : pos.getCount() / 3;
    totalTrisBefore += tris;
    allPrimitives.push({ mesh, prim, tris });
  }
}

console.log({
  meshes: meshes.length,
  primitives: allPrimitives.length,
  skins: skins.length,
  animations: animations.length,
  trianglesBefore: Math.round(totalTrisBefore),
  targetTriangles: args.tris,
});

// Dequantize before simplification so vertex positions/UVs are standard floats
await doc.transform(dequantize());

let totalTrisAfter = 0;
for (const { prim, tris } of allPrimitives) {
  const idxAccessor = prim.getIndices();
  const posAccessor = prim.getAttribute('POSITION');
  if (!idxAccessor || !posAccessor) {
    totalTrisAfter += tris;
    continue;
  }

  // Only simplify if total triangles exceed target and mesh has no skin weights
  // (simplifying skinned meshes without preserving joints/weights carefully can break rigging)
  if (totalTrisBefore > args.tris && skins.length === 0) {
    const share = Math.max(0.02, tris / totalTrisBefore);
    const targetIndices = Math.max(300, Math.floor(args.tris * share) * 3);
    const rawIndices = new Uint32Array(idxAccessor.getArray());
    const posArray = new Float32Array(posAccessor.getArray());
    const uvAccessor = prim.getAttribute('TEXCOORD_0');

    let simplified;
    if (uvAccessor) {
      const uvArray = new Float32Array(uvAccessor.getArray());
      const [res] = MeshoptSimplifier.simplifyWithAttributes(
        rawIndices, posArray, 3, uvArray, 2, [0.12, 0.12], null, targetIndices, 0.01
      );
      simplified = res;
    } else {
      const [res] = MeshoptSimplifier.simplify(rawIndices, posArray, 3, targetIndices, 0.01);
      simplified = res;
    }

    idxAccessor.setArray(simplified);
    compactPrimitive(prim);
    totalTrisAfter += simplified.length / 3;
  } else {
    totalTrisAfter += tris;
  }
}

await doc.transform(prune());
// Dispose extensions (like meshopt compression) so our lightweight custom GLB loader can read raw buffers directly
for (const ext of root.listExtensionsUsed()) {
  ext.dispose();
}

// Optimize embedded textures
const textureStats = [];
for (const texture of root.listTextures()) {
  const imageBytes = texture.getImage();
  if (!imageBytes) continue;
  const inputBuf = Buffer.from(imageBytes);
  const meta = await sharp(inputBuf).metadata();
  const hasAlpha = Boolean(meta.hasAlpha);
  let pipeline = sharp(inputBuf).resize({
    width: args.tex,
    height: args.tex,
    fit: 'inside',
    withoutEnlargement: true,
  });
  let outBuf, mime;
  if (hasAlpha) {
    outBuf = await pipeline.png({ compressionLevel: 9, palette: true }).toBuffer();
    mime = 'image/png';
  } else {
    outBuf = await pipeline.jpeg({ quality: args.quality, chromaSubsampling: '4:4:4' }).toBuffer();
    mime = 'image/jpeg';
  }
  texture.setImage(outBuf).setMimeType(mime);
  textureStats.push({
    name: texture.getName() || 'texture',
    from: `${meta.width}x${meta.height} (${(inputBuf.length / 1024).toFixed(0)} KB)`,
    to: `${mime} (${(outBuf.length / 1024).toFixed(0)} KB)`,
  });
}

// Compute overall bounding box from POSITION accessors for quick inspection
let minX = Infinity, minY = Infinity, minZ = Infinity;
let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
for (const { prim } of allPrimitives) {
  const pos = prim.getAttribute('POSITION');
  if (!pos) continue;
  const arr = pos.getArray();
  for (let i = 0; i < arr.length; i += 3) {
    if (arr[i] < minX) minX = arr[i];
    if (arr[i + 1] < minY) minY = arr[i + 1];
    if (arr[i + 2] < minZ) minZ = arr[i + 2];
    if (arr[i] > maxX) maxX = arr[i];
    if (arr[i + 1] > maxY) maxY = arr[i + 1];
    if (arr[i + 2] > maxZ) maxZ = arr[i + 2];
  }
}

const outGlbPath = path.join(projectModelsDir, `${modelName}-opt.glb`);
const outLocalJsPath = path.join(projectModelsDir, `${modelName}-opt.local.js`);
const bytes = Buffer.from(await io.writeBinary(doc));
await writeFile(outGlbPath, bytes);

const b64 = bytes.toString('base64');
let localJs = `window.WHALE_LOCAL_GLB=window.WHALE_LOCAL_GLB||{};window.WHALE_LOCAL_GLB[${JSON.stringify(modelName)}]="${b64}";\n`;
if (modelName === 'adult-maid') {
  localJs += `window.tripoAdultMaidBytes=window.WHALE_LOCAL_GLB["adult-maid"];\n`;
}
await writeFile(outLocalJsPath, localJs);

console.log('\nOptimization complete!');
console.log({
  modelName,
  trianglesBefore: Math.round(totalTrisBefore),
  trianglesAfter: Math.round(totalTrisAfter),
  textures: textureStats,
  bounds: {
    size: [+(maxX - minX).toFixed(4), +(maxY - minY).toFixed(4), +(maxZ - minZ).toFixed(4)],
    min: [+minX.toFixed(4), +minY.toFixed(4), +minZ.toFixed(4)],
    max: [+maxX.toFixed(4), +maxY.toFixed(4), +maxZ.toFixed(4)],
  },
  outGlb: outGlbPath,
  outGlbMB: +(bytes.length / 1024 / 1024).toFixed(2),
  outLocalJs: outLocalJsPath,
});
