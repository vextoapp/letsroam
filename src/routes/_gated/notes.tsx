import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Send, Trash2 } from "lucide-react";
import { CREW } from "@/lib/trip-data";
import { useCrew } from "@/lib/crew-context";
import { useAddNote, useDeleteNote, useNotes } from "@/lib/trip-state";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_gated/notes")({
  head: () => ({
    meta: [
      { title: "Crew Notes Wall | Twelve Apostles Boy Trip" },
      {
        name: "description",
        content:
          "Shared notes wall for the four of us: song requests, reminders, snack ideas and anything else the crew needs to see before we roll out.",
      },
      { property: "og:title", content: "Crew Notes Wall | Boy Trip HQ" },
      {
        property: "og:description",
        content: "Drop a note for the crew — everyone sees it instantly.",
      },
    ],
  }),
  component: Notes,
});

function Notes() {
  const { me } = useCrew();
  const { data: notes = [] } = useNotes();
  const add = useAddNote();
  const del = useDeleteNote();
  const [body, setBody] = useState("");

  const submit = () => {
    const text = body.trim();
    if (!text || !me) return;
    add.mutate({ author: me.id, body: text });
    setBody("");
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="trip-heading text-3xl">Crew notes</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Song requests, snack ideas, reminders — everyone sees it live.
        </p>
      </header>

      <div className="rounded-2xl border border-border bg-card p-3">
        <Textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={`Write something for the crew, ${me?.name ?? ""}...`}
          rows={3}
          className="resize-none border-0 bg-transparent px-1 focus-visible:ring-0"
        />
        <div className="flex items-center justify-between gap-3 pt-2">
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Posting as {me?.name}
          </span>
          <button
            onClick={submit}
            disabled={!body.trim()}
            className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold uppercase tracking-wider text-primary-foreground disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" /> Post
          </button>
        </div>
      </div>

      {notes.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          No notes yet. Be the first to drop one.
        </p>
      ) : (
        <div className="space-y-3">
          {notes.map((note) => {
            const person = CREW.find((c) => c.id === note.author);
            return (
              <article key={note.id} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 font-display text-sm text-primary">
                    {person?.initials ?? "?"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-display text-base uppercase leading-none">
                        {person?.name ?? note.author}
                      </p>
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        {new Date(note.created_at).toLocaleString("en-AU", {
                          day: "numeric",
                          month: "short",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                      {note.body}
                    </p>
                  </div>
                  {note.author === me?.id && (
                    <button
                      onClick={() => del.mutate(note.id)}
                      className="shrink-0 text-muted-foreground transition-colors hover:text-destructive"
                      aria-label="Delete note"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
