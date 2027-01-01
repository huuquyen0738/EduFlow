/**
 * URL / nguồn giọng đọc dùng chung cho lớp học, trang Cài đặt và phần xem thử.
 *
 * Thứ tự ưu tiên:
 * 1. Khoá AI cá nhân người học đã cấu hình trong Cài đặt (OpenAI, ElevenLabs,
 *    Google Cloud, Azure) — gọi trực tiếp từ trình duyệt.
 * 2. Giọng EduFlow Neural chạy trên thiết bị (Kokoro-Vietnamese Lite, không cần
 *    khoá API, không gửi văn bản bài học ra ngoài; lần đầu tải ~35 MB một lần).
 * 3. Giọng mặc định: bản máy chủ gọi `/api/tts` (Azure, Google Cloud, OpenAI,
 *    ElevenLabs, FPT.AI hoặc Google TTS dự phòng — có cache); bản tĩnh (GitHub
 *    Pages / APK) phát trực tiếp Google Translate TTS keyless (chia đoạn 180 ký tự).
 * 4. Lớp học tự chuyển tiếp sang giọng tiếng Việt của trình duyệt nếu audio lỗi.
 */
import { IS_STATIC } from "./runtime";
import { getEffectiveVoiceRate, getPreferredRate, getPreferredVoiceStyle, type VoiceStyle } from "./client";
import { canUseNeuralTts, synthesizeNeuralSpeech, type NeuralVoiceTone } from "./local-tts";
import {
  isVoiceConfigActive,
  readVoiceConfig,
  synthesizeClientSpeech,
  VOICE_DEFAULTS,
} from "./voice-client";

const STATIC_TTS_MAX = 180;
const NEURAL_CHUNK_MAX = 1600;

/** Chia văn bản thành các đoạn ≤ max ký tự, ưu tiên cắt ở khoảng trắng / dấu câu. */
export function splitSpeechText(text: string, max = STATIC_TTS_MAX): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (clean.length <= max) return [clean];
  const chunks: string[] = [];
  let rest = clean;
  while (rest.length > max) {
    const windowText = rest.slice(0, max + 1);
    let cut = Math.max(
      windowText.lastIndexOf(". "),
      windowText.lastIndexOf("! "),
      windowText.lastIndexOf("? "),
      windowText.lastIndexOf(", "),
      windowText.lastIndexOf("; "),
      windowText.lastIndexOf(": "),
    );
    if (cut >= Math.floor(max * 0.5)) {
      cut += 1;
    } else {
      cut = rest.lastIndexOf(" ", max);
    }
    if (cut < Math.floor(max * 0.5)) cut = max;
    const piece = rest.slice(0, cut).trim();
    if (piece) chunks.push(piece);
    rest = rest.slice(cut).trim();
  }
  if (rest) chunks.push(rest);
  return chunks;
}

function staticChunkUrl(chunk: string, safeLang: "vi" | "en"): string {
  return (
    `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&ttsspeed=1&tl=${safeLang}` +
    `&q=${encodeURIComponent(chunk)}&total=1&idx=0&textlen=${chunk.length}`
  );
}

/** Danh sách URL audio mặc định cho một câu giảng (đồng bộ, không gọi mạng). */
export function speechUrls(text: string, voice: "thay" | "co", lang: string): string[] {
  const safeLang = lang === "en" ? "en" : "vi";
  if (IS_STATIC) {
    return splitSpeechText(text).map((chunk) => staticChunkUrl(chunk, safeLang));
  }
  return [`/api/tts?text=${encodeURIComponent(text)}&voice=${voice}&lang=${safeLang}`];
}

/** URL audio đầu tiên của câu (tương thích mã cũ). */
export function speechUrl(text: string, voice: "thay" | "co", lang: string): string {
  return speechUrls(text, voice, lang)[0] ?? "";
}

export interface ResolvedSpeech {
  urls: string[];
  /** Tên nguồn thực tế (eduflow-neural, google, server, openai, elevenlabs, gcloud, azure). */
  provider: string;
  revoke: () => void;
  /** true khi tốc độ/phong cách đã được tổng hợp trực tiếp vào audio (không cần tua playbackRate). */
  bakedRate?: boolean;
  /** Có giá trị khi nguồn ưu tiên lỗi và đã quay về nguồn dự phòng. */
  fallbackReason?: string;
}

interface LocalResolvedSpeech {
  urls: string[];
  provider: "eduflow-neural";
  bakedRate: true;
  revoke: () => void;
}

function localErrorDetail(err: unknown): string {
  const message = err instanceof Error ? err.message.replace(/\s+/g, " ").trim() : "";
  if (!message) return "không rõ nguyên nhân";
  if (/^Trình duyệt này chưa hỗ trợ/i.test(message)) return "trình duyệt chưa hỗ trợ";
  if (/HTTP \d+/.test(message)) return "không tải được tệp giọng đọc";
  if (/quá lâu|timeout|abort/i.test(message)) return "tải quá lâu";
  if (/kết nối|fetch|network/i.test(message)) return "không kết nối được";
  if (/bộ nhớ|memory/i.test(message)) return "thiết bị không đủ bộ nhớ";
  if (/Không khởi động|chưa khởi động/i.test(message)) return "chưa khởi động được";
  if (/giọng đọc|âm thanh|văn bản/i.test(message)) {
    return message.length > 120 ? `${message.slice(0, 117)}…` : message;
  }
  return "chưa đọc được câu này";
}

