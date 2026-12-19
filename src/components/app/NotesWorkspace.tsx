"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  Edit3,
  FileAudio,
  Folder,
  FolderPlus,
  GitCompare,
  Loader2,
  Pencil,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Share2,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import {
  AudioCaptureBar,
  type TemplateChoice,
} from "@/components/audio/AudioCaptureBar";
import { QuotaUsageBar } from "@/components/app/QuotaUsageBar";
import {
  RevisionDiffViewer,
  type NoteRevisionItem,
} from "@/components/app/RevisionDiffViewer";
import { SmartMarkdownPreview } from "@/components/app/SmartMarkdownPreview";
import type { QuotaEvaluation } from "@/lib/billing/quotaGuard";
import { toggleMarkdownTaskAtIndex } from "@/lib/markdown/taskHelper";

export interface FolderItem {
  id: string;
  name: string;
  colorHex: string;
}

export interface TagItem {
  id: string;
  name: string;
}

export interface NoteItem {
  id: string;
  folderId: string | null;
  title: string;
  contentMarkdown: string;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
  tags: TagItem[];
}

interface RecordingItem {
  id: string;
  sourceMode: string;
  template: string;
  durationMs: number;
  transcript: string | null;
  status: string;
  sttProviderUsed: string | null;
  llmProviderUsed: string | null;
  createdAt: string;
}

const FOLDER_COLORS = [
  "#2563EB",
  "#7C3AED",
  "#059669",
  "#D97706",
  "#DC2626",
  "#0891B2",
];

type EditorTab = "smart" | "edit" | "transcript" | "diff";

