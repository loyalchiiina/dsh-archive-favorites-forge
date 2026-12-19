## 1.9.0 — 2026-12-19 · 全界面七语言（中/英/日/韩/俄/德/法）+ 拼接片段安全翻译
- **语言切换**：设置面板顶部新增语言下拉（跟随系统 / 简体中文 / English / 日本語 / 한국어 / Русский / Deutsch / Français），选择持久化到 localStorage（键 `aff-lang`），默认简体中文。
- **翻译内核 `T(s)` / `TH(html)`**：`AFF_LANG==="zh"` 时 `T` 原样返回（中文零开销）；非中文按 148 个短片段键（" 个"、" 条"、" 天"、" 分钟"、"正在归档第 "、" 个快照文件 · " 等）最长优先切片翻译，拼接形态（如「500 个快照文件 · 128 条记录」）也能正确翻译。
- **覆盖范围**：面板全部可见文案（标签、按钮、说明、表头、提示、确认框、toast）均走 `T`/`TH`；7 语言各 781 条词条，注入校验 missing / extra / emptyVal = 0，简体残留 = 0（日文同形汉字除外）。
- **左侧栏入口（1.7.0 起保持）**：整个归档面板可从左侧导航「归档助手」入口点开，图标为收纳盒 logo 黑白版（stroke=currentColor，随深浅主题自动黑白）。
- **响应式**：940px 单行不折；320px 窄宽允许换行但无横向滚动。
- **生效方式**：本版发布 GitHub（源码）+ npm（`dsh-archive-favorites-forge@1.9.0`）；`lib/client.js` 为客户端 bundle，装好后需在应用内硬刷新（F5 / Ctrl+Shift+R）或彻底退出客户端再启动以加载新 bundle。
## 1.8.12 — 2026-12-19 · 修复两个「隐藏对话名称」开关：漏遮、误遮置顶行、星号错位与造型不统一
- **漏遮 / 刷新后漏行（React 换节点）**：旧版把标记打在内层文字节点、遇到已打标行直接跳过；React 重渲染换掉标题节点后标记留在旧节点，新文字照常露名，开着「录屏：隐藏对话名称」也会偶发露名。1.8.12 改为唯一入口 `applyNameMasks()`：每次先定位官方 `MarqueeText` 的 `_travel` 父级＝稳定标题盒，再全量重算 `data-dsh-aff-titlebox` / `data-dsh-aff-mask-record` / `data-dsh-aff-mask-archive`，不在当前行集合里的残留标记全部摘除；`MutationObserver` 无论开关状态都挂着，开关切换立即重算。
- **误遮未归档行（尤其置顶行）**：归档开关原先按 `/archived` 的 `rawArchivedIds` 缓存判定，它可能包含已取消归档/置顶的过期 ID（上一拍 HTTP 缓存与官方侧栏不同源）。1.8.12 在 `apply` 最先订阅官方 `ctx.workspaces.list`，用与官方侧栏同一份 `getSnapshot().archivedSessionIds` 实时覆盖名称隐藏的 `archNameCache`；`/archived` 仅作冷启动兜底，store 就绪后永远以它为准。归档/取消归档/置顶状态一变即重新打标：只有当前真在归档集合里的行变星号，未归档的置顶行、普通行、定时任务行保持真名。
- **星号错位 / 行被遮挡 / 字体相关异形**：彻底删除旧的叶子节点 `::after` 与圆点纹理方案。现在只给标题盒加状态属性，由内容相同的 CSS `::after { content:"*****" }` 画 5 个真正 ASCII 星号（Segoe UI / Microsoft YaHei UI / Arial 700、13px、`--dsw-alias-label-primary` 跟随深浅主题、`pointer-events:none`），原文字与子 span 全部透明去 mask/animation/transform。两个开关共用这一套星号；录屏开关管整个侧栏所有会话，归档开关只管真已归档行，同时开启仍只画一次。
- **自测抓到的选择器陷阱**：CSS 分组 `A,B::after` 的伪元素只作用于最后一个选择器 B；录制态 A 的星号声明会落到标题盒本身（`position:absolute`）把行打塌。现对伪元素逐个写 `A::after,B::after`，签名升为 `aff-name-mask-v4-ascii-star`，旧 style 节点自动移除重建。
- **验证**：`node --check` 通过；无 BOM；用官方真实 CSS 模块与 `MarqueeText / Rows / SessionRow` DOM 结构做 Playwright 回放（深/浅两主题 × 录屏/归档两模式，含 React 替换文字节点、hover、置顶、定时任务、空标题）。录屏开：10/10 行全部 `*****`；归档开：仅 3 行实时归档会话显示 `*****`，3 行置顶未归档与普通行保持真名；所有被遮标题盒原文 `rgba(0,0,0,0)`、星号伪元素可见且位置在标题盒内左侧居中，行高/行宽不被撑破。对照图与量测记录见 `D:\Temp\dsh-hidename-test\out\1.8.12\`。
- **未改动**：左侧栏「归档助手」入口、设置页、归档/收藏/上锁等其它功能、宿主 `lib/index.js` 均未改；本次不发布 GitHub/npm。
- **生效方式**：只改客户端 bundle `lib/client.js` + 版本记录，同步 desktop 实装后需 **Ctrl+Shift+R 硬刷新**（Ctrl+R 只从内存缓存重载，不重新读盘）；若客户端把 bundle 缓存在宿主启动期，彻底退出官方 DSH 客户端再启动一次最稳。

## 1.8.11 — 2026-12-19 · 恢复左侧栏顶部「归档助手」入口，移除设置界面入口
- **入口回到用户认可的左侧栏导航**：恢复 1.8.8 已验收的官方 `sidebar.panellist` 导航项（`id:"archive-favorites"`、`order:5`、标签「归档助手」），图标用包内原有 `ArchivePanelIcon` 收纳盒线稿（`currentColor`，深色主题白、浅色主题黑，随官方侧栏行高亮），点击经官方行按钮 `selectPanel` 打开 `main` 整页面板（`ArchivePanelPage`）。保留 `main`（`key:"archive-favorites"`）与 `openArchivePanel()`。
- **原生置顶菜单**：恢复 `sidebar.panellist.actions` 空占位（返回 `null`，不画额外按钮），使官方的「更多 / 置顶 / 取消置顶」菜单可用；不是自绘入口、不改官方文件。
- **彻底移除设置界面入口**：不再注册 `settings.section` 与 `settings.section.icon`，删除只为设置页服务的 `AffNavIcon` 及占用探测里的旧槽位名。归档界面统一只从左侧栏进入。
- **不再使用品牌位**：`sidebar.brand.mark` / `sidebar.brand.name` 位于宿主 `aria-hidden` 的装饰区且套在「新建会话」按钮内，1.8.9 的该路线已废弃，1.8.11 无任何相关注册。用户所指的「左上角入口」= 官方左侧栏顶部的导航项，不是标题栏品牌 logo。
- **保留后续修复**：1.8.9 的隐藏名称圆点纹理重构、1.8.8 及更早的全部功能与注册原样保留（本次只改入口注册、版本号和文档）。
- **核验**：`node --check` 通过；无 BOM；静态扫描 `settings.section` / `settings.section.icon` / `sidebar.brand.*` / `AffNavIcon` 在 `lib/client.js` 中均 0 命中；`sidebar.panellist`、`sidebar.panellist.actions`、`main` 三类注册在；`npm pack --dry-run` 白名单校验；实装副本与源码 SHA256 一致。真实界面效果需重启官方客户端后由用户确认。
- **生效方式**：改动位于客户端 bundle `lib/client.js` 与 `package.json` 版本。本机是官方桌面客户端（`.dsh-official` / desktop profile），插件由宿主预打包加载、无 HMR；须**彻底退出官方 DSH 客户端再启动**，仅在界面内刷新不够。实装路径 `C:\Users\<user>\.dsh-official\profiles\desktop\node_modules\dsh-archive-favorites-forge`。

## 1.8.10 — 2026-12-19 · 回滚左上角入口，恢复「设置界面」入口
- **回滚 1.8.9 的左上角品牌位入口**：用户反馈「刷新后入口不见了」，且明确要求「回到原来的方式」。1.8.9 把入口挂到宿主品牌位 `sidebar.brand.mark` / `sidebar.brand.name`（`priority:-10` 遮蔽官方 logo），该位在宿主里是 `aria-hidden` 装饰区、又套在「新建会话」按钮内，实际显示不可靠。1.8.10 移除这两个注入块。
- **恢复设置界面入口**：重新启用 `settings.section`（`id:"archive-favorites"`，`order:24`，`label:"归档助手"`，组件 `ArchiveFavoritesSection`）与 `settings.section.icon`（`AffNavIcon` 收纳盒图标，避免宿主回退成通用齿轮）。入口回到「设置 → 归档助手」整页打开归档界面——本插件最早、最稳的入口形态。
- **保留**：`main` 主面板注册（`key:"archive-favorites"`）与 `openArchivePanel()`（`ctx.layout.selectPanel`）不变。
- **核验**：`node --check` 通过；实装 `lib/client.js` 与源码 SHA256 一致；无 BOM；`settings.section`/`settings.section.icon` 注册在、`sidebar.brand.mark` 已移除。
- **生效方式**：改动在客户端 bundle `lib/client.js` + `package.json` 版本 → 需 **Ctrl+Shift+R 硬刷新**（Ctrl+R 只从内存缓存重载、不重新读盘）。实装路径 `C:\Users\<user>\.dsh-official\profiles\desktop\node_modules\dsh-archive-favorites-forge` 已同步；备份 `E:\DSH\work\backups\dsh-archive-favorites-forge\client.js.installed-before-1.8.10`。
## 1.8.9 — 2026-12-19 · 设置界面整个搬到左上角入口（用当前黑白收纳盒 logo）
- **入口搬家**：不再走 `sidebar.panellist` 侧栏导航列表，改挂宿主品牌位 `sidebar.brand.mark` / `sidebar.brand.name` 两个 single 插槽（`priority:-10` 遮蔽官方 logo 与字标；卸载即回退官方）。宽态与收起态都渲染，图标仍用 `ArchivePanelIcon`（黑白收纳盒线稿，`currentColor` 随深浅主题自动变黑/变白，尺寸由宿主 `size` 派生 = 24）。`main` 面板注册保留，点击（或键盘 Enter/空格）走 `ctx.layout.selectPanel("archive-favorites")` 直接打开归档设置整页。
- **无嵌套按钮**：宽态 brand 外层是宿主 `<button>`（新建会话），入口用 `span[role=button][tabindex=0]`，点击/按键都 `stopPropagation`，不影响宿主按钮。
- **核验**：宿主真实 SlotCore 实测 priority -10 遮蔽官方 0 生效；Playwright 回放（深浅主题）入口 24×24、颜色随主题、点击/Enter/空格三次都调 `selectPanel("archive-favorites")`、零报错。
- **生效方式**：改动在客户端 bundle `lib/client.js` + `package.json` 版本 → 需 **Ctrl+Shift+R 硬刷新**。
## 1.8.8 — 2026-12-19 · 修复「隐藏对话名称」个别对话没隐藏 + 造型怪异
- **个别对话没隐藏（偶发、与行位置无关）**：根因有三条叠加 —— ① 旧代码给「打过标」的行直接跳过，React 重渲染把标题节点换成新节点后，旧标记留在旧节点上，新节点永远打不上标；② 标题是 `MarqueeText` 的两层 span（外层 `_text`、内层 `_travel` 装真文字），旧代码命中的是外层容器（含两侧空白、被 hover 的 `data-marquee` 写回 `mask-image`）而不是内层文字，hover 时宿主样式把 `color` 顶回来、`mask` 又盖在新节点上；③ observer 在开关关闭时不挂，之后从设置页打开开关时没有 observer 补标。现改为：每次重算 `titleTextNodeOfRow`（优先取内层 `_travel` 真文字节点）、先清旧节点标记再打新标记、observer 无论开关状态都先挂上、hover/focus 时补标。
- **造型怪异（两个「没隐藏掉」其实是被宿主样式露出来的旧字形 / 缺字方块）**：旧方案的星号用 `::after + content('\2731')` 字符实现，依赖字体字形，且挂在 inline 元素上宽度随文字变化。现改为 **与字体无关的圆点纹理**：`radial-gradient` 平铺 11px 网格画 66×15 的可重复圆点，挂在外层标题容器（`position:relative; overflow:hidden`），彻底去掉字符实现与 `mask` 干扰；文字用 `color:transparent` + `-webkit-text-fill-color:transparent` 双写，子代 span 一并透传。
- **验证（Playwright 夹具 + 截图）**：开关打开 4 行全部 `color: rgba(0,0,0,0)`，圆点位置固定；重渲染 / React 换文字节点 / hover 后均保持隐藏；关闭开关后标题文字立刻恢复可见（已核对关闭分支会清 `data-dsh-aff-hidename` 与节点标记）。
- **生效方式**：改动都在客户端 bundle `lib/client.js` 与 `package.json`（版本号）→ 需 **Ctrl+Shift+R 硬刷新**（Ctrl+R 只从内存缓存重载、不重新读盘）；实装路径 `C:\Users\<user>\.dsh-official\profiles\desktop\node_modules\dsh-archive-favorites-forge` 已同步为同一份文件（原实装文件带 pnpm 硬链接，已解除链接后写入，store 原内容未动）；备份：`E:\DSH\work\backups\dsh-archive-favorites-forge\client.js.installed-1.8.7-before-1.8.8-20261219-134256.bak`。宿主端未改动，无需重启客户端。
## 1.8.7 — 2026-12-19 · 修复两个名称隐藏开关的星号显示 bug
- **录屏隐藏无星号（图1）**：`ensureHideNameStyle` 原只把标题文字 `color:transparent`，结果是空白、无符号。改为与「隐藏已归档对话名称」一致：标题透明 + 行内 `::after` 画 `*****`（`\2731×5`，10px，`--dsw-alias-label-secondary` 派生色跟随深浅主题），并关掉 Marquee 的 `mask-image` 防露底条。用户要求「不能空白、必须显示 * 号」。
- **FF 等复合标题行未变（图1）**：`titleTextNodeOfRow` 原只认叶子节点，标题文字嵌在非叶子容器（带高亮/富文本/复合标题）时返回 null → 漏标。新增非叶子兜底：取「含文字且文本最短、无 svg 的非叶子」作候选，FF 这类行也能挂星号。
- **已归档对话全空白无星号（图3）**：名称隐藏原用 `data-dsh-aff-arch`（=actionable，只含「可见且非空白」的已归档会话）判定，已归档但空白/不可见的行不在其中 → 漏标。宿主 `/archived` 新增 `rawArchivedIds`（真已归档全集，未过滤），客户端新增 `archNameCache` 与 `data-dsh-aff-archname` 标记，名称隐藏改用它判定；删除列表仍用 `archivedSessionIds`（actionable），语义不变。
- **未归档对话误变星号（图2）**：随上一项一并修正——名称隐藏判定与 actionable 解耦后，只有真已归档行（`archNameCache`）打星号，未归档行不再被误标。
## 1.8.6 — 2026-12-19 · 移除「删除消息」按钮（与撤销功能重叠）
- **移除用户消息操作行的「删除消息」按钮**：它与「撤销此轮」底层走同一个 `rewindSession`（同会话遮蔽尾部），唯一差别只是「是否回滚文件」；而撤销对话框里已有「同时回滚已修改的文件」勾选框，取消勾选 = 只遮蔽对话保留文件，正是删除按钮的行为。两个按钮功能完全重叠、删除按钮无独立含义，故移除，操作行只保留「复制 / 撤销 / 编辑」三个按钮。
## 1.8.5 — 2026-12-19 · 撤回不再污染上下文 + 空标题行也显示星号 + 死 ID 自动清理
- **撤回消息不再污染上下文（核心）**：撤销此轮时插件往会话日志追加的 marker 原先带占位正文「（以上内容已撤回，模型不再看到这部分对话）」。宿主 `deriveEventMessage` 对 `user/message` 不做空 content 过滤，marker 必然进模型 —— 这就是「AI 知道你撤回了、但不知道撤回了什么」。1.8.5 把 marker 的 `content` 改为空数组 `[]`，请求适配层会丢弃空 content 的 user 消息，模型侧彻底看不到撤回痕迹；日志结构、surfaceOp、幂等分支均不变。
- **界面隐藏撤回 marker 空行**：marker 行在对话流里会渲染成一条空 user 行，1.8.5 在 `applyShadowMarks` 里补一条判据 —— user/steering 行、无可见正文、且其后已无可见对话行 → 一并隐藏，界面不再出现空白气泡。
- **空标题会话也显示星号**：`titleTextNodeOfRow` 原实现只取有文字的叶子节点，空标题会话返回 null 导致星号不渲染、显示空白。1.8.5 增加退化候选（首个非 SVG 叶子 / 首个叶子 / 首个 span），空标题行也能挂上 `data-dsh-aff-arch-title` 标记，星号正常显示。
- **死 ID 自动清理**：归档 registry 的 `archivedSessionIds` 只增不减，宿主删会话只删目录不清列表，导致死 ID 累积（设置面板表格里出现空名字行）。1.8.5 新增 `sessionEntityExists` + `pruneArchivedIds` + `reconcileArchivedSet`，启动时对账、删除会话时同步剔除，死 ID 不再堆积。
- **归档/取消归档按钮尺寸统一**：改用固定尺寸滑块 `HideSwitch`（34×18 轨道 + 14 圆钮），不再出现「隐藏」2 字与「取消隐藏」4 字宽度不一的问题。
## 1.8.3 — 2026-12-18 · 隐藏统一用星号 * + 定时任务行也隐藏 + 三个开关按钮统一风格 + 移除设置界面入口
- **隐藏符号统一为星号 `*`**：1.8.2 用圆点条 `●●●●●`，用户要求「所有隐藏统一用 * 号代替，不能没有符号也不能不是 * 号」。侧栏 `::after` 的 `content` 从 `\25CF×5` 改为 `\2731×5`（✱ 星号，10px）；设置面板 `SessionRow` 的 `nameShown` 从 `●●●●●` 改为 `*****`。两处口径一致。
- **修复定时任务行（如 FF）没被隐藏**：此前名称隐藏只匹配 `data-dsh-aff-arch='1'`（已归档行），而定时任务行带的是 `data-dsh-aff-sched='1'`，且该标记只在「隐藏自动化任务」开关开启时才打。1.8.3 让 sched 标记与开关解耦（`applySchedHide` 只要会话与定时任务有关就打标记，`startSchedHide` 无条件拉一次清单、tick 不再以 `schedHide.on` 短路），名称隐藏的 CSS/标记选择器改为 `:is([data-dsh-aff-arch='1'],[data-dsh-aff-sched='1'])`，并在 `markRows` 里按 `schedHide.items` 现算兜底，确保 FF 这类定时任务行也显示星号。是否真正从侧栏隐藏仍由「隐藏自动化任务」开关决定，互不影响。
- **三个隐藏开关按钮统一风格**：「录屏：隐藏对话名称」「隐藏已归档对话名称」「在侧栏隐藏未分组」三个开关，按钮文案精简为「隐藏 / 取消隐藏」（不再用「已隐藏 · 点此恢复」），「隐藏未分组」由整行大块 checkbox 卡片改为与其他按钮一致的紧凑 `BTN_STYLE` 按钮，开启态用成功色描边。
- **移除设置界面「归档助手」入口**：用户要求统一从左侧栏「归档助手」入口进入，设置里不再重复。`settings.section` 的注册整段注释保留（可随时恢复），左侧栏 `sidebar.panellist` 入口不变。
- 生效方式：仅改 `lib/client.js`（客户端 bundle）→ Ctrl+Shift+R 硬刷新，无需重启客户端。## 1.8.2 — 2026-12-18 · 隐藏已归档对话名称改为「圆点替代」+ 设置界面内会话名同步隐藏
- **侧栏隐藏不再留白**：1.8.1 用 `visibility:hidden` 把已归档会话标题整块变空白，用户反馈「看起来不舒服」。1.8.2 改为把标题文字 `color:transparent`（关掉 Marquee 的 mask-image），再用 `::after` 在行内画一条圆点条 `●●●●●`（`content:'\25CF\25CF\25CF\25CF\25CF'`，9px、letter-spacing 1px、绝对定位不参与 ellipsis 测量），颜色走 `--dsw-alias-label-secondary`，自动跟随深/浅主题与选中态。行本身、图标、菜单按钮都保留，未归档对话不受影响。
- **设置界面里也隐藏**：1.8.1 只隐藏了侧栏，插件设置面板各表格（收藏清单 / 批量归档 / 删除归档对话等，全部经 `SessionRow` 渲染）的「对话名称」列照旧显示真实标题。1.8.2 让 `SessionRow` 的 name 列读同一个开关（`readArchNameHideOn()`），开启时统一显示 `●●●●●`；切换开关时通过 `onArchNameHideChange` 订阅信号让整块面板立即重渲染（低开销，不挂 MutationObserver、不与列布局 bump 递归）。
- 开关状态仍存 `localStorage dsh-aff-hide-archive-title`，重启保持；只影响显示，不删任何数据。开关卡片说明文案同步改为「圆点条 ●●●●●」口径。
## 1.8.1 — 2026-12-18 · 左侧入口维持黑白收纳盒线稿（鲸鱼误改已回滚）+ 新增「隐藏已归档对话名称」开关
- **新开关「隐藏已归档对话名称」**：设置 → 其他设置里新增卡片。开启后，侧栏里被归档（data-dsh-aff-arch="1"）的会话行标题变空白（visibility:hidden，关掉 Marquee 的 mask-image），行本身、图标、菜单按钮都保留，未归档对话不受影响；只影响显示、不删数据。开关状态存 localStorage dsh-aff-hide-archive-title，重启保持。
- **入口图标：维持 1.7.0 收纳盒线稿 SVG（1.8.1 曾误换为白底鲸鱼，已按用户要求还原）**。1.8.1 曾把左侧入口改成 logo 包里的 logo-mono.png（白底圆角方块+黑鲸鱼，位图），用户反馈「不是谁让你用这个图标得」——用户要的「原来图标是对的」= 1.7.0 的收纳盒线稿（currentColor 透明底、随主题自动黑白）。已回滚 ArchivePanelIcon 为 1.7.0 原三路径 SVG，并删除 AFF_MONO_LOGO_B64/AFF_LOGO_DATA_URI 常量。
- **快速上手帮助胶囊**：把原来胶囊里的「?」换成与入口同款的黑白收纳盒线稿矢量 helpGlyph(12)（currentColor、透明底、随主题/展开态变色），▸ 箭头保留。
- 实装同步：desktop profile 的 node_modules 已覆盖为 1.8.1（lib/client.js、package.json、CHANGELOG.md）。
- 生效方式：客户端 bundle 改动 → Ctrl+Shift+R 硬刷新（宿主无改动，不必重启客户端）。
## 1.8.0 — 2026-12-18 · 快速上手去 emoji + 按钮美化 + 录屏隐藏对话名称
- **去掉「快速上手」卡片的 emoji 图标**（📚🗂🔒🗃↩🛡☰↔⟳ 等 9 个），卡片首行只留加粗标题，界面更干净。
- **美化展开按钮**：每卡右侧「?」帮助按钮与顶部「全部展开 / 全部收起」换成精致胶囊样式（圆角 999px、加粗、hover 过渡、展开态用品牌色高亮），并去掉生硬的 ▸ 箭头比例（缩小到 9px、加 0.18s 缓动旋转）。
- **新功能：录屏用「一键隐藏对话名称」**——在「其他设置 → 最近对话」卡片底部新增开关。开启后侧栏每个会话行的标题文字变透明（图标、星标、菜单按钮、行高布局全部保留），录屏时不暴露对话内容；只影响显示，不删除任何数据。开关状态存 localStorage，重启后保持。
- 生效方式：客户端 bundle 改动 → Ctrl+Shift+R 硬刷新；本次同时更换了 node_modules 实装副本，建议彻底退出 DSH 客户端再启动一次最稳。

## 1.7.0 — 2026-12-18 · 归档助手新增左侧栏入口（整页面板）
- 新功能：把「归档助手」从仅设置页内嵌，升级为**左侧栏独立入口**——与技能、MCP、上下文洞察、插件市场等并列，图标用插件收纳盒 logo 的黑白版（`currentColor` 描边，跟随主题深浅自动反色）。
- 实现：注册 `main` 面板（`key: archive-favorites`，整页渲染归档/收藏全量界面）+ `sidebar.panellist` 入口（`id: archive-favorites`，`order: 5`，label「归档助手」），`exports.inject` 增加 `layout`。点击左侧图标即切到整页面板。
- **移除设置页入口**：用户要求以后统一从左侧栏进入，不再在「设置」里重复放一个「归档助手」入口（`settings.section.icon` 注册已注释，可随时恢复）。
- **入口可收起**：注册一个空占位到 `sidebar.panellist.actions`，使侧栏「更多 / ⋯」菜单出现；用户可在其中把「归档助手」unpin（隐藏进「更多」菜单）或重新 pin 回侧栏。pin 选择为宿主内存态，插件重载后重置。
- 生效方式：客户端 bundle 改动 → Ctrl+Shift+R 硬刷新；本次同时更换了 node_modules 实装副本，建议彻底退出 DSH 客户端再启动一次最稳。

## 1.6.5 — 2026-12-16 · 市场首图改为整段录屏 GIF（动画）
- 市场宣传图：`screenshots.json` 第一位改为 `assets/00-market-demo.gif`（用户提供的 1280×720 整段录屏，14.9 MB）。为守住市场「1~8 张」上限，列表保留 GIF + 7 张 PNG（尾部移掉 `10-snapshot-cleanup.png`、`13-favourites-list.png`，文件仍在 `assets/`，README 引用不受影响）。
- 与 1.6.4 的关系：1.6.4 已发布但未含 GIF；本版只改宣传图清单，代码与 1.6.4 完全一致。

## 1.6.4 — 2026-12-16 · 「隐藏自动化任务」位置固定到筛选会话区第一行 + 市场首图改为整段录屏 GIF
- 用户报的 bug：视图选项里「隐藏自动化任务」有时候会漂到菜单最后一行（甚至脱离「筛选会话」区）。根因是两个锚点轮流赢——首次注入把克隆行 append 到菜单 viewport 末尾（不在筛选列表内），后续 pass 又按「最后一个筛选行之后」重排。
- 修法（最终版）：菜单条目是 viewport 的**平铺兄弟节点**，没有 per-section `<ul>`。新增 `schedFilterLabel()`（按文本精确定位「筛选会话 / Filter sessions」标题行）与 `seatSchedHideRow()`（每次 pass 都把该行 `insertBefore` 到标题的 `nextElementSibling` 位置，即区块第一行）；位置已正确时零写入。React 重排 viewport 子节点后，下一次同步 pass 会自动复坐 —— 只有一个锚点、一个结果。顺带删掉一段早已被注释掉的旧 seating 死代码。
- 市场宣传图：本轮不改，`screenshots.json` 维持原有 9 张截图顺序。
- 生效方式：客户端改动 Ctrl+Shift+R（本次替换了 node_modules，建议彻底退出 DSH 再启动一次最稳）；市场首图需推 GitHub 后由官方快照链生效。
- 适配标注：README 与市场条目统一标注「适配 DSH 内核 0.3.0-rc.2」（实机验证）；engines.dsh 保留 >=0.2.3-alpha.4，peerDependencies 范围已覆盖 0.3.x。

## 1.6.3 — 2026-12-16 · 修「隐藏自动化任务」勾着却不隐藏（首屏定时任务照常显示，须点两次才生效）
- 用户报的 bug：视图选项里「隐藏自动化任务」明明是勾上的，可侧栏的定时任务会话照样显示；必须先点一次取消、再点一次勾上，它们才会被隐藏。
- 根因（时序死锁）：`startSchedHide` 启动时先 `applySchedHide()`（此时 `schedHide.items` 还是空，一行都没打上 `data-dsh-aff-sched='1'`，`hiddenCount` 停在 0），再异步 `fetchSchedHide()`；等 `/scheduled-sessions` 数据回来、`.then` 里再 `applySchedHide()` 时，如果侧栏会话行还没渲染出来，这一遍仍扫不到行、`hiddenCount` 依旧是 0。此后宿主才把会话行插进 DOM，而 MutationObserver 只调度了 `markRows`（重标归档/收藏），**没有人再调 `applySchedHide`**；60 s tick 又因 `if (schedHide.hiddenCount === 0 && schedHide.dueTimer === null) return;` 的空闲短路直接 return —— 于是这些行永远打不上标，CSS 的 `html[data-dsh-aff-sched-hide='1']` 门虽开着却没有行可隐藏。唯一能补上标的是「点击开关」路径（`onSchedHideClickCapture` 里无条件 `applySchedHide()`），所以用户体感就是「点一次取消、再点一次才隐藏」。
- 修法（两处双保险）：① 在 `startFilterEnhancer` 的 `filterObserver` 回调里，`touchesFilterArea` 命中（会话行新增/重建）时除 `refreshFilterMenus` / `markRows` 外，`if (schedHide.on) scheduleMark(applySchedHide)` 一并排队 —— 行一渲染出来就立即补标，不再等下一次开关操作。② 把 60 s tick 的空闲短路从「`hiddenCount === 0` 就跳过」改为「只有 `schedHide.loadedAt === 0`（payload 从未加载成功）才跳过并重试 fetch」，其余情况每 60 s 都补跑 `applySchedHide()` —— 即便 observer 漏了也能兜底，`hiddenCount === 0` 不再是「无活可做」的安全信号（它同样是「首屏还没打标」的假空闲）。
- 生效方式：客户端 bundle（`lib/client.js`）改动，**Ctrl+Shift+R** 硬刷新即可（若同时走了 pnpm 重装、profile `package.json` 依赖变更，则先彻底退出 DSH 再启动一次）。
- 验证：`node --check lib/client.js` 通过；逻辑时序按上面对账（fetch 先回 / 行后到 与 行先到 / fetch 后回 两条路径均能打标）。

## 1.6.2 — 2026-12-11 · 修「新窗口继承预设」继承了错的预设（读 header 改成读投影）+ 适配内核 0.2.3-alpha.4
- 「一键新窗口继续对话」勾选「新对话继承原对话的预设智慧体」却不生效（用户报的 bug）：宿主端 `/session-digest` 取当前预设时读的是 `live.header.agentPreset`，而这个字段**只在会话创建那一刻**写一次；用户之后在会话里切换过预设，header 不会跟着变（建会话时没带预设的更是空串）。真正实时的当前预设记在 DSH 的 **agentPreset 会话投影**里（每次切换由 `agent-preset/selected` 事件更新，`stateOf` 返回的就是 `preset.id` 字符串）。于是宿主回给客户端的 `agentPreset` 一直是建会话时的旧值或空值 → 对话框勾选框后面不显示预设名 → 确认时 `payload.agentPreset` 为空 → 新开对话落回默认预设。现改为**先问权威投影** `ctx.get('agentPresets').presetForSession(session)`，取到非空字符串才用；投影取不到（会话未驻留等冷场景）才退回 header 兜底。客户端逻辑未改（它本就优先用宿主返回的 `data.agentPreset`；撤回后换新会话那条读的是客户端 projection 快照，本来就是实时值）。
- 适配：**插件 1.6.2，适配 DSH 内核 0.2.3-alpha.4**（本机内核实测 `DeepSeek Harness.exe` FileVersion `0.2.3-alpha.4`，与 `app.asar` 内 `@deepseek-ai/dsh-app-boot` 包版本一致；`package.json` 的 `engines.dsh` 同步为 `>=0.2.3-alpha.4`，两份 README 的 DSH 徽章同步，插件市场描述同步）。
- 生效：宿主改动（lib/index.js）须**彻底退出 DSH 再启动**；本版无客户端 bundle 改动，无需硬刷新。
- 验证：用户重启后实机点过「一键新窗口继续对话」，勾选继承后新对话沿用原预设，通过。

## 1.6.1 — 2026-12-05 · 撤回持久化（重载不再复活）+ 已撤回幂等 + 删对话连带子代
- 撤回后重载复活（用户报的 bug）：被标注「已撤回」的行原来只记在客户端内存里，页面一重载就归零，界面把原消息又画回来（宿主日志里其实已撤回、模型也看不见）。现改为宿主持久化账本 `~/.dsh/data/dsh-archive-favorites-forge/rewind-shadowed.json` + `GET/POST /rewind-shadowed` 路由；客户端首次渲染按会话向宿主要一次并重标，重载后继续隐藏。账本只存 flow-key（`4:user<uuid>` 这类由消息 id 派生的稳定键），不存任何正文。
- 撤回两次会报错（用户报的 bug）：尾部已只剩撤回 marker 时宿主回 `changed=false, reason="already-rewound"`，旧客户端一律抛「这一轮之后没有可撤销的内容」。现改为视为成功并提示「这一轮已经撤回过了（原内容保留，模型不可见）」；真正空无一物时仍按失败处理。
- 删除对话连带子代：DSH 里每条会话是**平铺的独立目录**（`sessions/<项目>/<id>/session.v4.jsonl.zstd`），子代只在 header 的 `parentSession` 里记亲缘；以前删父会把 fork / 子代理会话留成看不见的孤儿（侧栏本就排除 `origin:"subagent"`），永久占盘。现在 `handleDelete` 先按 `parentSession` 广度遍历出全部后代（任意层深），再逐条走同一套安全守卫（收藏跳过 / 限于 sessions 根 / 符号链接拒绝 / 投影缓存清理 / 广播 `api-session/removed`；子代调用带 `cascade:false` 防自指递归）。响应新增 `cascadeDeleted`，客户端 toast 写明「连同 N 个派生会话」。
- 测试：新增 `test/probe-cascade-delete.mjs`（临时会话树 parent→child1→grandchild + child2 + 无关会话，实跑 handleDelete 校验文件系统结果，8/8 通过）；`test/probe-rewind.mjs` 更新陈旧断言并新增水合 / 幂等 / 账本路由 / 级联断言（114 通过 0 失败）。
- 适配：**插件 1.6.1，适配 DSH 内核 0.2.3-alpha.2**（本机内核实测 FileVersion `0.2.3-alpha.2`；`package.json` 的 `engines.dsh` 同步为 `>=0.2.3-alpha.2`）。
- 生效：宿主改动（lib/index.js）须**彻底退出 DSH 再启动**；客户端 bundle（lib/client.js）**Ctrl+Shift+R** 硬刷新。
## 1.6.0 — 2026-12-01 · 换新截图 + 描述强调（上锁护隐私 / 撤回 / 收藏）+ 适配内核 0.2.3-alpha.2
- 截图：README 中英双语的效果图整体更新为最新界面（9 张新图：快速上手 / 批量归档 / 快照清理 / 收藏清单 / 其他设置 / 视图选项菜单 / 工作区「…」批量上锁菜单 / 会话行「…」上锁+收藏菜单 / 每条消息下撤回按钮），保留撤销效果 gif；其余旧图删除。
- 描述：README 中英双语顶部功能描述与插件市场描述重写，**重点突出三件事：① 对话上锁护隐私（领导/外人只看得到锁）② 撤回整轮（连同文件快照回滚）与编辑重发 ③ 收藏 + 复制 ID+路径**，其余功能（批量归档 / 删除 / 快照清理）作补充。
- 适配：声明适配 DSH 内核 **0.2.3-alpha.2**（README 顶部中英双语 + 徽章同步）。
- 市场展示图 screenshots.json 重排：前 3 张 = 工作区批量上锁菜单 / 会话行上锁+收藏菜单 / 每条消息下撤回按钮。
- 无客户端逻辑改动，纯文档与资源更新。

## 1.5.28 — 2026-12-01 · 快速上手说明补「其他设置」栏
- 「六个栏分别做什么」文案更新，summary 加「其他设置」，detail 补对应条目；「对话上锁」说明补位置（在「其他设置」页签里设）；侧栏说明里「最近对话」补「窗口与条数在『其他设置』页签里调、筛选只允许隐藏已归档、排序固定最近更新」。
- 客户端改动，Ctrl+Shift+R。

## 1.5.27 — 2026-12-01 · 「其他设置」改为独立页签（而非合并卡片）
- 按用户口径：在顶部导航栏 VIEW_ORDER 末尾新增「其他设置」页签，内含「对话上锁」设置卡 + 「最近对话」设置卡，中间一道细线分隔；移除 start 页里的合并卡片。
- 客户端改动，Ctrl+Shift+R。

## 1.5.26 — 2026-12-01 · 两卡合并为「其他设置」（已被 1.5.27 修正为独立页签）
- 初次实现把「对话上锁」「最近对话」两卡包成「其他设置」卡放在 start 页（误读需求），已由 1.5.27 改为独立页签。
- 客户端改动，Ctrl+Shift+R。

## 1.5.25 — 2026-12-01 · 最近对话模式下锁定排序为「最近更新」
- 用户点「手动排序」时拦截并提醒：最近对话按最近活跃时间展示，排序固定为「最近更新」，无法改为手动排序。
- 客户端改动，Ctrl+Shift+R。

## 1.5.24 — 2026-12-01 · 降低新增非官方图标的线宽（太黑太粗）
- 把「隐藏自动化任务」的闹钟+斜杠图标与「最近对话」的回环箭头图标 stroke-width 由 1.4 统一降到 1.2，与官方细线图标一致。
- 客户端改动，Ctrl+Shift+R。

## 1.5.23 — 2026-12-01 · 修重载后「最近对话」侧栏空白（需手动切一下才出列表）
- 根因：硬刷新后最近对话模式从 localStorage 恢复为开，但 `activity` 尚未 fetch 回 / 会话行尚未渲染时，`applyRecentGate` 就把 `data-dsh-aff-recent-hide` 设上 → 没有任何行被标记为 recent → CSS 把所有会话行隐藏 = 空白；而之后行渲染出来时没有再次触发判定，只能手动切一次筛选靠重排恢复。
- 修法：① `activity` 为空（未取回）时 gate 不设 hide、直接清掉返回；② 会话行数为 0（还没渲染）时同样不设 hide；③ `fetchRecentActivity` 成功后按 0/120/400ms 阶梯重跑 gate；④ body observer 在会话行增删（`touchesFilterArea`）时也重跑 gate，行一渲染出来就补标，不再空白。
- 生效方式：客户端改动，Ctrl+Shift+R 硬刷新。

## 1.5.22 — 2026-12-01 · 收藏两行图标线宽/尺寸对齐官方 + 反斜杠方向改对
- 1.5.21 的盒子偏粗偏小、斜杠方向反。本版：盒子描边统一到与官方细线图标一致的 1.2、铺满 16 视口（顶带 + 圆角盒身两段 path）；星星放大适配盒身；未归档行的反斜杠方向改成**左上→右下 `\`**，与官方「隐藏已归档」那枚圈斜杠同向。
- 生效方式：客户端改动，Ctrl+Shift+R 硬刷新。

## 1.5.21 — 2026-12-01 · 收藏两行=归档盒子图标，内部对勾换成星星（线宽/斜杠由 1.5.22 修正）
- 按最终口径（m04989/m04990）：两行行首保留**归档盒子**外形，把盒子里面的**对勾换成星星 ★**——「仅显示收藏（已归档）」= 盒+星（不带斜杠）；「仅显示收藏（未归档）」= 盒+星+一道反斜杠。星星/盒子/斜杠均为 `currentColor`，随主题。行尾选中标识仍官方对勾；其它三行不动。
- 生效方式：客户端改动，Ctrl+Shift+R 硬刷新。

## 1.5.20 — 2026-12-01 · 收藏两行行首图标=纯星星（已由 1.5.21 取代）
- 按用户最终口径：行首左图标——「仅显示收藏（已归档）」= **星星 ★ + 一道斜杠**；「仅显示收藏（未归档）」= **光星星 ★**（不带斜杠）；斜杠/星星同为 `currentColor`，随深/浅主题。行尾选中标识仍为官方对勾。其它三行图标不动。
- （1.5.18 的行尾星星与 1.5.19 的行首光星星均已作废，被本版取代。）
- 生效方式：客户端改动，Ctrl+Shift+R 硬刷新。

## 1.5.19 — 2026-12-01 · 纠正 1.5.18：星星改到行首图标，行尾恢复对勾（已由 1.5.20 取代）
- 上一版把星星错放到了行尾勾的位置。更正：**行首左侧图标**——「仅显示收藏（已归档）/（未归档）」两行，从继承官方的收藏盒子图标换成**收藏星星 ★**；行尾选中标识恢复成官方对勾。这样两行的「logo」不再与官方收藏行重复，行尾勾保持统一。
- 生效方式：客户端改动，Ctrl+Shift+R 硬刷新。

## 1.5.18 — 2026-12-01 · 收藏两行的选中标识改成收藏星星★（已由 1.5.19 纠正，作废）
- 「仅显示收藏（已归档）」「仅显示收藏（未归档）」两行的选中标识，从官方对勾换成**收藏星星 ★**（选中时显示星星、未选中隐藏；颜色跟随文字 `currentColor`，深浅主题自适应），一眼区分"这是收藏筛选"，不再和官方收藏行图标混同。其余三行仍用官方对勾。
- 生效方式：客户端改动，Ctrl+Shift+R 硬刷新。

## 1.5.17 — 2026-12-01 · 最近对话模式下筛选互斥（只允许同选「隐藏已归档」）
- 「最近对话」分组方式开启时，「筛选会话」里只允许「隐藏已归档」这一项同时生效（它会自动打勾）。用户若去点其它筛选（全部对话 / 仅显示已归档 / 仅显示收藏(已归档) / 仅显示收藏(未归档)），会弹提醒「请先关闭『最近对话』分组方式，再切换其他筛选」，并且**不切换筛选、不退出最近对话**，菜单里只保持「隐藏已归档」亮勾，避免列表行为自相矛盾。
- 生效方式：客户端改动，Ctrl+Shift+R 硬刷新。

## 1.5.16 — 2026-12-01 · 修「隐藏自动化任务」双图标 + 换「最近对话」图标
- 修「隐藏自动化任务」行的**双图标**（文件夹 + 禁止圈并排）：根因是旧逻辑把「最后一个 svg」当成对勾，而克隆源（隐藏已归档）在非活跃时没有对勾，最后一个 svg 其实是它的文件夹图标 → 被误当对勾保留，再叠上我们自己的图标就成了双图标。现在改成：对勾只认「直接的裸 svg 子节点」并锁定，图标座（span 包裹的空 svg）全部清掉后只放一个禁止图标，与「最近对话」行同一套彻底清理逻辑。
- 「最近对话」的图标从**实心时钟**换成**回环箭头（↺ 历史/最近）**，避免和系统自带「最近更新」行的时钟图标重复、看着像两个「最近」。
- 生效方式：客户端改动，Ctrl+Shift+R 硬刷新即可。

## 1.5.15 — 2026-12-01 · 修「最近对话」行显示：去双图标 + 补对勾
- 修 1.5.14 实测出的两个显示 bug：①「最近对话」行克隆「单列表」行时带进了文件夹图标，和时钟图标并排成**两个图标**；② 选中「最近对话」时**没有对勾**（原来靠克隆来的官方对勾，但官方行只有在它自己是活跃模式时才渲染对勾，克隆出来常常没有 → 无勾可显）。
- 现在「最近对话」行**自己拥有时钟图标 + 自己的对勾**：每次重绘先清掉所有继承来的图标座与裸对勾，再只放一个时钟、一个对勾，按是否选中显隐对勾。干净、单一、不再随官方行当前状态漂移。
- 生效方式：客户端改动，Ctrl+Shift+R 硬刷新即可。

## 1.5.14 — 2026-12-01 · 「最近对话」改为第四种分组方式（四选一互斥）+ 隐藏任务改名归位
- **「最近对话」不再是一个和「单列表」叠加的独立勾选框，改成「分组方式」里的第四种**，与「按工作区 / 按工作区树 / 单列表」四选一互斥（单选，只打一个对勾）。选中它 = 强制切到单列表布局 + 只显示活跃时间落在窗口内、最新的前 N 条对话；点其它任一分组方式即自动切回，不再出现「勾不掉」或「切到按工作区后列表空掉」的问题（1.5.13 的根因是两者共存、门控把行藏了但布局没切平）。
- **「隐藏定时任务」改名为「隐藏自动化任务」**，并从「分组方式」区移出，**放到「筛选会话」区的最下方**。它是唯一可与上面四种分组方式各自独立勾选的开关（互不影响）。
- 修两处用户可见文案（隐藏会话的 toast、快速上手的说明）与新行为对齐。
- 生效方式：客户端改动，Ctrl+Shift+R 硬刷新即可（无需重启客户端）。

## 1.5.13 — 2026-12-01 · 新增「最近对话」视图（单列表的活跃度短名单）
- 会话列表上方的「视图选项」菜单里新增一行「最近对话」，位置在「单列表」下方、「隐藏定时任务」上方。勾选后，列表塌成一份**不分工作区、只按活跃时间排序**的短名单。
- 只显示最近活跃时间落在设定窗口内（默认 60 分钟）、且最新的前 N 条（默认 10 条）对话；任何对话一旦有新消息，就自动回到最上面。
- 设置位置：「快速上手」页「对话上锁」卡片下方新增「最近对话」设置卡片，可改**活跃时间窗口（分钟）**与**最大显示条数**，改动即时生效。
- 数据来源：宿主新增只读路由 `GET /recent-activity`，返回侧栏可见、非空、非归档、非锁定会话的权威活跃时间（取自会话控制器的 updatedAt），客户端据此按绝对时间窗口门控。
- 纯前端 DOM 门控实现，不改动官方分组状态；关掉开关即恢复完整列表。

## 1.5.12 — 2026-12-01 · 「快速上手」重写：能力总览 + 上锁便利要点写透
- 新增「这个插件能做什么（总览）」卡：一屏列清收藏 / 批量归档 / 删除归档 / 快照清理 / 对话上锁 / 撤回回退六项能力，方便第一次拿到插件的人独立上手。
- 「对话上锁」卡重写为分步说明：怎么上锁、怎么临时查看、忘记口令用「解锁」二字恢复、**没完全解锁也可免口令随时重新上锁 + 超过设定时长自动回锁**、怎么彻底解除（删除锁）、**上锁必须先彻底解除才能归档**、整工作区一起锁。
- 新增「撤回 / 回退：删错了怎么救」卡：归档整批撤回、删快照进回收站可还原、删对话不可救（先收藏）。
- 各卡明确「收藏的对话永远不会被删对话删掉」。
- 全部文案与实际按钮/行为逐条对齐（六列、三态菜单、试算→确认、后台定时清理默认关等）。
## 1.5.11

- 「快速上手」页重做：原来一大段罗列式文字太啰嗦，改成**紧凑卡片列表**。
- 每张卡：图标 + 加粗标题 + 一句要点，右侧一个「?」按钮点开看**详细操作**（默认折叠，页面更清爽）。按钮名用「」标出，三态菜单、开关、阈值都写清楚。
- 顶部右上角加「全部展开 / 全部收起」总开关（仿技能浏览器帮助按钮的 ? 交互）。
- 卡片分七块：先分清三件事 / 对话上锁 / 五个栏分别做什么 / 三条安全底线 / 侧栏开关与右键菜单 / 表格列自定义 / 刷新做什么。
- 同步「七栏」表述为「五栏」（缓存与未分组栏已在 1.5.10 隐藏）。
## 1.5.10

- 纠正 1.5.9 的误操作：1.5.9 误把「快照清理」页签也一并屏蔽了。本版**恢复「快照清理」**，只保留「缓存与未分组」这一栏的屏蔽（该栏内含「孤儿缓存」与「未分组体检」两卡）。
- 最终页签：快速上手 · 批量归档 · 删除归档 · 快照清理 · 收藏清单（去掉「缓存与未分组」一栏）。
- 代码仍全部保留，恢复手动工具时取消注释即可。
## 1.5.9

- 精简设置面板：屏蔽「孤儿缓存」「未分组体检」两个手动维护卡片，以及整个「缓存与未分组」页签（连同其中的「快照清理」）。这两个问题已由 1.5.8「删除即清 projcache」自动根治，无需用户再手动扫描/清理。
- 代码保留、可一键恢复：相关组件与路由原样保留，仅在 VIEW_ORDER 与卡片挂载处注释掉；后续若遇到偶发残留，取消注释即可恢复手动工具。
- 增加页签兜底：若旧版本把当前页签记成已屏蔽的「缓存与未分组/快照清理」，自动回落到「快速上手」，避免空白页。
## 1.5.8

- 修复：删除「有内容」的会话后仍残留一条 projcache 孤儿缓存。根因是成功删除分支此前只删了会话目录，从未删除 storages/session_projcache 下对应的投影缓存（该缓存与会话目录不在同一路径，不会随目录一起删）；1.5.7 只补了「无 transcript（not-found）」分支，漏了有目录的成功分支。本版在成功分支 dispose 之后补删 projcache，并加 400ms 微延时二次兜底，覆盖删除瞬间仍有异步落盘的竞态。
# Changelog

## 1.5.7 — 2026-12-01

- 补 1.5.6 遗漏：新建对话尚未落盘就删时（not-found 分支）除了 dispose 内存活会话，还要删除它的投影缓存（projcache）。新建会话会先写一份 projcache 再落 transcript，所以"没有 transcript"不等于"没有缓存"；不删会留下孤儿缓存条目，日后重新冒出来。
- 宿主端改动，需彻底退出客户端再启动生效。

## 1.5.6 — 2026-12-01

- 修复「删除会话后侧栏仍残留、标(路径未知)」：删除时除了删盘+删投影缓存+发 api-session/removed，现在还会把宿主内存里仍存活的该会话对象 detach 掉（sessions.get → liveEntryFor → detachEntered）。覆盖两种情况：①正常删除（磁盘有 transcript）；②新建对话尚未落盘就删（not-found 分支，磁盘本就无，但内存活会话残留）。以前这类残留只能靠重启才消失，现在删除当场清掉。
- 本次为宿主端改动，需彻底退出客户端再启动生效。

## 1.5.5 — 2026-12-01

- 收尾：移除 1.5.4 排查期间临时加入的宿主诊断接口（/debug-live-sessions、/debug-dispose），发布的包中不再包含任何调试后门。功能与 1.5.4 一致。

## 1.5.4 — 2026-12-01

- 修复幽灵会话清理：`/delete` 之外，新增长期兜底——残留的内存 live 会话不再靠刷新重扫盘（清不掉）才能发现；宿主内置 live-session 诊断与清理能力。
- 说明：本次为宿主端改动，需彻底退出客户端再启动生效。

## 1.5.3

- 修「删除的对话 / 幽灵会话仍显示在侧栏，非重启不掉」：删除会话成功后主动调用官方 `sessions.refresh()`（内部 `remote.session.list({})` 从磁盘全量重扫并重建列表），磁盘已不存在的残留行随即消失，无需重启客户端。

## 1.5.2
- 修复：「隐藏未分组」在「单列表」分组模式下不生效 —— 单列表没有未分组 group header，未分组会话作为普通 session 行平铺，旧机制（按 group header 标记隐藏整组）管不到它们。现在 markRows 给“不属于任何工作区”的 session 行打 data-dsh-aff-ungrouped-row 标记，配 CSS 按同一「隐藏未分组」偏好隐藏，两种分组模式（按工作区 / 单列表）统一生效。判定用 affWorkspaceIdOf(精确按 workspaces.list 的 sessionIds 归属)，不会误伤已分组会话。
## 1.5.1 — 2026-12-01 · 弹窗/设置卡与遮罩卡片观感统一

- 修复上锁/解锁弹窗外层遮罩整块发灰：原用 --dsw-alias-bg-overlay（不透明面板色，深色下整片铺灰），改为 --dsw-alias-bg-mask-2 半透明遮罩 + 轻微背景模糊，下层对话隐约可见、卡片浮其上，和遮罩卡片观感一致。
- 「对话上锁」设置卡卡面改用与遮罩卡片一致的 bg-layer-2 底 + radius-l 圆角 + border-l2 描边，三个入口（会话菜单/工作区菜单/遮罩卡片）与设置卡配色统一。
## 1.5.0 — 2026-12-01 · 遮罩卡片按钮也区分「临时」与「彻底」

- 遮罩卡片主按钮「查看内容」→ **「临时解锁查看」**，副标题明确"输入口令后临时查看（到点自动回锁，不删锁）；要永久删除锁请用会话「…」菜单的「彻底解除（删除锁）」"。
- 遮罩卡片副按钮「解锁说明」→ **「忘记口令？」**，点击提示"本对话已上锁，请向设置该锁的人确认口令"。
- 至此侧栏会话菜单、工作区批量菜单、遮罩卡片三个入口的「临时解锁」「彻底解除（删除锁）」用词完全统一。
## 1.4.9 — 2026-12-01 · 工作区批量菜单也分清「临时解锁」与「彻底解除（删除锁）」

- 工作区「…」菜单四项统一术语：一键上锁本区 / **一键临时解锁本区**（原「一键解锁本区」，明确是临时租约、不删锁）/ 一键重新上锁本区 / **一键彻底解除（删除锁）**（原「一键彻底解除本区」，明确是永久删记录）。
- 对应批量弹窗标题与副标题同步：临时解锁注明"到时自动重新上锁，不删除锁记录"，彻底解除注明"直接删除锁记录，不是临时解锁"。
## 1.4.8 — 2026-12-01 · 上锁菜单去歧义：临时解锁查看 / 彻底解除（删除锁）分离 + 归档拦截加固

- 侧栏会话行「…」菜单 locked 态由单行「解除对话锁」拆为两行：**「临时解锁查看」**（输口令，临时可见，到点自动回锁，不删锁）与 **「彻底解除（删除锁）」**（输口令，永久删除锁记录，删后才可归档）。不需要先进对话解锁即可在菜单上直接分清"临时看"与"彻底删"。
- leased 态（已临时解锁）保持「重新上锁」（免口令）+「彻底解除（删除锁）」（需口令）。
- 文案对齐：快速上手说明、功能总览、各弹窗副标题改为新术语，杜绝"解除/解锁"歧义。
## 1.4.7 — 2026-12-01 · 对话上锁卡片移到快速上手页顶部

- 上锁设置卡片从「快速上手」页中段移到该页最顶部（标题与上手引导之上），打开即见。
## 1.4.6 — 2026-12-01 · 对话上锁设置放回快速上手页

- 撤销 1.4.5 的独立「对话上锁」页签：上锁设置卡片重新并入「快速上手」页（置于上手引导之上），侧栏不再多一栏，功能按钮回到六栏。
- 效果图/封面/文案保持 1.4.5 的内容不变。
## 1.4.5 — 2026-12-01 · 「对话上锁」独立成栏 + 效果图换新

- 对话上锁设置卡片原埋在快速上手页顶部不显眼 → 改为侧栏功能按钮里独立一栏「对话上锁」（七栏），可直达；按钮加 nowrap 不拐行。
- 功能描述（README 中英 + package.json description）补上「对话上锁」；功能总览表新增 ㉓ 对话上锁行。
- 快速上手引导新增「对话上锁（隐私保护）」一节。
- 效果图全部换新：前 3 张市场封面 = 侧栏会话菜单（上锁三态）/ 视图选项 / 工作区一键批量上锁；另加已上锁遮罩、对话上锁设置栏；替换旧的视图选项图。
## 1.4.4 — 2026-12-01 · 新增「对话上锁」效果图（设置弹窗 + 遮罩）

- README 中英双语在效果图区首屏新增「对话上锁」章节：设置口令弹窗 + 已上锁遮罩效果两张截图。
- screenshots.json（市场卡片）前 3 张改为最能说明核心功能的上锁两张（已上锁遮罩、设置上锁口令）+ 收藏清单；其余功能图保留。
## 1.4.3 — 2026-12-01 · README 用 GIF 演示「撤销此轮」效果

- 中英文 README 的「撤销此轮」小节，把原来的静态确认框截图换成录屏 GIF（assets/17-undo-turn.gif），一眼看清撤销整轮的完整效果。
- screenshots.json（市场卡片缩略图）仍用静态 PNG，避免卡片加载大动图。
## 1.4.2 — 2026-12-01 · 修复浅色主题下界面看不清（8 个失效设计令牌）

- 根因：界面里用到 8 个 `--dsw-alias-*` 设计令牌（bg-elevated / bg-hover / bg-muted / bg-subtle / bg-warning / border-subtle / state-info-primary / text-secondary）在官方主题包里并不存在，`var()` 全部回退到硬编码的深色值。深色主题下恰好接近真实色看着正常，**浅色主题下这些回退值变成深底 / 深字 / 深边框 → 看不清**。
- 修改：把这 8 个令牌全部换成官方真实存在的等价令牌（bg-elevated→bg-layer-2、bg-hover→interactive-bg-hover、bg-muted→interactive-bg-hover、bg-subtle→bg-layer-1、bg-warning→bg-mask-2、border-subtle→border-l2、state-info-primary→state-business-primary、text-secondary→label-secondary），浅色 / 深色均自适应。
- 复核：插件现在用到的全部 `--dsw-alias-*` 令牌与官方主题包比对，**0 缺失**。
## 1.4.1 — 2026-12-01 · 兼容性：profile 名不再硬编码

- 宿主侧 data-root 解析原本在扫描到 profiles 目录时把 profile 名写死为 desktop（仅用于启动日志的 profile 标识，不参与任何实际路径读写）。改为从实际安装路径推导真实 profile 名，兼容 desktop / xiufu / web / 任何社区版自定义 profile；数据读写路径本就全程跟随安装所在 home，不受影响。

## 1.4.0 — 2026-12-01 · 上锁对话必须彻底解锁后才能归档

- 需求：有锁的对话禁止被归档，必须先「彻底解除对话锁」才能归档。
- 客户端：包装官方 `workspaces.archiveSession` / `uiWorkspace.archiveSession` 两个归档入口，目标会话存在锁记录（含租约中）时拒绝并提示「该对话已上锁，请先在右键菜单彻底解除对话锁后再归档」——覆盖右键归档、快捷键 Ctrl+Shift+A、侧栏 hover 归档按钮等所有官方归档路径。
- 后端：`/idle-archive` 批量闲置归档跳过上锁会话（`selectIdleSessions` 新增 `lockedKeys` 过滤），返回 `skippedLocked` 计数；`runIdleJob` 真归档前二次 `isLocked` 兜底，杜绝时序窗口漏网。

## 1.3.9
- 精简上锁弹窗副标题：删去「口令只存加盐哈希，不影响归档/不保存明文」等对用户无意义的技术说明。

## 1.3.8
- 工作区「…」菜单改为与单对话一致的四态批量版：一键上锁本区 / 一键解锁本区 / 一键重新上锁本区 / 一键彻底解除本区。
- 所有工作区批量动作**只作用于未归档对话**：上锁跳过已归档、已上锁；解锁/重新上锁/彻底解除均排除已归档。
- 移除 1.3.7 的「一键彻底解锁本区（含归档）」「清理归档误锁」两项，避免误碰归档对话。

## 1.3.7 — 2026-12-01 · 新增「一键彻底解锁本区」+「清理归档误锁」

- 需求：需要一个「一键彻底解除」（删锁记录，不是临时解锁），并把之前误锁在归档对话上的锁一并解开。
- 新增两个工作区「…」菜单项（order 250，图标复用锁形）：
  · 一键彻底解锁本区 —— 取本工作区全部「有锁记录」的会话（含已归档、含租约中），用同一口令批量 POST /lock-remove，直接删除锁记录（不是临时解锁，不会到时重锁）。
  · 清理归档误锁 —— 同上，但只挑「已归档且被上锁」的会话，专门清理 1.3.0~1.3.5 因把归档对话也纳入批量上锁而留下的误锁。
- 新增 bulkAllLockedInWorkspace(workspaceId, onlyArchived) / openBulkPurge(workspaceId, label, onlyArchived)。解锁口令与批量上锁同一口令即可一次性清掉。
- 生效方式：纯客户端改动（lib/client.js），Ctrl+Shift+R 硬刷新。
## 1.3.6 — 2026-12-01 · 一键上锁只锁未归档对话（不再连归档的一起锁）+ 弹窗显示跳过数

- 反馈：工作区只有 4 个未归档对话，一键上锁却锁了一堆、感觉卡。
- 根因：bulkSessionsInWorkspace 取的是 target.sessionIds（该工作区全部会话 id，含已归档的），于是把归档的老对话也一起锁了——归档本就被收起来，锁它们既无意义又拖慢批量。
- 修法：批量上锁跳过已归档（archivedHas(archivedCache, sid)）与已上锁的，只锁「未归档、未上锁」的活跃对话；弹窗 subtitle 显示「将上锁 N 个未归档、未上锁的对话；跳过 已归档 X 个、已上锁 Y 个。口令只存加盐哈希，不影响归档」。
- 同时确认：上锁与归档是两套完全独立的数据（锁存 lock-store.js 的 locks 表，归档存 /archived 的 archivedSessionIds），归档代码不引用任何 lock API、锁代码不写归档标记 → 上锁不影响归档，归档也不动锁。
- 生效方式：纯客户端改动（lib/client.js），Ctrl+Shift+R 硬刷新。
## 1.3.5 — 2026-12-01 · 修「一键上锁后再点一键解锁显示没有上锁对话」

- 现象：用「一键上锁本区」把整个工作区上锁后，立刻点「一键解锁本区」，弹「该工作区没有处于上锁状态的对话」。
- 根因：会话 id 在 workspace.sessionIds 与 sessions.byId 里可能是两种形态（"session-XXXX" 带前缀 / 裸 "XXXX"）；宿主 /lock 把 posts 进来的形态原样作为 lockSet 键，而批量上锁的『跳过已锁』与批量解锁的『挑选已锁』都用 lockSet[idKey(sid)]（去前缀后）判断——键一旦带前缀就两边都查不到：上锁侧因此不跳过（看似正常），解锁侧因此挑不到任何一条（报没有上锁对话）。
- 修法：新增 lockRecordFor(sid) 探测器，把 raw / idKey 去前缀 / session- 重加前缀三种形态都试一遍；批量上锁的跳过判断与批量解锁的挑选判断统一改用它（另加 isUnlockedNowAny 用同一 record 判租约），两侧口径强制一致。
- 生效方式：纯客户端改动（lib/client.js），Ctrl+Shift+R 硬刷新。
## 1.3.4 — 2026-12-01 · 修跨对话跳转到锁会话时内容闪一下（首帧漏遮）

- 现象：从别的对话点进一个已上锁的对话，新对话正文会裸露一瞬（约 100~150ms）才被遮罩盖上。
- 根因：遮罩只在全局 MutationObserver 防抖（120/150ms）回调里才挂；跨对话跳转时新会话 DOM 先挂载、正文先渲染，等 observer 防抖结束才 sync，这段窗口内容可见 = 闪一下。
- 修法：新增 requestAnimationFrame 逐帧守护（1.3.4）。每帧只做一次廉价判断——当前 active session 是否已上锁、该列是否缺少正确遮罩——只有“锁会话但没遮罩”时才在同一帧补挂 syncLockShield(false)；已有正确遮罩时完全不动（不重建、不抢焦点）。这样切到锁会话的首帧内就盖上遮罩，关掉裸露窗口。同时 observer 防抖 150→60ms 进一步缩短普通重渲染的揭示窗口。
- 生效方式：纯客户端改动（lib/client.js），Ctrl+Shift+R 硬刷新。
## 1.3.3 — 2026-12-01 · 修遮罩爆闪 / 补一键解锁本区 / 修上锁后口令框输不进

- 爆闪：全局 MutationObserver 监听 document.body 全量 childList+subtree，syncLockShield 自己 append/remove 遮罩、syncComposerShield 自己 append 输入框遮罩都会反向触发 observer → 120ms 后再次 sync → 若走到重建分支就 remove+append → 再次触发，形成反复重排的「爆闪」。修法：observer 回调逐个 MutationRecord 过滤，凡 target / addedNodes / removedNodes 落在我们自己的遮罩（.dsh-aff-lock-shield / .dsh-aff-lock-composer-shield）子树内的变化一律忽略；防抖延时 120→150ms。
- 上锁后口令输不进：同一个重排环每次重建遮罩卡片都会把刚建好的密码 input 拆掉重建，还会抢焦点（activeElement 被反复改写），所以连字都打不进去；热重载把 observer/状态重置后又「好了」。修法：syncLockShield 若已挂着同 session 的遮罩就完全不动它（既不重建也不抢焦点）；只有首次创建时才 focus 一次，且若用户当前正聚焦别的可编辑元素则不抢；syncComposerShield 仅在 seat 内没有自己的遮罩时才创建，不再无条件 remove+append。
- 一键解锁本区：菜单原本只有「一键上锁本区」。新增「一键解锁本区」（同一工作区「…」菜单第二项，order 250，图标复用锁形）：取该区所有「已上锁且不在租约中」的会话，用同一口令批量 /unlock，解锁后可见（到时自动重新上锁）。新增 bulkLockedSessionsInWorkspace / openBulkUnlock。
- 生效方式：纯客户端改动（lib/client.js），Ctrl+Shift+R 硬刷新。
## 1.3.2 — 2026-12-01 · 给「一键上锁本区」菜单项加图标

- 1.3.1 菜单项无图标（其它项都有，光秃秃）。注册 contextMenu.icon key `aff.bulk-lock` → 复用 LockGlyph 锁形图标，菜单项 icon 指向它。
- 生效方式：纯客户端改动，Ctrl+Shift+R 硬刷新。
## 1.3.1 — 2026-12-01 · 「一键上锁本区」改放进工作区「…」菜单（修按钮重叠）

- 反馈：1.3.0 的「本区锁」小按钮把工作区标题行右侧的「…」更多按钮压住了。
- 修法：不再用 DOM 注入按钮，改用官方 `ctx.contextMenus.register({target:'workspace'})` 在**工作区「…」菜单里**加一项「一键上锁本区」（order 250，位于重命名与删除之间）。点击即用同一口令锁住该区全部未上锁对话。
- inject 增加 `contextMenus` 服务。DOM 注入逻辑置为 no-op（保留 openBulkLock/bulkSessionsInWorkspace）。
- 生效方式：纯客户端改动 + inject 变更，Ctrl+Shift+R 硬刷新。
## 1.3.0 — 2026-12-01 · 新增「一键批量上锁本工作区」

- 每个工作区分组标题行右侧新增「本区锁」按钮（hover 显现），点它用**同一个口令**把该工作区下所有**未上锁**的对话一次锁上；已上锁的自动跳过。
- 复用现有 /lock 单会话接口逐个上锁，无需后端新接口；口令只存加盐哈希。
- 实现：DOM 增强把按钮注入 div[role=treeitem][data-row-key^="workspace:"]，workspaceId 即 row-key 的 key（官方 buildGroup 已确认 group.key===workspaceId）；按钮点击按 workspaces.list 快照取该区未上锁 sessionIds，走 openLockPrompt(kind:'set') 输一次口令批量上锁。
- 生效方式：纯客户端改动（lib/client.js），Ctrl+Shift+R 硬刷新。
## 1.2.4 — 2026-12-01 · 重新设计：解锁中 / 彻底解除 拆成两个动作，消除「已解锁却还要输入口令」的矛盾

- 反馈：已解锁（租约有效）的对话，右键菜单显示「解除对话锁（已解锁）」却点进去又要求输入口令，语义打架——用户以为"已解锁了为啥还要解"。
- 症结：原菜单只有「上锁 / 解除」两态，把「收回临时解锁（relock）」和「永久删除锁（remove，需口令）」混成一个动作。
- 新设计（按三态渲染不同菜单）：
  · 无锁 → 单行「上锁对话」（设口令）
  · 锁着未解锁 → 单行「解除对话锁」（需口令，彻底删除）
  · 已解锁中 → **两行**：「重新上锁」（免口令，走 /relock 收回，立刻回到上锁状态）＋「彻底解除对话锁」（需口令，永久删锁）
- 生效方式：纯客户端改动（lib/client.js），Ctrl+Shift+R 硬刷新。
## 1.2.3 — 2026-12-01 · 修复：解锁后会话右键菜单仍显示「解除对话锁」不反映已解锁

- 原因：LockMenuItem 里 `useLockState()` 只用来订阅变化，label 却拿 `isLocked()`（只判断"有没有锁记录"）→ 解锁租约在有效期内时，锁记录还在，菜单永远显示「解除对话锁」，看不出"其实已经解锁了"。
- 修复：改用 useLockState 的三态（null / locked / leased）。leased（解锁租约有效）时菜单显示「**解除对话锁（已解锁）**」，locked（锁着未解锁）显示「解除对话锁」，无锁显示「上锁对话」。菜单项每当锁状态变化（解锁/租约到期/上锁/解除）都会即时重渲染。
- 生效方式：纯客户端改动（lib/client.js），Ctrl+Shift+R 硬刷新。
## 1.2.2 — 2026-12-01 · 🔴 修复：遮罩层压住右键菜单

- 🔴 遮罩（.dsh-aff-lock-shield / .dsh-aff-lock-composer-shield）原 z-index=2147482000，把会话右键菜单（置顶/重命名/解除对话锁…）整块盖住，点了被遮。已降到 **z-index:10**——仅高于对话列内自身内容（chat 正文、composer z:9、markdown 提示条等），但在对话列自己的层叠上下文内比较；右键菜单是 body 末尾的 portal（z-index:auto），DOM 更靠后，天然浮在遮罩之上，可正常打开。
- 依据：官方 ui-conversation 源码 `.composerSeat{z-index:9}`、`.turnRail{z-index:7}`、`.markdownBanner{z-index:6}`，故遮罩取 10 恰能全部盖住；官方 MenuSurface portal 到 body 且无 z-index，靠文档顺序置顶。
- 生效方式：纯客户端改动（lib/client.js），Ctrl+Shift+R 硬刷新。
## 1.2.1 — 2026-12-01 · 🔴 安全修复：对外提示不再泄露解锁词「解锁」

- 🔴 严重安全问题：上锁/解锁弹窗、遮罩卡片、设置页说明里都直接写了「输入解锁词『解锁』即可」，等于把后门明文告诉任何一个打开界面的人，锁形同虚设。已全部改为中性文案（「输入口令」「该对话已上锁」「向设置该锁的人确认口令」），对外任何可见位置都不再出现解锁词。
- 解锁词逻辑本身不变：仍存 scrypt 哈希，只在服务端校验；解锁成功后给操作者本人的 toast 仍显示「已用解锁词解锁」（此时已解锁，不构成泄露）。
- 生效方式：纯客户端改动（lib/client.js），Ctrl+Shift+R 硬刷新。
## 1.2.0 — 2026-12-01 · 解锁后侧栏回位 + 上锁弹窗只盖对话区 + 撤回诊断

- 🔴 解锁后侧边栏仍显示上锁：之前侧栏锁图标只在「锁数据变化」时才重渲染，租约（解锁窗口）到点/手动解锁都不触发。新增 5 秒全局锁时钟 `onLockTick`，所有锁相关组件（侧栏锁图标、遮罩）都订阅它；且解锁成功时立刻广播一次 `makeLockTick()`，侧栏立刻从「上锁」变回「临时解锁中」。
- 🔴 解锁后 composer 遮罩不撤：解锁成功时立刻 `syncComposerShield(false)`，不等 15s tick。
- 🔴 上锁弹窗（设置口令）整页变灰挡住整个界面：改为只盖「右侧对话列」，左边界量取 `[data-conversation-session]` 实测左缘写入 CSS 变量，背景轻透明，与解锁遮罩观感一致，侧边栏和对话区都可见。
- 🔧 撤回报 `invalid turn`：新增宿主侧诊断（返回体带 `got` / `typeof`）+ 客户端 `resolveHumanTurn` 增加按 `data-chat-flow-key` 精确匹配的兜底，并把实际发送的 turn 记进错误对象，便于下次复现时定位。
- 生效方式：lib/client.js + lib/index.js 均有改动 → 彻底退出客户端再启动（宿主 index.js 有改动）。
## 1.1.9 — 2026-12-01 · 遮罩补盖输入框 + 眼睛/提交按钮修复

- 🔴 输入框仍可打字：composer（输入框）在对话正文列之外的独立列，之前只遮了正文。新增一层 composer 遮罩（定位 `[data-composer-seat]` 或 `[data-composer-dock]`，绝对铺满），并在锁定时装捕获期 keydown/paste/drop 拦截器兜底，被锁会话彻底无法输入。
- 🔴 眼睛按钮「显/隐口令」不生效：遮罩卡片原先在捕获期 `stopPropagation()` 吞掉了卡片内按钮的点击。改为只在点击落在卡片**外部**时拦截，卡片内控件正常响应；眼睛/提交改用 `pointerdown` 绑定并各自 `stopPropagation`。
- 🔴 输完口令无法确定/回车没反应：`shell.overlay` 上锁对话框（LockPrompt）的根遮罩 z-index 抬到 2147483000，且卡片容器拦截 onClick/onPointerDown 冒泡，确保点「确定」和回车都能落到按钮本身，不再被下层遮罩吃掉。
- 生效方式：纯客户端改动（lib/client.js），Ctrl+Shift+R 硬刷新生效。
## 1.1.8 — 2026-12-01 · 遮罩盖满整个对话主区 + 修复撤回「invalid turn: 0」

- 🔴 遮罩范围重做：改为盖满右侧「整块对话主区」（从对话标签栏下方到底部输入框的整块长方区），用官方稳定锚点 `[data-conversation-session]`（备选 `[data-conversation-content]` / `[data-chat-flow]`）定位，绝对定位铺满；左侧边栏、会话列表、其它对话完全不动。
- 🔴 修复撤回报「操作失败: invalid turn: 0」：新版官方把 `data-chat-turn` 挂在消息外层 flowItem，动作行 `div[data-clock=start]` 拿到的是自身（无该属性 → Number(null)=0），宿主只认 turn>=1 直接拒。新增 `resolveHumanTurn()` 三级兜底：最近带 turn 的祖先 → 动作行自身 → 按动作行 DOM 顺序推断 turn，保证发出去的 turn 一定 >= 1。
- 生效方式：纯客户端改动（lib/client.js），Ctrl+Shift+R 硬刷新生效。
## 1.1.7 — 2026-12-01 · 密码输入框加「眼睛」图标，可显示/隐藏明文

- 上锁口令输入框（遮罩卡片 + 上锁弹窗）右侧新增「眼睛」图标：点一下把 ··· 显示成明文，便于确认自己到底输的是什么（口令框打错字肉眼看不出来）；再点一下变回圆点。
- 弹窗里「设置口令」与「再输一次口令」两个框共用同一个显示开关；图标走 `--dsw-alias-*` 令牌，深/浅主题都适配。
- 生效方式：纯客户端改动（lib/client.js），Ctrl+Shift+R 硬刷新生效。
## 1.1.6 — 2026-12-01 · 补 lock-store 数据根遗漏（上锁不遮挡的真根因）

- 🔴 真根因：`lib/lock-store.js` 里还有一处 `join(homedir(), '.dsh', ...)` 没跟 1.1.4 一起改成 profile 反推，导致**锁记录被写进 `.dsh` 错根，而宿主（读 `.dsh-official`）那份 locks.json 不存在** → `/lock-list` 返回空 → 客户端以为没锁 → 上锁提示成功但对话内容不遮挡、还能继续输入。1.1.4 只改了 `lib/index.js` 的 7 处，漏了这个独立文件。
- 修：`lock-store.js` 同样改用 profile-walk 反推 `dshHome()`（与 index.js 的 dshContext 同口径），锁文件与收藏同根同源；回退顺序 profile-walk → `DSH_HOME` → `~/.dsh`。
- 配套：已把误落 `.dsh` 的那条锁记录迁移回 `.dsh-official`（保留原 hash/salt，无需重设口令）。
- 生效方式：宿主端改动（lib/lock-store.js），需**彻底退出 DSH 客户端再启动**。
## 1.1.5 — 2026-12-01 · 遮罩只覆盖对话内容区 + 必须手动输入解锁词

- 🔴 修遮罩范围：原来遮罩挂到对话列的父元素并 `position:absolute;inset:0`，把侧边栏、会话列表、标题栏、底部输入框/停靠区一起盖住，且会误伤其它对话。现改为**挂在对话列内部**（`position:relative`，撑满内容列），只覆盖这块对话内容——侧边栏、其它会话、标题栏、底部输入框停靠区照常可见可用，不影响任何其它对话。
- 遮罩底部新增常驻锁条：「该对话已上锁 · 输入的对话内容已被隐藏，输入框已锁住」，明确提示该对话的输入框已被锁住、内容不再显示。
- 🔴 去掉「用解锁词跳过」一键按钮（你指出：点一下就解锁，等于没上锁）。现在忘记口令必须在输入框**手动输入**解锁词「解锁」才会解锁；口令与解锁词仍走宿主校验，不通过不放行。
- 生效方式：纯客户端改动（lib/client.js），Ctrl+Shift+R 硬刷新生效。
## 1.1.4 — 2026-12-01 · 数据根定位改为「以当前 profile 反推」（多客户端兼容）

- 🔴 修「换个客户端/换数据根后收藏、撤回记录、会话定位读错地方」的根因：旧实现用 `join(homedir(), '.dsh', ...)` 硬编码回退，在官方桌面版（数据根是 `.dsh-official`，由 profile 目录而非 DSH_HOME 决定）里会读到错误的目录，导致会话与收藏「找不到」、撤回/编辑等依赖会话定位的功能失效。
- 新实现 `dshContext`：从本文件 `import.meta.url` 向上找最近的 `profiles` 目录，其父即**当前运行客户端真实使用的 home**；所有数据根（favorites / sessions / projcache / workspace.json / schedule.json / file-history）统一走它。回退顺序：profile-walk（首选）→ `DSH_HOME` 环境变量 → `~/.dsh`（仅异常打包布局）。
- 通用性：官方 desktop、NEXT、任意社区 fork、同机多客户端共存、单机多 profile —— 每一种情形插件都在「它自己被装在哪、跟着哪个 profile 跑」的那个 home 里读写，各读各的、互不串。经 4 类布局模拟验证（官方 / NEXT / 社区版A / 社区版多profile）全部解析到各自 home。
- 新增启动自证日志：`<name>: data-root resolved via <source> → <home> (profile <profileDir>)`，任何客户端首次启动即可在日志里确认它用的是哪条来源、哪个 home，杜绝再出现「悄悄读错目录」。
- 生效方式：宿主端改动（lib/index.js），需**彻底退出 DSH 客户端再启动**。
## 1.1.1 — 2026-12-01 · 锁界面修复（按钮 / 主题 / 中文解锁词）

- 修「确定」按钮看不见：主按钮原来用 --dsw-alias-brand-primary + #fff，浅色主题下该令牌解析成很浅的底色 → 白底白字。改用宿主主按钮的配对令牌 --dsw-alias-button-primary-fill + --dsw-alias-label-primary-foreground（与插件自己第 8765–8766 行的主按钮同一套），深浅主题都可读；补 hover/disabled 态。
- 修中文「解锁」输不进去：中文输入法组词期间会以 key === "Process" / keyCode 229 发 keydown，此刻读值只拿到半个字符，导致解锁词永远对不上。新增 lockImeBind()：监听 compositionstart / compositionend，组词中不提交；遮罩解锁框与设置弹窗的输入框都接上，onCompositionEnd 后再回读完整值。Enter 只在非组词状态提交。
- 影响面：纯客户端（lib/client.js），生效方式是 Ctrl+Shift+R 硬刷新。
## 1.1.0 — 2026-12-01 · 对话上锁（隐私屏）

- 需求口径（用户原话）：「防止领导或者外人看我的对话内容正在干什么，保护个人隐私空间，仅针对于对话上锁」；备用机制「当记不住密码的时候输入一段话就可以解锁，比如解锁二字」。
- 新增「给对话上锁」：会话行「⋯」菜单 →「给对话上锁…」，设置口令（≥4 位，可留一句提示语）。上锁后：
  - 会话行标题前出现小锁；
  - 打开该对话只看到不透明锁面板（🔒 该对话已上锁），输入口令才能看到内容；
  - 会话菜单项变为「解除对话锁」（解除需口令或解锁词）。
- 备用解锁词：忘记口令时在锁面板输入「解锁」二字即可进入（`RECOVERY_WORD`）。**口令与解锁词都只存 scrypt 加盐哈希**（N=16384,r=8,p=1,keylen=32，随机 16 字节盐），磁盘上不存在任何明文；HTTP 响应只回「哪些会话上锁了 + 租约到期时间」，绝不回哈希或盐。
- 租约：解锁后默认 30 分钟内不再要求输入（到点自动重新上锁）；设置页「对话上锁」卡片可改时长，填 0 = 每次打开都要重新输；卡片里还能看已上锁清单、一键「立即重新上锁」或「解除」。
- 实现要点（为什么不 fork 官方聊天）：遮罩是挂在官方聊天列（`[data-chat-flow]`）父节点上的**不透明覆盖层**，由 MutationObserver + 15s 轮询维护；官方 ChatView 一行没改。代价写在代码注释里 —— 这是**隐私屏不是密码学保护**：转录文本仍留在 DOM 里，磁盘上的 `session.v4.jsonl.zstd` 也没动，本机有终端的人照样能读文件（与操作系统锁屏同级威胁模型，正是用户要防的「外人在旁边看屏幕」）。
- 宿主新增 6 条只读/写限额路由（全部 loopback-only，与插件其余路由同一道闸）：`GET /lock-list`、`POST /lock`、`POST /unlock`、`POST /lock-remove`、`POST /relock`、`POST /lock-lease-minutes`；`/status` 附带 `locks` 与 `lockLeaseMinutes`。
- 新文件 `lib/lock-store.js`（`files` 的 `lib/*.js` 已覆盖）。
- 生效方式：宿主端路由与新文件需**彻底退出 DSH 客户端再启动**；客户端界面部分 `Ctrl+Shift+R` 硬刷新即可。

## 1.0.3 — 2026-11-26

- perf: 定时归档 tick（60s，SCHED_HIDE_TICK_MS）与编辑器挂载看门狗（300ms，仅编辑器打开期存活）回调开头加 document.hidden 门控；窗口隐藏时不触发 DOM 检查。理由 = 后台时 DOM 检查无意义，纯占渲染主线程。

# Changelog

All notable changes to this project are documented here.
The format loosely follows [Keep a Changelog](https://keepachangelog.com/);
this project uses [Semantic Versioning](https://semver.org/).


## 1.0.2 (2026-11-24) — 首轮撤回可用；删除/撤回后回到空白新对话页并保留预设

- 用户口径：「撤回首轮可以达到我想要的效果」「删除对话后要有新对话」「预设要是撤回前的预设，撤回的首轮内容放在输入框里」。
- 根因 1（首轮撤回点了没反应，硬证据）：第 1 轮的 `beforeSeq` 指向**日志头部元事件**（如 `agent/inbox/spliced@4`），而 `rewindSession` 的防误删检查要求 `surface.nodes` 中存在 `seq <= beforeSeq` 的节点——实测 surface 首个节点是 `system/message@7`，于是必然命中 `409 stale-boundary`，撤回请求全程无效。表现为「点确认后界面纹丝不动且无任何提示」。
  - 改法：首轮把 boundary 传 `null`（宿主归一成 `-1`，即「第一个事件之前」，正是 `rewindSession` 注释里给首轮用的值），`keepSeq` 同步用 `-1`。`doUndoTurn` 与 `doDeleteMessage` 两处同改。
- 根因 2（首轮判据永假）：原判据 `info.beforeSeq === null` 只在 `index === 0` 时成立，实测第 1 轮 `beforeSeq` 是 4/5 这类数字 → 首轮分支从未执行，界面永远显示「撤销此轮」。改为 `Number(info.turn) === 1`。
- 根因 3（删除后不跳新对话）：原代码在删除**成功后**才调 `isActiveSession()` / `activeSessionId()`，而宿主此时已释放该会话的 `retainedBy.mainView` 引用，判断必为 false → 跳转分支从未进入。改为**请求发出前**先记录 `wasActive` / `activeBefore`。
- 根因 4（导航被顶掉）：`startSession()` 内部 `connectBlank → replaceMain` 是异步的，而 `layout.beginNavigation()` 实现为「新导航中止旧导航」，`openWorkspaceSession` 在 `if (navigation.aborted) return` 处直接放弃。删除路径原先把导航排在 `refreshSidebarRows()` 之前 → 被侧栏重建冲掉。改为导航排在刷新**之后**；撤回路径延后 400ms 让宿主写完 rewind marker。
- 根因 5（静默失败）：`fail()` 只给按钮加红框并写 `title`（需悬停才可见），撤回失败时界面毫无反馈。改为每次失败**必弹 toast** 并给出错误原文。
- 新增能力：
  - **预设继承**：新增/复用 `affAgentPresetOf()` 读取 `byId[id].projectionValues.agentPreset`，导航改走官方写法 `uiWorkspace.startSession(undefined, { clearPreviousDraft: false, agentPreset })`（与 `ui-agent-preset` 一致），删除与撤回两条路径都先记预设再跳转。
  - **预填回读校验**：`prefillDraft()` 原调用 `shell.setDraft(text)` 后直接 `return true`，而宿主 `SessionInputShell.setDraft` 开头有 `frozen(this.snapshot.phase)`，输入框未就绪时静默无效。改为写入后回读 `snapshot` / `draftSnapshot` 校验，未落进去则继续轮询重试。
  - **撤回后预填到新会话**：首轮撤回不再把文本预填回即将被晾在一边的旧会话，改由 `prefillDraftAfterNavigation(text, excludeSessionId)` 轮询等到新会话挂上主视图后再填入，排除旧会话 id 避免白填。
- 验证（本机官方版实测）：`node --check lib/client.js` exit 0；实装与源码 sha256 同为 `C39F84A5…`（480837 字节），前 3 字节 `77 69 6E` 无 BOM；`dsh_identity_check` 报 **R2 = PASS**（客户端主进程 18:19:17 启动晚于文件 18:17:53）；用户实测「首轮撤回 + 删除跳新对话 + 预设保留 + 输入框回填」全部通过。
- 生效：仅 `lib/client.js`（客户端 bundle）改动 → **Ctrl+Shift+R 硬刷新**；宿主侧 `lib/index.js` 本版零改动。

## 1.0.1 (2026-11-23) — 来源署名：把已并入的初版实现正式记到作者名下

- 用户口径：「加上这个人得贡献，然后找好他贡献得位置以及采纳得哪些」「落到仓库然后开发者贡献者弄上他怎么实现」。
- 事实边界（用户 2026-11-23 亲自纠正，已在 CREDITS.md 固化）：① 侧栏永久删除与批量删除是本插件原创，0.24.4（2026-10-19）已有六道护栏，早于任何外部并入；② 用户消息「编辑重发 / 撤销整轮」与 ③「AI 改文件自动快照 + 回滚」的**初版实现**来自 MX 的 `dsh-session-manager` v1.0.0，于 0.25.0（2026-10-29）并入。MX 没有把该包发布到 GitHub（其 GitHub 账号无 DSH 相关仓库），该 v1.0.0 为私下提供的安装包。
- 改法（全部为文档与元数据，运行代码零改动）：
  - 新增 `CREDITS.md`：原创边界表、「他是怎么实现的」三条机制说明（DOM 注入三按钮 / `/api/session-turn-info` + fork 截断子会话 + `promptChild` 重发 / `tool/call` 前抢存 + sha256 内容寻址 + manifest 记账 + 日志反推兜底）、逐函数采纳落点表（含结构相似度）、已被 0.39.0 重写的部分、未采纳的部分、并入后 9 / 32 个版本的迭代账。
  - `README.md` / `README.zh.md`：许可节前新增致谢节（`## Acknowledgements` / `## 致谢`），点明初版来源与已在 0.39.0 重写，并致谢社区 issue 贡献者 @ripley-xl、@cyt7732。
  - `package.json`：`files` 增加 `CREDITS.md`（现 13 项）；新增 `contributors` 字段记入 MX。
  - `lib/index.js`：`recordToolCall()`、`restoreFilesBefore()` 的 JSDoc 各加 Provenance 段；`lib/client.js`：`injectTurnActions` 注释头加出处说明。仅注释，不改变逻辑。
- 验证：`node --check lib/index.js` / `lib/client.js` 均 exit 0；`package.json` JSON 解析通过（version=1.0.1，files 13 项含 CREDITS.md）；改动文件前 3 字节无 BOM；`npm pack --dry-run` 确认 CREDITS.md 已进包。
- 生效：本版不含运行代码变更，故无需重启或硬刷新；若同时更新了源码目录的 `lib/*.js` 注释，宿主侧彻底退出 DSH 再启动即可（注释对行为无影响）。

## 1.0.0 (2026-11-18) — 正式版里程碑：功能完善，三端版本统一

- 用户口径：「功能比较完善了」，把三个发布端的版本号统一为 1.0.0，作为正式版里程碑。
- 改法：唯一版本源 `package.json` 的 `version` 从 `0.44.1` 跳到 `1.0.0`；宿主启动日志的 `PKG_VERSION` 与 npm/GitHub tag/Release 均从该字段派生，无其它硬编码版本号。功能内容承接 0.44.1（五段精简交接书 + 预设继承/下拉 + 批量取消收藏 + 大小分档 + 快照三档口径），本版不新增功能。
- 同步：GitHub tag `v1.0.0` + Release、npm `1.0.0`、插件市场条目描述三处统一；发布前已更新 README 中英 / locale 中英 / package.json description 的功能口径并通过功能描述一致性核验。
- 验证：`node --check` 通过；`package.json` version=1.0.0；四方描述核验全绿、三方一致性（GitHub/npm/市场）发布后复核。
- 生效：本次仅为版本号与文档口径变更；功能代码见 0.43.x~0.44.1 各节，生效方式按对应条目（宿主 `lib/index.js` 彻底退出 DSH 再启动，客户端 `lib/client.js` Ctrl+Shift+R 硬刷新）。


## 0.44.1 (2026-11-18) — 「新窗口继续对话」预设智慧体：默认继承，取消勾选可选全部预设

- 用户口径：新对话默认继承原对话的智慧体，但如果不勾选继承，要有一个「所有预设」的可选列表供挑选，而不是简单不带预设。
- 根因：旧版对话框只有一个「继承原对话预设」勾选框（`client.js` 的 `continueInNewWindow`），取消勾选就把 `agentPreset` 置空，没有挑选入口；且客户端 realm 拿不到宿主专属的 `agentPresets` 服务，无法自行列出全部预设。
- 改法：
  - 宿主新增只读路由 `POST /agent-presets`（`lib/index.js`），`ctx.get('agentPresets').list()` 拉取并归一化成 `[{id,name}]`；字段嗅探兼容 `id/key/presetId/name` 与 `title/label/name`，去重跳过脏数据，服务缺失降级为空列表不报错。
  - 客户端 `continueInNewWindow` 并行拉交接书 + 预设列表（预设列表 best-effort，失败不阻断）；对话框 state 增加 `presets`（选项 + 默认项），默认项仅在原预设确实出现在列表中时才预选，避免 select value 落空。
  - `SessionDeleteDialog` 增加受控 `<select>`：勾选继承时隐藏，取消勾选立即显示，含「（不指定预设）」空项 + 全部预设；样式走 `--dsw-alias-*` 令牌、不拐行。
  - `confirm()` 向 `onConfirm` 多传第三个参数 `chosenPreset`；勾选继承→原预设，取消勾选→下拉选中值（空=不指定），塞进 `sessions.create(payload).agentPreset`。其余调用 `seSetDialog` 的对话框无 `presets` 字段，传 `undefined` 向后兼容。
- 验证：`node --check` 两文件 exit 0；字段嗅探脚本 6 组用例全 PASS（数组 / `presets` / `items` / 去重 / 脏数据 / 空）。运行时预设列表需宿主重启后由真实 `agentPresets.list()` 填充。
- 生效：`lib/index.js`（宿主）需**彻底退出 DSH 客户端再启动**；`lib/client.js`（客户端 bundle）需 **Ctrl+Shift+R 硬刷新**。


## 0.44.0 (2026-11-18) — 「新窗口继续对话」交接书精简：从流水账改成五段重点

- 用户口径：减少新对话上下文注入，但必须延续上个对话 —— 只要「当前目的 + 完整 todo 进度 + 最新产物进度 + 产物/日志路径」，旧产物不必读内容、知道路径即可。
- 根因：旧版把每条用户消息 clip 600 字后**全量逐条列出**（实测最大会话 69 条 = 3819 字），再贴最后一段助手原文 2000 字（1860 字）—— 6561 字交接书里约 87% 是无价值流水账；预算 24000 字根本没触发，问题不是过长被截断，而是塞太多。
- 改法（`lib/index.js` 的 `sessionDigest`）：
  - 时间线默认只保留最近 10 条，更早的整段丢掉（全文见转录文件，可按需 `session_event_read`）；单条 clip 600→240。
  - **当前目的**：从最近用户消息里挑有实质内容的最近 2 条，跳过「继续/好的/嗯…」纯催促短句（否则会得到「继续 / 继续 / 继续」）；全是催促则退回 todo 未完成项。彻底完成的历史目标不进这里。
  - **任务进度**：完整 todo 全列，但拆成「还没做完，接着做这些」（未完成的排前）+「已完成，别重做，仅留档」（完成的压到 120 字），一眼看清哪些没做。
  - **最新产物进度**：从最近 3 段助手文本浓缩，并把换行/表格/代码块压成单行摘要（否则一段 Markdown 散成几十行又变流水账）。
  - **产物/日志路径**：正则从用户消息 + 助手文本抽 Windows/UNC 绝对路径，负向后顾排除把 `https://` 里的 `s:/` 误判成盘符；去重后列最近 30 条，只列路径不读旧产物内容。
  - 「你现在要做的」5 条套话压成 2 条；交接书硬预算 24000→9000 字（仅极端兜底）。
- 实测（真实会话、独立加载宿主模块跑 `sessionDigest`）：最大会话 6561→**3604 字**（-45%），本会话 1676→**2160 字**（信息更全、仍很短）；五段齐全、URL 泄漏 0、目的不再「继续/继续」、进度段已单行化。
- 返回对象字段全部保持兼容（`title/turns/todoSummary/teamSummary/userMessageCount/toolCallCount/agentPreset/prompt` 等），客户端 `continueInNewWindow` 无需改动。
- 生效：`lib/index.js`（宿主半场），**彻底退出 DSH 客户端再启动**（宿主 Node 进程无热重载）。

## 0.43.5 (2026-11-18) — 取消收藏后超时归档对话自动勾选

- 「删除归档对话（永久）」卡开启「统计时自动勾选超时归档对话」后，取消收藏让对话进入归档清单时，新行现在会**自动勾选**，无需再手动关开一次开关。
- 根因：候选行 `rows` 从 props 实时派生，但勾选状态 `chosen` 只在 toggle 开关时重算，数据变化（取消收藏 / 删除完成刷新）不触发重勾。
- 改法：用一个只编码「哪些行满足超时判据」（autoSelect + hours + 命中行 id 排序）的签名做闸门，`useEffect` 仅在签名变化时重勾。手动取消某一行不改签名、不会被勾回；纯内存 O(n) 计算，不扫盘、不联网，刷新即时不卡。
- 生效：`lib/client.js`（客户端 bundle），Ctrl+Shift+R 硬刷新。

## 0.43.4 (2026-11-18) — 收藏大小筛选档位细分

- 「全部大小」下拉由 `<1 MB / 1–50 MB / 50–500 MB / >500 MB` 改为用户口径的 **`<1 MB / 1–5 MB / 5–10 MB / 10–20 MB / >20 MB`**。
- 边界统一为左开右闭，分界值归较小档，档位之间不重叠、不漏档；无法量取大小的行（`bytes=null`）仍一律排除。
- 复用现有的「全选 N 条」+「删除所选快照」/「取消所选收藏」流程，不新增按钮。

## 0.43.3 (2026-11-18) — 收藏清理：批量取消收藏 + 0 B 口径说明

### 新增「取消所选收藏（N）」
- 收藏清单批量条新增一键取消收藏：勾选多条后确认，逐条 POST `/favorite` 移除收藏标记，完成后统一刷新；对话本体与磁盘文件都不动，之后仍可重新收藏。
- 逐条直发 `/favorite` 而非复用 `toggleFavorite`：后者读全局 `favSet` 快照，连发会互相覆盖。

### 「删除快照 0 B」不再是黑箱
- 旧文案把「接口调用成功」一律显示成「成功」，于是没有 `history-file` 的收藏也计入成功，出现「成功 119/119 · 释放 0 B」。
- 现在分开统计：`已清快照 M 条` / `无快照可清 K 条` / `失败 F 条`；0 B 时明确提示「这些收藏没有可删的历史快照；『共占』是整会话目录，删快照不会释放它」。
- 「共占 X」文案补上「非可删快照」，与快照卡的快照字节区分。
- 生效：`lib/client.js`（客户端 bundle）由 dsh-client-hmr 自动热替换；若界面未刷新，按用户口径 Ctrl+Shift+R 硬刷新。

## 0.43.2 (2026-11-16)

### 图标配色：写死品牌色，深色主题下不再看不清

- 根因：原 `icon.svg` 用 `stroke="currentColor"`，而 DSH 以 `<img>` / CSS `background-image`（data-URI）方式渲染插件图标，SVG 作为独立文档时 `currentColor` 取初始值黑色 —— 深色主题深底上几乎不可见。
- 改法：`currentColor` → 写死品牌色 `#F2A93B`；几何、`viewBox`、线宽一律不变；浅色（#F2F3F5）与深色（#212227）两种底色实测均清晰。
## 0.43.1

- **界面重排**：「删除收藏垃圾文件」原先嵌在筛选行里，和「只看有快照的」抢同一行，把行高撑出大片空白、按钮还会拐行。现在改为整宽独立一行卡片，类别改成横向 chip（每类「名称 数量 · 体积」），按钮统一 whiteSpace:nowrap，窄到 320px 也不折行。
- 精简文案：「删除收藏垃圾文件」→「🗑 垃圾文件」+「扫描」+「删除所选（N）」，未扫描时只显示「未扫描」，不再占一整行提示。

## 0.43.0

- **新增「删除收藏垃圾文件」**（收藏清理 → 收藏清单）：先扫描再按类勾选删除。五类判据写死在宿主 lib/junk-scan.js 的 JUNK_CATEGORIES —— 临时/日志/备份文件、测试残留目录（.probe-home 等）、空目录、未压缩正文残留（同目录已有 .zstd 的旧 session.v*.jsonl）、历史快照（默认不勾）。
- 删除只认**类别名**：宿主按类别重新扫一遍再删，客户端发不了任意路径；一律送 Windows 回收站（可恢复），session.v*.jsonl.zstd 对话本体永不入选。
- 新增宿主路由 GET /junk-scan、POST /junk-delete（{keys, confirm, dryRun}）；dryRun 返回「将删」清单，便于先核对。

## 0.42.7 — billion-context（ACP）垃圾缓存清理

- 「缓存与未分组」新增 **billion-context 缓存** 卡片：只读扫描 → 试算 → 清理到 Windows 回收站，带实时进度。清的是上下文压缩插件自己的缓存，**不是对话本体**。
- 分四类对待：`retrieve/img/<id>` 检索图片缓存（随用随重建，按「保留天数」判定，默认 0 天 = 全部可清）、`*.log.old` / `*.log.N` 日志轮转（直接可清）、`overview-cache*.json` 与 `models-dev.json` 等可重建缓存（需勾选「同时清理可重建缓存」）、其余 `instances/` `writers/` `prefix-affinity.json` 等状态文件**一律保留**。
- 扫描范围五处：`~/.local/state/billion-context`、`~/.cache/billion-context`、`~/.dsh/storages/dsh-context`、`%LOCALAPPDATA%\billion-context`、`%APPDATA%\billion-context`（不存在的跳过）。
- 本机实测：共 101.7 MB / 79 项；保留 0 天并勾选可重建时 63 项、94.1 MB 可清（检索图片 71.9 MB、日志 10.5 MB、概览缓存 6.1 MB）；保留 7 天时只清日志 10.5 MB。
- 新增宿主路由 `GET|POST /billion-cache-diagnose` 与 `POST /billion-cache-clean`（试算默认开，`confirm:true` 才真删；与孤儿缓存共用同一把清理锁与任务轮询）。

## 0.42.6

- 批量删快照的状态文字改为「成功 N / 失败 M」，不再把「尝试过」写成「删了」；失败时带出首个原因，遇到 `no route for POST /snapshot-forget`（宿主还是旧版本）会直接提示「彻底退出 DSH 再启动」。
- 收藏清单的「共占 …」在 `/favorite-facts` 还没返回时显示「统计中…（正在量快照目录）」，不再把「尚未统计」显示成「共占 0 B」——那是两件事，0 B 会让人误以为快照被删光了。

## 0.42.5

- 收藏清单支持**批量删除快照**：每行新增勾选框，工具条上是「全选当前 N 条 / 清空勾选 / 删除所选快照（N）」；执行时逐条删除并显示「已删 x / y · 释放 …」与进度条，完成后自动刷新各行占用。只删各自的 `<session>/history-file/` 历史快照，对话本体与磁盘文件全部保留，目录进 Windows 回收站可恢复。
- 宿主 `POST /snapshot-forget` 支持 `sessionIds` 数组（单次上限 500 条，逐条顺序执行并汇总 `deletedCount / bytesFreed / failed / results`），单条 `sessionId` 用法保持不变；仍要求 `confirm:true`。
- 修复收藏清单筛选条里的显示错误：`共占 …（整会话目录）` 曾被拼在 React 元素对象上，界面出现「只看有快照的 [object Object] · 共占 607 MB」。现在它是同一个 span 的第二个子节点。

## 0.42.4

- 收藏清单每行新增「删快照」：只删除该收藏会话的 `<session>/history-file/` 历史快照（撤销到某一轮用的那份），对话本身与磁盘文件全部保留，目录进 Windows 回收站可恢复。为此新增宿主路由 `POST /snapshot-forget`（`{sessionId, confirm:true}`，一次一个会话，显式确认），与批量 `/snapshot-cleanup` 的「收藏一律拒绝」规则并存——那条拒绝是为防手搓请求批量抹掉收藏，本入口只服务用户在收藏行上的显式单击。
- 收藏清单尾部动作宽度 205 → 276，容纳新增按钮；无快照的行显示灰色「无快照」占位，不给出可点按钮。

## 0.42.3

- 设置页导航图标改成收纳盒 + 下箭头（归档语义）：注册 `settings.section.icon` 槽（id 必须等于分区 id `archive-favorites`），宿主不再回退通用齿轮。

## 0.42.2 (2026-11-12) — 顶部栏「刷新」左侧新增 ⟳ 检查更新

- 归档助手页头「归档助手」右侧按钮组里，在 ★ Star 与「刷新」之间新增 ⟳：查 npm 最新版 → 有新版变蓝「更新到 vX」→ 再点一键安装到 desktop profile。
- 复用技能浏览器的全局更新委托（window.__dshUpdClick），行为与其它插件一致。
- 纯客户端改动：Ctrl+Shift+R 硬刷新生效。

## 0.42.1 — 2026-11-11

> 重发说明：本版是 0.42.0 的原样重发 —— `lib/index.js` 与 `lib/client.js` 逐字节未改，只修「rc 内核被裸 semver 判成不兼容」这一件元数据事故，外加两处文档口径纠偏。

### 0.42.0 的 peer 区间只给 0.2.0 那个元组开了预发布门

`0.42.0` 的 `peerDependencies` 写的是 `>=0.1.7-rc.1 <0.2.0-0 || >=0.2.0-rc.1`。按 node-semver 的预发布规则，**一个比较符自身带预发布号时，只对同一 `major.minor.patch` 元组的预发布版放行**：`>=0.2.0-rc.1` 的元组被锁死在 `0.2.0`，所以 `0.2.1-rc.3`、`0.2.2-rc.1` 这类「下一个补丁位的 rc」全部判 false。

实测矩阵（`npm` 自带 semver，`includePrerelease` 默认 false）：

| 内核版本 | 旧区间 | 新区间 |
| --- | --- | --- |
| `0.2.1-rc.3` | false | **true** |
| `0.2.2-rc.1` | false | **true** |
| `0.2.0-rc.2` | true | true |
| `0.2.1` / `0.2.2`（稳定版） | true | true |

**注意边界，别把它写成「0.2.2 内核装不上」**：DSH 自己的兼容门禁用的是 `semver.satisfies(v, range, { includePrerelease: true })`，旧区间在那边判 true、照常放行；判 false 的是**裸 semver** 场景 —— `npm`/`pnpm` 的 peer 解析、第三方体检脚本、市场侧校验。所以本版修的是「一装就报 `unmet peer`」这类噪音与误判，不是修「插件在 0.2.2-rc.1 上跑不起来」。

修法：`package.json:56`（peerDependencies）与 `:60`（devDependencies）同步改成显式枚举每个 minor 的 rc 门：

```
>=0.1.7-rc.1 <0.2.0-0 || >=0.2.0-rc.1 <0.2.1-0 || >=0.2.1-rc.1 <0.2.2-0 || >=0.2.2-rc.1
```

**分支不会自己长出来** —— 每来一个新的 minor 预发布，就得再补一条 `>=0.2.N-rc.1`。这是消耗品，不是一次性修完的常量。同一形态的坑 `0.24.1` 已经踩过一次（那次是 `>=0.1.7-rc.1` 只匹配 `0.1.7` 元组）。

### 徽章跟着内核实装版本走

两份 README 的 DSH 徽章从 `≥ 0.2.0-rc.2` 改成 `≥ 0.2.2-rc.1`（`README.md:17` 与 `README.zh.md:13`，同一串同一位置）。内核实装版本以 `app.asar` 内 `@deepseek-ai/dsh-app-boot/package.json` 的 `version` 为准 —— 那是 DSH 自己 `getDshRuntimeVersion()` 读的那一份。`files` 白名单不需要动。

### 文档纠偏：README 顶部的功能描述停在四件事（无功能改动）

顶部那段 block quote（`README.md:3` 中文 / `:5` 英文）与代码真实行为不符，逐处对照：

| 原写法 | 实际行为 | 代码取证 |
| --- | --- | --- |
| 会话归档**连文件一起归档** | 只写注册表标记，不搬动任何文件 | `lib/index.js:3509` `registry.archiveSession(entry.id)`；`:3468` 注释「不释放磁盘字节」 |
| 列表清爽但**历史完整** | 策略文件缺失或解析失败都返回 `enabled:true`，默认就把快照账本送回收站 | `lib/index.js:390-405` 的 `readArchivePurgePolicy()`、`:3564` `cleanupSnapshotUsage(plan,{dryRun:false})`、`lib/ungrouped-guard.js:1063` `sendToRecycleBin(dir)` |
| 一键清理快照与**归档档案** | 没有「归档文件」这个对象；对应功能是「删除归档对话」 | 同上 |
| （缺项 5 条） | 收藏清单搜索/排序/筛选、一键新窗口继续对话、后台定时清理、隐藏定时任务、GitHub Star 入口 | — |

新版按 `package.json` 的 `description` 与市场条目现口径重写，保留「中文在前 English 在后」与结尾的内核句位置。**只改 `README.md:3` 与 `:5`**。

### 校验

- semver 矩阵：旧区间对 `0.2.1-rc.3` / `0.2.2-rc.1` 判 false、新区间判 true；稳定版 `0.2.1` / `0.2.2` 两区间都 true。
- 代码零改动：`git diff --stat` 只覆盖 `package.json` / `CHANGELOG.md` / `README.md` / `README.zh.md`（+ 删除的 `docs/release-notes-0.42.0.md`），`lib/*.js` 不在其中。
- 旧串 `0.2.0--rc.2` 全仓 0 命中；两份 README `bom=false`、`\uFFFD=0`。
- `npm pack --dry-run --json` entryCount = 33（包根不再混进 `README*.bak-*`）。

### 升级提示

`peerDependencies` 只在安装/升级那一刻参与解析，运行期不读 —— **已经装了 0.42.0 的机器不会自动变好**，得重装或升级到 0.42.1 才能消掉 `unmet peer` 告警。`lib/*.js` 逐字节未改，本版没有任何宿主端改动，**不需要为它重启 DSH**。徽章看效果 GitHub 刷新即可。

## 0.42.0 — 2026-11-11

> 批次说明：`0.40.1` / `0.41.x` 曾是这批改动的中间批次标记，从未单独发布；本版已把代码注释统一为 `0.42.0`（`0.40.0` 与 `0.40.x` 作为历史批次标注保留），并统一记入 `0.42.0`。

### 侧栏「隐藏定时任务」：改成 D 口径，只认那个开关

以前这个开关跟着定时任务自己的状态走：任务到点、重新投递，相关会话会自己冒回侧栏。现在换成 D 口径 —— **凡与会话相关的定时任务一律隐藏，到点也不再自动弹回**，只有手动关掉开关才恢复；关掉的那一刻全部恢复显示，不用刷新页面、也不用重启。

- 判据是数据不是猜测：宿主从 `ctx.get('schedule').catalog()` 或 `<DSH_HOME>/storages/schedule.json` 读 `target` / `involvedSessionIds`，`new_once` 与 `new` 两种投递形态的会话身份都算命中（`lib/index.js:5348` 起的 `scheduledHidesPayload`）。会话目录本身没有 `taskId` / `origin` 字段，所以「猜哪个是定时任务」这件事客户端从不做。
- 客户端只画 `hide` 这个判定、不重算时钟：已经触发过的任务不会因为「到点了」而回来（`lib/client.js:2293` 起）。
- 开关状态存 `localStorage['dsh-aff-hide-scheduled']`；CSS 只有一个闸门 `html[data-dsh-aff-sched-hide='1']`，属性的有无就是隐藏与恢复的全部逻辑，所以关掉开关是同一帧生效。
- 省电：60 秒的 tick 只在「开关开着、且当前确实藏了行」时跑，payload 最多每 5 分钟重取一次（`SCHED_HIDE_TICK_MS = 60000` / `SCHED_HIDE_REFETCH_MS = 300000`）。
- 第一次真的隐藏时提示一次：`已隐藏 N 个定时任务会话；可在 视图选项 → 隐藏定时任务 关闭。`，之后不再打扰。在 `仅显示收藏` 这类视图里计数不为 0 但其实什么都没藏，那里既不弹提示、也不消耗这一次性提示。

**视图选项里那一行**：纯中文、闹钟被划掉的图标、紧跟「单列表」。

- 文案只有一个词：`隐藏定时任务`（旧版那套「✓ 隐藏定时任务（Hide …）」的中英混排已去掉，行尾仍带勾选态）。
- 图标是一只手画的「闹钟被一道斜线划掉」的内联 SVG，不是 emoji，也不是宿主图标集里现成的一个（`lib/client.js:2550` 起画形、`2601` 起落进 DOM）。
- 位置由渲染文本定位，不靠选择器：找到 `单列表` / `Single list` 那一行（宿主中英文都可能），把我们的行插在它正下方；每次菜单重建都会重新校正，跑偏了会自己归位（`lib/client.js:2699`–`2830`）。
- 点击走捕获阶段，`preventDefault + stopPropagation`，只翻自己的状态、立刻重画与重算可见性，不触发宿主菜单那一项的默认动作。

### 四个破坏性操作共用一把锁：并发时 409 说清楚是谁在跑

快照清理、删除归档、批量归档、幽灵缓存清理改写的都是同一批会话目录：快照清理删 `<session>/history-file`，批量归档把目录挪进归档区，删除归档直接删目录，幽灵缓存删这些目录的投影缓存。让它们并行不是「更快」，而是让后到者看到 MISSING、把结果写成「一半成功一半失败」的假失败；更坏的是归档与删除交叉 —— 会话先被挪走、随后被删，列表与磁盘彻底对不上。现在四条路由共用一个模块级布尔，谁进门谁置位、谁跑完谁复位（`lib/index.js:3263` 起；锁变量 `let snapshotCleanupRunning` 在 `3181`）。

- 冲突一律 409，正文是中文「已有清理任务在运行，请等待它完成后再试。」，机器可读字段 `code: 'already-running'`，`detail` 指向**正在跑的那个 job 的 phase**（`activeJobPhase()`，找不到时退化成 `cleanup`；`lib/index.js:3273`、`3296`）。
- 被拒绝的请求也会把自己这条 jobId 登记成 `state:'error'`：否则前端拿着 jobId 去轮询，快照里查不到就空转到超时，最后报「宿主未提供进度接口」—— 那是个假错误，责任在宿主侧。
- 锁在 busy 检查通过后**立刻**置位，不留 check→set 窗口；后台定时清理不计入这把锁。
- 永久删除仍然是三条件全显式（`permanent:true` + `confirm:true` + `dryRun:false`）才生效，且只对当次请求有效；后台定时清理永不传它。
- 界面入口在 0.40.0 已存在，真正的接线与门控在 0.42.0 补齐（三条件护栏 + 两段式确认 + 按卡片切换「快照 / 会话目录」单位）。

### 四张卡都有进度条：百分比 + 释放字节 + 第 k/N 个

删除归档、批量归档、幽灵缓存三张卡以前只有一句「正在…」，没有任何数字。现在它们与快照清理走同一条流、同一个读取路由（`GET /snapshot-cleanup-progress?jobId=`），显示百分比、已释放字节、当前第 k/N 个；关掉页面后宿主继续跑完，job 快照保留 10 分钟。但「跨页面续看」这一条仍是快照卡独有：那张卡把 jobId 存在 `localStorage['dsh-aff-snapshot-job']`，其余三张卡本轮没有落盘 jobId，重新打开页面看到的是已经跑完的结果，不是断点进度。

- 进度条只有一份实现：`ProgressBar`（`lib/client.js:4300`）。0.38.0 起它只服务快照卡，0.42.0 抽成共用组件，四张卡都渲染进度条，但不是同一套传参：快照卡与删除归档共用 PreTickPanel 里的 `ProgressBar`（各自只传 `progress` / `progressLabel`，`doneVerb` 与 `noun` 走组件默认的「已删 / 会话」），批量归档与幽灵缓存各自渲染并各带自己的 `doneVerb` / `noun` / `fallbackLabel`（`lib/client.js:6361` 与 `3572`）。
- jobId 带前缀区分来源（`ad-` = 删除归档、`id-` = 批量归档），但仍落在同一张 job 表、同一个读取路由里。
- **不新增可点控件**：没有新按钮、没有新输入框、没有新开关；四张卡复用同一个进度条组件（`ProgressBar`），只沿用既有卡片内的位置（顺序与快照清理卡一致）。

### 接单即回执：三条破坏性路由不再让请求挂着等删完

删除归档 / 批量归档 / 幽灵缓存此前是整批删完才回一帧 HTTP 响应，删几十个会话时浏览器那一条请求会挂很久。现在改成「先回一帧 `start` 就断开」，后台继续跑，前端 400 ms 轮询 job 快照（`TICK_MS = 400`，`lib/client.js:219`）。

- 回执形状 `{ ok, accepted, jobId, phase, total, poll }`，页面立刻有第一帧，细节数字随后从快照补齐（`lib/index.js:3350` 附近）。
- 体量测量放在执行体里、不在接单路径上：扫描几秒也不会拖慢回执（`lib/index.js:3383`）。
- 顺带修了 job 表的淘汰策略：以前按 `updatedAt` 盲删、最多留 8 条，一串被 409 拒绝的请求就能把正在跑的任务挤出表，表现正好是「删到一半说没这个任务」。现在先淘汰**非 running** 的最旧条目，只有全是 running 时才退回按时间删；running 的过期窗口单独放宽到 30 分钟（非 running 仍是 10 分钟，上限仍是 8 条），长静默阶段不会被误判成僵尸（`SNAPSHOT_CLEANUP_RUNNING_JOB_TTL_MS` 见 `lib/index.js:3079`，值为 30 分钟；淘汰循环在 `lib/index.js:3107` 起）。

### 数字口径：测不到是「—」，真 0 才是「0 B」；总占用量补齐

- `humanBytes` 先把「没拿到」和「确实是 0」分开：`null` / `undefined` / 空串 / `NaN` 一律画破折号，只有数值 `<= 0` 才是 `0 B`。旧版 `Number(null) === 0`，统计失败看起来像「一无所有」（`lib/client.js:2969`）。
- 快照清理卡顶部那行补上真实总占用：`X 个可清理会话 · 共 A · 全部 B（含已收藏）`，B 才是这台机器上快照占的全部字节，A 只是可清理子集（`lib/client.js:5288`、`5291`）。
- 删除归档、收藏清单、批量归档三处补「共占 X（整会话目录）」：字节来自 `/preview`、`/favorite-facts` 的 `measureSessionDirsFor`，是整个会话目录（转录 + 快照），所以口径必须写成「整会话目录」，不能与快照卡的「快照字节」混用（`lib/client.js:5565` / `6170` / `6664`）。
- 永久删除预警按卡片换名词：快照卡是「…N 个会话的快照」，删除归档卡是「…N 个会话的会话目录」，由调用方传 `permanentNoun`（`lib/client.js:4409`、`5588`）。
- `0.40.1` 的两条口径修正一并进本版：缺 `modifiedAt` 时不再拿 `savedAt` 顶替，收藏年龄不会伪装成闲置时长（`lib/client.js:6440`）；「无快照」（量到 0 字节）与「测不到」（宿主根本没发 facts 条目）不再折叠成同一个空串（`lib/client.js:6558`）。

### 文案与状态：试算不再被渲染成真删；快速上手补 7 条要点

- 试算被显示成真删：宿主执行体在 dryRun 时把 `phase` 恒写成真实动作名（`delete` / `archive` / `ghost`），前端匹配 `phase === 'dryRun'` 永远失败，于是点一次只读试算、收到第一帧后文案就变成「正在永久删除会话目录…」。现在优先信 job 快照里独立的 `dryRun` 字段，快照没带才回退看 phase，命中即无条件显示「试算中（不会删除任何东西）」（`lib/client.js:4313`）。
- 快速上手（第一栏）在原有 6 个分组里补了 7 条要点：永久删除的限定、进度与关窗续看、后台定时清理这个例外、收藏清单可排序可筛选、侧栏两个开关的位置、★ Star 入口、列拖拽与刷新语义（`lib/client.js:6017` 起的 `GUIDE_ROWS`）。

### 市场效果图换新：10 张实拍、8 张上架

- 全部截图来自本机实拍，不是示意图：覆盖六个功能页（批量归档、快照清理、删除归档、缓存与未分组、收藏清单、侧栏视图选项菜单）再加会话右键菜单与「撤销此轮」确认浮层、轮次操作栏，`assets/` 新增 `09-` ~ `18-` 共 10 张，宽高从 265×495（右键菜单）到 1366×188（轮次操作栏）。
- `screenshots.json` 由 4 张旧图换成 8 张新图，顺序是 `10-snapshot-cleanup` → `16-permanent-delete-confirm` → `13-favourites-list` → `09-batch-archive` → `11-archive-delete` → `12-cache-ungrouped` → `14-view-options-menu` → `17-undo-turn-confirm`。前 3 张是快照清理、永久删除二次确认、收藏清单 —— 市场卡片只显示前 3 张，所以这三张必须是第一眼最能说明插件在管什么的画面。
- 为什么是 8 张不是 10 张：市场规则上限 8 张（详情页最多显示 6 张），余下两张 `assets/15-context-menu.png`（会话右键菜单）与 `assets/18-turn-actions.png`（轮次操作栏，悬停显示撤销图标）留在仓库 `assets/` 里备查，未上架。
- 生效链路：上游每天 02:23 UTC 探测仓库并写入官网清单，官网次日 10:23 前后更新；中国区客户端优先读 npm 快照包 `dsh-plugin-catalog`，再晚约一天，次日 12:30 前后才看到新图。

## 0.40.0 — 2026-11-10

### 归档删快照「其实一直在生效」，报 0 字节的是统计

先说一件我自己也误会了半个月的事：**侧栏归档一个会话时，它的 `history-file/` 早就在删了**。
链路是侧栏归档 → storage-domain 发 `domain/changed` → `handleWorkspaceArchiveChange` →
`purgeSnapshotFor` → `cleanupSnapshotUsage({ dryRun: false })` → 送 Windows 回收站。
宿主日志里躺着 8 条实证，**不需要打开设置页、也不需要点「立即统计」**，归档动作一发生它就执行：

```
sidebar archive purge — sessions=1 deleted=1 bytes=0 problems=0
```

看着像「一个字节都没删」，因为统计永远是 `bytes=0`。根因在 `lib/snapshot-usage.js` 的一行兜底：

```js
const size = Number.isFinite(Number(entry?.bytes)) ? Number(entry.bytes) : 0
```

而归档这条路径的调用方只传了 `{ sessionId, dir }`，**bytes 根本没传**，于是每条都落进 `: 0`。
删除是真的，报告是假的 —— 这类「功能正确、仪表盘撒谎」的问题最耗时，因为它让人往完全错误的方向查。

修法很朴素：`purgeSnapshotFor` 在删之前先 `measureLedger(dir)` 量一次，把 `files / bytes / toRecycleBin`
一起返回，日志逐条打印实际腾出的量，形如
`sidebar archive purge — session=<id> files=3 bytes=8394 toRecycleBin=true`。以后看日志就知道删了多少，
不用再靠目录大小反推。

### 后台定时清理：这个插件第一次有了「时钟」

在 0.40.0 之前，快照清理只有**一个触发源：归档事件**。`snapshot-policy.json` 里那个 `hours` 字段很容易
被误读成「每小时自动跑」—— 它不是，它只是列表的**筛选条件**：哪些行算「超时」，可以预勾选。整个插件
没有定时器，所以「不点就不扫」是对的，但也意味着一个用户再也不开设置页，快照就会一直涨。

这一版补上了真正的时钟。策略文件新增 `background` 键：

```json
{
  "background": {
    "enabled": false,
    "scheduleMinutes": 60,
    "hours": 1,
    "maxItems": 50
  }
}
```

- `enabled` —— **默认关闭，且只认字面 `true`**（`"true"` / `1` 一律不算）。默认关是刻意的：一个会自己删东西
  的定时器不该由升级动作替你打开。
- `scheduleMinutes` —— 15–1440，默认 60；`hours` 取值 **1–24 小时**（不填就继承 `snapshot-policy` 的 1 小时）；`maxItems` 默认 50、上限 500。
- 启动后 **90 秒首跑 + 每 60 秒一次 tick**，每次用 `background-cleanup-last.json` 里的 `lastRun.at` 判是否到期，
  结果也写在这个文件里。改配置**不需要重启**（每次 tick 重新读策略）。

安全边界（这几条是我写这段代码时最先定死的，顺序就是优先级）：

1. **默认关闭**，必须显式开；
2. **收藏永不清** —— 收藏判定走既有账本，不看目录名字；
3. **只删 `history-file/` 目录**，会话本体、转录（`messages.json` / `meta.json`）一个字节都不动；
4. `idleMs === null` 永不删（量不出来就当它有风险）；
5. 单轮有上限（`maxItems`），跑飞了也不会一次清空；
6. **默认**走 Windows 回收站；永久删除（跳过回收站）宿主 API 与界面**均已支持**，入口在快照清理卡的二次确认块内（次级勾选项「⚠ 永久删除（不进回收站，无法恢复）」，**默认未勾选**，两段式确认，勾选本身不发请求），不勾选时现状仍是全部走回收站；
7. `running` 互斥，上一轮没结束就跳过这一轮；
8. timer `unref()`，不拦进程退出；
9. 接线走 `ctx.effect` + try/catch —— **读策略失败也不会阻塞 `apply()`**，插件照常启动。

开启走**两段式确认**：勾选「启用后台定时清理」复选框只亮风险说明，必须再点「我明白，开启」才落盘；点「取消」不落盘。一个会自己删东西的开关，不该一勾就生效。

实测两轮。隔离 fixture：`deleted=1 bytes=8394 files=3`。真实数据（只读 dry-run）：25 个 ledger / 495 个文件 /
30,111,587 B，按 1 小时阈值 + 收藏保护跑一遍会删 8 个会话 / 8,702,977 B / 77 个文件 —— 也就是真实数据里
收藏保护确实拦住了大部分。

配套三个路由：`GET /background-cleanup`（状态 + `lastRun`）、`POST /background-cleanup`（跑一次，**默认 dryRun**）、
`/archive-purge-policy` 的 GET 响应里带上 `lastRun`、POST 支持 `background` **按 key 合并**（只传
`{ background: { enabled: true } }` 不会把其余字段冲掉）。

### 删除进度：从「一帧都没有」到首帧 0~1 ms

以前点删除，界面就是卡住，进度条一帧都不动。根因不是渲染，是**删除目标本身**：每个会话目录都要
spawn 一次 `powershell.exe` 调 `FileSystem::DeleteDirectory(..., 'SendToRecycleBin', ...)`，
冷启动一次约 **255 ms**，占单目录总成本的 **~40%**，而且完全串行 —— 路由要等整批结束才响应，
所以进度事件自然是 0 条。

慢得有实测数据（拿真实 3.12 MB / 58 文件的 ledger 复制多份）：

| 目录数 | 优化前 | 优化后 | 加速 |
| --- | --- | --- | --- |
| 3 | 1780 ms | 842 ms | 2.1× |
| 10 | 6187 ms | 1172 ms | 5.3× |
| 20 | 12571 ms | 1720 ms | 7.3× |

优化前是 593~629 ms/目录，优化后 86 ms/目录。并发拐点也实测过：1/2/3 个进程分别是 1768 / 1298 / 1339 ms，
**再多是回收站 API 自己互抢**，所以 `workers` 默认 2，可用 body 覆盖 1–8。

进度本身：`POST /snapshot-cleanup` 支持 `stream: true` → `application/x-ndjson`，逐行
`{ type: 'start' | 'progress' | 'done' | 'error', jobId, phase, done, total, bytesFreed, bytesTotal, current, at }`，
**扫描开始前先发 `start`**，所以首帧是 0~1 ms。兜底另给一条 `GET /snapshot-cleanup-progress?jobId=`
（TTL 10 分钟、最多 8 条）。客户端用 `getReader()` 按行解析，首帧 6 s 不到就退化成 400 ms 轮询；**90 秒不是「一刀切
就失败」**：监视的是「**90 秒没有任何新进展**才暂停监视」，暂停只把进度态置 `stalled` 并提示
「后台可能仍在删除，10 分钟内重新打开可续看」，**不判失败、不清 `jobId`、不把任务当错误**；
另有 8 分钟总兜底。

关窗继续：关掉设置页或切走 tab 后删除在宿主侧继续跑完，`jobId` 存在 localStorage
（TTL 10 分钟），**10 分钟内重新打开能续看进度**。

删除请求还有两条边界：**同一时刻只允许一个清理任务** —— 第二个请求直接回 `409`、中文
「已有清理任务在运行，请等待它完成后再试。」（`already-running`），不会再出现「先提示已
接单、随后变错误」；**勾选 0 个会话点删除不起空任务、不占锁**，直接返回
`accepted:false, reason:'nothing-to-do'`，界面上什么都不发生（用户看到的就是没反应）。

**永久删除（跳过回收站）宿主 API 与界面均已支持，界面已接入**：入口在快照清理卡的两段式确认块里，是一个**默认未勾选**的次级勾选项「⚠ 永久删除（不进回收站，无法恢复）」——勾上只换样式与文案（确认按钮变红、文字变「确认永久删除（不可恢复）」、并显示「即将永久抹掉 N 个会话的快照，共 X」），**勾选本身不发请求**；再点那个红按钮才发请求，请求体 `permanent:true`，且必须同时带 `confirm:true`、`dryRun:false` 三条件才生效。点「预览」时无论勾没勾都只试算、绝不带 `permanent`；删完回执首行是「【已永久删除：不进回收站，无法恢复】…｜永久抹除 N」；只对本次请求有效、不写进任何策略文件，**后台定时清理永不使用永久删除**；不勾选则默认仍走回收站。

还有一个值得记下来的细节，因为它就是「为什么以前一帧都没有」的答案：**逐条上报原先挂在
`await runRecycleBatch(slice)` 之后**，一个切片 5 个目录全部挤在同一毫秒上报。改成解析 stdout、
一看到 `OK <i>` 就立即 emit（`reported[]` 去重）后，首帧从 1087 ms 降到 622 ms。

回归：14/14 安全断言（真删之后 `history-file/` 消失而 `messages.json` / `meta.json` 保留；
`C:\Windows\System32\drivers\etc` → `outside-sessions-root`；`.../abc/messages.json` 这种末段不是
`history-file` 的路径 → `not-a-history-file-dir`）+ 9/9 流契约断言。

#### 内部性能组（无用户可见变化）

这一版顺带把几处启动/渲染期的热路径也收了，用户感知不到，但实测数字如下：

- **启动期未分组诊断：旧版 967.8 ms 单次扫描 → 新版冷扫 988.2 ms（含首次写缓存，比旧版慢 2.1%）/ 热命中 23.4 ms**。新增 `lib/ungrouped-cache.js`，缓存文件 `~/.dsh/data/dsh-archive-favorites-forge/ungrouped-cache.json`（约 397.6 KB）；只在真扫到变化时写盘，删掉只影响速度、不损数据。
- **三处 `MutationObserver` 收敛为单个 60 ms 合并调度**：同 tick 内 50 条 DOM 变动从 **50 次回调降到 1 次**。
- **`metaFromCache` 记忆化**：投影缓存解析从 **44.6 ms 降到 0.2 ms**。
- 顺带修了一个真 bug：原节流器用**单个布尔**，三个观察者监听同一批变动时先到者置位、后到者直接 `return`，导致它们的活被吞（表现为「功能时好时坏、不报错」）。改为任务列表**按函数身份去重**。

#### 仓库清理 218,406 B

4 个 README 备份（`README.md.bak-20261110-v040` / `README.md.bak-20261110-v040b` / `README.zh.md.bak-20261110-v040` / `README.zh.md.bak-20261110-v040b`，合计 **218,406 字节**）已从仓库根移出到 `~/.dsh/backups/archive-favorites-forge-0.40.0/`。原因：npm 对 `README*` 有 always-include 规则，优先于 `files` 白名单，这些 `.bak` 会被打进 npm 包（tarball 因此从 800,036 B 降到 718,417 B，文件数 29→26）。

### GitHub Star 入口：地址从 `package.json` 来，不硬编码

想让用户能找到仓库，但不能把 URL 写死在代码里（换仓库、改组织名就会指错）。做法是宿主启动时读
`package.json` 的 `repository.url`（没有就回退 `homepage`），清洗掉 `git+` 前缀、`#readme` 后缀和 `.git`，
再通过 `GET /status.repositoryUrl` 下发给客户端。

两个落点，都是小尺寸，不抢主角：设置页「快照清理」标题行右端（统计按钮左侧）、「归档助手」页头右侧
（刷新按钮左侧，所有 tab 可见）。

打开链也做了分层：客户端 `POST /open-external` → 宿主优先 `import('electron').shell.openExternal`，
非 Electron 回退 `cmd /c start` / `open` / `xdg-open`，客户端 `window.open` 只做最后兜底。
白名单 `OPEN_EXTERNAL_HOSTS = { github.com, www.github.com }`，且只放行 `https:` + 精确 host ——
实测 `http://`、`evil.example.com`、`github.com.evil.com`、`javascript:` 全部拒绝。
一个「打开外部链接」的接口等于把浏览器交出去，白名单不能省。

### 收藏清单：默认「最近收藏」倒序，可筛选可排序

用户原话是「没法看最近的收藏」—— 之前清单按扫描顺序排，刚收藏的排在最后。现在默认
`{ key: 'saved', dir: 'desc' }`，最新的排最前。

- 排序键：最近收藏 / 最近更新 / 文件大小 / 时长 / 文件数量 / 对话名称；方向可切；**空值恒沉底**
  （不管升序降序，缺值都不该浮到第一屏）。
- 筛选：关键词（对话名 / 工作区 / cwd，忽略大小写）、大小区间、时长区间、只看有快照的；
  计数显示「共 N 条 / 筛出 X / N 条」。
- 宿主 `/favorite-facts` 每条新增 `modifiedAt`（`walk()` 里累加 max mtime），
  「最近更新」才有依据；老宿主没有这个字段时，「时长」列回退显示「收藏至今」，不留空白。
- 侧栏会话行内的收藏星标一并重做：盒子从 **16px 改 24px** 并加 `margin:-4px`，与相邻官方按钮的边缘间隙由 **9px 收窄到 5px（实测 5.01px）**；已收藏态改用 `fill: currentColor`（原 `#e3b341` 琥珀色实心），未收藏态改描边 `stroke: currentColor` + `opacity 0.55` —— **全部去掉金色**（用户明确要黑/白填充，不要黄色）。

### 侧栏「筛选会话」：从「两个勾同时亮」改成一组互斥单选

旧实现是两套独立状态各打各的勾：官方的「隐藏已归档 / 仅显示已归档」，加上插件注入的两个收藏项。
结果就是「仅显示已归档 ✓」和「仅显示收藏（已归档）✓」同时亮 —— 语义互相矛盾，而且还得勾两个才生效。

现在是一组 **5 个互斥选项，任意时刻只有一个 ✓，点一下立刻生效**：

- `隐藏已归档`（默认）
- `全部对话（含已归档）`
- `仅显示已归档`
- `仅显示收藏（已归档）`
- `仅显示收藏（未归档）`

### 新增「隐藏定时任务」：与定时任务相关的会话全部隐藏，由开关手动控制

侧栏里塞满定时任务会话，是另一种噪音。新增一个**独立开关**（不与上面那 5 个互斥项混在一起，
它们是「筛选」，这个只是「藏起来看不着」），**默认开**，只对**未归档**会话生效 —— 归档过的会话用户已经
显式表过态，不该被这条规则再动。

**只要某个会话与定时任务有关（为任务预留、是任务的投递目标、或被任务触及），该会话就隐藏**；判定与
时间无关 —— **未到点、刚到点、早已到点都一样隐藏，不会弹回来**。想看的时候把开关关掉，被隐藏的会话
即刻全部恢复显示（无需刷新）。

隐藏与否由「任务侧的关联关系」决定，不是猜时间：一个会话是不是为某条任务预留、是不是某条任务的投递
目标、有没有被任务触及，都是任务对象上写着的字段，所以这个开关既不需要任何时间兜底，也不会因为某个
定时器触发而自己变回来。

## 0.39.3 — 2026-11-04

### 修一次会毁掉对话的 bug：撤销写进去的事件，加载器不认

0.39.0 把「撤销 / 编辑重发」从「fork 新会话」改成「在原会话里遮蔽尾部」，靠的是往日志里追加一条带
`surfaceOp: { op: 'replace' }` 的 **`system/message`**。写盘当时不报错，本地看着一切正常 —— 但 v4 会话校验器
（`@deepseek-ai/dsh-session-persistence-jsonl` 的 `Relationships.accept` → `requireStep`）只允许 `system/message`
出现在**已经打开的 turn + step 之内**。撤销是在 `turn/end` 之后追加的，于是日志满足不了这条关系，**下次加载直接失败**：

```
SessionFormatError: system/message does not match an open turn and step
```

真实后果：一位用户撤销过一次的那条对话再也打不开。该会话文件已按「删掉两条非法事件 + 后续重新编号」修好，
内容一条没丢。这是本插件第一次让用户丢东西，记在这里。

### 修法：改用 `user/message`

在 v4 的关系校验里，**唯一能在 turn / step 之外携带 `surfaceOp: replace` 的类型是 `user/message`**
（`system/message` / `developer/message` / `assistant/attempt` 都要求 open step，`assistant/message` /
`tool/result` 还要求 open turn）。所以标记事件改成一条 `user/message`，正文是一行固定说明
「（以上内容已撤回，模型不再看到这部分对话）」—— 顺带让模型知道这里被截断了，而不是无声无息。

旧版本（0.39.0–0.39.2）写在磁盘上的 `system/message` 标记仍能被识别，所以已有的幂等判断不受影响，
不需要迁移。

### 顺带：撤销边界过期时拒绝，而不是清空整段对话

查这次事故时发现同一个会话里第二条坏事件遮蔽了 `9..870` —— 几乎整段对话。根因是客户端拿着一个**过期的 `beforeSeq`**
（上一次撤销已经改写了尾部），宿主 `nodes.findIndex(seq => seq > cut)` 找不到任何「边界之前的节点」，
于是从第一个节点一路遮到末尾。现在加了一条守卫：**只要 `beforeSeq >= 0` 却没有任何 surface 节点落在它前面**，
直接回 409 `stale-boundary`「这一轮的位置已经变了，请刷新页面后再试」，一个字节都不写。
### 探针：把加载器的关系规则也镜像进来

以前的探针只镜像了 surface 规划器，**不校验 turn / step 顺序** —— 这正是漏掉本 bug 的原因。
新增第 7b 节逐条镜像 `accept()` / `requireStep()` / `turn|step` 的开关规则，并做双向断言：

- 一份合法收尾的日志 + 我们的标记 → 必须通过；
- 同一位置换成旧的 `system/message` → 必须报出**与线上完全一致**的
  `system/message does not match an open turn and step`。

少了反向对照，绿灯就是空的。
## 0.39.2 — 2026-11-03

### 「点了没反应」不再发生：每一次拒绝都会说话

0.39.1 补上的是**成功路径**的反馈。失败路径上还藏着第二层沉默：`guard()` 会在两种情况下直接 `return null`，一个字都不说 ——

- 上一个操作还在跑（`busy`）；
- 定位不到当前对话（`currentSessionRow()` 没有 id，例如侧栏焦点落在别的面板上）。

用户点按钮 → 什么都没有 → 和 0.39.0 的撤销一样，只能被判断成「按钮坏了」。

现在三种拒绝全部有反馈：

| 情况 | 反馈 |
| --- | --- |
| 上一个操作还在跑 | toast「正在处理上一步，请稍候…」 |
| 定位不到当前对话 | 按钮变红 + toast「找不到当前对话，请先在侧栏点开这条对话再操作」 |
| 会话正在运行 | 按钮变红 + toast「会话正在运行，请等当前回合结束」 |

顺带把 `currentSessionRow()` 包进 try/catch —— 它抛错时不再冒泡打穿 click handler。

### 探针

`test/probe-rewind.mjs` 新增第 11 节「Refusals speak」，6 条断言把「每个 `return null` 前面必须有 toast 或 fail」钉死（90 → 96）。八套探针 793 → 799 全绿。

## 0.39.1 — 2026-11-03

### 撤销之后，界面终于告诉你发生了什么

0.39.0 的撤销是「看不见」的，而且是**故意**看不见：聊天流只渲染 append-origin 事件，被遮蔽的那几行照旧留在窗口里；请求本身 100 ms 级返回，没有转圈、没有提示。用户点完撤销（日志里明明 `changed=true shadowed=2`，紧接着再点一次还正确返回 `already-rewound`）却以为「点了没反应」。

补两件事，都是纯前端，不动任何数据：

- **成功后立刻弹提示**，带条数：「已撤回 N 条消息（原内容保留，模型已不可见）」。`toast()` 加了可选的停留时长参数（默认仍是 2400 ms），撤销/删除这类「必须看见」的提示停 4200 ms。
- **被遮蔽的旧行标灰**：整行 `opacity: .4`（浅色主题 .48），人类提问行再加删除线。样式类 `dsh-aff-sd-shadowed` / `dsh-aff-sd-shadowed-msg`，`opacity` 带 `!important`，因为应用会给部分行写行内样式。

两个实现上的取舍值得写下来：

- **按 `data-chat-flow-key` 记账，不按轮号。** 撤销后用户往往立刻重发，新消息的轮号会从 marker 的 turn 继续往上数，完全可能等于或小于刚被撤销那几轮的轮号 —— 按轮号打标会把**刚发出去的新消息**也标灰。flow-key 是官方给每个渲染节点发的稳定键：React 重渲染会换 DOM 节点，但 key 不变，所以既能跨重渲染保住标记，又天然只命中「撤销那一刻已经在窗口里的那几行」。
- **先抓 key，成功才落账。** 请求发出前先扫一遍当前 DOM 里 `data-chat-turn >= info.turn` 的行取 key（那时 DOM 一定完整），`rewindSession` 返回 `changed === true` 之后才提交；失败什么也不标。`scan()` 每次给消息行补挂按钮之后顺手 `applyShadowMarks()` 一遍，因为 React 重渲染会把 class 一起冲掉。
- **编辑重发同样标灰**：`submitEdit` 走的是同一条 rewind，被替换掉的旧行一样降透明度；新发出的那条是新的 flow-key，不会被误标。
- **定位不到当前会话就什么都不动**（`if (!activeId) return`）—— 宁可少标，也不要把别的会话的标记抹掉。还有一条快路径：从没标过、窗口里也没有残留标记时直接返回，不给每次 DOM 变动都加全量扫描。

### 探针

`test/probe-rewind.mjs` 70 → **90 条**，新增第 10 节「Feedback」，20 条断言钉住：toast 签名与默认值、撤销/删除文案必须含条数与「原内容保留 / 模型已不可见」、停留时长 4200、旧文案不得残留、两条 CSS 规则与 `!important`、按 flow-key 而非轮号、per-session 记账、快路径、**提交必须在 `changed` 守卫之后**、**抓取必须在请求之前**、编辑路径同样标灰、`scan()` 有重绘、定位不到会话时不标。

八套探针 **793 pass / 0 fail**（probe-client 365 / probe-rewind 90 / probe-snapshot-usage 89 / probe-ungrouped-guard 86 / probe-digest 58 / probe-filehistory 43 / probe-sidebar-watch 43 / probe-delete-ledger 19）。

## 0.39.0 — 2026-11-03

### 撤销和编辑重发不再 fork，改成在同一个会话里遮蔽尾部

以前点「撤销」或「编辑重发」，插件的做法是：调 `sessions.fork({ sessionId, atSeq })` 开一个截断到那一轮之前的**新会话**，把附件重新上传一遍、把你要重发的那句话塞进新会话，最后调 `POST /session-replace` 把**原会话整个删掉**。

这套流程能work，但代价是每次撤销都在制造一条全新的对话：新 sessionId、新工具清单顺序、新 payload 前缀 —— 模型那边的缓存**全部作废**。本机实测（`session-4f772933`，14 次请求）：前缀 100% 相同的请求命中率稳定 **99.4~99.6%**、首包 5.7~7.0 秒；而 fork 出来的子会话第一次请求命中只有 **2.5%**、首包 **14.5 秒**。26 万 token 的上下文，撤销一次就要重新付一遍。

0.39.0 换成官方自己在压缩上下文时用的那套机制：`Session.append(..., { surfaceOp: { op: 'replace', startSeq, endSeq }, sourceEventSeqs })`。它往会话日志**追加**一条空内容的 `system/message`，用 `sourceEventSeqs` 声明「这条新事件取代了从 startSeq 到 endSeq 的全部 surface 节点」。日志一行没删、sessionId 不变、原会话一个字都没动，只是折叠 surface 时那些节点不再产生 wire message。

具体改动：

- 新增宿主路由 `POST /session-rewind`，body `{ sessionId, beforeSeq }`。内部函数 `rewindSession()` 会：取活着的 `Session`（必须驻留，否则 409 `not-resident`）→ 会话正在跑就 409 `running` → 从 `session.surface.nodes` 里取所有 `seq > beforeSeq` 的节点作 `shadowed` → 追加 marker 事件。
- `startSeq` / `endSeq` **必须**取自 `session.surface.nodes` 而不是日志下标：trace 类事件（`turn/start`、`step/start`、`tool/call`）在日志里但没有 surface 节点，按下标算会命中 `surface replace: start seq X not found in surface`。
- node 0（system prompt）有保护：`assertSystemHeadRewrite` 只允许单节点的 `system/message` 覆盖它，所以 `firstIndex` 落在 0 时往后挪一位；真挪不动就返回 `only-the-system-prompt-remains` 而不是硬删。
- 客户端 `doUndoTurn` / `doDeleteMessage` / `submitEdit` 全部改走 rewind；`openTruncatedChild`（fork）、`/session-replace`、以及「重发后删原会话」三步全部删除。重发现在直接对**同一个** sessionId 调 `session.prompt(content, 'queue')`。
- 撤销后要重发的那句话，改走官方输入框通道 `conversation.input.shell(sessionId).setDraft(text)` 预填（`ctx.get('conversation')`），失败才退回 `localStorage` 的草稿键。

### 重复点撤销不再叠空节点

第一版有个真 bug：撤销一次后 surface 尾部就是刚追加的那个 marker，而 marker 的 seq **大于** `beforeSeq`，所以再点一次撤销会把 marker 也一起遮蔽、再追加一个新的空节点 —— 点几次就多几个。现在 `isRewindMarker()` 认得出自己的 marker（`system/message` + 空 content + `message.id` 以 `rewind-` 开头），如果尾部**全部**是 marker 就直接返回 `already-rewound`，不写任何东西。

### 删掉 `/session-replace`：最后一个能绕过收藏守卫的公开路由

`handleDelete` 原本有一个 `options.replace` 参数，只给插件自己的编辑/撤销流程用 —— 它跳过「绝不删除收藏」这条守卫，因为要被删的原会话刚被自己的 fork 顶替。rewind 上线后没有任何调用方了，剩下的就是一个**公开路由 + 关掉守卫 + 永久删除收藏对话**的组合，任何能往插件 webServer 发 POST 的东西都能用。已整段删除，`handleDelete` 签名从 4 参变 3 参，守卫无条件生效，原位置留了一块 tombstone 注释说明为什么不许再发明它。

### 撤销链路只读一遍日志（A 档）

一次撤销原本要把同一个会话的 `session.v4.jsonl.zstd` 解压 + 解码 + parse **2~3 遍**（算改动文件、回滚文件、取 turn 信息各一遍）。本机最大会话 15.13 MB → 解压 54.5 MB / 17,344 事件，单遍 **531 ms**（最大会话 834 ms）。现在 `readSessionEventsCached()` 与 `readManifestEntries()` 共用一个 **request 级** `Map`（绝不模块级，避免跨请求脏读），`collectLogChanges` / `reverseApplyFromLog` / `restoreFilesBefore` / `affectedFiles` / `turnInfo` 全部透传；`restoreFilesBefore` 重写 manifest 后会 `cache.delete()` 防脏读。

### 探针

新增 `test/probe-rewind.mjs`（70 条）与 `test/probe-client.mjs` 的客户端断言。官方 planner 规则（`replacementRange` / `assertSourceEventReferences` / `assertSystemHeadRewrite` / `deriveEventMessage`）在探针里做了**逐条标注出处行号的窄镜像**，每条镜像都配一个反向对照（拒 start 不是 surface 节点 / 拒倒序 / 拒漏项 / 拒自引用 / 拒重复 / 拒非 system 覆盖 node0），保证「绿」不是空断言。

`test/probe-filehistory.mjs` 的 §F 原本专门证明「`replace` 是唯一能跳过收藏守卫的例外」，现在反过来断言：守卫没有例外、`handleDelete.length === 3`、多传一个 `{ replace: true }` 也删不掉、目录还在盘上、`/session-replace` 已无路由、`/session-rewind` 已就位。

八套探针：**773 pass / 0 fail**（probe-client 365 / probe-rewind 70 / snapshot-usage 89 / ungrouped-guard 86 / digest 58 / filehistory 43 / sidebar-watch 43 / delete-ledger 19）。

### 还剩下的成本，说清楚

rewind 不是零成本。replace 会把 `contentGeneration` 加一，下一次请求 `startsSeries` 就是 true，system prompt 节点会被重写，缓存前缀会**部分**断裂。但和 fork 比是两个量级：fork 是整段 26 万 token 全冷（首包 14.5 秒），rewind 只损失被改写的那一小段。顺带一个反直觉的实测结论：官方 `/compact` 用的也是同一套 replace，压缩后首发命中只有 **0~14.8%**（扫了 6 个会话的 13 次压缩）——「压缩上下文」和「高缓存命中」本质互斥。
## 0.38.1 — 2026-11-02

### 效果图全部换成 0.38.0 实机截图

README 里那四张图是 0.37 之前拍的，「设置页」那张还停留在五栏时代、截图上的分页叫「快照占用」，点开就和现在的界面不一样。这次的八张全部按 0.38.0 的实机界面重拍，旧的四张删除，不留任何指向已删文件的死链。

| # | 文件 | 拍的是什么 |
|---|---|---|
| ① | `assets/01-session-menu.png` | 侧栏会话右键菜单：取消置顶 / 重命名 / 分叉会话 / 归档会话（官方行）+ 取消收藏 / 复制 ID + 路径 / 新窗口继续对话（本插件行） |
| ② | `assets/02-favourites-filter.png` | 侧栏「⋯」菜单：分组方式、排序方式，以及「筛选会话」里的两行收藏筛选 |
| ③ | `assets/03-quick-start.png` | 设置 → 归档助手 →「快速上手」栏全文（先分清三件事 / 六栏分别做什么 / 三条安全底线 / 表格的列可以自己排） |
| ④ | `assets/04-batch-archive.png` | 「批量归档」栏：阈值 5 小时 ≈ 0.2 天 → 4 个候选，六列表格，底部「归档后顺带删除这些对话的快照」勾选态 |
| ⑤ | `assets/05-archive-delete.png` | 「删除归档」栏：128 条归档（已收藏 76 保留 / 未收藏 52 可删），来源「官方实时注册表（128 条）」 |
| ⑥ | `assets/06-snapshot-cleanup.png` | 「快照清理」栏：9 个可清理会话 · 1.5 MB · 515 个快照文件 · 1267 条记录（19 ms），另有 12 个已收藏占用 24.7 MB |
| ⑦ | `assets/07-favourites-list.png` | 「收藏清单」栏：收藏的对话（80），六列表格带真实的大小 / 时长 / 文件数 / 时间 |
| ⑧ | `assets/08-turn-actions.png` | 单条消息下方 00:46 的四个按钮：复制 / 撤销 / 编辑重发 / 删除 |

### 图题也一起重写

旧图题还在描述「四行新增菜单」「五栏设置页」，与新界面不符。新的八条图题按截图逐张重写，每条只讲这张图能看见的东西：

- ① 明确区分官方行（置顶 / 重命名 / 分叉 / 归档）与本插件新增行（收藏 / 复制 ID + 路径 / 新窗口继续）。
- ③ 点明落地页是「说明卡」而不是破坏性控件，并写明**页面打开时不扫盘**。
- ④ 点明六列是真数据，以及删快照开关默认开启。
- ⑤ 点明永久删除、红按钮、两步确认、进不了回收站。
- ⑥ 点明进回收站可恢复、收藏不计入可删列表。
- ⑦ 点明只读、收藏永远不可删。

### 删掉的两张旧图

- `assets/03-settings-panel.png`（0.37 之前的五栏设置页）
- `assets/04-turn-actions.png`（旧版消息按钮）

两张都已从仓库删除；`README.md` 与 `README.zh.md` 里对它们的引用同步清零，`assets/` 里也不再有任何未被引用的孤儿图。

### 校验

- 两份 README 对 `assets/` 的引用合并去重后正好 8 个，逐个 `Test-Path` 全部存在；`assets/` 里 8 个文件也全部被引用，无孤儿。
- 残留旧引用扫描：`03-settings-panel` / `04-turn-actions` → 0 命中。
- 两份 README 均为 `bom=false`、`\uFFFD=0`。

### 升级提示

纯文档与配图改动，**代码零改动**，因此不需要重启 DSH 才生效——但要看到新图，刷新 GitHub / npm 页面即可（npm 包内 `assets/*.png` 会在下次发版时一并更新）。

## 0.38.0 — 2026-11-02

### 表头和行不再是两套排版：换成一个网格

0.37.x 的每一行是 flex 行，表头也是 flex 行。问题在于**行尾宽度不一致**：

| 列表 | 行尾内容 | 宽度 |
|---|---|---|
| 收藏清单 | 已归档 + ID + 路径 + 取消收藏 | ~205px |
| 未分组体检 | 建议：删到回收站 | ~116px |
| 孤儿缓存 | 置顶 / 已归档徽章 | 62px |
| 快照清理 / 删除归档 / 批量归档 | 无 | 0 |

表头没有行尾，于是每个面板的最后一列被推得不一样远——截图里就是「列不对齐」。
**这个问题调列宽治不了**：只要表头不为行尾付账，总有一列会漂。所以：

- `ListHead` 与 `SessionRow` 现在**共用同一个** `gridTemplateColumns`，由 `columnTemplate()` 生成。
- 表头通过 `tail` 参数为行尾预留等宽轨道（`TAIL_ADVISE = 116` / `TAIL_BADGE = 62` / `TAIL_ACTIONS = 205`），
  行通过 `tailWidth` 声明自己要多少。两边读同一个数，所以对齐是**构造出来的**，不是调出来的。

### 列顺序可以拖

- 每个列标题是 `draggable` 的，拖到另一个列标题上松手就插到那个位置（`moveColumn`）。
- 六列在**每一栏同时换位**——它们读同一份模块级 `COLUMN_LAYOUT`。

### 列宽可以调，三种手势

| 手势 | 效果 |
|---|---|
| 拖列标题右侧竖线 | 实时改宽（`applyColumnWidth`，不落盘不重绘整页），**松手才写一次盘** |
| 双击竖线 | 在「默认 / +60 / +140」三档循环（`cycleColumnWidth`） |
| 竖线 Tab 聚焦后 ←/→ | 每次 ±10px；Enter 换档；Backspace 恢复该列默认 |

竖线是 `role="separator"` + `aria-label="调整「X」列宽"`，所以不是鼠标专属的秘密。

### 存在本机，坏存档吃不掉一列

- localStorage 键 `dsh-aff-column-layout`，值 = `{ order: [...], widths: {...} }`。
- 只有**真的改过**才写盘；改回默认会 `removeItem`（`columnIsCustomised()` 判定）。
- 读回来一律过 `normaliseColumnLayout()`：不认识的列丢掉、缺的列按默认顺序补回、宽度夹在每列 `min`/`max` 之间。
  **少一列等于每一栏都少一个事实**，所以宁可忽略存档，也不相信存档。
- 改过之后页头多出「恢复默认列」（`key: "columns"`，`resetColumnLayout`）；**没改过就不渲染**——
  在一个默认值本来就对的页面上摆一个诱导按钮，是另一种 bug。

### 列宽与默认值

| 列 | 默认 | 最小 | 最大 | 轨道 |
|---|---|---|---|---|
| 文件大小 | 60 | 40 | 200 | 固定 px |
| 时长 | 56 | 40 | 180 | 固定 px |
| 对话名称 | 150 | 90 | 560 | `minmax(Wpx, 1.6fr)`（吃掉剩余宽度） |
| 文件数量 | 66 | 44 | 200 | 固定 px |
| 工作区名称 | 96 | 56 | 360 | `minmax(Wpx, max(2W,160)px)` |
| 时间 | 100 | 84 | 220 | 固定 px |

`LIST_SCROLL`（横向滚动）与「不放不下就滚、绝不压缩名称」这条 0.37.2 的承诺原样保留：
网格给每列一个下限，面板装不下时**滚**，而不是把「对话名称」压成 `De…`。

### 顺修

- 收藏行尾的「已归档 + 三个按钮」原来是 flex 容器，宽度变化时按钮会折成两行，把那一行撑高、
  又破坏对齐——现在 `whiteSpace: "nowrap"`，且轨道按实测宽度给足（205px）。
- 快速上手新增一节「表格的列可以自己排」，把三种手势和持久化讲清楚。
- `guide-refresh` 两行文案更新为「按栏分发 + 刚刚刷新：… + 打开页面仍不扫盘」的实际行为。

### 探针

七套探针 **698 条全绿**（0.37.2 是 689）：probe-client **364** / probe-snapshot-usage 89 /
probe-filehistory 39 / probe-ungrouped-guard 86 / probe-digest 58 / probe-sidebar-watch 43 /
probe-delete-ledger 19。probe-client 新增 9 条：

- `the caption and every row share one grid template` —— `columnTemplate({` 与 `display: "grid"` 各 ≥2 处。
- `every column still has a floor width` —— 每列 `min` 与 `minmax(` 都在。
- `a caption can be dragged to another position` —— `draggable: true` + `onDragStart` / `onDrop` + `moveColumn(from, key)`。
- `the column order and widths survive a restart` —— 常量、`setItem`、`getItem` 三处。
- `a stored layout can never lose a column` —— `normaliseColumnLayout` 的两条守卫原文。
- `a column can be resized three ways` —— `beginColumnResize` / `cycleColumnWidth` / `ArrowRight`。
- `a resize is not written to disk per pixel` —— `applyColumnWidth(key, startWidth + …)` 在 move 里，
  `saveColumnLayout()` 在 `onUp` 里。
- `the caption reserves the tail its rows carry` —— 三个 `tail:` 与三个 `tailWidth:` 成对。
- `resetting the columns is only offered once something changed` —— `if (columnIsCustomised())` 守卫 + `恢复默认列`。

被替换掉的一条：`the row keeps a floor width so columns cannot be squeezed away`。
它断言的是 `ROW_MIN_WIDTH` / `NAME_MIN_WIDTH` 两个常量，而 0.38.0 把「下限」从
「整行一个最小宽度 + 面板横滚」改成了「每列一个 min/max + `minmax()` 轨道」——下限还在，只是搬了位置，
所以断言也跟着搬到 `every column still has a floor width`。

### 升级

宿主与客户端两半都改了，**必须完全退出 DSH 再打开**；刷页面拿不到新版。
列宽/列序存在本机 localStorage，跨重启保留；想回到默认点页头「恢复默认列」。

## 0.37.2 — 2026-11-01

### 同一列两种颜色，等于两列

用户第二组截图里有三张表并排看：批量归档的候选行里，超阈值的行「时长」被染成警示橙；收藏清单里同样位置的「时长」是常规色。同一列在不同栏呈现两种语义，眼睛会把它读成两个不同的列——而「这一行是不是超时了」本来就由左边的勾选框回答（超时行会被自动勾上）。色相在这里是第二遍重复回答同一个问题，代价是列的身份被破坏。

**修法**：`SessionRow` 删掉 `stale` 判断与 `color: var(--dsw-alias-state-warn-primary, #ffb454)`，整列统一 `opacity: .8`。`PreTickPanel` 与批量归档候选里的两处 `stale` 传参一并删除。

### 「显示不全」不是宽度问题，是压缩顺序问题

收藏清单的行右侧挂着「ID / 路径 / 取消收藏」三个按钮，flex 争抢之下「对话名称」被压到只剩 `De…`。把列宽从 68/62/66/24%/96px 收到 60/56/62/18%/100px 只能缓解，不能解决——**只要列表没有横向滚动，总有一列会被牺牲**。

**修法**：新增 `LIST_SCROLL = { overflowX: "auto", overflowY: "auto" }` 与 `ROW_MIN_WIDTH = "700px"` / `NAME_MIN_WIDTH = "110px"`。五行列表（未分组 / 孤儿缓存 / 勾选表 / 批量归档候选 / 收藏清单）容器改用 `Object.assign({...}, LIST_SCROLL)`，`ListHead` 与 `SessionRow` 根节点加 `minWidth: ROW_MIN_WIDTH`，名称列从 `flex: "1", minWidth: 0` 改成 `flex: "1 1 auto", minWidth: NAME_MIN_WIDTH`。放不下时**横向滚动**；任何列都不会被挤掉或挤碎。同时把各列表 `maxHeight` 抬高（240→330、200→300、240→330、240→300、260→330）。

「时间」列最后定在 **100px + `whiteSpace: "nowrap"`**：88px 时 headless 预览里 `2026-10-09 22:25` 会折成两行，行高一变，六列的对齐就白做了。折行的代价比多占 12px 大得多。

### 收藏清单的两列破折号

收藏项在 `favorites.json` 里只存 `{at, title, cwd}`——没有字节、没有文件数，所以 0.37.1 之后这两格仍然是 `—`（`/archived` 与 `/idle-archive` 补了字段，收藏没有对应路由）。

**修法**：新增 `GET /favorite-facts`（`lib/index.js`，插在 `/favorites` 之前）：读 `readState().favorites` 的 key，交给 `measureSessionDirsFor(ids, ctx)`（0.37.1 那个整目录 stat，120 行上限、扇出 8、异常静默），返回 `{ ok: true, facts: { [sessionId]: { bytes, fileCount } } }`。客户端 `loadFavFacts()` 在**挂载时**与**按「刷新」且当前栏是收藏清单时**各调一次；行构造里 `sizeText` / `fileCountText` 用这份 facts，取不到仍回破折号。

### 孤儿缓存的「文件数量」

一个孤儿缓存就是**一份**投影缓存 json（目录已不存在，但它自己是一个文件）。原来这一格是空串→破折号，现在画 `countText(1)`：数量是已知的，就没理由装不知道。

### 刷新语义

`refreshCurrent()` 在 `view === "fav"` 分支里同时触发 `loadFavFacts()`，并继续把「收藏清单」记进「刚刚刷新：…」注脚。刷新依旧**只**重读、不扫盘：不挂定时器、不在渲染里扫、打开页面不扫。

### 探针

七套合计 **689** 条全绿：

| 探针 | 条数 |
| --- | --- |
| probe-client | 355（+5） |
| probe-snapshot-usage | 89 |
| probe-filehistory | 39 |
| probe-ungrouped-guard | 86 |
| probe-digest | 58 |
| probe-sidebar-watch | 43 |
| probe-delete-ledger | 19 |

新增 5 条断言及理由：

- `the 时长 column is drawn in one colour` —— 切出 `SessionRow` 源码段，断言其中不再出现 `color: stale` 与 `state-warn-primary`。只断言「没有 warn 色」不够：得确认整列走的是同一个 `opacity`。
- `a narrow list scrolls instead of crushing the name column` —— 断言 `LIST_SCROLL` 常量存在，且被至少 5 处列表容器使用。
- `the row keeps a floor width so columns cannot be squeezed away` —— 断言 `ROW_MIN_WIDTH` / `NAME_MIN_WIDTH` 两个下限常量存在并被 `ListHead` / `SessionRow` 引用。
- `a favourite row shows the size of its session directory` —— stub 加 `/favorite-facts` 返回 `{'session-fav-1': {bytes:2048, fileCount:2}}`，断言收藏行渲染出 `2.0 KB`。
- `a favourite row shows a file count too` —— 同上，断言 `2 个文件`。

### 升级提示

改的是 client 与 host 两侧，**必须完全退出 DSH 再重开**才加载 0.37.2。收藏清单第一次打开时两列会先显示破折号、拿到 facts 后填上——这是刻意的：页面打开不扫盘这条边界没有为它让路。

## 0.37.1 — 2026-11-01

### 「文件大小 / 文件数量」不再是一片破折号

0.37.0 把这两列绑在**快照账本**（`history-file/`）上。逻辑上诚实——删掉一个会话确实会带走它的账本——但账本只存在于「改过文件」的会话里。本机 310 条归档对话中，磁盘上有目录的 212 条里**只有 9 条写过快照**，于是这两列对 96% 的行显示 `—`。

用户截图里那一整列破折号就是它。一列永远是空的，比没有这一列更糟：它看起来像加载失败。

| 列 | 0.37.0 数据源 | 0.37.1 数据源 |
| --- | --- | --- |
| 文件大小 | 快照账本字节（多数为 0 → `—`） | **整个会话目录**（转录 + 账本），即「删掉能腾出多少」 |
| 文件数量 | 账本里的 blob 个数（多数为 0 → `—`） | **整个会话目录的文件数** |
| 时间 | 最后快照时间 | 最后快照时间（不变） |

账本数字没有丢：`/archived` 每行仍然带 `ledgerBytes` / `blobCount` / `lastSnapshotAt`，快照清理卡照旧用自己的口径。

新增宿主函数 `measureSessionDirsFor(ids, ctx)`：递归 `stat` 每个会话目录，累加字节与文件数，`MAX_LEDGER_ROWS = 120` 封顶、`LEDGER_FANOUT = 8` 有界扇出、异常静默跳过。它和 `measureLedgersFor` 一样**只在用户刚打开的按需路由里跑，绝不定时**。本机实测：212 个会话目录合计 593,778,490 B（≈568 MB），全量遍历 46 ms。

### 「工作区名称」印出了文件夹名

同一张截图里，工作区列每一行都是 `workspace`。那不是工作区名字，那是路径的最后一段（`C:\Users\...\deepseek-web\workspace`）。注册表里明明写着 `DeepSeek Chat`。

- 新增 `GET /workspace-titles`：把 `workspace.json` 的 `path → title` 映射一次性交给页面（一次小 JSON 读，不扫会话）。
- 客户端 `workspaceName(cwd)`：命中标题就用标题，未命中**退回文件夹名**——错的名字比诚实的目录更糟。`lastFolder()` 保留为兜底。
- `GET /favorites` 顺带补 `cwd`：老的收藏项存的是空串，现在用实时注册表回填，收藏行也能报出工作区。

### 「刷新」在大部分栏里按下去没反应

页头那颗「刷新」原先只做 `refreshFavorites(); loadArchived();`。停在「快照清理」「缓存与未分组」「收藏清单」时点它，屏幕上什么都不变——用户的原话是「刷新也不现实」。

现在它按当前栏分发：

```js
function refreshCurrent() {
  refreshFavorites();
  loadArchived();
  var did = ["归档列表", "收藏状态"];
  if (view === "idle") { loadPreview(idleHours); did.push("候选清单"); }
  if (view === "del") did.push("可删行与占用");
  if (view === "snapshot-usage") did.push("快照统计");
  if (view === "ungrouped") did.push("未分组诊断");
  if (view === "fav") did.push("收藏清单");
  setRefreshTick(refreshTick + 1);
  setRefreshNote("刚刚刷新：" + did.join(" + "));
}
```

两张巡检卡（`SnapshotUsageCard` / `UngroupedCard`）接收 `refreshTick`，各自用 `useRef` 记住挂载时的值，**第一次渲染只记录不扫描**，值变了才真的重扫。所以：

- 打开页面依旧不扫盘（原来的承诺没破）；
- 刷新现在每一栏都有动作；
- 按钮旁边多一行小字「刚刚刷新：快照统计」，**数据真没变也把「我做了这件事」说出来**——按了没反应本身就是一条 bug 报告。

页头按钮的 `title` / `aria-label` 也同步改成「刷新当前栏」，不再谎称只刷归档与收藏。

### 探针

七套合计 **684 条全绿**（0.37.0 是 673）。

`probe-client` 345 条，新增 11 条：

| 断言 | 为什么必须有 |
| --- | --- |
| an archived row shows the size of the whole session directory | 截图里的空列就是这条回归 |
| an archived row counts its files, not just its snapshots | 同上，文件数量 |
| a workspace is named by its title, not by its last folder | 防止印出 `workspace` 这类文件夹名 |
| the size fact measures the whole session directory | `measureSessionDirsFor` 真的走了递归 |
| a session with no snapshots still gets a directory size | 最常见的情况：没账本也必须有数字 |
| an unresolvable id yields no size fact | 解析不到的 id 不许编造 |
| the header refresh reaches the snapshot card | 刷新信号真的连上了 |
| the header refresh reaches the ungrouped card | 同上 |
| an inspector ignores the tick it mounted with | 打开页面不许扫盘 |
| the refresh says what it just did, out loud | 反馈文案不能悄悄消失 |
| the refresh names the tab it refreshed | 六栏都登记进了 `did` |

`measureLedgersFor` / `measureSessionDirsFor` 已加入 `__internals`，宿主探针可以直接驱动它们。

### 升级

必须**完全退出 DSH 再重开**：这次改了 `lib/index.js`（新增路由与两个测量函数）和 `lib/client.js`（行渲染 + 刷新分发），两半都要重新加载。

## 0.37.0 — 2026-11-01

### 七处列表统一成同一套六列

用户的要求原话：「所有的列表都必须有 文件大小 / 时长 / 对话名称 / 文件数量 / 工作区名称 / 时间，全部统一格式」，随后补充「每一栏的列表统一格式显示我刚才说的」。

改造前，同一个对话在不同栏里长得像不同的一条记录：

| 栏 | 文件大小 | 时长 | 名称 | 文件数量 | 工作区 | 时间 |
| --- | --- | --- | --- | --- | --- | --- |
| 0.36.0 快照清理 | 有 | 有 | 有 | 有 | **没有** | 有 |
| 0.36.0 删除归档 | **空字符串** | 有 | 有 | 没有 | 有 | 有 |
| 0.36.0 批量归档 | 没有 | 相对（「40 天前」） | 有 | 没有 | 有 | **没有绝对时间** |
| 0.36.0 未分组体检 | 有（会话日志） | 没有 | 有（另起一行的句子里） | 没有 | 有 | 没有 |
| 0.36.0 孤儿缓存 | 有 | 没有 | 有（句子里） | 没有 | 有 | 没有 |
| 0.36.0 收藏清单 | 没有 | 没有 | 有 | 没有 | 没有 | 没有 |
| **0.37.0 全部七处** | 有或破折号 | 有或破折号 | 有 | 有或破折号 | 有或破折号 | 有或破折号 |

### 一个行组件，不是五份拷贝

`lib/client.js` 新增共用渲染层（在 `lastFolder()` 之后），任何列表都不再自己拼列：

```js
var DASH = "—";
var LIST_COLUMNS = ["文件大小", "时长", "对话名称", "文件数量", "工作区名称", "时间"];
var COL_SIZE = { flex: "0 0 auto", width: "68px" };
var COL_IDLE = { flex: "0 0 auto", width: "62px", textAlign: "right" };
var COL_COUNT = { flex: "0 0 auto", width: "66px", textAlign: "right" };
var COL_WORKSPACE = { flex: "0 1 auto", minWidth: 0, maxWidth: "24%", /* ellipsis */ };
var COL_WHEN = { flex: "0 0 auto", width: "96px", textAlign: "right" };

