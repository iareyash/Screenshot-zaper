import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser middleware for base64 image payloads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Lazy initializer for Gemini client
let genAI: GoogleGenAI | null = null;
function getGenAIClient(): GoogleGenAI {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY environment variable is not set. Requests may fail if API key is required.");
    }
    genAI = new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return genAI;
}

// API Health route
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Primary Vision Analysis Route
app.post("/api/analyze-screen", async (req, res) => {
  try {
    const { imageBase64, mimeType = "image/png", prompt, mode = "general", customSystemInstruction } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "No image payload provided" });
    }

    // Clean base64 string
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const ai = getGenAIClient();

    let systemInstruction = "You are an elite real-time visual AI assistant that analyzes screen captures, code snippets, user interfaces, documents, error logs, and web pages. Provide concise, clear, directly helpful, structured markdown answers.";

    if (mode === "code_debug") {
      systemInstruction = "You are an expert software engineer inspecting a screenshot of code or an error message. Identify the bug, explain the root cause, and provide the exact corrected code block with syntax highlighting.";
    } else if (mode === "ocr_extract") {
      systemInstruction = "Extract all text, code, tables, and visible structured data from this screenshot accurately. Preserve original formatting, indentation, and structure.";
    } else if (mode === "solve_math") {
      systemInstruction = "Analyze this visual math problem, logic puzzle, or diagram step-by-step. Show all workings clearly and state the final answer prominently.";
    } else if (mode === "summary") {
      systemInstruction = "Summarize the key information visible on this screen in concise bullet points and highlight key takeaways.";
    }

    if (customSystemInstruction) {
      systemInstruction += ` ${customSystemInstruction}`;
    }

    const userPromptText = prompt && prompt.trim() ? prompt : "Analyze this screen capture and explain what is visible, highlighting any actionable insights, code, key text, or answers needed.";

    const imagePart = {
      inlineData: {
        mimeType: mimeType,
        data: cleanBase64,
      },
    };

    const textPart = {
      text: userPromptText,
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.2,
      },
    });

    const responseText = response.text || "No output generated from screen analysis.";

    return res.json({
      success: true,
      analysis: responseText,
      mode: mode,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Screen analysis error:", error);
    return res.status(500).json({
      error: "Failed to analyze screen",
      details: error?.message || String(error),
    });
  }
});

// Automation Script Exporter API
app.get("/api/exporter-templates", (_req, res) => {
  res.json({
    chromeExtension: {
      manifest: {
        manifest_version: 3,
        name: "ScreenShot AI Automation Popup",
        version: "1.0.0",
        description: "Capture screen region and automate ChatGPT/Gemini web upload without API",
        permissions: ["activeTab", "desktopCapture", "storage", "scripting"],
        action: {
          default_popup: "popup.html",
          default_icon: "icon.png"
        },
        background: {
          service_worker: "background.js"
        }
      },
      contentScript: `// content.js - Injected into active browser tab
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "CAPTURE_AND_UPLOADER") {
    console.log("Triggering floating screen capture HUD...");
    // Floating HUD trigger
  }
});`,
      puppeteerScript: `// puppeteer-automation.js
import puppeteer from 'puppeteer';

async function runScraper(screenshotPath) {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();
  
  console.log("Phase 1: Navigating to ChatGPT...");
  await page.goto('https://chatgpt.com', { waitUntil: 'networkidle2' });
  
  console.log("Phase 2: Attaching screenshot file...");
  const fileInput = await page.$('input[type="file"]');
  if (fileInput) {
    await fileInput.uploadFile(screenshotPath);
  }
  
  console.log("Phase 3: Submitting prompt & awaiting stream completion...");
  await page.keyboard.press('Enter');
  
  await page.waitForSelector('.result-streaming', { hidden: true, timeout: 60000 });
  
  const responseText = await page.evaluate(() => {
    const articles = document.querySelectorAll('article');
    const lastArticle = articles[articles.length - 1];
    return lastArticle ? lastArticle.innerText : '';
  });
  
  console.log("Phase 4: Scraped response:", responseText);
  await browser.close();
  return responseText;
}`
    }
  });
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
