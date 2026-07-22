const fs = require("fs");
const path = require("path");

const dir = path.join(process.cwd(), ".next", "standalone");
const staticSrc = path.join(process.cwd(), ".next", "static");
const staticDst = path.join(dir, ".next", "static");

if (fs.existsSync(dir)) {
  fs.readdirSync(dir).forEach((f) => {
    if (f.endsWith(".zip")) fs.unlinkSync(path.join(dir, f));
  });
}

if (fs.existsSync(staticSrc)) {
  fs.mkdirSync(path.join(dir, ".next"), { recursive: true });
  fs.cpSync(staticSrc, staticDst, { recursive: true, force: true });
  console.log("postbuild: Static files copied successfully");
} else {
  console.log("postbuild: Source static directory not found");
}
