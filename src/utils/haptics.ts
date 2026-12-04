import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { performanceSettings } from './performanceSettings';

function canVibrate(): boolean {
  try {
    if (!Capacitor.isNativePlatform()) return false;
    return performanceSettings.getSnapshot().hapticsEnabled;
  } catch {
    return false;
  }
}

export const haptics = {
  /** Subtle tap when pressing primary UI buttons */
  lightTap(): void {
    if (!canVibrate()) return;
    void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
  },

  /** Medium impact for Critical Hits, Weakness Break, or Ultimate casts */
  mediumImpact(): void {
    if (!canVibrate()) return;
    void Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
  },

  /** Heavy impact for Boss Defeat or big milestones */
  heavyImpact(): void {
    if (!canVibrate()) return;
    void Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => {});
  },

  /** Special celebratory vibration pattern for 5★ Character or Weapon Gacha pulls */
  gacha5StarPattern(): void {
    if (!canVibrate()) return;
    void (async () => {
      try {
        await Haptics.impact({ style: ImpactStyle.Medium });
        await new Promise((r) => window.setTimeout(r, 90));
        await Haptics.impact({ style: ImpactStyle.Heavy });
        await new Promise((r) => window.setTimeout(r, 110));
        await Haptics.notification({ type: NotificationType.Success });
      } catch {
        // Ignore on unsupported devices
      }
    })();
  },
};
