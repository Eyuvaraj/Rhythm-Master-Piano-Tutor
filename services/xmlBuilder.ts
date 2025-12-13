import { NoteDefinition, TimeSignature } from '../types';

export const buildMusicXML = (timeSig: TimeSignature, notes: NoteDefinition[]): string => {
  const [beats, beatType] = timeSig.split('/').map(Number);
  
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
        <divisions>32</divisions>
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
    let durationDivs = 0;
    // Map internal duration (Quarter=1.0) to XML Divisions (Quarter=32)
    durationDivs = Math.round(note.duration * 32);

    const step = note.pitch.slice(0, 1);
    const octave = note.pitch.slice(-1);

    // XML Type override based on actual strict type or infer from duration?
    // We trust the NoteDefinition from generator
    
    return `
      <note>
        <pitch>
          <step>${step}</step>
          <octave>${octave}</octave>
        </pitch>
        <duration>${durationDivs}</duration>
        <type>${note.type}</type>
        ${note.hasDot ? '<dot/>' : ''}
      </note>`;
  }).join('');

  return header + noteXml + footer;
};

// Helper to determine if a meter is compound
export const isCompound = (ts: TimeSignature): boolean => {
  return ['6/8', '9/8', '12/8'].includes(ts);
};