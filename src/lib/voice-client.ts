/**
 * Cấu hình giọng đọc AI tự nhiên gọi trực tiếp từ trình duyệt (không qua máy chủ).
 *
 * Dùng cho bản tĩnh GitHub Pages / APK và cả bản máy chủ khi người học muốn tự
 * cắm khoá riêng. Khoá chỉ nằm trong localStorage của thiết bị, không gửi tới
 * máy chủ EduFlow. Nếu nhà cung cấp lỗi / bị chặn mạng, lớp học tự quay về
 * giọng mặc định (Google TTS / giọng trình duyệt).
 */

export type ClientVoiceProvider = "auto" | "openai" | "elevenlabs" | "gcloud" | "azure";

export interface VoiceConfig {
  provider: ClientVoiceProvider;
  apiKey: string;
  region: string;
  model: string;
  voiceThay: string;
  voiceCo: string;
}

export const VOICE_CONFIG_KEY = "eduflow-voice-ai";

export const DEFAULT_VOICE_CONFIG: VoiceConfig = {
  provider: "auto",
  apiKey: "",
  region: "",
  model: "",
  voiceThay: "",
  voiceCo: "",
};

const PROVIDERS: readonly ClientVoiceProvider[] = ["auto", "openai", "elevenlabs", "gcloud", "azure"];

function trimStr(value: unknown, max = 400): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function readVoiceConfig(): VoiceConfig {
  if (typeof window === "undefined") return DEFAULT_VOICE_CONFIG;
  try {
    const raw = window.localStorage.getItem(VOICE_CONFIG_KEY);
    if (!raw) return DEFAULT_VOICE_CONFIG;
    const parsed = JSON.parse(raw) as Partial<VoiceConfig> | null;
    if (!parsed || typeof parsed !== "object") return DEFAULT_VOICE_CONFIG;
    const provider = PROVIDERS.includes(parsed.provider as ClientVoiceProvider)
      ? (parsed.provider as ClientVoiceProvider)
      : "auto";
    return {
      provider,
      apiKey: trimStr(parsed.apiKey),
      region: trimStr(parsed.region, 60),
      model: trimStr(parsed.model, 120),
      voiceThay: trimStr(parsed.voiceThay, 120),
      voiceCo: trimStr(parsed.voiceCo, 120),
    };
  } catch {
    return DEFAULT_VOICE_CONFIG;
  }
}

export function saveVoiceConfig(config: VoiceConfig): void {
  try {
    window.localStorage.setItem(VOICE_CONFIG_KEY, JSON.stringify(config));
  } catch {
    /* trình duyệt chặn lưu trữ */
  }
}

export function clearVoiceConfig(): void {
  try {
    window.localStorage.removeItem(VOICE_CONFIG_KEY);
  } catch {
    /* bỏ qua */
  }
}

export function isVoiceConfigActive(config: VoiceConfig): boolean {
  return config.provider !== "auto" && config.apiKey.trim().length > 0;
}

/**
 * Hai giọng tiếng Việt tự nhiên chọn lọc từ Voice Library của ElevenLabs.
 * Voice Library không dùng trực tiếp bằng voice_id gốc: mỗi tài khoản cần
 * "thêm vào giọng của tôi" (POST /v1/voices/add/{owner}/{voice}) rồi mới dùng
 * voice_id mới trả về để tổng hợp. `installVietnameseElevenLabsVoices` làm
 * việc này tự động bằng khoá cá nhân của người học.
 */
