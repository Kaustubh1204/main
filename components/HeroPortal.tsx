'use client';

import { useEffect, useRef } from 'react';
import { useScroll, useTransform } from 'framer-motion';
import { useImagePreloader } from '@/hooks/useImagePreloader';

const FRAME_COUNT = 242; // Adjust based on your frame sequence 

export default function HeroPortal() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const { images, imagesLoaded } = useImagePreloader(FRAME_COUNT);

    const targetFrame = useRef(0);
    const currentFrame = useRef(0);

    useEffect(() => {
        let animationFrameId: number;

        const render = (index: number) => {
            const canvas = canvasRef.current;
            const ctx = canvas?.getContext('2d');
            // Use currentFrame for rendering, floor it to get integer index
            const frameIndex = Math.floor(index);

            if (!canvas || !ctx || !images[frameIndex]) return;

            if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
                canvas.width = window.innerWidth;
                canvas.height = window.innerHeight;
            }

            const img = images[frameIndex];

            const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
            const x = (canvas.width / 2) - (img.width / 2) * scale;
            const y = (canvas.height / 2) - (img.height / 2) * scale;

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
        };

        const loop = () => {
            // Smoothly interpolate currentFrame towards targetFrame
            // Adjust 0.05 for speed (lower = smoother/slower, higher = faster/snappier)
            const diff = targetFrame.current - currentFrame.current;

            if (Math.abs(diff) > 0.1) {
                currentFrame.current += diff * 0.08;
                render(currentFrame.current);
            } else {
                // Snap to target if close enough to stop unnecessary rendering
                // render(targetFrame.current); 
            }

            animationFrameId = requestAnimationFrame(loop);
        };

        const handleWheel = (e: WheelEvent) => {
            e.preventDefault();
            // Sensitivity factor
            const delta = Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 10) * 1.5;

            targetFrame.current += delta;
            targetFrame.current = Math.max(0, Math.min(targetFrame.current, FRAME_COUNT - 1));
        };

        window.addEventListener('wheel', handleWheel, { passive: false });

        // Start the loop
        loop();

        if (imagesLoaded) render(0);

        const handleResize = () => render(currentFrame.current);
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('wheel', handleWheel);
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationFrameId);
        };
    }, [images, imagesLoaded]);

    return (
        <div ref={containerRef} className="relative h-screen w-full bg-[#050505] overflow-hidden">
            {!imagesLoaded && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]">
                    <p className="animate-pulse text-white tracking-wide">LOADING PORTAL...</p>
                </div>
            )}
            <canvas
                ref={canvasRef}
                className="absolute inset-0 h-full w-full object-cover"
            />
        </div>
    );
}
