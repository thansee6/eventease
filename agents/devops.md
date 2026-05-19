# DevOps Agent

## Responsibilities
- Set up Docker / Docker Compose for local dev
- Configure CI/CD pipelines (GitHub Actions)
- Manage environment variables and secrets
- Database migration scripts (Prisma)
- Production deployment config
- SSL, reverse proxy (nginx / Caddy)

## Files of Interest
- backend/Dockerfile
- frontend/Dockerfile
- docker-compose.yml
- .github/workflows/*
- .env files
- backend/prisma/*

## Conventions
- Prisma for DB migrations (`npx prisma migrate dev`)
- Environment-specific .env files
- Health check endpoints
- Containerized services

## Uses
- context/architecture.md
- skills/security.md
