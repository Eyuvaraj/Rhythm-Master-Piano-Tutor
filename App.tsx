import React, { useState, useEffect, useCallback } from 'react';
import Controls from './components/Controls';
import ScoreDisplay from './components/ScoreDisplay';
import Visualizer from './components/Visualizer';
import { audioService } from './services/audioService';
import { buildMusicXML } from './services/xmlBuilder';
import { generateRhythmPattern } from './services/rhythmGenerator';
import { TimeSignature, NoteDefinition, Difficulty } from './types';

function App() {
  const [timeSig, setTimeSig] = useState<TimeSignature>('4/4');
  const [difficulty, setDifficulty] = useState<Difficulty>(2);
  const [bpm, setBpm] = useState(80);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentXml, setCurrentXml] = useState('');
  const [currentNotes, setCurrentNotes] = useState<NoteDefinition[]>([]);
  const [activeNoteIdx, setActiveNoteIdx] = useState(-1);
  const [midiStatus, setMidiStatus] = useState('disconnected');

  // Initialize Audio & MIDI
  useEffect(() => {
    // Basic WebMIDI setup
    if (navigator.requestMIDIAccess) {
      navigator.requestMIDIAccess().then(
        (midi) => {
          setMidiStatus(midi.inputs.size > 0 ? 'connected' : 'idle');
          midi.onstatechange = () => {
             setMidiStatus(midi.inputs.size > 0 ? 'connected' : 'idle');
          };
        },
        () => setMidiStatus('error')
      );
    }
  }, []);

  // Generate a new rhythm pattern using the Math Engine
  const generateNewPattern = useCallback(() => {
    const notes = generateRhythmPattern(timeSig, difficulty);
    setCurrentNotes(notes);
    
    // Build XML
    const xml = buildMusicXML(timeSig, notes);
    setCurrentXml(xml);

    // If playing, restart with new pattern
    if (isPlaying) {
      audioService.stop();
      setTimeout(() => {
         audioService.schedulePattern(notes, bpm, (idx) => setActiveNoteIdx(idx));
         audioService.play();
      }, 50);
    }
  }, [timeSig, difficulty, isPlaying, bpm]);

  // Initial Generation
  useEffect(() => {
    generateNewPattern();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeSig, difficulty]);

  const togglePlay = async () => {
    if (isPlaying) {
      audioService.stop();
      setIsPlaying(false);
      setActiveNoteIdx(-1);
    } else {
      await audioService.init();
      audioService.schedulePattern(currentNotes, bpm, (idx) => setActiveNoteIdx(idx));
      audioService.play();
      setIsPlaying(true);
    }
  };

  // Update BPM while playing
  useEffect(() => {
    if (isPlaying) {
        audioService.schedulePattern(currentNotes, bpm, (idx) => setActiveNoteIdx(idx));
    }
  }, [bpm]);

  return (
    <div className="flex h-screen bg-gray-950 text-white font-sans overflow-hidden">
      {/* Sidebar Controls */}
      <div className="w-80 flex-shrink-0 z-10">
        <Controls 
            timeSig={timeSig}
            setTimeSig={setTimeSig}
            difficulty={difficulty}
            setDifficulty={setDifficulty}
            bpm={bpm}
            setBpm={setBpm}
            isPlaying={isPlaying}
            onPlayToggle={togglePlay}
            onGenerate={generateNewPattern}
            midiStatus={midiStatus}
        />
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-y-auto">
        <div className="p-8 pb-32 flex flex-col gap-8 max-w-5xl mx-auto w-full">
            
            {/* Header */}
            <div className="text-center space-y-2">
                <h2 className="text-3xl font-light tracking-tight">Rhythm Practice</h2>
                <p className="text-gray-400">Math-generated rhythmic permutations. Level {difficulty}.</p>
            </div>

            {/* Score Area */}
            <div className="shadow-2xl shadow-black rounded-xl border border-gray-800">
                <ScoreDisplay musicXml={currentXml} activeNoteIndex={activeNoteIdx} />
            </div>

            {/* Visualizer Area */}
            <Visualizer 
                notes={currentNotes} 
                activeNoteIndex={activeNoteIdx} 
                isPlaying={isPlaying} 
                bpm={bpm} 
            />

            {/* Helper Chips */}
            <div className="flex flex-wrap gap-2 justify-center">
                {currentNotes.map((note, i) => (
                    <div 
                        key={i} 
                        className={`
                            px-3 py-1 rounded-full text-xs font-mono border transition-all duration-100
                            ${activeNoteIdx === i 
                                ? 'bg-blue-600 border-blue-400 text-white scale-110 shadow-lg shadow-blue-500/50' 
                                : 'bg-gray-900 border-gray-700 text-gray-500'}
                        `}
                    >
                        {note.type}{note.hasDot ? '.' : ''}
                    </div>
                ))}
            </div>

        </div>
      </main>
    </div>
  );
}

export default App;