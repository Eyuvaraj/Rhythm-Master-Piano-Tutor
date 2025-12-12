import React, { useEffect, useRef, useState } from 'react';
import { OpenSheetMusicDisplay } from 'opensheetmusicdisplay';

interface ScoreDisplayProps {
  musicXml: string;
  activeNoteIndex: number;
}

const ScoreDisplay: React.FC<ScoreDisplayProps> = ({ musicXml, activeNoteIndex }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const osmdRef = useRef<OpenSheetMusicDisplay | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Initialize OSMD
  useEffect(() => {
    if (!containerRef.current) return;

    // Cleanup previous instance if necessary (OSMD doesn't strictly require disposal but good practice to clear div)
    containerRef.current.innerHTML = '';

    const osmd = new OpenSheetMusicDisplay(containerRef.current, {
      autoResize: true,
      backend: 'svg',
      drawingParameters: 'compacttight', // Good for single staff/rhythm
      drawTitle: false,
      drawPartNames: false,
      drawComposer: false,
    });

    osmdRef.current = osmd;

    const loadScore = async () => {
      try {
        await osmd.load(musicXml);
        osmd.render();
        setIsReady(true);
      } catch (e) {
        console.error("OSMD Render Error:", e);
      }
    };

    loadScore();

  }, [musicXml]);

  // Handle Cursor
  useEffect(() => {
    if (!osmdRef.current || !isReady) return;
    
    const cursor = osmdRef.current.cursor;
    
    if (activeNoteIndex === -1) {
        cursor.hide();
        cursor.reset();
        return;
    }

    cursor.show();
    
    // We need to move the cursor to the correct note.
    // OSMD cursor "next()" moves to next timestamp.
    // Since we can't easily jump to index without mapping, we reset and step.
    // Optimization: In a real "bullet proof" app, we'd map timestamps. 
    // For this size, resetting is safe but inefficient. 
    // Better: If index > previous, step forward.
    
    // Actually, Tone.js callback gives us index.
    // We will blindly reset and step 'index' times for absolute safety.
    cursor.reset();
    for (let i = 0; i < activeNoteIndex; i++) {
        cursor.next();
    }
    
  }, [activeNoteIndex, isReady]);

  return (
    <div className="w-full bg-white rounded-xl p-4 overflow-hidden min-h-[300px] flex items-center justify-center">
      <div ref={containerRef} className="w-full" />
    </div>
  );
};

export default ScoreDisplay;