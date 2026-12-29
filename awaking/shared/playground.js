//
//  playground.js
//  Awaking 官网
//
//  Created by Condy on 2026/12/29.
//

(() => {
  const get = id => document.getElementById(id);
  const canvas = document.querySelector('canvas');
  const context = canvas.getContext('2d');
  const before = get('before');
  const save = get('save');
  const message = get('message');
  const choices = Array.from(document.querySelectorAll('input[name="reference"]'));
  const custom = document.querySelector('.custom');
  const controls = Array.from(document.querySelectorAll('.adjust input'));
  const chinese = document.documentElement.lang.startsWith('zh');
  const text = (zh, en) => chinese ? zh : en;
  const loading = text('正在读取图片…', 'Loading photo…');
  const failed = text('无法读取这张照片，请换一张 JPEG、PNG 或 WebP。', 'Could not read this photo. Try another JPEG, PNG or WebP.');
  let original, edited, sourceColors, referenceColors, referenceKey, preview;
  let frame, exporting = false, isStudy = false;
  const revisions = { photo: 0, reference: 0 };
  const pending = new Set();

  function availability() {
    save.disabled = exporting || pending.size > 0 || !original || !referenceColors;
  }

  // 本地文件只交给浏览器解码，导出尺寸独立于屏幕尺寸。
  async function readImage(source, edge) {
    const local = source instanceof File;
    if (local && !['image/jpeg', 'image/png', 'image/webp'].includes(source.type)) throw new Error('format');
    const image = new Image();
    image.src = local ? URL.createObjectURL(source) : source;
    try {
      await image.decode();
      const scale = Math.min(1, edge / Math.max(image.naturalWidth, image.naturalHeight));
      const surface = document.createElement('canvas');
      surface.width = Math.max(1, Math.round(image.naturalWidth * scale));
      surface.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const ctx = surface.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, surface.width, surface.height);
      ctx.drawImage(image, 0, 0, surface.width, surface.height);
      return surface;
    } finally {
      if (local) URL.revokeObjectURL(image.src);
    }
  }

  function makePreview(surface) {
    const scale = 800 / Math.max(surface.width, surface.height);
    if (scale >= 1) return null;
    const small = document.createElement('canvas');
    small.width = Math.max(1, Math.round(surface.width * scale));
    small.height = Math.max(1, Math.round(surface.height * scale));
    const ctx = small.getContext('2d');
    ctx.drawImage(surface, 0, 0, small.width, small.height);
    return {
      small, ctx,
      original: ctx.getImageData(0, 0, small.width, small.height),
      edited: ctx.createImageData(small.width, small.height),
    };
  }

  function render(dragging = false) {
    cancelAnimationFrame(frame);
    if (!original) return;
    if (before.checked || !referenceColors) {
      context.putImageData(original, 0, 0);
      return;
    }
    const settings = Object.fromEntries(controls.map(input => [input.id, Number(input.value)]));
    if (dragging && preview) {
      photoPalette.render(preview.original.data, preview.edited.data, sourceColors, referenceColors, settings);
      preview.ctx.putImageData(preview.edited, 0, 0);
      context.drawImage(preview.small, 0, 0, canvas.width, canvas.height);
    } else {
      photoPalette.render(original.data, edited.data, sourceColors, referenceColors, settings);
      context.putImageData(edited, 0, 0);
    }
  }

  function adjust(dragging = false) {
    before.checked = false;
    controls.forEach(input => { input.previousElementSibling.value = input.value; });
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => render(dragging));
  }

  function reflectChoice() {
    choices.forEach(input => { input.checked = input.value === referenceKey; });
    custom.classList.toggle('active', referenceKey === 'custom');
    get('reference-file').setAttribute('aria-label', referenceKey === 'custom'
      ? text('已使用自选参考图，点按更换', 'Custom reference selected. Choose another photo')
      : text('选择参考图', 'Choose a reference photo'));
  }

  async function load(kind, source, key) {
    const request = ++revisions[kind];
    pending.add(kind);
    message.textContent = loading;
    availability();
    try {
      const surface = await readImage(source, kind === 'photo' ? 2048 : 240);
      if (request !== revisions[kind]) return;
      const pixels = surface.getContext('2d').getImageData(0, 0, surface.width, surface.height);
      const colors = photoPalette.analyze(pixels.data);
      if (kind === 'photo') {
        preview = makePreview(surface);
        isStudy = !(source instanceof File);
        original = pixels;
        sourceColors = colors;
        canvas.width = surface.width;
        canvas.height = surface.height;
        edited = context.createImageData(canvas.width, canvas.height);
      } else {
        referenceColors = colors;
        referenceKey = key;
        const thumb = custom.querySelector('span');
        thumb.style.backgroundImage = key === 'custom' ? 'url(' + surface.toDataURL() + ')' : '';
        reflectChoice();
        get('swatches').replaceChildren(...colors.map(color => {
          const chip = document.createElement('span');
          chip.style.backgroundColor = 'rgb(' + color.join(',') + ')';
          chip.title = '#' + color.map(v => v.toString(16).padStart(2, '0')).join('');
          return chip;
        }));
        const url = new URL(location.href);
        if (key === 'custom') url.searchParams.delete('ref');
        else url.searchParams.set('ref', key);
        if (location.protocol !== 'file:') history.replaceState(history.state, '', url.href);
        document.querySelector('.switch').search = key === 'custom' ? '' : '?ref=' + key;
      }
      before.checked = false;
      render();
    } catch {
      if (request !== revisions[kind]) return;
      if (kind === 'reference') reflectChoice();
      const retained = kind === 'photo' ? original : referenceColors;
      message.textContent = retained
        ? text('图片读取失败，已保留上一次的选择。', 'Could not read this file. The previous selection is still active.')
        : failed;
    } finally {
      if (request === revisions[kind]) {
        pending.delete(kind);
        if (!pending.size && message.textContent === loading) message.textContent = '';
        availability();
      }
    }
  }

  function preset(key) {
    load('reference', '../../assets/studies/' + key + '-small.webp', key);
  }
  choices.forEach(input => input.addEventListener('change', () => preset(input.value)));
  for (const [id, kind] of [['photo', 'photo'], ['reference-file', 'reference']]) {
    const input = get(id);
    input.addEventListener('change', () => {
      const file = input.files[0];
      input.value = '';
      if (file) load(kind, file, 'custom');
    });
  }
  controls.forEach(input => {
    input.addEventListener('input', () => adjust(true));
    input.addEventListener('change', () => render());
  });
  before.addEventListener('change', () => render());
  get('clear').addEventListener('click', () => {
    controls.forEach(input => { input.value = input.defaultValue; });
    adjust();
  });

  // 署名独立排在示例作品下方，导入的照片始终使用原画布导出。
  function exportCanvas() {
    if (!isStudy) return canvas;
    const print = document.createElement('canvas');
    print.width = canvas.width;
    print.height = canvas.height + 44;
    const ctx = print.getContext('2d');
    ctx.drawImage(canvas, 0, 0);
    ctx.fillStyle = '#101010';
    ctx.fillRect(0, canvas.height, print.width, 44);
    ctx.fillStyle = 'white';
    ctx.font = '17px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('Photography by Bryan', print.width / 2, canvas.height + 28);
    return print;
  }

  save.addEventListener('click', () => {
    before.checked = false;
    render();
    exporting = true;
    availability();
    const filename = isStudy ? 'Awaking-Bryan-road.jpg' : 'Awaking-color-study.jpg';
    exportCanvas().toBlob(blob => {
      exporting = false;
      availability();
      if (!blob) {
        message.textContent = text('导出失败，请换用较小的照片。', 'Export failed. Try a smaller photo.');
        return;
      }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    }, 'image/jpeg', 0.94);
  });

  const requested = new URL(location.href).searchParams.get('ref');
  preset(choices.some(input => input.value === requested) ? requested : 'sea');
  load('photo', '../../assets/inspiration/fog-road/road.webp');
})();
