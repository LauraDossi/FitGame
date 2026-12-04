import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { styles as ui } from '@/components/ui';
import { C } from '@/constants/theme';
import { fmt } from '@/game/logic';

/** Linha da lista do Social: avatar, nome, etiquetas (Mútuo/Bot), poder e botões à direita (`children`). */
export function PersonCard({
  name,
  subtitle,
  power,
  mutual,
  bot,
  avatar,
  onOpen,
  children,
}: {
  name: string;
  subtitle: string;
  power: number;
  mutual: boolean;
  bot?: boolean;
  avatar: ReactNode;
  onOpen: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      onPress={onOpen}
      accessibilityLabel={`Ver perfil de ${name}`}
      style={({ pressed }) => [ui.card, s.row, pressed && { opacity: 0.8 }]}>
      <View style={s.avatar}>{avatar}</View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={[ui.row, { gap: 6 }]}>
          <Text style={[ui.h3, { flexShrink: 1 }]} numberOfLines={1}>
            {name}
          </Text>
          {mutual && <Text style={s.tag}>Mútuo</Text>}
          {bot && <Text style={[s.tag, s.botTag]}>Bot</Text>}
        </View>
        <Text style={ui.small}>{subtitle}</Text>
        <Text style={s.power}>⚡ Poder {fmt(power)}</Text>
      </View>
      <View style={{ gap: 6, alignItems: 'flex-end' }}>{children}</View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(109,40,217,0.35)',
    borderColor: C.line,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  tag: {
    flexShrink: 0,
    fontSize: 11,
    fontWeight: '700',
    color: C.soft,
    backgroundColor: 'rgba(139,92,246,0.25)',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    overflow: 'hidden',
  },
  botTag: { color: '#a5d8ff', backgroundColor: 'rgba(116,192,252,0.18)' },
  power: { color: C.gold, fontSize: 13, fontWeight: '700', marginTop: 2 },
});
