"use client";
import React, { useState, useEffect } from 'react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user, isAdmin } = useAuth();

  useEffect(() => {
    if (user && isAdmin) router.replace('/dashboard');
  }, [user, isAdmin, router]);

  async function handleGoogle() {
    setError(null);
    setLoading(true);
    try {
      if (!auth) throw new Error('Auth not configured');
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      // AuthContext will redirect via effect
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Sign in failed';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brandAlt/80 via-background to-background" />
      <div className="w-full max-w-md space-y-6 bg-white/10 backdrop-blur-xl border border-white/15 p-8 rounded-xl shadow-brand-glow">
        <h1 className="text-2xl font-semibold text-center tracking-wide">Admin Console</h1>
        <p className="text-sm text-gray-300 text-center">Sign in with an authorized Google account</p>
        {error && <p className="text-sm text-red-400 text-center">{error}</p>}
        <button onClick={handleGoogle} disabled={loading} className="w-fit mx-auto px-5 flex items-center justify-center gap-2 bg-brandAlt text-brand font-medium py-3 rounded-md hover:shadow-brand-glow transition disabled:opacity-50 disabled:hover:shadow-none border border-white/10 hover:bg-white/10">
          {loading ? 'Signing in...' : 'Continue with Google'}
        </button>
        <p className="text-xs text-gray-400 text-center">Access limited to whitelisted emails.</p>
      </div>
    </div>
  );
}
