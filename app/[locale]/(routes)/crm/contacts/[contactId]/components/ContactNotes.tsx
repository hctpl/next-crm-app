"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { addContactNote, deleteContactNote } from "@/actions/crm/contacts/contact-notes";

export function ContactNotes({ contactId, notes }: { contactId: string; notes: string[] }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function addNote() {
    setBusy(true);
    setError(null);
    try {
      const result = await addContactNote(contactId, text);
      if ("error" in result && result.error) {
        setError(result.error);
        return;
      }
      setText("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function removeNote(index: number) {
    setBusy(true);
    setError(null);
    try {
      const result = await deleteContactNote(contactId, index);
      if ("error" in result && result.error) setError(result.error);
      else router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      {notes.length === 0 ? <p className="text-sm text-muted-foreground">No notes yet.</p> : null}
      <ul className="space-y-2">
        {notes.map((note, index) => (
          <li key={`${index}-${note.slice(0, 24)}`} className="flex items-start justify-between gap-3 rounded-lg border px-3 py-2">
            <p className="whitespace-pre-wrap text-sm">{note}</p>
            <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => removeNote(index)}>
              Delete
            </Button>
          </li>
        ))}
      </ul>
      <Textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Add a note about this contact"
        rows={3}
        maxLength={2000}
      />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="button" size="sm" disabled={busy || text.trim().length === 0} onClick={addNote}>
        {busy ? "Saving…" : "Add note"}
      </Button>
    </div>
  );
}
