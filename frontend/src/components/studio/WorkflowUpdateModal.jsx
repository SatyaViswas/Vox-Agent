import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { X, Mic, Loader2 } from "lucide-react";
import { useSpeechRecognition } from "../../hooks/useSpeechRecognition";
import VoxLogo from "../shared/VoxLogo";

export default function WorkflowUpdateModal({
  isOpen,
  onClose,
  onUpdateWorkflow,
  planning = false,
  voiceLanguage,
  currentBlueprint,
}) {
  const { t } = useTranslation();
  const [promptText, setPromptText] = useState("");
  const textareaRef = useRef(null);

  const {
    isRecording,
    isProcessing,
    interimTranscript,
    toggle: toggleRecording,
    isSupported: speechSupported,
  } = useSpeechRecognition({
    lang: voiceLanguage?.speechCode || "indic-auto",
    onFinalTranscript: (transcript) => {
      const text = (transcript || "").trim();
      if (!text) return;
      setPromptText((prev) => (prev ? `${prev} ${text}` : text));
    },
  });

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
        }
      }, 100);
    } else {
      setPromptText("");
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen && !planning) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, planning]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    const clean = promptText.trim();
    if (!clean || planning) return;
    onUpdateWorkflow(clean);
    onClose();
  };

  const displayText =
    isRecording || isProcessing
      ? interimTranscript
        ? `${promptText ? promptText + " " : ""}${interimTranscript}`
        : promptText
      : promptText;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 dark:bg-black/60 backdrop-blur-[5px] animate-fade-in">
      <div
        className="fixed inset-0"
        onClick={() => {
          if (!planning) onClose();
        }}
      />

      <div
        className="relative w-full max-w-lg glass-panel shadow-2xl overflow-hidden z-10 text-[#1a1718] dark:text-[#f1f3f6]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pt-4 pb-3.5 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#1a1718] dark:bg-white flex items-center justify-center text-white dark:text-[#111317]">
              <VoxLogo size={16} />
            </div>
            <div>
              <h3 className="text-[14.5px] font-medium tracking-[-0.015em]">
                {t("studio.updateWorkflowModalTitle", "Update Workflow & Add Steps")}
              </h3>
              <p className="text-[12px] text-[#686d76] dark:text-slate-400">
                {currentBlueprint?.title ? `Amending "${currentBlueprint.title}"` : "Add or modify automation steps"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={planning}
            className="w-8 h-8 rounded-full border border-black/[0.08] dark:border-white/[0.1] flex items-center justify-center text-[#686d76] hover:text-[#1a1718] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors disabled:opacity-50 cursor-pointer"
            aria-label="Close modal"
          >
            <X size={15} strokeWidth={1.6} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          <div className="relative rounded-xl border border-black/[0.09] dark:border-white/[0.1] bg-white/80 dark:bg-black/25 focus-within:border-[#46a5d8] focus-within:ring-2 focus-within:ring-[#46a5d8]/20 transition-all p-3">
            <textarea
              ref={textareaRef}
              rows={4}
              value={displayText}
              onChange={(e) => setPromptText(e.target.value)}
              disabled={planning}
              placeholder={
                isRecording
                  ? "Listening to your voice... speak steps or amendments to add..."
                  : t(
                      "studio.updateWorkflowModalPlaceholder",
                      "Describe new steps to add or modify. e.g.:\n- 'Add a step to send a summary email to user@example.com'\n- 'Also send an alert to Telegram'\n- 'Save results into Google Sheets Daily Orders'"
                    )
              }
              className="w-full bg-transparent resize-none text-[13.5px] text-[#1a1718] dark:text-white placeholder:text-[#8b9099] dark:placeholder:text-slate-500 outline-none leading-relaxed"
            />

            <div className="flex items-center justify-between pt-2 border-t border-black/[0.05] dark:border-white/[0.06] mt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleRecording}
                  disabled={!speechSupported || isProcessing || planning}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium transition-all cursor-pointer ${
                    isRecording
                      ? "bg-red-500 text-white"
                      : isProcessing
                      ? "bg-amber-500 text-white"
                      : "bg-[#dceefb]/80 hover:bg-[#dceefb] text-[#1e5587] dark:bg-[#46a5d8]/15 dark:text-[#8fd0f5] border border-[#b9cef8] dark:border-[#46a5d8]/30"
                  }`}
                  title={speechSupported ? "Speak your update with Gnani Prisma voice" : "Microphone not supported"}
                >
                  {isProcessing ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Mic size={13} strokeWidth={1.6} />
                  )}
                  <span>{isRecording ? "Listening..." : isProcessing ? "Transcribing..." : "Speak Update"}</span>
                </button>

                {isRecording && (
                  <span className="text-[11px] text-red-600 dark:text-red-400 font-medium">
                    Gnani Prisma v3.0 Active
                  </span>
                )}
              </div>

              {promptText && !planning && (
                <button
                  type="button"
                  onClick={() => setPromptText("")}
                  className="text-[12px] text-[#686d76] hover:text-[#1a1718] dark:hover:text-slate-200 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#686d76] dark:text-slate-400">
              Quick suggestions
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                "Add step to send an email summary",
                "Add step to post alert on Telegram",
                "Save execution results to Google Sheets",
                "Add human approval gate before sending",
              ].map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => {
                    setPromptText((prev) => (prev ? `${prev}. ${sug}` : sug));
                    if (textareaRef.current) textareaRef.current.focus();
                  }}
                  className="text-[11.5px] px-2.5 py-1 rounded-full glass text-[#4a4e57] dark:text-slate-300 hover:text-[#1a1718] dark:hover:text-white hover:border-[#9abce8] transition-all text-left cursor-pointer"
                >
                  + {sug}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              disabled={planning}
              className="px-4 py-2 rounded-full text-[12.5px] font-medium text-[#5c616b] dark:text-slate-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!promptText.trim() || planning || isRecording}
              className="flex items-center gap-2 px-5 py-2 rounded-full bg-[#1a1718] dark:bg-white hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed text-white dark:text-[#111317] text-[12.5px] font-medium transition-all active:scale-95 cursor-pointer"
            >
              {planning && <Loader2 size={13} className="animate-spin" />}
              <span>{t("studio.updateWorkflowSubmit", "Update Workflow")}</span>
              {!planning && <span className="w-1.5 h-1.5 rounded-full bg-[#7ec8f2] dark:bg-[#2b6aa3]" />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
