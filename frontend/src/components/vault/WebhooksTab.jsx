import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AlertCircle, Link2, Loader2, Pencil, Plus, Trash2, Zap } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { disconnectApp, getVaultApps, saveSession } from "../../api/vault";
import WebhookFormModal from "./WebhookFormModal";

export default function WebhooksTab() {
  const { userId } = useAuth();
  const { t } = useTranslation();
  const [webhooks, setWebhooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formState, setFormState] = useState(null); // { mode: "create" | "edit", name?: string }

  const fetchWebhooks = () => {
    setLoading(true);
    getVaultApps(userId)
      .then((res) => {
        const rows = (res?.apps || []).filter(
          (a) => a.auth_type === "api_key" && a.status !== "revoked"
        );
        setWebhooks(rows);
        setError(null);
      })
      .catch((err) => setError(err.message || t("vault.webhooksTab.loadFailed")))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchWebhooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleSubmit = async ({ name, url, headers }) => {
    await saveSession({
      userId,
      appName: name,
      authType: "api_key",
      credentials: { url, headers },
    });
    setFormState(null);
    fetchWebhooks();
  };

  const handleRemove = async (webhook) => {
    setWebhooks((prev) => prev.filter((w) => w.id !== webhook.id));
    try {
      await disconnectApp(userId, webhook.app_name);
    } catch (err) {
      setError(err.message || t("vault.webhooksTab.removeFailed", { name: webhook.app_name }));
      fetchWebhooks();
    }
  };

  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      <section className="surface-well p-4 flex items-center justify-between flex-wrap gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="section-eyebrow">Outgoing HTTP Endpoints</span>
          <p className="text-[12.5px] text-[#686d76] dark:text-slate-400">
            {t("vault.webhooksTab.description")}
          </p>
        </div>
        <button
          onClick={() => setFormState({ mode: "create" })}
          className="flex items-center gap-1.5 rounded-full bg-[#1a1718] dark:bg-white hover:opacity-90 active:scale-95 text-white dark:text-[#111317] text-[12.5px] font-medium px-4 py-2 transition-all shrink-0 touch-manipulation min-h-[38px] cursor-pointer"
        >
          <Plus size={15} strokeWidth={1.6} />
          <span>{t("vault.webhooksTab.newWebhook")}</span>
        </button>
      </section>

      {error && (
        <div className="rounded-2xl border border-red-400/40 bg-red-400/10 px-4 py-3 flex items-center gap-2 text-xs sm:text-sm text-red-600 dark:text-red-400 animate-fadeIn">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="glass-panel p-10 flex items-center justify-center gap-2 text-[13px] text-[#686d76] dark:text-slate-400">
          <Loader2 size={18} className="animate-spin text-[#2b6aa3]" />
          <span>{t("vault.webhooksTab.loading")}</span>
        </div>
      ) : webhooks.length === 0 ? (
        <div className="glass-panel p-8 sm:p-12 text-center flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20 flex items-center justify-center mb-1">
            <Link2 size={20} strokeWidth={1.6} />
          </div>
          <h3 className="text-[16px] font-medium text-[#1a1718] dark:text-white">
            {t("vault.webhooksTab.empty")}
          </h3>
          <p className="text-[13px] text-[#686d76] dark:text-slate-400 max-w-md">
            Register custom HTTP webhooks with authorization headers to trigger workflow automations.
          </p>
          <button
            onClick={() => setFormState({ mode: "create" })}
            className="mt-2 flex items-center gap-1.5 rounded-full bg-[#1a1718] dark:bg-white text-white dark:text-[#111317] text-[12.5px] font-medium px-4.5 py-2 hover:opacity-90 active:scale-95 transition-all cursor-pointer"
          >
            <Plus size={14} strokeWidth={1.6} />
            <span>Create First Webhook</span>
          </button>
        </div>
      ) : (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <span className="section-eyebrow">Registered Webhooks</span>
            <span className="text-[11px] font-mono text-[#7a7f88] dark:text-slate-400">
              {webhooks.length}
            </span>
          </div>
          <div className="flex flex-col gap-2.5">
            {webhooks.map((webhook) => (
              <div
                key={webhook.id}
                className="glass-panel glass-card-hover p-4 flex items-center justify-between gap-3 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20 shrink-0">
                    <Zap size={16} strokeWidth={1.6} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-[13.5px] truncate text-[#1a1718] dark:text-slate-100">
                      {webhook.app_name}
                    </p>
                    <p className="text-[11.5px] text-[#686d76] dark:text-slate-400 mt-0.5 truncate">
                      {t("vault.webhooksTab.updated", {
                        date: webhook.updated_at
                          ? new Date(webhook.updated_at).toLocaleDateString()
                          : t("vault.webhooksTab.recently"),
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => setFormState({ mode: "edit", name: webhook.app_name })}
                    title={t("vault.webhooksTab.editWebhook")}
                    className="flex items-center justify-center w-9 h-9 rounded-full text-[#5c616b] dark:text-slate-400 hover:text-[#1a1718] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] active:scale-95 transition-all touch-manipulation cursor-pointer"
                  >
                    <Pencil size={14} strokeWidth={1.6} />
                  </button>
                  <button
                    onClick={() => handleRemove(webhook)}
                    title={t("vault.webhooksTab.removeWebhook")}
                    className="flex items-center justify-center w-9 h-9 rounded-full text-[#5c616b] dark:text-slate-400 hover:text-red-500 hover:bg-red-500/10 active:scale-95 transition-all touch-manipulation cursor-pointer"
                  >
                    <Trash2 size={14} strokeWidth={1.6} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <WebhookFormModal
        open={!!formState}
        mode={formState?.mode}
        initialName={formState?.name}
        onClose={() => setFormState(null)}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
