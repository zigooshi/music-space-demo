// Restored six scenario entry points from the previous published prototype.
(() => {
  const scenarios = [
  {
    "title": "你爱的TA有新消息啦",
    "entryLabel": "常听歌手官宣演出",
    "trigger": "个性化热点",
    "action": "看看演出信息",
    "paragraphs": [
      "你最近常听的歌手有深圳演出消息。我把演出信息和现场预习放一起了，当前这首继续。"
    ],
    "receipt": "已展开演出资料示例；正式版本将跳转官方演出页。",
    "kind": "event",
    "bubbles": [
      "看看相关歌曲",
      "换一种听感",
      "接着听这一组"
    ],
    "replies": [
      "相关歌曲已经放在下面，可以先听一首。",
      "从这组熟悉的声音开始，再慢慢调整听感。",
      "歌曲列表已经准备好，可以全部播放，也可以保存歌单。"
    ],
    "cardMarkup": "<div class=\"scene-event\"><div class=\"scene-date\">12.20<small>周日 · 19:30</small></div><div><h4>Lorde · 深圳站</h4><p>深圳湾体育中心 · 春茧</p><small>11/08 12:00 开票 · 演出示意</small></div></div>"
  },
  {
    "title": "新专辑预约提醒",
    "entryLabel": "关注歌手发布新专",
    "trigger": "个性化热点",
    "action": "预约这张专辑",
    "paragraphs": [
      "你之前问过的歌手要发新专了。先行曲可以先听，其余歌曲上线时再告诉你。"
    ],
    "receipt": "已模拟预约。此 demo 不创建系统提醒，也不订阅真实专辑。",
    "kind": "release",
    "bubbles": [
      "看看相关歌曲",
      "换一种听感",
      "接着听这一组"
    ],
    "replies": [
      "相关歌曲已经放在下面，可以先听一首。",
      "从这组熟悉的声音开始，再慢慢调整听感。",
      "歌曲列表已经准备好，可以全部播放，也可以保存歌单。"
    ],
    "cardMarkup": "<div class=\"scene-release\"><small>A2O LITE · 首张迷你专辑</small><h4>等新声音上线</h4><div class=\"scene-countdown\">06 <small>天</small> 04 <small>时</small> 27 <small>分</small></div><p>先行曲已开放 · 其余歌曲上线后解锁</p><small>发行信息与倒计时为演示数据</small></div>"
  },
  {
    "title": "推荐整理收藏",
    "entryLabel": "收藏新增待整理",
    "trigger": "历史与变化",
    "action": "确认所选歌单草稿",
    "paragraphs": [
      "最近收藏又多了一些。我先按早晨通勤、深夜放松和跑步时听分好草稿，你确认后才会创建歌单。"
    ],
    "receipt": "三份草稿已在本次演示中确认；没有写入真实 QQ 音乐歌单。",
    "kind": "collection",
    "bubbles": [
      "看看相关歌曲",
      "换一种听感",
      "接着听这一组"
    ],
    "replies": [
      "相关歌曲已经放在下面，可以先听一首。",
      "从这组熟悉的声音开始，再慢慢调整听感。",
      "歌曲列表已经准备好，可以全部播放，也可以保存歌单。"
    ],
    "cardLayout": 7,
    "songListIndex": 7
  },
  {
    "title": "听歌变化",
    "entryLabel": "本周听歌习惯变化",
    "trigger": "历史与变化",
    "action": "看看这段声音",
    "paragraphs": [
      "这周你更常在深夜听 R&B。我猜你想留一点独处时间，要不要把这段声音单独留一份？"
    ],
    "receipt": "已为你展示深夜 R&B 示例：Save Your Tears、Less Than Zero、Starboy。",
    "kind": "report",
    "bubbles": [
      "看看相关歌曲",
      "换一种听感",
      "接着听这一组"
    ],
    "replies": [
      "相关歌曲已经放在下面，可以先听一首。",
      "从这组熟悉的声音开始，再慢慢调整听感。",
      "歌曲列表已经准备好，可以全部播放，也可以保存歌单。"
    ],
    "cardMarkup": "<div class=\"scene-report\"><small>本周音乐变化 · 示例周报</small><h4>深夜听歌，是上周的 2 倍</h4><div class=\"scene-bars\"><p>上周 <i style=\"--bar:40%\"></i><span>4 小时</span></p><p>本周 <i style=\"--bar:80%\"></i><span>8 小时</span></p></div><div class=\"scene-stats\"><p><b>23.5h</b>总时长</p><p><b>6</b>新歌手</p><p><b>19</b>单曲循环</p></div></div>"
  },
  {
    "title": "晨跑计划",
    "entryLabel": "到了晨跑时间",
    "trigger": "听歌目标",
    "action": "准备跑步队列",
    "paragraphs": [
      "第 6 天的跑步音乐准备好了。按你先稳住再发力的习惯，前面熟悉一点，中段再接英文律动。"
    ],
    "receipt": "跑步队列已准备好，当前这首继续。",
    "kind": "run",
    "bubbles": [
      "看看相关歌曲",
      "换一种听感",
      "接着听这一组"
    ],
    "replies": [
      "相关歌曲已经放在下面，可以先听一首。",
      "从这组熟悉的声音开始，再慢慢调整听感。",
      "歌曲列表已经准备好，可以全部播放，也可以保存歌单。"
    ],
    "cardMarkup": "<div class=\"scene-run\"><small>30 天晨跑 · 第 6 天</small><h4>今天，稳住再发力</h4><p>热身 → 稳定节奏 → 放松</p><small>计划与进度为演示数据</small></div>",
    "songListIndex": 8
  },
  {
    "title": "歌手里程碑",
    "entryLabel": "接近听歌里程碑",
    "trigger": "听歌目标",
    "action": "留给《晴天》",
    "paragraphs": [
      "再听几首，你和周杰伦就要到一个新里程碑了。想把这一刻留给《晴天》，还是《简单爱》？"
    ],
    "receipt": "已在本次演示中把《晴天》接到下一首。",
    "kind": "milestone",
    "bubbles": [
      "看看相关歌曲",
      "换一种听感",
      "接着听这一组"
    ],
    "replies": [
      "相关歌曲已经放在下面，可以先听一首。",
      "从这组熟悉的声音开始，再慢慢调整听感。",
      "歌曲列表已经准备好，可以全部播放，也可以保存歌单。"
    ],
    "cardMarkup": "<div class=\"scene-milestone\"><small>你和周杰伦</small><h4>497 <span>/ 500 次</span></h4><progress value=\"497\" max=\"500\" aria-label=\"歌手收听里程碑\"></progress><p>还差 3 次，把纪念留给喜欢的那首。</p><small>累计收听为演示数据</small></div>"
  }
];
  const track = (index, note) => ({ ...SONGS[index], index, note });
  scenarios[0].songList = { title: 'Lorde · 现场预习', subtitle: '先听熟悉的声音，再去现场相遇', songs: [
    { t: 'What Was That', a: 'Lorde', img: IMG('lorde-virgin'), note: '演出预习' },
    { t: 'Royals', a: 'Lorde', img: IMG('lorde-pure-heroine'), note: '演出预习' }
  ] };
  scenarios[1].songList = { title: '新专先行曲', subtitle: '先听已开放的歌曲', songs: [{ t: 'NEON', a: 'A2O LITE', img: 'assets/playlist-night.jpg', note: '先行曲 · 演示' }] };
  scenarios[3].songList = { title: '这周的深夜 R&B', subtitle: '把这一段声音留给自己', songs: [track(2, '深夜循环'), track(7, '深夜常听'), track(5, '熟悉的律动')] };
  scenarios[5].songList = { title: '把纪念留给喜欢的那首', subtitle: '你和周杰伦的下一站', songs: [track(1, '里程碑候选'), track(8, '熟悉的旋律')] };
  const authored = window.musicScenarios;
  Object.assign(scenarios[2], authored[7]);
  scenarios.push({ ...authored[2], entryLabel: '粤语年代', kind: 'cantonese-eras', cardLayout: 2, songListIndex: 2 });
  window.musicScenarios = scenarios;
})();
