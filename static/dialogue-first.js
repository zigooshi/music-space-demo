// V4 conversation entry, version comparison, and recently opened Spaces.
(() => {
  const shell = document.querySelector('.phone');
  const stream = document.querySelector('#stream');
  if (!shell || !stream) return;

  function renderReplyMarkdown(markdown) {
    const inline = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    const marker = /^(?:([-+*])|(\d{1,9})[.)])\s+(.+)$/;
    return markdown.trim().split(/\r?\n\s*\r?\n/).map(block => {
      const lines = block.split(/\r?\n/);
      const items = lines.map(line => line.match(marker));
      const numbered = Boolean(items[0]?.[2]);
      if (!items.every(item => item && Boolean(item[2]) === numbered)) {
        return '<p>' + inline(lines.join(' ')) + '</p>';
      }
      const start = numbered ? Number(items[0][2]) : 1;
      const tag = numbered ? 'ol' : 'ul';
      return '<' + tag + (start === 1 ? '' : ' start="' + start + '"') + '>'
        + items.map(item => '<li>' + inline(item[3]) + '</li>').join('') + '</' + tag + '>';
    }).join('');
  }

  function openDailyFortune(trigger) {
    const space = document.createElement('dialog');
    space.className = 'listening-map-space daily-fortune-space';
    space.innerHTML = `<iframe title="今日音签" src="daily-fortune/index.html?v=17"></iframe>`;
    shell.append(space);
    window.mountSpaceActions(space, () => space.close(), '今日音签');
    space.addEventListener('close', () => {
      space.remove();
      trigger.focus({ preventScroll: true });
    }, { once: true });
    space.show();
  }

  function openFootprints(trigger) {
    const space = document.createElement('dialog');
    space.className = 'listening-map-space';
    space.innerHTML = '<iframe title="我的音乐旅记" allow="web-share" src="listening-map/lyric-journey.html?v=12"></iframe>';
    shell.append(space);
    const frame = space.querySelector('iframe');
    const onCloseRequest = event => {
      const expectedOrigin = location.protocol === 'file:' ? 'null' : location.origin;
      if (event.source === frame.contentWindow && event.origin === expectedOrigin && event.data === 'listening-map:close') {
        space.close();
      }
    };
    window.addEventListener('message', onCloseRequest);
    space.addEventListener('close', () => {
      window.removeEventListener('message', onCloseRequest);
      space.remove();
      trigger.focus({ preventScroll: true });
    }, { once: true });
    space.show();
  }

  window.openAssistantFortuneSpace = openDailyFortune;
  window.openAssistantJourneySpace = openFootprints;

  const fortuneKey = 'daily-fortune-result';
  function readFortune() {
    try {
      const result = JSON.parse(localStorage.getItem(fortuneKey));
      return result?.date === new Date().toLocaleDateString('en-CA') ? result : null;
    } catch {
      return null;
    }
  }

  function buildDailyFortuneCard() {
    const wrap = document.createElement('div');
    wrap.className = 'footprints-card-wrap fortune-card-wrap';
    wrap.innerHTML = `<button type="button" class="listening-map-card daily-fortune-card">
      <span class="footprints-heading"><strong>Daily Luck</strong><b>每日音乐运势</b></span>
      <span class="fortune-calendar"><strong></strong><b></b><span class="fortune-date"></span></span>
      <span class="fortune-copy"><span class="fortune-caption"></span></span>
      </button><button type="button" class="footprints-icon fortune-play"></button>`;
    const [card, play] = wrap.children;
    card.onclick = () => openDailyFortune(card);
    renderFortune(wrap, readFortune());
    return wrap;
  }

  window.buildDailyFortuneCard = buildDailyFortuneCard;

  function renderFortune(wrap, result) {
    const [card, play] = wrap.children;
    const lunarParts = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { month: 'long', day: 'numeric' }).formatToParts(new Date());
    const month = lunarParts.find(part => part.type === 'month').value;
    const day = Number(lunarParts.find(part => part.type === 'day').value);
    const numerals = '十一二三四五六七八九';
    const lunarDay = day === 20 ? '二十' : day === 30 ? '三十' : ['初', '十', '廿'][Math.floor((day - 1) / 10)] + numerals[day % 10];
    card.classList.toggle('has-result', Boolean(result));
    card.querySelector('.fortune-date').textContent = '农历' + month + lunarDay;
    const today = new Date();
    card.querySelector('.fortune-calendar strong').textContent = today.getDate();
    card.querySelector('.fortune-calendar b').textContent = '/' + (today.getMonth() + 1);
    const caption = card.querySelector('.fortune-caption');
    if (result) caption.replaceChildren(card.querySelector('.fortune-date').textContent, document.createElement('br'), result.hint ?? '今日适宜听欢快歌曲');
    else caption.textContent = '我会为你分析运势并推荐歌单，用音乐疗愈调节你的能量和气场';
    if (!result) {
      delete play.dataset.track;
      delete play.dataset.artist;
      play.onclick = () => openDailyFortune(play);
      syncFortunePlay(play);
      return;
    }
    const track = result.track;
    play.dataset.track = track.t;
    play.dataset.artist = track.a;
    play.onclick = () => {
      if (isFortuneTrack(play)) compactPlay.click();
      else window.djQueue.playTracks([track], 0, { title: '今日音签', keepChat: true });
    };
    syncFortunePlay(play);
  }

  window.addEventListener('storage', event => {
    if (event.key !== fortuneKey) return;
    const result = readFortune();
    shell.querySelectorAll('.fortune-card-wrap').forEach(wrap => renderFortune(wrap, result));
  });

  let hasStarted = false;
  const offerDailyFortune = async (question = '测测今日音乐运势') => {
    addMe(typeof question === 'string' ? question : '测测今日音乐运势', true);
    const card = buildDailyFortuneCard();
    const musicQuestions = [
      ['推荐三首适合散步的歌', '这三首适合散步。想走得轻快一点，就从《きらり》开始。', [['きらり', '藤井风', 'assets/footprints-kirari.jpg'], ['光るとき', '羊文学'], ['恋人へ', 'Lamp']]],
      ['找一首适合睡前听的日系爵士', '先放一首《APT.》。', [['APT.', 'ROSÉ、Bruno Mars', 'assets/figma/eb058.png']]],
      ['有像《七里香》那样的歌吗？', '这两首都有熟悉的华语流行味道。想找夏天的画面感，我会先推荐《晴天》。', [['晴天', '周杰伦', IMG('535824731')], ['遇见', '孙燕姿', IMG('255920420')]]]
    ];
    const suggestions = musicQuestions.map(([question, reply, songs]) => [question, () => {
      addMe(question, true);
      const tracks = songs.map(([t, a, img = 'assets/playlist-glass-gradient.jpg']) => ({ t, a, img }));
      const title = question === '推荐三首适合散步的歌' ? '散步时听的三首歌' : question;
      const module = tracks.length > 1
        ? window.buildSongListCard({ title, tracks })
        : window.buildRecommendedTracks({ title, tracks, aptPreview: true });
      return ai(reply, suggestions.filter(([label]) => label !== question), module);
    }]);
    await ai('来，看看今天的音乐运势。我给你留了一个「今日音签」空间，每天都可以来抽一张，看看今天会遇到什么样的音乐。', suggestions, card);
  };

  const footprintsTrack = { t: 'きらり', a: '藤井风', img: 'assets/footprints-kirari.jpg' };
  const compactPlay = document.getElementById('cmpP');
  const isFootprintsTrack = () => SONGS[si].t === footprintsTrack.t && SONGS[si].a === footprintsTrack.a;
  const cardPlaybackIcon = playingNow => {
    const cutout = playingNow
      ? 'M8.5 8h2v8h-2z M13.5 8h2v8h-2z'
      : 'M10 7.5v9l7-4.5z';
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M12 0a12 12 0 1 1 0 24 12 12 0 1 1 0-24z ${cutout}"/></svg>`;
  };

  function syncFootprintsPlay(button) {
    const active = playing && isFootprintsTrack();
    button.innerHTML = cardPlaybackIcon(active);
    button.setAttribute('aria-label', (active ? '暂停' : '播放') + '《きらり》');
  }
  const isFortuneTrack = button => SONGS[si].t === button.dataset.track && SONGS[si].a === button.dataset.artist;
  function syncFortunePlay(button) {
    if (!button.dataset.track) {
      button.innerHTML = cardPlaybackIcon(false);
      button.setAttribute('aria-label', '抽今日音签');
      return;
    }
    const active = playing && isFortuneTrack(button);
    button.innerHTML = cardPlaybackIcon(active);
    button.setAttribute('aria-label', (active ? '暂停' : '播放') + '《' + button.dataset.track + '》');
  }
  const footprintsPlaybackObserver = new MutationObserver(() => {
    shell.querySelectorAll('.footprints-play').forEach(syncFootprintsPlay);
    shell.querySelectorAll('.fortune-play').forEach(syncFortunePlay);
  });
  footprintsPlaybackObserver.observe(compactPlay, { childList: true });

  function buildFootprintsCard({ showTracks = false } = {}) {
    const wrap = document.createElement('div');
    wrap.className = 'footprints-card-wrap';
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'listening-map-card footprints-card';
    card.setAttribute('aria-label', '打开我的音乐旅记');
    card.innerHTML = `<span class="footprints-heading"><strong>Footprints</strong><b>我的音乐游记</b></span>
      <span class="music-theme-cover" aria-hidden="true"><img src="assets/recommendation-cards/footprints-cover.png" alt=""></span>
      <span class="footprints-trip">
        <span><strong>CHN</strong><small>中国</small></span>
        <span class="footprints-flight" aria-hidden="true"><img src="assets/recommendation-cards/908d4.svg" alt=""></span>
        <span><strong>JPN</strong><small>日本</small></span>
      </span>
      <span class="footprints-totals">游历东京、大阪 · 新增 24 首日系流行与爵士<br>累计 18 个国家 · 12,480 分钟</span>`;
    card.onclick = () => openFootprints(card);
    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'footprints-icon footprints-play';
    syncFootprintsPlay(play);
    play.onclick = () => {
      if (isFootprintsTrack()) compactPlay.click();
      else window.djQueue.playTracks([footprintsTrack], 0, { title: '我的音乐旅记', keepChat: true });
    };
    if (!showTracks) {
      wrap.append(card, play);
      return wrap;
    }
    wrap.classList.add('footprints-with-tracks');
    const header = document.createElement('div');
    header.className = 'footprints-card-header';
    header.append(card, play);
    const tracks = [
      { t: 'あっちむいてほい', a: '藤井风', img: 'assets/recommendation-cards/footprints-cover.png' },
      { t: 'I Need A Girl', a: 'G-DRAGON', img: 'assets/recommendation-cards/2340a.png' },
    ];
    const list = window.buildSongList({ title: '我的音乐旅记', tracks });
    wrap.append(header, list);
    return wrap;
  }

  if (new URLSearchParams(location.search).get('version') !== 'old') {
    const card = buildFootprintsCard();
    card.classList.add('space-feature-card');
    const fortuneCard = buildDailyFortuneCard();
    fortuneCard.classList.add('space-feature-card');
    shell.querySelector('#workspace-tasks').prepend(card, fortuneCard);
  }

  const startConversation = async () => {
    openChat(false);
    if (hasStarted || stream.querySelector('.msg, .proactive-card')) return;
    hasStarted = true;
    if(window.studioHome) return window.studioHome();
    if (shell.classList.contains('assistant-only')) {
      const greeting = `Hi Ross，《后会有期》里，许飞工作室那张超女合照上，厉娜那一侧叠着指纹。你之前搜过许飞写给厉娜的歌，沈月在 KTV 唱的**《明年依然好时节》**也让这首歌重新被听见。

它和何炅的《思念的距离》用了同一支曲子。今天就从许飞唱的这版听起？`;
      const track = { t: '明年依然好时节', a: '许飞', img: 'assets/with-you-cover.png' };
      const followUps = [
        ['这首歌和《思念的距离》有什么关系？', () => {
          addMe('这首歌和《思念的距离》有什么关系？', true);
          return ai(renderReplyMarkdown(`两首歌用的是同一支曲子，所以听过其中一首，再听另一首时，你可能会下意识地哼出下一句。

1. **同一段旋律，两套歌词**

- **何炅的版本**　何炅给这支曲子填了新词，唱成了思念的距离。
- **许飞的版本**　许飞后来用原来的歌词唱了明年依然好时节。旋律听着熟悉，落在音符上的字却换了。

2. **挑一句，来回听听**

- **先跟着哼**　挑许飞版里最容易记住的一句，只哼旋律。切到何炅版，听听在哪一句能接上。
- **再听句尾**　留意同一个长音，两个人各自唱的是哪个字。一个词被唱得久一点，整句话给你的感觉也会跟着变。`));
        }],
        '推荐几首雨天氛围的专辑',
      ];
      const card = window.buildRecommendedTracks({ title: track.t, tracks: [track], cardColor: '#718bb1' });
      await ai(renderReplyMarkdown(greeting), followUps, card);
      return;
    }
    await ai(
      'Ross，你的音乐旅记更新了。上个月你去了东京和大阪，我把路上听过的 24 首歌记了下来，有日系流行，也有几首适合夜里散步的爵士。',
      null, null, null, [], { showFooter: false }
    );
    await ai(
      '到现在，你已经在 18 个国家留下了听歌足迹，累计听了 12,480 分钟。转一转地球，就能回看每个地方听过的歌。',
      [
        ['测测今日音乐运势', offerDailyFortune],
        '推荐几首适合旅途听的日系爵士',
        ['推荐一首适合傍晚散步的歌', () => {
          const question = '推荐一首适合傍晚散步的歌';
          addMe(question, true);
          const tracks = [footprintsTrack];
          return ai('傍晚散步可以听藤井风的《きらり》。节奏轻快，走路时听刚刚好。', null,
            window.buildRecommendedTracks({ title: question, tracks }));
        }]
      ],
      buildFootprintsCard({ showTracks: true }),
      null,
      [],
      { continuation: true }
    );
  };

  if (new URLSearchParams(location.search).get('version') !== 'old') {
    const input = document.querySelector('#ipt');
    const panel = document.createElement('section');
    panel.className = 'demo-questions';
    panel.id = 'demo-questions';
    panel.setAttribute('aria-label', '演示提问');
    panel.hidden = true;
    input.setAttribute('aria-controls', panel.id);
    input.closest('#inbar').append(panel);

    const questions = [
      ['我想睡前放松一下', () => window.replyToScheduledTask(0)],
      ['测测今日音乐运势', offerDailyFortune],
      ['最近有 K-Pop 女团新歌吗？', () => window.replyToScheduledTask(1)],
      ['看看我的听歌周报', () => window.replyToScheduledTask(2)],
      ['想听 The Weeknd 的香港演唱会', () => document.querySelector('.figma-hotspot-card:not(.figma-run-card) .figma-hotspot-chat').click()],
      ['看看我的音乐足迹', () => ai('上个月你去了东京和大阪，路上听了 24 首歌。点开音乐旅记，就能回看这些足迹。', null, buildFootprintsCard({ showTracks: true }))],
    ];
    for (const [question, reply] of questions) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = question;
      button.onclick = () => {
        panel.hidden = true;
        input.blur();
        if (reply === offerDailyFortune) return reply(question);
        addMe(question, true);
        return reply();
      };
      panel.append(button);
    }
    const showQuestions = () => { panel.hidden = Boolean(input.value.trim()); };
    input.addEventListener('focus', showQuestions);
    input.addEventListener('click', showQuestions);
    input.addEventListener('input', showQuestions);
    document.addEventListener('pointerdown', event => {
      if (event.target !== input && !panel.contains(event.target)) panel.hidden = true;
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') panel.hidden = true;
    });
  }

  window.showWorkspaceChat?.();
  shell.addEventListener('assistant-enter', startConversation, { once: true });
})();
