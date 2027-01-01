/**
 * Web Worker tổng hợp giọng Việt tự nhiên ngay trên thiết bị.
 *
 * - Model: Kokoro-Vietnamese Lite (9,2 MB int8 ONNX, Apache-2.0, 2 giọng nam/nữ).
 * - Từ điển phát âm: SEA-G2P SEAP v2 (Apache-2.0).
 * - Runtime: onnxruntime-web 1.30 (WASM SIMD, đơn luồng — không cần COOP/COEP).
 *
 * Mọi tác vụ nặng (tải, giải nén, khởi tạo model, suy luận) chạy trong worker
 * để giao diện và tiến trình bài giảng không bị treo. Các tệp nén được lưu
 * trong Cache Storage để lần sau mở trang không phải tải lại.
 */
import * as ort from "onnxruntime-web/wasm";
import config from "./kokoro-config.json";
import { phonemizeChunks, SeaDictionary } from "./kokoro-frontend";
import {
  NEURAL_ASSET_RAW_SIZES,
  NEURAL_ASSET_SIZES,
  type NeuralAssetUrls,
  type NeuralVoiceTone,
  type NeuralWorkerRequest,
  type NeuralWorkerResponse,
} from "./protocol";

const SAMPLE_RATE = 24000;
const VOCAB = config.vocab as Readonly<Record<string, number>>;

interface WorkerScope {
  onmessage: ((event: MessageEvent<NeuralWorkerRequest>) => void) | null;
  postMessage(message: NeuralWorkerResponse, transfer?: Transferable[]): void;
}

const scope = self as unknown as WorkerScope;

let engine: Engine | null = null;
let enginePromise: Promise<Engine> | null = null;
let cacheName = "eduflow-neural-v1";
let assets: NeuralAssetUrls | null = null;
let queue: Promise<void> = Promise.resolve();

interface Engine {
  session: ort.InferenceSession;
  dictionary: SeaDictionary;
}

function post(message: NeuralWorkerResponse, transfer?: Transferable[]) {
  if (transfer && transfer.length > 0) scope.postMessage(message, transfer);
  else scope.postMessage(message);
}

function errorText(err: unknown): string {
  const raw = err instanceof Error ? err.message.replace(/\s+/g, " ").trim() : "";
  if (!raw) return "Không xử lý được yêu cầu giọng đọc.";
  if (/Failed to fetch|NetworkError|Load failed|network error/i.test(raw)) {
    return "Không kết nối được để tải giọng đọc.";
  }
  if (/abort|timeout|quá lâu/i.test(raw)) return "Tải giọng đọc quá lâu.";
  if (/HTTP \d+/.test(raw)) return raw.slice(0, 160);
  if (/memory|out of bounds|allocat/i.test(raw)) {
    return "Thiết bị không đủ bộ nhớ cho giọng đọc.";
  }
  if (/Trình duyệt chưa hỗ trợ|Không tải được|Không khởi động|Văn bản rỗng|Không tạo được/i.test(raw)) {
    return raw.slice(0, 200);
  }
  return "Không xử lý được yêu cầu giọng đọc.";
}

async function openAssetCache(): Promise<Cache | null> {
  try {
    if (typeof caches === "undefined") return null;
    return await caches.open(cacheName);
  } catch {
    return null;
  }
}

async function storeAsset(cache: Cache | null, url: string, bytes: Uint8Array) {
  if (!cache) return;
  try {
    await cache.put(
      url,
      new Response(bytes as unknown as BodyInit, {
        headers: { "Content-Type": "application/octet-stream" },
      }),
    );
  } catch {
    /* hết dung lượng hoặc trình duyệt chặn lưu trữ — vẫn dùng bình thường */
  }
}

/** Đọc một tệp giọng đọc đã lưu trong Cache Storage (nếu đủ và đúng kích thước). */
async function readCachedAsset(
  url: string,
  expectedBytes: number,
  expectedRawBytes: number,
  cache: Cache | null,
): Promise<Uint8Array | null> {
  if (!cache) return null;
  try {
    const hit = await cache.match(url);
    if (!hit) return null;
    const bytes = new Uint8Array(await hit.arrayBuffer());
    if (bytes.byteLength === expectedBytes || bytes.byteLength === expectedRawBytes) return bytes;
    await cache.delete(url).catch(() => {});
  } catch {
    /* bản lưu lỗi — tải lại từ mạng */
  }
  return null;
}

/**
 * Tải một tệp giọng đọc từ mạng và báo tiến độ. Trả về dữ liệu nén hoặc dữ liệu
 * đã được máy chủ giải nén sẵn; `unpackAsset` sẽ nhận biết định dạng sau khi đủ
 * cả ba tệp.
 */