function stripMarkdownPreview(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+\[[ xX]\]\s+/gm, "• ")
    .replace(/^\s*>\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/<<<DUYNOTE_TRANSCRIPT>>>[\s\S]*$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function buildSharePlainText(title: string, markdown: string): string {
  const body = markdown
    .replace(/^###\s+(.+)$/gm, "*$1*")
    .replace(/^##\s+(.+)$/gm, "*$1*")
    .replace(/^#\s+(.+)$/gm, "*$1*")
    .replace(/\*\*([^*]+)\*\*/g, "*$1*")
    .replace(/^\s*[-*+]\s+\[\s\]\s+/gm, "☐ ")
    .replace(/^\s*[-*+]\s+\[[xX]\]\s+/gm, "☑ ")
    .replace(/^\s*[-*+]\s+/gm, "• ")
    .trim();
  return title ? `*${title}*\n\n${body}` : body;
}

export function NotesWorkspace() {
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [allNotesIndex, setAllNotesIndex] = useState<
    Array<{ id: string; folderId: string | null }>
  >([]);
  const [lastCreatedFolder, setLastCreatedFolder] = useState<FolderItem | null>(
    null
  );
  const [quota, setQuota] = useState<QuotaEvaluation | null>(null);
  const [aiConfigured, setAiConfigured] = useState<boolean>(true);
  const [revisions, setRevisions] = useState<NoteRevisionItem[]>([]);
  const [noteRecordings, setNoteRecordings] = useState<RecordingItem[]>([]);
  const [liveChunksMap, setLiveChunksMap] = useState<Record<number, string>>({});
  const [selectedFolderId, setSelectedFolderId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [titleDraft, setTitleDraft] = useState("");
  const [contentDraft, setContentDraft] = useState("");
  const [savingState, setSavingState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [loading, setLoading] = useState(true);
  const [newFolderName, setNewFolderName] = useState("");
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editingFolderName, setEditingFolderName] = useState("");
  const [tagDraft, setTagDraft] = useState("");
  const [showTagInput, setShowTagInput] = useState(false);
  const [mobileView, setMobileView] = useState<"list" | "editor">("list");
  const [toast, setToast] = useState<string | null>(null);
  const [template, setTemplate] = useState<TemplateChoice>("meeting");
  const [editorTab, setEditorTab] = useState<EditorTab>("smart");
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [streamStage, setStreamStage] = useState<string | null>(null);
  const [copiedTranscript, setCopiedTranscript] = useState(false);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedNote = notes.find((n) => n.id === selectedNoteId) ?? null;

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const loadQuota = useCallback(async () => {
    const res = await fetch("/api/usage");
    if (res.ok) {
      const data = (await res.json()) as {
        quota: QuotaEvaluation;
        aiConfigured?: boolean;
      };
      setQuota(data.quota);
      if (typeof data.aiConfigured === "boolean") {
        setAiConfigured(data.aiConfigured);
      }
    }
  }, []);

  const loadFolders = useCallback(async () => {
    const res = await fetch("/api/folders");
    if (res.ok) {
      const data = (await res.json()) as { folders: FolderItem[] };
      setFolders(data.folders);
    }
  }, []);

  const loadAllNotesIndex = useCallback(async () => {
    const res = await fetch("/api/notes");
    if (res.ok) {
      const data = (await res.json()) as { notes: NoteItem[] };
      setAllNotesIndex(
        data.notes.map((n) => ({ id: n.id, folderId: n.folderId }))
      );
    }
  }, []);

  const loadNotes = useCallback(async (folderFilter: string, q: string) => {
    const params = new URLSearchParams();
    if (folderFilter && folderFilter !== "all") {
      params.set("folderId", folderFilter);
    }
    if (q.trim()) {
      params.set("q", q.trim());
    }
    const res = await fetch(`/api/notes?${params.toString()}`);
    if (res.ok) {
      const data = (await res.json()) as { notes: NoteItem[] };
      setNotes(data.notes);
      setSelectedNoteId((prev) => {
        if (prev && data.notes.some((n) => n.id === prev)) return prev;
        return data.notes[0]?.id ?? null;
      });
    }
  }, []);

  const loadRevisions = useCallback(async (noteId: string) => {
    const res = await fetch(`/api/notes/${noteId}/revisions`);
    if (res.ok) {
      const data = (await res.json()) as { revisions: NoteRevisionItem[] };
      setRevisions(data.revisions);
    }
  }, []);

  const loadNoteRecordings = useCallback(async (noteId: string) => {
    const res = await fetch(`/api/notes/${noteId}/recordings`);
    if (res.ok) {
      const data = (await res.json()) as { recordings: RecordingItem[] };
      setNoteRecordings(data.recordings);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      await Promise.all([
        loadFolders(),
        loadNotes("all", ""),
        loadAllNotesIndex(),
        loadQuota(),
      ]);
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [loadFolders, loadNotes, loadAllNotesIndex, loadQuota]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadNotes(selectedFolderId, searchQuery);
    }, 220);
    return () => clearTimeout(timer);
  }, [selectedFolderId, searchQuery, loadNotes]);

  useEffect(() => {
    setLastCreatedFolder(null);
    if (selectedNote) {
      setTitleDraft(selectedNote.title);
      setContentDraft(selectedNote.contentMarkdown);
      setSavingState("idle");
      setLiveChunksMap({});
      void Promise.all([
        loadRevisions(selectedNote.id),
        loadNoteRecordings(selectedNote.id),
      ]);
    } else {
      setTitleDraft("");
      setContentDraft("");
      setRevisions([]);
      setNoteRecordings([]);
      setLiveChunksMap({});
    }
  }, [selectedNote?.id, loadRevisions, loadNoteRecordings]); // eslint-disable-line react-hooks/exhaustive-deps

  const persistNote = useCallback(
    async (noteId: string, nextTitle: string, nextContent: string) => {
      setSavingState("saving");
      try {
        const res = await fetch(`/api/notes/${noteId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: nextTitle,
            contentMarkdown: nextContent,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { note: NoteItem };
          setNotes((prev) =>
            prev.map((n) => (n.id === noteId ? { ...n, ...data.note } : n))
          );
          setSavingState("saved");
        } else {
          setSavingState("error");
        }
      } catch {
        setSavingState("error");
      }
    },
    []
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMobileView("list");
        searchInputRef.current?.focus();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        if (selectedNoteId) {
          e.preventDefault();
          void persistNote(selectedNoteId, titleDraft, contentDraft);
          showToast("Nota guardada");
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedNoteId, titleDraft, contentDraft, persistNote, showToast]);

  const scheduleSave = (nextTitle: string, nextContent: string) => {
    if (!selectedNoteId) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSavingState("saving");
    const targetId = selectedNoteId;
    saveTimerRef.current = setTimeout(() => {
      void persistNote(targetId, nextTitle, nextContent);
    }, 550);
  };

  const handleToggleCheckbox = (taskIndex: number) => {
    if (!selectedNoteId) return;
    const updated = toggleMarkdownTaskAtIndex(contentDraft, taskIndex);
    setContentDraft(updated);
    void persistNote(selectedNoteId, titleDraft, updated);
  };

  const handleLiveTranscriptChunk = useCallback((seq: number, text: string) => {
    setLiveChunksMap((prev) => ({ ...prev, [seq]: text }));
  }, []);

  const handleFinalizeRecording = useCallback(
    async (recordingId: string, selectedTemplate: TemplateChoice) => {
      if (!selectedNoteId) return;
      setIsFinalizing(true);
      setEditorTab("smart");
      setStreamStage("Ensamblando transcripción y redactando Nota Inteligente...");

      try {
        const res = await fetch(`/api/recordings/${recordingId}/finalize`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ template: selectedTemplate }),
        });

        if (!res.ok || !res.body) {
          const errData = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(
            errData.error ?? "No se pudo iniciar la generación de la nota inteligente."
          );
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let currentEvent = "message";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const blocks = buffer.split("\n\n");
          buffer = blocks.pop() ?? "";

          for (const block of blocks) {
            const lines = block.split("\n");
            let dataLine = "";
            currentEvent = "message";

            for (const line of lines) {
              if (line.startsWith("event:")) {
                currentEvent = line.slice(6).trim();
              } else if (line.startsWith("data:")) {
                dataLine += line.slice(5).trim();
              }
            }

            if (!dataLine) continue;
            const payload = JSON.parse(dataLine) as Record<string, unknown>;

            if (currentEvent === "stage" && typeof payload.message === "string") {
              setStreamStage(payload.message);
            } else if (currentEvent === "delta") {
              if (typeof payload.visibleMarkdown === "string") {
                setContentDraft(payload.visibleMarkdown);
              }
              if (typeof payload.extractedTitle === "string") {
                setTitleDraft(payload.extractedTitle);
              }
            } else if (currentEvent === "done" && payload.note) {
              const updatedNote = payload.note as NoteItem;
              setTitleDraft(updatedNote.title);
              setContentDraft(updatedNote.contentMarkdown);
              setNotes((prev) =>
                prev.map((n) =>
                  n.id === updatedNote.id ? { ...n, ...updatedNote } : n
                )
              );
              setLiveChunksMap({});
              setStreamStage(
                `Nota inteligente lista (${String(payload.llmProvider ?? "IA")})`
              );
              await Promise.all([
                loadRevisions(updatedNote.id),
                loadNoteRecordings(updatedNote.id),
                loadQuota(),
              ]);
            } else if (currentEvent === "error") {
              setStreamStage(
                `Error IA: ${String(payload.message ?? "Fallo inesperado")}`
              );
            }
          }
        }
      } catch (err) {
        setStreamStage(
          err instanceof Error ? err.message : "Error durante el streaming IA."
        );
      } finally {
        setIsFinalizing(false);
      }
    },
    [selectedNoteId, loadRevisions, loadNoteRecordings, loadQuota]
  );

  const handleRestoreRevision = async (revisionId: string) => {
    if (!selectedNoteId) return;
    const res = await fetch(
      `/api/notes/${selectedNoteId}/revisions/${revisionId}/restore`,
      { method: "POST" }
    );
    if (res.ok) {
      const data = (await res.json()) as { note: NoteItem };
      setTitleDraft(data.note.title);
      setContentDraft(data.note.contentMarkdown);
      setNotes((prev) =>
        prev.map((n) => (n.id === data.note.id ? { ...n, ...data.note } : n))
      );
      await loadRevisions(selectedNoteId);
      setEditorTab("smart");
    }
  };

  const handleCreateNote = async () => {
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Nueva nota",
        contentMarkdown: "",
        folderId:
          selectedFolderId !== "all" && selectedFolderId !== "unfiled"
            ? selectedFolderId
            : null,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { note: NoteItem };
      setNotes((prev) => [data.note, ...prev]);
      setSelectedNoteId(data.note.id);
      setTitleDraft(data.note.title);
      setContentDraft(data.note.contentMarkdown);
      setEditorTab("edit");
      setMobileView("editor");
      void loadAllNotesIndex();
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    const confirmed = window.confirm(
      "¿Eliminar esta nota y sus revisiones de forma permanente?"
    );
    if (!confirmed) return;
    const res = await fetch(`/api/notes/${noteId}`, { method: "DELETE" });
    if (res.ok) {
      setNotes((prev) => {
        const next = prev.filter((n) => n.id !== noteId);
        if (selectedNoteId === noteId) {
          setSelectedNoteId(next[0]?.id ?? null);
          setMobileView("list");
        }
        return next;
      });
      void loadAllNotesIndex();
      showToast("Nota eliminada");
    }
  };

  const handleMoveNote = async (noteId: string, folderId: string | null) => {
    const res = await fetch(`/api/notes/${noteId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folderId }),
    });
    if (res.ok) {
      const data = (await res.json()) as { note: NoteItem };
      setNotes((prev) =>
        prev.map((n) => (n.id === noteId ? { ...n, ...data.note } : n))
      );
      setLastCreatedFolder(null);
      void loadAllNotesIndex();

      const stillMatchesFilter =
        selectedFolderId === "all" ||
        (selectedFolderId === "unfiled" && folderId === null) ||
        selectedFolderId === folderId;

      if (!stillMatchesFilter) {
        await loadNotes(selectedFolderId, searchQuery);
      }
    }
  };

  const handleTogglePin = async (note: NoteItem) => {
    const res = await fetch(`/api/notes/${note.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPinned: !note.isPinned }),
    });
    if (res.ok) {
      await loadNotes(selectedFolderId, searchQuery);
    }
  };

  const handleCreateFolder = async () => {
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    const colorHex = FOLDER_COLORS[folders.length % FOLDER_COLORS.length];
    const res = await fetch("/api/folders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: trimmed, colorHex }),
    });
    if (res.ok) {
      const data = (await res.json()) as { folder: FolderItem };
      setFolders((prev) => [...prev, data.folder]);
      setNewFolderName("");
      setShowNewFolder(false);
      if (selectedNote && !selectedNote.folderId) {
        setLastCreatedFolder(data.folder);
      }
    }
  };

  const handleRenameFolder = async (folderId: string) => {
    const trimmed = editingFolderName.trim();
    if (!trimmed) {
      setEditingFolderId(null);
      return;
    }
    const res = await fetch(`/api/folders/${folderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: trimmed }),
    });
    if (res.ok) {
      const data = (await res.json()) as { folder: FolderItem };
      setFolders((prev) =>
        prev.map((f) => (f.id === folderId ? data.folder : f))
      );
      setEditingFolderId(null);
      showToast("Carpeta actualizada");
    }
  };

  const handleDeleteFolder = async (folder: FolderItem) => {
    const confirmed = window.confirm(
      `¿Eliminar la carpeta «${folder.name}»? Tus notas no se borrarán (quedarán en "Sin carpeta").`
    );
    if (!confirmed) return;
    const res = await fetch(`/api/folders/${folder.id}`, { method: "DELETE" });
    if (res.ok) {
      setFolders((prev) => prev.filter((f) => f.id !== folder.id));
      if (selectedFolderId === folder.id) {
        setSelectedFolderId("all");
      }
      await Promise.all([
        loadNotes(selectedFolderId === folder.id ? "all" : selectedFolderId, searchQuery),
        loadAllNotesIndex(),
      ]);
      showToast("Carpeta eliminada");
    }
  };

  const handleAddTagToNote = async () => {
    if (!selectedNote) return;
    const name = tagDraft.trim().toLowerCase();
    if (!name) return;
    const createRes = await fetch("/api/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (!createRes.ok) return;
    const { tag } = (await createRes.json()) as { tag: TagItem };
    const existingTags = selectedNote.tags ?? [];
    if (existingTags.some((t) => t.id === tag.id)) {
      setTagDraft("");
      setShowTagInput(false);
      return;
    }
    const nextTags = [...existingTags, tag];
    const putRes = await fetch(`/api/notes/${selectedNote.id}/tags`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tagIds: nextTags.map((t) => t.id) }),
    });
    if (putRes.ok) {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === selectedNote.id ? { ...n, tags: nextTags } : n
        )
      );
      setTagDraft("");
      setShowTagInput(false);
      showToast(`Etiqueta #${tag.name} agregada`);
    }
  };

  const handleRemoveTagFromNote = async (tagId: string) => {
    if (!selectedNote) return;
    const nextTags = (selectedNote.tags ?? []).filter((t) => t.id !== tagId);
    const putRes = await fetch(`/api/notes/${selectedNote.id}/tags`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tagIds: nextTags.map((t) => t.id) }),
    });
    if (putRes.ok) {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === selectedNote.id ? { ...n, tags: nextTags } : n
        )
      );
    }
  };

  const handleCopyNote = async () => {
    if (!selectedNote) return;
    const plain = buildSharePlainText(titleDraft, contentDraft);
    try {
      await navigator.clipboard.writeText(plain);
      showToast("Nota copiada al portapapeles");
    } catch {
      showToast("No se pudo copiar automáticamente");
    }
  };

  const handleExportMarkdown = () => {
    if (!selectedNote) return;
    const filename = `${(titleDraft || "nota-duynote")
      .toLowerCase()
      .replace(/[^a-z0-9áéíóúñ]+/gi, "-")
      .replace(/^-|-$/g, "") || "nota-duynote"}.md`;
    const body = `# ${titleDraft || "Sin título"}\n\n${contentDraft}${
      activeTranscript ? `\n\n---\n\n## Transcripción\n\n${activeTranscript}\n` : ""
    }`;
    const blob = new Blob([body], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exportado: ${filename}`);
  };

  const handleShareNote = async () => {
    if (!selectedNote) return;
    const text = buildSharePlainText(titleDraft, contentDraft);
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: titleDraft || "Nota DuyNote", text });
        return;
      } catch {
        // User cancelled or unsupported
      }
    }
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const liveTranscriptText = Object.entries(liveChunksMap)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([, text]) => text)
    .join(" ")
    .trim();

  const latestRecording = noteRecordings[0] ?? null;
  const activeTranscript =
    liveTranscriptText ||
    latestRecording?.transcript ||
    revisions[0]?.transcriptSnapshot ||
    "";

  const handleCopyTranscript = async () => {
    if (!activeTranscript) return;
    await navigator.clipboard.writeText(activeTranscript);
    setCopiedTranscript(true);
    setTimeout(() => setCopiedTranscript(false), 2000);
  };

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 py-4 flex flex-col gap-3">
      {!aiConfigured && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold">
              Modo Demo Local activo (sin API Key de IA configurada):
            </strong>{" "}
            para que DuyNote transcriba tu voz real con{" "}
            <strong>Groq Whisper Large v3</strong> y redacte{" "}
            <strong>Notas Inteligentes</strong> con IA, pega tu{" "}
            <code className="px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20">
              GROQ_API_KEY=gsk_...
            </code>{" "}
            en <code className="px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20">web/.env.local</code>{" "}
            y reinicia el servidor.
          </div>
        </div>
      )}

      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Left Sidebar: Quota, Folders & Notes List */}
        <aside
          className={`md:col-span-4 xl:col-span-3 flex-col gap-3 ${
            mobileView === "editor" ? "hidden md:flex" : "flex"
          }`}
        >
          <QuotaUsageBar quota={quota} />

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Carpetas
              </h2>
              <button
                type="button"
                onClick={() => setShowNewFolder((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                Nueva
              </button>
            </div>

            {showNewFolder && (
              <div className="mb-2.5 flex gap-1.5">
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void handleCreateFolder();
                  }}
                  placeholder="Nombre de carpeta"
                  className="flex-1 text-xs rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <button
                  type="button"
                  onClick={() => void handleCreateFolder()}
                  className="px-2.5 py-1.5 rounded-lg bg-brand-600 text-white text-xs font-semibold"
                >
                  Crear
                </button>
              </div>
            )}

            {lastCreatedFolder && selectedNote && !selectedNote.folderId && (
              <div className="mb-2.5 flex items-center justify-between gap-2 rounded-lg bg-brand-50 dark:bg-brand-500/15 border border-brand-200 dark:border-brand-500/30 px-2.5 py-1.5 text-[11px] text-brand-800 dark:text-brand-200">
                <button
                  type="button"
                  onClick={() =>
                    void handleMoveNote(selectedNote.id, lastCreatedFolder.id)
                  }
                  className="text-left font-semibold hover:underline truncate"
                >
                  Mover nota actual a «{lastCreatedFolder.name}»
                </button>
                <button
                  type="button"
                  onClick={() => setLastCreatedFolder(null)}
                  className="text-brand-600 dark:text-brand-300 hover:opacity-75 shrink-0"
                  aria-label="Cerrar sugerencia"
                >
                  ×
                </button>
              </div>
            )}

            <ul className="space-y-1 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => setSelectedFolderId("all")}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
                    selectedFolderId === "all"
                      ? "bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <span className="truncate">Todas las notas</span>
                  <span className="text-[11px] font-mono opacity-70 shrink-0">
                    {allNotesIndex.length}
                  </span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setSelectedFolderId("unfiled")}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
                    selectedFolderId === "unfiled"
                      ? "bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <span className="truncate">Sin carpeta</span>
                  <span className="text-[11px] font-mono opacity-70 shrink-0">
                    {allNotesIndex.filter((n) => n.folderId === null).length}
                  </span>
                </button>
              </li>
              {folders.map((folder) => {
                const count = allNotesIndex.filter(
                  (n) => n.folderId === folder.id
                ).length;
                const isEditing = editingFolderId === folder.id;
                return (
                  <li key={folder.id} className="group flex items-center gap-1">
                    {isEditing ? (
                      <div className="flex-1 flex items-center gap-1">
                        <input
                          type="text"
                          autoFocus
                          value={editingFolderName}
                          onChange={(e) => setEditingFolderName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              void handleRenameFolder(folder.id);
                            } else if (e.key === "Escape") {
                              setEditingFolderId(null);
                            }
                          }}
                          className="flex-1 text-xs rounded-lg bg-white dark:bg-slate-950 border border-brand-400 px-2 py-1 text-slate-900 dark:text-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => void handleRenameFolder(folder.id)}
                          className="p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/15 rounded"
                          aria-label="Guardar nombre"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setSelectedFolderId(folder.id)}
                          className={`flex-1 min-w-0 flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
                            selectedFolderId === folder.id
                              ? "bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300"
                              : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: folder.colorHex }}
                            />
                            <span className="truncate">{folder.name}</span>
                          </span>
                          <span className="text-[11px] font-mono opacity-70 shrink-0">
                            {count}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingFolderId(folder.id);
                            setEditingFolderName(folder.name);
                          }}
                          title="Renombrar carpeta"
                          className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white transition-opacity"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteFolder(folder)}
                          title="Eliminar carpeta"
                          className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded text-slate-400 hover:text-rose-600 transition-opacity"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 shadow-sm flex flex-col min-h-[320px]">
            <div className="flex items-center gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar notas (Ctrl+K)..."
                  className="w-full rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 pl-8 pr-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <button
                type="button"
                onClick={() => void handleCreateNote()}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-2.5 py-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Nota
              </button>
            </div>

            {loading ? (
              <div className="flex-1 flex items-center justify-center text-slate-400 dark:text-slate-500 text-xs gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Cargando notas...
              </div>
            ) : notes.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-4 text-xs text-slate-500 dark:text-slate-400">
                <p>Aún no tienes notas aquí.</p>
                <button
                  type="button"
                  onClick={() => void handleCreateNote()}
                  className="mt-2 text-brand-600 dark:text-brand-400 font-semibold hover:underline"
                >
                  Crear tu primera nota
                </button>
              </div>
            ) : (
              <ul className="space-y-1.5 overflow-y-auto max-h-[460px] pr-0.5">
                {notes.map((note) => {
                  const active = note.id === selectedNoteId;
                  const noteFolder =
                    selectedFolderId === "all" && note.folderId
                      ? folders.find((f) => f.id === note.folderId) ?? null
                      : null;
                  return (
                    <li key={note.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedNoteId(note.id);
                          setMobileView("editor");
                        }}
                        className={`w-full text-left p-2.5 rounded-xl border transition-all ${
                          active
                            ? "bg-brand-50/70 dark:bg-brand-500/15 border-brand-200 dark:border-brand-500/40 shadow-sm"
                            : "bg-white dark:bg-slate-900 border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/70 hover:border-slate-200 dark:hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {note.title || "Sin título"}
                          </span>
                          {note.isPinned && (
                            <Pin className="w-3 h-3 text-brand-600 dark:text-brand-400 shrink-0" />
                          )}
                        </div>
                        {noteFolder && (
                          <div className="mt-1 inline-flex items-center gap-1.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: noteFolder.colorHex }}
                            />
                            <span className="truncate max-w-[160px]">
                              {noteFolder.name}
                            </span>
                          </div>
                        )}
                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                          {stripMarkdownPreview(note.contentMarkdown) ||
                            "Nota vacía..."}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* Main Editor Area */}
        <main
          className={`md:col-span-8 xl:col-span-9 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex-col min-h-[580px] overflow-hidden ${
            mobileView === "list" ? "hidden md:flex" : "flex"
          }`}
        >
          {selectedNote ? (
            <>
              <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMobileView("list")}
                    className="md:hidden inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Notas
                  </button>

                  <input
                    type="text"
                    value={titleDraft}
                    onChange={(e) => {
                      const next = e.target.value;
                      setTitleDraft(next);
                      scheduleSave(next, contentDraft);
                    }}
                    placeholder="Título de la nota..."
                    className="flex-1 min-w-0 text-base sm:text-lg font-bold text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none bg-transparent"
                  />

                  <span className="text-[11px] text-slate-400 dark:text-slate-500 inline-flex items-center gap-1 shrink-0">
                    {savingState === "saving" && (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span className="hidden sm:inline">Guardando...</span>
                      </>
                    )}
                    {savingState === "saved" && (
                      <>
                        <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        <span className="hidden sm:inline">Guardado</span>
                      </>
                    )}
                    {savingState === "error" && (
                      <button
                        type="button"
                        onClick={() =>
                          void persistNote(
                            selectedNote.id,
                            titleDraft,
                            contentDraft
                          )
                        }
                        className="text-rose-600 dark:text-rose-400 font-semibold hover:underline"
                      >
                        Reintentar
                      </button>
                    )}
                  </span>
                </div>

                {/* Tabs + Quick Pro Actions Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 text-[11px] font-semibold overflow-x-auto max-w-full">
                    <button
                      type="button"
                      onClick={() => setEditorTab("smart")}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md whitespace-nowrap transition-colors ${
                        editorTab === "smart"
                          ? "bg-white dark:bg-slate-950 text-brand-700 dark:text-brand-400 shadow-sm"
                          : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <Sparkles className="w-3 h-3 shrink-0" />
                      Nota IA
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorTab("edit")}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md whitespace-nowrap transition-colors ${
                        editorTab === "edit"
                          ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm"
                          : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <Edit3 className="w-3 h-3 shrink-0" />
                      Apuntes
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorTab("transcript")}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md whitespace-nowrap transition-colors ${
                        editorTab === "transcript"
                          ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm"
                          : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <FileAudio className="w-3 h-3 shrink-0" />
                      Transcripción
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorTab("diff")}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md whitespace-nowrap transition-colors ${
                        editorTab === "diff"
                          ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm"
                          : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <GitCompare className="w-3 h-3 shrink-0" />
                      Diff ({revisions.length})
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-[11px] text-slate-700 dark:text-slate-200">
                      <Folder className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                      <select
                        aria-label="Mover a carpeta"
                        value={selectedNote.folderId ?? ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          void handleMoveNote(selectedNote.id, val || null);
                        }}
                        className="bg-transparent focus:outline-none text-[11px] font-medium text-slate-700 dark:text-slate-200 max-w-[125px]"
                      >
                        <option value="">Sin carpeta</option>
                        {folders.map((folder) => (
                          <option key={folder.id} value={folder.id}>
                            {folder.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleCopyNote()}
                      title="Copiar nota"
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={handleExportMarkdown}
                      title="Exportar como .md"
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleShareNote()}
                      title="Compartir / WhatsApp"
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleTogglePin(selectedNote)}
                      title={selectedNote.isPinned ? "Desfijar" : "Fijar nota"}
                      className={`p-1.5 rounded-lg border text-xs transition-colors ${
                        selectedNote.isPinned
                          ? "bg-brand-50 dark:bg-brand-500/15 border-brand-200 dark:border-brand-500/40 text-brand-700 dark:text-brand-300"
                          : "border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDeleteNote(selectedNote.id)}
                      title="Eliminar nota"
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-500/40 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Note Tags Row */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(selectedNote.tags ?? []).map((tag) => (
                    <span
                      key={tag.id}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-200"
                    >
                      #{tag.name}
                      <button
                        type="button"
                        onClick={() => void handleRemoveTagFromNote(tag.id)}
                        className="hover:text-rose-500"
                        aria-label={`Quitar etiqueta ${tag.name}`}
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  ))}
                  {showTagInput ? (
                    <div className="inline-flex items-center gap-1">
                      <input
                        type="text"
                        autoFocus
                        value={tagDraft}
                        onChange={(e) => setTagDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") void handleAddTagToNote();
                          if (e.key === "Escape") setShowTagInput(false);
                        }}
                        placeholder="etiqueta"
                        className="w-24 rounded-full border border-brand-400 bg-white dark:bg-slate-950 px-2.5 py-0.5 text-[11px] text-slate-900 dark:text-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => void handleAddTagToNote()}
                        className="text-[11px] font-semibold text-brand-600 dark:text-brand-400"
                      >
                        OK
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowTagInput(true)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-dashed border-slate-300 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:border-brand-300 transition-colors"
                    >
                      <Tag className="w-2.5 h-2.5" />
                      Etiqueta
                    </button>
                  )}
                </div>
              </div>

              <AudioCaptureBar
                noteId={selectedNote.id}
                template={template}
                onTemplateChange={setTemplate}
                onFinalizeRequest={handleFinalizeRecording}
                onLiveTranscriptChunk={handleLiveTranscriptChunk}
                isFinalizing={isFinalizing}
                onQuotaRefresh={loadQuota}
              />

              {streamStage && (
                <div className="px-5 py-2 bg-brand-50/80 dark:bg-brand-500/15 border-b border-brand-100 dark:border-brand-500/20 flex items-center justify-between text-xs text-brand-800 dark:text-brand-200">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    {isFinalizing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-600 dark:text-brand-400" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                    )}
                    {streamStage}
                  </span>
                  {!isFinalizing && (
                    <button
                      type="button"
                      onClick={() => setStreamStage(null)}
                      className="text-[11px] font-semibold text-brand-700 dark:text-brand-300 hover:underline"
                    >
                      Ocultar
                    </button>
                  )}
                </div>
              )}

              {editorTab === "smart" && (
                <div className="flex-1 p-6 overflow-y-auto">
                  {contentDraft.trim() ? (
                    <SmartMarkdownPreview
                      markdown={contentDraft}
                      onToggleTask={handleToggleCheckbox}
                    />
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center py-14 px-4">
                      <Sparkles className="w-8 h-8 text-brand-500 dark:text-brand-400 mb-3" />
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        Tu Nota Inteligente aparecerá aquí
                      </h3>
                      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 max-w-md">
                        Pulsa <strong>Grabar reunión</strong> arriba para capturar tu voz o el audio de Meet/Zoom/Teams. Al detener, DuyNote transcribirá y redactará automáticamente el resumen, acuerdos y tareas clicables.
                      </p>
                      <button
                        type="button"
                        onClick={() => setEditorTab("edit")}
                        className="mt-4 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                      >
                        O escribir apuntes previos antes de grabar →
                      </button>
                    </div>
                  )}
                </div>
              )}

              {editorTab === "edit" && (
                <div className="flex-1 p-5 flex flex-col">
                  <textarea
                    value={contentDraft}
                    onChange={(e) => {
                      const next = e.target.value;
                      setContentDraft(next);
                      scheduleSave(titleDraft, next);
                    }}
                    placeholder="Escribe tus apuntes rápidos aquí antes o durante la grabación (la IA los conservará y enriquecerá automáticamente)..."
                    className="flex-1 w-full resize-none bg-transparent font-mono text-sm leading-relaxed text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none min-h-[420px]"
                  />
                </div>
              )}

              {editorTab === "transcript" && (
                <div className="flex-1 p-5 overflow-y-auto space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        Transcripción de audio
                      </h3>
                      {latestRecording && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Motor STT: {latestRecording.sttProviderUsed ?? "—"} ·
                          IA: {latestRecording.llmProviderUsed ?? "—"} ·{" "}
                          {Math.round(latestRecording.durationMs / 1000)} s
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {activeTranscript && (
                        <button
                          type="button"
                          onClick={() => void handleCopyTranscript()}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold px-3 py-1.5 transition-colors"
                        >
                          {copiedTranscript ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {copiedTranscript ? "Copiada" : "Copiar texto"}
                          </span>
                        </button>
                      )}

                      {latestRecording && (
                        <button
                          type="button"
                          disabled={isFinalizing}
                          onClick={() =>
                            void handleFinalizeRecording(
                              latestRecording.id,
                              template
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-xs font-semibold px-3 py-1.5 transition-colors"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Regenerar Nota Inteligente</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {activeTranscript ? (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-4 text-sm leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                      {activeTranscript}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                      Todavía no hay transcripción para esta nota. Graba una reunión y los segmentos transcritos irán apareciendo aquí automáticamente.
                    </div>
                  )}
                </div>
              )}

              {editorTab === "diff" && (
                <RevisionDiffViewer
                  revisions={revisions}
                  currentMarkdown={contentDraft}
                  onRestore={handleRestoreRevision}
                />
              )}
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Selecciona una nota o crea una nueva para comenzar.
              </p>
              <button
                type="button"
                onClick={() => void handleCreateNote()}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-5 py-2.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Nueva nota
              </button>
            </div>
          )}
        </main>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-950 px-4 py-2 text-xs font-semibold shadow-lg animate-fade-slide-up"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
