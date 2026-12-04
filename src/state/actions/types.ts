import type { Profile } from '@/game/types';

/** Mensagem de erro para mostrar na tela, ou null se deu certo. */
export type Result = string | null;

/** O que as ações precisam do provider: ler e alterar o perfil, saber quem está logado e avisar o jogador. */
export type ActionCtx = {
  /** Perfil mais recente (as ações rodam fora do render). */
  current: () => Profile;
  /** uid do jogador logado no Firebase. */
  me: () => string | null;
  update: (fn: (p: Profile) => Profile) => void;
  toast: (msg: string) => void;
};