export const ELEVENLABS_VI_MODEL = "eleven_turbo_v2_5";
/** Giọng Minh Sơn (Tiếng Việt nam) trên ElevenLabs — điềm tĩnh, trầm ấm, chuẩn giảng bài cho Thầy Minh. */
export const ELEVENLABS_MINH_SON_VOICE_ID = "ObhtJZSfI8Ps4i8lwyVx";
/** Giọng Oanh (Tiếng Việt nữ) trên ElevenLabs — nhẹ nhàng, trong trẻo, truyền cảm cho Cô My. */
export const ELEVENLABS_OANH_VOICE_ID = "xeRzNgA5BGMAmllSnOuF";
/** Giọng Adam gốc (premade) của ElevenLabs — trầm ấm, chạy được cả với gói Free. */
export const ELEVENLABS_ADAM_VOICE_ID = "pNInz6obpgDQGcFmaJgB";
/** Giọng Sarah (premade) của ElevenLabs — nữ nhẹ nhàng, dùng được cả gói Free. */
export const ELEVENLABS_SARAH_VOICE_ID = "EXAVITQu4vr4xnSDxMaL";
/** Giọng Adam đa ngôn ngữ của Microsoft Azure Speech — đọc tiếng Việt trầm ấm qua thẻ SSML lang. */
export const AZURE_ADAM_MULTILINGUAL = "en-US-AdamMultilingualNeural";

export interface ElevenLabsVoiceTableEntry {
  id: string;
  role: "thay" | "co";
  teacherName: "Thầy Minh" | "Cô My";
  voiceName: string;
  voiceId: string;
  ownerId?: string;
  accent: string;
  style: string;
  tier: "vietnamese" | "free";
  recommended?: boolean;
}

/** Bảng giọng nói ElevenLabs chọn lọc cho Thầy Minh và Cô My. */
export const ELEVENLABS_VOICE_TABLE: readonly ElevenLabsVoiceTableEntry[] = [
  {
    id: "minh-son",
    role: "thay",
    teacherName: "Thầy Minh",
    voiceName: "Minh Sơn",
    voiceId: ELEVENLABS_MINH_SON_VOICE_ID,
    accent: "Tiếng Việt · Miền Bắc",
    style: "Điềm tĩnh, trầm ấm, giảng giải mạch lạc",
    tier: "vietnamese",
    recommended: true,
  },
  {
    id: "oanh",
    role: "co",
    teacherName: "Cô My",
    voiceName: "Oanh",
    voiceId: ELEVENLABS_OANH_VOICE_ID,
    accent: "Tiếng Việt · Miền Bắc",
    style: "Trong trẻo, nhẹ nhàng, truyền cảm như podcast",
    tier: "vietnamese",
    recommended: true,
  },
  {
    id: "adam",
    role: "thay",
    teacherName: "Thầy Minh",
    voiceName: "Adam",
    voiceId: ELEVENLABS_ADAM_VOICE_ID,
    accent: "Đa ngôn ngữ · Trầm dày",
    style: "Kể chuyện trầm ấm (hỗ trợ cả gói Free)",
    tier: "free",
  },
  {
    id: "sarah",
    role: "co",
    teacherName: "Cô My",
    voiceName: "Sarah",
    voiceId: ELEVENLABS_SARAH_VOICE_ID,
    accent: "Đa ngôn ngữ · Dịu dàng",
    style: "Mềm mại, dễ nghe (hỗ trợ cả gói Free)",
    tier: "free",
  },
  {
    id: "trung-caha",
    role: "thay",
    teacherName: "Thầy Minh",
    voiceName: "Trung Caha",
    voiceId: "ueSxRO0nLF1bj93J2hVt",
    ownerId: "24af9bca24b537e7fdb690afb6757bedeb6182471c2b54ebf6737884e4b3d8f6",
    accent: "Tiếng Việt · Miền Bắc",
    style: "Rõ ràng, chững chạc",
    tier: "vietnamese",
  },
  {
    id: "kieu-linh",
    role: "co",
    teacherName: "Cô My",
    voiceName: "Kiều Linh",
    voiceId: "qByVAGjXwGlkcRDJoiHg",
    ownerId: "ca884bf8fb6a7ba5930a034ff530ea36f1e78c440426909ecca8e834445a273d",
    accent: "Tiếng Việt · Sài Gòn",
    style: "Tự tin, sáng giọng",
    tier: "vietnamese",
  },
] as const;

export interface ElevenLabsVietnamesePreset {
  role: "thay" | "co";
  teacher: string;
  voiceLabel: string;
  label: string;
  accent: string;
  addName: string;
  voiceId: string;
  ownerId: string;
  searchQuery: string;
  namePattern: string;
}

