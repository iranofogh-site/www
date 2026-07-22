const fs = require("fs");
const path = require("path");

const serverJs = path.join(process.cwd(), ".next", "standalone", "server.js");
const content = fs.readFileSync(serverJs, "utf8");
const matches = content.match(/static[^"\\]*/g);
console.log("Static refs:", matches ? matches.slice(0, 15) : "none");
