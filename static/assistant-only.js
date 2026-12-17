(() => {
  const phone = document.querySelector('.phone');
  const header = phone?.querySelector('.workspace-header');
  const tabList = header?.querySelector('[role="tablist"]');
  if (!phone || !header || !tabList) return;

  const icon = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  phone.classList.add('assistant-only');
  phone.dataset.compareVersion = 'new';
  tabList.querySelector('[data-workspace-tab="chat"]').textContent = '主对话';
  tabList.querySelector('[data-workspace-tab="tasks"]').textContent = '空间';
  tabList.setAttribute('aria-hidden', 'true');
  phone.querySelector('.workspace-song-info')?.setAttribute('aria-label', '打开正在播放');

  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'assistant-header-button assistant-back';
  back.setAttribute('aria-label', '返回');
  back.innerHTML = icon('<path d="m15 18-6-6 6-6"/>');

  const menuToggle = document.createElement('button');
  menuToggle.type = 'button';
  menuToggle.className = 'assistant-header-button assistant-menu-toggle';
  menuToggle.setAttribute('aria-label', '打开导航侧栏');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-controls', 'assistant-sidebar');
  menuToggle.innerHTML = icon('<path d="M4 6h16M4 12h16M4 18h16"/>');
  const memoryTitle = phone.querySelector(".figma-memory-heading h1");
  memoryTitle.parentElement.remove();
  memoryTitle.className = "assistant-memory-title";
  header.replaceChildren(back, memoryTitle, menuToggle, tabList);

  const sidebarBackdrop = document.createElement('button');
  sidebarBackdrop.type = 'button';
  sidebarBackdrop.className = 'assistant-sidebar-backdrop';
  sidebarBackdrop.setAttribute('aria-label', '关闭导航侧栏');

  const mascotSrc = 'assets/figma-sidebar/mascot.png';
  const sidebar = document.createElement('aside');
  sidebar.id = 'assistant-sidebar';
  sidebar.className = 'assistant-sidebar';
  sidebar.setAttribute('aria-label', '助手导航');
  sidebar.setAttribute('aria-hidden', 'true');
  sidebar.inert = true;
  sidebar.innerHTML = `
    <header class="assistant-sidebar-header">
      <button type="button" class="assistant-new-session" data-new-session>
        <span class="assistant-new-session-surface" aria-hidden="true"><img src="assets/figma-sidebar/new-session-bg.svg" alt=""></span>
        <span class="assistant-new-session-content"><img src="assets/figma-sidebar/plus.svg" alt=""><span>发起新会话</span></span>
      </button>
      <button type="button" class="assistant-settings-button" aria-label="设置（演示入口）" title="设置">
        <img class="assistant-settings-outline" src="assets/figma-sidebar/settings-outline.svg" alt="">
        <img class="assistant-settings-center" src="assets/figma-sidebar/settings-center.svg" alt="">
      </button>
    </header>
    <div class="assistant-sidebar-scroll">
      <nav class="assistant-sidebar-primary" aria-label="主要功能">
        <button type="button" class="assistant-sidebar-row is-current" data-sidebar-page="chat" aria-current="page">
          <span class="assistant-sidebar-active-background" aria-hidden="true"><img src="assets/figma-sidebar/active-row.svg" alt=""></span>
          <span class="assistant-sidebar-avatar"><img src="${mascotSrc}" alt=""></span><span>主对话</span>
        </button>
        <button type="button" class="assistant-sidebar-row" data-open-command-plaza>
          <span class="assistant-sidebar-icon assistant-command-icon"><img src="assets/figma-sidebar/newui-commands-ref.png" alt=""></span><span>指令广场</span>
        </button>
        <button type="button" class="assistant-sidebar-row" data-sidebar-page="memory">
          <span class="assistant-sidebar-icon"><img src="assets/figma-sidebar/newui-memory-ref.png" alt=""></span><span>记忆</span>
        </button>
      </nav>
      <section class="assistant-sidebar-section" aria-labelledby="assistant-spaces-title">
        <h2 id="assistant-spaces-title">空间</h2>
        <div class="assistant-space-list">
          <button type="button" class="assistant-sidebar-row assistant-space-row" data-space-action="kpop"><span class="assistant-space-icon"><img src="assets/figma-sidebar/space-kpop.png" alt=""></span><span>KPOP歌曲监控</span></button>
          <button type="button" class="assistant-sidebar-row assistant-space-row" data-space-action="jay-chou"><span class="assistant-space-icon"><img src="assets/figma-sidebar/space-jay-chou.png" alt=""></span><span>JAY CHOU 的音乐世界</span></button>
          <button type="button" class="assistant-sidebar-row assistant-space-row" data-space-action="fortune"><span class="assistant-space-icon"><img src="assets/figma-sidebar/space-fortune.png" alt=""></span><span>每日音乐运势</span></button>
          <button type="button" class="assistant-sidebar-row assistant-space-row" data-space-action="yearbook"><span class="assistant-space-icon"><img src="assets/figma-sidebar/space-yearbook.png" alt=""></span><span>音乐旅记</span></button>
        </div>
        <button type="button" class="assistant-sidebar-row assistant-create-space-trigger" data-create-space><span class="assistant-new-folder-icon"><img src="assets/figma-sidebar/newui-create-ref.png" alt=""></span><span>创建新空间</span><small class="space-offer">限免</small></button>
      </section>
      <section class="assistant-sidebar-section assistant-thread-section" aria-labelledby="assistant-threads-title">
        <h2 id="assistant-threads-title">独立对话</h2>
        <div class="assistant-thread-list">
          <button type="button" class="assistant-thread-row" data-thread-prompt="帮我制作一个香蕉播放器">制作香蕉播放器</button>
          <button type="button" class="assistant-thread-row" data-thread-prompt="帮我整理我的收藏夹">整理我的收藏夹</button>
          <button type="button" class="assistant-thread-row" data-thread-prompt="根据提供的资料，周杰伦与蔡依林合作过哪些歌曲？">根据提供的资料，周杰伦与蔡依林…</button>
        </div>
      </section>
      <p class="assistant-sidebar-status" role="status" aria-live="polite"></p>
    </div>`;

  const commandView = document.createElement('section');
  commandView.className = 'assistant-command-view';
  commandView.hidden = true;
  commandView.setAttribute('aria-label', '指令广场');
  commandView.innerHTML = `
    <img src="assets/figma/command-plaza-preview.png" alt="指令广场推荐卡片">
    <button type="button" class="assistant-command-back" aria-label="返回主对话"></button>`;

  const quickbar = document.createElement('nav');
  quickbar.className = 'assistant-quickbar';
  quickbar.setAttribute('aria-label', '快捷指令');
  quickbar.innerHTML = `
    <button type="button" class="assistant-quick-chip" data-prompt="不想选，给我放点适合现在听的歌" data-thinking-message="正在挑歌">♫ 随便听听</button>
    <button type="button" class="assistant-quick-chip" data-prompt="最近有什么音乐圈内热点？" data-thinking-message="整理热点">🔥 圈内热点</button>
    <button type="button" class="assistant-quick-chip" data-humming-toggle aria-expanded="false" aria-controls="assistant-favorites-sheet">🎤哼唱识曲</button>
    <button type="button" class="assistant-quick-chip" data-favorites-toggle aria-expanded="false" aria-controls="assistant-favorites-sheet">💗 我喜欢</button>
    <button type="button" class="assistant-quick-chip" data-prompt="测测今日音乐运势" data-thinking-message="准备音签">🔮 运势解析</button>`;

  const sheet = document.createElement('section');
  sheet.id = 'assistant-favorites-sheet';
  sheet.className = 'assistant-favorites-sheet';
  sheet.hidden = true;
  sheet.setAttribute('aria-labelledby', 'assistant-favorites-title');
  sheet.innerHTML = `
    <div class="assistant-favorites-cards">
      <button type="button" data-prompt="接着播放我喜欢的《APT.》">
        <span class="assistant-favorites-cover"><img src="assets/figma/favorites-apt.png" alt=""></span>
        <span>继续播放<small>APT–ROSÉ</small></span>
      </button>
      <button type="button" data-prompt="开启心动模式，播放 G-DRAGON 的《POWER》">
        <span class="assistant-favorites-cover"><img src="assets/figma/favorites-heart.png" alt=""></span>
        <span>心动模式<small>Black–G-DRAGON</small></span>
      </button>
    </div>
    <header class="assistant-favorites-heading">
      <h2 id="assistant-favorites-title">💗我喜欢</h2>
      <button type="button" class="assistant-sheet-close" aria-label="收起快捷指令"><img src="assets/figma/quick-sheet-close.svg" alt=""></button>
    </header>
    <button type="button" class="assistant-favorites-keyboard" aria-label="切换键盘输入"><img src="assets/figma/favorites-keyboard.svg" alt=""></button>
    <form class="assistant-favorites-input" hidden>
      <input aria-label="想听什么" placeholder="想听什么？" required>
      <button type="submit">发送</button>
    </form>`;
  const favoritesInput = sheet.querySelector('form');
  sheet.querySelectorAll('[data-prompt]').forEach(card => {
    card.addEventListener('click', () => sendPrompt(card.dataset.prompt));
  });
  const voiceButton = phone.querySelector(':scope > .workspace-voice');
  const keyboard = sheet.querySelector('.assistant-favorites-keyboard');
  const voiceTools = document.createElement('div');
  voiceTools.className = 'assistant-voice-tools';
  const camera = document.createElement('button');
  camera.type = 'button';
  camera.className = 'assistant-camera';
  camera.disabled = true;
  camera.setAttribute('aria-label', '拍照（仅示意）');
  voiceTools.append(keyboard, camera, favoritesInput);
  keyboard.onclick = () => {
    favoritesInput.hidden = false;
    favoritesInput.querySelector('input').focus();
  };
  favoritesInput.onsubmit = event => {
    event.preventDefault();
    const prompt = favoritesInput.querySelector('input').value.trim();
    if (!prompt) return;
    if (phone.dataset.workspacePage === 'memory') {
      favoritesInput.reset();
      favoritesInput.hidden = true;
      phone.querySelector(':scope > .workspace-voice:not(.collection-group-voice)').dispatchEvent(
        new CustomEvent('workspace-voice-release', { cancelable: true, detail: { text: prompt } })
      );
      return;
    }
    sendPrompt(prompt);
  };

  const historyReplies = [
    '可以做一个香蕉造型的播放器：香蕉果肉当进度条，点上方播放键开始，左右两侧用来切歌。',
    '可以按「常听」「待听」「想分享」分三组。先把最近常听的歌放到前面，重复收藏留一份。',
    '可以先把资料中的合作按共同演唱、作词和作曲分组，再逐条核对署名。请把资料贴上来。',
  ];
  const historyItems = [...sidebar.querySelectorAll('[data-thread-prompt]')];
  const conversationStates = new Map();
  let activeThread = null;
  const switchConversation = thread => {
    if (activeThread === thread) return true;
    if (activeReplyGenerations || quickReplyPending) return false;
    conversationStates.set(activeThread, {
      messages: [...stream.childNodes],
      style: stream.style.cssText,
      scrollTop: cs.scrollTop,
      anchor: replyStart,
    });
    activeThread = thread;
    syncBack();
    const saved = conversationStates.get(thread);
    stream.replaceChildren(...(saved?.messages ?? []));
    stream.style.cssText = saved?.style ?? '';
    replyStart = saved?.anchor ?? null;
    if (!saved && thread) {
      addMe(thread.dataset.threadPrompt);
      const reply = document.createElement('div');
      reply.className = 'msg ai';
      reply.innerHTML = '<div class="orb sm"></div><div class="body"><div class="txt"></div></div>';
      reply.querySelector('.txt').textContent = historyReplies[historyItems.indexOf(thread)];
      stream.append(reply);
    }
    cs.scrollTop = saved?.scrollTop ?? 0;
    updateReplyViewport();
    back.setAttribute('aria-label', thread ? '返回主对话' : '返回');
    return true;
  };
  window.handleIndependentConversation = text => {
    if (!activeThread) return null;
    if (activeReplyGenerations) return Promise.resolve();
    addMe(text);
    return ai('我可以沿着这条对话继续。你想具体展开哪一部分？');
  };


  phone.append(sidebarBackdrop, sidebar, commandView, quickbar, sheet, voiceTools);

  const closeSidebar = (restoreFocus = false) => {
    phone.classList.remove('assistant-sidebar-open');
    sidebar.inert = true;
    sidebar.setAttribute('aria-hidden', 'true');
    sidebarBackdrop.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', '打开导航侧栏');
    if (restoreFocus) menuToggle.focus({ preventScroll: true });
  };
  const openSidebar = () => {
    sidebarBackdrop.hidden = false;
    sidebar.inert = false;
    sidebar.setAttribute('aria-hidden', 'false');
    phone.classList.add('assistant-sidebar-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', '关闭导航侧栏');
    sidebar.querySelector('.assistant-new-session').focus({ preventScroll: true });
  };
  const closeSheet = () => {
    sheet.hidden = true;
    favoritesInput.hidden = true;
    favoritesInput.reset();
    const composer = phone.querySelector(':scope > .workspace-voice');
    if (composer) composer.textContent = '按住和我说话';
    phone.classList.remove('quick-sheet-open');
    quickbar.querySelectorAll('[data-favorites-toggle], [data-humming-toggle]').forEach(toggle => toggle.setAttribute('aria-expanded', 'false'));
  };
  const openSheet = toggle => {
    const humming = toggle.hasAttribute('data-humming-toggle');
    sheet.querySelector('.assistant-favorites-cards').hidden = humming;
    sheet.querySelector('h2').textContent = humming ? '🎤哼唱识曲' : '💗我喜欢';
    sheet.hidden = false;
    const composer = phone.querySelector(':scope > .workspace-voice');
    if (composer) composer.textContent = '按住和我说话';
    phone.classList.add('quick-sheet-open');
    toggle.setAttribute('aria-expanded', 'true');
    sheet.querySelector('.assistant-sheet-close').focus({ preventScroll: true });
  };
  const sendPrompt = prompt => {
    commandView.hidden = true;
    closeSidebar();
    closeSheet();
    const input = phone.querySelector('#ipt');
    if (!input) return;
    input.value = prompt;
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  };
  const openPage = page => {
    commandView.hidden = true;
    tabList.querySelector(`[data-workspace-tab="${page}"]`)?.click();
    sidebar.querySelectorAll('[data-sidebar-page]').forEach(item => {
      const active = item.dataset.sidebarPage === page;
      item.classList.toggle('is-current', active);
      if (active) item.setAttribute('aria-current', 'page'); else item.removeAttribute('aria-current');
    });
  };
  const openTask = selector => {
    closeSidebar();
    openPage('chat');
    phone.querySelector(selector)?.click();
    const details = phone.querySelector('.scheduled-space[open]');
    details?.querySelector('.weeknd-space-back')?.setAttribute('aria-label', '返回对话');
    details?.addEventListener('close', () => {
      if (phone.dataset.workspacePage === 'chat') menuToggle.focus({ preventScroll: true });
    }, { once: true });
  };
  menuToggle.addEventListener('click', () => {
    if (menuToggle.getAttribute('aria-expanded') === 'true') closeSidebar(); else openSidebar();
  });
  sidebarBackdrop.addEventListener('click', () => closeSidebar(true));
  sidebar.addEventListener('click', event => {
    const pageButton = event.target.closest('[data-sidebar-page]');
    if (pageButton) {
      if (pageButton.dataset.sidebarPage === 'chat' && !switchConversation(null)) return;
      openPage(pageButton.dataset.sidebarPage);
      closeSidebar();
      return;
    }
    if (event.target.closest('[data-open-command-plaza]')) {
      closeSidebar();
      commandView.hidden = false;
      commandView.querySelector('.assistant-command-back').focus({ preventScroll: true });
      return;
    }
    if (event.target.closest('[data-new-session]')) {
      if (activeReplyGenerations || quickReplyPending || !switchConversation(null)) return;
      openPage('chat');
      closeSheet();
      stream.replaceChildren();
      stream.style.paddingTop = '';
      stream.style.paddingBottom = '';
      replyStart = null;
      cs.scrollTop = 0;
      updateReplyViewport();
      closeSidebar();
      ai('Hi Ross，今天想听点什么', [
        '推荐几首适合旅途听的日系爵士',
        '测测今日音乐运势',
        '推荐一首适合傍晚散步的歌',
      ].map(prompt => [prompt, () => sendPrompt(prompt)])).then(() => {
        stream.firstElementChild?.querySelector('.figma-card-chat-suggestions')
          ?.classList.add('assistant-new-session-suggestions');
      });
      menuToggle.focus({ preventScroll: true });
      return;
    }
    if (event.target.closest('.assistant-settings-button')) {
      const status = sidebar.querySelector('.assistant-sidebar-status');
      status.textContent = '设置入口示意';
      return;
    }
    if (event.target.closest('[data-create-space]')) {
      if (activeReplyGenerations || quickReplyPending || !switchConversation(null)) return;
      openPage('chat');
      closeSheet();
      closeSidebar();
      menuToggle.focus({ preventScroll: true });
      if(window.studioHome) return window.studioHome(true);
      ai('想创建什么样的音乐空间？告诉我你想用它做什么，比如整理通勤歌单、追踪新歌，或为跑步准备音乐。', [
        '我想建个通勤歌单空间',
        '我想追踪喜欢的歌手的新歌',
        '我想建个跑步音乐空间',
      ]);
      return;
    }
    const spaceButton = event.target.closest('[data-space-action]');
    if (spaceButton) {
      const action = spaceButton.dataset.spaceAction;
      if (action === 'kpop') openTask('.task-1 .figma-task-open');
      else {
        closeSidebar();
        closeSheet();
        openPage('chat');
        if (action === 'fortune') window.openAssistantFortuneSpace(menuToggle);
        else if (action === 'jay-chou') window.openAssistantJayChouSpace();
        else if (action === 'yearbook') window.openAssistantJourneySpace(menuToggle);
      }
      return;
    }
    const thread = event.target.closest('[data-thread-prompt]');
    if (thread && switchConversation(thread)) {
      openPage('chat');
      closeSidebar();
      back.focus({ preventScroll: true });
    }
  });
  commandView.addEventListener('click', event => {
    if (event.target.closest('.assistant-command-back')) {
      commandView.hidden = true;
      openPage('chat');
      menuToggle.focus({ preventScroll: true });
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (!commandView.hidden) { commandView.hidden = true; openPage('chat'); }
    else if (menuToggle.getAttribute('aria-expanded') === 'true') closeSidebar(true);
    closeSheet();
  });
  header.addEventListener('click', event => {
    if (event.target.closest('[role="tab"]')) closeSidebar();
  });

  const syncBack = () => {
    back.disabled = !phone.dataset.entryOrigin && !activeThread && phone.dataset.workspacePage === 'chat';
    back.setAttribute('aria-label', phone.dataset.workspacePage === 'chat' ? (activeThread ? '返回主对话' : '返回') : '返回对话');
  };
  syncBack();
  new MutationObserver(syncBack).observe(phone, { attributes: true, attributeFilter: ['data-workspace-page', 'data-entry-origin'] });
  back.addEventListener('click', () => {
    closeSidebar();
    if (phone.dataset.workspacePage !== 'chat') {
      openPage('chat');
      return;
    }
    if (activeThread) {
      switchConversation(null);
      return;
    }
    if (phone.dataset.entryOrigin) {
      closeSheet();
      phone.dispatchEvent(new Event('return-to-entry'));
    }
  });
  let quickReplyPending = false;
  quickbar.addEventListener('click', async event => {
    const favoriteToggle = event.target.closest('[data-favorites-toggle], [data-humming-toggle]');
    if (favoriteToggle) {
      if (sheet.hidden) openSheet(favoriteToggle); else closeSheet();
      return;
    }
    const chip = event.target.closest('[data-prompt]');
    if (!chip || quickReplyPending) return;
    quickReplyPending = true;
    try {
      await handle(chip.dataset.prompt, { thinkingMessage: chip.dataset.thinkingMessage });
    } finally {
      quickReplyPending = false;
    }
  });
  sheet.querySelector('.assistant-sheet-close').addEventListener('click', closeSheet);
  const composer = phone.querySelector(':scope > .workspace-voice');
    if (composer) composer.textContent = '按住和我说话';
  phone.dispatchEvent(new Event('assistant-enter'));
})();
