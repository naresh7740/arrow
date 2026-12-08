export interface AdvertisementProvider {
  consentGranted(): Promise<boolean>;
  showInterstitial(): Promise<void>;
}

// The Unity scene has no advertisements. Supply an adapter only for a future opt-in integration.
export function createAdvertisements(provider?: AdvertisementProvider) {
  let pending = false;
  return {
    async showAtResult(isArrowMoving: () => boolean): Promise<boolean> {
      if (!provider || pending || isArrowMoving()) return false;
      pending = true;
      try {
        if (!(await provider.consentGranted()) || isArrowMoving()) return false;
        await provider.showInterstitial();
        return true;
      } catch {
        return false;
      } finally {
        pending = false;
      }
    },
  };
}

