// Embedded edition of the user's music collection yearbook.
window.buildMusicCollectionYearbook = ({ onPlay, onStatus }) => {
  const playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7Z"/></svg>';
  const pauseIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6v12M16 6v12"/></svg>';
  const backIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5-7 7 7 7M7 12h14"/></svg>';
  const timelineIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M7 8v8M12 6v12M17 9v6"/></svg>';
  const gridIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></svg>';
  const fallbackArtwork = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#e8ece8"/><stop offset="1" stop-color="#cfd8d1"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><circle cx="60" cy="60" r="31" fill="#b9c8bd"/><circle cx="60" cy="60" r="10" fill="#f7f9f7"/></svg>');

  const fallbackTracks = [
    ['ICEMAN', 'Drake', 'assets/album-covers/Music211/v4/35/b9/06/35b90629-a873-14f8-4789-ffc324960038/26UMGIM63614.rgb.jpg/600x600bb.jpg'],
    ['petal', 'Ariana Grande', 'assets/album-covers/Music211/v4/7e/e6/82/7ee682bd-1b17-6adc-be63-b5af1bdff369/26UMGIM51126.rgb.jpg/600x600bb.jpg'],
    ['you seem pretty sad for a girl so in love', 'Olivia Rodrigo', 'assets/album-covers/Music221/v4/1d/1b/f9/1d1bf9b1-44c6-9a6c-6ffb-c158488c06ce/26UMGIM39303.rgb.jpg/600x600bb.jpg'],
    ['太阳之子', '周杰伦', 'assets/album-covers/Music211/v4/ce/56/90/ce5690ac-67d8-49e7-b047-a01afacfd1d2/4000x4000_fa.jpg/600x600bb.jpg'],
    ['11月的萧邦', '周杰伦', 'assets/album-covers/Music115/v4/9e/35/ad/9e35ad1e-749e-75b6-0539-1e80cea1817b/JAY11.jpg/600x600bb.jpg'],
    ['七里香', '周杰伦', 'assets/album-covers/Music115/v4/29/c1/2d/29c12de6-54b4-f549-9d9f-07d8a04221ea/JAY.jpg/600x600bb.jpg'],
    ['范特西', '周杰伦', 'assets/album-covers/Music124/v4/a4/f2/f0/a4f2f0d4-cc80-d1a0-7f20-a0cc842a523c/JAY.jpg/600x600bb.jpg'],
    ['魔杰座', '周杰伦', 'assets/album-covers/Music122/v4/1b/63/9e/1b639e5b-f8ca-a6e1-8612-6396bcf9eb0/4711448407424.jpg/600x600bb.jpg'],
    ['叶惠美', '周杰伦', 'assets/album-covers/Music115/v4/45/8a/e4/458ae484-dc8b-5683-ce04-8d2948346462/JAY.jpg/600x600bb.jpg'],
    ['The Great Divide', 'Noah Kahan', 'assets/album-covers/Music211/v4/f9/aa/69/f9aa6992-40ca-a756-85ca-b27c48f7c720/26UMGIM02802.rgb.jpg/600x600bb.jpg'],
    ['August 26', 'Post Malone', 'assets/album-covers/Music211/v4/99/d6/de/99d6de9d-47b6-89cb-f98b-20005bff0765/26UM1IM02378.rgb.jpg/600x600bb.jpg'],
    ['The Real Me', 'Future', 'assets/album-covers/Music221/v4/8e/a0/75/8ea0757a-6859-9c50-e92b-944979cc0d53/196874557198.jpg/600x600bb.jpg']
  ].map(([title, artist, artwork]) => ({ title, artist, artwork, duration: 210 }));

  const categorySets = {
    suggested: [
      ['红心足迹·上海', '心动也盖着城市邮戳', 3, true], ['去年今日收藏', '心动时间打了个结', 218],
      ['深夜红心', '独自心动的情绪浓度时刻', 205], ['还记得吗', '时隔一年再重温下吧', 190],
      ['最多分享欲', '真正的喜欢，藏不住', 178], ['80年代发行', '代表着你的老灵魂', 169],
      ['想念某个人', '没关系，听完就好了', 158], ['需要一点勇气', '出门前按下播放', 153],
      ['旅行路过', '每一站都有一首主题曲', 147], ['周末午后', '阳光落在地板上的声音', 142],
      ['运动时刻', '把呼吸交给节拍', 131], ['朋友分享', '聊天框里收到的心意', 123],
      ['还没分类', '等下一次心动来命名', 186]
    ],
    artist: [
      ['KAROL G', '新发现宝藏歌手', 1, true], ['周杰伦', '跨越很多年份的偏爱', 386],
      ['Taylor Swift', '写给情绪的长句', 245], ['Drake', '适合夜行的低频', 210],
      ['Olivia Rodrigo', '青春期没有结束', 187], ['Ariana Grande', '轻盈但不轻飘', 174],
      ['BTS', '在舞台与日常之间', 158], ['陈奕迅', '被反复听懂的叙事', 143],
      ['milet', '安静而有力量', 132], ['Steve Lacy', '午后的一点松弛', 121]
    ],
    time: [
      ['2022 年 7 月', '夏天好像很长很长', 126], ['2022 年 8 月', '散步时存下的歌', 143],
      ['2022 年 9 月', '重新回到日常', 152], ['2022 年 10 月', '秋天适合慢下来', 177],
      ['2022 年 11 月', '有点想念的月份', 165], ['2022 年 12 月', '年末的循环播放', 184],
      ['2023 年 1 月', '新年还没开始', 169], ['2023 年 2 月', '短暂但明亮', 176],
      ['2023 年 3 月', '春天的第一批歌', 153], ['2023 年 4 月', '天气开始变软', 162]
    ],
    genre: [
      ['华语流行', '熟悉的语言最先抵达', 388], ['流行', '旋律的即时快乐', 316],
      ['R&B', '你的收藏刚打开一个新方向', 3, true], ['独立流行', '有棱角的温柔', 215],
      ['嘻哈', '给通勤加一点推力', 190], ['电子', '夜晚需要的空间感', 160],
      ['摇滚', '情绪不必收着', 147], ['影视原声', '把片段留在耳机里', 112],
      ['民谣', '慢一点，再慢一点', 89], ['爵士', '留给周末的即兴', 61]
    ]
  };

  const root = document.createElement('section');
  root.className = 'collection-yearbook';
  root.innerHTML = `
    <header class="yearbook-header">
      <div><p>MY 2,000 SONGS</p><h2>我的收藏夹</h2></div>
      <div class="yearbook-header-actions"><button type="button" data-yearbook-mode aria-pressed="false">${timelineIcon}<span>时间轴</span></button><small>2,000 songs</small></div>
    </header>
    <p class="yearbook-hint">按听歌时刻自动归类 · 点开任一叠</p>
    <section class="yearbook-shelves" aria-label="两千首歌曲的自动分类"></section>
    <section class="yearbook-timeline" hidden aria-label="按年份查看收藏歌曲">
      <p>按月聚拢 · 封面越大，代表本月听得越多</p>
      <div class="yearbook-timeline-scroll"><div class="yearbook-timeline-canvas"></div></div>
      <nav class="yearbook-years" aria-label="按年份浏览收藏"></nav>
    </section>
    <nav class="yearbook-category-tabs" aria-label="选择收藏分类维度">
      <button type="button" aria-selected="true" data-yearbook-group="suggested">建议</button>
      <button type="button" aria-selected="false" data-yearbook-group="artist">歌手</button>
      <button type="button" aria-selected="false" data-yearbook-group="time">时间</button>
      <button type="button" aria-selected="false" data-yearbook-group="genre">流派</button>
    </nav>
    <section class="yearbook-detail" hidden aria-label="分类歌曲列表">
      <header><button type="button" data-yearbook-back aria-label="返回收藏夹">${backIcon}</button><div><h3></h3><p></p></div></header>
      <ol></ol>
    </section>`;
  root.addEventListener('error', event => {
    if (event.target instanceof HTMLImageElement && event.target.src !== fallbackArtwork) event.target.src = fallbackArtwork;
  }, true);

  const shelves = root.querySelector('.yearbook-shelves');
  const detail = root.querySelector('.yearbook-detail');
  const detailList = detail.querySelector('ol');
  const timeline = root.querySelector('.yearbook-timeline');
  const timelineCanvas = root.querySelector('.yearbook-timeline-canvas');
  const yearsNav = root.querySelector('.yearbook-years');
  const modeButton = root.querySelector('[data-yearbook-mode]');
  let activeGroup = 'suggested';
  let activeYear = 2026;
  let playingKey = '';
  let tracks = [...fallbackTracks];

  const normalizedCount = (group, title, count, index) => {
    if (count <= 50) return count;
    const seed = `${group}-${title}-${count}`.split('').reduce((sum, char) => sum + char.charCodeAt(0), index * 31);
    return 24 + seed % 25;
  };

  const forPlayer = track => ({ t: track.title, a: track.artist, img: track.artwork, d: track.duration || 210 });
  const groupTracks = index => Array.from({ length: Math.min(16, Math.max(4, tracks.length)) }, (_, offset) => tracks[(index * 4 + offset) % tracks.length]);

  const renderShelves = () => {
    shelves.innerHTML = categorySets[activeGroup].map(([title, note, count, isNew], index) => {
      const visibleCount = normalizedCount(activeGroup, title, count, index);
      const collectionTracks = groupTracks(index);
      const key = `${activeGroup}:${index}`;
      const covers = collectionTracks.slice(0, 4).map((track, coverIndex) => `<span class="yearbook-cover" style="--x:${[-10, 9, -4, 14][coverIndex]}px;--y:${[-5, -1, 2, 6][coverIndex]}px;--r:${[-7, 4, -2, 8][coverIndex]}deg;--z:${coverIndex + 1}"><img loading="lazy" src="${track.artwork}" alt="${track.title} 封面"></span>`).join('');
      return `<article class="yearbook-collection">
        <button class="yearbook-collection-open" type="button" data-yearbook-open="${index}" aria-label="查看 ${title}，共 ${visibleCount} 首歌曲">
          ${isNew ? '<span class="yearbook-new">NEW</span>' : ''}<span class="yearbook-pile">${covers}</span>
          <span class="yearbook-label"><strong>${title}</strong><span>${note}</span><em>${visibleCount}</em></span>
        </button>
        <button class="yearbook-play${playingKey === key ? ' is-playing' : ''}" type="button" data-yearbook-play="${index}" aria-pressed="${playingKey === key}" aria-label="${playingKey === key ? '暂停' : '播放'} ${title}">${playingKey === key ? pauseIcon : playIcon}</button>
      </article>`;
    }).join('');
  };

  const openDetail = index => {
    const [title, note, count] = categorySets[activeGroup][index];
    const visibleCount = normalizedCount(activeGroup, title, count, index);
    const listTracks = groupTracks(index).slice(0, Math.min(12, visibleCount));
    detail.querySelector('h3').textContent = title;
    detail.querySelector('header p').textContent = `${visibleCount} 首收藏 · ${note}`;
    detailList.innerHTML = listTracks.map((track, trackIndex) => `<li><button type="button" data-yearbook-track="${trackIndex}"><span class="yearbook-detail-art"><img loading="lazy" src="${track.artwork}" alt=""></span><span><strong>${track.title}</strong><small>${track.artist}</small><em>${2022 + (trackIndex % 4)}.${String((trackIndex * 3 + index) % 12 + 1).padStart(2, '0')} 收藏 · 像听完 ${18 + trackIndex * 4} 场雨</em></span>${playIcon}</button></li>`).join('');
    detail.dataset.index = index;
    detail.hidden = false;
    root.classList.add('is-detail');
    detailList.scrollTop = 0;
  };

  const renderTimeline = () => {
    const total = { 2018: 89, 2019: 144, 2020: 196, 2021: 238, 2022: 286, 2023: 301, 2024: 282, 2025: 324, 2026: 140 }[activeYear];
    const monthCount = activeYear === 2026 ? 8 : 12;
    const base = Math.floor(total / monthCount);
    timelineCanvas.innerHTML = Array.from({ length: monthCount }, (_, monthIndex) => {
      const count = base + [0, 2, -1, 1, -2, 2, 0, -1, 1, -2, 1, 0][monthIndex];
      const monthTracks = Array.from({ length: 7 }, (_, index) => tracks[(monthIndex * 3 + index) % tracks.length]);
      const covers = monthTracks.map((track, index) => `<span class="yearbook-month-cover" style="--left:${index === 0 ? 4 : 66 + ((index - 1) % 2) * 34}px;--top:${index === 0 ? 26 : 30 + Math.floor((index - 1) / 2) * 34}px;--size:${index === 0 ? 58 : 29}px"><img loading="lazy" src="${track.artwork}" alt="${track.title} 封面"></span>`).join('');
      return `<article class="yearbook-month"><div>${covers}</div><strong>${activeYear}.${String(monthIndex + 1).padStart(2, '0')}</strong><small>${count} 首收藏</small></article>`;
    }).join('');
    yearsNav.innerHTML = Object.keys({ 2018: 1, 2019: 1, 2020: 1, 2021: 1, 2022: 1, 2023: 1, 2024: 1, 2025: 1, 2026: 1 }).map(year => `<button type="button" data-yearbook-year="${year}" aria-selected="${Number(year) === activeYear}">${year}</button>`).join('');
  };

  const toggleMode = () => {
    const isTimeline = !root.classList.contains('is-timeline');
    root.classList.toggle('is-timeline', isTimeline);
    shelves.hidden = isTimeline;
    timeline.hidden = !isTimeline;
    root.querySelector('.yearbook-category-tabs').hidden = isTimeline;
    modeButton.setAttribute('aria-pressed', String(isTimeline));
    modeButton.innerHTML = `${isTimeline ? gridIcon : timelineIcon}<span>${isTimeline ? '分类视图' : '时间轴'}</span>`;
    root.querySelector('.yearbook-header h2').textContent = isTimeline ? '我的收藏历年图谱' : '我的收藏夹';
    root.querySelector('.yearbook-hint').textContent = isTimeline ? '2018—2026 · 选择年份查看每月收藏' : '按听歌时刻自动归类 · 点开任一叠';
    if (isTimeline) renderTimeline();
  };

  shelves.addEventListener('click', event => {
    const play = event.target.closest('[data-yearbook-play]');
    if (play) {
      const index = Number(play.dataset.yearbookPlay);
      const key = `${activeGroup}:${index}`;
      if (playingKey === key) { playingKey = ''; onStatus('已暂停收藏分类播放（演示）。'); }
      else { playingKey = key; const source = groupTracks(index).slice(0, 8).map(forPlayer); onPlay(source, 0, categorySets[activeGroup][index][0]); }
      renderShelves();
      return;
    }
    const open = event.target.closest('[data-yearbook-open]');
    if (open) openDetail(Number(open.dataset.yearbookOpen));
  });

  root.querySelector('.yearbook-category-tabs').addEventListener('click', event => {
    const button = event.target.closest('[data-yearbook-group]');
    if (!button) return;
    activeGroup = button.dataset.yearbookGroup;
    root.querySelectorAll('[data-yearbook-group]').forEach(item => item.setAttribute('aria-selected', String(item === button)));
    renderShelves();
  });

  detail.querySelector('[data-yearbook-back]').addEventListener('click', () => { detail.hidden = true; root.classList.remove('is-detail'); });
  detailList.addEventListener('click', event => {
    const button = event.target.closest('[data-yearbook-track]');
    if (!button) return;
    const index = Number(detail.dataset.index);
    const source = groupTracks(index).slice(0, 12).map(forPlayer);
    onPlay(source, Number(button.dataset.yearbookTrack), categorySets[activeGroup][index][0]);
  });
  modeButton.addEventListener('click', toggleMode);
  yearsNav.addEventListener('click', event => { const button = event.target.closest('[data-yearbook-year]'); if (button) { activeYear = Number(button.dataset.yearbookYear); renderTimeline(); } });

  const update = incoming => {
    const userTracks = incoming.filter(track => track.active !== false).map(track => ({ title: track.t, artist: track.a, artwork: track.img, duration: track.d || 210 })).filter(track => track.title && track.artist && track.artwork);
    tracks = [...userTracks, ...fallbackTracks];
    renderShelves();
    if (root.classList.contains('is-timeline')) renderTimeline();
  };

  renderShelves();
  return {
    mount(container, incoming) { if (root.parentElement !== container) container.replaceChildren(root); update(incoming); },
    update
  };
};
