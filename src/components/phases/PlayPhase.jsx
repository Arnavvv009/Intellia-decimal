import React, { useState, useEffect, useMemo } from 'react';
import Mascot from '../shared/Mascot';
import { questionBank } from '../../data/questionBank';
import { DECIMAL_PLACE_ORDER, DECIMAL_PLACE_SHORT, formatDecimal } from '../../data/decimalData';

export const WORLDS = [
  { id: 0, name: 'Decimal Place Value Port', emoji: '⚓', color: '#ef4444', difficulty: 'Foundation' },
  { id: 1, name: 'Reading Decimals River', emoji: '🌊', color: '#4A90D9', difficulty: 'Foundation' },
  { id: 2, name: 'Writing Decimals Woods', emoji: '🌲', color: '#34D399', difficulty: 'Foundation' },
  { id: 3, name: 'Expanded Form Factory', emoji: '🏭', color: '#A78BFA', difficulty: 'Growing' },
  { id: 4, name: 'Compare Decimals Canyon', emoji: '🏜️', color: '#FF8A50', difficulty: 'Growing' },
  { id: 5, name: 'Decimal Line Nook', emoji: '📏', color: '#22c55e', difficulty: 'Growing' },
  { id: 6, name: 'Digit Detective Den', emoji: '🔍', color: '#f59e0b', difficulty: 'Challenge' },
  { id: 7, name: 'Fraction Bay', emoji: '🍰', color: '#06b6d4', difficulty: 'Challenge' },
  { id: 8, name: 'Real-World Decimals Safari', emoji: '📐', color: '#eab308', difficulty: 'Challenge' },
  { id: 9, name: 'Mystery Decimal Palace', emoji: '🏰', color: '#ec4899', difficulty: 'Master' },
];

const QUESTIONS_PER_SESSION = 5;
const MAX_LIVES = 3;

