// Companion workspace: local task and memory previews share the existing player.
(() => {
  const icon = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  const chatIcon = icon('<path d="M20 11.5a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 14-4Z"/>');
  const userIcon = icon('<circle cx="12" cy="8" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2Z"/>');
  const calendarIcon = icon('<rect x="3" y="5" width="16" height="16" rx="3"/><path d="M7 3v4m8-4v4M3 11h8"/><circle cx="17" cy="16" r="5"/><path d="M17 13v3l2 1"/>');
  const key = 'dj-workspace-settings-v1';
  let assistantPage = 'chat';
  let settings = { tasks: [true, true], memories: [true, true, true] };
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    for (const group of ['tasks', 'memories']) if (Array.isArray(saved?.[group])) settings[group] = settings[group].map((value, i) => typeof saved[group][i] === 'boolean' ? saved[group][i] : value);
  } catch {}
  const header = document.createElement('header');
  header.className = 'workspace-header';
  const taskLabel = new URLSearchParams(location.search).get('version') === 'old' ? '任务' : '空间';
  header.innerHTML = `<nav role="tablist" aria-label="音乐助手页面">${[['chat', '聊天'], ['tasks', taskLabel], ['memory', '记忆']].map(([id, label]) => `<button type="button" role="tab" id="workspace-tab-${id}" aria-controls="workspace-${id}" aria-selected="${id === 'chat'}" tabindex="${id === 'chat' ? 0 : -1}" data-workspace-tab="${id}">${label}</button>`).join('')}</nav>`;
  header.append(document.querySelector('.companion-change'));
  phone.append(header, document.querySelector('.companion-picker'));
  const home = document.querySelector('.companion-home');
  home.id = 'workspace-chat';
  home.setAttribute('role', 'tabpanel'); home.setAttribute('aria-labelledby', 'workspace-tab-chat');
  const switchButton = (group, index, label) => `<button type="button" class="workspace-switch" role="switch" data-setting="${group}" data-setting-index="${index}" aria-label="${label}" aria-checked="${settings[group][index]}"><span></span></button>`;
  const tasks = document.createElement('section');
  tasks.id = 'workspace-tasks'; tasks.className = 'workspace-panel workspace-tasks'; tasks.hidden = true;
  tasks.setAttribute('role', 'tabpanel'); tasks.setAttribute('aria-labelledby', 'workspace-tab-tasks');
  tasks.innerHTML = `<div class="workspace-page-heading"><h1>音乐待办</h1><p>把想听的，提前安排好。</p></div>
    <article class="workspace-task"><div class="workspace-task-top"><span>${calendarIcon}明天 18:00</span>${switchButton('tasks', 0, '下班音乐任务')}</div><h2>给明天的下班路，提前选好歌</h2><p>到时候，用你的偏好准备一份新内容。</p><button type="button" class="workspace-link" data-task-action="prepare">现在准备 <span aria-hidden="true">↗</span></button></article>
    <article class="workspace-task"><div class="workspace-task-top"><span>${calendarIcon}每月最后一天</span>${switchButton('tasks', 1, '每月听歌报告任务')}</div><h2>每月，整理一份听歌报告</h2><p>到时候，用你的偏好准备一份新内容。</p><button type="button" class="workspace-link" data-task-action="report">看看回顾样例 <span aria-hidden="true">↗</span></button></article>
    <p class="workspace-demo-note">任务预览 · 开关保存在此设备，暂不触发定时通知</p><p class="workspace-feedback" role="status"></p>`;
  const memory = document.createElement('section');
  memory.id = 'workspace-memory'; memory.className = 'workspace-panel workspace-memory'; memory.hidden = true;
  memory.setAttribute('role', 'tabpanel'); memory.setAttribute('aria-labelledby', 'workspace-tab-memory');
  memory.innerHTML = `<div class="workspace-page-heading"><span>偏好记忆</span><h1>越听越懂你</h1></div><div class="workspace-memory-list">${[
    ['下班后，想听轻快一点的', '你调整过兴趣时钟的选曲'],
    ['电台少些解说，多留时间给歌', '你的节目偏好'],
    ['爱知的那段冬天，耳机里是 IVE', '收听回顾 · 2026.02.24']
  ].map(([title, source], i) => `<article class="workspace-memory-row"><div><h2>${title}</h2><p>${source}</p></div>${switchButton('memories', i, title)}</article>`).join('')}</div><p class="workspace-demo-note">偏好示例 · 可以随时停用</p><p class="workspace-feedback" role="status"></p>`;
  const library = window.buildCompanionLibrary({ onBack: () => setPage(assistantPage) });
  phone.append(tasks, memory, library.panel);
  const dock = document.createElement('nav'); dock.className = 'workspace-dock'; dock.setAttribute('aria-label', '底部导航');
  dock.innerHTML = `<button type="button" class="workspace-round" data-open-chat aria-label="助手" aria-current="page">${chatIcon}</button><div class="workspace-song"><button type="button" class="workspace-song-info" aria-label="查看当前歌曲队列"><img alt=""><span><b></b><small></small></span></button><button type="button" class="workspace-song-toggle" aria-label="暂停音乐"></button></div><button type="button" class="workspace-round" data-open-library aria-label="我的收藏">${userIcon}</button>`;
  const voice = document.createElement('button'); voice.type = 'button'; voice.className = 'workspace-voice'; voice.textContent = '按住说话';
  voice.setAttribute('aria-label', '按住说话，语音交互演示');
  phone.append(dock, voice);
  const setPage = (page, preserveChat = false) => {
    phone.dataset.workspacePage = page;
    if (page === 'chat' && phone.dataset.compareVersion === 'new') {
      openChat(true);
    } else if (!preserveChat || page !== 'chat') {
      closeChat();
    }
    tasks.hidden = page !== 'tasks'; memory.hidden = page !== 'memory';
    library.panel.hidden = page !== 'favorites';
    if (page === 'favorites') library.refresh(); else assistantPage = page;
    dock.querySelector('[data-open-chat]').toggleAttribute('aria-current', page !== 'favorites');
    dock.querySelector('[data-open-library]').toggleAttribute('aria-current', page === 'favorites');
    const current = dock.querySelector('.workspace-round[aria-current]'); if (current) current.setAttribute('aria-current', 'page');
    header.querySelectorAll('[role="tab"]').forEach(button => {
      const selected = button.dataset.workspaceTab === page;
      button.setAttribute('aria-selected', String(selected)); button.tabIndex = selected ? 0 : -1;
    });
  };
  window.showWorkspaceChat = () => setPage('chat');
  header.addEventListener('click', event => { const button = event.target.closest('[data-workspace-tab]'); if (button) setPage(button.dataset.workspaceTab); });
  header.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key) || !event.target.matches('[role="tab"]')) return;
    event.preventDefault(); const tabs = [...header.querySelectorAll('[role="tab"]')];
    const at = tabs.indexOf(event.target); const next = event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (at + (event.key === 'ArrowRight' ? 1 : 2)) % 3;
    setPage(tabs[next].dataset.workspaceTab); tabs[next].focus();
  });
  const chat = () => { setPage('chat'); openChat(true); };
  dock.querySelector('[data-open-chat]').onclick = () => setPage(document.body.classList.contains('figma-reference') ? 'chat' : assistantPage);
  const songInfo = dock.querySelector('.workspace-song-info');
  songInfo.setAttribute('aria-label', '打开播放页');
  const player = document.createElement('dialog');
  player.className = 'workspace-player';
  player.setAttribute('aria-labelledby', 'workspace-player-title');
  player.innerHTML = `
    <div class="player-status" aria-hidden="true"><time></time><svg width="72" height="14" viewBox="0 0 72 14" fill="currentColor"><path d="M1 9h2v4H1zm4-3h2v7H5zm4-3h2v10H9zm4-3h2v13h-2zM22 4a12 12 0 0 1 16 0l-2 2a9 9 0 0 0-12 0zm3 3a7 7 0 0 1 10 0l-2 2a4 4 0 0 0-6 0zm3 4 2-2 2 2-2 2zM69 5h2v4h-2z"/><rect x="44" y="2" width="23" height="10" rx="3" fill="none" stroke="currentColor"/><rect x="46" y="4" width="19" height="6" rx="1"/></svg></div>
    <button class="player-close" type="button" aria-label="关闭播放页"><svg width="22" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 3 9 8 9-8"/></svg></button>
    <div class="player-lyrics" aria-label="示例歌词" title="示例歌词"></div>
    <footer>
      <div class="player-track">
        <img class="player-cover" alt="">
        <div class="player-track-copy"><h2 id="workspace-player-title"></h2><p></p></div>
        <button class="player-queue" type="button" aria-label="播放队列">${icon('<path d="M4 6h16M4 11h16M4 16h8m4-1 5 3-5 3z"/>')}</button>
        <button class="player-play" type="button"></button>
      </div>
      <button class="player-voice" type="button">按住说话</button>
    </footer>`;
  phone.append(player);
  const lyricLines = player.querySelector('.player-lyrics');
  const playerPlay = player.querySelector('.player-play');
  const playerQueue = player.querySelector('.player-queue');
  const playerVoice = player.querySelector('.player-voice');
  const sampleLyrics = [
    'When the city settles into blue',
    'I can hear the quiet coming through',
    'Every window holds a little light',
    'Let it stay with me a while tonight',
    'There is time to take the longer way',
    'Leave a little room for what we feel',
  ];
  let playerTimer, displayedSong, activeLyric = -1;
  const refreshPlayer = () => {
    const song = SONGS[si];
    if (song !== displayedSong) {
      displayedSong = song;
      activeLyric = -1;
      player.querySelector('h2').textContent = song.t;
      player.querySelector('.player-track-copy p').textContent = song.a;
      player.querySelector('.player-cover').src = song.img;
    }
    playerPlay.classList.toggle('is-playing', playing);
    playerPlay.setAttribute('aria-label', playing ? '暂停' : '播放');
    playerPlay.innerHTML = playing ? PAUSE : PLAY;
    const position = pos / song.d * sampleLyrics.length;
    const index = Math.min(sampleLyrics.length - 1, Math.floor(position));
    const line = lyricLines.children[index];
    if (activeLyric === index) return;
    lyricLines.children[activeLyric]?.removeAttribute('aria-current');
    activeLyric = index;
    line.setAttribute('aria-current', 'true');
    lyricLines.scrollTop = Math.max(0, line.offsetTop - lyricLines.clientHeight * .17);
  };
  lyricLines.innerHTML = sampleLyrics.map((line, index) =>
    `<button type="button" data-lyric-index="${index}">${line}</button>`).join('');
  lyricLines.onclick = event => {
    const line = event.target.closest('[data-lyric-index]');
    if (!line) return;
    pos = Math.ceil(Number(line.dataset.lyricIndex) * SONGS[si].d / sampleLyrics.length);
    syncProgress();
    refreshPlayer();
  };
  player.querySelector('.player-close').onclick = () => player.close();
  playerPlay.onclick = () => { document.getElementById('cmpP').click(); refreshPlayer(); };
  playerQueue.onclick = () => {
    player.close();
    window.djQueue.open();
  };
  playerVoice.onpointerdown = () => { playerVoice.textContent = '松开发送 · 演示'; };
  playerVoice.onpointercancel = playerVoice.onpointerleave = () => { playerVoice.textContent = '按住说话'; };
  playerVoice.onclick = () => {
    playerVoice.textContent = '按住说话';
    player.close();
    chat();
    window.setDJStatus('语音交互演示，可以在下方输入想听的音乐', 'listening');
  };
  const fitPlayer = () => {
    if (!player.open) return;
    const frame = phone.getBoundingClientRect();
    const scale = Math.min(frame.width / phone.offsetWidth,
      window.innerHeight / phone.offsetHeight);
    const height = phone.offsetHeight * scale;
    const top = Math.max(0, Math.min(frame.top, window.innerHeight - height));
    Object.assign(player.style, {
      top: top + 'px',
      left: frame.left + (frame.width - phone.offsetWidth * scale) / 2 + 'px',
      width: phone.offsetWidth + 'px',
      height: phone.offsetHeight + 'px',
      borderRadius: getComputedStyle(phone).borderRadius,
      transform: 'scale(' + scale + ')',
    });
  };
  window.addEventListener('resize', fitPlayer);
  player.onclose = () => clearInterval(playerTimer);
  const useStaticPlayer = document.querySelector('link[href^="assistant-only.css"]') !== null;
  if (useStaticPlayer) {
    player.classList.add('workspace-player-preview');
    player.removeAttribute('aria-labelledby');
    player.setAttribute('aria-label', '正在播放');
    player.innerHTML = `
      <img src="assets/figma/player-preview.png" alt="Crash Out · Tinashe">
      <button type="button" aria-label="收起播放器" autofocus></button>`;
    player.querySelector('button').onclick = () => player.close();
  }
  songInfo.onclick = () => {
    if (useStaticPlayer) {
      player.showModal();
      fitPlayer();
      return;
    }
    player.querySelector('time').textContent = new Intl.DateTimeFormat('zh-CN', {
      hour: '2-digit', minute: '2-digit', hour12: false,
    }).format(new Date());
    player.showModal();
    fitPlayer();
    activeLyric = -1;
    lyricLines.querySelector('[aria-current]')?.removeAttribute('aria-current');
    refreshPlayer();
    playerTimer = window.setInterval(refreshPlayer, 250);
  };
  dock.querySelector('.workspace-song-toggle').onclick = () => document.getElementById('cmpP').click();
  dock.querySelector('[data-open-library]').onclick = () => setPage('favorites');
  phone.addEventListener('click', event => {
    const button = event.target.closest('[data-setting]'); if (!button) return;
    const group = button.dataset.setting; const index = Number(button.dataset.settingIndex);
    const next = !settings[group][index];
    const previous = settings[group][index]; settings[group][index] = next;
    const feedback = button.closest('.workspace-panel').querySelector('.workspace-feedback');
    try {
      localStorage.setItem(key, JSON.stringify(settings));
      button.setAttribute('aria-checked', String(next));
      button.closest('article').classList.toggle('is-paused', !next);
      feedback.textContent = group === 'tasks' ? (next ? '这项任务已开启。' : '这项任务已暂停。') : (next ? '这条记忆已启用。' : '这条记忆已停用。');
    } catch { settings[group][index] = previous; feedback.textContent = '暂时无法保存，请重试。'; }
  });
  tasks.addEventListener('click', event => {
    const button = event.target.closest('[data-task-action]'); if (!button) return;
    setPage('chat');
    if (button.dataset.taskAction === 'prepare') window.djQueue.plan('commute');
    else window.openMusicScenes(3);
  });
  const preview = document.createElement('div');
  preview.className = 'voice-transcript-preview';
  preview.hidden = true;
  preview.innerHTML = '<small></small><span class="listening-meter" aria-hidden="true"></span>';
  const meter = preview.querySelector('.listening-meter');
  for (let i = 0; i < 8; i++) meter.append(document.createElement('span'));
  phone.append(preview);
  const glow = createListeningGlow(preview);
  const hint = preview.querySelector('small');
  let press = null;
  function startVoice(id, x, y) {
    if (press) return;
    const simulate = phone.matches('.assistant-only.chat');
    const showListening = simulate || phone.dataset.workspacePage === 'memory';
    press = { id, y, simulate, showListening, cancel: false, label: voice.textContent };
    voice.classList.add('is-holding');
    if (!showListening) {
      voice.textContent = '松开发送 · 演示';
      return;
    }
    phone.classList.add('voice-listening');
    preview.hidden = false;
    glow.start(x, y);
    hint.textContent = '松手发送，上滑取消';
  }
  function finishVoice(cancel = false) {
    if (!press) return;
    const current = press;
    press = null;
    if (current.showListening) glow.stop();
    phone.classList.remove('voice-listening');
    preview.hidden = true;
    preview.classList.remove('is-cancel');
    voice.classList.remove('is-holding');
    voice.textContent = current.label;
    if (cancel || current.cancel) return;
    if (current.simulate) {
      phone.querySelector('.assistant-favorites-sheet:not([hidden]) .assistant-sheet-close')?.click();
      const input = phone.querySelector('#ipt');
      input.value = '推荐几首适合傍晚散步的歌，节奏轻快一点。';
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      return;
    }
    const inPlaylist = !library.panel.hidden && library.panel.classList.contains('run-playlist-open');
    const handled = !voice.dispatchEvent(new Event('workspace-voice-release', { cancelable: true }));
    if (inPlaylist || handled) return;
    chat();
    if (!phone.classList.contains('assistant-only')) window.setDJStatus('语音交互演示，可以在下方输入想听的音乐', 'listening');
  }
  voice.onpointerdown = event => {
    if (press || event.button !== 0) return;
    voice.setPointerCapture(event.pointerId);
    startVoice(event.pointerId, event.clientX, event.clientY);
  };
  voice.onpointermove = event => {
    if (!press?.showListening || event.pointerId !== press.id) return;
    glow.move(event.clientX);
    press.cancel = press.y - event.clientY >= 48;
    preview.classList.toggle('is-cancel', press.cancel);
    hint.textContent = press.cancel ? '松手取消' : '松手发送，上滑取消';
  };
  voice.onpointerup = event => {
    if (press?.id === event.pointerId) finishVoice(press.showListening && press.y - event.clientY >= 48);
  };
  voice.onpointercancel = voice.onlostpointercapture = event => {
    if (press?.id === event.pointerId) finishVoice(true);
  };
  window.addEventListener('blur', () => finishVoice(true));
  voice.onkeydown = event => {
    if (event.key === 'Escape') finishVoice(true);
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) {
        const bounds = voice.getBoundingClientRect();
        startVoice('keyboard', bounds.left + bounds.width / 2, bounds.top + bounds.height / 2);
      }
    }
  };
  voice.onkeyup = event => {
    if (press?.id === 'keyboard' && (event.key === ' ' || event.key === 'Enter')) finishVoice();
  };
  const syncSong = () => {
    const song = SONGS[si]; dock.querySelector('.workspace-song-info img').src = song.img;
    dock.querySelector('.workspace-song').classList.toggle('is-playing', playing);
    dock.querySelector('b').textContent = song.t; dock.querySelector('small').textContent = song.a.split(' · ')[0];
    dock.querySelector('.workspace-song-toggle').innerHTML = (playing ? PAUSE : PLAY);
    dock.querySelector('.workspace-song-toggle').setAttribute('aria-label', playing ? '暂停音乐' : '播放音乐');
  };
  const syncMode = () => {
    phone.classList.toggle('workspace-enabled', phone.classList.contains('companion-version') && !phone.classList.contains('voice-version') && !phone.classList.contains('playlist-version'));
    if (phone.classList.contains('chat') && phone.dataset.workspacePage !== 'chat') setPage('chat', true);
  };
  new MutationObserver(syncSong).observe(document.getElementById('cmpT'), { childList: true });
  new MutationObserver(syncSong).observe(document.getElementById('cmpP'), { childList: true, attributes: true, attributeFilter: ['class'] });
  new MutationObserver(syncMode).observe(phone, { attributes: true, attributeFilter: ['class'] });
  phone.querySelectorAll('[data-setting]').forEach(button => button.closest('article').classList.toggle('is-paused', !settings[button.dataset.setting][Number(button.dataset.settingIndex)]));
  setPage('chat'); syncSong(); syncMode();
})();
