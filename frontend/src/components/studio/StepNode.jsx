import { useState } from "react";
import { CheckCircle2, ChevronDown, Circle, HelpCircle, Loader2, MinusCircle, RefreshCw, XCircle } from "lucide-react";
import { getRouteConfig } from "../../lib/routeConfig";

const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    icon: Circle,
    ring: "border-black/[0.1] dark:border-white/[0.12] text-[#686d76] dark:text-slate-400",
    card: "",
    badge: "bg-black/[0.04] dark:bg-white/[0.06] text-[#5c616b] dark:text-slate-400",
  },
  executing: {
    label: "Executing",
    icon: Loader2,
    ring: "border-[#46a5d8] bg-[#dceefb] dark:bg-[#46a5d8]/20 text-[#1e5587] dark:text-[#8fd0f5] ring-4 ring-[#46a5d8]/15",
    card: "border-[#7fb5e8] dark:border-[#46a5d8]/50",
    badge: "bg-[#dceefb] dark:bg-[#46a5d8]/20 text-[#1e5587] dark:text-[#8fd0f5]",
    spin: true,
  },
  mutating: {
    label: "Self-Healing",
    icon: RefreshCw,
    ring: "border-[#2b6aa3] bg-[#e7f2fb] dark:bg-[#46a5d8]/15 text-[#2b6aa3] dark:text-[#8fd0f5] ring-4 ring-[#2b6aa3]/15",
    card: "border-[#8ec0e8] dark:border-[#46a5d8]/40",
    badge: "bg-[#e7f2fb] dark:bg-[#46a5d8]/15 text-[#2b6aa3] dark:text-[#8fd0f5]",
    spin: true,
  },
  success: {
    label: "Complete",
    icon: CheckCircle2,
    ring: "border-emerald-500/45 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    card: "",
    badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
  failed: {
    label: "Failed",
    icon: XCircle,
    ring: "border-red-500/50 bg-red-500/10 text-red-600 dark:text-red-400",
    card: "border-red-400/50",
    badge: "bg-red-500/10 text-red-600 dark:text-red-400",
  },
  needs_input: {
    label: "Needs Input",
    icon: HelpCircle,
    ring: "border-amber-500/55 bg-amber-500/10 text-amber-700 dark:text-amber-400 ring-4 ring-amber-500/10",
    card: "border-amber-400/50",
    badge: "bg-amber-500/12 text-amber-700 dark:text-amber-400",
  },
  skipped: {
    label: "Skipped",
    icon: MinusCircle,
    ring: "border-slate-400/40 bg-slate-500/10 text-slate-500 dark:text-slate-400",
    card: "opacity-80",
    badge: "bg-slate-500/10 text-slate-600 dark:text-slate-400",
  },
};

export default function StepNode({ step, status = "pending", skipReason, isLast }) {
  const [expanded, setExpanded] = useState(false);
  const route = getRouteConfig(step.route);
  const RouteIcon = route.icon;
  const statusConfig = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  const StatusIcon = statusConfig.icon;
  const hasParams = step.parameters && Object.keys(step.parameters).length > 0;

  return (
    <div className="relative flex gap-3.5">
      <div className="flex flex-col items-center shrink-0">
        <div
          className={`flex items-center justify-center w-8 h-8 rounded-full font-mono font-medium text-[12px] bg-white/85 dark:bg-[#171a21] border transition-all ${statusConfig.ring}`}
        >
          {step.step_number}
        </div>
        {!isLast && (
          <div className="w-px flex-1 my-1 bg-black/[0.08] dark:bg-white/[0.1]" />
        )}
      </div>

      <div
        className={`flex-1 mb-3.5 p-3.5 rounded-xl border border-[#c8d9f2]/85 dark:border-white/[0.09] bg-white/75 dark:bg-white/[0.025] transition-colors ${statusConfig.card}`}
      >
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${route.classes}`}
              >
                <RouteIcon size={11} strokeWidth={1.6} />
                {route.label}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${statusConfig.badge}`}
              >
                <StatusIcon size={11} strokeWidth={1.6} className={statusConfig.spin ? "animate-spin" : ""} />
                {statusConfig.label}
              </span>
              {step.condition && (
                <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium bg-slate-500/10 text-slate-600 dark:text-slate-300 border border-slate-400/25">
                  If: {step.condition}
                </span>
              )}
              {step.skip_if_empty && (
                <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium bg-[#dceefb]/60 text-[#1e5587] dark:bg-[#46a5d8]/15 dark:text-[#8fd0f5] border border-[#b9cef8] dark:border-[#46a5d8]/25">
                  Skip if empty
                </span>
              )}
            </div>
            <h4 className="font-medium text-[13.5px] text-[#1a1718] dark:text-slate-100 truncate">
              {step.action}
            </h4>
            <p className="text-[12px] text-[#686d76] dark:text-slate-400 mt-0.5 truncate">
              {step.app}
            </p>
            {status === "skipped" && (
              <div className="mt-2 flex items-center gap-1.5 text-[12px] px-2.5 py-1.5 rounded-lg bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.08] text-[#5c616b] dark:text-slate-300 animate-fade-in">
                <MinusCircle size={13} className="text-slate-400 shrink-0" />
                <span className="font-medium">
                  {skipReason ? `Skipped: ${skipReason}` : "Skipped: Condition was not met (no action performed)"}
                </span>
              </div>
            )}
          </div>

          {hasParams && (
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              aria-expanded={expanded}
              className="flex items-center gap-1 text-[12px] font-medium text-[#5c616b] dark:text-slate-400 hover:text-[#1a1718] dark:hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              Details
              <ChevronDown size={13} strokeWidth={1.6} className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
            </button>
          )}
        </div>

        {expanded && hasParams && (
          <div className="mt-3 pt-2.5 border-t border-black/[0.06] dark:border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {Object.entries(step.parameters).map(([key, value]) => (
              <div key={key} className="text-[12px]">
                <span className="text-[#7a7f88] dark:text-slate-400 text-[11px]">{key}</span>
                <p className="font-mono text-[11.5px] text-[#1a1718] dark:text-slate-300 break-all mt-0.5">
                  {typeof value === "object" ? JSON.stringify(value) : String(value)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
