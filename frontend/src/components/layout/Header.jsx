import { useLocation } from "react-router-dom";
import { Menu, Moon, Settings, Sun, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import { useTheme } from "../../context/ThemeContext";
import NotificationsDropdown from "./NotificationsDropdown";
import VoxLogo from "../shared/VoxLogo";

export default function Header({ onMenuClick }) {
  const { isGuest, isAuthenticated } = useAuth();
  const { openSettings } = useSettings();
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();
  const location = useLocation();

  const getPageTitle = (pathname) => {
    if (pathname.startsWith("/studio")) return "Agent Studio";
    if (pathname.startsWith("/agents")) return "My Agents";
    if (pathname.startsWith("/vault")) return "App Vault";
    if (pathname.startsWith("/knowledge")) return "Knowledge Hub";
    if (pathname.startsWith("/notes")) return "Vault Notes";
    return "VoxAgent";
  };
  const pageTitle = getPageTitle(location.pathname);

  return (
    <header className="sticky top-0 z-30 flex items-center px-4 md:px-7 pt-[env(safe-area-inset-top,0px)] h-[calc(3.5rem+env(safe-area-inset-top,0px))] md:h-16 md:bg-transparent bg-[#fafafa]/85 dark:bg-[#111317]/85 md:backdrop-blur-none backdrop-blur-xl border-b md:border-b-0 border-black/[0.06] dark:border-white/[0.08] transition-all">
      {/* Mobile-Native App Bar (< md) */}
      <div className="md:hidden flex items-center justify-between w-full">
        <div className="flex items-center gap-2.5">
          <button
            onClick={onMenuClick}
            className="flex items-center justify-center w-9 h-9 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 active:scale-90 transition-transform"
            aria-label="Open navigation menu"
          >
            <Menu size={19} strokeWidth={1.6} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#1a1718] dark:bg-white flex items-center justify-center text-white dark:text-[#111317] shadow-xs">
              <VoxLogo size={14} />
            </div>
            <span className="font-semibold text-base tracking-tight text-[#1a1718] dark:text-white">
              VoxAgent<span className="text-[#46a5d8]">.</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <NotificationsDropdown />

          <button
            type="button"
            onClick={() => openSettings("account")}
            className="flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
            aria-label="Open account settings"
            title="Account & Settings"
          >
            {isGuest ? (
              <div className="w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/10 flex items-center justify-center text-slate-600 dark:text-slate-300 text-xs font-semibold">
                <User size={15} strokeWidth={1.6} />
              </div>
            ) : (
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#1a1718] dark:bg-white text-white dark:text-[#111317] text-xs font-semibold">
                U
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Desktop Floating Utility Header (>= md) */}
      <div className="hidden md:flex items-center justify-between gap-4 w-full">
        <div className="flex items-center gap-2.5">
          <span className="text-[12px] font-medium tracking-[0.02em] text-[#686d76] dark:text-slate-400">
            VoxAgent
          </span>
          <span className="text-[#b8bec8] dark:text-slate-600">/</span>
          <h1 className="font-normal text-[17px] tracking-[-0.015em] text-[#1a1718] dark:text-slate-100">
            {pageTitle}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {/* Status Capsule */}
          <div className="flex items-center gap-2 rounded-full px-3 min-h-[34px] text-[12px] font-medium glass">
            <span
              className={`inline-block w-1.5 h-1.5 rounded-full ${
                isAuthenticated ? "bg-emerald-500" : "bg-emerald-500/90"
              }`}
            />
            <span className="text-[#4a4e57] dark:text-slate-300">
              {isAuthenticated ? t("header.loggedIn") : t("header.guestSession")}
            </span>
          </div>

          {/* Quick Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t("header.toggleTheme")}
            title={theme === "dark" ? "Switch to Light Porcelain" : "Switch to Smoked Obsidian"}
            className="flex items-center justify-center w-8.5 h-8.5 rounded-full glass text-[#5c616b] dark:text-slate-300 hover:text-[#1a1718] dark:hover:text-white transition-colors cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun size={15} strokeWidth={1.6} />
            ) : (
              <Moon size={15} strokeWidth={1.6} />
            )}
          </button>

          {/* Settings Shortcut Pill */}
          <button
            type="button"
            onClick={() => openSettings("general")}
            aria-label="Open settings"
            title="App Settings (Theme, Language, Voice)"
            className="flex items-center justify-center w-8.5 h-8.5 rounded-full glass text-[#5c616b] dark:text-slate-300 hover:text-[#1a1718] dark:hover:text-white transition-colors cursor-pointer"
          >
            <Settings size={15} strokeWidth={1.6} />
          </button>

          <NotificationsDropdown />

          {/* Account Pill */}
          <button
            type="button"
            onClick={() => openSettings("account")}
            className="flex items-center gap-1.5 rounded-full glass px-3 min-h-[34px] text-[12px] font-medium text-[#1a1718] dark:text-slate-100 hover:border-[#9abce8] dark:hover:border-white/20 transition-all cursor-pointer"
            title="Account Profile & Settings"
          >
            {isGuest ? (
              <>
                <User size={13} strokeWidth={1.6} className="text-[#2b6aa3] dark:text-[#7cc2ec]" />
                <span>Account</span>
              </>
            ) : (
              <>
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#1a1718] dark:bg-white text-white dark:text-[#111317] text-[10px] font-semibold">
                  U
                </span>
                <span>Profile</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
