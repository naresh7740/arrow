import type { GameEvent, GameResult, Level, Point } from '../../types/game';
import { Arrow } from '../entities/arrow';
import { circleOverlapsBox, distance } from '../physics/geometry';

export const stepSeconds = 1 / 120;

export class Game {
  readonly arrows: Arrow[];
  lives: number;
  result: GameResult = 'playing';
  private accumulator = 0;
  private readonly events: GameEvent[] = [];

  constructor(readonly level: Level) {
    this.arrows = level.arrows.map((definition) => new Arrow(definition));
    this.lives = level.lives;
  }

  get active() {
    return this.result === 'playing' && this.arrows.some(({ mode }) => mode === 'forward' || mode === 'returning');
  }

  tap(point: Point) {
    if (this.result !== 'playing') return false;
    for (const arrow of this.arrows) {
      if (arrow.mode === 'removed') continue;
      const { thickness, extension, headRadius } = arrow.definition;
      const hit = distance(point, arrow.points[arrow.points.length - 1]) <= headRadius ||
        arrow.points.some((end, i) => i > 0 && circleOverlapsBox(point, 0, arrow.points[i - 1], end, thickness, extension));
      if (hit) return this.activate(arrow.definition.id);
    }
    return false;
  }

  activate(id: string) {
    if (this.result !== 'playing') return false;
    const arrow = this.arrows.find((item) => item.definition.id === id);
    if (!arrow || arrow.mode !== 'idle') return false;
    arrow.mode = 'forward';
    arrow.elapsed = 0;
    this.events.push('move');
    return true;
  }

  advance(seconds: number) {
    if (!this.active || !Number.isFinite(seconds) || seconds <= 0) return;
    this.accumulator += Math.min(seconds, 0.1);
    while (this.accumulator + 1e-9 >= stepSeconds && this.active) {
      this.accumulator -= stepSeconds;
      this.tick();
    }
    if (!this.active) this.accumulator = 0;
  }

  drainEvents() {
    return this.events.splice(0);
  }

  private tick() {
    for (const arrow of this.arrows) arrow.update(stepSeconds);
    for (const arrow of this.arrows) {
      if (arrow.mode !== 'forward') continue;
      const tip = arrow.points[arrow.points.length - 1];
      const collided = this.arrows.some((other) => {
        if (other === arrow || other.mode === 'removed') return false;
        const { thickness, extension, headRadius } = other.definition;
        const radius = arrow.definition.headRadius;
        return distance(tip, other.points[other.points.length - 1]) <= radius + headRadius ||
          other.points.some((end, i) => i > 0 && circleOverlapsBox(tip, radius, other.points[i - 1], end, thickness, extension));
      });
      if (collided) {
        arrow.mode = 'returning';
        this.events.push('collision');
        this.lives--;
        if (this.lives === 0) {
          this.result = 'lost';
          this.events.push('lose');
          return;
        }
      } else if (arrow.elapsed + 1e-9 >= arrow.definition.destroyDelay) {
        arrow.mode = 'removed';
      }
    }
    if (this.arrows.every(({ mode }) => mode === 'removed')) {
      this.result = 'won';
      this.events.push('win');
    }
  }
}

