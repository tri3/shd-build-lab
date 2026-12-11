'use client';

import React, { useState } from 'react';
import { X, Trash2, Download, Upload, FolderOpen } from 'lucide-react';
import { DivisionBuild } from '@/types/build';
import { calculateBuild } from '@/lib/calculator';
import { useLanguage } from '@/lib/i18n';

interface Props {
  savedBuilds: DivisionBuild[];
  currentBuild: DivisionBuild;
  onLoad: (build: DivisionBuild) => void;
  onDelete: (id: string) => void;
  onImportJson: (build: DivisionBuild) => void;
  onClose: () => void;
}

export default function SavedBuildsModal({
  savedBuilds,
  currentBuild,
  onLoad,
  onDelete,
  onImportJson,
  onClose,
}: Props) {
  const { t, pick } = useLanguage();
  const [jsonInput, setJsonInput] = useState('');
  const [error, setError] = useState('');

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(currentBuild, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentBuild.name.replace(/[^\w\u3040-\u30ff\u4e00-\u9faf-]/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(jsonInput) as DivisionBuild;
      if (!parsed || !parsed.gear || !parsed.weapons || !parsed.shdWatch) {
        setError(
          t(
            'ディビジョン2ビルドJSONの形式が正しくありません。',
            'Invalid Division 2 build JSON format.'
          )
        );
        return;
      }
      onImportJson(parsed);
      onClose();
    } catch {
      setError(
        t(
          'JSONのパースに失敗しました。正しいJSONを貼り付けてください。',
          'Failed to parse JSON. Please paste valid JSON.'
        )
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="shd-panel flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-700/80"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#0d1118] px-5 py-3.5">
          <div>
            <div className="font-tactical text-xs font-semibold tracking-widest text-[#ff6b00] uppercase">
              LOADOUT VAULT // LOCAL STORAGE & JSON
            </div>
            <h2 className="text-lg font-bold text-white">
              {t('保存済みビルド＆JSON管理', 'Saved Builds & JSON Manager')}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700/80 p-1.5 text-slate-400 hover:border-[#ff6b00] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Saved Builds List */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                {t(`ブラウザ保存済みビルド (${savedBuilds.length}件)`, `Saved in Browser (${savedBuilds.length})`)}
              </h3>
              <button
                onClick={handleExportJson}
                className="flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-[#ff6b00] hover:text-white"
              >
                <Download className="h-3.5 w-3.5 text-[#ff6b00]" />
                {t('現在のビルドをJSON書き出し', 'Export Current Build JSON')}
              </button>
            </div>

            {savedBuilds.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-800 bg-slate-950/50 p-6 text-center text-xs text-slate-500">
                {t(
                  'まだ保存されたビルドがありません。上部ヘッダーの「保存」ボタンで現在のビルドを保存できます。',
                  'No saved builds yet. Click "Save" in the top header to save your current build.'
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {savedBuilds.map((b) => {
                  const calc = calculateBuild(b);
                  return (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-900/70 p-3 hover:border-slate-600"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-bold text-white">{b.name}</div>
                        <div className="font-mono-num mt-1 flex flex-wrap gap-3 text-[11px] text-slate-400">
                          <span>
                            {t('コア', 'Cores')}: <strong className="text-red-400">{calc.cores.red}</strong>/
                            <strong className="text-sky-400">{calc.cores.blue}</strong>/
                            <strong className="text-amber-400">{calc.cores.yellow}</strong>
                          </span>
                          <span>{t('アーマー', 'Armor')}: {(calc.totalArmor / 1000).toFixed(0)}K</span>
                          <span>{t('更新', 'Updated')}: {b.updatedAt}</span>
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-1.5">
                        <button
                          onClick={() => {
                            onLoad(b);
                            onClose();
                          }}
                          className="flex items-center gap-1 rounded-md bg-[#ff6b00] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#ff8528]"
                        >
                          <FolderOpen className="h-3.5 w-3.5" />
                          {t('読込', 'Load')}
                        </button>
                        <button
                          onClick={() => onDelete(b.id)}
                          className="rounded-md border border-slate-700 p-1.5 text-slate-400 hover:border-red-500 hover:text-red-400"
                          title={t('削除', 'Delete')}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* JSON Import */}
          <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/60 p-4">
            <h3 className="text-xs font-bold tracking-wider text-slate-300 uppercase">
              {t('JSONインポート', 'Import JSON')}
            </h3>
            <textarea
              rows={4}
              value={jsonInput}
              onChange={(e) => {
                setJsonInput(e.target.value);
                setError('');
              }}
              placeholder={t(
                '書き出したビルドJSONをここに貼り付けて読み込み...',
                'Paste exported build JSON here to load...'
              )}
              className="font-mono-num w-full rounded-md border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-200 placeholder-slate-600 focus:border-[#ff6b00] focus:outline-none"
            />
            {error && <p className="text-xs text-red-400">{error}</p>}
            <button
              onClick={handleImport}
              disabled={!jsonInput.trim()}
              className="flex items-center gap-1.5 rounded-md border border-[#ff6b00]/60 bg-[#ff6b00]/15 px-3.5 py-1.5 text-xs font-bold text-[#ff8c2a] hover:bg-[#ff6b00]/25 disabled:opacity-40"
            >
              <Upload className="h-3.5 w-3.5" />
              {t('JSONから読み込む', 'Load from JSON')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
