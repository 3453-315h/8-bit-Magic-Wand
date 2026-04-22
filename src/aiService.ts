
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

import { GoogleGenAI } from '@google/genai';

export const getAIClient = (apiKey?: string) => {
    const key = apiKey || (typeof process !== 'undefined' ? process.env.API_KEY : undefined);
    if (!key) {
        throw new Error("API Key is missing. Please check your configuration.");
    }
    return new GoogleGenAI({ apiKey: key });
};

export const MODELS = {
    FLASH: 'models/gemini-2.5-flash',
    FLASH_IMAGE: 'gemini-2.5-flash-image',
};
