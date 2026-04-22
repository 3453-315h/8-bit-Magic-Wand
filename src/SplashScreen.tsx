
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

import {useEffect, useState} from 'react';

export function SplashScreen({onComplete}: {onComplete: () => void}) {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(onComplete, 800); // Wait for opacity transition
    }, 8500); // Extended duration for the full animation sequence including new subtitle
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#101214] transition-opacity duration-700 ease-in-out ${
        fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{fontFamily: '"Press Start 2P", cursive'}}
    >
      <style>{`
        @keyframes pixel-pop {
            0% { transform: scale(0); opacity: 0; }
            60% { transform: scale(1.1); opacity: 1; }
            100% { transform: scale(1); opacity: 1; }
        }
        @keyframes slide-up-pixel {
            0% { transform: translateY(20px); opacity: 0; }
            100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes wand-shake {
            0% { transform: rotate(0deg); }
            25% { transform: rotate(-10deg); }
            75% { transform: rotate(10deg); }
            100% { transform: rotate(0deg); }
        }
        @keyframes magic-expand {
            0% { transform: scale(0); opacity: 0; }
            50% { opacity: 1; }
            100% { transform: scale(1.2); opacity: 1; }
        }
        @keyframes shimmer {
            0% { opacity: 0.3; }
            50% { opacity: 1; }
            100% { opacity: 0.3; }
        }
        @keyframes typing {
            from { width: 0 }
            to { width: 100% }
        }
        @keyframes blink {
            50% { border-color: transparent }
        }
        @keyframes subtitle-entry {
            0% { opacity: 0; transform: translateY(10px); letter-spacing: -2px; }
            50% { opacity: 0.5; letter-spacing: 2px; }
            100% { opacity: 1; transform: translateY(0); letter-spacing: normal; }
        }
        
        .pixel-grid-item {
            transform-origin: center;
            animation: pixel-pop 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
            opacity: 0;
        }
        .wand-container {
            transform-origin: bottom left;
            animation: slide-up-pixel 0.6s steps(5) forwards;
            opacity: 0;
            animation-delay: 1.5s;
        }
        .wand-shake {
            transform-origin: 20% 80%;
            animation: wand-shake 0.4s steps(4) 2.2s forwards;
        }
        .magic-burst {
            transform-origin: center;
            animation: magic-expand 0.5s steps(4) forwards;
            opacity: 0;
            animation-delay: 2.4s;
        }
        .star-1 { animation: shimmer 0.8s steps(2) infinite; animation-delay: 2.5s; }
        .star-2 { animation: shimmer 0.8s steps(2) infinite; animation-delay: 2.7s; }
        .star-3 { animation: shimmer 0.8s steps(2) infinite; animation-delay: 2.9s; }
        
        .typewriter {
            overflow: hidden;
            white-space: nowrap;
            border-right: 4px solid #FFD700;
            width: 0;
            animation: 
                typing 2s steps(30, end) forwards,
                blink .75s step-end infinite;
            animation-delay: 3.0s;
            animation-fill-mode: forwards; /* Keep final state */
        }

        .subtitle-anim {
            opacity: 0;
            animation: subtitle-entry 1.2s ease-out forwards;
            animation-delay: 5.5s;
        }
      `}</style>

      {/* Scene Container */}
      <div className="relative w-64 h-64 mb-8 transform scale-110 md:scale-150">
         <svg width="100%" height="100%" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" shapeRendering="crispEdges">
            {/* 4 Comic Panels Background - Staggered Entry */}
            <g className="pixel-grid-item" style={{animationDelay: '0.2s'}}>
                <rect x="2" y="2" width="13" height="13" fill="#FFFFFF" />
                <rect x="3" y="3" width="11" height="11" fill="#2D3748" />
            </g>
            <g className="pixel-grid-item" style={{animationDelay: '0.5s'}}>
                <rect x="17" y="2" width="13" height="13" fill="#FFFFFF" />
                <rect x="18" y="3" width="11" height="11" fill="#2D3748" />
            </g>
            <g className="pixel-grid-item" style={{animationDelay: '0.8s'}}>
                <rect x="2" y="17" width="13" height="13" fill="#FFFFFF" />
                <rect x="3" y="18" width="11" height="11" fill="#2D3748" />
            </g>
            <g className="pixel-grid-item" style={{animationDelay: '1.1s'}}>
                <rect x="17" y="17" width="13" height="13" fill="#FFFFFF" />
                <rect x="18" y="18" width="11" height="11" fill="#2D3748" />
            </g>

            {/* Magic Effects Group - Appears after wand shake */}
            <g className="magic-burst">
                {/* Central Burst */}
                <path d="M13 13 H19 V19 H13 Z" fill="#F6E05E" />
                <rect x="14" y="11" width="4" height="2" fill="#FAF089" />
                <rect x="11" y="14" width="2" height="4" fill="#FAF089" />
                <rect x="19" y="14" width="2" height="4" fill="#FAF089" />
                <rect x="14" y="19" width="4" height="2" fill="#FAF089" />
                
                {/* Floating Particles/Stars */}
                <rect x="9" y="9" width="2" height="2" fill="#FFF" className="star-1" />
                <rect x="21" y="8" width="2" height="2" fill="#FFF" className="star-2" />
                <rect x="9" y="21" width="2" height="2" fill="#FFF" className="star-3" />
                <rect x="22" y="22" width="2" height="2" fill="#FFF" className="star-1" />
            </g>

            {/* Wand Group */}
            <g className="wand-container">
                <g className="wand-shake">
                    {/* Handle */}
                    <path d="M18 18 L26 26" stroke="#744210" strokeWidth="3" />
                    <path d="M24 24 L26 26" stroke="#975A16" strokeWidth="1" />
                    {/* Tip Base */}
                    <rect x="14" y="14" width="6" height="6" fill="#E2E8F0" />
                    {/* Tip Highlight */}
                    <rect x="15" y="15" width="2" height="2" fill="#FFFFFF" />
                    <rect x="18" y="18" width="1" height="1" fill="#A0AEC0" />
                </g>
            </g>
         </svg>
      </div>

      <div className="flex flex-col items-center justify-center px-4 min-h-[80px]">
         <h1 className="text-[#F6E05E] text-lg md:text-2xl tracking-widest uppercase typewriter drop-shadow-md text-center">
            8-Bit Magic Wand
         </h1>
         <h2 className="text-[#4fd1c5] text-[10px] md:text-xs mt-4 subtitle-anim font-bold text-center tracking-wider">
            ultimate AI comic tool -=Power by Gemini=-
         </h2>
      </div>
      
      <div className="absolute bottom-12 text-xs text-gray-500 animate-pulse">
         INITIALIZING...
      </div>
    </div>
  );
}
