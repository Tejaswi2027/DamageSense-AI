import React, { useEffect, useState } from "react";
import {
  ShieldAlert,
  TrendingUp,
  Activity,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const severityLabels = {
  LOW: "Minor Damage",
  MEDIUM: "Moderate Damage",
  HIGH: "Critical Damage",
};

const severityIcons = {
  LOW: CheckCircle,
  MEDIUM: AlertTriangle,
  HIGH: AlertCircle,
};

export default function ThreatMeter({
  threatLevel,
  severity,
  detections,
  isAnalyzed,
  isAnalyzing,
}) {
  const [animatedLevel, setAnimatedLevel] = useState(0);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (isAnalyzed && threatLevel > 0) {
      setAnimatedLevel(0);
      const duration = 1500;
      const steps = 60;
      const increment = threatLevel / steps;
      const stepDuration = duration / steps;
      let current = 0;

      const timer = setInterval(() => {
        current += increment;
        if (current >= threatLevel) {
          setAnimatedLevel(threatLevel);
          clearInterval(timer);
        } else {
          setAnimatedLevel(Math.round(current));
        }
      }, stepDuration);

      const t = setTimeout(() => setShowContent(true), 800);
      return () => {
        clearInterval(timer);
        clearTimeout(t);
      };
    }

    if (!isAnalyzed) {
      setAnimatedLevel(0);
      setShowContent(false);
    }
  }, [isAnalyzed, threatLevel]);

  const level = isAnalyzed ? threatLevel : 0;
  const colors =
    level > 70
      ? {
          text: "text-red-400",
          glow: "shadow-red-500/50",
          bg: "bg-red-500/10",
          border: "border-red-500/30",
          indicator: "bg-red-400 shadow-red-500/50",
        }
      : level > 40
        ? {
            text: "text-yellow-400",
            glow: "shadow-yellow-500/50",
            bg: "bg-yellow-500/10",
            border: "border-yellow-500/30",
            indicator: "bg-yellow-400 shadow-yellow-500/50",
          }
        : {
            text: "text-green-400",
            glow: "shadow-green-500/50",
            bg: "bg-green-500/10",
            border: "border-green-500/30",
            indicator: "bg-green-400 shadow-green-500/50",
          };

  const SeverityIcon = severityIcons[severity] || CheckCircle;
  const estimatedCost =
    severity === "HIGH" ? "$3,500+" : severity === "MEDIUM" ? "$1,200" : "$350";

  const list = Array.isArray(detections) ? detections : [];

  return (
    <div
      className={cn(
        "rounded-2xl border bg-white/5 p-6 backdrop-blur-xl transition-all duration-300",
        isAnalyzing
          ? "border-cyan-500/30 shadow-lg shadow-cyan-500/10"
          : isAnalyzed
            ? cn(colors.border, "shadow-lg", colors.glow.replace("/50", "/20"))
            : "border-white/10 hover:bg-white/10 hover:-translate-y-1 hover:shadow-lg hover:shadow-cyan-400/20"
      )}
    >
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "rounded-xl p-2 transition-all",
              isAnalyzing ? "bg-cyan-500/20" : isAnalyzed ? colors.bg : "bg-white/5"
            )}
          >
            <ShieldAlert
              className={cn(
                "h-6 w-6 transition-colors",
                isAnalyzing
                  ? "text-cyan-400 animate-pulse"
                  : isAnalyzed
                    ? colors.text
                    : "text-slate-500"
              )}
            />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Threat Assessment</h3>
            <p className="text-xs text-slate-500">Real-time damage evaluation</p>
          </div>
        </div>

        {isAnalyzing && (
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
            <span className="text-xs text-cyan-400">Processing...</span>
          </div>
        )}

        {isAnalyzed && (
          <div className="flex items-center gap-2">
            <Activity className={cn("h-5 w-5 animate-pulse", colors.text)} />
            <span className="text-xs text-slate-400">LIVE</span>
          </div>
        )}
      </div>

      <div className="mb-6 text-center">
        <div
          className={cn(
            "relative mb-2 inline-flex items-baseline gap-1 text-7xl font-bold tabular-nums transition-all duration-500",
            isAnalyzing
              ? "text-cyan-400 animate-pulse"
              : isAnalyzed
                ? colors.text
                : "text-slate-600"
          )}
        >
          {isAnalyzing ? (
            <span className="text-5xl">--</span>
          ) : (
            <>
              {animatedLevel}
              <span className="text-3xl">%</span>
            </>
          )}
        </div>

        {isAnalyzed && showContent && (
          <div
            className={cn(
              "mx-auto mt-2 flex w-fit items-center gap-2 rounded-full px-4 py-1.5 animate-fade-in-up",
              colors.bg,
              colors.border,
              "border"
            )}
          >
            <SeverityIcon className={cn("h-4 w-4", colors.text)} />
            <span className={cn("text-sm font-semibold", colors.text)}>
              {severityLabels[severity] || "Damage"}
            </span>
          </div>
        )}

        {isAnalyzing && <p className="text-sm text-cyan-400/80">Calculating threat level...</p>}
        {!isAnalyzed && !isAnalyzing && <p className="text-sm text-slate-500">Awaiting analysis</p>}
      </div>

      <div className="relative mb-4">
        <div className="relative h-3 overflow-hidden rounded-full bg-white/10">
          <div
            className="absolute top-0 left-0 h-full rounded-full bg-gradient-to-r from-green-400 via-yellow-400 to-red-500 transition-all duration-1000 ease-out"
            style={{ width: isAnalyzed ? `${threatLevel}%` : "0%" }}
          >
            {isAnalyzed && (
              <div className="absolute inset-0 overflow-hidden rounded-full">
                <div
                  className="absolute -left-full h-full w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  style={{ animation: "shine 2s ease-in-out infinite" }}
                />
              </div>
            )}
          </div>

          {isAnalyzed && (
            <div
              className={cn(
                "absolute top-1/2 -translate-y-1/2 h-4 w-4 rounded-full shadow-lg transition-all duration-1000 ease-out",
                colors.indicator
              )}
              style={{ left: `calc(${threatLevel}% - 8px)` }}
            />
          )}
        </div>

        <div className="mt-2 flex justify-between text-xs">
          <span className="text-slate-500">0%</span>
          <span className="text-green-500/80">Safe</span>
          <span className="text-yellow-500/80">Moderate</span>
          <span className="text-red-500/80">Critical</span>
          <span className="text-slate-500">100%</span>
        </div>
      </div>

      {isAnalyzed && showContent && (
        <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/10 pt-4 animate-fade-in-up">
          <div className="text-center">
            <div className="text-xl font-semibold text-white">{list.length}</div>
            <div className="text-xs text-slate-500">Damage Points</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-semibold text-white">{estimatedCost}</div>
            <div className="text-xs text-slate-500">Est. Repair</div>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1">
              <TrendingUp className={cn("h-4 w-4", colors.text)} />
              <span className="text-xl font-semibold text-white">
                {Math.max(...list.map((d) => d.confidence || 0), 0)}%
              </span>
            </div>
            <div className="text-xs text-slate-500">Confidence</div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes shine {
          0% {
            left: -100%;
          }
          100% {
            left: 200%;
          }
        }
      `}</style>
    </div>
  );
}

