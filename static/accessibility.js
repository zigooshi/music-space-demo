// Add keyboard access without changing the supplied prototype's services.
const controlLabels = {
  bQueue: '播放队列', bPrev: '上一首', bPlay: '播放或暂停',
  bNext: '下一首', bLike: '喜欢这首', why: '为什么推荐这首',
  cvw: '查看封面取色', whisper: '打开音乐助手对话',
  cmpC: '返回首页', cmpI: '返回首页', cmpN: '下一首',
  cmpP: '播放或暂停', grab: '收起对话', send: '发送消息'
};
for (const [id, label] of Object.entries(controlLabels)) {
  const control = document.getElementById(id);
  control.setAttribute('role', 'button');
  control.setAttribute('tabindex', '0');
  control.setAttribute('aria-label', label);
  control.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    control.click();
  });
}
const searchControl = document.querySelector('.ib');
searchControl.setAttribute('role', 'button');
searchControl.setAttribute('tabindex', '0');
searchControl.setAttribute('aria-label', '搜索音乐');
searchControl.addEventListener('click', () => { openChat(); ipt.focus(); });
searchControl.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    searchControl.click();
  }
});
ipt.setAttribute('aria-label', '向音乐助手发送消息');
for (const pad of pads) {
  pad.setAttribute('role', 'group');
  pad.setAttribute('tabindex', '0');
  pad.setAttribute('aria-label', '声音偏好：左右调整熟悉与新鲜，上下调整安静与燃');
  pad.addEventListener('keydown', event => {
    const directions = { ArrowLeft: [-.1, 0], ArrowRight: [.1, 0], ArrowUp: [0, -.1], ArrowDown: [0, .1] };
    const delta = directions[event.key];
    if (!delta) return;
    event.preventDefault();
    setKnob(px + delta[0], py + delta[1]);
  });
  pad.addEventListener('keyup', event => {
    if (event.key.startsWith('Arrow')) pad.dispatchEvent(new Event('pointerup'));
  });
}
mic.setAttribute('role', 'button');
mic.setAttribute('tabindex', '0');
mic.setAttribute('aria-label', '语音输入演示');
mic.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    handle('来点适合下雨天的');
  }
});
