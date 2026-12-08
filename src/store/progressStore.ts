import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { levels } from '../game/levels';
import { completeLevel, createProgressRepository, freshProgress, proceed } from '../services/progress';
import type { Progress } from '../services/progress';

interface ProgressStore {
  data: Progress;
  ready: boolean;
  load: () => Promise<void>;
  update: (change: (previous: Progress) => Progress) => void;
  win: (id: number) => void;
  next: (current: number, reward: number) => void;
}
const repository = createProgressRepository(AsyncStorage, levels.length);
let hydration: Promise<void> | undefined;

export const useProgress = create<ProgressStore>((set, get) => ({
  data: freshProgress(),
  ready: false,
  load: () => hydration ??= repository.load().then((data) => set({ data, ready: true })),
  update: (change) => {
    const previous = get().data;
    const data = change(previous);
    if (previous === data) return;
    set({ data });
    void repository.save(data).catch((error: unknown) => console.warn('Arrows progress save failed', error));
  },
  win: (id) => get().update((progress) => completeLevel(progress, id, levels.length)),
  next: (current, reward) => get().update((progress) => proceed(progress, current, levels.length, reward)),
}));

