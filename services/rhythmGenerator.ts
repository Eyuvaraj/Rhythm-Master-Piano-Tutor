import { TimeSignature, NoteDefinition, Difficulty } from '../types';
import { PITCH_TREBLE } from '../constants';

// --- Duration Constants ---
const D = {
  WHOLE: 4.0,
  DOTTED_HALF: 3.0,
  HALF: 2.0,
  DOTTED_QUARTER: 1.5,
  QUARTER: 1.0,
  DOTTED_EIGHTH: 0.75,
  EIGHTH: 0.5,
  SIXTEENTH: 0.25
};

// --- Helper: Note Builder ---
const note = (duration: number): NoteDefinition => {
  let type = 'quarter';
  let hasDot = false;

  // Exact map for common values
  if (Math.abs(duration - D.WHOLE) < 0.01) type = 'whole';
  else if (Math.abs(duration - D.DOTTED_HALF) < 0.01) { type = 'half'; hasDot = true; }
  else if (Math.abs(duration - D.HALF) < 0.01) type = 'half';
  else if (Math.abs(duration - D.DOTTED_QUARTER) < 0.01) { type = 'quarter'; hasDot = true; }
  else if (Math.abs(duration - D.QUARTER) < 0.01) type = 'quarter';
  else if (Math.abs(duration - D.DOTTED_EIGHTH) < 0.01) { type = 'eighth'; hasDot = true; }
  else if (Math.abs(duration - D.EIGHTH) < 0.01) type = 'eighth';
  else if (Math.abs(duration - D.SIXTEENTH) < 0.01) type = '16th';

  return {
    duration,
    type,
    hasDot,
    isRest: false,
    pitch: PITCH_TREBLE
  };
};

// --- Helper: Pattern Builder ---
// Takes a list of durations and returns NoteDefinition[]
const p = (...durations: number[]) => durations.map(d => note(d));


// --- PATTERN LIBRARY ---
// Organized by Meter -> Difficulty -> List of Patterns

const COMMON_PATTERNS: Record<string, Record<number, NoteDefinition[][]>> = {
  '4/4': {
    1: [ // Whole & Half
      p(D.WHOLE),
      p(D.HALF, D.HALF),
      p(D.HALF, D.HALF) // Weighted to appear more often
    ],
    2: [ // Quarters
      p(D.QUARTER, D.QUARTER, D.QUARTER, D.QUARTER),
      p(D.HALF, D.QUARTER, D.QUARTER),
      p(D.QUARTER, D.QUARTER, D.HALF),
      p(D.QUARTER, D.HALF, D.QUARTER), // Syncopation lite
      p(D.DOTTED_HALF, D.QUARTER),
      p(D.QUARTER, D.DOTTED_HALF)
    ],
    3: [ // Eighths
      p(D.QUARTER, D.EIGHTH, D.EIGHTH, D.QUARTER, D.EIGHTH, D.EIGHTH),
      p(D.EIGHTH, D.EIGHTH, D.QUARTER, D.QUARTER, D.QUARTER),
      p(D.DOTTED_QUARTER, D.EIGHTH, D.HALF),
      p(D.HALF, D.DOTTED_QUARTER, D.EIGHTH),
      p(D.EIGHTH, D.EIGHTH, D.EIGHTH, D.EIGHTH, D.HALF),
      p(D.QUARTER, D.QUARTER, D.EIGHTH, D.EIGHTH, D.QUARTER)
    ],
    4: [ // 16ths & Complex
      p(D.QUARTER, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.HALF), // Q, 4-16s, H
      p(D.DOTTED_EIGHTH, D.SIXTEENTH, D.QUARTER, D.QUARTER, D.QUARTER), // Galop
      p(D.EIGHTH, D.SIXTEENTH, D.SIXTEENTH, D.QUARTER, D.QUARTER, D.QUARTER),
      p(D.QUARTER, D.EIGHTH, D.EIGHTH, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.QUARTER)
    ]
  },
  '3/4': {
    1: [
      p(D.DOTTED_HALF),
      p(D.HALF, D.QUARTER),
      p(D.QUARTER, D.HALF)
    ],
    2: [
      p(D.QUARTER, D.QUARTER, D.QUARTER),
      p(D.HALF, D.QUARTER),
      p(D.QUARTER, D.HALF)
    ],
    3: [
      p(D.EIGHTH, D.EIGHTH, D.QUARTER, D.QUARTER),
      p(D.QUARTER, D.EIGHTH, D.EIGHTH, D.QUARTER),
      p(D.DOTTED_QUARTER, D.EIGHTH, D.QUARTER),
      p(D.EIGHTH, D.EIGHTH, D.EIGHTH, D.EIGHTH, D.QUARTER)
    ],
    4: [
      p(D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.QUARTER, D.QUARTER),
      p(D.DOTTED_EIGHTH, D.SIXTEENTH, D.QUARTER, D.QUARTER),
      p(D.QUARTER, D.EIGHTH, D.SIXTEENTH, D.SIXTEENTH, D.QUARTER)
    ]
  },
  '2/4': {
    1: [ p(D.HALF) ],
    2: [ p(D.QUARTER, D.QUARTER) ],
    3: [ 
        p(D.EIGHTH, D.EIGHTH, D.QUARTER),
        p(D.QUARTER, D.EIGHTH, D.EIGHTH),
        p(D.DOTTED_QUARTER, D.EIGHTH)
    ],
    4: [
        p(D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.QUARTER),
        p(D.EIGHTH, D.SIXTEENTH, D.SIXTEENTH, D.QUARTER),
        p(D.QUARTER, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH)
    ]
  },
  // Compound Meters (Beats are Dotted Quarters = 1.5)
  '6/8': {
    1: [ p(D.DOTTED_HALF), p(D.DOTTED_QUARTER, D.DOTTED_QUARTER) ],
    2: [
        p(D.QUARTER, D.EIGHTH, D.DOTTED_QUARTER),
        p(D.DOTTED_QUARTER, D.QUARTER, D.EIGHTH),
        p(D.QUARTER, D.EIGHTH, D.QUARTER, D.EIGHTH) // 1 2-and 1 2-and
    ],
    3: [
        p(D.EIGHTH, D.EIGHTH, D.EIGHTH, D.DOTTED_QUARTER),
        p(D.DOTTED_QUARTER, D.EIGHTH, D.EIGHTH, D.EIGHTH),
        p(D.EIGHTH, D.EIGHTH, D.EIGHTH, D.EIGHTH, D.EIGHTH, D.EIGHTH),
        p(D.QUARTER, D.EIGHTH, D.EIGHTH, D.EIGHTH, D.EIGHTH)
    ],
    4: [
        p(D.DOTTED_EIGHTH, D.SIXTEENTH, D.EIGHTH, D.DOTTED_QUARTER), // Siciliana rhythm
        p(D.QUARTER, D.EIGHTH, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.EIGHTH)
    ]
  }
};

