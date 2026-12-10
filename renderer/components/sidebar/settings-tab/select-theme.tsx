import { translationAtom } from "@/atoms/translations-atom";
import { useAtomValue } from "jotai";
import React, { useEffect } from "react";
import { themeChange } from "theme-change";

const SelectTheme = ({ hideLabel }: { hideLabel?: boolean }) => {
  const availableThemes = [
    { label: "纸感极简", value: "upscayl-paper" },
    { label: "玻璃拟态", value: "upscayl-glass" },
    { label: "新拟态", value: "upscayl-neu" },
    { label: "奶油暖色", value: "upscayl-cream" },
    { label: "经典深色", value: "upscayl" },
  ];
  const t = useAtomValue(translationAtom);

  useEffect(() => {
    themeChange(false);
  }, []);

  return (
    <div className="flex w-full flex-col gap-2">
      {!hideLabel && (
        <p className="text-sm font-medium">{t("SETTINGS.THEME.TITLE")}</p>
      )}
      <select data-choose-theme className="select select-primary">
        {availableThemes.map((theme) => {
          return (
            <option value={theme.value} key={theme.value}>
              {theme.label.toLocaleUpperCase()}
            </option>
          );
        })}
      </select>
    </div>
  );
};

export default SelectTheme;
