import { createContext, useContext } from 'react';

import type { Profile, RealChallenge, RealDuel } from '@/game/types';
import type { PublicPlayer } from '@/services/shared';
import type { botActions } from './actions/botActions';
import type { heroActions } from './actions/heroActions';
import type { pvpActions } from './actions/pvpActions';
import type { Result } from './actions/types';
import type { workoutActions } from './actions/workoutActions';

/** Estado do jogo visto pelas telas. */
type GameState = {
  ready: boolean;
  profile: Profile | null;
  /** id do usuário no Firebase Auth (null se ninguém logado). */
  uid: string | null;
  /** Erro ao carregar a conta do servidor (mostrado na tela de login). */
  loadError: string | null;
  /** Seguidores reais, sincronizados com o Firestore. */
  social: { following: string[]; followers: string[] };
  /** null enquanto verifica; false se o aparelho não tem/permite pedômetro. */
  stepsAvailable: boolean | null;
  /** Desafios e duelos contra jogadores reais em que eu participo. */
  realChallenges: RealChallenge[];
  realDuels: RealDuel[];
  /** Jogadores que se seguem mutuamente comigo (podem ser desafiados). */
  mutuals: PublicPlayer[];
  toast: (msg: string) => void;
};

/** Ações da conta (ficam no próprio provider porque mexem na sessão). */
type AccountActions = {
  login: (username: string, pass: string) => Promise<Result>;
  register: (user: string, email: string, pass: string) => Promise<Result>;
  logout: () => Promise<void>;
  /** Seguir / deixar de seguir outro jogador real. */
  toggleFollowPlayer: (otherUid: string) => Promise<void>;
};

export type Game = GameState &
  AccountActions &
  ReturnType<typeof heroActions> &
  ReturnType<typeof workoutActions> &
  ReturnType<typeof botActions> &
  ReturnType<typeof pvpActions>;

export const GameContext = createContext<Game | null>(null);

export function useGame() {
  const g = useContext(GameContext);
  if (!g) throw new Error('useGame precisa estar dentro de <GameProvider>');
  return g;
}

/** Atalho para telas que só existem com alguém logado. */
export function useProfile() {
  const { profile } = useGame();
  if (!profile) throw new Error('Nenhum usuário logado');
  return profile;
}
