import { DivisionBuild } from '@/types/build';

/**
 * UTF-8 safe URL-friendly Base64 encoding for build sharing.
 */
export function encodeBuildToParam(build: DivisionBuild): string {
  try {
    const json = JSON.stringify(build);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeBuildFromParam(param: string): DivisionBuild | null {
  try {
    let base64 = param.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as DivisionBuild;
    if (parsed && parsed.gear && parsed.weapons && parsed.shdWatch) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

const STORAGE_KEY = 'shd_division2_saved_builds_v1';

export function loadSavedBuilds(): DivisionBuild[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBuildToStorage(build: DivisionBuild): DivisionBuild[] {
  const existing = loadSavedBuilds();
  const nextBuild: DivisionBuild = {
    ...build,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
  const idx = existing.findIndex((b) => b.id === nextBuild.id);
  const updated =
    idx >= 0
      ? existing.map((b, i) => (i === idx ? nextBuild : b))
      : [nextBuild, ...existing];
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }
  return updated;
}

export function deleteBuildFromStorage(id: string): DivisionBuild[] {
  const existing = loadSavedBuilds().filter((b) => b.id !== id);
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  }
  return existing;
}
