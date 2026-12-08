import { useEffect, useRef, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useProgress } from '../store/progressStore';
import { CoinReward, rewardDuration } from '../game/animations/CoinReward';
import { ResultStars } from '../game/animations/ResultStars';
import { GameButton } from './GameButton';
import { art } from './art';

export type Panel = 'settings' | 'restart' | 'won' | 'lost';

export function GameOverlay({ panel, close, retry, next, lives, playCoin, reward }: {
  panel: Panel; close: () => void; retry: () => void; next: () => void; lives: number; playCoin: () => void; reward: number;
}) {
  const settings = useProgress((state) => state.data);
  const update = useProgress((state) => state.update);
  const [collecting, setCollecting] = useState(false);
  const rewardTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(rewardTimer.current), []);
  const collect = () => {
    if (rewardTimer.current !== undefined) return;
    setCollecting(true);
    playCoin();
    rewardTimer.current = setTimeout(next, rewardDuration);
  };
  const dismiss =  panel === 'settings' || panel === 'restart' ? close : () => undefined;
  const heading = { settings: 'SETTINGS', restart: 'RESTART', won: 'COMPLETE!', lost: 'FAIL' }[panel];

  return (
    <Modal transparent visible animationType="none" onRequestClose={dismiss} statusBarTranslucent>
      <Animated.View entering={FadeIn.duration(180)} style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} accessible={false} onPress={dismiss} />
        <Animated.View entering={ZoomIn.duration(240)} style={styles.frame} accessibilityViewIsModal>
          <Image source={art.frame} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} resizeMode="stretch" />
          <View style={styles.heading}>
            <Image source={art.title} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} resizeMode="stretch" />
            <Text accessibilityRole="header" style={styles.title}>{heading}</Text>
          </View>
          {panel === 'settings' && <>
            <View style={styles.close}><GameButton label="Close settings" base={art.close} onPress={close} width={44} height={44} /></View>
            {(['sound', 'music', 'haptics'] as const).map((key) => (
              <View key={key} style={styles.setting}>
                <Image source={key === 'haptics' ? art.haptic : art.sound} style={styles.settingIcon} />
                <Text style={styles.label}>{key === 'haptics' ? 'Haptic' : key[0].toUpperCase() + key.slice(1)}</Text>
                <Switch accessibilityLabel={key} value={settings[key]}
                  onValueChange={(value) => update((previous) => ({ ...previous, [key]: value }))} />
              </View>
            ))}
          </>}
          {panel === 'restart' && <>
            <Text style={styles.label}>Are you sure you want to restart?</Text>
            <View style={styles.actions}>
              <GameButton label="No" text="No" onPress={close} base={art.no} width={89} height={48} />
              <GameButton label="Yes" text="Yes" onPress={retry} base={art.yes} width={89} height={48} />
            </View>
          </>}
          {panel === 'won' && <>
            <Text style={styles.balance}>{settings.coins}</Text>
            <ResultStars count={lives >= 5 ? 3 : lives >= 3 ? 2 : 1} />
            <View style={styles.reward}><Image source={art.coin} style={styles.settingIcon} /><Text style={styles.label}>{'+' + reward}</Text>{collecting && <CoinReward />}</View>
            <GameButton label="Next level" onPress={collect} base={art.nextBase} icon={art.next} />
          </>}
          {panel === 'lost' && <>
            <Image source={art.fail} style={{ width: 54, height: 54, resizeMode: 'contain' }} />
            <GameButton label="Retry" onPress={retry} base={art.restartBase} icon={art.restart} />
          </>}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#16233b8c', justifyContent: 'center', alignItems: 'center' },
  frame: { width: '80%', maxWidth: 340, alignItems: 'center', padding: 22, gap: 10 },
  heading: { width: '93%', height: 46, justifyContent: 'center', alignItems: 'center', marginBottom: 5 },
  title: { color: 'white', fontSize: 22, fontFamily: 'ArrowsBold' },
  label: { color: '#253655', fontSize: 16, textAlign: 'center', fontFamily: 'ArrowsBold' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  close: { position: 'absolute', top: -8, right: -8, zIndex: 1 },
  setting: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'space-between' },
  settingIcon: { width: 28, height: 28, resizeMode: 'contain' },
  balance: { position: 'absolute', right: 26, top: 66, fontFamily: 'ArrowsBold', color: '#253655' },
  reward: { flexDirection: 'row', alignItems: 'center', gap: 5 },
});

