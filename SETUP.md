# FinanceAI — Setup Guide

## Pré-requisitos

- Node.js 18+
- JDK 17+
- Android Studio + SDK (API 26+)

## 1. Instalar dependências

```bash
cd FinanceAI
npm install
```

## 2. Configurar os cartões

```bash
cp .env.example .env
# Edite .env e informe os finais dos cartões do Santander
```

## 3. Rodar no Android

```bash
npx expo run:android
```

## 4. Habilitar permissão de Notificações

1. Abra o app
2. O app vai perguntar: toque em **"Abrir configurações"**
3. Em **Configurações → Apps → Acesso especial a apps → Acesso a notificações**
4. Habilite **FinanceAI**

A partir daí o `FinanceNotificationService` já está escutando automaticamente.

## Arquitetura

```
Notificação de banco
       ↓
FinanceNotificationService.java   ← Android NotificationListenerService
       ↓
NotificationEventEmitter.java     ← Ponte Java → JS (DeviceEventEmitter)
       ↓
useNotificationListener.ts        ← Hook React Native
       ↓
notificationParser.ts             ← Regex extrai valor + estabelecimento
       ↓
storage.ts (MMKV)                 ← Persiste CardExpense
       ↓
DashboardScreen / StatementScreen ← Exibe + permite edição
```

## Bancos suportados (detecção automática)

| App | Package |
|-----|---------|
| Nubank | com.nu.production |
| Itaú | br.com.itau |
| Bradesco | br.com.bradesco |
| Banco do Brasil | br.com.bb.android |
| Santander | br.com.santander.benfico |
| Inter | br.com.inter |
| C6 Bank | com.c6bank.app |
| PicPay | com.picpay |
| Banco Original | br.com.original.bank |
| Stone | com.stone.banking |
| PagBank | com.pagbank |

Para adicionar outros bancos: edite `BANK_PACKAGES` em `FinanceNotificationService.java`.
