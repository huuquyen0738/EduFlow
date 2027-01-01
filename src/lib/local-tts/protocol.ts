/**
 * Giao thức giữa trang EduFlow và Web Worker tổng hợp giọng nói cục bộ
 * (Kokoro-Vietnamese Lite chạy bằng onnxruntime-web, không cần khoá API).
 */
export const NEURAL_CACHE_NAME = "eduflow-neural-v1";

/** Kích thước tệp .gz (dùng cho tiến độ tải giọng ~35 MB). */
export const NEURAL_ASSET_SIZES = {
  dict: 25_519_816,
  model: 7_804_917,
  wasm: 3_687_160,
} as const;

/**
 * Kích thước sau khi giải nén. Một số máy chủ tĩnh (ví dụ GitHub Pages / CDN) có thể
 * tự thêm `Content-Encoding: gzip` cho tệp `.gz` khiến trình duyệt giải nén sẵn;
 * khi đó worker nhận đúng kích thước này và dùng trực tiếp, không giải nén lần nữa.
 */
export const NEURAL_ASSET_RAW_SIZES = {
  dict: 62_829_820,
  model: 9_210_026,
  wasm: 14_239_897,
} as const;

export const NEURAL_TOTAL_BYTES =
  NEURAL_ASSET_SIZES.dict + NEURAL_ASSET_SIZES.model + NEURAL_ASSET_SIZES.wasm;

export interface NeuralAssetUrls {
  dictUrl: string;
  modelUrl: string;
  wasmUrl: string;
}

export type NeuralVoiceTone = "adam" | "neutral";

export type NeuralWorkerRequest =
  | { type: "init"; cacheName: string; assets: NeuralAssetUrls }
  | {
      type: "synth";
      id: number;
      text: string;
      voice: 0 | 1;
      speed: number;
      tone?: NeuralVoiceTone;
    };

export type NeuralWorkerResponse =
  | {
      type: "progress";
      stage: "download" | "unpack" | "starting";
      loaded?: number;
      total?: number;
    }
  | { type: "ready" }
  | { type: "result"; id: number; wav: ArrayBuffer; durationSec: number }
  | { type: "error"; id?: number; message: string };

export interface NeuralSynthResult {
  wav: ArrayBuffer;
  durationSec: number;
}
