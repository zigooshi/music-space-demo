// Scenario-specific information followed by a concrete song-list card.
(() => {
  const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 11 7-11 7z" fill="currentColor"/></svg>';
  const saveIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21H4V3h12l4 4zM7 3v6h9V3M7 21v-8h10v8"/></svg>';
  const savedIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg>';
  const savedKey = 'dj-scenario-playlists-v1';
  const readSaved = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(savedKey) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch { return []; }
  };
  const known = (index, note) => ({ ...SONGS[index], index, note });
  const sample = (title, artist, image, note) => ({ t: title, a: artist, img: `assets/playlist-${image}.jpg`, note });
  // Additional selections and release metadata are authored fixtures, not live catalog results.
  const lists = [
    { title: '天凉了，听一点暖的', subtitle: '从熟悉的国语，慢慢转到粤语', songs: [known(6, '温柔开场'), sample('富士山下', '陈奕迅', 'quiet-shore', '粤语 · 把节奏放慢'), sample('喜帖街', '谢安琪', 'lunch-light', '粤语 · 延续暖意')] },
    { title: '匹配结果与相似旋律', subtitle: '先确认第一首，再听相似的器乐', songs: [sample('Rain Day · 器乐版', '吉他独奏 · 匹配结果示意', 'rain', '匹配度中等'), sample('Afternoon at Satie’s', '吉他独奏 · 版本示意', 'lunch-window', '相似旋律'), sample('River Flows in You', 'Yiruma', 'glass-gradient', '换一种钢琴音色')] },
    { title: '从 90 年代往后听', subtitle: '年代探索 · 示例曲目', songs: [sample('如风', '王菲', 'rain', '90 年代起点'), sample('富士山下', '陈奕迅', 'quiet-shore', '抒情流行'), sample('明年今日', '陈奕迅', 'night', '男声独唱'), sample('心淡', '容祖儿', 'lunch-light', '女声独唱'), sample('可惜我是水瓶座', '杨千嬅', 'rain', '继续往外听')] },
    { title: '那段时间的 5 首', subtitle: '从熟悉的拨弦声重新开始', songs: [sample('Rain Day', '吉他独奏 · 文档曲目示意', 'rain', '那时常听'), sample('Afternoon at Satie’s', '吉他独奏 · 文档曲目示意', 'lunch-window', '同专辑示意'), sample('Kiss the Rain', 'Yiruma', 'quiet-shore', '钢琴'), sample('Wind Song', '押尾光太郎', 'travel-green', '木吉他'), sample('One Summer’s Day', '久石让', 'lunch-light', '轻声收尾')] },
    { title: '新歌与他的其他作品', subtitle: '先听新作，再回到熟悉的声音', songs: [sample('新歌（演示）', '王俊凯', 'night', '新上线'), sample('树读', '王俊凯', 'travel-green', '他的其他作品'), sample('流星', '王俊凯', 'city-lights', '他的其他作品')] },
    { title: '今晚，慢慢收轻', subtitle: '5 首夜间选曲 · 从钢琴到环境声', songs: [sample('Kiss the Rain', 'Yiruma', 'rain', '轻柔开场'), sample('One Summer’s Day', '久石让', 'lunch-light', '留一点空间'), sample('Wind Song', '押尾光太郎', 'quiet-shore', '木吉他'), sample('Weightless', 'Marconi Union', 'night', '少一点人声'), sample('Rain Sounds For Sleep', 'Silent Chills', 'blue-waterfront', '安静收尾')] },
    { title: '日语听力 · 第 1 站', subtitle: '先跟上旋律，再试着听清一句', songs: [sample('ひまわりの約束', '秦基博', 'morning-park', '从这一首开始'), sample('未来へ', 'Kiroro', 'travel-seaside', '试着跟唱副歌'), sample('糸', '中島みゆき', 'quiet-shore', '留意句子停顿'), sample('やさしさに包まれたなら', '松任谷由実', 'lunch-light', '换一种女声音色'), sample('花束を君に', '宇多田ヒカル', 'lunch-window', '接着往下听')] },
    { title: '最近收藏的歌曲', subtitle: '看看这些歌适合放进哪一组', songs: [known(4, '睡前'), known(2, '开车'), sample('富士山下', '陈奕迅', 'quiet-shore', '粤语老歌'), known(1, '开车'), sample('喜帖街', '谢安琪', 'lunch-light', '粤语老歌')] },
    { title: '今天的跑步音乐', subtitle: '热身 → 稳定节奏 → 放松', songs: [known(8, '热身'), known(7, '进入状态'), known(5, '跑步中段'), known(3, '再加一点劲'), known(6, '跑后放松')] },
    { title: '上次那组，接着听', subtitle: '路上 · 副歌跟得上', songs: [known(2, '从这首继续'), known(7, '接一点律动'), known(5, '保持精神'), known(8, '熟悉的副歌')] }
  ];
  const scenarioList = index => window.musicScenarios[index].songList || lists[window.musicScenarios[index].songListIndex ?? index];
  window.prepareScenarioSongs = index => {
    const ids = scenarioList(index).songs.filter(song => song.index !== undefined).map(song => song.index);
    if (ids.length) window.djQueue.updateOrder([si, ...ids.filter(id => id !== si)]);
  };
  window.buildScenarioSongList = (index, { showActions = true } = {}) => {
    const list = scenarioList(index);
    if (window.buildSongListCard) {
      return window.buildSongListCard({ title: list.title, subtitle: list.subtitle, tracks: list.songs });
    }
    const card = document.createElement('section');
    card.className = 'scenario-song-list';
    card.dataset.scenarioList = index;
    card.setAttribute('aria-label', list.title);
    const saved = readSaved().some(item => item?.title === list.title);
    const actions = showActions ? `<footer class="scenario-list-actions"><button type="button" class="scenario-list-play" data-list-action="play">${playIcon}全部播放</button><button type="button" data-list-action="save"${saved ? ' disabled' : ''}>${saved ? savedIcon + '已保存' : saveIcon + '保存歌单'}</button></footer>` : '';
    card.innerHTML = `<header><div><h4>${list.title}</h4><p>${list.subtitle}</p></div><span>${list.songs.length} 首</span></header><ol>${list.songs.map((song, position) => `<li><button type="button" class="scenario-song" data-track="${position}" aria-label="试听 ${escape(song.t)}"><img src="${escape(song.img)}" alt="" loading="lazy"><span class="scenario-song-info"><b>${escape(song.t)}</b><span>${escape(song.a)}</span><small>${escape(song.note)}</small></span><span class="scenario-song-play">${playIcon}</span></button></li>`).join('')}</ol>${actions}<p class="scenario-list-note">曲目与封面为场景示意</p><p class="scenario-song-receipt" role="status" aria-live="polite"></p>`;
    const receipt = card.querySelector('.scenario-song-receipt');
    const play = position => {
      const scroll = document.getElementById('cscroll');
      const top = scroll.scrollTop;
      window.djQueue.playTracks(list.songs, position, { title: list.title, keepChat: true, scene: window.musicScenarios[index].kind });
      openChat(true);
      scroll.scrollTop = top;
      card.querySelectorAll('[data-track]').forEach(row => {
        const selected = Number(row.dataset.track) === position;
        row.classList.toggle('is-selected', selected);
        row.setAttribute('aria-pressed', String(selected));
      });
    };
    card.addEventListener('click', event => {
      const action = event.target.closest('[data-list-action]');
      if (action?.dataset.listAction === 'play') {
        play(0);
        receipt.textContent = `正在按列表顺序播放全部 ${list.songs.length} 首歌曲（演示）。`;
        return;
      }
      if (action?.dataset.listAction === 'save') {
        try {
          const saved = readSaved();
          if (!saved.some(item => item?.title === list.title)) {
            saved.push({ scenario: index, title: list.title, songs: list.songs.map(({ t, a, img, note }) => ({ t, a, img, note })) });
            localStorage.setItem(savedKey, JSON.stringify(saved));
          }
          document.querySelectorAll(`[data-scenario-list="${index}"] [data-list-action="save"]`).forEach(button => {
            button.innerHTML = savedIcon + '已保存';
            button.disabled = true;
          });
          receipt.textContent = `「${list.title}」已保存到本机，共 ${list.songs.length} 首。`;
        } catch { receipt.textContent = '本机保存暂时不可用，请重试。'; }
        return;
      }
      const button = event.target.closest('[data-track]');
      if (!button) return;
      const position = Number(button.dataset.track);
      play(position);
      receipt.textContent = `已切换到《${list.songs[position].t}》，按这组顺序继续（演示）。`;
    });
    return card;
  };
  const tile = (label, image, note = '') => `<div class="scenario-tile"><img src="assets/playlist-${image}.jpg" alt=""><b>${label}</b>${note ? `<small>${note}</small>` : ''}</div>`;
  const ring = (value, center, label) => `<div class="scenario-ring" style="--progress:${value}%" role="img" aria-label="${label}"><div><b>${center}</b><small>${label}</small></div></div>`;
  const melody = `<svg class="scenario-curve" viewBox="0 0 300 75" role="img" aria-label="旋律音高走势示意"><path d="M0 55C20 55 25 12 45 22S70 64 90 39S125 2 145 27S170 68 190 42S225 18 245 35S275 60 300 15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`;
  const layouts = [
    () => `<div class="scenario-context-tags"><span>降温</span><span>通勤时段</span><span>国语 → 粤语</span></div><h4>天气变凉，音乐暖一点</h4><p>用靠近的人声、轻一些的鼓点，接住现在的心情。</p>`,
    () => `<div class="scenario-match"><div><small>你哼的旋律</small>${melody}<span>有效片段偏短</span></div>${tile('匹配到的旋律', 'glass-gradient', '器乐版 · 匹配度中等')}</div><p>先听 15 秒，确认后存入收藏</p>`,
    () => `<h4>粤语年代图</h4><p>已听 23 首 · 90 年代 0 首（示意）</p>
      <div class="scenario-era-grid">${[
        ['90 年代', '0 首', '推荐探索', 0],
        ['2000–07', '陈奕迅 9 首', '集中收听', 9],
        ['2008–15', '部分听过', '继续探索', 0],
        ['近年', '部分听过', '继续探索', 0]
      ].map(([era, count, label, dots], index) => `<button type="button" data-map-node="${index}" aria-label="探索 ${era}" aria-pressed="false"><b>${era}</b><small>${count}</small><span class="scenario-era-dots" aria-hidden="true">${dots ? '<i></i>'.repeat(dots) : ''}</span><small>${label}</small></button>`).join('')}</div>`,
    () => `<div class="scenario-timeline"><div><span>那段时间 · 去年</span>${tile('Rain Day', 'rain', '✓ 听过')}${tile('Afternoon at Satie’s', 'lunch-window', '✓ 同专辑')}</div><div><span>今天</span><div class="scenario-timeline-now">再见面<br><small>今年还没重新听过</small></div></div></div>`,
    () => `<div class="scenario-release-heading"><h4>新歌已上线</h4><span>新歌提醒</span></div><div class="scenario-release-main"><div class="scenario-release-cover"><img src="assets/playlist-night.jpg" alt="新作封面示意"><span>NEW</span></div><div><b>新歌（演示）</b><p>王俊凯 · 单曲</p><small>慢板 · 副歌干净</small></div></div><div class="scenario-release-footer"><span>你常听的歌手，有新声音了</span><button type="button" data-follow-artist aria-pressed="false">＋ 关注歌手</button></div><small>新作名称与封面为演示内容</small>`,
    () => `<div class="scenario-context-tags"><span>🌙 夜间</span><span>耳机</span><span>电量 40%</span></div><h4>把声音慢慢收轻</h4><svg class="scenario-night-curve" viewBox="0 0 300 90" role="img" aria-label="22点到凌晨2点，音量和节奏平缓下降"><path d="M0 16C60 12 65 34 110 38S220 65 300 72" stroke="currentColor" stroke-width="3" fill="none"/><path d="M0 40C70 28 95 53 145 57S240 73 300 80" stroke="currentColor" stroke-width="2" opacity=".35" fill="none"/></svg><div class="scenario-chart-labels"><span>22:00</span><span>00:00</span><span>02:00</span></div><p>5 首夜间选曲 · 定时 40 分钟自动关闭选项示意</p>`,
    () => `<h4>用日语歌练听力</h4>${ring(3.3, '0 / 30', '天 · 起步阶段')}<div class="scenario-learning-nodes">${[1, 2, 3, 4, 5].map(i => `<span>${i}<small>语速慢 · 咬字清</small></span>`).join('')}</div><small>每完成一周，解锁下一档难度（演示计划）</small>`,
    () => `<div class="scenario-collection-summary"><h4>收藏整理</h4><p><strong>508</strong> 首收藏</p></div>
      <p>勾选想保留的分组草稿</p>
      <div class="scene-organize scenario-collection-chart">${[['睡前', 38], ['开车', 52], ['粤语老歌', 63]].map(([name, count]) => `
        <label class="scenario-collection-branch">
          <input type="checkbox" checked>
          <b>${name}</b>
          <span class="scenario-collection-bar" aria-hidden="true"><i style="width:${count / 70 * 100}%"></i></span>
          <small>${count} 首</small>
        </label>`).join('')}</div>
      <ul class="scenario-collection-notes"><li><b>5 月上旬</b> · 集中收藏粤语老歌</li><li><b>2019 年至今</b> · 新裤子的歌一直留在收藏里</li></ul>
      <small>分组与数量为示意</small>`,
    () => `<h4>跑步 30 天</h4>${ring(26.7, '8 / 30', '天 · 今天继续')}<div class="scenario-week">${[1, 2, 3, 4, 5, 6, 7].map(i => `<span class="${i === 7 ? 'today' : 'complete'}">${i === 7 ? '今天' : '✓'}</span>`).join('')}</div><p>下一站 · 第 10 天，节奏提一档</p>`,
    () => `<div class="scenario-resume"><img src="assets/playlist-city-lights.jpg" alt=""><div><h4>路上 · 副歌跟得上</h4><small>车载已连接 · 续播示意</small></div></div><progress value="60" max="100" aria-label="歌单示例进度 60%"></progress><p>剩余约 28 分钟</p><div class="scenario-resume-actions">${['继续', '换提神的', '存为开车歌单'].map((label, i) => `<button type="button" data-resume="${i}">${label}</button>`).join('')}</div>`
  ];
  window.buildDialogueCard = index => {
    const card = document.createElement('div');
    card.className = `dialogue-scene v3-scenario scene-${index}`;
    const scenario = window.musicScenarios[index];
    card.innerHTML = scenario.cardMarkup || layouts[scenario.cardLayout ?? index]();
    card.addEventListener('click', event => {
      const node = event.target.closest('[data-map-node], [data-resume], [data-follow-artist]');
      if (!node) return;
      const note = document.createElement('p');
      note.className = 'scenario-local-receipt';
      note.setAttribute('role', 'status');
      card.querySelector('.scenario-local-receipt')?.remove();
      if (node.hasAttribute('data-map-node')) {
        note.textContent = ['可以从王菲《如风》切入，听听 90 年代粤语歌里的人声和留白。', '从熟悉的陈奕迅切入，可以沿《明年今日》听到《富士山下》。', '可以从谢安琪《喜帖街》切入，听粤语歌怎样写城市里的日常。', '这一站可以接着找近年的粤语女声，和前几站的唱法对照。'][Number(node.dataset.mapNode)];
        card.querySelectorAll('[data-map-node]').forEach(button => {
          button.classList.toggle('is-open', button === node);
          button.setAttribute('aria-pressed', String(button === node));
        });
      } else if (node.hasAttribute('data-follow-artist')) {
        const followed = node.getAttribute('aria-pressed') !== 'true';
        node.setAttribute('aria-pressed', String(followed));
        node.textContent = followed ? '已关注' : '＋ 关注歌手';
        note.textContent = followed ? '已关注王俊凯（本次演示），下次有新作再告诉你。' : '已取消本次演示中的关注。';
      } else {
        note.textContent = ['已确认续播的演示进度。', '已选「副歌明亮、鼓点清楚」的提神方向。', '「路上 · 副歌跟得上」已留为本次演示草稿。'][Number(node.dataset.resume)];
      }
      card.append(note);
    });
    return card;
  };
})();
