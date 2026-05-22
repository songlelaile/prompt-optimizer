# 电商视觉提示词优化器 - AI 开发文档

## 1. 文档用途

本文档基于 `电商视觉提示词优化器_PRD.md` 制定，用于指导 AI 编程助手或开发团队把 PRD 落地为一个可运行、可打包、可持续迭代的桌面端工具。

开发目标不是做营销官网，而是做一个本地安装包形式的电商视觉 Prompt 工作台。用户上传图片或输入商品需求后，通过点选平台、用途、尺寸、类别、风格、构图、光线和风险限制，系统生成中文 Prompt、英文 Prompt 和 Negative Prompt，并支持复制、历史记录、收藏模板。

## 2. 产品开发目标

### 2.1 一句话目标

让不会写 AI 生图提示词的电商运营、卖家、设计师和内容团队，也能通过上传图片、输入商品信息和点选选项，生成结构完整、可直接用于主流生图工具的电商视觉 Prompt。

### 2.2 MVP 成功标准

- 首页打开后就是工作台，不出现营销型落地页。
- 用户在 3 步内完成主要操作：上传或输入、点选调整、生成 Prompt。
- 系统输出中文 Prompt、英文 Prompt、Negative Prompt 三类结果。
- Prompt 必须包含商品主体、平台用途、尺寸比例、类别重点、风格氛围、构图镜头、光线材质、转化目标和风险限制。
- 支持一键复制任意 Prompt。
- 支持本地历史记录，重启后仍可查看。
- 支持收藏模板，便于重复使用。
- 支持 Mac 和 Windows 桌面安装包方向的技术结构。

## 3. 推荐技术方案

### 3.1 桌面应用

- Electron：负责桌面壳、窗口、文件选择、本地存储权限和后续打包。
- React：负责工作台 UI。
- TypeScript：统一数据类型，降低 Prompt 拼装和状态管理出错概率。
- Vite：负责前端构建与开发调试。
- Zustand：管理当前请求、选项、Prompt 草稿、历史记录和收藏状态。
- Tailwind CSS：实现 PRD 指定的深色工具台视觉。
- Lucide Icons：按钮和状态图标。
- Radix UI 或 Headless UI：Tabs、Dialog、Dropdown、Tooltip 等基础交互。
- 本地 JSON：MVP 默认存储方案，优先实现快、可读、易迁移。
- SQLite：当历史记录、模板和批量能力扩大后再切换。

### 3.2 AI 能力分层

MVP 应把 AI 能力做成可替换服务，不把模型供应商写死在 UI 组件中。

| 服务 | MVP 实现 | 后续实现 |
| --- | --- | --- |
| 图片分析服务 | 占位/可配置模拟结果/接口抽象 | 接入多模态模型，真实识别商品、风格、构图、光线 |
| Prompt 拼装服务 | 规则引擎确定性拼装 | 保持确定性主干，叠加 LLM 优化 |
| 英文 Prompt 服务 | 结构化字段映射 + 可选模型优化 | 接入文本模型做自然英文润色 |
| Negative Prompt 服务 | 固定风险词 + 用户勾选限制 | 按平台、类别、模型自动扩展 |
| 推荐组合服务 | 平台/用途/类别规则推荐 | 结合历史结果、转化反馈、A/B 测试推荐 |

## 4. 信息架构

### 4.1 单页工作台

MVP 使用单页工作台，不需要多页面路由。页面分为四个区域：

| 区域 | 作用 |
| --- | --- |
| 顶部栏 | 产品名、当前模式、模型状态、设置入口 |
| 左侧区 | 图片上传、图片分析、商品信息输入 |
| 中间区 | 尺寸、平台、用途、类别、风格、构图、光线、风险限制点选 |
| 右侧区 | Prompt 输出、生成/优化/采用/复制/收藏操作 |
| 底部区 | 最近生成、收藏模板、类目模板 |

### 4.2 主要组件建议

