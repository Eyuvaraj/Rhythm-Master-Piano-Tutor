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

// --- Note Builder ---
const note = (duration: number): NoteDefinition => {
  let type = 'quarter';
  let hasDot = false;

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

const p = (...durations: number[]) => durations.map(d => note(d));

// --- STANDARD RHYTHM LIBRARY ---
// Based on common percussion rudiments and standard piano repertoire motifs.

const PATTERNS_4_4 = {
  1: [ // FUNDAMENTALS
    p(D.WHOLE),                                 // The "Football"
    p(D.HALF, D.HALF),                          // Basic Pulse
    p(D.HALF, D.QUARTER, D.QUARTER),            // Half-Time feel variation
    p(D.QUARTER, D.QUARTER, D.HALF),            // "1, 2, 3..."
  ],
  2: [ // QUARTER NOTE GROOVES
    p(D.QUARTER, D.QUARTER, D.QUARTER, D.QUARTER), // "Four on the Floor"
    p(D.DOTTED_HALF, D.QUARTER),                // "Wait for it..." (Upbeat anticipation)
    p(D.QUARTER, D.DOTTED_HALF),                // Downbeat accent
    p(D.QUARTER, D.HALF, D.QUARTER),            // Syncopated Half
    p(D.HALF, D.QUARTER, D.QUARTER),            // Standard Ballad Left Hand
  ],
  3: [ // EIGHTH NOTE FLOW (ROCK/POP)
    p(D.EIGHTH, D.EIGHTH, D.EIGHTH, D.EIGHTH, D.EIGHTH, D.EIGHTH, D.EIGHTH, D.EIGHTH), // "Motor" / Straight 8s
    p(D.QUARTER, D.QUARTER, D.EIGHTH, D.EIGHTH, D.QUARTER), // "1, 2, 3-and 4" (Common Rock)
    p(D.EIGHTH, D.EIGHTH, D.QUARTER, D.EIGHTH, D.EIGHTH, D.QUARTER), // "1-and 2, 3-and 4"
    p(D.DOTTED_QUARTER, D.EIGHTH, D.HALF),      // "Charleston" rhythm (simplified)
    p(D.HALF, D.DOTTED_QUARTER, D.EIGHTH),      // "Anticipation"
    p(D.QUARTER, D.EIGHTH, D.EIGHTH, D.QUARTER, D.EIGHTH, D.EIGHTH), // "1, 2-and 3, 4-and"
  ],
  4: [ // 16THS & SYNCOPATION (FUNK/LATIN)
    p(D.DOTTED_QUARTER, D.DOTTED_QUARTER, D.QUARTER), // "Tresillo" (3-3-2 Clave base)
    p(D.QUARTER, D.DOTTED_QUARTER, D.DOTTED_QUARTER), // "Reverse Tresillo"
    p(D.EIGHTH, D.SIXTEENTH, D.SIXTEENTH, D.QUARTER, D.QUARTER, D.QUARTER), // "Gallop" (1-and-a 2 3 4)
    p(D.QUARTER, D.QUARTER, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.QUARTER), // "Paradiddle" fill
    p(D.DOTTED_EIGHTH, D.SIXTEENTH, D.QUARTER, D.QUARTER, D.QUARTER), // "March" / "Skip"
    p(D.SIXTEENTH, D.SIXTEENTH, D.EIGHTH, D.EIGHTH, D.EIGHTH, D.QUARTER, D.EIGHTH), // Complex Funk Line
  ]
};

const PATTERNS_3_4 = {
  1: [
    p(D.DOTTED_HALF),
    p(D.HALF, D.QUARTER),
    p(D.QUARTER, D.HALF),
  ],
  2: [ // WALTZ
    p(D.QUARTER, D.QUARTER, D.QUARTER),         // "Oom-Pah-Pah"
    p(D.HALF, D.QUARTER),
    p(D.QUARTER, D.HALF),
  ],
  3: [ // MINUET / ALLEMAND
    p(D.EIGHTH, D.EIGHTH, D.QUARTER, D.QUARTER), // Running start
    p(D.QUARTER, D.EIGHTH, D.EIGHTH, D.QUARTER),
    p(D.QUARTER, D.QUARTER, D.EIGHTH, D.EIGHTH),
    p(D.DOTTED_QUARTER, D.EIGHTH, D.QUARTER),
  ],
  4: [
    p(D.DOTTED_EIGHTH, D.SIXTEENTH, D.QUARTER, D.QUARTER), // Mazurka feel
    p(D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.QUARTER, D.QUARTER),
  ]
};

const PATTERNS_2_4 = {
  1: [ p(D.HALF) ],
  2: [ // POLKA / MARCH
    p(D.QUARTER, D.QUARTER),
    p(D.DOTTED_QUARTER, D.EIGHTH),
  ],
  3: [
    p(D.EIGHTH, D.EIGHTH, D.QUARTER),
    p(D.QUARTER, D.EIGHTH, D.EIGHTH), // "Galop"
    p(D.EIGHTH, D.EIGHTH, D.EIGHTH, D.EIGHTH),
  ],
  4: [
    p(D.EIGHTH, D.SIXTEENTH, D.SIXTEENTH, D.QUARTER),
    p(D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.QUARTER),
  ]
};

const PATTERNS_6_8 = {
  1: [ p(D.DOTTED_HALF) ],
  2: [ // JIGS & SHUFFLES
    p(D.DOTTED_QUARTER, D.DOTTED_QUARTER),      // Two big beats
    p(D.QUARTER, D.EIGHTH, D.DOTTED_QUARTER),   // "Humpty Dumpty"
  ],
  3: [
    p(D.QUARTER, D.EIGHTH, D.QUARTER, D.EIGHTH), // Standard Jig
    p(D.EIGHTH, D.EIGHTH, D.EIGHTH, D.DOTTED_QUARTER),
  ],
  4: [
    p(D.DOTTED_EIGHTH, D.SIXTEENTH, D.EIGHTH, D.DOTTED_QUARTER), // Siciliana
    p(D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.SIXTEENTH, D.DOTTED_QUARTER) // Flurry
  ]
};

// Map strict types to the library
const LIBRARY: Record<string, Record<number, NoteDefinition[][]>> = {
  '4/4': PATTERNS_4_4,
  '3/4': PATTERNS_3_4,
  '2/4': PATTERNS_2_4,
  '6/8': PATTERNS_6_8,
  // Reuse 6/8 patterns for other compound meters with slight repetition logic if needed,
  // but for now we fallback to 6/8 or generic if chosen.
  '9/8': PATTERNS_6_8, 
  '12/8': PATTERNS_6_8 
};

export const generateRhythmPattern = (timeSig: TimeSignature, level: Difficulty): NoteDefinition[] => {
  const bank = LIBRARY[timeSig] || LIBRARY['4/4'];
  
  // Graceful fallback for levels
  const patterns = bank[level] || bank[2] || bank[1];

  // Random Selection
  const selection = patterns[Math.floor(Math.random() * patterns.length)];

  // Create deep copy to avoid mutation reference issues
  return selection.map(n => ({...n}));
};