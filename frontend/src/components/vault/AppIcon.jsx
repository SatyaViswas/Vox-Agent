import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function AppIcon({ app, className = "w-10 h-10" }) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);
  const iconUrl = app.logo || `https://logos.composio.dev/api/${app.slug}`;

  if (failed || !iconUrl) {
    return (
      <div
        className={`flex items-center justify-center ${className} rounded-xl bg-[#dceefb]/80 dark:bg-[#46a5d8]/15 text-[#1e5587] dark:text-[#8fd0f5] font-semibold`}
      >
        {app.name[0]}
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center ${className} rounded-xl bg-white p-1.5 border border-black/[0.08] dark:border-white/[0.1]`}>
      <img
        src={iconUrl}
        alt={t("vault.appIcon.logoAlt", { name: app.name })}
        onError={() => setFailed(true)}
        className="w-full h-full object-contain"
      />
    </div>
  );
}
