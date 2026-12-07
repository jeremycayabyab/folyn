'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Award,
  Briefcase,
  Eye,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  Link2,
  SlidersHorizontal,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const ACTIVE_NAV_ITEMS = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/profile', label: 'Profile', icon: UserRound },
  { href: '/dashboard/projects', label: 'Projects', icon: FolderGit2 },
  { href: '/dashboard/experiences', label: 'Experiences', icon: Briefcase },
  { href: '/dashboard/education', label: 'Education', icon: GraduationCap },
  { href: '/dashboard/certifications', label: 'Certifications', icon: Award },
  { href: '/dashboard/skills', label: 'Skills', icon: Sparkles },
  { href: '/dashboard/links', label: 'Social Links', icon: Link2 },
  { href: '/dashboard/settings', label: 'Settings', icon: SlidersHorizontal },
  { href: '/dashboard/preview', label: 'Preview', icon: Eye },
] as const;

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full shrink-0 md:w-56">
      <nav
        aria-label="Dashboard navigation"
        className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:block md:space-y-1 md:overflow-visible md:pb-0"
      >
        {ACTIVE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== '/dashboard' &&
              pathname.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
