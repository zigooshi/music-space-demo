(() => {
  const phone = document.querySelector('.phone.workspace-enabled');
  const hotspot = document.querySelector('.figma-hotspot-card:has(.hotspot-art)');
  const entry = hotspot?.querySelector('.figma-hotspot-chat');
  if (!phone || !hotspot || !entry) return;

  const icon = name => {
    if (name === 'play') return PLAY.replace('fill="#fff"', 'fill="currentColor"');
    if (name === 'pause') return PAUSE.replace('fill="#fff"', 'fill="currentColor"');
    if (name === 'heart') return document.querySelector('#cmpLike svg').outerHTML;
    const icons = {
      down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
      bookmark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.8 4.7c0-1 .8-1.7 1.7-1.7h7c1 0 1.7.8 1.7 1.7V21L12 17.8 6.8 21V4.7Z"/></svg>',
      heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 5.9l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.3 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>',
      play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7V5Z"/></svg>',
      pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>',
      close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
      keyboard: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h.01M11 9h.01M15 9h.01M18 9h.01M7 13h.01M11 13h.01M15 13h3M7 16h10"/></svg>',
    };
    return icons[name];
  };

  const cover = 'assets/figma/9c581.png';
  const hero = 'assets/figma/weeknd-hong-kong-hero.jpg';
  const mascot = 'assets/figma/playlist-created-mascot.png';
  const tracks = [
    { t: 'Baptized in Fear', a: 'The Weeknd', img: cover, d: 232, note: '低频压住开场，先把现场的暗色氛围拉起来。' },
    { t: 'Open Hearts', a: 'The Weeknd', img: cover, d: 235, note: '副歌打开视野，进入第一轮高潮。' },
    { t: 'Wake Me Up', a: 'The Weeknd', img: cover, d: 220, note: '鼓点提速，接住舞台灯光开始亮起的那一刻。' },
    { t: 'Save Your Tears', a: 'The Weeknd · After Hours', img: hero, d: 215, note: '熟悉的合成器一响，现场的合唱也跟着起来。' },
    { t: 'Hong Kong', a: 'The Weeknd', img: cover, d: 210, note: '把这座城市写进返场，给这一夜留下名字。' },
  ];

  const space = document.createElement('section');
  space.className = 'weeknd-space-v3 space-backplate';
  space.hidden = true;
  space.setAttribute('aria-labelledby', 'weeknd-space-title');
  space.innerHTML = `
    <div class="weeknd-space-scroll">
      <div class="weeknd-space-topbar" aria-hidden="true">
      </div>
      <section class="weeknd-space-hero" aria-label="After Hours Til Dawn 香港站">
        <div class="weeknd-space-event"><strong>AFTER HOURS<br>TIL DAWN</strong><span>2026.10.30–31<br>HONG KONG</span></div>
        <img src="${hero}" alt="The Weeknd 红色西装造型">
      </section>
      <p class="weeknd-space-kicker">音乐热点 · 主动为你发现</p>
      <div class="weeknd-space-heading">
        <h1 id="weeknd-space-title">The Weeknd的香港一夜</h1>
        <button class="weeknd-space-bookmark" type="button" aria-label="收藏这个 Space" aria-pressed="false">${icon('bookmark')}</button>
      </div>
      <div class="weeknd-space-actions"><a class="weeknd-space-meta" href="#weeknd-space-tracks">香港启德 · 演出曲目记录 <span aria-hidden="true">↗</span></a>
      <button class="weeknd-space-play" type="button" aria-label="播放全部">${icon('play')}</button></div>
      <p class="weeknd-space-copy">The Weeknd 的 After Hours Til Dawn 巡演香港站刚刚落幕。10 月 24–25 日、30–31 日，音乐在启德的夜色里响起。我按四晚演出记录整理了 37 首，从开场到安可，也把《Hong Kong》留在这一夜。重复曲目已经合并。</p>
      <div class="weeknd-space-agent" role="status" hidden><img src="${mascot}" alt=""><p></p></div>
      <ol class="weeknd-space-tracks" id="weeknd-space-tracks"></ol>
    </div>
    <div class="weeknd-space-bottom space-voice-dock">
      <div class="weeknd-space-mini" aria-label="正在播放">
        <img src="${cover}" alt="">
        <div class="weeknd-space-mini-copy"><b>Baptized in Fear</b><span>The Weeknd</span></div>
        <button class="weeknd-space-mini-action weeknd-space-mini-like" type="button" aria-label="收藏当前歌曲" aria-pressed="false">${icon('heart')}</button>
        <button class="weeknd-space-mini-action weeknd-space-mini-toggle" type="button" aria-label="暂停">${icon('pause')}</button>
        <button class="weeknd-space-mini-action weeknd-space-mini-close" type="button" aria-label="关闭迷你播放器">${icon('close')}</button>
      </div>
      <div class="weeknd-space-composer">
        <img class="weeknd-space-mascot" src="${mascot}" alt="">
        <button class="weeknd-space-voice" type="button">按住说话</button>
        <input class="weeknd-space-text-input" type="text" enterkeyhint="send" aria-label="输入听歌需求" placeholder="说说想怎么调整">
        <button class="weeknd-space-keyboard" type="button" aria-label="切换文字输入" aria-pressed="false">${icon('keyboard')}</button>
      </div>
    </div>`;
  phone.append(space);

  const list = space.querySelector('.weeknd-space-tracks');
  const miniCover = space.querySelector('.weeknd-space-mini > img');
  const dockCover = space.querySelector('.weeknd-space-mascot');
  dockCover.src = document.querySelector('.workspace-song img')?.src || SONGS[si].img;
  const miniTitle = space.querySelector('.weeknd-space-mini-copy b');
  const miniArtist = space.querySelector('.weeknd-space-mini-copy span');
  const miniToggle = space.querySelector('.weeknd-space-mini-toggle');
  const agent = space.querySelector('.weeknd-space-agent');
  const agentText = agent.querySelector('p');
  const voice = space.querySelector('.weeknd-space-voice');
  window.mountSpaceControls(space, voice);
  const composer = space.querySelector('.weeknd-space-composer');
  const textInput = space.querySelector('.weeknd-space-text-input');
  let currentIndex = 0;
  let playing = false;
  let voiceChanged = false;
  let agentTypingTimer;

  const renderTracks = (animate = false) => {
    list.replaceChildren(...tracks.map((track, index) => {
      const row = document.createElement('li');
      row.className = `weeknd-space-track${index === currentIndex ? ' is-current' : ''}${animate ? ' is-reordered' : ''}`;
      row.style.animationDelay = `${index * 45}ms`;
      row.innerHTML = `
        <img class="weeknd-space-track-cover" src="${track.img}" alt="">
        <div class="weeknd-space-track-copy"><b></b><span></span><small></small></div>
        <button class="weeknd-space-track-like" type="button" aria-label="收藏 ${track.t}" aria-pressed="false">${icon('heart')}</button>
        <button class="weeknd-space-track-play" type="button" aria-label="播放 ${track.t}">${icon('play')}</button>`;
      row.querySelector('b').textContent = track.t;
      row.querySelector('.weeknd-space-track-copy span').textContent = track.a;
      row.querySelector('small').textContent = track.note;
      const like = row.querySelector('.weeknd-space-track-like');
      like.onclick = () => like.setAttribute('aria-pressed', String(like.getAttribute('aria-pressed') !== 'true'));
      row.querySelector('.weeknd-space-track-play').onclick = () => playTrack(index);
      return row;
    }));
  };

  const syncPlayer = () => {
    const track = tracks[currentIndex];
    miniCover.src = track.img;
    if (playing) dockCover.src = track.img;
    miniTitle.textContent = track.t;
    miniArtist.textContent = track.a;
    miniToggle.innerHTML = icon(playing ? 'pause' : 'play');
    miniToggle.setAttribute('aria-label', playing ? '暂停' : '继续播放');
    list.querySelectorAll('.weeknd-space-track').forEach((row, index) => {
      row.classList.toggle('is-current', index === currentIndex);
      const button = row.querySelector('.weeknd-space-track-play');
      const active = index === currentIndex && playing;
      button.classList.toggle('is-playing', active);
      button.innerHTML = icon(active ? 'pause' : 'play');
      button.setAttribute('aria-label', active ? `暂停 ${tracks[index].t}` : `播放 ${tracks[index].t}`);
    });
  };

  function playTrack(index) {
    miniToggle.closest('.weeknd-space-mini').hidden = false;
    if (currentIndex === index) playing = !playing;
    else {
      currentIndex = index;
      playing = true;
    }
    if (playing) window.djQueue?.playTracks(tracks, index, { title: 'The Weeknd的香港一夜', source: space, keepChat: true });
    else document.getElementById('cmpP')?.click();
    syncPlayer();
  }

  const showAgentReply = message => {
    clearInterval(agentTypingTimer);
    agent.hidden = false;
    agentText.textContent = '';
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      agentText.textContent = message;
      return;
    }
    const characters = Array.from(message);
    let index = 0;
    agentTypingTimer = setInterval(() => {
      agentText.textContent = characters.slice(0, ++index).join('');
      if (index >= characters.length) clearInterval(agentTypingTimer);
    }, 24);
  };

  const applyVoiceRequest = request => {
    if (voiceChanged) {
      tracks.push(tracks.shift());
      showAgentReply(`好的，Ross。已把《${tracks[0].t}》调到开头，按新顺序继续听。`);
    } else {
      const hongKong = tracks.splice(tracks.findIndex(track => track.t === 'Hong Kong'), 1)[0];
      tracks.splice(2, 0, hongKong);
      showAgentReply(request || '好的，Ross。已把《Hong Kong》提前，让这座城市更早出现在这段现场记忆里。');
      voiceChanged = true;
    }
    currentIndex = 0;
    renderTracks(true);
    syncPlayer();
    agent.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  let returnFocus = entry;
  const openSpace = event => {
    event?.preventDefault();
    event?.stopPropagation();
    returnFocus = event?.currentTarget || entry;
    space.hidden = false;
    space.classList.remove('is-entering');
    if (!returnFocus.classList.contains('dialogue-weeknd-card-entry')) {
      void space.offsetWidth;
      space.classList.add('is-entering');
    }
    space.querySelector('.weeknd-space-scroll').scrollTop = 0;
    space.querySelector('.space-actions > button:last-child').focus({ preventScroll: true });
  };

  const closeSpace = () => {
    space.hidden = true;
    returnFocus.focus({ preventScroll: true });
  };

  hotspot.querySelector('.hotspot-title').textContent = 'The Weeknd 的香港一夜';
  hotspot.dataset.spaceEntry = 'weeknd-hong-kong';
  entry.setAttribute('aria-label', '进入 The Weeknd 的香港一夜 Space');
  window.mountSpaceActions(space, closeSpace, 'The Weeknd 的香港一夜');
  entry.onclick = openSpace;
  window.openWeekndSpace = openSpace;
  space.querySelector('.weeknd-space-bookmark').onclick = event => {
    const button = event.currentTarget;
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
  };
  space.querySelector('.weeknd-space-play').onclick = () => playTrack(0);
  miniToggle.onclick = () => playTrack(currentIndex);
  space.querySelector('.weeknd-space-mini-close').onclick = () => {
    miniToggle.closest('.weeknd-space-mini').hidden = true;
    voice.focus({ preventScroll: true });
  };
  space.querySelector('.weeknd-space-mini-like').onclick = event => {
    const button = event.currentTarget;
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
  };
  voice.addEventListener('pointerdown', () => {
    voice.classList.add('is-listening');
    voice.textContent = '正在听…';
  });
  ['pointercancel', 'pointerleave'].forEach(type => voice.addEventListener(type, () => {
    voice.classList.remove('is-listening');
    voice.textContent = '按住说话';
  }));
  voice.addEventListener('pointerup', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    voice.classList.remove('is-listening');
    voice.textContent = '按住说话';
    applyVoiceRequest();
  });

  const keyboard = space.querySelector('.weeknd-space-keyboard');
  keyboard.onclick = () => {
    const typing = !composer.classList.contains('is-typing');
    composer.classList.toggle('is-typing', typing);
    keyboard.setAttribute('aria-pressed', String(typing));
    keyboard.setAttribute('aria-label', typing ? '切换语音输入' : '切换文字输入');
    if (typing) textInput.focus();
  };
  textInput.onkeydown = event => {
    if (event.key !== 'Enter' || !textInput.value.trim()) return;
    applyVoiceRequest(`好的，Ross。已根据「${textInput.value.trim()}」调整了顺序。`);
    textInput.value = '';
    composer.classList.remove('is-typing');
    keyboard.setAttribute('aria-pressed', 'false');
  };
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !space.hidden) closeSpace();
  });

  renderTracks();
  syncPlayer();
})();
