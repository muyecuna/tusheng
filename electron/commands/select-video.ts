import { dialog } from "electron";
import { getMainWindow } from "../main-window";
import logit from "../utils/logit";

/**
 * 选择视频文件对话框（记住上次目录由 renderer 侧管理）
 */
const selectVideo = async () => {
  const mainWindow = getMainWindow();
  if (!mainWindow) return;

  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ["openFile"],
    filters: [
      {
        name: "视频文件",
        extensions: ["mp4", "mkv", "webm", "mov", "avi", "m4v", "flv", "ts"],
      },
    ],
  });

  if (result.canceled) {
    logit("🏠 User cancelled video selection");
    return null;
  } else {
    const videoPath = result.filePaths[0];
    logit("🎬 Selected Video: ", videoPath);
    return videoPath;
  }
};

export default selectVideo;
