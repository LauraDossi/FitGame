import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { ArenaBackground } from '@/components/arena/Arena';
import { HeroAvatar } from '@/components/avatar/HeroAvatar';
import { Button, styles as ui } from '@/components/ui';
import { C } from '@/constants/theme';
import { mapById, NPC_DETAILS } from '@/game/data';
import { duelStage, otherOf, realDuelStage } from '@/game/logic';
import type { Duel, RealDuel } from '@/game/types';
import { useGame, useProfile } from '@/state/context';

const hhmm = (t: number) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const countdown = (ms: number) => {
  const t = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(t / 3600);
  const mm = String(Math.floor((t % 3600) / 60)).padStart(2, '0');
  const ss = String(t % 60).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};

/** Duelos na arena: marcar, confirmar presença e entrar na luta. */
export function DuelSection({ now }: { now: number }) {
  const p = useProfile();
  const router = useRouter();
  const { uid, realDuels } = useGame();
  const duels = p.duels ?? [];
  const open = duels.filter((d) => d.status === 'pending' || d.status === 'scheduled');
  const past = duels.filter((d) => d.status === 'finished' || d.status === 'expired').slice(0, 3);
  // Duelos contra jogadores reais: os em andamento e os 3 últimos encerrados.
  const byNewest = [...realDuels].sort((a, b) => b.createdAt - a.createdAt);
  const realOpen = byNewest.filter((d) => ['pending', 'scheduled', 'fighting'].includes(d.status));
  const realPast = byNewest.filter((d) => ['finished', 'expired', 'declined'].includes(d.status)).slice(0, 3);

  return (
    <View style={{ gap: 10 }}>
      <Text style={[ui.section, { color: C.gold }]}>🏟️ Duelos na arena</Text>
      <Button label="⚔️ Desafiar para um duelo" onPress={() => router.push('/duel/new')} />
      {uid && realOpen.map((d) => <RealDuelCard key={d.id} d={d} me={uid} now={now} />)}
      {open.map((d) => (
        <DuelCard key={d.id} d={d} now={now} />
      ))}
      {uid && realPast.map((d) => <RealDuelResult key={d.id} d={d} me={uid} />)}
      {past.map((d) => (
        <DuelResult key={d.id} d={d} />
      ))}
    </View>
  );
}

function DuelCard({ d, now }: { d: Duel; now: number }) {
  const p = useProfile();
  const { cancelDuel, setDuelReady } = useGame();
  const router = useRouter();
  const npc = p.npcs.find((n) => n.id === d.opp);
  const details = NPC_DETAILS[d.opp];
  const map = mapById(d.map);
  const stage = duelStage(d, now);
  const oppReady = now >= d.oppReadyAt;
  const name = npc?.name ?? 'Oponente';

  return (
    <View style={s.card}>
      <View style={s.banner}>
        <ArenaBackground map={d.map} style={StyleSheet.absoluteFill} />
        <View style={s.bannerRow}>
          <View style={s.face}>{details && <HeroAvatar eq={details.eq} look={details.look} variant="face" size={46} />}</View>
          <View style={{ flex: 1 }}>
            <Text style={s.vs}>Você vs {name}</Text>
            <Text style={s.mapLine}>
              {map.icon} {map.name} · {hhmm(d.startAt)}
            </Text>
          </View>
        </View>
      </View>

      <View style={s.body}>
        {stage === 'pending' && <Text style={ui.small}>⏳ Aguardando {name} aceitar o duelo…</Text>}
        {stage === 'waiting' && (
          <Text style={ui.small}>
            Começa em <Text style={s.strong}>{countdown(d.startAt - now)}</Text>. No horário, confirme que está pronto.
          </Text>
        )}
        {stage === 'readyCheck' && (
          <>
            <Text style={[ui.small, { color: C.text }]}>É hora da luta! Os dois precisam confirmar.</Text>
            <View style={s.readyRow}>
              <Text style={s.ready}>{d.meReady ? '✅' : '⬜'} Você</Text>
              <Text style={s.ready}>
                {oppReady ? '✅' : '⏳'} {name}
              </Text>
            </View>
          </>
        )}
        {stage === 'fight' && <Text style={[ui.small, { color: '#69db7c' }]}>✅ Os dois estão prontos!</Text>}

        <View style={s.actions}>
          {(stage === 'pending' || stage === 'waiting') && (
            <Button small variant="danger" label="Cancelar" onPress={() => cancelDuel(d.id)} style={{ flex: 1 }} />
          )}
          {stage === 'readyCheck' && !d.meReady && (
            <Button label="✋ Estou pronto" onPress={() => setDuelReady(d.id)} style={{ flex: 1 }} />
          )}
          {stage === 'readyCheck' && d.meReady && (
            <Button variant="muted" label={`Aguardando ${name}…`} disabled style={{ flex: 1 }} />
          )}
          {stage === 'fight' && (
            <Button label="⚔️ Entrar na arena" onPress={() => router.push({ pathname: '/duel/[id]', params: { id: d.id } })} style={{ flex: 1 }} />
          )}
        </View>
      </View>
    </View>
  );
}

function DuelResult({ d }: { d: Duel }) {
  const p = useProfile();
  const name = p.npcs.find((n) => n.id === d.opp)?.name ?? 'Oponente';
  const map = mapById(d.map);
  if (d.status === 'expired')
    return (
      <View style={s.past}>
        <Text style={ui.small}>
          ⌛ Duelo com {name} ({map.name}) expirou
        </Text>
      </View>
    );
  const won = !!d.result?.won;
  return (
    <View style={s.past}>
      <Text style={[ui.small, { flex: 1 }]}>
        {won ? '🏆 Vitória sobre' : '💀 Derrota para'} {name} · {map.icon} {map.name}
      </Text>
      <Text style={{ color: won ? '#69db7c' : C.red, fontWeight: '800', fontSize: 14, flexShrink: 0 }}>
        {won ? '+' : '−'}
        {d.result?.points ?? 0} de poder
      </Text>
    </View>
  );
}

