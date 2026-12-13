import React from "react";
import { Loader2, Square, Volume2, VolumeX } from "lucide-react";
import { TIMBRE_VOICE_OPTIONS } from "../../hooks/useVoiceFeedback";
import { useSettings } from "../../context/SettingsContext";
import VoxLogo from "../shared/VoxLogo";

export default function VoiceFeedbackBar({
  enabled,
  onToggleEnabled,
  voice,
  onVoiceChange,
  isPlaying,
  isLoading,
  onStop,
}) {
  const { clonedVoice } = useSettings();
  return (
    <div className="glass-panel flex flex-wrap items-center justify-between gap-3 px-3.5 py-2 rounded-xl text-[12px] text-[#5c616b] dark:text-slate-300">
      <div className="flex items-center gap-2.5 flex-wrap">
        <button
          type="button"
          onClick={() => onToggleEnabled(!enabled)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium transition-colors cursor-pointer ${
            enabled
              ? "bg-[#dceefb]/85 dark:bg-[#46a5d8]/15 text-[#1e5587] dark:text-[#8fd0f5] border border-[#b9cef8] dark:border-[#46a5d8]/30"
              : "bg-black/[0.04] dark:bg-white/[0.06] text-[#7a7f88] border border-transparent"
          }`}
          title={enabled ? "Mute automatic spoken voice responses" : "Enable automatic spoken responses via Gnani Timbre"}
        >
          {enabled ? (
            <Volume2 size={13} strokeWidth={1.6} className="text-[#2b6aa3] dark:text-[#7cc2ec]" />
          ) : (
            <VolumeX size={13} strokeWidth={1.6} />
          )}
          <span>{enabled ? "Voice Feedback Active" : "Voice Feedback Muted"}</span>
        </button>

        <span className="hidden sm:inline-block text-black/15 dark:text-white/15">|</span>

        <div className="flex items-center gap-1.5">
          <span className="text-[#686d76] dark:text-slate-400">Timbre Voice:</span>
          <select
            value={voice}
            onChange={(e) => onVoiceChange(e.target.value)}
            disabled={!enabled}
            className="bg-transparent font-medium outline-none text-[#1a1718] dark:text-slate-200 cursor-pointer disabled:opacity-50"
          >
            {clonedVoice && (
              <option value="custom-clone" className="dark:bg-[#161920] font-semibold text-[#2b6aa3] dark:text-[#7cc2ec]">
                My Cloned Voice (Gnani VC)
              </option>
            )}
            {TIMBRE_VOICE_OPTIONS.map((opt) => (
              <option key={opt.name} value={opt.name} className="dark:bg-[#161920]">
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {isLoading && (
          <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-medium">
            <Loader2 size={12} className="animate-spin" />
            <span>Generating speech...</span>
          </div>
        )}

        {isPlaying && (
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-[#2b6aa3] dark:text-[#7cc2ec] font-medium">
              <span className="inline-block w-1 h-2.5 bg-[#46a5d8] rounded-full animate-pulse" />
              <span className="inline-block w-1 h-3.5 bg-[#2b6aa3] dark:bg-[#7cc2ec] rounded-full animate-pulse delay-75" />
              <span className="inline-block w-1 h-2 bg-[#46a5d8] rounded-full animate-pulse delay-150" />
              <span className="ml-1">Speaking</span>
            </span>
            <button
              type="button"
              onClick={onStop}
              className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 font-medium text-[11px] transition-colors cursor-pointer"
              title="Stop speaking"
            >
              <Square size={9} className="fill-current" />
              Stop
            </button>
          </div>
        )}

        <div className="flex items-center gap-1.5 text-[11px] text-[#686d76] dark:text-slate-400">
          <VoxLogo size={12} className="text-[#2b6aa3] dark:text-[#7cc2ec]" />
          <span>Gnani Timbre v3.0</span>
        </div>
      </div>
    </div>
  );
}
