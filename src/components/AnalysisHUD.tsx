import React, { useState } from "react";
import Markdown from "react-markdown";
import {
  Sparkles,
  Bot,
  Terminal,
  Send,
  Copy,
  Check,
  Volume2,
  VolumeX,
  Maximize2,
  RefreshCw,
  HelpCircle,
  Bug,
  FileText,
  Calculator,
  Layout,
  Crop,
  Layers,
  Zap,
  Clock
} from "lucide-react";
import { AnalysisMode, PresetCategory, PresetPrompt, ScreenCaptureItem } from "../types";
import { PRESET_PROMPTS } from "../data/presetPrompts";

interface AnalysisHUDProps {
  currentCapture: ScreenCaptureItem | null;
  analysisText: string | null;
  isLoading: boolean;
  activeMode: AnalysisMode;
  onModeChange: (mode: AnalysisMode) => void;
  onRunAnalysis: (promptText: string, category: PresetCategory) => void;
  onOpenCropper: () => void;
  onTriggerCapture: () => void;
  automationLogs: any[];
}

export const AnalysisHUD: React.FC<AnalysisHUDProps> = ({
  currentCapture,
  analysisText,
  isLoading,
  activeMode,
  onModeChange,
  onRunAnalysis,
  onOpenCropper,
  onTriggerCapture,
  automationLogs,
}) => {
  const [customPrompt, setCustomPrompt] = useState("");
  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const handleCopy = () => {
    if (!analysisText) return;
    navigator.clipboard.writeText(analysisText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleSpeech = () => {
    if (!analysisText) return;

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(analysisText.replace(/[#*`_~]/g, ""));
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
      setIsPlayingAudio(true);
    }
  };

  const handleSubmitCustomPrompt = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!customPrompt.trim()) return;
    onRunAnalysis(customPrompt, "general");
  };

  const handlePresetClick = (preset: PresetPrompt) => {
    setCustomPrompt(preset.promptText);
    onRunAnalysis(preset.promptText, preset.category);
  };

  const getPresetIcon = (iconName: string) => {
    switch (iconName) {
      case "Bug": return <Bug className="w-3.5 h-3.5 text-rose-400" />;
      case "FileText": return <FileText className="w-3.5 h-3.5 text-emerald-400" />;
      case "Calculator": return <Calculator className="w-3.5 h-3.5 text-amber-400" />;
      case "Layout": return <Layout className="w-3.5 h-3.5 text-cyan-400" />;
      case "Sparkles": return <Sparkles className="w-3.5 h-3.5 text-indigo-400" />;
      default: return <HelpCircle className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-slate-100 shadow-2xl space-y-5">
      {/* Top Header & Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-600/20 text-indigo-400 rounded-xl border border-indigo-500/30">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <span>Vision AI HUD Control</span>
            </h2>
            <p className="text-xs text-slate-400">
              Instant screen analysis & no-API web automation engine.
            </p>
          </div>
        </div>

        {/* Engine Mode Toggle */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => onModeChange("direct_vision")}
            className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeMode === "direct_vision"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            <span>Direct Gemini Vision</span>
          </button>

          <button
            onClick={() => onModeChange("browser_sim")}
            className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeMode === "browser_sim"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            <span>Browser Scraping Sim</span>
          </button>
        </div>
      </div>

      {/* Screen Capture Preview Banner */}
      {currentCapture ? (
        <div className="relative group bg-slate-950 border border-slate-800 rounded-xl overflow-hidden p-3 flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:w-48 aspect-video bg-slate-900 rounded-lg overflow-hidden border border-slate-800 shrink-0">
            <img
              src={currentCapture.dataUrl}
              alt="Active Screen Capture"
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-1 right-1 px-1.5 py-0.5 text-[9px] font-mono bg-slate-900/90 text-indigo-300 rounded backdrop-blur-sm">
              {currentCapture.width}×{currentCapture.height}
            </span>
          </div>

          <div className="flex-1 space-y-2 w-full">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200 flex items-center space-x-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                <span>Source: {currentCapture.sourceType.replace("_", " ").toUpperCase()}</span>
              </span>

              <span className="text-[10px] text-slate-500 font-mono">
                {new Date(currentCapture.timestamp).toLocaleTimeString()}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={onOpenCropper}
                className="flex items-center space-x-1 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded-lg border border-indigo-500/20 transition-colors"
              >
                <Crop className="w-3.5 h-3.5" />
                <span>Crop Region</span>
              </button>

              <button
                onClick={onTriggerCapture}
                className="flex items-center space-x-1 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Recapture Screen</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6 bg-slate-950/60 border border-dashed border-slate-800 rounded-xl text-center space-y-3">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-full w-fit mx-auto">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-300">No Screen Capture Active</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Click the Floating Capture Orb on screen or select a sample screen below to start.
            </p>
          </div>
          <button
            onClick={onTriggerCapture}
            className="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-lg shadow-indigo-600/30 transition-all"
          >
            Capture Active Window Now
          </button>
        </div>
      )}

      {/* Preset Action Chips */}
      <div className="space-y-2">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Quick AI Vision Presets:
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {PRESET_PROMPTS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => handlePresetClick(preset)}
              disabled={isLoading || !currentCapture}
              className="flex items-center space-x-2 p-2.5 bg-slate-950 hover:bg-slate-800/80 border border-slate-800/80 hover:border-slate-700 rounded-xl text-left transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="p-1.5 bg-slate-900 group-hover:bg-slate-700 rounded-lg shrink-0">
                {getPresetIcon(preset.iconName)}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-medium text-slate-200 group-hover:text-indigo-300 truncate">
                  {preset.title}
                </p>
                <p className="text-[10px] text-slate-500 truncate">{preset.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Custom Prompt Input */}
      <form onSubmit={handleSubmitCustomPrompt} className="space-y-2">
        <div className="relative">
          <input
            type="text"
            placeholder="Ask anything about this screen capture... (e.g., 'What error is shown on line 28?')"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            disabled={isLoading || !currentCapture}
            className="w-full pl-4 pr-12 py-2.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || !customPrompt.trim() || !currentCapture}
            className="absolute right-1.5 top-1.5 p-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white rounded-lg transition-colors shadow-md"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>

      {/* Response Card Display */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3 min-h-[160px] flex flex-col justify-between">
        <div className="flex items-center justify-between pb-2 border-b border-slate-900">
          <div className="flex items-center space-x-2">
            <Bot className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-semibold text-slate-200">AI Response Output</span>
            {activeMode === "browser_sim" && (
              <span className="text-[10px] px-2 py-0.5 bg-emerald-950/80 text-emerald-400 border border-emerald-800/50 font-mono rounded">
                NO-API BROWSER SCRAPED
              </span>
            )}
          </div>

          {analysisText && (
            <div className="flex items-center space-x-2">
              <button
                onClick={handleToggleSpeech}
                title={isPlayingAudio ? "Stop Audio" : "Read Aloud"}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              >
                {isPlayingAudio ? <VolumeX className="w-4 h-4 text-amber-400" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <button
                onClick={handleCopy}
                title="Copy markdown"
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          )}
        </div>

        {/* Markdown Content or Loading state */}
        <div className="flex-1 overflow-y-auto max-h-[320px] pr-1 scrollbar-thin">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-10 space-y-3 text-slate-400">
              <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
              <p className="text-xs font-medium text-slate-300">
                {activeMode === "browser_sim"
                  ? "Phase 2 & 3: Uploading & Scraping ChatGPT DOM..."
                  : "Analyzing vision content via Gemini AI..."}
              </p>
            </div>
          ) : analysisText ? (
            <div className="prose prose-invert prose-xs max-w-none text-slate-200 leading-relaxed space-y-2">
              <Markdown>{analysisText}</Markdown>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500 space-y-1">
              <p className="text-xs font-medium text-slate-400">Ready to analyze</p>
              <p className="text-[11px]">Select an action preset or enter a prompt above.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
