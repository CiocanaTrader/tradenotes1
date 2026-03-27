"use client";

import { useNoteStore } from "@/lib/note-store";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Plus, Search, TrendingUp, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

export function NotesSidebar() {
  const { notes, selectedNoteId, selectNote, addNote, deleteNote } = useNoteStore();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.tickers.some((ticker) =>
        ticker.toLowerCase().includes(searchQuery.toLowerCase())
      ) ||
      note.summary.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDeleteNote = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteNote(id);
  };

  return (
    <div className="flex h-full w-80 flex-col border-r border-border bg-sidebar">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-sidebar-border p-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold text-sidebar-foreground">TradeNotes</h1>
        </div>
        <Button
          size="icon"
          variant="ghost"
          onClick={addNote}
          className="h-8 w-8 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Search */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search notes or tickers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-sidebar-accent border-sidebar-border text-sidebar-foreground placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Notes List */}
      <ScrollArea className="flex-1 px-2">
        <div className="flex flex-col gap-1 pb-4">
          {filteredNotes.map((note) => (
            <button
              key={note.id}
              onClick={() => selectNote(note.id)}
              className={cn(
                "group relative flex flex-col items-start gap-2 rounded-lg p-3 text-left transition-all hover:bg-sidebar-accent",
                selectedNoteId === note.id && "bg-sidebar-accent"
              )}
            >
              <div className="flex w-full items-start justify-between gap-2">
                <span className="font-medium text-sidebar-foreground line-clamp-1">
                  {note.title}
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={(e) => handleDeleteNote(e, note.id)}
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/20 hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
              
              <p className="text-sm text-muted-foreground line-clamp-2">
                {note.summary || "No summary yet..."}
              </p>
              
              <div className="flex w-full items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  {note.tickers.slice(0, 3).map((ticker) => (
                    <Badge
                      key={ticker}
                      variant="secondary"
                      className="text-xs bg-primary/20 text-primary border-0"
                    >
                      {ticker}
                    </Badge>
                  ))}
                  {note.tickers.length > 3 && (
                    <Badge
                      variant="secondary"
                      className="text-xs bg-muted text-muted-foreground border-0"
                    >
                      +{note.tickers.length - 3}
                    </Badge>
                  )}
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {format(new Date(note.date), "MMM d")}
                </span>
              </div>
            </button>
          ))}
          
          {filteredNotes.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
              <p className="text-sm">No notes found</p>
              <Button
                variant="link"
                onClick={addNote}
                className="mt-2 text-primary"
              >
                Create a new note
              </Button>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
