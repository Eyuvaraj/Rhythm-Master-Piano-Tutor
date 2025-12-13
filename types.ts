export type TimeSignature = '4/4' | '3/4' | '2/4' | '6/8' | '9/8' | '12/8';
export type Difficulty = 1 | 2 | 3 | 4; // 1=Whole/Half, 2=Quarters, 3=Eighths, 4=16ths

export interface NoteDefinition {
  duration: number; // In quarter note units (e.g., Quarter = 1, Eighth = 0.5)
  type: string;     // 'quarter', 'eighth', '16th', '32nd'
  hasDot: boolean;
  isRest: boolean;
  pitch: string;    // 'C4', 'G4', etc.
}

export interface RhythmCell {
  id: string;
  name: string;
  notes: NoteDefinition[];
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
}

export interface GeneratedScore {
  xml: string;
  notes: NoteDefinition[];
  totalBeats: number;
}

export interface MidiDevice {
  id: string;
  name: string;
  manufacturer?: string;
  state: string;
}