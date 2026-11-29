# foliOS

Portfolio for harashish.in with an AI chatbot, Sherdil, that answers questions about Harashish using RAG over `content/facts.md` and `content/jokes.md`.

## Layout
| Path | What |
|---|---|
| `backend/` | Spring Boot 4.2 + Spring AI 2.1 API (Java 25, Maven) |
| `content/facts.md` | Fact sheet the bot retrieves from |
| `content/jokes.md` | Sherdil's joke bank, retrieved by topic |
| `frontend/` | Next.js 16 site with the Sherdil chat widget (see frontend/README.md) |
| `infra/docker-compose.local.yml` | Local Postgres (pgvector) + Redis |

## Run locally
1. Install JDK 25 and Docker Desktop.
2. Start dependencies: `docker compose -f infra/docker-compose.local.yml up -d`
3. Copy `backend/.env.example` to `backend/.env` and set `GEMINI_API_KEY`.
4. From `backend/`: `./mvnw spring-boot:run`
5. Check: http://localhost:8080/actuator/health
6. Frontend: `cd frontend && npm install && npm run dev` (http://localhost:3000)
