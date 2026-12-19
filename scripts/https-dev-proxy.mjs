import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import path from "node:path";

const PORT = Number(process.env.HTTPS_PROXY_PORT || "3443");
const TARGET_HOST = "127.0.0.1";
const TARGET_PORT = Number(process.env.TARGET_PORT || "3000");

const certDir = path.resolve(process.cwd(), ".local-data", "certs");
const key = fs.readFileSync(path.join(certDir, "dev-key.pem"));
const cert = fs.readFileSync(path.join(certDir, "dev-cert.pem"));

const server = https.createServer({ key, cert }, (req, res) => {
  const proxyReq = http.request(
    {
      hostname: TARGET_HOST,
      port: TARGET_PORT,
      path: req.url,
      method: req.method,
      headers: {
        ...req.headers,
        "x-forwarded-proto": "https",
      },
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode ?? 502, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    }
  );

  proxyReq.on("error", (err) => {
    if (!res.headersSent) {
      res.writeHead(502, { "Content-Type": "text/plain" });
    }
    res.end(`Proxy HTTPS error: ${err.message}`);
  });

  req.pipe(proxyReq, { end: true });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(
    `HTTPS dev proxy listo en https://0.0.0.0:${PORT} -> http://${TARGET_HOST}:${TARGET_PORT}`
  );
});
