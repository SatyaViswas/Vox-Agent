import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { X } from "lucide-react";

export default function SlideOver({ open, onClose, title, children }) {
  const { t } = useTranslation();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
    >
      <div
        className="absolute inset-0 bg-black/30 dark:bg-black/55 backdrop-blur-[4px]"
        onClick={onClose}
      />
      <div
        className={`absolute top-0 right-0 md:top-3 md:right-3 md:bottom-3 h-full md:h-[calc(100%-1.5rem)] w-full sm:w-[460px] glass-panel md:rounded-2xl rounded-none border-l md:border border-[#c5d7f2]/80 dark:border-white/[0.1] transition-transform duration-300 ease-out flex flex-col shadow-xl ${
          open ? "translate-x-0" : "translate-x-full md:translate-x-[calc(100%+1rem)]"
        }`}
      >
        <div className="flex items-center justify-between min-h-14 px-5 py-3 border-b border-black/[0.07] dark:border-white/[0.08] shrink-0 pt-[env(safe-area-inset-top,0px)]">
          <h2 className="font-medium text-[15px] tracking-[-0.015em] text-[#1a1718] dark:text-slate-100">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center w-8 h-8 rounded-full border border-black/[0.08] dark:border-white/[0.1] text-[#686d76] dark:text-slate-400 hover:text-[#1a1718] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06] active:scale-95 transition-all touch-manipulation cursor-pointer"
            aria-label={t("slideOver.closePanel")}
          >
            <X size={16} strokeWidth={1.6} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 pb-[calc(env(safe-area-inset-bottom,0px)+5.5rem)] md:pb-5">
          {children}
        </div>
      </div>
    </div>
  );
}
