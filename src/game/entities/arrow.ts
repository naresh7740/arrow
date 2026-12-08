import type { ArrowDefinition, Point } from '../../types/game';
import { distance, offset } from '../physics/geometry';

export class Arrow {
  mode: 'idle' | 'forward' | 'returning' | 'removed' = 'idle';
  travel = 0;
  tail = 0;
  elapsed = 0;
  points: readonly Point[];
  readonly distances: number[] = [0];

  constructor(readonly definition: ArrowDefinition) {
    this.points = definition.points;
    for (let index = 1; index < this.points.length; index++) {
      this.distances.push(this.distances[index - 1] + distance(this.points[index - 1], this.points[index]));
    }
  }

  update(dt: number) {
    const step = dt * this.definition.speed;
    const original = this.definition.points;
    const head = original[original.length - 1];
    if (this.mode === 'forward') {
      this.elapsed += dt;
      this.travel += step;
      this.tail += step;
    } else if (this.mode === 'returning') {
      this.travel = Math.max(0, this.travel - step);
      this.tail = Math.max(0, this.tail - step);
      if (this.travel === 0 && this.tail === 0) {
        this.mode = 'idle';
        this.points = original;
        return;
      }
    } else {
      return;
    }

    let segment = 0;
    while (segment + 1 < original.length && this.distances[segment + 1] <= this.tail) segment++;
    const first = original[segment];
    const end = original[segment + 1];
    const remainder = this.tail - this.distances[segment];
    const nextHead = offset(head, this.definition.direction, this.travel);
    if (!end) {
      this.points = [offset(head, this.definition.direction, remainder), nextHead];
    } else {
      const ratio = remainder / (this.distances[segment + 1] - this.distances[segment]);
      const tail: Point = [first[0] + (end[0] - first[0]) * ratio, first[1] + (end[1] - first[1]) * ratio];
      this.points = [tail, ...original.slice(segment + 1, -1), nextHead];
    }
  }
}

