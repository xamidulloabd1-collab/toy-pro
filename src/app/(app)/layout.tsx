'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';
import { useAuthStore } from '@/stores/auth-store';
import { Logo } from '@/components/brand/logo';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, hydrated } = useAuthStore();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (hydrated) {
      if (!user) router.replace('/login');
      else setChecked(true);
    }
  }, [hydrated, user, router]);

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F4EE]">
        <div className="text-center">
          <div className="animate-float">
            <Logo size="xl" showTagline />
          </div>
          <div className="text-sm text-[#B9AEA1] mt-6">Yuklanmoqda...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F7F4EE]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 p-6 overflow-x-hidden animate-fade-in">{children}</main>
      </div>
    </div>
  );
}
