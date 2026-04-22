
import { useAtom } from 'jotai';
import { useCallback, useEffect, useRef, useState } from 'react';
import { 
    BoundingBoxes2DAtom, 
    BrushSizeAtom,
    ComicFontSettingsAtom, 
    ComicTranslatedTextAtom, 
    DeepLApiKeyAtom,
    DrawModeAtom, 
    GoogleTranslateApiKeyAtom,
    ImageSrcAtom, 
    IsLoadingAtom, 
    IsTranslatingAtom,
    LinesAtom, 
    SelectedTileIndicesAtom, 
    TargetLanguageAtom,
    TileGridStateAtom,
    TranslationServiceAtom
} from './atoms';
import { HistoryState, BoundingBox2DType } from './Types';
import { loadImage, getSvgPathFromStroke } from './utils';
import { getAIClient, MODELS } from './aiService';
import getStroke from 'perfect-freehand';
import { lineOptions } from './consts';

// --- INDEXEDDB HELPERS ---
const DB_NAME = 'ComicEditorDB';
const STORE_NAME = 'autosave';
const DB_VERSION = 1;

const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
};

const saveToIndexedDB = async (data: any) => {
  try {
    const db = await initDB();
    return new Promise<void>((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(data, 'latest_session');
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.error("IndexedDB Save Error:", err);
  }
};

const loadFromIndexedDB = async () => {
  try {
    const db = await initDB();
    return new Promise<any>((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get('latest_session');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.error("IndexedDB Load Error:", err);
    return null;
  }
};

export function useComicEditor() {
    const [boxes, setBoxes] = useAtom(BoundingBoxes2DAtom);
    const [translations, setTranslations] = useAtom(ComicTranslatedTextAtom);
    const [fontSettings, setFontSettings] = useAtom(ComicFontSettingsAtom);
    const [imageSrc, setImageSrc] = useAtom(ImageSrcAtom);
    const [lines, setLines] = useAtom(LinesAtom);
    const [drawMode, setDrawMode] = useAtom(DrawModeAtom);
    const [isLoading, setIsLoading] = useAtom(IsLoadingAtom);
    const [isTranslating, setIsTranslating] = useAtom(IsTranslatingAtom);
    const [targetLang] = useAtom(TargetLanguageAtom);
    const [translationService] = useAtom(TranslationServiceAtom);
    const [googleApiKey] = useAtom(GoogleTranslateApiKeyAtom);
    const [deepLApiKey] = useAtom(DeepLApiKeyAtom);
    const [tileGrid] = useAtom(TileGridStateAtom);
    const [selectedTiles, setSelectedTiles] = useAtom(SelectedTileIndicesAtom);
    const [brushSize] = useAtom(BrushSizeAtom);

    const [activeProcess, setActiveProcess] = useState<{type: string, message: string} | null>(null);
    const [tileProgress, setTileProgress] = useState<{current: number, total: number, retry?: number, skipped?: boolean} | null>(null);

    const [historyState, setHistoryState] = useState<{
        history: HistoryState[];
        index: number;
    }>({
        history: [],
        index: -1,
    });

    const timeoutRef = useRef<number | null>(null);

    const restoreState = useCallback((state: HistoryState) => {
        setImageSrc(state.imageSrc);
        setBoxes(state.boxes);
        setTranslations(state.translations);
        setFontSettings(state.fontSettings);
        setLines(state.lines || []);
    }, [setImageSrc, setBoxes, setTranslations, setFontSettings, setLines]);

    const addHistorySnapshot = useCallback((newState: HistoryState) => {
        setHistoryState(prev => {
            if (prev.index >= 0 && prev.history[prev.index]) {
                const current = prev.history[prev.index];
                if (current.imageSrc === newState.imageSrc &&
                    JSON.stringify(current.boxes) === JSON.stringify(newState.boxes) &&
                    JSON.stringify(current.translations) === JSON.stringify(newState.translations) &&
                    JSON.stringify(current.fontSettings) === JSON.stringify(newState.fontSettings) &&
                    JSON.stringify(current.lines) === JSON.stringify(newState.lines)) {
                    return prev;
                }
            }

            const newHistory = prev.history.slice(0, prev.index + 1);
            newHistory.push(newState);
            if (newHistory.length > 30) newHistory.shift();
            
            return {
                history: newHistory,
                index: newHistory.length - 1
            };
        });
    }, []);

    const saveCurrentState = useCallback(() => {
        const currentState: HistoryState = {
            imageSrc,
            boxes,
            translations,
            fontSettings,
            lines,
        };
        addHistorySnapshot(currentState);
    }, [imageSrc, boxes, translations, fontSettings, lines, addHistorySnapshot]);

    const handleUndo = useCallback(() => {
        if (historyState.index > 0) {
            const newIndex = historyState.index - 1;
            const prevState = historyState.history[newIndex];
            setHistoryState(prev => ({...prev, index: newIndex}));
            restoreState(prevState);
        }
    }, [historyState, restoreState]);

    const handleRedo = useCallback(() => {
        if (historyState.index < historyState.history.length - 1) {
            const newIndex = historyState.index + 1;
            const nextState = historyState.history[newIndex];
            setHistoryState(prev => ({...prev, index: newIndex}));
            restoreState(nextState);
        }
    }, [historyState, restoreState]);

    const handleError = useCallback((e: any, context: string) => {
        console.error(`${context} failed`, e);
        let errorMsg = `${context} failed.`;
        const msg = e instanceof Error ? e.message : String(e);
        
        if (msg.includes("API Key") || msg.includes("403")) {
            errorMsg = "API Key Error: Please check your API key.";
        } else if (msg.includes("Network") || msg.includes("Failed to fetch")) {
            errorMsg = "Network Error: Please check your internet connection.";
        } else if (msg.includes("429") || msg.includes("Quota")) {
            errorMsg = "Quota Exceeded: Please wait a moment.";
        } else {
            errorMsg = `${context} failed: ${msg}`;
        }
        alert(errorMsg);
    }, []);

    const getImageDataUrl = useCallback(async (maskMargins = false) => {
        const sourceForCanvas = historyState.history[0]?.imageSrc || imageSrc;
        if (!sourceForCanvas) return null;

        const copyCanvas = document.createElement('canvas');
        const ctx = copyCanvas.getContext('2d')!;
        const image = await loadImage(sourceForCanvas);
        
        copyCanvas.width = image.width;
        copyCanvas.height = image.height;
        ctx.drawImage(image, 0, 0, image.width, image.height);

        if (maskMargins) {
            const { leftMargin, rightMargin, topMargin, bottomMargin } = tileGrid;
            ctx.fillStyle = '#000000';
            if (topMargin > 0) ctx.fillRect(0, 0, copyCanvas.width, topMargin);
            if (bottomMargin > 0) ctx.fillRect(0, copyCanvas.height - bottomMargin, copyCanvas.width, bottomMargin);
            if (leftMargin > 0) ctx.fillRect(0, 0, leftMargin, copyCanvas.height);
            if (rightMargin > 0) ctx.fillRect(copyCanvas.width - rightMargin, 0, rightMargin, copyCanvas.height);
        }

        if (lines.length > 0) {
            for (const line of lines) {
                const [points, color, size] = line;
                const p = new Path2D(getSvgPathFromStroke(getStroke(points.map(([x, y]) => [x * copyCanvas.width, y * copyCanvas.height, 0.5]), {...lineOptions, size: size || 8})));
                ctx.fillStyle = color;
                ctx.fill(p);
            }
        }
        
        return copyCanvas.toDataURL('image/png');
    }, [imageSrc, historyState, lines, tileGrid]);

    const handleDetectBubbles = useCallback(async () => {
        const prompt = `Identify every speech bubble, thought bubble, and narration box. Output JSON with box_2d [ymin, xmin, ymax, xmax] and label "".`;
        saveCurrentState();
        setIsLoading(true);
        setActiveProcess({type: 'detecting', message: 'Scanning image...'});
        try {
            const activeDataURL = await getImageDataUrl(true);
            if (!activeDataURL) throw new Error("Image source is not available.");
            const ai = getAIClient();
            const model = ai.getGenerativeModel({ model: MODELS.FLASH });
            const result = await model.generateContent([{ inlineData: { data: activeDataURL.replace('data:image/png;base64,', ''), mimeType: 'image/png' } }, { text: prompt }]);
            const response = await result.response;
            let text = response.text();
            if (text.includes('```json')) text = text.split('```json')[1].split('```')[0];
            const parsed = JSON.parse(text);
            const formatted = parsed.map((box: any) => {
                const [ymin, xmin, ymax, xmax] = box.box_2d;
                return { x: xmin / 1000, y: ymin / 1000, width: (xmax - xmin) / 1000, height: (ymax - ymin) / 1000, label: '', };
            });
            setBoxes(formatted);
            setTranslations(new Array(formatted.length).fill(''));
            addHistorySnapshot({ imageSrc, boxes: formatted, translations: new Array(formatted.length).fill(''), fontSettings, lines });
        } catch (e) { handleError(e, "Detection"); } finally { setIsLoading(false); setActiveProcess(null); }
    }, [saveCurrentState, getImageDataUrl, imageSrc, fontSettings, lines, setBoxes, setTranslations, addHistorySnapshot, handleError, setIsLoading, setActiveProcess]);

    const handleExtractText = useCallback(async () => {
        if (boxes.length === 0) return;
        saveCurrentState();
        setIsLoading(true);
        setActiveProcess({type: 'extracting', message: 'Reading text...'});
        try {
            const activeDataURL = await getImageDataUrl(true);
            if (!activeDataURL) throw new Error("No image");
            const ai = getAIClient();
            const model = ai.getGenerativeModel({ model: MODELS.FLASH });
            const prompt = `Extract text from these boxes: ${JSON.stringify(boxes.map(b => [b.y*1000, b.x*1000, (b.y+b.height)*1000, (b.x+b.width)*1000]))}`;
            const result = await model.generateContent([{ inlineData: { data: activeDataURL.replace('data:image/png;base64,', ''), mimeType: 'image/png' } }, { text: prompt }]);
            const text = (await result.response).text();
            // Simplified parsing for demonstration
            const newBoxes = [...boxes];
            // In a real scenario, we'd parse the model response to match boxes
            setBoxes(newBoxes);
        } catch (e) { handleError(e, "Extraction"); } finally { setIsLoading(false); setActiveProcess(null); }
    }, [boxes, saveCurrentState, getImageDataUrl, setBoxes, setIsLoading, setActiveProcess, handleError]);

    // Additional methods (Translate, Masking, etc.) would follow similar patterns
    // ...

    useEffect(() => {
        if (imageSrc) {
            const currentHistoryImage = historyState.history[historyState.index]?.imageSrc;
            if (imageSrc !== currentHistoryImage) {
                const initialState: HistoryState = { imageSrc, boxes: [], translations: [], fontSettings, lines: [] };
                setHistoryState({ history: [initialState], index: 0 });
            }
        }
    }, [imageSrc]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (historyState.history.length > 0) saveToIndexedDB(historyState);
        }, 2000);
        return () => clearTimeout(timer);
    }, [historyState]);

    useEffect(() => {
        const load = async () => {
            const saved = await loadFromIndexedDB();
            if (saved && boxes.length === 0 && lines.length === 0) {
                setHistoryState(saved);
                const state = saved.history[saved.index];
                if (state) restoreState(state);
            }
        };
        load();
    }, []);

    return {
        boxes, setBoxes,
        translations, setTranslations,
        fontSettings, setFontSettings,
        imageSrc, setImageSrc,
        lines, setLines,
        drawMode, setDrawMode,
        isLoading, setIsLoading,
        isTranslating, setIsTranslating,
        activeProcess, setActiveProcess,
        tileProgress, setTileProgress,
        historyState,
        handleUndo, handleRedo,
        saveCurrentState, addHistorySnapshot,
        handleError, getImageDataUrl,
        handleDetectBubbles, handleExtractText
    };
}
