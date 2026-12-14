// 233leyuan.com 首页玩家创游集与帖子详情，2026-12-07 本地快照
const posts = [
  [
    "https://www.233leyuan.com/post-detail/2128768808024428544",
    "《卡拉彼丘》赛季任务终于完成！一路酸甜苦辣只有自己懂",
    "别恨钱_它让我知拼搏",
    "12/04 16:30",
    "./assets/home-posts/0avatar.jpg",
    "./assets/home-posts/0cover.webp"
  ],
  [
    "https://www.233leyuan.com/post-detail/2128768812470366208",
    "《炉石传说》打脸法怕什么？连输多把，求克制思路",
    "暖绯",
    "12/04 16:30",
    "./assets/home-posts/1avatar.jpg",
    ""
  ],
  [
    "https://www.233leyuan.com/post-detail/2128715989965213696",
    "《杀戮尖塔》AI乌龟流思路解析：精确算牌学不来，但可学这4个实用打法",
    "努力学习",
    "12/04 13:00",
    "./assets/home-posts/2avatar.jpg",
    ""
  ],
  [
    "https://www.233leyuan.com/post-detail/2128776357826125824",
    "《三国杀》生日当天被骂？许劭进翻翻乐，屯灯玩家心凉退氪",
    "薄凉旧情人",
    "12/04 17:00",
    "./assets/home-posts/3avatar.jpg",
    ""
  ],
  [
    "https://www.233leyuan.com/post-detail/2128768808189173760",
    "《拳皇97》说点实在的：真支持生子就多赞助，别光嘴上说说",
    "你是我的风景",
    "12/04 16:30",
    "./assets/home-posts/4avatar.jpg",
    ""
  ],
  [
    "https://www.233leyuan.com/post-detail/2128670656826351616",
    "《战舰世界》国服几点能登录？凌晨四点就醒了，就等更新完抽一手",
    "心动",
    "12/04 10:00",
    "./assets/home-posts/5avatar.jpg",
    ""
  ]
];

export function renderPosts() {
  const safe = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  return `<section id="player-posts" data-node-id="42903:6923" class="home-posts" aria-labelledby="posts-heading">
    <h2 class="home-section" id="posts-heading">玩家创游集</h2>
    <div class="home-section"><div class="post-shell">
    <button type="button" class="daily-edge" data-step="-1" aria-label="上一组帖子" aria-controls="post-list" hidden></button>
    <div class="post-viewport" id="post-list"><div class="post-track">${posts.map(([url, title, author, date, avatar, cover]) =>
      `<a href="${url}" target="_blank" rel="noopener noreferrer">
        <div><h3>${safe(title)}</h3><span>${avatar ? `<img src="${avatar}" alt="" loading="lazy">` : ''}${safe(author)}</span><time>${date}</time></div>
        ${cover ? `<img src="${cover}" alt="" loading="lazy">` : ''}
      </a>`).join('')}
    </div></div>
    <button type="button" class="daily-edge" data-step="1" aria-label="下一组帖子" aria-controls="post-list" hidden></button>
    </div></div></section>`;
}
