import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertCircle,
  Globe,
  Loader2,
  Pencil,
  Plus,
  QrCode,
  Send,
  Trash2,
  Zap,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { disconnectApp, getVaultApps } from "../../api/vault";
import WhatsAppQrModal from "./WhatsAppQrModal";
import TelegramLoginModal from "./TelegramLoginModal";
import PortalSessionFormModal from "./PortalSessionFormModal";

const TELEGRAM_PERSONAL_APP_NAME = "Telegram Personal Account";
const TELEGRAM_BOT_APP_NAME = "Telegram Bot";

const isWhatsApp = (appName) => (appName || "").toLowerCase() === "whatsapp web";
const isTelegramPersonal = (appName) =>
  (appName || "").toLowerCase() === TELEGRAM_PERSONAL_APP_NAME.toLowerCase();
const isTelegramBot = (appName) =>
  (appName || "").toLowerCase() === TELEGRAM_BOT_APP_NAME.toLowerCase();

export default function WebSessionsTab() {
  const { userId } = useAuth();
  const { t } = useTranslation();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [telegramMode, setTelegramMode] = useState(null); // "personal" | "bot" | null
  const [formState, setFormState] = useState(null); // { mode: "create" | "edit", name?: string }

  const fetchSessions = useCallback(() => {
    setLoading(true);
    getVaultApps(userId)
      .then((res) => {
        const rows = (res?.apps || []).filter(
          (a) => a.auth_type === "session_cookie" && a.status !== "revoked"
        );
        setSessions(rows);
        setError(null);
      })
      .catch((err) => setError(err.message || t("vault.webSessionsTab.loadFailed")))
      .finally(() => setLoading(false));
  }, [userId, t]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleDisconnect = async (session) => {
    setSessions((prev) => prev.filter((s) => s.id !== session.id));
    try {
      await disconnectApp(userId, session.app_name);
    } catch (err) {
      setError(err.message || t("vault.webSessionsTab.disconnectFailed", { name: session.app_name }));
      fetchSessions();
    }
  };

  const handleEdit = (session) => {
    if (isWhatsApp(session.app_name)) {
      setQrOpen(true);
    } else if (isTelegramPersonal(session.app_name)) {
      setTelegramMode("personal");
    } else if (isTelegramBot(session.app_name)) {
      setTelegramMode("bot");
    } else {
      setFormState({ mode: "edit", name: session.app_name });
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Quick Connect Providers Well */}
      <section className="surface-well p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between flex-wrap gap-2 px-1">
          <span className="section-eyebrow">Connect Messaging & Portals</span>
          <p className="text-[12px] text-[#686d76] dark:text-slate-400">
            {t("vault.webSessionsTab.description")}
          </p>
        </div>

        {/* Session Quick Action Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => setQrOpen(true)}
            className="glass-panel glass-card-hover p-4 flex flex-col items-start gap-2.5 active:scale-[0.99] transition-all text-left touch-manipulation group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <QrCode size={16} strokeWidth={1.6} />
            </div>
            <div>
              <p className="text-[13.5px] font-medium text-[#1a1718] dark:text-slate-100">
                WhatsApp Web
              </p>
              <p className="text-[11.5px] text-[#686d76] dark:text-slate-400 mt-0.5">Link via QR code</p>
            </div>
          </button>

          <button
            onClick={() => setTelegramMode("bot")}
            className="glass-panel glass-card-hover p-4 flex flex-col items-start gap-2.5 active:scale-[0.99] transition-all text-left touch-manipulation group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-700 dark:text-sky-400 border border-sky-500/20 flex items-center justify-center shrink-0">
              <Send size={15} strokeWidth={1.6} />
            </div>
            <div>
              <p className="text-[13.5px] font-medium text-[#1a1718] dark:text-slate-100">
                Telegram Bot
              </p>
              <p className="text-[11.5px] text-[#686d76] dark:text-slate-400 mt-0.5">Token authentication</p>
            </div>
          </button>

          <button
            onClick={() => setTelegramMode("personal")}
            className="glass-panel glass-card-hover p-4 flex flex-col items-start gap-2.5 active:scale-[0.99] transition-all text-left touch-manipulation group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#dceefb] dark:bg-[#46a5d8]/15 text-[#1e5587] dark:text-[#8fd0f5] border border-[#b9cef8] dark:border-[#46a5d8]/25 flex items-center justify-center shrink-0">
              <Send size={15} strokeWidth={1.6} />
            </div>
            <div>
              <p className="text-[13.5px] font-medium text-[#1a1718] dark:text-slate-100">
                Telegram Account
              </p>
              <p className="text-[11.5px] text-[#686d76] dark:text-slate-400 mt-0.5">Phone & OTP login</p>
            </div>
          </button>

          <button
            onClick={() => setFormState({ mode: "create" })}
            className="glass-panel glass-card-hover p-4 flex flex-col items-start gap-2.5 active:scale-[0.99] transition-all text-left touch-manipulation group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-black/[0.04] dark:bg-white/[0.07] text-[#1a1718] dark:text-slate-200 border border-black/[0.07] dark:border-white/[0.1] flex items-center justify-center shrink-0">
              <Plus size={16} strokeWidth={1.6} />
            </div>
            <div>
              <p className="text-[13.5px] font-medium text-[#1a1718] dark:text-slate-100">
                New Portal
              </p>
              <p className="text-[11.5px] text-[#686d76] dark:text-slate-400 mt-0.5">Custom website session</p>
            </div>
          </button>
        </div>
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
          <span>{t("vault.webSessionsTab.loading")}</span>
        </div>
      ) : sessions.length === 0 ? (
        <div className="glass-panel p-8 sm:p-12 text-center flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#e7f2fb] dark:bg-[#46a5d8]/15 text-[#2b6aa3] dark:text-[#7cc2ec] flex items-center justify-center mb-1">
            <Globe size={20} strokeWidth={1.6} />
          </div>
          <h3 className="text-[16px] font-medium text-[#1a1718] dark:text-white">
            {t("vault.webSessionsTab.empty")}
          </h3>
          <p className="text-[13px] text-[#686d76] dark:text-slate-400 max-w-md">
            Connect your WhatsApp Web, Telegram bot or account, or create a portal session to let AI agents automate actions in web apps.
          </p>
        </div>
      ) : (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <span className="section-eyebrow">Active Browser & Messaging Sessions</span>
            <span className="text-[11px] font-mono text-[#7a7f88] dark:text-slate-400">
              {sessions.length}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="glass-panel glass-card-hover p-4 flex items-center justify-between gap-3 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#dceefb]/80 dark:bg-[#46a5d8]/15 text-[#1e5587] dark:text-[#8fd0f5] border border-[#b9cef8] dark:border-[#46a5d8]/25 shrink-0">
                    {isTelegramPersonal(session.app_name) || isTelegramBot(session.app_name) ? (
                      <Send size={15} strokeWidth={1.6} />
                    ) : (
                      <Globe size={15} strokeWidth={1.6} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-[13.5px] truncate text-[#1a1718] dark:text-slate-100">
                      {session.app_name}
                    </p>
                    <p
                      className={`text-[11px] font-medium flex items-center gap-1.5 mt-0.5 ${session.status === "active"
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-[#686d76] dark:text-slate-400"
                        }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${session.status === "active" ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                          }`}
                      />
                      <span>
                        {session.status === "active"
                          ? t("vault.webSessionsTab.activeSession")
                          : session.status}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleEdit(session)}
                    title={
                      isWhatsApp(session.app_name)
                        ? t("vault.webSessionsTab.relinkWhatsApp")
                        : isTelegramPersonal(session.app_name)
                          ? t("vault.webSessionsTab.relinkTelegramAccount")
                          : isTelegramBot(session.app_name)
                            ? t("vault.webSessionsTab.relinkTelegramBot")
                            : t("vault.webSessionsTab.editLoginDetails")
                    }
                    className="flex items-center justify-center w-9 h-9 rounded-full text-[#5c616b] dark:text-slate-400 hover:text-[#1a1718] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] active:scale-95 transition-all touch-manipulation cursor-pointer"
                  >
                    <Pencil size={14} strokeWidth={1.6} />
                  </button>
                  <button
                    onClick={() => handleDisconnect(session)}
                    title={t("vault.webSessionsTab.removeSession")}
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

      <WhatsAppQrModal open={qrOpen} onClose={() => setQrOpen(false)} onLinked={fetchSessions} />
      <TelegramLoginModal
        mode={telegramMode}
        open={!!telegramMode}
        onClose={() => setTelegramMode(null)}
        onLinked={fetchSessions}
      />
      <PortalSessionFormModal
        open={!!formState}
        mode={formState?.mode}
        initialName={formState?.name}
        lockName={formState?.mode === "edit"}
        userId={userId}
        onClose={() => setFormState(null)}
        onConnected={fetchSessions}
      />
    </div>
  );
}
