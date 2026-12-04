import { Text, View } from 'react-native';

import { Button, Card, Empty, Screen, styles as ui } from '@/components/ui';
import { mapById } from '@/game/data';
import { challengeLabel, fmt } from '@/game/logic';
import { useGame, useProfile } from '@/state/context';

const hhmm = (t: number) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

export default function NotificationsScreen() {
  const p = useProfile();
  const { uid, acceptInvite, declineInvite, realChallenges, realDuels, respondRealChallenge, respondRealDuel } = useGame();
  // Convites de jogadores reais (Firestore) e dos atletas bot.
  const challenges = realChallenges.filter((c) => c.status === 'pending' && c.to === uid);
  const duels = realDuels.filter((d) => d.status === 'pending' && d.to === uid);
  const empty = !challenges.length && !duels.length && !p.invites.length;

  return (
    <Screen>
      {empty && <Empty>Nenhum convite novo.</Empty>}
      {duels.map((d) => {
        const map = mapById(d.map);
        return (
          <Card key={d.id} style={[ui.row, { gap: 10 }]}>
            <View style={{ flex: 1 }}>
              <Text style={ui.h3}>🏟️ {d.fromName}</Text>
              <Text style={ui.tiny}>
                Duelo {map.at} às {hhmm(d.startAt)} · jogador
              </Text>
            </View>
            <Button small label="Aceitar" onPress={() => respondRealDuel(d, true)} />
            <Button small variant="muted" label="✕" accessibilityLabel="Recusar" onPress={() => respondRealDuel(d, false)} />
          </Card>
        );
      })}
      {challenges.map((c) => (
        <Card key={c.id} style={[ui.row, { gap: 10 }]}>
          <View style={{ flex: 1 }}>
            <Text style={ui.h3}>⚔️ {c.fromName}</Text>
            <Text style={ui.tiny}>
              {challengeLabel(c)} · aposta {fmt(c.stake)} moedas · jogador
            </Text>
          </View>
          <Button small label="Aceitar" onPress={() => respondRealChallenge(c, true)} />
          <Button small variant="muted" label="✕" accessibilityLabel="Recusar" onPress={() => respondRealChallenge(c, false)} />
        </Card>
      ))}
      {p.invites.map((n) => (
        <Card key={n.id} style={[ui.row, { gap: 10 }]}>
          <View style={{ flex: 1 }}>
            <Text style={ui.h3}>{n.from}</Text>
            <Text style={ui.tiny}>
              {challengeLabel(n)} · aposta {fmt(n.stake)} moedas · bot
            </Text>
          </View>
          <Button small label="Aceitar" onPress={() => acceptInvite(n.id)} />
          <Button small variant="muted" label="✕" accessibilityLabel="Recusar" onPress={() => declineInvite(n.id)} />
        </Card>
      ))}
    </Screen>
  );
}
