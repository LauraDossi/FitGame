import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArenaBackground } from '@/components/arena/Arena';
import { Aura, Fx, FX_MS, MOVE_FX, ShieldBubble, StunStars, type FxItem, type NewFx, type Point } from '@/components/arena/BattleFx';
import { DuelMessage, DuelResult } from '@/components/arena/DuelResult';
import { FighterBar } from '@/components/arena/FighterBar';
import { FloatText, type Float } from '@/components/arena/FloatText';
import { MovePad } from '@/components/arena/MovePad';
import { HeroAvatar } from '@/components/avatar/HeroAvatar';
import { C } from '@/constants/theme';
import {
  classForSkin,
  duelPoints,
  flipBattle,
  flipEvent,
  makeFighter,
  playRound,
  replayRealDuel,
  roundRng,
  type Battle,
  type BattleEvent,
  type Side,
} from '@/game/battle';
import { mapById, NPC_DETAILS } from '@/game/data';
import { duelStage, heroLook, heroPower, heroStats, npcPower, otherOf } from '@/game/logic';
import { haptic } from '@/lib/haptics';
import { useGame, useProfile } from '@/state/context';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const run = (a: Animated.CompositeAnimation) => new Promise<void>((r) => a.start(() => r()));
const other = (s: Side): Side => (s === 'me' ? 'opp' : 'me');
/** Sem resposta do oponente por este tempo, dá para reivindicar a vitória. */
const CLAIM_AFTER_MS = 90_000;

type Status = {
  guard: boolean;
  evade: boolean;
  buff: boolean;
  stunned: boolean;
};
const CLEAR: Status = {
  guard: false,
  evade: false,
  buff: false,
  stunned: false,
};


