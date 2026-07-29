# CHOE Platform

Plataforma oficial de desenvolvimento com frontend Next.js 15, backend NestJS, Prisma e PostgreSQL.

## Estrutura

- frontend: aplicação Next.js com React, TypeScript e Tailwind CSS
- backend: API NestJS com Prisma
- docker-compose: ambiente com frontend, backend e PostgreSQL

## Como executar

1. Copie o arquivo .env.example para .env.
2. Instale as dependências em frontend e backend.
3. Inicie os containers com Docker Compose.

```bash
docker compose up --build
```

## Próximo passo

A próxima etapa será a modelagem do banco de dados seguindo a arquitetura DDD + Prisma + RBAC + Auditoria + IA + Plataforma de Estudos.
