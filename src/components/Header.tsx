'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function Header() {
    const { user, login, logout, loading } = useAuth();

    return (
        <header className="fixed top-0 left-0 right-0 z-50 border-b border-[#333] bg-black/80 backdrop-blur-md">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-5xl">
                <Link href="/" className="text-lg font-bold tracking-tight hover:text-gray-300 transition-colors">
                    Firebase Board
                </Link>

                <div className="flex items-center gap-4">
                    {loading ? (
                        <div className="w-8 h-8 rounded-full bg-gray-800 animate-pulse" />
                    ) : (
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => user ? window.location.href = '/create' : login()}
                                className="hidden sm:block text-sm bg-white text-black px-4 py-2 rounded-md font-medium hover:bg-gray-200 transition-colors"
                            >
                                New Post
                            </button>

                            {user ? (
                                <div className="flex items-center gap-3 pl-4 border-l border-gray-800">
                                    {user.photoURL ? (
                                        <img
                                            src={user.photoURL}
                                            alt={user.displayName || 'User'}
                                            className="w-8 h-8 rounded-full border border-gray-700"
                                        />
                                    ) : (
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500" />
                                    )}
                                    <button
                                        onClick={logout}
                                        className="text-xs text-gray-400 hover:text-white transition-colors"
                                    >
                                        Log out
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={login}
                                    className="text-sm text-gray-400 hover:text-white transition-colors"
                                >
                                    Log in
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
