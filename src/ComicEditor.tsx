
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

import React, { useState } from 'react';
import { useAtom } from 'jotai';
import { 
    GoogleTranslateApiKeyAtom, 
    DeepLApiKeyAtom, 
    TranslationServiceAtom, 
    TargetLanguageAtom 
} from './atoms';
import { useComicEditor } from './useComicEditor';
import { ProcessingOverlay } from './ProcessingOverlay';
import { BubbleControls } from './BubbleControls';
import { TranslationControls } from './TranslationControls';
import { BubbleList } from './BubbleList';

const languageMap: Record<string, string> = {
    'English': 'en',
    'Spanish': 'es',
    'French': 'fr',
    'German': 'de',
    'Polish': 'pl',
    'Italian': 'it',
    'Portuguese': 'pt',
    'Dutch': 'nl',
    'Swedish': 'sv',
    'Danish': 'da',
    'Norwegian': 'no',
    'Finnish': 'fi',
    'Russian': 'ru',
    'Chinese': 'zh',
    'Japanese': 'ja',
    'Korean': 'ko',
    'Hindi': 'hi',
    'Arabic': 'ar',
};

const fonts = [
    'Comic Sans MS',
    'Comic Neue',
    'Arial',
    'Verdana',
    'Times New Roman',
    'Courier New',
    'Impact',
];

const translationServices = [
    'Gemini API (LLM)',
    'Google Translate API',
    'DeepL API'
];

