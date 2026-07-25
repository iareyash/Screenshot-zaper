export type AnalysisMode = "direct_vision" | "browser_sim";

export type PresetCategory = "general" | "code_debug" | "ocr_extract" | "solve_math" | "summary" | "ui_audit";

export interface PresetPrompt {
  id: string;
  title: string;
  iconName: string;
  category: PresetCategory;
  promptText: string;
  description: string;
}

export interface ScreenCaptureItem {
  id: string;
  dataUrl: string;
  width: number;
  height: number;
  timestamp: string;
  sourceType: "display_media" | "canvas_crop" | "file_upload" | "sample_screen";
  title?: string;
}

export interface AnalysisHistoryItem {
  id: string;
  capture: ScreenCaptureItem;
  prompt: string;
  category: PresetCategory;
  response: string;
  mode: AnalysisMode;
  timestamp: string;
  automationLogs?: AutomationStepLog[];
}

export interface AutomationStepLog {
  phase: 1 | 2 | 3 | 4;
  title: string;
  status: "pending" | "running" | "success" | "error";
  details: string;
  durationMs?: number;
  selector?: string;
  scrapedPayload?: string;
}

export interface SampleScreen {
  id: string;
  title: string;
  category: string;
  description: string;
  dataUrl: string;
  suggestedPrompt: string;
}
