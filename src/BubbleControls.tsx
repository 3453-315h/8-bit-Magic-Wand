
import React from 'react';

interface BubbleControlsProps {
    fontSettings: any;
    setFontSettings: (settings: any) => void;
    fonts: string[];
    showFontSettings: boolean;
    setShowFontSettings: (show: boolean) => void;
}

export function BubbleControls({
    fontSettings,
    setFontSettings,
    fonts,
    showFontSettings,
    setShowFontSettings,
}: BubbleControlsProps) {
    return (
        <div className="border border-[var(--border-color)] rounded-lg overflow-hidden bg-[var(--box-color)]">
            <button 
                className="w-full flex items-center justify-between p-3 bg-[var(--bg-color)] hover:bg-[var(--input-color)] transition-colors"
                onClick={() => setShowFontSettings(!showFontSettings)}
            >
                <div className="flex items-center gap-2 text-[var(--text-color-primary)]">
                    <span className="text-lg">Aa</span>
                    <span className="font-bold text-sm">Typography Settings</span>
                </div>
                <div className={`transform transition-transform duration-200 ${showFontSettings ? 'rotate-180' : ''} text-[var(--text-color-secondary)]`}>
                    ▼
                </div>
            </button>

            {showFontSettings && (
                <div className="p-4 flex flex-col gap-4 border-t border-[var(--border-color)] animate-in slide-in-from-top-2 fade-in duration-200">
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] uppercase font-bold text-[var(--text-color-secondary)]">Font Family</label>
                        <select 
                            className="w-full bg-[var(--input-color)] border border-[var(--border-color)] rounded px-2 py-2 text-sm focus:border-[var(--accent-color)] outline-none"
                            value={fontSettings.fontFamily}
                            onChange={e => setFontSettings({...fontSettings, fontFamily: e.target.value})}
                        >
                            {fonts.map(f => <option key={f} value={f}>{f}</option>)}
                        </select>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] uppercase font-bold text-[var(--text-color-secondary)]">Size (px)</label>
                            <input 
                                type="number" 
                                className="bg-[var(--input-color)] border border-[var(--border-color)] rounded px-2 py-2 text-sm w-full focus:border-[var(--accent-color)] outline-none"
                                value={fontSettings.fontSize}
                                onChange={e => setFontSettings({...fontSettings, fontSize: Number(e.target.value)})}
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] uppercase font-bold text-[var(--text-color-secondary)]">Weight</label>
                            <select 
                                className="bg-[var(--input-color)] border border-[var(--border-color)] rounded px-2 py-2 text-sm w-full focus:border-[var(--accent-color)] outline-none"
                                value={fontSettings.fontWeight}
                                onChange={e => setFontSettings({...fontSettings, fontWeight: e.target.value})}
                            >
                                <option value="normal">Reg</option>
                                <option value="bold">Bold</option>
                                <option value="100">100</option>
                                <option value="300">300</option>
                                <option value="500">500</option>
                                <option value="700">700</option>
                                <option value="900">900</option>
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] uppercase font-bold text-[var(--text-color-secondary)]">Line Ht.</label>
                            <input 
                                type="number"
                                step="0.1"
                                className="bg-[var(--input-color)] border border-[var(--border-color)] rounded px-2 py-2 text-sm w-full focus:border-[var(--accent-color)] outline-none"
                                value={fontSettings.lineHeight}
                                onChange={e => setFontSettings({...fontSettings, lineHeight: Number(e.target.value)})}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] uppercase font-bold text-[var(--text-color-secondary)]">Alignment</label>
                            <div className="flex bg-[var(--input-color)] rounded border border-[var(--border-color)] p-1">
                                {['left', 'center', 'right'].map((align) => (
                                    <button
                                        key={align}
                                        className={`flex-1 py-1 rounded flex items-center justify-center text-lg leading-none transition-colors ${fontSettings.alignment === align ? 'bg-[var(--accent-color)] text-white shadow-sm' : 'text-[var(--text-color-secondary)] hover:bg-[var(--border-color)]'}`}
                                        onClick={() => setFontSettings({...fontSettings, alignment: align})}
                                        title={align}
                                    >
                                        {align === 'left' ? '⇤' : align === 'right' ? '⇥' : '↔'}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] uppercase font-bold text-[var(--text-color-secondary)]">Spacing</label>
                            <input 
                                type="text" 
                                className="bg-[var(--input-color)] border border-[var(--border-color)] rounded px-2 py-2 text-sm w-full focus:border-[var(--accent-color)] outline-none"
                                value={fontSettings.letterSpacing}
                                onChange={e => setFontSettings({...fontSettings, letterSpacing: e.target.value})}
                                placeholder="0px"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] uppercase font-bold text-[var(--text-color-secondary)]">Text Color</label>
                            <div className="flex items-center gap-2 bg-[var(--input-color)] border border-[var(--border-color)] rounded p-1">
                                <input 
                                    type="color" 
                                    className="w-8 h-8 rounded cursor-pointer bg-transparent border-none p-0"
                                    value={fontSettings.color}
                                    onChange={e => setFontSettings({...fontSettings, color: e.target.value})}
                                />
                                <span className="text-xs font-mono text-[var(--text-color-secondary)]">{fontSettings.color}</span>
                            </div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] uppercase font-bold text-[var(--text-color-secondary)]">Bg Color</label>
                            <div className="flex items-center gap-2 bg-[var(--input-color)] border border-[var(--border-color)] rounded p-1">
                                <input 
                                    type="color" 
                                    className="w-8 h-8 rounded cursor-pointer bg-transparent border-none p-0"
                                    value={fontSettings.backgroundColor}
                                    onChange={e => setFontSettings({...fontSettings, backgroundColor: e.target.value})}
                                />
                                <button 
                                    className="text-[10px] text-[var(--text-color-secondary)] hover:text-red-400 underline ml-auto pr-1"
                                    onClick={() => setFontSettings({...fontSettings, backgroundColor: '#ffffff00'})}
                                    title="Clear Background"
                                >
                                    Clear
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
