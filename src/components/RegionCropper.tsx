import React, { useState, useRef, useEffect } from "react";
import { Crop, Check, RotateCcw, X, Maximize } from "lucide-react";

interface RegionCropperProps {
  imageDataUrl: string;
  onCropComplete: (croppedDataUrl: string) => void;
  onCancel: () => void;
  onFullImage: () => void;
}

interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const RegionCropper: React.FC<RegionCropperProps> = ({
  imageDataUrl,
  onCropComplete,
  onCancel,
  onFullImage,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [crop, setCrop] = useState<CropRect | null>(null);
  const [naturalDimensions, setNaturalDimensions] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      setNaturalDimensions({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.src = imageDataUrl;
  }, [imageDataUrl]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDrawing(true);
    setStartPos({ x, y });
    setCrop({ x, y, width: 0, height: 0 });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDrawing || !startPos || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const currentX = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const currentY = Math.max(0, Math.min(e.clientY - rect.top, rect.height));

    const x = Math.min(startPos.x, currentX);
    const y = Math.min(startPos.y, currentY);
    const width = Math.abs(currentX - startPos.x);
    const height = Math.abs(currentY - startPos.y);

    setCrop({ x, y, width, height });
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const handleApplyCrop = () => {
    if (!imageRef.current || !containerRef.current) return;

    // If no crop region drawn, use full image
    if (!crop || crop.width < 10 || crop.height < 10) {
      onFullImage();
      return;
    }

    const img = imageRef.current;
    const container = containerRef.current.getBoundingClientRect();

    // Scale factors between displayed image in UI and original image dimensions
    const scaleX = img.naturalWidth / container.width;
    const scaleY = img.naturalHeight / container.height;

    const sourceX = crop.x * scaleX;
    const sourceY = crop.y * scaleY;
    const sourceW = crop.width * scaleX;
    const sourceH = crop.height * scaleY;

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, sourceW);
    canvas.height = Math.max(1, sourceH);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(
      img,
      sourceX,
      sourceY,
      sourceW,
      sourceH,
      0,
      0,
      sourceW,
      sourceH
    );

    const croppedDataUrl = canvas.toDataURL("image/png");
    onCropComplete(croppedDataUrl);
  };

  return (
    <div className="flex flex-col h-full max-h-[85vh] bg-slate-900 text-slate-100 rounded-2xl overflow-hidden shadow-2xl border border-slate-700">
      {/* Header bar */}
      <div className="flex items-center justify-between px-5 py-3 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg">
            <Crop className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Crop Screen Region</h3>
            <p className="text-xs text-slate-400">
              Drag on image to select region of interest or click Full Image
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onFullImage}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg transition-colors"
          >
            <Maximize className="w-3.5 h-3.5" />
            <span>Full Image ({naturalDimensions.w}×{naturalDimensions.h})</span>
          </button>
          <button
            onClick={onCancel}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Canvas Container */}
      <div className="relative flex-1 bg-slate-950 flex items-center justify-center p-4 overflow-hidden select-none">
        <div
          ref={containerRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          className="relative max-w-full max-h-[60vh] cursor-crosshair overflow-hidden rounded-lg shadow-inner"
        >
          <img
            ref={imageRef}
            src={imageDataUrl}
            alt="Screen capture preview"
            className="max-w-full max-h-[60vh] object-contain block pointer-events-none"
            draggable={false}
          />

          {/* Dimmed Overlay when cropping */}
          {crop && crop.width > 5 && crop.height > 5 && (
            <>
              {/* Crop selection rectangle */}
              <div
                className="absolute border-2 border-indigo-400 bg-indigo-500/10 shadow-[0_0_0_9999px_rgba(0,0,0,0.6)] rounded-sm pointer-events-none"
                style={{
                  left: `${crop.x}px`,
                  top: `${crop.y}px`,
                  width: `${crop.width}px`,
                  height: `${crop.height}px`,
                }}
              >
                {/* Corner resize handle badges */}
                <div className="absolute -top-1 -left-1 w-2.5 h-2.5 bg-indigo-400 border border-white" />
                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-indigo-400 border border-white" />
                <div className="absolute -bottom-1 -left-1 w-2.5 h-2.5 bg-indigo-400 border border-white" />
                <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-indigo-400 border border-white" />

                {/* Dimension indicator badge */}
                <div className="absolute bottom-2 right-2 px-2 py-0.5 text-[10px] font-mono font-bold bg-slate-900/80 text-indigo-300 rounded backdrop-blur-sm border border-indigo-500/30">
                  {Math.round(crop.width)} × {Math.round(crop.height)} px
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Action Footer */}
      <div className="flex items-center justify-between px-5 py-3 bg-slate-800 border-t border-slate-700">
        <button
          onClick={() => setCrop(null)}
          className="flex items-center space-x-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Selection</span>
        </button>

        <div className="flex items-center space-x-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleApplyCrop}
            className="flex items-center space-x-2 px-5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-lg shadow-indigo-600/30 transition-all transform active:scale-95"
          >
            <Check className="w-4 h-4" />
            <span>{crop && crop.width > 10 ? "Analyze Cropped Region" : "Analyze Full Screenshot"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
