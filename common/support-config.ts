/**
 * 私域/支持配置（参照 短视频去水印 项目 appconfig 模式集中管理）
 * QQ 交流群加群链接：「使用问题」与「问题反馈」均指向此处
 *
 * 防反编译说明：URL 不以明文存在，密文在 support-config.generated.ts
 * （由 scripts/protect-secrets.js 每次打包随机生成），运行时在此解码。
 * 解码函数用 atob + TextDecoder，主进程（Node）与渲染层（浏览器）通用，
 * 不依赖 Buffer（webpack 5 渲染层无自动 polyfill）。
 */
import {
  SUPPORT_GROUP_URL_ENC,
  CUSTOM_MODELS_URL_ENC,
  SOURCE_CODE_URL_ENC,
} from "./support-config.generated";

interface EncUrl {
  /** Base64 编码的随机 key */
  k: string;
  /** XOR(key) 后的 Base64 密文 */
  c: string;
}

function b64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function decodeUrl(enc: EncUrl): string {
  // 空 ENC 对应 urls.json 中暂未填入的链接（如源码地址）
  if (!enc.k || !enc.c) return "";
  const key = b64ToBytes(enc.k);
  const data = b64ToBytes(enc.c);
  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) {
    out[i] = data[i] ^ key[i % key.length];
  }
  return new TextDecoder().decode(out);
}

/** QQ 交流群加群链接（密文解码，消费方接口不变） */
export const SUPPORT_GROUP_URL = decodeUrl(SUPPORT_GROUP_URL_ENC);

/**
 * 自定义模型网盘下载地址（设置页「自定义模型」区链接）
 * 夸克网盘：upscayl/custom-models 仓库其余模型的 param+bin 打包
 */
export const CUSTOM_MODELS_URL = decodeUrl(CUSTOM_MODELS_URL_ENC);

/**
 * AGPL-3.0 源码获取地址（设置页「关于」入口）
 * 空串表示源码包尚未发布，设置页入口自动隐藏
 */
export const SOURCE_CODE_URL = decodeUrl(SOURCE_CODE_URL_ENC);
