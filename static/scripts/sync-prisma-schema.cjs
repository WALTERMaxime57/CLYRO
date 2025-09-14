// Copie le schema du core vers static/prisma/schema.prisma
const fs = require("fs");
const path = require("path");

const src = path.resolve(__dirname, "../../core/prisma/schema.prisma");
const dstDir = path.resolve(__dirname, "../prisma");
const dst = path.join(dstDir, "schema.prisma");

if (!fs.existsSync(src)) {
  console.error("[sync-prisma-schema] schema introuvable:", src);
  process.exit(1);
}

fs.mkdirSync(dstDir, { recursive: true });
fs.copyFileSync(src, dst);
console.log("[sync-prisma-schema] Copié:", src, "→", dst);