import React, { useEffect, useMemo, useRef, useState } from "react";
import { Bot, User, Send, Minimize2, Maximize2, Sparkles, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

function formatRole(role) {
  return role === "user" ? "user" : "ai";
}

export default function ChatbotPanel({
  messages,
  isAnalyzed,
  isTyping,
  contextLoaded,
  onSend,
  suggestedQuestions = [],
}) {
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);
  const messagesWrapRef = useRef(null);

  const safeMessages = useMemo(() => Array.isArray(messages) ? messages : [], [messages]);

  useEffect(() => {
    // Scroll only inside the chat panel (prevents whole-page scrolling).
    const el = messagesWrapRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [safeMessages.length, isTyping, isMinimized]);

  const handleSend = async (directMsg) => {
    const msg = typeof directMsg === "string" ? directMsg : input;
    const trimmed = msg.trim();
    if (!trimmed) return;
    if (!isAnalyzed || isTyping) return;
    if (typeof directMsg !== "string") setInput("");
    await onSend?.(trimmed);
  };

  return (
    <div
      className={cn(
        "flex flex-col rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl transition-all duration-300",
        isMinimized ? "h-14" : "h-[500px]"
      )}
    >
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 p-2">
              <Bot className="h-5 w-5 text-white" />
            </div>
            <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-green-500" />
            </span>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">AI Assistant</h3>
            <p className="text-xs text-slate-500">
              {isAnalyzed ? (
                <span className="flex items-center gap-1 text-cyan-400">
                  <Zap className="h-3 w-3" />
                  {contextLoaded ? "Context loaded" : "Syncing context..."}
                </span>
              ) : (
                "Online - Ready to help"
              )}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsMinimized((p) => !p)}
          className="rounded-xl p-2 text-slate-400 transition-all duration-300 hover:bg-white/10 hover:text-white"
          aria-label={isMinimized ? "Maximize chat" : "Minimize chat"}
          type="button"
        >
          {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
        </button>
      </div>

      {!isMinimized && (
        <>
          <div ref={messagesWrapRef} className="flex-1 space-y-4 overflow-y-auto p-4">
            {safeMessages.map((m, i) => {
              const isUser = m.role === "user";
              const role = formatRole(m.role);
              return (
                <div
                  key={`${i}-${role}`}
                  className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}
                >
                  <div
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                      isUser ? "bg-blue-500/20" : "bg-gradient-to-br from-cyan-500 to-blue-600"
                    )}
                  >
                    {isUser ? (
                      <User className="h-4 w-4 text-blue-400" />
                    ) : (
                      <Sparkles className="h-4 w-4 text-white" />
                    )}
                  </div>
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-4 py-3 text-sm",
                      isUser
                        ? "bg-blue-500/20 text-white"
                        : "bg-white/5 border border-white/10 text-slate-200"
                    )}
                  >
                    {m.text}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
                  <div className="flex gap-1.5">
                    {[0, 1, 2].map((n) => (
                      <span
                        key={n}
                        className="h-2 w-2 animate-bounce rounded-full bg-cyan-400"
                        style={{ animationDelay: `${n * 150}ms` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {Array.isArray(suggestedQuestions) && suggestedQuestions.length > 0 && (
            <div className="px-4 pb-2">
              <div className="flex flex-wrap gap-2">
                {suggestedQuestions.map((q, idx) => (
                  <button
                    key={`${q}-${idx}`}
                    type="button"
                    disabled={!isAnalyzed || isTyping}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200 transition-all hover:border-cyan-500/30 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => handleSend(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="p-4 pt-0">
            <div className="flex gap-3">
              <input
                value={input}
                disabled={!isAnalyzed || isTyping}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={isAnalyzed ? "Query the intelligence log..." : "Await pipeline execution..."}
                className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 disabled:opacity-60"
              />
              <button
                type="button"
                disabled={!isAnalyzed || isTyping || !input.trim()}
                onClick={() => handleSend()}
                className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/30 transition-all hover:shadow-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isTyping ? <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-white/70 animate-bounce" />Thinking</span> : <span className="flex items-center gap-2"><Send className="h-4 w-4" />Send</span>}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

