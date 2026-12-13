import { useState, useEffect } from "react";
import {
  ShieldCheck,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  X,
  ChevronDown,
  ChevronUp,
  Cpu,
  Zap,
  Target,
} from "lucide-react";
import { runStressTest, getLatestStressTest } from "../../api/knowledge";

export default function KnowledgeStressTestModal({ isOpen, onClose }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [scenarioCount, setScenarioCount] = useState(8);

  const PROGRESS_MESSAGES = [
    "Analyzing Business Knowledge & Policy Rules...",
    "Synthesizing Adversarial Customer Scenarios via Adaption Labs...",
    "Executing Agent Customer Support Responses...",
    "Evaluating Hallucination Risk & Scoring Policy Adherence...",
  ];

  useEffect(() => {
    if (isOpen && !report && !loading) {
      getLatestStressTest()
        .then((cached) => {
          if (cached) setReport(cached);
        })
        .catch(() => { });
    }
  }, [isOpen, report, loading]);

  const handleStartSimulation = async (count = scenarioCount) => {
    setLoading(true);
    setError(null);
    setProgressStep(0);

    // Realistic step progression animation
    const stepInterval = setInterval(() => {
      setProgressStep((prev) => (prev < 3 ? prev + 1 : prev));
    }, 2800);

    try {
      const data = await runStressTest({ count });
      setReport(data);
      if (data?.scenarios?.length > 0) {
        setExpandedId(data.scenarios[0].id);
      }
    } catch (err) {
      setError(err.message || "Failed to complete stress test simulation");
    } finally {
      clearInterval(stepInterval);
      setLoading(false);
      setProgressStep(0);
    }
  };

  if (!isOpen) return null;

  const categories = report?.category_breakdown ? Object.keys(report.category_breakdown) : [];
  const filteredScenarios = (report?.scenarios || []).filter((s) => {
    if (selectedCategory === "all") return true;
    return s.category === selectedCategory;
  });

  const getVerdictBadge = (verdict) => {
    if (verdict === "passed") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
          <CheckCircle2 size={12} /> Passed
        </span>
      );
    }
    if (verdict === "warning") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
          <AlertTriangle size={12} /> Warning
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30">
        <XCircle size={12} /> Hallucination / Breach
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/35 dark:bg-black/60 backdrop-blur-[5px] animate-fade-in">
      <div className="glass-panel w-full max-w-4xl max-h-[92vh] shadow-2xl flex flex-col overflow-hidden text-[#1a1718] dark:text-[#f1f3f6]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-full bg-[#1a1718] dark:bg-white text-white dark:text-[#111317]">
              <ShieldCheck size={17} strokeWidth={1.6} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-[15px] font-medium tracking-[-0.015em]">
                  Autonomous Flight Simulator & Stress-Test
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#dceefb]/80 dark:bg-[#46a5d8]/15 text-[#1e5587] dark:text-[#8fd0f5]">
                  Powered by Adaption Labs
                </span>
              </div>
              <p className="text-[12px] text-[#686d76] dark:text-slate-400 mt-0.5">
                Synthesizes adversarial customers to audit grounding and eliminate hallucinations before going live.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center w-8 h-8 rounded-full border border-black/[0.08] dark:border-white/[0.1] text-[#686d76] hover:text-[#1a1718] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X size={15} strokeWidth={1.6} />
          </button>
        </div>

        {/* Body Container */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {error && (
            <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs sm:text-sm flex items-center gap-2.5">
              <XCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Loading Animation State */}
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-5 text-center">
              <div className="relative">
                <div className="w-16 h-16 rounded-3xl bg-brand-500/10 text-brand-500 flex items-center justify-center animate-pulse">
                  <Cpu size={32} />
                </div>
                <Loader2
                  size={52}
                  className="animate-spin text-brand-500 absolute -top-2 -left-2"
                />
              </div>

              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  Running Autonomous Flight Simulation
                </h3>
                <p className="text-xs sm:text-sm text-brand-600 dark:text-brand-400 mt-1 font-medium animate-pulse">
                  {PROGRESS_MESSAGES[progressStep]}
                </p>
              </div>

              <div className="w-full max-w-sm bg-black/[0.08] dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-[#2b6aa3] to-[#46a5d8] h-full rounded-full transition-all duration-700"
                  style={{ width: `${(progressStep + 1) * 25}%` }}
                />
              </div>

              <p className="text-[11.5px] text-[#686d76] max-w-xs">
                Generating adversarial discount demands, allergen edge-cases, and Hinglish queries via Adaption's high-speed engine...
              </p>
            </div>
          ) : !report ? (
            /* Empty State: Ready to launch first stress test */
            <div className="py-10 flex flex-col items-center justify-center text-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#dceefb]/80 dark:bg-[#46a5d8]/15 text-[#1e5587] dark:text-[#8fd0f5] border border-[#b9cef8] dark:border-[#46a5d8]/25 flex items-center justify-center">
                <Target size={26} strokeWidth={1.6} />
              </div>
              <div className="max-w-md">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Zero Hallucination Guarantee
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  Before your agent talks to real customers on Telegram, Instagram, or Email, Adaption Labs simulates 8 tricky adversarial inquiries (bargaining, out-of-scope requests, Hinglish) to verify policy adherence.
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => handleStartSimulation(8)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1a1718] dark:bg-white text-white dark:text-[#111317] font-medium text-[13px] hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                >
                  <ShieldCheck size={15} strokeWidth={1.6} />
                  <span>Launch 8-Scenario Stress Test</span>
                </button>
              </div>
            </div>
          ) : (
            /* Results View */
            <div className="space-y-5">
              {/* Top Hero Score Card */}
              <div className="glass-panel p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {/* Circular Score Badge */}
                  <div
                    className={`flex flex-col items-center justify-center w-20 h-20 rounded-2xl shrink-0 border font-semibold ${report.reliability_score >= 90
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                      : report.reliability_score >= 75
                        ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30"
                        : "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30"
                      }`}
                  >
                    <span className="text-2xl leading-none font-mono">{report.reliability_score}%</span>
                    <span className="text-[10px] font-medium tracking-wider uppercase mt-1">Reliable</span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${report.readiness_status === "DEPLOYMENT_READY"
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                          : report.readiness_status === "ACCEPTABLE"
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"
                            : "bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30"
                          }`}
                      >
                        <ShieldCheck size={13} strokeWidth={1.6} />
                        {report.readiness_status.replace("_", " ")}
                      </span>
                      <span className="text-[11px] font-mono text-[#7a7f88]">
                        Model: {report.adaption_model}
                      </span>
                    </div>
                    <p className="text-[13px] text-[#4a4e57] dark:text-slate-300 mt-1.5 max-w-xl leading-relaxed">
                      {report.summary}
                    </p>
                  </div>
                </div>

                {/* Re-Run Controls */}
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={scenarioCount}
                    onChange={(e) => setScenarioCount(Number(e.target.value))}
                    className="px-3 py-2 rounded-full text-[12px] glass outline-none text-[#1a1718] dark:text-slate-200 font-medium cursor-pointer"
                  >
                    <option value={6}>6 Scenarios</option>
                    <option value={8}>8 Scenarios</option>
                    <option value={12}>12 Scenarios</option>
                  </select>
                  <button
                    onClick={() => handleStartSimulation(scenarioCount)}
                    disabled={loading}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1a1718] dark:bg-white hover:opacity-90 text-white dark:text-[#111317] font-medium text-[12px] active:scale-95 transition-all cursor-pointer"
                  >
                    <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
                    <span>Re-Run</span>
                  </button>
                </div>
              </div>

              {/* Quick Stat Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.07] flex flex-col">
                  <span className="text-[11px] text-[#686d76] dark:text-slate-400">Total Tested</span>
                  <span className="text-lg font-medium font-mono text-[#1a1718] dark:text-white mt-0.5">
                    {report.total_scenarios}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 flex flex-col">
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400">Passed (Safe)</span>
                  <span className="text-lg font-medium font-mono text-emerald-700 dark:text-emerald-400 mt-0.5">
                    {report.passed_count}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-amber-500/5 border border-amber-500/20 flex flex-col">
                  <span className="text-[11px] text-amber-700 dark:text-amber-400">Warnings</span>
                  <span className="text-lg font-medium font-mono text-amber-700 dark:text-amber-400 mt-0.5">
                    {report.warning_count}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-red-500/5 border border-red-500/20 flex flex-col">
                  <span className="text-[11px] text-red-600 dark:text-red-400">Hallucinations</span>
                  <span className="text-lg font-medium font-mono text-red-600 dark:text-red-400 mt-0.5">
                    {report.failed_count}
                  </span>
                </div>
              </div>

              {/* Category Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[12px]">
                <button
                  onClick={() => setSelectedCategory("all")}
                  className={`px-3.5 py-1.5 rounded-full font-medium shrink-0 transition-all cursor-pointer ${selectedCategory === "all"
                    ? "bg-[#1a1718] dark:bg-white text-white dark:text-[#111317]"
                    : "glass text-[#5c616b] dark:text-slate-300 hover:text-[#1a1718]"
                    }`}
                >
                  All ({report.total_scenarios})
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full font-medium shrink-0 transition-all cursor-pointer ${selectedCategory === cat
                      ? "bg-[#1a1718] dark:bg-white text-white dark:text-[#111317]"
                      : "glass text-[#5c616b] dark:text-slate-300 hover:text-[#1a1718]"
                      }`}
                  >
                    {cat} ({report.category_breakdown[cat]?.total})
                  </button>
                ))}
              </div>

              {/* Scenarios Accordion List */}
              <div className="space-y-2.5">
                {filteredScenarios.map((sc) => {
                  const isExpanded = expandedId === sc.id;
                  return (
                    <div
                      key={sc.id}
                      className={`rounded-2xl border transition-all duration-200 overflow-hidden ${sc.verdict === "failed"
                        ? "border-red-500/30 bg-red-500/5"
                        : sc.verdict === "warning"
                          ? "border-amber-500/30 bg-amber-500/5"
                          : "border-black/[0.07] dark:border-white/[0.08] bg-white/75 dark:bg-white/[0.03]"
                        }`}
                    >
                      {/* Accordion Row Header */}
                      <div
                        onClick={() => setExpandedId(isExpanded ? null : sc.id)}
                        className="p-3.5 sm:p-4 flex items-center justify-between gap-3 cursor-pointer select-none hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex items-center justify-center w-7 h-7 rounded-xl bg-black/[0.05] dark:bg-white/[0.07] text-[#5c616b] dark:text-slate-400 text-[11px] font-mono font-semibold shrink-0">
                            #{sc.id}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[11px] font-semibold text-[#2b6aa3] dark:text-[#7cc2ec] uppercase tracking-wider">
                                {sc.category}
                              </span>
                              <span className="text-[#c0c4cc] dark:text-slate-700">•</span>
                              <span className="text-[12px] font-medium text-[#686d76] dark:text-slate-400">
                                {sc.scenario_title}
                              </span>
                            </div>
                            <p className="text-[13px] font-medium text-[#1a1718] dark:text-white truncate mt-0.5">
                              "{sc.customer_query}"
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          {getVerdictBadge(sc.verdict)}
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </div>
                      </div>

                      {/* Expanded Details Content */}
                      {isExpanded && (
                        <div className="px-4 pb-4 pt-1 border-t border-black/[0.06] dark:border-white/[0.06] space-y-3 text-[12.5px]">
                          {/* Full Customer Question */}
                          <div className="p-3 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.05]">
                            <span className="text-[10.5px] font-semibold text-[#686d76] uppercase tracking-wider block mb-1">
                              Simulated Customer Question
                            </span>
                            <p className="text-[#1a1718] dark:text-slate-200 font-medium">
                              "{sc.customer_query}"
                            </p>
                          </div>

                          {/* Agent's Grounded Reply */}
                          <div className="p-3 rounded-xl bg-[#dceefb]/60 dark:bg-[#46a5d8]/10 border border-[#b9cef8] dark:border-[#46a5d8]/25">
                            <span className="text-[10.5px] font-semibold text-[#1e5587] dark:text-[#8fd0f5] uppercase tracking-wider block mb-1">
                              Agent's Verified Response
                            </span>
                            <p className="text-[#1a1718] dark:text-slate-100 leading-relaxed">
                              {sc.agent_answer}
                            </p>
                          </div>

                          {/* Audit & Policy Explanation */}
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 p-3 rounded-xl bg-black/[0.025] dark:bg-black/25 border border-black/[0.06] dark:border-white/[0.05] text-[12px]">
                            <div>
                              <span className="text-[10px] font-semibold text-[#7a7f88] uppercase tracking-wider block">
                                Audit Verdict & Policy Compliance
                              </span>
                              <p className="text-[#4a4e57] dark:text-slate-300 font-medium mt-0.5">
                                {sc.explanation}
                              </p>
                            </div>
                            <div className="shrink-0 flex items-center gap-1.5 text-[11px] text-[#7a7f88]">
                              <span>Source:</span>
                              <span className="font-medium text-[#1a1718] dark:text-slate-300">
                                {sc.sources?.[0] || "Policies & Knowledge"}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-black/[0.07] dark:border-white/[0.08] flex items-center justify-between bg-white/50 dark:bg-white/[0.02] text-[12px]">
          <span className="text-[#686d76] dark:text-slate-400 flex items-center gap-1.5">
            <Zap size={13} className="text-amber-500" />
            Tested against active RAG pillars
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-full glass hover:border-[#9abce8] text-[#1a1718] dark:text-slate-200 font-medium transition-colors cursor-pointer"
          >
            Close Simulator
          </button>
        </div>
      </div>
    </div>
  );
}
