import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import BottomNav from "./BottomNav";
import Header from "./Header";
import MobileDrawer from "./MobileDrawer";
import GlobalVoiceModal from "./GlobalVoiceModal";
import SettingsModal from "../settings/SettingsModal";
import { useAuth } from "../../context/AuthContext";
import { useBackgroundExecutionMonitor } from "../../hooks/useBackgroundExecutionMonitor";

export default function AppShell() {
  useBackgroundExecutionMonitor();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-[#f3f5f8] dark:bg-[#0d0f13]">
        <div className="animate-spin rounded-full h-7 w-7 border-2 border-black/10 dark:border-white/10 border-t-[#2b6aa3] dark:border-t-[#6cb8e6]" />
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[100dvh] max-w-[100vw] overflow-x-hidden bg-[#f3f5f8] dark:bg-[#0d0f13] text-[#1a1718] dark:text-[#f1f3f6]">
      {/* Architectural faint grid & whispered atmospheric top mist */}
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="absolute inset-0 bg-arch-grid opacity-90" />
        <div
          className="absolute inset-x-0 top-0 h-72 opacity-55 dark:opacity-20"
          style={{
            background:
              "linear-gradient(180deg, rgba(203, 231, 250, 0.42) 0%, rgba(243, 245, 248, 0) 100%)",
          }}
        />
        <div
          className="hidden dark:block absolute inset-x-0 top-0 h-72"
          style={{
            background:
              "radial-gradient(ellipse 70% 100% at 50% 0%, rgba(70, 165, 216, 0.08) 0%, transparent 75%)",
          }}
        />
      </div>

      {/* Desktop Floating Left Pill Rail */}
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />

      {/* Mobile Slide-Over Drawer */}
      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      {/* Global Voice Assistant Sheet / Modal */}
      <GlobalVoiceModal open={voiceModalOpen} onClose={() => setVoiceModalOpen(false)} />

      {/* Global App Settings Modal */}
      <SettingsModal />

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setDrawerOpen(true)} />
        <main className="flex-1 px-3 md:px-7 py-4 md:py-5 pb-[calc(env(safe-area-inset-bottom,0px)+5.5rem)] md:pb-7 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile-Native Floating Bottom Nav with Center Voice FAB */}
      <BottomNav
        onVoiceClick={() => setVoiceModalOpen(true)}
        onMoreClick={() => setDrawerOpen(true)}
      />
    </div>
  );
}
