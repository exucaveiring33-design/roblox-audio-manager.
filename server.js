const express = require("express");
const multer = require("multer");
const path = require("path");

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024, files: 1 }
});

app.use(express.static(path.join(__dirname, "public")));

app.post("/api/upload", upload.single("audio"), async (req, res) => {
  try {
    const apiKey = req.get("x-roblox-api-key");
    const userId = String(req.body.userId || "").trim();
    const displayName = String(req.body.displayName || "").trim();
    const description = String(req.body.description || "Audio uploaded through Audio Manager").trim();
    const file = req.file;

    if (!apiKey || !userId || !displayName || !file) {
      return res.status(400).json({ error: "Informe API Key, User ID, nome e arquivo MP3." });
    }
    if (!/^\d+$/.test(userId)) {
      return res.status(400).json({ error: "O User ID deve conter apenas números." });
    }
    if (!file.originalname.toLowerCase().endsWith(".mp3")) {
      return res.status(400).json({ error: "Envie arquivos .mp3." });
    }

    const form = new FormData();
    form.append("request", JSON.stringify({
      assetType: "Audio",
      displayName,
      description,
      creationContext: { creator: { userId } }
    }));
    form.append("fileContent", new Blob([file.buffer], { type: "audio/mpeg" }), file.originalname);

    const upstream = await fetch("https://apis.roblox.com/assets/v1/assets", {
      method: "POST",
      headers: { "x-api-key": apiKey },
      body: form
    });

    const body = await upstream.text();
    let data;
    try { data = JSON.parse(body); } catch { data = { raw: body }; }

    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: data.message || data.error || "Roblox recusou o upload.",
        details: data
      });
    }
    res.json(data);
  } catch (err) {
    const message = err.code === "LIMIT_FILE_SIZE"
      ? "O arquivo ultrapassa 20 MB."
      : (err.message || "Falha ao enviar o arquivo.");
    res.status(500).json({ error: message });
  }
});

app.get("/api/operation/:operationId", async (req, res) => {
  try {
    const apiKey = req.get("x-roblox-api-key");
    const operationId = req.params.operationId;
    if (!apiKey) return res.status(400).json({ error: "API Key ausente." });
    if (!/^[A-Za-z0-9_-]+$/.test(operationId)) {
      return res.status(400).json({ error: "ID de operação inválido." });
    }
    const upstream = await fetch(
      `https://apis.roblox.com/assets/v1/operations/${encodeURIComponent(operationId)}`,
      { headers: { "x-api-key": apiKey } }
    );
    const body = await upstream.text();
    let data;
    try { data = JSON.parse(body); } catch { data = { raw: body }; }
    res.status(upstream.status).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message || "Falha ao consultar operação." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "127.0.0.1", () => {
  console.log(`Audio Manager aberto em http://127.0.0.1:${PORT}`);
});