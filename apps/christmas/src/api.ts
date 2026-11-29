import type { ChildId } from './data';

export type Wish = { id: string; name: string; icon: string; favorite: boolean };
export type VillageState = { wishes: Wish[]; completed: number[]; opened: number[] };
export type DiaryEntry = { id: string; child: ChildId; day: string; note: string; hasPhoto: boolean; hasAudio: boolean };
export type ParentWish = Wish & { child: ChildId; purchased: boolean };

export type ChristmasAndroidBridge = {
  familyKey(): string;
  dictateWish(): void;
  motionAvailable?(): boolean;
  startFidgetMotion?(): void;
  stopFidgetMotion?(): void;
};
export function nativeChristmas(): ChristmasAndroidBridge | undefined {
  return (window as unknown as { ChristmasAndroid?: ChristmasAndroidBridge }).ChristmasAndroid;
}
const FAMILY_KEY = 'christmas-village-family-key';
const NATIVE_FAMILY_KEY_OVERRIDE = 'christmas-village-family-key-override-v1';
export function readFamilyKey() {
  const native = nativeChristmas();
  if (native) {
    // The Android app's BuildConfig.FAMILY_KEY is fixed when the APK is built.
    // A parent can rotate the Cloudflare Worker key and recover this tablet
    // without reinstalling by providing a replacement stored only on-device.
    try {
      const override = localStorage.getItem(NATIVE_FAMILY_KEY_OVERRIDE);
      if (override) return override;
    } catch { /* Fall through to the bundled credential. */ }
    try { return native.familyKey(); } catch { return ''; }
  }
  try { return localStorage.getItem(FAMILY_KEY) || ''; } catch { return ''; }
}
export function storeFamilyKey(value: string) {
  const storageKey = nativeChristmas() ? NATIVE_FAMILY_KEY_OVERRIDE : FAMILY_KEY;
  try {
    if (value) localStorage.setItem(storageKey, value);
    else localStorage.removeItem(storageKey);
    return true;
  } catch {
    return false;
  }
}
export function familyToday() {
  const parts = Intl.DateTimeFormat('en-US', { timeZone: 'America/Detroit', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const data = Object.fromEntries(parts.filter(p => p.type !== 'literal').map(p => [p.type, p.value]));
  return data.year + '-' + data.month + '-' + data.day;
}

export async function requestApi<T>(path: string, options: {
  method?: string;
  body?: unknown;
  form?: FormData;
  key?: string;
  parentKey?: string;
} = {}): Promise<T> {
  const base = window.location.pathname.endsWith('/') ? window.location.href : new URL('./', window.location.href).href;
  const uri = new URL('api/' + path.replace(/^\/+/, ''), base);
  const headers: Record<string, string> = { 'X-Family-Key': options.key ?? readFamilyKey() };
  if (options.parentKey) headers['X-Parent-Key'] = options.parentKey;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(uri.toString(), {
    method: options.method || 'GET', headers,
    body: options.form || (options.body !== undefined ? JSON.stringify(options.body) : undefined),
    cache: 'no-store',
  });
  if (!res.ok) {
    const info = await res.json().catch(() => null) as { error?: string } | null;
    throw new Error(info?.error || 'Request failed (' + res.status + ').');
  }
  return await res.json() as T;
}
export async function getMedia(id: string, kind: 'photo' | 'audio'): Promise<string> {
  const base = window.location.pathname.endsWith('/') ? window.location.href : new URL('./', window.location.href).href;
  const url = new URL('api/media/' + id + '/' + kind, base);
  const res = await fetch(url, { headers: { 'X-Family-Key': readFamilyKey() }, cache: 'no-store' });
  if (!res.ok) throw new Error('Unable to load the recording.');
  return URL.createObjectURL(await res.blob());
}
