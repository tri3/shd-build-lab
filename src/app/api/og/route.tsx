import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'nodejs';

async function loadJapaneseFont(text: string): Promise<ArrayBuffer | null> {
  try {
    const uniqueChars = Array.from(new Set(text)).join('');
    const cssUrl = `https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@700&text=${encodeURIComponent(
      uniqueChars
    )}`;
    const cssRes = await fetch(cssUrl, {
      headers: {
        // Older UA instructs Google Fonts to serve .ttf instead of .woff2 (required by Satori)
        'User-Agent':
          'Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1',
      },
      signal: AbortSignal.timeout(3000),
    });
    if (!cssRes.ok) return null;
    const css = await cssRes.text();
    const match = css.match(/src:\s*url\((https?:\/\/[^)]+)\)\s*format\('(truetype|opentype|woff)'\)/);
    if (!match?.[1]) return null;
    const fontRes = await fetch(match[1], { signal: AbortSignal.timeout(3000) });
    if (!fontRes.ok) return null;
    return await fontRes.arrayBuffer();
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const name = searchParams.get('name') || 'SHD Tactical Build';
  const spec = searchParams.get('spec') || 'ガンナー';
  const weapon = searchParams.get('weapon') || 'セントエルモズエンジン';
  const red = searchParams.get('r') || '6';
  const blue = searchParams.get('b') || '0';
  const yellow = searchParams.get('y') || '0';
  const armorRaw = Number(searchParams.get('armor') || '728000');
  const chc = searchParams.get('chc') || '58';
  const chd = searchParams.get('chd') || '150';
  const dpsRaw = Number(searchParams.get('dps') || '8500000');
  const sets = searchParams.get('sets') || 'ストライカーバトルギア×4 / チェスカ×1';

  const armorLabel = `${(armorRaw / 1_000_000).toFixed(2)}M`;
  const dpsLabel = `${(dpsRaw / 1_000_000).toFixed(2)}M /s`;

  const allText = `${name}${spec}${weapon}${sets}SHD BUILD LAB THE DIVISION 2 コア配分 アーマー クリ率 ダメ 瞬間火力 発動セット 武器 スペシャリゼーション 0123456789.%/:×+-/sM`;
  const jpFont = await loadJapaneseFont(allText);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #090b10 0%, #121722 60%, #1c1510 100%)',
          color: '#f1f5f9',
          padding: '44px 52px',
          fontFamily: jpFont ? '"Noto Sans JP", sans-serif' : 'sans-serif',
          border: '2px solid #2b3548',
        }}
      >
        {/* Top SHD Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                border: '3px solid #ff6b00',
                background: 'rgba(255, 107, 0, 0.16)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '999px',
                  border: '3px solid #ff8c2a',
                }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span
                style={{
                  fontSize: '18px',
                  letterSpacing: '0.2em',
                  color: '#ff6b00',
                  fontWeight: 700,
                }}
              >
                SHD BUILD LAB // THE DIVISION 2
              </span>
              <span style={{ fontSize: '15px', color: '#94a3b8' }}>
                {spec} • {weapon}
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              background: 'rgba(15, 23, 42, 0.85)',
              border: '1px solid #334155',
              borderRadius: '12px',
              padding: '10px 20px',
              fontSize: '24px',
              fontWeight: 700,
            }}
          >
            <span style={{ color: '#f87171' }}>R {red}</span>
            <span style={{ color: '#475569' }}>/</span>
            <span style={{ color: '#38bdf8' }}>B {blue}</span>
            <span style={{ color: '#475569' }}>/</span>
            <span style={{ color: '#fbbf24' }}>Y {yellow}</span>
          </div>
        </div>

        {/* Title & Sets */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '12px' }}>
          <div
            style={{
              fontSize: '46px',
              fontWeight: 700,
              color: '#ffffff',
              lineHeight: 1.2,
            }}
          >
            {name}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: 'rgba(255, 107, 0, 0.12)',
              borderLeft: '5px solid #ff6b00',
              padding: '10px 18px',
              fontSize: '20px',
              color: '#fed7aa',
            }}
          >
            {sets}
          </div>
        </div>

        {/* Bottom 4 Metrics */}
        <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              background: 'rgba(255, 107, 0, 0.14)',
              border: '1px solid rgba(255, 107, 0, 0.5)',
              borderRadius: '14px',
              padding: '18px 22px',
            }}
          >
            <span style={{ fontSize: '15px', color: '#fdba74' }}>BURST DPS</span>
            <span style={{ fontSize: '34px', fontWeight: 700, color: '#ff8c2a', marginTop: '6px' }}>
              {dpsLabel}
            </span>
          </div>

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              background: 'rgba(15, 23, 42, 0.85)',
              border: '1px solid #334155',
              borderRadius: '14px',
              padding: '18px 22px',
            }}
          >
            <span style={{ fontSize: '15px', color: '#94a3b8' }}>TOTAL ARMOR</span>
            <span style={{ fontSize: '34px', fontWeight: 700, color: '#38bdf8', marginTop: '6px' }}>
              {armorLabel}
            </span>
          </div>

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              background: 'rgba(15, 23, 42, 0.85)',
              border: '1px solid #334155',
              borderRadius: '14px',
              padding: '18px 22px',
            }}
          >
            <span style={{ fontSize: '15px', color: '#94a3b8' }}>CHC / CHD</span>
            <span style={{ fontSize: '34px', fontWeight: 700, color: '#ffffff', marginTop: '6px' }}>
              {chc}% / {chd}%
            </span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: jpFont
        ? [
            {
              name: 'Noto Sans JP',
              data: jpFont,
              style: 'normal',
              weight: 700,
            },
          ]
        : undefined,
    }
  );
}
