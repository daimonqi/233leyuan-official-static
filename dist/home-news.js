const site = 'https://www.233leyuan.com';
const news = [
  [11545503, 'MetaApp 把创作工作室搬进校园：与四川传媒学院共建，学生作品直接上架', '2026-12-04', '从创意构思、三维建模到作品上架，学生参与完整创作流程。'],
  [11545497, '川传数媒学院数字媒体技术专业同学在233乐园校企实战项目中收获亮眼成果', '2026-09-14', '虚拟服装创作与独立游戏开发，让校园创意走向真实玩家。'],
  [11545468, 'MetaApp胡森：AI使创作门槛降低 大型增长周期已经开始', '2026-05-18'],
  [11545469, '十余款独家新游待发，233乐园亮相2026知乎游戏试玩节', '2026-04-30'],
  [11545467, '年度回顾 | 233乐园2025年版本总结：更美观、更好玩、更会创作', '2026-02-25'],
  [11545466, '年度回顾 | 233乐园2024年成长回顾：纯净体验、创作起航、安全守护', '2025-02-10']
];
function link(text, href, cls='') {
  return `<a class="${cls}" href="${href}"${href.startsWith('#') ? '' : ' target="_blank" rel="noopener noreferrer"'}>${text}</a>`;
}
function renderCreationFooter() {
  const market = 'https://maker.ark.online/templates/marketplace';
  const templates = [
    ['Link233','搜打撤模板',''],
    ['Rectangle161126331','变强吧！我的XXX！','right'],
    ['Rectangle161126330','横版数值成长模板','back'],
    ['Rectangle161126328','火柴人对战','left']
  ];
  return `<section id="templates" class="tpl-home" aria-labelledby="tpl-title">
    <div class="tpl-layout" data-node-id="42903:55940">
      <div class="tpl-copy">
        <div><h2 id="tpl-title">让想象，<br>变成游戏！</h2>
          <p>用 AI 把你的创意变成可玩的作品。<br>从一句话或一个模板开始，创造属于你的游戏世界。</p></div>
        <div class="tpl-actions">
          ${link('创作游戏','https://maker.ark.online/','tpl-create')}
          ${link('创作指南','https://maker.ark.online/discover/capabilities','tpl-guide')}
        </div>
      </div>
      <div class="tpl-show" role="region" aria-label="创作模板轮播">
        <div class="tpl-deck">
          ${templates.map(([file,name,shape],i)=>`<button type="button" class="tpl-card" data-slot="${i===3?-1:i}" aria-label="${name}">
            <img data-shape="${shape}" src="./assets/sync-creation/footer-img${file}.png" alt="" draggable="false">
          </button>`).join('')}
        </div>
        <div class="daily-dots" aria-label="选择模板">${templates.map(([,name])=>`<button type="button" aria-label="切换到${name}"><span></span></button>`).join('')}</div>
        <div class="tpl-info"><strong>搜打撤模板</strong><span>@平台官方</span>${link('试玩模板 ↗',market)}</div>
      </div>
    </div>
  </section>`;
}
export function renderNewsFooter() {
  return `<section id="news" data-node-id="42778:6785" class="home-section home-news" aria-labelledby="home-news-title">
    <h2 id="home-news-title">${link('新闻资讯',site+'/news')}</h2>
    <div class="hn-grid">
      ${news.slice(0,2).map(([id,title,date,summary])=>link(`<span class="hn-cover"><img loading="lazy" width="408" height="230" src="./assets/news-${id}.webp" alt=""></span><h3>${title}</h3><p>${summary}</p><time>${date}</time>`,site+'/news/'+id,'hn-card')).join('')}
      <div class="hn-feed"><h3>更多快讯</h3><ul>${news.slice(2).map(([id,title,date])=>`<li>${link(title,site+'/news/'+id)}<time>${date}</time></li>`).join('')}</ul>${link('查看更多',site+'/news','hn-more')}</div>
    </div>
  </section>
  ${renderCreationFooter()}`;
}
