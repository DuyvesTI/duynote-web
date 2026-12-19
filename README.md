# DuyNote Web App / PWA SaaS (v2.0.0)

Aplicación web progresiva (PWA) y landing oficial de **DuyNote** por **DTI DuyvesTI**, preparada para despliegue SSR en **AWS Amplify Hosting**.

## Características principales

- **Marketing & Legal:** Landing oficial, sección de precios y políticas de privacidad (`/`, `/privacidad`, `/privacy`) en el route group `(marketing)`.
- **Autenticación:** Amazon Cognito (Email/Password + Google OAuth) con modo de desarrollo local (`AUTH_MODE=mock`).
- **Notas y Carpetas Multi-tenant:** PostgreSQL + Drizzle ORM con búsqueda Full-Text (`tsvector` + GIN), etiquetas, fijado y checkboxes interactivos (`- [ ]`).
- **Grabación Web Resiliente:** Mezcla en tiempo real Micrófono + Audio de Pestaña (Meet/Zoom/Teams), rotación limpia de segmentos autocontenidos cada 50s, cola offline en IndexedDB, Wake Lock y modo pantalla tenue para iOS.
- **IA en Backend (SSE):** Subida directa a Amazon S3 por Presigned PUT, transcripción STT (Groq Whisper Turbo / Deepgram Nova-3) con borrado inmediato en S3 y generación de minutas en streaming con fallback automático (Groq → Gemini → OpenAI) y visor Diff.
- **Cuotas y Monetización:** Libro inmutable `usage_ledger`, `quotaGuard` con avisos al 80%/100% + margen de gracia, y webhooks idempotentes firmados para Reveniu (Chile) y Lemon Squeezy (Internacional).

## Desarrollo local

```bash
cp .env.example .env.local
npm install
npm run dev
```

## Scripts útiles

- `npm run dev` — Servidor de desarrollo Next.js 15
- `npm run typecheck` — Verificación TypeScript (`tsc --noEmit`)
- `npm run lint` — ESLint (`next lint`)
- `npm test` — Tests unitarios y de integración con Vitest
- `npm run build` — Build de producción Next.js
- `npm run db:migrate` — Aplica migraciones SQL sobre `DATABASE_URL`

## Despliegue en AWS Amplify

Consulta la guía paso a paso en [DEPLOY_AWS.md](./DEPLOY_AWS.md).
