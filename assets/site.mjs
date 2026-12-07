const dialog = document.getElementById('install-dialog');
const opener = document.getElementById('install-open');
const nativeButton = document.getElementById('install-native');
const link = document.getElementById('install-link');
const status = document.getElementById('install-status');
const help = document.getElementById('install-help');
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let offer;

const player = document.getElementById('game-player');
const fullscreen = document.getElementById('game-fullscreen');
const start = player?.querySelector('[data-game-start]');
if (start) {
  const cover = player.querySelector('[data-game-cover]');
  const template = player.querySelector('[data-game-template]');
  const gameStatus = player.querySelector('[data-game-status]');
  let loading = false;
  start.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (loading) return;
    loading = true;
    start.setAttribute('aria-disabled', 'true');
    gameStatus.hidden = false;
    gameStatus.textContent = 'Opening ' + player.dataset.gameName + '…';
    const frame = template.content.firstElementChild.cloneNode(true);
    const timer = setTimeout(() => {
      frame.remove();
      loading = false;
      start.removeAttribute('aria-disabled');
      gameStatus.textContent = 'The game is taking too long. Try again or use the new-tab icon.';
    }, 12000);
    frame.addEventListener('load', () => {
      if (!frame.isConnected) return;
      clearTimeout(timer);
      const moveFocus = document.activeElement === start;
      cover.remove();
      gameStatus.hidden = true;
      if (moveFocus) frame.focus({ preventScroll: true });
    }, { once: true });
    frame.src = frame.dataset.gameUrl;
    cover.before(frame);
  });
}

const more = document.querySelector('.play-more-menu');
if (more) {
  document.addEventListener('click', (event) => {
    if (more.open && !more.contains(event.target)) more.open = false;
  });
  more.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && more.open) {
      more.open = false;
      more.querySelector('summary').focus();
    }
  });
}

const updateToggle = document.querySelector('[data-update-toggle]');
if (updateToggle) {
  updateToggle.hidden = false;
  updateToggle.addEventListener('click', () => {
    const paused = updateToggle.closest('.game-updates').classList.toggle('updates-paused');
    const label = paused ? 'Resume updates' : 'Pause updates';
    updateToggle.setAttribute('aria-pressed', String(paused));
    updateToggle.setAttribute('aria-label', label);
    updateToggle.title = label;
    updateToggle.querySelector('[data-pause-icon]').hidden = paused;
    updateToggle.querySelector('[data-play-icon]').hidden = !paused;
  });
}

if (player?.requestFullscreen && document.fullscreenEnabled && fullscreen) {
  fullscreen.hidden = false;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === player) await document.exitFullscreen();
      else await player.requestFullscreen();
    } catch {
      fullscreen.hidden = true;
    }
  });
  document.addEventListener('fullscreenchange', () => {
    const active = document.fullscreenElement === player;
    const label = active ? 'Exit full screen' : 'Enter full screen';
    fullscreen.setAttribute('aria-pressed', String(active));
    fullscreen.setAttribute('aria-label', label);
    fullscreen.title = label;
    fullscreen.querySelector('[data-enter-fullscreen]').hidden = active;
    fullscreen.querySelector('[data-exit-fullscreen]').hidden = !active;
  });
}

function track(event, props) {
  if (location.hostname !== 'fortillion.app') return;
  window.plausible?.(event, props ? { props } : undefined);
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  offer = event;
  nativeButton.hidden = false;
  track('PWA Install Available');
});

window.addEventListener('appinstalled', () => {
  offer = undefined;
  nativeButton.hidden = true;
  help.textContent = 'Fortillion is installed. Open it from your home screen or app menu.';
  track('PWA Installed');
});

opener.addEventListener('click', () => {
  track('PWA Install Click');
  if (installed) help.textContent = 'Fortillion is already open as an app. You can copy the site link to share it.';
  if (!offer) track('PWA Install Help');
  status.textContent = '';
  link.hidden = true;
  dialog.showModal();
});

dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});

nativeButton.addEventListener('click', async () => {
  if (!offer) return;
  const prompt = offer;
  offer = undefined;
  nativeButton.hidden = true;
  try {
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    track('PWA Install Result', { outcome });
    status.textContent = outcome === 'accepted' ? 'Installation requested.' : 'Installation canceled.';
  } catch {
    status.textContent = 'Use your browser menu to install or bookmark the site.';
    track('PWA Install Result', { outcome: 'error' });
  }
});

document.getElementById('install-copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(link.value);
    status.textContent = 'Site link copied.';
    track('PWA Link Copied');
  } catch {
    link.hidden = false;
    link.select();
    status.textContent = 'Copy the selected site link.';
  }
});

window.addEventListener('load', () => {
  track('PWA Page View', { display: installed ? 'standalone' : 'browser' });
  try {
    if (!sessionStorage.getItem('fortillion_session')) {
      sessionStorage.setItem('fortillion_session', '1');
      track('PWA Session');
    }
  } catch {
    // 会话存储不可用时不影响使用。
  }
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => track('PWA Service Worker Error'));
  }
});
