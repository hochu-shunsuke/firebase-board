'use client';

import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';

interface CommentFormProps {
    postId: string;
}

export default function CommentForm({ postId }: CommentFormProps) {
    const { user, login } = useAuth();
    const [newComment, setNewComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!user) {
        return (
            <div className="bg-[#111] border border-[#333] rounded-lg p-8 text-center">
                <p className="text-gray-400 mb-4">Log in to join the discussion.</p>
                <button
                    onClick={login}
                    className="bg-white text-black text-sm font-semibold px-6 py-2 rounded-full hover:bg-gray-200 transition-all"
                >
                    Log in
                </button>
            </div>
        );
    }

    const handleCommentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedComment = newComment.trim();
        if (!trimmedComment) return;

        setIsSubmitting(true);
        try {
            await addDoc(collection(db, 'posts', postId, 'comments'), {
                text: trimmedComment,
                createdAt: serverTimestamp(),
                authorId: user.uid,
                authorName: user.displayName,
                authorPhotoURL: user.photoURL,
            });
            setNewComment('');
        } catch (error) {
            console.error("Error adding comment: ", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleCommentSubmit} className="space-y-4">
            <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="What are your thoughts?"
                className="w-full bg-[#111] border border-[#333] rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-white transition-all h-32 resize-none text-sm"
                required
            />
            <div className="flex justify-end pt-2">
                <button
                    type="submit"
                    className="bg-white text-black text-sm font-semibold px-6 py-2 rounded-full hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
                    disabled={!newComment.trim() || isSubmitting}
                >
                    {isSubmitting ? 'Posting...' : 'Post Comment'}
                </button>
            </div>
        </form>
    );
}
