import { PresetPrompt, SampleScreen } from "../types";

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

// Helper SVG Canvas Data URL generator for rich demo sample screens
function createSampleCanvas(type: 'error' | 'dashboard' | 'code' | 'math'): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  if (type === 'error') {
    // Terminal Error Screen
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 1000, 600);
    
    // Header bar
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 1000, 40);
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(20, 20, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(40, 20, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#10b981'; ctx.beginPath(); ctx.arc(60, 20, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#94a3b8'; ctx.font = '14px monospace'; ctx.fillText('bash - npm run dev - 80x24', 90, 25);

    // Error content
    ctx.font = '16px monospace';
    ctx.fillStyle = '#ef4444';
    ctx.fillText('Uncaught TypeError: Cannot read properties of undefined (reading "map")', 40, 90);
    
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('    at UserList (src/components/UserList.tsx:28:34)', 40, 120);
    ctx.fillText('    at renderWithHooks (node_modules/react-dom/cjs/react-dom.development.js:16305)', 40, 145);
    ctx.fillText('    at mountIndeterminateComponent (node_modules/react-dom/cjs/react-dom.development.js:20074)', 40, 170);

    ctx.fillStyle = '#38bdf8';
    ctx.fillText('// src/components/UserList.tsx', 40, 220);
    
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(' 26 | export function UserList({ users }) {', 40, 250);
    ctx.fillText(' 27 |   return (', 40, 275);
    ctx.fillStyle = '#f43f5e';
    ctx.fillText('>28 |     <div className="grid">{users.map(u => <UserCard key={u.id} user={u} />)}</div>', 40, 300);
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(' 29 |   );', 40, 325);
    ctx.fillText(' 30 | }', 40, 350);

    ctx.fillStyle = '#f59e0b';
    ctx.fillText('⚡ Hint: "users" is initially undefined before async fetch completes.', 40, 420);
  } else if (type === 'dashboard') {
    // SaaS Analytics Dashboard Screen
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 1000, 600);

    // Sidebar
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 220, 600);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('📊 DataFlow AI', 25, 45);
    ctx.fillStyle = '#94a3b8'; ctx.font = '14px sans-serif';
    ctx.fillText('Overview', 25, 100); ctx.fillText('Analytics', 25, 140); ctx.fillText('Customers', 25, 180); ctx.fillText('Settings', 25, 220);

    // Main content
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 24px sans-serif'; ctx.fillText('Monthly Revenue & Active Users', 250, 50);

    // Metric cards
    const drawCard = (x: number, y: number, w: number, h: number, title: string, val: string, change: string) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
      ctx.strokeStyle = '#e2e8f0'; ctx.stroke();
      ctx.fillStyle = '#64748b'; ctx.font = '13px sans-serif'; ctx.fillText(title, x + 16, y + 28);
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 22px sans-serif'; ctx.fillText(val, x + 16, y + 58);
      ctx.fillStyle = '#10b981'; ctx.font = '13px sans-serif'; ctx.fillText(change, x + 16, y + 82);
    };

    drawCard(250, 80, 220, 100, 'Total MRR', '$48,250.00', '↑ +14.2% vs last month');
    drawCard(490, 80, 220, 100, 'Active Subscribers', '1,420 users', '↑ +8.1% new signups');
    drawCard(730, 80, 220, 100, 'Conversion Rate', '4.85%', '↑ +1.2% checkout');

    // Chart mock
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.roundRect(250, 210, 700, 350, 12); ctx.fill();
    ctx.strokeStyle = '#e2e8f0'; ctx.stroke();

    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 16px sans-serif'; ctx.fillText('User Growth Trend (2026)', 280, 245);
    ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(280, 500);
    ctx.bezierCurveTo(380, 480, 480, 380, 580, 350);
    ctx.bezierCurveTo(680, 320, 780, 280, 880, 270);
    ctx.stroke();
  } else if (type === 'math') {
    // Math & Geometry Problem Screen
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 1000, 600);

    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 26px serif';
    ctx.fillText('Calculus & Geometry Problem #4', 50, 60);

    ctx.font = '20px serif';
    ctx.fillText('Find the area bounded by f(x) = -x² + 4x and g(x) = x.', 50, 110);
    ctx.fillText('Step 1: Set equations equal to find intersection points:', 50, 160);
    ctx.fillStyle = '#2563eb';
    ctx.fillText('-x² + 4x = x  ⇒  x² - 3x = 0  ⇒  x(x - 3) = 0', 70, 200);
    ctx.fillStyle = '#0f172a';
    ctx.fillText('Intersection bounds: x = 0 and x = 3', 70, 240);

    ctx.fillText('Integral setup:', 50, 290);
    ctx.fillStyle = '#d97706'; ctx.font = 'bold 22px serif';
    ctx.fillText('Area = ∫₀³ [ (-x² + 4x) - x ] dx = ∫₀³ (3x - x²) dx', 70, 330);

    // Draw coordinate plane
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(600, 500); ctx.lineTo(600, 100); ctx.stroke(); // Y
    ctx.beginPath(); ctx.moveTo(550, 450); ctx.lineTo(950, 450); ctx.stroke(); // X

    // Parabola f(x) = -x^2 + 4x
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= 4; x += 0.1) {
      const px = 600 + x * 80;
      const py = 450 - (-x * x + 4 * x) * 50;
      if (x === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Line g(x) = x
    ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(600, 450);
    ctx.lineTo(600 + 4 * 80, 450 - 4 * 50);
    ctx.stroke();
  } else {
    // Code snippet screen
    ctx.fillStyle = '#1e1e2e';
    ctx.fillRect(0, 0, 1000, 600);

    ctx.fillStyle = '#89b4fa'; ctx.font = '18px monospace';
    ctx.fillText('// React Custom Hook: useScreenCapture.ts', 40, 50);

    const lines = [
      'import { useState, useCallback } from "react";',
      '',
      'export function useScreenCapture() {',
      '  const [stream, setStream] = useState<MediaStream | null>(null);',
      '  const [capturing, setCapturing] = useState(false);',
      '',
      '  const captureScreen = useCallback(async () => {',
      '    try {',
      '      setCapturing(true);',
      '      const mediaStream = await navigator.mediaDevices.getDisplayMedia({',
      '        video: { displaySurface: "browser" },',
      '        audio: false,',
      '      });',
      '      setStream(mediaStream);',
      '      return mediaStream;',
      '    } catch (err) {',
      '      console.error("Screen capture cancelled or denied:", err);',
      '      return null;',
      '    } finally {',
      '      setCapturing(false);',
      '    }',
      '  }, []);',
      '',
      '  return { captureScreen, stream, capturing };',
      '}'
    ];

    let y = 90;
    lines.forEach((line) => {
      ctx.fillStyle = line.startsWith('import') ? '#cba6f7' : line.startsWith('export') || line.includes('const') ? '#f38ba8' : '#cdd6f4';
      ctx.fillText(line, 40, y);
      y += 20;
    });
  }

  return canvas.toDataURL('image/png');
}

