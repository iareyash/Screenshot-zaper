import { PresetPrompt } from "../types";

export const PRESET_PROMPTS: PresetPrompt[] = [
  {
    id: "explain_screen",
    title: "Explain Screen",
    iconName: "HelpCircle",
    category: "general",
    promptText: "Analyze this screen capture and explain what is displayed. Highlight key elements, layout structure, and main content clearly.",
    description: "Get a clear summary of what is visible on screen."
  },
  {
    id: "debug_code",
    title: "Debug Error / Code",
    iconName: "Bug",
    category: "code_debug",
    promptText: "Inspect the code or error message visible on this screen. Identify bugs, syntax issues, or stack traces, explain the root cause, and provide the exact fix with corrected code.",
    description: "Find and fix bugs in code or terminal errors."
  },
  {
    id: "ocr_extract",
    title: "Extract Text & OCR",
    iconName: "FileText",
    category: "ocr_extract",
    promptText: "Extract all visible text, code blocks, tabular data, and lists from this screen capture. Output in clean, structured Markdown format without losing information.",
    description: "Copy all visible text and code verbatim."
  },
  {
    id: "solve_math",
    title: "Solve Math & Logic",
    iconName: "Calculator",
    category: "solve_math",
    promptText: "Analyze the mathematical formula, diagram, or logic problem visible on screen. Solve it step-by-step and state the final result prominently.",
    description: "Step-by-step solver for formulas, equations & puzzles."
  },
  {
    id: "ui_audit",
    title: "UI / UX Review",
    iconName: "Layout",
    category: "ui_audit",
    promptText: "Perform a comprehensive UI/UX design audit on this interface screenshot. Critique alignment, typography hierarchy, contrast, usability, and suggest specific improvement code or CSS fixes.",
    description: "Get actionable visual design & usability feedback."
  },
  {
    id: "summary_notes",
    title: "Summarize Page",
    iconName: "Sparkles",
    category: "summary",
    promptText: "Provide concise bullet-point notes summarizing the key information, main takeaways, and actionable points visible in this screen capture.",
    description: "Generate instant bulleted executive summary."
  }
];
