"use client";

import { Trash2, Copy, FileJson, X } from "lucide-react";
import { Coordinate } from "@/app/page";

interface SidebarProps {
    coords: Coordinate[];
    history: Coordinate[];
    lastClick: { x: number; y: number } | null;
    isLoading?: boolean;
    onUpdateName: (index: number, name: string) => void;
    onRemove: (id?: string) => void;
    onClearAll: () => void;
    onSelectHistory: (item: Coordinate) => void;
}

export default function Sidebar({ coords, history, lastClick, isLoading, onUpdateName, onRemove, onClearAll, onSelectHistory }: SidebarProps) {

    const copyJson = () => {
        if (coords.length === 0) return;
        const json = JSON.stringify(coords, null, 2);
        navigator.clipboard.writeText(json);
        alert('JSON 데이터가 클립보드에 복사되었습니다.');
    };

    const copyText = () => {
        if (coords.length === 0) return;
        const text = coords.map(c => `${c.name}: ${c.x}, ${c.y}`).join('\n');
        navigator.clipboard.writeText(text);
        alert('텍스트 데이터가 클립보드에 복사되었습니다.');
    };

    return (
        <>
            <div className="bg-white dark:bg-[#1c1c1e] border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm">
                <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-2">
                    Last Click
                </h2>
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 dark:bg-black/20 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
                        <span className="block text-[10px] text-gray-400 uppercase font-black mb-1">X Coord</span>
                        <span className="text-2xl font-mono text-black dark:text-white tabular-nums">
                            {lastClick?.x ?? 0}
                        </span>
                    </div>
                    <div className="bg-gray-50 dark:bg-black/20 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
                        <span className="block text-[10px] text-gray-400 uppercase font-black mb-1">Y Coord</span>
                        <span className="text-2xl font-mono text-black dark:text-white tabular-nums">
                            {lastClick?.y ?? 0}
                        </span>
                    </div>
                </div>
                <p className="text-xs text-gray-400 font-medium italic text-center mt-6">
                    클릭 시 자동으로 이름이 지정되어 저장됩니다.
                </p>
            </div>

            <div className="bg-white dark:bg-[#1c1c1e] border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm flex-1 flex flex-col min-h-[450px]">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400">Coordinates List</h2>
                    <button
                        onClick={onClearAll}
                        className="text-[10px] font-bold text-gray-400 hover:text-red-500 uppercase tracking-tighter transition-colors flex items-center gap-1"
                    >
                        <Trash2 size={12} />
                        Clear All
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 max-h-[500px] pr-2 custom-scrollbar">
                    {/* Current Image Section */}
                    <div className="mb-8">
                        <div className="flex justify-between items-center mb-3">
                            <h2 className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Current Image Coordinates</h2>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onClearAll();
                                }}
                                className="text-[10px] font-bold text-gray-400 hover:text-red-500 uppercase tracking-tighter transition-colors flex items-center gap-1"
                            >
                                <Trash2 size={12} />
                                Clear All
                            </button>
                        </div>

                        {isLoading ? (
                            <div className="py-8 opacity-50 text-center">
                                <p className="text-gray-400 text-[11px] animate-pulse">데이터 로드 중...</p>
                            </div>
                        ) : coords.length === 0 ? (
                            <div className="py-8 opacity-50 text-center border border-dashed border-gray-100 dark:border-gray-800 rounded-2xl">
                                <p className="text-gray-400 text-[11px] italic">기록이 없습니다.</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {coords.map((c, i) => (
                                    <div key={c.id || i} className="bg-gray-50 dark:bg-black/20 p-3 rounded-xl border border-gray-100 dark:border-gray-800 group space-y-2 transition-all hover:border-gray-300 dark:hover:border-gray-700">
                                        <div className="flex justify-between items-center">
                                            <input
                                                type="text"
                                                value={c.name}
                                                onChange={(e) => onUpdateName(i, e.target.value)}
                                                className="bg-transparent border-b border-transparent hover:border-gray-200 dark:hover:border-gray-700 focus:border-black dark:focus:border-white focus:outline-none text-black dark:text-white font-bold text-xs w-full truncate"
                                            />
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onRemove(c.id);
                                                }}
                                                className="text-gray-300 hover:text-black dark:hover:text-white ml-2 transition-colors"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                        <div className="flex justify-between text-[9px] font-mono text-gray-400 font-bold uppercase">
                                            <span>X: {c.x} / Y: {c.y}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Overall Recent History Section (Unique Images) */}
                    <div>
                        <h2 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Recent Projects (Top 3 Unique)</h2>
                        <div className="space-y-2">
                            {history.length === 0 ? (
                                <p className="text-gray-400 text-[11px] italic opacity-50">활동 내역이 없습니다.</p>
                            ) : (
                                history.map((h, i) => (
                                    <button
                                        key={h.id || i}
                                        onClick={() => onSelectHistory(h)}
                                        className="w-full text-left bg-white dark:bg-black/40 p-2.5 rounded-xl border border-gray-100 dark:border-gray-800 flex items-center gap-3 transition-all hover:bg-gray-50 dark:hover:border-gray-700 active:scale-[0.98]"
                                    >
                                        <div className="w-10 h-10 rounded-lg bg-gray-200 dark:bg-gray-800 overflow-hidden flex-shrink-0 shadow-sm">
                                            {h.image_url && h.image_url !== 'no-image' ? (
                                                <img src={h.image_url} alt="h-mini" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-[8px] text-gray-500 font-bold underline">?</div>
                                            )}
                                        </div>
                                        <div className="overflow-hidden flex-1">
                                            <p className="text-[11px] font-bold text-black dark:text-white truncate">{h.image_name}</p>
                                            <p className="text-[9px] text-gray-400 truncate opacity-70">
                                                Last coord: {h.name}
                                            </p>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-3 mt-8">
                    <button
                        onClick={copyJson}
                        className="bg-black text-white w-full py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all hover:bg-gray-800"
                    >
                        <FileJson size={18} />
                        JSON으로 내보내기
                    </button>
                    <button
                        onClick={copyText}
                        className="bg-white text-black border border-black w-full py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all hover:bg-gray-50"
                    >
                        <Copy size={18} />
                        텍스트 형식으로 복사
                    </button>
                </div>
            </div>
        </>
    );
}
