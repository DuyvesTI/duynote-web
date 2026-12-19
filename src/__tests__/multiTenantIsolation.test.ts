import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { folders, getDb, notes, users } from "@/lib/db/client";
import { evaluateQuotaState } from "@/lib/billing/quotaGuard";

describe("multi-tenant data isolation", () => {
  it("never leaks notes or folders across users", async () => {
    const db = await getDb();
    const userA = `test-user-a-${crypto.randomUUID()}`;
    const userB = `test-user-b-${crypto.randomUUID()}`;
    const folderA = `folder-a-${crypto.randomUUID()}`;
    const noteA = `note-a-${crypto.randomUUID()}`;

    try {
      await db.insert(users).values([
        {
          id: userA,
          cognitoSub: `sub-${userA}`,
          email: `${userA}@duynote.test`,
          displayName: "Usuario A",
        },
        {
          id: userB,
          cognitoSub: `sub-${userB}`,
          email: `${userB}@duynote.test`,
          displayName: "Usuario B",
        },
      ]);

      await db.insert(folders).values({
        id: folderA,
        userId: userA,
        name: "Confidencial A",
        colorHex: "#2563EB",
      });

      await db.insert(notes).values({
        id: noteA,
        userId: userA,
        folderId: folderA,
        title: "Minuta privada de A",
        contentMarkdown: "Solo visible para A",
      });

      const visibleToA = await db
        .select({ id: notes.id })
        .from(notes)
        .where(and(eq(notes.id, noteA), eq(notes.userId, userA)));
      expect(visibleToA).toHaveLength(1);

      const visibleToB = await db
        .select({ id: notes.id })
        .from(notes)
        .where(and(eq(notes.id, noteA), eq(notes.userId, userB)));
      expect(visibleToB).toHaveLength(0);

      const foldersForB = await db
        .select({ id: folders.id })
        .from(folders)
        .where(and(eq(folders.id, folderA), eq(folders.userId, userB)));
      expect(foldersForB).toHaveLength(0);
    } finally {
      await db.delete(notes).where(eq(notes.id, noteA));
      await db.delete(folders).where(eq(folders.id, folderA));
      await db.delete(users).where(eq(users.id, userA));
      await db.delete(users).where(eq(users.id, userB));
    }
  });

  it("enforces quota hard stop for new recordings while honoring grace margin", () => {
    const start = new Date("2026-12-01T00:00:00Z");
    const end = new Date("2027-01-01T00:00:00Z");

    const atLimit = evaluateQuotaState({
      planId: "trial",
      status: "trialing",
      quotaSeconds: 3600,
      consumedSeconds: 3600,
      graceSeconds: 600,
      periodStart: start,
      periodEnd: end,
    });
    expect(atLimit.warningLevel).toBe("limit_100");
    expect(atLimit.canStartNewRecording).toBe(false);
    expect(atLimit.canContinueActiveRecording).toBe(true);

    const pastGrace = evaluateQuotaState({
      planId: "trial",
      status: "trialing",
      quotaSeconds: 3600,
      consumedSeconds: 4201,
      graceSeconds: 600,
      periodStart: start,
      periodEnd: end,
    });
    expect(pastGrace.canStartNewRecording).toBe(false);
    expect(pastGrace.canContinueActiveRecording).toBe(false);
  });
});