async function fetchGzipAsset(
  url: string,
  expectedBytes: number,
  expectedRawBytes: number,
  onProgress: (received: number) => void,
): Promise<Uint8Array> {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), 120_000) : null;
  let response: Response;
  try {
    response = await fetch(url, controller ? { signal: controller.signal } : undefined);
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error("Tải giọng đọc quá lâu.");
    }
    throw err;
  } finally {
    if (timeoutId !== null) clearTimeout(timeoutId);
  }
  if (!response.ok) throw new Error(`Không tải được tệp giọng đọc (HTTP ${response.status}).`);
  const checkSize = (bytes: Uint8Array) => {
    if (bytes.byteLength !== expectedBytes && bytes.byteLength !== expectedRawBytes) {
      throw new Error("Tệp giọng đọc tải về không đúng kích thước.");
    }
  };
  const reader = response.body?.getReader();
  if (!reader) {
    const bytes = new Uint8Array(await response.arrayBuffer());
    checkSize(bytes);
    onProgress(Math.min(bytes.byteLength, expectedBytes));
    return bytes;
  }

  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.byteLength;
    onProgress(Math.min(received, expectedBytes));
  }
  const bytes = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  if (bytes.byteLength === 0) throw new Error("Tệp giọng đọc tải về bị rỗng.");
  checkSize(bytes);
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  if (bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength) {
    return bytes.buffer as ArrayBuffer;
  }
  return bytes.slice().buffer as ArrayBuffer;
}

async function gunzip(bytes: Uint8Array): Promise<ArrayBuffer> {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("Trình duyệt chưa hỗ trợ giải nén gzip.");
  }
  const source = new Blob([toArrayBuffer(bytes)]);
  const stream = source.stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).arrayBuffer();
}

/**
 * Nhận dữ liệu .gz gốc hoặc dữ liệu đã được trình duyệt giải nén sẵn
 * (khi máy chủ trả `Content-Encoding: gzip` cho tệp `.gz`).
 */
async function unpackAsset(bytes: Uint8Array): Promise<ArrayBuffer> {
  if (bytes.byteLength >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) {
    return gunzip(bytes);
  }
  return toArrayBuffer(bytes);
}

async function initEngine(): Promise<Engine> {
  if (!assets) throw new Error("Thiếu đường dẫn tài nguyên giọng đọc.");
  const urls = assets;
  const totalBytes =
    NEURAL_ASSET_SIZES.dict + NEURAL_ASSET_SIZES.model + NEURAL_ASSET_SIZES.wasm;
  type AssetKey = keyof typeof NEURAL_ASSET_SIZES;
  const received: Record<AssetKey, number> = { dict: 0, model: 0, wasm: 0 };
  let lastReportedAt = 0;
  let lastReportedBytes = -1;

  function reportDownload(key: AssetKey, value: number, force = false) {
    received[key] = Math.min(value, NEURAL_ASSET_SIZES[key]);
    const loaded = received.dict + received.model + received.wasm;
    const now = Date.now();
    if (force || now - lastReportedAt >= 120 || loaded === totalBytes) {
      if (loaded === lastReportedBytes && !force) return;
      lastReportedAt = now;
      lastReportedBytes = loaded;
      post({ type: "progress", stage: "download", loaded, total: totalBytes });
    }
  }

  const cache = await openAssetCache();
  const [cachedDict, cachedModel, cachedWasm] = await Promise.all([
    readCachedAsset(urls.dictUrl, NEURAL_ASSET_SIZES.dict, NEURAL_ASSET_RAW_SIZES.dict, cache),
    readCachedAsset(urls.modelUrl, NEURAL_ASSET_SIZES.model, NEURAL_ASSET_RAW_SIZES.model, cache),
    readCachedAsset(urls.wasmUrl, NEURAL_ASSET_SIZES.wasm, NEURAL_ASSET_RAW_SIZES.wasm, cache),
  ]);
  let dictGz: Uint8Array;
  let modelGz: Uint8Array;
  let wasmGz: Uint8Array;
  if (cachedDict && cachedModel && cachedWasm) {
    // Đã lưu đủ trên thiết bị: không báo "đang tải" để giao diện không hiện thông báo tải 35 MB.
    dictGz = cachedDict;
    modelGz = cachedModel;
    wasmGz = cachedWasm;
  } else {
    post({ type: "progress", stage: "download", loaded: 0, total: totalBytes });
    const loadAsset = (
      cachedBytes: Uint8Array | null,
      key: AssetKey,
      url: string,
    ): Promise<Uint8Array> => {
      if (cachedBytes) {
        reportDownload(key, cachedBytes.byteLength, true);
        return Promise.resolve(cachedBytes);
      }
      return fetchGzipAsset(url, NEURAL_ASSET_SIZES[key], NEURAL_ASSET_RAW_SIZES[key], (n) =>
        reportDownload(key, n),
      );
    };
    [dictGz, modelGz, wasmGz] = await Promise.all([
      loadAsset(cachedDict, "dict", urls.dictUrl),
      loadAsset(cachedModel, "model", urls.modelUrl),
      loadAsset(cachedWasm, "wasm", urls.wasmUrl),
    ]);
    reportDownload("dict", NEURAL_ASSET_SIZES.dict, true);
    reportDownload("model", NEURAL_ASSET_SIZES.model, true);
    reportDownload("wasm", NEURAL_ASSET_SIZES.wasm, true);
  }

  post({ type: "progress", stage: "unpack" });
  const dictRaw = await unpackAsset(dictGz);
  const dictionary = new SeaDictionary(new Uint8Array(dictRaw));
  const wasmRaw = await unpackAsset(wasmGz);
  const modelRaw = await unpackAsset(modelGz);
  // Chỉ lưu vào Cache Storage sau khi cả ba tệp đều giải nén hợp lệ — tránh cache bản tải lỗi.
  await Promise.all([
    storeAsset(cache, urls.dictUrl, dictGz),
    storeAsset(cache, urls.modelUrl, modelGz),
    storeAsset(cache, urls.wasmUrl, wasmGz),
  ]);
  dictGz = new Uint8Array(0);
  modelGz = new Uint8Array(0);
  wasmGz = new Uint8Array(0);

  post({ type: "progress", stage: "starting" });
  ort.env.logLevel = "error";
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmBinary = new Uint8Array(wasmRaw);
  const session = await ort.InferenceSession.create(modelRaw, {
    executionProviders: ["wasm"],
  });
  return { session, dictionary };
}

