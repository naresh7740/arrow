import type { Bounds, Point } from '../../types/game';

export function createViewport(bounds: Bounds, width: number, height: number) {
  const scale = Math.min(width / (bounds.maxX - bounds.minX + 4),
    height / (bounds.maxY - bounds.minY + 4), height / 10);
  const x = width / 2 - (bounds.minX + bounds.maxX) / 2 * scale;
  const y = height / 2 + (bounds.minY + bounds.maxY) / 2 * scale;
  return {
    scale,
    toScreen: ([px, py]: Point): Point => [x + px * scale, y - py * scale],
    toWorld: ([px, py]: Point): Point => [(px - x) / scale, (y - py) / scale],
  };
}

