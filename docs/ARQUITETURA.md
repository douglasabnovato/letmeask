# Arquitetura — Letmeask

## 1. C4

```mermaid
flowchart LR
  A([Apresentador]) --> SPA[SPA React 18 + Vite - GitHub Pages preparado]
  P([Participante]) --> SPA
  SPA -->|Google Sign-In| AUTH[Firebase Auth]
  SPA -->|tempo real| RTDB[(Realtime Database + database.rules.json)]
```

```mermaid
flowchart TB
  main[main.tsx] --> App[App.tsx - rotas]
  App --> Home & NewRoom & Room & AdminRoom & NotFound
  Room & AdminRoom --> useRoom[hooks/useRoom.ts]
  useRoom --> dom[domain/questions.ts - regras puras]
  useRoom --> fb[services/firebase.ts]
  App --> Auth[contexts/AuthContext.tsx] --> fb
```

Não há servidor próprio: a regra de negócio de autorização vive em `database.rules.json`, que é o "back-end" do projeto. Por isso o grupo da rubrica é fullstack.

## 2. Modelo de dados

```
rooms/{roomId}
  title: string (1..100)      authorId: uid (imutável)
  createdAt: TIMESTAMP        endedAt?: TIMESTAMP
  questions/{questionId}
    content (1..1000)  author {name, avatar}  authorId  createdAt
    isAnswered  isHighlighted
    likes/{uid} { authorId }
```

## 3. Matriz de permissões (regras)

| Ação | Visitante | Participante | Dono |
|---|---|---|---|
| Ler uma sala | ✅ | ✅ | ✅ |
| Listar todas as salas | ❌ | ❌ | ❌ |
| Criar sala | ❌ | ✅ (como dono) | — |
| Perguntar | ❌ | ✅ em nome próprio, sala aberta | ✅ |
| Curtir / descurtir | ❌ | ✅ uma por pessoa, só a própria | ✅ |
| Destacar, responder, remover, encerrar | ❌ | ❌ | ✅ |

## 4. ADRs

| # | Decisão | Motivo | Alternativa rejeitada |
|---|---|---|---|
| ADR-01 | Vite 8 + Vitest no lugar de CRA 4 + node-sass | CRA descontinuado, node-sass não compila no Node 20, alertas de audit herdados | Atualizar react-scripts (também descontinuado) |
| ADR-02 | Manter Firebase compat (v11) | Menor mudança no código; API modular fica para o próximo ciclo | Migrar tudo para API modular agora |
| ADR-03 | Datas com `ServerValue.TIMESTAMP` | Ordem confiável; as regras recusam data de pergunta no futuro | `new Date()` no cliente |
| ADR-04 | Diálogo próprio com `role="alertdialog"` (ConfirmDialog) | Acessível, sem dependência | react-modal / `confirm()` |
| ADR-05 | Testes de regras com `@firebase/rules-unit-testing` + emulador | Regras são a camada de segurança | Confiar só na interface |
| ADR-06 (16/11/2026) | Teste de ponta a ponta com Playwright e axe nos emuladores de Auth e de Realtime Database, projeto `demo-letmeask` | O login Google real exige conta do responsável; o emulador tem popup de login falso e aplica as mesmas regras, sem tocar recurso real | Simular o Firebase no navegador (não testa SDK, rede nem regras) |
| ADR-07 (26/12/2026) | Demonstração sem Firebase: `services/demo.ts` imita a parte do Realtime Database que as telas usam e grava só no `localStorage`; as salas dela começam com `demo-` | Qualquer pessoa vê o produto sem conta, chave nem login, com as telas de verdade | Telas separadas só para a demonstração (envelheceriam); emulador do Firebase (pede Java) |