export function ComicEditor({onBack}: {onBack?: () => void}) {
    const {
        boxes, setBoxes,
        translations, setTranslations,
        fontSettings, setFontSettings,
        imageSrc, setImageSrc,
        drawMode, setDrawMode,
        isLoading,
        isTranslating,
        activeProcess,
        tileProgress,
        historyState,
        handleUndo, handleRedo,
        handleDetectBubbles,
        handleExtractText,
        handleError
    } = useComicEditor();

    const [googleApiKey, setGoogleApiKey] = useAtom(GoogleTranslateApiKeyAtom);
    const [deepLApiKey, setDeepLApiKey] = useAtom(DeepLApiKeyAtom);
    const [translationService, setTranslationService] = useAtom(TranslationServiceAtom);
    const [targetLang, setTargetLang] = useAtom(TargetLanguageAtom);

    const [showFontSettings, setShowFontSettings] = useState(true);
    const [detectWhiteBubbles, setDetectWhiteBubbles] = useState(false);

    const isBusy = activeProcess !== null || isLoading || isTranslating;

    // Placeholder handlers for methods not yet moved to hook
    const handleTranslate = () => alert("Translate logic coming soon in refactored hook!");
    const handleMasking = () => alert("Masking logic coming soon in refactored hook!");
    const handleImprint = () => alert("Imprint logic coming soon in refactored hook!");
    const handleSmartImprint = () => alert("Smart Imprint logic coming soon in refactored hook!");
    const handleGraphicRebuild = () => alert("Graphic Rebuild logic coming soon in refactored hook!");

    return (
        <div className="flex flex-col h-full w-full p-4 gap-4 overflow-y-auto relative bg-[var(--bg-color)] text-[var(--text-color-primary)]">
            <ProcessingOverlay 
                type={activeProcess?.type || ''} 
                message={activeProcess?.message || ''} 
                progress={activeProcess?.type === 'rebuilding' && tileProgress ? `Tile ${tileProgress.current}/${tileProgress.total}` : undefined}
            />

            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3">
                <div className="flex items-center gap-3">
                    {onBack && (
                        <button 
                            className="p-2 rounded-full hover:bg-[var(--input-color)] transition-colors" 
                            onClick={onBack}
                            title="Back"
                        >
                            <span className="text-xl">←</span>
                        </button>
                    )}
                    <h1 className="font-bold text-xl uppercase tracking-tighter">Scanlation Studio</h1>
                </div>
                <div className="flex gap-2 bg-[var(--input-color)] p-1 rounded-lg">
                    <button 
                        className="px-3 py-1 rounded hover:bg-[var(--border-color)] disabled:opacity-30 transition-colors" 
                        onClick={handleUndo} 
                        disabled={historyState.index <= 0}
                    >
                        ↩
                    </button>
                    <button 
                        className="px-3 py-1 rounded hover:bg-[var(--border-color)] disabled:opacity-30 transition-colors" 
                        onClick={handleRedo} 
                        disabled={historyState.index >= historyState.history.length - 1}
                    >
                        ↪
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_350px] gap-6">
                {/* Left Column: List of Bubbles */}
                <div className="flex flex-col gap-4 order-2 md:order-1">
                    <div className="flex items-center justify-between">
                        <h2 className="font-bold text-sm uppercase tracking-widest text-[var(--text-color-secondary)]">Detected Text Bubbles</h2>
                        <span className="bg-[var(--accent-color)] text-white text-[10px] px-2 py-0.5 rounded-full">{boxes.length} found</span>
                    </div>
                    <BubbleList 
                        boxes={boxes} 
                        setBoxes={setBoxes} 
                        translations={translations} 
                        setTranslations={setTranslations} 
                    />
                </div>

                {/* Right Column: Controls */}
                <div className="flex flex-col gap-4 order-1 md:order-2">
                    <div className="flex flex-col gap-2">
                        <button
                            className={`w-full py-3 bg-[var(--accent-color)] text-white font-bold rounded shadow-lg hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 ${isBusy ? 'opacity-50 cursor-not-allowed' : ''}`}
                            onClick={() => handleDetectBubbles()}
                            disabled={isBusy}
                        >
                            <span>🔍</span> Detect Bubbles
                        </button>
                        
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                className="secondary py-2 rounded text-xs font-bold hover:bg-[var(--border-color)] transition-colors"
                                onClick={handleExtractText}
                                disabled={isBusy}
                            >
                                📝 Extract Text
                            </button>
                            <button
                                className="secondary py-2 rounded text-xs font-bold hover:bg-[var(--border-color)] transition-colors"
                                onClick={handleTranslate}
                                disabled={isBusy}
                            >
                                🌐 Translate
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        <TranslationControls 
                            detectedLang={null}
                            translationService={translationService}
                            setTranslationService={setTranslationService}
                            translationServices={translationServices}
                            googleApiKey={googleApiKey}
                            setGoogleApiKey={setGoogleApiKey}
                            deepLApiKey={deepLApiKey}
                            setDeepLApiKey={setDeepLApiKey}
                            targetLang={targetLang}
                            setTargetLang={setTargetLang}
                            languages={Object.keys(languageMap)}
                        />

                        <BubbleControls 
                            fontSettings={fontSettings}
                            setFontSettings={setFontSettings}
                            fonts={fonts}
                            showFontSettings={showFontSettings}
                            setShowFontSettings={setShowFontSettings}
                        />

                        <div className="flex flex-col gap-2 bg-[#1c1e20] p-4 rounded border border-[var(--border-color)]">
                             <h3 className="font-bold text-sm uppercase tracking-wider text-[var(--accent-color)] mb-2">Graphic Tools</h3>
                             <button
                                className="w-full secondary py-2.5 rounded text-xs font-bold hover:bg-[var(--border-color)] transition-colors flex items-center justify-center gap-2"
                                onClick={handleMasking}
                                disabled={isBusy}
                            >
                                🎭 AI Masking
                            </button>
                            <button
                                className="w-full secondary py-2.5 rounded text-xs font-bold hover:bg-[var(--border-color)] transition-colors flex items-center justify-center gap-2"
                                onClick={handleImprint}
                                disabled={isBusy}
                            >
                                🖨️ Imprint Text
                            </button>
                            <button
                                className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white py-2.5 rounded text-xs font-bold shadow-lg hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2"
                                onClick={handleGraphicRebuild}
                                disabled={isBusy}
                            >
                                🔨 Graphic Rebuilder
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
