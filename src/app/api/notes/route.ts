import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { and, desc, eq, inArray, or, sql } from "drizzle-orm";
import { z } from "zod";
import { folders, getDb, notes, noteTags, tags } from "@/lib/db/client";
import { handleApiError, requireUser } from "@/lib/auth/requireUser";

const createNoteSchema = z.object({
  title: z.string().max(240).optional().default("Sin título"),
  contentMarkdown: z.string().max(500_000).optional().default(""),
  folderId: z.string().nullable().optional(),
  isPinned: z.boolean().optional().default(false),
});

export async function GET(request: Request) {
  try {
    const { user } = await requireUser(request);
    const url = new URL(request.url);
    const folderId = url.searchParams.get("folderId");
    const q = url.searchParams.get("q")?.trim();
    const pinnedOnly = url.searchParams.get("pinned") === "true";

    const db = await getDb();
    const conditions = [eq(notes.userId, user.id)];

    if (folderId === "unfiled") {
      conditions.push(sql`${notes.folderId} IS NULL`);
    } else if (folderId && folderId !== "all") {
      conditions.push(eq(notes.folderId, folderId));
    }

    if (pinnedOnly) {
      conditions.push(eq(notes.isPinned, true));
    }

    if (q) {
      const likePattern = `%${q}%`;
      const ftsMatch = or(
        sql`${notes.searchVector} @@ websearch_to_tsquery('spanish', ${q})`,
        sql`${notes.title} ILIKE ${likePattern}`,
        sql`${notes.contentMarkdown} ILIKE ${likePattern}`
      );
      if (ftsMatch) conditions.push(ftsMatch);
    }

    const noteRows = await db
      .select({
        id: notes.id,
        userId: notes.userId,
        folderId: notes.folderId,
        title: notes.title,
        contentMarkdown: notes.contentMarkdown,
        isPinned: notes.isPinned,
        createdAt: notes.createdAt,
        updatedAt: notes.updatedAt,
      })
      .from(notes)
      .where(and(...conditions))
      .orderBy(desc(notes.isPinned), desc(notes.updatedAt))
      .limit(200);

    const noteIds = noteRows.map((n) => n.id);
    const tagsByNoteId = new Map<string, { id: string; name: string }[]>();

    if (noteIds.length > 0) {
      const tagJoins = await db
        .select({
          noteId: noteTags.noteId,
          tagId: tags.id,
          tagName: tags.name,
        })
        .from(noteTags)
        .innerJoin(tags, eq(noteTags.tagId, tags.id))
        .where(
          and(inArray(noteTags.noteId, noteIds), eq(tags.userId, user.id))
        );

      for (const row of tagJoins) {
        const current = tagsByNoteId.get(row.noteId) ?? [];
        current.push({ id: row.tagId, name: row.tagName });
        tagsByNoteId.set(row.noteId, current);
      }
    }

    return NextResponse.json({
      notes: noteRows.map((n) => ({
        ...n,
        tags: tagsByNoteId.get(n.id) ?? [],
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const { user } = await requireUser(request);
    const body = await request.json();
    const parsed = createNoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Datos inválidos." },
        { status: 400 }
      );
    }

    const db = await getDb();
    let validFolderId: string | null = null;
    if (parsed.data.folderId) {
      const [folder] = await db
        .select({ id: folders.id })
        .from(folders)
        .where(
          and(
            eq(folders.id, parsed.data.folderId),
            eq(folders.userId, user.id)
          )
        )
        .limit(1);
      if (folder) {
        validFolderId = folder.id;
      }
    }

    const now = new Date();
    const [created] = await db
      .insert(notes)
      .values({
        id: crypto.randomUUID(),
        userId: user.id,
        folderId: validFolderId,
        title: parsed.data.title.trim() || "Sin título",
        contentMarkdown: parsed.data.contentMarkdown,
        isPinned: parsed.data.isPinned,
        createdAt: now,
        updatedAt: now,
      })
      .returning({
        id: notes.id,
        userId: notes.userId,
        folderId: notes.folderId,
        title: notes.title,
        contentMarkdown: notes.contentMarkdown,
        isPinned: notes.isPinned,
        createdAt: notes.createdAt,
        updatedAt: notes.updatedAt,
      });

    return NextResponse.json({ note: { ...created, tags: [] } }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
