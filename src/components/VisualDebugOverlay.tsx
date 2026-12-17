'use client';

import React, { useRef, useState } from 'react';
import { Move, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { GEAR_SLOT_META } from '@/data/stats';
import { useLanguage } from '@/lib/i18n';
import { NormalizedRect } from '@/lib/vision/gridAnchorDetector';
import { SlotVisualDebugInfo } from '@/lib/vision/overviewSlotAnalyzer';
import { GearSlot } from '@/types/build';

interface Props {
  imageDataUrl: string;
  anchorRect: NormalizedRect;
  colGapRatio: number;
  anchorConfidence: number;
  slotDebug: SlotVisualDebugInfo[];
  onReanalyzeWithRect: (nextRect: NormalizedRect, nextColGap: number) => void;
  reanalyzing?: boolean;
}

type DragMode = 'move' | 'nw' | 'ne' | 'sw' | 'se' | null;

export default function VisualDebugOverlay({
  imageDataUrl,
  anchorRect,
  colGapRatio,
  anchorConfidence,
  slotDebug,
  onReanalyzeWithRect,
  reanalyzing,
}: Props) {
  const { t, pick } = useLanguage();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [rect, setRect] = useState<NormalizedRect>(anchorRect);
  const [gap, setGap] = useState<number>(colGapRatio);
  const [dirty, setDirty] = useState(false);
  const [showSlotCrops, setShowSlotCrops] = useState(true);
  const dragRef = useRef<{
    mode: DragMode;
    startX: number;
    startY: number;
    startRect: NormalizedRect;
  } | null>(null);

  // Sync rect & gap when a new screenshot resets anchorRect
  const prevAnchorKey = `${anchorRect.x}-${anchorRect.y}-${anchorRect.w}-${anchorRect.h}-${colGapRatio}`;
  const lastKeyRef = useRef(prevAnchorKey);
  if (lastKeyRef.current !== prevAnchorKey) {
    lastKeyRef.current = prevAnchorKey;
    setRect(anchorRect);
    setGap(colGapRatio);
    setDirty(false);
  }

  const startDrag = (mode: DragMode, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      startRect: { ...rect },
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    const box = containerRef.current?.getBoundingClientRect();
    if (!drag || !box || box.width <= 0 || box.height <= 0) return;

    const dx = (e.clientX - drag.startX) / box.width;
    const dy = (e.clientY - drag.startY) / box.height;
    const s = drag.startRect;
    let { x, y, w, h } = s;

    if (drag.mode === 'move') {
      x = Math.max(0, Math.min(1 - w, s.x + dx));
      y = Math.max(0, Math.min(1 - h, s.y + dy));
    } else if (drag.mode === 'se') {
      w = Math.max(0.12, Math.min(1 - s.x, s.w + dx));
      h = Math.max(0.16, Math.min(1 - s.y, s.h + dy));
    } else if (drag.mode === 'nw') {
      const nx = Math.max(0, Math.min(s.x + s.w - 0.12, s.x + dx));
      const ny = Math.max(0, Math.min(s.y + s.h - 0.16, s.y + dy));
      w = s.w + (s.x - nx);
      h = s.h + (s.y - ny);
      x = nx;
      y = ny;
    } else if (drag.mode === 'ne') {
      const ny = Math.max(0, Math.min(s.y + s.h - 0.16, s.y + dy));
      w = Math.max(0.12, Math.min(1 - s.x, s.w + dx));
      h = s.h + (s.y - ny);
      y = ny;
    } else if (drag.mode === 'sw') {
      const nx = Math.max(0, Math.min(s.x + s.w - 0.12, s.x + dx));
      w = s.w + (s.x - nx);
      h = Math.max(0.16, Math.min(1 - s.y, s.h + dy));
      x = nx;
    }

    setRect({
      x: Number(x.toFixed(4)),
      y: Number(y.toFixed(4)),
      w: Number(w.toFixed(4)),
      h: Number(h.toFixed(4)),
    });
    setDirty(true);
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-700/80 bg-slate-950/75 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#ff6b00]" />
          {t(
            '2列×3段 装備グリッドガイド枠（ドラッグで微調整可）',
            '2×3 Armor Grid Guide (Drag to Fine-Tune)'
          )}
          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-normal text-slate-400">
            Anchor {Math.round(anchorConfidence * 100)}%
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                const nextY = Math.max(0, Number((rect.y - rect.h / 3).toFixed(4)));
                setRect((prev) => ({ ...prev, y: nextY }));
                setDirty(true);
              }}
              className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-bold text-slate-300 hover:border-slate-500 hover:text-white"
              title={t('ガイド枠を1段上へ移動', 'Shift guide 1 row up')}
            >
              {t('▲ 1段上', '▲ 1 Row Up')}
            </button>
            <button
              type="button"
              onClick={() => {
                const nextY = Math.min(1 - rect.h, Number((rect.y + rect.h / 3).toFixed(4)));
                setRect((prev) => ({ ...prev, y: nextY }));
                setDirty(true);
              }}
              className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-bold text-slate-300 hover:border-slate-500 hover:text-white"
              title={t('ガイド枠を1段下へ移動', 'Shift guide 1 row down')}
            >
              {t('▼ 1段下', '▼ 1 Row Down')}
            </button>
          </div>
          <label className="flex items-center gap-1.5 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-bold text-slate-300">
            <span>{t('列間隔', 'Col Gap')} {Math.round(gap * 100)}%</span>
            <input
              type="range"
              min={4}
              max={28}
              step={1}
              value={Math.round(gap * 100)}
              onChange={(e) => {
                setGap(Number(e.target.value) / 100);
                setDirty(true);
              }}
              className="w-16 accent-[#ff6b00]"
            />
          </label>
          <button
            type="button"
            onClick={() => setShowSlotCrops((v) => !v)}
            className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-bold text-slate-300 hover:border-slate-500"
          >
            {showSlotCrops
              ? t('切り抜きデバッグを隠す', 'Hide Slot Debug')
              : t('切り抜きデバッグを表示', 'Show Slot Debug')}
          </button>
          <button
            type="button"
            disabled={reanalyzing}
            onClick={() => {
              setDirty(false);
              onReanalyzeWithRect(rect, gap);
            }}
            className={`flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-bold transition ${
              dirty
                ? 'bg-[#ff6b00] text-white shadow hover:bg-[#ff8528]'
                : 'border border-slate-700 bg-slate-800 text-slate-200 hover:border-[#ff6b00]'
            }`}
          >
            <RefreshCw className={`h-3 w-3 ${reanalyzing ? 'animate-spin' : ''}`} />
            {t('この枠で再解析', 'Re-Analyze Guide')}
          </button>
        </div>
      </div>

      {/* Interactive Image + Draggable 2x3 Guide Overlay */}
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="relative mx-auto max-h-72 w-fit select-none overflow-hidden rounded-lg border border-slate-800 bg-black"
      >
        <img
          src={imageDataUrl}
          alt="Armor grid guide preview"
          draggable={false}
          className="block max-h-72 w-auto object-contain"
        />

        {/* Draggable 2x3 Armor Box */}
        <div
          onPointerDown={(e) => startDrag('move', e)}
          style={{
            left: `${rect.x * 100}%`,
            top: `${rect.y * 100}%`,
            width: `${rect.w * 100}%`,
            height: `${rect.h * 100}%`,
          }}
          className="absolute cursor-move border-2 border-[#ff6b00] bg-[#ff6b00]/10 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]"
        >
          {/* 2x3 Internal Cell Guides rendered at exact colGapRatio */}
          <div className="pointer-events-none relative h-full w-full">
            {(
              [
                { s: 'mask' as GearSlot, col: 0, row: 0 },
                { s: 'backpack' as GearSlot, col: 1, row: 0 },
                { s: 'chest' as GearSlot, col: 0, row: 1 },
                { s: 'gloves' as GearSlot, col: 1, row: 1 },
                { s: 'holster' as GearSlot, col: 0, row: 2 },
                { s: 'kneepads' as GearSlot, col: 1, row: 2 },
              ] as const
            ).map(({ s, col, row }) => {
              const tileW = ((1 - gap) / 2) * 100;
              const rowGapPct = 3.2;
              const tileH = (100 - rowGapPct * 2) / 3;
              const leftPct = col === 0 ? 0 : tileW + gap * 100;
              const topPct = row * (tileH + rowGapPct);
              return (
                <div
                  key={s}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    width: `${tileW}%`,
                    height: `${tileH}%`,
                  }}
                  className="absolute flex items-start justify-start border border-dashed border-amber-300/80 p-0.5"
                >
                  <span className="rounded bg-black/75 px-1 text-[8px] font-bold text-amber-200 uppercase">
                    {s}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pointer-events-none absolute -top-5 left-0 flex items-center gap-1 rounded bg-[#ff6b00] px-1.5 py-0.5 text-[9px] font-bold text-white">
            <Move className="h-2.5 w-2.5" />
            2×3 ARMOR ANCHOR
          </div>

          {/* Corner resize handles */}
          {(
            [
              { m: 'nw' as const, cls: '-top-1.5 -left-1.5 cursor-nwse-resize' },
              { m: 'ne' as const, cls: '-top-1.5 -right-1.5 cursor-nesw-resize' },
              { m: 'sw' as const, cls: '-bottom-1.5 -left-1.5 cursor-nesw-resize' },
              { m: 'se' as const, cls: '-bottom-1.5 -right-1.5 cursor-nwse-resize' },
            ] as const
          ).map((h) => (
            <div
              key={h.m}
              onPointerDown={(e) => startDrag(h.m, e)}
              className={`absolute h-3 w-3 rounded-sm border border-white bg-[#ff6b00] ${h.cls}`}
            />
          ))}
        </div>
      </div>

      {/* Per-Slot Cropped Tile + Enhanced Watermark/Logo/Mask Debug Strip */}
      {showSlotCrops && slotDebug.length > 0 && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {slotDebug.map((d) => {
            const slotMeta = GEAR_SLOT_META[d.slot as GearSlot];
            const pct = Math.round(d.localConfidence * 100);
            return (
              <div
                key={d.slot}
                className="rounded-lg border border-slate-800 bg-slate-900/80 p-2 text-[10px]"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-slate-300">
                    {slotMeta ? pick(slotMeta.nameJa, slotMeta.nameEn) : d.slot}
                  </span>
                  <span
                    className={`rounded px-1 py-0.5 font-mono text-[9px] font-bold ${
                      d.escalatedToGemini
                        ? 'bg-sky-500/20 text-sky-300'
                        : pct >= 72
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {d.escalatedToGemini ? `Gemini ${pct}%` : `Local ${pct}%`}
                  </span>
                </div>

                <div className="mt-1.5 flex items-center gap-1.5">
                  {d.tileCropDataUrl && (
                    <img
                      src={d.tileCropDataUrl}
                      alt={`${d.slot} crop`}
                      className="h-10 w-14 rounded border border-slate-700 object-cover"
                    />
                  )}
                  {d.featureCropDataUrl && (
                    <img
                      src={d.featureCropDataUrl}
                      alt={`${d.slot} feature`}
                      title={d.featureLabel}
                      className="h-10 w-10 rounded border border-cyan-500/40 bg-black object-contain"
                    />
                  )}
                  {d.talentCropDataUrl && (
                    <img
                      src={d.talentCropDataUrl}
                      alt={`${d.slot} talent`}
                      title={t('タレント切り抜き', 'Talent Crop')}
                      className="h-10 w-10 rounded border border-amber-500/50 bg-black object-contain"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold text-white">
                      {pick(d.matchedLabelJa, d.matchedLabelEn)}
                    </div>
                    <div className="truncate text-[9px] text-slate-400">
                      {d.rarity?.toUpperCase()} / {d.core ?? '-'}
                    </div>
                    {d.matchedTalentLabelJa && (
                      <div className="truncate text-[9px] font-bold text-amber-300">
                        ★ {pick(d.matchedTalentLabelJa, d.matchedTalentLabelEn)}
                      </div>
                    )}
                    {d.featureLabel && (
                      <div className="truncate text-[8px] text-cyan-300/80">{d.featureLabel}</div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