export default function DuelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = useProfile();
  const { finishDuel, uid, realDuels, sendDuelMove, endRealDuel } = useGame();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height: winH } = useWindowDimensions();

  // Duelo contra jogador real (Firestore) ou contra bot (perfil local).
  const real = uid ? realDuels.find((d) => d.id === id) : undefined;
  const duel = real ? undefined : p.duels?.find((d) => d.id === id);
  const npc = duel && p.npcs.find((n) => n.id === duel.opp);
  const details = npc && NPC_DETAILS[npc.id];
  // Na luta real, o lado canônico "me" é quem desafiou; quem foi desafiado vê tudo espelhado.
  const mySide: Side = real && uid === real.to ? 'opp' : 'me';
  const oppUid = real && uid ? otherOf(real, uid).uid : '';
  const oppFighter = real?.fighters?.[oppUid];

  const [battle, setBattle] = useState<Battle | null>(() => {
    if (real) {
      const canon = replayRealDuel(real);
      return canon && (mySide === 'me' ? canon : flipBattle(canon));
    }
    return duel && npc && details
      ? {
          me: makeFighter({
            name: p.user,
            cls: classForSkin(p.eq.skin),
            stats: heroStats(p).total,
            power: heroPower(p),
            eq: p.eq,
          }),
          opp: makeFighter({
            name: npc.name,
            cls: npc.cls,
            stats: details.stats,
            power: npcPower(npc),
            eq: details.eq,
          }),
          round: 1,
          winner: null,
        }
      : null;
  });
  const [startedFinished] = useState(() => real?.status === 'finished');
  const [waiting, setWaiting] = useState(false);
  const [canClaim, setCanClaim] = useState(false);
  // Última versão do duelo real, lida pelo laço que espera o golpe do oponente.
  const live = useRef(real);
  const mounted = useRef(true);
  useEffect(() => {
    live.current = real;
  }, [real]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const [hp, setHp] = useState({
    me: battle?.me.hp ?? 0,
    opp: battle?.opp.hp ?? 0,
  });
  const [log, setLog] = useState<string[]>(['A luta começou! Escolha seu golpe.']);
  const [busy, setBusy] = useState(true); // libera depois da abertura "LUTEM!"
  const [floats, setFloats] = useState<Float[]>([]);
  const [fx, setFx] = useState<FxItem[]>([]);
  const [status, setStatus] = useState<Record<Side, Status>>({
    me: CLEAR,
    opp: CLEAR,
  });
  const [banner, setBanner] = useState<string | null>('⚔️ LUTEM!');
  const [loser, setLoser] = useState<Side | null>(null);
  const [result, setResult] = useState<{ won: boolean; points: number } | null>(null);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [arena, setArena] = useState({ w: 0, h: 0 });
  // Trava síncrona: impede que dois toques rápidos iniciem dois turnos ao mesmo tempo.
  const turnLock = useRef(false);

  const dropFloat = useCallback((fid: number) => setFloats((l) => l.filter((x) => x.id !== fid)), []);
  const dropFx = useCallback((fid: number) => setFx((l) => l.filter((x) => x.id !== fid)), []);
  const [anim] = useState(() => ({
    lunge: { me: new Animated.Value(0), opp: new Animated.Value(0) },
    shake: { me: new Animated.Value(0), opp: new Animated.Value(0) },
    ko: { me: new Animated.Value(0), opp: new Animated.Value(0) },
    hp: { me: new Animated.Value(1), opp: new Animated.Value(1) },
    chip: { me: new Animated.Value(1), opp: new Animated.Value(1) },
    breathe: new Animated.Value(0),
    quake: new Animated.Value(0),
    flash: new Animated.Value(0),
    banner: new Animated.Value(0),
  }));

  // Se o oponente encerrou (desistiu ou reivindicou) enquanto eu escolhia o golpe.
  const docResult = real?.status === 'finished' && !busy ? { won: real.winner === uid, points: real.points ?? 0 } : null;
  const shown = result ?? docResult;
  const fighting = !!battle && !shown && duel?.status !== 'finished';

  // No Android, o botão voltar não sai da luta no meio (use "Desistir").
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => fighting);
    return () => sub.remove();
  }, [fighting]);

  useEffect(() => {
    if (!confirmQuit) return;
    const t = setTimeout(() => setConfirmQuit(false), 3000);
    return () => clearTimeout(t);
  }, [confirmQuit]);

  // Respiração dos lutadores parados.
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim.breathe, {
          toValue: 1,
          duration: 1100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(anim.breathe, {
          toValue: 0,
          duration: 1100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [anim.breathe]);

  // Abertura: "LUTEM!" entra, some, e os golpes são liberados.
  useEffect(() => {
    let alive = true;
    (async () => {
      await run(
        Animated.spring(anim.banner, {
          toValue: 1,
          friction: 5,
          useNativeDriver: true,
        }),
      );
      await wait(700);
      await run(
        Animated.timing(anim.banner, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      );
      if (!alive) return;
      setBanner(null);
      setBusy(false);
    })();
    return () => {
      alive = false;
    };
  }, [anim.banner]);

  if (real) {
    const name = oppFighter?.name ?? otherOf(real, uid ?? '').name;
    if (startedFinished || (real.status === 'finished' && !battle))
      return <DuelResult won={real.winner === uid} points={real.points ?? 0} opp={name} onBack={() => router.back()} />;
    if (!battle || !oppFighter)
      return <DuelMessage text="A luta ainda não começou: os dois precisam confirmar que estão prontos." onBack={() => router.back()} />;
  } else if (!duel || !npc || !details || !battle) return <DuelMessage text="Duelo não encontrado." onBack={() => router.back()} />;
  else if (duel.status === 'finished' && !result)
    return <DuelResult won={!!duel.result?.won} points={duel.result?.points ?? 0} opp={npc.name} onBack={() => router.back()} />;
  else if (!result && duelStage(duel) !== 'fight')
    return <DuelMessage text="A luta ainda não começou: os dois precisam confirmar que estão prontos." onBack={() => router.back()} />;

  // Posições na arena (o oponente fica espelhado à direita).
  const size = Math.round(Math.max(110, Math.min(270, arena.h ? arena.h * 0.95 : winH * 0.5)));
  const avatarW = (size * 2) / 3;
  const padX = Math.max(24, arena.w * 0.1);
  const top = arena.h - size;
  const left: Record<Side, number> = {
    me: padX,
    opp: arena.w - padX - avatarW,
  };
  const center = (side: Side): Point => ({
    x: left[side] + avatarW / 2,
    y: top + size * 0.42,
  });

  const float = (side: Side, text: string, color: string, big?: boolean) =>
    setFloats((l) => [...l, { id: (l.at(-1)?.id ?? 0) + 1, side, text, color, big }]);
  const spawn = (item: NewFx) => setFx((l) => [...l, { ...item, id: (l.at(-1)?.id ?? 0) + 1 } as FxItem]);
  const setSide = (side: Side, patch: Partial<Status>) => setStatus((st) => ({ ...st, [side]: { ...st[side], ...patch } }));

  const updateHp = (next: Record<Side, number>, max: Record<Side, number>) => {
    setHp(next);
    for (const side of ['me', 'opp'] as const) {
      const ratio = Math.max(0, next[side] / max[side]);
      Animated.timing(anim.hp[side], {
        toValue: ratio,
        duration: 220,
        useNativeDriver: false,
      }).start();
      // A barra clara "atrasada" mostra quanto foi perdido, como em jogos de luta.
      Animated.sequence([
        Animated.delay(450),
        Animated.timing(anim.chip[side], {
          toValue: ratio,
          duration: 400,
          useNativeDriver: false,
        }),
      ]).start();
    }
  };

  const impact = async (e: BattleEvent, melee: boolean) => {
    const target = other(e.actor);
    const color = MOVE_FX[e.moveId]?.color ?? '#fff';
    if (e.kind === 'miss') {
      float(target, status[target].evade ? 'Esquivou!' : 'Errou!', '#e9ecef');
      await run(
        Animated.sequence([
          Animated.timing(anim.shake[target], {
            toValue: target === 'me' ? -4 : 4,
            duration: 120,
            useNativeDriver: true,
          }),
          Animated.timing(anim.shake[target], {
            toValue: 0,
            duration: 160,
            useNativeDriver: true,
          }),
        ]),
      );
      return;
    }
    spawn({
      type: 'burst',
      at: center(target),
      color: e.crit ? '#ffe066' : color,
      big: e.crit,
    });
    if (melee) spawn({ type: 'slash', at: center(target), color });
    float(target, `-${e.amount}`, e.crit ? C.gold : '#ff6b6b', e.crit);
    if (e.crit) float(target, 'CRÍTICO!', C.gold);
    haptic(e.crit ? 'error' : 'tap');
    const anims = [
      Animated.sequence(
        [1, -1, 0.6, -0.6, 0].map((v) =>
          Animated.timing(anim.shake[target], {
            toValue: v,
            duration: 45,
            useNativeDriver: true,
          }),
        ),
      ),
    ];
    if (e.crit || e.moveId === 'furia') {
      anims.push(
        Animated.sequence(
          [1, -1, 0.5, 0].map((v) =>
            Animated.timing(anim.quake, {
              toValue: v,
              duration: 50,
              useNativeDriver: true,
            }),
          ),
        ),
        Animated.sequence([
          Animated.timing(anim.flash, {
            toValue: 0.55,
            duration: 60,
            useNativeDriver: true,
          }),
          Animated.timing(anim.flash, {
            toValue: 0,
            duration: 260,
            useNativeDriver: true,
          }),
        ]),
      );
    }
    if (e.moveId === 'mordida' || e.moveId === 'drenar') spawn({ type: 'sparkles', at: center(e.actor), color: '#ff6b6b' });
    await run(Animated.parallel(anims));
  };

  const animate = async (e: BattleEvent) => {
    const side = e.actor;
    const target = other(side);
    switch (e.kind) {
      case 'hit':
      case 'miss': {
        const look = MOVE_FX[e.moveId] ?? {
          kind: 'melee' as const,
          color: '#fff',
        };
        const dir = side === 'me' ? 1 : -1;
        if (look.kind === 'projectile') {
          // Recuo de quem lança + projétil cruzando a arena.
          Animated.sequence([
            Animated.timing(anim.lunge[side], {
              toValue: 0.15,
              duration: 90,
              useNativeDriver: true,
            }),
            Animated.timing(anim.lunge[side], {
              toValue: 0,
              duration: 200,
              useNativeDriver: true,
            }),
          ]).start();
          const from = center(side);
          spawn({
            type: 'projectile',
            from: { x: from.x + dir * 40, y: from.y },
            to: center(target),
            glyph: look.glyph ?? e.icon,
            color: look.color,
            spin: look.spin,
          });
          await wait(FX_MS.projectile);
          await impact(e, false);
        } else {
          // Avanço até perto do oponente, golpe e volta.
          await run(
            Animated.timing(anim.lunge[side], {
              toValue: 1,
              duration: 170,
              easing: Easing.in(Easing.quad),
              useNativeDriver: true,
            }),
          );
          await impact(e, true);
          await run(
            Animated.timing(anim.lunge[side], {
              toValue: 0,
              duration: 220,
              easing: Easing.out(Easing.quad),
              useNativeDriver: true,
            }),
          );
        }
        break;
      }
      case 'heal':
        spawn({ type: 'sparkles', at: center(side), color: '#69db7c' });
        float(side, `+${e.amount}`, '#69db7c', true);
        await wait(500);
        break;
      case 'guard':
        setSide(side, { guard: true });
        float(side, `${e.icon} Defesa`, '#74c0fc');
        await wait(400);
        break;
      case 'evade':
        setSide(side, { evade: true });
        spawn({ type: 'smoke', at: center(side) });
        float(side, `${e.icon} Esquiva`, '#dee2e6');
        await wait(450);
        break;
      case 'buff':
        setSide(side, { buff: true });
        spawn({ type: 'sparkles', at: center(side), color: '#ffa94d' });
        float(side, '⬆ ATAQUE', '#ffa94d', true);
        await wait(500);
        break;
      case 'stun':
        setSide(target, { stunned: true });
        float(target, 'Atordoado!', C.gold);
        await wait(350);
        break;
      case 'stunned':
        float(side, '💫 Perdeu a vez', C.gold);
        await wait(500);
        setSide(side, { stunned: false });
        break;
    }
  };

  const oppName = battle.opp.name;
  const realPoints = (won: boolean) => {
    const mine = real?.fighters?.[uid ?? '']?.power ?? 1;
    const theirs = oppFighter?.power ?? 1;
    return won ? duelPoints(mine, theirs) : duelPoints(theirs, mine);
  };
  // Golpe que eu já mandei neste turno (ex.: saí da tela e voltei).
  const myPending = real && uid ? real.moves?.[`r${battle.round}`]?.[uid] : undefined;

  /** Espera os dois golpes do turno chegarem no Firestore. null = a luta acabou (ou saí da tela). */
  const waitForBoth = async (round: number) => {
    let waited = 0;
    setWaiting(true);
    try {
      while (mounted.current) {
        const d = live.current;
        if (!d || d.status === 'finished') return null;
        const mv = d.moves?.[`r${round}`];
        if (mv?.[d.from] && mv?.[d.to]) return mv;
        if (waited > CLAIM_AFTER_MS) setCanClaim(true);
        await wait(400);
        waited += 400;
      }
      return null;
    } finally {
      setWaiting(false);
      setCanClaim(false);
    }
  };

  /** Resolve o turno: contra bot na hora; contra jogador, depois que os dois escolherem. */
  const resolveRound = async (moveId: string) => {
    if (!real) return playRound(battle, moveId);
    const canon = mySide === 'me' ? battle : flipBattle(battle);
    if (!live.current?.moves?.[`r${canon.round}`]?.[uid ?? ''] && !(await sendDuelMove(real, canon.round, moveId))) return 'retry';
    setLog((l) => [`Aguardando ${oppName} escolher o golpe…`, ...l].slice(0, 3));
    const mv = await waitForBoth(canon.round);
    if (!mv) return null;
    const r = playRound(canon, mv[real.from], roundRng(real.seed, canon.round), mv[real.to], mySide);
    return mySide === 'me' ? r : { battle: flipBattle(r.battle), events: r.events.map(flipEvent) };
  };

  const attack = async (moveId: string) => {
    if (busy || battle.winner || turnLock.current) return;
    turnLock.current = true;
    setBusy(true);
    const outcome = await resolveRound(moveId);
    if (outcome === 'retry') {
      turnLock.current = false;
      setBusy(false);
      return;
    }
    if (!outcome) {
      // O oponente encerrou a luta enquanto eu esperava.
      const d = live.current;
      if (mounted.current && d?.status === 'finished') setResult({ won: d.winner === uid, points: d.points ?? 0 });
      return;
    }
    const { battle: next, events } = outcome;
    const max = { me: battle.me.maxHp, opp: battle.opp.maxHp };
    for (const e of events) {
      await animate(e);
      updateHp(e.hp, max);
      setLog((l) => [e.text, ...l].slice(0, 3));
      await wait(300);
    }
    // Fim do turno: defesas somem; aura e atordoamento seguem o estado do combate.
    setStatus({
      me: { ...CLEAR, buff: !!next.me.buff, stunned: next.me.stunned },
      opp: { ...CLEAR, buff: !!next.opp.buff, stunned: next.opp.stunned },
    });
    setBattle(next);
    updateHp({ me: next.me.hp, opp: next.opp.hp }, max);
    if (next.winner) {
      const lost = other(next.winner);
      setLoser(lost);
      setBanner('K.O.!');
      haptic(next.winner === 'me' ? 'success' : 'error');
      await run(
        Animated.parallel([
          Animated.timing(anim.ko[lost], {
            toValue: 1,
            duration: 600,
            easing: Easing.bounce,
            useNativeDriver: true,
          }),
          Animated.spring(anim.banner, {
            toValue: 1,
            friction: 4,
            useNativeDriver: true,
          }),
        ]),
      );
      await wait(1100);
      const won = next.winner === 'me';
      if (real) {
        await endRealDuel(real, won ? (uid ?? '') : oppUid);
        setResult({ won, points: realPoints(won) });
      } else if (duel) setResult({ won, points: finishDuel(duel.id, won) });
      return;
    }
    turnLock.current = false;
    setBusy(false);
  };

  const quit = () => {
    if (!confirmQuit) return setConfirmQuit(true);
    if (real) {
      setResult({ won: false, points: realPoints(false) });
      endRealDuel(real, oppUid);
    } else if (duel) setResult({ won: false, points: finishDuel(duel.id, false) });
  };

  const claimWin = () => {
    if (!real || !uid) return;
    setResult({ won: true, points: realPoints(true) });
    endRealDuel(real, uid);
  };

  const mapId = real ? real.map : duel!.map;
  const map = mapById(mapId);
  const dash = Math.max(0, left.opp - left.me - avatarW * 0.75);
  const fighterStyle = (side: Side) => {
    const dir = side === 'me' ? 1 : -1;
    return {
      position: 'absolute' as const,
      left: left[side],
      top,
      width: avatarW,
      height: size,
      opacity: status[side].evade ? 0.35 : loser === side ? 0.75 : 1,
      transform: [
        {
          translateX: Animated.add(
            anim.lunge[side].interpolate({
              inputRange: [0, 1],
              outputRange: [0, dir * dash],
            }),
            Animated.multiply(anim.shake[side], 10),
          ),
        },
        {
          translateY: Animated.add(
            anim.breathe.interpolate({
              inputRange: [0, 1],
              outputRange: [0, side === 'me' ? -3 : -2],
            }),
            anim.ko[side].interpolate({
              inputRange: [0, 1],
              outputRange: [0, size * 0.32],
            }),
          ),
        },
        {
          rotate: anim.ko[side].interpolate({
            inputRange: [0, 1],
            outputRange: ['0deg', `${-dir * 80}deg`],
          }),
        },
      ],
    };
  };

  const fighter = (side: Side) => {
    const isMe = side === 'me';
    return (
      <Animated.View style={fighterStyle(side)}>
        {status[side].buff && <Aura color="#ff922b" width={avatarW} height={size} />}
        <View style={isMe ? undefined : { transform: [{ scaleX: -1 }] }}>
          {isMe ? (
            <HeroAvatar eq={p.eq} look={heroLook(p)} size={size} />
          ) : oppFighter ? (
            <HeroAvatar eq={oppFighter.eq} look={oppFighter.look} size={size} />
          ) : (
            details && <HeroAvatar eq={details.eq} look={details.look} size={size} />
          )}
        </View>
        {status[side].guard && <ShieldBubble width={avatarW} height={size} />}
        {status[side].stunned && <StunStars width={avatarW} />}
        {floats
          .filter((f) => f.side === side)
          .map((f) => (
            <FloatText key={f.id} {...f} onDone={dropFloat} />
          ))}
      </Animated.View>
    );
  };

  // Tela deitada: você à esquerda, o oponente à direita, frente a frente.
  return (
    <View style={[s.root, { paddingLeft: insets.left, paddingRight: insets.right }]}>
      <ArenaBackground map={mapId} style={StyleSheet.absoluteFill} />
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: Animated.multiply(anim.quake, 12) }] }]}>
        <View
          style={[
            s.top,
            {
              paddingTop: insets.top + 6,
              paddingLeft: insets.left + 12,
              paddingRight: insets.right + 12,
            },
          ]}>
          <FighterBar fighter={battle.me} hp={hp.me} main={anim.hp.me} chip={anim.chip.me} align="left" />
          <View style={s.center}>
            <Text style={s.round}>
              {map.icon} {map.name} · Turno {battle.round}
            </Text>
            <Pressable onPress={quit} style={[s.quit, confirmQuit && { backgroundColor: '#c92a2a' }]} disabled={!!shown}>
              <Text style={s.quitText}>{confirmQuit ? 'Confirmar?' : '🏳️ Desistir'}</Text>
            </Pressable>
          </View>
          <FighterBar fighter={battle.opp} hp={hp.opp} main={anim.hp.opp} chip={anim.chip.opp} align="right" />
        </View>

        <View
          style={s.arena}
          onLayout={(ev) =>
            setArena({
              w: ev.nativeEvent.layout.width,
              h: ev.nativeEvent.layout.height,
            })
          }>
          {arena.w > 0 && (
            <>
              <View style={[s.groundShadow, { left: left.me - 10, width: avatarW + 20 }]} />
              <View style={[s.groundShadow, { left: left.opp - 10, width: avatarW + 20 }]} />
              {fighter('me')}
              {fighter('opp')}
              {fx.map((item) => (
                <Fx key={item.id} item={item} onDone={dropFx} />
              ))}
            </>
          )}
        </View>

        <View
          style={[
            s.panel,
            {
              paddingBottom: insets.bottom + 8,
              paddingLeft: insets.left + 12,
              paddingRight: insets.right + 12,
            },
          ]}>
          <View style={s.log}>
            {log.map((line, i) => (
              <Text key={`${i}-${line}`} style={[s.logText, i > 0 && { opacity: 0.5 }]} numberOfLines={1}>
                {line}
              </Text>
            ))}
          </View>
          <MovePad
            fighter={battle.me}
            busy={busy}
            over={!!battle.winner}
            oppName={oppName}
            waiting={waiting}
            canClaim={canClaim}
            pending={myPending}
            onMove={attack}
            onClaim={claimWin}
          />
        </View>
      </Animated.View>

      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#fff', opacity: anim.flash }]} />
      {banner && (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, s.bannerWrap]}>
          <Animated.Text
            style={[
              s.banner,
              banner === 'K.O.!' && { color: '#ff6b6b' },
              {
                opacity: anim.banner,
                transform: [
                  {
                    scale: anim.banner.interpolate({
                      inputRange: [0, 1],
                      outputRange: [2.2, 1],
                    }),
                  },
                ],
              },
            ]}>
            {banner}
          </Animated.Text>
        </View>
      )}
      {shown && <DuelResult won={shown.won} points={shown.points} opp={oppName} onBack={() => router.back()} overlay />}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  center: { alignItems: 'center', gap: 6 },
  quit: {
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
  },
  quitText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  round: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    overflow: 'hidden',
  },
  arena: { flex: 1 },
  groundShadow: {
    position: 'absolute',
    bottom: 0,
    height: 14,
    borderRadius: 50,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  panel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(13,7,32,0.6)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
    paddingTop: 8,
  },
  log: { flex: 1, gap: 2, justifyContent: 'center' },
  logText: { color: '#fff', fontSize: 13 },
  bannerWrap: { alignItems: 'center', justifyContent: 'center' },
  banner: {
    color: '#ffe066',
    fontSize: 64,
    fontWeight: '900',
    letterSpacing: 2,
    textShadowColor: '#000',
    textShadowRadius: 14,
    textShadowOffset: { width: 0, height: 4 },
  },
});
