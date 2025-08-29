"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

interface Props { children: React.ReactNode; }

export const Protected: React.FC<Props> = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!loading) {
      if (!user) router.replace('/login');
      else if (!isAdmin) router.replace('/unauthorized');
    }
  }, [user, isAdmin, loading, router]);

  if (loading) return <div className="p-6">Loading...</div>;
  if (!user || !isAdmin) return null;
  return <>{children}</>;
};
