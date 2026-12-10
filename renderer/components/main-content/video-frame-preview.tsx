import { useEffect, useRef, useState } from "react";
import { ELECTRON_COMMANDS } from "@common/electron-commands";
import { useAtomValue } from "jotai";
import { progressAtom } from "@/atoms/user-settings-atom";

/**
 * 视频处理中的帧浏览器：展示所有已生成的增强帧
 * - 跟随模式：直接显示最新增强帧（新帧生成即切换，类直播）
 * - 拖动滑块：暂停跟随，回看任意已生成帧
 * - 布局：画面区 flex-1 自适应，控制卡固定底部，互不遮挡
 */
const VideoFramePreview = () => {
  const [frames, setFrames] = useState<string[]>([]);
  const [idx, setIdx] = useState(0);
  const [follow, setFollow] = useState(true);
  const followRef = useRef(follow);
  followRef.current = follow;

  // 轮询已生成帧列表；跟随模式下始终指向最新帧
  useEffect(() => {
    const poll = setInterval(async () => {
      try {
        const list: string[] | null = await window.electron.invoke(
          ELECTRON_COMMANDS.GET_GENERATED_FRAMES,
        );
        if (list && list.length > 0) {
          setFrames((prev) =>
            prev.length === list.length ? prev : list,
          );
          if (followRef.current) setIdx(list.length - 1);
        }
      } catch {
        // 轮询失败忽略，下个周期重试
      }
    }, 600);
    return () => clearInterval(poll);
  }, []);

  const toFileUrl = (p: string) =>
    "file:///" +
    p.replace(/\\/g, "/").split("/").map(encodeURIComponent).join("/");

  const progress = useAtomValue(progressAtom);
  const pct = Math.max(0, Math.min(100, parseFloat(progress) || 0));

  const current = frames[Math.min(idx, frames.length - 1)];

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-4 p-6">
      {/* 画面区：自适应剩余高度，永不被控制卡遮挡 */}
      <div className="flex min-h-0 flex-1 items-center justify-center">
        {current ? (
          <img
            src={toFileUrl(current)}
            className="max-h-full max-w-full rounded-btn object-contain shadow-lg"
          />
        ) : (
          <p className="select-none text-sm text-base-content/60">
            正在生成第一帧…
          </p>
        )}
      </div>

      {/* 控制卡：固定在画面下方 */}
      <div className="flex w-[60%] shrink-0 flex-col gap-2 rounded-btn bg-base-100 p-4 shadow-lg">
        <div className="flex items-center gap-3">
          <progress
            className="progress progress-primary flex-1"
            value={pct}
            max={100}
          />
          <span className="w-14 text-right text-xs font-semibold text-base-content/70">
            {pct.toFixed(1)}%
          </span>
        </div>

        <div className="flex items-center justify-between text-xs text-base-content/60">
          <span>
            {frames.length > 0
              ? `帧预览 ${Math.min(idx + 1, frames.length)} / ${frames.length}`
              : "等待首帧生成"}
          </span>
          {follow ? (
            <span className="link-primary">跟随中：显示最新帧</span>
          ) : (
            <button
              className="link link-primary text-xs"
              onClick={() => setFollow(true)}
            >
              恢复跟随最新帧
            </button>
          )}
        </div>

        <input
          type="range"
          min={0}
          max={Math.max(1, frames.length - 1)}
          value={Math.min(idx, Math.max(0, frames.length - 1))}
          disabled={frames.length === 0}
          onPointerDown={() => setFollow(false)}
          onChange={(e) => {
            setFollow(false);
            setIdx(parseInt(e.target.value));
          }}
          className="range range-primary range-xs w-full"
        />
        <p className="text-center text-[10px] text-base-content/50">
          {follow
            ? "拖动滑块可回看任意已生成帧"
            : "已暂停跟随，拖动滑块回看任意已生成帧"}
        </p>
      </div>
    </div>
  );
};

export default VideoFramePreview;
