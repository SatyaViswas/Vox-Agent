import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Building2,
  Tag,
  ShieldCheck,
  MessageSquare,
  CheckCircle2,
  Clock,
  Pencil,
  Plus,
  Mic,
  Loader2,
  Save,
  X,
  AlertCircle,
} from "lucide-react";
import VoxLogo from "../shared/VoxLogo";
import { saveBusinessPillar, getKnowledgeSourceContent } from "../../api/knowledge";
import { useSpeechRecognition } from "../../hooks/useSpeechRecognition";
import { useVoiceLanguage } from "../../hooks/useVoiceLanguage";
import VoiceLanguagePicker from "../shared/VoiceLanguagePicker";

export const BUSINESS_PILLARS = [
  {
    key: "profile",
    title: "Business Profile & Hours",
    icon: Building2,
    gradient: "bg-[#dceefb]/80 dark:bg-[#46a5d8]/15 text-[#1e5587] dark:text-[#8fd0f5] border border-[#b9cef8] dark:border-[#46a5d8]/25",
    badgeBg: "bg-[#dceefb]/70 text-[#1e5587] dark:bg-[#46a5d8]/15 dark:text-[#8fd0f5]",
    description: "Business name, contact details, operating hours, and brand tone.",
    defaultTemplate: `Business Name: My Business
Industry: Services / Retail
Contact Email: support@mybusiness.com
Phone / WhatsApp: +1 (555) 123-4567
Operating Hours: Monday to Friday 9:00 AM - 6:00 PM, Saturday 10:00 AM - 2:00 PM, Sunday Closed.
Location / Service Area: Citywide / Online
Brand Voice: Warm, professional, concise, and helpful.`,
  },
  {
    key: "pricing",
    title: "Services, Products & Pricing",
    icon: Tag,
    gradient: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20",
    badgeBg: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    description: "Core offerings, prices, packages, and deliverables.",
    defaultTemplate: `Core Offerings & Pricing:
- Standard Consultation / Service: $100 (Includes intake assessment and roadmap)
- Premium Service / Comprehensive Care: $250
- Follow-up Session: $50
- Discounts: 10% discount on packages paid upfront.
- Payment Methods: Credit/Debit card, Bank Transfer, Stripe, UPI.`,
  },
  {
    key: "policies",
    title: "Policies & Refund Rules",
    icon: ShieldCheck,
    gradient: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20",
    badgeBg: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
    description: "Refund terms, cancellation rules, rescheduling notice, and SLA.",
    defaultTemplate: `Refund Policy:
- Full refunds are eligible within 7 days of purchase with original receipt.
- Completed consultations and digital downloads are non-refundable.

Cancellation & Rescheduling:
- Cancellations or changes must be made with at least 24 hours prior notice.
- Cancellations made under 24 hours may incur a 25% rebooking fee.

Delivery & Response SLA:
- Customer inquiries are answered within 2 business hours.
- Orders/deliverables are fulfilled within 24 to 48 business hours.`,
  },
  {
    key: "faq",
    title: "Customer FAQs & Templates",
    icon: MessageSquare,
    gradient: "bg-slate-500/10 text-slate-700 dark:text-slate-300 border border-slate-400/25",
    badgeBg: "bg-slate-500/10 text-slate-700 dark:text-slate-300",
    description: "Common customer questions and approved message templates.",
    defaultTemplate: `Q: How do I book an appointment or order?
A: You can reply with your preferred date/time or visit our online booking link.

Q: Do you offer weekend or emergency support?
A: We are open Saturday 10 AM to 2 PM. Sunday inquiries are answered first thing Monday morning.

Customer Reply Template:
"Hi {name}, thanks for reaching out to {business_name}! Regarding your inquiry..."`,
  },
];

