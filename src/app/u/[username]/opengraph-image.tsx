import { ImageResponse } from 'next/og';
import { getPublishedOgSummaryByUsername } from '@/lib/portfolio/queries';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const alt = 'Folyn Portfolio Card';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

interface OpenGraphImageProps {
  params: Promise<{ username: string }>;
}

export default async function Image({ params }: OpenGraphImageProps) {
  const { username } = await params;
  const card = await getPublishedOgSummaryByUsername(username);

  if (!card) {
    return new Response('Portfolio not found', {
      status: 404,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#09090b',
          color: '#fafafa',
          padding: '0 64px 56px 64px',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
          }}
        >
          <div
            style={{
              height: '10px',
              width: '1200px',
              marginLeft: '-64px',
              backgroundColor: card.accentColor,
            }}
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: '44px',
              width: '100%',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <div
                style={{
                  width: '14px',
                  height: '14px',
                  borderRadius: '9999px',
                  backgroundColor: card.accentColor,
                }}
              />
              <span
                style={{
                  fontSize: '26px',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  color: '#ffffff',
                }}
              >
                Folyn
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '8px 18px',
                borderRadius: '9999px',
                border: '1px solid #27272a',
                backgroundColor: '#18181b',
                color: '#d4d4d8',
                fontSize: '22px',
              }}
            >
              /u/{card.username}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '32px',
            marginTop: '12px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '112px',
              height: '112px',
              borderRadius: '24px',
              backgroundColor: card.accentColor,
              color: '#ffffff',
              fontSize: '42px',
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {card.initials}
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              maxWidth: '920px',
            }}
          >
            <span
              style={{
                fontSize: '58px',
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: '-0.03em',
                color: '#ffffff',
              }}
            >
              {card.displayName}
            </span>
            <span
              style={{
                fontSize: '30px',
                fontWeight: 400,
                lineHeight: 1.35,
                color: '#a1a1aa',
              }}
            >
              {card.headline}
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #27272a',
            paddingTop: '24px',
            width: '100%',
          }}
        >
          <span
            style={{
              fontSize: '24px',
              fontWeight: 600,
              color: '#e4e4e7',
            }}
          >
            @{card.username}
          </span>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            {card.location ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '6px 16px',
                  borderRadius: '9999px',
                  border: '1px solid #27272a',
                  backgroundColor: '#18181b',
                  color: '#d4d4d8',
                  fontSize: '20px',
                }}
              >
                {card.location}
              </div>
            ) : null}

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '6px 16px',
                borderRadius: '9999px',
                backgroundColor: card.accentColor,
                color: '#ffffff',
                fontSize: '20px',
                fontWeight: 600,
              }}
            >
              {card.themeLabel} theme
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      headers: {
        'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=3600',
      },
    },
  );
}
