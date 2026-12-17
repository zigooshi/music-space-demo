// Explainable, editable prototype queue. BPM values below are synthetic fixtures.
(() => {
  const BPM = [124, 104, 118, 132, 92, 128, 88, 126, 110];
  // Fictional profile for the user-requested all-knowing assistant scenario.
  const profile = {
    energy: '今晚体力有余量，但下班后更习惯先稳住节奏再发力',
    preference: '运动时喜欢连续的英文律动，熟悉的华语歌常留作后半程的奖励'
  };
  const plans = {
    commute: [0, 8, 1, 2, 7, 5, 3, 4, 6],
    run: [1, 8, 2, 0, 7, 5, 3, 4, 6]
  };
  let scene = 'commute';
  let selectedList = null;
  let order = [si, ...plans.commute.filter(index => index !== si)];
  let manual = false;
  let previous = null;
  let adjustmentReply = '';
  let replyTimer = 0;
  let session, list, explanation, editedLabel, undo, live;
  let dragging = null;
  let autoFrame = 0;
  const scroller = document.getElementById('cscroll');
  const create = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const snapshot = () => ({ order: [...order], manual });
  const announce = text => { if (live) live.textContent = text; };
  const stage = id => {
    if (scene === 'run') return [1, 8].includes(id) ? '热身' : [4, 6].includes(id) ? '放松' : '稳定节奏';
    if (selectedList) return '列表选曲';
    return [0, 8, 1].includes(id) ? '熟悉开场' : [4, 6].includes(id) ? '柔和收尾' : '节奏过渡';
  };
  const reason = id => {
    if (selectedList?.notes?.[id]) return selectedList.notes[id];
    if (SONGS[id].fixture) return SONGS[id].w;
    if (scene === 'run') {
      const phase = stage(id);
      return phase === '热身' ? '节奏较缓，放在进入状态的一段'
        : phase === '放松' ? '降低节奏，留给结束后的放松'
          : '逐步增加节奏，连接中段能量';
    }
    return stage(id) === '熟悉开场' ? '用华语旋律建立熟悉感'
      : stage(id) === '柔和收尾' ? '声音更柔和，放在最后慢慢收住'
        : '在熟悉的声音之间换一点律动';
  };
  const describe = () => {
    if (manual) {
      const next = order.slice(order.indexOf(si) + 1, order.indexOf(si) + 4);
      const names = next.map(id => `《${SONGS[id].t}》`).join('、');
      return `已保留你的手动顺序，当前歌曲不会被打断。${names ? `接下来依次是${names}。` : '当前歌曲之后将按队列继续循环。'}${scene === 'run' ? '这份顺序不再强制按 BPM 递进。' : '我不会把它重新排回原来的编排。'}`;
    }
    if (selectedList) return `正在按「${selectedList.title}」的歌曲顺序播放，共 ${order.length} 首。可以点选其中一首，也可以拖动调整顺序。`;
    return scene === 'run'
      ? '当前这首先继续。接下来用 104–110 BPM 的示例曲目热身，中段从 118 BPM 逐步增加到 132 BPM，最后用 92、88 BPM 的曲目收住。每首歌标出了所在阶段，你可以直接调整顺序。'
      : '看现在的时间、耳机连接和通勤状态，我猜你还在下班路上。先用熟悉的华语旋律陪你走一段，中间换一点流行与 R&B 律动，最后慢慢收住。当前这首继续，后面按这个顺序接上。';
  };
  const updateExplanation = () => {
    if (!session?.isConnected) return;
    explanation.textContent = describe();
    editedLabel.textContent = manual ? '你的排序' : selectedList ? '列表顺序' : 'AI 编排';
    undo.hidden = !previous;
  };
  const respondToAdjustment = (id, before) => {
    window.setDJStatus?.('看到了，正在理解你的调整','thinking');
    clearTimeout(replyTimer);
    const from = before.indexOf(id);
    const to = order.indexOf(id);
    const earlier = to < from;
    const crossed = before.filter((key, index) => key !== id && index >= Math.min(from, to) && index <= Math.max(from, to));
    // Compare the whole crossed segment, not only its first track.
    const reference = crossed.find(key => [0, 1, 6, 8].includes(key) !== [0, 1, 6, 8].includes(id)) ?? crossed[0];
    const familiar = key => [0, 1, 6, 8].includes(key);
    const artist = key => SONGS[key].a.split(' · ')[0];
    const counts = new Map();
    crossed.forEach(key => counts.set(artist(key), (counts.get(artist(key)) || 0) + 1));
    const dominant = [...counts].sort((a, b) => b[1] - a[1])[0];
    let hypothesis;
    let prediction;
    if (scene === 'run' && reference !== undefined) {
      const faster = BPM[id] > BPM[reference];
      hypothesis = earlier
        ? (faster ? '你可能想更早进入有冲劲的部分，而不是慢慢热身。' : '你可能想先把节奏放缓一点，再慢慢进入状态。')
        : (faster ? '你可能想把更强的节奏留到后半程，不急着提速。' : '你可能想先保持住现在的节奏，把放松留到后面。');
      hypothesis += `结合你${profile.energy}，以及${profile.preference}的习惯，我更倾向于把这次调整理解成你在选择发力的时机，而不是单纯按快慢排歌。`;
      prediction = earlier === faster ? '接下来你可能也会优先听节奏更强的歌，或把舒缓的歌留到最后。' : '接下来你可能会继续把缓一些的歌提前，而不是马上提高节奏。';
    } else if (!earlier && dominant?.[1] >= 2 && dominant[0] !== artist(id)) {
      const names = crossed.filter(key => artist(key) === dominant[0]).map(key => `《${SONGS[key].t}》`).slice(0, 3).join('、');
      hypothesis = `你让 ${dominant[0]} 的${names}先播放，把《${SONGS[id].t}》留在它们后面。比起不喜欢这首，更可能是你想先延续这位歌手的声音，不急着切换。`;
      prediction = `接下来你可能还会把 ${dominant[0]} 的歌提前，或继续听完这一段再换歌手。`;
    } else if (reference !== undefined && familiar(id) !== familiar(reference)) {
      hypothesis = earlier
        ? (familiar(id) ? '你可能更想先听熟悉的华语旋律，暂时不急着换口味。' : '你可能想更早换一点声音，不想一直停在熟悉的华语段落。')
        : (familiar(id) ? '你可能想先换换口味，把熟悉的旋律留到后面。' : '你可能更想延续熟悉感，晚一点再切换声音。');
      const preferFamiliar = earlier === familiar(id);
      prediction = preferFamiliar ? '接下来你可能还会把华语歌提前，或暂时跳过风格切换较大的歌。' : '接下来你可能会优先听英文流行段落，再回到华语旋律。';
    } else {
      hypothesis = earlier
        ? '你可能此刻更想听这首，或者想让它更早接住上一首的感觉。'
        : '你可能想让前面的感觉多停留一会儿，把这首留到更合适的时候。';
      prediction = earlier ? `接下来你可能会直接播放《${SONGS[id].t}》，或把 ${artist(id)} 的其他歌也提前。` : `接下来你可能先听完排在它前面的几首，再回到《${SONGS[id].t}》。`;
    }
    if (scene === 'run') {
      const strongerFirst = reference !== undefined && earlier === (BPM[id] > BPM[reference]);
      hypothesis = strongerFirst ? '你今晚还有余力，看来想先延续律动，把熟悉的旋律留作奖励。' : '按你先稳住再发力的习惯，看来这次更想慢慢进入状态。';
      prediction = strongerFirst ? '猜你接下来还会把舒缓的歌往后放。' : '猜你接下来会先听完这段，再换更有劲的歌。';
    } else if (!earlier && dominant?.[1] >= 2 && dominant[0] !== artist(id)) {
      hypothesis = `你让 ${dominant[0]} 的歌先连着放，看来想延续这个声音。`;
      prediction = '猜你还会把同类歌曲提前，晚一点再换口味。';
    } else {
      hypothesis = earlier ? `你把《${SONGS[id].t}》提前了，看来此刻更想听这个声音。` : `你把《${SONGS[id].t}》往后放，看来想先延续前面的感觉。`;
      prediction = earlier ? '猜你接下来也会优先听同类的歌。' : '猜你会先听完这一段，再回来听它。';
    }
    adjustmentReply = `${hypothesis}${prediction}`;
    replyTimer = setTimeout(() => {
      if (!session?.isConnected || dragging) return;
      updateExplanation();
      whisper(adjustmentReply);
      list.querySelector('.queue-adjustment')?.remove();
      const reply = create('div', 'queue-adjustment');
      const avatar = create('span', 'queue-reply-avatar');
      avatar.setAttribute('role', 'img');
      avatar.setAttribute('aria-label', 'YAXIN的DJ');
      const text = create('p', '', '');
      reply.append(avatar, text);
      list.querySelector(`[data-song-index="${id}"]`).append(reply);
      const content = adjustmentReply;
      const letters = Array.from(content);
      let cursor = 0;
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      reply.classList.add('is-replying');
      window.setDJStatus?.('正在解释这次调整','thinking');
      text.classList.add('caret');
      const type = () => {
        if (!reply.isConnected || dragging) return;
        text.textContent = reduced ? content : letters.slice(0, ++cursor).join('');
        if (reduced || cursor >= letters.length) {
          reply.classList.remove('is-replying'); text.classList.remove('caret');
          window.setDJStatus?.('顺序记下了，按你的安排继续','delight');
          announce(content); return;
        }
        replyTimer = setTimeout(type, /[，。！？]/.test(letters[cursor - 1]) ? 150 : 28);
      };
      type();
      reply.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }, 450);
  };
  const select = (id, { startAt, keepChat = false } = {}) => {
    if (!SONGS[id]) return false;
    if (startAt !== undefined) pos = Math.max(0, Math.min(startAt, SONGS[id].d - 1));
    else if (si !== id) pos = 0;
    si = id;
    playing = true;
    paint();
    if (!keepChat) closeChat();
    return true;
  };
  const renderRows = () => {
    if (!list) return;
    list.replaceChildren();
    order.forEach((id, position) => {
      const song = SONGS[id];
      const row = create('div', 'queue-row');
      row.dataset.songIndex = id;
      if (id === si) row.classList.add('current');
      const play = create('button', 'queue-song');
      play.type = 'button';
      play.setAttribute('aria-label', `播放 ${song.t}`);
      const cover = create('img', 'queue-cover');
      cover.src = song.img; cover.alt = ''; cover.loading = 'lazy';
      const info = create('span', 'queue-track-info');
      info.append(create('b', '', song.t), create('span', 'queue-artist', song.a));
      info.append(create('span', 'queue-reason', reason(id)));
      const meta = create('span', 'queue-track-meta');
      meta.append(create('span', 'queue-phase', id === si ? '当前歌曲' : stage(id)));
      meta.append(create('span', '', song.fixture ? '演示曲目' : scene === 'run' ? `${BPM[id]} BPM` : fmt(song.d)));
      play.append(cover, info, meta);
      play.addEventListener('click', () => select(id));
      const handle = create('button', 'queue-handle');
      handle.type = 'button';
      handle.setAttribute('aria-label', `调整顺序：${song.t}`);
      handle.title = '拖动排序；Alt + 方向键调整';
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
      for (const x of [9, 15]) for (const y of [6, 12, 18]) {
        const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        dot.setAttribute('cx', x); dot.setAttribute('cy', y); dot.setAttribute('r', '1.25');
        svg.append(dot);
      }
      handle.append(svg);
      // The currently playing row stays anchored until the next queue render.
      const locked = position === 0 && id === si;
      handle.disabled = locked;
      if (locked) handle.title = '正在播放';
      handle.addEventListener('pointerdown', event => startDrag(event, id, row, handle));
      handle.addEventListener('keydown', event => {
        if (!event.altKey || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        const from = order.indexOf(id);
        const min = order[0] === si ? 1 : 0;
        const to = Math.max(min, Math.min(order.length - 1, from + (event.key === 'ArrowUp' ? -1 : 1)));
        if (from === to) return;
        previous = snapshot();
        order.splice(from, 1); order.splice(to, 0, id); manual = true;
        renderRows(); updateExplanation();
        list.querySelector(`[data-song-index="${id}"] .queue-handle`).focus();
        announce(`${song.t} 已移到第 ${to + 1} 首，播放顺序已更新`);
        respondToAdjustment(id, previous.order);
      });
      row.append(play, handle); list.append(row);
    });
  };
  function reorderAt(y) {
    if (!dragging?.moved) return;
    const candidates = [...list.children].filter(row => row !== dragging.row && !(Number(row.dataset.songIndex) === si && order[0] === si));
    const before = candidates.find(row => {
      return y < list.getBoundingClientRect().top + (row.offsetTop + row.offsetHeight / 2) * dragging.scale;
    });
    const oldOrder = [...list.children];
    const positions = new Map(oldOrder.map(row => [row, row.offsetTop]));
    if (before) list.insertBefore(dragging.row, before); else list.append(dragging.row);
    order = [...list.children].map(row => Number(row.dataset.songIndex));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const row of list.children) {
        if (row === dragging.row) continue;
        const delta = positions.get(row) - row.offsetTop;
        if (delta) {
          row.getAnimations().forEach(animation => animation.cancel());
          row.animate([{ transform: `translateY(${delta}px)` }, { transform: 'translateY(0)' }], { duration: 300, easing: 'cubic-bezier(.16,1,.3,1)' });
        }
      }
    }
  }
  function autoScroll(now) {
    autoFrame = 0;
    if (!dragging) return;
    const rect = scroller.getBoundingClientRect();
    if (dragging.moved && dragging.y < rect.top + 42) scroller.scrollTop -= 7;
    if (dragging.moved && dragging.y > rect.bottom - 42) scroller.scrollTop += 7;
    reorderAt(dragging.y);
    const d = dragging;
    const dt = Math.min((now - d.last) / 1000 || 0.016, 0.05);
    d.last = now;
    const target = d.y - d.grabY;
    // Critically damped follow, adapted from the supplied Shredder spring.
    const offset = d.visualY - target;
    const term = d.velocity + 30 * offset;
    const decay = Math.exp(-30 * dt);
    d.visualY = target + (offset + term * dt) * decay;
    d.velocity = (d.velocity - 30 * term * dt) * decay;
    const naturalTop = list.getBoundingClientRect().top + d.row.offsetTop * d.scale;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    d.row.style.transform = `translateY(${((still ? target : d.visualY) - naturalTop) / d.scale}px) rotate(${still ? 0 : Math.max(-2, Math.min(2, (d.x - d.startX) * .035))}deg) scale(${still ? 1 : 1.02})`;
    autoFrame = requestAnimationFrame(autoScroll);
  }
  function startDrag(event, id, row, handle) {
    if (event.button !== 0 || dragging) return;
    clearTimeout(replyTimer);
    list.querySelector('.queue-adjustment')?.remove();
    event.preventDefault(); event.stopPropagation();
    row.getAnimations().forEach(animation => animation.cancel());
    const rect = row.getBoundingClientRect();
    dragging = { id, row, handle, pointer: event.pointerId, startX: event.clientX, x: event.clientX, startY: event.clientY, y: event.clientY, grabY: event.clientY - rect.top, visualY: rect.top, velocity: 0, last: performance.now(), scale: rect.width / row.offsetWidth, moved: false, before: snapshot() };
    list.setPointerCapture(event.pointerId);
    row.classList.add('is-dragging');
    window.setDJStatus?.('你来调整，我跟着听','listening');
    autoFrame = requestAnimationFrame(autoScroll);
  }
  function moveDrag(event) {
    if (!dragging || event.pointerId !== dragging.pointer) return;
    event.preventDefault();
    dragging.y = event.clientY;
    dragging.x = event.clientX;
    if (Math.abs(event.clientY - dragging.startY) > 4) dragging.moved = true;
    reorderAt(event.clientY);
  }
  function stopDrag() {
    const completed = dragging;
    dragging = null;
    cancelAnimationFrame(autoFrame); autoFrame = 0;
    completed.row.classList.remove('is-dragging');
    const from = completed.row.style.transform;
    completed.row.style.transform = '';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) completed.row.animate([{ transform: from }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.16,1,.3,1)' });
    if (list.hasPointerCapture(completed.pointer)) list.releasePointerCapture(completed.pointer);
    return completed;
  }
  function endDrag(event) {
    if (!dragging || event.pointerId !== dragging.pointer) return;
    const completed = stopDrag();
    if (order.join(',') !== completed.before.order.join(',')) {
      previous = completed.before; manual = true;
      updateExplanation();
      announce(`${SONGS[completed.id].t} 已移到第 ${order.indexOf(completed.id) + 1} 首，播放顺序已更新`);
      respondToAdjustment(completed.id, completed.before.order);
    }
  }
  function cancelDrag() {
    if (!dragging) return;
    const completed = stopDrag();
    order = completed.before.order; manual = completed.before.manual;
    renderRows(); updateExplanation();
  }
  const open = () => {
    cancelDrag();
    openChat(true);
    document.querySelector('.queue-session')?.remove();
    session = create('section', 'queue-session');
    const intro = create('div', 'msg ai');
    const avatar = create('div', 'orb sm');
    const body = create('div', 'body');
    const message = create('div', 'txt');
    message.append(create('b', 'queue-intro-title', selectedList ? '按这张列表，接着听' : '这组歌，我这样安排'));
    explanation = create('p', 'queue-explanation');
    message.append(explanation);
    body.append(message);
    intro.append(avatar, body);
    const panel = create('section', 'gen explainable-queue');
    const header = create('div', 'queue-title');
    header.append(create('b', '', `播放队列 · ${order.length} 首`));
    editedLabel = create('span', 'queue-edited'); header.append(editedLabel);
    undo = create('button', 'queue-undo', '撤销排序'); undo.type = 'button';
    undo.addEventListener('click', () => {
      if (!previous) return;
      clearTimeout(replyTimer); adjustmentReply = '';
      order = previous.order; manual = previous.manual; previous = null;
      renderRows(); updateExplanation(); announce('已恢复上一次排序');
    });
    header.append(undo);
    const scenes = create('div', 'queue-context');
    scenes.append(create('b', '', selectedList ? selectedList.title : scene === 'run' ? '正在跑步' : '下班路上'));
    scenes.append(create('span', '', selectedList ? '来自你选择的歌曲列表' : scene === 'run' ? '根据你刚才的对话判断' : '根据时间、耳机连接与通勤状态判断'));
    const note = create('p', 'queue-demo-note', scene === 'run' ? '情境演示 · 已知体力与偏好为虚构设定，BPM 为示例值' : '情境演示 · 场景与个人偏好使用模拟数据');
    const phases = create('div', 'queue-phases');
    for (const text of (scene === 'run' ? ['热身', '稳定节奏', '放松'] : selectedList ? ['按列表顺序', '可点选播放', '可拖动调整'] : ['熟悉开场', '节奏过渡', '柔和收尾'])) phases.append(create('span', '', text));
    list = create('div', 'queue-rows');
    list.addEventListener('pointermove', moveDrag);
    list.addEventListener('pointerup', endDrag);
    list.addEventListener('pointercancel', cancelDrag);
    list.addEventListener('lostpointercapture', () => { if (dragging) cancelDrag(); });
    live = create('div', 'queue-live'); live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
    panel.append(header, scenes, phases, note, list, live);
    session.append(intro, panel); stream.append(session);
    updateExplanation(); renderRows();
    window.setDJStatus?.(manual?'按你的顺序，接着陪你听':'队列已就绪，查看编排','delight');
    session.scrollIntoView({ block: 'start', behavior: 'instant' });
  };
  const plan = (nextScene, reveal = true) => {
    cancelDrag();
    selectedList = null;
    clearTimeout(replyTimer); adjustmentReply = '';
    scene = nextScene === 'run' ? 'run' : 'commute';
    order = [si, ...plans[scene].filter(id => id !== si)];
    manual = false; previous = null;
    document.getElementById('ctx').lastElementChild.textContent = scene === 'run' ? '跑步中' : '下班路上';
    if (reveal) open();
    else session?.remove();
  };
  const step = delta => {
    cancelDrag();
    const at = order.indexOf(si);
    si = order[(at + delta % order.length + order.length) % order.length];
    pos = 0; paint();
    if (session?.isConnected) { renderRows(); updateExplanation(); }
  };
  const enqueue = id => {
    if (id === si) return;
    cancelDrag();
    order = order.filter(key => key !== id);
    order.splice(Math.max(0, order.indexOf(si) + 1), 0, id);
    manual = true;
    if (session?.isConnected) { renderRows(); updateExplanation(); }
  };
  const explore = direction => {
    const routes = { energy: [3,5,7,2,0,8,1,4,6], calm: [6,4,1,8,2,7,0,5,3], familiar: [8,1,0,6,2,5,7,4,3], fresh: [3,7,4,2,5,6,0,1,8] };
    if (!routes[direction]) return;
    selectedList = null;
    cancelDrag(); clearTimeout(replyTimer); adjustmentReply = '';
    previous = snapshot(); order = [si, ...routes[direction].filter(id => id !== si)]; manual = true;
    if (session?.isConnected) { renderRows(); updateExplanation(); }
    return SONGS[order[1]].t;
  };
  const playOrder = (ids, start, context = null, options = {}) => {
    if (!ids.includes(start) || ids.some(id => !SONGS[id])) return false;
    cancelDrag();
    clearTimeout(replyTimer);
    adjustmentReply = '';
    manual = false;
    previous = null;
    scene = options.scene === 'run' ? 'run' : 'commute';
    selectedList = context;
    order = [...new Set(ids)];
    const started = select(start, { startAt: 0, ...options });
    if (session?.isConnected) { renderRows(); updateExplanation(); }
    return started;
  };
  const artistKey = artist => artist.split(/ · | \/ /)[0].normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim();
  const resolveTrack = (track, title) => {
    const id = SONGS.findIndex(song => song.t === track.t && artistKey(song.a) === artistKey(track.a));
    if (id >= 0) return id;
    SONGS.push({ ...track, d: track.d || 180, w: track.note || title, fixture: true });
    return SONGS.length - 1;
  };
  const playTracks = (tracks, position, { title, source, startAt = 0, keepChat = false, scene } = {}) => {
    if (!tracks[position]) return false;
    const ids = tracks.map(track => resolveTrack(track, title));
    const notes = Object.fromEntries(ids.map((id, index) => [id, tracks[index].note]));
    return playOrder(ids, ids[position], { title, source, notes }, { startAt, keepChat, scene });
  };
  const isSource = source => selectedList?.source === source && order.includes(si);
  window.djQueue = { playOrder, playTracks, resolveTrack, isSource, runningTracks: () => plans.run.filter(id => id !== si).map(id => SONGS[id]), updateOrder: ids => { if (ids.includes(si)) order = [...ids]; }, open, plan, step, enqueue, explore, select, peek: (count = 3) => order.slice(order.indexOf(si) + 1).concat(order.slice(0, order.indexOf(si))).slice(0,count) };
})();
