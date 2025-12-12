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
    if (!musicXml) return; // Guard against empty XML

    // Cleanup previous content
    containerRef.current.innerHTML = '';

    const osmd = new OpenSheetMusicDisplay(containerRef.current, {
      autoResize: true,
      backend: 'svg',
      drawingParameters: 'compacttight', 
      drawTitle: false,
      drawPartNames: false,
      drawComposer: false,
      drawMetronomeMarks: false, // Cleaner look
    });

    osmdRef.current = osmd;

    const loadScore = async () => {
      try {
        await osmd.load(musicXml);
        osmd.render();
        setIsReady(true);
      } catch (e) {
        console.error("OSMD Render Error:", e);
        // If render fails, we don't crash the app, just log it.
        if (containerRef.current) {
            containerRef.current.innerHTML = '<div class="text-red-500 text-sm">Error rendering score.</div>';
        }
      }
    };

    loadScore();

  }, [musicXml]);

  // Handle Cursor
  useEffect(() => {
    if (!osmdRef.current || !isReady) return;
    
    try {
        const cursor = osmdRef.current.cursor;
        
        if (activeNoteIndex === -1) {
            cursor.hide();
            return;
        }

        cursor.show();
        
        // Reset and step to current index
        cursor.reset();
        for (let i = 0; i < activeNoteIndex; i++) {
            cursor.next();
        }
    } catch (e) {
        console.warn("Cursor update failed", e);
    }
    
  }, [activeNoteIndex, isReady]);

  return (
    <div className="w-full bg-white rounded-xl p-4 overflow-hidden min-h-[200px] flex items-center justify-center">
      <div ref={containerRef} className="w-full" />
    </div>
  );
};

export default ScoreDisplay;