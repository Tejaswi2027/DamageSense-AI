import React, { useCallback, useRef, useState } from "react";
import { Upload, X, Scan, Image as ImageIcon, RotateCcw, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function UploadPanel({
  imagePreview,
  onPickImage,
  onAnalyze,
  onReset,
  isAnalyzing,
  isAnalyzed,
}) {
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef(null);

  const pickFromFile = useCallback(
    (file) => {
      if (!file || !file.type?.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        const preview = event.target?.result;
        if (typeof preview === "string") onPickImage(file, preview);
      };
      reader.readAsDataURL(file);
    },
    [onPickImage]
  );

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setIsDragActive(true);
    if (e.type === "dragleave") setIsDragActive(false);
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragActive(false);
      const file = e.dataTransfer?.files?.[0];
      if (file) pickFromFile(file);
    },
    [pickFromFile]
  );

  const handleFileInput = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (file) pickFromFile(file);
    },
    [pickFromFile]
  );

  const clearImage = () => onReset?.();

  return (
    <div className="flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-cyan-400" />
          <h3 className="text-lg font-semibold text-white">Upload Panel</h3>
        </div>
        {isAnalyzed && (
          <span className="flex items-center gap-1.5 rounded-full bg-green-500/20 px-3 py-1 text-xs font-medium text-green-400">
            <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
            Analysis Complete
          </span>
        )}
      </div>

      <div
        className={cn(
          "relative flex-1 rounded-xl border-2 border-dashed transition-all duration-500",
          isAnalyzing && "animate-pulse border-cyan-400/50",
          isDragActive
            ? "border-cyan-400 bg-cyan-500/10 shadow-lg shadow-cyan-500/20"
            : imagePreview
              ? isAnalyzing
                ? "border-cyan-500/50 bg-slate-800/50 shadow-lg shadow-cyan-500/30"
                : isAnalyzed
                  ? "border-green-500/30 bg-slate-800/50"
                  : "border-slate-700 bg-slate-800/50"
              : "border-slate-700 bg-slate-900/50 hover:border-cyan-500/50 hover:bg-slate-800/50"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !imagePreview && inputRef.current?.click()}
        role="button"
        tabIndex={0}
      >
        {imagePreview ? (
          <div className="relative h-full w-full p-4">
            {!isAnalyzing && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  clearImage();
                }}
                className="absolute right-2 top-2 z-10 rounded-full bg-slate-800/90 p-1.5 text-slate-400 transition-colors hover:bg-red-500/20 hover:text-red-400"
                aria-label="Remove image"
                type="button"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            <div className="relative h-full w-full overflow-hidden rounded-lg">
              <img
                src={imagePreview}
                alt="Uploaded vehicle"
                className={cn(
                  "h-full w-full object-contain transition-all duration-500",
                  isAnalyzing && "brightness-75"
                )}
              />

              {isAnalyzing && (
                <div className="pointer-events-none absolute inset-0 rounded-lg border-2 border-cyan-400/50 shadow-[inset_0_0_30px_rgba(6,182,212,0.3)]" />
              )}

              {isAnalyzing && (
                <div className="absolute inset-0 overflow-hidden rounded-lg">
                  <div className="scan-line absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_20px_rgba(6,182,212,0.8)]" />
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.05)_1px,transparent_1px)] bg-[size:20px_20px]" />
                  <div className="absolute left-2 top-2 h-6 w-6 border-l-2 border-t-2 border-cyan-400/70" />
                  <div className="absolute right-2 top-2 h-6 w-6 border-r-2 border-t-2 border-cyan-400/70" />
                  <div className="absolute bottom-2 left-2 h-6 w-6 border-b-2 border-l-2 border-cyan-400/70" />
                  <div className="absolute bottom-2 right-2 h-6 w-6 border-b-2 border-r-2 border-cyan-400/70" />
                </div>
              )}
            </div>
          </div>
        ) : (
          <label className="flex h-full cursor-pointer flex-col items-center justify-center p-8">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFileInput}
              className="hidden"
            />
            <div
              className={cn(
                "mb-4 rounded-full p-4 transition-all",
                isDragActive ? "bg-cyan-500/20 shadow-lg shadow-cyan-500/30" : "bg-slate-800"
              )}
            >
              <Upload
                className={cn(
                  "h-8 w-8 transition-colors",
                  isDragActive ? "text-cyan-400" : "text-slate-400"
                )}
              />
            </div>
            <p className="mb-2 text-center text-sm font-medium text-white">
              {isDragActive ? "Drop your image here" : "Drag & drop your image"}
            </p>
            <p className="text-center text-xs text-slate-500">or click to browse - PNG, JPG up to 10MB</p>
          </label>
        )}
      </div>

      {isAnalyzing && (
        <div className="mt-4 flex items-center justify-center gap-3 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-4 py-3">
          <Loader2 className="h-5 w-5 animate-spin text-cyan-400" />
          <div className="flex flex-col">
            <span className="text-sm font-medium text-cyan-400">Analyzing image...</span>
            <span className="text-xs text-slate-400">Detecting damage patterns with YOLO AI</span>
          </div>
        </div>
      )}

      {!isAnalyzing && (
        <div className="mt-4 flex gap-3">
          {isAnalyzed ? (
            <>
              <button
                onClick={clearImage}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-600 bg-slate-800/50 px-4 py-3 text-sm font-medium text-slate-300 transition-all hover:bg-slate-700/50"
                type="button"
              >
                <RotateCcw className="h-4 w-4" />
                New Analysis
              </button>
              <button
                onClick={onAnalyze}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/30 transition-all hover:shadow-cyan-500/50"
                type="button"
              >
                <Scan className="h-4 w-4" />
                Re-analyze
              </button>
            </>
          ) : (
            <button
              onClick={onAnalyze}
              disabled={!imagePreview}
              className={cn(
                "flex w-full items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold transition-all",
                imagePreview
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50"
                  : "cursor-not-allowed bg-slate-800 text-slate-500"
              )}
              type="button"
            >
              <Scan className="h-5 w-5" />
              Analyze Image
            </button>
          )}
        </div>
      )}

      <style>{`
        @keyframes scan {
          0% {
            top: 0;
          }
          50% {
            top: calc(100% - 4px);
          }
          100% {
            top: 0;
          }
        }
        .scan-line {
          animation: scan 2.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

