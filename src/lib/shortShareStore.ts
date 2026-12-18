import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { get, put } from '@vercel/blob';

const SHORT_ID_PATTERN = /^[A-Za-z0-9_-]{6,16}$/;
const BLOB_PREFIX = 'shares/';
const LOCAL_STORE_DIR = path.join(process.cwd(), '.shd-local-shares');

type BlobAccess = 'private' | 'public';

interface ResolvedBlobCredentials {
  token?: string;
  storeId?: string;
}

function getBlobAccessOrder(): BlobAccess[] {
  return process.env.BLOB_ACCESS === 'public'
    ? ['public', 'private']
    : ['private', 'public'];
}

/**
 * Resolves Vercel Blob credentials from standard env vars (`BLOB_READ_WRITE_TOKEN`,
 * `BLOB_STORE_ID`) or any custom-prefixed Vercel Blob env vars (`*_READ_WRITE_TOKEN`
 * starting with `vercel_blob_rw_`, or `*_STORE_ID` starting with `store_`).
 */
function resolveBlobCredentials(): ResolvedBlobCredentials | null {
  const stdToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  const stdStoreId = process.env.BLOB_STORE_ID?.trim();
  if (stdToken || stdStoreId) {
    return { token: stdToken || undefined, storeId: stdStoreId || undefined };
  }

  let token: string | undefined;
  let storeId: string | undefined;
  for (const [key, rawVal] of Object.entries(process.env)) {
    const val = rawVal?.trim();
    if (!val) continue;
    if (!token && key.endsWith('_READ_WRITE_TOKEN') && val.startsWith('vercel_blob_rw_')) {
      token = val;
    }
    if (!storeId && key.endsWith('_STORE_ID') && val.startsWith('store_')) {
      storeId = val;
    }
  }
  if (token || storeId) {
    return { token, storeId };
  }
  return null;
}

function allowLocalFileFallback(): boolean {
  return process.env.NODE_ENV !== 'production' && !process.env.VERCEL;
}

export function isValidShortId(id: string): boolean {
  return SHORT_ID_PATTERN.test(id);
}

/**
 * Deterministic 8-char URL-safe ID from SHA-256 of the compressed build param.
 * Sharing the exact same build reuses the same short URL without creating duplicate blobs.
 */
export function computeShortShareId(encodedParam: string): string {
  const hash = crypto.createHash('sha256').update(encodedParam).digest();
  return hash
    .subarray(0, 6)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export type SaveShortShareResult =
  | { ok: true; id: string; mode: 'blob' | 'local' }
  | { ok: false; reason: 'storage_not_configured' | 'storage_error' };

export function getBlobConfigStatus(): {
  blobConfigured: boolean;
  hasToken: boolean;
  hasStoreId: boolean;
} {
  const creds = resolveBlobCredentials();
  return {
    blobConfigured: Boolean(creds),
    hasToken: Boolean(creds?.token),
    hasStoreId: Boolean(creds?.storeId),
  };
}

export async function saveShortShare(encodedParam: string): Promise<SaveShortShareResult> {
  const id = computeShortShareId(encodedParam);
  const creds = resolveBlobCredentials();

  if (creds) {
    let lastError: unknown;
    for (const access of getBlobAccessOrder()) {
      try {
        await put(`${BLOB_PREFIX}${id}.txt`, encodedParam, {
          access,
          addRandomSuffix: false,
          allowOverwrite: true,
          contentType: 'text/plain; charset=utf-8',
          ...(creds.token ? { token: creds.token } : {}),
          ...(creds.storeId ? { storeId: creds.storeId } : {}),
        });
        return { ok: true, id, mode: 'blob' };
      } catch (err) {
        lastError = err;
      }
    }
    console.error('[shortShareStore] Vercel Blob put failed:', lastError);
    return { ok: false, reason: 'storage_error' };
  }

  if (allowLocalFileFallback()) {
    try {
      await fs.mkdir(LOCAL_STORE_DIR, { recursive: true });
      await fs.writeFile(path.join(LOCAL_STORE_DIR, `${id}.txt`), encodedParam, 'utf8');
      return { ok: true, id, mode: 'local' };
    } catch {
      return { ok: false, reason: 'storage_error' };
    }
  }

  return { ok: false, reason: 'storage_not_configured' };
}

export async function loadShortShare(id: string): Promise<string | null> {
  if (!isValidShortId(id)) return null;
  const creds = resolveBlobCredentials();

  if (creds) {
    for (const access of getBlobAccessOrder()) {
      try {
        const result = await get(`${BLOB_PREFIX}${id}.txt`, {
          access,
          ...(creds.token ? { token: creds.token } : {}),
          ...(creds.storeId ? { storeId: creds.storeId } : {}),
        });
        if (result && result.statusCode === 200 && result.stream) {
          const text = await new Response(result.stream).text();
          return text.trim() || null;
        }
      } catch {
        // Retry with alternate access mode (private <-> public) if store access differs
      }
    }
    return null;
  }

  if (allowLocalFileFallback()) {
    try {
      const text = await fs.readFile(path.join(LOCAL_STORE_DIR, `${id}.txt`), 'utf8');
      return text.trim() || null;
    } catch {
      return null;
    }
  }

  return null;
}
