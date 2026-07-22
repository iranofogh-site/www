const fs = require("fs");

function findArrayStart(text) {
  const m = text.match(/=\s*\[/);
  if (!m) throw new Error("array start not found");
  return m.index + m[0].length - 1; // index of '['
}

function findMatchingBracket(text, start) {
  let depth = 0;
  let inStr = null;
  let escape = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (escape) escape = false;
      else if (ch === "\\") escape = true;
      else if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") { inStr = ch; continue; }
    if (ch === "[") depth++;
    else if (ch === "]") { depth--; if (depth === 0) return i; }
  }
  throw new Error("no matching bracket");
}

function topElements(text, start, end) {
  const els = [];
  let i = start + 1;
  let depth = 0;
  let inStr = null, escape = false;
  let segStart = i;
  let objStarted = false;
  while (i < end) {
    const ch = text[i];
    if (inStr) {
      if (escape) escape = false;
      else if (ch === "\\") escape = true;
      else if (ch === inStr) inStr = null;
      i++; continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") { inStr = ch; i++; continue; }
    if (ch === "{") { if (depth === 0) objStarted = true; depth++; i++; continue; }
    if (ch === "}") {
      depth--;
      if (depth === 0) { els.push({ start: segStart, end: i + 1, obj: objStarted }); segStart = i + 1; objStarted = false; }
      i++; continue;
    }
    if (ch === "," && depth === 0) {
      els.push({ start: segStart, end: i, obj: objStarted });
      segStart = i + 1; objStarted = false; i++; continue;
    }
    i++;
  }
  if (segStart < end) els.push({ start: segStart, end: end, obj: objStarted });
  return els;
}

function rebuild(text, start, end, keepObjs, keepNonObj) {
  const els = topElements(text, start, end);
  const kept = [];
  let objCount = 0;
  for (const e of els) {
    const t = text.slice(e.start, e.end);
    if (e.obj) {
      if (objCount < keepObjs) { kept.push(t.trim()); objCount++; }
    } else if (keepNonObj && t.trim() !== "") {
      kept.push(t.trim());
    }
  }
  return text.slice(0, start + 1) + "\n" + kept.join(",\n") + "\n" + text.slice(end);
}

const jobs = [
  { file: "src/data/products.ts", keepObjs: 25, keepNonObj: true },
  { file: "src/data/solar-products.ts", keepObjs: 25, keepNonObj: false },
  { file: "src/data/security-products.ts", keepObjs: 3, keepNonObj: false },
  { file: "src/data/camera-products.ts", keepObjs: 22, keepNonObj: false },
  { file: "src/data/pc-products.ts", keepObjs: 25, keepNonObj: false },
];

for (const job of jobs) {
  const text = fs.readFileSync(job.file, "utf8");
  const start = findArrayStart(text);
  const end = findMatchingBracket(text, start);
  const before = (text.slice(start + 1, end).match(/category:/g) || []).length;
  const out = rebuild(text, start, end, job.keepObjs, job.keepNonObj);
  fs.writeFileSync(job.file, out);
  const outStart = findArrayStart(out);
  const outEnd = findMatchingBracket(out, outStart);
  const after = (out.slice(outStart + 1, outEnd).match(/category:/g) || []).length;
  console.log(job.file, "objects before:", before, "-> kept objects:", job.keepObjs, (job.keepNonObj ? "(+spreads)" : ""));
}
