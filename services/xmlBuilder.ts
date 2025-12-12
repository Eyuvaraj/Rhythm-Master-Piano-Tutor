import { NoteDefinition, TimeSignature } from '../types';

export const buildMusicXML = (timeSig: TimeSignature, notes: NoteDefinition[]): string => {
  const [beats, beatType] = timeSig.split('/').map(Number);
  
  // Basic MusicXML Boilerplate
  const header = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 3.1 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
<score-partwise version="3.1">
  <part-list>
    <score-part id="P1">
      <part-name>Piano</part-name>
    </score-part>
  </part-list>
  <part id="P1">
    <measure number="1">
      <attributes>
        <divisions>32</divisions> <!-- High resolution for 32nd notes -->
        <key>
          <fifths>0</fifths>
        </key>
        <time>
          <beats>${beats}</beats>
          <beat-type>${beatType}</beat-type>
        </time>
        <clef>
          <sign>G</sign>
          <line>2</line>
        </clef>
      </attributes>`;

  const footer = `
    </measure>
  </part>
</score-partwise>`;

  const noteXml = notes.map(note => {
    // Map simplified types to MusicXML types
    // 32 divs per quarter note
    // Quarter = 32, Eighth = 16, 16th = 8, 32nd = 4
    // Dots multiply duration by 1.5
    
    let durationDivs = 0;
    switch(note.type) {
        case 'quarter': durationDivs = 32; break;
        case 'eighth': durationDivs = 16; break;
        case '16th': durationDivs = 8; break;
        case '32nd': durationDivs = 4; break;
        case 'half': durationDivs = 64; break;
        case 'whole': durationDivs = 128; break;
    }
    
    if (note.hasDot) {
        durationDivs = Math.floor(durationDivs * 1.5);
    }

    const step = note.pitch.slice(0, 1);
    const octave = note.pitch.slice(-1);

    return `
      <note>
        <pitch>
          <step>${step}</step>
          <octave>${octave}</octave>
        </pitch>
        <duration>${durationDivs}</duration>
        <type>${note.type}</type>
        ${note.hasDot ? '<dot/>' : ''}
        ${note.type !== 'quarter' && note.type !== 'half' && note.type !== 'whole' ? `<beam number="1">${'begin'}</beam>` : ''} 
      </note>`;
      // Note: Proper beaming requires lookahead logic. 
      // For this simplified tutor, we let OSMD handle auto-beaming or just leave beams out for single notes.
      // However, explicit beaming makes it readable. 
      // For stability in this specific generative context, we will omit manual beam tags 
      // and let OpenSheetMusicDisplay's auto-beaming engine handle it, 
      // or implement a simple "begin/continue/end" logic if needed. 
      // To ensure "Bullet proof" rendering without complex beam logic bugs, we omit beam tags here.
      // OSMD is generally good at inferring beams if configured, or we accept flagged notes.
  }).join('');

  return header + noteXml + footer;
};

// Helper to determine if a meter is compound
export const isCompound = (ts: TimeSignature): boolean => {
  return ['6/8', '9/8', '12/8'].includes(ts);
};

// Generate a random measure based on time signature
export const generateMeasure = (
  timeSig: TimeSignature, 
  availableCells: import('../types').RhythmCell[]
): NoteDefinition[] => {
  const [beats, beatType] = timeSig.split('/').map(Number);
  const isComp = isCompound(timeSig);
  
  // Calculate total quarter-note duration of the bar
  // Simple: 4/4 = 4.0
  // Compound: 6/8 = 6 * 0.5 = 3.0 (But logically usually grouped in dotted quarters = 1.5)
  
  let targetDuration = 0;
  if (beatType === 4) targetDuration = beats;
  if (beatType === 8) targetDuration = beats * 0.5;

  let currentDuration = 0;
  let notes: NoteDefinition[] = [];

  // Safety break
  let loopCount = 0;
  while (currentDuration < targetDuration && loopCount < 100) {
    // Pick a random cell
    const cell = availableCells[Math.floor(Math.random() * availableCells.length)];
    
    // Calculate cell duration
    const cellDuration = cell.notes.reduce((acc, n) => {
        let val = n.duration;
        // The definition of cell notes uses 'quarter note' as 1.0 baseline
        return acc + val;
    }, 0);

    // If it fits, add it
    if (currentDuration + cellDuration <= targetDuration + 0.001) { // float tolerance
        notes = [...notes, ...cell.notes];
        currentDuration += cellDuration;
    }
    loopCount++;
  }
  
  return notes;
};