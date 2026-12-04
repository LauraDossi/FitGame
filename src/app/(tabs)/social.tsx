import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { HeroAvatar } from '@/components/avatar/HeroAvatar';
import { PersonCard } from '@/components/social/PersonCard';
import { Button, Empty, Field, Screen, Title, styles as ui } from '@/components/ui';
import { C } from '@/constants/theme';
import { NPC_DETAILS } from '@/game/data';
import { npcPower } from '@/game/logic';
import { listPlayers } from '@/services/players';
import { errorMessage, type PublicPlayer } from '@/services/shared';
import { useGame, useProfile } from '@/state/context';

export default function SocialScreen() {
  const p = useProfile();
  const { uid, social, toggleFollow, toggleFollowPlayer } = useGame();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [players, setPlayers] = useState<PublicPlayer[] | null>(null);
  const [error, setError] = useState('');

  // Recarrega a lista de jogadores sempre que a aba abre.
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      listPlayers()
        .then((list) => {
          if (!alive) return;
          setPlayers(list);
          setError('');
        })
        .catch((e) => {
          if (alive) setError(errorMessage(e));
        });
      return () => {
        alive = false;
      };
    }, []),
  );

  const query = q.trim().toLowerCase();
  const matches = (name: string, cls: string) => name.toLowerCase().includes(query) || cls.toLowerCase().includes(query);
  const realList = (players ?? []).filter((u) => u.uid !== uid && matches(u.user, u.cls));
  const bots = p.npcs.filter((u) => matches(u.name, u.cls));

  return (
    <Screen>
      <Title sub="Pesquise jogadores, siga e veja o perfil de cada um">Comunidade</Title>
      <Field
        value={q}
        onChangeText={setQ}
        placeholder="Pesquisar por nome ou classe"
        accessibilityLabel="Pesquisar usuários"
        autoCapitalize="none"
      />

      <Text style={ui.section}>👥 Jogadores</Text>
      {players === null && !error && <ActivityIndicator color={C.soft} style={{ paddingVertical: 12 }} />}
      {error ? <Text style={{ color: C.red, fontSize: 14 }}>{error}</Text> : null}
      {players !== null && !realList.length && (
        <Empty>{query ? 'Nenhum jogador encontrado.' : 'Ainda não há outros jogadores. Convide seus amigos!'}</Empty>
      )}
      {realList.map((u) => {
        const following = social.following.includes(u.uid);
        const followsMe = social.followers.includes(u.uid);
        return (
          <PersonCard
            key={u.uid}
            name={u.user}
            subtitle={`${u.cls} · Nv. ${u.lvl}${followsMe && !following ? ' · te segue' : ''}`}
            power={u.power}
            mutual={following && followsMe}
            avatar={<HeroAvatar eq={u.eq} look={u.look} variant="face" size={48} />}
            onOpen={() => router.push({ pathname: '/player/[uid]', params: { uid: u.uid } })}>
            <Button
              small
              variant={following ? 'muted' : 'primary'}
              label={following ? 'Seguindo' : followsMe ? 'Seguir de volta' : 'Seguir'}
              onPress={() => toggleFollowPlayer(u.uid)}
            />
            {following && followsMe && (
              <Button
                small
                variant="gold"
                label="⚔️ Desafiar"
                onPress={() => router.push({ pathname: '/challenge/new', params: { player: u.uid } })}
              />
            )}
          </PersonCard>
        );
      })}

      <View style={s.hr} />
      <Text style={ui.section}>🤖 Atletas bot</Text>
      <Text style={ui.tiny}>Treine contra eles nos desafios e duelos da arena.</Text>
      {bots.length ? (
        bots.map((u) => {
          const mutual = u.following && u.followsMe;
          const busy = p.challenges.some((c) => c.opp === u.name);
          return (
            <PersonCard
              key={u.id}
              name={u.name}
              subtitle={`${u.cls} · Nv. ${u.lvl}${u.followsMe && !u.following ? ' · te segue' : ''}`}
              power={npcPower(u)}
              mutual={mutual}
              bot
              avatar={
                NPC_DETAILS[u.id] ? (
                  <HeroAvatar eq={NPC_DETAILS[u.id].eq} look={NPC_DETAILS[u.id].look} variant="face" size={48} />
                ) : (
                  <Text style={{ fontSize: 24 }}>{u.av}</Text>
                )
              }
              onOpen={() => router.push({ pathname: '/bot/[id]', params: { id: u.id } })}>
              <Button
                small
                variant={u.following ? 'muted' : 'primary'}
                label={u.following ? 'Seguindo' : 'Seguir'}
                onPress={() => toggleFollow(u.id)}
              />
              {u.following &&
                (mutual ? (
                  <Button
                    small
                    variant="gold"
                    label={busy ? 'Em desafio' : '⚔️ Desafiar'}
                    disabled={busy}
                    onPress={() => router.push({ pathname: '/challenge/bot/[id]', params: { id: u.id } })}
                  />
                ) : (
                  <Text style={s.note}>{'Só dá para desafiar\nquem te segue de volta'}</Text>
                ))}
            </PersonCard>
          );
        })
      ) : (
        <Empty>Nenhum atleta encontrado.</Empty>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  note: { color: C.faint, fontSize: 12, textAlign: 'right' },
  hr: { height: 1, backgroundColor: C.line, marginVertical: 4 },
});
