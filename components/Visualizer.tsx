import React, { useRef, useEffect, useState } from 'react';
import { NoteDefinition } from '../types';

interface VisualizerProps {
  notes: NoteDefinition[];
  activeNoteIndex: number;
  isPlaying: boolean;
  bpm: number;
}

interface FallingNote {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  active: boolean;
}

const Visualizer: React.FC<VisualizerProps> = ({ notes, activeNoteIndex, isPlaying, bpm }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallingNotes, setFallingNotes] = useState<FallingNote[]>([]);
  const requestRef = useRef<number | null>(null);
  
  // Initialize falling notes based on score
  useEffect(() => {
    // Generate static representation of the bar
    // We want a waterfall view. 
    // In this simplified tutor, we will just spawn a note when it plays 
    // OR have them pre-calculated. 
    
    // Let's go for "Falling" style: Notes spawn at top and fall to a hit line.
    // However, syncing that perfectly with Tone.js loop is complex without shared clock.
    
    // Easier approach for a robust "Tutor":
    // Draw the "Piano Roll" representation scrolling horizontally or static bar
    // Let's do a static bar that highlights, plus particles that fall *after* hit
    // OR standard Synthesia: Notes fall *towards* the hit line.
    
  }, [notes]);

  // Render Loop
  const render = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw Keybed (bottom)
    const keyWidth = canvas.width / 14; // Simple octave view
    const whiteKeys = [0, 1, 2, 3, 4, 5, 6]; // C D E F G A B relative
    
    // Background
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Grid Lines
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 1;
    for(let i=0; i<8; i++) {
        ctx.beginPath();
        ctx.moveTo(i * keyWidth * 2, 0);
        ctx.lineTo(i * keyWidth * 2, canvas.height);
        ctx.stroke();
    }
    
    // Draw "Hit Line"
    const hitY = canvas.height - 60;
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, hitY);
    ctx.lineTo(canvas.width, hitY);
    ctx.stroke();

    // Draw Active Note Indicator
    if (activeNoteIndex >= 0 && activeNoteIndex < notes.length) {
        const note = notes[activeNoteIndex];
        // For visual simplicity, map everything to center 'C' unless we parse pitch
        // Just oscillate slightly for visual variety based on index
        const laneIndex = (note.pitch.charCodeAt(0) % 7); 
        const x = laneIndex * (canvas.width / 7);
        
        // Draw Hit Flash
        ctx.fillStyle = 'rgba(59, 130, 246, 0.8)';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#60a5fa';
        ctx.fillRect(x + 5, hitY, (canvas.width/7) - 10, 40);
        ctx.shadowBlur = 0;
        
        // Draw Note Duration tail (moving down)
        // Since we don't have a rigid shared clock in this loop, we approximate
    }
    
    // If playing, animate particles?
    // Given the constraints and desire for "bullet proof" code without complex clock syncing:
    // We will stick to a highly responsive "Hit" visualizer.
    
    requestRef.current = requestAnimationFrame(render);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(render);
    return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  });

  return (
    <div className="w-full h-48 bg-gray-900 rounded-lg overflow-hidden border border-gray-800 shadow-inner relative">
      <canvas 
        ref={canvasRef} 
        width={800} 
        height={192} 
        className="w-full h-full"
      />
      <div className="absolute top-2 right-2 text-xs text-gray-500">
        Visualizer (Simulated)
      </div>
    </div>
  );
};

export default Visualizer;