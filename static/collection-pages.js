const compactCollectionArt = new Set(['06b80.png', '0e2ec.png', '0ead2.png', '13d70.png', '1cf12.png', '2816d.png', '2e718.png', '2fd88.png', '4433b.png', '651c4.png', '6ef27.png', '6f678.png', '75654.png', '7e301.png', '80dd0.png', '8390b.png', '902c5.png', '96103.png', 'a754d.png', 'aa2e3.png', 'bd33a.png', 'c3fc9.png', 'd26bd.png', 'd2b46.png', 'd63e4.png', 'f589b.png']);
const collectionAsset = name => `assets/figma/${compactCollectionArt.has(name) ? name.replace(".png", "-compact.png") : name}`;
// Collection presentation using the supplied Figma artwork.
window.renderCollectionPages = ({ panel, content, selected, songs, components, start }) => {
  const asset = collectionAsset;
  panel.classList.add('collection-redesign');
  panel.classList.remove('has-yearbook');
  panel.querySelectorAll('[data-library-tab]').forEach(button => {
    const active = button.dataset.libraryTab === selected;
    button.setAttribute('aria-selected', String(active)); button.tabIndex = active ? 0 : -1;
    button.textContent = button.dataset.libraryTab === 'songs' ? '歌曲' : '歌单';
  });
  const months = [
    ['Jan.', '2026年1月', '夏天好像很长很长', '7e301.png', '80dd0.png'],
    ['May', '2026年5月', '散步时存下的歌', 'e07fd.png', '0e2ec.png'],
    ['Aug.', '2026年8月', '重新回到日常', '8390b.png', 'd26bd.png'],
    ['Dec.', '2025年12月', '秋天适合慢下来', '6f678.png', '0ead2.png'],
    ['Jan.', '2026年1月', '夏天好像很长很长', '75654.png', 'd2b46.png'],
    ['May', '2026年5月', '散步时存下的歌', '902c5.png', '75654.png']
  ];
  const playlists = [
    ['欧美 Solo 轰炸来袭', ['bd33a.png', '80dd0.png', 'aa2e3.png', '06b80.png', '75654.png']],
    ['K-HipHop·韩泡KPOP嘻哈必听', ['c3fc9.png', '13d70.png', 'd63e4.png', 'a754d.png', '2816d.png']],
    ['Sped Up·加速混音风靡网络', ['4433b.png', '2fd88.png', '96103.png', '6ef27.png', '75654.png']]
  ];
  const demoTrack = (t, a, image, note) => ({ t, a, img: asset(image), note });
  const apt = demoTrack('APT.', 'ROSE', 'eb058.png');
  const gracie = demoTrack('Look at My Life', 'Gracie Abrams', 'e07fd.png', '第1000首心动瞬间');
  const bully = demoTrack('Bully', 'kanye west', 'f589b.png', '已听2次');
  const jay = [SONGS[0], SONGS[1], SONGS[8]];
  const weeknd = [SONGS[2], SONGS[5], SONGS[7]];
  const pop = [SONGS[3], apt, SONGS[4]];
  const playlistTracks = [
    [SONGS[4], gracie, SONGS[2], demoTrack('Royals', 'Lorde', '80dd0.png')],
    [demoTrack('LOVE DIVE', 'IVE', '8155a.png'), SONGS[3], apt, demoTrack('MORE', 'j-hope', 'a754d.png')],
    [demoTrack('Say So (Speed Up)', 'Doja Cat', '4433b.png'), demoTrack('Cupid (Twin Ver.) - Sped Up Version', 'FIFTY FIFTY', '6ef27.png')]
  ];
  phone.querySelector('.collection-group-voice')?.remove();
  if (selected === 'components') {
    content.innerHTML = `<h1 class="collection-title">Playlist <span>${16 + components.length}</span></h1><div class="collection-playlists">${playlists.map(([title,images],index)=>`<article><button class="collection-playlist-art" data-playlist="${index}" aria-label="打开${title}">${images.map((file,i)=>`<img class="playlist-cover cover-${i}" src="${asset(file)}" alt="">`).join('')}<span class="playlist-ticket">${playlistTracks[index].length}</span></button><h2>${title}</h2></article>`).join('')}</div>`;
    content.querySelectorAll('[data-playlist]').forEach(button => {
      const index = Number(button.dataset.playlist);
      button.closest('article').onclick = () => {
        button.focus({ preventScroll: true });
        window.openInteractivePlaylist({
          title: playlists[index][0], songs: playlistTracks[index], builtinKey: 'dj-interactive-playlist-' + index,
        });
      };
    });
    const grid = content.querySelector('.collection-playlists');
    for (const item of [...components].reverse()) {
      const card = document.createElement('article');
      card.className = 'collection-created-playlist';
      if (item.id) card.dataset.savedPlaylist = item.id;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'collection-playlist-art';
      item.songs.slice(0, 5).forEach((song, index) => {
        const cover = document.createElement('img');
        cover.className = 'playlist-cover cover-' + index;
        cover.src = song.img;
        cover.alt = '';
        button.append(cover);
      });
      button.setAttribute('aria-label', '打开' + item.title);
      card.onclick = () => {
        button.focus({ preventScroll: true });
        window.openInteractivePlaylist(item);
      };
      const heading = document.createElement('h2');
      heading.textContent = item.title + ' · ' + item.songs.length + ' 首';
      card.append(button, heading);
      grid.prepend(card);
    }
    return;
  }
  const group = '建议';
  const names = {建议:['那年今日','近期常听','好久没听','偏好歌手','偏好曲风','曾经某月收藏'],歌手:['周杰伦','Taylor Swift','陈奕迅','ROSÉ'],流派:['华语流行','流行','R&B','独立流行']};
  const englishLabels = {'那年今日':'THE DAY','近期常听':'RECENT','好久没听':'AGAIN','偏好歌手':'SINGER','偏好曲风':'GENRE','曾经某月收藏':'MEMORY'};
  const tracksByGroup = {
    时间: [[gracie, bully, SONGS[6]], [gracie, SONGS[4], SONGS[7]], pop, jay],
    建议: [[gracie, bully, SONGS[6]], weeknd, [SONGS[6], SONGS[8]], jay, pop, [gracie, SONGS[4]]],
    歌手: [jay, [demoTrack('Cruel Summer', 'Taylor Swift', '80dd0.png')], [demoTrack('孤独患者', '陈奕迅', 'a0d65.png')], [apt]],
    流派: [[SONGS[0], SONGS[6], SONGS[8]], pop, weeknd, [demoTrack('What Was That', 'Lorde', '80dd0.png'), demoTrack('Royals', 'Lorde', '80dd0.png')]]
  };
  const suggestionPlan = group === '建议' ? panel.dataset.suggestionPlan : '';
  const plans = {
    scenes: [
      ['通勤', 'COMMUTE', '先听熟悉的旋律，路上再换点节奏', jay],
      ['运动', 'MOVE', '节拍更鲜明，适合动起来', [SONGS[3], apt, SONGS[5]]],
      ['睡前', 'WIND DOWN', '用柔和一点的旋律收尾', [gracie, SONGS[6], SONGS[8]]],
    ],
    energy: [
      ['轻一点', 'SOFT', '留给想安静下来的时候', [gracie, SONGS[6], SONGS[8]]],
      ['有点律动', 'GROOVE', '挑了几首可以跟着打拍子的', [SONGS[2], SONGS[7], SONGS[1]]],
      ['更带劲', 'ENERGY', '鼓点更突出，适合提提神', [SONGS[3], apt, SONGS[5]]],
    ],
  };
  const customGroups = plans[suggestionPlan];
  const reasoning = suggestionPlan === 'scenes'
    ? '我按场景分成三组。通勤先听熟悉的，运动挑鼓点清楚的，睡前留给柔和的旋律。'
    : '我按节奏分成三组。想安静就听「轻一点」，想跟着打拍子就选「有点律动」，想提神就听「更带劲」。';
  const tracksFor = index => {
    if (customGroups) return customGroups[index][3];
    const groups = tracksByGroup[group];
    if (group === '建议' && index === 1 && songs.length) return songs;
    return groups[index % groups.length];
  };
  const labelFor = index => customGroups ? customGroups[index][0] : group === '时间' ? months[index][1] : names[group][index % names[group].length];
  const cards = customGroups
    ? customGroups.map(([, badge, note]) => [badge, '', note])
    : months;
  const voiceButton = group === '建议' ? `<button type="button" class="workspace-voice collection-group-voice" aria-label="按住说话，调整归类方案" title="按住说话，调整归类方案">按住说话</button>` : '';
  content.innerHTML = `<h1 class="collection-title">Song <span>126</span></h1>${group === '建议' ? '<p class="collection-group-reason" role="status"><img alt=""></p>' : ''}<div class="collection-months">${cards.map(([month,,note,front,back],index)=>{
    const label = labelFor(index);
    const badge=customGroups||group==='时间'?month:group==='歌手'?'SINGER':group==='流派'?'GENRE':englishLabels[label];
    return `<article><button class="collection-month-art" data-month="${index}" aria-label="查看${label}的歌曲列表"><img class="month-back" src="${customGroups ? tracksFor(index)[1].img : asset(back)}" alt=""><img class="month-front" src="${customGroups ? tracksFor(index)[0].img : asset(front)}" alt=""><span class="month-glass"><b>${badge}</b></span></button><button class="month-quick-play" data-month-play="${index}" aria-label="播放${label}"><img src="${asset('f04ca.svg')}" alt=""></button><div class="month-caption"><h2>${label}</h2><span>${tracksFor(index).length}首</span></div><p>${note}</p></article>`;
  }).join('')}</div>${voiceButton}`;
  const reason = content.querySelector('.collection-group-reason');
  if (reason) {
    reason.querySelector('img').src = phone.dataset.appearance === 'cloud'
      ? asset('1cf12.png')
      : phone.dataset.appearanceImage || asset('1cf12.png');
    const explanation = customGroups
      ? '好的，Ross。' + reasoning
      : 'Hi, Ross。我按最近常听、听歌偏好和收藏时间整理，也挑出了几组好久没听的歌。';
    const copy = explanation + '还想要怎么分类，可以告诉我。';
    reason.setAttribute('aria-label', copy);
    const visualCopy = document.createElement('span');
    visualCopy.setAttribute('aria-hidden', 'true');
    Array.from(copy).forEach((letter, index) => {
      const character = document.createElement('span');
      character.className = 'collection-reason-character';
      character.textContent = letter;
      character.style.animationDelay = index * 18 + 'ms';
      visualCopy.append(character);
    });
    reason.append(visualCopy);
  }
  const voice = content.querySelector('.collection-group-voice');
  if (voice) {
    phone.append(voice);
    const idleLabel = voice.getAttribute('aria-label');
    voice.onpointerdown = event => {
      voice.setPointerCapture(event.pointerId);
      voice.classList.add('is-holding');
      voice.textContent = '松开生成归类方案';
      voice.setAttribute('aria-label', '松开生成归类方案');
    };
    voice.onpointercancel = voice.onlostpointercapture = () => {
      voice.classList.remove('is-holding');
      voice.textContent = '按住说话';
      voice.setAttribute('aria-label', idleLabel);
    };
    voice.onclick = () => {
      panel.dataset.suggestionPlan = suggestionPlan === 'scenes' ? 'energy' : 'scenes';
      window.renderCollectionPages({ panel, content, selected, songs, components, start });
      panel.scrollTop = 0;
      phone.querySelector('.collection-group-voice')?.focus({ preventScroll: true });
    };
  }
  content.querySelectorAll('[data-month]').forEach(button=>button.onclick=()=>{
    const index = Number(button.dataset.month);
    const title = labelFor(index);
    const tracks = tracksFor(index);
    window.openCollectionSongList({ panel, title, tracks, start, source: button });
  });
  content.querySelectorAll('[data-month-play]').forEach(button => {
    const index = Number(button.dataset.monthPlay);
    button.onclick = () => start(tracksFor(index), 0, labelFor(index));
  });
  content.querySelectorAll('[data-collection-group]').forEach(button=>button.onclick=()=>{panel.dataset.collectionGroup=button.dataset.collectionGroup;window.renderCollectionPages({panel,content,selected,songs,components,start});});
};

