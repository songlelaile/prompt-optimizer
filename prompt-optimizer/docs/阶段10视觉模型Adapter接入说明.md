# 阶段 10：视觉模型 Adapter 接入说明

## 当前目标

阶段 10 把图片反推从本地 heuristic 扩展为可调用的真实视觉模型：

```text
上传图片 -> 本地基础推断 -> 用户点击模型反推 -> Electron 主进程调用视觉模型 -> 结构化结果写入当前选项
```

本阶段坚持显式触发：只上传图片不会调用远端模型，必须由用户点击“模型反推”。

## 已实现能力

- 新增 Electron 侧 `imageAnalysisAdapter`。
- 支持 OpenAI 官方 Responses 视觉输入。
- 支持自定义 OpenAI Responses 兼容视觉接口。
- 支持本地图片转 Base64 data URL 后通过安全桥接提交给主进程。
- 新增图片模型状态检查 IPC。
- 图片分析卡新增“模型反推”按钮。
- 视觉模型返回后生成 `ImageAnalysis`，来源标记为 `model`。
- 模型结果会写入当前选项：
  - 商品主体。
  - 类别。
  - 风格。
  - 构图。
  - 光线。
  - 尺寸。
  - 卖点。
- 后续 Prompt 生成会使用模型反推后的结构化信息。

## 支持范围

| 供应商 | 当前状态 | 说明 |
| --- | --- | --- |
| OpenAI | 已接入视觉反推 | 使用 Responses API 的 `input_image` |
| 自定义兼容接口 | 已接入视觉反推 | 端点按 `/responses` 规范调用 |
| Gemini | 未接入 | 保留设置入口 |
| 豆包 | 未接入 | 保留设置入口 |
| 不接入模型 | 可用 | 保持本地 heuristic 推断 |

## 本机密钥规则

视觉 adapter 复用阶段 9 的密钥策略。API Key 不进入设置文件，不进入 localStorage，不进入渲染层。

OpenAI adapter 读取：

```bash
PROMPT_OPTIMIZER_OPENAI_API_KEY
OPENAI_API_KEY
```

自定义 adapter 读取：

```bash
PROMPT_OPTIMIZER_CUSTOM_API_KEY
OPENAI_API_KEY
```

推荐开发启动方式：

```bash
PROMPT_OPTIMIZER_OPENAI_API_KEY="你的本机密钥" npm run electron:dev
```

## 使用步骤

1. 配置本机环境变量。
2. 启动 Electron 桌面端。
3. 在设置区选择 OpenAI 或自定义兼容接口。
4. 填写视觉模型名称。
5. 开启“图片反推入口”。
6. 上传商品图。
7. 点击图片分析卡中的“模型反推”。
8. 确认分析来源显示为 `model`。
9. 继续生成 Prompt。

## Adapter 返回格式约束

视觉模型必须返回 JSON：

```json
{
  "subject": "图片中的商品主体",
  "categoryGuess": "类别判断",
  "materials": ["材质或结构卖点"],
  "colors": ["主要颜色"],
  "styleGuess": "视觉风格",
  "compositionGuess": "构图方式",
  "lightingGuess": "光线方式",
  "backgroundGuess": "背景判断",
  "recommendedUseCases": ["商品主图", "种草封面"],
  "recommendedSize": "2048x2048 px",
  "confidence": 0.78
}
```

如果模型返回内容无法解析，界面会提示“视觉模型返回格式无法解析”，不会覆盖当前本地推断。

## 当前安全边界

- 不保存 API Key。
- 不自动上传图片。
- 不点击“模型反推”就不调用远端模型。
- Web 预览模式不读取本机密钥，也不执行真实模型调用。
- 模型只能分析图片中可观察信息。
- 不允许模型猜测品牌、价格、销量、功效承诺或平台数据。
- 模型不可用时，本地 heuristic 图片推断和 Prompt 拼装仍可用。

## 本机验证记录

已完成验证：

- `npm run check` 通过。
- 工作台标题显示阶段 10。
- 图片分析卡显示“模型反推”按钮。
- 未配置本机 API Key 时不会执行真实远端调用。
- Web 预览模式会提示真实视觉模型 adapter 需要在 Electron 桌面端运行。

待真实密钥验证：

- 使用有效 OpenAI API Key 完成一次真实图片反推。
- 使用自定义 Responses 兼容端点完成一次真实图片反推。
