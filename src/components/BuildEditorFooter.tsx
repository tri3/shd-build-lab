'use client';

import React from 'react';
import { BookOpen, Bug, ExternalLink, MessageSquarePlus } from 'lucide-react';
import {
  APP_VERSION,
  buildGithubFeatureRequestUrl,
  GOOGLE_FEEDBACK_FORM_URL,
} from '@/lib/feedback';
import { useLanguage } from '@/lib/i18n';

interface Props {
  bugReportUrl: string;
  onOpenGuide: () => void;
}

export default function BuildEditorFooter({ bugReportUrl, onOpenGuide }: Props) {
  const { t } = useLanguage();

  return (
    <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-4 text-[11px] text-slate-400">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-tactical font-bold tracking-wider text-slate-500 uppercase">
          SHD BUILD LAB {APP_VERSION} // Y8S4 SPEARFALL
        </span>
        <span className="hidden text-slate-700 sm:inline">•</span>
        <span>
          {t(
            '不具合・数値誤り・ご要望は以下からお気軽にご連絡ください',
            'Found a bug, wrong stat, or feature idea? Let us know:'
          )}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={bugReportUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 font-bold text-rose-200 transition hover:border-rose-400 hover:bg-rose-500/20 hover:text-white"
        >
          <Bug className="h-3 w-3 shrink-0 text-rose-400" />
          <span>{t('不具合報告 (GitHub)', 'Report Bug')}</span>
          <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
        </a>
        <a
          href={buildGithubFeatureRequestUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 font-bold text-amber-200 transition hover:border-amber-400 hover:bg-amber-500/20 hover:text-white"
        >
          <MessageSquarePlus className="h-3 w-3 shrink-0 text-amber-300" />
          <span>{t('データ修正・要望', 'Request / Fix')}</span>
          <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
        </a>
        {GOOGLE_FEEDBACK_FORM_URL && (
          <a
            href={GOOGLE_FEEDBACK_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 font-bold text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-500/20 hover:text-white"
          >
            <span>{t('匿名Googleフォーム', 'Anonymous Form')}</span>
            <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
          </a>
        )}
        <button
          type="button"
          onClick={onOpenGuide}
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 font-bold text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200"
        >
          <BookOpen className="h-3 w-3 shrink-0" />
          <span>{t('Q&A ヘルプ', 'Q&A Help')}</span>
        </button>
      </div>
    </footer>
  );
}
