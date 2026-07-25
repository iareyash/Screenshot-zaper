import React, { useState, useEffect } from "react";
import { Play, CheckCircle2, AlertCircle, Clock, Terminal, ChevronRight, Copy, ExternalLink, Code2 } from "lucide-react";
import { AutomationStepLog } from "../types";

interface AutomationInspectorProps {
  imageDataUrl: string | null;
  onRunAutomation: () => void;
  isSimulating: boolean;
  onOpenExporterModal: () => void;
}

export const AutomationInspector: React.FC<AutomationInspectorProps> = ({
  imageDataUrl,
  onRunAutomation,
  isSimulating,
  onOpenExporterModal,
}) => {
  const [activePhaseTab, setActivePhaseTab] = useState<number>(1);
  const [copiedScript, setCopiedScript] = useState(false);

  const phases = [
    {
      id: 1,
      title: "Phase 1: Screen Capture & Buffer",
      estTime: "1 to 2 hrs",
      description: "Trigger floating HUD widget, capture monitor canvas via displayMedia / DOM, write base64 to local memory buffer.",
      details: [
        "Hook global hotkey (Alt+S) or floating orb trigger button",
        "Capture window stream using navigator.mediaDevices.getDisplayMedia",
        "Draw video frame onto HTML5 Canvas element & extract base64 PNG payload",
        "Save screenshot image to browser indexedDB / memory store"
      ],
      selector: "window.navigator.mediaDevices.getDisplayMedia()"
    },
    {
      id: 2,
      title: "Phase 2: Browser Login & Session Payload",
      estTime: "2 to 4 hrs",
      description: "Automate browser session context, mount DOM payload, bypass file upload dialog via headless input injection.",
      details: [
        "Attach active persistent browser session (cookies / localStorage token)",
        "Query target AI input element: div[contenteditable='true'] or textarea#prompt-textarea",
        "Inject base64 Blob into hidden file input: input[type='file'][accept*='image']",
        "Dispatch DragEvent and ChangeEvent to trigger attachment preview rendering"
      ],
      selector: "textarea#prompt-textarea, input[type='file']"
    },
    {
      id: 3,
      title: "Phase 3: Scraping & Stream Monitor",
      estTime: "2 to 4 hrs",
      description: "Submit prompt, observe MutationObserver response streaming, extract rendered Markdown DOM tree.",
      details: [
        "Click send button: button[data-testid='send-button'] or press Enter",
        "Attach MutationObserver to .result-streaming DOM container",
        "Poll streaming state until button[data-testid='stop-button'] disappears",
        "Scrape text/markdown content from .markdown.prose article container"
      ],
      selector: "div.result-streaming, article div.markdown"
    },
    {
      id: 4,
      title: "Phase 4: Debugging & HUD Return",
      estTime: "0.5 to 1 hr",
      description: "Handle selector timing, Cloudflare/network fallbacks, pass scraped response payload back to floating popup HUD.",
      details: [
        "Timeout guard: fallback to direct vision API if selector polling exceeds 15s",
        "Sanitize scraped HTML/Markdown against XSS before passing to HUD",
        "PostMessage scraped payload back to extension popup window / overlay card",
        "Log latency metrics (Capture: ~120ms, Session: ~450ms, Scraping: ~1.2s)"
      ],
      selector: "window.postMessage({ type: 'AI_RESPONSE_READY' })"
    }
  ];

  const puppeteerSnippet = `// Automating ChatGPT browser upload without API
import puppeteer from 'puppeteer';

async function executeNoApiAutomation(imagePath) {
  const browser = await puppeteer.launch({
    headless: false, // Keep browser visible for manual login or session persistence
    userDataDir: './user_data' // Retain ChatGPT login cookies
  });

  const page = await browser.newPage();
  await page.goto('https://chatgpt.com', { waitUntil: 'networkidle2' });

  // Phase 2: File Upload
  const fileInput = await page.waitForSelector('input[type="file"]');
  await fileInput.uploadFile(imagePath);

  // Enter prompt
  await page.type('#prompt-textarea', 'Analyze this screen capture and return detailed insights.');
  await page.click('button[data-testid="send-button"]');

  // Phase 3: Wait for stream finish
  await page.waitForSelector('button[aria-label="Stop generating"]', { hidden: true, timeout: 60000 });

  // Scrape response
  const lastResponse = await page.evaluate(() => {
    const responses = document.querySelectorAll('article .markdown');
    return responses.length ? responses[responses.length - 1].innerText : '';
  });

  console.log('Scraped Response:', lastResponse);
  return lastResponse;
}`;

  const handleCopySnippet = () => {
    navigator.clipboard.writeText(puppeteerSnippet);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-slate-100 shadow-xl space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <Terminal className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white">Browser Automation & Scraper Inspector</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Simulate and inspect the 4-phase headless browser scraping pipeline to automate web uploads without API keys.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onOpenExporterModal}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-indigo-500/30 rounded-lg transition-colors"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Export Scraper Scripts</span>
          </button>

          <button
            onClick={onRunAutomation}
            disabled={isSimulating}
            className={`flex items-center space-x-2 px-4 py-2 text-xs font-bold text-white rounded-lg shadow-lg transition-all ${
              isSimulating
                ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30 active:scale-95"
            }`}
          >
            <Play className={`w-3.5 h-3.5 ${isSimulating ? "animate-spin" : ""}`} />
            <span>{isSimulating ? "Running Pipeline..." : "Simulate Scraping Pipeline"}</span>
          </button>
        </div>
      </div>

      {/* Phase Timeline Navigator */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {phases.map((p) => {
          const isActive = activePhaseTab === p.id;
          return (
            <button
              key={p.id}
              onClick={() => setActivePhaseTab(p.id)}
              className={`p-3 text-left rounded-xl border transition-all ${
                isActive
                  ? "bg-indigo-950/60 border-indigo-500/60 text-white shadow-md"
                  : "bg-slate-950/40 border-slate-800 text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                  Phase {p.id}
                </span>
                <span className="text-[10px] font-mono text-slate-500">{p.estTime}</span>
              </div>
              <p className="text-xs font-medium line-clamp-1">{p.title.split(":")[1] || p.title}</p>
            </button>
          );
        })}
      </div>

      {/* Active Phase Details */}
      {(() => {
        const activePhase = phases.find((p) => p.id === activePhaseTab) || phases[0];
        return (
          <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-indigo-300 flex items-center space-x-2">
                <span>{activePhase.title}</span>
              </h3>
              <span className="text-[11px] font-mono px-2 py-0.5 bg-slate-800 text-slate-300 rounded border border-slate-700">
                DOM Selector: {activePhase.selector}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{activePhase.description}</p>

            <div className="space-y-2">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Execution Steps & Logic:
              </span>
              <ul className="space-y-1.5">
                {activePhase.details.map((detail, idx) => (
                  <li key={idx} className="flex items-start space-x-2 text-xs text-slate-300">
                    <ChevronRight className="w-3.5 h-3.5 text-indigo-400 mt-0.5 shrink-0" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      })()}

      {/* Code Snippet Preview */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 bg-slate-800/80 border-b border-slate-800">
          <span className="text-xs font-mono text-slate-300">puppeteer-no-api-scraper.js</span>
          <button
            onClick={handleCopySnippet}
            className="flex items-center space-x-1 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{copiedScript ? "Copied!" : "Copy Code"}</span>
          </button>
        </div>
        <pre className="p-4 text-[11px] font-mono text-emerald-400/90 overflow-x-auto max-h-48 scrollbar-thin">
          {puppeteerSnippet}
        </pre>
      </div>
    </div>
  );
};
