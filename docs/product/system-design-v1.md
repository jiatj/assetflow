# AssetFlow – System Design v1

## 1. System Goal

System v1 要解决的不是“做一个知识库平台”，而是：

**让用户可以把高价值内容稳定沉淀成资产，并能在后续 AI 任务中显性选择这些资产重新参与上下文。**

因此，System v1 只服务一个闭环：

**Input → AI Process → Asset Generate → Save → Select → Reuse**

---

## 2. System Boundary

### v1 Includes

1. 资产生成
2. 资产存储
3. Topic 组织
4. 资产检索与选择
5. 资产回注 AI 上下文
6. Resource 作为领域模型保留

### v1 Excludes

1. 自动推荐上下文
2. 复杂权限
3. 多人协作
4. 重型工作流引擎
5. 复杂主题树
6. 通用知识库能力
7. 平台级聊天替代

---

## 3. System Shape

**一个轻前端壳 + 一个本地/独立资产层 + 一组 AI 处理动作。**

- **外壳层**：负责触发、选择、查看、保存
- **资产层**：负责文件存储、索引、元数据
- **AI 层**：负责提炼、整理、转化、回注
- **连接层**：负责把资产和 ChatGPT 等外部系统轻量连接

---

## 4. Core Principles

### 4.1 Topic Is the Primary Unit

系统不是以单条笔记为主线，而是以 `Topic` 为主线。

- 单条内容天然碎片化
- Topic 才能承载持续沉淀
- Topic 更适合显性选择进入上下文

### 4.2 File-First, SQLite as Index

v1 采用：

- Markdown 文件保存正文
- frontmatter 保存最小元数据
- SQLite 作为轻索引层

原则是：

- 正文是主资产
- 元数据尽量少
- SQLite 不是主真相源，只是检索与列表能力的加速层

### 4.3 Explicit Selection Over Automatic Recall

系统不做黑箱召回。用户明确选择：

- 哪个 Topic
- 哪些 Assets
- 是否带入当前 AI 任务
- 以什么方式带入

### 4.4 Flexible Content, Not Heavy Structure

资产正文允许非常宽：

- 总结
- 方法
- 卡片
- prompt
- 资料摘录
- 对话提炼
- SOP
- 判断记录

v1 不要求高度标准化，只要求：

- 能保存
- 能找到
- 能再用

---

## 5. Core Objects

### 5.1 Topic

Topic 是一级容器，用于组织资产与后续上下文选择。

建议字段：

```yaml
id: topic_assetflow
title: AssetFlow
summary: AssetFlow 的产品与系统设计
tags: [assetflow, product, system]
status: active
created_at: 2026-04-17
updated_at: 2026-04-17
```

### 5.2 Asset

Asset 是系统中的核心沉淀结果。

建议字段：

```yaml
id: asset_20260418_8f3a
title: System Design v1
topic_id: topic_assetflow
type: spec
source_type: ai_generated
status: draft
tags: [system, v1]
created_at: 2026-04-18
updated_at: 2026-04-18
```

### 5.3 Resource

Resource 是增强材料，不是主线对象。

- 在领域模型中保留
- 在 prototype v0.1 中暂缓实现独立流程
- 后续可用于资料导入、模板支持和上下文增强

### 5.4 Context Pack

Context Pack 不是永久资产，而是一次 AI 任务的上下文组合结果。

组成包括：

- 当前任务说明
- 用户选择的 Topic
- 用户选择的 Assets
- 可选的 Resources
- 系统拼装出的上下文文本

---

## 6. Modules

### 6.1 Ingest Module

负责接收原始输入，并转成系统可处理的输入对象。

输入来源包括：

- 用户粘贴文本
- 对话内容摘取
- 手动创建空白资产
- 后续扩展的文件或资源导入

### 6.2 AI Transform Module

负责把原始输入转成可沉淀资产。

常见动作：

- 提炼总结
- 改写成结构化文档
- 生成 spec
- 生成卡片
- 对长对话抽取有效结论

### 6.3 Asset Store Module

负责真实保存资产。

- 创建 Topic 目录
- 写入 Markdown 文件
- 维护 frontmatter
- 更新 SQLite 索引

### 6.4 Index Module

负责查询，不负责做真相源。

推荐最小实现：SQLite

索引字段最少包括：

- asset id
- topic id
- title
- type
- tags
- path
- created_at
- updated_at
- summary

### 6.5 Retrieval & Selection Module

负责“找到并选中”。

v1 查询方式：

