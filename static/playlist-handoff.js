// Screenshot-backed local handoff, not navigation to or writes in QQ Music.
(() => {
  let panel;
  const actorMarkup = `<div class="handoff-actor"><svg class="handoff-pointer" viewBox="0 0 40 48" aria-hidden="true"><path d="M5 4 L32 26 L20 28 L15 40 Z" fill="#35bf86" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>
        <div class="handoff-guide"><div class="handoff-mascot" role="img" aria-label="元宝指向创建好的歌单"></div></div><div class="handoff-speech" role="status">创建好啦</div></div>`;
  const animateActor = actor => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      actor.querySelector('.handoff-guide').animate([
        { transform: 'translate(-100px,-300px) scale(.5)', opacity: 0, offset: 0 },
        { transform: 'translate(-40px,-100px) scale(1.1) rotate(-8deg)', opacity: 1, offset: .6 },
        { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1, offset: 1 }
      ], { duration: 850, easing: 'cubic-bezier(.16,1,.3,1)' });
      return actor.animate([
        { transform: 'translate(0,0)' },
        { transform: 'translate(-16px,-12px)', offset: .55 },
        { transform: 'translate(0,0)' }
      ], { duration: 850, delay: 850, iterations: 3, easing: 'ease-in-out' });
    }
  };
  window.pointToSavedPlaylist = target => {
    target.querySelector('.handoff-actor')?.remove();
    target.insertAdjacentHTML('beforeend', actorMarkup);
    const actor = target.lastElementChild;
    const animation = animateActor(actor);
    if (animation) {
      animation.finished.then(() => actor.remove(), () => actor.remove());
    } else {
      window.setTimeout(() => actor.remove(), 1500);
    }
  };
  window.closePlaylistHandoff = () => {
    panel?.getAnimations({subtree:true}).forEach(animation=>animation.cancel());
    if (panel) panel.hidden = true;
    phone.classList.remove('showing-handoff');
  };
  window.showPlaylistHandoff = () => {
    if (!panel) {
      panel = document.createElement('section'); panel.className = 'playlist-handoff'; panel.hidden = true;
      panel.setAttribute('aria-label', 'QQ音乐我的页面模拟');
      panel.innerHTML = `<img class="handoff-page" src="assets/qqmusic-my-reference.png" alt="QQ音乐我的页面示意，自建歌单的第一张歌单">
        <button class="handoff-back" type="button">返回对话</button>
        ${actorMarkup}
        <small class="handoff-note">页面跳转演示 · 未写入真实账号</small>`;
      phone.append(panel);
      panel.querySelector('.handoff-back').onclick = window.closePlaylistHandoff;
    }
    panel.hidden = false; phone.classList.add('showing-handoff');
    window.setDJStatus?.('歌单创建好啦', 'delight');
    panel.getAnimations({subtree:true}).forEach(animation=>animation.cancel());
    animateActor(panel.querySelector('.handoff-actor'));
  };
})();