window.openCollectionSongList = ({ panel, title, tracks, start, source }) => {
  const shell = panel.closest('.phone');
  shell.querySelector('.collection-song-detail')?.remove();
  const asset = collectionAsset;
  const count = tracks.length;
  const escapeText = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const detail = document.createElement('section');
  detail.className = 'collection-song-detail'; detail.setAttribute('aria-label', `${title}的歌曲列表`);
  detail.innerHTML = `<div class="collection-detail-scroll"><div class="collection-detail-canvas"><button class="collection-detail-back" aria-label="返回歌曲分组"><img src="${asset('e223a.svg')}" alt=""></button><header class="collection-detail-heading"><h1></h1><div><span>${count}</span><small>首收藏</small></div><button class="collection-detail-play" aria-label="播放全部歌曲"><img src="${asset('54f3c.svg')}" alt=""></button></header><div class="collection-detail-art" aria-hidden="true"><img class="detail-art-four" src="${asset('f589b.png')}" alt=""><img class="detail-art-three" src="${asset('f589b.png')}" alt=""><img class="detail-art-two" src="${asset('651c4.png')}" alt=""><img class="detail-art-one" src="${asset('2e718.png')}" alt=""></div><ol class="collection-detail-tracks">${tracks.map((track, index)=>`<li><img class="detail-row-line" src="${asset('7476e.svg')}" alt=""><button data-detail-track="${index}" aria-label="播放 ${escapeText(track.t)}，${escapeText(track.a)}"><b>${String(index+1).padStart(2,'0')}.</b><strong>${escapeText(track.t)}</strong><span>${escapeText(track.a)}</span><small>${escapeText(track.note || track.w || '')}</small></button></li>`).join('')}</ol></div></div><div class="collection-detail-bottom" aria-hidden="true"></div>`;
  detail.querySelector('h1').textContent = title;
  detail.querySelector('.collection-detail-scroll').tabIndex = 0;
  detail.append(detail.querySelector('.collection-detail-back'));
  shell.append(detail); shell.classList.add('collection-detail-open');
  const close = () => {
    detail.remove(); shell.classList.remove('collection-detail-open'); observer.disconnect();
    if (!panel.hidden && source.isConnected) source.focus({ preventScroll: true });
  };
  detail.querySelector('.collection-detail-back').onclick = close;
  detail.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  detail.querySelector('.collection-detail-play').onclick = () => start(tracks, 0, title);
  detail.querySelectorAll('[data-detail-track]').forEach(button => button.onclick = () => start(tracks, Number(button.dataset.detailTrack), title));
  const observer = new MutationObserver(() => { if (shell.dataset.workspacePage !== 'favorites') close(); });
  observer.observe(shell, { attributes: true, attributeFilter: ['data-workspace-page'] });
  detail.querySelector('.collection-detail-back').focus({ preventScroll: true });
};
