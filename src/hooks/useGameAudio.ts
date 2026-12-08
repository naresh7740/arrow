import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect } from 'react';
import { AppState } from 'react-native';
import { useProgress } from '../store/progressStore';

export function useGameAudio() {
  const movement = useAudioPlayer(require('../../assets/audio/move.wav'));
  const collision = useAudioPlayer(require('../../assets/audio/collision.wav'));
  const win = useAudioPlayer(require('../../assets/audio/game_win.wav'));
  const lose = useAudioPlayer(require('../../assets/audio/game_lose.wav'));
  const open = useAudioPlayer(require('../../assets/audio/ui_open.mp3'));
  const close = useAudioPlayer(require('../../assets/audio/ui_close.wav'));
  const confirm = useAudioPlayer(require('../../assets/audio/ui_confirm.mp3'));
  const coin = useAudioPlayer(require('../../assets/audio/coin_tick.wav'));
  const next = useAudioPlayer(require('../../assets/audio/ui_click.mp3'));
  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: false, shouldPlayInBackground: false, interruptionMode: 'duckOthers' }).catch(() => undefined);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') [movement, collision, win, lose, open, close, confirm, next, coin].forEach((player) => player.pause());
    });
    return () => subscription.remove();
  }, [movement, collision, win, lose, open, close, confirm, next, coin]);

  return useCallback((name: 'move' | 'collision' | 'win' | 'lose' | 'open' | 'close' | 'confirm' | 'next' | 'coin') => {
    const { sound, haptics } = useProgress.getState().data;
    if (AppState.currentState === 'background') return;
    if (sound) {
      const player = { move: movement, collision, win, lose, open, close, confirm, next, coin }[name];
      void player.seekTo(0).then(() => {
        if (AppState.currentState === 'active' && useProgress.getState().data.sound) player.play();
      }).catch(() => undefined);
    }
    if (haptics && name !== 'coin') {
      const type = name === 'win' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error;
      const feedback = name === 'win' || name === 'lose' ? Haptics.notificationAsync(type) : Haptics.selectionAsync();
      void feedback.catch(() => undefined);
    }
  }, [movement, collision, win, lose, open, close, confirm, next, coin]);
}

