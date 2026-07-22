const fs = require("fs");
const s = fs.readFileSync("src/data/products.ts", "utf8");
const cats = [...s.matchAll(/category:\s*"([^"]+)"/g)].map((m) => m[1]);
const c = {};
cats.forEach((x) => (c[x] = (c[x] || 0) + 1));
console.log("total products:", cats.length);
console.log(c);
