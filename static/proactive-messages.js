// Shared entry points for the ten authored proactive scenarios.
(() => {
  const scenarios = window.musicScenarios;
  const create = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  let current = 0;
  const entry = create('button', 'proactive-entry', scenarios.length + ' 条音乐消息');
  entry.type = 'button';
  entry.setAttribute('aria-label', '查看主动音乐消息');
  document.querySelector('.assistant-copy').append(entry);
  const confirm = index => {
    if (scenarios[index].kind === 'run') {
      window.djQueue.plan('run', false);
      window.prepareScenarioSongs(index);
    }
    if (scenarios[index].kind === 'milestone') window.djQueue.enqueue(1);
    return scenarios[index].receipt;
  };
  const appendUser = text => {
    const row = create('div', 'msg me');
    row.append(create('div', 'txt', text));
    stream.append(row);
  };
  window.followMusicScenario = (index, kind) => {
    const scenario = scenarios[index];
    openChat(true);
    appendUser(scenario.bubbles[kind]);
    const reply = create('section', 'proactive-followup');
    const copy = create('p', '', scenario.replies[kind]);
    reply.append(copy);
    reply.append(window.buildScenarioSongList(index));
    const routes = create('div', 'scenario-bubbles');
    const related = (index + 1) % scenarios.length;
    [
      ['沿着这条消息继续聊', () => window.openMusicScenes(index)],
      [scenarios[related].title, () => window.openMusicScenes(related)]
    ].forEach(([label, onClick]) => {
      const button = create('button', '', label);
      button.type = 'button';
      button.onclick = onClick;
      routes.append(button);
    });
    if (window.appendChatReplyFooter) {
      window.appendChatReplyFooter(reply, copy, [...routes.children].map(button => [button.textContent, button.onclick]));
    } else reply.append(routes);
    stream.append(reply);
    reply.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  };
  window.openMusicScenes = index => {
    current = Number.isInteger(index) && scenarios[index] ? index : current;
    const currentIndex = current;
    const scenario = scenarios[currentIndex];
    openChat(true);
    const card = create('section', 'proactive-card');
    card.dataset.scenario = currentIndex;
    card.append(create('div', 'scenario-trigger', scenario.trigger + ' · ' + (currentIndex + 1) + ' / ' + scenarios.length), create('h3', '', scenario.title));
    const copy = create('div', 'proactive-copy');
    scenario.paragraphs.forEach(text => copy.append(create('p', '', text)));
    card.append(copy, window.buildDialogueCard(currentIndex));
    const action = create('button', 'proactive-action', scenario.action);
    action.type = 'button';
    const receipt = create('p', 'proactive-receipt');
    receipt.setAttribute('role', 'status');
    action.onclick = () => {
      const count = card.querySelectorAll('.scene-organize input:checked').length;
      if (scenario.kind === 'cantonese-eras') card.querySelector("[data-map-node]").click();
      receipt.textContent = scenario.kind === 'collection' ? '已确认 ' + count + ' 份分组草稿（本次演示）。' : confirm(currentIndex);
      action.disabled = true;
      card.querySelectorAll('.scene-organize input').forEach(input => { input.disabled = true; });
      window.setDJStatus?.('安排好了，接着陪你听', 'companion');
    };
    if (scenario.kind === 'collection') card.addEventListener('change', () => { action.disabled = !card.querySelector('.scene-organize input:checked'); });
    const bubbles = create('div', 'scenario-bubbles');
    bubbles.setAttribute('aria-label', '继续深挖、发散或探索');
    scenario.bubbles.forEach((text, kind) => {
      const button = create('button', '', text);
      button.type = 'button';
      button.dataset.kind = ['深挖', '发散', '探索'][kind];
      button.onclick = () => window.followMusicScenario(currentIndex, kind);
      bubbles.append(button);
    });
    const nav = create('div', 'proactive-nav');
    ['上一条', '下一条'].forEach((text, direction) => {
      const button = create('button', '', text);
      button.type = 'button';
      button.onclick = () => window.openMusicScenes((currentIndex + (direction ? 1 : scenarios.length - 1)) % scenarios.length);
      nav.append(button);
    });
    card.append(action, receipt);
    card.append(window.buildScenarioSongList(currentIndex));
    if (!window.appendChatReplyFooter) card.append(bubbles);
    card.append(create('small', 'proactive-note', '⚙ 场景演示 · 歌曲版本、进度、天气与设备为构造示意'), nav);
    window.appendChatReplyFooter?.(card, copy, [...bubbles.children].map(button => [button.textContent, button.onclick]));
    stream.append(card);
    card.scrollIntoView({ block: 'start', behavior: 'instant' });
    window.setDJStatus?.('给你留了一条音乐消息', 'companion');
  };
  entry.onclick = () => window.openMusicScenes(current);
  window.musicSceneDetails = index => ({ title: scenarios[index].title, message: scenarios[index].paragraphs.join('\n'), action: scenarios[index].action });
  window.confirmMusicScene = confirm;
  const patterns = [/演出|演唱会|开票/, /新专|专辑|先行曲/, /整理|收藏|分组/, /习惯|变化|周报|听歌报告/, /跑步|晨跑|运动/, /里程碑|听歌目标/];
  window.routeMusicScene = value => {
    if (!phone.classList.contains('companion-version') || phone.classList.contains('voice-version')) return false;
    const index = /粤语.*(?:年代|90)|(?:年代|90).*粤语/.test(value)
      ? scenarios.findIndex(scenario => scenario.kind === 'cantonese-eras')
      : patterns.findIndex(pattern => pattern.test(value));
    if (index < 0) return false;
    if (document.body.classList.contains('figma-reference')) addMe(value, true);
    else appendUser(value);
    window.openMusicScenes(index);
    return true;
  };
})();
