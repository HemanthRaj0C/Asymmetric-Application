"use client";
import React from 'react';
import { Protected } from '../../components/Protected';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';

export default function DashboardPage() {
  const { signOutUser, user } = useAuth();
  return (
    <Protected>
      <div className="min-h-screen p-8 space-y-10 relative">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight bg-gradient-to-bl from-brand to-cyan-300 bg-clip-text text-transparent">Admin Dashboard</h1>
            <p className="text-sm text-gray-400 mt-1">Manage member applications & review statuses</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs px-2 py-1 rounded bg-white/10 border border-white/10 text-gray-300">{user?.email}</span>
            <button onClick={signOutUser} className="text-sm px-4 py-2 rounded-md bg-brandAlt text-brand font-medium hover:shadow-brand-glow transition border border-white/10 hover:bg-white/10">Sign out</button>
          </div>
        </header>
        <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Link href="/applications" className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/5 backdrop-blur-md p-6 flex flex-col gap-4 hover:border-brand/40 transition">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-br from-brand/10 to-cyan-300/10 transition" />
            <h2 className="text-lg font-semibold flex items-center gap-2">Applications <span className="text-xs px-2 py-0.5 rounded bg-brand/20 text-brand border border-red-400">Live</span></h2>
            <p className="text-sm text-gray-400">Browse, review, and annotate member submissions.</p>
            <span className="mt-auto text-brand text-sm font-medium group-hover:underline">Click to Open</span>
          </Link>
          <div className="rounded-xl border border-dashed border-white/10 p-6 text-gray-500 text-sm flex flex-col items-start justify-center gap-2">
            <p>More admin modules coming soon.</p>
            <p className="text-xs text-gray-600">(Eligibility analytics, export, batching)</p>
          </div>
        </section>
      </div>
    </Protected>
  );
}
