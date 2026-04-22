
import React from 'react';

interface BubbleListProps {
    boxes: any[];
    setBoxes: (boxes: any[]) => void;
    translations: string[];
    setTranslations: (translations: string[]) => void;
}

export function BubbleList({
    boxes,
    setBoxes,
    translations,
    setTranslations,
}: BubbleListProps) {
    return (
        <div className="flex flex-col gap-4">
            {boxes.length === 0 && <div className="text-center text-[var(--text-color-secondary)] py-4 font-mono uppercase text-xs tracking-widest opacity-50">No text bubbles detected yet.</div>}
            {boxes.map((box, i) => (
                <div key={i} className="flex flex-col gap-2 bg-[var(--box-color)] p-3 rounded border border-[var(--border-color)] group hover:border-[var(--accent-color)] transition-colors">
                    <div className="flex justify-between items-center">
                        <div className="text-[10px] font-bold text-[var(--accent-color)] uppercase tracking-tighter">Bubble #{i + 1}</div>
                        <button 
                            className="text-[10px] text-red-500 opacity-0 group-hover:opacity-100 hover:underline"
                            onClick={() => {
                                const newBoxes = boxes.filter((_, idx) => idx !== i);
                                setBoxes(newBoxes);
                                const newTranslations = translations.filter((_, idx) => idx !== i);
                                setTranslations(newTranslations);
                            }}
                        >
                            Delete
                        </button>
                    </div>
                    
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] uppercase font-bold text-[var(--text-color-secondary)]">Extracted Text</label>
                        <textarea 
                            className="w-full bg-[var(--input-color)] border border-[var(--border-color)] rounded p-2 text-sm resize-y min-h-[60px] focus:border-[var(--accent-color)] outline-none"
                            value={box.label}
                            onChange={(e) => {
                                const newBoxes = [...boxes];
                                newBoxes[i] = {...newBoxes[i], label: e.target.value};
                                setBoxes(newBoxes);
                            }}
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] uppercase font-bold text-[var(--text-color-secondary)]">Translated Text</label>
                        <textarea 
                            className="w-full bg-[var(--input-color)] border border-[var(--border-color)] rounded p-2 text-sm resize-y min-h-[60px] focus:border-[var(--accent-color)] outline-none"
                            value={translations[i] || ''}
                            placeholder="Translation will appear here..."
                            onChange={(e) => {
                                const newTranslations = [...translations];
                                while(newTranslations.length <= i) newTranslations.push('');
                                newTranslations[i] = e.target.value;
                                setTranslations(newTranslations);
                            }}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
}
