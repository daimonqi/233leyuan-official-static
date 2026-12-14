// Official daily-game lists captured on 2026-12-04 and 2026-12-07.
// Order is the source order, not a rating ranking. Preview limit: 5 games.
const mediaRoot = 'https://game0-hs.233leyuan.com/game/';
const entries = {
  '2026-12-07': {total:4,rows:[
    ['2733952','祝你好死(玩家自制)','5.3',['动作游戏','暗黑','Roguelike','魔幻','品质好游'],'996过劳死神整顿职场！','image/homePagePictureNew/preview/v1/78814/99f22cf1c94220826f0c4f05ed9ee7c0.webp','1000000001',''],
    ['435369','子午线157：第一章','9.6',['Steam移植','冒险','解谜','悬疑','写实'],'3D解谜系列大作！第一章就烧脑2小时？','image/homePagePictureNew/preview/v1/31196/fa6d72b858e27ba69be98b869458a84b.webp','1000000001',''],
    ['2734797','鼠鼠奇旅（闪迹云联机版）','0.0',['云游戏','冒险','解谜','写实','动物'],'四鼠成行！','image/homePagePictureNew/preview/v1/102998/aea53883b12409f6cf7658c0ca117217.webp','1000000001',''],
    ['2734794','拔草模拟器（闪迹云游戏）','0.0',['云游戏','模拟','卡通','模拟经营','田园家园'],'拔10000根草喂给羊吃，草里面是更多的草','image/homePagePictureNew/preview/v1/110910/ed29cd41918c22389c6601b75cc01bb6.webp','1000000001','']
  ]},
  '2026-12-06': {total:4,rows:[
    ['207489','112接线员','8.3',['Steam移植','编辑推荐','模拟','策略','恐怖'],'管理紧急呼叫中心，拯救受害者义不容辞！','image/homePagePictureNew/preview/v1/141086/e101047cceb72c989eafa5a9daee5960.webp','1000000002',''],
    ['538214','不死军团','9.3',['Steam移植','编辑推荐','动作游戏','策略','僵尸'],'成为死灵法师 壮大你的不死军团','image/homePagePictureNew/preview/v1/73232/da20886c8198ecd987c418a86eb9af10.webp','1000000002',''],
    ['2734911','浇灭太阳模拟器（闪迹云游戏）','9.0',['云游戏','模拟','科幻','建造','卡通'],'吐口水浇灭太阳！','image/homePagePictureNew/preview/v1/71024/a58b209ab9f7325546040186ce5134d3.webp','1000000001',''],
    ['2734220','死盘子（闪迹云游戏）','10',['云游戏','模拟','恐怖','手绘','暗黑'],'爱他就把他吃掉！','image/homePagePictureNew/preview/v1/78556/16bd91b7a69b43f05c6e7f1f3466d905.webp','1000000001','']
  ]},
  '2026-12-05': {total:6,rows:[
    ['2733902','直到那时(玩家自制)','8.0',['视觉小说','冒险','科幻','悬疑','手绘'],'为救挚友重启人生！世界却因此步入末日？','image/homePagePictureNew/preview/v1/114372/117b37af9dca701d0962bd1a77bbf9f7.webp','1000000001',''],
    ['2733232','僵尸并非真实存在','8.4',['Steam移植','模拟','策略','僵尸','像素'],'真实地图丧尸塔防！实现家门口打僵尸？','image/homePagePictureNew/preview/v1/158398/a4091cc90cb534fcb53e160d623c0056.webp','1000000001',''],
    ['2733399','极地车旅（闪迹云游戏）','0.0',['云游戏','模拟','生存游戏','写实','休闲益智'],'在北极探索求生，在这里我只能靠车辆生存','image/homePagePictureNew/preview/v1/81480/488b84417ed7f4a4844e0a5ea19ab40b.webp','1000000001',''],
    ['2433358','破门而入2：北方特遣队','8.5',['Steam移植','编辑推荐','模拟','策略','恐怖'],'别管人质，直接开火？俯视角CQB巅峰大作！','image/homePagePictureNew/preview/v1/85992/df8c2faab0449bce49c32ab1c7837161.webp','1000000002',''],
    ['2733122','我是妮玛（闪迹云游戏）','10',['云游戏','解谜','悬疑','手绘','剧情'],'被妈妈做成标本的女儿','image/homePagePictureNew/preview/v1/54442/e15bb4b2019900a4c5a44a8f79bda190.webp','1000000001','']
  ]},
  '2026-12-04': { total:14, rows:[
    ['2673577','阿西, 美女室友竟然...？（官方正版）','10',['主播同款','角色扮演','选择取向','写实','剧情'],'《阿西，美女室友竟然……？》手游正式上线！','image/image/preview/v1/133154/8353ec68097ae946711c0e3ea18952d6.webp','1000000001','游戏首发'],
    ['2433358','破门而入2：北方特遣队','9.0',['Steam移植','编辑推荐','模拟','策略','恐怖'],'别管人质，直接开火？俯视角CQB巅峰大作！','image/homePagePictureNew/preview/v1/85992/df8c2faab0449bce49c32ab1c7837161.webp','1000000002','高分神作'],
    ['2733231','永恒诅咒','8.0',['Steam移植','冒险','解谜','悬疑','手绘'],'隐蔽镇系列新作！直面村庄女巫，打破永恒诅咒','image/homePagePictureNew/preview/v1/66276/28e1adac433d298934a43c239bbf318e.webp','1000000001','编辑精选'],
    ['2448209','奥星热浪-乐子人搜打撤','9.1',['模拟','开放世界','联机','Q版','派对'],'终极入股测试报名开启！测试资格先到先得！','image/homePagePictureNew/preview/v1/163118/86421ec62767398ad5c2902303fc0cc7.webp','1000000002',''],
    ['2445666','猫森小镇-联机生活模拟','8.0',['角色扮演','建造','联机','DIY','捏脸'],'启明测试定档12月11日！预约赢233娘独家周边！','image/homePagePictureNew/preview/v1/75760/75f88a2c9fd5b47e7dd0826c59c9521e.webp','1000000001','']
  ]},
  '2026-12-03': {total:16,rows:[
    ['2733088','无人深空(Wicked自制)','6.6',['冒险','科幻','生存游戏','写实'],'游戏史上最大地图？太空题材沙盒神作！','image/homePagePictureNew/preview/v1/83766/4555019f80014b9f5edf6920af638718.webp','1000000001',''],
    ['165284','子午线157:序幕','9.9',['Steam移植','解谜','品质好游'],'气象学家深入孤岛探寻异常？','image/homePagePictureNew/preview/v1/24366/6d1cccf76c40b9960bff5dacd52969f6.webp','1000000003',''],
    ['2435661','我很害怕汉化版(IMSCARED)','9.4',['Steam移植','编辑推荐','冒险','恐怖'],'打破第四面墙，身临其境的meta恐游！','image/homePagePictureNew/preview/v1/44472/bc79f57b890a2aae3cf2a5630326867e.webp','1000000001',''],
    ['2732423','沙漠清洁工（闪迹云游戏）','',['云游戏','卡通','休闲益智','解压'],'挖沙子，把沙漠变成绿洲','image/homePagePictureNew/preview/v1/41512/e078614d2721d7e738571d625213956f.webp','1000000001',''],
    ['2732519','挖穿小行星（闪迹云游戏）','',['云游戏','科幻','射击','第一人称射击'],'一己之力挖穿一整个行星','image/homePagePictureNew/preview/v1/65892/658c0830d475319a3a292a4a9347caf5.webp','1000000001','']
  ]},
  '2026-12-02': {total:14,rows:[
    ['2731887','红警3D','7.7',['策略','射击','第一人称射击','建造'],'当红警2变成FPS+即时战略！？','image/homePagePictureNew/preview/v1/172728/19eead22c7b342d7d8538c4ce09551f1.webp','1000000001',''],
    ['2723325','骰之侵略者','10',['Steam移植','编辑推荐','策略','科幻'],'类小丑牌骰子肉鸽！扮演外星人侵略地球？','image/homePagePictureNew/preview/v1/114898/dc71f5eb8256b445981aff28c240a2ed.webp','1000000001',''],
    ['2731781','当滑雪升降机发生了故障','',['休闲','模拟','沙盒','体育'],'建造还是拆迁？超魔性物理解谜！','image/homePagePictureNew/preview/v1/62148/25a60178153c1fd21d9ed27bcb162a1c.webp','1000000001',''],
    ['2455183','三角洲行动（国际服）','8.1',['模拟','射击','写实','驾驶'],'全新探员即将登场！','image/homePagePictureNew/preview/v1/81490/7dbbfe4bb586fd9745601cfb180dcd0c.webp','1000000001',''],
    ['2727385','黄金矿工:派对狂欢（闪迹云联机版）','10',['云游戏','动作游戏','卡通','休闲益智'],'同屏联机，经典挖矿','image/homePagePictureNew/preview/v1/83854/0398af5a85ff0293f118404948ef1128.webp','1000000001','']
  ]},
  '2026-12-01': {total:9,rows:[
    ['2445666','猫森小镇-联机生活模拟','8.0',['角色扮演','建造','联机','DIY'],'全新超高自由度校园模拟器首曝来袭！','image/homePagePictureNew/preview/v1/75760/75f88a2c9fd5b47e7dd0826c59c9521e.webp','1000000001',''],
    ['2731767','撸猫模拟器','8.3',['Steam移植','休闲','模拟','手绘','魔法'],'赛博撸猫生活模拟！经营自己的猫咖？','image/homePagePictureNew/preview/v1/100148/718fa0c69244aa7ebb441d30e5348037.webp','1000000001',''],
    ['2730147','逃离宝宝警报','8.0',['Steam移植','冒险','解谜','手绘'],'把新手父母的崩溃做成了解谜游戏！','image/homePagePictureNew/preview/v1/130172/da16e139a7969019d23c643e72051771.webp','1000000001',''],
    ['2724702','飞速赛车:极品巅峰赛','4.8',['动作游戏','竞速','写实','驾驶'],'漂移竞速，道具对抗！快来解锁你的极速赛车传奇~','image/homePagePictureNew/preview/v1/217674/0b3707021bbc41d8f21e1305d9df7cd4.webp','1000000001',''],
    ['2685657','变形金刚：新纪元','9.4',['策略','科幻','写实','剧情'],'上午10点正式上线','image/homePagePictureNew/preview/v1/107506/fa6f4f0a9a47a6ddddd8a2692def52ea.webp','1000000002','']
  ]}
};
export const TODAY = '2026-12-04';
export const PREVIEW_LIMIT = 5;
export const dailyData = Object.fromEntries(Object.entries(entries).map(([date,{total,rows}]) => [date,{
  total,source:`https://www.233leyuan.com/daily-game/${date.replaceAll('-','')}`,
  games:rows.slice(0,PREVIEW_LIMIT).map(([id,title,rating,tags,description,cover,iconVersion,badge]) => ({
    id,title,rating,tags,description,badge,href:`https://www.233leyuan.com/game-detail/${id}`,
    cover:`./assets/${id}-cover.webp`,icon:`./assets/${id}-icon.webp`,
    sourceCover:mediaRoot+cover,sourceIcon:`${mediaRoot}icon/v0/${id}/${iconVersion}.webp`
  }))
}]));