```text
AppShell
TopBar
ImageUploadPanel
ImageAnalysisCard
ProductInputCard
OptionComposer
RecommendationCard
PromptOutputTabs
PromptActionBar
HistoryPanel
FavoriteTemplatePanel
SettingsDialog
```

## 5. 核心工作流

### 5.1 从图片开始

1. 用户上传商品图、竞品图、风格图、场景图或详情页截图。
2. 系统显示图片预览。
3. 系统调用 `ImageAnalysisService.analyzeImage()`。
4. MVP 若未接入真实多模态模型，则返回明确标记为占位或基础推断的结构化结果。
5. 系统把图片分析结果映射为推荐选项：类别、用途、尺寸、风格、构图、光线、背景。
6. 用户点选调整。
7. 右侧实时显示 Prompt 草稿。
8. 用户点击“生成高质量提示词”。
9. 系统生成中文 Prompt、英文 Prompt、Negative Prompt。
10. 用户点击“采用结果”后写入历史。
11. 用户可复制或收藏为模板。

### 5.2 从文字开始

1. 用户输入自然语言需求，例如“白色女袜，甜美风，淘宝主图”。
2. 系统从文本中解析商品名、平台、用途、风格等可识别字段。
3. 系统自动补齐缺失字段。
4. 用户点选调整。
5. 右侧实时更新 Prompt 草稿。
6. 用户点击生成。
7. 输出中文、英文、Negative Prompt。

### 5.3 实时草稿与正式结果

- 任意选项变化后，右侧 Prompt 草稿实时更新。
- 实时草稿不写入历史。
- 只有点击“采用结果”后，当前 PromptResult 才写入历史记录。
- 收藏模板必须基于已采用结果或当前稳定结果生成，避免收藏未确认草稿。

## 6. 功能模块说明

### 6.1 商品信息输入

字段要求：

| 字段 | 类型 | 必填 | 行为 |
| --- | --- | --- | --- |
| 商品名称 | 文本 | 是 | Prompt 的核心主体；为空时禁止正式生成 |
| 商品类别 | 选择 | 否 | 可由图片分析或文本解析推荐 |
| 核心卖点 | 标签/文本 | 否 | 支持多个标签，例如材质、功能、场景、情绪价值 |
| 目标人群 | 选择/文本 | 否 | 影响语言风格和场景描述 |
| 平台 | 选择 | 是 | 影响平台规则和风险限制 |
| 用途 | 选择 | 是 | 影响构图、尺寸和视觉目标 |
| 原始描述 | 长文本 | 否 | 保留用户自然语言输入，用于解析和补充 |

行为边界：

- 商品名称、平台、用途缺失时，可以生成草稿，但正式生成按钮需要提示补齐。
- 用户输入的信息优先级高于图片分析推荐。
- 图片分析结果只能填充空字段或作为推荐，不得静默覆盖用户已手动修改的字段。

### 6.2 图片上传与反推

支持类型：

- 商品图
- 竞品图
- 风格图
- 场景图
- 详情页截图

MVP 行为：

- 支持本地图片选择、拖拽上传和预览。
- 存储图片路径或本地缓存引用，不强制上传到远端。
- 返回结构化 `ImageAnalysis`。
- 未接入真实模型时，界面必须显示“占位分析”或“基础推断”，不能伪装成真实识别。

结构化结果：

```ts
type ImageAnalysis = {
  subject: string
  categoryGuess: string
  materials: string[]
  colors: string[]
  styleGuess: string
  compositionGuess: string
  lightingGuess: string
  backgroundGuess: string
  recommendedUseCases: string[]
  recommendedSize: string
  confidence: number
  source: "mock" | "heuristic" | "model"
}
```

### 6.3 点按选项

选项必须覆盖：

- 尺寸
- 平台
- 用途
- 类别
- 风格
- 构图
- 光线
- 风险限制

交互要求：

