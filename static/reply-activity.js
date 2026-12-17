(() => {
  const phone = document.querySelector('.phone');
  const trigger = phone.querySelector('.chat-identity-capsule');
  const key = 'yuanbao-reply-activity-v1';
  let records = [];
  try { records = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
  const examples = [
    ['推荐几首雨天氛围的专辑', '整理了 3 张适合雨天听的专辑，每张附上一首精选曲目。', '2026-12-11T16:06:00+08:00', []],
    ['下班路上想听点轻松的', '用原声吉他开场，中段加一点轻鼓点，最后放一首熟悉的歌。', '2026-12-10T18:42:00+08:00', [
      ['确认通勤场景', '选适合边走边听的中慢速歌曲。'],
      ['安排播放顺序', '从低强度的人声过渡到轻快节奏，最后用熟悉的旋律收尾。']
    ]],
    ['昨晚循环最多的是哪首？', '《七里香》是昨晚重复播放最多的歌，主要集中在 22 点后。', '2026-12-10T09:15:00+08:00', [
      ['划定收听时段', '查看昨晚到午夜的播放记录。'],
      ['按歌曲合并记录', '将同一首歌的重复播放合计，再按次数排序。']
    ]],
    ['做一张适合深夜听的歌单', '挑了 8 首歌，从低声独唱过渡到轻柔器乐。', '2026-12-09T23:23:00+08:00', [
      ['挑选夜听曲目', '优先选择音量起伏较小、节奏平稳的曲目。'],
      ['安排收尾', '将器乐放在末尾，减少临睡前的人声干扰。']
    ]],
    ['解读下我今日的歌单', '今天从欧美 R&B 听到粤语流行，慢拍和人声是两条主线。', '2026-12-09T20:06:00+08:00', [
      ['查看歌单构成', '按曲风整理当天选入歌单的歌曲。'],
      ['归纳共同听感', '找出不同曲风里反复出现的慢拍和突出人声。']
    ]]
  ].map(([title, summary, time, steps]) => ({
    title, summary, steps, done: true, time: Date.parse(time)
  }));
  let showExamples = true;
  try { showExamples = localStorage.getItem(key + '-examples') !== 'off'; } catch {}
  const owners = new WeakMap();
  const panel = document.createElement('section');
  panel.className = 'reply-activity';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', '元宝对话动态');
  phone.append(panel);
  let selected;
  const overlay = document.createElement('div');
  overlay.className = 'activity-overlay';
  overlay.hidden = true;
  phone.append(overlay);
  let activeCard;

  function closeOverlay() {
    overlay.hidden = true;
    panel.inert = false;
    selected = null;
    activeCard.focus({ preventScroll: true });
    activeCard = null;
  }
  overlay.onclick = event => {
    if (event.target === overlay) closeOverlay();
  };
  overlay.onkeydown = event => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      closeOverlay();
    }
  };
  function current() {
    const messages = document.querySelectorAll('#stream > .msg.me');
    const record = owners.get(messages[messages.length - 1]);
    return record && !record.done ? record : null;
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(records.filter(r => r.done).slice(0, 60))); } catch {}
    if (!panel.hidden && overlay.hidden) render();
  }
  window.replyActivity = {
    current,
    begin(message, title) {
      const record = { title, time: Date.now(), steps: ['收到问题'], done: false };
      owners.set(message, record);
      records.unshift(record);
    },
    step(record, label) {
      if (!record || record.done) return;
      if (record.steps.at(-1) !== label) record.steps.push(label);
      if (!panel.hidden && overlay.hidden) render();
    },
    finish(record, summary) {
      if (!record || record.done) return;
      Object.assign(record, { done: true, summary });
      save();
    }
  };
  function element(tag, text, parent) {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  }
  function addDetailNote(parent, content, label) {
    parent.classList.add('activity-note');
    const button = element('button', content, parent);
    button.type = 'button';
    button.setAttribute('aria-expanded', 'false');
    const note = element('span', label, parent);
    note.hidden = true;
    button.onclick = () => {
      const show = note.hidden;
      for (const other of parent.closest('.activity-detail').querySelectorAll('.activity-note')) {
        other.querySelector('span').hidden = true;
        other.querySelector('button').setAttribute('aria-expanded', 'false');
      }
      note.hidden = !show;
      button.setAttribute('aria-expanded', String(show));
    };
  }
  const songComparison = [
    ['对照两个版本', '先确认旋律的关联，再说明两版歌词各自讲了什么。'],
    ['给出对照听法', '选一句容易听出差别的旋律，提示你留意两个版本的句尾。']
  ];
  function replyPlan(record) {
    if (/思念的距离.*关系/.test(record.title)) return '我会先对照许飞和何炅的版本，说明旋律和歌词各有什么关系，再挑一句给你对照着听。';
    if (/雨天.*专辑/.test(record.title)) return '我会按雨天的听感挑三张专辑，每张选一首适合先试听的歌。';
    const steps = record.steps.map(step => Array.isArray(step) ? step[0] : step)
      .filter(step => step !== '收到问题' && step !== '生成回复');
    return steps.length ? '我会先' + steps.slice(0, 3).join('，再') + '，然后整理成回复。'
      : '我会先确认你想了解的重点，再把相关信息整理成简短的回复。';
  }
  function renderDetail(container) {
    const header = element('header', '', container);
    header.className = 'activity-detail-header';
    element('small', selected.done ? '已完成' : '进行中', header);
    const close = container.querySelector('.activity-dismiss');
    if (close) header.append(close);
    const rainyAlbum = /雨天.*专辑/.test(selected.title);
    const request = element('h2', '', container);
    addDetailNote(request, selected.title, '用户诉求');
    element('time', new Date(selected.time).toLocaleString('zh-CN'), container);
    const overview = element('section', '', container);
    overview.className = 'activity-overview';
    addDetailNote(element('p', '', overview), replyPlan(selected), '回答规划');
    element('h3', '处理记录', container);
    const list = element('ol', '', container);
    const steps = /思念的距离.*关系/.test(selected.title) && selected.done ? songComparison : rainyAlbum && selected.done ? [
      ['确认推荐范围', '识别「雨天氛围」和「专辑」两个条件，将推荐结果按专辑组织。'],
      ['挑选不同听感的专辑', '选入 Dawn FM、GUTS 和 BB/ANG3L，提供合成器流行、抒情及 R&B 三种选择。'],
      ['为每张专辑选一首先听', '选取 Less Than Zero、you seem pretty sad… 和 Popstar 作为试听入口。'],
      ['生成专辑推荐卡', '在「雨天放空」卡片里展示封面、艺人和精选曲目。']
    ] : selected.steps.map(step => Array.isArray(step) ? step : [step, step === '收到问题' ? selected.title : step === '生成回复' && selected.done ? '按本轮计划整理回复。' : '']);
    for (const [title, description] of steps) {
      const item = element('li', '', list);
      element('strong', title, item);
      if (description) element('span', description, item);
    }
  }
  function render() {
    panel.replaceChildren();
    const close = element('button', '', panel);
    close.className = 'activity-dismiss';
    close.setAttribute('aria-label', '关闭');
    close.onclick = () => {
      panel.hidden = true;
      trigger.focus();
    };
    panel.classList.toggle('activity-detail', Boolean(selected));
    if (selected) {
      renderDetail(panel);
    } else {
      const identity = element('header', '', panel);
      identity.className = 'activity-identity';
      const avatar = phone.querySelector('#chatp .chat-identity-avatar').cloneNode(true);
      avatar.dataset.state = 'companion';
      avatar.setAttribute('aria-hidden', 'true');
      identity.append(avatar);
      const name = element('div', '', identity);
      name.className = 'chat-identity-capsule';
      element('b', trigger.querySelector('b').textContent, name);
      element('h3', '思考日志', panel);
      const seen = new Set();
      const completed = records.filter(record => record.done)
        .concat(showExamples ? examples : [])
        .sort((a, b) => b.time - a.time)
        .filter(record => {
          const title = record.title.trim();
          if (seen.has(title)) return false;
          seen.add(title);
          return true;
        })
        .slice(0, 60);
      if (!completed.length) element('p', '回复完成后，可以在这里回看。', panel);
      for (const record of completed) {
        const card = element('button', '', panel);
        card.className = 'reply-activity-card';
        element('strong', record.title, card);
        element('span', replyPlan(record), card);
        element('time', new Date(record.time).toLocaleString('zh-CN', { month:'long', day:'numeric', hour:'2-digit', minute:'2-digit' }), card);
        card.onclick = () => {
          selected = record;
          activeCard = card;
          overlay.replaceChildren();
          const sheet = element('section', '', overlay);
          sheet.className = 'reply-activity activity-detail';
          sheet.setAttribute('role', 'dialog');
          sheet.setAttribute('aria-modal', 'true');
          sheet.setAttribute('aria-label', '处理详情');
          sheet.tabIndex = -1;
          renderDetail(sheet);
          panel.inert = true;
          overlay.hidden = false;
          sheet.focus({ preventScroll: true });
        };
      }
    }
  }
  function returnToChatForInput(event) {
    if (panel.hidden || panel.classList.contains('activity-detail') || !overlay.hidden) return;
    if (!event.target.closest('.workspace-voice, .workspace-dock, .assistant-quickbar, .assistant-voice-tools')) return;
    if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
    panel.hidden = true;
  }
  phone.addEventListener('pointerdown', returnToChatForInput, true);
  phone.addEventListener('keydown', returnToChatForInput, true);
  trigger.tabIndex = 0;
  trigger.setAttribute('role', 'button');
  trigger.setAttribute('aria-label', '查看元宝对话动态');
  trigger.onclick = () => {
    selected = current();
    panel.hidden = false;
    render();
    panel.querySelector('button').focus();
  };
  trigger.onkeydown = event => {
    if (['Enter', ' '].includes(event.key)) { event.preventDefault(); trigger.click(); }
  };
  panel.onkeydown = event => {
    if (event.key === 'Escape') { event.stopPropagation(); panel.querySelector('button').click(); }
  };
})();
