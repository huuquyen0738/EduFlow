/**
 * Giọng đọc tiếng Việt tự nhiên chạy ngay trên thiết bị (không cần khoá API).
 *
 * Toàn bộ phần nặng nằm trong Web Worker (`worker.ts`): tải model Kokoro-
 * Vietnamese Lite (~35 MB nén, lưu Cache Storage một lần), giải nén, khởi tạo
 * onnxruntime-web và tổng hợp WAV 24 kHz. Module này chỉ giữ trạng thái tải
 * cho giao diện và gửi yêu cầu tới worker.
 */
import { apiUrl } from "../runtime";
import {
  NEURAL_CACHE_NAME,
  NEURAL_TOTAL_BYTES,
  type NeuralSynthResult,
  type NeuralVoiceTone,
  type NeuralWorkerRequest,
  type NeuralWorkerResponse,
} from "./protocol";

export type NeuralTtsPhase =
  | "idle"
  | "downloading"
  | "unpacking"
  | "starting"
  | "ready"
  | "error";

export interface NeuralTtsStatus {
  supported: boolean;
  phase: NeuralTtsPhase;
  loadedBytes: number;
  totalBytes: number;
  progress: number;
  error: string | null;
  /** Gói giọng đã được lưu đầy đủ trong Cache Storage (kể cả khi chưa khởi động lại worker). */
  cached: boolean;
}

export const NEURAL_APPROX_MB = Math.round(NEURAL_TOTAL_BYTES / (1024 * 1024));

const NEURAL_ASSET_FILES = [
  "sea_g2p.bin.gz",
  "kokoro_vi_lite.onnx.gz",
  "ort-wasm-simd-threaded.wasm.gz",
] as const;

const SERVER_STATUS: NeuralTtsStatus = Object.freeze({
  supported: false,
  phase: "idle" as const,
  loadedBytes: 0,
  totalBytes: NEURAL_TOTAL_BYTES,
  progress: 0,
  error: null,
  cached: false,
});

let currentStatus: NeuralTtsStatus | null = null;
const listeners = new Set<() => void>();

let worker: Worker | null = null;
let initPromise: Promise<void> | null = null;
let initDeferred: { resolve: () => void; reject: (error: Error) => void } | null = null;
let engineFailed = false;
let nextRequestId = 1;
const pendingSynth = new Map<
  number,
  { resolve: (result: NeuralSynthResult) => void; reject: (error: Error) => void }
>();

function detectSupport(): boolean {
  if (typeof window === "undefined") return false;
  return (
    typeof Worker !== "undefined" &&
    typeof WebAssembly !== "undefined" &&
    typeof DecompressionStream !== "undefined"
  );
}

function makeInitialStatus(): NeuralTtsStatus {
  return {
    supported: detectSupport(),
    phase: "idle",
    loadedBytes: 0,
    totalBytes: NEURAL_TOTAL_BYTES,
    progress: 0,
    error: null,
    cached: false,
  };
}

export function getNeuralTtsStatus(): NeuralTtsStatus {
  if (typeof window === "undefined") return SERVER_STATUS;
  if (!currentStatus) currentStatus = makeInitialStatus();
  return currentStatus;
}

export function getNeuralTtsServerStatus(): NeuralTtsStatus {
  return SERVER_STATUS;
}

