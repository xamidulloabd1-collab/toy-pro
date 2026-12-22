import { Logo } from '@/components/brand/logo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F7F4EE] via-[#F7F4EE] to-[#D8C29A]/30 p-6">
      <div className="w-full max-w-6xl">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div className="hidden md:block animate-slide-up">
            <div className="p-10">
              <div className="mb-8">
                <Logo size="lg" showTagline />
              </div>
              <div className="text-xs uppercase tracking-[0.3em] text-[#A88B58] mb-4">
                Wedding & Event Studio
              </div>
              <h1 className="text-6xl font-serif text-[#352D29] leading-tight mb-6">
                Har bir<br />
                unutilmas kun<br />
                <span className="gradient-gold">mukammal reja</span><br />
                bilan.
              </h1>
              <p className="text-[#352D29]/70 leading-relaxed max-w-md">
                To‘yPro — O‘zbekistondagi zamonaviy to‘y va tadbir tashkilotchilari uchun mukammal rejalashtirish platformasi. Mehmonlar, budjet, o‘tirish rejasi va ko‘plab boshqa imkoniyatlar bir joyda.
              </p>
              <div className="mt-8 flex gap-6">
                <Stat num="12+" label="Modullar" />
                <Stat num="3" label="Tillar" />
                <Stat num="100%" label="Lokal" />
              </div>
            </div>
          </div>
          <div>{children}</div>
        </div>
      </div>
    </div>
  );
}

function Stat({ num, label }: { num: string; label: string }) {
  return (
    <div>
      <div className="text-3xl font-serif text-[#A88B58]">{num}</div>
      <div className="text-xs uppercase tracking-wider text-[#B9AEA1] mt-1">{label}</div>
    </div>
  );
}
