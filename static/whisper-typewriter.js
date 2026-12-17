// A single-pass typewriter for the assistant preview, inspired by TextType.
// No React/GSAP dependency; the conversation stream retains its existing renderer.
(() => {
  const node = document.getElementById('wTxt');
  const host = document.querySelector('.phone');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('zh', { granularity: 'grapheme' }) : null;
  let timer = 0;
  let version = 0;
  let chars = [];
  let count = 0;
  let written;
  let fullText = '';

  const follow = () => { node.scrollTop = 0; };
  const truncate = () => {
    if (!written || !node.clientHeight) return;
    written.textContent = fullText;
    if (node.scrollHeight <= node.clientHeight + 1) return;
    let low = 0, high = chars.length;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      written.textContent = chars.slice(0, mid).join('').trimEnd() + '...';
      if (node.scrollHeight <= node.clientHeight + 1) low = mid;
      else high = mid - 1;
    }
    written.textContent = chars.slice(0, low).join('').trimEnd() + '...';
    follow();
  };
  const finish = () => {
    clearTimeout(timer);
    version++;
    if (!written) return;
    written.textContent = fullText;
    count = chars.length;
    node.classList.remove('is-typing');
    node.dataset.typing = 'false';
    truncate();
    follow();
  };
  const tick = token => {
    if (token !== version || document.hidden) return;
    if (reduceMotion.matches || host.classList.contains('chat')) { finish(); return; }
    const char = chars[count++];
    if (char === undefined) { finish(); return; }
    written.append(document.createTextNode(char));
    follow();
    if (node.scrollHeight > node.clientHeight + 1) { finish(); return; }
    if (count >= chars.length) { finish(); return; }
    const pause = /[。！？!?]/u.test(char) ? 200 : /[，、；：,;:]/u.test(char) ? 110 : 0;
    timer = setTimeout(() => tick(token), 32 + Math.random() * 18 + pause);
  };

  window.typeWhisper = html => {
    clearTimeout(timer);
    const token = ++version;
    const template = document.createElement('template');
    template.innerHTML = String(html).replace(/<br\s*\/?>/gi, ' ');
    fullText = template.content.textContent.replace(/\s+/gu, ' ').trim();
    chars = segmenter
      ? Array.from(segmenter.segment(fullText), part => part.segment)
      : Array.from(fullText);
    count = 0;
    const accessible = document.createElement('span');
    accessible.className = 'whisper-sr';
    accessible.textContent = fullText;
    const visual = document.createElement('span');
    visual.className = 'whisper-content';
    visual.setAttribute('aria-hidden', 'true');
    written = document.createElement('span');
    written.className = 'whisper-written';
    const caret = document.createElement('span');
    caret.className = 'whisper-caret';
    visual.append(written, caret);
    node.replaceChildren(accessible, visual);
    node.title = fullText;
    node.scrollTop = 0;
    if (!fullText || reduceMotion.matches || host.classList.contains('chat')) { finish(); return; }
    node.classList.add('is-typing');
    node.dataset.typing = 'true';
    timer = setTimeout(() => tick(token), 120);
  };
  new MutationObserver(() => {
    if (host.classList.contains('chat')) finish();
  }).observe(host, { attributes: true, attributeFilter: ['class'] });
  reduceMotion.addEventListener('change', () => { if (reduceMotion.matches) finish(); });
  document.addEventListener('visibilitychange', () => {
    clearTimeout(timer);
    if (!document.hidden && count < chars.length) tick(version);
  });
  new ResizeObserver(() => { if (node.dataset.typing !== 'true') truncate(); follow(); }).observe(node);
  window.addEventListener('pagehide', () => clearTimeout(timer));
  window.addEventListener('pageshow', () => {
    if (!document.hidden && count < chars.length) {
      clearTimeout(timer);
      tick(version);
    }
  });
})();
