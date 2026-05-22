# 电商视觉提示词优化器

这是电商视觉提示词优化器的桌面端工程根目录。当前已完成阶段 10：视觉模型 Adapter 接入。

## 当前能力

- Electron 桌面窗口
- React + TypeScript 渲染层
- Vite 开发与构建
- preload 安全桥接
- 项目内开发文档归档
- TypeScript 核心类型
- 尺寸、平台、用途、类别、风格、构图、光线和风险规则数据
- 推荐服务、文本解析服务、图片分析占位服务
- 中文 Prompt、English Prompt、Negative Prompt 拼装服务
- 3 个 Prompt 引擎测试样例
- 三栏工作台 UI 骨架
- 输入区、选项区、输出区、历史收藏区基础组件
- 商品输入、自然语言解析、选项点选和实时 Prompt 草稿联动
- 图片上传预览和基础推断分析卡
- 生成、采用、复制、收藏的当前会话反馈
- Electron main process 本地 JSON repository
- preload 白名单持久化 API
- 历史记录、收藏模板和设置重启保留
- JSON 损坏自动备份并初始化新文件
- 浏览器开发模式 localStorage 兜底
- P0 Prompt 质量验收测试
- Electron Builder 打包配置
- Mac / Windows 基础安装包目标配置
- 应用图标打包资源
- 模型供应商、模型名、端点和能力开关设置
- 模型能力状态判断服务
- 不保存 API Key 的模型接入安全边界
- Electron 侧 Prompt 润色 adapter
- OpenAI Responses 接口 Prompt 润色调用
- 自定义 Responses 兼容接口 Prompt 润色调用
- 输出区“润色”操作闭环
- Electron 侧图片反推视觉 adapter
- OpenAI Responses 接口图片反推调用
- 自定义 Responses 兼容接口图片反推调用
- 图片分析卡“模型反推”显式触发入口

## 阶段 10 模型配置

真实模型调用只在 Electron 桌面端生效。Web 预览模式会保留界面，但不会读取本机密钥。

OpenAI adapter 支持以下环境变量：

```bash
PROMPT_OPTIMIZER_OPENAI_API_KEY
OPENAI_API_KEY
```

自定义 adapter 支持以下环境变量：

```bash
PROMPT_OPTIMIZER_CUSTOM_API_KEY
OPENAI_API_KEY
```

开发期启动示例：

```bash
PROMPT_OPTIMIZER_OPENAI_API_KEY="你的本机密钥" npm run electron:dev
```

当前阶段已接入 Prompt 润色和图片反推。图片反推必须在设置区开启入口并点击“模型反推”后才会调用远端模型。Gemini 和豆包 adapter 保留为后续接入项。

## 常用命令

```bash
npm run dev
npm run electron:dev
npm run web:dev
npm run build
npm run check
npm run lint
npm run electron:build
npm run electron:dist
```

## 文档

- `docs/电商视觉提示词优化器_PRD.md`
- `docs/AI开发文档.md`
- `docs/开发边界文档.md`
- `docs/完整开发流程与步骤.md`
- `docs/工程骨架说明.md`
- `docs/阶段2规则数据层说明.md`
- `docs/阶段3Prompt引擎说明.md`
- `docs/阶段4工作台UI骨架说明.md`
- `docs/阶段5核心交互闭环说明.md`
- `docs/阶段6本地持久化说明.md`
- `docs/阶段7验收与打包说明.md`
- `docs/阶段8P1模型接入准备说明.md`
- `docs/阶段9真实模型Adapter接入说明.md`
- `docs/阶段10视觉模型Adapter接入说明.md`

## 打包产物

本机已验证 Mac arm64 输出：

- `release/mac-arm64/电商视觉提示词优化器.app`
- `release/电商视觉提示词优化器-0.0.0-mac-arm64.dmg`
- `release/电商视觉提示词优化器-0.0.0-mac-arm64.zip`

正式签名、公证、自动更新和线上发布渠道放到后续版本。
