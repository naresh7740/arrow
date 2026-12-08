import { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { art } from '../../components/art';

export const rewardDuration = 830;

function FlyingCoin({ index }: { index: number }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(withTiming(1, { duration: rewardDuration, easing: Easing.linear }));
  }, [progress]);
  const style = useAnimatedStyle(() => {
    const elapsed = progress.get() * rewardDuration - index * 30;
    const scatter = Math.min(1, Math.max(0, elapsed / 180));
    const flight = Math.min(1, Math.max(0, (elapsed - 180) / 350));
    const angle = index * 2.4;
    return {
      opacity: elapsed < 0 || flight === 1 ? 0 : 1,
      transform: [
        { translateX: Math.cos(angle) * scatter * 48 * (1 - flight) + 74 * flight },
        { translateY: Math.sin(angle) * scatter * 36 * (1 - flight) - 112 * flight },
        { scale: 1 - flight * 0.35 },
      ],
    };
  }, [index]);
  return <Animated.View pointerEvents="none" style={[styles.position, style]}>
    <Image source={art.coin} style={styles.coin} />
  </Animated.View>;
}

export function CoinReward() {
  return <View pointerEvents="none" style={styles.origin}>
    {Array.from({ length: 10 }, (_, index) => <FlyingCoin key={index} index={index} />)}
  </View>;
}
const styles = StyleSheet.create({
  origin: { position: 'absolute', left: '50%', bottom: 3 },
  position: { position: 'absolute', top: -14, left: -14 },
  coin: { width: 22, height: 22, resizeMode: 'contain' },
});
