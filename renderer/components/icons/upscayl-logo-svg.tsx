import React from "react";

/**
 * 图昇品牌 Logo
 * 方形底色跟随当前主题强调色（--app-accent，见 globals.css 风格层），
 * 图形为「向上箭头 + 底座」，呼应图片放大升档的产品语义。
 */
const UpscaylSVGLogo = ({ ...rest }) => {
  return (
    <svg
      viewBox="0 0 256 256"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...rest}
    >
      <defs>
        <linearGradient
          id="apu-logo-sheen"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="256" height="256" rx="56" fill="var(--app-accent, #4f46e5)" />
      {/* 顶部高光，增加层次 */}
      <path
        d="M0 56C0 25.072 25.072 0 56 0h144c30.928 0 56 25.072 56 56v72H0V56z"
        fill="url(#apu-logo-sheen)"
      />
      {/* 向上箭头 */}
      <path
        d="M88 108 128 64l40 44"
        stroke="#ffffff"
        strokeWidth="18"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M128 64v92"
        stroke="#ffffff"
        strokeWidth="18"
        strokeLinecap="round"
      />
      {/* 底座 */}
      <rect x="72" y="182" width="112" height="20" rx="10" fill="#ffffff" fillOpacity="0.92" />
    </svg>
  );
};

export default UpscaylSVGLogo;
