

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

// FIX: Add CSSProperties to the import from React.
import React, { useState, useEffect, useRef, CSSProperties } from 'react';

const SpookSVG = () => (
  <svg className="flying-spook-svg" width="40" height="36" viewBox="0 0 40 36" fill="none" xmlns="http://www.w3.org/2000/svg" shapeRendering="crispEdges">
    {/* Left Wing */}
    <g className="spook-wing-left">
        <path d="M12 12H8V16H4V20H8V16H12V12Z" fill="#E2E8F0"/>
    </g>
    {/* Right Wing */}
    <g className="spook-wing-right">
        <path d="M28 12H32V16H36V20H32V16H28V12Z" fill="#E2E8F0"/>
    </g>
    {/* Body */}
    <path d="M12 4H28V8H32V20H28V28H24V32H16V28H12V20H8V8H12V4Z" fill="#F7FAFC"/>
    {/* Eyes */}
    <rect x="16" y="12" width="4" height="4" fill="#2D3748"/>
    <rect x="24" y="12" width="4" height="4" fill="#2D3748"/>
    {/* Blush */}
    <rect x="12" y="20" width="4" height="4" fill="#FBB6CE"/>
    <rect x="28" y="20" width="4" height="4" fill="#FBB6CE"/>
  </svg>
);

const FlyingSpook = () => {
  const scale = useRef(Math.random() * 0.4 + 0.8);
  // FIX: Explicitly type the style state with CSSProperties to allow for the 'transition' property.
  const [style, setStyle] = useState<CSSProperties>(() => ({
    top: `${Math.random() * 80 + 10}%`,
    left: `${Math.random() * 80 + 10}%`,
    transform: `scale(${scale.current}) rotate(${Math.random() * 40 - 20}deg)`,
  }));

  useEffect(() => {
    let timeoutId: number;
    const move = () => {
      const duration = Math.random() * 5 + 7; // 7-12s
      setStyle({
          top: `${Math.random() * 80 + 10}%`,
          left: `${Math.random() * 80 + 10}%`,
          transform: `scale(${scale.current}) rotate(${Math.random() * 40 - 20}deg)`,
          transition: `all ${duration}s ease-in-out`
      });

      // Schedule the next move at the end of the current transition
      timeoutId = window.setTimeout(move, duration * 1000);
    };

    // Start moving after an initial random delay
    const initialDelay = Math.random() * 5000;
    timeoutId = window.setTimeout(move, initialDelay);

    return () => clearTimeout(timeoutId);
  }, []);

  return (
    <div className="flying-spook-container" style={style}>
      <SpookSVG />
    </div>
  );
};

const TeleportingSpook = () => {
    // FIX: Explicitly type the style state with CSSProperties.
    const [style, setStyle] = useState<CSSProperties>({});
    const [isVanishing, setIsVanishing] = useState(false);

    useEffect(() => {
        const teleport = () => {
            setIsVanishing(true); // Start flash animation
            setTimeout(() => {
                // After flashing, update position while invisible
                setStyle({
                    top: `${Math.random() * 80 + 10}%`,
                    left: `${Math.random() * 80 + 10}%`,
                    transform: `scale(${Math.random() * 0.5 + 0.7})`,
                    opacity: 0,
                    transition: 'opacity 0.3s ease-in-out',
                });
                // Then, reappear at the new spot
                setTimeout(() => {
                    setIsVanishing(false);
                }, 200);
            }, 700); // Duration of the flash animation
        };
        
        // Set initial position
        setStyle({
            top: `${Math.random() * 80 + 10}%`,
            left: `${Math.random() * 80 + 10}%`,
            transform: `scale(${Math.random() * 0.5 + 0.7})`,
        });

        const intervalId = setInterval(teleport, Math.random() * 4000 + 4000);
        return () => clearInterval(intervalId);
    }, []);

    return (
        <div 
            className={`teleporting-spook-container ${isVanishing ? 'flashing' : ''}`}
            style={style}
        >
            <SpookSVG />
        </div>
    );
};

const WitchOnBroom = () => (
    <div className="witch-container">
        <svg width="48" height="40" viewBox="0 0 48 40" fill="none" xmlns="http://www.w3.org/2000/svg" shapeRendering="crispEdges">
            <path d="M4 36L40 8" stroke="#744210" strokeWidth="4" />
            <path d="M40 8H44V12H48V16H44V12H40Z" fill="#F6E05E" />
            <path d="M36 12H40V16H36Z" fill="#F6E05E" />
            <path d="M12 4H24V8H28V12H8V8H12V4Z" fill="#1A202C"/>
            <rect x="12" y="8" width="12" height="4" fill="#4A5568"/>
            <path d="M16 12H24V24H16V12Z" fill="#1A202C"/>
            <rect x="12" y="16" width="4" height="4" fill="#1A202C" />
            <rect x="24" y="16" width="4" height="4" fill="#1A202C" />
            <rect x="18" y="14" width="4" height="4" fill="#68D391"/>
        </svg>
    </div>
);

