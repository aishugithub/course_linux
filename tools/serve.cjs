// Tiny static server WITH HTTP Range support (CheerpJ needs Range; GitHub Pages has it,
// `python -m http.server` does not).   node poc/tools/serve.cjs [root] [port]
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.resolve(process.argv[2] || "."), port = +process.argv[3] || 8766;
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jar": "application/java-archive", ".png": "image/png", ".svg": "image/svg+xml" };
http.createServer((q, r) => {
  let f = path.join(root, decodeURIComponent(q.url.split("?")[0]));
  if (!f.startsWith(root)) { r.writeHead(403); return r.end(); }
  if (f.endsWith("/")) f += "index.html";
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) { r.writeHead(404); return r.end(); }
    const h = { "Content-Type": types[path.extname(f)] || "application/octet-stream", "Accept-Ranges": "bytes" };
    const m = /bytes=(\d*)-(\d*)/.exec(q.headers.range || "");
    if (m) {
      const s = m[1] ? +m[1] : st.size - +m[2], end = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
      r.writeHead(206, { ...h, "Content-Range": `bytes ${s}-${end}/${st.size}`, "Content-Length": end - s + 1 });
      fs.createReadStream(f, { start: s, end }).pipe(r);
    } else {
      r.writeHead(200, { ...h, "Content-Length": st.size });
      fs.createReadStream(f).pipe(r);
    }
  });
}).listen(port, () => console.log(`serving ${root} on http://localhost:${port}`));
