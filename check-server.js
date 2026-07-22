const fs = require("fs");
const path = require("path");

const serverJs = path.join(process.cwd(), ".next", "standalone", "server.js");
const content = fs.readFileSync(serverJs, "utf8");

// Search for static file serving configuration
const staticMatches = content.match(/static[^"\\]*/g);
console.log("Static refs:", staticMatches ? staticMatches.slice(0, 20) : "none");

// Search for distDir
const distDirMatches = content.match(/distDir[^,]*/g);
console.log("distDir refs:", distDirMatches ? distDirMatches.slice(0, 10) : "none");

// Search for _next/static path
const nextStaticMatches = content.match(/\/_next\/static[^"']*/g);
console.log("_next/static refs:", nextStaticMatches ? nextStaticMatches.slice(0, 10) : "none");

// Check what's in the standalone directory
const standaloneDir = path.join(process.cwd(), ".next", "standalone");
console.log("\nStandalone dir contents:", fs.readdirSync(standaloneDir).join(", "));

const nextDir = path.join(standaloneDir, ".next");
if (fs.existsSync(nextDir)) {
  console.log(".next dir contents:", fs.readdirSync(nextDir).join(", "));
  
  const staticDir = path.join(nextDir, "static");
  if (fs.existsSync(staticDir)) {
    console.log("static dir contents:", fs.readdirSync(staticDir).join(", "));
    
    const chunksDir = path.join(staticDir, "chunks");
    if (fs.existsSync(chunksDir)) {
      const cssFiles = fs.readdirSync(chunksDir).filter(f => f.endsWith('.css'));
      console.log("CSS files in chunks:", cssFiles.join(", "));
    }
  }
}
