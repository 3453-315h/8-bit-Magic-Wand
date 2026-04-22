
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

import React from 'react';

interface ProcessingOverlayProps {
    type: string;
    message: string;
    progress?: string;
}

export function ProcessingOverlay({ type, message, progress }: ProcessingOverlayProps) {
    if (!type) return null;

    let config = { 
        icon: (
            <div className="text-4xl animate-pulse">✨</div>
        ), 
        color: '#3B68FF', 
        title: 'PROCESSING',
        bg: 'bg-blue-900/20 border-blue-500' 
    };
    
    switch(type) {
        case 'masking':
            config = { 
                icon: (
                    <div className="relative">
                        <div className="text-4xl animate-bounce">👻</div>
                        <div className="absolute top-0 left-0 w-full h-full animate-ping opacity-50 bg-fuchsia-500 rounded-full blur-xl"></div>
                    </div>
                ),
                color: '#D946EF', 
                title: 'AI MASKING',
                bg: 'bg-fuchsia-900/20 border-fuchsia-500'
            }; 
            break;
        case 'rebuilding':
            config = { 
                icon: (
                     <div className="relative">
                        <div className="text-4xl animate-pulse">🔨</div>
                         <div className="absolute -right-4 -bottom-2 text-2xl animate-bounce delay-100">🧱</div>
                    </div>
                ),
                color: '#F97316', 
                title: 'REBUILDING',
                bg: 'bg-orange-900/20 border-orange-500'
            }; 
            break;
        case 'imprinting':
            config = { 
                icon: (
                    <div className="text-4xl animate-pulse">🖨️</div>
                ),
                color: '#06B6D4', 
                title: 'IMPRINTING',
                bg: 'bg-cyan-900/20 border-cyan-500'
            };
            break;
        case 'smart-imprinting':
            config = { 
                icon: (
                     <div className="relative">
                        <div className="text-4xl animate-[spin_3s_linear_infinite]">🔮</div>
                        <div className="absolute top-0 right-0 text-xl animate-ping">✨</div>
                    </div>
                ),
                color: '#EAB308', 
                title: 'SMART IMPRINT',
                bg: 'bg-yellow-900/20 border-yellow-500'
            };
            break;
        case 'detecting':
            config = { 
                icon: <div className="text-4xl animate-pulse">🎯</div>, 
                color: '#EF4444', 
                title: 'SCANNING',
                bg: 'bg-red-900/20 border-red-500'
            };
            break;
        case 'extracting':
            config = { 
                icon: <div className="text-4xl animate-pulse">👁️</div>, 
                color: '#22C55E', 
                title: 'READING',
                bg: 'bg-green-900/20 border-green-500'
            };
            break;
    }

    return (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
            <div className={`p-8 rounded-xl flex flex-col items-center gap-6 shadow-2xl max-w-md text-center border-2 ${config.bg}`} style={{borderColor: config.color, boxShadow: `0 0 30px ${config.color}30`}}>
                <div className="scale-150 p-4">
                    {config.icon}
                </div>
                
                <div className="flex flex-col gap-2 w-full items-center">
                    <h3 className="text-xl font-bold tracking-widest" style={{color: config.color, fontFamily: '"Press Start 2P", cursive'}}>
                        {config.title}
                    </h3>
                    
                    {/* Pixel Progress Bar */}
                    <div className="w-64 h-4 bg-black/50 border border-gray-700 rounded p-0.5 relative overflow-hidden mt-2">
                         <div className="absolute inset-0 opacity-20" 
                              style={{
                                  backgroundImage: `linear-gradient(45deg, ${config.color} 25%, transparent 25%, transparent 50%, ${config.color} 50%, ${config.color} 75%, transparent 75%, transparent)`,
                                  backgroundSize: '20px 20px',
                                  animation: 'bar-stripe 1s linear infinite'
                              }}
                         />
                         <div className="h-full w-full transition-all duration-300" 
                              style={{backgroundColor: config.color, width: '100%', opacity: 0.8, animation: 'pulse-width 2s infinite'}}
                         />
                    </div>
                    
                    <p className="text-white/90 text-xs font-mono mt-3 animate-pulse font-bold">
                        {message}
                    </p>
                    {progress && <p className="text-[10px] text-gray-400 font-mono border border-white/10 px-2 py-1 rounded bg-black/40">{progress}</p>}
                </div>
            </div>
            <style>{`
                @keyframes bar-stripe {
                    0% { background-position: 0 0; }
                    100% { background-position: 40px 40px; }
                }
                @keyframes pulse-width {
                    0% { width: 92%; }
                    50% { width: 98%; }
                    100% { width: 92%; }
                }
            `}</style>
        </div>
    );
}
