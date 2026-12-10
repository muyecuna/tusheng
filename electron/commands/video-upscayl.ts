import fs from "fs";
import { spawn } from "child_process";
import { join, parse } from "path";
import { modelsPath, ffmpegPath } from "../utils/get-resource-paths";
import { ELECTRON_COMMANDS } from "../../common/electron-commands";
import { setChildProcesses, setStopped, stopped } from "../utils/config-variables";
import { getBatchArguments } from "../utils/get-arguments";
import logit from "../utils/logit";
import slash from "../utils/slash";
import { spawnUpscayl } from "../utils/spawn-upscayl";
import { getMainWindow } from "../main-window";
import { VideoUpscaylPayload } from "../../common/types/types";
import decodePath from "../../common/decode-path";
import getFilenameFromPath from "../../common/get-file-name";
import showNotification from "../utils/show-notification";

/** 当前处理的缩略图输出目录（渲染端预览轮询用；null=无任务） */
let currentThumbsDir: string | null = null;

export function getGeneratedFrames(): string[] {
  if (!currentThumbsDir || !fs.existsSync(currentThumbsDir)) return [];
  return fs
    .readdirSync(currentThumbsDir)
    .filter((f) => f.endsWith(".jpg"))
    .sort()
    .map((f) => join(currentThumbsDir!, f));
}

/**
 * 视频增强流水线（本质 = 图片处理的三段编排）：
 * 1. ffmpeg 抽帧（PNG）→ 2. upscayl-bin 批量逐帧推理 → 3. ffmpeg 合帧 + 音频复制
 * 进度统一走 UPSCAYL_VIDEO_PROGRESS：三阶段文本（ffmpeg）+ 推理百分比（bin）
 */
