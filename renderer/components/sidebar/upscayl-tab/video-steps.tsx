import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { ELECTRON_COMMANDS } from "@common/electron-commands";
import { translationAtom } from "@/atoms/translations-atom";
import {
  gpuIdAtom,
  rememberOutputFolderAtom,
  savedOutputPathAtom,
  selectedModelIdAtom,
  tileSizeAtom,
  ttaModeAtom,
  scaleAtom,
  progressAtom,
  videoModeAtom,
  upscaledVideoPathAtom,
  videoPathAtom,
} from "@/atoms/user-settings-atom";
import SelectModelDialog from "./select-model-dialog";
import { SelectImageScale } from "../settings-tab/select-image-scale";
import { VideoUpscaylPayload } from "@common/types/types";

/**
 * 视频处理流程：UI 结构与逻辑完全照抄图片四步卡片
 * （同一输出路径 atom、同一进度通道 UPSCAYL_PROGRESS、同一完成/错误通道）
 */
const VideoSteps = () => {
  const t = useAtomValue(translationAtom);
  const [videoPath, setVideoPath] = useAtom(videoPathAtom);
  const progress = useAtomValue(progressAtom);
  const setUpscaledVideoPath = useSetAtom(upscaledVideoPathAtom);
  const [outputPath, setOutputPath] = useAtom(savedOutputPathAtom);
  const rememberOutputFolder = useAtomValue(rememberOutputFolderAtom);
  const [selectedModelId] = useAtom(selectedModelIdAtom);
  const [scale, setScale] = useAtom(scaleAtom);
  const gpuId = useAtomValue(gpuIdAtom);
  const tileSize = useAtomValue(tileSizeAtom);
  const ttaMode = useAtomValue(ttaModeAtom);
  const [videoMode, setVideoMode] = useAtom(videoModeAtom);

  const selectVideoHandler = async () => {
    const path = await window.electron.invoke(ELECTRON_COMMANDS.SELECT_VIDEO);
    if (path) {
      setVideoPath(path);
      setUpscaledVideoPath("");
    }
  };

  // 照抄图片流程的条件：开启"记住输出文件夹"时保持默认，关闭时跟随所选
  const selectFolderHandler = async () => {
    const path = await window.electron.invoke(
      ELECTRON_COMMANDS.SELECT_FOLDER,
    );
    if (path !== null && !rememberOutputFolder) {
      setOutputPath(path);
    }
  };

  const startHandler = () => {
    if (progress.length > 0) {
      window.electron.send(ELECTRON_COMMANDS.STOP, "");
      return;
    }
    if (!videoPath || !outputPath) return;
    window.electron.send<VideoUpscaylPayload>(
      ELECTRON_COMMANDS.UPSCAYL_VIDEO,
      {
        videoPath,
        outputPath,
        model: selectedModelId,
        gpuId: gpuId.length === 0 ? null : gpuId,
        scale,
        tileSize,
        ttaMode,
      },
    );
  };

  const stepCard =
    "animate-step-in rounded-btn border border-base-300 bg-base-100 p-4 flex flex-col gap-3";
  const stepBadge =
    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-content";
  const stepTitle = "text-sm font-semibold leading-none";

  return (
    <div className="animate-step-in animate flex h-screen flex-col gap-3 overflow-y-auto overflow-x-hidden p-4">
      {/* STEP 1 */}
      <div className={stepCard}>
        <div className="flex items-center gap-2">
          <span className={stepBadge}>1</span>
          <p className={stepTitle}>{t("APP.VIDEO.SELECT_TITLE")}</p>
        </div>
        <button
          className="btn btn-outline w-full"
          onClick={selectVideoHandler}
          data-tooltip-id="tooltip"
          data-tooltip-content={videoPath}
        >
          {t("APP.VIDEO.SELECT_BUTTON")}
        </button>
      </div>

      {/* STEP 2 */}
      <div className={stepCard}>
        <div className="flex items-center gap-2">
          <span className={stepBadge}>2</span>
          <p className={stepTitle}>{t("APP.VIDEO.MODEL_TITLE")}</p>
        </div>
        <SelectModelDialog />
        <SelectImageScale scale={scale} setScale={setScale} hideInfo />
      </div>

      {/* STEP 3 */}
      <div className={stepCard}>
        <div className="flex items-center gap-2">
          <span className={stepBadge}>3</span>
          <p className={stepTitle}>{t("APP.VIDEO.OUTPUT_TITLE")}</p>
        </div>
        <p className="truncate text-xs text-base-content/60">
          {outputPath
            ? outputPath
            : t("APP.OUTPUT_PATH_SELECTION.NOT_SELECTED")}
        </p>
        <button
          className="btn btn-outline w-full"
          onClick={selectFolderHandler}
        >
          {t("APP.VIDEO.OUTPUT_BUTTON")}
        </button>
      </div>

      {/* STEP 4 */}
      <div className={stepCard}>
        <div className="flex items-center gap-2">
          <span className={stepBadge}>4</span>
          <p className={stepTitle}>{t("APP.VIDEO.START_TITLE")}</p>
        </div>
        <div className="flex w-full flex-col gap-1">
          <label className="flex cursor-pointer items-center gap-2 text-xs">
            <input
              type="radio"
              name="video-mode"
              className="radio radio-primary radio-xs"
              checked={videoMode === "complete"}
              onChange={() => setVideoMode("complete")}
            />
            {t("APP.VIDEO.MODE_COMPLETE")}
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs">
            <input
              type="radio"
              name="video-mode"
              className="radio radio-primary radio-xs"
              checked={videoMode === "live"}
              onChange={() => setVideoMode("live")}
            />
            {t("APP.VIDEO.MODE_LIVE")}
          </label>
        </div>
        <button
          className="btn btn-primary w-full"
          onClick={startHandler}
          disabled={!!videoPath && progress.length === 0 && !outputPath}
        >
          {progress.length > 0
            ? t("APP.VIDEO.CANCEL_BUTTON")
            : t("APP.VIDEO.START_BUTTON")}
        </button>
      </div>
    </div>
  );
};

export default VideoSteps;
