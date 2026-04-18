# AssetFlow – User Flow v1

## 1. Design Goal

User Flow v1 defines the minimal usable flows for AssetFlow.

This version focuses only on:

- capturing valuable content
- converting it into assets
- organizing by Topic
- explicitly selecting assets
- reusing them in AI tasks

It is not designed for:

- complex workflows
- multi-step automation
- recommendation systems
- collaboration scenarios

---

## 2. Core Flows Overview

AssetFlow v1 contains only three core flows:

1. Save as Asset
2. Select for Context
3. Import Resource

All flows serve one closed loop:

**Input → Asset → Select → Context → AI Task**

Note:

- `Import Resource` belongs to the v1 product flow
- Prototype v0.1 intentionally defers independent Resource implementation

---

## 3. Flow 1 – Save as Asset

### 3.1 Purpose

Convert valuable content into a reusable Asset.

This is the most critical flow. If this flow fails, the system has no foundation.

### 3.2 Trigger Scenarios

User decides content is worth saving:

- a passage from a ChatGPT conversation
- a self-written summary
- an AI-generated result
- copied content from an external source

### 3.3 Steps

1. Capture content
2. Choose Topic
3. Choose Asset type
4. Optionally run AI Transform
5. Review
6. Save

### 3.4 Output

A persisted Asset that:

- belongs to a Topic
- is searchable
- can be reused

### 3.5 Constraints

- do not force heavy structure
- do not require perfection
- prioritize saving over over-editing

---

## 4. Flow 2 – Select for Context

### 4.1 Purpose

Explicitly select Assets and reuse them in a new AI task.

This flow is what makes AssetFlow valuable.

### 4.2 Trigger Scenarios

User wants to:

- write a proposal
- do system design
- continue work in a Topic
- use existing assets to support AI output

### 4.3 Steps

1. Define task
2. Browse or search
3. Select Assets
4. Build Context Pack
5. Inject to AI
6. Continue the task

### 4.4 Output

- AI result
- optionally loop back into Flow 1 for further saving

### 4.5 Constraints

- no automatic recall
- no hidden context
- the user must know which assets were used

---

## 5. Flow 3 – Import Resource

### 5.1 Purpose

Bring external materials into the system as Resources.

Resources improve Asset generation and context quality.

### 5.2 Trigger Scenarios

User has:

- textbooks
- PDFs
- documents
- prompt templates
- external articles
- reference material collections

### 5.3 Steps

1. Input resource
2. Assign Topic optionally
3. Store resource
4. Optionally transform into Asset
5. Make available for selection

### 5.4 Output

A Resource that:

- can be referenced
- can participate in context
- can later be transformed into an Asset

### 5.5 Constraints

- Resource is not the same as Asset
- Resource does not require strong structure
- Resource may contain rough or unclean source content

---

## 6. Flow Relationship

```text
Flow 1: Save as Asset
        ↓
Flow 2: Select for Context
        ↓
AI Generate
        ↓
(Loop back to Flow 1)

Flow 3: Import Resource
        ↓
Flow 1 / Flow 2
```

---

## 7. Minimal UX Actions

System v1 only needs:

- Save as Asset
- Choose Topic
- Select Assets
- Search Assets
- Import Resource
- Insert Context

---

## 8. What v1 Does Not Do

- automatic asset recommendation
- automatic summarization of the full conversation
- automatic context assembly without user participation
- complex workflow orchestration
- multi-user collaboration
- permission control
- learning-path systems

---

## 9. Final Principle

User Flow v1 is intentionally minimal.

The system should behave like:

**an asset extraction + context assembly tool**

It should not behave like:

- a complex knowledge management system
- an automatic learning system
- an AI workflow engine

---

## 10. Success Criteria

User can:

1. quickly save valuable content as Asset
2. find historical assets by Topic
3. explicitly select assets for an AI task
4. improve AI output quality with those assets
