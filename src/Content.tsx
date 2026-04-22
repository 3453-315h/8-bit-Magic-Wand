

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
import getStroke from 'perfect-freehand';
// Fix: Import PointerEvent to resolve 'Cannot find namespace 'React''.
import {PointerEvent, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ResizePayload, useResizeDetector} from 'react-resize-detector';
import {
  ActiveColorAtom,
  BoundingBoxes2DAtom,
  BoundingBoxMasksAtom,
  BrushSizeAtom,
  ComicFontSettingsAtom,
  ComicTranslatedTextAtom,
  ContainerDimensionsAtom,
  DetectTypeAtom,
  DrawModeAtom,
  ImageSentAtom,
  ImageSrcAtom,
  LinesAtom,
  PointsAtom,
  RevealOnHoverModeAtom,
  SelectedTileIndicesAtom,
  ShareStream,
  TileGridStateAtom,
  VideoRefAtom,
} from './atoms';
import {lineOptions, segmentationColorsRgb} from './consts';
import {getSvgPathFromStroke} from './utils';

export function Content() {
  const [imageSrc] = useAtom(ImageSrcAtom);
  const [boundingBoxes2D] = useAtom(BoundingBoxes2DAtom);
  const [boundingBoxMasks] = useAtom(BoundingBoxMasksAtom);
  const [stream] = useAtom(ShareStream);
  const [detectType] = useAtom(DetectTypeAtom);
  const [videoRef] = useAtom(VideoRefAtom);
  const [, setImageSent] = useAtom(ImageSentAtom);
  const [points] = useAtom(PointsAtom);
  const [revealOnHover] = useAtom(RevealOnHoverModeAtom);
  const [hoverEntered, setHoverEntered] = useState(false);
  const [hoveredBox, _setHoveredBox] = useState<number | null>(null);
  const [drawMode] = useAtom(DrawModeAtom);
  const [lines, setLines] = useAtom(LinesAtom);
  const [activeColor] = useAtom(ActiveColorAtom);
  const [brushSize] = useAtom(BrushSizeAtom);
  const [tileGrid] = useAtom(TileGridStateAtom);
  const [selectedTiles, setSelectedTiles] = useAtom(SelectedTileIndicesAtom);
  
  // Comic bubbles specific
  const [comicFontSettings] = useAtom(ComicFontSettingsAtom);
  const [comicTranslatedText] = useAtom(ComicTranslatedTextAtom);
  const [, setContainerDimensions] = useAtom(ContainerDimensionsAtom);

  // Handling resize and aspect ratios
  const boundingBoxContainerRef = useRef<HTMLDivElement | null>(null);
  const [containerDims, setContainerDims] = useState({
    width: 0,
    height: 0,
  });
  const [activeMediaDimensions, setActiveMediaDimensions] = useState({
    width: 1,
    height: 1,
  });

  // State for grid drag selection
  const isGridSelecting = useRef(false);
  const selectionMode = useRef<'add' | 'remove'>('add');

  const onResize = useCallback((el: ResizePayload) => {
    if (el.width && el.height) {
      setContainerDims({
        width: el.width,
        height: el.height,
      });
    }
  }, []);

  const {ref: containerRef} = useResizeDetector({onResize});

  const boundingBoxContainer = useMemo(() => {
    const {width, height} = activeMediaDimensions;
    const aspectRatio = width / height;
    const containerAspectRatio = containerDims.width / containerDims.height;
    if (aspectRatio < containerAspectRatio) {
      return {
        height: containerDims.height,
        width: containerDims.height * aspectRatio,
      };
    } else {
      return {
        width: containerDims.width,
        height: containerDims.width / aspectRatio,
      };
    }
  }, [containerDims, activeMediaDimensions]);

  useEffect(() => {
    setContainerDimensions({
      width: boundingBoxContainer.width,
      height: boundingBoxContainer.height,
    });
  }, [boundingBoxContainer, setContainerDimensions]);

  // Fix: Use PointerEvent type as React namespace is not available.
  function setHoveredBox(e: PointerEvent) {
    const boxes = document.querySelectorAll('.bbox');
    const dimensionsAndIndex = Array.from(boxes).map((box, i) => {
      const {top, left, width, height} = box.getBoundingClientRect();
      return {
        top,
        left,
        width,
        height,
        index: i,
      };
    });
    // Sort smallest to largest
    const sorted = dimensionsAndIndex.sort(
      (a, b) => a.width * a.height - b.width * b.height,
    );
    // Find the smallest box that contains the mouse
    const {clientX, clientY} = e;
    const found = sorted.find(({top, left, width, height}) => {
      return (
        clientX > left &&
        clientX < left + width &&
        clientY > top &&
        clientY < top + height
      );
    });
    if (found) {
      _setHoveredBox(found.index);
    } else {
      _setHoveredBox(null);
    }
  }

  // Calculate grid lines for display
  const gridLines = useMemo(() => {
    if (!tileGrid.visible || activeMediaDimensions.width === 0) return null;
    
    const { width: imgWidth, height: imgHeight } = activeMediaDimensions;
    const { tileSize, leftMargin, rightMargin, topMargin, bottomMargin } = tileGrid;
    
    const verticalLines = [];
    const horizontalLines = [];

    // Calculate available dimensions between margins
    const availableWidth = Math.max(0, imgWidth - leftMargin - rightMargin);
    const availableHeight = Math.max(0, imgHeight - topMargin - bottomMargin);

    // Vertical lines start relative to leftMargin
    for (let x = tileSize; x < availableWidth; x += tileSize) {
        verticalLines.push((leftMargin + x) / imgWidth); // percentage of full image width
    }
    
    // Horizontal lines start relative to topMargin
    for (let y = tileSize; y < availableHeight; y += tileSize) {
        horizontalLines.push((topMargin + y) / imgHeight); // percentage
    }

    // Margin lines percentages
    const leftMarginPct = (leftMargin / imgWidth);
    const rightMarginPct = ((imgWidth - rightMargin) / imgWidth);
    const topMarginPct = (topMargin / imgHeight);
    const bottomMarginPct = ((imgHeight - bottomMargin) / imgHeight);

    // Calculate Rows/Cols based on the available area between margins
    const cols = Math.ceil(availableWidth / tileSize);
    const rows = Math.ceil(availableHeight / tileSize);

    return { 
        verticalLines, 
        horizontalLines, 
        rows, 
        cols, 
        leftMarginPct, 
        rightMarginPct,
        topMarginPct,
        bottomMarginPct
    };
  }, [tileGrid.visible, tileGrid.tileSize, tileGrid.leftMargin, tileGrid.rightMargin, tileGrid.topMargin, tileGrid.bottomMargin, activeMediaDimensions]);

  const downRef = useRef<Boolean>(false);

  // Grid Interaction Handlers
  // Fix: Use PointerEvent type as React namespace is not available.
  const handleGridPointerDown = (e: PointerEvent, r: number, c: number) => {
    if (!tileGrid.visible) return;
    isGridSelecting.current = true;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    
    const key = `${r},${c}`;
    const isSelected = selectedTiles.has(key);
    selectionMode.current = isSelected ? 'remove' : 'add';

    const newSet = new Set(selectedTiles);
    if (selectionMode.current === 'add') {
        newSet.add(key);
    } else {
        newSet.delete(key);
    }
    setSelectedTiles(newSet);
    e.stopPropagation(); // Prevent triggering brush or other tools
  };

  const handleGridPointerEnter = (r: number, c: number) => {
    if (!isGridSelecting.current) return;
    const key = `${r},${c}`;
    const newSet = new Set(selectedTiles);
    if (selectionMode.current === 'add') {
        newSet.add(key);
    } else {
        newSet.delete(key);
    }
    setSelectedTiles(newSet);
  };

  // Fix: Use PointerEvent type as React namespace is not available.
  const handleGridPointerUp = (e: PointerEvent) => {
      isGridSelecting.current = false;
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };
  
  const alignmentClass = comicFontSettings.alignment === 'left' ? 'justify-start text-left' : 
                       comicFontSettings.alignment === 'right' ? 'justify-end text-right' : 
                       'justify-center text-center';

  return (
    <div ref={containerRef} className="w-full grow relative">
      {stream ? (
        <video
          className="absolute top-0 left-0 w-full h-full object-contain"
          autoPlay
          onLoadedMetadata={(e) => {
            setActiveMediaDimensions({
              width: e.currentTarget.videoWidth,
              height: e.currentTarget.videoHeight,
            });
          }}
          ref={(video) => {
            videoRef.current = video;
            if (video && !video.srcObject) {
              video.srcObject = stream;
            }
          }}
        />
      ) : imageSrc ? (
        <img
          src={imageSrc}
          className="absolute top-0 left-0 w-full h-full object-contain"
          alt="Uploaded image"
          onLoad={(e) => {
            setActiveMediaDimensions({
              width: e.currentTarget.naturalWidth,
              height: e.currentTarget.naturalHeight,
            });
          }}
        />
      ) : null}
      <div
        className={`absolute w-full h-full left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 ${hoverEntered ? 'hide-box' : ''} ${drawMode ? 'cursor-crosshair' : ''}`}
        ref={boundingBoxContainerRef}
        onPointerEnter={(e) => {
          if (revealOnHover && !drawMode && !isGridSelecting.current) {
            setHoverEntered(true);
            setHoveredBox(e);
          }
        }}
        onPointerMove={(e) => {
          if (revealOnHover && !drawMode && !isGridSelecting.current) {
            setHoverEntered(true);
            setHoveredBox(e);
          }
          if (downRef.current) {
            const parentBounds =
              boundingBoxContainerRef.current!.getBoundingClientRect();
            setLines((prev) => [
              ...prev.slice(0, prev.length - 1),
              [
                [
                  ...prev[prev.length - 1][0],
                  [
                    (e.clientX - parentBounds.left) /
                      boundingBoxContainer!.width,
                    (e.clientY - parentBounds.top) /
                      boundingBoxContainer!.height,
                  ],
                ],
                prev[prev.length - 1][1],
                prev[prev.length - 1][2], // Preserve size
              ],
            ]);
          }
        }}
        onPointerLeave={(e) => {
          if (revealOnHover && !drawMode) {
            setHoverEntered(false);
            setHoveredBox(e);
          }
        }}
        onPointerDown={(e) => {
          if (drawMode) {
            setImageSent(false);
            (e.target as HTMLElement).setPointerCapture(e.pointerId);
            downRef.current = true;
            const parentBounds =
              boundingBoxContainerRef.current!.getBoundingClientRect();
            setLines((prev) => [
              ...prev,
              [
                [
                  [
                    (e.clientX - parentBounds.left) /
                      boundingBoxContainer!.width,
                    (e.clientY - parentBounds.top) /
                      boundingBoxContainer!.height,
                  ],
                ],
                activeColor,
                brushSize,
              ],
            ]);
          }
        }}
        onPointerUp={(e) => {
          if (drawMode) {
            (e.target as HTMLElement).releasePointerCapture(e.pointerId);
            downRef.current = false;
          }
        }}
        style={{
          width: boundingBoxContainer.width,
          height: boundingBoxContainer.height,
        }}>
        {lines.length > 0 && (
          <svg
            className="absolute top-0 left-0 w-full h-full"
            style={{
              pointerEvents: 'none',
              width: boundingBoxContainer?.width,
              height: boundingBoxContainer?.height,
            }}>
            {lines.map(([points, color, size], i) => (
              <path
                key={i}
                d={getSvgPathFromStroke(
                  getStroke(
                    points.map(([x, y]) => [
                      x * boundingBoxContainer!.width,
                      y * boundingBoxContainer!.height,
                      0.5,
                    ]),
                    {...lineOptions, size: size || 8},
                  ),
                )}
                fill={color}
              />
            ))}
          </svg>
        )}

        {/* TILE GRID OVERLAY */}
        {tileGrid.visible && gridLines && (
             <div className="absolute top-0 left-0 w-full h-full z-20 overflow-hidden pointer-events-none">
                 {/* Grid Container */}
                 <svg width="100%" height="100%">
                     <defs>
                        <filter id="glow">
                            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                            <feMerge>
                                <feMergeNode in="coloredBlur"/>
                                <feMergeNode in="SourceGraphic"/>
                            </feMerge>
                        </filter>
                     </defs>
                     
                     {/* Internal Grid Lines (Dashed) - Clipped to Margins */}
                     {gridLines.verticalLines.map((xPct, i) => (
                         <line 
                            key={`v-${i}`} 
                            x1={`${xPct * 100}%`} y1={`${gridLines.topMarginPct * 100}%`} 
                            x2={`${xPct * 100}%`} y2={`${gridLines.bottomMarginPct * 100}%`} 
                            stroke="#000000" 
                            strokeWidth="2"
                            strokeDasharray="5,5"
                            className="opacity-100"
                         />
                     ))}
                     {gridLines.horizontalLines.map((yPct, i) => (
                         <line 
                            key={`h-${i}`} 
                            x1={`${gridLines.leftMarginPct * 100}%`} y1={`${yPct * 100}%`} 
                            x2={`${gridLines.rightMarginPct * 100}%`} y2={`${yPct * 100}%`} 
                            stroke="#000000" 
                            strokeWidth="2"
                            strokeDasharray="5,5"
                            className="opacity-100"
                         />
                     ))}

                     {/* Margin Lines (Red) - Extends full width/height */}
                     {/* Left */}
                     <line 
                        x1={`${gridLines.leftMarginPct * 100}%`} y1="0%" 
                        x2={`${gridLines.leftMarginPct * 100}%`} y2="100%" 
                        stroke="#EF4444" strokeWidth="2" strokeDasharray="4,2"
                     />
                     {/* Right */}
                     <line 
                        x1={`${gridLines.rightMarginPct * 100}%`} y1="0%" 
                        x2={`${gridLines.rightMarginPct * 100}%`} y2="100%" 
                        stroke="#EF4444" strokeWidth="2" strokeDasharray="4,2"
                     />
                     {/* Top */}
                     <line 
                        x1="0%" y1={`${gridLines.topMarginPct * 100}%`} 
                        x2="100%" y2={`${gridLines.topMarginPct * 100}%`} 
                        stroke="#EF4444" strokeWidth="2" strokeDasharray="4,2"
                     />
                     {/* Bottom */}
                     <line 
                        x1="0%" y1={`${gridLines.bottomMarginPct * 100}%`} 
                        x2="100%" y2={`${gridLines.bottomMarginPct * 100}%`} 
                        stroke="#EF4444" strokeWidth="2" strokeDasharray="4,2"
                     />
                 </svg>
                 
                 {/* Info Label */}
                 <div className="absolute bottom-2 right-2 bg-white/90 text-black text-[10px] px-2 py-1 rounded backdrop-blur-sm border border-black/30 font-mono shadow-sm pointer-events-auto">
                    GRID: {gridLines.cols}x{gridLines.rows} ({tileGrid.tileSize}px)
                    <br/>Margins: X:[{tileGrid.leftMargin},{tileGrid.rightMargin}] Y:[{tileGrid.topMargin},{tileGrid.bottomMargin}]
                    {selectedTiles.size > 0 && <span className="ml-2 text-blue-600 font-bold">[{selectedTiles.size} SELECTED]</span>}
                 </div>
                 
                 {/* Visualize Tiles / Selection Layer */}
                 <div className="absolute top-0 left-0 w-full h-full">
                    {Array.from({length: gridLines.rows * gridLines.cols}).map((_, i) => {
                         const r = Math.floor(i / gridLines.cols);
                         const c = i % gridLines.cols;
                         const key = `${r},${c}`;
                         const isSelected = selectedTiles.has(key);
                         
                         // Calculate position relative to MARGINS
                         const absX = tileGrid.leftMargin + (c * tileGrid.tileSize);
                         const absY = tileGrid.topMargin + (r * tileGrid.tileSize);

                         // Max dimensions available constrained by margins
                         const maxRightX = activeMediaDimensions.width - tileGrid.rightMargin;
                         const maxBottomY = activeMediaDimensions.height - tileGrid.bottomMargin;

                         const tileW = Math.min(tileGrid.tileSize, maxRightX - absX);
                         const tileH = Math.min(tileGrid.tileSize, maxBottomY - absY);
                         
                         if (tileW <= 0 || tileH <= 0) return null;

                         const left = absX / activeMediaDimensions.width * 100;
                         const top = absY / activeMediaDimensions.height * 100;
                         const width = tileW / activeMediaDimensions.width * 100;
                         const height = tileH / activeMediaDimensions.height * 100;

                         return (
                             <div 
                                key={i}
                                className={`absolute flex items-center justify-center text-[10px] font-bold select-none pointer-events-auto cursor-pointer transition-colors duration-75 ${isSelected ? 'bg-green-500/40 text-white border-green-300' : 'hover:bg-white/20 text-black/60 border-black/20'}`}
                                style={{
                                    left: `${left}%`,
                                    top: `${top}%`,
                                    width: `${width}%`,
                                    height: `${height}%`,
                                    borderWidth: '1px',
                                    borderStyle: 'solid'
                                }}
                                onPointerDown={(e) => handleGridPointerDown(e, r, c)}
                                onPointerEnter={() => handleGridPointerEnter(r, c)}
                                onPointerUp={handleGridPointerUp}
                             >
                                 {r},{c}
                             </div>
                         )
                    })}
                 </div>
             </div>
        )}

        {detectType === 'Comic text bubbles' &&
          boundingBoxes2D.map((box, i) => (
            <div
              key={i}
              className={`absolute bbox border-2 border-[#3B68FF] ${i === hoveredBox ? 'reveal' : ''}`}
              style={{
                transformOrigin: '0 0',
                top: box.y * 100 + '%',
                left: box.x * 100 + '%',
                width: box.width * 100 + '%',
                height: box.height * 100 + '%',
              }}>
                <div 
                  className={`absolute w-full h-full flex items-center ${alignmentClass} overflow-hidden`}
                  style={{
                    fontFamily: comicFontSettings.fontFamily,
                    fontSize: `${comicFontSettings.fontSize}px`,
                    fontWeight: comicFontSettings.fontWeight,
                    letterSpacing: comicFontSettings.letterSpacing,
                    color: comicFontSettings.color,
                    backgroundColor: comicFontSettings.backgroundColor,
                    lineHeight: comicFontSettings.lineHeight,
                  }}
                >
                  {comicTranslatedText[i] || box.label}
                </div>
            </div>
          ))}
      </div>
    </div>
  );
}