export const ELEVENLABS_VI_PRESETS: Record<"thay" | "co", ElevenLabsVietnamesePreset> = {
  thay: {
    role: "thay",
    teacher: "Thầy Minh (giọng Minh Sơn)",
    voiceLabel: "Minh Sơn",
    label: "điềm tĩnh, trầm ấm, giảng bài rõ ràng",
    accent: "miền Bắc",
    addName: "EduFlow · Thầy Minh Sơn",
    voiceId: ELEVENLABS_MINH_SON_VOICE_ID,
    ownerId: "",
    searchQuery: "Minh Son",
    namePattern: "minh\\s*s[oơ]n",
  },
  co: {
    role: "co",
    teacher: "Cô My (giọng Oanh)",
    voiceLabel: "Oanh",
    label: "trong trẻo, nhẹ nhàng, truyền cảm",
    accent: "miền Bắc",
    addName: "EduFlow · Cô Oanh",
    voiceId: ELEVENLABS_OANH_VOICE_ID,
    ownerId: "",
    searchQuery: "Oanh",
    namePattern: "\\boanh\\b",
  },
};

/** Mặc định từng nhà cung cấp (có thể ghi đè trong Cài đặt). */
export const VOICE_DEFAULTS: Record<
  Exclude<ClientVoiceProvider, "auto">,
  { label: string; thay: string; co: string; model: string; region: string }
