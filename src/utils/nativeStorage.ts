import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

const APP_KEY_PREFIX = 'aethernia_';
const MIGRATION_FLAG = 'aethernia_native_prefs_migrated_v1';

/**
 * Unified Native Storage bridge:
 * - On Android/iOS (Capacitor.isNativePlatform()), mirrors all Aethernia saves & settings
 *   into @capacitor/preferences (SharedPreferences) so browser/WebView cache clears never wipe saves.
 * - On startup (hydrateNativeStorage), automatically restores any missing keys from Preferences
 *   into localStorage AND migrates existing localStorage keys into Preferences on first run.
 */
export async function hydrateNativeStorage(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const { keys } = await Preferences.keys();
    const prefKeySet = new Set(keys);

    // 1. Restore any Aethernia keys from Native Preferences into localStorage (protects against cache clear)
    for (const key of keys) {
      if (!key.startsWith(APP_KEY_PREFIX)) continue;
      try {
        const existingLocal = localStorage.getItem(key);
        if (existingLocal === null) {
          const { value } = await Preferences.get({ key });
          if (value !== null) {
            localStorage.setItem(key, value);
          }
        }
      } catch {
        // Ignore individual key errors
      }
    }

    // 2. Migrate any existing localStorage keys into Native Preferences (one-time or missing keys)
    const migrated = prefKeySet.has(MIGRATION_FLAG);
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(APP_KEY_PREFIX)) continue;
      if (!migrated || !prefKeySet.has(key)) {
        const val = localStorage.getItem(key);
        if (val !== null) {
          await Preferences.set({ key, value: val });
        }
      }
    }

    if (!migrated) {
      await Preferences.set({ key: MIGRATION_FLAG, value: '1' });
    }
  } catch {
    // Fallback cleanly to localStorage if native plugin unavailable
  }
}

// Per-key serial promise queue prevents async Preferences race conditions on rapid writes or UID switches
const writeQueues = new Map<string, Promise<void>>();

function enqueueNativeOp(key: string, op: () => Promise<void>): void {
  const prev = writeQueues.get(key) ?? Promise.resolve();
  const next = prev
    .catch(() => {})
    .then(op)
    .catch(() => {});
  writeQueues.set(key, next);
}

export const nativeStorage = {
  getItem(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  setItem(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore quota errors
    }
    if (Capacitor.isNativePlatform()) {
      enqueueNativeOp(key, () => Preferences.set({ key, value }));
    }
  },

  removeItem(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore
    }
    if (Capacitor.isNativePlatform()) {
      enqueueNativeOp(key, () => Preferences.remove({ key }));
    }
  },
};
