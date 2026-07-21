const DEBUG = false;

const ORIGINAL_XHR_OPEN = XMLHttpRequest.prototype.open;
const ORIGINAL_XHR_SEND = XMLHttpRequest.prototype.send;

let nextResetTime = null;

function log(...args) {
  if (DEBUG) console.log('[zai-reset]', ...args);
}

XMLHttpRequest.prototype.open = function (method, url) {
  this.__zaiUrl = typeof url === 'string' ? url : url?.toString?.();
  return ORIGINAL_XHR_OPEN.apply(this, arguments);
};

XMLHttpRequest.prototype.send = function () {
  if (this.__zaiUrl?.includes('/api/monitor/usage/quota/limit')) {
    this.addEventListener('load', () => {
      try {
        const data = JSON.parse(this.responseText);
        const times = data?.data?.limits
          ?.filter((l) => l.nextResetTime)
          ?.map((l) => l.nextResetTime);
        if (times?.length) {
          nextResetTime = Math.min(...times);
          tryInject();
        }
      } catch {}
    });
  }
  return ORIGINAL_XHR_SEND.apply(this, arguments);
};

function formatTime(ts) {
  return new Date(ts).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function findRefreshBtn() {
  return (
    document.querySelector(
      [
        'button[aria-label*="Refresh" i]',
        'button[aria-label*="refresh" i]',
        'button:has([data-lucide="refresh-cw"])',
        'button:has(.lucide-refresh-cw)',
        'button:has(svg.lucide-refresh-cw)',
      ].join(', ')
    ) ||
    Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.trim().toLowerCase().includes('refresh')
    )
  );
}

function tryInject() {
  if (!nextResetTime) return;
  if (document.querySelector('.zai-reset-time')) return;
  const btn = findRefreshBtn();
  if (!btn) return;

  const span = document.createElement('span');
  span.className = 'zai-reset-time';
  span.textContent = ` \u23F1 ${formatTime(nextResetTime)}`;
  span.style.cssText =
    'font-size:13px;color:#6b7280;margin-left:8px;white-space:nowrap';
  btn.parentNode?.insertBefore(span, btn.nextSibling);
}

function onReady() {
  tryInject();
  const observer = new MutationObserver(() => tryInject());
  observer.observe(document.body, { childList: true, subtree: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', onReady);
} else {
  onReady();
}
