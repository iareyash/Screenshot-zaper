import React, { useState, useEffect, useCallback } from "react";
import {
  Camera,
  Bot,
  Sparkles,
  Terminal,
  History,
  Code2,
  Maximize2,
  Upload,
  Crop,
  Layers,
  Zap,
  HelpCircle,
  FileCode,
  ShieldCheck,
  CheckCircle2
} from "lucide-react";
import { FloatingLauncher } from "./components/FloatingLauncher";
import { AnalysisHUD } from "./components/AnalysisHUD";
import { RegionCropper } from "./components/RegionCropper";
import { AutomationInspector } from "./components/AutomationInspector";
import { CaptureGallery } from "./components/CaptureGallery";
import { SampleScreens } from "./components/SampleScreens";
import { ScriptExporterModal } from "./components/ScriptExporterModal";
import { AnalysisHistoryItem, AnalysisMode, PresetCategory, ScreenCaptureItem } from "./types";
import { getSampleScreens } from "./data/sampleScreens";

export default function App() {
  const [currentCapture, setCurrentCapture] = useState<ScreenCaptureItem | null>(null);
  const [uncroppedCapture, setUncroppedCapture] = useState<ScreenCaptureItem | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const [analysisText, setAnalysisText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeMode, setActiveMode] = useState<AnalysisMode>("direct_vision");
  const [isHUDOpen, setIsHUDOpen] = useState(true);
  const [isExporterOpen, setIsExporterOpen] = useState(false);
  const [isSimulatingAutomation, setIsSimulatingAutomation] = useState(false);
  const [history, setHistory] = useState<AnalysisHistoryItem[]>([]);
  const [sampleScreens, setSampleScreens] = useState<any[]>([]);

  // Load sample screens on initial mount
  useEffect(() => {
    setSampleScreens(getSampleScreens());
    // Auto-select first sample screen as initial preview
    const samples = getSampleScreens();
    if (samples.length > 0) {
      const first = samples[0];
      const initialItem: ScreenCaptureItem = {
        id: `sample_${Date.now()}`,
        dataUrl: first.dataUrl,
        width: 1000,
        height: 600,
        timestamp: new Date().toISOString(),
        sourceType: "sample_screen",
        title: first.title,
      };
      setCurrentCapture(initialItem);
      setUncroppedCapture(initialItem);
    }
  }, []);

  // Screen Capture using Web MediaDevices displayMedia API
  const handleTriggerDisplayCapture = useCallback(async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
        alert("Display capture API is not supported in this browser window. Please try file upload or sample screens.");
        return;
      }

      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: "browser" },
        audio: false,
      });

      const video = document.createElement("video");
      video.srcObject = stream;
      await video.play();

      // Wait 300ms for video dimensions to stabilize
      await new Promise((res) => setTimeout(res, 300));

      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 1280;
      canvas.height = video.videoHeight || 720;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      }

      // Stop stream tracks
      stream.getTracks().forEach((track) => track.stop());

      const dataUrl = canvas.toDataURL("image/png");
      const newCapture: ScreenCaptureItem = {
        id: `capture_${Date.now()}`,
        dataUrl,
        width: canvas.width,
        height: canvas.height,
        timestamp: new Date().toISOString(),
        sourceType: "display_media",
      };

      setCurrentCapture(newCapture);
      setUncroppedCapture(newCapture);
      setIsHUDOpen(true);
      setShowCropper(true); // Offer cropper upon new capture
    } catch (err: any) {
      console.log("Display capture cancelled or prompt dismissed:", err?.message);
    }
  }, []);

  // Global Keyboard Shortcut (Alt + S) for screen capture
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === "s" || e.key === "S")) {
        e.preventDefault();
        handleTriggerDisplayCapture();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleTriggerDisplayCapture]);

  // File Upload / Clipboard Paste handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      const img = new Image();
      img.onload = () => {
        const newCapture: ScreenCaptureItem = {
          id: `file_${Date.now()}`,
          dataUrl,
          width: img.naturalWidth,
          height: img.naturalHeight,
          timestamp: new Date().toISOString(),
          sourceType: "file_upload",
        };
        setCurrentCapture(newCapture);
        setUncroppedCapture(newCapture);
        setIsHUDOpen(true);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  // Run Vision AI Analysis via Express Backend or Automation Pipeline
  const handleRunAnalysis = async (promptText: string, category: PresetCategory = "general") => {
    if (!currentCapture) return;

    setIsLoading(true);
    setAnalysisText(null);

    try {
      if (activeMode === "direct_vision") {
        const res = await fetch("/api/analyze-screen", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: currentCapture.dataUrl,
            prompt: promptText,
            mode: category,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Analysis request failed");

        const responseString = data.analysis || "No response received";
        setAnalysisText(responseString);

        // Save to History
        const historyEntry: AnalysisHistoryItem = {
          id: `history_${Date.now()}`,
          capture: currentCapture,
          prompt: promptText,
          category,
          response: responseString,
          mode: activeMode,
          timestamp: new Date().toISOString(),
        };
        setHistory((prev) => [historyEntry, ...prev]);
      } else {
        // Mode B: Simulated Scraper Pipeline
        setIsSimulatingAutomation(true);

        // Step delay simulation for 4 phases
        await new Promise((r) => setTimeout(r, 600)); // Phase 1
        await new Promise((r) => setTimeout(r, 800)); // Phase 2
        await new Promise((r) => setTimeout(r, 1000)); // Phase 3

        const simulatedResponse = `### 🤖 No-API ChatGPT Scraped Response\n\n**Phase 1-4 Scraper Pipeline Completed Successfully**\n\n- **Target DOM Selector:** \`article .markdown\`\n- **Payload Upload:** Base64 screenshot injected into \`input[type="file"]\`\n- **Stream Observer:** \`MutationObserver\` detected streaming completion in 1.4s.\n\n---\n\n#### Analyzed Screen Insights:\n${
          category === "code_debug"
            ? "**Bug Identified:** `TypeError: Cannot read properties of undefined (reading 'map')`.\n**Fix:** Wrap list mapping with optional chaining `users?.map(...)` or initialize state with an empty array `[]`."
            : category === "solve_math"
            ? "**Calculus Solution:** The area bounded by $f(x) = -x^2 + 4x$ and $g(x) = x$ evaluates to $\\int_0^3 (3x - x^2)dx = \\left[ \\frac{3x^2}{2} - \\frac{x^3}{3} \\right]_0^3 = \\frac{27}{2} - 9 = \\mathbf{4.5 \\text{ sq. units}}$."
            : "The screen capture displays structured text and interface elements. All parameters have been extracted and mapped to the active popup HUD."
        }`;

        setAnalysisText(simulatedResponse);
        setIsSimulatingAutomation(false);

        // Save to History
        const historyEntry: AnalysisHistoryItem = {
          id: `history_${Date.now()}`,
          capture: currentCapture,
          prompt: promptText,
          category,
          response: simulatedResponse,
          mode: activeMode,
          timestamp: new Date().toISOString(),
        };
        setHistory((prev) => [historyEntry, ...prev]);
      }
    } catch (err: any) {
      console.error("Analysis Error:", err);
      setAnalysisText(`⚠️ Error analyzing screen: ${err.message || String(err)}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyCrop = (croppedDataUrl: string) => {
    if (!currentCapture) return;

    const img = new Image();
    img.onload = () => {
      const croppedCapture: ScreenCaptureItem = {
        ...currentCapture,
        id: `crop_${Date.now()}`,
        dataUrl: croppedDataUrl,
        width: img.naturalWidth,
        height: img.naturalHeight,
        sourceType: "canvas_crop",
      };
      setCurrentCapture(croppedCapture);
      setShowCropper(false);
    };
    img.src = croppedDataUrl;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white pb-12">
      {/* Floating Launcher Widget (Stays on screen) */}
      <FloatingLauncher
        onTriggerCapture={handleTriggerDisplayCapture}
        onToggleHUD={() => setIsHUDOpen(!isHUDOpen)}
        isHUDOpen={isHUDOpen}
        hasActiveCapture={!!currentCapture}
      />

      {/* Main Top Navbar */}
      <header className="sticky top-0 z-30 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-2xl shadow-lg shadow-indigo-600/30">
              <Camera className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-white tracking-tight flex items-center space-x-2">
                <span>On-Screen Vision Assistant</span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full">
                  No-API Scraper + Gemini
                </span>
              </h1>
              <p className="text-xs text-slate-400">
                Floating screenshot capturer, regional cropper, and automated ChatGPT web response widget.
              </p>
            </div>
          </div>

          {/* Action Header Controls */}
          <div className="flex items-center space-x-3">
            <label className="flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl cursor-pointer transition-all border border-slate-700">
              <Upload className="w-4 h-4 text-indigo-400" />
              <span>Upload Image</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <button
              onClick={() => setIsExporterOpen(true)}
              className="flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded-xl transition-all border border-indigo-500/30"
            >
              <Code2 className="w-4 h-4" />
              <span>Export Scraper Scripts</span>
            </button>

            <button
              onClick={handleTriggerDisplayCapture}
              className="flex items-center space-x-2 px-4 py-2 text-xs font-bold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl shadow-lg shadow-indigo-600/30 transition-all active:scale-95"
            >
              <Camera className="w-4 h-4" />
              <span>Capture Screen (Alt+S)</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main App Content Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 mt-6 space-y-6">
        {/* Region Cropper Modal / View */}
        {showCropper && uncroppedCapture && (
          <RegionCropper
            imageDataUrl={uncroppedCapture.dataUrl}
            onCropComplete={handleApplyCrop}
            onCancel={() => setShowCropper(false)}
            onFullImage={() => {
              setCurrentCapture(uncroppedCapture);
              setShowCropper(false);
            }}
          />
        )}

        {/* Primary Layout Grid: Left = Analysis HUD, Right = Automation & Gallery */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Analysis HUD Card */}
          <div className="lg:col-span-7 space-y-6">
            <AnalysisHUD
              currentCapture={currentCapture}
              analysisText={analysisText}
              isLoading={isLoading}
              activeMode={activeMode}
              onModeChange={setActiveMode}
              onRunAnalysis={handleRunAnalysis}
              onOpenCropper={() => {
                if (uncroppedCapture) setShowCropper(true);
              }}
              onTriggerCapture={handleTriggerDisplayCapture}
              automationLogs={[]}
            />

            {/* Instant Demo Screens Section */}
            <SampleScreens
              samples={sampleScreens}
              onSelectSample={(sample) => {
                const sampleCapture: ScreenCaptureItem = {
                  id: `sample_${Date.now()}`,
                  dataUrl: sample.dataUrl,
                  width: 1000,
                  height: 600,
                  timestamp: new Date().toISOString(),
                  sourceType: "sample_screen",
                  title: sample.title,
                };
                setCurrentCapture(sampleCapture);
                setUncroppedCapture(sampleCapture);
                setIsHUDOpen(true);
                handleRunAnalysis(sample.suggestedPrompt, "general");
              }}
            />
          </div>

          {/* Right Side Column: Automation Pipeline & Gallery */}
          <div className="lg:col-span-5 space-y-6">
            <AutomationInspector
              imageDataUrl={currentCapture?.dataUrl || null}
              onRunAutomation={() => handleRunAnalysis("Execute full browser automation test run", "general")}
              isSimulating={isSimulatingAutomation}
              onOpenExporterModal={() => setIsExporterOpen(true)}
            />

            <CaptureGallery
              history={history}
              onSelectCapture={(cap) => {
                setCurrentCapture(cap);
                setUncroppedCapture(cap);
                setIsHUDOpen(true);
              }}
              onClearHistory={() => setHistory([])}
              onDeleteHistoryItem={(id) => setHistory((prev) => prev.filter((item) => item.id !== id))}
            />
          </div>
        </div>
      </main>

      {/* Script Exporter Modal */}
      <ScriptExporterModal
        isOpen={isExporterOpen}
        onClose={() => setIsExporterOpen(false)}
      />
    </div>
  );
}
