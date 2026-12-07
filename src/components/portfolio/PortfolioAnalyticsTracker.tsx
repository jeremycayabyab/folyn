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

export interface AnalyticsClickData {
  eventType: ClickEventType;
  targetId: string | null;
  targetUrl: string | null;
}

export function extractAnalyticsClickData(
  target: Element | null,
): AnalyticsClickData | null {
  const trigger = target?.closest('[data-analytics-event]');
  if (!trigger) {
    return null;
  }

  const eventType = trigger.getAttribute('data-analytics-event');
  if (!isClickEventType(eventType)) {
    return null;
  }

  const targetUrl =
    trigger.tagName.toUpperCase() === 'A'
      ? trigger.getAttribute('href') || null
      : null;

  return {
    eventType,
    targetId: trigger.getAttribute('data-analytics-target-id') || null,
    targetUrl,
  };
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
    const clickData = extractAnalyticsClickData(event.target as Element | null);
    if (!clickData) {
      return;
    }

    sendAnalyticsBeacon({
      username,
      eventType: clickData.eventType,
      targetId: clickData.targetId,
      targetUrl: clickData.targetUrl,
    });
  }

  return <div onClickCapture={handleClickCapture}>{children}</div>;
}
