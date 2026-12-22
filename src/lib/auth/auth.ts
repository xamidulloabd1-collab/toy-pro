// Parolni SHA-256 bilan hash qilish (frontend demo uchun)
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + '::toyypro_salt_v1');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validatePassword(pw: string): { ok: boolean; message?: string } {
  if (!pw || pw.length < 6) {
    return { ok: false, message: 'Parol kamida 6 belgi bo‘lishi kerak' };
  }
  return { ok: true };
}
