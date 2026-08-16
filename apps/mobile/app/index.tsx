import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { CreatorSchema } from '@artistri/schemas';

/**
 * Mobile home screen.
 *
 * We import a Zod schema from the workspace package to prove monorepo
 * sharing works end-to-end. The actual product UI ships later (Phase 4 —
 * creator companion app: process capture, draft notes, notifications).
 */
export default function HomeScreen() {
  // Verify the shared schema actually loads at runtime.
  const sampleSchemaName = CreatorSchema.shape.artist_name._def.typeName;

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>Mobile · placeholder</Text>
      <Text style={styles.title}>Artistrí</Text>
      <Text style={styles.body}>
        The full mobile product is Phase 4. This shell exists to prove the monorepo can ship a
        future creator companion app from the same shared packages as the web.
      </Text>

      <View style={styles.linkBlock}>
        <Link href="/discover" style={styles.link}>
          → Discover (placeholder)
        </Link>
        <Link href="/creator" style={styles.link}>
          → Creator (placeholder)
        </Link>
      </View>

      <Text style={styles.proof}>
        Shared schema check: CreatorSchema.shape.artist_name → {sampleSchemaName}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 48,
    backgroundColor: '#F8F4EA',
  },
  eyebrow: {
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: '#857A6E',
  },
  title: {
    marginTop: 12,
    fontSize: 40,
    fontWeight: '700',
    color: '#0F0E0C',
    letterSpacing: -1,
  },
  body: {
    marginTop: 16,
    fontSize: 16,
    lineHeight: 24,
    color: '#3D362D',
  },
  linkBlock: {
    marginTop: 32,
    gap: 8,
  },
  link: {
    fontSize: 16,
    color: '#0F0E0C',
    fontWeight: '500',
  },
  proof: {
    marginTop: 'auto',
    paddingVertical: 24,
    fontSize: 11,
    color: '#857A6E',
    fontFamily: 'Menlo',
  },
});
