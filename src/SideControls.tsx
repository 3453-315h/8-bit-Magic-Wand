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
// Fix: Import ChangeEvent to correctly type the file input onChange event.
import {type ChangeEvent} from 'react';
import {
  BumpSessionAtom,
  DrawModeAtom,
  ImageSentAtom,
  ImageSrcAtom,
  IsUploadedImageAtom,
  UploadedImagesAtom,
} from './atoms';
import {useResetState} from './hooks';
import {ScreenshareButton} from './ScreenshareButton';

export function SideControls() {
  const [, setImageSrc] = useAtom(ImageSrcAtom);
  const [drawMode, setDrawMode] = useAtom(DrawModeAtom);
  const [, setIsUploadedImage] = useAtom(IsUploadedImageAtom);
  const [, setBumpSession] = useAtom(BumpSessionAtom);
  const [, setImageSent] = useAtom(ImageSentAtom);
  const [, setUploadedImages] = useAtom(UploadedImagesAtom);
  const resetState = useResetState();

  return (
    <div className="flex flex-col gap-3">
      <label className="flex items-center button bg-[#3B68FF] px-12 !text-white !border-none cursor-pointer hover:bg-[#2850D9] transition-colors">
        <input
          className="hidden"
          type="file"
          multiple
          accept=".jpg, .jpeg, .png, .webp"
          // Fix: Type the event to ensure e.target.files is correctly typed.
          onChange={async (e: ChangeEvent<HTMLInputElement>) => {
            const files = e.target.files;
            if (files && files.length > 0) {
              // FIX: Explicitly type `file` as `File` to resolve type inference issue.
              const filePromises = Array.from(files).map((file: File) => 
                new Promise<string>((resolve) => {
                  const reader = new FileReader();
                  reader.onload = (e) => resolve(e.target?.result as string);
                  reader.readAsDataURL(file);
                })
              );

              const images = await Promise.all(filePromises);
              
              resetState();
              // Add new images to the gallery
              setUploadedImages(prev => [...prev, ...images]);
              // Set the first new image as active
              setImageSrc(images[0]);
              setIsUploadedImage(true);
              setImageSent(false);
              setBumpSession((prev) => prev + 1);
            }
          }}
        />
        <div className="font-bold">Upload Images</div>
      </label>
      <div className="hidden">
        <button
          className="button flex gap-3 justify-center items-center"
          onClick={() => {
            setDrawMode(!drawMode);
          }}>
          <div className="text-lg"> 🎨</div>
          <div>Draw on image</div>
        </button>
        <ScreenshareButton />
      </div>
    </div>
  );
}