- 选项使用按钮组、分段控件、标签选择或复选框，不以大段空白输入为主。
- 每组选项需要显示当前推荐项。
- 用户手动选择后标记为“已手动调整”。
- 推荐组合不能覆盖用户已手动调整的字段，除非用户点击“恢复推荐”。

### 6.4 尺寸推荐引擎

尺寸选项：

| 名称 | 参数 | 比例 | 用途 |
| --- | --- | --- | --- |
| 主图方图 | 2048x2048 | 1:1 | 高精电商主图 |
| 快速方图 | 1024x1024 | 1:1 | 快速草稿、封面 |
| 竖版详情 | 1536x2048 | 3:4 | 详情页卖点图 |
| 竖版海报 | 1024x1536 | 2:3 | 活动海报、种草图 |
| 横版 Banner | 2048x1152 | 16:9 | 首页 Banner |
| 超宽首屏 | 2400x1024 | 75:32 | 首屏视觉、氛围图 |
| 竖版广告 | 1152x2048 | 9:16 | 开屏图、短内容封面 |
| 4K 横图 | 3840x2160 | 16:9 | 大屏、官网 KV |

推荐规则示例：

- 淘宝商品主图：默认主图方图 `2048x2048`。
- 小红书种草封面：默认竖版海报 `1024x1536`。
- 抖音信息流广告：默认竖版广告 `1152x2048`。
- 独立站首页 Banner：默认横版 Banner 或超宽首屏。
- 详情页卖点图：默认竖版详情。

### 6.5 平台规则

| 平台 | 自动补充重点 |
| --- | --- |
| 淘宝 | 高点击率、主体清晰、卖点直观、主图裁切安全 |
| 天猫 | 品牌感、质感、信任感、规范电商视觉 |
| 抖音 | 强视觉冲击、移动端竖图、封面识别、主体突出 |
| 小红书 | 真实生活感、自然光、种草氛围、分享感 |
| 亚马逊 | 白底、商品占比高、无文字水印、包装标签准确 |
| 独立站 | 品牌感、官网首屏、情绪场景、留白适配 |
| Google Shopping | 商品清晰、背景简洁、规格准确 |
| Etsy | 手作感、材质细节、自然生活方式 |

### 6.6 类别模板库

MVP 内置类别：

- 鞋袜
- 女装
- 美妆护肤
- 饰品珠宝
- 食品饮料
- 家居家纺
- 数码电器
- 母婴用品
- 宠物用品
- 礼品节日

每个类别至少包含：

```ts
type CategoryTemplate = {
  id: string
  name: string
  focusPoints: string[]
  defaultStyles: string[]
  defaultCompositions: string[]
  defaultLighting: string[]
  riskHints: string[]
}
```

### 6.7 风格模板库

MVP 内置风格：

- 高转化白底
- 极简高级
- 甜美少女
- 韩系清透
- 自然生活
- 奢华黑金
- 科技冷光
- 国潮节日
- 轻奢礼盒
- 温暖治愈
- 清新户外
- 专业棚拍

风格模板至少包含：

```ts
type StyleTemplate = {
  id: string
  name: string
  backgroundHint: string
  lightingHint: string
  colorMood: string
  ecommerceGoal: string
  negativeAddons: string[]
}
```

### 6.8 Prompt 输出区

输出区使用三个 Tab：

- 中文 Prompt
- English Prompt
- Negative Prompt

每个 Tab 必须有：

- 当前 Prompt 内容。
- 一键复制按钮。
- 复制成功反馈。
- 字数或段落提示。
- 当前生成状态。

操作按钮：

- 生成高质量提示词
- 优化当前 Prompt
- 采用结果
- 复制
- 收藏模板

MVP 中“优化当前 Prompt”可以调用规则优化，不强制接入文本模型。若未配置文本模型，应展示本地优化说明或禁用远端优化状态。

## 7. Prompt 生成规则

### 7.1 固定段落结构

系统生成 Prompt 必须按以下结构拼装：

```text
角色定位
商品锁定
平台用途
尺寸比例
类别表现重点
风格氛围
构图镜头
光线材质
转化目标
风险限制
输出格式
```

