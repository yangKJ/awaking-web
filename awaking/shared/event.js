//
//  event.js
//  Awaking 官网
//
//  Created by Condy on 2026/12/29.
//

// 活动结束后专题继续开放，只收起有时限的商店入口。
(() => {
  const event = document.querySelector('[data-event-end]');
  if (!event) return;
  const end = Date.parse(event.dataset.eventEnd);
  function update() {
    const remaining = end - Date.now();
    event.hidden = !(remaining > 0);
    if (!event.hidden) setTimeout(update, Math.min(remaining, 86400000));
  }
  update();
})();
