"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import Header from "@/components/Header";
import ImageViewer from "@/components/ImageViewer";
import Sidebar from "@/components/Sidebar";

export interface Coordinate {
    id?: string;
    x: number;
    y: number;
    name: string;
    image_url?: string;
    image_name?: string;
}

export default function Home() {
    const [image, setImage] = useState<string | null>(null);
    const [imageName, setImageName] = useState<string>('');
    const [coords, setCoords] = useState<Coordinate[]>([]);
    const [lastClick, setLastClick] = useState<{ x: number; y: number } | null>(null);
    const [recentHistory, setRecentHistory] = useState<Coordinate[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const BUCKET_NAME = 'images'; // 반드시 Supabase의 버킷 이름과 일치해야 합니다.

    // Fetch UNIQUE Top 3 History
    const fetchGlobalHistory = async () => {
        // Fetch a bit more to filter for unique images in JS
        const { data, error } = await supabase
            .from('coordinates')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(20);

        if (!error && data) {
            const uniqueImages: Coordinate[] = [];
            const seen = new Set();

            for (const item of data) {
                if (!seen.has(item.image_name)) {
                    seen.add(item.image_name);
                    uniqueImages.push({
                        id: item.id,
                        x: item.x,
                        y: item.y,
                        name: item.name,
                        image_url: item.image_url,
                        image_name: item.image_name
                    });
                }
                if (uniqueImages.length >= 3) break;
            }
            setRecentHistory(uniqueImages);
        }
    };

    // Initial load
    useEffect(() => {
        fetchGlobalHistory();
    }, []);

    // Fetch coordinates for CURRENT image (ALL items)
    useEffect(() => {
        if (!imageName) {
            setCoords([]);
            return;
        }

        const fetchCoords = async () => {
            setIsLoading(true);
            try {
                const { data, error } = await supabase
                    .from('coordinates')
                    .select('*')
                    .eq('image_name', imageName)
                    .order('created_at', { ascending: false });

                if (error) throw error;

                if (data) {
                    setCoords(data.map(d => ({
                        id: d.id,
                        x: d.x,
                        y: d.y,
                        name: d.name,
                        image_url: d.image_url
                    })));
                }
            } catch (err) {
                console.error('Error fetching data:', err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchCoords();
    }, [imageName]);

    const handleUpload = async (file: File) => {
        setIsLoading(true);
        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
            const filePath = `uploads/${fileName}`;

            // Attempting to upload
            const { error: uploadError } = await supabase.storage
                .from(BUCKET_NAME)
                .upload(filePath, file);

            if (uploadError) {
                alert(`업로드 실패: ${uploadError.message}`);
                return;
            }

            const { data: { publicUrl } } = supabase.storage
                .from(BUCKET_NAME)
                .getPublicUrl(filePath);

            setImage(publicUrl);
            setImageName(file.name);
            setLastClick(null);
        } catch (err) {
            console.error('Upload Process Error:', err);
            alert('업로드 처리 중 오류가 발생했습니다.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSample = () => {
        const sampleUrl = 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?auto=format&fit=crop&q=80&w=2000';
        setImage(sampleUrl);
        setImageName('sample_mountain.jpg');
        setLastClick(null);
    };

    const addCoord = async (x: number, y: number, name: string) => {
        const currentImageUrl = image || 'no-image';

        const { data, error } = await supabase
            .from('coordinates')
            .insert([{
                x,
                y,
                name,
                image_name: imageName,
                image_url: currentImageUrl
            }])
            .select();

        if (error) {
            console.error('Insert Error:', error);
            alert('저장 실패: ' + error.message);
        } else if (data) {
            const newCoord: Coordinate = {
                id: data[0].id,
                x,
                y,
                name,
                image_url: currentImageUrl
            };
            // Prepend new coord to current list
            setCoords(prev => [newCoord, ...prev]);
            setLastClick({ x, y });
            fetchGlobalHistory(); // Update global history
        }
    };

    const updateCoordName = async (index: number, name: string) => {
        const coord = coords[index];
        if (!coord.id) return;

        const { error } = await supabase
            .from('coordinates')
            .update({ name })
            .eq('id', coord.id);

        if (error) {
            console.error('Update Error:', error);
        } else {
            setCoords(prev => prev.map((c, i) => i === index ? { ...c, name } : c));
            fetchGlobalHistory();
        }
    };

    const removeCoord = async (id?: string) => {
        if (!id) return;

        const { error } = await supabase
            .from('coordinates')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Delete Error:', error);
            alert('삭제 실패: ' + error.message);
            return;
        }

        setCoords(prev => prev.filter(c => c.id !== id));
        fetchGlobalHistory();
        if (lastClick && coords.find(c => c.id === id)) {
            setLastClick(null);
        }
    };

    const clearAll = () => {
        if (!imageName || coords.length === 0) return;
        setShowConfirmModal(true); // Open custom modal instead of window.confirm
    };

    const handleConfirmClearAll = async () => {
        setShowConfirmModal(false);
        setIsLoading(true);
        try {
            const { error } = await supabase
                .from('coordinates')
                .delete()
                .eq('image_name', imageName);

            if (error) {
                console.error('Clear All Error:', error);
                alert('전체 삭제 실패: ' + error.message);
            } else {
                setCoords([]);
                setLastClick(null);
                fetchGlobalHistory();
                alert('삭제가 완료되었습니다.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleSelectHistory = async (item: Coordinate) => {
        if (item.image_url && item.image_url !== 'no-image') {
            setIsLoading(true);
            setImage(item.image_url);
            setImageName(item.image_name || 'unknown');
            setLastClick({ x: item.x, y: item.y });
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen p-6 md:p-12 flex flex-col items-center max-w-5xl mx-auto">
            <Header onUpload={handleUpload} onSample={handleSample} />

            <main className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 mt-12">
                <div className="lg:col-span-8">
                    <ImageViewer
                        image={image}
                        coords={coords}
                        onAddCoord={addCoord}
                    />
                </div>

                <div className="lg:col-span-4 flex flex-col gap-6">
                    <Sidebar
                        coords={coords}
                        history={recentHistory}
                        lastClick={lastClick}
                        isLoading={isLoading}
                        onUpdateName={updateCoordName}
                        onRemove={removeCoord}
                        onClearAll={clearAll}
                        onSelectHistory={handleSelectHistory}
                    />
                </div>
            </main>

            <footer className="mt-24 pb-12 text-center">
                <p className="text-xs text-gray-300 font-medium">&copy; 2026 Image Coordinate Extractor</p>
            </footer>

            {/* Custom Confirmation Modal */}
            {showConfirmModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-gray-900 rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-gray-100 dark:border-gray-800 transform animate-in zoom-in-95 duration-200">
                        <h3 className="text-xl font-bold text-black dark:text-white mb-2 text-center text-[10px] sm:text-lg">정말 삭제하시겠습니까?</h3>
                        <p className="text-gray-500 dark:text-gray-400 text-sm text-center mb-8 leading-relaxed">
                            '{imageName}'와 관련된 모든 좌표 데이터가 서버에서 영구적으로 삭제됩니다.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowConfirmModal(false)}
                                className="flex-1 py-3 px-4 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 font-bold text-sm hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                            >
                                취소
                            </button>
                            <button
                                onClick={handleConfirmClearAll}
                                className="flex-1 py-3 px-4 rounded-2xl bg-red-500 text-white font-bold text-sm hover:bg-red-600 shadow-lg shadow-red-500/20 transition-all active:scale-95"
                            >
                                삭제하기
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