function ensureEngine(): Promise<Engine> {
  if (engine) return Promise.resolve(engine);
  if (!enginePromise) {
    enginePromise = initEngine()
      .then((ready) => {
        engine = ready;
        post({ type: "ready" });
        return ready;
      })
      .catch((err) => {
        enginePromise = null;
        throw err;
      });
  }
  return enginePromise;
}

/** Bỏ khoảng lặng dư ở hai đầu mỗi đoạn, chỉ giữ ~50 ms trước/sau tiếng nói. */
function trimSilence(wave: Float32Array): Float32Array {
  const threshold = 0.003;
  const padding = Math.round(SAMPLE_RATE * 0.05);
  let first = 0;
  while (first < wave.length && Math.abs(wave[first]) < threshold) first += 1;
  let last = wave.length - 1;
  while (last > first && Math.abs(wave[last]) < threshold) last -= 1;
  if (first >= last) return wave;
  const start = Math.max(0, first - padding);
  const end = Math.min(wave.length, last + 1 + padding);
  return wave.subarray(start, end);
}

function splitLongText(text: string, maxLength = 1900): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (clean.length <= maxLength) return [clean];
  const parts: string[] = [];
  let rest = clean;
  while (rest.length > maxLength) {
    const windowText = rest.slice(0, maxLength + 1);
    let cut = Math.max(
      windowText.lastIndexOf(". "),
      windowText.lastIndexOf("! "),
      windowText.lastIndexOf("? "),
      windowText.lastIndexOf(", "),
      windowText.lastIndexOf("; "),
      windowText.lastIndexOf(": "),
    );
    if (cut >= Math.floor(maxLength * 0.5)) cut += 1;
    else cut = rest.lastIndexOf(" ", maxLength);
    if (cut < Math.floor(maxLength * 0.4)) cut = maxLength;
    const piece = rest.slice(0, cut).trim();
    if (piece) parts.push(piece);
    rest = rest.slice(cut).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

function encodeWav(samples: Float32Array, sampleRate: number): ArrayBuffer {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const writeAscii = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) view.setUint8(offset + i, value.charCodeAt(i));
  };
  writeAscii(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  writeAscii(8, "WAVE");
  writeAscii(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(36, "data");
  view.setUint32(40, samples.length * 2, true);
  let offset = 44;
  for (let i = 0; i < samples.length; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i] ?? 0));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }
  return buffer;
}

