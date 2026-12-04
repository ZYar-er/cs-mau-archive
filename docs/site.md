# 主站（原版）约定

这些是改主站外壳、文案或配色时会踩的东西。**不看代码注释就会踩**，所以集中在这里。

## 配色

- **有两个写入点，必须同步改。** 外壳走 `web/src/index.css` 的 `@theme`（`steam-*` token）；图表的 canvas 走 `components/MAUChart.tsx` 的 `STEAM_THEME` —— 后者是 TS 常量，**不读 CSS 变量**，改一边不会带动另一边。两处都对彼此写明了依赖注释
- 当前色板是 Steam 商店 / 现代深蓝梯：`#1b2838` 页面画布、`#141f2c` 顶栏与页尾、`#283645` 卡片 / tile、`#384959` 悬停 / 激活 / inset、`#4c6c8c` 描边、`#557a9e` 滚动条 thumb（rail 3.70:1 / canvas 3.31:1）、`#c6d4df` 正文与次要文字、`#ffffff` 标题 / 强调、`#66c0f4` 链接蓝
- CTA 强调色采用 Steam 的两套电压：青蓝 `#06bfff` / `#1a9fff` / `#2d73ff`（hero 渐变、链接、交互），install lime `#a4d007`（正向涨跌与数据语义）。lime 不拿来做通用按钮色，避免和「安装 / Play」语义混淆
- `--color-steam-border` 与 `--color-steam-muted` 不再同值：前者是 hairline `#4c6c8c`，后者是正文 slate `#c6d4df`。站内 border 用法几乎都带 `/50`；只有 `lab/LabApp.tsx` 里两处是全不透明
- 负向涨跌用 `--color-steam-red`（`#ff9b9b`），不用 Tailwind 的 `red-400`：后者在 `#283645` 卡片上只有 4.46:1，`#ff9b9b` 在 tile 与 inset 上都过 4.5:1
- 图表里原先 `#2a3f5a` 系列的线改为 `rgba(76, 108, 140, …)`（透明度 0.22–0.55）；**数据色不随色板变** —— 6 个月均值的黄、四个事件色、CS:GO 橙、历史峰值红都是语义色。图表轴标签用 `#c6d4df` 而不是更暗的 `#8b929a`，因为图表底色是 `#283645`，后者对比度不到 4.5:1
- **hero 大数字的渐变还有第三个写入点：`index.css` 里的 `.hero-mau`。** 那行数字靠 `bg-clip-text` + `text-transparent` 把渐变"画进字形里"，Tailwind 生成的顺序是 `-webkit-background-clip` 在前、标准属性在后；只认前缀的 Blink 会把 `background-clip` 落回初始值 `border-box`，于是整行变成一个色块、数字看不见（Kiwi Browser on Android 就是这样，Chrome / Firefox 正常）。`.hero-mau` 补上前缀对，未分层所以压得住 `@layer utilities`。改这行数字的配色时别把它删了
- `<meta name="theme-color">` 与 `<meta name="color-scheme" content="dark">` 在两个 `web/*/index.html` 里是**手写**的，不归 `gen-seo.mjs` 管，换底色 / 默认方案要一起改（当前 `#1b2838` / `dark`）

## 显示名与数据键

- 数据里 `game_version` 是 `csgo` / `cs2`，`getVersion*(...)` 按这些键筛选，**不得改名**
- 渲染一律走 `format.ts` 的 `fmtGameVersion()`（`csgo` → `CS:GO`，注意冒号）。直接把数据键 `toUpperCase()` 会渲染出 `CSGO`
- 全站统一：`Valve`（不是 `VALVE`）、`CS:GO`、`CS2`
- `QuickStats.tsx` 里的常量名 `CSGO_PEAK_MONTH` 属于**标识符**，JS 里写不了冒号，保持原样。**改显示，不改标识符**

## 界面习惯

