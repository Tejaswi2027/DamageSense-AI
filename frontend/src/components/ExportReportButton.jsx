import React, { useState } from "react";
import { Download, FileText, Image, Loader2, Check } from "lucide-react";

export default function ExportReportButton({ result, exportLoading, onExport }) {
  const [isOpen, setIsOpen] = useState(false);

  const handleExportClick = async (format) => {
    try {
      await onExport?.(format);
    } finally {
      setIsOpen(false);
    }
  };

  if (!result) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => !exportLoading && setIsOpen((p) => !p)}
        disabled={exportLoading}
        title="Export AI analysis report"
        className={[
          "group relative flex items-center justify-center gap-2",
          "rounded-full px-6 py-2.5 text-sm font-semibold text-white",
          "transition-all duration-300",
          "bg-gradient-to-r from-cyan-400 to-blue-500",
          "shadow-[0_8px_30px_rgba(34,211,238,0.35)]",
          "hover:shadow-[0_10px_40px_rgba(34,211,238,0.45)] hover:-translate-y-[1px]",
          "focus:outline-none focus:ring-2 focus:ring-cyan-300 focus:ring-offset-2 focus:ring-offset-[#0b0f1a]",
          "disabled:opacity-50 disabled:cursor-not-allowed",
        ].join(" ")}
      >
        {exportLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Generating...</span>
          </>
        ) : (
          <>
            <Download className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
            <span>Download Report</span>
          </>
        )}

        <div className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 opacity-60 blur-xl transition-opacity duration-300 group-hover:opacity-80" />
        <div className="absolute inset-0 -z-20 rounded-full bg-cyan-400/20 blur-2xl opacity-50" />
      </button>

      {isOpen && !exportLoading && (
        <div
          className={[
            "absolute right-0 mt-3 min-w-[240px] overflow-hidden",
            "rounded-2xl border border-white/10",
            "bg-white/6 backdrop-blur-2xl",
            "shadow-[0_20px_60px_rgba(0,0,0,0.45)]",
            "z-50",
          ].join(" ")}
          role="menu"
        >
          <button
            type="button"
            onClick={() => handleExportClick("pdf")}
            className="flex w-full cursor-pointer items-center gap-4 px-4 py-3 text-sm text-slate-200 hover:bg-white/10"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-500/20">
              <FileText className="h-5 w-5 text-red-300" />
            </div>
            <div className="flex flex-col items-start">
              <span className="text-[15px] font-semibold">Download as PDF</span>
              <span className="text-xs text-slate-400">Printable report</span>
            </div>
          </button>
          <div className="h-px bg-white/10" />
          <button
            type="button"
            onClick={() => handleExportClick("png")}
            className="flex w-full cursor-pointer items-center gap-4 px-4 py-3 text-sm text-slate-200 hover:bg-white/10"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500/20">
              <Image className="h-5 w-5 text-blue-300" />
            </div>
            <div className="flex flex-col items-start">
              <span className="text-[15px] font-semibold">Download as PNG</span>
              <span className="text-xs text-slate-400">Image snapshot</span>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}

