import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { NextResponse } from 'next/server';
import { GEAR_TALENTS } from '@/data/gear';
import { WEAPON_TALENTS } from '@/data/weapons';
import {
  computeCenterFill32,
  computeEdgeMap16,
  computeLrAsymmetry32,
  computeSilhouette16,
  computeSobelHog32,
  letterboxResample32,
} from '@/lib/vision/gridAnchorDetector';

export const runtime = 'nodejs';

const TALENTS_DIR = path.join(process.cwd(), 'public', 'icons', 'talents');
const WEAPON_TALENTS_DIR = path.join(process.cwd(), 'public', 'icons', 'weapon_talents');
const MODEL_PATH = path.join(process.cwd(), 'public', 'models', 'icon-model.json');
const SPECIAL_WEAPON_TALENT_IDS = new Set(['speed_mode', 'blossom_harvest', 'twinkle_lights']);

function isPublicOriginalMode(): boolean {
  return process.env.NEXT_PUBLIC_ICON_MODE === 'original';
}

function listTrackedWeaponTalents() {
  return WEAPON_TALENTS.filter((t) => !t.isPerfect || SPECIAL_WEAPON_TALENT_IDS.has(t.id));
}

function paethPredictor(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePngToRgba(buffer: Buffer): { width: number; height: number; rgba: Uint8Array } {
  if (buffer.length < 24 || buffer.readUInt32BE(0) !== 0x89504e47 || buffer.readUInt32BE(4) !== 0x0d0a1a0a) {
    throw new Error('Invalid PNG file header');
  }
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let palette: Buffer | null = null;
  let trns: Buffer | null = null;
  const idatChunks: Buffer[] = [];
  let offset = 8;

  while (offset < buffer.length) {
    const len = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + len;
    if (type === 'IHDR') {
      width = buffer.readUInt32BE(dataStart);
      height = buffer.readUInt32BE(dataStart + 4);
      bitDepth = buffer[dataStart + 8];
      colorType = buffer[dataStart + 9];
      if (bitDepth !== 8) throw new Error(`Unsupported PNG bitDepth: ${bitDepth}`);
    } else if (type === 'PLTE') {
      palette = buffer.subarray(dataStart, dataEnd);
    } else if (type === 'tRNS') {
      trns = buffer.subarray(dataStart, dataEnd);
    } else if (type === 'IDAT') {
      idatChunks.push(buffer.subarray(dataStart, dataEnd));
    } else if (type === 'IEND') {
      break;
    }
    offset = dataEnd + 4;
  }

  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const bpp =
    colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 4 ? 2 : colorType === 3 || colorType === 0 ? 1 : 0;
  if (!bpp) throw new Error(`Unsupported PNG colorType: ${colorType}`);

  const stride = width * bpp;
  const recon = new Uint8Array(height * stride);
  let inPos = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[inPos++];
    const rowStart = y * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[inPos++];
      const a = x >= bpp ? recon[rowStart + x - bpp] : 0;
      const b = y > 0 ? recon[rowStart - stride + x] : 0;
      const c = x >= bpp && y > 0 ? recon[rowStart - stride + x - bpp] : 0;
      let out = val;
      if (filter === 1) out = (val + a) & 0xff;
      else if (filter === 2) out = (val + b) & 0xff;
      else if (filter === 3) out = (val + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) out = (val + paethPredictor(a, b, c)) & 0xff;
      recon[rowStart + x] = out;
    }
  }

  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    if (colorType === 6) {
      rgba[i * 4] = recon[i * 4];
      rgba[i * 4 + 1] = recon[i * 4 + 1];
      rgba[i * 4 + 2] = recon[i * 4 + 2];
      rgba[i * 4 + 3] = recon[i * 4 + 3];
    } else if (colorType === 2) {
      rgba[i * 4] = recon[i * 3];
      rgba[i * 4 + 1] = recon[i * 3 + 1];
      rgba[i * 4 + 2] = recon[i * 3 + 2];
      rgba[i * 4 + 3] = 255;
    } else if (colorType === 4) {
      const g = recon[i * 2];
      rgba[i * 4] = g;
      rgba[i * 4 + 1] = g;
      rgba[i * 4 + 2] = g;
      rgba[i * 4 + 3] = recon[i * 2 + 1];
    } else if (colorType === 0) {
      const g = recon[i];
      rgba[i * 4] = g;
      rgba[i * 4 + 1] = g;
      rgba[i * 4 + 2] = g;
      rgba[i * 4 + 3] = 255;
    } else if (colorType === 3 && palette) {
      const idx = recon[i];
      rgba[i * 4] = palette[idx * 3] || 0;
      rgba[i * 4 + 1] = palette[idx * 3 + 1] || 0;
      rgba[i * 4 + 2] = palette[idx * 3 + 2] || 0;
      rgba[i * 4 + 3] = trns && idx < trns.length ? trns[idx] : 255;
    }
  }
  return { width, height, rgba };
}

