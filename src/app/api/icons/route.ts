import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const CATEGORIES = ['logo', 'specs', 'brands', 'gearsets', 'exotics', 'skills', 'weapons', 'slots', 'augments', 'talents', 'weapon_talents'];
const VALID_EXT = new Set(['.png', '.webp', '.svg', '.jpg', '.jpeg']);

export async function GET() {
  if (process.env.NEXT_PUBLIC_ICON_MODE === 'original') {
    return NextResponse.json({ icons: {}, mode: 'original' });
  }
  const iconsRoot = path.join(process.cwd(), 'public', 'icons');
  const map: Record<string, string> = {};

  for (const cat of CATEGORIES) {
    const dir = path.join(iconsRoot, cat);
    if (!fs.existsSync(dir)) continue;
    try {
      const files = fs.readdirSync(dir);
      for (const file of files) {
        const ext = path.extname(file).toLowerCase();
        if (!VALID_EXT.has(ext)) continue;
        const base = path.basename(file, ext);
        map[`${cat}/${base}`] = `/icons/${cat}/${file}`;
      }
    } catch {
      // Skip unreadable directory
    }
  }

  return NextResponse.json({ icons: map });
}
