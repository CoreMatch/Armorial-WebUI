// GENERATED — DO NOT EDIT. This file is overwritten by HA-WebUI-SDKHandler at build time.
import type { SdkContributionItem } from '../types/generated-sdk';

/** SDK 动态贡献占位（空）。构建时由 SDKHandler 按各服务 manifest.contributions 覆写。 */
export const sdkContributions: SdkContributionItem[] = [];

export function sdkContributionsForSurface(surface: string): SdkContributionItem[] {
  return sdkContributions
    .filter((contribution) => contribution.surface === surface)
    .sort((a, b) => {
      const aHasPriority = typeof a.priority === 'number';
      const bHasPriority = typeof b.priority === 'number';
      if (aHasPriority && bHasPriority && a.priority !== b.priority) {
        return (b.priority as number) - (a.priority as number);
      }
      if (aHasPriority !== bHasPriority) {
        return aHasPriority ? -1 : 1;
      }
      return a.loadOrder - b.loadOrder;
    });
}
