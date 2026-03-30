import React from "react";
import { Brain, AlertTriangle, CheckCircle, AlertCircle, Wrench } from "lucide-react";
import DetectionList from "./DetectionList.jsx";
import ExportReportButton from "./ExportReportButton.jsx";

function categorizeBySeverity(detections) {
  const list = Array.isArray(detections) ? detections : [];
  return {
    critical: list.filter((d) => d.severity === "HIGH"),
    moderate: list.filter((d) => d.severity === "MEDIUM"),
    minor: list.filter((d) => d.severity === "LOW"),
  };
}

function cleanLabel(label = "") {
  return String(label).replace(/_/g, " ");
}

export default function ResultPanel({ isAnalyzing, isAnalyzed, analysisResultUI, onExport, exportLoading }) {
  if (isAnalyzing) {
    return (
      <div className="flex h-full flex-col">
        <div className="mb-4 flex items-center gap-2">
          <Brain className="h-5 w-5 text-cyan-400" />
          <h3 className="text-lg font-semibold text-white">Intelligence Report</h3>
        </div>
        <div className="flex-1 space-y-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="mb-3 flex items-center gap-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
              <span className="text-sm font-medium text-cyan-400">Processing analysis...</span>
            </div>
            <div className="mb-2 h-4 w-3/4 animate-shimmer rounded-lg bg-white/10" />
            <div className="mb-2 h-4 w-full animate-shimmer rounded-lg bg-white/10" />
            <div className="h-4 w-5/6 animate-shimmer rounded-lg bg-white/10" />
          </div>
          <div className="flex items-center gap-3">
            <div className="h-8 w-24 animate-shimmer rounded-lg bg-white/10" />
            <div className="h-8 w-32 animate-shimmer rounded-lg bg-white/10" />
          </div>
          <div className="space-y-3">
            <div className="h-20 w-full animate-shimmer rounded-lg bg-white/10" />
            <div className="h-20 w-full animate-shimmer rounded-lg bg-white/10" />
            <div className="h-20 w-full animate-shimmer rounded-lg bg-white/10" />
          </div>
        </div>
      </div>
    );
  }

  if (!isAnalyzed || !analysisResultUI) {
    return (
      <div className="flex h-full flex-col">
        <div className="mb-4 flex items-center gap-2">
          <Brain className="h-5 w-5 text-cyan-400" />
          <h3 className="text-lg font-semibold text-white">Intelligence Report</h3>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-8">
          <div className="mb-4 rounded-full bg-white/5 p-4">
            <Wrench className="h-8 w-8 text-slate-500" />
          </div>
          <p className="text-center text-sm text-slate-500">
            Upload and analyze an image to see the intelligence report
          </p>
        </div>
      </div>
    );
  }

  const { detections, summary, recommendedAction, severity, threatLevel, contextTags } = analysisResultUI;
  const categorized = categorizeBySeverity(detections);

  return (
    <div className="flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-cyan-400" />
          <h3 className="text-lg font-semibold text-white">Intelligence Report</h3>
        </div>
        <ExportReportButton result={analysisResultUI} exportLoading={exportLoading} onExport={onExport} />
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto pr-1">
        <div className="animate-fade-in-up rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
          <h4 className="mb-4 text-sm font-semibold text-white">AI Summary</h4>

          {summary && (
            <div className="mb-4 rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-slate-200">
              <p className="leading-relaxed">{summary}</p>
            </div>
          )}

          {categorized.critical.length > 0 && (
            <div className="mb-3 rounded-xl border-l-4 border-red-500 bg-red-500/10 p-3">
              <div className="mb-1 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-400" />
                <span className="text-sm font-semibold text-red-400">Critical Damage</span>
              </div>
              <ul className="ml-6 space-y-1 text-sm text-slate-300">
                {categorized.critical.map((d, i) => (
                  <li key={i} className="list-disc">
                    {cleanLabel(d.className)} ({Math.round(d.confidence)}% confidence)
                  </li>
                ))}
              </ul>
            </div>
          )}

          {categorized.moderate.length > 0 && (
            <div className="mb-3 rounded-xl border-l-4 border-yellow-500 bg-yellow-500/10 p-3">
              <div className="mb-1 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-yellow-400" />
                <span className="text-sm font-semibold text-yellow-400">Moderate Damage</span>
              </div>
              <ul className="ml-6 space-y-1 text-sm text-slate-300">
                {categorized.moderate.map((d, i) => (
                  <li key={i} className="list-disc">
                    {cleanLabel(d.className)} ({Math.round(d.confidence)}% confidence)
                  </li>
                ))}
              </ul>
            </div>
          )}

          {categorized.minor.length > 0 && (
            <div className="mb-3 rounded-xl border-l-4 border-green-500 bg-green-500/10 p-3">
              <div className="mb-1 flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-400" />
                <span className="text-sm font-semibold text-green-400">Minor Damage</span>
              </div>
              <ul className="ml-6 space-y-1 text-sm text-slate-300">
                {categorized.minor.map((d, i) => (
                  <li key={i} className="list-disc">
                    {cleanLabel(d.className)} ({Math.round(d.confidence)}% confidence)
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-xl border-l-4 border-cyan-500 bg-cyan-500/10 p-3">
            <div className="mb-1 flex items-center gap-2">
              <Wrench className="h-4 w-4 text-cyan-400" />
              <span className="text-sm font-semibold text-cyan-400">Recommended Action</span>
            </div>
            <p className="ml-6 text-sm text-slate-300">
              {recommendedAction
                ? recommendedAction
                : "Ask the assistant for safety advice, repair priority, insurance guidance, and next steps based on this scan."}
            </p>
          </div>
        </div>

        <div
          className="animate-fade-in-up rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl"
          style={{ animationDelay: "100ms" }}
        >
          <div className="mb-2 flex items-center justify-between">
            <h4 className="text-sm font-medium text-slate-400">Threat Level</h4>
            <span
              className={
                threatLevel > 70
                  ? "text-red-400"
                  : threatLevel > 40
                    ? "text-yellow-400"
                    : "text-green-400"
              }
            >
              {threatLevel}%
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-green-400 via-yellow-400 to-red-500 transition-all duration-1000 ease-out"
              style={{ width: `${threatLevel}%` }}
            />
          </div>
        </div>

        <div
          className="animate-fade-in-up rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl"
          style={{ animationDelay: "200ms" }}
        >
          <h4 className="mb-3 text-sm font-medium text-slate-400">
            Detected Damage ({detections.length})
          </h4>
          <DetectionList detections={detections} />

          {Array.isArray(contextTags) && contextTags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {contextTags.slice(0, 5).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

