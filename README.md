# MedRecords Frontend

Frontend do projeto MedRecords, desenvolvido com React + TypeScript + Vite.

## Funcionalidades implementadas

- Cadastro e login de usuario.
- Sessao autenticada com persistencia local e refresh token.
- Dashboard com:
  - Cadastro e edicao de informacoes clinicas.
  - Definicao/alteracao de senha publica.
  - Ativacao/desativacao do perfil publico.
  - Geracao e exibicao do QR code de acesso.
  - Payload de impressao do QR e da senha publica (separados).
  - Exclusao completa da conta.
- Pagina publica `/public/:slug` com validacao por senha publica.

## Requisitos

- Node.js 20+
- Backend MedRecords rodando (padrao: `http://localhost:3000/api/v1`)

## Configuracao

1. Copie variaveis de ambiente:
   - PowerShell: `Copy-Item .env.example .env`
2. Instale dependencias:
   - `npm install`
3. Rode em desenvolvimento:
   - `npm run dev`

## Variaveis de ambiente

- `VITE_API_URL`: URL base da API backend.
  - Exemplo: `http://localhost:3000/api/v1`

## Scripts

- `npm run dev`: inicia ambiente de desenvolvimento.
- `npm run build`: gera build de producao.
- `npm run lint`: valida padroes de codigo.
- `npm run preview`: sobe preview local do build.

## Rotas principais

- `/login`
- `/register`
- `/dashboard`
- `/public/:slug`

## Observacoes

- Este frontend foi implementado conforme os requisitos da Fase 1 (US01-US10) e integrado ao backend previamente desenvolvido.
