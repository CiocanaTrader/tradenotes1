"use client";

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Note } from './types';

interface NoteStore {
  notes: Note[];
  selectedNoteId: string | null;
  addNote: () => string;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  selectNote: (id: string | null) => void;
  getSelectedNote: () => Note | undefined;
  addImageToNote: (noteId: string, imageUrl: string) => void;
  removeImageFromNote: (noteId: string, imageId: string) => void;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

const sampleNotes: Note[] = [
  {
    id: '1',
    title: 'AAPL Earnings Play',
    content: `## Trade Setup\n\nEntered long position on AAPL ahead of earnings. The stock has been consolidating near the 50-day moving average, showing strength.\n\n### Entry Details\n- Entry Price: $178.50\n- Position Size: 100 shares\n- Stop Loss: $175.00\n- Target: $190.00\n\n### Rationale\nTechnical setup looks bullish with RSI showing oversold conditions. Fundamentals remain strong with iPhone sales exceeding expectations in China.\n\n### Lessons Learned\nPatience paid off waiting for the right entry point. The consolidation period allowed for a better risk/reward ratio.`,
    summary: 'Long AAPL position ahead of earnings with bullish technical setup near 50-day MA.',
    tickers: ['AAPL'],
    date: new Date('2024-03-15'),
    images: [],
    createdAt: new Date('2024-03-15'),
    updatedAt: new Date('2024-03-15'),
  },
  {
    id: '2',
    title: 'Tech Sector Rotation Analysis',
    content: `## Market Analysis\n\nNoticing significant rotation from growth to value in the tech sector. NVDA and AMD showing weakness while traditional tech like MSFT holding steady.\n\n### Key Observations\n- Volume declining on NVDA rallies\n- MSFT finding support at key levels\n- Overall market breadth narrowing\n\n### Action Plan\nReduce exposure to high-beta AI names. Consider adding defensive tech positions.\n\n### Risk Management\nTightening stops on existing positions. Moving to 50% cash allocation in trading account.`,
    summary: 'Sector rotation from growth to value. Reducing AI exposure, adding defensive tech.',
    tickers: ['NVDA', 'AMD', 'MSFT'],
    date: new Date('2024-03-14'),
    images: [],
    createdAt: new Date('2024-03-14'),
    updatedAt: new Date('2024-03-14'),
  },
  {
    id: '3',
    title: 'SPY Options Strategy',
    content: `## Iron Condor Setup\n\nOpened iron condor on SPY expiring next week. Market has been range-bound and implied volatility is elevated.\n\n### Trade Structure\n- Sell 510 Call / Buy 515 Call\n- Sell 490 Put / Buy 485 Put\n- Net Credit: $1.85\n- Max Risk: $3.15\n\n### Market Thesis\nExpecting consolidation to continue. VIX at elevated levels provides good premium.\n\n### Exit Strategy\nClose at 50% profit or if SPY breaks outside the expected range.`,
    summary: 'Iron condor on SPY capitalizing on range-bound market and elevated IV.',
    tickers: ['SPY', 'VIX'],
    date: new Date('2024-03-13'),
    images: [],
    createdAt: new Date('2024-03-13'),
    updatedAt: new Date('2024-03-13'),
  },
];

export const useNoteStore = create<NoteStore>()(
  persist(
    (set, get) => ({
      notes: sampleNotes,
      selectedNoteId: '1',
      
      addNote: () => {
        const id = generateId();
        const newNote: Note = {
          id,
          title: 'New Trading Note',
          content: '## Trade Setup\n\nStart writing your trading notes here...',
          summary: '',
          tickers: [],
          date: new Date(),
          images: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        set((state) => ({
          notes: [newNote, ...state.notes],
          selectedNoteId: id,
        }));
        return id;
      },
      
      updateNote: (id, updates) => {
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id
              ? { ...note, ...updates, updatedAt: new Date() }
              : note
          ),
        }));
      },
      
      deleteNote: (id) => {
        set((state) => {
          const filteredNotes = state.notes.filter((note) => note.id !== id);
          return {
            notes: filteredNotes,
            selectedNoteId:
              state.selectedNoteId === id
                ? filteredNotes[0]?.id || null
                : state.selectedNoteId,
          };
        });
      },
      
      selectNote: (id) => {
        set({ selectedNoteId: id });
      },
      
      getSelectedNote: () => {
        const state = get();
        return state.notes.find((note) => note.id === state.selectedNoteId);
      },
      
      addImageToNote: (noteId, imageUrl) => {
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === noteId
              ? {
                  ...note,
                  images: [...note.images, { id: generateId(), url: imageUrl }],
                  updatedAt: new Date(),
                }
              : note
          ),
        }));
      },
      
      removeImageFromNote: (noteId, imageId) => {
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === noteId
              ? {
                  ...note,
                  images: note.images.filter((img) => img.id !== imageId),
                  updatedAt: new Date(),
                }
              : note
          ),
        }));
      },
    }),
    {
      name: 'tradenotes-storage',
      partialize: (state) => ({
        notes: state.notes.map(note => ({
          ...note,
          date: note.date instanceof Date ? note.date.toISOString() : note.date,
          createdAt: note.createdAt instanceof Date ? note.createdAt.toISOString() : note.createdAt,
          updatedAt: note.updatedAt instanceof Date ? note.updatedAt.toISOString() : note.updatedAt,
        })),
        selectedNoteId: state.selectedNoteId,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.notes = state.notes.map(note => ({
            ...note,
            date: new Date(note.date),
            createdAt: new Date(note.createdAt),
            updatedAt: new Date(note.updatedAt),
          }));
        }
      },
    }
  )
);
