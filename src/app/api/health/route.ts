import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Lightweight health endpoint used to verify app availability.
 * M1.2 replaces the `not_configured` stub with a Drizzle `SELECT 1` probe
 * returning HTTP 503 (`{ status: 'degraded' }`) if the database is unreachable.
 */
export async function GET(): Promise<NextResponse> {
  return NextResponse.json(
    {
      status: 'ok',
      database: 'not_configured',
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  );
}
