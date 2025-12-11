import { useState, useEffect } from 'react';
import { Note } from '@/types';
import { useActivity } from './useActivity';
import { useAuth } from './useAuth';

const NOTE_COLORS = [
  'hsl(239 84% 67%)',
  'hsl(262 83% 58%)',
  'hsl(142 76% 36%)',
  'hsl(38 92% 50%)',
  'hsl(0 84% 60%)',
  'hsl(199 89% 48%)',
];

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const { addActivity } = useActivity();
  const { user } = useAuth();

  const getStorageKey = () => user ? `notes_${user.id}` : 'notes';

  useEffect(() => {
    if (user) {
      const stored = localStorage.getItem(getStorageKey());
      if (stored) {
        setNotes(JSON.parse(stored));
      } else {
        setNotes([]);
      }
    }
  }, [user]);

  const saveNotes = (newNotes: Note[]) => {
    setNotes(newNotes);
    localStorage.setItem(getStorageKey(), JSON.stringify(newNotes));
  };

  const addNote = (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt' | 'color'>) => {
    const newNote: Note = {
      ...note,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      color: NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)],
    };
    saveNotes([...notes, newNote]);
    addActivity({
      type: 'note_added',
      description: `Added note "${note.title}"`,
      metadata: { noteId: newNote.id, title: note.title },
    });
    return newNote;
  };

  const updateNote = (id: string, updates: Partial<Note>) => {
    const note = notes.find(n => n.id === id);
    const newNotes = notes.map(n => 
      n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
    );
    saveNotes(newNotes);
    if (note) {
      addActivity({
        type: 'note_edited',
        description: `Edited note "${note.title}"`,
        metadata: { noteId: id, title: note.title },
      });
    }
  };

  const deleteNote = (id: string) => {
    const note = notes.find(n => n.id === id);
    saveNotes(notes.filter(n => n.id !== id));
    if (note) {
      addActivity({
        type: 'note_deleted',
        description: `Deleted note "${note.title}"`,
        metadata: { noteId: id, title: note.title },
      });
    }
  };

  return { notes, addNote, updateNote, deleteNote, NOTE_COLORS };
}
