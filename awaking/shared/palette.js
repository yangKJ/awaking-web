//
//  palette.js
//  Awaking 官网
//
//  Created by Condy on 2026/12/29.
//

// 在五个等像素数量的亮度区间内提取平均色，避免少量高光主导配色。
const photoPalette = (() => {
  const light = (r, g, b) => Math.round((54 * r + 183 * g + 19 * b) / 256);

  function analyze(data) {
    const bins = Array.from({ length: 256 }, () => [0, 0, 0, 0]);
    for (let i = 0; i < data.length; i += 4) {
      const bin = bins[light(data[i], data[i + 1], data[i + 2])];
      for (let c = 0; c < 3; c++) bin[c] += data[i + c];
      bin[3]++;
    }
    const colors = Array.from({ length: 5 }, () => [0, 0, 0]);
    const counts = new Float64Array(5);
    let total = 0;
    for (const bin of bins) {
      if (!bin[3]) continue;
      for (let j = 0; j < 5; j++) {
        const start = Math.max(total, j * data.length / 20);
        const end = Math.min(total + bin[3], (j + 1) * data.length / 20);
        if (end <= start) continue;
        for (let c = 0; c < 3; c++) colors[j][c] += bin[c] * (end - start) / bin[3];
        counts[j] += end - start;
      }
      total += bin[3];
    }
    return colors.map((color, i) => color.map(channel => Math.round(channel / counts[i])));
  }

  function render(source, output, original, reference, controls) {
    const levels = original.map(color => light(...color));
    const shifts = reference.map((color, i) => {
      const tone = light(...color) - levels[i];
      return color.map((channel, c) =>
        (channel - original[i][c] - tone) * controls.color / 100 + tone * controls.tone / 100
      );
    });
    // 把每个亮度的偏移预先算好，拖动滑杆时逐像素只做查表和线性运算。
    const table = new Float32Array(256 * 3);
    for (let y = 0; y < 256; y++) {
      let weight = 0;
      for (let j = 0; j < 5; j++) {
        const w = 1 / (1 + ((y - levels[j]) / 28) ** 2);
        weight += w;
        for (let c = 0; c < 3; c++) table[3 * y + c] += w * shifts[j][c];
      }
      for (let c = 0; c < 3; c++) table[3 * y + c] /= weight;
    }
    const saturation = 1 + controls.saturation / 100;
    for (let i = 0; i < source.length; i += 4) {
      const idx = 3 * light(source[i], source[i + 1], source[i + 2]);
      const r = source[i] + table[idx];
      const g = source[i + 1] + table[idx + 1];
      const b = source[i + 2] + table[idx + 2];
      const y = (54 * r + 183 * g + 19 * b) / 256;
      const offset = y * (1 - saturation) + controls.brightness * 1.6;
      output[i] = r * saturation + offset;
      output[i + 1] = g * saturation + offset;
      output[i + 2] = b * saturation + offset;
      output[i + 3] = 255;
    }
  }

  return { analyze, render };
})();
