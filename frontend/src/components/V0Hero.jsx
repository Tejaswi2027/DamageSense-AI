import React from "react";
import { ArrowRight, Play } from "lucide-react";

export function V0Hero() {
  return (
    <section className="relative min-h-screen overflow-hidden pt-16">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[#0B0F1A]/80" />
        <div className="absolute top-1/4 left-1/4 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[150px] animate-float" />
        <div className="absolute bottom-1/4 right-1/4 h-[500px] w-[500px] rounded-full bg-blue-600/10 blur-[150px] animate-float [animation-delay:2s]" />
        <div className="absolute top-1/2 left-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/5 blur-[100px] animate-float [animation-delay:4s]" />
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(6, 182, 212, 0.1) 1px, transparent 1px),
                              linear-gradient(90deg, rgba(6, 182, 212, 0.1) 1px, transparent 1px)`,
            backgroundSize: "60px 60px",
          }}
        />
        <div className="absolute top-0 left-1/4 h-full w-px bg-gradient-to-b from-transparent via-cyan-500/30 to-transparent animate-pulse [animation-duration:4s]" />
        <div className="absolute top-0 right-1/3 h-full w-px bg-gradient-to-b from-transparent via-blue-500/20 to-transparent animate-pulse [animation-duration:5s] [animation-delay:1s]" />
        <div className="absolute top-0 left-2/3 h-full w-px bg-gradient-to-b from-transparent via-purple-500/20 to-transparent animate-pulse [animation-duration:6s] [animation-delay:2s]" />
      </div>

      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col items-center justify-center px-4 text-center sm:px-6 lg:px-8">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-white/5 px-4 py-2 backdrop-blur-xl">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-500" />
          </span>
          <span className="text-sm font-medium text-cyan-400">Powered by YOLO & AI Reasoning</span>
        </div>

        <div className="absolute blur-3xl opacity-30 -z-10">
          <div className="h-32 w-96 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 rounded-full" />
        </div>

        <h1 className="mb-6 text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl text-balance">
          <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
            DamageSense
          </span>
          <span className="text-white"> AI</span>
        </h1>

        <p className="mb-10 max-w-2xl text-lg text-slate-400 sm:text-xl text-pretty">
          Detect, analyze, and understand vehicle damage in real time using AI.
          From minor scratches to severe deformations — get instant, accurate assessments.
        </p>

        <div className="flex flex-col gap-4 sm:flex-row">
          <a
            href="#dashboard"
            className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-cyan-500/30 transition-all duration-300 hover:shadow-cyan-500/50 hover:scale-105"
          >
            Start Analysis
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </a>
          <button className="group inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-8 py-4 text-lg font-semibold text-white backdrop-blur-xl transition-all duration-300 hover:border-cyan-500/50 hover:bg-white/10 hover:shadow-lg hover:shadow-cyan-400/20">
            <Play className="h-5 w-5 text-cyan-400" />
            View Demo
          </button>
        </div>

        <div className="mt-16 grid grid-cols-3 gap-8">
          {[
            { value: "YOLOv8", label: "Detection Model" },
            { value: "<2s", label: "Analysis Time" },
            { value: "6", label: "Damage Classes" },
          ].map((stat, idx) => (
            <div
              key={stat.label}
              className="text-center animate-fade-in-up"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <div className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent sm:text-4xl">
                {stat.value}
              </div>
              <div className="text-sm text-slate-500">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

