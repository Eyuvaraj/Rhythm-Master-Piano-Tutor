import * as Tone from 'tone';
import { NoteDefinition } from '../types';

class AudioService {
  private synth: Tone.PolySynth | null = null;
  private part: Tone.Part | null = null;
  private isInitialized = false;

  async init() {
    if (this.isInitialized) return;
    
    await Tone.start();
    
    this.synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "triangle" },
      envelope: {
        attack: 0.005,
        decay: 0.1,
        sustain: 0.3,
        release: 1
      }
    }).toDestination();
    
    // Add some reverb for "Piano" feel
    const reverb = new Tone.Reverb(1.5).toDestination();
    this.synth.connect(reverb);
    
    this.isInitialized = true;
  }

  schedulePattern(notes: NoteDefinition[], bpm: number, onNotePlay: (noteIdx: number) => void) {
    if (!this.synth) return;
    
    // Stop any existing transport
    Tone.Transport.stop();
    Tone.Transport.cancel();
    if (this.part) {
        this.part.dispose();
    }

    Tone.Transport.bpm.value = bpm;

    let currentTime = 0;
    const events = notes.map((note, index) => {
      const startTime = currentTime;
      
      // Calculate duration in seconds for Tone
      // Tone uses "4n", "8n" notation, or subdivision numbers
      // We will use 16th note counting or exact seconds based on BPM
      
      // Quarter note = 1.0 duration units in our system
      // In Tone.js, Quarter note is "4n". 
      // We can pass time as arithmetic: "0:0:0" bars:quarters:sixteenths
      
      // Easier: Convert our duration to specific Tone duration strings
      // or calculate transport time accumulation
      
      let durationStr = '4n';
      if (note.type === 'eighth') durationStr = '8n';
      if (note.type === '16th') durationStr = '16n';
      if (note.type === '32nd') durationStr = '32n';
      
      // Handle dots roughly for duration of sound
      if (note.hasDot) durationStr += '.'; 

      // Accumulate time for next note
      // 1.0 (quarter) in logic = '4n' in Tone
      // Tone.Time('4n').toSeconds() varies by BPM, so we rely on Transport time
      
      // Let's use numeric accumulation. 
      // In 4/4, a quarter note is 1 unit.
      // Tone Transport position can be set in measures.
      
      const noteEvent = {
        time: startTime, // We will compute this properly below
        note: note.pitch,
        duration: durationStr,
        index: index
      };

      // Add actual duration to cursor
      currentTime += note.duration * (60 / bpm) * 4; // Seconds? No, let's use Tone's timeline
      // Actually, let's use notation accumulation logic
      
      return noteEvent;
    });

    // Re-calculate times relative to Transport "0" using Tone.Time
    let accum = Tone.Time(0);
    const scheduledEvents = notes.map((note, i) => {
        const time = accum;
        
        // Compute next accumulator
        let t = '4n';
        switch(note.type) {
            case 'whole': t = '1n'; break;
            case 'half': t = '2n'; break;
            case 'quarter': t = '4n'; break;
            case 'eighth': t = '8n'; break;
            case '16th': t = '16n'; break;
            case '32nd': t = '32n'; break;
        }
        if (note.hasDot) t += '.';
        
        accum = Tone.Time(accum).add(Tone.Time(t));
        
        return {
            time, 
            pitch: note.pitch, 
            duration: t,
            idx: i
        };
    });

    this.part = new Tone.Part((time, value) => {
      if (this.synth) {
          this.synth.triggerAttackRelease(value.pitch, value.duration, time);
      }
      // Callback for visualization
      Tone.Draw.schedule(() => {
          onNotePlay(value.idx);
      }, time);
    }, scheduledEvents);

    this.part.start(0);
    this.part.loop = true;
    this.part.loopEnd = accum; // Loop at the end of the measure
  }

  play() {
    if (Tone.context.state !== 'running') {
        Tone.context.resume();
    }
    Tone.Transport.start();
  }

  stop() {
    Tone.Transport.stop();
  }
}

export const audioService = new AudioService();