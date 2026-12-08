import { Image, StyleSheet, Text, View } from 'react-native';
import { GameButton } from './GameButton';
import { art } from './art';

export function GameHud({ number, lives, total, restart, settings }: {
  number: number; lives: number; total: number; restart: () => void; settings: () => void;
}) {
  return (
    <View pointerEvents="box-none" style={styles.hud}>
      <View style={styles.controls} pointerEvents="box-none">
        <GameButton label="Restart" base={art.restartBase} icon={art.restart} onPress={restart} width={40} height={40} />
        <GameButton label="Settings" base={art.settingsBase} icon={art.settings} onPress={settings} width={42} height={44} />
      </View>
      <View style={styles.level}>
        <Image source={art.level} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} resizeMode="stretch" tintColor="#2e86ed" />
        <Text style={styles.levelText}>Level {number}</Text>
      </View>
      <View style={styles.hearts} accessible accessibilityLabel={lives + ' of ' + total + ' lives'}>
        {Array.from({ length: total }, (_, i) => <Image key={i} source={i < lives ? art.redheart : art.heart} style={styles.heart} />)}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  hud: { ...StyleSheet.absoluteFillObject },
  controls: { position: 'absolute', left: 16, top: 10, gap: 7 },
  level: { position: 'absolute', right: 10, top: 20, width: 92, height: 28, alignItems: 'center', justifyContent: 'center' },
  levelText: { color: '#fff', fontSize: 13, fontFamily: 'ArrowsBold' },
  hearts: { alignSelf: 'center', marginTop: 68, padding: 5, gap: 4, flexDirection: 'row', borderRadius: 6, backgroundColor: '#2e86ed' },
  heart: { width: 31, height: 43, resizeMode: 'contain' },
});

