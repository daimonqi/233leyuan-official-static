# 桌面工坊卡片与宽导航预览

[代码差异](https://github.com/daimonqi/233leyuan-official-static/compare/4198d72...26d83fc) · [默认首页](https://daimonqi.github.io/233leyuan-official-static/) · [宽导航预览](https://daimonqi.github.io/233leyuan-official-static/?nav=wide&v=26d83fc)

截图来自新旧版本的本地发布构建，视口 1440 × 900。

| 模块 | 更新前 | 更新后 |
| --- | --- | --- |
| 工坊卡片 | ![旧版卡片](workshop-old.jpg) | ![新版卡片](workshop-new.jpg) |
| 宽导航预览 | ![旧版导航](nav-old.jpg) | ![新版导航](nav-new.jpg) |

- 工坊卡片在宽度 ≥ 834px 时，作者与展开按钮改为同一行布局，至少间隔 8px。长名称超出时省略，按钮保持尺寸并靠右。截图中的短名称变化很小，背景差异来自视频播放进度。
- 两张导航截图都带有 ?nav=wide。新版在该模式下展开为 176px，第二项显示「热门游戏推荐」。默认入口仍为「为你推荐」。
- 更新脚本和样式缓存版本。本次未调整手机端样式。
