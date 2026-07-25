import React from "react";
import { Monitor, Sparkles, ChevronRight, Play } from "lucide-react";
import { SampleScreen } from "../types";

interface SampleScreensProps {
  samples: SampleScreen[];
  onSelectSample: (sample: SampleScreen) => void;
}

export const SampleScreens: React.FC<SampleScreensProps> = ({ samples, onSelectSample }) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-slate-100 shadow-xl space-y-4">
      <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
        <Monitor className="w-5 h-5 text-indigo-400" />
        <div>
          <h2 className="text-base font-bold text-white">Instant Demo Screens (No Permission Needed)</h2>
          <p className="text-xs text-slate-400">
            Click any sample screen capture below to test cropping, analysis, and browser automation instantly.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {samples.map((sample) => (
          <button
            key={sample.id}
            onClick={() => onSelectSample(sample)}
            className="group relative bg-slate-950 border border-slate-800 hover:border-indigo-500/60 rounded-xl overflow-hidden p-3 text-left transition-all hover:shadow-lg hover:shadow-indigo-500/10 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="relative aspect-video bg-slate-900 rounded-lg overflow-hidden border border-slate-800/80">
                <img
                  src={sample.dataUrl}
                  alt={sample.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-2 left-2 px-1.5 py-0.5 text-[9px] font-semibold bg-slate-900/90 text-indigo-300 rounded border border-indigo-500/20 backdrop-blur-sm">
                  {sample.category}
                </span>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-200 group-hover:text-indigo-300 transition-colors">
                  {sample.title}
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
                  {sample.description}
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-900 text-[11px] font-semibold text-indigo-400 group-hover:text-indigo-300">
              <span className="flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Test Vision AI</span>
              </span>
              <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