- **顶栏三个控件，顺序固定：语言 → 风格 → GitHub。** 两个 chip 各自带 CSS 钩子类名（`site-header-lang` / `site-header-style` / `site-header-repo`），变体换肤只走这些钩子
- **两个 chip 都以「点了会得到什么」为标签。** 语言 chip 显示目标语言（`中文` / `EN`），风格 chip 显示下一个风格的名字（baseline 上显示 `Swiss`，Swiss 上显示 `Baseline`），大小写照卡片自己的写法
- 语言 chip 的 `min-w-12 sm:min-w-13` 是必须的：`中文` 比 `EN` 宽约 11px，原地切换会让控件宽度跳动并把 GitHub 链接推走。风格 chip 反过来**钉不了宽度** —— 它的标签是卡片标题，长度归 `styles/registry.ts` 管，只能接受切换时把右侧 chip 推一下
- **风格 chip 的标签在 640px 以下收起，只留四格图标**，`aria-label` 补上语义 —— 与旁边 GitHub chip 的 `hidden sm:inline` 是同一处理。375px 下三个带字 chip 加上站名放不下，而会先被挤到换行的正是站名
- **语言切换是原地切换。** 控件仍是 `<a href="/zh/">`（无 JS 时正常跳转到另一份预渲染文档），有 JS 时接管点击 → `setLang` + `history.replaceState` 改写本地化路径。语言状态在 `I18nProvider` 里，所以切换是重渲染而非重挂载 —— 图表的缩放与区间不会被重置
- **两个 chip 的修饰键点击都不拦截。** ⌘/Ctrl 新标签、Shift 新窗口、Alt 下载，交给浏览器按真实 `href` 处理；脚本只接管未加修饰键的主键点击（`Header.tsx` 的 `isModifiedClick`）
- **风格切换同样是原地切换，状态放在 `?v=` 查询串。** 控件是 `<a href="/?v=swiss">`，所以 ⌘/中键点开新标签能直接落到那个风格。无 JS 时它导航到同一份预渲染文档 —— 静态托管忽略查询串，于是退回默认风格，这是「只预渲染一份文档」的代价
- **只预渲染默认风格（baseline）。** `gen-seo.mjs` 的 canonical 仍写 `/` 与 `/zh/`，`?v=` 变体不进 sitemap；`src/main.tsx` 在 `?v=` 指向非默认风格时清空容器改用 `createRoot`，避免先画 baseline 再闪一下换掉（预渲染的标记只对得上默认卡）
- **URL 策略归宿主，接线在 `styles/useStyleSelection.ts`。** 正式站的 `href` 把语言写进路径、风格写进 `?v=`（`src/SiteRoot.tsx`）；lab 两者都写进查询串（`src/lab/LabApp.tsx`）。hook 自己不读 `location`，所以不存在「首帧与预渲染不一致」的窗口
- **地址会收敛到 canonical 形态。** 启动时把默认风格或未知 slug 的 `?v=` 用 `replaceState` 去掉/改写，并保留其他查询参数；旧 `?lang=` 跳转也会带上 `v`（`src/main.tsx`）
- **视口级浏览器 UI 随风格卡走。** `StyleCard.scheme` 与 `scrollbar` 由 `styles/useStyleSelection.ts` 的 `applyCardChrome` 写到 `<html>`：baseline 为 `dark`，swiss 为 `light`。`index.css` 只保留 baseline 默认值与 `@supports not (scrollbar-color: auto)` 的旧 WebKit 回退；不设 `scrollbar-width: thin`（thumb 目标太小），滚动条 thumb 对 track 与页面背景都要 ≥3:1
- `App.tsx` 就是 baseline 风格卡的本体（`styles/variants/baseline.tsx` 原样 re-export 它）。它的 props 就是 `HeaderProps`，原样转给顶栏 —— 页面自己没有别的 chrome 要驱动
- **已知缺口：** 原地切换不会更新 `document.title`。每个页面的标题由 `gen-seo.mjs` 带数据写进各自的 HTML，要在 JS 里同步就得复制那套逻辑
- **标签与数值之间不用 `·` 分隔**，例如 `records 2013-10 → 2026-09`、`游戏版本 CS2`
- **页面里没有折叠控件。** FAQ 是永久展开的普通块，不用 `<details>` / `<summary>` —— 这也让答案始终可见，与 `gen-seo.mjs` 写给爬虫的 `FAQPage` JSON-LD 保持一致
- **图表 tooltip 布局已定型**：两行数字（`MAU` / `6M avg`）在上，`月份 · 游戏版本` 收尾。两套主题共用这一个布局，只换颜色。改它之前先确认数据模型确实变了
