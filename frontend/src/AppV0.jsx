import React, { useEffect, useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import { V0Navbar } from "./components/V0Navbar.jsx";
import { V0Hero } from "./components/V0Hero.jsx";
import { V0Features } from "./components/V0Features.jsx";
import { V0Footer } from "./components/V0Footer.jsx";
import { V0GlassCard } from "./components/V0GlassCard.jsx";

import UploadPanel from "./components/UploadPanel.jsx";
import ResultPanel from "./components/ResultPanel.jsx";
import ThreatMeter from "./components/ThreatMeter.jsx";
import ChatbotPanel from "./components/ChatbotPanel.jsx";
import ReportComponent from "./components/ReportComponent.jsx";

const API_BASE = "http://localhost:8000";

function getLatestAssistantText(chatHistory) {
  const arr = Array.isArray(chatHistory) ? chatHistory : [];
  for (let i = arr.length - 1; i >= 0; i--) {
    if (arr[i]?.role === "assistant") return arr[i]?.text || "";
  }
  return "";
}

function backendDetectionsToUI(detections) {
  const list = Array.isArray(detections) ? detections : [];
  return list.map((d) => ({
    className: d.label,
    confidence: Math.round((Number(d.confidence) || 0) * 100),
    severity: d.severity,
  }));
}

export default function AppV0() {
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // backend /analyze response
  const [error, setError] = useState(null);

  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    {
      role: "assistant",
      text: "Hello! I'm your AI Assistant for DamageSense. Upload and analyze an image, and I'll help you understand the detected damage, safety risks, and recommended actions.",
    },
  ]);

  const [sessionId, setSessionId] = useState(() => localStorage.getItem("damagesense_session_id") || null);
  const [contextLoaded, setContextLoaded] = useState(false);
  const [suggestedQuestions, setSuggestedQuestions] = useState([]);

  const [reportLoading, setReportLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const reportRef = useRef(null);

  const latestAssistantInsight = useMemo(
    () => getLatestAssistantText(chatHistory),
    [chatHistory]
  );

  const threat = result?.threat_score ?? 0;
  const uiDetections = useMemo(() => backendDetectionsToUI(result?.detections), [result]);

  const analysisResultUI = useMemo(() => {
    if (!result) return null;
    return {
      detections: uiDetections,
      summary: result.description || "",
      severity: result.severity || "LOW",
      threatLevel: threat,
      contextTags: Array.isArray(result.labels) ? result.labels : [],
      recommendedAction: latestAssistantInsight || "",
    };
  }, [result, uiDetections, threat, latestAssistantInsight]);

  const showToast = (msg) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(""), 2400);
  };

  const handleReset = () => {
    setImageFile(null);
    setImagePreview(null);
    setResult(null);
    setError(null);
    setContextLoaded(false);
    setSuggestedQuestions([]);
    setChatHistory([
      {
        role: "assistant",
        text: "DamageSense Engine reset. Upload and analyze a new image to get actionable insights.",
      },
    ]);
  };

  const handlePickImage = (file, previewUrl) => {
    setImageFile(file);
    setImagePreview(previewUrl);
    setResult(null);
    setError(null);
    setContextLoaded(false);
    setSuggestedQuestions([]);
  };

  const handleAnalyze = async () => {
    if (!imageFile) return;
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", imageFile);
      const res = await fetch(`${API_BASE}/analyze`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || `Error ${res.status}`);

      setResult(data);
      setContextLoaded(true);
      setSuggestedQuestions([]);
      setChatHistory([
        {
          role: "assistant",
          text: `Analysis complete. Detected: ${data.event} with ${data.severity} severity. How can I assist you with this assessment?`,
        },
      ]);
    } catch (e) {
      setError(e.message || "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const handleChat = async (msg) => {
    const message = String(msg || "").trim();
    if (!message || chatLoading) return;
    if (!result) return;

    setChatHistory((prev) => [...prev, { role: "user", text: message }]);
    setChatLoading(true);
    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          session_id: sessionId,
          detections: result?.detections || [],
          event: result?.event || "Normal",
          severity: result?.severity || "LOW",
          image_context: Array.isArray(result?.labels) ? result.labels.join(", ") : "",
          report: result?.description || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || `Error ${res.status}`);

      if (data.session_id) {
        setSessionId(data.session_id);
        localStorage.setItem("damagesense_session_id", data.session_id);
      }

      setContextLoaded(Boolean(data.context_loaded));
      if (Array.isArray(data.suggested_questions) && data.suggested_questions.length > 0) {
        setSuggestedQuestions(data.suggested_questions);
      }

      setChatHistory((prev) => [
        ...prev,
        { role: "assistant", text: data.answer || data.reply || data.response || data.message || "No response." },
      ]);
    } catch (e) {
      setChatHistory((prev) => [...prev, { role: "assistant", text: `Error: ${e.message}` }]);
    } finally {
      setChatLoading(false);
    }
  };

  const exportReport = async (format = "pdf") => {
    if (!result || !reportRef.current || reportLoading) return;
    setReportLoading(true);
    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const nowTag = new Date().toISOString().replace(/[:.]/g, "-");

      if (format === "png") {
        const imageData = canvas.toDataURL("image/png");
        const anchor = document.createElement("a");
        anchor.href = imageData;
        anchor.download = `damagesense-report-${nowTag}.png`;
        anchor.click();
      } else {
        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = pageWidth - 10;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let y = 5;

        pdf.addImage(imgData, "PNG", 5, y, imgWidth, imgHeight);
        let heightLeft = imgHeight - (pageHeight - 10);
        while (heightLeft > 0) {
          pdf.addPage();
          y = y - (pageHeight - 10);
          pdf.addImage(imgData, "PNG", 5, y, imgWidth, imgHeight);
          heightLeft -= pageHeight - 10;
        }

        pdf.save(`damagesense-report-${nowTag}.pdf`);
      }

      showToast("Report downloaded successfully");
    } catch (err) {
      showToast(`Report export failed: ${err.message}`);
    } finally {
      setReportLoading(false);
    }
  };

  const uiIsAnalyzed = Boolean(result);
  const uiIsAnalyzing = loading;

  return (
    <>
      <main className="min-h-screen bg-[#0b0f1a]">
        <V0Navbar />
        <V0Hero />
        <V0Features />

        <section id="dashboard" className="relative py-20">
          <div className="absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-[#0B0F1A]/80" />
            <div className="absolute top-1/2 left-1/4 h-[400px] w-[400px] rounded-full bg-cyan-500/5 blur-[150px] animate-float" />
            <div className="absolute bottom-1/4 right-1/3 h-[400px] w-[400px] rounded-full bg-blue-500/5 blur-[150px] animate-float [animation-delay:3s]" />
            <div className="absolute top-1/4 right-1/4 h-[300px] w-[300px] rounded-full bg-purple-500/3 blur-[120px] animate-float [animation-delay:6s]" />
          </div>

          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl">
                Analysis{" "}
                <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                  Dashboard
                </span>
              </h2>
              <p className="mx-auto max-w-2xl text-slate-400">
                Upload your vehicle image and let our AI analyze damage patterns with precision and speed.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <V0GlassCard className="min-h-[520px] p-6" isActive={uiIsAnalyzing} glowColor="cyan">
                <UploadPanel
                  imagePreview={imagePreview}
                  onPickImage={handlePickImage}
                  onAnalyze={handleAnalyze}
                  onReset={handleReset}
                  isAnalyzing={uiIsAnalyzing}
                  isAnalyzed={uiIsAnalyzed}
                />
              </V0GlassCard>

              <V0GlassCard className="min-h-[520px] p-6" isActive={uiIsAnalyzed} glowColor="blue">
                <ResultPanel
                  isAnalyzing={uiIsAnalyzing}
                  isAnalyzed={uiIsAnalyzed}
                  analysisResultUI={analysisResultUI}
                  onExport={exportReport}
                  exportLoading={reportLoading}
                />
              </V0GlassCard>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <ThreatMeter
                threatLevel={threat}
                severity={result?.severity || "LOW"}
                detections={uiDetections}
                isAnalyzed={uiIsAnalyzed}
                isAnalyzing={uiIsAnalyzing}
              />

              <ChatbotPanel
                messages={chatHistory}
                isAnalyzed={uiIsAnalyzed}
                isTyping={chatLoading}
                contextLoaded={contextLoaded}
                onSend={handleChat}
                suggestedQuestions={suggestedQuestions}
              />
            </div>
          </div>
        </section>

        <V0Footer />
      </main>

      {toastMessage && (
        <div
          style={{
            position: "fixed",
            top: 20,
            right: 20,
            zIndex: 80,
            padding: "12px 16px",
            borderRadius: 12,
            background: "rgba(17,17,17,0.92)",
            border: "1px solid rgba(255,255,255,0.15)",
            color: "#fff",
            fontSize: 13,
            boxShadow: "0 8px 28px rgba(0,0,0,0.35)",
          }}
        >
          {toastMessage}
        </div>
      )}

      {/* Hidden render target for PDF/PNG export */}
      <div style={{ position: "fixed", left: "-20000px", top: 0, width: 0, height: 0, overflow: "hidden" }}>
        <ReportComponent
          ref={reportRef}
          result={result}
          threat={threat}
          chatInsight={latestAssistantInsight}
          generatedAt={new Date().toLocaleString()}
        />
      </div>
    </>
  );
}

