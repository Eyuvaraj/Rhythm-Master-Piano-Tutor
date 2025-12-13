import * as Tone from 'tone';
import { NoteDefinition } from '../types';

class AudioService {
  private synth: Tone.PolySynth | null = null;
  private part: Tone.Part | null = null;
  private isInitialized = false;

  async init() {
    if (this.isInitialized) return;
    
    await Tone.start();
    
    // Safety check for Tone export compatibility
    const PolySynthClass = Tone.PolySynth || (Tone as any).default?.PolySynth;
    const SynthClass = Tone.Synth || (Tone as any).default?.Synth;
    const ReverbClass = Tone.Reverb || (Tone as any).default?.Reverb;

    this.synth = new PolySynthClass(SynthClass, {
      oscillator: { type: "triangle" },
      envelope: {
        attack: 0.005,
        decay: 0.1,
        sustain: 0.3,
        release: 1
      }
    }).toDestination();
    
    if (ReverbClass) {
        const reverb = new ReverbClass(1.5).toDestination();
        this.synth.connect(reverb);
    }
    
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

    // Map notes to events
    // We use seconds for accumulation to avoid strict TimeClass type issues
    let accum = 0;
    const scheduledEvents: any[] = [];

    notes.forEach((note, i) => {
        const time = accum;
        
        // Compute duration string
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
        
        // Calculate duration in seconds for accurate accumulation
        const durationSeconds = Tone.Time(t).toSeconds();
        
        scheduledEvents.push({
            time, 
            pitch: note.pitch, 
            duration: t,
            idx: i
        });

        accum += durationSeconds;
    });

    this.part = new Tone.Part((time, value: any) => {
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