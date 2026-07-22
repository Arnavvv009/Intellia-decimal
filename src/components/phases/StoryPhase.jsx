import React, { useState, useEffect } from 'react';
import Mascot from '../shared/Mascot';

const Slide1Illustration = () => (
  <img src="/assets/ChatGPT Image Jul 22, 2026, 10_51_55 PM.png" alt="Dot the Robot exploring Decimal District's place value towers" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
);
const Slide2Illustration = () => (
  <img src="/assets/ChatGPT Image Jul 22, 2026, 10_52_05 PM.png" alt="Dot explaining the Decimal Place Value Chart" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
);
const Slide3Illustration = () => (
  <img src="/assets/ChatGPT Image Jul 22, 2026, 10_52_12 PM.png" alt="Dot writing a decimal in words and expanded form" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
);
const Slide4Illustration = () => (
  <img src="/assets/ChatGPT Image Jul 22, 2026, 10_52_19 PM.png" alt="Dot comparing decimals on a number line" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
);

const slidesData = [
  {
    title: "Dot's Decimal District",
    body: "Dot the Robot lives in Decimal District, where every building shrinks as you cross the decimal point! Let's find out how digits after the point build tiny values together.",
    fact: '4 Place Values to Discover!',
    nudge: "Let's visit each tower and see what it's worth!",
    Illustration: Slide1Illustration
  },
  {
    title: 'The Decimal Place Value Chart',
    body: '4.235 has 4 ones, 2 tenths, 3 hundredths, and 5 thousandths. Just like whole numbers, each digit\u2019s position tells us its value \u2014 that\u2019s why we say four point two three five!',
    fact: 'Decimal place value: Ones . Tenths . Hundredths . Thousandths',
    nudge: 'The decimal point separates whole numbers from parts of a whole — just like it does with money!',
    Illustration: Slide2Illustration
  },
  {
    title: 'Writing Decimals in Words',
    body: '6.090 is written in words as six point zero nine, or six and nine hundredths. We can also break it into expanded form: 6 + 0.09.',
    fact: 'Numeral, Words, and Expanded Form all match!',
    nudge: 'Say it, write it, and expand it — three ways to know one decimal!',
    Illustration: Slide3Illustration
  },
  {
    title: 'Comparing Decimals',
    body: 'To compare 4.235 and 4.253, the ones and tenths match, so we look at the hundredths. 4.253 has more hundredths, so 4.235 is less than 4.253!',
    fact: 'Compare place by place, starting from the left!',
    nudge: "Now you know how to read, write, and compare decimals — let's go practice!",
    Illustration: Slide4Illustration
  }
];

export default function StoryPhase({ onNext, speak }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const currentSlide = slidesData[slideIdx];

  useEffect(() => {
    speak(currentSlide.body);
  }, [slideIdx, speak]);

  const handleNext = () => {
    if (slideIdx < slidesData.length - 1) setSlideIdx(prev => prev + 1);
    else onNext();
  };
  const handlePrev = () => { if (slideIdx > 0) setSlideIdx(prev => prev - 1); };

  const pct = Math.round(((slideIdx + 1) / slidesData.length) * 100);
  const CurrentIllustration = currentSlide.Illustration;

  return (
    <div style={{ width: '100%' }}>
      <div className="story-header">
        <span>Slide {slideIdx + 1} of 4</span>
        <div className="story-dots">
          {slidesData.map((_, idx) => (
            <div key={idx} className={`story-dot ${idx === slideIdx ? 'story-dot--active' : ''}`} />
          ))}
        </div>
        <span>{pct}%</span>
      </div>

      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <div className="main-card" style={{ paddingBottom: '32px' }}>
        <div className="story-img-bleed">
          <CurrentIllustration />
        </div>

        <div className="story-content-section">
          <h2 className="story-title">{currentSlide.title}</h2>
          <p className="story-body">{currentSlide.body}</p>

          <div className="hint-fact-pill" style={{ alignSelf: 'flex-start' }}>
            ✨ {currentSlide.fact} ✨
          </div>

          <Mascot mood="idle" bubble={currentSlide.nudge} />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
        <button className="btn-nav-outline" onClick={handlePrev} disabled={slideIdx === 0} style={{ opacity: slideIdx === 0 ? 0.5 : 1 }}>
          ← Previous
        </button>
        <button className="btn-nav-outline" onClick={handleNext}>
          {slideIdx < slidesData.length - 1 ? "Next ➔" : "Go to Practice ➔"}
        </button>
      </div>
    </div>
  );
}