export function getSampleScreens(): SampleScreen[] {
  return [
    {
      id: "sample_error",
      title: "React Runtime Error Screen",
      category: "Bug Debugging",
      description: "TypeError stack trace in React component render method.",
      dataUrl: createSampleCanvas('error'),
      suggestedPrompt: "Inspect this React runtime error, pinpoint why 'users' is undefined, and give me the fix."
    },
    {
      id: "sample_dashboard",
      title: "SaaS Analytics Dashboard",
      category: "Data Analysis",
      description: "MRR metrics, active user trends, and conversion charts.",
      dataUrl: createSampleCanvas('dashboard'),
      suggestedPrompt: "Summarize the key metric cards and growth trends shown on this analytics dashboard."
    },
    {
      id: "sample_math",
      title: "Calculus & Geometry Problem",
      category: "Math & Logic",
      description: "Bounded area integral equation and parabola diagram.",
      dataUrl: createSampleCanvas('math'),
      suggestedPrompt: "Complete the calculus integral calculation and find the exact numerical area."
    },
    {
      id: "sample_code",
      title: "TypeScript React Hook",
      category: "Code Review",
      description: "Custom useScreenCapture hook using Web MediaDevices API.",
      dataUrl: createSampleCanvas('code'),
      suggestedPrompt: "Review this custom React hook for performance, cleanup, and edge case handling."
    }
  ];
}
