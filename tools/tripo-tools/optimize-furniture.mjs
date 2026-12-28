#!/usr/bin/env node
/**
 * Optimize any multi-mesh furniture GLB into whale-house/assets/models/furniture/<name>-opt.glb + .local.js
 * Usage: node optimize-furniture.mjs <input.glb> <name> [--tris 28000]
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO, VertexLayout } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { compactPrimitive, dequantize, prune } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const [inputArg, nameArg, ...rest] = process.argv.slice(2);
if (!inputArg || !nameArg) {
  console.error('Usage: node optimize-furniture.mjs <input.glb> <name> [--tris 28000]');
  process.exit(1);
}
const trisIdx = rest.indexOf('--tris');
const targetTotal = trisIdx >= 0 && rest[trisIdx + 1] ? Number(rest[trisIdx + 1]) : 28000;

await Promise.all([MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder })
  .setVertexLayout(VertexLayout.SEPARATE);

const doc = await io.read(path.resolve(inputArg));
const root = doc.getRoot();

const prims = [];
let totalBefore = 0;
for (const m of root.listMeshes()) {
  for (const p of m.listPrimitives()) {
    const pos = p.getAttribute('POSITION');
    const idx = p.getIndices();
    if (!pos) continue;
    const tris = idx ? idx.getCount() / 3 : pos.getCount() / 3;
    totalBefore += tris;
    prims.push({ name: m.getName() || 'mesh', prim: p, tris });
  }
}

await doc.transform(dequantize());
let totalAfter = 0;
for (const { prim, tris } of prims) {
  const idx = prim.getIndices();
  const pos = prim.getAttribute('POSITION');
  if (!idx || !pos || totalBefore <= targetTotal || tris < 350) {
    totalAfter += tris;
    continue;
  }
  const share = tris / totalBefore;
  const targetIndices = Math.max(240, Math.floor(targetTotal * share) * 3);
  const rawIdx = new Uint32Array(idx.getArray());
  const posArr = new Float32Array(pos.getArray());
  const uv = prim.getAttribute('TEXCOORD_0');
  let simplified;
  if (uv) {
    const [res] = MeshoptSimplifier.simplifyWithAttributes(
      rawIdx, posArr, 3, new Float32Array(uv.getArray()), 2, [0.1, 0.1], null, targetIndices, 0.008
    );
    simplified = res;
  } else {
    const [res] = MeshoptSimplifier.simplify(rawIdx, posArr, 3, targetIndices, 0.008);
    simplified = res;
  }
  idx.setArray(simplified);
  compactPrimitive(prim);
  totalAfter += simplified.length / 3;
}

await doc.transform(prune());
for (const ext of root.listExtensionsUsed()) ext.dispose();

for (const tex of root.listTextures()) {
  const img = tex.getImage();
  if (!img) continue;
  const buf = Buffer.from(img);
  const meta = await sharp(buf).metadata();
  const out = await sharp(buf).resize({ width: 1024, height: 1024, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 88, chromaSubsampling: '4:4:4' }).toBuffer();
  tex.setImage(out).setMimeType('image/jpeg');
  console.log(`Compressed texture ${meta.width}x${meta.height} -> ${(out.length / 1024).toFixed(0)} KB`);
}

const outDir = fileURLToPath(new URL('../../whale-house/assets/models/furniture/', import.meta.url));
await mkdir(outDir, { recursive: true });
const bytes = Buffer.from(await io.writeBinary(doc));
const glbPath = path.join(outDir, `${nameArg}-opt.glb`);
const localJsPath = path.join(outDir, `${nameArg}-opt.local.js`);
await writeFile(glbPath, bytes);
await writeFile(
  localJsPath,
  `window.WHALE_LOCAL_GLB=window.WHALE_LOCAL_GLB||{};window.WHALE_LOCAL_GLB[${JSON.stringify(nameArg)}]=${JSON.stringify(bytes.toString('base64'))};\n`
);

console.log({
  name: nameArg,
  beforeTris: Math.round(totalBefore),
  afterTris: Math.round(totalAfter),
  meshes: root.listMeshes().length,
  materials: root.listMaterials().length,
  sizeKB: Math.round(bytes.length / 1024),
  glbPath,
});