function dashOr(text)      // 空 -> 破折号，绝不返回空白单元格
function countText(n)      // n<=0 或非数字 -> ""（由 dashOr 补破折号），否则 "N 个文件"
function msOfIso(value)    // ISO 字符串 -> epoch ms 或 null
function ageMsOf(ms)       // 绝对时间戳 -> Date.now()-ms 或 null
function ListHead(props)   // 列标题行；props.lead 时留 13px 给勾选框
function SessionRow(props) // 一行 = lead? | 大小 | 时长 | 名称 | 文件数 | 工作区 | 时间 | tail?
```

**破折号不是装饰。** 一个格子里真的没有数据时打印 `—`，而不是留空或整列省略 —— 空格子会把后面每一列往左挤一格，这正是两套列表最后长得像两套不同 schema 的原因。破折号同时是一个承诺：**没有任何格子是靠偷偷扫盘填出来的**（见「快速上手」栏）。

改造覆盖的七处：

- `PreTickPanel` 的 `p-list`（快照清理 / 删除归档两个勾选表共用）
- `SnapshotUsageCard.rowsOf`（快照清理）
- `ArchiveDeleteCard.buildRows`（删除归档，原来 `sizeText` 是空字符串）
- 批量归档闲置对话的内联候选 `idle-list`（原来是相对年龄，没有绝对时间）
- `UngroupedCard` 的 `list`（原来「建议：…」独占第二行，现在改成右侧徽章，`title` 里带原因）
- `GhostCacheBlock` 的 `g-list`（「置顶」/「已归档」改成右侧徽章）
- 收藏清单 `fav`（原来只有名字和三个按钮）

### 两条列表原来没有真数据，现在补上了

快照清理一直知道字节数和文件数，归档列表和闲置列表只知道标题和时间戳 —— 所以同一行在快照栏有大小、在归档栏是空白。0.37.0 让这两条路由真的去量一次快照账本：

- `lib/snapshot-usage.js`：`measureLedger` 从模块内部函数改为 `export`（原来只能在 `__internals` 里拿到）。
- `lib/index.js`：新增 `measureLedgersFor(ids, ctx)`，返回 `Map<sessionId, { bytes, blobCount, lastSnapshotAt }>`。
- `/archived`：每行新增 `bytes` / `blobCount` / `lastSnapshotAt`。
- `/idle-archive` GET：`sample` 每行新增 `bytes` / `blobCount`（`all` 保持原样，导出文件继续轻量）。
- `/snapshot-usage`：`metaFromCache` 现在多返回 `cwd`，于是快照行终于有工作区列。这次 `cwd` 来自**同一次文件读取**，没有多一次 IO。

**成本政策（不可放宽）**：`MAX_LEDGER_ROWS = 120`、`LEDGER_FANOUT = 8`。`measureLedgersFor` 永远只在 `/archived` 与 `/idle-archive` 被用户点开时调用，绝不自己跑；单次最多量 120 行（页面只渲染 60 行，所以上限看不见），其余行打印破折号；并发扇出固定 8，因为量一个账本要 stat 每个 blob。这条与 0.29.0 的「不得实时统计」硬约束一致：重活只在用户主动点击时发生。

### 顺修

- `lib/client.js` `var SUBTLE_STYLE` 缺 4 空格缩进（0.36.0 引入的格式瑕疵）。

### 探针

七套探针 **673 条全绿**（0.36.0 是 662 条）：

| 探针 | 条数 | 覆盖 |
| --- | --- | --- |
| `probe-client.mjs` | **339**（+5） | 六列标题顺序、破折号占位、行组件唯一性、列常量 |
| `probe-snapshot-usage.mjs` | **89**（+6） | `measureLedger` 导出与 `metaFromCache` 的 `cwd` |
| `probe-filehistory.mjs` | 39 | 快照账本读写 |
| `probe-ungrouped-guard.mjs` | 86 | 未分组 / 孤儿缓存判定 |
| `probe-digest.mjs` | 58 | 摘要 |
| `probe-sidebar-watch.mjs` | 43 | 侧栏归档监听 |
| `probe-delete-ledger.mjs` | 19 | 删除必连带删快照 |

`probe-client` 新增的五条断言，每条都为防一种回归：

- `probe-snapshot-usage` 新增六条，断言 `measureLedger` 是真导出（不是只在 `__internals` 里）且量出的 `bytes`/`blobCount` 与扫描一致，以及 `metaFromCache` 在会话未知时返回空 `cwd` 而不是 `undefined` —— 这两处正是归档/闲置列表六列的数据来源，改坏了只会在运行时静默变成破折号。
1. `the ledger list heads the six shared columns` —— 六个列名都在，且顺序严格递增（位置数组逐项比较）。原来只断言卡标题存在，列顺序可以随便改而无人发现。
2. `a column with no data prints a dash, not an empty cell` —— fixture 的行没有工作区，那一格必须是破折号。
3. `one row component draws every list` —— `React.createElement(SessionRow,` 至少出现 5 次。防止有人图省事在某一栏手写一份自己的列。
4. `the six columns come from one caption component` —— `ListHead` 至少 5 次。
5. `the caption names the six columns in the agreed order` —— 直接断言 `LIST_COLUMNS` 这个常量本身，锁死字面顺序。

同时改了两条旧断言：批量归档候选的年龄列从 `ageLabel`（「40 天前」）换成共用行的 `humanIdle`（「40 天」），断言随之从 `'40 天前'` 改为 `'40 天' && '50 天'` 并新增 `'时长'` 列名检查；第二趟重渲染也必须先 `goToView(..., 'idle')`，因为 0.36.0 起落地页是「快速上手」。

### 升级

- 完全退出 DSH 再重开，宿主才会加载新的 `lib/index.js`（六列与后端补字段都在里面）。
- 已经停在某一栏的页面无需手动切换：面板仍是惰性挂载，但列宽与列名来自同一个常量。

## 0.36.0 — 2026-11-01

### 设置页改名 + 重排：现在叫「归档助手」，六个栏目

用户 2026-11-01 拍板：把设置页重新起名并重排，因为原来的五栏里**按钮长在了错的那一栏**。

| 项 | 0.35.1 | 0.36.0 |
| --- | --- | --- |
| 设置页名称（`settings.section` 标签 + 页头） | 归档收藏 / 归档收藏与管理 | **归档助手** |
| 栏目数 | 5 | **6** |
| 落地页 | 超时归档 | **快速上手** |

新顺序与名称（`VIEW_ORDER`）：

1. **快速上手**（`start`，新）——纯说明卡，没有任何按钮
2. **批量归档**（`idle`，原「超时归档」）
3. **删除归档**（`del`，原「归档清理」）——卡名「删除归档对话（永久）」
4. **快照清理**（`snapshot-usage`，原「快照占用」）
5. **缓存与未分组**（`ungrouped`，原「未分组体检」）
6. **收藏清单**（`fav`，原「收藏列表」）

改名的理由：旧名描述的是**触发条件**（超时、占用），新名描述的是**这一栏会做什么**（批量归档、快照清理、删除）。「快照占用」尤其误导——它听起来像「看看占多少」，其实卡里有删除按钮。

### 「快速上手」栏说了什么

落地页从「超时归档」改成一张只读说明卡。理由很直接：这个页面上每一个按钮都会删东西，第一次打开的人需要先知道六栏各做什么、哪些可逆、红线在哪，而不是被直接丢进一个批量归档控件。

`GUIDE_ROWS` 四节：

- **先分清三件事**：归档（只改状态、不动字节）/ 删快照（进回收站、可恢复、对话还在）/ 删对话（整个目录、永久、不可恢复）
- **六栏分别做什么**：逐栏一句话
- **三条安全底线**：收藏即豁免 / 凡删除都两步（试算 → 确认）/ 重活不自动跑（统计、诊断、扫描都要按键）
- **右上角「刷新」做什么**：只重读归档列表与收藏状态

### 按钮归属纠正：页头「刷新」原来三分之一的时间是死按钮

旧版页头「刷新」的 `onClick` 只有 `refreshFavorites(); loadArchived();` —— 停在「快照占用」或「未分组体检」栏时点它**屏幕不会有任何变化**，因为那两张卡的数据要自己按卡内按钮才扫。

现在 `refreshCurrent()`：

```js
function refreshCurrent() {
  refreshFavorites();
  loadArchived();
  if (view === "idle") loadPreview(idleHours);
}
```

并给按钮补了 `title`「重新读取归档列表与收藏状态（不会触发快照统计或未分组诊断）」与 `aria-label`「刷新归档列表与收藏状态」——**把「它不做的三件事」写进 tooltip**，而不是假装它会做。三件重活（快照统计、未分组诊断、孤儿缓存扫描）刻意留在各自卡内：那是会扫盘的 IO，永远不该被一个全局按钮隐式触发。

### 视觉统一：新增 6 个样式常量，替换全部行内重复写法

```js
var TITLE_STYLE   = { fontWeight: "600", fontSize: "13.5px", lineHeight: "20px" };
var SUBHEAD_STYLE = { fontWeight: "600", fontSize: "12.5px", lineHeight: "19px" };
var HINT_STYLE    = { opacity: .72, fontSize: "12px", lineHeight: "17px" };
var SUBTLE_STYLE  = { opacity: .6,  fontSize: "11px", lineHeight: "16px" };
var ROW_STYLE     = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" };
var INPUT_STYLE   = Object.assign({}, BTN_STYLE, { width: "72px", padding: "4px 8px", cursor: "text" });
```

替换结果：7 处手写 `{ fontWeight: "600" }` 标题 → `TITLE_STYLE`；4 处手写 `{ opacity: .72, fontSize: "12px", lineHeight: "17px" }` 说明行 → `HINT_STYLE`（改完全文件只剩常量定义那一处）；4 处手写页头 `display:flex / space-between / gap:10px` → `ROW_STYLE`；2 处手写阈值输入框 → `INPUT_STYLE`；`statusOn/statusOff`、`p-summary`、「归档来源」→ `SUBTLE_STYLE`。每张卡现在都是同一副骨架：**标题 + 一句话说明 + 控件 + 风险分级**。

同时给三张卡补了原来缺的一句话说明：删除归档卡写「这一栏是永久删除——对话和转录一起消失，进不了回收站」；收藏卡写「收藏是删除侧的唯一豁免」；批量归档卡把说明从重复控件文案改成「归档只改状态、不动任何字节」。

### 修复：孤儿缓存「列表写着保留、确认按钮什么也不删」

用户在本机跑出来 86 条幽灵缓存、4141 KB，**列表上一条一条写着「已归档，保留」/「置顶，保留」，点「确认清理」却一条都没删掉**。根因是两处默认值互相配合：

| 位置 | 0.35.1 | 0.36.0 |
| --- | --- | --- |
| `diagnoseGhostCache` 的 `advise` | `pinned \|\| archived ? "keep" : "delete"` | **`"delete"`** |
| `cleanupGhostCache` 的跳过参数 | `includePinned=false` / `includeArchived=false`（不给就跳过） | **`keepPinned=false` / `keepArchived=false`（不给就删）** |
| 客户端勾选框 | 无 | **「保留已归档 / 置顶的那几条」（默认不勾）** |

为什么必须翻过来：本机 86 条幽灵里 **85 条**带着「已归档」的孤儿标记、1 条带「置顶」——而这些标记指向的对话**早就不存在了**。用一个已消失对象的标记去决定一份缓存该不该留，等于让清理功能永远空转。现在默认全部可删，要留就显式勾框。

兼容处理：旧的 `includePinned` / `includeArchived` 参数名**仍然被接受，但语义不反转**——传 truthy 会被忽略，不会被重新解释成「保留」。同一个词在新旧版本里意思相反是最难查的一类线上问题。

UI 同步：卡名「缓存幽灵」→「**孤儿缓存**」；计数行去掉「默认保留」；列表行尾从「置顶，保留」改成单纯的「置顶」/「已归档」标签；确认框文案改为「…不会删除任何对话——这些会话的目录早就不存在了。」，勾了保留框时追加「已勾选保留的那几条会跳过。」

### 探针

七套合计 **662 条全绿**（0.35.1 是 661）：probe-client **334**、probe-snapshot-usage 83、probe-filehistory 39、probe-ungrouped-guard 86、probe-digest 58、probe-sidebar-watch 43、probe-delete-ledger 19。

`probe-client.mjs` 的改写要点：

- 新增 `renderOnView(key)`：0.36.0 起每张卡都在自己 tab 后面、首次访问才挂载，所以断言前必须先切到那一栏。落地页断言改成「打开就在快速上手」。
- tab 计数 5 → 6、`neverVisited` 4 → 5、标签数组换成新的六个。
- 六处 `cardContaining(tree, /快照占用/)` 与三处 `cardContaining(tree, /批量删除归档中/)` **换成 `panelOf(tree, "snapshot-usage")` / `panelOf(tree, "del")`**：改名之后卡标题与 tab 标签同名，用文本当 marker 会把整条 tab 栏一起匹配进来，取到的作用域里根本没有「试算删除」按钮。

`probe-ungrouped-guard.mjs` 的改写要点：三条 `advise` 断言全部改成 `delete`；默认干跑计划里三条孤儿全在、零跳过；新增 `keepPinned: true` 才留置顶、`keepArchived: true` 才留归档两条反向断言；新增「旧参数名不再改变计划」一条兼容性断言；预算段改成只靠 `maxItems: 1` 触发 `budget-exhausted`。

### 升级提示

宿主半边（`lib/index.js` / `lib/ungrouped-guard.js`）没有热重载，**必须完全退出 DSH 再打开**。浏览器里存着的 `dsh-aff-settings-view` 会保留上次那一栏；如果它指向的 key 已经不存在，兜底到「快速上手」。

## 0.35.1 — 2026-11-01

### 验证：任何一条删对话的路径都会连带删掉快照，一条不落

0.35.0 之后最常见的追问是「从侧边栏删对话，快照也会一起没吗」——
答案是「会，而且不需要开关」。但这是**目录结构**决定的，不是某个开关
决定的，而目录结构最容易在重构里悄悄改变（把帐本移出去、把整目录删除
改成逐文件 unlink），改坏了没有任何测试会红。

因此新增第七套探针 `test/probe-delete-ledger.mjs`（19 条），只测磁盘上
的真实字节：

| 场景 | 断言 |
| --- | --- |
| 帐本位置 | `fileHistoryDir()` 必须落在 `<会话目录>/history-file`，且与转录文件同级 |
| 删对话 | `handleDelete()` 之后会话目录、`history-file/`、`manifest.jsonl` 全部消失 |
| 收藏保护 | 收藏的对话被拒删，**且它的帐本必须完好** |
| 归档≠删除 | 归档事件即使被观察到，开关关着时转录/帐本/blob 一个字节都不许动 |
| 单一删除点 | 全仓库只有一处 `rm(sessionDir`，两条删除路由都委派给它 |

结论（供用户答复）：

- 插件的两个删除入口 —— 侧边栏菜单「删除对话」（`POST /delete`）与设置页
  「批量删除归档对话」（`POST /archive-delete`）—— 都调用同一个
  `handleDelete()`，它执行的是 `rm(sessionDir, { recursive: true })`，
  删的是**整个会话目录**。
- 快照 `history-file/` 是会话目录的子目录 → 必然一起被删，与「归档删快照」
  那个开关无关。
- 反过来，**归档**只是改注册表状态，不动任何字节（0.35.0 起只有在
  「归档后删快照」开关打开时，才额外把该会话的帐本送回收站）。
- 因此「快照会不会跟着没」取决于动作：删对话 = 一定没（不可恢复）；
  归档 = 默认没（0.35.0 起默认会，但进回收站可恢复）。

七套探针合计 **661 条全绿**（0.35.0 是 642）。

## 0.35.0 — 2026-11-01

### 变更：「归档后删除快照」改为安装后默认开启

用户 2026-11-01 决定：归档一个对话，就是它的撤销历史不再值得那些字节的时刻。所以有用的默认值是「已经在做清理」的那一个，而不是「什么都不做」的那一个。

| | 0.34.1 | 0.35.0 |
| --- | --- | --- |
| 策略文件不存在 | 关 | **开** |
| 显式 `enabled: false` | 关 | 关（不变） |
| 显式 `enabled: true` | 开 | 开（不变） |
| 文件损坏 / 读不出 | 关 | 开 |

**没有变的东西**（三条都不变）：

- 仍然只在「用户刚做的一次归档」这个动作上触发。没有定时器、没有体积上限、没有按天数的策略——自动清理 2026-10 被移除后不会以任何形式回来。
- 仍然送 Windows 回收站，可恢复。
- 从「关」再打开仍然要过风险确认框（`我知道风险，打开`）。只有关闭是一步到位的：改主意关掉一个会删东西的开关，不应该需要读一段警告。

### 修复

| 症状 | 原因 | 修法 |
| --- | --- | --- |
| 卡片刚渲染时开关是空的、下一帧才变勾上 | 客户端把「还没读到策略」当成「关」 | 未读（`null`）按默认的「开」渲染 |
| 宿主版本较旧、答不出 `/archive-purge-policy` 时开关静默变关 | `loadPurgePolicy()` 的兜底写的是 `{enabled:false}` | 兜底改为 `{enabled:true}`，与宿主默认一致 |
| 文案说「默认关闭」但实际默认已开 | 0.33.0 的状态行文字 | 开启时写「默认开启」，关闭时写「已关闭」 |

### 探针

六套合计 **642 条全绿**（0.34.1 是 638）：probe-client 333、probe-snapshot-usage 83、probe-filehistory 39、probe-ungrouped-guard 86、probe-digest 58、probe-sidebar-watch 43。

新增/改写的断言：默认开启时复选框是勾上的、状态行写「默认开启」、只渲染不写盘、关掉一步到位写 `enabled:false`、关掉后文案变「已关闭」、重新打开仍需风险确认；宿主侧新增「策略文件不存在读作开」「显式 `enabled:false` 仍能关闭」两条。

### 与「删除对话」的关系（澄清，非本次改动）

删除一个对话走的是 `handleDelete()` → `rm(sessionDir, {recursive:true, force:true})`，而 `history-file/` 就在会话目录内部，所以**删对话一定会连快照一起删**，与这个开关无关。这条对应关系从 0.29.0 起就是这样，本次只是写进文档。

## 0.34.1 — 2026-11-01

### 修复：重启后第一次归档会被当作「基线」吞掉

用户的实测抓到了两个独立问题。他在 16:41:04 让宿主加载 v0.34.0，16:42:22 在侧栏右键归档了一个对话，结果快照没删、日志里连一行都没有。

**原因一（行为正确，但不够明显）**：`archive-purge-policy.json` 根本不存在，也就是开关从来没打开过。默认关时不该删任何东西，这一半是对的。

**原因二（真缺陷）**：观察器把「第一次看到的归档集合」当作基线，而基线事件本身是不处理的。也就是说**每次重启后，第一个被归档的对话一定会被吞掉**——恰好就是「打开开关、马上归档一个试试」这个动作。原来的探针只测了「先种基线，再归档第二个」，所以没暴露。

修法是启动时就把基线装好，不再等第一个事件：`seedArchiveWatch()` 在 `ctx.effect` 里读取实时注册表的 `archivedSessionIds`，并带短暂重试（服务存在但没就绪时 `archivedSessionIds` 会抛 `not started yet`，最多重试 40 × 250ms）。读不到时基线保持 `null`，退化成原来的首事件种基线路径——降级但不会误删。

同时补了两条日志，让下次实测能直接看出问题在哪：

- `sidebar archive watch armed — baseline of N archived session(s)`：启动时基线已就绪；
- `sidebar archive watch seeded a baseline of N archived session(s)`：退化路径生效（说明启动时没读到）。

### 顺手修掉的一个隐患

重试之间的 `setTimeout` 原来带 `unref()`。`unref` 的定时器不会维持事件循环，所以当它是唯一待办时，node 会在 `await` 中途直接退出——探针当场以 `Detected unsettled top-level await` 挂住。循环本身有上界（最坏 10 秒），改成普通定时器即可，代价为零。

### 验证

`test/probe-sidebar-watch.mjs` 从 30 条增至 **41** 条，新增段落专门钉这次的事故：可读注册表在加载期就装好基线并留日志、启动中（`not started yet`）会重试到可读、读不到时基线留空且首事件仍走种基线、非瞬时错误只报一次 warn 不无限重试、以及**「重启后的第一次归档必须被清理，不能被当作基线吞掉」**这条正向断言。六套探针合计 **638 条全绿**（0.34.0 是 627）。

边界未变：默认关闭；只在「归档」动作发生时触发；仍送 Windows 回收站；除归档外不做任何自动清理。

## 0.34.0 — 2026-11-01

### 修复：侧栏右键「归档」现在也会删快照（同一个开关，两条路径都管）

0.33.0 的开关只在本卡片的「归档」按钮上生效，README 甚至专门写了一条边界：
「你在侧栏手动归档的对话，这个开关管不到」。这一条是错的，本版推翻它。

**为什么以前没法做**：`@deepseek-ai/dsh-workspace` 的 `archiveSession()` 本身确实不发任何
事件（对着出厂 asar 核过，全文 `emit` 命中 0）。但归档集合是存在 storage-domain 的
`workspace` 全局记录里的，每次写入都会发一条

    domain/changed  { domain: "workspace", table: "", operation: "put",
                      value: { archivedSessionIds, pinnedSessionIds, workspaceIds, initialized } }

官方自己的 `@deepseek-ai/dsh-api-workspace-controller` 就是靠这条信号感知归档变化的，
第三方 `@agents-anywhere/dsh-bridge-next` 也直接 `ctx.on("domain/changed")`。`ctx.on` 是
普通总线订阅，不限制在发出方那个 fiber 里——所以本插件也能收。

**做了什么**：宿主侧新增 SIDEBAR ARCHIVE WATCH，订阅 `domain/changed`，命中
`workspace` + 全局记录 + `put` 时把新归档集合与上一次做差，差出来的 id 就是「这一次刚被归档的」。
开关（还是那个 `archive-purge-policy.json`，还是默认关）打开时，逐个删它们的 `history-file/`。

**三条安全设计（都是踩过的坑）**：

| 风险 | 处理 |
| --- | --- |
| 第一次收到事件时没有基线，会看起来像「整机所有对话刚被归档」，把所有快照一次扫光 | 第一次 put **只记基线、不删任何东西**（`action: "seeded"`） |
| 本插件自己的 `/idle-archive` 也会触发同一条事件，导致同一个目录被两次送回收站 | `noteSelfArchived(id)` 打 30 秒标记，watch 看到就跳过（`skipped: "archived-by-this-plugin"`） |
| 开关关着时归档的对话，后来打开开关会不会被补删 | 只处理「本次事件新出现的 id」，基线在关着时也照常更新，所以那批对话永远不会被补删 |

删除路径没变：仍是 `cleanupSnapshotUsage` → `sendToRecycleBin`，仍然要求「严格位于 sessions 根内的
`history-file` 目录」，仍然可恢复。不做定时、不做体积上限、不做年龄扫描。

**探针**：新增 `test/probe-sidebar-watch.mjs`（30 条），覆盖 payload 形状过滤、首次只种基线、
开关关时不删只记日志、开关开时只删新归档的、撤回不触发、撤销归档后再归档会再触发、自己归档不双删、
未知会话报错不抛异常、以及 apply() 里确实挂在 `ctx.effect` 内。

**客户端文案**：风险框里那句「你在侧栏手动归档的对话，宿主不发事件，这个开关管不到」已改为
「本卡片的归档按钮和侧栏右键归档都算」，并保留「除归档这个动作外永远不会自动清理」的承诺。

五套旧探针同批全绿：probe-client 331 / probe-snapshot-usage 83 / probe-filehistory 39 /
probe-ungrouped-guard 86 / probe-digest 58，加新的一套共 **627 条**。

## 0.33.0 — 2026-11-01

### 新增：归档后可以顺带删掉快照（默认关闭，这是你 2026-11-01 的决定）

这个版本改了一条此前写死的产品边界：**0.29.0 时明确写过「只做第 1 项，第 2/3/4 项永久不做」，
自动清理一律不做。** 2026-11-01 你提出——既然快照只是「撤销到某一轮」用的，那对话一旦归档
就不再需要撤销，所以归档时顺手把快照删掉是合理的。这个版本按你的要求做了，但把它锁在一个
很窄的口子里：

| 限制 | 为什么 |
|---|---|
| **默认关闭** | 装上不会自己动任何东西；要开必须先在「超时归档」卡片里勾选，还要再过一道风险确认 |
| **只在「本卡片归档」这一个动作里触发** | 不做定时、不做体积上限、不做年龄扫描——那三样仍然永久不做 |
| **仍然送 Windows 回收站** | 走的是和手动删除同一条 `sendToRecycleBin` 路径，误删可恢复 |
| **只对这一次请求里归档成功的会话生效** | `archived.length > 0` 才算，撤回、查看、统计都不会触发 |

⚠️ **边界（必须知道）**：DSH 的 `@deepseek-ai/dsh-workspace` 的 `archiveSession` **不发任何事件**，
所以「你在侧栏手动右键归档」这个动作本插件收不到通知，这个开关管不到它。它只覆盖
**本插件「超时批量归档」卡片上那个归档按钮**归档成功的会话。

### 新增的落点

- 宿主 `lib/index.js`：新增 `archive-purge-policy.json`（第三个独立策略文件，和快照预勾选、
  归档删除预勾选互不影响）；新增 `GET|POST /archive-purge-policy`；`/idle-archive` 响应新增
  `purged` / `purgeBytes` / `purgeFailures`。
- 客户端 `lib/client.js`：`usePreTickPolicy` 之外新增 `loadPurgePolicy` / `savePurgePolicy`，
  「超时批量归档」卡片里加开关 `归档后删除快照开关` + 两段式风险确认；归档结果区多两行
  「顺带删除了 N 个会话的快照（送回收站，释放 X）」/「有 N 个会话的快照没删成（首个原因：…）」。

### 流畅度：面板改成惰性挂载 + 冻结

设置页五个功能之前是「全部渲染、只显示一个」，切标签时五张卡都会跟着重渲染，其中两张带长列表。
现在：

- **没打开过的面板不挂载**（`body = null`）——首帧只渲染你当前看的那一张。
- **打开过但当前隐藏的面板复用上一次的元素引用**（`paintCache`）——React 直接跳过整棵子树，
  阈值输入每敲一键不再连带重渲染另外四张卡。代价是隐藏面板的内容可能落后一帧，但它在变可见的
  那一刻会立即重建，用户看不到。
- 收藏判断从「每个归档 id 各算一遍」改成「懒建一次归一化集合」（309 × 75 ≈ 23k 次比较 → 一次）。

### 修复

- 面板惰性化之后，`ArchiveFavoritesSection` 的挂载 effect 仍然自己手写了一份 `/archived` 请求，
  只拷 `archivedSessionIds` —— 于是新加的 `entries` 被丢掉，卡片显示「归档共 0 条」，要按刷新才对。
  现在挂载 effect 只调用 `loadArchived()`，`/archived` 全插件只有一个读取点。
- 归档来源 `workspace:3` 这种健康来源曾被渲染成「**不可用**：workspace:3」（卡片只认空串、
  `starting` 和 `registry*`）。现在统一走 `describeSource()`，健康来源正常显示「官方工作区记录（3 条）」。
- 探针 fetch stub 的 `/archive-purge-policy` 分支没走统一的 `payload` 返回形状，导致
  `api()` 抛错被 catch 吞掉，表现成「开关刚打开就自己关掉」——这是探针的 bug，已修。

### 验证

五套探针合计 **596 条全绿**：`probe-client` 330 / `probe-snapshot-usage` 83 /
`probe-filehistory` 39 / `probe-ungrouped-guard` 86 / `probe-digest` 58。
宿主策略冒烟 12 条全绿（三个策略互不影响、`enabled:'yes'` 读回 false、策略写盘落在自己的文件里）。

## 0.32.0 — 2026-11-01

### 改动：五个大功能收成一个「功能切换条」，一屏只显示一个面板

设置页原来是把五张卡竖着摞起来：超时归档、收藏列表、归档清理、快照占用、
未分组体检。每张卡自己带一个列表，于是从页首滚到页尾要滑很久，看设置像在读
一份报告。用户要求照语音插件的做法——「选一个功能，只看那个功能」。

这一版把五张卡收进同一个面板容器：

| | 改动 |
|---|---|
| 顶部 | 一排五个功能按钮（`role="tab"`），当前项高亮、`aria-selected="true"` |
| 下方 | 只显示当前功能的面板，其余 `display:none` |
| 记忆 | 选中的功能写进 `localStorage` 的 `dsh-aff-settings-view`，重启回到上次的位置 |
| 兜底 | 存的值不认识就回落到第一个功能，不会白屏 |
| 未知卡片 | 没被认领的卡（将来新增的）仍然照常渲染，不会被静默丢掉 |

**为什么不用「卸载未选中面板」：** 一次扫描结果、一份勾选状态都是组件自己的
state。切走再切回会把它刚跑完的一次统计扔掉。改成隐藏而不卸载，所有护栏仍在
同一条代码路径上运行——没有第二条路径需要同步。

功能顺序（阅读顺序）：超时归档 → 归档清理 → 快照占用 → 收藏列表 → 未分组体检。
前两个是日常真要做的动作，中间两个是磁盘/健康检查，最后一个是只读清单。

### 修复：设置页两块卡都会渲染「试算删除」，按文字找按钮会拿错卡

探针里所有「按标签找按钮」的定位都改成先按面板再找按钮。两张卡都渲染
「试算删除」「确认删除」，只按文字命中会落到先渲染的那张上，请求打到另一条
路由，随后一串断言雪崩式变红（它们看着像功能坏了，其实只是拿到了别的卡的按钮）。

### 验证

五套探针合计 **578** 条全绿（0.31.0 是 570）：probe-client **312**（+8 条切换器断言）
/ probe-snapshot-usage 83 / probe-filehistory 39 / probe-ungrouped-guard 86 / probe-digest 58。

### 边界不变

自动清理仍然永久不做；收藏仍然既不出现在可删列表也不允许删；两个「超时预勾选」
仍然是预勾选而不是自动删除，阈值也仍然各存一份。

## 0.31.0 — 2026-11-01

### 新增：批量删除归档对话也用上了「时间阈值 + 预勾选 + 试算/确认」

0.30.0 把「该删哪些快照」摆进了设置页，但「该删哪些**对话**」还是老样子：
只有一个「批量删除」按钮，按下就把所有「已归档且未收藏」的对话一次性删掉，
既看不到清单，也没法只删一部分。这一版把两张卡合到同一套外壳上。

| 改动 | 说明 |
|---|---|
| **归档对话列表内联** | 「批量删除归档中「未收藏」的对话」卡现在直接列出每一条：不活跃时长 + 标题 + 工作区。数据来自 `/archived` 新增的 `entries` 字段（宿主侧用 `activityCatalogue` 拼出来的），不再需要先导清单 |
| **逐行勾选 + 试算 + 二次确认** | 以前是一键全删。现在必须先勾选，点「试算删除」拿到计划，再点「确认删除」才真的删；宿主侧 `/archive-delete` 会重建候选集，客户端提交的清单只是「想删什么」，不是「删什么」 |
| **独立的「超时预勾选」开关** | 与快照卡同款外壳，但**策略独立存盘**（`archive-delete-policy.json`，阈值也独立）。理由：两次动作的爆炸半径不同 —— 删快照只是失去「撤销到某一轮」，删对话是对话本身没了。共用一个开关会让「为快照设的谨慎阈值」静默授权删对话 |
| **收藏同样受保护** | 收藏的归档对话不进列表，宿主侧 `/archive-delete` 也会把它们挑出来记 `refusedFavorites` 拒绝执行 |

### 修复

- **挂载时的 `/archived` 请求只拷了 `archivedSessionIds`。** 设置页首次挂载时自己手写了一份请求，
  只取 id 列表，新加的 `entries` 被丢掉了 —— 卡片会一直显示「归档共 0 条」，直到用户手动点刷新。
  现在统一走 `loadArchived()`，只有一个读者，新字段只可能在一个地方被忘掉。
- **健康的归档来源被当成故障报。** `loadArchived()` 把来源写成 `"<source>:<count>"`，
  而卡片只把 `registry` 开头认作正常，于是 `workspace:3` 渲染成「不可用：workspace:3」。
  现在按来源值的**前半段**判定健康，`unavailable` / `request-failed` 才叫不可用，
  其余映射成人话（官方实时注册表 / 官方工作区记录 / 会话日志回推 / 上次快照）。
- **删掉了 section 里已经不可达的一套删除代码。** 0.31.0 之前的分区自带 `candidates` + `runDelete()`，
  现在没有任何按钮会调到它，留着只会让下一个读者以为「这里还有一个一键全删的入口」。

### 验证

五套探针合计 **570 条全绿**（0.30.0 是 545）：

| 探针 | 条数 | 覆盖 |
|---|---|---|
| `test/probe-client.mjs` | 304 | 设置页渲染、手动扫描语义、勾选/试算/确认链路、不活跃时间列、收藏摘除、预勾选开关与风险确认、内联候选列表、归档对话卡（同一外壳、独立策略、独立阈值） |
| `test/probe-snapshot-usage.mjs` | 83 | 字节/条数精度、删除护栏、`metaFromCache` 三级回退、`idleMs`、`clampHours` 两端夹取、策略落盘与「非字面 true 一律当关」 |
| `test/probe-filehistory.mjs` | 39 | 快照写入与回滚字节 |
| `test/probe-ungrouped-guard.mjs` | 86 | 未分组体检/硬门/幽灵缓存 |
| `test/probe-digest.mjs` | 58 | 新窗口继续对话的交接书蒸馏 |

### 边界不变

**没有任何定时器、没有体积上限、没有按天淘汰。** 自动清理这条路以前走过，
因为会静默误删被拿掉了，不会再加回来。预勾选开关只是把「哪些行该看」这件事
预先做好，删除永远需要人手点两次 —— 删快照两次，删对话也是两次。

## 0.30.0 — 2026-11-01

### 新增：不活跃时间、可删列表与「超时预勾选」开关（issue #2 的第 1 项，续）

0.29.0 只做了统计 + 手动删除，但只给数字还不够用。这一版把「该删哪些」
这件事直接摆在设置页里，避免用户自己算时间、自己去翻目录。

| 改动 | 说明 |
|---|---|
| **每行显示不活跃时长** | 列表新增一列「N 分钟 / N 小时 / N 天」，超过阈值的行标黄。数据取自投影缓存的最后活动时间（`sessionListMetadata.lastPromptAt` → `timeContext.lastMessageTime` → `identity.createdAt` 三级回退） |
| **超时批量归档卡内联候选列表** | 以前只有「导出清单」按钮，等于要求用户去文件系统看要归档什么 —— **需要导出才能审阅的归档，就是从不审阅的归档**。现在候选直接列在卡里（时长 + 标题 + 工作区），导出仍保留 |
| **收藏项不进可删列表** | 收藏 = 用户明确在意，一律从列表里摘出去，只在汇总行显示「另有 N 个已收藏会话占用 X（已收藏 = 保护，不列入清理）」。**这条护栏在宿主侧也做了**：`/snapshot-cleanup` 会把请求里的收藏项挑出来拒删并记 `logger.warn`，UI 隐藏勾选框只是约定 |
| **「超时预勾选」开关（默认关）** | 打开后，每次点「立即统计」会自动勾上闲置超过阈值的行。**它不是自动删除开关**：删除仍然要「试算删除」→「确认删除」两次点击。开启必须先看风险确认框（说明会勾上什么、删掉后失去什么、收藏永不参与） |

阈值以小时为单位（默认 720 = 30 天），存在 `<state>/snapshot-policy.json`，
读写走独立的 `GET/POST /snapshot-policy` 路由 —— **翻开关不会触发全树扫描**。

### 修复

- `policyNow` 优先读本地 state 而不是扫描回包里的 `policy`。回包里的策略是扫描
  那一刻的快照，用户刚翻过开关时它就是过期的，会让开关看起来「打开后立刻弹回关闭」。
- 「最大一项」改为取**过滤后列表的首行**。收藏被摘出列表后，报告级最大值很可能
  是用户根本选不到的行，原先的写法会读成「最大的那个却不在表里」。
- `humanIdle(null)` 返回 `-` 而不是 `0 分钟`：未知年龄不能读成「刚创建」，
  否则会被阈值选择静默吸进去。
- `metaFromCache` 加入 `__internals`，让探针能直接钉住「未知年龄必须是 null」这条规则。

### 验证

五套探针合计 **545 条全绿**（0.29.0 是 504）：

| 探针 | 条数 | 覆盖 |
|---|---|---|
| `test/probe-client.mjs` | 279 | 设置页渲染、手动扫描语义、勾选/试算/确认链路、不活跃时间列、收藏摘除、预勾选开关与风险确认、内联候选列表 |
| `test/probe-snapshot-usage.mjs` | 83 | 字节/条数精度、删除护栏、`metaFromCache` 三级回退、`idleMs`、`clampHours` 两端夹取、策略落盘与「非字面 true 一律当关」 |
| `test/probe-filehistory.mjs` | 39 | 快照写入与回滚字节 |
| `test/probe-ungrouped-guard.mjs` | 86 | 未分组体检/硬门/幽灵缓存 |
| `test/probe-digest.mjs` | 58 | 新窗口继续对话的交接书蒸馏 |

### 边界不变

**没有任何定时器、没有体积上限、没有按天淘汰。** 自动清理这条路以前走过，
因为会静默误删被拿掉了，不会再加回来。预勾选开关只是把「哪些行该看」这件事
预先做好，删除永远需要人手点两次。

## 0.29.0 — 2026-11-01

### 新增：快照占用统计 + 手动删除（issue #2 的第 1 项）

报告（@ripley-xl）：文件快照没有存储管理 —— 无配额、无保留期、无用量展示，
随会话数量线性增长。

**只做第 1 项，并且永久不做第 2/3/4 项，这是产品决定不是遗漏。**

报告列了四条（他自己按改动大小排序）：

| # | 建议 | 本版 | 为什么 |
|---|---|---|---|
| 1 | 只读用量接口 + 设置页展示 + 手动清理按钮 | **做了** | 只增加可见性和一次手动动作，不动任何自动行为 |
| 2 | 按时间清理归档会话 | **不做** | 自动删除一旦跑起来，误删就是静默的 |
| 3 | `maxBytesPerSession` 超体积丢最旧条目 | **不做** | 同上，且会破坏 manifest 与 blob 的一致性 |
| 4 | 跨会话内容寻址去重 | **不做** | 把 blob 移出会话目录，会话级回滚就多了一层全局状态 |

第 2 项这条路以前走过 —— 正是**因为容易误删，那个功能被拿掉了**，不会再加回来。
所以本版的边界写死为：**统计只能手动触发，删除只能手动执行，任何定时器、
任何体积上限、任何按天数淘汰都不存在。**

**做了什么**

- 新增 `lib/snapshot-usage.js`：遍历 `~/.dsh/sessions/**/history-file/`，
  每个 ledger 报出 `bytes`（blob 字节 + manifest 字节）、`blobCount`、`entryCount`、
  `skippedCount`（`blob:null` 的行）、`firstSnapshotAt` / `lastSnapshotAt`、`title`。
- 新增两条宿主路由：`/snapshot-usage`（只读扫描）与 `/snapshot-cleanup`
  （默认 `dryRun: true`，只有 `confirm: true` 才真删）。
- 设置页「归档收藏」新增「快照占用」卡片：**渲染时不扫描**，
  点「立即统计」才扫一次；结果停在组件自己的 state 里，不会后台反复扫。
  勾选 → 试算删除 → 二次确认 → 真删，删的是 `history-file/` 整个目录，
  走 Windows 回收站（可恢复）。

**性能（对应「不得实时统计、必须手动」这条要求）**

| 指标 | 实测 |
|---|---|
| 全量扫描（本机 59 个 ledger / 26.7 MB / 588 blob / 1248 行） | **62 ms** |
| 第二次扫描 | 49 ms |
| 3 个并发请求 | 46 ms，且三者拿到**同一个**结果对象 |
| 跳过投影缓存查标题 | 25 ms |
| 并发度 | `CONCURRENCY = 32` |

实现上刻意避开了三件拖慢扫描的事：不发同步 I/O 遍历树（全 `node:fs/promises`
+ 手写 `mapLimit` 并发池）、**完全不 `JSON.parse` manifest**（行数用
`charCodeAt === 10` 数、跳过数用 `'"blob":null'` 计数、时间范围只扫首尾
`"time":` 后的数字）、同一 roots 的并发调用合并成一次飞行中的 promise
（`inflight` 表，完成即释放）。

**删除护栏（三层，缺一不可）**

1. `isPathInside(sessionsRoot, dir)` —— 严格子路径，根目录本身也拒（`t === r` → false）；
2. `basename(dir) === 'history-file'` —— 叶子名必须是 ledger 目录；
3. `lstat` 拒符号链接 —— 防止「字符串在树内、实际指向树外」。

宿主侧在删除前**重新扫描一遍**再和页面传来的 id 求交，不信任页面上的计划
（列表和点击之间会话可能已被删或重建）。回收站失败时降级为**改名到
`snapshot_quarantine_<stamp>/`**（同一卷、可手工恢复），任何路径都不会走到
`rm -rf`。

**探针**：新增 `test/probe-snapshot-usage.mjs`（61 条）覆盖测量精度、
「模块里没有 setInterval/setTimeout」、干跑默认值、三条护栏、真实删除只动勾选项。
`test/probe-client.mjs` 新增 28 条覆盖卡片契约（渲染不扫、一次点击一次扫描、
两段式确认、`dryRun`/`confirm` 取值）。

**验证**：五套探针 client 260 + filehistory 39 + ungrouped-guard 86 + digest 58 +
snapshot-usage 61 = **504 条全绿**；`node --check` 四个 lib 文件通过。

---

## 0.28.9 — 2026-11-01

### 修复：会话菜单里插件的行没有 hover 高亮（issue #1）

报告（@ripley-xl）：官方菜单行（置顶会话 / 重命名 / 分叉 / 归档）鼠标移上去会浮出
一层浅灰背景，危险项是淡红；而本插件插入的那几行 —— 「收藏对话」「复制 ID + 路径」
「新窗口继续对话」，以及同一 `MenuRow` 渲染的「删除对话」—— 移上去背景纹丝不动，
看着不像真菜单项。

**根因：类名是字面量，官方是 CSS Modules 哈希名。**

`MenuRow` 当初写的是：

```jsx
className: "itemWrap"
className: props.danger ? "item danger" : "item"
```

并附了一句注释断言「The class names below are the official ones」。**这句话是错的。**
官方前端是 CSS Modules 打包的，发布产物里这些名字都被哈希过。对照实际发货的
`index-BNyAYEM7.css` 实测：

| 插件里写的字面量 | 发货产物里真实存在的类名 |
|---|---|
| `itemWrap` | `_itemWrap_4ub78_90` |
| `item` | `_item_4ub78_90` |
| `itemIcon` | `_itemIcon_4ub78_148` |
| `itemLabel` | `_itemLabel_4ub78_190` |
| `label` | `_label_4ub78_129` |
| `danger` | `_danger_4ub78_226` |

字面量匹配不到任何规则。这些行之所以**布局还是对的**，是因为每条规则同时被写成了
inline style —— 于是问题被完美掩盖，只在高亮上露头。

**第二层原因（就算前一条修好也还高亮不了）：inline `background` 压掉 `:hover`。**

```js
background: "transparent"   // inline style 的优先级高于任何样式表规则
```

官方那层 hover 背景来自 `._item_4ub78_90:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}`。
行内 `background` 是 inline style，优先级高于样式表 —— 所以哪怕把哈希类名补上，
或者往插件自己的 `<style>` 里补一条 `:hover`，也照样被压掉（除非 `!important`）。

**修法：hover 颜色交给 React state，类名换自己的。**

| 位置 | 旧 | 新 |
|---|---|---|
| 类名 | 官方字面量 `itemWrap` / `item` / `itemIcon` / `itemLabel` / `label` | 自有 `dsh-aff-mi-wrap` / `dsh-aff-mi`（danger 追加 `dsh-aff-mi-danger`）/ `dsh-aff-mi-icon` / `dsh-aff-mi-label` / `dsh-aff-mi-caption` |
| hover 来源 | 期望继承官方样式表 | `onMouseEnter` / `onMouseLeave` 改 `hovered` state，动态算 `background` |
| 键盘可达 | 无 | `onFocus` 判 `:focus-visible` → `focusVisible` state；`onBlur` 清 |
| 背景色 | 写死 `"transparent"` | 静止 `transparent`；悬停 `var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.14))`，危险项 `var(--dsw-alias-interactive-bg-hover-danger, rgba(255,107,107,.16))` |
| 危险色 | 写死 `#ff6b6b` | `var(--dsw-alias-state-error-primary, #ff6b6b)` |
| 过渡 | 无 | `transition: background-color .12s ease`（官方行是渐变的，瞬亮显得像闪一下） |
| 布局 | inline | **仍然 inline** —— 不依赖任何样式表，宿主换主题/改产物都不影响 |

