# Guía de Despliegue en Producción — DuyNote Web App / PWA SaaS (AWS)

Esta guía resume los pasos exactos para conectar **AWS Amplify Hosting**, **Amazon Cognito**, **Amazon S3 (CORS + Lifecycle 24h)**, **PostgreSQL (Neon o AWS RDS)** y los webhooks de **Reveniu / Lemon Squeezy**.

---

## 1. Base de Datos PostgreSQL (Neon o AWS RDS)

1. Crea una base de datos PostgreSQL 15+ (Neon o AWS RDS con SSL habilitado).
2. Obtén la cadena de conexión:
   ```text
   DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/duynote?sslmode=require
   ```
3. Aplica la migración SQL versionada desde `web/`:
   ```bash
   cd web
   DATABASE_URL="postgresql://..." npm run db:migrate
   ```
   Esto crea las 11 tablas (`users`, `subscriptions`, `folders`, `notes`, `recordings`, `recording_chunks`, `tags`, `note_tags`, `note_revisions`, `usage_ledger`, `webhook_events`), el índice GIN `tsvector` y el trigger automático de búsqueda Full-Text en español.

---

## 2. Amazon Cognito (Email/Password + Google OAuth)

1. Crea un **Cognito User Pool** en la región deseada (ej. `us-east-1`) con inicio de sesión por **Email**.
2. Crea un **App Client** (Web Application):
   - Habilita el flujo `ALLOW_USER_PASSWORD_AUTH` y `ALLOW_REFRESH_TOKEN_AUTH`.
   - Callback URL: `https://TU-DOMINIO/api/auth/callback`
   - Sign-out URL: `https://TU-DOMINIO/login`
   - Scopes OAuth: `openid`, `email`, `profile` (`Authorization code grant`).
3. En **Social identity providers**, conecta **Google** (Client ID y Client Secret desde Google Cloud Console) y habilita un dominio de **Hosted UI** (ej. `https://duynote-auth.auth.us-east-1.amazoncognito.com`).
4. Guarda en variables de entorno:
   - `AUTH_MODE=cognito`
   - `NEXT_PUBLIC_AUTH_MODE=cognito`
   - `COGNITO_REGION`, `COGNITO_USER_POOL_ID`, `COGNITO_CLIENT_ID`, `COGNITO_CLIENT_SECRET` (si aplica), `COGNITO_DOMAIN`, `COGNITO_REDIRECT_URI`.

---

## 3. Amazon S3 (Bucket Privado Temporal + CORS + Lifecycle 24h)

1. Crea un bucket S3 privado (ej. `duynote-audio-chunks-private`) con **Block all public access = ON** y cifrado SSE-S3 / KMS habilitado.
2. Configura **CORS** en el bucket (reemplaza `https://TU-DOMINIO` por tu URL de Amplify):
   ```json
   [
     {
       "AllowedHeaders": ["Content-Type", "x-amz-*"],
       "AllowedMethods": ["PUT", "HEAD"],
       "AllowedOrigins": [
         "https://TU-DOMINIO",
         "http://localhost:3000"
       ],
       "ExposeHeaders": ["ETag"],
       "MaxAgeSeconds": 3000
     }
   ]
   ```
3. Configura la **Lifecycle Rule de 24 horas** (red de seguridad adicional al `DeleteObject` inmediato que ejecuta `chunk-done`):
   ```json
   {
     "Rules": [
       {
         "ID": "ExpireAudioChunks24h",
         "Status": "Enabled",
         "Filter": { "Prefix": "chunks/" },
         "Expiration": { "Days": 1 },
         "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 1 }
       }
     ]
   }
   ```
4. Permisos IAM mínimos para el rol SSR de Amplify (o usuario IAM dedicado):
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
         "Resource": "arn:aws:s3:::duynote-audio-chunks-private/chunks/*"
       }
     ]
   }
   ```
5. Define las variables **sin prefijo `AWS_`** (AWS Amplify Console reserva el prefijo `AWS_`):
   - `STORAGE_MODE=s3`
   - `S3_REGION=us-east-2`
   - `S3_BUCKET=tu-bucket-privado`
   - `S3_ACCESS_KEY_ID=...`
   - `S3_SECRET_ACCESS_KEY=...`

---

## 4. AWS Amplify Hosting (`appRoot: web`)

1. Conecta el repositorio en **AWS Amplify Hosting** (SSR / Next.js 15).
   - Si conectas el monorepo raíz, Amplify usa `/amplify.yml` (`appRoot: web`).
   - Si conectas directamente `DuyvesTI/duynote-web`, Amplify usa `web/amplify.yml`.

---

## 5. Mercado Pago Suscripciones (Chile · CLP)

1. Crea una aplicación en [Mercado Pago Developers](https://www.mercadopago.cl/developers) y copia tu **Access Token** de producción.
2. Configura un **Webhook** apuntando a:
   `https://TU-DOMINIO/api/webhooks/mercadopago`
   suscrito al evento **`subscription_preapproval`**.
3. Define en Amplify:
   - `MERCADOPAGO_ACCESS_TOKEN=...`
   - `MERCADOPAGO_WEBHOOK_SECRET=...`
   - `MERCADOPAGO_PORTAL_URL=https://www.mercadopago.cl/subscriptions`
2. El archivo `amplify.yml` en la raíz del repositorio ya configura `appRoot: web`, Node 20, `npm ci`, exportación segura de variables al entorno de build SSR y cache de `.next/cache`.
   - *Nota:* Si conectas directamente el sub-repositorio `web/` como raíz en Amplify, elimina `appRoot: web` de la copia de `amplify.yml`.
3. Agrega todas las variables de producción en **Amplify → Environment variables** usando `web/.env.example` como lista de control:
   - `AUTH_MODE=cognito`, `NEXT_PUBLIC_AUTH_MODE=cognito`
   - `STORAGE_MODE=s3`
   - `DATABASE_URL`
   - `GROQ_API_KEY` (y opcionalmente `DEEPGRAM_API_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY` para fallback automático)
   - `REVENIU_WEBHOOK_SECRET`, `REVENIU_CHECKOUT_URL_PRO_15H`
   - `LEMONSQUEEZY_WEBHOOK_SECRET`, `LEMONSQUEEZY_CHECKOUT_URL_PRO_15H`

---

## 5. Webhooks de Pago (Reveniu y Lemon Squeezy)

- **Reveniu (Chile):** Apunta el webhook a `https://TU-DOMINIO/api/webhooks/reveniu` con el secreto compartido en `REVENIU_WEBHOOK_SECRET`.
- **Lemon Squeezy (Internacional):** Apunta el webhook a `https://TU-DOMINIO/api/webhooks/lemonsqueezy` seleccionando los eventos `subscription_created`, `subscription_updated`, `subscription_cancelled`, `subscription_expired`, `subscription_payment_success`, `subscription_payment_failed`, usando el secreto en `LEMONSQUEEZY_WEBHOOK_SECRET`.

Ambos endpoints validan la firma HMAC-SHA256 sobre el `rawBody` con comparación en tiempo constante y registran `event_id` en `webhook_events` para garantizar idempotencia estricta.