> = {
  openai: {
    label: "OpenAI",
    thay: "onyx",
    co: "nova",
    model: "gpt-4o-mini-tts",
    region: "",
  },
  elevenlabs: {
    label: "ElevenLabs",
    thay: ELEVENLABS_MINH_SON_VOICE_ID,
    co: ELEVENLABS_OANH_VOICE_ID,
    model: ELEVENLABS_VI_MODEL,
    region: "",
  },
  gcloud: {
    label: "Google Cloud TTS",
    thay: "vi-VN-Neural2-D",
    co: "vi-VN-Neural2-A",
    model: "",
    region: "",
  },
  azure: {
    label: "Azure Speech",
    thay: "vi-VN-NamMinhNeural",
    co: "vi-VN-HoaiMyNeural",
    model: "",
    region: "southeastasia",
  },
};

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function base64ToArrayBuffer(b64: string): ArrayBuffer {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

type ClientVoiceStyle = "adam" | "natural" | "clear" | "energetic";

interface SynthRequest {
  text: string;
  voice: "thay" | "co";
  lang: "vi" | "en";
  config: VoiceConfig;
  style?: ClientVoiceStyle;
  rate?: number;
}

const STYLE_INSTRUCTIONS: Record<ClientVoiceStyle, string> = {
  adam:
    "Đọc bằng tiếng Việt giọng trầm ấm, dày, điềm tĩnh và truyền cảm như giọng kể chuyện Adam; ngắt nghỉ tự nhiên sau từng vế câu, rõ chữ và cuốn hút người học.",
  natural:
    "Đọc bằng tiếng Việt tự nhiên, ấm áp, truyền cảm, ngắt nghỉ nhẹ nhàng đúng dấu câu như giáo viên đang giảng trực tiếp cho học sinh.",
  clear:
    "Đọc bằng tiếng Việt chậm rãi, rõ từng từ, giọng điềm tĩnh và dễ theo dõi để học sinh dễ ghi nhớ kiến thức mới.",
  energetic:
    "Đọc bằng tiếng Việt tươi sáng, năng động, mạch lạc và gọn gàng như đang ôn nhanh trọng tâm bài học.",
};

const STYLE_SPEED_MULT: Record<ClientVoiceStyle, number> = {
  adam: 0.94,
  natural: 0.97,
  clear: 0.86,
  energetic: 1.06,
};

function elevenLabsVoiceSettings(style: ClientVoiceStyle) {
  switch (style) {
    case "adam":
      return { stability: 0.58, similarity_boost: 0.82, style: 0.0, use_speaker_boost: true };
    case "clear":
      return { stability: 0.72, similarity_boost: 0.8, style: 0.0, use_speaker_boost: true };
    case "energetic":
      return { stability: 0.46, similarity_boost: 0.78, style: 0.08, use_speaker_boost: true };
    case "natural":
    default:
      return { stability: 0.54, similarity_boost: 0.8, style: 0.0, use_speaker_boost: true };
  }
}

/** Gọi nhà cung cấp đã chọn cho một đoạn văn bản ngắn, trả về audio MP3. */
async function fetchProviderChunk({
  text,
  voice,
  lang,
  config,
  style = "adam",
  rate = 1,
}: SynthRequest): Promise<ArrayBuffer> {
  const provider = config.provider;
  if (provider === "auto") throw new Error("Chưa chọn nhà cung cấp giọng nói");
  const defaults = VOICE_DEFAULTS[provider];
  const defaultVoice = voice === "co" ? defaults.co : defaults.thay;
  const voiceName = (voice === "co" ? config.voiceCo : config.voiceThay) || defaultVoice;
  const model = config.model || defaults.model;
  const effectiveSpeed = Math.min(1.45, Math.max(0.65, rate * STYLE_SPEED_MULT[style]));

  if (provider === "openai") {
    const res = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        voice: voiceName,
        input: text,
        response_format: "mp3",
        speed: Math.round(effectiveSpeed * 100) / 100,
        ...(model.startsWith("gpt-4o")
          ? {
              instructions: STYLE_INSTRUCTIONS[style],
            }
          : {}),
      }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!res.ok) throw new Error(`OpenAI TTS HTTP ${res.status}`);
    return res.arrayBuffer();
  }

  if (provider === "elevenlabs") {
    const res = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceName)}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": config.apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          model_id: model,
          voice_settings: elevenLabsVoiceSettings(style),
        }),
        signal: AbortSignal.timeout(25_000),
      },
    );
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(elevenLabsErrorMessage(res.status, body));
    }
    return res.arrayBuffer();
  }

  if (provider === "gcloud") {
    const languageCode = lang === "en" ? "en-US" : "vi-VN";
    const autoName =
      lang === "en"
        ? voice === "co"
          ? "en-US-Neural2-F"
          : "en-US-Neural2-D"
        : defaultVoice;
    const res = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": config.apiKey,
      },
      body: JSON.stringify({
        input: { text },
        voice: { languageCode, name: (voice === "co" ? config.voiceCo : config.voiceThay) || autoName },
        audioConfig: { audioEncoding: "MP3", speakingRate: Math.round(effectiveSpeed * 100) / 100 },
      }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!res.ok) throw new Error(`Google Cloud TTS HTTP ${res.status}`);
    const data = (await res.json()) as { audioContent?: string };
    if (!data.audioContent) throw new Error("Google Cloud TTS không trả về audio");
    return base64ToArrayBuffer(data.audioContent);
  }

  // Azure Speech
  const region = (config.region || defaults.region || "southeastasia").replace(/[^a-z0-9-]/gi, "");
  const langTag = lang === "en" ? "en-US" : "vi-VN";
  const autoName =
    lang === "en"
      ? voice === "co"
        ? "en-US-JennyNeural"
        : "en-US-GuyNeural"
      : defaultVoice;
  const name = (voice === "co" ? config.voiceCo : config.voiceThay) || autoName;
  const prosodyPct = Math.round((effectiveSpeed - 1) * 100);
  const prosodyRate = `${prosodyPct >= 0 ? "+" : ""}${prosodyPct}%`;
  const voiceLocaleMatch = /^([a-z]{2,3}-[A-Z]{2})\b/.exec(name);
  const speakLang = voiceLocaleMatch ? voiceLocaleMatch[1] : langTag;
  const prosodyBody = `<prosody rate="${prosodyRate}">${escapeXml(text)}</prosody>`;
  const innerBody =
    speakLang.toLowerCase() !== langTag.toLowerCase()
      ? `<lang xml:lang="${langTag}">${prosodyBody}</lang>`
      : prosodyBody;
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${speakLang}"><voice name="${escapeXml(name)}">${innerBody}</voice></speak>`;
  const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": config.apiKey,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": "audio-24khz-96kbitrate-mono-mp3",
    },
    body: ssml,
    signal: AbortSignal.timeout(25_000),
  });
  if (!res.ok) throw new Error(`Azure TTS HTTP ${res.status}`);
  return res.arrayBuffer();
}

