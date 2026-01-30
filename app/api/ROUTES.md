# Rotas da API (pasta `app/api`)

Este arquivo lista todas as rotas encontradas em `app/api` com o caminho HTTP correspondente (segundo a convenção do Next.js App Router) e o arquivo de origem no projeto. Use este resumo para montar seu prompt de migração para Node.

- **/api/athlete-groups** : `app/api/athlete-groups/route.ts`
- **/api/athletes** : `app/api/athletes/route.ts`
- **/api/athletes/:id/goals** : `app/api/athletes/[id]/goals/route.ts`
- **/api/athletes/:id/goals/:goalId** : `app/api/athletes/[id]/goals/[goalId]/route.ts`
- **/api/auth/[...nextauth]** (catch-all NextAuth) : `app/api/auth/[...nextauth]/route.ts`
- **/api/refresh** : `app/api/refresh/route.ts`
- **/api/goals/:goalId/progress** : `app/api/goals/[goalId]/progress/route.ts`
- **/api/goals/:goalId/status** : `app/api/goals/[goalId]/status/route.ts`
- **/api/revoke** : `app/api/revoke/route.ts`
- **/api/sports** : `app/api/sports/route.ts`
- **/api/training-models** : `app/api/training-models/route.ts`
- **/api/training-models/:id** : `app/api/training-models/[id]/route.ts`

Observações:

- Os segmentos entre colchetes (`[id]`, `[goalId]`) representam parâmetros dinâmicos nas rotas — em Node/Express ficariam como `:id` ou `:goalId`.
- A rota `auth/[...nextauth]` é um catch-all do NextAuth (mapeia múltiplos subcaminhos) — em Node pode ser implementada com um handler que recebe qualquer subpath ou com rotas explícitas.
- Se quiser que eu extraia os métodos HTTP (GET/POST/PUT/DELETE) e o conteúdo dos handlers (para gerar stubs Express/Node), diga que quer que eu leia cada `route.ts` e eu gero os handlers equivalentes em Node.

Próximo passo sugerido: pedir para eu gerar stubs Express (ou Fastify) para todas essas rotas, incluindo parâmetros e validações.