function PillarModal({ pillar, currentContent, onClose, onSuccess }) {
  const { t } = useTranslation();
  const { voiceLanguage, setVoiceLanguage } = useVoiceLanguage();
  const [content, setContent] = useState(currentContent || pillar.defaultTemplate);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const {
    isSupported: speechSupported,
    isRecording,
    isProcessing: speechProcessing,
    interimTranscript,
    error: speechError,
    toggle: toggleRecording,
  } = useSpeechRecognition({
    lang: voiceLanguage.speechCode,
    onFinalTranscript: (text) => {
      setContent((prev) => (prev ? prev + "\n" + text : text).trim());
    },
  });

  const handleSave = async () => {
    if (!content.trim()) return setError("Content cannot be empty.");
    try {
      setSaving(true);
      setError(null);
      await saveBusinessPillar({
        pillar_key: pillar.key,
        title: pillar.title,
        content: content.trim(),
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || "Failed to save pillar.");
    } finally {
      setSaving(false);
    }
  };

  const Icon = pillar.icon;

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass-panel w-full max-w-4xl h-[92vh] sm:h-[88vh] rounded-2xl flex flex-col overflow-hidden shadow-2xl border border-black/[0.08] dark:border-white/[0.1]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-black/[0.06] dark:border-white/[0.08] shrink-0">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl ${pillar.gradient} flex items-center justify-center`}>
              <Icon size={17} strokeWidth={1.6} />
            </div>
            <div>
              <h3 className="font-medium text-[14.5px] text-[#1a1718] dark:text-white">{pillar.title}</h3>
              <p className="text-[12px] text-[#686d76] dark:text-slate-400">{pillar.description}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center w-8 h-8 rounded-full text-[#686d76] hover:text-[#1a1718] dark:hover:text-slate-200 hover:bg-black/[0.05] dark:hover:bg-white/[0.06] transition-all cursor-pointer"
          >
            <X size={16} strokeWidth={1.6} />
          </button>
        </div>

        {error && (
          <div className="px-5 py-2.5 bg-red-500/10 border-b border-red-500/20 text-red-600 dark:text-red-400 text-[12px] flex items-center gap-2 shrink-0">
            <AlertCircle size={14} /> <span>{error}</span>
          </div>
        )}

        {/* Text Area */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 flex flex-col gap-3 bg-black/[0.02] dark:bg-black/25">
          <div className="flex items-center justify-between gap-2 flex-wrap pb-1 shrink-0">
            <div className="flex items-center gap-2">
              <VoxLogo size={14} className="text-[#2b6aa3] dark:text-[#7cc2ec]" />
              <span className="text-[12px] font-medium text-[#1a1718] dark:text-slate-300">
                Pillar Details (Edit or Dictate with Voice)
              </span>
              <span className="text-[11px] font-mono text-[#7a7f88] dark:text-slate-500 hidden sm:inline">
                • {content ? content.split("\n").length : 0} lines
              </span>
            </div>
            <div className="flex items-center gap-2">
              <VoiceLanguagePicker value={voiceLanguage.speechCode} onChange={setVoiceLanguage} />
              <button
                type="button"
                onClick={toggleRecording}
                disabled={!speechSupported || speechProcessing}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all touch-manipulation min-h-[34px] cursor-pointer ${isRecording
                  ? "bg-red-500 text-white animate-pulse"
                  : speechProcessing
                    ? "bg-amber-500 text-white"
                    : "glass text-[#1a1718] dark:text-slate-200 hover:border-[#9abce8]"
                  }`}
              >
                {speechProcessing ? <Loader2 size={13} className="animate-spin" /> : <Mic size={13} strokeWidth={1.6} />}
                <span>{isRecording ? "Listening..." : "Dictate"}</span>
              </button>
            </div>
          </div>

          <textarea
            value={
              isRecording || speechProcessing
                ? (interimTranscript ? `${content}\n${interimTranscript}` : content)
                : content
            }
            onChange={(e) => setContent(e.target.value)}
            placeholder="Type or dictate your business details..."
            className="w-full flex-1 min-h-[380px] rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white/90 dark:bg-[#11141a] p-4 sm:p-5 font-mono text-[13px] leading-relaxed outline-none focus:border-[#46a5d8] shadow-inner resize-none text-[#1a1718] dark:text-slate-100"
          />

          {speechError && (
            <p className="text-[12px] text-amber-600 dark:text-amber-400 shrink-0">{speechError}</p>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-black/[0.07] dark:border-white/[0.08] shrink-0 bg-white/50 dark:bg-white/[0.02]">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-full text-[12.5px] font-medium text-[#5c616b] dark:text-slate-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-5 py-1.5 rounded-full text-[12.5px] font-medium bg-[#1a1718] dark:bg-white text-white dark:text-[#111317] hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} strokeWidth={1.6} />}
            <span>Save Pillar</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BusinessPillarsGrid({ sources = [], onPillarUpdated }) {
  const [activeModalPillar, setActiveModalPillar] = useState(null);
  const [loadingContent, setLoadingContent] = useState(false);
  const [pillarContent, setPillarContent] = useState("");

  const handleOpenPillar = async (pillar) => {
    setActiveModalPillar(pillar);
    // Find matching source by title
    const existing = sources.find(
      (s) => s.source_name === pillar.title || s.source_type === `pillar_${pillar.key}`
    );
    if (existing) {
      setLoadingContent(true);
      try {
        const res = await getKnowledgeSourceContent(existing.source_name);
        setPillarContent(res.content || "");
      } catch (err) {
        setPillarContent(pillar.defaultTemplate);
      } finally {
        setLoadingContent(false);
      }
    } else {
      setPillarContent(pillar.defaultTemplate);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 size={18} className="text-brand-500" />
            <span>Structured Business Knowledge Pillars</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Your agent uses these core business pillars to accurately draft replies, enforce policies, and quote pricing.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {BUSINESS_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          const configuredSource = sources.find(
            (s) => s.source_name === pillar.title || s.source_type === `pillar_${pillar.key}`
          );
          const isConfigured = Boolean(configuredSource);

          return (
            <div
              key={pillar.key}
              onClick={() => handleOpenPillar(pillar)}
              className="glass-panel glass-card-hover p-4 cursor-pointer flex flex-col justify-between group"
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-9 h-9 rounded-xl ${pillar.gradient} flex items-center justify-center shrink-0`}>
                    <Icon size={16} strokeWidth={1.6} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-medium text-[13.5px] text-[#1a1718] dark:text-white truncate">
                      {pillar.title}
                    </h3>
                    <p className="text-[11.5px] text-[#686d76] dark:text-slate-400 mt-0.5 line-clamp-1">
                      {pillar.description}
                    </p>
                  </div>
                </div>

                <span
                  className={`text-[10.5px] font-medium px-2 py-0.5 rounded-full shrink-0 flex items-center gap-1 ${isConfigured
                    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                    : "bg-black/[0.04] dark:bg-white/[0.06] text-[#686d76] dark:text-slate-400"
                    }`}
                >
                  {isConfigured ? (
                    <>
                      <CheckCircle2 size={11} strokeWidth={1.6} /> <span>Active</span>
                    </>
                  ) : (
                    <span>Setup</span>
                  )}
                </span>
              </div>

              <div className="flex items-center justify-between mt-3.5 pt-2.5 border-t border-black/[0.05] dark:border-white/[0.06] text-[11.5px]">
                <span className="text-[#7a7f88] flex items-center gap-1">
                  <Clock size={11} strokeWidth={1.6} />
                  {isConfigured ? "Live in memory" : "Not configured"}
                </span>

                <button
                  type="button"
                  className="flex items-center gap-1 font-medium text-[#2b6aa3] dark:text-[#7cc2ec] group-hover:underline cursor-pointer"
                >
                  {isConfigured ? <Pencil size={11} strokeWidth={1.6} /> : <Plus size={11} strokeWidth={1.6} />}
                  <span>{isConfigured ? "Edit" : "Setup"}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {activeModalPillar && (
        <PillarModal
          pillar={activeModalPillar}
          currentContent={pillarContent}
          onClose={() => setActiveModalPillar(null)}
          onSuccess={() => {
            if (onPillarUpdated) onPillarUpdated();
          }}
        />
      )}
    </div>
  );
}

