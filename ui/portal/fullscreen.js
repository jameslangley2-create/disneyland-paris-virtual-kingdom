const root = document.documentElement;
const request = root.requestFullscreen || root.webkitRequestFullscreen;
const exit = document.exitFullscreen || document.webkitExitFullscreen;
const active = () => document.fullscreenElement || document.webkitFullscreenElement;
const supported = request && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled ?? true);
const mobile = () => matchMedia('(pointer: coarse)').matches ||
  (navigator.maxTouchPoints > 0 && (navigator.userAgentData?.mobile ||
    /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || matchMedia('(max-width: 900px)').matches));
const installed = () => navigator.standalone || matchMedia('(display-mode: standalone)').matches ||
  matchMedia('(display-mode: fullscreen)').matches;
const toggle = document.getElementById('fullscreen-toggle');
const tools = document.getElementById('screen-tools');
const status = document.getElementById('fullscreen-status');
const hint = document.getElementById('screen-hint');
const appleTouch = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const help = appleTouch
  ? 'In Safari, tap Share → Add to Home Screen. Open the game from that icon.'
  : 'Full screen unavailable. Try opening the game in Chrome or adding it to your home screen.';
let retry = false, timer;

function refresh() {
  if (active()) retry = false;
  tools.hidden = !mobile() || !!active() || installed();
  toggle.hidden = !supported || (!!active() && !exit);
  toggle.textContent = active() ? 'Exit full screen' : 'Enter full screen';
  status.textContent = supported || installed() ? '' : help;
  hint.textContent = '';
}

function explain() {
  if (active()) return;
  status.textContent = help;
  hint.textContent = help;
  clearTimeout(timer);
  timer = setTimeout(() => { hint.textContent = ''; }, 8000);
}

// Request in the gesture handler, before loading graphics or awaiting a promise.
// A direct in-game tap also supports browsers that only accept the no-options call.
async function change(enter, automatic = false) {
  if (Boolean(active()) === enter) return;
  if (!supported) { explain(); return; }
  try {
    if (!enter) await exit.call(document);
    else if (automatic && root.requestFullscreen) await request.call(root, {navigationUI:'hide'});
    else await request.call(root);
    if (active()) retry = false;
    if (enter && !automatic && !active()) setTimeout(explain, 900);
  } catch {
    if (!automatic) explain();
  }
}

export function fullscreenOnEntry(enabled) {
  retry = !!(enabled && supported && mobile() && !installed() && !active());
  if (retry) void change(true, true);
}

// Only retry a missed entry once. Never take a chat, login or menu tap,
// and never re-enter after a successful request followed by a user exit.
document.addEventListener('pointerup', event => {
  if (!retry || !event.isTrusted || !event.isPrimary || event.pointerType !== 'touch' ||
      !event.target.closest?.('#renderCanvas, #touch-controls') ||
      !document.querySelector('#splash-screen.splash-dismissed')) return;
  retry = false;
  if (!active() && !installed()) void change(true);
}, true);
document.getElementById('screen-expand').addEventListener('click', () => {
  retry = false;
  void change(true);
});
toggle.addEventListener('click', () => {
  retry = false;
  void change(!active());
});
document.getElementById('save-settings').addEventListener('click', () => {
  if (!document.getElementById('pref-mobileFullscreen').checked) retry = false;
});
document.getElementById('fullscreen-auto').hidden = !supported;
document.addEventListener('fullscreenchange', refresh);
document.addEventListener('webkitfullscreenchange', refresh);
window.addEventListener('pageshow', refresh);
refresh();
