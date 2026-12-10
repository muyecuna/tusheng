import "../styles/globals.css";
import Head from "next/head";
import { useEffect } from "react";
import { AppProps } from "next/app";
import { Provider } from "jotai";
import "react-tooltip/dist/react-tooltip.css";
import { Toaster } from "@/components/ui/toaster";
import { Tooltip } from "react-tooltip";
import PostHogProviderWrapper from "@/components/posthog-provider-wrapper";

const MyApp = ({ Component, pageProps }: AppProps) => {
  // 默认主题：纸感极简（用户已保存过主题时由 theme-change 接管）
  useEffect(() => {
    if (!localStorage.getItem("theme")) {
      document.documentElement.setAttribute("data-theme", "upscayl-paper");
    }
  }, []);

  return (
    <>
      <Head>
        <title>图昇</title>
      </Head>
      <base href="./" />

      <Provider>
        <PostHogProviderWrapper>
          <Component {...pageProps} />
          <Toaster />
          <Tooltip
            className="z-[999] max-w-sm break-words !bg-secondary"
            id="tooltip"
          />
        </PostHogProviderWrapper>
      </Provider>
    </>
  );
};

export default MyApp;