interface ElevenLabsVoiceSummary {
  voice_id?: unknown;
  name?: unknown;
  sharing?: { original_voice_id?: unknown } | null;
}

function elevenLabsErrorMessage(status: number, body: string): string {
  let detail: unknown;
  try {
    detail = (JSON.parse(body) as { detail?: unknown }).detail;
  } catch {
    detail = null;
  }
  const info = detail && typeof detail === "object" ? (detail as Record<string, unknown>) : null;
  const code = typeof info?.status === "string" ? info.status : "";
  const errorCode = typeof info?.code === "string" ? info.code : "";
  const errorType = typeof info?.type === "string" ? info.type : "";
  const apiMessage =
    typeof info?.message === "string" ? info.message : typeof detail === "string" ? detail : "";

  if (code === "api_key_id_used_as_api_key" || /API key ID used as API key/i.test(apiMessage)) {
    return "Khoá thầy nhập là Key ID của ElevenLabs nên không gọi API được. Thầy tạo khoá API mới (bắt đầu bằng sk_...) rồi dán lại nhé.";
  }
  const missingPermission = /missing the permission ([a-z0-9_]+)/i.exec(apiMessage)?.[1];
  if (code === "missing_permissions" || missingPermission) {
    if (missingPermission === "voices_write" || !missingPermission) {
      return "Khoá ElevenLabs hợp lệ nhưng chưa có quyền thêm giọng (voices_write). Thầy vào API Keys → sửa khoá → bật quyền Voices (Read & Write) rồi thử lại nhé. Lưu ý: gói Free vẫn cần nâng cấp lên gói trả phí (Starter trở lên) để dùng giọng thư viện qua API.";
    }
    return `Khoá ElevenLabs hợp lệ nhưng còn thiếu quyền ${missingPermission}. Thầy vào API Keys bật thêm quyền này rồi thử lại nhé.`;
  }
  if (
    errorCode === "paid_plan_required" ||
    code === "paid_plan_required" ||
    /Free users cannot use library voices/i.test(apiMessage)
  ) {
    return "Gói Free ElevenLabs chưa dùng được giọng thư viện (Minh Sơn / Oanh) qua API. Thầy bấm chọn cặp “Adam + Sarah (hỗ trợ gói Free)” trong bảng giọng nói bên dưới, hoặc nâng cấp lên Starter trở lên nhé.";
  }
  if (
    status === 401 ||
    status === 403 ||
    errorType === "authentication_error" ||
    errorCode === "invalid_api_key"
  ) {
    return "ElevenLabs không nhận khoá API này. Khoá hợp lệ bắt đầu bằng sk_... và còn hiệu lực — thầy kiểm tra lại giúp em nhé.";
  }
  if (status === 402 || /quota|insufficient|credit/i.test(`${code} ${apiMessage}`)) {
    return `Tài khoản ElevenLabs chưa đủ credit hoặc hạn mức (${apiMessage || code || `HTTP ${status}`}).`;
  }
  if (/voice_limit|voice limit|maximum number of voices|too many voices/i.test(`${errorCode} ${apiMessage}`)) {
    return "Tài khoản ElevenLabs đã đầy chỗ giọng. Thầy xoá bớt một giọng trong My Voices hoặc nâng gói rồi thử lại nhé.";
  }
  if (apiMessage) {
    return `ElevenLabs báo lỗi: ${apiMessage.slice(0, 180)}`;
  }
  return `ElevenLabs tạm thời chưa phản hồi (HTTP ${status}). Thầy thử lại sau ít phút nhé.`;
}

