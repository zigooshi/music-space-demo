// Local favorites preview, connected to the prototype's likes and saved playlists.
window.buildCompanionLibrary = ({ onBack }) => {
  const svg = (path, fill = 'none') => `<svg viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  const heart = '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>';
  const placeholder = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="14" fill="#e5ede8"/><circle cx="50" cy="50" r="29" fill="#c5d6cc"/><circle cx="50" cy="50" r="11" fill="#f9fbfa"/></svg>');
  const cover = (path, size = 200) => `assets/album-covers/${path}/${size}x${size}bb.jpg`;
  const catalog = [
    { t: '孤独患者', a: '陈奕迅', img: cover('Music125/v4/a1/2c/29/a12c2947-faea-f1c4-24e0-6612fc50ea13/00602488980715.rgb.jpg'), d: 273 },
    { t: '无语问苍天', a: 'BEYOND', img: cover('Music124/v4/21/a9/c8/21a9c8f3-eecf-9829-bdbc-d5ab20f514e5/mzi.zjalonbm.jpg'), d: 280 },
    { ...SONGS[3], a: 'HUNTR/X / EJAE / AUDREY NUNA / REI AMI' },
    { t: '生日不快乐', a: '张艺兴', img: cover('Music221/v4/58/43/88/58438848-9724-5f48-bcee-01528fd6a9bb/4896010576279.jpg'), d: 234 },
    { t: '最后一舞 (One last dance)', a: '赵骏', img: placeholder },
    { t: 'When you come around', a: 'PXAI', img: placeholder },
    { t: 'Letting Go', a: '蔡健雅', img: cover('Music115/v4/5d/6d/51/5d6d5168-5b14-da04-d7d4-4ce6e34ac177/4000x4000.jpg'), d: 263 },
    { ...SONGS[1] }
  ];
  const key = 'dj-workspace-favorites-v1';
  let favorites = catalog.map(song => ({ ...song, active: true }));
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (Array.isArray(saved)) favorites = saved.filter(x => x && typeof x.t === 'string' && typeof x.a === 'string').map(x => ({ ...x, img: typeof x.img === 'string' ? x.img : placeholder, active: x.active !== false }));
  } catch {}
  const existingIndex = song => SONGS.findIndex(x => x.t === song.t && x.a.split(' · ')[0] === song.a.split(' / ')[0].split(' · ')[0]);
  favorites.forEach(song => { const id = existingIndex(song); if (id >= 0) { if (song.active) liked.add(id); else liked.delete(id); } });
  syncFavorite();
  const panel = document.createElement('section'); panel.id = 'workspace-favorites'; panel.className = 'workspace-panel workspace-favorites'; panel.hidden = true;
  panel.setAttribute('aria-label', '我的收藏');
  panel.innerHTML = `<header class="workspace-collection-header"><button type="button" data-library-back>${svg('<path d="m14 5-7 7 7 7M7 12h14"/>')}我的</button><span>我的收藏</span></header><div class="workspace-collection-tabs" role="tablist" aria-label="收藏类型"><button type="button" role="tab" data-library-tab="components" aria-selected="false">${svg('<path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4Z"/>')}组件 <small data-component-count>0</small></button><button type="button" role="tab" data-library-tab="songs" aria-selected="true">${svg(heart)}单曲 <small data-song-count>8</small></button></div><div class="workspace-collection-content"></div><p class="workspace-library-status" role="status" aria-live="polite"></p><p class="workspace-demo-note">收藏内容为演示 · 部分封面使用占位图</p>`;
  const content = panel.querySelector('.workspace-collection-content');
  const status = panel.querySelector('.workspace-library-status');
  let selected = 'songs';
  let yearbook = null;
  const save = () => localStorage.setItem(key, JSON.stringify(favorites));
  const readComponents = () => {
    try { const data = JSON.parse(localStorage.getItem('dj-scenario-playlists-v1') || '[]'); return Array.isArray(data) ? data.filter(x => typeof x?.title === 'string' && Array.isArray(x.songs)) : []; } catch { return []; }
  };
  const start = (songs, position, title) => {
    const tracks = songs.map(song => ({ ...song, img: song.img || placeholder, note: song.note || '来自你的收藏' }));
    window.djQueue.playTracks(tracks, position, { title });
  };
  const node = (tag, className, text) => { const el = document.createElement(tag); el.className = className; if (text) el.textContent = text; return el; };
  const render = () => {
    const components = readComponents();
    if (window.renderCollectionPages) {
      window.renderCollectionPages({ panel, content, selected, songs: favorites.filter(song => song.active), components, start });
      return;
    }
    panel.querySelector('[data-song-count]').textContent = '2K';
    panel.querySelector('[data-component-count]').textContent = components.length;
    panel.querySelectorAll('[data-library-tab]').forEach(button => { const active = button.dataset.libraryTab === selected; button.setAttribute('aria-selected', String(active)); button.tabIndex = active ? 0 : -1; });
    panel.classList.toggle('has-yearbook', selected === 'songs');
    content.replaceChildren();
    if (selected === 'components') {
      if (!components.length) content.append(node('p', 'workspace-library-empty', '还没有收藏的组件。在对话中保存一张歌单，就能在这里找到。'));
      components.forEach(item => {
        const card = node('article', 'workspace-saved-component');
        const image = node('img', ''); image.src = item.songs[0]?.img || placeholder; image.alt = '';
        const info = node('div', ''); info.append(node('h2', '', item.title), node('p', '', `${item.songs.length} 首歌曲`));
        const button = node('button', 'workspace-component-play', '播放歌单'); button.type = 'button';
        button.onclick = () => { if (item.songs.length) start(item.songs, 0, item.title); };
        card.append(image, info, button); content.append(card);
      });
      return;
    }
    const songs = favorites.filter(x => x.active);
    if (!songs.length) content.append(node('p', 'workspace-library-empty', '收藏还是空的。遇到喜欢的歌，就把它留下来。'));
    if (!songs.length) return;
    if (!yearbook) {
      yearbook = window.buildMusicCollectionYearbook({
        onPlay: (yearbookSongs, position, title) => start(yearbookSongs, position, title),
        onStatus: message => { status.textContent = message; }
      });
    }
    yearbook.mount(content, songs);
  };
  panel.querySelector('[data-library-back]').onclick = onBack;
  panel.querySelectorAll('[data-library-tab]').forEach(button => { button.onclick = () => { selected = button.dataset.libraryTab; status.textContent = ''; render(); }; });
  panel.querySelector('.workspace-collection-tabs').addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault(); selected = selected === 'songs' ? 'components' : 'songs'; render(); panel.querySelector(`[data-library-tab="${selected}"]`).focus();
  });
  ['cmpLike', 'bLike'].forEach(id => document.getElementById(id).addEventListener('click', () => {
    const song = SONGS[si]; let entry = favorites.find(x => x.t === song.t && x.a.split(' / ')[0].split(' · ')[0] === song.a.split(' · ')[0]);
    if (entry) entry.active = liked.has(si);
    else if (liked.has(si)) favorites.push({ ...song, active: true });
    try { save(); } catch { status.textContent = '收藏状态暂未保存。'; }
    if (!panel.hidden) render();
  }));
  render(); return { panel, refresh: render };
};
