// Alternate home surface sharing the existing player and conversation state.
(() => {
  const optionalModules = new Map();
  const loadOptionalModule = source => {
    if (optionalModules.has(source)) return optionalModules.get(source);
    const task = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = source;
      script.async = false;
      script.dataset.optionalModule = source;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Unable to load ${source}`));
      document.body.append(script);
    });
    optionalModules.set(source, task);
    return task;
  };
  const versionModuleSources = version => version === 'voice'
      ? ['voice-aurora.js', 'voice-dock.js?v=75']
      : version === 'playlist'
        ? ['playlist-version.js?v=23']
        : null;
  const ensureVersionModules = version => {
    const sources = versionModuleSources(version);
    return sources && sources.reduce((chain, source) => chain.then(() => loadOptionalModule(source)), Promise.resolve());
  };
  const home = document.createElement('section');
  home.className = 'companion-home';
  home.setAttribute('aria-label', '主动陪伴首页');
  home.innerHTML = `<header class="companion-brand">YAXIN的DJ <span>音乐交给我，你只管听</span></header>
    <div class="companion-center"><button class="companion-character" type="button" aria-label="和YAXIN的DJ说话"></button>
    <p class="companion-greeting">Hi，我是PUPU</p><p class="companion-message"></p></div>
    <div class="companion-player"><button class="companion-track" type="button"></button><button class="companion-toggle" type="button" aria-label="播放或暂停"></button><button class="companion-next" type="button" aria-label="下一首">下一首</button></div>`;
  phone.append(home);
  const navigator = document.createElement('div'); navigator.className = 'orb-explorer';
  const character = home.querySelector('.companion-character'); character.before(navigator); navigator.append(character);
  const appearances = [
    ['note', '元宝', 'figma-sidebar/mascot.png'],
    ['penguin', 'PUPU', 'companion-penguin.png'],
    ['singer', 'Haluu', 'companion-singer.png'],
    ['cloud', '懒懒', 'yaxin-green-cloud-states.avif'],
  ];
  const picker = document.createElement('section');
  picker.className = 'companion-picker';
  picker.id = 'companion-picker';
  picker.hidden = true;
  picker.setAttribute('aria-labelledby', 'companion-picker-title');
  picker.innerHTML = `
    <header><h3 id="companion-picker-title">选择陪伴形象</h3><button aria-label="关闭">×</button></header>
    <div class="companion-options">${appearances.map(([id, name, file]) =>
      `<button value="${id}" aria-pressed="false"><span class="appearance-${id}" style="background-image:url('assets/${file}')"></span>${name}${id === 'cloud' ? '<small class="companion-custom-badge">自定义</small>' : ''}</button>`
    ).join('')}</div>
    <div class="companion-upload"><b aria-hidden="true">＋</b> 上传自定义 IP 角色 <small>示意</small></div>`;
  const changeAppearance = document.createElement('button');
  changeAppearance.type = 'button';
  changeAppearance.className = 'companion-change';
  changeAppearance.innerHTML = '<img src="assets/companion-picker.svg" alt="">';
  changeAppearance.setAttribute('aria-label', '更换形象');
  changeAppearance.setAttribute('aria-controls', picker.id);
  changeAppearance.setAttribute('aria-expanded', 'false');
  home.querySelector('.companion-brand').prepend(changeAppearance);
  home.append(picker);
  const applyAppearance = id => {
    const appearance = appearances.find(([key]) => key === id) ?? appearances.find(([key]) => key === 'penguin');
    const [key, name, file] = appearance;
    phone.dataset.appearanceImage = 'assets/' + file;
    phone.dataset.appearance = key;
    phone.dataset.characterName = name;
    home.querySelector('.companion-greeting').textContent = `Hi，我是${name}`;
    character.classList.toggle('custom-appearance', key !== 'cloud');
    phone.style.setProperty('--companion-art', key === 'cloud' ? '' : `url('assets/${file}')`);
    phone.style.setProperty('--assistant-avatar-art', key === 'cloud' ? 'var(--companion-sprite)' : `url('assets/${file}')`);
    phone.style.setProperty('--assistant-avatar-size', key === 'cloud' ? '200% 200%' : 'contain');
    document.querySelector('.chat-identity-avatar').setAttribute('aria-label', name);
    picker.querySelectorAll('.companion-options button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.value === key));
    });
  };
  const appearanceStorageKey = 'dj-pure-ai-companion-appearance';
  let savedAppearance;
  try { savedAppearance = localStorage.getItem(appearanceStorageKey); } catch {}
  applyAppearance(savedAppearance || 'note');
  const pickerBackdrop = document.createElement('div');
  pickerBackdrop.className = 'companion-picker-backdrop';
  pickerBackdrop.hidden = true;
  pickerBackdrop.onclick = () => setPickerOpen(false);
  let pickerTrigger = changeAppearance;
  const setPickerOpen = (open, trigger = pickerTrigger) => {
    pickerTrigger = trigger;
    if (phone.classList.contains('workspace-enabled')) {
      picker.before(pickerBackdrop);
      pickerBackdrop.hidden = !open;
    }
    picker.hidden = !open;
    pickerTrigger.setAttribute('aria-expanded', String(open));
    if (open) picker.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    else pickerTrigger.focus({ preventScroll: true });
  };
  changeAppearance.onclick = () => setPickerOpen(picker.hidden, changeAppearance);
  phone.addEventListener('click', event => {
    const avatarTrigger = event.target.closest('.chat-identity-avatar-badge');
    if (avatarTrigger) setPickerOpen(picker.hidden, avatarTrigger);
  });
  picker.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.value) {
      applyAppearance(button.value);
      try { localStorage.setItem(appearanceStorageKey, button.value); } catch {}
    }
    setPickerOpen(false);
  };
  picker.onkeydown = event => {
    if (event.key === 'Escape') setPickerOpen(false);
  };

  const directions = [['energy','更有劲','接一点推进感'],['calm','轻一点','给耳朵留点空白'],['familiar','熟悉一点','回到你常听的'],['fresh','新鲜一点','沿着口味往外走']];
  directions.forEach(([key,label,hint]) => {
    const button = document.createElement('button'); button.className = `orb-direction direction-${key}`; button.type='button'; button.dataset.direction=key;
    button.setAttribute('aria-pressed','false'); button.innerHTML=`<b>${label}</b><small>${hint}</small>`; navigator.append(button);
  });
  const switcher = document.createElement('div'); switcher.className = 'version-switcher';
  switcher.setAttribute('role', 'group'); switcher.setAttribute('aria-label', '切换体验版本');
  switcher.innerHTML = '<span>体验版本</span><button type="button" data-version="companion" aria-pressed="false">对话版</button><button type="button" data-version="playlist" aria-pressed="false">歌单版</button><button type="button" data-version="voice" aria-pressed="false">语音版</button><button type="button" data-version="player" aria-pressed="true">场控版</button>';
  document.body.append(switcher);
  const versionToggle = document.createElement('button');
  versionToggle.type = 'button';
  versionToggle.className = 'version-toggle';
  versionToggle.textContent = '体验';
  versionToggle.setAttribute('aria-expanded', 'false');
  switcher.prepend(versionToggle);
  const setSwitcherOpen = open => {
    switcher.classList.toggle('is-expanded', open);
    versionToggle.setAttribute('aria-expanded', String(open));
  };
  versionToggle.addEventListener('click', event => {
    event.stopPropagation();
    setSwitcherOpen(!switcher.classList.contains('is-expanded'));
  });
  const notes = document.createElement('aside'); notes.className = 'version-notes';
  notes.setAttribute('aria-label', '三种方案的特点');
  notes.innerHTML = `
    <section data-note="player"><h3>场控版</h3><b>每个行为，都是懂你的线索</b><ol><li><strong>偏好调节</strong>拖动坐标，调节安静 / 燃、熟悉 / 新鲜，AI 回应并调整选歌方向。</li><li><strong>可解释的队列</strong>说明为什么选这些歌、如何按场景编排，不只给一串歌名。</li><li><strong>排序也能被理解</strong>拖动后主动分析意图、预测下一步偏好，并尊重你的新顺序。</li></ol><small>适合：想主动掌控选歌的人</small></section>
    <section data-note="companion"><h3>对话版</h3><b>你没开口，音乐消息先到</b><p>围绕演出、新专、收藏、听歌习惯、晨跑和里程碑，主动发起对话，用卡片承接服务。</p></section>
    <section data-note="voice"><h3>语音版</h3><b>开口说感觉，看见音乐被找到</b><ol><li><strong>点球开聊，声音可见</strong>点击粒子球说出需求，底部光晕随收音起伏；少量字幕配合语音回应。</li><li><strong>四个方向，顺着感觉找</strong>更有劲、轻一点、熟悉、新鲜，点选或说话调整后续队列，不打断当前歌曲。</li><li><strong>专辑浮现，推荐有依据</strong>筛选结果在球上展开，聚焦推荐专辑；用一句话说明为什么选它，点击封面即可播放。</li></ol><small>适合：不想打字、想边听边探索的人</small></section>
    <footer>交互概念演示 · 音乐、画像和回复含模拟数据</footer>`;
  document.body.append(notes);
  notes.prepend(switcher);
  const prompts = document.createElement('div');
  prompts.className = 'scene-prompts';
  prompts.setAttribute('role', 'group'); prompts.setAttribute('aria-label', '模拟用户场景');
  const promptTitle = document.createElement('p'); promptTitle.textContent = '模拟用户场景 · 触发主动消息'; prompts.append(promptTitle);
  window.musicScenarios.map((scenario, index) => [scenario.entryLabel || scenario.title, index]).forEach(([label, scene]) => {
    const button = document.createElement('button'); button.type = 'button'; button.textContent = label;
    button.onclick = () => window.triggerMusicScene(scene);
    prompts.append(button);
  });
  notes.querySelector('[data-note="companion"]').append(prompts);
  ['player', 'voice'].forEach(version => {
    const copy = prompts.cloneNode(true);
    const scenes = window.musicScenarios.map((_, index) => index);
    copy.querySelectorAll('button').forEach((button, i) => { button.onclick = () => window.triggerMusicScene(scenes[i]); });
    notes.querySelector(`[data-note="${version}"]`).append(copy);
  });
  const legacy = document.createElement('button');
  legacy.type = 'button';
  legacy.className = 'voice-legacy-toggle morph-preview';
  const stage = document.getElementById('stage');
  const assistant = stage.querySelector('.top');
  const tuning = stage.querySelector('.tune');
  const brand = assistant.querySelector('.brand');
  const search = assistant.querySelector('.ib');
  const playerHeader = document.createElement('div');
  playerHeader.className = 'top player-header';
  const chatPanel = document.getElementById('chatp');
  const composer = phone.querySelector('.dock');
  const syncLegacy = () => {
    const voice = phone.classList.contains('voice-version');
    const player = !phone.classList.contains('companion-version');
    const oldPlayer = phone.classList.contains('player-legacy');
    legacy.hidden = !voice && !player;
    const enabled = voice ? phone.classList.contains('voice-directions-visible') : oldPlayer;
    legacy.textContent = enabled ? '回精简版' : '回旧版';
    legacy.setAttribute('aria-pressed', String(enabled));
    const compactPlayer = player && !oldPlayer;
    tuning.hidden = compactPlayer;
    if (compactPlayer) {
      if (stage.lastElementChild !== assistant) stage.append(assistant);
      if (chatPanel.parentElement !== assistant) assistant.append(chatPanel);
      if (!playerHeader.parentElement) {
        playerHeader.append(brand, search);
        stage.prepend(playerHeader);
      }
    } else {
      if (playerHeader.parentElement) {
        assistant.prepend(brand, search);
        playerHeader.remove();
      }
      if (stage.firstElementChild !== assistant) stage.prepend(assistant);
      if (chatPanel.parentElement !== phone) composer.before(chatPanel);
    }
  };
  legacy.onclick = () => {
    phone.classList.toggle(phone.classList.contains('voice-version') ? 'voice-directions-visible' : 'player-legacy');
    syncLegacy();
  };
  document.body.append(legacy);
  const voiceDock = document.createElement('div'); voiceDock.className = 'voice-dock';
  voiceDock.innerHTML = '<button type="button" class="voice-start">点击开始语音对话</button><small>浏览器语音能力 · 点击后申请麦克风权限</small>';
  phone.append(voiceDock);
  let recognition;
  const text = home.querySelector('.companion-message');
  let timer, quiet = false, lastTrack = si;
  const quietControl = document.createElement('button');
  quietControl.className = 'companion-quiet'; quietControl.type = 'button';
  quietControl.textContent = '安静陪我'; quietControl.setAttribute('aria-pressed', 'false');
  home.querySelector('.companion-brand').append(quietControl);
  const quietPosition = new MutationObserver(() => {
    const container = phone.classList.contains('voice-version')
      ? home.querySelector('.companion-brand')
      : home.querySelector('.companion-center');
    if (quietControl.parentElement !== container) container.append(quietControl);
  });
  quietPosition.observe(phone, { attributes: true, attributeFilter: ['class'] });
  const available = () => phone.classList.contains('companion-version') && !phone.classList.contains('playlist-version') && !phone.classList.contains('chat') && (!phone.dataset.workspacePage || phone.dataset.workspacePage === 'chat') && !document.hidden && !recognition && !ipt.value.trim() && document.activeElement !== ipt;
  const say = message => {
    message = message.replace(/([。！？!?])[。.!！?？]+/g, '$1');
    text.removeAttribute('role'); text.removeAttribute('tabindex'); text.removeAttribute('aria-label');
    clearTimeout(timer);
    if (phone.classList.contains('voice-version')) {
      message = message.match(/[^。！？\n]+[。！？]?/)?.[0]?.trim() || '';
      if (message && !/[。！？.!?]$/.test(message)) message += '。';
    }
    let cursor = 0; const letters = Array.from(message);
    const tick = () => {
      text.textContent = matchMedia('(prefers-reduced-motion: reduce)').matches ? message : letters.slice(0, ++cursor).join('');
      if (text.textContent !== message) timer = setTimeout(tick, 36);
    }; tick();
  };
  // Recommendation copy follows the prototype's displayed context, not live weather data.
  const recommendation = () => {
    const context = document.getElementById('ctx').textContent;
    const hour = Number(context.match(/(\d{1,2}):\d{2}/)?.[1] ?? new Date().getHours());
    const time = hour < 6 ? '夜已经很深了' : hour < 11 ? '新的一天刚开始' : hour < 14 ? '忙到午间了' : hour < 18 ? '午后的步子可以松一点' : hour < 21 ? '一天的忙碌慢慢收尾了' : '夜色慢慢深了';
    const weather = /小雨/.test(context) ? '窗外还飘着小雨' : /雨/.test(context) ? '外面正下着雨' : /晴/.test(context) ? '天色晴朗' : /阴|多云/.test(context) ? '天空有些云' : '';
    const scene = /跑步|运动/.test(context) ? '把自己的节奏找回来' : /下班|通勤|车载|开车|路上/.test(context) ? '这段路，让音乐陪着你' : '给自己留一点听歌的时间';
    const reasons = {
      '太阳之子': '让《太阳之子》亮一点的节奏，替你添一点精神。',
      '晴天': '放一首《晴天》，让熟悉的吉他给心里留一点晴朗。',
      'Save Your Tears': '《Save Your Tears》的律动刚刚好，陪你把今天慢慢放下。',
      'Golden': '用《Golden》明亮的副歌，给这一刻添一点光。',
      'petal': '让《petal》轻一点的声音，陪你把心慢慢安放。',
      'Starboy': '让《Starboy》利落的鼓点，陪你找回一点自己的节奏。',
      '遇见': '放一首《遇见》，让温柔的人声陪你慢慢走。',
      'Less Than Zero': '《Less Than Zero》的律动不会太急，陪你把思绪慢慢松开。',
      '简单爱': '听一首《简单爱》，熟悉的旋律里，心情也能轻一点。'
    };
    return `${time}${weather ? '，' + weather : ''}，${scene}。\n${reasons[SONGS[si].t] || `让《${SONGS[si].t}》陪你接住此刻的心情。`}`;
  };
  const nextMessage = () => {
    if (phone.classList.contains('voice-version')) { explain(); return; }
    say(recommendation());
  };
  const explain = () => say(`选《${SONGS[si].t}》，因为${SONGS[si].w}。`);
  const voiceActions = document.createElement('div'); voiceActions.className = 'voice-scene-actions'; voiceActions.hidden = true; text.after(voiceActions);
  let pendingScene = null;
  const clearScene = () => { voiceActions.hidden = true; pendingScene = null; document.getElementById('whisper').onclick = openChat; };
  window.triggerMusicScene = scene => {
    clearScene();
    if (!phone.classList.contains('voice-version') && phone.classList.contains('companion-version')) { window.openMusicScenes(scene); return; }
    closeChat();
    const info = window.musicSceneDetails(scene);
    const button = (label, onClick) => { const el = document.createElement('button'); el.type = 'button'; el.textContent = label; el.onclick = onClick; return el; };
    if (phone.classList.contains('voice-version')) {
      pendingScene = scene;
      say(info.message);
      window.voiceMorph?.setPhase('idle');
      voiceActions.replaceChildren(button(info.action, () => {
        const receipt = window.confirmMusicScene(scene); voiceActions.hidden = true; pendingScene = null;
        say(receipt); if (window.musicScenarios[scene].kind === 'run') window.voiceMorph?.setPhase('thinking');
      }), button('先继续听', () => { clearScene(); say('好，音乐继续，想聊时点球告诉我。'); }));
      voiceActions.hidden = false;
    } else {
      whisper(info.message);
      document.getElementById('whisper').onclick = () => { document.getElementById('whisper').onclick = openChat; window.openMusicScenes(scene); };
    }
  };
  const explore = direction => {
    const next = window.djQueue.explore(direction);
    window.voiceMorph?.setPhase('thinking');
    navigator.querySelectorAll('[data-direction]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.direction===direction)));
    const replies={energy:'后面加一点推进感',calm:'后面收轻一点',familiar:'后面先接熟悉的旋律',fresh:'沿着你的口味换点新声音'};
    say(`${replies[direction]}，下一首接《${next}》。`);
  };
  navigator.addEventListener('click',event=>{const button=event.target.closest('[data-direction]');if(button)explore(button.dataset.direction);});
  const sync = () => {
    home.querySelector('.companion-track').textContent = `${SONGS[si].t} · ${SONGS[si].a}`;
    home.querySelector('.companion-toggle').textContent = playing ? '暂停' : '播放';
    if (lastTrack !== si) {
      lastTrack = si;
      if (!quiet && pendingScene === null) { if(phone.classList.contains('voice-version')) { if (available()) explain(); } else nextMessage(); }
    }
  };
  const applyVersion = version => {
    phone.classList.toggle('playlist-version', version === 'playlist');
    window.closePlaylistHandoff?.();
    clearScene();
    recognition?.abort();
    closeChat(); phone.classList.toggle('companion-version', version !== 'player');
    phone.classList.toggle('voice-version', version === 'voice');
    syncLegacy();
    switcher.querySelectorAll('[data-version]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.version === version)));
    notes.querySelectorAll('[data-note]').forEach(section => {
      section.classList.toggle('is-current', section.dataset.note === version);
      section.hidden = section.dataset.note !== version;
      if (section.dataset.note === version) section.setAttribute('aria-current', 'true'); else section.removeAttribute('aria-current');
    });
    if (version === 'companion') { sync(); nextMessage(); }
    if (version === 'voice') { sync(); explain(); }
  };
  const setVersion = version => {
    const modules = ensureVersionModules(version);
    if (!modules) { applyVersion(version); return Promise.resolve(true); }
    return modules.then(() => { applyVersion(version); return true; }).catch(error => {
      versionModuleSources(version)?.forEach(source => optionalModules.delete(source));
      console.warn(`The ${version} experience could not be loaded.`, error);
      return false;
    });
  };
  switcher.addEventListener('click', async event => {
    const button = event.target.closest('[data-version]');
    if (!button) return;
    if (button.disabled) return;
    button.disabled = true;
    setSwitcherOpen(false);
    const changed = await setVersion(button.dataset.version);
    button.disabled = false;
    if (!changed) setSwitcherOpen(true);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && switcher.classList.contains('is-expanded')) {
      setSwitcherOpen(false);
      versionToggle.focus();
    }
  });
  const talk = () => { if (phone.classList.contains('voice-version')) { voiceDock.querySelector('button').click(); return; } openChat(); };
  home.querySelector('.companion-character').onclick = talk;
  home.querySelector('.companion-quiet').onclick = event => {
    quiet = !quiet;
    event.currentTarget.setAttribute('aria-pressed', String(quiet));
    event.currentTarget.textContent = quiet ? '恢复主动说话' : '安静陪我';
    say(quiet ? '好，我少说一点，音乐继续。\n想聊时，我就在这里。' : '我回来了，继续替你照顾音乐。\n不用做选择，跟着听就好。');
  };
  home.querySelector('.companion-track').onclick = talk;
  voiceDock.querySelector('button').onclick = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) { say('当前浏览器不支持语音识别，请用 Chrome 或 Edge 体验。'); return; }
    if (recognition) { recognition.stop(); return; }
    const receiver = new Recognition(); recognition = receiver;
    receiver.lang = 'zh-CN'; receiver.interimResults = false;
    const button = voiceDock.querySelector('button');
    receiver.onstart = () => { window.voiceGlow?.start(); window.voiceMorph?.setPhase('listening'); button.textContent = '正在听，点击结束'; text.textContent = '你说，我在听。'; };
    receiver.onresult = event => {
      window.voiceMorph?.setPhase('thinking');
      const intent = event.results[0][0].transcript;
      if (pendingScene !== null && /不用|稍后|不要|先继续听|算了/.test(intent)) { clearScene(); say('好，音乐继续。'); return; }
      if (pendingScene !== null && /好的|可以|确认|安排|开始|预约|整理|好|行/.test(intent)) {
        const receipt = window.confirmMusicScene(pendingScene); clearScene(); say(receipt); return;
      }
      if (/有劲|提神|燃一点|动感/.test(intent)) explore('energy');
      else if (/轻一点|安静|舒缓|柔和/.test(intent)) explore('calm');
      else if (/熟悉|常听|老歌/.test(intent)) explore('familiar');
      else if (/新鲜|新歌|没听过/.test(intent)) explore('fresh');
      else if (/为什么|推荐理由/.test(intent)) explain();
      else if (/下一首|换一首/.test(intent)) { go(1); sync(); explain(); }
      else if (/暂停|停一下/.test(intent)) { playing = false; syncPlay(); say('好，音乐先停一下。'); }
      else if (/继续|播放/.test(intent)) { playing = true; syncPlay(); say('好，接着听。'); }
      else if (/跑步|运动/.test(intent)) { window.djQueue.plan('run', false); say('跑步音乐准备好了，先稳住，再进入状态。'); }
      else say('我听到了，先陪你听点熟悉的旋律。');
    };
    receiver.onerror = event => { window.voiceMorph?.setPhase('idle'); text.textContent = event.error === 'not-allowed' ? '麦克风未授权，点球可再试。' : '这次没听清，点球再说一次。'; };
    receiver.onend = () => { window.voiceGlow?.stop(); recognition = null; button.textContent = '点击和我说话'; if(phone.dataset.voicePhase==='listening')window.voiceMorph?.setPhase('idle'); };
    try { receiver.start(); } catch { recognition = null; text.textContent = '语音暂不可用，请稍后重试。'; }
  };
  home.querySelector('.companion-toggle').onclick = () => { playing = !playing; syncPlay(); sync(); };
  home.querySelector('.companion-next').onclick = () => { go(1); sync(); if (!quiet) say('收到，这首先略过。\n换个声音，不打断你的心情。'); };
  new MutationObserver(sync).observe(document.getElementById('sT'), { childList: true, subtree: true });
  new MutationObserver(sync).observe(document.getElementById('bPlay'), { childList: true, subtree: true });
  new MutationObserver(() => { if (available() && !quiet && pendingScene === null) nextMessage(); }).observe(document.getElementById('ctx'), { childList: true, subtree: true, characterData: true });
  new MutationObserver(() => { if (available() && !quiet && pendingScene === null) nextMessage(); }).observe(phone, { attributes: true, attributeFilter: ['class'] });
  sync();
  setVersion('companion');
  // Keep the current recommendation steady until its song or context changes.
})();
