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

import {atom} from 'jotai';
import {
  colors,
  defaultPromptParts,
  defaultPrompts,
} from './consts';
import {
  BoundingBox2DType,
  BoundingBoxMaskType,
  DetectTypes,
} from './Types';

export const ImageSrcAtom = atom<string | null>(null);

// Store all uploaded/available images for the carousel
export const UploadedImagesAtom = atom<string[]>([]);

export const ImageSentAtom = atom(false);

export const BoundingBoxes2DAtom = atom<BoundingBox2DType[]>([]);

export const PromptsAtom = atom<Record<DetectTypes, string[]>>({
  ...defaultPromptParts,
});
export const CustomPromptsAtom = atom<Record<DetectTypes, string>>({
  ...defaultPrompts,
});

export type PointingType = {
  point: {
    x: number;
    y: number;
  };
  label: string;
};

export const RevealOnHoverModeAtom = atom<boolean>(true);

export const BoundingBoxMasksAtom = atom<BoundingBoxMaskType[]>([]);

export const PointsAtom = atom<PointingType[]>([]);

// export const PromptAtom = atom<string>("main objects");

export const TemperatureAtom = atom<number>(0.5);

export const ShareStream = atom<MediaStream | null>(null);

export const DrawModeAtom = atom<boolean>(false);

export const DetectTypeAtom = atom<DetectTypes>('Comic text bubbles');

// Points, Color, BrushSize
export const LinesAtom = atom<[[number, number][], string, number][]>([]);

export const BrushSizeAtom = atom<number>(20);

export const JsonModeAtom = atom(false);

export const ActiveColorAtom = atom(colors[6]);

export const HoverEnteredAtom = atom(false);

export const HoveredBoxAtom = atom<number | null>(null);

export const VideoRefAtom = atom<{current: HTMLVideoElement | null}>({
  current: null,
});

export const InitFinishedAtom = atom(true);

export const BumpSessionAtom = atom(0);

export const IsUploadedImageAtom = atom(false);

export const IsLoadingAtom = atom(false);

// Comic Bubble Feature Atoms
export const ComicFontSettingsAtom = atom({
  fontFamily: 'Comic Sans MS',
  fontSize: 14,
  fontWeight: 'normal',
  letterSpacing: '0px',
  color: '#000000',
  backgroundColor: '#ffffff',
  alignment: 'center',
  lineHeight: 1.2,
});

export const ComicTranslatedTextAtom = atom<string[]>([]);

export const TargetLanguageAtom = atom<string>('English');

export const TranslationServiceAtom = atom<string>('Gemini API (LLM)');

export const GoogleTranslateApiKeyAtom = atom<string>('');
export const DeepLApiKeyAtom = atom<string>('');

export const IsTranslatingAtom = atom(false);

export const ContainerDimensionsAtom = atom<{width: number; height: number}>({
  width: 1,
  height: 1,
});

// New Atom for Tiled Grid Configuration
export const TileGridStateAtom = atom({
  visible: false,
  tileSize: 1024, // Default tile size
  leftMargin: 10,
  rightMargin: 10,
  topMargin: 10,
  bottomMargin: 10,
});

// Store selected tile indices as a set of strings "row,col"
export const SelectedTileIndicesAtom = atom<Set<string>>(new Set<string>());