/**
 * Nội suy bậc ba Catmull-Rom 4 điểm để đổi nhẹ cao độ + âm sắc thanh quản (formant)
 * mượt mà, không tạo tiếng kim loại như FFT phase-vocoder. Khi kết hợp với việc bù tốc độ
 * trực tiếp ở đầu vào `speed` của model Kokoro, giọng nam trầm và dày hơn kiểu Adam
 * nhưng tốc độ nói thực tế vẫn giữ nguyên.
 */
function resampleCatmullRom(src: Float32Array, pitchScale: number): Float32Array {
  if (src.length < 4 || Math.abs(pitchScale - 1) < 0.002) return src;
  const outLength = Math.max(1, Math.round(src.length / pitchScale));
  const out = new Float32Array(outLength);
  const last = src.length - 1;
  for (let i = 0; i < outLength; i += 1) {
    const pos = i * pitchScale;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const y0 = src[Math.max(0, idx - 1)] ?? 0;
    const y1 = src[Math.min(last, idx)] ?? 0;
    const y2 = src[Math.min(last, idx + 1)] ?? 0;
    const y3 = src[Math.min(last, idx + 2)] ?? 0;
    const c0 = y1;
    const c1 = 0.5 * (y2 - y0);
    const c2 = y0 - 2.5 * y1 + 2 * y2 - 0.5 * y3;
    const c3 = 0.5 * (y3 - y0) + 1.5 * (y1 - y2);
    out[i] = ((c3 * frac + c2) * frac + c1) * frac + c0;
  }
  return out;
}

function runBiquad(
  samples: Float32Array,
  b0: number,
  b1: number,
  b2: number,
  a1: number,
  a2: number,
): void {
  let z1 = 0;
  let z2 = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const x = samples[i] ?? 0;
    const y = b0 * x + z1;
    z1 = b1 * x - a1 * y + z2;
    z2 = b2 * x - a2 * y;
    samples[i] = Number.isFinite(y) ? y : 0;
  }
}

function applyHighPass(samples: Float32Array, freq: number, q = 0.7071): void {
  const w0 = (2 * Math.PI * freq) / SAMPLE_RATE;
  const cosw = Math.cos(w0);
  const sinw = Math.sin(w0);
  const alpha = sinw / (2 * q);
  const a0 = 1 + alpha;
  runBiquad(
    samples,
    (1 + cosw) / 2 / a0,
    -(1 + cosw) / a0,
    (1 + cosw) / 2 / a0,
    (-2 * cosw) / a0,
    (1 - alpha) / a0,
  );
}

function applyPeakingEq(samples: Float32Array, freq: number, dbGain: number, q: number): void {
  if (Math.abs(dbGain) < 0.05) return;
  const a = Math.pow(10, dbGain / 40);
  const w0 = (2 * Math.PI * freq) / SAMPLE_RATE;
  const cosw = Math.cos(w0);
  const sinw = Math.sin(w0);
  const alpha = sinw / (2 * q);
  const a0 = 1 + alpha / a;
  runBiquad(
    samples,
    (1 + alpha * a) / a0,
    (-2 * cosw) / a0,
    (1 - alpha * a) / a0,
    (-2 * cosw) / a0,
    (1 - alpha / a) / a0,
  );
}

/** Vuốt biên âm thanh mềm (cosine fade) để ghép câu hoàn toàn không có tiếng lạch cạch. */
function smoothChunkEdges(samples: Float32Array): void {
  const fadeIn = Math.min(Math.round(SAMPLE_RATE * 0.008), Math.floor(samples.length / 4));
  const fadeOut = Math.min(Math.round(SAMPLE_RATE * 0.012), Math.floor(samples.length / 4));
  for (let i = 0; i < fadeIn; i += 1) {
    const g = 0.5 * (1 - Math.cos((Math.PI * i) / fadeIn));
    samples[i] = (samples[i] ?? 0) * g;
  }
  for (let i = 0; i < fadeOut; i += 1) {
    const idx = samples.length - 1 - i;
    const g = 0.5 * (1 - Math.cos((Math.PI * i) / fadeOut));
    samples[idx] = (samples[idx] ?? 0) * g;
  }
}

/**
 * Tinh chỉnh âm sắc kiểu phòng thu "Adam narrator": cắt ù siêu trầm, tăng độ ấm dày
 * vùng ngực (155 Hz), giữ độ rõ thanh điệu tiếng Việt (2.9 kHz) và làm mượt âm gió (6.6 kHz).
 */
