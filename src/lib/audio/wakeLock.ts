/**
 * Manages the Screen Wake Lock API to help prevent mobile devices (especially iOS Safari)
 * from sleeping during active recordings, automatically re-acquiring on visibilitychange.
 */
export class ScreenWakeLockManager {
  private sentinel: WakeLockSentinel | null = null;
  private desiredActive = false;
  private readonly handleVisibilityChange: () => void;

  constructor() {
    this.handleVisibilityChange = () => {
      if (
        this.desiredActive &&
        typeof document !== "undefined" &&
        document.visibilityState === "visible"
      ) {
        void this.acquireInternal();
      }
    };
  }

  get isSupported(): boolean {
    return typeof navigator !== "undefined" && "wakeLock" in navigator;
  }

  get isLocked(): boolean {
    return this.sentinel !== null && !this.sentinel.released;
  }

  async acquire(): Promise<boolean> {
    this.desiredActive = true;
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", this.handleVisibilityChange);
    }
    return this.acquireInternal();
  }

  async release(): Promise<void> {
    this.desiredActive = false;
    if (typeof document !== "undefined") {
      document.removeEventListener(
        "visibilitychange",
        this.handleVisibilityChange
      );
    }
    if (this.sentinel) {
      try {
        await this.sentinel.release();
      } catch {
        // Ignore already released
      }
      this.sentinel = null;
    }
  }

  private async acquireInternal(): Promise<boolean> {
    if (!this.isSupported) return false;
    try {
      this.sentinel = await navigator.wakeLock.request("screen");
      this.sentinel.addEventListener("release", () => {
        this.sentinel = null;
      });
      return true;
    } catch {
      return false;
    }
  }
}
