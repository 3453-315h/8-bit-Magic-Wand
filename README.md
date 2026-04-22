<div align="center">
  <img src="Logo.jpg" alt="8-Bit Magic Wand Logo" width="600" />
</div>

# 🪄 8-Bit Magic Wand: Comic Scanlation Studio

A powerful, AI-driven comic scanlation and digitization tool. 8-Bit Magic Wand automates the tedious parts of comic translation—detection, extraction, masking, and re-typesetting—allowing you to focus on the creative process.

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- A **Google Gemini API Key**

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/3453-315h/8-bit-Magic-Wand.git
   cd 8-bit-Magic-Wand
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure API Key:**
   - Rename `.env.example` to `.env.local` (if not already present).
   - Add your Gemini API key:
     ```env
     GEMINI_API_KEY=your_api_key_here
     ```
   - *Note: You can obtain a free API key from [Google AI Studio](https://aistudio.google.com/).*

4. **Launch the studio:**
   ```bash
   npm run dev
   ```

---

## 🎨 How to Use

### 1. Upload & Detect
Upload a comic page or panel. Click **Detect Bubbles** to let the AI automatically find speech bubbles, thought bubbles, and narrative captions. Use the **Magic Wand** for text-only detection if the art style is unconventional.

### 2. Extract & Translate
Once bubbles are detected, click **Text Extraction** to OCR the original text. You can then use the **Translate** feature to automatically translate the text into your target language (supporting English, Spanish, Japanese, Korean, and more).

### 3. AI Masking
Use the **AI Masking** tool to remove the original text and seamlessly reconstruct the artwork behind it. For stubborn areas, the manual **Brush Tool** allows you to refine the mask.

### 4. Graphic Rebuilder
For high-fidelity restoration, use the **Graphic Rebuilder**. 
- **Tiled (Free)**: Chops the image into high-resolution blocks for detailed reconstruction.
- **Pro (Full)**: Uses Gemini 1.5 Pro for one-shot, high-quality restoration (requires a paid/unrestricted key).

### 5. Imprint Text
Typeset your translation back onto the page. You can customize:
- **Fonts**: Comic Neue, Arial, Impact, etc.
- **Typography**: Size, weight, line height, and alignment.
- **Colors**: Text and bubble background colors (including transparency).

---

## 🔑 Gemini API Key Requirements

This application relies heavily on the **Google Gemini API** for its core features:
- **Gemini 2.5 Flash**: Used for fast bubble detection, OCR, and tiled graphic reconstruction.
- **Gemini 1.5 Pro**: Used for high-fidelity graphic rebuilding and complex translation tasks.

### Security Warning
> [!CAUTION]
> This is a client-side application. When you build the app for production, your API key is **baked into the JavaScript bundle**. 
> - **DO NOT** deploy this publicly without restricting your API key to specific domains in the [Google Cloud Console](https://console.cloud.google.com/).
> - For maximum security, use the local development server or a private deployment.

---

## 🛠️ Technical Stack
- **Frontend**: React 19, Vite, Tailwind CSS
- **State Management**: Jotai
- **AI**: Google Generative AI (Gemini SDK)
- **Image Processing**: Canvas API, Perfect-Freehand
- **Persistence**: IndexedDB (Autosave history)

---

## 📄 License
SPDX-License-Identifier: Apache-2.0
Copyright 2024 Google LLC
