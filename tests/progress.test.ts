import { completeLevel, createProgressRepository, decodeProgress, freshProgress, levelIdFor, proceed } from '../src/services/progress';
import { createAdvertisements } from '../src/services/advertisements';

test('completion unlocks the next level and the reward can be claimed only once', () => {
  const won = completeLevel(freshProgress(), 1, 10);
  expect(won.unlocked).toBe(2);
  expect(won.completed).toEqual([1]);
  const next = proceed(won, 1, 10, 10);
  expect(next.current).toBe(2);
  expect(next.coins).toBe(10);
  expect(proceed(next, 1, 10, 10)).toBe(next);
  expect(proceed(next, 2, 10, 10)).toBe(next);
  const last = completeLevel({ ...freshProgress(), current: 10 }, 10, 10);
  const replay = proceed(last, 10, 10, 10, () => 0.72);
  expect(levelIdFor(replay, 10)).toBe(8);
  expect(decodeProgress(JSON.stringify(replay), 10).replayBoard).toBe(8);
});

test('migrates legacy values and recovers from corrupt and unknown schemas', () => {
  expect(decodeProgress('!', 10)).toEqual(freshProgress());
  expect(decodeProgress('{"version":55}', 10)).toEqual(freshProgress());
  const result = decodeProgress('{"version":0,"current":3,"completed":[1,2,2,11],"music":false}', 10);
  expect(result).toMatchObject({ current: 3, unlocked: 3, completed: [1, 2], music: false, version: 1 });
});

test('serializes writes, persists settings across repository instances, and recovers after failure', async () => {
  let saved: string | null = null;
  let failing = true;
  const storage = {
    getItem: async () => saved,
    setItem: async (_key: string, value: string) => {
      if (failing) {
        failing = false;
        throw Error('disk');
      }
      saved = value;
    },
  };
  const repository = createProgressRepository(storage, 10);
  const failed = expect(repository.save(freshProgress())).rejects.toThrow('disk');
  const persisted = repository.save({ ...freshProgress(), sound: false, music: false, haptics: false });
  await failed;
  await persisted;
  expect(await createProgressRepository(storage, 10).load()).toMatchObject({ sound: false, music: false, haptics: false });
});

test('missing storage safely starts a new game', async () => {
  const repository = createProgressRepository({
    getItem: async () => { throw Error('unavailable'); },
    setItem: async () => undefined,
  }, 10);
  expect(await repository.load()).toEqual(freshProgress());
});

test('advertisements are disabled by default and never start during arrow movement', async () => {
  expect(await createAdvertisements().showAtResult(() => false)).toBe(false);
  const showInterstitial = jest.fn(async () => undefined);
  const ads = createAdvertisements({ showInterstitial, consentGranted: async () => true });
  expect(await ads.showAtResult(() => true)).toBe(false);
  expect(showInterstitial).not.toHaveBeenCalled();
  const first = ads.showAtResult(() => false);
  expect(await ads.showAtResult(() => false)).toBe(false);
  expect(await first).toBe(true);
  expect(showInterstitial).toHaveBeenCalledTimes(1);
});
