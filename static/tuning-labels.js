// Fade only the axis labels after inactivity; keep the control and its name intact.
(() => {
  const pad = document.getElementById('pad');
  let timer;
  let pressed = false;
  const show = () => {
    clearTimeout(timer);
    pad.dataset.labels = 'visible';
    if (!pressed) timer = setTimeout(() => { pad.dataset.labels = 'hidden'; }, 5000);
  };
  pad.addEventListener('pointerenter', show);
  pad.addEventListener('pointermove', show);
  pad.addEventListener('pointerdown', () => { pressed = true; show(); });
  const release = () => {
    if (!pressed) return;
    pressed = false;
    show();
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  pad.addEventListener('lostpointercapture', release);
  pad.addEventListener('focus', show);
  pad.addEventListener('keydown', show);
  pad.addEventListener('keyup', show);
  document.addEventListener('visibilitychange', () => {
    clearTimeout(timer);
    if (!document.hidden) show();
  });
  window.addEventListener('pagehide', () => clearTimeout(timer));
  window.addEventListener('pageshow', show);
  show();
})();
