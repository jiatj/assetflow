# AssetFlow – Prototype v0.1 Spec

## 1. Overview

### Task Name

AssetFlow Prototype v0.1

### Goal

实现一个最小可工作的原型，用于验证以下闭环：

**Input → Asset → Select → Context → AI**

Prototype v0.1 只要求支持：

1. Save content as Asset
2. Copy → Save shortcut
3. Browse assets
4. Select assets and build context
5. Inject context into ChatGPT input

这不是完整产品，也不是完整 v1 实现。

---

## 2. Scope

### Included

- Chrome Extension
- Local Node.js service
- Markdown-based asset storage
- SQLite index
- Topic-based browsing
- Context building and injection

### Excluded

- authentication
- multi-user support
- Electron / Tauri
- complex UI frameworks
- background sync
- vector search / embedding
- auto recommendation
- workflow engine
- independent Resource flow

### Resource Policy

`Resource` 是 v1 领域模型的一部分，但为了保持 Prototype v0.1 的闭环最小化，本版本**刻意暂缓实现独立 Resource 流程**。

---

## 3. Architecture Constraints

### 3.1 File-First

- All assets must be stored as `.md`
- Topic metadata must be stored as `topic.md`
- Frontmatter is the metadata carrier for both Topic and Asset
- SQLite is used only as an index layer

### 3.2 Topic-Based

- Each asset must belong to exactly one topic
- Topic is a folder
- The server must not auto-create Topic during asset save

### 3.3 Minimal Dependency

- Avoid heavy frameworks
- Prefer vanilla JS or minimal libraries

---

## 4. Directory Structure

```text
assetflow/
  server/
  extension/
  data/
    topics/
      {topic_id}/
        topic.md
        assets/
          *.md
        resources/
        attachments/
  index.sqlite
```

---

## 5. Required APIs

### 5.1 POST /assets/save

Input:

```json
{
  "topicId": "string",
  "title": "string",
  "type": "string",
  "content": "string"
}
```

Behavior:

- validate input
- verify topic exists
- create markdown asset file
- update SQLite index

### 5.2 GET /topics

Return topic list derived from existing `topic.md` files.

### 5.3 GET /topics/:topicId/assets

Return asset list for the specified topic.

### 5.4 GET /assets/search?q=

Minimum behavior:

- keyword match in title

### 5.5 POST /context/build

Input:

```json
{
  "task": "string",
  "assetIds": ["string"]
}
```

Output:

```json
{
  "contextText": "string"
}
```

---

## 6. Storage Rules

### 6.1 Topic Format

```md
---
id: topic_assetflow
title: AssetFlow
status: active
created_at: 2026-04-18
updated_at: 2026-04-18
---

# AssetFlow
```

### 6.2 Asset Format

```md
---
id: asset_20260418_8f3a
topic_id: topic_assetflow
title: System Design v1
type: note
created_at: 2026-04-18
updated_at: 2026-04-18
---

content here
```

### 6.3 Index Shape

SQLite 至少应能索引：

- id
- topic_id
- title
- type
- path
- created_at
- updated_at

---

## 7. Execution Rules

### 7.1 Missing Topic

When `POST /assets/save` receives a non-existent `topicId`:

- return `400`
- do not auto-create Topic

### 7.2 ID Generation

Rules:

- Topic ID: `topic_{slug}`
- Asset ID: `asset_{timestamp}_{shortid}`
- Resource ID: reserved for future versions
- Context Pack ID: runtime-only in prototype v0.1

Examples:

- `topic_assetflow`
- `asset_20260418_8f3a`

### 7.3 Slug Generation

Rules:

- generate from title
- lowercase
- spaces become `-`
- remove or simplify unsupported punctuation
- slug is used for filenames, not as the source of truth ID

### 7.4 Filename Rule

Asset filename format:

`{date}-{slug}-{shortid}.md`

Example:

`2026-04-18-system-design-v1-8f3a.md`

This rule should be sufficient to avoid most collisions without extra logic.

### 7.5 Missing Title

When saving an asset without a title:

- generate from the first 20 characters of content
- remove line breaks
- truncate if needed

### 7.6 Context Build Order

Context must be assembled in the exact order selected by the user.

Do not reorder assets intelligently.

### 7.7 Context Truncation

Prototype v0.1 uses simple truncation rules:

- each asset contributes at most 3000 characters
- total context is capped at 10000 characters
- when truncated, append `[内容已截断]`

### 7.8 Error Codes

Minimum error codes:

- `400`: invalid input
- `404`: topic or asset not found
- `500`: file read/write failure

### 7.9 Minimum Validation

For `POST /assets/save`:

- `topicId` is required
- `content` is required and must be non-empty after trimming
- `type` defaults to `note` if omitted
- `title` is auto-generated if omitted

---

## 8. Task Breakdown

### Task 1 – Local Server

Goal:

- implement the required API server

Constraints:

- use local filesystem and SQLite only
- keep implementation simple

### Task 2 – Asset Storage

Goal:

- implement file-first storage based on `topic.md` and asset markdown files

### Task 3 – Chrome Extension Core

Goal:

- enable Save + Select + Inject

Required behaviors:

- detect selected text
- send content to `/assets/save`
- listen to copy event
- if copied text length is greater than 30, show a toast
- toast must require explicit click
- do not auto-save

On save from copy flow:

- auto-generate title
- use default topic
- call API

### Task 4 – Extension Popup

Goal:

- provide minimal UI for browsing and selecting assets

Required UI elements:

- Topic list
- Asset list
- Checkbox
- Task input
- Build Context button
- Insert to ChatGPT button

Behavior:

1. select assets
2. input task
3. call `/context/build`
4. insert result into ChatGPT textarea

### Task 5 – Context Injection

Goal:

- append built context to the ChatGPT input box

Minimum behavior:

- find textarea
- append text

Context template:

```text
当前任务：
{task}

相关资产：

[title]
content

请基于以上继续。
```

---

## 9. Acceptance Criteria

Prototype v0.1 is done only if:

### Save

- can save selected text to file
- file exists in the correct topic folder

### Copy

- copying text triggers a toast
- clicking save creates an asset

### Browse

- can list topics
- can list assets

### Select

- can select 1 to 3 assets

### Context

- can generate context string

### Inject

- context appears in the ChatGPT input box

---

## 10. Development Rules

- do not refactor unrelated code
- do not add extra features
- do not redesign schema
- do not introduce new abstractions without need

If something is unclear:

**choose the simplest solution that still matches this spec**

---

## 11. Output Requirements

Before coding:

- list files to create
- list API endpoints

After coding:

- show directory tree
- show sample asset file
- show example context output

---

## 12. Deferred Items

Not part of Prototype v0.1:

- independent Resource support
- AI transform layer beyond minimal save flow
- desktop app
