import { readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('../', import.meta.url));
const root = path.resolve(process.argv[2] || (existsSync(path.join(project, 'whale-house')) ? path.join(project, 'whale-house') : project));
const bookRoot = path.join(root, 'books');
const output = path.join(root, 'src', 'books-library.js');
const allowed = new Set(['.md', '.txt', '.pdf', '.html']);
const notes = new Set(['.md', '.txt']);
const ignore = /^readme(?:\.|$)/i;
const colors = ['#4e7762', '#65578d', '#3d708a', '#936444', '#756565'];
const slug = name => name.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') || 'document';
const extension = name => path.extname(name).toLowerCase();
const stem = name => name.slice(0, -path.extname(name).length);
const titleCase = name => name.replace(/[-_]+/g, ' ').replace(/\b[a-z]/g, x => x.toUpperCase());
const publicPath = filename => 'books/' + path.relative(bookRoot, filename).split(path.sep).map(encodeURIComponent).join('/');
const compare = (a, b) => a.localeCompare(b, 'en', { numeric: true });
const plain = value => String(value || '').trim().replace(/^(["'])([\s\S]*)\1$/, '$2');

async function filesIn(folder) {
  const entries = await readdir(folder, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((a, b) => compare(a.name, b.name))) {
    if (entry.name.startsWith('.') || ignore.test(entry.name)) continue;
    const file = path.join(folder, entry.name);
    if (entry.isDirectory()) files.push(...await filesIn(file));
    else if (entry.isFile() && allowed.has(extension(entry.name))) files.push(file);
  }
  return files;
}

// The frontmatter fields are flat strings or a flat, inline or indented tags list.
function frontmatter(text) {
  const meta = {};
  const block = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text);
  if (!block) return { meta, markdown: text.trim() };
  let key;
  for (const line of block[1].split('\n')) {
    const field = /^([\w-]+):[ \t]*(.*)$/.exec(line);
    if (field) {
      [, key] = field;
      if (key === 'tags') meta.tags = field[2].replace(/^\[|\]$/g, '').split(/[,，]/).map(plain).filter(Boolean);
      else meta[key] = plain(field[2]);
    } else if (key === 'tags' && /^\s+- /.test(line)) {
      meta.tags.push(plain(line.replace(/^\s+- /, '')));
    }
  }
  return { meta, markdown: text.slice(block[0].length).trim() };
}

function sections(markdown) {
  const result = [];
  let fence = '';
  for (const [line, text] of markdown.split('\n').entries()) {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(text);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = '';
      continue;
    }
    if (fence) continue;
    const heading = /^ {0,3}(#{2,3})\s+(.+?)\s*#*\s*$/.exec(text);
    if (heading) result.push({ id: 'section-' + (result.length + 1), line, level: heading[1].length, title: heading[2] });
  }
  return result;
}

function summaryFrom(markdown) {
  return (markdown.split(/\n\s*\n/).find(block => /^[\p{L}\p{N}]/u.test(block)) || '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`]/g, '').replace(/\s+/g, ' ').slice(0, 150);
}

async function categoryOf(entry, index) {
  const dir = path.join(bookRoot, entry.name);
  const files = await filesIn(dir);
  const configPath = path.join(dir, '_category.json');
  const config = existsSync(configPath) ? JSON.parse(await readFile(configPath, 'utf8')) : {};
  const category = {
    id: slug(entry.name), name: config.name || titleCase(entry.name),
    nameEn: config.nameEn || titleCase(entry.name), order: config.order ?? 100,
    color: /^#[0-9a-f]{6}$/i.test(config.color || '') ? config.color : colors[index % colors.length]
  };

  const byBase = new Map();
  for (const filename of files) {
    const base = stem(filename);
    if (!byBase.has(base)) byBase.set(base, []);
    byBase.get(base).push(filename);
  }
  const drafts = [];
  const attached = new Set();
  for (const filename of files.filter(file => notes.has(extension(file)))) {
    const text = (await readFile(filename, 'utf8')).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    const { meta, markdown } = frontmatter(text);
    const heading = /^#\s+([^\n]+)(?:\n+|$)/.exec(markdown);
    const body = heading ? markdown.slice(heading[0].length).trim() : markdown;
    const originals = byBase.get(stem(filename)).filter(file => !notes.has(extension(file)));
    if (meta.original) {
      const original = path.resolve(path.dirname(filename), meta.original);
      if (!files.includes(original) || notes.has(extension(original))) throw new Error('Invalid original in ' + publicPath(filename));
      if (!originals.includes(original)) originals.push(original);
    }
    originals.forEach(file => attached.add(file));
    const words = (body.match(/\p{Script=Han}|[\p{Script=Latin}\p{N}]+/gu) || []).length;
    if (meta.url && !/^https:\/\//i.test(meta.url)) throw Error('Expected HTTPS book URL in '+filename);
    if (meta.url) new URL(meta.url);
    drafts.push({
      author: meta.author, quote: meta.quote, lead: meta.lead, url: meta.url, provider: meta.provider,
      filename, original: originals, id: meta.slug ? slug(meta.slug) : null,
      title: meta.title || heading?.[1] || titleCase(stem(path.basename(filename))),
      titleEn: meta.titleEn || '', summary: meta.summary || summaryFrom(body), summaryEn: meta.summaryEn || '',
      tags: meta.tags || [], kind: ['reading','guide','volume','essay'].includes(meta.kind) ? meta.kind : extension(filename).slice(1),
      words, minutes: Math.max(1, Math.ceil(words / 250)), toc: sections(body), body,
      reactions: [meta.child || '', meta.teen || '', meta.adult || '']
    });
  }
  for (const filename of files.filter(file => !notes.has(extension(file)) && !attached.has(file))) {
    drafts.push({
      filename, original: [filename], id: null, title: titleCase(stem(path.basename(filename))),
      titleEn: '', summary: '', summaryEn: '', tags: [], kind: extension(filename).slice(1),
      words: 0, minutes: null, toc: [], body: '', reactions: []
    });
  }
  const reserved = new Set(drafts.map(d => d.id).filter(Boolean));
  if (reserved.size !== drafts.filter(d => d.id).length) throw new Error('Duplicate explicit slug in ' + category.id);
  const entries = drafts.map(({ filename, original, id, ...document }) => {
    const base = slug(stem(path.relative(dir, filename)));
    if (!id) {
      id = base;
      for (let suffix = 2; reserved.has(id); suffix++) id = base + '-' + suffix;
      reserved.add(id);
    }
    return { ...document, category: category.id, id, path: publicPath(filename),
      originals: original.map(file => ({ path: publicPath(file), kind: extension(file).slice(1) })) };
  });
  return { ...category, count: entries.length, entries };
}

const folders = (await readdir(bookRoot, { withFileTypes: true }))
  .filter(entry => entry.isDirectory() && !entry.name.startsWith('.')).sort((a, b) => compare(a.name, b.name));
const categories = await Promise.all(folders.map(categoryOf));
categories.sort((a, b) => a.order - b.order || compare(a.nameEn, b.nameEn));
if (new Set(categories.map(category => category.id)).size !== categories.length) throw new Error('Category slugs must be unique');
const data = categories.map(({ entries, order, ...category }) => category);
const entries = categories.flatMap(category => category.entries);
// Keep chapter books out of the 3D home's startup payload. Classic scripts also load from file://.
for (const book of entries.filter(entry => entry.kind === 'volume')) {
  const chapters = book.toc;
  if (!chapters.length || chapters[0].line !== 0 || chapters.some(c => c.level !== 2))
    throw Error('A volume must start with ## and use only ## chapter headings: ' + book.path);
  const lines = book.body.split('\n');
  const pages = chapters.map((chapter, i) => lines.slice(chapter.line+1, chapters[i+1]?.line).join('\n').trim());
  if (pages.some(page => !page)) throw Error('Empty chapter: ' + book.path);
  const name = 'volume-' + book.category + '-' + book.id + '.js';
  const id = JSON.stringify(book.category+'/'+book.id);
  await writeFile(path.join(root,'src',name), '(window.HouseVolumes ||= {})[' + id + '] = ' + JSON.stringify(pages) + ';\n');
  book.volume = 'src/' + encodeURIComponent(name);
  book.body = chapters.map(c=>c.title).join('\n');
}
// The message service accepts only actual book threads, never arbitrary visitor-created boards.
await writeFile(path.join(root, '..', 'tools', 'book-topics.json'),
  JSON.stringify(entries.map(book => 'book/' + book.category + '/' + book.id), null, 2) + '\n');
const temporary = output + '.' + randomUUID() + '.tmp';
try {
  await writeFile(temporary, '// Generated by tools/sync-books.mjs\nwindow.HouseBooks = ' + JSON.stringify({ categories: data, entries }, null, 2) + ';\n', 'utf8');
  await rename(temporary, output);
} finally {
  await rm(temporary, { force: true });
}
console.log('Synced ' + entries.length + ' documents in ' + categories.length + ' categories');
