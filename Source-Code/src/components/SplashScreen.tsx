import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

const STATUS_STEPS = [
  'Connecting verified employers…',
  'Preparing curated opportunities…',
  'Welcome to JOBORA',
];

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const t1 = window.setTimeout(() => setStepIndex(1), 900);
    const t2 = window.setTimeout(() => setStepIndex(2), 1800);
    const tExit = window.setTimeout(() => setExiting(true), 2450);
    const tDone = window.setTimeout(() => onComplete(), 3050);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
    };
  }, [onComplete]);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(() => onComplete(), 480);
  };

  return (
    <div
      className={`splash-overlay ${exiting ? 'exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading JOBORA"
    >
      {/* Ambient blue gradient orbs & subtle grid */}
      <div className="splash-orb splash-orb-1" aria-hidden="true" />
      <div className="splash-orb splash-orb-2" aria-hidden="true" />
      <div className="splash-grid" aria-hidden="true" />

      {/* Center showcase */}
      <div className="splash-center">
        <div className="splash-emblem-wrap">
          <span className="splash-ring splash-ring-1" aria-hidden="true" />
          <span className="splash-ring splash-ring-2" aria-hidden="true" />

          <div className="splash-emblem">
            <div className="splash-emblem-sheen" aria-hidden="true" />
            <svg
              width="52"
              height="52"
              viewBox="0 0 24 24"
              fill="none"
              className="splash-logo-svg"
              aria-hidden="true"
            >
              <path
                className="splash-stroke splash-stroke-body"
                d="M4 17V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"
                stroke="#FFFFFF"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                className="splash-stroke splash-stroke-handle"
                d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"
                stroke="#DBEAFE"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              <path
                className="splash-stroke splash-stroke-line"
                d="M4 12h16"
                stroke="#60A5FA"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              <circle
                className="splash-dot-clasp"
                cx="12"
                cy="12"
                r="1.4"
                fill="#FFFFFF"
              />
            </svg>
          </div>
        </div>

        <h1 className="splash-wordmark">
          <span className="splash-word-job">JOB</span>
          <span className="splash-word-ora">ORA</span>
        </h1>

        <div className="splash-divider" aria-hidden="true" />

        <p className="splash-tagline">Where ambition meets opportunity.</p>

        <div className="splash-pill">
          <span className="splash-pill-dot" aria-hidden="true" />
          <span>Verified Global Talent Network</span>
        </div>

        <div className="splash-loader">
          <div className="splash-progress-track">
            <div className="splash-progress-fill" />
          </div>
          <p className="splash-status" key={stepIndex}>
            {STATUS_STEPS[stepIndex]}
          </p>
        </div>
      </div>

      {/* Bottom controls */}
      <div className="splash-footer">
        <span className="splash-footer-brand">JOBORA · Career Platform</span>
        <button type="button" className="splash-skip-btn" onClick={handleSkip}>
          Skip intro <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
