import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeLogs, samples } from "./analyzer.js";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const port = Number(process.env.PORT || 3001);
const assets = {
  "/": ["public/index.html", "text/html"],
  "/app.js": ["public/app.js", "text/javascript"],
  "/styles.css": ["public/styles.css", "text/css"]
};

const send = (res, status, value, type = "application/json") => {
  res.writeHead(status, { "content-type": `${type}; charset=utf-8` });
  res.end(type === "application/json" ? JSON.stringify(value) : value);
};

const readBody = req => new Promise((resolve, reject) => {
  let body = "";
  req.on("data", chunk => {
    body += chunk;
    if (body.length > 120_000) reject(new Error("Request is too large."));
  });
  req.on("end", () => {
    try { resolve(JSON.parse(body || "{}")); }
    catch { reject(new Error("Request must contain valid JSON.")); }
  });
});

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (req.method === "GET" && assets[url.pathname]) {
      const [file, type] = assets[url.pathname];
      return send(res, 200, fs.readFileSync(path.join(root, file), "utf8"), type);
    }
    if (req.method === "GET" && url.pathname === "/api/samples") return send(res, 200, samples);
    if (req.method === "POST" && url.pathname === "/api/analyze") {
      const body = await readBody(req);
      return send(res, 200, analyzeLogs(body.logs));
    }
    if (req.method === "GET" && url.pathname === "/health") return send(res, 200, { status: "ok" });
    return send(res, 404, { error: "Not found" });
  } catch (error) {
    return send(res, 400, { error: error.message });
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`AI Log Analyzer running at http://localhost:${port}`);
});
