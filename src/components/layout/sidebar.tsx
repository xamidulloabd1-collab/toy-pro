'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, LogOut } from 'lucide-react';
import { useAppStore, useDictionary } from '@/stores/app-store';
import { useAuthStore } from '@/stores/auth-store';
import { cn } from '@/lib/utils';
import { Logo, LogoMark } from '@/components/brand/logo';
import {
  OverviewIcon, EventCalendarIcon, GuestIcon, EnvelopeIcon,
  SeatingIcon, BudgetIcon, VendorIcon, TimelineIcon,
  ChecklistIcon, DocumentIcon, AnalyticsIcon, SettingsIcon,
} from '@/components/brand/icons';

type IconComponent = React.ComponentType<{ size?: number; className?: string }>;

const ICONS: Record<string, IconComponent> = {
  overview: OverviewIcon,
  events: EventCalendarIcon,
  guests: GuestIcon,
  invitations: EnvelopeIcon,
  seating: SeatingIcon,
  budget: BudgetIcon,
  vendors: VendorIcon,
  timeline: TimelineIcon,
  checklist: ChecklistIcon,
  documents: DocumentIcon,
  analytics: AnalyticsIcon,
  settings: SettingsIcon,
};

const HREFS: Record<string, string> = {
  overview: '/overview', events: '/events', guests: '/guests',
  invitations: '/invitations', seating: '/seating', budget: '/budget',
  vendors: '/vendors', timeline: '/timeline', checklist: '/checklist',
  documents: '/documents', analytics: '/analytics', settings: '/settings',
};

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useDictionary();
  const { sidebarOpen, toggleSidebar } = useAppStore();
  const { user, logout } = useAuthStore();

  const navKeys = Object.keys(HREFS);

  const handleLogout = () => {
    if (!confirm('Chiqishni tasdiqlaysizmi?')) return;
    logout();
    router.replace('/login');
  };

  return (
    <aside className={cn(
      'h-screen sticky top-0 flex flex-col border-r border-[#E5DFD3] bg-[#FFFEFC] transition-all duration-300',
      sidebarOpen ? 'w-64' : 'w-16'
    )}>
      <div className="flex items-center justify-between p-4 border-b border-[#E5DFD3]">
        {sidebarOpen ? (
          <Link href="/overview" className="flex items-center">
            <Logo size="sm" />
          </Link>
        ) : (
          <Link href="/overview" aria-label="To‘yPro">
            <LogoMark size={28} />
          </Link>
        )}
        <button onClick={toggleSidebar} className="p-1.5 rounded-md hover:bg-[#F7F4EE] text-[#352D29] btn-press" aria-label="Toggle sidebar">
          {sidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navKeys.map((key, idx) => {
          const Icon = ICONS[key] || OverviewIcon;
          const label = (t.nav as Record<string, string>)[key] || key;
          const active = pathname.startsWith(HREFS[key]);
          return (
            <Link
              key={key}
              href={HREFS[key]}
              style={{ animationDelay: `${idx * 20}ms` }}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200 animate-slide-up',
                active
                  ? 'bg-[#352D29] text-[#F7F4EE] shadow-sm'
                  : 'text-[#352D29] hover:bg-[#F7F4EE] hover:translate-x-0.5'
              )}
              title={label}
            >
              <Icon size={18} className="shrink-0" />
              {sidebarOpen && <span className="truncate">{label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#E5DFD3]">
        {sidebarOpen && user && (
          <div className="mb-2 px-3 py-2 rounded-md bg-[#F7F4EE]">
            <div className="text-xs text-[#B9AEA1]">Hisob</div>
            <div className="text-sm font-medium text-[#352D29] truncate">{user.fullName}</div>
            <div className="text-xs text-[#B9AEA1] truncate">{user.email}</div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={cn(
            'w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm text-[#C9A5A0] hover:bg-[#F7F4EE] transition-colors btn-press',
            !sidebarOpen && 'justify-center'
          )}
          title="Chiqish"
        >
          <LogOut size={16} />
          {sidebarOpen && <span>Chiqish</span>}
        </button>
      </div>
    </aside>
  );
}
