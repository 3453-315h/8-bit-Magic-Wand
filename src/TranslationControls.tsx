
import React from 'react';

interface TranslationControlsProps {
    detectedLang: string | null;
    translationService: string;
    setTranslationService: (service: string) => void;
    translationServices: string[];
    googleApiKey: string;
    setGoogleApiKey: (key: string) => void;
    deepLApiKey: string;
    setDeepLApiKey: (key: string) => void;
    targetLang: string;
    setTargetLang: (lang: string) => void;
    languages: string[];
}

export function TranslationControls({
    detectedLang,
    translationService,
    setTranslationService,
    translationServices,
    googleApiKey,
    setGoogleApiKey,
    deepLApiKey,
    setDeepLApiKey,
    targetLang,
    setTargetLang,
    languages,
}: TranslationControlsProps) {
    return (
        <div className="flex flex-col gap-2 bg-[var(--box-color)] border border-[var(--border-color)] rounded-lg p-4">
            <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                    <span className="text-lg">🌐</span>
                    <div className="text-sm font-bold">Translation</div>
                </div>
                {detectedLang && (
                    <div className="text-[10px] font-bold text-white bg-green-600 px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                        <span>Detected:</span>
                        <span className="uppercase">{detectedLang}</span>
                    </div>
                )}
            </div>
            
            <div className="mb-2">
                <label className="text-[10px] uppercase font-bold text-[var(--text-color-secondary)] mb-1 block">Service</label>
                <select
                    className="w-full bg-[var(--input-color)] border border-[var(--border-color)] text-[var(--text-color-primary)] rounded-md py-2 px-3 appearance-none focus:border-[var(--accent-color)] outline-none text-xs"
                    value={translationService}
                    onChange={(e) => setTranslationService(e.target.value)}
                >
                    {translationServices.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>

            {translationService === 'Google Translate API' && (
                <div className="flex flex-col gap-1 animate-in fade-in duration-200">
                    <label className="text-[10px] uppercase font-bold text-[var(--text-color-secondary)]">Google API Key</label>
                    <input 
                        type="password" 
                        placeholder="Enter Google Cloud API Key"
                        className="bg-[var(--input-color)] border border-[var(--border-color)] rounded px-2 py-1 text-xs"
                        value={googleApiKey}
                        onChange={(e) => setGoogleApiKey(e.target.value)}
                    />
                </div>
            )}

            {translationService === 'DeepL API' && (
                <div className="flex flex-col gap-1 animate-in fade-in duration-200">
                    <label className="text-[10px] uppercase font-bold text-[var(--text-color-secondary)]">DeepL API Key</label>
                    <input 
                        type="password" 
                        placeholder="Enter DeepL API Key"
                        className="bg-[var(--input-color)] border border-[var(--border-color)] rounded px-2 py-1 text-xs"
                        value={deepLApiKey}
                        onChange={(e) => setDeepLApiKey(e.target.value)}
                    />
                </div>
            )}

            <div className="flex gap-2 items-stretch mt-2">
                <div className="relative flex-grow group">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[var(--text-color-secondary)]">
                        ➜
                    </div>
                    <select
                        className="w-full bg-[var(--input-color)] border border-[var(--border-color)] text-[var(--text-color-primary)] rounded-md py-2 pl-8 pr-8 appearance-none focus:border-[var(--accent-color)] focus:ring-1 focus:ring-[var(--accent-color)] outline-none transition-all cursor-pointer"
                        value={targetLang}
                        onChange={(e) => setTargetLang(e.target.value)}
                    >
                        {languages.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[var(--text-color-secondary)]">
                        ▼
                    </div>
                </div>
            </div>
        </div>
    );
}
