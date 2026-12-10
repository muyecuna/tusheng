import { newsAtom, showNewsModalAtom } from "@/atoms/news-atom";
import { translationAtom } from "@/atoms/translations-atom";
import { useAtomValue, useSetAtom } from "jotai";
import React from "react";
import { SUPPORT_GROUP_URL } from "@common/support-config";

function Footer() {
  const setShowNewsModal = useSetAtom(showNewsModalAtom);
  const news = useAtomValue(newsAtom);
  const t = useAtomValue(translationAtom);

  return (
    <div className="p-2 text-center text-xs text-base-content/50">
      {news && !news?.data?.dontShow && (
        <button
          className="badge badge-neutral mb-2"
          onClick={() => setShowNewsModal(true)}
        >
          {t("FOOTER.NEWS_TITLE")}
        </button>
      )}
      <p>
        {t("FOOTER.COPYRIGHT")} {new Date().getFullYear()} -{" "}
        <a className="link link-primary font-bold" href={SUPPORT_GROUP_URL} target="_blank">
          {t("TITLE")}
        </a>
      </p>
      <p>基于 Upscayl（AGPL-3.0）二次开发</p>
      <p>
        <a className="link link-primary" href={SUPPORT_GROUP_URL} target="_blank">
          使用问题与问题反馈
        </a>
      </p>
    </div>
  );
}

export default Footer;
