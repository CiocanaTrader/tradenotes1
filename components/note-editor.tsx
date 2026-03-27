"use client";

import { useNoteStore } from "@/lib/note-store";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  ImagePlus, 
  Sparkles, 
  X,
  FileText
} from "lucide-react";
import { format } from "date-fns";
import { useState, useRef, useCallback, useEffect } from "react";
import { ImageLightbox } from "./image-lightbox";
import { cn } from "@/lib/utils";

interface NoteEditorProps {
  onGenerateSummary: () => void;
  isGeneratingSummary: boolean;
}

export function NoteEditor({ onGenerateSummary, isGeneratingSummary }: NoteEditorProps) {
  const { notes, selectedNoteId, updateNote, addImageToNote, removeImageFromNote } = useNoteStore();
  const selectedNote = notes.find((note) => note.id === selectedNoteId);
  
  const [tickerInput, setTickerInput] = useState("");
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleTitleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (selectedNoteId) {
      updateNote(selectedNoteId, { title: e.target.value });
    }
  }, [selectedNoteId, updateNote]);

  const handleContentChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (selectedNoteId) {
      updateNote(selectedNoteId, { content: e.target.value });
    }
  }, [selectedNoteId, updateNote]);

  const handleAddTicker = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && tickerInput.trim() && selectedNote) {
      e.preventDefault();
      const ticker = tickerInput.trim().toUpperCase();
      if (!selectedNote.tickers.includes(ticker)) {
        updateNote(selectedNoteId!, { 
          tickers: [...selectedNote.tickers, ticker] 
        });
      }
      setTickerInput("");
    }
  }, [tickerInput, selectedNote, selectedNoteId, updateNote]);

  const handleRemoveTicker = useCallback((ticker: string) => {
    if (selectedNote) {
      updateNote(selectedNoteId!, {
        tickers: selectedNote.tickers.filter((t) => t !== ticker),
      });
    }
  }, [selectedNote, selectedNoteId, updateNote]);

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && selectedNoteId) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            addImageToNote(selectedNoteId, event.target.result as string);
          }
        };
        reader.readAsDataURL(file);
      });
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [selectedNoteId, addImageToNote]);

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith("image/")) {
        e.preventDefault();
        const file = items[i].getAsFile();
        if (file && selectedNoteId) {
          const reader = new FileReader();
          reader.onload = (event) => {
            if (event.target?.result) {
              addImageToNote(selectedNoteId, event.target.result as string);
            }
          };
          reader.readAsDataURL(file);
        }
        break;
      }
    }
  }, [selectedNoteId, addImageToNote]);

  if (!selectedNote) {
    return (
      <div className="flex flex-1 items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4 text-muted-foreground">
          <FileText className="h-16 w-16" />
          <p className="text-lg">Select a note or create a new one</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col bg-background overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <div className="flex items-center gap-4">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            {format(new Date(selectedNote.date), "MMMM d, yyyy")}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            className="gap-2"
          >
            <ImagePlus className="h-4 w-4" />
            Add Image
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageUpload}
            className="hidden"
          />
          <Button
            variant="default"
            size="sm"
            onClick={onGenerateSummary}
            disabled={isGeneratingSummary}
            className="gap-2 bg-primary hover:bg-primary/90"
          >
            <Sparkles className="h-4 w-4" />
            {isGeneratingSummary ? "Analyzing..." : "AI Summary"}
          </Button>
        </div>
      </div>

      {/* Editor Content */}
      <div className="flex-1 overflow-auto p-6" onPaste={handlePaste}>
        <div className="mx-auto max-w-4xl">
          {/* Title */}
          <Input
            value={selectedNote.title}
            onChange={handleTitleChange}
            placeholder="Note title..."
            className="mb-4 border-0 bg-transparent px-0 text-3xl font-bold text-foreground placeholder:text-muted-foreground focus-visible:ring-0"
          />

          {/* Tickers */}
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {selectedNote.tickers.map((ticker) => (
              <Badge
                key={ticker}
                variant="secondary"
                className="gap-1 bg-primary/20 text-primary hover:bg-primary/30"
              >
                {ticker}
                <button
                  onClick={() => handleRemoveTicker(ticker)}
                  className="ml-1 hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            <Input
              value={tickerInput}
              onChange={(e) => setTickerInput(e.target.value)}
              onKeyDown={handleAddTicker}
              placeholder="Add ticker..."
              className="h-7 w-24 border-dashed bg-transparent text-sm"
            />
          </div>

          {/* Summary */}
          {selectedNote.summary && (
            <div className="mb-6 rounded-lg border border-primary/30 bg-primary/10 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-primary">
                <Sparkles className="h-4 w-4" />
                AI Summary
              </div>
              <p className="text-sm text-foreground/90">{selectedNote.summary}</p>
            </div>
          )}

          {/* Content */}
          <Textarea
            value={selectedNote.content}
            onChange={handleContentChange}
            placeholder="Start writing your trading notes..."
            className="min-h-[400px] resize-none border-0 bg-transparent text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:ring-0"
          />

          {/* Images Grid */}
          {selectedNote.images.length > 0 && (
            <div className="mt-6 border-t border-border pt-6">
              <h3 className="mb-4 text-sm font-medium text-muted-foreground">
                Attachments ({selectedNote.images.length})
              </h3>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {selectedNote.images.map((image) => (
                  <div
                    key={image.id}
                    className="group relative aspect-video overflow-hidden rounded-lg border border-border bg-muted cursor-pointer"
                    onClick={() => setLightboxImage(image.url)}
                  >
                    <img
                      src={image.url}
                      alt="Note attachment"
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/20" />
                    <Button
                      size="icon"
                      variant="destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (selectedNoteId) {
                          removeImageFromNote(selectedNoteId, image.id);
                        }
                      }}
                      className="absolute right-2 top-2 h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Image Lightbox */}
      <ImageLightbox
        imageUrl={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
}
