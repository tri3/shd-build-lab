import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'nodejs';

const BASE_GLYPHS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:;!?/%×+-_~()[]{}&@#•—–|/\\\'\"';

async function loadJapaneseFont(text: string): Promise<ArrayBuffer | null> {
  try {
    const uniqueChars = Array.from(new Set(`${BASE_GLYPHS}${text}`)).join('');
    const cssUrl = `https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@700&text=${encodeURIComponent(
      uniqueChars
    )}`;
    const cssRes = await fetch(cssUrl, {
      headers: {
        // Older UA instructs Google Fonts to serve .ttf instead of .woff2 (required by Satori)
        'User-Agent':
          'Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1',
      },
      signal: AbortSignal.timeout(5000),
    });
    if (!cssRes.ok) return null;
    const css = await cssRes.text();
    const match = css.match(/src:\s*url\((https?:\/\/[^)]+)\)\s*format\('(truetype|opentype|woff)'\)/);
    if (!match?.[1]) return null;
    const fontRes = await fetch(match[1], { signal: AbortSignal.timeout(5000) });
    if (!fontRes.ok) return null;
    return await fontRes.arrayBuffer();
  } catch {
    return null;
  }
}

function visualWidthUnits(str: string): number {
  let units = 0;
  for (const ch of str) {
    units += ch.charCodeAt(0) > 0x7f ? 2 : 1;
  }
  return units;
}

function truncateByVisualUnits(str: string, maxUnits: number): string {
  let units = 0;
  let out = '';
  for (const ch of str) {
    const w = ch.charCodeAt(0) > 0x7f ? 2 : 1;
    if (units + w > maxUnits) return `${out}…`;
    out += ch;
    units += w;
  }
  return out;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawName = (searchParams.get('name') || 'SHD Tactical Build').trim();
  const name = truncateByVisualUnits(rawName, 86);
  const spec = (searchParams.get('spec') || 'ガンナー').trim();
  const hasWeaponParam = searchParams.has('weapon');
  const rawWeapon = hasWeaponParam
    ? (searchParams.get('weapon') || '').trim()
    : 'セント・エルモズエンジン';
  const weapon = rawWeapon || '未装備';
  const red = searchParams.get('r') || '6';
  const blue = searchParams.get('b') || '0';
  const yellow = searchParams.get('y') || '0';
  const protoCount = Math.max(0, Number(searchParams.get('proto') || '0') || 0);
  const armorRaw = Number(searchParams.get('armor') || '728000') || 0;
  const chc = searchParams.get('chc') || '58';
  const chd = searchParams.get('chd') || '150';
  const dpsRaw = Number(searchParams.get('dps') || '8500000') || 0;
  const hasSetsParam = searchParams.has('sets');
  const rawSets = hasSetsParam
    ? (searchParams.get('sets') || '').trim()
    : 'ストライカーバトルギア×4 / チェスカ×1';
  const sets = rawSets ? truncateByVisualUnits(rawSets, 82) : 'カスタム構成 / Custom Loadout';

  const armorLabel = `${(armorRaw / 1_000_000).toFixed(2)}M`;
  const dpsLabel = `${(dpsRaw / 1_000_000).toFixed(2)}M /s`;
  const headerSub = truncateByVisualUnits(`${spec} • ${weapon}`, 64);

  const nameUnits = visualWidthUnits(name);
  const titleFontSize =
    nameUnits <= 34 ? '44px' : nameUnits <= 52 ? '36px' : nameUnits <= 70 ? '30px' : '26px';
  const setsUnits = visualWidthUnits(sets);
  const setsFontSize = setsUnits <= 56 ? '20px' : '17px';

  const allText = `${name}${headerSub}${sets}SHD BUILD LAB THE DIVISION 2 BURST DPS TOTAL ARMOR CHC CHD PROTO プロト採用 …`;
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
          padding: '42px 52px',
          fontFamily: jpFont ? '"Noto Sans JP", sans-serif' : 'sans-serif',
          border: '2px solid #2b3548',
        }}
      >
        {/* Top SHD Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '10px',
                border: '3px solid #ff6b00',
                background: 'rgba(255, 107, 0, 0.16)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '999px',
                  border: '3px solid #ff8c2a',
                  display: 'flex',
                }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <div
                style={{
                  display: 'flex',
                  fontSize: '18px',
                  letterSpacing: '0.16em',
                  color: '#ff6b00',
                  fontWeight: 700,
                }}
              >
                SHD BUILD LAB // THE DIVISION 2
              </div>
              <div style={{ display: 'flex', fontSize: '16px', color: '#94a3b8', fontWeight: 700 }}>
                {headerSub}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
            {protoCount > 0 && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'rgba(217, 70, 239, 0.2)',
                  border: '1px solid rgba(232, 121, 249, 0.65)',
                  borderRadius: '12px',
                  padding: '10px 16px',
                  fontSize: '20px',
                  fontWeight: 700,
                  color: '#f5d0fe',
                }}
              >
                {`PROTO ×${protoCount}`}
              </div>
            )}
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
              <span style={{ color: '#f87171' }}>{`R ${red}`}</span>
              <span style={{ color: '#475569' }}>/</span>
              <span style={{ color: '#38bdf8' }}>{`B ${blue}`}</span>
              <span style={{ color: '#475569' }}>/</span>
              <span style={{ color: '#fbbf24' }}>{`Y ${yellow}`}</span>
            </div>
          </div>
        </div>

        {/* Title & Sets */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            style={{
              display: 'flex',
              fontSize: titleFontSize,
              fontWeight: 700,
              color: '#ffffff',
              lineHeight: 1.25,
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
              borderRadius: '4px',
              padding: '11px 18px',
              fontSize: setsFontSize,
              fontWeight: 700,
              color: '#fed7aa',
            }}
          >
            {sets}
          </div>
        </div>

        {/* Bottom 3 Metrics */}
        <div style={{ display: 'flex', gap: '20px' }}>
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
            <div style={{ display: 'flex', fontSize: '15px', fontWeight: 700, color: '#fdba74' }}>
              BURST DPS
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: '36px',
                fontWeight: 700,
                color: '#ff8c2a',
                marginTop: '6px',
              }}
            >
              {dpsLabel}
            </div>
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
            <div style={{ display: 'flex', fontSize: '15px', fontWeight: 700, color: '#94a3b8' }}>
              TOTAL ARMOR
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: '36px',
                fontWeight: 700,
                color: '#38bdf8',
                marginTop: '6px',
              }}
            >
              {armorLabel}
            </div>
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
            <div style={{ display: 'flex', fontSize: '15px', fontWeight: 700, color: '#94a3b8' }}>
              CHC / CHD
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: '36px',
                fontWeight: 700,
                color: '#ffffff',
                marginTop: '6px',
              }}
            >
              {`${chc}% / ${chd}%`}
            </div>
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
