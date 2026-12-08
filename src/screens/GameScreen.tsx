import { Canvas, Fill, Picture, RadialGradient, vec } from '@shopify/react-native-skia';
import { useFonts } from 'expo-font';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GameHud } from '../components/GameHud';
import { GameOverlay } from '../components/GameOverlay';
import type { Panel } from '../components/GameOverlay';
import { Game } from '../game/engine/Game';
import { levels } from '../game/levels';
import { drawBoard } from '../game/rendering/picture';
import { createViewport } from '../game/rendering/viewport';
import { useGameAudio } from '../hooks/useGameAudio';
import { levelIdFor } from '../services/progress';
import { useProgress } from '../store/progressStore';
import type { Level } from '../types/game';

function Attempt({ number, level, play }: { number: number; level: Level; play: ReturnType<typeof useGameAudio> }) {
  const [game, setGame] = useState(() => new Game(level));
  const [lives, setLives] = useState(level.lives);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [foreground, setForeground] = useState(AppState.currentState === 'active' || AppState.currentState == null);
  const [livesVisible, setLivesVisible] = useState(true);
  const [initialPicture] = useState(() => drawBoard(game, 1, 1));
  const picture = useSharedValue(initialPicture);
  const frame = useRef<number | undefined>(undefined);
  const resultDelay = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { width, height } = size;

  const redraw = useCallback(() => {
    if (width > 0 && height > 0) picture.set(drawBoard(game, width, height));
  }, [game, width, height, picture]);

  useEffect(() => {
    redraw();
  }, [redraw]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => setForeground(state === 'active'));
    return () => subscription.remove();
  }, []);
  useEffect(() => () => {
    if (resultDelay.current !== undefined) clearTimeout(resultDelay.current);
  }, [game]);

  const simulate = useCallback(() => {
    if (frame.current !== undefined || !foreground || panel || !game.active) return;
    let previous = performance.now();
    const render = (time: number) => {
      frame.current = undefined;
      game.advance((time - previous) / 1000);
      previous = time;
      redraw();
      setLives(game.lives);
      for (const event of game.drainEvents()) {
        if (event === 'collision') {
          play('collision');
          play('move');
        } else if (event === 'win' || event === 'lose') {
          if (event === 'win') useProgress.getState().win(level.id);
          resultDelay.current = setTimeout(() => {
            play(event);
            setLivesVisible(false);
            setPanel(event === 'win' ? 'won' : 'lost');
          }, 500);
        } else {
          play(event);
        }
      }
      if (game.active) frame.current = requestAnimationFrame(render);
    };
    frame.current = requestAnimationFrame(render);
  }, [foreground, panel, game, redraw, play, level.id]);

  useEffect(() => {
    simulate();
    return () => {
      if (frame.current !== undefined) cancelAnimationFrame(frame.current);
      frame.current = undefined;
    };
  }, [simulate]);

  const close = () => {
    play('close');
    setPanel(null);
  };
  const open = useCallback((target: 'settings' | 'restart') => {
    if (game.result !== 'playing') return;
    play('open');
    setPanel(target);
  }, [game, play]);
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (game.result === 'playing') open('restart');
      return true;
    });
    return () => subscription.remove();
  }, [game, open]);

  const retry = () => {
    play('confirm');
    setGame(new Game(level));
    setLives(level.lives);
    setLivesVisible(true);
    setPanel(null);
  };
  const tap = Gesture.Tap().runOnJS(true).onEnd(({ x, y }, success) => {
    if (success && !panel && foreground && width > 0 && height > 0 &&
        game.tap(createViewport(level.bounds, width, height).toWorld([x, y]))) {
      for (const event of game.drainEvents()) play(event);
      simulate();
    }
  });

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.board} onLayout={({ nativeEvent }) => {
        const next = nativeEvent.layout;
        setSize((before) => before.width === next.width && before.height === next.height
          ? before : { width: next.width, height: next.height });
      }}>
        <GestureDetector gesture={tap}>
          <View style={StyleSheet.absoluteFill} collapsable={false}>
            <Canvas style={StyleSheet.absoluteFill}>
              <Fill><RadialGradient c={vec(width / 2, height / 2)} r={Math.max(1, height * 0.7)} colors={['#f4efe9', '#eae4dd']} /></Fill>
              <Picture picture={picture} />
            </Canvas>
          </View>
        </GestureDetector>
        {livesVisible && <GameHud number={number} lives={lives} total={level.lives}
          restart={() => open('restart')} settings={() => open('settings')} />}
      </View>
      {panel && <GameOverlay reward={level.winCoins} playCoin={() => play('coin')} panel={panel} lives={lives} close={close} retry={retry} next={() => {
        play('next');
        useProgress.getState().next(number, level.winCoins);
      }} />}
    </SafeAreaView>
  );
}

export default function GameScreen() {
  const play = useGameAudio();
  const [fonts, fontError] = useFonts({ ArrowsBold: require('../../assets/fonts/BalooBhaijaan-Regular.ttf') });
  const ready = useProgress((state) => state.ready);
  const load = useProgress((state) => state.load);
  const number = useProgress((state) => state.data.current);
  const id = useProgress((state) => levelIdFor(state.data, levels.length));
  useEffect(() => { void load(); }, [load]);
  if (!ready || (!fonts && !fontError)) return <View style={styles.safe} />;
  return <Attempt key={number} number={number} play={play} level={levels[id - 1]} />;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#eee8e1' },
  board: { flex: 1 },
});

