"use client";

import { NotesSidebar } from "@/components/notes-sidebar";
import { NoteEditor } from "@/components/note-editor";
import { useNoteStore } from "@/lib/note-store";
import { useState, useCallback } from "react";
import { toast } from "sonner";

export default function Home() {
  const { notes, selectedNoteId, updateNote } = useNoteStore();
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);

  const handleGenerateSummary = useCallback(async () => {
    const selectedNote = notes.find((note) => note.id === selectedNoteId);
    if (!selectedNote || !selectedNoteId) return;

    setIsGeneratingSummary(true);

    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: selectedNote.title,
          content: selectedNote.content,
          tickers: selectedNote.tickers,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate summary");
      }

      const data = await response.json();
      
      updateNote(selectedNoteId, { summary: data.summary });
      toast.success("AI summary generated successfully!");
    } catch (error) {
      console.error("Error generating summary:", error);
      toast.error("Failed to generate summary. Please try again.");
    } finally {
      setIsGeneratingSummary(false);
    }
  }, [notes, selectedNoteId, updateNote]);

  return (
    <main className="flex h-screen overflow-hidden">
      <NotesSidebar />
      <NoteEditor
        onGenerateSummary={handleGenerateSummary}
        isGeneratingSummary={isGeneratingSummary}
      />
    </main>
  );
}