两类状态分开存（`hovered` / `focusVisible`）是刻意的：鼠标点击会让按钮 focus 但
不匹配 `:focus-visible`，混成一个 state 会导致点过的行一直亮着；反过来只判 hover
又会让键盘 Tab 过来没有反馈。

顺带修掉 4 处**无效 token**：`--dsw-alias-state-warning-primary` 在
`@deepseek-ai/dsh-client-ui-theme` 的 403 个 token 里**不存在**（真名是
`--dsw-alias-state-warn-primary`）。这 4 处（星标颜色 / ADVISE_COLOR.archive /
未分组摘要 / 批量删除告警）一直只靠 `#ffb454` 兜底，颜色永不跟随主题。

**探针同源修复**

`test/probe-client.mjs` 原来的 `assertMenuRowStructure()` **断言字面量
`itemWrap` / `item` / `itemLabel`** —— 也就是说这套测试把 bug 锁死了：谁想改成
正确写法，测试先红。现在改成反向断言（`HASHED_OFFICIAL_CLASSES` 出现即 FAIL）
并新增 4 组行为断言：静止 `background === "transparent"`、行上有
`onMouseEnter`/`onMouseLeave`、悬停后 `background` 含对应 token、移出恢复
`transparent`。

**验证**：四套探针 client 232 + filehistory 39 + ungrouped-guard 86 + digest 58 =
**415 条全绿**；`node --check` 三个 lib 文件通过。

