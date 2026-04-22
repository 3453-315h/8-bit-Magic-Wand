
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
import {MouseEvent} from 'react';
import {ImageSrcAtom, UploadedImagesAtom} from './atoms';
import {useResetState} from './hooks';

export function Carousel() {
  const [uploadedImages, setUploadedImages] = useAtom(UploadedImagesAtom);
  const [activeImage, setActiveImage] = useAtom(ImageSrcAtom);
  const resetState = useResetState();

  const handleRemove = (e: MouseEvent, indexToRemove: number) => {
    e.stopPropagation();
    
    const imageToRemove = uploadedImages[indexToRemove];
    const newImages = uploadedImages.filter((_, index) => index !== indexToRemove);
    setUploadedImages(newImages);

    // If we removed the currently active image
    if (imageToRemove === activeImage) {
        if (newImages.length > 0) {
            // Set the new active image to the one at the same index, or the last one if we removed the last one
            const newActiveIndex = Math.min(indexToRemove, newImages.length - 1);
            setActiveImage(newImages[newActiveIndex]);
            resetState();
        } else {
            setActiveImage(null);
            resetState();
        }
    }
  };

  if (uploadedImages.length === 0) {
    return (
      <div className="flex items-center justify-center w-full h-32 text-[var(--text-color-secondary)] border-2 border-dashed border-[var(--border-color)] rounded-lg">
        Upload images to get started
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 w-full overflow-hidden">
      <div className="text-sm uppercase font-bold text-[var(--text-color-secondary)]">Page Gallery</div>
      <div className="flex gap-4 overflow-x-auto pb-4 pt-2 w-full items-start min-h-[140px] px-2">
        {uploadedImages.map((src, idx) => (
          <div key={idx} className="relative shrink-0 h-32 w-32 group">
            <button
                onClick={() => {
                  if (activeImage !== src) {
                    setActiveImage(src);
                    resetState();
                  }
                }}
                className={`relative w-full h-full rounded-lg overflow-hidden transition-all duration-200 ${
                activeImage === src 
                    ? 'ring-4 ring-[var(--accent-color)] scale-105 shadow-lg z-10' 
                    : 'opacity-70 hover:opacity-100 hover:scale-105'
                }`}
                title={`Page ${idx + 1}`}
            >
                <div className={`absolute inset-0 transition-colors ${activeImage === src ? 'bg-transparent' : 'bg-black/20 group-hover:bg-transparent'}`} />
                <img 
                  src={src} 
                  alt={`Gallery item ${idx}`} 
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 right-0 bg-black/50 text-white text-[10px] px-1.5 py-0.5 rounded-tl pointer-events-none">
                    #{idx + 1}
                </div>
            </button>
            <button
                className="absolute -top-1.5 -right-1.5 bg-red-500 hover:bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-md border border-[var(--bg-color)] text-xs font-bold leading-none"
                onClick={(e) => handleRemove(e, idx)}
                title="Remove image"
            >
                ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
