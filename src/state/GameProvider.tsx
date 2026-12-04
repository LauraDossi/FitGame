import { onAuthStateChanged } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { Toast } from '@/components/ui/Toast';
import { newProfile } from '@/game/data';
import type { Profile } from '@/game/types';
import { haptic } from '@/lib/haptics';
import { signIn, signOutUser, signUp } from '@/services/account';
import { auth } from '@/services/firebase/auth';
import { followPlayer, loadAccount, savePublic, saveState, unfollowPlayer, watchFollows } from '@/services/players';
import { errorMessage, publicOf } from '@/services/shared';
import { botActions } from './actions/botActions';
import { heroActions } from './actions/heroActions';
import { pvpActions } from './actions/pvpActions';
import type { ActionCtx } from './actions/types';
import { workoutActions } from './actions/workoutActions';
import { GameContext, type Game } from './context';
import { useBotRivals } from './useBotRivals';
import { usePedometer } from './usePedometer';
import { usePvpSync } from './usePvpSync';

// Espera um pouco antes de gravar, para juntar várias mudanças seguidas numa escrita só.
const SAVE_DELAY_MS = 800;

/**
 * Estado global do jogo: sessão do Firebase, perfil do jogador (salvo no Firestore),
 * seguidores, pedômetro, rivais bot e PvP real. As ações ficam em ./actions.
 */
export function GameProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [uid, setUid] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [social, setSocial] = useState<Game['social']>({ following: [], followers: [] });
  const [stepsAvailable, setStepsAvailable] = useState<boolean | null>(null);
  const [toastMsg, setToastMsg] = useState<{ text: string; key: number } | null>(null);
  // Ações e timers leem os valores mais recentes por aqui, sem recriar callbacks.
  const profileRef = useRef(profile);
  const uidRef = useRef(uid);
  useEffect(() => {
    profileRef.current = profile;
    uidRef.current = uid;
  }, [profile, uid]);
  // Cadastro em andamento: o perfil novo já está pronto, não precisa buscar no servidor.
  const pendingProfile = useRef<Profile | null>(null);
  const user = profile?.user;

  const toast = useCallback((text: string) => setToastMsg({ text, key: Date.now() }), []);
  useEffect(() => {
    if (!toastMsg) return;
    const id = setTimeout(() => setToastMsg(null), 3200);
    return () => clearTimeout(id);
  }, [toastMsg]);

  const update = useCallback((fn: (p: Profile) => Profile) => setProfile((p) => (p ? fn(p) : p)), []);

  // Sessão do Firebase: ao entrar, carrega o jogo salvo no Firestore.
  useEffect(
    () =>
      onAuthStateChanged(auth, async (fbUser) => {
        if (!fbUser) {
          setUid(null);
          setProfile(null);
          setSocial({ following: [], followers: [] });
          setReady(true);
          return;
        }
        try {
          let next = pendingProfile.current;
          pendingProfile.current = null;
          if (!next) {
            const { state, history, name } = await loadAccount(fbUser.uid);
            const fallbackName = name ?? fbUser.email?.split('@')[0] ?? 'Jogador';
            // Mistura com um perfil novo para preencher campos que contas antigas não têm.
            next = state
              ? { ...newProfile(state.user, state.email), ...state, history }
              : { ...newProfile(fallbackName, fbUser.email ?? ''), history };
          }
          setLoadError(null);
          setUid(fbUser.uid);
          setProfile(next);
        } catch (e) {
          setLoadError(errorMessage(e));
          await signOutUser().catch(() => {});
        } finally {
          setReady(true);
        }
      }),
    [],
  );

  // Grava no Firestore pouco depois de cada mudança: o estado privado e, se mudou, o perfil público.
  const lastPublic = useRef('');
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flush = useCallback(async () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = null;
    const p = profileRef.current;
    const id = uidRef.current;
    if (!p || !id) return;
    const pub = publicOf(p);
    const key = JSON.stringify(pub);
    await Promise.all([
      saveState(id, p),
      key === lastPublic.current ? null : savePublic(id, pub).then(() => void (lastPublic.current = key)),
    ]);
  }, []);
  useEffect(() => {
    if (!profile || !uid) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => flush().catch((e) => toast(errorMessage(e))), SAVE_DELAY_MS);
  }, [profile, uid, flush, toast]);

  // Quem eu sigo e quem me segue, em tempo real.
  useEffect(() => {
    if (!uid) return;
    return watchFollows(uid, setSocial, (e) => toast(errorMessage(e)));
  }, [uid, toast]);

  const pvp = usePvpSync({ uid, profileRef, social, update, toast });
  useBotRivals(user, profileRef, setProfile, toast);
  usePedometer(user, update, setStepsAvailable);

  const game = useMemo<Game>(() => {
    const ctx: ActionCtx = { current: () => profileRef.current!, me: () => uidRef.current, update, toast };
    return {
      ready,
      profile,
      uid,
      loadError,
      social,
      stepsAvailable,
      toast,
      ...pvp,

      async login(username, pass) {
        setLoadError(null);
        setStepsAvailable(null);
        return signIn(username, pass);
      },

      async register(user, email, pass) {
        user = user.trim();
        email = email.trim();
        if (!/^[\w.]{3,20}$/.test(user)) return 'O usuário deve ter de 3 a 20 letras, números, _ ou ponto.';
        if (!/^\S+@\S+\.\S+$/.test(email)) return 'Informe um e-mail válido.';
        if (pass.length < 6) return 'A senha precisa ter pelo menos 6 caracteres.';
        setLoadError(null);
        setStepsAvailable(null);
        pendingProfile.current = newProfile(user, email);
        const err = await signUp(user, email, pass, pendingProfile.current);
        if (err) pendingProfile.current = null;
        return err;
      },

      async logout() {
        // Grava o que ainda estava esperando antes de sair.
        await flush().catch(() => {});
        await signOutUser();
      },

      async toggleFollowPlayer(otherUid) {
        const me = uidRef.current;
        if (!me || me === otherUid) return;
        try {
          if (social.following.includes(otherUid)) await unfollowPlayer(me, otherUid);
          else await followPlayer(me, otherUid);
          haptic();
        } catch (e) {
          toast(errorMessage(e));
        }
      },

      // As fábricas só guardam ctx; os refs são lidos dentro das ações (em eventos), nunca durante o render.
      /* eslint-disable react-hooks/refs */
      ...heroActions(ctx),
      ...workoutActions(ctx),
      ...botActions(ctx),
      ...pvpActions(ctx, { challenges: pvp.realChallenges, duels: pvp.realDuels }),
      /* eslint-enable react-hooks/refs */
    };
  }, [ready, profile, uid, loadError, social, stepsAvailable, toast, update, flush, pvp]);

  return (
    <GameContext.Provider value={game}>
      {children}
      {toastMsg && <Toast id={toastMsg.key} text={toastMsg.text} />}
    </GameContext.Provider>
  );
}
