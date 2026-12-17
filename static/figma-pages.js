// Figma reference pages, integrated with the shared workspace navigation and player.
(() => {
  const asset = name => `assets/figma/${name}`;
  const home = document.querySelector('.companion-home');
  home.querySelector('.companion-center').hidden = true;
  home.querySelectorAll('.companion-quiet, .companion-brand').forEach(el => el.hidden = true);
  const intro = document.createElement('div'); intro.className = 'figma-chat-home';
  intro.innerHTML = `<h1>Hi，Ross</h1><p>今天下班有点晚，音乐交给我。先放熟悉的旋律，再慢慢换个感觉。</p><div class="figma-recent">${[['孤独患者','陈奕迅','a0d65.png'],['A Sweet Dissent','Charlie Puth','4d4db.png']].map(([title,artist,img],i)=>`<button data-recent="${i}" class="figma-recent-card" style="--cover:url('${asset(img)}')"><strong>${title}</strong><span>${artist}</span><small>上次听到01:42</small><img class="figma-card-play" src="${asset('81740.svg')}" alt="播放"></button>`).join('')}</div>`;
  home.append(intro);
  const recent = intro.querySelector('.figma-recent');
  recent.setAttribute('aria-label', '收听记录与音乐热点');
  recent.tabIndex = 0;
  recent.querySelectorAll('small')[1].textContent = '昨天听到 00:48';
  const hotspot = document.createElement('article');
  hotspot.className = 'figma-recent-card figma-hotspot-card';
  hotspot.innerHTML = `<span class="hotspot-art" aria-hidden="true"><img class="hotspot-blur" src="${asset('9c581.png')}" alt=""><span class="hotspot-tint"></span><span class="hotspot-portrait"><img src="${asset('9c581.png')}" alt=""></span></span><strong>HOT</strong><span class="hotspot-title">The Weekend 的香港一夜</span><small>The Weeknd 的巡演香港站刚刚落幕。按四晚演出记录整理了 37 首，从开场听到安可，也把《Hong Kong》留在这一夜。</small><img class="hotspot-action" src="${asset('f634d.svg')}" alt="暂停">`;
  const recommendationArt = file => 'assets/recommendation-cards/' + file;
  hotspot.classList.add('hong-kong-recommendation');
  hotspot.querySelectorAll('.hotspot-art img').forEach(image => {
    image.src = recommendationArt('cfaeb.png');
  });
  hotspot.querySelector('.hotspot-title').textContent = 'The Weeknd 的香港一夜';
  const quote = document.createElement('span');
  quote.className = 'hotspot-quote';
  quote.setAttribute('aria-hidden', 'true');
  quote.textContent = '“';
  hotspot.querySelector('small').prepend(quote);
  recent.prepend(hotspot);
  let drag = null;
  let suppressClick = false;
  recent.addEventListener('pointerdown', event => {
    if (phone.dataset.compareVersion === 'old' && recent.parentElement === intro) return;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = { x: event.clientX, scroll: recent.scrollLeft, moved: false };
    suppressClick = false;
  });
  recent.addEventListener('pointermove', event => {
    if (!drag) return;
    const distance = event.clientX - drag.x;
    if (Math.abs(distance) > 5) {
      drag.moved = true;
      recent.setPointerCapture(event.pointerId);
      recent.classList.add('is-dragging');
      recent.scrollLeft = drag.scroll - distance;
    }
  });
  const finishDrag = () => {
    if (drag) suppressClick = drag.moved;
    drag = null;
    recent.classList.remove('is-dragging');
  };
  recent.addEventListener('pointerup', finishDrag);
  recent.addEventListener('pointercancel', finishDrag);
  recent.addEventListener('pointerleave', () => { if (drag && !drag.moved) finishDrag(); });
  recent.addEventListener('click', event => {
    if (!suppressClick) return;
    event.preventDefault(); event.stopImmediatePropagation(); suppressClick = false;
  }, true);
  recent.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    recent.scrollBy({ left: event.key === 'ArrowRight' ? 240.5 : -240.5, behavior: 'smooth' });
  });
  intro.querySelectorAll('.figma-recent-card').forEach((card, index) => {
    if (card === hotspot) return;
    const image = asset(index === 0 ? 'a0d65.png' : '4d4db.png');
    const layers = document.createElement('span');
    layers.className = `figma-card-art${index === 0 ? ' is-cropped' : ''}`;
    layers.setAttribute('aria-hidden', 'true');
    layers.innerHTML = `<span class="card-art-base"></span><span class="card-art-source"><img src="${image}" alt=""></span><span class="card-art-reflection"><img src="${image}" alt=""></span><span class="card-art-glass"></span><span class="card-art-sharp"><img src="${image}" alt=""></span><span class="card-art-shade"></span>`;
    card.prepend(layers);
  });
  const [portraitPlaceholder, dayPlaceholder] = recent.querySelectorAll('[data-recent]');
  const dayCard = document.createElement('article');
  dayCard.className = dayPlaceholder.className;
  dayPlaceholder.replaceWith(dayCard);
  const portraitCard = document.createElement('article');
  portraitCard.className = portraitPlaceholder.className + ' figma-portrait-card';
  portraitPlaceholder.replaceWith(portraitCard);
  portraitCard.innerHTML = `<img class="portrait-cover" src="${asset('eb058.png')}" alt="APT. 封面"><span class="portrait-fade" aria-hidden="true"></span><strong>APT.</strong><span class="portrait-artist">ROSE</span><img class="portrait-play" src="${asset('81740.svg')}" alt="播放">`;
  portraitCard.querySelector('.portrait-cover').src = recommendationArt('apt-resume.png');
  const resumeReason = document.createElement('small');
  resumeReason.className = 'portrait-reason';
  resumeReason.textContent = '上次听到01:42';
  portraitCard.append(resumeReason);
  dayCard.removeAttribute('data-recent');
  dayCard.classList.add('figma-day-card');
  dayCard.setAttribute('aria-label', '查看冰岛冬天的14首回忆');
  dayCard.innerHTML = `<span class="day-backdrop" aria-hidden="true"></span><strong>The Day</strong><span class="day-subtitle">冰岛· 冬天的14首回忆</span><span class="day-stack" aria-hidden="true"><img src="${asset('eb058.png')}" alt=""><img src="${asset('a5b79.png')}" alt=""><img src="${asset('a0d65.png')}" alt=""></span><small>10月2日，26 次播放记录，22 次停留在霍芬，3 次来自阿克雷里。晨间顺着 IVE 团曲流转至成员 solo，入夜邂逅《Emotions》。</small><img class="day-action" src="${asset('e06df.svg')}" alt="暂停">`;
  const tasks = document.getElementById('workspace-tasks');
  const taskData = [
    ['21 天睡前放松疗愈计划', '每天 23:30–23:45', '2'],
    ['K-Pop 女团新歌追踪', '每天 10:00', '21'],
    ['每周音乐简报', '每周日 21:00', '2'],
  ];
  tasks.innerHTML = `<div class="figma-task-list">${taskData.map(([title,time,count],i)=>`${i===2?'<p class="figma-paused">已暂停</p>':''}<article class="figma-task-card task-${i}"><h2>${title}</h2><span class="figma-completed">已完成 ${count}</span><button class="figma-task-open" type="button" aria-label="打开${title}"><img src="${asset('84275.svg')}" alt=""></button><div class="figma-schedule"><img src="${asset('e3af1.svg')}" alt="">${time}</div>${i===0?`<div class="figma-task-grid">${Array.from({length:21},(_,n)=>`<i class="${n<2?'done':''}"></i>`).join('')}</div>`:i===1?`<div class="figma-task-covers">${['8155a.png','06461.png','56977.png'].map(f=>`<img src="${asset(f)}" alt="">`).join('')}</div>`:''}</article>`).join('')}</div>`;
  const sleepTracks = () => [
    SONGS[6],
    { t: 'petal', a: 'Ariana Grande', img: IMG('1895420989') },
    { t: 'Rain Sounds For Sleep', a: 'Silent Chills', img: IMG('1542331034') },
  ];
  const taskReplies = [
    ['睡前放松计划已完成 2 次。今晚挑了 3 首睡前曲目，选一首听完，再留几分钟安静下来。', ['今晚只做 5 分钟']],
    ['K-Pop 新歌监控每天 10:00 检查，已完成 21 次。最近一次模拟检查发现 1 首已上线单曲和 1 条专辑预告。', [
      ['看看跟进范围', '目前跟进女团成员的个人单曲、合作曲和专辑预告。正式发行和预告分开记，同一首歌的多条动态会合并。'],
    ]],
    ['每周音乐简报已经完成 2 期，目前处于暂停状态。上期模拟简报整理了你反复听的歌、最近新增的收藏，以及一组可以接着听的歌。要回顾上期，还是看看恢复后会怎么安排？', [
      ['回顾上期简报', '上期模拟简报里，你反复听的是华语熟悉曲目，新收藏里则多了 K-Pop。我把两类歌各留了一组，方便你回听。'],
      ['看看恢复后的安排', '恢复后可以沿用周日 21:00 的安排。每期先给一条听歌变化，再列三首值得回听的歌。这个任务目前仍处于暂停状态。'],
    ]],
  ];
  const buildTaskContent = (index, { playlistPage = false } = {}) => {
    let result;
    if (index === 0) {
      result = document.createElement('div');
      const progress = document.createElement('section');
      progress.className = 'figma-chat-track-card sleep-plan-card';
      progress.innerHTML = '<div class="sleep-plan-heading"><h3>21 天睡前放松计划</h3><span>每晚 23:30</span></div><p>已完成 2 / 21 天</p><progress class="sleep-plan-progress" aria-label="睡前放松计划进度" value="2" max="21"></progress>';
      const history = document.createElement('section');
      history.className = 'sleep-plan-history';
      history.innerHTML = '<h4>历史推荐歌单</h4>';
      const playlists = [
        ['跟着雨声，慢慢放下手机', [sleepTracks()[2]]],
        ['沿着你常听的华语抒情，轻声道句晚安', [SONGS[6], SONGS[1], SONGS[8]]],
      ];
      playlists.forEach(([title, tracks], index) => {
        const entry = document.createElement('details');
        entry.innerHTML = `<summary><img src="${tracks[0].img}" alt=""><span>${title}<small>第 ${index + 1} 天 · ${tracks.length} 首歌曲</small></span><img class="sleep-history-arrow" src="${asset('919ac.svg')}" alt=""></summary>`;
        entry.append(buildSongList({ title, tracks }));
        history.append(entry);
      });
      progress.append(history);
      result.append(progress, window.buildSongListCard({ title: '今晚睡前听', tracks: sleepTracks() }));
      result.className = 'sleep-space-content';
    } else if (index === 1) {
      const tracks = window.musicScenarios.find(scenario => scenario.title === '新专辑预约提醒')?.songList?.songs;
      if (tracks?.length) {
        result = window.buildSongListCard({ title: '已上线新歌', tracks, subtitle: '最近一次模拟检查' });
        if (playlistPage) result.classList.add('scheduled-playlist');
        const preview = document.createElement('p');
        preview.className = 'scheduled-release-preview';
        preview.textContent = '专辑预告 · A2O LITE 首张迷你专辑，发行日期待公布。';
        result.append(preview);
      }
    }
    return result;
  };

  const taskSpace = document.createElement('dialog');
  taskSpace.className = 'listening-map-space scheduled-space space-backplate';
  taskSpace.setAttribute('aria-labelledby', 'scheduled-space-title');
  taskSpace.innerHTML = `<button type="button" class="weeknd-space-back" aria-label="返回空间列表"><img src="${asset('919ac.svg')}" alt=""></button>
    <div class="scheduled-space-scroll">
      <h1 id="scheduled-space-title" tabindex="-1"></h1>
      <p class="scheduled-space-time"></p>
      <p class="scheduled-space-summary"></p>
      <div class="scheduled-space-content"></div>
    </div>`;
  phone.append(taskSpace);
  const taskBack = taskSpace.querySelector('.weeknd-space-back');
  const taskScroll = taskSpace.querySelector('.scheduled-space-scroll');
  const releaseMonitor = document.createElement('iframe');
  releaseMonitor.className = 'scheduled-release-monitor';
  releaseMonitor.title = 'K-Pop 女团新歌追踪';
  releaseMonitor.setAttribute('sandbox', 'allow-scripts');
  releaseMonitor.hidden = true;
  taskSpace.append(releaseMonitor);
  const taskVoice = document.createElement('button');
  taskVoice.type = 'button';
  taskVoice.textContent = '按住说话';
  window.mountSpaceControls(taskSpace, taskVoice);
  window.mountSpaceActions(taskSpace, () => taskSpace.close(), () => taskSpace.querySelector('h1').textContent);
  taskBack.onclick = () => taskSpace.close();
  taskSpace.addEventListener('click', () => {
    if (phone.dataset.workspacePage === 'favorites') taskSpace.close();
  });

  window.replyToScheduledTask = index => {
    const [reply, options] = taskReplies[index];
    cardContext = index === 0 ? 'sleep-goal' : null;
    openChat();
    const suggestions = options.map(option => {
      if (typeof option === 'string') return option;
      const [label, detail] = option;
      return [label, () => { addMe(label, true); ai(detail); }];
    });
    ai(reply, suggestions, buildTaskContent(index));
  };

  tasks.querySelectorAll('.figma-task-card').forEach((card, index) => {
    const button = card.querySelector('.figma-task-open');
    const [title, time] = taskData[index];
    const [reply] = taskReplies[index];
    const openTaskSpace = (embeddedPage) => {
      const heading = taskSpace.querySelector('h1');
      heading.textContent = embeddedPage?.title ?? title;
      taskSpace.querySelector('.scheduled-space-time').textContent = index === 2 ? '已暂停 · ' + time : time;
      const playlistPage = index === 1;
      taskSpace.classList.toggle('scheduled-playlist-page', playlistPage);
      taskScroll.hidden = playlistPage;
      releaseMonitor.hidden = !playlistPage;
      if (playlistPage) {
        const source = embeddedPage?.source ?? 'kpop-release-monitor.html?v=4';
        releaseMonitor.title = heading.textContent;
        if (releaseMonitor.getAttribute('src') !== source) releaseMonitor.src = source;
      }
      const summary = taskSpace.querySelector('.scheduled-space-summary');
      summary.hidden = playlistPage;
      summary.textContent = reply;
      const content = playlistPage ? null : buildTaskContent(index);
      taskSpace.querySelector('.scheduled-space-content').replaceChildren(...(content ? [content] : []));
      taskVoice.onclick = () => {
        taskSpace.close();
        window.replyToScheduledTask(index);
      };
      taskSpace.addEventListener('close', () => {
        if (phone.dataset.workspacePage === 'tasks') button.focus({ preventScroll: true });
      }, { once: true });
      taskSpace.show();
      taskScroll.scrollTop = 0;
      const focusTarget = playlistPage
        ? taskSpace.querySelector('.space-actions button:last-child')
        : taskBack;
      focusTarget.focus({ preventScroll: true });
    };
    button.onclick = () => openTaskSpace();
    if (index === 1) window.openAssistantJayChouSpace = () => openTaskSpace({
      title: 'JAY CHOU 的音乐世界',
      source: 'jay-chou-music-world.html',
    });
    card.onclick = event => { if (!event.target.closest('button')) button.click(); };
  });
  const memory=document.getElementById('workspace-memory');
  const memories=[['音乐偏好','爱听强节奏，好听就循环',[['收听时段','偏爱在下午听歌'],['内容偏好','耳朵对鼓点、bass、节奏极度敏感，偏爱 R&B、funk、电子、hiphop，不在乎歌词，只要律动舒服就能吸引他'],['行为习惯','一旦被一首歌的律动击中，就会长时间锁死循环，沉浸在同一旋律里反复消化情绪，直到这份情绪耗尽才换下一首']]],['工作与成长','审慎拓新的实践者',[['工作','职业是交互设计师，深耕 UI / 交互，持续关注 AI 对设计的革新，在探索 AR/VR、AI 音乐相关方向，会主动提问专业技术。'],['性格','做事严谨，重视信息溯源、逻辑核查，看内容要求原文、真实依据，不接受杜撰信息；偏好结构化文档、清晰规则。']]],['生活与兴趣','细腻丰盈的体验派',[['宠物照料','饲养缅因猫麦冬，重视它的心脏病情养护，细心记录猫粮消耗、用药、驱虫，主动查阅猫咪饮食禁忌、耐受极限、环境消杀方案，优先兼顾除味和宠物安全。'],['运动','规律保持普拉提、瑜伽与游泳交替训练，重视身体控制与呼吸感知。'],['出行','喜欢规划旅行，偏爱特种兵紧凑行程，会精细比价交通、酒店，研究签证、退税、当地美食、天气；常和朋友结伴出行。'],['社会关系','居住在深圳南山，和伴侣同住，社交偏精简，不热衷泛泛的应酬往来，关系多建立在同频合拍、轻松自在的基础上。']]]];
  memory.innerHTML=`<div class="figma-memory-heading"><h1>关于我的记忆</h1></div><div class="figma-activity"><h2></h2><div class="figma-activity-grid"></div><div class="activity-period"><button type="button" aria-label="上一时段"></button><span aria-live="polite"></span><button type="button" aria-label="下一时段"></button></div></div>`;
  const memoryStorageKey = 'dj-memory-edits-v1';
  let memoryEdits = {};
  try {
    memoryEdits = JSON.parse(localStorage.getItem(memoryStorageKey)) || {};
  } catch {}

  const memoryVoice = document.querySelector('.workspace-voice:not(.collection-group-voice)');
  let selectedMemory;
  const clearMemorySelection = () => {
    selectedMemory?.row.setAttribute('aria-pressed', 'false');
    selectedMemory?.preview?.remove();
    selectedMemory = undefined;
    memoryVoice.textContent = memory.hidden ? '按住说话' : '暂无可修改的记忆';
  };
  const memoryReplyExamples = {
    '工作与成长/工作': '我会用你熟悉的交互案例和你聊设计方案。',
    '工作与成长/性格': '我会先给结论，再说依据和还需要核实的地方。',
    '生活与兴趣/宠物照料': '我会帮你整理麦冬的近况和要问兽医的问题。',
    '生活与兴趣/运动': '我会按运动项目，给你挑节拍合适的歌。',
    '生活与兴趣/出行': '我会按天帮你排路线，把耗时和费用放在一起比较。',
    '生活与兴趣/社会关系': '我会用轻松的语气和你聊，优先推荐小范围的活动。',
  };
  function renderEmptyMemory(entries, category) {
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'memory-entry';
    edit.textContent = '暂无记忆条目';
    edit.setAttribute('aria-pressed', 'false');
    entries.replaceChildren(edit);
    edit.onclick = () => {
      if (selectedMemory?.row === edit) return;
      clearMemorySelection();
      edit.setAttribute('aria-pressed', 'true');
      selectedMemory = { key: category + '/补充记忆', tag: '补充记忆', row: edit, emptyCategory: category };
      memoryVoice.textContent = '按住说，修改这条记忆';
    };
  }
  function renderMemoryCards() {
    for (const card of memory.querySelectorAll('.figma-memory-card')) card.remove();
    for (const [label, title, paragraphs] of memories) {
      const card = document.createElement('article');
      card.className = 'figma-memory-card';
      card.dataset.memoryCategory = label;
      card.innerHTML = `<h2>${title}</h2><header><small>${label}</small></header><div class="memory-entries"></div>`;
      memory.append(card);
      const entries = card.querySelector('.memory-entries');
      const knownTags = new Set(paragraphs.map(([tag]) => tag));
      const added = Object.keys(memoryEdits).filter(key => key.startsWith(label + '/'))
        .map(key => key.slice(label.length + 1)).filter(tag => !knownTags.has(tag));
      for (const [tag, original] of [...paragraphs, ...added.map(tag => [tag, ''])]) {
        const key = label + '/' + tag;
        const value = Object.hasOwn(memoryEdits, key) ? memoryEdits[key] : original;
        if (value === null) continue;
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'memory-entry';
        row.setAttribute('aria-pressed', 'false');
        const heading = document.createElement('b');
        heading.textContent = '#' + tag + '：';
        const copy = document.createTextNode(value);
        row.title = '修改' + tag;
        const content = document.createElement('span');
        content.append(heading, copy);
        if (memoryReplyExamples[key]) {
          const example = document.createElement('span');
          example.className = 'memory-reply-example';
          const avatar = document.createElement('img');
          avatar.alt = '';
          avatar.src = 'assets/figma-sidebar/mascot.png';
          example.append(avatar, memoryReplyExamples[key]);
          content.append(example);
        }
        row.append(content);
        entries.append(row);
        row.onclick = () => {
          if (selectedMemory?.row === row) return;
          clearMemorySelection();
          row.setAttribute('aria-pressed', 'true');
          selectedMemory = { key, tag, row, copy };
          memoryVoice.textContent = '按住说，修改这条记忆';
        };
      }
      if (!entries.childElementCount) renderEmptyMemory(entries, label);
    }
  }
  renderMemoryCards();

  memoryVoice.addEventListener('workspace-voice-release', event => {
    if (memory.hidden) return;
    event.preventDefault();
    if (!selectedMemory) return;
    const { key, tag, row, copy, emptyCategory } = selectedMemory;
    selectedMemory.preview?.remove();
    const preview = document.createElement('div');
    selectedMemory.preview = preview;
    preview.className = 'memory-edit-preview';
    preview.innerHTML = `<small class="memory-preview-identity"><img src="assets/figma-sidebar/mascot.png" alt="">元宝 · 正在修改记忆</small><p></p><div class="memory-edit-actions"><button type="button">移除这条</button><button type="button">就这样记</button></div>`;
    const sampleEdits = {
      工作: '目前主要做 AI 音乐交互设计。',
      性格: '做事比较严谨，习惯先弄清信息从哪来，再判断结论靠不靠谱。也喜欢把复杂的问题拆开，一项项核对。',
    };
    const emptyExamples = {
      音乐偏好: '我现在更喜欢晚上听歌。',
      工作与成长: '最近在学习编曲。',
      生活与兴趣: '周末喜欢去散步。'
    };
    let proposed = event.detail?.text || emptyExamples[emptyCategory] || (sampleEdits[tag] ?? (copy.data.split(/[，。；]/)[0].trim() + '。'));
    const description = preview.querySelector('p');
    description.textContent = proposed;
    description.setAttribute('aria-live', 'polite');
    const replyExample = memoryReplyExamples[key];
    const impact = document.createElement('p');
    if (replyExample) {
      const identity = preview.querySelector('.memory-preview-identity');
      identity.lastChild.textContent = ' 元宝 · 我打算这样记';
      impact.className = 'memory-edit-impact';
      impact.textContent = replyExample;
      description.after(impact);
    }
    const [remove, confirm] = preview.querySelectorAll('button');
    remove.hidden = Boolean(emptyCategory);
    remove.onclick = () => {
      proposed = null;
      impact.remove();
      description.textContent = '要忘掉「' + tag + '」这条记忆吗？';
      remove.hidden = true;
      confirm.textContent = '确认移除';
    };
    confirm.onclick = () => {
      const next = { ...memoryEdits, [key]: proposed };
      try {
        localStorage.setItem(memoryStorageKey, JSON.stringify(next));
      } catch {
        confirm.textContent = '保存失败，重试';
        return;
      }
      memoryEdits = next;
      clearMemorySelection();
      if (emptyCategory) {
        renderMemoryCards();
        const added = [...memory.querySelectorAll('.figma-memory-card')]
          .find(card => card.dataset.memoryCategory === emptyCategory)?.querySelector('.memory-entry');
        added?.click();
        added?.focus({ preventScroll: true });
      } else if (proposed === null) {
        const entries = row.parentElement;
        row.remove();
        if (!entries.childElementCount) renderEmptyMemory(entries, key.split('/')[0]);
        memory.querySelector('.memory-entry[aria-pressed]')?.click();
        memoryVoice.focus();
      } else {
        copy.data = proposed;
        row.click();
        row.focus();
      }
    };
    row.after(preview);
    memoryVoice.textContent = '按住说，修改这条记忆';
    preview.scrollIntoView({ block: 'nearest' });
  });
  new MutationObserver(() => {
    if (memory.hidden) {
      if (selectedMemory) clearMemorySelection();
    } else if (!selectedMemory) {
      clearMemorySelection();
      memory.querySelector('.memory-entry[aria-pressed]')?.click();
    }
  }).observe(memory, { attributes: true, attributeFilter: ['hidden'] });
  document.querySelector('[data-open-chat]').innerHTML=`<img src="${asset('0b571.svg')}" alt="首页">`;
  document.querySelector('[data-open-library]').innerHTML=`<img src="${asset('44dfb.svg')}" alt="我的">`;
  const activityColors = ["#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#a5d0f0","#61adef","#c9e6fc","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#a5d0f0","#c9e6fc","#c9e6fc","#a5d0f0","#a5d0f0","#61adef","#c9e6fc","#c9e6fc","#e2e8f0","#e2e8f0","#c9e6fc","#e2e8f0","#e2e8f0","#e2e8f0","#c9e6fc","#e2e8f0","#a5d0f0","#a5d0f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#a5d0f0","#c9e6fc","#c9e6fc","#a5d0f0","#c9e6fc","#61adef","#c9e6fc","#a5d0f0","#e2e8f0","#e2e8f0","#c9e6fc","#e2e8f0","#c9e6fc","#e2e8f0","#e2e8f0","#c9e6fc","#61adef","#a5d0f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#61adef","#c9e6fc","#c9e6fc","#a5d0f0","#c9e6fc","#e2e8f0","#c9e6fc","#c9e6fc","#c9e6fc","#c9e6fc","#c9e6fc","#c9e6fc","#e2e8f0","#c9e6fc","#e2e8f0","#3b7bb7","#3b7bb7","#e2e8f0","#e2e8f0","#e2e8f0","#c9e6fc","#c9e6fc","#e2e8f0","#c9e6fc","#c9e6fc","#c9e6fc","#c9e6fc","#e2e8f0","#3b7bb7","#3b7bb7","#e2e8f0","#c9e6fc","#e2e8f0","#e2e8f0","#e2e8f0","#c9e6fc","#e2e8f0","#61adef","#3b7bb7","#e2e8f0","#e2e8f0","#e2e8f0","#c9e6fc","#c9e6fc","#e2e8f0","#c9e6fc","#61adef","#a5d0f0","#c9e6fc","#c9e6fc","#e2e8f0","#3b7bb7","#c9e6fc","#c9e6fc","#e2e8f0","#e2e8f0","#e2e8f0","#a5d0f0","#c9e6fc","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#a5d0f0","#c9e6fc","#c9e6fc","#c9e6fc","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0","#e2e8f0"];
  const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const weeks = Math.ceil(activityColors.length / weekdays.length);
  const pageWeeks = 20;
  const period = memory.querySelector('.activity-period');
  const [previous, next] = period.querySelectorAll('button');
  const grid = memory.querySelector('.figma-activity-grid');
  grid.style.setProperty('--visible-weeks', pageWeeks);
  let startWeek = weeks - pageWeeks;
  function dateLabel(day) {
    const date = new Date(2026, 5, 29 + day);
    return (date.getMonth() + 1) + '月' + date.getDate() + '日';
  }
  function renderPeriod() {
    let listeningDays = 0;
    grid.innerHTML = weekdays.map((label, row) => {
      const offset = row * weeks + startWeek;
      const visibleDays = activityColors.slice(offset, offset + pageWeeks);
      listeningDays += visibleDays.filter(color => color !== '#e2e8f0').length;
      const cells = visibleDays.map((color, column) =>
        `<i title="${dateLabel((startWeek + column) * 7 + row)} ${label}" style="background:${color}"></i>`
      );
      return `<span title="${label}">${label[0]}</span>${cells.join('')}`;
    }).join('');
    memory.querySelector('.figma-activity h2').textContent = `累计听歌${listeningDays}天`;
    period.querySelector('span').textContent = dateLabel(startWeek * 7) + ' — ' + dateLabel(Math.min((startWeek + pageWeeks) * 7, activityColors.length) - 1);
    previous.disabled = startWeek === 0;
    next.disabled = startWeek === weeks - pageWeeks;
  }
  previous.onclick = () => { startWeek = Math.max(0, startWeek - pageWeeks); renderPeriod(); };
  next.onclick = () => { startWeek = Math.min(weeks - pageWeeks, startWeek + pageWeeks); renderPeriod(); };
  renderPeriod();
  const apt = { t: 'APT.', a: 'ROSE', img: asset('eb058.png'), d: 169, note: '上次听到 01:42' };
  const dayTracks = [
    { t: 'LOVE DIVE', a: 'IVE', img: asset('8155a.png'), d: 177 },
    apt,
    { t: 'Emotions', a: 'Mariah Carey', img: asset('a5b79.png'), d: 249 }
  ];
  const aptTracks = [apt, dayTracks[0], SONGS[3]];
  const hotspotTracks = [
    { t: 'Hong Kong', a: 'The Weeknd', img: asset('9c581.png'), d: 210 },
    ...[2, 5, 7].map(index => SONGS[index])
  ];
  const topic = 'The Weeknd 的香港一夜';
  const dayTitle = '冰岛·冬天的14首回忆';
  const toggleCard = (source, tracks, title, startAt = 0) => {
    if (window.djQueue.isSource(source)) document.getElementById('cmpP').click();
    else window.djQueue.playTracks(tracks, 0, { title, source, startAt });
  };
  const portraitChat = document.createElement('button');
  portraitChat.type = 'button';
  portraitChat.className = 'figma-hotspot-chat';
  portraitChat.setAttribute('aria-label', '聊聊 APT.');
  const portraitPlay = document.createElement('button');
  portraitPlay.type = 'button';
  portraitPlay.className = 'figma-hotspot-play figma-portrait-play';
  portraitPlay.append(portraitCard.querySelector('.portrait-play'));
  portraitPlay.onclick = () => toggleCard(portraitCard, [apt], '最近收听', 102);
  portraitCard.append(portraitChat, portraitPlay);
  const dayPlay = document.createElement('button');
  dayPlay.type = 'button';
  dayPlay.className = 'figma-hotspot-play figma-day-play';
  dayPlay.append(dayCard.querySelector('.day-action'));
  dayPlay.onclick = () => toggleCard(dayCard, dayTracks, dayTitle);
  const dayChat = document.createElement('button');
  dayChat.type = 'button';
  dayChat.className = 'figma-hotspot-chat';
  dayChat.setAttribute('aria-label', '聊聊冰岛冬天的回忆');
  dayCard.append(dayChat, dayPlay);
  const hotspotPlay = document.createElement('button');
  hotspotPlay.type = 'button';
  hotspotPlay.className = 'figma-hotspot-play';
  hotspotPlay.append(hotspot.querySelector('.hotspot-action'));
  hotspotPlay.onclick = () => toggleCard(hotspot, hotspotTracks, topic);
  const hotspotChat = document.createElement('button');
  hotspotChat.type = 'button';
  hotspotChat.className = 'figma-hotspot-chat';
  hotspotChat.setAttribute('aria-label', '聊聊 The Weeknd 的香港一夜');
  hotspot.append(hotspotChat, hotspotPlay);

  const runTitle = '跑步计划的第 8 天';
  const runTracks = [SONGS[4], SONGS[2], SONGS[3]];
  const runCard = document.createElement('article');
  runCard.className = 'figma-recent-card figma-hotspot-card figma-run-card';
  runCard.innerHTML = `<span class="run-art" aria-hidden="true"></span><strong>RUN</strong><span class="hotspot-title">${runTitle}</span><small><span class="hotspot-quote" aria-hidden="true">“</span>你两次长跑续航最好，都是稳着中速开局，急冲易透支。这版先压节奏铺垫，第 3 首再起速，踩准你中途疲惫的临界点。</small><button type="button" class="figma-hotspot-chat" aria-label="聊聊跑步计划"></button><button type="button" class="figma-hotspot-play"><img class="hotspot-action" src="${asset('81740.svg')}" alt=""></button>`;
  const runPlay = runCard.querySelector('.figma-hotspot-play');
  const spaceRunCard = new URLSearchParams(location.search).get('version') !== 'old'
    ? runCard.cloneNode(true)
    : null;
  if (spaceRunCard) {
    spaceRunCard.classList.add('space-running-card');
    spaceRunCard.querySelector('.figma-hotspot-play').onclick = () => runPlay.click();
    spaceRunCard.querySelector('.figma-hotspot-chat').onclick = () => runCard.querySelector('.figma-hotspot-chat').click();
    tasks.querySelector('.figma-task-list').hidden = true;
    tasks.append(spaceRunCard);
  }

  runPlay.onclick = () => toggleCard(runCard, runTracks, runTitle);
  let runPlaylistTracks = runTracks;
  const runPlaylistTitle = '第 8 天 · 稳住再起速';
  let activePlaylistTitle = runPlaylistTitle;
  let builtinPlaylistKey;
  const isRunningPlaylist = () => activePlaylistTitle === runPlaylistTitle;
  const runPlaylist = document.createElement('section');
  const playlistPanel = document.getElementById('workspace-favorites');
  let playlistScroll = 0;
  let playlistTrigger;
  let playlistBackAction;
  runPlaylist.className = 'run-playlist';
  runPlaylist.setAttribute('aria-labelledby', 'run-playlist-title');
  runPlaylist.innerHTML = `
    <div class="run-playlist-content">
      <div class="run-playlist-cover" aria-hidden="true"></div>
      <div class="run-playlist-heading"><h2 id="run-playlist-title">${runPlaylistTitle}</h2><button type="button" class="run-playlist-play" aria-label="播放歌单">▶</button></div>
      <div class="run-insight"><img alt=""><p role="status">前两次跑得最稳时，你都是中速开局。今天先用两首歌找到舒服的步频，第 3 首再视体力提速。</p></div>

    </div>`;
  runPlaylist.hidden = true;
  playlistPanel.append(runPlaylist);
  const closePlaylist = () => {
    runPlaylist.hidden = true;
    playlistPanel.classList.remove('run-playlist-open');
    playlistBackAction?.();
    playlistTrigger?.focus({ preventScroll: true });
    playlistPanel.scrollTop = playlistScroll;
  };
  const playlistActions = window.mountSpaceActions(phone, closePlaylist, () => runPlaylist.querySelector('h2').textContent);
  playlistActions.classList.add('playlist-space-actions');
  const playlistClose = playlistActions.querySelector('[aria-label="关闭"]');
  runPlaylist.querySelector('.run-playlist-play').onclick = () => {
    window.djQueue.playTracks(runPlaylistTracks, 0, { title: activePlaylistTitle, source: isRunningPlaylist() ? runCard : undefined, keepChat: true });
  };
  const runNotes = [
    ['热身', '用柔和的旋律开场，先找到舒服的呼吸节奏。'],
    ['稳住步频', '跟着规律的鼓点跑，保持刚才的速度。'],
    ['开始提速', '鼓点更鲜明。如果还有余力，可以稍微加快步频。'],
  ];
  let runPlaylistId;
  const runInsight = runPlaylist.querySelector('[role="status"]');
  const originalRunInsight = runInsight.textContent;
  let insightAnimation = 0;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const typeRunInsight = message => {
    cancelAnimationFrame(insightAnimation);
    if (reducedMotion.matches) {
      runInsight.textContent = message;
      return;
    }
    const characters = Array.from(message);
    const start = performance.now();
    runInsight.textContent = '';
    const tick = now => {
      const count = Math.floor((now - start) / 22) + 1;
      runInsight.textContent = characters.slice(0, count).join('');
      if (count < characters.length) insightAnimation = requestAnimationFrame(tick);
    };
    insightAnimation = requestAnimationFrame(tick);
  };
  const updateRunInsight = () => {
    if (!isRunningPlaylist() || runPlaylistTracks.length !== 3) {
      const first = runPlaylistTracks[0];
      typeRunInsight(first ? `已按新顺序整理，《${first.t}》先播。` : '这张歌单还没有歌曲，可以按住说话让我选一首。');
      return;
    }
    const [first, middle, last] = runPlaylistTracks;
    typeRunInsight(`我按你的顺序重新理解了这次跑步：用《${first.t}》开场，《${middle.t}》过渡，最后用《${last.t}》收尾。`);
  };
  function saveRunTracks(reordered, announce = true) {
    try {
      if (builtinPlaylistKey) {
        localStorage.setItem(builtinPlaylistKey, JSON.stringify(reordered));
      } else {
        const key = 'dj-scenario-playlists-v1';
        const saved = JSON.parse(localStorage.getItem(key) || '[]');
        localStorage.setItem(key, JSON.stringify(saved.map(item => item.id === runPlaylistId ? { ...item, songs: reordered } : item)));
      }
    } catch {
      runInsight.textContent = '暂时无法保存排序，请重试。';
      return false;
    }
    runPlaylistTracks = reordered;
    renderRunTracks();
    if (announce) updateRunInsight();
    return true;
  }
  const playlistTrackDescriptions = new Map([
    ['Hong Kong', '把香港这一夜的现场记忆留在歌里。'],
    ['Save Your Tears', '用明亮的合成器旋律带出一点怀旧感。'],
    ['Starboy', '低音一进来，整张歌单的节奏就立住了。'],
    ['Less Than Zero', '旋律轻快，情绪却带着一点遗憾。'],
  ]);
  const renderRunTracks = () => {
    const songs = runPlaylistTracks;
    const cover = songs[0]?.img;
    const playlistPhone = playlistPanel.closest('.phone');
    playlistPhone.style.setProperty('--playlist-cover', cover ? `url(${JSON.stringify(cover)})` : 'none');
    playlistPhone.style.setProperty('--playlist-hue', '214');
    playlistPhone.style.setProperty('--playlist-saturation', '16%');
    if (cover && !isRunningPlaylist() && activePlaylistTitle !== topic) {
      extract(cover, songs[0].id).then(result => {
        if (!result?.groups.length || runPlaylistTracks !== songs) return;
        const palette = pick(result.groups);
        playlistPhone.style.setProperty('--playlist-hue', String(palette.h ?? 214));
        playlistPhone.style.setProperty('--playlist-saturation', palette.achro ? '4%' : '38%');
      });
    }
    runPlaylist.querySelector('.run-playlist-play').disabled = songs.length === 0;
    const moveTrack = (from, to) => {
      if (to < 0 || to >= songs.length || from === to) return;
      const reordered = [...songs];
      reordered.splice(to, 0, ...reordered.splice(from, 1));
      const before = Array.from(list.querySelectorAll('[data-run-track]'), row => row.getBoundingClientRect().top);
      if (!saveRunTracks(reordered)) return;
      if (!reducedMotion.matches) {
        runPlaylist.querySelectorAll('[data-run-track]').forEach((row, index) => {
          const offset = before[songs.indexOf(reordered[index])] - row.getBoundingClientRect().top;
          if (offset) row.animate([{ transform: `translateY(${offset}px)` }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
        });
      }
      runPlaylist.querySelectorAll('.queue-handle')[to]?.focus({ preventScroll: true });
    };
    const list = window.buildReorderablePlaylist({ songs, moveTrack,
      play: index => window.djQueue.playTracks(songs, index, { title: activePlaylistTitle, source: isRunningPlaylist() ? runCard : undefined, keepChat: true }),
      describe: (song, index) => isRunningPlaylist()
        ? (runNotes[runTracks.findIndex(track => track.t === song.t)]?.[1] || '轻松跑 · 保持舒服的速度。')
        : (song.note?.trim() || playlistTrackDescriptions.get(song.t) || song.w?.trim() || (index === 0 ? '从这首开始，听听这张歌单的第一种情绪。' : index === songs.length - 1 ? '用这首收尾，给歌单留一点余韵。' : '放在中段，给前后的曲目做个过渡。'))
    });
    const content = runPlaylist.querySelector('.run-playlist-content');
    content.querySelector('.run-queue')?.remove();
    content.append(list);
  };
  const runVoice = document.createElement('button');

  window.buildReorderablePlaylist = ({ songs, moveTrack, play, describe }) => {
    const list = document.createElement('div');
    list.className = 'run-queue';
    songs.forEach((song, index) => {
      const row = document.createElement('div');
      row.className = 'queue-row';
      row.dataset.runTrack = index;
      row.innerHTML = '<button type="button" class="queue-song"><img class="queue-cover" alt=""><span class="queue-track-info"><b></b><span class="queue-artist"></span><span class="queue-reason"></span></span></button><span class="queue-track-meta"><span class="queue-phase"></span><span></span></span><button type="button" class="queue-handle">⠿</button>';
      const [phase] = runNotes[runTracks.findIndex(track => track.t === song.t)] || [];
      row.querySelector('img').src = song.img;
      row.querySelector('b').textContent = song.t;
      row.querySelector('.queue-artist').textContent = song.a;
      row.querySelector('.queue-reason').textContent = describe(song, index);
      row.querySelector('.queue-phase').textContent = phase || '';
      if (song.d) row.querySelector('.queue-track-meta > :last-child').textContent = Math.floor(song.d / 60) + ':' + String(song.d % 60).padStart(2, '0');
      row.querySelector('.queue-song').onclick = () => play(index);
      const handle = row.querySelector('.queue-handle');
      handle.setAttribute('aria-label', '调整' + song.t + '顺序，可拖动或使用上下方向键');
      handle.onkeydown = event => {
        if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        moveTrack(index, index + (event.key === 'ArrowUp' ? -1 : 1));
      };
      let dragStartY;
      handle.onpointerdown = event => {
        if (event.button !== 0) return;
        handle.setPointerCapture(event.pointerId);
        dragStartY = event.clientY;
        row.classList.add('is-dragging');
      };
      handle.onpointermove = event => {
        if (!reducedMotion.matches && handle.hasPointerCapture(event.pointerId)) {
          row.style.transform = `translateY(${event.clientY - dragStartY}px)`;
        }
      };
      handle.onlostpointercapture = () => {
        row.classList.remove('is-dragging');
        row.style.transform = '';
      };
      handle.onpointerup = event => {
        if (!handle.hasPointerCapture(event.pointerId)) return;
        const target = Array.from(list.querySelectorAll('[data-run-track]')).find(item => {
          if (item === row) return false;
          const bounds = item.getBoundingClientRect();
          return event.clientY >= bounds.top && event.clientY <= bounds.bottom;
        });
        if (target && list.contains(target)) moveTrack(index, Number(target.dataset.runTrack));
      };
      list.append(row);
    });
    return list;
  };
  runVoice.type = 'button';
  runVoice.className = 'workspace-voice run-playlist-voice';
  runVoice.textContent = '按住说话';
  window.mountSpaceControls(intro.closest('.phone'), runVoice).classList.add('playlist-space-controls');
  runVoice.addEventListener('pointerdown', () => { runVoice.textContent = '松开调整歌单'; });
  for (const eventName of ['pointerup', 'pointercancel', 'pointerleave']) {
    runVoice.addEventListener(eventName, () => { runVoice.textContent = '按住说话'; });
  }
  const runDetailActive = () => !playlistPanel.hidden && !runPlaylist.hidden;
  let runVoicePending = false;
  const easeRunPlaylist = event => {
    if (!runDetailActive()) return;
    event.preventDefault();
    if (runVoicePending) return;
    runVoicePending = true;
    const playlistId = runPlaylistId;
    const songs = runPlaylistTracks;
    const easierTracks = [SONGS[4], SONGS[6], SONGS[1]];
    let adjusted = songs.length === easierTracks.length && songs.every((song, index) => song.t === easierTracks[index].t)
      ? [SONGS[4], SONGS[1], SONGS[6]]
      : easierTracks;
    let message = '好的，Ross，已帮你换成轻松跑歌单。保持舒服的速度，累了就走一段。';
    if (!isRunningPlaylist()) {
      if (songs.length > 1) {
        adjusted = [songs[songs.length - 1], ...songs.slice(0, -1)];
        message = `好的，Ross，已把《${adjusted[0].t}》移到开头，试试这个新顺序。`;
      } else {
        const pick = SONGS.find(song => song.t !== songs[0]?.t);
        adjusted = [...songs, pick];
        message = `好的，Ross，已加上《${pick.t}》。`;
      }
    }
    typeRunInsight(message);
    setTimeout(() => {
      runVoicePending = false;
      if (!runDetailActive() || playlistId !== runPlaylistId || songs !== runPlaylistTracks) return;
      if (!saveRunTracks(adjusted, false) || reducedMotion.matches) return;
      runPlaylist.querySelectorAll('[data-run-track]').forEach((row, index) => {
        row.animate(
          [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
          { duration: 300, delay: index * 60, easing: 'ease-out', fill: 'backwards' }
        );
      });
    }, reducedMotion.matches ? 0 : Array.from(message).length * 22 + 80);
  };
  runVoice.addEventListener('click', easeRunPlaylist);
  window.openInteractivePlaylist = ({ id, title, songs, builtinKey, onBack }) => {
    playlistBackAction = onBack;
    activePlaylistTitle = title;
    playlistPanel.classList.toggle('playlist-weeknd-hero', title === topic);
    playlistPanel.classList.toggle('playlist-color-theme', !isRunningPlaylist());

    builtinPlaylistKey = builtinKey;
    if (builtinKey) {
      try {
        const saved = JSON.parse(localStorage.getItem(builtinKey));
        if (Array.isArray(saved)) songs = saved;
      } catch {
        // Use the original tracks if stored data cannot be read.
      }
    }
    runPlaylist.querySelector('h2').textContent = title;
    runPlaylistId = id;
    runPlaylistTracks = songs;
    const avatar = document.querySelector('.figma-character img');
    if (avatar) runPlaylist.querySelector('.run-insight img').src = avatar.src;
    if (!isRunningPlaylist() || songs.some((song, index) => song.t !== runTracks[index]?.t)) updateRunInsight();
    else typeRunInsight(originalRunInsight);
    renderRunTracks();
    playlistScroll = playlistPanel.scrollTop;
    playlistTrigger = document.activeElement;
    playlistPanel.classList.add('run-playlist-open');
    runPlaylist.hidden = false;
    playlistPanel.scrollTop = 0;
    playlistClose.focus({ preventScroll: true });
    return true;
  };
  const runSongList = () => window.buildSongListCard({ title: runPlaylistTitle, tracks: runTracks, source: runCard });
  runCard.querySelector('.figma-hotspot-chat').onclick = () => {
    cardContext = 'run';
    openChat(false, runCard);
    ai('今天是跑步计划第 8 天。按模拟记录，前两次跑得最稳时，你都是中速开局。我把前两首留给热身和找节奏，第 3 首再提速。', [
      ['为什么第 3 首再起速？', () => {
        addMe('为什么第 3 首再起速？', true);
        ai('前两首先让呼吸和步频稳下来。到第 3 首，如果还有余力，就跟着更清楚的鼓点稍微提速。觉得累就保持原来的速度。');
      }],
    ], runSongList());
  };
  recent.append(hotspot, runCard);
  const kpop = document.createElement('article');
  kpop.className = 'figma-recent-card kpop-home-card';
  kpop.innerHTML = `<strong>K-Pop</strong><span class="portrait-artist">新歌追踪</span>
    <div class="kpop-home-art" aria-hidden="true">
      <img src="${recommendationArt('e2860.png')}" alt="">
      <img src="${recommendationArt('2340a.png')}" alt="">
      <img src="${recommendationArt('5b6e7.png')}" alt="">
    </div>
    <small class="portrait-reason">每天 10:00 更新</small>
    <button type="button" class="figma-hotspot-chat" aria-label="打开 K-Pop 新歌追踪"></button>
    <button type="button" class="figma-hotspot-play figma-portrait-play" aria-label="播放 K-Pop 新歌">
      <img src="${recommendationArt('ea585.svg')}" alt="">
    </button>`;
  kpop.querySelector('.figma-hotspot-chat').onclick = () => {
    tasks.querySelector('.task-1 .figma-task-open').click();
  };
  const kpopTracks = window.musicScenarios.find(scenario => scenario.title === '新专辑预约提醒')?.songList?.songs;
  const kpopPlay = kpop.querySelector('.figma-hotspot-play');
  kpopPlay.onclick = () => {
    if (kpopTracks?.length) toggleCard(kpop, kpopTracks, 'K-Pop 新歌追踪');
  };
  recent.append(kpop);


  let cardContext = null;
  const companionChange = document.querySelector('.workspace-header .companion-change');
  const resumeChat = document.createElement('button');
  resumeChat.type = 'button';
  resumeChat.className = 'figma-resume-chat';
  resumeChat.textContent = '继续上次聊天 ›';
  resumeChat.hidden = true;
  const chatScroll = document.getElementById('cscroll');
  let savedScroll = null;
  window.saveHomeChatScroll = () => { savedScroll = chatScroll.scrollTop; };
  resumeChat.onclick = () => {
    openChat(savedScroll !== null);
    if (savedScroll !== null) chatScroll.scrollTop = savedScroll;
    contextSummary.focus({ preventScroll: true });
  };
  const showResume = () => { resumeChat.hidden = !stream.querySelector('.msg') && !resumeChat.classList.contains('is-speaking'); };
  new MutationObserver(showResume).observe(stream, { childList: true });
  showResume();
  intro.append(resumeChat);
  companionChange.className = 'figma-character';
  companionChange.title = '更换形象';
  const appearanceImage = document.createElement('img');
  appearanceImage.alt = '';
  companionChange.replaceChildren(appearanceImage);
  intro.prepend(companionChange);
  const appearancePhone = intro.closest('.phone');
  let mailAnimationRun = 0;
  const playMailAnimation = () => {
    const inChat = appearancePhone.classList.contains('chat');
    const target = inChat ? avatarBadge : companionChange;
    const idle = inChat ? avatar : appearanceImage;
    if (appearancePhone.dataset.appearance !== 'cloud' || !target.getClientRects().length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    target.querySelector('.figma-character-mail')?.remove();
    const animation = document.createElement('img');
    animation.className = 'figma-character-mail';
    animation.alt = '';
    animation.hidden = true;
    animation.onload = () => {
      idle.classList.add('figma-character-idle');
      animation.hidden = false;
      window.setTimeout(() => {
        if (!animation.isConnected) return;
        animation.remove();
        idle.classList.remove('figma-character-idle');
      }, 5000);
    };
    animation.onerror = () => {
      animation.remove();
      idle.classList.remove('figma-character-idle');
    };
    target.append(animation);
    animation.src = `assets/cloud-mail-compact.webp?v=1&play=${++mailAnimationRun}`;
  };
  const identity = document.querySelector('.chat-identity');
  const identityName = identity.querySelector('b');
  const avatar = identity.querySelector('.chat-identity-avatar');
  const avatarBadge = document.createElement('button');
  avatarBadge.type = 'button';
  avatarBadge.className = 'chat-identity-avatar-badge';
  avatarBadge.setAttribute('aria-label', '更换陪伴形象');
  avatarBadge.setAttribute('aria-controls', 'companion-picker');
  avatarBadge.setAttribute('aria-expanded', 'false');
  avatar.before(avatarBadge);
  avatarBadge.append(avatar);
  const thinkingAnimation = document.createElement('img');
  thinkingAnimation.className = 'figma-character-thinking';
  thinkingAnimation.alt = '';
  thinkingAnimation.hidden = true;
  avatarBadge.append(thinkingAnimation);
  const syncThinkingAnimation = () => {
    const show = avatar.dataset.state === 'thinking'
      && appearancePhone.dataset.appearance === 'cloud'
      && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (show && !thinkingAnimation.hasAttribute('src')) {
      thinkingAnimation.src = 'assets/cloud-thinking-compact.webp?v=1';
    }
    thinkingAnimation.hidden = !show;
  };
  const capsule = document.createElement('div');
  capsule.className = 'chat-identity-capsule';
  capsule.append(identityName, identity.querySelector('.chat-identity-status'));
  identity.append(capsule);
  const status = capsule.querySelector('.chat-identity-status');
  const contextSummary = document.createElement('button');
  contextSummary.type = 'button';
  contextSummary.className = 'figma-home-context-toggle';
  const contextLabel = document.createElement('span');
  const tiledRecommendations = new URLSearchParams(location.search).get('version') !== 'old';
  const recommendationLabel = tiledRecommendations ? '为你精选音乐空间' : '展开推荐卡片';
  contextLabel.textContent = recommendationLabel;
  contextSummary.append(contextLabel);
  contextSummary.setAttribute('aria-expanded', 'false');
  contextSummary.setAttribute('aria-controls', 'chat-home-context');
  if (!document.querySelector('link[href^="assistant-only.css"]')) capsule.append(contextSummary);
  const homeContext = document.createElement('div');
  homeContext.id = 'chat-home-context';
  homeContext.className = 'figma-home-context';
  homeContext.hidden = true;
  if (tiledRecommendations) {
    homeContext.classList.add('tiled-recommendations');
    const refresh = document.createElement('button');
    refresh.type = 'button';
    refresh.className = 'recommendations-refresh';
    refresh.textContent = '刷新';
    const refreshIcon = document.createElement('img');
    refreshIcon.src = recommendationArt('refresh.png');
    refreshIcon.alt = '';
    refresh.append(refreshIcon);
    refresh.onclick = () => homeContext.classList.toggle('show-running-card');
    homeContext.append(refresh);
  }
  identity.append(homeContext);
  const mailList = document.createElement('div');
  mailList.className = 'figma-mail-list';
  homeContext.append(mailList);
  const syncContextLabel = () => {
    contextLabel.textContent = homeContext.hidden
      ? (mailList.childElementCount ? '有条新消息' : recommendationLabel)
      : (tiledRecommendations ? recommendationLabel : '收起推荐卡片');
    contextSummary.classList.toggle('has-unread-mail', mailList.childElementCount > 0);
  };

  let focusedCard = hotspot;
  let homeScroll = 0;
  let contextMotion;
  let cardEntrance = [];
  window.collapseHomeChatCards = () => {
    contextMotion?.cancel();
    cardEntrance.forEach(animation => animation.cancel());
    cardEntrance = [];
    if (homeContext.hidden) return;
    focusedCard = nearestCard();
    homeContext.hidden = true;
    contextSummary.setAttribute('aria-expanded', 'false');
    syncContextLabel();
    intro.insertBefore(recent, resumeChat);
    recent.scrollLeft = homeScroll;
  };
  window.mountNewConversationCards = container => {
    window.collapseHomeChatCards();
    container.append(recent);
    recent.scrollLeft = 0;
  };
  const nearestCard = () => {
    const center = recent.getBoundingClientRect().left + recent.getBoundingClientRect().width / 2;
    return [hotspot, runCard, portraitCard, dayCard].reduce((nearest, item) => {
      const distance = element => {
        const bounds = element.getBoundingClientRect();
        return Math.abs(bounds.left + bounds.width / 2 - center);
      };
      return distance(item) < distance(nearest) ? item : nearest;
    });
  };
  contextSummary.onclick = () => {
    contextMotion?.cancel();
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!homeContext.hidden) {
      if (reduceMotion) {
        window.collapseHomeChatCards();
        return;
      }
      contextMotion = homeContext.animate([
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(-10px)' },
      ], { duration: 180, easing: 'ease-in', fill: 'forwards' });
      contextMotion.onfinish = () => {
        window.collapseHomeChatCards();
      };
      return;
    }
    homeContext.hidden = false;
    contextSummary.setAttribute('aria-expanded', 'true');
    syncContextLabel();
    homeContext.prepend(recent);
    if (tiledRecommendations) return;
    recent.scrollLeft = focusedCard.offsetLeft - (recent.clientWidth - focusedCard.offsetWidth) / 2;
    if (!reduceMotion) {
      const cards = [...recent.children];
      const focusedIndex = cards.indexOf(focusedCard);
      // Sample the BounceCards spring once, then let the browser animate the transforms.
      const stiffness = 170;
      const damping = 2 * (1 - .85 * .55) * Math.sqrt(stiffness);
      const step = 1 / 240;
      let scale = .90;
      let velocity = 0;
      const frames = Array.from({ length: 37 }, (_, index) => {
        if (index > 0) {
          for (let substep = 0; substep < 4; substep++) {
            velocity += (stiffness * (1 - scale) - damping * velocity) * step;
            scale += velocity * step;
          }
        }
        return { transform: `scale(${index === 36 ? 1 : scale})`, opacity: Math.min(1, index / 12) };
      });
      cardEntrance = cards.map((card, index) => card.animate(frames, {
        duration: 420,
        delay: Math.abs(index - focusedIndex) * 45,
        fill: 'backwards',
      }));
      if (mailList.childElementCount > 0) mailList.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 160, delay: 170, fill: 'backwards',
      });
    }
  };
  window.syncHomeChatCapsule = state => {
    syncThinkingAnimation();
    const busy = state === 'thinking' || state === 'listening';
    if (busy) window.collapseHomeChatCards();
    status.hidden = !busy;
    contextSummary.hidden = busy;
  };
  window.syncHomeChatCapsule('companion');

  window.prepareHomeChatTransition = sourceCard => {
    if (appearancePhone.dataset.compareVersion === 'new') return;
    if (appearancePhone.classList.contains('chat') || !intro.getClientRects().length) return;
    const card = sourceCard || nearestCard();
    focusedCard = card;
    homeScroll = recent.scrollLeft;

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const frame = appearancePhone.getBoundingClientRect();
    const scale = frame.width / appearancePhone.offsetWidth;
    const overlay = document.createElement('div');
    overlay.className = 'figma-home-transition';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.inert = true;
    const rect = element => {
      const bounds = element.getBoundingClientRect();
      return {
        left: (bounds.left - frame.left) / scale,
        top: (bounds.top - frame.top) / scale,
        width: bounds.width / scale,
        height: bounds.height / scale,
      };
    };
    const snapshot = element => {
      const bounds = rect(element);
      const clone = element.cloneNode(true);
      Object.assign(clone.style, {
        position: 'absolute', margin: '0', right: 'auto', bottom: 'auto',
        ...Object.fromEntries(Object.entries(bounds).map(([key, value]) => [key, value + 'px'])),
      });
      overlay.append(clone);
      return { clone, bounds };
    };
    const character = snapshot(companionChange);
    const sources = [...recent.children]
      .filter(item => item !== card)
      .concat(card)
      .map(snapshot);
    const copy = [...intro.querySelectorAll(':scope > h1, :scope > p, :scope > .figma-resume-chat')]
      .filter(element => element.getClientRects().length).map(snapshot);
    appearancePhone.append(overlay);

    return () => {
      const easing = 'cubic-bezier(.22,.75,.25,1)';
      const move = ({ clone, bounds }, target, { duration, delay = 0, timing = easing }) => {
        const end = rect(target);
        const scale = Math.min(end.width / bounds.width, end.height / bounds.height);
        const x = end.left + (end.width - bounds.width * scale) / 2 - bounds.left;
        const y = end.top + (end.height - bounds.height * scale) / 2 - bounds.top;
        return clone.animate([
          { transform: 'none' },
          { transform: `translate(${x}px, ${y}px) scale(${scale})` },
        ], { duration, delay, easing: timing, fill: 'forwards' });
      };
      const avatarMotion = move(character, avatar, { duration: 210 });
      const cardDelay = 190;
      const cardDuration = 460;
      const stagger = 85;
      const cardEnd = cardDelay + cardDuration + (sources.length - 1) * stagger;
      const cardMotions = sources.map((source, index) => {
        const delay = cardDelay + index * stagger;
        source.clone.animate([{ opacity: 1 }, { opacity: 0 }], {
          delay: delay + cardDuration - 140, duration: 140, fill: 'forwards',
        });
        return move(source, capsule, { delay, duration: cardDuration, timing: 'linear' });
      });
      character.clone.animate([{ opacity: 1 }, { opacity: 0 }], {
        delay: 145, duration: 65, fill: 'forwards',
      });
      copy.forEach(({ clone }) => clone.animate([
        { transform: 'translateY(0)', opacity: 1 },
        { transform: 'translateY(-24px)', opacity: 0 },
      ], { duration: 150, easing, fill: 'forwards' }));
      avatar.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 145, duration: 65, fill: 'backwards' });
      capsule.animate([{ opacity: 0 }, { opacity: 1 }], { delay: cardEnd - 100, duration: 100, fill: 'backwards' });
      chatScroll.animate([{ opacity: 0 }, { opacity: 1 }], { delay: cardEnd - 40, duration: 120, fill: 'backwards' });
      Promise.allSettled([avatarMotion.finished, ...cardMotions.map(motion => motion.finished)]).then(() => overlay.remove());
    };
  };
  const syncAppearance = () => {
    syncThinkingAnimation();
    identityName.textContent = appearancePhone.dataset.characterName;
    appearanceImage.src = appearancePhone.dataset.appearance === 'cloud'
      ? asset('1cf12-compact.png')
      : appearancePhone.dataset.appearanceImage;
  };
  syncAppearance();
  new MutationObserver(syncAppearance).observe(appearancePhone, {
    attributes: true,
    attributeFilter: ['data-appearance'],
  });
  const prompts = ['这张卡片讲了什么', '聊聊 Hong Kong', '播放这张卡片'];
  function bindPlaylistSave(save, title, tracks) {
    let savedId;
    save.onclick = () => {
      if (!savedId) {
        try {
          const key = 'dj-scenario-playlists-v1';
          const stored = JSON.parse(localStorage.getItem(key) || '[]');
          const playlists = Array.isArray(stored) ? stored : [];
          const id = crypto.randomUUID();
          localStorage.setItem(key, JSON.stringify([{ id, title, songs: tracks }, ...playlists]));
          savedId = id;
        } catch {
          if (save.querySelector('img')) window.setDJStatus('保存失败，重试');
          else save.textContent = '保存失败，重试';
          return;
        }
      }
      if (!save.querySelector('img')) save.textContent = '查看歌单 ›';
      document.querySelector('[data-open-library]').click();
      document.querySelector('[data-library-tab="components"]').click();
      const saved = document.querySelector(`[data-saved-playlist="${savedId}"]`);
      saved?.scrollIntoView({ block: 'nearest' });
      if (saved) window.pointToSavedPlaylist(saved);
    };
  }

  window.buildSongListCard = ({ title, tracks, source, resumeAt = 0, subtitle = '', albums = null }) => {
    const card = document.createElement('section');
    card.className = 'figma-chat-track-card';
    card.style.setProperty('--card-art', 'url("' + tracks[0].img + '")');
    card.innerHTML = '<h3></h3><p></p>';
    card.querySelector('h3').textContent = title;
    card.querySelector('p').textContent = albums ? subtitle : tracks.length + ' 首精选曲目' + (subtitle ? ' · ' + subtitle : '');
    if (albums) {
      card.classList.add('figma-album-card');
      for (const album of albums) {
        const row = document.createElement('div');
        row.className = 'figma-album-row';
        row.innerHTML = '<img alt=""><span><strong></strong><small></small></span>';
        row.querySelector('img').src = album.tracks[0].img;
        row.querySelector('strong').textContent = album.title;
        row.querySelector('small').textContent = album.artist;
        const item = document.createElement('div');
        item.className = 'figma-album-item';
        const favorite = document.createElement('button');
        favorite.type = 'button';
        favorite.className = 'figma-album-favorite';
        favorite.setAttribute('aria-label', '收藏专辑 ' + album.title);
        const key = 'aiq-album-favorite:' + JSON.stringify([album.artist, album.title]);
        const icon = document.createElement('img');
        icon.src = 'assets/aiq-favorite-outline-white.svg';
        icon.alt = '';
        const selectedIcon = document.createElement('img');
        selectedIcon.src = 'assets/aiq-favorite-filled-white.svg';
        selectedIcon.alt = '';
        favorite.append(icon, selectedIcon);
        favorite.dataset.albumFavorite = key;
        favorite.setAttribute('aria-pressed', String(localStorage.getItem(key) === 'true'));
        favorite.onclick = () => {
          const pressed = favorite.getAttribute('aria-pressed') !== 'true';
          localStorage.setItem(key, String(pressed));
          for (const button of document.querySelectorAll('.figma-album-favorite')) {
            if (button.dataset.albumFavorite === key) button.setAttribute('aria-pressed', String(pressed));
          }
        };
        item.append(row, favorite);
        card.append(item);
      }
    } else {
      card.insertAdjacentHTML('beforeend', '<div class="figma-chat-track-actions"><button type="button"><span class="playlist-add-icon" aria-hidden="true"></span>加到歌单</button><button type="button"><span class="playlist-play-icon" aria-hidden="true"></span>全部播放</button></div>');
      const [save, playAll] = card.querySelectorAll('button');
      bindPlaylistSave(save, title, tracks);
      playAll.onclick = () => window.djQueue.playTracks(tracks, 0, { title, source, keepChat: true, startAt: resumeAt });
      card.append(buildSongList({ title, tracks, source, resumeAt }));
    }
    return card;
  };

  window.buildRecommendedTracks = options => {
    const { tracks } = options;
    const list = buildSongList(options);
    if (tracks.length !== 1) return list;
    const [track] = tracks;
    const [play, favorite, next] = list.firstElementChild.children;
    const card = document.createElement('section');
    card.className = 'single-track-card';
    card.innerHTML = '<img class="single-track-cover" alt=""><div class="single-track-info"><h3></h3><p></p></div><div class="single-track-actions"></div>';
    const cover = card.querySelector('.single-track-cover');
    cover.src = options.aptPreview ? 'assets/single-track/apt-reference.png' : track.img;
    card.classList.toggle('single-track-apt-preview', Boolean(options.aptPreview));
    if (options.cardColor) card.style.setProperty('--single-track-color', options.cardColor);
    if (!options.aptPreview && !options.cardColor) extract(track.img, track.id).then(result => {
      if (!result?.groups.length) return;
      const { h, achro } = pick(result.groups);
      const { hex } = magicOf(h, achro);
      const channels = hex.slice(1).match(/../g).map(channel => {
        const value = parseInt(channel, 16) / 255;
        return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
      });
      const luminance = .2126 * channels[0] + .7152 * channels[1] + .0722 * channels[2];
      card.style.setProperty('--single-track-color', hex);
      card.classList.toggle('single-track-dark-ink', luminance > .179);
    });
    card.querySelector('h3').textContent = track.t;
    card.querySelector('p').textContent = track.a;
    if (track.note) {
      const note = document.createElement('p');
      note.className = 'single-track-note';
      note.textContent = track.note;
      card.querySelector('.single-track-info').append(note);
    }
    const save = document.createElement('button');
    save.type = 'button';
    save.setAttribute('aria-label', '加到歌单');
    bindPlaylistSave(save, track.t, tracks);
    const actions = card.querySelector('.single-track-actions');
    for (const [button, icon] of [[next, 'f4f3c'], [favorite, null], [save, '1b3d6'], [play, '81740']]) {
      button.className = 'single-track-action';
      if (icon) {
        const image = document.createElement('img');
        image.alt = '';
        image.src = 'assets/single-track/' + icon + '.svg';
        button.replaceChildren(image);
      } else {
        button.replaceChildren();
        button.classList.add('single-track-favorite');
        for (const src of ['aiq-favorite-outline-white.svg', 'aiq-favorite-filled-white.svg']) {
          const image = document.createElement('img');
          image.alt = '';
          image.src = 'assets/' + src;
          button.append(image);
        }
      }
      actions.append(button);
    }
    play.classList.add('single-track-play');
    return card;
  };

  window.buildSongList = buildSongList;

  function buildSongList({ title, tracks, source, resumeAt = 0 }) {
    const playTrack = index => window.djQueue.playTracks(tracks, index, { title, source, keepChat: true, startAt: index === 0 ? resumeAt : 0 });
    const list = document.createElement('ol');
    list.className = 'figma-card-chat-tracks';
    list.setAttribute('aria-label', title + '精选曲目');
    tracks.forEach((track, index) => {
      const row = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', '播放 ' + track.t);
      button.innerHTML = '<img alt=""><span><b></b><small></small></span>';
      button.querySelector('img').src = track.img;
      button.querySelector('b').textContent = track.t;
      button.querySelector('small').textContent = track.a;
      button.onclick = () => playTrack(index);
      const next = document.createElement('button');
      next.type = 'button';
      next.className = 'figma-track-action';
      next.setAttribute('aria-label', '下一首播放 ' + track.t);
      next.innerHTML = '<img src="' + asset('69516.svg') + '" alt="">';
      next.onclick = () => {
        window.djQueue.enqueue(window.djQueue.resolveTrack(track, title));
        window.setDJStatus('已安排《' + track.t + '》');
      };
      const favorite = document.createElement('button');
      favorite.type = 'button';
      favorite.className = 'figma-track-action figma-track-favorite';
      favorite.setAttribute('aria-label', '收藏 ' + track.t);

      const trackId = window.djQueue.resolveTrack(track, title);
      favorite.setAttribute('aria-pressed', String(liked.has(trackId)));
      favorite.onclick = () => {
        if (liked.has(trackId)) liked.delete(trackId);
        else liked.add(trackId);
        favorite.setAttribute('aria-pressed', String(liked.has(trackId)));
        syncFavorite();
      };
      row.append(button, favorite, next);
      list.append(row);
    });
    return list;
  }


  const replyAboutCard = async (text, steps) => {
    const context = cardContext;
    const isIceland = context === 'iceland';
    const isApt = context === 'apt';
    const tracks = isApt ? aptTracks : isIceland ? dayTracks : hotspotTracks;
    const title = isApt ? apt.t : isIceland ? dayTitle : topic;
    const source = isApt ? portraitCard : isIceland ? dayCard : hotspot;
    const progress = steps ? await think(steps) : undefined;
    if (context !== cardContext) return;
    const card = window.buildSongListCard({ title, tracks, source, resumeAt: isApt ? 102 : 0 });
    const suggestions = context === 'hong-kong' ? prompts
      : context === 'apt' ? ['继续听 APT.', '聊聊这首歌的节奏']
      : ['播放冰岛回忆', '聊聊这天的听歌顺序'];
    const paragraphs = text.split('<br><br>');
    const lastParagraph = paragraphs.pop();
    for (const [index, paragraph] of paragraphs.entries()) {
      await ai(paragraph, null, null, progress, [], { showFooter: false, continuation: index > 0 });
      if (context !== cardContext) return;
    }
    await ai(lastParagraph, suggestions, card, paragraphs.length ? undefined : progress, [
      '《' + title + '》这组有 ' + tracks.length + ' 首。可以先听《' + tracks[0].t + '》，也可以从下面挑一首接着聊。',
    ], { continuation: paragraphs.length > 0 });
  };
  hotspotChat.onclick = () => {
    cardContext = 'hong-kong';
    openChat(false, hotspot);
    replyAboutCard('这张卡片把 The Weeknd 的香港一夜整理成了一段从开场到安可的收听回顾：按四晚演出记录串起 37 首歌，也把《Hong Kong》留在这一夜。<br><br>我们可以聊这条选曲线索，也可以从《Hong Kong》这个城市记忆的落点聊起。你想先听，还是先聊？', ['读取香港演出回顾', '整理相关曲目']);
  };
  const aptReply = '记得你喜欢鼓点清楚、容易跟着打拍子的歌。我从你上次停下的 01:42 接着放《APT.》。后面排了《LOVE DIVE》和《Golden》：《LOVE DIVE》的律动更松一点，《Golden》的副歌更亮，想顺着这股劲听下去，可以接着放。';
  portraitChat.onclick = () => {
    cardContext = 'apt';
    openChat(false, portraitCard);
    window.djQueue.playTracks(aptTracks, 0, { title: apt.t, source: portraitCard, keepChat: true, startAt: 102 });
    replyAboutCard(aptReply, ['回看上次收听进度', '整理歌曲卡片']);
  };
  window.hasMusicCardContext = () => cardContext !== null;
  const playDay = index => window.djQueue.playTracks(dayTracks, index, { title: dayTitle, source: dayCard, keepChat: true });
  const dayPage = document.createElement('section');
  dayPage.className = 'day-memory-page space-backplate';
  dayPage.hidden = true;
  dayPage.setAttribute('aria-labelledby', 'day-memory-title');
  dayPage.innerHTML = `
    <button class="day-memory-back" type="button" aria-label="返回首页">‹</button>
    <header>
      <div class="day-memory-art" aria-hidden="true"></div>
      <p>The Day · 10 月 2 日 · 冰岛</p>
      <h1 id="day-memory-title">冰岛·冬天的 14 首回忆</h1>
      <p>那天从 IVE 听起，入夜又遇见了《Emotions》。</p>
      <p>26 次播放 · 霍芬 22 次 · 阿克雷里 3 次</p>
      <button class="day-memory-play" type="button">重听这一天</button>
    </header>
    <h2>从早到晚</h2>
    <p class="day-memory-note">当前可重听 3 首示例曲目。</p>`;
  dayPage.querySelector('.day-memory-art').append(dayCard.querySelector('.day-stack').cloneNode(true));
  const dayList = buildSongList({ title: dayTitle, tracks: dayTracks, source: dayCard });
  const moments = ['晨间 · 从 IVE 开始', '白天 · 听到成员 Solo', '入夜 · 《Emotions》收尾'];
  Array.from(dayList.children).forEach((row, index) => {
    const moment = document.createElement('h3');
    moment.textContent = moments[index];
    row.append(moment);
  });
  dayPage.append(dayList);
  const dayPhone = dayCard.closest('.phone');
  dayPhone.append(dayPage);
  const dayBack = dayPage.querySelector('.day-memory-back');
  window.mountSpaceActions(dayPage, () => dayBack.click(), '冰岛·冬天的 14 首回忆');
  dayBack.onclick = () => {
    dayPage.hidden = true;
    dayChat.focus({ preventScroll: true });
  };
  dayPage.addEventListener('keydown', event => {
    if (event.key === 'Escape') dayBack.click();
  });
  dayPage.querySelector('.day-memory-play').onclick = () => playDay(0);
  const syncDayMoment = () => {
    const activeTitle = window.djQueue.isSource(dayCard) && playing ? SONGS[si]?.t : null;
    Array.from(dayList.children).forEach((row, index) => {
      row.classList.toggle('is-current', activeTitle === dayTracks[index].t);
    });
  };
  const dayPlaybackObserver = new MutationObserver(syncDayMoment);
  for (const id of ['cmpT', 'cmpP']) {
    dayPlaybackObserver.observe(document.getElementById(id), { childList: true, attributes: true });
  }
  dayChat.setAttribute('aria-label', '打开冰岛冬天的回忆');
  dayChat.onclick = () => {
    dayPage.hidden = false;
    dayPage.scrollTop = 0;
    syncDayMoment();
    dayBack.focus({ preventScroll: true });
  };
  window.routeMusicCardReply = text => {
    if (!cardContext) return false;
    if (cardContext === 'run') {
      if (!/跑|热身|提速|起速|配速/.test(text)) return false;
      ai('前两首先稳住呼吸和步频，第 3 首再跟着鼓点提速。今天想轻松跑的话，可以全程保持舒服的速度。', [], runSongList());
      return true;
    }
    if (cardContext === 'sleep-goal') {
      if (/睡前歌|选歌|挑首|推荐.*歌/.test(text)) {
        const card = window.buildSongListCard({ title: '今晚睡前听', tracks: sleepTracks() });
        ai('想听熟悉的旋律，可以选《遇见》；想安静一点，也可以选最后一首纯雨声。', ['今晚只做 5 分钟'], card);
        return true;
      }
      if (/5\s*分钟|轻松|太累|没时间/.test(text)) {
        ai('今晚就做 5 分钟也可以。23:30 先把手机放下，听一小段音乐，剩下的时间安静坐一会儿。明晚再按原计划来。', ['挑首睡前歌']);
        return true;
      }
      if (/进度|打卡|完成|睡前|放松/.test(text)) {
        ai('目前完成了 2 次，今晚可以接着做第 3 次。按原计划留 15 分钟，时间紧就先做 5 分钟。', ['挑首睡前歌', '今晚只做 5 分钟']);
        return true;
      }
      cardContext = null;
      return false;
    }

    if (/跑步|通勤|下班|天气|雨天|收藏|我的画像|推荐别的/.test(text)) {
      cardContext = null;
      return false;
    }
    if (cardContext === 'apt') {
      if (/播放|继续听|接着听|放来听/.test(text)) {
        window.djQueue.playTracks(aptTracks, 0, { title: apt.t, source: portraitCard, keepChat: true, startAt: 102 });
        ai('已从 01:42 接着模拟播放《APT.》。');
      } else {
        replyAboutCard('《APT.》最容易让人记住的是反复喊出的副歌，像大家轮流接话。你上次听到 01:42，可以接着听，也可以聊聊这首歌的节奏。');
      }
      return true;
    }
    if (cardContext === 'iceland') {
      if (/播放|放来听|听听|开始听/.test(text)) {
        const index = dayTracks.findIndex(track => text.toLowerCase().includes(track.t.toLowerCase()));
        playDay(Math.max(0, index));
        ai(`正在模拟播放《${SONGS[si].t}》。`);
      } else {
        replyAboutCard('霍芬占了当天 26 次播放里的 22 次。歌单可以按三个时刻来重听：早上的《LOVE DIVE》、接着听的《APT.》，还有夜里的《Emotions》。');
      }
      return true;
    }
    if (/播放|放来听|听听|开始听/.test(text)) {
      if (!window.djQueue.isSource(hotspot)) {
        window.djQueue.playTracks(hotspotTracks, 0, { title: topic, source: hotspot, keepChat: true });
      } else if (!playing) document.getElementById('cmpP').click();
      replyAboutCard(`已经接上 The Weeknd 的音乐，正在播放《${SONGS[si].t}》。你可以继续和我聊这张卡片，底部播放条随时可以暂停。`, ['确认要播放的卡片', '准备相关曲目']);
    } else if (/Hong\s*Kong|城市|香港这首/i.test(text)) {
      replyAboutCard('卡片特意把《Hong Kong》留在这一夜。可以把它看作这份回顾的城市记忆：除了从开场到安可的选曲线索，也留住了「在香港听到这些音乐」的感受。<br><br>你更想聊这首歌，还是这种用一首歌记住一座城市的感觉？');
    } else {
      replyAboutCard('这张卡片的重点是一段连续的音乐回顾：以 The Weeknd 的香港演出为线索，把四晚的 37 首歌串起来，从开场听到安可，再以《Hong Kong》留下这一夜的记忆。<br><br>如果想顺着听，可以直接播放；如果想聊，我们可以继续聊选曲的连贯感，或者那首让你记住现场的歌。');
    }
    return true;
  };
  const syncCardPlayback = () => {
    const kpopActive = playing && window.djQueue.isSource(kpop);
    kpopPlay.querySelector('img').src = kpopActive ? asset('e06df.svg') : recommendationArt('ea585.svg');
    kpopPlay.setAttribute('aria-pressed', String(kpopActive));
    kpopPlay.setAttribute('aria-label', kpopActive ? '暂停 K-Pop 新歌' : '播放 K-Pop 新歌');
    [[hotspot, '.hotspot-action', topic], [runCard, '.hotspot-action', runTitle], [dayCard, '.day-action', dayTitle], [portraitCard, '.portrait-play', 'APT.']].forEach(([card, selector, label]) => {
      const active = playing && window.djQueue.isSource(card);
      const action = card.querySelector(selector);
      action.src = asset(active ? ((card === hotspot || card === runCard) ? 'f634d.svg' : 'e06df.svg') : '81740.svg') + '?v=2';
      if (!active && (card === hotspot || card === portraitCard)) {
        action.src = recommendationArt('ea585.svg');
      }
      action.alt = active ? '暂停' : '播放';
      const control = card === hotspot ? hotspotPlay : card === dayCard ? dayPlay : card === runCard ? runPlay : portraitPlay;
      control.setAttribute('aria-pressed', String(active));
      const verb = active ? '暂停' : card === portraitCard ? '继续收听' : '播放';
      control.setAttribute('aria-label', `${verb} ${label}`);
      if (card === runCard && spaceRunCard) {
        const spacePlay = spaceRunCard.querySelector('.figma-hotspot-play');
        spacePlay.querySelector('img').src = action.src;
        spacePlay.setAttribute('aria-pressed', String(active));
        spacePlay.setAttribute('aria-label', control.getAttribute('aria-label'));
      }

    });
  };
  new MutationObserver(syncCardPlayback).observe(document.getElementById('cmpP'), { childList: true, attributes: true });
  new MutationObserver(syncCardPlayback).observe(document.getElementById('cmpT'), { childList: true });
  syncCardPlayback();
  const greeting = intro.querySelector(':scope > p');
  const cardGreetings = [
    [hotspot, '今晚从 The Weeknd 的香港一夜开始。先听熟悉的声音，再慢慢换个感觉。'],
    [runCard, '今天跑步计划第 8 天。先用两首歌稳住节奏，第 3 首再慢慢提速。'],
    [portraitCard, '上次《APT.》听到 01:42。今天想接着听的话，我帮你留着那个位置。'],
    [dayCard, '想起你在冰岛听过的那些歌。从早上的 IVE，到夜里的《Emotions》，要不要再听一遍？'],
  ];
  let greetingTarget = '';
  let greetingTimer;
  const syncGreeting = () => {
    const viewport = recent.getBoundingClientRect();
    if (!viewport.width) return;
    let activeGreeting = '';
    let mostVisible = 0;
    for (const [card, copy] of cardGreetings) {
      const bounds = card.getBoundingClientRect();
      const visible = Math.max(0, Math.min(bounds.right, viewport.right) - Math.max(bounds.left, viewport.left));
      if (visible > mostVisible) {
        mostVisible = visible;
        activeGreeting = copy;
      }
    }
    if (!activeGreeting || activeGreeting === greetingTarget) return;
    greetingTarget = activeGreeting;
    clearInterval(greetingTimer);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      greeting.textContent = activeGreeting;
      return;
    }
    const characters = Array.from(activeGreeting);
    let count = 0;
    greeting.textContent = '';
    greetingTimer = setInterval(() => {
      greeting.textContent += characters[count++];
      if (count === characters.length) clearInterval(greetingTimer);
    }, 28);
  };
  recent.addEventListener('scroll', syncGreeting, { passive: true });
  syncGreeting();
  const releaseScenario = window.musicScenarios.findIndex(scenario => scenario.title === '新专辑预约提醒');
  if (releaseScenario < 0) return;

  const addReplyActions = (body, copy, variants) => {
    const actions = document.createElement('div');
    actions.className = 'figma-reply-actions';
    actions.setAttribute('role', 'group');
    actions.setAttribute('aria-label', '回复操作');
    const feedback = document.createElement('span');
    feedback.className = 'figma-reply-feedback';
    feedback.setAttribute('role', 'status');
    const makeAction = (label, icon, run) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', label);
      button.title = label;
      const image = document.createElement('img');
      image.src = asset(icon);
      image.alt = '';
      button.append(image);
      button.onclick = run;
      actions.append(button);
      return button;
    };
    const copyText = async success => {
      try {
        await navigator.clipboard.writeText(copy.innerText);
        feedback.textContent = success;
      } catch {
        feedback.textContent = '复制失败';
      }
    };
    makeAction('复制', '80925.svg', () => copyText('已复制'));
    const like = makeAction('点赞', 'ed68c.svg', () => {
      const pressed = like.getAttribute('aria-pressed') !== 'true';
      like.setAttribute('aria-pressed', String(pressed));
      feedback.textContent = pressed ? '已点赞' : '已取消点赞';
    });
    like.setAttribute('aria-pressed', 'false');
    makeAction('转发', 'de4e6.svg', async () => {
      const data = { text: copy.innerText };
      if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
        try {
          await navigator.share(data);
        } catch (error) {
          if (error.name !== 'AbortError') feedback.textContent = '转发失败';
        }
      } else {
        await copyText('已复制，可粘贴转发');
      }
    });
    actions.append(feedback);
    let variant = 0;
    makeAction('刷新', 'c59c0.svg', () => {
      if (variants.length > 1) {
        variant = (variant + 1) % variants.length;
        copy.textContent = variants[variant];
      } else if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        copy.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 220 });
      }
      feedback.textContent = '已刷新回复';
    });
    body.append(actions);
  };

  window.appendChatReplyFooter = (body, copy, suggestions, variants = []) => {
    addReplyActions(body, copy, variants.length ? variants : [copy.innerText]);
    const group = document.createElement('div');
    group.className = 'figma-card-chat-suggestions';
    group.setAttribute('aria-label', '快捷回复');
    const options = suggestions?.length ? suggestions : ['推荐几首适合现在听的歌', '接着当前这首推荐'];
    for (const option of options) {
      const [label, onClick] = typeof option === 'string' ? [option, () => handle(option)] : option;
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.onclick = onClick;
      group.append(button);
    }
    body.append(group);
  };

  const appendReleaseReply = (variants, songList, suggestions) => {
    const message = document.createElement('div');
    message.className = 'msg ai';
    const body = document.createElement('div');
    body.className = 'body';
    const copy = document.createElement('div');
    copy.className = 'txt';
    copy.textContent = variants[0];
    body.append(copy);
    if (songList !== undefined) body.append(window.buildScenarioSongList(songList, { showActions: false }));
    window.appendChatReplyFooter(body, copy, suggestions, variants);
    message.append(body);
    stream.append(message);
    return body;
  };

  const directRelease = tiledRecommendations;
  if (directRelease) mailList.remove();

  window.setTimeout(() => {
    const choices = [
      ['和我常听的有什么不同？', [
        '你常听的《简单爱》更靠吉他和人声带着走。《NEON》这次的试听示例则偏合成器和更鲜明的节拍。可以先听开头，感受两首歌怎么起步。',
        '可以先比鼓点和人声。用《简单爱》作参照，你熟悉的是自然的吉他节奏，这次示例想带你听更明亮的电子质感。',
      ]],
      ['再找几首这样的', [
        '我挑了两首副歌抓耳的歌接着听。《LOVE DIVE》更松一点，《Golden》的副歌更亮。',
        '想沿着这个方向听，可以先从《LOVE DIVE》的律动过渡，再听《Golden》更明亮的副歌。',
      ], true],
    ];
    const suggestions = choices.map(([label, variants, withTracks]) => [label, () => {
      addMe(label, true);
      const reply = appendReleaseReply(variants);
      if (withTracks) {
        const card = window.buildSongListCard({ title: '相似推荐', tracks: [dayTracks[0], SONGS[3]] });
        reply.insertBefore(card, reply.querySelector('.figma-reply-actions'));
      }
      pinReplyStart(reply.parentElement);
    }]);
    const releaseVariants = [
      '你订阅的 A2O LITE 发新歌了。《NEON》可以试听。想看看它和你常听的歌有什么不同，还是顺着这个风格再找几首？',
      'A2O LITE 的《NEON》上线了，我把试听放在这里。可以聊聊它和你常听的歌有什么不同，也可以接着找几首相似的。',
    ];
    if (directRelease) {
      const reply = appendReleaseReply(['今天的音乐运势来了。抽一张音签，看看今天适合听什么。']);
      reply.insertBefore(window.buildDailyFortuneCard(), reply.querySelector('.figma-reply-actions'));
      playMailAnimation();
      if (document.querySelector('#workspace-tab-chat[aria-selected="true"]') && homeContext.hidden) {
        pinReplyStart(reply.parentElement);
      }
      return;
    }

    const resumePrevious = resumeChat.onclick;
    const unreadUpdates = [];
    let previousReleaseUpdate = null;
    const syncUnread = () => {
      const latest = unreadUpdates.at(-1);
      resumeChat.classList.toggle('is-speaking', Boolean(latest));
      resumeChat.textContent = latest ? latest.label.replace(/^●\s*|\s*›$/g, '') : '继续上次聊天 ›';
      showResume();
      resumeChat.onclick = latest ? () => readUpdates(unreadUpdates.splice(0)) : resumePrevious;
      syncContextLabel();
    };
    const readUpdates = updates => {
      for (const update of updates) update.notice.remove();
      syncUnread();
      let firstUnreadMessage;
      for (const update of updates) {
        const isContinuation = previousReleaseUpdate?.parentElement === stream.lastElementChild
          && Boolean(previousReleaseUpdate);
        const reply = appendReleaseReply(update.variants, update.songList, suggestions);
        previousReleaseUpdate?.querySelector('.figma-reply-actions')?.remove();
        previousReleaseUpdate?.querySelector('.figma-card-chat-suggestions')?.remove();
        if (isContinuation) reply.parentElement.classList.add('reply-continuation');
        previousReleaseUpdate = reply;
        firstUnreadMessage ??= reply.parentElement;
      }
      openChat(true);
      if (firstUnreadMessage) pinReplyStart(firstUnreadMessage);
    };
    const publishUpdate = (label, variants, songList) => {
      const notice = document.createElement('button');
      notice.type = 'button';
      notice.className = 'figma-mail-notice';
      const title = document.createElement('strong');
      title.textContent = label.replace(/^●\s*|\s*›$/g, '');
      const caption = document.createElement('span');
      caption.textContent = '懒懒的来信 · 点击查看';
      notice.append(title, caption);
      const update = { label, variants, songList, notice };
      notice.onclick = () => {
        window.collapseHomeChatCards();
        readUpdates(unreadUpdates.splice(unreadUpdates.indexOf(update), 1));
        contextSummary.focus({ preventScroll: true });
      };
      unreadUpdates.push(update);
      mailList.prepend(notice);
      syncUnread();
      playMailAnimation();
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        resumeChat.animate([
          { opacity: 0, transform: 'translate(-5px, 5px) scale(.94)' },
          { opacity: 1, transform: 'none' },
        ], { duration: 220, easing: 'ease-out' });
      }
    };

    publishUpdate('● A2O LITE 发新歌了 ›', releaseVariants, releaseScenario);

    window.setTimeout(() => {
      publishUpdate('● 听听《NEON》开头的鼓点 ›', [
        '试听时可以留意《NEON》开头的合成器和鼓点。我可以用你常听的《简单爱》做个对照，听听两首歌怎么起步。',
        '听《NEON》时可以先留意节奏。想知道它和《简单爱》的开头有什么不同，可以接着聊。',
      ]);
    }, 10000);

    window.setTimeout(() => {
      publishUpdate('● 给你挑了两首像《NEON》的歌 ›', [
        '如果你喜欢《NEON》的律动，我想到两首可以接着听的歌。点「再找几首这样的」，我把它们列给你。',
        '想沿着《NEON》的节奏继续听？我挑了两首副歌抓耳的歌，可以接着试试。',
      ]);
    }, 20000);
  }, directRelease ? 20000 : 2000);

  const homePlaylists = [
    [portraitChat, 'apt', 'APT. · 接着听', [...aptTracks, SONGS[4], SONGS[5], SONGS[7]]],
    [dayChat, 'day', '冰岛 · 冬天的 14 首回忆', [...dayTracks, SONGS[4], SONGS[6], SONGS[7], SONGS[1], SONGS[8]]],
    [hotspotChat, 'weeknd', topic, [...hotspotTracks, ...['Baptized in Fear', 'Open Hearts', 'Wake Me Up'].map(t => ({ t, a: 'The Weeknd', img: asset('9c581.png'), d: 220 }))]],
    [runCard.querySelector('.figma-hotspot-chat'), 'run', runPlaylistTitle, [...runTracks, SONGS[0], SONGS[5], SONGS[7]]],
  ];
  for (const [entry, id, title, songs] of homePlaylists) {
    entry.setAttribute('aria-label', '打开歌单 ' + title);
    entry.onclick = () => {
      document.querySelector('[data-open-library]').click();
      window.openInteractivePlaylist({
        id, title, songs, builtinKey: 'dj-home-playlist-v3-' + id,
        onBack: () => {
          document.querySelector('[data-open-chat]').click();
          entry.focus({ preventScroll: true });
        },
      });
    };
    if (id === 'run') window.openAssistantRunningSpace = entry.onclick;
  }

})();
