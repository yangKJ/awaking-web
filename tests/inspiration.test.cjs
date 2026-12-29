//
//  inspiration.test.cjs
//  Awaking 官网静态检查
//
//  Created by Condy on 2026/12/29.
//

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const assets = path.resolve(__dirname, '../awaking/assets');
const inspiration = path.join(assets, 'inspiration');
const source = path.join(assets, 'site-v4');
const readJSON = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

test('雾中公路的双语署名、参考顺序和强度与 App 导出记录一致', () => {
  const folder = path.join(inspiration, 'fog-road');
  const { assets, photographer } = readJSON(path.join(folder, 'manifest.json'));
  assert.equal(photographer, 'Bryan');
  for (const [file, asset] of Object.entries(assets)) {
    assert.equal(hash(path.join(folder, file)), asset.sha256, file);
  }
  for (const lang of ['zh', 'en']) {
    const html = fs.readFileSync(path.join(__dirname, '../awaking', lang, 'inspiration/index.html'), 'utf8');
    const section = html.match(/<section id="fog-road"[\s\S]*?<\/section>/)[0];
    assert.ok(section.includes(photographer));
    const images = [...section.matchAll(/fog-road\/([\w-]+\.webp)/g)].map(match => match[1]);
    assert.deepEqual(images, ['road.webp', 'finish.webp', 'sea.webp', 'avenue.webp', 'street.webp']);
    const amounts = [...section.matchAll(/<span>(\d+)%<\/span>/g)].map(match => Number(match[1]));
    assert.deepEqual(amounts, images.slice(2).map(file => assets[file].percent));
  }
});

test('五张输入与站点素材清单及文件哈希一致', () => {
  const manifest = readJSON(path.join(inspiration, 'manifest.json'));
  const originals = readJSON(path.join(source, 'manifest.json')).assets;
  const files = {
    source: 'match-original.webp',
    pool: 'match-reference.webp',
    facade: 'inspiration-color-architecture.webp',
    flags: 'inspiration-summer-flags.webp',
    flowers: 'inspiration-window-flowers.webp',
  };
  assert.deepEqual(Object.keys(manifest.inputs).sort(), Object.keys(files).sort());
  for (const [key, file] of Object.entries(files)) {
    assert.equal(manifest.inputs[key].file, file);
    const original = originals.find(entry => entry.file === file);
    assert.ok(original, `站点清单缺少 ${file}`);
    assert.equal(manifest.inputs[key].sha256, original.output_sha256, file);
    assert.equal(hash(path.join(source, file)), manifest.inputs[key].sha256, file);
  }
});

test('十六种色彩、影调与追光组合完整且输出哈希一致', () => {
  const { results } = readJSON(path.join(inspiration, 'manifest.json'));
  const expected = ['pool', 'facade', 'flags', 'flowers'].flatMap(color =>
    ['pool', 'flowers'].flatMap(tone => ['off', 'flowers'].map(light => `${color}-${tone}-${light}.webp`))
  );
  assert.deepEqual(Object.keys(results).sort(), expected.sort());
  assert.deepEqual(fs.readdirSync(inspiration).filter(file => file.endsWith('.webp')).sort(), expected);
  assert.equal(new Set(Object.values(results)).size, expected.length);
  for (const [file, checksum] of Object.entries(results)) {
    assert.equal(hash(path.join(inspiration, file)), checksum, file);
  }
});
