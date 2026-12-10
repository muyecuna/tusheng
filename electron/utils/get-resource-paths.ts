import { join, dirname, resolve } from "path";
import { getPlatform } from "./get-device-specs";
import isDev from "electron-is-dev";
import { app } from "electron";

/**
 * appRootDir is the resources directory inside the unpacked electron app temp directory.
 * resources contains app.asar file, that contains the main and renderer files.
 * We're putting resources/{os}/bin from project inside resources/bin of electron.
 * Same for the models directory as well.
 */
const appRootDir = app.getAppPath();

const binariesPath = isDev
  ? join(appRootDir, "resources", getPlatform()!, "bin")
  : join(dirname(appRootDir), "bin");

const execPath = resolve(join(binariesPath, `./upscayl-bin`));

const modelsPath = isDev
  ? resolve(join(appRootDir, "resources", "models"))
  : resolve(join(dirname(appRootDir), "models"));

/**
 * ffmpeg 随包分发（ffmpeg-static）：
 * dev 环境在 node_modules，打包后在 resources/app.asar.unpacked
 * （dirname(appRootDir) 打包后即 resources 目录，与 modelsPath 同构）
 */
const ffmpegPath = isDev
  ? resolve(join(appRootDir, "node_modules", "ffmpeg-static", "ffmpeg.exe"))
  : resolve(
      join(
        dirname(appRootDir),
        "app.asar.unpacked",
        "node_modules",
        "ffmpeg-static",
        "ffmpeg.exe",
      ),
    );

export { execPath, modelsPath, ffmpegPath };
