import {
  boolean,
  customType,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

const tsvector = customType<{ data: string }>({
  dataType() {
    return "tsvector";
  },
});

export type PlanId = "trial" | "pro_15h";
export type SubscriptionStatus = "trialing" | "active" | "past_due" | "canceled";
export type BillingProvider =
  | "internal"
  | "mercadopago"
  | "paddle"
  | "reveniu"
  | "lemonsqueezy";
export type RecordingSourceMode = "mic" | "mic_tab";
export type RecordingStatus =
  | "recording"
  | "transcribing"
  | "enriching"
  | "completed"
  | "error";
export type ChunkStatus =
  | "presigned"
  | "uploaded"
  | "transcribed"
  | "deleted_from_s3"
  | "error";
export type RevisionSource = "ai_enrichment" | "manual_snapshot" | "restore";

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    cognitoSub: text("cognito_sub").notNull(),
    email: text("email").notNull(),
    displayName: text("display_name"),
    avatarUrl: text("avatar_url"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("users_cognito_sub_uidx").on(table.cognitoSub),
    uniqueIndex("users_email_uidx").on(table.email),
  ]
);

export const subscriptions = pgTable(
  "subscriptions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    planId: varchar("plan_id", { length: 32 })
      .$type<PlanId>()
      .notNull()
      .default("trial"),
    status: varchar("status", { length: 32 })
      .$type<SubscriptionStatus>()
      .notNull()
      .default("trialing"),
    provider: varchar("provider", { length: 32 })
      .$type<BillingProvider>()
      .notNull()
      .default("internal"),
    externalSubscriptionId: text("external_subscription_id"),
    externalCustomerId: text("external_customer_id"),
    monthlyQuotaSeconds: integer("monthly_quota_seconds").notNull().default(3600),
    currentPeriodStart: timestamp("current_period_start", { withTimezone: true })
      .notNull()
      .defaultNow(),
    currentPeriodEnd: timestamp("current_period_end", { withTimezone: true })
      .notNull()
      .defaultNow(),
    cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex("subscriptions_user_id_uidx").on(table.userId)]
);

export const folders = pgTable(
  "folders",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 120 }).notNull(),
    colorHex: varchar("color_hex", { length: 16 }).notNull().default("#3B82F6"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("folders_user_id_idx").on(table.userId)]
);

export const notes = pgTable(
  "notes",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    folderId: text("folder_id").references(() => folders.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull().default("Sin título"),
    contentMarkdown: text("content_markdown").notNull().default(""),
    isPinned: boolean("is_pinned").notNull().default(false),
    searchVector: tsvector("search_vector"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("notes_user_updated_idx").on(table.userId, table.updatedAt),
    index("notes_folder_idx").on(table.folderId),
  ]
);

export const recordings = pgTable(
  "recordings",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    noteId: text("note_id")
      .notNull()
      .references(() => notes.id, { onDelete: "cascade" }),
    mimeType: varchar("mime_type", { length: 64 })
      .notNull()
      .default("audio/webm;codecs=opus"),
    sourceMode: varchar("source_mode", { length: 16 })
      .$type<RecordingSourceMode>()
      .notNull()
      .default("mic"),
    template: varchar("template", { length: 32 }).notNull().default("meeting"),
    durationMs: integer("duration_ms").notNull().default(0),
    transcript: text("transcript"),
    status: varchar("status", { length: 32 })
      .$type<RecordingStatus>()
      .notNull()
      .default("recording"),
    errorMessage: text("error_message"),
    sttProviderUsed: text("stt_provider_used"),
    llmProviderUsed: text("llm_provider_used"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("recordings_user_idx").on(table.userId),
    index("recordings_note_idx").on(table.noteId),
  ]
);

export const recordingChunks = pgTable(
  "recording_chunks",
  {
    id: text("id").primaryKey(),
    recordingId: text("recording_id")
      .notNull()
      .references(() => recordings.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    seq: integer("seq").notNull(),
    s3Key: text("s3_key").notNull(),
    mimeType: varchar("mime_type", { length: 64 }).notNull(),
    durationSec: integer("duration_sec").notNull().default(0),
    byteSize: integer("byte_size").notNull().default(0),
    status: varchar("status", { length: 32 })
      .$type<ChunkStatus>()
      .notNull()
      .default("presigned"),
    transcriptText: text("transcript_text"),
    s3DeletedAt: timestamp("s3_deleted_at", { withTimezone: true }),
    errorMessage: text("error_message"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("recording_chunks_rec_seq_uidx").on(table.recordingId, table.seq),
    index("recording_chunks_user_idx").on(table.userId),
  ]
);

export const tags = pgTable(
  "tags",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 64 }).notNull(),
  },
  (table) => [uniqueIndex("tags_user_name_uidx").on(table.userId, table.name)]
);

export const noteTags = pgTable(
  "note_tags",
  {
    noteId: text("note_id")
      .notNull()
      .references(() => notes.id, { onDelete: "cascade" }),
    tagId: text("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.noteId, table.tagId] })]
);

export const noteRevisions = pgTable(
  "note_revisions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    noteId: text("note_id")
      .notNull()
      .references(() => notes.id, { onDelete: "cascade" }),
    recordingId: text("recording_id").references(() => recordings.id, {
      onDelete: "set null",
    }),
    previousTitle: text("previous_title").notNull(),
    previousMarkdown: text("previous_markdown").notNull(),
    proposedTitle: text("proposed_title"),
    proposedMarkdown: text("proposed_markdown"),
    transcriptSnapshot: text("transcript_snapshot"),
    source: varchar("source", { length: 32 })
      .$type<RevisionSource>()
      .notNull()
      .default("ai_enrichment"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("note_revisions_note_created_idx").on(table.noteId, table.createdAt),
  ]
);

export const usageLedger = pgTable(
  "usage_ledger",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    recordingId: text("recording_id").references(() => recordings.id, {
      onDelete: "set null",
    }),
    chunkId: text("chunk_id"),
    secondsConsumed: integer("seconds_consumed").notNull(),
    periodStart: timestamp("period_start", { withTimezone: true }).notNull(),
    reason: varchar("reason", { length: 64 }).notNull().default("stt_chunk"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("usage_ledger_user_period_idx").on(table.userId, table.periodStart),
    uniqueIndex("usage_ledger_chunk_uidx").on(table.chunkId),
  ]
);

export const webhookEvents = pgTable("webhook_events", {
  eventId: text("event_id").primaryKey(),
  provider: varchar("provider", { length: 32 }).notNull(),
  eventType: varchar("event_type", { length: 120 }).notNull(),
  payloadJson: text("payload_json").notNull(),
  processedAt: timestamp("processed_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type UserRecord = typeof users.$inferSelect;
export type SubscriptionRecord = typeof subscriptions.$inferSelect;
export type FolderRecord = typeof folders.$inferSelect;
export type NoteRecord = typeof notes.$inferSelect;
export type RecordingRecord = typeof recordings.$inferSelect;
export type RecordingChunkRecord = typeof recordingChunks.$inferSelect;
export type TagRecord = typeof tags.$inferSelect;
export type NoteRevisionRecord = typeof noteRevisions.$inferSelect;
export type UsageLedgerRecord = typeof usageLedger.$inferSelect;
