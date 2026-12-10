import React from "react";
import { useAtomValue } from "jotai";
import { translationAtom } from "@/atoms/translations-atom";
import { SOURCE_CODE_URL } from "@common/support-config";

/**
 * AGPL-3.0 源码获取入口（设置页「关于」卡片）
 * 源码地址未发布时（SOURCE_CODE_URL 为空）整个条目隐藏
 */
export function SourceCodeLink() {
  const t = useAtomValue(translationAtom);

  if (!SOURCE_CODE_URL) return null;

  return (
    <div className="flex flex-col items-start gap-2">
      <p className="text-sm font-medium">{t("SETTINGS.SOURCE_CODE.TITLE")}</p>
      <p className="text-xs text-base-content/80">
        {t("SETTINGS.SOURCE_CODE.DESCRIPTION")}{" "}
        <a href={SOURCE_CODE_URL} className="link link-primary" target="_blank">
          {t("SETTINGS.SOURCE_CODE.LINK")}
        </a>
      </p>
    </div>
  );
}
