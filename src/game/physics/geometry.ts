import type { Point } from '../../types/game';

export const distance = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export function offset(point: Point, direction: Point, length: number): Point {
  return [point[0] + direction[0] * length, point[1] + direction[1] * length];
}

export function circleOverlapsBox(center: Point, radius: number, a: Point, b: Point, width: number, extension: number) {
  const length = distance(a, b);
  const halfWidth = width / 2;
  const halfLength = (length + extension) / 2;
  const dx = center[0] - (a[0] + b[0]) / 2;
  const dy = center[1] - (a[1] + b[1]) / 2;
  const reach = halfLength + halfWidth + radius;
  if (Math.abs(dx) > reach || Math.abs(dy) > reach) return false;
  const ux = length ? (b[0] - a[0]) / length : 1;
  const uy = length ? (b[1] - a[1]) / length : 0;
  const x = Math.max(0, Math.abs(dx * ux + dy * uy) - halfLength);
  const y = Math.max(0, Math.abs(-dx * uy + dy * ux) - halfWidth);
  return x * x + y * y <= radius * radius;
}

