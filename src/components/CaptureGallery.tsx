import React, { useState } from "react";
import { History, Image, Trash2, ExternalLink, Download, Sparkles, Search, Clock } from "lucide-react";
import { AnalysisHistoryItem, ScreenCaptureItem } from "../types";

interface CaptureGalleryProps {
  history: AnalysisHistoryItem[];
  onSelectCapture: (capture: ScreenCaptureItem) => void;
  onClearHistory: () => void;
  onDeleteHistoryItem: (id: string) => void;
}

export const CaptureGallery: React.FC<CaptureGalleryProps> = ({
  history,
  onSelectCapture,
  onClearHistory,
  onDeleteHistoryItem,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.prompt.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.response.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleDownloadImage = (dataUrl: string, filename: string) => {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `${filename || "screen-capture"}-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-slate-100 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <History className="w-5 h-5 text-indigo-400" />
          <div>
            <h2 className="text-base font-bold text-white">Capture & Analysis Gallery</h2>
            <p className="text-xs text-slate-400">
              History of captured screens, crops, and generated AI responses.
            </p>
          </div>
        </div>

        {history.length > 0 && (
          <button
            onClick={onClearHistory}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-colors self-start sm:self-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Gallery ({history.length})</span>
          </button>
        )}
      </div>

      {/* Filter Bar */}
      {history.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search prompts or analysis..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center space-x-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
            {["all", "general", "code_debug", "ocr_extract", "solve_math"].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-lg capitalize whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {cat.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Gallery Grid */}
      {filteredHistory.length === 0 ? (
        <div className="text-center py-10 bg-slate-950/40 border border-dashed border-slate-800 rounded-xl space-y-2">
          <Image className="w-8 h-8 text-slate-600 mx-auto" />
          <p className="text-xs text-slate-400">No screen captures in gallery yet.</p>
          <p className="text-[11px] text-slate-500">
            Click the floating HUD button or select a sample screen to begin capturing.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1 scrollbar-thin">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              className="bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl p-3 space-y-3 transition-all flex flex-col justify-between group"
            >
              <div className="space-y-2">
                {/* Thumbnail Header */}
                <div className="relative rounded-lg overflow-hidden bg-slate-900 aspect-video border border-slate-800">
                  <img
                    src={item.capture.dataUrl}
                    alt="Capture thumbnail"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2 flex items-center space-x-1">
                    <button
                      onClick={() => handleDownloadImage(item.capture.dataUrl, item.category)}
                      title="Download image"
                      className="p-1.5 bg-slate-900/80 hover:bg-slate-900 text-slate-200 rounded-md backdrop-blur-sm transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteHistoryItem(item.id)}
                      title="Delete record"
                      className="p-1.5 bg-rose-950/80 hover:bg-rose-900 text-rose-300 rounded-md backdrop-blur-sm transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 text-[10px] font-mono bg-slate-900/80 text-indigo-300 rounded backdrop-blur-sm border border-indigo-500/20">
                    {item.capture.width}×{item.capture.height} px
                  </span>
                </div>

                {/* Prompt Info */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </span>
                    <span className="px-1.5 py-0.5 bg-indigo-950 text-indigo-300 rounded border border-indigo-800/40 uppercase font-mono text-[9px]">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-200 line-clamp-2">{item.prompt}</p>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => onSelectCapture(item.capture)}
                className="w-full flex items-center justify-center space-x-1.5 py-1.5 px-3 text-xs font-semibold bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white rounded-lg transition-all"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-400 group-hover:text-white" />
                <span>Re-Analyze Image</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
