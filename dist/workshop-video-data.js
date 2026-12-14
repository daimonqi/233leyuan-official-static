// Muted gameplay excerpts from each game’s 233 community, cropped for the carousel.
export const workshopVideoSources = Object.freeze({
  '2715371': {
    title: '拔草模拟器',
    pageUrl: 'https://www.233leyuan.com/game-detail/2715371',
    detailUrl: 'https://api.233lyly.com/game/v1/info/detail?gameId=2715371',
    postUrl: 'https://www.233leyuan.com/post-detail/2121774872113430528',
  },
  '2716546': {
    title: 'CRAX此刻脆:解压捏捏直播',
    pageUrl: 'https://www.233leyuan.com/game-detail/2716546',
    detailUrl: 'https://api.233lyly.com/game/v1/info/detail?gameId=2716546',
    postUrl: 'https://www.233leyuan.com/post-detail/2124456465620049920',
  },
  '2713366': {
    title: '包鱼塘抓鱼模拟器',
    pageUrl: 'https://www.233leyuan.com/game-detail/2713366',
    detailUrl: 'https://api.233lyly.com/game/v1/info/detail?gameId=2713366',
    postUrl: 'https://www.233leyuan.com/post-detail/2124348576305700864',
  },
  '2717642': {
    title: '+1力量投掷：喂养做宠物',
    pageUrl: 'https://www.233leyuan.com/game-detail/2717642',
    detailUrl: 'https://api.233lyly.com/game/v1/info/detail?gameId=2717642',
    postUrl: 'https://www.233leyuan.com/post-detail/2124390309317591040',
  },
  '2710918': {
    title: '把100万枚金币存入银行',
    pageUrl: 'https://www.233leyuan.com/game-detail/2710918',
    detailUrl: 'https://api.233lyly.com/game/v1/info/detail?gameId=2710918',
    postUrl: 'https://www.233leyuan.com/post-detail/2116799204095221760',
  },
});

export const workshopVideos = Object.freeze(Object.fromEntries(
  Object.keys(workshopVideoSources).map(id => [id, `./assets/workshop-20261202/${id}.mp4`])
));