### 7.2 中文 Prompt 生成模板

```text
专业电商商品摄影，{商品名称}作为画面核心主体，{构图描述}，适合{平台}{用途}。
画面尺寸为{尺寸}，比例为{比例}，构图需要适配该比例，主体完整不裁切。
商品需要保持真实结构、真实颜色、真实材质和真实比例，突出{类别表现重点}。
整体风格为{风格}，背景为{背景描述}，光线为{光线描述}，画面干净、清晰、有商业质感。
视觉目标是提升点击率、商品识别度和购买信任感。
不要生成文字、水印、二维码、价格、促销标签、无关品牌 Logo、侵权 IP、杂乱背景或不存在的配件。
```

### 7.3 English Prompt 生成模板

```text
Professional ecommerce product photography of {product_name} as the main subject, {composition}, designed for {platform} {use_case}.
Canvas size {size}, aspect ratio {ratio}, composition adapted to the format, full product visible without cropping.
Keep the product structure, color, material, proportions, packaging and label accurate. Emphasize {category_focus}.
Overall aesthetic: {style}. Background: {background}. Lighting: {lighting}. Clean, sharp, commercial-quality image.
The visual goal is higher click-through rate, strong product recognition, and buyer trust.
No text, watermark, QR code, price tag, promotional badge, unrelated brand logo, IP infringement, cluttered background, or accessories not included with the product.
```

### 7.4 Negative Prompt 基础模板

```text
文字，水印，二维码，价格，促销标签，品牌 Logo，侵权 IP，杂乱背景，低清晰度，过曝，欠曝，商品变形，材质错误，颜色错误，边缘破损，多余配件，标签扭曲，包装文字乱码，主体被裁切，比例错误
```

### 7.5 拼装优先级

当字段冲突时，按以下优先级处理：

1. 用户手动输入或手动点选。
2. 当前图片分析结果。
3. 平台和用途推荐规则。
4. 类别模板默认值。
5. 全局默认值。

### 7.6 风险限制强制规则

无论用户是否选择，以下风险限制必须始终进入 Negative Prompt：

- 不生成文字。
- 不生成水印。
- 不生成二维码。
- 不生成价格。
- 不生成促销标签。
- 不生成无关品牌 Logo。
- 不生成侵权 IP。
- 不改变商品结构。
- 不添加未售卖配件。
- 不夸大功效。

## 8. 数据模型

### 8.1 PromptRequest

```ts
type PromptRequest = {
  productName: string
  category: string
  platform: string
  useCase: string
  size: string
  ratio: string
  style: string
  composition: string
  lighting: string
  sellingPoints: string[]
  audience: string
  userDescription: string
  imageAnalysis?: ImageAnalysis
  riskRules: string[]
  manualOverrides: Partial<Record<keyof PromptRequest, boolean>>
}
```

### 8.2 PromptResult

```ts
type PromptResult = {
  id: string
  title: string
  chinesePrompt: string
  englishPrompt: string
  negativePrompt: string
  sizeParam: string
  selectedOptions: PromptRequest
  createdAt: string
  updatedAt?: string
  isFavorite: boolean
  source: "draft" | "generated" | "optimized"
}
```

### 8.3 LocalAppSettings

```ts
type LocalAppSettings = {
  defaultPlatform: string
  defaultUseCase: string
  defaultSize: string
  defaultCategory: string
  storageMode: "json" | "sqlite"
  aiProvider?: "none" | "openai" | "gemini" | "doubao" | "custom"
  imageAnalysisEnabled: boolean
  promptPolishEnabled: boolean
}
```

### 8.4 LocalStorageSchema

```ts
type LocalStorageSchema = {
  version: number
  history: PromptResult[]
  favorites: PromptResult[]
  categoryTemplates: CategoryTemplate[]
  styleTemplates: StyleTemplate[]
  customCategories: CategoryTemplate[]
  customStyles: StyleTemplate[]
  settings: LocalAppSettings
}
```