---

## 0.28.8 — 2026-10-30

### 修复：空白会话被误报成「未分组」

0.28.7 重启后开机自检报了一条：

```
⚠ 1 session(s) will appear under 未分组 in the sidebar (session-02c86ef3-…)
```

查下去发现**侧栏根本没画它**，是我们报错了。那条会话 432 字节、5 个事件
（header + permission/preset + sandbox/mode + approval/policy + session/end-seed）、
零条用户消息 —— 是一个刚建好还没说过话的空白会话。

根因：官方的 `sessionVisible()` 用 `session.blank` 排除空白会话，但 **`blank` 不是
header 字段**。harness 把它写在投影缓存里：

```
storages/session_projcache/sessions/<裸uuid>.json
  → record.rows.sessionListMetadata.val.blank = true
```

guard 只读 header 的 `blank`，所以这种会话在 header 看来完全正常，又不在任何
`workspace.sessionIds` 里 → 被判成游离会话。**报的是假警，而且会让人以为未分组
又复发了。**

修法：在「通过四步排除、即将进入未分组」这一步，额外查一次投影缓存的
`sessionListMetadata.blank`（`readCacheBlank()`，两种文件名拼写都试）。
- 只在候选这一步查 —— 正常成员一次额外 I/O 都不付。
- 读到 `null`（缓存不存在/读不出）时保持「不知道」，不隐藏、不猜。
- 明确 `blank:false` 的会话照常报告并给出真实建议。

