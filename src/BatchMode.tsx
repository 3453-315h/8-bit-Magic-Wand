
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
/* tslint:disable */
// Copyright 2024 Google LLC

// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at

//     https://www.apache.org/licenses/LICENSE-2.0

// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import {useAtom} from 'jotai';
import {useState, useRef, type ChangeEvent} from 'react';
import {GoogleGenAI} from '@google/genai';
import {TargetLanguageAtom, GoogleTranslateApiKeyAtom} from './atoms';
import {loadImage, wrapText} from './utils';

type ProcessingStep = 'idle' | 'detecting' | 'extracting' | 'translating' | 'masking' | 'style' | 'imprinting' | 'done' | 'error';

interface BatchItem {
    id: string;
    file: File;
    src: string;
    status: ProcessingStep;
    resultSrc?: string;
    error?: string;
}

const languages = [
    'English', 'Spanish', 'French', 'German', 'Polish', 'Italian', 
    'Portuguese', 'Dutch', 'Swedish', 'Danish', 'Norwegian', 
    'Finnish', 'Russian', 'Chinese', 'Japanese', 'Korean', 'Hindi', 'Arabic'
];

export function BatchMode({onBack}: {onBack: () => void}) {
  const [items, setItems] = useState<BatchItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [targetLang, setTargetLang] = useAtom(TargetLanguageAtom);
  const [apiKey] = useState(process.env.API_KEY);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
      if (!e.target.files) return;
      const newItems: BatchItem[] = [];
      for (let i = 0; i < e.target.files.length; i++) {
          const file = e.target.files[i];
          const src = await new Promise<string>((resolve) => {
              const reader = new FileReader();
              reader.onload = (ev) => resolve(ev.target?.result as string);
              reader.readAsDataURL(file);
          });
          newItems.push({
              id: Math.random().toString(36).substring(7),
              file,
              src,
              status: 'idle'
          });
      }
      setItems(prev => [...prev, ...newItems]);
  };

  const removeItem = (id: string) => {
      setItems(prev => prev.filter(item => item.id !== id));
  };

  const updateItemStatus = (id: string, status: ProcessingStep, resultSrc?: string, error?: string) => {
      setItems(prev => prev.map(item => {
          if (item.id === id) {
              return { ...item, status, resultSrc, error };
          }
          return item;
      }));
  };

  const processItem = async (item: BatchItem) => {
      const ai = new GoogleGenAI({ apiKey: apiKey });
      
      try {
          // 1. DETECT
          updateItemStatus(item.id, 'detecting');
          const imageBase64 = item.src.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
          
          const detectPrompt = `Identify EVERY speech bubble and text box. Return a JSON list of objects with "box_2d" [ymin, xmin, ymax, xmax] and "label" as empty string.`;
          
          const detectResp = await ai.models.generateContent({
              model: 'models/gemini-2.5-flash',
              contents: [{ role: 'user', parts: [
                  { inlineData: { data: imageBase64, mimeType: 'image/png' } }, // Assuming png/jpeg compatible
                  { text: detectPrompt }
              ] }],
              config: { 
                  thinkingConfig: {thinkingBudget: 0},
                  responseMimeType: 'application/json'
              }
          });

          let detectJson = detectResp.text;
          if (detectJson.includes('```json')) detectJson = detectJson.split('```json')[1].split('```')[0];
          const boxes = JSON.parse(detectJson).map((b: any) => {
             const [ymin, xmin, ymax, xmax] = b.box_2d;
             return {
                 y: ymin / 1000, x: xmin / 1000,
                 height: (ymax - ymin) / 1000, width: (xmax - xmin) / 1000,
                 label: ''
             };
          });

          if (boxes.length === 0) {
              updateItemStatus(item.id, 'error', undefined, 'No bubbles detected');
              return;
          }

          // 2. EXTRACT
          updateItemStatus(item.id, 'extracting');
          // For batch, let's do a simplified extraction prompt
          const boxDict = Object.fromEntries(boxes.map((b: any, i: number) => [i, [Math.round(b.y*1000), Math.round(b.x*1000), Math.round((b.y+b.height)*1000), Math.round((b.x+b.width)*1000)]]));
          
          const extractPrompt = `Transcribe text inside these boxes: ${JSON.stringify(boxDict)}. Return JSON { "transcriptions": { "0": "text" ... } }`;
          
          const extractResp = await ai.models.generateContent({
              model: 'models/gemini-2.5-flash',
              contents: [{ role: 'user', parts: [
                  { inlineData: { data: imageBase64, mimeType: 'image/png' } },
                  { text: extractPrompt }
              ] }],
              config: { responseMimeType: 'application/json' }
          });

          const transcriptions = JSON.parse(extractResp.text).transcriptions || {};
          const texts = boxes.map((_: any, i: number) => transcriptions[i] || "");

          // 3. TRANSLATE
          updateItemStatus(item.id, 'translating');
          const translatePrompt = `Translate these values to ${targetLang}. Return JSON key-value pairs. Input: ${JSON.stringify(transcriptions)}`;
          
          const translateResp = await ai.models.generateContent({
             model: 'models/gemini-2.5-flash',
             contents: [{ role: 'user', parts: [{ text: translatePrompt }] }],
             config: { responseMimeType: 'application/json' }
          });
          
          const translatedMap = JSON.parse(translateResp.text);
          const translatedTexts = texts.map((_: any, i: number) => translatedMap[i] || texts[i]);

          // 4. MASK
          updateItemStatus(item.id, 'masking');
          const maskPrompt = `Remove text from bubbles and inpaint background solid white (or matching color). Return clean image.`;
          const maskResp = await ai.models.generateContent({
              model: 'gemini-2.5-flash-image',
              contents: [{ role: 'user', parts: [
                  { inlineData: { data: imageBase64, mimeType: 'image/png' } },
                  { text: maskPrompt }
              ] }]
          });

          let maskedImageData = null;
          if (maskResp.candidates?.[0]?.content?.parts) {
             for (const part of maskResp.candidates[0].content.parts) {
                 if (part.inlineData) {
                     maskedImageData = part.inlineData.data;
                     break;
                 }
             }
          }
          if (!maskedImageData) throw new Error("Masking failed");
          const maskedSrc = `data:image/png;base64,${maskedImageData}`;

          // 5. STYLE & IMPRINT
          updateItemStatus(item.id, 'imprinting');
          
          // Quick style analysis
          const stylePrompt = `Analyze comic text style. Return JSON: { "fontFamily": "Comic Sans MS", "fontSizePercent": 0.015, "color": "#000000", "casing": "upper" }`;
          const styleResp = await ai.models.generateContent({
               model: 'models/gemini-2.5-flash',
               contents: [{ role: 'user', parts: [
                   { inlineData: { data: imageBase64, mimeType: 'image/png' } },
                   { text: stylePrompt }
               ] }],
               config: { responseMimeType: 'application/json' }
          });
          const style = JSON.parse(styleResp.text);

          // Canvas Composition
          const [baseImg, maskImg] = await Promise.all([loadImage(item.src), loadImage(maskedSrc)]);
          const canvas = document.createElement('canvas');
          canvas.width = baseImg.width;
          canvas.height = baseImg.height;
          const ctx = canvas.getContext('2d')!;
          
          // Draw masked background
          ctx.drawImage(maskImg, 0, 0, canvas.width, canvas.height); // Assuming mask returns full size, usually does. If not, we might need logic.
          // For robustness, we usually composite, but 2.5 Flash Image returns full image.
          
          // Draw Text
          const fontSize = Math.max(12, Math.round((style.fontSizePercent || 0.015) * canvas.height));
          ctx.fillStyle = style.color || '#000000';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          
          boxes.forEach((box: any, i: number) => {
              const text = style.casing === 'upper' ? translatedTexts[i].toUpperCase() : translatedTexts[i];
              if (!text) return;

              const bx = box.x * canvas.width;
              const by = box.y * canvas.height;
              const bw = box.width * canvas.width;
              const bh = box.height * canvas.height;
              
              ctx.font = `bold ${fontSize}px "Comic Sans MS"`; // Fallback font
              
              const cx = bx + bw/2;
              const cy = by + bh/2;

              // Simple wrap (reusing logic conceptually or importing)
              const { lines, totalHeight, startY } = wrapText(ctx, text, cx, cy, bw, fontSize * 1.2, 'center');
              
              lines.forEach((line, j) => {
                  ctx.fillText(line.trim(), cx, startY + j * (fontSize * 1.2));
              });
          });

          const finalSrc = canvas.toDataURL('image/png');
          updateItemStatus(item.id, 'done', finalSrc);

      } catch (e: any) {
          console.error(e);
          updateItemStatus(item.id, 'error', undefined, e.message);
      }
  };

  const startBatch = async () => {
      if (items.length === 0) return;
      setIsProcessing(true);
      
      // Process sequentially
      for (const item of items) {
          if (item.status === 'done' || item.status === 'error') continue;
          await processItem(item);
      }
      
      setIsProcessing(false);
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#101214] text-[#F3F3F6] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-[#1a202c]">
             <div className="flex items-center gap-3">
                 <button onClick={onBack} className="text-gray-400 hover:text-white">← Back</button>
                 <h1 className="text-xl font-bold tracking-wider font-mono text-[#F6E05E]">BATCH MODE</h1>
             </div>
             <div className="flex items-center gap-4">
                 <select 
                    className="bg-gray-800 border border-gray-700 rounded px-3 py-1 text-sm focus:border-[#F6E05E] outline-none"
                    value={targetLang}
                    onChange={(e) => setTargetLang(e.target.value)}
                 >
                     {languages.map(l => <option key={l} value={l}>{l}</option>)}
                 </select>
             </div>
        </div>

        {/* Main Content */}
        <div className="flex-grow flex overflow-hidden">
            {/* Sidebar / Controls */}
            <div className="w-64 bg-[#1a202c] border-r border-gray-800 p-4 flex flex-col gap-4">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-600 rounded-lg hover:border-[#F6E05E] hover:bg-gray-800 transition-colors cursor-pointer">
                    <span className="text-4xl mb-2">📂</span>
                    <span className="text-xs uppercase font-bold text-gray-400">Add Pages</span>
                    <input type="file" multiple accept="image/*" className="hidden" onChange={handleUpload} disabled={isProcessing} />
                </label>

                <div className="flex-grow"></div>

                <button 
                    onClick={startBatch}
                    disabled={isProcessing || items.length === 0}
                    className={`w-full py-4 rounded font-bold uppercase tracking-widest shadow-lg transition-all
                        ${isProcessing ? 'bg-gray-600 cursor-not-allowed' : 'bg-gradient-to-r from-[#F6E05E] to-[#F6AD55] text-black hover:scale-105'}
                    `}
                >
                    {isProcessing ? 'Processing...' : 'Start Batch Magic ✨'}
                </button>
            </div>

            {/* Grid / List */}
            <div className="flex-grow p-6 overflow-y-auto bg-[#101214]">
                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-600">
                        <div className="text-6xl mb-4 opacity-20">📚</div>
                        <p>Upload comic pages to begin batch processing.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {items.map(item => (
                            <div key={item.id} className="bg-gray-900 rounded-lg border border-gray-800 overflow-hidden relative group">
                                <div className="aspect-[2/3] relative bg-black">
                                    <img 
                                        src={item.resultSrc || item.src} 
                                        className={`w-full h-full object-contain ${item.status === 'done' ? 'opacity-100' : 'opacity-50'}`} 
                                    />
                                    
                                    {/* Overlay for Status */}
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                        {item.status === 'idle' && <span className="px-2 py-1 bg-gray-800 rounded text-xs">Ready</span>}
                                        
                                        {(item.status !== 'idle' && item.status !== 'done' && item.status !== 'error') && (
                                            <div className="flex flex-col items-center gap-2">
                                                <div className="w-8 h-8 border-2 border-[#F6E05E] border-t-transparent rounded-full animate-spin"></div>
                                                <span className="text-xs font-mono uppercase tracking-widest text-[#F6E05E]">{item.status}...</span>
                                            </div>
                                        )}
                                        
                                        {item.status === 'done' && (
                                            <div className="absolute top-2 right-2 text-green-400 text-xl">✓</div>
                                        )}

                                        {item.status === 'error' && (
                                            <div className="absolute inset-0 bg-red-900/80 flex items-center justify-center p-4 text-center">
                                                <span className="text-xs text-white font-mono">{item.error}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                
                                <div className="p-3 flex justify-between items-center border-t border-gray-800">
                                    <span className="text-xs text-gray-400 truncate w-24">{item.file.name}</span>
                                    
                                    {item.status === 'done' ? (
                                        <a 
                                            href={item.resultSrc} 
                                            download={`translated-${item.file.name}`}
                                            className="text-xs text-[#F6E05E] hover:underline"
                                        >
                                            Download
                                        </a>
                                    ) : (
                                        <button 
                                            onClick={() => removeItem(item.id)}
                                            disabled={isProcessing}
                                            className="text-xs text-red-500 hover:text-red-400 disabled:opacity-0"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    </div>
  );
}
