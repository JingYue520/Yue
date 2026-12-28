import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO, VertexLayout } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { compactPrimitive, dequantize, prune } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const out = fileURLToPath(new URL('../../whale-house/assets/models/', import.meta.url));
const raw = path.join(out, 'raw');
const files = await readdir(raw);
const source = process.argv[2] || path.join(raw, files.includes('tripo_adult_maid.glb')
  ? 'tripo_adult_maid.glb' : files.find(f => /^tripo_model_.*\.glb$/i.test(f)));
await Promise.all([MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({'meshopt.decoder': MeshoptDecoder}).setVertexLayout(VertexLayout.SEPARATE);
const doc = await io.read(source);
const root = doc.getRoot();
const [mesh] = root.listMeshes();
if (root.listMeshes().length !== 1 || mesh.listPrimitives().length !== 1 || root.listSkins().length)
  throw new Error('Expected the single textured mesh in the Tripo adult maid original.');
const [prim] = mesh.listPrimitives();
const indices = prim.getIndices();
const pos = prim.getAttribute('POSITION').getArray();
const uv = prim.getAttribute('TEXCOORD_0').getArray();
const [result, error] = MeshoptSimplifier.simplifyWithAttributes(
  new Uint32Array(indices.getArray()), pos, 3, uv, 2, [.12, .12], null, 90000 * 3, .005);
const before = indices.getCount() / 3;
indices.setArray(result);
compactPrimitive(prim);
await doc.transform(dequantize(), prune());
for (const ext of root.listExtensionsUsed()) ext.dispose();
const [texture] = root.listTextures();
const input = Buffer.from(texture.getImage());
const original = await sharp(input).metadata();
texture.setImage(await sharp(input).resize({width:2048,height:2048,fit:'inside',withoutEnlargement:true})
  .jpeg({quality:90,chromaSubsampling:'4:4:4'}).toBuffer()).setMimeType('image/jpeg');
const bytes = Buffer.from(await io.writeBinary(doc));
await writeFile(path.join(out, 'adult-maid-opt.glb'), bytes);
// Chromium blocks fetch of sibling files from file://. This script carries the same GLB bytes.
await writeFile(path.join(out, 'adult-maid-opt.local.js'),
  'window.tripoAdultMaidBytes="' + bytes.toString('base64') + '";\n');
console.log({source, before, after:result.length / 3, error, originalTexture:[original.width,original.height], bytes:bytes.length});