guard 版本 1.1.0 → **1.2.0**。

测试：`probe-ungrouped-guard.mjs` 新增第 12 节 7 条断言 —— header 里确实没有 blank
标记、`readCacheBlank` 能在裸 uuid 拼写下找到它、没有缓存时返回 `null` 而不是 `false`、
该会话不再出现在未分组里而是计入 `blankCount`、以及反向用例（`blank:false` 的会话
必须照常报告并拿到 `attach` 建议，不能被静默丢掉）。79 → **86** 条。

四套探针合计 client 204 + filehistory 39 + ungrouped-guard 86 + digest 58 = **387 条全绿**。

## 0.28.7 — 2026-10-30

### 修复：删除对话现在会一并删掉它的投影缓存

0.28.5 只是**事后清扫**幽灵，没堵住制造幽灵的那个口子。真机首启告警从 86 降到 1，
剩下那 1 条是 4 小时前刚产生的（`USB 创建方法`，6254 B，无目录）——顺着它查到了源头：

**我们自己的「删除对话」只删了会话目录，没删投影缓存。**

一个会话是两半组成的：磁盘上的 `sessions/<project>/<id>/`，和
`storages/session_projcache/sessions/<id>.json`。旧实现只删前者，于是下一次开机
运行实例仍然知道这个对话存在（有标题、有 token 数、有对话摘要），但目录已经没了
——它被渲染成「未分组」里一条打不开的行，而且任何目录扫描都找不到它，因为根本没有目录。
**每删一次对话就制造一个幽灵**，这就是「清完又冒出来」的真正机制。

