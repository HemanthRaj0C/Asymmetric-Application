"use client";
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Protected } from '../../components/Protected';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';

interface MemberApplication {
  id: string;
  name?: string;
  mailId?: string;
  contactNumber?: string;
  department?: string;
  year?: string;
  track?: string;
  description?: string;
  remark?: string;
  checked?: boolean;
  eligibility?: 'eligible' | 'not_eligible';
  // Allow arbitrary additional fields from Firestore while keeping type safety minimal
  [key: string]: unknown;
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<MemberApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());
  const { signOutUser } = useAuth();

  useEffect(() => {
    async function load() {
      if (!db) { setLoading(false); return; }
      try {
        const snap = await getDocs(collection(db, 'member_applications'));
        const data: MemberApplication[] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setApplications(data);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const updateField = useCallback(async (id: string, field: string, value: unknown) => {
    if (!db) return;
    setSavingIds(prev => new Set(prev).add(id));
    try {
        await updateDoc(doc(db!, 'member_applications', id), { [field]: value });
      setApplications(prev => prev.map(a => a.id === id ? { ...a, [field]: value } : a));
    } finally {
      setSavingIds(prev => { const n = new Set(prev); n.delete(id); return n; });
    }
  }, []);

  // Track timers & last saved values across renders
  const remarkTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const lastSavedRemark = useRef<Record<string, string>>({});

  function scheduleSave(id: string, value: string, delay = 0) {
    if (remarkTimers.current[id]) clearTimeout(remarkTimers.current[id]);
    remarkTimers.current[id] = setTimeout(() => {
      // Prevent duplicate writes if unchanged
      if (lastSavedRemark.current[id] === value) return;
      updateField(id, 'remark', value);
      lastSavedRemark.current[id] = value;
    }, delay);
  }

  function handleRemarkChange(id: string, value: string) {
    setApplications(prev => prev.map(a => a.id === id ? { ...a, remark: value } : a));
    // Determine if the last typed character is a word boundary
    const lastChar = value.slice(-1);
    const isBoundary = /[\s\n\.\!\?;:,]/.test(lastChar);
    if (isBoundary) {
      scheduleSave(id, value, 150); // quick save after boundary
    } else {
      // Debounce longer when user still typing a word
      scheduleSave(id, value, 1200);
    }
  }

  function handleRemarkBlur(id: string) {
    const app = applications.find(a => a.id === id);
    if (!app) return;
    const val = (app.remark || '').toString();
    scheduleSave(id, val, 0);
  }

  return (
    <Protected>
      <div className="min-h-screen p-6 md:p-10">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight bg-gradient-to-bl from-brand to-cyan-300 bg-clip-text text-transparent">Member Applications</h1>
            <p className="text-xs text-gray-400 mt-1">Review and annotate incoming submissions</p>
          </div>
          <button onClick={signOutUser} className="self-start px-4 py-2 rounded-md bg-brandAlt text-brand text-sm font-medium hover:shadow-brand-glow transition border border-white/10 hover:bg-white/10">Sign out</button>
        </header>
        {loading ? (
          <p className="text-sm text-gray-400">Loading...</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-white/5 backdrop-blur-md shadow-brand-glow">
            <table className="min-w-full text-xs md:text-sm">
              <thead className="text-left bg-white/10">
                <tr className="text-[11px] uppercase tracking-wide text-gray-400">
                  <th className="p-3 font-medium">Name</th>
                  <th className="p-3 font-medium">Email</th>
                  <th className="p-3 font-medium">Contact</th>
                  <th className="p-3 font-medium">Dept</th>
                  <th className="p-3 font-medium">Year</th>
                  <th className="p-3 font-medium">Track</th>
                  <th className="p-3 font-medium">Eligibility</th>
                  <th className="p-3 font-medium">Remark</th>
                  <th className="p-3 font-medium">Checked</th>
                </tr>
              </thead>
              <tbody>
                {applications.map(app => (
                  <tr key={app.id} className="border-t border-white/5 hover:bg-white/5 transition">
                    <td className="p-3 font-medium">
                      <a href={`/applications/${app.id}`} className="text-brand hover:underline">{app.name || '-'}</a>
                    </td>
                    <td className="p-3">{app.mailId as string || '-'}</td>
                    <td className="p-3">{app.contactNumber as string || '-'}</td>
                    <td className="p-3">{app.department as string || '-'}</td>
                    <td className="p-3">{app.year as string || '-'}</td>
                    <td className="p-3">{app.track as string || '-'}</td>
                    <td className="p-3">
                      <select
                        className="border border-white/10 bg-white/5 rounded px-2 py-1 text-[11px] focus:outline-none focus:ring-1 focus:ring-brand"
                        value={app.eligibility || ''}
                        onChange={e => updateField(app.id, 'eligibility', e.target.value as 'eligible' | 'not_eligible')}
                      >
                        <option value="" className='text-black'>--</option>
                        <option value="eligible" className='text-black'>Eligible</option>
                        <option value="not_eligible" className='text-black'>Not Eligible</option>
                      </select>
                    </td>
                    <td className="p-3 align-top">
                      <div className="space-y-1 relative">
                        <textarea
                          value={app.remark || ''}
                          onChange={e => handleRemarkChange(app.id, e.target.value)}
                          onBlur={() => handleRemarkBlur(app.id)}
                          className="w-40 md:w-56 border border-white/10 bg-white/5 rounded px-2 py-1 h-20 resize-none focus:outline-none focus:ring-1 focus:ring-brand/60 pr-12"
                          placeholder="Add remark"
                        />
                        {savingIds.has(app.id) && (
                          <span className="absolute bottom-1 right-2 text-[10px] text-gray-400 bg-black/30 px-2 py-0.5 rounded-full">Saving</span>
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      <input
                        type="checkbox"
                        className="accent-brand"
                        checked={!!app.checked}
                        onChange={e => updateField(app.id, 'checked', e.target.checked)}
                      />
                    </td>
                  </tr>
                ))}
                {applications.length === 0 && (
                  <tr>
                    <td className="p-6 text-center text-gray-500" colSpan={9}>No applications found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Protected>
  );
}
