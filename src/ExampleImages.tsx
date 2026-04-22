
import React, { useEffect, useState } from 'react';
import { useAtom } from 'jotai';
import { ImageSrcAtom, IsUploadedImageAtom } from './atoms';
import { imageFilenames } from './consts';
import { useResetState } from './hooks';

export function ExampleImages() {
  const [, setImageSrc] = useAtom(ImageSrcAtom);
  const [, setIsUploadedImage] = useAtom(IsUploadedImageAtom);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const resetState = useResetState();

  useEffect(() => {
    let active = true;
    const fetchImages = async () => {
      try {
        const urls = await Promise.all(
          imageFilenames.map(async (filename) => {
            const response = await fetch(`https://www.gstatic.com/aistudio/starter-apps/bounding-box/${filename}`);
            const blob = await response.blob();
            return URL.createObjectURL(blob);
          })
        );
        if (active) setImageUrls(urls);
      } catch (err) {
        console.error("Failed to fetch example images:", err);
      }
    };

    fetchImages();
    return () => {
      active = false;
      imageUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, []);

  return (
    <div className="flex flex-wrap items-start gap-3 shrink-0 w-[190px]">
      {imageUrls.map((url) => (
        <button
          key={url}
          className="p-0 w-[56px] h-[56px] relative overflow-hidden rounded border border-[var(--border-color)] hover:border-[var(--accent-color)] transition-colors"
          onClick={() => {
            setIsUploadedImage(false);
            setImageSrc(url);
            resetState();
          }}>
          <img
            src={url}
            className="absolute left-0 top-0 w-full h-full object-cover"
            alt="Example"
          />
        </button>
      ))}
      {imageUrls.length === 0 && (
          <div className="text-[10px] text-[var(--text-color-secondary)] uppercase animate-pulse">Loading examples...</div>
      )}
    </div>
  );
}
