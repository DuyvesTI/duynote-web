-- DuyNote SaaS Initial PostgreSQL Migration
-- Multi-tenant schema with Full-Text Search (tsvector + GIN), chunk tracking,
-- immutable usage_ledger, and idempotent webhook_events.

CREATE TABLE IF NOT EXISTS "users" (
  "id" text PRIMARY KEY NOT NULL,
  "cognito_sub" text NOT NULL,
  "email" text NOT NULL,
  "display_name" text,
  "avatar_url" text,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "users_cognito_sub_uidx" ON "users" ("cognito_sub");
CREATE UNIQUE INDEX IF NOT EXISTS "users_email_uidx" ON "users" ("email");

CREATE TABLE IF NOT EXISTS "subscriptions" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "plan_id" varchar(32) DEFAULT 'trial' NOT NULL,
  "status" varchar(32) DEFAULT 'trialing' NOT NULL,
  "provider" varchar(32) DEFAULT 'internal' NOT NULL,
  "external_subscription_id" text,
  "external_customer_id" text,
  "monthly_quota_seconds" integer DEFAULT 3600 NOT NULL,
  "current_period_start" timestamptz DEFAULT now() NOT NULL,
  "current_period_end" timestamptz DEFAULT now() NOT NULL,
  "cancel_at_period_end" boolean DEFAULT false NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "subscriptions_user_id_uidx" ON "subscriptions" ("user_id");

CREATE TABLE IF NOT EXISTS "folders" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "name" varchar(120) NOT NULL,
  "color_hex" varchar(16) DEFAULT '#3B82F6' NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "folders_user_id_idx" ON "folders" ("user_id");

CREATE TABLE IF NOT EXISTS "notes" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "folder_id" text REFERENCES "folders"("id") ON DELETE SET NULL,
  "title" text DEFAULT 'Sin título' NOT NULL,
  "content_markdown" text DEFAULT '' NOT NULL,
  "is_pinned" boolean DEFAULT false NOT NULL,
  "search_vector" tsvector,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "notes_user_updated_idx" ON "notes" ("user_id", "updated_at");
CREATE INDEX IF NOT EXISTS "notes_folder_idx" ON "notes" ("folder_id");
CREATE INDEX IF NOT EXISTS "notes_search_vector_gin_idx" ON "notes" USING GIN ("search_vector");

CREATE OR REPLACE FUNCTION notes_search_vector_trigger() RETURNS trigger AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('spanish', coalesce(NEW.title, '')), 'A') ||
    setweight(to_tsvector('spanish', coalesce(NEW.content_markdown, '')), 'B');
  RETURN NEW;
END
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS notes_search_vector_update ON "notes";
CREATE TRIGGER notes_search_vector_update
BEFORE INSERT OR UPDATE OF title, content_markdown ON "notes"
FOR EACH ROW EXECUTE FUNCTION notes_search_vector_trigger();

CREATE TABLE IF NOT EXISTS "recordings" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "note_id" text NOT NULL REFERENCES "notes"("id") ON DELETE CASCADE,
  "mime_type" varchar(64) DEFAULT 'audio/webm;codecs=opus' NOT NULL,
  "source_mode" varchar(16) DEFAULT 'mic' NOT NULL,
  "template" varchar(32) DEFAULT 'meeting' NOT NULL,
  "duration_ms" integer DEFAULT 0 NOT NULL,
  "transcript" text,
  "status" varchar(32) DEFAULT 'recording' NOT NULL,
  "error_message" text,
  "stt_provider_used" text,
  "llm_provider_used" text,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "recordings_user_idx" ON "recordings" ("user_id");
CREATE INDEX IF NOT EXISTS "recordings_note_idx" ON "recordings" ("note_id");

CREATE TABLE IF NOT EXISTS "recording_chunks" (
  "id" text PRIMARY KEY NOT NULL,
  "recording_id" text NOT NULL REFERENCES "recordings"("id") ON DELETE CASCADE,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "seq" integer NOT NULL,
  "s3_key" text NOT NULL,
  "mime_type" varchar(64) NOT NULL,
  "duration_sec" integer DEFAULT 0 NOT NULL,
  "byte_size" integer DEFAULT 0 NOT NULL,
  "status" varchar(32) DEFAULT 'presigned' NOT NULL,
  "transcript_text" text,
  "s3_deleted_at" timestamptz,
  "error_message" text,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "recording_chunks_rec_seq_uidx" ON "recording_chunks" ("recording_id", "seq");
CREATE INDEX IF NOT EXISTS "recording_chunks_user_idx" ON "recording_chunks" ("user_id");

CREATE TABLE IF NOT EXISTS "tags" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "name" varchar(64) NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "tags_user_name_uidx" ON "tags" ("user_id", "name");

CREATE TABLE IF NOT EXISTS "note_tags" (
  "note_id" text NOT NULL REFERENCES "notes"("id") ON DELETE CASCADE,
  "tag_id" text NOT NULL REFERENCES "tags"("id") ON DELETE CASCADE,
  PRIMARY KEY ("note_id", "tag_id")
);

CREATE TABLE IF NOT EXISTS "note_revisions" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "note_id" text NOT NULL REFERENCES "notes"("id") ON DELETE CASCADE,
  "recording_id" text REFERENCES "recordings"("id") ON DELETE SET NULL,
  "previous_title" text NOT NULL,
  "previous_markdown" text NOT NULL,
  "proposed_title" text,
  "proposed_markdown" text,
  "transcript_snapshot" text,
  "source" varchar(32) DEFAULT 'ai_enrichment' NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "note_revisions_note_created_idx" ON "note_revisions" ("note_id", "created_at");

CREATE TABLE IF NOT EXISTS "usage_ledger" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "recording_id" text REFERENCES "recordings"("id") ON DELETE SET NULL,
  "chunk_id" text,
  "seconds_consumed" integer NOT NULL,
  "period_start" timestamptz NOT NULL,
  "reason" varchar(64) DEFAULT 'stt_chunk' NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "usage_ledger_user_period_idx" ON "usage_ledger" ("user_id", "period_start");
CREATE UNIQUE INDEX IF NOT EXISTS "usage_ledger_chunk_uidx" ON "usage_ledger" ("chunk_id");

CREATE TABLE IF NOT EXISTS "webhook_events" (
  "event_id" text PRIMARY KEY NOT NULL,
  "provider" varchar(32) NOT NULL,
  "event_type" varchar(120) NOT NULL,
  "payload_json" text NOT NULL,
  "processed_at" timestamptz DEFAULT now() NOT NULL
);
