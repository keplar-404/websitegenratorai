/**
 * features/chat/constants.ts
 * ──────────────────────────
 * Single source of truth for shared constants used across
 * the Chat feature. Import from here — never redeclare.
 */

import {
  BrainCircuitIcon,
  FileTextIcon,
  ImageIcon,
} from "lucide-react";

// ── File upload ────────────────────────────────────────────────────────────

export const ACCEPTED_FILE_TYPES = [
  "image/*",
  "text/*",
  "application/pdf",
  ".md,.mdx,.txt,.csv,.json",
  ".js,.jsx,.ts,.tsx,.py,.rb,.go,.rs,.java,.cpp,.c,.h",
  ".css,.html,.xml,.yaml,.yml,.toml,.sh,.bash,.sql",
].join(",");

// ── Quick actions (home page) ──────────────────────────────────────────────

export const QUICK_ACTIONS = [
  { label: "Create Image", icon: ImageIcon },
  { label: "Brainstorm", icon: BrainCircuitIcon },
  { label: "Make a plan", icon: FileTextIcon },
] as const;

// ── Mock AI output ─────────────────────────────────────────────────────────

export const MOCK_CODE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Product Meta Bar</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, sans-serif;
      background: #1a1a1a;
      color: #f5f5f5;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .meta-bar {
      background: #2a2a2a;
      border: 1px solid #3a3a3a;
      border-radius: 12px;
      padding: 1.5rem 2rem;
      max-width: 600px;
      width: 100%;
    }
    .meta-bar h2 {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 1rem;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
    }
    .meta-item label {
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #888;
    }
    .meta-item p {
      font-size: 0.9rem;
      font-weight: 500;
      color: #f5f5f5;
    }
  </style>
</head>
<body>
  <div class="meta-bar">
    <h2>Product Meta Bar</h2>
    <div class="meta-grid">
      <div class="meta-item">
        <label>SKU</label>
        <p>PRD-20291-BLK</p>
      </div>
      <div class="meta-item">
        <label>Category</label>
        <p>Electronics</p>
      </div>
      <div class="meta-item">
        <label>Weight</label>
        <p>0.8 kg</p>
      </div>
      <div class="meta-item">
        <label>Status</label>
        <p>In Stock</p>
      </div>
    </div>
  </div>
</body>
</html>`;

export function getMockResponse(query: string): string {
  return `I've generated a **Product Meta Bar** section for your Shopify store based on your request: *"${query}"*.

The component includes:
- Clean dark-mode design that integrates with your theme
- Responsive 2-column grid for product metadata
- Semantic HTML structure for accessibility
- Lightweight CSS with no external dependencies

You can preview the output on the right panel. Feel free to ask me to adjust the layout, colors, or add more fields!`;
}
