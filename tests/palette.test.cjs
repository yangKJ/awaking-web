//
//  palette.test.cjs
//  Awaking 官网静态检查
//
//  Created by Condy on 2026/12/29.
//

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../awaking/shared/palette.js'), 'utf8');
const palette = vm.runInNewContext(source + '\nphotoPalette');
const pixels = (...values) => new Uint8ClampedArray(values);
const plain = value => JSON.parse(JSON.stringify(value));
const neutral = { color: 0, tone: 0, saturation: 0, brightness: 0 };
function render(input, original, reference, controls) {
  const output = new Uint8ClampedArray(input.length);
  palette.render(input, output, original, reference, controls);
  return output;
}

test('纯色与极小样本的五段分色均为有限值', () => {
  for (const input of [pixels(42, 80, 120, 255), pixels(7, 7, 7, 255, 7, 7, 7, 255)]) {
    const colors = plain(palette.analyze(input));
    assert.equal(colors.length, 5);
    for (const color of colors) {
      assert.equal(color.length, 3);
      assert.ok(color.every(Number.isFinite));
      assert.deepEqual(color, Array.from(input.slice(0, 3)));
    }
  }
});

test('中性色彩与影调保留像素，饱和度最低时输出灰阶', () => {
  const input = pixels(30, 110, 200, 255, 220, 65, 12, 255);
  const original = palette.analyze(input);
  const reference = palette.analyze(pixels(200, 20, 70, 255));
  assert.deepEqual(render(input, original, reference, neutral), input);
  const gray = render(input, original, reference, { ...neutral, saturation: -100 });
  for (let i = 0; i < gray.length; i += 4) {
    assert.equal(gray[i], gray[i + 1]);
    assert.equal(gray[i], gray[i + 2]);
  }
});
test('切换参考不改变原数据，重复渲染结果一致', () => {
  const input = pixels(30, 110, 200, 255, 220, 65, 12, 255);
  const original = palette.analyze(input);
  const reference = palette.analyze(pixels(200, 20, 70, 255));
  const saved = input.slice();
  const levels = plain(original);
  const controls = { ...neutral, color: 80, tone: 40 };
  const first = render(input, original, reference, controls);
  render(input, original, original, controls);
  assert.deepEqual(render(input, original, reference, controls), first);
  assert.deepEqual(input, saved);
  assert.deepEqual(plain(original), levels);
});
