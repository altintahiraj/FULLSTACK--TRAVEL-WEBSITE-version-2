import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { HERO_SLIDES } from './heroSlides.js';
import './HeroSection.css';

const SLIDES = HERO_SLIDES;
const DURATION = 7000;

export default function HeroSection() {
  const { t } = useTranslation();
  const [current, setCurrent] = useState(0);
  const [prev, setPrev] = useState(null);
  const [direction, setDirection] = useState('next');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();
  const timerRef = useRef(null);
  const progressRef = useRef(null);

  const goTo = (idx, dir = 'next') => {
    if (isTransitioning || idx === current) return;
    clearInterval(timerRef.current);
    clearInterval(progressRef.current);
    setDirection(dir);
    setPrev(current);
    setIsTransitioning(true);
    setProgress(0);
    setTimeout(() => {
      setCurrent(idx);
      setPrev(null);
      setIsTransitioning(false);
    }, 800);
  };

  useEffect(() => {
    setProgress(0);
    const step = 60;
    const inc = (step / DURATION) * 100;

    progressRef.current = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(progressRef.current);
          return 100;
        }
        return p + inc;
      });
    }, step);

    timerRef.current = setInterval(() => {
      setCurrent((c) => {
        const next = (c + 1) % SLIDES.length;
        setDirection('next');
        setPrev(c);
        setIsTransitioning(true);
        setTimeout(() => {
          setPrev(null);
          setIsTransitioning(false);
        }, 800);
        setProgress(0);
        return next;
      });
    }, DURATION);

    return () => {
      clearInterval(timerRef.current);
      clearInterval(progressRef.current);
    };
  }, [current]);

  const slide = SLIDES[current];
  const prevSlide = prev !== null ? SLIDES[prev] : null;

  return (
    <div className="rt-hero">
      {prevSlide && (
        <div
          className={`rt-hero-slide exiting-${direction}`}
          style={{ backgroundImage: `url(${prevSlide.image})`, zIndex: 1 }}
        />
      )}

      {SLIDES.map((item, index) => (
        <div
          key={item.title}
          className={`rt-hero-slide ${index === current ? 'active' : ''}`}
          style={{ backgroundImage: `url(${item.image})`, zIndex: index === current ? 2 : 0 }}
        />
      ))}

      <div className="rt-hero-overlay" />
      <div className="rt-hero-overlay-bottom" style={{ '--accent': slide.accent }} />

      <div className={`rt-hero-content ${isTransitioning ? 'content-exit' : 'content-enter'}`}>
        <div className="rt-hero-label">
          <span className="rt-hero-label-dot" style={{ background: slide.accent }} />
          {slide.label}
          <span className="rt-hero-label-line" />
        </div>

        <h1 className="rt-hero-title">{t('home.heroTitle')}</h1>
        <p className="rt-hero-subtitle">{t('home.heroSubtitle')}</p>

        <div className="rt-hero-actions">
          <button className="btn-glow btn-glow-primary" onClick={() => navigate(slide.link)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
            {slide.cta}
          </button>
          <button className="btn-glow btn-glow-outline" onClick={() => navigate('/contact')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 010 1.18a2 2 0 012-.22h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 8a16 16 0 006.29 6.29l.38-.38a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
            </svg>
            Talk to an Expert
          </button>
        </div>
      </div>

      <div className="rt-hero-counter">
        <span className="rt-hero-current">{String(current + 1).padStart(2, '0')}</span>
        <span className="rt-hero-sep"> / </span>
        <span className="rt-hero-total">{String(SLIDES.length).padStart(2, '0')}</span>
      </div>

      <div className="rt-hero-dots">
        {SLIDES.map((_, index) => (
          <button
            key={index}
            className={`rt-hero-dot ${index === current ? 'active' : ''}`}
            onClick={() => goTo(index, index > current ? 'next' : 'prev')}
          >
            {index === current && (
              <svg viewBox="0 0 40 40" className="rt-dot-ring">
                <circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
                <circle
                  cx="20"
                  cy="20"
                  r="16"
                  fill="none"
                  stroke="white"
                  strokeWidth="2.5"
                  strokeDasharray={`${2 * Math.PI * 16}`}
                  strokeDashoffset={`${2 * Math.PI * 16 * (1 - progress / 100)}`}
                  strokeLinecap="round"
                  transform="rotate(-90 20 20)"
                />
              </svg>
            )}
          </button>
        ))}
      </div>

      <div className="rt-hero-filmstrip">
        {SLIDES.map((item, index) => (
          <button
            key={item.title}
            className={`rt-hero-film-item ${index === current ? 'active' : ''}`}
            onClick={() => goTo(index, index > current ? 'next' : 'prev')}
            style={{ backgroundImage: `url(${item.image})` }}
          >
            <div className="rt-film-overlay" />
            <span className="rt-film-label">{item.label.split('Â·')[1]?.trim()}</span>
            {index === current && (
              <div className="rt-film-progress" style={{ width: `${progress}%`, background: slide.accent }} />
            )}
          </button>
        ))}
      </div>

      <div className="rt-hero-scroll-hint">
        <div className="rt-scroll-mouse">
          <div className="rt-scroll-wheel" />
        </div>
        <span>Scroll</span>
      </div>
    </div>
  );
}
