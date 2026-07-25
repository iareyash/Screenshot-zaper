import React, { useState } from "react";
import { X, Copy, Check, Download, Code2, Chrome, Terminal, FileCode } from "lucide-react";

interface ScriptExporterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ScriptExporterModal: React.FC<ScriptExporterModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<"chrome_ext" | "puppeteer" | "playwright" | "python">("chrome_ext");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const chromeManifest = `{
  "manifest_version": 3,
  "name": "Screen capture to ChatGPT No-API Assistant",
  "version": "1.0.0",
  "description": "Floating screen area capturer and ChatGPT DOM scraper",
  "permissions": ["activeTab", "desktopCapture", "storage", "scripting"],
  "host_permissions": ["https://chatgpt.com/*"],
  "action": {
    "default_popup": "popup.html",
    "default_title": "Capture Screen & Send"
  },
  "background": {
    "service_worker": "background.js"
  }
}`;

  const chromeBackground = `// background.js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "CAPTURE_VISIBLE_TAB") {
    chrome.tabs.captureVisibleTab(null, { format: "png" }, (dataUrl) => {
      sendResponse({ dataUrl });
    });
    return true; // Keep message channel open for async response
  }
});`;

  const chromeContentScript = `// content.js - Injected into chatgpt.com
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "INJECT_AND_SUBMIT") {
    const { imageDataUrl, promptText } = request;

    // Convert Base64 to File
    fetch(imageDataUrl)
      .then(res => res.blob())
      .then(blob => {
        const file = new File([blob], "screenshot.png", { type: "image/png" });
        const fileInput = document.querySelector('input[type="file"]');

        if (fileInput) {
          const container = new DataTransfer();
          container.items.add(file);
          fileInput.files = container.files;
          fileInput.dispatchEvent(new Event("change", { bubbles: true }));
        }

        // Fill prompt
        const textarea = document.querySelector("#prompt-textarea");
        if (textarea) {
          textarea.value = promptText || "Explain this screenshot";
          textarea.dispatchEvent(new Event("input", { bubbles: true }));
        }

        // Click send button
        setTimeout(() => {
          const sendBtn = document.querySelector('button[data-testid="send-button"]');
          if (sendBtn) sendBtn.click();
        }, 500);
      });
  }
});`;

  const puppeteerCode = `// puppeteer-no-api.js
const puppeteer = require('puppeteer');
const fs = require('fs');

(async () => {
  // Launch browser with user profile to preserve login session
  const browser = await puppeteer.launch({
    headless: false,
    userDataDir: './chatgpt_session'
  });

  const page = await browser.newPage();
  await page.goto('https://chatgpt.com');

  console.log('Phase 1 & 2: Uploading screenshot...');
  const fileInput = await page.waitForSelector('input[type="file"]');
  await fileInput.uploadFile('./screen_capture.png');

  await page.type('#prompt-textarea', 'Analyze this screen capture');
  await page.click('button[data-testid="send-button"]');

  console.log('Phase 3: Waiting for response stream to complete...');
  await page.waitForSelector('button[aria-label="Stop generating"]', { hidden: true, timeout: 90000 });

  const result = await page.evaluate(() => {
    const markdownNodes = document.querySelectorAll('.markdown');
    return markdownNodes.length ? markdownNodes[markdownNodes.length - 1].innerText : '';
  });

  console.log('Phase 4: Output Scraped Result:\n', result);
  await browser.close();
})();`;

  const playwrightCode = `// playwright-scraper.ts
import { chromium } from 'playwright';

async function runScreenScraper(imagePath: string) {
  const context = await chromium.launchPersistentContext('./user_data', {
    headless: false,
  });

  const page = await context.newPage();
  await page.goto('https://chatgpt.com');

  // Upload file
  const fileChooserPromise = page.waitForEvent('filechooser');
  await page.click('button[aria-label*="Attach"]');
  const fileChooser = await fileChooserPromise;
  await fileChooser.setFiles(imagePath);

  // Type & Send
  await page.fill('#prompt-textarea', 'Explain this screenshot');
  await page.click('button[data-testid="send-button"]');

  // Wait for finish
  await page.waitForSelector('button[aria-label="Stop generating"]', { state: 'detached', timeout: 60000 });

  const text = await page.locator('.markdown').last().innerText();
  console.log('Response:', text);
  await context.close();
}

runScreenScraper('./screenshot.png');`;

  const pythonCode = `# selenium_no_api.py
import time
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys

options = webdriver.ChromeOptions()
options.add_argument("user-data-dir=./selenium_chatgpt_profile")

driver = webdriver.Chrome(options=options)
driver.get("https://chatgpt.com")

time.sleep(2)

# File upload
file_input = driver.find_element(By.CSS_SELECTOR, "input[type='file']")
file_input.send_keys("/path/to/screenshot.png")

# Prompt
textarea = driver.find_element(By.ID, "prompt-textarea")
textarea.send_keys("Analyze this screenshot")
textarea.send_keys(Keys.RETURN)

# Wait and scrape
time.sleep(15)
responses = driver.find_elements(By.CSS_SELECTOR, "article .markdown")
if responses:
    print("Scraped Output:\n", responses[-1].text)

driver.quit()`;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Browser Automation & Extension Exporter</h3>
              <p className="text-xs text-slate-400">
                Download or copy ready-to-use scripts to run screen automation locally on your desktop.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center border-b border-slate-800 px-6 bg-slate-950/60">
          <button
            onClick={() => setActiveTab("chrome_ext")}
            className={`flex items-center space-x-2 py-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "chrome_ext"
                ? "border-indigo-500 text-indigo-400 bg-indigo-500/10"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Chrome className="w-4 h-4" />
            <span>Chrome Extension (V3)</span>
          </button>

          <button
            onClick={() => setActiveTab("puppeteer")}
            className={`flex items-center space-x-2 py-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "puppeteer"
                ? "border-indigo-500 text-indigo-400 bg-indigo-500/10"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Puppeteer (Node.js)</span>
          </button>

          <button
            onClick={() => setActiveTab("playwright")}
            className={`flex items-center space-x-2 py-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "playwright"
                ? "border-indigo-500 text-indigo-400 bg-indigo-500/10"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <FileCode className="w-4 h-4" />
            <span>Playwright (TS)</span>
          </button>

          <button
            onClick={() => setActiveTab("python")}
            className={`flex items-center space-x-2 py-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "python"
                ? "border-indigo-500 text-indigo-400 bg-indigo-500/10"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>Python (Selenium)</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {activeTab === "chrome_ext" && (
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-mono text-indigo-300">
                  <span>manifest.json</span>
                  <button
                    onClick={() => handleCopy(chromeManifest, "manifest")}
                    className="flex items-center space-x-1 text-slate-400 hover:text-white"
                  >
                    {copiedKey === "manifest" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === "manifest" ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <pre className="p-3 bg-slate-950 text-xs font-mono text-slate-300 rounded-lg overflow-x-auto">
                  {chromeManifest}
                </pre>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-mono text-indigo-300">
                  <span>content.js</span>
                  <button
                    onClick={() => handleCopy(chromeContentScript, "content")}
                    className="flex items-center space-x-1 text-slate-400 hover:text-white"
                  >
                    {copiedKey === "content" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === "content" ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <pre className="p-3 bg-slate-950 text-xs font-mono text-emerald-400/90 rounded-lg overflow-x-auto">
                  {chromeContentScript}
                </pre>
              </div>
            </div>
          )}

          {activeTab === "puppeteer" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-indigo-300">
                <span>puppeteer-no-api.js</span>
                <button
                  onClick={() => handleCopy(puppeteerCode, "pup")}
                  className="flex items-center space-x-1 text-slate-400 hover:text-white"
                >
                  {copiedKey === "pup" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === "pup" ? "Copied" : "Copy Code"}</span>
                </button>
              </div>
              <pre className="p-4 bg-slate-950 text-xs font-mono text-emerald-400/90 rounded-lg overflow-x-auto max-h-[50vh]">
                {puppeteerCode}
              </pre>
            </div>
          )}

          {activeTab === "playwright" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-indigo-300">
                <span>playwright-scraper.ts</span>
                <button
                  onClick={() => handleCopy(playwrightCode, "play")}
                  className="flex items-center space-x-1 text-slate-400 hover:text-white"
                >
                  {copiedKey === "play" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === "play" ? "Copied" : "Copy Code"}</span>
                </button>
              </div>
              <pre className="p-4 bg-slate-950 text-xs font-mono text-indigo-300 rounded-lg overflow-x-auto max-h-[50vh]">
                {playwrightCode}
              </pre>
            </div>
          )}

          {activeTab === "python" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-indigo-300">
                <span>selenium_no_api.py</span>
                <button
                  onClick={() => handleCopy(pythonCode, "py")}
                  className="flex items-center space-x-1 text-slate-400 hover:text-white"
                >
                  {copiedKey === "py" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === "py" ? "Copied" : "Copy Code"}</span>
                </button>
              </div>
              <pre className="p-4 bg-slate-950 text-xs font-mono text-amber-300/90 rounded-lg overflow-x-auto max-h-[50vh]">
                {pythonCode}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-3 bg-slate-800 border-t border-slate-700">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors"
          >
            Close Exporter
          </button>
        </div>
      </div>
    </div>
  );
};
