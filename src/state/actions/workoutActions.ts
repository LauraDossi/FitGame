import { dailyMissions, dateKey, missionClaimed, missionProgress, suspiciousWorkout, uid, workoutTotals, workoutXp, type MissionId } from '@/game/logic';
import type { ActiveWorkout, CustomMission, Exercise, MissionType, Routine } from '@/game/types';
import { haptic } from '@/lib/haptics';
import { saveWorkout } from '@/services/players';
import { errorMessage } from '@/services/shared';
import type { ActionCtx, Result } from './types';

/** Treinos, rotinas e missões diárias. */
export const workoutActions = ({ current, me, update, toast }: ActionCtx) => ({
  startWorkout(title: string, exs: Exercise[]) {
    update((p) => ({ ...p, workout: { title, startedAt: Date.now(), exs } }));
  },

  updateWorkout(fn: (w: ActiveWorkout) => ActiveWorkout) {
    update((p) => (p.workout ? { ...p, workout: fn(p.workout) } : p));
  },

  discardWorkout() {
    update((p) => ({ ...p, workout: null }));
    toast('Treino descartado.');
  },

  /** Registra o treino em andamento (recusa treinos suspeitos). */
  finishWorkout(): Result {
    const w = current().workout;
    if (!w) return null;
    const { volume, done } = workoutTotals(w);
    if (!done) return 'Marque ao menos uma série como concluída.';
    const suspicious = suspiciousWorkout(w);
    if (suspicious) return suspicious;
    const xp = workoutXp(done);
    const log = {
      id: uid(),
      title: w.title.trim() || 'Treino concluído',
      finishedAt: Date.now(),
      durationMin: Math.max(1, Math.round((Date.now() - w.startedAt) / 60000)),
      volume,
      xp,
      exs: w.exs
        .map((e) => ({ name: e.name, sets: e.sets.filter((s) => s.ok).map(({ w, r }) => ({ w, r })) }))
        .filter((e) => e.sets.length),
    };
    update((p) => ({ ...p, workout: null, xp: p.xp + xp, coins: p.coins + 50, history: [log, ...p.history] }));
    const uidNow = me();
    if (uidNow) saveWorkout(uidNow, log).catch((e) => toast(errorMessage(e)));
    haptic('success');
    toast(`Treino registrado! +${xp} XP e +50 moedas`);
    return null;
  },

  /** Cria ou atualiza uma rotina (pelo id). */
  saveRoutine(r: Routine) {
    update((p) => {
      const exists = p.routines.some((x) => x.id === r.id);
      return { ...p, routines: exists ? p.routines.map((x) => (x.id === r.id ? r : x)) : [...p.routines, r] };
    });
    haptic('success');
    toast('Rotina salva!');
  },

  deleteRoutine(id: string) {
    update((p) => ({ ...p, routines: p.routines.filter((x) => x.id !== id) }));
    toast('Rotina apagada.');
  },

  claimMission(id: MissionId) {
    const p = current();
    const m = dailyMissions(p).find((m) => m.id === id);
    // Cada tipo só rende uma vez por dia, mesmo que a missão seja apagada e criada de novo.
    if (!m || missionClaimed(p, id) || missionProgress(p, id) < m.goal) return;
    const k = dateKey();
    update((p) => ({
      ...p,
      xp: p.xp + m.xp,
      coins: p.coins + m.coins,
      claimed: { [k]: [...(p.claimed[k] ?? []), id] },
    }));
    haptic('success');
    toast(`Missão concluída! +${m.xp} XP${m.coins ? ` e +${m.coins} moedas` : ''}`);
  },

  /** Cria ou atualiza a missão diária desse tipo. */
  saveMission(m: CustomMission) {
    update((p) => {
      const exists = p.missions.some((x) => x.type === m.type);
      return { ...p, missions: exists ? p.missions.map((x) => (x.type === m.type ? m : x)) : [...p.missions, m] };
    });
    haptic('success');
    toast('Missão diária salva!');
  },

  removeMission(type: MissionType) {
    update((p) => ({ ...p, missions: p.missions.filter((x) => x.type !== type) }));
    toast('Missão removida.');
  },
});
