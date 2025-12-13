import { TimeSignature, NoteDefinition, Difficulty } from '../types';
import { PITCH_TREBLE } from '../constants';

// Duration Constants (Quarter Note = 1.0)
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

// Maps durations to NoteDefinition properties
const NOTE_TYPES: Record<string, { type: string, hasDot: boolean }> = {
  [D.WHOLE]: { type: 'whole', hasDot: false },
  [D.DOTTED_HALF]: { type: 'half', hasDot: true },
  [D.HALF]: { type: 'half', hasDot: false },
  [D.DOTTED_QUARTER]: { type: 'quarter', hasDot: true },
  [D.QUARTER]: { type: 'quarter', hasDot: false },
  [D.DOTTED_EIGHTH]: { type: 'eighth', hasDot: true },
  [D.EIGHTH]: { type: 'eighth', hasDot: false },
  [D.SIXTEENTH]: { type: '16th', hasDot: false },
};

/**
 * MATH CORE: Recursive Composition Generator
 * Finds all permutations of 'allowedValues' that sum up to 'target'.
 */
const generateCompositions = (target: number, allowedValues: number[]): number[][] => {
  const result: number[][] = [];

  function recurse(current: number[], currentSum: number) {
    // Floating point precision handling
    if (Math.abs(currentSum - target) < 0.001) {
      result.push([...current]);
      return;
    }
    if (currentSum > target) return;

    for (const val of allowedValues) {
      // Optimization: Try largest values first for cleaner recursion order
      recurse([...current, val], currentSum + val);
    }
  }

  // Sort allowed values descending to favor larger structures first in traversal
  recurse([], 0);
  return result;
};

// --- Config per Difficulty ---

const getSimpleMeterConfig = (level: Difficulty) => {
  // Allowed durations for Simple Meter (4/4, 2/4)
  switch (level) {
    case 1: return [D.WHOLE, D.HALF];
    case 2: return [D.WHOLE, D.HALF, D.QUARTER];
    case 3: return [D.WHOLE, D.HALF, D.QUARTER, D.EIGHTH]; // + Eighths
    case 4: return [D.WHOLE, D.HALF, D.DOTTED_QUARTER, D.QUARTER, D.DOTTED_EIGHTH, D.EIGHTH, D.SIXTEENTH]; // Syncopation
    default: return [D.QUARTER];
  }
};

const getCompoundMeterConfig = (level: Difficulty) => {
  // Allowed durations for Compound Meter (6/8, etc)
  // Base pulse is D.DOTTED_QUARTER (1.5)
  switch (level) {
    case 1: return [D.DOTTED_HALF, D.DOTTED_QUARTER];
    case 2: return [D.DOTTED_HALF, D.DOTTED_QUARTER, D.QUARTER, D.EIGHTH]; // Q+E rhythm
    case 3: return [D.DOTTED_QUARTER, D.QUARTER, D.EIGHTH]; // More Eighths
    case 4: return [D.DOTTED_QUARTER, D.QUARTER, D.EIGHTH, D.SIXTEENTH]; 
    default: return [D.DOTTED_QUARTER];
  }
};

export const generateRhythmPattern = (timeSig: TimeSignature, level: Difficulty): NoteDefinition[] => {
  const [beats, beatType] = timeSig.split('/').map(Number);
  
  // 1. Determine Total Duration of the bar
  let totalDuration = 0;
  if (beatType === 4) totalDuration = beats;
  if (beatType === 8) totalDuration = beats * 0.5;

  // 2. Determine Allowed Note Values (The "Alphabet")
  const isCompound = ['6/8', '9/8', '12/8'].includes(timeSig);
  let allowed = isCompound ? getCompoundMeterConfig(level) : getSimpleMeterConfig(level);

  // Filter allowed values that are larger than the total measure
  allowed = allowed.filter(v => v <= totalDuration);

  // 3. Generate All Combinations (Memoized ideally, but calculated on fly here is fast enough for <10 notes)
  // WARNING: Level 4 with many small notes can explode combinatorially. 
  // We will perform a constrained generation: 
  // Instead of generating the WHOLE bar at once for high levels, we generate by Beat Groups to keep it musical and performant.
  
  let durations: number[] = [];

  if (level <= 2 || totalDuration <= 2.0) {
     // Low complexity: Global generation is safe
     const allPatterns = generateCompositions(totalDuration, allowed);
     // Pick one random pattern from the valid list
     durations = allPatterns[Math.floor(Math.random() * allPatterns.length)];
  } else {
     // High complexity: Break into beat groups to ensure musicality and performance
     // E.g. 4/4 -> Generate 4 separate beats (or 2 half-bars)
     const subGroupSize = isCompound ? 1.5 : 1.0; 
     let remaining = totalDuration;
     
     while (remaining > 0.001) {
         // Decide size of this chunk (either 1 beat or 2 beats)
         let chunkSize = subGroupSize;
         // Sometimes group 2 beats if allowed (e.g. a Half note in a stream of quarters)
         if (remaining >= subGroupSize * 2 && Math.random() > 0.5) chunkSize = subGroupSize * 2;
         if (chunkSize > remaining) chunkSize = remaining;

         const chunkAllowed = allowed.filter(v => v <= chunkSize);
         const chunkPatterns = generateCompositions(chunkSize, chunkAllowed);
         const chosenChunk = chunkPatterns[Math.floor(Math.random() * chunkPatterns.length)];
         
         durations.push(...chosenChunk);
         remaining -= chunkSize;
     }
  }

  // 4. Convert Durations to NoteDefinitions
  return durations.map(dur => {
    // Find closest matching note type (handling float errors)
    const match = Object.entries(NOTE_TYPES).find(([val]) => Math.abs(Number(val) - dur) < 0.001);
    
    if (match) {
        return {
            duration: dur,
            type: match[1].type,
            hasDot: match[1].hasDot,
            isRest: false,
            pitch: PITCH_TREBLE
        };
    } else {
        // Fallback for weird tuplets if math fails (shouldn't happen with standard list)
        return {
            duration: dur,
            type: 'quarter',
            hasDot: false,
            isRest: false,
            pitch: PITCH_TREBLE
        };
    }
  });
};