const BlackCat = () => (
    <div className="cat-container">
        <svg width="36" height="30" viewBox="0 0 24 20" fill="none" xmlns="http://www.w3.org/2000/svg" shapeRendering="crispEdges">
            <g className="walking-cat">
                <path d="M4 12H20V16H16V8H12V12H8V8H4V12Z" fill="#1A202C"/>
                <rect x="16" y="4" width="4" height="4" fill="#1A202C"/>
                <rect x="18" y="2" width="2" height="2" fill="#1A202C"/>
                <rect x="0" y="8" width="4" height="4" fill="#1A202C"/>
            </g>
            <g className="sitting-cat">
                <path d="M8 8H16V16H8V8Z" fill="#1A202C"/>
                <rect x="12" y="4" width="4" height="4" fill="#1A202C"/>
                <rect x="14" y="2" width="2" height="2" fill="#1A202C"/>
                <path d="M4 12H8V16H12V20H8V16H4V12Z" fill="#1A202C"/>
            </g>
        </svg>
    </div>
);


export function LandingPage({onEnterEditor, onEnterBatchMode}: {onEnterEditor: () => void, onEnterBatchMode: () => void}) {
  const [clicks, setClicks] = useState(0);
  const isEasterEggActive = clicks >= 5;

  return (
    <div className={`flex flex-col items-center justify-center w-full h-full bg-[#101214] text-[#F3F3F6] overflow-hidden transition-colors duration-1000 ${isEasterEggActive ? 'easter-egg-bg' : ''}`} style={{fontFamily: '"Press Start 2P", cursive'}}>
      <style>{`
        .easter-egg-bg {
            background: radial-gradient(ellipse at bottom, #1b2735 0%, #090a0f 100%);
            overflow: hidden;
        }
        .easter-egg-text {
            text-shadow: 2px 2px 0px #4fd1c5, 4px 4px 0px #F6E05E;
            animation: bounce 0.5s infinite alternate;
        }
        .flying-spook-container, .teleporting-spook-container {
            position: absolute;
            width: 40px;
            height: 36px;
            will-change: transform, opacity, top, left;
            pointer-events: none;
        }
        .flying-spook-svg {
            animation: spook-bob 0.8s ease-in-out infinite alternate;
        }
        .flying-spook-container .flying-spook-svg {
             filter: drop-shadow(0 0 10px rgba(230, 230, 255, 0.8));
        }
        .teleporting-spook-container .flying-spook-svg {
            animation: spook-bob 0.8s ease-in-out infinite alternate;
            filter: drop-shadow(0 0 12px rgba(79, 209, 197, 0.9));
        }
        .teleporting-spook-container.flashing {
            animation: flash 0.7s steps(2, end) forwards;
        }
        .spook-wing-left {
            transform-origin: 12px 16px;
            animation: wing-flap 0.3s ease-in-out infinite alternate;
        }
        .spook-wing-right {
            transform-origin: 28px 16px;
            animation: wing-flap 0.3s ease-in-out infinite alternate;
        }
        @keyframes bounce {
            from { transform: translateY(0); }
            to { transform: translateY(-10px); }
        }
        @keyframes flash {
            0%, 100% { opacity: 1; }
            10% { opacity: 0.2; }
            20% { opacity: 1; }
            30% { opacity: 0.3; }
            40% { opacity: 1; }
            50% { opacity: 0.1; }
            60% { opacity: 1; }
            70% { opacity: 0.4; }
            80% { opacity: 1; }
            90% { opacity: 0; }
        }
        @keyframes spook-bob {
            from { transform: translateY(0); }
            to { transform: translateY(-6px); }
        }
        @keyframes wing-flap {
            from { transform: rotate(10deg) scaleY(1); }
            to { transform: rotate(-10deg) scaleY(0.9); }
        }
        
        /* Witch styles */
        .witch-container {
            position: absolute;
            bottom: 0;
            right: 0;
            opacity: 0;
            animation: fly-out 6s ease-in forwards;
            animation-delay: 0.5s;
            z-index: -1;
            transform-origin: center;
        }
        @keyframes fly-out {
            0% { transform: translate(-20px, -20px) rotate(0) scale(0.8); opacity: 0; }
            20% { transform: translate(0, 0) rotate(15deg) scale(1); opacity: 1; z-index: 20; }
            100% { transform: translate(-400px, -400px) rotate(-25deg) scale(1.2); opacity: 1; z-index: 20; }
        }

        /* Cat styles */
        .cat-container {
            position: absolute;
            bottom: 4px; /* Position inside the button */
            left: 32px; /* Start after left padding */
            opacity: 0;
            animation: cat-walk 5s ease-in-out forwards;
            animation-delay: 1.5s;
            z-index: 10;
        }
        .sitting-cat {
            opacity: 0;
            animation: show-sitting-cat 5s ease-in-out forwards;
            animation-delay: 1.5s;
        }
        .walking-cat {
            opacity: 1;
            animation: hide-walking-cat 5s ease-in-out forwards;
            animation-delay: 1.5s;
        }
        @keyframes cat-walk {
            0% { transform: translateX(0px); opacity: 0; }
            10% { transform: translateX(0px); opacity: 1; }
            60% { transform: translateX(156px); opacity: 1; } /* Walk across inner width */
            100% { transform: translateX(156px); opacity: 1; }
        }
        @keyframes hide-walking-cat {
            0%, 59% { opacity: 1; }
            60%, 100% { opacity: 0; }
        }
        @keyframes show-sitting-cat {
            0%, 59% { opacity: 0; }
            60%, 100% { opacity: 1; }
        }
      `}</style>

      {isEasterEggActive && (
        <div className="absolute inset-0 w-full h-full pointer-events-none z-0">
          <FlyingSpook />
          <FlyingSpook />
          <FlyingSpook />
          <FlyingSpook />
          <FlyingSpook />
          <TeleportingSpook />
          <TeleportingSpook />
        </div>
      )}

      {/* Logo Container */}
      <div className={`relative w-48 h-48 mb-12 transform transition-transform duration-500 z-10 ${isEasterEggActive ? 'scale-150 rotate-12' : 'scale-125'}`}>
         {isEasterEggActive && (
            <>
                <WitchOnBroom />
            </>
         )}
         <svg width="100%" height="100%" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" shapeRendering="crispEdges">
            <g>
                <rect x="2" y="2" width="13" height="13" fill="#FFFFFF" />
                <rect x="3" y="3" width="11" height="11" fill="#2D3748" />
            </g>
            <g>
                <rect x="17" y="2" width="13" height="13" fill="#FFFFFF" />
                <rect x="18" y="3" width="11" height="11" fill="#2D3748" />
            </g>
            <g>
                <rect x="2" y="17" width="13" height="13" fill="#FFFFFF" />
                <rect x="3" y="18" width="11" height="11" fill="#2D3748" />
            </g>
            <g>
                <rect x="17" y="17" width="13" height="13" fill="#FFFFFF" />
                <rect x="18" y="18" width="11" height="11" fill="#2D3748" />
            </g>
            <g>
                <path d="M13 13 H19 V19 H13 Z" fill={isEasterEggActive ? "#4fd1c5" : "#F6E05E"} />
                <rect x="14" y="11" width="4" height="2" fill="#FAF089" />
                <rect x="11" y="14" width="2" height="4" fill="#FAF089" />
                <rect x="19" y="14" width="2" height="4" fill="#FAF089" />
                <rect x="14" y="19" width="4" height="2" fill="#FAF089" />
                
                <rect x="9" y="9" width="2" height="2" fill="#FFF" />
                <rect x="21" y="8" width="2" height="2" fill="#FFF" />
                <rect x="9" y="21" width="2" height="2" fill="#FFF" />
            </g>
            <g>
                <path d="M18 18 L26 26" stroke="#744210" strokeWidth="3" />
                <path d="M24 24 L26 26" stroke="#975A16" strokeWidth="1" />
                <rect x="14" y="14" width="6" height="6" fill="#E2E8F0" />
                <rect x="15" y="15" width="2" height="2" fill="#FFFFFF" />
                <rect x="18" y="18" width="1" height="1" fill="#A0AEC0" />
            </g>
         </svg>
      </div>

      <h1 
        className={`text-[#F6E05E] text-xl md:text-2xl mb-12 tracking-widest text-center leading-normal drop-shadow-md cursor-pointer select-none z-10 ${isEasterEggActive ? 'easter-egg-text text-white' : ''}`}
        onClick={() => setClicks(c => c + 1)}
      >
        8-BIT<br/>MAGIC WAND
      </h1>

      <div className="flex flex-col gap-6 w-64 z-10">
        <button 
            onClick={onEnterEditor}
            className="group relative px-8 py-4 bg-[#3B68FF] border-4 border-white text-white uppercase tracking-wider hover:bg-[#2850D9] hover:-translate-y-1 active:translate-y-0 transition-all shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] hover:shadow-[6px_6px_0px_0px_rgba(255,255,255,1)]"
        >
            {isEasterEggActive && <BlackCat />}
            Manual Editor
        </button>

        <button 
            onClick={onEnterBatchMode}
            className="group relative px-8 py-4 bg-[#2D3748] border-4 border-white text-white uppercase tracking-wider hover:bg-[#4A5568] hover:-translate-y-1 active:translate-y-0 transition-all shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] hover:shadow-[6px_6px_0px_0px_rgba(255,255,255,1)]"
        >
            Batch Mode
        </button>
      </div>
    </div>
  );
}