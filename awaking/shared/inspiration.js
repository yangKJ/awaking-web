//
//  inspiration.js
//  Awaking 官网
//
//  Created by Condy on 2026/12/29.
//

(() => {
  const studio = document.getElementById('studio');
  const form = studio.querySelector('form');
  const range = document.getElementById('comparison-range');
  const result = studio.querySelector('.comparison-result img');
  const language = document.querySelector('.switch');
  const status = form.querySelector('[role="status"]');
  const copy = document.getElementById('copy');
  const manual = form.querySelector('.manual');
  const axes = ['color', 'tone', 'light'];
  const selection = () => axes.map(axis => form.elements[axis].value).join('-');
  const initial = axes.map(axis => {
    const options = Array.from(form.elements[axis]);
    return options.find(option => option.defaultChecked).value;
  }).join('-');
  const retry = document.getElementById('retry');
  let current = result.complete && result.naturalWidth ? initial : null;
  let pending;
  let revision = 0;

  function select(key) {
    const values = key.split('-');
    if (values.length !== axes.length) return;
    const options = axes.map((axis, i) =>
      Array.from(form.elements[axis]).find(option => option.value === values[i])
    );
    if (options.every(Boolean)) options.forEach(option => { option.checked = true; });
  }

  function lookURL(address) {
    const url = new URL(address);
    url.searchParams.set('look', current);
    return url.href;
  }

  function syncLinks() {
    language.href = lookURL(language.href);
    if (location.protocol !== 'file:') history.replaceState(history.state, '', lookURL(location.href));
  }

  // 只在图片解码成功后更新链接和结果。连续切换时丢弃迟到的请求。
  async function update() {
    const key = selection();
    const request = ++revision;
    if (pending) pending.removeAttribute('src');
    retry.hidden = true;
    manual.hidden = true;
    copy.disabled = true;
    status.textContent = status.dataset.loading;
    if (key !== current) {
      const image = new Image();
      pending = image;
      const timer = setTimeout(() => image.removeAttribute('src'), 12000);
      image.src = '../../assets/inspiration/' + key + '.webp';
      try {
        await image.decode();
        if (request !== revision) return;
        result.src = image.src;
        current = key;
      } catch {
        if (request !== revision) return;
        if (current) {
          select(current);
          syncLinks();
          copy.disabled = false;
          status.textContent = status.dataset.failure;
        } else {
          studio.classList.add('original-only');
          status.textContent = status.dataset.unavailable;
          retry.hidden = false;
        }
        return;
      } finally {
        clearTimeout(timer);
        if (pending === image) pending = null;
      }
    }
    studio.classList.remove('original-only');
    const labels = Array.from(form.querySelectorAll(':checked'), input => input.parentElement.textContent.trim());
    result.alt = labels.join(' · ');
    status.textContent = '';
    syncLinks();
    copy.disabled = false;
  }

  form.addEventListener('change', update);
  retry.addEventListener('click', update);
  form.addEventListener('reset', event => {
    event.preventDefault();
    select(initial);
    range.value = range.defaultValue;
    range.dispatchEvent(new Event('input'));
    update();
  });
  copy.addEventListener('click', async () => {
    const url = lookURL(new URL(location.pathname, location.href));
    const request = revision;
    try {
      await navigator.clipboard.writeText(url);
      if (request === revision) status.textContent = status.dataset.copied;
    } catch {
      if (request !== revision) return;
      manual.value = url;
      manual.hidden = false;
      manual.select();
      status.textContent = status.dataset.manual;
    }
  });
  document.querySelectorAll('[data-color]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      form.elements.color.value = button.dataset.color;
      update();
      studio.scrollIntoView({ block: 'start' });
      range.focus({ preventScroll: true });
    });
  });

  const restore = () => {
    select(initial);
    select(new URL(location.href).searchParams.get('look') || initial);
    update();
  };
  window.addEventListener('popstate', restore);
  form.hidden = false;
  restore();
})();
