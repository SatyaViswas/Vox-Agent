import { useTranslation } from "react-i18next";
import { PlusCircle, Workflow } from "lucide-react";
import StepNode from "./StepNode";

export default function BlueprintFlow({
  blueprint,
  stepStatuses,
  stepSkipReasons,
  onOpenUpdateModal,
  planning = false,
}) {
  const { t } = useTranslation();
  if (!blueprint) {
    return (
      <div className="flex-1 flex items-center justify-center rounded-xl border border-dashed border-black/[0.1] dark:border-white/[0.1] bg-black/[0.015] dark:bg-white/[0.015] text-center px-6 py-10">
        <p className="text-[13px] text-[#686d76] dark:text-slate-400 max-w-xs">
          {t("blueprintFlow.placeholder")}
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto pr-1">
      <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
        <div>
          <h3 className="font-medium text-[14px] tracking-[-0.01em] text-[#1a1718] dark:text-slate-100">
            {blueprint.title}
          </h3>
          {blueprint.required_apps?.length > 0 && (
            <p className="text-[12px] text-[#686d76] dark:text-slate-400 mt-0.5">
              {t("blueprintFlow.uses", { apps: blueprint.required_apps.join(", ") })}
            </p>
          )}
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] dark:border-white/[0.1] bg-white/70 dark:bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-[#5c616b] dark:text-slate-400">
          <Workflow size={12} strokeWidth={1.6} />
          {blueprint.trigger?.type === "schedule" ? t("blueprintFlow.scheduled") : t("blueprintFlow.manualTrigger")}
        </span>
      </div>

      <div>
        {blueprint.steps.map((step, i) => (
          <StepNode
            key={step.step_number}
            step={step}
            status={stepStatuses?.[step.step_number] || "pending"}
            skipReason={stepSkipReasons?.[step.step_number]}
            isLast={i === blueprint.steps.length - 1}
          />
        ))}
      </div>

      {onOpenUpdateModal && (
        <button
          type="button"
          onClick={onOpenUpdateModal}
          disabled={planning}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-[#b9cef8] dark:border-[#46a5d8]/30 bg-[#f2f7fc]/60 hover:bg-[#dceefb]/60 dark:bg-white/[0.02] dark:hover:bg-[#46a5d8]/10 text-[#1e5587] dark:text-[#8fd0f5] text-[12.5px] font-medium transition-all mt-3 hover:border-[#46a5d8] active:scale-[0.99] cursor-pointer"
        >
          <PlusCircle size={14} strokeWidth={1.6} />
          <span>{t("studio.addStepButton", "+ Add Step or Update Workflow")}</span>
        </button>
      )}
    </div>
  );
}
