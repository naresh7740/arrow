export type Point = readonly [number, number];

export interface ArrowDefinition {
  id: string;
  name: string;
  points: readonly Point[];
  direction: Point;
  length: number;
  speed: number;
  width: number;
  destroyDelay: number;
  thickness: number;
  extension: number;
  headRadius: number;
  color: string;
  failureColor: string;
}
export interface Bounds { minX: number; maxX: number; minY: number; maxY: number }
export interface Level {
  id: number;
  source: string;
  lives: number;
  winCoins: number;
  failCoins: number;
  authoredTime: number;
  bounds: Bounds;
  arrows: readonly ArrowDefinition[];
}
export type GameResult = 'playing' | 'won' | 'lost';
export type GameEvent = 'move' | 'collision' | 'win' | 'lose';

