"use client";

import { useRef } from "react";
import { Plus, Image as ImageIcon } from "lucide-react";

interface HeaderProps {
    onUpload: (file: File) => void;
    onSample: () => void;
}

export default function Header({ onUpload, onSample }: HeaderProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    return (
        <header className="w-full max-w-5xl mb-12 flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
                <h1 className="text-4xl font-bold tracking-tight text-black dark:text-white mb-2">
                    Image Coordinate Extractor
                </h1>
                <p className="text-gray-500 font-medium tracking-tight text-center md:text-left">이미지 좌표 추출기 &mdash; 정밀한 픽셀 분석 도구</p>
            </div>
            <div className="flex gap-4">
                <button
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-black text-white px-6 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-all hover:bg-gray-800"
                >
                    <Plus size={18} />
                    이미지 업로드
                </button>
                <button
                    onClick={onSample}
                    className="bg-white text-black border border-black px-6 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-all hover:bg-gray-50"
                >
                    <ImageIcon size={18} />
                    샘플 이미지
                </button>
            </div>
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUpload(file);
                }}
            />
        </header>
    );
}
