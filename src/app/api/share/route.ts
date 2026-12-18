import { NextRequest, NextResponse } from 'next/server';
import { decodeBuildFromParam } from '@/lib/share';
import { getBlobConfigStatus, saveShortShare } from '@/lib/shortShareStore';

export const runtime = 'nodejs';

const MAX_PARAM_LENGTH = 16_384;

export async function GET() {
  return NextResponse.json(getBlobConfigStatus());
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { param?: unknown };
    const param = typeof body?.param === 'string' ? body.param.trim() : '';

    if (!param || param.length > MAX_PARAM_LENGTH) {
      return NextResponse.json({ error: 'Invalid build parameter' }, { status: 400 });
    }

    // Validate payload is a legitimate DivisionBuild before storing
    const decoded = decodeBuildFromParam(param);
    if (!decoded) {
      return NextResponse.json({ error: 'Malformed build payload' }, { status: 400 });
    }

    // Unmodified presets already produce ~30-char `/?b=p.<id>` URLs without needing storage
    if (param.startsWith('p.')) {
      return NextResponse.json({
        id: null,
        shortPath: `/?b=${param}`,
        mode: 'preset',
      });
    }

    const saved = await saveShortShare(param);
    if (!saved.ok) {
      return NextResponse.json({
        id: null,
        shortPath: null,
        fallback: true,
        reason: saved.reason,
      });
    }

    return NextResponse.json({
      id: saved.id,
      shortPath: `/s/${saved.id}`,
      mode: saved.mode,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to create short link' }, { status: 500 });
  }
}
