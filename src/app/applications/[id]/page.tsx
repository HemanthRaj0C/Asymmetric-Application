"use client";
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Protected } from '../../../components/Protected';
import { db } from '../../../lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import Link from 'next/link';

interface ApplicationDoc {
  id: string;
  name?: string;
  mailId?: string;
  contactNumber?: string;
  department?: string;
  year?: string;
  track?: string;
  description?: string;
  github?: string | null;
  linkedIn?: string | null;
  resumeUrl?: string | null;
  createdAt?: any; // Firestore Timestamp
  remark?: string;
  checked?: boolean;
  eligibility?: 'eligible' | 'not_eligible';
}

export default function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [app, setApp] = useState<ApplicationDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      if (!db || !id) { setLoading(false); return; }
      const ref = doc(db, 'member_applications', id);
      const snap = await getDoc(ref);
      if (!snap.exists()) { setLoading(false); return; }
      setApp({ id: snap.id, ...(snap.data() as any) });
      setLoading(false);
    }
    load();
  }, [id]);

  const updateField = useCallback(async (field: string, value: any) => {
    if (!db || !id) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'member_applications', id), { [field]: value });
      setApp(prev => prev ? { ...prev, [field]: value } : prev);
    } finally {
      setSaving(false);
    }
  }, [id]);

  // Per-word remark saving logic
  const remarkTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSaved = useRef<string>('');

  const handleRemarkChange = (value: string) => {
    setApp(prev => prev ? { ...prev, remark: value } : prev);
    if (remarkTimer.current) clearTimeout(remarkTimer.current);
    const lastChar = value.slice(-1);
    const isBoundary = /[\s\n\.\!\?;:,]/.test(lastChar);
    const delay = isBoundary ? 200 : 1300;
    remarkTimer.current = setTimeout(() => {
      if (lastSaved.current !== value) {
        updateField('remark', value);
        lastSaved.current = value;
      }
    }, delay);
  };

  const handleRemarkBlur = () => {
    if (!app) return;
    const value = app.remark || '';
    if (remarkTimer.current) clearTimeout(remarkTimer.current);
    if (lastSaved.current !== value) {
      updateField('remark', value);
      lastSaved.current = value;
    }
  };

  if (loading) return <Protected><div className="p-6">Loading...</div></Protected>;
  if (!app) return <Protected><div className="p-6">Not found</div></Protected>;

  const created = app.createdAt?.toDate ? app.createdAt.toDate() : null;

  return (
    <Protected>
      <div className="min-h-screen p-6 md:p-10 space-y-8 relative overflow-y-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute w-[55vw] h-[55vw] -top-1/3 -left-1/4 rounded-full blur-3xl opacity-30 bg-brand" />
          <div className="absolute w-[45vw] h-[45vw] top-1/2 left-2/3 -translate-x-1/2 rounded-full blur-3xl opacity-20 bg-cyan-300" />
        </div>
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-semibold tracking-tight bg-gradient-to-bl from-brand to-cyan-300 bg-clip-text text-transparent">Application Detail</h1>
          <Link href="/applications" className="text-sm text-brand hover:underline border border-white/10 hover:bg-white-10 p-3 rounded-xl">Back</Link>
        </div>
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <GlassSection title="Basic Info">
              <Detail label="Name" value={app.name} />
              <Detail label="Email" value={app.mailId} />
              <Detail label="Contact" value={app.contactNumber} />
              <Detail label="Department" value={app.department} />
              <Detail label="Year" value={app.year} />
              <Detail label="Track" value={app.track} />
              {created && <Detail label="Submitted" value={created.toLocaleString()} />}
            </GlassSection>
            <GlassSection title="Links">
              <Detail label="GitHub" value={app.github ?? undefined} link />
              <Detail label="LinkedIn" value={app.linkedIn ?? undefined} link />
              <Detail label="Resume" value={app.resumeUrl ?? undefined} link />
            </GlassSection>
            <GlassSection title="Description">
              <p className="text-sm whitespace-pre-wrap leading-relaxed text-gray-200">{app.description || '-'}</p>
            </GlassSection>
          </div>
          <div className="space-y-6">
            <GlassSection title="Admin Fields">
              <div className="grid gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-400">Eligibility</label>
                  <select
                    className="border border-white/10 bg-white/5 rounded px-2 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand"
                    value={app.eligibility || ''}
                    onChange={e => updateField('eligibility', e.target.value || null)}
                  >
                    <option value="" className='text-black'>--</option>
                    <option value="eligible" className='text-black'>Eligible</option>
                    <option value="not_eligible" className='text-black'>Not Eligible</option>
                  </select>
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-xs font-medium text-gray-400">Checked</label>
                  <input
                    type="checkbox"
                    className="accent-brand"
                    checked={!!app.checked}
                    onChange={e => updateField('checked', e.target.checked)}
                  />
                </div>
                <div className="space-y-1 relative">
                  <label className="text-xs font-medium text-gray-400">Remark</label>
                  <textarea
                    className="w-full border border-white/10 bg-white/5 rounded px-3 py-2 text-sm h-32 resize-none focus:outline-none focus:ring-1 focus:ring-brand/60 pr-14"
                    value={app.remark || ''}
                    onChange={e => handleRemarkChange(e.target.value)}
                    onBlur={handleRemarkBlur}
                  />
                  {saving && <span className="absolute bottom-2 right-3 text-[10px] text-gray-400 bg-black/30 px-2 py-0.5 rounded-full">Saving</span>}
                </div>
              </div>
            </GlassSection>
          </div>
        </div>
      </div>
    </Protected>
  );
}

const GlassSection: React.FC<{ title: string; children: React.ReactNode; }> = ({ title, children }) => (
  <section className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-md p-6 space-y-4 shadow-brand-glow">
    <h2 className="text-xs font-semibold tracking-wide text-gray-400 uppercase">{title}</h2>
    <div className="grid gap-2 text-sm">{children}</div>
  </section>
);

const Detail: React.FC<{ label: string; value?: string | null; link?: boolean; }> = ({ label, value, link }) => (
  <div className="flex flex-col md:flex-row md:items-center md:gap-3">
    <span className="w-32 text-[11px] uppercase tracking-wide text-gray-500">{label}</span>
    {value ? (
      link ? <a href={value} target="_blank" rel="noreferrer" className="text-brand hover:underline break-all">{value}</a>
           : <span className="break-all text-gray-200">{value}</span>
    ) : <span className="text-gray-600">-</span>}
  </div>
);