async function synthesizeLocalUrls(
  text: string,
  voice: "thay" | "co",
  speed: number,
  tone: NeuralVoiceTone,
): Promise<LocalResolvedSpeech> {
  const chunks = splitSpeechText(text, NEURAL_CHUNK_MAX);
  if (chunks.length === 0) throw new Error("Văn bản rỗng.");
  const urls: string[] = [];
  const revoke = () => {
    for (const url of urls) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        /* bỏ qua */
      }
    }
  };
  try {
    for (const chunk of chunks) {
      const { wav } = await synthesizeNeuralSpeech(chunk, voice, { speed, tone });
      if (!wav || wav.byteLength < 256) throw new Error("Giọng đọc không trả về âm thanh hợp lệ.");
      urls.push(URL.createObjectURL(new Blob([wav], { type: "audio/wav" })));
    }
    return { urls, provider: "eduflow-neural", bakedRate: true, revoke };
  } catch (err) {
    revoke();
    throw err;
  }
}

/** Có dùng giọng trên thiết bị cho câu sắp tới không (dùng để canh thời gian chờ). */
export function willUseLocalNeural(lang: string): boolean {
  if (typeof window === "undefined") return false;
  if (isVoiceConfigActive(readVoiceConfig())) return false;
  return (lang === "en" ? "en" : "vi") === "vi" && canUseNeuralTts();
}

function speechErrorDetail(err: unknown): string {
  if (!(err instanceof Error) || !err.message) return "không phản hồi";
  const message = err.message.replace(/\s+/g, " ").trim();
  if (
    /HTTP \d+/.test(message) ||
    /^(ElevenLabs|OpenAI|Google Cloud|Azure|Khoá|Tài khoản|Gói Free)/.test(message)
  ) {
    return message.length > 220 ? `${message.slice(0, 217)}…` : message;
  }
  if (/abort|timeout/i.test(message)) return "quá thời gian chờ";
  return "không kết nối được";
}

/**
 * Lấy nguồn audio cho một câu: giọng AI cá nhân (nếu đã cấu hình) → giọng
 * EduFlow Neural trên thiết bị → nguồn mặc định (máy chủ / Google TTS).
 */
export async function resolveSpeech(
  text: string,
  voice: "thay" | "co",
  lang: string,
  options?: { style?: VoiceStyle; rate?: number },
): Promise<ResolvedSpeech> {
  const safeLang: "vi" | "en" = lang === "en" ? "en" : "vi";
  const style = options?.style ?? (typeof window !== "undefined" ? getPreferredVoiceStyle() : "adam");
  const rate = options?.rate ?? (typeof window !== "undefined" ? getPreferredRate() : 1);
  const neuralSpeed = getEffectiveVoiceRate(rate, style);
  const neuralTone: NeuralVoiceTone = style === "adam" ? "adam" : "neutral";
  const config = readVoiceConfig();
  if (typeof window !== "undefined" && isVoiceConfigActive(config)) {
    try {
      const result = await synthesizeClientSpeech(text, voice, safeLang, config, splitSpeechText, {
        style,
        rate,
      });
      return {
        urls: result.urls,
        provider: result.provider,
        bakedRate: config.provider === "openai" || config.provider === "gcloud" || config.provider === "azure",
        revoke: result.revoke,
      };
    } catch (err) {
      const label = VOICE_DEFAULTS[config.provider as keyof typeof VOICE_DEFAULTS]?.label ?? "Giọng nâng cao";
      const detail = speechErrorDetail(err);
      const detailSentence = /[.!?…]$/.test(detail) ? detail : `${detail}.`;
      if (safeLang === "vi" && canUseNeuralTts()) {
        try {
          const local = await synthesizeLocalUrls(text, voice, neuralSpeed, neuralTone);
          return {
            urls: local.urls,
            provider: local.provider,
            bakedRate: true,
            revoke: local.revoke,
            fallbackReason: `${label} tạm thời chưa đọc được: ${detailSentence} Em đã chuyển về giọng EduFlow Neural trên thiết bị.`,
          };
        } catch {
          /* thử nguồn mặc định bên dưới */
        }
      }
      return {
        urls: speechUrls(text, voice, safeLang),
        provider: IS_STATIC ? "google" : "server",
        bakedRate: false,
        revoke: () => {},
        fallbackReason: `${label} tạm thời chưa đọc được: ${detailSentence} Em đã chuyển về giọng mặc định.`,
      };
    }
  }

  if (typeof window !== "undefined" && safeLang === "vi" && canUseNeuralTts()) {
    try {
      const local = await synthesizeLocalUrls(text, voice, neuralSpeed, neuralTone);
      return {
        urls: local.urls,
        provider: local.provider,
        bakedRate: true,
        revoke: local.revoke,
      };
    } catch (err) {
      const detail = localErrorDetail(err);
      const detailSentence = /[.!?…]$/.test(detail) ? detail : `${detail}.`;
      return {
        urls: speechUrls(text, voice, safeLang),
        provider: IS_STATIC ? "google" : "server",
        bakedRate: false,
        revoke: () => {},
        fallbackReason: `Giọng EduFlow Neural tạm thời chưa đọc được: ${detailSentence} Em đã chuyển về giọng dự phòng.`,
      };
    }
  }

  return {
    urls: speechUrls(text, voice, safeLang),
    provider: IS_STATIC ? "google" : "server",
    bakedRate: false,
    revoke: () => {},
  };
}