function applyAdamWarmth(samples: Float32Array, isMale: boolean): void {
  applyHighPass(samples, 72, 0.7071);
  if (isMale) {
    applyPeakingEq(samples, 155, 2.7, 0.85);
    applyPeakingEq(samples, 2900, 1.0, 0.95);
    applyPeakingEq(samples, 6600, -1.8, 0.85);
  } else {
    applyPeakingEq(samples, 205, 1.4, 0.9);
    applyPeakingEq(samples, 3100, 0.8, 0.95);
    applyPeakingEq(samples, 6800, -1.4, 0.85);
  }
}

async function synthesize(message: Extract<NeuralWorkerRequest, { type: "synth" }>) {
  const { session, dictionary } = await ensureEngine();
  const parts = splitLongText(message.text);
  if (parts.length === 0) throw new Error("Văn bản rỗng.");

  const tone: NeuralVoiceTone = message.tone === "adam" ? "adam" : "neutral";
  const isMale = message.voice === 1;
  // Hạ nhẹ âm sắc ~4.5% cho giọng nam ở chế độ Adam, đồng thời bù đúng tỉ lệ vào speed của model
  // để tốc độ đọc thực tế không bị chậm lê thê.
  const pitchScale = tone === "adam" && isMale ? 0.955 : 1;
  const requestedSpeed = Math.min(1.5, Math.max(0.5, message.speed || 1));
  const modelSpeed = Math.min(1.5, Math.max(0.5, requestedSpeed / pitchScale));
  const pauseSamples = Math.round(SAMPLE_RATE * (tone === "adam" ? 0.13 : 0.06));

  const pieces: Float32Array[] = [];
  let totalSamples = 0;
  for (const part of parts) {
    const { chunks } = phonemizeChunks(part, dictionary, VOCAB);
    for (const chunk of chunks) {
      const feeds: Record<string, ort.Tensor> = {
        input_ids: new ort.Tensor(
          "int64",
          BigInt64Array.from(chunk.tokens, (value) => BigInt(value)),
          [1, chunk.tokens.length],
        ),
        speed: new ort.Tensor("float32", Float32Array.from([modelSpeed]), [1]),
        voice: new ort.Tensor("int64", BigInt64Array.from([BigInt(message.voice)]), [1]),
      };
      const output = await session.run(feeds);
      const waveformTensor = output.waveform ?? output[session.outputNames[0] ?? "waveform"];
      const waveform = waveformTensor?.data;
      if (!(waveform instanceof Float32Array) || waveform.length === 0) {
        throw new Error("Giọng đọc không trả về âm thanh.");
      }
      const trimmed = trimSilence(waveform);
      const shaped = pitchScale !== 1 ? resampleCatmullRom(trimmed, pitchScale) : trimmed.slice();
      smoothChunkEdges(shaped);
      if (pieces.length > 0 && pauseSamples > 0) {
        pieces.push(new Float32Array(pauseSamples));
        totalSamples += pauseSamples;
      }
      pieces.push(shaped);
      totalSamples += shaped.length;
    }
  }
  if (totalSamples === 0) throw new Error("Không tạo được âm thanh cho câu này.");

  const merged = new Float32Array(totalSamples);
  let offset = 0;
  for (const piece of pieces) {
    merged.set(piece, offset);
    offset += piece.length;
  }

  if (tone === "adam") {
    applyAdamWarmth(merged, isMale);
  }

  let peak = 0;
  for (let i = 0; i < merged.length; i += 1) {
    const value = Math.abs(merged[i] ?? 0);
    if (value > peak) peak = value;
  }
  // Chuẩn hoá đỉnh về 0.92 để các câu/giọng có âm lượng đều nhau và không bị vỡ tiếng.
  if (peak > 0.02) {
    const gain = 0.92 / peak;
    for (let i = 0; i < merged.length; i += 1) merged[i] = (merged[i] ?? 0) * gain;
  }

  const wav = encodeWav(merged, SAMPLE_RATE);
  const durationSec = merged.length / SAMPLE_RATE;
  post({ type: "result", id: message.id, wav, durationSec }, [wav]);
}

scope.onmessage = (event) => {
  const message = event.data;
  if (!message || typeof message !== "object") return;
  if (message.type === "init") {
    cacheName = message.cacheName || cacheName;
    assets = message.assets;
    if (!enginePromise && !engine) {
      ensureEngine().catch((err) => {
        post({ type: "error", message: errorText(err) });
      });
    } else if (engine) {
      post({ type: "ready" });
    }
    return;
  }
  if (message.type === "synth") {
    const request = message;
    queue = queue
      .then(async () => {
        try {
          await synthesize(request);
        } catch (err) {
          post({ type: "error", id: request.id, message: errorText(err) });
        }
      })
      .catch(() => {});
  }
};
