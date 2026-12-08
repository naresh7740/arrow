export const storageKey = 'arrows.progress';
export interface Progress {
  version: 1;
  current: number;
  replayBoard: number;
  completed: number[];
  unlocked: number;
  coins: number;
  sound: boolean;
  music: boolean;
  haptics: boolean;
}
interface Storage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}
export const freshProgress = (): Progress => ({
  version: 1, current: 1, replayBoard: 1, completed: [], unlocked: 1, coins: 0, sound: true, music: true, haptics: true,
});
const positive = (value: unknown): value is number => Number.isSafeInteger(value) && Number(value) > 0;
export const levelIdFor = (progress: Progress, count: number) =>
  progress.current <= count ? progress.current : progress.replayBoard;

export function decodeProgress(raw: string | null, count: number): Progress {
  const defaults = freshProgress();
  try {
    const parsed = JSON.parse(raw ?? 'null');
    if (!parsed || typeof parsed !== 'object' || ![undefined, 0, 1].includes(parsed.version)) return defaults;
    const current = positive(parsed.current) ? parsed.current : 1;
    const completed = Array.isArray(parsed.completed)
      ? [...new Set<number>(parsed.completed.filter((n: unknown) => positive(n) && n <= count))]
      : [];
    return {
      ...defaults, current, completed,
      replayBoard: positive(parsed.replayBoard) && parsed.replayBoard <= count ? parsed.replayBoard : 1,
      unlocked: Math.min(count, Math.max(1, current, ...completed.map((id) => id + 1))),
      coins: positive(parsed.coins) ? parsed.coins : 0,
      sound: typeof parsed.sound === 'boolean' ? parsed.sound : defaults.sound,
      music: typeof parsed.music === 'boolean' ? parsed.music : defaults.music,
      haptics: typeof parsed.haptics === 'boolean' ? parsed.haptics : defaults.haptics,
    };
  } catch {
    return defaults;
  }
}

export function completeLevel(progress: Progress, id: number, count: number): Progress {
  if (id !== levelIdFor(progress, count)) return progress;
  const completed = progress.completed.includes(id) ? progress.completed : [...progress.completed, id];
  return { ...progress, completed, unlocked: Math.max(progress.unlocked, Math.min(count, id + 1)) };
}

export function proceed(progress: Progress, from: number, count: number, reward: number, random = Math.random): Progress {
  if (progress.current !== from || !progress.completed.includes(levelIdFor(progress, count))) return progress;
  const current = from + 1;
  const replayBoard = current > count ? Math.floor(random() * count) + 1 : 1;
  return { ...progress, current, replayBoard, coins: progress.coins + reward };
}

export function createProgressRepository(storage: Storage, count: number) {
  let writes = Promise.resolve();
  return {
    async load() {
      try {
        return decodeProgress(await storage.getItem(storageKey), count);
      } catch {
        return freshProgress();
      }
    },
    save(progress: Progress) {
      const value = JSON.stringify(progress);
      const next = writes.then(() => storage.setItem(storageKey, value));
      writes = next.catch(() => undefined);
      return next;
    },
  };
}

