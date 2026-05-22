# 阶段 9：真实模型 Adapter 接入说明

## 当前目标

阶段 9 开始把 P1 模型能力从“可配置”推进到“可调用”，但仍保持安全默认：

```text
设置模型供应商 -> Electron 主进程读取本机密钥 -> IPC 安全桥接 -> Prompt 润色 -> 回写当前输出
```

本阶段优先接入 Prompt 润色 adapter。图片反推仍停留在本地 heuristic 推断，真实视觉模型 adapter 放到后续阶段。

## 已实现能力

- 新增 Electron 侧 `promptPolishAdapter`。
- 支持 OpenAI 官方 Responses 接口。
- 支持自定义 OpenAI Responses 兼容接口。
- 设置区开启 Prompt 润色后，输出区出现“润色”操作闭环。
- 渲染层通过 preload 白名单 API 调用模型能力，不直接读取密钥。
- adapter 会先检查供应商、模型名、端点和本机环境变量。
- 模型返回后只覆盖三段输出：
  - 中文 Prompt。
  - English Prompt。
  - Negative Prompt。
- 润色结果可继续复制、采用、收藏和写入本地历史。
- Web 预览模式会明确提示必须在 Electron 桌面端运行真实 adapter。

## 支持范围

| 供应商 | 当前状态 | 说明 |
| --- | --- | --- |
| 不接入模型 | 可用 | 保持规则拼装模式 |
| OpenAI | 已接入 Prompt 润色 | 使用 `https://api.openai.com/v1/responses` |
| 自定义兼容接口 | 已接入 Prompt 润色 | 填写 `/v1` 或 `/v1/responses` 风格端点 |
| Gemini | 未接入 | 保留设置入口，后续单独实现 |
| 豆包 | 未接入 | 保留设置入口，后续单独实现 |

## 本机密钥规则

API Key 不进入设置文件，不进入 localStorage，不进入渲染层。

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

1. 在本机 shell 中配置对应环境变量。
2. 启动 Electron 桌面端。
3. 在设置区选择模型供应商。
4. 填写文本模型名称。
5. 如果使用自定义接口，填写接口端点。
6. 开启“Prompt 润色入口”。
7. 在输出区先生成 Prompt，再点击“润色”。

## 当前安全边界

- 不保存 API Key。
- 不在前端 bundle 中写入任何密钥。
- 不自动上传本地图片。
- 不静默调用远端模型，只有点击“润色”才调用。
- 不在模型不可用时阻断本地规则拼装。
- 不允许模型改变商品主体、售卖范围、尺寸比例和平台用途。
- 不允许模型新增品牌 Logo、价格、促销标签、二维码、水印或侵权 IP。

## Adapter 返回格式约束

模型必须返回 JSON：

```json
{
  "chinesePrompt": "优化后的中文 Prompt",
  "englishPrompt": "Optimized English Prompt",
  "negativePrompt": "优化后的 Negative Prompt"
}
```

如果返回内容无法解析，界面会提示“模型返回格式无法解析”，不会覆盖当前草稿。

## 验收状态

- 未配置 API Key 时，adapter 会返回明确错误，不触发空密钥请求。
- Web 预览模式不会尝试真实模型调用。
- Electron 桌面端具备模型状态检查和 Prompt 润色调用 IPC。
- 规则拼装、复制、采用、收藏、本地历史仍保持可用。
- Gemini 和豆包不会误判为已接入。

## 本机验证记录

已完成验证：

- `npm run check` 通过。
- 工作台标题显示阶段 9。
- 输出操作区显示“润色”按钮。
- 未配置本机 API Key 时不会执行真实远端调用。

待真实密钥验证：

- 使用有效 OpenAI API Key 进行一次真实 Prompt 润色。
- 使用自定义 Responses 兼容端点进行一次真实 Prompt 润色。
