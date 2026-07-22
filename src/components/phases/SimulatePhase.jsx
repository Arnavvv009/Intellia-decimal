import React, { useState, useEffect } from 'react';
import Mascot from '../shared/Mascot';
import DecimalRotator from '../shared/DecimalRotator';
import {
  DECIMAL_BLOCKS, DECIMAL_BLOCK_KEYS, SAMPLE_DECIMALS, DECIMAL_PLACE_ORDER, DECIMAL_PLACE_SHORT,
  digitsOfDecimal, decimalToWordsPoint, formatDecimal, compareDecimals, capitalize
} from '../../data/decimalData';

const COUNTER_DECIMALS = SAMPLE_DECIMALS; // 3.400 / 4.235 / 6.090 / 8.706

const COMPARE_PAIRS = [
  { a: 4.235, b: 4.253 },
  { a: 6.09, b: 6.9 },
  { a: 8.706, b: 8.706 },
  { a: 3.4, b: 3.399 },
];

export default function SimulatePhase({ onNext, playSound, speak }) {
  const [station, setStation] = useState(0);
  const [completedStations, setCompletedStations] = useState([false, false, false, false]);

  useEffect(() => {
    if (station === 0) {
      speak("Welcome to the Decimal Builder! Drag the place value blocks to spin them, and toggle highlights to see their value and grouping.");
    } else if (station === 1) {
      speak("In the Decimal Place Value Counter, let's count the digits. Tap on the block or use the number pad to fill in the grid.");
    } else if (station === 2) {
      speak("Let's match decimals with their number words. Match the cards on the left with the correct words on the right.");
    } else if (station === 3) {
      speak("Welcome to the Compare and Order Sandbox! Tell me which sign is correct, then click watch it to see them on the number line!");
    }
  }, [station, speak]);

  const markStationCompleted = (idx) => {
    setCompletedStations(prev => {
      const updated = [...prev];
      updated[idx] = true;
      return updated;
    });
  };

  // -------------------------------------------------------------
  // STATION A: Decimal Builder
  // -------------------------------------------------------------
  const [activeBlock, setActiveBlock] = useState('thousandths');
  const [highlightMode, setHighlightMode] = useState(null);
  const [explorerTracks, setExplorerTracks] = useState(() => {
    const init = {};
    DECIMAL_BLOCK_KEYS.forEach(k => { init[k] = new Set(); });
    return init;
  });

  const handleHighlightToggle = (mode) => {
    setHighlightMode(prev => (prev === mode ? null : mode));
    playSound('explore');
    setExplorerTracks(prev => {
      const updated = { ...prev };
      const currentSet = new Set(updated[activeBlock]);
      currentSet.add(mode);
      updated[activeBlock] = currentSet;
      const allExplored = DECIMAL_BLOCK_KEYS.every(k => updated[k].has('value') && updated[k].has('grouping'));
      if (allExplored) markStationCompleted(0);
      return updated;
    });
  };

  // -------------------------------------------------------------
  // STATION B: Decimal Place Value Counter
  // -------------------------------------------------------------
  const [counterDecimalId, setCounterDecimalId] = useState(COUNTER_DECIMALS[0].id);
  const counterDecimalObj = COUNTER_DECIMALS.find(d => d.id === counterDecimalId);
  const [tallyPlace, setTallyPlace] = useState('ones');
  const [tallyAnswers, setTallyAnswers] = useState(() => {
    const init = {};
    COUNTER_DECIMALS.forEach(d => { init[d.id] = { ones: '', tenths: '', hundredths: '', thousandths: '' }; });
    return init;
  });
  const [activeCell, setActiveCell] = useState({ decimalId: COUNTER_DECIMALS[0].id, place: 'ones' });

  const handleTallyClick = () => {
    playSound('explore');
    setTallyAnswers(ans => {
      const nextAns = { ...ans };
      const row = { ...nextAns[counterDecimalId] };
      const currentVal = row[tallyPlace];
      const currentNum = currentVal === '' ? 0 : parseInt(currentVal, 10);
      row[tallyPlace] = currentNum + 1;
      nextAns[counterDecimalId] = row;
      checkStationBCompletion(nextAns);
      return nextAns;
    });
  };

  const handleNumPadInput = (num) => {
    setTallyAnswers(prev => {
      const nextAns = { ...prev };
      const row = { ...nextAns[activeCell.decimalId] };
      const currentVal = row[activeCell.place].toString();

      if (num === 'C') {
        row[activeCell.place] = '';
      } else if (num === '✓') {
        const decimal = COUNTER_DECIMALS.find(d => d.id === activeCell.decimalId);
        const correctVal = digitsOfDecimal(decimal.value)[activeCell.place];
        const enteredVal = parseInt(row[activeCell.place], 10);
        playSound(enteredVal === correctVal ? 'correct' : 'wrong');
      } else {
        const nextVal = currentVal + num;
        if (parseInt(nextVal, 10) <= 99) row[activeCell.place] = parseInt(nextVal, 10);
      }
      nextAns[activeCell.decimalId] = row;
      checkStationBCompletion(nextAns);
      return nextAns;
    });
  };

  const checkStationBCompletion = (answersObj) => {
    const isComplete = COUNTER_DECIMALS.every(d => {
      const row = answersObj[d.id];
      const correct = digitsOfDecimal(d.value);
      return DECIMAL_PLACE_ORDER.every(p => parseInt(row[p], 10) === correct[p]);
    });
    if (isComplete) markStationCompleted(1);
  };

  const handleResetStationB = () => {
    playSound('explore');
    setTallyAnswers(() => {
      const init = {};
      COUNTER_DECIMALS.forEach(d => { init[d.id] = { ones: '', tenths: '', hundredths: '', thousandths: '' }; });
      return init;
    });
    setCounterDecimalId(COUNTER_DECIMALS[0].id);
    setTallyPlace('ones');
    setActiveCell({ decimalId: COUNTER_DECIMALS[0].id, place: 'ones' });
  };

  // -------------------------------------------------------------
  // STATION C: Decimal <-> Words Match
  // -------------------------------------------------------------
  const [selectedDecimal, setSelectedDecimal] = useState(null);
  const [selectedWords, setSelectedWords] = useState(null);
  const [matches, setMatches] = useState({});

  const leftDecimals = COUNTER_DECIMALS.map(d => ({ text: formatDecimal(d.value), id: d.id }));
  const [rightWords] = useState(() => {
    const arr = COUNTER_DECIMALS.map(d => ({ text: capitalize(decimalToWordsPoint(d.value)), id: d.id }));
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  });

  const handleMatchClick = (side, idx) => {
    if (side === 'left') {
      if (Object.keys(matches).includes(idx.toString())) return;
      setSelectedDecimal(idx);
      if (selectedWords !== null) verifyMatch(idx, selectedWords);
    } else {
      if (Object.values(matches).includes(idx)) return;
      setSelectedWords(idx);
      if (selectedDecimal !== null) verifyMatch(selectedDecimal, idx);
    }
  };

  const verifyMatch = (leftIdx, rightIdx) => {
    const decimal = leftDecimals[leftIdx];
    const words = rightWords[rightIdx];
    if (decimal.id === words.id) {
      playSound('correct');
      setMatches(prev => {
        const nextMatches = { ...prev, [leftIdx]: rightIdx };
        if (Object.keys(nextMatches).length === leftDecimals.length) markStationCompleted(2);
        return nextMatches;
      });
    } else {
      playSound('wrong');
    }
    setSelectedDecimal(null);
    setSelectedWords(null);
  };

  // -------------------------------------------------------------
  // STATION D: Compare & Order Sandbox
  // -------------------------------------------------------------
  const [compareToggles, setCompareToggles] = useState(COMPARE_PAIRS.map(() => null));
  const [compareDemo, setCompareDemo] = useState(null);
  const [demoTrigger, setDemoTrigger] = useState(0);

  const handleCompareToggle = (idx) => {
    setCompareToggles(prev => {
      const next = [...prev];
      const order = [null, '>', '<', '='];
      const currentIdx = order.indexOf(next[idx]);
      next[idx] = order[(currentIdx + 1) % order.length];
      const correctSign = compareDecimals(COMPARE_PAIRS[idx].a, COMPARE_PAIRS[idx].b);
      if (next[idx] === correctSign) playSound('explore');
      else if (next[idx] !== null) playSound('wrong');
      checkStationDCompletion(next);
      return next;
    });
  };

  const checkStationDCompletion = (togglesArr) => {
    const isComplete = togglesArr.every((sign, idx) => sign === compareDecimals(COMPARE_PAIRS[idx].a, COMPARE_PAIRS[idx].b));
    if (isComplete) markStationCompleted(3);
  };

  const handleResetStationD = () => {
    playSound('explore');
    setCompareToggles(COMPARE_PAIRS.map(() => null));
    setCompareDemo(null);
  };

  const triggerWatchIt = (idx) => {
    setCompareDemo(idx);
    setDemoTrigger(prev => prev + 1);
    playSound('shapeReveal');
    const { a, b } = COMPARE_PAIRS[idx];
    speak(`${formatDecimal(a)} ${compareDecimals(a, b)} ${formatDecimal(b)}. Watch them line up on the number line!`);
  };

  const renderNumberLineDemo = () => {
    if (compareDemo === null) return null;
    const { a, b } = COMPARE_PAIRS[compareDemo];
    const maxVal = 10;
    const posA = 10 + (a / maxVal) * 80;
    const posB = 10 + (b / maxVal) * 80;
    return (
      <div key={demoTrigger} style={{ position: 'relative', width: '100%', height: '70px' }}>
        <div style={{ position: 'absolute', top: '34px', left: 0, right: 0, height: '4px', background: 'rgba(255,255,255,0.2)', borderRadius: '4px' }} />
        <div style={{ position: 'absolute', top: '14px', left: `${posA}%`, transform: 'translateX(-50%)', animation: 'bounceIn 0.6s ease forwards' }}>
          <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#4A90D9', margin: '0 auto' }} />
          <div style={{ fontSize: '11px', fontWeight: '800', color: '#4A90D9', marginTop: '2px', whiteSpace: 'nowrap' }}>{formatDecimal(a)}</div>
        </div>
        <div style={{ position: 'absolute', top: '14px', left: `${posB}%`, transform: 'translateX(-50%)', animation: 'bounceIn 0.9s ease forwards' }}>
          <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#ffbe1a', margin: '0 auto' }} />
          <div style={{ fontSize: '11px', fontWeight: '800', color: '#ffbe1a', marginTop: '2px', whiteSpace: 'nowrap' }}>{formatDecimal(b)}</div>
        </div>
      </div>
    );
  };

  const activeBlockData = DECIMAL_BLOCKS[activeBlock];

  return (
    <div style={{ width: '100%' }}>
      <div className="simulate-header">
        <h2 className="simulate-heading">✏️ Simulate</h2>
        <p className="simulate-sub">Explore and discover — no wrong answers!</p>
      </div>

      <div className="simulate-tabs">
        {[
          { id: 0, label: "Decimal Builder", badge: "A", color: "#a78bfa" },
          { id: 1, label: "Place Value Counter", badge: "B", color: "#34d399" },
          { id: 2, label: "Word Match", badge: "C", color: "#ffbe1a" },
          { id: 3, label: "Compare Sandbox", badge: "D", color: "#ff8a50" }
        ].map((tab) => (
          <div key={tab.id} className={`sim-tab ${station === tab.id ? 'sim-tab--active' : ''}`} onClick={() => setStation(tab.id)}>
            <div className="sim-tab-badge" style={{ backgroundColor: tab.color }}>{tab.badge}</div>
            <span style={{ fontSize: '13px', fontWeight: '700' }}>{tab.label}</span>
            {completedStations[tab.id] && <span style={{ color: 'var(--accent-success-green)' }}>✓</span>}
          </div>
        ))}
      </div>

      <div className="main-card" style={{ minHeight: '520px' }}>

        {/* ================= STATION A: DECIMAL BUILDER ================= */}
        {station === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <h3 className="sim-station-title"><span>🧱</span> Decimal Builder</h3>
            <p className="sim-station-instruction">Drag the block to rotate — look from all sides!</p>

            <div className="shape-selector-row">
              {DECIMAL_BLOCK_KEYS.map((k) => (
                <button
                  key={k}
                  className={`shape-selector-btn ${activeBlock === k ? 'shape-selector-btn--active' : ''}`}
                  onClick={() => { setActiveBlock(k); speak(DECIMAL_BLOCKS[k].name); playSound('explore'); }}
                >
                  {DECIMAL_BLOCKS[k].emoji} {DECIMAL_BLOCKS[k].name}
                </button>
              ))}
            </div>

            <DecimalRotator blockType={activeBlock} highlight={highlightMode} size={180} />

            <div className="highlight-controls">
              <button
                className={`btn-highlight-toggle ${highlightMode === 'value' ? 'btn-highlight-toggle--active' : ''}`}
                onClick={() => handleHighlightToggle('value')}
              >
                Highlight Value ({activeBlockData.value} = {activeBlockData.fraction})
              </button>
              <button
                className={`btn-highlight-toggle ${highlightMode === 'grouping' ? 'btn-highlight-toggle--active' : ''}`}
                onClick={() => handleHighlightToggle('grouping')}
              >
                Highlight Grouping ({activeBlockData.subUnits} thousandths)
              </button>
            </div>

            <div className="property-live-tally">
              <div className="tally-row">
                <span className="tally-item" style={{ color: 'var(--accent-gold)' }}>Value: {activeBlockData.value} ({activeBlockData.fraction})</span>
                <span>|</span>
                <span className="tally-item" style={{ color: 'var(--accent-alert-coral)' }}>Made of: {activeBlockData.subUnits} thousandths</span>
              </div>
              <div className="tally-classification">This {activeBlockData.name} block is worth {activeBlockData.value}.</div>
            </div>

            <Mascot mood="thinking" bubble={`Ten ${activeBlockData.name.toLowerCase()} blocks together make the next bigger place value!`} />
          </div>
        )}

        {/* ================= STATION B: DECIMAL PLACE VALUE COUNTER ================= */}
        {station === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <h3 className="sim-station-title" style={{ marginBottom: 0 }}><span>🎯</span> Decimal Place Value Counter</h3>
              <button className="btn-nav-outline" onClick={handleResetStationB} style={{ padding: '6px 12px', fontSize: '12px' }}>
                🔄 Reset Table
              </button>
            </div>
            <p className="sim-station-instruction">Tap the block to count, or fill in the table cells for each decimal.</p>

            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                <div className="shape-selector-row" style={{ scale: '0.9' }}>
                  {COUNTER_DECIMALS.map((d) => (
                    <button
                      key={d.id}
                      className={`shape-selector-btn ${counterDecimalId === d.id ? 'shape-selector-btn--active' : ''}`}
                      onClick={() => { setCounterDecimalId(d.id); setActiveCell({ decimalId: d.id, place: 'ones' }); speak(formatDecimal(d.value)); }}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
                  {DECIMAL_PLACE_ORDER.map(p => (
                    <button
                      key={p}
                      className={`btn-highlight-toggle ${tallyPlace === p ? 'btn-highlight-toggle--active' : ''}`}
                      onClick={() => setTallyPlace(p)}
                      style={{ padding: '6px 10px', fontSize: '11px' }}
                    >
                      Count {DECIMAL_PLACE_SHORT[p]}
                    </button>
                  ))}
                </div>

                <div style={{ fontSize: '30px', fontWeight: '900', color: 'var(--accent-gold)', margin: '8px 0' }}>
                  {formatDecimal(counterDecimalObj.value)}
                </div>

                <div className="view-3d-stage" style={{ cursor: 'pointer' }} onClick={handleTallyClick}>
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px' }}>
                    {DECIMAL_BLOCKS[tallyPlace]?.emoji || '🔢'}
                  </div>
                </div>

                <div style={{ fontSize: '12px', fontWeight: '800', color: 'var(--accent-gold)' }}>
                  Counted: {tallyAnswers[counterDecimalId]?.[tallyPlace] !== '' ? tallyAnswers[counterDecimalId]?.[tallyPlace] : 0} / {digitsOfDecimal(counterDecimalObj.value)[tallyPlace]}
                </div>
              </div>

              <div style={{ flex: '1', minWidth: '260px', display: 'flex', flexDirection: 'column' }}>
                <div className="table-scroll-container">
                  <table className="property-match-table">
                    <thead>
                      <tr>
                        <th>Decimal</th>
                        {DECIMAL_PLACE_ORDER.map(p => <th key={p}>{DECIMAL_PLACE_SHORT[p]}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {COUNTER_DECIMALS.map((d) => {
                        const correct = digitsOfDecimal(d.value);
                        const cellStyle = (p) => {
                          const val = tallyAnswers[d.id][p];
                          if (val === '') return 'table-input-cell';
                          const isCorrect = val === correct[p];
                          return `table-input-cell ${isCorrect ? 'table-input-cell--correct' : 'table-input-cell--incorrect'} ${activeCell.decimalId === d.id && activeCell.place === p ? 'table-input-cell--active' : ''}`;
                        };
                        return (
                          <tr key={d.id}>
                            <td className="cell-shape-name">{d.label}</td>
                            {DECIMAL_PLACE_ORDER.map(p => (
                              <td key={p}>
                                <div className={cellStyle(p)} onClick={() => { setActiveCell({ decimalId: d.id, place: p }); setCounterDecimalId(d.id); setTallyPlace(p); }}>
                                  {tallyAnswers[d.id][p]}
                                </div>
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="num-pad-overlay">
                  <div className="num-pad-grid">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => (
                      <button key={n} className="num-btn" onClick={() => handleNumPadInput(n.toString())}>{n}</button>
                    ))}
                    <button className="num-btn num-btn--back" onClick={() => handleNumPadInput('C')}>Clear</button>
                    <button className="num-btn num-btn--submit" onClick={() => handleNumPadInput('✓')}>Check</button>
                  </div>
                </div>
              </div>
            </div>

            <Mascot mood="curious" bubble="Need help? Tap the boxes to select, then click the block to count up its place!" />
          </div>
        )}

        {/* ================= STATION C: DECIMAL <-> WORDS MATCH ================= */}
        {station === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <h3 className="sim-station-title"><span>📐</span> Decimal ↔ Words Match</h3>
            <p className="sim-station-instruction">Match each decimal with how we say it in words.</p>

            <div className="unfold-sandbox">
              <div style={{
                width: '100%', height: '100px', backgroundColor: 'var(--surface-pill-darkest)',
                border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '14px', color: 'var(--accent-gold)', fontWeight: '700', gap: '8px'
              }}>
                {selectedDecimal !== null ? (
                  <>
                    <span>🔢 Selected:</span>
                    <span>{leftDecimals[selectedDecimal].text}</span>
                  </>
                ) : (
                  <span>Select a decimal card on the left to start matching!</span>
                )}
              </div>

              <div className="matching-game">
                <div className="match-left">
                  {leftDecimals.map((decimal, i) => {
                    const isMatched = Object.keys(matches).includes(i.toString());
                    const isSelected = selectedDecimal === i;
                    return (
                      <div key={i} className={`match-card ${isSelected ? 'match-card--selected' : ''} ${isMatched ? 'match-card--completed' : ''}`} onClick={() => handleMatchClick('left', i)}>
                        <span>{decimal.text}</span>
                        {isMatched && <span>✓</span>}
                      </div>
                    );
                  })}
                </div>

                <div className="match-right">
                  {rightWords.map((words, i) => {
                    const matchValue = Object.values(matches).indexOf(i);
                    const isMatched = matchValue !== -1;
                    const isSelected = selectedWords === i;
                    return (
                      <div key={i} className={`match-card ${isSelected ? 'match-card--selected' : ''} ${isMatched ? 'match-card--completed' : ''}`} onClick={() => handleMatchClick('right', i)}>
                        <span>{words.text}</span>
                        {isMatched && <span>Matched</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <Mascot mood="thinking" bubble="4.235 is four point two three five! Say each digit after the point one at a time." />
          </div>
        )}

        {/* ================= STATION D: COMPARE & ORDER SANDBOX ================= */}
        {station === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <h3 className="sim-station-title" style={{ marginBottom: 0 }}><span>🔍</span> Compare &amp; Order Sandbox</h3>
              <button className="btn-nav-outline" onClick={handleResetStationD} style={{ padding: '6px 12px', fontSize: '12px' }}>
                🔄 Reset Sandbox
              </button>
            </div>
            <p className="sim-station-instruction">Is it Greater, Less, or Equal? Tap to cycle the sign, then watch it on the number line.</p>

            <div className="physics-sandbox">
              <div className="sandbox-row" style={{ borderBottom: '2px solid rgba(255,255,255,0.1)' }}>
                <th>Pair</th>
                <th>Your Sign</th>
                <th>Watch It</th>
              </div>

              {COMPARE_PAIRS.map((pair, idx) => {
                const sign = compareToggles[idx];
                const correctSign = compareDecimals(pair.a, pair.b);
                const btnClass = () => {
                  if (sign === null) return 'sandbox-toggle-btn';
                  return sign === correctSign ? 'sandbox-toggle-btn sandbox-toggle-btn--yes' : 'sandbox-toggle-btn sandbox-toggle-btn--no';
                };
                return (
                  <div key={idx} className="sandbox-row">
                    <td className="physics-shape-name">{formatDecimal(pair.a)} __ {formatDecimal(pair.b)}</td>
                    <td>
                      <button className={btnClass()} onClick={() => handleCompareToggle(idx)}>
                        {sign === null ? 'Tap to Guess' : sign}
                      </button>
                      {sign === correctSign && (
                        <button className="watch-it-btn" onClick={() => triggerWatchIt(idx)} style={{ marginLeft: '4px', padding: '3px 6px', fontSize: '9px' }}>👀</button>
                      )}
                    </td>
                    <td style={{ fontSize: '11px', color: 'var(--text-muted-lavender)' }}>
                      {sign === correctSign ? 'Correct!' : ''}
                    </td>
                  </div>
                );
              })}

              <div className="physics-stage-viewport">
                <div className="physics-floor" />
                <div style={{ position: 'absolute', top: '10px', left: '10px', fontSize: '10px', color: 'var(--text-muted-lavender)' }}>
                  Number Line Demo: {compareDemo !== null ? `${formatDecimal(COMPARE_PAIRS[compareDemo].a)} vs ${formatDecimal(COMPARE_PAIRS[compareDemo].b)}` : 'Click the Eye 👀 icon to test'}
                </div>
                {renderNumberLineDemo()}
              </div>
            </div>

            <Mascot mood="happy" bubble="Always compare the ones first, then tenths, then hundredths, then thousandths!" />
          </div>
        )}

      </div>

      {/* Navigation Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
        <button className="btn-nav-outline" onClick={() => { if (station > 0) setStation(prev => prev - 1); }} disabled={station === 0}>
          🠔 Previous Station
        </button>

        {station < 3 ? (
          <button className="btn-nav-outline" onClick={() => setStation(prev => prev + 1)}>
            Next Station ➔
          </button>
        ) : (
          <button className="btn-gold" onClick={onNext} style={{ padding: '12px 28px', fontSize: '15px' }}>
            Begin Challenge Game! ➔
          </button>
        )}
      </div>
    </div>
  );
}
