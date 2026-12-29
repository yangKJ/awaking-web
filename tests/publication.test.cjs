//
//  publication.test.cjs
//  Awaking 官网静态检查
//
//  Created by Condy on 2026/12/29.
//

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const origin = 'https://awakingapp.com';
const read = file => fs.readFileSync(file, 'utf8');

function htmlFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return htmlFiles(file);
    return entry.isFile() && entry.name.endsWith('.html') ? [file] : [];
  });
}

function publicPath(file) {
  return '/' + path.relative(root, file).split(path.sep).join('/').replace(/index\.html$/, '');
}

function localFile(url) {
  const file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
  assert.ok(file === root || file.startsWith(root + path.sep), `路径越界 ${url}`);
  return fs.existsSync(file) && fs.statSync(file).isDirectory() ? path.join(file, 'index.html') : file;
}

const formalFiles = ['zh', 'en'].flatMap(locale => htmlFiles(path.join(root, 'awaking', locale)));

test('robots 指向根目录站点地图，递归地图仅收录正式双语页面', () => {
  const robots = read(path.join(root, 'robots.txt'));
  assert.match(robots, /^Sitemap:\s*https:\/\/awakingapp\.com\/sitemap\.xml\s*$/im);
  const pages = new Set();
  const visited = new Set();
  function visit(url) {
    assert.equal(url.origin, origin);
    assert.ok(!visited.has(url.href), `站点地图重复或循环 ${url}`);
    visited.add(url.href);
    const xml = read(localFile(url));
    const locations = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(match => new URL(match[1]));
    assert.ok(locations.length, `站点地图为空 ${url}`);
    if (/<sitemapindex\b/.test(xml)) {
      locations.forEach(visit);
    } else {
      assert.match(xml, /<urlset\b/);
      for (const location of locations) {
        assert.equal(location.origin, origin);
        assert.equal(location.search + location.hash, '');
        assert.ok(!pages.has(location.pathname), `页面重复 ${location}`);
        pages.add(location.pathname);
      }
    }
  }
  visit(new URL('/sitemap.xml', origin));
  assert.deepEqual([...pages].sort(), formalFiles.map(publicPath).sort());
});

test('404 页面提供中英文绝对路径返回入口', () => {
  const html = read(path.join(root, '404.html'));
  for (const locale of ['zh', 'en']) {
    assert.match(html, new RegExp(`href=["']/awaking/${locale}/["']`));
  }
});

test('正式页面的站内链接与资源可按发布路径解析', () => {
  for (const file of formalFiles) {
    const html = read(file);
    const base = new URL(publicPath(file), origin);
    for (const match of html.matchAll(/\b(?:href|src|poster)\s*=\s*["']([^"']+)["']/gi)) {
      const value = match[1];
      const url = new URL(value, base);
      if (url.origin !== origin) continue;
      const target = localFile(url);
      assert.ok(fs.existsSync(target), `${publicPath(file)} 无法解析 ${value}`);
      if (url.hash && target.endsWith('.html')) {
        const anchors = [...read(target).matchAll(/\s(?:id|name)\s*=\s*["']([^"']+)["']/gi)].map(item => item[1]);
        assert.ok(anchors.includes(decodeURIComponent(url.hash.slice(1))), `${publicPath(file)} 缺少锚点 ${value}`);
      }
    }
  }
});


test('中英文活动入口在上海时间截止时收起，长时间打开的页面同步生效', () => {
  const script = read(path.join(root, 'awaking/shared/event.js'));
  for (const locale of ['zh', 'en']) {
    const html = read(path.join(root, 'awaking', locale, 'stories/light-and-color/index.html'));
    const [, eventEnd] = html.match(/hidden data-event-end="([^"]+)"/);
    const event = { hidden: true, dataset: { eventEnd } };
    let now = Date.parse('2027-01-08T21:59:59Z');
    let tick;
    vm.runInNewContext(script, {
      document: { querySelector: () => event },
      Date: { parse: Date.parse, now: () => now },
      setTimeout(callback, delay) {
        assert.equal(delay, 1000);
        tick = callback;
      },
    });
    assert.equal(event.hidden, false);
    now += 1000;
    tick();
    assert.equal(event.hidden, true);
  }
});
