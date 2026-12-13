import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Activity,
  ArrowRight,
  GitBranch,
  Loader2,
  Mic,
  Moon,
  Sun,
  Workflow,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import useSpeechRecognition from "../hooks/useSpeechRecognition";
import VoxLogo from "../components/shared/VoxLogo";

const QUICK_PROMPTS = [
  "Push local changes with an AI commit message",
  "Push changes and open a pull request on GitHub",
  "Generate daily standup from my git commits",
  "Email me daily sheets report",
  "Send Telegram alert when form submitted",
];

const NAV_DESTINATIONS = [
  { label: "Studio", to: "/studio" },
  { label: "Agents", to: "/agents" },
  { label: "Vault", to: "/vault" },
  { label: "Knowledge", to: "/knowledge" },
];

export default function Landing() {
  const { t } = useTranslation();
  const [prompt, setPrompt] = useState("");
  const navigate = useNavigate();
  const { startGuestSession } = useAuth();
  const { theme, toggleTheme } = useTheme();

  // Voice dictation on Landing Page
  const {
    isRecording,
    isProcessing,
    interimTranscript,
    toggle: toggleRecording,
  } = useSpeechRecognition({
    onFinalTranscript: (text) => {
      const clean = (text || "").trim();
      if (!clean) return;
      setPrompt(clean);
      startGuestSession();
      navigate("/studio", { state: { initialPrompt: clean } });
    },
  });

  const FEATURES = [
    {
      icon: Mic,
      title: t("landing.features.automationTitle"),
      description: t("landing.features.automationDesc"),
    },
    {
      icon: Workflow,
      title: t("landing.features.blueprintTitle"),
      description: t("landing.features.blueprintDesc"),
    },
    {
      icon: Activity,
      title: t("landing.features.voiceTitle"),
      description: t("landing.features.voiceDesc"),
    },
  ];

  const handleTryGuest = (target = "/studio") => {
    startGuestSession();
    navigate(target);
  };

  const handleQuickPrompt = (e) => {
    e.preventDefault();
    if (!prompt.trim()) {
      handleTryGuest("/studio");
      return;
    }
    startGuestSession();
    navigate("/studio", { state: { initialPrompt: prompt.trim() } });
  };

  const handleChipClick = (suggestion) => {
    startGuestSession();
    navigate("/studio", { state: { initialPrompt: suggestion } });
  };

  return (
    <div className="min-h-[100dvh] relative overflow-x-hidden flex flex-col justify-between bg-[#f3f5f8] dark:bg-[#0d0f13] text-[#1a1718] dark:text-[#f1f3f6] selection:bg-[#46a5d8]/20">
      {/* Architectural faint grid & calm atmospheric sky-mist horizon */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-arch-grid opacity-95" />
        <div
          className="absolute inset-x-0 bottom-0 h-[52vh] dark:hidden"
          style={{
            background:
              "linear-gradient(180deg, rgba(243, 245, 248, 0) 0%, rgba(196, 229, 250, 0.42) 62%, rgba(243, 245, 248, 0.92) 100%)",
          }}
        />
        <div
          className="hidden dark:block absolute inset-x-0 bottom-0 h-[52vh]"
          style={{
            background:
              "radial-gradient(ellipse 80% 70% at 50% 85%, rgba(70, 165, 216, 0.1) 0%, transparent 75%)",
          }}
        />
      </div>

      {/* Floating 3-Part Frosted Header */}
      <header className="relative z-20 w-full max-w-5xl mx-auto px-4 sm:px-8 pt-[max(env(safe-area-inset-top),1rem)] sm:pt-6">
        <div className="flex items-center justify-between gap-3">
          {/* Brand Pill */}
          <button
            type="button"
            onClick={() => navigate("/")}
            className="glass-pill-rail flex items-center gap-2 rounded-full pl-2 pr-3.5 py-1.5 cursor-pointer hover:border-[#9abce8] transition-colors"
          >
            <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#1a1718] dark:bg-white text-white dark:text-[#111317]">
              <VoxLogo size={15} />
            </span>
            <span className="font-medium text-[14px] tracking-[-0.02em]">
              VoxAgent<span className="text-[#46a5d8]">.</span>
            </span>
          </button>

          {/* Center Frosted Navigation Capsule (Desktop) */}
          <nav
            aria-label="Workspace shortcuts"
            className="hidden md:flex items-center gap-1 rounded-full glass-pill-rail p-1"
          >
            {NAV_DESTINATIONS.map((item, index) => (
              <button
                key={item.to}
                type="button"
                onClick={() => handleTryGuest(item.to)}
                className={`rounded-full px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.06em] transition-colors cursor-pointer ${index === 0
                    ? "bg-[#dceefb]/85 dark:bg-[#46a5d8]/15 text-[#1e5587] dark:text-[#8fd0f5]"
                    : "text-[#5c616b] dark:text-slate-300 hover:text-[#1a1718] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
                  }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right Auth & Theme Cluster */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t("header.toggleTheme")}
              className="glass-pill-rail flex items-center justify-center w-9 h-9 rounded-full text-[#5c616b] dark:text-slate-300 hover:text-[#1a1718] dark:hover:text-white active:scale-95 transition-all touch-manipulation cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun size={15} strokeWidth={1.6} />
              ) : (
                <Moon size={15} strokeWidth={1.6} />
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate("/auth")}
              className="glass-pill-rail rounded-full px-4 min-h-[36px] text-[12px] font-medium uppercase tracking-[0.05em] text-[#1a1718] dark:text-slate-100 hover:border-[#9abce8] dark:hover:border-white/25 active:scale-95 transition-all touch-manipulation cursor-pointer"
            >
              {t("landing.signIn")}
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero Container */}
      <main className="relative z-10 flex-1 px-4 sm:px-8 pt-10 sm:pt-16 pb-12 flex flex-col items-center text-center max-w-4xl mx-auto w-full">
        {/* Calm Status Pill */}
        <div className="inline-flex items-center gap-2 rounded-full glass px-3.5 py-1 text-[11.5px] font-medium text-[#4a4e57] dark:text-slate-300 mb-6">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>{t("landing.noSignup")}</span>
        </div>

        {/* Hero Title — crisp light editorial proportions */}
        <h1 className="text-[clamp(2rem,1.45rem+2.2vw,3rem)] font-light tracking-[-0.028em] max-w-2xl leading-[1.1] text-[#23252a] dark:text-slate-100 [text-wrap:balance]">
          {t("landing.heroTitlePrefix")}{" "}
          <span className="text-gradient font-normal">
            {t("landing.heroTitleHighlight")}
          </span>
        </h1>

        {/* Hero Subtitle */}
        <p className="mt-4 max-w-lg text-[14px] sm:text-[15px] text-[#5c616b] dark:text-slate-400 leading-[1.6] [text-wrap:pretty]">
          {t("landing.heroSubtitle")}
        </p>

        {/* Voice-First Quick Prompt Capsule */}
        <form onSubmit={handleQuickPrompt} className="mt-8 w-full max-w-xl">
          <div
            className={`glass-panel rounded-2xl flex items-center gap-2 p-1.5 pl-4 transition-all ${isRecording
                ? "border-emerald-500/60 ring-2 ring-emerald-500/20"
                : "focus-within:border-[#7fb5e8] dark:focus-within:border-[#46a5d8]/50 focus-within:shadow-[0_6px_24px_rgba(43,106,163,0.09)]"
              }`}
          >
            <input
              value={isRecording ? interimTranscript || "Listening to your prompt..." : prompt}
              onChange={(e) => setPrompt(e.target.value)}
              type="text"
              placeholder={t("landing.promptPlaceholder")}
              className={`flex-1 bg-transparent outline-none text-[14px] placeholder:text-[#8b9099] dark:placeholder:text-slate-500 ${isRecording ? "text-emerald-700 dark:text-emerald-400 font-medium" : ""
                }`}
            />

            {/* Voice Mic Button */}
            <button
              type="button"
              onClick={() => toggleRecording()}
              className={`flex items-center justify-center w-9 h-9 rounded-full transition-all active:scale-95 touch-manipulation shrink-0 cursor-pointer ${isRecording
                  ? "bg-emerald-500 text-white animate-voice-glow"
                  : isProcessing
                    ? "bg-[#dceefb] text-[#2b6aa3]"
                    : "bg-black/[0.04] dark:bg-white/[0.06] text-[#5c616b] dark:text-slate-300 hover:text-[#1a1718] dark:hover:text-white"
                }`}
              title="Speak your workflow with Gnani Prisma"
              aria-label="Speak workflow"
            >
              {isProcessing ? (
                <Loader2 size={16} strokeWidth={1.6} className="animate-spin text-[#2b6aa3]" />
              ) : (
                <Mic size={16} strokeWidth={1.6} />
              )}
            </button>

            {/* Primary Charcoal Capsule CTA with Aqua Dot */}
            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-full bg-[#1a1718] dark:bg-white hover:bg-[#2d2b2c] dark:hover:bg-slate-200 active:scale-[0.98] text-white dark:text-[#111317] text-[13px] font-medium px-4 py-2 transition-all shrink-0 min-h-[38px] touch-manipulation cursor-pointer"
            >
              <span className="hidden sm:inline">{t("landing.runIt")}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#7ec8f2] dark:bg-[#2b6aa3] hidden sm:inline-block" />
              <ArrowRight size={15} strokeWidth={1.6} className="sm:hidden" />
            </button>
          </div>
        </form>

        {/* Quick Prompt Hairline Chips */}
        <div className="flex items-center justify-center gap-1.5 flex-wrap mt-3.5 max-w-2xl">
          <span className="text-[11px] font-medium text-[#7a7f88] uppercase tracking-[0.06em] mr-1">
            Try:
          </span>
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleChipClick(p)}
              className="px-3 py-1 rounded-full text-[12px] glass text-[#4a4e57] dark:text-slate-300 hover:text-[#1a1718] dark:hover:text-white hover:border-[#9abce8] dark:hover:border-white/25 transition-all touch-manipulation active:scale-95 truncate max-w-[270px] cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Secondary Workspace Entry */}
        <div className="mt-7 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => handleTryGuest("/studio")}
            className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1a1718] dark:bg-white text-white dark:text-[#111317] font-medium text-[13.5px] px-6 py-2.5 hover:bg-[#2d2b2c] dark:hover:bg-slate-200 active:scale-[0.98] transition-all touch-manipulation min-h-[40px] cursor-pointer"
          >
            <GitBranch size={15} strokeWidth={1.6} className="text-[#8ec8ea] dark:text-[#2b6aa3]" />
            <span>{t("landing.tryGuestMode")}</span>
          </button>
        </div>

        {/* 3-Column Bento Feature Cards */}
        <div className="mt-14 sm:mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-4xl text-left">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="glass-panel glass-card-hover p-5 flex flex-col gap-3"
            >
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#e7f2fb] dark:bg-[#46a5d8]/15 text-[#2b6aa3] dark:text-[#7cc2ec] border border-[#c5d7f2]/70 dark:border-[#46a5d8]/25">
                <Icon size={17} strokeWidth={1.55} />
              </div>
              <div>
                <h2 className="font-medium text-[15px] tracking-[-0.015em] text-[#1a1718] dark:text-slate-100 mb-1">
                  {title}
                </h2>
                <p className="text-[13px] text-[#5c616b] dark:text-slate-400 leading-[1.55]">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-10 px-6 py-4 text-center text-[12px] text-[#7a7f88] dark:text-slate-500 border-t border-black/[0.05] dark:border-white/[0.06] pb-[calc(env(safe-area-inset-bottom,0px)+1rem)]">
        <p>VoxAgent © {new Date().getFullYear()} · Voice-Directed Autonomous AI Workforce</p>
      </footer>
    </div>
  );
}
