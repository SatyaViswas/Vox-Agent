import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  Loader2,
  Lock,
  Mail,
  Zap,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import { apiClient } from "../api/client";
import VoxLogo from "../components/shared/VoxLogo";

export default function Auth() {
  const { t } = useTranslation();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const { startGuestSession } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        navigate("/studio");
      } else {
        try {
          await apiClient.post("/auth/signup", { email, password });
        } catch (apiError) {
          throw new Error(apiError.message || t("auth.signupFailed"));
        }

        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) throw signInError;
        navigate("/studio");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = () => {
    startGuestSession();
    navigate("/studio");
  };

  return (
    <div className="min-h-[100dvh] relative flex flex-col justify-between p-4 sm:p-6 pt-[env(safe-area-inset-top,1rem)] pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] bg-[#f3f5f8] dark:bg-[#0d0f13] text-[#1a1718] dark:text-[#f1f3f6]">
      {/* Architectural faint grid & top mist */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-arch-grid opacity-90" />
        <div
          className="absolute inset-x-0 top-0 h-80 dark:hidden"
          style={{
            background:
              "linear-gradient(180deg, rgba(203, 231, 250, 0.45) 0%, rgba(243, 245, 248, 0) 100%)",
          }}
        />
        <div
          className="hidden dark:block absolute inset-x-0 top-0 h-80"
          style={{
            background:
              "radial-gradient(ellipse 70% 90% at 50% 0%, rgba(70, 165, 216, 0.09) 0%, transparent 75%)",
          }}
        />
      </div>

      {/* Top back navigation */}
      <div className="relative z-10 w-full max-w-md mx-auto flex items-center justify-between py-2">
        <Link
          to="/"
          className="glass-pill-rail inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#4a4e57] dark:text-slate-300 hover:text-[#1a1718] dark:hover:text-white active:scale-95 transition-all touch-manipulation py-1.5 px-3 rounded-full"
        >
          <ChevronLeft size={14} strokeWidth={1.6} />
          <span>Home</span>
        </Link>
      </div>

      {/* Card Container */}
      <div className="relative z-10 w-full max-w-[420px] mx-auto my-auto py-4">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#1a1718] dark:bg-white text-white dark:text-[#111317] mb-3.5 shadow-xs">
            <VoxLogo size={20} />
          </div>
          <h1 className="text-[24px] font-light tracking-[-0.025em] mb-1 text-[#1a1718] dark:text-white">
            {t("auth.welcome")}
          </h1>
          <p className="text-[13px] text-[#5c616b] dark:text-slate-400">
            {isLogin ? t("auth.signInSubtitle") : t("auth.signUpSubtitle")}
          </p>
        </div>

        {/* Frosted Form Card */}
        <div className="glass-panel p-6 sm:p-7">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 flex gap-2 text-[12.5px] animate-fade-in">
              <AlertCircle size={15} strokeWidth={1.6} className="shrink-0 mt-0.5" />
              <p className="leading-relaxed">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[12px] font-medium mb-1.5 text-[#373a40] dark:text-slate-300">
                {t("auth.emailLabel")}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7a7f88]">
                  <Mail size={15} strokeWidth={1.6} />
                </div>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/80 dark:bg-black/25 border border-black/[0.09] dark:border-white/[0.1] rounded-xl py-2.5 pl-10 pr-3.5 text-[14px] outline-none focus:border-[#46a5d8] focus:ring-2 focus:ring-[#46a5d8]/20 transition-all placeholder:text-[#9ca3af] min-h-[42px]"
                  placeholder={t("auth.emailPlaceholder")}
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-medium mb-1.5 text-[#373a40] dark:text-slate-300">
                {t("auth.passwordLabel")}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7a7f88]">
                  <Lock size={15} strokeWidth={1.6} />
                </div>
                <input
                  type="password"
                  required
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/80 dark:bg-black/25 border border-black/[0.09] dark:border-white/[0.1] rounded-xl py-2.5 pl-10 pr-3.5 text-[14px] outline-none focus:border-[#46a5d8] focus:ring-2 focus:ring-[#46a5d8]/20 transition-all placeholder:text-[#9ca3af] min-h-[42px]"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-full bg-[#1a1718] dark:bg-white hover:bg-[#2d2b2c] dark:hover:bg-slate-200 active:scale-[0.98] text-white dark:text-[#111317] font-medium text-[13.5px] py-2.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed min-h-[42px] touch-manipulation mt-2 cursor-pointer"
            >
              {loading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <>
                  <span>{isLogin ? t("auth.signIn") : t("auth.createAccount")}</span>
                  <ArrowRight size={15} strokeWidth={1.6} />
                </>
              )}
            </button>
          </form>

          {/* Toggle Sign In / Sign Up */}
          <div className="mt-5 text-center text-[12.5px]">
            <span className="text-[#5c616b] dark:text-slate-400">
              {isLogin ? t("auth.noAccount") : t("auth.hasAccount")}{" "}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
              }}
              className="font-medium text-[#2b6aa3] dark:text-[#7cc2ec] hover:underline py-1 cursor-pointer"
            >
              {isLogin ? t("auth.signUp") : t("auth.switchToSignIn")}
            </button>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <div className="flex-1 border-t border-black/[0.07] dark:border-white/[0.08]" />
            <span className="text-[11px] text-[#7a7f88] uppercase tracking-wider">{t("common.or")}</span>
            <div className="flex-1 border-t border-black/[0.07] dark:border-white/[0.08]" />
          </div>

          {/* Guest Access Capsule */}
          <button
            type="button"
            onClick={handleGuest}
            className="mt-4 w-full flex items-center justify-center gap-2 rounded-full border border-black/[0.1] dark:border-white/[0.12] hover:bg-black/[0.03] dark:hover:bg-white/[0.05] active:scale-[0.98] text-[13px] font-medium text-[#1a1718] dark:text-slate-200 py-2.5 min-h-[40px] transition-all touch-manipulation cursor-pointer"
          >
            <Zap size={14} strokeWidth={1.6} className="text-[#2b6aa3] dark:text-[#7cc2ec]" />
            <span>{t("auth.continueAsGuest")}</span>
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 text-center text-[12px] text-[#7a7f88] py-2">
        <p>Protected by sovereign biometric and token authentication.</p>
      </div>
    </div>
  );
}
