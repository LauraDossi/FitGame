import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui';
import { STYLES, type Fighter, type StyleId } from '@/game/battle';

/** Cores dos botões de golpe por estilo de luta. */
const STYLE_COLORS: Record<StyleId, [string, string]> = {
  arcano: ['#5f3dc4', '#1c7ed6'],
  lamina: ['#343a40', '#1971c2'],
  furia: ['#c92a2a', '#e8590c'],
  sombra: ['#212529', '#6741d9'],
  sangue: ['#5c0f2a', '#c2255c'],
};

/**
 * Botões de golpe do lutador. Na luta contra jogador também mostra a espera pelo golpe do oponente
 * (`waiting`) e o golpe já enviado neste turno (`pending`).
 */
export function MovePad({
  fighter,
  busy,
  over,
  oppName,
  waiting,
  canClaim,
  pending,
  onMove,
  onClaim,
}: {
  fighter: Fighter;
  busy: boolean;
  /** A luta acabou: nada pode ser tocado. */
  over: boolean;
  oppName: string;
  waiting?: boolean;
  canClaim?: boolean;
  pending?: string;
  onMove: (moveId: string) => void;
  onClaim?: () => void;
}) {
  if (waiting)
    return (
      <View style={[s.moves, s.waitBox]}>
        <Text style={s.waitText}>⏳ Aguardando {oppName} escolher o golpe…</Text>
        {canClaim && onClaim && <Button small label="🏆 Reivindicar vitória" onPress={onClaim} />}
      </View>
    );
  if (pending && !busy)
    return (
      <View style={[s.moves, s.waitBox]}>
        <Button label={`⏳ Golpe já escolhido · aguardar ${oppName}`} onPress={() => onMove(pending)} style={{ alignSelf: 'stretch' }} />
      </View>
    );
  return (
    <View style={s.moves}>
      {STYLES[fighter.style].moves.map((m) => {
        const cd = fighter.cooldowns[m.id];
        return (
          <Pressable
            key={m.id}
            onPress={() => onMove(m.id)}
            disabled={busy || !!cd || over}
            accessibilityLabel={`Golpe ${m.name}`}
            style={({ pressed }) => [s.moveWrap, pressed && { transform: [{ scale: 0.96 }] }]}>
            <LinearGradient
              colors={STYLE_COLORS[fighter.style]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[s.move, busy && !cd && { opacity: 0.6 }]}>
              <Text style={s.moveIcon}>{m.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.moveName} numberOfLines={1}>
                  {m.name}
                </Text>
                <Text style={s.moveDesc} numberOfLines={1}>
                  {m.desc}
                </Text>
              </View>
              {!!cd && (
                <View style={s.cooldown}>
                  <Text style={s.cooldownText}>⏳ {cd}</Text>
                </View>
              )}
            </LinearGradient>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  moves: { flex: 1.5, flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  moveWrap: { flexBasis: '48%', flexGrow: 1 },
  move: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
  },
  moveIcon: { fontSize: 22 },
  moveName: { color: '#fff', fontWeight: '800', fontSize: 15 },
  moveDesc: { color: 'rgba(255,255,255,0.75)', fontSize: 12 },
  cooldown: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.62)', alignItems: 'center', justifyContent: 'center' },
  cooldownText: { color: '#fff', fontWeight: '900', fontSize: 16 },
  waitBox: { alignItems: 'center', justifyContent: 'center', gap: 6 },
  waitText: { color: '#fff', fontWeight: '700', fontSize: 15, textAlign: 'center' },
});