- 按 Topic 浏览
- 按关键词搜索
- 按 type 过滤
- 按 tag 过滤
- 最近更新排序

### 6.6 Context Builder Module

把用户选中的内容拼成 AI 可用上下文。

输入：

- 当前任务说明
- 选择的 Topic
- 若干 Assets

后续可扩展：

- 若干 Resources

输出：

```text
当前任务：
请完成 system design v1

相关 Topic：
AssetFlow

相关资产：
1. Product Intent v2
2. Asset Schema v1
3. System Notes

请基于以上内容继续。
```

### 6.7 Connector Module

负责和外部系统轻连接。

v1 只做两类连接：

1. Chat 界面连接
2. 本地文件连接

不提前做复杂第三方集成。

---

## 7. Minimal Flows

### Flow A: Save Asset

1. 用户选中内容或粘贴内容
2. 选择 Topic
3. 选择生成类型
4. AI Transform 可选处理
5. 用户简单确认
6. 保存为 Asset
7. 更新索引

### Flow B: Reuse Context

1. 输入当前任务
2. 浏览或搜索 Topic 与 Assets
3. 显性勾选资产
4. Context Builder 拼装
5. 插入聊天窗口或发送给 AI
6. AI 基于 Context Pack 继续生成

### Flow C: Resource Enhancement

这是 v1 领域模型中的保留流程，但 prototype v0.1 暂缓实现。

---

## 8. Storage Layout

建议以文件系统为主，SQLite 为索引层。

```text
assetflow/
  data/
    topics/
      topic_assetflow/
        topic.md
        assets/
          2026-04-18-system-design-v1-8f3a.md
          2026-04-18-asset-schema-v1-a12b.md
        resources/
        attachments/
  index.sqlite
```

---

## 9. File Formats

### 9.1 Topic File

`Topic` 和 `Asset` 统一为 `Markdown + frontmatter`。

```md
---
id: topic_assetflow
title: AssetFlow
summary: AssetFlow 产品与系统设计
tags: [assetflow, product]
status: active
created_at: 2026-04-18
updated_at: 2026-04-18
---

# AssetFlow

这里放 topic 简介、范围说明和关键链接。
```

### 9.2 Asset File

```md
---
id: asset_20260418_8f3a
title: System Design v1
topic_id: topic_assetflow
type: spec
status: draft
tags: [system, v1]
source_type: ai_generated
created_at: 2026-04-18
updated_at: 2026-04-18
---

# System Design v1

正文内容...
```

---

## 10. UI Guidance

v1 不做复杂 UI，只需要几个动作：

1. Save as Asset
2. Browse by Topic
3. Search Assets
4. Select for Context
5. Insert to Chat
6. Open Asset File

推荐最小界面：

- 左侧：Topic 列表
- 中间：当前 Topic 的资产列表
- 右侧：选中资产预览与加入上下文按钮
- 顶部：搜索框、保存当前内容

---

## 11. Human and AI Responsibilities

### AI Is Responsible For

- 提炼
- 改写
- 结构化输出
- 生成候选资产
- 生成上下文拼装结果

### Human Is Responsible For

- 判断内容是否值得沉淀
- 选择 Topic
- 决定是否保存
- 决定哪些资产回注
- 最终 review

结论：

**AssetFlow 不是自动记忆系统，而是“人主导、AI 加速”的外部资产系统。**

---

## 12. Technical Direction

### Frontend

- 浏览器扩展优先
- 提供最小 popup 与页面交互

### Backend

- 本地 Node.js 服务
- 提供保存资产、查询索引、读取文件、构建上下文

### Storage

- Markdown + SQLite

### AI

- 优先使用现有 LLM API
- 以 prompt/template 为主
- 不提前做复杂 agent 化

---

## 13. Key Interfaces

```ts
saveAsset(input: {
  topicId: string
  title?: string
  type?: string
  content: string
  tags?: string[]
})
```

```ts
searchAssets(input: {
  keyword?: string
  topicId?: string
  type?: string
  tags?: string[]
})
```

```ts
buildContextPack(input: {
  task: string
  topicId?: string
  assetIds: string[]
})
```

```ts
generateAsset(input: {
  topicId: string
  sourceContent: string
  targetType: string
  templateId?: string
})
```

---

## 14. Success Criteria

System v1 是否成立，只看这 4 件事：

1. 能稳定把内容沉淀成 Asset
2. 能按 Topic 管理
3. 能方便选中资产回注 AI
4. 能脱离聊天历史继续工作