## 9. 状态管理建议

Zustand store 建议拆分：

```text
usePromptStore
useOptionStore
useHistoryStore
useTemplateStore
useSettingsStore
```

关键状态：

- 当前图片文件和预览地址。
- 当前图片分析结果。
- 当前 PromptRequest。
- 当前 Prompt 草稿。
- 当前正式 PromptResult。
- 当前推荐组合。
- 历史列表。
- 收藏列表。
- 模型连接状态。
- 复制状态和错误状态。

## 10. 本地存储策略

MVP 推荐使用本地 JSON，目录由 Electron main process 管理。

建议文件：

```text
app-data/
  settings.json
  history.json
  favorites.json
  templates.json
  image-cache/
```

要求：

- 渲染进程不直接随意写用户文件系统。
- 通过 Electron preload 暴露受控 API。
- 写入历史和收藏时做 schema version。
- JSON 损坏时自动备份坏文件并初始化新文件。
- 后续切换 SQLite 时，对外保持 repository 接口不变。

## 11. Electron API 边界

preload 建议暴露：

```ts
window.promptOptimizer = {
  selectImage(): Promise<SelectedImage | null>
  saveHistory(result: PromptResult): Promise<void>
  listHistory(): Promise<PromptResult[]>
  deleteHistory(id: string): Promise<void>
  toggleFavorite(id: string): Promise<void>
  listFavorites(): Promise<PromptResult[]>
  readSettings(): Promise<LocalAppSettings>
  saveSettings(settings: LocalAppSettings): Promise<void>
}
```

安全要求：

- 开启 contextIsolation。
- 关闭 nodeIntegration。
- preload 只暴露白名单方法。
- 不允许 UI 直接调用任意文件系统 API。

## 12. UI 视觉和交互规范

### 12.1 视觉方向

PRD 指定深色工具台风格：

- 背景：`#0b1020`
- 次背景：`#101936`
- 强面板：`rgba(18, 29, 62, 0.92)`
- 线条：`rgba(155, 177, 255, 0.14)`
- 主文字：`#eef2ff`
- 次文字：`#a9b3d1`
- 主高亮：`#8cffc8`
- 次高亮：`#7da7ff`
- 警示色：`#ffc675`
- 危险色：`#ff7d97`

实现时应避免整页只有单一蓝色层次。可用薄荷绿、警示黄、危险粉、浅灰文字和适度中性色增强可读性。

### 12.2 交互要求

- 工作台首屏必须能看到输入区、选项区和输出区。
- 操作按钮要带清晰图标。
- Tabs 用于中文、英文、Negative Prompt 切换。
- 风险限制用复选框。
- 尺寸、平台、用途、类别、风格、构图、光线用标签按钮或分段控件。
- 所有复制按钮需要成功反馈。
- 错误提示要说明用户下一步该做什么。

## 13. 开发阶段拆分

### 13.1 P0 - 可运行 MVP

必须完成：

- Electron + React + TypeScript + Vite 项目骨架。
- 首页工作台。
- 图片上传和预览。
- 图片分析占位接口。
- 商品信息输入。
- 点按式选项组合。
- 尺寸推荐。
- 平台/用途/类别/风格/构图/光线模板。
- Prompt 拼装引擎。
- 中文 Prompt 输出。
- 英文 Prompt 输出。
- Negative Prompt 输出。
- 一键复制。
- 采用结果写入历史。
- 收藏模板。
- 本地 JSON 持久化。

### 13.2 P1 - 智能增强

可在 P0 稳定后开发：

- 真实图片反推。
- 智能推荐组合。
- 用户自定义类别。
- 用户自定义风格。
- Prompt 优化模型接入。
- 设置页支持配置模型供应商和密钥。

### 13.3 P2 - 扩展版本

不进入 MVP：

- 批量 Prompt。
- 接入生图 API。
- Prompt 评分。
- 结果图对比。
- 品牌视觉资产库。
- 批量 SKU 自动生图。
- 团队协作账号。
- 在线支付。

