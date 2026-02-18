'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Comment } from '@/types/comment';

interface CommentListProps {
    postId: string;
}

export default function CommentList({ postId }: CommentListProps) {
    const [comments, setComments] = useState<Comment[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const q = query(
            collection(db, 'posts', postId, 'comments'),
            orderBy('createdAt', 'asc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const commentsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate(),
            })) as Comment[];
            setComments(commentsData);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [postId]);

    if (loading) {
        return (
            <div className="flex justify-center items-center py-8 opacity-50">
                <div className="w-5 h-5 rounded-full border-t-2 border-white animate-spin" />
            </div>
        );
    }

    if (comments.length === 0) {
        return (
            <div className="text-center py-10 opacity-60">
                <p className="text-sm">No comments yet.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {comments.map((comment) => (
                <div key={comment.id} className="flex gap-4 group">
                    <div className="flex-shrink-0 pt-1">
                        {comment.authorPhotoURL ? (
                            <img
                                src={comment.authorPhotoURL}
                                alt=""
                                className="w-8 h-8 rounded-full border border-gray-800"
                            />
                        ) : (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-800" />
                        )}
                    </div>

                    <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-gray-200">{comment.authorName}</span>
                            <span className="text-xs text-gray-500">{comment.createdAt?.toLocaleDateString()}</span>
                        </div>

                        <div className="bg-[#111] border border-[#222] rounded-md p-3 text-sm text-gray-300 leading-relaxed whitespace-pre-wrap group-hover:border-[#333] transition-colors">
                            {comment.text}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
