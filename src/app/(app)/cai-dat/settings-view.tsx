"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Backpack,
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  GraduationCap,
  Info,
  Loader2,
  Monitor,
  Moon,
  Palette,
  Play,
  RotateCcw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  Sun,
  Target,
  Trash2,
  TriangleAlert,
  UserRound,
  Volume2,
  Waves,
} from "lucide-react";
import { Modal } from "@/components/modal";
import { Teacher, teacherRole, type TeacherVariant } from "@/components/teacher";
import { useToast } from "@/components/toast";
import {
  apiGet,
  apiSend,
  errorMessage,
  getPreferredRate,
  getPreferredVoice,
  getPreferredVoiceStyle,
  setPreferredRate,
  setPreferredVoice,
  setPreferredVoiceStyle,
  subscribePrefs,
  VOICE_STYLES,
  type PreferredVoice,
  type VoiceStyle,
} from "@/lib/client";
import {
  LEVEL_COOKIE,
  LEARNER_TYPE_LABELS,
  PUPIL_GRADES,
  STUDENT_YEARS,
} from "@/lib/constants";
import { readThemeChoice, saveThemeChoice, subscribeTheme, type ThemeChoice } from "@/lib/theme";
import {
  clearNeuralTtsCache,
  NEURAL_APPROX_MB,
  neuralStatusLabel,
  prepareNeuralTts,
  refreshNeuralCacheStatus,
  retryNeuralTts,
} from "@/lib/local-tts";
import { useNeuralTtsStatus } from "@/lib/local-tts/use-neural-tts";
import { resolveSpeech } from "@/lib/tts-url";
import {
  AZURE_ADAM_MULTILINGUAL,
  clearVoiceConfig,
  DEFAULT_VOICE_CONFIG,
  ELEVENLABS_ADAM_VOICE_ID,
  ELEVENLABS_MINH_SON_VOICE_ID,
  ELEVENLABS_OANH_VOICE_ID,
  ELEVENLABS_SARAH_VOICE_ID,
  ELEVENLABS_VI_MODEL,
  ELEVENLABS_VI_PRESETS,
  ELEVENLABS_VOICE_TABLE,
  installVietnameseElevenLabsVoices,
  isVoiceConfigActive,
  readVoiceConfig,
  saveVoiceConfig,
  VOICE_DEFAULTS,
  type ClientVoiceProvider,
  type VoiceConfig,
} from "@/lib/voice-client";
import type { LearnerType, UserPublic } from "@/lib/types";
import { cn } from "@/lib/utils";

const VOICE_PROVIDER_OPTIONS: { value: ClientVoiceProvider; label: string; hint: string }[] = [
  {
    value: "auto",
    label: "Mặc định",
    hint: "EduFlow Neural trên thiết bị — âm sắc tự nhiên (không cần khoá)",
  },
  {
    value: "elevenlabs",
    label: "ElevenLabs",
    hint: "Giọng Minh Sơn (Thầy Minh) · Oanh (Cô My) & Adam / Sarah",
  },
  { value: "openai", label: "OpenAI", hint: "gpt-4o-mini-tts (onyx) — trầm ấm, giàu cảm xúc" },
  {
    value: "azure",
    label: "Azure Speech",
    hint: "Adam Multilingual & NamMinh / HoaiMy — tự nhiên",
  },
  { value: "gcloud", label: "Google Cloud", hint: "vi-VN-Neural2 — giọng miền Bắc rõ ràng" },
];

const RATES = [0.8, 1, 1.15, 1.3];
const GOALS = [1, 2, 3, 4, 5, 6];

const GOAL_HINTS: Record<number, string> = {
  1: "Thong thả — một bài mỗi ngày, đều như vắt chanh.",
  2: "Vừa sức — hai bài mỗi ngày, khoảng 10–15 phút.",
  3: "Nghiêm túc — ba bài mỗi ngày, tiến bộ rõ rệt.",
  4: "Chăm chỉ — bốn bài mỗi ngày, rất đáng khen!",
  5: "Rất chăm — năm bài mỗi ngày, nhớ giữ sức nhé.",
  6: "Bứt phá — sáu bài mỗi ngày, giáo viên sẽ theo sát em.",
};

const THEME_OPTIONS: { value: ThemeChoice; label: string; hint: string; icon: typeof Sun }[] = [
  { value: "light", label: "Sáng", hint: "Trang giấy ấm", icon: Sun },
  { value: "dark", label: "Tối", hint: "Dịu mắt buổi đêm", icon: Moon },
  { value: "system", label: "Theo máy", hint: "Tự đổi sáng/tối", icon: Monitor },
];

const PREVIEW_TEXT =
  "Chào em, mình cùng bắt đầu bài học hôm nay nhé. Học kỹ từng ý nhỏ, hiểu sâu cả bài lớn.";

const getServerVoice = (): PreferredVoice => "thay";
const getServerVoiceStyle = (): VoiceStyle => "adam";
const getServerRate = (): number => 1;
const getServerTheme = (): ThemeChoice => "light";

function rateLabel(r: number): string {
  return `${String(r).replace(".", ",")}×`;
}

function profileSubtitle(user: Pick<UserPublic, "learnerType" | "grade" | "major">): string {
  if (user.learnerType === "student") {
    return user.major ? `${user.grade} • ${user.major}` : user.grade;
  }
  return user.grade;
}

function withVietnameseVoices(
  config: VoiceConfig,
  installed: { thay: string; co: string },
  replaceAll: boolean,
): VoiceConfig {
  const model = config.model.trim();
  return {
    ...config,
    provider: "elevenlabs",
    apiKey: config.apiKey.trim(),
    model: !model || model === "eleven_multilingual_v2" ? ELEVENLABS_VI_MODEL : model,
    voiceThay: replaceAll || !config.voiceThay.trim() ? installed.thay : config.voiceThay.trim(),
    voiceCo: replaceAll || !config.voiceCo.trim() ? installed.co : config.voiceCo.trim(),
  };
}

