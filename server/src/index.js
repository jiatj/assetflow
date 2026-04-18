const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const express = require("express");

const app = express();
const port = process.env.PORT || 3030;

const workspaceRoot = path.resolve(__dirname, "..", "..");
const dataRoot = path.join(workspaceRoot, "data");
const topicsRoot = path.join(dataRoot, "topics");
const dbPath = path.join(workspaceRoot, "index.sqlite");

app.use(express.json());

const db = new sqlite3.Database(dbPath);

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function onRun(error) {
      if (error) {
        reject(error);
        return;
      }
      resolve(this);
    });
  });
}

function collapseWhitespace(value) {
  return value.replace(/\s+/g, " ").trim();
}

function buildDateParts(date = new Date()) {
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return {
    isoDate: `${year}-${month}-${day}`,
    compactDate: `${year}${month}${day}`,
  };
}

function buildShortId() {
  return crypto.randomBytes(2).toString("hex");
}

function buildSlug(value) {
  const normalized = value.normalize("NFKC").toLowerCase();
  const collapsed = normalized.replace(/\s+/g, "-");
  const cleaned = collapsed.replace(/[^\p{Letter}\p{Number}-]+/gu, "");
  const compacted = cleaned.replace(/-+/g, "-").replace(/^-|-$/g, "");
  return compacted || "untitled";
}

function buildTitleFromContent(content) {
  const singleLine = collapseWhitespace(content);
  return singleLine.slice(0, 20) || "Untitled";
}

function buildAssetMarkdown(asset) {
  return [
    "---",
    `id: ${asset.id}`,
    `topic_id: ${asset.topicId}`,
    `title: ${asset.title}`,
    `type: ${asset.type}`,
    `created_at: ${asset.createdAt}`,
    `updated_at: ${asset.updatedAt}`,
    "---",
    "",
    asset.content,
    "",
  ].join("\n");
}

async function ensureSchema() {
  await run(`
    CREATE TABLE IF NOT EXISTS assets (
      id TEXT PRIMARY KEY,
      topic_id TEXT NOT NULL,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      path TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
}

async function topicExists(topicId) {
  const topicFile = path.join(topicsRoot, topicId, "topic.md");

  try {
    await fs.access(topicFile);
    return true;
  } catch {
    return false;
  }
}

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "assetflow-server",
  });
});

app.post("/assets/save", async (req, res) => {
  const topicId = typeof req.body.topicId === "string" ? req.body.topicId.trim() : "";
  const rawContent = typeof req.body.content === "string" ? req.body.content : "";
  const trimmedContent = rawContent.trim();
  const requestedType = typeof req.body.type === "string" ? req.body.type.trim() : "";
  const requestedTitle = typeof req.body.title === "string" ? req.body.title : "";

  if (!topicId) {
    res.status(400).json({ error: "topicId is required" });
    return;
  }

  if (!trimmedContent) {
    res.status(400).json({ error: "content is required" });
    return;
  }

  if (!(await topicExists(topicId))) {
    res.status(400).json({ error: "topic does not exist" });
    return;
  }

  const title = collapseWhitespace(requestedTitle) || buildTitleFromContent(trimmedContent);
  const type = requestedType || "note";
  const { isoDate, compactDate } = buildDateParts();
  const shortId = buildShortId();
  const slug = buildSlug(title);
  const assetId = `asset_${compactDate}_${shortId}`;
  const fileName = `${isoDate}-${slug}-${shortId}.md`;
  const relativePath = path.join("data", "topics", topicId, "assets", fileName);
  const absolutePath = path.join(workspaceRoot, relativePath);

  const asset = {
    id: assetId,
    topicId,
    title,
    type,
    createdAt: isoDate,
    updatedAt: isoDate,
    content: trimmedContent,
  };

  try {
    await fs.mkdir(path.dirname(absolutePath), { recursive: true });
    await fs.writeFile(absolutePath, buildAssetMarkdown(asset), "utf8");

    await run(
      `
        INSERT INTO assets (id, topic_id, title, type, path, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [asset.id, asset.topicId, asset.title, asset.type, relativePath, asset.createdAt, asset.updatedAt]
    );

    res.status(201).json({
      id: asset.id,
      topicId: asset.topicId,
      title: asset.title,
      type: asset.type,
      path: relativePath,
      created_at: asset.createdAt,
      updated_at: asset.updatedAt,
    });
  } catch (error) {
    res.status(500).json({
      error: "failed to save asset",
      detail: error.message,
    });
  }
});

ensureSchema()
  .then(() => {
    app.listen(port, () => {
      console.log(`AssetFlow server listening on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Failed to initialize server:", error);
    process.exit(1);
  });
