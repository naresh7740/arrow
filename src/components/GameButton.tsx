import { Image, Pressable, StyleSheet, Text } from 'react-native';
import type { ImageSourcePropType } from 'react-native';

export function GameButton({ label, onPress, base, icon, text, width = 52, height = 52 }: {
  label: string; onPress: () => void; base: ImageSourcePropType; icon?: ImageSourcePropType;
  text?: string; width?: number; height?: number;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => [styles.button, { width, height, transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
      <Image source={base} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} resizeMode="stretch" />
      {icon && <Image source={icon} style={{ width: height * 0.5, height: height * 0.5 }} resizeMode="contain" />}
      {text && <Text style={styles.text}>{text}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center' },
  text: { color: '#fff', fontFamily: 'ArrowsBold', fontSize: 17 },
});