const videoUpscayl = async (event, payload: VideoUpscaylPayload) => {
  const mainWindow = getMainWindow();
  if (!mainWindow) {
    logit("No main window found");
    return;
  }

  const send = (channel: string, data: string) =>
    mainWindow.webContents.send(channel, data);

  const videoPath = decodePath(payload.videoPath);
  const outputDir = decodePath(payload.outputPath);
  const fileName = parse(getFilenameFromPath(videoPath)).name;
  const { model, scale, gpuId, tileSize, ttaMode } = payload;

  const tmpRoot = join(outputDir, `tusheng-video-tmp-${Date.now()}`);
  const framesDir = join(tmpRoot, "frames");
  const outFramesDir = join(tmpRoot, "out_frames");
  const thumbsDir = join(tmpRoot, "thumbs");
  const outFile = join(
    outputDir,
    `${fileName}_video-upscayled_${model}.mp4`,
  );

  /**
   * 通用 ffmpeg 阶段执行：spawn 保持可被 STOP 杀掉；
   * 解析 time= 换算百分比，走图片同款 UPSCAYL_PROGRESS 通道
   */
  const runFfmpegStage = (args: string[], stageDurationSec: number) =>
    new Promise<void>((resolve, reject) => {
      logit("📢 FFmpeg Command: ", [ffmpegPath, ...args]);
      const proc = spawn(ffmpegPath, args, { detached: false });
      setChildProcesses({
        process: proc,
        kill: () => proc.kill(),
      } as any);

      proc.stderr.on("data", (data) => {
        const text = data.toString();
        const timeMatch = text.match(
          /time=(\d+):(\d+):(\d+(?:\.\d+)?)/,
        );
        if (timeMatch && stageDurationSec > 0) {
          const seconds =
            parseInt(timeMatch[1]) * 3600 +
            parseInt(timeMatch[2]) * 60 +
            parseFloat(timeMatch[3]);
          const pct = (
            Math.min(100, (seconds / stageDurationSec) * 100) || 0
          ).toFixed(2);
          send(ELECTRON_COMMANDS.UPSCAYL_PROGRESS, `${pct}%`);
        }
      });

      proc.on("error", (err) => reject(err));
      proc.on("close", (code) => {
        if (code === 0 || stopped) resolve();
        else reject(new Error(`FFmpeg exited with code ${code}`));
      });
    });

  /** 从 ffmpeg -i 的 stderr 解析 fps 与时长（秒） */
  const getVideoInfo = () =>
    new Promise<{ fps: number; durationSec: number }>((resolve, reject) => {
      const proc = spawn(ffmpegPath, ["-i", videoPath]);
      let info = "";
      proc.stderr.on("data", (data) => (info += data.toString()));
      proc.on("error", reject);
      proc.on("close", () => {
        const fpsMatch = info.match(/(\d+(?:\.\d+)?) fps/);
        const durMatch = info.match(
          /Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/,
        );
        if (!fpsMatch || !durMatch) {
          reject(new Error("无法解析视频信息，请确认文件为有效视频"));
          return;
        }
        resolve({
          fps: parseFloat(fpsMatch[1]),
          durationSec:
            parseInt(durMatch[1]) * 3600 +
            parseInt(durMatch[2]) * 60 +
            parseFloat(durMatch[3]),
        });
      });
    });

  /**
   * 批量帧推理：轮询已完成帧数汇报总进度（第 N/共 M 帧）。
   * 同时为每个完成帧串行生成缩略图（预览用小图，避免渲染端加载全尺寸 4x PNG）
   */
  const runInference = () =>
    new Promise<void>((resolve, reject) => {
      const totalFrames = fs.readdirSync(framesDir).length;
      let curFramePct = 0;

      // 缩略图生成：串行队列防重入（thumbsDir 在外层作用域），用随包 ffmpeg 缩放
      let thumbBusy = false;
      const genThumb = (src: string, out: string) =>
        new Promise<void>((resolve) => {
          const proc = spawn(ffmpegPath, [
            "-y",
            "-i",
            src,
            "-vf",
            "scale=-2:720",
            "-q:v",
            "5",
            out,
          ]);
          proc.on("close", () => resolve());
          proc.on("error", () => resolve());
        });
      const processThumbs = async () => {
        if (thumbBusy) return;
        thumbBusy = true;
        try {
          const done = fs.readdirSync(outFramesDir);
          const have = new Set(fs.readdirSync(thumbsDir));
          for (const f of done) {
            if (!f.endsWith(".png") || have.has(parse(f).name + ".jpg"))
              continue;
            const out = join(thumbsDir, parse(f).name + ".jpg");
            // 用随包 ffmpeg 缩放生成缩略图（sharp 不在打包依赖中）
            await genThumb(join(outFramesDir, f), out);
          }
        } catch {
          // 目录瞬时不可读忽略
        }
        thumbBusy = false;
      };

      // 轮询 out_frames：已完成帧数 → 总进度；触发缩略图生成
      const poll = setInterval(() => {
        try {
          const done = fs.readdirSync(outFramesDir).filter((f) =>
            f.endsWith(".png"),
          ).length;
          if (done === 0) return;
          const overall =
            ((done - 1 + curFramePct / 100) / totalFrames) * 100;
          send(
            ELECTRON_COMMANDS.UPSCAYL_PROGRESS,
            `${Math.max(0, Math.min(100, overall)).toFixed(2)}%`,
          );
          processThumbs();
        } catch {
          // 目录读取瞬时失败忽略，下个周期重试
        }
      }, 400);

      const args = getBatchArguments({
        inputDir: framesDir,
        outputDir: outFramesDir,
        modelsPath,
        model,
        gpuId,
        saveImageAs: "png",
        scale,
        customWidth: "",
        // PNG 帧无压缩概念，给合法值 0 避免 "-c" 标志悬空
        compression: "0",
        tileSize: tileSize ?? 0,
        ttaMode: ttaMode ?? false,
      });
      const upscayl = spawnUpscayl(args, logit);
      setChildProcesses(upscayl as any);
      setStopped(false);

      upscayl.process.stderr.on("data", (data) => {
        const text = data.toString();
        logit(text);
        // 记录当前单帧百分比，供总进度合成；不直接汇报避免覆盖总进度
        const pctMatch = text.match(
          /(\d+(?:\.\d+)?)\s*%/,
        );
        if (pctMatch) curFramePct = parseFloat(pctMatch[1]);
      });
      upscayl.process.on("error", (err) => {
        clearInterval(poll);
        reject(err);
      });
      upscayl.process.on("close", (code) => {
        clearInterval(poll);
        upscayl.kill();
        mainWindow.setProgressBar(-1);
        if (stopped || code === 0) {
          // 收尾：补齐最后几帧的缩略图再完成
          processThumbs().then(() => {
            if (thumbBusy) {
              const wait = setInterval(() => {
                if (!thumbBusy) {
                  clearInterval(wait);
                  resolve();
                }
              }, 150);
            } else {
              resolve();
            }
          });
        } else reject(new Error(`推理进程退出码 ${code}`));
      });
    });

  try {
    fs.mkdirSync(framesDir, { recursive: true });
    fs.mkdirSync(outFramesDir, { recursive: true });
    fs.mkdirSync(thumbsDir, { recursive: true });
    currentThumbsDir = thumbsDir;
    setStopped(false);

    // 1. 分析视频
    send(ELECTRON_COMMANDS.UPSCAYL_PROGRESS, "分析视频信息…");
    const { fps, durationSec } = await getVideoInfo();
    logit(`🎬 Video Info: fps=${fps}, duration=${durationSec}s`);

    // 2. 抽帧（进度 = time/时长 百分比）
    const extractArgs = [
      "-y",
      "-i",
      videoPath,
      "-qscale:v",
      "1",
      "-qmin",
      "1",
      "-qmax",
      "1",
      "-vsync",
      "0",
      join(framesDir, "frame%08d.png"),
    ];
    await runFfmpegStage(extractArgs, durationSec);
    if (stopped) throw new Error("__STOPPED__");
    const totalFrames = fs.readdirSync(framesDir).length;
    logit(`🎞️ Extracted ${totalFrames} frames`);

    // 3. 逐帧推理（bin stderr 直接是百分比）
    await runInference();
    if (stopped) throw new Error("__STOPPED__");

    // 4. 合帧 + 音频复制（输出时长 = 帧数/fps）
    const outDurationSec = Math.ceil(totalFrames / fps);
    const mergeArgs = [
      "-y",
      "-framerate",
      String(fps),
      "-i",
      join(outFramesDir, "frame%08d.png"),
      "-i",
      videoPath,
      "-map",
      "0:v:0",
      "-map",
      "1:a:0?",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "copy",
      "-shortest",
      outFile,
    ];
    await runFfmpegStage(mergeArgs, outDurationSec);

    // 5. 清理临时帧目录
    fs.rmSync(tmpRoot, { recursive: true, force: true });
    currentThumbsDir = null;

    logit("💯 Video upscaling done: ", outFile);
    mainWindow.setProgressBar(-1);
    send(ELECTRON_COMMANDS.UPSCAYL_DONE, outFile);
    showNotification("图昇", "视频增强完成！");
  } catch (error) {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
    currentThumbsDir = null;
    mainWindow.setProgressBar(-1);
    if ((error as Error).message === "__STOPPED__") {
      // 用户主动停止：静默，与图片流程行为一致
      return;
    }
    logit("❌ Video upscaling failed: ", (error as Error).message);
    send(
      ELECTRON_COMMANDS.UPSCAYL_ERROR,
      (error as Error).message ?? "视频增强失败",
    );
  }
};

export default videoUpscayl;
