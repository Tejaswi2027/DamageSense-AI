import React from "react";
import { Eye, Cpu, Shield, Zap, BarChart3, MessageSquare } from "lucide-react";

const features = [
  {
    icon: Eye,
    title: "Computer Vision",
    description:
      "Advanced YOLO-based detection identifies damage types with 99%+ accuracy in real-time.",
  },
  {
    icon: Cpu,
    title: "AI Reasoning",
    description:
      "Deep learning models analyze damage severity and provide intelligent assessments.",
  },
  {
    icon: Shield,
    title: "Safety Analysis",
    description: "Automatic safety recommendations based on detected structural damage patterns.",
  },
  {
    icon: Zap,
    title: "Instant Results",
    description: "Get comprehensive damage reports in under 2 seconds with our optimized inference.",
  },
  {
    icon: BarChart3,
    title: "Detailed Reports",
    description: "Export detailed PDF reports with damage visualization and repair cost estimates.",
  },
  {
    icon: MessageSquare,
    title: "AI Assistant",
    description: "Chat with our AI to understand damage implications and get personalized advice.",
  },
];

export function V0Features() {
  return (
    <section id="features" className="relative py-20">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[#0B0F1A]/60" />
        <div className="absolute top-0 right-1/4 h-64 w-64 rounded-full bg-purple-500/5 blur-[100px]" />
        <div className="absolute bottom-0 left-1/4 h-64 w-64 rounded-full bg-cyan-500/5 blur-[100px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl text-balance">
            Powered by{" "}
            <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
              Advanced AI
            </span>
          </h2>
          <p className="mx-auto max-w-2xl text-slate-400 text-pretty">
            State-of-the-art technology for accurate damage detection and intelligent analysis
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group relative rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition-all duration-300 hover:border-cyan-500/30 hover:bg-white/10 hover:-translate-y-1 hover:shadow-lg hover:shadow-cyan-400/20 animate-fade-in-up"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <div className="mb-4 inline-flex rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 p-3 transition-all duration-300 group-hover:from-cyan-500/30 group-hover:to-blue-600/30 group-hover:scale-110">
                  <Icon className="h-6 w-6 text-cyan-400" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-white">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-slate-400">{feature.description}</p>
                <div className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-br from-cyan-500/5 to-blue-600/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

