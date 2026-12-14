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
if (start && player.hasAttribute('data-marvel')) {
  const cover = player.querySelector('[data-game-cover]');
  const message = player.querySelector('[data-game-status]');
  const exit = player.querySelector('.exit-flight');
  const label = start.querySelector('span');
  const origin = 'https://marvelillion.com';
  const small = matchMedia('(max-width: 725px), (max-height: 500px)');
  let playing = false;
  function expand(active) {
    player.classList.toggle('flight-expanded', active);
    exit.hidden = !active;
    if (!active) {
      player.scrollIntoView({ block: 'center' });
      fullscreen.focus({ preventScroll: true });
    }
  }
  exit.addEventListener('click', () => expand(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !exit.hidden) expand(false);
  });
  start.addEventListener('click', () => {
    if (start.disabled || playing) return;
    start.disabled = true;
    label.textContent = 'Opening game…';
    message.hidden = true;
    const frame = player.querySelector('template').content.firstElementChild.cloneNode(true);
    frame.tabIndex = -1;
    const ping = () => frame.contentWindow?.postMessage({ type: 'marvelillion:ping' }, origin);
    const poll = setInterval(ping, 350);
    const timeout = setTimeout(() => {
      stop();
      frame.remove();
      start.disabled = false;
      label.textContent = 'Retry Marvel Krillion';
      message.textContent = 'Could not reach the game. Retry or play on the official site.';
      message.hidden = false;
    }, 22000);
    function stop() {
      clearTimeout(timeout);
      clearInterval(poll);
      window.removeEventListener('message', receive);
    }
    function receive(event) {
      if (event.origin !== origin || event.source !== frame.contentWindow || event.data?.type !== 'marvelillion:ready') return;
      stop();
      playing = true;
      cover.remove();
      frame.removeAttribute('tabindex');
      if (small.matches && !document.fullscreenElement) expand(true);
      frame.focus({preventScroll:true});
    }
    window.addEventListener('message', receive);
    frame.addEventListener('load', ping, {once:true});
    frame.src = frame.dataset.gameUrl;
    cover.before(frame);
  });
  label.textContent = 'Play Marvel Krillion';
  start.disabled = false;
  fullscreen.hidden = false;
  fullscreen.addEventListener('click', async () => {
    if (document.fullscreenElement === player) return document.exitFullscreen();
    if (player.classList.contains('flight-expanded')) return expand(false);
    if (document.fullscreenEnabled && player.requestFullscreen) {
      try { await player.requestFullscreen(); return; } catch { /* Use the in-page view. */ }
    }
    expand(true);
  });
  const syncSize = () => {
    const active = player.classList.contains('flight-expanded') || document.fullscreenElement === player;
    const text = active ? 'Exit full screen' : 'Enter full screen';
    fullscreen.title = text;
    fullscreen.setAttribute('aria-label',text);
    fullscreen.setAttribute('aria-pressed',String(active));
    fullscreen.querySelector('[data-enter-fullscreen]').hidden = active;
    fullscreen.querySelector('[data-exit-fullscreen]').hidden = !active;
  };
  new MutationObserver(syncSize).observe(player,{attributes:true,attributeFilter:['class']});
  document.addEventListener('fullscreenchange',syncSize);
  const drill = document.querySelector('.flight-drill');
  const prompts = [
    [drill.querySelector('[data-prompt]').textContent,0,'Tony Stark is the person. Iron Man is the identity.'],
    ['Where is the metal vibranium mined in Black Panther?',2,'Wakanda is a place. Vibranium is already given in the clue.'],
    ['What does Steve Rogers carry to block an attack?',1,'The shield is an object. The clue already names its owner.'],
  ];
  let i = 0;
  const choices = [...drill.querySelectorAll('[data-pick]')];
  const next = drill.querySelector('[data-next]');
  const reset = drill.querySelector('[data-reset]');
  const response = drill.querySelector('[data-response]');
  function show(index) {
    i = index;
    drill.querySelector('[data-prompt]').textContent = prompts[i][0];
    response.textContent = 'Clue ' + (i+1) + ' of 3 · Choose a category.';
    next.hidden = reset.hidden = true;
    choices.forEach(b => { b.disabled = false; b.removeAttribute('data-verdict'); });
    choices[0].focus({preventScroll:true});
  }
  choices.forEach((b,index) => b.addEventListener('click', () => {
    const correct = index === prompts[i][1];
    b.dataset.verdict = correct ? 'correct' : 'again';
    response.textContent = correct ? 'Correct! ' + prompts[i][2] : 'Try again. Look at the opening question word and the noun it asks for.';
    if (correct) {
      choices.forEach(choice => { choice.disabled = true; });
      const advance = i === prompts.length - 1 ? reset : next;
      advance.hidden = false;
      advance.focus({preventScroll:true});
    }
  }));
  next.addEventListener('click', () => show(i+1));
  reset.addEventListener('click', () => show(0));
}
if (start && !player.hasAttribute('data-marvel')) {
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

if (!player?.hasAttribute('data-marvel') && player?.requestFullscreen && document.fullscreenEnabled && fullscreen) {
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
