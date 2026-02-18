'use client';

import { useState, useEffect, useRef } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function CreatePost() {
    const { user, loading } = useAuth();
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/');
        }
    }, [user, loading, router]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-[50vh]">
                <div className="w-8 h-8 rounded-full border-t-2 border-white animate-spin"></div>
            </div>
        );
    }

    if (!user) return null;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);

            // プレビュー表示用
            const reader = new FileReader();
            reader.onload = () => {
                setPreviewUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    // ブラウザ側で画像を圧縮・リサイズしてBase64化する関数
    const compressImage = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target?.result as string;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const MAX_WIDTH = 800; // 長辺を800pxに制限
                    const scaleSize = MAX_WIDTH / Math.max(img.width, img.height);

                    // 拡大させない（小さい画像はそのまま）
                    const scale = scaleSize < 1 ? scaleSize : 1;

                    canvas.width = img.width * scale;
                    canvas.height = img.height * scale;

                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);

                    // JPEG形式で画質0.7(70%)で圧縮してBase64化
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
                    resolve(dataUrl);
                };
                img.onerror = (error) => reject(error);
            };
            reader.onerror = (error) => reject(error);
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !content) return;

        setIsSubmitting(true);
        try {
            let imageUrl = '';

            if (imageFile) {
                // 画像サイズチェック (Firestore制限: 1MB以下推奨)
                if (imageFile.size > 5 * 1024 * 1024) { // 5MB制限 (念のため)
                    alert("The image is too large. Please use an image smaller than 5MB.");
                    setIsSubmitting(false);
                    return;
                }

                // 圧縮処理を実行
                try {
                    imageUrl = await compressImage(imageFile);
                } catch (error) {
                    console.error("Compression failed:", error);
                    alert("Failed to process image.");
                    setIsSubmitting(false);
                    return;
                }
            }

            await addDoc(collection(db, 'posts'), {
                title,
                content,
                createdAt: serverTimestamp(),
                authorId: user.uid,
                authorName: user.displayName,
                authorPhotoURL: user.photoURL,
                imageUrl: imageUrl || null,
                likeCount: 0
            });
            router.push('/');
        } catch (error) {
            console.error("Error adding document: ", error);
            alert("Failed to post. Please try again.");
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="mb-8">
                <Link href="/" className="text-sm text-gray-500 hover:text-white transition-colors mb-4 inline-block">
                    ← Back to Dashboard
                </Link>
                <h1 className="text-3xl font-bold tracking-tight text-white">Create a New Post</h1>
                <p className="text-gray-400 mt-2">Share your ideas with the community.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                    <label htmlFor="title" className="block text-sm font-medium text-gray-300">
                        Title
                    </label>
                    <input
                        id="title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="What's on your mind?"
                        className="w-full bg-black border border-[#333] rounded-lg p-3 text-white placeholder-gray-600 focus:ring-1 focus:ring-white focus:border-white transition-all"
                        required
                    />
                </div>

                <div className="space-y-2">
                    <label htmlFor="content" className="block text-sm font-medium text-gray-300">
                        Content
                    </label>
                    <textarea
                        id="content"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Write your detailed thoughts here..."
                        className="w-full h-40 bg-black border border-[#333] rounded-lg p-3 text-white placeholder-gray-600 focus:ring-1 focus:ring-white focus:border-white transition-all resize-none"
                        required
                    />
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                        Image (Optional)
                    </label>

                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-[#333] rounded-lg p-8 text-center cursor-pointer hover:border-gray-500 hover:bg-[#111] transition-all group"
                    >
                        {previewUrl ? (
                            <div className="relative">
                                <img src={previewUrl} alt="Preview" className="max-h-64 mx-auto rounded-md object-contain" />
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-md">
                                    <span className="text-white font-medium">Click to change</span>
                                </div>
                            </div>
                        ) : (
                            <div className="text-gray-500 group-hover:text-gray-300">
                                <p className="mb-2 text-2xl">📷</p>
                                <p className="text-sm font-medium">Click to upload an image</p>
                                <p className="text-xs text-gray-600 mt-1">Supports JPG, PNG (Max 5MB)</p>
                            </div>
                        )}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="hidden"
                        />
                    </div>
                    {imageFile && (
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setImageFile(null);
                                    setPreviewUrl(null);
                                    if (fileInputRef.current) fileInputRef.current.value = '';
                                }}
                                className="text-xs text-red-500 hover:text-red-400"
                            >
                                Remove image
                            </button>
                        </div>
                    )}
                </div>

                <div className="pt-4 flex justify-end">
                    <button
                        type="submit"
                        className="bg-white text-black font-semibold py-2.5 px-6 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 focus:ring-offset-black disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <span className="flex items-center gap-2">
                                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                                Posting...
                            </span>
                        ) : 'Create Post'}
                    </button>
                </div>
            </form>
        </div>
    );
}
