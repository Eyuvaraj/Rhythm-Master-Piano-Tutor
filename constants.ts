import { RhythmCell, NoteDefinition } from './types';

export const PITCH_TREBLE = 'C5';
export const PITCH_BASS = 'C3';

// Base Rhythm Cells (1 Beat duration in Simple Meter, 1 dotted quarter in Compound)
// Constructed algorithmically for robustness

const createNote = (duration: number, type: string, hasDot: boolean = false): NoteDefinition => ({
  duration, type, hasDot, isRest: false, pitch: PITCH_TREBLE
});

// --- Simple Meter Cells (Total duration = 1.0) ---
export const SIMPLE_METER_CELLS: RhythmCell[] = [
  { 
    id: 's_1', name: 'Quarter', difficulty: 'easy', 
    notes: [createNote(1, 'quarter')] 
  },
  { 
    id: 's_2', name: 'Two Eighths', difficulty: 'easy', 
    notes: [createNote(0.5, 'eighth'), createNote(0.5, 'eighth')] 
  },
  { 
    id: 's_3', name: 'Four 16ths', difficulty: 'medium', 
    notes: [createNote(0.25, '16th'), createNote(0.25, '16th'), createNote(0.25, '16th'), createNote(0.25, '16th')] 
  },
  { 
    id: 's_4', name: 'Eighth + 2 16ths', difficulty: 'medium', 
    notes: [createNote(0.5, 'eighth'), createNote(0.25, '16th'), createNote(0.25, '16th')] 
  },
  { 
    id: 's_5', name: '2 16ths + Eighth', difficulty: 'medium', 
    notes: [createNote(0.25, '16th'), createNote(0.25, '16th'), createNote(0.5, 'eighth')] 
  },
  { 
    id: 's_6', name: 'Dotted 8th + 16th', difficulty: 'medium', 
    notes: [createNote(0.75, 'eighth', true), createNote(0.25, '16th')] 
  },
  { 
    id: 's_7', name: '16th + Dotted 8th', difficulty: 'hard', 
    notes: [createNote(0.25, '16th'), createNote(0.75, 'eighth', true)] 
  },
  { 
    id: 's_8', name: 'Syncopated (16-8-16)', difficulty: 'hard', 
    notes: [createNote(0.25, '16th'), createNote(0.5, 'eighth'), createNote(0.25, '16th')] 
  },
  {
    id: 's_9', name: '32nd Burst', difficulty: 'expert',
    notes: [createNote(0.5, 'eighth'), createNote(0.125, '32nd'), createNote(0.125, '32nd'), createNote(0.125, '32nd'), createNote(0.125, '32nd')]
  }
];

// --- Compound Meter Cells (Total duration = 1.5) ---
export const COMPOUND_METER_CELLS: RhythmCell[] = [
  {
    id: 'c_1', name: 'Dotted Quarter', difficulty: 'easy',
    notes: [createNote(1.5, 'quarter', true)]
  },
  {
    id: 'c_2', name: 'Three Eighths', difficulty: 'easy',
    notes: [createNote(0.5, 'eighth'), createNote(0.5, 'eighth'), createNote(0.5, 'eighth')]
  },
  {
    id: 'c_3', name: 'Quarter + Eighth', difficulty: 'easy',
    notes: [createNote(1, 'quarter'), createNote(0.5, 'eighth')]
  },
  {
    id: 'c_4', name: 'Eighth + Quarter', difficulty: 'medium',
    notes: [createNote(0.5, 'eighth'), createNote(1, 'quarter')]
  },
  {
    id: 'c_5', name: 'Six 16ths', difficulty: 'hard',
    notes: Array(6).fill(null).map(() => createNote(0.25, '16th'))
  },
  {
    id: 'c_6', name: 'Eighth + 4 16ths', difficulty: 'hard',
    notes: [createNote(0.5, 'eighth'), ...Array(4).fill(null).map(() => createNote(0.25, '16th'))]
  }
];