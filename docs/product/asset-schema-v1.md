# AssetFlow – Asset Schema v1

## 1. Design Goal

Asset Schema v1 defines the minimum core objects for AssetFlow.

It is designed for:

- stable asset persistence
- Topic-based organization
- explicit context selection
- lightweight portability
- file-first implementation

It is not designed for:

- complex permissions
- multi-user collaboration
- automatic recommendation
- heavy workflow orchestration
- deep hierarchical knowledge graph

---

## 2. Core Objects

AssetFlow v1 defines four core objects:

1. Topic
2. Asset
3. Resource
4. Context Pack

Supporting objects such as Tag, Attachment, Template, or Index Record may exist at implementation level, but they are not first-class domain objects in v1.

---

## 3. Common Rules

### 3.1 ID Rule

All core objects must have a globally unique `id`.

Recommended formats:

- `topic_xxx`
- `asset_xxx`
- `res_xxx`
- `ctx_xxx`

Examples:

- `topic_assetflow`
- `asset_system_design_v1`
- `res_intent_v2`
- `ctx_20260417_001`

### 3.2 Timestamp Rule

All timestamps use ISO-like string format:

- `YYYY-MM-DD`
- `YYYY-MM-DDTHH:mm:ssZ`

v1 allows date-only strings where sufficient.

### 3.3 Tag Rule

- `tags` is always an array of strings
- it may be empty
- it should remain lightweight
- tags are auxiliary, not the main organizational axis

### 3.4 Status Rule

Status fields are lifecycle hints, not workflow engines.

---

## 4. Topic Schema

### 4.1 Purpose

Topic is the primary organizational unit in AssetFlow.

All Assets and most Resources should belong to a Topic.

Topic is not a deep tree node in v1. It is a lightweight container centered around a clear subject.

### 4.2 Required Fields

```yaml
id: string
title: string
created_at: string
updated_at: string
status: string
```

### 4.3 Optional Fields

```yaml
summary: string
tags: string[]
slug: string
description: string
parent_topic_id: string | null
cover_asset_id: string | null
```

### 4.4 Full Example

```yaml
id: topic_assetflow
title: AssetFlow
summary: 独立公共资产层相关设计与沉淀
description: 用于组织 AssetFlow 产品、系统、schema、flow 等相关资产
slug: assetflow
tags:
  - assetflow
  - product
  - system
status: active
parent_topic_id:
cover_asset_id:
created_at: 2026-04-17
updated_at: 2026-04-17
```

### 4.5 Topic Status Enum

Recommended values:

- `active`
- `draft`
- `archived`

Do not add more in v1.

---

## 5. Asset Schema

### 5.1 Purpose

Asset is the core persisted content unit.

An Asset is a reusable result, not raw conversation noise.

Examples:

- note
- summary
- spec
- prompt
- card
- sop
- lesson material

### 5.2 Required Fields

```yaml
id: string
topic_id: string
title: string
type: string
status: string
content_format: string
created_at: string
updated_at: string
```

### 5.3 Optional Fields

```yaml
summary: string
tags: string[]
source_type: string
source_ref: string | null
author_type: string
version: string
path: string
related_asset_ids: string[]
related_resource_ids: string[]
```

### 5.4 Full Example

```yaml
id: asset_system_design_v1
topic_id: topic_assetflow
title: System Design v1
summary: AssetFlow 的 system 边界、模块和数据流设计
type: spec
status: draft
content_format: markdown
source_type: ai_generated
source_ref:
author_type: human_ai
version: v1
tags:
  - system
  - architecture
  - v1
path: topics/topic_assetflow/assets/2026-04-17-system-design-v1.md
related_asset_ids:
  - asset_intent_summary_v1
related_resource_ids:
  - res_intent_v2
created_at: 2026-04-17
updated_at: 2026-04-17
```

### 5.5 Asset Type Enum

Recommended v1 values:

- `note`
- `summary`
- `spec`
- `prompt`
- `card`
- `sop`
- `lesson`
- `reference`

If unsure, use `note`.

### 5.6 Asset Status Enum

Recommended v1 values:

- `draft`
- `final`
- `archived`

Optional:

- `deprecated`

### 5.7 Asset Source Type Enum

Recommended values:

- `manual`
- `ai_generated`
- `conversation_extract`
- `resource_transform`
- `imported`

### 5.8 Asset Author Type Enum

Recommended values:

- `human`
- `ai`
- `human_ai`

---

## 6. Resource Schema

### 6.1 Purpose

Resource is external or reference material used to support Asset generation or context enhancement.

Resource is part of the v1 domain model, even if Prototype v0.1 does not implement an independent Resource workflow.

### 6.2 Required Fields

```yaml
id: string
title: string
type: string
format: string
created_at: string
updated_at: string
```

### 6.3 Optional Fields

```yaml
topic_id: string | null
source_uri: string | null
path: string | null
summary: string
tags: string[]
status: string
import_method: string
derived_asset_ids: string[]
```

### 6.4 Full Example

