# NoCode Design System v0.3

[打开组件展示页](http://127.0.0.1:8000/design-system/) · [CSS tokens](tokens.css) · [UI 审查](../docs/UI审查.md)

这是当前原型的提取版，已完成第一轮可读性与键盘细节打磨。规范分为：**已接入**（现有页面共享）、**已记录**（为后续复用准备）、**待改进**（审查发现，尚未改变产品行为）。

## Font weights (2026-12-10)

Body copy, descriptions, supporting information, regular form text, and card captions share `--font-weight-body: 400` across the product and component catalog. Headings, selected controls, and other emphasized text use 500. These are the two supported UI font weights.

## Action buttons (2026-12-10)

Primary and secondary actions use flat fills and capsule corners through `--radius-button`. Primary actions use the dark action color and secondary actions use a white surface with a neutral outline. Hover and pressed states change the fill. Buttons have no gradient, highlight, shadow, or vertical movement. Compact actions follow the same shape.

## 当前字号与色彩（2026-11-25）

此节覆盖下方 v0.3 的历史数值。统计范围为产品的 `index.html` 内联样式、`interactions.css`、`buttons.css` 与共享 tokens，不包含案例叙事页、图片像素、头像自动配色和 Safari 交通灯颜色。

| 角色 | 字号 | 用法 |
| --- | --- | --- |
| 页面标题 | 20px | 项目、作品等页头 |
| 弹窗 / 分区标题 | 16px | 对话框、主要分区 |
| 正文 / 项目名称 / 控件 | 14px | 项目行名称、卡片名称、表单 |
| 辅助信息 | 13px | 模版、作品、数量、作者、日期、提示 |

常规文字 14px、辅助文字 13px；同类标题、导航、列表、表单和菜单共用这两个字号，不按页面或桌面视口单独覆盖。标题层级 16 / 20px 保留。首页副标题、提示词和卡片作者／数量的 400 字重保留。

所有产品字号声明引用共享变量，不再散落写 px；唯一的 5px 档位仅用于封面内的模拟工具栏。

| 颜色语义 | 值 | 规则 |
| --- | --- | --- |
| 正文 | #202321 | 标题与正文，项目名称以字号和字重区分 |
| 辅助 / 占位 | #626863 | 作者、日期、路径、提示，避免过淡灰字 |
| 表面 | #FFFFFF / #FAFAFA / #F5F5F5 | 内容、弱表面、输入填充 |
| 结构边框 | #E3E3E3 / #EDEDED | 常规描边 / 弱分隔线 |
| 树状层级线 | #E4E8E4 | 装饰性的项目—模版关系 |
| 品牌 | #3DFCC1 | 品牌装饰，不能替代错误或成功状态 |
| 焦点 | #13806E | 键盘与表单焦点 |
| 信息 | #315BB5 / #EAF1FF | 信息文字 / 浅底 |
| 成功 | #267046 / #EEF5EF | 完成状态文字 / 浅底 |
| 危险 | #B62E42 | 错误与删除 |
| 主按钮文字 | #FFFFFF | White text on flat dark capsule buttons |

静态统计：界面字号从 13 档收敛为 4 档；规范化后不重复的硬编码十六进制色值从 169 个减至 126 个。后者仍包含投影透明度、按钮高光与渐变色阶，不能理解为 126 种业务语义颜色。相同灰度可因“文字 / 描边 / 表面”而引用不同语义变量。

清理未使用的字体与颜色变量；未自动删除 CSS 选择器，因为页面结构由 JavaScript 生成，静态未命中不能证明未使用。未使用的尺寸与间距变量保留为既有契约，不扩大到本次清理。

明细见 [UI 样式统计](../docs/UI样式统计.json)。这是源码检查结果，未进行新的浏览器截图、计算样式或完整对比度验收。

## 1. 设计方向

设计、产品及非研发协作者通过项目和模板开始持续开发。界面语气：轻盈、柔和、清晰。依据用户确认和 `docs/改版思路.md`、`docs/视觉风格约定.md`。

- 信息清晰，装饰朦胧：柔焦仅用于封面，文字、图标、输入边界不能一起模糊。
- 浅灰侧栏组织工作，白色内容区承载任务，深色主按钮表达主要动作。
- 青绿用于少量品牌/焦点/状态；封面的蓝、绿、橙、紫不是操作语义色。
- 灰色桌面与 Safari 顶栏属于展示外壳，产品内页不能套用其阴影与尺寸。
- 卡片类型服务于任务：项目展示集合、作品展示单一产物、模板突出“创建作品”。

## 2. 文件与接入方式

| 文件 | 职责 | 状态 |
| --- | --- | --- |
| `tokens.css` | 语义颜色、字体、空间、尺寸、圆角、阴影、柔焦与动效 | 颜色、圆角、字体、封面参数已被产品引用；其他参数已记录待逐步迁移 |
| `index.html` | 可浏览组件与封面样本 | 已生成；静态样本，不提交业务数据 |
| `catalog.css` | 仅控制规范页排版 | 不影响产品 |
| `../interactions.css` | 产品共享组件样式 | 规范页直接引用 |
| `../interactions.js` | 原型组件 HTML 生成器与本地状态 | 仍为普通 JS，无框架依赖 |

产品 `index.html` 在现有样式前加载 `design-system/tokens.css`。没有重建组件框架、改接口或引入构建依赖。

```html
<link rel="stylesheet" href="design-system/tokens.css">
<link rel="stylesheet" href="interactions.css">
<button type="button" class="ui-btn primary">新建作品</button>
```

## 3. 基础样式

### 颜色

| Token | 当前值 | 用途 |
| --- | --- | --- |
| `--color-ink` | `#202321` | 正文、标题、主要动作 |
| `--color-surface` | `#FFFFFF` | 内容表面 |
| `--color-canvas` | `#F5F5F4` | 页面底层 |
| `--color-sidebar` | `#F5F5F4` | 导航背景 |
| `--color-desktop` | `#D6D6D8` | 演示桌面 |
| `--color-text-muted` | `#626863` | 辅助文字 |
| `--color-text-subtle` | `#626863` | 次级说明，优先保证可读性 |
| `--color-placeholder` | `#626863` | 占位文字 |
| `--color-border` | `#11192526` | 轻描边 |
| `--color-brand` | `#3DFCC1` | 品牌强调 |
| `--color-brand-dark` | Brand HSL lightness reduced by 22 percentage points | Folder base |
| `--color-focus` | `#13806E` | 可见焦点描边 |
| `--color-danger` | `#B62E42` | 错误与危险操作 |
| `--color-info-surface` / `--color-info-text` | `#EAF1FF` / `#315BB5` | 信息提示 |

原v0.1辅助字白底约2.92:1。v0.3将辅助字、说明与占位字统一为实色 `#626863`，覆盖白底、浅灰侧栏和表单底色；焦点色 `#13806E` 在白底约4.84:1。危险/信息文字也已加深。禁用态仍独立处理。

### 字体

现有字体栈：-apple-system → BlinkMacSystemFont → Segoe UI → PingFang SC → Microsoft YaHei → sans-serif。界面使用系统字体，不依赖 Alibaba 普惠体。

| 层级 | 字号 / 行高 | 字重 |
| --- | --- | --- |
| 页面标题 | 24 / 约32 | 500 |
| 弹窗标题 | 18 / 约24 | 500 |
| 分区标题 | 16 / 24 | 400 |
| 正文、控件 | 14 / 20–24 | 400–500 |
| 元信息 | 12 / 20 | 400 |
| 当前紧凑标签 | 10 / 16 | 400；不推荐新增正文使用 |

列表页标题当前在较窄桌面降为22px，控件降为12px，属于现有变体，不代表推荐持续缩小。长名称应截断并提供完整可访问名称或详情。

### 空间、圆角与尺寸

语义空间：tight 4、inline 8、control 12、card 16、section 24、group 32、page 40px。页面内边距当前按宽度从40降为28/24/16px。

圆角：tag 4、field 6、control 8、card 16、dialog/window 20、composer 24、pill 999px。不要把所有元素统一为大圆角。

默认按钮40px、小按钮32px、图标/折叠按钮40px、导航项40px、图标18px。粗指针设备上述操作控件最小44px，图标保持原始尺寸居中。

桌面侧栏231px，折叠72px，小屏60px；Safari工具栏42px（窄屏38px）；外框最大1280px，大屏居中，小屏随可用宽度收缩。卡片网格在950px附近转两列、560px转单列；以实际可用内容宽度复核，不机械照抄屏幕宽度。

## 4. 组件契约

| 组件 | 样式 / 当前生成器 | 变体与职责 |
| --- | --- | --- |
| Button | `.ui-btn` / `btn()` | primary / secondary / small / danger / disabled；操作必须有明确动词 |
| IconButton | `.icon-btn` | 图标18px、热区40px；必须有 `aria-label`，焦点可见 |
| Field | `.field` / `field()` | 标签+输入/文本域/选择器；required、disabled、invalid；错误绑定 `aria-describedby` 为目标规范 |
| Search | `.search-box` | 搜索图标+输入；空结果可清空恢复；搜索、筛选、排序均恢复控件焦点 |
| Navigation | `.nav-item` | current/hover/compact；折叠仍保留独立名称与title |
| ProjectCard | `.project-card` / `projectCard()` | 2×2作品摘要、名称、数量、设置；图片本身不是唯一识别线索 |
| WorkCard | `.work-card` / `workCard()` | 16:9封面、收藏、名称、类型、作者/状态 |
| TemplateCard | `.template-card` / `templateCard()` | 封面、模板名、描述、创建人、创建作品 |
| Dialog | `.dialog-layer` / `dialog()` | 548/680/800px；内部滚动、焦点约束、Esc、关闭后返回触发点 |
| Tabs | `.tabs` | 以 `aria-selected` 驱动视觉，方向键/Home/End切换，关联tabpanel |
| Wizard | `.wizard-steps` / `wizard()` | 基本信息→仓库→发布→范围；下一步校验，前一步保留值 |
| Empty | `.empty` | 区分初始空、搜索空、无权限、加载失败；当前后两类未实现 |
| Feedback | `.toast`、`.hint-box`、`.error-text` | 即时结果、持续信息、就近错误分别使用，不互相替代 |

**状态目标**：default、hover、focus-visible、active、disabled、error。loading 仅在接入异步操作后实现；当前同步本地原型不虚构网络加载。

## 5. 封面与柔光

资产：`assets/covers/{azure,verdant,amber,violet}.png`，使用内置 imagegen 生成，提示词保存在该目录 README。

- 16:9满幅，卡片使用 object-fit:cover；同一实体依据ID稳定选图，不随机跳色。
- 大封面 blur 5px、缩略图2px、saturate .94；基准放大1.09以覆盖模糊边缘。
- 悬停1.115，350ms ease；减少动态模式保持1.09不动画。
- 弥散是装饰语言，不是状态色，不应以绿封面表示成功、橙封面表示警告。
- 作品大图弹窗目前显示原图，未应用卡片柔焦；这是现状差异，需决定预览是否也统一。
- 四张PNG合计约5.6MiB；后续建议生成WebP/AVIF尺寸变体。已有懒加载，尚无响应式图片集。

## 6. 行为规范与待落地项

- 退出：关闭、取消、保存并退出必须描述真实结果。当前模板关闭存草稿、普通表单关闭丢输入，不一致，待修。
- 保存：本地保存应明确边界，不显示发布成功、授权成功等实际未发生的结果。
- 键盘：已实现筛选后焦点恢复、隐藏导航文字仍保留名称、页签方向键切换与面板关联；首页输入框也有focus-within边界。
- 表单：保留输入、定位错误；仓库、分支、Host代理等技术词要有示例和解释。高级项按需展开。
- 删除：有确认或撤销；当前草稿有确认，成员移除无恢复，待补。
- URL：页面已有hash路由；搜索、筛选与页签状态未写入URL，回退恢复需后续设计。
- 图像柔焦与减少动态设置不影响可操作性。

## 7. 维护规则

新增组件先复用上述语义 tokens。只有同一语义重复出现才抽取新token；不是每个数字都需要命名。新增颜色必须说明用途与对比度；新增动效必须写减少动态规则。更新共享样式后同步检查组件展示页及首页、作品集、项目详情、向导，不只看展示页。

第一轮已修复文字对比、名称、焦点、Tab视觉与模板文案；退出保护、取消/草稿语义、技术配置说明与成员移除恢复仍待后续处理。详见 `../docs/UI打磨记录.md`，不代表全量WCAG认证。

## 首页底色补充（已更新）

首页侧栏与内容区外围统一使用 `--color-canvas`（#F5F5F4），形成连续中性浅灰底色。其他列表页侧栏仍使用 `--color-sidebar`。

## v0.3 工作台视觉

采用中性深色 #202321、浅灰侧栏 #F5F5F4、实体浅描边 #E0E3E0；卡片圆角16px。列表页增加固定样式的页头分隔，搜索采用浅灰填充，选中导航使用轻灰底。输入框、按钮和弹窗统一描边层级，装饰阴影更克制。新样式直接在共享 interactions.css 中实现，展示页同步引用。

用户最新确认：首页不再使用浅蓝，画布与侧栏统一中性浅灰 #F5F5F4；白色内容区保持。

当前功能图标以 Generative Icons Outline（weight 2）为准，详见 [图标规范](../docs/图标规范.md) 和 [本地图标预览](../icons.html)。
