import React from "react";
import { cn } from "@/lib/utils";

const glowColors = {
  cyan: "shadow-cyan-500/20 border-cyan-500/30 hover:shadow-cyan-400/20",
  blue: "shadow-blue-500/20 border-blue-500/30 hover:shadow-blue-400/20",
  purple: "shadow-purple-500/20 border-purple-500/30 hover:shadow-purple-400/20",
  green: "shadow-green-500/20 border-green-500/30 hover:shadow-green-400/20",
  yellow: "shadow-yellow-500/20 border-yellow-500/30 hover:shadow-yellow-400/20",
  red: "shadow-red-500/20 border-red-500/30 hover:shadow-red-400/20",
};

export function V0GlassCard({
  children,
  className = "",
  glowColor = "cyan",
  isActive = false,
  enableHover = true,
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border bg-white/5 backdrop-blur-xl transition-all duration-300",
        enableHover && "hover:bg-white/10 hover:-translate-y-1",
        isActive
          ? cn("shadow-lg", glowColors[glowColor] || glowColors.cyan)
          : "border-white/10 shadow-lg shadow-cyan-500/10",
        className
      )}
    >
      {children}
    </div>
  );
}

