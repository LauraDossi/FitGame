import type { ReactNode } from 'react';
import { View } from 'react-native';

/** Grade de 3 colunas; completa a última linha com espaços vazios para manter o tamanho. */
export function Grid({ children }: { children: ReactNode[] }) {
  const rows: ReactNode[][] = [];
  for (let i = 0; i < children.length; i += 3) rows.push(children.slice(i, i + 3));
  return (
    <View style={{ gap: 8 }}>
      {rows.map((row, r) => (
        <View key={r} style={{ flexDirection: 'row', gap: 8 }}>
          {row.map((child, c) => (
            <View key={c} style={{ flex: 1 }}>
              {child}
            </View>
          ))}
          {Array.from({ length: 3 - row.length }, (_, k) => (
            <View key={`empty-${k}`} style={{ flex: 1 }} />
          ))}
        </View>
      ))}
    </View>
  );
}
