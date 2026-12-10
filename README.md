<div align="center">

# 🆙 图昇

#### 免费开源的 AI 图像 / 视频放大工具

基于 [Upscayl](https://github.com/upscayl/upscayl) 二次开发，遵循 AGPL-3.0 开源。

💬 **加入 QQ 交流群**：[https://qm.qq.com/q/RJVeS2wuM8](https://qm.qq.com/q/RJVeS2wuM8)
（安装包获取、使用问题与反馈）

</div>

---

## ✨ 功能

- **图像放大**：4 倍无损放大低分辨率图片，内置 11 个 AI 模型，覆盖照片 / 动漫 / 数字艺术 / 通用场景
- **视频放大**：ffmpeg 抽帧 → AI 逐帧推理 → 合帧并保留音轨，内置模型全部可用
- **自定义模型**：支持加载 NCNN 格式（param + bin）自定义模型，更多模型见[网盘下载](https://pan.quark.cn/s/2c1791511e24)
- **批量处理**：一次选择整个文件夹批量升图
- **多格式输出**：PNG / JPG / WEBP，可选压缩率、TTA 模式、自定义分辨率
- **本地运行**：全部推理在本机完成，不上传任何图片

## 🖥 系统要求

- Windows 10 及以上（64 位）
- 支持 Vulkan 的显卡（NCNN 推理）；部分核显可能不支持，不妨一试

## 📦 安装

1. 加入 [QQ 交流群](https://qm.qq.com/q/RJVeS2wuM8)，在群文件中获取安装包（或绿色版 zip）
2. 双击安装（绿色版解压即用）
3. 若出现 SmartScreen 警告：点击「更多信息」→「仍要运行」（未做代码签名的正常提示）

## 🛠 从源码构建

```sh
git clone https://github.com/muyecuna/tusheng.git
cd tusheng

# 安装依赖（Electron 二进制需可访问网络）
npm install

# 本地运行（开发模式）
npm run dev

# 打包 Windows 安装包（NSIS + zip）
npm run dist:win
```

> 需要 Node.js 18+。打包链路会自动完成：链接密文生成（protect-secrets）→ TypeScript 编译 → Next.js 构建 → 主进程混淆（obfuscate-main）→ electron-builder 打包。

## ⚖️ 开源许可

- 本项目基于 **AGPL-3.0** 开源，本仓库即对外分发版本的对应源码
- 基于 [Upscayl](https://github.com/upscayl/upscayl)（AGPL-3.0，by Nayam Amarshe & TGS963）二次开发，推理内核为 [upscayl-ncnn](https://github.com/upscayl/upscayl-ncnn)
- 模型来源致谢：Real-ESRGAN（Xintao Wang）、HFA2k（Helaman）、Remacri（Foolhardy）、UltraSharp / Ultramix（Kim2091）等

## 💬 交流与反馈

- QQ 交流群：[https://qm.qq.com/q/RJVeS2wuM8](https://qm.qq.com/q/RJVeS2wuM8)
- 使用问题、报错反馈、模型与功能建议，均在群内提出

<div align="center">

Copyright © 2026 图昇 · 基于 Upscayl (AGPL-3.0) 二次开发

</div>
