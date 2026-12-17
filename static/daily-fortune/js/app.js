/* ============================================================
 * 今日音签 · 逻辑层
 * Flow: shuffle → draw → flip → playlist
 * ============================================================ */
(function () {
  'use strict';

  /* ---------------- 工具 ---------------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0);
  }
  /* 稳定伪随机：同一 seed 永远同一结果 */
  function rngOf(seed) {
    let s = typeof seed === 'string' ? hash(seed) : (seed >>> 0) || 1;
    return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (arr, r) => arr[Math.floor(r() * arr.length)];

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('on'), 1700);
  }

  /* ---------------- 音效（Web Audio 合成，无素材依赖） ---------------- */
  const Snd = (function () {
    let ctx = null;
    const on = () => { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; };

    function noise(dur, filterFreq, gain) {
      const c = on(); if (!c) return;
      const len = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = c.createBufferSource(); src.buffer = buf;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = filterFreq; bp.Q.value = 1.1;
      const g = c.createGain(); g.gain.value = gain;
      src.connect(bp).connect(g).connect(c.destination); src.start();
    }
    function tone(freq, dur, type, gain, slideTo) {
      const c = on(); if (!c) return;
      const o = c.createOscillator(); const g = c.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
      g.gain.setValueAtTime(0, c.currentTime);
      g.gain.linearRampToValueAtTime(gain, c.currentTime + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
      o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur + .05);
    }
    return {
      shuffle() { noise(.22, 2400 + Math.random() * 1600, .14); },
      draw() { tone(520, .22, 'triangle', .1, 980); },
      flip() { tone(180, .16, 'sine', .14, 90); noise(.1, 900, .07); },
      reveal() {
        [1046, 1318, 1568, 2093].forEach((f, i) => setTimeout(() => tone(f, 1.5, 'sine', .07 - i * .012), i * 85));
      },
      tick() { tone(760, .05, 'square', .03); },
      play() { tone(660, .12, 'triangle', .07, 880); }
    };
  })();

  /* ---------------- 程序化绘图 ---------------- */
  function dpr(cv, w, h) {
    const d = window.devicePixelRatio || 1;
    cv.width = w * d; cv.height = h * d;
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    const c = cv.getContext('2d'); c.scale(d, d); return c;
  }

  /* 歌曲封面：按歌名稳定生成（红系纯色 + 白色几何） */
  function drawCover(cv, key, size) {
    size = size || 46;
    const c = dpr(cv, size, size);
    const r = rngOf(key);
    const hue = 350 + Math.floor(r() * 18);               /* 350-8：正红到橘红 */
    const L = [38, 44, 50, 56][Math.floor(r() * 4)];
    c.fillStyle = `hsl(${hue % 360} 72% ${L}%)`; c.fillRect(0, 0, size, size);
    const mode = Math.floor(r() * 4);
    c.globalAlpha = .92; c.fillStyle = '#FFE9A8'; c.strokeStyle = '#FFE9A8';
    c.lineWidth = size * .04;
    if (mode === 0) { for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(size * (.3 + r() * .4), size * (.3 + r() * .4), size * (.08 + r() * .14), 0, 7); c.fill(); } }
    else if (mode === 1) { for (let i = 0; i < 4; i++) { c.beginPath(); const y = size * (.15 + .7 * r()); c.moveTo(size * .12, y); c.lineTo(size * .88, y); c.stroke(); } }
    else if (mode === 2) { c.beginPath(); c.moveTo(size * .5, size * .22); c.lineTo(size * .82, size * .78); c.lineTo(size * .18, size * .78); c.closePath(); c.fill(); }
    else { c.beginPath(); c.arc(size * .5, size * .5, size * .28, 0, 7); c.lineWidth = size * .08; c.stroke(); }
    c.globalAlpha = 1;
  }

  /* 顶部背景：正红底 + 浅色纹理 + 巨型神祇字（参考「今日幸运歌曲」红色头图） */
  function drawHero(cv, deity) {
    const w = cv.parentElement.offsetWidth || 390, h = cv.parentElement.offsetHeight || 330;
    const c = dpr(cv, w, h);
    const d = DEITIES.find(x => x.key === deity) || DEITIES[0];
    const r = rngOf(deity + 'hero');
    c.fillStyle = '#D42126'; c.fillRect(0, 0, w, h);
    /* 细弧线 */
    c.strokeStyle = 'rgba(255,233,168,.22)'; c.lineWidth = 1.2;
    for (let i = 0; i < 18; i++) {
      const cx = r() * w, cy = r() * h * .9, rad = 16 + r() * 56;
      c.beginPath(); c.arc(cx, cy, rad, Math.PI * r(), Math.PI * (1 + r() * 1.4)); c.stroke();
    }
    /* 巨型神祇字 */
    c.font = '900 230px "Songti SC","STSong",serif';
    c.fillStyle = 'rgba(255,233,168,.10)'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(d.glyph, w * .8, h * .5);
    /* 金箔碎屑 */
    for (let i = 0; i < 46; i++) { c.fillStyle = r() > .5 ? 'rgba(255,226,140,.85)' : 'rgba(230,190,106,.7)'; const z = 1 + r() * 2.2; c.fillRect(r() * w, 120 + r() * (h - 200), z, z); }
  }

  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
  }
  function shade(hex, p) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
    const f = (v) => clamp(Math.round(p < 0 ? v * (1 + p) : v + (255 - v) * p), 0, 255);
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }

  /* 五行几何小人 */
  function drawWx(cv, wxKey, size) {
    size = size || 42;
    const c = dpr(cv, size, size);
    const w = WUXING[wxKey]; const s = size, p = s * .08;
    c.fillStyle = '#FFE9A8'; c.beginPath();
    if (w.shape === 'rounded') { roundRect(c, p, p * 1.4, s - p * 2, s - p * 2.6, s * .3); }
    else if (w.shape === 'triangle') { c.moveTo(s / 2, s - p * 1.6); c.lineTo(s - p, p * 1.6); c.lineTo(p, p * 1.6); c.closePath(); }
    else if (w.shape === 'square') { roundRect(c, p, p, s - p * 2, s - p * 2, s * .12); }
    else if (w.shape === 'hexagon') { for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3, x = s / 2 + Math.cos(a) * (s / 2 - p), y = s / 2 + Math.sin(a) * (s / 2 - p); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); }
    else { c.moveTo(s / 2, p * .8); c.bezierCurveTo(s - p, s * .42, s - p, s - p, s / 2, s - p); c.bezierCurveTo(p, s - p, p, s * .42, s / 2, p * .8); }
    c.fill();
    /* 眼睛 */
    c.fillStyle = '#D42126';
    const ey = w.shape === 'triangle' ? s * .62 : s * .48;
    if (w.shape === 'triangle') { c.fillRect(s * .36, ey, s * .1, s * .07); c.fillRect(s * .54, ey, s * .1, s * .07); }
    else if (w.shape === 'square') {
      c.save(); c.translate(s * .34, ey); c.rotate(.28); c.fillRect(0, 0, s * .14, s * .07); c.restore();
      c.save(); c.translate(s * .52, ey + s * .04); c.rotate(-.28); c.fillRect(0, 0, s * .14, s * .07); c.restore();
    }
    else { c.beginPath(); c.ellipse(s * .38, ey, s * .055, s * .075, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(s * .62, ey, s * .055, s * .075, 0, 0, 7); c.fill(); }
  }
  function roundRect(c, x, y, w, h, r) {
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }

  /* 签卡中央金色纹章 */
  function drawOrn(cv) {
    const S = 132; const c = dpr(cv, S, S);
    const G = '#D42126';
    c.strokeStyle = G; c.lineWidth = 1.6;
    c.beginPath(); c.arc(S / 2, S / 2, 58, 0, 7); c.stroke();
    c.lineWidth = 1; c.beginPath(); c.arc(S / 2, S / 2, 52, 0, 7); c.stroke();
    /* 回纹方框 */
    c.lineWidth = 1.5;
    c.strokeRect(S / 2 - 36, S / 2 - 36, 72, 72);
    c.lineWidth = 1; c.strokeRect(S / 2 - 30, S / 2 - 30, 60, 60);
    /* 中央鼎 */
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(S / 2 - 20, S / 2 - 12); c.lineTo(S / 2 + 20, S / 2 - 12);
    c.lineTo(S / 2 + 14, S / 2 + 12); c.lineTo(S / 2 - 14, S / 2 + 12); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(S / 2 - 24, S / 2 - 16); c.lineTo(S / 2 + 24, S / 2 - 16); c.stroke();
    c.beginPath(); c.moveTo(S / 2 - 10, S / 2 + 12); c.lineTo(S / 2 - 12, S / 2 + 20); c.stroke();
    c.beginPath(); c.moveTo(S / 2 + 10, S / 2 + 12); c.lineTo(S / 2 + 12, S / 2 + 20); c.stroke();
    /* 耳环 */
    c.lineWidth = 1.6;
    [-58, 58].forEach(dx => { c.beginPath(); c.arc(S / 2 + dx, S / 2, 9, 0, 7); c.stroke(); c.beginPath(); c.moveTo(S / 2 + dx - 5, S / 2); c.lineTo(S / 2 + dx + 5, S / 2); c.moveTo(S / 2 + dx, S / 2 - 5); c.lineTo(S / 2 + dx, S / 2 + 5); c.stroke(); });
    /* 上下挂钮 */
    c.fillStyle = '#A8121A';
    c.fillRect(S / 2 - 9, 2, 18, 12); c.fillRect(S / 2 - 9, S - 14, 18, 12);
  }

  /* ---------------- 状态 ---------------- */
  const state = {
    wish: 'cai',
    qian: null,
    playlist: [],
    playing: -1,
    shuffles: 0,
    liked: {}
  };

  /* ---------------- 歌单引擎 ---------------- */
  const ORDER = { up: ['up', 'mid', 'down'], mid: ['mid', 'up', 'down'], down: ['down', 'mid', 'up'] };

  function buildPlaylist(q) {
    const tone = LUCK[q.luck].tone;
    const order = ORDER[tone];
    const r = rngOf(q.id + '|list');
    const ranked = SONGS[q.wx].slice()
      .map(s => ({ ...s, _k: order.indexOf(s.e) * 100 + r() * 60 }))
      .sort((a, b) => a._k - b._k);
    const newSongs = [
      { n: '如愿', a: '王菲', ai: '从轻柔的人声开始，给今天留一点从容。' },
      { n: '慢慢喜欢你', a: '莫文蔚', ai: '把节奏放慢，让熟悉的旋律陪你一会儿。' },
      { n: '给自己的歌', a: '李宗盛', ai: '用一点沉静的叙事，把注意力收回自己。' },
      { n: '旅行的意义', a: '陈绮贞', ai: '用清透的吉他，为这段听歌时间留一点余韵。' }
    ].map(song => ({ ...ranked[0], ...song }));
    return [...newSongs, ...ranked.filter(song => !newSongs.some(item => item.n === song.n))].slice(0, ranked.length);
  }

  function theme(q) { return PLAYLIST_THEME[q.wx][LUCK[q.luck].tone]; }

  /* 签乐契合度：八家判据加权，总分落在该吉凶档区间内且稳定 */
  function matchScore(q) {
    const r = rngOf(q.id + '|score');
    const [lo, hi] = LUCK[q.luck].score;
    const target = Math.round(lo + r() * (hi - lo));
    const raw = CRITERIA.map(c => ({ ...c, s: clamp(target + (r() - .5) * 26, 8, 100) }));
    const tw = raw.reduce((a, c) => a + c.w, 0);
    const avg = raw.reduce((a, c) => a + c.s * c.w, 0) / tw;
    const fix = target - avg;
    raw.forEach(c => { c.s = Math.round(clamp(c.s + fix, 5, 100)); });
    return { total: target, items: raw };
  }

  const MATCH_WORD = (n) =>
    n >= 88 ? '天作之合' : n >= 76 ? '相得益彰' : n >= 62 ? '可以相处' : n >= 48 ? '各走各的' : n >= 34 ? '需要磨合' : '另择良辰';

  /* ---------------- 顶部互动组件渲染 ---------------- */
  function renderHero() {
    const slot = $('#heroSlot');
    const hero = $('#hero');
    /* 背景在 DOM 落位后再画，避免 hero 高度切换时 canvas 取到旧尺寸 */
    requestAnimationFrame(() => drawHero($('#heroCv'), state.wish));

    $('.phone').classList.toggle('pre', !state.qian);
    hero.classList.toggle('pre', !state.qian);
    if (!state.qian) {
      hero.classList.remove('done');
      slot.innerHTML = `
        <div class="hero-mark"><i>The</i><b>今日音签</b></div>
        <div class="pre-sub">心中默念所问之事 · 选定愿向</div>
        <div class="wish-row">
          ${DEITIES.map(d => `
            <button class="wish ${d.key === state.wish ? 'on' : ''}" data-wish="${d.key}">
              <div class="wish-g">${d.wish}</div>
              <div class="wish-t">${d.god}</div>
            </button>`).join('')}
        </div>
        <div class="deck" id="deck" role="button" tabindex="0" aria-label="点击卡牌洗牌，长按连续洗牌">
          <div class="deck-halo"></div>
          <div class="deck-in">
            ${[-20, -13, -7, 0, 7, 13, 20].map((a, i) => `<div class="dcard" style="--a:${a}deg;--z:${10 - Math.abs(i - 3)}"><span>籤</span><img src="assets/img/ornament.png" alt=""></div>`).join('')}
          </div>
        </div>
        <div class="deck-count" id="deckCount"></div>
        <button class="draw-btn" id="btnStart">开 始 抽 牌</button>
        <div class="pre-foot">每日一签 · 明日再来</div>`;

      $$('.wish', slot).forEach(el => el.addEventListener('click', () => {
        state.wish = el.dataset.wish; Snd.tick();
        $$('.wish', slot).forEach(w => w.classList.toggle('on', w === el));
        drawHero($('#heroCv'), state.wish); renderPlaylistInfo();
      }));
      const deck = $('#deck'), cnt = $('#deckCount');
      const showCount = () => { cnt.textContent = state.shuffles ? `已洗 ${state.shuffles} 次 · 洗够了就开始抽` : '轻触卡牌洗牌 · 长按连续洗'; };
      showCount();
      /* 洗牌：每张牌错位飞散再归位，并随机换层，顶牌每次都不同 */
      const shuffleDeck = () => {
        state.shuffles++; showCount(); Snd.shuffle();
        const cards = $$('.dcard', deck);
        const zs = cards.map((_, i) => i).sort(() => Math.random() - .5);
        cards.forEach((c, i) => {
          const dx = (Math.random() - .5) * 150, dy = -16 - Math.random() * 38;
          c.animate([{ translate: '0 0' }, { translate: `${dx}px ${dy}px`, offset: .45 }, { translate: '0 0' }], { duration: 480, easing: 'cubic-bezier(.22,.9,.25,1)', delay: i * 14 });
          setTimeout(() => { c.style.setProperty('--z', zs[i] + 1); }, 190 + i * 14);
        });
      };
      let hold = null;
      const stop = () => { clearInterval(hold); hold = null; };
      deck.addEventListener('pointerdown', (e) => { e.preventDefault(); shuffleDeck(); stop(); hold = setInterval(shuffleDeck, 520); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => deck.addEventListener(ev, stop));
      deck.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); shuffleDeck(); } });
      $('#btnStart').addEventListener('click', () => { stop(); startRitual(); });
    } else {
      const q = state.qian, w = WUXING[q.wx], d = DEITIES.find(x => x.key === q.deity);
      hero.classList.add('done');
      slot.innerHTML = `
        <h2 class="fortune-result-title">今日音签</h2>
        <button class="sign-card" id="signCard" type="button" aria-label="查看签文：${q.title}">
          <span class="sc-thumb"><img src="assets/img/ornament.png" alt=""></span>
          <span class="sc-main">
            <span class="sc-tags">
              <span class="tag luck">${q.luck}</span>
              <span class="tag">${d.god}·${q.no}</span>
              <span class="tag wx">五行·${w.name}</span>
            </span>
            <span class="sc-title">${q.title}</span>
            <span class="sc-sub">${q.sub}</span>
          </span>
          <span class="sc-arrow" aria-hidden="true">›</span>
        </button>
        <button class="redraw-btn" id="btnRedraw" type="button">重新起签</button>`;
      $('#signCard').addEventListener('click', openReveal);
      $('#btnRedraw').addEventListener('click', () => { state.qian = null; state.playing = -1; state.shuffles = 0; clearInterval(progTimer); $('#pbProg').style.width = '0'; $('#btnPP').textContent = '▶'; $('#screen').scrollTop = 0; renderAll(); toast('已清空今日签'); });
    }
  }

  /* ---------------- 歌单区渲染 ---------------- */
  function renderPlaylistInfo() {
    const q = state.qian;
    if (!q) {
      const d = DEITIES.find(x => x.key === state.wish);
      $('#plTitle').textContent = '待起一签 · 今日歌单未定';
      $('#plReason').textContent = '抽签后，我会按签象挑选适合今天听的歌。';
      $('#plMeta').textContent = `签乐歌单 · 待生成 · by 大志Zigoo`;
      $('#plHint').textContent = `当前愿向「${d.wish}·${d.god}」，抽签后依签象五行与吉凶生成推歌口径`;
      $('#plCount').textContent = '0首 · 更新频率·每日一签 ›';
      return;
    }
    const t = theme(q), w = WUXING[q.wx];
    const today = new Date();
    const md = `${today.getMonth() + 1}.${String(today.getDate()).padStart(2, '0')}`;
    $('#plTitle').textContent = t.name;
    $('#plReason').textContent = `这组歌呼应了「${q.title}」的签意。我挑了 ${state.playlist.length} 首氛围相近的歌，陪你把这份心情听下去。`;
    $('#plMeta').textContent = `签乐歌单 ${md} 更新 · by 大志Zigoo`;
    $('#plHint').textContent = `${q.no}·${q.luck}｜${t.hint}`;
    $('#plCount').textContent = `${state.playlist.length}首 · 更新频率·每日一签 ›`;
  }

  // Artwork matched against the Apple catalog used by CoverBox.
  const catalogCovers = new Map([
    ['精忠报国', 'Music126/v4/0b/2b/86/0b2b867a-699a-c23f-dd88-df78aa89737d/6942248334537.jpg'],
    ['刀剑如梦', 'Music123/v4/06/3e/1c/063e1ca5-b1c1-7c46-43da-5f84c276b377/RD-1254_Cover1440.jpg'],
    ['光辉岁月', 'Music125/v4/fe/95/73/fe957371-e8c8-acd2-f711-e7dd26274e77/08UMGIM02297.rgb.jpg'],
    ['蓝莲花', 'Music114/v4/04/b5/c2/04b5c202-6dc6-5eb9-97f7-fb41d3579470/825646234806.jpg'],
    ['悟空', 'Music125/v4/e0/2a/68/e02a68f4-7eae-52ff-ae04-63e0beb94fd0/6930043309638_cover.jpg'],
    ['慢慢喜欢你', 'Music221/v4/c0/31/a7/c031a72d-f7b0-55bd-d5c6-a7223b8adaa4/cover.jpg'],
    ['给自己的歌', 'Music125/v4/b5/ee/9e/b5ee9ef1-09b4-f998-db9f-ce124fab9b3d/CD_cover_1500x1500.jpg'],
    ['旅行的意义', 'Music/v4/c5/c5/b9/c5c5b9a5-7b08-1579-950e-6ad69d8f105a/2005_9-_1400.jpg'],
    ['如愿', 'Music116/v4/8c/35/68/8c3568bd-1521-6622-3076-c4af48aeb8a1/704537425953.jpg'],
    ['海阔天空', 'Music126/v4/e5/82/34/e58234b6-e653-3c70-918b-c3056b36ec34/4710149707673_cover.jpg'],
    ['霍元甲', 'Features124/v4/92/2b/15/922b15b7-b235-b65a-ab55-e9ad1f37d125/contsched.hfpqqqhy.jpg'],
    ['男儿当自强', 'Music115/v4/d2/3f/85/d23f8555-017b-0653-a67e-ccb7da033212/825646408696.jpg'],
  ]);

  function renderSongs() {
    const wrap = $('#listWrap'), box = $('#songs');
    if (!state.qian) {
      wrap.classList.add('locked');
      $('#lockTip').style.display = '';
      box.innerHTML = SONGS.shui.slice(0, 6).map((s, i) => songHTML(s, i, true)).join('');
      $$('.s-cover canvas', box).forEach((cv, i) => drawCover(cv, 'ph' + i));
      return;
    }
    wrap.classList.remove('locked');
    $('#lockTip').style.display = 'none';
    if (window.parent !== window && typeof window.parent.buildReorderablePlaylist === 'function') {
      const cover = document.createElement('canvas');
      cover.width = cover.height = 88;
      const tracks = state.playlist.map(song => {
        const artwork = catalogCovers.get(song.n);
        if (artwork) {
          return { t: song.n, a: song.a, img: `../assets/album-covers/${artwork}/100x100bb.jpg` };
        }
        drawCover(cover, song.n);
        return { t: song.n, a: song.a, img: cover.toDataURL() };
      });
      const list = window.parent.buildReorderablePlaylist({
        songs: tracks,
        describe: (_, index) => state.playlist[index].ai,
        play: index => window.parent.djQueue.playTracks(tracks, index, { title: $('#plTitle').textContent, keepChat: true }),
        moveTrack: (from, to) => {
          if (to < 0 || to >= tracks.length || from === to) return;
          state.playlist.splice(to, 0, ...state.playlist.splice(from, 1));
          renderSongs();
          $$('#songs .queue-handle')[to]?.focus({ preventScroll: true });
          const first = state.playlist[0].n;
          $('#plReason').textContent = `已按你的顺序整理。现在从《${first}》开始听。`;
        }
      });
      box.replaceChildren(list);
      return;
    }
    box.innerHTML = state.playlist.map((s, i) => songHTML(s, i, false)).join('');
    $$('.song', box).forEach((el, i) => {
      el.style.animationDelay = (i * 42) + 'ms';
      drawCover($('.s-cover canvas', el), state.playlist[i].n);
      el.addEventListener('click', (ev) => {
        if (ev.target.closest('.s-like')) return;
        playSong(i);
      });
      const ex = $$('.s-right > span', el);
      if (ex[1]) ex[1].addEventListener('click', (ev) => { ev.stopPropagation(); toast('已加入我的歌单'); });
      if (ex[2]) ex[2].addEventListener('click', (ev) => { ev.stopPropagation(); toast('更多：下一首播放 · 分享 · 歌手'); });
      const lk = $('.s-like', el);
      lk.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const k = state.playlist[i].n;
        state.liked[k] = !state.liked[k];
        lk.classList.toggle('on', state.liked[k]);
        Snd.tick();
      });
    });
  }

  function songHTML(s, i, ph) {
    const r = rngOf(s.n + 'meta');
    const likes = [190, 320, 540, 830, 1000, 1500][Math.floor(r() * 6)];
    const vip = r() > .35, dts = r() > .62;
    return `
      <div class="song ${state.playing === i ? 'playing' : ''}" data-i="${i}">
        <div class="s-row">
          <div class="s-cover"><canvas></canvas><div class="s-no">${String(i + 1).padStart(2, '0')}</div></div>
          <div class="s-mid">
            <div class="s-name">${s.n}</div>
            <div class="s-sub">
              <span class="s-artist">${s.a}</span>
              ${vip ? '<span class="badge vip">VIP</span>' : ''}
              ${dts ? '<span class="badge dts">DTS:X</span>' : ''}
              ${ph ? '' : `<span class="badge bpm">${s.bpm}</span>`}
            </div>
          </div>
          <div class="s-right">
            <span class="s-like ${state.liked[s.n] ? 'on' : ''}">♡<i>${likes}w+</i></span>
            <span>⊕</span><span>⋮</span>
          </div>
        </div>
        <div class="s-ai"><span class="sp">✦</span><span>${ph ? '抽签后解锁' : s.ai}</span></div>
      </div>`;
  }

  /* ---------------- 播放模拟 ---------------- */
  let progTimer = null;
  function playSong(i) {
    state.playing = i;
    const s = state.playlist[i];
    $('#pbName').innerHTML = `${s.n} <em>- ${s.a}</em>`;
    drawCover($('#pbCv'), s.n, 42);
    $('#btnPP').textContent = '⏸';
    $('#btnHeart').classList.toggle('off', !state.liked[s.n]);
    $$('.song').forEach((el, k) => el.classList.toggle('playing', k === i));
    Snd.play();
    clearInterval(progTimer);
    let p = 0;
    progTimer = setInterval(() => {
      p = (p + 0.7) % 100; $('#pbProg').style.width = p + '%';
    }, 110);
    toast(`▶ ${s.n} · ${s.ai}`);
  }

  /* ============================================================
   * 抽签仪式
   * ============================================================ */
  const R = { body: null, title: null, sub: null, next: null, foot: null };

  function startRitual() {
    const ritual = $('#ritual');
    if (ritual.classList.contains('show')) return;
    ritual.classList.add('show');
    goFan();
  }
  function closeRitual() {
    $('#ritual').classList.remove('show');
  }

  /* Fan out the deck and draw one card automatically. */
  function goFan() {
    const cardCount = 11;
    const pickedIndex = Math.floor(Math.random() * cardCount);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      Snd.draw();
      goFlip(pickedIndex);
      return;
    }

    R.foot.hidden = true;
    R.title.textContent = '正在抽签';
    R.sub.textContent = state.shuffles ? `已洗 ${state.shuffles} 次` : '';
    R.body.innerHTML = `<div class="fan" aria-hidden="true">
      ${'<div class="fcard"></div>'.repeat(cardCount)}
    </div>`;
    const cards = $$('.fcard', R.body);
    const RADIUS = 200;
    const stagger = 30;
    // Fit the rotated outer cards within the available width.
    const half = (R.body.clientWidth || 390) / 2 - 4;
    const proj = (t) => { const r = t * Math.PI / 180; return RADIUS * Math.sin(r) + (56 * Math.cos(r) + 84 * Math.sin(r)) / 2; };
    let SPAN = 46; while (SPAN > 24 && proj(SPAN) > half) SPAN--;
    cards.forEach((el, i) => {
      const a = -SPAN + (SPAN * 2 / (cardCount - 1)) * i;
      el.style.transformOrigin = `50% ${RADIUS}px`; el.style.zIndex = i;
      el.style.transform = `rotate(${a}deg) translateY(300px) scale(.4)`;
      setTimeout(() => {
        el.style.transform = `rotate(${a}deg) translateY(-30px)`;
      }, 60 + i * stagger);
    });
    setTimeout(() => {
      const picked = cards[pickedIndex];
      Snd.draw();
      cards.forEach(card => { if (card !== picked) card.classList.add('gone'); });
      picked.style.zIndex = cardCount;
      picked.style.transform = 'rotate(0deg) translateY(-30px) scale(1.2)';
      setTimeout(() => goFlip(pickedIndex), 480);
    }, 560 + (cardCount - 1) * stagger);
  }

  /* --- 阶段 3：翻卡 --- */
  function goFlip(pickIdx) {
    /* 抽签结果：愿向内 4 支签，由洗签次数 + 抽取位置 + 时间共同决定 */
    const pool = QIAN.filter(q => q.deity === state.wish);
    const seed = hash(state.wish + '|' + state.shuffles + '|' + pickIdx + '|' + Date.now());
    const q = pool[seed % pool.length];
    state.qian = q;
    state.playlist = buildPlaylist(q);

    R.title.textContent = '签已在手';
    R.sub.textContent = '点签卡翻面';
    R.next.textContent = '翻 开 签 卡';
    R.foot.classList.remove('can-swipe');
    R.foot.hidden = false;
    R.body.innerHTML = `
      <div class="halo" id="halo"></div>
      <div class="flip-stage">
        <div class="flip" id="flip">
          <div class="flip-face flip-back"><span>籤</span></div>
          <div class="flip-face flip-front">${qcardHTML(q)}</div>
        </div>
      </div>`;
    const flip = $('#flip'), halo = $('#halo');
    const doFlip = () => {
      flip.classList.add('flipped'); Snd.flip();
      flip.removeEventListener('click', doFlip);
      setTimeout(() => {
        if (!halo.isConnected || !$('#ritual').classList.contains('show')) return;
        halo.classList.add('on');
        Snd.reveal();
      }, 620);
      const first = state.playlist[0];
      const artwork = catalogCovers.get(first.n);
      try {
        localStorage.setItem('daily-fortune-result', JSON.stringify({
          date: new Date().toLocaleDateString('en-CA'),
          id: q.id,
          luck: q.luck,
          title: q.title,
          hint: theme(q).name,
          track: { t: first.n, a: first.a, img: `../assets/album-covers/${artwork}/100x100bb.jpg` }
        }));
      } catch {
        // Drawing remains available when browser storage is disabled.
      }
      R.title.textContent = q.sub;
      R.sub.textContent = `${DEITIES.find(x => x.key === q.deity).god}灵签 · ${q.no}`;
      R.next.textContent = '去听歌单';
      R.next.onclick = () => openPlaylist(flip);
      R.foot.classList.add('can-swipe');
    };
    flip.addEventListener('click', doFlip);
    R.next.onclick = doFlip;
    R.next.focus({ preventScroll: true });
  }

  function openPlaylist(flip) {
    const ritual = $('#ritual');
    if (!ritual.classList.contains('show')) return;
    const animate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sourceCard = $('.qcard', flip);
    let from;
    if (animate) {
      flip.getAnimations().forEach(animation => animation.finish());
      from = sourceCard.getBoundingClientRect();
    }
    closeRitual();
    R.foot.classList.remove('can-swipe');
    renderAll();
    const screen = $('#screen'), signCard = $('#signCard');
    screen.scrollTop = 0;
    signCard.focus({ preventScroll: true });
    if (!animate) return;

    const phone = ritual.parentElement;
    const frame = phone.getBoundingClientRect();
    const keyframes = [from, signCard.getBoundingClientRect()].map(rect => ({
      left: `${rect.left - frame.left}px`, top: `${rect.top - frame.top}px`,
      width: `${rect.width}px`, height: `${rect.height}px`,
    }));
    const motion = { duration: 380, easing: 'cubic-bezier(.22,.9,.25,1)' };
    const morph = document.createElement('div');
    morph.className = 'sign-card-morph';
    morph.setAttribute('aria-hidden', 'true');
    morph.inert = true;
    const tallCard = sourceCard.cloneNode(true);
    const wideCard = signCard.cloneNode(true);
    wideCard.removeAttribute('id');
    morph.append(tallCard, wideCard);
    phone.append(morph);
    tallCard.animate([{ opacity: 1 }, { opacity: 0, offset: .6 }, { opacity: 0 }], motion);
    wideCard.animate([{ opacity: 0 }, { opacity: 0, offset: .35 }, { opacity: 1 }], motion);
    signCard.animate([{ opacity: 0 }, { opacity: 0 }], motion);
    screen.animate([{ transform: 'translateY(48px)', opacity: 0 }, { transform: 'none', opacity: 1 }], motion);
    const removeMorph = () => morph.remove();
    morph.animate(keyframes, motion).finished.then(removeMorph, removeMorph);
  }

  function qcardHTML(q) {
    const d = DEITIES.find(x => x.key === q.deity);
    const today = new Date();
    const ds = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;
    return `<div class="qcard">
      <img class="orn" src="assets/img/ornament.png" alt="">
      <div class="q-hd"><span>${d.god}灵签</span><span>${q.no}</span></div>
      <div class="q-mid">
        <div class="q-title ${q.title.length >= 8 ? 's5' : ''}">${q.title}</div>
        <div class="q-sub">${q.sub}</div>
        <div class="q-ft">
          <span class="q-luck">${q.luck}</span>
          <span class="q-gz">${ALMANAC.ganzhi.slice(0, 2)}</span><span class="q-gz">·</span><span class="q-gz">${ds}</span>
        </div>
      </div>
      <div class="q-mark">V</div>
      <div class="q-id">${q.id}</div>
      <div class="q-seal">${d.wish}</div>
    </div>`;
  }

  /* Open the full reading from the compact sign card. */
  function openReveal() {
    $('#ritual').classList.add('show');
    const q = state.qian, w = WUXING[q.wx], d = DEITIES.find(x => x.key === q.deity);
    const ms = matchScore(q), t = theme(q);

    R.title.textContent = `${d.god}灵签 · ${q.no}`;
    R.sub.textContent = q.sub;
    R.foot.hidden = true;

    R.body.innerHTML = `<div class="reveal">
      <div class="rv-card-wrap"><div class="rv-card">${qcardHTML(q)}</div></div>

      <div class="wx-strip">
        <div class="wx-ava"><canvas id="wxCv"></canvas></div>
        <div class="wx-tx">
          <div class="t">本签五行 · ${w.name}</div>
          <div class="s">${q.no} · ${w.desc} · 取${w.music}</div>
        </div>
      </div>

      <div class="panel">
        <h4>签诗</h4>
        <div class="poem">${q.poem.map(p => `<p>${p}</p>`).join('')}</div>
      </div>

      <div class="panel">
        <h4>一句话解签</h4>
        <div class="brief">${q.brief}</div>
      </div>

      <div class="panel">
        <h4>解日</h4>
        <div class="jie-grid">
          ${q.jie.map(([k, dd, v]) => `<div class="jie"><div><div class="k">${k}</div><div class="d">${dd}</div></div><div class="v">${v}</div></div>`).join('')}
        </div>
      </div>

      <div class="panel">
        <h4>签乐契合度</h4>
        <div class="gauge-wrap">
          <div class="gauge">
            <svg viewBox="0 0 186 112"><defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D42126"/><stop offset="1" stop-color="#E6BE6A"/></linearGradient></defs>
              <path d="M20 104 A73 73 0 1 1 166 104" fill="none" stroke="#FBE9E9" stroke-width="13" stroke-linecap="round"/>
              <path id="gArc" d="M20 104 A73 73 0 1 1 166 104" fill="none" stroke="url(#gg)" stroke-width="13" stroke-linecap="round"
                    stroke-dasharray="229" stroke-dashoffset="229" style="transition:stroke-dashoffset 1.2s cubic-bezier(.22,.9,.25,1)"/>
            </svg>
            <div class="num" id="gNum">0</div>
          </div>
        </div>
        <div class="gauge-cap">签象 × 歌单 契合度</div>
        <div class="gauge-line">这一签和 <em>${t.name.split(' · ')[0]}</em> 是 <em>${MATCH_WORD(ms.total)}</em></div>
        <div class="match-note">
          <b>${w.name}</b>主${w.desc.split('、')[0]}，取 <b>${w.music}</b>；签为 <b>${q.luck}</b>，情绪走 <b>${LUCK[q.luck].mood}</b> 向。
          十二首按此口径排序，${LUCK[q.luck].tone === 'up' ? '高能量在前' : LUCK[q.luck].tone === 'down' ? '抚慰向在前' : '中速稳定在前'}。
        </div>
      </div>

      <div class="panel">
        <h4>契合度怎么来的 <span style="font-weight:400;font-size:11.5px;color:var(--ink2);margin-left:6px">八家判据 · 合起来 ${ms.total}</span></h4>
        ${ms.items.map(c => `
          <div class="crit">
            <div class="crit-hd">
              <div class="crit-g">${c.g}</div>
              <div class="crit-n">${c.name} <em>· ${c.desc}</em></div>
              <div class="crit-w">分量 ${c.w}%</div>
            </div>
            <div class="crit-bar"><i data-w="${c.s}"></i></div>
          </div>`).join('')}
      </div>

      <div class="rv-actions">
        <button class="r-btn ghost" id="rvAgain">再 求 一 签</button>
        <button class="r-btn" id="rvGo">返回歌单</button>
      </div>
    </div>`;

    drawWx($('#wxCv'), q.wx, 42);
    const gaugeArc = $('#gArc'), gaugeNumber = $('#gNum'), criteriaBars = $$('.crit-bar i', R.body);
    requestAnimationFrame(() => {
      gaugeArc.style.strokeDashoffset = String(229 - 229 * ms.total / 100);
      criteriaBars.forEach(el => { el.style.width = el.dataset.w + '%'; });
      let n = 0; const step = Math.max(1, Math.round(ms.total / 36));
      const tm = setInterval(() => { n = Math.min(ms.total, n + step); gaugeNumber.textContent = n; if (n >= ms.total) clearInterval(tm); }, 28);
    });

    $('#rvAgain').addEventListener('click', () => { state.shuffles = 0; goFan(); });
    $('#rvGo').addEventListener('click', () => {
      closeRitual();
      $('#signCard').focus({ preventScroll: true });
    });
  }

  /* ---------------- 总渲染 ---------------- */
  function renderAll() { renderHero(); renderPlaylistInfo(); renderSongs(); }

  /* ---------------- 初始化 ---------------- */
  function init() {
    R.body = $('#rBody'); R.title = $('#rTitle'); R.sub = $('#rSub'); R.next = $('#rNext');
    R.foot = $('#rFoot');
    let swipeStart;
    R.foot.addEventListener('pointerdown', event => {
      if (!R.foot.classList.contains('can-swipe') || !event.isPrimary || event.button !== 0) return;
      swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
      event.target.setPointerCapture(event.pointerId);
    });
    R.foot.addEventListener('pointerup', event => {
      if (swipeStart?.id !== event.pointerId) return;
      const up = swipeStart.y - event.clientY;
      const across = Math.abs(swipeStart.x - event.clientX);
      swipeStart = null;
      if (up >= 44 && up > across) openPlaylist($('#flip'));
    });
    R.foot.addEventListener('pointercancel', () => { swipeStart = null; });
    $('#ritual').addEventListener('wheel', event => {
      if (!R.foot.classList.contains('can-swipe') || event.ctrlKey || event.deltaY <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      openPlaylist($('#flip'));
    }, { passive: false });
    $('#btnPlayAll').addEventListener('click', () => {
      if (!state.qian) { toast('先求一签，歌单随签象而定'); startRitual(); return; }
      const firstTrack = $('#songs .queue-song');
      if (firstTrack) { firstTrack.click(); return; }
      playSong(0);
    });
    $('#btnPP').addEventListener('click', () => {
      if (state.playing < 0) { $('#btnPlayAll').click(); return; }
      const on = $('#btnPP').textContent === '⏸';
      $('#btnPP').textContent = on ? '▶' : '⏸';
      if (on) clearInterval(progTimer); else playSong(state.playing);
    });
    $('#btnAI').addEventListener('click', () => {
      if (!state.qian) { startRitual(); return; }
      const q = state.qian;
      toast(`${q.no}·${q.luck}｜五行${WUXING[q.wx].name}｜${WUXING[q.wx].line}`);
    });
    $('#btnOpt').addEventListener('click', () => {
      if (!state.qian) { toast('抽签后可调推歌口径'); return; }
      toast('可在此追加口径：换语种 / 调 BPM / 只要纯音乐');
    });
    $('#btnShare').addEventListener('click', () => {
      if (!state.qian) { toast('先求一签再分享'); return; }
      const q = state.qian, t = theme(q);
      toast(`分享：我抽到${q.no}「${q.title}」· ${t.name}`);
    });

    /* 顶栏 / 工具栏 / 播放条 的真实交互（之前这些只有手型光标，点了没反应） */
    $('#btnMore').addEventListener('click', () => toast('更多：下载 · 收藏 · 反馈（原型）'));
    $$('.tb').forEach(b => b.addEventListener('click', () => {
      const act = b.dataset.act;
      if (act === 'search') toast('在歌单内搜索（原型）');
      else if (act === 'note') toast('评论区（原型）');
      else if (act === 'add') { b.classList.toggle('on'); b.textContent = b.classList.contains('on') ? '✓' : '＋'; toast(b.classList.contains('on') ? '已收藏歌单' : '已取消收藏'); }
      else if (act === 'sort') {
        if (!state.qian) { toast('先求一签，再排序'); return; }
        state.playlist.reverse(); renderSongs(); toast('已倒序排列');
      }
    }));
    $('#btnHeart').addEventListener('click', (e) => {
      if (state.playing < 0) { toast('先播放一首歌'); return; }
      const k = state.playlist[state.playing].n; state.liked[k] = !state.liked[k];
      e.currentTarget.classList.toggle('off', !state.liked[k]); Snd.tick();
      const row = $$('.song')[state.playing]; if (row) $('.s-like', row).classList.toggle('on', !!state.liked[k]);
    });
    $('#btnQueue').addEventListener('click', () => { if (!state.qian) { toast('歌单为空，先求一签'); return; } toast(`播放队列 · ${state.playlist.length} 首`); });

    /* 时钟 */
    const tick = () => {
      const d = new Date();
      $('#clock').textContent = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
    };
    tick(); setInterval(tick, 20000);

    drawCover($('#pbCv'), '季候风', 42);
    const action = new URLSearchParams(location.search).get('action');
    if (action === 'reading') {
      try {
        const saved = JSON.parse(localStorage.getItem('daily-fortune-result'));
        const sign = saved?.date === new Date().toLocaleDateString('en-CA') && QIAN.find(q => q.id === saved.id);
        if (sign) {
          state.wish = sign.deity;
          state.qian = sign;
          state.playlist = buildPlaylist(sign);
        }
      } catch {
        // Keep the draw screen available when storage cannot be read.
      }
    }
    renderAll();
    if (action === 'draw') startRitual();
    if (action === 'reading' && state.qian) openReveal();
    window.addEventListener('resize', () => drawHero($('#heroCv'), state.wish));
  }

  /* 暴露给冒烟测试 */
  window.__YQ__ = { state, buildPlaylist, matchScore, theme, MATCH_WORD, QIAN, SONGS, PLAYLIST_THEME, LUCK, WUXING };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
