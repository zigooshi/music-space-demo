window.mountSpaceControls = (host, voice) => {
  const dock = document.createElement('div');
  dock.className = 'shared-space-controls';
  const player = document.createElement('button');
  player.type = 'button';
  player.className = 'shared-space-player';
  const cover = document.createElement('img');
  cover.alt = '';
  player.append(cover);
  const source = document.querySelector('.workspace-song-info img');
  const toggle = document.querySelector('.workspace-song-toggle');
  const sync = () => {
    cover.src = source?.getAttribute('src') || SONGS[si].img;
    if (!player.hasAttribute('aria-label') || !dock.querySelector('.shared-space-keyboard')) {
      player.setAttribute('aria-label', toggle?.getAttribute('aria-label') || '播放音乐');
    }
  };
  if (source && toggle) {
    const observer = new MutationObserver(sync);
    observer.observe(source, { attributeFilter: ['src'] });
    observer.observe(toggle, { attributeFilter: ['aria-label'] });
  }
  player.onclick = () => toggle?.click();
  voice.className = 'shared-space-voice';
  dock.append(player, voice);
  if (document.querySelector('link[href^="assistant-only.css"]')) {
    const songInfo = document.querySelector('.workspace-song-info');
    player.onclick = () => songInfo?.click();
    player.setAttribute('aria-label', '打开正在播放');
    voice.textContent = '按住和我说话';
    const keyboard = document.createElement('button');
    keyboard.type = 'button';
    keyboard.className = 'shared-space-keyboard';
    keyboard.setAttribute('aria-label', '切换键盘输入');
    keyboard.innerHTML = '<img src="assets/figma/favorites-keyboard.svg" alt="">';
    const form = document.createElement('form');
    form.className = 'shared-space-input';
    form.hidden = true;
    form.innerHTML = '<input aria-label="想听什么" placeholder="想听什么？" required><button type="submit">发送</button>';
    const input = form.querySelector('input');
    keyboard.onclick = () => {
      form.hidden = !form.hidden;
      if (!form.hidden) input.focus();
    };
    form.onsubmit = event => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      form.reset();
      form.hidden = true;
      const actions = dock.classList.contains('playlist-space-controls')
        ? host.querySelector('.playlist-space-actions')
        : host.querySelector('.space-actions');
      actions?.querySelector('[aria-label="关闭"]')?.click();
      window.showWorkspaceChat?.();
      handle(text);
    };
    dock.append(keyboard, form);
  }
  host.append(dock);
  sync();
  return dock;
};

window.mountSpaceActions = (host, close, title) => {
  const actions = document.createElement('div');
  actions.className = 'space-actions';
  actions.innerHTML = '<button type="button" aria-label="分享"></button><button type="button" aria-label="关闭"></button>';
  const [shareButton, closeButton] = actions.children;
  shareButton.onclick = async () => {
    const text = typeof title === 'function' ? title() : title;
    try {
      if (navigator.share) await navigator.share({ title: text, text });
      else {
        await navigator.clipboard.writeText(text);
        alert('已复制空间名称');
      }
    } catch (error) {
      if (error.name !== 'AbortError') alert('暂时无法分享');
    }
  };
  closeButton.onclick = close;
  host.append(actions);
  return actions;
};