function buildTalentTemplateFromPng(
  id: string,
  slot: 'chest' | 'backpack' | 'weapon',
  isPerfect: boolean,
  pngBuf: Buffer
) {
  const { width, height, rgba } = decodePngToRgba(pngBuf);
  const alphaGray = new Float32Array(width * height);
  for (let i = 0; i < width * height; i++) {
    alphaGray[i] = rgba[i * 4 + 3] / 255;
  }
  const { gray32, aspectRatio } = letterboxResample32(alphaGray, width, height, true);
  const round4 = (arr: Float32Array) => Array.from(arr, (v) => Number(v.toFixed(4)));
  const base = {
    id,
    file: slot === 'weapon' ? `/icons/weapon_talents/${id}.png` : `/icons/talents/${id}.png`,
    isPerfect,
    aspectRatio: Number(aspectRatio.toFixed(3)),
    lrAsym: Number(computeLrAsymmetry32(gray32).toFixed(4)),
    centerFill: Number(computeCenterFill32(gray32).toFixed(4)),
    hog: round4(computeSobelHog32(gray32)),
    edge: round4(computeEdgeMap16(gray32)),
    sil: round4(computeSilhouette16(gray32)),
  };
  return slot === 'weapon' ? base : { ...base, slot };
}

function syncTalentIntoIconModel(
  kind: 'gear' | 'weapon',
  talentId: string,
  template: ReturnType<typeof buildTalentTemplateFromPng> | null
): number {
  if (!fs.existsSync(MODEL_PATH)) return 0;
  const model = JSON.parse(fs.readFileSync(MODEL_PATH, 'utf8')) as {
    counts?: Record<string, number>;
    talents?: ReturnType<typeof buildTalentTemplateFromPng>[];
    weaponTalents?: ReturnType<typeof buildTalentTemplateFromPng>[];
    [k: string]: unknown;
  };
  const key = kind === 'weapon' ? 'weaponTalents' : 'talents';
  const list = Array.isArray(model[key]) ? model[key]! : [];
  const filtered = list.filter((t) => t.id !== talentId);
  if (template) {
    filtered.push(template);
    filtered.sort((a, b) => a.id.localeCompare(b.id));
  }
  model[key] = filtered;
  model.counts = { ...(model.counts ?? {}), [key]: filtered.length };
  model.generatedAt = new Date().toISOString();
  fs.writeFileSync(MODEL_PATH, JSON.stringify(model), 'utf8');
  return filtered.length;
}

export async function GET() {
  if (isPublicOriginalMode()) {
    return NextResponse.json(
      {
        disabled: true,
        mode: 'original',
        error: 'Talent PNG builder is disabled in Web Public Mode (NEXT_PUBLIC_ICON_MODE=original).',
        total: 0,
        savedCount: 0,
        items: [],
      },
      { status: 403 }
    );
  }

  fs.mkdirSync(TALENTS_DIR, { recursive: true });
  fs.mkdirSync(WEAPON_TALENTS_DIR, { recursive: true });
  const existingGearFiles = new Set(
    fs
      .readdirSync(TALENTS_DIR)
      .filter((f) => f.toLowerCase().endsWith('.png'))
      .map((f) => path.basename(f, '.png'))
  );
  const existingWeaponFiles = new Set(
    fs
      .readdirSync(WEAPON_TALENTS_DIR)
      .filter((f) => f.toLowerCase().endsWith('.png'))
      .map((f) => path.basename(f, '.png'))
  );

  const now = Date.now();
  const gearItems = GEAR_TALENTS.filter((t) => !t.isPerfect).map((t) => ({
    id: t.id,
    slot: t.slot as 'chest' | 'backpack' | 'weapon',
    nameJa: t.nameJa,
    nameEn: t.nameEn,
    exists: existingGearFiles.has(t.id),
    url: existingGearFiles.has(t.id) ? `/icons/talents/${t.id}.png?v=${now}` : null,
  }));

  const weaponItems = listTrackedWeaponTalents().map((t) => ({
    id: t.id,
    slot: 'weapon' as const,
    nameJa: t.nameJa,
    nameEn: t.nameEn,
    exists: existingWeaponFiles.has(t.id),
    url: existingWeaponFiles.has(t.id) ? `/icons/weapon_talents/${t.id}.png?v=${now}` : null,
  }));

  const items = [...gearItems, ...weaponItems];

  return NextResponse.json({
    total: items.length,
    savedCount: items.filter((i) => i.exists).length,
    items,
  });
}

