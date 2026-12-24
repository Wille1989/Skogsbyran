import type { ImageAdjustments } from '../types/types';

export function imageFilter(adjustments?: ImageAdjustments): string {
    if (!adjustments) return 'none';

    const { brightness, contrast, saturation } = adjustments;

    if (brightness === 1 && contrast === 1 && saturation === 1) return 'none';

    return `brightness(${brightness}) contrast(${contrast}) saturate(${saturation})`;
}
