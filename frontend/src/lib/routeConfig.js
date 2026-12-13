import { Cpu, GitBranch, Globe, Plug, Rocket, Send, Webhook } from "lucide-react";

export const ROUTE_CONFIG = {
  browser_agent: {
    label: "Browser Agent",
    icon: Globe,
    classes: "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-400/30",
    dot: "bg-slate-500",
  },
  composio_api: {
    label: "Composio API",
    icon: Plug,
    classes: "bg-[#dceefb]/80 text-[#1e5587] dark:bg-[#46a5d8]/15 dark:text-[#8fd0f5] border-[#b9cef8] dark:border-[#46a5d8]/30",
    dot: "bg-[#2b6aa3] dark:bg-[#46a5d8]",
  },
  http_webhook: {
    label: "HTTP Webhook",
    icon: Webhook,
    classes: "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/25",
    dot: "bg-teal-500",
  },
  git_client: {
    label: "Local Git",
    icon: GitBranch,
    classes: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
    dot: "bg-emerald-500",
  },
  deploy_client: {
    label: "Cloud Deploy",
    icon: Rocket,
    classes: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25",
    dot: "bg-sky-500",
  },
  ai_generate: {
    label: "VoxAgent AI",
    icon: Cpu,
    classes: "bg-[#e7f2fb] text-[#2b6aa3] dark:bg-[#46a5d8]/15 dark:text-[#7cc2ec] border-[#c5d7f2] dark:border-[#46a5d8]/30",
    dot: "bg-[#46a5d8]",
  },
  telegram_client: {
    label: "Telegram Client",
    icon: Send,
    classes: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25",
    dot: "bg-sky-500",
  },
};

export function getRouteConfig(route) {
  return (
    ROUTE_CONFIG[route] || {
      label: route || "Unknown",
      icon: Webhook,
      classes: "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/25",
      dot: "bg-slate-400",
    }
  );
}
