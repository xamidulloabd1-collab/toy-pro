import { cn } from '@/lib/utils';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'light';
  showTagline?: boolean;
  className?: string;
}

const SIZES = {
  sm: { svg: 24, text: 'text-lg' },
  md: { svg: 32, text: 'text-2xl' },
  lg: { svg: 48, text: 'text-4xl' },
  xl: { svg: 64, text: 'text-5xl' },
};

export function Logo({ size = 'md', variant = 'default', showTagline = false, className }: LogoProps) {
  const { svg, text } = SIZES[size];
  const isLight = variant === 'light';
  const textColor = isLight ? 'text-[#F7F4EE]' : 'text-[#352D29]';
  const accentColor = isLight ? 'text-[#D8C29A]' : 'text-[#A88B58]';

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <LogoSVG size={svg} />
      <div className="flex flex-col">
        <div className={cn('font-serif leading-none', text, textColor)}>
          To‘y<span className={accentColor}>Pro</span>
        </div>
        {showTagline && (
          <div className={cn(
            'text-[10px] uppercase tracking-widest mt-1',
            isLight ? 'text-[#B9AEA1]' : 'text-[#B9AEA1]'
          )}>
            Wedding Studio
          </div>
        )}
      </div>
    </div>
  );
}

export function LogoSVG({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={cn('shrink-0', className)}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="logo-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D8C29A" />
          <stop offset="50%" stopColor="#A88B58" />
          <stop offset="100%" stopColor="#8B7045" />
        </linearGradient>
        <linearGradient id="logo-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#352D29" />
          <stop offset="100%" stopColor="#292725" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#logo-bg)" />
      <rect x="4" y="4" width="56" height="56" rx="11" fill="none" stroke="url(#logo-gold)" strokeWidth="1.5" opacity="0.6" />
      <path
        d="M20 22h24v3.5h-3v3.5h-6.5v3h6.5V35h-6.5v3.5h-3V35H25v-3h6.5v-3H25v-3.5h-3V22z"
        fill="url(#logo-gold)"
      />
      <circle cx="32" cy="46" r="2.5" fill="url(#logo-gold)" />
      <path
        d="M32 42.5c0 0 1.8-2.5 3.5-2.5M32 42.5c0 0-1.8-2.5-3.5-2.5"
        stroke="url(#logo-gold)"
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return <LogoSVG size={size} className={className} />;
}