export function subscribeNeuralTts(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function publish(patch: Partial<NeuralTtsStatus>) {
  const previous = getNeuralTtsStatus();
  currentStatus = { ...previous, ...patch };
  for (const listener of listeners) {
    try {
      listener();
    } catch {
      /* bỏ qua */
    }
  }
}

/** Gợi ý trạng thái cho giao diện (dùng chung lớp học / trang cài đặt / xem thử). */
export function neuralStatusLabel(status: NeuralTtsStatus): string {
  switch (status.phase) {
    case "downloading":
      return `Đang tải giọng tự nhiên ${Math.round(status.progress * 100)}%…`;
    case "unpacking":
      return "Đang chuẩn bị giọng tự nhiên…";
    case "starting":
      return "Đang khởi động giọng tự nhiên…";
    case "ready":
      return "Giọng tự nhiên đã sẵn sàng";
    case "error":
      return status.error || "Chưa khởi động được giọng đọc trên thiết bị";
    default:
      return status.cached
        ? "Gói giọng đã lưu trên thiết bị — sẵn sàng dùng khi vào lớp học"
        : "Giọng tự nhiên sẽ tải ở lần nghe đầu tiên";
  }
}

/**
 * Kiểm tra Cache Storage xem gói giọng đã được lưu đủ chưa (không khởi động worker).
 * Dùng cho trang Cài đặt để hiển thị đúng trạng thái sau khi mở lại trang.
 */
export async function refreshNeuralCacheStatus(): Promise<boolean> {
  if (typeof window === "undefined" || typeof caches === "undefined") return false;
  let cached = false;
  try {
    const cache = await caches.open(NEURAL_CACHE_NAME);
    const keys = await cache.keys();
    const names = new Set(
      keys.map((request) => {
        try {
          return new URL(request.url).pathname.split("/").pop() || "";
        } catch {
          return "";
        }
      }),
    );
    cached = NEURAL_ASSET_FILES.every((name) => names.has(name));
  } catch {
    cached = false;
  }
  const status = getNeuralTtsStatus();
  if (
    status.cached !== cached &&
    status.phase !== "downloading" &&
    status.phase !== "unpacking" &&
    status.phase !== "starting"
  ) {
    publish({ cached });
  }
  return cached;
}

function assetUrl(fileName: string): string {
  const path = apiUrl(`/tts/${fileName}`);
  if (typeof window === "undefined") return path;
  return new URL(path, window.location.origin).href;
}

function handleWorkerFailure(message?: string) {
  if (engineFailed && !worker) return;
  engineFailed = true;
  const friendly = message || "Không khởi động được giọng đọc trên thiết bị.";
  const error = new Error(friendly);
  publish({ phase: "error", error: friendly });
  if (initDeferred) {
    const deferred = initDeferred;
    initDeferred = null;
    deferred.reject(error);
  }
  initPromise = null;
  for (const pending of pendingSynth.values()) pending.reject(error);
  pendingSynth.clear();
  const currentWorker = worker;
  worker = null;
  if (currentWorker) {
    try {
      currentWorker.terminate();
    } catch {
      /* bỏ qua */
    }
  }
}

function handleWorkerMessage(event: MessageEvent<NeuralWorkerResponse>) {
  const message = event.data;
  if (!message || typeof message !== "object") return;
  switch (message.type) {
    case "progress": {
      if (message.stage === "download") {
        const loaded = Math.max(0, message.loaded ?? 0);
        const total = Math.max(1, message.total ?? NEURAL_TOTAL_BYTES);
        publish({
          supported: true,
          phase: "downloading",
          loadedBytes: loaded,
          totalBytes: total,
          progress: Math.max(0, Math.min(1, loaded / total)),
          error: null,
        });
      } else {
        publish({
          phase: message.stage === "unpack" ? "unpacking" : "starting",
          progress: 1,
          error: null,
        });
      }
      break;
    }
    case "ready": {
      publish({
        supported: true,
        phase: "ready",
        loadedBytes: NEURAL_TOTAL_BYTES,
        totalBytes: NEURAL_TOTAL_BYTES,
        progress: 1,
        error: null,
        cached: true,
      });
      const deferred = initDeferred;
      initDeferred = null;
      deferred?.resolve();
      break;
    }
    case "result": {
      const pending = pendingSynth.get(message.id);
      pendingSynth.delete(message.id);
      if (pending) pending.resolve({ wav: message.wav, durationSec: message.durationSec });
      break;
    }
    case "error": {
      if (typeof message.id === "number") {
        const pending = pendingSynth.get(message.id);
        pendingSynth.delete(message.id);
        if (pending) {
          pending.reject(new Error(message.message || "Không tạo được giọng đọc cho câu này."));
        }
      } else {
        handleWorkerFailure(message.message);
      }
      break;
    }
  }
}

function createEngineWorker(): Worker {
  const instance = new Worker(new URL("./worker.ts", import.meta.url), {
    type: "module",
    name: "eduflow-neural-tts",
  });
  instance.addEventListener("message", handleWorkerMessage);
  instance.addEventListener("error", (event) => {
    try {
      event.preventDefault();
    } catch {
      /* bỏ qua */
    }
    handleWorkerFailure("Không tải được bộ xử lý giọng đọc trên thiết bị.");
  });
  instance.addEventListener("messageerror", () => {
    handleWorkerFailure("Dữ liệu giọng đọc trên thiết bị không hợp lệ.");
  });
  return instance;
}

/**
 * Bắt đầu tải / khởi động giọng đọc trên thiết bị. Gọi nhiều lần an toàn:
 * các lần sau dùng chung một tiến trình tải.
 */
export function prepareNeuralTts(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Giọng đọc trên thiết bị chỉ chạy trong trình duyệt."));
  }
  if (!detectSupport()) {
    if (getNeuralTtsStatus().supported) publish({ supported: false });
    return Promise.reject(
      new Error("Trình duyệt này chưa hỗ trợ giọng đọc tự nhiên trên thiết bị."),
    );
  }
  const status = getNeuralTtsStatus();
  if (status.phase === "ready" && worker) return Promise.resolve();
  if (engineFailed) {
    return Promise.reject(
      new Error(status.error || "Giọng đọc trên thiết bị chưa khởi động được."),
    );
  }
  if (initPromise) return initPromise;

  // Bắt đầu ở "unpacking" (Đang chuẩn bị giọng tự nhiên…): nếu gói giọng đã có trong
  // Cache Storage, worker không báo "đang tải" nên giao diện không hiện thông báo tải 35 MB.
  publish({
    supported: true,
    phase: "unpacking",
    loadedBytes: 0,
    totalBytes: NEURAL_TOTAL_BYTES,
    progress: 0,
    error: null,
  });

  const instance = createEngineWorker();
  worker = instance;
  const request: NeuralWorkerRequest = {
    type: "init",
    cacheName: NEURAL_CACHE_NAME,
    assets: {
      dictUrl: assetUrl("sea_g2p.bin.gz"),
      modelUrl: assetUrl("kokoro_vi_lite.onnx.gz"),
      wasmUrl: assetUrl("ort-wasm-simd-threaded.wasm.gz"),
    },
  };
  initPromise = new Promise<void>((resolve, reject) => {
    initDeferred = { resolve, reject };
    try {
      instance.postMessage(request);
    } catch (err) {
      reject(err instanceof Error ? err : new Error("Không khởi động được giọng đọc."));
    }
  });
  return initPromise;
}