修法：`handleDelete` 删除成功后调用新增的 `dropProjectionCache(sessionId)`，
同时尝试裸 uuid 与 `session-<uuid>` 两种文件名（跨代升级的机器两种拼写并存）。
纯 best-effort，失败只 warn、不中断删除。

测试：`probe-filehistory.mjs` 新增 5 条断言 —— 夹具先造一个「目录 + 缓存文件」都在的会话，
删完之后目录与缓存文件都必须不存在，且 `projCacheRoot` / `dropProjectionCache` 已导出。
33 → **39** 条。四套探针合计 client 204 + filehistory 39 + ungrouped-guard 79 + digest 58
= **380 条全绿**。

兼容性：新增 `projCacheRoot` / `dropProjectionCache` 两个导出供探针白盒验证，
`__internals` 37 → **39**；无新路由、无新配置项、无新 UI。

## 0.28.6 — 2026-10-30

### 修复：开机告警不再为「按设计保留」的幽灵刷屏

0.28.5 上线后第一次真机启动就暴露了一个自己埋的坑：开机硬门报

```
⚠ 86 projection-cache ghost(s) with no session directory (4240793 bytes)
```

可那 86 条正是**置顶 1 条 + 已归档 85 条** —— 清理逻辑按设计永远不会动它们。
于是这条告警会每次开机都刷一遍，而用户打开面板也清不掉，属于「不可行动的数字」。

