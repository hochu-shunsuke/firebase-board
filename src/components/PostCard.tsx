'use client';

import Link from 'next/link';
import { Post } from '@/types/post';
import { doc, runTransaction, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useState } from 'react';

interface PostCardProps {
    post: Post;
}

export default function PostCard({ post }: PostCardProps) {
    const { user, login } = useAuth();
    const [hasLiked, setHasLiked] = useState(false);

    useEffect(() => {
        if (!user) return;
        const checkLikeStatus = async () => {
            const likeRef = doc(db, 'posts', post.id, 'likes', user.uid);
            const likeSnap = await getDoc(likeRef);
            setHasLiked(likeSnap.exists());
        };
        checkLikeStatus();
    }, [user, post.id]);

    const handleLike = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation(); // リンク遷移防止
        if (!user) {
            login();
            return;
        }

        const postRef = doc(db, 'posts', post.id);
        const likeRef = doc(db, 'posts', post.id, 'likes', user.uid);

        try {
            await runTransaction(db, async (transaction) => {
                const likeDoc = await transaction.get(likeRef);
                if (likeDoc.exists()) {
                    transaction.delete(likeRef);
                    transaction.update(postRef, {
                        likeCount: (post.likeCount || 0) > 0 ? (post.likeCount || 1) - 1 : 0
                    });
                    setHasLiked(false);
                } else {
                    transaction.set(likeRef, { userId: user.uid });
                    transaction.update(postRef, {
                        likeCount: (post.likeCount || 0) + 1
                    });
                    setHasLiked(true);
                }
            });
        } catch (error) {
            console.error("Transaction failed: ", error);
        }
    };

    return (
        <Link
            href={`/post?id=${post.id}`}
            className="group block border border-[#333] rounded-lg p-5 hover:border-gray-500 transition-all duration-200 bg-[#0a0a0a] hover:bg-[#111] relative overflow-hidden"
        >
            <div className="flex flex-col h-full justify-between">
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        {post.authorPhotoURL ? (
                            <img src={post.authorPhotoURL} alt="" className="w-6 h-6 rounded-full border border-gray-800" />
                        ) : (
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-gray-700 to-gray-900" />
                        )}
                        <span className="text-xs text-gray-500 font-medium truncate">{post.authorName || 'Anonymous'}</span>
                        <span className="text-xs text-gray-600 ml-auto">{post.createdAt?.toLocaleDateString()}</span>
                    </div>

                    <h2 className="text-lg font-bold text-gray-200 mb-2 group-hover:text-white line-clamp-2">
                        {post.title}
                    </h2>

                    <p className="text-sm text-gray-500 line-clamp-3 leading-relaxed mb-4">
                        {post.content}
                    </p>
                </div>

                {post.imageUrl && (
                    <div className="mb-4 rounded-md overflow-hidden bg-black/50 aspect-video relative border border-[#222]">
                        <img
                            src={post.imageUrl}
                            alt={post.title}
                            className="object-cover w-full h-full opacity-80 group-hover:opacity-100 transition-opacity"
                        />
                    </div>
                )}

                <div className="flex items-center justify-between text-xs text-gray-500 border-t border-[#222] pt-3 mt-auto">
                    <span className="flex items-center gap-1 group-hover:text-gray-400">
                        Read more →
                    </span>

                    <button
                        onClick={handleLike}
                        className={`flex items-center gap-1.5 px-2 py-1 rounded-full transition-colors z-10 hover:bg-white/10 ${hasLiked ? 'text-pink-500 bg-pink-500/10' : 'text-gray-500 hover:text-pink-400'}`}
                    >
                        {/* 手動SVGでハートを描画 (Lucide入れるのが面倒ならこれ) */}
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16" height="16"
                            viewBox="0 0 24 24"
                            fill={hasLiked ? "currentColor" : "none"}
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                        </svg>
                        <span className="font-semibold">{post.likeCount || 0}</span>
                    </button>
                </div>
            </div>
        </Link>
    );
}
