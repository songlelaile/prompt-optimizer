# 阶段 3：Prompt 引擎说明

## 当前目标

让系统在完整工作台 UI 完成前，也能通过数据层生成稳定的中文 Prompt、English Prompt 和 Negative Prompt。

## 已建立服务

```text
src/services/recommendationService.ts
src/services/promptAssemblyService.ts
src/services/imageAnalysisService.ts
src/services/textParseService.ts
src/services/promptPolishService.ts
src/services/index.ts
```

## 服务职责

- `recommendationService`：根据平台、用途、类别、风格、图片分析和用户手动选择，补齐尺寸、构图、光线和风险限制。
- `promptAssemblyService`：生成中文 Prompt、English Prompt、Negative Prompt 和完整 `PromptResult`。
- `imageAnalysisService`：提供 P0 占位/基础推断接口，返回 `source: "heuristic"`，不伪装成真实模型识别。
- `textParseService`：从自然语言中提取商品名、平台、用途、风格和类别。
- `promptPolishService`：提供本地规则化整理，不依赖远端模型。

## 当前验收样例

已覆盖 3 个测试场景：

- 淘宝主图：`白色女袜，甜美风，淘宝主图`
- 小红书种草封面：`轻薄防晒衫`
- 亚马逊白底/主图：`玻璃精华瓶`

## 关键规则

- 用户手动选择优先于推荐规则。
- 空缺字段会通过平台、用途、类别和风格规则补齐。
- 强制风险限制始终进入 Negative Prompt。
- 未接入真实多模态模型时，图片分析结果必须标记为 `heuristic` 或 `mock`。

## 下一阶段衔接

阶段 4 的工作台 UI 可以直接调用：

```ts
parseUserDescription(text)
assemblePromptResult(promptRequest)
buildPromptRecommendation(promptRequest)
analyzeImage(file)
```

