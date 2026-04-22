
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
import {useEffect, useState} from 'react';
import {ComicEditor} from './ComicEditor';
import {Content} from './Content';
import {ExtraModeControls} from './ExtraModeControls';
import {Carousel} from './Carousel';
import {SideControls} from './SideControls';
import {TopBar} from './TopBar';
import {DetectTypes} from './Types';
import {
  BumpSessionAtom,
  DetectTypeAtom,
  ImageSrcAtom,
  InitFinishedAtom,
  IsUploadedImageAtom,
} from './atoms';
import {useResetState} from './hooks';
import {hash} from './utils';
import {SplashScreen} from './SplashScreen';
import {LandingPage} from './LandingPage';
import {BatchMode} from './BatchMode';

function App() {
  const [, setImageSrc] = useAtom(ImageSrcAtom);
  const resetState = useResetState();
  const [initFinished, setInitFinished] = useAtom(InitFinishedAtom);
  const [, setBumpSession] = useAtom(BumpSessionAtom);
  const [, setIsUploadedImage] = useAtom(IsUploadedImageAtom);
  const [detectType, setDetectType] = useAtom(DetectTypeAtom);
  const [showSplash, setShowSplash] = useState(true);
  const [view, setView] = useState<'landing' | 'editor' | 'batch'>('landing');

  useEffect(() => {
    if (!window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.classList.remove('dark');
    }
    // Only one type supported now, logic simplified
    setDetectType('Comic text bubbles');
  }, [setDetectType]);

  return (
    <div className="flex flex-col h-[100dvh] relative bg-[#101214]">
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      
      {!showSplash && view === 'landing' && (
        <LandingPage 
            onEnterEditor={() => setView('editor')} 
            onEnterBatchMode={() => setView('batch')}
        />
      )}

      {!showSplash && view === 'batch' && (
          <BatchMode onBack={() => setView('landing')} />
      )}

      {!showSplash && view === 'editor' && (
        <div className="flex flex-col h-full bg-[var(--bg-color)] animate-in fade-in duration-500">
          <div className="flex grow border-b overflow-hidden">
            <div className="flex grow flex-col overflow-hidden relative">
              <TopBar onBack={() => setView('landing')} />
              {initFinished ? <Content /> : null}
              <ExtraModeControls />
            </div>
            {detectType === 'Comic text bubbles' && (
              <div className="w-[360px] border-l bg-[var(--bg-color)] overflow-y-auto shrink-0">
                <ComicEditor onBack={() => setView('landing')} />
              </div>
            )}
          </div>
          <div className="flex shrink-0 w-full overflow-auto py-6 px-5 gap-6 lg:items-start border-t border-[var(--border-color)]">
            <div className="flex flex-col lg:flex-col gap-6 items-center border-r pr-5">
              <SideControls />
            </div>
            <div className="flex flex-row gap-6 grow overflow-hidden">
              <Carousel />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
