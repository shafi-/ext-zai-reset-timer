const DEBUG = false;

const ORIGINAL_XHR_OPEN = XMLHttpRequest.prototype.open;
const ORIGINAL_XHR_SEND = XMLHttpRequest.prototype.send;

let nextResetTime = null;
let alarmPlayed = false;
let alarmCheckInterval = null;
let audioContext = null;

function log(...args) {
  if (DEBUG) console.log('[zai-reset]', ...args);
}

function checkResetTime() {
  if (!nextResetTime || alarmPlayed) return;
  if (Date.now() >= nextResetTime) {
    playAlarm();
    alarmPlayed = true;
  }
}

function playAlarm() {
  try {
    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume();
    for (let i = 0; i < 5; i++) {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.connect(gain);
      gain.connect(audioContext.destination);
      osc.start(audioContext.currentTime + i * 0.5);
      osc.stop(audioContext.currentTime + i * 0.5 + 0.15);
    }
  } catch (e) {
    log('Alarm error:', e);
  }
}

function startAlarmCheck() {
  if (alarmCheckInterval) clearInterval(alarmCheckInterval);
  alarmPlayed = false;
  alarmCheckInterval = setInterval(checkResetTime, 1000);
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

const GAP = 8;
let badgeEl = null;
let themeObserver = null;

function isDark() {
  const html = document.documentElement;
  return (
    html.classList.contains('dark') ||
    html.getAttribute('data-theme') === 'dark' ||
    html.style.colorScheme === 'dark' ||
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

function getThemeColors() {
  return isDark()
    ? { bg: 'rgba(30,30,35,0.92)', fg: '#9ca3af', shadow: '0 1px 3px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.15)' }
    : { bg: 'rgba(255,255,255,0.95)', fg: '#6b7280', shadow: '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.06)' };
}

function applyBadgeTheme() {
  if (!badgeEl) return;
  const c = getThemeColors();
  badgeEl.style.color = c.fg;
  badgeEl.style.background = c.bg;
  badgeEl.style.boxShadow = c.shadow;
}

function getHeaderHeight() {
  const header =
    document.querySelector('header') ||
    document.querySelector('nav') ||
    document.querySelector('[role="banner"]');
  return header ? header.offsetHeight + GAP : 12;
}

function updateBadgeTop() {
  if (!badgeEl) return;
  badgeEl.style.top = getHeaderHeight() + 'px';
}

function watchHeader() {
  const header =
    document.querySelector('header') ||
    document.querySelector('nav') ||
    document.querySelector('[role="banner"]');
  if (header) {
    new ResizeObserver(updateBadgeTop).observe(header);
  }
}

function watchTheme() {
  if (themeObserver) themeObserver.disconnect();
  themeObserver = new MutationObserver(applyBadgeTheme);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-theme', 'style'],
  });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyBadgeTheme);
}

function tryInject() {
  if (!nextResetTime) return;
  const existing = document.querySelector('.zai-reset-time');
  if (existing) {
    existing.textContent = `⏱ ${formatTime(nextResetTime)}`;
    startAlarmCheck();
    return;
  }

  const c = getThemeColors();
  const el = document.createElement('div');
  el.className = 'zai-reset-time';
  el.textContent = `\u23F1 ${formatTime(nextResetTime)}`;
  Object.assign(el.style, {
    position: 'fixed',
    top: getHeaderHeight() + 'px',
    right: '12px',
    zIndex: '999999',
    padding: '6px 12px',
    borderRadius: '8px',
    fontSize: '13px',
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    color: c.fg,
    background: c.bg,
    boxShadow: c.shadow,
    backdropFilter: 'blur(4px)',
    whiteSpace: 'nowrap',
    pointerEvents: 'none',
    userSelect: 'none',
  });
  badgeEl = el;
  document.documentElement.appendChild(el);
  watchHeader();
  watchTheme();
  startAlarmCheck();
}

function onReady() {
  tryInject();
  const observer = new MutationObserver(() => tryInject());
  observer.observe(document.body, { childList: true, subtree: true });
  document.addEventListener('click', () => {
    if (audioContext?.state === 'suspended') audioContext.resume();
  }, { once: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', onReady);
} else {
  onReady();
}
