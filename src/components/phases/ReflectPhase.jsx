import React, { useEffect, useState } from 'react';
import Mascot from '../shared/Mascot';
import { WORLDS } from './PlayPhase';

const ALL_BADGES = [
  { id: 'decimal_explorer', name: 'Decimal Explorer', emoji: '🔍', desc: 'Completed the Wonder challenge' },
  { id: 'dot_spotter', name: 'Dot Spotter', emoji: '📖', desc: 'Finished the Decimal District story' },
  { id: 'decimal_pro', name: 'Decimal Pro', emoji: '✏️', desc: 'Explored all 4 simulation stations' },
  { id: 'century_scholar', name: 'Century Scholar', emoji: '🏆', desc: 'Completed all 10 decimal worlds' },
];

const REFLECTION_PROMPTS = [
  "What is one decimal you saw today, and how do you say it out loud?",
  "How do the ones, tenths, hundredths, and thousandths places help us read decimals?",
  "Which was trickier for you — reading a decimal in words, or writing a decimal from words? Why?",
];

export default function ReflectPhase({
  xp, totalStars, unlockedBadges, worldScores, correctAnswers,
  onReset, playSound, speak, unlockBadge
}) {
  const [selectedPrompt, setSelectedPrompt] = useState(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const worldChampionBadges = unlockedBadges.filter(b => b.startsWith('decimal_champion_'));
  const perfectWorldsCount = worldChampionBadges.length;

  useEffect(() => {
    speak("Wonderful work today! Let's look back at everything you've learned about decimal place value.");
  }, [speak]);

  const worldsCompleted = worldScores.filter(w => w && w.stars > 0).length;

  return (
    <div className="main-card" style={{ alignItems: 'center', textAlign: 'center', minHeight: '600px' }}>
      <div className="card-header-badge"><span>📋</span> Reflect &amp; Celebrate</div>
      <h2 style={{ fontSize: '26px', fontWeight: '900', marginBottom: '4px' }}>Great Job, Decimal Champion!</h2>
      <p style={{ color: 'var(--text-muted-lavender)', fontSize: '14px', marginBottom: '20px' }}>
        Here's everything you've learned about decimal place value up to 3 decimal places.
      </p>

      <Mascot mood="happy" bubble="I'm so proud of how far you've come! Let's look back together. 🌟" />

      <div style={{ display: 'flex', gap: '10px', width: '100%', maxWidth: '520px', marginBottom: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <div style={{ flex: '1 1 100px', backgroundColor: 'rgba(14, 7, 36, 0.4)', borderRadius: '14px', padding: '14px' }}>
          <div style={{ fontSize: '24px', fontWeight: '900', color: 'var(--accent-gold)' }}>{xp}</div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted-lavender)', fontWeight: '700' }}>Total XP</div>
        </div>
        <div style={{ flex: '1 1 100px', backgroundColor: 'rgba(14, 7, 36, 0.4)', borderRadius: '14px', padding: '14px' }}>
          <div style={{ fontSize: '24px', fontWeight: '900', color: 'var(--accent-gold)' }}>⭐ {totalStars}</div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted-lavender)', fontWeight: '700' }}>Stars Earned</div>
        </div>
        <div style={{ flex: '1 1 100px', backgroundColor: 'rgba(14, 7, 36, 0.4)', borderRadius: '14px', padding: '14px' }}>
          <div style={{ fontSize: '24px', fontWeight: '900', color: 'var(--accent-gold)' }}>{worldsCompleted}/{WORLDS.length}</div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted-lavender)', fontWeight: '700' }}>Worlds Done</div>
        </div>
        <div style={{ flex: '1 1 100px', backgroundColor: 'rgba(14, 7, 36, 0.4)', borderRadius: '14px', padding: '14px' }}>
          <div style={{ fontSize: '24px', fontWeight: '900', color: 'var(--accent-gold)' }}>{correctAnswers}</div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted-lavender)', fontWeight: '700' }}>Correct Answers</div>
        </div>
      </div>

      <div className="results-badge-showcase" style={{ width: '100%', maxWidth: '520px', marginBottom: '20px' }}>
        <div className="badges-panel-title">🎖️ Your Badges</div>
        <div className="badges-grid">
          {ALL_BADGES.map((badge) => {
            const unlocked = unlockedBadges.includes(badge.id);
            return (
              <div key={badge.id} className="badge-chip" style={{ opacity: unlocked ? 1 : 0.35 }}>
                <span style={{ fontSize: '22px' }}>{badge.emoji}</span>
                <span style={{ fontSize: '11px', fontWeight: '700' }}>{badge.name}</span>
              </div>
            );
          })}
          {perfectWorldsCount > 0 && (
            <div className="badge-chip">
              <span style={{ fontSize: '22px' }}>💯</span>
              <span style={{ fontSize: '11px', fontWeight: '700' }}>{perfectWorldsCount} Perfect World{perfectWorldsCount > 1 ? 's' : ''}!</span>
            </div>
          )}
        </div>
      </div>

      <div style={{ width: '100%', maxWidth: '520px', textAlign: 'left', marginBottom: '24px' }}>
        <div style={{ fontSize: '12px', fontWeight: '800', color: 'var(--accent-gold)', letterSpacing: '1px', marginBottom: '10px' }}>
          THINK ABOUT IT
        </div>
        {REFLECTION_PROMPTS.map((prompt, idx) => (
          <div
            key={idx}
            onClick={() => { setSelectedPrompt(idx); speak(prompt); playSound('explore'); }}
            style={{
              backgroundColor: selectedPrompt === idx ? 'rgba(255, 190, 26, 0.12)' : 'var(--surface-card-nested)',
              border: `1px solid ${selectedPrompt === idx ? 'var(--accent-gold)' : 'rgba(255,255,255,0.08)'}`,
              borderRadius: '12px', padding: '12px 16px', marginBottom: '8px', cursor: 'pointer',
              fontSize: '13px', lineHeight: '1.5', color: 'var(--text-primary)'
            }}
          >
            💭 {prompt}
          </div>
        ))}
      </div>

      {!showResetConfirm ? (
        <button className="btn-nav-outline" onClick={() => setShowResetConfirm(true)}>
          🔄 Start a New Session
        </button>
      ) : (
        <div style={{ display: 'flex', gap: '10px' }}>
          <span style={{ fontSize: '13px', color: 'var(--text-muted-lavender)', alignSelf: 'center' }}>Reset all progress?</span>
          <button className="btn-gold" onClick={onReset}>Yes, Restart</button>
          <button className="btn-nav-outline" onClick={() => setShowResetConfirm(false)}>Cancel</button>
        </div>
      )}
    </div>
  );
}
