import { Game } from '../src/game/engine/Game';
import { getLevel, levels, validateLevel } from '../src/game/levels';
import { circleOverlapsBox } from '../src/game/physics/geometry';
import { createViewport } from '../src/game/rendering/viewport';
import type { ArrowDefinition, Level } from '../src/types/game';

const definition: ArrowDefinition = {
  id: 'test', name: 'test', points: [[0, 0], [1, 0], [1, 1]], direction: [0, 1],
  length: 2, speed: 4, width: 0.5, destroyDelay: 1, thickness: 0.2, extension: 0.2,
  headRadius: 0.2, color: '#000000', failureColor: '#ff0000',
};
const block: ArrowDefinition = { ...definition, id: 'block', points: [[0, 2], [2, 2]], direction: [1, 0] };
const board = (arrows = [definition], lives = 5): Level => ({
  id: 1, source: 'test', lives, arrows, winCoins: 10, failCoins: 0, authoredTime: 120, bounds: { minX: 0, minY: 0, maxX: 2, maxY: 3 },
});
const run = (game: Game, seconds: number, fps = 60) => {
  for (let i = 0; i < Math.round(seconds * fps); i++) game.advance(1 / fps);
};

test('moves along the last segment and erases the tail around a corner independent of frame rate', () => {
  const slow = new Game(board());
  const fast = new Game(board());
  for (const game of [slow, fast]) game.activate('test');
  run(slow, 0.375, 24);
  run(fast, 0.375, 120);
  expect(slow.arrows[0].points).toEqual(fast.arrows[0].points);
  const [[x, y], [, headY]] = fast.arrows[0].points;
  expect(x).toBeCloseTo(1);
  expect(y).toBeCloseTo(0.5);
  expect(headY).toBeCloseTo(2.5);
  run(fast, 1);
  expect(fast.result).toBe('won');
  expect(fast.drainEvents()).toEqual(['move', 'win']);
  expect(fast.activate('test')).toBe(false);
});

test('rapid taps neither restart the countdown nor create additional move events', () => {
  const game = new Game(board());
  expect(game.tap([0.5, 0])).toBe(true);
  for (let i = 0; i < 30; i++) expect(game.activate('test')).toBe(false);
  expect(game.drainEvents()).toEqual(['move']);
});

test('hits oriented boxes including ends and corners', () => {
  expect(circleOverlapsBox([1, 1.2], 0.2, [0, 0], [2, 2], 0.2, 0.2)).toBe(true);
  expect(circleOverlapsBox([1, 1.8], 0.2, [0, 0], [2, 2], 0.2, 0.2)).toBe(false);
  expect(circleOverlapsBox([2.29, 0], 0.2, [0, 0], [2, 0], 0.2, 0.2)).toBe(true);
});

test('collision deducts one life and reverses the animated path to its starting shape', () => {
  const game = new Game(board([definition, block]));
  game.activate('test');
  run(game, 0.2);
  expect(game.arrows[0].mode).toBe('returning');
  expect(game.activate('test')).toBe(false);
  run(game, 1);
  expect(game.arrows[0].points).toEqual(definition.points);
  expect(game.lives).toBe(4);
  expect(game.drainEvents()).toEqual(['move', 'collision']);
});

test('simultaneous arrows finish independently and emit one win', () => {
  const game = new Game(board([definition, { ...block, points: [[5, 0], [6, 0]] }]));
  game.activate('test');
  game.activate('block');
  run(game, 2);
  expect(game.drainEvents()).toEqual(['move', 'move', 'win']);
  expect(game.arrows.map(({ mode }) => mode)).toEqual(['removed', 'removed']);
});

test('last collision ends the attempt and retry initializes a fresh board', () => {
  const level = board([definition, block], 1);
  const game = new Game(level);
  game.activate('test');
  run(game, 2);
  expect(game.result).toBe('lost');
  expect(game.lives).toBe(0);
  expect(game.activate('block')).toBe(false);
  expect(game.drainEvents()).toEqual(['move', 'collision', 'lose']);
  const retry = new Game(level);
  expect(retry.result).toBe('playing');
  expect(retry.lives).toBe(1);
  expect(retry.arrows.every(({ mode }) => mode === 'idle')).toBe(true);
});

test('viewport preserves scale and can convert tap coordinates back to Unity space', () => {
  const viewport = createViewport(board().bounds, 390, 844);
  const [x, y] = viewport.toWorld(viewport.toScreen([1.25, -1.75]));
  expect(x).toBeCloseTo(1.25);
  expect(y).toBeCloseTo(-1.75);
  expect(viewport.toScreen([0, 1])[1]).toBeLessThan(viewport.toScreen([0, 0])[1]);
});

test('loads the ten scene levels and rejects invalid level definitions', () => {
  expect(levels.map(({ arrows }) => arrows.length)).toEqual([3, 3, 4, 5, 16, 36, 12, 16, 24, 40]);
  expect(getLevel(11)).toBeUndefined();
  expect(() => validateLevel(board([]))).toThrow();
  expect(() => validateLevel(board([definition, definition]))).toThrow();
});

test.each(levels.map((level) => [level.id, level] as const))('clears Unity level %i without collisions', (_, level) => {
  // Probe candidate moves against the current board, then play a safe move in the actual attempt.
  const game = new Game(level);
  while (game.result === 'playing') {
    const remaining = game.arrows.filter((arrow) => arrow.mode !== 'removed').map((arrow) => arrow.definition);
    const candidate = remaining.find((arrow) => {
      const probe = new Game({ ...level, arrows: remaining });
      probe.activate(arrow.id);
      run(probe, arrow.destroyDelay + 0.1);
      return probe.lives === level.lives;
    });
    if (!candidate) throw Error('No safe arrow among ' + remaining.map((arrow) => arrow.name).join(', '));
    game.activate(candidate.id);
    run(game, candidate.destroyDelay + 0.1);
    expect(game.lives).toBe(level.lives);
  }
  expect(game.result).toBe('won');
});
