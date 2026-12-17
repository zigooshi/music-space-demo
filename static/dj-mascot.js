// Sprite states share one generated atlas and follow observable prototype states.
(() => {
  const mascot = document.getElementById('topOrb');
  const phone = document.querySelector('.phone');
  const states = ['companion', 'listening', 'thinking', 'delight'];
  const labels = {
    companion: '陪伴', listening: '聆听', thinking: '思考', delight: '开心'
  };
  let held = false;
  let preview = null;
  let previewIndex = 0;
  let timer;
  const refresh = () => {
    const busy = mascot.classList.contains('busy') || !!document.querySelector('.stream .caret');
    const state = held ? 'listening' : preview || (busy ? 'thinking' : 'companion');
    const characterName = phone.dataset.characterName || 'PUPU';
    if (mascot.dataset.state === state && mascot.dataset.ready && mascot.dataset.characterName === characterName) return;
    mascot.dataset.ready = 'true';
    mascot.dataset.state = state;
    mascot.dataset.characterName = characterName;
    phone.dataset.djState = state;
    mascot.setAttribute('aria-label', `${characterName}，${labels[state]}状态，点击切换状态`);
  };
  const show = (state, duration = 3200) => {
    clearTimeout(timer);
    preview = state;
    refresh();
    timer = setTimeout(() => { preview = null; refresh(); }, duration);
  };
  mascot.addEventListener('click', () => {
    previewIndex = (previewIndex + 1) % states.length;
    show(states[previewIndex]);
  });
  document.getElementById('mic').addEventListener('pointerdown', () => { held = true; refresh(); });
  const release = () => { if (held) { held = false; refresh(); } };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  document.getElementById('bLike').addEventListener('click', () => {
    if (document.getElementById('bLike').classList.contains('on')) show('delight');
  });
  new MutationObserver(refresh).observe(mascot, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(refresh).observe(phone, { attributes: true, attributeFilter: ['data-character-name'] });
  new MutationObserver(refresh).observe(document.getElementById('stream'), { childList: true, subtree: true });
  refresh();
})();
