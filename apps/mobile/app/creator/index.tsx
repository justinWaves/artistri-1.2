import { StyleSheet, Text, View } from 'react-native';

export default function CreatorScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>Creator companion</Text>
      <Text style={styles.title}>Capture process.</Text>
      <Text style={styles.body}>
        Future home of: process video capture, draft notes, and quick uploads. Phase 4 of the
        roadmap.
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
