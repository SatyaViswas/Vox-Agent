import { NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronsLeft, ChevronsRight, LogOut, LogIn, Settings } from "lucide-react";
import { NAV_ITEMS } from "../../config/nav";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import VoxLogo from "../shared/VoxLogo";

export default function Sidebar({ collapsed, onToggle }) {
  const { isGuest, signOut } = useAuth();
  const { openSettings } = useSettings();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleAuthAction = async () => {
    if (isGuest) {
      navigate("/auth");
    } else {
      await signOut();
      navigate("/");
    }
  };

  return (
    <aside
      aria-label="Primary navigation"
      className={`hidden md:flex flex-col justify-between shrink-0 sticky top-4 h-[calc(100dvh-2rem)] my-4 ml-4 z-20 transition-[width] duration-200 ease-out ${
        collapsed ? "w-[56px] items-center" : "w-[208px]"
      }`}
    >
      {/* Top Floating Frosted Navigation Capsule */}
      <div
        className={`glass-pill-rail flex flex-col overflow-hidden transition-all duration-200 ${
          collapsed ? "w-[56px] rounded-[28px] py-2.5 px-2 items-center gap-2" : "w-full rounded-[24px] p-2.5 gap-2"
        }`}
      >
        {/* Brand Header */}
        <button
          type="button"
          onClick={() => navigate("/")}
          title="VoxAgent Home"
          className={`flex items-center gap-2.5 rounded-full transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.04] cursor-pointer ${
            collapsed ? "justify-center w-10 h-10 p-0" : "px-2.5 py-2 w-full"
          }`}
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#1a1718] dark:bg-white text-white dark:text-[#111317] shrink-0 shadow-xs">
            <VoxLogo size={17} />
          </div>
          {!collapsed && (
            <span className="font-medium text-[15px] tracking-[-0.02em] text-[#1a1718] dark:text-slate-100 whitespace-nowrap">
              VoxAgent<span className="text-[#46a5d8]">.</span>
            </span>
          )}
        </button>

        <div className={`h-px bg-black/[0.06] dark:bg-white/[0.07] ${collapsed ? "w-6" : "mx-2"}`} />

        {/* Route Links */}
        <nav className={`flex flex-col gap-1 ${collapsed ? "items-center w-full" : "w-full"}`}>
          {NAV_ITEMS.map(({ to, labelKey, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={collapsed ? t(labelKey) : undefined}
              className={({ isActive }) =>
                `group flex items-center gap-2.5 transition-all duration-150 ${
                  collapsed
                    ? "justify-center w-10 h-10 rounded-full"
                    : "rounded-full px-3 min-h-[38px] py-1.5 text-[13px]"
                } ${
                  isActive
                    ? "bg-[#dceefb]/85 dark:bg-[#46a5d8]/15 text-[#1e5587] dark:text-[#8fd0f5] font-medium shadow-[inset_0_0_0_1px_rgba(70,165,216,0.22)]"
                    : "text-[#5c616b] dark:text-slate-400 hover:text-[#1a1718] dark:hover:text-slate-100 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] font-normal"
                }`
              }
            >
              <Icon size={17} strokeWidth={1.55} className="shrink-0" />
              {!collapsed && <span className="truncate">{t(labelKey)}</span>}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom Detached Floating Utility Pills */}
      <div
        className={`flex flex-col gap-2 ${
          collapsed ? "items-center w-[56px]" : "w-full"
        }`}
      >
        {/* Settings + Auth Capsule */}
        <div
          className={`glass-pill-rail flex flex-col gap-1 transition-all duration-200 ${
            collapsed ? "w-[56px] rounded-[28px] p-2 items-center" : "w-full rounded-[22px] p-2"
          }`}
        >
          <button
            type="button"
            onClick={() => openSettings("general")}
            title={collapsed ? "Settings" : undefined}
            className={`flex items-center gap-2.5 text-[#5c616b] dark:text-slate-400 hover:text-[#1a1718] dark:hover:text-slate-100 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors cursor-pointer ${
              collapsed
                ? "justify-center w-10 h-10 rounded-full"
                : "rounded-full px-3 min-h-[36px] py-1.5 text-[13px] font-normal w-full"
            }`}
          >
            <Settings size={16} strokeWidth={1.55} className="shrink-0" />
            {!collapsed && <span className="truncate">Settings</span>}
          </button>

          <button
            type="button"
            onClick={handleAuthAction}
            title={collapsed ? (isGuest ? t("nav.signIn") : t("nav.logOut")) : undefined}
            className={`flex items-center gap-2.5 text-[#5c616b] dark:text-slate-400 hover:text-[#1a1718] dark:hover:text-slate-100 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors cursor-pointer ${
              collapsed
                ? "justify-center w-10 h-10 rounded-full"
                : "rounded-full px-3 min-h-[36px] py-1.5 text-[13px] font-normal w-full"
            }`}
          >
            {isGuest ? (
              <LogIn size={16} strokeWidth={1.55} className="shrink-0" />
            ) : (
              <LogOut size={16} strokeWidth={1.55} className="shrink-0" />
            )}
            {!collapsed && <span className="truncate">{isGuest ? t("nav.signIn") : t("nav.logOut")}</span>}
          </button>
        </div>

        {/* Collapse / Expand Detached Pill */}
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Expand navigation rail" : t("nav.collapse")}
          title={collapsed ? "Expand sidebar" : t("nav.collapse")}
          className={`glass-pill-rail flex items-center text-[#686d76] dark:text-slate-400 hover:text-[#1a1718] dark:hover:text-slate-100 transition-all cursor-pointer ${
            collapsed
              ? "justify-center w-10 h-10 rounded-full"
              : "justify-between px-4 min-h-[36px] py-1.5 rounded-full text-[12px] font-medium w-full"
          }`}
        >
          {!collapsed && <span>{t("nav.collapse")}</span>}
          {collapsed ? (
            <ChevronsRight size={15} strokeWidth={1.6} />
          ) : (
            <ChevronsLeft size={15} strokeWidth={1.6} />
          )}
        </button>
      </div>
    </aside>
  );
}