修法：开机硬门改为只统计**可清理**的幽灵（`advise === 'delete'`），字节数也只累加这一部分；
当可清理数为 0 时降级为 info，并附上保留条数：

```
ghost-cache guard — clean (706 cache files vs 671 session dirs, 86 kept as pinned/archived)
```

> 注：这三个数各自独立——706 是投影缓存文件份数、671 是会话目录个数、86 是当时「不可清理的幽灵」数（幽灵 = 缓存文件里对不上任何会话目录的那部分，≈ 706 − 命中目录的缓存数，**不是 706−671**）。0.36.0 起这个 `, N kept as pinned/archived` 后缀已从日志里整段删除。

这样告警重新变成「真有事才响」，保留项只在 clean 行里作为说明出现。

测试：四套探针仍全绿（client 204/0、filehistory 33/0、ungrouped-guard 79/0、digest 58/0）。
兼容性：只改开机告警的统计口径，路由、返回结构、`__internals`（37）均未变。

## 0.28.5 — 2026-10-30

### 根治：清掉投影缓存幽灵，并让「未分组」默认隐藏

0.28.4 只给了个视图开关，没有解决**为什么清完还会再冒出来**。这一版补上真正的
那一半。

**先说结论**：侧栏那个「未分组」分组里，有一类条目**磁盘上根本不存在**。

- 会话目录 `~/.dsh/sessions/<workspace>/<id>/` 早就没了；
- 但 `~/.dsh/storages/session_projcache/sessions/<id>.json` 还在，里面完整存着
  标题、token 用量、上下文压力、对话摘要、模型选择等 28 个投影；
- 运行中的侧栏照样把它画出来（它读的是缓存里的标题，不需要目录），而它不在任何
  工作区的 `sessionIds` 里，于是落进 stray 分支 → 显示在「未分组」下。

**这解释了一个长期矛盾**：`check-ungrouped.js` 扫目录报 `0 条`，插件 guard 读
registry 也报 `clean`，侧栏却明明画着。两者都只看「磁盘 / 注册表」，看不见缓存幽灵。

**本机实测数据**：缓存 984 份、会话目录 657 个，其中 620 个目录有对应缓存 → **幽灵 364 条（注意 984−657≠364），共 9.77 MB**。
其中置顶 1 条、已归档 85 条。年龄分布：6–24 小时 14 条、1–7 天 32 条、7 天以上 318 条。
最老的一批正是当初「删了会话、缓存没跟着删」的残留——包括 0.28.1 那次我们送进
回收站的 3 个空对话，它们**至今仍在幽灵列表里**，这就是「清完又冒出来」的机制。

**首次清理结果（本机，经用户批准）**：278 条送回收站、**0 失败**、释放 5.28 MB；
缓存文件 984 → 706，剩余 86 条全是置顶 1 + 已归档 85（按默认策略保留）。
侧栏那三条 `1+1` 与 `Session title: "1+1"` 的缓存文件已确认不存在。

**新增：缓存幽灵检测与一键清理**（设置 → 归档收藏 → 未分组体检 → 「缓存幽灵」）

- 「扫描」只读列出孤儿缓存：条数、占用、标题、id，置顶项标注「置顶，保留」。
- 两段式执行：先「试算（不修改任何文件）」→ 再红框「确认清理」。
- 真删走 **Windows 回收站**（`DeleteFile`，可恢复），失败降级到
  `<dshHome>/projcache_quarantine_<stamp>/`。
- **默认跳过置顶项与已归档项**（`includePinned` / `includeArchived` 都默认 false）——
  与诊断给出的「保留」建议保持一致，避免出现「列表写着保留、点确认却删了」这种自相矛盾。
  归档项本来就先被 archived 过滤挡在侧栏之外，清它只省空间、不治症状。
- 清理**不会删除任何对话**——目录都不存在了，本来就没有对话可删。

**新增：开机硬门扩成两道**。原来只在启动 8 秒后跑一次未分组体检；现在紧接着再跑
一次缓存幽灵扫描：有幽灵就 `logger.warn` 报条数/字节并指向设置页，干净就
`logger.info` 打一行 `ghost-cache guard — clean (N cache files vs M session dirs)`。

**变更：「隐藏未分组」默认开启**。0.28.4 需要手动勾选；现在**未设置即为隐藏**，
只有显式写入 `"0"` 才显示。理由：这个分组是官方 UI 里没有主人的兜底桶，用户从没
要求过它，而里面每一条都能从体检卡片里查到并处理。

**实现**：

- `lib/ungrouped-guard.js` 版本 **1.0.0 → 1.1.0**，新增
  `diagnoseGhostCache(ctx, options)` / `cleanupGhostCache(ctx, plan, options)`，
  另抽出 `listSessionDirs` / `readCacheIdentity` / `sendFileToRecycleBin` 三个辅助
  （`readMembership` 也补了 `pinned` 集合）。
- 宿主 `lib/index.js` 新增两条路由 `GET|POST /ghost-cache-diagnose` 与
  `POST /ghost-cache-clean`。后者**不信客户端的 id 列表**：先自己重新诊断一遍，
  再把请求里「已经不再是幽灵」的 id 剔掉并记 warn；且只有
  `confirm === true` 时才允许 `dryRun: false`。
- 客户端新增 `GhostCacheBlock()` 组件，挂在「未分组体检」卡片下方（同一张卡里，
  因为它讲的是同一个问题的另一半）。
- `__internals` 35 → **37** 项。

**性能**：本机缓存 984 份、会话目录 657 个（620 个目录有对应缓存 → 幽灵 364 条，注意 984−657≠364），`diagnoseGhostCache` 实测 **72 ms**
（只读目录名 + 解析每份缓存的 identity，不做 zstd 解压）。

**测试**：`test/probe-client.mjs` 新增 5 条断言（幽灵块已挂载、两条路由都在、
清理必须先进干跑、默认隐藏的 `!== "0"` 语义、localStorage 不可用时仍默认隐藏），
**204 pass / 0 fail**；`test/probe-ungrouped-guard.mjs` 新增 19 条（造 4 份缓存：仍在
磁盘上的一份 + 普通幽灵 + 置顶幽灵 + 已归档幽灵），锁住「目录还在就绝不叫幽灵」、
「只挑出 3 条孤儿」、「置顶/归档单独计数」、「普通幽灵建议删、置顶与归档建议留」、
「干跑不动磁盘也不动 workspace.json」、「`includePinned:true` 才收置顶」、
「`includeArchived:true` 才收归档」、
「越出缓存根的路径拒绝」、「缺 file 的条目只跳过」、「maxItems 封顶」，
**77 pass / 0 fail**；`probe-digest` 58/0、`probe-filehistory` 33/0 全绿。

**兼容性**：两条新路由、guard 新增两个导出、`__internals` 37 项。无新配置项。
宿主与客户端均有改动，**需重启 DSH 生效**。

## 0.28.4 — 2026-10-30

### 新增：在侧栏隐藏「未分组」分组（设置 → 归档收藏 → 未分组体检）

**背景**：0.26.0 的体检能诊断和清理「未分组」，但它只能处理**磁盘上真实存在**的
游离会话。实践中还有一类条目磁盘上根本查不到——它们只存在于投影缓存
（`~/.dsh/storages/session_projcache/sessions/<id>.json`）里，会话目录早已不在。
`check-ungrouped.js` 扫目录、宿主 guard 读 registry，两者都报 `clean`，而侧栏
照样画出这个分组。对这类条目，插件唯一能提供的就是「眼不见为净」的视图开关。

**行为**：设置页「未分组体检」卡片新增一个复选框
「在侧栏隐藏「未分组」分组（连同组头一起隐藏，不删除任何对话）」。
勾选后侧栏底部的「未分组」分组整体消失（组头 + 组内会话行一起），取消勾选立刻恢复。

**为什么是纯视图开关**：

- **不删任何东西**。不调用宿主路由，不写 `workspace.json`，不碰会话目录与缓存文件。
- **不可能误伤真实工作区**。官方给组头打的锚点是 `data-row-key="workspace:<key>"`，
  而未分组桶的 key 是**空字符串**（`UNGROUPED_KEY = ""`），所以选择器
  `[data-row-key='workspace:']` 只可能命中这个无主桶——用户自己建的每个工作区
  key 都非空。
- **隐藏的是容器，不是组头**。官方结构是
  `div.groupSection > [组头 div.projectRow, div[role=group]]`，只藏组头会把会话行
  留在上一个分组下面。插件给组头的 `parentElement` 打 `data-dsh-aff-ungrouped="1"`
  再整块 `display:none`。
- **偏好持久化**。开关状态存 `localStorage['dsh-aff-hide-ungrouped']`，重启后仍生效。
- **卸载即复原**。`stopFilterEnhancer()` 会摘掉 `<html data-dsh-aff-hide-ungrouped>`，
  插件被禁用后分组自动回来，不会出现「藏了但没 UI 能救」的死角。

**实现细节**：三个模块级函数（`readHideUngrouped` / `markUngroupedGroup` /
`applyHideUngrouped`）+ 一条 CSS 规则
`html[data-dsh-aff-hide-ungrouped='1'] [data-dsh-aff-ungrouped='1']{display:none !important}`。
标记函数接进已有的 `markRows()`（侧栏 MutationObserver 每次重绘都会重新打标，所以
分组不会在切换会话/重载列表后闪回）。复选框放在说明段之后、诊断结果之前——想隐藏
的人不需要先跑一次扫描。

**测试**：`test/probe-client.mjs` 新增 4 条断言，分别锁住「只命中空 key 桶」、
「规则受开关属性 gate」、「隐藏容器而非组头」、「偏好持久化」，**199 pass / 0 fail**。

**兼容性**：无新路由、无新配置项、`__internals` 仍为 35 项。纯客户端改动，需重启生效。

## 0.28.3 — 2026-10-29

### 修复：npm 包里混进了两个本地备份文件

**现象**：0.28.2 发布后，`npm pack` 清单里出现 `lib/client.js.bak-20261029-154053`
（86.6 kB）与 `lib/index.js.bak-20261029-154053`（53.2 kB）。这两个文件是改
`lib/` 前留的本地快照，不该出现在公开 tarball 里——内容虽已脱敏（复扫 0 命中），
但多带 140 kB 且暴露内部操作痕迹。

**根因**：`package.json` 的 `files` 里同时写了 `"lib"` 与 `"lib/**/*.js"`。`"lib"`
会把该目录下的**所有**文件都收进去，而 `.gitignore` 里的 `*.bak-*` 对 npm 打包
**无效**（npm 只认 `files` 白名单与 `.npmignore`）。

**修复**：

- `files` 由 `["lib", "lib/**/*.js"]` 收窄为 `["lib/*.js"]` —— 只收 `lib/` 顶层的
  三个真实模块（`index.js` / `client.js` / `ungrouped-guard.js`）。
- 新增 `.npmignore`（`*.bak`、`*.bak-*`、`*.log`、`*.tgz`，以及七个 `.probe-*/`
  探针夹具目录），作为第二道闸门：以后无论 `files` 怎么写，备份与夹具都进不去。

**验证**：`npm pack --dry-run` 清单 19 个文件、**无 `.bak`**；四套探针仍全绿
（`probe-client` 195/0、`probe-digest` 58/0、`probe-filehistory` 33/0、
`probe-ungrouped-guard` 58/0）；`package.json` 严格 JSON.parse 通过。

**为什么升 0.28.3 而不是重发 0.28.2**：npm 同一版本号不可覆盖，`unpublish` 后
24 小时内也不允许重发同号，所以按发布纪律升 patch 版本重发。

## 0.28.2 — 2026-10-29

### 修复：回合进行中插话的消息行上没有撤销 / 编辑 / 删除按钮

**现象**：用户报「撤回等效果按钮怎么不见了」。同一条会话里，一部分用户消息下面
有 `↺ 撤销 / ✏️ 编辑重发 / 🗑 删除` 三个按钮，另一部分完全没有——而且刚发的那条
一定没有。菜单里的「删除对话」「新窗口继续对话」等项都正常，所以不是插件没加载。

**根因**：官方聊天流把人类消息分成两种 flow kind：

| 消息 | `data-chat-flow-kind` | 说明 |
|---|---|---|
| 一个回合开头的提问 | `user` | `turn/start` 之后的第一条 `user/message` |
| 回合进行中的插话 | `steering` | 落在 `next-step` 队列里、被 `inbox-next-step` 领取的消息 |

两种消息**共用同一个 `UserMessageNodeView` 渲染器**（官方
`registerChatNodeRenderers` 里 `key: "user"` 与 `key: "steering"` 指向同一组件），
DOM 结构完全一致，都有 `data-clock="start"` 和 `data-chat-turn`，唯一区别就是
`data-chat-flow-kind` 的取值。而 0.26.0 引入按钮时按 `[data-chat-flow-kind="user"]`
找宿主行，于是所有插话消息都被 `continue` 跳过，永远挂不上按钮。

实测取证（本机一条 13 轮的会话）：日志里 22 条真人消息，按
`agent/inbox/spliced` 的 `data.target` 对齐后是 **13 条 `next-turn`（kind=user）
+ 9 条 `next-step`（kind=steering）**。用户反馈「按钮不见了」的那两条恰好都是
`steering`——不是按钮被删了，是它从来没有出现在插话行上。

**修复**：新增一个共用选择器常量，三处查行的地方全部改用它：

```js
const HUMAN_FLOW = '[data-chat-flow-kind="user"][data-chat-turn], [data-chat-flow-kind="steering"][data-chat-turn]'
```

- `scan()` 挂按钮时用 `row.closest(HUMAN_FLOW)` 找宿主行；
- `enterEdit()` 点击后按轮号现查行时同时匹配两种 kind；
- `openEditor()` 的看门狗 `ensureAttached()` 搬迁编辑器时同样匹配两种 kind
  （否则 React 重渲染后编辑框会搬回不存在的 user-only 节点上，又变成「点编辑没反应」）。

**测试**：`test/probe-client.mjs` 新增 3 条静态契约断言，锁死这个口径——
`HUMAN_FLOW` 常量必须同时含 user 与 steering、`scan()` 必须经它解析宿主行、
并且**源码里不允许再出现任何 user-only 的 `data-chat-turn` 查询**（正则双向检查）。
探针总数 192 → **195**。

### 兼容性

- 无新路由、无新配置项、无 `__internals` 变化（仍 35 项）。
- 仅 `lib/client.js` 与 `test/probe-client.mjs` 改动；宿主 `lib/index.js` 未动。
- 客户端 bundle 无文件监视，**必须重启 DSH 才生效**。

## 0.28.1 — 2026-10-29

### 修复：新窗口继续对话发送失败（`gateway/input-invalid`）

0.28.0 点「开始新对话」后会报：

```
session/prompt: wire field "request" failed boundary validation
(gateway/input-invalid)
```

**原因**：`session.prompt(content, mode)` 的第一个参数会**原样透传**给
`session/prompt` 这条 wire 调用，而它的 `content` 字段在边界上被校验为
**content-block 数组**（`[{ type: 'text', text: '…' }]`）。0.28.0 把 2276 字节的
交接书**字符串**直接传了进去，`z.array(...)` 解析失败，整条请求被网关拒绝。

**表现**：新会话其实已经建好、也已经改名成 `新对话-<原名>`，但交接书没发出去，
窗口里只有一个空对话。

**修复**：发送前把字符串包成单个 text block（数组入参原样保留，编辑重发那条
路径本来就传数组，不受影响）。探针加了一条断言锁住这个包装，防止回归。

**真机验收**：新窗口打开、标题 `新对话-<原名>`、预设继承（`agentPreset` 非空）、
交接书作为第一条消息自动发送、全程 0 条 `gateway/input-invalid` —— 全部通过。

### 已知边界（不修，仅记录）

`新对话-<原名>` 在原标题很长时会丢末尾几个字。这是 DSH 上游
`session-title` 服务的 `maxTitleBytes: 80` 硬上限造成的（按 UTF-8 字节截断，
中文一字 3 字节），**不是本插件加的**：插件原样透传标题。

实测：原标题 `DeepSeek 智能体团队任务：蒸馏消息回滚与侧边栏未分组排查` 为
78 字节，加上 10 字节的 `新对话-` 前缀后 88 字节，被截成 33 字 / 79 字节。
扫描本机全部 574 个会话标题，最长恰好 79 字节 —— 80 是全库天花板。
放宽需改 profile 里 `session-title.config.maxTitleBytes`，会影响所有标题并需重启，
用户判定「侧边栏标题不重要」，故不改。

