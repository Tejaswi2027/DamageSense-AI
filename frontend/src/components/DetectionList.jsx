import React from "react";
import { cn } from "@/lib/utils";

const severityConfig = {
  LOW: { color: "text-green-400", bg: "bg-green-500/20", border: "border-green-500/30", barColor: "from-green-500 to-green-400" },
  MEDIUM: { color: "text-yellow-400", bg: "bg-yellow-500/20", border: "border-yellow-500/30", barColor: "from-yellow-500 to-yellow-400" },
  HIGH: { color: "text-red-400", bg: "bg-red-500/20", border: "border-red-500/30", barColor: "from-red-500 to-red-400" },
};

function cleanLabel(label = "") {
  return String(label).replace(/_/g, " ");
}

export default function DetectionList({ detections }) {
  const list = Array.isArray(detections) ? detections : [];
  return (
    <div className="space-y-2">
      {list.length === 0 ? (
        <p className="text-sm text-slate-500">No detections in this scan.</p>
      ) : (
        list.map((d, i) => {
          const s = severityConfig[d.severity] || severityConfig.MEDIUM;
          const confidence = typeof d.confidence === "number" ? d.confidence : 0;
          return (
            <div
              key={`${d.className || d.label || i}-${i}`}
              className={cn(
                "animate-slide-in rounded-xl border bg-white/5 p-3 transition-all duration-300 hover:bg-white/10",
                s.border,
                `hover:shadow-lg shadow-red-500/10 ${d.severity === "HIGH" ? "hover:shadow-red-500/10" : d.severity === "MEDIUM" ? "hover:shadow-yellow-500/10" : "hover:shadow-green-500/10"}`
              )}
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "h-2.5 w-2.5 rounded-full",
                      d.severity === "HIGH" ? "bg-red-400" : d.severity === "MEDIUM" ? "bg-yellow-400" : "bg-green-400"
                    )}
                  />
                  <span className="font-mono text-sm text-white">{cleanLabel(d.className || d.label)}</span>
                </div>
                <span className={cn("text-sm font-semibold", s.color)}>{Math.round(confidence)}%</span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className={cn(
                    "h-full rounded-full bg-gradient-to-r transition-all duration-1000 ease-out",
                    s.barColor
                  )}
                  style={{ width: `${Math.max(0, Math.min(100, confidence))}%` }}
                />
              </div>

              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-xs text-slate-500">Confidence</span>
                <span className={cn("text-xs font-medium", s.color)}>{d.severity}</span>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

