const fs = require("fs");
const path = require("path");
const files = ["src/data/products.ts", "src/data/solar-products.ts", "src/data/security-products.ts", "src/data/camera-products.ts", "src/data/pc-products.ts"];
for (const f of files) {
  if (!fs.existsSync(f)) { console.log(f, "MISSING"); continue; }
  const s = fs.readFileSync(f, "utf8");
  const cats = [...s.matchAll(/category:\s*"([^"]+)"/g)].map((m) => m[1]);
  const c = {};
  cats.forEach((x) => (c[x] = (c[x] || 0) + 1));
  console.log("\n== " + f + " (total " + cats.length + ") ==");
  console.log(c);
}
