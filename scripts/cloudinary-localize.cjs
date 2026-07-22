const fs = require("fs");
const path = require("path");
const https = require("https");

const file = "F:\\siteeeeeeeee\\src\\data\\blog.ts";
const outDir = "F:\\siteeeeeeeee\\public\\images\\blog";
const src = fs.readFileSync(file, "utf8");

const urlRe = /https:\/\/res\.cloudinary\.com\/projectorpoint\/[^\s"')\]]+/g;
const urls = [...new Set([...src.matchAll(urlRe)].map((m) => m[0]))];
console.log("Unique URLs:", urls.length);

const extMap = {
  "image/jpeg": ".png",
  "image/jpg": ".png",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

function fetch(url, redirects = 0) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { "User-Agent": "Mozilla/5.0" } }, (res) => {
        if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && redirects < 5) {
          res.resume();
          const next = res.headers.location.startsWith("http")
            ? res.headers.location
            : "https://res.cloudinary.com" + res.headers.location;
          return resolve(fetch(next, redirects + 1));
        }
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error("HTTP " + res.statusCode + " for " + url));
        }
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => resolve({ buf: Buffer.concat(chunks), type: res.headers["content-type"] }));
      })
      .on("error", reject);
  });
}

function baseName(url) {
  const noQuery = url.split("?")[0];
  const seg = noQuery.split("/").pop();
  return seg.replace(/\.[a-z0-9]+$/i, "");
}

(async () => {
  const map = {}; // url -> local path
  for (const url of urls) {
    const base = baseName(url);
    try {
      const { buf, type } = await fetch(url);
      const ext = extMap[(type || "").split(";")[0].toLowerCase()] || ".png";
      let fname = base + ext;
      let i = 1;
      while (fs.existsSync(path.join(outDir, fname))) {
        fname = base + "_" + i + ext;
        i++;
      }
      fs.writeFileSync(path.join(outDir, fname), buf);
      map[url] = "/images/blog/" + fname;
      console.log("OK", fname, buf.length, type);
    } catch (e) {
      console.error("FAIL", url, e.message);
    }
  }
  let out = src;
  for (const [u, p] of Object.entries(map)) {
    out = out.split(u).join(p);
  }
  fs.writeFileSync(file, out);
  console.log("Replaced", Object.keys(map).length, "urls");
})();
