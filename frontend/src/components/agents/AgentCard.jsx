import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CheckCircle2,
  Clock,
  History,
  Loader2,
  Pencil,
  PlayCircle,
  Radio,
  Trash2,
  Webhook,
  XCircle,
  Zap,
} from "lucide-react";
import Switch from "../Switch";
import RouteBadges from "./RouteBadges";
import { describeSchedule } from "../../lib/cron";

function useEventTriggerDescription(blueprint) {
  const { t } = useTranslation();
  const trigger = blueprint?.trigger || {};
  if (trigger.event_app) {
    return trigger.event_target
      ? t("agentCard.watchingFor", { app: trigger.event_app, target: trigger.event_target })
      : t("agentCard.watching", { app: trigger.event_app });
  }
  return trigger.details || t("agentCard.waitingOnEvent");
}

function useTimeAgo(isoString) {
  const { t } = useTranslation();
  if (!isoString) return null;
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return t("agentCard.justNow");
  if (mins < 60) return t("agentCard.minsAgo", { count: mins });
  const hours = Math.round(mins / 60);
  if (hours < 24) return t("agentCard.hoursAgo", { count: hours });
  const days = Math.round(hours / 24);
  return t("agentCard.daysAgo", { count: days });
}

function LastRunIndicator({ lastRun, loading }) {
  const { t } = useTranslation();
  const timeAgo = useTimeAgo(lastRun?.executed_at);

  if (loading) {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[#686d76] dark:text-slate-400">
        <Loader2 size={12} className="animate-spin text-[#2b6aa3] dark:text-[#7cc2ec]" />
        {t("agentCard.checkingLastRun")}
      </span>
    );
  }
  if (!lastRun) {
    return <span className="text-[11.5px] text-[#7a7f88] font-medium">{t("agentCard.neverRunYet")}</span>;
  }
  const isNeedsInput = lastRun.status === "needs_input";
  const success = lastRun.status === "success";

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11.5px] font-medium px-2.5 py-0.5 rounded-full ${
        isNeedsInput
          ? "bg-amber-500/10 text-amber-700 dark:text-amber-400"
          : success
          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
          : "bg-red-500/10 text-red-600 dark:text-red-400"
      }`}
    >
      {isNeedsInput ? (
        <Clock size={11} strokeWidth={1.6} />
      ) : success ? (
        <CheckCircle2 size={11} strokeWidth={1.6} />
      ) : (
        <XCircle size={11} strokeWidth={1.6} />
      )}
      {isNeedsInput ? t("agentCard.paused") : success ? t("agentCard.success") : t("agentCard.failed")}
      {timeAgo && <span className="font-normal opacity-80">· {timeAgo}</span>}
    </span>
  );
}

export default function AgentCard({
  agent,
  lastRun,
  lastRunLoading,
  isRunning,
  isListening,
  listeningReason,
  onToggleStatus,
  onRunNow,
  onEdit,
  onViewHistory,
  onDelete,
}) {
  const { t } = useTranslation();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const isActive = agent.status === "active";
  const isScheduled = agent.trigger_type === "scheduled";
  const isEvent = agent.trigger_type === "event_trigger";
  const eventTriggerDescription = useEventTriggerDescription(agent.json_blueprint);

  const handleDeleteClick = () => {
    if (confirmingDelete) {
      onDelete(agent);
      setConfirmingDelete(false);
    } else {
      setConfirmingDelete(true);
      setTimeout(() => setConfirmingDelete(false), 3500);
    }
  };

  const TriggerIcon = isEvent ? Webhook : isScheduled ? Clock : Zap;

  return (
    <div className="glass-panel glass-card-hover p-4 sm:p-5 flex flex-col justify-between gap-3.5">
      {/* Top Header Row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
              isEvent
                ? isListening && isActive
                  ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400"
                  : "bg-black/[0.03] dark:bg-white/[0.06] border-black/[0.06] dark:border-white/[0.08] text-[#686d76]"
                : isScheduled
                ? isActive
                  ? "bg-[#dceefb]/80 dark:bg-[#46a5d8]/15 border-[#b9cef8] dark:border-[#46a5d8]/30 text-[#1e5587] dark:text-[#8fd0f5]"
                  : "bg-black/[0.03] dark:bg-white/[0.06] border-black/[0.06] dark:border-white/[0.08] text-[#686d76]"
                : "bg-[#e7f2fb] dark:bg-[#46a5d8]/15 border-[#c5d7f2] dark:border-[#46a5d8]/30 text-[#2b6aa3] dark:text-[#7cc2ec]"
            }`}
          >
            <TriggerIcon size={16} strokeWidth={1.6} />
          </div>
          <div className="min-w-0">
            <h3 className="font-medium text-[14.5px] tracking-[-0.015em] text-[#1a1718] dark:text-slate-100 truncate leading-snug">
              {agent.title}
            </h3>
            <div className="flex items-center gap-1.5 text-[12px] text-[#686d76] dark:text-slate-400 mt-0.5 truncate">
              {isEvent ? (
                <span className="truncate">{eventTriggerDescription}</span>
              ) : (
                <span>{describeSchedule(agent.trigger_type, agent.cron_schedule)}</span>
              )}
            </div>
          </div>
        </div>

        {(isScheduled || isEvent) && (
          <div className="shrink-0 pt-0.5">
            <Switch
              checked={isActive}
              onChange={() => onToggleStatus(agent)}
              label={t("agentCard.toggleActiveLabel", { title: agent.title })}
            />
          </div>
        )}
      </div>

      {/* Prompt Summary */}
      <p className="text-[12.5px] text-[#4a4e57] dark:text-slate-300 line-clamp-2 leading-[1.55]">
        {agent.original_prompt || agent.json_blueprint?.original_prompt || agent.title}
      </p>

      {/* Route Badges */}
      <RouteBadges blueprint={agent.json_blueprint} />

      {/* Live Event Indicator */}
      {isEvent && isActive && (
        <div
          className={`inline-flex items-center gap-1.5 text-[11.5px] font-medium px-2.5 py-1 rounded-full ${
            isListening
              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20"
              : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20"
          }`}
          title={!isListening ? listeningReason : undefined}
        >
          <Radio size={12} strokeWidth={1.6} className="shrink-0" />
          <span className="truncate">
            {isListening ? t("agentCard.listeningLive") : t("agentCard.notListening")}
            {!isListening && listeningReason && ` · ${listeningReason}`}
          </span>
        </div>
      )}

      {/* Last Run Status */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <LastRunIndicator lastRun={lastRun} loading={lastRunLoading} />
        <span className="text-[11px] text-[#7a7f88] font-mono tabular-nums">
          {(agent.json_blueprint?.steps || []).length} steps
        </span>
      </div>

      {/* Action Footer */}
      <div className="flex items-center gap-2 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
        <button
          onClick={() => onRunNow(agent)}
          disabled={isRunning}
          title={t("agentCard.runNow")}
          className="flex-1 flex items-center justify-center gap-2 rounded-full bg-[#1a1718] dark:bg-white hover:opacity-90 active:scale-[0.98] disabled:opacity-50 text-white dark:text-[#111317] text-[12.5px] font-medium min-h-[38px] transition-all touch-manipulation cursor-pointer"
        >
          {isRunning ? <Loader2 size={14} className="animate-spin" /> : <PlayCircle size={14} strokeWidth={1.6} />}
          <span>{isRunning ? t("agentCard.running") : t("agentCard.runNow")}</span>
        </button>

        <button
          onClick={() => onEdit(agent)}
          title={t("agentCard.editAgent")}
          className="flex items-center justify-center w-9 h-9 rounded-full border border-black/[0.09] dark:border-white/[0.12] text-[#5c616b] dark:text-slate-300 hover:text-[#1a1718] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] active:scale-95 transition-all shrink-0 touch-manipulation cursor-pointer"
          aria-label={t("agentCard.editAgent")}
        >
          <Pencil size={14} strokeWidth={1.6} />
        </button>

        <button
          onClick={() => onViewHistory(agent)}
          title={t("agentCard.viewHistory")}
          className="flex items-center justify-center w-9 h-9 rounded-full border border-black/[0.09] dark:border-white/[0.12] text-[#5c616b] dark:text-slate-300 hover:text-[#1a1718] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] active:scale-95 transition-all shrink-0 touch-manipulation cursor-pointer"
          aria-label={t("agentCard.viewHistory")}
        >
          <History size={14} strokeWidth={1.6} />
        </button>

        <button
          onClick={handleDeleteClick}
          title={confirmingDelete ? t("agentCard.confirmDelete") : t("agentCard.deleteAgent")}
          className={`flex items-center justify-center h-9 rounded-full border transition-all shrink-0 touch-manipulation active:scale-95 cursor-pointer ${
            confirmingDelete
              ? "px-3 border-red-500 bg-red-600 text-white text-[11.5px] font-medium"
              : "w-9 border-black/[0.09] dark:border-white/[0.12] text-[#5c616b] dark:text-slate-400 hover:text-red-600 hover:bg-red-500/10"
          }`}
          aria-label={confirmingDelete ? t("agentCard.confirmDelete") : t("agentCard.deleteAgent")}
        >
          {confirmingDelete ? (
            <span className="flex items-center gap-1">
              <Trash2 size={13} strokeWidth={1.6} />
              <span>Del?</span>
            </span>
          ) : (
            <Trash2 size={14} strokeWidth={1.6} />
          )}
        </button>
      </div>
    </div>
  );
}
