import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Bell, CheckCircle2, AlertCircle, X, Trash2, Clock, Radio, Zap, HelpCircle, Volume2, VolumeX } from "lucide-react";
import { approvePendingAction, getPausedRuns, rejectPendingAction, resumeAgent } from "../../api/agents";
import { useAuth } from "../../context/AuthContext";
import { useNotificationStore } from "../../store/notificationStore";
import PendingActionCard from "../studio/PendingActionCard";

function formatTimeAgo(ts) {
  const diffSec = Math.floor((Date.now() - ts) / 1000);
  if (diffSec < 45) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

export default function NotificationsDropdown() {
  const { t } = useTranslation();
  const { userId } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [pausedRuns, setPausedRuns] = useState([]);
  const [busyId, setBusyId] = useState(null);
  const [errors, setErrors] = useState({});
  const dropdownRef = useRef(null);

  const executionNotifications = useNotificationStore((state) => state.notifications);
  const isMuted = useNotificationStore((state) => state.isMuted);
  const toggleMute = useNotificationStore((state) => state.toggleMute);
  const markAllAsRead = useNotificationStore((state) => state.markAllAsRead);
  const clearAllNotifications = useNotificationStore((state) => state.clearAll);
  const removeNotification = useNotificationStore((state) => state.removeNotification);

  const unreadCount = executionNotifications.filter((n) => !n.read).length;
  const totalBadges = pausedRuns.length + unreadCount;

  const fetchPausedRuns = async () => {
    try {
      const data = await getPausedRuns();
      if (data && data.paused_runs) {
        const arr = Object.values(data.paused_runs);
        setPausedRuns(arr);
        return arr;
      }
    } catch (e) {
      console.error("Failed to fetch paused runs:", e);
    }
    return null;
  };

  useEffect(() => {
    fetchPausedRuns();
    const interval = setInterval(fetchPausedRuns, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    if (isOpen) {
      markAllAsRead();
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, markAllAsRead]);

  const withBusyState = async (notif, action) => {
    setBusyId(notif.id);
    setErrors((prev) => ({ ...prev, [notif.id]: null }));
    try {
      await action();
      const newArr = await fetchPausedRuns();
      if (newArr && newArr.length === 0 && executionNotifications.length === 0) {
        setIsOpen(false);
      }
    } catch (e) {
      setErrors((prev) => ({ ...prev, [notif.id]: e.message || t("notifications.somethingWrong") }));
    } finally {
      setBusyId(null);
    }
  };

  const handleResume = (notif, answer) => withBusyState(notif, () => resumeAgent(notif.agent_id, answer));
  const handleApprove = (notif) => withBusyState(notif, () => approvePendingAction(notif.id));
  const handleReject = (notif) => withBusyState(notif, () => rejectPendingAction(notif.id, "Rejected by user"));

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="relative flex items-center justify-center w-8.5 h-8.5 rounded-full glass text-[#5c616b] dark:text-slate-300 hover:text-[#1a1718] dark:hover:text-white transition-colors cursor-pointer"
        aria-label="Notifications"
      >
        <Bell size={15} strokeWidth={1.6} />
        {totalBadges > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#d9534f] rounded-full ring-2 ring-[#fafafa] dark:ring-[#171a21]" />
        )}
      </button>

      {isOpen && (
        <>
          {/* Mobile Backdrop */}
          <div
            className="sm:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setIsOpen(false)}
          />

          {/* Responsive Frosted Dropdown */}
          <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-[calc(3.5rem+env(safe-area-inset-top,0px)+0.5rem)] sm:top-auto sm:mt-2 sm:w-96 max-w-[calc(100vw-1.5rem)] sm:max-w-[90vw] glass-panel shadow-xl overflow-hidden z-50 animate-fade-in">
            <div className="flex items-center justify-between px-4 py-3 border-b border-black/[0.06] dark:border-white/[0.08]">
              <div className="flex items-center gap-2">
                <h3 className="font-medium text-[13px] text-[#1a1718] dark:text-white">
                  {t("notifications.notifications", "Notifications")}
                </h3>
                {totalBadges > 0 && (
                  <span className="px-2 py-0.5 text-[11px] font-medium rounded-full bg-[#dceefb] dark:bg-[#46a5d8]/20 text-[#1e5587] dark:text-[#8fd0f5]">
                    {totalBadges}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleMute}
                  className={`text-[11px] flex items-center gap-1 px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                    isMuted
                      ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25"
                      : "bg-black/[0.03] dark:bg-white/[0.05] text-[#5c616b] dark:text-slate-300 border-black/[0.08] dark:border-white/[0.1] hover:text-[#1a1718] dark:hover:text-white"
                  }`}
                  title={isMuted ? "Unmute notification sound & voice alerts" : "Mute notification sound & voice alerts"}
                  aria-label={isMuted ? "Unmute notifications" : "Mute notifications"}
                >
                  {isMuted ? <VolumeX size={12} strokeWidth={1.6} /> : <Volume2 size={12} strokeWidth={1.6} />}
                  <span>{isMuted ? "Muted" : "Sound On"}</span>
                </button>
                {executionNotifications.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAllNotifications}
                    className="text-[11px] text-[#686d76] hover:text-[#1a1718] dark:hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
                    title="Clear history"
                  >
                    <Trash2 size={12} strokeWidth={1.6} />
                    <span>Clear</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="sm:hidden flex items-center justify-center w-6 h-6 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  aria-label="Close notification panel"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            <div className="max-h-[65vh] sm:max-h-[70vh] overflow-y-auto p-3 space-y-2.5">
              {/* Pending Approvals & Clarifications */}
              {pausedRuns.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-medium tracking-[0.04em] uppercase text-amber-700 dark:text-amber-400 px-1">
                    Action Required ({pausedRuns.length})
                  </div>
                  {pausedRuns.map((notif) => (
                    <PendingActionCard
                      key={notif.id}
                      question={notif.question}
                      inputType={notif.input_type}
                      reconnectApp={notif.reconnect_app}
                      reconnectRoute={notif.reconnect_route}
                      userId={userId}
                      options={notif.options}
                      busy={busyId === notif.id}
                      error={errors[notif.id]}
                      onResume={(answer) => handleResume(notif, answer)}
                      onApprove={() => handleApprove(notif)}
                      onReject={() => handleReject(notif)}
                    />
                  ))}
                </div>
              )}

              {/* Execution Results */}
              {executionNotifications.length > 0 && (
                <div className="space-y-2">
                  {pausedRuns.length > 0 && (
                    <div className="text-[11px] font-medium tracking-[0.04em] uppercase text-[#686d76] px-1 pt-1 border-t border-black/[0.05] dark:border-white/[0.06]">
                      Workflow Activity
                    </div>
                  )}
                  {executionNotifications.map((n) => {
                    const isInfo = n.status === "info";
                    const isNeedsInput = n.status === "needs_input";
                    const isFailed = n.status === "failed";

                    let iconEl = <CheckCircle2 size={15} strokeWidth={1.6} />;
                    let iconBg = "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";

                    if (isFailed) {
                      iconEl = <AlertCircle size={15} strokeWidth={1.6} />;
                      iconBg = "bg-red-500/10 text-red-600 dark:text-red-400";
                    } else if (isNeedsInput) {
                      iconEl = <HelpCircle size={15} strokeWidth={1.6} />;
                      iconBg = "bg-amber-500/10 text-amber-700 dark:text-amber-400";
                    } else if (isInfo) {
                      iconBg = "bg-[#dceefb] dark:bg-[#46a5d8]/15 text-[#2b6aa3] dark:text-[#7cc2ec]";
                      if (n.triggerType === "scheduled") {
                        iconEl = <Clock size={15} strokeWidth={1.6} />;
                      } else if (n.triggerType === "event_trigger") {
                        iconEl = <Radio size={15} strokeWidth={1.6} />;
                      } else {
                        iconEl = <Zap size={15} strokeWidth={1.6} />;
                      }
                    }

                    return (
                      <div
                        key={n.id}
                        className="group relative flex items-start gap-2.5 p-2.5 rounded-xl border border-black/[0.06] dark:border-white/[0.07] bg-white/60 dark:bg-white/[0.02] hover:bg-white/90 dark:hover:bg-white/[0.05] transition-colors"
                      >
                        <div className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${iconBg}`}>{iconEl}</div>
                        <div className="flex-1 min-w-0 pr-5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 truncate">
                              <h4 className="text-[12.5px] font-medium text-[#1a1718] dark:text-white truncate">
                                {n.title}
                              </h4>
                              {n.triggerType === "scheduled" && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-[#dceefb] dark:bg-[#46a5d8]/15 text-[#1e5587] dark:text-[#8fd0f5]">
                                  <Clock size={9} />
                                  Scheduled
                                </span>
                              )}
                              {n.triggerType === "event_trigger" && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-slate-500/10 text-slate-600 dark:text-slate-300">
                                  <Radio size={9} />
                                  Triggered
                                </span>
                              )}
                            </div>
                            <span className="text-[10.5px] text-[#686d76] dark:text-slate-400 whitespace-nowrap">
                              {formatTimeAgo(n.timestamp)}
                            </span>
                          </div>
                          <p className="text-[12px] text-[#5c616b] dark:text-slate-300 mt-0.5 leading-relaxed">
                            {n.message}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeNotification(n.id)}
                          className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-opacity cursor-pointer"
                          title="Dismiss"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Empty State */}
              {pausedRuns.length === 0 && executionNotifications.length === 0 && (
                <div className="px-4 py-8 text-center text-[13px] text-[#686d76] dark:text-slate-400">
                  <Bell size={20} strokeWidth={1.4} className="mx-auto mb-2 opacity-35" />
                  <p className="font-medium text-[#1a1718] dark:text-slate-200">No new notifications</p>
                  <p className="text-[12px] mt-1">
                    Workflow activity and action items will appear here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
