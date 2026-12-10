/**
 * 主进程代码混淆（防反编译·代码层）
 *
 * 用途：对 tsc 产物 export/electron 与 export/common 下的 .js 做中强度混淆
 * （javascript-obfuscator），提高 asar 解包后的通读门槛。渲染层不做全量混淆
 * （Next 产物已 minify，全量混淆有 React 运行时破坏风险）。
 *
 * 接入链路：dist:win 在 electron-builder 之前调用（npm run obfuscate-main）。
 * 前置条件：tsc 已执行（export/ 存在且新鲜）。脚本幂等性依赖 tsc 每次重编译
 * export/，请勿对同一份 export/ 连续跑两次。
 */
const fs = require("fs");
const path = require("path");
const JavaScriptObfuscator = require("javascript-obfuscator");

const root = path.resolve(__dirname, "..");
const targets = [
  path.join(root, "export", "electron"),
  path.join(root, "export", "common"),
];

const options = {
  // Node（Electron 主进程）环境
  target: "node",
  compact: true,
  comments: false,
  identifierNamesGenerator: "hexadecimal",
  renameGlobals: false, // CJS 模块保守起见不改全局名
  selfDefending: false, // 避免 selfDefending 与格式化/压缩工具互相干扰导致运行时崩
  // 字符串混淆：URL/命令行参数等关键串进字符串池并 RC4 加密
  stringArray: true,
  stringArrayThreshold: 0.8,
  stringArrayEncoding: ["rc4"],
  stringArrayRotate: true,
  stringArrayShuffle: true,
  stringArrayCallsTransform: true,
  splitStrings: true,
  splitStringsChunkLength: 10,
  // 控制流轻度扁平化
  controlFlowFlattening: true,
  controlFlowFlatteningThreshold: 0.5,
  deadCodeInjection: false, // 体积与启动性能考虑，不注入死代码
  debugProtection: false,
  disableConsoleOutput: false,
  numbersToExpressions: true,
  unicodeEscapeSequence: false,
};

function walkJsFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkJsFiles(full));
    else if (entry.isFile() && entry.name.endsWith(".js")) out.push(full);
  }
  return out;
}

function main() {
  let count = 0;
  let bytesBefore = 0;
  let bytesAfter = 0;
  for (const dir of targets) {
    if (!fs.existsSync(dir)) {
      console.error(`[obfuscate-main] 目录不存在: ${dir}（先跑 tsc）`);
      process.exit(1);
    }
    for (const file of walkJsFiles(dir)) {
      const code = fs.readFileSync(file, "utf8");
      const result = JavaScriptObfuscator.obfuscate(code, options);
      fs.writeFileSync(file, result.getObfuscatedCode(), "utf8");
      count++;
      bytesBefore += code.length;
      bytesAfter += result.getObfuscatedCode().length;
    }
  }
  const mb = (n) => (n / 1024 / 1024).toFixed(2);
  console.log(
    `[obfuscate-main] 混淆完成：${count} 个文件，${mb(bytesBefore)}MB → ${mb(bytesAfter)}MB`,
  );
}

main();
