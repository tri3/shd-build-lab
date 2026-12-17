'use client';

import React, { useMemo, useState } from 'react';
import {
  Monitor,
  RefreshCw,
  RotateCw,
  Smartphone,
  Tablet,
  X,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { encodeBuildToParam } from '@/lib/share';
import { DivisionBuild } from '@/types/build';

interface DevicePreset {
  id: string;
  label: string;
  width: number;
  height: number;
  kind: 'phone' | 'tablet';
}

const DEVICE_PRESETS: DevicePreset[] = [
  { id: 'iphone15', label: 'iPhone 15', width: 390, height: 844, kind: 'phone' },
  { id: 'iphonese', label: 'iPhone SE', width: 375, height: 667, kind: 'phone' },
  { id: 'pixel', label: 'Android (Pixel)', width: 412, height: 915, kind: 'phone' },
  { id: 'ipad', label: 'iPad / Tablet', width: 768, height: 1024, kind: 'tablet' },
];

interface Props {
  build: DivisionBuild;
  onClose: () => void;
}

export default function DevicePreviewOverlay({ build, onClose }: Props) {
  const { t } = useLanguage();
  const [deviceId, setDeviceId] = useState<string>('iphone15');
  const [landscape, setLandscape] = useState<boolean>(false);
  const [scale, setScale] = useState<number>(0.85);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  const device = DEVICE_PRESETS.find((d) => d.id === deviceId) ?? DEVICE_PRESETS[0];
  const frameW = landscape ? device.height : device.width;
  const frameH = landscape ? device.width : device.height;

  const previewUrl = useMemo(() => {
    const encoded = encodeBuildToParam(build);
    return `/?b=${encodeURIComponent(encoded)}&devPreview=1&r=${reloadNonce}`;
  }, [build, reloadNonce]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#06090f]/96 backdrop-blur-md">
      {/* Developer Viewport Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/95 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-cyan-500/45 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-bold text-cyan-200">
            <Smartphone className="h-3.5 w-3.5 text-cyan-300" />
            {t('開発者プレビュー（実ビューポート）', 'Dev Responsive Preview')}
          </span>

          {/* Device Presets */}
          <div className="inline-flex flex-nowrap items-center gap-1 whitespace-nowrap rounded-lg border border-slate-800 bg-slate-900/90 p-0.5">
            {DEVICE_PRESETS.map((preset) => {
              const active = preset.id === deviceId;
              const Icon = preset.kind === 'tablet' ? Tablet : Smartphone;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setDeviceId(preset.id)}
                  className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                    active
                      ? 'bg-[#ff6b00] text-white shadow'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="h-3 w-3 shrink-0" />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>

          {/* Dimensions & Orientation */}
          <span className="font-mono-num shrink-0 whitespace-nowrap rounded border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] font-bold text-slate-300">
            {frameW} × {frameH}px
          </span>

          <button
            type="button"
            onClick={() => setLandscape((v) => !v)}
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-slate-200 transition hover:border-cyan-400 hover:text-white"
            title={t('縦画面 / 横画面を切り替え', 'Toggle Portrait / Landscape')}
          >
            <RotateCw className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
            <span>{landscape ? t('横向き', 'Landscape') : t('縦向き', 'Portrait')}</span>
          </button>

          {/* Scale Selector */}
          <div className="inline-flex shrink-0 flex-nowrap items-center gap-1 whitespace-nowrap rounded-lg border border-slate-800 bg-slate-900 p-0.5 text-[11px] font-bold">
            {[0.75, 0.85, 1].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setScale(s)}
                className={`shrink-0 whitespace-nowrap rounded px-2 py-0.5 transition ${
                  scale === s
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {Math.round(s * 100)}%
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-slate-300 transition hover:border-slate-500 hover:text-white"
            title={t('プレビューを再読み込み', 'Reload Preview Frame')}
          >
            <RefreshCw className="h-3.5 w-3.5 shrink-0" />
            <span>{t('再読込', 'Reload')}</span>
          </button>
        </div>

        {/* Exit back to PC */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-500/25 hover:text-white"
          >
            <Monitor className="h-3.5 w-3.5 text-emerald-300" />
            {t('PC表示に戻る', 'Back to PC View')}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('閉じる', 'Close')}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Centered Device Frame Canvas */}
      <div className="flex flex-1 items-start justify-center overflow-auto p-6">
        <div
          style={{
            width: `${Math.round(frameW * scale + 28)}px`,
            height: `${Math.round(frameH * scale + 48)}px`,
          }}
          className="relative flex shrink-0 flex-col items-center justify-center rounded-[32px] border-2 border-slate-700 bg-slate-900/95 p-3 shadow-[0_20px_70px_rgba(0,0,0,0.85)] ring-1 ring-white/5"
        >
          {/* Top Speaker Notch */}
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1.5 w-14 rounded-full bg-slate-700" />
            <span className="h-2 w-2 rounded-full bg-slate-700" />
          </div>

          {/* Real Viewport Iframe (triggers true CSS/Tailwind responsive breakpoints) */}
          <div
            style={{
              width: `${Math.round(frameW * scale)}px`,
              height: `${Math.round(frameH * scale)}px`,
            }}
            className="overflow-hidden rounded-[20px] border border-slate-800 bg-[#0b0e14]"
          >
            <iframe
              key={`${deviceId}-${landscape}-${reloadNonce}`}
              src={previewUrl}
              title={`${device.label} Preview`}
              style={{
                width: `${frameW}px`,
                height: `${frameH}px`,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
              }}
              className="border-0 bg-[#0b0e14]"
            />
          </div>

          {/* Bottom Home Indicator */}
          <div className="mt-2 h-1 w-24 rounded-full bg-slate-700/80" />
        </div>
      </div>
    </div>
  );
}
