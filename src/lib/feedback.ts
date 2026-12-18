/**
 * Centralized Bug Report & Feedback Links for SHD BUILD LAB.
 *
 * Google Form integration:
 * Set `NEXT_PUBLIC_FEEDBACK_FORM_URL` in `.env.local` or Vercel Environment Variables
 * (e.g. `https://docs.google.com/forms/d/e/.../viewform`) to enable the anonymous
 * no-account-required Google Form button automatically.
 */
export const APP_VERSION = 'v1.1.0';
export const GITHUB_REPO_URL = 'https://github.com/tri3/shd-build-lab';
export const GITHUB_ISSUES_URL = `${GITHUB_REPO_URL}/issues`;
export const DEFAULT_GOOGLE_FEEDBACK_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSc6pOroTZV2WSWuGDMaj-icQ58iM2t1tZdZGiWY6r4gRE1fIg/viewform';
export const GOOGLE_FEEDBACK_FORM_URL = (
  process.env.NEXT_PUBLIC_FEEDBACK_FORM_URL || DEFAULT_GOOGLE_FEEDBACK_FORM_URL
).trim();

export function buildGithubBugReportUrl(params: {
  buildName?: string;
  shareUrl?: string;
}): string {
  const query = new URLSearchParams({
    template: 'bug_report.yml',
  });
  if (params.buildName) {
    query.set('title', `[Bug] ${params.buildName.slice(0, 48)}`);
  }
  if (params.shareUrl) {
    query.set('build_url', params.shareUrl);
  }
  return `${GITHUB_REPO_URL}/issues/new?${query.toString()}`;
}

export function buildGithubFeatureRequestUrl(): string {
  return `${GITHUB_REPO_URL}/issues/new?template=data_or_feature.yml`;
}