/** Duelo contra outro jogador: convite, confirmação dos dois e entrada na arena. */
function RealDuelCard({ d, me, now }: { d: RealDuel; me: string; now: number }) {
  const { mutuals, respondRealDuel, cancelRealDuel, readyRealDuel } = useGame();
  const router = useRouter();
  const other = otherOf(d, me);
  const pub = mutuals.find((u) => u.uid === other.uid);
  const map = mapById(d.map);
  const stage = realDuelStage(d, me, now);

  return (
    <View style={s.card}>
      <View style={s.banner}>
        <ArenaBackground map={d.map} style={StyleSheet.absoluteFill} />
        <View style={s.bannerRow}>
          <View style={s.face}>{pub && <HeroAvatar eq={pub.eq} look={pub.look} variant="face" size={46} />}</View>
          <View style={{ flex: 1 }}>
            <Text style={s.vs}>Você vs {other.name}</Text>
            <Text style={s.mapLine}>
              {map.icon} {map.name} · {hhmm(d.startAt)} · Jogador
            </Text>
          </View>
        </View>
      </View>

      <View style={s.body}>
        {stage === 'invite' && <Text style={[ui.small, { color: C.text }]}>{other.name} chamou você para um duelo!</Text>}
        {stage === 'sent' && <Text style={ui.small}>⏳ Aguardando {other.name} aceitar o duelo…</Text>}
        {stage === 'waiting' && (
          <Text style={ui.small}>
            Começa em <Text style={s.strong}>{countdown(d.startAt - now)}</Text>. No horário, os dois confirmam que estão prontos.
          </Text>
        )}
        {stage === 'readyCheck' && (
          <>
            <Text style={[ui.small, { color: C.text }]}>É hora da luta! Os dois precisam confirmar.</Text>
            <View style={s.readyRow}>
              <Text style={s.ready}>{d.ready?.[me] ? '✅' : '⬜'} Você</Text>
              <Text style={s.ready}>
                {d.ready?.[other.uid] ? '✅' : '⏳'} {other.name}
              </Text>
            </View>
          </>
        )}
        {stage === 'fight' && <Text style={[ui.small, { color: '#69db7c' }]}>✅ Os dois estão prontos: a luta começou!</Text>}

        <View style={s.actions}>
          {stage === 'invite' && (
            <>
              <Button small variant="muted" label="Recusar" onPress={() => respondRealDuel(d, false)} style={{ flex: 1 }} />
              <Button small label="Aceitar" onPress={() => respondRealDuel(d, true)} style={{ flex: 1 }} />
            </>
          )}
          {(stage === 'sent' || stage === 'waiting') && (
            <Button small variant="danger" label="Cancelar" onPress={() => cancelRealDuel(d)} style={{ flex: 1 }} />
          )}
          {stage === 'readyCheck' && !d.ready?.[me] && <Button label="✋ Estou pronto" onPress={() => readyRealDuel(d)} style={{ flex: 1 }} />}
          {stage === 'readyCheck' && d.ready?.[me] && (
            <Button variant="muted" label={`Aguardando ${other.name}…`} disabled style={{ flex: 1 }} />
          )}
          {stage === 'fight' && (
            <Button label="⚔️ Entrar na arena" onPress={() => router.push({ pathname: '/duel/[id]', params: { id: d.id } })} style={{ flex: 1 }} />
          )}
        </View>
      </View>
    </View>
  );
}

function RealDuelResult({ d, me }: { d: RealDuel; me: string }) {
  const other = otherOf(d, me).name;
  const map = mapById(d.map);
  if (d.status !== 'finished')
    return (
      <View style={s.past}>
        <Text style={ui.small}>
          {d.status === 'declined' ? `✖️ ${other} recusou o duelo` : `⌛ Duelo com ${other} (${map.name}) expirou`}
        </Text>
      </View>
    );
  const won = d.winner === me;
  return (
    <View style={s.past}>
      <Text style={[ui.small, { flex: 1 }]}>
        {won ? '🏆 Vitória sobre' : '💀 Derrota para'} {other} · {map.icon} {map.name}
      </Text>
      <Text style={{ color: won ? '#69db7c' : C.red, fontWeight: '800', fontSize: 14, flexShrink: 0 }}>
        {won ? '+' : '−'}
        {d.points ?? 0} de poder
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1, borderColor: 'rgba(251,191,36,0.35)', backgroundColor: C.panel, overflow: 'hidden' },
  banner: { height: 78, justifyContent: 'center' },
  bannerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, backgroundColor: 'rgba(0,0,0,0.35)', paddingVertical: 8 },
  face: { width: 46, height: 46, borderRadius: 23, overflow: 'hidden', backgroundColor: 'rgba(109,40,217,0.5)', borderWidth: 2, borderColor: C.gold },
  vs: { color: '#fff', fontWeight: '800', fontSize: 16 },
  mapLine: { color: '#f1f3f5', fontSize: 13 },
  body: { padding: 12, gap: 8 },
  strong: { color: C.text, fontWeight: '800' },
  readyRow: { flexDirection: 'row', gap: 16 },
  ready: { color: C.text, fontSize: 14, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 8 },
  past: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.panel,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.line,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
