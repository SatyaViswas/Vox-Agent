export default function Switch({ checked, onChange, disabled, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex items-center w-9 h-5 rounded-full border transition-colors duration-200 shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
        checked
          ? "bg-[#2b6aa3] dark:bg-[#46a5d8] border-[#2b6aa3]/80 dark:border-[#46a5d8]/80"
          : "bg-black/[0.08] dark:bg-white/[0.12] border-black/[0.08] dark:border-white/[0.12]"
      }`}
    >
      <span
        className={`inline-block w-3.5 h-3.5 rounded-full bg-white shadow-xs transform transition-transform duration-200 ${
          checked ? "translate-x-[18px]" : "translate-x-[2px]"
        }`}
      />
    </button>
  );
}
