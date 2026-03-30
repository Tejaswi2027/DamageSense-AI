import React from 'react';

function severityFromThreat(threat) {
  if (threat >= 70) return 'HIGH';
  if (threat >= 40) return 'MEDIUM';
  return 'LOW';
}

function cleanLabel(label = '') {
  return String(label).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

const ReportComponent = React.forwardRef(function ReportComponent(
  { result, threat, chatInsight, generatedAt },
  ref
) {
  const severity = result?.severity || severityFromThreat(threat || 0);
  const detections = result?.detections || [];
  const timestamp = generatedAt || new Date().toLocaleString();

  return (
    <div
      ref={ref}
      className="w-[1024px] bg-white text-black p-10 font-sans"
      style={{ lineHeight: 1.5 }}
    >
      <header className="border-b border-neutral-300 pb-4 mb-6">
        <h1 className="text-3xl font-bold tracking-tight">DamageSense AI Report</h1>
        <p className="text-neutral-600 mt-1">Vehicle Damage Analysis</p>
        <p className="text-sm text-neutral-500 mt-2">Generated: {timestamp}</p>
      </header>

      <section className="mb-6">
        <h2 className="text-lg font-semibold border-b border-neutral-200 pb-2 mb-3">Detected Damages</h2>
        {detections.length === 0 ? (
          <p className="text-neutral-700">No explicit damages detected in this scan.</p>
        ) : (
          <div className="space-y-2">
            {detections.map((d, i) => (
              <div key={`${d.label}-${i}`} className="flex items-center justify-between border border-neutral-200 rounded-lg px-3 py-2">
                <div className="font-medium">{cleanLabel(d.label)}</div>
                <div className="text-sm text-neutral-700">
                  Confidence: {Math.round((d.confidence || 0) * 100)}% | Severity: {d.severity || severity}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mb-6">
        <h2 className="text-lg font-semibold border-b border-neutral-200 pb-2 mb-3">Threat Assessment</h2>
        <div className="flex items-center justify-between mb-2">
          <div className="font-medium">Threat Level: {severity}</div>
          <div className="font-semibold">{threat || 0}%</div>
        </div>
        <div className="w-full h-4 bg-neutral-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-neutral-800 rounded-full"
            style={{ width: `${Math.max(0, Math.min(100, threat || 0))}%` }}
          />
        </div>
      </section>

      <section className="mb-6">
        <h2 className="text-lg font-semibold border-b border-neutral-200 pb-2 mb-3">AI Summary</h2>
        <p className="text-neutral-800">
          {result?.description || 'No AI summary available.'}
        </p>
      </section>

      <section className="mb-6">
        <h2 className="text-lg font-semibold border-b border-neutral-200 pb-2 mb-3">Recommendations</h2>
        <ul className="list-disc pl-6 text-neutral-800 space-y-1">
          <li>Prioritize repair of high-severity damages to prevent structural risk escalation.</li>
          <li>Avoid high-speed driving until critical damage points are inspected by a mechanic.</li>
          <li>Use this report with visual evidence when filing an insurance claim.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-semibold border-b border-neutral-200 pb-2 mb-3">Chatbot Insights</h2>
        <p className="text-neutral-800">
          {chatInsight || 'No chatbot insights were captured for this report.'}
        </p>
      </section>
    </div>
  );
});

export default ReportComponent;
