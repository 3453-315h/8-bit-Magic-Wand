# 8-Bit Magic Wand: The Ultimate Comic Translator

**8-Bit Magic Wand** is a cutting-edge web application designed to automate the translation and localization of comic books and manga. Utilizing the power of **Google Gemini 2.5** and **Google Cloud**, it creates a seamless workflow for detecting speech bubbles, extracting text, masking the original content, and imprinting translated text with professional typography matching.

---

## 🛠️ Tech Stack

This project is built using modern, performance-oriented web technologies:

*   **Core Framework**: [React 19](https://react.dev/) (via ES Modules).
*   **State Management**: [Jotai](https://jotai.org/) (Atomic state management).
*   **AI & Machine Learning**: 
    *   [Google GenAI SDK](https://www.npmjs.com/package/@google/genai) (`@google/genai`).
    *   **Models**: `gemini-2.5-flash` (Logic/Text/Vision) and `gemini-2.5-flash-image` (Inpainting).
*   **Translation Services**:
    *   **Google Gemini** (Context-aware LLM translation).
    *   **Google Cloud Translation API** (Standard Neural Machine Translation).
    *   **DeepL API** (Optional high-quality translation integration).
*   **Styling**: [Tailwind CSS v4](https://tailwindcss.com/).
*   **Graphics**: HTML5 Canvas API & [Perfect Freehand](https://github.com/steveruizok/perfect-freehand).

---

## ✨ Key Features

### 1. Smart Translation Pipeline
*   **Multi-Engine Support**: Choose your preferred translator:
    *   **Gemini API (LLM)**: Best for context and slang. It acts as a "Comic Letterer," analyzing the visual style (font weight, casing, color) to match the output.
    *   **Google Translate API**: Fast, standard translation for supported languages.
    *   **DeepL API**: renowned for nuance in European and Asian languages.
*   **Smart Imprint**: Features a "Shrink-to-Fit" engine that automatically scales translated text to fit perfectly inside the original speech bubbles without overflowing.

### 2. Advanced Graphic Reconstruction
*   **AI Masking**: Intelligently removes text and reconstructs the background (inpainting) using generative AI.
*   **Graphic Rebuilder**:
    *   **🧩 Free (Tiled)**: Chops high-resolution images into smaller tiles to process them via the free Gemini tier without losing detail.
    *   **✨ Pro (Full)**: Uses the powerful `gemini-3-pro-image-preview` (Paid) to remaster the entire page in one shot at 2K resolution.

### 3. Professional Editor
*   **Typography Control**: Collapsible settings for Font Family (Comic Sans, Comic Neue, etc.), Size, Weight, Line Height, Alignment, and Colors.
*   **Manual Touch-up**: Brush tool to manually mask complex areas.
*   **Undo/Redo**: Robust history system to experiment safely.

---

## 🚀 Installation & Self-Hosting Guide

### 1. Prerequisites (API Keys)
This application is a frontend that communicates directly with AI services. You will need API keys.

*   **`API_KEY` (Required)**: A Google Cloud API Key.
    *   Get it at [Google AI Studio](https://aistudio.google.com/).
    *   **Permissions Needed**: 
        *   Generative Language API (for Gemini).
        *   Cloud Translation API (if using Google Translate option).
*   **`DEEPL_API_KEY` (Optional)**: 
    *   Get it at [DeepL API](https://www.deepl.com/pro-api).
    *   Required only if you select "DeepL API" in the dropdown.

### 2. Local Development
Run the app on your machine for development.

1.  **Clone the repository**.
2.  **Configure Environment**:
    *   Ideally, use a build tool like Vite to handle `.env` files securely.
    *   *Quick Start*: Open `ComicEditor.tsx` and `Prompt.tsx` and replace `process.env.API_KEY` with your actual key string. (⚠️ **Do not commit keys to public repos**).
3.  **Serve**:
    ```bash
    # Using Python
    python3 -m http.server 8000
    # OR using Node
    npx http-server .
    ```
4.  **Access**: Go to `http://localhost:8000`.

### 3. Online Self-Hosting (Deployment)
You can host this on any static site provider (Vercel, Netlify, Cloudflare Pages, GitHub Pages).

**Vercel / Netlify Example:**
1.  **Fork** this repository to your GitHub.
2.  **Import** the project in your hosting dashboard.
3.  **Environment Variables**:
    *   Go to the project settings.
    *   Add `API_KEY` = `your_google_key`.
    *   Add `DEEPL_API_KEY` = `your_deepl_key` (optional).
4.  **Deploy**. The build system will bake these keys into the application (note: this exposes keys to users who inspect network traffic; restrict your API keys in Google Cloud Console to your domain for security).

---

## 🛡️ The "Offline" / Local-First Alternative

For users who prioritize **privacy** and **offline capability** over cloud convenience, this application's architecture can be adapted to run entirely on-device using WebAssembly (WASM) libraries. This removes the dependency on Google and DeepL.

To build the **"Offline Edition"**, you would replace the cloud services with the following open-source libraries:

### 1. Object Detection (Replacing Gemini Vision)
*   **Library**: [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/).
*   **Model**: **YOLOv8** (or v11) trained on the *Manga109* dataset.
*   **Implementation**: 
    *   Convert a PyTorch YOLO model to `.onnx`.
    *   Load it in the browser using `onnxruntime-web`.
    *   Pass the canvas image data to the session to get bounding box coordinates for class `speech_bubble`.

### 2. OCR / Text Extraction (Replacing Gemini Vision)
*   **Library**: [Tesseract.js](https://tesseract.projectnaptha.com/).
*   **Implementation**:
    *   A pure Javascript/WASM port of the famous Tesseract OCR engine.
    *   Crop the image using the detected bounding boxes.
    *   Pass crops to `Tesseract.recognize(crop, 'eng')`.
    *   *Note*: Tesseract is heavier and slower than cloud OCR but works 100% offline.

### 3. Translation (Replacing Google/DeepL/Gemini)
*   **Library**: [Transformers.js](https://huggingface.co/docs/transformers.js/index).
*   **Model**: `Xenova/nllb-200-distilled-600M` (No Language Left Behind).
*   **Implementation**:
    *   Run quantized Neural Machine Translation models directly in the browser.
    *   Download the model weights (~600MB) once, then cache them.
    *   Inference happens on the user's CPU/GPU via WebGPU.

### 4. Inpainting / Masking (Replacing Gemini Image)
*   **Library**: [OpenCV.js](https://docs.opencv.org/4.x/d5/d10/tutorial_js_root.html).
*   **Implementation**:
    *   Use the **Navier-Stokes** based `cv.inpaint()` function.
    *   Create a mask from the bounding box.
    *   This is a mathematical inpainting method. It blurs surrounding pixels into the void. It is less creative than AI (won't reconstruct complex art) but works perfectly for white bubbles or simple gradients.
    *   *Advanced*: Use a small **LaMa** (Large Mask Inpainting) model via ONNX Runtime for AI-quality inpainting offline.

### Summary of Offline Transition
| Feature | Online Cloud Stack (Current) | Offline Local Stack (Alternative) |
| :--- | :--- | :--- |
| **Detection** | Gemini 2.5 Flash | YOLOv8 (ONNX) |
| **OCR** | Gemini 2.5 Flash | Tesseract.js |
| **Translation** | Google/DeepL/Gemini | Transformers.js (NLLB) |
| **Inpainting** | Gemini 2.5 Image | OpenCV.js / LaMa |

By swapping these components, you can create a version of 8-Bit Magic Wand that functions with zero internet connection after the initial asset load.