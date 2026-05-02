import { useEffect, useRef } from 'react';
import { Audio } from 'expo-av';
import { StatusBar } from 'expo-status-bar';
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

/** Mỗi phím: màu + file WAV (quãng tám 4: Đô–Si) */
const XYLOPHONE_KEYS = [
  { color: '#E74C3C', source: require('./assets/sounds/c4.wav') },
  { color: '#E67E22', source: require('./assets/sounds/d4.wav') },
  { color: '#F1C40F', source: require('./assets/sounds/e4.wav') },
  { color: '#2ECC71', source: require('./assets/sounds/f4.wav') },
  { color: '#3498DB', source: require('./assets/sounds/g4.wav') },
  { color: '#9B59B6', source: require('./assets/sounds/a4.wav') },
  { color: '#8E44AD', source: require('./assets/sounds/b4.wav') },
] as const;

export default function App() {
  const soundsRef = useRef<(Audio.Sound | null)[]>([]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
        });

        const loaded: (Audio.Sound | null)[] = [];
        for (const key of XYLOPHONE_KEYS) {
          if (cancelled) break;
          const { sound } = await Audio.Sound.createAsync(key.source, {
            shouldPlay: false,
          });
          loaded.push(sound);
        }
        if (!cancelled) {
          soundsRef.current = loaded;
        } else {
          await Promise.all(loaded.map((s) => s?.unloadAsync()));
        }
      } catch (e) {
        console.error('Không tải được âm thanh:', e);
      }
    })();

    return () => {
      cancelled = true;
      soundsRef.current.forEach((s) => {
        void s?.unloadAsync();
      });
      soundsRef.current = [];
    };
  }, []);

  const playKey = async (index: number) => {
    const sound = soundsRef.current[index];
    if (!sound) return;
    try {
      const status = await sound.getStatusAsync();
      if (!status.isLoaded) return;
      await sound.replayAsync();
    } catch (e) {
      console.error('Lỗi phát âm thanh:', e);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Text style={styles.title}>Xylophone</Text>
        <Text style={styles.subtitle}>
          
        </Text>
      </View>
      <View style={styles.keysColumn}>
        {XYLOPHONE_KEYS.map((key, index) => (
          <Pressable
            key={index}
            accessibilityRole="button"
            accessibilityLabel={`Thanh màu ${index + 1}`}
            onPress={() => void playKey(index)}
            style={({ pressed }) => [
              styles.keyBar,
              { backgroundColor: key.color },
              pressed && styles.keyPressed,
            ]}
          />
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#eee',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#aaa',
    lineHeight: 22,
  },
  keysColumn: {
    flex: 1,
    flexDirection: 'column',
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 8,
  },
  keyBar: {
    flex: 1,
    width: '100%',
    borderRadius: 10,
    minHeight: 36,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  keyPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
});