```yaml
id: res_intent_v2
title: Product Intent v2
topic_id: topic_assetflow
summary: AssetFlow 的产品意图文档
type: file
format: markdown
status: active
source_uri:
path: topics/topic_assetflow/resources/intent.md
import_method: upload
tags:
  - intent
  - product
derived_asset_ids:
  - asset_intent_summary_v1
created_at: 2026-04-17
updated_at: 2026-04-17
```

### 6.5 Resource Type Enum

Recommended values:

- `file`
- `link`
- `template`
- `prompt_pack`
- `reference_material`

If unsure, use `file`.

### 6.6 Resource Format Enum

Examples:

- `markdown`
- `pdf`
- `txt`
- `docx`
- `html`
- `json`
- `image`
- `audio`

### 6.7 Resource Status Enum

Recommended values:

- `active`
- `archived`

### 6.8 Resource Import Method Enum

Recommended values:

- `upload`
- `paste`
- `link`
- `sync`
- `manual`

---

## 7. Context Pack Schema

### 7.1 Purpose

Context Pack is a temporary, task-oriented context assembly.

It is not the same as an Asset.

It exists to support explicit reuse:

- current task
- selected Topic
- selected Assets
- selected Resources
- built prompt/context payload

### 7.2 Required Fields

```yaml
id: string
title: string
task: string
asset_ids: string[]
resource_ids: string[]
created_at: string
updated_at: string
```

### 7.3 Optional Fields

```yaml
topic_id: string | null
summary: string
status: string
context_text: string
generator_type: string
pinned: boolean
expires_at: string | null
```

### 7.4 Full Example

```yaml
id: ctx_20260417_001
title: AssetFlow schema task context
task: 请完成 asset-schema-v1.md
topic_id: topic_assetflow
summary: 用于生成 schema v1 的上下文组合
asset_ids:
  - asset_system_design_v1
  - asset_intent_summary_v1
resource_ids:
  - res_intent_v2
status: active
context_text: |
  当前任务：请完成 asset-schema-v1.md
  主题：AssetFlow
  相关资产：
  1. System Design v1
  2. Intent Summary
  相关资源：
  3. Product Intent v2
generator_type: manual_select
pinned: false
expires_at:
created_at: 2026-04-17
updated_at: 2026-04-17
```

### 7.5 Context Pack Status Enum

Recommended values:

- `active`
- `archived`

### 7.6 Context Pack Generator Type Enum

Recommended values:

- `manual_select`
- `template_build`
- `ai_suggested`

In v1, prefer `manual_select`.

---

## 8. Relationships

- One Topic can contain many Assets
- One Topic can contain many Resources
- One Asset belongs to exactly one Topic
- One Resource may belong to zero or one Topic
- One Context Pack may reference one Topic
- One Context Pack can include many Assets
- One Context Pack can include many Resources

Relationship rules:

- Topic → Asset: required
- Topic → Resource: optional
- Asset ↔ Resource: lightweight ID references
- Context Pack ↔ Asset: inclusion list
- Context Pack ↔ Resource: inclusion list

---

## 9. Minimal Validation

### 9.1 Topic

- `id` required and unique
- `title` required
- `status` must be valid
- `created_at` required
- `updated_at` required

### 9.2 Asset

- `id` required and unique
- `topic_id` required and must exist
- `title` required
- `type` required
- `status` required
- `content_format` required
- `created_at` required
- `updated_at` required

### 9.3 Resource

- `id` required and unique
- `title` required
- `type` required
- `format` required
- `created_at` required
- `updated_at` required

### 9.4 Context Pack

- `id` required and unique
- `title` required
- `task` required
- `asset_ids` required and may be empty
- `resource_ids` required and may be empty
- `created_at` required
- `updated_at` required

---

## 10. File Mapping

### 10.1 Topic File

```text
topics/{topic_id}/topic.md
```

### 10.2 Asset File

```text
topics/{topic_id}/assets/{date}-{slug}.md
```

### 10.3 Resource File

Original file:

```text
topics/{topic_id}/resources/original-filename.ext
```

Optional sidecar metadata:

```text
topics/{topic_id}/resources/{resource_id}.md
```

### 10.4 Context Pack File

Optional persistence:

```text
context-packs/{context_id}.md
```

If not persisted, it may remain runtime-only.

---

## 11. Deliberately Excluded From v1 Core Schema

- user accounts
- permissions
- multi-tenant structure
- workflow step engines
- conversation thread as first-class domain object
- automatic recommendation records
- embedding/vector records as domain objects
- deep topic tree
- complex revision graph

---

## 12. Recommended Defaults

### 12.1 Topic Default

```yaml
status: active
tags: []
```

### 12.2 Asset Default

```yaml
type: note
status: draft
content_format: markdown
source_type: manual
author_type: human_ai
tags: []
related_asset_ids: []
related_resource_ids: []
```

### 12.3 Resource Default

```yaml
type: file
status: active
tags: []
derived_asset_ids: []
```

### 12.4 Context Pack Default

```yaml
asset_ids: []
resource_ids: []
status: active
generator_type: manual_select
pinned: false
```

---

## 13. Final Principle

AssetFlow v1 schema is intentionally small.

The primary axis is:

- Topic as container
- Asset as reusable result
- Resource as enhancement material
- Context Pack as explicit reuse mechanism

Only keep fields that directly support:

- persistence
- organization
- retrieval
- reuse
