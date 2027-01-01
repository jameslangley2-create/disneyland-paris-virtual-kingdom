// Keep this synchronous with the entry tap. Graphics loading can outlast user activation.
const root = document.documentElement;
const request = root.requestFullscreen || root.webkitRequestFullscreen;
const exit = document.exitFullscreen || document.webkitExitFullscreen;
const mobile = matchMedia('(pointer: coarse)');
const active = () => document.fullscreenElement || document.webkitFullscreenElement;
const supported = request && exit && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled ?? true);

async function change(enter) {
  if (!supported || Boolean(active()) === enter) return;
  try {
    if (enter) await request.call(root, {navigationUI:'hide'});
    else await exit.call(document);
  } catch {
    // A browser or embedding app may deny the request. Never block entry.
    const status = document.getElementById('fullscreen-status');
    if (status) status.textContent = 'This browser could not switch display mode.';
  }
}

export function fullscreenOnEntry(enabled) {
  if (enabled && mobile.matches && !matchMedia('(display-mode: standalone)').matches &&
      !matchMedia('(display-mode: fullscreen)').matches && !navigator.standalone) void change(true);
}

const toggle = document.getElementById('fullscreen-toggle');
if (toggle) {
  const refresh = () => {
    toggle.textContent = active() ? 'Exit full screen' : 'Enter full screen';
    document.getElementById('fullscreen-status').textContent = '';
  };
  if (supported) {
    toggle.hidden = false;
    toggle.addEventListener('click', () => change(!active()));
    document.addEventListener('fullscreenchange', refresh);
    document.addEventListener('webkitfullscreenchange', refresh);
    refresh();
  } else {
    document.getElementById('fullscreen-auto').hidden = true;
    document.getElementById('fullscreen-status').textContent = 'For more space, try adding the game to your home screen.';
  }
}
