"use client";

import { useState, useRef, useEffect } from "react";
import { Image as ImageIcon } from "lucide-react";
import { Coordinate } from "@/app/page";

interface ImageViewerProps {
    image: string | null;
    coords: Coordinate[];
    onAddCoord: (x: number, y: number, name: string) => void;
}

export default function ImageViewer({ image, coords, onAddCoord }: ImageViewerProps) {
    const [tooltip, setTooltip] = useState<{ x: number, y: number, px: number, py: number } | null>(null);
    const [scale, setScale] = useState({ x: 1, y: 1 });
    const imgRef = useRef<HTMLImageElement>(null);

    const updateScale = () => {
        if (imgRef.current) {
            const rect = imgRef.current.getBoundingClientRect();
            setScale({
                x: rect.width / imgRef.current.naturalWidth,
                y: rect.height / imgRef.current.naturalHeight
            });
        }
    };

    useEffect(() => {
        window.addEventListener('resize', updateScale);
        updateScale();
        return () => window.removeEventListener('resize', updateScale);
    }, [image, coords]);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!imgRef.current) return;
        const rect = imgRef.current.getBoundingClientRect();

        const px = Math.round((e.clientX - rect.left) * (imgRef.current.naturalWidth / rect.width));
        const py = Math.round((e.clientY - rect.top) * (imgRef.current.naturalHeight / rect.height));

        setTooltip({ x: e.clientX, y: e.clientY, px, py });
    };

    const handleClick = (e: React.MouseEvent) => {
        if (!imgRef.current) return;
        const rect = imgRef.current.getBoundingClientRect();

        // Calculate coordinate relative to the image natural size
        const px = Math.round((e.clientX - rect.left) * (imgRef.current.naturalWidth / rect.width));
        const py = Math.round((e.clientY - rect.top) * (imgRef.current.naturalHeight / rect.height));

        // Avoid prompt as it can be blocked by browsers
        const defaultName = `Point ${coords.length + 1}`;
        onAddCoord(px, py, defaultName);
    };

    return (
        <div
            className="w-full aspect-square bg-[#f5f5f7] dark:bg-[#1c1c1e] border border-gray-200 dark:border-gray-800 rounded-xl flex items-center justify-center overflow-hidden relative group transition-colors"
            onMouseLeave={() => setTooltip(null)}
        >
            {!image ? (
                <div className="text-center p-12">
                    <div className="w-16 h-16 bg-white dark:bg-black/20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                        <ImageIcon size={32} className="text-gray-400" />
                    </div>
                    <p className="text-gray-400 font-semibold tracking-tight">이미지를 업로드하거나 샘플로 시작하세요</p>
                </div>
            ) : (
                <div className="relative max-w-full max-h-full inline-block">
                    <img
                        ref={imgRef}
                        src={image}
                        alt="Target"
                        className="max-w-full max-h-full w-auto h-auto object-contain cursor-crosshair rounded-sm shadow-xl block"
                        onLoad={updateScale}
                        onMouseMove={handleMouseMove}
                        onClick={handleClick}
                    />
                    <div className="absolute inset-0 pointer-events-none overflow-hidden">
                        {coords.map((c, i) => (
                            <div
                                key={i}
                                className="absolute w-2 h-2 bg-[#ff3b30] border-1.5 border-white rounded-full -translate-x-1/2 -translate-y-1/2 shadow-sm"
                                style={{
                                    left: `${c.x * scale.x}px`,
                                    top: `${c.y * scale.y}px`
                                }}
                                title={c.name}
                            />
                        ))}
                    </div>
                </div>
            )}

            {tooltip && (
                <div
                    className="fixed pointer-events-none bg-black/80 backdrop-blur-md text-white px-3 py-1.5 rounded-lg text-xs font-mono z-50 animate-in fade-in scale-in-95 duration-75"
                    style={{ left: tooltip.x + 15, top: tooltip.y + 15 }}
                >
                    X: {tooltip.px}, Y: {tooltip.py}
                </div>
            )}
        </div>
    );
}
