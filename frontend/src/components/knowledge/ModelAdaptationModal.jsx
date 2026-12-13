import { useState, useEffect, useRef } from "react";
import {
  Cpu,
  Zap,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Play,
  RotateCw,
  X,
  Layers,
  Sliders,
  Activity,
} from "lucide-react";
import VoxLogo from "../shared/VoxLogo";
import {
  getAdaptationStats,
  getTrainableModels,
  recommendHyperparameters,
  launchTraining,
  getTrainingRuns,
  cancelTrainingRun,
} from "../../api/adaptation";

export default function ModelAdaptationModal({ isOpen, onClose }) {
  const [stats, setStats] = useState(null);
  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState("Qwen/Qwen3.5-2B");
  const [maxIterations, setMaxIterations] = useState(1);
  const [targetWinRate, setTargetWinRate] = useState(0.7);
  const [autoAugment, setAutoAugment] = useState(true);

  const [recommendedHp, setRecommendedHp] = useState(null);
  const [loadingHp, setLoadingHp] = useState(false);

  const [runs, setRuns] = useState([]);
  const [loadingRuns, setLoadingRuns] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const pollIntervalRef = useRef(null);

  // Initial load when modal opens
  useEffect(() => {
    if (!isOpen) return;

    setError(null);
    setSuccessMessage(null);

    // 1. Fetch stats
    getAdaptationStats()
      .then((data) => setStats(data))
      .catch((err) => console.warn("Failed to load adaptation stats:", err));

    // 2. Fetch models
    getTrainableModels()
      .then((data) => {
        if (data?.length > 0) {
          setModels(data);
          const hasQwen = data.some((m) => m.id === "Qwen/Qwen3.5-2B");
          if (hasQwen) setSelectedModel("Qwen/Qwen3.5-2B");
          else setSelectedModel(data[0].id);
        }
      })
      .catch((err) => console.warn("Failed to load models:", err));

    // 3. Fetch runs
    fetchRuns();
  }, [isOpen]);

  // Polling active runs
  useEffect(() => {
    if (!isOpen) {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      return;
    }

    const hasActiveRun = runs.some((r) => r.status === "running" || r.status === "pending");
    if (hasActiveRun) {
      if (!pollIntervalRef.current) {
        pollIntervalRef.current = setInterval(() => {
          fetchRuns(true);
        }, 5000);
      }
    } else {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    }

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, [isOpen, runs]);

  const fetchRuns = async (silent = false) => {
    if (!silent) setLoadingRuns(true);
    try {
      const data = await getTrainingRuns();
      setRuns(data || []);
    } catch (err) {
      if (!silent) setError(err.message || "Failed to load runs");
    } finally {
      if (!silent) setLoadingRuns(false);
    }
  };

  const handleRecommendHyperparams = async () => {
    setLoadingHp(true);
    setError(null);
    try {
      const rec = await recommendHyperparameters({
        datasetId: runs[0]?.dataset_id || "default",
        model: selectedModel,
        augmentationDomainRows: autoAugment ? 960 : 0,
      });
      setRecommendedHp(rec?.hyperparams || null);
    } catch (err) {
      setError(err.message || "Failed to fetch hyperparameter recommendation");
    } finally {
      setLoadingHp(false);
    }
  };

  const handleLaunchTraining = async () => {
    setLaunching(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const res = await launchTraining({
        model: selectedModel,
        maxIterations,
        targetWinRate,
        autoAugment,
      });
      setSuccessMessage(res.message || "Training run launched successfully!");
      if (res.run) {
        setRuns((prev) => [res.run, ...prev.filter((r) => r.id !== res.run.id)]);
      }
    } catch (err) {
      setError(err.message || "Failed to launch training run");
    } finally {
      setLaunching(false);
    }
  };

  const handleCancelRun = async (runId) => {
    try {
      const res = await cancelTrainingRun(runId);
      if (res) {
        setRuns((prev) =>
          prev.map((r) => (r.id === runId ? { ...r, status: "cancelled" } : r))
        );
      }
    } catch (err) {
      setError(err.message || "Failed to cancel run");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/35 dark:bg-black/60 backdrop-blur-[5px] animate-fade-in">
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col glass-panel shadow-2xl overflow-hidden text-[#1a1718] dark:text-[#f1f3f6]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#dceefb]/80 dark:bg-[#46a5d8]/15 text-[#1e5587] dark:text-[#8fd0f5] border border-[#b9cef8] dark:border-[#46a5d8]/25 flex items-center justify-center">
              <Cpu size={17} strokeWidth={1.6} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[15.5px] font-medium tracking-[-0.015em]">
                  Adaption AutoScientist Fine-Tuning
                </h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Auto-Optimization Loop
                </span>
              </div>
              <p className="text-[12px] text-[#686d76] dark:text-slate-400 mt-0.5">
                Self-supervised model refinement from production trajectories with automated hyperparameter derivation.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-black/[0.08] dark:border-white/[0.1] flex items-center justify-center text-[#686d76] hover:text-[#1a1718] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X size={15} strokeWidth={1.6} />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.08]">
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-[#686d76] dark:text-slate-400">Harvested Samples</span>
                <Layers className="w-4 h-4 text-[#2b6aa3] dark:text-[#7cc2ec]" strokeWidth={1.6} />
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-xl font-medium font-mono text-[#1a1718] dark:text-slate-100">
                  {stats?.total_trajectories || 39}
                </span>
                <span className="text-[11px] text-[#7a7f88] font-medium">records</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.08]">
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-[#686d76] dark:text-slate-400">Apps Covered</span>
                <Zap className="w-4 h-4 text-amber-500" strokeWidth={1.6} />
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-xl font-medium font-mono text-[#1a1718] dark:text-slate-100">
                  {stats?.unique_apps_count || 27}
                </span>
                <span className="text-[11px] text-[#7a7f88] font-medium">integrations</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.08]">
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-[#686d76] dark:text-slate-400">Readiness</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" strokeWidth={1.6} />
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-[13px] font-medium text-emerald-700 dark:text-emerald-400">
                  AutoScientist Ready
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.08]">
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-[#686d76] dark:text-slate-400">Active Loops</span>
                <Activity className="w-4 h-4 text-[#46a5d8]" strokeWidth={1.6} />
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-xl font-medium font-mono text-[#1a1718] dark:text-slate-100">
                  {runs.filter((r) => r.status === "running").length}
                </span>
                <span className="text-[11px] text-[#7a7f88] font-medium">running</span>
              </div>
            </div>
          </div>

          {/* Feedback messages */}
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-3 text-rose-700 dark:text-rose-300 text-[13px]">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-emerald-700 dark:text-emerald-300 text-[13px]">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Training Configuration Panel */}
          <div className="surface-well p-5 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#2b6aa3] dark:text-[#7cc2ec]" strokeWidth={1.6} />
                <h3 className="text-[13.5px] font-medium text-[#1a1718] dark:text-slate-100">
                  Training Configuration
                </h3>
              </div>
              <button
                type="button"
                onClick={handleRecommendHyperparams}
                disabled={loadingHp}
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#2b6aa3] dark:text-[#7cc2ec] hover:opacity-80 transition-opacity cursor-pointer"
              >
                {loadingHp ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <VoxLogo size={13} />
                )}
                Inspect AutoScientist Recommendation
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Model Select */}
              <div className="space-y-1.5">
                <label className="text-[11.5px] font-medium text-[#5c616b] dark:text-slate-400">
                  Target Foundation Model
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full px-3 py-2 text-[12px] rounded-xl bg-white/85 dark:bg-[#11141a] border border-black/[0.09] dark:border-white/[0.1] text-[#1a1718] dark:text-slate-100 focus:outline-none focus:border-[#46a5d8] cursor-pointer"
                >
                  {models.length > 0 ? (
                    models.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.display_name} ({m.api_model_size || m.model_size})
                        {m.train_with_reasoning ? " • Reasoning" : ""}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="Qwen/Qwen3.5-2B">Qwen3.5 2B (Reasoning, LoRA+Full)</option>
                      <option value="Qwen/Qwen3.5-4B">Qwen3.5 4B (Reasoning, 262k)</option>
                      <option value="google/gemma-3-4b-pt">Gemma 3 4B PT</option>
                      <option value="openai/gpt-oss-20b">gpt-oss (20B)</option>
                    </>
                  )}
                </select>
              </div>

              {/* Max Iterations */}
              <div className="space-y-1.5">
                <label className="text-[11.5px] font-medium text-[#5c616b] dark:text-slate-400">
                  Max Iterations
                </label>
                <select
                  value={maxIterations}
                  onChange={(e) => setMaxIterations(Number(e.target.value))}
                  className="w-full px-3 py-2 text-[12px] rounded-xl bg-white/85 dark:bg-[#11141a] border border-black/[0.09] dark:border-white/[0.1] text-[#1a1718] dark:text-slate-100 focus:outline-none focus:border-[#46a5d8] cursor-pointer"
                >
                  <option value={1}>1 Iteration (Fastest convergence)</option>
                  <option value={2}>2 Iterations (Deep exploration)</option>
                  <option value={3}>3 Iterations (Production full run)</option>
                </select>
              </div>

              {/* Target Win Rate */}
              <div className="space-y-1.5">
                <label className="text-[11.5px] font-medium text-[#5c616b] dark:text-slate-400">
                  Target Win Rate (Early Stop)
                </label>
                <select
                  value={targetWinRate}
                  onChange={(e) => setTargetWinRate(Number(e.target.value))}
                  className="w-full px-3 py-2 text-[12px] rounded-xl bg-white/85 dark:bg-[#11141a] border border-black/[0.09] dark:border-white/[0.1] text-[#1a1718] dark:text-slate-100 focus:outline-none focus:border-[#46a5d8] cursor-pointer"
                >
                  <option value={0.7}>70% Win Rate (Standard)</option>
                  <option value={0.8}>80% Win Rate (High Precision)</option>
                  <option value={0.9}>90% Win Rate (Ultra Rigorous)</option>
                </select>
              </div>
            </div>

            {/* Recommended Hyperparameters Disclosure */}
            {recommendedHp && (
              <div className="p-3.5 rounded-xl bg-[#dceefb]/60 dark:bg-[#46a5d8]/10 border border-[#b9cef8] dark:border-[#46a5d8]/25 animate-in fade-in duration-200">
                <div className="text-[12px] font-medium text-[#1e5587] dark:text-[#8fd0f5] mb-2 flex items-center gap-1.5">
                  <VoxLogo size={13} />
                  AutoScientist Derived Hyperparameters:
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-[#5c616b] dark:text-slate-400 font-mono">
                  <div>
                    Type: <span className="font-semibold text-[#1a1718] dark:text-slate-200">{recommendedHp.training_type}</span>
                  </div>
                  <div>
                    LR: <span className="font-semibold text-[#1a1718] dark:text-slate-200">{recommendedHp.learning_rate}</span>
                  </div>
                  <div>
                    LoRA Rank: <span className="font-semibold text-[#1a1718] dark:text-slate-200">{recommendedHp.lora_r}</span>
                  </div>
                  <div>
                    LoRA Alpha: <span className="font-semibold text-[#1a1718] dark:text-slate-200">{recommendedHp.lora_alpha}</span>
                  </div>
                  <div>
                    Scheduler: <span className="font-semibold text-[#1a1718] dark:text-slate-200">{recommendedHp.lr_scheduler_type}</span>
                  </div>
                  <div>
                    Warmup: <span className="font-semibold text-[#1a1718] dark:text-slate-200">{recommendedHp.warmup_ratio * 100}%</span>
                  </div>
                  <div>
                    Max Grad Norm: <span className="font-semibold text-[#1a1718] dark:text-slate-200">{recommendedHp.max_grad_norm}</span>
                  </div>
                  <div>
                    Modules: <span className="font-semibold text-[#1a1718] dark:text-slate-200">{recommendedHp.lora_trainable_modules}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Action Bar */}
            <div className="flex items-center justify-between pt-2 flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="autoAugment"
                  checked={autoAugment}
                  onChange={(e) => setAutoAugment(e.target.checked)}
                  className="rounded text-[#2b6aa3] focus:ring-[#46a5d8]"
                />
                <label htmlFor="autoAugment" className="text-[12px] text-[#5c616b] dark:text-slate-400 cursor-pointer">
                  Auto-fill synthetic domain rows to reach 1,000 threshold
                </label>
              </div>

              <button
                type="button"
                onClick={handleLaunchTraining}
                disabled={launching}
                className="inline-flex items-center gap-2 px-4.5 py-2 rounded-full text-[12.5px] font-medium text-white dark:text-[#111317] bg-[#1a1718] dark:bg-white hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer"
              >
                {launching ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Launching AutoScientist...
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Launch Live AutoScientist Loop
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Active & Past Training Runs */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="section-eyebrow flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-[#2b6aa3] dark:text-[#7cc2ec]" strokeWidth={1.6} />
                AutoScientist Training Experiments ({runs.length})
              </h3>
              <button
                type="button"
                onClick={() => fetchRuns(false)}
                disabled={loadingRuns}
                className="text-[12px] text-[#5c616b] hover:text-[#1a1718] dark:text-slate-400 dark:hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <RotateCw className={`w-3.5 h-3.5 ${loadingRuns ? "animate-spin" : ""}`} />
                Refresh
              </button>
            </div>

            {runs.length === 0 ? (
              <div className="p-8 text-center rounded-2xl border border-dashed border-black/[0.1] dark:border-white/[0.1] text-[#686d76] text-[12.5px]">
                No active or previous AutoScientist training runs found. Click "Launch Live AutoScientist Loop" to initiate one.
              </div>
            ) : (
              <div className="space-y-2.5">
                {runs.map((r) => {
                  const isRunning = r.status === "running" || r.status === "pending";
                  const isSucceeded = r.status === "succeeded";
                  const isCancelled = r.status === "cancelled";

                  return (
                    <div
                      key={r.id}
                      className="glass-panel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[13px] text-[#1a1718] dark:text-slate-100">
                            {r.model}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider ${isRunning
                              ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20"
                              : isSucceeded
                                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20"
                                : isCancelled
                                  ? "bg-black/[0.05] dark:bg-white/[0.06] text-[#686d76] border border-black/[0.08]"
                                  : "bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/20"
                              }`}
                          >
                            {isRunning && <Loader2 className="w-2.5 h-2.5 animate-spin" />}
                            {isSucceeded && <CheckCircle2 className="w-2.5 h-2.5" />}
                            {r.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-[#686d76] dark:text-slate-400 font-mono">
                          <span>Run ID: {r.id.slice(0, 8)}...</span>
                          <span>•</span>
                          <span>
                            Iter: {r.iterations_completed || 0}/{r.max_iterations || 1}
                          </span>
                          <span>•</span>
                          <span>Target: {Math.round((r.target_win_rate || 0.7) * 100)}% Win Rate</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {isRunning && (
                          <button
                            type="button"
                            onClick={() => handleCancelRun(r.id)}
                            className="px-3 py-1 text-[11.5px] font-medium text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:bg-rose-500/10 rounded-full transition-colors border border-rose-500/25 cursor-pointer"
                          >
                            Cancel Run
                          </button>
                        )}
                        {isSucceeded && (
                          <span className="text-[12px] font-medium text-emerald-700 dark:text-emerald-400">
                            Ready for Shadow Evaluation
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
