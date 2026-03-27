export interface NoteImage {
  id: string;
  url: string;
  caption?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  summary: string;
  tickers: string[];
  date: Date;
  images: NoteImage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface NoteStore {
  notes: Note[];
  selectedNoteId: string | null;
  addNote: () => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  selectNote: (id: string | null) => void;
  getSelectedNote: () => Note | undefined;
}
