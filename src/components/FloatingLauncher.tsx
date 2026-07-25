import React, { useState, useRef, useEffect } from "react";
import { Camera, Bot, X, Sparkles, Move, Minimize2, ChevronRight, Terminal } from "lucide-react";

interface FloatingLauncherProps {
  onTriggerCapture: () => void;
  onToggleHUD: () => void;
  isHUDOpen: boolean;
  hasActiveCapture: boolean;
}

export const FloatingLauncher: React.FC<FloatingLauncherProps> = ({
  onTriggerCapture,
  onToggleHUD,
  isHUDOpen,
  hasActiveCapture,
}) => {
  const [position, setPosition] = useState({ x: 20, y: 120 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const newX = Math.max(10, Math.min(window.innerWidth - 220, e.clientX - dragOffset.x));
      const newY = Math.max(10, Math.min(window.innerHeight - 80, e.clientY - dragOffset.y));
      setPosition({ x: newX, y: newY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, dragOffset]);

  return (
    <div
      style={{ left: `${position.x}px`, top: `${position.y}px` }}
      className="fixed z-40 select-none group transition-shadow duration-300"
    >
      <div className="relative flex items-center bg-slate-900/90 hover:bg-slate-900 border border-indigo-500/40 hover:border-indigo-500 shadow-2xl shadow-indigo-500/20 rounded-2xl p-2 backdrop-blur-md text-white transition-all transform hover:scale-105">
        {/* Drag handle */}
        <div
          onMouseDown={handleMouseDown}
          className="p-1.5 cursor-grab active:cursor-grabbing text-slate-500 hover:text-indigo-300 transition-colors"
          title="Drag widget position"
        >
          <Move className="w-3.5 h-3.5" />
        </div>

        {!isCollapsed ? (
          <div className="flex items-center space-x-2 pl-1 pr-2">
            {/* Quick Screen Capture Button */}
            <button
              onClick={onTriggerCapture}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all active:scale-95"
            >
              <Camera className="w-4 h-4" />
              <span>Capture Screen</span>
            </button>

            {/* Toggle HUD Button */}
            <button
              onClick={onToggleHUD}
              className={`p-2 rounded-xl text-xs font-semibold border transition-all ${
                isHUDOpen
                  ? "bg-indigo-950 text-indigo-300 border-indigo-500/50"
                  : "bg-slate-800 text-slate-300 hover:text-white border-slate-700"
              }`}
              title="Toggle HUD Control Panel"
            >
              <Sparkles className="w-4 h-4 text-indigo-400" />
            </button>

            {/* Minimize Pill */}
            <button
              onClick={() => setIsCollapsed(true)}
              className="p-1 text-slate-500 hover:text-slate-300 rounded-lg"
              title="Minimize to Orb"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          /* Collapsed Floating Orb */
          <button
            onClick={() => setIsCollapsed(false)}
            className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg flex items-center space-x-1"
          >
            <Bot className="w-4 h-4 animate-bounce" />
            <ChevronRight className="w-3.5 h-3.5 text-indigo-200" />
          </button>
        )}

        {/* Hotkey Badge */}
        <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 px-2 py-0.5 bg-slate-950/90 text-indigo-300 border border-indigo-500/20 rounded-full text-[9px] font-mono pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
          Alt + S
        </div>
      </div>
    </div>
  );
};
