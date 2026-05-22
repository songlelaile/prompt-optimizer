# 阶段 4：工作台 UI 骨架说明

## 当前目标

把首页从阶段状态页推进为真正的单页工作台，首屏包含输入区、选项区、输出区和底部历史收藏区。

## 已建立组件

```text
src/components/workbench/Workbench.tsx
src/components/workbench/panels/TopBar.tsx
src/components/workbench/panels/ImageUploadPanel.tsx
src/components/workbench/panels/ImageAnalysisCard.tsx
src/components/workbench/panels/ProductInputCard.tsx
src/components/workbench/panels/OptionComposer.tsx
src/components/workbench/panels/RecommendationCard.tsx
src/components/workbench/panels/PromptOutputTabs.tsx
src/components/workbench/panels/PromptActionBar.tsx
src/components/workbench/panels/HistoryPanel.tsx
src/components/workbench/panels/FavoriteTemplatePanel.tsx
src/components/workbench/panels/SettingsDialog.tsx
```

## 页面结构

- 顶部栏：产品名、阶段状态、模型/运行状态、设置按钮。
- 左侧：图片上传占位、图片分析卡、商品信息卡。
- 中间：尺寸、平台、用途、类别、风格、构图、光线、风险限制点选区，以及推荐组合卡。
- 右侧：中文 Prompt、English Prompt、Negative Prompt 输出 Tabs 和操作按钮。
- 底部：历史记录、收藏模板、模型状态。

## 当前交互边界

阶段 4 只完成 UI 骨架和样例数据接入，不把以下能力提前做完：

- 真实图片选择和预览。
- 输入字段实时联动。
- 选项点击后更新 Prompt。
- 一键复制反馈。
- 采用结果写入历史。
- 收藏模板持久化。

这些能力进入阶段 5：核心交互闭环。

## 验收状态

- 首页首屏能看到输入区、选项区、输出区。
- 核心模块均已有位置。
- UI 已接入阶段 3 的 Prompt 引擎样例结果。
- 深色工具台视觉已覆盖主要面板。

