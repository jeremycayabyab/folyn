import { NextResponse } from 'next/server';
import { checkDatabaseConnection } from '@/db';

export const dynamic = 'force-dynamic';

/**
 * Lightweight health endpoint used to verify app and PostgreSQL availability.
 * Executes `SELECT 1` when `DATABASE_URL` is configured, returning 200 or 503
 * without leaking environment values or stack traces.
 */
export async function GET(): Promise<NextResponse> {
  const timestamp = new Date().toISOString();
  const headers = { 'Cache-Control': 'no-store' };

  if (!process.env.DATABASE_URL?.trim()) {
    return NextResponse.json(
      {
        status: 'ok',
        database: 'not_configured',
        timestamp,
      },
      { status: 200, headers },
    );
  }

  const connected = await checkDatabaseConnection();

  if (!connected) {
    return NextResponse.json(
      {
        status: 'degraded',
        database: 'unreachable',
        timestamp,
      },
      { status: 503, headers },
    );
  }

  return NextResponse.json(
    {
      status: 'ok',
      database: 'connected',
      timestamp,
    },
    { status: 200, headers },
  );
}
