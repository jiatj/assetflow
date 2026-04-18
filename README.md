# AssetFlow

AssetFlow 是一个文件优先的外部资产层原型，用来把高价值内容沉淀为可复用的 `Asset`，并在后续 AI 任务中显性选择和回注这些资产。

当前仓库对应的是 `Prototype v0.1`，目标是验证最小闭环：

**Input → Asset → Select → Context → AI**

详细规格见：

- [docs/product/intent.md](/D:/idea-workspace/assetflow/docs/product/intent.md)
- [docs/product/system-design-v1.md](/D:/idea-workspace/assetflow/docs/product/system-design-v1.md)
- [docs/product/asset-schema-v1.md](/D:/idea-workspace/assetflow/docs/product/asset-schema-v1.md)
- [docs/product/prototype-v0.1-spec.md](/D:/idea-workspace/assetflow/docs/product/prototype-v0.1-spec.md)

## Current Structure

```text
assetflow/
  data/
    topics/
      topic_assetflow/
        topic.md
        assets/
        resources/
        attachments/
  docs/
  extension/
  server/
  index.sqlite
```

## Tech Stack

- Node.js
- Express
- sqlite3
- Chrome Extension Manifest V3
- Markdown + frontmatter
- SQLite index

## Development Setup

### 1. Prerequisites

Make sure these tools are available:

- Node.js 24+
- npm 11+
- Google Chrome or a Chromium-based browser

### 2. Install Server Dependencies

From the project root:

```powershell
Set-Location D:\idea-workspace\assetflow\server
npm install
```

### 3. Start the Local Server

```powershell
Set-Location D:\idea-workspace\assetflow\server
npm run dev
```

Expected output:

```text
AssetFlow server listening on http://localhost:3030
```

### 4. Verify the Health Endpoint

In another terminal:

```powershell
Invoke-RestMethod -Uri http://127.0.0.1:3030/health
```

Expected response:

```json
{
  "ok": true,
  "service": "assetflow-server"
}
```

### 5. Load the Chrome Extension

1. Open `chrome://extensions`
2. Enable `Developer mode`
3. Click `Load unpacked`
4. Select the [extension](/D:/idea-workspace/assetflow/extension) folder

Current extension files are only a prototype shell:

- [extension/manifest.json](/D:/idea-workspace/assetflow/extension/manifest.json)
- [extension/popup.html](/D:/idea-workspace/assetflow/extension/popup.html)
- [extension/content.js](/D:/idea-workspace/assetflow/extension/content.js)

## Local Development Workflow

Recommended order:

1. Start the local server
2. Implement or update an API endpoint in [server/src/index.js](/D:/idea-workspace/assetflow/server/src/index.js)
3. Verify the endpoint with `Invoke-RestMethod`
4. Reload the unpacked extension in Chrome
5. Connect the extension UI or content script to the local API

## Current Implemented Capability

The server currently supports:

- `GET /health`
- `POST /assets/save`

`POST /assets/save` currently does the following:

- validates `topicId`
- validates non-empty `content`
- rejects unknown topics with `400`
- defaults `type` to `note`
- auto-generates `title` when missing
- creates a markdown asset file under `data/topics/{topicId}/assets/`
- inserts an index record into `index.sqlite`

## Save Asset Example

Run this while the server is running:

```powershell
Invoke-RestMethod `
  -Method Post `
  -Uri http://127.0.0.1:3030/assets/save `
  -ContentType 'application/json' `
  -Body '{"topicId":"topic_assetflow","content":"This is a saved asset from README validation.","type":"note"}'
```

Example response:

```json
{
  "id": "asset_20260418_c5d4",
  "topicId": "topic_assetflow",
  "title": "This is a saved ass",
  "type": "note",
  "path": "data\\topics\\topic_assetflow\\assets\\2026-04-18-this-is-a-saved-ass-c5d4.md",
  "created_at": "2026-04-18",
  "updated_at": "2026-04-18"
}
```

## Deployment Steps

当前原型没有云部署要求，默认部署方式是**本地部署**。

### Local Deployment

1. Clone or copy the repository to the target machine
2. Install Node.js and npm
3. Run `npm install` inside [server](/D:/idea-workspace/assetflow/server)
4. Ensure [data](/D:/idea-workspace/assetflow/data) and [index.sqlite](/D:/idea-workspace/assetflow/index.sqlite) exist
5. Start the server with:

```powershell
Set-Location D:\idea-workspace\assetflow\server
npm start
```

6. Load the unpacked extension from [extension](/D:/idea-workspace/assetflow/extension)

### Notes for Future Deployment

If later you want background startup or machine-level availability, add one of:

- Windows Task Scheduler
- NSSM / Windows Service wrapper
- Docker packaging

These are not part of `Prototype v0.1`.

## Data Storage

- Topic metadata: `data/topics/{topic_id}/topic.md`
- Asset body: `data/topics/{topic_id}/assets/*.md`
- SQLite index: [index.sqlite](/D:/idea-workspace/assetflow/index.sqlite)

The source of truth is the markdown file. SQLite is only an index layer.

## Next Recommended Steps

1. Implement `GET /topics`
2. Implement `GET /topics/:topicId/assets`
3. Implement `GET /assets/search`
4. Implement `POST /context/build`
5. Connect the extension popup to the local API
