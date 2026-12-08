import { StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';
import { art } from '../../components/art';

const colors = ['#eb5452', '#52a6f2', '#ffc649', '#5fc962', '#bd6ce9'];

export function ResultStars({ count }: { count: number }) {
  return (
    <View accessible accessibilityLabel={count + ' stars'} style={styles.container}>
      {Array.from({ length: 12 }, (_, index) => (
        <Animated.View key={index} entering={FadeInUp.delay(index * 20).duration(500)} style={{
          position: 'absolute', left: (index * 31) % 174, top: (index * 13) % 61, backgroundColor: colors[index % colors.length],
          width: 5, height: 8, transform: [{ rotate: index * 32 + 'deg' }],
        }} />
      ))}
      {[0, 1, 2].map((index) => <Animated.Image key={index} entering={ZoomIn.delay(index * 100)}
        source={art.star} style={{ width: 49, height: 49, opacity: index < count ? 1 : 0.25 }} />)}
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flexDirection: 'row', gap: 8, alignItems: 'center', height: 82, justifyContent: 'center' },
});

