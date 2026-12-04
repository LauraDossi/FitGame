# FitGame!

## Tecnologias utilizadas

| Tecnologia | Versão | Uso no projeto |
| --- | --- | --- |
| [Expo](https://expo.dev) (SDK) | 58 | Plataforma de desenvolvimento e execução do app (Android, iOS e web) |
| React Native | 0.88 | Interface nativa do aplicativo |
| React | 19.3 | Biblioteca de componentes |
| TypeScript | 6.0 | Linguagem do projeto (tipagem estática) |
| Expo Router | 58 | Navegação baseada em arquivos (`src/app/`) |
| Firebase Authentication | SDK JS 13 | Cadastro, login e redefinição de senha (e-mail/senha) |
| Cloud Firestore | SDK JS 13 | Banco de dados NoSQL em tempo real |
| expo-sensors | 58 | Pedômetro (contagem de passos) |
| expo-haptics | 58 | Vibração |
| expo-linear-gradient | 58 | Degradês da interface |
| react-native-svg | 15.16 | Desenho do avatar do herói, dos itens e da arena |
| react-native-reanimated | 4.7 | Animações |
| AsyncStorage | 2.2 | Manter a sessão do usuário no celular |
| ESLint (`eslint-config-expo`) | 9 | Padronização do código |

## Modelo lógico do banco de dados

O banco é o **Cloud Firestore** (orientado a documentos). As contas ficam no **Firebase Authentication**, e o `uid` gerado por ele é a chave que liga o usuário aos seus documentos.

```mermaid
erDiagram
    USERNAMES }o--|| USERS : "aponta para"
    USERS ||--|| PRIVATE_STATE : "possui"
    USERS ||--o{ WORKOUTS : "registra"
    USERS ||--o{ FOLLOWS : "segue (from)"
    USERS ||--o{ FOLLOWS : "é seguido (to)"
    USERS ||--o{ CHALLENGES : "desafia (from) / é desafiado (to)"
    USERS ||--o{ DUELS : "desafia (from) / é desafiado (to)"

    USERNAMES {
        string id PK "nome de usuário em minúsculas"
        string uid FK
        string email
        string user
    }
    USERS {
        string uid PK "uid do Firebase Auth"
        string user
        string userLower
        string cls
        number lvl
        number power
        map stats
        map eq
        map look
        number wins
        number updatedAt
    }
    PRIVATE_STATE {
        string id PK "sempre 'state'"
        string user
        string email
        number coins
        number xp
        map baseStats
        array owned
        map eq
        map record
        map steps
        map claimed
        array routines
        array missions
        map appearance
        map workout
        array npcs
        array invites
        array challenges
        array duels
        number powerBonus
    }
    WORKOUTS {
        string id PK
        string title
        number finishedAt
        number durationMin
        number volume
        number xp
        array exs
    }
    FOLLOWS {
        string id PK "from_to"
        string from FK
        string to FK
        number at
    }
    CHALLENGES {
        string id PK
        string from FK
        string to FK
        string fromName
        string toName
        string type
        number goal
        string exercise
        number stake
        string status
        number createdAt
        number startedAt
        map progress
        map baseline
        string winner FK
        map settled
    }
    DUELS {
        string id PK
        string from FK
        string to FK
        string fromName
        string toName
        string map
        number startAt
        string status
        number createdAt
        number seed
        map ready
        map fighters
        map moves
        string winner FK
        number points
        map settled
    }
```

### Coleções

| Caminho | Descrição |
| --- | --- |
| `usernames/{usuario}` | Liga o nome de usuário (em minúsculas) ao `uid` e ao e-mail. Permite fazer login digitando só o nome de usuário. |
| `users/{uid}` | Perfil público do jogador: nome, classe, nível, poder, atributos (`stats`: força, resistência, agilidade), itens equipados (`eq`), aparência (`look`) e vitórias. Qualquer usuário logado pode ler. |
| `users/{uid}/private/state` | Dados privados do jogo, que só o dono lê: moedas, XP, itens comprados, rotinas, missões, passos por dia (`steps`), missões resgatadas (`claimed`), treino em andamento e desafios/duelos contra bots. |
| `users/{uid}/workouts/{id}` | Histórico de treinos concluídos. Cada item de `exs` tem o nome do exercício e suas séries (`w` = carga em kg, `r` = repetições). |
| `follows/{from}_{to}` | Relação "quem segue quem". O id do documento é a junção dos dois `uid`. |
| `challenges/{id}` | Desafio PvP entre dois jogadores. `type` é `steps`, `bench` ou `streak`. `status` vai de `pending` para `active` e depois `finished` (ou `declined`/`cancelled`). `progress`, `baseline` e `settled` são mapas indexados pelo `uid` de cada participante. |
| `duels/{id}` | Duelo na arena entre dois jogadores. `map` é `castelo`, `praia`, `floresta` ou `academia`. `status` vai de `pending` para `scheduled`, depois `fighting` e `finished` (ou `declined`/`cancelled`/`expired`). `fighters` guarda os atributos de cada lutador e `moves` guarda os golpes por turno (`moves.r{turno}.{uid}`). A `seed` faz os dois celulares calcularem a mesma luta. |

As regras de acesso de cada coleção estão em [`firestore.rules`](firestore.rules).

## Configuração para executar o projeto

### Pré-requisitos

- [Node.js](https://nodejs.org) (versão LTS) e npm
- Aplicativo **Expo Go** no celular ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) / [iOS](https://apps.apple.com/app/expo-go/id982107779)), ou um navegador para a versão web
- Uma conta no [Firebase](https://console.firebase.google.com)

### 1. Configurar o Firebase

1. No [Console do Firebase](https://console.firebase.google.com), crie um projeto.
2. Em **Authentication → Método de login**, ative **E-mail/senha**.
3. Em **Firestore Database**, crie o banco de dados.
4. Em **Firestore Database → Regras**, cole o conteúdo do arquivo [`firestore.rules`](firestore.rules) e clique em **Publicar**.
5. Em **Configurações do projeto → Seus apps**, adicione um app **Web** e copie os valores do objeto `firebaseConfig`.

### 2. Configurar as variáveis de ambiente

Na raiz do projeto, copie o arquivo de exemplo:

```bash
cp .env.example .env.local
```

Preencha o `.env.local` com os valores copiados do Firebase:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
```

### 3. Instalar e executar

```bash
npm install
npx expo start
```

- **Celular:** abra o Expo Go e leia o QR code exibido no terminal (o celular e o computador precisam estar na mesma rede Wi-Fi).
- **Web:** aperte `w` no terminal.
- **Emulador Android:** aperte `a` no terminal.

Na primeira execução, crie uma conta pela opção **Criar conta** da tela de login.
