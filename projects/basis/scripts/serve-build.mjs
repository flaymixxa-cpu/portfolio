import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";

const root = resolve("dist");
const rules = (await readFile(join(root, "_headers"), "utf8"))
  .trim()
  .split(/\n\n+/)
  .map((rule) => {
    const [pattern, ...lines] = rule.split("\n");
    const headers = lines.map((line) => {
      const separator = line.indexOf(":");
      return [
        line.slice(0, separator).trim(),
        line.slice(separator + 1).trim(),
      ];
    });
    return { prefix: pattern.slice(0, -1), headers };
  });
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".avif": "image/avif",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};
const notFound = await readFile(join(root, "404.html"));
const port = Number(process.env.BASIS_PORT ?? 4321);

createServer(async (request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(
      new URL(request.url, "http://localhost").pathname,
    );
  } catch {
    response.writeHead(400).end();
    return;
  }
  for (const { prefix, headers } of rules) {
    if (pathname.startsWith(prefix)) {
      for (const [key, value] of headers) response.setHeader(key, value);
    }
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  const route = pathname.endsWith("/") ? pathname + "index.html" : pathname;
  const file = resolve(root, "." + route);
  let status = 200;
  let type = types[extname(file)] ?? "application/octet-stream";
  let content = notFound;
  try {
    if (!file.startsWith(root + sep) || route === "/_headers")
      throw new Error();
    content = await readFile(file);
  } catch {
    status = 404;
    type = types[".html"];
  }
  response.writeHead(status, {
    "Content-Type": type,
    "Content-Length": content.length,
  });
  response.end(request.method === "HEAD" ? undefined : content);
}).listen(port, "127.0.0.1");
