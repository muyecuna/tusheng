type ModelEntry = {
  id: string;
  /** 是否有 model-comparison 对比图（新内置模型暂无对比素材） */
  comparison?: boolean;
};

export const MODELS = {
  "upscayl-standard-4x": {
    id: "upscayl-standard-4x",
    comparison: true,
  },
  "upscayl-lite-4x": {
    id: "upscayl-lite-4x",
    comparison: true,
  },
  "high-fidelity-4x": {
    id: "high-fidelity-4x",
    comparison: true,
  },
  "remacri-4x": {
    id: "remacri-4x",
    comparison: true,
  },
  "ultramix-balanced-4x": {
    id: "ultramix-balanced-4x",
    comparison: true,
  },
  "ultrasharp-4x": {
    id: "ultrasharp-4x",
    comparison: true,
  },
  "digital-art-4x": {
    id: "digital-art-4x",
    comparison: true,
  },
  "4xHFA2k": {
    id: "4xHFA2k",
    comparison: false,
  },
  "4xLSDIRCompactC3": {
    id: "4xLSDIRCompactC3",
    comparison: false,
  },
  "RealESRGAN_General_x4_v3": {
    id: "RealESRGAN_General_x4_v3",
    comparison: false,
  },
  "realesr-animevideov3-x4": {
    id: "realesr-animevideov3-x4",
    comparison: false,
  },
} satisfies Record<string, ModelEntry>;

export type ModelId = keyof typeof MODELS;
