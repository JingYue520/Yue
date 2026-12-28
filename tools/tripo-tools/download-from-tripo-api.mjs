#!/usr/bin/env node
/**
 * Download a completed model GLB from the official Tripo3D OpenAPI.
 *
 * Docs: https://platform.tripo3d.com/docs/
 * Requires an official Tripo API Key (starts with "tsk_") and the model's task_id.
 *
 * Usage:
 *   $env:TRIPO_API_KEY="tsk_xxx"
 *   node download-from-tripo-api.mjs <task_id> [modelName] [--optimize] [--tris 75000]
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function parseArgs(argv) {
  const positional = [];
  let apiKey = process.env.TRIPO_API_KEY || '';
  let optimize = false;
  let tris = '75000';
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--key' && argv[i + 1]) apiKey = argv[++i];
    else if (arg === '--optimize') optimize = true;
    else if (arg === '--tris' && argv[i + 1]) tris = argv[++i];
    else if (!arg.startsWith('--')) positional.push(arg);
  }
  return { taskId: positional[0], modelName: positional[1] || 'chibi-maid', apiKey, optimize, tris };
}

const { taskId, modelName, apiKey, optimize, tris } = parseArgs(process.argv.slice(2));

if (!taskId || !apiKey) {
  console.error('Usage: TRIPO_API_KEY=tsk_xxx node download-from-tripo-api.mjs <task_id> [modelName] [--optimize]');
  console.error('  --key <tsk_...>  Optional if TRIPO_API_KEY env var is set.');
  console.error('  --optimize       Immediately run optimize-model.mjs after download.');
  console.error('\nNote: Models generated in the web studio without an OpenAPI key can be downloaded directly via the blue "导出 -> GLB" button on studio.tripo3d.com, then processed with import-chibi-maid.ps1 or optimize-model.mjs.');
  process.exit(1);
}

const endpoint = `https://api.tripo3d.com/v2/openapi/task/${encodeURIComponent(taskId)}`;
console.log(`Querying Tripo3D OpenAPI task ${taskId} ...`);

const res = await fetch(endpoint, {
  headers: { Authorization: `Bearer ${apiKey}` },
});

if (!res.ok) {
  const body = await res.text().catch(() => '');
  throw new Error(`Tripo3D API HTTP ${res.status}: ${body}`);
}

const payload = await res.json();
if (payload.code !== 0 || !payload.data) {
  throw new Error(`Tripo3D API error: ${JSON.stringify(payload)}`);
}

const { status, output } = payload.data;
if (status !== 'success') {
  throw new Error(`Task status is "${status}" (expected "success").`);
}

const glbUrl = output?.pbr_model || output?.model || output?.base_model;
if (!glbUrl) {
  throw new Error(`No GLB URL found in task output: ${JSON.stringify(output)}`);
}

const rawDir = fileURLToPath(new URL('../../whale-house/assets/models/raw/', import.meta.url));
await mkdir(rawDir, { recursive: true });
const outPath = path.join(rawDir, `${modelName}-raw.glb`);

console.log(`Downloading GLB -> ${outPath} ...`);
const fileRes = await fetch(glbUrl);
if (!fileRes.ok) {
  throw new Error(`Failed to download GLB (${fileRes.status})`);
}
const buf = Buffer.from(await fileRes.arrayBuffer());
await writeFile(outPath, buf);
console.log(`Saved ${(buf.length / 1024 / 1024).toFixed(2)} MB to ${outPath}`);

if (optimize) {
  const optScript = fileURLToPath(new URL('./optimize-model.mjs', import.meta.url));
  execFileSync(process.execPath, [optScript, outPath, modelName, '--tris', tris], { stdio: 'inherit' });
} else {
  console.log(`\nNext step: run optimization for web:\n  node optimize-model.mjs "${outPath}" ${modelName} --tris ${tris}`);
}
