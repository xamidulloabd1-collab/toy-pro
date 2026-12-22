'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { db } from '@/lib/database/db';
import { hashPassword } from '@/lib/auth/auth';
import { uid } from '@/lib/utils';
import { seedDemoDataForUser } from '@/lib/database/seed';
import type { UserRecord } from '@/types/auth';

interface AuthState {
  user: Omit<UserRecord, 'passwordHash'> | null;
  hydrated: boolean;
  setUser: (user: Omit<UserRecord, 'passwordHash'> | null) => void;
  setHydrated: (h: boolean) => void;
  register: (data: { email: string; password: string; fullName: string; phone: string }) => Promise<{ ok: boolean; error?: string }>;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      hydrated: false,
      setUser: (user) => set({ user }),
      setHydrated: (hydrated) => set({ hydrated }),
      register: async ({ email, password, fullName, phone }) => {
        const normalizedEmail = email.trim().toLowerCase();
        const existing = await db.users.where('email').equals(normalizedEmail).first();
        if (existing) return { ok: false, error: 'Bu email allaqachon ro‘yxatdan o‘tgan' };

        const passwordHash = await hashPassword(password);
        const user: UserRecord = {
          id: uid('usr'),
          email: normalizedEmail,
          passwordHash,
          fullName: fullName.trim(),
          phone: phone.trim(),
          createdAt: new Date().toISOString(),
        };
        await db.users.add(user);
        // Foydalanuvchi uchun demo ma'lumotlar
        try {
          await seedDemoDataForUser(user.id, user.fullName);
        } catch (e) {
          console.error('Seed error:', e);
        }
        const { passwordHash: _, ...safe } = user;
        set({ user: safe });
        return { ok: true };
      },
      login: async (email, password) => {
        const normalizedEmail = email.trim().toLowerCase();
        const user = await db.users.where('email').equals(normalizedEmail).first();
        if (!user) return { ok: false, error: 'Foydalanuvchi topilmadi' };
        const hash = await hashPassword(password);
        if (hash !== user.passwordHash) return { ok: false, error: 'Parol xato' };
        const { passwordHash: _, ...safe } = user;
        set({ user: safe });
        return { ok: true };
      },
      logout: () => set({ user: null }),
    }),
    {
      name: 'toyypro_auth',
      partialize: (s) => ({ user: s.user }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
