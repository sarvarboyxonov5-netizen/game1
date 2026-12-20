/**
 * Safe, battery-conscious haptic vibration helper for Android devices.
 * Gracefully no-ops on WebViews or hardware without vibration support.
 */
class HapticsController {
  private enabled = true;
  private lastShotAt = 0;
  private lastHitAt = 0;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private pulse(pattern: number | number[]): void {
    if (!this.enabled) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore silently on unsupported devices or restricted contexts
    }
  }

  public tap(): void {
    this.pulse(10);
  }

  public shoot(heavy = false): void {
    const now = performance.now();
    // Throttle rapid fire pulses (SMG / Minigun) to protect battery & feel crisp
    if (now - this.lastShotAt < 75) return;
    this.lastShotAt = now;
    this.pulse(heavy ? 22 : 11);
  }

  public hit(isCrit: boolean): void {
    const now = performance.now();
    if (now - this.lastHitAt < 65) return;
    this.lastHitAt = now;
    this.pulse(isCrit ? [18, 22, 22] : 14);
  }

  public kill(isBoss: boolean): void {
    this.pulse(isBoss ? [40, 35, 65] : [22, 18, 28]);
  }

  public damage(): void {
    this.pulse([35, 25, 40]);
  }

  public jump(): void {
    this.pulse(12);
  }

  public dash(): void {
    this.pulse([16, 18, 20]);
  }

  public reload(): void {
    this.pulse(15);
  }

  public pickup(): void {
    this.pulse([15, 20, 26]);
  }
}

export const haptics = new HapticsController();
