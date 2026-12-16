# CLAUDE.md

## Objetivo
App Android de finanças pessoais que captura gastos pelas notificações de apps de banco (filtro por cartão só no Santander).

## Stack
Expo / React Native + TypeScript, react-native-mmkv, EAS.

## Como rodar
`npm install`, `npx expo run:android` (dev client). Checagem: `npm run ts:check`. Testes: `npm test`.

## Variáveis necessárias
`EXPO_PUBLIC_SANTANDER_CARDS` (finais dos cartões, separados por vírgula) — ver `.env.example`.

## Estado atual (11/12/2026)
Remote (out/2026) é a versão mais nova; IA removida. Branch local `backup-historico-antigo` guarda o histórico antigo (tem `.env` com chave: não enviar).

## Próximos passos
- Preencher `EXPO_PUBLIC_SANTANDER_CARDS` no `.env`.
- Revogar a GEMINI_API_KEY antiga (vazou no histórico antigo).