function DecimalVisual({ question }) {
  if (!question) return null;
  const { visual, targetValue, targetValue2, highlightPlace, startValue, step } = question;

  if (visual === 'decimal_compare') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontFamily: 'var(--font-display)' }}>
        <div style={{ fontSize: '18px', fontWeight: '900', color: '#4A90D9' }}>{formatDecimal(targetValue)}</div>
        <div style={{ fontSize: '22px', color: 'var(--accent-gold)' }}>⚖️</div>
        <div style={{ fontSize: '18px', fontWeight: '900', color: '#ffbe1a' }}>{formatDecimal(targetValue2)}</div>
      </div>
    );
  }

  if (visual === 'decimal_number_line') {
    return (
      <div style={{ width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: '11px', color: 'var(--text-muted-lavender)', marginBottom: '6px' }}>Start: {formatDecimal(startValue)} · Step: {formatDecimal(step)}</div>
        <div style={{ position: 'relative', width: '100%', height: '6px', background: 'rgba(255,255,255,0.15)', borderRadius: '4px' }}>
          <div style={{ position: 'absolute', left: '5%', top: '-4px', width: '14px', height: '14px', borderRadius: '50%', background: '#4A90D9' }} />
          <div style={{ position: 'absolute', right: '5%', top: '-4px', width: '14px', height: '14px', borderRadius: '50%', background: '#ffbe1a' }} />
        </div>
        <div style={{ fontSize: '26px', fontWeight: '900', color: 'var(--accent-gold)', marginTop: '14px' }}>?</div>
      </div>
    );
  }

  if (visual === 'decimal_place_value_chart') {
    return (
      <div style={{ display: 'flex', gap: '4px' }}>
        {DECIMAL_PLACE_ORDER.map(p => {
          const isHighlighted = highlightPlace === p;
          return (
            <div key={p} style={{
              width: '32px', height: '48px', borderRadius: '8px',
              background: isHighlighted ? 'var(--accent-gold)' : 'var(--surface-pill-darkest)',
              border: `2px solid ${isHighlighted ? 'var(--accent-gold)' : 'rgba(255,255,255,0.1)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '9px', fontWeight: '800',
              color: isHighlighted ? '#1b103c' : 'var(--text-muted-lavender)'
            }}>
              {DECIMAL_PLACE_SHORT[p]}
            </div>
          );
        })}
      </div>
    );
  }

  if (visual === 'decimal_expanded_form') return <div style={{ fontSize: '30px' }}>➕🔢➕</div>;
  if (visual === 'decimal_word_card') return <div style={{ fontSize: '30px' }}>💬🔢</div>;
  if (visual === 'decimal_fraction') return <div style={{ fontSize: '30px' }}>🍰➗</div>;
  if (visual === 'decimal_real_world') return <div style={{ fontSize: '30px' }}>📐📏</div>;

  return <div style={{ fontSize: '28px', fontWeight: '900', color: 'var(--accent-gold)' }}>{formatDecimal(targetValue)}</div>;
}

export default function PlayPhase({
  onNext, playSound, speak,
  xp, setXp, totalStars, setTotalStars,
  streak, setStreak, maxStreak, setMaxStreak,
  worldScores, setWorldScores,
  unlockedBadges, unlockBadge,
  usedQuestionIds, setUsedQuestionIds,
  onResetWorlds, setCorrectAnswers
}) {
  const [activeWorldIdx, setActiveWorldIdx] = useState(null);
  const [sessionQuestions, setSessionQuestions] = useState([]);
  const [qIdx, setQIdx] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionOver, setSessionOver] = useState(false);

  const questionsByWorld = useMemo(() => {
    const grouped = {};
    questionBank.forEach(q => {
      if (!grouped[q.world]) grouped[q.world] = [];
      grouped[q.world].push(q);
    });
    return grouped;
  }, []);

  const startWorld = (worldIdx) => {
    const allQs = questionsByWorld[worldIdx] || [];
    const usedIds = usedQuestionIds[worldIdx] || [];
    let unused = allQs.filter(q => !usedIds.includes(q.id));
    if (unused.length < QUESTIONS_PER_SESSION) unused = allQs;
    const shuffled = [...unused].sort(() => Math.random() - 0.5).slice(0, QUESTIONS_PER_SESSION);

    setActiveWorldIdx(worldIdx);
    setSessionQuestions(shuffled);
    setQIdx(0);
    setLives(MAX_LIVES);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setShowHint(false);
    setHintLevel(0);
    setSessionCorrect(0);
    setSessionOver(false);
    playSound('explore');
  };

  const currentQuestion = sessionQuestions[qIdx];

  const speakRef = React.useRef(speak);
  useEffect(() => {
    speakRef.current = speak;
  }, [speak]);

  useEffect(() => {
    if (currentQuestion && !sessionOver) {
      speakRef.current(currentQuestion.questionText);
    }
  }, [currentQuestion, sessionOver]);

  const handleAnswer = (option) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(option);
    const correct = option === currentQuestion.correctAnswer;
    setIsCorrect(correct);

    if (correct) {
      playSound('correct');
      speak("Correct!");
      const bonus = hintLevel === 0 ? 20 : hintLevel === 1 ? 12 : 8;
      setXp(prev => prev + bonus);
      setSessionCorrect(prev => prev + 1);
      setCorrectAnswers(prev => prev + 1);
      setStreak(prev => {
        const next = prev + 1;
        setMaxStreak(m => Math.max(m, next));
        return next;
      });
    } else {
      playSound('wrong');
      speak("Not quite!");
      setStreak(0);
      setLives(prev => Math.max(0, prev - 1));
    }

    setUsedQuestionIds(prev => {
      const next = { ...prev };
      next[activeWorldIdx] = [...(next[activeWorldIdx] || []), currentQuestion.id];
      return next;
    });
  };

  const handleHint = () => {
    if (hintLevel >= 2) { setShowHint(prev => !prev); return; }
    setHintLevel(prev => prev + 1);
    setShowHint(true);
    playSound('explore');
  };

  const handleNextQuestion = () => {
    const outOfLives = lives <= 0 && !isCorrect;
    if (qIdx < sessionQuestions.length - 1 && !outOfLives) {
      setQIdx(prev => prev + 1);
      setSelectedAnswer(null);
      setIsCorrect(null);
      setShowHint(false);
      setHintLevel(0);
    } else {
      finishSession();
    }
  };

  const finishSession = () => {
    setSessionOver(true);
    const stars = sessionCorrect >= 5 ? 3 : sessionCorrect >= 4 ? 2 : sessionCorrect >= 3 ? 1 : 0;

    setWorldScores(prev => {
      const next = [...prev];
      const prevStars = next[activeWorldIdx]?.stars || 0;
      if (stars > prevStars) setTotalStars(t => t - prevStars + stars);
      next[activeWorldIdx] = { stars: Math.max(stars, prevStars), correct: sessionCorrect };
      return next;
    });

    if (stars === 3) {
      playSound('badge');
      unlockBadge('decimal_champion_' + activeWorldIdx);
    }

    const completedCount = worldScores.filter(w => w && w.stars > 0).length + (worldScores[activeWorldIdx] ? 0 : 1);
    if (completedCount >= WORLDS.length) unlockBadge('century_scholar');
  };

  const backToWorlds = () => {
    setActiveWorldIdx(null);
    setSessionQuestions([]);
  };

  const anyWorldCompleted = worldScores.some(w => w && w.stars > 0);

  // ================= WORLD SELECT SCREEN =================
  if (activeWorldIdx === null) {
    return (
      <div className="main-card" style={{ minHeight: '560px' }}>
        <div className="card-header-badge"><span>🎮</span> Choose Your World</div>
        <h2 style={{ fontSize: '24px', fontWeight: '900', marginBottom: '4px' }}>Play &amp; Practice</h2>
        <p style={{ color: 'var(--text-muted-lavender)', fontSize: '13px', marginBottom: '16px' }}>
          ⭐ {totalStars} / {WORLDS.length * 3} stars earned
        </p>

        <div className="world-select-list">
          {WORLDS.map((world) => {
            const score = worldScores[world.id];
            const stars = score?.stars || 0;
            return (
              <div key={world.id} className="world-card">
                <div className="world-card-left">
                  <div className="world-dot-icon" style={{ backgroundColor: world.color + '33', color: world.color, fontSize: '16px' }}>
                    {world.emoji}
                  </div>
                  <div className="world-info">
                    <span className="world-name">{world.name}</span>
                    <span className="world-difficulty">{world.difficulty} · 5 Qs</span>
                  </div>
                </div>
                <div className="world-card-right">
                  <div className="world-stars">
                    {[1, 2, 3].map(i => <span key={i}>{i <= stars ? '⭐' : '☆'}</span>)}
                  </div>
                  <button className="btn-play-world" onClick={() => startWorld(world.id)}>
                    {stars > 0 ? 'Replay' : 'Play'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <Mascot mood="happy" bubble="Pick any world — you can replay them as many times as you like!" />

        <button className="btn-gold" onClick={onNext} disabled={!anyWorldCompleted} style={{ marginTop: '16px', alignSelf: 'center' }}>
          {anyWorldCompleted ? "See My Reflection ➔" : "Complete a World First!"}
        </button>
      </div>
    );
  }

  const world = WORLDS[activeWorldIdx];

  if (sessionOver) {
    const stars = worldScores[activeWorldIdx]?.stars || 0;
    return (
      <div className="main-card" style={{ alignItems: 'center', textAlign: 'center', minHeight: '480px' }}>
        <h2 style={{ fontSize: '26px', fontWeight: '900', marginBottom: '8px' }}>
          {stars === 3 ? '🏆 Perfect!' : stars > 0 ? '🎉 Well Done!' : '💪 Keep Practicing!'}
        </h2>
        <p style={{ color: 'var(--text-muted-lavender)', marginBottom: '16px' }}>{world.name}</p>

        <div style={{ fontSize: '40px', marginBottom: '16px' }}>
          {[1, 2, 3].map(i => <span key={i}>{i <= stars ? '⭐' : '☆'}</span>)}
        </div>

        <p style={{ fontSize: '15px', fontWeight: '700', marginBottom: '24px' }}>
          You got {sessionCorrect} out of {sessionQuestions.length} correct!
        </p>

        <Mascot mood={stars > 0 ? 'happy' : 'thinking'} bubble={stars === 3 ? "Incredible! You're a Decimal Master!" : "Every attempt makes you stronger — try again anytime!"} />

        <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
          <button className="btn-nav-outline" onClick={backToWorlds}>← Back to Worlds</button>
          <button className="btn-gold" onClick={() => startWorld(activeWorldIdx)}>Try Again 🔁</button>
        </div>
      </div>
    );
  }

  const pct = Math.round(((qIdx + 1) / sessionQuestions.length) * 100);

  return (
    <div className="main-card" style={{ minHeight: '560px' }}>
      <div className="quiz-header">
        <div className="world-pill-badge">
          <span className="world-badge-dot" style={{ backgroundColor: world.color }} />
          {world.name}
        </div>

        <div className="stats-hud">
          <div className="hud-item hud-item--xp">✨ {xp} XP</div>
          <div className="hud-item hud-item--lives">{'❤️'.repeat(lives)}{'🖤'.repeat(MAX_LIVES - lives)}</div>
          {streak > 1 && <div className="hud-item hud-item--streak">🔥 {streak}</div>}
        </div>

        <div className="progress-row">
          <span>Question {qIdx + 1} of {sessionQuestions.length}</span>
          <span>{pct}%</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="quiz-question-box">
        <p className="quiz-question-text">{currentQuestion.questionText}</p>

        <div className="quiz-visual-area">
          <DecimalVisual question={currentQuestion} />
        </div>

        <div className="answer-grid">
          {currentQuestion.options.map((option, i) => {
            let btnClass = 'answer-btn';
            if (selectedAnswer !== null) {
              if (option === currentQuestion.correctAnswer) btnClass += ' answer-btn--correct';
              else if (option === selectedAnswer) btnClass += ' answer-btn--incorrect';
            }
            return (
              <button key={i} className={btnClass} onClick={() => handleAnswer(option)} disabled={selectedAnswer !== null}>
                {option}
              </button>
            );
          })}
        </div>

        <div className="quiz-actions">
          <button className="btn-hint" onClick={handleHint} disabled={selectedAnswer !== null}>
            💡 {hintLevel === 0 ? 'Get a Hint' : hintLevel === 1 ? 'Another Hint' : 'Toggle Hint'}
          </button>
          {selectedAnswer !== null && (
            <button className="btn-nav-outline" onClick={handleNextQuestion} style={{ padding: '8px 18px', fontSize: '13px' }}>
              {qIdx < sessionQuestions.length - 1 && lives > 0 ? 'Next Question ➔' : 'See Results ➔'}
            </button>
          )}
        </div>

        {showHint && (
          <div className="hint-drawer">
            <span className="hint-drawer-icon">💡</span>
            <span className="hint-drawer-text">{hintLevel >= 2 ? currentQuestion.hint2 : currentQuestion.hint1}</span>
          </div>
        )}

        {selectedAnswer !== null && (
          <div className="explanation-panel" style={{
            backgroundColor: isCorrect ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)',
            borderColor: isCorrect ? 'var(--accent-success-green)' : 'var(--accent-alert-coral)'
          }}>
            <div className="explanation-heading" style={{
              color: isCorrect ? 'var(--accent-success-green)' : 'var(--accent-alert-coral)'
            }}>
              {isCorrect ? '✅ Correct!' : '❌ Not Quite!'}
            </div>
            <div className="explanation-text">{currentQuestion.explanation}</div>
          </div>
        )}

        <div style={{ marginTop: '16px' }}>
          {selectedAnswer !== null ? (
            <Mascot
              mood={isCorrect ? 'happy' : 'thinking'}
              bubble={isCorrect ? 'Correct! You got it!' : "Not quite! Don't worry, let's learn why."}
            />
          ) : showHint ? (
            <Mascot
              mood="thinking"
              bubble="Let's use the hint below to solve it!"
            />
          ) : (
            <Mascot
              mood="curious"
              bubble="Read the question carefully and choose the best option!"
            />
          )}
        </div>

        {lives <= 0 && selectedAnswer !== null && !isCorrect && (
          <button className="btn-gold" onClick={finishSession} style={{ marginTop: '10px' }}>
            Out of Hearts — See Results ➔
          </button>
        )}
      </div>
    </div>
  );
}