## 0.28.0 — 2026-10-29

### 新功能：一键新窗口继续对话

长对话最终会走到一个死点：上下文太长，继续聊又慢又贵，还随时可能卡死。
本版给「…」菜单加一行 **新窗口继续对话**，把原对话蒸馏成一份交接书交给新窗口，
**保住用户要求的时间线与任务完成进度，丢掉那 800 次工具调用**。

#### 流程

1. 点菜单里的「新窗口继续对话」→ 宿主只读解析会话日志，生成交接书。
2. 弹窗先告诉你**进度**：「检测到任务进行到 第 N 轮 / 任务清单 2/3 已完成，当前：… / 共 15 条要求 · 812 次工具调用」，
   下面的宽文本框就是**将要发送的全文**，可以直接改。
3. 确认后才真的建会话 —— 建完自动命名为 `新对话-<原名>`、**继承原对话的预设智慧体**、
   打开新窗口并把交接书作为第一条消息发出去。

🔴 **读和写严格分离**：生成交接书是只读的，新建会话只发生在用户点「开始新对话」之后。
只是想看看进度的人，不会莫名其妙多出一个空对话。

#### 交接书里有什么

| 章节 | 内容 | 为什么保留 |
|---|---|---|
| 原对话 | 会话 ID、转录文件绝对路径、工作目录、轮次/要求数/工具调用数 | 需要时能回到原件里翻细节 |
| 用户要求时间线 | **每一条真人消息**（按顺序，标注属于第几轮），单条 600 字符 | 用户要的东西不能丢 |
| 任务进度清单 | 最近一次 `todo/write` 快照，`[x]` / `[~]` / `[ ]` 三态 | 任务完成进度线 |
| 团队任务 | `team/task` 按 id 取最高 revision，含负责人 | 多智能体协作的进度 |
| 最近进展 | 最后一条助手回复 | 接手者知道说到哪儿了 |
| 你现在要做的 | 5 条指令：先复述进度、从进行中的那项接着做、不要重做已完成、关键决策先问、不要复述交接资料 | 让新会话直接干活而不是从头开始 |

#### 交接书里**故意丢掉**什么

工具调用参数、工具返回结果、reasoning 思考块、step/turn 记账、job 帧、subagent 闲聊。
这些占了长日志的绝大部分，而对「继续干活」毫无价值。

#### 两个容易搞错的地方（探针已锁死）

- **steering 注入也是 `user/message`**，但它不是用户要求。只有 `data.source.kind === 'user'`
  才进时间线 —— 否则会凭空多出一条用户从没提过的要求。
- **超长对话的时间线是「中间挖空」而不是「尾部截断」**：保留最早 8 条 + 最近 24 条，
  并在交接书里写明「已省略中间 N 条」。只留尾巴会丢掉最初的立项要求。

#### 新增路由

| 路由 | 方法 | 说明 |
|---|---|---|
| `/session-digest` | POST | 只读。`{sessionId}` → 交接书全文 + 结构化摘要（`turns` / `todoSummary` / `teamSummary` / `timeline` …）。无日志时 404。 |

#### 客户端细节

- 菜单行 id `aff-continue`，order 520（紧跟「复制 ID + 路径」，远离删除）。
- 弹窗复用 `SessionDeleteDialog` 的 state 形状，新增两个字段：`wide`（760px + 等宽字体文本框，
  因为交接书是一篇长文档）与 `confirmDanger`（默认红色只适合删除类动作；「开始新对话」不该被画成危险操作）。
- 预设继承读 `sessions.list.byId[sid].projectionValues.agentPreset`（与官方 `restoreBlank` 同源），
  创建时传 `{workspaceId, agentPreset}`。
- 重命名走官方 `sessions.using(id, {source}, ref => ref.binding.session.rename(title))`，
  失败回退 `sessions.manager.rename`（刚建好的会话可能还没有 retained binding）。
- 发送复用会话管理半边已有的轮询式 `prompt(..., 'queue')`，40 次 × 250ms 等新会话就绪。

### 测试

新增 `test/probe-digest.mjs`（**57 通过 / 0 失败**）：用隔离假 home 造一份「像真对话一样」的多帧
zstd 日志（含 reasoning、tool/call、tool/result、steering 注入、两次 todo/write、两条 team/task
不同 revision、team/member），断言 ①每条真人要求都在时间线、②steering 不进时间线、
③最新 todo 快照胜出且进行中项被点名、④团队任务按 revision 去重、⑤reasoning/tool 结果/工具参数
**都不出现在交接书里**、⑥60 条要求的长对话被挖空并写明省略、⑦交接书不超过 24000 字符预算、
⑧客户端「先读后建」的顺序（`sessions.create` 只出现在 `onConfirm` 内部）。

`probe-client.mjs` 随之从 6 个注册臂变为 7 个（菜单行 3 → 4），断言按新数量更新，**192 通过 / 0 失败**。
`probe-filehistory.mjs` 33/0、`probe-ungrouped-guard.mjs` 58/0 不受影响。

### 兼容性

- `__internals` 由 30 项增至 35 项（新增 `sessionDigest` / `clipText` / `textBlocksOf` /
  `DIGEST_MESSAGE_CLIP` / `DIGEST_PROMPT_BUDGET`），只增不改。
- 不新增插槽：新菜单行挂在已有的 `sidebar.workspaces.session.menu.item` 上。
- 不改官方文件，不写 `workspace.json`。

## 0.27.0 — 2026-10-29

### 菜单精简：删除文案、隐藏官方重复项

- 单会话删除菜单项文案 `永久删除此对话…` → **`删除对话`**。原文案过长，在侧栏「…」菜单里被截断，且末尾省略号让人误以为还有二级页面；真正不可撤销的警示保留在确认弹窗里（「永久删除「xxx」？」/「确认永久删除（不可恢复）」）。
- **隐藏官方内建的「复制 Session ID」行**。该行来自 `@deepseek-ai/dsh-experimental-inspector` 的 `SessionIdMenuItem`（i18n `menu.sessionId`），是本插件「复制 ID + 路径」的重复项。插槽无法移除同级插槽的行，因此在 DOM 层隐藏：按**精确文案**匹配（`复制 Session ID` / `Copy Session ID`，子串匹配会误伤本插件自己的「复制 ID + 路径」），并隐藏整行 wrapper（只藏 button 会留下一条空白 padding），打上 `data-dsh-aff-hidden-official="1"` 保证幂等。

### 测试

`probe-client.mjs` 新增 3 条断言（188 通过 / 0 失败）：重复的官方行被隐藏、隐藏的是 wrapper 而非仅 button、删除行文案为「删除对话」。

## 0.26.0 — 2026-10-29

### 新功能：侧栏「未分组」体检 —— 诊断、一键清理、开机硬门

侧栏底部那个「未分组」分组不是 bug，是官方 `groupByWorkspace()` 的兜底分支：
**任何没有被 workspace 记账的会话都会掉进去**。本版把它变成可诊断、可修、可预警。

先明确一个常被误解的点：**「未分组」和「删除历史对话」没有因果关系。**
官方 `sessionVisible()` 是四步串行判定 —— ① `origin === 'subagent'` 排除 ② 非当前的
blank 排除 ③ 已归档排除 ④ 才轮到「有没有 workspace 记账」。归档集合与未分组是**两条互不相干
的分支**，所以「删了对话 → 归档 id 残留 → 出现未分组」这条链根本不存在。
实测反证：本机 `archivedSessionIds` 里有 98 条 id 指向已经不存在的会话目录，侧栏一直干净。

#### 新增：设置页「未分组体检」卡片

「设置 → 归档收藏」最下方新增一张卡片，三个动作：

| 按钮 | 行为 |
|---|---|
| **诊断** | 只读扫描全部会话目录，按官方四步判定复算出会掉进「未分组」的会话，逐条给出**建议处置 + 理由** |
| **试算（不修改任何文件）** | `dryRun: true`，只回报「将删 / 将归档 / 将登记」清单，磁盘一个字节不动 |
| **确认执行** | 二次确认后才真跑；真跑前**宿主会重新诊断一次**，只处理此刻仍然游离的会话 |

建议处置分四档，卡片按颜色区分：

- **删到回收站** —— e2e 测试夹具，或无任何用户消息且 < 2KB 的空壳
- **归档（保留数据）** —— 有真实内容，但 cwd 没有对应 workspace
- **登记归位** —— 有真实内容，且 cwd 恰好对应某个已存在的 workspace（走 `attachSession`）
- **需人工判断** —— 当前正在用的会话，**永不自动处置**

#### 新增：三条宿主路由（挂在既有 `ROUTE_PREFIX` 下）

| 路由 | 说明 |
|---|---|
| `POST /ungrouped-diagnose` | 只读。返回完整报告（summary / 逐条明细 / unreadable / verdict） |
| `POST /ungrouped-cleanup` | **无 `confirm: true` 时强制干跑**；有则先重新诊断，只对仍游离的 id 执行 |
| `POST /ungrouped-explain` | 返回中文说明「为什么会有未分组、是不是删对话造成的、怎么根治」 |

#### 新增：开机硬门告警

插件启动 8 秒后（`ungroupedCheckDelayMs`，默认 8000）跑一次只读诊断：

- 有游离会话 → `logger.warn`：`⚠ N session(s) will appear under 未分组 in the sidebar`，
  附前 10 个 id，并指路「设置 → 归档收藏 → 未分组体检」
- 干净 → `logger.info`：`ungrouped guard — clean (N session dirs scanned, source=…)`

**为什么是「告警 + 一键可修」而不是「自动删」**：插件无法阻止官方 create 路径产生游离会话
（那是 `WorkspaceRegistry.create()` 的收尾问题），能做的是「每次开机响一次」+「一键可修」。
自动删会话是不可接受的默认行为。该检查**延迟且不 await**，避免把侧栏小瑕疵变成启动失败；
定时器 `.unref()` 并在 `ctx.effect` 里清理。

#### 新增：`lib/ungrouped-guard.js`（自包含模块，763 行）

`diagnoseUngrouped(ctx, options)` / `cleanupUngrouped(ctx, plan, options)` / `explainUngrouped()`。
七道守卫：`missing-id-or-dir`、`action-not-allowed`、`budget-exhausted`（`maxItems`，默认 50）、
`current-session`、`outside-sessions-root`、`refused-symlink`、`not-a-directory`。
删除默认走**回收站**（`Microsoft.VisualBasic.FileIO.FileSystem.DeleteDirectory(..., 'SendToRecycleBin')`），
失败降级为移动到 `<dshHome>/sessions_quarantine_<stamp>/` 隔离区，**绝不硬删**。

#### 新增：`test/probe-ungrouped-guard.mjs` → pass 58 / fail 0

隔离假 home（`DSH_HOME` / `DSH_AFF_SESSIONS_ROOT` / `DSH_AFF_WORKSPACE_FILE` / `DSH_SESSION_ID`
全指向 `test/../.probe-ungrouped`，跑完删除），造 9 条多帧 zstd 会话覆盖四步判定的每一步 + 五类建议 +
两条守卫 + 预算上限。关键断言：默认 dryRun **registry 零调用、emit 零次、9 个目录全在、
`workspace.json` 逐字节相同**；多帧 zstd 只解第一帧的坑有专门回归用例（标记只写在最后一帧）。

#### 性能：诊断从 12.6 s 降到 0.43 s（本机 653 个会话目录实测）

第一版把每个会话日志**逐帧全解**（本机 746 MB / 355 285 帧）才能读到标题，整轮 `diagnoseUngrouped`
耗时 **12 628 ms**，且是同步 CPU 工作 —— 开机自检和点「诊断」都会卡住主线程十几秒。

修复思路：**判定与取正文分开**。四步排除只看 header，而 header 永远在第一帧，所以新增
`readSessionHeader()` 只解第一帧（整轮 50 ms）；只有真正落进未分组桶的那几条（通常个位数）
才调 `readSessionLog()` 解全文取标题。同时保留一条安全兜底：若帧边界没落在行边界上（DSH 自己不会
这么写，手工夹具可能有），第一帧读不出 header 就退回全文解压，**正确性优先于速度**。

`readSessionHeader()` 返回 `{ complete, frames }`：`complete=false` 表示 `text` 只是第一帧，
调用方需要全文须自行升级。新增 6 条断言钉死这条性能契约（含「只解一帧」「不重复解压」「帧边界
切在行中间仍能读到 header」），任何人把全量解压加回来都会立刻红灯。

### 兼容性

0.25.0 的 13 条路由、消息级三按钮、文件快照全部未改动；本版只**新增** 3 条路由与 1 张设置页卡片。
`handleDelete` 的守卫语义**未变**。`__internals` 从 26 项增至 30 项（新增 guard 四个导出）；
guard 内部另导出 5 个读取辅助（`decompressZstdHead` / `countZstdFrames` / `pickLogFile` /
`parseHeaderLine` / `readSessionHeader`）供探针直接白盒验证。

---

## 0.25.0 — 2026-10-29

### 新功能：把 `dsh-session-manager` v1.0.0 的三个能力并入本插件

本版把独立插件 `dsh-session-manager`（v1.0.0）蒸馏合并进来，**一个插件、一套删除实现**。
原插件有三个能力：①侧栏永久删除会话 ②用户消息编辑重发 / 撤销整轮 ③AI 改过的文件自动快照与回滚。
第①项与本插件已有的 `aff-delete` 重复，因此**没有移植**（见下「为什么只留一套删除」）。

#### 新增：消息级操作（转录区 DOM 注入）

在每条**用户消息**的官方复制按钮之后，追加三个按钮（顺序 `[↺ 撤销][✏️ 编辑][🗑 删除]`）：

| 按钮 | 行为 |
|---|---|
| ✏️ **编辑重发** | 内联编辑框，可拖入文件 / 粘贴图片（最多 10 个附件、单个 8MB）；发送后截断到该消息之前并重发 |
| ↺ **撤销整轮** | 回退到该轮之前，**默认同时回滚这一轮被 AI 改过的文件**；确认框列出将被回滚的路径，可取消勾选只回退对话 |
| 🗑 **删除消息** | 只回退对话，**不动文件**（语义上与「撤销」区分开） |

锚点是每条消息上唯一的 `[data-clock="start"]`，归属取 `[data-chat-flow-kind="user"]` 祖先；
配 `MutationObserver` 重扫，流式新消息也会补按钮。**不依赖任何 CSS 模块哈希。**

#### 新增：宿主端文件快照

- 每次 `write` / `edit` / `str_replace_editor`（`command !== 'view'`）调用**之前**，
  把文件当前字节按 **sha256 内容寻址**存进
  `~/.dsh/sessions/<ws>/<session>/history-file/blobs/<sha256>`，
  并往 `history-file/manifest.jsonl` 追加 `{seq,turn,time,tool,path,blob}`。
- `blob: null` = 当时文件不存在 → 「还原」等于**删掉**它。
- 回滚取每个 path 上 `seq > keepSeq` 的**最早一条**记录还原，然后消费掉用过的 manifest 条目
  与因此变孤儿的 blob（回滚过的会话不会越滚越大）。
- 没有快照的老会话走**日志反推**兜底：`edit` 换回 `old_string`、`str_replace_editor create` 删文件、
  `str_replace` 换回 `old_str`、`insert` 移除 `new_str`；`write` 无法反推 → **点名文件的告警**。

#### 新增宿主路由（3 条，全部挂在既有 `ROUTE_PREFIX` 下）

| 路由 | 作用 |
|---|---|
| `POST /session-turn-info` | 某轮的用户原文、该轮改过的文件清单、以及 fork 边界 `beforeSeq` |
| `POST /session-files-restore` | 回滚某个 `keepSeq` 之后被改过的文件（首轮边界为 `-1`） |
| `POST /session-replace` | fork 接替之后退掉原会话（**单 id**，内部走 `handleDelete` 的 `replace` 模式） |

原插件的 `/api/session-delete` 六步逻辑**没有单独保留** —— 删除收尾统一走本插件已有的
`handleDelete`（守卫更全：六道 + EBUSY/EPERM 重试 + 收藏保护）。

#### 新增：`shell.overlay` 插槽（唯一新增插槽）

id `aff-session-confirm`，order 100，承载编辑/撤销共用的确认弹窗。
**没有**移植原插件的删除行内按钮与删除菜单项 —— `aff-delete` 仍是唯一的删除入口。

#### 客户端 `exports.inject` 扩展

`["slots"]` → `["slots", "sessions", "uiWorkspace", "workspaces", "fileUpload"]`。
每个服务只被转录按钮注入器使用；任一缺失时**降级而不崩**（所有调用点都 optional-chain 或守卫）。

#### CSS 命名空间

原插件全部 `dsh-sd-*` 类名统一改为 **`dsh-aff-sd-*`**，避免与既有 `dsh-aff-*` 样式冲突；
样式表注入到独立的 `<style data-plugin="dsh-archive-favorites-forge">`
（这个属性是 hovercard 抑制逻辑的查找键，因此**其它样式表不得占用它**）。

#### 为什么只留一套删除（而不是两套并存）

两个插件都有删除能力，但本插件那份更健壮（六道守卫、symlink 检查、EBUSY 重试、收藏保护、
`api-session/removed` 事件）。并存会得到两个删除按钮、两条代码路径、两套守卫语义。
所以本版**只保留本插件的 `handleDelete`**，并给它加了一个**显式** `options.replace` 参数：

- `replace: true` 时**只跳过「收藏保护」这一条** —— 理由：收藏的语义是「这条对话要留着」，
  而 replace 场景里被退掉的恰恰是**已经被自己的 fork 取代的那一条**，且陈旧的收藏键在读取时本就会被忽略；
- **其余守卫全部保留**：必须在 sessions 根内、不能是根本身、非符号链接、必须是目录、EBUSY/EPERM 重试；
- 它是**独立路由 `POST /session-replace` 上的显式参数**，所以 `/delete` 的请求体无法把它关掉。

### 已知限制（写进 README 了，这里再列一次）

- **只跟踪三个工具**（`write` / `edit` / `str_replace_editor`）。终端命令、脚本、格式化工具
  改的文件**没有快照也没有日志记录**，撤销看不到。
- **只记录绝对路径**；相对路径一律跳过（无法从转录得知正确基准目录，猜错会改错文件）。
- **单文件 > 8MB 跳过**（一个版本一份 blob，上限防止一轮写满磁盘）。
- **回滚会覆盖当前内容** —— 还原的是该轮开始前的字节，此后手改的内容会丢。
- **编辑框只预填消息正文**，原消息附件不带过来（附件句柄按会话隔离，复制会变悬空引用）。
- **撤销会删掉原会话**（fork + 退掉原会话，不保留隐藏分支）。

### 测试

- `node --check lib/index.js` → 0；`node --check lib/client.js` → 0；
  `node -e "import('file:///.../lib/index.js')"` → 导入成功（`inject=["webServer"]`，26 个 internals 键）。
- `node test/probe-client.mjs` → **pass 179 / fail 0**（0.24.4 基线 177；新增 2 条断言：
  overlay 数量、overlay id）。
- 探针同步更新：React stub 补 `useRef`（确认弹窗需要稳定可变盒，真 React 按 hook 槽位绑定，
  stub 返回新对象会静默破坏焦点还原）；插槽计数断言 5→6、distinct slot name 3→4。
- **新增 `test/probe-filehistory.mjs` → pass 33 / fail 0**。`probe-client.mjs` 只能证明客户端契约，
  `node --check` 只能证明语法；而「撤销会把文件也还原吗」是关于磁盘字节的断言，只能拿磁盘字节来验。
  该探针在 `DSH_AFF_*` 覆盖的隔离假 home 里造多帧 zstd 会话日志（**每事件一帧**，与真实写入同形，
  单帧夹具会让只在真会话上失败的解码器蒙混过关），复现「先发 `tool/call` → 快照 → 写入落盘」的真实时序，
  覆盖：日志解码/丢头行、`beforeSeq` 取 `turn/start` 之前一个事件、快照存**改前**字节、
  `blob: null` = 当时不存在（回滚即删除）、边界条目保留（因此可二次更深回滚）、
  从日志反推兜底、`write` 不可反推时只告警不猜、以及 replace 模式只跳过收藏守卫。

### 兼容性

原有 10 条路由、4 处插槽注册、收藏/归档/超时归档/导出/揭示/会话信息/删除/设置页全部未改动。
`/delete` 的守卫语义**未变**（`replace` 只有内部调用者能传）。

---

## 0.24.4 — 2026-10-19

### 文档纠偏（无功能改动）

**纯文档/元数据版本**：`lib/index.js` 与 `lib/client.js` 逐字节未改（与 0.24.3 完全一致），
只修正了与代码真实行为不符的文案，并裁掉一份重复的中文 README。

#### 逐处对照

| # | 位置 | 原写法 | 实际行为 | 代码取证 |
|---|---|---|---|---|
| 1 | `locale/zh.json:4` | 「把**收藏的回复**整理成可浏览的归档，支持**分组、标签**与一键导出。」 | 收藏对象是**对话（conversation/session）**，不是「回复」；**没有分组功能，也没有标签功能** —— 全仓库 `lib/*.js` 里不存在任何 tags/folders 数据结构、路由或 UI | `grep -rn "tags\|folders\|标签\|分组" lib/*.js` 只命中 3 处，全部与插件功能无关：`lib/index.js:1028` 导出时 cwd 为空落 `'未分组'` 兜底；`lib/client.js:743/750` 是识别**官方**视图选项菜单的文案特征串 |
| 2 | `locale/en.json:4` | "Turn your favorite **replies** into a browsable archive with **folders, tags** and one-click export." | 同上：对象是 conversation，folders/tags 不存在 | 同上 |
| 3 | `README-es.md:3` | 同一句错误 slogan（folders, tags, replies） | 同上 | 同上 |
| 4 | `README-pt.md:3` | 同一句错误 slogan（folders, tags, replies） | 同上 | 同上 |
| 5 | `README-hi.md:3` | 同一句错误 slogan（folders, tags, replies） | 同上 | 同上 |
| 6 | `package.json` `description` | "Favorites, copy id+path, per-session delete, idle batch archive …" 中文「为 DSH 对话增加收藏、复制 ID+路径、单条删除、超时批量归档与收藏筛选。」 | 内容基本对，但漏了**导出清单**（`/export-list`）与「永久删除」「带护栏」这些真实措辞 | 路由共 10 条见下；导出 5 列见 `lib/index.js:1010` |
| 7 | `README-zh.md`（862 B，连字符） | 重复的中文 README：无人链接、文案与 `locale` 同源同错，正文全是「本节内容详见 English README」的空壳 | 真正的中文文档是 `README.zh.md`（8386 B，被 `README.md:13` 的 `[简体中文](README.zh.md)` 链接，内容正确完整） | `grep -rn "README-zh"` 除自身外只被 `package.json:25` 的 `files` 与 CHANGELOG 0.24.3 记录提及 |

#### 修正后的事实基线（本次重新逐项核验）

| 项目 | 实测值 | 取证位置 |
|---|---|---|
| 路由前缀 | `/plugins/dsh-archive-favorites-forge` | `lib/index.js:64` |
| 子路由 | 10 条：`/status`、`/favorites`、`/archived`、`/idle-archive`(GET+POST)、`/unarchive`、`/export-list`、`/reveal`、`/favorite`、`/session-info`、`/delete` | `lib/index.js:801/814/824/869/948/975/1052/1090/1107/1115` |
| 批量删除上限 | `maxDeletePerCall` 默认 **500** | `lib/index.js:476` |
| 官方插槽 | 4 处注册：`sidebar.workspaces.session.menu.item`×3、`sidebar.workspaces.session.row.action`×1、`settings.section`×1 | `lib/client.js:1703/1711/1722/1732/1742` |
| 删除护栏 | 6 道：收藏拒删、路径越出 sessions 根拒删、sessions 根本身拒删、符号链接拒删、非目录拒删、单批上限 | `lib/index.js:495/516/520/525/529` + `476` |
| 导出列 | 5 列：对话名称 / 对话ID / 所属工作区 / 闲置时长 / 最后活动时间 | `lib/index.js:1010` |
| 选择器 | 零 CSS 模块哈希，全部走 `data-row-key` / `role` / `aria-*` / `data-dsh-aff-*` | `lib/client.js:596/643/664/685/849` |
| 探针 | `node test/probe-client.mjs` → **pass 177 / fail 0** | 本地实跑 |

#### 教训

**功能清单必须从代码里长出来，不能从上一版文案里继承。**

这五个文件的错误 slogan 是同一句话的五次复制 —— 只要有人先把「分组、标签」写进一处，
`locale/en`、`locale/es`、`locale/pt`、`locale/hi` 就会跟着一起错，而它们互相引用、互相"印证"，
读起来毫无破绽。真正能证伪它的只有一条命令：`grep -rn "tags\|folders" lib/*.js`。
更隐蔽的是，这条 grep **确实会命中**（导出兜底的 `'未分组'`、官方菜单识别用的 `"分组方式"`），
如果只看「命中数 > 0」就断定功能存在，反而会被假阳性骗过去 ——
**判断标准必须是「命中的那行是否实现了这个功能」，而不是「有没有命中」。**

另有一条同源教训：**两份同名（仅差连字符）的 README 必然漂移**。
`README.zh.md` 与 `README-zh.md` 并存期间，正确的那份没有任何人引用错误来源，
错误的那份却进了 `package.json` 的 `files` 白名单，一路发到 npm 上。
包内文档只应有一个真源；重复即负债。

### Documentation corrections (no functional changes)

**Documentation and metadata only** — `lib/index.js` and `lib/client.js` are byte-identical to 0.24.3.
Only prose that contradicted the code was rewritten, and one duplicate Chinese README was retired.

| # | Location | Was | Actually does | Evidence |
|---|---|---|---|---|
| 1 | `locale/zh.json:4` | "…整理成可浏览的归档，支持**分组、标签**与一键导出" | Favourites hold **conversations**, not replies; **there is no grouping and no tagging** — no data structure, route or UI for either | `grep -rn "tags\|folders\|标签\|分组" lib/*.js` hits exactly 3 unrelated lines: `lib/index.js:1028` falls back to `'未分组'` when a session has no cwd; `lib/client.js:743/750` are text markers used to recognise the **official** view-options menu |
| 2 | `locale/en.json:4` | "favorite **replies** … with **folders, tags**" | Same: conversations, and no folders/tags exist | same |
| 3–5 | `README-es.md:3`, `README-pt.md:3`, `README-hi.md:3` | the identical wrong sentence, four times | same | same |
| 6 | `package.json` `description` | omitted the list export and the guarded/permanent wording | now names all six real features bilingually | routes below; export columns at `lib/index.js:1010` |
| 7 | `README-zh.md` (862 B) | duplicate Chinese README, unreferenced, empty shell | the real one is `README.zh.md` (8386 B), linked from `README.md:15` | only `package.json:25` `files` and this changelog mentioned it |

Removed `README-zh.md` from the package (`mv` to `~/.dsh/backups/archive-forge-docs-20261019/`,
not deleted outright) and dropped it from the `files` allowlist.

**Lesson.** A feature list must be derived from the code, never inherited from the previous
release notes. The same sentence was copied five times, so the five files corroborated each other
and read as perfectly consistent. The only thing that could falsify it was one grep — and that grep
*does* match (the `'未分组'` export fallback and the official-menu marker `"分组方式"`), so
"matches > 0" would have been a false positive. **The test is whether the matched line implements
the feature, not whether anything matched.** Second lesson: two READMEs differing by one hyphen
will inevitably drift; the wrong one shipped to npm because it alone was in `files`.

---

## 0.24.3 — 2026-10-14

### 合规性改进（无功能改动）

本次为**纯元数据与文档改动，未触碰任何运行代码**（`lib/*.js` 与上一版逐字节一致）：

- **包元数据**：`engines.node` 对齐 DSH 运行时（`^22.19.0 || >=24.0.0`）；补 `packageManager`；`files` 白名单补上裸目录 `lib`、`locale/*.json`、`icon.svg` 与多语言 README；`exports` 补 `./locale/*.json` 与 `./icon`。
- **交付元数据**（官方插件契约要求）：新增 `locale/en.json` 与 `locale/zh.json`（含 `meta.title` / `meta.description`），新增 `icon.svg`（插件管理器显示用图标，不再显示裸 id）。
- **多语言文档**：新增 `README-zh.md` 中文说明；`README-es/pt/hi.md` 标题与主 README 对齐。

以上改动使插件通过官方 `dsh-plugin-dev check` 全部检查项（`P=12 F=0 W=0`）。

### Compliance improvements (no functional changes)

This release is **metadata and documentation only — no runtime code was touched** (`lib/*.js` is byte-identical to the previous version):

- **Package metadata**: `engines.node` aligned with the DSH runtime (`^22.19.0 || >=24.0.0`); `packageManager` added; `files` allowlist now includes the bare `lib` directory, `locale/*.json`, `icon.svg` and the multi-language READMEs; `exports` gained `./locale/*.json` and `./icon`.
- **Display metadata** (required by the official plugin contract): added `locale/en.json` and `locale/zh.json` with `meta.title` / `meta.description`, plus `icon.svg` so the plugin manager shows a real name and icon instead of a bare id.
- **Multi-language docs**: added `README-zh.md`; `README-es/pt/hi.md` headings aligned with the main README.

With these changes the packages pass every official `dsh-plugin-dev check` item (`P=12 F=0 W=0`).

---

## 0.24.2 — 2026-10-10

### Added

- **Screenshots** of the three surfaces, committed under `assets/` and embedded
  in both READMEs. They are listed in the package `files` whitelist, so the npm
  page shows them too — an asset missing from that list reaches GitHub but not npm.

### Fixed

- The settings card could print 「归档来源：读取中…」 **directly beneath a real
  count**. Both values come from the same response, so a visible count proves the
  read already succeeded; the empty initial state contradicted the number above it
  and read as a stuck spinner. When the list is present but the source string is
  not yet set, it now says so instead.

## 0.24.1 — 2026-10-10

### Fixed

- **`peerDependencies` silently excluded the installed harness.** The range
  `>=0.1.7-rc.1` matches only the `0.1.7` tuple under node-semver's pre-release
  rule, so it rejects `0.2.0-rc.2` — the version this plugin is built and tested
  against — and a consumer would hit `ERESOLVE`. Verified with `semver`:
  `satisfies("0.2.0-rc.2", ">=0.1.7-rc.1")` is **false**, while the corrected
  range `>=0.1.7-rc.1 <0.2.0-0 || >=0.2.0-rc.1` is **true**. The range now
  carries an explicit pre-release branch on the `0.2.0` tuple.
- The README no longer points at a nonexistent `README.zh-CN.md`; a real
  Chinese README now ships as `README.zh.md`.

### Removed

- The dead `/turn-counts` host route and its helpers. The client stopped calling
  them when the conversation-length sort was removed, leaving an endpoint with
  no consumer.

## 0.24.0 — 2026-10-10

First public release (GitHub + npm).

### Added

- **Favourites** for any conversation, archived or not: a sidebar 「…」 menu row
  plus an inline ☆ star on the row, applied optimistically. Persisted host-side
  to `~/.dsh/data/dsh-archive-favorites-forge/favorites.json`, so the set is
  shared across the desktop shell, a phone view and a remote browser (renderer
  `localStorage` is origin-scoped and would not be).
- **Copy id + path**: one row copying the session id and the transcript's
  absolute path.
- **Per-conversation permanent delete**, behind a confirmation. After a
  successful delete the host emits the harness's own `api-session/removed`
  event, so the sidebar row disappears immediately.
- **Idle batch archive** (超时批量归档): archives every unarchived conversation
  quiet for more than N hours, with one-click undo. The threshold is in hours
  and persists in `localStorage`.
- **Export list**: a tab-separated `.txt` with 对话名称 / 对话ID / 所属工作区 /
  闲置时长 / 最后活动时间, plus **复制路径** and **在文件夹中打开** actions. The
  reveal route is restricted to the plugin's own export folder.
- **Favourites filter** in the official view-options menu: 「仅显示收藏（已归档）」
  and 「仅显示收藏（未归档）」, each delegating the archive axis to the harness's
  own filter row and adding only the favourites axis.
- **Batch delete** of archived-and-unfavourited conversations, with per-id
  reporting, a batch cap, and a dry count shown before acting.
- **Delete guardrails**: favourites refused, resolved paths outside the sessions
  root refused, symlinks refused, the sessions root itself refused.

### Fixed

- Reading `ctx.config` without declaring it threw `cannot get property "config"
  without inject`, which made every delete fail before touching a file.
- The project-directory encoder collapsed separator runs into `C--Users`
  instead of `C-Users`, handing "copy path" a nonexistent file.
- The transcript resolver only tried the bare-uuid directory form, silently
  failing for sessions whose directory carries the `session-` prefix.
- Session ids are spelled both `session-<uuid>` and `<uuid>` in the same store;
  every comparison now normalises both sides.
- The sidebar-hiding rule was not gated on the favourites set having loaded, so
  it could hide the entire conversation list.
- The favourites filter and the archive filter shared one readiness flag, so an
  archive-set failure silently disabled the whole filter. They are now two
  independent gates.
- A row's selection tick is a bare `<svg>` on the selected row only; testing for
  a descendant `svg` never matched, leaving the harness's tick on cloned rows.
- Candidate lists are intersected with what the sidebar actually lists, so an
  archived-but-unrendered session is never counted or acted on.
- Blank sessions (the provisional New Session slot) are excluded from every
  candidate list — they have no content to archive and the sidebar hides all but
  the current one, so a list containing one could not be verified.
- Exported rows now use the sidebar's own wording for untitled conversations
  (`新会话` / `未命名`) rather than a third spelling, and carry the owning
  workspace so an untitled row can still be located.

### Removed

- The conversation-length (turn-count) sort and its `/turn-counts` host route —
  removed on request, and the host route was dead code once the UI was gone.