function findPresetVoice(
  voices: ElevenLabsVoiceSummary[],
  preset: ElevenLabsVietnamesePreset,
): string | null {
  const re = preset.namePattern ? new RegExp(preset.namePattern, "iu") : null;
  const match = voices.find((voice) => {
    if (!voice || typeof voice.voice_id !== "string") return false;
    if (voice.voice_id === preset.voiceId) return true;
    if (voice.name === preset.addName) return true;
    const original = voice.sharing?.original_voice_id;
    if (typeof original === "string" && original === preset.voiceId) return true;
    if (re && typeof voice.name === "string" && re.test(voice.name)) return true;
    return false;
  });
  return typeof match?.voice_id === "string" ? match.voice_id : null;
}

interface SharedVoiceCandidate {
  voice_id?: unknown;
  public_owner_id?: unknown;
  name?: unknown;
}

async function resolveSharedVoiceOwner(
  apiKey: string,
  preset: ElevenLabsVietnamesePreset,
): Promise<{ ownerId: string; voiceId: string } | null> {
  if (preset.ownerId) {
    return { ownerId: preset.ownerId, voiceId: preset.voiceId };
  }
  const url = new URL("https://api.elevenlabs.io/v1/shared-voices");
  url.searchParams.set("page_size", "30");
  url.searchParams.set("search", preset.searchQuery || preset.voiceLabel);
  const res = await fetch(url.toString(), {
    headers: { accept: "application/json", "xi-api-key": apiKey },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { voices?: SharedVoiceCandidate[] };
  const list = Array.isArray(data.voices) ? data.voices : [];
  const exact = list.find(
    (v) =>
      v &&
      v.voice_id === preset.voiceId &&
      typeof v.public_owner_id === "string" &&
      v.public_owner_id.length > 0,
  );
  if (exact && typeof exact.public_owner_id === "string") {
    return { ownerId: exact.public_owner_id, voiceId: preset.voiceId };
  }
  const re = preset.namePattern ? new RegExp(preset.namePattern, "iu") : null;
  const byName = list.find(
    (v) =>
      v &&
      typeof v.voice_id === "string" &&
      typeof v.public_owner_id === "string" &&
      v.public_owner_id.length > 0 &&
      re &&
      typeof v.name === "string" &&
      re.test(v.name),
  );
  if (byName && typeof byName.public_owner_id === "string" && typeof byName.voice_id === "string") {
    return { ownerId: byName.public_owner_id, voiceId: byName.voice_id };
  }
  return null;
}

async function listElevenLabsAccountVoices(apiKey: string): Promise<ElevenLabsVoiceSummary[]> {
  const all: ElevenLabsVoiceSummary[] = [];
  let nextToken: string | null = null;
  for (let page = 0; page < 5; page += 1) {
    const url = new URL("https://api.elevenlabs.io/v2/voices");
    url.searchParams.set("page_size", "100");
    if (nextToken) url.searchParams.set("next_page_token", nextToken);
    const res = await fetch(url.toString(), {
      headers: { accept: "application/json", "xi-api-key": apiKey },
      signal: AbortSignal.timeout(25_000),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(elevenLabsErrorMessage(res.status, body));
    }
    const data = (await res.json()) as {
      voices?: ElevenLabsVoiceSummary[];
      has_more?: boolean;
      next_page_token?: string | null;
    };
    if (Array.isArray(data.voices)) all.push(...data.voices);
    nextToken = typeof data.next_page_token === "string" ? data.next_page_token : null;
    if (!data.has_more || !nextToken) break;
  }
  return all;
}

async function addVietnamesePresetToAccount(
  apiKey: string,
  preset: ElevenLabsVietnamesePreset,
): Promise<string> {
  const resolved = await resolveSharedVoiceOwner(apiKey, preset);
  if (!resolved) {
    // Nếu khoá chưa bật quyền tìm Voice Library, dùng trực tiếp voiceId của Minh Sơn / Oanh.
    return preset.voiceId;
  }
  const res = await fetch(
    `https://api.elevenlabs.io/v1/voices/add/${encodeURIComponent(resolved.ownerId)}/${encodeURIComponent(resolved.voiceId)}`,
    {
      method: "POST",
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        "xi-api-key": apiKey,
      },
      body: JSON.stringify({ new_name: preset.addName }),
      signal: AbortSignal.timeout(25_000),
    },
  );
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(elevenLabsErrorMessage(res.status, body));
  }
  const data = (await res.json()) as { voice_id?: unknown };
  if (typeof data.voice_id !== "string" || !data.voice_id) {
    return resolved.voiceId;
  }
  return data.voice_id;
}

export interface InstalledVietnameseVoices {
  thay: string;
  co: string;
  /** true nếu giọng vừa được thêm mới vào tài khoản ElevenLabs. */
  added: { thay: boolean; co: boolean };
}

/**
 * Cài hai giọng Việt tự nhiên vào tài khoản ElevenLabs của người học rồi trả về
 * voice ID dùng được cho TTS. Nếu giọng đã có sẵn trong tài khoản thì dùng lại,
 * không thêm trùng.
 */
export async function installVietnameseElevenLabsVoices(
  apiKey: string,
): Promise<InstalledVietnameseVoices> {
  const key = apiKey.trim();
  if (!key) throw new Error("Em dán khoá API ElevenLabs (bắt đầu bằng sk_...) trước nhé.");

  let voices: ElevenLabsVoiceSummary[];
  try {
    voices = await listElevenLabsAccountVoices(key);
  } catch (err) {
    if (err instanceof Error && /^(Khoá|Tài khoản|ElevenLabs)/.test(err.message)) throw err;
    throw new Error("Không kết nối được tới ElevenLabs. Thầy kiểm tra mạng rồi thử lại nhé.");
  }

  const result: InstalledVietnameseVoices = {
    thay: "",
    co: "",
    added: { thay: false, co: false },
  };
  for (const role of ["thay", "co"] as const) {
    const preset = ELEVENLABS_VI_PRESETS[role];
    const existing = findPresetVoice(voices, preset);
    if (existing) {
      result[role] = existing;
      continue;
    }
    try {
      result[role] = await addVietnamesePresetToAccount(key, preset);
      result.added[role] = true;
    } catch (err) {
      if (err instanceof Error && /^(Khoá|Tài khoản|ElevenLabs)/.test(err.message)) throw err;
      throw new Error(
        `Chưa thêm được giọng ${preset.teacher} vào ElevenLabs. Thầy kiểm tra mạng rồi thử lại nhé.`,
      );
    }
  }
  return result;
}

function chunkLimit(provider: Exclude<ClientVoiceProvider, "auto">): number {
  switch (provider) {
    case "openai":
      return 900;
    case "elevenlabs":
      return 1200;
    case "gcloud":
    case "azure":
    default:
      return 1200;
  }
}

export interface ClientSpeechResult {
  urls: string[];
  provider: ClientVoiceProvider;
  revoke: () => void;
}

/**
 * Tổng hợp giọng bằng khoá cá nhân ngay trong trình duyệt. Văn bản dài được chia
 * đoạn nhỏ rồi phát nối tiếp; trả về các blob URL và hàm revoke để giải phóng.
 */
export async function synthesizeClientSpeech(
  text: string,
  voice: "thay" | "co",
  lang: "vi" | "en",
  config: VoiceConfig,
  split: (text: string, max: number) => string[],
  options?: { style?: ClientVoiceStyle; rate?: number },
): Promise<ClientSpeechResult> {
  if (!isVoiceConfigActive(config)) throw new Error("Chưa cấu hình giọng nói nâng cao");
  const provider = config.provider as Exclude<ClientVoiceProvider, "auto">;
  const chunks = split(text, chunkLimit(provider));
  if (chunks.length === 0) throw new Error("Văn bản rỗng");

  const buffers = await Promise.all(
    chunks.map((chunk) =>
      fetchProviderChunk({
        text: chunk,
        voice,
        lang,
        config,
        style: options?.style,
        rate: options?.rate,
      }),
    ),
  );

  const urls: string[] = [];
  for (const buffer of buffers) {
    if (buffer.byteLength < 256) throw new Error("Audio trả về không hợp lệ");
    urls.push(URL.createObjectURL(new Blob([buffer], { type: "audio/mpeg" })));
  }
  const revoke = () => {
    for (const url of urls) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        /* bỏ qua */
      }
    }
  };
  return { urls, provider, revoke };
}
