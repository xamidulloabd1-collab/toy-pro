'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';
import { Logo } from '@/components/brand/logo';

export default function Home() {
  const router = useRouter();
  const { user, hydrated } = useAuthStore();

  useEffect(() => {
    if (hydrated) router.replace(user ? '/overview' : '/login');
  }, [hydrated, user, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F4EE]">
      <div className="animate-float">
        <Logo size="xl" showTagline />
      </div>
    </div>
  );
}
