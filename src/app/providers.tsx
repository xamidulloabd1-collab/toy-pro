'use client';
import { useEffect } from 'react';
import { db } from '@/lib/database/db';

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    db.open().catch(console.error);
  }, []);
  return <>{children}</>;
}
