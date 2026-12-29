(() => {
  const mobileMenu = document.querySelector('.mobile-nav');

  // 每组标签只切换自己的面板，保留其他组的选择。
  document.querySelectorAll('[data-tabs]').forEach((group) => {
    const tabs = Array.from(group.querySelectorAll('[role="tab"]'));
    const activate = (tab) => {
      tabs.forEach((candidate) => {
        const selected = candidate === tab;
        candidate.setAttribute('aria-selected', String(selected));
        candidate.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(candidate.getAttribute('aria-controls'));
        if (panel) panel.hidden = !selected;
      });
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const nextIndex = event.key === 'Home' ? 0
          : event.key === 'End' ? tabs.length - 1
            : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        tabs[nextIndex].focus();
        tabs[nextIndex].scrollIntoView({ block: 'nearest', inline: 'nearest' });
        activate(tabs[nextIndex]);
      });
    });
  });

  // 每张对比图独立增强，脚本不可用时仍能并排阅读原片和成片。
  document.querySelectorAll('[data-photo-comparison]').forEach(comparison => {
    const range = comparison.querySelector('input[type="range"]');
    const value = comparison.querySelector('output');
    const divider = comparison.querySelector('.comparison-divider');
    const controls = comparison.querySelector('.comparison-controls');
    if (!range || !value || !divider || !controls) return;
    const afterTag = comparison.querySelector('[data-comparison-after]');
    const beforeTag = comparison.querySelector('[data-comparison-before]');
    const updateComparison = () => {
      const amount = `${range.value}%`;
      comparison.style.setProperty('--comparison', amount);
      value.textContent = amount;
      if (afterTag && beforeTag) {
        const width = comparison.getBoundingClientRect().width;
        const position = width * Number(range.value) / 100;
        afterTag.hidden = position < 70;
        beforeTag.hidden = width - position < 70;
      }
    };
    range.addEventListener('input', updateComparison);
    window.addEventListener('resize', updateComparison);
    updateComparison();
    comparison.classList.add('is-interactive');
    divider.hidden = false;
    controls.hidden = false;
  });

  if (mobileMenu) {
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => { mobileMenu.open = false; });
    });
    mobileMenu.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileMenu.open) {
        mobileMenu.open = false;
        mobileMenu.querySelector('summary').focus();
      }
    });
  }
})();
