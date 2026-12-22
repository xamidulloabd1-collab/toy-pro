'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Mail, Lock, User, Phone, ArrowRight, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/stores/auth-store';
import { validateEmail, validatePassword } from '@/lib/auth/auth';
import { Logo } from '@/components/brand/logo';

interface Props { mode: 'login' | 'register'; }

export function AuthForm({ mode }: Props) {
  const router = useRouter();
  const { register, login } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', fullName: '', phone: '' });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(form.email)) { toast.error('Email formati xato'); return; }
    const pwCheck = validatePassword(form.password);
    if (!pwCheck.ok) { toast.error(pwCheck.message || 'Parol xato'); return; }
    if (mode === 'register' && !form.fullName.trim()) { toast.error('Ism kiritilishi shart'); return; }

    setLoading(true);
    try {
      const result = mode === 'register' ? await register(form) : await login(form.email, form.password);
      if (result.ok) {
        toast.success(mode === 'register' ? 'Ro‘yxatdan o‘tdingiz!' : 'Xush kelibsiz!');
        router.push('/overview');
      } else {
        toast.error(result.error || 'Xato');
      }
    } catch (err) {
      console.error(err);
      toast.error('Kutilmagan xato');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto animate-slide-up">
      <div className="text-center mb-8">
        <Link href="/" className="inline-block">
          <Logo size="xl" showTagline />
        </Link>
        <p className="text-sm text-[#B9AEA1] mt-4">
          Har bir unutilmas kun — mukammal reja bilan
        </p>
      </div>

      <div className="bg-[#FFFEFC] rounded-2xl border border-[#E5DFD3] p-8 shadow-sm">
        <h2 className="text-2xl font-serif text-[#352D29] mb-1">
          {mode === 'login' ? 'Kirish' : 'Ro‘yxatdan o‘tish'}
        </h2>
        <p className="text-sm text-[#B9AEA1] mb-6">
          {mode === 'login' ? 'Hisobingizga kiring' : 'Yangi hisob yarating'}
        </p>

        <form onSubmit={submit} className="space-y-4">
          {mode === 'register' && (
            <Field icon={<User size={16} />} label="Ism Familiya">
              <input type="text" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} placeholder="Aziz Karimov" className="input" autoComplete="name" />
            </Field>
          )}
          {mode === 'register' && (
            <Field icon={<Phone size={16} />} label="Telefon">
              <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+998 90 123 45 67" className="input" autoComplete="tel" />
            </Field>
          )}
          <Field icon={<Mail size={16} />} label="Email">
            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="siz@misol.uz" className="input" autoComplete="email" required />
          </Field>
          <Field icon={<Lock size={16} />} label="Parol">
            <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Kamida 6 belgi" className="input" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} required />
          </Field>

          <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#352D29] text-[#F7F4EE] rounded-lg text-sm font-medium hover:bg-[#292725] disabled:opacity-50 btn-press transition-all">
            {loading ? (<><Loader2 size={16} className="animate-spin" /> Yuklanmoqda...</>) : (<>{mode === 'login' ? 'Kirish' : 'Ro‘yxatdan o‘tish'}<ArrowRight size={16} /></>)}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-[#B9AEA1]">
          {mode === 'login' ? (
            <>Hisobingiz yo‘qmi? <Link href="/register" className="text-[#A88B58] hover:underline font-medium">Ro‘yxatdan o‘ting</Link></>
          ) : (
            <>Hisobingiz bormi? <Link href="/login" className="text-[#A88B58] hover:underline font-medium">Kirish</Link></>
          )}
        </div>
      </div>

      <style jsx global>{`
        .input { width: 100%; padding: 10px 12px; border: 1px solid #E5DFD3; border-radius: 8px; font-size: 14px; background: #FFFEFC; transition: all 0.2s ease; }
        .input:focus { outline: none; border-color: #A88B58; box-shadow: 0 0 0 3px rgba(168, 139, 88, 0.15); }
      `}</style>
    </div>
  );
}

function Field({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#B9AEA1] mb-1.5">
        {icon}{label}
      </span>
      {children}
    </label>
  );
}
