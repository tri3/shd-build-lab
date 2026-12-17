import { NextRequest, NextResponse } from 'next/server';
import { importBuildFromYoutube } from '@/lib/youtubeImporter';
import type { ColorblindMode } from '@/types/unifiedImport';

export const runtime = 'nodejs';

export async function GET() {
  return NextResponse.json({
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      url?: string;
      apiKey?: string;
      extraNotes?: string;
      mode?: 'auto' | 'gemini' | 'local';
      colorblindMode?: ColorblindMode;
    };

    if (!body?.url || typeof body.url !== 'string') {
      return NextResponse.json(
        { error: 'YouTubeのURLを入力してください。' },
        { status: 400 }
      );
    }

    const result = await importBuildFromYoutube({
      url: body.url,
      apiKey: body.apiKey,
      extraNotes: body.extraNotes,
      mode: body.mode,
      colorblindMode: body.colorblindMode,
    });

    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'YouTube動画の解析中にエラーが発生しました。';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
