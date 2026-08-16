import { StyleSheet, Text, View } from 'react-native';
import type { DiscoveryItem } from '@artistri/types';

export default function DiscoverScreen() {
  // Type-only import proof: lets us reuse the same view model the web uses.
  const sample: Pick<DiscoveryItem, never> = {};
  void sample;

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>Discover</Text>
      <Text style={styles.title}>Curated works</Text>
      <Text style={styles.body}>
        The web app is the primary surface for discovery. This screen exists to confirm
        navigation and shared types compile cleanly on React Native.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#F8F4EA' },
  eyebrow: {
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: '#857A6E',
  },
  title: {
    marginTop: 12,
    fontSize: 32,
    fontWeight: '700',
    color: '#0F0E0C',
    letterSpacing: -0.5,
  },
  body: { marginTop: 16, fontSize: 16, lineHeight: 24, color: '#3D362D' },
});
