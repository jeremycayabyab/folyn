'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';

export interface SplitNavItem {
  id: string;
  number: string;
  label: string;
}

interface SplitSectionNavProps {
  items: readonly SplitNavItem[];
  variant: 'desktop' | 'mobile';
  displayName?: string;
}

const SCROLL_OFFSET_PX = 140;
const CLICK_LOCK_MS = 800;

export function SplitSectionNav({
  items,
  variant,
  displayName,
}: SplitSectionNavProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? '');
  const isClickScrollingRef = useRef<boolean>(false);
  const clickLockTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (items.length === 0) return;

    let rafId: number | null = null;

    const updateActiveFromScroll = () => {
      rafId = null;

      if (isClickScrollingRef.current) {
        return;
      }

      const scrollBottom = window.innerHeight + window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight - scrollBottom <= 24) {
        const lastItem = items[items.length - 1];
        if (lastItem) {
          setActiveId(lastItem.id);
          return;
        }
      }

      let currentId = items[0]?.id ?? '';
      for (const item of items) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= SCROLL_OFFSET_PX) {
          currentId = item.id;
        } else {
          break;
        }
      }

      setActiveId(currentId);
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateActiveFromScroll);
    };

    const handleHashChange = () => {
      const hashId = window.location.hash.replace(/^#/, '');
      if (hashId && items.some((item) => item.id === hashId)) {
        setActiveId(hashId);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('hashchange', handleHashChange);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      if (clickLockTimerRef.current !== null) {
        window.clearTimeout(clickLockTimerRef.current);
      }
    };
  }, [items]);

  const handleSelect = (
    event: MouseEvent<HTMLAnchorElement>,
    targetId: string,
  ) => {
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;

    event.preventDefault();
    isClickScrollingRef.current = true;
    if (clickLockTimerRef.current !== null) {
      window.clearTimeout(clickLockTimerRef.current);
    }
    clickLockTimerRef.current = window.setTimeout(() => {
      isClickScrollingRef.current = false;
      clickLockTimerRef.current = null;
    }, CLICK_LOCK_MS);

    setActiveId(targetId);
    targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.history.replaceState(null, '', `#${targetId}`);
  };

  if (items.length === 0) return null;

  if (variant === 'desktop') {
    return (
      <nav aria-label="Portfolio sections" className="hidden lg:block">
        <ul className="space-y-1">
          {items.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => handleSelect(e, item.id)}
                  className="group flex items-center justify-between gap-4 rounded-md py-1.5 text-xs font-medium tracking-widest uppercase transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={
                        isActive
                          ? 'font-mono text-foreground'
                          : 'font-mono text-muted-foreground/70 group-hover:text-foreground'
                      }
                    >
                      {item.number}
                    </span>
                    <span
                      className={
                        isActive
                          ? 'font-semibold text-foreground'
                          : 'text-muted-foreground group-hover:text-foreground'
                      }
                    >
                      {item.label}
                    </span>
                  </span>

                  <span
                    className="h-1.5 rounded-full transition-all duration-200"
                    style={
                      isActive
                        ? {
                            width: '2.5rem',
                            backgroundColor: 'var(--portfolio-accent)',
                          }
                        : {
                            width: '0px',
                            backgroundColor: 'transparent',
                          }
                    }
                  />
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Portfolio sections"
      className="sticky top-0 z-20 -mx-4 border-y bg-background/90 px-4 py-2.5 backdrop-blur-md sm:-mx-6 sm:px-6 lg:hidden"
    >
      <div className="flex items-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {displayName ? (
          <a
            href="#top"
            className="mr-1 shrink-0 text-xs font-semibold tracking-tight text-foreground"
          >
            {displayName}
          </a>
        ) : null}

        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => handleSelect(e, item.id)}
              className={
                isActive
                  ? 'shrink-0 rounded-full px-3 py-1.5 text-xs font-medium text-white shadow-xs transition-colors'
                  : 'shrink-0 rounded-full border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground'
              }
              style={
                isActive
                  ? { backgroundColor: 'var(--portfolio-accent)' }
                  : undefined
              }
            >
              <span className="mr-1.5 font-mono opacity-80">{item.number}</span>
              {item.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
