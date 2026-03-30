import React from "react";
import { Zap, Github, ExternalLink } from "lucide-react";

export function V0Footer() {
  return (
    <footer id="about" className="border-t border-slate-800 bg-[#0b0f1a]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600">
                <Zap className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold">
                <span className="text-white">Damage</span>
                <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                  Sense AI
                </span>
              </span>
            </div>
            <p className="mb-4 max-w-sm text-sm text-slate-400">
              AI-powered vehicle damage detection using YOLOv8 object detection.
              Built for instant, accurate visual assessments with intelligent analysis.
            </p>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-cyan-400"
              aria-label="GitHub"
            >
              <Github className="h-5 w-5" />
              <span className="text-sm">View on GitHub</span>
            </a>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-300">
              Technology Stack
            </h4>
            <div className="flex flex-wrap gap-2">
              {[
                { name: "YOLOv8", desc: "Object Detection" },
                { name: "React", desc: "Frontend" },
                { name: "Next.js", desc: "Framework" },
                { name: "Tailwind CSS", desc: "Styling" },
                { name: "Python", desc: "Backend" },
              ].map((tech) => (
                <div
                  key={tech.name}
                  className="rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2 text-sm"
                >
                  <span className="text-cyan-400">{tech.name}</span>
                  <span className="text-slate-500"> / {tech.desc}</span>
                </div>
              ))}
            </div>

            <h4 className="mb-3 mt-6 text-sm font-semibold uppercase tracking-wider text-slate-300">
              Resources
            </h4>
            <div className="flex flex-wrap gap-4">
              <a
                href="https://docs.ultralytics.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-slate-400 transition-colors hover:text-cyan-400"
              >
                YOLO Documentation
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-800 pt-8 text-center text-sm text-slate-500">
          <p>Built with YOLOv8 + React + AI. Open source project.</p>
        </div>
      </div>
    </footer>
  );
}

