import data from './levels.json';
import type { Level, Point } from '../../types/game';

const validPoint = (point: unknown): point is Point =>
  Array.isArray(point) && point.length === 2 && point.every(Number.isFinite);

export function validateLevel(level: Level): Level {
  const ids = new Set<string>();
  if (!Number.isInteger(level.id) || level.id < 1 || !Number.isInteger(level.lives) ||
      level.lives < 1 || !Array.isArray(level.arrows) || !level.arrows.length) {
    throw Error('Invalid level header');
  }
  const { minX, minY, maxX, maxY } = level.bounds;
  if (![minX, minY, maxX, maxY].every(Number.isFinite) || minX > maxX || minY > maxY) {
    throw Error('Invalid board bounds');
  }
  for (const arrow of level.arrows) {
    if (!arrow.id || ids.has(arrow.id) || arrow.points.length < 2 || !arrow.points.every(validPoint) ||
        !validPoint(arrow.direction) || Math.abs(Math.hypot(...arrow.direction) - 1) > 0.0001 ||
        ![arrow.speed, arrow.width, arrow.length, arrow.thickness, arrow.headRadius, arrow.destroyDelay]
          .every((n) => Number.isFinite(n) && n > 0) || !Number.isFinite(arrow.extension) || arrow.extension < 0) {
      throw Error('Invalid arrow on level ' + level.id);
    }
    ids.add(arrow.id);
  }
  return level;
}

export const levels = (data as unknown as Level[]).map(validateLevel);
export const getLevel = (id: number) => levels.find((level) => level.id === id);

