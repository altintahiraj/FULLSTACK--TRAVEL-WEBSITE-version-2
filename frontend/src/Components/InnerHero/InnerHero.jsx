import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './InnerHero.css';

export default function InnerHero({ slides, height = '72vh', minHeight = 560 }) {
  const [current, setCurrent] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();
  const timerRef = useRef(null);
  const progRef = useRef(null);
  const DURATION = 5500;

  const goTo = (idx) => {
    if (isTransitioning || idx === current) return;
    clearInterval(timerRef.current);
    clearInterval(progRef.current);
    setIsTransitioning(true);
    setProgress(0);
    setTimeout(() => { setCurrent(idx); setIsTransitioning(false); }, 700);
  };

  useEffect(() => {
    setProgress(0);
    const step = 50;
    const inc = (step / DURATION) * 100;
    progRef.current = setInterval(() => setProgress(p => Math.min(p + inc, 100)), step);
    timerRef.current = setInterval(() => {
      setCurrent(c => { const n = (c + 1) % slides.length; setIsTransitioning(true); setProgress(0); setTimeout(() => setIsTransitioning(false), 700); return n; });
    }, DURATION);
    return () => { clearInterval(timerRef.current); clearInterval(progRef.current); };
  }, [current, slides.length]);

  const slide = slides[current];

  return (
    <div className="ih-wrap" style={{ '--inner-hero-height': height, '--inner-hero-min-height': `${minHeight}px` }}>
      {slides.map((s, i) => (
        <div key={i} className={`ih-slide ${i === current ? 'active' : ''}`}
          style={{ '--image': `url(${s.image})` }} />
      ))}
      <div className="ih-overlay" />
      <div className="ih-overlay-bottom" />

      <div className={`ih-content ${isTransitioning ? 'ih-exit' : 'ih-enter'}`}>
        {slide.label && (
          <div className="ih-label">
            <span className="ih-label-dot" style={{ background: slide.accent || '#6366f1' }} />
            {slide.label}
          </div>
        )}
        <h1 className="ih-title">{slide.title}</h1>
        {slide.subtitle && <p className="ih-subtitle">{slide.subtitle}</p>}
        {slide.cta && slide.link && (
          <button className="btn-glow btn-glow-primary ih-btn" onClick={() => navigate(slide.link)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            {slide.cta}
          </button>
        )}
      </div>

      {slides.length > 1 && (
        <div className="ih-dots">
          {slides.map((_, i) => (
            <button key={i} className={`ih-dot ${i === current ? 'active' : ''}`}
              onClick={() => goTo(i)}>
              {i === current && (
                <svg viewBox="0 0 36 36" className="ih-dot-ring">
                  <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="2"/>
                  <circle cx="18" cy="18" r="14" fill="none" stroke="white" strokeWidth="2.5"
                    strokeDasharray={`${2*Math.PI*14}`}
                    strokeDashoffset={`${2*Math.PI*14*(1-progress/100)}`}
                    strokeLinecap="round" transform="rotate(-90 18 18)"/>
                </svg>
              )}
            </button>
          ))}
        </div>
      )}

      {slides.length > 1 && (
        <div className="ih-strip">
          {slides.map((s, i) => (
            <button key={i} className={`ih-strip-item ${i === current ? 'active' : ''}`}
              onClick={() => goTo(i)} style={{ '--image': `url(${s.image})` }}>
              <div className="ih-strip-mask" />
              <span className="ih-strip-name">{s.label?.split('·')[1]?.trim() || s.label}</span>
              {i === current && <div className="ih-strip-prog" style={{ width: `${progress}%`, background: slide.accent || '#6366f1' }} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
