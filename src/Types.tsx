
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

export type DetectTypes = 'Comic text bubbles';

export type BoundingBox2DType = {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
};

export type BoundingBoxMaskType = {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  imageData: string;
};

export interface HistoryState {
  imageSrc: string | null;
  boxes: BoundingBox2DType[];
  translations: string[];
  fontSettings: any;
  lines: any[];
}

export type ProcessingStep = 'idle' | 'detecting' | 'extracting' | 'translating' | 'masking' | 'rebuilding' | 'imprinting' | 'smart-imprinting' | 'done' | 'error';

