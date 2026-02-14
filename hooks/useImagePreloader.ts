import { useState, useEffect } from 'react';

export const useImagePreloader = (frameCount: number) => {
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const [imagesLoaded, setImagesLoaded] = useState(false);

  useEffect(() => {
    let loadedCount = 0;
    const imgArray: HTMLImageElement[] = [];

    for (let i = 1; i <= frameCount; i++) {
      const img = new Image();
      const strIndex = i.toString().padStart(3, '0');
      img.src = `/p/ezgif-frame-${strIndex}.jpg`;
      img.onload = () => {
        loadedCount++;
        if (loadedCount === frameCount) {
          setImagesLoaded(true);
        }
      };
      imgArray.push(img);
    }

    setImages(imgArray);
  }, [frameCount]);

  return { images, imagesLoaded };
};