/** Tổng hợp một đoạn văn bản tiếng Việt thành WAV 24 kHz mono. */
export async function synthesizeNeuralSpeech(
  text: string,
  voice: "thay" | "co",
  options?: { speed?: number; tone?: NeuralVoiceTone },
): Promise<NeuralSynthResult> {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) throw new Error("Văn bản rỗng.");
  await prepareNeuralTts();
  const currentWorker = worker;
  if (!currentWorker) throw new Error("Giọng đọc trên thiết bị chưa sẵn sàng.");
  const id = nextRequestId;
  nextRequestId += 1;
  const speed = Math.min(1.5, Math.max(0.5, options?.speed ?? 1));
  const tone: NeuralVoiceTone = options?.tone === "adam" ? "adam" : "neutral";
  return new Promise<NeuralSynthResult>((resolve, reject) => {
    pendingSynth.set(id, { resolve, reject });
    const request: NeuralWorkerRequest = {
      type: "synth",
      id,
      text: clean,
      voice: voice === "co" ? 0 : 1,
      speed,
      tone,
    };
    try {
      currentWorker.postMessage(request);
    } catch (err) {
      pendingSynth.delete(id);
      reject(err instanceof Error ? err : new Error("Không gửi được yêu cầu giọng đọc."));
    }
  });
}

/** Có nên thử dùng giọng trên thiết bị cho câu này không? */
export function canUseNeuralTts(lang?: string): boolean {
  if (lang && lang !== "vi") return false;
  if (typeof window === "undefined") return false;
  const status = getNeuralTtsStatus();
  if (!status.supported) return false;
  return status.phase !== "error";
}

function resetEngine() {
  const reason = new Error("Đã xoá giọng đọc đã lưu trên thiết bị.");
  for (const pending of pendingSynth.values()) pending.reject(reason);
  pendingSynth.clear();
  if (initDeferred) {
    const deferred = initDeferred;
    initDeferred = null;
    deferred.reject(reason);
  }
  const currentWorker = worker;
  worker = null;
  if (currentWorker) {
    try {
      currentWorker.terminate();
    } catch {
      /* bỏ qua */
    }
  }
  initPromise = null;
  engineFailed = false;
  if (typeof window !== "undefined") {
    publish({
      supported: detectSupport(),
      phase: "idle",
      loadedBytes: 0,
      totalBytes: NEURAL_TOTAL_BYTES,
      progress: 0,
      error: null,
      cached: false,
    });
  }
}

/** Xoá bản lưu model/từ điển/wasm trong Cache Storage và giải phóng worker. */
export async function clearNeuralTtsCache(): Promise<void> {
  resetEngine();
  try {
    if (typeof caches !== "undefined") await caches.delete(NEURAL_CACHE_NAME);
  } catch {
    /* trình duyệt chặn xoá cache — bỏ qua */
  }
}

/** Thử lại sau khi lỗi: xoá trạng thái lỗi rồi khởi động lại. */
export function retryNeuralTts(): Promise<void> {
  if (engineFailed || getNeuralTtsStatus().phase === "error") resetEngine();
  return prepareNeuralTts();
}

export type { NeuralSynthResult, NeuralVoiceTone };
