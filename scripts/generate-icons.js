/**
 * 从 ups/assets/app-icon.svg 生成各尺寸应用图标
 * 用法: node scripts/generate-icons.js
 * 产物: resources/icons/{128x128,512x512}.png, build/icon.png (256x256, 与旧文件规格一致)
 */
const path = require("path");
const fs = require("fs");
const sharp = require("sharp");

const SVG = path.resolve(__dirname, "../ups/assets/app-icon.svg");
const targets = [
  { out: path.resolve(__dirname, "../resources/icons/128x128.png"), size: 128 },
  { out: path.resolve(__dirname, "../resources/icons/512x512.png"), size: 512 },
  { out: path.resolve(__dirname, "../build/icon.png"), size: 256 },
];

(async () => {
  for (const t of targets) {
    const tmp = t.out + ".tmp.png";
    await sharp(SVG, { density: 300 })
      .resize(t.size, t.size)
      .png()
      .toFile(tmp);
    fs.renameSync(tmp, t.out);
    console.log("OK", t.size + "px ->", t.out);
  }
})();