## 14. 验收用例

### 14.1 图片流程验收

输入：

- 上传一张商品图。
- 商品名称填写“白色蕾丝女袜”。
- 平台选择“淘宝”。
- 用途选择“商品主图”。

期望：

- 图片预览正常。
- 图片分析卡出现结构化结果。
- 推荐尺寸为 `2048x2048` 或符合主图方图规则。
- 中文 Prompt 包含商品主体、淘宝商品主图、尺寸、构图、光线、风险限制。
- 英文 Prompt 可直接复制。
- Negative Prompt 包含文字、水印、二维码、价格、促销标签、Logo、侵权 IP、商品变形等风险词。
- 点击采用后，历史记录新增一条。

### 14.2 文字流程验收

输入：

```text
白色女袜，甜美风，淘宝主图
```

期望：

- 系统自动识别或推荐商品名、平台、用途、风格。
- 用户不写专业 Prompt，也能生成完整结果。
- 输出区三个 Tab 内容均不为空。
- 一键复制有成功反馈。

### 14.3 本地持久化验收

步骤：

1. 生成并采用一条 Prompt。
2. 收藏该结果。
3. 关闭应用。
4. 重新打开应用。

期望：

- 历史记录仍存在。
- 收藏模板仍存在。
- 默认平台、最近尺寸等设置保持。

## 15. 建议项目结构

```text
prompt-optimizer/
  package.json
  electron/
    main.ts
    preload.ts
    storage/
      jsonRepository.ts
  src/
    app/
      App.tsx
      AppShell.tsx
    components/
      topbar/
      image-upload/
      product-input/
      option-composer/
      prompt-output/
      history/
      templates/
      settings/
    data/
      categories.ts
      styles.ts
      sizes.ts
      platforms.ts
      useCases.ts
      riskRules.ts
    services/
      imageAnalysisService.ts
      recommendationService.ts
      promptAssemblyService.ts
      promptPolishService.ts
      translationService.ts
    stores/
      promptStore.ts
      historyStore.ts
      settingsStore.ts
    types/
      prompt.ts
      templates.ts
      settings.ts
    styles/
      globals.css
```

## 16. 给 AI 开发助手的执行提示词

可以把以下内容作为开发 AI 的主指令：

```text
你要基于《电商视觉提示词优化器 PRD》和本 AI 开发文档，开发一个 Electron + React + TypeScript + Vite 桌面工作台。

开发重点是本地可运行的 MVP，不要做营销落地页，不要接入生图 API，不要做账号支付、团队协作或批量 SKU 生图。

首页必须是三栏工作台：
左侧为图片上传、图片分析卡、商品信息输入；
中间为尺寸、平台、用途、类别、风格、构图、光线、风险限制点选；
右侧为中文 Prompt、English Prompt、Negative Prompt 输出和操作按钮；
底部为历史记录和收藏模板。

必须实现：
1. 图片上传和预览。
2. 图片分析服务接口，MVP 可用占位分析，但界面必须标记清楚。
3. 商品信息输入。
4. 点按式选项组合。
5. 尺寸推荐和平台/类别/风格模板。
6. Prompt 拼装引擎，固定输出中文、英文、Negative Prompt。
7. 一键复制。
8. 采用结果后写入历史。
9. 收藏模板。
10. 本地 JSON 持久化。

Prompt 拼装必须包含：角色定位、商品锁定、平台用途、尺寸比例、类别表现重点、风格氛围、构图镜头、光线材质、转化目标、风险限制、输出格式。

所有风险限制必须始终进入 Negative Prompt，包括：无文字、无水印、无二维码、无价格、无促销标签、无无关品牌 Logo、无侵权 IP、不改变商品结构、不添加未售卖配件、不夸大功效。

完成后需要能本地启动，并验证主要流程：输入商品、点选选项、生成三类 Prompt、复制、采用、历史持久化。
```

