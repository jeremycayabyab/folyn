'use client';

import { useEffect, useRef } from 'react';
import type { AnalyticsEventType } from '@/db/schema';

interface PortfolioAnalyticsTrackerProps {
  username: string;
  children: React.ReactNode;
}

type ClickEventType = Exclude<AnalyticsEventType, 'page_view'>;

interface ClientBeaconPayload {
  username: string;
  eventType: AnalyticsEventType;
  targetId?: string | null;
  targetUrl?: string | null;
  referrer?: string | null;
}

function sendAnalyticsBeacon(payload: ClientBeaconPayload): void {
  const body = JSON.stringify(payload);

  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    const blob = new Blob([body], { type: 'application/json' });
    const queued = navigator.sendBeacon('/api/analytics', blob);
    if (queued) {
      return;
    }
  }

  void fetch('/api/analytics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => undefined);
}

function isClickEventType(value: string | null): value is ClickEventType {
  return (
    value === 'project_click' ||
    value === 'social_click' ||
    value === 'resume_click'
  );
}

export function PortfolioAnalyticsTracker({
  username,
  children,
}: PortfolioAnalyticsTrackerProps) {
  const hasTrackedViewRef = useRef(false);

  useEffect(() => {
    if (hasTrackedViewRef.current) {
      return;
    }
    hasTrackedViewRef.current = true;

    sendAnalyticsBeacon({
      username,
      eventType: 'page_view',
      referrer: typeof document !== 'undefined' ? document.referrer || null : null,
    });
  }, [username]);

  function handleClickCapture(event: React.MouseEvent<HTMLDivElement>): void {
    const target = event.target as Element | null;
    const anchor = target?.closest('a[data-analytics-event]');
    if (!anchor) {
      return;
    }

    const eventType = anchor.getAttribute('data-analytics-event');
    if (!isClickEventType(eventType)) {
      return;
    }

    sendAnalyticsBeacon({
      username,
      eventType,
      targetId: anchor.getAttribute('data-analytics-target-id') || null,
      targetUrl: anchor.getAttribute('href') || null,
      referrer: typeof document !== 'undefined' ? document.referrer || null : null,
    });
  }

  return <div onClickCapture={handleClickCapture}>{children}</div>;
}
