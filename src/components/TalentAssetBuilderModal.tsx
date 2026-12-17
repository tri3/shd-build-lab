'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardPaste,
  Crop,
  Loader2,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { invalidateIconFeatureModelCache } from '@/lib/vision/overviewSlotAnalyzer';

interface TalentAssetItem {
  id: string;
  slot: 'chest' | 'backpack' | 'weapon';
  nameJa: string;
  nameEn: string;
  exists: boolean;
  url: string | null;
}

interface CropRect {
  /** Normalized 0..1 relative to image dimensions */
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Props {
  onClose: () => void;
  onSaved?: (talentId: string, totalTrained: number) => void;
}

export default function TalentAssetBuilderModal({ onClose, onSaved }: Props) {
  const { t, pick } = useLanguage();
  const [items, setItems] = useState<TalentAssetItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [slotFilter, setSlotFilter] = useState<'chest' | 'backpack' | 'weapon'>('chest');
  const [search, setSearch] = useState('');
  const [selectedTalentId, setSelectedTalentId] = useState<string>('obliterate');

  // Screenshot & crop state
  const [sourceDataUrl, setSourceDataUrl] = useState<string | null>(null);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [cropRect, setCropRect] = useState<CropRect | null>(null);
  const [threshold, setThreshold] = useState<number>(135);
  const [pureWhiteGlyph, setPureWhiteGlyph] = useState<boolean>(true);
  const [invertMask, setInvertMask] = useState<boolean>(false);

  // Live preview URLs
  const [rawCropUrl, setRawCropUrl] = useState<string | null>(null);
  const [processedPngUrl, setProcessedPngUrl] = useState<string | null>(null);

  // Save state
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imgContainerRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  const fetchList = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await fetch('/api/talent-assets', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { items: TalentAssetItem[] };
        setItems(data.items ?? []);
      }
    } catch {
      setError(t('タレント一覧の読み込みに失敗しました', 'Failed to load talent asset list.'));
    } finally {
      setLoadingList(false);
    }
  }, [t]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const handleImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError(t('画像ファイル（PNG/JPG/WebP）を選択してください', 'Please select an image file.'));
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const url = reader.result;
      setSourceDataUrl(url);
      const img = new Image();
      img.onload = () => {
        setSourceImg(img);
        setCropRect(null);
        setRawCropUrl(null);
        setProcessedPngUrl(null);
      };
      img.src = url;
    };
    reader.readAsDataURL(file);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const clipItems = e.clipboardData?.items;
    if (!clipItems) return;
    for (let i = 0; i < clipItems.length; i++) {
      if (clipItems[i].type.startsWith('image/')) {
        const f = clipItems[i].getAsFile();
        if (f) {
          e.preventDefault();
          handleImageFile(f);
          return;
        }
      }
    }
  };

  // Drag-to-select crop box on screenshot
  const getNormPoint = (e: React.PointerEvent) => {
    const box = imgContainerRef.current?.getBoundingClientRect();
    if (!box || box.width <= 0 || box.height <= 0) return { x: 0, y: 0 };
    return {
      x: Math.max(0, Math.min(1, (e.clientX - box.left) / box.width)),
      y: Math.max(0, Math.min(1, (e.clientY - box.top) / box.height)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!sourceImg) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const pt = getNormPoint(e);
    dragStartRef.current = pt;
    setCropRect({ x: pt.x, y: pt.y, w: 0.01, h: 0.01 });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragStartRef.current) return;
    const pt = getNormPoint(e);
    const sx = dragStartRef.current.x;
    const sy = dragStartRef.current.y;
    setCropRect({
      x: Math.min(sx, pt.x),
      y: Math.min(sy, pt.y),
      w: Math.max(0.005, Math.abs(pt.x - sx)),
      h: Math.max(0.005, Math.abs(pt.y - sy)),
    });
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  // Live Auto-Transparency + Auto-Trim + 128x128 Centered PNG Generator
  useEffect(() => {
    if (!sourceImg || !cropRect || cropRect.w < 0.006 || cropRect.h < 0.006) {
      setRawCropUrl(null);
      setProcessedPngUrl(null);
      return;
    }

    const natW = sourceImg.naturalWidth || sourceImg.width;
    const natH = sourceImg.naturalHeight || sourceImg.height;
    const sx = Math.max(0, Math.floor(cropRect.x * natW));
    const sy = Math.max(0, Math.floor(cropRect.y * natH));
    const sw = Math.max(4, Math.min(natW - sx, Math.round(cropRect.w * natW)));
    const sh = Math.max(4, Math.min(natH - sy, Math.round(cropRect.h * natH)));

    const rawCanvas = document.createElement('canvas');
    rawCanvas.width = sw;
    rawCanvas.height = sh;
    const rawCtx = rawCanvas.getContext('2d', { willReadFrequently: true });
    if (!rawCtx) return;
    rawCtx.drawImage(sourceImg, sx, sy, sw, sh, 0, 0, sw, sh);
    setRawCropUrl(rawCanvas.toDataURL('image/png'));

    const imgData = rawCtx.getImageData(0, 0, sw, sh);
    const d = imgData.data;

    // Extract clean alpha mask from luminance (with soft 24-level anti-aliased feathering)
    const outData = new Uint8ClampedArray(d.length);
    const feather = 24;
    let minX = sw;
    let minY = sh;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const i = (y * sw + x) * 4;
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const metric = invertMask ? 255 - lum : lum;
        const alphaF = Math.max(0, Math.min(1, (metric - (threshold - feather)) / (feather * 2)));
        const a = Math.round(alphaF * 255);

        if (a > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }

        if (pureWhiteGlyph) {
          outData[i] = 255;
          outData[i + 1] = 255;
          outData[i + 2] = 255;
          outData[i + 3] = a;
        } else {
          outData[i] = r;
          outData[i + 1] = g;
          outData[i + 2] = b;
          outData[i + 3] = a;
        }
      }
    }

    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = sw;
    maskCanvas.height = sh;
    const maskCtx = maskCanvas.getContext('2d');
    if (!maskCtx) return;
    maskCtx.putImageData(new ImageData(outData, sw, sh), 0, 0);

    // Auto-trim transparent margins & center cleanly into 128x128 transparent PNG (10px padding)
    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = 128;
    finalCanvas.height = 128;
    const finalCtx = finalCanvas.getContext('2d');
    if (!finalCtx) return;

    if (maxX >= minX && maxY >= minY) {
      const tw = maxX - minX + 1;
      const th = maxY - minY + 1;
      const scale = 108 / Math.max(1, tw, th);
      const dw = tw * scale;
      const dh = th * scale;
      finalCtx.imageSmoothingEnabled = true;
      finalCtx.imageSmoothingQuality = 'high';
      finalCtx.drawImage(
        maskCanvas,
        minX,
        minY,
        tw,
        th,
        (128 - dw) / 2,
        (128 - dh) / 2,
        dw,
        dh
      );
    }

    setProcessedPngUrl(finalCanvas.toDataURL('image/png'));
  }, [sourceImg, cropRect, threshold, pureWhiteGlyph, invertMask]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (item.slot !== slotFilter) return false;
      if (!q) return true;
      return (
        item.nameJa.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
  }, [items, slotFilter, search]);

  const savedTotal = items.filter((i) => i.exists).length;
  const selectedItem = items.find((i) => i.id === selectedTalentId);

  const handleSaveTalentPng = async () => {
    if (!selectedTalentId || !processedPngUrl) return;
    setSaving(true);
    setError(null);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/talent-assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          talentId: selectedTalentId,
          slot: selectedItem?.slot ?? slotFilter,
          pngDataUrl: processedPngUrl,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        file?: string;
        totalTrainedTalents?: number;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || 'Failed to save');

      // Invalidate cached icon-model.json so next screenshot analysis uses this icon IMMEDIATELY!
      invalidateIconFeatureModelCache();
      setItems((prev) =>
        prev.map((it) =>
          it.id === selectedTalentId ? { ...it, exists: true, url: data.file ?? it.url } : it
        )
      );
      setStatusMsg(
        t(
          `「${selectedItem?.nameJa ?? selectedTalentId}.png」を保存＆自動学習しました（学習済タレント ${data.totalTrainedTalents ?? 0}種）`,
          `Saved & trained "${selectedItem?.nameEn ?? selectedTalentId}.png" (${data.totalTrainedTalents ?? 0} trained)`
        )
      );
      onSaved?.(selectedTalentId, data.totalTrainedTalents ?? 0);

      // Auto-advance to the next unsaved talent in current slot tab for fast batch cropping!
      const nextUnsaved = items.find(
        (it) => it.slot === slotFilter && !it.exists && it.id !== selectedTalentId
      );
      if (nextUnsaved) setSelectedTalentId(nextUnsaved.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTalentPng = async (id: string, slot: 'chest' | 'backpack' | 'weapon') => {
    try {
      const res = await fetch('/api/talent-assets', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ talentId: id, slot }),
      });
      if (res.ok) {
        invalidateIconFeatureModelCache();
        setItems((prev) => prev.map((it) => (it.id === id ? { ...it, exists: false, url: null } : it)));
      }
    } catch {
      // Ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-4"
      onClick={onClose}
      onPaste={handlePaste}
    >
      <div
        className="shd-panel flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-700/90 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/90 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-500/45 bg-amber-500/15 text-amber-300">
              <Crop className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {t('タレントPNG切り抜き＆自動透過ビルダー', 'Talent PNG Crop & Auto-Transparency Builder')}
              </h2>
              <p className="text-xs text-slate-400">
                {t(
                  'ゲーム画面スクショからタレントをドラッグ囲み → 自動透過PNG保存＆icon-model.json即時学習',
                  'Drag a box over any talent icon on your screenshot -> Save transparent PNG & auto-train'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-300">
              {t(`登録済 ${savedTotal} / ${items.length || 101}`, `Saved ${savedTotal} / ${items.length || 101}`)}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body: 2-Column Workspace */}
        <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-5 lg:grid-cols-12">
          {/* Left 7 cols: Screenshot Drop & Drag-Crop Canvas + Live Preview */}
          <div className="space-y-3 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-300">
                {t(
                  '1. 再調整ライブラリやインベントリのスクショを貼付（Ctrl+V）または選択',
                  '1. Paste (Ctrl+V) or select a Recalibration Library / Inventory screenshot'
                )}
              </span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-bold text-slate-200 hover:border-[#ff6b00]"
              >
                <Upload className="h-3.5 w-3.5 text-[#ff6b00]" />
                {t('画像を選択', 'Select Image')}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (f) handleImageFile(f);
                }}
              />
            </div>

            {sourceDataUrl ? (
              <div
                ref={imgContainerRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="relative mx-auto max-h-[400px] w-fit cursor-crosshair select-none overflow-hidden rounded-xl border border-slate-700 bg-black"
              >
                <img
                  src={sourceDataUrl}
                  alt="Talent source screenshot"
                  draggable={false}
                  className="block max-h-[400px] w-auto object-contain"
                />
                {cropRect && (
                  <div
                    style={{
                      left: `${cropRect.x * 100}%`,
                      top: `${cropRect.y * 100}%`,
                      width: `${cropRect.w * 100}%`,
                      height: `${cropRect.h * 100}%`,
                    }}
                    className="pointer-events-none absolute border-2 border-amber-400 bg-amber-400/15 shadow-[0_0_0_9999px_rgba(0,0,0,0.4)]"
                  />
                )}
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) handleImageFile(f);
                }}
                className="flex h-64 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-700 bg-slate-950/70 p-6 text-center transition hover:border-[#ff6b00]"
              >
                <Upload className="mb-2 h-8 w-8 text-slate-400" />
                <div className="text-sm font-bold text-slate-200">
                  {t(
                    'スクショをドロップ・クリック選択、または Ctrl+V で貼り付け',
                    'Drop / Click to select screenshot, or Paste with Ctrl+V'
                  )}
                </div>
                <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                  <ClipboardPaste className="h-3.5 w-3.5" />
                  {t(
                    '画像上のタレントアイコンをマウスで囲むと自動で白抜き透過PNGになります',
                    'Drag over any talent icon to generate a crisp transparent white PNG'
                  )}
                </div>
              </div>
            )}

            {/* Live Auto-Transparency Controls & Preview */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="text-center">
                    <div className="mb-1 text-[10px] font-bold text-slate-400">
                      {t('元切り抜き', 'Raw Crop')}
                    </div>
                    <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg border border-slate-700 bg-black">
                      {rawCropUrl ? (
                        <img src={rawCropUrl} alt="Raw" className="h-full w-full object-contain" />
                      ) : (
                        <span className="text-[10px] text-slate-600">--</span>
                      )}
                    </div>
                  </div>
                  <div className="text-slate-500">→</div>
                  <div className="text-center">
                    <div className="mb-1 text-[10px] font-bold text-amber-300">
                      {t('透過PNG (128px)', 'Transparent PNG')}
                    </div>
                    <div
                      className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg border border-amber-500/50"
                      style={{
                        backgroundImage:
                          'linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)',
                        backgroundSize: '12px 12px',
                        backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0px',
                        backgroundColor: '#0f172a',
                      }}
                    >
                      {processedPngUrl ? (
                        <img
                          src={processedPngUrl}
                          alt="Processed transparent PNG"
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <span className="text-[10px] text-slate-500">--</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex-1 space-y-2 min-w-[200px]">
                  <label className="block text-xs text-slate-300">
                    <div className="flex justify-between font-bold">
                      <span>{t('自動透過しきい値', 'Alpha Threshold')}</span>
                      <span className="font-mono text-amber-300">{threshold}</span>
                    </div>
                    <input
                      type="range"
                      min={40}
                      max={235}
                      value={threshold}
                      onChange={(e) => setThreshold(Number(e.target.value))}
                      className="mt-1 w-full accent-[#ff6b00]"
                    />
                  </label>
                  <div className="flex flex-wrap gap-3 text-[11px] text-slate-300">
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={pureWhiteGlyph}
                        onChange={(e) => setPureWhiteGlyph(e.target.checked)}
                        className="accent-[#ff6b00]"
                      />
                      {t('白抜き正規化 (#FFF)', 'Pure White Glyph')}
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={invertMask}
                        onChange={(e) => setInvertMask(e.target.checked)}
                        className="accent-[#ff6b00]"
                      />
                      {t('明暗反転', 'Invert')}
                    </label>
                  </div>
                </div>
              </div>

              {statusMsg && (
                <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{statusMsg}</span>
                </div>
              )}
              {error && (
                <div className="mt-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* Right 5 cols: Chest / Backpack Talent Checklist & Save Button */}
          <div className="flex flex-col space-y-3 lg:col-span-5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSlotFilter('chest')}
                className={`flex-1 rounded-lg border py-1.5 text-xs font-bold transition ${
                  slotFilter === 'chest'
                    ? 'border-[#ff6b00] bg-[#ff6b00]/20 text-white'
                    : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                {t('チェスト (24)', 'Chest (24)')}
              </button>
              <button
                type="button"
                onClick={() => setSlotFilter('backpack')}
                className={`flex-1 rounded-lg border py-1.5 text-xs font-bold transition ${
                  slotFilter === 'backpack'
                    ? 'border-[#ff6b00] bg-[#ff6b00]/20 text-white'
                    : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                {t('バックパック (22)', 'Backpack (22)')}
              </button>
              <button
                type="button"
                onClick={() => setSlotFilter('weapon')}
                className={`flex-1 rounded-lg border py-1.5 text-xs font-bold transition ${
                  slotFilter === 'weapon'
                    ? 'border-[#ff6b00] bg-[#ff6b00]/20 text-white'
                    : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                {t('武器 (55)', 'Weapon (55)')}
              </button>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('タレント名で絞り込み...', 'Filter talents...')}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 py-1.5 pr-3 pl-8 text-xs text-white placeholder-slate-500 focus:border-[#ff6b00] focus:outline-none"
              />
            </div>

            <div className="max-h-[340px] flex-1 space-y-1.5 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950/70 p-2">
              {loadingList ? (
                <div className="flex items-center justify-center py-8 text-xs text-slate-400">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading...
                </div>
              ) : (
                filteredItems.map((it) => {
                  const selected = it.id === selectedTalentId;
                  return (
                    <div
                      key={it.id}
                      onClick={() => setSelectedTalentId(it.id)}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                        selected
                          ? 'border-[#ff6b00] bg-[#ff6b00]/15 text-white'
                          : 'border-slate-800/80 bg-slate-900/60 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-slate-700 bg-slate-950">
                          {it.url ? (
                            <img src={it.url} alt={it.nameEn} className="h-6 w-6 object-contain" />
                          ) : (
                            <span className="text-[9px] text-slate-600">未</span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate font-bold">{pick(it.nameJa, it.nameEn)}</div>
                          <div className="truncate font-mono text-[10px] text-slate-500">
                            {it.id}.png
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {it.exists && (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteTalentPng(it.id, it.slot);
                              }}
                              title={t('削除', 'Delete')}
                              className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-red-400"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <button
              type="button"
              disabled={saving || !processedPngUrl || !selectedTalentId}
              onClick={handleSaveTalentPng}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff6b00] py-2.5 text-xs font-bold text-white shadow-lg transition hover:bg-[#ff8528] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <Sparkles className="h-3.5 w-3.5" />
              {selectedItem
                ? t(
                    `「${selectedItem.nameJa}」として保存＆即学習`,
                    `Save & Train "${selectedItem.nameEn}"`
                  )
                : t('タレントPNGを保存＆即学習', 'Save & Auto-Train Talent PNG')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
