const fs = require("fs");
const path = require("path");

const root = "F:\\siteeeeeeeee";
const skipDirs = new Set(["node_modules", ".git", ".next", ".opencode", "coverage", "dist", "build", ".vercel"]);

const textExt = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".json", ".css", ".scss", ".less",
  ".html", ".htm", ".md", ".mdx", ".svg", ".xml", ".yml", ".yaml", ".txt", ".env",
  ".graphql", ".vue", ".astro", ".config",
]);

const NUL = String.fromCharCode(0);
let renamed = 0;
let replacedFiles = 0;
let replacedCount = 0;

function isJpg(name) {
  return /\.png$/i.test(name);
}

function isTextFile(name) {
  return textExt.has(path.extname(name).toLowerCase());
}

function walk(dir) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    if (skipDirs.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      walk(full);
    } else if (e.isFile()) {
      if (isJpg(e.name)) {
        const newName = e.name.replace(/\.png$/i, ".png");
        fs.renameSync(full, path.join(dir, newName));
        renamed++;
      } else if (isTextFile(e.name)) {
        try {
          const buf = fs.readFileSync(full);
          const txt = buf.toString("utf8");
          if (txt.indexOf(NUL) !== -1) continue;
          if (txt.includes(".png")) {
            const out = txt.replace(/\.png/gi, ".png");
            if (out !== txt) {
              fs.writeFileSync(full, out);
              replacedFiles++;
              replacedCount += (txt.match(/\.png/gi) || []).length;
            }
          }
        } catch (err) {
          console.error("ERR text", full, err.message);
        }
      }
    }
  }
}

walk(root);
console.log("Renamed files:", renamed);
console.log("Text files updated:", replacedFiles, "(.png -> .png occurrences:", replacedCount + ")");
