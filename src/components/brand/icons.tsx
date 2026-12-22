import { cn } from '@/lib/utils';

interface IconProps {
  size?: number;
  className?: string;
  strokeWidth?: number;
}

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

// Wedding rings icon
export function RingsIcon({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} className={cn(className)}>
      <circle cx="9" cy="14" r="5" />
      <circle cx="15" cy="14" r="5" />
      <path d="M9 9V7l2-2h2l2 2v2" />
    </svg>
  );
}

// Event calendar with heart
export function EventCalendarIcon({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} className={cn(className)}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
      <path d="M12 13.5c-1-1-2.5-1-2.5.5 0 1.5 2.5 3 2.5 3s2.5-1.5 2.5-3c0-1.5-1.5-1.5-2.5-.5z" />
    </svg>
  );
}

// Premium guest icon
export function GuestIcon({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} className={cn(className)}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
      <circle cx="19" cy="6" r="2" />
    </svg>
  );
}

// Elegant envelope
export function EnvelopeIcon({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} className={cn(className)}>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M3 8l9 6 9-6" />
      <path d="M12 14v0" />
    </svg>
  );
}

// Seating chart icon
export function SeatingIcon({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} className={cn(className)}>
      <circle cx="12" cy="12" r="4" />
      <circle cx="5" cy="6" r="2" />
      <circle cx="19" cy="6" r="2" />
      <circle cx="5" cy="18" r="2" />
      <circle cx="19" cy="18" r="2" />
      <circle cx="12" cy="3" r="2" />
      <circle cx="12" cy="21" r="2" />
    </svg>
  );
}

// Budget wallet with coin
export function BudgetIcon({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} className={cn(className)}>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M3 10h18" />
      <circle cx="17" cy="14" r="1.5" />
      <path d="M7 7V5a2 2 0 012-2h6" />
    </svg>
  );
}

// Vendor store
export function VendorIcon({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} className={cn(className)}>
      <path d="M4 10l1.5-5h13L20 10" />
      <path d="M4 10v10h16V10" />
      <path d="M9 20v-6h6v6" />
      <path d="M4 10c0 1.5 1.5 2.5 3 2.5s3-1 3-2.5c0 1.5 1.5 2.5 3 2.5s3-1 3-2.5c0 1.5 1.5 2.5 3 2.5" />
    </svg>
  );
}

// Timeline
export function TimelineIcon({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} className={cn(className)}>
      <path d="M4 6h16M4 12h10M4 18h14" />
      <circle cx="2" cy="6" r="1" fill="currentColor" />
      <circle cx="2" cy="12" r="1" fill="currentColor" />
      <circle cx="2" cy="18" r="1" fill="currentColor" />
    </svg>
  );
}

// Checklist with elegant check
export function ChecklistIcon({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} className={cn(className)}>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M7 9l2 2 4-4M7 15l2 2 4-4" />
    </svg>
  );
}

// Documents
export function DocumentIcon({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} className={cn(className)}>
      <path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" />
      <path d="M14 3v6h6M8 13h8M8 17h5" />
    </svg>
  );
}

// Analytics with chart
export function AnalyticsIcon({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} className={cn(className)}>
      <path d="M4 20V4M4 20h16" />
      <rect x="7" y="13" width="3" height="5" />
      <rect x="12" y="9" width="3" height="9" />
      <rect x="17" y="6" width="3" height="12" />
    </svg>
  );
}

// Settings gear
export function SettingsIcon({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} className={cn(className)}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />
    </svg>
  );
}

// Overview dashboard
export function OverviewIcon({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={strokeWidth} className={cn(className)}>
      <rect x="3" y="3" width="8" height="9" rx="1.5" />
      <rect x="13" y="3" width="8" height="5" rx="1.5" />
      <rect x="13" y="10" width="8" height="11" rx="1.5" />
      <rect x="3" y="14" width="8" height="7" rx="1.5" />
    </svg>
  );
}
