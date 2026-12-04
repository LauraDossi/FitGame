import { Link, Stack } from 'expo-router';
import { Text, View } from 'react-native';

import { styles } from '@/components/ui';
import { C } from '@/constants/theme';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Ops!' }} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: C.ink, gap: 12 }}>
        <Text style={styles.title}>Essa tela não existe.</Text>
        <Link href="/" style={{ color: C.soft, fontWeight: '700' }}>
          Voltar para o início
        </Link>
      </View>
    </>
  );
}
