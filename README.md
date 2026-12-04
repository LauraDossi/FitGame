# FitGame

Transforme seu treino em um RPG épico. App em Expo (SDK 58) + Expo Router.

## Rodar

```bash
npm install
cp .env.example .env.local   # e preencha com a configuração do app Web do Firebase
npx expo start        # abra no Expo Go (Android/iOS) pelo QR code, ou aperte "w" para web
```

Conta de teste: **GuerreiroFit / 123456** (ou crie uma conta nova).

## O que funciona

- **Contas**: cadastro e login pelo Firebase Authentication (entra só com o nome de usuário; "Esqueci minha senha" envia o link para o e-mail da conta), sessão mantida ao reabrir o app.
- **Herói**: nível e XP, atributos que crescem com a carga levantada, os treinos e os passos, e poder calculado com os itens equipados.
- **Passos reais**: pedômetro do celular (`expo-sensors`). No iOS lê o dia inteiro; no Android conta enquanto o app está aberto. Na web não há pedômetro.
- **Treinos**: rotinas prontas ou treino livre, cronômetro, séries com carga/reps, histórico com detalhes.
- **Anti-trapaça**: o treino só pode ser salvo se o tempo for realista para as séries feitas (~3 s por repetição + 30 s de descanso entre séries). Séries com mais de 100 repetições ou mais de 1.000 kg também são recusadas.
- **Missões diárias**: progresso real (volume, passos, treino do dia) com resgate de XP/moedas.
- **Loja**: comprar e equipar armas, armaduras, skins e acessórios.
- **Duelos na arena** (aba Missões): desafie quem você segue (e te segue) escolhendo mapa (Castelo, Praia, Floresta, Academia) e horário. No horário, os dois confirmam que estão prontos e a luta começa: luta por turnos, em pé, escolhendo golpes. Vida, ataque, defesa e agilidade vêm do poder, dos atributos e dos itens equipados. Cada classe tem seu estilo (Arcano, Lâmina, Fúria, Sombra, Sangue) com 4 golpes. O vencedor ganha pontos de poder e o perdedor perde o mesmo valor. A skin equipada define a classe do jogador.
- **Social**: jogadores reais (Firestore): seguir, ver perfil, poder, atributos e histórico de treinos. **Desafios PvP e duelos** funcionam contra outros jogadores (quando os dois se seguem) e contra os atletas bot: personalizar a meta (passos, carga em qualquer exercício ou dias seguidos), apostar moedas, aceitar convites; o progresso vem dos dados reais de treino e passos.

## Firebase

Contas ficam no **Firebase Authentication** (e-mail/senha) e os dados no **Cloud Firestore**:

As regras de segurança estão em `firestore.rules` (cole em Firestore → Regras). A conta de teste é criada com `npm run seed:demo`.

Nos duelos entre jogadores, cada celular grava só o golpe escolhido no turno; a sorte vem de uma semente salva no duelo, então os dois aparelhos calculam exatamente a mesma luta. Se o oponente sumir por 90 s, dá para reivindicar a vitória.

Os atletas marcados como **Bot** no Social continuam simulados no aparelho, para treinar desafios e duelos.

## Estrutura

```
src/
  app/                    telas (Expo Router): cada arquivo é uma rota
    (tabs)/               Herói, Missões, Loja, Social, Perfil
    login.tsx             entrar, criar conta, esqueci a senha
    workout.tsx           treino em andamento
    routine/[id]          criar/editar rotina
    mission/[type]        criar/editar missão diária
    customize.tsx         aparência e itens do herói
    notifications.tsx     convites recebidos
    player/[uid]          perfil de outro jogador
    bot/[id]              perfil de atleta bot
    challenge/new         novo desafio PvP (jogador ou bot)
    challenge/bot/[id]    desafiar um bot específico
    duel/new              marcar duelo
    duel/[id]             arena (tela deitada)
  components/
    ui/                   botões, cartões, campos, grade, aviso (toast)
    layout/               cabeçalho com moedas e sino
    avatar/               herói em SVG (parts/: corpo, cabeça, cabelo, armas), arte dos itens, cores
    arena/                cenários, efeitos, barras de vida, golpes, resultado
    missions/             desafios, duelos, formulário de desafio
    social/  profile/  workout/
  game/                   regras puras, sem React nem Firebase
    types.ts              tipos do jogo
    logic.ts              nível, poder, missões, progresso de desafios
    battle.ts             combate por turnos e replay dos duelos reais
    bots.ts               como os atletas bot respondem com o tempo
    data/                 dados fixos: itens, mapas, missões, bots, contas iniciais
  state/                  estado global
    GameProvider.tsx      sessão, perfil salvo no Firestore, seguidores
    context.ts            useGame() e useProfile()
    actions/              ações por tema: herói, treinos, bots, PvP real
    usePvpSync.ts         escuta desafios/duelos reais e aplica resultados
    usePedometer.ts       passos do dia
    useBotRivals.ts       avança desafios e duelos contra bots
  services/               tudo que fala com o Firebase
    firebase/             inicialização (app, auth, firestore; .native = celular)
    account.ts            login, cadastro, redefinir senha
    players.ts            perfil, treinos, jogadores e seguidores
    challenges.ts         desafios PvP entre jogadores
    duels.ts              duelos entre jogadores
    shared.ts             referências, tradução de erros, perfil público
  hooks/useNow.ts         relógio que atualiza a tela
  lib/haptics.ts          vibração
  constants/theme.ts      cores
scripts/seed-demo.ts      cria/recria a conta de teste
```
