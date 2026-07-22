import React, { useState, useEffect } from 'react';
import Mascot from '../shared/Mascot';
import DecimalBlock3D from '../shared/DecimalBlock3D';

export default function WonderPhase({ onNext, playSound, speak }) {
  const [revealed, setRevealed] = useState(false);
  const [rotationY, setRotationY] = useState(0);

  useEffect(() => {
    speak("A runner finishes a race in 12.345 seconds. What does each digit after the decimal point actually mean?");
  }, [speak]);

  useEffect(() => {
    if (!revealed) return;
    const interval = setInterval(() => {
      setRotationY(prev => (prev + 1) % 360);
    }, 16);
    return () => clearInterval(interval);
  }, [revealed]);

  const handleReveal = () => {
    if (revealed) {
      onNext();
      return;
    }
    setRevealed(true);
    playSound('shapeReveal');
    speak("3 tenths, 4 hundredths, and 5 thousandths of a second! Let's explore how decimal place value works in the story.");
  };

  return (
    <div className="main-card">
      <Mascot
        mood={revealed ? "happy" : "thinking"}
        bubble={revealed ? "Every digit after the point has its own tiny place value! 🔢" : "Hmm... I wonder..."}
      />

      <div className="wonder-badge-circle">
        <div className={`wonder-silhouette ${revealed ? 'wonder-revealed' : ''}`}>
          <DecimalBlock3D
            blockType="hundredths"
            size={80}
            rotationY={revealed ? rotationY : 30}
            highlight={revealed ? 'value' : null}
          />
        </div>
      </div>

      <h2 className="wonder-heading">
        A runner finishes a race in 12.345 seconds. What does each digit after the decimal point actually mean?
      </h2>

      <p className="wonder-subtitle">
        What if we lined up the digits in a place value chart — ones, tenths, hundredths, thousandths?
      </p>

      <div className="hint-fact-pill">
        ✨ Each place after the point is 10 times smaller than the one before it! ✨
      </div>

      {revealed && (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', overflow: 'hidden' }}>
          {Array.from({ length: 24 }).map((_, i) => {
            const left = Math.random() * 100;
            const delay = Math.random() * 0.5;
            const size = Math.random() * 6 + 6;
            const color = ['#ffbe1a', '#22c55e', '#a78bfa', '#ff8a50'][i % 4];
            return (
              <div
                key={i}
                style={{
                  position: 'absolute', left: `${left}%`, top: '60%',
                  width: `${size}px`, height: `${size}px`, backgroundColor: color,
                  borderRadius: i % 2 === 0 ? '50%' : '0', opacity: 0.8,
                  animation: `floatUp 1.2s ease-out forwards`, animationDelay: `${delay}s`
                }}
              />
            );
          })}
        </div>
      )}

      <button className="btn-gold" onClick={handleReveal} style={{ marginTop: 'auto', alignSelf: 'center' }}>
        {revealed ? "Let's Read the Story! ➔" : "I have a guess! 🔍 Let's Find Out!"}
      </button>
    </div>
  );
}
