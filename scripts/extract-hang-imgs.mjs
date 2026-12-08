import fs from "fs";
import path from "path";

const html = fs.readFileSync(
  "C:/Users/kadir/Desktop/askili-urun-galerisi-foto.html",
  "utf8",
);
const m = html.match(/const IMG=(\{.*?\});/s);
if (!m) {
  console.error("IMG not found");
  process.exit(1);
}
const IMG = eval(`(${m[1]})`);
const outDir = path.resolve("public/hang");
fs.mkdirSync(outDir, { recursive: true });

const meta = {};
for (const [k, v] of Object.entries(IMG)) {
  const prefix = "data:image/webp;base64,";
  if (!v.s.startsWith(prefix)) {
    console.error("unexpected format", k);
    process.exit(1);
  }
  const buf = Buffer.from(v.s.slice(prefix.length), "base64");
  fs.writeFileSync(path.join(outDir, `${k}.webp`), buf);
  meta[k] = { a: v.a, hx: v.hx, src: `/hang/${k}.webp` };
  console.log(k, "a=" + v.a, "hx=" + v.hx, "bytes=" + buf.length);
}
fs.writeFileSync(
  path.join(outDir, "meta.json"),
  JSON.stringify(meta, null, 2),
);
