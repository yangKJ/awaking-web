//
//  collections.test.cjs
//  Awaking 官网静态检查
//
//  Created by Condy on 2026/12/29.
//

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '../awaking');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const locales = ['zh', 'en'];
const studies = ['sea', 'avenue', 'street', 'alpine', 'canyon', 'night'];
const page = (locale, name) => read(`${locale}/${name}/index.html`);
const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}=["']([^"']+)["']`, 'i'))?.[1];

test('参考图下载与试色逐项对应，摄影署名及哈希符合清单', () => {
  const manifest = JSON.parse(read('assets/studies/manifest.json'));
  assert.deepEqual(Object.keys(manifest.files).sort(), [...studies].sort());
  for (const key of studies) {
    const file = fs.readFileSync(path.join(root, `assets/studies/Bryan-${key}.jpg`));
    const preview = fs.readFileSync(path.join(root, `assets/studies/${key}-small.webp`));
    assert.equal(file.readUInt16BE(), 0xffd8);
    assert.ok(file.includes(Buffer.from('Bryan')));
    assert.equal(crypto.createHash('sha256').update(preview).digest('hex'), manifest.files[key].preview_sha256);
    assert.equal(crypto.createHash('sha256').update(file).digest('hex'), manifest.files[key].sha256);
  }
  for (const locale of locales) {
    const html = page(locale, 'resources');
    const editor = page(locale, 'playground');
    assert.match(html, /Bryan/);
    for (const key of studies) assert.ok(editor.includes(`name="reference" value="${key}"`));
    for (const key of studies) assert.ok(html.includes(`href="awaking-photo://reference/${key}"`));
    const articles = [...html.matchAll(/<article\s+id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
    assert.deepEqual(articles.map(match => match[1]), studies);
    assert.equal((html.match(/\sdownload=/g) || []).length, studies.length);
    for (const [, key, article] of articles) {
      const links = [...article.matchAll(/<a\b[^>]*>/gi)].map(match => match[0]);
      assert.equal(links.length, 2);
      assert.equal(attribute(links[0], 'download'), `Bryan-${key}.jpg`);
      assert.equal(attribute(links[0], 'href'), `../../assets/studies/Bryan-${key}.jpg`);
      assert.equal(attribute(links[1], 'href'), `../playground/?ref=${key}`);
    }
  }
});

test('双语画廊保留摄影署名与三个参考直达链接', () => {
  for (const locale of locales) {
    const html = page(locale, 'gallery');
    const road = html.match(/<section\b[^>]*id="bryan"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(road);
    assert.match(road, /Bryan/);
    const links = [...road.matchAll(/href="(awaking-photo:\/\/reference\/[^" ]+)"/g)].map(match => match[1]);
    assert.deepEqual(links, ['sea', 'avenue', 'street'].map(key => `awaking-photo://reference/${key}`));
  }
});

test('双语更新日志按日期倒序，版本与日期一致', () => {
  const releases = locales.map(locale => [...page(locale, 'updates').matchAll(
    /<time datetime="([^"]+)">[^<]+<\/time>\s*<h2>([\d.]+)/g
  )].map(([, date, version]) => `${date} ${version}`));
  assert.ok(releases[0].length > 1);
  assert.deepEqual(releases[0], [...releases[0]].sort().reverse());
  assert.deepEqual(releases[0], releases[1]);
});
