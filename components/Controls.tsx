import React from 'react';
import { TimeSignature, Difficulty } from '../types';

interface ControlsProps {
  timeSig: TimeSignature;
  setTimeSig: (t: TimeSignature) => void;
  bpm: number;
  setBpm: (b: number) => void;
  difficulty: Difficulty;
  setDifficulty: (d: Difficulty) => void;
  isPlaying: boolean;
  onPlayToggle: () => void;
  onGenerate: () => void;
  midiStatus: string;
}

const Controls: React.FC<ControlsProps> = ({ 
  timeSig, setTimeSig, bpm, setBpm, difficulty, setDifficulty, 
  isPlaying, onPlayToggle, onGenerate, midiStatus
}) => {
  const timeSignatures: TimeSignature[] = ['4/4', '3/4', '2/4', '6/8', '9/8', '12/8'];

  return (
    <div className="flex flex-col gap-6 p-6 bg-gray-900 border-r border-gray-800 h-full min-w-[300px]">
      <div>
        <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-2">
          Rhythm Master
        </h1>
        <p className="text-gray-400 text-sm">Combinatorial Rhythm Engine</p>
      </div>

      {/* Playback */}
      <div className="bg-gray-800 p-4 rounded-lg space-y-4">
        <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Playback</span>
            <div className={`h-2 w-2 rounded-full ${midiStatus === 'connected' ? 'bg-green-500' : 'bg-red-500'}`} title={`MIDI: ${midiStatus}`} />
        </div>
        
        <button
          onClick={onPlayToggle}
          className={`w-full py-3 rounded-md font-bold transition-all ${
            isPlaying 
              ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' 
              : 'bg-accent-600 hover:bg-accent-500 text-white shadow-lg shadow-blue-900/50'
          }`}
        >
          {isPlaying ? 'STOP' : 'PLAY SEQUENCE'}
        </button>

        <div>
            <div className="flex justify-between text-sm text-gray-400 mb-1">
                <span>Tempo</span>
                <span>{bpm} BPM</span>
            </div>
            <input 
                type="range" 
                min="40" 
                max="200" 
                value={bpm} 
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
        </div>
      </div>

      {/* Generator Settings */}
      <div className="space-y-4">
         <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Theory Settings</span>
         
         {/* Time Sig */}
         <div>
            <label className="block text-sm text-gray-300 mb-2">Time Signature</label>
            <div className="grid grid-cols-3 gap-2">
                {timeSignatures.map(ts => (
                    <button
                        key={ts}
                        onClick={() => setTimeSig(ts)}
                        className={`py-2 px-1 text-sm rounded border ${
                            timeSig === ts 
                            ? 'bg-blue-600/20 border-blue-500 text-blue-400' 
                            : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'
                        }`}
                    >
                        {ts}
                    </button>
                ))}
            </div>
         </div>

         {/* Difficulty Level */}
         <div>
            <label className="block text-sm text-gray-300 mb-2">Subdivision Level</label>
            <div className="flex gap-2">
                {[1, 2, 3, 4].map(lvl => (
                    <button
                        key={lvl}
                        onClick={() => setDifficulty(lvl as Difficulty)}
                        className={`flex-1 py-2 text-sm rounded border transition-colors ${
                            difficulty === lvl 
                            ? 'bg-green-600/20 border-green-500 text-green-400' 
                            : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'
                        }`}
                    >
                        {lvl === 1 ? 'Whl' : lvl === 2 ? 'Qtr' : lvl === 3 ? '8th' : '16th'}
                    </button>
                ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">
                {difficulty === 1 && "Whole & Half notes only"}
                {difficulty === 2 && "Quarter note pulse"}
                {difficulty === 3 && "Eighth note subdivision"}
                {difficulty === 4 && "Sixteenths & Syncopation"}
            </p>
         </div>

         <button 
            onClick={onGenerate}
            className="w-full py-2 bg-gray-800 border border-gray-700 text-gray-300 rounded hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
         >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Re-Roll
         </button>
      </div>

      <div className="mt-auto">
        <div className="text-xs text-gray-500 p-4 bg-gray-950 rounded border border-gray-800">
            <h3 className="font-bold text-gray-400 mb-1">Math Engine</h3>
            <p>Recursive integer partitioning generates all possible rhythmic combinations for the selected constraints.</p>
        </div>
      </div>
    </div>
  );
};

export default Controls;