function clearLevelCookie(): void {
  document.cookie = `${LEVEL_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

/** Trang cài đặt: hồ sơ, mục tiêu ngày, giọng đọc, giao diện và vùng bắt đầu lại. */
export function SettingsView({ user }: { user: UserPublic }) {
  const router = useRouter();
  const { toast } = useToast();

  /* ───────── Hồ sơ ───────── */
  const [name, setName] = useState(user.name);
  const [learnerType, setLearnerType] = useState<LearnerType>(user.learnerType);
  const [grade, setGrade] = useState(user.grade);
  const [major, setMajor] = useState(user.major);
  const [dailyGoal, setDailyGoal] = useState(user.dailyGoal || 2);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    JSON.stringify({
      name: user.name,
      learnerType: user.learnerType,
      grade: user.grade,
      major: user.major,
      dailyGoal: user.dailyGoal || 2,
    }),
  );

  /* ───────── Giọng đọc (đọc từ localStorage, an toàn khi hydration) ───────── */
  const voice = useSyncExternalStore<PreferredVoice>(
    subscribePrefs,
    getPreferredVoice,
    getServerVoice,
  );
  const voiceStyle = useSyncExternalStore<VoiceStyle>(
    subscribePrefs,
    getPreferredVoiceStyle,
    getServerVoiceStyle,
  );
  const rate = useSyncExternalStore<number>(subscribePrefs, getPreferredRate, getServerRate);
  const teacherVariant: TeacherVariant = voice === "co" ? "co" : "thay";
  const teacher = teacherRole(teacherVariant);
  const [previewing, setPreviewing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const previewRef = useRef<HTMLAudioElement | null>(null);
  const previewRevokeRef = useRef<() => void>(() => {});
  const previewTokenRef = useRef(0);

  /* ───────── Giọng AI nâng cao (khoá lưu cục bộ trên thiết bị) ───────── */
  const [voiceCfgState, setVoiceCfgState] = useState<{
    cfg: VoiceConfig;
    loaded: boolean;
  }>({ cfg: DEFAULT_VOICE_CONFIG, loaded: false });
  const [voiceBusy, setVoiceBusy] = useState(false);
  const voiceCfg = voiceCfgState.cfg;
  const voiceCfgLoaded = voiceCfgState.loaded;
  useEffect(() => {
    const id = window.setTimeout(() => {
      setVoiceCfgState({ cfg: readVoiceConfig(), loaded: true });
    }, 0);
    void refreshNeuralCacheStatus();
    return () => window.clearTimeout(id);
  }, []);
  const setVoiceCfg = useCallback(
    (updater: VoiceConfig | ((prev: VoiceConfig) => VoiceConfig)) => {
      setVoiceCfgState((prev) => ({
        cfg:
          typeof updater === "function"
            ? (updater as (prev: VoiceConfig) => VoiceConfig)(prev.cfg)
            : updater,
        loaded: true,
      }));
    },
    [],
  );
  const voiceAiActive = isVoiceConfigActive(voiceCfg);
  const voiceDefaults =
    voiceCfg.provider === "auto" ? null : VOICE_DEFAULTS[voiceCfg.provider];

  function updateVoiceCfg(patch: Partial<VoiceConfig>) {
    setVoiceCfg((prev) => ({ ...prev, ...patch }));
  }

  async function handleSaveVoiceCfg() {
    if (voiceBusy) return;
    if (voiceCfg.provider === "auto") {
      clearVoiceConfig();
      setVoiceCfg(DEFAULT_VOICE_CONFIG);
      toast("Đã chuyển về giọng đọc mặc định.", "info");
      return;
    }
    const apiKey = voiceCfg.apiKey.trim();
    if (!apiKey) {
      toast("Em cần nhập khoá API của nhà cung cấp giọng đọc trước khi lưu nhé.", "error");
      return;
    }

    const next: VoiceConfig = {
      ...voiceCfg,
      apiKey,
      region: voiceCfg.region.trim(),
      model:
        voiceCfg.provider === "elevenlabs"
          ? voiceCfg.model.trim() || ELEVENLABS_VI_MODEL
          : voiceCfg.model.trim(),
      voiceThay:
        voiceCfg.provider === "elevenlabs"
          ? voiceCfg.voiceThay.trim() || ELEVENLABS_MINH_SON_VOICE_ID
          : voiceCfg.voiceThay.trim(),
      voiceCo:
        voiceCfg.provider === "elevenlabs"
          ? voiceCfg.voiceCo.trim() || ELEVENLABS_OANH_VOICE_ID
          : voiceCfg.voiceCo.trim(),
    };

    setVoiceCfg(next);
    saveVoiceConfig(next);
    toast(
      next.provider === "elevenlabs" &&
        next.voiceThay === ELEVENLABS_MINH_SON_VOICE_ID &&
        next.voiceCo === ELEVENLABS_OANH_VOICE_ID
        ? "Đã lưu giọng Minh Sơn (Thầy Minh) và Oanh (Cô My) trên ElevenLabs. Em bấm “Nghe thử giọng đọc” nhé!"
        : `Đã lưu giọng ${voiceDefaults?.label ?? "AI"}. Em bấm “Nghe thử giọng đọc” để cảm nhận nhé.`,
      "success",
    );
  }

  async function handleInstallVietnameseVoices() {
    if (voiceBusy) return;
    const apiKey = voiceCfg.apiKey.trim();
    if (!apiKey) {
      toast("Em dán khoá API ElevenLabs (bắt đầu bằng sk_...) trước khi cài nhé.", "error");
      return;
    }
    setPreviewError(null);
    stopPreview();
    setVoiceBusy(true);
    try {
      const installed = await installVietnameseElevenLabsVoices(apiKey);
      const next = withVietnameseVoices({ ...voiceCfg, apiKey }, installed, true);
      setVoiceCfg(next);
      saveVoiceConfig(next);
      toast(
        `Đã cài giọng Việt ElevenLabs (${ELEVENLABS_VI_PRESETS.thay.teacher} · ${ELEVENLABS_VI_PRESETS.co.teacher}) và lưu cấu hình. Em bấm “Nghe thử giọng đọc” nhé.`,
        "success",
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Chưa cài được giọng Việt ElevenLabs.";
      setPreviewError(msg);
      toast(msg, "error");
    } finally {
      setVoiceBusy(false);
    }
  }

  function handleUseElevenLabsAdam() {
    if (voiceBusy) return;
    const apiKey = voiceCfg.apiKey.trim();
    if (!apiKey) {
      toast("Em dán khoá API ElevenLabs (bắt đầu bằng sk_...) trước khi lưu nhé.", "error");
      return;
    }
    stopPreview();
    const next: VoiceConfig = {
      provider: "elevenlabs",
      apiKey,
      region: "",
      model: ELEVENLABS_VI_MODEL,
      voiceThay: ELEVENLABS_ADAM_VOICE_ID,
      voiceCo: ELEVENLABS_SARAH_VOICE_ID,
    };
    setVoiceCfg(next);
    saveVoiceConfig(next);
    setPreferredVoice("thay");
    setPreferredVoiceStyle("adam");
    setPreviewError(null);
    toast(
      "Đã chọn giọng Adam trầm ấm (ElevenLabs · hỗ trợ cả gói Free). Em bấm “Nghe thử giọng đọc” nhé!",
      "success",
    );
  }

  function handleClearVoiceCfg() {
    clearVoiceConfig();
    setVoiceCfg(DEFAULT_VOICE_CONFIG);
    setPreviewError(null);
    toast("Đã xoá cấu hình giọng nâng cao khỏi thiết bị này.", "info");
  }

  /* ───────── Giọng tự nhiên trên thiết bị (không cần khoá API) ───────── */
  const neuralStatus = useNeuralTtsStatus();
  const neuralBusy =
    neuralStatus.phase === "downloading" ||
    neuralStatus.phase === "unpacking" ||
    neuralStatus.phase === "starting";

  function handlePrepareNeural() {
    setPreviewError(null);
    if (neuralStatus.phase === "error") void retryNeuralTts().catch(() => {});
    else void prepareNeuralTts().catch(() => {});
  }

  async function handleClearNeuralCache() {
    stopPreview();
    await clearNeuralTtsCache();
    setPreviewError(null);
    toast(
      "Đã xoá giọng đọc tự nhiên đã lưu trên thiết bị. Lần nghe tới EduFlow sẽ tải lại một lần.",
      "info",
    );
  }

  /* ───────── Giao diện ───────── */
  const theme = useSyncExternalStore<ThemeChoice>(subscribeTheme, readThemeChoice, getServerTheme);

  /* ───────── Xoá hồ sơ ───────── */
  const [resetOpen, setResetOpen] = useState(false);
  const [resetAck, setResetAck] = useState(false);
  const [resetting, setResetting] = useState(false);

  const stopPreview = useCallback(() => {
    previewTokenRef.current += 1;
    const revoke = previewRevokeRef.current;
    previewRevokeRef.current = () => {};
    try {
      revoke();
    } catch {
      /* bỏ qua */
    }
    const audio = previewRef.current;
    previewRef.current = null;
    if (audio) {
      try {
        audio.pause();
        audio.src = "";
      } catch {
        /* bỏ qua */
      }
    }
    setPreviewing(false);
  }, []);

  useEffect(() => {
    return () => {
      previewTokenRef.current += 1;
      const revoke = previewRevokeRef.current;
      previewRevokeRef.current = () => {};
      try {
        revoke();
      } catch {
        /* bỏ qua */
      }
      const audio = previewRef.current;
      previewRef.current = null;
      if (audio) {
        try {
          audio.pause();
        } catch {
          /* bỏ qua */
        }
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          /* bỏ qua */
        }
      }
    };
  }, []);

  const snapshot = JSON.stringify({ name, learnerType, grade, major, dailyGoal });
  const profileDirty = snapshot !== savedSnapshot;

  function chooseType(type: LearnerType) {
    if (type === learnerType) return;
    setLearnerType(type);
    setProfileError(null);
    if (type === "pupil") {
      setGrade((PUPIL_GRADES as readonly string[]).includes(grade) ? grade : "Lớp 10");
      setMajor("");
    } else {
      setGrade((STUDENT_YEARS as readonly string[]).includes(grade) ? grade : "Năm 1");
    }
  }

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    if (savingProfile) return;
    setProfileError(null);

    const cleanName = name.replace(/\s+/g, " ").trim();
    if (cleanName.length < 2) {
      setProfileError("Họ tên cần ít nhất 2 ký tự em nhé.");
      return;
    }
    if (learnerType === "student" && major.trim().length < 2) {
      setProfileError(`Em nhập giúp ${teacher.roleLower} ngành học của mình nhé (ít nhất 2 ký tự).`);
      return;
    }

    const payload = {
      name: cleanName,
      learnerType,
      grade,
      major: learnerType === "student" ? major.replace(/\s+/g, " ").trim() : "",
      dailyGoal,
    };

    setSavingProfile(true);
    try {
      const res = await apiSend<{ user: UserPublic }>("/api/profile", "PATCH", payload);
      const next = res.user;
      setName(next.name);
      setLearnerType(next.learnerType);
      setGrade(next.grade);
      setMajor(next.major);
      setDailyGoal(next.dailyGoal || 2);
      setSavedSnapshot(
        JSON.stringify({
          name: next.name,
          learnerType: next.learnerType,
          grade: next.grade,
          major: next.major,
          dailyGoal: next.dailyGoal || 2,
        }),
      );
      toast(`${teacher.role} đã lưu thay đổi hồ sơ của em.`, "success");
      router.refresh();
    } catch (err) {
      const msg = errorMessage(err);
      setProfileError(msg);
      toast(msg, "error");
    } finally {
      setSavingProfile(false);
    }
  }

  function chooseVoice(next: PreferredVoice) {
    if (next === voice) return;
    stopPreview();
    setPreviewError(null);
    setPreferredVoice(next);
  }

  function chooseVoiceStyle(next: VoiceStyle) {
    if (next === voiceStyle) return;
    stopPreview();
    setPreviewError(null);
    setPreferredVoiceStyle(next);
  }

  function chooseRate(next: number) {
    if (next === rate) return;
    stopPreview();
    setPreviewError(null);
    setPreferredRate(next);
  }

  async function handleExportData() {
    if (exporting) return;
    setExporting(true);
    try {
      const [docsRes, notesRes, statsRes, reviewsRes] = await Promise.all([
        apiGet<{ documents: unknown[] }>("/api/documents"),
        apiGet<{ notes: unknown[] }>("/api/notes").catch(() => ({ notes: [] })),
        apiGet<unknown>("/api/stats").catch(() => null),
        apiGet<unknown>("/api/reviews/today").catch(() => null),
      ]);
      const payload = {
        exportedAt: new Date().toISOString(),
        app: "EduFlow",
        profile: {
          name: user.name,
          learnerType: user.learnerType,
          grade: user.grade,
          major: user.major,
          dailyGoal: user.dailyGoal,
        },
        preferences: {
          voice,
          voiceStyle,
          rate,
          theme,
        },
        documents: docsRes.documents,
        notes: notesRes.notes,
        stats: statsRes,
        reviews: reviewsRes,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `eduflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast("Đã tải tệp sao lưu dữ liệu học tập (.json).", "success");
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setExporting(false);
    }
  }

  async function handlePreview() {
    if (previewing) {
      stopPreview();
      return;
    }
    setPreviewError(null);
    stopPreview();
    const token = previewTokenRef.current;
    setPreviewing(true);
    try {
      const speech = await resolveSpeech(PREVIEW_TEXT, voice, "vi", {
        style: voiceStyle,
        rate,
      });
      if (token !== previewTokenRef.current) {
        speech.revoke();
        return;
      }
      if (speech.urls.length === 0) {
        speech.revoke();
        setPreviewing(false);
        setPreviewError(`Chưa lấy được giọng đọc để nghe thử. Em thử lại giúp ${teacher.roleLower} nhé.`);
        return;
      }
      if (speech.fallbackReason) setPreviewError(speech.fallbackReason);
      previewRevokeRef.current = speech.revoke;
      const audio = new Audio(speech.urls[0]);
      previewRef.current = audio;
      audio.playbackRate = speech.bakedRate ? 1 : Math.min(2, Math.max(0.5, rate));
      audio.onended = () => {
        if (previewRef.current === audio) {
          previewRef.current = null;
          speech.revoke();
          previewRevokeRef.current = () => {};
          setPreviewing(false);
        }
      };
      audio.onerror = () => {
        if (previewRef.current === audio) {
          previewRef.current = null;
          speech.revoke();
          previewRevokeRef.current = () => {};
          setPreviewing(false);
          setPreviewError(
            `Chưa nghe thử được giọng đọc. Trong lớp học, ${teacher.roleLower} sẽ tự chuyển sang giọng tiếng Việt có sẵn trên trình duyệt của em.`,
          );
        }
      };
      await audio.play();
    } catch (err) {
      if (token !== previewTokenRef.current) return;
      if (previewRef.current) {
        stopPreview();
      }
      const message =
        err instanceof Error && err.name === "NotAllowedError"
          ? "Trình duyệt chưa cho phát âm thanh. Em thử bấm lại, hoặc kiểm tra loa của máy nhé."
          : voiceAiActive
            ? "Chưa phát được giọng đọc. Em kiểm tra khoá API / kết nối mạng rồi thử lại nhé."
            : "Chưa phát được giọng đọc. Em kiểm tra kết nối mạng rồi thử lại nhé.";
      setPreviewError(message);
    }
  }

  function chooseTheme(next: ThemeChoice) {
    saveThemeChoice(next);
  }

  function closeReset() {
    if (resetting) return;
    setResetOpen(false);
  }

  async function handleReset() {
    if (resetting || !resetAck) return;
    setResetting(true);
    try {
      await apiSend("/api/profile", "DELETE");
      stopPreview();
      try {
        window.localStorage.removeItem("husc-voice");
        window.localStorage.removeItem("husc-voice-style");
        window.localStorage.removeItem("husc-rate");
      } catch {
        /* bỏ qua */
      }
      clearLevelCookie();
      toast("Hồ sơ đã được xoá. Mình bắt đầu lại từ khảo sát ngắn nhé!", "info");
      router.replace("/bat-dau");
      router.refresh();
    } catch (err) {
      toast(errorMessage(err), "error");
      setResetting(false);
    }
  }

  const gradeOptions = learnerType === "pupil" ? PUPIL_GRADES : STUDENT_YEARS;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* ───────── Tiêu đề ───────── */}
      <header>
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-brand">
          <SlidersHorizontal className="size-3.5" aria-hidden />
          Góc của em
        </p>
        <h1 className="mt-1.5 font-serif text-[1.9rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[2.25rem]">
          Cài đặt
        </h1>
        <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed text-ink-2">
          Chỉnh hồ sơ, mục tiêu mỗi ngày, giọng {teacher.roleLower} đọc và giao diện sao cho hợp với
          em nhất. Mọi thay đổi được lưu ngay trên EduFlow của em.
        </p>
      </header>

      {/* ───────── Tóm tắt hồ sơ ───────── */}
      <section className="glass-card flex flex-col gap-4 rounded-[24px] p-4.5 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent-soft font-serif text-base font-bold text-accent-ink">
            {learnerType === "student" ? (
              <GraduationCap className="size-5.5" aria-hidden />
            ) : (
              <Backpack className="size-5.5" aria-hidden />
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate font-serif text-lg font-semibold leading-snug text-ink">
              {user.name}
            </p>
            <p className="mt-0.5 truncate text-[13px] text-ink-2">
              {LEARNER_TYPE_LABELS[user.learnerType]} • {profileSubtitle(user)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
          <span className="rounded-full bg-brand-soft px-3 py-1.5 text-brand">
            Mục tiêu {user.dailyGoal || 2} bài/ngày
          </span>
        </div>
      </section>

      {/* ───────── 1. Hồ sơ học tập ───────── */}
      <form
        onSubmit={handleSaveProfile}
        noValidate
        className="glass-card rounded-[28px] p-5 sm:p-7"
      >
        <div className="flex items-start gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <UserRound className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-serif text-xl font-semibold tracking-[-0.01em] text-ink">
              Hồ sơ học tập
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-2">
              {teacher.role} dùng những thông tin này để gọi đúng tên em và chọn ví dụ vừa sức.
            </p>
          </div>
        </div>

        {profileError ? (
          <div
            role="alert"
            className="anim-fade-in mt-5 flex items-start gap-2.5 rounded-2xl border border-danger/30 bg-danger-soft px-3.5 py-3 text-sm font-medium text-danger"
          >
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span className="leading-relaxed">{profileError}</span>
          </div>
        ) : null}

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {/* Họ tên */}
          <div className="sm:col-span-2">
            <label htmlFor="settings-name" className="text-sm font-semibold text-ink">
              Họ và tên của em
            </label>
            <input
              id="settings-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={40}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setProfileError(null);
              }}
              placeholder="Ví dụ: Nguyễn Minh Anh"
              className="mt-2 h-12 w-full rounded-2xl border border-line bg-surface-2 px-4 text-[0.98rem] font-medium outline-none transition placeholder:font-normal focus:border-brand focus:bg-surface focus:ring-4 focus:ring-brand/12"
            />
          </div>

          {/* Loại người học */}
          <fieldset className="sm:col-span-2">
            <legend className="text-sm font-semibold text-ink">Em đang là…</legend>
            <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
              {(
                [
                  {
                    value: "pupil" as LearnerType,
                    label: "Học sinh",
                    hint: "THCS & THPT • Lớp 6 – 12",
                    icon: Backpack,
                  },
                  {
                    value: "student" as LearnerType,
                    label: "Sinh viên",
                    hint: "Cao đẳng & Đại học",
                    icon: GraduationCap,
                  },
                ] as const
              ).map((opt) => {
                const selected = learnerType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => chooseType(opt.value)}
                    aria-pressed={selected}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all duration-200",
                      selected
                        ? "border-brand bg-brand-soft shadow-[0_10px_24px_-16px_rgb(var(--shadow)/0.5)]"
                        : "border-line bg-surface-2 hover:border-line-strong hover:bg-surface",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-xl transition",
                        selected ? "bg-primary text-primary-ink" : "bg-surface text-brand",
                      )}
                    >
                      <opt.icon className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[0.95rem] font-semibold text-ink">
                        {opt.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">{opt.hint}</span>
                    </span>
                    <span
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition",
                        selected ? "border-brand bg-brand text-surface" : "border-line-strong",
                      )}
                      aria-hidden
                    >
                      {selected ? <Check className="size-3" strokeWidth={3.2} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Lớp / năm */}
          <div className={learnerType === "student" ? "" : "sm:col-span-2"}>
            <p className="text-sm font-semibold text-ink">
              {learnerType === "pupil" ? "Em đang học lớp mấy?" : "Em đang học năm thứ mấy?"}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {gradeOptions.map((g) => {
                const selected = grade === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setGrade(g);
                      setProfileError(null);
                    }}
                    aria-pressed={selected}
                    className={cn(
                      "h-10 rounded-full border px-4 text-sm font-semibold transition",
                      selected
                        ? "border-primary bg-primary text-primary-ink shadow-sm"
                        : "border-line bg-surface-2 text-ink-2 hover:border-line-strong hover:bg-surface",
                    )}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ngành */}
          {learnerType === "student" ? (
            <div>
              <label htmlFor="settings-major" className="text-sm font-semibold text-ink">
                Ngành học của em
              </label>
              <input
                id="settings-major"
                name="major"
                type="text"
                maxLength={60}
                value={major}
                onChange={(e) => {
                  setMajor(e.target.value);
                  setProfileError(null);
                }}
                placeholder="Ví dụ: Công nghệ thông tin"
                className="mt-2 h-12 w-full rounded-2xl border border-line bg-surface-2 px-4 text-[0.98rem] font-medium outline-none transition placeholder:font-normal focus:border-brand focus:bg-surface focus:ring-4 focus:ring-brand/12"
              />
            </div>
          ) : null}
        </div>

        {/* Mục tiêu mỗi ngày */}
        <div className="mt-6 rounded-2xl border border-line bg-surface-2/60 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
              <Target className="size-4.5" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">Mục tiêu mỗi ngày</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                Em muốn học bao nhiêu bài mỗi ngày? {teacher.role} sẽ nhắc nhẹ trên trang Tiến độ.
              </p>
            </div>
          </div>
          <div className="mt-3.5 flex flex-wrap gap-2" role="group" aria-label="Mục tiêu bài mỗi ngày">
            {GOALS.map((g) => {
              const selected = dailyGoal === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => setDailyGoal(g)}
                  aria-pressed={selected}
                  className={cn(
                    "h-11 min-w-[68px] rounded-xl border px-3 text-sm font-semibold transition",
                    selected
                      ? "border-primary bg-primary text-primary-ink shadow-sm"
                      : "border-line bg-surface text-ink-2 hover:border-line-strong hover:text-ink",
                  )}
                >
                  {g} bài
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 text-xs font-medium text-ink-2">
            {GOAL_HINTS[dailyGoal] ?? GOAL_HINTS[2]}
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted" aria-live="polite">
            {profileDirty ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-accent-hover">
                <span className="size-1.5 rounded-full bg-accent" aria-hidden />
                Em có thay đổi chưa lưu.
              </span>
            ) : (
              "Hồ sơ đã được lưu."
            )}
          </p>
          <button
            type="submit"
            disabled={savingProfile || !profileDirty}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-ink shadow-[0_12px_22px_-14px_rgba(9, 86, 158,0.9)] transition hover:bg-primary-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
          >
            {savingProfile ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Save className="size-4" aria-hidden />
            )}
            Lưu thay đổi
          </button>
        </div>
      </form>

      {/* ───────── 2. Giọng đọc & âm thanh ───────── */}
      <section className="glass-card rounded-[28px] p-5 sm:p-7">
        <div className="flex items-start gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <Volume2 className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-serif text-xl font-semibold tracking-[-0.01em] text-ink">
              Giọng đọc &amp; âm thanh
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-2">
              Chọn thầy Minh hoặc cô My — nhân vật trong lớp học, lời xưng hô và giọng đọc sẽ đổi
              theo. Tốc độ em chọn được áp dụng cho cả hai.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="space-y-5">
            <fieldset>
              <legend className="text-sm font-semibold text-ink">Giọng đọc mặc định</legend>
              <div className="mt-2.5 grid gap-2.5">
                {(
                  [
                    {
                      id: "thay" as PreferredVoice,
                      label: "Thầy Minh",
                      hint: "Nhân vật thầy giáo áo vest xanh — giọng trầm ấm, chậm rãi",
                    },
                    {
                      id: "co" as PreferredVoice,
                      label: "Cô My",
                      hint: "Nhân vật cô giáo áo vest hồng — giọng trong trẻo, nhẹ nhàng",
                    },
                  ] as const
                ).map((v) => {
                  const selected = voice === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => chooseVoice(v.id)}
                      aria-pressed={selected}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition",
                        selected
                          ? "border-brand bg-brand-soft"
                          : "border-line bg-surface-2 hover:border-line-strong hover:bg-surface",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition",
                          selected ? "border-brand bg-brand text-surface" : "border-line-strong",
                        )}
                        aria-hidden
                      >
                        {selected ? <Check className="size-3" strokeWidth={3.2} /> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-ink">{v.label}</span>
                        <span className="mt-0.5 block text-xs text-muted">{v.hint}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold text-ink">Phong cách giọng nói</legend>
              <div className="mt-2.5 grid gap-2">
                {VOICE_STYLES.map((st) => {
                  const selected = voiceStyle === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => chooseVoiceStyle(st.id)}
                      aria-pressed={selected}
                      className={cn(
                        "flex items-start gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition",
                        selected
                          ? "border-brand bg-brand-soft/80"
                          : "border-line bg-surface-2/80 hover:border-line-strong hover:bg-surface",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full border-2 transition",
                          selected ? "border-brand bg-brand text-surface" : "border-line-strong",
                        )}
                        aria-hidden
                      >
                        {selected ? <Check className="size-2.5" strokeWidth={3.4} /> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-ink">
                          {st.label}
                          {st.id === "adam" ? (
                            <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-brand">
                              Mặc định
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-0.5 block text-[11.5px] leading-relaxed text-muted">
                          {st.hint}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <div>
            <label htmlFor="settings-rate" className="text-sm font-semibold text-ink">
              Tốc độ đọc
            </label>
            <div className="relative mt-2.5">
              <select
                id="settings-rate"
                value={rate}
                onChange={(e) => chooseRate(Number(e.target.value))}
                className="h-12 w-full cursor-pointer appearance-none rounded-2xl border border-line bg-surface-2 pl-4 pr-10 text-[0.95rem] font-semibold text-ink outline-none transition hover:border-line-strong focus:border-brand focus:bg-surface focus:ring-4 focus:ring-brand/12"
              >
                {RATES.map((r) => (
                  <option key={r} value={r}>
                    {rateLabel(r)}
                    {r === 1 ? " — chuẩn" : r < 1 ? " — chậm rãi" : " — nhanh hơn"}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Em có thể đổi nhanh giáo viên và tốc độ đọc ngay trong lớp học mà không cần quay lại đây.
            </p>

            {/* Xem trước nhân vật sẽ dạy */}
            <div className="glass-chip mt-4 flex items-center gap-3 overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-brand-soft/80 to-surface-2 p-3">
              <div className="wall-surface flex h-[132px] w-[104px] shrink-0 items-end justify-center overflow-hidden rounded-xl border border-line/70 pt-2">
                <Teacher
                  key={teacherVariant}
                  variant={teacherVariant}
                  gesture={previewing ? "wave" : "rest"}
                  speaking={previewing}
                  title={teacher.title}
                  className="teacher-enter h-[112px] w-auto drop-shadow-[0_10px_10px_rgba(0,0,0,0.22)]"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                  Nhân vật đang chọn
                </p>
                <p className="mt-1 font-serif text-lg font-semibold leading-tight text-ink">
                  {teacher.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-2">
                  {teacherVariant === "co"
                    ? "Cô sẽ đứng lớp, đọc bài bằng giọng trong trẻo và xưng “cô” khi trò chuyện cùng em."
                    : "Thầy sẽ đứng lớp, đọc bài bằng giọng trầm ấm và xưng “thầy” khi trò chuyện cùng em."}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={() => void handlePreview()}
                className={cn(
                  "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition active:scale-[0.99]",
                  previewing
                    ? "border border-line bg-surface-2 text-ink"
                    : "border border-brand/40 bg-brand-soft text-brand hover:border-brand",
                )}
              >
                {previewing ? (
                  <>
                    <Square className="size-3.5" fill="currentColor" aria-hidden />
                    Dừng nghe thử
                  </>
                ) : (
                  <>
                    <Play className="size-4" fill="currentColor" aria-hidden />
                    Nghe thử giọng đọc
                  </>
                )}
              </button>
              <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
                <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                <span>
                  {previewing
                    ? neuralBusy
                      ? neuralStatusLabel(neuralStatus)
                      : `${teacher.role} đang đọc thử…`
                    : voiceAiActive
                      ? "Đang ưu tiên khoá AI nâng cao của em; nếu lỗi sẽ tự quay về giọng tự nhiên trên thiết bị."
                      : neuralStatus.phase === "idle" && neuralStatus.cached
                        ? "Giọng EduFlow Neural đã lưu trên thiết bị — miễn phí, không cần khoá API."
                        : "Dùng giọng EduFlow Neural ngay trên thiết bị — miễn phí, không cần khoá API. Lần đầu tải khoảng một lần rồi lưu lại."}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Giọng tự nhiên chạy trên thiết bị — không cần khoá API */}
        <div className="mt-6 rounded-2xl border border-brand/25 bg-gradient-to-br from-brand-soft/70 to-surface-2 p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand text-surface shadow-sm">
                <Waves className="size-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                  Giọng EduFlow Neural
                  <span className="rounded-full bg-surface/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-brand">
                    Miễn phí · Không cần khoá API
                  </span>
                </p>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-2">
                  Thầy Minh đọc giọng nam trầm ấm, Cô My đọc giọng nữ trong trẻo. Văn bản bài học
                  được đọc ngay trên thiết bị của em, không gửi ra ngoài. Lần đầu tải khoảng{" "}
                  {NEURAL_APPROX_MB} MB và lưu lại cho những lần sau.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {neuralStatus.supported ? (
                neuralStatus.phase === "ready" ? (
                  <button
                    type="button"
                    onClick={() => void handleClearNeuralCache()}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-line-strong hover:text-ink active:scale-[0.99]"
                  >
                    <Trash2 className="size-4" aria-hidden />
                    Xoá bản đã lưu
                  </button>
                ) : neuralBusy ? (
                  <span className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-brand/30 bg-surface px-4 text-sm font-semibold text-brand">
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                    Đang chuẩn bị…
                  </span>
                ) : neuralStatus.phase === "error" ? (
                  <>
                    <button
                      type="button"
                      onClick={handlePrepareNeural}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-ink shadow-sm transition hover:bg-primary-hover active:scale-[0.99]"
                    >
                      <RotateCcw className="size-4" aria-hidden />
                      Thử lại
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleClearNeuralCache()}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-line-strong hover:text-ink active:scale-[0.99]"
                    >
                      <Trash2 className="size-4" aria-hidden />
                      Xoá bản đã lưu
                    </button>
                  </>
                ) : neuralStatus.cached ? (
                  <button
                    type="button"
                    onClick={() => void handleClearNeuralCache()}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-line-strong hover:text-ink active:scale-[0.99]"
                  >
                    <Trash2 className="size-4" aria-hidden />
                    Xoá bản đã lưu
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePrepareNeural}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-brand/40 bg-surface px-4 text-sm font-semibold text-brand transition hover:border-brand active:scale-[0.99]"
                  >
                    <Download className="size-4" aria-hidden />
                    Tải giọng về máy
                  </button>
                )
              ) : null}
            </div>
          </div>

          <div className="mt-3.5 rounded-xl border border-line/70 bg-surface/75 px-3.5 py-3">
            <div className="flex items-center gap-2 text-xs font-medium text-ink-2" aria-live="polite">
              {neuralStatus.phase === "ready" ||
              (neuralStatus.phase === "idle" && neuralStatus.cached) ? (
                <CheckCircle2 className="size-4 shrink-0 text-brand" aria-hidden />
              ) : neuralBusy ? (
                <Loader2 className="size-4 shrink-0 animate-spin text-brand" aria-hidden />
              ) : neuralStatus.phase === "error" ? (
                <TriangleAlert className="size-4 shrink-0 text-accent-hover" aria-hidden />
              ) : (
                <Info className="size-4 shrink-0 text-muted" aria-hidden />
              )}
              <span className="min-w-0 leading-relaxed">
                {neuralStatus.supported
                  ? neuralStatusLabel(neuralStatus)
                  : "Trình duyệt này chưa hỗ trợ giọng tự nhiên trên thiết bị — EduFlow sẽ dùng giọng dự phòng."}
              </span>
            </div>
            {neuralBusy ? (
              <div
                className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-line"
                role="progressbar"
                aria-label="Tiến độ tải giọng đọc tự nhiên"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={
                  neuralStatus.phase === "downloading"
                    ? Math.round(neuralStatus.progress * 100)
                    : 100
                }
              >
                <div
                  className="h-full rounded-full bg-brand transition-[width] duration-300"
                  style={{
                    width: `${Math.max(
                      4,
                      neuralStatus.phase === "downloading"
                        ? Math.round(neuralStatus.progress * 100)
                        : 100,
                    )}%`,
                  }}
                />
              </div>
            ) : null}
          </div>
          <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <span>
              Mã nguồn mở Apache-2.0 (Kokoro-Vietnamese Lite · SEA-G2P · ONNX Runtime). Nếu em đã
              lưu khoá AI nâng cao bên dưới, EduFlow ưu tiên khoá đó; khi khoá lỗi sẽ tự quay về
              giọng trên thiết bị.
            </span>
          </p>
        </div>

        <details className="group mt-6 rounded-2xl border border-line bg-surface-2/70 p-4 open:bg-surface-2 sm:p-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Sparkles className="size-4" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-ink">
                  Giọng AI tự nhiên hơn (tuỳ chọn)
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted">
                  {voiceCfgLoaded && voiceAiActive && voiceDefaults
                    ? `Đang dùng: ${voiceDefaults.label} · ${VOICE_PROVIDER_OPTIONS.find((p) => p.value === voiceCfg.provider)?.hint ?? ""}`
                    : "OpenAI · ElevenLabs · Google Cloud · Azure — tuỳ chọn, dùng khoá riêng của em"}
                </span>
              </span>
            </span>
            <ChevronDown
              className="size-4 shrink-0 text-muted transition group-open:rotate-180"
              aria-hidden
            />
          </summary>

          <div className="mt-4 grid gap-4 border-t border-line pt-4">
            <p className="text-xs leading-relaxed text-ink-2">
              EduFlow đã có sẵn giọng tự nhiên trên thiết bị, miễn phí và không cần khoá. Nếu em muốn
              dùng khoá riêng của mình (ví dụ tài khoản đã trả phí), em chọn nhà cung cấp và dán khoá API
              cá nhân vào đây. Khoá chỉ được lưu trong trình duyệt trên thiết bị này, không gửi lên máy
              chủ EduFlow.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-semibold text-ink">
                Nhà cung cấp
                <span className="relative">
                  <select
                    value={voiceCfg.provider}
                    onChange={(e) => {
                      const provider = e.target.value as ClientVoiceProvider;
                      const defaults = provider === "auto" ? null : VOICE_DEFAULTS[provider];
                      updateVoiceCfg({
                        provider,
                        apiKey: "",
                        region: defaults?.region ?? "",
                        model: "",
                        voiceThay: "",
                        voiceCo: "",
                      });
                    }}
                    className="h-12 w-full cursor-pointer appearance-none rounded-2xl border border-line bg-surface pl-4 pr-10 text-[0.95rem] font-medium text-ink outline-none transition hover:border-line-strong focus:border-brand focus:ring-4 focus:ring-brand/12"
                  >
                    {VOICE_PROVIDER_OPTIONS.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label} — {p.hint}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
                    aria-hidden
                  />
                </span>
              </label>

              {voiceCfg.provider !== "auto" ? (
                <label className="grid gap-1.5 text-sm font-semibold text-ink">
                  Khoá API
                  <input
                    type="password"
                    autoComplete="off"
                    spellCheck={false}
                    value={voiceCfg.apiKey}
                    onChange={(e) => updateVoiceCfg({ apiKey: e.target.value })}
                    placeholder="Dán khoá API của em vào đây"
                    className="h-12 w-full rounded-2xl border border-line bg-surface px-4 text-[0.95rem] font-medium text-ink outline-none transition placeholder:font-normal focus:border-brand focus:ring-4 focus:ring-brand/12"
                  />
                </label>
              ) : null}
            </div>

            {voiceCfg.provider === "elevenlabs" ? (
              <div className="rounded-2xl border border-brand/25 bg-brand-soft/45 p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand">
                      Bảng giọng nói ElevenLabs
                    </p>
                    <p className="mt-0.5 text-xs text-ink-2">
                      Cặp giọng chuẩn tiếng Việt: <strong>Minh Sơn</strong> (Thầy Minh) &amp;{" "}
                      <strong>Oanh</strong> (Cô My).
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void handleInstallVietnameseVoices()}
                      disabled={voiceBusy || !voiceCfg.apiKey.trim()}
                      className="btn-vibrant inline-flex h-9 items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {voiceBusy ? (
                        <Loader2 className="relative z-10 size-3.5 animate-spin" aria-hidden />
                      ) : (
                        <Sparkles className="relative z-10 size-3.5" aria-hidden />
                      )}
                      <span className="relative z-10">
                        {voiceBusy ? "Đang cài…" : "Cài & chọn Minh Sơn + Oanh"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleUseElevenLabsAdam}
                      disabled={voiceBusy || !voiceCfg.apiKey.trim()}
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-xs font-semibold text-ink-2 transition hover:border-brand/40 hover:text-brand disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Waves className="size-3.5" aria-hidden />
                      Dùng Adam + Sarah (gói Free)
                    </button>
                  </div>
                </div>

                {/* Bảng danh mục giọng nói ElevenLabs bài bản */}
                <div className="mt-3.5 overflow-hidden rounded-xl border border-line bg-surface/90">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-line bg-surface-2/90 text-[11px] font-bold uppercase tracking-wider text-muted">
                          <th className="px-3 py-2.5">Giáo viên</th>
                          <th className="px-3 py-2.5">Tên giọng</th>
                          <th className="px-3 py-2.5">Phong cách &amp; Vùng miền</th>
                          <th className="px-3 py-2.5 text-right">Chọn</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line/80">
                        {ELEVENLABS_VOICE_TABLE.map((entry) => {
                          const currentId =
                            entry.role === "thay"
                              ? voiceCfg.voiceThay || ELEVENLABS_MINH_SON_VOICE_ID
                              : voiceCfg.voiceCo || ELEVENLABS_OANH_VOICE_ID;
                          const isSelected = currentId === entry.voiceId;
                          return (
                            <tr
                              key={entry.id}
                              className={cn(
                                "transition-colors",
                                isSelected ? "bg-brand-soft/55" : "hover:bg-surface-2/60",
                              )}
                            >
                              <td className="px-3 py-2.5 font-semibold text-ink">
                                {entry.teacherName}
                              </td>
                              <td className="px-3 py-2.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-bold text-ink">{entry.voiceName}</span>
                                  {entry.recommended ? (
                                    <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-ink">
                                      Khuyên dùng
                                    </span>
                                  ) : null}
                                  {entry.tier === "free" ? (
                                    <span className="rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-bold text-success">
                                      Gói Free
                                    </span>
                                  ) : null}
                                </div>
                                <code className="mt-0.5 block text-[10px] text-muted">
                                  {entry.voiceId}
                                </code>
                              </td>
                              <td className="px-3 py-2.5 text-ink-2">
                                <span className="block font-medium">{entry.style}</span>
                                <span className="text-[11px] text-muted">{entry.accent}</span>
                              </td>
                              <td className="px-3 py-2.5 text-right">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateVoiceCfg(
                                      entry.role === "thay"
                                        ? { voiceThay: entry.voiceId }
                                        : { voiceCo: entry.voiceId },
                                    )
                                  }
                                  className={cn(
                                    "inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition",
                                    isSelected
                                      ? "bg-primary text-primary-ink"
                                      : "border border-line bg-surface text-ink-2 hover:border-brand/45 hover:text-brand",
                                  )}
                                >
                                  {isSelected ? (
                                    <>
                                      <Check className="size-3" strokeWidth={3} aria-hidden />
                                      Đang chọn
                                    </>
                                  ) : (
                                    "Chọn giọng"
                                  )}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
                <p className="mt-2.5 text-[11px] leading-relaxed text-muted">
                  Bấm <strong>Cài &amp; chọn Minh Sơn + Oanh</strong> để tự thêm 2 giọng tiếng Việt
                  vào tài khoản ElevenLabs (cần gói Starter+ và quyền Voices Read &amp; Write), hoặc
                  chọn trực tiếp trong bảng rồi bấm <strong>Lưu giọng nâng cao</strong>.
                </p>
              </div>
            ) : null}

            {voiceCfg.provider === "azure" ? (
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-brand/25 bg-brand-soft/40 px-3.5 py-3 text-xs">
                <span className="font-semibold text-ink">Chọn nhanh giọng Azure:</span>
                <button
                  type="button"
                  onClick={() =>
                    updateVoiceCfg({
                      voiceThay: AZURE_ADAM_MULTILINGUAL,
                      voiceCo: VOICE_DEFAULTS.azure.co,
                    })
                  }
                  className={cn(
                    "rounded-full border px-3 py-1.5 font-semibold transition",
                    voiceCfg.voiceThay === AZURE_ADAM_MULTILINGUAL
                      ? "border-brand bg-primary text-primary-ink"
                      : "border-line bg-surface text-ink-2 hover:border-brand/40 hover:text-brand",
                  )}
                >
                  Adam Multilingual (trầm ấm)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateVoiceCfg({
                      voiceThay: VOICE_DEFAULTS.azure.thay,
                      voiceCo: VOICE_DEFAULTS.azure.co,
                    })
                  }
                  className={cn(
                    "rounded-full border px-3 py-1.5 font-semibold transition",
                    !voiceCfg.voiceThay || voiceCfg.voiceThay === VOICE_DEFAULTS.azure.thay
                      ? "border-brand bg-primary text-primary-ink"
                      : "border-line bg-surface text-ink-2 hover:border-brand/40 hover:text-brand",
                  )}
                >
                  Nam Minh · Hoài My (bản địa)
                </button>
              </div>
            ) : null}

            {voiceCfg.provider !== "auto" && voiceDefaults ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  {voiceCfg.provider === "azure" ? (
                    <label className="grid gap-1.5 text-sm font-semibold text-ink">
                      Vùng (region)
                      <input
                        type="text"
                        autoComplete="off"
                        spellCheck={false}
                        value={voiceCfg.region}
                        onChange={(e) => updateVoiceCfg({ region: e.target.value })}
                        placeholder={voiceDefaults.region || "southeastasia"}
                        className="h-12 w-full rounded-2xl border border-line bg-surface px-4 text-[0.95rem] font-medium text-ink outline-none transition placeholder:font-normal focus:border-brand focus:ring-4 focus:ring-brand/12"
                      />
                    </label>
                  ) : null}
                  {voiceCfg.provider === "openai" || voiceCfg.provider === "elevenlabs" ? (
                    <label className="grid gap-1.5 text-sm font-semibold text-ink">
                      Model
                      <input
                        type="text"
                        autoComplete="off"
                        spellCheck={false}
                        value={voiceCfg.model}
                        onChange={(e) => updateVoiceCfg({ model: e.target.value })}
                        placeholder={voiceDefaults.model}
                        className="h-12 w-full rounded-2xl border border-line bg-surface px-4 text-[0.95rem] font-medium text-ink outline-none transition placeholder:font-normal focus:border-brand focus:ring-4 focus:ring-brand/12"
                      />
                    </label>
                  ) : null}
                  <label className="grid gap-1.5 text-sm font-semibold text-ink">
                    Giọng thầy (voice ID)
                    <input
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      value={voiceCfg.voiceThay}
                      onChange={(e) => updateVoiceCfg({ voiceThay: e.target.value })}
                      placeholder={
                        voiceCfg.provider === "elevenlabs"
                          ? `${ELEVENLABS_MINH_SON_VOICE_ID} (Minh Sơn — Thầy Minh)`
                          : voiceDefaults.thay
                      }
                      className="h-12 w-full rounded-2xl border border-line bg-surface px-4 text-[0.95rem] font-medium text-ink outline-none transition placeholder:font-normal focus:border-brand focus:ring-4 focus:ring-brand/12"
                    />
                  </label>
                  <label className="grid gap-1.5 text-sm font-semibold text-ink">
                    Giọng cô (voice ID)
                    <input
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      value={voiceCfg.voiceCo}
                      onChange={(e) => updateVoiceCfg({ voiceCo: e.target.value })}
                      placeholder={
                        voiceCfg.provider === "elevenlabs"
                          ? `${ELEVENLABS_OANH_VOICE_ID} (Oanh — Cô My)`
                          : voiceDefaults.co
                      }
                      className="h-12 w-full rounded-2xl border border-line bg-surface px-4 text-[0.95rem] font-medium text-ink outline-none transition placeholder:font-normal focus:border-brand focus:ring-4 focus:ring-brand/12"
                    />
                  </label>
                </div>
                <p className="text-[11px] leading-relaxed text-muted">
                  {voiceCfg.provider === "elevenlabs"
                    ? "Để trống ô giọng để dùng mặc định giọng Minh Sơn (Thầy Minh) và Oanh (Cô My). "
                    : "Để trống các ô giọng / model để dùng mặc định gợi ý. "}
                  Lớp học sẽ tự quay về giọng mặc định trên thiết bị nếu nhà cung cấp báo lỗi hoặc hết hạn khoá.
                  {voiceCfg.provider === "gcloud"
                    ? " Với Google Cloud, em cần bật Cloud Text-to-Speech API và cho phép khoá gọi từ trình duyệt."
                    : ""}
                  {voiceCfg.provider === "elevenlabs"
                    ? " Khoá hợp lệ bắt đầu bằng sk_... (Key ID 64 ký tự không gọi được API)."
                    : ""}
                </p>
              </>
            ) : null}

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleSaveVoiceCfg()}
                disabled={
                  voiceBusy || (voiceCfg.provider !== "auto" && !voiceCfg.apiKey.trim())
                }
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-ink shadow-[0_12px_24px_-14px_rgba(9,86,158,0.85)] transition hover:bg-primary-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {voiceBusy ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                  <Save className="size-4" aria-hidden />
                )}
                {voiceBusy ? "Đang cài giọng Việt…" : "Lưu giọng nâng cao"}
              </button>
              <button
                type="button"
                onClick={handleClearVoiceCfg}
                disabled={voiceBusy || (!voiceAiActive && voiceCfg.provider === "auto")}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-line-strong hover:text-ink active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 className="size-4" aria-hidden />
                Xoá cấu hình
              </button>
            </div>
          </div>
        </details>

        {previewError ? (
          <div
            role="alert"
            className="anim-fade-in mt-4 flex items-start gap-2.5 rounded-2xl border border-accent/40 bg-accent-soft/70 px-3.5 py-3 text-[13px] leading-relaxed text-ink-2"
          >
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-accent-hover" aria-hidden />
            <span>{previewError}</span>
          </div>
        ) : null}
      </section>

      {/* ───────── 3. Giao diện ───────── */}
      <section className="glass-card rounded-[28px] p-5 sm:p-7">
        <div className="flex items-start gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-ink">
            <Palette className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-serif text-xl font-semibold tracking-[-0.01em] text-ink">
              Giao diện
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-2">
              Chọn tông màu em thích. Bảng phấn trong lớp học luôn giữ màu xanh cổ điển để chữ phấn
              dễ đọc.
            </p>
          </div>
        </div>

        <div
          className="mt-6 grid gap-3 sm:grid-cols-3"
          role="radiogroup"
          aria-label="Chọn giao diện"
        >
          {THEME_OPTIONS.map((opt) => {
            const selected = theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => chooseTheme(opt.value)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition",
                  selected
                    ? "border-brand bg-brand-soft"
                    : "border-line bg-surface-2 hover:border-line-strong hover:bg-surface",
                )}
              >
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-xl transition",
                    selected ? "bg-primary text-primary-ink" : "bg-surface text-brand",
                  )}
                >
                  <opt.icon className="size-4.5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink">{opt.label}</span>
                  <span className="mt-0.5 block text-xs text-muted">{opt.hint}</span>
                </span>
                {selected ? (
                  <Check className="size-4 shrink-0 text-brand" strokeWidth={3} aria-hidden />
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      {/* ───────── 4. Về tài khoản & dữ liệu ───────── */}
      <section className="glass-card rounded-[28px] p-5 sm:p-7">
        <div className="flex items-start gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-success-soft text-success">
            <ShieldCheck className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-serif text-xl font-semibold tracking-[-0.01em] text-ink">
              Tài khoản &amp; dữ liệu của em
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-2">
              EduFlow không cần đăng nhập, không có mật khẩu. Hồ sơ của em được tạo từ khảo sát
              ngắn và gắn với trình duyệt này bằng một cookie nhỏ.
            </p>
          </div>
        </div>

        <ul className="mt-5 space-y-2.5 text-[13px] leading-relaxed text-ink-2">
          {[
            "Tài liệu em tải lên, bài giảng, ghi chú và tiến độ được lưu trên EduFlow của em.",
            "Không có email, số điện thoại hay mật khẩu nào được yêu cầu.",
            "Nếu xoá dữ liệu trình duyệt hoặc mở trên thiết bị khác, em sẽ bắt đầu lại từ khảo sát ngắn.",
          ].map((line) => (
            <li key={line} className="flex items-start gap-2.5">
              <Check className="mt-0.5 size-4 shrink-0 text-success" strokeWidth={2.8} aria-hidden />
              <span>{line}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-line bg-surface-2/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-sm font-semibold text-ink">Sao lưu dữ liệu học tập</p>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-2">
              Tải về bản sao lưu hồ sơ, tùy chọn giọng đọc, danh sách tài liệu và tiến độ ở định
              dạng JSON để lưu giữ an toàn.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleExportData()}
            disabled={exporting}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink transition hover:border-brand/40 hover:text-brand disabled:opacity-50"
          >
            {exporting ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Download className="size-4" aria-hidden />
            )}
            Xuất sao lưu (JSON)
          </button>
        </div>

        <div className="mt-4 rounded-2xl border border-danger/25 bg-danger-soft/40 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-ink">Bắt đầu lại từ khảo sát</p>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-2">
                Xoá hồ sơ hiện tại cùng toàn bộ tài liệu, bài giảng, tiến độ, ghi chú và lịch ôn
                tập. Sau đó em sẽ điền khảo sát ngắn như lần đầu và nhận lại 2 tài liệu mẫu.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setResetAck(false);
                setResetOpen(true);
              }}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-danger/40 bg-surface px-4 text-sm font-semibold text-danger transition hover:bg-danger hover:text-white"
            >
              <Trash2 className="size-4" aria-hidden />
              Xoá hồ sơ &amp; bắt đầu lại
            </button>
          </div>
        </div>
      </section>

      <p className="text-center text-[11px] text-muted">
        EduFlow • Học tập theo một lộ trình liền mạch • {teacher.title} đồng hành cùng em mỗi
        ngày.
      </p>

      {/* ───────── Hộp thoại xác nhận xoá ───────── */}
      <Modal
        open={resetOpen}
        onClose={closeReset}
        title="Xoá hồ sơ và bắt đầu lại?"
        description={`${teacher.role} sẽ xoá vĩnh viễn dữ liệu học tập hiện tại của em. Không thể hoàn tác.`}
        className="max-w-lg"
      >
        <div className="rounded-2xl border border-danger/25 bg-danger-soft/50 px-3.5 py-3 text-[13px] leading-relaxed text-ink-2">
          <p className="font-semibold text-ink">Những gì sẽ bị xoá:</p>
          <ul className="mt-1.5 list-disc space-y-1 pl-5">
            <li>Hồ sơ và toàn bộ tài liệu em đã tải lên (kể cả tài liệu mẫu).</li>
            <li>Bài giảng, câu hỏi kiểm tra, ghi chú và báo lỗi đã gửi.</li>
            <li>Tiến độ học, điểm số và lịch ôn tập 1 – 3 – 7 ngày.</li>
          </ul>
        </div>

        <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-2xl border border-line bg-surface-2 px-3.5 py-3">
          <input
            type="checkbox"
            checked={resetAck}
            onChange={(e) => setResetAck(e.target.checked)}
            disabled={resetting}
            className="mt-0.5 size-4.5 shrink-0 accent-[var(--danger)]"
          />
          <span className="text-[13px] leading-relaxed text-ink-2">
            Em đã hiểu và đồng ý xoá toàn bộ dữ liệu học tập hiện tại.
          </span>
        </label>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={closeReset}
            disabled={resetting}
            className="h-11 rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink-2 transition hover:border-line-strong hover:text-ink disabled:opacity-50"
          >
            Giữ lại hồ sơ
          </button>
          <button
            type="button"
            onClick={() => void handleReset()}
            disabled={resetting || !resetAck}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--danger)] px-4 text-sm font-semibold text-white transition hover:opacity-90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {resetting ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Trash2 className="size-4" aria-hidden />
            )}
            Xoá vĩnh viễn &amp; làm lại khảo sát
          </button>
        </div>
      </Modal>
    </div>
  );
}
