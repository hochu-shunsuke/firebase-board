'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Post } from '@/types/post';
import Link from 'next/link';
import CommentForm from '@/components/CommentForm';
import CommentList from '@/components/CommentList';

function PostContent() {
    const searchParams = useSearchParams();
    const id = searchParams.get('id');
    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }

        const fetchPost = async () => {
            try {
                const docRef = doc(db, 'posts', id);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    setPost({
                        id: docSnap.id,
                        ...docSnap.data(),
                        createdAt: docSnap.data().createdAt?.toDate(),
                    } as Post);
                } else {
                    console.error("No such document!");
                }
            } catch (error) {
                console.error("Error fetching post:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchPost();
    }, [id]);

    if (loading) {
        return (
            <div className="flex justify-center items-center py-20">
                <div className="w-8 h-8 rounded-full border-t-2 border-white animate-spin"></div>
            </div>
        );
    }

    if (!id || !post) {
        return (
            <div className="text-center py-20">
                <p className="text-xl text-gray-500 mb-4">Post not found.</p>
                <Link href="/" className="text-blue-500 hover:text-blue-400">
                    Back to Home
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto">
            <Link href="/" className="inline-flex items-center text-sm text-gray-500 hover:text-white mb-8 transition-colors">
                <span className="mr-2">←</span> Back to Discussions
            </Link>

            <article className="border border-[#333] rounded-lg p-8 bg-[#0a0a0a] mb-12">
                <header className="mb-8 pb-8 border-b border-[#222]">
                    <div className="flex items-center gap-4 mb-4">
                        {post.authorPhotoURL ? (
                            <img src={post.authorPhotoURL} alt="" className="w-10 h-10 rounded-full border border-gray-800" />
                        ) : (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-gray-800 to-gray-900" />
                        )}
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight leading-tight mb-1">
                                {post.title}
                            </h1>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                <span className="text-gray-400 font-medium">{post.authorName || 'Anonymous'}</span>
                                <span className="w-1 h-1 rounded-full bg-gray-700"></span>
                                <span>{post.createdAt?.toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="prose prose-invert max-w-none text-gray-300 leading-7 text-lg mb-8 whitespace-pre-wrap">
                    {post.content}
                </div>

                {post.imageUrl && (
                    <div className="my-8 rounded-lg overflow-hidden border border-[#222] bg-black">
                        <img
                            src={post.imageUrl}
                            alt={post.title}
                            className="w-full h-auto max-h-[600px] object-contain mx-auto"
                        />
                    </div>
                )}
            </article>

            <section className="space-y-8">
                <div className="flex items-center gap-3 text-lg font-semibold text-white border-b border-[#222] pb-4">
                    <span>Comments</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#222] text-xs text-gray-400 font-mono">
                        Discussion
                    </span>
                </div>

                <div className="bg-[#0a0a0a] border border-[#333] rounded-lg p-6">
                    <CommentList postId={id} />
                    <div className="mt-8 pt-8 border-t border-[#222]">
                        <h4 className="text-sm font-medium text-gray-400 mb-4">Join the discussion</h4>
                        <CommentForm postId={id} />
                    </div>
                </div>
            </section>
        </div>
    );
}

export default function PostDetail() {
    return (
        <Suspense fallback={<div className="text-center py-20 text-gray-500">Loading post...</div>}>
            <PostContent />
        </Suspense>
    );
}
