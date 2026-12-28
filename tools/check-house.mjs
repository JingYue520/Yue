#!/usr/bin/env node
// 鲸居 · Whale House 一键全屋健康体检脚本（零外部依赖）
// 自动检查：1) JS 语法；2) 14 个 3D 房间正常构建与沙盘构建；3) 全部交互点寻路 100% 可达；4) 书库与贴纸状态。
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const houseDir = path.join(rootDir, 'whale-house');
const srcDir = path.join(houseDir, 'src');

console.log('🐋 [1/3] 正在同步书库与音乐…');
execFileSync(process.execPath, [path.join(__dirname, 'sync-books.mjs')], { stdio: 'inherit' });
execFileSync(process.execPath, [path.join(__dirname, 'sync-music.mjs')], { stdio: 'inherit' });

console.log('🐋 [2/3] 正在检查 whale-house/src 全部脚本语法...');
const jsFiles = fs.readdirSync(srcDir).filter(f => f.endsWith('.js')).sort();
for (const file of jsFiles) {
  execFileSync(process.execPath, ['--check', path.join(srcDir, file)], { stdio: 'inherit' });
}
console.log(`   ✓ ${jsFiles.length} 个脚本语法全部通过`);

console.log('🐋 [3/3] 正在验证全屋 14 个 3D 空间构建与寻路可达性...');
function mockCtx() {
  const grad = { addColorStop() {} };
  return new Proxy({
    createLinearGradient: () => grad,
    createRadialGradient: () => grad,
    measureText: (t) => ({ width: String(t).length * 10 }),
    getImageData: (_x, _y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData() {},
  }, { get: (t, k) => (k in t ? t[k] : () => {}) });
}
function makeEl(tag) {
  return {
    tagName: String(tag).toUpperCase(),
    width: 256, height: 256, style: { setProperty() {}, removeProperty() {} },
    classList: { add() {}, remove() {}, toggle() { return false; } },
    dataset: {}, children: [], options: [],
    getContext: () => mockCtx(),
    toDataURL: () => 'data:image/png;base64,',
    append(...n) { this.children.push(...n); },
    prepend(...n) { this.children.unshift(...n); },
    replaceChildren(...n) { this.children = [...n]; },
    setAttribute() {}, removeAttribute() {}, getAttribute: () => '',
    addEventListener() {}, removeEventListener() {},
    querySelector: () => makeEl('div'),
    querySelectorAll: () => [],
  };
}
const sandbox = {
  console: { ...console, warn() {} },
  Math, Date, Intl, JSON, Object, Array, Map, Set, WeakMap, Promise,
  Float32Array, Uint8Array, Uint16Array, Uint32Array, Int32Array, DataView, ArrayBuffer,
  TextDecoder, Blob, URL: { createObjectURL: () => 'blob:mock', revokeObjectURL() {} },
  performance: { now: () => 0 },
  addEventListener() {}, removeEventListener() {},
  requestAnimationFrame: () => 1, cancelAnimationFrame() {},
  setTimeout, clearTimeout, setInterval: () => 1, clearInterval() {},
  localStorage: { getItem: () => null, setItem() {} },
  location: { protocol: 'file:', hash: '#/living', replace() {} },
  history: { state: null, replaceState() {} },
  navigator: { onLine: true },
  matchMedia: () => ({ matches: false, addEventListener() {} }),
  ResizeObserver: class { observe() {} disconnect() {} },
  document: {
    documentElement: { lang: 'zh-CN' },
    body: makeEl('body'),
    hidden: false,
    createElement: makeEl,
    createElementNS: (_, t) => makeEl(t),
    createDocumentFragment: () => makeEl('frag'),
    createTextNode: (t) => ({ textContent: t }),
    getElementById: () => makeEl('div'),
    querySelector: () => makeEl('div'),
    querySelectorAll: () => [],
  },
};
sandbox.window = sandbox;
sandbox.self = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

const html = fs.readFileSync(path.join(houseDir, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
for (const rel of scripts) {
  if (rel === 'src/app.js') continue;
  const code = fs.readFileSync(path.join(houseDir, rel), 'utf8');
  vm.runInContext(code, sandbox, { filename: rel });
}

const roomIds = Object.keys(sandbox.HOUSE.rooms);
const dialogue = sandbox.HouseDialogue;
for (const roomId of roomIds) {
  const tour = dialogue.answer('带我逛逛', {roomId});
  assert.equal(tour.context.room, roomId);
  assert.ok(tour.options.length >= 2 && tour.options.every(choice => choice.href.startsWith('#/'+roomId+'/')));
}
const ask = (query, previous) => dialogue.answer(query, {roomId:'gallery', previous});
const galleryTour = ask('带我逛逛');
assert.match(dialogue.greeting('gallery'), /二楼空中艺廊/);
assert.equal(ask('下一站',galleryTour).options[0].href,'#/bedroom');
assert.equal(ask('我想看看第二幅',galleryTour).navigate,'#/gallery/galleryArt/light-studies/balcony');
assert.equal(ask('我想看看黄昏折线').navigate,'#/gallery/galleryArt/light-studies/balcony');
assert.equal(ask('有哪几幅画').options.length,3);
assert.equal(ask('带我去厨房').navigate,'#/kitchen');
assert.equal(ask('水族馆在哪').options[0].href,'#/aquarium');
assert.equal(ask('水族馆在哪').effect,undefined);
assert.equal(ask('为什么叫鲸居').options[0].href,'#/aquarium/tank/whales');
assert.equal(ask('换成橘子海黄昏').value,'sunset');
assert.equal(ask('亮一点').value,'on');
assert.equal(ask('展示歌单').widget,'playlist');
assert.equal(ask('继续播').effect,'resume');
const books = ask('我想读书房的 RAG');
assert.equal(books.topic,'books');
assert.match(books.options[0].href, /^#\/study\/books\/[^/]+\/[^/]+$/);
const [, , , category, bookId] = books.options[0].href.split('/').map(decodeURIComponent);
assert.ok(sandbox.HouseLibrary.entries.some(book => book.id===bookId && book.category===category));
assert.ok(books.options.every(choice => {
  const [, , , category, id] = choice.href.split('/').map(decodeURIComponent);
  return /\brag\b|检索增强/iu.test(sandbox.HouseLibrary.sourceText(sandbox.HouseLibrary.books.get(category+'/'+id)));
}));
assert.match(ask('RAG 是什么').reply, /检索和重排/);
assert.match(ask('为什么',books).reply, /检索和重排/);
assert.equal(ask('zzqx-fresh-unrecognized'),null);
sandbox.HouseState.set('language','en');
assert.match(dialogue.greeting('gallery'), /Upper gallery/);
assert.equal(ask('show me the second painting',galleryTour).navigate,'#/gallery/galleryArt/light-studies/balcony');
assert.equal(ask('resume music').effect,'resume');
sandbox.HouseState.set('language','zh');
console.log('Chat routing passed for all 14 rooms, exhibit links, follow-ups, library, controls and EN.');
const mahjong = sandbox.HouseMahjongGame;
const red = mahjong.RED;
const sevenPairsWait = [0,0,2,2,3,3,5,5,6,6,8,8,9];
const guests = ['dragon','rat','dog'];
const newMatch = () => mahjong.create({guests,rng:()=>.5});
const dealt = newMatch().g;
const fullSet = dealt.players.flatMap(p => p.hand).concat(dealt.wall);
assert.equal(fullSet.length,112);
assert.equal(new Set(fullSet).size,28);
for (const tile of new Set(fullSet)) assert.equal(fullSet.filter(t => t===tile).length,4);
assert.equal(dealt.wall.length,59);
assert.ok(dealt.players[1].coins>=120000);
assert.ok(dealt.players[2].coins>=2000&&dealt.players[2].coins<=5000);
assert.ok(mahjong.startingCoins('rat',()=>.05)<mahjong.startingCoins('rat',()=>.95));
assert.equal(mahjong.create({guests,balances:{rat:816}}).g.players[2].coins,816);

const claims = newMatch();
claims.g.players[0].hand = [red,red,red,red];
assert.equal(claims.options().length,0);
assert.equal(claims.act({kind:'concealed',tile:red}),false);
assert.equal(claims.discard(red),true);
claims.g.players[1].hand = sevenPairsWait.slice();
claims.g.players[2].hand = [];
claims.g.players[3].hand = [];
assert.equal(claims.auto(),true);
assert.equal(claims.g.result.who,1);
assert.equal(claims.g.result.points.hard,false);
assert.equal(claims.g.result.redMultiplier,1);
assert.equal(claims.g.players[0].redDiscards,1);

const playerClaims = newMatch();
playerClaims.g.phase = 'claim';
playerClaims.g.pending = {from:1,tile:red,robbing:false};
playerClaims.g.players[1].river.push(red);
playerClaims.g.players[0].hand = [...sevenPairsWait.slice(0,10),red,red,red];
assert.equal(playerClaims.options().map(o=>o.kind).join(','),'win');
assert.ok(playerClaims.act({kind:'win',tile:red}));
assert.equal(playerClaims.g.result.points.hard,false);

const bonusWin = newMatch();
bonusWin.g.players[0].hand = [red,red];
assert.equal(bonusWin.discard(red),true);
assert.equal(bonusWin.auto(),true);
bonusWin.g.phase = 'discard'; bonusWin.g.turn = 0;
assert.equal(bonusWin.discard(red),true);
assert.equal(bonusWin.auto(),true);
bonusWin.g.phase = 'discard'; bonusWin.g.turn = 0; bonusWin.g.drawn = 9;
bonusWin.g.players[0].hand = [...sevenPairsWait,9];
assert.ok(bonusWin.act({kind:'win',tile:9}));
const {result} = bonusWin.g;
assert.equal(result.redMultiplier,3);
const payout = 10 * 2 ** result.points.fan * 3;
assert.equal(result.lines.reduce((sum,[,coins])=>sum+coins,0),3*payout);
console.log('Mahjong passed: 112 tiles, red-dragon claims and payouts, and zodiac bankrolls.');

let totalTargets = 0;
const unreachable = [];
for (const id of roomIds) {
  const m = sandbox.HouseModels.rooms(id, null, {});
  sandbox.HouseModels.rooms(id, null, { overview: true });
  const nav = sandbox.HouseNavigation.map(m.blocks, m.bounds, m.walkable);
  const spawn = nav.spawn(m.spawn || [1.05, 0.78]);
  if(id==='living'){
    // Pass through the visible gap and round the diagonal tea-table corner.
    assert.ok(nav.legal([5.65,3.68]));
    assert.ok(nav.legal([6.57,3.14]));
    assert.ok(nav.walk([5.65,3.68],[7.09,3.57]).length);
    assert.ok(!nav.legal([5.65,2.62]));
    assert.ok(!nav.legal([5.65,5.45]));
  }
  for (const t of m.targets) {
    totalTargets++;
    const route = nav.walk(spawn, t.approach);
    if (!route || !route.length) {
      unreachable.push(`${id} -> ${t.key} (${JSON.stringify(t.approach)})`);
    }
  }
}

if (unreachable.length) {
  console.error('❌ 发现寻路不可达的交互点：\n  - ' + unreachable.join('\n  - '));
  process.exit(1);
}

console.log(`   ✓ 全屋 ${roomIds.length} 个空间、${totalTargets} 个交互目标与沙盘模型全部体检通过！`);
