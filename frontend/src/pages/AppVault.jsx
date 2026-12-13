import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Globe, Link2, Zap } from "lucide-react";
import ApiAppsTab from "../components/vault/ApiAppsTab";
import WebSessionsTab from "../components/vault/WebSessionsTab";
import WebhooksTab from "../components/vault/WebhooksTab";

const TABS = [
  { id: "apps", labelKey: "vault.apiApps", icon: Zap, label: "500+ SaaS Apps" },
  { id: "sessions", labelKey: "vault.webSessions", icon: Globe, label: "Web Sessions" },
  { id: "webhooks", labelKey: "vault.customWebhooks", icon: Link2, label: "Webhooks" },
];

export default function AppVault() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("apps");

  return (
    <div className="flex flex-col gap-4 max-w-[1360px] mx-auto w-full pb-16 sm:pb-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[20px] font-normal tracking-[-0.02em] text-[#1a1718] dark:text-slate-100">
              {t("vault.title")}
            </h2>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#dceefb]/80 dark:bg-[#46a5d8]/15 text-[#1e5587] dark:text-[#8fd0f5] border border-[#b9cef8] dark:border-[#46a5d8]/25">
              500+ Integrations
            </span>
          </div>
          <p className="text-[13px] text-[#686d76] dark:text-slate-400 mt-0.5">
            Connect your SaaS APIs, browser cookies, and webhooks for autonomous AI execution.
          </p>
        </div>
      </div>

      {/* Segmented Pill Tabs */}
      <div className="flex w-full sm:w-fit glass-pill-rail p-1 gap-1 overflow-x-auto scrollbar-none rounded-full shrink-0">
        {TABS.map(({ id, labelKey, icon: Icon, label }) => {
          const isSelected = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 rounded-full px-4 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-all touch-manipulation min-h-[34px] active:scale-95 cursor-pointer ${isSelected
                  ? "bg-[#dceefb]/90 dark:bg-[#46a5d8]/20 text-[#1e5587] dark:text-[#8fd0f5] shadow-[inset_0_0_0_1px_rgba(70,165,216,0.22)]"
                  : "text-[#5c616b] dark:text-slate-300 hover:text-[#1a1718] dark:hover:text-white hover:bg-black/[0.03] dark:hover:bg-white/[0.05]"
                }`}
            >
              <Icon size={14} strokeWidth={1.6} className="shrink-0" />
              <span>{t(labelKey) || label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div className="pt-0.5">
        {activeTab === "apps" && <ApiAppsTab />}
        {activeTab === "sessions" && <WebSessionsTab />}
        {activeTab === "webhooks" && <WebhooksTab />}
      </div>
    </div>
  );
}