export async function POST(request: Request) {
  if (isPublicOriginalMode()) {
    return NextResponse.json(
      { error: 'Talent PNG builder is disabled in Web Public Mode (NEXT_PUBLIC_ICON_MODE=original).' },
      { status: 403 }
    );
  }
  try {
    const body = (await request.json()) as {
      talentId?: string;
      slot?: 'chest' | 'backpack' | 'weapon';
      pngDataUrl?: string;
    };
    const talentId = (body.talentId ?? '').trim();
    const isWeapon = body.slot === 'weapon' || (!GEAR_TALENTS.some((t) => t.id === talentId) && WEAPON_TALENTS.some((t) => t.id === talentId));
    const gearDef = !isWeapon ? GEAR_TALENTS.find((t) => t.id === talentId) : undefined;
    const weaponDef = isWeapon ? WEAPON_TALENTS.find((t) => t.id === talentId) : undefined;
    if (!gearDef && !weaponDef) {
      return NextResponse.json({ error: `Unknown talentId: ${talentId}` }, { status: 400 });
    }

    const m = (body.pngDataUrl ?? '').match(/^data:image\/png;base64,(.+)$/);
    if (!m) {
      return NextResponse.json({ error: 'Valid PNG data URL is required.' }, { status: 400 });
    }

    const buf = Buffer.from(m[1], 'base64');
    if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) {
      return NextResponse.json({ error: 'Invalid PNG binary data.' }, { status: 400 });
    }

    const targetDir = isWeapon ? WEAPON_TALENTS_DIR : TALENTS_DIR;
    const id = isWeapon ? weaponDef!.id : gearDef!.id;
    fs.mkdirSync(targetDir, { recursive: true });
    const destPath = path.join(targetDir, `${id}.png`);
    fs.writeFileSync(destPath, buf);

    // Immediately extract features & update public/models/icon-model.json in place!
    const template = buildTalentTemplateFromPng(
      id,
      isWeapon ? 'weapon' : gearDef!.slot,
      Boolean(isWeapon ? weaponDef!.isPerfect : gearDef!.isPerfect),
      buf
    );
    const totalTrainedTalents = syncTalentIntoIconModel(isWeapon ? 'weapon' : 'gear', id, template);

    return NextResponse.json({
      ok: true,
      talentId: id,
      file: isWeapon ? `/icons/weapon_talents/${id}.png?v=${Date.now()}` : `/icons/talents/${id}.png?v=${Date.now()}`,
      totalTrainedTalents,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save talent PNG' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (isPublicOriginalMode()) {
    return NextResponse.json(
      { error: 'Talent PNG builder is disabled in Web Public Mode (NEXT_PUBLIC_ICON_MODE=original).' },
      { status: 403 }
    );
  }
  try {
    const body = (await request.json()) as { talentId?: string; slot?: 'chest' | 'backpack' | 'weapon' };
    const talentId = (body.talentId ?? '').trim();
    const isWeapon = body.slot === 'weapon' || (!GEAR_TALENTS.some((t) => t.id === talentId) && WEAPON_TALENTS.some((t) => t.id === talentId));
    const gearDef = !isWeapon ? GEAR_TALENTS.find((t) => t.id === talentId) : undefined;
    const weaponDef = isWeapon ? WEAPON_TALENTS.find((t) => t.id === talentId) : undefined;
    if (!gearDef && !weaponDef) {
      return NextResponse.json({ error: `Unknown talentId: ${talentId}` }, { status: 400 });
    }

    const id = isWeapon ? weaponDef!.id : gearDef!.id;
    const destPath = path.join(isWeapon ? WEAPON_TALENTS_DIR : TALENTS_DIR, `${id}.png`);
    if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
    const totalTrainedTalents = syncTalentIntoIconModel(isWeapon ? 'weapon' : 'gear', id, null);

    return NextResponse.json({ ok: true, talentId: id, totalTrainedTalents });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete talent PNG' },
      { status: 500 }
    );
  }
}
