# Kiga

> Diário de Terapia Cognitivo-Comportamental (TCC) que funciona offline por padrão.

O **Kiga** é um software de registro e acompanhamento de pensamentos, emoções, atividades e humor. Inspirado no Cogni, porém desenhado com interface moderna, flexibilidade para gerenciar registros e uma arquitetura _local-first_ orientada à privacidade.

## Licença

Você pode ler o código para entender como o Kiga funciona e como trata seus dados. A [licença de consulta](LICENSE) exige autorização prévia por escrito para modificar, executar ou redistribuir o código do Kiga. As instruções de desenvolvimento abaixo se destinam a pessoas autorizadas.

O código de terceiros mantém suas próprias licenças. Consulte o [aviso MIT da Expo](THIRD_PARTY_NOTICES).

---

## 🔒 Princípios de Privacidade

O Kiga salva seu diário em um banco SQLite no seu celular. Você pode escrever e reler seus registros sem internet. Por padrão, a gente não recebe uma cópia do que você escreve.

Estamos planejando duas opções independentes: compartilhar registros que você escolher com seu terapeuta e guardar uma cópia do diário na nuvem do Kiga para recuperação. Nenhuma delas está disponível no aplicativo hoje.

---

## 🏗️ Arquitetura do Monorepo

O projeto é estruturado como um monorepo gerenciado com [Turborepo](https://turbo.build/) e [Bun](https://bun.sh/):

```
kiga/
├── apps/
│   ├── api/        # Backend enxuto (Hono + Better Auth + Drizzle ORM + Bun)
│   └── mobile/     # App mobile (React Native + Expo Router + Drizzle ORM + Expo SQLite)
├── packages/       # Pacotes compartilhados futuros
├── package.json    # Scripts globais do monorepo
└── turbo.json      # Configuração de build e pipeline do Turbo
```

---

## 🚀 Começando

### Pré-requisitos

- [Bun](https://bun.sh/) (>= 1.2)
- [Node.js](https://nodejs.org/) (recomendado LTS)
- Android Studio / Xcode (para desenvolvimento mobile)

### Instalação

```bash
bun install
```

### Rodando em Desenvolvimento

Inicia a API e o aplicativo Mobile simultaneamente:

```bash
bun run dev
```

Ou execute individualmente:

```bash
# Rodar apenas a API
bun --filter @kiga/api dev

# Rodar apenas o Mobile (Expo)
bun --filter @kiga/mobile dev
```

---

## 🗄️ Banco de Dados & Drizzle ORM

Cada aplicação possui seu próprio banco SQLite e configuração do Drizzle:

| Comando                      | Descrição                                               |
| :--------------------------- | :------------------------------------------------------ |
| `bun run db:push`            | Aplica alterações do schema diretamente no banco da API |
| `bun run db:generate`        | Gera arquivos de migração SQL para a API                |
| `bun run db:studio`          | Abre o Drizzle Studio para visualizar dados da API      |
| `bun run db:mobile:generate` | Gera novas migrações SQL para o app Mobile (Expo)       |

---

## 🧪 Qualidade de Código

```bash
# Typecheck em todos os workspaces
bun run check-types

# Linter (oxlint ultrarrápido)
bun run lint
```