// Aliases for other meters to reuse patterns
COMMON_PATTERNS['9/8'] = {
    1: [ p(D.DOTTED_HALF, D.DOTTED_QUARTER) ],
    2: [ p(D.DOTTED_QUARTER, D.DOTTED_QUARTER, D.DOTTED_QUARTER) ],
    3: [ p(D.QUARTER, D.EIGHTH, D.QUARTER, D.EIGHTH, D.QUARTER, D.EIGHTH) ],
    4: [ p(D.DOTTED_QUARTER, D.EIGHTH, D.EIGHTH, D.EIGHTH, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.EIGHTH) ]
};

COMMON_PATTERNS['12/8'] = {
    1: [ p(D.DOTTED_HALF, D.DOTTED_HALF) ],
    2: [ p(D.DOTTED_QUARTER, D.DOTTED_QUARTER, D.DOTTED_QUARTER, D.DOTTED_QUARTER) ],
    3: [ p(D.QUARTER, D.EIGHTH, D.QUARTER, D.EIGHTH, D.QUARTER, D.EIGHTH, D.QUARTER, D.EIGHTH) ],
    4: [ p(D.DOTTED_QUARTER, D.DOTTED_QUARTER, D.EIGHTH, D.EIGHTH, D.EIGHTH, D.EIGHTH, D.EIGHTH, D.EIGHTH) ]
};


export const generateRhythmPattern = (timeSig: TimeSignature, level: Difficulty): NoteDefinition[] => {
  const patternsForMeter = COMMON_PATTERNS[timeSig];
  
  if (!patternsForMeter) {
    // Fallback if meter not defined (shouldn't happen with strict types)
    return [note(1)]; 
  }

  // Get patterns for this level
  let available = patternsForMeter[level];
  
  // If no patterns for this specific level (e.g. Expert in 12/8), fallback to previous level
  if (!available || available.length === 0) {
      available = patternsForMeter[level - 1] || patternsForMeter[1];
  }

  // Pick random
  const chosen = available[Math.floor(Math.random() * available.length)];
  
  // Return a copy to avoid mutation issues
  return [...chosen];
};